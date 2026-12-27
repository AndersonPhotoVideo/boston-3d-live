import { SURF, beam } from './kit.js';
import { front, pane, slab, xyz } from './theatres-parts.js';

const ORIGIN = [337.4, -338.7], U = [.663, -.748], V = [-.748, -.663];
const at = (u, v) => [ORIGIN[0] + U[0] * u + V[0] * v, ORIGIN[1] + U[1] * u + V[1] * v];
const wall = (u0, v0, u1, v1) => front(at(u0, v0), at(u1, v1));
const up = (u, v, y) => { const [x, z] = at(u, v); return [x, y, z]; };
const OUTLINE = [[337.4, -338.7], [318.9, -355.1], [333.5, -371.3], [330.8, -373.6], [342.4, -386.5], [345.3, -384], [352.3, -391.8], [355.5, -388.8], [357, -390.4], [365.9, -382.4], [364.5, -380.8], [371, -375], [352.1, -354.1], [349.1, -356.8], [338.8, -345.4], [341.4, -343]];
const STONE = '#b3a17c', PALE = '#cdbf9f', DARK = '#94845f', SLATE = '#77736b', RED = '#a02a2c', GLASS = '#33404c', LEAD = '#5d5a50', LOUVRE = '#4a443a', LAWN = '#5f7f3c', PATH = '#b9b1a1';
const facing = f => [f.n[0], 0, f.n[1]];

