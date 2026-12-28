import { SURF, beam, disc, rng } from './kit.js';
import { front, xyz, pane, slab, edges } from './shop-parts.js';
import { sashWindow, ironRail } from './wall-parts.js';

const C = Math.cos(19 * Math.PI / 180), Z = Math.sin(19 * Math.PI / 180), ROT = 19 * Math.PI / 180;
const at = (u, n) => [500 + u * C - n * Z, -286 + u * Z + n * C];
const plan = pts => pts.map(p => at(...p));
const rect = (u0, u1, n0, n1) => plan([[u0, n0], [u1, n0], [u1, n1], [u0, n1]]);
const wallFrom = (a, b) => front(at(...a), at(...b));
const flat = f => [f.n[0], 0, f.n[1]];

const rock = '#67635e', granite = '#908d89', pale = '#9f9c98', sand = '#7b7772', brown = '#56524e', iron = '#25282b', steel = '#26292c', lead = '#6f757c', slate = '#4b4f57', night = '#28323a', teal = '#55807f', deck = '#cfccc3';
const tones = ['#7c746a', '#514e4a', '#6f685e', '#86837d', '#5f5b56', '#756e65', '#4c4a47'], dusk = ['#615c57', '#44423f', '#59544e', '#6b6863', '#4e4b48', '#5d5853', '#403e3c'];
const stone = { finish: SURF.RUSTIC }, dressed = { finish: SURF.ASHLAR };
const curtain = { wall: '#23272a', glass: teal, refl: .62, bay: 1.02, floor: 3.52, win: [.92, .95], recess: .06, bars: [0, 0], metal: .2 };

const circleOf = (w, rise) => { const r = w / 2, c = (r * r - rise * rise) / (2 * r); return { r, c, R: r - c }; };
const bow = (w, rise, y, n) => {
  const { c, R } = circleOf(w, rise), t = Math.atan2(rise, -c), half = Array.from({ length: n + 1 }, (_, i) => [c + Math.cos(t * i / n) * R, y + Math.sin(t * i / n) * R]);
  half[n] = [0, y + rise];
  return [...half.map(([x, v]) => [-x, v]), ...half.slice(0, n).reverse()];
};
const legs = (A, sill) => [[A[0][0], sill], ...A, [A[A.length - 1][0], sill]];

function band(k, f, s, A, B, a, b, d, colour, o) {
  const P = legs(A, a), Q = legs(B, b);
  for (let i = 0; i < P.length - 1; i++) k.poly([P[i], P[i + 1], Q[i + 1], Q[i]].map(([x, y]) => xyz(f, s + x, d, y)), colour, o.finish, flat(f));
}
function lining(k, f, s, A, sill, d0, d1, colour, o, g = 1) {
  const P = legs(A, sill);
  for (let i = 0; i < P.length - 1; i++) {
    const [p, q] = [P[i], P[i + 1]], x = (q[1] - p[1]) * g, y = (p[0] - q[0]) * g;
    if (Math.hypot(x, y) > .01) k.poly([xyz(f, s + p[0], d0, p[1]), xyz(f, s + q[0], d0, q[1]), xyz(f, s + q[0], d1, q[1]), xyz(f, s + p[0], d1, p[1])], colour, o.finish, [f.u[0] * x, y, f.u[1] * x]);
  }
}
function pierced(k, f, s0, s1, y0, y1, s, A, sill, colour, o, d = 0) {
  const quad = (a, b, u, v) => { if (b - a > .01 && v - u > .01) pane(k, f, a, b, u, v, colour, { d, ...o }); };
  const l = s + A[0][0], r = s - A[0][0];
  quad(s0, l, y0, y1); quad(r, s1, y0, y1); quad(l, r, y0, sill);
  for (let i = 0; i < A.length - 1; i++) { const [p, q] = [A[i], A[i + 1]]; k.poly([xyz(f, s + p[0], d, p[1]), xyz(f, s + q[0], d, q[1]), xyz(f, s + q[0], d, y1), xyz(f, s + p[0], d, y1)], colour, o.finish, flat(f)); }
}
function lancet(k, f, s0, s1, y0, y1, { s = (s0 + s1) / 2, w, sill, spring, rise, trim = .3, depth = .45, lights = 1, rows = [], floor = null, wall = rock, d = 0, glass = '#4d646c' }) {
  const n = k.lod ? 2 : w > 1.6 ? 6 : w > .8 ? 4 : 3, A = bow(w, rise, spring, n), H = spring + rise;
  if (k.lod === 2) { k.poly(legs(A, sill).map(([x, y]) => xyz(f, s + x, d + .06, y)), '#39454b', 0, flat(f)); return; }
  if (k.lod && w < .8) {
    pane(k, f, s0, s1, y0, y1, wall, { d, ...stone }); band(k, f, s, A, bow(w + 2 * trim, rise + trim * 1.3, spring, n), sill, sill, d + .08, granite, dressed);
    k.poly(legs(A, sill).map(([x, y]) => xyz(f, s + x, d + .06, y)), '#39454b', 0, flat(f)); return;
  }
  pierced(k, f, s0, s1, y0, y1, s, A, sill, wall, stone, d);
  k.wall(f.at(s - w / 2 - .02, d - depth), f.at(s + w / 2 + .02, d - depth), sill - .02, H + .02, { wall: iron, glass, refl: .55, bay: w + .04, floor: H - sill + .04, win: [.97, .985], recess: .02, bars: [0, 0], seed: Math.abs(Math.round(s * 7 + sill * 13 + f.a[0])) % 89 });
  const B = bow(w + 2 * trim, rise + trim * 1.3, spring, n);
  band(k, f, s, A, B, sill, sill, d + .1, granite, dressed);
  lining(k, f, s, A, sill, d - depth, d + .1, granite, dressed);
  slab(k, f, s - w / 2 - trim - .06, s + w / 2 + trim + .06, d - depth, d + .24, sill - .24, sill, pale, dressed);
  if (k.lod) return;
  lining(k, f, s, B, sill, d, d + .1, granite, dressed, -1);
  pane(k, f, s - w / 2, s + w / 2, sill, sill + .1, iron, { d: d - depth + .1 });
  const { c, R } = circleOf(w, rise), high = x => spring + Math.sqrt(Math.max(0, R * R - (Math.abs(x) - c) ** 2)), wide = y => y <= spring ? w / 2 : c + Math.sqrt(Math.max(0, R * R - (y - spring) ** 2)), g = d - depth;
  for (let i = 1; i < lights; i++) { const x = -w / 2 + w * i / lights; slab(k, f, s + x - .035, s + x + .035, g, g + .1, sill, high(x), iron); }
  for (const y of rows) slab(k, f, s - wide(y), s + wide(y), g, g + .08, y - .03, y + .03, iron, { bottom: true });
  if (floor) slab(k, f, s - wide(floor + .3), s + wide(floor + .3), g, g + .14, floor, floor + .3, '#33383b');
}

