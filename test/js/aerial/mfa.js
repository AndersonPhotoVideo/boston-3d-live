import { tidy, beam, SURF, PROFILE } from './kit.js';
import { front, pane, slab, face, xyz } from './theatres-parts.js';
import { plan, box4, walls, stack, trims, belt } from './south-parts.js';
import { Pen, horse, figure, blob } from './statues-west.js';

const at = plan(297.8, 549.4, .8893, -.4573), B = (a, b, c, d) => box4(at, a, b, c, d);
const stone = '#b0a598', pale = '#bdb3a5', base = '#978c80', slate = '#8f8f8a', dark = '#4c4d4e', white = '#d5d5d1', glass = '#2b3437', sea = '#8fb3ae', bronze = '#5f8a7c';
const G = SURF.GRANITE, low = { wall: stone, finish: G, glass, bay: 3.6, floor: 5, win: [.42, .6], recess: .3, bars: [1, 1], refl: .22 }, high = { ...low, floor: 6, win: [.44, .69], bars: [1, 1] };
const main = tidy([at(-46.3, -25.2), at(-35.4, -25.2), at(-35.4, 7), at(34.6, 7), at(34.6, -24.1), at(46.3, -24.1), at(46.3, 22.6), at(50.2, 22.6), at(50.2, 50), at(-46.3, 50)]);
const left = B(-75.3, -46.3, -22, 7), right = B(46.3, 75.9, -20.4, 6.8), east = B(74, 95.1, 30, 51.8), west = B(74, 95.1, 96.8, 119.4);

function granite(k, ring, seen) {
  k.prism(ring, 0, 2.1, { wall: base, finish: G, blank: true }, false);
  if (k.lod === 2) k.prism(ring, 2.1, 16, { ...high, floor: 6.9 }, slate);
  else {
    stack(k, ring, [[2.1, 7, low], [7, 13.4, high], [13.4, 16, { wall: stone, finish: G, blank: true }]]);
    k.sweep(ring, 7.1, PROFILE.band, pale, { finish: G });
    k.sweep(ring, 15.7, PROFILE.cornice, pale, { finish: G });
    k.roof(ring, 16, { floor: slate, wall: pale, height: .5, thick: .5, finish: G });
  }
  if (!k.lod) for (const f of walls(ring, 9)) if (seen(f)) { trims(k, f, 3.6, 8.2, 12.3, .84, pale, { hood: .75 }); trims(k, f, 3.6, 3.1, 6, .8, pale); }
}
const across = f => { const x = (f.a[0] + f.b[0]) / 2 - 297.8, z = (f.a[1] + f.b[1]) / 2 - 549.4; return [x * .8893 - z * .4573, -x * .4573 - z * .8893]; };

function column(k, s, d, y0, y1, r) {
  const [x, z] = at(s, d), rot = Math.atan2(-.4573, .8893);
  if (k.lod === 2) return k.box(x, z, r * 1.7, r * 1.7, y0, y1, pale, { rot });
  k.cyl(x, z, r, r * .84, y0 + .45, y1 - .75, pale, { seg: 14, finish: G, cap: false });
  k.box(x, z, r * 2.7, r * 2.7, y0, y0 + .22, pale, { rot, finish: G });
  k.cyl(x, z, r * 1.25, r * 1.05, y0 + .22, y0 + .47, pale, { seg: 14, finish: G, cap: false });
  k.box(x, z, r * 2.5, r * 1.9, y1 - .25, y1, pale, { rot, finish: G });
  k.box(x, z, r * 2, r * 1.7, y1 - .78, y1 - .25, pale, { rot, finish: G });
  if (k.lod) return;
  for (const o of [-1, 1]) for (const e of [-1, 1]) {
    const [u, v] = at(s + o * r * 1.12, d + e * r * .95), n = [.4573 * e, .8893 * e], c = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; c.push([u + .8893 * Math.cos(a) * r * .52, y1 - .62 + Math.sin(a) * r * .52, v - .4573 * Math.cos(a) * r * .52]); }
    k.poly(c, pale, G, [-n[0], 0, -n[1]]);
  }
}
const shell = (k, s, d, y, w, h, n) => {
  const p = (u, v) => { const [x, z] = at(s + u, d); return [x, y + v, z]; }, pts = [];
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); pts.push(p(Math.cos(a) * w / 2, h * (.35 + .65 * Math.sin(a)))); }
  const fan = [p(-w / 2, 0), ...pts, p(w / 2, 0)], r = [.4573 * n, 0, .8893 * n];
  k.poly(fan, pale, G, r); k.poly(fan.map(q => [q[0] - r[0] * .3, q[1], q[2] - r[2] * .3]), pale, G, r.map(v => -v));
  if (!k.lod) for (let i = 1; i < 8; i++) beam(k, p(0, h * .2).map((v, j) => v + r[j] * .04), pts[i].map((v, j) => v + r[j] * .04), .07, stone, { finish: G });
};

