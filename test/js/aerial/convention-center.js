import { SURF, beam } from './kit.js';
import { plan, slab, pane, glass, face, letters } from './shop-parts.js';

const RING = [[-169.8, 672.4], [95.9, 369.1], [130, 330.9], [129.1, 327.3], [125.5, 318.5], [119.7, 308.3], [116.5, 303.6], [109.6, 295.3], [105.9, 291.6], [96.1, 284.2], [90.8, 280.9], [79.5, 275.3], [72.8, 272.9], [66.7, 271.3], [60.2, 270.1], [25.8, 309.3], [-234.9, 610.2], [-238.1, 613.5]];
const U = [-.6575, .7535], V = [.7535, .6575], p = plan([25.8, 309.3], U, V), WIDE = 92, BACK = 398;
const metal = '#c3c6c7', edge = '#a4a8aa', under = '#a7a6a2', seam = '#8b8a87', stone = '#b3ada2', dark = '#2c3942';
const TOP = [[-66, 33], [40, 33], [90, 31], [160, 27], [230, 23.5], [310, 20], [BACK, 17.8]];
const top = u => { const i = Math.max(1, TOP.findIndex(t => t[0] >= u)), [a, y] = TOP[i - 1], [b, z] = TOP[i]; return y + (z - y) * Math.min(1, Math.max(0, (u - a) / (b - a))); };
const nose = v => { const t = Math.min(1, Math.abs(v / WIDE * 2 - 1)); return -52 - 14.5 * Math.sqrt(Math.max(0, 1 - t ** 2.4)); };

