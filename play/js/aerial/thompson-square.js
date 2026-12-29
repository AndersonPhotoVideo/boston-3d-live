import { SURF, beam, disc } from './kit.js';
import { Frame } from './stonework.js';
import { ironRail, rod } from './wall-parts.js';
import { awning, face, letters, pane } from './shop-parts.js';
import { front, xyz, slab, opening, hood, panel } from './ogive-parts.js';

const F = new Frame(new Frame([-467, 18.2], 39.4).xz(-2.2, 2.3), 39.4), at = (x, z) => F.xz(x, z);
const A = [-11.6, -12.1], B = [11.4, -13.2], C = [10.3, 13.1], D = [-11.4, 13], W = (a, b) => front(at(...a), at(...b));
const S = W(A, B), R = W(B, C), N = W(C, D), L = W(D, A);
const gold = '#80735d', pale = '#91846b', pink = '#73564b', brick = '#873f34', cream = '#b6a484', granite = '#a19c92', slate = '#7f8b92', dusk = '#3c4147', copper = '#83a094', blush = '#c0a49a', iron = '#23262a', cloth = '#1d2422', glass = '#4b5963', tar = '#4a4d51';
const ST = SURF.ASHLAR, BR = SURF.BRICK, X = x => x + 11.6, TOP = 22.5, EAVE = 18, CUT = [4.4, 19.5], RUN = 1.5;
const bays = { left: [0, 7.4, [1.8, 3.9, 6.05]], mid: [7.4, 15.75, [10.6, 12.6]], right: [15.75, S.L, [17.15, 19.3, 21.4]] };
const shift = (f, d) => ({ ...f, at: (s, e = 0) => f.at(s, e + d) });
const G = shift(S, .35);
const lean = y => -.12 - (y - EAVE) / (TOP - EAVE) * RUN;

function up(k, P, colour, finish = 0, metal = false) {
  const [a, b, c] = P, u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], g = n[1] < 0 ? -1 : 1;
  k.poly(P, colour, finish, n.map(w => w * g), metal);
}
function cover(k, P, colour, finish) {
  up(k, P, colour, finish);
  if (k.lod > 1) return;
  const Q = P.map(([x, y, z]) => [x, y - .05, z]), [a, b, c] = Q, u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], g = n[1] > 0 ? -1 : 1;
  k.poly(Q, gold, ST, n.map(w => w * g));
}
function plate(k, f, P, d0, d1, colour, finish = ST, back = false) {
  const n = [f.n[0], 0, f.n[1]];
  k.poly(P.map(([s, y]) => xyz(f, s, d1, y)), colour, finish, n);
  if (back) k.poly(P.map(([s, y]) => xyz(f, s, d0, y)).reverse(), colour, finish, n.map(v => -v));
  if (k.lod > 1) return;
  P.forEach(([s, y], i) => { const [t, z] = P[(i + 1) % P.length], a = t - s, b = z - y; if (a > 0 && b === 0 && !back) return; k.poly([xyz(f, s, d0, y), xyz(f, t, d0, z), xyz(f, t, d1, z), xyz(f, s, d1, y)], colour, finish, [f.u[0] * b, -a, f.u[1] * b]); });
}
const pick = (s, y) => Math.abs(Math.round(s * 37 + y * 11)) % 83 + 1;
const pan = (k, f, s, y, w, h, d, bars = [1, 1], tint = glass) => k.wall(f.at(s - w / 2, d), f.at(s + w / 2, d), y, y + h, { wall: iron, glass: tint, refl: .24, bay: w, floor: h, win: [.88, .94], recess: .06, bars, seed: pick(s, y) });
const gaps = (s0, s1, list, w) => { const e = [s0, ...list.flatMap(s => [s - w / 2, s + w / 2]), s1]; return e.reduce((o, a, i) => i % 2 ? o : e[i + 1] - a > .04 ? [...o, [a, e[i + 1]]] : o, []); };
function row(k, f, s0, s1, y0, y1, list, o) {
  if (!list.length) return k.wall(f.at(s0), f.at(s1), y0, y1, { wall: o.colour, finish: o.finish, blank: true });
  const { sill, spring, rise = .012, depth = .3, bars = [1, 1], blind = [], full = rise > .05, ledge = true } = o;
  list.forEach((s, i) => {
    const w = Array.isArray(o.w) ? o.w[i] : o.w, a = i ? (list[i - 1] + s) / 2 : s0, b = i < list.length - 1 ? (s + list[i + 1]) / 2 : s1;
    opening(k, f, { s0: a, s1: b, s, y0, y1, w, sill, spring, rise, depth, ledge, colour: o.colour, finish: o.finish, jamb: o.jamb ?? o.colour, seg: rise > .05 ? o.seg ?? 4 : 1 });
    if (k.lod > 1) return pane(k, f, s - w / 2, s + w / 2, sill, spring + rise * .6, blind.includes(i) ? o.colour : '#2b343b', { d: .05 });
    if (blind.includes(i)) return panel(k, f, { s, w, sill, spring, rise, d: -depth * .5, colour: o.colour, finish: o.finish, seg: o.seg ?? 4 });
    pan(k, f, s, sill, w, spring - sill + (full ? rise : 0), -depth + .03, bars);
  });
}
const strip = (k, f, segs, y0, y1, d, colour, d0 = 0) => { if (k.lod < 2) for (const [a, b] of segs) slab(k, f, a, b, d0, d, y0, y1, colour, { finish: ST, bottom: d > .07 }); };
function shade(k, f, s, w, y0, y1, out = .55) {
  if (k.lod > 1) return pane(k, f, s - w / 2, s + w / 2, y0, y1, cloth, { d: .1 });
  awning(k, f, s - w / 2, s + w / 2, y0, y1, out, cloth, { valance: .1 });
  if (!k.lod) pane(k, f, s - w / 2, s + w / 2, y0 - .1, y0 - .03, '#c9ccc8', { d: out + .012 });
}

