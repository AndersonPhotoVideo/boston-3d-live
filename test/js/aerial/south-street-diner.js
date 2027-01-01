import { corner, sides, toS, toE, frame, box4, cutout, ellipse, tube, pad, corrugated, sash, fill, text, slab, tone, quad, beam, rng, SURF } from './corner-parts.js';
import { rail } from './west-parts.js';
import { shop } from './cambridge-parts.js';
import { inset } from './kit.js';
import { shrub } from './park-parts.js';

const W = 5.8, L = 13.4, STEEL = '#aeb3b6', BLUE = '#1c2f86', DEEP = '#16246b', ROOF = '#4b505a', M = { metal: true };
const SIGNS = [
  ['badge', 250, 250, (c, w) => {
    const r = w / 2; c.fillStyle = '#f6f6f2'; c.beginPath(); c.arc(r, r, r - 1, 0, 7); c.fill(); c.lineWidth = 7; for (const [q, d] of [['#e8559a', 12], ['#243a9c', 26]]) { c.strokeStyle = q; c.beginPath(); c.arc(r, r, r - d, 0, 7); c.stroke(); }
    const ring = (s, a0, a1, R, flip) => [...s].forEach((t, i) => { const a = a0 + (a1 - a0) * (i + .5) / s.length; c.save(); c.translate(r + Math.cos(a) * R, r + Math.sin(a) * R); c.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2)); text(c, t, 0, 0, 38, '#1d2f8f', { font: 'Georgia, serif', weight: 800 }); c.restore(); });
    ring('DINER', -2.35, -.8, 78, false); ring('OPEN 24/7', 2.5, .64, 78, true);
  }],
  ['banner', 420, 96, (c, w, h) => { fill(c, '#e94d93', 0, 0, w, h); text(c, 'South Street', w / 2, h * .54, 72, '#1c2b84', { font: '"Trebuchet MS", Arial, sans-serif', weight: 800, max: w - 24 }); }],
  ['menu', 300, 130, (c, w, h) => { const R = rng(5); fill(c, '#10131c', 0, 0, w, h); for (let q = 0; q < 3; q++) { fill(c, '#ef5f9d', 12 + q * 98, 10, 56, 9); for (let i = 0; i < 8; i++) { fill(c, '#e7ecf7', 12 + q * 98, 28 + i * 12, 30 + R() * 28, 4); fill(c, '#9fb6ff', 82 + q * 98, 28 + i * 12, 12, 4); } } }],
  ['open', 120, 60, (c, w, h) => { text(c, 'OPEN', w / 2, h * .55, 44, '#ff4a5c', { weight: 800, max: w - 8, edge: '#ffd3d8', wide: 2 }); }],
  ['hours', 90, 120, (c, w, h) => { fill(c, '#f3efe4', 0, 0, w, h); text(c, 'OPEN', w / 2, 28, 26, '#b0262f', { weight: 800 }); text(c, '24 HOURS', w / 2, 60, 15, '#1d2f8f', { weight: 800 }); for (let i = 0; i < 3; i++) fill(c, '#66707a', 16, 80 + i * 10, w - 32, 3); }],
];
const inside = q => {
  const { a, b, depth, crate, y1, R, s, f, o } = q, CH = '#c8ced6';
  for (let t = a + .4; t < b - .5; t += 1.9) crate(t + .8, depth - .18, 1.75, .3, .9, 1.9, '#aeb8c6', '#dfe5ee', 1.1);
  crate((a + b) / 2 + .6, depth - 2, b - a - 3.4, .62, .03, 1, '#31459e', '#e7e4ec', 1.1); crate((a + b) / 2 + .6, depth - 2, b - a - 3.3, .7, 1, 1.05, CH, '#f0f0f2', 1.2);
  for (let t = a + 2.4; t < b - 1.4; t += .85) { crate(t, depth - 2.75, .07, .07, .03, .7, CH); crate(t, depth - 2.75, .36, .36, .7, .8, '#d33a55', '#e8506a', 1.2); }
  for (const t of [a + 2.6, a + 4.9, a + 7.2, a + 9.5]) { crate(t, .75, .66, 1.05, .7, .76, '#e6e3e8'); for (const e of [-.66, .66]) { crate(t + e, .75, .42, 1.1, .03, .47, '#2c3f9d'); crate(t + e * 1.35, .75, .1, 1.1, .47, 1.15, '#3b52c0'); } }
  for (let i = 0; i < 12; i++) crate(a + 1 + i * .95 + R() * .2, depth - .3, .18, .16, 1.9, 2.1 + R() * .12, ['#f1ede4', '#d33a55', '#e8b64a', '#7fa4e8'][i % 4]);
  for (const t of [a + 3.4, a + 6.4, a + 9.4]) s.on(f, 'menu', t, o + .36, 2.35, 1.5);
  for (const t of [a + 1.5, a + 4.5, a + 7.5, a + 10.5]) crate(t, depth * .45, 1.9, .05, y1 - .1, y1 - .05, '#8fb4ff', undefined, 2.4);
};
function cup(F) {
  const { k, s, far } = F, f = frame([-3.9, -1.2], [.5, -3.15]), x = f.L / 2, y = 6.2, CUP = '#8fd6e3', DARK = '#3d7fb4', o = 0;
  const bowl = [...ellipse(x, y + .95, 1.75, .01, 1), [x + 1.72, y + .6], [x + 1.55, y - .1], [x + 1.15, y - .8], [x + .62, y - 1.3], [x - .62, y - 1.3], [x - 1.15, y - .8], [x - 1.55, y - .1], [x - 1.72, y + .6], [x - 1.75, y + .95]];
  cutout(k, f, bowl, o - .16, o + .16, CUP, { side: '#d9f1f4' });
  cutout(k, f, ellipse(x, y + .95, 1.78, .3, far ? 10 : 24), o - .2, o + .2, '#e8f7f8', { side: '#d9f1f4' }); cutout(k, f, ellipse(x, y + .95, 1.56, .2, far ? 10 : 24), o - .23, o + .23, DARK);
  const ring = Array.from({ length: 11 }, (_, i) => { const a = -1.35 + 2.7 * i / 10; return [x + 1.42 + Math.cos(a) * .95, y + .18 + Math.sin(a) * .62]; }); tube(k, ring.map(p => f.at(p[0], o, p[1])), .24, CUP);
  if (far) return;
  for (const [d, e, g] of [[.18, .3, 1], [-.18, -.3, -1]]) {
    const q = g > 0 ? f : frame(f.b, f.a), m = x - .08;
    cutout(k, q, ellipse(g > 0 ? m : f.L - m, y - .18, 1.13, 1.13, 28), .16, .3, '#f0f0ec', { side: '#e9559a', back: false }); s.on(q, 'badge', g > 0 ? m : f.L - m, .31, y - .18, 2.2);
    const c = Math.cos(.24), n = Math.sin(.24), P = (i, j) => [(g > 0 ? m : f.L - m) + i * c - j * n, y - .18 + i * n + j * c]; cutout(k, q, [P(-1.5, -.34), P(1.5, -.34), P(1.62, 0), P(1.5, .34), P(-1.5, .34), P(-1.38, 0)], .3, .42, '#e94d93', { side: '#b93472', back: false }); s.tilt(q, 'banner', g > 0 ? m : f.L - m, .43, y - .18, 2.76, .24);
  }
  for (const t of [x - .9, x + .9]) { beam(k, f.at(t, 0, 3.9), f.at(t, 0, y - .9), .1, '#5b6166', M); beam(k, f.at(t, -1.1, 4), f.at(t, -.1, y), .06, '#5b6166', M); beam(k, f.at(t, .6, 3.9), f.at(t, .1, y - 1), .05, '#5b6166', M); }
  F.glow.push([...f.at(x, 1, y - 1.9), '#8fc4ff', 0]);
}
function draw(F) {
  const { k, g, far } = F, ring = box4(-W, 0, -L, 0), E = sides(-W, 0, -L, 0), EAVE = 3.28;
  const shell = inset(ring, -.34), steps = far ? 2 : k.lod ? 4 : 7, at = i => { const a = i / steps * Math.PI / 2; return [inset(ring, -.34 + 1.75 * (1 - Math.cos(a))), EAVE + .14 + 1.08 * Math.sin(a)]; };
  for (let i = 0; i < steps; i++) { const [A, y0] = at(i), [B, y1] = at(i + 1); k.loft(A, y0, B, y1, ROOF, SURF.MEMBRANE); } const [top, ty] = at(steps); k.cap(top, ty, ROOF, SURF.MEMBRANE);
  if (far) { k.prism(ring, 0, EAVE + .14, { wall: BLUE, glass: '#2c3a55', bay: 1.7, floor: 3.4, win: [.8, .35] }, false); cup(F); return; }
  for (const f of [frame(shell[0], shell[1]), frame(shell[1], shell[2]), frame(shell[2], shell[3]), frame(shell[3], shell[0])]) { slab(k, f, 0, f.L, EAVE, EAVE + .15, -.4, .03, '#aab0b4', M); slab(k, f, 0, f.L, EAVE + .14, EAVE + .19, -.05, .07, '#7d8489', M); }
  const cut = 1.9, C = frame([-cut, 0], [0, -cut]), y = { base: .22, skirt: 1.22, sill: 1.62, head: 2.72 }, runs = [[E.e, cut, L, 7], [E.s, 0, W - cut, 3]];
  k.cap([[-W, 0], [-W, -L], [0, -L], [0, -cut], [-cut, 0]], .05, '#8f8b84', SURF.CONCRETE);
  for (const [f, t0, t1] of [...runs, [E.w, 0, L], [E.n, 0, W]]) {
    slab(k, f, t0, t1, 0, y.base, -.1, .05, '#9f9c94', { finish: SURF.CONCRETE });
    corrugated(k, f, t0, t1, y.base, y.skirt, { colour: '#989ea1' }); slab(k, f, t0, t1, y.skirt, y.skirt + .05, -.05, .07, STEEL, M);
    slab(k, f, t0, t1, y.head + .1, EAVE, -.08, 0, BLUE, { metal: true, lo: .9 }); slab(k, f, t0, t1, EAVE - .1, EAVE - .05, 0, .04, STEEL, M);
  }
  for (const [f, L0] of [[E.w, L], [E.n, W]]) { slab(k, f, 0, L0, y.skirt + .05, y.head + .1, -.08, 0, DEEP, M); }
  for (const [f, t0, t1, n] of runs) {
    const w = (t1 - t0 - .2) / n; slab(k, f, t0, t1, y.skirt + .05, y.sill, -.08, 0, BLUE, { metal: true, lo: .92 });
    for (let i = 0; i < n; i++) { const a = t0 + .1 + i * w + .13, b = t0 + .1 + (i + 1) * w - .13; sash(k, g, f, a, b, y.sill + .08, y.head + .02, { mid: i > 0 || n < 5, deep: .07 }); for (const [p, q] of [[a - .2, a - .07], [b + .07, b + .2]]) slab(k, f, p, q, y.sill, y.head + .1, -.08, .005, BLUE, { metal: true }); }
    for (let t = t0 + 1.7; t < t1 - .5; t += 1.7) slab(k, f, t - .012, t + .012, y.head + .12, EAVE - .1, 0, .012, STEEL, M);
  }
  const P = (p, h) => [p[0], h, p[1]];
  for (const [p, n] of [[[-cut, 0], E.s], [[0, -cut], E.e]]) k.box(p[0] - (n === E.e ? .06 : 0), p[1] - (n === E.s ? .06 : 0), .14, .14, 0, EAVE, STEEL, { metal: true });
  slab(k, C, 0, C.L, 2.5, EAVE, -.1, 0, BLUE, M); quad(k, [P([-cut, 0], EAVE), P([0, 0], EAVE), P([0, -cut], EAVE)], [tone(k, '#dfe3e4')], [0, -1, 0]);
  for (const a of [.1, 1.36]) { const b = a + 1.22; sash(k, g, C, a + .12, b - .12, .95, 2.2, { mid: false, deep: .05, trim: STEEL }); slab(k, C, a, b, .05, .88, -.08, .03, '#9fa5a8', M); slab(k, C, a, b, 2.27, 2.5, -.08, .03, STEEL, M); slab(k, C, a + .15, b - .15, 1.02, 1.08, .05, .12, '#d2ac54', M); }
  F.s.on(C, 'hours', .72, .06, 1.75, .36); F.s.on(C, 'open', 1.98, .06, 1.85, .62); F.glow.push([-.75, EAVE - .1, -.75, '#fff0cf']);
  quad(k, [P([-1.7, .05], .035), P([.05, .05], .035), P([.05, -1.7], .035)], [tone(k, '#26272a')], [0, 1, 0]);
  shop(F, E.e, .1, L - .1, { y1: 3.1, depth: W - .25, set: -.12, glass: false, theme: inside, wall: '#3346a8', back: '#cfd6e4', floor: '#9a9aa4', ceiling: '#cfd3dc', seed: 7, left: false });
  const a = E.e; slab(k, a, 2.1, 9.6, 3, 3.16, .03, .2, '#e9e8e2'); for (const t of [2.3, 9.4]) tube(k, [a.at(t, .12, 3.02), a.at(t, .5, 2.86)], .04, STEEL, M);
  rail(k, frame(a.p(2.3, 1.5), a.p(9.4, 1.5)), 0, 7.1, 0, 1.05, { bars: .15, every: 1.5 }); rail(k, frame(a.p(9.4, .1), a.p(9.4, 1.5)), 0, 1.4, 0, 1.05, { bars: .15 });
  for (const t of [3.2, 5.4, 7.6]) { slab(k, a, t, t + 1, .78, 1, 1.5, 1.72, '#5d6468', { rear: true }); for (const d of [.27, .73]) { const q = a.at(t + d, 1.61, 0); shrub(k, q[0], q[2], .2, .3, '#5c7d42', { y: .96, seed: Math.round(t * 9 + d * 7), bloom: d < .5 ? '#d8567c' : '#f0dfe6', leaves: 12 }); } }
  k.box(-3.4, -7.6, 1.9, 2.5, 4.4, 5.5, '#a9adab', { metal: true }); for (let i = 0; i < 7; i++) k.box(-2.43, -8.5 + i * .3, .05, .16, 4.6, 5.35, '#6f7675'); k.box(-3.2, -10.6, 1.1, .8, 4.4, 4.95, '#8d9291', { metal: true }); k.cyl(-4, -11.9, .2, .2, 4, 5.5, '#9aa0a2', { seg: 10, metal: true }); k.cyl(-4, -11.9, .32, .12, 5.5, 5.75, '#7e8587', { seg: 10, metal: true }); k.cyl(-1.9, -5.3, .12, .12, 4.1, 4.9, '#9aa0a2', { seg: 8, metal: true });
  cup(F);
}
export const southStreetDiner = [corner({ name: 'South Street Diner', home: 'chinatown', key: 'south-street-diner', signs: SIGNS, at: [104.15, -88.75], turn: .2394, outline: [box4(-W, 0, -L, 0)], solid: [box4(-W, 0, -L, 0), box4(.05, 1.55, -9.45, -2.2)], clear: true, height: 7.8, draw, size: 1024, bulb: .06, pool: 4 })];
