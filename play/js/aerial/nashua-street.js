import { SURF, PROFILE } from './kit.js';
import { front, slab, pane, edges } from './shop-parts.js';

const HOME = 'zakim', brick = '#9a5948', pale = '#cfc6b8', roof = '#e3e2dd', dark = '#2f363b', red = '#8c4436';
const J = r => r.map(([u, v]) => [u - 256, v + 149]);
const JAIL = [[-273.3, 196.3], [-289.2, 192.2], [-287.4, 186.3], [-296.9, 183.4], [-296.3, 180.4], [-306.1, 178], [-305.7, 175.2], [-310.1, 174.4], [-307.9, 165.1], [-306.1, 160.2], [-290.8, 151.5], [-292.2, 149.1], [-289, 146.9], [-291.2, 142.7], [-287.5, 140.4], [-289.3, 136.9], [-254, 116], [-251.7, 119.8], [-246.5, 117.2], [-244.6, 121.8], [-238.8, 118.9], [-237.6, 121.5], [-222.9, 113.4], [-219.3, 113.8], [-210.6, 116.7], [-211.6, 119.8], [-209.3, 120.8], [-212.7, 133.7], [-208.7, 134.9], [-210.9, 144], [-208.8, 144.5], [-212.8, 158], [-216, 157.5], [-216.8, 160.7], [-229.8, 157.7], [-234, 159.4], [-236.3, 156.1], [-242.7, 154.5], [-266.4, 167.3], [-265.3, 170.3]];
const WEST = J([[-50.1, 11.2], [-54.1, 25.4], [-49.7, 26.2], [-50.1, 29], [-40.3, 31.4], [-40.9, 34.4], [-31.4, 37.3], [-33.2, 43.2], [-17.3, 47.3], [-9.3, 21.3], [-10.4, 18.3], [-18, 4], [-34.8, 2.5]]);
const EAST = J([[11.4, -27.2], [17.2, -30.1], [18.4, -27.5], [33.1, -35.6], [36.7, -35.2], [45.4, -32.3], [44.4, -29.2], [46.7, -28.2], [43.3, -15.3], [47.3, -14.1], [45.1, -5], [47.2, -4.5], [43.2, 9], [40, 8.5], [39.2, 11.7], [26.2, 8.7], [22, 10.4], [19.7, 7.1]]);
const GYM = J([[-29.6, -6], [5.4, -26.8], [11.4, -27.2], [19.7, 7.1], [13.3, 5.5], [-10.4, 18.3], [-18, 4], [-28, 3.1]]), LOW = J([[-33.3, -12.1], [2, -33], [5.4, -26.8], [-29.6, -6]]), PORCH = J([[-36.2, .1], [-33, -2.1], [-35.2, -6.3], [-31.5, -8.6], [-29.6, -6], [-28, 3.1], [-34.8, 2.5]]), BAY = J([[4.3, -29.2], [9.5, -31.8], [11.4, -27.2], [5.4, -26.8]]);
const WARDS = [[-159.9, 72.3], [-150.6, 64.9], [-146.8, 64.1], [-136.5, 78], [-138.7, 82.1], [-145, 87.2], [-148.3, 87.6], [-144.9, 113.4], [-146.4, 113.7], [-146.1, 116.7], [-153.4, 117.6], [-153.7, 114.3], [-160.6, 115.1], [-161.1, 111.1], [-159.1, 110.7], [-161.7, 87.7], [-163.5, 85.4], [-185.1, 76.9], [-185.7, 78.3], [-189.5, 76.7], [-186.6, 69.8], [-189.6, 68.5], [-187, 62.3], [-183.8, 63.6], [-183.2, 62.4]];
const STEPS = [[-146.8, 64.1], [-145.3, 53], [-126.5, 39.2], [-122.1, 45], [-125.9, 69.9], [-136.5, 78]], NOSE = [[-145.3, 53], [-144.1, 46.9], [-129, 36.1], [-126.5, 39.2]], PLANT = [[-167.9, 79], [-151.1, 66.2], [-144.9, 74.2], [-148, 76.5], [-144.6, 81], [-158.3, 91.4]], TERRACE = [[-185.2, 58.2], [-187, 62.3], [-183.8, 63.6], [-183.2, 62.4], [-159.9, 72.3], [-150.6, 64.9], [-146.8, 64.1], [-142.3, 33.7], [-144, 33.7], [-179.3, 60.6]];
const NOTCH = [[-164.6, 85.4], [-161.8, 85.4], [-160.8, 89.2], [-164.6, 89.2]];
const wound = ring => { let s = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s < 0 ? ring : [...ring].reverse(); };
const sides = ring => edges(wound(ring));
const lid = (k, colour, wall) => k.lod < 2 ? { floor: colour, wall, height: .9, finish: wall === brick || wall === red ? SURF.BRICK : 0, coping: pale } : colour;
function jail(k) {
  const cells = { wall: brick, finish: SURF.BRICK, glass: '#39434a', refl: .3, bay: 2.9, floor: 3.35, win: [.34, .46], recess: .22, bars: [1, 1] }, H = 23.4;
  for (const r of [WEST, EAST]) k.prism(r, 3.4, H, cells, lid(k, roof, brick)), k.prism(r, 0, 3.4, { ...cells, wall: pale, finish: SURF.ASHLAR, floor: 3.4, win: [.5, .5] }, false);
  k.prism(GYM, 0, 21, { wall: brick, finish: SURF.BRICK, blank: true }, lid(k, '#8c8b88', brick));
  k.prism(PORCH, 0, 14.6, { ...cells, floor: 3.65 }, lid(k, roof, brick)); k.prism(BAY, 0, 14.6, { ...cells, floor: 3.65 }, lid(k, roof, brick));
  k.prism(LOW, 7.2, 14.6, { ...cells, floor: 3.7, bay: 3.4 }, lid(k, '#a5a39c', brick)); k.prism(J([[-30.2, -8.8], [2.6, -28.2], [5.4, -26.8], [-29.6, -6]]), 0, 7.2, { wall: '#8d8478', glass: dark, refl: .3, bay: 3.4, floor: 7.2, win: [.8, .8], recess: .1, bars: [1, 2] }, false);
  const hip = J([[-20, -7], [3, -20.6], [11.6, -5], [-11.4, 9]]), c = J([[-10.6, -6.6], [2, -14], [2.6, -13], [-10, -5.6]]); k.loft(hip, 21, c, 28.2, '#7e8990', SURF.SLATE); k.cap(c, 28.2, '#7e8990');
  if (k.lod === 2) return;
  k.cap(LOW, 7.2, '#b9b0a2', 0, true);
  const f = sides(LOW).sort((a, b) => a.at(a.L / 2)[1] - b.at(b.L / 2)[1]).find(q => q.L > 30 && q.n[1] < 0);
  for (let i = 0; i < 11; i++) { const s = .6 + i * (f.L - 1.2) / 10, [x, z] = f.at(s, -.75); k.cyl(x, z, .42, .42, .3, 6.5, pale, { seg: 10, cap: false }); slab(k, f, s - .65, s + .65, -1.4, -.1, 6.4, 7.2, pale); if (!k.lod) slab(k, f, s - .6, s + .6, -1.35, -.15, 0, .4, pale); }
  for (const r of [WEST, EAST]) { k.sweep(r, 3.4, PROFILE.band, pale); k.sweep(r, H - 3.3, PROFILE.band, pale); k.sweep(r, H + .8, PROFILE.band, pale); }
  for (const r of [LOW, PORCH, BAY]) for (const g of sides(r)) for (const y of [7.4, 14.3]) if (g.L > 2.5) slab(k, g, 0, g.L, .02, .18, y - .2, y + .2, pale);
  if (k.lod) return;
  for (const r of [WEST, EAST]) for (const g of sides(r)) { const n = Math.max(1, Math.round(g.L / 2.9)); if (g.L > 6) for (let j = 1; j < 6; j++) for (let i = 0; i < n; i++) { const s = g.L * (i + .5) / n; pane(k, g, s - .65, s + .65, 3.4 + j * 3.33 + .62, 3.4 + j * 3.33 + .82, pale, { d: .04 }); } }
}
function hospital(k) {
  const bands = { wall: red, finish: SURF.BRICK, glass: '#586a72', refl: .35, bay: 2.35, floor: 3.5, win: [.96, .44], recess: .12, bars: [1, 0] }, blank = { wall: red, finish: SURF.BRICK, blank: true };
  k.prism(WARDS, 0, 31.4, (i, a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 11 ? bands : blank, lid(k, '#c9c5ba', red));
  k.prism(PLANT, 31.4, 38.1, '#dcdcd6', '#b7bbb9'); k.prism(TERRACE, 0, 5.2, { ...bands, wall: '#b5aa9a', finish: SURF.CONCRETE, bay: 3.6, floor: 5.2, win: [.7, .5] }, lid(k, '#8d9096', pale));
  const white = { wall: '#e0e2df', glass: '#6f97a6', refl: .5, bay: 2.2, floor: 3.4, win: [.92, .52], recess: .1, bars: [0, 0], metal: .2 }, n = k.lod === 2 ? 3 : 9, h = 34 / n, a = [-141.6, 71], step = f => STEPS.map(([x, z], i) => i === 0 || i === 5 ? [x, z] : [x + (a[0] - x) * f, z + (a[1] - z) * f]);
  for (let j = 0; j < n; j++) k.prism(step(.62 * j / n), j * h, (j + 1) * h, { ...white, floor: k.lod === 2 ? 3.8 : h }, k.lod < 2 ? { floor: '#cfd2cf', wall: '#e8eae7', height: .55 } : '#cfd2cf');
  k.prism(NOSE, 0, 10.4, white, lid(k, '#cfd2cf', '#e8eae7'));
  if (k.lod === 2) return;
  for (const f of sides(WARDS)) { if (f.L < 11) { slab(k, f, 0, f.L, .02, .12, 30.9, 31.5, '#b9a08f'); continue; } for (let j = 1; j < 9; j++) if (k.lod) { if (j % 2) pane(k, f, .6, f.L - .6, j * 3.49 + .7, j * 3.49 + .95, '#e2ded3', { d: .04 }); } else slab(k, f, .6, f.L - .6, .01, .1, j * 3.49 + .72, j * 3.49 + .94, '#e2ded3'); slab(k, f, 0, f.L, .02, .5, 4.2, 4.7, pale, { bottom: true }); }
  for (const [x, z, w, d, y, t] of [[-176, 70, 9, 3.4, 31.4, 2.2], [-153, 100, 3.4, 10, 31.4, 2], [-156, 78, 5, 4, 38.1, 2.4], [-150, 73, 3, 3, 38.1, 1.6]]) k.box(x, z, w, d, y, y + t, '#9fa5a6', { metal: true, rot: w > 5 ? .4 : 0 });
}
export const nashuaStreet = [
  { name: 'Nashua Street Jail', home: HOME, outline: [JAIL], height: 28.2, wide: true, ghost: true, error: [.15, .9, 3.5], build: jail },
  { name: 'Nashua Street hospital', home: HOME, outline: [WARDS, STEPS, NOSE, TERRACE, NOTCH], height: 40.5, wide: true, ghost: true, error: [.15, .9, 3.5], build: hospital }
];
