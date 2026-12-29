import { SURF, beam, circle } from './kit.js';
import { front, pane, slab } from './theatres-parts.js';

const granite = '#a8a397', grey = '#979388', brick = '#8f5341', bronze = '#4a4136', gold = '#c79f3e', soil = '#4b3f31', green = '#4d6238', water = '#51666c';
const COLUMN = [-525.6, 90], OVAL = [-532.4, 62.4], FOUNT = [-520.6, 116.6];
const el = ([x, z], a, rx, rz) => [x + Math.cos(a) * rx, z + Math.sin(a) * rz];

function ring(k, c, r0, r1, y, colour, { n = 32, a0 = 0, a1 = Math.PI * 2, finish = 0, drop = .3 } = {}) {
  if (k.lod === 2) { if (r0 && r1[0] - r0[0] < .8) return; n = 28; drop = 0; }
  const m = Math.max(6, Math.round(n / (1 + k.lod)));
  for (let i = 0; i < m; i++) {
    const a = a0 + (a1 - a0) * i / m, b = a0 + (a1 - a0) * (i + 1) / m, P = (t, r, h) => { const p = el(c, t, ...r); return [p[0], h, p[1]]; };
    k.poly(r0 ? [P(a, r0, y), P(a, r1, y), P(b, r1, y), P(b, r0, y)] : [[c[0], y, c[1]], P(a, r1, y), P(b, r1, y)], colour, finish, [0, 1, 0]);
    if (!drop) continue;
    const t = (a + b) / 2;
    k.poly([P(a, r1, y - drop), P(b, r1, y - drop), P(b, r1, y), P(a, r1, y)], colour, 0, [Math.cos(t), 0, Math.sin(t)]);
    if (r0) k.poly([P(a, r0, y - drop), P(b, r0, y - drop), P(b, r0, y), P(a, r0, y)], colour, 0, [-Math.cos(t), 0, -Math.sin(t)]);
  }
}
function balustrade(k, line) {
  for (let i = 0; i + 1 < line.length; i++) {
    const A = line[i], B = line[i + 1], n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 4.4));
    for (let j = 0; j < n; j++) {
      const at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], f = front(at(j / n), at((j + 1) / n)), e = { finish: 0 };
      slab(k, f, 0, f.L, -.22, .22, -1, .24, granite, e);
      slab(k, f, 0, f.L, -.2, .2, .92, 1.08, granite, { bottom: true });
      slab(k, f, -.28, .28, -.28, .28, -1, 1.2, granite);
      if (k.lod) { for (const d of [-.05, .05]) pane(k, d > 0 ? f : front(f.b, f.a), 0, f.L, .24, .92, '#8d897e', { d: .05 }); continue; }
      const m = Math.max(2, Math.round((f.L - .6) / .42));
      for (let q = 0; q < m; q++) { const p = f.at(.3 + (f.L - .6) * (q + .5) / m); k.cyl(p[0], p[1], .1, .06, .24, .92, granite, { seg: 5, cap: false }); }
    }
  }
  const p = line[line.length - 1];
  k.box(...p, .6, .6, -1, 1.2, granite);
}
function eagle(k, x, z, y) {
  const metal = { metal: true };
  k.dome(x, z, .42, y, .55, gold, { seg: 8, rings: 4, metal: true });
  k.cyl(x, z, .42, .3, y + .35, y + 1.25, gold, { seg: 8, metal: true });
  k.dome(x + .12, z, .24, y + 1.2, .34, gold, { seg: 7, rings: 3, metal: true });
  if (k.lod < 2) beam(k, [x + .3, y + 1.36, z], [x + .52, y + 1.28, z], .09, gold, { metal: true, ends: true });
  for (const e of [-1, 1]) for (const s of [1, -1]) {
    k.poly([[x, y + 1.2, z + e * .3], [x - .1, y + 1.75, z + e * .95], [x - .16, y + 1.35, z + e * 1.45], [x - .1, y + .55, z + e * .95], [x, y + .35, z + e * .35]].map(p => [p[0] + s * .03, p[1], p[2]]), gold, 0, [s, 0, 0], true);
  }
  k.box(x - .35, z, .5, .5, y + .02, y + .1, gold, metal);
}
function monument(k) {
  const [x, z] = COLUMN, near = k.lod === 0;
  if (k.lod < 2) for (const [r, y] of [[5.4, .16], [4.5, .33], [3.6, .5]]) ring(k, COLUMN, 0, [r, r], y, r === 4.5 ? grey : granite, { n: 28, drop: .5 });
  k.box(x, z, 3.1, 3.1, -.2, .95, granite);
  k.box(x, z, 2.5, 2.5, .95, 3.35, grey);
  if (k.lod < 2) {
    k.box(x, z, 2.9, 2.9, 3.35, 3.65, granite, { bottom: true });
    for (const [a, b] of [[[-1.25, 1.25], [1.25, 1.25]], [[1.25, 1.25], [1.25, -1.25]], [[1.25, -1.25], [-1.25, -1.25]], [[-1.25, -1.25], [-1.25, 1.25]]]) {
      const f = front([x + a[0], z + a[1]], [x + b[0], z + b[1]]);
      pane(k, f, .35, 2.15, 1.25, 3.05, '#4c4d4e', { d: .05 });
      if (near) for (let i = 0; i < 7; i++) pane(k, f, .55 + (i % 3) * .08, 1.95 - (i * 5 % 4) * .1, 2.78 - i * .21, 2.83 - i * .21, '#a8a49a', { d: .08 });
    }
  }
  k.cyl(x, z, 1.12, 1.02, 3.65, 4.05, granite, { seg: near ? 20 : 10 });
  k.cyl(x, z, .9, .7, 4.05, 13.7, granite, { seg: near ? 20 : k.lod === 1 ? 12 : 7, cap: false });
  k.cyl(x, z, .7, 1.05, 13.7, 14.2, granite, { seg: near ? 20 : 8, cap: false });
  k.box(x, z, 2.2, 2.2, 14.2, 14.55, granite, { bottom: true });
  k.dome(x, z, .62, 14.55, .75, gold, { seg: near ? 12 : 7, rings: 3, metal: true });
  eagle(k, x, z, 15.2);
}
const turn = (x, z) => [COLUMN[0] + x * .992 + z * .125, COLUMN[1] - x * .125 + z * .992];
function court(k) {
  if (k.lod === 2) return;
  const near = k.lod === 0, n = near ? 48 : 24, pave = '#a39e92', mulch = '#5e463b', up = [0, 1, 0];
  const flat = (P, y, c, finish = 0) => k.poly(P.map(p => [p[0], y, p[1]]), c, finish, up);
  const loop = (r, t) => { const c = Math.cos(t), s = Math.sin(t), q = r / (c ** 4 + s ** 4) ** .25; return turn(c * q, s * q); };
  flat([[-547, 84.5], [-536.5, 84], [-532.5, 104], [-543.5, 104.5]], .06, '#85817a');
  flat([turn(12, -6.4), [-506.8, 82.2], [-506.8, 91.6], turn(12, 3)], .06, pave);
  flat([turn(-1.4, 14), turn(2.2, 14), turn(2.6, 19), turn(-.6, 19)], .06, '#bfae8f');
  flat([turn(-3.4, -19), turn(-.6, -19), turn(-.8, -14), turn(-3.6, -14)], .06, brick);
  for (let i = 0; i < n; i++) {
    const a = Math.PI * 2 * i / n, b = Math.PI * 2 * (i + 1) / n, u = [Math.cos(a) * 9, Math.sin(a) * 9], v = [Math.cos(b) * 9, Math.sin(b) * 9];
    flat([loop(11, a), loop(14, a), loop(14, b), loop(11, b)], .1, pave);
    flat([turn(...u), loop(11, a), loop(11, b), turn(...v)], .07, mulch);
    flat([[COLUMN[0], COLUMN[1]], turn(...u), turn(...v)], .1, '#aca79b');
  }
  for (const [x0, z0, x1, z1] of [[-1.3, -11.4, 1.3, -8.8], [-1.3, 8.8, 1.3, 11.4], [8.8, -5, 11.4, 2.4], [-11.4, -3, -8.8, 6]]) flat([turn(x0, z0), turn(x1, z0), turn(x1, z1), turn(x0, z1)], .12, pave);
  for (const a of [.55, 1.05, 2.1, 2.6, 3.7, 4.25, 5.1, 5.55]) {
    const p = turn(Math.cos(a) * 10.4, Math.sin(a) * 10.4);
    k.dome(p[0], p[1], .55, 0, .7, green, { seg: near ? 7 : 5, rings: near ? 3 : 2, finish: SURF.SHRUB });
  }
}
function person(k, x, z, y, h, lean = 0) {
  k.cyl(x, z, .24, .3, y, y + h * .5, bronze, { seg: 6 });
  k.cyl(x, z, .32, .22, y + h * .5, y + h * .84, bronze, { seg: 6 });
  k.dome(x + lean, z, .15, y + h * .84, .28, bronze, { seg: 6, rings: 3 });
  k.cyl(x + lean, z, .27, .16, y + h * .93, y + h * .98, bronze, { seg: 7 });
  for (const e of [-1, 1]) beam(k, [x, y + h * .78, z + e * .28], [x + .34 + lean, y + h * .52, z + e * .3], .12, bronze, { ends: true });
}
function memorial(k) {
  const near = k.lod === 0;
  ring(k, OVAL, [4.4, 5.6], [8.6, 7.6], .08, brick, { n: 40, finish: SURF.PAVING, drop: .3 });
  ring(k, OVAL, [3.5, 4.7], [4.4, 5.6], .14, granite, { n: 40 });
  ring(k, OVAL, 0, [3.5, 4.7], .1, soil, { n: 40, drop: 0 });
  for (const [a, b] of [[-1.15, 1.32], [1.82, 4.3]]) ring(k, OVAL, [8.6, 7.6], [9.3, 8.3], .55, granite, { n: 28, a0: a, a1: b, drop: .9 });
  if (k.lod < 2) for (let i = 0; i < 8; i++) {
    const a = Math.PI * (i / 4 + .125), p = el(OVAL, a, 4.4, 5.6), q = el(OVAL, a, 8.6, 7.6), f = front(p, q);
    for (let j = 0; j < 2; j++) { const s0 = f.L * j / 2, s1 = f.L * (j + 1) / 2, V = (s, d) => { const t = f.at(s, d); return [t[0], .11, t[1]]; }; k.poly([V(s0, -.28), V(s1, -.28), V(s1, .28), V(s0, .28)], granite, 0, [0, 1, 0]); }
  }
  k.box(OVAL[0], OVAL[1] - .4, 3, 2, -.2, 1.05, grey);
  if (k.lod < 2) {
    k.box(OVAL[0], OVAL[1] - 1.9, 3.6, .7, -.2, 1.5, granite);
    const f = front([OVAL[0] - 1.5, OVAL[1] + .6], [OVAL[0] + 1.5, OVAL[1] + .6]);
    pane(k, f, .4, 2.6, .35, .85, bronze, { d: .05 });
    k.cyl(OVAL[0] + .1, OVAL[1] + 3, .7, .6, -.1, .45, granite, { seg: near ? 14 : 7 });
    person(k, OVAL[0] - .5, OVAL[1] - .4, 1.05, 1.95, .05); person(k, OVAL[0] + .55, OVAL[1] - .2, 1.05, 1.7, .12);
  }
  if (near) for (let i = 0; i < 14; i++) { const p = el(OVAL, i / 14 * 6.283, 2.7, 3.8); k.dome(p[0], p[1], .5, -.05, .55, i % 3 ? green : '#6c5a3a', { seg: 6, rings: 3, finish: SURF.SHRUB }); }
}
function fountain(k) {
  const near = k.lod === 0;
  ring(k, FOUNT, [5.2, 5.2], [9, 9], .06, '#bfae8f', { n: 36, drop: .25 });
  ring(k, FOUNT, [4.9, 4.9], [5.25, 5.25], .16, granite, { n: 36 });
  ring(k, FOUNT, [2.7, 2.7], [3.05, 3.05], .5, '#6a645a', { n: 28, drop: .7 });
  k.cap(circle(...FOUNT, 2.72, near ? 24 : 10), .3, water);
  k.cyl(...FOUNT, .55, .4, .1, .8, bronze, { seg: 10 });
  if (k.lod < 2) {
    k.cyl(...FOUNT, .25, 1.25, .8, 1.1, bronze, { seg: near ? 16 : 8 });
    k.cyl(...FOUNT, .3, .16, 1.1, 1.7, bronze, { seg: 8 });
    k.cyl(...FOUNT, .14, .6, 1.7, 1.88, bronze, { seg: near ? 12 : 7 });
    k.dome(...FOUNT, .2, 1.88, .4, bronze, { seg: 7, rings: 3 });
    for (let i = 0; i < 4; i++) { const p = el(FOUNT, i * Math.PI / 2 + .3, 1.75, 1.75); k.dome(p[0], p[1], .38, .25, .55, bronze, { seg: 6, rings: 3 }); }
  }
}
const NORTH = [[-549.6, 53.2], [-536.8, 50.4], [-523.4, 48.4], [-522.9, 50.6], [-518.6, 51.9], [-515.2, 54.8], [-512.9, 58.3], [-512.2, 61]];
const SOUTH = [[-510.9, 121.8], [-510.4, 124.2], [-522, 126.9], [-534, 129.1], [-534.6, 126]];
const GATE = [[-506.4, 79.6], [-507.2, 81.2], [-509.8, 81.7]], GATE2 = [[-509.8, 91.9], [-507.2, 92.6], [-506.4, 94.4]];
function build(k) {
  court(k); monument(k); memorial(k); fountain(k);
  if (k.lod === 2) { for (const l of [NORTH, SOUTH]) for (let i = 0; i + 1 < l.length; i++) { const f = front(l[i], l[i + 1]); if (f.L > 4) slab(k, f, 0, f.L, -.2, .2, -1, 1.08, granite); } k.box(-512.6, 63.2, 3.4, 3.8, -1, 2.9, granite, { rot: .12 }); return; }
  for (const l of [NORTH, SOUTH, GATE, GATE2]) balustrade(k, l);
  k.box(-512.6, 63.2, 3.4, 3.8, -1, 2.6, grey, { rot: .12, finish: SURF.LIMESTONE });
  k.box(-512.6, 63.2, 3.9, 4.3, 2.6, 2.95, granite, { rot: .12, bottom: true });
}
const sq = (x, z, r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
export const ashburton = [{
  name: 'Ashburton Park', home: 'civic', open: true, bare: true, ghost: true, height: 17.5, error: [.12, .7, 3], build,
  outline: [[[-504.5, 45.5], [-550, 52.5], [-535, 129.7], [-505, 124.5]]],
  walls: [sq(...COLUMN, 1.6), sq(OVAL[0], OVAL[1] - .8, 1.8), circle(...FOUNT, 3.05, 10), sq(-512.6, 63.2, 1.95)],
  trees: [[-508, 51], [-515.5, 49], [-507.6, 60], [-507.4, 69], [-513.5, 71.5], [-518.5, 58.5], [-509.5, 76.5], [-509.4, 97.5], [-509.2, 107], [-533.8, 121.5], [-533.6, 111], [-546.6, 58], [-545, 72]],
}];
