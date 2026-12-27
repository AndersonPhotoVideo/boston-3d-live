import { NARROW } from './narrow-data.js';
import { WALLS } from './narrow-walls.js';
import { HALVES } from './road-halves.js';
import { AISLES } from './road-lots.js';

const merged = new Map();
function rowsOf(key) {
  if (!merged.has(key)) { const halves = [...HALVES[key] || [], ...AISLES[key] || []], own = new Set(halves.map(r => r[0])); merged.set(key, [...[...NARROW[key] || [], ...WALLS[key] || []].filter(r => !own.has(r[0])), ...halves].sort((a, b) => a[0] - b[0] || a[1] - b[1])); }
  return merged.get(key);
}
export const laneStep = pc => Math.min(3.35, (pc.w - 1) / pc.lanes);
export const isNarrow = key => rowsOf(key).length > 0;

export function narrowed(key, roads) {
  const by = new Map();
  for (const [i, ...run] of rowsOf(key)) (by.get(i) || by.set(i, []).get(i)).push(run);
  return roads.flatMap((road, i) => {
    if (!by.has(i)) return [road];
    const [type, wide, label, flags, flat] = road, parts = [], last = flat.length / 2 - 1;
    let from = 0;
    const cut = (a, b, w, lanes, turns) => { if (b > a) parts.push([type, lanes ? Math.min(wide, w) : w, label, flags, flat.slice(a * 2, b * 2 + 2), lanes, turns]); };
    for (const [a, b, slim, lanes, turns] of by.get(i)) { cut(from, a, wide); cut(a, b, slim, lanes, turns); from = b; }
    cut(from, last, wide);
    return parts;
  });
}
