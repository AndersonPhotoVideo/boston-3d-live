import { SURF } from './kit.js';
import { Frame, wall, gable } from './stonework.js';
import { front, xyz, slab, pane, archBand, beam, glazed, sashWindow, archedWindow, ironRail, rod } from './wall-parts.js';

const PLAN = [[-112.4, -75.3], [-145.6, -73.2], [-147.4, -99.1], [-114.8, -101.1], [-113.3, -89.6]];
const F = new Frame([-145.6, -73.2], -3.6);
const W = 33.3, D = 26, BASE = 7, BAND = 17.7, EAVE = 22.4, RIDGE = 28.9, SLOPE = (RIDGE - EAVE) / (D / 2 + .3);
const RED = '#6f4f40', DARK = '#543c31', BUFF = '#a89478', TRIM = '#7f5f4e', SLATE = '#474e55', FRAME = '#2f2a27', BRONZE = '#2f2822', LEAD = '#8b969a';
const R = SURF.RUSTIC, A = SURF.ASHLAR;
const NEWBURY = front(F.xz(0, 0), F.xz(W, 0)), EXETER = front(F.xz(0, D), F.xz(0, 0));
const NORTH = front(F.xz(W, D), F.xz(0, D)), EAST = front(F.xz(W, 0), F.xz(W, D));
const blank = (c, finish = R) => ({ wall: c, blank: true, finish });

function sideColumn(k, f, s) {
  archedWindow(k, f, s, 5, 1.15, 2.9, { wall: DARK, ring: RED, width: .55, frame: FRAME, bars: [0, 1] });
  for (const y of [9.6, 14.5]) sashWindow(k, f, s, y, 1.2, 2.2, { trim: RED, side: .42, frame: FRAME, finish: R });
  if (!k.lod) for (const y of [9.6, 14.5]) for (const e of [-1, 1]) for (const j of [0, 2]) slab(k, f, s + e * 1.16 - .17, s + e * 1.16 + .17, 0, .12, y + j * .74, y + j * .74 + .72, RED, { finish: R });
}
function topWindows(k, f, list) {
  for (const s of list) sashWindow(k, f, s, 19, 1.05, 2, { trim: TRIM, frame: FRAME, finish: A });
}
function pier(k, u, n) {
  const [x, z] = F.xz(u, n);
  k.cyl(x, z, .95, .82, 0, EAVE + 1.3, RED, { seg: 14, finish: R });
  if (k.lod > 1) return;
  for (const y of [BASE, 12.8, BAND, EAVE - .2]) k.cyl(x, z, 1.02, 1.02, y - .2, y + .2, TRIM, { seg: 14, finish: A });
  k.cyl(x, z, .98, .9, EAVE + 1.3, EAVE + 1.65, TRIM, { seg: 14, finish: A });
  k.dome(x, z, .72, EAVE + 1.65, .55, RED, { seg: 12, rings: 4, finish: R });
}
function finial(k, f, s, d, y) {
  const [x, z] = f.at(s, d);
  k.cyl(x, z, .16, .1, y, y + .55, TRIM, { seg: 8 }); k.dome(x, z, .2, y + .5, .24, TRIM, { seg: 8, rings: 3 }); k.cyl(x, z, .06, .02, y + .7, y + 1.15, TRIM, { seg: 6 });
}

