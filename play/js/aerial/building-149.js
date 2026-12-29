import { SURF, PROFILE, beam } from './kit.js';
import { plan, front, xyz, slab, pane, face } from './shop-parts.js';

const HOME = 'charlestown', L = 135.46, W = 55.63, STEP = 80, BASE = 6.26, LOW = 28.7, HIGH = 34.9;
const concrete = '#c6bca9', trim = '#d5cdbd', brick = '#8f4f3d', teal = '#6f9c8c', faded = '#94bab0', pale = '#a9c4bb', steel = '#2f6f63', dark = '#2c393d', tar = '#46464b', deck = '#9d9b96', white = '#d9dcd8', cool = '#c3d0d2';
const P = plan([385.8, -168.6], [.76337, -.64596], [.64596, .76337]), at = P.at;
const ring = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
const PORTAL = [-3.4, 0, 22.6, 29.8], SPAN = [L, 165.5, 3, 7.4], LEVELS = [8.4, 14.8, 21.2, 27.6];
const flat = (k, f, s0, s1, y0, y1, colour, finish = SURF.CONCRETE) => pane(k, f, s0, s1, y0, y1, colour, { d: 0, finish });

export function opening(k, f, s0, s1, y0, y1, { a, b, sill = y0, top, depth = .45, colour, finish = 0, back = null, soffit = colour } = {}) {
  for (const [p, q, y, z] of [[s0, a, y0, y1], [b, s1, y0, y1], [a, b, y0, sill], [a, b, top, y1]]) if (q - p > .01 && z - y > .01) pane(k, f, p, q, y, z, colour, { d: 0, finish });
  if (back) pane(k, f, a, b, sill, top, back, { d: -depth });
  const q = (s, d, y) => xyz(f, s, d, y);
  for (const [s, g] of [[a, 1], [b, -1]]) k.poly([q(s, -depth, sill), q(s, 0, sill), q(s, 0, top), q(s, -depth, top)], soffit, finish, [f.u[0] * g, 0, f.u[1] * g]);
  k.poly([q(a, -depth, top), q(b, -depth, top), q(b, 0, top), q(a, 0, top)], soffit, finish, [0, -1, 0]);
  if (sill > y0) k.poly([q(a, -depth, sill), q(b, -depth, sill), q(b, 0, sill), q(a, 0, sill)], soffit, finish, [0, 1, 0]);
}
export function grid(k, f, s0, s1, y0, y1, cols, rows, d, colour, w = .08) {
  if (k.lod) return;
  for (let i = 0; i <= cols; i++) { const s = s0 + (s1 - s0) * i / cols; pane(k, f, Math.max(s0, s - w / 2), Math.min(s1, s + w / 2), y0, y1, colour, { d }); }
  for (let j = 0; j <= rows; j++) { const y = y0 + (y1 - y0) * j / rows; pane(k, f, s0, s1, Math.max(y0, y - w / 2), Math.min(y1, y + w / 2), colour, { d: d + .015 }); }
}
const windows = (bay, floor, h) => ({ wall: concrete, finish: SURF.CONCRETE, glass: '#26373b', refl: .08, bay, floor, win: [.83, h], recess: .32, bars: [4, 2] });

