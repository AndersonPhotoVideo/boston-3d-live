import { SURF, beam } from './kit.js';
import { convert } from './maps.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { pierced, hole } from './works-kit.js';
import { steel } from './main-kendall-north.js';
import { plan, closed, slope, eaves, course, surround, splay, downspout, write, bollard, cleat, quay, rail, bench, seat, block, post, lay } from './museum-dam-parts.js';

const P = plan([-497.4, 168.4], [.8229, .5682]), LONG = 42.77, DEEP = 13.7, EAVE = 5.05, PITCH = .4, HALF = 7.1, RIDGE = EAVE + HALF * PITCH, SOFFIT = EAVE - .18;
const MAPPED = [[-510.6, 189.9], [-504.2, 180.5], [-505.2, 179.7], [-497.4, 168.4], [-462.2, 192.7], [-462.9, 193.8], [-460.6, 195.4], [-464.8, 201.5], [-466.6, 200.3], [-473.5, 210.3], [-474.7, 209.5], [-477, 212.7]];
const BRICK = '#9d7f65', LIME = '#c3bbaa', GRANITE = '#b0aca2', BROWN = '#4b372b', SASH = '#3f2e25', SLATE = '#5b5e63', BUFF = '#b9a487', GREEN = '#39564a', COPPER = '#74a48f', GALV = '#9ba1a3', NAVY = '#1d2d52', GOLD = '#c9a458';
const look = { wall: BRICK, finish: SURF.BRICK, trim: SASH, glass: '#39464d', refl: .4, deep: .2 };
const sash = (t, w, y, h, more = {}) => hole(t, w, y, h, { rows: 2, ...more });

const ROAD = [
  sash(1.75, .5, 3.1, 1.1), hole(1.75, .6, .95, .68, { bars: [3, 3] }), hole(4.2, 1.9, 0, 2.05, { kind: 'door', trim: '#6b4a32' }), hole(4.2, 1.9, 2.05, .27, { kind: 'panel', colour: BROWN, deep: .12 }), hole(4.2, 2.3, 3.12, 1.14, {}),
  sash(7.4, .95, 3.05, 1.22), hole(7.4, 1.15, .85, .82, { bars: [5, 3] }), sash(9.6, .62, 3.05, 1.22), hole(9.6, .7, .95, .68, { bars: [3, 3] }),
  ...[[12.9, 2], [15.6, 2], [18.5, 3], [21.9, 2], [24.5, 2], [27, 2], [29.4, 2], [31.7, 2], [33.9, 2], [36.1, 2]].map(([t, n]) => sash(t, n * .72, 3.02, 1.24, { cols: n })),
  sash(40.4, .8, 3.05, 1.22),
];
const SKY = '#506982', ROWS = { map: ([u, v]) => [u, v * 1.05] };
const twin = (t, y, h = 1.15, w = .8) => sash(t, w, y, h);