function rubble(k, f, s0, s1, y0, y1, seed, { share = .42, d = .03, course = .5, mix = tones } = {}) {
  if (k.lod) return;
  const r = rng(seed);
  for (let y = y0; y < y1 - .2;) {
    const h = Math.min(y1 - y, course * (.8 + r() * .5));
    for (let s = s0 - r() * .5; s < s1 - .15;) {
      const e = Math.min(s1, s + .6 + r() * .9), a = Math.max(s0, s);
      if (r() < share && e - a > .15) pane(k, f, a + .015, e - .015, y + .015, y + h - .015, mix[Math.floor(r() * mix.length)], { d, ...stone });
      s = e;
    }
    y += h;
  }
}

function sash(k, f, s, y, w, h, o) {
  if (!k.lod) return sashWindow(k, f, s, y, w, h, o);
  slab(k, f, s - w / 2 - .18, s + w / 2 + .18, 0, .08, y - .17, y + h + .24, o.trim, dressed); pane(k, f, s - w / 2, s + w / 2, y, y + h, '#3d4a50', { d: .1 });
}
function pinnacle(k, [x, z], y, tip) {
  const h = tip - y, s = { seg: 7, finish: SURF.BROWNSTONE };
  if (k.lod === 2) return k.cyl(x, z, .46, .14, y, tip, sand, { seg: 5, cap: false });
  if (k.lod) { k.cyl(x, z, .42, .4, y, y + h * .5, sand, { ...s, cap: false }); k.cyl(x, z, .54, .54, y + h * .5, y + h * .55, pale, s); k.cyl(x, z, .4, .44, y + h * .55, y + h * .68, sand, { ...s, cap: false }); k.cyl(x, z, .55, .5, y + h * .68, y + h * .73, pale, s); return k.cyl(x, z, .46, .1, y + h * .73, tip, sand, s); }
  k.cyl(x, z, .42, .4, y, y + h * .5 - .08, sand, { ...s, cap: false }); k.cyl(x, z, .4, .52, y + h * .5 - .08, y + h * .5, pale, { ...s, cap: false });
  k.cyl(x, z, .52, .52, y + h * .5, y + h * .55, pale, s);
  k.cyl(x, z, .4, .44, y + h * .55, y + h * .68 - .08, sand, { ...s, cap: false }); k.cyl(x, z, .44, .55, y + h * .68 - .08, y + h * .68, pale, { ...s, cap: false });
  k.cyl(x, z, .55, .5, y + h * .68, y + h * .73, pale, s);
  k.cyl(x, z, .46, .15, y + h * .73, y + h * .94, sand, s);
  k.cyl(x, z, .15, .22, y + h * .92, y + h * .95, sand, s); k.cyl(x, z, .22, .06, y + h * .95, tip, sand, s);
}
function pier(k, u, n, stages, tip, seed, hidden = () => 0) {
  const c = at(u, n), top = stages[stages.length - 1];
  if (k.lod === 2) { k.box(...c, top[1] + .2, top[1] + .2, 0, top[0], '#747069', { rot: ROT, ...stone }); return pinnacle(k, c, top[0], tip); }
  let y = 0;
  stages.forEach(([top, w], i) => {
    k.box(...c, w, w, y, k.lod < 2 ? top - .08 : top, rock, { rot: ROT, ...stone });
    const next = stages[i + 1]?.[1];
    if (k.lod < 2) {
      k.box(...c, w + .16, w + .16, top - .26, top, granite, { rot: ROT, ...dressed, bottom: true });
      if (!k.lod) for (const [j, f] of edges([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => at(u + a * w / 2, n + b * w / 2))).entries()) {
        const low = Math.max(y, hidden(j)); if (low > top - 1) continue;
        rubble(k, f, .24, w - .24, low + .1, top - .3, seed + i * 5 + j, { share: .6 });
        for (let v = low, m = 0; v < top - .4; v += 1, m++) { const q = Math.min(top - .26, v + .97), l = m % 2 ? .2 : .32; pane(k, f, -.055, l, v, q, granite, { d: .055, ...dressed }); pane(k, f, w - (m % 2 ? .32 : .2), w + .055, v, q, granite, { d: .055, ...dressed }); }
      }
      if (next) { const a = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; k.loft(a.map(([p, q]) => at(u + p * (w / 2 + .08), n + q * (w / 2 + .08))), top, a.map(([p, q]) => at(u + p * next / 2, n + q * next / 2)), top + .3, pale, SURF.ASHLAR); }
    }
    y = top;
  });
  pinnacle(k, c, y, tip);
}
function buttress(k, f, s, seed) {
  if (k.lod === 2) return slab(k, f, s - .45, s + .45, 0, .6, 0, 10.2, '#96938f');
  const parts = [[0, 1.75, .58, 1.0], [1.75, 4.1, .5, .84], [4.1, 9.3, .44, .62]];
  parts.forEach(([a, b, w, d], i) => {
    slab(k, f, s - w, s + w, 0, d, a, i < 2 ? b - .04 : b, '#898681', dressed);
    if (i < 2) { const [, , v, e] = parts[i + 1]; k.poly([xyz(f, s - w - .04, d + .06, b), xyz(f, s + w + .04, d + .06, b), xyz(f, s + v, e, b + .34), xyz(f, s - v, e, b + .34)], pale, SURF.ASHLAR, [f.n[0], .8, f.n[1]]); if (!k.lod) slab(k, f, s - w - .04, s + w + .04, 0, d + .06, b - .14, b, pale, { ...dressed, bottom: true }); }
    rubble(k, front(f.at(s - w, d), f.at(s + w, d)), .16, w * 2 - .16, a + .1, b - .2, seed + i, { share: .45 });
  });
  slab(k, f, s - .52, s + .52, 0, .72, 9.18, 9.36, pale, { ...dressed, bottom: true });
  const A = [[-.52, 0], [.52, 0], [.52, .72], [-.52, .72]].map(([a, d]) => xyz(f, s + a, d, 9.36)), T = [xyz(f, s, .3, 10.95), xyz(f, s, 0, 10.95)];
  k.poly([A[3], A[2], T[0]], pale, SURF.ASHLAR, [f.n[0], .3, f.n[1]]);
  k.poly([A[2], A[1], T[1], T[0]], pale, SURF.ASHLAR, [f.u[0], .33, f.u[1]]);
  k.poly([A[0], A[3], T[0], T[1]], pale, SURF.ASHLAR, [-f.u[0], .33, -f.u[1]]);
}
function blade(k, f, s, w, pts, colour) {
  for (const g of [-1, 1]) k.poly(pts.map(([d, y]) => xyz(f, s + g * w / 2, d, y)), colour, 0, [f.u[0] * g, 0, f.u[1] * g]);
  const m = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], e = [p[1] - q[1], q[0] - p[0]], g = ((p[0] + q[0]) / 2 - m[0]) * e[0] + ((p[1] + q[1]) / 2 - m[1]) * e[1] < 0 ? -1 : 1;
    k.poly([xyz(f, s - w / 2, ...p), xyz(f, s + w / 2, ...p), xyz(f, s + w / 2, ...q), xyz(f, s - w / 2, ...q)], colour, 0, [f.n[0] * e[0] * g, e[1] * g, f.n[1] * e[0] * g]);
  });
}

