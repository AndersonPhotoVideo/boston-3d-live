import { SURF, beam } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { pierced, hole } from './works-kit.js';
import { steel } from './main-kendall-north.js';
import { globes } from './park-parts.js';
import { plan, closed, slope, eaves, course, quoin, surround, downspout, write, bollard, cleat, quay, turnQuay, rail, bench, seat, apron } from './museum-dam-parts.js';

const H = plan([588.7, 306], [.82713, .562]), EAVES = 4.45, RISE = 2.6, SOFFIT = EAVES - .18;
const u0 = .9, u1 = 24.2, un = 13.3, v0 = 1.9, v1 = 12.8, v2 = 19.3;
const ROOF = [[0, 1], [25.1, 1], [25.1, 20.2], [12.4, 20.2], [12.4, 13.7], [0, 13.7]];
const WALLS = [[u0, v0], [u1, v0], [u1, v2], [un, v2], [un, v1], [u0, v1]];
const MAPPED = [[580.2, 318.6], [588.7, 306], [609.7, 320.1], [597.7, 337.7], [588.8, 331.7], [592.2, 326.6]];
const BRICK = '#a78c6c', QUOIN = '#9c8162', STONE = '#b9b3a6', BELT = '#b8a98e', GREEN = '#47685c', PALE = '#8db3a2', SLATE = '#5b5d61', SASH = '#37513f';
const look = { wall: BRICK, finish: SURF.BRICK, trim: SASH, glass: '#3d4a4d', refl: .36, deep: .2 };

const three = (t, y = 2.7) => [hole(t - 1, .44, y, .98, { kind: 'louvre', colour: '#33443a' }), hole(t, 1.08, y, .98, { cols: 2 }), hole(t + 1, .44, y, .98, { kind: 'louvre', colour: '#33443a' })];
const leaf = (t, w, h, more = {}) => hole(t, w, 0, h, { kind: 'steel', colour: '#34493d', deep: .32, ...more });
const SIDES = [
  { a: [u1, v0], b: [u0, v0], holes: [...three(u1 - 3.9), ...three(u1 - 8.2), leaf(u1 - 12.5, 1.5, 2.15), ...three(u1 - 16.8), ...three(u1 - 21.1)], frames: [[u1 - 12.5, 1.5, 2.15]], ends: [1, 1], spouts: [u1 - u0 - .45, .45] },
  { a: [u0, v0], b: [u0, v1], holes: [leaf(2.35, .95, 2.05), hole(2.35, .72, 2.78, .9, {}), hole(4.95, .5, 1.3, .62, {}), ...three(6.75), leaf(7.75, 2.3, 1.66, { kind: 'roller', colour: '#4a4a44', deep: .5 })], frames: [[2.35, .95, 2.05], [7.75, 2.3, 1.66]], ends: [1, 1], spouts: [v1 - v0 - .45] },
  { a: [u0, v1], b: [un, v1], holes: [...three(3.1), leaf(6.4, 1.7, 2.15), ...three(9.7)], frames: [[6.4, 1.7, 2.15]], ends: [1, 0], spouts: [] },
  { a: [un, v1], b: [un, v2], holes: three(3.5), frames: [], ends: [0, 1], spouts: [.3] },
  { a: [un, v2], b: [u1, v2], holes: [...three(3), ...three(7.9)], frames: [], ends: [1, 1], spouts: [] },
  { a: [u1, v2], b: [u1, v0], holes: [2.9, 6.4, 9.9, 13.4].flatMap(t => three(t)), frames: [], ends: [1, 1], spouts: [.45] },
];

