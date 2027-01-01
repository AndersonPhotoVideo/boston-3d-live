import { SURF, beam, rng, tidy } from './kit.js';
import { announce, frame, tone, quad, slab, atlas, sheet, swing } from './cambridge-parts.js';
import { leafOut, globes } from './park-parts.js';
import { Glasshouse } from './glasshouse.js';

export const toS = (x0, x1, z) => frame([x0, z], [x1, z]);
export const toN = (x0, x1, z) => frame([x1, z], [x0, z]);
export const toE = (x, z0, z1) => frame([x, z1], [x, z0]);
export const toW = (x, z0, z1) => frame([x, z0], [x, z1]);
export const box4 = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export const sides = (x0, x1, z0, z1) => ({ s: toS(x0, x1, z1), n: toN(x0, x1, z0), e: toE(x1, z0, z1), w: toW(x0, z0, z1) });
export const around = ring => tidy(ring).map((a, i, r) => frame(a, r[(i + 1) % r.length]));
export const placer = ([X, Z], turn) => { const c = Math.cos(turn), s = Math.sin(turn); return ([x, z]) => [X + x * c - z * s, Z + x * s + z * c]; };
export const locate = ([X, Z], turn) => { const c = Math.cos(turn), s = Math.sin(turn); return ([x, z]) => [(x - X) * c + (z - Z) * s, (z - Z) * c - (x - X) * s]; };

export function corner({ name, home, key, signs, at = [0, 0], turn = 0, outline, solid = [], clear = false, height, draw, error = [.15, .8, 3], size = 1024, pool = 5, bulb = .12, near = 1.3 }) {
  announce(key, signs, { size });
  const place = placer(at, turn), rings = solid.map(r => r.map(place));
  return {
    name, home, open: true, height, error, outline: outline.map(r => r.map(place)), walls: rings.map(r => [...r, r[0]]), ...(clear ? { wide: true, ghost: true } : { bare: true }),
    build(k) {
      const far = k.lod > 1, g = new Glasshouse(k, near), S = far ? null : sheet(k.T), A = far ? null : atlas(k.T, key, signs, { size, scale: k.mobile ? 1 : 2 }), glow = [];
      if (S) {
        S.rect = id => A.at[id];
        S.on = (f, id, t, o, y, w, flip = false) => S.tilt(f, id, t, o, y, w, 0, flip);
        S.tilt = (f, id, t, o, y, w, lean = 0, flip = false) => {
          const r = A.at[id], h = w / r[4], c = Math.cos(lean), s = Math.sin(lean), p = (i, j) => f.at(t + i * w / 2 * c - j * h / 2 * s, o, y + i * w / 2 * s + j * h / 2 * c), n = [f.n[0], 0, f.n[1]];
          if (flip) S.add([p(1, -1), p(-1, -1), p(-1, 1), p(1, 1)], n.map(v => -v), r); else S.add([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], n, r);
        };
        S.flat = (x, y, z, w, id, rot = 0) => { const r = A.at[id], h = w / r[4], c = Math.cos(rot), s = Math.sin(rot), p = (i, j) => [x + i * w / 2 * c - j * h / 2 * s, y, z + i * w / 2 * s + j * h / 2 * c]; S.add([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], [0, -1, 0], r); };
      }
      draw({ k, g, s: S, far, glow });
      if (!far) { g.finish(); if (S.size) k.extras.push(S.mesh(A.material)); leafOut(k); globes(k, glow, bulb, pool); }
      swing(k, { at, turn });
    },
  };
}

export function cutout(k, f, P, o0, o1, colour, { side = colour, back = true, metal = false, finish = 0, face = true } = {}) {
  const T = k.T, n = [f.n[0], 0, f.n[1]], C = [tone(k, colour)], D = tone(k, side), E = tone(k, side, .7);
  const turn = P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
  if (face) for (const t of T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(...p)), [])) { quad(k, t.map(i => f.at(P[i][0], o1, P[i][1])), C, n, finish, metal); if (back) quad(k, t.map(i => f.at(P[i][0], o0, P[i][1])), C, n.map(v => -v), finish, metal); }
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], u = (q[1] - p[1]) * turn, v = (p[0] - q[0]) * turn; quad(k, [f.at(p[0], o0, p[1]), f.at(p[0], o1, p[1]), f.at(q[0], o1, q[1]), f.at(q[0], o0, q[1])], [E, D, D, E], [f.u[0] * u, v, f.u[1] * u], finish, metal); });
}
export const ellipse = (x, y, rx, ry, n = 24, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + (a1 - a0 < 6.28 ? 1 : 0) }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
export function tube(k, pts, w, colour, opts = {}) { for (let i = 1; i < pts.length; i++) beam(k, pts[i - 1], pts[i], w, colour, opts); }

