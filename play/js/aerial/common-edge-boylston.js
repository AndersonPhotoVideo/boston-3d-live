import { SURF, beam } from './kit.js';
import { slab, quad, tone, frame, awning, cafe, optical, office, lobby } from './cambridge-parts.js';
import { ground, rail, barrel, opening, blade, bays, piers } from './stuart-masonry.js';
import { windows, band, cornice } from './main-kendall-north.js';
import { town, along, middle, box, stores, bulge, flag, striped, shell, wing } from './common-edge-kit.js';

const W = town('bw'), E = town('be'), parts = { windows, cornice };
const TEAL = '#1f6a69', LIME = '#cfc6b3', TINT = ['#35586b', '#3e5f4d', '#6b4b35', '#5b4a78', '#7a3f3a'];
const wear = tint => q => { const { a, b, depth, crate, R } = q; for (let t = a + .8; t < b - .5; t += 1.55) { crate(t, .9, .5, .5, .03, .5, '#ece8de'); crate(t, .9, .3, .22, .5, 1.5, R() < .5 ? tint : '#26282b', undefined, 1.15); crate(t, .9, .14, .14, 1.5, 1.74, '#d8c3a8'); crate(t, depth - .3, 1.2, .5, .03, 2.2, '#e9e3d6', undefined, 1.1); for (let i = 0; i < 4; i++) crate(t - .42 + i * .28, depth - .6, .2, .1, .9, 1.9, ['#8c3a34', '#2f4a5c', '#c9b48c', '#4c5a46'][Math.floor(R() * 4)], undefined, 1.1); } };
const dining = tint => q => { const { a, b, depth, crate, y1 } = q; for (let t = a + 1.1; t < b - .7; t += 2) for (const d of [1.3, 3.2]) { crate(t, d, .75, .75, .72, .77, '#e9e4d8'); crate(t, d, .1, .1, .03, .72, '#26241f'); for (const e of [-.68, .68]) { crate(t + e, d, .42, .44, .44, .5, tint); crate(t + e * 1.25, d, .06, .44, .5, .94, tint); } crate(t, d, .26, .26, Math.min(y1 - .9, 2.6), Math.min(y1 - .9, 2.6) + .24, '#ffe0ad', undefined, 2); } crate((a + b) / 2, depth - .1, b - a - .6, .08, .03, 2.6, '#5d4634'); };

