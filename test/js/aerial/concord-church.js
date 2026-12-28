import { SURF, beam, inset, tidy } from './kit.js';
import { plan, slab, xyz } from './shop-parts.js';

const G = plan([-367.6, -27.2], [.932, -.363], [.363, .932]);
const BRICK = '#a5431c', DARK = '#94492a', STONE = '#a68a74', SLATE = '#848b95', RIDGE = '#3b3e44', TIMBER = '#54443a', PANEL = '#7d868f', GLASS = '#2f3d44', WOOD = '#6b3d26', DECK = '#5d6064', GRANITE = '#9b978f', IRON = '#25282b';
const brick = { finish: SURF.BRICK }, stone = { finish: SURF.LIMESTONE, bottom: true };
const LIGHT = { wall: '#3a3f3c', glass: GLASS, refl: .3, win: [.9, .94], recess: .07, bars: [0, 3] };
const SASH = { wall: '#35433b', glass: '#33424a', refl: .3, win: [.88, .92], recess: .08, bars: [0, 1] };

const EAVE = [[-11.3, -13.3], [-3.9, -13.2], [7.6, -13], [15.2, -12.8], [15, -5.6], [14.8, 5.9], [14.7, 13.5], [7.1, 13.3], [-4.7, 13.1], [-11.8, 12.9], [-11.6, 5.4], [-11.4, -6.2]];
const OCT = [[-6.1, -3.3], [-1.4, -8], [5.1, -7.9], [9.2, -3], [9, 3.4], [4.8, 8], [-1.7, 7.9], [-6.2, 3.1]];
const MID = [[-3.6, -5.9], [6.9, -5.8], [6.7, 5.9], [-3.9, 5.6]];
const FACETS = [
  [[0, 0], [0, 1], [1, 1], [2, 0]], [[0, 0], [2, 0], [1, 0], [0, 11]], [[0, 1], [0, 2], [1, 2], [1, 1]],
  [[0, 3], [2, 1], [1, 2], [0, 2]], [[0, 3], [0, 4], [1, 3], [2, 1]], [[0, 4], [0, 5], [1, 4], [1, 3]],
  [[0, 6], [2, 2], [1, 4], [0, 5]], [[0, 6], [0, 7], [1, 5], [2, 2]],
  [[0, 9], [2, 3], [1, 6], [0, 8]], [[0, 9], [0, 10], [1, 7], [2, 3]], [[0, 10], [0, 11], [1, 0], [1, 7]]
];
const HIPS = [[[0, 0], [2, 0]], [[0, 1], [1, 1]], [[0, 2], [1, 2]], [[0, 3], [2, 1]], [[0, 4], [1, 3]], [[0, 5], [1, 4]], [[0, 6], [2, 2]], [[0, 7], [1, 5]], [[0, 8], [1, 6]], [[0, 9], [2, 3]], [[0, 10], [1, 7]], [[0, 11], [1, 0]]];
const LOW = 10.6, HIGH = 15.1;
const WALL = [[-11.1, -13], [14.9, -12.6], [14.5, 13.2], [-11.5, 12.6]];
const TURRETS = [[[-15.4, -6.3], [-15.3, -8.3], [-13.6, -10.3], [-11.1, -10.3], [-11.1, -6.3]], [[-15.6, 5.3], [-15.6, 7.6], [-14, 9.8], [-11.4, 9.8], [-11.4, 5.3]]];
const world = r => r.map(p => G.at(...p));
const side = (a, b) => G.side(a, b);
const spot = ([set, i]) => [[EAVE, OCT, MID][set][i], set ? HIGH : LOW];