function roofs(k) {
  const Y = (u, v, y) => P.at(u, v, y), r = RIDGE, e = EAVE, s = k.lod ? .98 : 1;
  const A = Y(4.5, 6.2, r), B = Y(43.7 - HALF, 6.2, r), ne = Y(43.7, -.9, e), nw = Y(4.5, -.9, e), se = Y(43.7, 13.3, e), sw = Y(4.5, 13.3, e);
  slope(k, [ne, nw, A, B], SLATE, SURF.SLATE, s); slope(k, [sw, se, B, A], SLATE, SURF.SLATE, .93); slope(k, [se, ne, B], SLATE, SURF.SLATE, 1.1);
  const high = 5.85, lift = high + 5.2 * .46, a = [Y(-.7, 3.9, high), Y(13.9, 3.9, high), Y(13.9, 14.3, high), Y(-.7, 14.3, high)], C = Y(4.5, 9.1, lift), D = Y(8.7, 9.1, lift);
  slope(k, [a[1], a[0], C, D], SLATE, SURF.SLATE, .99); slope(k, [a[2], a[1], D], SLATE, SURF.SLATE, 1.1); slope(k, [a[3], a[2], D, C], SLATE, SURF.SLATE, .94); slope(k, [a[0], a[3], C], SLATE, SURF.SLATE, .97);
  const b = [Y(43, .4, e), Y(46.5, .4, e), Y(46.5, 9.6, e), Y(43, 9.6, e)], E = Y(41.9, 5, e + 4.6 * PITCH), F = Y(39.1, 5, e + 4.6 * PITCH);
  slope(k, [b[1], b[0], F, E], SLATE); slope(k, [b[2], b[1], E], SLATE, SURF.SLATE, 1.1); slope(k, [b[3], b[2], E, F], SLATE, SURF.SLATE, .94);
  const back = n => f => f.n[0] * P.V[0] * n + f.n[1] * P.V[1] * n > .7, brackets = { gutter: BROWN, soffit: '#5d4a3b', tail: '#3d2c22', every: 1.22, w: .15, h: .24, lip: .1 };
  eaves(k, P.ring([[4.6, -.9], [43.7, -.9], [43.7, 13.3], [4.6, 13.3]]), .9, e, { ...brackets, skip: f => back(1)(f) || f.n[0] * P.U[0] + f.n[1] * P.U[1] < -.7 });
  eaves(k, P.ring([[42, .4], [46.5, .4], [46.5, 9.6], [42, 9.6]]), .9, e, { ...brackets, skip: f => f.n[0] * P.U[0] + f.n[1] * P.U[1] < -.7 });
  eaves(k, P.ring([[-.7, 3.9], [13.9, 3.9], [13.9, 14.3], [-.7, 14.3]]), .6, high, { ...brackets, lip: .08 });
  const shed = [Y(.9, 13.3, 4.95), Y(43.9, 13.3, 4.95), Y(43.9, 25.9, 3.72), Y(.9, 25.9, 3.72)];
  slope(k, [shed[3], shed[2], shed[1], shed[0]], '#d9dad6', SURF.MEMBRANE);
  if (k.lod > 1) return;
  for (const [p, q] of [[shed[3], shed[2]], [shed[2], shed[1]], [shed[0], shed[3]]]) beam(k, [p[0], p[1] - .12, p[2]], [q[0], q[1] - .12, q[2]], .28, GREEN, { finish: SURF.PAINT, ends: true });
  for (const [p, q] of [[A, B], [B, ne], [B, se], [C, D], [D, a[1]], [D, a[2]], [C, a[0]], [C, a[3]], [E, b[1]], [E, b[2]], [E, F]]) beam(k, p, q, .15, '#74777a', { finish: SURF.IRON });
  if (k.lod) return;
  const lid = v => 5.02 - (v - 13.3) * .0976;
  for (let i = 0; i < 9; i++) {
    const u = 15 + i * 2.8, q = [[u, 13.55], [u + 2.6, 13.55], [u + 2.6, 15], [u, 15]];
    slope(k, [Y(...q[3], lid(15) + .1), Y(...q[2], lid(15) + .1), Y(...q[1], lid(13.55) + .42), Y(...q[0], lid(13.55) + .42)], SKY, SURF.WINDOW);
    for (const e of [0, 1.3, 2.6]) beam(k, Y(u + e, 13.55, lid(13.55) + .44), Y(u + e, 15, lid(15) + .12), .07, '#aeb3b3', { finish: SURF.PAINT });
  }
  k.box(...P.p(24.5, 6.4), 1.1, .8, 7.4, 9.1, BRICK, { rot: P.rot, finish: SURF.BRICK }); post(k, P.p(24.5, 6.4), 1.3, 1, 9.1, 9.25, LIME, { rot: P.rot, finish: SURF.LIMESTONE });
  for (const [u, v, w, h] of [[7, 18, 1.6, 1.1], [10.5, 17.2, 1.1, .8], [19, 20, 1.3, .9], [30, 19, 1.5, 1], [36.5, 21, .9, .7]]) k.box(...P.p(u, v), w, w * .8, lid(v) - .2, lid(v) + h, '#a3a8a7', { rot: P.rot, finish: SURF.PAINT });
  for (const [u, v] of [[14, 4], [31, 3.2], [33.5, 9]]) k.cyl(...P.p(u, v), .07, .07, 6, e + (v < 6.2 ? v + .9 : 13.3 - v) * PITCH + .55, '#4a4037', { seg: 7, finish: SURF.IRON });
}

