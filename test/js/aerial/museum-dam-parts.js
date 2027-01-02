import { TUNING } from '../surfaces.js';
import { SURF, beam, rng, inset, tidy } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { LETTERS } from './northend-letters.js';

export const BED = .0677 * (TUNING.brickScale ?? 1) * TUNING.texScale;
const CELL = { [SURF.LIMESTONE]: [1.74, .74], [SURF.GRANITE]: [1.8, 8], [SURF.CONCRETE]: [2.44, 1.22] };
export function lay(k, draw, { cell = null, grain = false, map = null } = {}) {
  const B = k.batches.body, from = B.s.length;
  draw();
  for (let i = from; i < B.s.length; i += 4) {
    const P = [0, 1, 2, 3].map(j => B.p.slice((i + j) * 3, (i + j) * 3 + 3)), flat = Math.abs(B.n[i * 3 + 1]) > 89;
    let uv = P.map((_, j) => [B.u[(i + j) * 2], B.u[(i + j) * 2 + 1]]);
    if (flat) {
      const x = P[1][0] - P[0][0], z = P[1][2] - P[0][2], l = Math.hypot(x, z) || 1;
      uv = P.map(p => [((p[0] - P[0][0]) * x + (p[2] - P[0][2]) * z) / l + P[0][0], ((p[2] - P[0][2]) * x - (p[0] - P[0][0]) * z) / l + P[0][2]]);
    } else if (map) uv = uv.map(map);
    const size = a => { const l = uv.map(q => q[a]), lo = Math.min(...l); return [lo, Math.max(...l) - lo]; };
    if (cell) for (const a of [0, 1]) {
      const [lo, s] = size(a), c = cell[a], n = Math.max(1, Math.round(s / c)), whole = s < c - .03;
      uv.forEach(q => { q[a] = whole ? q[a] - lo + (c - s) / 2 : (q[a] - lo) * (n * c - .014) / s + .007; });
    }
    if (grain && size(0)[1] > size(1)[1]) uv = uv.map(q => [q[1], q[0]]);
    uv.forEach((q, j) => { B.u[(i + j) * 2] = q[0]; B.u[(i + j) * 2 + 1] = q[1]; });
  }
}
export const block = (k, f, t0, t1, y0, y1, o0, o1, colour, { finish = SURF.LIMESTONE, ...more } = {}) => lay(k, () => slab(k, f, t0, t1, y0, y1, o0, o1, colour, { finish, ...more }), { cell: CELL[finish] });
export const post = (k, c, w, d, y0, y1, colour, { finish = SURF.GRANITE, ...more } = {}) => lay(k, () => k.box(...c, w, d, y0, y1, colour, { finish, ...more }), { cell: CELL[finish] });
export const plank = (k, c, w, d, y0, y1, colour, { finish = SURF.PAINT, ...more } = {}) => lay(k, () => k.box(...c, w, d, y0, y1, colour, { finish, ...more }), { grain: true });
const pin = (k, uv) => { const u = k.batches.body.u, at = u.length - uv.length * 2; uv.forEach((q, i) => { u[at + i * 2] = q[0]; u[at + i * 2 + 1] = q[1]; }); };
export function apron(k, P, l, y, colour, [a, b] = [1, 1]) {
  const B = k.batches.body, from = B.s.length, o = P.p(0, 0);
  k.cap(P.ring(l), y, colour, SURF.CONCRETE);
  for (let i = from; i < B.s.length; i++) { const x = B.p[i * 3] - o[0], z = B.p[i * 3 + 2] - o[1]; B.u[i * 2] = (x * P.U[0] + z * P.U[1]) * a; B.u[i * 2 + 1] = (x * P.V[0] + z * P.V[1]) * b; }
}
export function cast(k, [x, z], draw) {
  const B = k.batches.body, from = B.s.length;
  draw();
  for (let i = from; i < B.s.length; i++) {
    const u = B.u[i * 2] % 3.2;
    if (Math.abs(B.n[i * 3 + 1]) > 89) { B.u[i * 2] = .87 + B.p[i * 3] - x; B.u[i * 2 + 1] = .37 + (B.p[i * 3 + 2] - z) * .5; } else B.u[i * 2] = .07 + Math.min(u, 3.2 - u);
  }
}

