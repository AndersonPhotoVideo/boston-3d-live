import { SURF, beam, tidy } from './kit.js';
import { front, edges, xyz, pane, slab, glass, face, letters } from './shop-parts.js';

const RING = [[125.8, 128.4], [130.5, 98.6], [145.8, 77.9], [172.9, 36.9], [136.7, 12.7], [128.9, 24.3], [122.9, 29.6], [114.5, 34.8], [105.3, 38.6], [91.6, 41], [77.8, 40.1], [63.7, 35.4], [49.8, 26], [43.7, 19.4], [35, 3.9], [31.5, -13.5], [-13.2, -21.2], [-31.7, 91], [-48.9, 188.1], [24.8, 200.9], [25.3, 196.9], [51.2, 201.4], [111.9, 210.8], [116.5, 208.4], [156.4, 150.3]];
const brick = '#96543f', cast = '#cfc3b2', green = '#6fb59a', frame = '#d9d2c6', pane2 = '#3d5058', H = 14.6;
const canal = { wall: cast, glass: pane2, refl: .45, bay: 5.4, floor: 4.6, win: [.8, .74], recess: .3, bars: [1, 1], metal: 0 };
const street = { wall: brick, finish: SURF.BRICK, glass: pane2, refl: .35, bay: 7.4, floor: 4.7, win: [.62, .5], recess: .3, bars: [1, 0], metal: 0 };
const shops = { wall: '#5b4a40', glass: '#2f3a40', refl: .4, bay: 5.4, floor: 4.6, win: [.86, .8], recess: .35, bars: [0, 0], metal: 0 };