function ogive(s, y0, w, h, n, grow = 0) {
  const r = w / 2 + grow, W = w + grow * 2, spring = Math.max(y0 + .1, y0 + h - w * .866), right = [], left = [];
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 3; right.push([s - r + W * Math.cos(a), spring + W * Math.sin(a)]); left.push([s + r - W * Math.cos(a), spring + W * Math.sin(a)]); }
  return [[s - r, y0], [s + r, y0], ...right, ...left.reverse().slice(1)];
}
function lancet(k, f, s, y0, w, h, { fill = GLASS, trim = .22, out = .2, stone = PALE, bars = 0, ring = 0 } = {}) {
  const n = k.lod ? k.lod === 1 ? 2 : 1 : 4, inner = ogive(s, y0, w, h, n);
  k.poly(inner.map(([a, y]) => xyz(f, a, .05, y)), fill, 0, facing(f));
  if (k.lod === 2) return;
  const outer = ogive(s, y0, w, h, n, trim), P = (p, d) => xyz(f, p[0], d, p[1]);
  for (let i = 1; i < inner.length; i++) {
    const j = (i + 1) % inner.length;
    k.poly([P(inner[i], out), P(outer[i], out), P(outer[j], out), P(inner[j], out)], stone, SURF.ASHLAR, facing(f));
    if (k.lod) continue;
    const e = [inner[j][0] - inner[i][0], inner[j][1] - inner[i][1]], o = [-e[1], e[0]];
    k.poly([P(inner[i], .05), P(inner[j], .05), P(inner[j], out), P(inner[i], out)], stone, 0, [f.u[0] * o[0], o[1], f.u[1] * o[0]]);
  }
  if (k.lod) return;
  slab(k, f, s - w / 2 - trim - .1, s + w / 2 + trim + .1, 0, out + .14, y0 - .2, y0, stone, { finish: SURF.ASHLAR });
  const top = y0 + h - w * .866;
  for (let i = 1; i <= bars; i++) { const x = s - w / 2 + w * i / (bars + 1); slab(k, f, x - .07, x + .07, .05, .16, y0, top + (bars > 2 ? w * .18 : w * .3), stone); }
  if (ring) for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, b = a + Math.PI / 6, c = top + w * .36, q = (r, t) => xyz(f, s + Math.cos(t) * r, .16, c + Math.sin(t) * r);
    k.poly([q(ring - .16, a), q(ring, a), q(ring, b), q(ring - .16, b)], stone, 0, facing(f));
    if (i % 2 === 0) k.poly([q(.12, a - .3), q(.12, a + .3), q(ring - .14, a + .07), q(ring - .14, a - .07)], stone, 0, facing(f));
  }
}
function door(k, f, s, w, h) {
  lancet(k, f, s, .55, w, h, { fill: RED, trim: .38, out: .42 });
  if (k.lod) return;
  slab(k, f, s - .035, s + .035, .05, .1, .55, h - .2, '#6d1b1d');
  for (const q of [-1, 1]) { for (const y of [1.2, 2.2]) slab(k, f, s + q * w * .25 - w * .2, s + q * w * .25 + w * .2, .05, .12, y, y + .09, '#2b2624'); slab(k, f, s + q * .16 - .03, s + q * .16 + .03, .06, .15, 1.5, 1.72, '#c9a86a'); }
  const apex = h + 1.75;
  for (const q of [-1, 1]) beam(k, xyz(f, s + q * (w / 2 + .75), .3, h - .35), xyz(f, s, .3, apex), .3, PALE);
}
function steps(k, f, s, w) {
  for (let i = 0; i < 3; i++) slab(k, f, s - w / 2 - .3 * (3 - i), s + w / 2 + .3 * (3 - i), .02, .5 + .36 * (3 - i), 0, .18 * (i + 1), '#b8b0a0', { finish: SURF.GRANITE });
}
function gable(k, f, eave, ridge, mid = .5, stop = f.L + .2) {
  const P = (s, y) => xyz(f, s, 0, y), m = f.L * mid;
  k.poly([P(0, 0), P(f.L, 0), P(f.L, eave), P(m, ridge), P(0, eave)], STONE, SURF.ASHLAR, facing(f));
  if (k.lod === 2) return;
  for (const [s, e] of [[-.2, m], [stop, m]]) beam(k, xyz(f, s, -.12, eave - .1 + Math.max(0, f.L - s) * (s > m ? (ridge - eave) / m : 0)), xyz(f, e, -.12, ridge + .28), .5, PALE);
  slab(k, f, -.05, Math.min(stop, f.L + .05), 0, .16, 0, 1, DARK, { finish: SURF.ASHLAR });
  if (k.lod) return;
  slab(k, f, m - .09, m + .09, -.2, 0, ridge + .3, ridge + 1.5, PALE); slab(k, f, m - .4, m + .4, -.19, -.01, ridge + .85, ridge + 1.05, PALE);
}
function buttress(k, f, s, h, out = 1) {
  slab(k, f, s - .4, s + .4, 0, out, 0, h * .55, STONE, { finish: SURF.ASHLAR });
  if (k.lod) return;
  const P = (q, d, y) => xyz(f, s + q, d, y), n = facing(f);
  slab(k, f, s - .36, s + .36, 0, out * .55, h * .55, h * .86, STONE, { finish: SURF.ASHLAR });
  for (const [d0, d1, y0, y1] of [[out, out * .55, h * .55, h * .55 + .5], [out * .55, 0, h * .86, h * .86 + .55]]) k.poly([P(-.42, d0, y0), P(.42, d0, y0), P(.42, d1, y1), P(-.42, d1, y1)], PALE, SURF.ASHLAR, [n[0] * .7, .7, n[2] * .7]);
}
function side(k, f, h, bays, { first = 0, tall = 3.9 } = {}) {
  k.wall(f.a, f.b, 0, h, { wall: STONE, finish: SURF.ASHLAR, blank: true });
  if (k.lod === 2) { for (let i = 0; i < bays; i++) pane(k, f, first + (f.L - first) * (i + .3) / bays, first + (f.L - first) * (i + .7) / bays, 1.7, 5, GLASS); return; }
  slab(k, f, 0, f.L, 0, .16, 0, 1, DARK, { finish: SURF.ASHLAR }); slab(k, f, 0, f.L, 0, .22, h - .3, h, PALE, { finish: SURF.ASHLAR });
  for (let i = 0; i < bays; i++) {
    const w = (f.L - first) / bays, m = first + w * (i + .5);
    for (const q of [-.62, .62]) lancet(k, f, m + q, 1.75, .84, tall, { trim: .16, out: .16 });
    buttress(k, f, first + w * i + (i ? 0 : .5), h);
  }
}
function roofs(k, ring, y0, y1) { k.pitched(ring, y0, y1, SLATE, { finish: SURF.SLATE, gable: STONE, gableFinish: SURF.ASHLAR, eaves: -.02 }); }
const plan = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];

