import { SURF, tidy, inset, area } from './kit.js';
import { slab, tone } from './cambridge-parts.js';
import { around } from './works-kit.js';

const CELL = { [SURF.CONCRETE]: [2.44, 1.22], [SURF.LIMESTONE]: [1.74, .74] }, REST = { [SURF.CONCRETE]: [.68, .33], [SURF.LIMESTONE]: [.1, .08] };
const U = [.827, .562], V = [-.562, .827], O = [414.4, 117.9], UP = [0, 1, 0], DOWN = [0, -1, 0];

const hash = (a, b) => { const x = (a + .73) * .1031 % 1, y = (b + .73) * .11369 % 1, d = x * (y + 33.33) + y * (x + 33.33); return (x + y + 2 * d) * (x + d) % 1; };
const CALM = Array.from({ length: 800 }, (_, i) => [i % 40, i / 40 | 0]).filter(c => Math.abs(hash(...c) - .5) < .1).map(([a, b]) => [a * 2.44, b * 1.22]);

function cells(finish, axis, length, size) {
  const unit = CELL[finish]?.[axis];
  if (!unit) return [0, length];
  const n = Math.round(length / (size || unit)), rest = REST[finish][axis];
  return n && length > (size || unit) * .6 ? [0, n * unit] : [rest, rest + length];
}
function plate(k, P, c, n, finish, u, v) {
  const g = k.batches.body, l = Math.hypot(...n), m = n.map(q => q / l);
  const id = P.map((p, i) => g.v([p[0], p[1] + .15, p[2]], m, u[i === 1 || i === 2 ? 1 : 0], v[i > 1 ? 1 : 0], c[i] || c[0], finish));
  g.tri(id[0], id[1], id[2], m); g.tri(id[0], id[2], id[3], m);
}

export function flat(k, ring, y, colour, { finish = SURF.MEMBRANE, down = false } = {}) {
  const r = tidy(ring), g = k.batches.body, n = down ? DOWN : UP, c = tone(k, colour);
  const id = r.map(([x, z]) => g.v([x, y + .15, z], n, (x - O[0]) * U[0] + (z - O[1]) * U[1], (x - O[0]) * V[0] + (z - O[1]) * V[1], c, finish));
  for (const t of k.T.ShapeUtils.triangulateShape(r.map(p => new k.T.Vector2(...p)), [])) g.tri(id[t[0]], id[t[1]], id[t[2]], n);
}

export function skin(k, f, y0, y1, colour, { finish = SURF.CONCRETE, w, h, stack = false, wash = 0, calm = false } = {}) {
  if (calm && k.lod) finish = SURF.LIMESTONE;
  const n = [f.n[0], 0, f.n[1]], u = cells(finish, 0, f.L, w), v = cells(finish, 1, y1 - y0, h), unit = CELL[finish]?.[1] || 1;
  const rows = stack && k.lod < 2 ? Math.max(1, Math.round((v[1] - v[0]) / unit)) : 1, high = (y1 - y0) / rows, cols = Math.round((u[1] - u[0]) / CELL[finish]?.[0]) * 2;
  if (calm && !k.lod) {
    const m = Math.max(1, Math.round((u[1] - u[0]) / 2.44)), step = f.L / m, wide = (u[1] - u[0]) / m, tile = i => CALM[Math.abs(i * 37 + Math.round(f.a[0] * 3 + f.a[1] * 5 + y0 * 11)) % CALM.length];
    for (let i = 0; i < m; i++) { const [p, q] = tile(i), s = step * i, t = s + step; plate(k, [f.at(s, 0, y0), f.at(t, 0, y0), f.at(t, 0, y1), f.at(s, 0, y1)], [tone(k, colour)], n, finish, [p + u[0], p + u[0] + wide], [q + v[0], q + v[1]]); }
    return (t, y, i) => { const [p, q] = tile(i); return [p + u[0] + wide * (t / step - i), q + v[0] + (v[1] - v[0]) * (y - y0) / (y1 - y0)]; };
  }
  for (let j = 0; j < rows; j++) {
    const a = y0 + high * j, q = rows > 1 ? [2 * j * unit, (2 * j + 1) * unit] : v, wet = wash && !k.lod ? j - rows + wash : -1;
    if (wet < 0) { plate(k, [f.at(0, 0, a), f.at(f.L, 0, a), f.at(f.L, 0, a + high), f.at(0, 0, a + high)], [tone(k, colour)], n, finish, u, q); continue; }
    const stain = (i, e) => tone(k, colour, 1 - (i % 2 ? .02 : .1 + .22 * Math.abs(Math.sin(i * 2.7 + f.L + y0 + n[0] * 5))) * e / wash);
    for (let i = 0; i < cols; i++) {
      const s = f.L * i / cols, t = f.L * (i + 1) / cols;
      plate(k, [f.at(s, 0, a), f.at(t, 0, a), f.at(t, 0, a + high), f.at(s, 0, a + high)], [stain(i, wet), stain(i + 1, wet), stain(i + 1, wet + 1), stain(i, wet + 1)], n, finish, [u[0] + (u[1] - u[0]) * i / cols, u[0] + (u[1] - u[0]) * (i + 1) / cols], q);
    }
  }
  return (t, y) => [u[0] + (u[1] - u[0]) * t / f.L, v[0] + (v[1] - v[0]) * (y - y0) / (y1 - y0)];
}
export const clad = (k, ring, y0, y1, colour, o) => around(ring).forEach(f => skin(k, f, y0, y1, colour, o));