function oriel(k, f) {
  const c = f.L / 2, w = 1.32, d = .55, y0 = 9.25, y1 = 11.75;
  if (k.lod > 1) return slab(k, f, c - w, c + w, y0, y1, 0, d * .7, COPPER, { finish: SURF.COPPER });
  const at = [[c - w, 0], [c - w + .34, d], [c + w - .34, d], [c + w, 0]], parts = at.slice(1).map((q, i) => frame(f.p(...at[i]), f.p(...q)));
  parts.forEach((g, i) => pierced(k, g, [hole(g.L / 2, i === 1 ? 1.66 : g.L - .2, y0 + .62, 1.5, { cols: i === 1 ? 2 : 1, trim: '#5f8f7b', deep: .07 })], { ...look, wall: COPPER, finish: SURF.COPPER, trim: '#5f8f7b', glass: '#5a5e58', y0, y1, deep: .07 }));
  const ring = (o, e) => [f.p(c - w - e, 0), f.p(c - w + .34 - e, d + o), f.p(c + w - .34 + e, d + o), f.p(c + w + e, 0)];
  for (const [a, b, o] of [[y0 - .06, y0 + .06, .1], [y0 + .5, y0 + .58, .06], [y1 - .2, y1 - .06, .07], [y1 - .06, y1 + .06, .14]]) {
    const r = ring(o, o * .7);
    for (let i = 0; i < 3; i++) { const g = frame(r[i], r[i + 1]); slab(k, g, 0, g.L, a, b, -.04, 0, COPPER, { finish: SURF.COPPER, top: false, bottom: false, left: false, right: false }); }
    k.cap(r, b, COPPER, SURF.COPPER); k.cap(r, a, COPPER, SURF.COPPER, true);
  }
  if (!k.lod) for (const t of [c - .72, c + .72]) slab(k, f, t - .09, t + .09, y0 - .5, y0 - .06, 0, .42, COPPER, { finish: SURF.COPPER, lo: .8 });
}

function tower(k) {
  const S = 4.7, TOP = 12.4, sides = [P.face([S, 0], [0, 0]), P.face([0, 0], [0, S]), P.face([0, S], [S, S]), P.face([S, S], [S, 0])];
  sides.forEach((f, i) => {
    const slit = hole(f.L / 2, .42, 7.3, 1.05, {}), low = i === 0 ? [sash(2.37, .8, 3.05, 1.22)] : i === 1 ? [twin(1.5, 3.7), twin(3.3, 3.7)] : [], y0 = i === 1 ? 2.9 : i ? 4.6 : 0;
    pierced(k, f, k.lod > 1 ? [] : [...low, slit], { ...look, y0, y1: TOP - .18 });
    if (i === 1) { lay(k, () => pierced(k, f, k.lod > 1 ? [] : [hole(1.5, .7, 1.1, 1.05), hole(3.3, .7, 1.1, 1.05)], { ...look, wall: LIME, finish: SURF.LIMESTONE, y1: 2.9 }), ROWS); course(k, f, [], 2.82, 3, .09, LIME, { wrap: [1, 0] }); }
    if (i === 0) { course(k, f, [], 0, .6, .07, GRANITE, { finish: SURF.GRANITE, wrap: [0, 1] }); course(k, f, [], 2.75, 2.98, .08, LIME, { wrap: [0, 1] }); course(k, f, [], 4.35, 4.68, .05, LIME, { wrap: [0, 1] }); }
    oriel(k, f);
    if (k.lod > 1) return;
    course(k, f, [hole(f.L / 2, 2.5, 8.9, 3, {})], 8.95, 9.35, .08, LIME); course(k, f, [hole(f.L / 2, 2.5, 8.9, 3, {})], 11.7, 11.95, .05, LIME);
    if (k.lod) return;
    splay(k, f, f.L / 2, 8.35, .42, LIME); block(k, f, f.L / 2 - .32, f.L / 2 + .32, 7.18, 7.3, 0, .07, LIME, { finish: SURF.LIMESTONE });
    for (const t of [0, f.L - .55]) for (const y of [9.75, 10.35, 10.95]) block(k, f, t, t + .55, y, y + .3, 0, .035, LIME, { finish: SURF.LIMESTONE });
  });
  const ring = P.ring([[-.8, -.8], [S + .8, -.8], [S + .8, S + .8], [-.8, S + .8]]), e = ring.map(p => [p[0], TOP, p[1]]), top = P.at(S / 2, S / 2, 13.75);
  e.forEach((p, i) => slope(k, [p, e[(i + 1) % 4], top], SLATE, SURF.SLATE, [1, 1.08, .95, .98][i]));
  eaves(k, ring, .8, TOP, { gutter: BROWN, soffit: '#5d4a3b', tail: '#3d2c22', every: .8, w: .13, h: .24, lip: .1 });
  if (k.lod > 1) return;
  e.forEach(p => beam(k, p, top, .13, '#74777a', { finish: SURF.IRON }));
  const c = P.p(S / 2, S / 2); k.cyl(...c, .05, .02, 13.6, 14.95, '#3e4645', { seg: 6, finish: SURF.IRON }); if (!k.lod) k.dome(...c, .16, 13.72, .2, COPPER, { seg: 8, rings: 3, finish: SURF.COPPER });
}

