import { tidy, SURF } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import * as base from './causeway-parts.js';

const { sides } = base;

export const GLASS = '#3b4b57';
const wear = { wall: SURF.LIMESTONE, trim: SURF.LIMESTONE };
export const clad = (wall, trim, draw) => F => { Object.assign(wear, { wall, trim }); draw(F); };
function dress(k, map, draw, names = ['body', 'facade']) {
  const held = names.map(n => k.batches[n]).filter(Boolean).map(b => [b, Object.hasOwn(b, 'v'), b.v]);
  for (const [b, , v] of held) b.v = (...a) => { a[5] = map[a[5]] ?? a[5]; return v.apply(b, a); };
  try { return draw(); } finally { for (const [b, own, v] of held) if (own) b.v = v; else delete b.v; }
}
const asWall = f => (k, ...a) => dress(k, { [SURF.BRICK]: wear.wall }, () => f(k, ...a)), asTrim = f => (k, ...a) => dress(k, { 0: wear.trim }, () => f(k, ...a));
export const plain = asWall(base.plain), blank = asWall(base.blank), line = asTrim(base.line);
export const cut = (k, f, o) => dress(k, { [SURF.BRICK]: wear.wall, 0: wear.trim }, () => dress(k, { [SURF.BRICK]: wear.wall }, () => base.cut(k, f, { set: .34, lip: .13, ...o }), ['facade']), ['body']);
export function crown(k, f, y, colour, o = {}) {
  const h = o.h ?? .9, out = o.out ?? .6, x = out * .9;
  dress(k, { 0: wear.trim }, () => {
    base.crown(k, f, y, colour, o);
    if (k.lod) return;
    const P = f.at, A = tone(k, colour, .74), B = tone(k, colour, .98), n = (u, v) => [f.n[0] * u, v, f.n[1] * u];
    for (const [lo, hi, a, b] of [[y - h * .3, y - h * .12, out, out + .07], [y - h * .12, y, out + .07, out + .16], [y - h * .55, y - h * .42, out * .6, out * .72]]) quad(k, [P(-x, a, lo), P(f.L + x, a, lo), P(f.L + x, b, hi), P(-x, b, hi)], [A, A, B, B], n(1, -.5));
    quad(k, [P(-x, out + .16, y), P(f.L + x, out + .16, y), P(f.L + x, 0, y + .05), P(-x, 0, y + .05)], [B], [0, 1, 0]);
    if (out > .74) for (let i = 0, m = Math.max(2, Math.round(f.L / 2.1)); i <= m; i++) { const t = Math.min(f.L - .2, Math.max(.2, f.L * i / m)); slab(k, f, t - .14, t + .14, y - h * .62, y - h * .3, 0, out * .9, colour, { top: false, lo: .7 }); slab(k, f, t - .1, t + .1, y - h * .98, y - h * .62, 0, out * .5, colour, { top: false, lo: .66 }); }
  });
}
export const fronts = (k, F, f, o) => dress(k, o.iron ? {} : { 0: wear.trim }, () => base.fronts(k, F, f, o), ['body']);
export function portal(k, f, t, { w = 1.7, h = 3.1, deep = .46, leaf = '#4a3b2a', frame: rim = '#2b2e30', surround = '#c9c6bc', band = .34, out = .16, glass = '#39423f', panes = 2, brass = '#b08a45', hood = true, metal = 0 } = {}) {
  const a = t - w / 2, b = t + w / 2, trans = h > 2.9 ? 2.45 : h;
  if (k.lod > 1) return;
  dress(k, { 0: wear.trim }, () => {
    for (const [u, v, s] of [[a - band, a, 1], [b, b + band, -1]]) { slab(k, f, u, v, 0, h + band, -deep, out, surround, { top: false, lo: .86 }); if (!k.lod) { slab(k, f, s > 0 ? u : v - .09, s > 0 ? u + .09 : v, 0, h + band, out, out + .07, surround, { lo: .84 }); slab(k, f, u - .04, v + .04, 0, .42, out, out + .09, surround, { lo: .76 }); } }
    slab(k, f, a, b, h, h + band, -deep, out, surround, { left: false, right: false, lo: .86 });
    if (!k.lod) { slab(k, f, a - band, b + band, h + band - .09, h + band, out, out + .07, surround); slab(k, f, t - .17, t + .17, h - .05, h + band + .06, out, out + .13, surround, { lo: .8 }); }
    if (hood) { slab(k, f, a - band - .12, b + band + .12, h + band, h + band + .12, 0, out + .22, surround, { lo: .8 }); slab(k, f, a - band - .22, b + band + .22, h + band + .12, h + band + .28, 0, out + .4, surround, { lo: .92 }); if (!k.lod) for (const c of [a - band * .5, b + band * .5]) { slab(k, f, c - .1, c + .1, h + band - .32, h + band, out, out + .32, surround, { lo: .72 }); slab(k, f, c - .08, c + .08, h + band - .56, h + band - .32, out, out + .17, surround, { lo: .7 }); } }
  });
  slab(k, f, a - .1, b + .1, 0, .07, -deep, out + .22, '#8d8a82', { finish: SURF.GRANITE });
  k.wall(f.p(a, -deep), f.p(b, -deep), .07, h, { wall: leaf, glass, refl: .4, bay: w / panes, floor: h - .07, win: [.62, .7], recess: .05, bars: [0, 2], metal }, 0, 1);
  if (k.lod) return;
  const m = { metal: true };
  for (const u of [a, b - .07]) slab(k, f, u, u + .07, .07, h, -deep, -deep + .12, rim, m); slab(k, f, a, b, h - .08, h, -deep, -deep + .12, rim, m); if (trans < h) slab(k, f, a, b, trans, trans + .09, -deep, -deep + .11, rim, m);
  for (let i = 0; i < panes; i++) { const u = a + .07 + (w - .14) * i / panes, v = a + .07 + (w - .14) * (i + 1) / panes; for (const [p, q, y0, y1] of [[u, u + .1, .1, trans], [v - .1, v, .1, trans], [u, v, trans - .1, trans], [u, v, .86, .98]]) slab(k, f, p, q, y0, y1, -deep, -deep + .065, leaf, metal ? m : {}); slab(k, f, u + .15, v - .15, .36, .78, -deep, -deep + .045, leaf, metal ? m : {}); slab(k, f, u + .03, v - .03, .1, .3, -deep, -deep + .075, brass, m); const g = i % 2 ? u + .07 : v - .07; slab(k, f, g - .02, g + .02, 1, 1.42, -deep + .1, -deep + .14, brass, m); for (const y of [1.02, 1.38]) slab(k, f, g - .015, g + .015, y, y + .03, -deep + .04, -deep + .12, brass, m); }
}
export const heading = f => (Math.atan2(f.n[0], -f.n[1]) * 180 / Math.PI + 360) % 360;
export const faces = (f, a, w = 18) => Math.abs((heading(f) - a + 540) % 360 - 180) <= w;
export const middle = ring => { const r = tidy(ring); return [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length]; };