function house(k) {
  const Y = (u, v, y) => H.at(u, v, y), top = EAVES + RISE, A = Y(6.35, 7.35, top), B = Y(18.75, 7.35, top), C = Y(18.75, 13.85, top);
  const e = ROOF.map(([u, v]) => Y(u, v, EAVES)), [nw, ne, se, sw, notch, west] = e;
  for (const [P, s] of [[[ne, nw, A, B], 1], [[se, ne, B, C], .97], [[sw, se, C], 1.03], [[notch, sw, C, B], .95], [[west, notch, B, A], 1.02], [[nw, west, A], .98]]) slope(k, P, SLATE, SURF.SLATE, s);
  eaves(k, H.ring(ROOF), .9, EAVES, { gutter: GREEN, soffit: '#6a5f50', tail: PALE, every: .78, w: .1, h: .17 });
  if (k.lod < 2) {
    for (const [p, q] of [[nw, A], [west, A], [ne, B], [se, C], [sw, C], [A, B], [B, C]]) beam(k, p, q, .15, '#6c6f72', { finish: SURF.IRON });
    beam(k, [notch[0], notch[1] + .03, notch[2]], [B[0], B[1] + .03, B[2]], .22, PALE, { finish: SURF.PAINT });
    const c = H.p(2.9, 11.4);
    k.cyl(...c, .25, .25, 4.7, 7, '#77736b', { seg: 14, finish: SURF.IRON, cap: false });
    if (!k.lod) { k.cyl(...c, .34, .34, 5.6, 5.72, '#5f5c56', { seg: 14, finish: SURF.IRON }); k.cyl(...c, .31, .31, 6.78, 6.9, '#5f5c56', { seg: 14, finish: SURF.IRON }); k.cyl(...c, .2, .2, 7, 7.18, '#3c3a36', { seg: 10, finish: SURF.IRON, cap: false }); }
    k.cyl(...c, .46, .04, 7.18, 7.45, '#77736b', { seg: 14, finish: SURF.IRON });
  }
  if (!k.lod) {
    const q = RISE / 6.35, ne = (u, v, h) => Y(u, v, EAVES + (v - 1) * q + h), sw = (u, v, h) => Y(u, v, EAVES + (13.7 - v) * q + h), east = (u, v, h) => Y(u, v, EAVES + (25.1 - u) * q + h);
    slope(k, [sw(4.6, 12.9, .03), sw(11, 12.9, .03), sw(11.6, 9.6, .03), sw(5.4, 9.2, .03)], '#66574f', SURF.SLATE);
    beam(k, ne(11.2, 4.9, .12), ne(15.6, 4.9, .12), .2, '#232527', { finish: SURF.IRON, ends: true }); beam(k, ne(12.6, 4.45, .1), ne(14.6, 4.45, .1), .34, '#dcdcd7', { finish: SURF.PAINT, ends: true });
    beam(k, east(22.6, 17.2, .1), east(21.7, 17.2, .1), .7, '#2a2d30', { finish: SURF.PAINT, ends: true });
  }
  for (const s of SIDES) {
    const f = H.face(s.a, s.b), list = k.lod > 1 ? [] : s.holes;
    pierced(k, f, list, { ...look, y1: SOFFIT });
    for (const [a, b, o] of k.lod ? [[0, .98, .07]] : [[0, .56, .1], [.56, .98, .07]]) course(k, f, list, a, b, o, STONE, { finish: SURF.GRANITE, wrap: s.ends, bottom: false });
    if (k.lod > 1) continue;
    course(k, f, list, 2.5, 2.66, .06, BELT, { wrap: s.ends });
    if (!k.lod) course(k, f, list, .98, 1.05, .05, '#cbc5b8', { finish: SURF.GRANITE, wrap: s.ends });
    for (const [t, w, h] of s.frames) surround(k, f, t, w, h, STONE, { jamb: .26, lintel: h < 2 ? .3 : .2 });
    if (s.ends[0]) for (const [a, b] of [[1.05, 2.5], [2.66, SOFFIT - .02]]) quoin(k, f, 0, .95, a, b, QUOIN, { wrap: [1, 0] });
    if (s.ends[1]) for (const [a, b] of [[1.05, 2.5], [2.66, SOFFIT - .02]]) quoin(k, f, f.L - .95, f.L, a, b, QUOIN, { wrap: [0, 1] });
    for (const t of s.spouts) downspout(k, f, t, EAVES, .9, PALE);
  }
}

const SOUTH = [[618.1, 261], [549.1, 361.3]], WHOLE = Math.hypot(69, 100.3), SPLIT = 85;
const edge = frame(...SOUTH), along = s => WHOLE - s, spot = (s, o) => edge.p(along(s), -o);
const TIP = [edge.p(WHOLE - 1.4), edge.b, [548.9, 362], [549.5, 363], [550.7, 363.3], [551.6, 362.8], [552.77, 363.56]];