function sign(k) {
  if (k.lod > 1) return;
  const u = 42.3, y0 = 3, h = 1.5, w = 1.3;
  for (const [a, b] of [[[u + .05, -.12], [u + .05, -.12 - w]], [[u - .05, -.12 - w], [u - .05, -.12]]]) {
    const f = P.face(a, b), c = f.L / 2;
    slab(k, f, 0, f.L, y0, y0 + h, -.05, 0, NAVY, { finish: SURF.PAINT });
    if (k.lod) { slab(k, f, .15, f.L - .15, y0 + .3, y0 + .42, 0, .004, GOLD, { finish: SURF.PAINT }); continue; }
    for (const [t0, t1, p, q] of [[0, f.L, y0, y0 + .045], [0, f.L, y0 + h - .045, y0 + h], [0, .045, y0, y0 + h], [f.L - .045, f.L, y0, y0 + h]]) slab(k, f, t0, t1, p, q, 0, .02, '#15171b', { finish: SURF.IRON });
    const disc = (r, o, colour) => { const n = k.mobile ? 14 : 24, m = y0 + .8, P0 = Array.from({ length: n }, (_, i) => f.at(c + Math.cos(i * 2 * Math.PI / n) * r, o, m + Math.sin(i * 2 * Math.PI / n) * r)); k.poly(P0, colour, SURF.PAINT, [f.n[0], 0, f.n[1]]); };
    disc(.235, .006, GOLD); disc(.205, .009, '#e5dfcc'); disc(.16, .012, '#2b4a86');
    k.poly([f.at(c - .085, .015, y0 + .88), f.at(c - .085, .015, y0 + .78), f.at(c, .015, y0 + .69), f.at(c + .085, .015, y0 + .78), f.at(c + .085, .015, y0 + .88)], GOLD, SURF.PAINT, [f.n[0], 0, f.n[1]]);
    write(k, f, 'baskerville', 'MASSACHUSETTS', c, y0 + .8, .105, .01, GOLD, { arc: .4, track: .004 });
    write(k, f, 'baskerville', 'STATE POLICE', c, y0 + .27, .125, .01, GOLD, { max: 1.14, track: .012 }); write(k, f, 'baskerville', 'BOSTON', c, y0 + .1, .105, .01, GOLD, { track: .012 });
  }
  for (const y of [y0 + .12, y0 + h - .12]) beam(k, P.at(u, .05, y), P.at(u, -.2, y), .07, '#2a2c2e', { finish: SURF.IRON });
}