const arc = Array.from({ length: 4 }, (_, i) => { const a = i / 3 * Math.PI / 2; return [18.6 - Math.cos(a) * 4.8, 16.9 - Math.sin(a) * 4.9]; });
const HERITAGE = [[14, 27.7], ...arc, [21.6, 12], [21.7, 13.8], [26.9, 13.7], [26.8, 11.9], [32.6, 11.9], [32.7, 14.9], [34.8, 14.8], [34.9, 22.7], [51.7, 22.6], [51.6, 14.7], [53.8, 14.7], [53.8, 11.7], [59.1, 11.7], [61.5, 10.7], [64.5, 11.6], [69.2, 11.6], [69.3, 14.6], [72.5, 14.6], [72.6, 22.6], [88.1, 22.5], [88.1, 27.4]];
const COURT = [box(34.9, 51.7, 14.75, 22.6), box(72.5, 88.1, 14.55, 22.5)];
const PALE = [[88, 14.5], [90.8, 14.4], [90.7, 11.5], [96.2, 11.5], [96.2, 13.3], [102.1, 13.3], [102.1, 27.3], [88.1, 27.4]];
const TWO50 = [[102.1, 11.5], [122.9, 11.3], [123.3, 52.3], [109.6, 52.4], [109.3, 27.3], [102.1, 27.3]];
function heritage(F, D) {
  const { k } = F, H = 23.4, brick = '#8a5546', front = { y1: 3.8, set: -.32, bar: '#3b3f40', plinth: .4, transom: 2.8, depth: 5.2, wall: '#e6dfd0', back: '#c4b294', floor: '#9a8a74' };
  const street = f => f.dir === 'n' || f.dir === 'w' && f.from[0] < 20, list = W.faces(HERITAGE);
  for (const f of list) {
    if (!street(f) || f.L < 1.5) { k.wall(f.a, f.b, 0, H, { wall: brick, finish: SURF.BRICK, glass: '#3a4952', bay: 3, floor: 3.35, win: [.44, .55], recess: .2, bars: [1, 1] }, 0, f.i + 1); continue; }
    const deep = f.dir === 'n' && f.from[1] > 20, corner = f.from[0] < 19 && f.to[1] < 17.2, n = Math.max(1, Math.round(f.L / 2.7)), open = f.L > 2.3 ? [[.42, f.L - .42]] : [];
    if (deep) k.wall(f.a, f.b, 0, 8, { wall: LIME, blank: true }); else if (k.lod > 1) ground(k, f, [], { y1: 3.9, top: 4.5, colour: LIME }); else ground(k, f, open, { y1: 3.9, top: 4.5, colour: LIME, finish: SURF.LIMESTONE, deep: .5 });
    if (k.lod < 2 && !deep) stores(F, f, open, { ...front, seed: 11 + f.i, depth: corner ? 2.6 : 5.2 }, () => ({ theme: corner ? optical : f.i % 3 === 1 ? dining('#6b3430') : f.i % 3 ? wear('#8c3a34') : office(TINT[f.i % 5]), doors: f.L > 4.4 ? [f.L / 2] : [] }));
    if (!deep) windows(k, f, { y0: 4.5, y1: 8, cols: n, rows: 1, wall: LIME, finish: SURF.LIMESTONE, win: [.56, .68], bars: [1, 1], sash: '#eceae2', glass: '#3d4c55' });
    band(k, f, 8, 8.45, .16, LIME, { t0: 0, t1: f.L }); windows(k, f, { y0: 8.45, y1: H - .8, cols: n, rows: 4, wall: brick, finish: SURF.BRICK, win: [.46, .58], bars: k.mobile ? [1, 1] : [1, 2], sash: '#eceae2', glass: '#3d4c55', lintel: [.2, .03], trim: LIME });
    slab(k, f, 0, f.L, H - .8, H, -.5, .02, brick, { finish: SURF.BRICK, top: false, left: false, right: false }); cornice(k, f, H + .1, .7, .42, LIME, { ends: false });
    if (k.lod > 1) continue;
    if (!deep && (corner || f.L > 4)) awning(k, f, .2, f.L - .2, 3.95, { out: 1.15, drop: .85, colour: TEAL }); if (corner) awning(k, f, .2, f.L - .2, 7.7, { out: .8, drop: .7, colour: TEAL });
  }
  W.lid(k, HERITAGE, H, brick, { height: .9, finish: SURF.BRICK });
  for (const r of [box(18.5, 33, 17, 27), box(54, 71, 16, 27), box(35, 88, 24.4, 27.2)]) { for (const f of W.faces(r)) k.wall(f.a, f.b, H, H + 3.1, { wall: '#5c6a66', finish: SURF.SLATE, glass: '#46555c', bay: 2.8, floor: 3.1, win: [.5, .6], recess: .15, bars: [1, 1] }, 0, f.i + 3); W.lid(k, r, H + 3.1, '#5c6a66', { height: .4 }); }
  W.clutter(k, box(54, 71, 16, 27), H + 3.1, 4);
  COURT.forEach((r, j) => {
    const f = W.face(r, 'n'), O = bays(f.L, 5, .7, .9), d = 2;
    for (const e of W.faces(r)) if (e !== f) k.wall(e.a, e.b, 0, 7.4, { wall: LIME, blank: true });
    ground(k, f, O, { y1: 4, top: 4.6, colour: LIME, finish: SURF.LIMESTONE }); stores(F, f, O, { ...front, y1: 4, seed: 41 + j * 9 }, i => ({ theme: i === d ? lobby('#7d5434', 1) : i < 2 ? wear('#35586b') : optical, doors: i === d ? [middle(O[i])] : [] }));
    windows(k, f, { y0: 4.6, y1: 7, cols: 5, rows: 1, wall: LIME, finish: SURF.LIMESTONE, win: [.72, .66], bars: [3, 0], sash: '#eceae2' }); slab(k, f, 0, f.L, 7, 7.4, -.5, 0, LIME, { finish: SURF.LIMESTONE }); cornice(k, f, 7.6, .5, .35, LIME, { ends: false }); W.lid(k, r, 7.4, LIME, { height: .5 });
    if (k.lod > 1) return;
    const m = middle(O[d]); barrel(k, f, m - 1.45, m + 1.45, 2.75, { out: j ? 2.2 : 6.4, rise: .85, colour: TEAL, legs: !j }); O.forEach(([a, b], i) => i !== d && awning(k, f, a, b, 3.95, { out: 1.1, drop: .8, colour: TEAL }));
    if (!j && !k.lod) D.on(f, 'n300', m, 6.45, 2.98, 1.1);
  });
  if (!k.lod) { const c = list.filter(f => street(f) && f.from[0] < 19 && f.to[1] < 17.2); c.forEach((f, i) => i === 1 && D.on(f, 'hermes', f.L / 2, .12, 4.22, 2.2)); const m = list.find(f => f.dir === 'n' && f.from[0] > 58 && f.from[0] < 60); if (m) D.on(m, 'heritage', m.L / 2, .1, 4.22, 3.6); }
  const P = shell(k, W, PALE, { H: 21.9, base: 4.9, rows: 5, wall: '#d6cebd', finish: SURF.LIMESTONE, bay: 2.9, win: [.56, .62], lintel: [.18, .08], crown: { h: .8, out: .5 }, units: 3 }, parts);
  P.forEach((f, i) => { const O = [[.45, f.L - .45]]; ground(k, f, O, { y1: 4.1, top: 4.9, colour: '#d6cebd', finish: SURF.LIMESTONE }); stores(F, f, O, { ...front, y1: 4.1, seed: 61 + i }, () => ({ theme: i ? wear('#c9b48c') : lobby('#6b4a32', 1), doors: f.L > 4.5 ? [f.L / 2] : [] })); if (k.lod < 2) striped(k, f, .4, f.L - .4, 4.2, { out: 1.2, drop: .8, colours: [TEAL, '#ece8dd'] }); if (!k.lod && f.L > 5) D.on(f, 'n272', f.L / 2, .1, 4.5, 1.1); });
  const f = W.face(TWO50, 'n'), e = W.face(TWO50, 'e'), O = bays(f.L, 5, .9, 1.1), stone = '#d2c8b4', R = { H: 28.6, base: 9.4, rows: 5, wall: stone, finish: SURF.LIMESTONE, bay: 2.1, win: [.52, .64], trim: '#ddd4c2', lintel: [.2, .1], units: 5, only: q => q === f, cols: 10 };
  shell(k, W, TWO50, { ...R, side: { bay: 2.8, win: [.44, .58] } }, parts); ground(k, f, O, { y1: 4.6, top: 5.4, colour: stone, finish: SURF.LIMESTONE }); stores(F, f, O, { ...front, y1: 4.6, bar: '#2c3b37', seed: 71 }, i => ({ theme: i === 2 ? lobby('#8a5c3a', 1) : i % 2 ? wear('#2f4a5c') : optical, doors: i === 2 ? [middle(O[2])] : [] }));
  windows(k, f, { y0: 5.4, y1: 9, cols: 5, rows: 1, wall: stone, finish: SURF.LIMESTONE, win: [.7, .78], bars: [3, 1] }); for (const y of [9, 24.5]) band(k, f, y, y + .4, .22, stone, { t0: 0, t1: f.L }); cornice(k, f, 29.2, 1.3, 1.1, '#5f9483', { dentil: .8 });
  if (k.lod < 2) for (let i = 0; i < 5; i++) { const m = f.L * (i + .5) / 5; slab(k, f, m - 1.35, m + 1.35, 9.4, 9.55, 0, .65, stone); rail(k, f, m - 1.3, m + 1.3, .58, 9.55, .85, { gap: .34, w: .035 }); }
  if (k.lod < 2) piers(k, f, 5, .5, .14, 9.4, 24.5, stone, { finish: SURF.LIMESTONE });
  if (!k.lod) { D.on(f, 'n250', middle(O[2]), .1, 5.02, 2.4); for (const t of [O[0][1] + .45, O[3][1] + .45]) { slab(k, f, t - .12, t + .12, 2.6, 3.3, .06, .34, '#ffe2a8'); slab(k, f, t - .16, t + .16, 3.3, 3.42, .04, .4, '#22282a'); } }
}

