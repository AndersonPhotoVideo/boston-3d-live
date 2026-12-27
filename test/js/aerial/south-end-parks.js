import { MAPS } from './maps.js';
import { circle, inset, inside, obb, rect, rng, tidy, centre, SURF } from './kit.js';

const N = MAPS.northeastern, H = 'northeastern';
const at = ([e, s]) => [(e - N.e) / N.k, s - N.s];
const iron = '#22282a', timber = '#8a6a48', soil = '#4a3426', grey = '#8f9496';
const LEAF = ['#4f7a34', '#6c9440', '#3f6a35', '#86a24c', '#5d8248'];
const FRUIT = ['#c8412f', '#e2b13a', '#d9d4e6', '#b0527a', '#e27a35', '#f0ead2'];
const YARD = .02;

function rail(k, a, b, { high = 1.05, step = .16, post = 2.2, colour = iron, wide = .046 } = {}) {
  const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z), rot = Math.atan2(z, x), p = t => [a[0] + x * t / l, a[1] + z * t / l], m = p(l / 2);
  for (const y of [.12, high - .05]) k.box(...m, l, .05, y, y + .045, colour, { rot });
  const n = Math.max(1, Math.round(l / post));
  for (let i = 0; i <= n; i++) k.box(...p(l * i / n), .07, .07, 0, high + .08, colour, { rot });
  if (k.lod) return;
  const gap = k.mobile ? step * 2 : step, c = Math.floor(l / gap);
  for (let i = 1; i < c; i++) k.box(...p(l * i / c), wide, wide, .1, high, colour, { rot });
}
function around(k, ring, gates = [], opt) {
  const r = tidy(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < .6) return;
    const cut = gates.map(g => {
      const t = ((g[0] - a[0]) * (b[0] - a[0]) + (g[1] - a[1]) * (b[1] - a[1])) / l, d = Math.abs((g[0] - a[0]) * (b[1] - a[1]) - (g[1] - a[1]) * (b[0] - a[0])) / l;
      return d < 2 && t > .5 && t < l - .5 ? t : null;
    }).find(t => t !== null);
    const p = t => [a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l];
    if (cut == null) return rail(k, a, b, opt);
    if (cut > 1.6) rail(k, a, p(cut - .8), opt);
    if (l - cut > 1.6) rail(k, p(cut + .8), b, opt);
  });
}
function bench(k, x, z, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), p = (u, v) => [x + c * u - s * v, z + s * u + c * v];
  for (const u of [-.75, .75]) k.box(...p(u, 0), .07, .5, 0, .44, iron, { rot });
  for (const v of [-.17, 0, .17]) k.box(...p(0, v), 1.8, .13, .44, .485, timber, { rot, finish: SURF.PAINT });
  for (const y of [.6, .78]) k.box(...p(0, .27), 1.8, .05, y, y + .12, timber, { rot, finish: SURF.PAINT });
  for (const u of [-.75, .75]) k.box(...p(u, .29), .06, .06, .4, .92, iron, { rot });
}
function crop(k, o, u, v, w, d, kind, r) {
  const p = (a, b) => o.at(u + a, v + b), leaf = LEAF[Math.floor(r() * LEAF.length)], hue = FRUIT[Math.floor(r() * FRUIT.length)];
  if (k.lod) { k.box(...p(0, 0), w * .8, d * .7, .28, .55 + r() * .3, leaf, { rot: Math.atan2(o.u[1], o.u[0]), finish: SURF.SHRUB }); return; }
  const lean = k.mobile ? 2 : 1, small = { seg: 6, rings: 2, finish: SURF.SHRUB };
  if (kind === 0) for (let i = 0; i < 6; i += lean) for (const j of [-1, 1]) k.dome(...p(-w * .4 + i * w * .16, j * d * .22), .2 + r() * .06, .26, .2 + r() * .1, leaf, small);
  else if (kind === 1) for (let i = 0; i < 5; i += lean) {
    const [x, z] = p(-w * .38 + i * w * .19, (r() - .5) * d * .3), h = 1 + r() * .5;
    k.cyl(x, z, .02, .02, .25, h + .2, timber, { seg: 4 });
    for (let j = 0; j < 3; j++) k.dome(x + (r() - .5) * .16, z + (r() - .5) * .16, .24 - j * .04, .3 + j * h * .3, .4, leaf, small);
    if (!k.mobile) for (let j = 0; j < 2; j++) { const a = r() * 6.28, y = .45 + r() * h * .7; k.box(x + Math.cos(a) * .22, z + Math.sin(a) * .22, .05 * 1.7, .05 * 1.7, y, y + .08, hue); }
  } else if (kind === 2) for (let i = 0; i < 2; i++) {
    const [x, z] = p((i - .5) * w * .5, 0);
    k.cyl(x, z, .42, .03, .26, 1.75, leaf, { seg: 7, finish: SURF.SHRUB });
    if (!k.mobile) for (let j = 0; j < 4; j++) { const a = r() * 6.28, t = r(); k.box(x + Math.cos(a) * .4 * (1 - t * .8), z + Math.sin(a) * .4 * (1 - t * .8), .06 * 1.7, .06 * 1.7, .4 + t * 1.1, .4 + t * 1.1 + .1, hue); }
  } else for (let i = 0; i < 7; i += lean) {
    const [x, z] = p((r() - .5) * w * .8, (r() - .5) * d * .7), h = .35 + r() * .45;
    k.dome(x, z, .17, .24, h, leaf, small);
    k.box(x, z, .09 * 1.7, .09 * 1.7, .24 + h * .9, .24 + h * .9 + .1, hue);
  }
}
function plots(k, ring, seed, { path = 1.5, bed = [3.7, 2], gap = .85 } = {}) {
  const o = obb(ring), r = rng(seed), safe = inset(ring, 1), rot = Math.atan2(o.u[1], o.u[0]);
  k.cap(inset(ring, .3), .035, '#9c8867', SURF.NONE);
  const nu = Math.floor((o.a * 2 + gap) / (bed[0] + gap)), nv = Math.floor((o.b * 2 - path) / 2 / (bed[1] + gap));
  for (let i = 0; i < nu; i++) for (const side of [-1, 1]) for (let j = 0; j < nv; j++) {
    const u = -o.a + (i + .5) * o.a * 2 / nu, v = side * (path / 2 + bed[1] / 2 + .15 + j * (bed[1] + gap)), w = bed[0] * (.86 + r() * .14), d = bed[1] * (.88 + r() * .12), kind = Math.floor(r() * 4), dice = r();
    const box = rect(...o.at(u, v), w, d, rot);
    if (!box.every(p => inside(p, safe)) || dice < .05) continue;
    k.prism(box, 0, .27, { wall: ['#8a6a48', '#77583c', '#9a7a55', '#6d6a63'][Math.floor(dice * 40) % 4], blank: true }, false);
    k.cap(inset(box, .05), .24, soil, SURF.NONE);
    crop(k, o, u, v, w, d, kind, r);
  }
}
function shed(k, x, z, rot, colour) {
  const r = rect(x, z, 3, 2.2, rot);
  k.prism(r, 0, 2.2, { wall: colour, finish: SURF.CLAPBOARD, blank: true }, false);
  k.pitched(r, 2.2, 3, '#4a4d50', { gable: colour, gableFinish: SURF.CLAPBOARD, eaves: .2 });
  const c = Math.cos(rot), s = Math.sin(rot);
  k.box(x - s * 1.12, z + c * 1.12, .95, .06, 0, 1.95, '#efe9dc', { rot });
}
function court(k, ring, kind) {
  const o = obb(ring), rot = Math.atan2(o.u[1], o.u[0]), line = (u, v, w, d) => k.box(...o.at(u, v), w, d, .05, .062, '#eeece4', { rot });
  const tennis = kind === 'tennis', L = tennis ? 23.77 : Math.min(26, o.a * 2 - 2), W = tennis ? 10.97 : Math.min(14, o.b * 2 - 1.6), a = L / 2, b = W / 2, t = .07;
  k.prism(rect(...o.c, o.a * 2, o.b * 2, rot), 0, YARD + .02, { wall: '#6d7772', blank: true }, tennis ? '#4f7a5c' : '#5d6f74');
  k.cap(rect(...o.c, L, W, rot), .048, tennis ? '#3f6d92' : '#a3543c');
  for (const s of [-1, 1]) { line(0, s * b, L, t); line(s * a, 0, t, W); }
  if (tennis) {
    for (const s of [-1, 1]) { line(0, s * 4.115, L, t); line(s * 6.4, 0, t, 8.23); k.cyl(...o.at(0, s * 5.9), .06, .06, 0, 1.12, iron, { seg: 8 }); }
    line(0, 0, 12.8, t);
    k.box(...o.c, .05, 11.8, .1, .92, '#59615f', { rot }); k.box(...o.c, .05, 11.8, .9, .98, '#f1efe8', { rot });
  } else {
    line(0, 0, t, W);
    const round = (u, v, r0, a0, a1, n = 20) => { for (let i = 0; i < n; i++) { const p = q => { const w = a0 + (a1 - a0) * q / n; return o.at(u + Math.cos(w) * r0, v + Math.sin(w) * r0); }, e = p(i), f = p(i + 1); k.box((e[0] + f[0]) / 2, (e[1] + f[1]) / 2, Math.hypot(f[0] - e[0], f[1] - e[1]) + .03, t, .05, .062, '#eeece4', { rot: Math.atan2(f[1] - e[1], f[0] - e[0]) }); } };
    round(0, 0, 1.8, 0, Math.PI * 2);
    for (const s of [-1, 1]) {
      k.cap(rect(...o.at(s * (a - 2.9), 0), 5.8, 4.9, rot), .052, '#3f5f7c');
      line(s * (a - 5.8), 0, t, 4.9); for (const q of [-1, 1]) line(s * (a - 2.9), q * 2.45, 5.8, t);
      round(s * (a - 5.8), 0, 1.8, s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI / 2, 10);
      k.cyl(...o.at(s * (a + .5), 0), .09, .07, 0, 3.5, grey, { seg: 8 });
      k.box(...o.at(s * (a - .2), 0), 1.5, .08, 3.3, 3.42, grey, { rot });
      k.box(...o.at(s * (a - 1), 0), .05, 1.8, 2.9, 3.95, '#eceae4', { rot });
      const hoop = o.at(s * (a - 1.3), 0);
      circle(...hoop, .23, 10).forEach((p, i, q) => { const w = q[(i + 1) % 10]; k.box((p[0] + w[0]) / 2, (p[1] + w[1]) / 2, .16, .05, 3.03, 3.06, '#d4581f', { rot: Math.atan2(w[1] - p[1], w[0] - p[0]) }); });
    }
  }
  const edge = rect(...o.c, o.a * 2, o.b * 2, rot);
  around(k, edge, [o.at(o.a * .6, o.b)], { high: tennis ? 3.1 : 2.4, step: .3, post: 3, colour: '#2f3b38', wide: .046 });
}
function playground(k, ring, seed) {
  const o = obb(ring), rot = Math.atan2(o.u[1], o.u[0]), r = rng(seed);
  k.cap(ring, .04, '#7c5a49');
  k.cap(inset(ring, 2.2), .048, '#4d7a86');
  const [u, v] = [-o.a * .32, 0], big = o.a > 11;
  for (const i of [-1, 1]) for (const j of [-1, 1]) k.cyl(...o.at(u + i * 1.1, v + j * 1.1), .07, .07, 0, 3.1, '#2f5f9a', { seg: 8 });
  k.prism(rect(...o.at(u, v), 2.4, 2.4, rot), 1.35, 1.47, { wall: '#c33b2d', blank: true }, '#6c7072');
  k.pitched(rect(...o.at(u, v), 2.9, 2.9, rot), 3, 4.05, '#d9a531', { hip: 1, finish: SURF.PAINT, eaves: 0 });
  for (const j of [-1, 1]) k.box(...o.at(u, v + j * 1.15), 2.3, .05, 1.5, 2.2, '#d9a531', { rot });
  const p = (a, b, y) => { const [x, z] = o.at(a, b); return [x, y, z]; }, up = [0, 1, 0];
  k.poly([p(u + 1.2, v - .32, 1.45), p(u + 1.2, v + .32, 1.45), p(u + 3.9, v + .32, .22), p(u + 3.9, v - .32, .22)], '#d8452f', 0, up);
  for (const s of [-1, 1]) k.poly([p(u + 1.2, v + s * .32, 1.45), p(u + 1.2, v + s * .32, 1.7), p(u + 3.9, v + s * .32, .45), p(u + 3.9, v + s * .32, .2)], '#b93826', 0, [o.v[0] * s, 0, o.v[1] * s]);
  for (let i = 0; i < 6; i++) k.box(...o.at(u - 1.3 - i * .12, v), .1, .7, 1.3 - i * .24, 1.36 - i * .24, grey, { rot });
  if (big) {
    const w = o.a * .4;
    for (const s of [-1, 1]) for (const j of [-1, 1]) { const a = p(w + s * 2.4, j * .9, 0), b = p(w + s * 2.4, 0, 2.5); k.poly([a, [a[0] + .09, a[1], a[2]], [b[0] + .09, b[1], b[2]], b], '#2f5f9a', 0, [0, 0, j]); k.poly([a, [a[0], a[1], a[2] + .09], [b[0], b[1], b[2] + .09], b], '#2f5f9a', 0, [s, 0, 0]); }
    k.box(...o.at(w, 0), 4.9, .09, 2.45, 2.55, '#2f5f9a', { rot });
    for (const s of [-1.3, 0, 1.3]) { for (const j of [-.2, .2]) k.box(...o.at(w + s + j, 0), .045, .045, .55, 2.45, grey, { rot }); k.box(...o.at(w + s, 0), .46, .2, .5, .55, '#1f2224', { rot }); }
  }
  for (let i = 0; i < 2; i++) { const c = o.at(o.a * (.05 + i * .16), o.b * .45); k.cyl(...c, .1, .1, 0, .4, grey, { seg: 8 }); k.dome(...c, .36, .38, .4, ['#e0a52f', '#3f8f5b'][i], { rz: .22, seg: 10, rings: 4 }); }
  around(k, ring, [centre(ring.slice(0, 2))], { high: 1.05, step: .2 });
}

