import { inside } from './kit.js';
import { TABLET } from './common-north-plan.js';

export const GRID = { at: [253, -120.1], u: [.7914, .6113], wide: 7.33, long: 10.95 };
export const toGrid = ([x, z]) => { const { at: [X, Z], u: [c, s] } = GRID; return [(x - X) * c + (z - Z) * s, (x - X) * s - (z - Z) * c]; };
export const fromGrid = ([a, b]) => { const { at: [X, Z], u: [c, s] } = GRID; return [X + a * c + b * s, Z + a * s - b * c]; };

const CORNERS = [
  [246, -93.2, 'lawn'], [244.8, -93.4, 'lawn', .5], [240.7, -92.7, 'lawn', 1.2], [236.1, -92, 'path'], [232.7, -91.7, 'lawn'], [229.5, -90.6, 'lawn', 1.4],
  [224.9, -94.9, 'path'], [224.5, -96.9, 'lawn'], [222, -99.6, 'lawn', 1.2], [219.4, -101.3, 'lawn', 1.2], [217.5, -104.2, 'lawn', 1.4], [217.6, -107.6, 'lawn', 1.4], [219, -109.9, 'lawn', .7],
  [221, -110.4, 'path'], [222.8, -112.8, 'lawn'], [223.2, -115.4, 'lawn', .9], [224.8, -117, 'lawn', .9], [227.5, -120.6, 'lawn'], [230.8, -125.6, 'lawn'],
  [234.4, -130.9, 'rim', .7], [237.2, -131, 'rim', 1.1], [239.4, -133.2, 'wall'], [243.1, -137.4, 'wall'], [245.5, -140.6, 'lawn'], [246, -142.8, 'lawn', .7], [248.6, -142.7, 'path'],
  [251, -144.5, 'lawn'], [259, -134.4, 'lawn'], [259.95, -134.4, 'join'], [261.72, -132.09, 'join'], [264, -133.89, 'join'], [264.2, -133.95, 'kerb'], [265.6, -132.17, 'kerb'],
  [266.59, -130.93, 'ramp'], [265.99, -129.21, 'ramp'], [266.91, -128.03, 'ramp'], [268.72, -128.2, 'kerb'], [269.52, -127.1, 'kerb'], [269.96, -126.22, 'kerb'], [270.2, -125.33, 'kerb'], [270.26, -124.45, 'kerb'], [270.14, -123.55, 'kerb'], [269.82, -122.64, 'kerb'], [269.32, -121.72, 'kerb'],
  [268.46, -120.57, 'ramp'], [266.67, -120.79, 'ramp'], [265.7, -119.64, 'ramp'], [266.24, -117.92, 'kerb'], [251.8, -100.8, 'kerb'],
];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const EDGE = CORNERS.flatMap((p, i) => {
  const n = CORNERS.length, a = CORNERS[(i - 1 + n) % n], b = CORNERS[(i + 1) % n], r = p[3];
  if (!r) return [[p[0], p[1], p[2]]];
  const s = mix(p, a, r / span(p, a)), e = mix(p, b, r / span(p, b));
  return [0, .25, .5, .75, 1].map(t => { const q = mix(mix(s, p, t), mix(p, e, t), t); return [...q, t < .5 ? a[2] : p[2]]; });
});
export const OUTLINE = EDGE.map(([x, z]) => [x, z]);

