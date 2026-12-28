import { SURF, beam, disc, inset } from './kit.js';
import { Frame } from './stonework.js';
import { rod } from './wall-parts.js';
import { face, pane } from './shop-parts.js';
import { front, xyz, slab, opening, hood, panel, pier, teeth, curve, within } from './ogive-parts.js';

const F = new Frame([-289.6, 167.4], 42.1), at = (u, n) => F.xz(u, n), W = (u0, n0, u1, n1) => front(at(u0, n0), at(u1, n1));
const granite = '#7f8284', dressed = '#96989a', dark = '#8d8c86', brick = '#97462b', deep = '#823b28', slate = '#5c6068', copper = '#829a90', red = '#561b1e', iron = '#25272a', stain = '#46303a';
const G = SURF.RUSTIC, A = SURF.ASHLAR, B = SURF.BRICK;
const L = -11.25, R = 13.05, S0 = -17.7, N1 = 21.2, FR = -24.2, AX = .9, EAVE = 13.6, RIDGE = 25.4, K = (RIDGE - EAVE) / (R - AX), BAY = -5, TW = 4.95;
const top = u => RIDGE - Math.abs(u - AX) * K;
const glazing = (k, f, s, y, w, h, d, glass, bars, o = {}) => k.wall(f.at(s - w / 2, d), f.at(s + w / 2, d), y, y + h, { wall: '#4d5054', glass, refl: .2, bay: w, floor: h, win: [.95, .97], recess: .08, bars, ...o });
const band = (k, f, s0, s1, y0, y1, d = .1, colour = brick, finish = B, d0 = 0) => slab(k, f, s0, s1, d0, d, y0, y1, colour, { finish, bottom: d > .05 });
const belt = (k, q, a, b, colour = brick, finish = B, cap = colour) => { k.prism(q, a, b, { wall: colour, finish, blank: true }, cap); if (a > 1 && k.lod < 2) k.cap(q, a, colour, 0, true); };
const ring = (u0, u1, n0, n1) => F.ring([[u0, n0], [u1, n0], [u1, n1], [u0, n1]]);
const oct = (u0, u1, n0, n1, c) => F.ring([[u0 + c, n0], [u1 - c, n0], [u1, n0 + c], [u1, n1 - c], [u1 - c, n1], [u0 + c, n1], [u0, n1 - c], [u0, n0 + c]]);

function roofs(k) {
  const o = .42, plane = (pts, sx) => { const v = F.dir(sx * K, 0); k.poly(pts.map(([u, n]) => F.p(u, n, top(u))), slate, SURF.SLATE, [v[0], 1, v[1]]); };
  const S = S0 - .18, N = N1 + .16;
  plane([[L - o, S], [AX, S], [AX, N], [L - o, N]], -1);
  plane([[BAY - .4, FR - .16], [AX, FR - .16], [AX, S], [BAY - .4, S]], -1);
  plane([[AX, FR - .16], [TW + .3, FR - .16], [TW + .3, -17], [AX, -17]], 1);
  plane([[AX, -17], [R + o, -17], [R + o, N], [AX, N]], 1);
  if (k.lod > 1) return;
  for (const s of [-1, 1]) {
    const v = F.dir(s * K, 0), e = AX + s * .34;
    k.poly([F.p(e, FR - .2, top(e) + .06), F.p(e, N + .03, top(e) + .06), F.p(AX, N + .03, RIDGE + .1), F.p(AX, FR - .2, RIDGE + .1)], copper, SURF.COPPER, [v[0], 1, v[1]]);
  }
  for (const [n, u0, u1, g] of [[N1 + .1, L - .3, R + .3, 1], [FR - .1, BAY - .3, TW, -1], [S0 - .1, L - .3, BAY, -1]]) for (const s of [-1, 1]) {
    const e = s < 0 ? u0 : u1, a = s < 0 && u1 < AX ? u1 : AX;
    if (s > 0 && u1 < AX) continue;
    beam(k, F.p(e, n, top(e) - .1), F.p(a, n, top(a) - .1), .2, '#7c8b85', { finish: SURF.COPPER });
  }
  if (k.lod) return;
  for (const [u, n0, n1] of [[L + .9, S0 + .6, N1], [-3.6, FR + .6, N1], [R - .9, -16.4, N1], [5.4, -16.4, N1]]) {
    const y = top(u), c = Math.round((n1 - n0) / 1.15);
    for (let i = 0; i <= c; i++) { const n = n0 + (n1 - n0 - .4) * i / c; F.box(k, u - .09, u + .09, n - .05, n + .05, y - .08, y + .17, dark); }
  }
}

function flank(k, f, west) {
  const n = 9, p = 3.9, first = west ? 4.1 : 3.6;
  for (let i = 0; i < n; i++) {
    const c = first + p * i, s0 = i ? c - p / 2 : 0, s1 = i < n - 1 ? c + p / 2 : f.L, high = west && i < 2, sill = high ? 9.1 : 4.5, spring = high ? 9.8 : 9.7, rise = 1.75;
    if (high) k.wall(f.at(s0), f.at(s1), 0, 3.6, { wall: granite, finish: G, blank: true });
    else {
      opening(k, f, { s0, s1, s: c, y0: 0, y1: 3.6, w: 1.2, sill: 1.25, spring: 2.5, rise: .35, depth: .4, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 2 });
      glazing(k, f, c, 1.25, 1.2, 1.7, -.36, '#2b333a', [1, 1]);
      hood(k, f, { s: c, spring: 2.5, w: 1.2, rise: .35, r: .3, d1: .07, colour: brick, finish: B, seg: 2, inner: false });
    }
    opening(k, f, { s0, s1, s: c, y0: 3.6, y1: EAVE, w: 1.5, sill, spring, rise, depth: .45, ledge: false, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 4 });
    glazing(k, f, c, sill, 1.5, spring + rise - sill, -.4, stain, [1, high ? 2 : 7], { refl: .12 });
    hood(k, f, { s: c, spring, w: 1.5, rise, r: .34, d1: .1, foot: sill, colour: brick, finish: B, seg: 4, inner: false });
    slab(k, f, c - 1.1, c + 1.1, -.45, .2, sill - .2, sill, dressed, { finish: A, bottom: true });
    if (!k.lod) for (const e of [-1, 1]) teeth(k, f, c + e * 1.09, sill + .3, spring - .3, e, brick, { d: .1, finish: B });
  }
  for (let i = 0; i <= n; i++) {
    const c = first + p * (i - .5), low = !west || i > 2, end = i === 0 || i === n;
    const s = i === 0 ? .85 : i === n ? f.L - .85 : c, w = end ? 1.7 : .95;
    if (!west && i === 0) continue;
    pier(k, f, s, w, [...(low ? [[0, 1.12], [1, 1.12], [1.12, .98, dressed, A], [3.5, .98], [3.95, .8, dressed, A]] : [[8.4, .8]]), [9.55, .8], [9.95, .8, brick, B], [11.75, .16, dressed, A], [12.3, .16]], granite, G);
  }
  band(k, f, 0, f.L, 9.6, 9.9, .06);
  band(k, f, 0, f.L, 12.3, 12.62, .13); band(k, f, 0, f.L, 12.95, 13.3, .34, deep);
  if (!k.lod) { const c = Math.round(f.L / .62); for (let i = 0; i < c; i++) { const s = f.L * (i + .5) / c; slab(k, f, s - .14, s + .14, 0, .26, 12.62, 12.95, brick, { finish: B, bottom: true }); } }
  slab(k, f, -.1, f.L + .1, .34, .56, 13.02, 13.26, iron, { bottom: true });
  for (const i of [2, 5, 8]) if (k.lod < 2) { const s = first + p * (i - .5) + .62; slab(k, f, s - .07, s + .07, .08, .22, .2, 13.02, west ? '#4b4442' : '#5b3f35'); }
  if (!k.lod) { rod(k, f, [.3, .5, 13.5], [f.L - .3, .5, 13.5], .04, iron); for (let i = 0; i <= 24; i++) rod(k, f, [.3 + (f.L - .6) * i / 24, .5, 13.24], [.3 + (f.L - .6) * i / 24, .5, 13.5], .035, iron); }
}