function portal(k, f, s0, s1, top, s, r, spring, rise, d, main) {
  const n = k.lod ? 2 : 6, orders = [0, 1, 2].map(i => bow(2 * (r - i * .33), rise - i * .36, spring, n));
  if (k.lod === 2) { k.poly(legs(orders[1], 0).map(([x, y]) => xyz(f, s + x, d + .06, y)), '#2b2a28', 0, flat(f)); return; }
  pierced(k, f, s0, s1, 0, top, s, orders[0], 0, rock, stone, d);
  const hood = bow(2 * r + .5, rise + .36, spring, n);
  band(k, f, s, orders[0], hood, 0, 0, d + .14, pale, dressed); lining(k, f, s, hood, 0, d, d + .14, pale, dressed, -1);
  orders.forEach((A, i) => {
    lining(k, f, s, A, 0, d - .36 * (i + 1), d + (i ? -.36 * i : .14), i % 2 ? pale : granite, dressed);
    if (i < 2) band(k, f, s, orders[i + 1], A, 0, 0, d - .36 * (i + 1), i ? pale : granite, dressed);
  });
  const w = 2 * (r - .66), back = d - 1.08, sill = main ? .16 : .46, H = spring + rise - .72, beamY = spring - .25;
  pane(k, f, s - w / 2, s + w / 2, 0, H + .02, '#24272a', { d: back });
  k.poly([xyz(f, s - r, d + .02, sill), xyz(f, s + r, d + .02, sill), xyz(f, s + r, back, sill), xyz(f, s - r, back, sill)], pale, SURF.ASHLAR, [0, 1, 0]);
  const run = main ? 1 : 3;
  for (let i = 0; i < run; i++) slab(k, f, s - r - .1 - (run - i) * .1, s + r + .1 + (run - i) * .1, d, d + .3 + (run - i) * .32, i * sill / run, (i + 1) * sill / run - .003, i % 2 ? granite : pale, dressed);
  const door = main ? w - .24 : 1.05, tall = main ? 2.75 : 2.6;
  k.wall(f.at(s - door / 2, back + .05), f.at(s + door / 2, back + .05), sill, sill + tall, { wall: '#1d1f21', glass: '#6d6656', refl: .25, bay: door / (main ? 4 : 2), floor: tall, win: [.8, .9], recess: .05, bars: [0, main ? 2 : 1], metal: .5, seed: 5 });
  if (k.lod) return;
  slab(k, f, s - w / 2, s + w / 2, back, back + .16, beamY, beamY + .2, iron);
  if (main) k.wall(f.at(s - door / 2, back + .06), f.at(s + door / 2, back + .06), sill + tall + .06, beamY, { wall: '#1d1f21', glass: '#858177', refl: .2, bay: door / 4, floor: beamY - sill - tall, win: [.86, .8], recess: .04, seed: 5 });
  const y = beamY + .2 + w * .42, q = w * .37;
  disc(k, ...xyz(f, s, back + .05, y), q, f.n, '#8c8a84', { seg: 16 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI; beam(k, xyz(f, s - Math.cos(a) * q, back + .1, y - Math.sin(a) * q), xyz(f, s + Math.cos(a) * q, back + .1, y + Math.sin(a) * q), .055, iron); }
  disc(k, ...xyz(f, s, back + .16, y), q * .26, f.n, iron, { seg: 8 });
  for (const g of [-1, 1]) disc(k, ...xyz(f, s + g * w * .34, back + .05, beamY + .42), w * .08, f.n, '#8c8a84', { seg: 8 });
}
const string = (k, f, s0, s1, y, d = 0, out = .14) => k.lod < 2 && slab(k, f, s0, s1, d, d + out, y - .11, y + .11, granite, { ...dressed, bottom: true });

function tower(k) {
  const F = wallFrom([-23, -6.7], [-23, .1]), S = wallFrom([-23.1, 0], [-16.7, 0]), N = wallFrom([-16.7, -6.6], [-23.1, -6.6]), m = F.L / 2;
  const list = [[2, 1.75], [10.9, 1.5], [16.9, 1.36], [21.9, 1.24], [29.8, 1.12]];
  [[-22.75, -6.2], [-22.75, -.4], [-17.2, -6.2], [-17.2, -.4]].forEach(([u, n], i) => pier(k, u, n, i > 1 ? [[21.9, 1.24], [29.8, 1.12]] : list, 33.4, 11 + i * 40, j => i > 1 ? 13 : j === 1 ? 13 : 0));
  k.cap(rect(-23, -16.7, -6.6, 0), 29.3, '#5d6065');
  if (k.lod === 2) k.prism(rect(-23, -16.7, -6.6, 0), 0, 29.7, { wall: rock, blank: true, ...stone }, '#5d6065');
  else {
    const back = wallFrom([-16.7, 0], [-16.7, -6.6]);
    pane(k, back, 0, back.L, 12, 29.32, rock, { d: 0, ...stone });
    for (const f of [F, S, N, back]) slab(k, f, 0, f.L, -.4, .02, 29.3, 29.75, granite, dressed);
  }
  portal(k, F, 0, F.L, 8.3, m, 1.92, 3.7, 3.35, 0, true);
  if (k.lod < 2) {
    [[0, m - .6], [m - .6, m + .6], [m + .6, F.L]].forEach(([a, b], i) => lancet(k, F, a, b, 8.3, 12.4, { s: m + (i - 1) * 1.2, w: .56, sill: 8.85, spring: 10.05, rise: .62, trim: .2, depth: .35, rows: [9.5] }));
    rubble(k, F, 1, F.L - 1, 11.3, 12.2, 3); rubble(k, F, 1, m - 2.2, 4.2, 8, 4); rubble(k, F, m + 2.2, F.L - 1, 4.2, 8, 5);
  }
  lancet(k, F, 0, F.L, 12.4, 19.2, { w: 2, sill: 12.85, spring: 15.7, rise: 2, trim: .42, lights: 4, rows: [14.6] });
  if (k.lod < 2) {
    pane(k, F, 0, F.L, 19.2, 23.2, rock, stone);
    rubble(k, F, 1, F.L - 1, 19.4, 22.7, 6); rubble(k, F, 1, m - 1.6, 12.6, 18, 7); rubble(k, F, m + 1.6, F.L - 1, 12.6, 18, 8);
    for (const g of [-1, 1]) { beam(k, xyz(F, m + g * 2.25, .1, 17.9), xyz(F, m, .1, 22.45), .26, pale, dressed); }
    slab(k, F, m - 1.35, m + 1.35, 0, .12, 19.6, 19.76, granite, dressed);
    for (const y of [8.3, 12.4, 23.2]) string(k, F, .9, F.L - .9, y);
  }
  for (const f of [F, S, N]) {
    const c = f.L / 2;
    if (k.lod < 2 && f !== F) {
      pane(k, f, 0, f.L, 11.5, 23.2, rock, stone); rubble(k, f, 1, f.L - 1, 17.4, 22.8, 9 + f.n[0]); string(k, f, .9, f.L - .9, 23.2);
      for (const g of [-1, 1]) { slab(k, f, c + g - .28, c + g + .28, 0, .12, 21, 22.3, granite, dressed); pane(k, f, c + g - .13, c + g + .13, 21.15, 22.15, night, { d: .16 }); }
    }
    for (const g of [-1, 1]) lancet(k, f, g < 0 ? 0 : c, g < 0 ? c : f.L, 23.2, 28.95, { s: c + g * .98, w: 1.14, sill: 24.1, spring: 26.7, rise: 1.4, trim: .3, depth: .5, rows: [25.4] });
    if (k.lod === 2) continue;
    pane(k, f, 0, f.L, 28.95, 29.35, rock, stone);
    slab(k, f, .7, f.L - .7, 0, .26, 29.32, 29.62, pale, { ...dressed, bottom: true });
    if (!k.lod) for (let s = 1.05; s < f.L - .9; s += .44) slab(k, f, s, s + .22, 0, .2, 28.98, 29.32, pale, { ...dressed, bottom: true });
  }
}

function wing(k, f, c, flip, seed) {
  const L = f.L, rake = s => 14.5 + (flip ? L - s : s) / L * 5.1, d = .32, half = 2.12;
  const P = (s, y, o = 0) => xyz(f, s, o, y), out = flat(f), inward = out.map(v => -v);
  const poly = (pts, colour, n, o = stone) => k.poly(pts, colour, o.finish, n);
  if (k.lod === 2) {
    poly([P(0, 0), P(L, 0), P(L, rake(L)), P(0, rake(0))], rock, out); poly([P(0, 11), P(L, 11), P(L, rake(L)), P(0, rake(0))], rock, inward);
    poly([P(c - half, 14, .1), P(c + half, 14, .1), P(c, 19.2, .1)], rock, out);
    portal(k, f, 0, 0, 0, c, 1.72, 3.55, 3.05, .02, false); lancet(k, f, 0, 0, 0, 0, { s: c, w: 2, sill: 8.8, spring: 11.9, rise: 2.35, d: .06 });
    return;
  }
  poly([P(0, 0), P(c - half, 0), P(c - half, rake(c - half)), P(0, rake(0))], rock, out);
  poly([P(c + half, 0), P(L, 0), P(L, rake(L)), P(c + half, rake(c + half))], rock, out);
  poly([P(c - half, 14.5), P(c + half, 14.5), P(c + half, rake(c + half)), P(c - half, rake(c - half))], rock, out);
  poly([P(0, 11, -.5), P(L, 11, -.5), P(L, rake(L), -.5), P(0, rake(0), -.5)], rock, inward);
  k.poly([P(0, rake(0) + .12, .16), P(L, rake(L) + .12, .16), P(L, rake(L) + .12, -.6), P(0, rake(0) + .12, -.6)], pale, SURF.ASHLAR, [0, 1, 0]);
  for (const [o, n] of [[.16, out], [-.6, inward]]) poly([P(0, rake(0) - .2, o), P(L, rake(L) - .2, o), P(L, rake(L) + .12, o), P(0, rake(0) + .12, o)], pale, n, dressed);
  portal(k, f, c - half, c + half, 8.3, c, 1.72, 3.55, 3.05, d, false);
  lancet(k, f, c - half, c + half, 8.3, 15, { s: c, w: 2, sill: 8.8, spring: 11.9, rise: 2.35, trim: .36, lights: 4, rows: [10.7], d });
  poly([P(c - half, 15, d), P(c + half, 15, d), P(c, 19.2, d)], rock, out); poly([P(c - half, 14.6, -.1), P(c + half, 14.6, -.1), P(c, 19.2, -.1)], rock, inward);
  for (const g of [-1, 1]) {
    const e = c + g * half, side = [f.u[0] * g, 0, f.u[1] * g], w = c + g * (half + .55);
    poly([P(e, 8.3, 0), P(e, 8.3, d), P(e, 15, d), P(e, 15, 0)], granite, side, dressed);
    k.poly([P(e, 15, -.1), P(e, 15, d), P(c, 19.2, d), P(c, 19.2, -.1)], pale, SURF.ASHLAR, [side[0] * 4.2, half, side[2] * 4.2]);
    beam(k, P(e + g * .1, 14.75, d + .02), P(c, 19.24, d + .02), .26, pale, dressed);
    poly([P(w, 0, d), P(e, 0, d), P(e, 8.3, d), P(w, 4.2, d)], rock, out);
    poly([P(w, 0, 0), P(w, 0, d), P(w, 4.2, d), P(w, 4.2, 0)], granite, side, dressed);
    k.poly([P(w, 4.2, 0), P(w, 4.2, d), P(e, 8.3, d), P(e, 8.3, 0)], pale, SURF.ASHLAR, [side[0] * 4.1, .55, side[2] * 4.1]);
    beam(k, P(w - g * .06, 4.2, d + .03), P(e - g * .06, 8.3, d + .03), .2, pale, dressed);
    slab(k, f, Math.min(e, e - g * .2), Math.max(e, e - g * .2), d, d + .07, 8.3, 14.7, granite, dressed);
    slab(k, f, Math.min(w, e), Math.max(w, e), d, d + .1, 1.7, 1.95, granite, dressed);
    const F = front(f.at(0, d), f.at(L, d));
    rubble(k, F, Math.min(e, c + g * 1.45), Math.max(e, c + g * 1.45), 8.6, 14, seed + g);
  }
  string(k, f, c - half, c + half, 8.3, d); string(k, f, .5, c - half, 8.3); string(k, f, c + half, L - .4, 8.3);
  const a = c - half - .55, b = c + half + .55;
  if (a > 1) rubble(k, f, .9, a, 2, 13.8, seed + 3); if (L - b > .9) rubble(k, f, b, L - .8, 2, 13.8, seed + 4);
  rubble(k, front(f.at(0, d), f.at(L, d)), c - 1, c + 1, 15.2, 16.6, seed + 6);
  if (!k.lod) for (const [y, w] of [[16.55, 1.1]]) slab(k, f, c - w, c + w, d, d + .08, y, y + .14, granite, dressed);
}

function side(k, f, sOf, wins, buts, garage, seed) {
  const a = Math.min(sOf(-16.6), sOf(15.7)), b = Math.max(sOf(-16.6), sOf(15.7)), pa = Math.min(sOf(-22.9), sOf(-16.6)), pb = Math.max(sOf(-22.9), sOf(-16.6)), pc = sOf(-19.85), top = 11.3;
  const list = wins.map(sOf).sort((p, q) => p - q), cut = [a, ...list.slice(1).map((s, i) => (s + list[i]) / 2), b];
  if (k.lod === 2) { pane(k, f, 0, f.L, 0, 11.8, rock, stone); pane(k, f, pa, pb, 11.8, 13.5, rock, stone); }
  list.forEach((s, i) => {
    const l = cut[i], r = cut[i + 1];
    lancet(k, f, l, r, 1.85, top, { s, w: 2.05, sill: 2, spring: 8.35, rise: 1.85, trim: .36, lights: 3, rows: [4.4, 7.7], floor: 5.55 });
    if (k.lod === 2) return;
    if (garage != null && Math.abs(s - sOf(garage)) < .5) {
      const x = [s - 1.35, s + 1.35];
      pane(k, f, l, x[0], 0, 1.85, rock, stone); pane(k, f, x[1], r, 0, 1.85, rock, stone);
      for (const [q, g] of [[x[0], 1], [x[1], -1]]) k.poly([xyz(f, q, -.7, 0), xyz(f, q, 0, 0), xyz(f, q, 0, 1.85), xyz(f, q, -.7, 1.85)], granite, SURF.ASHLAR, [f.u[0] * g, 0, f.u[1] * g]);
      k.poly([xyz(f, x[0], -.7, 1.85), xyz(f, x[1], -.7, 1.85), xyz(f, x[1], 0, 1.85), xyz(f, x[0], 0, 1.85)], granite, SURF.ASHLAR, [0, -1, 0]);
      k.wall(f.at(x[0], -.7), f.at(x[1], -.7), 0, 1.85, { wall: '#4a5054', glass: '#3a4247', refl: .1, bay: .9, floor: .46, win: [.88, .8], recess: .03, metal: .5 });
    } else for (const g of [-1, 1]) lancet(k, f, g < 0 ? l : s, g < 0 ? s : r, 0, 1.85, { s: s + g * .58, w: .7, sill: .3, spring: .95, rise: .5, trim: .15, depth: .3 });
    string(k, f, l, r, 1.78);
    if (!k.lod) rubble(k, f, s - 1, s + 1, 10.6, 11.2, seed + i, { share: .6 });
  });
  buts.forEach((u, i) => buttress(k, f, sOf(u), seed + 50 + i * 3));
  lancet(k, f, pa, pb, 4.1, 13.5, { s: pc, w: 2, sill: 4.75, spring: 8.05, rise: 1.95, trim: .34, lights: 4, rows: [6.6] });
  if (k.lod === 2) return;
  pane(k, f, pa, pb, 1.85, 4.1, rock, stone); rubble(k, f, pa + .7, pb - .7, 2.1, 3.9, seed + 90); rubble(k, f, pa + .7, pb - .7, 12.2, 13.3, seed + 91, { share: .3 });
  for (const g of [-1, 1]) {
    lancet(k, f, g < 0 ? pa : pc, g < 0 ? pc : pb, 0, 1.85, { s: pc + g * .62, w: .74, sill: .3, spring: .95, rise: .5, trim: .15, depth: .3 });
    beam(k, xyz(f, pc + g * 1.78, .1, 9.4), xyz(f, pc, .1, 13.2), .24, pale, dressed);
    slab(k, f, pc + g * 1.78 - .11, pc + g * 1.78 + .11, 0, .16, 4.2, 9.4, granite, dressed);
  }
  for (const y of [1.78, 4.1]) string(k, f, pa, pb, y);
  slab(k, f, pa, pb, -.45, .16, 13.4, 13.61, pale, { ...dressed, bottom: true });
  pane(k, front(f.at(pb, -.45), f.at(pa, -.45)), 0, pb - pa, 11, 13.45, rock, stone);
  pane(k, f, a, b, top, 11.8, rock, stone);
  slab(k, f, a, b, 0, .3, 11.56, 11.8, pale, { ...dressed, bottom: true });
  if (!k.lod) for (let s = a + .35; s < b - .3; s += .82) slab(k, f, s, s + .34, 0, .22, 11.26, 11.56, granite, { ...dressed, bottom: true });
  slab(k, f, a, b, -1, .36, 11.8, 11.94, lead, { finish: SURF.PAINT, bottom: true });
}

const FINS = [15.35, 11.17, 7.05, 3.05, -1.1, -5.1, -9.15, -13.5];
function block(k) {
  const outer = rect(-13.75, 15.6, -11.5, 5.5);
  if (k.lod === 2) {
    k.prism(outer, 14.8, 29.9, { ...curtain, bay: 4.1, win: [.8, .92], metal: .4 }, '#77787a'); k.cap(outer, 14.8, steel, 0, true);
    k.prism(rect(-12.6, 15, -9.6, 3.7), 11.7, 14.8, curtain, false); k.prism(rect(15.6, 18.5, -6.3, 1), 11.7, 29.9, steel, '#66686b'); k.prism(rect(-16.8, -13.7, -5.3, -1.1), 14, 29.2, steel, '#5d6065');
    k.prism(rect(-3.5, 11.3, -4.4, -1.6), 29.9, 33.7, steel, '#5b5e62');
    for (const r of [[.5, 15, -9.7, -5.5], [.3, 14.8, -.4, 3.9]]) k.prism(rect(...r), 29.9, 32.6, '#4b4d51', '#85878a');
    return;
  }
  k.wall(at(-13.25, 5), at(15.1, 5), 14.9, 28.98, { ...curtain, seed: 4 }); k.wall(at(15.1, -11), at(-13.25, -11), 14.9, 28.98, { ...curtain, seed: 9 });
  k.cap(outer, 14.75, steel, 0, true); k.cap(rect(-13.4, 15.2, -11.1, 5.1), 14.95, '#55585c');
  for (const [f, sOf] of [[wallFrom([-13.75, 5], [15.6, 5]), u => u + 13.75], [wallFrom([15.6, -11], [-13.75, -11]), u => 15.6 - u]]) {
    slab(k, f, 0, f.L, -.3, .5, 14.72, 15.12, steel, { bottom: true });
    if (!k.lod) for (const y of [18.42, 21.94, 25.46]) slab(k, f, .3, f.L - .3, 0, .12, y - .1, y + .1, '#7f9a97', { finish: 0 });
    FINS.forEach((u, i) => {
      const pair = i === 0 || i === FINS.length - 1 ? [0] : k.lod ? [0] : [-.4, .4], w = k.lod && pair.length === 1 && i && i < FINS.length - 1 ? .9 : .26;
      for (const g of pair) {
        const s = sOf(u) + g;
        slab(k, f, s - w / 2, s + w / 2, 0, .5, 15.1, 29.0, steel);
        blade(k, f, s, Math.min(w, .3), [[-.1, 14.75], [.5, 14.75], [1.05, 13.4], [2.35, 11.92], [1.35, 11.92], [.75, 12.6], [.3, 13.6]], '#26292d');
      }
      if (k.lod || i === FINS.length - 1) return;
      const a = Math.min(sOf(u), sOf(FINS[i + 1])), b = Math.max(sOf(u), sOf(FINS[i + 1])), m = a + (b - a) * .3;
      slab(k, f, m - .05, m + .05, 0, .1, 15.1, 29, '#23272a', { metal: true });
      for (const y of [15.95, 19.45, 22.95, 26.5]) slab(k, f, a + .55, m, 0, .1, y - .05, y + .05, '#23272a', { metal: true });
    });
  }
  const low = { ...curtain, floor: 3.1, bay: 1.35, refl: .45, seed: 6 };
  k.prism(rect(-13.4, 15.1, -9.6, 3.6), 11.7, 14.75, low, false);
  k.cap(rect(-14.2, 15.8, -12.7, 7.2), 11.7, '#a6a49f');
  for (const [f] of [[wallFrom([-13.6, 6.55], [15.6, 6.55])], [wallFrom([15.6, -12.05], [-13.6, -12.05])]]) if (!k.lod) ironRail(k, f, 0, f.L, 0, 11.7, 1.05, '#8d9294', 2);

  const W = wallFrom([-13.25, -11], [-13.25, 5]), s = n => n + 11;
  for (const [a, b] of [[-11, -9.5], [3.5, 5]]) k.wall(W.at(s(a)), W.at(s(b)), 14.9, 28.98, { ...curtain, bay: .75, seed: 2 });
  for (const [a, b, g] of [[-9.5, -5.3, -1], [-1.1, 3.5, 1]]) {
    const r = -10.9;
    k.wall(at(r, a), at(r, b), 14.9, 28.98, { ...curtain, bay: 1.1, refl: .4, seed: 7 });
    const e = g < 0 ? a : b, q = [at(r, e), at(-13.25, e)]; if (g < 0) q.reverse(); k.wall(...q, 14.9, 28.98, { ...curtain, bay: .8 });
    const fr = wallFrom([-13.2, a], [-13.2, b]);
    for (const y of [15.1, 18.42, 21.94, 25.46]) {
      slab(k, fr, .02, fr.L - .02, -2.3, 0, y - .3, y, y > 16 ? '#4a4e52' : steel, { bottom: true });
      pane(k, fr, .05, fr.L - .05, y + .06, y + 1.05, '#7f9896', { d: -.03 }); pane(k, front(fr.b, fr.a), .05, fr.L - .05, y + .06, y + 1.05, '#7f9896', { d: .06 });
      slab(k, fr, .02, fr.L - .02, -.1, 0, y + 1.03, y + 1.1, iron, { metal: true });
    }
  }
  k.cap(outer, 28.98, '#3a3d40', 0, true);
  k.prism(rect(-16.8, -10.9, -5.3, -1.1), 13, 29.2, { wall: '#34383d', blank: true, metal: .9 }, '#5d6065');
  if (!k.lod) for (const f of [wallFrom([-16.7, -1.1], [-13.8, -1.1]), wallFrom([-13.8, -5.3], [-16.7, -5.3])]) for (const y of [18.42, 21.94, 25.46]) k.wall(f.at(.7, .04), f.at(2.2, .04), y + .3, y + 2.6, { ...curtain, bay: 1.5, floor: 2.3 });

  k.prism(outer, 28.98, 29.35, '#3b3e42', false);
  k.roof(outer, 29.35, { floor: '#8a8a86', wall: '#44474b', height: .6, thick: 1, coping: '#7c7f83' });
  const R = wallFrom([15.1, 5], [15.1, -11]), r = n => 5 - n;
  k.wall(R.at(0), R.at(r(1)), 14.9, 28.98, { ...curtain, bay: 1.3, refl: .45, seed: 3 }); k.wall(R.at(r(-6.3)), R.at(R.L), 14.9, 28.98, { ...curtain, bay: 1.3, refl: .45, seed: 8 });
  for (const [a, b] of [[4.6, 1], [-6.3, -10]]) {
    const f = wallFrom([18.4, a], [18.4, b]);
    for (const y of [17.75, 21.25, 24.8]) {
      slab(k, f, 0, f.L, -3.3, 0, y - .3, y, '#a9aaa6', { bottom: true });
      for (const g of k.lod ? [f] : [f, front(at(15.6, a), at(18.4, a)), front(at(18.4, b), at(15.6, b))]) { pane(k, g, .04, g.L - .04, y + .05, y + 1.05, '#8ba3a0', { d: -.05 }); pane(k, front(g.b, g.a), .04, g.L - .04, y + .05, y + 1.05, '#8ba3a0', { d: .07 }); slab(k, g, .02, g.L - .02, -.1, 0, y + 1.03, y + 1.1, iron, { metal: true }); }
    }
  }
  const core = rect(15.05, 18.5, -6.3, 1);
  k.prism(core, 11.7, 29.35, { wall: '#4d4c4d', blank: true, metal: .75 }, false); k.roof(core, 29.35, { floor: '#6d6f72', wall: '#44474b', height: .6, thick: .7, coping: '#7c7f83' });
  const cf = wallFrom([18.5, 1], [18.5, -6.3]);
  for (const y of [16.1, 19.25, 22.9, 26.5]) { slab(k, cf, cf.L / 2 - 1.5, cf.L / 2 + 1.5, 0, .14, y - .12, y, '#a8adae', { metal: true }); k.wall(cf.at(cf.L / 2 - 1.4, .03), cf.at(cf.L / 2 + 1.4, .03), y, y + .55, { ...curtain, bay: 1.4, floor: .55, win: [.95, .85] }); }
  if (!k.lod) for (const g of [cf, wallFrom([15.6, 1], [18.5, 1]), wallFrom([18.5, -6.3], [15.6, -6.3])]) for (let y = 13.2; y < 29; y += 1.76) slab(k, g, 0, g.L, 0, .035, y - .03, y + .03, '#38383a', { metal: true });

  k.cap(rect(-8.8, .2, -10.2, -1.7), 29.45, deck, SURF.CONCRETE); k.cap(rect(-8.8, -.2, -1.6, 4.1), 29.45, deck, SURF.CONCRETE);
  k.box(...at(-10.4, -3.5), 2.8, 6.6, 29.35, 32.1, '#6a6d70', { rot: ROT });
  k.box(...at(3.9, -3), 14.8, 2.75, 29.35, 33.7, '#5b5d61', { rot: ROT });
  for (const [a, b, c, d] of [[.5, 15, -9.7, -5.5], [.3, 14.8, -.4, 3.9], [15, 17.2, -5.5, .1]]) {
    k.roof(rect(a, b, c, d), 29.42, { floor: '#5f6163', wall: '#54565a', height: 3.1, thick: .14, coping: '#7b7e82' });
    if (k.lod) continue;
    const n = Math.round((b - a) / 2.4), m = Math.round((d - c) / 1.9);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = at(a + (b - a) * (i + .5) / n, c + (d - c) * (j + .5) / m); k.box(...p, 1.6, 1.3, 29.42, 31.4, '#9a9d9e', { rot: ROT, metal: true }); k.cyl(...p, .5, .5, 31.4, 31.6, '#45484b', { seg: 7 }); }
  }
  k.box(...at(8.6, 2.2), 6, 2.2, 31.2, 33.9, '#b9c2c4', { rot: ROT, metal: true });
  k.box(...at(9.9, -5.9), 4.3, 1.2, 30.4, 33, '#c1beb0', { rot: ROT });
}