function ironRail(k, f, s0, s1, d, y, h) {
  const bar = (a, b, w) => beam(k, xyz(f, ...a), xyz(f, ...b), w, IRON);
  bar([s0, d, y + h - .1], [s1, d, y + h - .1], .05);
  if (k.lod) return;
  bar([s0, d, y + .12], [s1, d, y + .12], .04);
  const n = Math.max(1, Math.round((s1 - s0) / .16));
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, p = i % 9 === 0; bar([s, d, y], [s, d, y + h + (p ? .12 : 0)], p ? .06 : .022); }
}
function head(kind, c, w, spring, rise, n) {
  const r = w / 2, out = [];
  if (kind === 'flat') return [[c - r, spring], [c + r, spring]];
  if (kind === 'round') return Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [c + Math.cos(t) * r, spring + Math.sin(t) * rise]; });
  const R = (r * r + rise * rise) / (2 * r), full = Math.atan2(rise, R - r), m = Math.max(2, n >> 1);
  for (let i = 0; i <= m; i++) { const t = Math.PI - full * i / m; out.push([c - r + R + Math.cos(t) * R, spring + Math.sin(t) * R]); }
  return [...out, ...out.slice(0, -1).reverse().map(([x, y]) => [2 * c - x, y])];
}
function opening(k, f, s0, s1, y0, y1, { c, w, sill, spring, rise = 0, kind = 'flat', depth = .28, fill, colour = BRICK, soffit = DARK, finish = SURF.BRICK, seg = 6 }) {
  const N = [f.n[0], 0, f.n[1]], P = (s, y, d = 0) => xyz(f, s, d, y), a = c - w / 2, b = c + w / 2, H = head(kind, c, w, spring, rise, k.lod ? 4 : seg);
  const quad = (s, t, y, z) => { if (t - s > .01 && z - y > .01) k.poly([P(s, y), P(t, y), P(t, z), P(s, z)], colour, finish, N); };
  quad(s0, a, y0, y1); quad(b, s1, y0, y1); quad(a, b, y0, sill);
  if (fill) k.wall(f.at(a - .05, -depth), f.at(b + .05, -depth), sill - .02, spring + rise + .03, { bay: w + .1, floor: spring + rise + .05 - sill, ...fill, seed: Math.round(Math.abs(P(c, 0)[0] * 7 + P(c, 0)[2] * 3 + sill * 5)) % 13 });
  for (let i = 0; i < H.length - 1; i++) {
    const p = H[i], q = H[i + 1], m = [p[1] - q[1], q[0] - p[0]];
    k.poly([P(...p), P(...q), P(q[0], y1), P(p[0], y1)], colour, finish, N);
    k.poly([P(...p, -depth), P(...q, -depth), P(...q), P(...p)], soffit, finish, [-f.u[0] * m[0], -m[1], -f.u[1] * m[0]]);
  }
  for (const [s, g] of [[a, 1], [b, -1]]) k.poly([P(s, sill, -depth), P(s, sill), P(s, spring), P(s, spring, -depth)], soffit, finish, [f.u[0] * g, 0, f.u[1] * g]);
  k.poly([P(a, sill, -depth), P(b, sill, -depth), P(b, sill), P(a, sill)], STONE, SURF.LIMESTONE, [0, 1, 0]);
}
function hood(k, f, o, width, d, colour, { seg = 8, key = 0, finish = SURF.BRICK } = {}) {
  const n = k.lod ? 4 : seg, A = head(o.kind, o.c, o.w, o.spring, o.rise, n), B = head(o.kind, o.c, o.w + 2 * width, o.spring, o.rise + width * (o.kind === 'point' ? 1.35 : 1), n);
  const P = (p, e) => xyz(f, p[0], e, p[1]), N = [f.n[0], 0, f.n[1]];
  for (let i = 0; i < A.length - 1; i++) {
    const m = [B[i][1] - B[i + 1][1], B[i + 1][0] - B[i][0]], M = [f.u[0] * m[0], m[1], f.u[1] * m[0]];
    k.poly([P(A[i], d), P(A[i + 1], d), P(B[i + 1], d), P(B[i], d)], colour, finish, N);
    k.poly([P(B[i], 0), P(B[i + 1], 0), P(B[i + 1], d), P(B[i], d)], colour, finish, M);
    if (!k.lod) k.poly([P(A[i], 0), P(A[i + 1], 0), P(A[i + 1], d), P(A[i], d)], colour, finish, M.map(v => -v));
  }
  if (key) rosette(k, f, o.c, o.spring + o.rise + key * 1.15, key, d);
}
function rosette(k, f, c, y, r, d) {
  const N = [f.n[0], 0, f.n[1]], P = (i, q, e) => { const a = i * Math.PI / 2; return xyz(f, c + Math.cos(a) * q, e, y + Math.sin(a) * q); }, M = (i, e) => { const a = (i + .5) * Math.PI / 2; return [f.u[0] * Math.cos(a) + f.n[0] * e, Math.sin(a), f.u[1] * Math.cos(a) + f.n[1] * e]; };
  const band = (q0, e0, q1, e1, out) => { for (let i = 0; i < 4; i++) k.poly([P(i, q0, e0), P(i + 1, q0, e0), P(i + 1, q1, e1), P(i, q1, e1)], STONE, SURF.LIMESTONE, M(i, out)); };
  slab(k, f, c - r * .42, c + r * .42, 0, d + .03, y - r * 1.15, y - r * .5, STONE, stone);
  band(r, 0, r, d + .06, 0);
  if (k.lod) return k.poly([0, 1, 2, 3].map(i => P(i, r, d + .06)), STONE, SURF.LIMESTONE, N);
  band(r, d + .06, r * .74, d + .12, 2);
  for (let i = 0; i < 4; i++) k.poly([P(i, r * .74, d + .12), P(i + 1, r * .74, d + .12), P(i + 1, r * .6, d + .04), P(i, r * .6, d + .04)], '#7d6655', SURF.LIMESTONE, M(i, 1).map((v, j) => j === 1 ? -v : 2 * f.n[j >> 1] - v));
  k.poly([0, 1, 2, 3].map(i => P(i, r * .6, d + .04)), '#8d7462', SURF.LIMESTONE, N);
  for (let i = 0; i < 4; i++) k.poly([P(i, r * .4, d + .045), P(i + 1, r * .4, d + .045), xyz(f, c, d + .15, y)], STONE, SURF.LIMESTONE, M(i, 1));
}
function zone(k, f, s0, s1, y0, y1, list) {
  if (!list.length) return k.wall(f.at(s0), f.at(s1), y0, y1, { wall: BRICK, finish: SURF.BRICK, blank: true });
  list.forEach((o, i) => opening(k, f, i ? (list[i - 1].c + o.c) / 2 : s0, i < list.length - 1 ? (o.c + list[i + 1].c) / 2 : s1, y0, y1, o));
}
const lancets = (cs, w, gap, sill, top) => cs.flatMap(c => [-1, 1].map(g => ({ c: c + g * (w + gap) / 2, w, sill, spring: top - w / 2, rise: w / 2, kind: 'round', fill: LIGHT })));
const pairs = (cs, w, gap, sill, top) => cs.flatMap(c => [-1, 1].map(g => ({ c: c + g * (w + gap) / 2, w, sill, spring: top, fill: SASH })));

