import { SURF, tidy } from './kit.js';
import { front, pane, slab } from './shop-parts.js';

const RING = [[-46.3, 208.3], [-40.5, 221.3], [-37.5, 220], [-37.1, 220.9], [-12.2, 210], [-12.7, 208.8], [-9.6, 207.5], [-15.1, 194.9], [-18.8, 196.5], [-19.4, 195.2], [-43.4, 205.6], [-42.9, 206.8]];
const C = [-28, 208], U = [.9187, -.395], W = [.395, .9187];
const P = (u, v) => [C[0] + U[0] * u + W[0] * v, C[1] + U[1] * u + W[1] * v];
const plan = (u0, u1, v0, v1) => tidy([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)]);
const HALF = 13.4, END = 16.9, SIDE = 7.15, FACE = 7.95, LEG = 7.6, ROWS = 19, FLOOR = 3.9, HEAD = LEG + 1.6 + ROWS * FLOOR, TOP = 89;
const stone = '#c6ab84', shade = '#ab9270', joint = '#97805f', tint = '#2f383f', rot = Math.atan2(U[1], U[0]);
const LEGS = [plan(-END, -HALF, -SIDE, SIDE), plan(HALF, END, -SIDE, SIDE)];
const PIERS = [-8, 8].map(u => plan(u - .9, u + .9, -FACE, FACE));
const ANNEX = [[-45.2, 203.7], [-48.7, 196.1], [-20.2, 183.6], [-16.8, 191.4], [-20.4, 193], [-19.4, 195.2], [-41.6, 204.8], [-42.6, 202.5]];
const CORE = plan(-5.4, 5.4, -3.6, 3.6);

