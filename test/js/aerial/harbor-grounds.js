import { SURF, beam, circle, inside, rect, rng } from './kit.js';
import { bench, acorn, shrub, foliage, leafOut, globes, IRON, LAWN } from './park-parts.js';

const SITE = [[470, 222], [530, 208], [548, 204], [606, 196], [610, 212], [602, 215], [606, 240], [583, 248], [588, 275], [553, 291], [521, 304], [519, 440], [506, 438], [506, 300]];
const WEST_LAWN = [[474, 223.5], [505.5, 217.2], [506.2, 223.7], [512, 250.6], [499, 257.3], [493.5, 252], [479, 233]];
const EAST_LAWN = [[549, 256.5], [577, 249.8], [579.5, 262], [583, 280], [553, 289.6], [548.5, 288], [551, 278], [550, 268], [546, 262], [543.5, 257]];
const BED = [[501.5, 263.5], [527, 291], [520, 295], [511.5, 296.5], [510, 287], [500, 265]];
const DECK = [[505, 260.8], [531.6, 256.6], [540, 254], [542, 262], [547.5, 268], [548.5, 277], [546, 287], [533, 291], [529.5, 288.5]];
const arcs = [...Array.from({ length: 17 }, (_, i) => { const a = -1.75 - i / 16 * 2.75; return [533.4 + Math.cos(a) * 11.3, 269.6 + Math.sin(a) * 11.3]; }), ...Array.from({ length: 13 }, (_, i) => { const a = 1.75 - i / 12 * 3.6; return [537.6 + Math.cos(a) * 5.7, 274 + Math.sin(a) * 5.7]; }), [534.4, 269]];
const SHORE = [[614.9, 187], [618.1, 202.7], [608.7, 204.9], [611.2, 213.4], [602, 215.7], [606.5, 239.8], [583.6, 248.4], [588.6, 274.5]];
const LEAVES = [[587, 227.2, -1], [590.4, 238, -1], [595.3, 223.6, 1], [599, 234.6, 1]], E = [.983, -.183], F = [.183, .983];
const TREES = [[488, 228], [497, 226], [487, 238], [498, 238], [500, 248], [505, 274], [511, 284], [516, 289], [556, 262], [565, 258], [573, 255.5], [560, 272], [570, 268], [577, 274], [558, 283], [569, 279], [553, 246.5], [561, 245], [570, 243.5], [578, 241], [558, 226], [564, 224], [552, 229], [576, 214], [571, 210.5], [582, 211],
  [513.5, 306], [514.5, 316], [514.5, 337], [514.3, 346], [511, 385], [509.5, 392], [508, 409], [506.6, 419], [505.8, 429]];
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);

function pool(k, y) {
  k.cap(DECK, y + .012, '#d8cbb4', SURF.PAVING);
  k.cap(arcs, y + .04, '#e9e4d8', SURF.GRANITE);
  const c = [533.6, 270.4]; k.cap(arcs.map(p => [c[0] + (p[0] - c[0]) * .955, c[1] + (p[1] - c[1]) * .955]), y + .07, '#4fa3c0');
  if (k.lod > 1) return;
  const f = [[541.4, 254.5], [543.2, 261.6], [548.9, 267.8], [549.8, 277], [547.3, 288], [533.5, 292.2]];
  for (let i = 0; i < f.length - 1; i++) {
    const [a, b] = [f[i], f[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (k.lod ? 2.2 : .5)));
    for (const h of [.12, 1.4]) beam(k, [a[0], h, a[1]], [b[0], h, b[1]], .045, IRON, { metal: true });
    for (const [j, p] of line(a, b, n).entries()) beam(k, [p[0], 0, p[1]], [p[0], 1.45, p[1]], k.lod || j % 5 === 0 ? .06 : .022, IRON, { metal: true });
  }
  const R = rng(9);
  if (!k.lod) for (const [x, z, a] of [[515, 262.5, .3], [518.5, 261.7, .3], [519, 270, 1.4], [520.5, 276, 1], [545, 272, 3.1], [544.7, 279, 3.4], [538, 259, 2]]) { const u = [Math.cos(a), Math.sin(a)]; k.box(x, z, 1.35, .62, .3, .38, '#f1efe8', { rot: a }); beam(k, [x + u[0] * .6, .36, z + u[1] * .6], [x + u[0] * 1.15, .85, z + u[1] * 1.15], .5, '#f1efe8'); for (const s of [-.5, .5]) k.box(x + u[0] * s, z + u[1] * s, .06, .6, 0, .3, '#d8d6cf', { rot: a }); if (R() > .55) { k.cyl(x - u[1] * .9, z + u[0] * .9, .03, .03, 0, 2.3, '#d8d6cf', { seg: 6 }); k.cyl(x - u[1] * .9, z + u[0] * .9, 1.3, .05, 2.05, 2.55, '#2f5d86', { seg: 10 }); } }
}

