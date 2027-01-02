import { SURF, tidy, rng } from './kit.js';
import { tone } from './cambridge-parts.js';
import { TUNING } from '../surfaces.js';

export const WOOD = SURF.WORN, SANDSTONE = SURF.BROWNSTONE, GRANITEWALL = SURF.LIMESTONE, LEAD = SURF.COPPER;
const CELL = { [SANDSTONE]: [.94, .38, 1.5], [GRANITEWALL]: [1.74, .74, 1.6] };
export const BRICK = [.2032, .0677].map(v => v * (TUNING.brickScale ?? 1) * TUNING.texScale);
const pick = (...v) => { const q = Math.sin(v.reduce((a, b, i) => a + b * (12.9898 + i * 65.2), 0)) * 43758.5453; return q - Math.floor(q); };

export const unlit = new WeakMap();
export function dull(k, draw) { const b = k.batches.body, from = b.i.length; draw(); unlit.set(b, [...(unlit.get(b) || []), [from, b.i.length]]); }
export function lay(k, P, uv, cols, n, finish = 0) {
  const g = k.batches.body, q = Math.hypot(...n) || 1, m = n.map(v => v / q), id = P.map((p, i) => g.v([p[0], p[1] + .15, p[2]], m, uv[i][0], uv[i][1], cols[i] || cols[0], finish));
  for (let i = 1; i < id.length - 1; i++) g.tri(id[0], id[i], id[i + 1], m);
}
export function loop(frames, out) {
  const total = frames.reduce((a, f) => a + f.L + out * 2, 0), scale = Math.max(1, Math.round(total / BRICK[0])) * BRICK[0] / total;
  let s = 0;
  return frames.map(f => { const run = s + out; s += f.L + out * 2; return { run, scale }; });
}
export const bond = ({ run = 0, scale = 1 } = {}) => (t, y) => [(run + t) * scale, y];
export const beds = ({ run = 0 } = {}) => (t, y) => [run + t, (y - .2) / .585 * .74];
export function sheet(k, f, t0, t1, y0, y1, o, colour, finish, map = (t, y) => [t, y], m = 1) {
  const q = [[t0, y0], [t1, y0], [t1, y1], [t0, y1]], m0 = Array.isArray(m) ? m : [m, m];
  lay(k, q.map(([t, y]) => f.at(t, o, y)), q.map(([t, y]) => map(t, y)), [tone(k, colour, m0[0]), tone(k, colour, m0[0]), tone(k, colour, m0[1]), tone(k, colour, m0[1])], [f.n[0], 0, f.n[1]], finish);
}

export function cut(k, f, t0, t1, y0, y1, o0, o1, c, { finish = 0, top = true, bottom = true, left = true, right = true, rear = false, lo = 1, hi = 1, under = .45 } = {}) {
  const wall = finish === SURF.GRANITE ? GRANITEWALL : finish, L = t1 - t0, h = y1 - y0, d = o1 - o0, cell = CELL[wall];
  const A = tone(k, c, lo), B = tone(k, c, hi), C = tone(k, c, lo * .55), D = tone(k, c, hi * .55), E = tone(k, c, under), G = tone(k, c, under * .7), P = f.at, n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]];
  let map, level;
  if (cell) {
    const many = Math.max(1, Math.round(L / cell[2])), i = Math.floor(pick(t0, y0, f.L) * 40), j = 2 * Math.floor(pick(y0, t1, f.L) * 12), fit = h > cell[1] * .6 ? cell[1] / h : Math.min(1, cell[1] * .7 / h), base = h > cell[1] * .6 ? 0 : .05;
    map = (a, b) => [(i + (a - t0) / L * many) * cell[0], j * cell[1] + base + Math.max(0, Math.min(1, b / h)) * h * fit]; level = b => map(0, b);
  } else if (finish === WOOD || finish === SURF.PAINT) map = L > h ? (a, b) => [b + y0, a + 30] : (a, b) => [a, b + 30];
  else map = (a, b) => [a, b + y0];
  const flat = finish === SURF.GRANITE ? (a, o) => [(Math.floor(pick(t0, y0) * 9) + (a - t0) / L * Math.max(1, Math.round(L / 1.8))) * 1.8, 2 + o] : (a, o) => map(a, level ? (o1 - o) / d * h : h + o1 - o);
  const face = (q, uv, cols, m, s = wall) => lay(k, q, uv, cols, m, s);
  face([P(t0, o1, y0), P(t1, o1, y0), P(t1, o1, y1), P(t0, o1, y1)], [map(t0, 0), map(t1, 0), map(t1, h), map(t0, h)], [A, A, B, B], n);
  if (left) face([P(t0, o0, y0), P(t0, o1, y0), P(t0, o1, y1), P(t0, o0, y1)], [map(t0 - d, 0), map(t0, 0), map(t0, h), map(t0 - d, h)], [C, A, B, D], u.map(v => -v));
  if (right) face([P(t1, o1, y0), P(t1, o0, y0), P(t1, o0, y1), P(t1, o1, y1)], [map(t1, 0), map(t1 + d, 0), map(t1 + d, h), map(t1, h)], [A, C, D, B], u);
  if (rear) face([P(t1, o0, y0), P(t0, o0, y0), P(t0, o0, y1), P(t1, o0, y1)], [map(t1, 0), map(t0, 0), map(t0, h), map(t1, h)], [A, A, B, B], n.map(v => -v));
  if (bottom) face([P(t0, o0, y0), P(t1, o0, y0), P(t1, o1, y0), P(t0, o1, y0)], level ? [map(t0, h), map(t1, h), map(t1, 0), map(t0, 0)] : [map(t0, -d), map(t1, -d), map(t1, 0), map(t0, 0)], [G, G, E, E], [0, -1, 0]);
  if (top) face([P(t0, o1, y1), P(t1, o1, y1), P(t1, o0, y1), P(t0, o0, y1)], [flat(t0, o1), flat(t1, o1), flat(t1, o0), flat(t0, o0)], [B, B, D, D], [0, 1, 0], finish);
}

