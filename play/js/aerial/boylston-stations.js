import { SURF, circle } from './kit.js';
import { front, xyz, slab, pane, archBand, beam, glazed, sashWindow, archedWindow, rod } from './wall-parts.js';

const RING = [[-641.8, 56], [-644.6, 25], [-620.5, 23.1], [-620, 36.2], [-632.3, 37.1], [-631.9, 42.4], [-596.8, 39.5], [-595.7, 50], [-594.6, 49.9], [-594.3, 53.5]];
const F = front([-641.8, 56], [-594.3, 53.5]);
const A1 = 23, B0 = 29.3, B1 = F.L, BACK = 13.6;
const BRICK = '#8f4a38', BROWN = '#775040', RING_STONE = '#93695a', DARKER = '#5d3f35', SLATE = '#4c535b', TEAL = '#1f5c56', FRAME = '#26302f', COPPER = '#8fc0ae', DOOR = '#8c2f2a';
const R = SURF.RUSTIC, A = SURF.ASHLAR, B = SURF.BRICK;
const N = [F.n[0], 0, F.n[1]];

function hall(k, s0, s1, eave, peak, depth, stone) {
  const m = (s0 + s1) / 2, h = (s1 - s0) / 2, rise = peak - eave;
  k.wall(F.at(s0), F.at(s1), 0, stone, { wall: BROWN, finish: R, blank: true }); k.wall(F.at(s0), F.at(s1), stone, eave, { wall: BRICK, finish: B, blank: true });
  k.wall(F.at(s1), F.at(s1, -depth), 0, eave, { wall: BRICK, finish: B, blank: true }); k.wall(F.at(s1, -depth), F.at(s0, -depth), 0, eave, { wall: BRICK, finish: B, blank: true }); k.wall(F.at(s0, -depth), F.at(s0), 0, eave, { wall: BRICK, finish: B, blank: true });
  k.poly([xyz(F, s0, 0, eave), xyz(F, s1, 0, eave), xyz(F, m, 0, peak)], BRICK, B, N);
  k.poly([xyz(F, s0, -depth, eave), xyz(F, s1, -depth, eave), xyz(F, m, -depth, peak)], BRICK, B, N.map(v => -v));
  for (const e of [-1, 1]) {
    const q = m + e * (h + .3), y = eave - rise * .3 / h;
    k.poly([xyz(F, q, -.25, y), xyz(F, q, -depth - .3, y), xyz(F, m, -depth - .3, peak), xyz(F, m, -.25, peak)], SLATE, SURF.SLATE, [F.u[0] * e * rise, h, F.u[1] * e * rise]);
    beam(k, xyz(F, m + e * (h + .1), -.05, eave - .02), xyz(F, m, -.05, peak + .1), .5, DARKER, { ends: true });
  }
  const [x, z] = F.at(m, 0);
  if (k.lod < 2) { k.cyl(x, z, .3, .24, peak, peak + .5, DARKER, { seg: 10 }); k.dome(x, z, .45, peak + .5, .6, DARKER, { seg: 10, rings: 4 }); }
}
function shaft(k, s, y, r = .52) {
  const [x, z] = F.at(s, .12);
  k.cyl(x, z, r, r * .94, 0, y, BROWN, { seg: 14, finish: R });
  if (k.lod > 1) return;
  for (const q of [.5, 8.8, y - 1.5]) k.cyl(x, z, r * 1.2, r * 1.2, q - .22, q + .22, RING_STONE, { seg: 14, finish: A });
  k.cyl(x, z, r * 1.05, r * 1.35, y, y + .8, RING_STONE, { seg: 14, finish: A }); k.dome(x, z, r * .85, y + .8, .85, DARKER, { seg: 12, rings: 4 });
}
function arcade(k, list, y, h, w, frame) {
  for (const s of list) {
    archedWindow(k, F, s, y, w, h, { wall: BROWN, ring: RING_STONE, width: .52, jamb: .24, frame, bars: [0, 1], depth: .22 });
    if (k.lod > 1) continue;
    slab(k, F, s - w / 2 - .3, s + w / 2 + .3, 0, .3, y - .28, y, RING_STONE, { finish: A, bottom: true });
    if (!k.lod) for (const e of [-1, 1]) for (const d of [.42, .68]) { const [x, z] = F.at(s + e * (w / 2 + d), .1); k.cyl(x, z, .1, .1, y, y + h - w / 2 - .25, RING_STONE, { seg: 8, cap: false }); k.cyl(x, z, .11, .16, y + h - w / 2 - .25, y + h - w / 2, BROWN, { seg: 8 }); }
  }
}
function peakWindow(k, s, y, w, h, n, r, frame) {
  const step = w / n;
  for (let i = 0; i < n; i++) glazed(k, F, s - w / 2 + step * (i + .5), y, step - .32, h, { frame, bars: [0, 1] });
  if (k.lod > 1) return;
  for (let i = 0; i <= n; i++) slab(k, F, s - w / 2 + step * i - .17, s - w / 2 + step * i + .17, 0, .2, y, y + h, BROWN, { finish: A });
  for (const [a, b] of [[y - .3, y], [y + h, y + h + .5]]) slab(k, F, s - w / 2 - .5, s + w / 2 + .5, 0, .26, a, b, BROWN, { finish: A, bottom: true });
  archBand(k, F, s, y + h + .5, r, r + .75, 0, .24, BROWN, { finish: R, seg: 14 });
  const P = Array.from({ length: 11 }, (_, i) => xyz(F, s + Math.cos(i / 10 * Math.PI) * r, .06, y + h + .5 + Math.sin(i / 10 * Math.PI) * r));
  k.poly(P, '#a2604a', B, N);
}
const text = (t, colour, ls = .12) => (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = colour; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 ${h * .82}px Arial, sans-serif`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${h * ls}px`;
  ctx.fillText(t, w / 2, h * .54, w * .97);
};
const arcText = (t, r) => (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#e2c98d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const px = w / (2 * r + 1.4), q = (r + .02) * px; ctx.font = `700 ${.5 * px}px Georgia, serif`;
  for (let i = 0; i < t.length; i++) { const a = -Math.PI * .27 + Math.PI * .54 * i / (t.length - 1); ctx.save(); ctx.translate(w / 2 + Math.sin(a) * q, h - Math.cos(a) * q); ctx.rotate(a); ctx.fillText(t[i], 0, 0); ctx.restore(); }
};

