import { SURF, tidy, inset, beam } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { steel } from './main-kendall-north.js';
import { units } from './westend-parts.js';

export const around = ring => tidy(ring).map((a, i, r) => ({ ...frame(a, r[(i + 1) % r.length]), i }));
export const toward = (list, x, z) => list.reduce((a, b) => b.n[0] * x + b.n[1] * z > a.n[0] * x + a.n[1] * z + .02 || Math.abs(b.n[0] * x + b.n[1] * z - a.n[0] * x - a.n[1] * z) <= .02 && b.L > a.L ? b : a);

export const row = (f, n, { y, w, h, t0 = 0, t1 = f.L, ...kind }) => Array.from({ length: n }, (_, i) => { const c = t0 + (t1 - t0) * (i + .5) / n; return { a: c - w / 2, b: c + w / 2, c: y, d: y + h, ...kind }; });
export const hole = (t, w, y, h, kind = {}) => ({ a: t - w / 2, b: t + w / 2, c: y, d: y + h, ...kind });
export const clear = (holes, a, b) => holes.filter(o => o.b < a || o.a > b);

function arch(k, f, o, wall, head, finish, deep) {
  const r = o.arch, m = (o.a + o.b) / 2, w = (o.b - o.a) / 2, n = [f.n[0], 0, f.n[1]], steps = k.lod ? 1 : k.mobile ? 2 : 4, at = q => [m + w * q, o.d - r * q * q], c = [tone(k, wall)];
  for (const s of [-1, 1]) for (let i = 0; i < steps; i++) {
    const p = at(s * i / steps), q = at(s * (i + 1) / steps);
    quad(k, [f.at(m + s * w, 0, o.d), f.at(p[0], 0, p[1]), f.at(q[0], 0, q[1])], c, n, finish);
    if (!k.lod) quad(k, [f.at(p[0], 0, p[1]), f.at(q[0], 0, q[1]), f.at(q[0], -deep, q[1]), f.at(p[0], -deep, p[1])], [tone(k, wall, .5)], [-f.u[0] * s * .2, -1, -f.u[1] * s * .2], finish);
  }
  if (k.lod || !head) return;
  const e = 1 + .16 / w, parts = k.mobile ? 2 : 4;
  for (let i = 0; i < parts; i++) { const p = at(-e + 2 * e * i / parts), q = at(-e + 2 * e * (i + 1) / parts); quad(k, [f.at(p[0], .025, p[1]), f.at(q[0], .025, q[1]), f.at(q[0], .025, q[1] + .34), f.at(p[0], .025, p[1] + .34)], [tone(k, head)], n, finish); }
}

