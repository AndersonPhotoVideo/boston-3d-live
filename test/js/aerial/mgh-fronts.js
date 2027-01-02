import { SURF, inset, beam } from './kit.js';
import { place, edges, plant, units } from './westend-parts.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { single } from './stuart-masonry.js';
import { letters, measure } from './sign-letters.js';

const LIME = '#cbc1ac', TRIM = '#d8cfbc', GRANITE = '#8d887e', SASH = '#dedbd1', GLASS = '#39464d', STEEL = '#8d9496', DARK = '#2b2f31', LOW = 7.45;
const ends = { left: false, right: false }, lids = { top: false, bottom: false };
const STRING = [[0, -.3], [.1, -.3], [.14, -.04], [.3, .1], [.3, .24], [0, .3]], BELT = [[0, -.14], [.12, -.14], [.16, .06], [0, .12]];
const CROWN = [[0, -1.15], [.14, -1.15], [.14, -.86], [.34, -.72], [.34, -.44], [.82, -.14], [.82, .1], [0, .14]];

export const dressed = (k, wall, roof = SURF.MEMBRANE) => {
  const wrap = b => Object.assign(Object.create(b), { v: (p, n, u, v, c, s, f) => b.v(p, n, u, v, c, s || (n[1] > .7 ? roof : wall), f) });
  return Object.assign(Object.create(k), { batches: { ...k.batches, body: wrap(k.batches.body), facade: wrap(k.batches.facade) } });
};
export const clad = (hero, wall) => ({ ...hero, build: (k, ...rest) => hero.build(dressed(k, wall), ...rest) });
export const steel = k => dressed(k, SURF.IRON, SURF.IRON);

const face = e => ({ ...frame(e.a, e.b), i: e.i });
const plate = (k, f, a, b, y0, y1, o, c, finish) => b - a > .01 && y1 - y0 > .01 && quad(k, [f.at(a, o, y0), f.at(b, o, y0), f.at(b, o, y1), f.at(a, o, y1)], [tone(k, c)], [f.n[0], 0, f.n[1]], finish);

function hollow(k, f, a, b, y0, y1, d, c, finish, foot = true) {
  const A = tone(k, c, .9), D = tone(k, c, .5), u = [f.u[0], 0, f.u[1]], back = u.map(v => -v);
  quad(k, [f.at(a, 0, y0), f.at(a, d, y0), f.at(a, d, y1), f.at(a, 0, y1)], [A, D, D, A], u, finish);
  quad(k, [f.at(b, 0, y0), f.at(b, d, y0), f.at(b, d, y1), f.at(b, 0, y1)], [A, D, D, A], back, finish);
  quad(k, [f.at(a, 0, y1), f.at(b, 0, y1), f.at(b, d, y1), f.at(a, d, y1)], [tone(k, c, .5), tone(k, c, .5), tone(k, c, .3), tone(k, c, .3)], [0, -1, 0], finish);
  if (foot) quad(k, [f.at(a, 0, y0), f.at(b, 0, y0), f.at(b, d, y0), f.at(a, d, y0)], [A, A, D, D], [0, 1, 0], finish);
}

function keystone(k, f, c, y) {
  const P = o => [f.at(c - .13, o, y - .04), f.at(c + .13, o, y - .04), f.at(c + .22, o, y + .46), f.at(c - .22, o, y + .46)], a = P(k.lod || k.mobile ? .06 : .1), C = tone(k, TRIM), D = tone(k, TRIM, .8), n = [f.n[0], 0, f.n[1]];
  quad(k, a, [C], n, SURF.LIMESTONE);
  if (k.lod || k.mobile) return;
  const b = P(0), u = [f.u[0], -.18, f.u[1]], w = [-f.u[0], -.18, -f.u[1]];
  for (const [i, j, d, col] of [[0, 1, [0, -1, 0], D], [1, 2, u, D], [2, 3, [0, 1, 0], C], [3, 0, w, D]]) quad(k, [b[i], b[j], a[j], a[i]], [col], d, SURF.LIMESTONE);
}