function storeys(k, f, top, up, low, { w = .78, gap = .34, sill = 4.75, crown = 8.35, arch = true, lw = .82, extra = [] } = {}) {
  const lows = [...pairs(low, lw, .22, .95, 2.95), ...extra].sort((a, b) => a.c - b.c);
  zone(k, f, 0, f.L, 0, 3.62, lows);
  zone(k, f, 0, f.L, 3.62, top, lancets(up, w, gap, sill, crown));
  slab(k, f, -.02, f.L + .02, 0, .1, 0, .5, GRANITE, { finish: SURF.GRANITE });
  slab(k, f, -.02, f.L + .02, 0, .12, 3.5, 3.72, STONE, stone);
  for (const c of up) slab(k, f, c - w - gap / 2 - .22, c + w + gap / 2 + .22, 0, .12, sill - .2, sill, STONE, stone);
  for (const c of low) {
    slab(k, f, c - lw - .3, c + lw + .3, 0, .1, .78, .95, STONE, stone);
    slab(k, f, c - lw - .3, c + lw + .3, 0, .07, 2.95, 3.2, STONE, stone);
  }
  if (k.lod) return;
  for (const c of up) {
    if (arch) hood(k, f, { c, w: 2 * w + gap + .34, spring: crown - .35, rise: w + gap / 2 + .17, kind: 'round' }, .2, .09, DARK, { seg: 10 });
    for (const g of [-1, 1]) slab(k, f, c + g * (w + gap / 2 + .27) - .1, c + g * (w + gap / 2 + .27) + .1, 0, .09, sill, crown - .35, DARK, brick);
    slab(k, f, c - .09, c + .09, 0, .1, crown - w / 2 - .1, crown - w / 2 + .1, STONE, stone);
  }
}
function corbels(k, f, y, { a = 0, b = f.L, step = .46 } = {}) {
  slab(k, f, a, b, 0, .26, y - .34, y, DARK, { ...brick, bottom: true });
  if (k.lod) return;
  slab(k, f, a, b, 0, .1, y - 1.02, y - .86, DARK, { ...brick, bottom: true });
  const n = Math.max(2, Math.round((b - a) / step));
  for (let i = 0; i < n; i++) { const s = a + (b - a) * (i + .5) / n; slab(k, f, s - .11, s + .11, 0, .2, y - .72, y - .34, DARK, { ...brick, bottom: true }); }
}
function slope(k, P, colour = SLATE) {
  const [a, b, c] = P, d = P[P.length - 1], u = c.map((v, i) => v - a[i]), v = b.map((q, i) => q - d[i]);
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (n[1] < 0) n = n.map(q => -q);
  k.poly(P, colour, SURF.SLATE, n);
}
function dormer(k, u, v, du, dv, base, w, h, run) {
  const at = (s, d, y) => G.P(u + du * d - dv * s, v + dv * d + du * s, y), N = G.dir(du, dv), r = w / 2, back = h / run;
  k.poly([at(-r, 0, base), at(r, 0, base), at(r, 0, base + h * .3), at(0, 0, base + h), at(-r, 0, base + h * .3)], '#5d5148', 0, [N[0], 0, N[1]]);
  k.poly([at(-r * .66, .03, base + .22), at(r * .66, .03, base + .22), at(r * .66, .03, base + h * .3), at(0, .03, base + h * .74), at(-r * .66, .03, base + h * .3)], '#2f3a40', 0, [N[0], 0, N[1]]);
  for (const g of [-1, 1]) {
    const S = G.dir(-dv * g, du * g), e = r + .12, low = h * .3 - .16;
    k.poly([at(g * r, 0, base), at(g * r, 0, base + h * .3), at(g * r, -h * .3 / back, base + h * .3)], SLATE, SURF.SLATE, [S[0], 0, S[1]]);
    k.poly([at(g * e, .16, base + low), at(0, .16, base + h + .04), at(0, -run, base + h + .04), at(g * e, -low / back, base + low)], SLATE, SURF.SLATE, [S[0] * h * .7, r, S[1] * h * .7]);
    if (!k.lod) k.poly([at(g * e, .16, base + low), at(0, .16, base + h), at(0, -.4, base + h), at(g * e, -.4, base + low)], RIDGE, 0, [-S[0] * h * .7, -r, -S[1] * h * .7]);
    if (!k.lod) beam(k, at(g * e, .12, base + low), at(0, .12, base + h), .1, RIDGE);
  }
  if (!k.lod) { beam(k, at(0, .16, base + h + .04), at(0, -run, base + h + .04), .1, RIDGE); }
}
function skylight(k, u, v, y, du, dv, rise) {
  const at = (s, d, e) => G.P(u + du * d - dv * s, v + dv * d + du * s, y - d * rise + e), n = G.dir(du * rise, dv * rise);
  const q = (r, e, c) => k.poly([at(-r, -r * 1.2, e), at(r, -r * 1.2, e), at(r, r * 1.2, e), at(-r, r * 1.2, e)], c, 0, [n[0], 1, n[1]]);
  q(.42, .09, '#4a4e52'); q(.33, .11, '#7fa3a6');
}