function hall(k) {
  const n = k.lod === 2 ? 8 : k.lod ? 14 : 22, vs = Array.from({ length: n + 1 }, (_, i) => WIDE * (1 - Math.cos(Math.PI * i / n)) / 2);
  const cuts = [-40, ...TOP.slice(1).map(t => t[0])];
  for (let i = 0; i < n; i++) k.poly([p.P(nose(vs[i]), vs[i], 33), p.P(-40, vs[i], 33), p.P(-40, vs[i + 1], 33), p.P(nose(vs[i + 1]), vs[i + 1], 33)], metal, 0, [0, 1, 0]);
  for (let i = 1; i < cuts.length; i++) { const [a, b] = [cuts[i - 1], cuts[i]], s = (top(a) - top(b)) / (b - a); k.poly([p.P(a, 0, top(a)), p.P(b, 0, top(b)), p.P(b, WIDE, top(b)), p.P(a, WIDE, top(a))], metal, 0, [U[0] * s, 1, U[1] * s]); }
  const rim = [[4, 0], [-52, 0], ...vs.slice(1, -1).map(v => [nose(v), v]), [-52, WIDE], [4, WIDE]], mid = rim.map(([u, v]) => { const t = v / WIDE * 2 - 1; return [Math.min(4, u + 15), WIDE / 2 + (v - WIDE / 2) * (.72 + .06 * (1 - Math.abs(t)))]; });
  for (let i = 1; i < rim.length; i++) {
    const [a, b, c, d] = [rim[i - 1], rim[i], mid[i], mid[i - 1]], m = p.dir(...[b[1] - a[1], a[0] - b[0]]), o = p.dir(-1, 0), s = Math.sign(m[0] * ((a[0] + b[0]) / 2 + 24 > -28 ? p.dir(0, (a[1] + b[1]) / 2 - WIDE / 2)[0] : o[0]) + m[1] * ((a[0] + b[0]) / 2 + 24 > -28 ? p.dir(0, (a[1] + b[1]) / 2 - WIDE / 2)[1] : o[1])) || 1;
    k.poly([p.P(...a, 31.2), p.P(...b, 31.2), p.P(...b, 33), p.P(...a, 33)], edge, 0, [m[0] * s, 0, m[1] * s]);
    k.poly([p.P(...a, 31.2), p.P(...b, 31.2), p.P(...c, 25.4), p.P(...d, 25.4)], under, 0, [m[0] * s * .3, -1, m[1] * s * .3]);
    if (!k.lod && i % 2) beam(k, p.P(...b, 31.1), p.P(...c, 25.3), .12, seam);
  }
  const inner = mid.map(q => p.at(...q));
  k.cap(inner, 25.4, under, 0, true);
  if (!k.lod) for (const v of [24, 46, 68]) beam(k, p.P(-46, v, 25.3), p.P(4, v, 25.3), .12, seam);
  for (const [v, a, b] of [[0, 4, BACK], [WIDE, 4, BACK]]) {
    const m = p.dir(0, v ? 1 : -1);
    for (let i = 1; i < cuts.length; i++) { const x = Math.max(a, cuts[i - 1]), y = Math.min(b, cuts[i]); if (y > x) k.poly([p.P(x, v, 0), p.P(y, v, 0), p.P(y, v, top(y)), p.P(x, v, top(x))], metal, SURF.NONE, [m[0], 0, m[1]]); }
  }
  k.poly([p.P(BACK, 0, 0), p.P(BACK, WIDE, 0), p.P(BACK, WIDE, top(BACK)), p.P(BACK, 0, top(BACK))], stone, 0, [U[0], 0, U[1]]);
}
function entrance(k) {
  const F = p.side([4, WIDE], [4, 0]), G = p.side([-14, 80], [-14, 14]), H = p.side([-27, 84], [-27, 32]), spec = { wall: '#5b6468', glass: dark, refl: .5, bay: 3.2, floor: 3.2, win: [.94, .92], recess: .1, bars: [0, 0], metal: .4 };
  k.wall(F.a, F.b, 0, 31.2, spec);
  p.box(k, -20, 4, 6, 86, 8.6, 10.6, stone, { bottom: true });
  k.wall(G.a, G.b, 10.6, 25.4, spec);
  for (const [a, b] of [[[-14, 14], [4, 14]], [[4, 80], [-14, 80]]]) { const f = p.side(a, b); k.wall(f.a, f.b, 10.6, 25.4, spec); }
  p.box(k, -30, -14, 32, 84, 11.4, 16.6, stone, { bottom: true });
  const T = p.side([-30, 84], [-30, 32]);
  pane(k, T, 1.2, T.L - 1.2, 12.4, 15.8, '#3d5a5c', { d: .06 });
  if (k.lod < 2) for (let i = 0; i <= 16; i++) slab(k, T, 1.2 + (T.L - 2.4) * i / 16 - .06, 1.2 + (T.L - 2.4) * i / 16 + .06, .02, .2, 12.4, 15.8, '#7f8788');
  for (const v of [12, 35, 58, 81]) for (const g of [-1, 1]) beam(k, p.P(-34, v + g * .8, 0), p.P(-34 + (g > 0 ? 4 : -2), Math.min(78, Math.max(14, v + g * 9.5)), 26), 1.15, '#a9acad');
  for (const v of [18, 32, 46, 60, 74]) for (const g of [-1, 1]) beam(k, p.P(-14, v + g * .5, 0), p.P(-14, v + g * 5, 8.7), .7, '#a9acad');
  for (const [v0, v1] of [[-17, 0], [WIDE, WIDE + 12]]) {
    p.box(k, -6, 30, v0, v1, 0, 24.4, stone);
    const f = p.side([-6, v1], [-6, v0]);
    if (k.lod < 2) for (let i = 1; i < 12; i++) slab(k, f, 0, f.L, 0, .04, i * 2 - .04, i * 2 + .04, '#948f86');
  }
  const f = p.side([-6, 0], [-6, -17]);
  if (!k.lod) face(k, f, 5, 13, .3, 3, 11, (c, w, h) => {
    c.fillStyle = '#e9e6df'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h * .46); c.rotate(-Math.PI / 2); c.fillStyle = '#27435f'; c.font = `800 ${w * .52}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BOSTON', 0, 0, h * .8); c.restore();
    c.fillStyle = '#7b2f38'; c.font = `700 ${w * .26}px Arial, sans-serif`; c.textAlign = 'center'; c.fillText('BCEC', w / 2, h * .96);
  }, { px: 256 });
  p.box(k, -46, -8, 4, 88, 0, .06, '#8f8a82');
  if (k.lod < 2) for (let v = 8; v < 88; v += 6) k.cyl(...p.at(-44, v), .45, .45, 0, .8, '#b6b0a5', { seg: 8 });
}
const block = (u0, u1, v0, v1) => [p.at(u0, v0), p.at(u1, v0), p.at(u1, v1), p.at(u0, v1)];
export const conventionCenter = [{
  name: 'Boston Convention and Exhibition Center', home: 'seaport', outline: [RING], height: 33, wide: true, ghost: true, open: true, error: [.3, 1.2, 5],
  walls: [block(4, BACK, 0, WIDE), block(-6, 30, -17, 0), block(-6, 30, WIDE, WIDE + 12), ...[12, 35, 58, 81].map(v => block(-35, -33, v - 1.6, v + 1.6)), ...[18, 32, 46, 60, 74].map(v => block(-14.6, -13.4, v - 1, v + 1))],
  build(k) { hall(k); entrance(k); }
}];
