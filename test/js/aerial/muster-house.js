import { SURF, tidy, disc } from './kit.js';
import { front, xyz, pane, slab } from './shop-parts.js';
import { archBand } from './theatres-parts.js';
import { bench, shrub, leafOut } from './park-parts.js';

const arcOf = (w, top, rise, n) => {
  const r = (w * w / 4 + rise * rise) / (2 * rise), a = Math.asin(Math.min(1, w / 2 / r)), full = rise >= w / 2 - .001 ? Math.PI / 2 : a;
  return Array.from({ length: n + 1 }, (_, i) => { const t = -full + 2 * full * i / n; return [Math.sin(t) * r, top - r + Math.cos(t) * r]; });
};
export function pierced(k, f, s0, s1, y0, y1, holes, colour, { finish = SURF.BRICK, depth = .17, d = 0 } = {}) {
  const N = [f.n[0], 0, f.n[1]], U = g => [f.u[0] * g, 0, f.u[1] * g], P = (s, q, y) => xyz(f, s, d + q, y);
  const flat = (a, b, lo, hi) => b - a > .005 && hi - lo > .005 && k.poly([P(a, 0, lo), P(b, 0, lo), P(b, 0, hi), P(a, 0, hi)], colour, finish, N);
  if (k.lod === 2) { flat(s0, s1, y0, y1); return; }
  const cuts = [...new Set([s0, s1, ...holes.flatMap(h => [h.s - h.w / 2, h.s + h.w / 2])].map(v => +v.toFixed(4)))].sort((a, b) => a - b);
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2; let y = y0;
    for (const h of holes.filter(h => Math.abs(h.s - m) < h.w / 2).sort((p, q) => p.y - q.y)) { flat(a, b, y, h.y); y = h.y + h.h; }
    flat(a, b, y, y1);
  }
  for (const h of holes) {
    const l = h.s - h.w / 2, r = h.s + h.w / 2, top = h.y + h.h, side = top - (h.rise || 0), z = -(h.depth || depth);
    for (const [s, g] of [[l, 1], [r, -1]]) k.poly([P(s, 0, h.y), P(s, z, h.y), P(s, z, side), P(s, 0, side)], colour, finish, U(g));
    k.poly([P(l, 0, h.y), P(r, 0, h.y), P(r, z, h.y), P(l, z, h.y)], h.sill || colour, 0, [0, 1, 0]);
    if (!h.rise) { k.poly([P(l, 0, top), P(r, 0, top), P(r, z, top), P(l, z, top)], colour, finish, [0, -1, 0]); continue; }
    const n = k.lod ? 6 : h.rise > .4 ? 14 : 8, arc = arcOf(h.w, top, h.rise, n).map(([s, y]) => [h.s + s, y]), half = n / 2;
    k.poly([[l, top], ...arc.slice(0, half + 1)].map(([s, y]) => P(s, 0, y)), colour, finish, N);
    k.poly([[r, top], ...arc.slice(half)].map(([s, y]) => P(s, 0, y)), colour, finish, N);
    for (let i = 0; i < n; i++) { const p = arc[i], q = arc[i + 1], x = (p[0] + q[0]) / 2 - h.s; k.poly([P(...[p[0], 0, p[1]]), P(q[0], 0, q[1]), P(q[0], z, q[1]), P(p[0], z, p[1])], colour, finish, [-f.u[0] * x, -1, -f.u[1] * x]); }
  }
}
export function sashed(k, f, h, { frame = '#e7e4db', glass = '#36434c', cols = 2, rows = 4, w = .075, bar = .028, depth = .17, d = 0 } = {}) {
  const l = h.s - h.w / 2, r = h.s + h.w / 2, top = h.y + h.h, z = d - (h.depth || depth) + .012;
  if (k.lod === 2) { pane(k, f, l, r, h.y, top - (h.rise || 0) / 2, glass, { d: d + .05 }); return; }
  pane(k, f, l, r, h.y, top, glass, { d: z });
  const line = (a, b, lo, hi, q) => pane(k, f, a, b, lo, hi, frame, { d: z + q });
  line(l, l + w, h.y, top, .05); line(r - w, r, h.y, top, .05); line(l + w, r - w, h.y, h.y + w * 1.3, .05); line(l + w, r - w, h.y + h.h * .5 - w / 2, h.y + h.h * .5 + w / 2, .06);
  if (h.rise) {
    const n = k.lod ? 4 : 8, arc = arcOf(h.w, top, h.rise, n);
    for (let i = 0; i < n; i++) { const [a, b] = [arc[i], arc[i + 1]]; k.poly([[a[0], a[1] - w * 1.2], [b[0], b[1] - w * 1.2], b, a].map(([s, y]) => xyz(f, h.s + s, z + .05, y)), frame, 0, [f.n[0], 0, f.n[1]]); }
  } else line(l + w, r - w, top - w, top, .05);
  if (k.lod) return;
  for (let i = 1; i < cols; i++) { const s = l + w + (h.w - 2 * w) * i / cols; line(s - bar / 2, s + bar / 2, h.y + w, top - .02, .03); }
  for (let j = 1; j < rows; j++) if (j * 2 !== rows) { const y = h.y + h.h * j / rows; line(l + w, r - w, y - bar / 2, y + bar / 2, .032); }
}

