import { SURF, beam, inset } from './kit.js';
import { edges } from './westend-parts.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { cornice } from './stuart-masonry.js';
import { Glasshouse } from './glasshouse.js';
import { poolMaterial } from './park-parts.js';
import { nightOnly } from './hub.js';
import { words, crest } from './charles-street-letters.js';

const WALL = '#b7ab96', STONE = '#cbbfa9', BRICK = '#8a4a3a', WHITE = '#e8e4d8', COPPER = '#39463f', IRON = '#23282a';
const JOINT = '#9a8f7c', PAD = .15, PANEL = 1.75, STOREY = 4;
const ROWS = [0, 3.6, 7.8, 11, 14.5, 18.5, 22.5, 26.5, 30, 33.5, 37, 40.4, 45.2, 50, 53.6, 57.2, 60.8, 64.4, 68, 72, 76];
const DEEP = 3.6, ARCH = 25.2, LOW = [[1.9, 7.1], [8.9, 14.1], [15.9, 20.9]], HIGH = [[1.9, 7.1], [8.9, 14.1], [15.9, 18.3]], DOORS = [[8.4, 14.2], [15.8, 21.6]], OLD = [4.5, 11.5, 18.4];
const small = { wall: WALL, glass: '#2a3841', refl: .3, bay: 3.5, floor: 3.6, win: [.8, .62], recess: .8, bars: [2, 0] };
const tall = { ...small, floor: 9.6, win: [.8, .91], bars: [2, 2] }, low = { ...small, floor: STOREY, win: [.76, .6] };
const BLUE = [.08, .4, 1.4], TEAL = [.08, .8, .85], NAVY = [.012, .05, .17], WARM = [1.5, 1.35, 1.05];

const HEADS = [[-196.81, -507.08], [-204.46, -485.88]], LAMP = [.125, .097, .062], CAST = [.474, .407, .305], MASON = [.24, .125, .1], RUBBLE = [.597, .521, .397];
const LIT = [37, 52, 87, 145, 150, 162, 175, 189, 204, 225, 241, 277, 284, 296, 344, 352], UNLIT = [1, 2, 4, 7, 10, 11, 12, 15, 18, 20, 21, 22, 23];
const lit = seed => seed * 7 % 10 < 5, edged = (k, ...piece) => { if (!k.lod) (k.edged ||= []).push(piece); };

const steps = (from, by, to) => Array.from({ length: Math.max(0, Math.floor((to - from) / by + 1.001)) }, (_, i) => from + i * by);
export const mark = k => k.batches.body.s.length;
function lay(k, f, from, place, finish) {
  const g = k.batches.body;
  for (let i = from; i < g.s.length; i++) {
    const x = g.p[i * 3] - f.a[0], z = g.p[i * 3 + 2] - f.a[1], nx = g.n[i * 3] / 127, nz = g.n[i * 3 + 2] / 127;
    const uv = place(x * f.u[0] + z * f.u[1], x * f.n[0] + z * f.n[1], g.p[i * 3 + 1] - PAD, Math.abs(nx * f.u[0] + nz * f.u[1]) > .7, g.n[i * 3 + 1] / 127);
    if (!uv) continue;
    g.u[i * 2] = uv[0]; g.u[i * 2 + 1] = uv[1]; if (finish !== undefined) g.s[i] = finish;
  }
}
export const membrane = (k, f, from, levels) => lay(k, f, from, (t, o, y, side, up) => up > .7 && levels.some(v => Math.abs(v - y) < .02) ? [t, o] : null, SURF.MEMBRANE);
export function penthouse(k, x, z, w, d, y0, y1, rot, { wall, fans = 2 }) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + c * u - s * v, z + s * u + c * v], r = [at(-w / 2, -d / 2), at(w / 2, -d / 2), at(w / 2, d / 2), at(-w / 2, d / 2)], from = mark(k);
  k.prism(r, y0, y1, { wall, finish: SURF.IRON, metal: .5, glass: '#5b6064', refl: .06, bay: 1.1, floor: y1 - y0, win: [.55, .62], recess: .12, bars: [0, 3] }, '#8f908d'); membrane(k, frame(r[0], r[1]), from, [y1]);
  if (k.lod > 1) return;
  for (let i = 0; i < fans; i++) { const [a, b] = at((i + .5) * w / fans - w / 2, 0); k.cyl(a, b, Math.min(1.4, d * .32), Math.min(1.4, d * .32), y1, y1 + .7, '#6f7477', { seg: 10, finish: SURF.IRON }); }
}