const IRON = { finish: SURF.IRON }, OPEN = { finish: SURF.IRON, top: false, bottom: false };
export const closed = r => [...r, r[0]];
export const seat = ([x, z], facing, w = 1.9) => { const l = Math.hypot(...facing), n = [facing[0] / l * .3, facing[1] / l * .3], u = [-n[1] / .3 * w / 2, n[0] / .3 * w / 2]; return closed([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + u[0] * a + n[0] * b, z + u[1] * a + n[1] * b])); };

export function plan(O, U) {
  const V = [-U[1], U[0]], p = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
  return {
    U, V, p, rot: Math.atan2(U[1], U[0]),
    at: (u, v, y) => { const q = p(u, v); return [q[0], y, q[1]]; },
    ring: l => l.map(q => p(...q)),
    face: (a, b) => frame(p(...a), p(...b)),
    box: (a, b, c, d) => [p(a, c), p(b, c), p(b, d), p(a, d)],
  };
}

export function slope(k, P, colour, finish = SURF.SLATE, shade = 1) {
  const [a, b, c] = P, e = b.map((v, i) => v - a[i]), g = c.map((v, i) => v - a[i]);
  let n = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]];
  const s = Math.hypot(...n) * (n[1] < 0 ? -1 : 1); n = n.map(v => v / s);
  const l = Math.hypot(...e), u = e.map(v => v / l), t = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], up = t[1] < 0 ? -1 : 1;
  const B = k.batches.body, col = tone(k, colour, shade), dot = (p, q) => p.reduce((m, v, i) => m + (v - a[i]) * q[i], 0);
  const id = P.map(p => B.v([p[0], p[1] + .15, p[2]], n, dot(p, u), dot(p, t) * up, col, finish));
  for (let i = 1; i < id.length - 1; i++) B.tri(id[0], id[i], id[i + 1], n);
}

export function eaves(k, ring, over, y, { gutter, high = .24, soffit, tail = null, every = .8, w = .09, h = .16, skip = null, lip = .13 }) {
  const R = tidy(ring), W = inset(R, over), under = y - high + .06, edge = (...a) => lay(k, () => slab(k, ...a), { grain: true }), finish = SURF.PAINT;
  R.forEach((a, i) => {
    const f = frame(a, R[(i + 1) % R.length]);
    if (skip?.(f)) return;
    edge(f, 0, f.L, y - high, y, k.lod > 1 ? -.05 : -.16, 0, gutter, { finish, rear: !k.lod, top: false, left: false, right: false, bottom: k.lod < 2, lo: .8 });
    if (!k.lod) edge(f, -.04, f.L + .04, y - .07, y + .015, -.16, .045, gutter, { finish, lo: 1.15, hi: 1.15 });
    if (k.lod || !tail) return;
    const g = frame(W[i], W[(i + 1) % W.length]), n = Math.max(1, Math.round(g.L / every));
    for (let j = 0; j < n; j++) { const t = g.L * (j + .5) / n; lay(k, () => slab(k, g, t - w / 2, t + w / 2, under - h, under, 0, over - lip, tail, { top: false, finish: SURF.PAINT, lo: .9 }), { grain: true }); }
  });
  if (k.lod > 1) return;
  const B = k.batches.body, from = B.s.length, u = frame(R[0], R[1]).u;
  k.cap(R, under, soffit, SURF.PAINT, true);
  for (let i = from; i < B.s.length; i++) { const x = B.p[i * 3], z = B.p[i * 3 + 2]; B.u[i * 2] = z * u[0] - x * u[1]; B.u[i * 2 + 1] = x * u[0] + z * u[1]; }
}