function fill(k, f, o, style, i) {
  const { trim, glass, refl, deep } = { ...style, ...o }, near = !k.lod, z = near ? -deep : 0, n = [f.n[0], 0, f.n[1]], w = o.b - o.a, h = o.d - o.c;
  const plate = (colour, finish) => quad(k, [f.at(o.a, z, o.c), f.at(o.b, z, o.c), f.at(o.b, z, o.d), f.at(o.a, z, o.d)], [tone(k, colour)], n, finish);
  if (o.kind === 'roller') {
    plate(o.colour || '#a9adab', SURF.SHUTTER);
    if (near) { for (const t of [o.a, o.b - .1]) slab(k, f, t, t + .1, o.c, o.d, z, z + .07, '#5d6262', { finish: SURF.IRON, top: false, bottom: false }); slab(k, f, o.a, o.b, o.c, o.c + .14, z, z + .05, '#3e4243', { finish: SURF.IRON }); }
    return;
  }
  if (o.kind === 'louvre') return plate(o.colour || '#8f9594', SURF.SHUTTER);
  if (o.kind === 'panel') return plate(o.colour || '#9da3a5', SURF.PAINT);
  if (o.kind === 'steel') {
    plate(o.colour || '#9da3a5', SURF.PAINT);
    if (near) { slab(k, f, o.b - .2, o.b - .14, o.c + .95, o.c + 1.08, z, z + .09, '#3c4042', { finish: SURF.BRASS }); slab(k, f, o.a, o.b, o.c, o.c + .25, z, z + .02, '#73797a', { finish: SURF.IRON, left: false, right: false }); }
    return;
  }
  const door = o.kind === 'door', cols = o.cols || (door ? Math.max(1, Math.round(w / 1)) : 1), rows = o.rows || 1, bars = o.bars || [0, 0], e = door ? .1 : .075;
  k.wall(f.p(o.a, z), f.p(o.b, z), o.c, o.d, { wall: trim, finish: SURF.PAINT, glass, refl, fit: true, bay: w / cols, floor: h / rows, win: [1 - e * cols * 1.4 / w, 1 - e * rows * 1.4 / h], recess: near ? .03 : .12, bars, metal: .2 }, 0, 3 + i % 7);
  if (!near) return;
  const q = { finish: SURF.PAINT, top: false, bottom: false }, r = { finish: SURF.PAINT, left: false, right: false };
  for (const t of [o.a, o.b - e]) slab(k, f, t, t + e, o.c, o.d, z, z + .08, trim, q);
  slab(k, f, o.a, o.b, o.d - e - (o.arch || 0), o.d, z, z + .08, trim, { ...r, top: false });
  if (!door) slab(k, f, o.a, o.b, o.c, o.c + e, z, z + .08, trim, { ...r, bottom: false });
  for (let c = 1; c < cols; c++) { const t = o.a + w * c / cols; slab(k, f, t - e / 2, t + e / 2, o.c, o.d, z, z + .07, trim, q); }
  for (let c = 1; c < rows; c++) { const y = o.c + h * c / rows; slab(k, f, o.a, o.b, y - e / 2, y + e / 2, z, z + .07, trim, r); }
  if (door) { slab(k, f, o.a, o.b, o.c, o.c + .2, z, z + .07, trim, r); for (let c = 0; c < cols; c++) { const t = o.a + w * (c + (c % 2 ? .14 : .86)) / cols; slab(k, f, t - .018, t + .018, o.c + .85, o.c + 1.5, z + .1, z + .135, '#c3c7c8', { finish: SURF.BRASS, rear: true }); } }
}

export function pierced(k, f, holes, style) {
  const { t0 = 0, t1 = f.L, y0 = 0, y1, wall, finish = SURF.BRICK, base = null, sill = null, head = null, top = null, deep = .24 } = style, n = [f.n[0], 0, f.n[1]];
  const list = holes.filter(o => o.a > t0 + .02 && o.b < t1 - .02 && o.d < y1 + .01).sort((p, q) => p.a - q.a), cuts = [...new Set([t0, t1, ...list.flatMap(o => [o.a, o.b])].map(v => +v.toFixed(3)))].sort((a, b) => a - b);
  const skin = (a, b, c, d) => {
    if (d - c < .01) return;
    const levels = [[base ? base[1] : wall, c, base ? Math.min(d, base[0]) : c], [wall, base ? Math.max(c, base[0]) : c, d]];
    for (const [colour, p, q] of levels) if (q - p > .01) quad(k, [f.at(a, 0, p), f.at(b, 0, p), f.at(b, 0, q), f.at(a, 0, q)], [tone(k, colour, p < .3 ? .86 : 1), tone(k, colour, p < .3 ? .86 : 1), tone(k, colour), tone(k, colour)], n, finish);
  };
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1], b = cuts[i], m = (a + b) / 2; if (b - a < .01) continue;
    let y = y0; for (const o of list.filter(o => o.a < m && o.b > m).sort((p, q) => p.c - q.c)) { skin(a, b, y, o.c); y = o.d; } skin(a, b, y, y1);
  }
  list.forEach((o, i) => {
    const d = o.deep ?? deep, own = base && o.d <= base[0] ? base[1] : wall;
    fill(k, f, o, { ...style, deep: d }, i);
    if (o.arch && k.lod < 2) arch(k, f, o, wall, head, finish, d);
    if (k.lod) return;
    const S = tone(k, own, .72), D = tone(k, own, .5), L = tone(k, own, .9);
    for (const [t, s] of [[o.a, 1], [o.b, -1]]) quad(k, [f.at(t, -d, o.c), f.at(t, 0, o.c), f.at(t, 0, o.d), f.at(t, -d, o.d)], [D, S, S, D], [f.u[0] * s, 0, f.u[1] * s], finish);
    if (!o.arch) quad(k, [f.at(o.a, -d, o.d), f.at(o.b, -d, o.d), f.at(o.b, 0, o.d), f.at(o.a, 0, o.d)], [D, D, S, S], [0, -1, 0], finish);
    if (o.c > .2) quad(k, [f.at(o.a, -d, o.c), f.at(o.b, -d, o.c), f.at(o.b, 0, o.c), f.at(o.a, 0, o.c)], [S, S, L, L], [0, 1, 0], finish);
    if (sill && !o.kind) slab(k, f, o.a - .1, o.b + .1, o.c - .15, o.c, -.02, .07, sill, { finish: SURF.LIMESTONE });
    if (top && !o.kind && !o.arch) slab(k, f, o.a - .12, o.b + .12, o.d, o.d + .2, -.02, .035, top, { finish: SURF.LIMESTONE });
  });
}