export function streaks(k, f, y, list, colour, uv, { finish = SURF.CONCRETE, out = .022, dark = .7 } = {}) {
  const g = k.batches.body, n = [f.n[0], 0, f.n[1]], c = tone(k, colour), d = tone(k, colour, dark);
  for (const [t, w, long, i] of list) {
    const [a, b, e, m] = [[t - w / 2, y, c], [t, y, d], [t + w / 2, y, c], [t, y - long, c]].map(([s, h, q]) => { const p = f.at(s, out, h); return g.v([p[0], p[1] + .15, p[2]], n, ...uv(s, h, i), q, finish); });
    g.tri(a, b, m, n); g.tri(b, e, m, n);
  }
}

export function bar(k, f, t0, t1, y0, y1, o0, o1, colour, { finish = SURF.LIMESTONE, w, h, top = true, bottom = true, left = true, right = true, rear = .55 } = {}) {
  const u = cells(finish, 0, t1 - t0, w), v = cells(finish, 1, y1 - y0, h), d = cells(finish, 0, o1 - o0), e = cells(finish, 1, o1 - o0), P = f.at;
  const A = tone(k, colour), B = tone(k, colour, rear), C = tone(k, colour, .45), D = tone(k, colour, .32), n = [f.n[0], 0, f.n[1]], s = [f.u[0], 0, f.u[1]];
  plate(k, [P(t0, o1, y0), P(t1, o1, y0), P(t1, o1, y1), P(t0, o1, y1)], [A], n, finish, u, v);
  if (left) plate(k, [P(t0, o0, y0), P(t0, o1, y0), P(t0, o1, y1), P(t0, o0, y1)], [B, A, A, B], s.map(q => -q), finish, d, v);
  if (right) plate(k, [P(t1, o1, y0), P(t1, o0, y0), P(t1, o0, y1), P(t1, o1, y1)], [A, B, B, A], s, finish, d, v);
  if (bottom) plate(k, [P(t0, o0, y0), P(t1, o0, y0), P(t1, o1, y0), P(t0, o1, y0)], [D, D, C, C], DOWN, finish, u, e);
  if (top) plate(k, [P(t0, o1, y1), P(t1, o1, y1), P(t1, o0, y1), P(t0, o0, y1)], [A, A, B, B], UP, finish, u, e);
}

