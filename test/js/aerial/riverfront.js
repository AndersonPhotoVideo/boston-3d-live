import { SURF, beam, tidy } from './kit.js';
import { front, xyz, pane, slab, face, letters } from './shop-parts.js';
import { sill, solid } from './kendall-parts.js';

const A = tidy([[579.8, -37.1], [625.1, -33.1], [643.8, -30.6], [641.9, -11.5], [632.5, -12.4], [630.8, 5.4], [612.2, 3.3], [612.7, -1.3], [608.2, -1.8], [603.4, 2.4], [576.2, -.3]]);
const B = tidy([[783.3, -16.6], [781.4, 2.6], [768.3, 1.1], [767.8, 6.6], [766.9, 10.7], [764.9, 13.6], [762, 16], [758.9, 17.2], [755.4, 17.3], [729.3, 14.8], [729.5, 10.1], [725, 9.6], [720.4, 13.9], [693.4, 11.3], [695.1, -7.1], [704.1, -6.3], [705.9, -24.8]]);
const G = tidy([[630.8, 5.4], [632.5, -12.4], [641.9, -11.5], [643.8, -30.6], [705.9, -24.8], [704.1, -6.3], [695.1, -7.1], [693.4, 11.3]]);
const ATOP = tidy([[587, -36.4], [625.1, -33.1], [643.8, -30.6], [641.9, -11.5], [624.2, -9.8], [597.8, -11.8], [598.4, -17.4], [585.4, -18.6]]);
const BTOP = tidy([[783.3, -16.6], [781.4, 2.6], [768.3, 1.1], [759, 1.4], [713.4, -.8], [713.9, -5.4], [704.1, -6.3], [705.9, -24.8]]);
const red = '#a24a3a', dim = '#8a3f33', granite = '#3b3634', dark = '#1f272d', F = 3.43, BASE = 4.6;

