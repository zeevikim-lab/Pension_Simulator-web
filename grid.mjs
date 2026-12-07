export function locate(manifest, scenario) {
  const expanded = manifest.schema_version === 4;
  const order = expanded ? manifest.axis_order.slice(0, -2) : manifest.axis_order;
  const values = order.map(axis => {
    const index = manifest.axes[axis].indexOf(scenario[axis]);
    if (index < 0) throw new RangeError(axis);
    return index;
  });
  const position = values.reduce((id, index, i) => id * manifest.axes[order[i]].length + index, 0);
  let shard = `${scenario.sex}-w${values[1]}-r${values[2]}-${scenario.retirement}`;
  if (!expanded) {
    const offset = manifest.schema_version === 3 && scenario.insured_pay === 0.85 ? manifest.total_count : 0;
    return {id: position + offset, shard};
  }
  const career = manifest.axes.career.indexOf(scenario.career);
  const policy = manifest.axes.employee_policy.indexOf(scenario.employee_policy);
  if (career < 0 || policy < 0) throw new RangeError("career/employee_policy");
  const block = career * manifest.axes.employee_policy.length + policy;
  if (block) shard += `-${scenario.career}-${scenario.employee_policy}`;
  const offset = manifest.legacy_grid_size * (2 * block + Number(scenario.insured_pay === 0.85));
  return {id: position + offset, shard};
}

export function createLookup(manifest, fetchShard, limit = 32) {
  const cache = new Map();
  return async scenario => {
    const {id, shard} = locate(manifest, scenario);
    if (!cache.has(shard)) {
      const pending = Promise.resolve().then(() => fetchShard(manifest.shards[shard]))
        .then(rows => new Map(rows.map(row => [row[0], row])))
        .catch(error => {
          if (cache.get(shard) === pending) cache.delete(shard);
          throw error;
        });
      cache.set(shard, pending);
    }
    const pending = cache.get(shard);
    cache.delete(shard);
    cache.set(shard, pending);
    if (cache.size > limit) cache.delete(cache.keys().next().value);
    const row = (await pending).get(id);
    if (!row) throw new Error(`Missing scenario ${id}`);
    return row;
  };
}

const sensitivityCases = [
  ["reference", {}],
  ["return-low", {market_return: 0.016}],
  ["return-high", {market_return: 0.075}],
  ["growth-low", {wage_growth: 0.0075}],
  ["growth-mid", {wage_growth: 0.012}],
  ["withdraw-all", {severance_withdrawal: 1}],
  ["withdraw-none", {severance_withdrawal: 0}],
  ["retire-70", {retirement: "age_70"}],
  ["benefit-prices", {benefit_indexation: 0}],
  ["retire-longevity", {retirement: "longevity"}],
  ["benefit-third", {benefit_indexation: 1 / 3}],
  ["return-mid-low", {market_return: 0.033}],
  ["return-mid-high", {market_return: 0.057}],
  ["withdraw-third", {severance_withdrawal: 1 / 3}],
];

export async function sensitivityPoints(manifest, lookup) {
  return Promise.all(manifest.axes.sex.flatMap(sex => sensitivityCases.map(async ([id, changes]) => {
    const scenario = {...manifest.baseline, sex, wage: 1, ...changes};
    const row = await lookup(scenario);
    return {id, sex, changes, rates: row[6].map(benchmark => benchmark?.[2] ?? null)};
  })));
}