const spot = (name, points, build, { trees = [], height = .1, fence = null } = {}) => {
  const ring = points.map(at);
  return { name, home: H, outline: [ring], bare: true, open: true, height, error: [.12, .3, 1.6], trees: trees.map(at), build: k => build(k, ring), ...(fence ? { walls: fence.map(l => l.map(at)) } : {}) };
};
const WORCESTER = [[-1156.2, 1672.3], [-1177.8, 1642.9], [-1184.7, 1647.9], [-1207.8, 1615.7], [-1181.2, 1597.1], [-1136.6, 1659.2]];
const upper = [[-1184.7, 1647.9], [-1207.8, 1615.7], [-1181.2, 1597.1], [-1158.7, 1628.4]];
const lower = [[-1156.2, 1672.3], [-1177.8, 1642.9], [-1158.7, 1628.4], [-1136.6, 1659.2]];
const seats = list => (k => { if (k.lod < 2) for (const [e, s, deg] of list) bench(k, ...at([e, s]), deg * Math.PI / 180); });

export const southEndParks = [
  spot('Worcester Street Garden', upper, (k, r) => {
    plots(k, r, 11);
    if (k.lod > 1) return;
    around(k, inset(WORCESTER.map(at), .15), [at([-1160, 1626]), at([-1196, 1631])], { high: 1.3, step: .13 });
    shed(k, ...at([-1186, 1604.5]), -.62, '#6f8b7a');
    seats([[-1162, 1634, 55], [-1179, 1638, 235]])(k);
  }),
  spot('Worcester Street Garden south', lower, (k, r) => plots(k, r, 23)),
  spot('Worcester Street Playground', [[-1170.7, 1589], [-1157.7, 1578.6], [-1151.3, 1586.6], [-1164.3, 1596.9]], (k, r) => { if (k.lod < 2) playground(k, inset(r, .6), 3); }),
  spot('Titus Sparrow Tennis', [[-1262.5, 1331.4], [-1246.4, 1313.9], [-1238.4, 1321.1], [-1254.6, 1338.7]], (k, r) => court(k, r, 'tennis')),
  spot('Titus Sparrow Basketball', [[-1235.1, 1303], [-1212.2, 1289.6], [-1202.9, 1304.6], [-1226, 1318.2]], (k, r) => court(k, r, 'ball')),
  spot('Titus Sparrow Playground', [[-1165.3, 1322.8], [-1134.1, 1322.9], [-1133.1, 1330.6], [-1148.9, 1348.7], [-1163.6, 1350.6]], (k, r) => { if (k.lod < 2) playground(k, r, 7); }),
  spot('Titus Sparrow Lawn', [[-1190.1, 1315], [-1189.9, 1315], [-1189.9, 1315.2], [-1190.1, 1315.2]], seats([[-1192, 1301, -40], [-1172, 1318, 90], [-1183, 1322, 140]]), {
    trees: [[-1194, 1268], [-1183, 1277], [-1171, 1287], [-1160, 1297], [-1148, 1307], [-1136, 1316], [-1207, 1281], [-1190, 1332], [-1176, 1345], [-1169, 1356], [-1196, 1297], [-1181, 1311], [-1232, 1322], [-1266, 1322]] }),
  spot('Corridor Allotments', [[-1450.8, 1666], [-1486.9, 1706], [-1489.3, 1704], [-1512, 1729.4], [-1506.5, 1735], [-1448.5, 1669.3]], (k, r) => { if (k.lod < 2) around(k, r, [at([-1470, 1687])], { high: 1.2 }); plots(k, r, 31, { path: 1, bed: [3, 1.3], gap: .7 }); }),
  ...[[[-1549.7, 1740], [-1541.4, 1747.5], [-1557.3, 1764.9], [-1565.6, 1757.3]], [[-1538.8, 1749.8], [-1530.5, 1757.3], [-1546.4, 1774.7], [-1554.7, 1767.1]], [[-1528, 1759.6], [-1519.7, 1767.1], [-1535.6, 1784.5], [-1544, 1777]]]
    .map((r, i) => spot('Carter Tennis ' + (i + 1), r, (k, q) => court(k, q, 'tennis'))),
  spot('Harriet Tubman Square', [[-1026.1, 1318], [-1025.9, 1318], [-1025.9, 1318.2], [-1026.1, 1318.2]], seats([[-1022, 1313, 45], [-1031, 1322, 225]]), {
    trees: [[-1019.5, 1312.5], [-1014.5, 1318.2], [-1027, 1323.6], [-1037.5, 1326.8]] }),
];
