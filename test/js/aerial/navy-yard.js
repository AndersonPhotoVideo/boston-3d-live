import { SURF, PROFILE, beam } from './kit.js';
import { plan, front, slab, pane, face, letters, glass, gabled, bunting, edges } from './shop-parts.js';

const HOME = 'charlestown', granite = '#8c877c', brick = '#94503d', slate = '#6b6a6c', white = '#e9e7e0', stone = '#cbc5b6', dark = '#2d363c';
const frame = (a, b, c) => { const n = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }; return plan(a, n(a, b), n(b, c)); };
const M = plan([205, 155], [.6727, -.7399], [.7399, .6727]);
const LONG = [[-28, -5], [2, -1], [.6, 10.6], [-18.2, 8.3], [-20.4, 27], [-32, 25.5]].map(p => M.at(...p));
const COURT = [[-18.2, 8.3], [.6, 10.6], [3, 14.5], [.8, 29.4], [-20.4, 27]].map(p => M.at(...p));
const HALL28 = [[221.1, 151], [240.8, 174.9], [250.8, 166.7], [231.1, 142.8]], LINK = [[.6, 9.6], [13.8, 9.2], [13, 15.4], [0, 15.4]].map(p => M.at(...p));
const SHOP = [[267.5, 254.8], [222.5, 202], [230, 195.7], [233.5, 199.9], [238.2, 195.9], [240, 197.9], [260.3, 180.9], [300.1, 227.7], [286.8, 238.8], [280, 230.8], [278, 232.6], [284.6, 240.4]];
const PUMP = [[323, 276.7], [296.2, 246], [308.1, 235.8], [334.9, 266.5]], SHED = [[269.5, 265.7], [275, 260.6], [283.1, 269.2], [277.6, 274.3]];
const FIVE = [[72.8, 287.9], [58.3, 279.8], [113.6, 241.2], [122.3, 253.5], [80.4, 282.8], [82.5, 285.8], [76.4, 290], [74.2, 287]], ANNEX = [[111.2, 264.5], [123.9, 255.7], [130.3, 264.8], [117.6, 273.6]];
const outward = (ring, a, b) => { const f = front(a, b), c = ring.reduce((s, p) => [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length], [0, 0]), m = f.at(f.L / 2); return f.n[0] * (m[0] - c[0]) + f.n[1] * (m[1] - c[1]) > 0 ? f : front(b, a); };
const wound = ring => { let s = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s < 0 ? ring : [...ring].reverse(); };
const sides = ring => edges(wound(ring));
function dress(k, f, n, rows, { w = 1.05, h = 1.7, trim = stone, skip = () => false, bars = [2, 3], lintel = true } = {}) {
  if (k.lod === 2) return;
  for (const y of rows) for (let i = 0; i < n; i++) {
    const s = f.L * (i + .5) / n; if (skip(i, y)) continue;
    pane(k, f, s - w / 2 - .1, s + w / 2 + .1, y - .06, y + h + .08, white, { d: .03 }); pane(k, f, s - w / 2, s + w / 2, y + .04, y + h, dark, { d: .05 });
    if (lintel) { pane(k, f, s - w / 2 - .28, s + w / 2 + .28, y + h + .08, y + h + .4, trim, { d: .05 }); if (!k.lod) slab(k, f, s - w / 2 - .2, s + w / 2 + .2, .01, .14, y - .2, y - .06, trim); }
    if (k.lod) continue;
    for (let b = 1; b < bars[0]; b++) pane(k, f, s - w / 2 + w * b / bars[0] - .025, s - w / 2 + w * b / bars[0] + .025, y + .04, y + h, white, { d: .075 });
    for (let b = 1; b < bars[1]; b++) pane(k, f, s - w / 2, s + w / 2, y + h * b / bars[1] - .025, y + h * b / bars[1] + .025, white, { d: .075 });
  }
}
function door(k, f, s, w, h, colour, trim = stone) {
  if (k.lod === 2) return;
  pane(k, f, s - w / 2 - .3, s + w / 2 + .3, 0, h + .4, trim, { d: .06 }); pane(k, f, s - w / 2, s + w / 2, 0, h, colour, { d: .09 });
  if (!k.lod) { pane(k, f, s - .02, s + .02, 0, h * .78, '#20201f', { d: .11 }); pane(k, f, s - w / 2 + .12, s + w / 2 - .12, h * .8, h - .12, dark, { d: .12 }); }
  slab(k, f, s - w / 2 - .4, s + w / 2 + .4, .02, .9, .01, .16, trim);
}
const hipped = (k, R, y0, y1, ridge, colour) => ridge.forEach(([i, j, a, b]) => { const p = [[...R[i], y0], [...R[j], y0], [...b, y1], [...a, y1]].filter((q, t, l) => !t || Math.hypot(q[0] - l[t - 1][0], q[1] - l[t - 1][1]) > .05).map(q => M.P(q[0], q[1], q[2])); k.poly(p, colour, SURF.SLATE, up(p)); });
const up = p => { const [a, b, c] = p, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; return n[1] < 0 ? n.map(v => -v) : n; };
function museum(k) {
  const H = 10.2, wall = { wall: granite, finish: SURF.ASHLAR, blank: true };
  k.prism(LONG, 0, H, wall, false); k.prism(COURT, 0, 7, wall, slate);
  const e = .5, R = [[-28 - e, -5 - e], [2 + e, -1 - e], [.6 + e, 10.6 + e], [-18.2 + e, 8.3 + e], [-20.4 + e, 27 + e], [-32 - e, 25.5 + e]], a = [-22.8, 2], b = [-4.4, 4.5], c = [-25.6, 19.4];
  hipped(k, R, H, 14.2, [[0, 1, a, b], [1, 2, b, b], [2, 3, b, a], [3, 4, a, c], [4, 5, c, c], [5, 0, c, a]], slate);
  k.prism(LINK, 0, 5.2, { wall: white, glass: '#5d7780', refl: .4, bay: 1.5, floor: 5.2, win: [.88, .86], recess: .08, bars: [0, 2] }, '#b6c9c2');
  const h28 = frame(HALL28[0], HALL28[1], HALL28[2]), L = 30.97, W = 12.93;
  gabled(k, h28, 0, L, 0, W, 0, 7.4, 12, 'u', { over: .4, roof: slate, wall: brick, trim: '#7a4434', finish: SURF.BRICK });
  if (k.lod === 2) return;
  k.sweep(LONG, H - .15, PROFILE.cornice, '#b9b4a8', { finish: SURF.ASHLAR }); k.sweep(LONG, .7, PROFILE.band, '#bdb9ae');
  for (const f of sides(LONG)) {
    const n = Math.max(2, Math.round(f.L / 3.1)), mid = n >> 1, main = f.L > 25;
    dress(k, f, n, [1.25, 4.6, 7.4], { h: 1.6, w: 1, trim: '#c2beb3', skip: (i, y) => y < 2 && main && i === mid });
    if (!main) continue;
    door(k, f, f.L * (mid + .5) / n, 1.5, 2.7, '#a32f2a', '#d6d2c8');
    face(k, f, f.L / 2, 3.95, .14, 11.5, .72, letters('USS CONSTITUTION MUSEUM', '#dcb75d', { back: '#17191b', font: '700 # Georgia, serif', size: .6 }), { px: 512, glow: .15 });
    slab(k, f, f.L / 2 - 5.85, f.L / 2 + 5.85, .02, .12, 3.52, 4.38, '#17191b'); bunting(k, f, 2, f.L - 2, 4.55, 4.55);
  }
  for (const f of sides(COURT)) if (f.L > 12) dress(k, f, Math.round(f.L / 3.2), [1.2, 4.4], { h: 1.55, w: 1, trim: '#c2beb3' });
  for (const [u, v] of [[-14, 5.4], [-24.5, 12]]) M.box(k, u - .5, u + .5, v - .5, v + .5, 12.4, 15, '#8d8a83', { finish: SURF.BRICK });
  for (const f of sides(HALL28)) {
    if (f.L > 20) { dress(k, f, 9, [1.1, 4.7], { w: 1.15, h: 2.05, trim: '#bfb7a6', bars: [3, 4] }); slab(k, f, 0, f.L, .02, .16, 3.95, 4.15, '#a5614c'); continue; }
    dress(k, f, 3, [1.1, 4.7], { w: 1.15, h: 2.05, trim: '#bfb7a6', bars: [3, 4], skip: (i, y) => y < 2 && i === 1 }); door(k, f, f.L / 2, 1.7, 2.8, '#ebe9e2');
    const fan = (r, d, q) => k.poly([...Array(k.lod ? 6 : 11)].map((_, i, l) => { const t = Math.PI * i / (l.length - 1), [x, z] = f.at(f.L / 2 + Math.cos(t) * r, d); return [x, 8.5 + Math.sin(t) * r, z]; }), q, 0, [f.n[0], 0, f.n[1]]);
    fan(1.25, .04, white); fan(1.05, .07, dark);
  }
}
function shops(k) {
  const s = frame(SHOP[1], SHOP[0], SHOP[11]), L = 69.4, wall = granite, E = 8.2, o = { over: .4, roof: '#5f5e61', wall, trim: '#8f8b82', finish: SURF.ASHLAR };
  gabled(k, s, 0, L, 0, 21, 0, E, 14.6, 'u', o); gabled(k, s, 8.6, 69.6, 21, 42.3, 0, 6.6, 9.4, 'u', { ...o, roof: '#4c4d51' });
  const ridge = k.lod < 2 ? { wall: '#7d8583', glass: '#3f4d55', refl: .4, bay: 1.9, floor: 1.9, win: [.84, .72], recess: .06, bars: [1, 1] } : '#5a656a';
  k.prism([s.at(5, 7.4), s.at(L - 5, 7.4), s.at(L - 5, 13.6), s.at(5, 13.6)], 12, 15.2, ridge, false);
  for (const [v, w, g] of [[7, 10.5, -1], [14, 10.5, 1]]) k.poly([s.P(4.7, v, 15.1), s.P(L - 4.7, v, 15.1), s.P(L - 4.7, w, 16.6), s.P(4.7, w, 16.6)], '#5f5e61', SURF.SLATE, [s.V[0] * g * .4, 1, s.V[1] * g * .4]);
  for (const [u, g] of [[5, -1], [L - 5, 1]]) k.poly([s.P(u, 7.4, 15.1), s.P(u, 13.6, 15.1), s.P(u, 10.5, 16.5)], '#8f9a9b', 0, [s.U[0] * g, 0, s.U[1] * g]);
  s.box(k, -.3, 6.4, -.3, 6.6, 0, 14.4, brick, { finish: SURF.BRICK });
  const p = frame(PUMP[1], PUMP[0], PUMP[3]), PL = 40.75, PW = 15.67;
  gabled(k, p, 0, PL, 0, PW, 0, 10.8, 15, 'u', { over: .3, roof: '#c9c8c2', wall: brick, trim: '#a9614c', finish: SURF.BRICK });
  const d = frame(SHED[0], SHED[3], SHED[2]); gabled(k, d, 0, 11.8, 0, 7.5, 0, 3.4, 5.1, 'u', { over: .25, roof: '#a9bcc6', wall: '#7f9db1', trim: '#62808f', finish: 0 });
  if (k.lod === 2) return;
  const long = outward(SHOP, s.at(0, 0), s.at(L, 0)), end = outward(SHOP, s.at(L, 0), s.at(L, 21)), far = outward(SHOP, s.at(8.6, 42.3), s.at(69.6, 42.3)), top = outward(SHOP, s.at(0, 0), s.at(0, 21));
  dress(k, long, 17, [1.2, 5], { w: 1.05, h: 1.6, trim: '#c0bbaf', skip: (i, y) => y < 2 && (i === 4 || i === 11 || i === 7) });
  for (const i of [4, 11]) door(k, long, long.L * (i + .5) / 17, 2.6, 3.1, '#8b8f8e', '#c0bbaf'); door(k, long, long.L * 7.5 / 17, 1.6, 2.6, white, '#c0bbaf');
  dress(k, end, 5, [1.2, 5], { w: 1.05, h: 1.6, trim: '#c0bbaf', skip: (i, y) => i === 2 && y < 9 }); door(k, end, end.L / 2, 2.8, 3.4, '#7f5a44', '#c0bbaf'); pane(k, end, end.L / 2 - .9, end.L / 2 + .9, 5, 7.6, '#7f5a44', { d: .06 }); dress(k, end, 7, [9], { w: .95, h: 1.4, trim: '#c0bbaf', skip: i => i < 2 || i > 4 });
  dress(k, far, 14, [1.2, 4.2], { w: 1.05, h: 1.5, trim: '#c0bbaf' });
  for (const f of [front(s.at(-.3, 6.6), s.at(-.3, -.3)), front(s.at(-.3, -.3), s.at(6.4, -.3))].map(f => outward([s.at(-.3, -.3), s.at(6.4, -.3), s.at(6.4, 6.6), s.at(-.3, 6.6)], f.a, f.b))) { dress(k, f, 2, [1.4, 4.8, 8.2, 11.4], { w: .95, h: 1.5, trim: '#bdb4a2' }); slab(k, f, -.1, f.L + .1, .02, .25, 14, 14.5, '#7f4334'); }
  s.box(k, -.3, 6.4, -.3, 6.6, 14.4, 14.6, slate);
  if (!k.lod) for (let i = 0; i < 6; i++) k.poly([[8 + i * 10, 2.4], [9.4 + i * 10, 2.4], [9.4 + i * 10, 4], [8 + i * 10, 4]].map(([u, v]) => s.P(u, v, E + (14.6 - E) * v / 10.5 + .06)), '#9fb0b8', 0, [-s.V[0] * .6, 1, -s.V[1] * .6]);
  const q = [[0, 0, PL, 0], [PL, 0, PL, PW], [PL, PW, 0, PW], [0, PW, 0, 0]].map(([a, b, c, e]) => outward(PUMP, p.at(a, b), p.at(c, e)));
  for (const f of q) {
    const m = f.L > 20 ? 6 : 3; k.sweep([f.a, f.b], 5.4, PROFILE.band, '#a5614c', { closed: false, finish: SURF.BRICK });
    for (let i = 0; i < m; i++) { const c = f.L * (i + .5) / m, arch = m === 3 && i === 1; for (const y of [1, 6.6]) { if (arch && y < 2) { door(k, f, c, 2.2, 3.4, dark, '#c9c1ae'); continue; } glass(k, f, c - 1.7, c + 1.7, y, y + 2.7, 3, 3, { frame: white, pane: dark, w: .1 }); slab(k, f, c - 1.9, c + 1.9, .02, .16, y - .25, y - .06, stone); } }
    for (const c of [.2, f.L - .2]) slab(k, f, c - .3, c + .3, .02, .14, 0, 10.6, '#a05a46', { finish: SURF.BRICK });
  }
}
function five(k) {
  const o = frame(FIVE[1], FIVE[2], FIVE[3]), L = 67.4, W = 15.05, H = 9.9, R = [[0, 0], [L, 0], [L, W], [0, W]], wall = { wall: brick, finish: SURF.BRICK, blank: true };
  const ring = R.map(p => o.at(...p)); k.prism(ring, 0, H, wall, false);
  k.pitched(ring, H, 13.9, '#8d8c8d', { hip: 1, eaves: .5 });
  const a = frame(ANNEX[0], ANNEX[1], ANNEX[2]); gabled(k, a, 0, 15.45, 0, 11.1, 0, 3.6, 6.4, 'u', { over: .4, roof: '#85898c', wall: '#8b7f76', trim: '#6b655e' });
  if (k.lod === 2) return;
  k.sweep(ring, H - .1, PROFILE.cornice, '#8a4836', { finish: SURF.BRICK });
  for (const f of sides(ring)) {
    const long = f.L > 30, n = long ? 18 : 5; dress(k, f, n, [1.15, 4.35, 7.2], { w: 1.05, h: 1.65, trim: '#c9c1b0', bars: [2, 2], skip: (i, y) => y < 2 && (long ? i === 4 || i === 13 : i === 2) });
    for (const i of long ? [4, 13] : [2]) door(k, f, f.L * (i + .5) / n, 1.9, 2.6, '#dfe2df', '#d3ccbc');
    slab(k, f, 0, f.L, .02, .1, 0, .7, '#a9a59b', { finish: SURF.ASHLAR }); if (long) for (let i = 1; i < 6; i++) slab(k, f, f.L * i / 6 - .06, f.L * i / 6 + .06, .02, .14, .2, H - .7, '#5d3c32');
  }
  const f = sides(ring).filter(q => q.L < 30).sort((p, q) => q.a[0] - p.a[0])[0]; face(k, f, f.L / 2, 3.55, .14, 6.4, .62, letters('BOSTON NATIONAL HISTORICAL PARK', '#efe9d8', { back: '#3c2f26', font: '700 # Georgia, serif', size: .6 }), { px: 512, glow: .1 });
  for (const u of [12, 34, 55]) o.box(k, u - .6, u + .6, W / 2 - .5, W / 2 + .5, 12.6, 15.1, '#8a4a39', { finish: SURF.BRICK });
  for (const g of sides(ANNEX)) { if (g.L > 12) dress(k, g, 4, [1.1], { w: 1, h: 1.3, lintel: false }); else door(k, g, g.L / 2, 2.6, 2.7, '#6d7477', '#c7c3b8'); }
}
const HUTS = [
  [[[268.7, 407.8], [275.6, 406.7], [276.4, 411.4], [269.5, 412.5]], '#8f979b', 3, 'flat'],
  [[[259.9, 349.4], [262.9, 346.9], [265.6, 350.1], [262.6, 352.6]], '#dfe1dc', 2.9, 'hip'],
  [[[248.7, 182.7], [257.8, 175.3], [260.7, 178.8], [251.6, 186.2]], '#a9b4b6', 3.4, 'u'],
  [[[228.9, 222.6], [234.4, 218.1], [246.8, 232.6], [241.3, 237.2]], '#94503d', 4.2, 'brick'],
  [[[225.3, 211.5], [227.0, 210.0], [231.8, 215.7], [230.1, 217.1]], '#c9c3b4', 2.7, 'flat'],
  [[[201.3, 139.1], [207.8, 133.2], [210.3, 136.0], [203.8, 141.9]], '#8f8a7c', 3, 'u'],
  [[[170.3, 271.6], [175.5, 267.2], [179.8, 272.2], [174.6, 276.6]], '#94503d', 3.4, 'brick'],
  [[[168.8, 266.3], [171.8, 263.6], [174.4, 266.6], [171.5, 269.2]], '#b7bfc0', 2.7, 'flat'],
  [[[155.4, 316.6], [160.4, 309.4], [166.4, 313.4], [161.4, 320.7]], '#94503d', 3.4, 'brick'],
  [[[260.9, 410.0], [264.4, 412.1], [262.9, 414.7], [259.3, 412.6]], '#5f6a6b', 2.8, 'hip'],
  [[[131.4, 265.3], [126.2, 268.7], [128.0, 271.5], [133.3, 268.1]], '#8a7f72', 2.8, 'u'],
  [[[222.8, 215.2], [226.5, 219.8], [228.3, 218.3], [224.6, 213.7]], '#7d8c94', 2.6, 'flat'],
  [[[299.7, 233.9], [303.2, 238.1], [307.6, 234.4], [304.0, 230.2]], '#c8ccc8', 3, 'u']
];
function huts(k) {
  for (const [ring, colour, h, kind] of HUTS) {
    const bricked = kind === 'brick', long = Math.hypot(ring[1][0] - ring[0][0], ring[1][1] - ring[0][1]) >= Math.hypot(ring[2][0] - ring[1][0], ring[2][1] - ring[1][1]), r = long ? ring : [ring[1], ring[2], ring[3], ring[0]], o = frame(r[0], r[1], r[2]);
    const L = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), W = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]), box = [[0, 0], [L, 0], [L, W], [0, W]].map(p => o.at(...p)), wall = { wall: colour, finish: bricked ? SURF.BRICK : SURF.CLAPBOARD, blank: true };
    if (kind === 'u' && k.lod < 2) gabled(k, o, 0, L, 0, W, 0, h - .5, h + W * .16, 'u', { over: .2, roof: '#7f8486', wall: colour, trim: '#5d6163' });
    else { k.prism(box, 0, h, wall, kind === 'hip' && k.lod < 2 ? false : '#8c9092'); if (kind === 'hip' && k.lod < 2) k.pitched(box, h, h + 1.1, '#5f6568', { hip: 1, eaves: .3 }); }
    if (k.lod) continue;
    for (const f of sides(box)) {
      if (bricked) slab(k, f, -.05, f.L + .05, .02, .14, h - .35, h + .08, stone);
      if (f.L > L - .1) { const n = Math.max(1, Math.round(f.L / 3.2)); for (let i = 0; i < n; i++) { const s = f.L * (i + .5) / n; if (i === n >> 1) door(k, f, s, 1.1, 2.1, bricked ? '#3f5148' : '#5f6a6e', stone); else { pane(k, f, s - .55, s + .55, 1, 2.1, white, { d: .03 }); pane(k, f, s - .45, s + .45, 1.08, 2.02, dark, { d: .05 }); } } }
    }
  }
}
const place = (name, outline, height, build) => ({ name, home: HOME, outline, height, wide: true, ghost: true, error: [.12, .7, 3], build });
export const navyYard = [
  place('USS Constitution Museum', [LONG, COURT, LINK, HALL28], 15, museum),
  place('Navy Yard Carpenter\'s Shop', [SHOP, PUMP, SHED], 16.6, shops),
  place('Navy Yard Building 5', [FIVE, ANNEX], 15.1, five),
  place('Navy Yard sheds', HUTS.map(h => h[0]), 4.4, huts)
];
