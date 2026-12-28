import { SURF, beam } from './kit.js';
import { front, xyz, pane, slab } from './shop-parts.js';
import { sashWindow, ironRail } from './wall-parts.js';

const A = 70 * Math.PI / 180, C = Math.cos(A), Z = Math.sin(A);
const at = (u, n) => [147.6 + u * C - n * Z, -302.3 + u * Z + n * C];
const plan = pts => pts.map(p => at(...p));
const rect = (u0, u1, n0, n1) => plan([[u0, n0], [u1, n0], [u1, n1], [u0, n1]]);
const wallFrom = (a, b) => front(at(...a), at(...b));
const flat = f => [f.n[0], 0, f.n[1]];

const brick = '#914a33', dark = '#6b3629', reveal = '#5a3026', lime = '#bbb19d', pale = '#c7beab', base = '#b2a896', glassy = '#36424a', frame = '#3a3b3a', copper = '#64857a', tar = '#a19a8a', iron = '#26282a';
const B = { finish: SURF.BRICK }, L = { finish: SURF.LIMESTONE }, R = { finish: SURF.RUSTIC };
const blank = colour => ({ wall: colour, finish: SURF.BRICK, blank: true });
const TOP = 23.85, DECK = 2.3;
const V = (u, n, y) => { const p = at(u, n); return [p[0], y, p[1]]; };

function windowIn(k, f, s, y, w, h, { trim = lime, jamb = reveal, key = false, bars = [3, 3], sill = true, back = .2 } = {}) {
  if (k.lod === 2) return pane(k, f, s - w / 2, s + w / 2, y, y + h, '#3b464c', { d: .05 });
  if (k.lod) { pane(k, f, s - w / 2, s + w / 2, y, y + h, '#434e54', { d: .06 }); slab(k, f, s - w / 2 - .18, s + w / 2 + .18, 0, .16, y + h, y + h + (key ? .38 : .26), trim, L); if (sill) slab(k, f, s - w / 2 - .16, s + w / 2 + .16, 0, .24, y - .17, y, trim, L); return; }
  sashWindow(k, f, s, y, w, h, { trim: jamb, side: .07, frame, glass: glassy, bars, sill: sill ? trim : jamb, lintel: trim, finish: SURF.LIMESTONE, d: back });
  if (key && !k.lod) { slab(k, f, s - w / 2 - .22, s + w / 2 + .22, 0, .23, y + h, y + h + .36, trim, { ...L, bottom: true }); slab(k, f, s - .15, s + .15, 0, .29, y + h - .04, y + h + .46, pale, { ...L, bottom: true }); }
}
function course(k, f, s0, s1, y0, y1, out, colour = lime, o = L) { if (k.lod < 2 || y1 - y0 > .5) slab(k, f, s0, s1, 0, out, y0, y1, colour, { ...o, bottom: true }); }
function quoin(k, f, s0, s1, y0, y1) {
  if (k.lod === 2) return;
  const step = k.lod ? 1.24 : .46, n = Math.floor((y1 - y0) / step);
  for (let i = 0; i < n; i += 2) slab(k, f, s0, s1, 0, .05, y0 + i * step, y0 + (i + 1) * step, lime, L);
}
function bands(k, f, s0 = 0, s1 = f.L, rusticated = true, gap = []) {
  if (rusticated) {
    if (k.lod === 2) pane(k, f, s0, s1, 0, 7.6, base, { d: .04, ...L });
    else { slab(k, f, s0, s1, 0, .1, 2.6, 7.2, base, { finish: SURF.ASHLAR }); slab(k, f, s0, s1, 0, .24, 0, 2.6, base, R); const e = [s0, ...gap.flat(), s1]; for (let i = 0; i < e.length; i += 2) course(k, f, e[i], e[i + 1], 2.6, 2.95, .32, pale); }
  }
  course(k, f, s0, s1, 7.2, 7.75, rusticated ? .28 : .12, pale); course(k, f, s0, s1, 17.6, 18.5, rusticated ? .16 : .1); course(k, f, s0, s1, 20.7, 21.3, .08); course(k, f, s0, s1, 23.45, 23.62, .08);
}
function openings(k, f, list, rows) { for (const s of list) for (const r of rows) windowIn(k, f, s, ...r); }

const upper = [[18.65, 1.35, 1.95, {}], [13.6, 1.35, 2.75, { key: true }]], second = [8.9, 1.35, 2.8, { key: true }], first = [3.35, 1.35, 2.95, { trim: pale, jamb: base }], cellar = [.6, 1.3, 1.35, { trim: pale, jamb: base, bars: [2, 1], sill: false }];
const lift = (k, f, s, [y, w, h, o]) => { if (k.lod === 2) return windowIn(k, f, s, y, w, h, o); const g = front(f.at(0, .1), f.at(f.L, .1)), d = y < 2.5 ? front(f.at(0, .24), f.at(f.L, .24)) : g; windowIn(k, d, s, y, w, h, o); };

function balusters(k, f, s0, s1, y, h, d0, d1) {
  slab(k, f, s0, s1, d0, d1, y, y + .14, pale, { ...L, bottom: true }); slab(k, f, s0, s1, d0 - .03, d1 + .03, y + h - .15, y + h, pale, { ...L, bottom: true });
  if (k.lod) return slab(k, f, s0, s1, d0 + .04, d1 - .04, y + .14, y + h - .15, '#a69d8b', L);
  const n = Math.max(2, Math.round((s1 - s0) / .3));
  for (let i = 0; i < n; i++) { const [x, z] = f.at(s0 + (s1 - s0) * (i + .5) / n, (d0 + d1) / 2); k.cyl(x, z, .08, .06, y + .14, y + h - .15, pale, { seg: 6, cap: false, finish: SURF.LIMESTONE }); }
}

