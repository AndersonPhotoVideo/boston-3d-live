import { front, xyz, slab } from './shop-parts.js';

export { front, xyz, slab };
const face = f => [f.n[0], 0, f.n[1]], tilt = (f, x, y) => [f.u[0] * x, y, f.u[1] * x];
const steps = (k, seg) => k.lod ? Math.max(2, Math.round(seg * .5)) : seg;

export function curve(w, rise, seg, grow = 0) {
  const h = w / 2, P = [];
  if (rise < h - .01) {
    const R = (h * h + rise * rise) / (2 * rise), a = Math.asin(h / R);
    for (let i = 0; i <= 2 * seg; i++) { const t = a * (i / seg - 1); P.push([(R + grow) * Math.sin(t), (R + grow) * Math.cos(t) - R + rise]); }
    return P;
  }
  const R = (h * h + rise * rise) / w, c = R - h, G = R + grow, a = Math.acos(Math.min(1, c / G));
  for (let i = 0; i <= seg; i++) P.push([c - G * Math.cos(a * i / seg), G * Math.sin(a * i / seg)]);
  return [...P, ...P.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
}

export function within(w, rise, by) {
  const h = w / 2, R = (h * h + rise * rise) / w, c = R - h, G = R - by;
  return { w: w - 2 * by, rise: Math.sqrt(Math.max(.01, G * G - c * c)) };
}

export function opening(k, f, { s0, s1, y0 = 0, y1 = 0, top = () => y1, s = (s0 + s1) / 2, w, sill, spring, rise, d = 0, depth = .4, colour, finish = 0, jamb = colour, jambFinish = finish, seg = 5, open = false, ledge = true }) {
  const P = (a, b, e = 0) => xyz(f, a, d + e, b), N = face(f), put = Q => k.poly(Q, colour, finish, N), a = s - w / 2, b = s + w / 2;
  if (k.lod > 1 && !open) return put([P(s0, y0), P(s1, y0), P(s1, top(s1)), P(s, top(s)), P(s0, top(s0))]);
  const line = curve(w, rise, steps(k, seg)).map(([x, y]) => [s + x, spring + y]);
  if (a - s0 > .01) put([P(s0, y0), P(a, y0), P(a, top(a)), P(s0, top(s0))]);
  if (s1 - b > .01) put([P(b, y0), P(s1, y0), P(s1, top(s1)), P(b, top(b))]);
  if (sill - y0 > .01) put([P(a, y0), P(b, y0), P(b, sill), P(a, sill)]);
  for (let i = 0; i < line.length - 1; i++) {
    const [p, q] = [line[i], line[i + 1]], x = q[0] - p[0], y = q[1] - p[1];
    put([P(...p), P(...q), P(q[0], top(q[0])), P(p[0], top(p[0]))]);
    if (depth) k.poly([P(...p, -depth), P(...q, -depth), P(...q), P(...p)], jamb, jambFinish, tilt(f, y, -x));
  }
  if (!depth) return;
  for (const [e, g] of [[a, 1], [b, -1]]) k.poly([P(e, sill, -depth), P(e, sill), P(e, spring), P(e, spring, -depth)], jamb, jambFinish, tilt(f, g, 0));
  if (ledge) k.poly([P(a, sill, -depth), P(b, sill, -depth), P(b, sill), P(a, sill)], jamb, jambFinish, [0, 1, 0]);
}

export function hood(k, f, { s, spring, w, rise, r, d0 = 0, d1 = .08, foot = null, colour, alt = null, finish = 0, seg = 5, inner = true, outer = true }) {
  if (k.lod > 1) return;
  const n = steps(k, seg), A = curve(w, rise, n), B = curve(w, rise, n, r), P = ([x, y], e) => xyz(f, s + x, e, spring + y), N = face(f);
  for (let i = 0; i < A.length - 1; i++) {
    const c = alt && i % 2 ? alt : colour, x = A[i + 1][0] - A[i][0], y = A[i + 1][1] - A[i][1];
    k.poly([P(A[i], d1), P(A[i + 1], d1), P(B[i + 1], d1), P(B[i], d1)], c, finish, N);
    if (outer && (!k.lod || d1 - d0 > .15)) k.poly([P(B[i], d0), P(B[i + 1], d0), P(B[i + 1], d1), P(B[i], d1)], c, finish, tilt(f, -y, x));
    if (inner && (!k.lod || d1 - d0 > .15)) k.poly([P(A[i], d0), P(A[i + 1], d0), P(A[i + 1], d1), P(A[i], d1)], c, finish, tilt(f, y, -x));
  }
  if (foot !== null) for (const e of [-1, 1]) {
    const s0 = s + e * w / 2 - (e < 0 ? r : 0), s1 = s0 + r;
    if (k.lod && d1 - d0 <= .15) k.poly([[s0, foot], [s1, foot], [s1, spring], [s0, spring]].map(([a, b]) => xyz(f, a, d1, b)), colour, finish, N);
    else slab(k, f, s0, s1, d0, d1, foot, spring, colour, { finish });
  }
}

export function panel(k, f, { s, w, sill, spring, rise, d, colour, finish = 0, seg = 5 }) {
  const n = k.lod > 1 ? 1 : steps(k, seg);
  k.poly([[s - w / 2, sill], [s + w / 2, sill], ...curve(w, rise, n).reverse().map(([x, y]) => [s + x, spring + y])].map(([a, b]) => xyz(f, a, d, b)), colour, finish, face(f));
}

export function pier(k, f, s, w, stages, colour, finish = 0) {
  const N = face(f), a = s - w / 2, b = s + w / 2;
  for (let i = 0; i < stages.length - 1; i++) {
    const [y0, d0] = stages[i], [y1, d1, c = colour, g = finish] = stages[i + 1];
    k.poly([xyz(f, a, d0, y0), xyz(f, b, d0, y0), xyz(f, b, d1, y1), xyz(f, a, d1, y1)], c, g, [N[0] * (y1 - y0), d0 - d1, N[2] * (y1 - y0)]);
    if (y1 - y0 > .01) for (const [e, m] of [[a, -1], [b, 1]]) k.poly([xyz(f, e, 0, y0), xyz(f, e, d0, y0), xyz(f, e, d1, y1), xyz(f, e, 0, y1)], c, g, tilt(f, m, 0));
  }
}

export function teeth(k, f, s, y0, y1, side, colour, { w = .26, h = .52, d = .08, finish = 0 } = {}) {
  if (k.lod) return;
  for (let y = y0; y < y1 - h * .6; y += h * 2) slab(k, f, side < 0 ? s - w : s, side < 0 ? s : s + w, 0, d, y, Math.min(y1, y + h), colour, { finish });
}