function openings(k, f, { t0 = 0, t1 = f.L, y0, y1, rows, wall, finish, far, glass = GLASS, refl = .3, back = .22, rim = 0, rail = .5, seed = 1 }) {
  if (k.lod > 1) { k.wall(f.p(t0), f.p(t1), y0, y1, { wall, finish, glass, refl, recess: .22, seed: -seed, ...far }); return; }
  const solid = (a, b, c, d) => plate(k, f, a, b, c, d, 0, wall, finish);
  if (k.lod) solid(t0, t1, y0, y1);
  let y = y0;
  rows.forEach((row, j) => {
    const top = row.y + row.h / 2, base = row.y - row.h / 2;
    let t = t0;
    if (!k.lod) solid(t0, t1, y, base);
    row.cells.forEach(([c, w, h = row.h], i) => {
      const a = c - w / 2, b = c + w / 2, lo = top - h, m = (lo + top) / 2, e = rim ? .05 : .08, o = k.lod ? .08 : -back;
      if (!k.lod) { solid(t, a, base, top); solid(a, b, base, lo); hollow(k, f, a, b, lo, top, -back, rim ? SASH : wall, rim ? SURF.LACQUER : finish, rim || !row.sill); }
      k.wall(f.p(a, o), f.p(b, o), lo, top, { wall: SASH, finish: SURF.LACQUER, glass, refl, bay: w, floor: h, win: [1 - 2 * e / w, 1 - 2 * e / h], recess: .03, bars: [0, 0], seed: (row.y < 6.5 || (i + j) % 3 === 0 ? -1 : 1) * (1 + (seed * 29 + j * 13 + i * 7) % 89) });
      if (!k.lod && w > 1) plate(k, f, a + e, b - e, lo + h * rail - .03, lo + h * rail + .03, -back + .03, SASH, SURF.LACQUER);
      if (rim) for (const [p, q, r, s] of k.lod ? [[a - rim, b + rim, lo - rim, top + rim]] : [[a - rim, a, lo - rim, top + rim], [b, b + rim, lo - rim, top + rim], [a, b, top, top + rim], [a, b, lo - rim, lo]]) plate(k, f, p, q, r, s, .04, SASH, SURF.LACQUER);
      if (row.sill) { if (k.lod) plate(k, f, a - .08, b + .08, lo - .16, lo, .05, TRIM, SURF.LIMESTONE); else slab(k, f, a - .08, b + .08, lo - .16, lo, -back, .1, TRIM, { finish: SURF.LIMESTONE, left: !k.mobile, right: !k.mobile }); }
      if (row.key && w > 1) { keystone(k, f, c, top); }
      t = b;
    });
    if (!k.lod) solid(t, t1, base, top);
    y = top;
  });
  if (!k.lod) solid(t0, t1, y, y1);
}

function modillions(k, f, y, c, gap = 1.05) {
  if (k.lod) return;
  const n = Math.max(1, Math.round(f.L / (k.mobile ? gap * 1.7 : gap)));
  for (let i = 0; i < n; i++) { const t = f.L * (i + .5) / n; slab(k, f, t - .14, t + .14, y - .42, y - .14, .3, .74, c, { finish: SURF.LIMESTONE, top: false }); }
}

function rails(k, f, t0, t1, y, o, c, { gap = 1.6, h = 1.05, bars = 2, w = .04 } = {}) {
  if (k.lod) return;
  const q = { finish: SURF.IRON, rear: true };
  for (let i = 1; i <= bars; i++) slab(k, f, t0, t1, y + h * i / bars - w, y + h * i / bars, o - w, o, c, { ...q, ...ends });
  const n = Math.max(1, Math.round((t1 - t0) / (k.mobile ? gap * 2 : gap)));
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; slab(k, f, t - w / 2, t + w / 2, y, y + h, o - w, o, c, { ...q, ...lids }); }
}

export function ledges(k, ring, y0, y1, rows, win, c, from = 0) {
  if (k.lod || k.mobile) return;
  const H = (y1 - y0) / rows;
  for (let j = from; j < rows; j++) for (const s of [-1, 1]) k.sweep(ring, y0 + H * (j + .5 + s * win / 2) + (s > 0 ? .1 : 0), [[0, -.12], [.14, -.12], [.14, 0], [0, .03]], c, { finish: SURF.CONCRETE });
}

const lot = (f, t0, t1, o0, o1) => [f.p(t0, o0), f.p(t1, o0), f.p(t1, o1), f.p(t0, o1), f.p(t0, o0)];
const building = (name, rings, height, build, solid) => ({ name, home: 'zakim', wide: true, ghost: true, ...solid, error: [.2, 1, 3], height, outline: rings.map(r => place('zakim', r)), build: single(k => build(dressed(k, SURF.LIMESTONE), r => place('zakim', r))) });
const across = (L, n, w) => Array.from({ length: n }, (_, i) => [L * (i + .5) / n, w]);
const run = (from, step, n, w) => Array.from({ length: n }, (_, i) => [from + step * i, w]);
const mix = (...lists) => lists.flat().sort((a, b) => a[0] - b[0]);

