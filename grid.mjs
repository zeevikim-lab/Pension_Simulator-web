export function locate(manifest, scenario) {
  const values = manifest.axis_order.map(axis => {
    const index = manifest.axes[axis].indexOf(scenario[axis]);
    if (index < 0) throw new RangeError(axis);
    return index;
  });
  const id = values.reduce((id, index, position) =>
    id * manifest.axes[manifest.axis_order[position]].length + index, 0);
  return {id, shard: `${scenario.sex}-w${values[1]}-r${values[2]}-${scenario.retirement}`};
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
  ["combined-one", {market_return: 0.016, wage_growth: 0.012, severance_withdrawal: 1}],
  ["combined-two", {market_return: 0.075, wage_growth: 0.0075, severance_withdrawal: 0}],
  ["retire-longevity", {retirement: "longevity"}, true],
  ["benefit-third", {benefit_indexation: 1 / 3}, true],
  ["return-mid-low", {market_return: 0.033}, true],
  ["return-mid-high", {market_return: 0.057}, true],
  ["withdraw-third", {severance_withdrawal: 1 / 3}, true],
];

export async function sensitivityPoints(manifest, lookup) {
  return Promise.all(manifest.axes.sex.flatMap(sex => sensitivityCases.map(async ([id, changes, extra = false]) => {
    const scenario = {...manifest.baseline, sex, wage: 1, ...changes};
    const row = await lookup(scenario);
    return {id, sex, changes, extra, rates: row[6].map(benchmark => benchmark[2])};
  })));
}