function leftWing(k) {
  const f = wallFrom([-26.1, 14.7], [-10.6, 14.7]), s = u => u + 26.1, bays = [-23.4, -20.95, -18.5, -15.95, -13.5].map(s), mid = bays[2], sides = [0, 1, 3, 4].map(i => bays[i]);
  bands(k, f); for (const a of [0, f.L - 1.15]) { quoin(k, f, a, a + 1.15, 7.8, 17.5); quoin(k, f, a, a + 1.15, 18.4, 20.7); }
  openings(k, f, sides, [...upper, second]);
  for (const x of bays) { lift(k, f, x, first); lift(k, f, x, cellar); }
  if (k.lod === 2) return;
  for (const [a, b, y0, y1] of [[mid - .85, mid + .85, 18.7, 20.6], [mid - .85, mid + .85, 9.2, 11.7]]) { slab(k, f, a - .12, b + .12, 0, .07, y0 - .12, y1 + .12, lime, L); slab(k, f, a, b, 0, .1, y0, y1, dark, B); }
  slab(k, f, mid - .95, mid + .95, 0, .16, 11.8, 12.15, pale, { ...L, bottom: true }); slab(k, f, mid - .95, mid + .95, 0, .2, 8.75, 9.02, pale, { ...L, bottom: true });
  slab(k, f, mid - .75, mid + .75, 0, .12, 13.9, 16.4, lime, L);
  k.poly([[-.55, 16.1], [.55, 16.1], [.55, 14.9], [0, 14.05], [-.55, 14.9]].map(([a, y]) => xyz(f, mid + a, .2, y)), pale, SURF.LIMESTONE, flat(f));
  if (!k.lod) { for (const g of [-1, 1]) beam(k, xyz(f, mid + g * .5, .18, 14.8), xyz(f, mid, .18, 14.05), .1, lime, L); slab(k, f, mid - .1, mid + .1, .1, .27, 14.4, 15.9, lime, L); slab(k, f, mid - .5, mid + .5, .1, .27, 15.2, 15.4, lime, L); }
}