export function framed(k, f, bays, y0, y1, [wide, tall], colour, { out = .16, wrap = [0, 0] } = {}) {
  if (k.lod) return;
  const b = f.L / bays, p = b * (1 - wide) / 2, e = (y1 - y0) * (1 - tall) / 2, from = -out * wrap[0], to = f.L + out * wrap[1], ends = { left: !wrap[0], right: !wrap[1] };
  bar(k, f, from, to, y0, y0 + e, 0, out, colour, { ...ends, bottom: false }); bar(k, f, from, to, y1 - e, y1, 0, out, colour, ends);
  for (let i = 0; i <= bays; i++) bar(k, f, i ? i * b - p : from, i < bays ? i * b + p : to, y0 + e, y1 - e, 0, out, colour, { h: .9, top: false, bottom: false, left: i || !wrap[0], right: i < bays || !wrap[1] });
}

export function ledge(k, ring, y, profile, colour, { finish = SURF.LIMESTONE, w } = {}) {
  if (k.lod > 1) return;
  const r = tidy(ring), list = around(r), n = list.length, c = [tone(k, colour)], prof = k.lod ? profile.filter((_, i) => !i || i === profile.length - 1 || i % 2) : profile;
  const at = (i, [o, h]) => { const a = list[(i + n - 1) % n].n, b = list[i % n].n, q = o / Math.max(.4, 1 + a[0] * b[0] + a[1] * b[1]), p = r[i % n]; return [p[0] + (a[0] + b[0]) * q, y + h, p[1] + (a[1] + b[1]) * q]; };
  list.forEach((f, i) => {
    const u = cells(finish, 0, f.L, w);
    for (let j = 1; j < prof.length; j++) {
      const a = prof[j - 1], b = prof[j], rise = b[1] - a[1], wide = Math.hypot(b[0] - a[0], rise);
      plate(k, [at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)], c, [f.n[0] * rise, a[0] - b[0], f.n[1] * rise], finish, u, [.04, .04 + Math.min(.66, wide)]);
    }
  });
}

export function deck(k, ring, y, { floor, wall, height = .8, coping = wall, thick = .35, finish = SURF.LIMESTONE, metal = false } = {}) {
  const r = tidy(ring);
  if (k.lod > 1 || Math.abs(area(r)) < 12) return flat(k, r, y, floor);
  const q = inset(r, thick), P = (p, h) => [p[0], y + h, p[1]], own = metal || finish === SURF.BRICK;
  flat(k, q, y, floor);
  around(r).forEach((f, i) => {
    const j = (i + 1) % r.length, u = cells(finish, 0, f.L), v = cells(finish, 1, height, height);
    for (const [a, b, s] of [[r[i], r[j], 1], [q[i], q[j], -1]]) {
      const F = [P(a, 0), P(b, 0), P(b, height), P(a, height)], n = [f.n[0] * s, 0, f.n[1] * s];
      if (own) k.poly(F, wall, metal ? 0 : finish, n, metal); else plate(k, F, [tone(k, wall)], n, finish, u, v);
    }
    const top = [P(r[i], height), P(r[j], height), P(q[j], height), P(q[i], height)];
    if (metal) k.poly(top, coping, 0, UP, true); else plate(k, top, [tone(k, coping)], UP, SURF.LIMESTONE, cells(SURF.LIMESTONE, 0, f.L), [.08, .08 + thick]);
  });
}
export function mass(k, ring, y0, y1, spec, roof) { k.prism(ring, y0, y1, spec, false); deck(k, ring, y1, roof); }

export function drum(k, x, z, r0, r1, y0, y1, colour, { seg = 20, finish = SURF.LIMESTONE, w, h, cap = null } = {}) {
  seg = Math.max(5, Math.round(seg / (1 + .6 * k.lod)));
  const g = k.batches.body, c = tone(k, colour), slope = (r0 - r1) / (y1 - y0), l = Math.hypot(1, slope), u = cells(finish, 0, Math.PI * 2 * Math.max(r0, r1), w), v = cells(finish, 1, y1 - y0, h);
  const row = (r, y, q) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI * 2, p = Math.cos(a), s = Math.sin(a); return g.v([x + p * r, y + .15, z + s * r], [p / l, slope / l, s / l], u[0] + (u[1] - u[0]) * i / seg, q, c, finish); });
  const low = row(r0, y0, v[0]), high = row(r1, y1, v[1]);
  for (let i = 0; i < seg; i++) { const a = (i + .5) / seg * Math.PI * 2, n = [Math.cos(a), slope, Math.sin(a)]; g.tri(low[i], low[i + 1], high[i + 1], n); g.tri(low[i], high[i + 1], high[i], n); }
  if (cap) flat(k, Array.from({ length: seg }, (_, i) => [x + Math.cos(i / seg * Math.PI * 2) * r1, z + Math.sin(i / seg * Math.PI * 2) * r1]), y1, cap);
}