export function courses(k, runs, rows, { colour, finish = GRANITEWALL, long = 1.5, gap = .015, deep = .03, back = .5, vary = .09, seed = 1, ledge = 0 }) {
  const R = rng(seed), D = tone(k, colour, back), cell = CELL[finish];
  let end = 0;
  const line = runs.map(r => { const q = { ...r, s: end, e: end + r.t1 - r.t0 }; end = q.e; return q; }), stops = line.flatMap(r => [r.s, r.e, ...(r.holes || []).flatMap(h => [r.s + h.a - r.t0, r.s + h.b - r.t0])]);
  for (let j = 0; j < rows.length - 1; j++) {
    const y1 = rows[j], y0 = rows[j + 1], cuts = [0];
    if (cell) for (let at = long * (j % 2 ? .5 : .95) * (.9 + .2 * R()); at < end - .25; at += long * (.78 + .44 * R())) if (!stops.some(s => Math.abs(s - at) < .2)) cuts.push(at);
    cuts.push(end);
    const open = r => (r.holes || []).filter(h => h.y1 > y0 + .1 && h.y0 < y1 - .1).map(h => [r.s + h.a - r.t0, r.s + h.b - r.t0]).sort((a, b) => a[0] - b[0]);
    const pieces = (r, a, b) => { const L = []; let at = Math.max(a, r.s); const stop = Math.min(b, r.e); for (const [c, d] of open(r)) { if (Math.min(c, stop) - at > .004) L.push([at, Math.min(c, stop)]); at = Math.max(at, d); } if (stop - at > .004) L.push([at, stop]); return L; };
    const put = (r, a, b, c, d, o, uv, cols) => { const q = [[a, c], [b, c], [b, d], [a, d]]; lay(k, q.map(([s, y]) => r.f.at(r.t0 + s - r.s, o, y)), q.map(([s, y]) => uv(s, y)), cols, [r.f.n[0], 0, r.f.n[1]], finish); };
    dull(k, () => { for (const r of line) for (const [a, b] of pieces(r, 0, end)) put(r, a, b, y0, y1, r.out - deep, cell ? (s, y) => [s, y] : (s, y) => [y, s + 30], [D]); });
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i], b = cuts[i + 1], m = 1 - vary / 2 + R() * vary, cu = Math.floor(R() * 60), cv = 2 * Math.floor(R() * 16), shade = y => m * (ledge ? 1 - .24 * Math.exp((y - ledge) / .45) : 1);
      const uv = cell ? (s, y) => [(cu + (s - a) / (b - a)) * cell[0], (cv + (y - y0) / (y1 - y0)) * cell[1]] : (s, y) => [y + cu, s + 30];
      const low = tone(k, colour, shade(y0)), high = tone(k, colour, shade(y1));
      for (const r of line) for (const [c, d] of pieces(r, a, b)) put(r, c + (c === a && a > 0 ? gap / 2 : 0), d - (d === b && d < end ? gap / 2 : 0), y0 + gap / 2, y1 - (j ? gap / 2 : 0), r.out, uv, [low, low, high, high]);
    }
  }
}