function tower(k) {
  const S = 6.1, m = S / 2, faces = [wall(0, 0, S, 0), wall(0, S, 0, 0), wall(S, 0, S, S), wall(S, S, 0, S)], top = 24;
  k.prism(plan(0, 0, S, S), 0, top, { wall: STONE, finish: SURF.ASHLAR, blank: true }, DARK);
  faces.forEach((f, i) => {
    const street = i < 2;
    for (const s of [m - .98, m + .98]) lancet(k, f, s, 15.6, 1.2, 6.6, { fill: LOUVRE, trim: .24, out: .24 });
    if (k.lod === 2) { if (street) pane(k, f, m - .9, m + .9, .3, 3.6, RED); return; }
    for (const y of [9, 14.4]) slab(k, f, -.08, S + .08, 0, .2, y, y + .32, PALE, { finish: SURF.ASHLAR });
    slab(k, f, -.2, S + .2, 0, .34, top - .55, top + .05, PALE, { finish: SURF.ASHLAR });
    if (street) { door(k, f, m, 1.9, 3.7); steps(k, f, m, 2.4); }
    if (street || i === 2) lancet(k, f, m, 10.3, .8, 3.2, { trim: .2, out: .18 });
    for (const s of [.45, S - .45]) { slab(k, f, s - .45, s + .45, 0, .95, street ? 0 : 8, 9, STONE, { finish: SURF.ASHLAR }); slab(k, f, s - .4, s + .4, 0, .6, 9, 15, STONE, { finish: SURF.ASHLAR }); if (!k.lod) { const P = (q, d, y) => xyz(f, s + q, d, y), n = facing(f); for (const [d0, d1, y0, y1] of [[.98, .58, 9, 9.7], [.63, 0, 15, 15.9]]) k.poly([P(-.47, d0, y0), P(.47, d0, y0), P(.47, d1, y1), P(-.47, d1, y1)], PALE, SURF.ASHLAR, [n[0] * .7, .7, n[2] * .7]); } }
    if (!k.lod) for (let y = 16.1; y < 20.6; y += .42) for (const s of [m - .98, m + .98]) slab(k, f, s - .58, s + .58, .05, .13, y, y + .1, '#7b7060');
    if (!k.lod) for (let j = 0; j < 9; j++) slab(k, f, .35 + j * .66, .62 + j * .66, .02, .26, top - .95, top - .55, PALE);
  });
  const r = 2.95, tip = 48, ring = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4, q = r / Math.cos(Math.PI / 8); return at(m + Math.cos(a) * q, m + Math.sin(a) * q); });
  k.pyramid(ring, top, tip, '#b3a17c', SURF.ASHLAR, at(m, m));
  for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const c = (q, w) => at(a ? S - q : q, b ? S - w : w), foot = [c(.05, .05), c(1.75, .05), c(.05, 1.75)];
    k.loft(foot, top, foot.map(() => c(1.6, 1.6)), top + 4.6, STONE, SURF.ASHLAR);
    if (k.lod === 2) continue;
    const p = plan(a ? S - .85 : -.05, b ? S - .85 : -.05, a ? S + .05 : .85, b ? S + .05 : .85);
    k.prism(p, top, top + 1.5, { wall: PALE, finish: SURF.ASHLAR, blank: true }, false); k.pyramid(p, top + 1.5, top + 4.2, STONE, SURF.ASHLAR);
  }
  if (k.lod < 2) for (const [f, y, w, h] of [...faces.map(f => [f, 24.6, 1.15, 3.1]), ...(k.lod ? [] : faces.map(f => [f, 34.2, .62, 1.7]))]) {
    const t = (y - top) / (tip - top), face = m - r * (1 - t), d = -face + .45, back = d - .9 - h * .16, P = (s, q, yy) => xyz(f, m + s, q, yy);
    k.poly([P(-w / 2, d, y), P(w / 2, d, y), P(w / 2, d, y + h * .6), P(0, d, y + h), P(-w / 2, d, y + h * .6)], PALE, SURF.ASHLAR, facing(f));
    k.poly([P(-w * .28, d + .03, y + .2), P(w * .28, d + .03, y + .2), P(w * .28, d + .03, y + h * .52), P(0, d + .03, y + h * .76), P(-w * .28, d + .03, y + h * .52)], LOUVRE, 0, facing(f));
    for (const q of [-1, 1]) {
      const n = [f.u[0] * q, 0, f.u[1] * q];
      k.poly([P(q * w / 2, d, y), P(q * w / 2, back, y), P(q * w / 2, back, y + h * .6), P(q * w / 2, d, y + h * .6)], STONE, SURF.ASHLAR, n);
      k.poly([P(q * w * .62, d + .08, y + h * .54), P(0, d + .08, y + h + .1), P(0, back - .5, y + h + .1), P(q * w * .62, back - .2, y + h * .54)], DARK, SURF.ASHLAR, [n[0] * .7, .6, n[2] * .7]);
    }
  }
  if (k.lod < 2) for (const y of [30.8, 38]) { const t = (tip - y) / (tip - top), q = r * t / Math.cos(Math.PI / 8) + .07, o = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return at(m + Math.cos(a) * q, m + Math.sin(a) * q); }); k.prism(o, y, y + .3, { wall: PALE, blank: true }, PALE); }
  k.box(...at(m, m), .13, .13, tip - .5, tip + 1.7, '#3a352c'); if (k.lod < 2) k.box(...at(m, m), .8, .11, tip + .85, tip + .98, '#3a352c', { rot: Math.atan2(U[1], U[0]) });
}