const AUSTEN = [[-130.4, -579], [-132.3, -567.9], [-139.6, -569.3], [-147.7, -541.5], [-154.1, -522.8], [-165.9, -527.1], [-167.2, -523.6], [-173.6, -525.9], [-170.1, -536.7], [-152.5, -586.8]];
const LINK = [[-104.1, -601.7], [-108.3, -578], [-129.9, -581.8], [-132.4, -582], [-132.9, -580], [-152.5, -586.8], [-149.3, -595.1], [-147.5, -602], [-146.2, -608.1]];
const WARREN = [[-146.2, -608.1], [-143.8, -623.2], [-105.2, -617.4], [-106.1, -611.4], [-102.4, -610.8], [-104.1, -601.7]];

const WEST = [[-152.5, -586.8], [-173.6, -525.9]], along = frame(...WEST).p, JOINT = along(57.9, -19.4);
const BODY = [along(0), along(47.3), along(47.3, .15), along(50.4, .15), along(50.4, .3), along(57.9, .3), JOINT, [-147.7, -541.5], [-139.6, -569.3], [-132.3, -567.9], [-130.4, -579]];
const TAIL = [along(57.9, -1.2), along(64.45, -1.2), [-167.2, -523.6], [-165.9, -527.1], [-154.1, -522.8], JOINT];
const DOCKED = [along(0), along(47.05), along(47.05, .85), along(48.7, .85), along(48.7, .4), along(49.15, .4), along(49.15, -9), along(55.35, -9), along(55.35, .4), along(55.8, .4), along(55.8, .85), along(58.1, .85), along(58.1, -1.2), along(64.45, -1.2), [-167.2, -523.6], [-165.9, -527.1], [-154.1, -522.8], [-147.7, -541.5], [-139.6, -569.3], [-132.3, -567.9], [-130.4, -579], along(0)];
const SCREEN = [along(12, -3), along(39, -3), along(39, -11.5), along(12, -11.5)];
const red = { wall: '#9a5e47', finish: SURF.BRICK }, stone = { wall: LIME, finish: SURF.LIMESTONE }, EAVES = 30.9, TILE = '#9c7656', CONCRETE = '#7c7b74';

function masonry(k, f, cells, attic, { from = 0, low = [], seed }) {
  const far = { bay: 3.5, floor: 3.45, win: [.42, .6] };
  openings(k, f, { ...stone, y0: from, y1: 9.35, seed, far: { ...far, floor: 3.2 }, rows: [...low, ...from < 6 ? [{ y: 7.6, h: 2.15, sill: true, cells }] : []] });
  openings(k, f, { ...red, y0: 9.35, y1: EAVES, seed: seed + 3, far, rows: [...Array.from({ length: 5 }, (_, j) => ({ y: 10.95 + 3.4 * j, h: 2.1, sill: true, key: true, cells })), attic] });
}