function cast(k, f, t0, t1, y0, y1, { o0 = 0, o1 = 0, shift = 0, wide = PANEL, lo = 1, hi = 1, bottom = false, left = false, right = false, under } = {}) {
  if (t1 - t0 < .05) return;
  const n = [f.n[0], 0, f.n[1]], m = y => lo + (hi - lo) * (y - y0) / (y1 - y0);
  const put = (a, b, finish) => {
    if (o1 > o0) return slab(k, f, t0, t1, a, b, o0, o1, WALL, { finish, top: false, bottom: bottom && a === y0, left, right, lo: m(a), hi: m(b), under });
    const A = tone(k, WALL, m(a)), B = tone(k, WALL, m(b)); quad(k, [f.at(t0, o1, a), f.at(t1, o1, a), f.at(t1, o1, b), f.at(t0, o1, b)], [A, A, B, B], n, finish);
  };
  if (k.lod > 1) return put(y0, y1, 0);
  for (let j = 0; j < ROWS.length - 1; j++) {
    const r = ROWS[j], s = ROWS[j + 1], a = Math.max(y0, r), b = Math.min(y1, s), from = mark(k);
    if (b - a < .01) continue;
    put(a, b, j ? SURF.LIMESTONE : 0);
    if (j) lay(k, f, from, (t, o, y, side, up) => [(side ? o / (DEEP / 2) : (t - shift) / wide) * 1.74, (2 * j + (Math.abs(up) > .7 ? .5 + o / DEEP * .9 : (y - r) / (s - r))) * .74]);
  }
  if (k.lod || y0 >= ROWS[1]) return;
  const top = Math.min(y1, ROWS[1]), c = [tone(k, JOINT, .84)];
  for (const t of steps(shift - Math.ceil((shift - t0) / wide) * wide, wide, t1)) if (t > t0 + .2 && t < t1 - .2) quad(k, [f.at(t - .014, o1 + .012, y0), f.at(t + .014, o1 + .012, y0), f.at(t + .014, o1 + .012, top), f.at(t - .014, o1 + .012, top)], c, n);
  for (const [on, t, e] of [[left, t0, -1], [right, t1, 1]]) if (on && o1 > o0) { const q = (o0 + o1) / 2; quad(k, [f.at(t + e * .012, q - .011, y0), f.at(t + e * .012, q + .011, y0), f.at(t + e * .012, q + .011, top), f.at(t + e * .012, q - .011, top)], [tone(k, JOINT, .7)], [f.u[0] * e, 0, f.u[1] * e]); }
}
function field(k, f, t0, t1, y0, y1, spec, seed) {
  k.wall(f.p(t0), f.p(t1), y0, y1, spec, 0, seed);
  if (k.lod) return;
  const n = [f.n[0], 0, f.n[1]], c = [tone(k, JOINT)], put = (a, b, v0, v1, o) => quad(k, [f.at(a, o, v0), f.at(b, o, v0), f.at(b, o, v1), f.at(a, o, v1)], c, n);
  for (const t of steps(t0 + spec.bay, spec.bay, t1 - .2)) put(t - .011, t + .011, y0, y1, .02);
  for (const y of steps(y0 + spec.floor, spec.floor, y1 - .2)) put(t0, t1, y - .024, y + .024, .022);
}
function band(k, f, y0, y1, parts, seed, opts) {
  let t = 0;
  for (const [a, b, spec] of [...parts, [f.L, f.L]]) { cast(k, f, t, a, y0, y1, opts); if (spec) field(k, f, a, b, y0, y1, spec, seed); t = b; }
}
const upper = (k, f, t0, t1, seed, opts) => { band(k, f, 40.4, 50, [[t0, t1, tall]], seed, opts); band(k, f, 50, 68, [[t0, t1, small]], seed, opts); band(k, f, 68, 76, [], seed, opts); };
function trim(k, f, t0, t1, y0, y1, o0, o1, c, opts = {}) {
  const from = mark(k), long = t1 - t0 > 2.2, m = (t0 + t1) / 2, h = Math.min(1, .6 / (y1 - y0)), w = long ? 1 : Math.min(1, 1.6 / (t1 - t0));
  slab(k, f, t0, t1, y0, y1, o0, o1, c, { finish: SURF.LIMESTONE, ...opts }); if (y1 < 24) edged(k, f, t0, t1, y0, y1, o1);
  lay(k, f, from, (t, o, y, side, up) => [(side ? o - o0 : (t - m) * w) + .87, .37 + (Math.abs(up) > .7 ? Math.min(.6, o1 - o0) * ((o - o0) / (o1 - o0) - .5) : (y - (y0 + y1) / 2) * h)]);
}

function sash(k, f, o, t, y, w, h, seed, { flat = false } = {}) {
  k.wall(f.p(t - w / 2, o + .05), f.p(t + w / 2, o + .05), y, y + h, { wall: WHITE, finish: SURF.PAINT, glass: '#4d5c63', refl: .22, bay: w, floor: h, fit: false, win: [.8, .9], recess: .08, bars: [0, 1], seed: -seed }, 0);
  if (k.lod > 1) return;
  const e = { left: false, right: false, top: !k.lod };
  trim(k, f, t - w / 2 - .16, t + w / 2 + .16, y - .24, y, o, o + .24, STONE, e);
  trim(k, f, t - w / 2 - .2, t + w / 2 + .2, y + h, y + h + .42, o, o + .14, STONE, e);
  if (k.lod) return;
  for (const s of [-1, 1]) { slab(k, f, t + s * w / 2 - .07, t + s * w / 2 + .07, y, y + h, o, o + .12, WHITE, { finish: SURF.PAINT, top: false, bottom: false }); edged(k, f, t + s * w / 2 - .07, t + s * w / 2 + .07, y, y + h, o + .12); }
  slab(k, f, t - w / 2, t + w / 2, y + h * .5 - .04, y + h * .5 + .04, o + .05, o + .1, WHITE, { finish: SURF.PAINT, left: false, right: false }); edged(k, f, t - w / 2 + .07, t + w / 2 - .07, y + h * .5 - .04, y + h * .5 + .04, o + .1);
  if (!flat) trim(k, f, t - .17, t + .17, y + h - .02, y + h + .72, o, o + .22, STONE);
}
function grating(k, f, o, t, y, w, h, on) {
  if (on) k.wall(f.p(t - w / 2, o + .04), f.p(t + w / 2, o + .04), y, y + h, { wall: IRON, finish: SURF.IRON, glass: '#20272b', refl: .3, bay: w, floor: h, fit: false, win: [.96, .96], recess: .02, bars: [0, 0], seed: -on });
  else quad(k, [f.at(t - w / 2, o + .04, y), f.at(t + w / 2, o + .04, y), f.at(t + w / 2, o + .04, y + h), f.at(t - w / 2, o + .04, y + h)], [tone(k, '#20272b')], [f.n[0], 0, f.n[1]], 0, true);
  if (k.lod) return;
  trim(k, f, t - w / 2 - .1, t + w / 2 + .1, y - .16, y, o, o + .14, STONE); trim(k, f, t - w / 2 - .1, t + w / 2 + .1, y + h, y + h + .2, o, o + .1, STONE);
  for (let i = 1; i < 6; i++) slab(k, f, t - w / 2 + w * i / 6 - .02, t - w / 2 + w * i / 6 + .02, y, y + h, o + .06, o + .09, '#59605f', { finish: SURF.IRON, top: false, bottom: false });
}