const C = [205.65, 49.7], A0 = 27.2 * Math.PI / 180, STEP = Math.PI / 4, FLAT = Math.cos(STEP / 2);
const brick = '#94472f', deep = '#7f3b28', white = '#e4e2da', granite = '#a5a29a', brown = '#8a7868', slate = '#71666a', copper = '#8fa47f', patina = '#a9bba6', gutter = '#4d403b', glass = '#36434c';
const ring = r => Array.from({ length: 8 }, (_, i) => [C[0] + Math.cos(A0 + i * STEP) * r, C[1] + Math.sin(A0 + i * STEP) * r]);
const side = (r, i) => { const p = ring(r); return front(p[(i + 1) % 8], p[i]); };
const face = i => { const a = A0 + (i + .5) * STEP, n = [Math.cos(a), Math.sin(a)], t = [n[1], -n[0]]; return { n, t, P: (r, s, y) => [C[0] + n[0] * r + t[0] * s, y, C[1] + n[1] * r + t[1] * s], dir: (r, s) => [n[0] * r + t[0] * s, n[1] * r + t[1] * s] }; };
const DOORS = [0, 4], EAVE = 13.2, NECK = 15.3, roofAt = r => EAVE + (5.75 - r) * (NECK - EAVE) / (5.75 - 2.25);

