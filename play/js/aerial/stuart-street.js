import { SURF, beam } from './kit.js';
import { acorn, conifer, globes, leafOut } from './park-parts.js';
import { slab, quad, tone, frame, rack, seat, paper, bin, cabinet, post, pot, swing } from './cambridge-parts.js';
import { shrubBed } from './stuart-beds.js';
import { single } from './stuart-masonry.js';
import { hancockEnd, arlingtonEnd, parkEnd, theatreEnd } from './stuart-plan.js';

const IRON = '#1e2422', GLOBE = '#efe6cf';
function double(k, x, z, lights) {
  k.cyl(x, z, .25, .16, 0, .8, IRON, { seg: 10 }); k.cyl(x, z, .075, .055, .8, 4.3, IRON, { seg: 8 }); k.cyl(x, z, .09, .01, 4.3, 4.62, IRON, { seg: 6 });
  if (!k.lod) for (const y of [.86, 3.5]) k.cyl(x, z, .12, .12, y, y + .1, IRON, { seg: 10 });
  for (const s of [-1, 1]) {
    const q = x + s * .62; beam(k, [x, 3.62, z], [x + s * .4, 3.5, z], .06, IRON); beam(k, [x + s * .4, 3.5, z], [q, 3.78, z], .06, IRON);
    k.cyl(q, z, .1, .2, 3.78, 4.06, GLOBE, { seg: 10, cap: false }); k.dome(q, z, .205, 4.06, .24, GLOBE, { seg: 10, rings: 4 }); k.cyl(q, z, .05, .01, 4.28, 4.44, IRON, { seg: 6 }); lights.push([q, 4.03, z, '#ffd79a', 0]);
  }
}
function grate(k, x, z) {
  const A = tone(k, '#4b4641'), B = tone(k, '#211b17'), r = .76, up = [0, 1, 0], flat = (a, b, c, d, y, t) => quad(k, [[x + a, y, z + d], [x + b, y, z + d], [x + b, y, z + c], [x + a, y, z + c]], [t], up);
  flat(-r, r, -r, r, .03, A); flat(-.3, .3, -.3, .3, .036, tone(k, '#3f2f23'));
  if (!k.lod) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const o = -.62 + i * .25; flat(o - .035, o + .035, s > 0 ? .36 : -.68, s > 0 ? .68 : -.36, .037, B); if (Math.abs(o) < .32) { flat(s > 0 ? .36 : -.68, s > 0 ? .68 : -.36, o - .035, o + .035, .037, B); } }
}
function mailbox(k, x, z, s) {
  const f = frame([x + .5 * s, z], [x - .5 * s, z]), c = '#23489a'; slab(k, f, .24, .76, .18, 1.08, -.24, .24, c, { rear: true, lo: .8 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI, b = (i + 1) / 5 * Math.PI, P = q => [-Math.cos(q) * .24, 1.08 + Math.sin(q) * .24], [o0, y0] = P(a), [o1, y1] = P(b), m = (a + b) / 2; quad(k, [f.at(.24, o0, y0), f.at(.76, o0, y0), f.at(.76, o1, y1), f.at(.24, o1, y1)], [tone(k, c)], [f.n[0] * -Math.cos(m), Math.sin(m), f.n[1] * -Math.cos(m)]); for (const e of [.24, .76]) quad(k, [f.at(e, 0, 1.08), f.at(e, o0, y0), f.at(e, o1, y1)], [tone(k, c, .85)], [f.u[0] * (e > .5 ? 1 : -1), 0, f.u[1] * (e > .5 ? 1 : -1)]); }
  for (const t of [.28, .72]) for (const o of [-.2, .2]) { const p = f.p(t, o); k.box(p[0], p[1], .06, .06, 0, .18, c); } slab(k, f, .32, .68, .72, .92, .24, .25, '#e8e6df');
}
const cone = (k, x, z, h = 1.9) => { k.box(x, z, .8, .8, 0, .7, '#3c4043', { bottom: false }); k.box(x, z, .68, .68, .66, .71, '#3a2c21'); k.cyl(x, z, .36, .03, .7, .7 + h, '#3c5f3b', { seg: 9, finish: SURF.SHRUB, cap: false }); };
function stretch(name, plans, x0, x1, z0, z1, { lamps, more = null }) {
  const { axis, place } = plans[0];
  const fill = single(k => {
    const glow = [], each = (key, f) => { let i = 0; for (const s of plans) for (const p of s.plan[key]) { if (p.x >= x0 && p.x < x1) f(p, i); i++; } };
    each('lamps', p => lamps(p.x) ? double(k, p.x, p.z, glow) : acorn(k, p.x, p.z, glow)); each('trees', p => grate(k, p.x, p.z)); each('racks', (p, i) => rack(k, p, i)); each('benches', p => seat(k, p)); each('papers', (p, i) => paper(k, p, i));
    each('bins', p => bin(k, p)); each('boxes', (p, i) => cabinet(k, p, i)); each('posts', (p, i) => post(k, p, i)); more?.(k);
    leafOut(k); globes(k, glow, .17, 5);
  });
  return {
    name: 'Stuart Street furniture ' + name, home: 'common', bare: true, open: true, height: 9, error: [.2, 1, 3], outline: [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(place)],
    build(k) { if (k.lod > 1) return; fill(k); swing(k, axis); },
  };
}
const hancock = k => {
  for (const x of [101.6, 105.2, 120.6, 124.2]) cone(k, x, 6.6);
  const f = frame([215.4, 1.1], [198.2, 1.1]); for (const [a, b] of [[.3, 6.6], [10.2, 17]]) { slab(k, f, a, b, 0, .5, 0, .8, '#9f978a', { finish: SURF.GRANITE, rear: true, lo: .72 }); shrubBed(k, f, a + .15, b - .15, .4, .5, .5, a + 3); }
  for (const x of [334.6, 342.6, 327.5, 349.6]) pot(k, x, .9, Math.round(x), { r: .42, h: .6 });
};
const arlington = k => {
  mailbox(k, 486.4, -2.1, 1); const f = frame([558.2, -13.6], [559.4, -13.6]); for (const g of [f, frame(f.b, f.a)]) slab(k, g, .1, 1.1, .7, 2.3, 0, .06, '#e6e2d6', { left: true, right: true }); for (const t of [.06, 1.14]) { const p = f.p(t, 0); k.cyl(p[0], p[1], .05, .05, 0, 2.5, IRON, { seg: 6 }); }
  for (const x of [470.9, 468.1]) pot(k, x, 2.4, Math.round(x), { r: .36, h: .55 });
};
const theatre = k => {
  mailbox(k, 196.6, -7.3, -1); for (const x of [197.2, 199, 207.2, 209]) { const z = -10 + (x - 196) * .15; k.box(x, z - .6, 1.3, .6, 0, .72, '#2c3032', { rot: .14 }); k.dome(x - .3, z - .6, .32, .7, .36, '#55733f', { seg: 7, rings: 3, finish: SURF.SHRUB }); k.dome(x + .3, z - .6, .32, .7, .32, '#64834a', { seg: 7, rings: 3, finish: SURF.SHRUB }); }
  const p = [272.2, -.4]; k.cyl(p[0], p[1], .09, .07, 0, 1.3, '#a3251f', { seg: 8 }); k.box(p[0], p[1], .36, .3, 1.3, 1.85, '#a3251f'); k.cyl(p[0], p[1], .2, .02, 1.85, 2.05, '#a3251f', { seg: 8 });
};
export const stuartStreet = [
  stretch('from Dartmouth to Charles', [hancockEnd, arlingtonEnd, parkEnd], 0, 845, -19, 11, { lamps: x => x > 571, more: k => { hancock(k); arlington(k); } }),
  stretch('in the Theatre District', [theatreEnd], 20, 285, -19, 25, { lamps: () => true, more: theatre }),
];