const lobby = { glass: '#54666b', refl: .3, recess: .02, bars: [0, 0] };
function entrance(k, f, c) {
  const a = c - 1.95, b = c + 1.95, l = c - .85, r = c + .85, fin = { finish: SURF.LIMESTONE }, deep = .9, iron = '#2c2522', oak = '#6b4131';
  if (k.lod) { slab(k, f, a, b, 0, 6.7, 0, deep, LIME, { ...fin, bottom: false }); plate(k, f, l, r, 1.25, 4.9, deep + .04, oak, SURF.LACQUER); k.wall(f.p(l + .22, deep + .08), f.p(r - .22, deep + .08), 2.3, 4.7, { wall: oak, finish: SURF.LACQUER, ...lobby, bay: 1.26, floor: 2.4, win: [.98, .98], bars: [1, 1], seed: -174 }); slab(k, f, a, b, 6.7, 7.7, .7, 1.1, iron, { finish: SURF.IRON }); return; }
  for (const [p, q] of [[a, l], [r, b]]) {
    slab(k, f, p + .05, q - .05, 1.25, 5.2, 0, deep - .05, LIME, { ...fin, ...lids, lo: .8 });
    for (let j = 0; j < 6; j++) slab(k, f, p, q, 1.25 + j * .66, 1.84 + j * .66, 0, deep, LIME, fin);
  }
  slab(k, f, a, b, 0, 1.25, 0, deep, LIME, { ...fin, bottom: false, lo: .8 });
  slab(k, f, a, b, 5.2, 6.25, 0, deep, LIME, fin); slab(k, f, l, r, 4.9, 5.2, 0, deep - .04, LIME, { ...fin, ...ends });
  slab(k, f, c - .3, c + .3, 5, 6.1, deep - .05, deep + .16, TRIM, fin); for (const s of [-1.3, 1.3]) slab(k, f, c + s - .35, c + s + .35, 5.45, 6, deep - .05, deep + .05, TRIM, fin);
  slab(k, f, a - .12, b + .12, 6.25, 6.45, 0, deep + .15, TRIM, fin); slab(k, f, a - .3, b + .3, 6.45, 6.7, 0, deep + .35, TRIM, fin);
  rails(k, f, a - .2, b + .2, 6.7, deep + .25, iron, { gap: .2, bars: 2 });
  for (const t of [a - .2, b + .2]) { const s = frame(f.p(t, 0), f.p(t, deep + .25)); rails(k, s, 0, s.L, 6.7, .02, iron, { gap: .25, bars: 2 }); }
  plate(k, f, l, r, 1.25, 4.9, .08, '#3a2a22', SURF.LACQUER); k.wall(f.p(l + .04, .11), f.p(r - .04, .11), 4.08, 4.88, { wall: oak, finish: SURF.LACQUER, ...lobby, bay: 1.62, floor: .8, win: [.98, .96], seed: -174 });
  for (const [p, q] of [[l + .05, c - .02], [c + .02, r - .05]]) {
    slab(k, f, p, q, 1.25, 3.9, .08, .2, oak, { finish: SURF.LACQUER, bottom: false });
    k.wall(f.p(p + .18, .23), f.p(q - .18, .23), 2.3, 3.65, { wall: oak, finish: SURF.LACQUER, ...lobby, bay: q - p - .36, floor: 1.35, win: [.92, .94], seed: -174 });
    slab(k, f, p + .18, q - .18, 1.45, 2.1, .2, .24, '#7a4c3a', { finish: SURF.LACQUER });
  }
  slab(k, f, l, r, 3.9, 4.05, .08, .26, oak, { finish: SURF.LACQUER });
  for (let i = 1; i < 7; i++) slab(k, f, l + i * 1.7 / 7 - .02, l + i * 1.7 / 7 + .02, 4.05, 4.9, .1, .16, iron, { finish: SURF.IRON, ...lids });
  for (const y of [4.3, 4.6]) slab(k, f, l, r, y, y + .04, .1, .17, iron, { finish: SURF.IRON, ...ends });
  const step = { finish: SURF.GRANITE, bottom: false };
  slab(k, f, c - 1.7, c + 1.7, 0, 1.25, deep, deep + 1.1, GRANITE, step);
  for (let i = 0; i < 6; i++) slab(k, f, c - 1.7, c + 1.7, 0, 1.25 - .18 * (i + 1), deep + 1.1 + i * .32, deep + 1.42 + i * .32, GRANITE, step);
  for (const t of [c - 1.6, c, c + 1.6]) {
    const q = { finish: SURF.IRON };
    beam(k, f.at(t, deep + 1.05, 2.15), f.at(t, deep + 3, 1.05), .05, iron, q); beam(k, f.at(t, deep + .15, 2.15), f.at(t, deep + 1.05, 2.15), .05, iron, q);
    for (const [o, y0, y1] of [[deep + .2, 1.25, 2.15], [deep + 1.05, 1.25, 2.15], [deep + 3, .1, 1.05]]) beam(k, f.at(t, o, y0), f.at(t, o, y1), .05, iron, q);
  }
}

function dock(k, f) {
  const a = 48.7, b = 55.8, d = -9, fin = { finish: SURF.LIMESTONE };
  for (const [p, q] of [[47.05, a], [b, 58.1]]) { slab(k, f, p, q, 0, 3.8, -.7, .85, LIME, { ...fin, ...lids, lo: .84 }); if (!k.lod) slab(k, f, p - .06, q + .06, 0, .5, -.7, .93, GRANITE, { finish: SURF.GRANITE, bottom: false }); }
  slab(k, f, 47.05, 58.1, 3.8, 5.05, -.7, .85, LIME, fin);
  if (!k.lod) { slab(k, f, 46.95, 58.2, 4.85, 5.05, .7, 1, TRIM, fin); const n = k.mobile ? 18 : 36; for (let i = 0; i < n; i++) { const t = 47.2 + 10.75 * (i + .5) / n; slab(k, f, t - .09, t + .09, 5.05, 5.2, .8, 1.06, TRIM, { ...fin, top: false }); } }
  slab(k, f, 46.75, 58.4, 5.2, 5.5, -.2, 1.3, TRIM, fin);
  const u = [f.u[0], 0, f.u[1]], A = tone(k, '#85503f'), D = tone(k, '#85503f', .35), q = (o0, o1, t, n) => quad(k, [f.at(t, o0, 0), f.at(t, o1, 0), f.at(t, o1, 3.8), f.at(t, o0, 3.8)], [A, D, D, A], n, SURF.BRICK);
  q(-.7, d, a, u); q(-.7, d, b, u.map(v => -v));
  quad(k, [f.at(a, -.7, 3.8), f.at(b, -.7, 3.8), f.at(b, d, 3.8), f.at(a, d, 3.8)], [tone(k, CONCRETE, .5), tone(k, CONCRETE, .5), tone(k, CONCRETE, .2), tone(k, CONCRETE, .2)], [0, -1, 0], SURF.CONCRETE);
  quad(k, [f.at(a, .8, .05), f.at(b, .8, .05), f.at(b, d, .05), f.at(a, d, .05)], [tone(k, CONCRETE, .9), tone(k, CONCRETE, .9), tone(k, CONCRETE, .3), tone(k, CONCRETE, .3)], [0, 1, 0], SURF.MEMBRANE);
  plate(k, f, a, b, 0, 3.8, d, '#5d6262', SURF.SHUTTER);
  if (k.lod) return;
  for (const t of [a + .35, b - .35]) for (const o of [.3, -2.2, -4.7]) { const p = f.p(t, o); k.cyl(p[0], p[1], .1, .1, .05, 1.15, '#d2a72c', { seg: 8, finish: SURF.LACQUER }); }
  slab(k, f, 50.1, 54.4, 4.2, 4.62, .84, .89, '#26407a', { finish: SURF.LACQUER });
  if (!k.mobile) letters({ k: Object.assign(Object.create(k), { lod: 1 }) }, f, 'MGH RECEIVING DOCK', 52.25, 4.41, .24, { o1: .91, tile: 'white', curve: 0 });
}

