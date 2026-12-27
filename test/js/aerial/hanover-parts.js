import { LETTERS } from './northend-letters.js';
import { fascia, bracket, drain, meters, tins, clay, crates, bench } from './worn.js';
import { Shop, paint, facing, along, shift, rect, rim, menu, beam, front, xyz, SURF, CAFE, CASES, SHELVES } from './northend-parts.js';
import { HOURS } from './hanover-data.js';

LETTERS.slab = { cap: 350, g: {
  ' ': [140, ''],
  P: [312, 'M20 0L20 70L55 70L55 280L20 280L20 350L200 350Q300 350 300 240Q300 130 200 130L145 130L145 70L185 70L185 0ZM145 280L145 200L190 200Q212 200 212 240Q212 280 190 280Z'],
  I: [210, 'M20 0L20 70L60 70L60 280L20 280L20 350L190 350L190 280L150 280L150 70L190 70L190 0Z'],
  Z: [310, 'M20 0L20 80L180 270L100 270L100 220L25 220L25 350L290 350L290 270L130 80L215 80L215 135L290 135L290 0Z'],
  A: [350, 'M5 0L5 70L35 70L120 350L230 350L315 70L345 70L345 0L205 0L205 70L225 70L216 105L134 105L125 70L145 70L145 0ZM154 175L196 175L175 260Z'],
} };

export const GOLD = '#e2b84f', BRASS = '#c9a75a', IRON = '#1b1b1c', STONE = '#b9b2a4', LEAF = ['#3f5f35', '#4c6b3a', '#2f4d2c'];
export { fascia, bracket, drain, meters, tins, clay, crates, bench };
export { Shop, paint, facing, along, shift, rect, rim, menu, beam, front, xyz, SURF, CAFE, CASES, SHELVES };

export function row(k, list) {
  let S = null, G = null; const P = [];
  for (const [line, deep, draw, gap = .1, worn = false] of list) {
    S = new Shop(k, line, deep, gap); S.worn = worn;
    if (G) S.signs = G; else G = S.signs;
    S.closing = HOURS.get(line) ?? S.closing;
    S.panes = P[+worn] ||= S.panes;
    draw(S, G, S.f, S.L);
  }
  S.done(P[1], P[0]);
}

export function plan(s0, s1, text, pier = .3, end = pier) {
  const T = text.split(' ').map(q => [q[0], +q.slice(1)]), room = s1 - s0 - end * 2 - pier * (T.length - 1);
  const fixed = T.reduce((a, [t, n]) => a + (t === 'd' ? n : 0), 0), free = T.reduce((a, [t, n]) => a + (t === 'd' ? 0 : n), 0), m = (room - fixed) / (free || 1);
  let s = s0 + end;
  return T.map(([t, n]) => { const w = t === 'd' ? n : n * m, o = { t, a: s, b: s + w }; s += w + pier; return o; });
}

export function shell(S, o) {
  const { i = 0, s0 = 0, s1 = S.F[i].L, text = 'w1 d1.1 w1', pier = .3, end = pier, sill = .55, head = 2.8, top = 3.05, band = 3.95, wall = '#3a2c26', fin = SURF.PAINT, sign = wall, signFin = SURF.PAINT, frame = '#2b2a28', doorFrame = frame,
    cols = 1, bar = 2.3, h = 2.15, leaves = 1, solid = null, w = .07, room = CAFE, seed = 0, base = null, baseFin = 0, metal = false, reveal = wall } = o;
  const P = plan(s0, s1, text, pier, end), f = S.F[i], ops = P.map(p => [p.a, p.b, p.t === 'w' ? sill : p.t === 'f' ? .14 : 0, head]);
  S.skin(i, 0, top, ops, wall, { finish: fin, s0, s1, reveal });
  if (band > top) S.skin(i, top, band, [], sign, { finish: signFin, s0, s1 });
  P.forEach((p, j) => {
    const theme = room[(j + seed) % room.length];
    if (p.t === 'd') S.door(i, ops[j], { frame: doorFrame, theme, leaves: p.b - p.a > 1.5 ? 2 : leaves, h, solid, metal });
    else S.window(i, ops[j], { frame, theme, cols: p.t === 'f' ? Math.max(2, Math.round((p.b - p.a) / .75)) : typeof cols === 'number' ? cols : cols[j % cols.length], bar: p.t === 'f' ? null : bar, w, metal });
  });
  if (base && S.mid) for (let j = 0, a = s0; j <= P.length; j++) {
    const p = P[j]; if (p && p.t === 'w') continue;
    const b = p ? p.a : s1; if (b - a > .12) S.box(a, b, 0, .05, 0, sill - .08, base, { f, finish: baseFin }); a = p ? p.b : s1;
  }
  return { P, f, w: P.filter(p => p.t !== 'd'), d: P.filter(p => p.t === 'd') };
}

