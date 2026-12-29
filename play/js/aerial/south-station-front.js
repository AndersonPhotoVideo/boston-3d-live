import { SURF, PROFILE, tidy, disc } from './kit.js';
import { front, xyz, slab, pane, face, letters, glass, awning } from './shop-parts.js';
import { archway } from './arch-parts.js';

const HEAD = [[268.2, -286.6], [287.5, -278.9], [307.4, -328.2], [331.5, -335.9], [372.6, -305.5], [386.0, -324.4], [382.2, -327.0], [381.8, -326.6], [354.8, -345.6], [355.2, -346.1], [343.2, -354.8], [342.8, -354.1], [340.5, -355.9], [334.9, -358.7], [331.7, -359.9], [328.7, -360.4], [328.9, -361.3], [325.9, -361.9], [325.8, -360.9], [323.0, -361.3], [318.3, -361.2], [314.8, -360.8], [307.1, -359.1], [300.3, -355.9], [297.2, -354.2], [295.5, -352.9], [294.8, -353.8], [292.0, -351.4], [292.4, -351.0], [291.6, -350.4], [291.8, -350.0], [287.4, -344.4], [286.3, -342.5], [284.8, -338.8], [284.1, -339.0], [278.6, -324.4], [279.0, -324.2], [278.2, -322.4], [278.6, -322.2], [268.1, -294.4], [267.7, -294.6], [267.3, -293.7], [266.8, -293.8], [266.3, -292.0], [266.0, -290.1], [266.5, -287.9]];
const C = [319.9, -322.2], R = 39.5, MID = -105.2 * Math.PI / 180;
const at = (s, d = 0) => { const a = MID - s / R; return [C[0] + Math.cos(a) * (R + d), C[1] + Math.sin(a) * (R + d)]; };
const BREAKS = [-34.4, -31, -23.9, -19.6, -16.2, -5.4, 5.4, 16.2, 19.6, 23.9, 31, 34.4], PIERS = [[-34.4, -31], [-19.6, -16.2], [16.2, 19.6], [31, 34.4]];
const whole = tidy(HEAD), arc = BREAKS.map(s => at(s)), ring = [...whole.slice(0, 11), ...arc, ...whole.slice(34)], coarse = [0, 1, 2, 3, 4, 5, 8, 10].map(i => whole[i]).concat(arc, [34, 38, 41, 44].map(i => whole[i]));
const outline = k => k.lod ? coarse : ring, bent = (p, q) => arc.includes(p) && arc.includes(q), streets = [7, 8, 9, 34, 38].map(i => whole[i]);
const stone = '#98806f', trim = '#aa9484', shade = '#756154', buff = '#9a7a57', red = '#b9252b', frame = '#4d5a55', dark = '#27323a', brass = '#a9823f';
const BASE = 11, COLS = 23.4, CORN = 26, PARA = 28;
const [M, E, W] = [at(0), at(-1), at(1)], U = [0, 1].map(i => (W[i] - E[i]) / Math.hypot(W[0] - E[0], W[1] - E[1]));
const T = front(M.map((v, i) => v - U[i] * 8), M.map((v, i) => v + U[i] * 8)), X = x => 8 + x;
const LIGHTS = [[], [[-28.1, 1.5, 1], [-25.3, 1.5, 1]], [[-22.4, 1.4, 1]], [], [[-11.9, 1.9, 2], [-8.3, 1.7, 2]], [[0, 5.4, 3]], [[8.3, 1.7, 2], [11.9, 1.9, 2]], [], [[22.4, 1.4, 1]], [[25.3, 1.5, 1], [28.1, 1.5, 1]], []];
const ash = { finish: SURF.ASHLAR }, stoneWall = { wall: stone, blank: true, finish: SURF.ASHLAR }, rustic = { wall: stone, blank: true, finish: SURF.RUSTIC };
const lights = { wall: frame, glass: '#33434a', refl: .4, bay: 1.35, floor: 1.9, win: [.88, .9], recess: .05, bars: [0, 0], metal: .4 };