function build(k) {
  const lite = k.lod === 2;
  roofs(k, plan(.05, 3.3, 30, 24.6), 6.4, 19);
  roofs(k, plan(21.4, -.95, 38.2, 27.95), 7.4, 19.2);
  roofs(k, plan(38.2, -.95, 49.5, 24.1), 6.9, 14.6);
  roofs(k, plan(30, 4.6, 49.45, 22.6), 8, 17.6);
  const nave = wall(0, 24.6, 0, 3.3);
  gable(k, nave, 6.4, 19, .5, 18.4);
  const south = wall(5.9, 3.3, 21.4, 3.3), north = wall(21.4, 24.6, 0, 24.6);
  side(k, south, 6.4, 3, { first: 1 }); side(k, north, 6.4, 5);
  const t1 = wall(21.4, -.95, 38.2, -.95), t2 = wall(38.2, 27.95, 21.4, 27.95), c1 = wall(38.2, -.95, 49.5, -.95), east = wall(49.5, -.95, 49.5, 24.1), c2 = wall(49.5, 24.1, 39.1, 24.1);
  gable(k, t1, 7.4, 19.2); gable(k, t2, 7.4, 19.2); gable(k, c1, 6.9, 14.6); gable(k, c2, 6.9, 14.6, .46);
  k.wall(east.a, east.b, 0, 6.9, { wall: STONE, finish: SURF.ASHLAR, blank: true });
  k.wall(at(21.4, 3.3), at(21.4, -.95), 0, 7.4, { wall: STONE, finish: SURF.ASHLAR, blank: true });
  k.wall(at(21.4, 27.95), at(21.4, 24.6), 0, 7.4, { wall: STONE, finish: SURF.ASHLAR, blank: true });
  k.wall(at(38.2, 24.1), at(38.2, 27.95), 0, 7.4, { wall: STONE, finish: SURF.ASHLAR, blank: true });
  k.poly([up(49.45, 4.6, 6.8), up(49.45, 22.6, 6.8), up(49.45, 22.6, 8), up(49.45, 13.6, 17.6), up(49.45, 4.6, 8)], STONE, SURF.ASHLAR, facing(east));
  k.prism(plan(49.5, 7.7, 51.6, 19.6), 0, 4.8, { wall: STONE, finish: SURF.ASHLAR, blank: true }, false);
  k.poly([up(51.8, 7.5, 4.7), up(51.8, 19.8, 4.7), up(49.5, 19.8, 6.6), up(49.5, 7.5, 6.6)], SLATE, SURF.SLATE, [facing(east)[0] * .6, .8, facing(east)[2] * .6]);
  lancet(k, wall(49.45, -.95, 49.45, 24.1), 14.55, 9.6, 2.2, 4.6, { bars: 1, trim: .24 });
  lancet(k, nave, 9.4, 5.6, 5.4, 9.2, { bars: 3, ring: 1.25, trim: .4, out: .32 });
  lancet(k, t1, 8.4, 4.2, 6, 10.2, { bars: 3, ring: 1.4, trim: .42, out: .34 });
  lancet(k, t2, 8.4, 4.2, 6, 10.2, { bars: 3, ring: 1.4, trim: .42, out: .34 });
  for (const [s, h] of [[3.75, 4.6], [5.65, 6], [7.55, 4.6]]) lancet(k, c1, s, 3.2, 1.25, h, { trim: .22 });
  for (const s of [2.6, 7.6]) lancet(k, c2, s, 2.6, 1.2, 4.4, { trim: .22 });
  if (!lite) {
    door(k, nave, 9.4, 2.3, 4); steps(k, nave, 9.4, 2.8);
    for (const s of [2.6, 15.4]) lancet(k, nave, s, 2.4, 1, 4, { trim: .2 });
    for (const s of [1.9, 14.9]) for (const f of [t1, t2]) lancet(k, f, s, 2.2, .95, 4, { trim: .18 });
    for (const s of [2.2, 22.9]) lancet(k, east, s, 2, 1, 3.8, { trim: .18 });
    for (const f of [t1, t2]) for (const s of [.5, 4, 12.8, f.L - .5]) buttress(k, f, s, s > 1 && s < f.L - 1 ? 5.6 : 8.6, 1.05);
    for (const s of [.9, c1.L - .5]) buttress(k, c1, s, 7.4);
    const apse = wall(51.6, 7.7, 51.6, 19.6);
    for (const s of [2.4, 5.95, 9.5]) lancet(k, apse, s, 1.5, .9, 2.7, { trim: .16 });
    beam(k, up(0, 13.95, 19.05), up(30, 13.95, 19.05), .26, LEAD); beam(k, up(29.8, -.9, 19.25), up(29.8, 27.9, 19.25), .26, LEAD); beam(k, up(30, 13.6, 17.65), up(49.4, 13.6, 17.65), .26, LEAD);
    k.prism(plan(15.4, 21.4, 16.6, 22.6), 9, 15.6, { wall: STONE, finish: SURF.ASHLAR, blank: true }, DARK);
  }
  tower(k);
  for (const r of [plan(8, -4.7, 21, 2.2), plan(23, -4.7, 49.5, -2.1), plan(-6.6, 10.8, -.4, 18), plan(-6.6, 8.4, -.4, 10.6)]) k.cap(r, .03, LAWN, SURF.GRASS);
  if (lite) return;
  k.cap(plan(-6.6, -4.6, -1.7, 8.2), .035, PATH, SURF.PAVING); k.cap(plan(-1.7, -4.6, 7.8, -1.7), .035, PATH, SURF.PAVING);
  k.cap(plan(-6.6, 18.2, -.4, 22.4), .03, LAWN, SURF.GRASS);
  if (k.lod) return;
  for (const [u, v, r, h] of [[9.6, .9, .9, 1.5], [12.4, 1.2, .8, 1.2], [15.6, 1, .95, 1.6], [18.8, 1.1, .85, 1.3], [25, -2.9, .8, 1.2], [41, -2.9, .9, 1.4], [45, -3, .8, 1.1], [-1.5, 20, .9, 1.4], [-1.6, 12, .8, 1.2]]) k.dome(...at(u, v), r, .03, h, '#4a6434', { seg: 9, rings: 4, finish: SURF.SHRUB });
}

export const unionChurch = [{ name: 'Union Church', home: 'northeastern', wide: true, outline: [OUTLINE], height: 24, error: [.12, .7, 3], trees: [at(14.6, -3.4), at(35, -3.6), at(-3.9, 15.6)], build }];
