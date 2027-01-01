import { SURF, tidy, arch, beam } from './kit.js';
import { span, facing } from './westend-parts.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';

export const axis = { at: [-906.5, 783.7], turn: -.35072 };
const C = Math.cos(axis.turn), S = Math.sin(axis.turn);
export const west = ([x, z]) => [axis.at[0] + x * C - z * S, axis.at[1] + x * S + z * C];
export const same = p => p;
export const sides = (ring, place = same) => {
  const r = tidy(ring);
  return r.map((a, i) => {
    const b = r[(i + 1) % r.length], n = facing(a, b);
    return { ...frame(place(a), place(b)), i, from: a, to: b, dir: Math.abs(n[1]) >= Math.abs(n[0]) ? n[1] > 0 ? 's' : 'n' : n[0] > 0 ? 'e' : 'w' };
  });
};
export const north = (x0, x1, z) => frame(west([x0, z]), west([x1, z]));
export const south = (x0, x1, z) => frame(west([x1, z]), west([x0, z]));
export const bays = (L, n, pier, end = pier) => Array.from({ length: n }, (_, i) => [L * i / n + (i ? pier : end) / 2, L * (i + 1) / n - (i < n - 1 ? pier : end) / 2]);

export function windows(k, f, { t0 = 0, t1 = f.L, y0, y1, cols, rows, wall, finish = 0, glass = '#36454f', refl = .35, win = [.5, .6], recess = .26, bars = [1, 1], metal = 0, back = 0, sill = null, lintel = null, jamb = null, trim = '#d8d0bf', seed = 3, skip = null }) {
  const B = (t1 - t0) / cols, H = (y1 - y0) / rows;
  k.wall(f.p(t0, -back), f.p(t1, -back), y0, y1, { wall, finish, glass, refl, bay: B, floor: H, win, recess, bars, metal }, 0, seed);
  if (k.lod || !(sill || lintel || jamb)) return;
  const w = B * win[0] / 2, h = H * win[1] / 2, o = { left: false, right: false };
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (skip?.(i, j)) continue;
    const c = t0 + B * (i + .5), m = y0 + H * (j + .5), e = jamb ? jamb[0] : .12;
    if (sill) slab(k, f, c - w - e, c + w + e, m - h - sill[0], m - h, -back, sill[1] - back, trim, o);
    if (lintel) slab(k, f, c - w - e, c + w + e, m + h, m + h + lintel[0], -back, lintel[1] - back, trim, o);
    if (jamb) for (const s of [-1, 1]) slab(k, f, c + s * (w + e / 2) - e / 2, c + s * (w + e / 2) + e / 2, m - h, m + h, -back, jamb[1] - back, trim, { top: false, bottom: false });
  }
}
export const band = (k, f, y0, y1, out, c, { t0 = -out, t1 = f.L + out, back = .1, finish = 0, lo = .86 } = {}) => slab(k, f, t0, t1, y0, y1, -back, out, c, { finish, lo });
export function cornice(k, f, y, h, out, c, { dentil = .55, t0 = 0, t1 = f.L, finish = 0, ends = true } = {}) {
  const e = ends ? 1 : 0, put = (a, b, o) => slab(k, f, t0 - o * e, t1 + o * e, y - h * a, y - h * b, -.1, o, c, { finish, lo: .84 });
  put(1, .72, out * .22); put(.42, .16, out * .78); put(.16, 0, out);
  if (k.lod) { put(.72, .42, out * .3); return; }
  put(.72, .42, out * .24);
  const gap = k.mobile ? dentil * 1.7 : dentil;
  for (let t = t0 + gap * .5, n = 0; t < t1 - .1; t += gap, n++) slab(k, f, t - gap * .24, t + gap * .24, y - h * .7, y - h * .44, out * .24, out * .52, c, { top: false });
}
export function piers(k, f, n, w, out, y0, y1, c, { t0 = 0, t1 = f.L, back = .1, finish = 0, rib = 0, cap = 0, foot = 0, ends = true } = {}) {
  for (let i = ends ? 0 : 1; i <= (ends ? n : n - 1); i++) {
    const m = t0 + (t1 - t0) * i / n, a = Math.max(t0, m - w / 2), b = Math.min(t1, m + w / 2);
    slab(k, f, a, b, y0, y1, -back, out, c, { finish, top: false, bottom: y0 > 1, lo: .88, hi: 1.02 });
    if (rib && !k.lod) for (const s of [-.28, 0, .28]) { const q = m + s * w; if (q - rib / 2 > t0 && q + rib / 2 < t1) slab(k, f, q - rib / 2, q + rib / 2, y0, y1, out, out + .09, c, { finish, top: false, bottom: false }); }
    if (cap) slab(k, f, a - .08, b + .08, y1 - cap, y1, -back, out + .12, c);
    if (foot) slab(k, f, a - .06, b + .06, 0, foot, -back, out + .08, c, { finish: SURF.GRANITE, lo: .66, hi: .86 });
  }
}
export function ground(k, f, open, { y1 = 4.4, top = 5.2, colour, finish = 0, deep = .7, out = .06, foot = .5, footing = '#8b857a', t0 = 0, t1 = f.L, low = null } = {}) {
  if (k.lod > 1) { k.wall(f.p(t0), f.p(t1), 0, top, { wall: colour, glass: '#4a5960', refl: .35, bay: 4.4, floor: top, win: [.8, .72], recess: .3, bars: [2, 1], ...low }); return; }
  const cuts = [...open].sort((a, b) => a[0] - b[0]);
  let at = t0;
  for (const [a, b] of [...cuts, [t1, t1]]) {
    if (a - at > .04) { slab(k, f, at, a, 0, y1, -deep, out, colour, { finish, top: false, bottom: false, lo: .8, hi: 1 }); if (foot) slab(k, f, at - .03, a + .03, 0, foot, -deep, out + .07, footing, { finish: SURF.GRANITE, lo: .7 }); }
    at = b;
  }
  slab(k, f, t0, t1, y1, top, -deep, out, colour, { finish, top: false, left: false, right: false });
}
export function barrel(k, f, t0, t1, y, { out = 1.8, rise = null, colour = '#2c5a3f', base = 0, legs = false } = {}) {
  const r = (t1 - t0) / 2, h = rise ?? r, m = (t0 + t1) / 2, n = k.lod ? 5 : 9, at = (i, o) => f.at(m - Math.cos(i / n * Math.PI) * r, o, y + Math.sin(i / n * Math.PI) * h), A = tone(k, colour), D = tone(k, colour, .42);
  for (let i = 0; i < n; i++) {
    const a = (i + .5) / n * Math.PI, u = -Math.cos(a), v = Math.sin(a) * r / h, N = [f.u[0] * u, v, f.u[1] * u];
    quad(k, [at(i, base), at(i, base + out), at(i + 1, base + out), at(i + 1, base)], [A], N, SURF.CANVAS);
    quad(k, [at(i, base), at(i, base + out), at(i + 1, base + out), at(i + 1, base)].map(p => [p[0], p[1] - .03, p[2]]), [D], N.map(q => -q), SURF.CANVAS);
  }
  quad(k, Array.from({ length: n + 1 }, (_, i) => at(i, base + out)), [tone(k, colour, .9)], [f.n[0], 0, f.n[1]], SURF.CANVAS);
  slab(k, f, t0, t1, y - .28, y, base, base + out, colour, { finish: SURF.CANVAS, top: false, bottom: false });
  slab(k, f, t0 + .02, t0 + .04, y - .28, y, base, base + out, colour, { finish: SURF.CANVAS });
  if (legs) for (const t of [t0 + .08, t1 - .08]) beam(k, f.at(t, base + out - .1, 0), f.at(t, base + out - .1, y), .07, '#b9bdbd', { metal: true });
}
export function opening(k, f, t, y, w, h, { glass = '#3a464d', trim = '#d8d0bf', rim = .38, out = .22, proud = .04, bars = true, frame: sash = '#3b4044', key = true } = {}) {
  const p = f.p(t, proud), q = f.p(t, proud + .03);
  arch(k, p[0], y, p[1], w + rim * 2, h + rim, f.n, trim, { rim, foot: 0, out, seg: 10 });
  arch(k, q[0], y, q[1], w, h, f.n, glass, { seg: 10 });
  if (k.lod) return;
  if (key) slab(k, f, t - .2, t + .2, y + h - .05, y + h + rim + .22, proud, out + proud + .1, trim);
  if (!bars) return;
  const o = proud + .09, r = w / 2, P = (u, v) => f.at(t + u, o, y + v);
  for (const u of [-w / 6, w / 6]) beam(k, P(u, 0), P(u, h - r + Math.sqrt(r * r - u * u) - .04), .08, sash);
  for (const v of [h - r, (h - r) * .5]) beam(k, P(-r, v), P(r, v), .1, sash);
}
export function rail(k, f, t0, t1, o, y, h, { colour = '#24282a', gap = .32, w = .05 } = {}) {
  for (const v of [y + .08, y + h]) slab(k, f, t0, t1, v, v + .06, o - .03, o + .03, colour, { rear: true });
  const g = k.lod || k.mobile ? gap * 2 : gap, n = Math.max(1, Math.round((t1 - t0) / g));
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; slab(k, f, t - w / 2, t + w / 2, y, y + h, o - w / 2, o + w / 2, colour, { top: false, bottom: false, rear: true }); }
}
export function column(k, f, t, o, r, y0, y1, c, { seg = 14, cap = .45 } = {}) {
  const p = f.p(t, o);
  k.cyl(p[0], p[1], r, r * .86, y0 + .3, y1 - cap, c, { seg, cap: false });
  slab(k, f, t - r * 1.3, t + r * 1.3, y0, y0 + .3, o - r * 1.3, o + r * 1.3, c); slab(k, f, t - r * 1.2, t + r * 1.2, y1 - cap, y1, o - r * 1.2, o + r * 1.25, c);
}
export function blade(k, f, t, y0, y1, { out = 1, thick = .16, gap = .25, colour = '#1b4f9c' } = {}) {
  slab(k, f, t - thick / 2, t + thick / 2, y0, y1, gap, gap + out, colour, { metal: false });
  for (const y of [y0 + (y1 - y0) * .12, y1 - (y1 - y0) * .12]) slab(k, f, t - .04, t + .04, y, y + .08, 0, gap, '#3a3e40');
  return [frame(f.p(t - thick / 2 - .012, gap), f.p(t - thick / 2 - .012, gap + out)), frame(f.p(t + thick / 2 + .012, gap + out), f.p(t + thick / 2 + .012, gap))];
}
export function pedestal(k, x, z, w, h, c, place = same) { const q = place([x, z]); k.box(q[0], q[1], w, w, 0, h, c, { rot: place === same ? 0 : axis.turn, finish: SURF.GRANITE }); k.box(q[0], q[1], w + .16, w + .16, h, h + .14, c, { rot: place === same ? 0 : axis.turn }); }
export const single = build => (k, ...rest) => { const metal = k.batches.metal; k.batches.metal = k.batches.body; build(k, ...rest); k.batches.metal = metal; };
export const hero = (name, rings, height, build, more = {}) => ({ name, home: 'common', wide: true, ghost: true, error: [.2, 1, 3], outline: rings, height, build: single(build), ...more });
