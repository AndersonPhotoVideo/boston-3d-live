import { SURF, PROFILE, tidy } from './kit.js';
import { front, slab, xyz } from './theatres-parts.js';

const M = [-237.55, 301.25], U = [-.914, .4055], N = [-.4055, -.914];
export const P = (u, w) => [M[0] + U[0] * u + N[0] * w, M[1] + U[1] * u + N[1] * w];
export const uw = (x, z) => { const a = x - M[0], b = z - M[1]; return [a * U[0] + b * U[1], a * N[0] + b * N[1]]; };
export const box = (u0, u1, w0, w1) => [P(u0, w0), P(u1, w0), P(u1, w1), P(u0, w1)];
export const ring = pts => pts.map(p => P(...p));
export const ROT = Math.atan2(U[1], U[0]);
export const FACE = { court: [-N[0], -N[1]], back: N, west: U, east: [-U[0], -U[1]] };
export const C = { stone: '#d3c8b4', trim: '#ddd3c1', shade: '#b7ac98', deep: '#a39985', roof: '#8d8a83', glass: '#27303a', steel: '#3a4248', bronze: '#3b4a42', door: '#6b2a20', copper: '#8fae9f', ring: '#b4b6a6', dome: '#cdc4b2', ink: '#8b7f6a', walk: '#bdb7aa' };
export const LIME = SURF.LIMESTONE;
export const BASE = 1.4, CAP = 14.9, TOP = 21.2;
const ENTABLATURE = [[0, 0], [.5, 0], [.5, .42], [.57, .42], [.57, .9], [.7, .98], [.7, 1.1], [.5, 1.14], [.5, 2.1], [.64, 2.16], [.64, 2.4], [1.2, 2.56], [1.28, 2.9], [0, 3.05]];
const CREST = [[0, -.5], [.14, -.44], [.14, -.2], [.3, -.08], [.3, .04], [0, .06]];
export const lime = (o = {}) => ({ wall: C.stone, finish: LIME, glass: C.glass, refl: .28, bay: 4.4, floor: 4.4, win: [.5, .6], recess: .4, bars: [2, 3], ...o });
export const blank = (wall = C.stone) => ({ wall, finish: LIME, blank: true });

const colours = new Map();
const linear = (k, hex) => { if (!colours.has(hex)) { const c = new k.T.Color(hex); colours.set(hex, [c.r, c.g, c.b]); } return colours.get(hex); };

export function lathe(k, [x, z], profile, colour, { seg = 64, finish = LIME, smooth = false, a0 = 0, a1 = Math.PI * 2 } = {}) {
  seg = Math.max(12, Math.round(seg / (1 + .7 * k.lod) / (k.mobile ? 1.35 : 1)));
  const g = k.batches.body, col = linear(k, colour), n = profile.length;
  const tilt = i => { const [r0, y0] = profile[i], [r1, y1] = profile[i + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1; return [(y1 - y0) / l, (r0 - r1) / l]; };
  const row = ([r, y], [o, up], run) => Array.from({ length: seg + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / seg, c = Math.cos(a), s = Math.sin(a); return g.v([x + c * r, y + .15, z + s * r], [c * o, up, s * o], a * Math.max(6, profile[0][0]), run, col, finish); });
  let run = profile[0][1], last = null;
  for (let i = 0; i < n - 1; i++) {
    const t = tilt(i), p = i ? tilt(i - 1) : t, q = i < n - 2 ? tilt(i + 1) : t, mix = (a, b) => { const o = a[0] + b[0], u = a[1] + b[1], l = Math.hypot(o, u) || 1; return [o / l, u / l]; };
    const lo = smooth && last ? last : row(profile[i], smooth ? mix(t, p) : t, run); run += Math.hypot(profile[i + 1][0] - profile[i][0], profile[i + 1][1] - profile[i][1]);
    const hi = row(profile[i + 1], smooth ? mix(t, q) : t, run); last = hi;
    for (let j = 0; j < seg; j++) { const a = a0 + (a1 - a0) * (j + .5) / seg, nn = [Math.cos(a) * t[0], t[1], Math.sin(a) * t[0]]; if (profile[i][0] > .01) g.tri(lo[j], lo[j + 1], hi[j + 1], nn); if (profile[i + 1][0] > .01) g.tri(lo[j], hi[j + 1], hi[j], nn); }
  }
}

function shaft(k, [x, z], y0, y1, r, taper) {
  const near = k.lod === 0, per = near ? k.mobile ? 2 : 4 : 1, n = near ? 24 * per : k.lod === 1 ? 14 : 6, rows = near ? 6 : k.lod === 1 ? 3 : 1, g = k.batches.body, col = linear(k, C.stone), rings = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, R = r * (1 - (1 - taper) * Math.pow(t, 1.75)), y = y0 + (y1 - y0) * t;
    rings.push(Array.from({ length: n + 1 }, (_, i) => {
      const a = i / n * Math.PI * 2, q = near ? i % per / per * Math.PI : 0, dip = near ? .075 : 0, d = R * (1 - dip * Math.sin(q)), slope = near ? -dip * Math.cos(q) * 12 : 0, c = Math.cos(a), s = Math.sin(a), l = Math.hypot(1, slope);
      return g.v([x + c * d, y + .15, z + s * d], [(c + s * slope) / l, .01, (s - c * slope) / l], a * r, y, col, LIME);
    }));
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2, m = [Math.cos(a), 0, Math.sin(a)]; g.tri(rings[j][i], rings[j][i + 1], rings[j + 1][i + 1], m); g.tri(rings[j][i], rings[j + 1][i + 1], rings[j + 1][i], m); }
}