function storeys(k, f, [s0, s1, list], mid) {
  const w = mid ? .98 : 1.05, r = mid ? .42 : .47;
  row(k, f, s0, s1, 5.3, 10.7, list, { w, sill: 5.75, spring: 8.75, rise: .8, full: false, depth: .32, ledge: false, colour: gold, finish: ST, bars: [1, 1] });
  row(k, f, s0, s1, 10.7, 13.3, list, { w, sill: 10.98, spring: 13, colour: gold, finish: ST, depth: .32, bars: [1, 1] });
  row(k, f, s0, s1, 13.3, EAVE, list, { w, sill: 13.75, spring: 15.55, rise: w / 2, colour: gold, finish: ST, depth: .3, ledge: false, bars: [1, 1] });
  const open = gaps(s0, s1, list, w), wide = gaps(s0, s1, list, w + r * 2);
  for (const s of list) {
    if (k.lod < 2) {
      panel(k, f, { s, w, sill: 8.75, spring: 8.75, rise: .8, d: -.14, colour: pale, finish: ST, seg: 4 });
      hood(k, f, { s, spring: 8.75, w, rise: .8, r, d1: .09, colour: pale, alt: pink, finish: ST, seg: 5, inner: false });
      hood(k, f, { s, spring: 15.55, w, rise: w / 2, r, d1: .09, colour: pale, alt: pink, finish: ST, seg: 6, inner: false });
      slab(k, f, s - w / 2 - .06, s + w / 2 + .06, -.32, .12, 5.6, 5.75, pale, { finish: ST, bottom: true });
      slab(k, f, s - w / 2 - .06, s + w / 2 + .06, -.3, .1, 13.6, 13.75, pale, { finish: ST, bottom: true });
    }
    if (!k.lod) { disc(k, ...xyz(f, s, -.11, 9.05), .17, f.n, gold, { seg: 10 }); disc(k, ...xyz(f, s, -.09, 9.05), .08, f.n, pink, { seg: 8 }); }
    shade(k, f, s, w, 7.75, 8.72, .55); shade(k, f, s, w, 12.05, 12.98, .55);
  }
  strip(k, f, wide, 8.45, 8.78, .05, pink); strip(k, f, wide, 8.78, 8.92, .12, pale);
  strip(k, f, open, 10.98, 11.4, .04, pink); strip(k, f, open, 11.72, 11.86, .09, pink);
  strip(k, f, open, 13.6, 13.98, .04, pink); strip(k, f, wide, 15.4, 15.6, .13, pale);
  strip(k, f, [[s0, s1]], 5.3, 5.56, .06, pink); strip(k, f, [[s0, s1]], 13.16, 13.32, .14, pink); strip(k, f, [[s0, s1]], 10.62, 10.8, .16, pink);
  strip(k, f, [[s0, s1]], 16.98, 17.12, .1, pale);
  if (k.lod) return;
  const n = Math.round((s1 - s0) / .3); for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * (i + .5) / n; slab(k, f, s - .07, s + .07, 0, .11, 10.5, 10.62, pale, { finish: ST, bottom: true }); }
  for (const [a, b] of open) {
    if (b - a > .5) for (const [y0, y1] of [[14.12, 15.28], [11.98, 13.02]]) slab(k, f, a + .14, b - .14, 0, .03, y0, y1, pale, { finish: ST });
    for (const s of a > s0 && b < s1 ? [(a + b) / 2] : b - a > .6 ? [a > s0 ? a + .2 : b - .2] : []) {
      const [x, z] = f.at(s, .08); k.cyl(x, z, .075, .075, 6.55, 8.15, pale, { seg: 7, cap: false }); slab(k, f, s - .13, s + .13, 0, .2, 8.15, 8.42, pale, { finish: ST, bottom: true }); slab(k, f, s - .13, s + .13, 0, .2, 6.3, 6.55, pale, { finish: ST, bottom: true });
    }
  }
}

function porch(k, s) {
  const g = shift(S, .6), h = 1.56, top = t => 5.35 + (1 - Math.min(1, Math.abs(t - s) / h)) * 1.85;
  opening(k, g, { s0: s - h, s1: s + h, s, y0: 0, top, w: 2.1, sill: .02, spring: 3.7, rise: 1.6, depth: .35, colour: gold, finish: ST, seg: 5 });
  hood(k, g, { s, spring: 3.7, w: 2.1, rise: 1.6, r: .38, d1: .08, colour: pale, alt: pink, finish: ST, seg: 6, inner: false });
  const q = shift(S, .27);
  opening(k, q, { s0: s - 1.1, s1: s + 1.1, s, y0: 0, y1: 5.7, w: 1.5, sill: .3, spring: 3, rise: .75, depth: .5, ledge: false, colour: pale, finish: ST, seg: 4 });
  slab(k, S, s - 1.05, s + 1.05, -.23, .5, 0, .3, granite, { finish: ST }); slab(k, S, s - 1.05, s + 1.05, .5, .85, 0, .15, granite, { finish: ST });
  panel(k, q, { s, w: 1.52, sill: .28, spring: 3, rise: .77, d: -.46, colour: '#16181a', seg: 4 });
  for (const e of [-1, 1]) {
    const f = W([0, 0], [1, 0]), a = xyz(S, s + e * h, 0, 0), b = xyz(S, s + e * h, .6, 0), v = [S.u[0] * e, 0, S.u[1] * e];
    k.poly([a, b, [b[0], 5.35, b[2]], [a[0], 5.35, a[2]]], gold, ST, v);
    up(k, [xyz(S, s + e * h, 0, 5.35), xyz(S, s + e * h, .6, 5.35), xyz(S, s, .6, 7.2), xyz(S, s, 0, 7.2)], pale, ST);
    beam(k, xyz(S, s + e * (h + .12), .6, 5.38), xyz(S, s, .6, 7.36), .24, pale, { finish: ST, ends: true });
    if (k.lod) continue;
    const [x, z] = S.at(s + e * 1.31, .68);
    slab(k, S, s + e * 1.31 - .24, s + e * 1.31 + .24, .6, .92, 0, .95, granite, { finish: ST }); k.cyl(x, z, .2, .17, .95, 1.15, pale, { seg: 10 }); k.cyl(x, z, .15, .15, 1.15, 3.1, pink, { seg: 10, cap: false }); k.cyl(x, z, .15, .25, 3.1, 3.42, pale, { seg: 10 });
    slab(k, S, s + e * 1.31 - .26, s + e * 1.31 + .26, .6, .94, 3.42, 3.7, pale, { finish: ST, bottom: true });
    disc(k, ...xyz(g, s + e * 1.2, .03, 5.05), .13, S.n, '#2a2725', { seg: 12 });
    slab(k, q, s + e * .37 - .3, s + e * .37 + .3, -.46, -.42, .4, 2.75, '#24272a'); slab(k, q, s + e * .37 - .22, s + e * .37 + .22, -.42, -.4, 1.35, 2.55, '#4a5358'); slab(k, q, s + e * .37 - .22, s + e * .37 + .22, -.42, -.4, .55, .95, '#8a7443'); slab(k, q, s + e * .37 - .17, s + e * .37 + .17, -.4, -.39, .6, .9, '#1b1d1f');
  }
  if (k.lod) return;
  slab(k, q, s - .75, s + .75, -.46, -.36, 2.8, 2.95, '#2b2e30', { bottom: true });
  face(k, q, s, 3.26, -.42, 1.2, .42, (c, w, y) => { c.clearRect(0, 0, w, y); c.fillStyle = '#d8d2bd'; c.textAlign = 'center'; c.font = `600 ${y * .46}px Georgia, serif`; c.fillText('1', w / 2, y * .42); c.font = `600 ${y * .28}px Georgia, serif`; c.fillText('THOMPSON SQUARE', w / 2, y * .84, w * .9); }, { px: 128 });
  plate(k, g, [[s - .16, 6.15], [s, 5.95], [s + .16, 6.15], [s, 6.35]], 0, .05, pink);
}