export function pad(k, ring, colour = '#a7a39a', { y = .03, joints = 0, finish = SURF.CONCRETE, line = '#827f78' } = {}) {
  k.cap(ring, y, colour, finish);
  if (k.lod || !joints) return;
  const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const span = (v, i) => { const hit = []; ring.forEach((a, j) => { const b = ring[(j + 1) % ring.length]; if ((a[i] > v) !== (b[i] > v)) hit.push(a[1 - i] + (b[1 - i] - a[1 - i]) * (v - a[i]) / (b[i] - a[i])); }); return hit.sort((a, b) => a - b); };
  const C = [tone(k, line)], e = .018, Y = y + .006;
  for (let x = x0 + joints; x < x1 - .3; x += joints) { const h = span(x, 0); for (let i = 0; i + 1 < h.length; i += 2) quad(k, [[x - e, Y, h[i]], [x + e, Y, h[i]], [x + e, Y, h[i + 1]], [x - e, Y, h[i + 1]]], C, [0, 1, 0]); }
  for (let z = z0 + joints; z < z1 - .3; z += joints) { const h = span(z, 1); for (let i = 0; i + 1 < h.length; i += 2) quad(k, [[h[i], Y, z - e], [h[i + 1], Y, z - e], [h[i + 1], Y, z + e], [h[i], Y, z + e]], C, [0, 1, 0]); }
}
export function kerb(k, ring, { high = .15, wide = .16, colour = '#b9b5ab', finish = SURF.GRANITE } = {}) { for (const f of around(ring)) slab(k, f, 0, f.L, 0, high, -wide, 0, colour, { finish, rear: true, bottom: false }); }

export function corrugated(k, f, t0, t1, y0, y1, { pitch = .14, out = .035, colour = '#b8bdc0', o = 0 } = {}) {
  const n = Math.max(1, Math.round((t1 - t0) / (k.mobile || k.lod ? pitch * 1.7 : pitch))), w = (t1 - t0) / n, A = tone(k, colour), B = tone(k, colour, .62), D = tone(k, colour, 1.12);
  for (let i = 0; i < n; i++) for (const [a, b, p, q, c, d] of [[0, .5, 0, out, B, D], [.5, 1, out, 0, D, A]]) { const s = q - p, h = w * .5; quad(k, [f.at(t0 + (i + a) * w, o + p, y0), f.at(t0 + (i + b) * w, o + q, y0), f.at(t0 + (i + b) * w, o + q, y1), f.at(t0 + (i + a) * w, o + p, y1)], [c, d, d, c], [f.n[0] * h - f.u[0] * s, 0, f.n[1] * h - f.u[1] * s], 0, true); }
}

export function sash(k, g, f, a, b, y0, y1, { o = 0, trim = '#c9cccc', bar = .07, mid = true, deep = .05, metal = true, rail = .55 } = {}) {
  g.pane([f.at(a, o, y0), f.at(b, o, y0), f.at(b, o, y1), f.at(a, o, y1)], 'clear');
  const s = (u, v, c, d, e = deep) => slab(k, f, u, v, c, d, o - .05, o + e, trim, { metal });
  s(a - bar, b + bar, y1, y1 + bar); s(a - bar, b + bar, y0 - bar, y0); s(a - bar, a, y0, y1); s(b, b + bar, y0, y1); if (mid) s(a, b, y0 + (y1 - y0) * rail - .025, y0 + (y1 - y0) * rail + .025, deep * .6);
}

export function bollard(k, x, z, { colour = '#e2b231', r = .09, h = 1.05, band = null } = {}) { const seg = k.mobile ? 7 : 10; k.cyl(x, z, r, r, 0, h - .06, colour, { seg, cap: false }); k.cyl(x, z, r, r * .55, h - .06, h, colour, { seg }); if (band) k.cyl(x, z, r + .005, r + .005, h * .62, h * .78, band, { seg, cap: false }); }

export function gooseneck(k, f, t, y, glow, { out = .9, colour = '#24282a', up = .35, o = .02, shade = '#f0e9d6', warm = '#ffdfae' } = {}) {
  if (k.lod) return;
  tube(k, [f.at(t, o, y), f.at(t, o + out * .35, y + up), f.at(t, o + out * .8, y + up), f.at(t, o + out, y + up * .55)], .035, colour, { metal: true });
  const [x, , z] = f.at(t, o + out, 0); k.cyl(x, z, .15, .04, y + up * .55 - .16, y + up * .55 + .02, colour, { seg: 8, metal: true }); k.cyl(x, z, .11, .11, y + up * .55 - .17, y + up * .55 - .15, shade, { seg: 8 }); glow?.push([x, y + up * .55 - .2, z, warm]);
}