function roof(k) {
  const at = ([p, y]) => G.P(p[0], p[1], y);
  for (const F of FACETS) slope(k, F.map(q => at(spot(q))));
  const out = [[-4.7, 13.1, LOW], [7.1, 13.3, LOW], [4.8, 8, HIGH], [-1.7, 7.9, HIGH]], y = v => LOW + (13.2 - v) * .865;
  if (k.lod > 1) slope(k, out.map(q => G.P(...q)));
  else {
    const cut = [[-2.6, 12.1], [6, 12.1], [4.6, 8.9], [-1.9, 8.9]], hole = cut.map(([u, v]) => [u, v, y(v)]), floor = 10.75;
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, a = cut[i], b = cut[j], n = G.dir(1.7 - (a[0] + b[0]) / 2, 10.5 - (a[1] + b[1]) / 2);
      slope(k, [out[i], out[j], hole[j], hole[i]].map(q => G.P(...q)));
      k.poly([G.P(...a, floor), G.P(...b, floor), G.P(...hole[j]), G.P(...hole[i])], BRICK, SURF.BRICK, [n[0], 0, n[1]]);
    }
    k.cap(world(cut), floor, '#8d5444', SURF.PAVING);
    const f = side([-1.9, 8.93], [4.6, 8.93]);
    for (const s of [1.3, 3.25, 5.2]) k.wall(f.at(s - .8, .04), f.at(s + .8, .04), floor, floor + 2.2, { wall: '#40464a', glass: GLASS, bay: 1.6, floor: 2.2, win: [.92, .93], recess: .06, bars: [1, 0], refl: .3 });
  }
  const up = OCT.map(p => G.at(...p));
  const f = tidy(up);
  if (k.lod < 2) for (const [a, b] of HIPS) beam(k, at(spot(a)).map((q, i) => i === 1 ? q + .04 : q), at(spot(b)).map((q, i) => i === 1 ? q + .04 : q), .15, RIDGE);
  if (!k.lod) {
    for (const [u, v, h, du, dv, r] of [[-6.3, -10.6, 12.95, -.1, -1, .86], [-8.6, -7.4, 12.9, -1, -.1, .86], [3.45, -9.8, 13.55, 0, -1, .88], [10.6, -9.7, 12.95, .2, -1, .8], [11.9, -8.5, 12.9, .9, -.4, .7], [10.9, 1.5, 13.85, 1, 0, .76], [10.8, -1.9, 13.9, 1, 0, .76], [9.2, 11.1, 12.53, 0, 1, .86], [12, 7.8, 12.8, .9, .3, .72], [-6.3, 10.9, 12.43, 0, 1, .85], [-9.6, 7.4, 12.33, -1, 0, .84]]) skylight(k, u, v, h, du, dv, r);
    for (const [u, v, y] of [[11.8, 5.2, 13], [12.4, 9.4, 12.4], [-9.4, 9.6, 12.3]]) k.cyl(...G.at(u, v), .09, .09, y - .5, y + .6, '#4b4f53', { seg: 6 });
  }
  const eave = k.lod > 1 ? [] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11];
  for (const i of eave) { const e = side(EAVE[(i + 1) % 12], EAVE[i]); slab(k, e, 0, e.L, -.3, .06, LOW - .2, LOW + .03, '#4a4d50', { bottom: true }); }
  for (const [u, v] of [[-1.8, -11.9], [1.7, -11.9], [5.2, -11.8]]) dormer(k, u, v, 0, -1, 11.55, 1.6, 2.5, 2.85);
  for (const v of [-3.5, .1, 3.7]) dormer(k, 13.7, v, 1, 0, 11.45, 1.6, 2.4, 3.1);
  return f;
}
function lantern(k, ring) {
  const over = inset(ring, -.62), F = ring.map((p, i) => [p, ring[(i + 1) % 8]]);
  const c = G.at(1.55, -.05), crown = inset(ring, 5.35), at = (p, y) => [p[0], y, p[1]];
  k.loft(over, 17.42, crown, 20.62, SLATE, SURF.SLATE);
  k.loft(crown, 20.62, crown.map(() => c), 21.55, SLATE, SURF.SLATE);
  for (let i = 0; i < 8; i++) if (k.lod < 2) beam(k, at(over[i], 17.45), at(crown[i], 20.66), .15, RIDGE);
  for (const [a, b] of F) {
    const f = side([0, 0], [1, 0]), g = { ...f };
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
    Object.assign(g, { a, b, L, u, n, rot: Math.atan2(u[1], u[0]), at: (s, d = 0) => [a[0] + u[0] * s + n[0] * d, a[1] + u[1] * s + n[1] * d] });
    if (k.lod) { k.wall(a, b, 15, 17.45, { wall: TIMBER, glass: GLASS, bay: .8, floor: 2.4, win: [.6, .68], recess: .1, bars: [0, 0], refl: .3 }); if (k.lod > 1) continue; }
    const m = L / 2, W = Math.min(4.1, L - 1.7), s0 = m - W / 2, s1 = m + W / 2, w = W / 5;
    if (!k.lod) {
      k.wall(a, g.at(s0), 15, 17.45, { wall: PANEL, finish: SURF.SLATE, blank: true }); k.wall(g.at(s1), b, 15, 17.45, { wall: PANEL, finish: SURF.SLATE, blank: true });
      for (let i = 0; i < 5; i++) opening(k, g, s0 + i * w, s0 + (i + 1) * w, 15, 17.45, { c: s0 + (i + .5) * w, w: w * .7, sill: 15.45, spring: 16.62, rise: w * .35, kind: 'round', depth: .16, fill: { ...LIGHT, bars: [0, 0], wall: TIMBER }, colour: TIMBER, soffit: TIMBER, finish: 0, seg: 5 });
      for (const [p, q] of [[.16, s0 - .06], [s1 + .06, L - .16]]) for (const t of [0, 1]) beam(k, xyz(g, t ? p : q, .05, 15.35), xyz(g, t ? q : p, .05, 17.1), .13, TIMBER);
    }
    for (const s of [.07, s0, s1, L - .07]) slab(k, g, s - .09, s + .09, 0, .12, 15.05, 17.35, TIMBER);
    slab(k, g, 0, L, 0, .14, 15.02, 15.32, TIMBER, { bottom: true }); slab(k, g, 0, L, 0, .16, 17.08, 17.4, TIMBER, { bottom: true });
    const i = F.findIndex(q => q[0] === a), o = [over[i], over[(i + 1) % 8]];
    k.poly([at(o[0], 17.22), at(o[1], 17.22), at(o[1], 17.44), at(o[0], 17.44)], RIDGE, 0, [n[0], 0, n[1]]);
    k.poly([at(a, 17.24), at(b, 17.24), at(o[1], 17.22), at(o[0], 17.22)], '#6b625a', 0, [0, -1, 0]);
  }
  for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const q = (s, d, y) => G.P(1.55 + du * d - dv * s, -.05 + dv * d + du * s, y), N = G.dir(du, dv);
    k.poly([q(-.7, 1.75, 20.75), q(.7, 1.75, 20.75), q(0, 1.75, 21.75)], '#4d4a48', 0, [N[0], 0, N[1]]);
    for (const g of [-1, 1]) { const S = G.dir(-dv * g, du * g); k.poly([q(g * .84, 1.9, 20.62), q(0, 1.9, 21.86), q(0, 0, 21.5), q(g * .3, .3, 21.2)], SLATE, SURF.SLATE, [S[0] * 1.3, 1, S[1] * 1.3]); if (!k.lod) beam(k, q(g * .84, 1.9, 20.62), q(0, 1.9, 21.86), .09, RIDGE); }
  }
  k.cyl(...c, .16, .02, 21.4, 22.5, RIDGE, { seg: 6 });
}