function rear(k) {
  const f = W(R, N1, L, N1), u = s => R - s, t = s => top(u(s)), mid = R - AX, P0 = mid - 5.4, P1 = mid + 5.4;
  const strip = (s0, s1, s, w, sill, spring, rise, glass = '#39323d') => {
    opening(k, f, { s0, s1, s, y0: 0, top: t, w, sill, spring, rise, depth: .5, ledge: false, colour: granite, finish: G, jamb: brick, jambFinish: B });
    glazing(k, f, s, sill, w, spring + rise - sill, -.45, glass, [1, 6], { refl: .12 });
    hood(k, f, { s, spring, w, rise, r: .36, d1: .1, foot: sill, colour: brick, finish: B, inner: false });
    slab(k, f, s - w / 2 - .4, s + w / 2 + .4, -.5, .22, sill - .22, sill, dressed, { finish: A, bottom: true });
  };
  strip(0, P0, 3.9, 1.9, 5.6, 9.1, 1.9); strip(P1, f.L, f.L - 3.9, 1.9, 5.6, 9.1, 1.9);
  strip(P0, mid - 1.5, mid - 3, 1.5, 8.6, 12.9, 1.75); strip(mid - 1.5, mid + 1.5, mid, 1.6, 8.6, 15.4, 1.95); strip(mid + 1.5, P1, mid + 3, 1.5, 8.6, 12.9, 1.75);
  for (const s of [mid - 1.5, mid + 1.5]) pier(k, f, s, .5, [[0, .62], [6.5, .62], [6.9, .46, dressed, A], [13.4, .46], [14.3, .1, dressed, A]], granite, G);
  for (const e of [-1, 1]) {
    const s = mid + e * (mid - 1.05);
    pier(k, f, s, 2.1, [[0, 1.12], [1, 1.12], [1.12, 1, dressed, A], [9.5, .9], [9.95, .9, brick, B], [11.75, .2, dressed, A], [12.6, .2], [13.3, .2, brick, B]], granite, G);
    hood(k, f, { s: mid + e * 8.05, spring: 12.4, w: 4.1, rise: 2.05, r: .36, d1: .1, colour: brick, alt: deep, finish: B, seg: 7 });
    const c = AX + e * 5.4, q = g => ring(c - 1 - g, c + 1 + g, N1 - .95 - g, N1 + .75 + g);
    k.prism(q(0), 0, 17.6, { wall: granite, finish: G, blank: true }, false);
    belt(k, q(.12), 0, 1.05, dressed, A, dressed);
    for (const [a, b, g] of [[9.5, 9.95, .05], [14.2, 14.5, .05], [17.6, 18.5, .06], [19.3, 19.6, .06]]) belt(k, q(g), a, b);
    k.prism(q(0), 18.5, 19.3, { wall: granite, finish: G, blank: true }, false);
    k.loft(q(.06), 19.6, q(-.36), 22, dressed, A);
    k.prism(q(-.36), 22, 23.5, { wall: granite, finish: G, blank: true }, false);
    k.loft(q(-.36), 23.5, q(-.06), 23.8, dressed, A); belt(k, q(-.06), 23.8, 24, dressed, A, false);
    k.loft(q(-.06), 24, q(-.44), 25.5, dressed, A); belt(k, q(-.3), 25.5, 25.72, dressed, A, dressed);
    belt(k, q(-.48), 25.72, 26.3, dressed, A, '#33322f');
  }
  band(k, f, 0, P0, 11.9, 12.2, .07); band(k, f, P1, f.L, 11.9, 12.2, .07);
  band(k, f, P0 + 1, P1 - 1, 18.6, 18.95, .07); band(k, f, P0 + 1, P1 - 1, 7.6, 7.95, .07);
  const y = RIDGE + .1; F.box(k, AX - .28, AX + .28, N1 - .22, N1 + .22, y - .35, y + .35, copper, { finish: SURF.COPPER }); emblem(k, AX, N1, y + .3, 1.9);
}

function emblem(k, u, n, y, h, colour = dressed) {
  const b = h * .085;
  F.box(k, u - b, u + b, n - b, n + b, y, y + h, colour, { finish: A }); F.box(k, u - h * .33, u + h * .33, n - b * .9, n + b * .9, y + h * .55, y + h * .74, colour, { finish: A, bottom: true });
}