const pair = (k, f, o, t, y, w, h, seed, more) => { const from = lit(seed) ? LIT : UNLIT; for (const s of [0, 1]) sash(k, f, o, t + (s * 2 - 1) * (w / 2 + .2), y, w, h, from[(seed * 3 + s) % from.length], more); };
function masonry(k, f, o, t0, t1, mids, seed, { rough = true, top = 22.6 } = {}) {
  const n = [f.n[0], 0, f.n[1]], face = (a, b, c, finish, lo = .86) => quad(k, [f.at(t0, o, a), f.at(t1, o, a), f.at(t1, o, b), f.at(t0, o, b)], [tone(k, c, lo), tone(k, c, lo), tone(k, c), tone(k, c)], n, finish);
  face(3.3, 8.3, BRICK, SURF.BRICK); face(8.3, top, BRICK, SURF.BRICK, .94);
  slab(k, f, t0, t1, 0, 3.3, o, o + .14, STONE, { finish: SURF.COURSED, left: false, right: false, lo: .72 });
  trim(k, f, t0, t1, 3.3, 3.62, o, o + .22, STONE, { left: false, right: false });
  if (k.lod > 1) return;
  trim(k, f, t0, t1, 8.3, 8.75, o, o + .2, STONE, { left: false, right: false }); trim(k, f, t0, t1, 18.7, 19.25, o, o + .16, STONE, { left: false, right: false });
  if (!k.lod && rough) for (let y = 3.95; y < 8.2; y += .62) {
    const beside = y + .44 > 3.95 && y < 7.95; let t = t0;
    for (const m of [...(beside ? mids : []), null]) { const e = m === null ? t1 : m - 1.72; if (e - t > .1) slab(k, f, t, e, y, y + .44, o, o + .05, '#94503f', { finish: SURF.BRICK, bottom: false }); if (m !== null) t = m + 1.72; }
  }
  mids.forEach((t, i) => {
    pair(k, f, o, t, 4.25, 1.3, 2.9, seed + i * 5); pair(k, f, o, t, 15.1, 1.2, 2.5, seed + i * 5 + 2, { flat: true }); pair(k, f, o, t, 20.1, 1.05, 1.65, seed + i * 5 + 3, { flat: true });
    for (const s of [-1, 1]) grating(k, f, o + .14, t + s * .95, 1.05, 1.1, 1.35, (seed + i * 2 + s) % 3 ? 0 : LIT[(seed + i) % LIT.length]);
  });
}