function storeys(k, f, n, tall) {
  const bay = f.L / n, rows = tall ? 8 : 4, y1 = BASE + rows * 3.2, wall = (y0, y, floor, h) => k.wall(f.a, f.b, y0, y, windows(bay, floor, h));
  wall(BASE, y1, 3.2, .6);
  const capitals = [];
  if (tall) { flat(k, f, 0, f.L, y1, 32.6, concrete); wall(32.6, 34.1, 1.5, .76); flat(k, f, 0, f.L, 34.1, HIGH, concrete); capitals.push(34.1); }
  else {
    flat(k, f, 0, f.L, y1, 19.8, concrete); wall(19.8, 21.3, 1.5, .76); flat(k, f, 0, f.L, 21.3, 22.2, concrete); wall(22.2, 28.1, 2.95, .7); flat(k, f, 0, f.L, 28.1, LOW, concrete); capitals.push(21.3, 28);
  }
  const band = (s0, s1, y0, y1) => k.lod === 2 ? pane(k, f, s0, s1, y0, y1, brick, { d: .3, finish: SURF.BRICK }) : slab(k, f, s0, s1, 0, .12, y0, y1, brick, { finish: SURF.BRICK, bottom: true });
  for (let i = 1; i < rows; i++) band(.2, f.L - .2, BASE + i * 3.2 - .36, BASE + i * 3.2 + .47);
  if (!tall) band(.2, f.L - .2, 25, 25.3);
  const top = tall ? HIGH : LOW;
  for (let i = 0; i < n; i++) band(bay * i + .75, bay * (i + 1) - .75, top + .18, top + .82);
  if (k.lod === 2) { flat(k, f, 0, f.L, top, top + 1.05, concrete); return; }
  for (let i = 0; i < rows; i++) slab(k, f, .2, f.L - .2, 0, .16, BASE + i * 3.2 + .47, BASE + i * 3.2 + .62, trim);
  k.fins(f.a, f.b, BASE, tall ? 34.1 : 28.1, { every: bay, w: 1.05, out: .42, colour: concrete, finish: SURF.CONCRETE });
  for (const y of capitals) for (let i = 0; i <= n; i++) {
    const s = Math.min(f.L - .5, Math.max(.5, bay * i)), a = i ? s - 1.35 : s - .5, b = i < n ? s + 1.35 : s + .5, d = .34, q = (p, r) => xyz(f, p, d, r);
    k.poly([q(s - .5, y - .95), q(s + .5, y - .95), q(b, y), q(a, y)], concrete, SURF.CONCRETE, [f.n[0], 0, f.n[1]]);
    if (k.lod) continue;
    if (i < n) k.poly([xyz(f, s + .5, 0, y - .95), xyz(f, s + .5, d, y - .95), xyz(f, b, d, y), xyz(f, b, 0, y)], concrete, 0, [f.u[0], -.9, f.u[1]]);
    if (i) k.poly([xyz(f, s - .5, 0, y - .95), xyz(f, s - .5, d, y - .95), xyz(f, a, d, y), xyz(f, a, 0, y)], concrete, 0, [-f.u[0], -.9, -f.u[1]]);
  }
}
function street(k, f, n, kind) {
  if (k.lod) { k.wall(f.a, f.b, 0, BASE, { wall: concrete, finish: SURF.CONCRETE, glass: '#364447', refl: .3, bay: f.L / n, floor: BASE, win: [.68, .5], recess: .4, bars: [3, 3] }); return; }
  const bay = f.L / n;
  for (let i = 0; i < n; i++) {
    const s = bay * i, c = s + bay / 2, end = kind === 'end', door = end ? i === 6 || i === 7 : i % 5 === 2, w = end ? (door ? 3.6 : 4.3) : 4.5, sill = door ? 0 : 1.15, top = end ? 4.6 : 4.3, a = c - w / 2, b = c + w / 2, d = -.5;
    opening(k, f, s, s + bay, 0, BASE, { a, b, sill, top, depth: .55, colour: concrete, finish: SURF.CONCRETE, back: dark });
    if (end) {
      grid(k, f, a, b, sill, top, door ? 3 : 4, door ? 5 : 3, d, '#84372f', .09);
      if (door) { pane(k, f, c - 1.15, c + 1.15, 0, 2.55, '#a98452', { d: d + .04 }); for (const e of [-1, 1]) pane(k, f, c + e * .58 - .4, c + e * .58 + .4, .3, 2.3, dark, { d: d + .06 }); pane(k, f, c - .03, c + .03, 0, 2.55, '#6f5330', { d: d + .07 }); }
      else slab(k, f, a - .1, b + .1, 0, .1, sill - .16, sill, trim);
    } else {
      grid(k, f, a, b, sill, top, 4, 4, d, door ? '#3f625a' : '#4a5a57', .08);
      if (door) { pane(k, f, a, b, 0, 3.4, '#56716a', { d: d + .04, finish: SURF.SHUTTER }); }
      else { pane(k, f, a - .5, b + .5, .12, 1, brick, { d: .03, finish: SURF.BRICK }); slab(k, f, a - .1, b + .1, 0, .12, sill - .15, sill, trim); }
    }
  }
}
function canopy(k, path, colours) {
  const hi = 5.9, lo = 4.8;
  path.forEach(([a, b, A, B], i) => {
    const p = (q, y) => P.P(q[0], q[1], y), m = [(A[0] + B[0] - a[0] - b[0]) / 2, (A[1] + B[1] - a[1] - b[1]) / 2], l = Math.hypot(...m), n = P.dir(m[0] / l, m[1] / l), c = colours[i];
    k.poly([p(a, hi), p(b, hi), p(B, lo), p(A, lo)], c, 0, [n[0] * (hi - lo), 3.6, n[1] * (hi - lo)]);
    k.poly([p(A, lo - .32), p(B, lo - .32), p(B, lo), p(A, lo)], steel, 0, [n[0], 0, n[1]]);
    if (k.lod === 2) return;
    k.poly([p(a, hi - .3), p(b, hi - .3), p(B, lo - .32), p(A, lo - .32)], '#7f8f88', 0, [-n[0] * .3, -1, -n[1] * .3]);
    for (const [q, r, s] of [[a, A, b], [b, B, a]]) { const g = P.dir(q[0] - s[0], q[1] - s[1]); k.poly([p(q, hi), p(q, hi - .3), p(r, lo - .32), p(r, lo)], steel, 0, [g[0], 0, g[1]]); }
    if (k.lod) return;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), c0 = Math.max(1, Math.round(len / 6.16));
    for (let j = 0; j <= c0; j++) { const t = j / c0, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], r = [q[0] + m[0] / l * 3.4, q[1] + m[1] / l * 3.4]; beam(k, p(q, 3.5), p(r, lo - .36), .12, steel); }
  });
}
const cube = (k, u0, u1, v0, v1, y0, y1, colour, o) => P.box(k, u0, u1, v0, v1, y0, y1, colour, o);
function hut(k, u0, u1, v0, v1, y0, y1, wall, finish = 0) {
  k.prism(ring(u0, u1, v0, v1), y0, y1, { wall, finish, blank: true }, false);
  const e = .25, r = ring(u0 - e, u1 + e, v0 - e, v1 + e), m = Math.min(u1 - u0, v1 - v0) / 2, i = u1 - u0 >= v1 - v0 ? ring(u0 + m, u1 - m, (v0 + v1) / 2, (v0 + v1) / 2) : ring((u0 + u1) / 2, (u0 + u1) / 2, v0 + m, v1 - m);
  k.loft(r, y1, i, y1 + m * .28, '#c9dcde'); if (!k.lod) k.cap(r, y1 - .02, '#aab6b7', 0, true);
}
function atrium(k, u0, u1, v0, v1, y0, eave, ridge, n) {
  const m = (v0 + v1) / 2, glass = '#4f8790', rib = '#a7c9c6';
  k.prism(ring(u0, u1, v0, v1), y0, eave, k.lod === 2 ? white : { wall: white, glass: dark, bay: 4.2, floor: eave - y0, win: [.7, .62], recess: .15, bars: [2, 0] }, false);
  for (const [v, g] of [[v0, -1], [v1, 1]]) {
    const N = P.dir(0, g), up = [N[0] * (ridge - eave), (v1 - v0) / 2, N[1] * (ridge - eave)];
    k.poly([P.P(u0, v, eave), P.P(u1, v, eave), P.P(u1, m, ridge), P.P(u0, m, ridge)], glass, 0, up);
    if (k.lod === 2) continue;
    const c = k.lod ? n >> 1 : n;
    for (let i = 0; i <= c; i++) { const u = u0 + (u1 - u0) * i / c; k.lod ? k.poly([P.P(u - .09, v, eave + .06), P.P(u + .09, v, eave + .06), P.P(u + .09, m, ridge + .06), P.P(u - .09, m, ridge + .06)], rib, 0, up) : beam(k, P.P(u, v, eave + .03), P.P(u, m, ridge + .03), .13, rib); }
    if (!k.lod) for (const t of [0, .34, .67]) beam(k, P.P(u0, v + (m - v) * t, eave + (ridge - eave) * t + .03), P.P(u1, v + (m - v) * t, eave + (ridge - eave) * t + .03), .12, rib);
  }
  for (const [u, g] of [[u0, -1], [u1, 1]]) { const N = P.dir(g, 0); k.poly([P.P(u, v0, eave), P.P(u, v1, eave), P.P(u, m, ridge)], '#6f9da2', 0, [N[0], 0, N[1]]); }
}
function plant(k) {
  const near = !k.lod, far = k.lod === 2;
  for (const [v0, v1] of [[2.4, 15], [38, 53.6]]) { k.prism(ring(64.4, 79.9, v0, v1), LOW, 35.6, { wall: cool, finish: SURF.COPPER, blank: true }, false); cube(k, 64.1, 79.95, v0 - .3, v1 + .3, 35.6, 35.86, tar, { bottom: !far }); }
  cube(k, 66, 79.9, 29.6, 38, LOW, 33, '#5a5b5f'); cube(k, 67, 79.9, 15, 29.6, LOW, 33.5, '#9fb0b3');
  for (const u of [70.2, 74.4]) for (let i = 0; i < 4; i++) { const [x, z] = at(u, 17.4 + i * 3.35); if (far) { k.box(x, z, 1.7, 1.7, 33.5, 38.2, white, { rot: P.rot }); continue; } k.cyl(x, z, .95, .85, 33.5, 36.5, white, { seg: 14 }); k.cyl(x, z, .85, 1.25, 36.5, 37.1, white, { seg: 14, cap: false }); k.cyl(x, z, 1.25, 1.25, 37.1, 38.2, white, { seg: 14, cap: false }); k.cap(Array.from({ length: 8 }, (_, j) => [x + Math.cos(j * Math.PI / 4) * 1.2, z + Math.sin(j * Math.PI / 4) * 1.2]), 37.8, '#5d6668'); }
  atrium(k, 26, 66.8, 17, 29.3, LOW, 30.6, 33.6, 20);
  hut(k, 15.7, 22.4, 17, 30, LOW, 31.8, white);
  for (const q of [[6.8, 58.4, 5.7, 12.6], [12, 57.4, 39.8, 46.4]]) { cube(k, ...q, LOW, 31.2, '#a9bcc0'); cube(k, q[0] - .35, q[1] + .35, q[2] - .35, q[3] + .35, 31.2, 31.5, tar, { bottom: near }); }
  cube(k, 58, 64.4, 6.4, 12, LOW, 30.8, '#a9bcc0'); cube(k, 57, 64.4, 40.4, 46, LOW, 30.8, '#a9bcc0');
  k.prism(ring(82, 106, 14.8, 39.6), HIGH, 40.5, { wall: cool, finish: SURF.COPPER, blank: true }, false); cube(k, 81.7, 106.3, 14.5, 39.9, 40.5, 40.9, '#dcdcd6', { bottom: !far });
  atrium(k, 106.3, 116.4, 20, 31.4, HIGH, 36.6, 39.6, 5);
  hut(k, 120.4, 127.2, 22, 34.6, HIGH, 38.4, white); hut(k, 112, 118.4, 6.4, 12.4, HIGH, 38.4, brick, SURF.BRICK);
  cube(k, 126.6, 133.4, 43, 54.4, HIGH, 37.9, '#dfe3e1');
  for (const [u0, u1, n] of [[87.6, 100, 3], [102, 117, 4]]) {
    cube(k, u0, u1, 46.4, 53, HIGH + .4, 37.8, '#8f8f8c');
    for (let i = 0; i < n && !far; i++) { const [x, z] = at(u0 + (u1 - u0) * (i + .5) / n, 49.7); k.cyl(x, z, 1.55, 1.55, 37.8, 38.2, '#a7a59e', { seg: 16, cap: false }); k.cyl(x, z, 1.45, 1.45, 37.8, 37.95, '#3f3d3a', { seg: 16 }); if (near) for (let j = 0; j < 3; j++) k.box(x, z, 2.7, .28, 37.98, 38.04, '#8f7c55', { rot: j * Math.PI / 3 + i }); }
  }
  for (const [a, b] of [[[85, 43.6], [118, 43.6]], [[118, 43.6], [118, 54.4]], [[85, 54.4], [85, 43.6]]]) { const f = front(at(...a), at(...b)); slab(k, f, 0, f.L, -.12, .12, HIGH, 37.4, cool); }
  if (far) return;
  for (const [a, b, c, d] of [[13.8, 18.4, 2, 5.4], [14, 18.7, 48.2, 52], [38.2, 43.5, 49.8, 52.2], [37.5, 42.2, 1.6, 4.2]]) hut(k, a, b, c, d, LOW, 31.2, white);
  for (const [u, v, w, h] of [[30, 34, 3.6, 1.8], [36.5, 34.5, 3.4, 1.5], [46, 33.5, 2.6, 1.6], [32, 14.4, 2, 1.2], [43, 14.4, 2, 1.2], [54, 14.4, 2, 1.2], [22, 36, 3.2, 2]]) cube(k, u - w / 2, u + w / 2, v - 1.2, v + 1.2, LOW, LOW + h, '#c4c6c2');
  cube(k, 80.6, 106, 10.4, 12.6, HIGH + .5, HIGH + 2.2, white); cube(k, 104, 106, 12.6, 14.8, HIGH + .5, HIGH + 2.2, white);
  if (k.lod) return;
  const duct = (pts, w, y) => { for (let i = 1; i < pts.length; i++) beam(k, P.P(...pts[i - 1], y), P.P(...pts[i], y), w, white, { ends: true }); };
  duct([[23, 17], [24.2, 15], [23, 13.4], [19, 13.2], [15, 15.5]], 1.1, 30.4); duct([[23, 30], [24.2, 33.4], [27, 36.6], [31, 39.4]], 1.1, 30.4); duct([[8, 30], [12, 33], [14.5, 38]], .9, 29.5);
  duct([[120, 4], [124, 3.4], [130, 4]], .8, 35.6); duct([[108, 2.6], [98, 2.6]], .5, 35.5); duct([[119, 37], [124, 38.5], [126, 36]], .9, 35.8);
}
function tower(k) {
  k.prism(ring(-2.8, 7.3, 24.6, 28), 4.9, 32.9, { wall: brick, finish: SURF.BRICK, blank: true }, { floor: tar, wall: brick, finish: SURF.BRICK, height: .5, thick: .3, coping: trim });
  k.prism(ring(2, 7.3, 28, 30.4), LOW, 31.8, { wall: '#b9b09c', blank: true }, tar);
  const f = P.side([-2.8, 24.6], [-2.8, 28]), [u0, , v0, v1] = PORTAL, q = P.side([u0, v0], [u0, v1]);
  if (k.lod < 2) { k.wall(f.at(1.15, .05), f.at(2.25, .05), 6, 26.8, { wall: trim, glass: '#7e9490', refl: .3, bay: 1.1, floor: 3.03, win: [.86, .9], recess: .08, bars: [2, 6] }); pane(k, f, .95, 2.45, 28.6, 30.6, '#5b3a30', { d: .04 }); }
  else pane(k, f, 1.15, 2.25, 6, 26.8, '#7e9490', { d: .05 });
  for (const s of [P.side([0, v0], [u0, v0]), P.side([u0, v1], [0, v1])]) flat(k, s, 0, s.L, 0, 4.9, concrete);
  k.cap(ring(u0, 0, v0, v1), 4.9, deck);
  if (k.lod) flat(k, q, 0, q.L, 0, 4.9, concrete); else {
    opening(k, q, 0, q.L, 0, 4.9, { a: 1.5, b: q.L - 1.5, top: 3.9, depth: 1.3, colour: concrete, finish: SURF.CONCRETE, back: dark });
    grid(k, q, 1.5, q.L - 1.5, 0, 3.9, 4, 2, -1.24, '#6b3b32', .1);
  }
  slab(k, q, -.2, q.L + .2, 0, .25, 4.35, 4.7, trim);
}
function warehouse(k) {
  const long = [[P.side([L, 0], [STEP, 0]), 9, true], [P.side([STEP, 0], [0, 0]), 13, false], [P.side([0, 0], [0, W]), 9, false], [P.side([0, W], [STEP, W]), 13, false], [P.side([STEP, W], [L, W]), 9, true], [P.side([L, W], [L, 0]), 9, true]];
  for (const [i, [f, n, tall]] of long.entries()) { storeys(k, f, n, tall); street(k, f, n, i === 5 ? 'end' : 'side'); }
  const step = P.side([STEP, 0], [STEP, W]); flat(k, step, 0, step.L, LOW, HIGH, concrete);
  const top = { floor: deck, wall: trim, finish: SURF.CONCRETE, height: 1.05, thick: .4 };
  const up = k.lod === 2 ? 1.05 : 0;
  k.roof(ring(STEP, L, 0, W), HIGH + up, top); k.roof(ring(0, STEP, 0, W), LOW + up, top);
  const NEAR = ring(STEP, L, 0, W), LOWER = [at(STEP, 0), at(0, 0), at(0, W), at(STEP, W)], lip = [[0, -.62], [.45, -.62], [.62, -.4], [.95, -.3], [.95, .02], [0, .1]];
  k.sweep(NEAR, HIGH, lip, trim); k.sweep(LOWER, LOW, lip, trim, { closed: false });
  k.sweep(LOWER, 22.1, [[0, -.7], [.45, -.7], [.75, -.35], [.75, 0], [0, .1]], trim, { closed: false });
  k.sweep([at(STEP, W), at(L, W), at(L, 0), at(STEP, 0)], BASE, PROFILE.band, trim, { closed: false }); k.sweep([at(STEP, W), at(L, W), at(L, 0), at(STEP, 0)], 32.3, PROFILE.band, trim, { closed: false });
  const o = 3.6;
  canopy(k, [[[118, 0], [0, 0], [118, -o], [-o, -o]], [[0, 0], [0, 21.6], [-o, -o], [-o, 21.6]], [[0, 30.8], [0, W], [-o, 30.8], [-o, W + o]], [[0, W], [38, W], [-o, W + o], [38, W + o]], [[38, W], [L, W], [38, W + o], [L, W + o]]], [faded, teal, faded, faded, teal]);
  tower(k); plant(k);
  if (k.lod === 2) return;
  const e = long[5][0], bay = e.L / 9; slab(k, e, bay * 7 - .78, bay * 7 + .78, 0, .07, 2.97, 4.03, '#243442', { bottom: true });
  face(k, e, bay * 7, 3.5, .08, 1.44, .945, (c, w, h) => {
    c.fillStyle = '#0c2c4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#0f1a26'; for (const y of [.06, .91]) c.fillRect(w * .05, h * y, w * .9, h * .03);
    c.font = `900 ${h * .78}px "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = h * .07; c.strokeStyle = '#0f1a26'; c.fillStyle = '#9fb3c4'; c.strokeText('149', w / 2, h * .53, w * .86); c.fillText('149', w / 2, h * .53, w * .86);
  }, { px: 512 });
  if (!k.lod) for (const s of [2, 4, 7, 8]) slab(k, e, bay * s - .35, bay * s + .35, 0, .55, 4.95, 5.2, '#2f7a69', { bottom: true });
}
function bridges(k) {
  const [u0, u1, v0, v1] = SPAN, m = (v0 + v1) / 2, sides = [P.side([u1, v0], [u0, v0]), P.side([u0, v1], [u1, v1])];
  const glass = { wall: pale, glass: '#34474a', refl: .3, bay: 1.67, floor: 2.1, win: [.92, .9], recess: .05, bars: [0, 0] };
  for (const y of LEVELS) {
    for (const f of sides) {
      k.wall(f.a, f.b, y - 3.9, y - 2.9, pale); k.wall(f.a, f.b, y - 2.9, y - .8, k.lod === 2 ? '#4a5c5d' : glass); k.wall(f.a, f.b, y - .8, y - .5, pale);
      const g = f === sides[0] ? -1 : 1, N = P.dir(0, g), v = g < 0 ? v0 : v1;
      k.poly([P.P(u0, v + g * .2, y - .5), P.P(u1, v + g * .2, y - .5), P.P(u1, m, y), P.P(u0, m, y)], '#b4cfc6', 0, [N[0] * .5, 2.3, N[1] * .5]);
      if (k.lod) continue;
      slab(k, f, 0, f.L, 0, .12, y - 3.05, y - 2.9, steel); slab(k, f, 0, f.L, 0, .2, y - .62, y - .5, steel);
      for (let i = 0; i < 9; i++) { const s = f.L * i / 9, t = f.L * (i + 1) / 9, q = [xyz(f, s, .05, y - 2.9), xyz(f, t, .05, y - .8)], r = [xyz(f, s, .05, y - .8), xyz(f, t, .05, y - 2.9)]; beam(k, ...(i % 2 ? q : r), .1, steel); slab(k, f, s - .06, s + .06, 0, .1, y - 2.9, y - .8, steel); }
    }
    k.poly([P.P(u0, v0, y - 3.9), P.P(u1, v0, y - 3.9), P.P(u1, v1, y - 3.9), P.P(u0, v1, y - 3.9)], '#a79d8b', 0, [0, -1, 0]);
    if (!k.lod) for (let i = 0; i <= 12; i++) { const u = u0 + 2 + (u1 - u0 - 2.4) * i / 12; k.poly([P.P(u - .1, v0, y - 3.94), P.P(u + .1, v0, y - 3.94), P.P(u + .1, v1, y - 3.94), P.P(u - .1, v1, y - 3.94)], '#6d8a80', 0, [0, -1, 0]); }
  }
  const lobby = ring(u0 + .5, u0 + 2.2, 1.9, 8.5);
  k.prism(lobby, 4.35, 27.2, k.lod === 2 ? '#4f6d67' : { wall: steel, glass: '#41585a', refl: .3, bay: 2.2, floor: 3.2, win: [.9, .88], recess: .06, bars: [1, 1] }, pale);
  k.cap(lobby, 4.35, steel, 0, true);
}
export const building149 = [
  { name: 'Building 149', home: HOME, outline: [ring(0, L, 0, W), ring(...PORTAL)], height: 40.9, wide: true, ghost: true, error: [.12, .7, 3], build: warehouse },
  { name: 'Building 149 bridges', home: HOME, outline: [[[514.1, -273.2], [516.9, -269.9], [493.9, -250.6], [491.1, -253.8]]], height: 27.6, open: true, wide: true, ghost: true, error: [.12, .7, 3], build: bridges }
];