function roofs(k) {
  const V = (u, n, y) => { const p = at(u, n); return [p[0], y, p[1]]; };
  for (const [e, r, m] of [[7.4, 0, -1.1], [-12.9, -6.6, -5.3]]) {
    const g = Math.sign(e - r), N = [-Z * g, 1.45, C * g];
    k.poly([V(-22.4, e, 12.1), V(-13.7, e, 12.1), V(-13.7, r, 17.2), V(-22.4, r, 17.2)], lead, SURF.SLATE, N);
    k.poly([V(-16.7, r, 17.2), V(-13.7, r, 17.2), V(-13.7, m, 17.95), V(-16.7, m, 17.95)], lead, SURF.SLATE, N);
    k.poly([V(-13.7, e, 11.6), V(-13.7, m, 11.6), V(-13.7, m, 17.95), V(-13.7, r, 17.2), V(-13.7, e, 12.1)], '#55585c', 0, [C, 0, Z]);
  }
}

function rear(k) {
  const far = k.lod === 2, apse = plan([[15.6, -8.8], [19.7, -8.8], [21.8, -5.9], [21.9, .75], [15.6, .75]]), wallSpec = { wall: rock, blank: true, ...stone };
  const E = wallFrom([21.9, .75], [21.8, -5.9]), D = wallFrom([21.8, -5.9], [19.7, -8.8]), X = wallFrom([19.7, -8.8], [15.6, -8.8]);
  if (far) k.prism(apse, 0, 15.5, wallSpec, '#6d7278');
  else {
    k.wall(X.a, X.b, 0, 14.9, wallSpec); k.wall(D.a, D.b, 0, 14.9, wallSpec); k.wall(at(15.6, .75), at(21.9, .75), 0, 14.9, wallSpec);
    k.roof(apse, 14.9, { floor: '#6d8353', wall: lead, height: .6, thick: .85, coping: lead });
    pane(k, D, D.L / 2 - .5, D.L / 2 + .5, 12, 13, night, { d: .05 }); slab(k, D, D.L / 2 - .7, D.L / 2 + .7, 0, .12, 11.75, 12, granite, dressed); slab(k, D, D.L / 2 - .7, D.L / 2 + .7, 0, .12, 13, 13.25, granite, dressed);
    rubble(k, D, .3, D.L - .3, 7, 11.6, 201); rubble(k, X, .3, X.L - .3, 9, 14.6, 202);
    for (const f of [E, D]) { slab(k, f, 0, .3, 0, .06, 0, 14.9, granite, dressed); slab(k, f, f.L - .3, f.L, 0, .06, 0, 14.9, granite, dressed); }
    rubble(k, E, .4, 1.6, 4, 14.5, 203); rubble(k, E, 5.3, E.L - .4, 4, 14.5, 204);
  }
  lancet(k, E, 0, E.L, 0, 14.9, { s: 3.45, w: 2.5, sill: 4.4, spring: 10.4, rise: 2.7, trim: .4, lights: 3, rows: [5.8, 7.6, 9.4, 11.1] });
  const G = wallFrom([16.3, -8.8], [16.3, -13.3]), V = (u, n, y) => { const p = at(u, n); return [p[0], y, p[1]]; };
  for (const [u, g] of [[16.3, 1], [15.7, -1]]) k.poly([V(u, -8.8, 0), V(u, -13.1, 0), V(u, -13.1, 11.9), V(u, -8.8, 14.3)], rock, SURF.RUSTIC, [C * g, 0, Z * g]);
  k.wall(at(16.3, -13.1), at(15.7, -13.1), 0, 11.9, wallSpec);
  k.poly([V(15.6, -8.8, 14.42), V(16.4, -8.8, 14.42), V(16.4, -13.2, 11.95), V(15.6, -13.2, 11.95)], pale, SURF.ASHLAR, [0, 1, 0]);
  if (!far) { for (const [u, g] of [[16.4, 1], [15.6, -1]]) k.poly([V(u, -8.8, 14.1), V(u, -13.2, 11.6), V(u, -13.2, 11.95), V(u, -8.8, 14.42)], pale, SURF.ASHLAR, [C * g, 0, Z * g]); rubble(k, G, .2, 4, 7, 11.4, 206); }

  const vestry = plan([[16.35, -16.6], [22.4, -16.6], [22.4, -5.95], [21.8, -5.95], [19.7, -8.85], [16.35, -8.85]]);
  k.prism(vestry, 0, 6.4, wallSpec, false);
  k.pitched(rect(16.35, 22.4, -16.6, -7.4), 6.4, 8.9, '#87909a', { hip: .95, eaves: .25 }); k.cap(rect(16.15, 22.6, -16.8, -7.4), 6.39, granite, 0, true);
  const vf = [[wallFrom([22.4, -16.6], [16.35, -16.6]), [1.6, 4.45]], [wallFrom([22.4, -5.95], [22.4, -16.6]), [2.4, 5.3, 8.2]], [wallFrom([16.35, -16.6], [16.35, -13.2]), [1.7]]];
  for (const [i, [f, list]] of vf.entries()) {
    for (const s of list) { if (far) { pane(k, f, s - .5, s + .5, 3.1, 5.2, '#39454b', { d: .05 }); continue; } sash(k, f, s, 3, 1.05, 2.1, { trim: granite, side: .22, frame: iron, bars: [1, 1] }); sash(k, f, s, .3, .95, .75, { trim: granite, side: .16, frame: iron, bars: [1, 0] }); }
    if (!far) { string(k, f, 0, f.L, 1.45); slab(k, f, 0, f.L, 0, .16, 6.15, 6.4, granite, { ...dressed, bottom: true }); rubble(k, f, .1, f.L - .1, 1.6, 2.8, 210 + i); }
  }

  const house = plan([[11.8, 10], [15.5, 10], [15.5, 7.7], [15.6, .75], [24.1, .75], [23.8, 16.5], [11.8, 16.3]]);
  const hw = wallFrom([11.8, 10], [11.8, 16.3]), hs = wallFrom([11.8, 16.3], [23.8, 16.5]), he = wallFrom([23.8, 16.5], [24.1, .75]), hn = wallFrom([15.5, 10], [11.8, 10]), ha = wallFrom([15.5, 7.7], [15.5, 10]);
  const clad = '#5c6875', H = 12.1, T = 15.45;
  if (far) { k.prism(house, 0, H, { ...wallSpec, wall: brown }, false); k.prism(house, H, T, slate, '#5d6167'); for (const [f, l] of [[hw, [1.2, 3.15, 5.1]], [hs, [2, 4.2, 6.6, 8.6, 10.6]]]) for (const s of l) for (const y of [3.2, 6.3, 9.3]) pane(k, f, s - .5, s + .5, y, y + 1.9, '#39454b', { d: .05 }); return; }
  for (const f of [hw, hs, hn, ha]) k.wall(f.a, f.b, 0, H, { ...wallSpec, wall: brown });
  k.wall(he.a, he.b, 0, H, { wall: clad, finish: SURF.PAINT, blank: true }); k.wall(at(23.817, 15.6), he.b, H, T, { wall: clad, finish: SURF.PAINT, blank: true });
  k.wall(he.b, at(15.6, .75), 0, T, { wall: clad, finish: SURF.PAINT, blank: true });
  k.wall(at(15.55, .75), at(15.55, 10), 11.7, T, { wall: clad, finish: SURF.PAINT, blank: true });
  if (!k.lod) for (let s = 1.2; s < he.L; s += .6) slab(k, he, s - .02, s + .02, 0, .04, 0, T, '#5d666f');
  for (const [s, y, w, h] of [[5.55, 9.5, 3.6, 3], [5.55, 5.4, 3.6, 2.4], [5.55, 1.3, 3.6, 2.4]]) { slab(k, he, s - w / 2 - .12, s + w / 2 + .12, 0, .08, y - .12, y + h + .12, '#3a4148', { bottom: true }); k.wall(he.at(s - w / 2, .13), he.at(s + w / 2, .13), y, y + h, { ...curtain, bay: w / 3, floor: h, win: [.94, .95] }); }
  const top = plan([[12.7, 10], [15.5, 10], [15.55, 7.7], [15.6, .75], [24.1, .75], [23.8, 15.6], [12.7, 15.4]]);
  const M = (a, b, c, d, n) => k.poly([[...a, H], [...b, H], [...c, T], [...d, T]].map(p => [p[0], p[2], p[1]]), slate, SURF.SLATE, n);
  M(at(11.8, 10), at(11.8, 16.3), at(12.7, 15.4), at(12.7, 10), [-C, .27, -Z]); M(at(11.8, 16.3), at(23.8, 16.5), at(23.8, 15.6), at(12.7, 15.4), [-Z, .27, C]);
  M(at(15.5, 10), at(11.8, 10), at(12.7, 10), at(15.5, 10), [Z, 0, -C]);
  k.poly([[...at(23.8, 16.5), H], [...at(23.8, 15.6), T], [...at(23.8, 15.6), H]].map(p => [p[0], p[2], p[1]]), clad, 0, [C, 0, Z]);
  k.roof(top, T, { floor: '#5d6167', wall: lead, height: .3, thick: .45, coping: lead });
  for (const f of [hw, hs]) { slab(k, f, 0, f.L, 0, .42, H - .22, H + .06, granite, { ...dressed, bottom: true }); slab(k, f, 0, f.L, 0, .16, H - .6, H - .22, granite, { ...dressed, bottom: true }); string(k, f, 0, f.L, 2.75); for (const s of [0, f.L - .4]) slab(k, f, s, s + .4, 0, .07, 0, H - .6, granite, dressed); }
  const rows = [[.5, 1.5], [3.35, 1.85], [6.35, 1.85], [9.3, 1.75]], set = { trim: granite, side: .2, frame: '#33383b', bars: [1, 1] };
  for (const [f, l] of [[hw, [1.25, 3.15, 5.05]], [hs, [1.6, 6.6, 8.7, 10.8]], [hn, [1.85]]]) for (const s of l) for (const [y, h] of rows) sash(k, f, s, y, 1, h, set);
  for (const [i, f] of [hw, hs].entries()) for (const [y0, y1] of [[2.9, 3.1], [5.55, 6.1], [8.55, 9.05]]) rubble(k, f, .5, f.L - .5, y0, y1, 220 + i * 7 + y0, { share: .6, mix: dusk });
  rubble(k, hs, 2.6, 5.5, .3, 11.3, 240, { share: .35, mix: dusk });
  for (const [f, l] of [[hw, [2, 4.3]], [hs, [6.6, 8.7, 10.8]]]) for (const s of l) {
    slab(k, f, s - .68, s + .68, -1.1, .02, H + .1, H + 2.35, slate, { finish: SURF.SLATE }); slab(k, f, s - .78, s + .78, -1, .16, H + 2.35, H + 2.55, granite, { ...dressed, bottom: true });
    k.wall(f.at(s - .45, .05), f.at(s + .45, .05), H + .4, H + 2.1, { wall: '#33383b', glass: '#3a464c', refl: .35, bay: .9, floor: .85, win: [.88, .88], recess: .04 });
    for (const g of [-1, 1]) slab(k, f, s + g * .6 - .12, s + g * .6 + .12, -.05, .12, H + .2, H + 2.35, granite, dressed);
    k.poly([xyz(f, s - .78, .14, H + 2.55), xyz(f, s + .78, .14, H + 2.55), xyz(f, s, .14, H + 2.95)], granite, SURF.ASHLAR, flat(f));
  }
  k.box(...hs.at(3.9, -.35), 1.5, .8, 11, 17.1, '#6a6763', { rot: hs.rot, ...stone }); k.box(...hs.at(3.9, -.35), 1.75, 1.05, 17.1, 17.35, pale, { rot: hs.rot, bottom: true });
  k.box(...at(20, 4.7), 5.4, 7.4, T, T + .32, deck, { rot: ROT }); k.box(...at(20.2, 4.6), 2.9, 3.6, T, T + .4, '#6d8a47', { rot: ROT, finish: SURF.GRASS });
  if (!k.lod) for (const r of edges(rect(17.2, 22.8, .9, 8.5))) ironRail(k, r, 0, r.L, 0, T + .3, 1.05, '#5b6063', .9);
}