function dormer(k, s) {
  const f = NEWBURY, w = 1.9, y1 = 24.6, y2 = 27.5, d = .24, back = (y1 - EAVE) / SLOPE + .5, far = (y2 - EAVE) / SLOPE + .4;
  const n = [f.n[0], 0, f.n[1]];
  k.poly([xyz(f, s - w, d, BAND + .3), xyz(f, s + w, d, BAND + .3), xyz(f, s + w, d, y1), xyz(f, s, d, y2), xyz(f, s - w, d, y1)], RED, R, n);
  for (const e of [-1, 1]) {
    k.poly([xyz(f, s + e * w, d, BAND + .3), xyz(f, s + e * w, d, y1), xyz(f, s + e * w, 0, y1), xyz(f, s + e * w, 0, BAND + .3)], RED, R, [f.u[0] * e, 0, f.u[1] * e]);
    k.poly([xyz(f, s + e * w, d, EAVE - .4), xyz(f, s + e * w, d, y1), xyz(f, s + e * w, -back, y1), xyz(f, s + e * w, 0, EAVE - .4)], RED, R, [f.u[0] * e, 0, f.u[1] * e]);
    const q = s + e * (w + .22), drop = (y2 - y1) * .22 / w;
    k.poly([xyz(f, q, d - .02, y1 - drop), xyz(f, s, d - .02, y2), xyz(f, s, -far, y2), xyz(f, q, -far, y1 - drop)], SLATE, SURF.SLATE, [f.u[0] * e * (y2 - y1), w, f.u[1] * e * (y2 - y1)]);
    if (k.lod > 1) continue;
    beam(k, xyz(f, s + e * (w + .14), d, y1 + .02), xyz(f, s, d, y2 + .2), .3, TRIM, { ends: true });
    const [x, z] = f.at(s + e * (w + .06), d + .04);
    k.cyl(x, z, .2, .2, BAND + .2, y1 + .5, TRIM, { seg: 10, finish: A });
    finial(k, f, s + e * (w + .06), d + .04, y1 + .5);
    for (const [y, h] of [[19, 2.1], [22.5, 1.7]]) { const g = front(f.at(s - 5, d), f.at(s + 5, d)); sashWindow(k, g, 5 + e * .72, y, 1, h, { trim: TRIM, frame: FRAME, finish: A }); }
  }
  if (k.lod > 1) return;
  finial(k, f, s, d, y2 + .15);
  slab(k, f, s - w, s + w, d, d + .14, 21.75, 22.05, TRIM, { finish: A, bottom: true });
  archBand(k, f, s, 25.35, .3, .5, d, d + .1, TRIM, { a0: 0, a1: Math.PI * 2, seg: 14 });
}