function leaf(k, [x, z, s]) {
  const P = (a, b, y) => [x + E[0] * a + F[0] * b, y, z + E[1] * a + F[1] * b], h = 2.3, w = 2.3, steel = '#c3c9cc', lean = 1.55, t = .14;
  const box = (q, n) => { const m = n.map(v => v * t), r = q.map(p => [p[0] - m[0], p[1] - m[1], p[2] - m[2]]); k.poly(q, steel, 0, n, true); k.poly(r, steel, 0, n.map(v => -v), true); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, c = q.reduce((a, p) => a.map((v, d) => v + p[d] / 4), [0, 0, 0]), e = [0, 1, 2].map(d => (q[i][d] + q[j][d]) / 2 - c[d]); k.poly([q[i], q[j], r[j], r[i]], '#a9b0b4', 0, e, true); } };
  box([P(-h, -w, .2), P(h, -w, .2), P(h, w, .2), P(-h, w, .2)], [0, 1, 0]);
  const L = Math.hypot(4.6, lean), n = [-E[0] * s * 4.6 / L, lean / L, -E[1] * s * 4.6 / L];
  box([P(s * h, -w, .2), P(s * h, w, .2), P(s * (h + lean), w, 4.8), P(s * (h + lean), -w, 4.8)], n);
}

function pergola(k, x, z, w, d, nx, nz) {
  const a = -.2, c = Math.cos(a), s = Math.sin(a), P = (u, v, y) => [x + u * c - v * s, y, z + u * s + v * c], colour = '#d9cfb6';
  for (let i = 0; i <= nx; i++) beam(k, P(-w / 2 + w * i / nx, -d / 2, 3.5), P(-w / 2 + w * i / nx, d / 2, 3.5), .26, colour, { ends: true });
  for (let i = 0; i <= nz; i++) beam(k, P(-w / 2, -d / 2 + d * i / nz, 3.52), P(w / 2, -d / 2 + d * i / nz, 3.52), .24, colour, { ends: true });
  for (const u of [-1, 1]) for (const v of [-1, 1]) { const p = P(u * (w / 2 - .3), v * (d / 2 - .3), 0); k.cyl(p[0], p[2], .22, .22, 0, 3.4, colour, { seg: 10 }); }
}

function canopy(k, x, z) {
  const rot = -.03;
  k.box(x, z, 6.6, 5, 3.6, 4.05, '#f2f0ea', { rot, bottom: true }); k.box(x, z, 6.2, 4.6, 4.05, 4.2, '#c9cfd0', { rot });
  for (const u of [-3, 2.6]) for (const v of [-2.1, 2.1]) k.cyl(x + u, z + v, .11, .11, 0, 3.6, '#f2f0ea', { seg: 10 });
}