const SEASONS = [[137.2, 32.9], [137.2, 10.1], [179.9, 9.9], [242.1, 11], [246.3, 12.2], [249.8, 14.5], [252.2, 17.8], [254.5, 29.6], [244.5, 30.8], [199, 30.2], [199, 32.9], [156.5, 32.7]];
function seasons(F, D) {
  const { k } = F, H = 36, brick = '#7a4537', trim = '#b9a78e', list = W.faces(SEASONS), street = f => f.dir === 'n' && f.from[1] < 18 || f.dir === 'e' && f.from[0] > 240 && f.L > 2, front = { set: -.5, bar: '#2b2e2f', plinth: .5, transom: 3.1, depth: 6.4, wall: '#d9c9a8', back: '#8a6a4a', floor: '#7c5a42' };
  for (const f of list) {
    if (!street(f)) { k.wall(f.a, f.b, 0, H, { wall: brick, finish: SURF.BRICK, glass: '#39464e', bay: 3.3, floor: 3.45, win: [.46, .52], recess: .2, bars: [1, 0] }, 0, f.i + 1); continue; }
    const n = Math.max(1, Math.round(f.L / 5.3)), B = f.L / n, O = bays(f.L, n, 1.15), west = f.from[0] < 181, X = i => f.from[0] - (i + .5) * B;
    ground(k, f, O, { y1: 4.6, top: 5.3, colour: brick, finish: SURF.BRICK, deep: .8 });
    stores(F, f, O, { ...front, y1: 4.6, seed: 101 + f.i * 11 }, i => west && X(i) < 158 ? { bare: true, glass: false, plinth: 0, depth: 7.5, wall: '#6f5a4c', back: '#5a4a40', floor: '#8c8578', ceiling: '#b3a48c', theme: q => { const m = (q.a + q.b) / 2; q.crate(m, q.depth - .1, 2.4, .1, .03, 2.7, '#f1d9a4', undefined, 1.3); q.crate(m, 2.6, .4, .4, 3.1, 3.7, '#ffe2ac', undefined, 2.2); q.crate(m, 2.6, .04, .04, 3.7, q.y1, '#1d1d1d'); } } : { theme: west ? lobby('#8a5a34', 2) : dining(i % 2 ? '#5c3a30' : '#3e4f46'), doors: west ? i % 3 === 0 ? [middle(O[i])] : [] : f.L > 20 && i % 5 === 2 ? [middle(O[i])] : [] });
    band(k, f, 5.3, 5.7, .18, trim, { t0: 0, t1: f.L }); windows(k, f, { y0: 5.7, y1: 9.6, cols: n, rows: 1, wall: brick, finish: SURF.BRICK, win: [.78, .84], bars: [3, 1], recess: .45, glass: '#46555c', trim }); band(k, f, 9.6, 10, .22, trim, { t0: 0, t1: f.L });
    k.wall(f.a, f.b, 10, H - 3.1, { wall: brick, finish: SURF.BRICK, glass: '#3b4a53', refl: .4, bay: B / 4, floor: (H - 13.1) / 7, win: [.5, .56], recess: .22, bars: [1, 0] }, 0, 7);
    for (let i = 0; i < n; i++) bulge(k, f, B * (i + .5), B * .66, .95, 10.1, H - 3.5, { wall: brick, finish: SURF.BRICK, glass: '#42525b', floors: 7, flat: .5, win: [.8, .6], trim: '#8a5142', lip: .3, bars: [1, 0] });
    cornice(k, f, H - 2.8, .6, .5, trim, { ends: false }); windows(k, f, { y0: H - 2.8, y1: H, cols: n * 2, rows: 1, wall: brick, finish: SURF.BRICK, back: .5, win: [.9, .8], bars: [1, 0], glass: '#50626b' }); slab(k, f, 0, f.L, H, H + .35, -.9, .1, trim, { left: false, right: false });
  }
  W.lid(k, SEASONS, H, brick, { height: .5, finish: SURF.BRICK }); W.clutter(k, box(182, 240, 13, 29), H, 9); W.engine(k, 160, 22, 20, 10, H, 3.4, { fans: 3 }); W.engine(k, 215, 22, 30, 10, H, 3.8, { fans: 3 });
  if (k.lod > 1) return;
  const f = W.north(137.2, 179.9, 9.98), g = W.north(179.9, 242.1, 10.2), t = along(f, 167);
  slab(k, f, t - 5, t + 5, 4.35, 4.75, .1, 3.4, '#4a2f27', { finish: SURF.LACQUER, rear: true }); slab(k, f, t - 4.8, t + 4.8, 4.28, 4.36, .2, 3.2, '#ffe3b0'); for (const e of [-4.6, 4.6]) { const p = f.p(t + e, 3.1); k.cyl(p[0], p[1], .11, .11, 0, 4.35, '#a08355', { seg: 10 }); }
  for (const [x, c] of [[161.4, ['#1d3f8a', '#f3f1ea', '#b5232e']], [172.6, '#1b4f8f']]) flag(k, f, along(f, x), 6.4, c);
  for (const x of [184, 200, 226]) flag(k, g, along(g, x), 6.6, '#1b4f8f', { l: 2.2 });
  if (!k.lod) { D.on(f, 'seasons', t, 3.45, 4.56, 7.4); D.on(g, 'seasons', along(g, 236), .12, 5, 5); for (let i = 0; i < 9; i++) { const q = i < 4 ? along(f, 141 + i * 5.34) : along(g, 190 + (i - 4) * 10.4), h = i < 4 ? f : g; slab(k, h, q - .16, q + .16, 2.7, 3.4, .08, .4, '#ffdc9a'); slab(k, h, q - .2, q + .2, 3.4, 3.52, .06, .46, '#22282a'); } }
}