function shops(k) {
  const back = -.35, fascia = '#a7a294', serif = '600 # Georgia, "Times New Roman", serif';
  for (const [s0, s1, n, text] of [[.75, 7.24, 3, 'CHARLESTOWN FIVE CENTS SAVINGS BANK'], [10.36, 12.84, 1, 'THOMPSON SQUARE'], [15.96, 22.2, 3, 'CHARLESTOWN FIVE CENTS SAVINGS BANK']]) {
    slab(k, S, s0, s1, back, -.05, 0, .55, granite, { finish: ST });
    k.wall(S.at(s0, back + .06), S.at(s1, back + .06), .55, 4.6, { wall: '#1d2022', glass: '#39444c', refl: .3, bay: (s1 - s0) / (n * 2), floor: 4.05, win: [.93, .95], recess: .06, bars: [0, 2] });
    slab(k, S, s0 - .05, s1 + .05, back, .12, 4.55, 5.3, fascia, { finish: SURF.PAINT, bottom: true }); slab(k, S, s0 - .05, s1 + .05, 0, .22, 5.2, 5.34, pale, { finish: ST, bottom: true });
    if (k.lod > 1) { pane(k, S, s0, s1, 3.2, 4.5, cloth, { d: .2 }); continue; }
    face(k, S, (s0 + s1) / 2, 4.88, .135, (s1 - s0) * (n > 1 ? .96 : .82), n > 1 ? .42 : .36, letters(text, '#2b2a27', { font: serif, size: .8, stretch: 1.25 }), { px: 512 });
    for (let i = 0; i < n; i++) { const w = (s1 - s0) / n, c = s0 + w * (i + .5); shade(k, S, c, w - .22, 3.3, 4.5, .85); }
    if (k.lod) continue;
    for (let i = 0; i <= n; i++) { const c = s0 + (s1 - s0) * i / n, d = i === 0 ? .1 : i === n ? -.1 : 0, [x, z] = S.at(c + d, -.1); k.cyl(x, z, .075, .075, .6, 4.55, '#1f2325', { seg: 8, cap: false }); }
  }
  for (const [a, b] of [[0, .75], [22.2, S.L], [7.24, 7.4], [10.2, 10.36], [12.84, 13], [15.75, 15.96]]) { slab(k, S, a, b, back, 0, 0, 5.3, gold, { finish: ST }); if (k.lod < 2 && b - a > .5) { slab(k, S, a - .04, b + .04, 0, .1, 0, .9, granite, { finish: ST }); slab(k, S, a - .04, b + .04, 0, .16, 4.2, 4.55, pale, { finish: ST, bottom: true }); } }
}

function mansard(k) {
  const T = (s, d, y = TOP) => xyz(S, s, d, y), sides = (f, s0, s1, corner, colour) => {
    const c = corner ? RUN + .12 : 0; up(k, corner > 0 ? [xyz(f, s0, -.12, EAVE), xyz(f, s1, -.12, EAVE), xyz(f, s1, lean(TOP), TOP), xyz(f, s0 + c, lean(TOP), TOP)] : [xyz(f, s0, -.12, EAVE), xyz(f, s1, -.12, EAVE), xyz(f, s1 - c, lean(TOP), TOP), xyz(f, s0, lean(TOP), TOP)], colour, SURF.SLATE);
  };
  for (const [f, c] of [[S, slate], [N, dusk]]) up(k, [xyz(f, 0, -.12, EAVE), xyz(f, f.L, -.12, EAVE), xyz(f, f.L - 1.62, lean(TOP), TOP), xyz(f, 1.62, lean(TOP), TOP)], c, SURF.SLATE);
  sides(R, 0, CUT[0], 1, '#72857f'); sides(R, CUT[1], R.L, -1, '#72857f'); sides(L, 0, L.L - 19.5, 1, dusk); sides(L, L.L - CUT[0], L.L, -1, '#72857f');
  const p = (f, s, d) => f.at(s, d), l = s => L.L - s;
  const cut = v => { const a = p(R, v, 0), b = p(L, l(v), 0), t = RUN + .12, w = Math.hypot(b[0] - a[0], b[1] - a[1]), m = q => a.map((c, i) => c + (b[i] - c) * q / w); return [m(t), m(w - t)]; }, [r0, l0] = cut(CUT[0]), [r1, l1] = cut(CUT[1]);
  k.cap([p(S, 1.62, lean(TOP)), p(S, S.L - 1.62, lean(TOP)), r0, p(R, CUT[0], 0), p(R, CUT[1], 0), r1, p(N, 1.62, lean(TOP)), p(N, N.L - 1.62, lean(TOP)), l1, p(L, l(19.5), 0), p(L, l(CUT[0]), 0), l0], TOP, tar, SURF.MEMBRANE);
  k.cap([at(...A), at(...B), at(...C), at(...D)], EAVE - .02, gold, ST);
  const spec = { wall: brick, finish: BR, blank: true };
  k.wall(p(L, l(CUT[0]), 0), p(R, CUT[0], 0), EAVE, TOP, spec); k.wall(p(R, CUT[1], 0), p(L, l(19.5), 0), EAVE, TOP, spec);
  k.wall(p(L, l(19.5), 0), p(L, l(CUT[0]), 0), EAVE, TOP + .12, spec);
  row(k, R, ...CUT, EAVE, TOP + .12, [8.4, 11.5, 14.8, 18], { w: 1, sill: 18.6, spring: 20.75, rise: .28, colour: brick, finish: BR, depth: .26, ledge: false, seg: 2 });
  if (k.lod > 1) return;
  for (const s of [8.4, 11.5, 14.8, 18]) trim(k, R, s, 1, 18.6, 20.75, .28);
  slab(k, R, ...CUT, -.35, .1, TOP + .12, TOP + .26, '#a49a88', { finish: ST, bottom: true }); slab(k, L, l(19.5), l(CUT[0]), -.35, .1, TOP + .12, TOP + .26, '#a49a88', { finish: ST, bottom: true });
  for (const [f, s0, s1] of [[S, 1.4, S.L - 1.4], [N, 1.5, N.L - 1.5]]) { slab(k, f, s0, s1, -1.75, -1.32, 22.02, 22.52, f === S ? blush : '#7e8a86', { finish: SURF.PAINT, bottom: true }); slab(k, f, s0 - .1, s1 + .1, -1.8, -1.2, 22.52, 22.68, copper, { finish: SURF.COPPER, bottom: true }); }
  for (const [f, s0, s1] of [[R, 1.45, CUT[0] - .02], [R, CUT[1] + .02, R.L - 1.45], [L, 1.45, l(19.52)], [L, l(CUT[0]) + .02, L.L - 1.45]]) slab(k, f, s0, s1, -1.75, -1.32, 22.1, 22.6, '#93aca4', { finish: SURF.COPPER, bottom: true });
  beam(k, xyz(S, .06, -.06, EAVE), T(1.62, -1.56, 22.05), .24, blush, { finish: SURF.PAINT }); beam(k, xyz(S, S.L - .06, -.06, EAVE), T(S.L - 1.62, -1.56, 22.05), .24, blush, { finish: SURF.PAINT });
  for (const e of [0, 1]) beam(k, xyz(N, e ? N.L - .06 : .06, -.06, EAVE), xyz(N, e ? N.L - 1.62 : 1.62, -1.56, 22.05), .2, '#7f938b', { finish: SURF.COPPER });
  crest(k);
}

function crest(k) {
  const c = X(0), s0 = 1.55, s1 = S.L - 1.55;
  for (const [a, b] of [[s0, c - 3.2], [c + 3.2, s1]]) {
    slab(k, S, a, b, -1.6, -1.48, 22.68, 22.95, copper, { finish: SURF.COPPER });
    if (k.lod) continue;
    const n = Math.round((b - a) / .62);
    for (let i = 0; i < n; i++) { const s = a + (b - a) * (i + .5) / n; plate(k, S, [[s - .15, 22.95], [s + .15, 22.95], [s + .19, 23.18], [s, 23.42], [s - .19, 23.18]], -1.58, -1.5, copper, SURF.COPPER, true); }
  }
  for (const e of [-1, 1]) { const s = e < 0 ? s0 : s1, P = [[0, 22.68], [.42, 22.68], [.3, 23.2], [-.62, 23.85], [-.3, 23.25]].map(([a, y]) => [s - e * a, y]); plate(k, S, e < 0 ? P : P.reverse(), -1.66, -1.42, copper, SURF.COPPER, true); }
}