function windowAt(k, f, s, y, w, h, cols = 2) {
  if (k.lod) return pane(k, f, s - w / 2, s + w / 2, y, y + h, dark, { d: .03 });
  glass(k, f, s - w / 2, s + w / 2, y, y + h, cols, 1, { frame, pane: dark, w: .1, out: .07 });
  slab(k, f, s - w / 2, s + w / 2, 0, .06, y + h * .66, y + h * .66 + .1, frame);
  slab(k, f, s - w / 2 - .15, s + w / 2 + .15, 0, .18, y - .25, y, trim);
}
function column(k, x, z, rot) {
  const o = { rot, finish: SURF.LIMESTONE };
  k.box(x, z, 1.55, 1.55, BASE, BASE + 1.15, trim, o);
  k.cyl(x, z, .64, .54, BASE + 1.15, COLS - .75, trim, { seg: 14, finish: SURF.LIMESTONE, cap: false });
  k.box(x, z, 1.62, 1.3, COLS - .3, COLS, trim, o);
  if (k.lod) return k.box(x, z, 1.5, 1.2, COLS - .75, COLS - .3, trim, o);
  const n = [Math.sin(rot), -Math.cos(rot)], g = n[0] * (x - C[0]) + n[1] * (z - C[1]) > 0 ? 1 : -1, m = n.map(v => v * g), t = [Math.cos(rot), Math.sin(rot)];
  k.box(x, z, 1.35, 1.15, COLS - .7, COLS - .3, trim, o);
  for (const s of [-1, 1]) { const q = [x + t[0] * s * .66 + m[0] * .64, z + t[1] * s * .66 + m[1] * .64]; disc(k, q[0], COLS - .62, q[1], .36, m, trim, { seg: 10 }); disc(k, q[0] + m[0] * .03, COLS - .62, q[1] + m[1] * .03, .14, m, shade, { seg: 8 }); }
}
function ground(k) {
  for (let i = 0; i < 11; i++) {
    const s0 = BREAKS[i], s1 = BREAKS[i + 1], f = front(at(s0), at(s1)), big = i === 5, arch = big || i === 4 || i === 6;
    if (arch) {
      archway(k, f, 0, f.L, 0, BASE, { w: big ? 7 : 6.6, spring: 5.9, rise: big ? 3.5 : 3.3, depth: 1.3, colour: stone, finish: SURF.RUSTIC, seg: 12, fill: lights, soffit: shade, rim: { w: .8, out: .16, colour: trim } });
      if (k.lod === 2) continue;
      const m = f.L / 2, h = 3.1;
      slab(k, f, m - h, m + h, -1.28, -1.02, 3.1, 3.4, brass); slab(k, f, m - h, m + h, -1.28, -.96, 4.55, 5.45, '#2b302f', { bottom: true });
      if (!k.lod) for (let j = 0; j < 6; j++) { const a = m - h + j * h / 3 + .08, b = a + h / 3 - .16; slab(k, f, a, b, -1.28, -1.12, 0, 3.05, brass); pane(k, f, a + .14, b - .14, .75, 2.85, '#1d2529', { d: -1.09 }); }
      if (big) face(k, f, m, 4.62, -.92, 5.8, .76, letters('SOUTH STATION', '#d9b45d', { font: '700 # Georgia, serif', stretch: 2 }));
      if (!k.lod) slab(k, f, m - .45, m + .45, 0, .42, 9, 10.4, trim, { bottom: true });
      continue;
    }
    k.wall(at(s0), at(s1), 0, BASE, rustic);
    const n = PIERS.some(p => p[0] === s0) ? 0 : f.L > 6 ? 2 : 1;
    if (k.lod < 2) for (let j = 0; j < n; j++) for (const y of [1.5, 6.1]) { const c = f.L * (j + .5) / n; windowAt(k, f, c, y, 1.7, 2.3); if (y < 2) awning(k, f, c - 1, c + 1, 3.4, 4.3, .9, red); }
  }
}
function colonnade(k) {
  for (let i = 0; i < 11; i++) {
    const s0 = BREAKS[i], s1 = BREAKS[i + 1], solid = i === 0 || i === 10, a = solid ? at(s0) : at(s0, -2.1), b = solid ? at(s1) : at(s1, -2.1), f = front(a, b);
    k.wall(a, b, BASE, COLS, stoneWall);
    if (solid) continue;
    for (const [s, w, n] of LIGHTS[i]) { const q = at(s, -2.1), c = (q[0] - f.a[0]) * f.u[0] + (q[1] - f.a[1]) * f.u[1]; if (k.lod === 2) { pane(k, f, c - w / 2, c + w / 2, BASE + 1, COLS - .8, dark, { d: .06 }); continue; } for (let j = 0; j < 3; j++) windowAt(k, f, c, BASE + 1.1 + j * 4.05, w, 2.85, n); }
  }
  const flat = (y, up) => { for (let i = 1; i < 10; i++) { const P = (s, d) => { const q = at(s, d); return [q[0], y, q[1]]; }; k.poly([P(BREAKS[i], 0), P(BREAKS[i + 1], 0), P(BREAKS[i + 1], -2.1), P(BREAKS[i], -2.1)], shade, SURF.GRANITE, [0, up, 0]); } };
  if (k.lod < 2) { flat(BASE, 1); flat(COLS, -1); }
  for (const g of [-1, 1]) {
    if (k.lod === 2) { for (const s of [4.2, 6.4, 10.1, 13.6, 21.1, 23.9, 26.7, 29.5]) { const f = front(at(g * s - .6), at(g * s + .6)); pane(k, f, 0, f.L, BASE, COLS, trim, { d: s < 7 ? .15 : -.3 }); } continue; }
    for (const s of [10.1, 13.6, 21.1, 23.9, 26.7, 29.5]) { const [x, z] = at(g * s, -.95), t = MID - g * s / R + Math.PI / 2; column(k, x, z, t); }
    for (const x of [4.2, 6.4]) { const q = T.at(X(g * x), -.45); column(k, ...q, T.rot); }
    for (const [a, b] of [[7.2, 16.2], [19.6, 31]]) {
      const n = k.lod ? 2 : 4, line = Array.from({ length: n + 1 }, (_, i) => at(g < 0 ? -b + (b - a) * i / n : a + (b - a) * i / n, -.95));
      k.sweep(line, BASE + .85, [[-.13, -.85], [.13, -.85], [.13, 0], [-.13, 0]], stone, { closed: false }); k.sweep(line, BASE + .95, [[-.25, -.1], [.25, -.1], [.25, .1], [-.25, .1]], trim, { closed: false });
    }
  }
  if (k.lod < 2) { slab(k, T, X(-3.4), X(3.4), -.6, -.34, BASE, BASE + 1, stone); slab(k, T, X(-3.4), X(3.4), -.72, -.22, BASE + 1, BASE + 1.18, trim, { bottom: true }); }
  slab(k, T, X(-7.5), X(7.5), -2, .62, BASE - .8, BASE + .02, trim, { finish: SURF.LIMESTONE, bottom: true });
  for (const [a, b] of PIERS) { const f = front(at(a, .35), at(b, .35)); slab(k, f, 0, f.L, -2.6, 0, 0, PARA + .9, stone, ash); if (k.lod < 2) { slab(k, f, -.25, f.L + .25, -2.8, .3, PARA + .9, PARA + 1.3, trim, { bottom: true }); slab(k, f, -.15, f.L + .15, 0, .16, BASE - .35, BASE + .15, trim, { bottom: true }); } }
}
function straights(k) {
  outline(k).forEach((p, i, all) => {
    const q = all[(i + 1) % all.length], f = front(p, q), long = f.L > 12;
    if (bent(p, q)) return;
    const upper = { wall: long ? buff : stone, finish: long ? SURF.BRICK : SURF.ASHLAR, glass: '#33434a', refl: .35, bay: 4.95, floor: (COLS - BASE) / 3, win: [.58, .68], recess: .3, bars: [1, 1] };
    k.wall(p, q, BASE, COLS, long ? upper : stoneWall);
    k.wall(p, q, COLS, CORN, stoneWall);
    if (streets.includes(p) && f.L > 25 && k.lod < 2) {
      const n = Math.round(f.L / 4.95), w = f.L / n;
      for (let j = 0; j < n; j++) { archway(k, f, j * w, (j + 1) * w, 0, BASE, { w: 3, sill: 1.5, spring: 6.1, rise: 1.5, depth: .7, colour: stone, finish: SURF.RUSTIC, seg: 8, fill: { ...lights, bay: 1.5, floor: 2 }, soffit: shade }); if (k.lod < 2) awning(k, f, (j + .5) * w - 1.6, (j + .5) * w + 1.6, 4, 5, 1, red); }
    } else k.wall(p, q, 0, BASE, long ? { ...upper, wall: stone, finish: SURF.RUSTIC, floor: BASE / 2, win: [.4, .46] } : rustic);
    if (long && k.lod < 2) for (const s of [0, f.L - 1.5]) slab(k, f, s, s + 1.5, 0, .22, BASE, CORN - .7, stone, ash);
  });
}
function crown(k) {
  const line = outline(k), walls = top => { for (let i = 0; i < 11; i++) k.wall(arc[i], arc[i + 1], COLS, top, stoneWall); };
  if (k.lod === 2) { walls(PARA); k.cap(line, CORN, '#8b8880'); }
  else {
    walls(CORN);
    k.roof(line, CORN, { floor: '#8b8880', wall: stone, height: PARA - CORN, thick: .5, finish: SURF.ASHLAR, coping: trim });
    k.sweep(line, CORN, PROFILE.grand, trim, { finish: SURF.LIMESTONE }); k.sweep(line, BASE, PROFILE.band, trim, { finish: SURF.LIMESTONE }); k.sweep(line, COLS + .5, PROFILE.band, trim, { finish: SURF.LIMESTONE });
    const open = (f, a, b) => { pane(k, f, a, b, CORN + .6, PARA - .25, '#57493f', { d: .03 }); if (!k.lod) for (let s = a + .3; s < b; s += .55) slab(k, f, s - .13, s + .13, 0, .2, CORN + .6, PARA - .25, trim); };
    for (const [a, b] of [[-31, -23.9], [-23.9, -19.6], [19.6, 23.9], [23.9, 31]]) { const f = front(at(a), at(b)); open(f, .4, f.L - .4); }
    line.forEach((p, i) => { if (!streets.includes(p)) return; const f = front(p, line[(i + 1) % line.length]); if (f.L > 12) for (let s = 3; s + 5 < f.L; s += 9) open(f, s, s + 5); });
  }
  slab(k, T, X(-7.6), X(7.6), -2, .7, COLS - .02, CORN - .5, stone, { finish: SURF.ASHLAR, bottom: true });
  slab(k, T, X(-8.1), X(8.1), -2, 1.25, CORN - .5, CORN, trim, { finish: SURF.LIMESTONE, bottom: true });
  const P = (x, y, d) => xyz(T, X(x), d, y), n3 = (x, y, d) => [T.u[0] * x + T.n[0] * d, y, T.u[1] * x + T.n[1] * d], out = n3(0, 0, 1), apex = CORN + 2.6;
  k.poly([P(-7.8, CORN, .75), P(7.8, CORN, .75), P(0, apex, .75)], stone, SURF.ASHLAR, out);
  for (const g of [-1, 1]) {
    const a = [g * 8.2, CORN], b = [0, apex + .15], lean = n3(g * 2.7, 8.2, 0);
    k.poly([P(...a, 1.25), P(...b, 1.25), P(b[0], b[1] + .45, 1.25), P(a[0], a[1] + .45, 1.25)], trim, SURF.LIMESTONE, out);
    k.poly([P(a[0], a[1] + .45, 1.25), P(b[0], b[1] + .45, 1.25), P(b[0], b[1] + .45, -2), P(a[0], a[1] + .45, -2)], trim, SURF.LIMESTONE, lean);
    if (k.lod < 2) k.poly([P(...a, 1.25), P(...b, 1.25), P(...b, .75), P(...a, .75)], shade, 0, lean.map(v => -v));
  }
}
function clock(k) {
  const near = !k.lod, P = (x, y, d) => xyz(T, X(x), d, y), n3 = (x, y, d) => [T.u[0] * x + T.n[0] * d, y, T.u[1] * x + T.n[1] * d], F = -.35, B = -4, Y = 31.5;
  const half = k.lod === 2 ? [[6.2, CORN], [6.2, 30.4], [4.3, 32.6], [2.4, 35.1], [0, 35.8]] : [[6.2, CORN], [6.2, 30.4], [5.9, 31.2], [5.1, 31.7], [4.3, 32.5], [3.7, 33.7], [2.8, 34.8], [1.5, 35.5], [0, 35.8]], line = [...half, ...half.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  for (const [d, g] of [[F, 1], [B, -1]]) k.poly([P(0, CORN, d), ...line.map(q => P(...q, d))], stone, SURF.ASHLAR, n3(0, 0, g));
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], m = [b[1] - a[1], a[0] - b[0]];
    k.poly([P(...a, F), P(...b, F), P(...b, B), P(...a, B)], trim, SURF.LIMESTONE, n3(...m, 0));
    if (k.lod < 2 && a[1] > 30 && b[1] > 30) { const c = v => [v[0] * .9, Y + (v[1] - Y) * .87], [e, f] = [c(a), c(b)]; k.poly([P(...a, F + .3), P(...b, F + .3), P(...f, F + .3), P(...e, F + .3)], trim, SURF.LIMESTONE, n3(0, 0, 1)); k.poly([P(...a, F), P(...b, F), P(...b, F + .3), P(...a, F + .3)], trim, SURF.LIMESTONE, n3(...m, 0)); k.poly([P(...e, F), P(...f, F), P(...f, F + .3), P(...e, F + .3)], shade, SURF.LIMESTONE, n3(-m[0], -m[1], 0)); }
  }
  const D = (x, y, r, d, colour, seg) => { const [a, , c] = P(x, y, d); disc(k, a, y, c, r, T.n, colour, { seg }); };
  D(0, Y, 2.5, F + .06, trim, 28); D(0, Y, 2.12, F + .12, '#2c2a27', 28); D(0, Y, 1.8, F + .18, '#e6dfca', 28);
  if (k.lod === 2) return;
  for (const g of [-1, 1]) { slab(k, T, X(g * 6.45 - .1 * g - .45), X(g * 6.45 - .1 * g + .45), B, F + .5, 29.9, 30.5, trim, { bottom: true }); D(g * 4.75, 30.4, .85, F + .1, trim, 16); D(g * 4.75, 30.4, .42, F + .16, shade, 12); if (near) slab(k, T, X(g * 3.6 - .5), X(g * 3.6 + .5), F, F + .22, CORN + .5, 29.4, trim); }
  slab(k, T, X(-3.1), X(3.1), F, F + .3, 28.6, 29, trim, { bottom: true });
  const hand = (len, w, a) => { const q = (u, v) => P(Math.sin(a) * v + Math.cos(a) * u, Y + Math.cos(a) * v - Math.sin(a) * u, F + .24); k.poly([q(-w, -.2), q(w, -.2), q(w * .4, len), q(-w * .4, len)], '#25221d', 0, n3(0, 0, 1)); };
  hand(1.05, .1, -.95); hand(1.5, .07, 1.05);
  if (near) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, s = [Math.sin(a), Math.cos(a)], q = (u, v) => P(s[0] * v + s[1] * u, Y + s[1] * v - s[0] * u, F + .22); k.poly([q(-.06, 1.3), q(.06, 1.3), q(.08, 1.68), q(-.08, 1.68)], '#25221d', 0, n3(0, 0, 1)); }
  const grey = '#5f5148', [ex, ez] = T.at(X(0), -1.9);
  k.box(ex, ez, 2, 1.5, 35.3, 36.4, trim, { rot: T.rot, finish: SURF.LIMESTONE });
  k.dome(ex, ez, .72, 36.4, 2.3, grey, { rz: .62, rot: T.rot, seg: 12, rings: 5 });
  const [hx, hz] = T.at(X(0), -1.6); k.dome(hx, hz, .34, 38.35, .55, grey, { rz: .42, rot: T.rot, seg: 10, rings: 3 }); if (near) { const [bx, bz] = T.at(X(0), -1.1); k.box(bx, bz, .16, .36, 38.4, 38.6, '#6d5d50', { rot: T.rot }); }
  for (const g of [-1, 1]) { const w = [[.3, 38.4], [.95, 38.75], [1.35, 38.1], [1.3, 37], [.85, 36], [.45, 36.5]]; for (const [d, s] of [[-1.7, 1], [-2.1, -1]]) k.poly(w.map(([x, y]) => P(g * x, y, d)), grey, SURF.LIMESTONE, n3(0, 0, s)); w.slice(0, 5).forEach((a, i) => { const b = w[i + 1]; k.poly([P(g * a[0], a[1], -1.7), P(g * b[0], b[1], -1.7), P(g * b[0], b[1], -2.1), P(g * a[0], a[1], -2.1)], grey, 0, n3(g * (a[1] - b[1]), b[0] - a[0], 0)); }); }
}
export const headhouse = { name: 'South Station', home: 'chinatown', anchor: at(0), height: 39, outline: [HEAD], build(k) { ground(k); colonnade(k); straights(k); crown(k); clock(k); } };
