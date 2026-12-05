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

export async function tornado(manifest, lookup, scenario, benchmark) {
  const ranges = await Promise.all(manifest.axis_order.map(async axis => {
    const cases = await Promise.all(manifest.axes[axis].map(async value => ({
      value,
      rate: (await lookup({...scenario, [axis]: value}))[6][benchmark][2],
    })));
    const sorted = cases.sort((a, b) => a.rate - b.rate);
    return {axis, low: sorted[0], high: sorted.at(-1)};
  }));
  return ranges.sort((a, b) => (b.high.rate - b.low.rate) - (a.high.rate - a.low.rate));
}