function build(k) {
  tower(k);
  wing(k, wallFrom([-22.65, -13.1], [-22.65, -6.7]), 3.35, false, 101);
  wing(k, wallFrom([-22.65, .1], [-22.65, 7.6]), 3.6, true, 131);
  const outer = [[2, 1.6], [8.3, 1.3], [12.6, 1.16], [14.6, 1.02]];
  [[-22.65, 7.35], [-22.65, -12.85], [-17.1, 7.35], [-17.1, -12.85]].forEach(([u, n], i) => pier(k, u, n, outer, 18.6, 301 + i * 40, j => i > 1 && j === (i % 2 ? 0 : 2) ? 11.5 : 0));
  side(k, wallFrom([-23, 7.6], [15.7, 7.6]), u => u + 23, [9, 4.95, .9, -3.15, -7.2, -11.25, -15.2], [10.95, 6.95, 2.9, -1.1, -5.15, -9.2, -13.25], .9, 401);
  side(k, wallFrom([15.7, -13.1], [-23, -13.1]), u => 15.7 - u, [13, 9, 4.95, .9, -3.15, -7.2, -11.25, -15.2], [15.1, 10.95, 6.95, 2.9, -1.1, -5.15, -9.2, -13.25], null, 501);
  roofs(k); block(k); rear(k);
}

const outline = plan([[-23.7, -13.7], [16.35, -13.7], [16.35, -16.6], [22.4, -16.6], [22.4, -5.9], [21.9, -5.9], [21.9, .7], [24.1, .7], [23.8, 16.5], [11.8, 16.3], [11.8, 8.4], [-23.7, 8.4]]);
export const lucas = [{ name: 'The Lucas', home: 'southend', wide: true, ghost: true, outline: [outline], height: 33.9, error: [.12, .6, 2.6], build }];