export const harborGrounds = [{
  name: 'Harbor Towers and Rowes Wharf waterfront', home: 'civic', ghost: true, bare: true, open: true, height: 6, outline: [SITE], error: [.12, .55, 2.6], trees: TREES,
  walls: [[[501, 259.4], [531, 290.6], [529.6, 292], [499.6, 260.8], [501, 259.4]], [...arcs, arcs[0]], [[541.4, 254.5], [543.2, 261.6], [548.9, 267.8], [549.8, 277], [547.3, 288], [533.5, 292.2]],
    ...LEAVES.map(([x, z]) => { const r = rect(x, z, 4.7, 4.7, -.184); return [...r, r[0]]; }), ...[[517.2, 326], [513.6, 399]].flatMap(([x, z]) => [-3, 2.6].flatMap(u => [-2.1, 2.1].map(v => { const c = circle(x + u, z + v, .16, 6); return [...c, c[0]]; })))],
  build(k, home, world) {
    const mid = k.lod < 2, near = k.lod === 0, y = mid ? .03 : .09, lights = [], R = rng(1971);
    for (const g of [WEST_LAWN, EAST_LAWN]) k.cap(g, y, LAWN, SURF.GRASS);
    k.cap(BED, y, '#5d4a39');
    pool(k, y);
    for (const l of LEAVES) leaf(k, l);
    pergola(k, 535.6, 235.5, 4.4, 7, 5, 8); pergola(k, 579.6, 203.2, 11, 6.4, 10, 6);
    canopy(k, 517.2, 326); canopy(k, 513.6, 399);
    const hedge = line([500.3, 260.1], [530.3, 291.3], mid ? 22 : 6);
    hedge.slice(1).forEach((p, i) => { const q = hedge[i], a = Math.atan2(p[1] - q[1], p[0] - q[0]); k.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(p[0] - q[0], p[1] - q[1]) + .1, 1.9 + R() * .25, 0, 1.95 + R() * .28, i % 2 ? '#38522f' : '#3d5833', { rot: a, finish: SURF.SHRUB }); });
    if (!mid) return;
    const tufts = [], [h0, h1] = [hedge[0], hedge.at(-1)], hl = Math.hypot(h1[0] - h0[0], h1[1] - h0[1]), hu = [(h1[0] - h0[0]) / hl, (h1[1] - h0[1]) / hl];
    for (let i = 0; i < (near ? (k.mobile ? 700 : 1700) : 260); i++) {
      const s = R() * hl, q = R(), top = q < .3, side = q < .65 ? 1 : -1, o = top ? (R() - .5) * 2 : side * (1 + R() * .12);
      tufts.push({ p: [h0[0] + hu[0] * s - hu[1] * o, top ? 2.02 + R() * .14 : .12 + R() * 1.95, h0[1] + hu[1] * s + hu[0] * o], n: top ? [0, 1, .1] : [-hu[1] * side, .45, hu[0] * side], q: R() });
    }
    foliage(k, tufts, near ? .4 : .9, { hue: .27, sat: .32, light: .12 });
    for (let i = 0; i < (near ? 26 : 12); i++) { const p = [500 + R() * 26, 264 + R() * 32]; if (inside(p, BED)) shrub(k, ...p, .6 + R() * .4, .7 + R() * .5, i % 3 ? '#5a7440' : '#6f7f49', { seed: i }); }
    for (const [x, z] of [[545.5, 256.4], [548, 257], [550.5, 256.4], [553, 256]]) shrub(k, x, z, 1.3, 1.5, '#44603a');
    for (const [a, b] of [[[581.4, 252], [585.6, 275]], [[583.6, 251.6], [587.4, 272]]]) {
      const l = line(a, b, 3); l.slice(1).forEach((p, i) => { const q = l[i], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = Math.atan2(p[1] - q[1], p[0] - q[0]); k.box(...m, 6, .9, 0, .55, '#8a6b4c', { rot: a }); for (let j = -2; j <= 2; j++) shrub(k, m[0] + Math.cos(a) * j * 1.1, m[1] + Math.sin(a) * j * 1.1, .48, .55, j % 2 ? '#5f7a43' : '#728a4b', { y: .5, seed: j }); });
    }
    const n = SHORE.map((p, i) => { const a = SHORE[Math.max(0, i - 1)], b = SHORE[Math.min(SHORE.length - 1, i + 1)], one = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; }, m = i ? one(a, p) : one(p, b), q = i < SHORE.length - 1 ? one(p, b) : m, s = 1.3 / Math.max(.5, 1 + m[0] * q[0] + m[1] * q[1]); return [p[0] + (m[0] + q[0]) * s, p[1] + (m[1] + q[1]) * s]; });
    for (let i = 0; i < n.length - 1; i++) {
      const [a, b] = [n[i], n[i + 1]], c = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.2));
      for (const h of near ? [.32, .56, .8] : [.6]) beam(k, [a[0], h, a[1]], [b[0], h, b[1]], .035, '#6e7679', { metal: true });
      beam(k, [a[0], 1.06, a[1]], [b[0], 1.06, b[1]], .075, '#7d8588', { metal: true });
      for (const p of line(a, b, c)) beam(k, [p[0], 0, p[1]], [p[0], 1.06, p[1]], .07, '#5d6568', { metal: true });
    }
    for (const [x, z, f] of [[604, 222, [1, -.2]], [605.4, 231, [1, -.2]], [593, 243.6, [.3, 1]], [586.5, 262, [1, -.2]], [612.5, 200, [1, -.2]], [580, 233, [1, -.2]], [577.6, 224, [1, -.2]]]) bench(k, x, z, f);
    for (const p of [[577, 232], [579.5, 245], [603, 219], [598, 242.4], [585.2, 257.5], [589, 211], [509.5, 300], [509.8, 330], [507.4, 372], [503.4, 412]]) acorn(k, ...p, lights);
    leafOut(k);
    globes(k, lights);
    for (const [z0, z1, x0, x1] of [[302, 311, 510.2, 518.4], [313, 321, 510.2, 518.4], [331.5, 340, 510.2, 519.6], [342, 351, 510.2, 519.6], [381, 389, 508.6, 517.6], [390.5, 395, 508.2, 516.8], [404, 413, 505.8, 515], [415, 423.5, 505, 513.2], [425.5, 433.5, 503.6, 511.4]]) {
      const w = .3, q = (a, b, c, d) => k.poly([[a, y + .004, c], [b, y + .004, c], [b, y + .004, d], [a, y + .004, d]], '#cbb79b', SURF.GRANITE, [0, 1, 0]);
      q(x0, x1, z0, z0 + w); q(x0, x1, z1 - w, z1); q(x0, x0 + w, z0 + w, z1 - w); q(x1 - w, x1, z0 + w, z1 - w);
    }
    for (const [x, z] of TREES.slice(26)) { k.box(x, z, 1.5, 1.5, 0, .06, '#3b3a38'); k.box(x, z, 1.1, 1.1, .02, .085, '#4b3b2d'); }
  },
}];
