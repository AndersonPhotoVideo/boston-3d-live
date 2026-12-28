import { SURF, tidy, beam, disc, inside } from './kit.js';
import { Frame } from './stonework.js';
import { Masonry, word } from './masonry.js';
import { archBand } from './theatres-parts.js';
import { ironRail } from './wall-parts.js';
import { flag, xyz } from './shop-parts.js';
import { spec, line, holes, extrude, elevation, lining, splay, keystone, capEnd } from './punched.js';

const deg = Math.atan2(-25.3, 18.9) * 180 / Math.PI, F = new Frame([-367.9, 403], deg);
const buff = '#bb8b3d', panel = '#a67a34', red = '#8a5243', stone = '#c0b6a0', granite = '#969084', roofing = '#4d4e50', iron = '#24272a', verdigris = '#8fb3a4', white = '#dcdcd6';
const brick = spec(buff), rear = spec(red), lime = spec(stone, SURF.LIMESTONE), ash = { finish: SURF.LIMESTONE };
const U0 = .15, U1 = 31.4, HALL = 6.6, HALE = 25.1, N0 = .15, NF = -.1, STEP = 15.7, UB = 1.55, NB = 27.1;
const [EA, EB] = [F.xz(U1, N0), F.xz(28.1, NB)], EL = Math.hypot(EB[0] - EA[0], EB[1] - EA[1]), eastAt = n => U1 - (U1 - 28.1) * (n - N0) / (NB - N0);
const east = new Frame(EA, Math.atan2(EB[1] - EA[1], EB[0] - EA[0]) * 180 / Math.PI);
const EAVE = 13.2, CORN = 14.98, TOP = 16.1, DECK = 15.3, COURT = 13.3, WING = 16.5;
const CORNICE = [[0, 0], [.09, 0], [.09, .1], [.05, .12], [.05, .92], [.15, 1], [.15, 1.12], [.3, 1.2], [.52, 1.27], [.56, 1.42], [.68, 1.64], [.68, 1.74], [0, 1.78]];
const BELT = [[0, 0], [.08, 0], [.08, .3], [.16, .36], [.2, .46], [0, .5]];
const path = [[UB, NB], [UB, STEP], [U0, STEP], [U0, N0], [HALL, N0], [HALL, NF], [HALE, NF], [HALE, N0], [U1, N0], [eastAt(1.6), 1.6]];
const DOORS = [8.55, 23.15], PAIRS = [12, 15.85, 19.7], LEFT = [1.8, 3.65, 5.5], RIGHT = [26.2, 28.05, 29.9];