const CORNER = [[20.3, 38.5], [33.9, 44.1], [34.1, 42.8], [44.4, 41.1], [40.2, 7.2], [32.6, 8.4]], STEINERT = [[49.1, 7.4], [49.9, 23.1], [54.3, 53.4], [64.4, 52.8], [64.5, 9.2], [63.8, 7.3]], PIANO = box(64.5, 73, 9.2, 52.8);
function carver(F, D) {
  const { k } = F, brick = '#8c4a38', terra = '#b9795a', shopset = { set: -.32, bar: '#23282a', plinth: .45, transom: 2.8, depth: 5, wall: '#e0d8c6', back: '#9c8a70', floor: '#7b6a58' };
  const A = shell(k, E, CORNER, { streets: ['n', 'w'], H: 25, base: 5, rows: 6, wall: brick, finish: SURF.BRICK, bay: 2.3, win: [.5, .62], lintel: [.24, .07], sill: [.12, .09], trim: terra, crown: { h: 1.1, out: .75, c: terra }, side: { bay: 2.7, win: [.42, .56] }, units: 4 }, parts);
  A.forEach((f, i) => { const side = f.dir === 'w', O = side ? wing(f, 5.4, 4, .7).O : bays(f.L, Math.max(1, Math.round(f.L / 3.6)), .6, .7); ground(k, f, O, { y1: 4.1, top: 5, colour: terra, finish: SURF.LIMESTONE }); stores(F, f, O, { ...shopset, y1: 4.1, seed: 201 + i * 5 }, j => side && !j ? { room: false } : ({ ...!side && j === O.length - 1 ? { right: false } : {}, theme: j ? office(TINT[j % 5]) : wear('#6b3430'), doors: f.dir === 'n' ? j ? [middle(O[j])] : [] : j % 3 === 1 ? [middle(O[j])] : [], depth: f.dir === 'n' ? 5 : 3.2 })); band(k, f, 5, 5.35, .2, terra, { t0: 0, t1: f.L }); });
  const grey = '#b5b1a7', S = shell(k, E, STEINERT, { H: 22.2, base: 8.2, rows: 4, wall: grey, finish: SURF.LIMESTONE, cols: 6, win: [.62, .7], lintel: [.16, .1], sill: [.12, .12], crown: { h: 1.2, out: .9 }, side: { wall: '#8b5a48', finish: SURF.BRICK }, units: 4, least: 5, only: f => f.L > 10 && f.from[1] < 9 }, parts), s = S[0];
  if (s) {
    const B = s.L / 3, O = bays(s.L, 3, 1.25, 1.1); ground(k, s, O, { y1: 4.3, top: 4.32, colour: grey, finish: SURF.LIMESTONE, deep: .8 }); stores(F, s, O, { ...shopset, y1: 4.3, set: -.5, bar: '#3a2c22', seed: 221 }, i => ({ theme: i === 2 ? lobby('#6b4630', 1) : q => { for (let t = q.a + 1.3; t < q.b - .6; t += 1.9) { q.crate(t, 1.6, 1.5, 1.1, .62, .98, '#141414'); q.crate(t, 1.6, 1.5, 1.1, .98, 1.02, '#3a3330'); q.crate(t - .1, .95, 1.1, .1, .72, .8, '#f4f1e8', undefined, 1.3); for (const e of [-.5, .5]) q.crate(t + e, 1.6, .1, .1, .03, .62, '#141414'); q.crate(t, .5, .7, .3, .4, .5, '#1f1c1a'); } q.crate((q.a + q.b) / 2, q.depth - .1, q.b - q.a, .08, .03, 3.4, '#8a6a4a'); }, doors: i === 2 ? [middle(O[i])] : [] }));
    k.wall(s.p(0, -.02), s.p(s.L, -.02), 4.32, 7.5, { wall: grey, blank: true, finish: SURF.LIMESTONE }); if (k.lod < 2) O.forEach((r, i) => opening(k, s, middle(r), 4.32, r[1] - r[0], (r[1] - r[0]) / 2, { trim: '#c4c0b5', glass: i === 2 ? '#3a2f28' : '#3f4d54', rim: .42, out: .28, sash: '#3a2c22' }));
    band(k, s, 7.5, 8.2, .24, '#c4c0b5', { t0: 0, t1: s.L }); if (k.lod < 2) { for (let i = 0; i < 4; i++) { const t = Math.min(s.L - .5, Math.max(.5, i * B)); slab(k, s, t - .42, t + .42, 8.2, 20.9, -.02, .2, grey, { finish: SURF.LIMESTONE, top: false }); } rail(k, s, .3, 4, 1.15, 0, .95); rail(k, s, B * 2 + .3, s.L - .2, 1.15, 0, .95); }
    if (!k.lod) { D.on(s, 'steinway', middle(O[0]), .27, 7.85, 3.4); D.on(s, 'steinway', middle(O[1]), .27, 7.85, 3.4); D.on(s, 'steinert', middle(O[2]), .27, 7.85, 3.6); for (const q of blade(k, s, .9, 9.2, 15.6, { out: 1, colour: '#20282c' })) D.on(q, 'steinertup', .5, .012, 12.4, .86); }
  }
  const p = shell(k, E, PIANO, { H: 14.6, base: 5.1, rows: 2, wall: '#d4cfc3', finish: SURF.LIMESTONE, cols: 2, win: [.82, .66], bars: [3, 0], crown: { h: .5, out: .3 }, units: 3 }, parts)[0]; { const O = [[.6, p.L - .6]]; ground(k, p, O, { y1: 4.2, top: 5.1, colour: '#d4cfc3', finish: SURF.LIMESTONE }); stores(F, p, O, { ...shopset, y1: 4.2, plinth: .2, seed: 231 }, () => ({ theme: wear('#a8522f'), doors: [p.L / 2] })); if (!k.lod) D.on(p, 'artavian', p.L / 2, .1, 4.65, 3.6); }
}