export function corbel(k, f, y, colour, { cap = '#5d5148', high = .5, out = .16, rows = 3, finish = SURF.BRICK, trim = SURF.SLATE, e = 1 } = {}) {
  const lo = k.lod > 1 ? 1 : rows; for (let i = 0; i < lo; i++) { const o = out * (i + 1) / lo; slab(k, f, -o * e, f.L + o * e, y + high * i / lo, y + high * (i + 1) / lo, -.3, o, colour, { finish, top: false, bottom: k.lod < 2, left: k.lod < 2, right: k.lod < 2 }); }
  slab(k, f, -(out + .05) * e, f.L + (out + .05) * e, y + high, y + high + .1, -.36, out + .05, cap, { finish: trim, rear: k.lod < 1 });
}
export function fascia(k, f, y, colour, { high = .42, out = .14, e = 1, finish = SURF.PAINT } = {}) {
  slab(k, f, -out * e, f.L + out * e, y, y + high, -.34, out, colour, { finish, rear: k.lod < 1, bottom: k.lod < 2 });
  if (!k.lod) slab(k, f, -(out + .04) * e, f.L + (out + .04) * e, y + high - .07, y + high + .03, -.36, out + .04, colour, { finish, lo: 1.1, hi: 1.1 });
}

export function mill(k, { ring, h, wall, roof = '#cfcdc5', edge = 'corbel', rim = {}, holes = () => [], count = 5, seed = 1, ...style }) {
  const all = around(ring);
  all.forEach((f, i) => {
    pierced(k, f, f.L > 1.4 ? holes(f, all, i) : [], { glass: '#3d4c55', refl: .42, trim: '#23282b', ...style, wall, y1: h });
    const e = f.L > 2.5 ? 1 : 0;
    if (edge === 'corbel') corbel(k, f, h, wall, { ...rim, e }); else if (edge) fascia(k, f, h, rim.colour || '#767c7f', { ...rim, e });
  });
  k.cap(ring, h + .06, roof, SURF.MEMBRANE);
  const long = all.reduce((a, b) => b.L > a.L ? b : a); if (count) units(k, inset(tidy(ring), 1.5), h + .06, k.mobile ? Math.ceil(count * .6) : count, long.rot, seed);
  return all;
}

