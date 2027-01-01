import { MAPS, convert, out } from './aerial/maps.js';
import { WALLS } from './aerial/decks.js';

const CELL = 24, code = (a, b) => (a + 4096) * 8192 + b + 4096, cell = (e, s) => code(Math.floor(e / CELL), Math.floor(s / CELL));
export const WHEELS = 1.3, BODY = 1.6, STEP = .3;
export function put(map, x0, z0, x1, z1, pad, v) {
  for (let a = Math.floor((Math.min(x0, x1) - pad) / CELL); a <= Math.floor((Math.max(x0, x1) + pad) / CELL); a++)
    for (let b = Math.floor((Math.min(z0, z1) - pad) / CELL); b <= Math.floor((Math.max(z0, z1) + pad) / CELL); b++) { const k = code(a, b), c = map.get(k); if (c) c.push(v); else map.set(k, [v]); }
}
export const at = (map, e, s) => map.get(cell(e, s));
export const wall = (map, g) => put(map, g.a[0], g.a[1], g.b[0], g.b[1], 3, g);

export function push(map, e, s, r, y, tall, res) {
  let hit = false, nx = 0, nz = 0;
  for (let pass = 0; pass < 3; pass++) {
    const list = at(map, e, s); let moved = false;
    if (list) for (const g of list) {
      if (g.kerb && tall > WHEELS) continue;
      const dx = g.b[0] - g.a[0], dz = g.b[1] - g.a[1], k = Math.max(0, Math.min(1, ((e - g.a[0]) * dx + (s - g.a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const lo = g.lo0 + (g.lo1 - g.lo0) * k, hi = g.hi0 + (g.hi1 - g.hi0) * k, far = r + (g.half || 0);
      if (y + tall < lo || y + STEP > hi) continue;
      let vx = e - g.a[0] - dx * k, vz = s - g.a[1] - dz * k, d = Math.hypot(vx, vz);
      if (d >= far) continue;
      if (d < 1e-6) { const l = Math.hypot(dx, dz) || 1; vx = -dz / l; vz = dx / l; d = 1; e += vx * far; s += vz * far; } else { e += vx / d * (far - d); s += vz / d * (far - d); }
      nx += vx / d; nz += vz / d; hit = moved = true;
    }
    if (!moved) break;
  }
  const l = Math.hypot(nx, nz) || 1; res.e = e; res.s = s; res.nx = nx / l; res.nz = nz / l; res.hit = hit; return hit;
}

export function fence(world, key, spot) {
  const m = MAPS[key]; if (!m) return;
  const map = new Map(), res = {}, pavement = world.pavementY, collide = world.collide, walk = world.moveWalker, [ox, oz] = convert('common', key, 0, 0);
  for (const g of WALLS) wall(map, g);
  for (const g of world.guards || []) wall(map, { ...g, a: out(m, ...g.a), b: out(m, ...g.b) });
  let level = 0;
  const mine = (x, z, r) => { const p = spot(); return Math.abs(p.x - x) + Math.abs(p.z - z) < r; };
  world.pavementY = (x, z, ref) => {
    const y = pavement(x, z, ref);
    if (ref !== undefined && mine(x, z, 1.5)) level = y;
    return y;
  };
  world.collide = (x, z, r, smash) => {
    const c = collide(x, z, r, smash), [e, s] = out(m, c.x, c.z);
    if (!at(map, e, s) || !push(map, e, s, r, mine(x, z, 4) ? level : 0, WHEELS, res)) return c;
    const [px, pz] = convert('common', key, res.e, res.s), [qx, qz] = convert('common', key, res.nx, res.nz);
    const nx = qx - ox + (c.hit ? c.nx : 0), nz = qz - oz + (c.hit ? c.nz : 0), l = Math.hypot(nx, nz) || 1;
    return { x: px, z: pz, hit: true, nx: nx / l, nz: nz / l };
  };
  world.moveWalker = (state, dx, dz, radius = .31) => {
    const y = mine(state.x, state.z, .6) ? level : 0;
    walk(state, dx, dz, radius);
    const [e, s] = out(m, state.x, state.z);
    if (at(map, e, s) && push(map, e, s, radius, y, BODY, res)) [state.x, state.z] = convert('common', key, res.e, res.s);
  };
  world.walls = map;
}