function doorway(k, f, s, w, sill, leaf, spring, rise, d, pair = true) {
  const crown = spring + rise;
  panel(k, f, { s, w: w + .1, sill, spring, rise: rise + .05, d, colour: red, seg: 5 });
  slab(k, f, s - w / 2, s + w / 2, d, d + .16, leaf, leaf + .16, '#4c4a4c', { bottom: true }); slab(k, f, s - w / 2, s + w / 2, d, d + .12, spring - .04, spring + .1, '#421416', { bottom: true });
  if (k.lod) return;
  const h = (leaf + spring) / 2 + .06, r = (spring - leaf) * .34;
  for (const e of [-1, 0, 1]) { disc(k, ...xyz(f, s + e * r * 2.5, d + .05, h), r, f.n, '#421416', { seg: 14 }); disc(k, ...xyz(f, s + e * r * 2.5, d + .07, h), r * .74, f.n, '#4a5560', { seg: 12 }); }
  const q = w * .19;
  for (const [x, y, m] of [[-q * 1.15, spring + q * 1.35, q], [q * 1.15, spring + q * 1.35, q], [0, spring + rise * .62, q * .95]]) { disc(k, ...xyz(f, s + x, d + .05, y), m, f.n, '#421416', { seg: 14 }); disc(k, ...xyz(f, s + x, d + .07, y), m * .76, f.n, '#642427', { seg: 12 }); }
  for (const e of pair ? [-1, 1] : [0]) {
    const c = s + e * w / 4, m = pair ? w / 4 - .1 : w / 2 - .16;
    for (const [y0, y1] of [[sill + .3, sill + (leaf - sill) * .46], [sill + (leaf - sill) * .54, leaf - .2]]) { pane(k, f, c - m, c + m, y0, y1, '#491719', { d: d + .03 }); pane(k, f, c - m + .09, c + m - .09, y0 + .09, y1 - .09, '#5f2224', { d: d + .05 }); }
    pane(k, f, c - m, c + m, sill + .03, sill + .24, '#7d7360', { d: d + .04, metal: true });
  }
  if (pair) { pane(k, f, s - .02, s + .02, sill, leaf, '#2c0d0f', { d: d + .06 }); for (const e of [-1, 1]) slab(k, f, s + e * .12 - .025, s + e * .12 + .025, d, d + .12, sill + .95, sill + 1.35, '#8c7a4e', { metal: true }); }
}

function stairs(k, f, s0, s1, h, d0, count, run = .3) {
  const rise = h / (count + 1);
  for (let i = 0; i < count; i++) slab(k, f, s0 - i * .02, s1 + i * .02, d0, d0 + run * (i + 1), i === count - 1 ? 0 : h - rise * (i + 2), h - rise * (i + 1), dressed, { finish: A });
}

function facade(k) {
  const f = W(BAY, FR, TW + .4, FR), c = AX - BAY, t = s => top(BAY + s) - .02, sp = 15, rise = 4.4, gs = 10.2;
  opening(k, f, { s0: 0, s1: f.L, s: c, y0: 9, top: t, w: 4.6, sill: gs, spring: sp, rise, depth: .7, ledge: false, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 8 });
  opening(k, f, { s0: 0, s1: f.L, s: c, y0: 0, y1: 9, w: 4, sill: 0, spring: 5.1, rise: 3.75, depth: 0, colour: granite, finish: G });
  glazing(k, f, c, gs, 4.6, sp + rise - gs, -.62, '#5f7286', [3, 7], { wall: '#7d8288', refl: .34 });
  hood(k, f, { s: c, spring: sp, w: 4.6, rise, r: .55, d1: .12, foot: gs - 1, colour: brick, finish: B, seg: 8, inner: false });
  hood(k, f, { s: c, spring: sp, w: 5.7, rise: rise + .62, r: .42, d1: .07, foot: gs - 1, colour: deep, finish: B, seg: 8, inner: false });
  if (!k.lod) {
    for (const e of [-1, 1]) teeth(k, f, c + e * 3.27, gs - .8, sp - .4, e, brick, { w: .3, h: .6, finish: B });
    const m = gs - .35;
    for (const i of [-1, 0, 1]) slab(k, f, c + i * 1.15 - .05, c + i * 1.15 + .05, -.62, -.5, gs, sp + (i ? 2.5 : 4.1), '#777c82');
    for (const y of [12.6, 15, 17.2]) slab(k, f, c - (y > 16 ? 1.55 : 2.3), c + (y > 16 ? 1.55 : 2.3), -.62, -.52, y - .05, y + .05, '#777c82', { bottom: true });
    slab(k, f, c - 2.3, c - 1.35, -.02, .1, m - .15, m, dressed, { finish: A });
  }
  slab(k, f, c - 2.45, c + 2.45, -.7, .24, gs - .28, gs, dressed, { finish: A, bottom: true });
  band(k, f, 0, f.L, 8.7, 9, .09); band(k, f, 0, c - 3.2, 14.8, 15.35, .12); band(k, f, c + 3.2, f.L, 14.8, 15.35, .12);
  const half = y => (RIDGE - y) / K;
  band(k, f, Math.max(0, c - half(21.2)) + .2, Math.min(f.L, c + half(21.2)) - .2, 20.75, 21.15, .09);
  for (const e of [-1, 1]) for (const [y0, y1, w] of [[17.7, 18.1, 1.1], [18.1, 18.5, .8], [18.5, 18.9, .5]]) if (!k.lod) { const x = c + e * 2.95; slab(k, f, e < 0 ? x - w : x, e < 0 ? x : x + w, 0, .06, y0, y1, brick, { finish: B }); }
  if (k.lod < 2) {
    const y = 22.95; hoodRing(k, f, c, y, .72, .34); disc(k, ...xyz(f, c, .03, y), .74, f.n, '#5d6066', { seg: 18 });
    if (!k.lod) for (const a of [0, 1, 2]) { const q = a * Math.PI / 3; beam(k, xyz(f, c - Math.cos(q) * .7, .07, y - Math.sin(q) * .7), xyz(f, c + Math.cos(q) * .7, .07, y + Math.sin(q) * .7), .07, '#8c8d8c'); }
  }
  const g = W(BAY, S0, BAY, FR), e = top(BAY);
  k.wall(g.a, g.b, 0, e, { wall: granite, finish: G, blank: true });
  band(k, g, 0, g.L, e - 1.6, e - 1.25, .1); band(k, g, 0, g.L, e - .75, e - .4, .3, deep); band(k, g, 0, g.L, 14.8, 15.35, .1);
  if (!k.lod) for (let i = 0; i < 9; i++) slab(k, g, .3 + i * .62, .58 + i * .62, 0, .24, e - 1.25, e - .75, brick, { finish: B, bottom: true });
  hood(k, g, { s: 2.7, spring: 15.9, w: 2.2, rise: 1.5, r: .32, d1: .1, foot: 15.35, colour: brick, finish: B });
  slab(k, g, 0, g.L, .3, .5, e - .56, e - .32, iron, { bottom: true });
  const q = g => oct(-5.95 - g, -3.75 + g, -24.72 - g, -22.7 + g, .5);
  const spec = { wall: granite, finish: G, blank: true };
  belt(k, q(.12), 0, 1.05, dressed, A, dressed); k.prism(q(0), 1.05, 14.8, spec, false);
  for (const [a, b, h] of [[4.7, 5.35, .07], [8.7, 9, .05], [14.8, 15.35, .08]]) belt(k, q(h), a, b);
  k.loft(q(.02), 15.35, q(-.16), 16.3, dressed, A); k.prism(q(-.16), 16.3, 18.6, spec, false); belt(k, q(-.06), 18.6, 18.85, dressed, A, dressed); k.loft(q(-.1), 18.85, q(-.75), 19.6, dressed, A); k.cap(q(-.75), 19.6, dressed, A);
  porch(k);
}