function gable(k, f, s, w, y0, eave, peak, out, { glazed = pane2, roof = green } = {}) {
  const a = s - w / 2, b = s + w / 2, P = (q, d, y) => xyz(f, q, d, y), N = [f.n[0], 0, f.n[1]];
  k.poly([P(a, out, y0), P(b, out, y0), P(b, out, eave), P(s, out, peak), P(a, out, eave)], cast, 0, N);
  k.poly([P(a + .9, out + .04, y0 + .3), P(b - .9, out + .04, y0 + .3), P(b - .9, out + .04, eave - .3), P(s, out + .04, peak - 1.1), P(a + .9, out + .04, eave - .3)], glazed, SURF.WINDOW, N);
  for (const [q, g] of [[a, -1], [b, 1]]) {
    k.poly([P(q, -2, y0), P(q, out, y0), P(q, out, eave), P(q, -2, eave)], cast, 0, [f.u[0] * g, 0, f.u[1] * g]);
    const up = [f.u[0] * g * (peak - eave), w / 2, f.u[1] * g * (peak - eave)];
    k.poly([P(q + g * .5, out + .5, eave - .3), P(q + g * .5, -9, eave - .3), P(s, -9, peak + .1), P(s, out + .5, peak + .1)], roof, 0, up);
    if (k.lod < 2) beam(k, P(q + g * .4, out + .25, eave - .2), P(s, out + .25, peak + .1), .4, roof);
  }
  if (k.lod === 2) return;
  for (let i = 1; i < 6; i++) { const q = a + .9 + (w - 1.8) * i / 6, y = eave - .3 + (peak - 1.1 - eave + .3) * (1 - Math.abs(q - s) / (w / 2 - .9)); slab(k, f, q - .07, q + .07, out + .02, out + .12, y0 + .3, y, frame); }
  for (let y = y0 + 2.4; y < eave; y += 2.1) slab(k, f, a + .9, b - .9, out + .02, out + .12, y - .06, y + .06, frame);
}
function lantern(k, x, z, r, y) {
  const o = (s, m = 8) => Array.from({ length: m }, (_, i) => { const a = Math.PI * 2 * (i + .5) / m; return [x + Math.cos(a) * s, z + Math.sin(a) * s]; });
  k.prism(o(r), y, y + 3.4, { wall: frame, glass: '#7e9aa3', refl: .5, bay: 1.6, floor: 1.7, win: [.88, .86], recess: .06, bars: [0, 0], metal: .3 }, false);
  k.loft(o(r + .3), y + 3.4, o(r * .55), y + 7, '#8fa6ad', SURF.WINDOW); k.prism(o(r * .5), y + 7, y + 8.4, frame, false); k.pyramid(o(r * .62), y + 8.4, y + 11, '#9db0b4');
  if (k.lod < 2) for (const [a, b] of o(r + .3).map((q, i) => [q, o(r * .55)[i]])) beam(k, [a[0], y + 3.4, a[1]], [b[0], y + 7, b[1]], .16, '#eceae4');
}
function mall(k) {
  const E = edges(tidy(RING)), curve = new Set([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
  k.prism(RING, 0, 5, i => curve.has(i) ? shops : shops, false);
  k.prism(RING, 5, H - .9, i => curve.has(i) ? canal : street, false);
  k.prism(RING, H - .9, H, i => cast, { floor: '#c9c7c0', wall: cast, height: .8 });
  if (k.lod < 2) E.forEach((f, i) => { slab(k, f, 0, f.L, 0, .22, 4.8, 5.4, cast); slab(k, f, 0, f.L, 0, .3, H - 1, H - .5, cast); if (curve.has(i)) for (let s = 0; s <= f.L; s += f.L / Math.max(1, Math.round(f.L / 6))) slab(k, f, Math.max(0, s - .35), Math.min(f.L, s + .35), 0, .3, 0, H - 1, i % 2 ? brick : cast); });
  const spine = [[67.8, 38], [83.5, 40.5], [57.5, 201.6], [42, 199]];
  k.pitched(spine, H + .6, H + 6.2, '#7fb8a4', { gable: '#6f8b92', eaves: .3, finish: SURF.WINDOW });
  if (k.lod < 2) for (const [x, z, w, d, h] of [[8, 14, 13, 26, 3.2], [6, 78, 9, 7, 2.4], [-8, 118, 8, 12, 2.2], [38, 104, 7, 9, 2.4], [30, 60, 6, 6, 1.8], [96, 74, 12, 6, 2], [92, 104, 7, 8, 2.6], [116, 158, 26, 12, 3], [104, 60, 6, 6, 1.8], [24, 146, 6, 8, 2]]) k.box(x, z, w, d, H, H + h, '#b9bab6', { rot: .16 });
  lantern(k, 73.6, 58, 6.2, H + 5); lantern(k, 53.6, 181, 5.4, H + 5);
  for (const [x, z] of [[73.6, 58], [53.6, 181]]) k.pitched([[x - 13.8, z - 4], [x - 12.6, z - 11.3], [x + 13.8, z + 4 - 11.3 + 7.3 - 3], [x + 12.6, z + 8]], H + .4, H + 4.6, green, { gable: cast, eaves: .4 });
  const f = front([63.7, 35.4], [91.6, 41]), g = front([91.6, 41], [63.7, 35.4]), F = f.n[1] < 0 ? f : g, m = F.L / 2;
  gable(k, F, m, 14.5, 0, 15.6, 21.4, 2.2); gable(k, F, m, 12.5, 0, 8.6, 12.4, 3.4);
  slab(k, F, m - 5.6, m + 5.6, 3.42, 3.7, 4.3, 5.7, '#40403e'); pane(k, F, m - 5, m + 5, 0, 4.1, '#2c363b', { d: 3.5 });
  if (k.lod < 2) for (let i = 0; i <= 8; i++) slab(k, F, m - 5 + i * 1.25 - .06, m - 5 + i * 1.25 + .06, 3.48, 3.6, 0, 4.1, '#c8b79c');
  if (!k.lod) {
    face(k, F, m, 5, 3.74, 10.4, 1.25, letters('GALLERIA', '#f1efe6', { font: '900 # Arial, sans-serif', stretch: 2 }));
    face(k, F, m, 14.5, 2.4, 11, 1.9, letters('CambridgeSide', '#ffffff', { font: '500 # Georgia, serif', size: .86 }), { glow: .5 });
  }
  const S = front([111.9, 210.8], [51.2, 201.4]), T = S.n[1] > 0 ? S : front([51.2, 201.4], [111.9, 210.8]), q = T.a[0] < 60 ? 5 : T.L - 5;
  gable(k, T, q, 13, 0, 15.4, 20.6, 1.8);
  if (!k.lod) face(k, T, q, 6.2, 2, 9, 1.5, letters('CambridgeSide', '#ffffff', { font: '500 # Georgia, serif', size: .86 }), { glow: .5 });
}
export const cambridgeSide = [{ name: 'CambridgeSide', home: 'eastcambridge', outline: [RING], height: 30, wide: true, ghost: true, error: [.25, 1, 4], build: mall }];