export function shed(k, { front, deep, eaves, ridge, wall, roof = '#83898b', ribs = false, over = .35, holes = () => [], trim: barge = '#c9ccc9', ...style }) {
  const F = frame(...front), a = F.p(0), b = F.p(F.L), c = F.p(F.L, -deep), d = F.p(0, -deep), list = [frame(a, b), frame(b, c), frame(c, d), frame(d, a)], M = F.L / 2, rise = ridge - eaves;
  list.forEach((f, i) => {
    const look = { glass: '#41535c', refl: .42, trim: '#2b3134', finish: SURF.PAINT, ...style, wall, y1: eaves };
    if (ribs && k.lod < 2) ribbed(k, f, holes(f, i), look); else pierced(k, f, holes(f, i), look);
    if (i % 2) return;
    quad(k, [f.at(0, 0, eaves), f.at(f.L, 0, eaves), f.at(M, 0, ridge)], [tone(k, wall)], [f.n[0], 0, f.n[1]], look.finish);
    if (k.lod > 1) return;
    for (const [p, q] of [[-over * .6, M], [f.L + over * .6, M]]) beam(k, f.at(p, over * .7, eaves - .08), f.at(q, over * .7, ridge + .02), .18, barge, { finish: SURF.PAINT });
  });
  const P = (s, o, y) => { const p = F.p(s, o); return [p[0], y, p[1]]; }, fall = rise / M, cols = k.lod ? 1 : Math.max(2, Math.round(deep / (k.mobile ? 2.4 : 1.2)));
  for (const s of [-1, 1]) for (let i = 0; i < cols; i++) {
    const o0 = over - (deep + over * 2) * i / cols, o1 = over - (deep + over * 2) * (i + 1) / cols, t = s < 0 ? -over : F.L + over, n = [F.u[0] * s * rise, M, F.u[1] * s * rise], y = eaves - fall * over;
    quad(k, [P(t, o0, y + .05), P(t, o1, y + .05), P(M, o1, ridge + .05), P(M, o0, ridge + .05)], [tone(k, roof, i % 2 ? .95 : 1.03)], n, SURF.PAINT);
    if (!k.lod) quad(k, [P(t, o0, y - .03), P(t, o1, y - .03), P(M, o1, ridge - .03), P(M, o0, ridge - .03)], [tone(k, '#6f716c')], n.map(v => -v), SURF.PAINT);
  }
  if (!k.lod) for (const f of [list[1], list[3]]) slab(k, f, 0, f.L, eaves - .2, eaves - .05, .04, over * .9, barge, { finish: SURF.PAINT });
  return list;
}

export function ribbed(k, f, holes, style) {
  const { wall, y0 = 0, y1, foot = .25, top = () => y1 } = style, gap = k.lod ? 1.1 : k.mobile ? .6 : .36, A = tone(k, wall, .97), B = tone(k, wall, .74), N = [f.n[0], 0, f.n[1]], out = .05;
  const list = holes.filter(o => o.a > 0 && o.b < f.L), edges = [0, ...list.flatMap(o => [o.a, o.b]).sort((a, b) => a - b), f.L];
  const put = (a, b, p, q, c, c0, c1) => quad(k, [f.at(a, p, c0), f.at(b, q, c0), f.at(b, q, c1 ?? top(b)), f.at(a, p, c1 ?? top(a))], [c], p === q ? N : [f.n[0] * (b - a) - f.u[0] * (q - p), 0, f.n[1] * (b - a) - f.u[1] * (q - p)], SURF.PAINT);
  for (let e = 1; e < edges.length; e++) {
    const s0 = edges[e - 1], s1 = edges[e], over = list.filter(o => o.a < (s0 + s1) / 2 && o.b > (s0 + s1) / 2).sort((p, q) => p.c - q.c), spans = []; let y = y0 + foot;
    for (const o of over) { if (o.c > y) spans.push([y, o.c]); y = o.d; } spans.push([y, null]);
    const n = Math.max(1, Math.round((s1 - s0) / gap)), W = (s1 - s0) / n, w = W * .16;
    for (const [c, d] of spans) for (let i = 0; i < n; i++) { const a = s0 + W * i; put(a, a + W * .5, 0, 0, A, c, d); put(a + W * .5, a + W * .5 + w, 0, out, B, c, d); put(a + W * .5 + w, a + W - w, out, out, A, c, d); put(a + W - w, a + W, out, 0, B, c, d); }
  }
  slab(k, f, 0, f.L, y0, y0 + foot, -.1, .07, '#3a3e40', { finish: SURF.CONCRETE });
  list.forEach((o, i) => { fill(k, f, o, { glass: '#41535c', refl: .42, trim: '#2b3134', ...style, deep: .04 }, i); if (!k.lod) for (const t of [o.a - .1, o.b]) slab(k, f, t, t + .1, o.c, o.d + .1, 0, .1, '#cfcdc4', { finish: SURF.PAINT }); });
}