const TURN = -.8707;
export const KERBSIDE = TURN;
const ALONG = [Math.cos(TURN), Math.sin(TURN)], beside = (t, d) => [251.8 + ALONG[0] * t + ALONG[1] * d, -100.8 + ALONG[1] * t - ALONG[0] * d];
const clear = ([x, z]) => { const [X, Z, r] = TABLET, q = Math.cos(r), e = Math.sin(r), dx = x - X, dz = z - Z; return Math.abs(dx * q + dz * e) > 2.35 || Math.abs(dz * q - dx * e) > 1.1; };
export const racks = [[20.3, 0], [18.1, 0], [15.9, 2], [13.7, 1]].map(([t, n]) => [...beside(t, 1.15), n]).filter(clear);
export const boulders = [[...beside(12, 1), .62, .44, 3], [...beside(10.4, .95), .56, .52, 8]];
export const bollards = [[269.02, -127.32], [269.58, -126.3]];
export const lampPole = [268.77, -121.61], signalPole = [269.3, -122.3], signPole = [263.2, -132.6];
export const kiosk = [249, -127.4, -.653], food = [254.4, -112.8, -.92], goods = [238.75, -115.35, -.924], crate = [235.2, -112.95, -.924], notice = [239.2, -134.6, -.84];
export const heads = [1, -1].map(s => [lampPole[0] - Math.sin(TURN) * 2.4 * s, lampPole[1] + Math.cos(TURN) * 2.4 * s]);
export const globeLamps = [[232.6, -122.9], [241.8, -116.6], [247.2, -109.9], [256.2, -103.3]];
const VERGE = EDGE.flatMap(([x, z, kind], i) => { const q = EDGE[(i + 1) % EDGE.length]; return kind === 'kerb' || kind === 'ramp' ? [[x, z, q[0], q[1], kind === 'ramp' ? 1.5 : .55]] : []; });
export const mown = (x, z) => x > 210 && x < 272 && z > -146 && z < -88 && (inside([x, z], OUTLINE) || VERGE.some(([a, b, c, d, r]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))); return Math.hypot(x - a - u * t, z - b - v * t) < r; }));
const WALL = CORNERS.filter((p, i, l) => p[2] === 'wall' || l[i - 1]?.[2] === 'wall').map(p => [p[0], p[1]]);
export const wall = WALL;
export const hoops = WALL.slice(1).flatMap((b, i) => {
  const a = WALL[i], L = span(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = Math.floor(L / 1.3);
  return Array.from({ length: n }, (_, j) => { const t = (j + .5) * L / n; return [a[0] + u[0] * t - u[1] * 1.15, a[1] + u[1] * t + u[0] * 1.15, Math.atan2(u[0], -u[1])]; });
});
export const parked = [1, 4];
export const trail = [[265.7, -128.75], [259.7, -132.2], [250.55, -143.7]];

export const turned = (x, z, w, d, rot) => { const q = Math.cos(rot), r = Math.sin(rot); return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [x + (a * q - b * r) / 2, z + (a * r + b * q) / 2]); };
const round = ([x, z], r) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
const shift = ([x, z, r], side, w, d, along) => turned(x + Math.cos(r) * along - Math.sin(r) * side, z + Math.sin(r) * along + Math.cos(r) * side, w, d, r);
const thick = (a, b, w) => turned((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, span(a, b), w, Math.atan2(b[1] - a[1], b[0] - a[0]));
const YOUNG = [[222.6, -132.6, 1, .5, 2.2], [221.4, -121.8, 1, .42, 4.9]];
export const parkCorner = {
  trees: YOUNG.map(([x, z, v, size, rot]) => ({ x, z, v, size, up: 0, rot, tint: [1, 1.04, .96] })),
  solids: [
    ...racks.map(([x, z, n]) => shift([x, z, TURN], n === 1 ? .17 : 0, n ? 1.76 : 1.06, n ? .5 + .34 * (n - 1) : .14, n === 1 ? .1 : 0)), ...boulders.map(([x, z, r]) => turned(x, z, r * 2.2, r * 1.6, TURN)), ...bollards.map(p => round(p, .17)),
    turned(...lampPole, .46, .46, TURN), round(signalPole, .27), round(signPole, .09), round(notice, .05),
    turned(...kiosk.slice(0, 2), 1.62, 1.62, kiosk[2]), shift(food, 0, 3.98, 1, -.05), shift(goods, 0, 2.38, 1.16, .27), turned(...crate.slice(0, 2), .66, .5, crate[2]), shift(crate, .04, .62, .5, 1.1),
    ...WALL.slice(1).map((b, i) => thick(WALL[i], b, .36)), ...hoops.map(([x, z, r], i) => parked.includes(i) ? shift([x, z, r], .12, 1.76, .58, 0) : turned(x, z, .74, .1, r)),
    ...YOUNG.map(([x, z]) => turned(x, z, .3, .3, 0)),
  ],
};
