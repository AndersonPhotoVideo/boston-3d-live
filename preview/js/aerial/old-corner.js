import { SURF, beam, circle, tidy } from './kit.js';
import { nightOnly } from './hub.js';
import { Glasshouse, rgb } from './glasshouse.js';
import { Shop, paint, facing, along, front, xyz, CAFE, CASES, SHELVES, rect, rim } from './northend-parts.js';

const HALL = [[-154.1, 248.3], [-147, 228.6], [-130.8, 236.1], [-137.7, 254]], STORE = [[-120.9, 250.8], [-125, 258.1], [-137.7, 254], [-134.1, 244.4]], HOUSE = [[-134.1, 244.4], [-130.8, 236.1], [-116.3, 242.5], [-120.9, 250.8]];
const LINE = [HALL[0], HALL[3], STORE[1], STORE[0], HOUSE[2]];
const brick = '#a86047', brickOld = '#96523f', brickHall = '#ad674c', trim = '#8d7f76', slate = '#7d7d7a', timber = '#4b4a48', lead = '#5f6466';
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], one = () => 0;

function masonry(S, i, y0, y1, ops, col, { s0 = 0, s1 = S.F[i].L, inset = one, cuts = [] } = {}) {
  const k = S.k, f = S.F[i], D = S.D, n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], P = (s, y, d = 0) => xyz(f, s, d, y), neg = v => v.map(c => -c);
  const ys = [...new Set([y0, y1, ...cuts, ...ops.flatMap(o => [o[2], o[3]])])].filter(y => y >= y0 && y <= y1).sort((a, b) => a - b);
  for (let j = 0; j < ys.length - 1; j++) {
    const a = ys[j], b = ys[j + 1], m = (a + b) / 2, holes = ops.filter(o => m > o[2] && m < o[3]).sort((p, q) => p[0] - q[0]);
    let p = [s0 + inset(a), s0 + inset(b)];
    for (const h of [...holes, null]) { const q = h ? [h[0], h[0]] : [s1 - inset(a), s1 - inset(b)]; if (q[0] - p[0] > .005 || q[1] - p[1] > .005) k.poly([P(p[0], a), P(q[0], a), P(q[1], b), P(p[1], b)], col, SURF.BRICK, n); if (h) p = [h[1], h[1]]; }
  }
  for (const [a, b, c, e] of ops) {
    k.poly([P(a, c), P(a, c, -D), P(a, e, -D), P(a, e)], col, SURF.BRICK, u); k.poly([P(b, c), P(b, c, -D), P(b, e, -D), P(b, e)], col, SURF.BRICK, neg(u));
    k.poly([P(a, e), P(b, e), P(b, e, -D), P(a, e, -D)], col, 0, [0, -1, 0]); k.poly([P(a, c), P(b, c), P(b, c, -D), P(a, c, -D)], trim, 0, [0, 1, 0]);
  }
}
function sash(S, i, [a, b, c, e], { cols = 3, rows = 4, frame = trim, lintel = null, arch = 0, seed = 1 } = {}) {
  const k = S.k, f = S.F[i], d = -S.D + .01, box = (s0, s1, y0, y1, d0 = d, d1 = d + .08) => S.box(s0, s1, d0, d1, y0, y1, frame, { f });
  k.wall(f.at(a, d), f.at(b, d), c, e, { wall: frame, glass: '#3b4850', refl: .3, bay: b - a, floor: e - c, win: [.97, .97], recess: .02, bars: [0, 0], seed });
  if (!S.mid) return;
  box(a, a + .1, c, e, d, .03); box(b - .1, b, c, e, d, .03); box(a, b, e - .1, e, d, .03); S.box(a - .08, b + .08, d, .1, c - .1, c, frame, { f });
  box(a, b, (c + e) / 2 - .04, (c + e) / 2 + .04);
  if (lintel) S.box(a - .2, b + .2, -.02, .03, e, e + .26, lintel, { f, finish: SURF.BROWNSTONE });
  if (arch) { const P = []; for (let q = 0; q <= 8; q++) { const t = q / 8; P.push(xyz(f, a + (b - a) * t, .035, e + arch * Math.sin(Math.PI * t) - .02)); } P.push(xyz(f, b, .035, e - .1), xyz(f, a, .035, e - .1)); k.poly(P, frame, 0, [f.n[0], 0, f.n[1]]); }
  if (!S.near) return;
  for (let q = 1; q < cols; q++) { const s = a + (b - a) * q / cols; box(s - .013, s + .013, c, e, d, d + .045); }
  for (let q = 1; q < rows; q++) if (q * 2 !== rows) { const y = c + (e - c) * q / rows; box(a, b, y - .013, y + .013, d, d + .045); }
}
function boxed(S, i, a, b, y0, y1, { out = .5, cols = 5, rows = 4, frame = timber, theme = CAFE[2], base = true, bracket = true } = {}) {
  const f = S.F[i], g = S.glass, bx = (s0, s1, d0, d1, y, z, c = frame, o = {}) => S.box(s0, s1, d0, d1, y, z, c, { f, ...o });
  S.glass = out - .1; S.window(i, [a, b, y0, y1], { frame, theme, cols: S.near ? cols : 2, w: .05, t: .06 }); S.glass = g;
  bx(a - .1, a, -.05, out, y0 - .1, y1 + .1); bx(b, b + .1, -.05, out, y0 - .1, y1 + .1); bx(a - .16, b + .16, -.05, out + .1, y1 + .02, y1 + .2, frame); bx(a - .12, b + .12, -.05, out + .07, y0 - .14, y0, frame);
  if (S.near) for (let q = 1; q < rows; q++) { const y = y0 + (y1 - y0) * q / rows; bx(a, b, out - .1, out - .05, y - .016, y + .016); }
  if (S.mid && bracket) for (const s of [a + .2, (a + b) / 2, b - .2]) { bx(s - .07, s + .07, -.02, out * .7, y0 - .3, y0 - .14); bx(s - .07, s + .07, -.02, out * .35, y0 - .5, y0 - .3); }
}
function dormer(k, f, s, d0, y0, w, h, deep, { face = '#a98a80' } = {}) {
  const P = (a, d, y) => xyz(f, s + a, d, y), n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], r = h + w * .42, o = .14;
  k.poly([P(-w / 2, d0, y0), P(w / 2, d0, y0), P(w / 2, d0, y0 + h), P(0, d0, y0 + r), P(-w / 2, d0, y0 + h)], face, SURF.CLAPBOARD, n);
  k.wall(f.at(s - w * .28, d0 + .02), f.at(s + w * .28, d0 + .02), y0 + .18, y0 + h - .02, { wall: trim, glass: '#3b4850', refl: .3, bay: w * .56, floor: h - .2, win: [.84, .9], recess: .04, bars: [2, 3] });
  for (const e of [-1, 1]) {
    k.poly([P(e * w / 2, d0, y0), P(e * w / 2, d0 - deep, y0), P(e * w / 2, d0 - deep, y0 + h), P(e * w / 2, d0, y0 + h)], face, SURF.CLAPBOARD, u.map(q => q * e));
    k.poly([P(e * (w / 2 + o), d0 + o, y0 + h - o * .84), P(e * (w / 2 + o), d0 - deep - .6, y0 + h - o * .84), P(0, d0 - deep - .6, y0 + r + .04), P(0, d0 + o, y0 + r + .04)], slate, SURF.SLATE, [u[0] * e * .42, .5, u[2] * e * .42]);
  }
  if (k.lod === 0) for (const e of [-1, 1]) beam(k, P(e * (w / 2 + o), d0 + o, y0 + h - o * .84), P(0, d0 + o, y0 + r + .04), .1, trim);
}
const pepper = (c, x, y, r) => {
  c.fillStyle = '#f3e7d2'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#5a1a12'; c.beginPath(); c.arc(x, y, r * .88, 0, 7); c.fill();
  c.fillStyle = '#e9d9bd'; c.beginPath(); c.moveTo(x - r * .1, y - r * .58); c.quadraticCurveTo(x + r * .75, y - r * .35, x + r * .22, y + r * .22); c.quadraticCurveTo(x - r * .1, y + r * .55, x - r * .5, y + r * .55); c.quadraticCurveTo(x + r * .02, y + r * .1, x - r * .22, y - r * .22); c.closePath(); c.fill();
};
const lozenge = (c, W, H) => {
  const pill = (m, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(m, m + H * .1, W - 2 * m, H * .8 - 2 * m, H * .2); c.fill(); };
  pill(0, '#ece3d2'); pill(H * .05, '#a81a14'); pepper(c, H * .5, H * .5, H * .46); paint(c, 'fjalla', 'CHIPOTLE', W * .59, H * .51, H * .42, W * .7, '#fbf4e6', { track: .06 });
};
function chipotle(S, i, s) {
  const G = S.signs, f = S.F[i];
  S.box(s - 1.45, s + 1.35, 0, .14, 4.06, 4.66, '#4d120e', { f }); G.board(facing(f, s, 4.36, .16), 3, .86, lozenge, { lit: 1 });
  G.board(facing(f, s + 2.05, 4.36, .02), 1.15, .6, (c, W, H) => { paint(c, 'fira', 'MEXICAN', W * .5, H * .28, H * .3, W * .94, '#f6f1e6'); paint(c, 'fira', 'GRILL', W * .34, H * .74, H * .3, W * .6, '#f6f1e6'); }, { lit: .9 });
}
function quoins(S, i, side, y1) {
  if (!S.mid) return; const f = S.F[i];
  for (let y = .05, q = 0; y < y1 - .3; y += .42, q++) { const w = q % 2 ? .34 : .56; S.box(side ? f.L - w : 0, side ? f.L : w, 0, .045, y, y + .37, brickOld, { f, finish: SURF.BRICK }); }
}
const pipe = (S, i, s, y1) => { if (!S.mid) return; const f = S.F[i], c = f.at(s, .1); S.k.cyl(c[0], c[1], .055, .055, 0, y1, lead, { seg: 6, metal: true }); S.box(s - .12, s + .12, .02, .22, y1, y1 + .26, lead, { f, metal: true }); };