function streetGable(k) {
  const f = EXETER, m = D - 13, w = 4.75, peak = 29;
  slab(k, f, m - w, m + w, 0, .45, 0, EAVE, RED, { finish: R });
  gable(F, k, 'W', 13 - w, 13 + w, -.45, EAVE, EAVE + .8, peak, RED, R);
  for (const e of [-1, 1]) {
    const q = m + e * (w + .15);
    k.poly([xyz(f, q, .43, EAVE + .75), xyz(f, m, .43, peak), xyz(f, m, -12, peak), xyz(f, q, -12, EAVE + .75)], SLATE, SURF.SLATE, [f.u[0] * e * 6.2, w, f.u[1] * e * 6.2]);
    k.poly([xyz(f, m + e * w, .45, EAVE), xyz(f, m + e * w, .45, EAVE + .8), xyz(f, m + e * w, -2.4, EAVE + .8), xyz(f, m + e * w, -1.4, EAVE)], RED, R, [f.u[0] * e, 0, f.u[1] * e]);
    if (k.lod > 1) continue;
    beam(k, xyz(f, m + e * (w + .1), .45, EAVE + .85), xyz(f, m, .45, peak + .2), .36, TRIM, { ends: true });
    const [x, z] = f.at(m + e * w, .5);
    k.cyl(x, z, .5, .46, 0, 10.6, DARK, { seg: 12, finish: R }); k.cyl(x, z, .62, .62, 10.6, 11, BUFF, { seg: 12, finish: A }); k.cyl(x, z, .42, .4, 11, EAVE + 1.4, RED, { seg: 12, finish: R });
    k.dome(x, z, .46, EAVE + 1.4, .4, TRIM, { seg: 10, rings: 3 });
  }
  if (k.lod > 1) return;
  finial(k, f, m, .45, peak + .15);
  const g = front(f.at(m - 10, .45), f.at(m + 10, .45)), c = 10;
  archedWindow(k, g, c, 0, 5.4, 6.3, { wall: DARK, ring: RED, width: 1.05, jamb: 1.05, frame: '#33251f', glass: '#4a4338', bars: [4, 4], depth: .34 });
  slab(k, g, c - 2.7, c + 2.7, .02, .24, 3.3, 3.6, '#3b2c24', { bottom: true });
  for (const s of [-1.35, 0, 1.35]) {
    glazed(k, g, c + s, 0, 1.26, 3.3, { frame: '#5a4128', glass: '#58462f', bars: [1, 2], d: .14 });
    slab(k, g, c + s - .07, c + s - .03, .16, .24, 1, 1.5, '#b8924c', { metal: true });
  }
  for (const e of [-1.35, 1.35]) slab(k, g, c + e / 2 - .06, c + e / 2 + .06, .02, .26, 0, 3.3, '#3b2c24');
  if (!k.lod && !k.mobile) for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) {
    const s = -4 + i * .5, y = 6 + r * .5;
    if ((i + r) % 2 || Math.hypot(s + .25, y + .25 - 3.6) < 3.85) continue;
    slab(k, g, c + s, c + s + .5, 0, .1, y, y + .5, BUFF, { finish: A });
  }
  slab(k, g, c - 4.3, c + 4.3, 0, .22, 8.7, 8.95, TRIM, { finish: A, bottom: true }); slab(k, g, c - 4.3, c + 4.3, 0, .14, 8.95, 9.75, '#74513f', { finish: A }); slab(k, g, c - 4.3, c + 4.3, 0, .26, 9.75, 10.05, TRIM, { finish: A, bottom: true });
  if (!k.lod) for (let i = 0; i < 28; i++) slab(k, g, c - 4.05 + i * .3, c - 3.92 + i * .3, .14, .19, 9.1 + (i % 3) * .1, 9.55, TRIM);
  for (const s of [-2.7, 0, 2.7]) archedWindow(k, g, c + s, 11, 1.5, 4.2, { wall: RED, ring: TRIM, width: .4, frame: FRAME, bars: [1, 3] });
  slab(k, g, c - 4.3, c + 4.3, 0, .16, BAND - .5, BAND, TRIM, { finish: A, bottom: true });
  for (const s of [-2.9, -1.45, 0, 1.45, 2.9]) sashWindow(k, g, c + s, 18.7, .95, 2.2, { trim: TRIM, frame: FRAME, finish: A });
  slab(k, g, c - 4.3, c + 4.3, 0, .2, EAVE - .1, EAVE + .25, TRIM, { finish: A, bottom: true });
  for (const [s, h] of [[-2, 1.7], [-1, 2.3], [0, 2.9], [1, 2.3], [2, 1.7]]) archedWindow(k, g, c + s, EAVE + .7, .4, h, { wall: RED, ring: TRIM, width: .16, frame: FRAME, bars: [0, 0], depth: .12 });
}

function canopy(k) {
  const m = D - 13, f = EXETER;
  slab(k, f, m - 4.3, m + 4.3, .5, 3.7, 3.75, 3.87, '#3a3d3f', { bottom: true });
  slab(k, f, m - 4.4, m + 4.4, 3.6, 3.72, 3.6, 4.05, BRONZE, { metal: true, bottom: true });
  for (const e of [-1, 1]) slab(k, f, m + e * 4.34 - .06, m + e * 4.34 + .06, .5, 3.72, 3.6, 4.05, BRONZE, { metal: true, bottom: true });
  if (k.lod > 1) return;
  for (const e of [-3.2, 3.2]) rod(k, f, [m + e, 3.4, 4], [m + e * .98, .5, 7.2], .05, '#26282a');
  if (!k.lod) for (const e of [-3, -1, 1, 3]) slab(k, f, m + e - .04, m + e + .04, .5, 3.6, 3.62, 3.74, BRONZE, { bottom: true });
  k.bulbs([-3, -1, 1, 3].map(e => [...xyz(f, m + e * .9, 2.2, 3.68), '#ffd9a0']), .07, 1.8);
}