function wording(k, f, text, mid, y, h, wide) {
  letters({ k: steel(k) }, f, text, mid, y, h, { o0: .01, o1: .09, tile: 'plain', side: '#37322c', trim: true, curve: k.mobile ? 0 : 1, weight: .15, squeeze: wide / measure(text, h) });
}

export const burnham = building('Vincent Burnham and Austen', [AUSTEN], 42, (k, at) => {
  const r = at(BODY), west = frame(...at(WEST)), wide = run(2.7, 3.5, 13, 1.5), cols = mix(run(2.7, 3.5, 13, 1.45), [[18.45, .65, 1.5], [28.95, .65, 1.5]]), P = at(SCREEN), S = frame(P[0], P[1]);
  const low = [{ y: .98, h: 1.7, cells: wide.filter((_, i) => i !== 6) }, { y: 4.2, h: 2.2, sill: true, cells: wide.filter((_, i) => i !== 6) }], small = [[2.2, .65, 1.5], [4.5, 1.45]];
  for (const e of edges(r)) {
    const f = face(e), front = f.n[0] < -.5;
    if (f.L < 1) { k.wall(f.a, f.b, 5.2, 9.35, { ...stone, blank: true }); k.wall(f.a, f.b, 9.35, EAVES, { ...red, blank: true }); continue; }
    if (front && f.L > 40) masonry(k, f, cols, { y: 27.75, h: 1.35, cells: run(1.825, 1.75, 26, 1.05) }, { low, seed: 1 });
    else if (front && f.L > 1) { const c = f.L < 4 ? [[1.55, 1.45]] : small; masonry(k, f, c, { y: 27.55, h: 1.75, cells: c }, { from: 5.2, seed: 5 + e.i }); }
    else if (f.n[1] < -.5 && f.L > 15) masonry(k, f, across(f.L, 7, 1.45), { y: 27.75, h: 1.35, cells: across(f.L, 14, 1.05) }, { from: 7.2, seed: 11 });
    else { k.wall(f.a, f.b, 0, 9.35, { ...stone, blank: true }); k.wall(f.a, f.b, 9.35, EAVES, { ...red, glass: GLASS, refl: .3, bay: 3.5, floor: 3.5, win: [.42, .6], recess: .22, bars: [0, 1], seed: 4 }); }
    if (front || f.n[1] < -.5) modillions(k, f, EAVES, TILE);
  }
  k.sweep(r, 9.35, STRING, TRIM); k.sweep(r, 26.35, BELT, TRIM); k.sweep(r, EAVES, CROWN, TILE);
  k.roof(r, EAVES, { floor: '#8b8c89', wall: TILE, height: .3, thick: .6, finish: SURF.LIMESTONE });
  const tail = at(TAIL);
  for (const e of edges(tail)) if (e.l > 3 && !(e.n[1] < -.5)) k.wall(e.a, e.b, 0, EAVES + .2, { wall: CONCRETE, finish: SURF.CONCRETE, blank: true });
  k.cap(tail, EAVES + .2, '#7d7f7e');
  k.prism(P, EAVES, 37.2, { wall: '#272b2d', finish: SURF.IRON, blank: true }, { floor: '#7d7f7e', wall: '#33383a', height: .4, thick: .2, finish: SURF.IRON });
  if (k.lod > 1) return;
  entrance(k, west, 23.7); dock(k, west);
  for (const [y0, y1, o] of [[2.3, 2.46, .08], [2.62, 2.8, .12]]) slab(k, west, 0, 47.05, y0, y1, 0, o, TRIM, { finish: SURF.LIMESTONE, right: false });
  wording(k, west, 'MASSACHUSETTS GENERAL HOSPITAL', 35.1, 5.72, .44, 10.6); wording(k, west, 'W. GERALD AUSTEN MD BUILDING', 6.6, 5.72, .36, 9);
  for (const e of edges(P)) { k.fins(e.a, e.b, EAVES, 37.1, { every: 2.25, w: .09, out: .07, colour: '#3f4547', finish: SURF.IRON }); if (!k.lod) for (const y of [33, 35.1]) slab(k, face(e), 0, e.l, y, y + .08, 0, .05, '#3f4547', { finish: SURF.IRON, ...ends }); }
  const m = S.p(6, -4.2), q = S.p(19, -4.4), rot = S.rot;
  plant(steel(k), m[0], m[1], 7, 4.4, 37.2, 39.8, rot, { wall: '#9b9f9f', fans: k.mobile ? 0 : 2 }); plant(steel(k), q[0], q[1], 5, 4, 37.2, 39.3, rot, { wall: '#a9aba7', fans: k.mobile ? 0 : 2 });
  if (!k.mobile) units(steel(k), r, EAVES, 4, rot, 4);
}, (() => { const f = frame(...place('zakim', WEST)); return { open: true, walls: [place('zakim', DOCKED), lot(f, 21.75, 25.65, 0, .9), lot(f, 22, 25.4, .9, 3.95)] }; })());