export function bow(p, q, out, n, centre) {
  const d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(...d), m = [(p[0] + q[0]) / 2 - centre[0], (p[1] + q[1]) / 2 - centre[1]];
  let u = [-d[1] / L, d[0] / L]; if (u[0] * m[0] + u[1] * m[1] < 0) u = u.map(v => -v);
  return Array.from({ length: n }, (_, i) => { const t = i / n, h = out * 4 * t * (1 - t); return [p[0] + d[0] * t + u[0] * h, p[1] + d[1] * t + u[1] * h]; });
}
export const along = (p, q, n) => Array.from({ length: n + 1 }, (_, i) => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]);

export function courses(k, f, t0, t1, y0, y1, colour, { step = .62, out = .08, gap = .05, left = true, right = true } = {}) {
  if (k.lod) return slab(k, f, t0, t1, y0, y1, 0, out, colour, { top: false, bottom: false, left, right, finish: wear.trim });
  const n = Math.max(1, Math.round((y1 - y0) / step)), h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) slab(k, f, t0, t1, y0 + i * h + gap / 2, y0 + (i + 1) * h - gap / 2, 0, out, colour, { left, right, finish: wear.trim, lo: .94 + (i % 3) * .03, hi: .96 + (i % 2) * .04 });
}
export function pilaster(k, f, c, w, y0, y1, out, colour, { flutes = 0, capital = 0, base = .5, back = -.34 } = {}) { dress(k, { 0: wear.trim }, () => {
  slab(k, f, c - w / 2, c + w / 2, y0, y1, back, out, colour, { top: false, bottom: false, lo: .88 });
  if (k.lod) return;
  if (base) slab(k, f, c - w / 2 - .08, c + w / 2 + .08, y0, y0 + base, back, out + .09, colour, { bottom: false, lo: .8 });
  const head = y1 - capital;
  for (let i = 0; i < flutes; i++) { const t = c - w / 2 + w * (i + .5) / flutes, r = w / flutes * .24; quad(k, [f.at(t - r, out + .006, y0 + base + .25), f.at(t + r, out + .006, y0 + base + .25), f.at(t + r, out + .006, head - .2), f.at(t - r, out + .006, head - .2)], [tone(k, colour, .56)], [f.n[0], 0, f.n[1]]); }
  if (!capital) return;
  slab(k, f, c - w / 2 - .05, c + w / 2 + .05, head - .08, head + .04, back, out + .06, colour);
  for (const [a, h, o] of [[.06, .45, .1], [.13, .36, .18]]) { const y = head + .04 + (o > .1 ? capital * .48 : 0); slab(k, f, c - w / 2 - a, c + w / 2 + a, y, y + capital * h, back, out + o, colour, { lo: .72 }); }
  for (const e of [-1, 0, 1]) slab(k, f, c + e * w * .36 - .09, c + e * w * .36 + .09, head + capital * .2, head + capital * .74, out, out + .25, colour, { lo: .7 });
  slab(k, f, c - w / 2 - .2, c + w / 2 + .2, y1 - capital * .14, y1, back, out + .24, colour);
}); }
export function tall(k, f, a, b, y0, y1, n, { bar = '#2b3032', spandrel = bar, band = .9, set = -.26, panes = 3, glass = GLASS, metal = .5, studs = 0, finish = 0 } = {}) {
  const H = (y1 - y0) / n, w = (b - a) / panes;
  for (let i = 0; i < n; i++) {
    const lo = y0 + i * H, hi = i < n - 1 ? lo + H - band : y1;
    k.wall(f.p(a, set), f.p(b, set), lo, hi, { wall: bar, glass, refl: .42, bay: w, floor: hi - lo, win: [.9, .93], recess: .06, bars: [0, 1], metal }, 0, i + 2);
    if (i === n - 1 || k.lod > 1) continue;
    slab(k, f, a, b, hi, lo + H, set - .03, set + .08, spandrel, { left: false, right: false, lo: .85, finish });
    if (!k.lod) for (let j = 0; j < panes; j++) slab(k, f, a + j * w + .16, a + (j + 1) * w - .16, hi + .16, lo + H - .16, set + .08, set + .13, spandrel, { lo: .8, finish });
  }
  if (!k.lod) for (let j = 1; j < panes; j++) slab(k, f, a + j * w - .05, a + j * w + .05, y0, y1, set, set + .12, bar, { top: false, bottom: false });
  for (let i = 0; i < studs && !k.lod; i++) { const t = a + (b - a) * (i + .5) / studs; slab(k, f, t - .09, t + .09, y1, y1 + .28, set, set + .2, spandrel, { finish }); }
}
export function cloth(k, f, t0, t1, y, { out = 1.15, drop = .85, colour }) {
  const A = tone(k, colour), B = tone(k, colour, .84), D = tone(k, colour, .45), P = f.at;
  quad(k, [P(t0, out, y - drop), P(t1, out, y - drop), P(t1, .1, y), P(t0, .1, y)], [A, A, B, B], [f.n[0] * drop, out, f.n[1] * drop], SURF.CANVAS);
  quad(k, [P(t0, out, y - drop - .015), P(t1, out, y - drop - .015), P(t1, .1, y - .02), P(t0, .1, y - .02)], [D], [-f.n[0] * drop, -out, -f.n[1] * drop]);
  quad(k, [P(t0, out, y - drop - .28), P(t1, out, y - drop - .28), P(t1, out, y - drop), P(t0, out, y - drop)], [B, B, A, A], [f.n[0], 0, f.n[1]], SURF.CANVAS);
  for (const [t, s] of [[t0, -1], [t1, 1]]) quad(k, [P(t, .1, y - drop), P(t, out, y - drop - .28), P(t, out, y - drop), P(t, .1, y)], [D, B, A, B], [f.u[0] * s, 0, f.u[1] * s]);
}
export function banner(k, f, t, y, len, colour = null, stem = '#1d2022') {
  const m = { metal: true }, tip = [t, .35 + len * .62, y + len * .78], steps = 8;
  const P = e => f.at(t, .1 + (tip[1] - .1) * e, y + (tip[2] - y) * e);
  for (let i = 0; i < steps; i++) { const a = P(i / steps), b = P((i + 1) / steps), r = .05 - i * .003; for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) quad(k, [[a[0] + f.u[0] * dx, a[1] + dy, a[2] + f.u[1] * dx], [b[0] + f.u[0] * dx, b[1] + dy, b[2] + f.u[1] * dx], [b[0] + f.u[0] * dy, b[1] - Math.abs(dx), b[2] + f.u[1] * dy], [a[0] + f.u[0] * dy, a[1] - Math.abs(dx), a[2] + f.u[1] * dy]], [tone(k, stem)], [f.u[0] * dx, dy || .01, f.u[1] * dx], 0, true); }
  slab(k, f, t - .16, t + .16, y - .16, y + .16, 0, .2, '#a9793c', m);
  if (!colour) return;
  const rows = colour === 'us' ? 7 : 1, fall = 2.1, e0 = .5, e1 = .97;
  for (let r = 0; r < rows; r++) for (const s of [1, -1]) {
    const c = colour === 'us' ? r % 2 ? '#ece8df' : '#a92f35' : colour, x = r / rows, z = (r + 1) / rows, q = (e, v) => { const p = P(e0 + (e1 - e0) * e), w = Math.sin(v * 5 + e * 3) * .12; return [p[0] + f.u[0] * (w + s * .004), p[1] - v * fall, p[2] + f.u[1] * (w + s * .004)]; };
    quad(k, [q(x, 0), q(z, 0), q(z, 1), q(x, 1)], [tone(k, c), tone(k, c), tone(k, c, .8), tone(k, c, .8)], [f.u[0] * s, .05, f.u[1] * s]);
    if (colour === 'us' && r > 3) quad(k, [q(x, 0), q(z, 0), q(z, .42), q(x, .42)].map(p => [p[0] + f.u[0] * s * .01, p[1], p[2] + f.u[1] * s * .01]), [tone(k, '#26375f')], [f.u[0] * s, .05, f.u[1] * s]);
  }
}
export function bust(k, x, z, s, glow) {
  const IRON = '#1b1e20', m = { metal: true };
  k.cyl(x, z, .28, .24, 0, .28, IRON, { seg: 10, ...m }); k.cyl(x, z, .19, .1, .28, 1.05, IRON, { seg: 10, ...m }); k.cyl(x, z, .075, .058, 1.05, 3.7, IRON, { seg: 8, ...m, cap: false });
  for (const y of [1.02, 3.55]) k.cyl(x, z, .12, .12, y, y + .09, IRON, { seg: 8, ...m });
  k.cyl(x, z, .07, .17, 3.66, 3.86, IRON, { seg: 10, ...m }); k.cyl(x, z, .15, .23, 3.86, 4.14, '#efe7d4', { seg: 12, cap: false }); k.dome(x, z, .23, 4.14, .3, '#e6ddc8', { seg: 12, rings: 4 }); k.cyl(x, z, .05, .012, 4.42, 4.62, IRON, { seg: 6, ...m });
  glow.push([x, 4, z, '#ffdca6']);
}
export const teller = tint => q => {
  const { a, b, depth, crate } = q, L = b - a, m = (a + b) / 2;
  crate(m, depth - .06, L * .94, .08, .03, 3, tint, undefined, .9); crate(m, depth - .12, L * .5, .05, 1.8, 2.35, '#f4f3ee', undefined, 1.3); crate(m, depth - 1.4, L * .66, .7, .03, 1.1, '#cbb593', '#efece4');
  for (const t of [a + .7, b - .7]) { crate(t, 1.5, .7, .6, .03, 1.75, '#d5d9dc'); crate(t, 1.18, .5, .04, 1, 1.4, tint, undefined, 1.5); }
  crate(m, 1.9, 1.3, .6, .2, .46, tint); crate(m, 1.55, 1.3, .12, .46, .92, tint);
};
export const showroom = tint => q => {
  const { a, b, depth, crate, R, y1 } = q, n = Math.max(1, Math.floor((b - a) / 2.3));
  for (let i = 0; i < n; i++) {
    const t = a + (b - a) * (i + .5) / n, c = [tint, '#3f5f6c', '#b9813c', '#6f6a62'][Math.floor(R() * 4)];
    if (i % 2) { crate(t, 1.4, 1.5, .7, .7, .75, '#c7a271'); for (const e of [-.6, .6]) crate(t + e, 1.4, .06, .6, .03, .7, '#2a2c2e'); crate(t, 2.1, .5, .5, .42, .5, c); crate(t, 2.35, .5, .07, .5, 1.05, c); }
    else { crate(t, 1.5, 1.6, .75, .16, .44, c); crate(t, 1.84, 1.6, .14, .44, .86, c); for (const e of [-.74, .74]) crate(t + e, 1.5, .14, .75, .44, .64, c); }
    crate(t, depth - .15, 1.5, .25, .03, 2.3, '#e6e0d4', undefined, .95); crate(t, depth * .55, .03, .03, 2.6, y1, '#222'); crate(t, depth * .55, .5, .5, 2.42, 2.6, '#ffe9c4', undefined, 2);
  }
};
export const market = q => {
  const { a, b, depth, crate, R } = q, C = ['#c8452f', '#e0a93a', '#3f7a4d', '#2f6a95', '#e9e4d6', '#8a4a86'];
  for (let t = a + .6; t < b - .4; t += 1.1) for (let y = 0; y < 4; y++) { crate(t, depth - .25, 1, .4, .25 + y * .5, .3 + y * .5, '#8c8f90'); for (let i = 0; i < 4; i++) crate(t - .36 + i * .24, depth - .3, .18, .22, .3 + y * .5, .55 + y * .5 + R() * .12, C[Math.floor(R() * 6)], undefined, 1.1); }
  crate(b - 1.1, 1.6, 1.5, .6, .03, 1, '#5b4636', '#d8d2c4'); for (let i = 0; i < 5; i++) crate(a + .5 + i * .32, .7, .26, .5, .03, .7 + R() * .3, C[i]);
};
export { sides };
