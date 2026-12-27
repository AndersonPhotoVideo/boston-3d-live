import { SURF, circle, inside, inset, obb } from './kit.js';
import { bench } from './park-parts.js';
import { lawnCuts } from '../lawns.js';
import { convert } from './maps.js';

const LITTLE = [[-101.2, -65.1], [-96.4, -78.5], [-89.9, -87.9], [-80.8, -96.5], [-73.6, -101.2], [-65.4, -105.3], [-45.7, -107.5], [-37.6, -108.5], [-23.2, -104.2], [-27.1, -85.9], [-39.3, -45.4], [-45.1, -42.5], [-70.1, -51.4]];
const TURF = [[21.1, -92.9], [17.1, -84.3], [0, -34], [3.5, -27.5], [88.7, .8], [94.9, -1.9], [113.8, -58.4], [104.1, -60.5], [84.5, -66.1], [49.9, -79.4]];
const PLAZA = [[-22.5, -104], [-16.6, -110], [14, -98.6], [20.3, -92.8], [16.4, -84.5], [-.8, -34.2], [2.6, -27], [1.6, -22.6], [-12.6, -27.3], [-36.6, -35.6], [-38.6, -45.4], [-26.4, -86]];
const BOCCE = [[-14.9, -98.1], [2.6, -92.3], [-16, -36.5], [-33.5, -42.2]];
const COURTS = [[[-8.2, -94.4], [-16.1, -71.2], [-13.3, -70.3], [-5.5, -93.5]], [[-2.9, -92.6], [-10.8, -69.4], [-8.1, -68.5], [-.2, -91.7]], [[-13.3, -96.1], [-21.2, -72.9], [-18.4, -72], [-10.5, -95.2]], [[-23.3, -66.8], [-31.1, -43.6], [-28.4, -42.7], [-20.5, -65.9]], [[-18, -65.1], [-25.9, -41.9], [-23.1, -40.9], [-15.3, -64.1]], [[-12.9, -63.3], [-20.8, -40.1], [-18, -39.2], [-10.1, -62.4]]];
const HOOPS = [[53.9, -100], [49.1, -85.6], [24.8, -93.5], [29.5, -107.9]], APRON = [[57.4, -103], [49.9, -79.4], [21.1, -92.9], [29, -110.8]];
const POOLS = [[57.9, -102.6], [147, -78.6], [139, -70], [115.4, -58.6], [84.9, -66.9], [50.5, -80]];
const SHORE = [[-143.9, -91.2], [-119.3, -101.4], [-93.9, -106.7], [-63.5, -110.4], [-16.6, -116.2], [14.4, -105]], PIER = [[14.8, -105], [20.6, -121], [30.8, -117.1], [28.9, -111], [20.6, -93.2], [14.2, -98.4]];
const PLAY = [[-139.5, -86.6], [-124, -66.2], [-107, -63.6], [-102.4, -66], [-97.6, -79], [-91, -88.6], [-81.8, -97.3], [-70, -103.4], [-90.7, -101.2], [-108.9, -96.7], [-129.5, -91.6]];
const DIRT = '#c4a57c', RED = '#a4452f', CHALK = '#f1ede2', DRY = '#8b8c4c', GREEN = '#4f8a3c', STONE = '#b7b0a2', STEEL = '#8d9394', DARK = '#3a4144', BLUE = '#4d82a6', POOL = '#66b4c4', TIMBER = '#8a6f52';
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function stripe(k, a, b, w, y, colour) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2];
  k.poly([[a[0] - n[0], y, a[1] - n[1]], [b[0] - n[0], y, b[1] - n[1]], [b[0] + n[0], y, b[1] + n[1]], [a[0] + n[0], y, a[1] + n[1]]], colour, 0, [0, 1, 0]);
}
const bar = (k, a, b, w, y0, y1, colour, o = {}) => k.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]), w, y0, y1, colour, { rot: Math.atan2(b[1] - a[1], b[0] - a[0]), ...o });
const beside = (line, w) => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w]; });
function band(k, line, w, y, colour, finish = 0) {
  const n = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; });
  for (let i = 0; i < line.length - 1; i++) k.poly([[line[i][0], y, line[i][1]], [line[i + 1][0], y, line[i + 1][1]], [line[i + 1][0] + n[i + 1][0], y, line[i + 1][1] + n[i + 1][1]], [line[i][0] + n[i][0], y, line[i][1] + n[i][1]]], colour, finish, [0, 1, 0]);
}
function diamond(k, home, turn, { base, mound, reach, skin, grass, field, lines }) {
  const c = Math.cos(turn), s = Math.sin(turn), at = (p, q) => [home[0] + c * p - s * q, home[1] + s * p + c * q], m = mound / Math.SQRT2, edge = m + Math.sqrt(reach * reach - m * m), n = k.lod ? 8 : 18;
  const a0 = Math.atan2(-m, edge - m), a1 = Math.PI / 2 - a0, arc = Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return at(m + Math.cos(a) * reach, m + Math.sin(a) * reach); });
  k.cap([at(-.5, -.5), at(edge, -.5), ...arc.slice(1, -1), at(-.5, edge)], .07, skin);
  if (grass) { const lo = 1.2, hi = base - 1.5, cut = base * .1; k.cap([at(lo + cut, lo), at(hi - cut, lo), at(hi, lo + cut), at(hi, hi - cut), at(hi - cut, hi), at(lo + cut, hi), at(lo, hi - cut), at(lo, lo + cut)], .1, grass, field); }
  if (k.lod === 2) return at;
  k.cap(circle(...at(.6, .6), base * .135, k.lod ? 8 : 16), .13, skin);
  k.cyl(...at(m, m), base * .1, base * .085, .1, .24, skin, { seg: 16 });
  for (const q of lines) { stripe(k, at(1.4, 0), at(q[0], 0), .14, .155, CHALK); stripe(k, at(0, 1.4), at(0, q[1]), .14, .155, CHALK); }
  if (k.lod) return at;
  for (const p of [[base - .2, .2], [base - .2, base - .2], [.2, base - .2]]) k.box(...at(...p), .42, .42, .1, .2, '#ffffff', { rot: turn });
  k.box(...at(.12, .12), .5, .5, .1, .16, '#ffffff', { rot: turn + Math.PI / 4 }); k.box(...at(m, m), .6, .16, .24, .28, '#ffffff', { rot: turn - Math.PI / 4 });
  for (const e of [-1, 1]) { const o = [e * .95 - .05, -e * .95 - .05]; for (const [d, w, l] of [[.6, .07, 1.7], [-.6, .07, 1.7]]) stripe(k, at(o[0] + d * .707 - l * .354, o[1] - d * .707 - l * .354), at(o[0] + d * .707 + l * .354, o[1] - d * .707 + l * .354), w, .155, CHALK); }
  return at;
}
function backstop(k, at, w, h) {
  const pts = [[w, -3.2], [-1.2, -3.2], [-3.2, -1.2], [-3.2, w]].map(p => at(...p));
  for (let i = 0; i < 3; i++) {
    const a = pts[i], b = pts[i + 1], n = k.lod ? 1 : i === 1 ? 1 : 3;
    for (const y of k.lod ? [h] : [.1, 1, 2, 3, 4, h]) if (y <= h) bar(k, a, b, .06, y, y + .07, STEEL);
    for (let j = 0; j <= n; j++) k.box(...mix(a, b, j / n), .11, .11, 0, h + .1, DARK);
    if (!k.lod) bar(k, a, b, .08, .06, .95, '#355c45', {});
  }
}
function bleacher(k, a, b, side) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * side, (b[0] - a[0]) / l * side];
  for (let i = 0; i < 3; i++) { const o = p => [p[0] + n[0] * i * .75, p[1] + n[1] * i * .75]; bar(k, o(a), o(b), .4, .36 + i * .36, .42 + i * .36, '#c3c8c9'); if (!k.lod) for (const t of [.04, .35, .65, .96]) k.box(...mix(o(a), o(b), t), .08, .3, 0, .36 + i * .36, '#7f878a', { rot: Math.atan2(b[1] - a[1], b[0] - a[0]) }); }
}
function fence(k, line, h, gap = 3.2) {
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
    for (const y of k.lod ? [h - .06] : [.12, h * .5, h - .06]) bar(k, a, b, .05, y, y + .06, DARK);
    if (!k.lod) for (let j = 0; j < n; j++) k.box(...mix(a, b, j / n), .07, .07, 0, h, DARK);
  }
}
const cut = (key, ring, home, world) => { if (world) lawnCuts.set(key, { world, inside: home === 'northend' ? (x, z) => inside([x, z], ring) : (x, z) => inside(convert(home, 'northend', x, z), ring) }); };