function porch(k) {
  const far = k.lod === 2, out = ring(10.25), wall = ring(5.55);
  k.loft(tidy(ring(10.28)), 4.28, tidy(wall), 5.15, copper, SURF.COPPER);
  k.prism(ring(10.1), 3.58, 4.19, white, false);
  k.cap(ring(10.1), 3.58, '#d3d1c8', 0, true);
  if (far) { for (const p of ring(9.72)) k.box(...p, .7, .5, 0, 3.58, white, { rot: 0 }); return; }
  k.prism(ring(10.28), 4.16, 4.28, patina, false); k.cap(ring(10.28), 4.16, white, 0, true);
  k.sweep(ring(10.1), 3.72, [[0, -.12], [.05, -.12], [.05, .06], [0, .1]], white);
  k.prism(ring(9.95), 0, .05, granite, false); k.cap(ring(9.95), .05, '#8a5547', SURF.PAVING);
  const P = ring(9.72);
  for (let i = 0; i < 8; i++) {
    const a = P[i], g = face(i), top = tidy(out);
    for (const j of [i + 1, i + 7]) {
      const b = P[j % 8], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], rot = Math.atan2(u[1], u[0]), at = t => [a[0] + u[0] * t, a[1] + u[1] * t], c = at(.62);
      k.box(...at(.42), 1.1, .52, .05, .5, granite, { rot, finish: SURF.GRANITE });
      k.box(...c, .4, .4, .5, .62, white, { rot }); k.cyl(...c, .165, .135, .62, 3.34, white, { seg: 14, cap: false });
      k.cyl(...c, .15, .2, 3.3, 3.42, white, { seg: 14, cap: false }); k.box(...c, .42, .42, 3.42, 3.58, white, { rot, bottom: true });
    }
    const lo = [10.25 * FLAT, 4.28], hi = [5.55 * FLAT, 5.15], half = 10.25 * Math.sin(STEP / 2), tight = 5.55 * Math.sin(STEP / 2), n = k.lod ? 0 : 15;
    for (let j = 1; j < n; j++) {
      const s = -half + 2 * half * j / n, t = Math.abs(s) <= tight ? 1 : (half - Math.abs(s)) / (half - tight), r = lo[0] + (hi[0] - lo[0]) * t, y = lo[1] + (hi[1] - lo[1]) * t;
      const A = [g.P(lo[0], s - .025, lo[1]), g.P(r, s - .025, y)], B = [g.P(lo[0], s, lo[1] + .055), g.P(r, s, y + .055)], D = [g.P(lo[0], s + .025, lo[1]), g.P(r, s + .025, y)];
      k.poly([A[0], A[1], B[1], B[0]], patina, 0, [-g.t[0], .5, -g.t[1]]); k.poly([D[0], D[1], B[1], B[0]], patina, 0, [g.t[0], .5, g.t[1]]);
    }
    hip(k, out[i], 4.3, wall[i], 5.17, .07, patina);
  }
  const f = side(10.12, 0); slab(k, f, f.L / 2 - .3, f.L / 2 + .3, .05, .1, 3.62, 4.12, '#26364f');
  if (!k.lod) k.sign(...xyz(f, f.L / 2, .112, 3.87), .56, .46, f.n, (c, w, h) => {
    c.fillStyle = '#26364f'; c.fillRect(0, 0, w, h); c.fillStyle = '#e4e6e6'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [text, size, y] of [['MUSTER', .27, .22], ['HOUSE', .27, .5], ['BUILDING 31', .17, .79]]) { c.font = `700 ${h * size}px Georgia, serif`; c.fillText(text, w / 2, h * y, w * .9); }
  }, { px: 256, glow: .12 });
}
export function hip(k, a, y0, b, y1, w, colour) {
  if (k.lod === 2) return;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w], h = w * .8;
  for (const g of [-1, 1]) k.poly([[a[0] + t[0] * g, y0 - .02, a[1] + t[1] * g], [b[0] + t[0] * g, y1 - .02, b[1] + t[1] * g], [b[0], y1 + h, b[1]], [a[0], y0 + h, a[1]]], colour, 0, [t[0] * g, w, t[1] * g]);
}
function walls(k) {
  for (let i = 0; i < 8; i++) {
    const f = side(5.6, i), m = f.L / 2, cols = [m - 1.06, m + 1.06], door = DOORS.includes(i);
    const holes = cols.flatMap(s => [{ s, y: 5.35, w: .96, h: 1.95 }, { s, y: 9.35, w: .96, h: 2.1, rise: .2 }, ...(door ? [] : [{ s, y: 1.1, w: .96, h: 1.95 }])]), D = { s: m, y: .4, w: 1.1, h: 2.72, depth: .22 };
    pierced(k, f, 0, f.L, 0, 13, door ? [...holes, D] : holes, brick);
    for (const h of holes) {
      sashed(k, f, h, { cols: h.y > 9 ? 2 : 3 });
      if (k.lod === 2) continue;
      slab(k, f, h.s - .6, h.s + .6, 0, .09, h.y - .16, h.y, brown, { bottom: true });
      if (!h.rise) slab(k, f, h.s - .66, h.s + .66, 0, .035, h.y + h.h, h.y + h.h + .3, brown);
      else if (!k.lod) { const n = 6, arc = arcOf(1.06, h.y + h.h + .02, .22, n), up = arcOf(1.2, h.y + h.h + .28, .25, n); for (let j = 0; j < n; j++) k.poly([arc[j], arc[j + 1], up[j + 1], up[j]].map(([s, y]) => xyz(f, h.s + s, .02, y)), deep, SURF.BRICK, [f.n[0], 0, f.n[1]]); }
    }
    if (door) {
      const z = -.2; pane(k, f, m - .55, m + .55, .4, 3.12, white, { d: k.lod === 2 ? .04 : z }); pane(k, f, m - .45, m + .45, .44, 2.52, '#2b3a33', { d: k.lod === 2 ? .07 : z + .03 }); pane(k, f, m - .45, m + .45, 2.64, 3.02, glass, { d: k.lod === 2 ? .07 : z + .03 });
      if (!k.lod) for (const [a, b] of [[.62, 1.25], [1.42, 2.38]]) for (const g of [-.22, .22]) slab(k, f, m + g - .16, m + g + .16, z + .031, z + .05, a, b, '#34463d');
      if (k.lod < 2) { for (const g of [-1, 1]) slab(k, f, m + g * .68 - .11, m + g * .68 + .11, 0, .08, .4, 3.12, white); slab(k, f, m - .86, m + .86, 0, .13, 3.12, 3.34, white, { bottom: true }); slab(k, f, m - .95, m + .95, 0, .6, 0, .4, granite); slab(k, f, m - 1.05, m + 1.05, .6, .95, 0, .2, granite); }
    }
    if (k.lod === 2) continue;
    slab(k, f, 0, f.L, 0, .06, 0, .45, granite, { finish: SURF.GRANITE });
  }
  if (k.lod === 2) return;
  for (const y of [7.78, 8.33]) k.sweep(ring(5.6), y, [[0, -.08], [.06, -.08], [.06, .08], [0, .08]], deep, { finish: SURF.BRICK });
  for (const i of [2, 6]) { const [x, z] = ring(5.72)[i]; k.cyl(x, z, .06, .06, 5.1, 12.4, gutter, { seg: 8, cap: false }); k.cyl(x, z, .05, .05, .06, 4.9, gutter, { seg: 6, cap: false }); }
}
function crown(k) {
  const far = k.lod === 2, eave = ring(5.75 / FLAT), neck = ring(2.25 / FLAT);
  k.loft(tidy(eave), EAVE, tidy(neck), NECK, slate, SURF.SLATE);
  if (far) { k.prism(ring(5.72), 12.2, 12.9, white, false); k.loft(tidy(ring(5.72)), 12.9, tidy(eave), EAVE, gutter); }
  else {
    k.sweep(ring(5.6), EAVE, [[0, -.98], [.07, -.98], [.08, -.66], [.15, -.61], [.15, -.36], [.44, -.3], [.47, -.14], [.47, -.13]], white);
    k.sweep(ring(5.6), EAVE, [[.4, -.16], [.55, -.16], [.6, .02], [.4, .06]], gutter);
    for (let i = 0; i < 8; i++) {
      const f = side(5.6, i), n = k.lod ? 0 : 18; for (let j = 0; j < n; j++) { const s = f.L * (j + .5) / n; slab(k, f, s - .06, s + .06, .13, .38, EAVE - .54, EAVE - .31, white, { bottom: true }); }
      hip(k, eave[i], EAVE, neck[i], NECK, .08, patina);
    }
  }
  for (let i = 0; i < 8; i++) {
    const g = face(i);
    if (DOORS.includes(i)) { dormer(k, g); continue; }
    if (far) continue;
    const a = 4.55, b = 3.45, w = .52, up = .13, c = i === 3 ? '#38414a' : '#94b5b3', q = (r, s, h) => g.P(r, s, roofAt(r) + h), N = [g.n[0] * .63, 1, g.n[1] * .63];
    k.poly([q(a, -w, up), q(a, w, up), q(b, w, up), q(b, -w, up)], patina, 0, N);
    k.poly([q(a - .1, -w + .1, up + .015), q(a - .1, w - .1, up + .015), q(b + .1, w - .1, up + .015), q(b + .1, -w + .1, up + .015)], c, 0, N);
    k.poly([q(a, -w, 0), q(a, w, 0), q(a, w, up), q(a, -w, up)], patina, 0, [g.n[0], 0, g.n[1]]);
    for (const e of [-1, 1]) k.poly([q(a, w * e, 0), q(b, w * e, 0), q(b, w * e, up), q(a, w * e, up)], patina, 0, [g.t[0] * e, 0, g.t[1] * e]);
  }
  const stack = (g, r, s, top) => {
    const p = g.P(r, s, 0), rot = Math.atan2(g.t[1], g.t[0]), b = (w, d, y0, y1, c, f = SURF.BRICK) => k.box(p[0], p[2], w, d, y0, y1, c, { rot, finish: f, bottom: y0 > EAVE });
    b(.8, .6, EAVE, top - .7, brick); if (far) return b(.86, .64, top - .7, top, brick);
    b(.96, .76, top - .7, top - .45, deep); b(.83, .63, top - .45, top - .12, brick); b(.94, .74, top - .12, top, deep);
    for (const e of [-.2, .2]) { const c = g.P(r, s + e, 0); k.cyl(c[0], c[2], .13, .11, top, top + .35, '#a5644c', { seg: 9 }); }
  };
  stack(face(0), 4.95, 1.5, 16.3); stack(face(6), 4.95, 0, 15.6);
}
function dormer(k, g) {
  const w = .56, r = 5.05, eave = 14.58, peak = 15.2, back = y => 5.75 - (y - EAVE) / (NECK - EAVE) * 3.5, F = front(g.P(r, w, 0).filter((_, i) => i !== 1), g.P(r, -w, 0).filter((_, i) => i !== 1)), f = F.n[0] * g.n[0] + F.n[1] * g.n[1] > 0 ? F : front(F.b, F.a);
  const N = [g.n[0], 0, g.n[1]], y0 = roofAt(r) - .05, m = f.L / 2;
  k.poly([xyz(f, 0, 0, y0), xyz(f, f.L, 0, y0), xyz(f, f.L, 0, eave), xyz(f, m, 0, peak), xyz(f, 0, 0, eave)], white, 0, N);
  for (const e of [-1, 1]) {
    const T = [g.t[0] * e, 0, g.t[1] * e], o = .15, lip = (peak - eave) / w * o, up = [T[0] * (peak - eave), w, T[2] * (peak - eave)];
    k.poly([g.P(r, w * e, y0), g.P(back(eave), w * e, eave), g.P(r, w * e, eave)], white, SURF.CLAPBOARD, T);
    k.poly([g.P(r + .25, (w + o) * e, eave - lip), g.P(back(eave - lip), (w + o) * e, eave - lip), g.P(back(peak), 0, peak), g.P(r + .25, 0, peak)], slate, SURF.SLATE, up);
    if (k.lod === 2) continue;
    k.poly([g.P(r + .25, (w + o) * e, eave - lip - .09), g.P(back(eave - lip), (w + o) * e, eave - lip - .09), g.P(back(peak), 0, peak - .09), g.P(r + .25, 0, peak - .09)], white, 0, up.map(v => -v));
    k.poly([g.P(r + .25, (w + o) * e, eave - lip - .2), g.P(r + .25, 0, peak - .2), g.P(r + .25, 0, peak), g.P(r + .25, (w + o) * e, eave - lip)], white, 0, N);
  }
  if (k.lod === 2) { pane(k, f, m - .24, m + .24, y0 + .2, eave, glass, { d: .04 }); return; }
  const y = y0 + .22, arc = arcOf(.5, y + .85, .25, k.lod ? 4 : 8); k.poly([[-.25, y], [.25, y], ...arc.reverse()].map(([s, q]) => xyz(f, m + s, .02, q)), glass, 0, N);
  archBand(k, f, m, y + .6, .25, .33, 0, .09, white, { seg: 10 }); for (const e of [-1, 1]) slab(k, f, m + e * .29 - .04, m + e * .29 + .04, 0, .09, y, y + .6, white);
  slab(k, f, m - .4, m + .4, 0, .14, y - .1, y, white, { bottom: true });
  if (!k.lod) { pane(k, f, m - .015, m + .015, y, y + .84, white, { d: .045 }); for (const h of [.3, .6]) pane(k, f, m - .25, m + .25, y + h - .018, y + h + .018, white, { d: .05 }); }
}
function cupola(k) {
  const far = k.lod === 2, R = 1.93, L = tidy(ring(2.42)), W = tidy(ring(R));
  k.prism(L, 15.05, 15.4, white, false); k.loft(L, 15.4, tidy(ring(2.04)), 15.72, white); k.prism(W, 15.68, 17.85, white, false);
  const curve = [[2.42, 18.4], [1.8, 18.76], [1.26, 19.22], [.82, 19.78], [.43, 20.42], [.1, 21.05]].filter((_, i, l) => !k.lod || i % 2 === 0 || i === l.length - 1);
  curve.slice(1).forEach((c, i) => k.loft(tidy(ring(curve[i][0])), curve[i][1], tidy(ring(c[0])), c[1], slate, SURF.SLATE));
  if (far) { k.loft(W, 17.85, tidy(ring(2.42)), 18.4, white); for (let i = 1; i < 8; i += 2) { const f = side(R, i); pane(k, f, f.L / 2 - .34, f.L / 2 + .34, 16.15, 17.5, glass, { d: .04 }); } return; }
  k.sweep(W, 15.9, [[0, -.09], [.09, -.09], [.09, .03], [0, .09]], white);
  k.sweep(W, 18.4, [[0, -.66], [.06, -.64], [.06, -.4], [.12, -.34], [.12, -.2], [.34, -.15], [.41, -.02], [.453, 0]], white);
  curve.slice(1).forEach((c, i) => ring(curve[i][0]).forEach((p, j) => hip(k, p, curve[i][1], ring(c[0])[j], c[1], .045, patina)));
  k.cyl(...C, .1, .06, 21, 21.2, patina, { seg: 8 }); k.dome(...C, .13, 21.27, .13, patina, { seg: 10, rings: 4 }); k.cyl(...C, .03, .13, 21.14, 21.27, patina, { seg: 10, cap: false });
  for (let i = 0; i < 8; i++) {
    const f = side(R, i), m = f.L / 2, N = [f.n[0], 0, f.n[1]];
    for (const [a, b] of [[0, .12], [f.L - .12, f.L]]) pane(k, f, a, b, 15.96, 17.74, '#efede6', { d: .03 });
    if (!k.lod) for (let j = 0; j < 7; j++) { const s = f.L * (j + .5) / 7; slab(k, f, s - .045, s + .045, .1, .27, 18.06, 18.2, white, { bottom: true }); }
    if (i % 2) {
      const y = 16.12, r = .36, spring = y + 1.08, arc = arcOf(.72, spring + r, r, k.lod ? 6 : 10).reverse();
      k.poly([[-r, y], [r, y], ...arc].map(([s, q]) => xyz(f, m + s, .02, q)), glass, 0, N); archBand(k, f, m, spring, r, r + .1, 0, .1, white, { seg: 12 });
      for (const e of [-1, 1]) slab(k, f, m + e * (r + .05) - .05, m + e * (r + .05) + .05, 0, .1, y, spring, white); slab(k, f, m - .52, m + .52, 0, .13, y - .1, y, white, { bottom: true });
      if (!k.lod) { for (const s of [-.14, .14]) pane(k, f, m + s - .015, m + s + .015, y, spring + .3, white, { d: .05 }); for (const h of [.36, .72, 1.08]) pane(k, f, m - r, m + r, y + h - .018, y + h + .018, white, { d: .055 }); }
    } else {
      const [x, z] = f.at(m, .05), [p, q] = f.at(m, .025), y = 16.95; archBand(k, f, m, y, .43, .54, 0, .11, white, { seg: 20, a1: Math.PI * 2 }); disc(k, p, y, q, .44, f.n, '#a9b9ab', { seg: 24 });
      if (k.lod) continue;
      for (let h = 0; h < 12; h++) { const a = h / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), at = (r, w) => xyz(f, m + c * r - s * w, .035, y + s * r + c * w); k.poly([at(.33, -.018), at(.4, -.018), at(.4, .018), at(.33, .018)], '#2c312e', 0, N); }
      for (const [a, l, w] of [[2.45, .24, .024], [.55, .34, .018]]) { const c = Math.cos(a), s = Math.sin(a), at = (r, o) => [x + f.u[0] * (c * r - s * o), y + s * r + c * o, z + f.u[1] * (c * r - s * o)]; k.poly([at(-.06, -w), at(l, -w), at(l, w), at(-.06, w)], '#22282a', 0, N); }
    }
  }
}
function yard(k) {
  if (k.lod === 2) return;
  for (const i of [1, 2, 3, 7]) { const g = face(i); for (const s of i === 2 ? [-1.3, 1.3] : [0]) { const p = g.P(6.35, s, 0); bench(k, p[0], p[2], g.n, { y: .05, w: 1.7, colour: '#4a3c30' }); } }
  const g = face(3); for (let j = 0; j < 7; j++) { const p = g.P(11 + (j % 2) * .12, -3 + j * .82, 0); shrub(k, p[0], p[2], .62, .85, j % 3 ? '#4f6d3a' : '#5d7a42', { seed: j, leaves: 12 }); }
  leafOut(k);
}
const build = k => { porch(k); walls(k); crown(k); cupola(k); yard(k); };
const loop = r => [...r, r[0]];
const posts = ring(9.72).map((a, i, P) => { const at = (j, t) => { const b = P[j % 8], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) / l * t, a[1] + (b[1] - a[1]) / l * t]; }, m = [C[0] + (a[0] - C[0]) * .965, C[1] + (a[1] - C[1]) * .965]; return loop([a, at(i + 1, 1), m, at(i + 7, 1)]); });
export const musterHouse = [{ name: 'Muster House', home: 'charlestown', outline: [ring(10)], walls: [loop(ring(5.65)), ...posts], open: true, height: 21.4, wide: true, ghost: true, error: [.12, .7, 3], build }];
