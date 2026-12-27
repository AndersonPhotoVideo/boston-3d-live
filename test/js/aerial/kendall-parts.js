import { SURF, tidy, area, inside } from './kit.js';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const V = (p, y) => [p[0], y, p[1]];

const linear = new Map();
const lin = (k, c) => { if (!linear.has(c)) { const q = new k.T.Color(c); linear.set(c, [q.r, q.g, q.b]); } return linear.get(c); };

export function quad(a, b, c, d) {
  const w = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, h = Math.hypot(...sub(d, a)) || 1;
  const n = unit(cross(sub(b, a), sub(d, a)));
  return { a, b, c, d, w, h, n, at: (u, v, o = 0) => mix(mix(a, b, u), mix(d, c, u), v).map((q, i) => q + n[i] * o) };
}
export function skin(k, f, spec) {
  const s = { wall: '#aeb4b8', finish: 0, glass: '#33424e', refl: .4, bay: 3.6, floor: 4, win: [.42, .5], recess: .1, bars: [1, 0], metal: 0, seed: 3, ...spec };
  const n = Math.max(1, Math.round(f.w / s.bay)), m = Math.max(1, Math.round(f.h / s.floor)), g = k.batches.facade, col = lin(k, s.wall);
  const e = { cell: [f.w / n, f.h / m, ...s.win], deep: [s.recess, s.bars[0] + 8 * s.bars[1], s.seed, s.metal], glaze: [...lin(k, s.glass), s.refl] };
  const id = [[f.a, 0, 0], [f.b, f.w, 0], [f.c, f.w, f.h], [f.d, 0, f.h]].map(([p, u, v]) => g.v([p[0], p[1] + .15, p[2]], f.n, u, v, col, s.finish, e));
  g.tri(id[0], id[1], id[2], f.n); g.tri(id[0], id[2], id[3], f.n);
}
let solids = [];
export const solid = list => { solids = list; };
const buried = p => solids.some(([r, y0, y1]) => p[1] > y0 && p[1] < y1 && inside([p[0], p[2]], r));
export function hatch(k, f, u, v, w, h, { out = .42, frame = '#c9c0b1', side = '#958b7c', glass = '#3b4a54', metal = true } = {}) {
  const x = w / f.w / 2, y = h / f.h / 2, P = (i, j, o) => f.at(u + i * x, v + j * y, o), put = (q, c, n, m = metal) => k.poly(q, c, 0, n, m);
  if (k.lod > 1 || buried(f.at(u, v, .7))) return;
  if (k.lod === 1) {
    put([P(-1, -1, .1), P(1, -1, .1), P(1, 1, .1), P(-1, 1, .1)], side, f.n);
    put([P(-.8, -.82, .16), P(.8, -.82, .16), P(.8, .82, .16), P(-.8, .82, .16)], glass, f.n, false);
    return;
  }
  const U = unit(sub(f.b, f.a)), W = unit(sub(f.d, f.a));
  put([P(-1, -1, 0), P(-1, -1, out), P(-1, 1, out), P(-1, 1, 0)], side, U.map(q => -q));
  put([P(1, -1, 0), P(1, -1, out), P(1, 1, out), P(1, 1, 0)], side, U);
  put([P(-1, 1, 0), P(-1, 1, out), P(1, 1, out), P(1, 1, 0)], frame, W);
  put([P(-1, -1, 0), P(-1, -1, out), P(1, -1, out), P(1, -1, 0)], side, W.map(q => -q));
  put([P(-1, -1, out), P(1, -1, out), P(1, 1, out), P(-1, 1, out)], frame, f.n);
  for (const [i, j] of [[-.86, -.05], [.05, .86]]) put([P(i, -.86, out + .03), P(j, -.86, out + .03), P(j, .86, out + .03), P(i, .86, out + .03)], glass, f.n, false);
}
export function twist(ring, { grow = 1, turn = 0, move = [0, 0], jog = null } = {}) {
  const r = tidy(ring), c = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length], C = Math.cos(turn), S = Math.sin(turn);
  return r.map((p, i) => { const x = (p[0] - c[0]) * grow, z = (p[1] - c[1]) * grow, j = jog?.[i] || [0, 0]; return [c[0] + x * C - z * S + move[0] + j[0], c[1] + x * S + z * C + move[1] + j[1]]; });
}
export function crumple(k, A, y0, B, y1, { colour = '#b3a895', tops = null, rows = 0, cols = null, size = [1.7, 2.15], skip = null, roof = '#c4c8ca', sill = .5, cap = true, foot = false, tone = 0, frame, flat = false, boxed = false } = {}) {
  const r = area(A) > 0 ? null : A, n = A.length, top = i => tops ? tops[i % n] : y1;
  if (!r) throw new Error('crumple needs a tidy ring');
  const tint = ['#b3a895', '#a59a87', '#c4b9a6', '#998e7c'];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, f = quad(V(A[i], y0), V(A[j], y0), V(B[j], top(j)), V(B[i], top(i))), c = tone ? tint[(i + tone) % 4] : colour;
    const m = cols ? cols[i % cols.length] : Math.max(1, Math.round(f.w / 3.7)), on = rows && f.w > 2.4 && m && !skip?.includes(i);
    if (k.lod === 2 || k.lod && !boxed || flat) { on ? skin(k, f, { wall: c, metal: .55, bay: f.w / m, floor: f.h / rows, win: [Math.min(.6, size[0] / (f.w / m)), Math.min(.7, size[1] / (f.h / rows))] }) : k.poly([f.a, f.b, f.c, f.d], c, 0, f.n, true); continue; }
    k.poly([f.a, f.b, f.c, f.d], c, 0, f.n, true);
    if (on) for (let q = 0; q < rows; q++) for (let s = 0; s < m; s++) hatch(k, f, (s + .5) / m + ((q * 7 + s * 3 + i) % 5 - 2) * .012, (q + sill) / rows, ...size, frame ? { frame } : {});
  }
  if (cap) k.poly(B.map((p, i) => V(p, top(i))), roof, 0, [0, 1, 0], false);
  if (foot && k.lod < 2) k.poly(A.map(p => V(p, y0)), '#8f969a', 0, [0, -1, 0], true);
}
export function drum(k, x, z, rows, colour, { seg = 24, metal = true, from = 0, span = Math.PI * 2, slope = null, cap = null, rz = 1, turn = 0, finish = 0, drift = [0, 0] } = {}) {
  seg = k.lod === 2 ? 6 : Math.max(8, Math.round(seg / (1 + 1.1 * k.lod)));
  const g = k.batches[metal ? 'metal' : 'body'], col = lin(k, colour), C = Math.cos(turn), S = Math.sin(turn), y0 = rows[0][1], y1 = rows.at(-1)[1];
  const at = ([r, y], a, last) => { const p = Math.cos(a) * r, q = Math.sin(a) * r * rz, t = (y - y0) / (y1 - y0 || 1); return [x + p * C - q * S + drift[0] * t, y + (slope && last ? Math.cos(a - slope[0]) * slope[1] : 0), z + p * S + q * C + drift[1] * t]; };
  const ids = rows.map((row, j) => { const a0 = rows[Math.max(0, j - 1)], b0 = rows[Math.min(rows.length - 1, j + 1)], d = (a0[0] - b0[0]) / (b0[1] - a0[1] || 1);
    return Array.from({ length: seg + 1 }, (_, i) => { const a = from + i / seg * span, p = at(row, a, j === rows.length - 1); p[1] += .15; return g.v(p, unit([Math.cos(a + turn), d, Math.sin(a + turn)]), a * row[0], row[1], col, finish); }); });
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) {
    const a = from + (i + .5) / seg * span + turn, n = [Math.cos(a), (rows[j][0] - rows[j + 1][0]) / (rows[j + 1][1] - rows[j][1] || 1), Math.sin(a)];
    if (rows[j][0] > .02) g.tri(ids[j][i], ids[j][i + 1], ids[j + 1][i + 1], n);
    if (rows[j + 1][0] > .02) g.tri(ids[j][i], ids[j + 1][i + 1], ids[j + 1][i], n);
  }
  if (cap) k.poly(Array.from({ length: seg }, (_, i) => at(rows.at(-1), from + i / seg * span, true)), cap, 0, [0, 1, 0], false);
  return (a, y, w, h) => { let j = 0; while (j < rows.length - 2 && rows[j + 1][1] <= y) j++;
    const R = q => { const t = (q - rows[j][1]) / (rows[j + 1][1] - rows[j][1] || 1); return rows[j][0] + (rows[j + 1][0] - rows[j][0]) * t; }, d = w / 2 / R(y);
    return quad(at([R(y - h / 2), y - h / 2], a + d), at([R(y - h / 2), y - h / 2], a - d), at([R(y + h / 2), y + h / 2], a - d), at([R(y + h / 2), y + h / 2], a + d)); };
}
export function plate(k, P, thick, colour, { metal = true, under = '#7f878c', edge = colour } = {}) {
  const L = P.map(p => [p[0], p[1] - thick, p[2]]), n = unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))), up = n[1] < 0 ? n.map(v => -v) : n, c = P.reduce((s, p) => s.map((v, i) => v + p[i] / P.length), [0, 0, 0]);
  k.poly(P, colour, 0, up, metal); k.poly(L, under, 0, up.map(v => -v), metal);
  if (k.lod < 2) P.forEach((p, i) => { const j = (i + 1) % P.length, m = mix(p, P[j], .5), o = [m[0] - c[0], 0, m[2] - c[2]], e = [P[j][2] - p[2], 0, p[0] - P[j][0]], s = dot(o, e) < 0 ? -1 : 1; k.poly([p, P[j], L[j], L[i]], edge, 0, e.map(v => v * s), metal); });
}
export const lawn = (k, ring, y) => k.cap(ring, y, '#6f7f4a', SURF.GRASS);
export function sill(k, f, s0, s1, y, h, d, colour) {
  if (buried(xyzAt(f, (s0 + s1) / 2, .7, y))) return false;
  if (k.lod) return true;
  k.poly([xyzAt(f, s0, d, y), xyzAt(f, s1, d, y), xyzAt(f, s1, d, y + h), xyzAt(f, s0, d, y + h)], colour, 0, [f.n[0], 0, f.n[1]]);
  k.poly([xyzAt(f, s0, 0, y + h), xyzAt(f, s1, 0, y + h), xyzAt(f, s1, d, y + h), xyzAt(f, s0, d, y + h)], colour, 0, [0, 1, 0]);
  return true;
}
const xyzAt = (f, s, d, y) => { const [x, z] = f.at(s, d); return [x, y, z]; };