function scroll(k, x, z, y, r, half, dir, seg) {
  const side = [dir[1], -dir[0]], at = (a, d, q = r) => [x + side[0] * Math.cos(a) * q + dir[0] * d, y + Math.sin(a) * q, z + side[1] * Math.cos(a) * q + dir[1] * d];
  for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2, m = (a + b) / 2; k.poly([at(a, -half), at(b, -half), at(b, half), at(a, half)], C.trim, LIME, [side[0] * Math.cos(m), Math.sin(m), side[1] * Math.cos(m)]); }
  for (const e of [-1, 1]) for (const [q, d, c] of [[1, 0, C.trim], [.68, .012, C.shade], [.5, .024, C.trim], [.2, .04, C.shade]]) k.poly(Array.from({ length: seg }, (_, i) => at(i / seg * Math.PI * 2, e * (half + d), r * q)), c, LIME, [dir[0] * e, 0, dir[1] * e]);
}

export function ionic(k, spot, y0, y1, r, dir = FACE.court, taper = .85) {
  const [x, z] = spot, rot = Math.atan2(-dir[0], dir[1]) + Math.PI, near = k.lod === 0, w = r * taper;
  if (k.lod > 1) { k.box(x, z, r * 1.75, r * 1.75, y0, y1, C.stone, { rot, finish: LIME }); return; }
  k.box(x, z, r * 2.75, r * 2.75, y0, y0 + r * .3, C.trim, { rot, finish: LIME });
  lathe(k, spot, near ? [[r * 1.36, y0 + r * .3], [r * 1.4, y0 + r * .42], [r * 1.36, y0 + r * .56], [r * 1.16, y0 + r * .6], [r * 1.12, y0 + r * .74], [r * 1.24, y0 + r * .8], [r * 1.24, y0 + r * .92], [r * 1.02, y0 + r * 1.02]] : [[r * 1.36, y0 + r * .3], [r * 1.02, y0 + r]], C.trim, { seg: near ? 28 : 16 });
  shaft(k, spot, y0 + r, y1 - r * .95, r, taper);
  lathe(k, spot, [[w, y1 - r * .97], [w * 1.12, y1 - r * .9], [w * 1.22, y1 - r * .62], [w * 1.1, y1 - r * .5]], C.trim, { seg: near ? 24 : 12 });
  const side = [dir[1], -dir[0]];
  k.box(x, z, r * 2.3, r * 1.75, y1 - r * .56, y1 - r * .22, C.trim, { rot, finish: LIME, bottom: true });
  k.box(x, z, r * 2.55, r * 2.0, y1 - r * .22, y1, C.trim, { rot, finish: LIME, bottom: true });
  for (const e of [-1, 1]) scroll(k, x + side[0] * e * r * 1.05, z + side[1] * e * r * 1.05, y1 - r * .66, r * .46, r * .88, dir, near ? k.mobile ? 10 : 16 : 7);
}