export function gaps(t0, t1, holes, y0, y1) {
  const out = []; let a = t0;
  for (const o of holes.filter(o => o.c < y1 - .02 && o.d > y0 + .02).sort((p, q) => p.a - q.a)) { if (o.a > a + .04) out.push([a, Math.min(o.a, t1)]); a = Math.max(a, o.b); }
  if (t1 > a + .04) out.push([a, t1]);
  return out;
}
export function course(k, f, holes, y0, y1, out, colour, { t0 = 0, t1 = f.L, finish = SURF.LIMESTONE, wrap = [1, 1], ...more } = {}) {
  for (const [a, b] of gaps(t0, t1, holes, y0, y1)) block(k, f, a === t0 ? a - out * wrap[0] : a, b === t1 ? b + out * wrap[1] : b, y0, y1, 0, out, colour, { finish, bottom: y0 > .1 && !k.lod, left: !wrap[0] || a > t0, right: !wrap[1] || b < t1, ...more });
}
export function quoin(k, f, t0, t1, y0, y1, colour, { rows = Math.round(.34 / BED), out = .06, wrap = [0, 0] } = {}) {
  if (k.lod) return;
  for (let i = 0, y = Math.ceil(y0 / BED) * BED; y < y1 - BED * 1.5; i++, y += BED * (rows + 1)) slab(k, f, t0 - out * wrap[0], t1 + out * wrap[1], y, Math.min(y1, y + BED * rows), 0, out, colour, { finish: SURF.BRICK, left: !wrap[0], right: !wrap[1], lo: .97 + .05 * (i % 2), hi: .99 + .05 * (i % 2) });
}
export function surround(k, f, t, w, h, colour, { jamb = .28, lintel = .34, out = .09, finish = SURF.GRANITE } = {}) {
  if (k.lod > 1) return;
  for (const s of [-1, 1]) { const c = t + s * (w + jamb) / 2; block(k, f, c - jamb / 2, c + jamb / 2, 0, h, 0, out, colour, { finish, top: false, bottom: false }); }
  block(k, f, t - w / 2 - jamb, t + w / 2 + jamb, h, h + lintel, 0, out, colour, { finish });
}
export function splay(k, f, t, y, w, colour) {
  if (k.lod) return;
  const n = [f.n[0], 0, f.n[1]], c = [tone(k, colour)], o = .035, put = (a, b, d, e, top) => lay(k, () => quad(k, [f.at(a, o, y), f.at(b, o, y), f.at(e, o, top), f.at(d, o, top)], c, n, SURF.LIMESTONE), { cell: CELL[SURF.LIMESTONE] });
  put(t - .09, t + .09, t - .15, t + .15, y + .46);
  for (const s of [-1, 1]) put(t + s * w * .5, t + s * (w * .5 + .2), t + s * (w * .5 + .16), t + s * (w * .5 + .42), y + .38);
}
export function downspout(k, f, t, y, over, colour, { foot = .05, finish = SURF.PAINT } = {}) {
  if (k.lod > 1) return;
  const skin = { finish };
  const line = [f.at(t, over - .1, y - .1), f.at(t, .1, y - .1 - over * .55), f.at(t, .1, foot)];
  for (let i = 1; i < (k.lod ? 2 : 3); i++) beam(k, line[i - 1], line[i], .1, colour, skin);
  if (k.lod) return beam(k, line[1], line[2], .1, colour, skin);
  for (const q of [.28, .62]) slab(k, f, t - .09, t + .09, line[1][1] * q, line[1][1] * q + .05, 0, .17, colour, skin);
}

