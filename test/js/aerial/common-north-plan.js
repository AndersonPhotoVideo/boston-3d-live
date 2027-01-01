import { FENCES, POSTS, ITEMS, TREES, BEDS, STRIPS, FRONTS } from './common-north-data.js';

export { FENCES, BEDS, STRIPS };
export const STREETS = ['beacon', 'park', 'arlington', 'charles'];
export const GATES = [
  ...POSTS, ['mall', -303.9, -80.7, .42, -.91, -306.1, -76.15], ['mall', -308.3, -71.6, .42, -.91, -306.1, -76.15],
  ['plain', 140.9, -224.06, .92, -.39, 146, -226], ['plain', 178.05, -238.84, .61, .79, 175, -242], ['mall', 260.9, -133.35, .62, .78, 264, -129],
];
export const SIZE = { rose: [.62, 2.1], plain: [.5, 1.85], low: [.42, 1.3], drive: [.5, 1.5], grand: [1.15, 3.1], main: [1.25, 3.5], cross: [.72, 2.05], state: [.5, 2.1], mall: [.9, 2.5] };
export const FOOT = { bench: [1.9, .7], seat: [1.9, .7], rack: [1.9, .7], bin: [.64, .64], mail: [.62, .6], gas: [.36, .36], stop: [.14, .14] };
export const items = ITEMS.map(([s, kind, x, z, rot, more]) => ({ street: STREETS[s], kind, x, z, rot, more }));
export const fronts = FRONTS.map(([s, a, b, L, first, storey, garden, tower, doors, cols, at], i) => ({ i, street: s ? 'arlington' : 'beacon', a, b, L, first, storey, garden, tower, doors, cols, at }));
export const areas = fronts.flatMap(f => {
  if (f.tower || f.garden >= 1 || f.street !== 'beacon' || f.at < 105 || f.at > 386) return [];
  const out = f.at < 210 ? .95 : .66, stops = [0, ...f.doors.flatMap(d => [d[0] - 1.12, d[0] + 1.12]), f.L], r = [];
  for (let i = 0; i < stops.length; i += 2) { const a = Math.max(0, stops[i]) + .12, b = Math.min(f.L, stops[i + 1]) - .12; if (b - a > 1) r.push({ f, a, b, out }); }
  return r;
});

const turned = (x, z, w, d, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [x + (a * c - b * s) / 2, z + (a * s + b * c) / 2]); };
const thick = (a, b, w) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return turned((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L, w, Math.atan2(b[1] - a[1], b[0] - a[0])); };
const pieces = (a, b, most = 24) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / most), at = i => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; return Array.from({ length: n }, (_, i) => thick(at(i), at(i + 1), .26)); };
const along = (f, t, o) => { const u = [(f.b[0] - f.a[0]) / f.L, (f.b[1] - f.a[1]) / f.L]; return [f.a[0] + u[0] * t - u[1] * o, f.a[1] + u[1] * t + u[0] * o]; };

export const TABLET = [262.2, -116.4, 1.02], MEMORIAL = [[-169.6, -122.35], [-161.2, -124.87]], RAMPS = [[[-252.6, 84.9], [-248.9, 83.3]], [[-236.9, 114.1], [-233.3, 112.7]]];
const random = seed => () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, R = random(4177);
export const commonNorth = {
  trees: TREES.map(([x, z, v, size]) => ({ x, z, v, size, up: 0, rot: R() * 6.28, tint: [.92 + R() * .16, .94 + R() * .14, .9 + R() * .14] })),
  solids: [
    ...FENCES.flatMap(([, , line]) => line.slice(1).flatMap((b, i) => pieces(line[i], b))),
    ...GATES.map(([kind, x, z, u, w]) => turned(x, z, SIZE[kind][0], SIZE[kind][0], Math.atan2(w, u))),
    ...items.filter(p => FOOT[p.kind]).map(p => turned(p.x, p.z, ...FOOT[p.kind], p.rot)),
    ...TREES.map(([x, z]) => turned(x, z, .5, .5, 0)),
    ...areas.map(({ f, a, b, out }) => [along(f, a, 0), along(f, b, 0), along(f, b, out), along(f, a, out)]),
    turned(...TABLET.slice(0, 2), 2.9, .9, TABLET[2]), thick(...MEMORIAL, .7), ...RAMPS.map(r => thick(...r, .5)),
  ],
};