const warm = { wall: '#9d5740', finish: SURF.BRICK }, TOP = 37.5;
function slabBlock(k, r) {
  const rows = cells => Array.from({ length: 11 }, (_, j) => ({ y: 2.15 + 3.33 * j, h: 1.35, cells }));
  for (const e of edges(r)) {
    const f = face(e), far = { bay: 3.9, floor: 3.4, win: [.34, .42] };
    if (f.n[0] < -.5) openings(k, f, { ...warm, y0: 0, y1: TOP, rim: .1, rail: .34, seed: 2, far: { ...far, bay: 5.1 }, rows: rows([[4.2, 1.25], [7.5, 1.25], [10.8, 1.25]]) });
    else if (f.n[1] > .5 && f.L > 30) openings(k, f, { ...warm, y0: 7.2, y1: TOP, rim: .1, rail: .34, seed: 7, far: { ...far, bay: 6.1 }, rows: rows([[4.9, 1.25], [8.6, 1.25], ...run(19.4, 3.93, 5, 1.25)]).slice(2) });
    else k.wall(f.a, f.b, 0, TOP, { ...warm, ...far, glass: GLASS, refl: .3, recess: .2, bars: [0, 0], seed: 4 });
    if (f.n[0] < -.5 && k.lod < 2) slab(k, f, -.3, f.L, 0, 1.2, 0, .5, warm.wall, { finish: SURF.BRICK, bottom: false });
  }
  const band = inset(r, .4), lid = inset(r, -.6);
  k.cap(r, TOP, '#a7a399');
  k.prism(band, TOP, 40, { wall: '#a3a69f', finish: SURF.IRON, glass: '#1f272a', refl: .35, bay: 1.25, floor: 2.5, win: [.9, .8], recess: .08, bars: [0, 0], seed: -3 }, false);
  if (k.lod < 2) { k.cap(lid, 40, '#6f736b', SURF.IRON, true); for (const e of edges(lid)) k.wall(e.a, e.b, 40, 40.35, { wall: '#8d9186', finish: SURF.IRON, blank: true }); }
  k.cap(lid, 40.35, '#8f908c');
  if (!k.lod && !k.mobile) for (const e of edges(band)) if (e.n[0] < -.5 || e.n[1] > .5) k.fins(e.a, e.b, TOP, 40, { every: 2.5, w: .1, out: .14, colour: '#b9bcb4', finish: SURF.IRON });
  const south = edges(r).find(e => e.n[1] > .5 && e.l > 30), S = frame(south.a, south.b), box = (t0, t1, o0, o1) => [S.p(t0, o0), S.p(t1, o0), S.p(t1, o1), S.p(t0, o1)];
  const big = box(6.5, 19.5, -1.6, -9.5), side = box(19.5, 34, -2.6, -9.5), skin = c => ({ wall: c, finish: SURF.IRON, blank: true });
  k.prism(big, 40.35, 49, skin('#c9cbc6'), { floor: '#8f908c', wall: '#c9cbc6', height: .25, thick: .15, finish: SURF.IRON }); k.prism(side, 40.35, 43.3, skin('#aeb1ac'), '#8f908c');
  if (k.lod > 1) return;
  const tank = S.p(3.6, -3); k.cyl(tank[0], tank[1], 1.05, 1.05, 40.35, 43, '#dfe0dc', { seg: 14, finish: SURF.IRON });
  if (k.lod) return;
  for (const e of edges(big)) k.fins(e.a, e.b, 40.35, 49, { every: 1.2, w: .06, out: .05, colour: '#b3b6b1', finish: SURF.IRON });
  const g = frame(side[0], side[1]), h = frame(big[0], big[1]); rails(k, g, .2, g.L - .1, 43.3, -.2, STEEL); rails(k, h, .1, h.L - .1, 49.25, -.1, STEEL);
  if (!k.mobile) { k.cyl(tank[0], tank[1], 1.2, 1.2, 42.55, 42.8, '#c3c5c1', { seg: 14, finish: SURF.IRON }); units(steel(k), big, 49, 3, S.rot, 2); }
}