function joes(ctx, w, h) {
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#f6f1e4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `italic 700 ${h * .86}px "Brush Script MT", "Segoe Script", cursive`; ctx.fillText('Joe’s', w * .5, h * .52, w * .94);
}
function dining(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6b4123'); g.addColorStop(.4, '#a5682f'); g.addColorStop(1, '#4a2a18'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#371d12'; ctx.fillRect(0, h * .62, w, h * .38);
  for (let i = 0; i < 20; i++) {
    const x = (i + .5) * w / 20;
    ctx.fillStyle = '#2c1810'; ctx.fillRect(x - w / 40 - 1, 0, 3, h);
    if (i % 3 === 1) { ctx.fillStyle = '#c9b48a'; ctx.fillRect(x - w * .012, h * .16, w * .024, h * .3); ctx.fillStyle = ['#46606a', '#7a4a34', '#59613f'][i % 3 + (i % 2)] || '#46606a'; ctx.fillRect(x - w * .0095, h * .2, w * .019, h * .22); }
    else { const l = ctx.createRadialGradient(x, h * .24, 1, x, h * .24, h * .3); l.addColorStop(0, '#ffe2a8'); l.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = l; ctx.fillRect(x - h * .3, 0, h * .6, h * .6); }
  }
}
function restaurant(k) {
  const f = NEWBURY, a = 5.1, b = W - .9, out = 2.5, top = 3.35;
  if (k.lod > 1) { k.prism([f.at(2.2, 0), f.at(b, 0), f.at(b, out), f.at(2.2, out)], 0, 3.7, { wall: BRONZE, glass: '#4b3a2a', refl: .15, bay: 1.5, floor: 3.7, win: [.9, .8], bars: [0, 0] }, BRONZE); return; }
  slab(k, f, a - .1, b + .1, -.05, out + .16, top, top + .42, BRONZE, { metal: true, bottom: true });
  slab(k, f, a - .2, b + .2, -.05, out + .28, top + .42, top + .5, '#4a4038', { metal: true, bottom: true });
  slab(k, f, a, b, 0, out, .02, .12, '#5b4636');
  slab(k, f, a, b, out - .14, out, 0, .5, '#6b5141', { finish: A });
  slab(k, f, a, b, out - .1, out, 2.62, 2.7, BRONZE, { metal: true });
  const bays = 19, step = (b - a) / bays;
  for (let i = 0; i <= bays; i++) { const s = a + step * i, big = i % 4 === 0 ? .09 : .035; slab(k, f, s - big, s + big, out - .12 - big * .5, out + big * .5, 0, top, BRONZE, { metal: true }); }
  for (const s of [b]) for (const d of [.7, 1.6]) slab(k, f, s - .04, s + .04, d - .04, d + .04, 0, top, BRONZE, { metal: true });
  slab(k, f, b - .06, b, 0, out, 0, .5, '#6b5141', { finish: A });
  k.sign(...xyz(f, (a + b) / 2, .16, 1.75), b - a - .1, 3.1, f.n, dining, { px: 2048, glow: .34 });
  if (!k.lod) {
    for (let i = 0; i < 9; i++) {
      const s = a + 1.6 + i * 2.95, d = 1.35;
      slab(k, f, s - .42, s + .42, d - .36, d + .36, .78, .83, '#8a5a34', { bottom: true }); slab(k, f, s - .05, s + .05, d - .05, d + .05, .12, .78, '#25211e');
      slab(k, f, s - .06, s + .06, d - .06, d + .06, .83, 1.0, '#f1dfb8');
      for (const e of [-1, 1]) { slab(k, f, s + e * .8 - .2, s + e * .8 + .2, d - .2, d + .2, .52, .58, '#6d2b22', { bottom: true }); slab(k, f, s + e * .98 - .03, s + e * .98 + .03, d - .2, d + .2, .58, 1.1, '#6d2b22'); for (const q of [-.16, .16]) slab(k, f, s + e * .8 + q - .02, s + e * .8 + q + .02, d - .18, d + .18, .12, .52, '#2b2320'); }
    }
  }
  k.bulbs(Array.from({ length: 9 }, (_, i) => [...xyz(f, a + 1.6 + i * 2.95, 1.35, 2.5), '#ffcf8a']), .1, 2);
  const c = 3.65, w = 1.2;
  slab(k, f, c - w - .12, c + w + .12, 0, out + .2, 3.1, 3.55, '#d8d2c2', { bottom: true });
  for (const e of [-1, 1]) { slab(k, f, c + e * w - .08, c + e * w + .08, out - .1, out + .06, 0, 3.1, '#c56a2d'); slab(k, f, c + e * w - .05, c + e * w + .05, 0, out, 0, .7, '#d8d2c2'); }
  slab(k, f, c - w, c + w, out - .06, out + .04, 2.35, 2.5, '#d8d2c2');
  for (const e of [-1, 1]) {
    for (const q of [.06, .98]) slab(k, f, c + e * q * w * .96 - .05, c + e * q * w * .96 + .05, out - .05, out + .03, 0, 2.35, '#c56a2d');
    slab(k, f, c + e * .52 * w - .54, c + e * .52 * w + .54, out - .05, out + .03, 0, .32, '#c56a2d');
    slab(k, f, c + e * .16 * w - .02, c + e * .16 * w + .02, out + .03, out + .1, .9, 1.5, '#cbb06a', { metal: true });
  }
  pane(k, f, c - w, c + w, 0, 3.1, '#6f1f1c', { d: .14 });
  k.sign(...xyz(f, c, out + .3, 4.2), 2.5, 1.15, f.n, joes, { px: 512, glow: .8 });
  k.sign(...xyz(f, c, out + .27, 4.2), 2.5, 1.15, [-f.n[0], -f.n[1]], joes, { px: 512, glow: .8 });
  for (const e of [-.8, .8]) slab(k, f, c + e - .03, c + e + .03, out + .24, out + .28, 3.55, 3.95, '#2a2a2a');
}