function board(k, a, b, y0, y1, colour, legs = true) {
  const f = frame(a, b);
  slab(k, f, 0, f.L, y0, y1, -.05, 0, colour, { finish: SURF.PAINT, rear: true });
  if (legs) for (const t of [f.L * .12, f.L * .88]) slab(k, f, t - .045, t + .045, 0, y1 - .1, -.14, -.05, '#8c9090', { finish: SURF.IRON, rear: true });
  return f;
}
const BLUE = '#1f4f97', WHITE = '#dcdcd6', INK = '#3a4250';
const ROWS = [
  [BLUE, WHITE, .42, ['OPEN ON SIGNAL', .15], ['JUNE 1 TO SEPTEMBER 30', .1]],
  [WHITE, INK, .58, ['NEED NOT OPEN', .11], ['MONDAY TO FRIDAY', .11], ['6:15AM TO 9:10AM AND', .1], ['3:15PM TO 7:40PM', .1]],
  [BLUE, WHITE, .74, ['8 HOURS ADVANCE', .13], ['NOTICE REQUIRED', .13], ['APRIL 1 TO MAY 31 AND', .09], ['OCTOBER 1 TO NOVEMBER 30', .09]],
  [WHITE, INK, .52, ['24 HOURS ADVANCE', .13], ['NOTICE REQUIRED', .13], ['DECEMBER 1 TO MARCH 31', .09]],
  [BLUE, WHITE, .24, ['CALL AHEAD', .13]],
];
function notices(k) {
  if (k.lod > 1) return;
  const n = [-.894, .447], u = [n[1], -n[0]], at = (c, w) => [[c[0] - u[0] * w / 2, c[1] - u[1] * w / 2], [c[0] + u[0] * w / 2, c[1] + u[1] * w / 2]], step = (c, t) => [c[0] + u[0] * t, c[1] + u[1] * t];
  const c = spot(48.6, 4.1), main = at(c, 1.75), y0 = .75, all = ROWS.reduce((a, r) => a + r[2], 0), f = board(k, ...main, y0, y0 + all, BLUE);
  let y = y0 + all;
  for (const [ground, ink, high, ...lines] of ROWS) {
    y -= high;
    quad(k, [f.at(.02, .006, y + .01), f.at(f.L - .02, .006, y + .01), f.at(f.L - .02, .006, y + high - .005), f.at(.02, .006, y + high - .005)], [tone(k, ground)], [f.n[0], 0, f.n[1]], SURF.PAINT);
    const text = lines.reduce((a, l) => a + l[1], 0), gap = (high - text) / (lines.length + 1); let v = y + high;
    for (const [words, h] of lines) { v -= gap + h; write(k, f, 'fira', words, f.L / 2, v, h, .012, ink, { max: 1.58, track: .012 }); }
  }
  const g = board(k, ...at(step(c, 1.6), 1.05), 2.25, 2.9, WHITE);
  write(k, g, 'fira', '6 M.P.H.', g.L / 2, 2.62, .17, .008, INK, { track: .04, max: .92 }); write(k, g, 'fira', 'THRU LOCK', g.L / 2, 2.36, .14, .008, INK, { track: .02, max: .92 });
  const b = board(k, ...at(step(c, 2.85), 1.15), .95, 2.15, '#1561b4');
  ['THIS BRIDGE', 'MONITORS', 'CHANNEL 13', 'ONLY'].forEach((w, i) => write(k, b, 'fira', w, b.L / 2, 1.86 - i * .26, .15, .008, '#eef1f2', { max: 1.02, track: .01 }));
}

const SEATS = [10, 24, 36.2, 77.5];
function lock(k) {
  house(k);
  if (k.lod > 1) return;
  apron(k, H, ROOF, .03, '#b4aea1');
  const far = along(SPLIT);
  quay(k, edge.p(far), TIP[0], { seed: 11, mend: .1 }); turnQuay(k, TIP, { seed: 12 }); quay(k, TIP[6], [565.9, 372.1], { seed: 13 });
  rail(k, edge, far, along(68.6)); rail(k, edge, along(52.4), WHOLE - .2);
  const turn = Math.atan2(edge.u[1], edge.u[0]);
  for (const s of [13.75, 30.25, 46.75, 74.25]) bollard(k, ...spot(s, .1), turn);
  for (const s of [8.2, 24.7, 41.2, 57.7, 63.2, 79.7]) cleat(k, ...spot(s, .05));
  for (const s of SEATS) bench(k, ...spot(s, 3.5), edge.n);
  bench(k, ...H.p(7, 17.6), H.U.map(v => -v), { y: .03 });
  notices(k);
  const lanterns = SIDES.slice(0, 3).map(s => { const f = H.face(s.a, s.b), [t, w] = s.frames[0], q = f.p(t + w / 2 + .5, .2); if (!k.lod) { slab(k, f, t + w / 2 + .46, t + w / 2 + .54, 2.02, 2.08, 0, .24, '#22302a', { finish: SURF.IRON }); k.box(...q, .2, .2, 1.72, 2.02, '#e8dfc4', { rot: H.rot, finish: SURF.PAINT }); k.cyl(...q, .17, .03, 2.02, 2.14, '#22302a', { seg: 8, finish: SURF.IRON }); } return [q[0], 1.84, q[1], '#ffd79a', 0]; });
  globes(k, lanterns, .1, k.mobile ? 0 : 3.2);
}

export const lockHouse = {
  name: 'Old Charles River Dam lock house', home: 'eastcambridge', wide: true, ghost: true, open: true, error: [.15, .9, 3], height: EAVES + RISE,
  outline: [MAPPED], walls: [closed(H.ring(WALLS)), ...SEATS.map(s => seat(spot(s, 3.5), edge.n)), seat(H.p(7, 17.6), H.U)], build: steel(lock),
};