const glyphs = new Map();
function glyph(T, font, c, seg) {
  const key = font + c + seg;
  if (glyphs.has(key)) return glyphs.get(key);
  const [wide, path] = LETTERS[font].g[c], s = new T.ShapePath(), re = /([MLQCZ])([^MLQCZ]*)/g, tris = []; let m;
  while ((m = re.exec(path))) { const q = m[2].trim().split(' ').map(Number); if (m[1] === 'M') s.moveTo(...q); else if (m[1] === 'L') s.lineTo(...q); else if (m[1] === 'Q') s.quadraticCurveTo(...q); else if (m[1] === 'C') s.bezierCurveTo(...q); }
  if (path) for (const sh of s.toShapes()) {
    const { shape, holes } = sh.extractPoints(seg);
    for (const r of [shape, ...holes]) if (r.length > 2 && r[0].distanceTo(r[r.length - 1]) < .01) r.pop();
    const all = [shape, ...holes].flat();
    for (const t of T.ShapeUtils.triangulateShape(shape, holes)) tris.push(t.map(i => [all[i].x, all[i].y]));
  }
  const made = { wide, tris };
  glyphs.set(key, made);
  return made;
}
export function write(k, f, font, text, t, y, h, o, colour, { max = 1e9, arc = 0, track = 0 } = {}) {
  if (k.lod) return;
  const F = LETTERS[font], s = h / F.cap, list = [...text].filter(c => F.g[c]).map(c => glyph(k.T, font, c, k.mobile ? 1 : 2));
  const total = list.reduce((a, g) => a + g.wide * s + track, -track), q = Math.min(1, max / total), B = k.batches.body, n = [f.n[0], 0, f.n[1]], col = tone(k, colour);
  let x = -total / 2;
  for (const g of list) {
    const half = g.wide * s / 2, mid = x + half, a = arc ? mid / arc : 0, C = Math.cos(a), S = Math.sin(a);
    const at = ([u, v]) => { const dx = u * s - half, dy = v * s; return arc ? f.at(t + S * (arc + dy) + C * dx, o, y + C * (arc + dy) - S * dx) : f.at(t + (mid + dx) * q, o, y + dy); };
    for (const tri of g.tris) { const id = tri.map(p => { const e = at(p); return B.v([e[0], e[1] + .15, e[2]], n, e[0] * f.u[0] + e[2] * f.u[1], e[1], col, SURF.PAINT); }); B.tri(...id, n); }
    x += g.wide * s + track;
  }
}

const YELLOW = '#d79a2b', BLACK = '#1b1c1c';
export function bollard(k, x, z, turn) {
  if (k.lod > 1) return;
  const seg = k.mobile ? 8 : 14, near = !k.lod;
  k.cyl(x, z, .25, .21, .1, .98, BLACK, { seg, cap: false, ...IRON });
  k.cyl(x, z, .25, .27, .98, 1.1, YELLOW, { seg, cap: !near, finish: SURF.PAINT });
  if (!near) return;
  k.dome(x, z, .27, 1.1, .08, YELLOW, { seg, rings: 3, finish: SURF.PAINT });
  k.cyl(x, z, .34, .31, .1, .24, BLACK, { seg, ...IRON });
  const c = Math.cos(turn), s = Math.sin(turn);
  for (const e of [-1, 1]) { beam(k, [x, .66, z], [x + c * .4 * e, .7, z + s * .4 * e], .1, BLACK, { ...IRON, ends: true }); beam(k, [x + c * .37 * e, .62, z + s * .37 * e], [x + c * .37 * e, .8, z + s * .37 * e], .09, BLACK, { ...IRON, ends: true }); }
}
export function cleat(k, x, z) {
  if (k.lod) return;
  const seg = k.mobile ? 8 : 12;
  k.cyl(x, z, .16, .12, .16, .33, BLACK, { seg, cap: false, ...IRON }); k.cyl(x, z, .2, .27, .31, .37, YELLOW, { seg, cap: false, finish: SURF.PAINT }); k.dome(x, z, .27, .37, .06, YELLOW, { seg, rings: 3, finish: SURF.PAINT });
}