function trim(k, f, s, w, sill, spring, rise, colour = cream) {
  hood(k, f, { s, spring, w, rise, r: .3, d1: .08, colour, finish: ST, seg: 3, inner: false });
  slab(k, f, s - w / 2 - .12, s + w / 2 + .12, -.26, .1, sill - .16, sill, colour, { finish: ST, bottom: true });
  if (!k.lod) for (const e of [-1, 1]) slab(k, f, s + e * (w / 2 + .15) - .2, s + e * (w / 2 + .15) + .2, 0, .1, spring - .22, spring, colour, { finish: ST, bottom: true });
}

function sideDormer(k, s) {
  const g = shift(S, -.02), top = t => 21.35 + (1 - Math.min(1, Math.abs(t - s) / 1.12)) * 1.05, back = y => lean(y) + .02;
  opening(k, g, { s0: s - 1.12, s1: s + 1.12, s, y0: EAVE, top, w: 1.3, sill: 18.3, spring: 20.75, rise: .012, depth: .3, colour: gold, finish: ST, seg: 1 });
  pan(k, g, s, 18.3, 1.3, 2.45, -.27); shade(k, g, s, 1.3, 19.75, 20.72, .6);
  for (const e of [-1, 1]) {
    k.poly([xyz(S, s + e * 1.12, -.02, EAVE), xyz(S, s + e * 1.12, -.02, 21.35), xyz(S, s + e * 1.12, back(21.35), 21.35), xyz(S, s + e * 1.12, back(EAVE), EAVE)], gold, ST, [S.u[0] * e, 0, S.u[1] * e]);
    cover(k, [xyz(S, s + e * 1.42, .06, 21.2), xyz(S, s, .06, 22.55), xyz(S, s, -1.7, 22.55), xyz(S, s + e * 1.42, -1.7, 21.2)], '#837660', ST);
    beam(k, xyz(S, s + e * 1.46, .06, 21.12), xyz(S, s, .06, 22.5), .22, pale, { finish: ST, ends: true });
    if (k.lod) continue;
    const P = [[1.12, EAVE], [1.6, EAVE], [1.52, 18.6], [1.24, 19.1], [1.12, 19.9]].map(([a, y]) => [s + e * a, y]); plate(k, S, e > 0 ? P : P.reverse(), -.5, -.04, gold);
    const [x, z] = S.at(s + e * .86, .06); k.cyl(x, z, .08, .08, 18.9, 20.3, pale, { seg: 8, cap: false }); slab(k, S, s + e * .86 - .14, s + e * .86 + .14, -.02, .2, 20.3, 20.6, pale, { finish: ST, bottom: true }); slab(k, S, s + e * .86 - .14, s + e * .86 + .14, -.02, .2, EAVE, 18.9, pale, { finish: ST });
  }
  if (k.lod) return;
  hood(k, g, { s, spring: 21.02, w: 1.2, rise: .62, r: .12, d1: .06, colour: pale, finish: ST, seg: 3 }); disc(k, ...xyz(g, s, .04, 21.3), .17, S.n, pink, { seg: 10 });
  slab(k, S, s - .07, s + .07, -.06, .08, 22.5, 23.1, pale, { finish: ST }); slab(k, S, s - .2, s + .2, -.05, .07, 22.76, 22.9, pale, { finish: ST, bottom: true });
}

function centreDormer(k) {
  const s = X(0), g = shift(S, .22), h = 2.45, top = t => 22.5 + (1 - Math.min(1, Math.abs(t - s) / h)) * 1.95;
  for (const e of [-1, 1]) {
    opening(k, g, { s0: e < 0 ? s - h : s, s1: e < 0 ? s : s + h, s: s + e * .82, y0: EAVE, top: t => Math.min(top(t), 24.45), w: 1.1, sill: 18.3, spring: 20.85, rise: .012, depth: .32, colour: gold, finish: ST, seg: 1 });
    pan(k, g, s + e * .82, 18.3, 1.1, 2.55, -.29); shade(k, g, s + e * .82, 1.1, 19.85, 20.82, .6);
    k.poly([xyz(S, s + e * h, .22, EAVE), xyz(S, s + e * h, .22, 22.5), xyz(S, s + e * h, -1.7, 22.5), xyz(S, s + e * h, -.12, EAVE)], gold, ST, [S.u[0] * e, 0, S.u[1] * e]);
    cover(k, [xyz(S, s + e * 2.8, .34, 22.32), xyz(S, s, .34, 24.55), xyz(S, s, -3.2, 24.55), xyz(S, s + e * 2.8, -3.2, 22.32)], tar, SURF.MEMBRANE);
    beam(k, xyz(S, s + e * 2.84, .3, 22.24), xyz(S, s, .3, 24.5), .28, pale, { finish: ST, ends: true });
    const P = [[h, EAVE], [4.15, EAVE], [4.15, 18.75], [h, 20.75]].map(([a, y]) => [s + e * a, y]); plate(k, S, e > 0 ? P : P.reverse(), -1, .1, gold);
    beam(k, xyz(S, s + e * 4.2, .08, 18.8), xyz(S, s + e * h, .08, 20.85), .16, copper, { finish: SURF.COPPER });
    const Q = [[2.5, 18.05], [5.35, 18.05], [5.35, 21.95], [2.5, 21.95]].map(([a, y]) => xyz(S, s + e * a, lean(y) + .045, y)); up(k, Q, '#5f6c65', SURF.COPPER);
    if (k.lod) continue;
    panel(k, S, { s: s + e * 3.05, w: .8, sill: 18.05, spring: 18.4, rise: .6, d: .115, colour: slate, finish: SURF.SLATE, seg: 3 }); hood(k, S, { s: s + e * 3.05, spring: 18.4, w: .8, rise: .6, r: .16, d0: .1, d1: .17, colour: pale, finish: ST, seg: 3 });
    for (const a of [.1, 1.55, 2.2]) if (a > 1 || e > 0) { const c = a > 1 ? s + e * a : s, [x, z] = S.at(c, .34); slab(k, S, c - .2, c + .2, .22, .54, EAVE, 18.75, pale, { finish: ST }); k.cyl(x, z, .13, .13, 18.75, 20.45, '#6a4038', { seg: 9, cap: false }); k.cyl(x, z, .13, .22, 20.45, 20.75, pale, { seg: 9 }); slab(k, S, c - .23, c + .23, .22, .57, 20.75, 20.95, pale, { finish: ST, bottom: true }); }
    slab(k, S, s + e * 2.3 - .2, s + e * 2.3 + .2, .22, .5, 20.95, 22.7, pale, { finish: ST, bottom: true }); k.pyramid([S.at(s + e * 2.3 - .22, .2), S.at(s + e * 2.3 + .22, .2), S.at(s + e * 2.3 + .22, .52), S.at(s + e * 2.3 - .22, .52)], 22.7, 23.35, pale, ST);
  }
  k.poly([[s - 2.8, 22.32], [s + 2.8, 22.32], [s, 24.55]].map(([a, y]) => xyz(S, a, -3.2, y)).reverse(), '#5b5d5f', SURF.MEMBRANE, [-S.n[0], 0, -S.n[1]]);
  if (k.lod > 1) return;
  hood(k, g, { s, spring: 21.05, w: 3.1, rise: 1.45, r: .36, d1: .1, colour: pale, alt: pink, finish: ST, seg: 6 });
  if (!k.lod) { disc(k, ...xyz(g, s, .05, 21.75), .4, S.n, pale, { seg: 14 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; disc(k, ...xyz(g, s + Math.cos(a) * .17, .07, 21.75 + Math.sin(a) * .17), .13, S.n, pink, { seg: 9 }); } plate(k, g, [[s - .22, 23.5], [s, 23.24], [s + .22, 23.5], [s, 23.76]], 0, .07, pink); slab(k, g, s - 1.2, s + 1.2, 0, .1, 23.02, 23.14, pale, { finish: ST, bottom: true }); }
  slab(k, S, s - .16, s + .16, .14, .46, 24.45, 24.8, pale, { finish: ST }); slab(k, S, s - .08, s + .08, .22, .38, 24.8, 25.6, '#6d5f4e', { finish: ST }); slab(k, S, s - .3, s + .3, .22, .38, 25.08, 25.28, '#6d5f4e', { finish: ST, bottom: true });
}

function cornice(k) {
  const runs = [[S, -.55, 7.4], [G, 7.4, 15.75], [S, 15.75, S.L + .55]];
  for (const [f, s0, s1] of runs) {
    slab(k, f, s0, s1, -.02, .55, 17.62, 17.86, pale, { finish: ST, bottom: true }); slab(k, f, s0 - .06, s1 + .06, -.2, .64, 17.86, 18.02, copper, { finish: SURF.COPPER, bottom: true });
    if (k.lod > 1) continue;
    const n = Math.round((s1 - s0) / .5); if (!k.lod) for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * (i + .5) / n; slab(k, f, s - .11, s + .11, -.02, .4, 17.2, 17.62, pale, { finish: ST, bottom: true }); }
  }
  for (const [f, s0, s1] of [[R, 0, CUT[0]], [R, CUT[1], R.L], [L, 0, L.L - 19.5], [L, L.L - 2.7, L.L]]) { slab(k, f, s0, s1, 0, .3, 17.72, 18.02, f === L && s0 ? pale : '#93aca4', { finish: ST, bottom: true }); }
  slab(k, N, 0, N.L, 0, .3, 17.72, 18.02, '#4d5554', { bottom: true });
  if (k.lod > 1) return;
  for (const s of [7.4, 15.75]) for (const y of [0]) {
    const e = s < 10 ? 1 : -1, c = s + e * .32;
    slab(k, G, c - .3, c + .3, 0, .19, 5.3, 13.9, pale, { finish: ST }); slab(k, G, c - .34, c + .34, 0, .28, 13.9, 14.6, pale, { finish: ST, bottom: true }); slab(k, G, c - .3, c + .3, 0, .2, 16.6, 17.1, pale, { finish: ST, bottom: true });
    if (!k.lod) { const [x, z] = G.at(c, .14); k.cyl(x, z, .15, .15, 14.9, 16.3, pink, { seg: 9, cap: false }); k.cyl(x, z, .2, .16, 14.6, 14.9, pale, { seg: 9 }); k.cyl(x, z, .15, .27, 16.3, 16.6, pale, { seg: 9 }); }
  }
}

