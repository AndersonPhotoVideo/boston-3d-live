import { SURF, tidy } from './kit.js';
import { front, edges, pane, slab, face, flag, stack } from './shop-parts.js';

const RING = [[-350.2, -44.2], [-409.3, 8.3], [-416.2, .9], [-417.3, 1.8], [-446.5, -30.1], [-452.8, -25.3], [-469.2, -44.5], [-463.6, -49.7], [-491.9, -81.1], [-490.3, -82.7], [-497.8, -91.4], [-449.2, -134.4], [-395.5, -93], [-350.2, -44.2]];
const buff = '#ad925f', pale = '#bfa676', shade = '#8c7448', dark = '#2f373b', f = front([-490, -82.5], [-409.4, 8.8]), S = 55.1, H = 31;
const wide = { wall: buff, finish: SURF.BRICK, glass: '#39444a', refl: .3, bay: 5.2, floor: 3.85, win: [.72, .52], recess: .3, bars: [3, 1], metal: 0 };
const slim = { wall: pale, finish: SURF.BRICK, glass: '#39444a', refl: .3, bay: 3.1, floor: 3.85, win: [.42, .6], recess: .35, bars: [1, 1], metal: 0 };

function block(k, s0, s1, d0, d1, y0, y1, spec, roof = '#8d867a') { k.prism([f.at(s0, d0), f.at(s1, d0), f.at(s1, d1), f.at(s0, d1)], y0, y1, spec, roof); }
function crown(k, s0, s1, d0, d1, y, h, n) {
  if (k.lod === 2) return;
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, up = h * (1 - Math.abs(i / n - .5) * .7); slab(k, f, s - .35, s + .35, d1 - .1, d1 + .35, y - 3.4, y + up, pale); slab(k, f, s - .35, s + .35, d0 - .35, d0 + .1, y - 3.4, y + up, pale); }
}
function tower(k) {
  block(k, S - 12.8, S + 12.8, -16, 8.1, 0, 36.5, slim); block(k, S - 10.2, S + 10.2, -13, 8.9, 36.5, 44, slim); block(k, S - 8, S + 8, -11, 9.8, 0, 52, slim); block(k, S - 6.4, S + 6.4, -9, 8, 52, 58, slim); block(k, S - 4.6, S + 4.6, -7, 6, 58, 62, pale);
  crown(k, S - 12.4, S + 12.4, -16, 8.1, 36.5, 1.6, 8); crown(k, S - 7.6, S + 7.6, -11, 9.8, 52, 1.8, 6); crown(k, S - 6, S + 6, -9, 8, 58, 1.6, 5); crown(k, S - 4.3, S + 4.3, -7, 6, 62, 1.4, 4);
  for (let i = 0; i < 4; i++) slab(k, f, S - 5.6 + i * 3.45, S - 4.75 + i * 3.45, 9.8, 10.5, 8, 53.4, pale);
  for (let i = 0; i < 3; i++) pane(k, f, S - 4.55 + i * 3.45, S - 2.35 + i * 3.45, 9, 50, dark, { d: 9.86, finish: SURF.WINDOW });
  if (k.lod < 2) for (let y = 11.6; y < 50; y += 3.85) for (let i = 0; i < 3; i++) slab(k, f, S - 4.6 + i * 3.45, S - 2.3 + i * 3.45, 9.86, 10.05, y, y + 1.1, shade);
  slab(k, f, S - 4.6, S + 4.6, 9.8, 11, 0, 8.4, pale); pane(k, f, S - 2.6, S + 2.6, 0, 6.6, '#23292b', { d: 11.05 });
  if (k.lod < 2) { slab(k, f, S - 2.7, S + 2.7, 11.02, 11.25, 2.9, 3.2, shade); for (const s of [-1.3, 0, 1.3]) slab(k, f, S + s - .06, S + s + .06, 11.05, 11.2, 0, 6.6, '#8b7a55'); }
  k.cyl(...f.at(S, 0), .12, .08, 62, 72, '#d9d7d0', { seg: 6 }); flag(k, f, S, .1, 71.6, 1.9, 3.2);
}
function wings(k) {
  k.prism(RING, 0, H, (i, a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) < 6 ? { blank: true, wall: buff, finish: SURF.BRICK } : wide, { floor: '#8d867a', wall: buff, height: 1.1 });
  for (const g of [-1, 1]) {
    const reach = g < 0 ? S : f.L - S, a = S + g * (12.8 + (reach - 12.8) * .4), b = S + g * (12.8 + (reach - 12.8) * .81), lo = Math.min(a, b), hi = Math.max(a, b);
    block(k, lo, hi, -6, 3.4, 0, H + 1.4, wide); crown(k, lo + .4, hi - .4, -6, 3.4, H + 1.4, 1.3, 7);
    if (k.lod < 2) for (let i = 0; i <= 7; i++) { const s = lo + .4 + (hi - lo - .8) * i / 7; slab(k, f, s - .4, s + .4, 3.4, 3.8, 4.8, H + .2, pale); }
  }
  if (k.lod < 2) for (const e of edges(tidy(RING))) if (e.L > 6) { slab(k, e, 0, e.L, 0, .22, 4.4, 4.9, pale); slab(k, e, 0, e.L, 0, .25, H - .5, H + .1, pale); }
  block(k, 118, 121.6, 3.4, 3.8, 0, 9, '#22272a');
  if (!k.lod) face(k, f, 119.8, 5.2, 3.95, 2.6, 6.6, stack('401', '#f4f2ec', '#22272a', { font: '700 # Arial, sans-serif' }), { px: 256, glow: .4 });
}
export const landmarkCenter = [{ name: 'Landmark Center', home: 'fenway', outline: [RING], height: 72, wide: true, ghost: true, error: [.25, 1, 4], build(k) { wings(k); tower(k); } }];