function walls(k) {
  const near = k.lod < 2, none = l => near ? l : [];
  const road = P.face([LONG, 0], [0, 0]), T = LONG - 4.7;
  pierced(k, road, none(ROAD.filter(o => o.b < T)), { ...look, t1: T, y1: SOFFIT });
  if (near) {
    const open = ROAD.slice(0, 9), B = 11.1;
    course(k, road, ROAD.slice(0, 3), 0, .6, .08, GRANITE, { finish: SURF.GRANITE, t1: T, wrap: [1, 0] });
    course(k, road, [], 2.75, 2.98, .08, LIME, { t0: B, t1: T, wrap: [1, 0] }); course(k, road, [], 4.35, 4.68, .05, LIME, { t1: T, wrap: [1, 0] });
    surround(k, road, 4.2, 1.9, 2.32, GRANITE, { jamb: .36, lintel: .32, out: .12 });
    block(k, road, 2.7, 5.7, 2.64, 2.78, 0, .3, LIME, { finish: SURF.LIMESTONE }); block(k, road, 2.58, 5.82, 2.78, 2.92, 0, .42, LIME, { finish: SURF.LIMESTONE });
    for (const t of [18.5 + 1.45, 34.95]) { downspout(k, road, t, EAVE, .9, BROWN); }
    if (!k.lod) {
      slab(k, road, B - .35, B + .05, .6, 4.35, 0, .09, BRICK, { finish: SURF.BRICK });
      for (const o of open.filter(o => o.c > 3)) block(k, road, o.a - .1, o.b + .1, o.c - .13, o.c, 0, .08, LIME, { finish: SURF.LIMESTONE });
      for (const o of open.filter(o => o.c > .5 && o.c < 1)) splay(k, road, (o.a + o.b) / 2, o.d, o.b - o.a, LIME);
      for (const t of [3.05, 5.35]) block(k, road, t - .12, t + .12, 2.3, 2.64, .1, .28, LIME, { finish: SURF.LIMESTONE });
      for (const t of [3.72, 4.68]) k.poly(Array.from({ length: 14 }, (_, i) => road.at(t + Math.cos(i * Math.PI / 7) * .17, -.1, 1.35 + Math.sin(i * Math.PI / 7) * .17)), '#dfe4ea', SURF.PAINT, [road.n[0], 0, road.n[1]]);
      for (const t of [18.5, 29.4, 33.9]) slab(k, road, t - .32, t + .32, 3.06, 3.44, -.1, .3, '#c9c7bf', { finish: SURF.PAINT });
    }
    rail(k, road, 2.3, 6.2, { o: 1.35, colour: GALV, every: 1.9, gap: .15 });
    const end = P.face([LONG - 6.2, 0], [LONG - 6.2, -1.35]); rail(k, end, .05, 1.35, { o: 0, colour: GALV, every: 1.3, gap: .15 });
  }
  const chan = P.face([0, 4.7], [0, DEEP]), low = [1.6, 4.3, 7.2].map(t => hole(t, .8, 1.1, 1.05)), up = [1.6, 4.3, 7.2].map(t => twin(t, 3.7));
  lay(k, () => pierced(k, chan, none(low), { ...look, wall: LIME, finish: SURF.LIMESTONE, y1: 2.9 }), ROWS); pierced(k, chan, none(up), { ...look, y0: 2.9, y1: 5.67 });
  const rest = [
    [[0, DEEP], [13.3, DEEP], 0, 5.67, [], BRICK, SURF.BRICK], [[13.3, DEEP], [13.3, 4.5], 4.9, 5.67, [], BRICK, SURF.BRICK],
    [[1.3, 25.2], [42, 25.2], 0, 3.72, [hole(3.2, 1.1, 0, 2.1, { kind: 'steel', colour: GREEN }), ...[7.4, 10.9, 14.4, 17.9].map(t => sash(t, 1.3, 1.25, 1.35, { cols: 2 })), hole(22.6, 2.9, 0, 2.7, { kind: 'roller', colour: '#6f7f76' }), hole(26.6, 2.9, 0, 2.7, { kind: 'roller', colour: '#6f7f76' }), ...[31, 34.5, 38].map(t => sash(t, 1.3, 1.25, 1.35, { cols: 2 }))], BUFF, SURF.BRICK],
    [[43.47, DEEP], [43.47, 8.7], 0, SOFFIT, [sash(2.5, .95, 3.05, 1.22), hole(2.5, 1, .9, .75, { bars: [4, 3] })], BRICK, SURF.BRICK],
    [[43.47, 8.7], [45.6, 8.7], 0, SOFFIT, [], BRICK, SURF.BRICK],
    [[45.6, 8.7], [45.6, 1.3], 0, SOFFIT, [hole(1.6, 1, 0, 2.15, { kind: 'steel', colour: SASH }), sash(5.6, .95, 3.05, 1.22)], BRICK, SURF.BRICK],
    [[45.6, 1.3], [LONG, 1.3], 0, SOFFIT, [sash(1.4, .62, 3.05, 1.22), hole(1.4, .7, .95, .68, { bars: [3, 3] })], BRICK, SURF.BRICK],
    [[LONG, 1.3], [LONG, 0], 0, SOFFIT, [], BRICK, SURF.BRICK],
  ];
  for (const [a, b, y0, y1, list, wall, finish] of rest) {
    const f = P.face(a, b); pierced(k, f, none(list), { ...look, wall, finish, y0, y1 });
    if (!near || y0) continue;
    const front = wall === BRICK && a[0] > 20;
    course(k, f, list, 0, .6, .07, GRANITE, { finish: SURF.GRANITE, wrap: [front ? 1 : 0, 0] });
    if (front) { course(k, f, [], 4.35, 4.68, .05, LIME, { wrap: [1, 0] }); if (!k.lod) for (const o of list.filter(o => o.c > 3)) block(k, f, o.a - .1, o.b + .1, o.c - .13, o.c, 0, .08, LIME, { finish: SURF.LIMESTONE }); }
    if (front && !k.lod) for (const o of list.filter(o => o.c > .5 && o.c < 1)) splay(k, f, (o.a + o.b) / 2, o.d, o.b - o.a, LIME);
  }
  const gable = (u, a, b, y0, y1, list) => {
    const f = P.face(a, b), low = Math.min(y0, y1); pierced(k, f, none(list), { ...look, wall: BUFF, y1: low });
    quad(k, [f.at(0, 0, low), f.at(f.L, 0, low), y1 > y0 ? f.at(f.L, 0, y1) : f.at(0, 0, y0)], [tone(k, BUFF)], [f.n[0], 0, f.n[1]], SURF.BRICK);
    if (near) course(k, f, list, 0, .45, .06, GRANITE, { finish: SURF.GRANITE, wrap: [0, 0] });
  };
  gable(0, [1.3, DEEP], [1.3, 25.2], 4.8, 3.72, [sash(3, .9, 1.6, 1.3), hole(8.2, 1.05, 0, 2.15, { kind: 'steel', colour: '#5b4332' }), sash(5.6, .9, 1.6, 1.3)]);
  gable(0, [42, 25.2], [42, 20.9], 3.72, 4.12, []);
  gable(0, [43.47, 20.9], [43.47, DEEP], 4.12, 4.8, [hole(1.6, 1.05, 0, 2.15, { kind: 'steel', colour: GREEN }), sash(4.8, 1.3, 1.25, 1.35, { cols: 2 })]);
  pierced(k, P.face([42, 20.9], [43.47, 20.9]), [], { ...look, wall: BUFF, y1: 4.12 });
}

