import { ownerAt } from './seam.js';

export const oursIn = key => (x, z) => ownerAt(key, x, z) === key;
export function swap(list, mine) {
  const keep = [];
  for (const it of list) {
    const at = it.anchor || it;
    if (mine(at.x, at.z)) { keep.push(it); continue; }
    if (it.solid) { it.solid.minH = 99; it.solid.gone = true; }
  }
  list.length = 0;
  for (const it of keep) list.push(it);
}
const WIDTH = { trees: 9, lamps: 5, hyd: 3, bins: 3, meters: 3, holes: 3, drains: 3, poles: 6, arms: 5, pits: 8 };
const rows = (a, w, f) => { const r = []; for (let i = 0; i < a.length; i += w) r.push(f(...a.slice(i, i + w))); return r; };
const spot = y => (x, z, rot) => ({ x: x / 100, z: z / 100, rot: rot / 1000, ...y && { y } });
export function unpack(t) {
  const get = (k, f) => rows(t[k], WIDTH[k], f), way = a => [Math.cos(a / 1000), -Math.sin(a / 1000)];
  return {
    trees: get('trees', (x, z, v, s, rot, r, g, b, up) => ({ x: x / 100, z: z / 100, v, s: s / 1000, rot: rot / 1000, tint: [r / 1000, g / 1000, b / 1000], up: up / 100 })),
    lamps: get('lamps', (x, z, rot, up, tall) => ({ x: x / 100, z: z / 100, rot: rot / 1000, up: up / 100, ...tall && { tall: true } })),
    hyd: get('hyd', spot()), bins: get('bins', spot()), meters: get('meters', spot()), holes: get('holes', spot(.004)), drains: get('drains', spot(.005)),
    signs: t.signs.map(([x, z, ...b]) => ({ x: x / 100, z: z / 100, blades: rows(b, 2, (n, a) => ({ name: t.names[n], d: way(a) })) })),
    poles: get('poles', (x, z, rot, reach, off, axis) => ({ x: x / 100, z: z / 100, n: way(rot), reach: reach / 1000, off: off / 1000, axis })),
    arms: get('arms', (x, z, a, off, axis) => ({ J: [x / 100, z / 100], d: way(a), off: off / 1000, axis })),
    pits: get('pits', (x, z, up, rot, sx, sz, round, kind) => ({ x: x / 100, z: z / 100, y: .15 + up / 100, rot: rot / 1000, sx: sx / 1000, sz: sz / 1000, round, kind })),
  };
}