const NEAR = [[.34, -1], [.34, -.37], [.46, -.34], [.49, -.1], [.45, .07], [.33, .17], [.16, .21], [-.5, .21], [-.5, -.08]], FAR = [[.42, -1], [.47, .04], [.2, .21], [-.5, .21], [-.5, -.08]];
const CORE = [[.335, -.371], [.445, -.337], [.465, -.1], [.42, .05], [.31, .14], [.15, .18], [-.5, .18]];
const under = (y0, y1) => y0 < -.9 ? SURF.QUARRY : y1 < 0 ? SURF.LIMESTONE : SURF.GRANITE;
function face(k, P, cols, n, kind, t, arc) {
  quad(k, P, cols, n, kind);
  const L = t[1] - t[0], w = CELL[kind]?.[0], m = w ? Math.max(1, Math.round(L / w)) : 0, u = w ? [.007, m * w - .007] : t;
  pin(k, [[u[0], arc[0]], [u[1], arc[0]], [u[1], arc[1]], [u[0], arc[1]]]);
}
const unroll = line => { let s = 0; return line.map((p, i) => { if (i) s += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]); return i ? s : 0; }); };
export function quay(k, a, b, { seed = 1, colour = '#958f84', mend = 0 } = {}) {
  if (k.lod > 1) return frame(a, b);
  const f = frame(a, b), R = rng(seed), n = Math.max(1, Math.round(f.L / (k.lod ? 8 : k.mobile ? 3.6 : 1.9))), line = k.lod ? FAR : NEAR, g = k.lod ? 0 : .013, run = unroll(line), base = line[1][1];
  const cuts = Array.from({ length: n + 1 }, (_, i) => f.L * (i + (i && i < n ? (R() - .5) * .36 : 0)) / n);
  if (g) CORE.slice(1).forEach(([o1, y1], i) => { const [o0, y0] = CORE[i], N = [y1 - y0, o0 - o1]; face(k, [f.at(0, o0, y0), f.at(f.L, o0, y0), f.at(f.L, o1, y1), f.at(0, o1, y1)], [tone(k, '#5d584d', y0 < 0 ? .6 : .9)], [f.n[0] * N[0], N[1], f.n[1] * N[0]], SURF.QUARRY, [0, f.L], [y0 + 4, y1 + 4]); });
  for (let i = 0; i < n; i++) {
    const m = .84 + R() * .24, wet = [R() * .18, R() * .18], shade = (y, e) => m * (y < -.9 ? .34 : y < -.3 ? .6 - wet[e] : y < .1 ? .88 - wet[e] * .6 : 1);
    const col = (y, e) => tone(k, R() < mend ? '#a9a59a' : colour, shade(y, e));
    for (let j = 1; j < line.length; j++) {
      const [o0, y0] = line[j - 1], [o1, y1] = line[j], N = [y1 - y0, o0 - o1];
      const kind = under(y0, y1), e = kind === SURF.QUARRY ? 0 : g, t0 = cuts[i] + e, t1 = cuts[i + 1] - e; face(k, [f.at(t0, o0, y0), f.at(t1, o0, y0), f.at(t1, o1, y1), f.at(t0, o1, y1)], e || k.lod ? [col(y0, 0), col(y0, 1), col(y1, 1), col(y1, 0)] : [y0, y0, y1, y1].map(y => tone(k, colour, y < -.9 ? .32 : .48)), [f.n[0] * N[0], N[1], f.n[1] * N[0]], kind, [t0 + seed * 7, t1 + seed * 7], kind === SURF.QUARRY ? [y0 - base + 2.16, 2.16] : [run[j - 1] - run[1] + .02, run[j] - run[1] + .02]);
    }
  }
  return f;
}

export function turnQuay(k, pts, { seed = 5, colour = '#958f84' } = {}) {
  if (k.lod > 1) return;
  const R = rng(seed), line = k.lod ? FAR : NEAR, run = unroll(line), base = line[1][1], legs = pts.slice(1).map((p, i) => frame(pts[i], p)), out = pts.map((_, i) => {
    const a = legs[Math.max(0, i - 1)].n, b = legs[Math.min(legs.length - 1, i)].n, m = [a[0] + b[0], a[1] + b[1]], l = Math.hypot(...m), c = Math.max(.6, (m[0] * a[0] + m[1] * a[1]) / l);
    return [m[0] / l / c, m[1] / l / c];
  });
  legs.forEach((f, i) => {
    const m = .86 + R() * .2, at = (e, o, y) => [pts[i + e][0] + out[i + e][0] * o, y, pts[i + e][1] + out[i + e][1] * o], col = y => tone(k, colour, m * (y < -.9 ? .34 : y < -.3 ? .55 : y < .1 ? .82 : 1));
    for (let j = 1; j < line.length; j++) {
      const [o0, y0] = line[j - 1], [o1, y1] = line[j], N = [y1 - y0, o0 - o1];
      const kind = under(y0, y1); face(k, [at(0, o0, y0), at(1, o0, y0), at(1, o1, y1), at(0, o1, y1)], [y0, y0, y1, y1].map(col), [f.n[0] * N[0], N[1], f.n[1] * N[0]], kind, [i * 3.7 + seed * 7, i * 3.7 + seed * 7 + f.L], kind === SURF.QUARRY ? [y0 - base + 2.16, 2.16] : [run[j - 1] - run[1] + .02, run[j] - run[1] + .02]);
    }
  });
}