const zk = p => convert('eastcambridge', 'zakim', ...p), JOIN = zk([618.1, 261]), OUT = zk([646.71, 220.97]), LAWN = zk([549.1, 361.3]);
const upper = frame(OUT, JOIN), lower = frame(JOIN, LAWN), WHOLE = lower.L, SPLIT = 85, SEATS = [88, 99, 110.5], spot = (s, o) => s < WHOLE ? lower.p(WHOLE - s, -o) : upper.p(upper.L - (s - WHOLE), -o);
function bank(k) {
  const end = WHOLE - SPLIT;
  quay(k, OUT, JOIN, { seed: 21, mend: .05 }); quay(k, JOIN, lower.p(end), { seed: 22, mend: .1 });
  if (k.lod > 1) return;
  const clear = upper.L - 23.5;
  rail(k, upper, clear + 1, upper.L); rail(k, lower, 0, end);
  const turn = Math.atan2(lower.u[1], lower.u[0]);
  for (const s of [90.75, 107.25, 123.75, 140.25]) bollard(k, ...spot(s, .1), turn);
  for (const s of [96.2, 112.7, 129.2, 146, 154, 162]) cleat(k, ...spot(s, .05));
  for (const s of SEATS) bench(k, ...spot(s, 3.5), lower.n);
}

function police(k) { walls(k); roofs(k); tower(k); sign(k); bank(k); }

export const statePolice = {
  name: 'State Police barracks and lock tower', home: 'zakim', wide: true, ghost: true, error: [.15, .9, 3], height: 14.95,
  outline: [MAPPED], walls: SEATS.map(s => seat(spot(s, 3.5), lower.n)), build: steel(police),
};