function gambrel(k, S) {
  const f = S.F[1], g = S.F[2], L = f.L, E = 7.9, M = 11.9, R = 12.8, mid = L / 2, prof = [[0, E], [4.1, M], [mid, R], [L - 4.1, M], [L, E]];
  const inset = y => y <= E ? 0 : y <= M ? 4.1 * (y - E) / (M - E) : 4.1 + (mid - 4.1 - .02) * (y - M) / (R - M);
  const back = s => { const a = mix(STORE[3], STORE[0], Math.min(1, Math.max(0, s / L))); return a; }, w = .47, win = (c, y0, y1) => [c - w, c + w, y0, y1];
  const top = [.1, .28, .47, .66, .86].map(t => win(L * t, 5.05, 7.05)), third = [.27, .47, .67].map(t => win(L * t, 8.5, 10.3)), attic = [[L * .47 - .4, L * .47 + .4, 10.95, 12.1]];
  const shop = [[.55, 1.6, 0, 2.95], [2.75, 5.15, .95, 3.15], [5.85, 8.25, .95, 3.15], [9.35, 11.4, 0, 3.15]];
  masonry(S, 1, 0, R, [...shop, ...top, ...third, ...attic], brick, { inset, cuts: [E, M] });
  [...top, ...third, ...attic].forEach((o, q) => sash(S, 1, o, { seed: q }));
  S.door(1, shop[0], { frame: timber, theme: CAFE[4], leaves: 1, h: 2.2, kick: 1.3, solid: '#55534f' }); S.door(1, shop[3], { frame: timber, theme: CAFE[1], leaves: 2, h: 2.3, kick: .9, solid: '#55534f' });
  boxed(S, 1, ...shop[1]); boxed(S, 1, ...shop[2]);
  const g2 = [.17, .5, .83].map(t => win(g.L * t, 5.05, 7.05)), a = .95, b = g.L - .75, dm = (a + b) / 2, gs = [[a, dm - .75, .95, 3.2], [dm - .6, dm + .6, 0, 3.2], [dm + .75, b, .95, 3.2]];
  masonry(S, 2, 0, E, [...gs, ...g2], brick); g2.forEach((o, q) => sash(S, 2, o, { seed: 9 + q }));
  boxed(S, 2, ...gs[0]); boxed(S, 2, ...gs[2]); S.door(2, gs[1], { frame: timber, theme: CAFE[1], leaves: 1, h: 2.3, kick: .9, solid: '#55534f' }); S.box(a - .3, b + .3, -.05, .62, 3.38, 3.5, '#a7a29a', { f: g });
  if (S.mid) {
    for (const [i, ys, s0, s1] of [[1, [3.72, 7.55], .1, L - .1], [2, [3.72], 0, g.L]]) for (const y of ys) { S.box(s0, s1, 0, .05, y, y + .22, brickOld, { f: S.F[i], finish: SURF.BRICK }); }
    S.box(3.2, L - 3.2, 0, .05, 10.5, 10.68, brickOld, { f, finish: SURF.BRICK });
    for (const o of top.concat(third)) S.box(o[0] - .12, o[1] + .12, 0, .012, o[3], o[3] + .22, '#a45f4b', { f, finish: SURF.BRICK });
    for (const o of g2) S.box(o[0] - .12, o[1] + .12, 0, .012, o[3], o[3] + .22, '#a45f4b', { f: g, finish: SURF.BRICK });
  }
  quoins(S, 1, 0, E); quoins(S, 1, 1, E); quoins(S, 2, 0, E);
  const pt = (s, y, o) => { const c = f.at(s, o); return [c[0], y, c[1]]; }, far = (s, y) => { const c = back(s); return [c[0], y, c[1]]; };
  for (let q = 0; q < 4; q++) {
    const [a0, y0] = prof[q], [a1, y1] = prof[q + 1], lift = .12, e0 = q === 0 ? -.28 : a0, e1 = q === 3 ? L + .28 : a1, z0 = q === 0 ? y0 - .27 : y0, z1 = q === 3 ? y1 - .27 : y1, dy = y1 - y0, run = a1 - a0;
    k.poly([pt(e0, z0 + lift, .16), pt(e1, z1 + lift, .16), far(e1, z1 + lift), far(e0, z0 + lift)], slate, SURF.SLATE, [-f.u[0] * dy, run, -f.u[1] * dy]);
    if (S.mid) beam(k, pt(e0, z0 + .02, .1), pt(e1, z1 + .02, .1), .2, '#94736a');
  }
  if (S.mid) { S.box(-.1, g.L, 0, .3, E - .24, E - .02, timber, { f: g }); for (const t of [.3, .68]) dormer(k, g, g.L * t, -.7, 8.55, 1.35, 1.25, 1.6); }
  k.poly([...prof.map(([s, y]) => far(s, y)), far(L, 0), far(0, 0)], brickOld, SURF.BRICK, [-f.n[0], 0, -f.n[1]]);
  chipotle(S, 1, 5.3); chipotle(S, 2, 3.6);
  const p = .28; S.box(p - .03, p + .03, 0, 1.1, 4.42, 4.48, '#222', { f: g, metal: true });
  for (const d of [1, -1]) S.signs.board(along(g, p + d * .05, 3.92, .62, d), .92, .92, (c, W, H) => { c.fillStyle = '#e9dfcc'; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, 7); c.fill(); c.fillStyle = '#a81a14'; c.beginPath(); c.arc(W / 2, H / 2, W * .47, 0, 7); c.fill(); pepper(c, W / 2, H / 2, W * .3); }, { lit: .9 });
}