function portal(M, c, lettered) {
  const k = M.k, at = NF - .34, w = 1.5, stone = lettered ? '#b5a483' : '#ccc6b8', arch = { c, w: 1.94, y0: .3, y1: 4.05, arch: true };
  if (k.lod === 2) {
    M.block('S', NF, c - w, c + w, 0, .34, 0, 5.75, stone, ash);
    return extrude(M, 'S', at, c, [[-.97, 0], [.97, 0], [.97, 3.1], [.6, 3.85], [-.6, 3.85], [-.97, 3.1]], 0, .05, '#2b2a29');
  }
  M.band('S', at, c - w, c + w, 0, 5.3, lime, [arch]);
  for (const [t, s] of [[c - w, 'W'], [c + w, 'E']]) M.plain(s, t, at, NF, 0, 5.3, lime);
  lining(M, 'S', at, arch, .95, stone, SURF.LIMESTONE);
  M.block('S', at, c - 1.3, c + 1.3, 0, .62, 0, .15, granite, { finish: SURF.GRANITE });
  M.block('S', at, c - 1.12, c + 1.12, 0, .3, .15, .3, granite, { finish: SURF.GRANITE });
  const f = line(M, 'S', at), leaf = lettered ? '#33302c' : '#4a4640';
  extrude(M, 'S', at + .9, c, [[-.99, .3], [.99, .3], [.99, 3.08], ...Array.from({ length: 9 }, (_, i) => [Math.cos((i + .5) / 9 * Math.PI) * .99, 3.08 + Math.sin((i + .5) / 9 * Math.PI) * .99]), [-.99, 3.08]], 0, .02, '#2a3238');
  M.block('S', at, c - .97, c + .97, -.88, -.76, 2.9, 3.08, leaf, { bottom: true });
  for (const s of [-1, 1]) {
    const a = c + s * .485;
    M.block('S', at, a - .47, a + .47, -.88, -.8, .3, 2.9, leaf);
    M.block('S', at, a - .3, a + .3, -.8, -.77, 1.35, 2.65, '#394851');
    M.block('S', at, a - .3, a + .3, -.8, -.76, .5, 1.15, '#3f3a34');
    if (!k.lod) M.block('S', at, c + s * .1 - .025, c + s * .1 + .025, -.8, -.7, 1.2, 1.6, '#a58a52');
  }
  M.block('S', NF, c - w - .06, c + w + .06, 0, .44, 5.3, 5.62, stone, { ...ash, bottom: true });
  M.block('S', NF, c - w - .22, c + w + .22, 0, .95, 5.62, 5.82, stone, { ...ash, bottom: true });
  M.block('S', NF, c - w - .3, c + w + .3, 0, 1.05, 5.82, 5.94, stone, { ...ash, bottom: true });
  for (const s of [-1, 1]) {
    const b = c + s * 1.24;
    extrude(M, s > 0 ? 'E' : 'W', b + s * .17, at - .2, [[.2, 4.15], [-.05, 4.2], [-.3, 5.62], [.2, 5.62]], -.34, 0, stone, SURF.LIMESTONE, true);
    if (!k.lod) for (const y of [4.12, 5.05]) M.block('S', at, b - .21, b + .21, 0, y < 5 ? .18 : .4, y, y + .1, stone, { bottom: true });
    if (!k.lod) for (const j of [-1, 0, 1]) M.block('S', at, b + j * .1 - .03, b + j * .1 + .03, .2, .36, 4.3, 5, stone);
    M.block('S', at, c + s * 1.24 - .09, c + s * 1.24 + .09, .1, .28, 2.3, 2.75, '#2c2e30', { bottom: true });
    if (!k.lod) {
      const [x, , z] = M.at('S', at, c + s * 1.24, .19, 0);
      k.cyl(x, z, .15, .03, 2.75, 2.98, iron, { seg: 6 }); k.cyl(x, z, .03, .1, 2.1, 2.3, iron, { seg: 6 });
      M.block('S', at, c + s * 1.24 - .03, c + s * 1.24 + .03, 0, .12, 2.5, 2.56, iron, { bottom: true });
      M.block('S', at, c + s * 1.24 - .06, c + s * 1.24 + .06, .28, .3, 2.36, 2.7, '#e6d6ac');
    }
  }
  if (!k.lod) archBand(k, f, c, 3.08, .97, 1.2, 0, .08, stone, { finish: SURF.LIMESTONE, seg: 16 });
  if (!k.lod) for (const s of [-1, 1]) M.block('S', at, c + s * 1.085 - .115, c + s * 1.085 + .115, 0, .08, .3, 3.08, stone, ash);
  keystone(M, 'S', at, arch, stone, { w: .3, rise: .5, out: .2 });
  if (lettered) {
    M.block('S', at, c - 1, c + 1, 0, .07, 4.62, 5.06, '#4c4a42', { bottom: true });
    if (!k.lod) M.letters('S', at, c, 4.84, 1.92, .38, .1, word('DISTRICT COURT', '700 $px Georgia, serif', '#d9cfae', { spacing: .08 }), { px: 512, glow: .06 });
  }
  const g = line(M, 'S', NF);
  ironRail(k, g, c - 1.5, c + 1.5, .96, 5.94, .92, iron, .16);
  for (const s of [-1, 1]) {
    M.block('S', NF, c + s * 1.5 - .035, c + s * 1.5 + .035, .925, .995, 5.94, 6.95, iron);
    beam(k, xyz(g, c + s * 1.5, .06, 6.83), xyz(g, c + s * 1.5, .96, 6.83), .05, iron); beam(k, xyz(g, c + s * 1.5, .06, 6.06), xyz(g, c + s * 1.5, .96, 6.06), .04, iron);
    if (!k.lod) for (let j = 1; j < 6; j++) beam(k, xyz(g, c + s * 1.5, j * .16, 5.96), xyz(g, c + s * 1.5, j * .16, 6.83), .028, iron);
  }
}

function aedicule(M, c) {
  const k = M.k;
  if (k.lod === 2) return extrude(M, 'S', NF, c, [[-.95, 9.75], [.95, 9.75], [0, 10.5]], 0, .3, stone);
  for (const s of [-1, 1]) {
    M.block('S', NF, c + s * .74 - .17, c + s * .74 + .17, 0, .16, 5.94, 9.55, stone, ash);
    M.block('S', NF, c + s * .74 - .15, c + s * .74 + .15, .1, .3, 9.2, 9.62, stone, { ...ash, bottom: true });
  }
  M.block('S', NF, c - .95, c + .95, 0, .2, 9.5, 9.75, stone, { ...ash, bottom: true });
  M.block('S', NF, c - 1.08, c + 1.08, 0, .4, 9.75, 9.9, stone, { ...ash, bottom: true });
  extrude(M, 'S', NF, c, [[-1, 9.9], [1, 9.9], [0, 10.42]], 0, .22, stone, SURF.LIMESTONE);
  for (const s of [-1, 1]) extrude(M, 'S', NF, c + s * .55, [[s * .58, 9.88], [s * .58, 10], [-s * .55, 10.6], [-s * .55, 10.45]], 0, .4, stone, SURF.LIMESTONE);
}

