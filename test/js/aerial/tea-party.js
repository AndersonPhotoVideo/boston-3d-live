import { SURF, beam } from './kit.js';
import { xyz, pane, face, slab, letters, glass, plan, gabled, bunting } from './shop-parts.js';

const HOME = 'chinatown', WATER = -.6, here = plan([617.3, -349.6], [.922, .387], [.387, -.922]), { at, P, side } = here, U = here.U, V = here.V, box = here.box;
const red = '#a5402f', trim = '#2e2622', slate = '#7d8086', deck = '#8a7660', concrete = '#a9a7a0', timber = '#4b4038', white = '#e9e6dd';

function sash(k, f, s, y, w, h) { pane(k, f, s - w / 2 - .12, s + w / 2 + .12, y - .12, y + h + .16, trim, { d: .05 }); glass(k, f, s - w / 2, s + w / 2, y, y + h, 2, 3, { frame: '#2a2522', pane: '#5b6a72', w: .04, d: .06, out: .08 }); }
function sign(k, f, s, y, w) { slab(k, f, s - w / 2, s + w / 2, .02, .1, y, y + .62, '#191613'); if (k.lod < 2) face(k, f, s, y + .31, .115, w - .15, .5, letters('BOSTON TEA PARTY  ★  SHIPS & MUSEUM', '#e4d3a0', { font: '400 # Georgia, serif', size: .8 }), { px: 1024, glow: .15 }); }
function louvre(k, f, s, y) { pane(k, f, s - .65, s + .65, y, y + .8, trim, { d: .05 }); if (!k.lod) for (let i = 0; i < 5; i++) slab(k, f, s - .55, s + .55, 0, .1, y + .08 + i * .15, y + .14 + i * .15, '#4a413a'); }
function rail(k, a, b, colour = white) {
  const f = side(a, b); for (const y of [.12, .98]) slab(k, f, 0, f.L, -.03, .03, y, y + .07, colour);
  for (let s = 0; s <= f.L + .01; s += f.L / Math.max(1, Math.round(f.L / 1.9))) slab(k, f, s - .05, s + .05, -.05, .05, 0, 1.12, colour);
  if (!k.lod) for (let s = .2; s < f.L; s += .2) slab(k, f, s - .015, s + .015, -.015, .015, .15, 1, colour);
}
function gangway(k, u, v0, v1) {
  const w = 1.25;
  box(k, u - w, u + w, v0, v1, -.12, .06, '#6d6458', { bottom: true });
  for (const g of [-1, 1]) {
    const f = g < 0 ? side([u - w, v1], [u - w, v0]) : side([u + w, v0], [u + w, v1]);
    slab(k, f, 0, f.L, -.05, .05, .06, 1.05, '#26242a'); bunting(k, f, .3, f.L - .3, .98, .98);
    if (k.lod < 2) for (let s = 0; s <= f.L; s += f.L / 6) slab(k, f, s - .05, s + .05, -.05, .05, 1.05, 2.45, '#26242a');
  }
  const r = (v, y) => [P(u - w - .15, v, y), P(u + w + .15, v, y)]; const [a, b] = r(v0, 2.45), [c, d] = r(v1, 2.45), ta = P(u, v0, 2.85), tc = P(u, v1, 2.85);
  k.poly([a, c, tc, ta], '#2d2b31', 0, [-U[0] * .3, 1, -U[1] * .3]); k.poly([b, d, tc, ta], '#2d2b31', 0, [U[0] * .3, 1, U[1] * .3]);
  if (k.lod < 2) k.poly([a, b, d, c], '#3b393e', 0, [0, -1, 0]);
}
function museum(k) {
  box(k, -1.2, 26.6, -.4, 16.2, -.3, .02, concrete, { bottom: true }); box(k, 5.6, 20.9, 16.2, 25, -.3, .02, concrete, { bottom: true });
  if (k.lod < 2) for (let u = -.6; u < 26.5; u += 3.7) for (const v of [.6, 8, 15.4]) k.cyl(...at(u, v), .28, .28, -2.4, -.3, timber, { seg: 7 });
  gabled(k, here, .6, 25, 2.2, 13, 0, 4.3, 8, 'u'); gabled(k, here, -.2, 23.6, 7.6, 18.9, 0, 4.3, 8.2, 'v');
  const roofed = (u0, u1, v0, v1) => {
    const g = v1 < 5 ? 1 : -1, hi = g > 0 ? v1 : v0, lo = g > 0 ? v0 : v1;
    k.poly([P(u0, lo, 2.75), P(u1, lo, 2.75), P(u1, hi, 4), P(u0, hi, 4)], slate, SURF.SLATE, [-V[0] * g * .5, 1, -V[1] * g * .5]);
    if (k.lod < 2) { k.poly([P(u0, lo, 2.68), P(u1, lo, 2.68), P(u1, hi, 3.92), P(u0, hi, 3.92)], trim, 0, [0, -1, 0]); box(k, u0, u1, lo - .06, lo + .06, 2.55, 2.78, trim, { bottom: true }); for (const u of [u0 + .15, (u0 + u1) / 2, u1 - .15]) box(k, u - .1, u + .1, lo - .1 + g * .15, lo + .1 + g * .15, 0, 2.6, '#6a2f25'); }
  };
  roofed(.3, 7.5, -.2, 2.3); roofed(19, 25.3, -.2, 2.3); roofed(.3, 7.5, 12.9, 15.6); roofed(19, 25.3, 12.9, 15.6);
  k.prism([at(12.1, 6.5), at(14.3, 6.5), at(14.3, 8.7), at(12.1, 8.7)], 7.4, 9.9, white, false);
  k.pyramid([at(11.8, 6.2), at(14.6, 6.2), at(14.6, 9), at(11.8, 9)], 9.9, 10.8, '#9b7a55');
  box(k, 8.2, 9.5, 7, 8.2, 7, 8.8, '#94604c', { finish: SURF.BRICK });
  if (k.lod === 2) return;
  const W = side([.6, 13], [.6, 2.2]), E = side([25, 2.2], [25, 13]), S = side([7.6, -.2], [18.9, -.2]), N = side([18.9, 23.6], [7.6, 23.6]);
  for (const f of [W, E]) { for (const s of [2.4, 4.4, 6.4, 8.4]) sash(k, f, s, .85, .95, 1.75); sign(k, f, f.L / 2, 3.05, 6.2); for (const s of [4.4, 6.4]) sash(k, f, s, 4.3, .95, 1.25); louvre(k, f, f.L / 2, 6.3); }
  for (const s of [1.4, 3.1, 8.2, 9.9]) sash(k, S, s, .85, 1.05, 1.8); pane(k, S, 4.4, 6.9, 0, 2.5, '#231d1a', { d: .07 }); glass(k, S, 4.55, 6.75, .1, 2.35, 2, 3, { frame: '#4a3a2c', pane: '#8a7a55', d: .08, out: .13 }); sign(k, S, S.L / 2, 3, 6.6); for (const s of [4.6, 6.7]) sash(k, S, s, 4.4, .95, 1.25); louvre(k, S, S.L / 2, 6.6);
  for (const s of [2.2, 5.65, 9.1]) sash(k, N, s, .85, 1.1, 1.8); louvre(k, N, N.L / 2, 6.2);
  for (const [a, b] of [[[12.1, 6.5], [14.3, 6.5]], [[14.3, 6.5], [14.3, 8.7]], [[14.3, 8.7], [12.1, 8.7]], [[12.1, 8.7], [12.1, 6.5]]]) { const f = side(a, b); glass(k, f, .45, f.L - .45, 8.5, 9.6, 2, 2, { frame: white, pane: '#5b6a72', w: .06 }); }
  k.cyl(...at(13.2, 7.6), .04, .03, 10.8, 12, '#3b3a38', { seg: 5 }); k.dome(...at(13.2, 7.6), .3, 11.9, .34, '#b0793a', { seg: 9, rings: 4, metal: true });
  rail(k, [-1, -.2], [-1, 15.9]); rail(k, [26.4, 15.9], [26.4, -.2]); rail(k, [-1, 15.9], [4.4, 15.9]); rail(k, [21.9, 15.9], [26.4, 15.9]);
  for (const u of [6.4, 20.4]) { const f = side([u - .8, -.35], [u + .8, -.35]); beam(k, xyz(f, .8, .1, 2.9), xyz(f, .8, 1.9, 4.6), .06, '#c9b68a'); }
  const flag = (u, red0) => { const a = P(u, -1.3, 3.5), b = P(u, -2.1, 4.6), q = [U[0] * 1.5, U[1] * 1.5]; for (let i = 0; i < 6; i++) { const y = .18 * i; for (const m of [1, -1]) k.poly([[b[0], b[1] - y, b[2]], [b[0] + q[0], b[1] - y - .3, b[2] + q[1]], [b[0] + q[0], b[1] - y - .48, b[2] + q[1]], [b[0], b[1] - y - .18, b[2]]], i % 2 === red0 ? '#b5333a' : '#efece6', 0, [V[0] * m, 0, V[1] * m]); } };
  if (!k.lod) { flag(6.4, 0); flag(20.4, 1); }
}
function shed(k) {
  box(k, 5, 22, 33.6, 87.5, -.3, .02, deck, { bottom: true });
  if (k.lod < 2) for (let v = 34; v < 88; v += 4.5) for (const u of [5.3, 21.7]) k.cyl(...at(u, v), .24, .24, -2.4, .5, timber, { seg: 7 });
  gabled(k, here, 34.4, 73.6, 7.2, 19.7, 0, 3.3, 6.9, 'v', { over: 1.1 });
  for (const [v, w] of [[43, 5], [60, 4.4]]) {
    const y = 4.4, h = 1.35; box(k, 6.9, 12, v, v + w, y, y + h, red); k.poly([P(6.7, v - .2, y + h), P(6.7, v + w + .2, y + h), P(13.2, v + w + .2, y + h + 1.1), P(13.2, v - .2, y + h + 1.1)], slate, SURF.SLATE, [-U[0] * .2, 1, -U[1] * .2]);
    box(k, 15, 20, v, v + w, y, y + h, red); k.poly([P(20.2, v - .2, y + h), P(20.2, v + w + .2, y + h), P(13.7, v + w + .2, y + h + 1.1), P(13.7, v - .2, y + h + 1.1)], slate, SURF.SLATE, [U[0] * .2, 1, U[1] * .2]);
    if (k.lod < 2) { louvre(k, side([6.9, v + w], [6.9, v]), w / 2, y + .3); louvre(k, side([20, v], [20, v + w]), w / 2, y + .3); }
  }
  for (const v of [40, 52, 68]) box(k, 12.9, 14, v, v + 1.4, 6.3, 7.9, '#94604c', { finish: SURF.BRICK });
  if (k.lod === 2) return;
  const W = side([7.2, 73.6], [7.2, 34.4]), E = side([19.7, 34.4], [19.7, 73.6]);
  for (const f of [W, E]) for (let i = 0; i < 9; i++) { const s = 2.2 + i * 4.3; if (i % 3 === 1) { pane(k, f, s - 1.1, s + 1.1, 0, 2.5, '#2a211c', { d: .05 }); if (!k.lod) for (const q of [-1.1, 0, 1.1]) slab(k, f, s + q - .05, s + q + .05, 0, .1, 0, 2.5, '#5a2a21'); } else sash(k, f, s, .95, 1.5, 1.4); }
  for (const f of [side([19.7, 73.6], [7.2, 73.6]), side([7.2, 34.4], [19.7, 34.4])]) { sash(k, f, 3, .95, 1.2, 1.5); sash(k, f, f.L - 3, .95, 1.2, 1.5); pane(k, f, f.L / 2 - 1, f.L / 2 + 1, 0, 2.4, '#2a211c', { d: .05 }); louvre(k, f, f.L / 2, 4.6); }
  rail(k, [5.1, 87.3], [21.9, 87.3], '#6a5846'); rail(k, [5.1, 76], [5.1, 87.3], '#6a5846'); rail(k, [21.9, 87.3], [21.9, 76], '#6a5846');
  if (!k.lod) for (const [u, v] of [[10, 78], [11.2, 78.4], [10.6, 79.4], [17, 82], [18.1, 81.6]]) { box(k, u, u + .85, v, v + .85, 0, .75, '#a98a5e'); }
}
function ship(k, stern, bow, seed) {
  const L = Math.hypot(bow[0] - stern[0], bow[1] - stern[1]), u = [(bow[0] - stern[0]) / L, (bow[1] - stern[1]) / L], v = [-u[1], u[0]], half = 3.1;
  const q = (s, t, y) => [stern[0] + u[0] * s + v[0] * t, y, stern[1] + u[1] * s + v[1] * t], flat = (s, t) => { const p = q(s, t, 0); return [p[0], p[2]]; };
  const wide = f => f < .3 ? .72 + .28 * Math.sin(f / .3 * Math.PI / 2) : f < .6 ? 1 : Math.max(.03, Math.sqrt(1 - ((f - .6) / .4) ** 2)), K = k.lod ? 8 : 14;
  const ring = (a, b, w) => { const s = Array.from({ length: K }, (_, i) => { const f = i / (K - 1); return [a + (b - a) * f, wide(f) * half * w]; }); return [...s.map(p => flat(...p)), ...s.reverse().map(([a, t]) => flat(a, -t))]; };
  const rows = [[WATER - 1.4, 3, L - 3.5, .72, '#e6e2d6'], [WATER + .15, 1.6, L - 1.4, .92, '#e6e2d6'], [WATER + .45, 1.4, L - 1.1, .95, '#24231f'], [1.15, .5, L - .3, 1, '#d9ad2e'], [1.45, .45, L - .2, 1, '#24231f'], [1.75, .3, L, .99, '#2f6048'], [2.3, 0, L, .96, '#a33a2e']];
  for (let i = 1; i < rows.length; i++) k.loft(ring(...rows[i - 1].slice(1, 4)), rows[i - 1][0], ring(...rows[i].slice(1, 4)), rows[i][0], rows[i][4]);
  k.cap(ring(.4, L - .6, .92), 1.3, '#a88d66');
  const inner = ring(.3, L - .5, .9), top = ring(0, L, .96);
  if (k.lod < 2) for (let i = 0; i < top.length; i++) { const j = (i + 1) % top.length; k.poly([[top[i][0], 2.3, top[i][1]], [top[j][0], 2.3, top[j][1]], [inner[j][0], 2.3, inner[j][1]], [inner[i][0], 2.3, inner[i][1]]], '#3a2a20', 0, [0, 1, 0]); const m = [(inner[i][0] + inner[j][0]) / 2, (inner[i][1] + inner[j][1]) / 2], c = flat(L / 2, 0); k.poly([[inner[i][0], 1.3, inner[i][1]], [inner[j][0], 1.3, inner[j][1]], [inner[j][0], 2.3, inner[j][1]], [inner[i][0], 2.3, inner[i][1]]], '#9a4633', 0, [c[0] - m[0], 0, c[1] - m[1]]); }
  beam(k, q(L - .8, 0, 2.2), q(L + 7, 0, 4.3), .26, '#3a2d22');
  const masts = [[L * .66, 21, .95], [L * .34, 22.5, 1]], spar = '#6b4f33', rope = '#4b4238';
  for (const [s, h, w] of masts) {
    beam(k, q(s, 0, 1.2), q(s - h * .02, 0, h * .62), .34, '#c49a5a'); beam(k, q(s - h * .02 + .2, 0, h * .55), q(s - h * .03, 0, h), .18, spar);
    for (const [t, r] of [[.42, 5.6], [.64, 4.4], [.83, 3]]) { const y = h * t; beam(k, q(s + .3, -r * w, y), q(s + .3, r * w, y), .15, spar); if (k.lod < 2) beam(k, q(s + .32, -r * w * .86, y + .17), q(s + .32, r * w * .86, y + .17), .24, '#ddd3bd'); }
    if (k.lod < 2) { const [x, z] = flat(s - h * .012, 0); k.box(x, z, 1.5, 1.7, h * .56, h * .575, '#3a2d22', { bottom: true }); }
    if (!k.lod) for (const g of [-1, 1]) { for (let i = 0; i < 5; i++) beam(k, q(s - 1.5 + i * .62, g * 2.95, 2.3), q(s - .1, g * .5, h * .55), .035, rope); for (let i = 1; i < 11; i++) { const f = i / 12; beam(k, q(s - 1.5 * (1 - f) - .1 * f, g * (2.95 * (1 - f) + .5 * f), 2.3 + (h * .55 - 2.3) * f), q(s + .98 * (1 - f) - .1 * f, g * (2.95 * (1 - f) + .5 * f), 2.3 + (h * .55 - 2.3) * f), .025, rope); } }
    const f0 = q(s - h * .03, 0, h); for (const m of [1, -1]) k.poly([f0, [f0[0] - u[0] * 1.3, f0[1] - .35, f0[2] - u[1] * 1.3], [f0[0], f0[1] - .75, f0[2]]], '#b32a2c', 0, [v[0] * m, 0, v[1] * m]);
  }
  if (k.lod === 2) return;
  const [m0, m1] = masts, tip = q(L + 6.6, 0, 4.2);
  for (const [a, b] of [[q(m0[0] - .5, 0, m0[1] * .97), tip], [q(m0[0] - .3, 0, m0[1] * .6), q(L + 2.5, 0, 3.1)], [q(m1[0] - .5, 0, m1[1] * .95), q(m0[0], 0, m0[1] * .6)], [q(m1[0] - .3, 0, m1[1] * .6), q(m0[0], 0, 2)], [q(m1[0] - .5, 0, m1[1] * .8), q(1, 0, 2.4)]]) beam(k, a, b, .035, rope);
  beam(k, q(m1[0] - .3, 0, 3.6), q(-1.4, 0, 5), .17, spar); beam(k, q(m1[0] - .6, 0, 3.95), q(.2, 0, 5.05), .28, '#ddd3bd');
  k.box(...flat(L * .5, 0), 2.6, 1.9, 1.3, 1.75, '#6b4a33', { rot: Math.atan2(u[1], u[0]) }); k.box(...flat(2.6, 0), 2.2, 2.6, 1.3, 2.7, '#8c3f30', { rot: Math.atan2(u[1], u[0]) });
}
const ring = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
const MAIN = [[617.3, -349.6], [640.9, -339.7], [646.9, -353.7], [644, -354.9], [645, -357.2], [642, -358.5], [644.3, -363.9], [633, -368.7], [630.6, -363.3], [627.4, -364.6], [626.4, -362.4], [623.3, -363.7]], SHED = [[653.8, -386.1], [648.6, -373.8], [637.2, -378.6], [642.5, -390.9], [640.9, -391.5], [642, -394.2], [643.6, -393.6], [652.7, -414.6], [664, -409.8], [655, -388.8], [656.4, -388.2], [655.2, -385.5]];
const close = r => [...r, r[0]];
export const teaParty = [
  { name: 'Boston Tea Party Ships & Museum', home: HOME, outline: [MAIN, SHED], height: 12.4, wide: true, ghost: true, open: true, error: [.12, .7, 3], build(k) { museum(k); shed(k); gangway(k, 6.2, 16.4, 36); gangway(k, 20.6, 16.4, 36); },
    walls: [close(ring(.6, 25, 2.2, 13)), close(ring(7.6, 18.9, -.2, 23.6)), close(ring(7.2, 19.7, 34.4, 73.6))] },
  { name: 'Brig Beaver', home: HOME, outline: [ring(-6, 3.5, 44, 72)], height: 23, wide: true, bare: true, open: true, error: [.12, .7, 3], build: k => ship(k, [644.2, -419.5], [636.4, -395], 1) },
  { name: 'Ship Eleanor', home: HOME, outline: [ring(23, 32, 44, 74)], height: 23, wide: true, bare: true, open: true, error: [.12, .7, 3], build: k => ship(k, [673.4, -410.5], [665.8, -385.8], 2) }
];