export const between = (P, s0, s1) => { const at = []; let a = s0; for (const p of P) { at.push((a + p.a) / 2); a = p.b; } at.push((a + s1) / 2); return at; };
export function piers(S, f, at, { w = .24, d = .1, y0 = 0, y1 = 3.05, col = '#3a2c26', finish = SURF.PAINT, foot = .28, cap = .16 } = {}) {
  if (!S.mid) return;
  for (const s of at) {
    S.box(s - w / 2, s + w / 2, 0, d, y0, y1, col, { f, finish });
    if (foot) S.box(s - w / 2 - .03, s + w / 2 + .03, 0, d + .04, y0, y0 + foot, col, { f, finish });
    if (cap) S.box(s - w / 2 - .04, s + w / 2 + .04, 0, d + .05, y1 - cap, y1, col, { f, finish });
  }
}
export function panels(S, f, list, y0, y1, col, edge = col) {
  if (S.mid) for (const p of list) for (let n = Math.max(1, Math.round((p.b - p.a) / .95)), q = 0; q < n; q++) {
    const a = p.a + (p.b - p.a) * q / n + .05, b = p.a + (p.b - p.a) * (q + 1) / n - .05;
    S.box(a, b, 0, .025, y0, y1, edge, { f }); if (S.near) S.box(a + .07, b - .07, .025, .045, y0 + .07, y1 - .07, col, { f });
  }
}
const MOULD = { small: [[0, -.08], [.07, -.08], [.12, .04], [0, .06]], wood: [[0, -.2], [.06, -.2], [.1, -.06], [.24, .04], [.24, .12], [0, .12]], bold: [[0, -.3], [.1, -.28], [.14, -.12], [.32, .02], [.32, .14], [0, .14]] };
export const cornice = (S, y, col, kind = 'wood', line = S.line) => S.k.sweep(line, y, MOULD[kind], col, { closed: false, finish: S.worn ? SURF.WORN : 0 });
export function dentils(S, f, y, col, s0 = .1, s1 = f.L - .1, step = .2) { if (S.near) for (let s = s0; s < s1; s += step) S.box(s, s + step * .5, .02, .12, y, y + .09, col, { f }); }

export function board(S, f, s0, s1, y0, y1, col, edge, { d = .1, lip = .05 } = {}) {
  S.box(s0, s1, 0, d, y0, y1, edge, { f }); S.box(s0 + lip, s1 - lip, d, d + .02, y0 + lip, y1 - lip, col, { f });
  return d + .025;
}
export const raised = (S, f, s, y, d, font, text, o) => {
  S.signs.words(facing(f, s, y, d), font, text, { depth: .05, lit: .9, ...o });
  if (o.halo) S.signs.halo(facing(f, s, y, d + .35), (o.w || 4) * 1.25, o.h * 4, o.halo, o.power ?? .4);
};
export const print = (S, f, s, y, d, w, h, lines, { bg = null, edge = null, lit = .5, res = 1 } = {}) => S.signs.board(facing(f, s, y, d), w, h, sheet(lines, bg, edge), { lit, res });
export const sheet = (lines, bg = null, edge = null) => (c, W, H) => {
  if (bg) rect(c, 0, 0, W, H, bg); if (edge) rim(c, W, H, edge, Math.min(W, H) * .035, Math.min(W, H) * .035);
  for (const [font, t, x, y, h, w, col, o] of lines) paint(c, font, t, W * x, H * y, H * h, W * w, col, o);
};
export function valance(S, vals, text, { font = 'baskerville', h = .15, y, col = '#f4efe2', w = 9, lit = .5, track = .06, at = null } = {}) {
  vals.forEach((v, i) => { const t = Array.isArray(text) ? text[i] : text; if (t) S.signs.board(facing(v, v.L * (at ?? .5), y, .02), Math.min(v.L * .94, w), h * 1.7, (c, W, H) => paint(c, font, t, W / 2, H / 2, H * .59, W * .98, col, { track }), { lit }); });
}

