import { NARROW } from './narrow-data.js';
import { WALLS } from './narrow-walls.js';
import { HALVES } from './road-halves.js';
import { AISLES } from './road-lots.js';
import { LOANS } from './road-loans.js';
import { ENDS, LINKS } from './road-ends.js';

const merged = new Map();
function rowsOf(key) {
  if (!merged.has(key)) { const halves = [...HALVES[key] || [], ...AISLES[key] || []], own = new Set(halves.map(r => r[0])); merged.set(key, [...[...NARROW[key] || [], ...WALLS[key] || []].filter(r => !own.has(r[0])), ...halves].sort((a, b) => a[0] - b[0] || a[1] - b[1])); }
  return merged.get(key);
}
export const laneStep = pc => Math.min(3.35, (pc.w - 1) / pc.lanes);
export const isNarrow = key => rowsOf(key).length > 0;

const lent = key => [...LOANS[key] || [], ...ENDS[key] || []];
export const borrows = key => !!(LOANS[key] || ENDS[key] || LINKS[key]);
export const borrowed = (key, roads) => { const by = new Set(lent(key).map(r => r[0])), on = new Set((LINKS[key] || []).map((r, n) => roads.length + n)); roads.forEach((r, i) => { if (by.has(r.at ?? i)) on.add(i); }); return on; };

function parted(key, roads) {
  const by = new Map();
  const walls = new Set(WALLS[key]);
  for (const row of rowsOf(key)) { const [i, ...run] = row; run.walled = walls.has(row); (by.get(i) || by.set(i, []).get(i)).push(run); }
  return roads.map((road, i) => {
    if (!by.has(i)) return [road];
    const [type, wide, label, flags, flat] = road, parts = [], last = flat.length / 2 - 1;
    let from = 0;
    const cut = (a, b, w, lanes, turns, zebra) => { if (b > a) parts.push([type, lanes ? Math.min(wide, w) : w, label, flags, flat.slice(a * 2, b * 2 + 2), lanes, turns, zebra]); };
    for (const run of by.get(i)) { const [a, b, slim, lanes, turns] = run; cut(from, a, wide); cut(a, b, slim, lanes, turns, run.walled && wide >= 7); from = b; }
    cut(from, last, wide);
    return parts;
  });
}
export const slimmed = (key, roads) => parted(key, roads).flat();

function lend(parts, rows) {
  let run = 0;
  return parts.flatMap(part => {
    const flat = part[4], at = [run], out = [];
    for (let k = 2; k < flat.length; k += 2) at.push(at.at(-1) + Math.hypot(flat[k] - flat[k - 2], flat[k + 1] - flat[k - 1]));
    const from = run, to = run = at.at(-1);
    const spot = s => { let k = 1; while (k < at.length - 1 && at[k] < s) k++; const t = Math.min(1, Math.max(0, (s - at[k - 1]) / (at[k] - at[k - 1] || 1))), j = k * 2; return [flat[j - 2] + (flat[j] - flat[j - 2]) * t, flat[j - 1] + (flat[j + 1] - flat[j - 1]) * t]; };
    const cuts = [from, ...new Set(rows.flatMap(r => [r[1], r[2] ?? to]).filter(s => s > from + .05 && s < to - .05)), to].sort((a, b) => a - b);
    let cont = false;
    for (let n = 1; n < cuts.length; n++) {
      const [a, b] = [cuts[n - 1], cuts[n]], m = (a + b) / 2, row = rows.find(r => r[1] <= m && (r[2] ?? Infinity) >= m), line = [...spot(a)];
      if (row && !row[3]) { cont = false; continue; }
      at.forEach((s, k) => { if (s > a + .01 && s < b - .01) line.push(flat[k * 2], flat[k * 2 + 1]); });
      const [type, wide, label, flags, , lanes, turns, zebra] = part;
      out.push([type, row ? row[3] : wide, label, flags, [...line, ...spot(b)], row ? row[4] || undefined : lanes, row ? row[5] || undefined : turns, row ? !!row[6] : zebra, cont]);
      cont = true;
    }
    return out;
  });
}
export function narrowed(key, roads) {
  const by = new Map();
  for (const r of lent(key)) (by.get(r[0]) || by.set(r[0], []).get(r[0])).push(r);
  return [...parted(key, roads), ...(LINKS[key] || []).map(r => [r])].flatMap((parts, i) => { const rows = by.get(i < roads.length ? roads[i].at ?? i : -1); return (rows ? lend(parts, rows) : parts).map(p => { const q = p.slice(); while (q.length < 9) q.push(undefined); q.src = i; return q; }); });
}
