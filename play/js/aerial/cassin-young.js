import { SURF, PROFILE, circle, beam } from './kit.js';
import { plan, front, slab, pane, face, letters, sash, glass, flag, gabled } from './shop-parts.js';

const HOME = 'charlestown', WATER = -.6;
const here = plan([253.6, 320.4], [.6419, .7668], [-.7668, .6419]), { at, P, side } = here;
const haze = '#79838a', shade = '#69737a', deck = '#5b6368', black = '#26282a', light = '#98a1a6', rust = '#6f6c60', cream = '#b3a988';
const SHIP = [[253.3, 320.4], [253.9, 323.4], [257.2, 329.5], [263.3, 338.7], [271.1, 349.3], [284.7, 366.4], [301.8, 386], [317.3, 402.7], [322.9, 407.9], [324.2, 408.7], [326.2, 408.6], [327.4, 407.9], [328.6, 406.6], [329.4, 404.3], [329.2, 403.1], [328.6, 401.9], [324.8, 396.6], [311.6, 379.9], [293.5, 358.6], [278.8, 342.6], [269.8, 333.5], [261.3, 325.8], [256, 321.6]];
const HARBOR = [[247.9, 398.5], [229.8, 387.6], [236.2, 377.2], [254.8, 388.4], [256.5, 390.4], [257, 392.3], [256.9, 392.8], [256.2, 394.3], [255.5, 395], [254.1, 395.7], [253, 395.8], [251.5, 395.4], [250.3, 394.6]];
const GALLEY = [[206.7, 317.5], [191.7, 300.1], [200, 293], [215, 310.4]];
const MID = -.3;
const STATIONS = [[0, .12, 1.7, .05], [2, .95, 2.6, .25], [5, 1.8, 5.2, .7], [10, 2.75, 10, 1.5], [17, 3.75, 17, 2.55], [26, 4.65, 26, 3.9], [38, 5.4, 38, 5], [55, 5.85, 55, 5.7], [75, 5.8, 75, 5.7], [92, 5.35, 92, 5.1], [104, 4.8, 104, 4.4], [110, 4.4, 109, 3.7], [113, 3.3, 111.6, 2.5], [114.3, 1.4, 112.6, 1]];
const mix = (a, b, t) => a + (b - a) * t;
const sheer = u => u < 20 ? mix(6, 4.7, u / 20) : u < 45 ? mix(4.7, 3.5, (u - 20) / 25) : u < 80 ? mix(3.5, 2.6, (u - 45) / 35) : 2.5;
const half = u => { const i = Math.max(1, STATIONS.findIndex(s => s[0] >= u)), a = STATIONS[i - 1], b = STATIONS[i]; return mix(a[1], b[1], (u - a[0]) / (b[0] - a[0])); };
const skin = (u, t, g, out = 0) => {
  const i = Math.max(1, STATIONS.findIndex(s => s[0] >= u)), a = STATIONS[i - 1], b = STATIONS[i], f = (u - a[0]) / (b[0] - a[0]), top = sheer(u), y = mix(WATER, top, t);
  return P(mix(mix(a[2], b[2], f), u, t), MID + g * (mix(mix(a[3], b[3], f), mix(a[1], b[1], f), t) + out), y);
};
const block = (k, u0, u1, w, y0, y1, colour = haze, o = {}) => here.box(k, u0, u1, MID - w / 2, MID + w / 2, y0, y1, colour, o);
const house = (k, u0, u1, w, y0, y1, colour = haze, cut = .9) => {
  if (k.lod === 2) return block(k, u0, u1, w, y0, y1, colour);
  const h = w / 2, r = [[u0 + cut, -h], [u1 - cut, -h], [u1, -h + cut], [u1, h - cut], [u1 - cut, h], [u0 + cut, h], [u0, h - cut], [u0, -h + cut]].map(([u, v]) => at(u, v + MID));
  k.prism(r, y0, y1, colour, deck); k.sweep(r, y1, [[0, -.12], [.12, -.12], [.12, .04], [0, .04]], shade);
  return r;
};
function rail(k, pts, y0 = 0, h = 1.05) {
  if (k.lod) return;
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; for (const d of [.55, 1.05]) beam(k, [a[0], a[1] + y0 + d * h, a[2]], [b[0], b[1] + y0 + d * h, b[2]], .035, light); }
  for (const p of pts) beam(k, [p[0], p[1] + y0, p[2]], [p[0], p[1] + y0 + h, p[2]], .06, light);
}
function hull(k) {
  const S = k.lod === 2 ? STATIONS.filter((_, i) => [0, 3, 6, 9, 13].includes(i)) : STATIONS, low = k.lod === 2 ? [[0, haze], [1]] : [[-.25, black], [.1, haze], [.62, haze], [1]];
  for (const g of [-1, 1]) for (let i = 1; i < S.length; i++) {
    const a = S[i - 1][0], b = S[i][0], N = [here.dir(0, g)[0], .05, here.dir(0, g)[1]];
    for (let j = 1; j < low.length; j++) { const A = skin(a, low[j - 1][0], g), B = skin(b, low[j - 1][0], g), C = skin(b, low[j][0], g), D = skin(a, low[j][0], g); const n = cross(A, B, D), s = n[0] * N[0] + n[2] * N[2] < 0 ? -1 : 1; k.poly([A, B, C, D], low[j - 1][1], 0, n.map(v => v * s)); }
    k.poly([skin(a, 1, g), skin(b, 1, g), P(b, MID, sheer(b)), P(a, MID, sheer(a))], deck, 0, [0, 1, 0]);
  }
  const e = S.at(-1)[0], [A, B] = [skin(e, -.25, -1), skin(e, -.25, 1)], [C, D] = [skin(e, 1, 1), skin(e, 1, -1)], n = here.dir(1, 0);
  k.poly([A, B, C, D], haze, 0, [n[0], 0, n[1]]);
  if (k.lod === 2) return;
  for (const g of [-1, 1]) for (let i = 1; i < STATIONS.length; i++) { const a = STATIONS[i - 1][0], b = STATIONS[i][0]; if (b < 3) continue; beam(k, skin(a, 1, g, .02), skin(b, 1, g, .02), .16, shade); }
}
const cross = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
const DIGITS = { 7: [[0, 1, 1, 1], [1, 1, .32, 0]], 9: [[0, .92, 1, .92], [0, 1, 0, .48], [0, .52, 1, .52], [1, 1, 1, 0], [1, .08, 0, .08]], 3: [[0, .92, 1, .92], [.3, .52, 1, .52], [1, 1, 1, 0], [0, .08, 1, .08]] };
function number(k, u0, y0, w, h, stroke) {
  for (const g of [-1, 1]) for (const [ink, dx, out] of [['#1c1d1f', .16, .05], ['#eceeec', 0, .08]]) '793'.split('').forEach((c, i) => {
    const o = g > 0 ? i : 2 - i;
    for (const [x0, a, x1, b] of DIGITS[c]) {
      const X = x => u0 + o * w * 1.35 + (g > 0 ? x : 1 - x) * w + dx, dxs = (x1 - x0) * w, dy = (b - a) * h, l = Math.hypot(dxs, dy) || 1, px = -dy / l * stroke / 2, py = dxs / l * stroke / 2;
      const q = (x, t, sx, sy) => { const u = X(x) + sx * (g > 0 ? 1 : -1), y = y0 + t * h + sy - dx, top = sheer(u); return skin(u, (y - WATER) / (top - WATER), g, out); };
      k.poly([q(x0, a, px, py), q(x1, b, px, py), q(x1, b, -px, -py), q(x0, a, -px, -py)], ink, 0, [here.dir(0, g)[0], -.1, here.dir(0, g)[1]]);
    }
  });
}
function gun(k, u, y, dir, lift = .12) {
  const [x, z] = at(u, MID), F = v => u + v * dir;
  if (k.lod < 2) k.cyl(x, z, 1.75, 1.75, y, y + .35, shade, { seg: 14 });
  const y0 = y + .35, y1 = y0 + 2.75, ring = (a, b, w) => [at(F(a), MID - w), at(F(b), MID - w), at(F(b), MID + w), at(F(a), MID + w)];
  if (k.lod === 2) k.prism(ring(-2.4, 1.9, 1.7), y0, y1, haze, light);
  else {
    k.loft(ring(-2.5, 2, 1.85), y0, ring(-2.5, 1.9, 1.85), y0 + 1.7, haze);
    k.loft(ring(-2.5, 1.9, 1.85), y0 + 1.7, ring(-2.2, 1.35, 1.35), y1, haze); k.cap(ring(-2.2, 1.35, 1.35), y1, light);
    k.box(...at(F(-.6), MID + .75), .9, .8, y1, y1 + .35, shade, { rot: here.rot });
    const f = dir > 0 ? side([F(2), MID + 1.85], [F(2), MID - 1.85]) : side([F(2), MID - 1.85], [F(2), MID + 1.85]);
    pane(k, f, 1.45, 2.25, y0 + .3, y0 + 2.2, black, { d: .03 });
  }
  beam(k, P(F(1.6), MID, y0 + 1.45), P(F(6.4), MID, y0 + 1.45 + 4.8 * lift), .3, shade);
  if (k.lod < 2) beam(k, P(F(1.6), MID, y0 + 1.45), P(F(3.2), MID, y0 + 1.45 + 1.6 * lift), .5, haze);
}
function twin(k, u, v, y, dir, up = .45) {
  const [x, z] = at(u, v), F = s => u + s * dir;
  k.cyl(x, z, 1.5, 1.5, y, y + .15, shade, { seg: 12 });
  k.box(x, z, 1.5, 2.1, y + .15, y + 1.35, haze, { rot: here.rot });
  for (const s of [-.45, .45]) beam(k, P(F(.3), v + s, y + 1.2), P(F(3.6), v + s, y + 1.2 + 3.3 * up), .17, shade);
}
function stack(k, u, y, h) {
  const n = k.lod === 2 ? 6 : k.lod ? 12 : 18, r = (du, a, b) => { const [x, z] = at(u + du, MID); return circle(x, z, a, n, b, here.rot); };
  k.loft(r(0, 2.35, 1.6), y, r(1.1, 2, 1.45), y + h * .8, haze); k.loft(r(1.1, 2.04, 1.49), y + h * .8, r(1.4, 2.1, 1.55), y + h, black); k.cap(r(1.4, 1.9, 1.35), y + h - .15, '#17181a');
  if (k.lod) return;
  for (const g of [-1, 1]) { beam(k, P(u - 1.4, MID + g * 1.4, y), P(u - .3, MID + g * 1.35, y + h + .9), .3, shade); const f = g > 0 ? side([u - .9, MID + 1.72], [u + 1.2, MID + 1.72]) : side([u + 1.2, MID - 1.72], [u - .9, MID - 1.72]); slab(k, f, .1, 2, -.3, .03, y + 1.6, y + 3.4, shade); }
}
function bridge(k) {
  const d = sheer(33);
  house(k, 23, 43.5, 7.2, sheer(43.5) - .1, d + 2.6);
  const y = d + 2.6;
  house(k, 30.5, 42, 7, y, y + 2.4, haze, 1.4); house(k, 31, 38.6, 6.6, y + 2.4, y + 5, haze, 1.7);
  if (k.lod < 2) {
    const r = [[31, 1.6], [31, -1.6], [32.7, -3.3], [38.6 - 1.7, -3.3]].map(([u, v]) => at(u, v + MID)), l = [[36.9, 3.3], [32.7, 3.3], [31, 1.6]].map(([u, v]) => at(u, v + MID));
    for (const q of [r, l]) for (let i = 1; i < q.length; i++) { const f = front(q[i - 1], q[i]), g = f.n[0] * (at(35, 0)[0] - f.at(f.L / 2)[0]) + f.n[1] * (at(35, 0)[1] - f.at(f.L / 2)[1]) > 0 ? front(q[i], q[i - 1]) : f; const m = Math.max(2, Math.round(g.L / .95)); for (let j = 0; j < m; j++) pane(k, g, (j + .14) * g.L / m, (j + .86) * g.L / m, y + 3.7, y + 4.5, '#1d3137', { d: .04 }); }
    house(k, 29.6, 40.4, 8.6, y + 2.3, y + 2.45, shade, 1.8);
    const wing = [[29.6, 0], [31.2, 4.3], [38.8, 4.3]]; for (const g of [-1, 1]) for (let i = 1; i < 3; i++) { const [a, b] = [wing[i - 1], wing[i]]; const A = P(a[0], MID + g * a[1], y + 2.45), B = P(b[0], MID + g * b[1], y + 2.45); for (const s of [1, -1]) k.poly([A, B, [B[0], B[1] + 1.05, B[2]], [A[0], A[1] + 1.05, A[2]]], haze, 0, [here.dir(0, g * s)[0] - (i === 1 ? here.U[0] * s : 0), 0, here.dir(0, g * s)[1] - (i === 1 ? here.U[1] * s : 0)]); }
  }
  house(k, 32.4, 38, 5, y + 5, y + 6.2, haze, 1.2);
  const [x, z] = at(35.4, MID);
  if (k.lod < 2) k.cyl(x, z, 1.5, 1.5, y + 6.2, y + 7.2, haze, { seg: 14 }); k.box(x, z, 3.2, 3.4, y + 7.2, y + 9.4, haze, { rot: here.rot });
  if (k.lod < 2) { beam(k, P(34.6, MID - 2.6, y + 8.4), P(34.6, MID + 2.6, y + 8.4), .45, shade); const c = at(33.6, MID); k.cyl(...c, .95, .95, y + 9.4, y + 10.7, shade, { seg: 10 }); }
}
function mast(k) {
  const d = sheer(42) + 5, top = 31, foot = P(42.2, MID, d), head = P(42.8, MID, top - 4);
  beam(k, foot, head, .42, haze); beam(k, head, P(42.9, MID, top + 2.6), .18, shade);
  for (const g of [-1, 1]) beam(k, P(46, MID + g * 2.1, sheer(46) + 2.4), P(42.7, MID + g * .1, top - 9), .3, haze);
  const Y = top - 5.6, R = (a, v, y) => P(42.2 + a, MID + v, y);
  beam(k, R(0, -4.6, Y - 1.5), R(0, 4.6, Y - 1.5), .16, shade);
  k.box(...at(42.4, MID), 2.2, 2.2, Y - .9, Y - .75, shade, { rot: here.rot, bottom: true });
  const n = k.lod === 2 ? 1 : k.lod ? 5 : 9, m = k.lod === 2 ? 1 : k.lod ? 3 : 5;
  if (k.lod === 2) here.box(k, 41, 41.3, MID - 2.6, MID + 2.6, Y, Y + 2.3, shade); else {
    for (let i = 0; i <= n; i++) beam(k, R(-1.2, -2.8 + 5.6 * i / n, Y), R(-1.5, -2.8 + 5.6 * i / n, Y + 2.4), .07, shade);
    for (let i = 0; i <= m; i++) beam(k, R(-1.2 - .3 * i / m, -2.8, Y + 2.4 * i / m), R(-1.2 - .3 * i / m, 2.8, Y + 2.4 * i / m), .07, shade);
    beam(k, R(0, 0, Y + .8), R(-1.3, 0, Y + 1.1), .22, shade);
    beam(k, R(.6, -1.5, top - 1.2), R(.6, 1.5, top - 1.2), .4, shade); beam(k, R(.5, -2.2, top + .5), R(.5, 2.2, top + .5), .1, shade);
    [['#d8343a', 0], ['#2c4e9b', 1.1], ['#eceae2', 2.2], ['#d8343a', 3.3], ['#e4b73a', 4.4]].forEach(([c, i]) => { const a = R(0, 3.4 - i * .12, Y - 2 - i), b = R(1.5, 3.4 - i * .12, Y - 2.15 - i); for (const s of [1, -1]) k.poly([a, b, [b[0], b[1] - .85, b[2]], [a[0], a[1] - .85, a[2]]], c, 0, [here.V[0] * s, 0, here.V[1] * s]); });
  }
  if (!k.lod) for (let j = 0; j < 9; j++) { const y = d + 1 + j * 1.9; beam(k, R(.1, -.35, y), R(.1, .35, y), .06, light); }
}
function amidships(k) {
  const y = q => sheer(q);
  house(k, 47, 74, 6.4, y(74) - .1, y(47) + 2.2); const top = y(47) + 2.2;
  stack(k, 46.4, y(44) + .6, 10.6); stack(k, 60.6, top - .6, 9.4);
  for (const g of [-1, 1]) { here.box(k, 51.5, 58, MID + g * 4.4 - 1.5, MID + g * 4.4 + 1.5, y(52), top + .15, haze); if (k.lod < 2) twin(k, 54.6, MID + g * 4.3, top + .15, g > 0 ? -1 : 1); }
  if (k.lod < 2) {
    const [x, z] = at(51, MID); k.cyl(x, z, .9, .8, top, top + 2.4, haze, { seg: 10 }); k.box(...at(51, MID), 1.6, 1.6, top + 2.4, top + 3.3, shade, { rot: here.rot });
    const c = at(62.6, MID - 1.9), e = at(61, MID + 2.1); k.cyl(...c, .16, .16, top + 6, top + 11.6, shade, { seg: 6 }); k.cyl(...c, .62, .62, top + 11.6, top + 13.2, light, { seg: 10 }); beam(k, P(62.4, MID - 4.4, top + 10.4), P(62.4, MID + 4.4, top + 10.4), .16, black); k.cyl(...e, .5, .5, top + 10.4, top + 11.6, light, { seg: 10 });
    for (const g of [-1, 1]) { const p = at(49, MID + g * 4.2); k.cyl(...p, .1, .1, y(49), y(49) + 3.6, light, { seg: 5 }); }
    k.dome(...at(48.4, MID - 4.4), 3.4, y(48) + 2.2, -1.1, light, { rz: 1.05, rot: here.rot, seg: 14, rings: 4 }); k.box(...at(48.4, MID - 4.4), 6.2, 1.8, y(48) + 2.2, y(48) + 2.35, '#4d5356', { rot: here.rot, bottom: true });
  }
  const [x, z] = at(67.4, MID); if (k.lod < 2) k.cyl(x, z, 1.9, 1.9, top, top + .6, shade, { seg: 14 });
  for (let i = 0; i < (k.lod === 2 ? 1 : 5); i++) { const v = MID + (k.lod === 2 ? 0 : (i - 2) * .66); beam(k, P(63.2, v, top + 1.1), P(71.4, v, top + 1.1), k.lod === 2 ? 2 : .58, i % 2 ? haze : light, { ends: true }); }
  if (k.lod < 2) k.box(x, z, 1.8, 3.6, top + .6, top + 1.75, haze, { rot: here.rot });
}
function aft(k) {
  const d = sheer(92), y = d + 2.5;
  house(k, 74.6, 93.4, 6.2, d - .1, y); gun(k, 78.6, y, -1, .08); gun(k, 90, y, 1, .1); gun(k, 97.8, d, 1, .06);
  if (k.lod === 2) return;
  const [x, z] = at(84.2, MID); k.cyl(x, z, 1.5, 1.4, y, y + 2, haze, { seg: 14 }); twin(k, 84.2, MID, y + 2, 1, .5);
  for (const g of [-1, 1]) for (const [u, w] of [[76.4, 1], [81.6, .9], [88.4, 1]]) { const f = g > 0 ? side([u, MID + 3.1], [u + w, MID + 3.1]) : side([u + w, MID - 3.1], [u, MID - 3.1]); pane(k, f, 0, w, d + .15, d + 2.05, shade, { d: .05 }); if (!k.lod) { k.poly(circle(0, 0, .42, 10).map(([s, t]) => { const p = f.at(-1.2 + s, .12); return [p[0], d + 1.4 + t, p[1]]; }), '#c8402f', 0, [f.n[0], 0, f.n[1]]); k.poly(circle(0, 0, .23, 8).map(([s, t]) => { const p = f.at(-1.2 + s, .15); return [p[0], d + 1.4 + t, p[1]]; }), haze, 0, [f.n[0], 0, f.n[1]]); } }
  const pole = at(112.6, MID); k.cyl(...pole, .07, .05, d, d + 6.4, light, { seg: 6 }); flag(k, side([112.6, MID], [113.6, MID]), 0, .1, d + 6.3, 1.5, 2.6);
  for (const g of [-1, 1]) here.box(k, 106.5, 111, MID + g * 2.8 - .45, MID + g * 2.8 + .45, d, d + 1.1, shade);
}
function fittings(k) {
  if (k.lod === 2) return;
  number(k, 7.2, 1.5, 1.75, 2.9, .5); number(k, 103.4, .75, .7, 1.15, .2);
  const jack = P(1.4, MID, sheer(1.4)); beam(k, jack, [jack[0], jack[1] + 5.2, jack[2]], .12, light);
  for (const g of [-1, 1]) { const a = skin(4.8, .78, g, .16), b = skin(5.6, .5, g, .16); beam(k, a, b, .34, '#6d767b'); beam(k, skin(4.8, .5, g, .2), skin(6.5, .52, g, .2), .34, '#6d767b'); }
  here.box(k, 8, 9.4, MID - .7, MID + .7, sheer(9), sheer(9) + .9, shade); k.cyl(...at(12, MID), .55, .45, sheer(12), sheer(12) + .9, shade, { seg: 10 });
  if (k.lod) return;
  for (const g of [-1, 1]) {
    const fore = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35, 38, 41], back = [59.5, 63, 66.5, 70, 73.5, 77, 80.5, 84, 87.5, 91, 94.5, 98, 101.5, 105, 108.5, 111.5, 113.4];
    for (const l of [fore, back]) rail(k, l.map(u => P(u, MID + g * (half(u) - .15), sheer(u))));
  }
  rail(k, [[24, 3.3], [27.5, 3.4], [30, 3.4]].map(([u, v]) => P(u, MID + v, sheer(33) + 2.6))); rail(k, [[24, -3.3], [27.5, -3.4], [30, -3.4]].map(([u, v]) => P(u, MID + v, sheer(33) + 2.6)));
  for (const g of [-1, 1]) rail(k, [76, 79, 82, 85, 88, 91, 93].map(u => P(u, MID + g * 3, sheer(92) + 2.5)));
}
function gangway(k) {
  if (k.lod === 2) return;
  const y = sheer(72), a = 5.4, b = 12;
  for (const u of [71.4, 73]) { beam(k, P(u, a, y + .15), P(u, b, 1.75), .16, light); beam(k, P(u, a, y + 1.2), P(u, b, 2.85), .08, light); if (!k.lod) for (let i = 0; i <= 5; i++) { const t = i / 5; beam(k, P(u, mix(a, b, t), mix(y + .15, 1.75, t)), P(u, mix(a, b, t), mix(y + 1.2, 2.85, t)), .06, light); } }
  k.poly([P(71.4, a, y + .2), P(73, a, y + .2), P(73, b, 1.8), P(71.4, b, 1.8)], '#6b7074', 0, [0, 1, 0]); k.poly([P(71.4, a, y + .1), P(73, a, y + .1), P(73, b, 1.7), P(71.4, b, 1.7)], '#4b4f52', 0, [0, -1, 0]);
  here.box(k, 71, 74.4, b, 14.4, 1.6, 1.8, '#77736c', { bottom: true }); for (const u of [71.1, 74.2]) for (const v of [b + .1, 14.2]) here.box(k, u, u + .15, v, v + .15, 0, 1.6, '#4a4c4c');
  for (let i = 0; i < 6; i++) here.box(k, 74.4 + i * .36, 74.8 + i * .36, b + .3, 14.1, 1.3 - i * .27, 1.55 - i * .27, light, { bottom: true });
  const f = side([70.9, 14.45], [74.5, 14.45]); face(k, f, 1.8, 2.55, .06, 3.6, 1.35, letters('Welcome Aboard', '#ffffff', { back: '#1f5f9d', font: '700 # Arial, sans-serif', size: .4 }), { px: 256, glow: .1 }); pane(k, f, 0, 3.6, 1.87, 3.23, '#23425f', { d: .03 });
  for (const [u, v] of [[4, 9], [30, 9.4], [62, 9.4], [96, 9.4]]) { k.cyl(...at(u, v), .22, .3, 0, .75, '#2c2c2a', { seg: 8 }); const s = u < 10 ? 3 : u + 6; beam(k, P(u, v, .6), P(s, MID + half(s), sheer(s)), .07, '#c5bfae'); }
}
function crane(k) {
  const mid = k.lod < 2, top = 9.2, legs = [[-4.6, 9.4], [5.4, 9.4], [5.4, 18.8], [-4.6, 18.8]], c = [.4, 14.1];
  for (const [u, v] of legs) {
    const t = P(mix(c[0], u, .66), mix(c[1], v, .7), top); beam(k, P(u, v, .5), t, mid ? .55 : 1, rust);
    if (mid) { here.box(k, u - 1.3, u + 1.3, v - .4, v + .4, .05, .85, '#8a6a50'); if (!k.lod) for (const d of [-1, 1]) { beam(k, P(u, v, .7), P(mix(c[0], u, .66) - d * (u > 0 ? 1 : -1) * .9, mix(c[1], v, .7), top), .2, rust); } }
  }
  if (mid) for (let i = 0; i < 4; i++) { const [a, b] = [legs[i], legs[(i + 1) % 4]], m = (q, f) => [mix(c[0], q[0], f), mix(c[1], q[1], f)]; beam(k, P(...m(a, .83), 4.8), P(...m(b, .83), 4.8), .32, rust); if (!k.lod) { beam(k, P(...m(a, .83), 4.8), P(...m(b, .68), top), .16, rust); beam(k, P(...m(b, .83), 4.8), P(...m(a, .68), top), .16, rust); } }
  here.box(k, -3.3, 4.1, 10.6, 17.5, top, top + 1.2, '#5f5d53', { bottom: true });
  k.cyl(...at(...c), 2.3, 2.3, top + 1.2, top + 1.8, '#4a4843', { seg: 14 });
  const y = top + 1.8, dir = [.8, .6], T = (s, t, h) => P(c[0] + dir[0] * s - dir[1] * t, c[1] + dir[1] * s + dir[0] * t, h), R = (s0, s1, t0, t1) => [[s0, t0], [s1, t0], [s1, t1], [s0, t1]].map(([s, t]) => { const p = T(s, t, 0); return [p[0], p[2]]; });
  k.prism(R(-5.6, 2.4, -2.3, 2.3), y, y + 3.6, '#87826e', '#6b675a'); k.prism(R(2.4, 4, .5, 2.3), y - .3, y + 2.7, '#a39c84', '#6b675a');
  if (mid) { const w = R(-5.6, 2.4, -2.3, 2.3); for (const i of [0, 1, 2, 3]) { const f0 = front(w[i], w[(i + 1) % 4]), m = T(-1.6, 0, 0), f = f0.n[0] * (f0.at(f0.L / 2)[0] - m[0]) + f0.n[1] * (f0.at(f0.L / 2)[1] - m[2]) > 0 ? f0 : front(w[(i + 1) % 4], w[i]); for (let s = 1; s < f.L - .9; s += 1.7) pane(k, f, s, s + 1, y + 1.5, y + 2.6, i % 2 ? '#38352f' : '#6e4f38', { d: .04 }); } }
  const foot = 2.2, len = 33, ang = 1.16, B = (l, a, b) => { const w = 1.25 * (l < 4 ? .5 + l / 8 : l > 25 ? 1 - (l - 25) / 11 : 1); return T(foot + Math.cos(ang) * l - Math.sin(ang) * b * w, a * w, y + .8 + Math.sin(ang) * l + Math.cos(ang) * b * w); };
  if (k.lod === 2) beam(k, B(0, 0, 0), B(len, 0, 0), 1, cream); else {
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const [l0, l1] of [[0, 4], [4, 25], [25, len]]) beam(k, B(l0, a, b), B(l1, a, b), .2, cream);
    const n = k.lod ? 8 : 16; for (let i = 0; i < n; i++) { const l0 = len * i / n, l1 = len * (i + 1) / n, s = i % 2 ? 1 : -1; for (const b of [-1, 1]) { beam(k, B(l0, -s, b), B(l1, s, b), .1, cream); if (!k.lod) beam(k, B(l0, b, -s), B(l1, b, s), .1, cream); } }
  }
  const A = T(-3.6, 0, y + 10.4); for (const t of [-1.6, 1.6]) { beam(k, T(-.6, t, y + 3.6), A, .3, rust); beam(k, T(-5.2, t, y + 3.6), A, .24, rust); }
  if (!mid) return;
  for (const t of [-.5, .5]) { beam(k, [A[0], A[1], A[2]], B(len - 1, t, 1), .07, '#3a3936'); beam(k, A, T(-5.2, t * 3, y + 3.6), .07, '#3a3936'); }
  const tip = B(len, 0, 0); beam(k, tip, [tip[0], tip[1] - 9, tip[2]], .07, '#3a3936'); k.box(tip[0], tip[2], .5, .5, tip[1] - 10.2, tip[1] - 9, '#3f3d38', { bottom: true });
}
function harbour(k) {
  const r = HARBOR, wall = '#dfe3e4', lit = { wall, finish: SURF.PAINT, glass: '#4d6470', refl: .4, bay: 2.9, floor: 3.4, win: [.42, .5], recess: .15, bars: [0, 1] };
  k.prism([r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11], r[12]], 0, 6.9, lit, { floor: '#5b6166', wall, height: .6, coping: '#c3c9cb' });
  const c = at(53.4, 47.3), oct = circle(...c, 4, 8, 4, here.rot + .39);
  k.prism(oct, 6.9, 10.4, { ...lit, bay: 1.5, floor: 3.5, win: [.86, .46], glass: '#355366', bars: [0, 0] }, '#5b6166');
  if (k.lod === 2) return;
  k.sweep(r, 3.5, PROFILE.band, '#c3c9cb'); k.prism(circle(...c, 4.5, 8, 4.5, here.rot + .39), 10.4, 10.7, wall, '#5b6166'); k.cyl(...c, .08, .05, 10.7, 16, '#c9cdce', { seg: 6 });
  const f = front(r[1], r[2]), g = front(r[2], r[3]), out = [f, g].map(q => { const m = q.at(q.L / 2, 1), i = at(45, 52); return Math.hypot(m[0] - i[0], m[1] - i[1]) > Math.hypot(q.at(q.L / 2, -1)[0] - i[0], q.at(q.L / 2, -1)[1] - i[1]) ? q : front(q.b, q.a); });
  pane(k, out[0], 4.4, 6.6, 0, 2.6, '#3b4a54', { d: .06 }); pane(k, out[1], 6, 8.4, 0, 2.7, '#3b4a54', { d: .06 }); slab(k, out[1], 5.6, 8.8, .02, 1.3, 2.8, 2.95, wall, { bottom: true });
}
function galley(k) {
  const brick = '#96503d', o = plan(GALLEY[1], [(GALLEY[0][0] - GALLEY[1][0]) / 22.97, (GALLEY[0][1] - GALLEY[1][1]) / 22.97], [(GALLEY[2][0] - GALLEY[1][0]) / 10.92, (GALLEY[2][1] - GALLEY[1][1]) / 10.92]), L = 22.97, W = 10.92;
  gabled(k, o, 0, L, 0, W, 0, 6.6, 10.6, 'u', { over: .35, roof: '#6a6764', wall: brick, trim: '#7d4535', finish: SURF.BRICK });
  if (k.lod === 2) return;
  const S = [[[0, 0], [L, 0]], [[L, 0], [L, W]], [[L, W], [0, W]], [[0, W], [0, 0]]].map(([a, b]) => { const f = o.side(a, b), m = f.at(f.L / 2, 1), i = o.at(L / 2, W / 2), n = f.at(f.L / 2, -1); return Math.hypot(m[0] - i[0], m[1] - i[1]) > Math.hypot(n[0] - i[0], n[1] - i[1]) ? f : o.side(b, a); });
  S.forEach((f, j) => { const n = f.L > 15 ? 7 : 3; for (let i = 0; i < n; i++) { const s = f.L * (i + .5) / n, door = i === (n >> 1); for (const y of [.95, 4.15]) if (y < 2 && door) { pane(k, f, s - 1, s + 1, 0, 2.6, '#c6c9c7', { d: .08 }); slab(k, f, s - 1.2, s + 1.2, .02, .12, 2.6, 2.95, '#cfc6b4'); } else sash(k, f, s, y, 1.05, 1.75, { trim: '#cfc6b4', frame: '#efece4', cols: 2, rows: 3, sill: '#cfc6b4' }); } if (j < 2) face(k, f, f.L / 2, 3.45, .12, 5.4, .62, letters('SHIPYARD GALLEY', '#e3d3a2', { back: '#1b1d1f', font: '700 # Georgia, serif', size: .6 }), { px: 256, glow: .1 }); });
  k.sweep([[0, 0], [L, 0], [L, W], [0, W]].map(q => o.at(...q)), 6.35, PROFILE.band, '#a55e49', { finish: SURF.BRICK });
  for (const v of [2.6, W - 2.6]) for (const u of [6, 17]) o.box(k, u - 1.1, u + 1.1, Math.min(v, v < 5 ? v + 2 : v - 2), Math.max(v, v < 5 ? v + 2 : v - 2), 7.6, 9.7, '#cdd1d0');
  const f = S[1], y = 3.55; slab(k, f, .6, 3.2, .05, 1.3, y - .12, y, light, { bottom: true });
  for (let i = 0; i < 11; i++) slab(k, f, 3.2 + i * .3, 3.52 + i * .3, .15, 1.15, y - .3 - i * .32, y - .2 - i * .32, light, { bottom: true });
  for (const d of [.1, 1.25]) { const q = (s, h) => { const [x, z] = f.at(s, d); return [x, h, z]; }; beam(k, q(3.2, y + 1), q(6.5, .95), .07, light); beam(k, q(.6, y + 1), q(3.2, y + 1), .07, light); beam(k, q(3.2, 0), q(3.2, y + 1), .09, light); beam(k, q(.6, 0), q(.6, y + 1), .09, light); }
}
export const cassinYoung = [
  { name: 'USS Cassin Young', home: HOME, anchor: at(45, 0), outline: [SHIP], height: 33.6, wide: true, ghost: true, error: [.12, .7, 3], build(k) { hull(k); bridge(k); mast(k); gun(k, 17.4, sheer(17.4), -1, .1); gun(k, 25.6, sheer(33) + 2.6, -1, .1); amidships(k); aft(k); fittings(k); gangway(k); } },
  { name: 'Navy Yard Pier 1', home: HOME, anchor: at(0, 20), outline: [HARBOR, GALLEY], height: 42.3, wide: true, ghost: true, error: [.12, .7, 3], build(k) { crane(k); harbour(k); galley(k); }, walls: [[-4.6, 9.4], [5.4, 9.4], [5.4, 18.8], [-4.6, 18.8]].map(([u, v]) => [at(u - 1.3, v - .6), at(u + 1.3, v - .6), at(u + 1.3, v + .6), at(u - 1.3, v + .6), at(u - 1.3, v - .6)]) }
];
