import { NARROW } from './narrow-data.js';
import { WALLS } from './narrow-walls.js';

const merged = new Map();
function rowsOf(key) {
  if (!merged.has(key)) merged.set(key, [...NARROW[key] || [], ...WALLS[key] || []].sort((a, b) => a[0] - b[0] || a[1] - b[1]));
  return merged.get(key);
}
export const isNarrow = key => rowsOf(key).length > 0;

export function narrowed(key, roads) {
  const by = new Map();
  for (const [i, ...run] of rowsOf(key)) (by.get(i) || by.set(i, []).get(i)).push(run);
  return roads.flatMap((road, i) => {
    if (!by.has(i)) return [road];
    const [type, wide, label, flags, flat] = road, parts = [], last = flat.length / 2 - 1;
    let from = 0;
    const cut = (a, b, w) => { if (b > a) parts.push([type, w, label, flags, flat.slice(a * 2, b * 2 + 2)]); };
    for (const [a, b, slim] of by.get(i)) { cut(from, a, wide); cut(a, b, slim); from = b; }
    cut(from, last, wide);
    return parts;
  });
}
