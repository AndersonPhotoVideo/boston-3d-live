import { SURF, beam, rng, tidy } from './kit.js';
import { plan, front, xyz, pane, slab } from './shop-parts.js';
import { archBand } from './theatres-parts.js';
import { shrub, leafOut, conifer, foliage } from './park-parts.js';
import { pierced, sashed, hip } from './muster-house.js';

const M = plan([71.1, 121.82], [.8523, -.523], [.523, .8523]), MID = 6.41, D = 15.38, FLOOR = 3.45, EAVE = 13.84, RIDGE = 17.6;
const brick = '#8b4132', deep = '#743628', white = '#e6e4dc', slate = '#777a80', plum = '#7d7478', copper = '#8fa47f', patina = '#abbda8', granite = '#bab4a6', tar = '#4b4d50', iron = '#26282a', glass = '#35424b', lead = '#a5a7a5';
const q = (s, v, y) => M.P(MID + s, v, y), at = (s, v) => M.at(MID + s, v), dir = (s, v, y = 0) => { const [x, z] = M.dir(s, v); return [x, y, z]; };
const BOW = [[-6.41, 0], [-6.32, .6], [-6.07, 1.25], [-5.72, 1.9], [-5.25, 2.45], [-4.7, 2.86], [-4.1, 3.1], [-2.4, 3.1], [-1.75, 2.93], [-1.2, 2.76]], CURVE = [...BOW, ...BOW.map(([s, v]) => [-s, v]).reverse()];
const facing = (a, b, s, v) => { const f = front(a, b), n = M.dir(s, v); return f.n[0] * n[0] + f.n[1] * n[1] > 0 ? f : front(b, a); };
const wallAt = (u0, v0, u1, v1, s, v) => facing(M.at(u0, v0), M.at(u1, v1), s, v);
const EAST = wallAt(12.82, 0, 12.82, -D, 1, 0), WEST = wallAt(0, -D, 0, 0, -1, 0), NORTH = wallAt(12.82, -D, 0, -D, 0, -1);
const quad = (k, a, b, y0, y1, c, n, finish = 0) => k.poly([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], c, finish, n);

function head(k, f, h) {
  if (k.lod === 2) return;
  const w = h.w / 2, y = h.y + h.h;
  slab(k, f, h.s - w - .12, h.s + w + .12, 0, .07, y, y + .24, white, { bottom: true }); if (!k.lod) slab(k, f, h.s - w - .22, h.s + w + .22, 0, .15, y + .24, y + .34, white, { bottom: true });
  if (k.lod) return;
  slab(k, f, h.s - w - .13, h.s + w + .13, 0, .15, h.y - .2, h.y, white, { bottom: true });
  for (const e of [-1, 1]) slab(k, f, h.s + e * (w + .06) - .06, h.s + e * (w + .06) + .06, 0, .05, h.y, y, white);
}
function opened(k, f, y1, holes, y0 = 0) {
  pierced(k, f, 0, f.L, y0, y1, holes, brick);
  for (const h of holes) { if (h.door) continue; sashed(k, f, h, { cols: h.w > .95 ? 3 : 2, frame: white, glass }); if (!h.plain) head(k, f, h); }
}
function body(k) {
  const pts = CURVE.map(p => at(...p));
  for (let i = 0; i < pts.length - 1; i++) {
    const f = facing(pts[i], pts[i + 1], (CURVE[i][0] + CURVE[i + 1][0]) / 2 * .5, 3), m = f.L / 2, big = i === 6 || i === 12, mid = i === 9;
    opened(k, f, EAVE, big ? [{ s: m, y: 9.45, w: 1.15, h: 2.65 }] : mid ? [{ s: m, y: 9.6, w: .75, h: 2.05 }] : []);
  }
  opened(k, EAST, EAVE, [1.35, 10.45].flatMap(s => [{ s, y: 9.45, w: 1.1, h: 2.65 }, { s, y: 4.7, w: 1.1, h: 2.75 }]).concat([{ s: 6, y: 9.45, w: 1.1, h: 2.65 }, { s: 8.2, y: 9.85, w: .95, h: 1.75, rise: .4, plain: true }, { s: 3.4, y: .9, w: .9, h: 1.7 }, { s: 6.2, y: .9, w: .9, h: 1.7 }, { s: 8.6, y: .05, w: 1, h: 2.4, door: true }]));
  const t = v => D + v;
  opened(k, WEST, EAVE, [{ s: t(-10.55), y: 9.45, w: 1.1, h: 2.65 }, { s: t(-1.35), y: 9.45, w: 1.1, h: 2.65 }, { s: t(-8.1), y: 7.75, w: 1.1, h: 2.65 }, { s: t(-10.5), y: 4.7, w: 1.1, h: 2.75 }, { s: t(-5.8), y: 4.7, w: 1.1, h: 2.75 }, { s: t(-1.35), y: 4.7, w: 1.1, h: 2.75 }, { s: t(-7.95), y: 4.6, w: .8, h: 1.95, door: true }, { s: t(-7.9), y: 1.1, w: .75, h: 1.25 }, { s: t(-4.2), y: .9, w: .9, h: 1.7 }, { s: t(-10.5), y: .05, w: 2.3, h: 2.95, rise: .55, door: true }]);
  opened(k, NORTH, EAVE, [...[-3.6, 0, 3.6].map(s => ({ s: MID + s, y: 9.45, w: 1.12, h: 2.65 })), { s: MID, y: FLOOR + .05, w: 2.5, h: 4.05, rise: 1.24, door: true, depth: .3, sill: granite }]);
  const far = k.lod === 2;
  if (!far) for (const s of [t(-13.8), t(-9.15)]) { archBand(k, WEST, s, 5.5, .24, .36, 0, .06, white, { seg: 14, a1: Math.PI * 2 }); archBand(k, WEST, s, 5.5, .001, .25, 0, .02, glass, { seg: 12, a1: Math.PI * 2 }); }
  const e = EAST, z = far ? .05 : -.14; pane(k, e, 8.1, 9.1, .05, 2.45, white, { d: z }); pane(k, e, 8.2, 9, .1, 2.35, '#3b4540', { d: z + .02 });
  const w = WEST, s = t(-7.95); pane(k, w, s - .4, s + .4, 4.6, 6.55, white, { d: z }); if (!far) { pane(k, w, s - .2, s + .2, 5.4, 6.35, glass, { d: z + .02 }); slab(k, w, s - .55, s + .55, 0, .12, 6.55, 6.8, white, { bottom: true }); }
  hall(k, w, t(-10.5)); porchDoor(k);
}
function hall(k, f, s) {
  const far = k.lod === 2, z = far ? .05 : -.14; pane(k, f, s - 1.15, s + 1.15, .05, far ? 2.6 : 3, white, { d: z });
  if (far) return;
  for (const e of [-1, 1]) { pane(k, f, s + e * .89 - .16, s + e * .89 + .16, .95, 2.25, glass, { d: z + .03 }); if (!k.lod) for (const y of [1.38, 1.81]) pane(k, f, s + e * .89 - .16, s + e * .89 + .16, y - .015, y + .015, white, { d: z + .045 }); slab(k, f, s + e * .62 - .06, s + e * .62 + .06, z, z + .1, .05, 2.4, white); }
  slab(k, f, s - 1.1, s + 1.1, z, z + .12, 2.38, 2.5, white);
  if (k.lod) return;
  slab(k, f, s - .015, s + .015, z, z + .04, .05, 2.36, '#b8b6ae'); for (const e of [-1, 1]) for (const [a, b] of [[.3, 1], [1.2, 2.1]]) slab(k, f, s + e * .28 - .19, s + e * .28 + .19, z, z + .035, a, b, '#efede6');
}
function porchDoor(k) {
  const f = NORTH, s = MID, y = FLOOR + .05, far = k.lod === 2, z = far ? .05 : -.27;
  pane(k, f, s - 1.25, s + 1.25, y, far ? y + 3.4 : y + 4.05, white, { d: z }); pane(k, f, s - .5, s + .5, y, y + 2.5, '#2b2d2c', { d: z + .03 });
  if (far) return;
  for (const e of [-1, 1]) pane(k, f, s + e * .88 - .15, s + e * .88 + .15, y + .7, y + 2.4, glass, { d: z + .03 });
  k.poly([[-1.08, y + 2.98], [1.08, y + 2.98], ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i + 1) / 10; return [Math.cos(a) * 1.05, y + 2.98 + Math.sin(a) * .88]; })].map(([a, b]) => xyz(f, s + a, z + .03, b)), glass, 0, [f.n[0], 0, f.n[1]]);
  if (!k.lod) for (let i = 1; i < 7; i++) { const a = Math.PI * i / 7, c = Math.cos(a), g = Math.sin(a); beam(k, xyz(f, s + c * .22, z + .06, y + 2.98 + g * .18), xyz(f, s + c * 1.05, z + .06, y + 2.98 + g * .88), .035, white); }
  for (const e of [-1.14, -.62, .62, 1.14]) k.cyl(...f.at(s + e, -.06), .095, .08, y, y + 2.66, white, { seg: 10, cap: false });
  slab(k, f, s - 1.24, s + 1.24, -.2, .06, y + 2.64, y + 2.94, white, { bottom: true });
  archBand(k, f, s, y + 2.81, 1.25, 1.42, 0, .07, deep, { seg: 14, finish: SURF.BRICK });
  for (const e of [-1, 1]) bay(k, s + e * 3.5);
  stairs(k);
}
function bay(k, s) {
  const f = NORTH, P = (o) => [f.at(s - 1.4 - o, 0), f.at(s - .72 - o * .55, .95 + o), f.at(s + .72 + o * .55, .95 + o), f.at(s + 1.4 + o, 0)], a = P(0), b = P(.2), lit = [[.34, .5], [.5, .5], [.34, .5]];
  for (let i = 0; i < 3; i++) {
    const g = front(a[i], a[i + 1]), n = [g.n[0], 0, g.n[1]], h = { s: g.L / 2, y: 4.55, w: i === 1 ? 1.05 : .72, h: 2.65, depth: .1 };
    quad(k, a[i], a[i + 1], 0, 3.75, brick, n, SURF.BRICK); pierced(k, g, 0, g.L, 3.75, 7.75, [h], white, { finish: 0 }); sashed(k, g, h, { cols: i === 1 ? 3 : 2, frame: white, glass });
    slab(k, g, 0, g.L, 0, .1, 3.75, 3.95, white, { bottom: true });
    if (!k.lod) { slab(k, g, .1, g.L - .1, 0, .03, 4.06, 4.38, '#f0eee7'); }
    quad(k, b[i], b[i + 1], 7.6, 7.84, white, n);
    k.poly([[...a[i]], [...a[i + 1]], [...b[i + 1]], [...b[i]]].map(p => [p[0], 7.6, p[1]]), white, 0, [0, -1, 0]);
  }
  const top = [f.at(s - .55, 0), f.at(s - .3, .12), f.at(s + .3, .12), f.at(s + .55, 0)], base = b;
  for (let i = 0; i < 3; i++) { const g = front(base[i], base[i + 1]); k.poly([[base[i][0], 7.84, base[i][1]], [base[i + 1][0], 7.84, base[i + 1][1]], [top[i + 1][0], 8.75, top[i + 1][1]], [top[i][0], 8.75, top[i][1]]], copper, SURF.COPPER, [g.n[0], 1, g.n[1]]); }
  for (const i of [1, 2]) hip(k, base[i], 7.85, top[i], 8.76, .05, patina);
}
function stairs(k) {
  const f = NORTH, s = MID, top = FLOOR + .02, g = granite, n = 7, r = .19, run = .28, low = top - n * r;
  slab(k, f, s - 1.45, s + 1.45, 0, 1, 0, top, g);
  for (let i = 1; i < n; i++) slab(k, f, s - 1.45, s + 1.45, 1 + (i - 1) * run, 1 + i * run, 0, top - i * r, g);
  const d0 = 1 + (n - 1) * run, d1 = d0 + 1.02; slab(k, f, s - 1.45, s + 1.45, d0, d1, 0, low, g);
  const m = Math.round(low / .19), rise = low / m;
  for (let i = 1; i < m; i++) slab(k, f, s - 1.45 - i * run, s - 1.45 - (i - 1) * run, d0, d1, 0, low - i * rise, g);
  if (k.lod) return;
  for (const e of [-1.38, 1.38]) rail(k, [xyz(f, s + e, .05, top), xyz(f, s + e, 1, top), xyz(f, s + e, d0, low)], .2);
  rail(k, [xyz(f, s + 1.38, d0, low), xyz(f, s + 1.38, d1 - .06, low), xyz(f, s - 1.45, d1 - .06, low), xyz(f, s - 1.45 - (m - 1) * run, d1 - .06, rise)], .2);
}
function rail(k, pts, gap = .16, h = .95) {
  if (k.lod === 2) return;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / (k.lod ? 1.2 : gap))), up = (p, y) => [p[0], p[1] + y, p[2]];
    beam(k, up(a, h), up(b, h), .055, iron); beam(k, up(a, .1), up(b, .1), .035, iron);
    for (let j = 0; j <= n; j++) { const t = j / n, p = a.map((v, c) => v + (b[c] - v) * t), post = j === 0 || j === n, w = post ? .05 : .022; beam(k, up(p, post ? 0 : .1), up(p, h), w, iron); }
  }
}

