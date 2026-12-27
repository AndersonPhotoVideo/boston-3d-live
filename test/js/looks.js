import { MAPS, convert } from './aerial/maps.js';

export function borrow(key, list) {
  const looks = new Map(), towns = new Map();
  for (const { host, ring: flat, fronts = [], stores = [], open = [], ...rest } of list) {
    if (rest.gone) { looks.set(host, rest); continue; }
    const ring = [];
    for (let i = 0; i < flat.length; i += 2) ring.push([flat[i], flat[i + 1]]);
    const n = ring.length - 1 || 1, c = [0, 0];
    for (let i = 0; i < n; i++) { c[0] += ring[i][0]; c[1] += ring[i][1]; }
    const look = { ...rest, host, ring, c: [c[0] / n, c[1] / n], here: ring.map(p => convert(rest.home, key, ...p)), town: rest.home + '@' + key };
    look.fronts = fronts.map(([i, road, roadDist, width]) => ({ p0: ring[i], p1: ring[i + 1], road, roadDist, width }));
    look.open = new Set(open.map(i => ring[i]));
    look.stores = stores.map(([i, shops]) => [ring[i], shops]);
    looks.set(host, look);
    (towns.get(look.town) || towns.set(look.town, []).get(look.town)).push(look);
  }
  return { looks, towns };
}

export function shared(T, key) {
  const o = convert(key, 'backbay', 0, 0), x = convert(key, 'backbay', 1, 0), z = convert(key, 'backbay', 0, 1);
  return new T.Matrix3().set(x[0] - o[0], z[0] - o[0], o[0], x[1] - o[1], z[1] - o[1], o[1], 0, 0, 1);
}

export function mover(from, to) {
  const o = convert(from, to, 0, 0), x = convert(from, to, 1, 0), z = convert(from, to, 0, 1);
  const a = x[0] - o[0], b = z[0] - o[0], c = x[1] - o[1], d = z[1] - o[1], turn = MAPS[from].angle - MAPS[to].angle;
  const loose = m => { [m.position.x, m.position.z] = convert(from, to, m.position.x, m.position.z); m.rotation.y += turn; };
  const solid = (batch, first) => {
    const p = batch.p, n = batch.n;
    for (let i = first, end = batch.count === undefined ? p.length : batch.count * 3; i < end; i += 3) {
      const u = p[i], v = p[i + 2], s = n[i], t = n[i + 2];
      p[i] = a * u + b * v + o[0]; p[i + 2] = c * u + d * v + o[1];
      n[i] = Math.round(a * s + b * t); n[i + 2] = Math.round(c * s + d * t);
    }
  };
  return { solid, loose };
}