function loggia(k, f, sheet, lamps, washes) {
  const back = -DEEP, S = { o0: back, shift: .9 };
  const posts = (open, y0, y1, end) => { let t = 0; for (const [a, b] of [...open, [end, end]]) { cast(k, f, t, a, y0, y1, { ...S, left: t > 0, right: a < f.L, lo: y0 ? 1 : .88 }); t = b; } };
  posts(LOW, 0, 7, f.L); cast(k, f, 0, f.L, 7, 14, { ...S, bottom: true, under: .6 });
  posts(HIGH, 14, ARCH, 19.2); cast(k, f, 0, 19.2, ARCH, 40.4, { ...S, bottom: true, under: .5 });
  cast(k, f, 19.2, f.L, 14, 14.5, S); field(k, f, 19.2, 26.2, 14.5, 26.5, low, 13); cast(k, f, 26.2, f.L, 14.5, 26.5, S); cast(k, f, 19.2, f.L, 26.5, 40.4, S);
  for (const [y0, y1] of [[0, 7.8], [13.6, ARCH + .8]]) k.poly([f.at(f.L, back - .7, y0), f.at(0, back - .7, y0), f.at(0, back - .7, y1), f.at(f.L, back - .7, y1)], '#3a3732', 0, [f.n[0], 0, f.n[1]]);
  for (const y of [7.8, ARCH + .8]) k.poly([f.at(0, 0, y), f.at(21, 0, y), f.at(21, back - .7, y), f.at(0, back - .7, y)], '#3a3732', 0, [0, -1, 0]);
  const n = [f.n[0], 0, f.n[1]], wall = (a, b, y0, y1, c, m, finish) => quad(k, [f.at(a, back, y0), f.at(b, back, y0), f.at(b, back, y1), f.at(a, back, y1)], [tone(k, c, m)], n, finish);
  if (k.lod > 1) { wall(1.9, 20.9, 0, 7, BRICK, .6, SURF.BRICK); wall(1.9, 18.3, 14, ARCH, BRICK, .55, SURF.BRICK); return; }
  masonry(k, f, back, 1.9, 21, OLD, 31);
  pair(k, f, back, 4.5, 10.1, 1.2, 2.4, 51);
  cornice(k, { ...f, p: (t, o = 0) => f.p(t, o + back), at: (t, o, y) => f.at(t, o + back, y) }, 24.9, 2.3, .9, COPPER, { t0: 1.9, t1: 18.3, ends: false, dentil: .8, finish: SURF.COPPER });
  wall(1.9, 18.3, 24.9, ARCH, '#55524c', .6, 0);
  for (const [a, b] of LOW) for (const t of [a + 1.3, b - 1.3]) lamps.push([f, t, -1.7, 6.96]);
  const sign = (t, o, y, w, h, parts, glow) => {
    slab(k, f, t, t + w, y, y + h, o - .08, o, '#e4e6e1', { finish: SURF.PAINT, rear: true });
    parts.forEach(([a, b, c, d, colour], i) => quad(k, [f.at(t + a * w, o + .01 + i * .004, y + c * h), f.at(t + b * w, o + .01 + i * .004, y + c * h), f.at(t + b * w, o + .01 + i * .004, y + d * h), f.at(t + a * w, o + .01 + i * .004, y + d * h)], [tone(k, colour)], n, SURF.PAINT));
    washes.push([f, t, t + w, y, y + h, o + .05, glow, glow]);
  };
  const desk = [[0, 1, .36, .6, '#c8201c'], [.06, .2, .7, .92, '#2fb3b4'], [.26, .86, .72, .9, '#2a62a8'], [.16, .84, .43, .53, '#f0f0ec'], [.1, .76, .12, .24, '#6a7076']], dim = [.1, .1, .095];
  sign(7.25, .12, 1.35, 1.5, 1.35, desk, dim); sign(23.4, .12, 1.5, 1.7, 1.2, desk, dim);
  sign(23.75, .12, 2.95, 1, 1, [[0, 1, 0, 1, '#1554b4'], [.22, .38, .2, .8, '#f0f0ec'], [.62, .78, .2, .8, '#f0f0ec'], [.38, .62, .43, .58, '#f0f0ec']], [.045, .07, .13]);
  for (const t of [22.2, 27.4, 32.6, 37.4]) washes.cones.push([f, t]);
  if (k.lod) return;
  for (const t of [22.2, 27.4, 32.6, 37.4]) sconce(k, f, t, 3.3, sheet);
  slab(k, f, 28.6, 30.9, 0, 2.5, 0, .06, '#555b5b', { metal: true }); slab(k, f, 28.5, 31, 2.5, 2.66, 0, .5, '#8f9390', { metal: true }); slab(k, f, 29.72, 29.78, .05, 2.45, .06, .08, '#2f3434', { finish: SURF.IRON });
  for (const t of [29.5, 30]) slab(k, f, t - .03, t + .03, .9, 1.25, .06, .12, '#c9cccb', { metal: true });
}
function sconce(k, f, t, y, sheet) {
  const p = f.p(t, .32); slab(k, f, t - .08, t + .08, y - .5, y + .1, 0, .09, '#5c6262', { metal: true }); beam(k, f.at(t, .05, y - .3), f.at(t, .32, y - .12), .05, '#5c6262', { metal: true });
  k.cyl(p[0], p[1], .09, .26, y - .12, y + .3, '#7c8282', { seg: 8, metal: true, cap: false });
  sheet.poly(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [p[0] + Math.cos(a) * .24, y + .29, p[1] + Math.sin(a) * .24]; }), WARM, [0, 1, 0]);
}