const COLS = [-9.25, -5.77, -4.54, -.8, .43, 4.06], BAYS = [-7.5, -2.65, 2.2];
function centre(k) {
  const face = 14.1, back = 11.6, f = wallFrom([-10.6, face], [5.3, face]), g = wallFrom([-10.6, back], [5.3, back]), s = u => u + 10.6, w = f.L;
  k.wall(f.a, f.b, 0, 7.75, { wall: base, finish: SURF.ASHLAR, blank: true });
  k.wall(f.a, f.b, 16.8, TOP, blank(brick));
  k.wall(g.a, g.b, 7.75, 16.8, blank(brick));
  k.wall(at(-10.6, 14.7), at(-10.6, back), 7.75, 16.8, blank(brick)); k.wall(at(5.3, back), at(5.3, 14.7), 7.75, 16.8, blank(brick));
  k.cap(rect(-10.6, 5.3, back, face), 7.75, pale, SURF.LIMESTONE); k.cap(rect(-10.6, 5.3, back, face), 16.8, '#a79e8d', SURF.LIMESTONE, true);
  for (const u of BAYS) for (const [y, h] of [[8.6, 3.1], [13.1, 3.1]]) {
    if (k.lod === 2) { pane(k, g, s(u) - 1.15, s(u) + 1.15, y, y + h, '#343f45', { d: .05 }); continue; }
    sashWindow(k, g, s(u), y, 2.2, h, { trim: lime, side: .22, frame, glass: glassy, bars: k.lod ? [2, 1] : [5, 3], finish: SURF.LIMESTONE, d: .2 });
    if (!k.lod) for (const e of [-1, 1]) slab(k, g, s(u) + e * .5 - .06, s(u) + e * .5 + .06, .02, .16, y, y + h, frame);
  }
  if (k.lod < 2) for (const u of BAYS) { slab(k, g, s(u) - 1.3, s(u) + 1.3, 0, .12, 12.05, 12.75, dark, B); slab(k, g, s(u) - .7, s(u) + .7, 0, .17, 12.18, 12.62, lime, L); }
  for (const u of COLS) {
    const [x, z] = f.at(s(u), -.72);
    if (k.lod === 2) { slab(k, f, s(u) - .5, s(u) + .5, -1.2, -.2, 7.75, 16.8, pale); continue; }
    k.box(x, z, 1.22, 1.22, 7.75, 9.35, lime, { rot: f.rot, ...L }); k.box(x, z, 1.36, 1.36, 9.35, 9.52, pale, { rot: f.rot, ...L, bottom: true }); k.box(x, z, 1.36, 1.36, 7.75, 7.98, pale, { rot: f.rot, ...L });
    const o = { seg: k.lod ? 10 : 18, finish: SURF.LIMESTONE };
    k.cyl(x, z, .62, .62, 9.52, 9.68, pale, o); k.cyl(x, z, .56, .52, 9.68, 9.84, pale, o); k.cyl(x, z, .5, .43, 9.84, 15.95, pale, { ...o, cap: false });
    k.cyl(x, z, .49, .49, 15.95, 16.05, pale, o); k.cyl(x, z, .44, .6, 16.05, 16.45, pale, o); k.box(x, z, 1.24, 1.24, 16.45, 16.8, pale, { rot: f.rot, ...L, bottom: true });
    if (!k.lod) for (const e of [-1, 1]) for (const d of [-.5, .5]) { const [a, b] = f.at(s(u) + e * .5, -.72 + d); k.cyl(a, b, .13, .13, 16.2, 16.46, lime, { seg: 7, finish: SURF.LIMESTONE }); }
  }
  for (const [a, b] of [[-10.6, -9.86], [-8.64, -6.38], [-3.93, -1.41], [1.04, 3.45], [4.67, 5.3]]) if (b - a > 1 && k.lod < 2) balusters(k, f, s(a), s(b), 7.85, 1.15, -.86, -.62);
  slab(k, f, 0, w, 0, .1, 16.8, 17.3, lime, { ...L, bottom: true }); slab(k, f, 0, w, 0, .16, 17.3, 18.2, lime, L); slab(k, f, 0, w, 0, .5, 18.2, 18.48, pale, { ...L, bottom: true }); slab(k, f, 0, w, 0, .34, 18.48, 18.62, pale, L);
  if (k.lod < 2) {
    if (!k.lod) for (let x = .3; x < w - .2; x += .5) slab(k, f, x, x + .24, .16, .4, 17.98, 18.2, pale, { ...L, bottom: true });
    for (const u of BAYS) {
      for (const e of [-1, 0, 1]) windowIn(k, f, s(u) + e * .82, 18.85, e ? .62 : .86, 1.75, { trim: pale, jamb: pale, bars: [1, 2], sill: false });
      for (const e of [-1.35, -.47, .47, 1.35]) slab(k, f, s(u) + e - .13, s(u) + e + .13, 0, .27, 18.62, 20.75, pale, L);
    }
    for (const u of [-5.05, -.1]) { slab(k, f, s(u) - .75, s(u) + .75, 0, .07, 18.85, 20.55, lime, L); slab(k, f, s(u) - .6, s(u) + .6, 0, .1, 19, 20.4, dark, B); }
    course(k, f, 0, w, 20.75, 21.3, .1); course(k, f, 0, w, 23.45, 23.62, .08);
  } else for (const u of BAYS) pane(k, f, s(u) - 1.2, s(u) + 1.2, 18.8, 20.6, '#3b464c', { d: .05 });

  const door = s(-2.65);
  if (k.lod === 2) { pane(k, f, door - 1.3, door + 1.3, .5, 5.8, '#2f3335', { d: .05 }); for (const u of [-7.5, 2.2]) pane(k, f, s(u) - 1.1, s(u) + 1.1, 3, 6.2, '#3b464c', { d: .05 }); return; }
  slab(k, f, 0, door - 2.3, 0, .18, 0, 2.6, base, R); slab(k, f, door + 2.3, w, 0, .18, 0, 2.6, base, R);
  for (const [a, b] of [[0, door - 2.3], [door + 2.3, w]]) course(k, f, a, b, 2.6, 2.95, .26, pale);
  course(k, f, 0, w, 7.2, 7.75, .3, pale);
  for (const u of [-7.5, 2.2]) { sashWindow(k, f, s(u), 3.35, 2.2, 2.95, { trim: pale, side: .12, frame, glass: glassy, bars: k.lod ? [2, 1] : [5, 3], finish: SURF.LIMESTONE, d: .2 }); sashWindow(k, front(f.at(0, .18), f.at(w, .18)), s(u), .6, 2, 1.35, { trim: pale, side: .12, frame, glass: glassy, bars: [3, 1], finish: SURF.LIMESTONE, d: .14 }); if (!k.lod) ironRail(k, f, s(u) - 1, s(u) + 1, .34, .55, 1.4, iron, .2); }
  for (const e of [-1, 1]) for (const [a, b] of [[1.2, 1.95], [3.02, 3.46]]) for (let i = 0; i < 7; i++) { const l = [door + e * a, door + e * (i % 2 ? b - .14 : b)].sort((p, q) => p - q); slab(k, f, l[0], l[1], 0, i % 2 ? .28 : .4, .02 + i * .9, .02 + (i + 1) * .9 - .03, i % 2 ? lime : pale, { finish: SURF.LIMESTONE }); }
  for (const e of [-1, 1]) { const l = [door + e * 1.98, door + e * 3.6].sort((p, q) => p - q); slab(k, f, l[0], l[1], 0, 1.05, 0, 1.6, lime, { finish: SURF.ASHLAR }); slab(k, f, l[0] + .1, l[1] - .1, 0, .3, 5.05, 5.4, pale, { ...L, bottom: true }); }
  slab(k, f, door - 2.1, door + 2.1, 0, .5, 6.34, 6.8, pale, { ...L, bottom: true }); slab(k, f, door - .3, door + .3, .5, .64, 6.2, 6.85, lime, { ...L, bottom: true });
  k.wall(f.at(door - 1.15, .04), f.at(door + 1.15, .04), .7, 3, { wall: '#23231f', glass: '#4c5248', refl: .3, bay: 1.15, floor: 2.3, win: [.66, .8], recess: .08, bars: [1, 2], seed: 5 });
  slab(k, f, door - 1.2, door + 1.2, 0, .18, 3, 3.14, pale, L); k.wall(f.at(door - 1.15, .04), f.at(door + 1.15, .04), 3.14, 3.62, { wall: '#8d8676', glass: '#4b555a', refl: .35, bay: .38, floor: .48, win: [.84, .84], recess: .05, seed: 5 });
  slab(k, f, door - 1.2, door + 1.2, 0, .3, 3.62, 3.98, pale, { ...L, bottom: true });
  k.wall(f.at(door - 1.15, .04), f.at(door + 1.15, .04), 4.2, 6.34, { wall: frame, glass: glassy, refl: .35, bay: .77, floor: 1.07, win: [.88, .92], recess: .06, bars: [1, 1], seed: 5 });
  slab(k, f, door - 1.3, door + 1.3, 0, .95, 3.98, 4.2, iron, { bottom: true });
  ironRail(k, f, door - 1.28, door + 1.28, .9, 4.2, 1, iron, .16);
  for (const e of [-1, 1]) {
    ironRail(k, front(f.at(door + e * 1.27, .3), f.at(door + e * 1.27, .9)), 0, .6, 0, 4.2, 1, iron, .2);
    if (!k.lod) { const arc = Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI / 2; return xyz(f, door + e * 1.2, .05 + .8 * Math.sin(a), 3.2 + .8 * (1 - Math.cos(a))); }); for (let i = 0; i < 6; i++) beam(k, arc[i], arc[i + 1], .05, iron); for (const r of [.18, .3]) for (let i = 0; i < 10; i++) { const p = i / 10 * Math.PI * 2, q = (i + 1) / 10 * Math.PI * 2; beam(k, xyz(f, door + e * .62 + Math.cos(p) * r, .92, 4.72 + Math.sin(p) * r), xyz(f, door + e * .62 + Math.cos(q) * r, .92, 4.72 + Math.sin(q) * r), .035, iron); } }
  }
  for (let i = 0; i < 4; i++) slab(k, f, door - 1.5 - (3 - i) * .15, door + 1.5 + (3 - i) * .15, 0, .45 + (3 - i) * .3, i * .175, (i + 1) * .175, pale, { finish: SURF.GRANITE });
}