export function blade(S, f, s, d0, d1, y0, y1, draw, { t = .16, col = IRON, lit = .6, halo = null, arm = true, edge = .03 } = {}) {
  S.box(s - t / 2, s + t / 2, d0, d1, y0, y1, col, { f });
  if (arm) for (const y of y1 - y0 > 1.6 ? [y0 + .15, y1 - .15] : [y1 - .1]) beam(S.k, xyz(f, s, -S.D, y), xyz(f, s, d0 + .02, y), .035, IRON, { metal: true });
  for (const dir of [1, -1]) {
    const p = along(f, s + dir * (t / 2 + .006), (y0 + y1) / 2, (d0 + d1) / 2, dir); S.signs.board(p, d1 - d0 - edge * 2, y1 - y0 - edge * 2, draw, { lit });
    if (halo) S.signs.halo(shift(p, 0, 0, .2), (d1 - d0) * 2, (y1 - y0) * 1.6, halo, .35);
  }
}
export const oval = (w, h, n = 20) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * w / 2, Math.sin(a) * h / 2]; });
export function cutout(S, f, s, d, y, pts, draw, { t = .16, col = '#e9e6dc', lit = .8, halo = null, reach = true } = {}) {
  const k = S.k, us = pts.map(p => p[0]), vs = pts.map(p => p[1]), W = Math.max(...us) - Math.min(...us), H = Math.max(...vs) - Math.min(...vs), cu = (Math.max(...us) + Math.min(...us)) / 2, cv = (Math.max(...vs) + Math.min(...vs)) / 2;
  if (S.mid) pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], P = (e, a) => xyz(f, s + e * t / 2, d + a[0], y + a[1]), nu = q[1] - p[1], nv = p[0] - q[0];
    k.poly([P(-1, p), P(-1, q), P(1, q), P(1, p)], col, 0, [f.n[0] * nu, nv, f.n[1] * nu]);
  });
  for (const dir of [1, -1]) {
    const g = along(f, s + dir * (t / 2 + .004), y + cv, d + cu, dir), m = dir > 0 ? -1 : 1;
    S.signs.board(g, W, H, (c, X, Y, l) => { c.save(); c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo']((.5 + m * (p[0] - cu) / W) * X, (.5 - (p[1] - cv) / H) * Y)); c.closePath(); c.clip(); draw(c, X, Y, l); c.restore(); }, { lit });
    if (halo) S.signs.halo(shift(g, 0, 0, .25), W * 2, H * 1.9, halo, .4);
  }
  if (reach) for (const v of [cv + H * .3, cv - H * .25]) beam(k, xyz(f, s, -S.D, y + v), xyz(f, s, d + Math.min(...us) * .8, y + v), .035, IRON, { metal: true });
}

const PETALS = { red: ['#c8323a', '#e0606a'], pink: ['#dd6f96', '#f0a8bf'], white: ['#f2efe4', '#e6dfc9'], mixed: ['#c8323a', '#f0c23a', '#f2efe4', '#b45aa8'] };
export function blooms(S, f, a, b, y, d, { box = '#2a221d', kind = 'red', h = .22, hang = false } = {}) {
  if (!S.mid) return;
  if (box) S.box(a, b, d, d + .24, y - h, y, box, { f });
  const n = Math.max(2, Math.round((b - a) / (S.near ? .24 : .6))), c = PETALS[kind];
  for (let i = 0; i < n; i++) {
    const s = a + (b - a) * (i + .5) / n, p = f.at(s, d + .1 + (i % 2) * .06), r = S.near ? .15 : .28;
    S.k.dome(p[0], p[1], r, y - .04, .17 + (i * 7 % 4) * .03, LEAF[i % 3], { seg: 7, rings: 3, finish: SURF.SHRUB });
    if (hang) { const q = f.at(s, d + .22); S.k.dome(q[0], q[1], r * .8, y - .3, .28, LEAF[(i + 1) % 3], { seg: 7, rings: 3, finish: SURF.SHRUB }); }
    if (S.near && c && !S.k.mobile) for (let j = 0; j < 2; j++) { const q = f.at(s + (j - .5) * .11, d + .17 + (i + j) % 2 * .06); S.k.dome(q[0], q[1], .045, y + .05 + (i * 5 + j * 3) % 4 * .025, .05, c[(i + j) % c.length], { seg: 5, rings: 2 }); }
  }
}
export function pot(S, f, s, d, { r = .2, h = .42, col = '#2b2a29', plant = 'bush', tall = 1.2 } = {}) {
  if (!S.mid) return;
  const c = f.at(s, d), k = S.k; k.cyl(...c, r * .76, r, 0, h, col, { seg: 10 });
  if (plant === 'cone') k.cyl(...c, r * 1.1, .03, h - .02, h + tall, LEAF[0], { seg: 9, finish: SURF.SHRUB });
  else if (plant === 'ball') { k.cyl(...c, .025, .025, h, h + tall * .5, '#5a4632', { seg: 5, cap: false }); k.cyl(...c, r * .7, r * 1.15, h + tall * .4, h + tall * .62, LEAF[2], { seg: 9, finish: SURF.SHRUB, cap: false }); k.dome(...c, r * 1.15, h + tall * .62, r, LEAF[2], { seg: 9, rings: 4, finish: SURF.SHRUB }); }
  else for (let j = 0; j < 3; j++) { const q = f.at(s + (j - 1) * r * .5, d + (j % 2) * r * .3); k.dome(...q, r * .75, h - .05, tall * (.3 + j % 2 * .12), LEAF[j], { seg: 7, rings: 3, finish: SURF.SHRUB }); }
}
export function aboard(S, f, s, d, draw, col = '#2a1a12') {
  if (!S.mid) return;
  const c = f.at(s, d + .24), u = [f.u[0] * .82 + f.n[0] * .57, f.u[1] * .82 + f.n[1] * .57], end = m => [c[0] + u[0] * m, c[1] + u[1] * m];
  for (const g of [front(end(-.28), end(.28)), front(end(.28), end(-.28))]) {
    S.box(0, g.L, .1, .14, 0, 1.05, col, { f: g });
    S.signs.board(facing(g, g.L / 2, .56, .147), .5, .88, draw, { lit: .3 });
  }
}
export const chalk = (title, col = '#f3ead2', font = 'kaushan') => (c, W, H) => {
  rect(c, 0, 0, W, H, '#1c211f'); paint(c, font, title, W / 2, H * .13, H * .075, W * .82, col);
  for (let i = 0; i < 7; i++) { rect(c, W * .14, H * (.27 + i * .092), W * (.42 + (i * 5 % 3) * .07), H * .02, '#d8d1bd'); rect(c, W * .76, H * (.27 + i * .092), W * .1, H * .02, col); }
};
export function bistro(S, f, s, d, { cloth = '#f3f1ea', chair = '#2a211c' } = {}) {
  if (!S.mid) return;
  const k = S.k, c = f.at(s, d);
  if (cloth) k.cyl(...c, .33, .3, .46, .75, cloth, { seg: 12 }); else { k.cyl(...c, .3, .3, .71, .75, '#d9d5cc', { seg: 12 }); }
  k.cyl(...c, .03, .03, 0, .72, IRON, { seg: 6, metal: true, cap: false }); k.cyl(...c, .2, .16, 0, .04, IRON, { seg: 8, metal: true });
  for (const m of [-1, 1]) {
    const x = s + m * .56, B = (a, b, p, q, y0, y1) => S.box(Math.min(x + m * a, x + m * b), Math.max(x + m * a, x + m * b), d + p, d + q, y0, y1, chair, { f });
    B(-.19, .19, -.19, .19, .43, .47); B(.16, .19, -.19, .19, .66, .92);
    if (S.near) for (const [a, p] of [[-.18, -.18], [-.18, .15], [.15, -.18], [.15, .15]]) B(a, a + .035, p, p + .035, 0, a > 0 ? .9 : .43);
  }
}
export const ITALY = ['#1f7a45', '#f4f1e8', '#c8202c'], USA = ['#b22234', '#f4f1e8', '#b22234', '#f4f1e8', '#b22234', '#f4f1e8', '#b22234'];
export function flag(S, f, s, y, { bands = ITALY, l = 1.5, drop = .95, d0 = 0 } = {}) {
  const k = S.k, a = .72, at = t => [d0 + Math.cos(a) * t, y + Math.sin(a) * t], p0 = at(0), p1 = at(l), n = bands.length;
  beam(k, xyz(f, s, ...p0), xyz(f, s, ...p1), .035, '#c9b98a', {}); if (S.near) S.signs.bulb(...xyz(f, s, p1[0], p1[1]), .05, GOLD, .2);
  if (!S.mid) return;
  const m = S.near ? 5 : 2, wave = (u, v) => Math.sin(u * 5 + v * 2.4) * .05 * (.3 + v), q0 = at(l * .32), q1 = at(l * .97), N = [f.u[0], 0, f.u[1]];
  const P = (u, v) => { const o = q0[0] + (q1[0] - q0[0]) * u, h = q0[1] + (q1[1] - q0[1]) * u - v * drop; return xyz(f, s + wave(u, v), o - v * .1, h); };
  bands.forEach((c, j) => { for (let i = 0; i < m; i++) { const quad = [P(i / m, j / n), P((i + 1) / m, j / n), P((i + 1) / m, (j + 1) / n), P(i / m, (j + 1) / n)]; k.poly(quad, c, 0, N); k.poly(quad.slice().reverse(), c, 0, N.map(v => -v)); } });
  if (bands === USA) for (const e of [1, -1]) { const g = [[0, 0], [.42, 0], [.42, .56], [0, .56]].map(([u, v]) => { const c = P(u, v); return [c[0] + f.u[0] * e * .02, c[1], c[2] + f.u[1] * e * .02]; }); k.poly(e > 0 ? g : g.reverse(), '#2f3b66', 0, N.map(v => v * e)); }
}
export function fairy(S, f, pts, { d = .06, step = .16, r = .022, col = '#ffdf9e' } = {}) {
  const G = S.signs; if (!S.near) return;
  const ink = G.ink(col, 1), gap = S.k.mobile ? step * 2 : step;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / gap));
    for (let j = 0; j < n; j++) {
      const t = j / n, c = xyz(f, a[0] + (b[0] - a[0]) * t, d, a[1] + (b[1] - a[1]) * t), q = [[r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]].map(o => G.v([c[0] + o[0], c[1], c[2] + o[2]], [o[0] / r, 0, o[2] / r], ink));
      for (const e of [1, -1]) { const top = G.v([c[0], c[1] + e * r * 1.4, c[2]], [0, e, 0], ink); q.forEach((v, m) => { const w = q[(m + 1) % 4]; G.tri(v, w, top, [G.N[v * 3] + G.N[w * 3], e, G.N[v * 3 + 2] + G.N[w * 3 + 2]]); }); }
    }
  }
}
export const around = p => [[p.a, .2], [p.a, 2.75], [p.b, 2.75], [p.b, .2]];
export function lantern(S, f, s, y, { d = 0, col = IRON, h = .34, glow = '#ffd79a' } = {}) {
  if (!S.mid) return;
  const k = S.k, c = xyz(f, s, d + .2, y); beam(k, xyz(f, s, d, y + h * .9), xyz(f, s, d + .2, y + h * .9), .03, col, { metal: true });
  k.cyl(c[0], c[2], .045, .085, y - h * .5, y + h * .3, '#f3dba6', { seg: 6, cap: false }); k.cyl(c[0], c[2], .11, .02, y + h * .3, y + h * .6, col, { seg: 6, metal: true }); k.cyl(c[0], c[2], .03, .06, y - h * .62, y - h * .5, col, { seg: 6, metal: true });
  S.signs.bulb(c[0], y - .02, c[2], .07); if (S.near) S.signs.halo(facing(f, s, y, d + .35), 1.2, 1.2, glow, .5);
}
export function lamps(S, f, n, y, o = {}) { const { s0 = 0, s1 = f.L } = o; for (let i = 0; i < n; i++) S.goose(f, s0 + (s1 - s0) * (i + .5) / n, y, { halo: i % 2 === 0, ...o }); }
export function wares(S, i, p, kind, sill = .55) {
  if (!S.near || S.k.mobile) return;
  const f = S.F[i], z0 = S.glass + .09, z1 = Math.min(-.03, z0 + .16), a = p.a + .12, w = p.b - p.a - .24, B = (s, l, y0, y1, c) => S.box(s, s + l, z0, z1, y0, y1, c, { f });
  const shelf = kind === 'bread' || kind === 'pizza' ? 2 : 3, step = kind === 'pizza' ? .46 : kind === 'bread' ? .24 : kind === 'cans' ? .125 : .13;
  for (let y = 0; y < shelf; y++) {
    const b = sill + .1 + y * .46; if (y) B(a, w, b - .03, b, '#8c6a45');
    for (let s = 0, q = y; s < w - step * .7; s += step, q++) {
      if (kind === 'bread') B(a + s, step * .8, b, b + .1 + q % 3 * .03, ['#b8793c', '#d9a35e', '#8a5a30', '#e6cf9f'][q % 4]);
      else if (kind === 'pizza') { const c = xyz(f, a + s + step / 2, (z0 + z1) / 2, 0); S.k.cyl(c[0], c[2], .08, .08, b, b + .025, '#d9a35e', { seg: 10 }); }
      else if (kind === 'cans') {
        const c = f.at(a + s + step / 2, (z0 + z1) / 2), tall = [.13, .13, .2, .2, .2, .16][(q + y * 2) % 6], tin = ['#8f3b33', '#c9b27a', '#b9b4a6', '#5d7355', '#d8cfb6', '#7b5a3c', '#6a7785'][(q >> 1) * 3 % 7];
        S.k.cyl(...c, .048, .048, b, b + tall, tin, { seg: 7 });
      }
      else if (kind === 'books') B(a + s, .1, b, b + .2 + q % 3 * .04, ['#8c3b32', '#2e4a5e', '#c9b48a', '#4a5a3a'][q % 4]);
      else { B(a + s, .07, b, b + .2, ['#1f3a28', '#3a1d1d', '#1d2a22', '#6a5a2a'][q % 4]); B(a + s + .022, .026, b + .2, b + .3, '#2a1a16'); }
    }
  }
}
export const pool = (S, col = '#ffd39a', power = .42, i = 0) => { const f = S.F[i]; S.signs.pool(f, f.L / 2, 1.2, f.L * 1.12, 3.4, col, power); };
export const menus = (S, f, at, y = 1.55, d = .06) => { if (S.near) for (const s of at) { S.box(s - .17, s + .17, 0, d - .01, y - .25, y + .25, IRON, { f }); S.signs.board(facing(f, s, y, d), .3, .46, menu, { lit: .6 }); } };
export const glassText = (S, i, p, y, h, lines, lit = .75) => S.signs.board(facing(S.F[i], (p.a + p.b) / 2, y, S.glass + .085), p.b - p.a - .2, h, sheet(lines), { lit });