function cunningham(k, S) {
  const f = S.F[3], L = f.L, w = .52, row = (y0, y1) => [.19, .5, .81].map(t => [L * t - w, L * t + w, y0, y1]), a = row(4.85, 6.75), b = row(7.95, 9.45), shop = [[.55, 3.5, .8, 3.3], [3.75, 5.75, 0, 3.3], [6, L - .55, .8, 3.3]], E = 10.1, R = 13.1;
  masonry(S, 3, 0, E, [...shop, ...a, ...b], brickHall); a.forEach((o, q) => sash(S, 3, o, { arch: .2, frame: '#5d625f', seed: q + 2 })); b.forEach((o, q) => sash(S, 3, o, { rows: 2, cols: 3, frame: '#5d625f', seed: q + 5 }));
  S.window(3, shop[0], { frame: '#5a544c', theme: CAFE[0], cols: 3, bar: 2.5 }); S.window(3, shop[2], { frame: '#5a544c', theme: CAFE[0], cols: 3, bar: 2.5 }); S.door(3, shop[1], { frame: '#3f3a34', theme: CAFE[1], leaves: 2, h: 2.4 });
  S.box(.4, L - .4, 0, .14, 3.32, 3.5, '#5a544c', { f }); if (S.mid) for (const y of [4.25, 7.25]) S.box(.3, L - .3, 0, .05, y, y + .2, brickOld, { f, finish: SURF.BRICK });
  S.signs.words(facing(f, 1.05, 3.86, 0), 'fjalla', 'DIG', { h: .42, depth: .06, col: '#f3efe6', lit: 1 });
  S.box(-.05, L + .05, 0, .3, E - .22, E, '#4c5254', { f });
  const bk = [HOUSE[0], HOUSE[1]], pt = (s, y, o = .24) => { const c = f.at(s, o); return [c[0], y, c[1]]; }, far = (t, d, y) => { const c = mix(f.at(t * L), mix(bk[0], bk[1], t), d); return [c[0], y, c[1]]; }, n = [f.n[0] * .4, .8, f.n[1] * .4];
  k.poly([pt(-.05, E), pt(L + .05, E), far(1, .5, R), far(0, .5, R)], slate, SURF.SLATE, n); k.poly([far(1, 1, E), far(0, 1, E), far(0, .5, R), far(1, .5, R)], slate, SURF.SLATE, [-n[0], n[1], -n[2]]);
  for (const t of [0, 1]) k.poly([pt(t * L, 0, 0), far(t, 1, 0), far(t, 1, E), far(t, .5, R), pt(t * L, E, 0)], brickOld, SURF.BRICK, [f.u[0] * (t ? 1 : -1), 0, f.u[1] * (t ? 1 : -1)]);
  k.wall(bk[1], bk[0], 0, E, { wall: brickOld, finish: SURF.BRICK, glass: '#3b4850', bay: 3, floor: 3.3, win: [.34, .5], recess: .15, bars: [1, 1] });
  if (S.mid) { for (const t of [.36, .74]) dormer(k, f, L * t, -1.1, 10.55, 1.35, 1.2, 2.2, { face: '#6b7173' }); const c = mix(f.at(.5), bk[0], .5); k.box(c[0], c[1], 1.2, .8, E, 15, brickHall, { rot: f.rot + 1.57, finish: SURF.BRICK }); k.box(c[0], c[1], 1.35, .95, 15, 15.2, '#8a8780', { rot: f.rot + 1.57 }); }
}