function cupola(k) {
  const u = 16.6, n = 13, box = (a, y0, y1, c, o) => F.box(k, u - a, u + a, n - a, n + a, y0, y1, c, o);
  box(2.1, RIDGE - 1.7, RIDGE + .7, DARK, { finish: A }); box(2.35, RIDGE + .7, RIDGE + 1, TRIM, { finish: A, bottom: true });
  box(1.45, RIDGE + 1, RIDGE + 3.4, '#1b1d1f');
  if (k.lod < 2) for (let i = 0; i < 6; i++) box(1.95 - (i % 2) * .05, RIDGE + 1.15 + i * .38, RIDGE + 1.27 + i * .38, '#3d3a36', { bottom: true });
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) F.box(k, u + a * 1.8 - .16, u + a * 1.8 + .16, n + b * 1.8 - .16, n + b * 1.8 + .16, RIDGE + 1, RIDGE + 3.5, DARK);
  box(2.3, RIDGE + 3.4, RIDGE + 3.65, LEAD, { bottom: true });
  const sq = a => F.ring([[u - a, n - a], [u + a, n - a], [u + a, n + a], [u - a, n + a]]).reverse();
  k.loft(sq(2.3), RIDGE + 3.65, sq(1.5), RIDGE + 4.7, LEAD, SURF.SLATE); k.loft(sq(1.5), RIDGE + 4.7, sq(.05), RIDGE + 10.6, LEAD, SURF.SLATE);
}