function hoodRing(k, f, s, y, r, w, d = .12) {
  const n = k.lod ? 6 : 16, P = (a, m, e) => xyz(f, s + Math.cos(a) * m, e, y + Math.sin(a) * m), N = [f.n[0], 0, f.n[1]];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, m = (a + b) / 2, c = i % 2 ? deep : brick, v = g => [f.u[0] * Math.cos(m) * g, Math.sin(m) * g, f.u[1] * Math.cos(m) * g];
    k.poly([P(a, r, d), P(a, r + w, d), P(b, r + w, d), P(b, r, d)], c, B, N); k.poly([P(a, r, 0), P(b, r, 0), P(b, r, d), P(a, r, d)], c, B, v(-1)); k.poly([P(a, r + w, 0), P(b, r + w, 0), P(b, r + w, d), P(a, r + w, d)], c, B, v(1));
  }
}

function porch(k) {
  const h = 3.55, f = W(AX - h, FR - .55, AX + h, FR - .55), c = h, sp = 5.1, sill = .9, peak = 10.45, slope = (peak - sp) / h, t = s => Math.max(sp, peak - Math.abs(s - c) * slope);
  opening(k, f, { s0: c - 2.1, s1: c + 2.1, s: c, y0: 0, top: t, w: 4, sill, spring: sp, rise: 3.75, depth: .4, ledge: false, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 6 });
  const N = [f.n[0], 0, f.n[1]];
  for (const e of [-1, 1]) {
    const a = c + e * 2.1, b = c + e * h, s0 = Math.min(a, b), s1 = Math.max(a, b), s = c + e * 2.78;
    opening(k, f, { s0, s1, s, y0: 0, y1: sp, w: .5, sill: 2.15, spring: 4.2, rise: .2, depth: .45, ledge: false, colour: brick, finish: B, seg: 2 });
    k.poly([[a, sp], [b, sp], [a, t(a)]].map(([x, y]) => xyz(f, x, 0, y)), granite, G, N);
    pane(k, f, s - .3, s + .3, 2.1, 4.45, '#232a31', { d: -.42 }); slab(k, f, s - .42, s + .42, -.45, .16, 1.97, 2.15, dressed, { finish: A, bottom: true });
    if (!k.lod) for (const y of [1.2, 2.4, 3.2, 4]) for (const x of [e * 2.32, e * 3.3]) slab(k, f, c + x - .17, c + x + .17, 0, .05, y, y + .42, dressed, { finish: A });
    slab(k, f, s0, s1, 0, .07, 0, 1.05, dressed, { finish: A });
    beam(k, xyz(f, c + e * (h + .12), .06, sp - .05), xyz(f, c, .06, peak + .12), .36, dressed, { finish: A });
    beam(k, xyz(f, c + e * (h - .32), .0, sp + .05), xyz(f, c, .0, peak - .5), .24, brick, { finish: B });
    const r = W(...(e < 0 ? [AX - h, FR, AX - h, FR - .55] : [AX + h, FR - .55, AX + h, FR])); k.wall(r.a, r.b, 0, sp, { wall: brick, finish: B, blank: true });
    const v = F.dir(e * slope, 0); k.poly([F.p(AX + e * h, FR - .55, sp), F.p(AX + e * h, FR, sp), F.p(AX, FR, peak), F.p(AX, FR - .55, peak)], dressed, A, [v[0], 1, v[1]]);
  }
  band(k, f, 0, c - 2, 4.65, sp + .1, .1); band(k, f, c + 2, f.L, 4.65, sp + .1, .1);
  hood(k, f, { s: c, spring: sp, w: 4, rise: 3.75, r: .34, d1: .1, colour: brick, finish: B, seg: 6, inner: false });
  for (const [i, by, x] of [[0, .3, .32], [1, .48, .2], [2, .66, .2]]) {
    const d = -.4 - i * .4, { w, rise } = within(4, 3.75, by); hood(k, f, { s: c, spring: sp, w, rise, r: x, d0: d - .4, d1: d, foot: sill, colour: i % 2 ? deep : brick, finish: B, seg: 6, outer: false });
    if (!k.lod) for (const e of [-1, 1]) slab(k, f, c + e * (w / 2 + .1) - .16, c + e * (w / 2 + .1) + .16, d, d + .09, sp - .42, sp, deep, { finish: B, bottom: true });
  }
  k.poly([[c - 2, sill], [c + 2, sill]].flatMap(([a, y]) => [[a, 0, y], [a, -1.65, y]]).sort((a, b) => a[1] === b[1] ? (a[1] ? b[0] - a[0] : a[0] - b[0]) : b[1] - a[1]).map(([a, d, y]) => xyz(f, a, d, y)), dressed, A, [0, 1, 0]);
  doorway(k, f, c, 2.72, sill, 3.95, sp, within(4, 3.75, .64).rise, -1.55);
  stairs(k, f, c - 2.3, c + 2.3, sill, 0, 4);
  emblem(k, AX, FR - .5, peak - .1, 2.1); F.box(k, AX - .32, AX + .32, FR - .78, FR - .2, peak - .35, peak + .35, dressed, { finish: A });
  if (k.lod) return;
  for (const e of [-1, 1]) { rod(k, f, [c + e * 1.5, .1, 1.75], [c + e * 1.5, 1.25, 1.05], .05, iron); rod(k, f, [c + e * 1.5, .1, .8], [c + e * 1.5, .1, 1.75], .045, iron); rod(k, f, [c + e * 1.5, 1.25, 0], [c + e * 1.5, 1.25, 1.05], .045, iron); slab(k, f, c + e * 2.45 - .11, c + e * 2.45 + .11, .1, .42, 4.72, 4.98, iron, { bottom: true }); }
}