function centre(k) {
  storeys(k, G, bays.mid, true);
  for (const s of [7.4, 15.75]) { const a = S.at(s, 0), b = S.at(s, .35), e = s < 10 ? -1 : 1; k.poly([[a[0], 5.3, a[1]], [b[0], 5.3, b[1]], [b[0], EAVE, b[1]], [a[0], EAVE, a[1]]], gold, ST, [S.u[0] * e, 0, S.u[1] * e]); }
  k.poly([[7.4, 0], [15.75, 0], [15.75, .35], [7.4, .35]].map(([s, d]) => xyz(S, s, d, 5.3)), gold, ST, [0, -1, 0]);
  if (k.lod) return;
  const carved = (t, ink = '#6b573a') => letters(t, ink, { font: '700 # Georgia, serif', size: .8, stretch: 1.2 });
  for (const [e, a, b] of [[-1, 'SAVINGS BANK', ['CHARLESTOWN', 'FIVE CENTS', 'SAVINGS BANK', 'INCORPORATED', '1854']], [1, 'BUILDING', ['ERECTED', 'BY THE', 'SAVINGS BANK', 'A.D.', '1875']]]) {
    const s = X(e * 2.5);
    slab(k, G, s - 1, s + 1, 0, .1, 6.95, 8.4, pale, { finish: ST, bottom: true }); slab(k, G, s - .9, s + .9, .1, .13, 7.05, 8.3, '#77514a', { finish: ST });
    face(k, G, s, 7.67, .145, 1.7, 1.15, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#5b2f27'; c.textAlign = 'center'; c.font = `700 ${h * .15}px Georgia, serif`; b.forEach((t, i) => c.fillText(t, w / 2, h * (.2 + i * .18), w * .88)); }, { px: 256 });
    slab(k, G, s - 1, s + 1, 0, .06, 9.62, 10.28, pale, { finish: ST, bottom: true }); face(k, G, s, 9.95, .075, 1.86, .48, carved(a), { px: 256 });
  }
  slab(k, G, X(0) - 1.6, X(0) + 1.6, .14, .17, 13.32, 13.62, pale, { finish: ST, bottom: true }); face(k, G, X(0), 13.47, .185, 3, .26, carved('MASONIC HALL', '#4d2f25'), { px: 256 });
}

function clock(k) {
  const c = S.at(.05, .28), rot = S.rot ?? F.rot;
  k.box(c[0], c[1], 1.36, 1.36, 6.7, 8.06, '#4b423b', { rot, bottom: true });
  const draw = (x, w, h) => { x.clearRect(0, 0, w, h); x.translate(w / 2, h / 2); x.fillStyle = '#2f2b28'; x.beginPath(); x.arc(0, 0, w * .495, 0, 7); x.fill(); x.fillStyle = '#6f9486'; x.textAlign = 'center'; x.font = `700 ${w * .088}px Georgia, serif`; const ring = (t, a0, step, r, flip) => [...t].forEach((q, i) => { x.save(); x.rotate(a0 + i * step); x.translate(0, r); if (flip) x.rotate(Math.PI); x.fillText(q, 0, w * .03); x.restore(); }); ring('CHARLESTOWN FIVE CENTS', -2, .19, -w * .425); ring('SAVINGS BANK', Math.PI * 1.32 - Math.PI, -.19, w * .425); x.fillStyle = '#dfe1dc'; x.beginPath(); x.arc(0, 0, w * .35, 0, 7); x.fill(); x.strokeStyle = x.fillStyle = '#25282a'; for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * Math.PI / 6); x.fillRect(-w * .011, -w * .32, w * .022, w * .075); x.restore(); } x.lineCap = 'round'; for (const [a, l, t] of [[3.35, .15, .026], [3.8, .26, .017]]) { x.lineWidth = w * t; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(a) * w * l, -Math.cos(a) * w * l); x.stroke(); } };
  for (const v of [S.n, [-S.u[0], -S.u[1]], [-S.n[0], -S.n[1]]].slice(0, 2)) {
    const p = [c[0] + v[0] * .69, c[1] + v[1] * .69];
    disc(k, p[0], 7.38, p[1], .67, v, '#2f2b28', { seg: k.lod ? 12 : 24 });
    if (!k.lod) k.sign(p[0] + v[0] * .02, 7.38, p[1] + v[1] * .02, 1.34, 1.34, v, draw, { px: 256 }); else disc(k, p[0] + v[0] * .02, 7.38, p[1] + v[1] * .02, .47, v, '#d3d6d1', { seg: 12 });
  }
}