function rightWing(k) {
  const f = wallFrom([5.3, 14.7], [21.8, 14.7]), s = u => u - 5.3, bays = [8.1, 10.6, 13.1, 15.6, 18.1].map(s);
  bands(k, f, 0, f.L, true, [10.3, 13.7, 16.8].map(u => [s(u) - 1.35, s(u) + 1.35])); for (const a of [0, f.L - 1.15]) { quoin(k, f, a, a + 1.15, 7.8, 17.5); quoin(k, f, a, a + 1.15, 18.4, 20.7); }
  openings(k, f, bays, upper);
  for (const u of [9.6, 13.2, 16.9]) {
    const c = s(u);
    if (k.lod === 2) { pane(k, f, c - 1.1, c + 1.1, 8.9, 11.8, '#3b464c', { d: .05 }); continue; }
    sashWindow(k, f, c, 8.95, 2.1, 2.8, { trim: lime, side: .3, frame, glass: glassy, bars: k.lod ? [2, 1] : [5, 3], finish: SURF.LIMESTONE, d: .24 });
    slab(k, f, c - 1.5, c + 1.5, 0, .36, 12.05, 12.3, pale, { ...L, bottom: true }); balusters(k, f, c - 1.35, c + 1.35, 7.8, 1, .1, .32);
  }
  const g = k.lod === 2 ? f : front(f.at(0, .24), f.at(f.L, .24));
  for (const [i, u] of [10.3, 13.7, 16.8].entries()) {
    const c = s(u);
    if (k.lod === 2) { pane(k, f, c - .85, c + .85, .8, 4.6, '#2f3335', { d: .06 }); continue; }
    slab(k, f, c - 1.35, c - .92, 0, .4, 0, 5, pale, L); slab(k, f, c + .92, c + 1.35, 0, .4, 0, 5, pale, L); slab(k, f, c - .95, c + .95, 0, .3, 4.75, 5, pale, { ...L, bottom: true }); slab(k, f, c - 1.5, c + 1.5, 0, .62, 5, 5.28, pale, { ...L, bottom: true });
    k.wall(g.at(c - .92, .02), g.at(c + .92, .02), .85, 3.55, { wall: '#4a3527', glass: '#4f5250', refl: .3, bay: .92, floor: 2.7, win: [.68, .78], recess: .08, bars: [0, 1], seed: 5 });
    k.wall(g.at(c - .92, .02), g.at(c + .92, .02), 3.6, 4.76, { wall: '#4a3527', glass: '#4b555a', refl: .3, bay: .46, floor: 1.16, win: [.84, .86], recess: .05, seed: 5 });
    if (i === 1) { const n = k.lod ? 5 : 12, p = j => { const a = Math.PI * j / n; return [c - Math.cos(a) * 1.3, 5.28 + Math.sin(a) * 1.15]; }; k.poly([...Array.from({ length: n + 1 }, (_, j) => p(j))].map(([x, y]) => xyz(f, x, .34, y)), lime, SURF.LIMESTONE, flat(f)); for (let j = 0; j < n; j++) beam(k, xyz(f, p(j)[0], .4, p(j)[1]), xyz(f, p(j + 1)[0], .4, p(j + 1)[1]), .2, pale, L); }
    else { slab(k, f, c - .9, c + .9, .1, .26, 5.5, 6.7, pale, { ...L, bottom: true }); slab(k, f, c - .72, c + .72, .2, .3, 5.65, 6.55, lime, L); }
    for (let j = 0; j < 5; j++) slab(k, f, c - 1.3, c + 1.3, 0, .55 + (4 - j) * .3, j * .17, (j + 1) * .17, pale, { finish: SURF.GRANITE });
  }
}