const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const curve = (a, b) => len(a, b) < 5 && a[0] > 755 && a[0] < 768.5 && a[1] > 1.2 && b[1] > 1.2;
const slot = (a, b) => len(a, b) < 6.8 && !curve(a, b) && Math.min(a[1], b[1]) < 11 && Math.max(a[1], b[1]) > -2.6;
const band = (i, a, b) => {
  const L = len(a, b);
  if (slot(a, b)) return { wall: '#2b3338', glass: '#33444f', refl: .6, bay: L / 3, floor: F / 2, win: [.94, .95], recess: .05, bars: [0, 0], metal: .5 };
  const w = curve(a, b) ? 1 : Math.max(.5, (L - 1.9) / L);
  return { wall: red, finish: SURF.BRICK, glass: dark, refl: .5, bay: L, floor: F, win: [w, .43], recess: .42, bars: [Math.min(7, Math.max(1, Math.round(L / 2.2))), 0], seed: 6 };
};
function shaft(k, ring, top, y0, y1, y2) {
  const E = ring.map((p, i) => front(p, ring[(i + 1) % ring.length]));
  k.prism(ring, y0, y1, band, { floor: '#d3d1cb', wall: red, height: .9, thick: .4, finish: SURF.BRICK });
  k.prism(top, y1, y2, (i, a, b) => len(a, b) > 12 ? { ...band(i, a, b), bay: 6.5, floor: y2 - y1, win: [.36, .3], recess: .25, bars: [0, 0] } : { wall: red, finish: SURF.BRICK, blank: true }, { floor: '#8d8c88', wall: red, height: .7, thick: .4, finish: SURF.BRICK });
  if (k.lod) return;
  const n = Math.round((y1 - y0) / F), h = (y1 - y0) / n;
  for (const f of E) {
    if (slot(f.a, f.b)) { for (let s = 0; s <= 3; s++) pane(k, f, Math.min(f.L - .1, f.L * s / 3), Math.min(f.L, f.L * s / 3 + .1), y0, y1, '#596268', { d: .07 }); continue; }
    const m = curve(f.a, f.b) ? 0 : .95;
    for (let j = 0; j < n; j++) sill(k, f, m, f.L - m, y0 + (j + .285) * h - .16, .16, .1, dim);
    const c = m ? Math.round((f.L - 2 * m) / 2.2) : 2;
    if (m) for (const q of [m - .06, f.L - m]) pane(k, f, q, q + .06, y0, y1, dim, { d: .03 });
    slab(k, f, 0, f.L, 0, .12, y1 + .55, y1 + .9, dim, { bottom: true });
  }
}
function ground(k, ring, skip) {
  k.prism(ring, 0, BASE, (i, a, b) => slot(a, b) ? { wall: '#2b3338', glass: '#40545f', refl: .55, bay: len(a, b) / 3, floor: BASE, win: [.94, .95], recess: .05, bars: [0, 1], metal: .5 } : { wall: red, finish: SURF.BRICK, glass: '#2b363d', refl: .45, bay: curve(a, b) ? len(a, b) : 5.6, floor: BASE, win: [.68, .66], recess: .5, bars: [2, 1], seed: 8 }, false);
  if (k.lod === 2) return;
  ring.forEach((p, i) => {
    const f = front(p, ring[(i + 1) % ring.length]);
    if (skip(f) || slot(f.a, f.b)) return;
    slab(k, f, 0, f.L, 0, .16, BASE - .34, BASE - .06, dim, { bottom: true });
    if (k.lod) return;
    slab(k, f, 0, f.L, 0, .1, 0, .55, granite);
    const n = Math.max(1, Math.round(f.L / 5.6)), w = f.L / n;
    if (!curve(f.a, f.b)) for (let j = 0; j < n; j++) { const c = w * (j + .5), q = w * .34; slab(k, f, c - q, c + q, 0, .18, BASE * .17 - .14, BASE * .17, '#b9ada0'); slab(k, f, c - q - .1, c + q + .1, 0, .14, BASE * .83, BASE * .83 + .22, '#b9ada0'); }
  });
}
function entry(k, f, name) {
  const c = f.L / 2, w = Math.min(2.1, c - .25);
  slab(k, f, c - w - 1.4, c + w + 1.4, .05, 4.4, 3.7, 4.15, '#4a4644', { bottom: true });
  if (k.lod) return;
  for (const s of [-w - 1.1, w + 1.1]) k.cyl(...f.at(c + s, 4), .2, .2, 0, 3.7, '#8f8a84', { seg: 10, cap: false });
  pane(k, f, c - w, c + w, .05, 2.9, '#56707c', { d: .12 });
  for (let i = 0; i <= 4; i++) slab(k, f, c - w + i * w / 2 - .05, c - w + i * w / 2 + .05, .05, .22, 0, 2.95, '#a7a9a7');
  slab(k, f, c - w, c + w, .05, .24, 2.85, 3, '#a7a9a7');
  for (const s of [-.16, .16]) slab(k, f, c + s - .025, c + s + .025, .22, .32, .85, 1.75, '#d8d9d6');
  face(k, f, c, 3.92, 4.44, 4.6, .42, letters(name, '#ece7dc', { font: '700 # Arial, sans-serif', size: .86 }), { px: 256, glow: .3 });
}
function garage(k) {
  const H = 11.2, E = G.map((p, i) => front(p, G[(i + 1) % G.length])), out = E.filter(f => f.L > 50);
  k.prism(G, 0, H, (i, a, b) => len(a, b) > 50 ? { wall: red, finish: SURF.BRICK, glass: '#15191b', refl: .05, bay: 10.4, floor: H / 3, win: [.86, .4], recess: .7, bars: [0, 0], seed: 9 } : { wall: red, finish: SURF.BRICK, blank: true }, { floor: '#9fa3a4', wall: red, height: 1, thick: .4, finish: SURF.BRICK });
  if (k.lod === 2) return;
  for (const f of out) for (const y of [H / 3 - .2, H * 2 / 3 - .2, H + .7]) slab(k, f, 0, f.L, 0, .12, y, y + .3, dim, { bottom: true });
  if (k.lod) return;
  const mid = front([632, -4], [694, 1.6]);
  slab(k, mid, .6, mid.L - .6, -.3, 0, H, H + .55, red, { finish: SURF.BRICK });
  for (let i = 0; i < 3; i++) for (const [z, d] of [[-17, 0], [2.6, 0]]) { const x = 648 + i * 16 + (z > 0 ? -4 : 0), y = z + (x - 648) * .09; k.cyl(x, y, .1, .07, H, H + 5.4, '#6d7274', { seg: 6, cap: false }); k.box(x, y, 1.5, .4, H + 5.4, H + 5.55, '#7b8082', { rot: .09, bottom: true }); }
  for (let i = 0; i < 9; i++) { const x = 650 + i * 5.4; k.box(x, -23.4 + (x - 650) * .093, .12, 4.8, H + .02, H + .04, '#e4e3dc', { rot: .093 }); }
  const f = out.find(q => q.n[1] > .5);
  for (const s of [[647, 7], [671.2, 9.2]].map(p => (p[0] - f.a[0]) * (f.b[0] - f.a[0]) / f.L + (p[1] - f.a[1]) * (f.b[1] - f.a[1]) / f.L)) { slab(k, f, s - 3.6, s + 3.6, 0, .2, 3.2, 3.62, '#d2b33c', { bottom: true }); pane(k, f, s - 3.4, s + 3.4, .02, 3.2, '#111517', { d: .05 }); for (const q of [-3.5, 0, 3.5]) slab(k, f, s + q - .14, s + q + .14, 0, .16, 0, 3.2, dim); }
}
function corner(k, x, z, rot, top) {
  const n = Math.round((top - BASE) / F), h = (top - BASE) / n;
  for (let j = 0; j < n; j++) {
    const y = BASE + (j + .285) * h;
    k.box(x, z, 3.6, 3.6, y, y + h * .43, '#46535d', { rot });
    if (!k.lod) k.box(x, z, 3.8, 3.8, y - .16, y, dim, { rot, bottom: true });
  }
}
function build(k) {
  const y1 = BASE + 15 * F, b1 = BASE + 11 * F;
  solid([[A, 0, y1], [B, 0, b1], [G, 0, 11.2], [ATOP, y1, y1 + 5.4], [BTOP, b1, b1 + 5.4]]);
  shaft(k, A, ATOP, BASE, y1, y1 + 5.4); shaft(k, B, BTOP, BASE, b1, b1 + 5.4);
  ground(k, A, f => f.a[0] > 631 && f.b[0] > 631); ground(k, B, f => f.a[0] < 706.5 && f.b[0] < 706.5);
  garage(k); solid([]);
  if (k.lod < 2) { corner(k, 779.95, .8, .1, b1); }
  const roofs = [[634, -21.6, 8, 8.4, y1 + 5.4, 3], [718, -17.6, 14, 10, b1 + 5.4, 2.6], [752, -9, 6, 4, b1 + 5.4, 2.2]];
  if (k.lod < 2) for (const [x, z, w, d, y, h] of roofs) { k.box(x, z, w, d, y, y + h, '#a9a69e', { rot: .1 }); if (!k.lod) for (const o of [-.24, .24]) k.cyl(x + w * o, z, 1.4, 1.4, y + h, y + h + .7, '#6b6d6b', { seg: 12 }); }
  if (k.lod < 2) for (const [r, name] of [[A, '101 MAIN STREET'], [B, 'ONE MAIN STREET']]) { const f = r.map((p, i) => front(p, r[(i + 1) % r.length])).find(q => q.L < 5 && q.L > 4 && q.n[1] > .9); entry(k, f, name); }
}
export const riverfront = [{ name: 'Riverfront Office Park', home: 'kendall', wide: true, ghost: true, outline: [A, B, G], footing: [], height: 64, error: [.12, .7, 3], build }];
