import { MAPS, convert } from '../aerial/maps.js';
import { ownerAt, seamOf, seamGap, mixOf } from '../seam.js';

const LEAD = .18, stat = { passed: 0, lost: 0 }, live = new Set();
export const relayed = stat;
const claim = key => (x, z) => { if (live.size < 2) return true; const own = ownerAt(key, x, z); return own === key || !live.has(own); };
export function relay(clock, cities) {
  const all = cities.filter(c => c.life?.traffic);
  live.clear();
  for (const c of all) {
    live.add(c.key);
    c.life.traffic.sim.mine ??= claim(c.key);
  }
  const neighbors = all.map(a => all.filter(b => b !== a && seamOf(a.key, b.key)));
  for (const [i, a] of all.entries()) for (const c of [...a.life.traffic.sim.list]) step(clock, a, c, neighbors[i], all[0]);
  for (const [i, a] of all.entries()) share(a, neighbors[i]);
}
function step(clock, a, c, neighbors, lead) {
  if (c.twin?.from === a.key) { if (clock > c.twinTill) a.life.traffic.sim.take(c); return; }
  if (!neighbors.length || c.mode || !c.fadeTo || c.seamBorn === c.born && clock < c.seamAt) return;
  c.seamBorn = c.born;
  let gap = Infinity;
  for (const b of neighbors) gap = Math.min(gap, seamGap(a.key, b.key, c.x, c.z));
  const ux = Math.sin(c.h) * c.v * LEAD, uz = -Math.cos(c.h) * c.v * LEAD, own = ownerAt(a.key, c.x + ux, c.z + uz), b = own !== a.key && neighbors.find(o => o.key === own);
  if (!b) { c.seamAt = clock + Math.min(2, Math.max(0, gap - 4) / (c.v + 6)); return; }
  if (mixOf(b.key) < .5 && b !== lead) { c.seamAt = clock + .1; return; }
  const [x, z] = convert(a.key, b.key, c.x, c.z), q = b.life.traffic.sim.adopt(c, x, z, c.h + MAPS[b.key].angle - MAPS[a.key].angle);
  if (!q) { c.seamAt = clock + .25; stat.lost++; return; }
  q.seamBorn = q.born; q.seamAt = clock + .6;
  q.twin = c; c.twin = q; q.from = a.key; c.from = null; c.twinTill = clock + LEAD * 2.5; stat.passed++;
}
function share(a, neighbors) {
  const kin = a.life.traffic.sim.kin; let n = 0;
  for (const b of neighbors) {
    const turn = MAPS[a.key].angle - MAPS[b.key].angle, s = Math.sin(turn), q = Math.cos(turn);
    for (const o of b.life.traffic.sim.list) {
      if (seamNear(b.key, a.key, o)) continue;
      const k = kin[n] ||= { knock() {} }; n++;
      [k.x, k.z] = convert(b.key, a.key, o.x, o.z);
      k.on = true; k.of = o; k.y = o.y; k.h = o.h + turn; k.hl = o.hl; k.hw = o.hw; k.v = o.v; k.vx = o.vx * q - o.vz * s; k.vz = o.vx * s + o.vz * q; k.mode = o.mode; k.id = o.id; k.still = o.still; k.passTill = -1; k.front = null;
    }
  }
  for (; n < kin.length; n++) { kin[n].on = false; kin[n].of = null; }
}
const seamNear = (from, to, o) => (o.shareAt = (o.shareAt || 0) - 1) > 0 ? o.shareFar : (o.shareAt = 12, o.shareFar = seamGap(from, to, o.x, o.z) > 70);