function appleton(k) {
  const f = wallFrom([-26.1, -14.8], [-26.1, 14.7]), s = n => n + 14.8, sides = [-11.1, -8.6, -6.15, 6.5, 9, 11.55].map(s), c = s(.4);
  bands(k, f, 0, f.L, true, [[c - 1.92, c + 1.92]]); for (const [a, b] of [[0, 1.15], [f.L - 1.15, f.L], [s(-4.7), s(-3.9)], [s(4.7), s(5.5)]]) { quoin(k, f, a, b, 7.8, 17.5); quoin(k, f, a, b, 18.4, 20.7); }
  openings(k, f, sides, [...upper, second]); for (const x of sides) { lift(k, f, x, first); lift(k, f, x, cellar); }
  if (k.lod === 2) { pane(k, f, c - 1.6, c + 1.6, 12, 16.8, '#3b464c', { d: .05 }); pane(k, f, c - 1, c + 1, .5, 5.6, '#2f3335', { d: .06 }); return; }
  for (const [y, h] of [[18.65, 1.95], [8.4, 1.9]]) { for (const e of [-1, 0, 1]) windowIn(k, f, c + e * 1.02, y, e ? .72 : 1.05, h, { trim: pale, jamb: pale, bars: [1, 2] }); slab(k, f, c - 1.7, c + 1.7, 0, .31, y + h, y + h + .3, pale, { ...L, bottom: true }); slab(k, f, c - 1.7, c + 1.7, 0, .36, y - .24, y, pale, { ...L, bottom: true }); for (const e of [-1.55, -.6, .6, 1.55]) slab(k, f, c + e - .1, c + e + .1, 0, .27, y, y + h, pale, L); }
  for (const e of [-1, 1]) { windowIn(k, f, c + e * 1.2, 12, .62, 3, { trim: pale, jamb: pale, bars: [1, 3], sill: false }); slab(k, f, c + e * 1.2 - .5, c + e * 1.2 + .5, 0, .31, 15.1, 15.35, pale, { ...L, bottom: true }); for (const q of [-.42, .42]) slab(k, f, c + e * 1.2 + q - .1, c + e * 1.2 + q + .1, 0, .26, 11.85, 15.1, pale, L); }
  windowIn(k, f, c, 12, 1.4, 3.2, { trim: pale, jamb: pale, bars: [2, 3], sill: false });
  const n = k.lod ? 5 : 12, p = (j, r) => { const a = Math.PI * j / n; return [c - Math.cos(a) * r, 15.2 + Math.sin(a) * r]; };
  k.poly(Array.from({ length: n + 1 }, (_, j) => p(j, .75)).map(([x, y]) => xyz(f, x, .1, y)), '#3a464d', 0, flat(f));
  for (let j = 0; j < n; j++) beam(k, xyz(f, p(j, .92)[0], .1, p(j, .92)[1]), xyz(f, p(j + 1, .92)[0], .1, p(j + 1, .92)[1]), .28, pale, L);
  slab(k, f, c - 1.85, c + 1.85, 0, .28, 11.55, 11.85, pale, { ...L, bottom: true });
  for (const x of [s(-3), s(3.85)]) { windowIn(k, front(f.at(0, .1), f.at(f.L, .1)), x, 3.8, .7, 1.7, { trim: pale, jamb: base, bars: [1, 2] }); }
  for (const y of [8.9, 13.6]) windowIn(k, f, s(-3), y, .6, 1.4, { bars: [1, 1] });
  for (const e of [-1, 1]) slab(k, f, c + e * 1.6 - .32, c + e * 1.6 + .32, 0, .55, 0, 5.7, pale, L);
  slab(k, f, c - 2.1, c + 2.1, 0, .75, 5.7, 6.35, pale, { ...L, bottom: true });
  const T = [[c - 2.2, 6.35], [c + 2.2, 6.35], [c, 7.2]]; k.poly(T.map(([x, y]) => xyz(f, x, .7, y)), lime, SURF.LIMESTONE, flat(f));
  for (const e of [-1, 1]) k.poly([xyz(f, c + e * 2.3, 0, 6.35), xyz(f, c + e * 2.3, .85, 6.35), xyz(f, c, .85, 7.3), xyz(f, c, 0, 7.3)], pale, SURF.LIMESTONE, [f.u[0] * e * .4, 1, f.u[1] * e * .4]);
  for (const e of [-1, 1]) beam(k, xyz(f, c + e * 2.25, .72, 6.38), xyz(f, c, .72, 7.22), .16, pale, L);
  const D = front(f.at(0, .3), f.at(f.L, .3)); k.wall(D.at(c - 1.28, 0), D.at(c + 1.28, 0), .5, 3.6, { wall: '#4a3527', glass: '#4f5250', refl: .3, bay: 1.28, floor: 3.1, win: [.7, .78], recess: .08, bars: [0, 1], seed: 5 }); k.wall(D.at(c - 1.28, 0), D.at(c + 1.28, 0), 3.7, 5.7, { wall: '#4a3527', glass: '#4b555a', refl: .3, bay: .64, floor: 1, win: [.86, .88], recess: .05, seed: 5 });
  for (let j = 0; j < 3; j++) slab(k, f, c - 2.1, c + 2.1, 0, .8 + (2 - j) * .32, j * .165, (j + 1) * .165, pale, { finish: SURF.GRANITE });
}

function behind(k) {
  const f = wallFrom([21.9, -14.8], [-26.1, -14.8]), s = u => 21.9 - u;
  bands(k, f, 0, f.L, false);
  for (const u of [18.55, 16, 13.5, 11, 8.5, 1.35, -1.1, -3.7, -5.9, -8.5, -13.1, -15.8, -20.3, -23.1]) for (const [y, h] of [[18.65, 1.95], [13.6, 2.75]]) windowIn(k, f, s(u), y, 1.3, h, { bars: [2, 3], back: .1 });
  for (const u of [20.1, 13.5, 1.35, -1, -13.3, -15.9, -20.6, -23]) windowIn(k, f, s(u), 8.9, 1.3, 2.7, { bars: [2, 3], back: .1 });
  for (const u of [20.6, 8.5, -13.3, -20.6]) windowIn(k, f, s(u), 3.4, 1.3, 2.4, { bars: [2, 2], back: .1 });
  if (k.lod) return;
  for (const u of [6.2, -10.8, -18]) { const [x, z] = f.at(s(u), .1); k.cyl(x, z, .07, .07, 0, 22.2, '#5e6a62', { seg: 6 }); for (const y of [4, 9, 14, 19]) slab(k, f, s(u) - .13, s(u) + .13, 0, .18, y, y + .08, '#55605a'); }
}