export function canopy(k, f, t0, t1, y, { out = 2.6, colour = '#8d979c', high = .45, every = 5.5 } = {}) {
  slab(k, f, t0, t1, y, y + high, 0, out, colour, { finish: SURF.PAINT, rear: false });
  if (!k.lod) for (let t = t0 + 1; t < t1 - .5; t += every) beam(k, f.at(t, .05, y - .9), f.at(t, out - .3, y + .02), .12, colour, { finish: SURF.IRON });
}
export function dock(k, f, t, w, { high = 1.1, out = 1.6, steps = 5, side = 1 } = {}) {
  if (k.lod > 1) return;
  slab(k, f, t - w / 2, t + w / 2, high - .14, high, 0, out, '#8e9494', { finish: SURF.IRON }); for (const s of [-1, 1]) slab(k, f, t + s * (w / 2 - .15) - .05, t + s * (w / 2 - .15) + .05, 0, high, out - .15, out - .05, '#8e9494', { finish: SURF.IRON, rear: true });
  if (k.lod) return;
  const e = t + side * w / 2; for (let i = 0; i < steps; i++) { const a = e + side * i * .28, b = a + side * .28, y = high * (steps - i) / (steps + 1); slab(k, f, Math.min(a, b), Math.max(a, b), y - .05, y, .2, out - .2, '#9aa0a0', { finish: SURF.IRON }); }
  const iron = { finish: SURF.IRON }; for (const y of [.5, 1]) beam(k, f.at(t - side * w / 2, out - .1, high + y), f.at(e, out - .1, high + y), .05, '#aab0b0', iron); for (const q of [-1, 0, 1]) { const u = t + q * (w / 2 - .05); beam(k, f.at(u, out - .1, high), f.at(u, out - .1, high + 1), .05, '#aab0b0', iron); }
  beam(k, f.at(e, out - .1, high + 1), f.at(e + side * steps * .28, out - .1, 1), .05, '#aab0b0', iron);
}
export function shade(k, f, t0, t1, y, colour, { out = 1.3, drop = .8 } = {}) {
  const c = tone(k, colour), d = tone(k, colour, .7), m = [f.n[0] * drop, out, f.n[1] * drop];
  quad(k, [f.at(t0, out, y), f.at(t1, out, y), f.at(t1, .02, y + drop), f.at(t0, .02, y + drop)], [d, d, c, c], m, SURF.CANVAS);
  for (const [t, s] of [[t0, -1], [t1, 1]]) quad(k, [f.at(t, .02, y), f.at(t, out, y), f.at(t, .02, y + drop)], [d], [f.u[0] * s, 0, f.u[1] * s], SURF.CANVAS);
  if (k.lod < 2) slab(k, f, t0, t1, y - .28, y, out - .04, out, colour, { finish: SURF.CANVAS, rear: true });
}

export const works = (name, home, outline, height, build, more = {}) => ({ name, home, wide: true, ghost: true, error: [.2, 1, 3], outline, height, build: steel(build), ...more });