function entrance(k, f, g, lamps, washes) {
  const back = -4.2, top = 6.2, S = { o0: back, shift: .5 }, n = [f.n[0], 0, f.n[1]];
  let t = 0; for (const [a, b] of [...DOORS, [f.L, f.L]]) { cast(k, f, t, a, 0, top, { ...S, shift: t > 0 && a < f.L ? (t + a) / 2 : S.shift, left: t > 0, right: a < f.L, lo: .88 }); t = b; }
  cast(k, f, 0, f.L, top, 14.5, { ...S, bottom: true, under: .62 });
  const [[a, b], [c, d]] = DOORS, rect = (t0, t1, y0, y1, o) => [f.at(t0, o, y0), f.at(t1, o, y0), f.at(t1, o, y1), f.at(t0, o, y1)], put = (t0, t1, y0, y1, o, colour) => g.rooms.poly(rect(t0, t1, y0, y1, o), colour, n);
  if (k.lod > 1) { quad(k, rect(a, d, 0, top, back + .1), [tone(k, '#4f7f78')], n); return; }
  const lit = (v, m) => v.map(x => x * m);
  for (const [p, q] of DOORS) {
    quad(k, rect(p, q, 4.9, top, back), [tone(k, '#8ecabb')], n, SURF.PAINT); g.pane(rect(p, q, 4.9, top, back + .04), 'clear'); quad(k, rect(p, q, 3.7, 4.9, back + .03), [tone(k, '#dfe3e1')], n, SURF.PAINT);
    washes.push([f, p, q, 3.75, 4.85, back + .055, [.12, .115, .1], [.12, .115, .1]], [f, p, q, 4.95, top, back + .03, [.03, .11, .09], [.02, .07, .06]]);
    put(p, q, 0, 3.7, back - 5, lit([.62, .5, .36], .26));
    g.rooms.poly([f.at(p, back, .02), f.at(q, back, .02), f.at(q, back - 5, .02), f.at(p, back - 5, .02)], lit([.34, .3, .25], .36), [0, 1, 0]);
    g.rooms.poly([f.at(p, back - 5, 3.7), f.at(q, back - 5, 3.7), f.at(q, back, 3.7), f.at(p, back, 3.7)], lit([.95, .92, .84], .22), [0, -1, 0]);
    for (const [x, e] of [[p, 1], [q, -1]]) g.rooms.poly([f.at(x, back, 0), f.at(x, back - 5, 0), f.at(x, back - 5, 3.7), f.at(x, back, 3.7)], lit([.7, .62, .5], .26), [f.u[0] * e, 0, f.u[1] * e]);
    if (!k.lod) for (const x of steps(p + .9, 1.5, q - .9)) g.rooms.poly([f.at(x - .5, back - 3.4, 3.66), f.at(x + .5, back - 3.4, 3.66), f.at(x + .5, back - 1, 3.66), f.at(x - .5, back - 1, 3.66)], [1.3, 1.24, 1.1], [0, -1, 0]);
    slab(k, f, p + .8, q - 1.2, 0, 1.08, back - 4, back - 3.3, '#8b6a4a', { finish: SURF.PAINT }); slab(k, f, p + .7, q - 1.1, 1.08, 1.14, back - 4.05, back - 3.2, '#d8d5cc', { finish: SURF.PAINT });
    g.pane(rect(p, q, 0, 3.7, back + .02), 'clear');
    for (let i = 0; i <= 4; i++) slab(k, f, p + (q - p) * i / 4 - .05, p + (q - p) * i / 4 + .05, 0, 3.7, back, back + .1, '#c7ccca', { metal: true, top: false, bottom: false });
    slab(k, f, p, q, 2.5, 2.62, back, back + .1, '#c7ccca', { metal: true, left: false, right: false });
    for (const x of [p + 1.4, q - 1.4]) lamps.push([f, x, -2, top - .04]);
  }
  words(k, f, g.rooms, 'Mass Eye and Ear', a + 1.9, b - .4, 4.05, NAVY, { o0: back + .05, o1: back + .09, weight: .14, sides: false }); crest(k, f, g.rooms, a + 1, 3.98, .68, lit(TEAL, .2), { o1: back + .09 });
  const m = (a + b) / 2, r = 1.75, N = k.lod ? 8 : 16, arc = (i, y, e = 0) => { const q = i / N * Math.PI; return f.at(m - Math.cos(q) * (r + e), back + .1 + Math.sin(q) * (r + e) * .82, y); };
  for (let i = 0; i < N; i++) {
    const q = (i + .5) / N * Math.PI, u = -Math.cos(q), v = Math.sin(q), nn = [f.u[0] * u + f.n[0] * v, 0, f.u[1] * u + f.n[1] * v];
    g.rooms.poly([arc(i, 2.95), arc(i + 1, 2.95), arc(i + 1, 3.4), arc(i, 3.4)], [.55, .04, .03], nn); g.rooms.poly([arc(i, 2.5), arc(i + 1, 2.5), arc(i + 1, 2.95), arc(i, 2.95)], [.42, .42, .4], nn);
    if (i % (N / 8) === 0) beam(k, arc(i, 0), arc(i, 2.5), .06, '#aeb4b3', { metal: true });
  }
  quad(k, Array.from({ length: N + 1 }, (_, i) => arc(i, 3.4)), [tone(k, '#a9aeac')], [0, 1, 0], 0, true);
  const low = { o0: .03, o1: .14, weight: .15, sides: false }; words(k, f, g.rooms, 'Mass Eye and Ear', 1.75, 5.4, 2.75, BLUE, low); crest(k, f, g.rooms, .6, 2.7, .95, TEAL, { o1: .14 });
  for (const t of [7.4, 15, 22.6]) washes.cones.push([f, t]);
  if (k.lod) return;
  words(k, f, g.rooms, 'Mass General Brigham', 1.75, 5.1, 3.3, BLUE, low);
  sconce(k, f, 7.4, 3.2, g.rooms); sconce(k, f, 15, 3.2, g.rooms); sconce(k, f, 22.6, 3.2, g.rooms);
  const from = mark(k); slab(k, f, .6, 6.4, 0, .55, .45, 1.55, '#a89c88', { finish: SURF.CONCRETE, rear: true }); slab(k, f, .5, 6.5, .55, .63, .38, 1.62, '#b9ad99', { finish: SURF.CONCRETE, rear: true });
  lay(k, f, from, (t, o, y, side, up) => [side ? o + .17 : t - .5 + .1, up > .7 ? .1 + (o - .38) * .8 : y + .02]);
  for (let i = 0; i < 9; i++) { const p = f.p(.95 + i * .63, 1); k.dome(p[0], p[1], .4, .55, .62 + (i * 7 % 4) * .07, i % 3 ? '#3f5a35' : '#4a6840', { seg: 7, rings: 3, finish: SURF.SHRUB }); }
  for (const t of [1.6, 4.2]) { slab(k, f, t, t + 1.8, .4, .46, 1.72, 2.15, '#3c4a43', { finish: SURF.PAINT, rear: true }); slab(k, f, t, t + 1.8, .55, .95, 1.66, 1.71, '#3c4a43', { finish: SURF.PAINT, rear: true }); for (const e of [.15, 1.6]) slab(k, f, t + e, t + e + .06, 0, .42, 1.74, 2.12, IRON, { finish: SURF.IRON, rear: true }); }
}