function baptistry(k) {
  const P = [[-10.95, S0], [-10.75, -19.5], [-10.3, -21.3], [-9.6, -22], [-6.35, -24.15], [-5.2, -24.35]], q = F.ring([...P, [-5, S0]]), H = 13.1;
  const spec = { wall: granite, finish: G, blank: true };
  for (let i = 0; i < P.length - 1; i++) {
    const f = W(...P[i], ...P[i + 1]), c = f.L / 2;
    if (i === 3) {
      opening(k, f, { s0: 0, s1: f.L, y0: 0, y1: 8.6, w: 2.3, sill: .9, spring: 5, rise: 2.3, depth: .55, colour: granite, finish: G, jamb: brick, jambFinish: B });
      hood(k, f, { s: c, spring: 5, w: 2.3, rise: 2.3, r: .42, d1: .1, foot: 1.05, colour: brick, finish: B, inner: false });
      hood(k, f, { s: c, spring: 5, ...within(2.3, 2.3, .17), r: .19, d0: -.8, d1: -.5, foot: .9, colour: deep, finish: B, outer: false });
      for (const e of [-1, 1]) teeth(k, f, c + e * 1.57, 1.3, 4.7, e, brick, { d: .1, finish: B });
      doorway(k, f, c, 1.98, .9, 3.7, 5, within(2.3, 2.3, .15).rise, -.78, false);
      for (const [a, b] of [[8.6, H]]) opening(k, f, { s0: 0, s1: f.L, y0: a, y1: b, w: .62, sill: 9.1, spring: 11.3, rise: .62, depth: .35, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 3 });
      glazing(k, f, c, 9.1, .62, 2.85, -.32, '#4b5a72', [0, 4]);
      hood(k, f, { s: c, spring: 11.3, w: .62, rise: .62, r: .3, d1: .09, foot: 9.1, colour: brick, finish: B, seg: 3, inner: false });
      for (const e of [-1, 1]) { panel(k, f, { s: c + e * 1.05, w: .5, sill: 9.1, spring: 10.9, rise: .55, d: .05, colour: '#39424d', seg: 3 }); hood(k, f, { s: c + e * 1.05, spring: 10.9, w: .5, rise: .55, r: .26, d1: .13, foot: 9.1, colour: brick, finish: B, seg: 3 }); }
      slab(k, f, c - 1.7, c + 1.7, 0, .2, 8.9, 9.1, dressed, { finish: A, bottom: true });
      if (k.lod < 2) for (let j = 0; j < 4; j++) { const m = k.lod ? 5 : 9, r = 1.25 + j * .3, h = .72 - j * .18, arc = Array.from({ length: m + 1 }, (_, v) => { const a = Math.PI * v / m; return f.at(c + Math.cos(a) * r * 1.05, Math.sin(a) * (r - .72)); }); k.prism([f.at(c - r * 1.05, -.5), ...arc.reverse(), f.at(c + r * 1.05, -.5)], 0, h, { wall: dressed, finish: A, blank: true }, dressed); }
      band(k, f, 0, c - 1.57, 4.65, 5.3, .1); band(k, f, c + 1.57, f.L, 4.65, 5.3, .1);
    } else if (i === 1) {
      for (const [a, b, sill, spring] of [[0, 5, 2.3, 4.4], [5, 8.6, 5.8, 7.6], [8.6, H, 9.1, 11.3]]) {
        opening(k, f, { s0: 0, s1: f.L, y0: a, y1: b, w: .72, sill, spring, rise: .3, depth: .35, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 2 });
        glazing(k, f, c, sill, .72, spring + .3 - sill, -.32, '#3a4650', [0, 3]);
        hood(k, f, { s: c, spring, w: .72, rise: .3, r: .3, d1: .08, foot: sill, colour: brick, finish: B, seg: 2, inner: false }); slab(k, f, c - .7, c + .7, 0, .16, sill - .18, sill, dressed, { finish: A, bottom: true });
      }
      band(k, f, 0, f.L, 4.75, 5.3, .1);
    } else { k.wall(f.a, f.b, 0, H, spec); band(k, f, 0, f.L, 4.65, 5.3, .1); }
    for (const [a, b] of [[8.45, 8.7], [12.1, 12.4], [12.8, 13.1]]) if (k.lod < 2) band(k, f, 0, f.L, a, b, .08);
    slab(k, f, 0, i === 3 ? c - 1.4 : f.L, 0, .1, 0, 1.02, dressed, { finish: A }); if (i === 3) slab(k, f, c + 1.4, f.L, 0, .1, 0, 1.02, dressed, { finish: A });
    slab(k, f, -.06, f.L + .06, -.35, .16, H, H + .5, dressed, { finish: A, bottom: true });
    if (k.lod < 2) { const m = Math.max(1, Math.round(f.L / .85)); for (let j = 0; j < m; j++) slab(k, f, f.L * (j + .22) / m, f.L * (j + .78) / m, -.33, .12, H + .5, H + .92, dressed, { finish: A, bottom: true }); }
  }
  k.cap(q, H + .04, '#3c3e41');
  if (k.lod < 2) { const [x, z] = at(-10.05, -21.75); k.cyl(x, z, .09, .09, 1.6, H, copper, { seg: 8 }); k.cyl(x, z, .11, .11, 0, 1.6, iron, { seg: 8 }); }
}

function aisleFront(k) {
  const f = W(L, S0, BAY, S0), t = s => top(L + s) - .02;
  k.poly([xyz(f, 0, 0, 0), xyz(f, f.L, 0, 0), xyz(f, f.L, 0, t(f.L)), xyz(f, 0, 0, t(0))], granite, G, [f.n[0], 0, f.n[1]]);
  if (k.lod > 1) return;
  hood(k, f, { s: 4.1, spring: 13.9, w: 2.9, rise: 1.9, r: .34, d1: .1, foot: 13.2, colour: brick, finish: B });
  beam(k, xyz(f, -.1, .12, t(0) + .3), xyz(f, f.L - .02, .12, t(f.L) + .3), .5, dressed, { finish: A, ends: true });
  const q = g => ring(L - .75 - g, L + .85 + g, S0 - .75 - g, S0 + .85 + g), spec = { wall: granite, finish: G, blank: true };
  belt(k, q(.1), 0, 1.05, dressed, A, dressed); k.prism(q(0), 1.05, 13.4, spec, false);
  for (const [a, b] of [[4.7, 5.35], [9.55, 9.95], [13.4, 13.85]]) belt(k, q(.06), a, b);
  k.loft(q(0), 13.85, q(-.32), 14.7, dressed, A); k.prism(q(-.32), 14.7, 15.6, spec, false); belt(k, q(-.24), 15.6, 15.8, dressed, A, dressed); k.pyramid(q(-.3), 15.8, 17.5, dressed, A);
}