const escape = (k, f, s0, s1, levels) => {
  if (k.lod > 1) return;
  levels.forEach((y, i) => {
    slab(k, f, s0, s1, .04, 1.05, y - .07, y, iron, { bottom: true, metal: true }); ironRail(k, f, s0, s1, 1.02, y, .95, iron, .36); slab(k, f, s0, s1, 1.0, 1.07, y - .07, y + .15, iron, { bottom: true, metal: true });
    for (const s of [s0, s1]) { rod(k, f, [s, .04, y + .92], [s, 1.02, y + .92], .04, iron); rod(k, f, [s, .06, y - .8], [s, .95, y - .06], .05, iron); }
    const next = levels[i + 1]; if (!next) return;
    for (const d of [.35, .85]) rod(k, f, [i % 2 ? s1 - .5 : s0 + .5, d, y], [i % 2 ? s0 + .9 : s1 - .9, d, next - .03], .06, iron);
    if (!k.lod) for (let j = 1; j < 9; j++) { const t = j / 9, a = i % 2 ? s1 - .5 : s0 + .5, b = i % 2 ? s0 + .9 : s1 - .9, s = a + (b - a) * t; slab(k, f, s - .1, s + .1, .35, .85, y + (next - y) * t - .02, y + (next - y) * t, iron, { bottom: true }); }
  });
};

function flanks(k) {
  const b = { colour: brick, finish: BR, depth: .26 }, zones = [[0, CUT[0]], [CUT[0], CUT[1]], [CUT[1], R.L]], four = [8.4, 11.5, 14.8, 18];
  row(k, R, ...zones[0], 0, 5.3, [2.6], { ...b, w: 1.2, sill: 1.1, spring: 3.4 });
  row(k, R, ...zones[1], 0, 5.3, four, { ...b, w: 2.1, sill: .75, spring: 4.2, bars: [3, 1] });
  row(k, R, ...zones[2], 0, 5.3, [22.1, 23.6, 25.1], { ...b, w: 1, sill: 2.4, spring: 4.2 });
  row(k, R, ...zones[0], 5.3, 10.7, [1.4, 3.3], { ...b, ledge: false, w: .95, sill: 6.2, spring: 8.9, rise: .3, seg: 2 });
  row(k, R, ...zones[1], 5.3, 10.7, four, { ...b, ledge: false, w: 1.15, sill: 6.2, spring: 9, rise: .35, blind: [3], seg: 2 });
  row(k, R, ...zones[2], 5.3, 10.7, [22.2, 24.4], { ...b, w: 1.2, sill: 6.2, spring: 9.1 });
  row(k, R, ...zones[0], 10.7, EAVE, [2.2], { ...b, ledge: false, w: 1.15, sill: 11.3, spring: 15.9, rise: .55 });
  row(k, R, ...zones[1], 10.7, EAVE, four, { ...b, ledge: false, w: 1.05, sill: 11.3, spring: 15.9, rise: .5 });
  row(k, R, ...zones[2], 10.7, EAVE, [23.4], { ...b, w: 1.5, sill: 11.3, spring: 15.8, rise: .75, blind: [0] });
  const l = s => L.L - s;
  row(k, L, l(2.8), L.L, 0, 5.3, [l(1.4)], { colour: gold, finish: ST, w: 1, sill: 1, spring: 3.6 });
  row(k, L, l(2.8), L.L, 5.3, 10.7, [l(1.4)], { colour: gold, finish: ST, w: .95, sill: 5.75, spring: 8.8, rise: .7 });
  row(k, L, l(2.8), L.L, 10.7, EAVE, [l(1.4)], { colour: gold, finish: ST, w: .95, sill: 12.9, spring: 15.55, rise: .47 });
  row(k, L, 0, l(8.3), 0, 5.3, [], b); row(k, L, 0, l(8.3), 5.3, 10.7, [3.2, 9.4, 12.6], { ...b, w: 1.1, sill: 6.2, spring: 8.8, rise: .25, seg: 2 });
  row(k, L, 0, l(8.3), 10.7, EAVE, [9.6, 11.4, 13.2], { ...b, w: 1, sill: 14.4, spring: 16.4, rise: .25, seg: 2 });
  k.wall(L.at(l(8.4)), L.at(l(2.7)), 0, EAVE, { wall: brick, finish: BR, blank: true });
  const cols = [2.3, 9.75, 14.1, 19.6];
  row(k, N, 0, N.L, 0, 5.3, [], b);
  for (const [y, h] of [[5.3, 5.4], [10.7, 3.3], [14, 4]]) row(k, N, 0, N.L, y, y + h, cols, { ...b, w: 1.1, sill: y + .8, spring: y + 2.8, rise: .22, seg: 2 });
  const shaft = F.ring([[-13.9, -9.25], [-11.45, -9.3], [-11.3, -3.8], [-13.65, -3.8]]);
  k.prism(shaft, 0, 23.1, { wall: brick, finish: BR, blank: true }, false); k.prism(shaft, 23.1, 23.35, { wall: '#8e9094', blank: true }, '#8d9195');
  if (k.lod > 1) return;
  for (const s of four) { trim(k, R, s, 1.05, 11.3, 15.9, .5); slab(k, R, s - .52, s + .52, -.24, -.02, 13.4, 14.1, cream, { finish: ST, bottom: true }); trim(k, R, s, 1.15, 6.2, 9, .35); }
  trim(k, R, 2.2, 1.15, 11.3, 15.9, .55); slab(k, R, 1.65, 2.75, -.24, -.02, 13.4, 14.1, cream, { finish: ST, bottom: true }); trim(k, R, 1.4, .95, 6.2, 8.9, .3); trim(k, R, 3.3, .95, 6.2, 8.9, .3);
  hood(k, R, { s: 23.4, spring: 15.8, w: 1.5, rise: .75, r: .3, d1: .08, colour: cream, finish: ST, seg: 4, inner: false });
  for (const [s, w, y0, y1] of [[22.2, 1.2, 6.2, 9.1], [24.4, 1.2, 6.2, 9.1], [22.1, 1, 2.4, 4.2], [23.6, 1, 2.4, 4.2], [25.1, 1, 2.4, 4.2], [2.6, 1.2, 1.1, 3.4]]) { slab(k, R, s - w / 2 - .15, s + w / 2 + .15, 0, .09, y1, y1 + .32, cream, { finish: ST, bottom: true }); slab(k, R, s - w / 2 - .12, s + w / 2 + .12, 0, .1, y0 - .16, y0, cream, { finish: ST, bottom: true }); }
  slab(k, R, 6.7, 19.3, 0, .16, 4.3, 4.75, cream, { finish: ST, bottom: true });
  for (const s of four) slab(k, R, s - 1.05, s + 1.05, 0, .1, .58, .75, granite, { finish: ST, bottom: true });
  for (const [y, h] of [[5.05, .22], [10.55, .2]]) slab(k, R, 0, R.L, 0, .1, y, y + h, cream, { finish: ST, bottom: true });
  for (const [a, c] of [[0, 1.3], [3.1, 4.4], [6.7, 7.5], [9.3, 10.6], [12.4, 13.9], [15.7, 17.1], [18.9, 19.3], [21.3, 22.3], [24.5, R.L]]) slab(k, R, a, c, 0, .07, 15.7, 15.9, cream, { finish: ST });
  slab(k, R, 6.7, 19.3, 0, .1, 17.9, 18.08, cream, { finish: ST, bottom: true });
  slab(k, R, 0, .55, 0, .06, 5.3, 17.7, gold, { finish: ST }); slab(k, R, 0, .6, 0, .08, 0, 5.05, gold, { finish: ST });
  for (const s of [6.72, 19.32]) slab(k, R, s - .06, s + .06, .1, .22, .1, 22.4, iron);
  slab(k, L, l(2.8), L.L, 0, .14, 10.6, 10.8, pink, { finish: ST, bottom: true }); slab(k, L, l(2.8), L.L, 0, .12, 13.16, 13.32, pink, { finish: ST, bottom: true });
  hood(k, L, { s: l(1.4), spring: 15.55, w: .95, rise: .47, r: .42, d1: .08, colour: pale, alt: pink, finish: ST, seg: 5, inner: false }); hood(k, L, { s: l(1.4), spring: 8.8, w: .95, rise: .7, r: .42, d1: .08, colour: pale, alt: pink, finish: ST, seg: 5, inner: false });
  for (const s of [5.7, l(8.75)]) slab(k, L, s - .06, s + .06, 0, .12, 4.4, 22.4, '#a7a8a6');
  for (const [s, w, y] of [[3.2, 1.1, 6.2], [9.4, 1.1, 6.2], [12.6, 1.1, 6.2], [9.6, 1, 14.4], [11.4, 1, 14.4], [13.2, 1, 14.4]]) slab(k, L, s - w / 2 - .1, s + w / 2 + .1, 0, .08, y - .15, y, granite, { finish: ST, bottom: true });
  for (const s of cols) for (const y of [6.1, 11.5, 14.8]) slab(k, N, s - .66, s + .66, 0, .09, y - .15, y, granite, { finish: ST, bottom: true });
  escape(k, R, 1.15, 4.1, [5.75, 11, 14.2]); escape(k, N, 8.6, 15.2, [5.6, 11, 14.3]);
}