function little(k, home, world) {
  cut('langone-little', LITTLE, home, world);
  k.cap(LITTLE, .035, DIRT);
  k.cap(inset(LITTLE, 1.7), .055, DRY, SURF.GRASS);
  const at = diamond(k, [-45, -50.9], -2.83, { base: 18.3, mound: 14, reach: 15.6, skin: DIRT, grass: DRY, field: SURF.GRASS, lines: [[52, 52]] });
  if (k.lod === 2) return;
  backstop(k, at, 6.5, 5); bleacher(k, [-66, -49.1], [-53.5, -44.6], 1);
  fence(k, [[-101, -65.5], [-96.4, -78.7], [-89.9, -88.1], [-80.8, -96.7], [-65.4, -105.5], [-37.6, -108.7], [-23, -104.4], [-27, -85.9], [-37.2, -52]], 1.2, 4.2);
  if (!k.lod) { const l = at(8, -4.4), m = at(14, -4.4), p = at(-4.4, 8), q = at(-4.4, 14); bar(k, l, m, .45, .42, .5, TIMBER); bar(k, p, q, .45, .42, .5, TIMBER); }
}
function turf(k, home, world) {
  cut('langone-turf', TURF, home, world);
  k.cap(TURF, .035, GREEN, SURF.GRASS);
  const big = diamond(k, [87.8, -8.8], -2.836, { base: 27.4, mound: 18.4, reach: 27.6, skin: RED, grass: GREEN, field: SURF.GRASS, lines: [] });
  const small = diamond(k, [8.6, -32.6], -1.22, { base: 18.3, mound: 13, reach: 19, skin: RED, grass: null, field: 0, lines: [] });
  if (k.lod === 2) return;
  for (const [a, b] of [[big(0, 0), big(84, 0)], [big(0, 0), big(0, 48)], [small(0, 0), small(58, 0)], [small(0, 0), small(0, 72)]]) stripe(k, a, b, .14, .16, CHALK);
  const box = [[23.5, -85], [104, -57], [88, -10], [6.5, -37]]; box.forEach((p, i) => stripe(k, p, box[(i + 1) % 4], .12, .135, '#d8cf7a')); stripe(k, mix(box[0], box[1], .5), mix(box[2], box[3], .5), .12, .135, '#d8cf7a');
  backstop(k, big, 9, 6); backstop(k, small, 6.5, 5);
  fence(k, [[3.7, -27.2], [88.8, 1.2]], 1.2, 4.6); fence(k, [[95.2, -1.8], [114.1, -58.5], [84.6, -66.4], [50, -79.7], [21.2, -93.2]], 2.4, 4.6);
  bleacher(k, [18, -21.7], [30, -17.7], 1); bleacher(k, [62, -7.2], [74, -3.2], 1);
}
function bocce(k, home, world) {
  cut('langone-plaza', PLAZA, home, world);
  k.cap(PLAZA, .035, '#d6d0c2', SURF.CONCRETE); k.cap(BOCCE, .06, '#c4bdac', SURF.PAVING);
  for (const c of COURTS) {
    k.cap(c, .1, '#d9d5c8');
    if (k.lod === 2) continue;
    c.forEach((p, i) => bar(k, p, c[(i + 1) % 4], .22, .06, .34, TIMBER));
    if (k.lod) continue;
    for (const t of [.18, .5, .82]) stripe(k, mix(c[0], c[1], t), mix(c[3], c[2], t), .07, .125, '#8b8577');
    [[.3, .3, '#8e2f2b'], [.36, .62, '#8e2f2b'], [.42, .4, '#2f5a3c'], [.46, .7, '#2f5a3c'], [.44, .52, '#f3efe0']].forEach(([t, w, col], i) => k.dome(...mix(mix(c[0], c[1], t), mix(c[3], c[2], t), w), i < 4 ? .11 : .06, .1, i < 4 ? .2 : .1, col, { seg: 8, rings: 3 }));
  }
  for (const [a, b] of [[[-15, -106.8], [-2.6, -104.6]], [[-2.6, -104.6], [11.6, -97.8]]]) bar(k, a, b, .7, 0, .52, STONE, { finish: SURF.GRANITE });
  if (k.lod) return;
  const out = [.945, .33];
  for (const t of [.12, .3, .62, .82]) { const p = mix([4.2, -91.6], [-14.2, -36.6], t); bench(k, ...p, [-out[0], -out[1]]); }
  for (const t of [.2, .74]) { const p = mix([-16.2, -98.4], [-34.2, -42.8], t); bench(k, ...p, out); }
  for (const [x, z] of [[8.4, -85.5], [3.4, -70.6], [-4.6, -54.2], [-11.4, -38.4]]) { k.box(x, z, 3.4, 2, .035, .5, STONE, { rot: -1.24, finish: SURF.GRANITE }); k.box(x, z, 2.9, 1.5, .5, .78, '#56743a', { rot: -1.24, finish: SURF.SHRUB }); }
  for (const [x, z] of [[-12.2, -67.6], [-25, -71.2]]) { k.cyl(x, z, .06, .06, 0, 2.7, DARK, { seg: 6 }); k.box(x, z, 3.2, 2.2, 2.65, 2.75, '#a9a493', { rot: -1.24 }); }
}
function harbour(k, home, world) {
  cut('langone-shore', [...SHORE, ...beside(SHORE, 6.4).reverse()], home, world); cut('langone-pier', PIER, home, world);
  band(k, SHORE, 6.4, .04, '#d3c6ac', SURF.PAVING);
  k.cap(PIER, .045, '#a8977c', SURF.PAVING);
  if (k.lod) return;
  band(k, beside(SHORE, 6), .4, .07, STONE);
  for (let i = 0; i < SHORE.length - 1; i++) { const a = SHORE[i], b = SHORE[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], o = (p, d) => [p[0] + n[0] * d, p[1] + n[1] * d]; for (let s = 7; s < l - 4; s += 21) bench(k, ...o(mix(a, b, s / l), 5.2), [-n[0], -n[1]]); }
  for (const t of [.25, .5, .75]) { const p = mix([17.8, -112.6], [29.8, -108.6], .5), q = mix([25.8, -118.8], [17.6, -98], t); bar(k, [q[0] - 1, q[1]], [q[0] + 1, q[1] + .3], .5, .1, .52, TIMBER); }
}
function hoops(k, home, world) {
  cut('langone-hoops', APRON, home, world);
  k.cap(APRON, .035, '#3f4a50'); k.cap(HOOPS, .06, BLUE);
  if (k.lod === 2) return;
  const o = obb(HOOPS), a = o.a - .9, b = o.b - .7, L = (u, v, p, q) => stripe(k, o.at(u, v), o.at(p, q), .1, .085, CHALK);
  for (const s of [-1, 1]) { L(-a, s * b, a, s * b); L(s * a, -b, s * a, b); k.cap([o.at(s * a, -2.4), o.at(s * (a - 5.8), -2.4), o.at(s * (a - 5.8), 2.4), o.at(s * a, 2.4)], .085, '#b9c3c2'); }
  L(0, -b, 0, b);
  for (const s of [-1, 1]) { k.cyl(...o.at(s * (a + .5), 0), .1, .08, 0, 3.6, DARK, { seg: 8 }); bar(k, o.at(s * (a + .5), 0), o.at(s * (a - .7), 0), .1, 3.35, 3.47, DARK); bar(k, o.at(s * (a - .75), -.9), o.at(s * (a - .75), .9), .06, 2.9, 3.95, '#f2f0ea'); if (!k.lod) k.cyl(...o.at(s * (a - 1.05), 0), .24, .24, 3.03, 3.08, '#d4581f', { seg: 10, cap: false }); }
  if (k.lod) return;
  for (const [u, v, r, n, a0] of [[0, 0, 1.8, 16, 0], [-a + .8, 0, 6.2, 12, -Math.PI / 2], [a - .8, 0, 6.2, 12, Math.PI / 2]]) for (let i = 0; i < n; i++) { const w = n === 16 ? Math.PI * 2 : Math.PI, p = t => { const q = a0 + w * t / n; return [u + Math.cos(q) * r, v + Math.sin(q) * r]; }; L(...p(i), ...p(i + 1)); }
}
function pools(k, home, world) {
  cut('langone-pools', POOLS, home, world);
  k.cap(POOLS, .035, '#cdc6b6', SURF.PAVING);
  for (const [r, lanes] of [[[[93.5, -86.6], [131.6, -76.6], [127.8, -62.4], [91.2, -72.2]], 6], [[[74.2, -92.6], [89.4, -88.6], [85.6, -74.4], [70.4, -78.4]], 0]]) {
    k.cap(r, .06, '#eef0ec'); k.cap(inset(r, .8), .085, POOL);
    if (k.lod < 2) for (let i = 1; i < lanes; i++) stripe(k, mix(r[0], r[3], .06 + i / lanes * .88), mix(r[1], r[2], .06 + i / lanes * .88), .16, .11, '#f4f4f0');
  }
  if (k.lod === 2) return;
  fence(k, [[57.8, -102.4], [146.6, -78.4]], 1.8, 5); fence(k, [[139, -69.6], [115.4, -58.2]], 1.8, 5);
}
function play(k, home, world) {
  cut('langone-play', PLAY, home, world);
  k.cap(PLAY, .035, '#d6d0c2', SURF.CONCRETE);
  for (const [x, z, a, b, r] of [[-121.6, -78.4, 9.2, 11, .5], [-104.6, -89.6, 8.6, 5.4, -.4]]) { k.cap(circle(x, z, a, k.lod ? 9 : 18, b, r), .06, '#6fa9ba'); k.cap(circle(x + 1.6, z + 1, a * .5, k.lod ? 7 : 14, b * .45, r), .085, '#a9d0cf'); }
  if (k.lod === 2) return;
  const tower = (x, z, h, roof) => { for (const i of [-1, 1]) for (const j of [-1, 1]) k.box(x + i, z + j, .12, .12, .06, h + 1.9, '#5b6468'); k.box(x, z, 2.2, 2.2, h, h + .12, '#8c7350', { bottom: true }); k.pyramid([[x - 1.4, z - 1.4], [x + 1.4, z - 1.4], [x + 1.4, z + 1.4], [x - 1.4, z + 1.4]], h + 1.9, h + 2.9, roof, SURF.PAINT); };
  tower(-124.2, -83, 1.7, '#c9552f'); tower(-119.4, -76.4, 2.3, '#e0a63a'); tower(-104.8, -90, 1.4, '#3f8a9a');
  if (k.lod) return;
  bar(k, [-123.2, -82], [-120.4, -77.6], .9, 1.75, 1.85, '#8c7350');
  for (const [a, b, y] of [[[-118.3, -76.4], [-114.6, -76], 2.4], [[-103.7, -90], [-100.6, -91], 1.5]]) k.poly([[a[0], y, a[1] - .35], [b[0], .25, b[1] - .35], [b[0], .25, b[1] + .35], [a[0], y, a[1] + .35]], '#d8452f', 0, [.4, .9, 0]);
  for (const [x, z] of [[-112.4, -71], [-109.8, -69.6]]) { k.cyl(x, z, .09, .09, 0, .5, STEEL, { seg: 6 }); k.dome(x, z, .5, .45, .35, '#d8a13a', { seg: 8, rings: 3 }); }
  bench(k, -110.4, -80.4, [-1, .1]); bench(k, -98, -84.6, [-1, -.4]);
  fence(k, [[-139.5, -86.6], [-124, -66.2], [-107, -63.6]], 1.1, 3.6);
}

const place = (name, ring, build, trees = []) => ({ name, home: 'northend', bare: true, open: true, height: 1, outline: [ring], error: [.12, .55, 2.2], trees, build });
export const langonePark = [
  place('Langone Little League field', LITTLE, little, [[-84.6, -52.6], [-92.4, -56], [-76.6, -48.4], [-99.4, -56.6], [-88.4, -47]]),
  place('Puopolo Field', TURF, turf),
  place('Langone bocce courts', PLAZA, bocce, [[17.4, -89.4], [12, -77.8], [6.3, -62.6], [0, -46], [-14.8, -31.6], [-14.4, -102], [-26, -36.4]]),
  place('Langone harbour path', [[-144, -122], [31, -122], [31, -84], [-144, -84]], harbour),
  place('Langone basketball court', APRON, hoops),
  place('Mirabella Pool deck', POOLS, pools),
  place('Langone playground', PLAY, play, [[-95, -91.4], [-131.4, -86.8], [-113, -95]]),
];