function tower(k) {
  const C = [8.95, -20.95], H = 24.9, spec = { wall: granite, finish: G, blank: true };
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    const u = C[0] + x * 3, n = C[1] + y * 3, q = g => ring(u - 1 - g, u + 1 + g, n - 1 - g, n + 1 + g), low = x < 0 && y > 0 ? 17 : 0;
    if (!low) { belt(k, q(.13), 0, 1.05, dressed, A, dressed); k.prism(q(0), 1.05, 15.1, spec, false); for (const [a, b, g] of [[4.65, 5.3, .07], [8.7, 9, .05]]) belt(k, q(g), a, b); }
    belt(k, q(.09), 15.1, 15.75); k.loft(q(.04), 15.75, q(-.13), 17, dressed, A); k.prism(q(-.13), 17, H, spec, false);
    for (const [a, b] of [[19.8, 20.05], [22.3, 22.65]]) belt(k, q(-.07), a, b);
    if (!k.lod) for (const [a, b, f] of [[x, 0, 0], [0, y, 0]]) { const p = at(u + a * .95, n + b * .95); k.box(...p, .5, .5, 15.75, 16.3, dressed, { rot: F.rot, finish: A }); k.pyramid(F.ring([[u + a * .95 - .25, n + b * .95 - .25], [u + a * .95 + .25, n + b * .95 - .25], [u + a * .95 + .25, n + b * .95 + .25], [u + a * .95 - .25, n + b * .95 + .25]]), 16.3, 17.2, dressed, A); }
  }
  const p = 3.5, faces = [W(C[0] - 2, C[1] - p, C[0] + 2, C[1] - p), W(C[0] + p, C[1] - 2, C[0] + p, C[1] + 2), W(C[0] + 2, C[1] + p, C[0] - 2, C[1] + p), W(C[0] - p, C[1] + 2, C[0] - p, C[1] - 2)];
  faces.forEach((f, i) => {
    const c = 2, street = i === 0, open = i < 2, base = open ? 15.1 : 12;
    if (street) {
      opening(k, f, { s0: 0, s1: 4, y0: 0, y1: 8.7, w: 3.3, sill: .9, spring: 5.1, rise: 3.1, depth: .5, ledge: false, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 6 });
      hood(k, f, { s: c, spring: 5.1, w: 3.3, rise: 3.1, r: .3, d1: .1, foot: 1.05, colour: brick, finish: B, seg: 6, inner: false });
      for (const j of [0, 1]) hood(k, f, { s: c, spring: 5.1, ...within(3.3, 3.1, .2 + j * .2), r: .22, d0: -.9 - j * .4, d1: -.5 - j * .4, foot: .9, colour: j ? deep : brick, finish: B, seg: 6, outer: false });
      const Q = (s, d) => xyz(f, s, d, .9); k.poly([Q(.35, 0), Q(3.65, 0), Q(3.65, -1.4), Q(.35, -1.4)], dressed, A, [0, 1, 0]);
      doorway(k, f, c, 2.54, .9, 3.95, 5.1, within(3.3, 3.1, .38).rise, -1.28); stairs(k, f, .02, 3.98, .9, 0, 4);
      if (!k.lod) for (const e of [-1, 1]) teeth(k, f, c + e * 1.95, 1.3, 4.6, e, brick, { w: .05, finish: B });
    } else if (open) {
      opening(k, f, { s0: 0, s1: 4, y0: 0, y1: 8.7, w: 1.4, sill: 3.4, spring: 6.1, rise: 1.4, depth: .45, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 4 });
      glazing(k, f, c, 3.4, 1.4, 4.1, -.4, stain, [1, 4], { refl: .12 }); hood(k, f, { s: c, spring: 6.1, w: 1.4, rise: 1.4, r: .34, d1: .1, foot: 3.4, colour: brick, finish: B, seg: 4, inner: false }); slab(k, f, .9, 3.1, 0, .2, 3.2, 3.4, dressed, { finish: A, bottom: true }); slab(k, f, 0, 4, 0, .1, 0, 1.05, dressed, { finish: A });
    }
    if (open) {
      if (!street) { band(k, f, 0, .96, 4.65, 5.3, .08); band(k, f, 3.04, 4, 4.65, 5.3, .08); }
      band(k, f, 0, 4, 8.7, 9, .1);
      opening(k, f, { s0: 0, s1: 4, y0: 8.7, y1: 15.1, w: 2.8, sill: 9.3, spring: 13.2, rise: 1.15, depth: .28, ledge: false, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 4 });
      hood(k, f, { s: c, spring: 13.2, w: 2.8, rise: 1.15, r: .34, d1: .1, foot: 9.3, colour: brick, finish: B, seg: 4, inner: false });
      opening(k, f, { s0: .5, s1: 3.5, d: -.26, y0: 9.2, y1: 14.5, w: .5, sill: 9.6, spring: 12.3, rise: .5, depth: .25, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 3, open: true });
      pane(k, f, c - .3, c + .3, 9.5, 12.9, '#7d6a6c', { d: -.48 }); hood(k, f, { s: c, spring: 12.3, w: .5, rise: .5, r: .2, d0: -.26, d1: -.18, foot: 9.6, colour: brick, finish: B, seg: 3, inner: false });
      if (!k.lod) for (const e of [-1, 1]) teeth(k, { ...f, at: (s, d) => f.at(s, d - .26) }, c + e * .45, 9.7, 12, e, brick, { w: .16, h: .4, finish: B });
      slab(k, f, .5, 3.5, -.28, .16, 9.05, 9.3, dressed, { finish: A, bottom: true }); band(k, f, 0, 4, 15.1, 15.95, .12);
    } else k.wall(f.a, f.b, base, 15.1, spec);
    opening(k, f, { s0: -.25, s1: 4.25, y0: 15.1, y1: H, w: 2.7, sill: 16.6, spring: 21, rise: 2.95, depth: .4, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 6 });
    hood(k, f, { s: c, spring: 21, w: 2.7, rise: 2.95, r: .4, d1: .1, foot: 16, colour: brick, finish: B, seg: 6, inner: false });
    const g = { ...f, at: (s, d = 0) => f.at(s, d - .38) };
    opening(k, g, { s0: .55, s1: 3.45, y0: 16.5, y1: 24.1, w: .62, sill: 17.8, spring: 20.9, rise: .3, depth: .3, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 2, open: true });
    pane(k, g, c - .35, c + .35, 17.7, 21.3, '#5c4a4a', { d: -.27 });
    if (!k.lod) for (let j = 0; j < 9; j++) slab(k, g, c - .31, c + .31, -.27, -.14, 17.9 + j * .36, 17.98 + j * .36, '#7b6a66', { bottom: true });
    hood(k, g, { s: c, spring: 21.35, w: 2.7, rise: .55, r: .26, d1: .07, colour: brick, finish: B, seg: 3 }); hoodRing(k, g, c, 22.85, .3, .18, .08); disc(k, ...xyz(g, c, .03, 22.85), .31, f.n, '#1b1c1f', { seg: 12 });
    if (!k.lod) for (const [y, w] of [[16.6, .95], [16.95, .75], [17.3, .55]]) slab(k, g, c - w, c + w, 0, .08, y, y + .35, brick, { finish: B });
    band(k, f, -.2, .24, 22.3, 22.65, .06); band(k, f, 3.76, 4.2, 22.3, 22.65, .06);
  });
  const o = g => ring(C[0] - 4 - g, C[0] + 4 + g, C[1] - 4 - g, C[1] + 4 + g);
  k.prism(o(-.02), H, H + .22, { wall: dark, finish: A, blank: true }, false); k.cap(o(.38), H + .22, '#2f3134', 0, true); k.prism(o(.38), H + .22, H + .72, { wall: '#34373b', blank: true }, false); belt(k, o(.46), H + .62, H + .76, '#26282b', 0); k.pyramid(o(.44), H + .76, 26.35, '#54575c', SURF.SLATE);
}