function chimneys(k) {
  const spec = { wall: brick, finish: BR, blank: true };
  const stack = (f, s0, s1, d0, d1, y0, y1) => { const q = g => [f.at(s0 - g, d0 - g), f.at(s1 + g, d0 - g), f.at(s1 + g, d1 + g), f.at(s0 - g, d1 + g)]; k.prism(q(0), y0, y1, spec, false); if (k.lod > 1) return k.cap(q(0), y1, '#2d2a28'); k.prism(q(.08), y1, y1 + .16, spec, brick); k.cap(q(.08), y1, brick, BR, true); k.prism(q(0), y1 + .16, y1 + .42, spec, '#2c2927'); k.prism(q(.1), y1 + .42, y1 + .54, { wall: '#9d9484', blank: true }, '#2c2927'); k.cap(q(.1), y1 + .42, '#9d9484', 0, true); };
  stack(R, 4.42, 6.55, -.85, .14, 0, 24.3); stack(R, 19.5, 21.2, -.85, .14, 0, 24.3);
  stack(L, 5.9, 6.8, -.6, .14, 5.5, 23.9);
  stack(N, 3.75, 4.75, -.9, .12, 17.74, 24.2); stack(N, 17.4, 18.4, -.9, .12, 17.74, 24.2);
}

function rearDormers(k) {
  for (const s of [2.3, 7, 11.2, 14.6, 19.9]) {
    if (k.lod > 1) { pane(k, N, s - .6, s + .6, 18.6, 21, '#c8cac5', { d: -.05 }); continue; }
    const g = shift(N, .02), white = '#b9bab4', back = lean(21.6);
    row(k, g, s - .85, s + .85, EAVE + .02, 21.5, [s], { colour: white, finish: SURF.PAINT, w: 1.05, sill: 18.55, spring: 20.7, rise: .4, depth: .2, bars: [1, 1], seg: 3 });
    for (const e of [-1, 1]) { k.poly([xyz(N, s + e * .85, .02, EAVE), xyz(N, s + e * .85, .02, 21.5), xyz(N, s + e * .85, back, 21.5), xyz(N, s + e * .85, -.12, EAVE)], dusk, SURF.SLATE, [N.u[0] * e, 0, N.u[1] * e]); if (!k.lod) slab(k, g, s + e * .7 - .12, s + e * .7 + .12, 0, .1, 18.1, 20.8, '#c6c7c1', { finish: SURF.PAINT, bottom: true }); }
    slab(k, N, s - 1.05, s + 1.05, back - .1, .3, 21.5, 21.75, '#c6c7c1', { finish: SURF.PAINT, bottom: true });
    if (!k.lod) hood(k, g, { s, spring: 20.7, w: 1.05, rise: .4, r: .18, d1: .08, colour: '#cfd0ca', finish: SURF.PAINT, seg: 3, inner: false });
  }
}

function lowWings(k) {
  const spec = { wall: brick, finish: BR, blank: true };
  const rear = [[-11.4, 13], [8.8, 13.05], [8.8, 15.3], [-11.4, 15.3]], left = [[-15.5, -3.5], [-11.5, -3.5], [-11.4, 16.1], [-15.5, 16.1]];
  const f = W(rear[2], rear[3]), e = W(rear[1], rear[2]), w = W(left[3], left[0]), a = W(left[0], left[1]), b = W([-11.4, 16.1], left[3]), c = W([-11.4, 15.3], [-11.4, 16.1]);
  row(k, f, 0, f.L, 0, 3.8, [2.4, 6.6, 11, 16], { colour: brick, finish: BR, w: [1.1, 1.3, 1.1, 1.3], sill: .9, spring: 2.8, depth: .22 }); k.wall(e.a, e.b, 0, 3.8, spec);
  k.wall(c.a, c.b, 0, 4.2, spec); row(k, w, 0, w.L, 0, 4.2, [], { colour: brick, finish: BR }); row(k, a, 0, a.L, 0, 4.2, [2.3], { colour: brick, finish: BR, w: 1.1, sill: .12, spring: 2.35, depth: .25, bars: [0, 1] }); k.wall(b.a, b.b, 0, 4.2, spec);
  k.wall(L.at(0), W([-11.4, 15.3], [-11.4, 13]).a, 3.8, 4.2, spec);
  const roof = (r, y) => k.roof(F.ring(r), y, { floor: '#8d8674', wall: brick, height: .4, thick: .28, finish: BR, coping: '#6b6d6e' }); roof(rear, 3.8); roof(left, 4.2);
  if (k.lod > 1) return;
  for (const [x, z, h] of [[-9.6, 14.3, 1.5], [-6.6, 14.2, 1.35], [-4.6, 14.2, 1.1]]) { F.box(k, x - .7, x + .7, z - .55, z + .55, 3.82, 3.8 + h, '#b9bcba'); if (!k.lod) { const p = at(x, z); k.cyl(p[0], p[1], .4, .4, 3.8 + h, 3.86 + h, '#3d4042', { seg: 12 }); } }
}

