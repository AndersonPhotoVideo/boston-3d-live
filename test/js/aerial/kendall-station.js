import { SURF, beam, tidy } from './kit.js';
import { front, xyz, pane, slab } from './shop-parts.js';

const tan = '#eeb65a', buff = '#dfb877', red = '#93382f', frame = '#7d342c', glass = '#2f383c', roof = '#6d6c68', steel = '#a99d7d', rot = .096;
const LOW = tidy([[823.7, -53.9], [758.4, -60.2], [759.5, -72.4], [824.6, -66.2]]);
const MID = tidy([[824.6, -66.2], [759.5, -72.4], [760.7, -84], [825.4, -77.8]]);
const HIGH = tidy([[768, -83.3], [770.2, -106.9], [835.6, -100.6], [833.2, -76.9], [825.4, -77.8]]);
const TALL = tidy([[825.4, -77.8], [833.2, -76.9], [833.9, -84.6], [826.1, -85.4]]);
const EAST = tidy([[824.5, -77.4], [833.2, -76.9], [831.4, -63.3], [823.4, -64.1]]);
const NORTH = tidy([[770.2, -106.9], [783.7, -105.6], [784.7, -115.7], [828.1, -111.5], [829, -121], [836.9, -120.2], [835, -100.6]]);
const STATION = tidy([[823.7, -53.9], [758.4, -60.2], [760.7, -84], [768, -83.3], [770.2, -106.9], [783.7, -105.6], [784.7, -115.7], [828.1, -111.5], [829, -121], [836.9, -120.2], [831.4, -63.3], [824.7, -64]]);
const COGW = tidy([[685.4, -91.1], [687.9, -119.9], [724.6, -116.5], [722.2, -87.6]]), COGE = tidy([[722.2, -87.6], [724.6, -116.5], [757.4, -113.6], [754.7, -84.6]]);
const COG = tidy([[754.7, -84.6], [685.4, -91.1], [686.4, -102.5], [674.5, -103.6], [676.2, -121.2], [702.9, -118.7], [703.4, -124.2], [718.8, -122.7], [718.3, -117.3], [757.4, -113.6], [756.6, -105.6], [764, -104.9], [763.2, -96.8], [755.9, -97.5]]);
const PUMP = tidy([[749.9, -62.4], [727.9, -64.5], [729.6, -83.5], [751.7, -81.4]]);
const wall = { wall: tan, finish: SURF.BRICK, blank: true };
const E = r => r.map((p, i) => front(p, r[(i + 1) % r.length]));