export const exeter = {
  name: 'Exeter Street Theatre', home: 'backbay', wide: true, anchor: [-130, -87], height: 40, outline: [PLAN], error: [.2, 1, 3.5],
  walls: [[[2.3, 0], [2.3, -2.6], [W - .8, -2.6], [W - .8, 0]].map(([u, n]) => F.xz(u, n))],
  build(k) {
    for (const [side, c0, c1, at] of [['S', 0, W, 0], ['E', 0, D, W], ['N', 0, W, D], ['W', 0, D, 0]]) {
      wall(F, k, side, c0, c1, at, 0, BASE, blank(DARK)); wall(F, k, side, c0, c1, at, BASE, BAND, blank(BUFF)); wall(F, k, side, c0, c1, at, BAND, EAVE, blank(RED));
    }
    k.pitched(F.ring([[-.3, -.3], [W + .3, -.3], [W + .3, D + .3], [-.3, D + .3]]), EAVE, RIDGE, SLATE, { hip: .86, finish: SURF.SLATE, eaves: .3 });
    cupola(k);
    for (const [u, n] of [[.15, .15], [W - .15, .15], [.15, D - .15], [W - .15, D - .15]]) pier(k, u, n);
    for (const s of [12.4, 17.7, 23]) dormer(k, s);
    streetGable(k); canopy(k); restaurant(k);
    if (k.lod > 1) return;
    for (const f of [NEWBURY, EXETER, NORTH, EAST]) {
      const L = f.L;
      slab(k, f, .5, L - .5, 0, .16, BASE - .25, BASE + .2, TRIM, { finish: A, bottom: true }); slab(k, f, .5, L - .5, 0, .24, BAND - .1, BAND + .25, TRIM, { finish: A, bottom: true });
      slab(k, f, .5, L - .5, 0, .34, EAVE - .3, EAVE + .12, TRIM, { finish: A, bottom: true });
      if (!k.lod && !k.mobile) for (let s = .9; s < L - .8; s += .62) slab(k, f, s, s + .26, 0, .22, EAVE - .72, EAVE - .3, DARK, { bottom: true });
      if (!k.lod && !k.mobile) for (let i = 0; i < (L - 2) / .7; i++) for (let r = 0; r < 2; r++) if ((i + r) % 2 && (f === NORTH || f === EAST || [3.5, f.L - 3.5].every(c => Math.abs(1.17 + i * .7 - c) > 1.5)) && (f !== NEWBURY && f !== EXETER || f === NEWBURY || Math.abs(1.2 + i * .7 - 13) > 5.4)) slab(k, f, 1 + i * .7, 1.34 + i * .7, 0, .1, 5.5 + r * .5, 5.84 + r * .5, RED, { finish: R });
    }
    sideColumn(k, NEWBURY, 3.5); sideColumn(k, NEWBURY, W - 3.1);
    slab(k, NEWBURY, .9, 6.6, 0, .09, 12.3, 13.4, RED, { finish: R }); slab(k, NEWBURY, W - 5.6, W - .9, 0, .09, 12.3, 13.4, RED, { finish: R });
    for (const s of [12.4, 17.7, 23]) archedWindow(k, NEWBURY, s, 7.4, 2.7, 7.4, { wall: BUFF, wallFinish: R, ring: RED, width: .95, jamb: .3, frame: FRAME, bars: [2, 5] });
    for (const s of [8.4, 27]) archedWindow(k, NEWBURY, s, 10.2, 1.2, 4, { wall: BUFF, wallFinish: R, ring: RED, width: .75, jamb: .3, frame: FRAME, bars: [1, 3] });
    topWindows(k, NEWBURY, [2.7, 5, 7.3, 27.2, 29.4, 31.4]);
    for (const s of [9.7, 15.05, 20.35, 25.7]) { slab(k, NEWBURY, s - .06, s + .06, .24, .36, 3.9, EAVE - .4, '#a59a88'); slab(k, NEWBURY, s - .17, s + .17, .1, .42, EAVE - .55, EAVE - .1, '#a59a88', { bottom: true }); }
    for (const s of [4, D - 4]) sideColumn(k, EXETER, s);
    for (const s of [.95, D - 7.7]) slab(k, EXETER, s, s + 6.7, 0, .09, 12.3, 13.4, RED, { finish: R });
    topWindows(k, EXETER, [2.2, 4.3, 6.4, D - 6.4, D - 4.3, D - 2.2]);
    for (const [f, list] of [[NORTH, [3, 7.6, 12.2, 16.8, 21.4, 26, 30.4]], [EAST, [5, 10.4, 15.8, 21.4]]]) for (const s of list) {
      for (const [y, h] of [[1.2, 2.6], [9, 3], [14.2, 2.2], [19, 2]]) sashWindow(k, f, s, y, 1.25, h, { trim: TRIM, frame: FRAME, finish: A });
    }
  },
};