function vestry(k) {
  const P = [[-19.5, 13.4], [-19.05, 11.4], [-11.25, 11.4], [-11.25, 20.3], [-19.05, 20.3], [-19.5, 18.3]], q = F.ring(P), H = 7.9;
  const walls = [[4, 5, []], [5, 0, [1.2, 3.7]], [0, 1, []], [1, 2, [1.7, 4.3, 6.4]], [3, 4, [2, 5.4]]];
  for (const [a, b, list] of walls) {
    const f = W(...P[a], ...P[b]);
    if (!list.length) k.wall(f.a, f.b, 0, H, { wall: granite, finish: G, blank: true });
    list.forEach((s, i) => {
      const s0 = i ? (list[i - 1] + s) / 2 : 0, s1 = i < list.length - 1 ? (s + list[i + 1]) / 2 : f.L;
      for (const [y0, y1, sill, spring] of [[0, 4.3, 1.5, 3.3], [4.3, H, 4.9, 6.5]]) {
        opening(k, f, { s0, s1, s, y0, y1, w: 1.05, sill, spring, rise: .28, depth: .32, colour: granite, finish: G, jamb: brick, jambFinish: B, seg: 2 });
        glazing(k, f, s, sill, 1.05, spring + .28 - sill, -.28, '#37424a', [1, 1]); hood(k, f, { s, spring, w: 1.05, rise: .28, r: .3, d1: .08, foot: sill, colour: brick, finish: B, seg: 2, inner: false }); if (k.lod < 2) slab(k, f, s - .8, s + .8, 0, .16, sill - .18, sill, dressed, { finish: A, bottom: true });
      }
    });
    if (k.lod < 2) { slab(k, f, 0, f.L, 0, .1, 0, .9, dressed, { finish: A }); band(k, f, 0, f.L, 4.15, 4.45, .06); band(k, f, 0, f.L, H - .5, H - .12, .12); const m = Math.max(1, Math.round(f.L / 1.6)); for (let i = 0; i < m; i++) slab(k, f, f.L * (i + .2) / m, f.L * (i + .8) / m, -.3, .1, H + .75, H + 1.15, dressed, { finish: A, bottom: true }); }
  }
  k.roof(q, H, { floor: '#8b8676', wall: dressed, height: .75, thick: .3, finish: A });
  if (k.lod > 1) return;
  F.box(k, -16.9, -14.2, 13.3, 16.9, H, H + 1.25, '#b9bbb8'); F.box(k, -14.3, -13, 18.2, 19.3, H, H + .8, '#c6c7c3');
  if (!k.lod) for (const u of [-16.2, -14.9]) for (const n of [13.95, 15.1, 16.25]) { const [x, z] = at(u, n); k.cyl(x, z, .46, .46, H + 1.25, H + 1.32, '#3f4346', { seg: 12 }); k.cyl(x, z, .14, .14, H + 1.32, H + 1.36, '#a9aba8', { seg: 8 }); }
}

function signs(k) {
  if (k.lod) return;
  const maroon = '#611c25', cream = '#e8e2d6';
  for (const [u, n, side] of [[-4.85, -24.74, -1], [11.95, -24.97, 1]]) {
    const f = W(u - .5, n, u + .5, n); rod(k, f, [.5, 0, 4.35], [.5, .95, 4.35], .04, iron); rod(k, f, [.5, 0, 2.25], [.5, .95, 2.25], .04, iron);
    slab(k, front(f.at(.5, .1), f.at(.5, .92)), 0, .82, -.05, .05, 2.28, 4.32, maroon, { bottom: true });
    for (const g of [-1, 1]) { const a = f.at(.5, g < 0 ? .1 : .92), b = f.at(.5, g < 0 ? .92 : .1), h = front(a, b); face(k, h, h.L / 2, 3.3, .06, h.L * .96, 2, (c, w, y) => { c.fillStyle = maroon; c.fillRect(0, 0, w, y); c.fillStyle = cream; for (const [x, v] of [[.5, .15], [.5, .27], [.36, .21], [.64, .21]]) { c.beginPath(); c.arc(w * x, y * v, w * .16, 0, 7); c.fill(); } c.textAlign = 'center'; c.font = `600 ${w * .23}px Georgia, serif`; ['Saint', 'Mary', 'Church'].forEach((t, i) => c.fillText(t, w / 2, y * (.5 + i * .12))); }, { px: 128 }); }
  }
  const f = W(TW, -24.97, TW + 2, -24.97), N = [f.n[0], 0, f.n[1]], shield = (g, d, col) => k.poly([[1 - .55 * g, 1.7], [1 - .3 * g, 1.42 + (1 - g)], [1, 1.3 + (1 - g) * .5], [1 + .3 * g, 1.42 + (1 - g)], [1 + .55 * g, 1.7], ...curve(1.1 * g, .62 * g, 4).reverse().map(([x, y]) => [1 + x, 3.55 + y])].map(([s, y]) => xyz(f, s, d, y)), col, 0, N);
  slab(k, f, .5, 1.5, 0, .05, 1.75, 3.55, maroon); shield(1.06, .06, cream); shield(1, .08, maroon);
  face(k, f, 1, 2.72, .1, .95, 1.7, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = cream; c.textAlign = 'center'; ['Saint Mary', 'Roman Catholic', 'Church'].forEach((t, i) => { c.font = `600 ${w * .125}px Georgia, serif`; c.fillText(t, w / 2, h * (.2 + i * .11), w * .82); }); c.fillRect(w * .12, h * .54, w * .76, h * .015); for (let i = 0; i < 5; i++) c.fillRect(w * (.24 + (i % 2) * .05), h * (.64 + i * .065), w * (.52 - (i % 2) * .1), h * .02); }, { px: 256 });
}