function wing(k, ring) {
  const [A, B, C] = ring, west = frame(B, A), north = frame(C, B), mid = [[west, [4.2, 9.6], 3], [north, [3.3, 11.1], 17]];
  for (const [f, t, seed] of mid) {
    masonry(k, f, 0, 0, f.L, t, seed); cornice(k, f, 24.9, 2.3, .95, COPPER, { t0: .01, t1: f.L - .01, dentil: .85, finish: SURF.COPPER });
    if (k.lod < 2) for (const x of t) pair(k, f, 0, x, 10.1, 1.2, 2.5, seed + Math.round(x));
  }
  if (k.lod < 2) {
    const f = north, m = f.L / 2, n = k.lod ? 5 : 10, w = .85, ring = (r, o, y) => [f.at(m - r, o, 9.9), f.at(m + r, o, 9.9), ...Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return f.at(m + Math.cos(a) * r, o, y + Math.sin(a) * r); })];
    quad(k, ring(w + .34, .1, 12.3), [tone(k, STONE)], [f.n[0], 0, f.n[1]], SURF.LIMESTONE); quad(k, ring(w, .14, 12.3), [tone(k, '#3d4950')], [f.n[0], 0, f.n[1]], 0, true);
    for (const e of [-.28, .28]) slab(k, f, m + e - .035, m + e + .035, 9.9, 13, .14, .2, WHITE, { finish: SURF.PAINT }); trim(k, f, m - 1.5, m + 1.5, 9.5, 9.9, 0, .4, STONE); trim(k, f, m - 1.1, m + 1.1, 5.4, 6.8, 0, .14, STONE);
  }
  const from = mark(k), q = inset(ring, 1.5); k.cap(ring, 24.9, '#6d6b66');
  k.prism(q, 24.9, 28.9, { wall: '#c9c3b4', finish: SURF.PAINT, glass: '#46545b', refl: .25, bay: 2.6, floor: 4, win: [.5, .42], recess: .16, bars: [1, 0] }, { floor: '#9b9a94', wall: '#c9c3b4', height: .5, thick: .25, finish: SURF.PAINT });
  membrane(k, west, from, [24.9, 28.9]);
}