function annex(k) {
  const R = tidy(ANNEX), H = 6.2;
  k.prism(R, 0, H, { wall: '#5a6467', glass: '#577079', refl: .6, bay: 1.6, floor: H, win: [.92, .84], recess: .07, bars: [0, 1], metal: .5 }, k.lod === 2 ? '#7d8a5c' : { floor: '#7d8a5c', wall: '#d2cbbb', height: .7, thick: .4 });
  if (k.lod === 2) return;
  const f = front([-48.7, 196.1], [-20.2, 183.6]), g = f.n[1] < 0 ? f : front([-20.2, 183.6], [-48.7, 196.1]), c = g.L / 2;
  slab(k, g, 0, g.L, 0, .3, H - .5, H, '#d2cbbb', { bottom: true });
  for (let i = 0; i < 4; i++) { const t = .2 + i * .2, x = -45 + 26 * t + 1.6, z = 199.6 - 11.4 * t + .6; k.box(x, z, 3.2, 2, H, H + .95, '#a9c0c6', { rot }); }
  if (k.lod) return;
  slab(k, g, c - 3, c + 3, 0, 2, 3, 3.25, '#d2cbbb', { bottom: true });
  pane(k, g, c - 1.9, c + 1.9, .05, 2.9, '#2d383e', { d: .06 });
  for (const s of [-1.95, 0, 1.95]) slab(k, g, c + s - .05, c + s + .05, 0, .16, 0, 2.95, '#b9bcba');
  for (const s of [-.17, .17]) slab(k, g, c + s - .025, c + s + .025, .16, .25, .85, 1.75, '#dcdedb');
}
function build(k) {
  annex(k);
  const near = !k.lod, mid = k.lod < 2, wall = { wall: stone, finish: SURF.NONE, blank: true };
  for (const r of LEGS) k.prism(r, 0, TOP, wall, mid ? { floor: '#b9b4a8', wall: stone, height: .8, thick: .4 } : '#b9b4a8');
  const slabRing = plan(-HALF, HALF, -FACE, FACE);
  k.prism(slabRing, LEG, LEG + 1.6, wall, false);
  k.cap(slabRing, LEG, shade, SURF.NONE, true);
  const bays = { wall: stone, finish: SURF.NONE, glass: tint, refl: .42, bay: 2.98, floor: FLOOR, win: [.78, .68], recess: .55, bars: [1, 0], seed: 4 };
  k.prism(slabRing, LEG + 1.6, HEAD, (i, a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 20 ? bays : wall, false);
  k.prism(slabRing, HEAD, TOP, wall, mid ? { floor: '#c9c6bc', wall: stone, height: .8, thick: .4 } : '#c9c6bc');
  for (const r of PIERS) k.prism(r, 0, LEG, wall, false);
  k.prism(CORE, 0, LEG, { wall: '#4a4f50', glass: '#4f636c', refl: .5, bay: 2.1, floor: LEG / 2, win: [.92, .94], recess: .08, bars: [0, 0], metal: .5 }, false);

  k.cyl(...P(-10.4, 3.2), 2.6, 2.6, TOP, TOP + 2.2, '#8f9190', { seg: 18 });
  const [dx, dz] = P(-10.4, 3.2), R = 4.3, m = k.lod === 2 ? 3 : near ? 9 : 5;
  for (let i = 0; i < m; i++) { const a = -.95 + i / m * (Math.PI / 2 + .95), b = -.95 + (i + 1) / m * (Math.PI / 2 + .95); k.cyl(dx, dz, Math.cos(a) * R, Math.cos(b) * R, TOP + 5.6 + Math.sin(a) * R, TOP + 5.6 + Math.sin(b) * R, '#f0f1ee', { seg: k.lod === 2 ? 17 : 24, cap: false }); }
  k.box(...P(1.5, -1), 13, 7.4, TOP, TOP + 3.2, '#d3d0c6', { rot });
  if (k.lod === 2) return;
  const [ex, ez] = P(13.8, -3.4);
  k.cyl(ex, ez, .8, .8, TOP, TOP + 2.4, '#8f9190', { seg: 10 }); k.dome(ex, ez, 1.7, TOP + 3.4, 1.7, '#f0f1ee', { seg: 14, rings: 5 }); k.cyl(ex, ez, 1.2, 1.7, TOP + 2.2, TOP + 3.4, '#e4e5e1', { seg: 14, cap: false });
  const [mx, mz] = P(-3.4, 2.8);
  for (let i = 0; i < 5; i++) k.box(mx, mz, .42 - i * .04, .42 - i * .04, TOP + i * 2.4, TOP + (i + 1) * 2.4, i % 2 ? '#d9d6cf' : '#b8463a', { rot });

  const F = [front(P(-HALF, FACE), P(HALF, FACE)), front(P(HALF, -FACE), P(-HALF, -FACE))], n = 9, w = 2 * HALF / n, base = LEG + 1.6;
  for (const f of F) {
    for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .3, Math.max(.3, i * w)); slab(k, f, s - .3, s + .3, 0, .34, LEG + .9, HEAD + .1, stone, { finish: SURF.NONE }); }
    slab(k, f, 0, f.L, 0, .4, HEAD, HEAD + .55, stone, { finish: SURF.NONE, bottom: true });
    slab(k, f, 0, f.L, 0, .4, base - .7, base - .1, stone, { finish: SURF.NONE, bottom: true });
    if (near) for (let j = 0; j < ROWS; j++) for (const h of [.13, .87]) slab(k, f, 0, f.L, 0, .16, base + (j + h) * FLOOR - .13, base + (j + h) * FLOOR + .13, stone, { finish: SURF.NONE, bottom: h > .5 });
    for (let i = 0; i <= 27; i += near ? 1 : 3) pane(k, f, Math.min(f.L - .1, i * f.L / 27), Math.min(f.L, i * f.L / 27 + .1), HEAD + .6, TOP, joint, { d: .03 });
    slab(k, f, 0, f.L, 0, .22, TOP + .2, TOP + .82, stone, { bottom: true });
    if (near) for (const [a, b] of [[0, 4.5], [6.3, 20.5], [22.3, 26.8]]) slab(k, f, a, b, -.6, -.45, LEG - .5, LEG, shade, { bottom: true });
  }
  const sides = [front(P(-END, -SIDE), P(-END, SIDE)), front(P(END, SIDE), P(END, -SIDE))];
  const backs = [[-END, 1], [HALF, 1]].map(([u]) => front(P(u, SIDE), P(u + END - HALF, SIDE))).concat([[-HALF], [END]].map(([u]) => front(P(u, -SIDE), P(u - END + HALF, -SIDE))));
  for (const f of [...sides, ...(near ? backs : [])]) for (let j = 0; j <= ROWS + 1; j++) pane(k, f, .05, f.L - .05, LEG + 1.2 + j * FLOOR, LEG + 1.3 + j * FLOOR, joint, { d: .03 });
  if (near) for (const f of sides) for (const t of [.25, .5, .75]) pane(k, f, f.L * t - .04, f.L * t + .04, .1, TOP, joint, { d: .025 });
  if (!near) return;
  for (const [a, b] of [[P(-5.4, 3.6), P(5.4, 3.6)], [P(5.4, -3.6), P(-5.4, -3.6)]]) {
    const f = front(a, b), c = f.L / 2;
    slab(k, f, c - 2.5, c + 2.5, 0, 1.5, 2.75, 2.95, '#6c7172', { bottom: true });
    pane(k, f, c - 1.9, c + 1.9, .05, 2.7, '#2d383e', { d: .06 });
    for (const s of [-1.95, -1, 0, 1, 1.95]) slab(k, f, c + s - .05, c + s + .05, 0, .16, 0, 2.75, '#b9bcba');
    for (const s of [-.17, .17]) slab(k, f, c + s - .025, c + s + .025, .16, .25, .85, 1.75, '#dcdedb');
  }
  for (const u of [-10.7, 0, 10.7]) for (const v of [-5.8, 5.8]) { const [x, z] = P(u, v); k.box(x, z, 1.2, 1.2, LEG - .12, LEG - .03, '#f3e9cf', { rot, bottom: true }); }
  for (const u of [-11.2, 11.2]) { const [x, z] = P(u, 0); k.box(x, z, 2.6, .55, .42, .5, '#b7ae9c', { rot }); for (const d of [-.9, .9]) { const q = P(u + d, 0); k.box(q[0], q[1], .3, .45, 0, .42, '#8d8574', { rot }); } }
}
const closed = r => [...r, r[0]];
export const greenBuilding = [{ name: 'MIT Green Building', home: 'kendall', wide: true, ghost: true, open: true, outline: [RING, ANNEX], footing: [], height: 100, error: [.12, .7, 3], walls: [...LEGS, ...PIERS, CORE, ANNEX].map(closed), build }];