export function gored(k, x, z, r, y0, h, colour, { seg = 32, rings = 8, gores = 32 } = {}) {
  seg = Math.max(8, Math.round(seg / (1 + .6 * k.lod))); rings = Math.max(3, Math.round(rings / (1 + .6 * k.lod)));
  const g = k.batches.body, c = tone(k, colour), rows = Array.from({ length: rings + 1 }, (_, j) => {
    const e = j / rings * Math.PI / 2, p = Math.cos(e), s = Math.sin(e), y = y0 + s * h + .15;
    return Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI * 2, n = [Math.cos(a) * p / r, s / h, Math.sin(a) * p / r], l = Math.hypot(...n); return g.v([x + Math.cos(a) * p * r, y, z + Math.sin(a) * p * r], n.map(q => q / l), 16.6 - 1.41 * (y0 + .15) - e * (r + h) / 2, i / seg * gores * 1.5 - y * .36, c, SURF.MEMBRANE); });
  });
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
    const a = (i + .5) / seg * Math.PI * 2, n = [Math.cos(a), .6, Math.sin(a)];
    g.tri(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], n);
    if (j < rings - 1) g.tri(rows[j][i], rows[j + 1][i + 1], rows[j + 1][i], n);
  }
}

export function seams(k, x, z, r, y0, h, seg, rings, { colour = '#868e91', slot = -1 } = {}) {
  const P = (a, j, out) => { const e = j / rings * Math.PI / 2, c = Math.cos(e) * (r + out); return [x + Math.cos(a) * c, y0 + Math.sin(e) * (h + out), z + Math.sin(a) * c]; };
  const strip = (a, b, j, out, c, finish, metal) => { const m = (a + b) / 2; k.poly([P(a, j, out), P(b, j, out), P(b, j + 1, out), P(a, j + 1, out)], c, finish, [Math.cos(m), (j + .5) / rings, Math.sin(m)], metal); };
  for (let i = 0; i < seg; i += 2) for (let j = 0; j < rings - 1; j++) { const a = i / seg * Math.PI * 2; strip(a - .012, a + .012, j, .022, colour, 0, false); }
  if (slot < 0) return;
  const a = slot / seg * Math.PI * 2, b = (slot + 1) / seg * Math.PI * 2;
  for (let j = 1; j < rings - 1; j++) strip(a, b, j, .05, '#dfe3e3', 0, true);
  strip(a + .06, b - .06, 2, .075, '#20272b', SURF.PAINT, false);
}

export function glazed(k, f, t0, t1, y0, y1, { cols = 1, rows = 1, frame = '#3a3f42', glass = '#26313a', refl = .45, w = .07, out = .09 } = {}) {
  const a = (t1 - t0) / cols, b = (y1 - y0) / rows, q = { finish: SURF.PAINT, top: false, bottom: false }, r = { finish: SURF.PAINT, left: false, right: false };
  k.wall(f.p(t0, .02), f.p(t1, .02), y0, y1, { wall: frame, finish: SURF.PAINT, glass, refl, bay: a, floor: b, win: [1 - w / a, 1 - w / b], recess: .05, bars: [0, 0], metal: .2 }, 0, 2 + Math.round(t0 + y0) % 9);
  if (k.lod) return;
  for (let i = 0; i <= cols; i++) { const t = t0 + a * i; slab(k, f, t - w / 2, t + w / 2, y0, y1, .02, out, frame, q); }
  for (let j = 0; j <= rows; j++) { const y = y0 + b * j; slab(k, f, t0, t1, y - w / 2, y + w / 2, .02, out, frame, r); }
}