function turret(k, T, south) {
  const w = world(T), ring = south ? [0, 1, 2, 3] : [0, 1, 2, 3];
  const faces = ring.slice(0, 3).map(i => south ? side(T[i], T[i + 1]) : side(T[i + 1], T[i]));
  if (k.lod > 1) k.prism(w, 0, 8.7, { wall: BRICK, finish: SURF.BRICK, glass: GLASS, bay: 2.3, floor: 4.3, win: [.4, .55], recess: .2, bars: [1, 0] }, false);
  else for (const f of faces) {
    storeys(k, f, 8.7, [f.L / 2], [f.L / 2], { w: .5, gap: .24, sill: 4.75, crown: 7.15, arch: false, lw: .56 });
    corbels(k, f, 8.75, { step: .4 });
  }
  const line = T.slice(0, 4), mid = south ? [-11.4, 5.3] : [-11.1, -6.3];
  const pull = (p, t) => [p[0] + (mid[0] - p[0]) * t, p[1] + (mid[1] - p[1]) * t], push = p => [p[0] + (p[0] - mid[0]) * .06, p[1] + (p[1] - mid[1]) * .06];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [line[i], line[i + 1]], A = push(a), B = push(b);
    slope(k, [G.P(...A, 8.72), G.P(...B, 8.72), G.P(...pull(b, .27), 10.25), G.P(...pull(a, .27), 10.25)]);
    if (k.lod < 2) {
      const n = G.dir(mid[0] - (a[0] + b[0]) / 2, mid[1] - (a[1] + b[1]) / 2);
      k.poly([G.P(...pull(a, .27), 9.6), G.P(...pull(b, .27), 9.6), G.P(...pull(b, .27), 10.25), G.P(...pull(a, .27), 10.25)], '#4a4d50', 0, [n[0], 0, n[1]]);
      beam(k, G.P(...B, 8.76), G.P(...pull(b, .27), 10.28), .11, RIDGE);
    }
  }
  k.cap(world([...line.map(p => pull(p, .27)), pull(mid, 0)]), k.lod > 1 ? 10.2 : 9.6, DECK, SURF.MEMBRANE);
  if (!k.lod) for (const [u, v] of south ? [[-12.6, 6.4], [-12.4, 7.7]] : [[-12.4, -7.3], [-12.3, -8.6]]) { G.box(k, u - .45, u + .45, v - .45, v + .45, 9.6, 10.75, '#b9bcbd'); k.cyl(...G.at(u, v), .34, .34, 10.75, 10.79, '#3c4043', { seg: 10 }); }
}