const TURN = 2.15, SWEEP = 1.5 * Math.PI / 2, RUN = TURN + SWEEP + 6;
const track = (e, t, o = 0) => {
  let s, v, n;
  if (t < TURN) [s, v, n] = [4.65 + t, 7.5 + o, [0, 1]];
  else if (t < TURN + SWEEP) { const a = Math.PI / 2 - (t - TURN) / 1.5; n = [Math.cos(a), Math.sin(a)]; [s, v] = [6.8 + n[0] * (1.5 + o), 6 + n[1] * (1.5 + o)]; }
  else [s, v, n] = [8.3 + o, 6 - (t - TURN - SWEEP), [1, 0]];
  return { s: s * e, v, n: [n[0] * e, n[1]] };
};
function band(k, e, y0, y1, o, c, { finish = 0, t0 = 0, inner = false } = {}) {
  const n = k.lod === 2 ? 3 : k.lod ? 5 : 9, T = [t0, ...Array.from({ length: n + 1 }, (_, i) => TURN + SWEEP * i / n), RUN];
  for (let i = 0; i < T.length - 1; i++) { const a = track(e, T[i], o), b = track(e, T[i + 1], o), m = [a.n[0] + b.n[0], a.n[1] + b.n[1]].map(v => inner ? -v : v); k.poly([q(a.s, a.v, y0), q(b.s, b.v, y0), q(b.s, b.v, y1), q(a.s, a.v, y1)], c, finish, dir(...m)); }
}
const cheek = (k, e, y0, y1, o, c, finish = 0) => { const p = v => [q(4.65 * e, v, y0), q(4.65 * e, 6.3, y0), q(4.65 * e, 6.3, y1), q(4.65 * e, v, y1)]; k.poly(p(7.5 + o), c, finish, dir(-e, 0)); if (!k.lod) k.poly(p(7.5).map(t => [t[0] + dir(e, 0)[0] * .02, t[1], t[2] + dir(e, 0)[2] * .02]), c, finish, dir(e, 0));
  const back = (a, b, lo, v, g) => k.poly([q(a * e, v, lo), q(b * e, v, lo), q(b * e, v, y1), q(a * e, v, y1)], c, finish, dir(0, g));
  if (y0 || k.lod === 2) return back(6.41, 8.3 + o, y0, 0, -1);
  back(7.96, 8.3, 0, 0, -1); back(6.41, 7.96, 2.6, 0, -1); back(6.41, 7.96, 2.6, .3, 1); k.poly([q(6.41 * e, 0, 2.6), q(7.96 * e, 0, 2.6), q(7.96 * e, .3, 2.6), q(6.41 * e, .3, 2.6)], c, finish, [0, -1, 0]);
};
const deck = (k, e, o, y, c, down = false) => { const n = k.lod === 2 ? 3 : 8, P = [[4.65 * e, 2], [4.65 * e, 7.5 + o], ...Array.from({ length: n + 1 }, (_, i) => { const p = track(e, TURN + SWEEP * i / n, o); return [p.s, p.v]; }), [(8.3 + o) * e, 0], [6.41 * e, 0], [6.07 * e, 1.25]]; k.cap(P.map(p => at(...p)), y, c, 0, down); };
const ARCHES = [[.62, 1.98], [2.6, 3.95], [4.55, 5.95], [6.42, 7.82], [8.3, 9.7]];
function arcade(k, e) {
  const top = 3.2, wall = (a, b, ya, yb) => {
    const p = track(e, a), r = track(e, b), n = dir(p.n[0] + r.n[0], p.n[1] + r.n[1]); k.poly([q(p.s, p.v, ya), q(r.s, r.v, yb), q(r.s, r.v, top), q(p.s, p.v, top)], brick, SURF.BRICK, n);
    if (k.lod) return; const i = track(e, a, -.34), j = track(e, b, -.34); k.poly([q(i.s, i.v, ya), q(j.s, j.v, yb), q(j.s, j.v, top), q(i.s, i.v, top)], deep, SURF.BRICK, n.map(v => -v));
  };
  cheek(k, e, 0, top, 0, brick, SURF.BRICK);
  if (k.lod === 2) { band(k, e, 0, top, 0, brick, { finish: SURF.BRICK }); for (const [a, b] of ARCHES) { const p = track(e, a, .04), r = track(e, b, .04); k.poly([q(p.s, p.v, 0), q(r.s, r.v, 0), q(r.s, r.v, 2.35), q(p.s, p.v, 2.35)], '#2a2422', 0, dir(p.n[0] + r.n[0], p.n[1] + r.n[1])); } return; }
  const edge = [0, ...ARCHES.flat(), RUN];
  for (let i = 0; i < edge.length; i += 2) { const n = edge[i + 1] > TURN && edge[i] < TURN + SWEEP ? 2 : 1; for (let j = 0; j < n; j++) wall(edge[i] + (edge[i + 1] - edge[i]) * j / n, edge[i] + (edge[i + 1] - edge[i]) * (j + 1) / n, 0, 0); }
  for (const [a, b] of ARCHES) {
    const n = k.lod ? 5 : 10, m = (a + b) / 2, h = (b - a) / 2, y = t => 1.95 + .62 * Math.sqrt(Math.max(0, 1 - ((t - m) / h) ** 2)), T = Array.from({ length: n + 1 }, (_, i) => m - h * Math.cos(Math.PI * i / n));
    for (let i = 0; i < n; i++) {
      wall(T[i], T[i + 1], y(T[i]), y(T[i + 1]));
      const p = track(e, T[i]), r = track(e, T[i + 1]), u = track(e, T[i], -.34), w = track(e, T[i + 1], -.34), x = (T[i] + T[i + 1]) / 2 - m, tan = [r.s - p.s, r.v - p.v], l = Math.hypot(...tan);
      k.poly([q(p.s, p.v, y(T[i])), q(r.s, r.v, y(T[i + 1])), q(w.s, w.v, y(T[i + 1])), q(u.s, u.v, y(T[i]))], deep, SURF.BRICK, dir(-tan[0] / l * x, -tan[1] / l * x, -1));
    }
    for (const [t, g] of [[a, 1], [b, -1]]) { const p = track(e, t), u = track(e, t, -.34), z = track(e, t + g * .05), n2 = dir(z.s - p.s, z.v - p.v); k.poly([q(p.s, p.v, 0), q(u.s, u.v, 0), q(u.s, u.v, 1.95), q(p.s, p.v, 1.95)], brick, SURF.BRICK, n2); }
  }
  deck(k, e, -.2, 3.12, '#8b8880', true);
}
function flank(k, e) {
  arcade(k, e);
  band(k, e, 3.2, 3.6, .14, white); band(k, e, 6.95, 7.55, .1, white); band(k, e, 7.55, 7.68, .2, patina);
  cheek(k, e, 3.2, 3.6, .14, white); cheek(k, e, 6.95, 7.55, .1, white); cheek(k, e, 7.55, 7.68, .2, patina);
  deck(k, e, .2, 7.68, tar); deck(k, e, .14, 3.6, '#8e908e');
  if (k.lod === 2) { band(k, e, 3.6, 6.95, -.5, '#5a6163'); return; }
  deck(k, e, .14, 3.2, white, true); deck(k, e, .1, 6.95, '#dcdad1', true); deck(k, e, .2, 7.55, white, true);
  band(k, e, 6.95, 7.6, -.12, white, { inner: true });
  const posts = [.12, 1.9, 3.35, 5, 6.7, 8.4, RUN - .1];
  for (const t of posts) { const p = track(e, t, -.08), [x, z] = at(p.s, p.v); k.cyl(x, z, .085, .07, 3.6, 6.95, white, { seg: 10, cap: false }); if (k.lod) continue; k.box(x, z, .24, .24, 3.6, 3.72, white, { rot: M.rot }); k.box(x, z, .24, .24, 6.85, 6.95, white, { rot: M.rot, bottom: true }); }
  const T = [.12, 1.9, 2.6, 3.35, 4.2, 5, 6.7, 8.4, RUN - .1];
  rail(k, T.map(t => { const p = track(e, t, -.06); return q(p.s, p.v, 3.6); }), .15, .92);
}
function sunroom(k) {
  const far = k.lod === 2, f = facing(at(-4.65, 6.3), at(4.65, 6.3), 0, 1), m = f.L / 2, holes = [-3.05, 0, 3.05].map(s => ({ s: m + s, y: 3.95, w: 2.02, h: 3.2, rise: 1.01, depth: .12 }));
  pierced(k, f, 0, f.L, 0, 8.5, [...holes, { s: m, y: .85, w: 1.15, h: 1.45, depth: .12 }], white, { finish: 0 });
  sashed(k, f, { s: m, y: .85, w: 1.15, h: 1.45, depth: .12 }, { cols: 4, rows: 4, frame: white, glass });
  for (const h of holes) fan(k, f, h);
  for (const e of [-1, 1]) {
    const g = facing(at(4.65 * e, 2.5), at(4.65 * e, 6.3), e, 0); quad(k, g.a, g.b, 0, 3.2, brick, dir(e, 0), SURF.BRICK);
    quad(k, g.a, g.b, 3.2, 8.5, white, dir(e, 0)); if (!far) { const s = g.L / 2; pane(k, g, s - .55, s + .55, 3.6, 6.3, '#d7d5cc', { d: .04 }); pane(k, g, s - .42, s + .42, 4.3, 6.15, glass, { d: .06 }); }
  }
  const P = [at(-4.65, 2.5), at(-4.65, 6.3), at(4.65, 6.3), at(4.65, 2.5)];
  k.cap(tidy(P), 8.5, tar);
  const line = [P[0], P[1], P[2], P[3]], o = (d) => [at(-4.65 - d, 2.5), at(-4.65 - d, 6.3 + d), at(4.65 + d, 6.3 + d), at(4.65 + d, 2.5)];
  for (const [a, b, d, c] of [[7.72, 7.98, .1, white], [7.98, 8.62, .26, white], [8.62, 8.8, .36, patina]]) { const A = o(d); if (far && d < .3) continue; for (let i = 0; i < 3; i++) { const n = [[-1, 0], [0, 1], [1, 0]][i]; quad(k, A[i], A[i + 1], a, b, c, dir(...n)); } if (!far) for (let i = 0; i < 3; i++) k.poly([[P[i], a], [P[i + 1], a], [A[i + 1], a], [A[i], a]].map(([p, y]) => [p[0], y, p[1]]), white, 0, [0, -1, 0]); }
  const I = o(-.08), A = o(.36); for (let i = 0; i < 3; i++) { const n = [[1, 0], [0, -1], [-1, 0]][i]; k.poly([[A[i][0], 8.8, A[i][1]], [A[i + 1][0], 8.8, A[i + 1][1]], [I[i + 1][0], 8.8, I[i + 1][1]], [I[i][0], 8.8, I[i][1]]], patina, 0, [0, 1, 0]); quad(k, I[i], I[i + 1], 8.5, 8.8, patina, dir(...n)); }
  if (far) return;
  for (const s of [.12, m - 1.52, m + 1.52, f.L - .12]) slab(k, f, s - .12, s + .12, 0, .05, 3.6, 7.72, '#efede6');
  slab(k, f, 0, f.L, 0, .1, 3.45, 3.62, white, { bottom: true });
  for (const s of [m - 1.52, m + 1.52]) { slab(k, f, s - .05, s + .05, .05, .24, 5.05, 5.1, iron); slab(k, f, s - .11, s + .11, .14, .36, 4.62, 5.02, '#4a4a40', { bottom: true }); slab(k, f, s - .14, s + .14, .11, .39, 5.02, 5.08, iron); }
  for (const h of holes) { slab(k, f, h.s - .75, h.s + .75, .02, .26, 3.68, 3.9, '#5d4a3a', { bottom: true }); const r = rng(Math.round(h.s * 7)); if (!k.lod) for (let i = 0; i < 9; i++) k.dome(...f.at(h.s - .64 + i * .16, .14), .1, 3.88, .12 + r() * .1, i % 4 === 1 ? '#c9a04a' : i % 4 === 3 ? '#b4574f' : '#56713f', { seg: 6, rings: 3, finish: SURF.SHRUB }); }
  steps(k);
}
function fan(k, f, h) {
  const r = h.w / 2, y = h.y + h.h - r, d = -.108, lip = (a, b, w, c = white) => archBand(k, f, h.s, y, a, b, d, d + w, c, { seg: 14 }), post = (s, w, a, b, o) => slab(k, f, s - w / 2, s + w / 2, d, d + o, a, b, white);
  if (k.lod === 2) { pane(k, f, h.s - r, h.s + r, h.y, y + r * .75, glass, { d: .05 }); return; }
  pane(k, f, h.s - r, h.s + r, h.y, h.y + h.h, glass, { d });
  lip(r - .07, r, .06); lip(r - .36, r - .25, .08);
  for (const e of [-1, 1]) { post(h.s + e * (r - .035), .07, h.y, y, .06); post(h.s + e * (r - .305), .11, h.y, y, .08); }
  slab(k, f, h.s - r, h.s + r, d, d + .08, h.y, h.y + .1, white); slab(k, f, h.s - r + .3, h.s + r - .3, d, d + .07, y - .04, y + .04, white);
  if (k.lod) return;
  const i = r - .36, n = 7;
  for (const s of [-i / 2, 0, i / 2]) post(h.s + s, .028, h.y, y + Math.sqrt(i * i - s * s), .04);
  for (let j = 1; j < 5; j++) { const t = h.y + (y - h.y) * j / 5; for (const [a, b] of [[-r, -i], [-i, i], [i, r]]) pane(k, f, h.s + a, h.s + b, t - .014, t + .014, white, { d: d + .035 }); }
  pane(k, f, h.s - i * .85, h.s + i * .85, y + i * .5 - .014, y + i * .5 + .014, white, { d: d + .035 });
  for (let j = 1; j < 10; j++) { const a = Math.PI * j / 10, c = Math.cos(a), g = Math.sin(a); beam(k, xyz(f, h.s + c * (r - .26), d + .03, y + g * (r - .26)), xyz(f, h.s + c * (r - .05), d + .03, y + g * (r - .05)), .032, white); }
}
function steps(k) {
  const n = k.lod ? 8 : 16, r = 3.6 / n, run = 3.2 / n, V = [6.3, 7.5];
  for (const e of [-1, 1]) {
    const X = i => (4.65 - i * run) * e;
    for (let i = 1; i < n; i++) M.box(k, ...[MID + X(i - 1), MID + X(i)].sort((a, b) => a - b), ...V, 3.6 - i * r - Math.max(.22, r + .02), 3.6 - i * r, granite, { bottom: true });
    const under = i => 3.6 - i * r - .2, a = X(0), b = X(n - 2); k.poly([q(a, 7.46, 0), q(b, 7.46, 0), q(b, 7.46, Math.max(.02, under(n - 1.5))), q(a, 7.46, under(.4))], brick, SURF.BRICK, dir(0, 1));
    rail(k, [q(4.72 * e, 7.4, 3.6), q(X(.8), 7.4, 3.45), q(X(n - 1.3), 7.4, .3), q(X(n + .6), 7.4, .14)], .2);
    if (!k.lod) k.box(...at(X(n + .6), 7.4), .12, .12, .1, 1.15, iron, { rot: M.rot });
  }
  M.box(k, MID - 1.65, MID + 1.65, 6.3, 9.1, 0, .13, granite); M.box(k, MID - 1.35, MID + 1.35, 9.1, 9.45, 0, .07, granite);
  for (const e of [-1, 1]) M.box(k, MID + e * 1.55 - .16, MID + e * 1.55 + .16, 9.12, 10.9, 0, .36, granite);
}
function roof(k) {
  const far = k.lod === 2, slope = (RIDGE - EAVE) / 6.41, y = s => RIDGE - Math.abs(s) * slope, v0 = .22, v1 = -D - .16, S = 6.72;
  for (const e of [-1, 1]) {
    const n = dir(e * slope, 0, 1), c = e < 0 ? plum : slate;
    k.poly([q(0, v0, RIDGE), q(0, v1, RIDGE), q(S * e, v1, y(S)), q(S * e, v0, y(S))], c, SURF.SLATE, n);
    if (far) continue;
    k.poly([q(0, v0, RIDGE - .12), q(0, v1, RIDGE - .12), q(S * e, v1, y(S) - .12), q(S * e, v0, y(S) - .12)], '#6c675f', 0, n.map(v => -v));
    for (const [v, g] of [[v0, 1], [v1, -1]]) k.poly([q(0, v, RIDGE), q(S * e, v, y(S)), q(S * e, v, y(S) - (g > 0 ? .3 : .2)), q(0, v, RIDGE - (g > 0 ? .3 : .2))], g > 0 ? white : '#8e9a94', 0, dir(0, g));
    k.poly([q(S * e, v0, y(S)), q(S * e, v1, y(S)), q((S - .75) * e, v1, y(S - .75) + .03), q((S - .75) * e, v0, y(S - .75) + .03)].map(p => [p[0], p[1] + .02, p[2]]), patina, 0, n);
    const w = e > 0 ? EAST : WEST; slab(k, w, 0, w.L, 0, .3, EAVE - .32, EAVE - .19, white, { bottom: true }); slab(k, w, 0, w.L, 0, .12, EAVE - .62, EAVE - .32, deep, { finish: SURF.BRICK, bottom: true }); slab(k, w, -.1, w.L + .1, .28, .42, EAVE - .22, EAVE - .06, patina, { bottom: true });
  }
  k.poly([q(-6.41, -D, EAVE), q(6.41, -D, EAVE), q(0, -D, RIDGE)], brick, SURF.BRICK, dir(0, -1)); k.poly([q(-6.41, 0, EAVE), q(6.41, 0, EAVE), q(0, 0, RIDGE)], white, SURF.CLAPBOARD, dir(0, 1));
  M.box(k, MID - .09, MID + .09, v1, v0, RIDGE - .05, RIDGE + .07, far ? slate : lead);
  const W = facing(at(-6.41, 0), at(6.41, 0), 0, 1), m = W.L / 2;
  for (const s of [-.48, .48]) { pane(k, W, m + s - .4, m + s + .4, 14.35, 15.75, '#f0eee7', { d: .04 }); if (!far) { const h = { s: m + s, y: 14.42, w: .66, h: 1.28, depth: -.06 }; sashed(k, W, h, { cols: 2, rows: 4, frame: white, glass }); } }
  if (!far) for (const e of [-1, 1]) { const P = [[.1, 15.95], [.85, 15.95], ...Array.from({ length: 5 }, (_, i) => { const a = Math.PI / 2 * (i + 1) / 5; return [.1 + Math.cos(a) * .75, 15.95 + Math.sin(a) * .5]; })]; k.poly(P.map(([s, y]) => xyz(W, m + s * e, .05, y)), glass, 0, [W.n[0], 0, W.n[1]]); }
  const N = NORTH, c = { s: MID, y: 14.75, w: 1.75, h: 1.25, depth: -.05 }; pane(k, N, MID - 1.02, MID + 1.02, 14.55, 16.2, white, { d: .035 });
  if (far) pane(k, N, MID - .85, MID + .85, 14.75, 16, glass, { d: .06 }); else { for (const e of [-.45, .45]) sashed(k, N, { ...c, s: MID + e, w: .78 }, { cols: 2, rows: 2, frame: white, glass }); slab(k, N, MID - 1.1, MID + 1.1, 0, .12, 14.46, 14.6, white, { bottom: true }); slab(k, N, MID - 1.1, MID + 1.1, 0, .1, 16.15, 16.32, white, { bottom: true }); }
  if (!far) { slab(k, N, 0, N.L, 0, .1, EAVE - .15, EAVE + .1, deep, { finish: SURF.BRICK, bottom: true }); slab(k, N, 0, N.L, 0, .05, EAVE - .5, EAVE - .38, deep, { finish: SURF.BRICK, bottom: true }); }
  lantern(k); crest(k);
  for (const v of [-1.45, -5.8, -10.38]) for (const e of [-1, 1]) dormer(k, e, v - (e > 0 && v === -5.8 ? .5 : 0));
  if (!far) shed(k);
  for (const [u, v, w, d] of [[.78, -3.57, .72, 1.24], [.72, -12.25, .72, 1.32], [12, -3.68, .76, 1.54], [11.78, -12.36, .84, 1.54]]) {
    const B = (a, y0, y1, c, f = SURF.BRICK) => M.box(k, u - w / 2 - a, u + w / 2 + a, v - d / 2 - a, v + d / 2 + a, y0, y1, c, { finish: f }); B(0, 13.9, 18.15, brick);
    if (far) continue; if (!k.lod) B(.06, 17.5, 17.62, deep); B(.07, 18, 18.25, deep); B(.1, 18.25, 18.36, patina, 0); B(-.12, 18.36, 18.52, copper, 0);
  }
}
function lantern(k) {
  M.box(k, MID - 1.5, MID + 1.5, -10.1, -7, 16.6, 18.05, '#a9c3cd'); M.box(k, MID - 1.66, MID + 1.66, -10.26, -6.84, 18.05, 18.2, patina, { bottom: true });
  if (k.lod) return;
  for (const [a, b, c, d] of [[-1.5, -7, 1.5, -7], [-1.5, -10.1, 1.5, -10.1], [-1.5, -10.1, -1.5, -7], [1.5, -10.1, 1.5, -7]]) { const f = facing(at(a, b), at(c, d), a === c ? a : 0, a === c ? 0 : b === -7 ? 1 : -1); slab(k, f, 0, f.L, 0, .05, 17.9, 18.05, white); }
  M.box(k, MID + .2, MID + 1.3, -9.9, -9, 18.2, 18.42, '#8f9793'); for (const [s, v] of [[-.6, -7.6], [-.1, -7.9], [.2, -7.5]]) k.cyl(...at(s, v), .09, .09, 18.2, 18.5, '#454846', { seg: 8 });
}
function dormer(k, e, v) {
  const far = k.lod === 2, slope = (RIDGE - EAVE) / 6.41, back = y => (RIDGE - y) / slope, w = .86, X = 5.95, y0 = RIDGE - X * slope - .04, eave = 15.72, peak = 16.42, f = facing(at(X * e, v - w), at(X * e, v + w), e, 0), n = dir(e, 0), o = .2, lip = (peak - eave) / w * o;
  k.poly([q(X * e, v - w, y0), q(X * e, v + w, y0), q(X * e, v + w, eave), q(X * e, v, peak), q(X * e, v - w, eave)], white, 0, n);
  for (const g of [-1, 1]) {
    const up = dir(0, g * (peak - eave), w), T = dir(0, g);
    k.poly([q(X * e, v + w * g, y0), q(X * e, v + w * g, eave), q(back(eave) * e, v + w * g, eave)], slate, SURF.SLATE, T);
    const A = X + .2, O = v + (w + o) * g; k.poly([q(A * e, O, eave - lip), q(back(eave - lip) * e, O, eave - lip), q(back(peak) * e, v, peak), q(A * e, v, peak)], e < 0 ? plum : slate, SURF.SLATE, up);
    if (far) continue;
    k.poly([q(A * e, O, eave - lip - .1), q(back(eave - lip) * e, O, eave - lip - .1), q(back(peak) * e, v, peak - .1), q(A * e, v, peak - .1)], white, 0, up.map(c => -c));
    k.poly([q(A * e, O, eave - lip - .18), q(A * e, v, peak - .18), q(A * e, v, peak), q(A * e, O, eave - lip)], white, 0, n);
    if (!k.lod) k.poly([q(A * e, O, eave - lip - .1), q(back(eave - lip) * e, O, eave - lip - .1), q(back(eave - lip) * e, O, eave - lip), q(A * e, O, eave - lip)], patina, 0, T);
  }
  const m = f.L / 2; if (far) { pane(k, f, m - .42, m + .42, y0 + .2, 15.6, glass, { d: .04 }); return; }
  M.box(k, ...[MID + .05 * e + back(peak) * e, MID + (X + .2) * e].sort((a, b) => a - b), v - .05, v + .05, peak - .04, peak + .06, lead);
  sashed(k, f, { s: m, y: y0 + .22, w: .84, h: 1.3, rise: .16, depth: -.05 }, { cols: 3, rows: 4, frame: white, glass }); slab(k, f, m - .58, m + .58, 0, .12, y0 + .1, y0 + .22, white, { bottom: true });
}
function shed(k) {
  const v = [-9.05, -7.75], y0 = 14.95, f = facing(at(4.55, v[0]), at(4.55, v[1]), 1, 0); M.box(k, MID + 2.65, MID + 4.55, ...v, y0, 16, white); M.box(k, MID + 2.55, MID + 4.75, v[0] - .15, v[1] + .15, 16, 16.12, patina, { bottom: true });
  sashed(k, f, { s: f.L / 2, y: y0 + .2, w: 1, h: .75, depth: -.05 }, { cols: 4, rows: 2, frame: white, glass });
}
function crest(k) {
  const far = k.lod === 2, grow = o => { const r = CURVE.map(p => at(...p)), n = r.length; return r.map((p, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(n - 1, i + 1)], f = facing(a, b, CURVE[i][0] * .5, 3); return [p[0] + f.n[0] * o, p[1] + f.n[1] * o]; }); };
  const line = facing(at(-1, 0), at(1, 0), 0, 1).a[0] === at(-1, 0)[0] ? grow : o => grow(o).reverse(), strip = (o, y0, y1, c, back = false) => { const r = grow(o); for (let i = 0; i < r.length - 1; i++) { const f = facing(r[i], r[i + 1], (CURVE[i][0] + CURVE[i + 1][0]) * .25, 3); quad(k, r[i], r[i + 1], y0, y1, c, [f.n[0], 0, f.n[1]].map(v => back ? -v : v)); } };
  k.cap(grow(.3), EAVE + .02, lead);
  if (far) { strip(.3, EAVE - .4, EAVE + .02, white); strip(.05, EAVE, EAVE + .85, white); return; }
  k.sweep(line(0), EAVE, [[0, -.24], [.14, -.22], [.2, -.14], [.3, -.1], [.34, .02], [.3, .03]], '#dedcd3', { closed: false }); k.sweep(line(0), EAVE, [[0, -.56], [.05, -.56], [.05, -.42], [.12, -.38], [.12, -.23]], '#6b4a40', { closed: false });
  const ring = (o0, o1, y0, y1) => { const a = grow(o0), b = grow(o1); strip(o1, y0, y1, white); strip(o0, y0, y1, white, true); for (let i = 0; i < a.length - 1; i++) for (const [y, g] of [[y1, 1], [y0, -1]]) k.poly([[a[i][0], y, a[i][1]], [a[i + 1][0], y, a[i + 1][1]], [b[i + 1][0], y, b[i + 1][1]], [b[i][0], y, b[i][1]]], white, 0, [0, g, 0]); };
  ring(-.02, .2, EAVE + .02, EAVE + .16); ring(-.03, .21, EAVE + .74, EAVE + .88);
  const r = grow(.09), step = k.lod ? .8 : .27; let left = step / 2;
  for (let i = 0; i < r.length - 1; i++) { const l = Math.hypot(r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]), a = Math.atan2(r[i + 1][1] - r[i][1], r[i + 1][0] - r[i][0]); let t = left; for (; t < l; t += step) { const x = r[i][0] + (r[i + 1][0] - r[i][0]) * t / l, z = r[i][1] + (r[i + 1][1] - r[i][1]) * t / l; if (k.lod) beam(k, [x, EAVE + .16, z], [x, EAVE + .74, z], .13, white); else { k.cyl(x, z, .05, .075, EAVE + .16, EAVE + .36, white, { seg: 6, cap: false }); k.cyl(x, z, .075, .04, EAVE + .36, EAVE + .74, white, { seg: 6, cap: false }); } } left = t - l; }
  for (const e of [-1, 1]) for (const [s, v] of [[6.32, .15], [3.25, 3.2]]) k.box(...at(s * e, v), .3, .3, EAVE + .02, EAVE + 1, white, { rot: M.rot });
  const v = .42; M.box(k, MID - .08, MID + .08, v - .08, v + .08, EAVE + .02, 18.35, white); k.pyramid([at(-.08, v - .08), at(.08, v - .08), at(.08, v + .08), at(-.08, v + .08)], 18.35, 18.75, white);
  for (const e of [-1, 1]) { beam(k, q(0, v, 17.55), q(6.5 * e, v, 13.95), .16, white); beam(k, q(0, v, 16.1), q(1.55 * e, v, 16.7), .1, white); }
}
function veranda(k) {
  const far = k.lod === 2;
  for (const [e, v0, v1, posts] of [[1, -10.14, 0, [-8.75, -7.35, -4.6, -1.9]], [-1, -D + .1, 0, [-15.05, -12.6, -8.6, -5.2, -1.9]]]) {
    const X = 6.41, O = 8.1, hi = 4.42, lo = 3.72, n = dir(e * (hi - lo), 0, O - X);
    k.poly([q(X * e, v0, hi), q(X * e, v1, hi), q(O * e, v1, lo), q(O * e, v0, lo)], copper, SURF.COPPER, n);
    if (far) continue;
    k.poly([q(X * e, v0, hi - .1), q(X * e, v1, hi - .1), q(O * e, v1, lo - .1), q(O * e, v0, lo - .1)], '#c9c8be', 0, n.map(c => -c));
    const f = facing(at(O * e, v0), at(O * e, v1), e, 0); slab(k, f, 0, f.L, -.16, .04, lo - .3, lo + .02, white, { bottom: true }); slab(k, f, 0, f.L, .04, .12, lo - .06, lo + .06, patina, { bottom: true });
    for (const v of [v0, ...(e > 0 ? [] : [])]) k.poly([q(X * e, v, hi), q(O * e, v, lo), q(O * e, v, lo - .3), q(X * e, v, hi - .3)], white, 0, dir(0, -1));
    for (const v of posts) { M.box(k, ...[MID + (O - .22) * e, MID + (O - .06) * e].sort((a, b) => a - b), v - .08, v + .08, 0, lo - .3, white); if (!k.lod) M.box(k, ...[MID + (O - .28) * e, MID + O * e].sort((a, b) => a - b), v - .14, v + .14, 0, .3, white); }
    if (!k.lod) for (let v = v0 + .5; v < v1; v += .5) beam(k, q(X * e, v, hi + .02), q(O * e, v, lo + .02), .045, patina);
  }
  if (far) return;
  for (const [a, b] of [[-14.7, -11.9], [-9.1, -7.2]]) {
    M.box(k, -3.05, -2.05, a, b, 0, .32, granite); M.box(k, -2.93, -2.17, a + .12, b - .12, .32, .35, '#4b3d30');
    if (!k.lod) { let j = 0; for (let v = a + .45; v < b - .2; v += .62) shrub(k, ...M.at(-2.55, v), .34, .5 + (j % 2) * .22, j % 2 ? '#4d6b3c' : '#6a7f42', { y: .33, seed: j++, leaves: 9 }); }
  }
}
function escape(k) {
  if (k.lod === 2) return;
  const U = [13, 13.75], B = (v0, v1, y) => M.box(k, U[0], U[1], v0, v1, y - .06, y, iron, { bottom: true }), P = (u, v, y) => M.P(u, v, y);
  B(-7.1, -5.2, 13.95); B(-2, -.45, 9.3);
  for (const [v0, y0, v1, y1] of [[-5.2, 13.95, -2, 9.3], [-.45, 9.3, .75, 7.7]]) {
    for (const u of U) { beam(k, P(u, v0, y0), P(u, v1, y1), .09, iron); beam(k, P(u, v0, y0 + .9), P(u, v1, y1 + .9), .045, iron); }
    if (k.lod) continue; const n = Math.round((y0 - y1) / .24); for (let i = 1; i < n; i++) { const t = i / n, v = v0 + (v1 - v0) * t, y = y0 + (y1 - y0) * t; M.box(k, U[0], U[1], v - .1, v + .1, y - .03, y, iron, { bottom: true }); }
  }
  if (!k.lod) { rail(k, [P(13.02, -7.1, 13.95), P(13.73, -7.1, 13.95), P(13.73, -5.2, 13.95)], .2, .95); rail(k, [P(13.73, -2, 9.3), P(13.73, -.45, 9.3)], .2, .95); }
  for (const [v, y] of [[-6.9, 13.9], [-5.4, 13.9], [-1.85, 9.25], [-.6, 9.25]]) beam(k, P(12.82, v, y - .75), P(13.7, v, y - .05), .05, iron);
  const w = WEST; for (const s of [D - .25, 3]) slab(k, w, s - .06, s + .06, 0, .13, 4.4, 13.3, '#7b9288'); const f = facing(at(-1.6, 2.88), at(-1.2, 2.76), 0, 1); slab(k, f, .1, .22, 0, .12, 8.8, 13.3, '#7b9288');
  slab(k, EAST, .15, .28, 0, .13, 4.4, 13.3, '#7b9288');
}
function annex(k) {
  const far = k.lod === 2, H = 8.75, R = [[15.95, -16.43], [21.5, -16.43], [21.5, -10.14], [15.95, -10.14]], L = [[12.82, -D], [15.95, -D], [15.95, -11.56], [12.82, -11.56]];
  const e = wallAt(21.5, -16.43, 21.5, -10.14, 1, 0), s = wallAt(15.95, -10.14, 21.5, -10.14, 0, 1), n = wallAt(15.95, -16.43, 21.5, -16.43, 0, -1), w = wallAt(15.95, -16.43, 15.95, -10.14, -1, 0), win = (c, p, h = 2.15, y = 5.8, W = 1.02) => ({ s: c, y, w: W, h, ...p });
  opened(k, e, H, [win(1.45), win(e.L - 1.45), win(1.45, {}, 1.15, 2.5), win(e.L - 1.45, {}, 1.15, 2.5)]); opened(k, s, H, [win(s.L / 2 + (s.a[0] < s.b[0] ? .35 : -.35)), win(s.L / 2, {}, 1.2, 1.3)]); opened(k, n, H, [win(n.L / 2), win(n.L / 2, {}, 1.15, 2.5, .9)]); opened(k, w, H, []);
  for (const [v, g] of [[-D, -1], [-11.56, 1]]) opened(k, wallAt(12.82, v, 15.95, v, 0, g), H, [win(1.55, {}, 1.9, 5.6, .9)]);
  const o = .32, A = [18.72, -13.6], top = 10.15, P = (u, v, y) => M.P(u, v, y), E = [[15.95 - o, -16.43 - o], [21.5 + o, -16.43 - o], [21.5 + o, -10.14 + o], [15.95 - o, -10.14 + o]], rise = top - H;
  for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4], d = [[0, -1], [1, 0], [0, 1], [-1, 0]][i], reach = i % 2 ? 2.9 : 3.3, m = M.dir(...d); k.poly([P(...a, H), P(...b, H), P(...A, top)], '#7d8087', SURF.SLATE, [m[0] * rise, reach, m[1] * rise]); if (!far) quad(k, M.at(...a), M.at(...b), H - .2, H + .01, '#6d7371', [m[0], 0, m[1]]); hip(k, M.at(...a), H, M.at(...A), top, .07, lead); }
  if (!far) k.cap(E.map(p => M.at(...p)), H - .2, white, 0, true);
  const c = -13.47, ry = 9.85, x = 18.1;
  for (const g of [-1, 1]) { const m = M.dir(0, g), v = c + g * (1.91 + o), t = 15.95 + 1.1; k.poly([P(12.82, v, H), P(16.2, v, H), P(x, c, ry), P(12.82, c, ry)], '#777a81', SURF.SLATE, [m[0] * (ry - H), 2.2, m[1] * (ry - H)]); if (!far) quad(k, M.at(12.82, v), M.at(15.7, v), H - .2, H + .01, '#6d7371', [m[0], 0, m[1]]); }
  if (!far) { M.box(k, 12.82, x - .1, c - .07, c + .07, ry - .06, ry + .06, lead); k.cap([M.at(12.82, c - 2.23), M.at(15.95, c - 2.23), M.at(15.95, c + 2.23), M.at(12.82, c + 2.23)], H - .2, white, 0, true); }
  M.box(k, 21.5, 21.92, -14, -12.6, 0, 9, brick, { finish: SURF.BRICK }); M.box(k, 20.95, 21.92, -13.85, -12.75, 8.7, 10.75, brick, { finish: SURF.BRICK });
  if (!far) { M.box(k, 20.87, 22, -13.93, -12.67, 10.55, 10.72, deep, { finish: SURF.BRICK }); M.box(k, 20.85, 22.02, -13.95, -12.65, 10.72, 10.85, lead); }
  trellis(k);
}
function trellis(k) {
  const v0 = -10.14, v1 = -8.75, a = 16.1, b = 19.7, c = 21.3, P = (u, v, y) => M.P(u, v, y), hiY = 6.75, loY = 3, far = k.lod === 2, up = dir(-(hiY - loY), 0, b - a);
  k.poly([P(a, v0, loY), P(b, v0, hiY - .45), P(b, v1 + .12, hiY - .45), P(a, v1 + .12, loY)], patina, SURF.COPPER, up); M.box(k, b, c + .12, v0, v1 + .15, hiY - .5, hiY - .2, white, { bottom: true });
  const A = [M.at(b - .1, v0), M.at(c + .2, v0), M.at(c + .2, v1 + .25), M.at(b - .1, v1 + .25)]; k.cap(tidy(A), hiY - .2, white, 0, true); k.pyramid(A, hiY - .2, hiY + .35, patina, SURF.COPPER, M.at((b + c) / 2, v0 + .1));
  const f = wallAt(a, v1, c, v1, 0, 1), y = u => u < b ? loY - .1 + (hiY - .5 - loY) * (u - a) / (b - a) : hiY - .5, on = s => a + s;
  if (far) { k.poly([P(a, v1, 0), P(c, v1, 0), P(c, v1, hiY - .5), P(b, v1, hiY - .5), P(a, v1, loY - .1)], '#b9bab2', 0, dir(0, 1)); return; }
  k.poly([P(a, v1 + .12, loY - .1), P(b, v1 + .12, hiY - .55), P(b, v1 + .12, hiY - .45), P(a, v1 + .12, loY)], white, 0, dir(0, 1)); k.poly([P(a, v0, loY - .1), P(a, v1 + .12, loY - .1), P(a, v1 + .12, loY), P(a, v0, loY)], white, 0, dir(-1, 0));
  k.poly([P(a, v0, loY - .1), P(b, v0, hiY - .55), P(b, v1 + .12, hiY - .55), P(a, v1 + .12, loY - .1)], white, 0, up.map(t => -t));
  const step = k.lod ? .9 : .3, wide = k.lod ? .16 : .055, U = [a, 17.3, 18.5, b, c];
  for (const u of U) M.box(k, u - .07, u + .07, v1 - .07, v1 + .07, 0, y(u), white);
  M.box(k, c - .07, c + .07, v0, v0 + .14, 0, hiY - .5, white);
  for (let u = a + step; u < c - .1; u += step) M.box(k, u - wide / 2, u + wide / 2, v1 - .024, v1 + .024, .1, y(u), white);
  for (let h = .3; h < hiY - .6; h += step) { const s = h < loY - .1 ? a : a + (h - loY + .1) * (b - a) / (hiY - .5 - loY); M.box(k, Math.min(s, b), c, v1 - .072, v1 - .024, h - wide / 2, h + wide / 2, white, { bottom: true }); }
  if (k.lod) return;
  for (let h = .3; h < hiY - .6; h += .3) M.box(k, c - .024, c + .024, v0 + .1, v1, h - .025, h + .025, white); for (let v = v0 + .35; v < v1; v += .3) M.box(k, c - .072, c - .024, v - .025, v + .025, .1, hiY - .5, white);
  const n = 18; for (let i = 0; i < n; i++) M.box(k, a + .1 + i * .2, a + .1 + (i + 1) * .2, v0, v1 - .12, 4 * (i + 1) / n - .2, 4 * (i + 1) / n, '#9d998e', { bottom: true });
  M.box(k, b, c - .05, v0, v1 - .08, 3.85, 4, '#9d998e', { bottom: true }); const w = facing(M.at(b, v0), M.at(c, v0), 0, 1); pane(k, w, .3, 1.3, 4, 6.1, white, { d: .03 }); pane(k, w, .4, 1.2, 4.05, 6, '#3b4540', { d: .05 });
  for (let i = 0; i < 5; i++) shrub(k, ...M.at(a + .4 + i * .62, v1 + .42), .4, .6 + (i % 3) * .3, i % 2 ? '#5b7a3f' : '#6f8748', { seed: i, leaves: 11 });
}
const PATH = '#94584a', PALE = '#c9c1b0', TURF = '#527038', DRY = '#6d7440', far2 = (k, y) => k.lod === 2 ? y + .06 : y;
const LAWN = [[-3.3, -5.1], [14.4, -5.1], [14.4, -8.6], [22, -8.6], [22, -13.4], [24.3, -13.6], [24.3, -23.8], [30, -25.3], [37.3, -26.3], [38, -14], [37.4, -2], [36, 8], [31.4, 12.4], [31.4, 22], [32.1, 23.0], [36.7, 27.0], [36.7, 32.8], [35.6, 34.7], [-16.5, 43.2], [-27.5, 35.0], [-35.1, 24.4], [-35.6, 15.4], [-30.2, 5.1], [-21.8, -0.3], [-13.9, -3.6], [-11.9, -3.9], [-9.3, -2.5], [-6.4, -2.2], [-4.3, -3]];
const COURT = [[-14.3, -10.9], [-9.9, -13.6], [-5.3, -14.7], [-3.25, -15.2], [-3.25, -5.2], [-4.4, -3.4], [-6.4, -2.6], [-9.2, -2.9], [-11.6, -4.4], [-13.3, -7.1]];
const TERRACE = [[12.9, -11.4], [15.8, -11.4], [15.8, -8.4], [15.5, -6], [15.7, -3], [17.3, .2], [19.2, 1.7], [21.3, 2.8], [21.2, 5.1], [19.4, 6.2], [16.8, 4.8], [15.3, 2.8], [14.9, .3], [12.9, .2]];
const BACK = [[16, -21.6], [18.7, -22.6], [24.2, -23.8], [24, -15.2], [23.6, -13.7], [22.2, -13.4], [22.2, -16.7], [16, -16.7]];
const WALK = [[-4.2, -3.1], [-4.5, 2], [-4.3, 7], [-3.2, 11], [-.9, 13.6], [2.4, 14.8], [6.2, 15.4], [9.7, 14.9], [13.7, 13.1], [17.4, 10.8], [20.6, 8.5]], SPUR = [[19.4, 8.9], [21.6, 10.8], [23.9, 12.8], [26.8, 14.4], [31.8, 16.4]];
const BORDERS = [[1.75, 3.9], [-3.9, -1.75]].map(([a, b]) => [[MID + a, 16.9], [MID + b, 16.9], [MID + b, 36.5], [MID + a, 36.5]]);
const smooth = (P, n) => P.flatMap((p, i) => { if (i === P.length - 1) return [p]; const a = P[Math.max(0, i - 1)], b = P[i + 1], c = P[Math.min(P.length - 1, i + 2)]; return Array.from({ length: n }, (_, j) => { const t = j / n; return [0, 1].map(d => .5 * (2 * p[d] + (b[d] - a[d]) * t + (2 * a[d] - 5 * p[d] + 4 * b[d] - c[d]) * t * t + (3 * p[d] - a[d] - 3 * b[d] + c[d]) * t * t * t)); }); });
const ribbon = (P, w) => { const side = g => P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * w / 2 * g, p[1] + (b[0] - a[0]) / l * w / 2 * g]; }); return [...side(1), ...side(-1).reverse()]; };
const HEDGE = [[[118.6, 132.6], [98.2, 150.2]], [[93.6, 154.2], [80, 165.9]]];
const round = (u, v, a, b, n) => Array.from({ length: n }, (_, i) => M.at(u + Math.cos(i / n * Math.PI * 2) * a, v + Math.sin(i / n * Math.PI * 2) * b));
function plot(k, r, y, c, f, edge = true) { const p = tidy(r.map(t => M.at(...t))), h = far2(k, y); if (!k.lod && edge) k.prism(p, 0, h, c, false); k.cap(p, h, c, f); }
const LEAVES = new WeakMap(), leaves = k => LEAVES.get(k) || LEAVES.set(k, []).get(k);
const leaf = (k, p, n, q, s, c) => { const h = new k.T.Color(c).getHSL({}); leaves(k).push({ p, n, q, s, hue: h.h, sat: Math.min(.5, h.s * 1.1), light: h.l * .78 }); };
function mass(k, u, v, r, h, c) {
  const [x, z] = M.at(u, v), R = rng(Math.round(u * 7 + v * 3 + 900)), n = Math.round(r * r * (k.lod ? 4 : 7));
  k.dome(x, z, r * .9, -.05, h * .92, new k.T.Color(c).multiplyScalar(k.lod === 2 ? .8 : .42), { seg: k.lod ? 8 : 11, rings: k.lod ? 3 : 4, finish: SURF.SHRUB });
  if (k.lod < 2) for (let i = 0; i < n; i++) { const a = i * 2.4 + R() * .5, y = 1 - (i + .5) / n * .97, d = Math.sqrt(1 - y * y), g = .9 + R() * .14; leaf(k, [x + Math.cos(a) * d * r * g, y * h * g - .1, z + Math.sin(a) * d * r * g], [Math.cos(a) * d, y + .2, Math.sin(a) * d], R(), 1.4 + R() * .5, c); }
}
const bush = (k, u, v, r, h, c, o = {}) => shrub(k, ...M.at(u, v), r, h, c, { y: .03, leaves: Math.round(11 + r * r * 6), seed: Math.round(u * 3 + v), ...o });
function garden(k) {
  const n = k.lod ? 1 : 3, near = !k.lod, far = k.lod === 2, thin = r => far ? r.filter((_, i) => i % 2 === 0) : r;
  plot(k, LAWN, .045, TURF, SURF.GRASS); plot(k, COURT, .05, '#55554f', SURF.ASPHALT);
  plot(k, ribbon(smooth(thin(WALK), n), 2.1), .1, PATH, SURF.PAVING); plot(k, ribbon(smooth(thin(SPUR), n), 1.9), .115, PATH, SURF.PAVING);
  plot(k, thin(TERRACE), .09, PATH, SURF.PAVING); plot(k, [[MID - 1.5, 15.9], [MID + 1.5, 15.9], [MID + 1.5, 41], [MID - 1.5, 41]], .07, PATH, SURF.PAVING);
  mass(k, 28.4, -6.4, 3.7, 3.7, '#4d7a40'); mass(k, 33.6, -14.6, 3.4, 3.3, '#7f7444');
  if (far) return;
  plot(k, BACK, .06, PATH, SURF.PAVING); plot(k, [[-1.6, .1], [-1.6, 6], [-.4, 7.2], [13.2, 7.2], [14.4, 6], [14.4, .1]], .06, '#7e4a3e', SURF.PAVING);
  plot(k, ribbon([[14.9, -7.3], [22.9, -7.3], [22.9, -13.3]], 1.25), .12, PALE, SURF.ASHLAR);
  for (const r of BORDERS) plot(k, r, .085, '#4a5237', SURF.GRASS);
  plot(k, [[-2.6, 8.2], [4.6, 8.2], [4.6, 13], [1.8, 13], [-.6, 11.8]], .065, DRY, SURF.GRASS, false); plot(k, [[8.2, 8.2], [15, 8.2], [15.8, 9.6], [12.4, 11.8], [8.2, 13]], .065, DRY, SURF.GRASS, false);
  const flag = (a, b, w, m, y) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = i => [a[0] + (b[0] - a[0]) * i, a[1] + (b[1] - a[1]) * i], rot = M.rot + Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < m; i++) k.box(...M.at(...t((i + .5) / m)), L / m - .05, w, 0, y + (i % 2) * .02, PALE, { rot, finish: SURF.ASHLAR }); };
  flag([MID, 9.5], [MID, 14.3], 2.7, near ? 8 : 1, .12); flag([20.9, 4.7], [20.5, 7.9], 1.35, near ? 7 : 1, .13);
  for (let i = 0; i < COURT.length; i++) { if (i === 3 || i === 9) continue; const f = facing(M.at(...COURT[i]), M.at(...COURT[(i + 1) % 10]), COURT[i][0] + 8 - MID, COURT[i][1] + 9); slab(k, f, -.05, f.L + .05, 0, .16, 0, .15, granite); }
  const ramp = [[53.2, 120], [56, 122.7]], back = ramp.map(([x, z]) => [x - .656 * 1.4, z + .755 * 1.4]); k.poly([[...ramp[0]], [...ramp[1]], [...back[1]], [...back[0]]].map(([x, z], i) => [x, i < 2 ? .05 : -.12, z]), '#55554f', SURF.ASPHALT, [0, 1, 0]);
  const isle = round(-8.7, -7.2, 2.3, 1.7, near ? 14 : 8); k.prism(isle, 0, .17, granite, false); k.cap(isle, .17, '#5b5a3a', SURF.GRASS);
  if (near) conifer(k, ...M.at(-8.7, -7.2), 5.4, { r: 1.35, colour: '#3b5238' }); else k.cyl(...M.at(-8.7, -7.2), 1.25, .1, .2, 5.4, '#3b5238', { seg: 10, finish: SURF.SHRUB, cap: false });
  for (const [a, b] of HEDGE) { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; k.box(x, z, Math.hypot(b[0] - a[0], b[1] - a[1]), 1.1, 0, 1.05, '#4c6a38', { rot: Math.atan2(b[1] - a[1], b[0] - a[0]), finish: SURF.SHRUB }); }
  if (near) { const r = rng(55); for (const [a, b] of HEDGE) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let t = .3; t < l; t += .55) for (const g of [-1, 1]) { const o = g * (.35 + r() * .2), y = r() > .5 ? .98 : .35 + r() * .5, e = y > .9 ? o : g * .54; leaf(k, [a[0] + u[0] * t - u[1] * e, y, a[1] + u[1] * t + u[0] * e], [-u[1] * g, y > .9 ? 2 : .4, u[0] * g], r(), 1 + r() * .4, '#5f8246'); } } }
  planting(k, near); ruin(k, near);
}
function planting(k, near) {
  mass(k, 26.1, 5.2, 2.5, 2.3, '#8a9360'); mass(k, 17.6, 7.2, 1.6, 1.7, '#55803e'); mass(k, 13.4, -18.6, 1.9, 3.2, '#9a9a44');
  bush(k, 27.9, 26.2, 1.4, 2.8, '#456b38'); bush(k, 23.8, 18.3, 1.1, 1.4, '#6b8a3e');
  for (const [u, v, r, h] of [[35.6, -7.6, 1.9, 2.3], [36, -3.4, 1.7, 2], [35.4, .8, 2, 2.4], [34.6, 5, 1.7, 1.9]]) mass(k, u, v, r, h, v < -3 ? '#6b8052' : '#5c7a48');
  if (!near) return;
  for (const e of [-1, 1]) for (const v of [17.6, 35.8]) bush(k, MID + e * 2.8, v, .85, .95, '#6b8a3e');
  for (const [u, v, r, h, c, b] of [[27.5, 1.2, .8, 1, '#66804a', 1], [13.7, 16.2, .75, .9, '#66804a', 1], [10.6, 10.1, .8, .9, '#4d6b3a', null], [1.9, 10.2, .8, .85, '#557340', null], [10.4, -17.6, .9, 1.3, '#3f5a33', null], [17.6, -18, .8, 1.2, '#3f5a33', null], [20.4, -18.2, .9, 1.1, '#4a6638', null], [-6.5, 4, 1.1, 1.3, '#4a6638', null], [-7.4, 8.6, 1.2, 1.2, '#557340', null], [-12.4, .4, 1.3, 1.5, '#456138', null]]) { bush(k, u, v, r, h, c); if (b) for (let i = 0; i < 14; i++) { const [x, z] = M.at(u, v), a = i * 2.4, d = Math.sqrt((i + .5) / 14) * .95; leaf(k, [x + Math.cos(a) * d * r, h * Math.sqrt(1 - d * d * .85) - .06, z + Math.sin(a) * d * r], [Math.cos(a) * d, 1, Math.sin(a) * d], (i * .37) % 1 * .2, .5, '#f4f1ea'); } }
  const hue = ['#5f7a4a', '#7c6a52', '#66826a', '#5b6f3a'], bloom = [null, '#b89a55', null, null, null, '#9a5666', null, null, '#d8d4c6'];
  for (const e of [-1, 1]) for (let i = 0; i < 8; i++) bush(k, MID + e * (2.35 + (i % 2) * .95), 19.4 + i * 2.1, .55, .34 + (i % 3) * .1, hue[(i + (e > 0 ? 1 : 0)) % 4], { leaves: 9, bloom: bloom[(i + (e > 0 ? 2 : 0)) % 9] });
}
const RUIN = [[24.6, -23.2], [24.3, -20.4], [24.7, -17.6], [26.6, -15.2], [29, -15.9], [30.9, -17]];
function ruin(k, near) {
  const R = rng(31), stone = '#aea595', grey = '#b9b8b1', P = smooth(RUIN, near ? 4 : 1), h = P.map((_, i) => i === P.length - 1 ? .2 : .55 + R() * .5 + (i % 5 === 1 ? .55 : 0)), side = o => { const r = ribbon(P, .5), n = P.length; return i => M.at(...(o > 0 ? r[i] : r[2 * n - 1 - i])); }, A = side(1), B = side(-1);
  for (let i = 0; i < P.length - 1; i++) {
    const m = [(A(i)[0] - B(i)[0]), (A(i)[1] - B(i)[1])]; for (const [S, g] of [[A, 1], [B, -1]]) k.poly([[S(i)[0], 0, S(i)[1]], [S(i + 1)[0], 0, S(i + 1)[1]], [S(i + 1)[0], h[i + 1], S(i + 1)[1]], [S(i)[0], h[i], S(i)[1]]], stone, SURF.RUSTIC, [m[0] * g, 0, m[1] * g]);
    k.poly([[A(i)[0], h[i], A(i)[1]], [A(i + 1)[0], h[i + 1], A(i + 1)[1]], [B(i + 1)[0], h[i + 1], B(i + 1)[1]], [B(i)[0], h[i], B(i)[1]]], '#c4bcab', SURF.ASHLAR, [0, 1, 0]);
  }
  k.poly([[A(0)[0], 0, A(0)[1]], [B(0)[0], 0, B(0)[1]], [B(0)[0], h[0], B(0)[1]], [A(0)[0], h[0], A(0)[1]]], stone, SURF.RUSTIC, dir(0, -1));
  plot(k, [[24.6, -23.2], [24.4, -20.4], [24.8, -17.6], [26.6, -15.3], [30.8, -17], [32, -23.6]], .07, '#a8a496', SURF.GRAVEL);
  const rock = (u, v, r, t, y = 0) => { const n = near ? 6 : 5, a = R() * 6, lo = Array.from({ length: n }, (_, i) => { const q = a + i / n * Math.PI * 2, d = r * (.8 + R() * .4); return [u + Math.cos(q) * d, v + Math.sin(q) * d]; }), hi = lo.map(p => [u + (p[0] - u) * (.45 + R() * .25), v + (p[1] - v) * (.45 + R() * .25), y + t * (.75 + R() * .4)]), c = R() > .4 ? grey : stone; for (let i = 0; i < n; i++) { const j = (i + 1) % n, d = dir(Math.cos(a + (i + .5) / n * Math.PI * 2), Math.sin(a + (i + .5) / n * Math.PI * 2), .5); k.poly([M.P(...lo[i], y), M.P(...lo[j], y), M.P(...hi[j]), M.P(...hi[i])], c, SURF.GRANITE, d); } k.poly(hi.map(p => M.P(...p)), c, SURF.GRANITE, [0, 1, 0]); };
  rock(28.3, -20, 2.5, .95); rock(27.4, -18.4, 1.5, .8); if (near) for (let i = 0; i < 13; i++) { const a = i * 2.4, d = .7 + Math.sqrt(i) * .62; rock(28.1 + Math.cos(a) * d, -19.8 + Math.sin(a) * d * 1.05, .32 + R() * .42, .25 + R() * .4, Math.max(0, .85 - d * .3)); }
  mass(k, 32.6, -20.2, 2.3, 2.7, '#73753f'); mass(k, 36, -11.4, 1.9, 2.4, '#86704a'); if (near) mass(k, 30.4, -13.2, 1.4, 1.4, '#7c7a48');
}
const ROAD = [77.87, 89.14], ALONG = [-.667, .747], AWAY = [.747, .667], wallPt = (t, o) => [ROAD[0] + ALONG[0] * t + AWAY[0] * o, ROAD[1] + ALONG[1] * t + AWAY[1] * o], T0 = -16, T1 = 36;
const WALL = [wallPt(T0, -.25), wallPt(T1, -.25), wallPt(T1, .25), wallPt(T0, .25)];
function yardWall(k) {
  const stone = '#72655b', cope = '#a08a74', far = k.lod === 2, block = (t0, t1, o, y0, y1, c, f) => { const [x, z] = wallPt((t0 + t1) / 2, 0); k.box(x, z, t1 - t0, .5 + 2 * o, y0, y1, c, { rot: Math.atan2(ALONG[1], ALONG[0]), finish: f, bottom: y0 > 1 }); };
  block(T0, T1, 0, 0, 2.5, stone, SURF.RUSTIC); if (far) return; block(T0 - .1, T1 + .1, .09, 2.5, 2.68, cope, SURF.ASHLAR);
  for (const t of [T0 + .3, T1 - .3]) { block(t - .42, t + .42, .16, 0, 2.86, stone, SURF.RUSTIC); block(t - .5, t + .5, .24, 2.86, 3.04, cope, SURF.ASHLAR); }
  const r = rng(77), gap = k.lod ? 1.1 : .6;
  for (let t = T0 + .8; t < 19; t += gap) for (const [o, n, y] of [[(r() - .5) * .5, 0, 2.6 - r() * .06], [-.36, -1, 2.45 - r() * r() * 1.5], [.36, 1, 2.45 - r() * r() * 1.7]]) { const [x, z] = wallPt(t + r() * .3, o); leaf(k, [x, y, z], [AWAY[0] * n, n ? .5 : 1, AWAY[1] * n], r(), .95 + r() * .5, r() > .5 ? '#6d8d43' : '#83954a'); }
}
const build = k => { body(k); sunroom(k); for (const e of [-1, 1]) flank(k, e); roof(k); veranda(k); escape(k); annex(k); garden(k); yardWall(k); leafOut(k); const list = LEAVES.get(k); if (list?.length) foliage(k, list, k.lod ? .55 : .42); LEAVES.delete(k); };
const RING = [[-1.89, 0], [-1.89, 6], [-1.4, 7.1], [-.4, 7.5], [13.2, 7.5], [14.25, 7.1], [14.71, 6], [14.71, 0], [12.82, 0], [12.82, -11.56], [15.95, -11.56], [15.95, -8.75], [21.4, -8.75], [21.9, -10.14], [21.9, -16.43], [15.95, -16.43], [15.95, -D], [0, -D], [0, 0]].map(p => M.at(...p));
const loop = r => [...r, r[0]], bank = [[4.96, -D], [7.86, -D], [7.86, -18], [10, -18.1], [10, -19.3], [4.96, -19.3]].map(p => M.at(...p));
const OUTHOUSE = [[79.2, 88.1], [86.3, 82.8], [91.4, 89.7], [84.3, 95]], STREET_TREE = [64.6, 100.6];
function after(world, streets, to) {
  const [x, z] = to(...STREET_TREE);
  for (let i = streets.trees.length - 1; i >= 0; i--) { const t = streets.trees[i]; if (Math.hypot(t.x - x, t.z - z) > 1.5) continue; if (t.solid) t.solid.minH = 99; streets.trees.splice(i, 1); }
}
export const commandantsHouse = [{ name: "Commandant's House", home: 'charlestown', outline: [RING, OUTHOUSE], open: true, after, walls: [loop(RING), loop(round(-8.7, -7.2, 1, 1, 6)), loop(round(28.4, -6.4, 2.6, 2.6, 8)), loop(WALL), loop(bank), ...HEDGE.map(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * .55, (b[0] - a[0]) / l * .55]; return loop([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]); }), loop([...RUIN, [31.4, -23.6]].map(p => M.at(...p))), ...[[-14.7, -11.9], [-9.1, -7.2]].map(([a, b]) => loop([[-3.05, a], [-2.05, a], [-2.05, b], [-3.05, b]].map(p => M.at(...p))))], height: 18.9, wide: true, ghost: true, error: [.12, .7, 3], build }];