function hall(k, S) {
  const f = S.F[0], L = f.L, X = 5.7, E = 10.1, w = .5;
  const left = [.17, .5, .83].map(t => X * t), right = [0, 1, 2, 3, 4, 5].map(q => X + 1 + q * (L - X - 2) / 5), at = (l, y0, y1) => l.map(s => [s - w, s + w, y0, y1]);
  const A = at(left, 4.7, 6.8), B = at(left, 7.75, 9.35), D = at(right, 4.6, 6.4), F = at(right, 7.4, 9.05);
  const gift = [[.45, 2.05, .75, 3.05], [2.2, 3.55, 0, 3.05], [3.7, 5.3, .75, 3.05]], shop = [[X + .45, X + 1.5, 0, 2.9], [X + 1.7, X + 6.3, .75, 2.9], [X + 6.8, X + 8.3, .7, 2.9], [X + 8.55, X + 9.75, 0, 2.9], [X + 10, L - .35, .7, 2.9]];
  masonry(S, 0, 0, E + .35, [...gift, ...A, ...B], brickHall, { s1: X }); masonry(S, 0, 0, E - .35, [...shop, ...D, ...F], '#b06a4f', { s0: X });
  [...A, ...B].forEach((o, q) => sash(S, 0, o, { frame: '#b39a90', lintel: q < 3 ? '#8a6a5c' : null, seed: q })); [...D, ...F].forEach((o, q) => sash(S, 0, o, { frame: '#8a8178', seed: q + 7 }));
  boxed(S, 0, ...gift[0], { cols: 4, frame: '#4a2f2a', theme: CASES[1], bracket: false }); boxed(S, 0, ...gift[2], { cols: 4, frame: '#4a2f2a', theme: CASES[2], bracket: false }); S.door(0, gift[1], { frame: '#4a2f2a', theme: CASES[0], leaves: 2, h: 2.2, kick: .6 }); S.box(.25, 5.5, 0, .6, 3.2, 3.42, '#4a2f2a', { f });
  S.box(X + .3, X + 6.45, 0, .12, 2.92, 3.3, timber, { f }); S.box(X + 6.6, L - .2, 0, .12, 2.92, 3.3, '#b5b1a8', { f, finish: SURF.GRANITE });
  if (S.mid) { for (const s of [X + 6.7, X + 8.42, X + 9.87, L - .28]) S.box(s - .11, s + .11, 0, .1, 0, 2.92, '#b5b1a8', { f, finish: SURF.GRANITE }); S.box(X + 1.6, X + 6.4, 0, .08, .1, .7, '#55534f', { f }); }
  S.door(0, shop[0], { frame: timber, theme: CAFE[4], leaves: 1, h: 2.2, kick: 1 }); S.window(0, shop[1], { frame: timber, theme: CAFE[3], cols: 4 }); S.window(0, shop[2], { frame: timber, theme: CAFE[3], cols: 1 }); S.door(0, shop[3], { frame: timber, theme: CAFE[3], leaves: 1 }); S.window(0, shop[4], { frame: timber, theme: CAFE[3], cols: 1 });
  S.box(-.05, X, 0, .28, E + .1, E + .35, lead, { f }); S.box(X, L, 0, .32, E - .6, E - .35, lead, { f }); pipe(S, 0, X, E - .4); pipe(S, 0, L - .1, 7.4);
  const wall = { wall: brickOld, finish: SURF.BRICK, glass: '#3b4850', bay: 3.2, floor: 3.3, win: [.34, .5], recess: .15, bars: [1, 1] };
  k.wall(HALL[1], HALL[0], 0, E, wall); k.wall(HALL[2], HALL[1], 0, E, wall); k.wall(HALL[3], HALL[2], 0, E, { ...wall, blank: true });
  const pt = (s, y) => { const c = f.at(s, .2); return [c[0], y, c[1]]; }; k.poly([pt(0, E + .3), pt(L, E - .4), [HALL[2][0], E + 1.2, HALL[2][1]], [HALL[1][0], E + 1.2, HALL[1][1]]], '#5f6263', SURF.SLATE, [f.n[0] * .06, 1, f.n[1] * .06]);
  for (const [p, q] of [[HALL[1], HALL[0]], [HALL[2], HALL[1]]]) k.wall(p, q, E, E + 1.2, brickOld);
  if (S.mid) for (const t of [.3, .62]) { const c = mix(mix(HALL[0], HALL[3], t), mix(HALL[1], HALL[2], t), .55); k.box(c[0], c[1], 2.2, 1.6, E, E + 2.2, '#9b9c98', { rot: f.rot }); }
}