function well(k) {
  const P = [[21.9, 2.3], [7.35, 2.3], [7.35, -4], [21.9, -4]], cream = '#d5cfc0';
  k.wall(at(21.9, 14.7), at(21.9, 2.3), 0, TOP, blank(brick)); k.wall(at(21.9, 2.3), at(21.9, -4), 0, 13.3, blank(brick)); k.wall(at(21.9, -4), at(21.9, -14.8), 0, TOP, blank(brick));
  k.cap(rect(7.35, 21.9, -4, 2.3), 12.7, '#77736a', SURF.MEMBRANE);
  const walls = [wallFrom(P[0], P[1]), wallFrom(P[1], P[2]), wallFrom(P[2], P[3])];
  walls.forEach(f => k.wall(f.a, f.b, 12.7, TOP, { wall: cream, finish: SURF.BRICK, blank: true }));
  k.wall(at(21.6, -4), at(21.6, 2.3), 12.7, 13.3, blank(dark)); k.cap(rect(21.6, 21.9, -4, 2.3), 13.3, lime);
  for (const [f, l] of [[walls[0], [2.4, 5.4, 8.4, 11.4]], [walls[1], [1.6, 4.6]], [walls[2], [3, 6, 9, 12]]]) for (const s of l) for (const y of [14, 18.7]) windowIn(k, f, s, y, 1.2, 2.2, { trim: '#b3ab9b', bars: [2, 2], back: .1 });
  const f = wallFrom([21.9, 14.7], [21.9, -14.8]);
  if (k.lod === 2) return;
  for (const [a, b] of [[0, 1.1], [f.L - 1.1, f.L]]) { slab(k, f, a, b, 0, .1, 7.2, 7.75, pale, L); slab(k, f, a, b, 0, .08, 17.6, 18.5, lime, L); }
}

const STACKS = [[-8.95, 6.03, 1.2, 1.04], [4.2, -5.5, 1.4, 2.1]];
function terrace(k) {
  const x0 = 21.9, x1 = 36.2, n0 = -22.4, n1 = 14.4, stairU = 24.15, stairN = 8.2, foot = 11.4, stone = '#a89e8b', floor = '#b0a48e', W = { finish: SURF.CONCRETE };
  const west = wallFrom([stairU, n1], [x1, n1]), south = wallFrom([x1, n1], [x1, n0]), east = wallFrom([x1, n0], [x0, n0]), north = wallFrom([x0, n0], [x0, -14.8]);
  for (const [f, top] of [[west, DECK + .1], [south, 3], [east, 3], [north, 3]]) {
    k.wall(f.a, f.b, 0, top, blank(dark));
    if (k.lod === 2) continue;
    slab(k, f, 0, f.L, 0, .06, 0, .3, stone, L);
    slab(k, f, f === west || f === south ? 0 : .34, f === west ? f.L - .36 : f.L, -.34, .06, f === west ? DECK : top, top + .1, '#9a9284', { ...L, bottom: true });
    if (top > 2.5) k.wall(f.at(f.L, -.3), f.at(0, -.3), DECK, top, blank('#5b352b'));
  }
  const side = wallFrom([stairU, stairN], [stairU, n1]), hatch = [stairU, 26.9, 6.9, n1 - .3];
  if (k.lod === 2) { k.cap(plan([[x0, stairN], [stairU, stairN], [stairU, n1], [x1, n1], [x1, n0], [x0, n0]]), DECK, floor); return k.wall(side.a, side.b, 0, DECK, blank(dark)); }
  const US = [x0, stairU, 26.95, 30.2, 33.3, x1], NS = [n0, -18, -13.6, -9.2, -4.8, -.4, 4, stairN, n1], tone = ['#b0a48e', '#aa9f8a', '#b4a993', '#ada18a', '#a79c89'];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (i || j < 7) k.cap(rect(US[i], US[i + 1], NS[j], NS[j + 1]), DECK, tone[(i * 3 + j * 7 + i * j) % 5]);
  k.wall(side.a, side.b, 0, DECK, blank(dark));
  k.prism(rect(...hatch), DECK, 2.95, { wall: floor, blank: true, ...W }, false); k.cap(rect(...hatch), 2.95, floor);
  const steps = k.lod ? 5 : 14, run = (foot - stairN) / steps, rise = DECK / steps;
  for (let i = 0; i < steps; i++) {
    const a = foot - i * run, y = i * rise;
    k.poly([V(x0, a, y), V(stairU, a, y), V(stairU, a, y + rise), V(x0, a, y + rise)], stone, SURF.CONCRETE, [-Z, 0, C]);
    k.poly([V(x0, a, y + rise), V(stairU, a, y + rise), V(stairU, a - run, y + rise), V(x0, a - run, y + rise)], floor, SURF.CONCRETE, [0, 1, 0]);
  }
  k.cap(rect(x0, stairU, foot, n1), .03, '#8a5a48', SURF.BRICK);
  if (k.lod) return;
  for (const u of [25.1, 26.2]) for (let i = 0; i < 12; i++) k.box(...at(u, 8.2 + i * .42), .62, .1, 2.95, 3.12, '#c9b3a8', { rot: A });
  for (const u of US.slice(1, 5)) k.cap(rect(u - .025, u + .025, n0 + .35, u < 27 ? 6.85 : n1 - .35), DECK + .012, '#8b816f');
  for (const n of NS.slice(1, 8)) k.cap(rect(n > 7 ? 26.95 : 21.95, x1 - .35, n - .025, n + .025), DECK + .015, '#8b816f');
  beam(k, V(22, 11.3, .95), V(22, 8.2, 3.2), .06, '#5f3a30', { metal: true });
  for (const [n, y] of [[11.3, .95], [8.2, 3.2]]) beam(k, V(21.9, n, y), V(22.03, n, y), .06, '#5f3a30', { metal: true });
  beam(k, V(21.9, -1, 5.7), V(23, -1, 5.5), .1, iron, { metal: true }); k.box(...at(23.05, -1), .07, 1.7, 5.1, 6.2, '#3a3d40', { rot: A, bottom: true });
  const c = at(23.42, -1); for (let i = 0; i < 10; i++) { const p = i / 5 * Math.PI, q = (i + 1) / 5 * Math.PI; beam(k, [c[0] + Math.cos(p) * .24, 5.36, c[1] + Math.sin(p) * .24], [c[0] + Math.cos(q) * .24, 5.36, c[1] + Math.sin(q) * .24], .035, '#a5482e'); }
}