const bayLight = y => y > 10 ? 1.5 * Math.exp(-(y - 14) / 5) : .5 + 1.2 * Math.exp((y - 7) / 2.5);
function lamplight(k, f, heads, washes) {
  const spots = heads.map(([x, z]) => [(x - f.a[0]) * f.u[0] + (z - f.a[1]) * f.u[1], (x - f.a[0]) * f.n[0] + (z - f.a[1]) * f.n[1]]);
  const reach = (t, y) => spots.reduce((e, [a, o]) => { const r = Math.hypot(t - a, y - 7.4, o); return e + Math.max(0, o) / r * 25 / (r * r); }, .26 * Math.max(0, 1 - y / 41) ** 2);
  const split = (a, b, from, by) => [a, ...steps(from + Math.ceil((a + .2 - from) / by) * by, by, b - .2), b], levels = k.lod ? [0, 7, 14, 19.6, ARCH] : ROWS;
  return (t0, t1, y0, y1, o, tint, { by = k.lod ? 5.25 : PANEL, shift = .9, light = reach } = {}) => {
    const T = split(t0, t1, shift, by), Y = [y0, ...levels.filter(y => y > y0 + .2 && y < y1 - .2), y1];
    for (let j = 1; j < Y.length; j++) for (let i = 1; i < T.length; i++) {
      const a = T[i - 1], b = T[i], lo = Y[j - 1], hi = Y[j], m = k.lod ? 1 : .86 + .28 * (Math.abs(Math.sin((Math.round(a / by) * 12.9898 + j * 78.233 + y0) * 1.7) * 43758.5) % 1);
      const c = (t, y) => { const e = light(t, y) * m; return tint.map((v, q) => v * LAMP[q] * e); };
      washes.push([f, a, b, lo, hi, k.lod ? Math.max(o, .12) : o, c(a, lo), c(a, hi), c(b, lo), c(b, hi)]);
    }
  };
}
function litWest(k, f, heads, washes) {
  const paint = lamplight(k, f, heads, washes), gaps = (open, y0, y1, end) => { let t = 0; for (const [a, b] of [...open, [end, end]]) { paint(t, a, y0, y1, .03, CAST); t = b; } };
  gaps(LOW, 0, 7, f.L); paint(0, f.L, 7, 14, .03, CAST); gaps(HIGH, 14, ARCH, 19.2); paint(26.2, f.L, 14, ARCH, .03, CAST); paint(0, f.L, ARCH, 40.4, .03, CAST, k.lod ? { by: 9 } : {});
  const whole = { by: 9 }, sills = [[14, 15.3], [17.7, 19.3], [21.7, 23.3]];
  for (const [y0, y1] of sills) { paint(19.2, 26.2, y0, y1, .03, CAST, whole); for (const [a, b] of [[19.2, 19.62], [22.28, 23.12], [25.78, 26.2]]) paint(a, b, y1, y1 + 2.4, .03, CAST, whole); }
  const up = (t, y) => bayLight(y) * (1 - .5 * t / DEEP), down = (t, y) => bayLight(y), rear = { ...f, p: (t, o = 0) => f.p(t, o - DEEP), at: (t, o, y) => f.at(t, o - DEEP, y) }, back = lamplight(k, rear, [], washes), inside = { by: 9, light: down };
  for (const [a, b] of LOW) { back(a, b, .05, 3.28, .17, RUBBLE, inside); if (k.lod) back(a, b, 3.66, 7, .03, MASON, inside); }
  if (!k.lod) LOW.forEach(([a, b], i) => { const m = OLD[i]; back(a, m - 1.76, 3.66, 7, .075, MASON, inside); back(m - 1.76, m + 1.76, 3.66, 7, .03, MASON, inside); back(m + 1.76, b, 3.66, 7, .075, MASON, inside); });
  for (const [a, b] of HIGH) back(a, b, 14, 24.9, .03, MASON, inside);
  for (const [open, y0, y1, light] of [[HIGH, 14, ARCH, up], ...(k.lod ? [] : [[LOW, 0, 7, down]])]) for (const [a, b] of open) for (const [side, near] of [[frame(f.p(b, -DEEP), f.p(b)), false], [frame(f.p(a), f.p(a, -DEEP)), true]]) lamplight(k, side, [], washes)(0, DEEP, y0, y1, .03, CAST, { by: DEEP / 2, shift: 0, light: (t, y) => light(near ? DEEP - t : t, y) });
}
function litWing(k, f, mids, heads, washes) {
  const paint = lamplight(k, f, heads, washes), beside = (y0, y1, o, tint, wide) => { let t = 0; for (const m of [...mids, f.L + wide]) { if (m - wide - t > .1) paint(t, m - wide, y0, y1, o, tint, { by: 9 }); t = m + wide; } };
  paint(0, f.L, 8.75, 18.7, .03, MASON, { by: k.lod ? 7 : 2.7 });
  if (k.lod) return;
  paint(0, f.L, 19.25, 22.6, .03, MASON, { by: 2.7 }); beside(.05, 3.28, .17, RUBBLE, 1.72); beside(3.66, 8.28, .075, MASON, 1.76);
  const whole = { by: 9 };
  for (const m of mids) {
    paint(m - 1.76, m + 1.76, 3.66, 8.28, .03, MASON, whole); paint(m - 1.72, m + 1.72, 2.62, 3.28, .17, RUBBLE, whole); paint(m - 1.72, m + 1.72, .05, .88, .17, RUBBLE, whole);
    for (const [a, b] of [[-1.72, -1.61], [-.29, .29], [1.61, 1.72]]) paint(m + a, m + b, .9, 2.6, .17, RUBBLE, whole);
  }
}

function litEdges(k, heads, washes) {
  const paints = new Map();
  for (const [f, t0, t1, y0, y1, o] of k.edged || []) {
    if (!paints.has(f)) paints.set(f, lamplight(k, f, heads, washes));
    paints.get(f)(t0, t1, y0, y1, o + .012, RUBBLE, { by: 99, ...(o < -1 ? { light: (t, y) => bayLight(y) } : {}) });
  }
}

function glow(k, lamps, washes) {
  const T = k.T, pos = [], col = [], idx = [], put = (P, C) => { const s = pos.length / 3; P.forEach((p, i) => { pos.push(p[0], p[1] + .15, p[2]); col.push(...C[i]); }); for (let i = 1; i < P.length - 1; i++) idx.push(s, s + i, s + i + 1); };
  for (const [f, t, o] of lamps) { const n = k.lod ? 5 : 12, c = f.at(t, o + .5, .1), P = [c], C = [[.2, .165, .11]]; for (let i = 0; i <= n; i++) { const a = -i / n * Math.PI * 2; P.push([c[0] + Math.cos(a) * 3.1, .1, c[2] + Math.sin(a) * 3.1]); C.push([0, 0, 0]); } put(P, C); }
  for (const [f, t] of washes.cones) { const n = k.lod ? 3 : 10, P = [f.at(t, .035, 3.62)], C = [[.075, .057, .034]]; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; P.push(f.at(t + Math.cos(a) * 1.05, .035, 3.62 + Math.sin(a) * 3.1)); C.push([0, 0, 0]); } put(P, C); }
  for (const [f, a, b, y0, y1, o, lo, hi, lo2 = lo, hi2 = hi] of washes) put([f.at(a, o, y0), f.at(b, o, y0), f.at(b, o, y1), f.at(a, o, y1)], [lo, lo2, hi2, hi]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new T.Mesh(g, poolMaterial(T)); m.name = 'hospital lamps'; m.renderOrder = 2; k.extras.push(m); nightOnly(k);
}