const PIERS = [0, 3.3, 8.9, 14, 18.1, 22.27], PALE = '#c8c0af', ALLOY = '#c3c7c5';
function bayFront(k, f, i) {
  const fin = { finish: SURF.LIMESTONE }, a = .28, b = f.L - .28, n = Math.max(2, Math.round((b - a) / 1.15)), door = i === 2, z = -.34;
  if (k.lod) { k.wall(f.a, f.b, 0, LOW, { wall: PALE, ...fin, glass: '#2b3a41', refl: .42, bay: f.L, floor: LOW / 2, win: [1 - .6 / f.L, .72], recess: .3, bars: [n - 1, 0], seed: -4 - i }); return; }
  slab(k, f, -.28, .28, 0, 6.6, -.55, .14, PALE, { ...fin, ...lids, lo: .88 }); if (i === 4) slab(k, f, f.L - .28, f.L, 0, 6.6, -.55, .14, PALE, { ...fin, ...lids, lo: .88 });
  slab(k, f, a, b, 3.05, 3.95, -.55, 0, PALE, { ...fin, ...ends }); slab(k, f, a, b, 0, .35, -.55, .04, '#a9a498', { finish: SURF.GRANITE, ...ends, bottom: false });
  slab(k, f, 0, f.L, 6.6, 7.15, -.55, .08, PALE, { ...fin, ...ends });
  for (const [y0, y1, marks] of [[.35, 3.05, [.28, .74]], [3.95, 6.6, [.27]]]) {
    k.wall(f.p(a, z), f.p(b, z), y0, y1, { wall: ALLOY, finish: SURF.IRON, glass: '#2b3a41', refl: .42, bay: (b - a) / n, floor: y1 - y0, win: [.985, .985], recess: .03, bars: [0, 0], seed: -(3 + i * 5 + Math.round(y0)) });
    const bar = { finish: SURF.IRON, ...lids }, flat = { finish: SURF.IRON, ...ends };
    for (let j = 0; j <= n; j++) { const t = Math.min(b - .03, Math.max(a + .03, a + (b - a) * j / n)); slab(k, f, t - .03, t + .03, y0, y1, z, z + .1, ALLOY, bar); }
    for (const m of [0, ...marks, 1]) { const y = Math.min(y1 - .05, y0 + (y1 - y0) * m); slab(k, f, a, b, y, y + .05, z, z + .09, ALLOY, flat); }
  }
  if (!door) return;
  const l = .95, r = 4.35, H = 2.95, green = { wall: '#9fb0ab', finish: SURF.IRON, glass: '#49605c', refl: .4, floor: H, win: [.94, .96], recess: .02, bars: [0, 0], seed: -199 };
  k.wall(f.p(l, .95), f.p(r, .95), 0, H, { ...green, wall: '#8b9193', bay: (r - l) / 4, bars: [0, 0] }); k.wall(f.p(l, z), f.p(l, .95), 0, H, { ...green, bay: 1.29, seed: -162 }); k.wall(f.p(r, .95), f.p(r, z), 0, H, { ...green, bay: 1.29, seed: -162 });
  for (let j = 0; j <= 4; j++) { const t = l + (r - l) * j / 4; slab(k, f, t - .06, t + .06, 0, H, .95, 1.02, '#8b9193', { finish: SURF.IRON, ...lids }); }
  for (const y of [.02, 2.2]) slab(k, f, l, r, y, y + .16, .95, 1.01, '#8b9193', { finish: SURF.IRON, ...ends });
  if (!k.mobile) for (const t of [l + .95, r - .95]) slab(k, f, t - .02, t + .02, .95, 1.45, 1.01, 1.07, '#d5d8d6', { finish: SURF.IRON });
}
function canopy(k, f) {
  const t0 = -1.2, t1 = f.L + .9, y0 = 2.98, y1 = 3.24, o = t => 2.5 + .55 * Math.sin((t - t0) / (t1 - t0) * Math.PI), n = k.lod ? 2 : 8, c = '#bdb8ab', N = [f.n[0], 0, f.n[1]];
  for (let i = 0; i < n; i++) {
    const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, A = tone(k, c), D = tone(k, c, .55);
    quad(k, [f.at(a, o(a), y0), f.at(b, o(b), y0), f.at(b, o(b), y1), f.at(a, o(a), y1)], [A], N, SURF.LIMESTONE);
    quad(k, [f.at(a, 0, y1), f.at(b, 0, y1), f.at(b, o(b), y1), f.at(a, o(a), y1)], [A], [0, 1, 0], SURF.MEMBRANE);
    quad(k, [f.at(a, 0, y0), f.at(b, 0, y0), f.at(b, o(b), y0), f.at(a, o(a), y0)], [D], [0, -1, 0], SURF.LIMESTONE);
  }
  for (const [t, s] of [[t0, -1], [t1, 1]]) quad(k, [f.at(t, 0, y0), f.at(t, o(t), y0), f.at(t, o(t), y1), f.at(t, 0, y1)], [tone(k, c, .8)], [f.u[0] * s, 0, f.u[1] * s], SURF.LIMESTONE);
  if (!k.lod) for (const t of [.35, f.L - .3]) { const p = f.p(t, 2.1); k.cyl(p[0], p[1], .075, .075, 0, y0, '#23272a', { seg: 8, finish: SURF.IRON, cap: false }); }
}
function crossing(at) {
  const L = at([[-146.2, -608.1], [-147.5, -602], [-149.3, -595.1], [-152.5, -586.8]]), legs = [0, 1, 2].map(i => frame(L[i], L[i + 1]));
  const on = s => { for (const f of legs) { if (s <= f.L + .02) return f.p(Math.min(s, f.L)); s -= f.L; } return L[3]; }, Q = PIERS.map(on), bays = Q.slice(1).map((q, i) => frame(Q[i], q));
  return { legs, Q, bays };
}
function link(k, r, at) {
  const { legs, Q, bays } = crossing(at);
  if (k.lod > 1) for (const f of legs) k.wall(f.a, f.b, 0, LOW, { wall: PALE, finish: SURF.LIMESTONE, glass: '#2b3a41', refl: .42, bay: 5, floor: LOW / 2, win: [.88, .72], recess: .3, bars: [3, 0], seed: -4 });
  else { bays.forEach((f, i) => bayFront(k, f, i)); canopy(k, bays[2]); k.sweep(Q, 7.15, [[0, 0], [.5, 0], [.5, .3], [-.4, .3]], '#b3afa3', { finish: SURF.LIMESTONE, closed: false }); }
  for (const e of edges(r)) if (e.n[0] > .7) k.wall(e.a, e.b, 0, LOW, { wall: PALE, finish: SURF.LIMESTONE, blank: true });
  k.cap(r, k.lod > 1 ? LOW : 7.42, '#8f908c');
  if (k.lod > 1) return;
  const f = bays[2], c = '#373d3f', box = (t0, t1, o0, o1, y0, y1) => slab(k, f, t0, t1, y0, y1, o0, o1, c, { finish: SURF.IRON, rear: true, bottom: false });
  box(-.6, 6.6, -7.6, -3.4, 7.42, 10);
  if (k.lod) return;
  for (const y of [8.3, 9.25]) { const P = [f.at(-.5, -3.38, y + .55), f.at(4.4, -3.38, y + .55), f.at(4.4, -2.3, y), f.at(-.5, -2.3, y)]; quad(k, P, [tone(k, '#454c4f')], [f.n[0], 1.8, f.n[1]], SURF.IRON); quad(k, P, [tone(k, c, .4)], [-f.n[0], -1.8, -f.n[1]], SURF.IRON); }
  const s = frame(f.p(-4.5, 0), f.p(f.L + 1.5, 0)); rails(k, s, 0, s.L, 7.42, -1, '#b9bdbb', { gap: .9, bars: 4, h: 1.1 });
  if (!k.mobile) { for (const t of [7.2, 7.9]) { const p = f.p(t, -4.4); k.cyl(p[0], p[1], .2, .2, 7.42, 10.3, '#a7acac', { seg: 10, finish: SURF.IRON }); } units(steel(k), r, 7.42, 4, f.rot, 3); }
}
export const warren = building('Warren Building', [WARREN, LINK], 53, (k, at) => { slabBlock(k, at(WARREN)); link(k, at(LINK), at); }, (() => {
  const at = r => place('zakim', r), door = crossing(at).bays[2], ledges = edges(at(WARREN)).map(face).filter(f => f.n[0] < -.5);
  return { walls: [lot(door, .95, 4.35, -.34, 1.07), ...[.35, door.L - .3].map(t => lot(door, t - .08, t + .08, 2.02, 2.18)), ...ledges.map(f => lot(f, -.3, f.L, 0, .5))] };
})());