function link(k) {
  const near = 1.8, low = 3.55, high = 4.15, end = -36.9, bend = -28.45, tan = '#a6937a', edge = '#b9b2a4', bay = { wall: '#4b4339', glass: '#3d4a4d', refl: .35, recess: .06, bars: [1, 0] };
  const y = u => high - (u + 4.2) / 6 * (high - low), parts = [[-4.2, -14.8, bend], [-1.85, bend, end]];
  for (const [u, a, b] of parts) {
    k.poly([V(u, a, y(u)), V(near, a, low), V(near, b, low), V(u, b, y(u))], tan, 0, [C * .1, 1, Z * .1]);
    k.poly([V(u, a, y(u) - .22), V(near, a, low - .22), V(near, b, low - .22), V(u, b, y(u) - .22)], '#6d6254', 0, [0, -1, 0]);
    if (!k.lod) for (let n = a - .3; n > b; n -= .62) { beam(k, V(u, n, y(u) + .02), V(near, n, low + .02), .08, '#8a7963'); for (const [w, h, d] of [[u, y(u), -1], [near, low, 1]]) k.poly([V(w, n - .045, h), V(w, n + .045, h), V(w, n + .045, h + .065), V(w, n - .045, h + .065)], '#8a7963', 0, [C * d, 0, Z * d]); }
  }
  k.poly([V(near, -14.8, low - .22), V(near, end, low - .22), V(near, end, low), V(near, -14.8, low)], edge, 0, [C, 0, Z]);
  k.poly([V(-4.2, -14.8, high - .22), V(-4.2, bend, high - .22), V(-4.2, bend, high), V(-4.2, -14.8, high)], edge, 0, [-C, 0, -Z]);
  k.poly([V(-1.85, end, y(-1.85) - .22), V(near, end, low - .22), V(near, end, low), V(-1.85, end, y(-1.85))], edge, 0, [Z, 0, -C]);
  const S = wallFrom([.7, -14.8], [.7, -31.6]), D = wallFrom([.7, -31.6], [.7, -36.5]), E = wallFrom([.7, -36.5], [-1.85, -36.5]), N = wallFrom([-3.6, bend], [-3.6, -14.8]);
  for (const f of [S, N]) {
    const top = f === S ? 3.5 : 3.9;
    if (k.lod === 2) { k.wall(f.a, f.b, 0, top, { wall: '#4b4339', blank: true }); continue; }
    k.wall(f.a, f.b, .75, top, { ...bay, bay: 1.68, floor: top - .75, win: [.9, .92] });
    slab(k, f, 0, f.L, -.1, .12, 0, .75, '#bdb6a8', { ...L, bottom: false });
    if (!k.lod) for (let s = 0; s <= f.L + .1; s += f.L / 5) slab(k, f, Math.max(0, s - .07), Math.min(f.L, s + .07), 0, .12, .75, top, edge);
  }
  k.wall(D.a, D.b, 0, 3.5, { ...bay, wall: '#5a4a3e', glass: '#3b3430', refl: .15, bay: 2.45, floor: 1.75, win: [.93, .93], bars: [0, 0] });
  k.wall(E.a, E.b, 0, 3.6, { ...bay, wall: '#5a4a3e', glass: '#3b3430', refl: .15, bay: 2.55, floor: 1.8, win: [.9, .92], bars: [0, 0] });
  if (!k.lod) for (const s of [6.72, 13.44]) { slab(k, S, s - .55, s + .55, 0, .16, 0, 2.9, edge); pane(k, S, s - .42, s + .42, .15, 2.75, '#59615f', { d: .17 }); slab(k, S, s - .8, s + .8, .1, .5, 0, .15, stoneStep, { finish: SURF.CONCRETE }); }
}
const stoneStep = '#a89e8b';