export const TOMATO = ['#c8323a', '#e07a2a', '#b8261f'], LEMON = ['#f2d02f', '#e8b82a', '#8fa83a'];
export function dress(S, f, q, o = {}) {
  const L = f.L, at = v => { if (typeof v !== 'string') return v < 0 ? L + v : v; const [i, t] = v.split(':').map(Number), p = q.w[i]; return p.a + (p.b - p.a) * t; };
  if (o.fas) { const [col, trim, gild = null, y0 = 3.1, y1 = 3.8, s0 = .08, s1 = L - .08] = o.fas; fascia(S, f, s0, s1, y0, y1, col, trim, { d: .012, gild }); }
  if (o.cor) cornice(S, 3.97, o.cor, 'small');
  if (o.corbel) for (const s of o.on || [.1, -.1]) bracket(S, f, at(s), 3.4, 3.94, o.corbel, { w: .18 });
  if (o.pier) piers(S, f, between(q.P, 0, L), { col: o.pier, w: .2 });
  if (o.pan) panels(S, f, q.w.filter(p => p.t === 'w'), .08, (o.sill || .55) - .09, ...o.pan);
  if (o.glow) { const [w, h = 1.1, y = 3.5, d = .022, power = .6] = o.glow; S.signs.halo(facing(f, L / 2, y, d), w, h, '#ffd9a0', power); }
  if (o.drain != null) drain(S, f, at(o.drain), 3.98, o.pipe);
  if (o.meters) meters(S, f, at(o.meters[0]), o.meters[1]);
  if (o.tins) tins(S, f, at(o.tins[0]), o.tins[2] || .16, { n: o.tins[1], ...(o.reds ? { red: o.reds } : {}) });
  for (const s of o.clay || []) clay(S, f, at(s), .27, { r: .16 + Math.abs(s * 7 % 3) * .015, tall: .4 + Math.abs(s * 5 % 3) * .07 });
  if (o.crate) crates(S, f, at(o.crate[0]), .06, o.crate[1], o.crate[2]);
  if (o.bench !== undefined) { const p = q.w[o.bench]; bench(S, f, p.a + .12, p.b - .12, .1, o.wood); }
}