export function rail(k, f, t0, t1, { o = -.66, high = 1.1, colour = '#1a1d1e', every = 2.5, gap = k.mobile ? .2 : .135 } = {}) {
  if (k.lod > 1 || t1 - t0 < .5) return;
  const n = Math.max(1, Math.round((t1 - t0) / every)), long = { ...IRON, rear: true, left: false, right: false };
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; slab(k, f, t - .035, t + .035, 0, high + .05, o - .035, o + .035, colour, { ...OPEN, rear: true, top: !k.lod }); if (!k.lod) slab(k, f, t - .09, t + .09, 0, .035, o - .09, o + .09, colour, { ...IRON, bottom: false, rear: true }); }
  slab(k, f, t0, t1, high - .05, high, o - .032, o + .032, colour, long);
  for (const y of k.lod ? [.14] : [.14, high - .2]) slab(k, f, t0, t1, y, y + .035, o - .018, o + .018, colour, long);
  if (k.lod) return;
  const A = [tone(k, colour)], N = [f.n[0], 0, f.n[1]], back = N.map(v => -v), m = Math.round((t1 - t0) / gap), w = k.mobile ? .013 : .0095;
  for (let i = 1; i < m; i++) {
    const t = t0 + (t1 - t0) * i / m, P = (d, e, y) => f.at(t + d, o + e, y), lo = .17, hi = high - .2;
    quad(k, [P(-w, w, lo), P(w, w, lo), P(w, w, hi), P(-w, w, hi)], A, N, SURF.IRON);
    quad(k, [P(w, -w, lo), P(-w, -w, lo), P(-w, -w, hi), P(w, -w, hi)], A, back, SURF.IRON);
    if (k.mobile) continue;
    for (const s of [-1, 1]) quad(k, [P(s * w, -w, lo), P(s * w, w, lo), P(s * w, w, hi), P(s * w, -w, hi)], A, [f.u[0] * s, 0, f.u[1] * s], SURF.IRON);
  }
}

export function bench(k, x, z, facing, { y = 0, w = 1.9, colour = '#2f4a3e' } = {}) {
  const l = Math.hypot(...facing), n = [facing[0] / l, facing[1] / l], u = [-n[1], n[0]], rot = Math.atan2(u[1], u[0]);
  const slat = (d, lo, hi, t) => plank(k, [x + n[0] * d, z + n[1] * d], w, t, y + lo, y + hi, colour, { rot });
  if (k.lod) { slat(0, .4, .47, .5); slat(-.27, .47, .88, .06); return; }
  for (const d of [-.19, -.05, .09, .22]) slat(d, .42, .47, .115);
  for (const h of [.55, .69, .83]) slat(-.25 - (h - .55) * .25, h, h + .09, .045);
  for (const s of [-w / 2 + .12, w / 2 - .12]) {
    const at = (d, h) => [x + u[0] * s + n[0] * d, y + h, z + u[1] * s + n[1] * d];
    for (const [a, b, t] of [[at(.22, 0), at(.2, .62), .06], [at(-.25, 0), at(-.35, .94), .06], [at(-.27, .62), at(.24, .62), .06], [at(-.24, .4), at(.22, .4), .05]]) beam(k, a, b, t, BLACK, IRON);
  }
}