export const carve = (text, { ink = C.ink, wreath = false, spacing = .22 } = {}) => (c, W, H) => {
  c.fillStyle = ink; c.strokeStyle = ink; c.textBaseline = 'middle'; c.textAlign = 'center';
  let size = H * .86, room = W * (wreath ? .9 : .98); const font = s => { c.font = `600 ${s}px "Trajan Pro", "Palatino Linotype", Georgia, serif`; if ('letterSpacing' in c) c.letterSpacing = s * spacing + 'px'; };
  font(size); size *= Math.min(1, room / c.measureText(text).width); font(size); c.fillText(text, W / 2, H * .54);
  if (wreath) for (const x of [H * .5, W - H * .5]) for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; c.beginPath(); c.ellipse(x + Math.cos(a) * H * .36, H * .5 + Math.sin(a) * H * .36, H * .085, H * .045, a + 1.1, 0, 7); c.fill(); }
};
export const lettering = (k, f, s, y, d, w, h, text, o = {}) => { if (k.lod < 2) k.sign(...xyz(f, s, d, y), w, h, f.n, carve(text, o), { px: Math.min(k.mobile ? 1024 : 2048, Math.round(w / h * (k.lod ? 48 : 96))), glow: 0 }); };

export function order(k, f, { columns = false, bay = 4.4, y0 = 0, tall = lime({ floor: 9.3, win: [.55, .88], recess: .5, bars: [3, 7] }), high = lime({ floor: 3.6, win: [.55, .64], recess: .45, bars: [3, 2] }) } = {}) {
  const n = Math.max(1, Math.round(f.L / bay)), step = f.L / n, near = k.lod === 0;
  if (k.lod < 2) slab(k, f, 0, f.L, 0, .34, y0, BASE, C.shade, { finish: LIME }); else k.wall(f.a, f.b, y0, BASE, blank(C.shade));
  k.wall(f.a, f.b, BASE, 10.7, { ...tall, bay: step }); k.wall(f.a, f.b, 10.7, 11.3, blank()); k.wall(f.a, f.b, 11.3, CAP, { ...high, bay: step }); k.wall(f.a, f.b, CAP, TOP - .6, blank());
  if (k.lod > 1) return;
  if (near) k.wall(f.at(0, .06), f.at(f.L, .06), 10.62, 10.86, blank(C.trim));
  for (let i = 0; i <= n; i++) {
    const s = Math.min(f.L - .7, Math.max(.7, i * step));
    if (columns && i > 0 && i < n) { ionic(k, f.at(s, .5), BASE, CAP, .62, f.n); continue; }
    slab(k, f, s - .7, s + .7, 0, .42, BASE, CAP, C.stone, { finish: LIME });
    if (!near) continue;
    slab(k, f, s - .84, s + .84, 0, .54, BASE, BASE + .5, C.trim, { finish: LIME });
    slab(k, f, s - .8, s + .8, 0, .52, CAP - .52, CAP - .34, C.trim, { finish: LIME, bottom: true });
    slab(k, f, s - .88, s + .88, 0, .58, CAP - .22, CAP, C.trim, { finish: LIME, bottom: true });
  }
}

export function block(k, pts, { grand = () => false, columns = () => false, plain = lime({ wall: '#cbbfa8' }), roof = true } = {}) {
  const r = tidy(ring(pts));
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length], f = front(a, b); if (f.L < .3) return;
    const [u, w] = uw(...f.at(f.L / 2)), hero = f.L > 3 && grand(u, w, f);
    if (hero) order(k, f, { columns: columns(u, w, f) });
    else k.wall(a, b, 0, TOP - .6, f.L > 3 ? plain : blank());
  });
  if (k.lod < 2) { k.sweep(r, CAP, ENTABLATURE, C.trim, { finish: LIME }); k.sweep(r, TOP, CREST, C.trim, { finish: LIME }); }
  if (roof) k.roof(r, TOP - .6, { floor: C.roof, wall: C.stone, height: .6, thick: .5, finish: LIME, coping: C.trim });
  return r;
}

export function flight(k, f, s0, s1, d0, count, rise, run) {
  for (let i = 0; i < count; i++) slab(k, f, s0, s1, d0, d0 + (count - i) * run, rise * i, rise * (i + 1), i % 2 ? C.trim : C.walk, { finish: LIME });
}
export { PROFILE, SURF, front, slab, xyz, tidy };