function far(k) {
  const spec = { wall: granite, finish: G, blank: true }, win = '#3d333b';
  k.prism(ring(L, R, S0, N1), 0, EAVE, spec, false); k.prism(ring(BAY, TW + .4, FR, S0), 0, EAVE, spec, false);
  const gable = (u0, u1, n, g) => { const v = F.dir(0, g); k.poly([[u0, EAVE - .02], [u1, EAVE - .02], [u1, top(u1)], ...(u1 > AX ? [[AX, RIDGE]] : []), [u0, top(u0)]].map(([u, y]) => F.p(u, n, y)), granite, G, [v[0], 0, v[1]]); };
  gable(BAY, TW + .4, FR, -1); gable(L, BAY, S0, -1); gable(L, R, N1, 1); roofs(k);
  const g = W(BAY, S0, BAY, FR); k.wall(g.a, g.b, EAVE, top(BAY), spec);
  k.prism(ring(4.95, 12.95, -24.95, -16.95), 0, 24.9, spec, false); k.prism(ring(4.6, 13.3, -25.3, -16.6), 24.9, 25.6, { wall: '#34373b', blank: true }, false); k.pyramid(ring(4.6, 13.3, -25.3, -16.6), 25.6, 26.35, '#54575c', SURF.SLATE);
  k.prism(F.ring([[-10.95, S0], [-10.3, -21.3], [-9.6, -22], [-6.35, -24.15], [-5, -24.2], [-5, S0]]), 0, 13.8, spec, '#4a4c4e');
  k.prism(ring(-19.3, L, 11.4, 20.3), 0, 8.6, spec, '#8b8676');
  for (const e of [-1, 1]) { const c = AX + e * 5.4; k.prism(ring(c - 1, c + 1, N1 - .9, N1 + .75), 0, 21, spec, false); k.prism(ring(c - .75, c + .75, N1 - .7, N1 + .55), 21, 26.2, { wall: dressed, finish: A, blank: true }, dressed); }
  const E = W(R, S0, R, N1), w = W(L, N1, L, S0), f = W(BAY, FR, TW, FR), r = W(R, N1, L, N1), t = W(4.95, -24.95, 12.95, -24.95), x = W(12.95, -24.95, 12.95, -16.95), hole = (f, s, w, sill, spring, rise, red, col, d = .1) => { panel(k, f, { s, w: w + red * 2, sill: sill - red, spring, rise: rise + red * 1.6, d, colour: brick, finish: B }); panel(k, f, { s, w, sill, spring, rise, d: d + .08, colour: col }); };
  for (const [f, a] of [[E, 3.6], [w, 4.1]]) { for (let i = 0; i < 9; i++) if (f === E ? i : i > 1) hole(f, a + 3.9 * i, 1.6, 4.5, 9.7, 1.8, .35, win); band(k, f, 0, f.L, 12.3, 13.2, .2); }
  hole(f, 5.9, 4.6, 10.2, 15, 4.4, .8, '#8995a4'); hole(f, 5.9, 2.8, .9, 5.1, 3, .7, red); hole(t, 4, 2.6, .9, 5.1, 2.6, .5, red);
  for (const s of [t, x]) { hole(s, 4, 2.4, 16.8, 21, 2.7, .5, '#8f8c86'); band(k, s, 0, 8, 15.1, 15.9, .1); }
  for (const [s, y] of [[-3, 1.4], [0, 4], [3, 1.4]]) hole(r, R - AX + s, 1.5, 8.6, 11.5 + y, 1.8, .3, win);
  band(k, f, 0, f.L, 14.8, 15.3, .1); band(k, f, 0, f.L, 4.7, 5.3, .1);
}

function build(k) {
  if (k.lod > 1) return far(k);
  roofs(k); flank(k, W(R, S0, R, N1), false); flank(k, W(L, N1, L, S0), true); rear(k); facade(k); aisleFront(k); baptistry(k); tower(k); vestry(k); signs(k);
}

const TREES = [
  [-289.996, 138.919, -21.75, 23, .78, 1.361],
  [-296.819, 151.845, -17.38, 5.5, .8, 2.094],
  [-304.272, 165.965, -15.75, -1, .64, 6.178],
];
function after(world, streets, to) {
  const [x0, z0] = to(0, 0), [x1, z1] = to(1, 0), turn = Math.atan2(z1 - z0, x1 - x0);
  for (const [x, z, u, n, s, rot] of TREES) {
    const [a, b] = to(x, z), t = streets.trees.find(t => Math.hypot(t.x - a, t.z - b) < .5);
    if (!t) continue;
    [t.x, t.z] = to(...at(u, n)); t.s = s; t.rot = rot - turn;
    if (!t.solid) continue;
    t.solid.minH = 99; t.solid.gone = true;
    const r = [.36, .27, .2][t.v] * s;
    t.solid = world.addObstacle(Array.from({ length: 6 }, (_, i) => [t.x + Math.cos(i * Math.PI / 3) * r, t.z + Math.sin(i * Math.PI / 3) * r]));
  }
}

const outline = F.ring([[-10.95, -17.7], [-10.3, -21.3], [-9.6, -22.1], [-6.35, -24.4], [4.9, -24.9], [13.05, -24.95], [13.3, 21.3], [6.9, 22], [-11.3, 21.6], [-19.1, 20.4], [-19.55, 18.3], [-19.55, 13.4], [-19.1, 11.4], [-11.6, 11.4]]);
export const stMarys = [{ name: "St. Mary's Church, Charlestown", home: 'charlestown', wide: true, ghost: true, outline: [outline], height: 27.9, error: [.12, .7, 3], after, build }];