function plant(k) {
  if (k.lod > 1) { F.box(k, -4.4, -3.6, -1.2, -.4, TOP, 27.2, '#86604f'); return; }
  const y = TOP;
  F.box(k, -5.3, -2.7, -2, .4, y, y + .7, '#8c8274', { finish: SURF.BRICK }); k.loft(F.ring([[-5.3, -2], [-2.7, -2], [-2.7, .4], [-5.3, .4]]), y + .7, F.ring([[-4.45, -1.25], [-3.55, -1.25], [-3.55, -.35], [-4.45, -.35]]), y + 1.2, '#94897a', SURF.CONCRETE);
  k.prism(F.ring([[-4.4, -1.2], [-3.6, -1.2], [-3.6, -.4], [-4.4, -.4]]), y + 1.1, 27, { wall: '#8a5b4c', finish: BR, blank: true }, false); k.prism(F.ring([[-4.5, -1.3], [-3.5, -1.3], [-3.5, -.3], [-4.5, -.3]]), 27, 27.2, { wall: '#a39d92', blank: true }, '#2c2927'); k.cap(F.ring([[-4.5, -1.3], [-3.5, -1.3], [-3.5, -.3], [-4.5, -.3]]), 27, '#a39d92', 0, true);
  const d = at(1.4, -1.2); k.cyl(d[0], d[1], .7, .62, y, y + .75, '#7c6a5e', { seg: 14 }); k.dome(d[0], d[1], .74, y + .75, .4, '#85766a', { seg: 14, rings: 3 });
  for (const [x, z] of [[-5, -5.1], [-1.1, -5.4]]) { F.box(k, x - .65, x + .65, z - 1.15, z + 1.15, y + .15, y + 1.45, '#c1c4c3', { bottom: true }); F.box(k, x - .7, x + .7, z - .9, z - .7, y, y + .15, '#55585a'); F.box(k, x - .7, x + .7, z + .7, z + .9, y, y + .15, '#55585a'); if (!k.lod) for (const g of [-.5, .5]) { const p = at(x, z + g); k.cyl(p[0], p[1], .4, .4, y + 1.45, y + 1.51, '#404446', { seg: 12 }); } }
  F.box(k, -6.9, -6, -3.4, -2.5, y, y + .35, '#5d6163'); F.box(k, -6.8, -6.1, -3.3, -2.6, y + .35, y + .4, '#8fa3ad');
  if (!k.lod) for (const [x, z] of [[-7.2, 7.1], [-5.2, 7.5], [-4, 5.2], [3, 7.8], [6.2, 2], [6.5, -6]]) { const p = at(x, z); k.cyl(p[0], p[1], .14, .14, y, y + .5, '#b3b6b4', { seg: 8 }); k.cyl(p[0], p[1], .24, .2, y + .5, y + .62, '#9fa2a0', { seg: 8 }); }
}

function far(k) {
  const body = [A, B, C, D].map(p => at(...p)), ring = q => q.map(p => at(...p));
  k.wall(S.a, S.b, 0, EAVE, { wall: gold, finish: ST, blank: true }); for (const f of [R, N, L]) k.wall(f.a, f.b, 0, EAVE, { wall: brick, finish: BR, blank: true });
  slab(k, S, 0, S.L, 0, .55, 17.6, 18.05, copper); pane(k, S, .8, 22.2, .6, 4.5, '#23292d', { d: .05 }); pane(k, S, .7, 22.3, 4.6, 5.3, '#a7a294', { d: .08 });
  for (const s of [...bays.left[2], ...bays.mid[2], ...bays.right[2]]) for (const [y0, y1] of [[5.8, 9.2], [11, 13], [13.8, 16]]) pane(k, S, s - .5, s + .5, y0, y1, '#252c30', { d: .06 });
  for (const y of [10.6, 13.2, 5.3]) pane(k, S, 0, S.L, y, y + .3, pink, { d: .05 });
  for (const s of [8.4, 11.5, 14.8, 18]) for (const [y0, y1] of [[1, 4.2], [6.2, 9.3], [11.3, 16.3], [18.6, 21]]) pane(k, R, s - .55, s + .55, y0, y1, '#2b343b', { d: .06 });
  for (const s of [2.3, 9.75, 14.1, 19.6]) for (const y of [6.1, 11.5, 14.8]) pane(k, N, s - .5, s + .5, y, y + 2, '#2b343b', { d: .06 });
  mansardFar(k); chimneys(k);
  k.prism(ring([[-13.9, -9.25], [-11.45, -9.3], [-11.3, -3.8], [-13.65, -3.8]]), 0, 23.3, { wall: brick, finish: BR, blank: true }, '#8d9195');
  k.prism(ring([[-11.4, 13], [8.8, 13.05], [8.8, 15.3], [-11.4, 15.3]]), 0, 4.2, { wall: brick, finish: BR, blank: true }, '#8d8674'); k.prism(ring([[-15.5, -3.5], [-11.5, -3.5], [-11.4, 16.1], [-15.5, 16.1]]), 0, 4.6, { wall: brick, finish: BR, blank: true }, '#8d8674');
  for (const [s, h, y] of [[X(-7.7), 1.2, 22.5], [X(0), 2.6, 24.5], [X(7.7), 1.2, 22.5]]) {
    k.poly([[s - h, EAVE], [s + h, EAVE], [s + h, y - h * .85], [s, y], [s - h, y - h * .85]].map(([a, b]) => xyz(S, a, .1, b)), gold, ST, [S.n[0], 0, S.n[1]]); pane(k, S, s - h * .55, s + h * .55, 18.3, 20.8, '#1d2422', { d: .16 });
    for (const e of [-1, 1]) up(k, [xyz(S, s + e * h, .1, y - h * .85), xyz(S, s, .1, y), xyz(S, s, -2, y), xyz(S, s + e * h, -2, y - h * .85)], '#6b6458', 0);
  }
  slab(k, S, 1.5, S.L - 1.5, -1.6, -1.45, TOP, 23.2, copper); rearDormers(k); plant(k);
}
const mansardFar = k => mansard(k);

function build(k) {
  if (k.lod > 1) return far(k);
  shops(k); storeys(k, S, bays.left); storeys(k, S, bays.right); centre(k); porch(k, X(-2.8)); porch(k, X(2.8)); cornice(k);
  mansard(k); sideDormer(k, X(-7.7)); sideDormer(k, X(7.7)); centreDormer(k); flanks(k); chimneys(k); rearDormers(k); lowWings(k); plant(k); clock(k);
}

const outline = F.ring([[-11.7, -12.8], [-4.3, -13.1], [4.3, -13.5], [11.5, -13.3], [10.4, 13.2], [8.9, 15.4], [-11.3, 16.2], [-15.6, 16.2], [-15.6, -3.6], [-14, -3.7], [-14, -9.4], [-11.8, -9.4]]);
export const thompsonSquare = [{ name: 'Charlestown Savings Bank, Thompson Square', home: 'charlestown', wide: true, ghost: true, outline: [outline], height: 27.4, error: [.12, .7, 3], build }];