export function turned(k, x, z, profile, colour, { seg = 16, finish = WOOD } = {}) {
  seg = Math.max(5, Math.round(seg / (1 + .6 * k.lod)));
  const g = k.batches.body, c = tone(k, colour), wide = Math.max(...profile.map(p => p[0])), lean = profile.slice(1).map((p, i) => { const a = profile[i], l = Math.hypot(p[0] - a[0], p[1] - a[1]); return l < .001 ? null : [(p[1] - a[1]) / l, (a[0] - p[0]) / l]; });
  const row = ([r, y, m = 1], n) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI * 2, l = Math.hypot(...n) || 1, s = m * (1 + .03 * (pick(i % seg, x) - .5)); return g.v([x + Math.cos(a) * r, y + .15, z + Math.sin(a) * r], [Math.cos(a) * n[0] / l, n[1] / l, Math.sin(a) * n[0] / l], a * wide, y + 30, c.map(v => Math.min(1, v * s)), finish); });
  lean.forEach((n, i) => {
    if (!n) return;
    const join = q => q && q[0] * n[0] + q[1] * n[1] > .6 ? [q[0] + n[0], q[1] + n[1]] : n, lo = row(profile[i], join(lean[i - 1])), hi = row(profile[i + 1], join(lean[i + 1]));
    for (let j = 0; j < seg; j++) { const a = (j + .5) / seg * Math.PI * 2, m = [Math.cos(a) * n[0], n[1], Math.sin(a) * n[0]]; if (profile[i][0] > .01) g.tri(lo[j], lo[j + 1], hi[j + 1], m); if (profile[i + 1][0] > .01) g.tri(lo[j], hi[j + 1], hi[j], m); }
  });
}
export function pillar(k, x, z, n, r, y0, y1, colour, { seg = 16, base = .24, neck = .5, dirt = .74 } = {}) {
  const h = y1 - y0, near = !k.lod;
  turned(k, x, z, near ? [[r * 1.3, y0, .8], [r * 1.36, y0 + base * .2, .92], [r * 1.34, y0 + base * .5], [r * 1.18, y0 + base * .62, .78], [r * 1.18, y0 + base * .62, .78], [r * 1.16, y0 + base * .85, .9], [r, y0 + base, .8], [r, y0 + base, .8], [r, y0 + base + .35], [r * .985, y0 + h * .4], [r * .9, y1 - neck - .3, .97], [r * .85, y1 - neck, .84], [r * .85, y1 - neck, .84], [r * .97, y1 - neck + .05], [r * .85, y1 - neck + .1, .84], [r * .85, y1 - neck + .1, .84], [r * .85, y1 - .2, dirt + .06], [r * 1.2, y1, dirt]] : [[r, y0, .9], [r * .85, y1 - .2, .86], [r * 1.2, y1, dirt]], colour, { seg });
}