const EDGE = [[-160.9, 298.8], ...[1, 2, 3, 4].map(q => mix([-160.9, 298.8], [-164.2, 270.3], q / 5)), [-164.2, 270.3], [-165.4, 264.7], [-168, 259.5], [-172, 255.3], [-177, 252.3], [-180.1, 251.3]];
const BANK = [...EDGE, [-193.1, 284.3]];
const WALLS = EDGE.slice(1).map((b, i) => front(EDGE[i], b));
const offset = d => EDGE.map((p, i) => { const a = WALLS[Math.max(0, i - 1)].n, b = WALLS[Math.min(WALLS.length - 1, i)].n, t = d / (1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * t, p[1] + (a[1] + b[1]) * t]; });
const GLASS = offset(-3.3), COLS = offset(-.75), FLOORS = [.35, 5, 8.7, 12.4, 16.2], conc = '#d9ccb8', concDark = '#bfb29e';
const wag = (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f7fc1'; c.fillRect(0, H * .72, W, H * .28); c.save(); c.translate(W * .52, H * .36); c.rotate(-Math.PI / 2); paint(c, 'fira', 'Walgreens', 0, 0, W * .5, H * .62, '#d8232e', { skew: .22 }); c.restore(); };

function pharmacy(k) {
  const mid = k.lod < 2, near = k.lod === 0, G = new Glasshouse(k, .95), S = new Shop(k, GLASS, .3), n = GLASS.length - 1, T = k.T;
  const pale = rgb(T, '#8f8c84'), lit = rgb(T, '#fff6df'), dim = rgb(T, '#57564f'), floor = rgb(T, '#6f6a60'), deep = offset(-10.5);
  k.cap(BANK, .02, '#a79f92', SURF.GRANITE);
  for (let i = 0; i < n; i++) {
    const a = GLASS[i], b = GLASS[i + 1], c = deep[i], d = deep[i + 1], f = front(a, b), P = (p, y) => [p[0], y, p[1]];
    for (let q = 0; q < 4; q++) {
      const y0 = FLOORS[q], y1 = FLOORS[q + 1] - .55;
      G.room([P(c, y0), P(d, y0), P(d, y1), P(c, y1)], q ? pale : dim); G.room([P(a, y1), P(b, y1), P(d, y1), P(c, y1)], pale); G.room([P(a, y0), P(b, y0), P(d, y0), P(c, y0)], floor);
      if (mid) for (const t of [.2, .5, .8]) { const p = mix(a, b, t - .03), r = mix(a, b, t + .03), s = mix(c, d, t - .03), v = mix(c, d, t + .03); G.room([P(mix(p, s, .08), y1 - .04), P(mix(r, v, .08), y1 - .04), P(mix(r, v, .9), y1 - .04), P(mix(p, s, .9), y1 - .04)], lit); }
      G.pane([P(a, y0), P(b, y0), P(b, y1), P(a, y1)], 'clear');
      if (mid) for (let m = 0; m <= 3; m++) S.box(f.L * m / 3 - .04, f.L * m / 3 + .04, -.06, .08, y0, y1, '#4a4742', { f, metal: true });
      if (near) for (const y of q ? [y0 + 1.05] : [1.1, 2.75]) S.box(0, f.L, -.05, .07, y - .035, y + .035, '#4a4742', { f, metal: true });
    }
    if (mid) for (let r = 0; r < 3; r++) for (const t of [.27, .73]) { const p = mix(mix(a, b, t), mix(c, d, t), .28 + r * .2); G.crate(p[0], p[1], 1.9, .5, .35, 2.1, rgb(T, ['#c9c3b2', '#b7c7d2', '#d3b9a6'][(r + i) % 3]), { rot: f.rot }); }
    if (near) for (let r = 0; r < 3; r++) for (const t of [.27, .73]) for (let h = 0; h < 3; h++) { const p = mix(mix(a, b, t), mix(c, d, t), .28 + r * .2 - .038); G.crate(p[0], p[1], 1.8, .06, .6 + h * .5, .9 + h * .5, rgb(T, ['#8f3a35', '#3c6382', '#a08a45', '#4f7355', '#a7a398'][(r * 2 + h + i) % 5]), { rot: f.rot }); }
    for (let q = 1; q < 5; q++) S.box(0, f.L, -.5, .22, FLOORS[q] - .55, FLOORS[q], conc, { f, finish: SURF.GRANITE });
    S.box(0, f.L, -.3, .16, 0, .35, concDark, { f, finish: SURF.GRANITE });
  }
  for (let i = 0; i < n; i++) { const f = WALLS[i]; k.poly([xyz(f, 0, 0, 16.2), xyz(f, f.L, 0, 16.2), xyz(f, f.L, 0, 20.4), xyz(f, 0, 0, 20.4)], conc, SURF.GRANITE, [f.n[0], 0, f.n[1]]); }
  k.cap([...EDGE, ...offset(-3.6).reverse()], 16.2, concDark, SURF.GRANITE, true);
  k.wall(BANK[BANK.length - 1], EDGE[0], 0, 20.4, { wall: conc, finish: SURF.GRANITE, blank: true }); k.wall(EDGE[EDGE.length - 1], BANK[BANK.length - 1], 0, 20.4, { wall: conc, finish: SURF.GRANITE, blank: true });
  k.cap(BANK, 19.6, '#777a78'); if (mid) k.sweep(EDGE, 19.9, [[0, .5], [-.7, .5], [-.7, -.3]], conc, { finish: SURF.GRANITE, closed: false });
  k.prism([[-186.8, 270.5], [-181, 272], [-178, 278], [-179.5, 288.5], [-190.4, 283.4]], 19.6, 23, { wall: '#a39a8b', finish: SURF.GRANITE, blank: true }, '#6f7270');
  if (mid) { const g = [[-172, 262], [-169, 268], [-168, 275], [-167.5, 283], [-167, 290]]; g.forEach(p => k.box(p[0], p[1], 1.6, 3.6, 19.6, 20.1, '#56636a', { rot: -.1 })); }
  COLS.forEach((p, i) => {
    const e = GLASS[i], L = Math.hypot(e[0] - p[0], e[1] - p[1]), rot = Math.atan2(p[1] - e[1], p[0] - e[0]), v = [(p[0] - e[0]) / L, (p[1] - e[1]) / L], on = d => [p[0] + v[0] * d, p[1] + v[1] * d];
    k.cyl(p[0], p[1], .43, .43, 0, 16.2, conc, { seg: 18, finish: SURF.GRANITE, cap: false });
    if (!mid) return;
    for (const y of [5, 8.7, 12.4]) { const c = on(-L / 2), o = on(.52); k.box(c[0], c[1], L, .42, y - .85, y - .1, conc, { rot, finish: SURF.GRANITE, bottom: true }); k.box(o[0], o[1], .5, .62, y - .95, y, conc, { rot, finish: SURF.GRANITE, bottom: true }); if (near) for (const h of [y - 1.6, y + .65]) k.cyl(p[0], p[1], .45, .45, h, h + .04, concDark, { seg: 18, cap: false }); }
    const c = on(-L / 2 + .3), o = on(.35); k.box(c[0], c[1], L + 1, .5, 15, 16.2, conc, { rot, finish: SURF.GRANITE, bottom: true }); k.box(o[0], o[1], .8, .72, 14.2, 15.3, conc, { rot, finish: SURF.GRANITE, bottom: true });
  });
  const word = (i, h, y, d) => { const f = S.F[i]; S.box(.5, f.L - .5, .1, .34, y - .5, y + .5, '#f4f2ec', { f }); S.signs.words(facing(f, f.L / 2, y, .35), 'fira', 'Walgreens', { h, w: f.L - 1.3, skew: .22, depth: d, col: '#d8232e', lit: 1 }); };
  word(2, .58, 3.45, .08); word(8, .58, 3.45, .08);
  for (const i of [2, 8]) if (mid) { const f = S.F[i], m = f.L / 2; for (const s of [m - 1, m, m + 1]) S.box(s - .05, s + .05, .05, .14, .1, 2.7, '#c9cccb', { f, metal: true }); S.box(m - 1, m + 1, .05, .14, 2.62, 2.75, '#c9cccb', { f, metal: true }); S.signs.pool(f, m, 1.4, 6, 3, '#e8eeff', .5); }
  for (const i of [1, 3, 5, 7, 9]) { const f = front(COLS[i], COLS[Math.min(i + 1, n)]), g = WALLS[Math.min(i, n - 1)], p = { o: [COLS[i][0] + g.n[0] * .98, 7, COLS[i][1] + g.n[1] * .98], r: g.u, n: g.n }; S.signs.board(p, .85, 4.4, wag, { lit: .45 }); }
  for (const i of [6, 7, 9]) S.signs.words(facing(S.F[i], S.F[i].L / 2, 1.75, .12), 'fira', 'Pharmacy', { h: .3, depth: .02, col: '#ffffff', lit: .9 });
  G.finish(); S.done();
  if (mid) { k.bulbs(COLS.slice(0, -1).map((p, i) => [...((q) => [q[0], 16.1, q[1]])(mix(mix(p, COLS[i + 1], .5), mix(GLASS[i], GLASS[i + 1], .5), .4)), '#ffe9c4']), .12, 2.2); nightOnly(k); }
}

export const oldCorner = [
  { name: 'Old Corner Bookstore', home: 'civic', wide: true, ghost: true, height: 13.5, outline: [STORE, HALL, HOUSE], error: [.1, .6, 2.6], build(k) { const S = new Shop(k, LINE, .235); gambrel(k, S); cunningham(k, S); hall(k, S); S.done(); } },
  { name: '24 School Street (Boston Five Cents Savings Bank)', home: 'civic', wide: true, ghost: true, open: true, height: 23, outline: [BANK], error: [.12, .7, 3],
    walls: [[...offset(-3.1), BANK[BANK.length - 1]], ...COLS.map(p => circle(p[0], p[1], .5, 6))], build: pharmacy },
];