const COLLEGE = [[102.6, 7.7], [73, 9.2], [73, 52.8], [100.2, 52.6], [100, 31.4], [102.2, 31.3]], SLIM = [[110.6, 7.6], [102.6, 7.7], [102.3, 29.8], [110.7, 30]], CRAB = [[117.3, 7.5], [110.6, 7.6], [110.7, 31], [117.4, 31]], PICK = [[117.3, 7.5], [117.5, 31.8], [125.1, 31.6], [125.2, 7.3]];
const BOW = [[130.2, 38.2], [137.6, 38.3], [137.6, 34.2], [142.3, 34.2], [142.4, 29.9], [145.7, 30], [145.9, 6.6], [130.4, 6.1]], EMPORIUM = [[145.9, 6.6], [145.7, 30], [142.4, 29.9], [142.3, 34.2], [137.6, 34.2], [137.6, 38.3], [132.5, 38.2], [132.2, 80.1], [147.4, 80.2], [147.5, 64.5], [150.6, 64.5], [150.6, 69], [160.9, 69.1], [161.1, 32.5], [163.1, 32.5], [163.1, 6.8]];
function college(F, D) {
  const { k } = F, stone = '#cfc8b9', o = { set: -.34, bar: '#1f2426', plinth: .3, transom: 2.9, depth: 5.6, wall: '#e4dfd3', back: '#b9ad98', floor: '#8b8274' };
  const f = shell(k, E, COLLEGE, { H: 46.6, base: 7, rows: 12, wall: stone, finish: SURF.LIMESTONE, cols: 12, win: [.66, .66], bars: [1, 0], units: 7, side: { bay: 3, win: [.5, .5] }, top: .8 }, parts)[0], O = bays(f.L, 6, .9, 1);
  ground(k, f, O, { y1: 6, top: 7, colour: stone, finish: SURF.LIMESTONE }); stores(F, f, O, { ...o, y1: 6, transom: 3.3, seed: 241 }, i => ({ theme: i === 1 || i === 4 ? lobby('#a9784c', 2) : i % 2 ? dining('#5b4a78') : office('#5b4a78'), doors: i === 1 || i === 4 ? [middle(O[i])] : [] }));
  for (let i = 0; i < 4; i++) bulge(k, f, f.L * (i * 3 + 1.5) / 12, f.L / 12 * 1.9, .9, 10.4, 40.2, { wall: '#22262a', glass: '#485b66', floors: 9, flat: .46, win: [.88, .78], trim: '#1b1f22', lip: .34, metal: .4, refl: .55, bars: [0, 0] });
  if (k.lod < 2) { for (const i of [1, 4]) { const m = middle(O[i]); slab(k, f, m - 2.1, m + 2.1, 3.9, 4.02, .05, 2.2, '#7fae9f', { rear: true }); slab(k, f, m - 2.15, m + 2.15, 3.82, 4.08, 2.16, 2.24, '#2a2f31'); for (const e of [-1.7, 1.7]) beam(k, f.at(m + e, 2, 4.02), f.at(m + e, 0, 5.9), .04, '#9da3a5'); } for (const i of [0, 2, 3, 5]) flag(k, f, middle(O[i]), 7.3, '#4b2a7b', { l: 2.1, d: 1.9 }); }
  if (!k.lod) { D.on(f, 'emerson', middle(O[4]), 2.26, 4.34, 3.4); D.on(f, 'n150', middle(O[1]), 2.26, 4.34, 1.2); }
  const g = shell(k, E, SLIM, { H: 26, base: 5, rows: 6, wall: '#c6bda9', finish: SURF.LIMESTONE, cols: 3, win: [.62, .64], lintel: [.16, .07], crown: { h: .9, out: .55 }, units: 2 }, parts)[0], h = shell(k, E, CRAB, { H: 17, base: 5.1, rows: 3, wall: '#d6cfc0', finish: SURF.LIMESTONE, cols: 1, win: [.78, .66], bars: [2, 1], crown: { h: .8, out: .5 }, units: 2 }, parts)[0], p = shell(k, E, PICK, { H: 25, base: 8.6, rows: 4, wall: '#87493a', finish: SURF.BRICK, cols: 3, win: [.54, .6], lintel: [.22, .06], trim: '#cbbfa8', crown: { h: .9, out: .6, c: '#3b3533' }, units: 2 }, parts)[0];
  const one = (f, y1, top, c, q, finish = SURF.LIMESTONE) => { const O = [[.4, f.L - .4]]; ground(k, f, O, { y1, top, colour: c, finish }); stores(F, f, O, { ...o, y1, ...q }); };
  one(g, 4.1, 5, '#c6bda9', { theme: office('#3e5f4d'), doors: [2.2], seed: 251 }); one(h, 3.7, 5.1, '#2b2d2f', { theme: dining('#a8322a'), doors: [1.8], seed: 253, wall: '#3a2c26', back: '#5b2a22' }, SURF.PAINT); one(p, 3.8, 4.9, '#1d1f21', { theme: cafe, doors: [f.L ? 1.7 : 1], seed: 257, depth: 5.2 }, SURF.PAINT);
  k.wall(p.p(0), p.p(p.L), 4.9, 8.6, { wall: '#87493a', blank: true, finish: SURF.BRICK }); bulge(k, p, p.L / 2, 5.4, .9, 5.2, 8.3, { wall: '#1f2224', glass: '#4b5a61', floors: 1, flat: .66, win: [.86, .8], bars: [1, 1], lip: .24 });
  if (k.lod < 2) { slab(k, h, .15, h.L - .15, 3.9, 4.9, 0, .1, '#b4271f'); awning(k, p, .3, p.L - .3, 3.9, { out: 1.2, drop: .75, colour: '#b0261f' }); if (!k.lod) for (let i = 0; i < 9; i++) slab(k, p, .1 + i * .86, .48 + i * .86, 4.2, 4.85, .02, .07, i % 2 ? '#f1ede2' : '#e6e1d4', { top: false }); }
  if (!k.lod) { D.on(h, 'crab', h.L / 2, .12, 4.4, 5.6); D.on(p, 'pick', p.L / 2, 1.22, 3.02, 3.4); D.on(g, 'n144', 2.2, .1, 4.5, .8); }
}
function emporium(F, D) {
  const { k } = F, o = { set: -.34, bar: '#1f1a16', plinth: .55, transom: 2.8, depth: 5, wall: '#d9cdb4', back: '#8a6a4a', floor: '#7a5a3e' };
  const f = shell(k, E, BOW, { H: 38.4, base: 8.8, rows: 8, wall: '#8a4f3f', finish: SURF.BRICK, cols: 6, win: [.54, .6], lintel: [.22, .06], trim: '#c9bda6', crown: { h: 1.1, out: .8, c: '#c9bda6' }, units: 4 }, parts)[0], O = bays(f.L, 3, .5, .6);
  ground(k, f, O, { y1: 3.9, top: 5, colour: '#26211d', finish: SURF.PAINT }); stores(F, f, O, { ...o, y1: 3.9, seed: 271 }, i => ({ theme: i ? dining('#2c3235') : lobby('#6b4630', 1), doors: [middle(O[i])].filter((_, j) => i !== 1) })); k.wall(f.p(0), f.p(f.L), 5, 8.8, { wall: '#8a4f3f', blank: true, finish: SURF.BRICK });
  for (const t of [f.L * .27, f.L * .73]) bulge(k, f, t, 6, 1, 5.1, 8.5, { wall: '#1e2022', glass: '#4d5d64', flat: .7, win: [.86, .8], bars: [1, 1], lip: .26 });
  const g = shell(k, E, EMPORIUM, { H: 26, base: 9.2, rows: 4, wall: '#d8cfba', finish: SURF.LIMESTONE, cols: 7, win: [.56, .66], lintel: [.2, .1], crown: { h: 1, out: .7 }, units: 5, only: q => q.from[1] < 8, least: 5 }, parts)[0]; if (!g) return;
  const t = along(g, 149), G = [[.5, 3.9], [4.5, 8.1], [8.7, 12.2], [t - 1.3, t + 1.3]].filter(r => r[0] >= 0 && r[1] < g.L), wood = '#33241b';
  ground(k, g, G, { y1: 4, top: 5.2, colour: '#d8cfba', finish: SURF.LIMESTONE }); stores(F, g, G, { ...o, y1: 4, seed: 281 }, i => ({ theme: i < 3 ? q => { for (let u = q.a + .7; u < q.b - .4; u += 1.1) for (const d of [1, q.depth - .4]) { q.crate(u, d, .9, .4, .03, d > 2 ? 2.4 : .9, '#6b4630'); for (let j = 0; j < 3; j++) q.crate(u - .3 + j * .3, d, .22, .2, d > 2 ? 1.5 : .9, (d > 2 ? 1.5 : .9) + .35, ['#4b2a7b', '#e9c44a', '#efe9dc', '#7b5ea8'][(j + Math.floor(u)) % 4], undefined, 1.2); } } : lobby('#7d5434', 1), doors: i === 1 || i === 3 ? [middle(G[i])] : [] }));
  windows(k, g, { y0: 5.2, y1: 8.8, cols: 7, rows: 1, wall: '#d8cfba', finish: SURF.LIMESTONE, win: [.6, .74], bars: [1, 1] }); band(k, g, 8.8, 9.2, .2, '#d8cfba', { t0: 0, t1: g.L });
  if (k.lod < 2) { slab(k, g, .2, 12.5, 4.05, 5, 0, .2, wood, { finish: SURF.LACQUER }); for (const u of [.2, 4, 8.2, 12.3]) { slab(k, g, u, u + .4, 0, 4.05, 0, .22, wood, { finish: SURF.LACQUER }); slab(k, g, u - .05, u + .45, 3.7, 4.05, 0, .32, '#4a3426', { finish: SURF.LACQUER }); } slab(k, g, 0, 12.8, 5, 5.18, 0, .46, '#4a3426', { finish: SURF.LACQUER }); opening(k, g, t, 4, 2.6, 1.3, { trim: '#e2dac6', glass: '#3a464d', rim: .36 }); slab(k, g, t - 1.9, t + 1.9, 5.7, 5.88, 0, .9, '#cfc5b0'); rail(k, g, t - 1.85, t + 1.85, .84, 5.88, .9, { gap: .3, w: .035 }); }
  if (!k.lod) { D.on(g, 'emporium', 6.4, .22, 4.55, 7.2); D.on(g, 'n120', t, .34, 5.45, .8); D.on(f, 'sushi', middle(O[2]), .1, 4.45, 3.2); }
}
function lane(F, D) {
  const { k } = F; if (k.lod > 1) return;
  const f = E.north(125.6, 130, 6.9), c = '#1a1d1c'; for (const t of [.16, f.L - .16]) { const p = f.p(t); k.box(p[0], p[1], .3, .3, 0, 3.7, c, { rot: f.rot, finish: SURF.IRON }); k.box(p[0], p[1], .42, .42, 0, .4, c, { rot: f.rot, finish: SURF.IRON }); k.dome(p[0], p[1], .17, 3.7, .24, '#ffe3ae', { seg: 8, rings: 3 }); }
  const P = (a, r) => f.at(f.L / 2 - Math.cos(a) * r, 0, 3.5 + Math.sin(a) * r * .5); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, b = (i + 1) / 10 * Math.PI; for (const r of [f.L / 2 - .16, f.L / 2 - .8]) beam(k, P(a, r), P(b, r), .06, c); if (!k.lod) beam(k, P(a, f.L / 2 - .16), P(b, f.L / 2 - .8), .03, c); }
  if (!k.lod) { const y = 3.5 + (f.L / 2 - .48) * .5; D.on(f, 'place', f.L / 2, .06, y, 2.5); D.on(f, 'place', f.L / 2, -.06, y, 2.5, true); }
}
export const garden = { rings: [HERITAGE, ...COURT, PALE, TWO50, SEASONS], draw(F, D) { heritage(F, D); seasons(F, D); } };
export const common = { rings: [CORNER, STEINERT, PIANO, COLLEGE, SLIM, CRAB, PICK, BOW, EMPORIUM], draw(F, D) { carver(F, D); college(F, D); emporium(F, D); lane(F, D); } };