function temple(k) {
  const body = B(-9.4, 9.3, 4.4, 50), shaft = { wall: stone, finish: G, blank: true };
  k.prism(body, 0, 21, shaft, slate);
  if (k.lod < 2) k.sweep(body, 20.7, PROFILE.grand, pale, { finish: G });
  k.pitched(B(-8.6, 8.5, 12, 49), 21, 24.4, slate, { hip: .6, eaves: .2 });
  k.prism(B(-7.3, 7.2, .1, 4.4), 0, 8.8, shaft, pale);
  k.prism(B(-7.3, 7.2, .1, 11), 19.4, 22, shaft, pale);
  k.cap(B(-7.3, 7.2, .1, 4.4), 19.41, pale, G, true);
  const f = front(at(-7.3, .1), at(7.2, .1)), n = [f.n[0], 0, f.n[1]];
  pane(k, front(at(-7.3, 4.4), at(7.2, 4.4)), .7, 13.8, 8.85, 19.35, '#23282b', { d: .05 });
  for (const s of [-6.1, -2.1, 2, 6]) column(k, s, .95, 8.8, 19.4, .62);
  const top = [xyz(f, -.6, .55, 22), xyz(f, 15.1, .55, 22), xyz(f, 7.25, .55, 25.2)];
  k.poly(top, pale, G, n);
  for (const [a, b, t] of [[0, 2, -1], [1, 2, 1]]) {
    const back = p => [p[0] - f.n[0] * 11, p[1], p[2] - f.n[1] * 11];
    k.poly([top[a], top[b], back(top[b]), back(top[a])], slate, SURF.SLATE, [f.u[0] * t * 3, 7.8, f.u[1] * t * 3]);
    if (!k.lod) beam(k, top[a], top[b], .55, pale, { finish: G });
  }
  if (k.lod < 2) {
    k.sweep([at(-7.3, 8), at(-7.3, .1), at(7.2, .1), at(7.2, 8)], 21.9, PROFILE.cornice, pale, { closed: false, finish: G });
    belt(k, f, 8, 8.8, .35, pale);
    belt(k, f, 6.7, 7.2, .28, pale);
    shell(k, -.05, -.62, 25, 1.9, 1.9, 1);
    for (const s of [-7.5, 7.4]) shell(k, s, -.62, 22.1, 1.5, 1.7, 1);
    for (const s of [-9.8, 9.7]) shell(k, s, 3.0, 20.86, 1.4, 1.6, 1);
  }
  for (const [s, w, h] of [[2.35, 1.95, 5.2], [7.25, 2.5, 5.9], [12.15, 1.95, 5.2]]) {
    pane(k, f, s - w / 2, s + w / 2, 1.42, h, '#171b1d', { d: .06 });
    if (k.lod) continue;
    for (const e of [-1, 1]) slab(k, f, s + e * (w / 2 + .17) - .17, s + e * (w / 2 + .17) + .17, 0, .28, 1.4, h, pale, { finish: G });
    slab(k, f, s - w / 2 - .5, s + w / 2 + .5, 0, .45, h, h + .45, pale, { finish: G, bottom: true });
    pane(k, f, s - .05, s + .05, 1.42, h - 1.3, '#5d5646', { d: .09 });
    pane(k, f, s - w / 2, s + w / 2, h - 1.36, h - 1.22, '#5d5646', { d: .09 });
  }
  if (k.lod < 2) {
    for (const [c, s] of [['#a8322c', 3.25], ['#1f4d8a', 7.25], ['#a8322c', 11.25]]) pane(k, f, s - 1.05, s + 1.05, 10.1, 17.6, c, { d: -.35 });
    face(k, f, 7.25, 20.75, .06, 11.4, 1.14, (g, W, H) => { g.fillStyle = '#5c5248'; g.font = `${Math.round(H * .74)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MVSEVM  OF  FINE  ARTS', W / 2, H * .54, W * .97); }, { px: 512 });
  }
  const rot = f.rot, steps = k.lod === 2 ? 1 : k.lod ? 3 : 8;
  for (let i = 0; i < steps; i++) { const o = k.lod === 2 ? 0 : (steps - 1 - i) * 3 / steps; k.box(...at(0, -4 - o / 2), 20 + (i ? 0 : .02), 8 + o, 0, 1.4 * (i + 1) / steps, i % 2 ? '#a79f94' : '#a29a8f', { rot, finish: G }); }
  if (k.lod === 2) return;
  for (const s of [-12, 12]) {
    k.box(...at(s, -7), 3.6, 9, 0, 1.7, pale, { rot, finish: G });
    k.box(...at(s, -9), 3.2, 3.2, 1.7, 3.5, pale, { rot, finish: G });
    k.cyl(...at(s, -9), .95, .4, 3.5, 4, '#3a423c', { seg: 12 });
    k.cyl(...at(s, -9), .45, 1.65, 4, 4.8, '#3a423c', { seg: 16 });
    k.cyl(...at(s, -9), 1.75, 1.75, 4.8, 5, '#2f3631', { seg: 16 });
  }
}

function fenway(k) {
  const y = 17.2, body = B(-48.4, 45, 107, 118.2), top = { wall: stone, finish: G, blank: true };
  for (const r of [B(-48.4, -36.5, 92.6, 107.1), B(33.4, 45, 107 - 11, 107.1), B(-12, 2, 90, 107.1)]) k.prism(r, 0, y - .3, { ...high, floor: 8 }, slate);
  k.prism(body, 0, y, k.lod === 2 ? { ...high, floor: 8 } : top, slate);
  const f = front(at(45, 118.2), at(-48.4, 118.2)), ends = [[0, 11.4], [82, 93.4]];
  for (const [a, b] of ends) {
    const r = tidy([f.at(a, -.1), f.at(b, -.1), f.at(b, 2.7), f.at(a, 2.7)]);
    k.prism(r, 0, y + .6, top, pale);
    k.sweep(r, y + .3, PROFILE.cornice, pale, { finish: G });
    const e = front(f.at(a, 2.7), f.at(b, 2.7));
    for (const [y0, y1, w] of [[1.8, 5, 1.7], [7.6, 13.2, 2.2]]) {
      pane(k, e, 5.7 - w / 2, 5.7 + w / 2, y0, y1, glass);
      if (!k.lod) trims(k, e, 11.4, y0, y1, w / 2, pale, { hood: .6 });
    }
  }
  k.box(...f.at(46.7, 1.35), 70.6, 2.7, 0, 6, stone, { rot: f.rot, finish: G });
  k.box(...f.at(46.7, 1.35), 70.6, 2.7, 15, y, pale, { rot: f.rot, finish: G, bottom: true });
  pane(k, f, 11.4, 82, 6.1, 14.95, '#3a4143', { d: .04 });
  if (k.lod < 2) {
    const c = front(f.at(11.4, 2.7), f.at(82, 2.7));
    belt(k, c, 5.6, 6.05, .25, pale);
    belt(k, c, y - .5, y + .1, .5, pale);
  }
  if (k.lod === 2) return k.wall(f.at(11.4, 2.72), f.at(82, 2.72), 6, 15, { wall: pale, finish: G, glass: '#3a4143', refl: .1, bay: 3.2, floor: 9, win: [.62, .97], recess: .4, bars: [0, 0] });
  const n = 22;
  for (let i = 0; i < n; i++) {
    const s = 11.4 + 70.6 * (i + .5) / n, [x, z] = f.at(s, 1.75);
    k.cyl(x, z, .56, .48, 6.3, 14.4, pale, { seg: k.lod ? 8 : 11, finish: G, cap: false });
    k.box(x, z, 1.5, 1.4, 6, 6.3, pale, { rot: f.rot, finish: G });
    k.box(x, z, 1.55, 1.25, 14.4, 15, pale, { rot: f.rot, finish: G });
    if (k.lod) continue;
    const e = front(f.at(0, 2.7), f.at(93.4, 2.7));
    if (i % 2) pane(k, e, s - 2.3, s - .9, 1.9, 4.7, glass);
    if (Math.abs(i - 10.5) < 1) { pane(k, e, s - 1, s + 1, .15, 4.4, '#171b1d', { d: .05 }); slab(k, e, s - 1.3, s + 1.3, 0, .3, 4.4, 4.8, pale, { finish: G }); }
  }
  if (k.lod < 2) for (const [a, b, d] of [[-34, 31, 109.4], [-34, 31, 113.6]]) k.pitched(B(a, b, d - 1.1, d + 1.1), y, y + 1.3, '#bccac8', { finish: 0, gable: white, gableFinish: 0, eaves: 0 });
}

function american(k) {
  const court = { wall: '#c9cfcc', glass: '#7fa09f', refl: .7, bay: 2.6, floor: 4.4, win: [.93, .95], recess: .06, bars: [0, 0] };
  const slot = { wall: '#aaa49a', finish: G, glass: '#4f6467', refl: .55, bay: 5.2, floor: 13, win: [.2, .86], recess: .3, bars: [0, 2] };
  k.prism(B(-9, 3, 55.2, 92), 0, 16.4, { wall: white, blank: true }, white);
  k.prism(B(3, 45, 55.2, 92), 0, 18.6, court, sea);
  k.prism(B(45, 94.6, 57.2, 91.5), 0, 19.2, i => court, white);
  for (const r of [east, west]) {
    k.prism(r, 0, 16.6, slot, white);
    if (k.lod < 2) k.roof(r, 16.6, { floor: white, wall: '#aaa49a', height: .7 });
  }
  k.prism(B(50.2, 74, 30, 55), 0, 9.5, { wall: '#a39d93', finish: G, blank: true }, dark);
  k.prism(B(45, 74, 95, 107), 0, 8.4, { wall: '#a39d93', finish: G, blank: true }, dark);
  if (k.lod === 2) return;
  const f = front(at(94.6, 57.2), at(94.6, 91.5));
  for (const [a, b] of [[1.2, 10.8], [23.5, 33.1]]) slab(k, f, a, b, -.4, .55, 4.4, 19.2, '#aaa49a', { finish: G, bottom: true });
  k.poly([at(48, 71), at(90, 71), at(90, 77.6), at(48, 77.6)].map(p => [p[0], 19.24, p[1]]), '#313b42', 0, [0, 1, 0]);
  for (const [s, d] of [[51, 62.5], [51, 86.5], [88, 62.5], [88, 86.5]]) k.box(...at(s, d), 8, 6.4, 19.2, 21, white, { rot: f.rot });
  if (k.lod) return;
  for (let i = 0; i <= 13; i++) k.box(...at(3 + i * 42 / 13, 73.6), .16, 36.8, 18.6, 18.78, '#dfe6e3', { rot: Math.atan2(-.4573, .8893) });
  for (let i = 1; i < 6; i++) k.box(...at(24, 55.2 + i * 6.13), 42, .16, 18.6, 18.76, '#dfe6e3', { rot: Math.atan2(-.4573, .8893) });
  slab(k, f, 14.2, 20.4, 0, 2.6, 3.7, 4, '#d9ddda', { bottom: true });
}

function linde(k) {
  const wall = { wall: '#aca397', finish: G, blank: true }, ring = B(-91, -48.6, 37, 106.7);
  k.prism(ring, 0, 12.6, wall, dark);
  k.prism(B(-76.6, -46.4, 6.9, 37.1), 0, 9.6, wall, white);
  k.prism(B(-69.5, -53, 42, 100), 12.6, 15.4, { wall: white, blank: true }, white);
  const w = front(at(-91, 106.7), at(-91, 37)), s = front(at(-91, 37), at(-76.6, 37));
  pane(k, w, 4, 65.7, .4, 4.3, '#3c4c50');
  pane(k, s, 1.5, 12.9, .4, 5.4, '#3c4c50');
  if (k.lod === 2) return;
  belt(k, w, 4.3, 4.9, .3, '#bcb4a8');
  if (!k.lod) for (let i = 0; i <= 16; i++) slab(k, w, 4 + i * 61.7 / 16 - .09, 4 + i * 61.7 / 16 + .09, 0, .16, .4, 4.3, '#cfd2cf');
  const m = k.lod ? 5 : 8, P = (d, a) => { const [x, z] = at(-74.6 + 2.5 * Math.cos(a), d); return [x, 12.6 + 2.5 * Math.sin(a), z]; };
  for (let i = 0; i < m; i++) {
    const a = Math.PI * i / m, b = Math.PI * (i + 1) / m, c = Math.cos((a + b) / 2), n = [c * .8893, Math.sin((a + b) / 2), -c * .4573];
    k.poly([P(38, a), P(105, a), P(105, b), P(38, b)], i % 2 ? '#9cbab6' : '#a9c4c0', 0, n);
  }
  for (const [d, t] of [[38, 1], [105, -1]]) k.poly(Array.from({ length: m + 1 }, (_, i) => P(d, Math.PI * i / m)), '#87a5a2', 0, [.4573 * t, 0, .8893 * t]);
}

function build(k) {
  granite(k, main, f => across(f)[1] < 8);
  for (const r of [left, right]) granite(k, r, f => { const [s, d] = across(f); return d < -5 && Math.abs(s) > 47 || Math.abs(s) > 74; });
  if (k.lod < 2) for (const [a, b, c, d] of [[-44, -37.6, -20, 46], [36.8, 44, -19, 46], [-71, -50, -10.5, -3], [51, 71, -9, -1.6], [-34, -12, 18, 42], [12, 33, 10, 14]]) k.pitched(B(a, b, c, d), 16.02, 18.6, slate, { hip: .7, eaves: 0 });
  temple(k);
  fenway(k);
  american(k);
  linde(k);
}

const spot = at(.1, -35.4);
function spirit(k) {
  const pen = new Pen(k, ...spot, Math.atan2(.4573, -.8893) + 0, 0), f = pen.rot, gran = '#a89e90';
  k.box(...spot, 4.3, 2.9, 0, .5, gran, { rot: f, finish: G });
  k.box(...spot, 3.7, 2.3, .5, 3.3, gran, { rot: f, finish: G });
  k.box(...spot, 3.3, 1.7, 3.3, 3.55, bronze, { rot: f });
  const p = new Pen(k, ...spot, pen.h, 3.55), w = 1.95;
  if (k.lod === 2) {
    k.box(...spot, 2.2, .75, 4.7, 5.6, bronze, { rot: f }); k.box(...spot, .5, .75, 5.6, 7.1, bronze, { rot: f });
    for (const e of [-.75, .75]) { const [x, , z] = p.P([e, 0, 0]); k.box(x, z, .3, .6, 3.55, 4.7, bronze, { rot: f }); }
    const [x, , z] = p.P([1.15, 0, 0]); k.box(x, z, .6, .4, 5.4, 6.1, bronze, { rot: f }); k.box(...spot, .25, 2.7, 6.1, 6.3, bronze, { rot: f });
    return;
  }
  horse(p, w, bronze, { head: [[.28, .94, 0], [.44, 1.12, 0], [.58, 1.24, 0]], nose: [.76, 1, 0], tail: [[-.42, .86, 0], [-.55, .66, 0], [-.58, .3, 0]],
    legs: [.11, -.11].flatMap(s => [[[.3, .68, s], [.36, .36, s], [.35, .2, s], [.35, .08, s], [.35, 0, s]], [[-.36, .7, s], [-.3, .46, s], [-.46, .34, s], [-.42, .12, s], [-.42, 0, s]]]) });
  const H = 1.24 * w;
  figure(p, { H, bulk: 1.02, trouser: 1.05, pelvis: [-.02 * w, 1.03 * w, 0], lean: [-.12, 0], hat: 'hair', head: { pitch: -.75, f: -.02 * H }, foot: { l: [.04 * w, .5 * w, .27 * w], r: [.04 * w, .5 * w, -.27 * w] },
    hand: { l: [.1 * w, 1.34 * w, .72 * w], r: [.1 * w, 1.34 * w, -.72 * w] }, pole: { l: [-.4, -.6, .5], r: [-.4, -.6, -.5] } }, bronze);
  if (k.lod < 2) for (const s of [-1, 1]) blob(p, [-.12 * w, 1.6 * w, s * .07 * w], [.035 * w, .15 * w, .03 * w], bronze, { seg: 6, rings: 3 });
}
const steps = [at(-13.8, 0), at(-13.8, -11.5), at(-10, -11.5), at(-10, -11), at(10, -11), at(10, -11.5), at(13.8, -11.5), at(13.8, 0)];
export const mfa = [
  { name: 'Museum of Fine Arts', home: 'fenway', height: 27, wide: true, error: [.12, .7, 3], build, walls: [steps],
    outline: [
      [-91.4, 37, -91, 106.7, -48.4, 106.9, -48.4, 121, 45.1, 121, 45.1, 107.2, 74, 107.2, 74, 119.5, 95.1, 119.5, 95.1, 30, 50.2, 30, 50.2, 6.8, 75.9, 6.8, 75.9, -20.4, 46.3, -20.4, 46.3, -24.1, 34.6, -24.1, 34.6, 7, 9.3, 7, 9.3, 4.4, 7.2, 4.4, 7.2, .1, -7.3, .1, -7.3, 4.4, -9.4, 4.4, -9.4, 7, -35.4, 7, -35.4, -25.2, -46.3, -25.2, -46.3, -22, -75.3, -22, -75.3, 7, -76.6, 7, -76.6, 37],
    ].map(r => Array.from({ length: r.length / 2 }, (_, i) => at(r[2 * i], r[2 * i + 1]))) },
  { name: 'Appeal to the Great Spirit', home: 'fenway', height: 7.5, error: [.05, .3, 1.3], bare: true, open: true, anchor: spot, build: spirit,
    outline: [[at(-1.5, -37.6), at(1.7, -37.6), at(1.7, -33.2), at(-1.5, -33.2)]], walls: [[at(-1.5, -37.6), at(1.7, -37.6), at(1.7, -33.2), at(-1.5, -33.2), at(-1.5, -37.6)]] },
];