function front(k) {
  const V0 = -6.3, V1 = 5.3, U = -16.9, m = (V0 + V1) / 2, f = side([U, V0], [U, V1]), L = f.L, c = L / 2, top = 10.2, peak = 15.75, N = [f.n[0], 0, f.n[1]], P = (s, y, d = 0) => xyz(f, s, d, y);
  const back = -5.6;
  for (const [v, g] of [[V0, -1], [V1, 1]]) {
    const a = [U, v], b = [-11.2, v], w = g < 0 ? side(b, a) : side(a, b);
    k.wall(w.at(0), w.at(w.L), 0, top, { wall: BRICK, finish: SURF.BRICK, blank: true });
    if (!k.lod) slab(k, w, g < 0 ? w.L - 1.45 : 0, g < 0 ? w.L : 1.4, 0, .1, 3.5, 3.72, STONE, stone);
    const e = v + g * .32, r = [[U + .4, e, top - .25], [U + .4, m, 15.3], [back, m, 15.3], [back, e, top - .25]], n = G.dir(0, g * 5.1);
    k.poly(r.map(q => G.P(...q)), SLATE, SURF.SLATE, [n[0], 6, n[1]]);
    if (k.lod < 2) { slab(k, w, 0, w.L, 0, .3, top - .5, top - .22, '#4a4d50', { bottom: true }); dormer(k, -13.7, v - g * 1.35, 0, g, 11.35, 1.25, 2.2, 2.4); }
  }
  if (k.lod < 2) beam(k, G.P(U + .4, m, 15.34), G.P(back, m, 15.34), .16, RIDGE);
  if (k.lod > 1) {
    k.poly([P(0, 0), P(L, 0), P(L, top), P(c, peak), P(0, top)], BRICK, SURF.BRICK, N);
    for (const s of [-2.75, 0, 2.75]) k.poly([P(c + s - 1.05, 0, .05), P(c + s + 1.05, 0, .05), P(c + s + 1.05, 2.8, .05), P(c + s, 4.35, .05), P(c + s - 1.05, 2.8, .05)], '#3d2a20', 0, N);
    return k.poly([P(c - 1.2, 8.9, .05), P(c + 1.2, 8.9, .05), P(c, 11, .05)], GLASS, 0, N);
  }
  const doors = [-2.75, 0, 2.75].map(s => ({ c: c + s, w: 2.15, sill: .16, spring: 2.7, rise: 1.85, kind: 'point', depth: .95, seg: 12 }));
  zone(k, f, 0, L, 0, 5.6, doors);
  const small = [-1.72, -1.02, 1.02, 1.72].map(s => ({ c: c + s, w: .46, sill: 6.15, spring: 7.12, rise: .42, kind: 'point', depth: .25, fill: { ...LIGHT, bars: [0, 0] } }));
  zone(k, f, 0, L, 5.6, 8.2, small);
  k.poly([P(0, 8.2), P(L, 8.2), P(L, top), P(c, peak), P(0, top)], BRICK, SURF.BRICK, N);
  k.poly([P(0, top, -.4), P(L, top, -.4), P(c, peak, -.4)], BRICK, SURF.BRICK, N.map(v => -v));
  for (const g of [-1, 1]) {
    const e = g * L / 2;
    beam(k, P(c + e * 1.045, top - .2, -.12), P(c, peak + .06, -.12), .34, '#6d6155', { finish: SURF.LIMESTONE });
    if (!k.lod) for (const [d, y, w] of [[.08, -.52, .22], [.15, -.34, .16]]) beam(k, P(c + e * .985, top + y, d), P(c, peak + y - .12, d), w, DARK, { finish: SURF.BRICK });
    slab(k, f, c + e - (g > 0 ? .55 : .18), c + e + (g > 0 ? .18 : .55), 0, .3, top - .95, top - .12, DARK, { ...brick, bottom: true });
    slab(k, f, c + e - (g > 0 ? .62 : .24), c + e + (g > 0 ? .24 : .62), -.3, .36, top - .12, top + .12, '#6d6155', stone);
    slab(k, f, c + e - (g > 0 ? .75 : 0), c + e + (g > 0 ? 0 : .75), 0, .16, 0, top - .95, BRICK, brick);
    slab(k, f, c + e - (g > 0 ? .8 : .03), c + e + (g > 0 ? .03 : .8), 0, .24, 0, .55, GRANITE, { finish: SURF.GRANITE });
    slab(k, f, g > 0 ? c + 4 : 0, g > 0 ? L : c - 4, 0, .2, 2.72, 2.95, STONE, stone);
  }
  for (const o of doors) hood(k, f, o, .26, .09, DARK, { seg: 12, key: .36 });
  for (const o of small) { hood(k, f, o, .13, .05, DARK, { seg: 6 }); slab(k, f, o.c - .13, o.c + .13, 0, .12, o.spring + o.rise + .04, o.spring + o.rise + .26, STONE, stone); }
  for (const s of [-4.12, -1.375, 1.375, 4.12]) {
    slab(k, f, c + s - .36, c + s + .36, -.9, .14, 2.5, 2.78, STONE, stone);
    slab(k, f, c + s - .34, c + s + .34, -.9, .12, 0, .42, GRANITE, { finish: SURF.GRANITE });
  }
  slab(k, f, c - 3.9, c + 3.9, 0, .2, 5.42, 5.68, STONE, stone);
  for (const s of [-3.4, -1.15, 1.15, 3.4]) slab(k, f, c + s - .16, c + s + .16, 0, .14, 5.18, 5.42, STONE, stone);
  hood(k, f, { c, w: 6.7, spring: 6.75, rise: 5.45, kind: 'point' }, .32, .12, DARK, { seg: 18, key: .4 });
  for (const g of [-1, 1]) slab(k, f, c + g * 3.51 - .24, c + g * 3.51 + .24, 0, .16, 6.51, 6.79, STONE, stone);
  const tri = (r, n = 5) => { const V = [0, 1, 2].map(i => { const a = Math.PI / 2 + i * Math.PI * 2 / 3; return [Math.cos(a) * r, Math.sin(a) * r]; }), R = r * 2.1, out = []; for (let i = 0; i < 3; i++) { const p = V[i], q = V[(i + 1) % 3], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, l = Math.hypot(mx, my), h = Math.hypot(p[0] - q[0], p[1] - q[1]) / 2, e = Math.sqrt(R * R - h * h), o = [mx - mx / l * e, my - my / l * e], t0 = Math.atan2(p[1] - o[1], p[0] - o[0]); let t1 = Math.atan2(q[1] - o[1], q[0] - o[0]); if (t1 < t0) t1 += Math.PI * 2; for (let j = 0; j < n; j++) out.push([o[0] + Math.cos(t0 + (t1 - t0) * j / n) * R, o[1] + Math.sin(t0 + (t1 - t0) * j / n) * R]); } return out; };
  const y = 9.62, put = (q, d) => P(c - q[0], y + q[1], d), a = tri(1.5), b = tri(1.27);
  k.poly(b.map(q => put(q, .03)), '#4d636a', SURF.LEADED, N);
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length, e = [a[j][1] - a[i][1], a[i][0] - a[j][0]], M = [-f.u[0] * e[0], e[1], -f.u[1] * e[0]];
    k.poly([put(a[i], .16), put(a[j], .16), put(b[j], .16), put(b[i], .16)], STONE, SURF.LIMESTONE, N);
    k.poly([put(a[i], 0), put(a[j], 0), put(a[j], .16), put(a[i], .16)], STONE, SURF.LIMESTONE, M);
    k.poly([put(b[i], .03), put(b[j], .03), put(b[j], .16), put(b[i], .16)], STONE, SURF.LIMESTONE, M.map(v => -v));
  }
  if (!k.lod) {
    const t = tri(.62, 1);
    for (let i = 0; i < 3; i++) { const p = [-t[i][0], -t[i][1]], q = [-t[(i + 1) % 3][0], -t[(i + 1) % 3][1]]; beam(k, put(p, .06), put(q, .06), .08, '#2d3a35'); beam(k, put(p, .06), put([p[0] * 1.7, p[1] * 1.7], .06), .07, '#2d3a35'); }
  }
  for (const o of doors) {
    const s0 = o.c - 1.08, s1 = o.c + 1.08, D = -.95;
    k.wall(f.at(s0, D), f.at(s1, D), .1, 4.7, WOOD);
    k.wall(f.at(s0 + .12, D + .04), f.at(s1 - .12, D + .04), 2.62, 4.6, { wall: WOOD, glass: '#54463a', bay: .64, floor: 1.98, win: [.82, .9], recess: .05, bars: [0, 1], refl: .25 });
    if (k.lod) continue;
    slab(k, f, s0, s1, D, D + .14, 2.42, 2.62, '#7a492f', { bottom: true });
    for (const g of [-1, 1]) {
      const w = o.c + g * .53;
      slab(k, f, w - .5, w + .5, D, D + .07, .16, 2.42, '#75442b');
      k.wall(f.at(w - .36, D + .09), f.at(w + .36, D + .09), 1.05, 2.28, { wall: '#5d3521', glass: '#3a3f3e', bay: .72, floor: 1.23, win: [.86, .9], recess: .04, bars: [1, 1], refl: .3 });
      slab(k, f, w - .36, w + .36, D, D + .1, .32, .92, '#5d3521');
      slab(k, f, o.c + g * .1 - .02, o.c + g * .1 + .02, D, D + .16, 1.05, 1.35, '#b08d4c');
    }
    slab(k, f, s0 + .02, s1 - .02, D, .04, 0, .185, GRANITE, { finish: SURF.GRANITE });
  }
  slab(k, f, c - 4.4, c + 4.4, 0, .55, 0, .14, GRANITE, { finish: SURF.GRANITE });
}