function crown(k) {
  const far = k.lod === 2, ring = [[-26.1, -14.8], [21.9, -14.8], [21.9, -4], [7.35, -4], [7.35, 2.3], [21.9, 2.3], [21.9, 14.7], [5.3, 14.7], [5.3, 14.1], [-10.6, 14.1], [-10.6, 14.7], [-26.1, 14.7]];
  if (far) k.cap(plan(ring), TOP - .1, tar, SURF.MEMBRANE); else k.roof(plan(ring), 23.85, { floor: tar, wall: '#55524e', height: .15, thick: .34, coping: '#5d5a56' });
  const cornice = (f, a, b, out) => {
    if (far) return slab(k, f, a, b, .004, .8 * out, 21.7, 22.4, lime, { bottom: true });
    slab(k, f, a, b, .004, 1.04 * out, 22.42, 22.47, '#77726a');
    slab(k, f, a, b, .004, .3 * out, 21.3, 21.62, lime, { ...L, bottom: true }); slab(k, f, a, b, .004, .9 * out, 21.98, 22.2, pale, { ...L, bottom: true }); slab(k, f, a, b, .004, 1.02 * out, 22.2, 22.42, pale, { ...L, bottom: true });
    if (!k.lod) for (let s = a + .3; s < b - .2; s += .72) slab(k, f, s, s + .3, .04, .74 * out, 21.62, 21.98, lime, { ...L, bottom: true });
  };
  cornice(wallFrom([-26.1, 14.7], [-10.6, 14.7]), 0, 15.5, 1); cornice(wallFrom([-10.6, 14.1], [5.3, 14.1]), 0, 15.9, 1); cornice(wallFrom([5.3, 14.7], [21.8, 14.7]), 0, 16.5, 1);
  cornice(wallFrom([-26.1, -14.8], [-26.1, 14.7]), 0, 30.53, 1); cornice(wallFrom([21.9, -14.8], [-26.1, -14.8]), 0, 48, .3);
  if (far) { for (const [u, n, w, d] of STACKS) k.box(...at(u, n), w, d, TOP - .2, 27.9, dark, { rot: A }); k.box(...at(-9, -1), 5, 3.4, TOP - .2, 25.6, copper, { rot: A }); return; }
  k.box(...at(-8.95, 5.6), 1.2, 1.9, TOP, 25.75, brick, { rot: A, ...B }); k.box(...at(-8.95, 5.18), 1.26, 1.1, 25.75, 25.85, '#9c9282', { rot: A, bottom: true });
  k.box(...at(4.2, -5.5), 1.4, 2.1, TOP, 26.1, brick, { rot: A, ...B });
  for (const [i, [u, n, w, d]] of STACKS.entries()) {
    const y = i ? 26.1 : 25.75;
    k.box(...at(u, n), w, d, y, 27.7, i ? '#57382f' : brick, { rot: A, ...B }); k.box(...at(u, n), w + .14, d + .14, 27.7, 27.9, '#7d766b', { rot: A, bottom: true }); k.cap(rect(u - w / 2 + .22, u + w / 2 - .22, n - d / 2 + .22, n + d / 2 - .22), 27.91, '#1d1c1b');
  }
  k.box(...at(6.35, -3.55), 1.05, 1.5, TOP, 25.7, '#3d3f43', { rot: A }); k.box(...at(6.35, -3.55), 1.15, 1.6, 25.7, 25.8, '#55585c', { rot: A, bottom: true });
  for (const [u, n, w, d, h] of [[-9, -1, 4.2, 2.9, .75], [0, -.7, 2.5, 2.1, .55]]) {
    k.prism(rect(u - w / 2, u + w / 2, n - d / 2, n + d / 2), 23.85, 24.55, { wall: copper, blank: true, finish: SURF.COPPER }, copper);
    k.pitched(rect(u - w / 2 + .22, u + w / 2 - .22, n - d / 2 + .22, n + d / 2 - .22), 24.56, 24.56 + h, '#53666a', { hip: .5, eaves: 0 });
    if (!k.lod) for (const g of [-1, 1]) { for (let i = 1; i < w / .6; i++) { const a = u - w / 2 + i * .6, e = Math.min(1, (w / 2 - Math.abs(a - u)) / (d / 2)); if (e < .3) continue; const p = at(a, n + g * (d / 2 - .24)), q = at(a, n + g * d / 2 * (1 - e)); beam(k, [p[0], 24.6, p[1]], [q[0], 24.58 + h * e, q[1]], .05, copper); } }
  }
  k.box(...at(-14, -9.85), 2, 3.9, 23.85, 24.6, '#45423e', { rot: A }); k.box(...at(-14, 8.2), 2, 3.2, 23.85, 24.6, '#45423e', { rot: A });
  k.box(...at(3.1, 6.8), 1.1, 1.1, 23.85, 24.5, '#6d665c', { rot: A }); k.cyl(...at(3.1, 6.8), .3, .3, 24.5, 24.85, '#8a7a66', { seg: 10 }); k.box(...at(-15, 4), 1, .7, 23.85, 24.45, '#b3aea6', { rot: A });
  k.cyl(...at(-11.7, -7.5), .45, .45, 23.85, 24.7, copper, { seg: 12, finish: SURF.COPPER }); k.dome(...at(-11.7, -7.5), .75, 24.7, .6, '#7fa394', { seg: 12, rings: 4, finish: SURF.COPPER });
  if (!k.lod) for (const [u, n] of [[-20, -4], [-18, 3], [-2, -9], [10, 9], [17, 6], [16, -7], [-22, 10], [1, 9]]) k.cyl(...at(u, n), .14, .14, 23.85, 24.3, '#6c6a64', { seg: 7 });
}

function build(k) {
  if (k.lod === 2) {
    const f = blank(brick);
    k.wall(at(-26.1, 14.7), at(-10.6, 14.7), 0, TOP, f); k.wall(at(5.3, 14.7), at(21.9, 14.7), 0, TOP, f); k.wall(at(-26.1, -14.8), at(-26.1, 14.7), 0, TOP, f); k.wall(at(21.9, -14.8), at(-26.1, -14.8), 0, TOP, f);
  } else for (const [a, b] of [[[-26.1, 14.7], [-10.6, 14.7]], [[5.3, 14.7], [21.9, 14.7]], [[-26.1, -14.8], [-26.1, 14.7]], [[21.9, -14.8], [-26.1, -14.8]]]) k.wall(at(...a), at(...b), 0, TOP, blank(brick));
  for (const [y0, y1] of [[0, 7.75], [16.8, TOP]]) { k.wall(at(-10.6, 14.7), at(-10.6, 14.1), y0, y1, blank(brick)); k.wall(at(5.3, 14.1), at(5.3, 14.7), y0, y1, blank(brick)); }
  leftWing(k); centre(k); rightWing(k); appleton(k); behind(k); well(k); crown(k); terrace(k); link(k);
}

const outline = [plan([[-26.2, -14.9], [21.95, -14.9], [21.95, 14.75], [-26.2, 14.75]]), plan([[21.95, -22.45], [36.25, -22.45], [36.25, 14.45], [24.15, 14.45], [24.15, 11.4], [21.95, 11.4]]), plan([[-4.2, -28.45], [-1.85, -28.45], [-1.85, -36.9], [1.8, -36.9], [1.8, -14.9], [-4.2, -14.9]])];
export const franklinUnion = [{ name: 'Franklin Union', home: 'southend', wide: true, ghost: true, outline, height: 27.9, error: [.12, .6, 2.8], build }];