function crest(M) {
  const k = M.k, c = 15.85, at = NF, put = (pts, d, col = stone) => extrude(M, 'S', at, c, pts, -.36, d, col, SURF.LIMESTONE, true), round = (r, y) => Array.from({ length: 11 }, (_, i) => [Math.cos(i / 10 * Math.PI) * r, y + Math.sin(i / 10 * Math.PI) * r]);
  put([[-2.5, CORN - .1], [2.5, CORN - .1], [2.5, 16.35], [-2.5, 16.35]], .1);
  put([[-1, 16.35], [1, 16.35], ...round(1, 16.95)], .14);
  for (const s of [-1, 1]) put([[s * .9, 16.35], [s * 2.1, 16.35], [s * 1.85, 16.62], [s * 1.35, 16.72], [s * .98, 17.15]], .08);
  extrude(M, 'S', at, c, [[-.95, 15.1], [.95, 15.1], [.95, 17.6], [0, 18], [-.95, 17.6]], -.9, -.12, verdigris, SURF.COPPER);
  if (k.lod !== 2) extrude(M, 'N', at + .9, c, [[-.95, 15.3], [.95, 15.3], [.95, 17.6], [0, 18], [-.95, 17.6]], -.3, 0, verdigris, SURF.COPPER);
  const f = line(M, 'S', at), y = 16.75;
  archBand(k, f, c, y, .72, .98, .1, .3, '#c1b8a4', { finish: SURF.LIMESTONE, seg: 26, a0: 0, a1: Math.PI * 2 });
  disc(k, ...xyz(f, c, .17, y), .73, f.n, '#6f8a80', { seg: 24 });
  if (k.lod) return;
  disc(k, ...xyz(f, c, .21, y), .5, f.n, '#a99b78', { seg: 20 }); disc(k, ...xyz(f, c, .25, y), .3, f.n, '#6f8a80', { seg: 16 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; M.block('S', at, c + Math.cos(a) * .85 - .07, c + Math.cos(a) * .85 + .07, .28, .37, y + Math.sin(a) * .85 - .07, y + Math.sin(a) * .85 + .07, stone, { bottom: true }); }
  extrude(M, 'S', at, c, [[-.2, 17.7], [.2, 17.7], [.3, 18.05], [0, 18.35], [-.3, 18.05]], -.2, .3, stone, SURF.LIMESTONE);
  for (const s of [-1, 1]) {
    for (const [u, v, r] of [[1.45, 16.35, .27], [1.95, 16.05, .22], [1.5, 15.75, .2], [2.15, 15.65, .15], [1.15, 15.4, .16]]) { archBand(k, f, c + s * u, v, r * .55, r, .06, .2, stone, { finish: SURF.LIMESTONE, seg: 10, a1: Math.PI * 2 }); disc(k, ...xyz(f, c + s * u, .19, v), r * .3, f.n, stone, { seg: 8 }); }
    beam(k, xyz(f, c + s * 1.1, .14, 15.95), xyz(f, c + s * 2.25, .14, 15.35), .12, stone);
  }
}

function swag(M, c, carved) {
  M.block('S', NF, c - 1.12, c + 1.12, 0, .06, 10.02, 10.62, stone, ash);
  if (M.k.lod || !carved) return;
  const f = line(M, 'S', NF);
  for (const s of [-1, 0, 1]) for (let i = 0; i < 6; i++) { const t = (i + .5) / 6 * 2 - 1; disc(M.k, ...xyz(f, c + s * .68 + t * .3, .1, 10.42 - (1 - t * t) * .2), .075, f.n, i % 2 ? '#bdb39e' : '#a89d87', { seg: 8 }); }
}

function base(M, side, at, c0, c1, windows) {
  const k = M.k, rough = { finish: SURF.GRANITE };
  if (k.lod === 2) return M.block(side, at, c0, c1, 0, .1, 0, 1.15, granite, rough);
  let a = c0;
  for (const [c, w] of [...windows].sort((p, q) => p[0] - q[0])) {
    M.block(side, at, a, c - w / 2, 0, .12, 0, 1.02, granite, rough);
    M.block(side, at, c - w / 2, c + w / 2, 0, .12, .84, 1.02, granite, { ...rough, bottom: true }); M.block(side, at, c - w / 2, c + w / 2, 0, .12, 0, .22, granite, rough);
    extrude(M, side, at, c, [[-w / 2, .22], [w / 2, .22], [w / 2, .84], [-w / 2, .84]], 0, .02, '#23282b');
    if (!k.lod) for (let i = 1; i < Math.round(w / .22); i++) M.block(side, at, c - w / 2 + i * .22 - .022, c - w / 2 + i * .22 + .022, .05, .08, .22, .84, '#55585a');
    a = c + w / 2;
  }
  M.block(side, at, a, c1, 0, .12, 0, 1.02, granite, rough);
  M.block(side, at, c0, c1, 0, .18, 1.02, 1.16, stone, { ...ash, bottom: true });
}

const cooler = (M, side, at, c, y) => { if (!M.k.lod) M.block(side, at, c - .3, c + .3, -.2, .3, y + .02, y + .42, white, { bottom: true }); };

function facade(M) {
  const k = M.k, o = { sill: stone, frame: '#55626c' }, wing = c => [holes(c, 1.16, 1.95, 4.95), holes(c, 1.16, 6.75, 9.65), holes(c, 1.16, 11, 12.75)];
  for (const [a, b, c] of [[U0, HALL, LEFT], [HALE, U1, RIGHT]]) {
    const rows = wing(c); if (c === RIGHT) Object.assign(rows[0][0], { w: 1, y1: 4 });
    elevation(M, 'S', N0, a, b, 0, EAVE, brick, rows, o);
    if (k.lod < 2) for (const h of rows[0].concat(rows[1])) keystone(M, 'S', N0, h, stone);
    if (!k.lod) for (const h of rows[2]) M.block('S', N0, h.c - .5, h.c + .5, 0, .05, 10.12, 10.6, panel, { finish: SURF.BRICK, bottom: true });
    base(M, 'S', N0, a, b, c.map(v => [v, 1.1]));
  }
  const pair = (y0, y1) => holes(PAIRS, 2.6, y0, y1, { lights: 2 }), lone = (y0, y1) => holes(DOORS, 1.12, y0, y1);
  const arches = DOORS.map(c => ({ c, w: 2.2, y0: 0, y1: 4.3, sill: null, fill: null, back: .05, far: '#2b2a29' })), rows = [[...pair(1.95, 4.95), ...arches], [...pair(6.75, 9.65), ...holes(DOORS, 1.12, 5.94, 9.3, { sill: null })], [...pair(11, 12.75), ...lone(11, 12.75)]];
  elevation(M, 'S', NF, HALL, HALE, 0, EAVE, brick, rows, o);
  M.plain('W', HALL, NF, N0, 0, EAVE, brick); M.plain('E', HALE, NF, N0, 0, EAVE, brick);
  for (const c of DOORS) { portal(M, c, c > 20); aedicule(M, c); }
  if (k.lod < 2) {
    for (const h of rows[0].slice(0, 3)) splay(M, 'S', NF, h, stone, { rise: .5, flare: .16 });
    PAIRS.forEach((c, i) => swag(M, c, i !== 1));
    for (const [a, b] of [[HALL, 7.55], [9.55, 10.42], [13.58, 14.27], [17.43, 18.12], [21.28, 22.15], [24.15, HALE]]) M.block('S', NF, a, b, 0, .13, 6.36, EAVE, buff, { finish: SURF.BRICK });
    for (const [a, b] of [[HALL, 7.05], [10.05, 21.65], [24.65, HALE]]) base(M, 'S', NF, a, b, PAIRS.filter(c => c > a && c < b).map(c => [c, 2.2]));
    M.block('S', NF, 17.45, 18.15, 0, .07, 2.5, 3.6, '#5b4d38', { metal: true });
    for (const [c, y] of [[12.6, 6.75], [16.5, 6.75], [20.3, 6.75], [12.6, 11], [15.2, 11], [20.3, 11]]) cooler(M, 'S', NF, c, y);
    for (const [c, y] of [[5.5, 11], [28.05, 6.75], [26.2, 11]]) cooler(M, 'S', N0, c, y);
  }
  crest(M);
  if (k.lod) return;
  const f = line(M, 'S', NF), c = DOORS[0];
  beam(k, xyz(f, c, .95, 6.1), xyz(f, c, 3.4, 8), .07, '#d8d3c4');
  flag(k, f, c, 1.75, 6.75, 1.25, 1.6);
}

function harvard(M) {
  const k = M.k, o = { sill: stone, frame: '#55626c' }, all = [1.95, 4.9, 7.7, 10.6, 13.4], rows = [[...holes([1.95, 4.9, 7.7], 1.16, 1.95, 4.95), ...holes([10.6], .56, 2.4, 4.7), ...holes([13.3], 2.7, 1.95, 4.95, { lights: 3 })], holes(all, 1.16, 6.75, 9.65), holes(all, 1.16, 11, 12.75)];
  elevation(M, 'W', U0, N0, STEP, 0, EAVE, brick, rows, o);
  M.plain('N', STEP, U0, UB, 0, TOP, brick);
  base(M, 'W', U0, N0, STEP, all.map(c => [c, c === 10.6 ? .6 : 1.1]));
  const lone = [16.65, 19.5, 22, 25.4], small = { c: 24.1, w: 2.5, y0: 0, y1: 2.7, sill: null, far: white, fill: (h, d) => door(h, d, 2.7) }, big = { c: 20.6, w: 3, y0: 0, y1: 4.3, sill: null, far: white, fill: (h, d) => door(h, d, 3.7) }, side = { c: 16.75, w: 1.05, y0: .1, y1: 3.1, sill: null, far: '#2b2c2c', back: .5, fill: (h, d) => M.block('W', UB, h.c - h.w / 2, h.c + h.w / 2, -d - .1, -d, .1, 3.1, '#2f302f') };
  function door(h, d, top) {
    M.block('W', UB, h.c - h.w / 2, h.c + h.w / 2, -d - .1, -d, 0, top, white);
    if (top < h.y1) M.pane('W', UB, h.c - h.w / 2, h.c + h.w / 2, top, h.y1, { back: d, frame: '#c9c9c2', bars: [7, 0] });
    if (k.lod) return;
    const n = Math.round(top / .62);
    for (let i = 1; i < n; i++) M.block('W', UB, h.c - h.w / 2, h.c + h.w / 2, -d, -d + .02, i * top / n - .015, i * top / n + .015, '#a9aaa5');
    if (top < 3) for (const t of [-.9, -.3, .3, .9]) M.block('W', UB, h.c + t - .2, h.c + t + .2, -d, -d + .03, 1.95, 2.3, '#39434a');
    else for (const t of [-.3, .3]) M.block('W', UB, h.c + t - .18, h.c + t + .18, -d, -d + .03, 1.6, 2, '#39434a');
  }
  const low = [[small, big, side], holes(lone, 1.16, 6.75, 9.65), holes(lone, 1.16, 11, 12.75)];
  elevation(M, 'W', UB, STEP, NB, 0, EAVE, brick, low, o);
  if (k.lod === 2) return;
  for (const h of [...rows[0], ...rows[1]]) keystone(M, 'W', U0, h, stone);
  for (const h of low[1]) keystone(M, 'W', UB, h, stone);
  if (!k.lod) { for (const c of all) M.block('W', U0, c - .5, c + .5, 0, .05, 10.12, 10.6, panel, { finish: SURF.BRICK, bottom: true }); for (const c of lone) M.block('W', UB, c - .5, c + .5, 0, .05, 10.12, 10.6, panel, { finish: SURF.BRICK, bottom: true }); }
  for (const [h, w, hood] of [[big, .34, .5], [side, .26, .3]]) {
    const l = h.c - h.w / 2, r = h.c + h.w / 2;
    for (const [a, b] of [[l - w, l], [r, r + w]]) M.block('W', UB, a, b, 0, .14, 0, h.y1, stone, ash);
    M.block('W', UB, l - w, r + w, 0, .16, h.y1, h.y1 + hood, stone, { ...ash, bottom: true });
    M.block('W', UB, l - w - .14, r + w + .14, 0, .42, h.y1 + hood, h.y1 + hood + .2, stone, { ...ash, bottom: true });
  }
  for (const [c, y, at] of [[10.6, 6.75, U0], [7.7, 6.75, U0], [10.6, 11, U0], [4.9, 11, U0], [19.5, 6.75, UB], [22, 6.75, UB], [16.65, 11, UB]]) cooler(M, 'W', at, c, y);
  if (!k.lod) for (const [at, c] of [[UB, 18.35], [U0, 9]]) {
    const f = line(M, 'W', at);
    beam(k, xyz(f, -c, 0, 3.2), xyz(f, -c, 1.1, 3.2), .06, iron); beam(k, xyz(f, -c, .02, 2.2), xyz(f, -c, 1, 3.18), .05, iron);
  }
}

function back(M) {
  const k = M.k, o = { frame: '#6c706f', sill: '#a89e8e' }, tall = c => holes(c, 1.1, 2, 4.9, { arch: true }), mid = c => holes(c, 1.1, 6.6, 8.9), up = c => holes(c, 1.1, 10.7, 12.4);
  elevation(M, 'N', NB, UB, 14.95, 0, DECK, rear, [tall([3.6, 6.6, 9.6, 12.8]), mid([3.6, 6.6, 9.6, 12.8]), up([3.6, 6.6, 9.6, 12.8])], o);
  elevation(M, 'N', NB, 14.95, 20.65, 0, COURT, rear, [[...holes([16.4], 1.1, .1, 2.4, { sill: null, far: '#4a4038', fill: (h, d) => M.block('N', NB, h.c - .55, h.c + .55, -d - .08, -d, .1, 2.4, '#55493f') })], [...holes([19.2], 1, 9.1, 11.2, { sill: null, far: '#4a4038', fill: (h, d) => M.block('N', NB, h.c - .5, h.c + .5, -d - .08, -d, 9.1, 11.2, '#55493f') }), ...holes([16.6], 1, 9.4, 11.1)]], o);
  elevation(M, 'N', NB, 20.65, 28.1, 0, WING, rear, [tall([22.6, 25.8]), mid([22.6, 25.8]), up([22.6, 25.8])], o);
  const E = new Masonry(east, k);
  const col = [4.2, 7.4, 10.6, 13.8, 17, 20.2, 23.6];
  elevation(E, 'S', 0, 0, 1.45, 0, EAVE, brick, []);
  elevation(E, 'S', 0, 1.45, 15.65, 0, DECK, rear, [holes(col.slice(0, 4), .95, 10.9, 12.5)], o);
  elevation(E, 'S', 0, 15.65, EL, 0, WING, rear, [holes([17.4, 20.4, 23.8], .95, 6.6, 8.8), holes([17.4, 20.4, 23.8], .95, 10.9, 12.5)], o);
  M.plain('S', STEP, 20.65, eastAt(STEP), DECK, WING, rear);
  elevation(M, 'E', 10.95, 10.1, STEP - .4, COURT, DECK, rear, []);
  elevation(M, 'N', 10.1, 10.95, 20.65, COURT, DECK, rear, [holes([12.6, 15.8, 19], 1, 13.8, 14.9)], { ...o, sill: null });
  elevation(M, 'E', 14.95, STEP - .4, NB, COURT, DECK, rear, [holes([18.5, 21.5], 1, 13.8, 14.9)], { ...o, sill: null });
  elevation(M, 'W', 20.65, 10.1, STEP, COURT, DECK, rear, []);
  elevation(M, 'W', 20.65, STEP, NB, COURT, WING, rear, [holes([17.3, 19.6, 21.9, 24.2], .95, 14, 15.3)], { ...o, sill: null });
  M.plain('S', STEP - .4, 10.95, 14.95, COURT, DECK, rear);
  if (k.lod === 2) return;
  const step = { bottom: true, metal: true }, f = line(M, 'N', NB), p = (u, d, y) => xyz(f, -u, d, y);
  for (const [a, b, y] of [[18.3, 20.4, 9], [14.9, 16.6, 5.7], [18.3, 20.4, 2.6]]) {
    M.block('N', NB, a, b, .02, 1.7, y - .1, y, '#4b4e50', step);
    for (const [q, r] of [[[a, 1.7], [b, 1.7]], [a < 16 ? [a, 0] : [b, 0], a < 16 ? [a, 1.7] : [b, 1.7]]]) for (const h of [.5, 1]) beam(k, p(...q, y + h), p(...r, y + h), .05, '#4b4e50');
    for (const u of [a + .05, b - .05]) M.block('N', NB, u - .04, u + .04, 1.6, 1.68, 0, y + 1, '#4b4e50');
  }
  for (const [u0, y0, u1, y1, d] of [[18.3, 9, 16.6, 5.7, 1.25], [16.6, 5.7, 18.3, 2.6, .45], [20.35, 2.6, 22.4, 0, 1.25]]) {
    for (const e of [-.4, .4]) { beam(k, p(u0, d + e, y0 - .05), p(u1, d + e, y1 - .05), .09, '#4b4e50'); beam(k, p(u0, d + e, y0 + .95), p(u1, d + e, y1 + .95), .045, '#4b4e50'); }
    if (!k.lod) for (let i = 1; i < 12; i++) { const t = i / 12, u = u0 + (u1 - u0) * t; M.block('N', NB, u - .13, u + .13, d - .4, d + .4, y0 + (y1 - y0) * t - .04, y0 + (y1 - y0) * t, '#5a5d5f', { bottom: true }); }
  }
}

const main = [[U0, N0], [HALL, N0], [HALL, NF], [HALE, NF], [HALE, N0], [U1, N0], [eastAt(STEP), STEP], [20.65, STEP], [20.65, 10.1], [10.95, 10.1], [10.95, STEP - .4], [14.95, STEP - .4], [14.95, NB], [UB, NB], [UB, STEP], [U0, STEP]];
function top(M) {
  const k = M.k;
  k.cap(tidy(F.ring(main)), DECK, roofing, SURF.MEMBRANE);
  k.cap(tidy(F.ring([[20.65, STEP], [eastAt(STEP), STEP], [28.1, NB], [20.65, NB]])), WING, roofing, SURF.MEMBRANE);
  k.cap(tidy(F.ring([[10.95, 10.1], [20.65, 10.1], [20.65, NB], [14.95, NB], [14.95, STEP - .4], [10.95, STEP - .4]])), COURT, '#45474a', SURF.MEMBRANE);
  const lip = { finish: SURF.LIMESTONE, bottom: true }, front = [['S', N0, U0, HALL], ['S', NF, HALL, HALE], ['S', N0, HALE, U1], ['W', U0, N0, STEP], ['W', UB, STEP, NB]];
  for (const [s, at, a, e] of front) {
    const b = e === NB || e === U1 ? e - .03 : e;
    M.block(s, at, a, b, -.34, 0, EAVE, TOP, buff, { finish: SURF.BRICK });
    M.block(s, at, a, b, -.4, .06, TOP, TOP + .14, stone, lip);
    if (k.lod === 2) M.block(s, at, a, b, 0, .6, 14.2, CORN, stone, lip);
  }
  M.block('N', STEP, U0, UB, -.34, -.02, DECK, TOP, buff, { finish: SURF.BRICK }); M.block('N', STEP, U0, UB + .34, -.4, .02, TOP, TOP + .14, stone, lip);
  if (k.lod === 2) return chimney(M);
  k.sweep(path.map(p => F.xz(...p)), EAVE, CORNICE, stone, { finish: SURF.LIMESTONE, closed: false });
  capEnd(M, 'N', NB, UB, -1, EAVE, CORNICE, stone, SURF.LIMESTONE); capEnd(M, 'N', 1.6, eastAt(1.6), 1, EAVE, CORNICE, stone, SURF.LIMESTONE);
  capEnd(M, 'N', STEP, U0, -1, 5.86, BELT, stone, SURF.LIMESTONE); capEnd(M, 'E', U1, N0, -1, 5.86, BELT, stone, SURF.LIMESTONE);
  k.sweep(path.slice(2, 9).map(p => F.xz(...p)), 5.86, BELT, stone, { finish: SURF.LIMESTONE, closed: false });
  for (const [s, at, a, b] of front) M.teeth(s, at, a + .15, b - .15, .4, .19, .3, 14.24, 14.4, stone);
  const E = new Masonry(east, k), curb = [[M, 'N', NB, UB, 14.95, DECK], [M, 'N', NB, 20.65, 28.1, WING], [M, 'E', 14.95, STEP - .4, NB, DECK], [M, 'E', 10.95, 10.1, STEP - .4, DECK], [M, 'N', 10.1, 10.95, 20.65, DECK], [M, 'S', STEP - .4, 10.95, 14.95, DECK], [M, 'W', 20.65, STEP, NB, WING], [M, 'S', STEP, 20.65, eastAt(STEP), WING], [M, 'N', NB, 14.95, 20.65, COURT], [E, 'S', 0, 0, 15.65, DECK], [E, 'S', 0, 15.65, EL, WING]];
  for (const [m, s, at, a, b, y] of curb) m.block(s, at, a, b, -.3, 0, y, y + .26, '#5c5e60');
  chimney(M);
}
function chimney(M) {
  const k = M.k;
  F.box(k, 9.45, 10.85, 14.42, 15.88, COURT, 18.2, red, { finish: SURF.BRICK });
  if (k.lod === 2) return;
  F.box(k, 9.35, 10.95, 14.32, 15.98, 18.2, 18.4, stone, { bottom: true }); F.box(k, 9.75, 10.55, 14.72, 15.58, 18.4, 18.42, '#1f2122');
  const [a, b, c, d] = [[6.95, 14.42], [9.45, 14.42], [9.45, 15.88], [6.95, 15.88]], P = ([u, n], y) => F.p(u, n, y), up = F.dir(-.8, 0);
  k.poly([P(a, 17), P(b, 17.9), P(c, 17.9), P(d, 17)], verdigris, SURF.COPPER, [up[0], 2.5, up[1]]);
  for (const [p, q, s] of [[a, b, -1], [d, c, 1]]) { const n = F.dir(0, s); k.poly([P(p, DECK), P(q, DECK), P(q, 17.9), P(p, 17)], '#a4beb2', SURF.COPPER, [n[0], 0, n[1]]); }
  const w = F.dir(-1, 0); k.poly([P(a, DECK), P(d, DECK), P(d, 17), P(a, 17)], '#a4beb2', SURF.COPPER, [w[0], 0, w[1]]);
  for (const [u0, u1, n0, n1, y, h, col] of [[7.35, 8.9, 17.8, 19.2, DECK, .45, '#3b3d40'], [7.35, 8.9, 21.1, 22.65, DECK, .45, '#3b3d40'], [2.3, 3.5, 6.3, 7.6, DECK, .4, '#3b3d40'], [12.6, 13.9, 6.4, 7.8, DECK, .4, '#6d7073'], [23.6, 25, 7.2, 8.6, DECK, .4, '#3b3d40'], [15.2, 17.6, 11, 13.2, COURT, .7, '#5a5d5f'], [18, 20, 11, 13.4, COURT, .5, '#5a5d5f']]) { F.box(k, u0, u1, n0, n1, y, y + h, col); if (!k.lod) F.box(k, u0 + .15, u1 - .15, n0 + .15, n1 - .15, y + h, y + h + .1, '#7e8a90'); }
  F.box(k, 12.9, 14.6, 23.8, 26.4, DECK, 17, '#55575a', { finish: SURF.MEMBRANE });
  for (const [u, n, h] of [[27.5, 6.5, .9], [4.8, 11, .6], [18.2, 5, .6], [24.5, 21, .7]]) k.cyl(...F.xz(u, n), .13, .13, u > 20.6 && n > STEP ? WING : DECK, (u > 20.6 && n > STEP ? WING : DECK) + h, '#6f7274', { seg: 8 });
}

const EDGE = -1.8, KERB = .17, HIGH = .055, DIP = [-.35, .4, 2.3, 3.05], CREST = -.5;
const TURN = [[-3.03, 1.75], [-3, 1.05], [-2.87, .3], [-2.57, -.45], [-2.07, -1.07], [-1.42, -1.5], [-.75, -1.74]], JOIN = [[31.3, EDGE], [32.3, -1.7], [33.2, -1.42], [34, -1.02], [34.7, -.62], [35.4, -.32], [36.2, -.14], [37, -.08]];
const rise = (u, n) => { const side = Math.max(0, (DIP[1] - u) / (DIP[1] - DIP[0]), (u - DIP[2]) / (DIP[3] - DIP[2])); return HIGH - (HIGH + .13) * Math.max(0, 1 - side - Math.max(0, n - EDGE - KERB) / (CREST - EDGE - KERB)); };
function footway(k) {
  const near = k.lod < 2, walk = '#7a4535', stone = '#9a978f', slab = '#b3ada0', up = [0, 1, 0], P = (u, n, y) => F.p(u, n, y);
  const line = [...TURN, ...(near ? DIP : [DIP[0]]).map(u => [u, EDGE]), ...JOIN], ease = u => Math.min(1, Math.max(0, (37 - u) / 3)), top = (u, n) => u > 31.3 ? .006 + (HIGH - .006) * ease(u) : (near ? rise(u, n) : HIGH) * (n > 1 ? Math.max(.12, (1.85 - n) / .85) : 1);
  const inner = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * KERB, p[1] + (b[0] - a[0]) / l * KERB]; });
  for (let i = 1; i < line.length; i++) {
    const [a, b, c, d] = [line[i - 1], line[i], inner[i], inner[i - 1]], out = F.dir(b[1] - a[1], a[0] - b[0]);
    k.poly([a, b, c, d].map((p, j) => P(...p, top(p[0], j > 1 ? Math.min(p[1], EDGE + KERB) : p[1]) + .008)), stone, SURF.GRANITE, up);
    k.poly([P(...a, -.16), P(...b, -.16), P(...b, top(...b) + .008), P(...a, top(...a) + .008)], stone, SURF.GRANITE, [out[0], 0, out[1]]);
  }
  const bend = [...inner.slice(0, TURN.length), [DIP[0], EDGE + KERB]], hub = [.3, .3];
  for (let i = 1; i < bend.length; i++) k.poly([bend[i - 1], bend[i], hub].map(p => P(...p, top(...p))), walk, SURF.PAVING, up);
  k.poly([bend[0], hub, [.3, 1.75]].map(p => P(...p, top(...p))), walk, SURF.PAVING, up);
  const flat = (a, b, n0, n1, colour, finish, lift = 0) => k.poly([[a, n0], [b, n0], [b, n1], [a, n1]].map(([u, n]) => P(u, n, rise(u, n) + lift)), colour, finish, up), back = .3;
  k.poly([[DIP[0], EDGE + KERB], [DIP[0], CREST], hub].map(p => P(...p, HIGH)), walk, SURF.PAVING, up);
  if (near) {
    k.poly([[DIP[0], CREST], [DIP[3], CREST], [DIP[3], back], hub].map(p => P(...p, HIGH)), walk, SURF.PAVING, up);
    const [a, b, c, d] = DIP, n = EDGE + KERB, tri = (p, colour, finish) => k.poly(p.map(q => P(...q, rise(...q))), colour, finish, up);
    tri([[b, n], [c, n], [c, CREST], [b, CREST]], slab, SURF.CONCRETE); tri([[a, n], [b, n], [b, CREST]], slab, SURF.CONCRETE); tri([[c, n], [d, n], [c, CREST]], slab, SURF.CONCRETE);
    tri([[a, n], [b, CREST], [a, CREST]], walk, SURF.PAVING); tri([[d, n], [d, CREST], [c, CREST]], walk, SURF.PAVING);
    if (!k.lod) flat(b + .06, c - .06, n + .1, n + .71, '#d0a63c', SURF.CONCRETE, .008);
  } else k.poly([[DIP[0], EDGE + KERB], [DIP[3], EDGE + KERB], [DIP[3], back], hub, [DIP[0], CREST]].map(p => P(...p, HIGH)), walk, SURF.PAVING, up);
  k.poly([[DIP[3], EDGE + KERB], [31.3, EDGE + KERB], [31.3, back], [DIP[3], back]].map(p => P(...p, HIGH)), walk, SURF.PAVING, up);
  const tail = inner.slice(-JOIN.length);
  for (let i = 1; i < tail.length; i++) { const [a, b] = [tail[i - 1], tail[i]]; k.poly([a, b, [b[0], .1], [a[0], .1]].map(p => P(p[0], Math.min(p[1], .1), top(p[0], p[1]))), walk, SURF.PAVING, up); }
}
const PATCH = [...TURN, ...JOIN, [31.4, .15], [U0, .15], [U0, 1.75]];

function build(k) {
  const M = new Masonry(F, k);
  footway(k);
  facade(M); harvard(M); back(M); top(M);
}

function after(world, streets, to) {
  const o = to(0, 0), e = to(1, 0), c = e[0] - o[0], s = e[1] - o[1], base = world.pavementY;
  world.pavementY = (x, z, ref) => {
    const y = base(x, z, ref), dx = x - o[0], dz = z - o[1], a = dx * c + dz * s - F.o[0], b = dz * c - dx * s - F.o[1], u = a * F.c + b * F.s, n = a * F.s - b * F.c;
    return y < .16 && u > -3.1 && u < 37 && n > EDGE && n < 1.8 && inside([u, n], PATCH) ? Math.max(y, .15 + (u > 31.3 ? HIGH * Math.min(1, (37 - u) / 3) : rise(u, n))) : y;
  };
}
const ring = F.ring([[U0, NF], [U1, NF], [28.1, NB], [UB, NB], [UB, STEP], [U0, STEP]]);
export const citySquare = [{ name: 'Charlestown Municipal Building', home: 'charlestown', outline: [ring], height: 18.4, wide: true, ghost: true, error: [.12, .7, 3], build, after }];