export function mould(k, line, y, profile, colour, { finish = WOOD, closed = true, dirt = .3, long = 3.3 } = {}) {
  if (k.lod > 1) return;
  const r = closed ? tidy(line) : line, n = r.length, m = closed ? n : n - 1, prof = k.lod ? profile.filter((_, i) => i === 0 || i === profile.length - 1 || i % 2) : profile;
  const shade = prof.map(([o, h]) => 1 - dirt * (k.lod ? .25 : 1) * Math.min(1, Math.max(0, ...prof.filter(q => q[1] > h + .01).map(q => q[0] - o)) / .32)), run = [0];
  prof.slice(1).forEach((p, i) => run.push(run[i] + Math.hypot(p[0] - prof[i][0], p[1] - prof[i][1])));
  const dir = i => { const a = r[i], b = r[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const at = (i, [o, h]) => { const p = r[i % n], a = closed || i > 0 ? dir((i - 1 + n) % n) : dir(0), b = closed || i < n - 1 ? dir(i % n) : a, q = o / Math.max(.4, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * q, y + h, p[1] + (a[1] + b[1]) * q]; };
  let s = 30;
  for (let i = 0; i < m; i++) {
    const d = dir(i), a = r[i], b = r[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), parts = k.lod ? 1 : Math.max(1, Math.round(l / long));
    for (let j = 0; j < prof.length - 1; j++) {
      const p = prof[j], q = prof[j + 1], w = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, N = [d[0] * (q[1] - p[1]) / w, (p[0] - q[0]) / w, d[1] * (q[1] - p[1]) / w], E = [at(i, p), at(i + 1, p), at(i + 1, q), at(i, q)], mix = (u, v, t) => u.map((e, g) => e + (v[g] - e) * t), down = !k.lod && N[1] < -.7 ? .8 : 1;
      for (let e = 0; e < parts; e++) {
        const t0 = e / parts, t1 = (e + 1) / parts, v = .965 + .05 * pick(i, j, e), lo = tone(k, colour, shade[j] * v * down), hi = tone(k, colour, shade[j + 1] * v * down), u = e * 3.7 + i;
        lay(k, [mix(E[0], E[1], t0), mix(E[0], E[1], t1), mix(E[3], E[2], t1), mix(E[3], E[2], t0)], [[u + run[j], s + l * t0], [u + run[j], s + l * t1], [u + run[j + 1], s + l * t1], [u + run[j + 1], s + l * t0]], [lo, lo, hi, hi], N, finish);
      }
    }
    s += l;
  }
}

export function bay(k, f, t, w, y0, y1, half, sill, top, colour, map, { arch = true, seg = 10 } = {}) {
  const plate = (a, b, c, d) => sheet(k, f, a, b, c, d, 0, colour, SURF.BRICK, map), A = [tone(k, colour)], n = [f.n[0], 0, f.n[1]], at = (r, i) => [t + Math.cos(Math.PI * i / seg) * r, top + Math.sin(Math.PI * i / seg) * r];
  plate(t - w, t - half, y0, arch ? top : y1); plate(t + half, t + w, y0, arch ? top : y1); plate(t - half, t + half, y0, sill);
  if (!arch) { plate(t - half, t + half, top, y1); return; }
  for (let i = 0; i < seg; i++) { const q = [at(half, i), at(w, i), at(w, i + 1), at(half, i + 1)]; lay(k, q.map(([a, y]) => f.at(a, 0, y)), q.map(v => map(...v)), A, n, SURF.BRICK); }
}
export function slates(k, from, y0) {
  const g = k.batches.body;
  for (let i = from; i < g.s.length; i++) {
    const n = [g.n[i * 3] / 127, g.n[i * 3 + 1] / 127, g.n[i * 3 + 2] / 127], l = Math.hypot(n[0], n[2]);
    if (l < .02) continue;
    g.u[i * 2] = ((g.p[i * 3] - 270) * n[2] - (g.p[i * 3 + 2] + 150) * n[0]) / l; g.u[i * 2 + 1] = (g.p[i * 3 + 1] - .15 - y0) / l;
  }
}
export function flashing(k, line, n, h, colour) {
  const A = tone(k, colour), B = tone(k, colour, .84);
  for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]], up = p => [p[0], p[1] + h, p[2]]; lay(k, [a, b, up(b), up(a)], [[i * 2, 0], [i * 2 + 1, 0], [i * 2 + 1, h], [i * 2, h]], [B, B, A, A], [n[0], 0, n[1]], LEAD); }
}

export function rim(k, f, t0, t1, y0, y1, wide, high, o, colour) {
  if (k.lod) return;
  const c = [tone(k, colour)], n = [f.n[0], 0, f.n[1]], put = (a, b, v, w) => lay(k, [f.at(a, o, v), f.at(b, o, v), f.at(b, o, w), f.at(a, o, w)], [[a, v + 30], [b, v + 30], [b, w + 30], [a, w + 30]], c, n, WOOD);
  put(t0, t0 + wide, y0, y1); put(t1 - wide, t1, y0, y1); put(t0 + wide, t1 - wide, y0, y0 + high); put(t0 + wide, t1 - wide, y1 - high, y1);
}
export function glazed(k, f, pts, o, { at = [0, 0], bay, floor, win = [1, 1], recess = .16, bars = [0, 0], id = [0, 1], seed = 1, glass = '#2f3d49', refl = .3, wall = '#e4dfd2', finish = WOOD }) {
  const g = k.batches.facade, n = [f.n[0], 0, f.n[1]], c = tone(k, wall), s = { cell: [bay, floor, ...win], deep: [recess, bars[0] + 8 * bars[1], seed, 0], glaze: [...tone(k, glass), refl] };
  const v = pts.map(([t, y]) => { const p = f.at(t, o, y); return g.v([p[0], p[1] + .15, p[2]], n, id[0] * bay + t - at[0], id[1] * floor + y - at[1], c, finish, s); });
  for (let i = 1; i < v.length - 1; i++) g.tri(v[0], v[i], v[i + 1], n);
}
export { pick };
