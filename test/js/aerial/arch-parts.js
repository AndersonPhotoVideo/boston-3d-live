import { xyz } from './shop-parts.js';

export function archway(k, f, s0, s1, y0, y1, { w, spring, rise = w / 2, sill = y0, depth = .6, colour, finish = 0, seg = 8, fill = null, soffit = colour, rim = null, c = (s0 + s1) / 2 } = {}) {
  const N = [f.n[0], 0, f.n[1]], P = (s, y, d = 0) => xyz(f, s, d, y), r = w / 2, a = c - r, b = c + r;
  const quad = (s, t, y, z) => { if (t - s > .01 && z - y > .01) k.poly([P(s, y), P(t, y), P(t, z), P(s, z)], colour, finish, N); };
  if (k.lod === 2) {
    quad(s0, s1, y0, y1);
    k.poly([[a, sill], [b, sill], [b, spring], [c + r * .6, spring + rise * .8], [c - r * .6, spring + rise * .8], [a, spring]].map(q => P(...q, .06)), fill?.glass || '#2c353e', 0, N);
    return;
  }
  if (fill) k.wall(f.at(a - .1, -depth), f.at(b + .1, -depth), sill, spring + rise, fill);
  const n = k.lod ? Math.max(4, seg >> 1) : seg, arc = Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [c + Math.cos(t) * r, spring + Math.sin(t) * rise]; });
  quad(s0, a, y0, y1); quad(b, s1, y0, y1); quad(a, b, y0, sill);
  for (let i = 0; i < n; i++) {
    const [p, q] = [arc[i], arc[i + 1]], m = [c - (p[0] + q[0]) / 2, spring - (p[1] + q[1]) / 2 - .01];
    k.poly([P(...p), P(...q), P(q[0], y1), P(p[0], y1)], colour, finish, N);
    k.poly([P(...p, -depth), P(...q, -depth), P(...q), P(...p)], soffit, finish, [f.u[0] * m[0], m[1], f.u[1] * m[0]]);
    if (rim && !k.lod) {
      const g = v => [c + (v[0] - c) * (1 + rim.w / r), spring + (v[1] - spring) * (1 + rim.w / rise)], [e, h] = [g(p), g(q)], d = rim.out || .12;
      k.poly([P(...p, d), P(...q, d), P(...h, d), P(...e, d)], rim.colour, finish, N);
      k.poly([P(...e, 0), P(...h, 0), P(...h, d), P(...e, d)], rim.colour, finish, [-f.u[0] * m[0], -m[1], -f.u[1] * m[0]]);
      k.poly([P(...p, 0), P(...q, 0), P(...q, d), P(...p, d)], rim.colour, finish, [f.u[0] * m[0], m[1], f.u[1] * m[0]]);
    }
  }
  for (const [s, g] of [[a, 1], [b, -1]]) if (spring > sill) k.poly([P(s, sill, -depth), P(s, sill), P(s, spring), P(s, spring, -depth)], soffit, finish, [f.u[0] * g, 0, f.u[1] * g]);
  if (sill > y0) k.poly([P(a, sill, -depth), P(b, sill, -depth), P(b, sill), P(a, sill)], soffit, finish, [0, 1, 0]);
}