function build(k) {
  const far = k.lod > 1, north = side([14.9, -12.6], [-11.1, -13]), south = side([-11.5, 12.6], [14.5, 13.2]), east = side([14.5, 13.2], [14.9, -12.6]);
  const spec = { wall: BRICK, finish: SURF.BRICK, glass: GLASS, bay: 3.7, floor: 5.3, win: [.5, .6], recess: .2, bars: [1, 0] };
  if (far) k.prism(world(WALL), 0, LOW, spec, false);
  else {
    const L = north.L, seven = Array.from({ length: 7 }, (_, i) => L * (i + .5) / 7);
    storeys(k, north, LOW, seven, seven); corbels(k, north, LOW - .1);
    const door = { c: 24.6, w: 1.5, sill: .12, spring: 2.6, depth: .4, fill: { wall: '#2c2a29', glass: '#20262a', win: [.5, .5], bars: [0, 0], refl: .2 } };
    storeys(k, south, LOW, [18, 21.3, 24.2], [17.9, 21.2], { sill: 5, crown: 7.6, arch: false, extra: [door] }); corbels(k, south, LOW - .1, { a: 11.5 });
    storeys(k, east, LOW, [6.9, 12.9, 18.9], [3.4, 6.9, 12.9, 18.9], { w: .95, gap: .4, crown: 8.7 }); corbels(k, east, LOW - .1);
    for (const f of [side([-11.1, -13], [-11.1, -10.3]), side([-11.4, 9.8], [-11.5, 12.6])]) { storeys(k, f, LOW, [f.L / 2], [f.L / 2], { w: .62, gap: .26, arch: false, lw: .66 }); corbels(k, f, LOW - .1); }
  }
  lantern(k, roof(k));
  turret(k, TURRETS[0], false); turret(k, TURRETS[1], true);
  front(k);
  G.box(k, 13.5, 14.75, -8.2, -6.9, LOW - .6, 13.7, BRICK, brick);
  if (!far) { G.box(k, 13.36, 14.9, -8.34, -6.76, 13.4, 13.72, DARK, { ...brick, bottom: true }); k.pyramid(world([[13.36, -8.34], [14.9, -8.34], [14.9, -6.76], [13.36, -6.76]]), 13.72, 14.5, SLATE, SURF.SLATE); }
  G.box(k, .7, 3.1, 13, 18.1, 0, 7.6, BRICK, brick);
  if (far) return;
  const deck = [side([3.1, 18.1], [3.1, 13.2]), side([.7, 18.1], [3.1, 18.1])];
  G.box(k, .6, 3.2, 13.1, 18.2, 7.6, 7.74, '#a08a5e', { bottom: true });
  for (const f of deck) ironRail(k, f, 0, f.L, -.05, 7.74, 1.05);
  if (k.lod) return;
  k.wall(deck[0].at(1, .02), deck[0].at(3.6, .02), 4.4, 6.6, { wall: '#6f5b3f', glass: GLASS, bay: 1.3, floor: 2.2, win: [.7, .8], recess: .1 });
  for (const [a, b] of [[[-16.7, -6.5], [-16.7, -11.6]], [[-16.7, -11.6], [-14.8, -13.2]], [[-14.8, -13.2], [-11.4, -13.4]]]) {
    const f = side(b, a);
    slab(k, f, 0, f.L, -.09, .09, 0, .16, GRANITE, { finish: SURF.GRANITE }); ironRail(k, f, 0, f.L, 0, .14, 1.05);
  }
  for (const [u, v, r] of [[-15.9, -8.9, .6], [-15.6, -10.4, .62], [-14.4, -11.7, .6], [-13, -11.9, .66], [-11.9, -12.6, .4]]) k.dome(...G.at(u, v), r, 0, r * 1.4, '#4c6a3c', { seg: 9, rings: 4, finish: SURF.GRASS });
}

const OUT = world([[-16.9, -6.3], [-15.4, -6.3], [-15.3, -8.3], [-13.6, -10.3], [-11.3, -10.3], [-11.3, -13.2], [15.1, -12.8], [14.7, 13.4], [3.1, 13.3], [3.1, 18.1], [.7, 18.1], [.7, 13.2], [-11.7, 12.8], [-11.7, 9.8], [-14, 9.8], [-15.6, 7.6], [-15.6, 5.3], [-16.9, 5.3]]);
export const concordChurch = [{ name: 'Concord Baptist Church', home: 'southend', wide: true, ghost: true, outline: [OUT], height: 22.5, error: [.12, .7, 3], build }];