function college(k) {
  hall(k, 0, A1, 19.4, 28, 31, 14);
  shaft(k, .35, 19.6); shaft(k, A1 - .35, 18.4);
  arcade(k, [4.1, 7, 10.9, 13.7, 17.3, 19.9], 9.7, 3.9, 1.6, FRAME);
  archedWindow(k, F, 5.3, 2.3, 3.5, 4.3, { wall: BROWN, ring: RING_STONE, width: 1, jamb: .6, frame: TEAL, bars: [2, 4], depth: .3 });
  archedWindow(k, F, 10.7, 2.3, 1.5, 4.1, { wall: BROWN, ring: RING_STONE, width: .5, jamb: .4, frame: TEAL, bars: [0, 3], depth: .26 });
  archedWindow(k, F, 16.4, 0, 3.7, 5.9, { wall: BROWN, ring: RING_STONE, width: 1.5, jamb: 1.3, frame: '#c99a2c', glass: '#4a5458', bars: [2, 3], depth: .4 });
  for (const [s, n] of [[5.9, 2], [12.5, 3], [18.8, 2]]) for (let i = 0; i < n; i++) sashWindow(k, F, s + (i - (n - 1) / 2) * 1.75, 15.4, 1.3, 3.4, { trim: BROWN, frame: FRAME, side: .26, finish: A, bars: [0, 2] });
  peakWindow(k, 11.6, 21, 7, 1.7, 4, 2.1, FRAME);
  if (k.lod > 1) return;
  slab(k, F, .8, A1 - .8, 0, .2, 13.9, 14.3, BROWN, { finish: A, bottom: true });
  archBand(k, F, 16.4, 4.05, 1.86, 2.1, 0, .46, '#d8a92f', { seg: 16 }); for (const e of [-1, 1]) slab(k, F, 16.4 + e * 1.98 - .12, 16.4 + e * 1.98 + .12, 0, .46, 0, 4.05, '#d8a92f');
  slab(k, F, 14.7, 18.1, .06, .3, 3.7, 3.95, '#d8a92f', { bottom: true });
  slab(k, F, 1.6, 21.6, .42, .52, 8.42, 9.1, '#4c4a48', { metal: true, bottom: true });
  for (const s of [2, 7, 12, 17, 21.2]) slab(k, F, s - .04, s + .04, 0, .44, 8.7, 8.78, '#4c4a48');
  k.sign(...xyz(F, 11.6, .56, 8.76), 19.4, .62, F.n, text('BOSTON ARCHITECTURAL COLLEGE', '#eceae4'), { px: 1024, glow: .4 });
}
function link(k) {
  const a = A1, b = B0, m = (a + b) / 2;
  k.prism([F.at(a), F.at(b), F.at(b, -BACK), F.at(a, -BACK)], 0, 13, { wall: BROWN, finish: R, blank: true }, { floor: '#5f5f5e', wall: BROWN, height: 1.1, coping: RING_STONE });
  archedWindow(k, F, m, 0, 3.5, 4.8, { wall: BROWN, ring: RING_STONE, width: .95, jamb: .7, frame: TEAL, glass: '#46433a', bars: [2, 3], depth: .32 });
  for (const e of [-1.55, 0, 1.55]) sashWindow(k, F, m + e, 9, 1.1, 3.1, { trim: BROWN, frame: TEAL, side: .22, finish: A, bars: [0, 2] });
  if (k.lod > 1) return;
  slab(k, F, a + .4, b - .4, 0, .24, 12.6, 13, RING_STONE, { finish: A, bottom: true });
  if (!k.lod) for (let i = 0; i < 6; i++) archBand(k, F, a + .85 + i * .92, 13.55, .14, .32, 0, .1, RING_STONE, { a1: Math.PI * 2, seg: 12 });
}
function firehouse(k) {
  hall(k, B0, B1, 13.6, 22, BACK, 12.3);
  shaft(k, B0 + .35, 13.4, .48); shaft(k, B1 - .35, 13, .48);
  const L = B0 + 5.1, E = B1 - 4.6;
  for (const [s, t] of [[L, '15 LADDER 15'], [E, '33 ENGINE 33']]) {
    archedWindow(k, F, s, 0, 5, 5.6, { wall: BROWN, ring: RING_STONE, width: 1.45, jamb: .75, frame: DOOR, glass: '#4c5355', bars: [5, 6], depth: .34 });
    if (k.lod > 1) continue;
    archBand(k, F, s, 3.1, 2.62, 3.3, .3, .4, '#33312d', { a0: Math.PI * .2, a1: Math.PI * .8, seg: 16 });
    k.sign(...xyz(F, s, .44, 3.1 + 1.85), 7.4, 3.7, F.n, arcText(t, 3), { px: 1024, glow: .3 });
    for (const e of [-1, 1]) { const [x, z] = F.at(s + e * 3.05, .75); k.cyl(x, z, .14, .14, 0, .9, '#d9b332', { seg: 10 }); k.dome(x, z, .14, .9, .12, '#d9b332', { seg: 10, rings: 3 }); }
  }
  arcade(k, [2.8, 5.1, 7.4, 10.9, 13.1, 15.3].map(s => B0 + s), 7.9, 3.5, 1.35, TEAL);
  peakWindow(k, (B0 + B1) / 2, 14.4, 7, 1.7, 4, 1.9, TEAL);
  if (k.lod < 2) {
    slab(k, F, B0 + .8, B1 - .8, 0, .2, 12.2, 12.55, BROWN, { finish: A, bottom: true });
    rod(k, F, [B0 + 9.1, .2, 9.4], [B0 + 10.4, 2.6, 12.4], .07, '#c9c6bd');
    const a = [B0 + 9.95, 1.75, 11.3], b = [B0 + 10.35, 2.5, 12.3], drop = 1.5;
    for (const e of [1, -1]) for (let i = 0; i < 7; i++) k.poly([xyz(F, a[0], a[1], a[2] - drop * i / 7), xyz(F, b[0], b[1], b[2] - drop * i / 7), xyz(F, b[0], b[1], b[2] - drop * (i + 1) / 7), xyz(F, a[0], a[1], a[2] - drop * (i + 1) / 7)], i < 4 ? '#34456f' : i % 2 ? '#e9e4da' : '#a5343a', 0, [e * F.u[0], 0, e * F.u[1]]);
  }
  for (const [s, d] of [[(B0 + B1) / 2, -9], [B0 - 2.4, -9]]) {
    const [x, z] = F.at(s, d), y = s > B0 ? 21 : 13;
    k.box(x, z, 1.9, 1.9, y, y + 2.2, '#3b4a45', { rot: F.rot }); if (k.lod < 2) for (let i = 0; i < 4; i++) k.box(x, z, 2.2, 2.2, y + .7 + i * .38, y + .82 + i * .38, '#5d7f74', { rot: F.rot, bottom: true });
    k.box(x, z, 2.7, 2.7, y + 2.2, y + 2.4, COPPER, { rot: F.rot, bottom: true }); k.loft(circle(x, z, 1.75, 4, 1.75, F.rot + Math.PI / 4), y + 2.4, circle(x, z, .5, 4, .5, F.rot + Math.PI / 4), y + 3.4, COPPER); k.loft(circle(x, z, .5, 4, .5, F.rot + Math.PI / 4), y + 3.4, circle(x, z, .03, 4, .03, F.rot + Math.PI / 4), y + 5.4, COPPER);
  }
}
export const boylstonStations = [{
  name: '941-955 Boylston Street', home: 'backbay', outline: [RING], height: 29, wide: true, error: [.2, 1, 3.5],
  oldShops: { spot: [-617.25, 41.27], street: 'Boylston Street', wall: [[-594.3, 53.5], [-641.8, 56]], bays: 6 },
  build(k) {
    college(k); link(k); firehouse(k);
    if (k.lod > 1) return;
    const west = front(F.at(0, -31), F.at(0, 0)), east = front(F.at(B1, 0), F.at(B1, -BACK)), rear = front(F.at(A1, -31), F.at(0, -31)), hind = front(F.at(B1, -BACK), F.at(B0, -BACK)), inner = front(F.at(A1, -BACK), F.at(A1, -31));
    for (const [f, rows] of [[west, [2, 9.8, 15.2]], [east, [2, 8]], [rear, [2, 9.8, 15.2]], [hind, [2, 8]], [inner, [2, 9.8, 15.2]]]) { const n = Math.max(1, Math.round((f.L - 2) / 3.4)), step = (f.L - 1.6) / n; for (let i = 0; i < n; i++) for (const y of rows) sashWindow(k, f, .8 + step * (i + .5), y, 1.3, 2.5, { trim: BROWN, frame: FRAME, finish: A }); }
  },
}];