function mass(k, r, y0, y1, spec = wall, top = roof) {
  k.prism(r, y0, y1, spec, k.lod === 2 ? top : { floor: top, wall: tan, height: .8, thick: .45, finish: SURF.BRICK, coping: red });
  if (k.lod < 2) for (const f of E(r)) if (f.L > 2) slab(k, f, -.05, f.L + .05, 0, .12, y1 + .3, y1 + .84, red, { bottom: true });
}
function sash(k, f, s, y, w, h, n, m) {
  pane(k, f, s - w / 2 - .12, s + w / 2 + .12, y - .12, y + h + .12, frame, { d: .05 }); pane(k, f, s - w / 2, s + w / 2, y, y + h, glass, { d: .08 });
  if (k.lod) return;
  slab(k, f, s - w / 2 - .25, s + w / 2 + .25, 0, .2, y - .3, y - .1, buff);
  for (let i = 1; i < n; i++) pane(k, f, s - w / 2 + w * i / n - .05, s - w / 2 + w * i / n + .05, y, y + h, frame, { d: .11 });
  for (let i = 1; i < m; i++) pane(k, f, s - w / 2, s + w / 2, y + h * i / m - .06, y + h * i / m + .06, frame, { d: .11 });
}
function stack(k, x, z, r0, r1, h, colour, decks, { bands = 0, lip = .25, line = '#8f8263' } = {}) {
  const seg = k.lod === 2 ? 13 : 22;
  k.cyl(x, z, r0, r1, 0, h, colour, { seg, cap: false });
  if (k.lod < 2) { k.cyl(x, z, r1 + .02, r1 + lip, h - 1.6, h - .9, colour, { seg, cap: false }); k.cyl(x, z, r1 + lip, r1 + lip, h - .9, h, colour, { seg, cap: false }); }
  k.cyl(x, z, r1 + (k.lod < 2 ? lip : 0), r1 * .7, h - .01, h + .02, '#33302b', { seg });
  const at = y => r0 + (r1 - r0) * y / h;
  for (const y of k.lod === 2 ? [] : decks) {
    const q = at(y); k.cyl(x, z, q, q + 1.3, y - .6, y, '#7c766a', { seg, cap: false }); k.cyl(x, z, q + 1.35, q + 1.35, y, y + .22, '#8a8375', { seg });
    if (k.lod) { k.cyl(x, z, q + 1.35, q + 1.35, y + .9, y + 1.1, '#6d675c', { seg, cap: false }); continue; }
    for (const e of [.6, 1.15]) k.cyl(x, z, q + 1.35, q + 1.35, y + e, y + e + .07, '#5f5a50', { seg, cap: false });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; k.box(x + Math.cos(a) * (q + 1.33), z + Math.sin(a) * (q + 1.33), .07, .07, y, y + 1.2, '#5f5a50'); }
  }
  if (!k.lod && bands) for (let y = bands; y < h - 2; y += bands) k.cyl(x, z, at(y) + .05, at(y) + .05, y, y + .3, line, { seg, cap: false });
  if (!k.lod) for (const d of [-.25, .25]) beam(k, [x + d, .2, z + at(0) + .22], [x + d, h - 1.2, z + at(h) + .22], .06, '#5f5a50');
}
function station(k) {
  const near = !k.lod;
  mass(k, LOW, 0, 17); mass(k, MID, 0, 20.4); mass(k, HIGH, 0, 28); mass(k, TALL, 28, 31.4);
  mass(k, EAST, 0, 9.4); mass(k, NORTH, 0, 9);
  const south = E(LOW).find(f => f.n[1] > .9), up = E(HIGH).filter(f => f.L > 40).find(f => f.n[1] > .5) || front([770, -83.4], [825.4, -77.8]);
  if (k.lod === 2) { for (const y of [2.4, 7.4, 12.6]) pane(k, south, 2, south.L - 2, y, y + 2, '#5b3e37'); }
  else for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) sash(k, south, south.L * (i + .5) / 8, 2.2 + j * 5.1, 6.4, 2.5, 5, 2);
  const g = front([769.6, -83.1], [824.4, -77.9]);
  if (k.lod === 2) pane(k, g, 2, g.L - 1, 23.4, 24.8, '#4a4238'); else for (let i = 0; i < 14; i++) sash(k, g, 2.4 + i * 3.8, 23, 1.5, 1.8, 2, 1);
  const e = E(HIGH).find(f => f.n[0] > .9 && f.L > 15), w = E(EAST).find(f => f.n[0] > .9), t = front([825.4, -77.8], [833.2, -76.9]);
  if (e) {
    const c = e.L * .5, n = 5, p = 1.9;
    if (k.lod === 2) pane(k, e, c - 5, c + 5, 5, 21, '#4f4a40');
    else {
      pane(k, e, c - n * p / 2 - .5, c + n * p / 2 + .5, 5, 21.4, '#efe0b8', { d: .05 });
      for (let i = 0; i < n; i++) { const s = c + (i - (n - 1) / 2) * p; pane(k, e, s - .62, s + .62, 5.4, 21, glass, { d: .09 }); if (near) for (let y = 7; y < 21; y += 2) pane(k, e, s - .62, s + .62, y, y + .1, frame, { d: .12 }); slab(k, e, s - p / 2 - .14, s - p / 2 + .14, 0, .38, 5, 21.4, '#efe0b8'); }
      slab(k, e, c + n * p / 2 - .14, c + n * p / 2 + .14, 0, .38, 5, 21.4, '#efe0b8');
      slab(k, e, c - 3.2, c + 3.2, 0, 1.7, 0, .5, '#b8ad97'); if (near) slab(k, e, c - 3.6, c + 3.6, 0, 2.2, 0, .25, '#aba08a');
      pane(k, e, c - 1.5, c + 1.5, .5, 3.4, red, { d: .1 }); slab(k, e, c - 2.4, c + 2.4, 0, 1.3, 3.6, 3.9, red, { bottom: true });
      if (near) { for (const s of [-1.55, 0, 1.55]) slab(k, e, c + s - .07, c + s + .07, .05, .18, .5, 3.5, '#5f241e'); for (const s of [-.2, .2]) slab(k, e, c + s - .03, c + s + .03, .18, .27, 1.4, 2.1, '#d9d2c2'); for (const s of [-.95, .95]) pane(k, e, c + s - .4, c + s + .4, 2, 3, '#33424a', { d: .13 }); }
      for (const s of [2.2, 4.4, e.L - 4.4, e.L - 2.2]) for (const y of [4, 8]) sash(k, e, s, y, .9, 1.5, 1, 1);
    }
  }
  if (k.lod < 2) {
    for (const y of [13.2, 17.4, 21.6, 25.8]) sash(k, t, 2.6, y, 1.2, 2, 1, 2);
    const T = E(TALL).find(f => f.n[0] > .9); if (T) sash(k, T, T.L / 2, 28.8, 1.6, 1.3, 2, 1);
    if (w) { pane(k, w, w.L / 2 - 2.6, w.L / 2 + 2.6, .05, 4.2, '#8d3a31', { d: .06 }); if (near) for (let y = .6; y < 4.2; y += .45) pane(k, w, w.L / 2 - 2.6, w.L / 2 + 2.6, y, y + .05, '#5f241e', { d: .09 }); for (const s of [2.2, w.L - 2.2]) sash(k, w, s, 5.6, 1.6, 1.5, 2, 1); }
  }
  const a = [765, -76.2], b = [823, -70.6], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], q = (s, d) => [a[0] + u[0] * s - u[1] * d, a[1] + u[1] * s + u[0] * d];
  if (k.lod === 2) { k.prism([q(0, -4), q(L, -4), q(L, 4), q(0, 4)], 20.4, 25.6, steel, '#8d8a7e'); return; }
  const n = k.lod ? 5 : 12;
  k.prism([q(13, -3.2), q(L - 1, -3.2), q(L - 1, 3.2), q(13, 3.2)], 20.4, 24, { wall: '#b4aa92', glass: '#8c8b84', refl: .2, bay: 4, floor: 3.6, win: [.9, .8], recess: .12, bars: [0, 2], metal: .3 }, '#bcbab2');
  for (const d of [-4, 4]) for (const y of [21, 25.6]) beam(k, [q(0, d)[0], y, q(0, d)[1]], [q(L, d)[0], y, q(L, d)[1]], .3, steel);
  for (let i = 0; i <= n; i++) { const s = L * i / n; for (const d of [-4, 4]) { const [x, z] = q(s, d); k.box(x, z, .28, .28, 20.4, 25.7, steel, { rot }); } const p = q(s, -4), r = q(s, 4); beam(k, [p[0], 25.6, p[1]], [r[0], 25.6, r[1]], .24, steel); if (near && i < n) for (const d of [-4, 4]) { const v = q(s, d), o = q(L * (i + 1) / n, d), up = i % 2; beam(k, [v[0], up ? 25.5 : 21, v[1]], [o[0], up ? 21 : 25.5, o[1]], .16, steel); } }
  for (let i = 0; i < (near ? 9 : 4); i++) { const x = 785 + i % 5 * 9.6, z = -99 + (x - 770) * .096 + (i > 4 ? 12 : 0); k.box(x, z, 2, 2, 28, 29.6, '#8e8c86', { rot }); if (near) k.cyl(x, z, 1.1, 1.3, 29.6, 30.3, '#a5a39c', { seg: 10 }); }
  k.box(777.6, -95.4, 12, 20, 28, 28.5, '#dcdad2', { rot });
  if (near) for (let i = 0; i < 3; i++) { const x = 789 + i * 13.6; k.box(x, -108.8 + (x - 789) * .096, 4.4, 6, 9, 11.8, '#8a8880', { rot }); }
}
function cogen(k) {
  const near = !k.lod, clad = { wall: '#e0cc9f', blank: true, finish: 0 };
  mass(k, COGW, 0, 38.6, clad); mass(k, COGE, 0, 35, clad);
  const lid = tidy([[724.1, -92.2], [735.3, -91.2], [737, -109.4], [725.8, -110.4]]);
  k.prism(tidy([[720.4, -90], [736.6, -88.6], [738.6, -111], [722.4, -112.4]]), 35, 42, { wall: '#d6c294', glass: '#9b8c6b', refl: .1, bay: 1.4, floor: 7, win: [.4, .8], recess: .1, bars: [0, 0] }, '#7a766c');
  if (k.lod < 2) for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const x = 727.4 + i * 5.2 + j * .4, z = -94.2 - j * 4.4 + i * .5; k.cyl(x, z, 1.9, 1.7, 42, 43.2, red, { seg: 14, cap: false }); k.cyl(x, z, 1.68, 1.5, 43, 43.05, '#3a3733', { seg: 14 }); }
  k.prism(tidy([[674.5, -103.6], [676.2, -121.2], [687.9, -120.1], [686.4, -102.5]]), 0, 19, { wall: '#c9c8c1', blank: true, metal: 0 }, '#d8d7d0');
  k.prism(tidy([[702.9, -117.6], [703.4, -124.2], [718.8, -122.7], [718.3, -116.2]]), 0, 12, { wall: red, blank: true }, roof);
  k.prism(tidy([[754.8, -97.6], [763.2, -96.8], [764, -104.9], [755.6, -105.6]]), 0, 14, clad, '#8d8a80');
  const S = [front([685.4, -91.1], [722.2, -87.6]), front([722.2, -87.6], [754.7, -84.6])];
  if (k.lod === 2) return;
  const p = S[1];
  slab(k, S[0], S[0].L - 5, S[0].L - 1, 0, .9, 0, 26, red, {});
  pane(k, S[0], 14, 16.4, 27, 36, '#3b3a36', { d: .06 });
  for (const [s, w] of [[6.2, 3.4], [12.6, 6.4], [19, 3.2]]) sash(k, p, s, 21, w, 3, Math.round(w / 1.6), 2);
  for (const [s, w] of [[8, 5], [18, 5], [28, 5]]) sash(k, S[0], s, 14, w, 2.2, 3, 1);
  if (near) for (const f of [...S, front([754.7, -84.6], [757.4, -113.6])]) for (let y = 4.8; y < 34; y += 4.8) pane(k, f, .1, f.L - .1, y, y + .08, '#b8a578', { d: .03 });
  pane(k, p, 21, 26, .05, 4.6, red, { d: .06 }); if (near) for (let y = .5; y < 4.6; y += .5) pane(k, p, 21, 26, y, y + .05, '#5f241e', { d: .09 });
  if (near) for (const [x, z, w, d, h] of [[698, -99, 9, 2, 1.4], [712, -100, 2, 6, 2], [745, -104, 4, 3, 1.8], [750, -93, 3, 6, 1.5]]) k.box(x, z, w, d, x > 722 ? 35 : 38.6, (x > 722 ? 35 : 38.6) + h, '#8f8d86', { rot });
}
function yard(k) {
  k.prism(PUMP, 0, 9.6, { wall: buff, finish: SURF.BRICK, glass, refl: .3, bay: 5.4, floor: 9.6, win: [.4, .22], recess: .2, bars: [2, 0] }, k.lod === 2 ? '#b9b1a0' : { floor: '#b9b1a0', wall: buff, height: .5, thick: .35, coping: red });
  if (k.lod === 2) return;
  for (const [y, d] of [[6.2, 0], [7.2, .9], [5.4, 1.6]]) beam(k, [751.4, y, -76 + d], [760.2, y, -75.2 + d], .55, '#b8b4a8');
  for (const [y, d] of [[16, 0], [17.4, 1.3]]) beam(k, [755.6, y, -90 + d], [768.8, y, -88.8 + d], .8, '#b8b4a8');
  if (k.lod) return;
  for (const x of [753.4, 757.6]) k.box(x, -74.9, .3, 2.6, 0, 7.6, '#7c766a', { rot });
  for (let i = 0; i < 3; i++) { const x = 692 + i * 9; k.box(x, -84.6 + i * .8, 4.2, 3, 0, 3.2, '#8b9291', { rot }); for (const d of [-1.2, 0, 1.2]) { k.cyl(x + d, -84.6 + i * .8, .16, .1, 3.2, 4.9, '#7a5a48', { seg: 6 }); } for (const d of [-2.4, 2.4]) k.box(x + d, -84.6 + i * .8, .35, 2.6, .5, 2.8, '#747b7a', { rot }); }
  for (const z of [-79, -71]) for (let i = 0; i < 4; i++) { const x = 686 + i * 9.4, y = z + i * .9; k.box(x, y, .28, .28, 0, 8.4, '#9aa09e', { rot }); if (i < 3) for (const h of [6.4, 8.3]) beam(k, [x, h, y], [x + 9.4, h, y + .9], .22, '#9aa09e'); if (z < -75) beam(k, [x, 8.3, y], [x + .8, 8.3, y + 8], .18, '#9aa09e'); }
}
function build(k) {
  station(k); cogen(k); yard(k);
  stack(k, 758.7, -102.4, 3, 2.5, 76, '#e2d0a6', [40, 69], { bands: 5.4 });
  stack(k, 777.4, -92.2, 1.8, 1.45, 53, '#efeee8', [42], { bands: 0 });
  stack(k, 798.3, -119.8, 2.3, 1.85, 56, '#cdb27c', [46.4], { bands: 4.2, line: '#a88c58' });
  stack(k, 818.4, -117.8, 2.3, 1.85, 56, '#cdb27c', [46.4], { bands: 4.2, line: '#a88c58' });
}
const YARD = [[796, -122.3], [820.6, -120.4], [820.4, -115], [795.8, -117]];
export const kendallStation = [{ name: 'Kendall Station power plant', home: 'kendall', wide: true, ghost: true, outline: [STATION, COG, PUMP, YARD], footing: [], height: 76, error: [.12, .7, 3], build }];