export function eyeAndEarBuild(k, _, at) {
  const body = at([[-202.7, -479.9], [-189.2, -516.5], [-172.4, -510.4], [-167.2, -523.6], [-165.9, -527], [-139.5, -517.5], [-156.7, -470.4], [-163.2, -472.7], [-165.5, -466.4]]), annex = at([[-185.8, -515.3], [-180.9, -528.5], [-167.2, -523.6], [-172.4, -510.4]]);
  const g = new Glasshouse(k, 1.5), lamps = [], washes = Object.assign([], { cones: [] });
  for (const e of edges(body)) {
    const f = frame(e.a, e.b), west = e.n[0] < -.6 && e.l > 30, south = e.n[1] > .6 && e.l > 30;
    const long = e.l > 45, opts = { shift: west ? .9 : .5, wide: west || south || long ? PANEL : 1.2 };
    if (west) { loggia(k, f, g.rooms, lamps, washes); if (k.lod < 2) litWest(k, f, at(HEADS), washes); upper(k, f, .9, 25.4, 2, opts); }
    else if (south) { entrance(k, f, g, lamps, washes); band(k, f, 14.5, 26.5, [[7.5, 32, low]], 6, opts); band(k, f, 26.5, 40.4, [], 6, opts); upper(k, f, 7.5, 32, 6, opts); }
    else if (long) { band(k, f, 0, 14.5, [], 8, opts); band(k, f, 14.5, 26.5, [[7.5, 21.5, low], [28.5, 42.5, low]], 8, opts); band(k, f, 26.5, 40.4, [], 8, opts); upper(k, f, 7.5, 42.5, 8, opts); }
    else band(k, f, 0, 76, [], 1, opts);
    if (e.n[1] < -.6 && e.l > 10 && k.lod < 2) { const [c] = at([NW]), t = (c[0] - f.a[0]) * f.u[0] + (c[1] - f.a[1]) * f.u[1]; if (Math.abs(t - f.L) < .5) lamplight(k, f, [], washes)(t - 3.6, t, 0, 40.4, .03, CAST, { by: 9 }); }
    if (west && k.lod < 2) { words(k, f, g.rooms, 'Mass Eye and Ear', 3.9, 15.4, 35.3, BLUE, { o0: .1, o1: .34 }); crest(k, f, g.rooms, 1.1, 35.1, 2.5, TEAL, { o1: .34 }); if (!k.lod || !k.mobile) words(k, f, g.rooms, 'Mass General Brigham', 3.9, 13.6, 37.15, BLUE, { o0: .1, o1: .3 }); }
    if (k.lod < 2) { cast(k, frame(e.b, e.a), 0, e.l, 72, 76, { ...opts, lo: .8 }); if (e.l > 10) trim(k, f, 0, f.L, 75.7, 76.02, -.5, .06, '#a79c88', { left: false, right: false }); }
  }
  const roof = k.lod < 2 ? 72 : 75.9, from = mark(k); k.cap(body, roof, '#a9a69e'); membrane(k, frame(SW, SE), from, [roof]);
  const [c] = at([[-170, -494]]); penthouse(k, c[0], c[1], 17, 12, 72, 77, .35, { wall: '#a8a59d', fans: 3 });
  wing(k, annex);
  if (k.lod < 2) for (const [a, b, t] of [[1, 0, [4.2, 9.6]], [2, 1, [3.3, 11.1]]]) litWing(k, frame(annex[a], annex[b]), t, at(HEADS), washes);
  litEdges(k, at(HEADS), washes);
  for (const [f, t, o, y] of lamps) g.rooms.poly([f.at(t - .3, o - .3, y), f.at(t + .3, o - .3, y), f.at(t + .3, o + .3, y), f.at(t - .3, o + .3, y)], WARM, [0, -1, 0]);
  if (k.lod < 2) { glow(k, lamps, washes); g.finish(); }
}

const NW = [-189.2, -516.5], SW = [-202.7, -479.9], SE = [-165.5, -466.4], A0 = [-172.4, -510.4], A1 = [-167.2, -523.6];
const notch = (a, b, open, deep) => { const f = frame(a, b); return [a, ...open.flatMap(([p, q]) => [f.p(p), f.p(p, -deep), f.p(q, -deep), f.p(q)])]; };
const fruit = frame(SW, SE), DRUM = (DOORS[0][0] + DOORS[0][1]) / 2;
export const HOSPITAL_WALLS = [
  Array.from({ length: 7 }, (_, i) => fruit.p(DRUM - Math.cos(i / 6 * Math.PI) * 1.8, -4.15 + Math.sin(i / 6 * Math.PI) * 1.5)),
  [fruit.p(.5, .02), fruit.p(6.5, .02), fruit.p(6.5, 2.1), fruit.p(.5, 2.1)],
  [...notch(NW, SW, LOW, DEEP - .05), ...notch(SW, SE, DOORS, 4.1), SE, [-163.2, -472.7], [-156.7, -470.4], [-139.5, -517.5], [-165.9, -527], A1, A0],
  [[-185.8, -515.3], [-180.9, -528.5], A1, A0],
];