export function billboard(F, f, t0, t1, y0, y1, art, { o = 0, depth = 1, legs = null, feet = 0, colour = '#4b5154', back = true, lamps = 4, apron = null } = {}) {
  const { k, s, glow, far } = F, w = t1 - t0;
  slab(k, f, t0, t1, y0, y1, o - .16, o, '#3c4143', { rear: true });
  if (far) { slab(k, f, t0 + .2, t1 - .2, y0 + .2, y1 - .2, o, o + .04, '#8fb0c2', { rear: false }); return; }
  for (const [a, b, c, d] of [[t0, t1, y1 - .16, y1], [t0, t1, y0, y0 + .16], [t0, t0 + .16, y0, y1], [t1 - .16, t1, y0, y1]]) slab(k, f, a, b, c, d, o, o + .09, '#d5d7d4');
  s.on(f, art, (t0 + t1) / 2, o + .03, (y0 + y1) / 2, w - .32);
  const M = { metal: true }, n = Math.max(2, Math.round(w / 2.6)), walk = o + .95, B = (a, b, r = .07) => beam(k, a, b, r, colour, M);
  slab(k, f, t0 - .2, t1 + .2, y0 - .42, y0 - .36, o + .12, walk, '#5a6063', { metal: true });
  for (let i = 0; i <= n; i++) { const t = t0 + w * i / n; B(f.at(t, o - .1, y0 - .4), f.at(t, walk, y0 - .4)); B(f.at(t, o - .1, y0 - .95), f.at(t, walk - .1, y0 - .42), .05); if (!k.lod) B(f.at(t, walk, y0 - .4), f.at(t, walk, y0 + .55), .035); }
  if (!k.lod) for (const y of [y0 + .1, y0 + .55]) B(f.at(t0 - .2, walk, y), f.at(t1 + .2, walk, y), .035);
  for (let i = 0; i < lamps; i++) { const t = t0 + w * (i + .5) / lamps; B(f.at(t, o + .1, y0 - .38), f.at(t, o + 1.5, y0 - .2), .05); const q = f.at(t, o + 1.55, 0); k.box(q[0], q[2], .5, .24, y0 - .26, y0 - .1, '#2d3234', { rot: f.rot }); glow.push([q[0], y0 - .06, q[2], '#f6f3e4', -50]); }
  if (back) for (const t of Array.from({ length: n + 1 }, (_, i) => t0 + w * i / n)) { slab(k, f, t - .07, t + .07, y0 - .95, y1 - .1, o - .36, o - .16, colour, { metal: true, rear: true }); if (legs !== null) { B(f.at(t, o - .26, y0 - .9), f.at(t, o - .26, feet), .16); B(f.at(t, o - .26, y1 - .5), f.at(t, o - depth, feet), .1); B(f.at(t, o - .26, y0 - .8), f.at(t, o - depth, feet), .08); } }
  if (back) for (const y of [y0 + .3, (y0 + y1) / 2, y1 - .3]) slab(k, f, t0, t1, y - .05, y + .05, o - .3, o - .16, colour, { metal: true, rear: true });
  if (apron) slab(k, f, t0, t1, y0 - .36, y0, o, o + .06, apron);
}

export const fill = (c, q, ...r) => { c.fillStyle = q; c.fillRect(...r); };
export const text = (c, str, x, y, size, q, { font = 'Arial, sans-serif', weight = 700, max, edge = null, wide = 0, align = 'center', italic = '' } = {}) => { c.font = `${italic} ${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (edge) { c.strokeStyle = edge; c.lineWidth = wide; c.strokeText(str, x, y, max); } c.fillStyle = q; c.fillText(str, x, y, max); };
export { SURF, beam, rng, frame, tone, quad, slab };

export const bistro = (wood = '#6b4a32', top = '#d8cdb8') => q => {
  const { a, b, depth, y1, crate, R, s, f, o } = q, L = b - a, m = (a + b) / 2, w = Math.min(7, L - 1.8), n = Math.floor(w / .36), hue = ['#e9e2d2', '#7c9a8b', '#b8643f', '#2f3b42', '#d6a54b'];
  crate(m, depth - 1.8, w, .7, .03, 1.05, wood, top); crate(m + w * .2, depth - 1.8, w * .4, .62, 1.05, 1.42, '#e9dfc8'); for (const y of [1.5, 1.95]) { crate(m, depth - .22, w, .34, y, y + .05, '#4a3626'); for (let i = 0; i < n; i++) crate(m - w / 2 + .2 + i * .36, depth - .22, .14 + R() * .1, .2, y + .05, y + .2 + R() * .18, hue[R() * 5 | 0]); }
  for (let t = a + 1.1; t < b - .8; t += 2.3) { crate(t, 1.1, .6, .6, .7, .75, '#b98b5b'); crate(t, 1.1, .07, .07, .03, .7, '#2b2a28'); for (const e of [-.56, .56]) { crate(t + e, 1.1, .36, .36, .42, .47, '#3c2f25'); crate(t + e * 1.28, 1.1, .05, .36, .47, .88, '#3c2f25'); } crate(t + .1, 1, .09, .09, .75, .86, '#eee8da'); }
  for (let t = a + 1.1; t < b - .6; t += 1.7) { crate(t, depth * .5, .02, .02, 2.3, y1, '#222'); crate(t, depth * .5, .26, .26, 2.12, 2.3, '#ffe2b0', undefined, 2.2); } s.on(f, 'menu', m, o + .06, y1 - .95, Math.min(2.4, L * .4));
};
