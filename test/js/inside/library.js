import { TRIM, rng } from './kit.js';
import * as art from './library-art.js';
import { buildJohnson, johnsonShots } from './library-johnson.js';

const { hypot, sin, cos, min, max, floor, PI, abs, sqrt } = Math, TAU = PI * 2;
const SIENA = '#cda153', SIENA2 = '#b58842', IVORY = '#e9e0cc', CREAM = '#e8dcc2', STONE = '#d9ccb2', SAND = '#cfc0a6', PINK = '#d8bfae', WHITE = '#f2eee4', OAK = '#8a5628', OAKD = '#5f3718', BRASS = '#b08438', BLACK = '#17140f', GILT = '#c79a3c', VERONA = '#c9776a', LEVANTO = '#5a2a26', GRANITE = '#b5a88f', GREEN = '#0b8f4a';
const F2 = 5.6, F3 = 13.2, LAND = 2.9, BX = -7.4, R = 6.5, SPRING = 14.3, BAY = 4.77;
const MET = { kind: 'metal', gloss: .7 }, MAR = { kind: 'marble', scale: 1.5, gloss: .35 }, STO = { kind: 'ashlar', scale: .45, gloss: .06 }, OAKS = { kind: 'wood', gloss: .3 };

const JOHNSON = ['Link', 'Boylston Hall west', 'Boylston Hall centre', 'Boylston Hall east', 'Ground west', 'Ground east', 'Mezzanine west', 'Mezzanine east', 'Upper floor west', 'Upper floor east', 'Upper north wall', 'Deferrari Hall'];
const BATES = ['Bates north', 'Bates middle', 'Bates south'];
export function around(x, y, z) {
  if (x < -56.7) return x > -72 ? ['Courtyard', ...JOHNSON] : JOHNSON;
  if (y > 12.4) return ['Sargent Gallery', 'Sargent stair'];
  if (y > 5 && x < -21.9 && z < -8.8) return ['Sargent stair', 'Sargent Gallery', 'Venetian lobby', 'Stair corridor'];
  if (y > 5 && x > -14.3) return [...BATES, ...(abs(z) < 16 ? ['Stair corridor'] : []), ...(abs(z) < 5 ? ['Grand stair'] : []), ...(abs(z - 19) < 5 ? ['Abbey Room'] : [])];
  if (y > 5 && z > 14.4) return ['Abbey Room', 'Pompeian lobby', 'Stair corridor', 'Bates south'];
  if (y > 1 || x < -20.4 && x > -33 && abs(z) < 8.5) return ['Grand stair', 'Stair corridor', 'Pompeian lobby', 'Venetian lobby', 'Lobby', ...(x < -20 ? ['Vestibule'] : []), 'Bates middle', 'Sargent stair', ...(z > 4 ? ['Abbey Room'] : [])];
  if (x > -20.4 && abs(z) < 7.7) return ['Vestibule', 'Lobby', 'Grand stair', 'North passage', 'South passage', 'Stair corridor'];
  if (x > -26) return ['North passage', 'South passage', 'Lobby', 'Courtyard'];
  return ['Courtyard', 'North passage', 'South passage', 'Link', 'Boylston Hall east'];
}
let shown = '', group = null;
export function view(x, y, z) {
  const on = globalThis.boston?.inside?.on; if (on?.place.id !== 'library') return false;
  const list = around(x, y, z), key = list.join(); if (key === shown && group === on.group) return false;
  shown = key; group = on.group; let i = 0;
  for (const o of group.children) { if (o.userData.room) o.visible = list.includes(o.name); else if (o.name === 'Sign') o.visible = list.includes(on.kit.signs[i++].room); }
  return false;
}
export const hide = [];

export function surf(k, nu, nv, fn, toward, col, o = {}) {
  const r = k.r, ids = [], e = 1e-3, P = (u, v) => fn(u, v);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = P(u, v), a = P(min(1, u + e), v), b = P(max(0, u - e), v), c = P(u, min(1, v + e)), d = P(u, max(0, v - e)), A = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], B = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const l = hypot(...n), t = typeof toward === 'function' ? toward(u, v, p) : toward, w = [t[0] - p[0], t[1] - p[1], t[2] - p[2]];
    if (l < 1e-10) { const q = hypot(...w) || 1; n = w.map(x => x / q); } else { const s = n[0] * w[0] + n[1] * w[1] + n[2] * w[2] < 0 ? -l : l; n = n.map(x => x / s); }
    const [c0, m] = k.style(typeof col === 'function' ? col(u, v, p) : col, o), uv = o.map ? o.map(u, v, p) : [p[0] + p[2], p[1]];
    ids.push([o.flat ? [uv, m] : r.vertex(k.P(p), k.N(n), uv[0], uv[1], c0, m), p, n]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    let A = ids[j * (nu + 1) + i], B = ids[j * (nu + 1) + i + 1], C = ids[(j + 1) * (nu + 1) + i + 1], D = ids[(j + 1) * (nu + 1) + i];
    if (o.flat) { const c0 = k.style(typeof col === 'function' ? col((i + .5) / nu, (j + .5) / nv, fn((i + .5) / nu, (j + .5) / nv)) : col, o)[0], q = [A, B, C, D].map(v => [r.vertex(k.P(v[1]), k.N(v[2]), v[0][0][0], v[0][0][1], c0, v[0][1]), v[1], v[2]]); [A, B, C, D] = q; }
    const tri = (a, b, c) => { const u = [b[1][0] - a[1][0], b[1][1] - a[1][1], b[1][2] - a[1][2]], v = [c[1][0] - a[1][0], c[1][1] - a[1][1], c[1][2] - a[1][2]], q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (hypot(...q) < 1e-9) return; const s = q[0] * (a[2][0] + b[2][0] + c[2][0]) + q[1] * (a[2][1] + b[2][1] + c[2][1]) + q[2] * (a[2][2] + b[2][2] + c[2][2]); s > 0 ? r.i.push(a[0], b[0], c[0]) : r.i.push(a[0], c[0], b[0]); };
    tri(A, B, C); tri(A, C, D);
  }
}
export function shell(k, x0, z0, x1, z1, y0, y1, col, o = {}) {
  const f = (a, b, q) => q !== null && k.wall(a, b, y0, y1, q?.col || col, { ...o.all, ...q });
  f([x0, z0], [x1, z0], o.n); f([x1, z0], [x1, z1], o.e); f([x1, z1], [x0, z1], o.s); f([x0, z1], [x0, z0], o.w);
}
const ring = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function coffers(k, x0, z0, x1, z1, y, nx, nz, w, deep, col, o = {}) {
  const dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, S = { gloss: .05, seg: .9, ...o }, holes = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) holes.push([x0 + i * dx + w / 2, z0 + j * dz + w / 2, x0 + (i + 1) * dx - w / 2, z0 + (j + 1) * dz - w / 2]);
  k.poly(ring(x0, z0, x1, z1), y, false, col, { ...S, holes: holes.map(h => ring(...h)) });
  const pit = (a, b, c, d, lo, hi, q) => { k.quad([a, lo, b], [c, lo, b], [c, hi, b], [a, hi, b], q, { ...S, n: [0, 0, 1] }); k.quad([a, lo, d], [c, lo, d], [c, hi, d], [a, hi, d], q, { ...S, n: [0, 0, -1] }); k.quad([a, lo, b], [a, lo, d], [a, hi, d], [a, hi, b], q, { ...S, n: [1, 0, 0] }); k.quad([c, lo, b], [c, lo, d], [c, hi, d], [c, hi, b], q, { ...S, n: [-1, 0, 0] }); };
  for (const [a, b, c, d] of holes) {
    const t = min(c - a, d - b) * .13; pit(a, b, c, d, y, y + deep * .5, o.side || col);
    k.poly(ring(a, b, c, d), y + deep * .5, false, o.step || col, { ...S, holes: [ring(a + t, b + t, c - t, d - t)] }); pit(a + t, b + t, c - t, d - t, y + deep * .5, y + deep, o.side || col); k.poly(ring(a + t, b + t, c - t, d - t), y + deep, false, o.back || col, S);
    if (o.boss) { const cx = (a + c) / 2, cz = (b + d) / 2; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; k.sphere(cx + cos(q) * .2, y + deep - .02, cz + sin(q) * .2, .11, o.boss, { n: 6, rings: 4, squash: .6 }); } k.sphere(cx, y + deep - .05, cz, .12, o.boss, { n: 8, rings: 4 }); }
  }
}
export function globe(k, x, y, z, r = .16, glow = 5) { k.sphere(x, y, z, r, '#ffe6bd', { glow, rings: r < .13 ? 5 : 7, n: r < .13 ? 8 : 12 }); }
function stand(k, x, y, z, h = 1.9, r = .2) {
  const s = h / 1.9; k.lathe(x, y, z, [[.33, 0], [.33, .06], [.26, .1], [.3, .2], [.2, .3], [.12, .36], [.19, .46], [.1, .56], [.17, .66], [.08, .76], [.14, .86], [.07, .96], [.12, 1.05], [.06, 1.14], [.1, 1.22], [.055, 1.3], [.07, 1.42], [.2, 1.5], [.21, 1.55], [.1, 1.57]].map(([a, b]) => [a * s, b * s]), BLACK, { n: 14, smooth: true, gloss: .6 });
  globe(k, x, y + 1.57 * s + r * .92, z, r); k.post(x, z, .3 * s, y, y + h);
}
export function corinth(k, x, y, z, h, r, col, o = {}) {
  const cap = o.cap || IVORY; k.box(x, y, z, r * 2.8, r * .5, r * 2.8, o.base || cap, { gloss: .2 }); k.lathe(x, y + r * .5, z, [[r * 1.35, 0], [r * 1.35, r * .2], [r * 1.12, r * .34], [r * 1.2, r * .5], [r * 1.02, r * .6]], o.base || cap, { n: 18, gloss: .2, smooth: true });
  const y0 = y + r * 1.1, y1 = y + h - r * 2.4; k.lathe(x, y0, z, [[r, 0], [r * .98, (y1 - y0) * .35], [r * .86, y1 - y0]], col, { n: 20, kind: 'marble', scale: 3, gloss: .5, seg: .7, ...o.look });
  k.lathe(x, y1, z, [[r * .86, 0], [r * .98, r * .1], [r * .88, r * .22], [r * .95, r * 1.1], [r * 1.25, r * 1.9]], cap, { n: 16, smooth: true });
  for (let t = 0; t < 2; t++) for (let i = 0; i < 8; i++) { const a = (i + t * .5) / 8 * TAU, c = cos(a), s = sin(a), b = y1 + r * (.22 + t * .7), q = r * (.95 + t * .06), w = r * .3; k.quad([x + c * q - s * w, b, z + s * q + c * w], [x + c * q + s * w, b, z + s * q - c * w], [x + c * q * 1.16 + s * w, b + r * .72, z + s * q * 1.16 - c * w], [x + c * q * 1.16 - s * w, b + r * .72, z + s * q * 1.16 + c * w], cap, { toward: [x + c * 9, b, z + s * 9] }); k.sphere(x + c * q * 1.2, b + r * .74, z + s * q * 1.2, r * .2, cap, { n: 5, rings: 3 }); }
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.sphere(x + a * r * .95, y1 + r * 1.72, z + b * r * .95, r * .27, cap, { n: 7, rings: 4 }); k.box(x, y + h - r * .5, z, r * 2.7, r * .5, r * 2.7, cap, { bottom: true });
}
const sign4 = (k, axis, at, s0, s1, y0, y1, face, px, draw, o) => { const P = (s, y) => axis === 'x' ? [at, y, s] : [s, y, at], [a, b] = (axis === 'x' ? face < 0 : face > 0) ? [s0, s1] : [s1, s0]; k.sign(P(a, y0), P(b, y0), P(b, y1), P(a, y1), px, draw, o); };
const panel = (k, axis, at, s, y0, y1, w, face, col, frame, o = {}) => { const b = (c, d, h, l, y, e) => axis === 'x' ? k.box(at + face * e / 2, y, c, e, h, d, l, { gloss: .3, ...o }) : k.box(c, y, at + face * e / 2, d, h, e, l, { gloss: .3, ...o }); const t = o.t || .09; b(s, w, t, frame, y0, .05); b(s, w, t, frame, y1 - t, .05); b(s - w / 2 + t / 2, t, y1 - y0, frame, y0, .05); b(s + w / 2 - t / 2, t, y1 - y0, frame, y0, .05); if (col) b(s, w - t * 2.6, y1 - y0 - t * 2.6, col, y0 + t * 1.3, .025); };
function slab(k, x, y, z, w, d, col, o = {}) { k.box(x, y, z, w, .012, d, col, { gloss: .35, kind: 'marble', scale: 4, skip: 'nsew', ...o }); }
const gap = (k, x0, z0, x1, z1, y, col = IVORY) => k.ground(ring(x0, z0, x1, z1), y, col, { ...MAR });

export function groin(k, axis, s0, s1, c, hw, y, rise, bays, col, o = {}) {
  const N = o.n || 22, L = s1 - s0, P = (s, t, h) => axis === 'x' ? [s, h, c + t] : [c + t, h, s];
  for (const [b0, b1] of bays) { const m = (b0 + b1) / 2, q = (b1 - b0) / 2, cr = o.cross ?? q;
    surf(k, 14, N, (u, v) => { const s = m - q * cos(u * PI), t = -hw * cos(v * PI), f = y + rise * sin(v * PI), g = y + cr * sin(u * PI); return P(s, t, max(f, g)); }, (u, v, p) => axis === 'x' ? [p[0] + (m - p[0]) * .3, y - 2, c] : [c, y - 2, p[2] + (m - p[2]) * .3], typeof col === 'function' ? (u, v, p) => col(u, v, p, y + rise * sin(v * PI) >= y + cr * sin(u * PI)) : col, { kind: 'plaster', flat: typeof col === 'function', ...o }); }
}
const sail = (k, x, z, hx, hz, y, col, o = {}) => { const Q = hx * hx + hz * hz; surf(k, 14, 14, (u, v) => { const a = -hx * cos(u * PI), b = -hz * cos(v * PI); return [x + a, y + sqrt(max(0, Q - a * a - b * b)), z + b]; }, [x, y - 1, z], col, { kind: 'plaster', flat: typeof col === 'function', ...o }); };
const barrel = (k, axis, s0, s1, c, hw, y, rise, col, o = {}) => surf(k, max(1, Math.ceil((s1 - s0) / .7)), o.n || 20, (u, v) => { const s = s0 + (s1 - s0) * u, t = -hw * cos(v * PI), h = y + rise * sin(v * PI); return axis === 'x' ? [s, h, c + t] : [c + t, h, s]; }, (u, v, p) => axis === 'x' ? [p[0], y - 1, c] : [c, y - 1, p[2]], col, o);
const rib = (k, axis, s, w, c, hw, y, rise, th, col, o = {}) => {
  barrel(k, axis, s - w / 2, s + w / 2, c, hw - th, y, rise - th, col, o);
  for (const f of [-1, 1]) surf(k, 1, o.n || 20, (u, v) => { const h = hw - th * (1 - u), t = -h * cos(v * PI), e = y + (rise - th * (1 - u)) * sin(v * PI), a = s + f * w / 2; return axis === 'x' ? [a, e, c + t] : [c + t, e, a]; }, (u, v, p) => axis === 'x' ? [p[0] + f * 9, p[1], p[2]] : [p[0], p[1], p[2] + f * 9], o.side || col, o);
};
const TESS = (p, q) => { const n = floor(p * 9) + floor(q * 9) * 57, f = sin(n * 12.9898) * 43758.5453; return f - floor(f); };

function lobby(k) {
  const X0 = -20.4, X1 = -7.1, Z = 7.6, P = [-11.533, -15.967], bays = [[-10.883, -7.1], [-15.317, -12.183], [-20.4, -16.617]], S = 2.7, IN = 3.05, OUT = 4.35, mosaic = '#e7dabb';
  k.room('Vestibule', () => {
    const pk = { kind: 'marble', scale: 1.4, gloss: .35 }, a = -.9, b = -6.3; k.ground(ring(b, -Z, a, Z), 0, PINK, { ...pk, scale: 1.1 });
    const dz = [-4.77, 0, 4.77]; shell(k, b, -Z, a, Z, 0, 5.2, PINK, { all: pk, e: { holes: dz.map(d => ({ s: d + Z, w: 2.4, y0: 0, y1: 3.45, arch: true, deep: .5, shut: true, window: { bars: [4, 6], col: '#2c241c', t: .06, day: .8 }, trim: { w: .22, d: .08, col: '#e5c4b4' } })) }, w: { holes: dz.map(d => ({ s: Z - d, w: 2.0, y0: 0, y1: 3.1, deep: .8, trim: { w: .26, d: .08, col: '#e5c4b4' } })) }, s: { holes: [{ s: 2.7, w: 1.9, y0: .9, y1: 3.9, arch: true, deep: .85, shut: true }] }, n: { holes: [{ s: 2.7, w: 1.9, y0: .9, y1: 3.9, arch: true, deep: .85, shut: true }] } });
    for (const s of [-1, 1]) k.quad([-4.6, .9, s * (Z + .85)], [-2.6, .9, s * (Z + .85)], [-2.6, 3.9, s * (Z + .85)], [-4.6, 3.9, s * (Z + .85)], '#c49a88', { ...pk, n: [0, 0, -s] });
    barrel(k, 'z', -Z, Z, (a + b) / 2, 2.7, 3.55, 1.65, PINK, { ...pk, kind: 'plaster' }); for (const z of [-2.4, 2.4, -7.3, 7.3]) rib(k, 'z', z, .5, (a + b) / 2, 2.7, 3.55, 1.65, .12, '#e8c9ba', { gloss: .2 });
    k.sweep([[a, -Z], [a, Z], [b, Z], [b, -Z]], 3.55, TRIM.crown.map(p => [p[0] * .6, p[1] * .6]), '#e8c9ba', { closed: true }); k.sweep([[a, -Z], [a, Z], [b, Z], [b, -Z]], 0, [], PINK);
    art.place(k, art.captain(), -3.6, .98, Z + .38, -PI / 2, 1.18, '#3a2f22', { gloss: .5, kind: 'metal' }); k.box(-3.6, 0, Z - .1, 2.1, .9, .3, '#c79a88', pk); 
    for (const z of dz) { slab(k, -3.6, .001, z, 3.0, 3.0, '#8a5a48'); slab(k, -3.6, .004, z, 2.6, 2.6, PINK); k.at(-3.6, .008, z, PI / 4, () => slab(k, 0, 0, 0, 1.5, 1.5, '#8a5a48')); }
    k.light(-3.6, 4.3, 0, { power: 90, col: '#ffdcb8' }); for (const s of [-1, 1]) { k.light(-3.6, 4.2, s * 5, { power: 60, col: '#ffdcb8' }); } k.tube([-3.6, 5.1, 0], [-3.6, 4.1, 0], .02, BLACK); globe(k, -3.6, 3.95, 0, .2, 4);
    for (const d of dz) for (const s of [-1, 1]) k.at(-6.42, 0, d + s * 1.0, 0, () => { k.box(-.38, .02, s * -.03, .74, 3.05, .07, '#4a3722', { ...MET }); for (let i = 0; i < 3; i++) k.box(-.38, .3 + i * .95, s * -.075, .5, .75, .03, '#7a5c34', MET); });
    k.door('dartmouth', -1.75, 0, 0, -PI / 2);
  });
  k.room('Lobby', () => {
    for (const d of [-4.77, 0, 4.77]) gap(k, X1, d - 1, -6.3, d + 1, 0, PINK);
    k.ground(ring(X0, -Z, X1, Z), 0, '#eee9de', { kind: 'marble', scale: 1.25, gloss: .45 });
    shell(k, X0, -Z, X1, Z, 0, 5.4, SAND, { all: STO, e: { holes: [-4.77, 0, 4.77].map(d => ({ s: d + Z, w: 2.0, y0: 0, y1: 3.1, deep: .02 })) }, w: { holes: [{ s: Z, w: 6.1, y0: 0, y1: S + 2.5, arch: true, rise: 2.5, deep: .02 }] }, n: { holes: [{ s: 1.9, w: 1.9, y0: 0, y1: 2.6, deep: .6 }, { s: 6.65, w: 1.8, y0: .5, y1: 3.1, arch: true, deep: .5, shut: true }, { s: 11.2, w: 1.8, y0: .5, y1: 3.1, arch: true, deep: .5, shut: true }] }, s: { holes: [{ s: 11.4, w: 1.9, y0: 0, y1: 2.6, deep: .6 }, { s: 6.65, w: 1.8, y0: .5, y1: 3.1, arch: true, deep: .5, shut: true }, { s: 2.1, w: 1.8, y0: .5, y1: 3.1, arch: true, deep: .5, shut: true }] } });
    for (const s of [-1, 1]) for (const x of [-13.75, -9.2]) { k.quad([x - .95, .5, s * (Z + .5)], [x + .95, .5, s * (Z + .5)], [x + .95, 3.1, s * (Z + .5)], [x - .95, 3.1, s * (Z + .5)], '#b9a585', { ...STO, n: [0, 0, -s] }); k.box(x, 0, s * (Z - .2), 2.1, .5, .4, IVORY, { ...MAR, solid: true }); }
    const cap = (x, z, w, d) => { k.box(x, 0, z, w + .16, .32, d + .16, SAND, STO); k.box(x, .32, z, w, S - .62, d, SAND, STO); for (const [q, h, e] of [[S - .3, .08, .06], [S - .22, .1, .14], [S - .12, .12, .22]]) k.box(x, q, z, w + e, h, d + e, '#d8c6a8', { bottom: true }); k.block(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0, S); };
    for (const s of [-1, 1]) { for (const x of P) cap(x, s * 3.7, 1.3, 1.3); cap(X0 + .16, s * 3.7, .32, 1.3); cap(X1 - .16, s * 3.7, .32, 1.3); }
    const gold = (u, v, p, main) => { const e = abs(sin((u - .5) * PI)), n = TESS(p[0], p[2] + p[1]); if (!main) { const q = hypot((v < .5 ? v : 1 - v) * 6 - .55, (u - .5) * 2.2); return q < .28 ? '#8f4a34' : q < .42 ? '#c99a44' : n > .7 ? '#ddcca4' : mosaic; } return e > .96 ? '#b9843c' : n > .75 ? '#ddcca4' : mosaic; };
    groin(k, 'x', X0, X1, 0, IN, S, 2.5, bays, gold, { cross: 1.6, gloss: .15, flat: true });
    const band = (u, v) => { const t = floor(v * 40), e = u < .18 || u > .82; return e ? (t % 2 ? '#a8623e' : '#dcc080') : t % 4 === 1 ? '#8b9478' : t % 2 ? '#b98a54' : '#e6d8b4'; };
    for (const x of P) { surf(k, 6, 40, (u, v) => { const t = -IN * cos(v * PI); return [x - .65 + 1.3 * u, S + 2.44 * sin(v * PI) + .0, t * .985]; }, [x, 0, 0], band, { gloss: .15, flat: true }); }
    bays.forEach(([a, b], i) => {
      const n = 6, w = 1.98; for (let j = 0; j < n; j++) { const g = t => { const z = -w + 2 * w * t; return [z, S + 2.5 * sqrt(1 - (z / IN) ** 2) - .012]; }, [z0, y0] = g(j / n), [z1, y1] = g((j + 1) / n); k.sign([b - .06, y0, z0], [b - .06, y1, z1], [a + .06, y1, z1], [a + .06, y0, z0], [112, 620], (c, W, H) => { c.save(); c.transform(0, 1, 1, 0, -j * W, 0); art.vines(c, H, W * n, rng(31 + i)); c.restore(); }); }
      for (const s of [-1, 1]) {
        const m = (a + b) / 2, hx = (b - a) / 2; surf(k, 24, 5, (u, v) => [m - hx * cos(u * PI), S + 1.6 * sin(u * PI), s * (IN + 1.3 * v)], [m, 0, s * 3.7], (u, v) => { const q = floor(v * 5); return q === 0 || q === 4 ? '#b9843c' : q === 2 ? (floor(u * 24) % 2 ? '#8b9478' : '#e6d8b4') : '#e2d3ac'; }, { gloss: .15, flat: true });
        surf(k, 22, 22, (u, v) => { const A = -hx * cos(u * PI), B = -1.625 * cos(v * PI), q = sqrt(max(0, 1 - (A / hx) ** 2 * .5 - (B / 1.625) ** 2 * .5)); return [m + A, S + 2.26 * q, s * (OUT + 1.625) + B]; }, [m, 0, s * 5.97], (u, v, p) => { const d = hypot(p[0] - m, p[2] - s * 5.97), n = TESS(p[0], p[2]); return d < .3 ? '#c99a44' : d < .45 ? '#7a3a2c' : d < 1.05 ? (n > .6 ? '#6f8a86' : '#7f9a94') : d < 1.2 ? '#c99a44' : n > .72 ? '#dccb9f' : mosaic; }, { gloss: .15, flat: true });
        k.light(m, 3.5, s * 5.97, { power: 42, col: '#ffe0b0', r: .1 });
        k.tube([m, S + 2.2, s * 5.97], [m, 3.75, s * 5.97], .012, BLACK); k.lathe(m, 3.5, s * 5.97, [[.02, 0], [.16, .06], [.2, .2], [.1, .3]], '#ffe4b8', { glow: 3, n: 10 });
      }
      k.light((a + b) / 2, 3.6, 0, { power: 70, col: '#ffe4ba', r: .2 });
    });
    for (const s of [-1, 1]) for (const x of P) surf(k, 4, 24, (u, v) => { const t = -1.625 * cos(v * PI); return [x - .65 + 1.3 * u, S + 1.58 * sin(v * PI), s * 5.975 + t]; }, [x, 0, s * 5.97], band, { gloss: .15, flat: true });
    ['ADAMS · FRANKLIN · EMERSON', 'LONGFELLOW · HAWTHORNE · PARKMAN'].forEach((t, i) => P.forEach((x, j) => 0));
    let n = 0; for (const x of [-8.7, -11.3, -13.9, -16.5]) for (const z of [-2.05, 0, 2.05]) { slab(k, x, .001, z, 1.75, 1.55, '#4a4640', { scale: .7 }); k.sign([x + .7, .016, z + .6], [x + .7, .016, z - .6], [x - .7, .016, z - .6], [x - .7, .016, z + .6], [256, 300], (c, W, H) => art.zodiac(c, W, H, n % 12), { gloss: .3 }); const q = n++; k.signs[k.signs.length - 1].draw = (c, W, H) => art.zodiac(c, W, H, q); }
    for (const s of [-1, 1]) { stand(k, -19.75, 0, s * 2.7, 1.95, .17); k.light(-19.5, 1.9, s * 2.5, { power: 16, col: '#ffe0b0', r: .15 }); }
  });
}

function stairHall(k) {
  const X0 = -32.8, X1 = -22, Z = 8.4, B = 3.36, TOP = 13.6, big = { kind: 'marble', scale: 1.9, gloss: .4 };
  k.room('Grand stair', () => {
    k.stairs([-20.55, 0], [-28.4, 0], 6.1, 0, LAND, '#eee6d6', { n: 18, gloss: .3, kind: 'marble', scale: 2.03, riser: '#ddd2bd', side: SIENA2 }); k.ground(ring(-20.55, -3.05, -20.4, 3.05), 0, '#eee9de', MAR);
    surf(k, 3, 30, (u, v) => [-22 + 1.6 * u, 2.7 + 2.5 * sin(v * PI), -3.05 * cos(v * PI)], (u, v, p) => [p[0], 1, 0], (u, v) => IVORY, { gloss: .1 });
    for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * PI, y = 2.7 + 2.42 * sin(a), z = -2.97 * cos(a), t = .32, da = .13, q = (s, e) => [2.7 + 2.42 * sin(a + s * da) - e * sin(a), -2.97 * cos(a + s * da) + e * cos(a)]; const f = (s0, s1, x0, x1, c, d) => { const [y0, z0] = q(s0, d), [y1, z1] = q(s1, d); k.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], c, { toward: [-21.2, 1, 0] }); }; f(-1, 1, -21.8, -20.6, GILT, 0); f(-.82, .82, -21.68, -20.72, '#f3ead2', .03); f(-.5, .5, -21.5, -20.9, SIENA, .05); }
    for (const s of [-1, 1]) { k.box(-21.2, 0, s * 3.13, 1.6, 2.7, .16, SIENA, big); k.solid([-22, s * 3.05], [-20.4, s * 3.05], 0, 5); k.box(-21.2, 2.6, s * 3.05, 1.7, .14, .3, IVORY, { bottom: true }); }
    k.wall([X1, -Z], [X1, Z], 0, F2, SIENA, { ...big, holes: [{ s: Z, w: 6.1, y0: 0, y1: 5.2, arch: true, rise: 2.5, deep: .01, trim: { w: .3, d: .06, col: IVORY } }] });
    k.ground(ring(X0, -Z, -28.4, Z), LAND, IVORY, { ...big, scale: 1.1 });
    slab(k, -30.6, LAND + .001, 0, 3.4, 4.6, '#d8a65a'); slab(k, -30.6, LAND + .004, 0, 3.0, 4.2, IVORY); k.poly([[-30.6 - 1.45, 0], [-30.6, 2.05], [-30.6 + 1.45, 0], [-30.6, -2.05]], LAND + .02, true, '#b98a4e', { kind: 'marble', scale: 9, gloss: .4 }); k.poly([[-30.6 - 1.0, 0], [-30.6, 1.45], [-30.6 + 1.0, 0], [-30.6, -1.45]], LAND + .024, true, '#e3b56a', { kind: 'marble', scale: 9, gloss: .4 });
    for (const s of [-1, 1]) {
      k.stairs([-28.2, s * 6.8], [X1, s * 6.8], 3.2, LAND, F2, '#eee6d6', { n: 17, gloss: .3, kind: 'marble', scale: 1.07, riser: '#ddd2bd', side: SIENA2 }); k.ground(ring(-28.4, s > 0 ? 5.2 : -8.4, -28.2, s > 0 ? 8.4 : -5.2), LAND, IVORY, MAR); k.floor(ring(X1, s > 0 ? 5.2 : -8.4, -21.5, s > 0 ? 8.4 : -5.2), F2);
      const z = v => s * v, L = 2.1, a = -27.1; k.poly(ring(a, min(z(3.05), z(4.6)), X1, max(z(3.05), z(4.6))), L, true, SIENA, big);
      k.quad([-28.4, 0, z(3.05)], [X1, 0, z(3.05)], [X1, L, z(3.05)], [-28.4, L, z(3.05)], SIENA, { ...big, n: [0, 0, -s] }); k.box(-24.55, L - .02, z(3.17), 5.1, .06, .28, IVORY, { gloss: .3, bottom: true });
      const y = x => LAND + (F2 - LAND) * (x + 28.2) / 6.2, up = 1.02, V = (x, h, w) => [x, h, z(w)];
      k.quad(V(a - .9, L, 4.6), V(X1, L, 4.6), V(X1, F2 + up, 4.6), V(a - .9, y(a - .9) + up, 4.6), SIENA, { ...big, n: [0, 0, -s] }); k.quad(V(-28.2, LAND, 5.2), V(X1, F2, 5.2), V(X1, F2 + up, 5.2), V(-28.2, LAND + up, 5.2), SIENA, { ...big, n: [0, 0, s] });
      for (const [w0, w1, h0, h1, c] of [[4.5, 5.3, up, up + .13, '#ecd3a0'], [4.55, 5.25, .28, .4, '#b98046']]) { k.quad(V(-28.2, y(-28.2) + h1, w0), V(X1, F2 + h1, w0), V(X1, F2 + h1, w1), V(-28.2, y(-28.2) + h1, w1), c, { ...big, n: [0, 1, 0] }); for (const w of [w0, w1]) k.quad(V(-28.2, y(-28.2) + h0, w), V(X1, F2 + h0, w), V(X1, F2 + h1, w), V(-28.2, y(-28.2) + h1, w), c, { ...big, n: [0, 0, w === w0 ? -s : s] }); }
      k.solid([-28.6, z(5.2)], [X1, z(5.2)], LAND, F2 + 1); k.solid([-28.4, z(3.0)], [-20.4, z(3.0)], 0, 4.4); 
      k.box(-27.78, L, z(4.08), 1.5, .5, 2.3, SIENA, big); k.box(-27.78, L + .5, z(4.08), 1.36, 1.72, 2.16, SIENA, big); k.box(-27.78, L + 1.3, z(4.08), 1.4, .12, 2.2, '#8f6a58', big); k.box(-27.78, L + 2.2, z(4.08), 1.52, .1, 2.32, '#ecd3a0', big); k.box(-27.78, L + 2.3, z(4.08), 1.62, .14, 2.42, '#efdcb4', { ...big, bottom: true }); k.block(-28.55, min(z(2.95), z(5.2)), -27.0, max(z(2.95), z(5.2)), 0, 7);
      const at = z(2.985); k.sign(s > 0 ? [-27.3, 3.5, at] : [-28.3, 3.5, at], s > 0 ? [-28.3, 3.5, at] : [-27.3, 3.5, at], s > 0 ? [-28.3, 4.25, at] : [-27.3, 4.25, at], s > 0 ? [-27.3, 4.25, at] : [-28.3, 4.25, at], [320, 240], art.words(s > 0 ? ['TWENTIETH', 'REGIMENT', 'MASSACHUSETTS', 'VOLUNTEER INFANTRY', 'ANTIETAM · GETTYSBURG'] : ['SECOND', 'REGIMENT', 'MASSACHUSETTS', 'VOLUNTEER INFANTRY', 'CEDAR MOUNTAIN'], { back: '#efdcb4', size: 28 }));
      art.place(k, lions(), -27.78, L + 2.43, z(4.22), s > 0 ? -PI / 2 : PI / 2, 1.22, '#d8ccb6', { gloss: .06, kind: 'plaster', flip: s > 0 });
      stand(k, -24.4, L, z(3.85), 2.0, .23); k.light(-24.4, L + 2.3, z(3.5), { power: 60, col: '#ffdc9e', r: .22 });
      k.tube([X0 + .75, LAND, z(7.6)], [X0 + .75, LAND + 2.3, z(7.6)], .045, BLACK, MET); k.lathe(X0 + .75, LAND, z(7.6), [[.22, 0], [.2, .08], [.06, .2]], BLACK, { gloss: .5 }); globe(k, X0 + .75, LAND + 2.5, z(7.6), .21, 5); k.light(X0 + .95, LAND + 2.7, z(7.3), { power: 60, col: '#ffdc9e', r: .22 });
      for (const w of [5.45]) { const A = V(-28.3, LAND + .92, w), C = V(X1 + .1, F2 + .92, w); k.tube(A, C, .024, BRASS, MET); for (let i = 0; i < 5; i++) { const x = -28 + i * 1.45; k.tube(V(x, y(x) + .02, w), V(x, y(x) + .9, w), .012, BLACK, MET); } }
      const paint = (n) => (c, W, H) => art.arched(c, W, H, () => { art.PUVIS[n](c, W, H, rng(7)); art.weave(c, W, H, rng(9), .3); });
      const names = s < 0 ? ['homer', 'aeschylus', 'virgil'] : ['philosophy', 'astronomy', 'history'], cx = i => X1 - .9 - 1.72 - i * 3.2;
      const holes = [0, 1, 2].map(i => ({ s: s < 0 ? cx(i) - X0 : X1 - cx(i), w: 2.5, y0: 7.55, y1: 12, arch: true, deep: .14, shut: true, trim: { w: .3, d: .05, col: '#e2c78e' } }));
      k.wall(s < 0 ? [X0, z(Z)] : [X1, z(Z)], s < 0 ? [X1, z(Z)] : [X0, z(Z)], 0, TOP, SIENA, { ...big, holes });
      names.forEach((n, i) => { const x = cx(i), w = 1.25, zz = z(Z + .12); k.quad([x - w, 7.55, z(Z + .135)], [x + w, 7.55, z(Z + .135)], [x + w, 12, z(Z + .135)], [x - w, 12, z(Z + .135)], '#4a3420', { n: [0, 0, -s] }); sign4(k, 'z', zz, x - w, x + w, 7.55, 12, -s, [520, 926], paint(n), { clear: true }); });
      for (const x of [X1 - .55, cx(0) - 1.6, cx(1) - 1.6, X0 + .42]) { k.box(x, 7.45, z(Z - .05), .42, 3.05, .12, '#e7b865', big); k.box(x, 10.5, z(Z - .07), .5, .1, .18, IVORY); for (const q of [-.16, 0, .16]) k.sphere(x + q, 10.72, z(Z - .1), .1, IVORY, { n: 7, rings: 5, squash: 1.5 }); k.box(x, 10.86, z(Z - .09), .56, .12, .24, IVORY, { bottom: true }); }
      for (const i of [0, 1]) { const x = cx(i) - 1.6; k.lathe(x, 0, 0, [], SIENA); surf(k, 20, 2, (u, v) => [x + cos(u * TAU) * (.2 + .22 * v), 12.35 + sin(u * TAU) * (.2 + .22 * v), z(Z - .03 - .03 * sin(v * PI))], [x, 12.35, 0], v => '#b87a48', big); surf(k, 16, 1, (u, v) => [x + cos(u * TAU) * .2 * v, 12.35 + sin(u * TAU) * .2 * v, z(Z - .025)], [x, 12.35, 0], '#e8c078', big); }
      for (let i = 0; i < 3; i++) { const x = cx(i); sign4(k, 'z', z(Z - .012), x - 1.3, x + 1.3, 6.62, 7.32, -s, [520, 150], (c, W, H) => art.siena(c, W, H, rng(60 + i + (s > 0 ? 9 : 0)))); if (i < 2) sign4(k, 'z', z(Z - .012), x - 1.3, x + 1.3, 3.6, 5.9, -s, [420, 380], (c, W, H) => art.siena(c, W, H, rng(80 + i + (s > 0 ? 9 : 0)), ['#c99b4e', '#b5833c', '#dcb468'])); }
      sign4(k, 'z', z(4.588), -26.4, -24.9, 3.2, 4.1, -s, [420, 240], (c, W, H) => art.siena(c, W, H, rng(95 + s)));
      k.box(X0 + .06, 0, 0, .001, .001, .001, SIENA);
    }
    const wz = i => (i - 2) * B, W = [1, 2, 3].map(i => ({ s: Z - wz(i), w: 2.2, y0: 7.55, y1: 12, arch: true, deep: .4, window: { bars: [3, 7], col: '#5a3c20', day: 1.1 }, trim: { w: .3, d: .05, col: '#e2c78e' } })), M = [0, 4].map(i => ({ s: Z - wz(i), w: 2.2, y0: 7.55, y1: 12, arch: true, deep: .14, shut: true, trim: { w: .3, d: .05, col: '#e2c78e' } }));
    k.quad([X0 - .2, LAND, 1], [X0 - .2, LAND, -1], [X0 - .2, 6.1, -1], [X0 - .2, 6.1, 1], '#2a140b', { n: [1, 0, 0] }); k.wall([X0, Z], [X0, -Z], LAND, TOP, SIENA, { ...big, holes: [...W, ...M, { s: Z, w: 1.75, y0: LAND, y1: 6.0, deep: .22, shut: true, trim: { w: .42, d: .06, col: '#cfa27a', kind: 'marble', scale: 3 } }] });
    for (const i of [0, 4]) { const z = wz(i), n = i ? 'physics' : 'chemistry'; sign4(k, 'x', X0 - .12, z - 1.1, z + 1.1, 7.55, 12, 1, [480, 970], (c, w, h) => art.arched(c, w, h, () => { art.PUVIS[n](c, w, h, rng(5)); art.weave(c, w, h, rng(3), .3); }), { clear: true }); k.quad([X0 - .135, 7.55, z + 1.1], [X0 - .135, 7.55, z - 1.1], [X0 - .135, 12, z - 1.1], [X0 - .135, 12, z + 1.1], '#4a3420', { n: [1, 0, 0] }); }
    for (const s of [-1, 1]) { k.box(X0 - .15, LAND, s * .44, .08, 3.1, .86, '#4a2414', OAKS); for (let i = 0; i < 4; i++) for (const q of [-.2, .2]) { k.box(X0 - .1, LAND + .16 + i * .74, s * .44 + q, .05, .62, .34, '#5e301a', OAKS); k.box(X0 - .07, LAND + .26 + i * .74, s * .44 + q, .04, .42, .2, '#3a1a0e', OAKS); } sign4(k, 'x', X0 + .012, s * 3.6 - 1.15, s * 3.6 + 1.15, 3.9, 5.9, 1, [460, 400], (c, w, h) => art.siena(c, w, h, rng(20 + s), ['#c99b4e', '#b5833c', '#dcb468'])); for (let i = 0; i < 2; i++) sign4(k, 'x', X0 + .012, s * (1.72 + i * 3.4) - 1.4, s * (1.72 + i * 3.4) + 1.4, 6.62, 7.32, 1, [520, 140], (c, w, h) => art.siena(c, w, h, rng(40 + i + s))); }
    for (let i = 0; i <= 4; i++) { const z = (i - 2) * B + B / 2; if (i < 4) { k.box(X0 + .05, 7.45, z, .12, 3.05, .42, '#e7b865', big); for (const q of [-.16, 0, .16]) k.sphere(X0 + .1, 10.72, z + q, .1, IVORY, { n: 7, rings: 5, squash: 1.5 }); k.box(X0 + .09, 10.86, z, .24, .12, .56, IVORY, { bottom: true }); } }
    const dado = [[0, -.26], [.06, -.26], [.06, -.16], [.16, -.08], [.2, -.02], [.2, .04], [0, .04]], path = [[X1, Z], [X0, Z], [X0, -Z], [X1, -Z]]; k.sweep(path, 6.5, dado, '#ecc888', { gloss: .3 }); k.sweep(path, 7.5, [[0, -.14], [.08, -.1], [.14, -.02], [.14, .03], [0, .03]], '#ecc888', { gloss: .3 });
    const hall = [[X1, -Z], [X1, Z], [X0, Z], [X0, -Z]]; k.sweep(hall, TOP, TRIM.grand, '#f0e2bd', { closed: true }); for (let i = 0; i < 70; i++) { const x = X0 + .4 + i * .148; for (const s of [-1, 1]) k.box(x, TOP - .42, s * (Z - .3), .08, .1, .1, '#f6ebcd', { bottom: true }); }
    coffers(k, X0, -Z, X1, Z, TOP, 3, 5, .62, .62, '#f1e3be', { step: '#ead7a6', back: '#f3e8cb', side: '#e2c98f', boss: '#d8b25c' });
    k.wall([X1, -Z], [X1, Z], F2, TOP, SIENA, { ...big, solid: false, holes: [-2, -1, 0, 1, 2].map(i => ({ s: Z + i * B, w: 2.5, y0: F2, y1: 11.0, arch: true, deep: .5, trim: { w: .28, d: .05, col: '#e2c78e' } })) });
    for (let i = -2; i <= 1; i++) corinth(k, X1 - .16, F2, (i + .5) * B, 4.15, .21, SIENA);
    for (const i of [-1, 0, 1]) { const z = i * B; k.box(-21.75, F2, z, .34, .14, 2.5, IVORY, MAR); for (let j = 0; j < 10; j++) k.lathe(-21.75, F2 + .14, z - 1.12 + j * .249, [[.05, 0], [.085, .2], [.035, .42], [.06, .62]], '#e8c078', { n: 8, smooth: true, gloss: .3 }); k.box(-21.75, F2 + .76, z, .38, .14, 2.5, '#efd9a8', { ...MAR, bottom: true }); }
    k.solid([-21.75, -5.0], [-21.75, 5.0], F2, F2 + 1);
    for (const v of [-2.6, 0, 2.6]) { const A = [-21.0, .92, v], C = [-28.3, LAND + .92, v]; k.tube(A, C, .022, BRASS, MET); for (let i = 0; i < 6; i++) { const t = (i + .3) / 6, x = A[0] + (C[0] - A[0]) * t, y = LAND * t; k.tube([x, y + .1, v], [x, y + .92, v], .012, BLACK, MET); } }
    for (const [x, z] of [[-25, 0], [-29.5, 4], [-29.5, -4], [-24.5, 6], [-24.5, -6]]) k.light(x, 12.6, z, { power: 80, col: '#ffe2ae', r: .4 });
  });
}
let cat; const lions = () => cat ||= art.lion();
let heads; const busts = () => heads ||= [1, 2, 3, 4].map(art.bust);

function second(k) {
  const X0 = -21.5, X1 = -14.5, Z = 8.4, T = 12.7, big = { kind: 'marble', scale: 1.9, gloss: .4 };
  const inlay = (x0, z0, x1, z1) => { k.ground(ring(x0, z0, x1, z1), F2, IVORY, { ...MAR, scale: 1.1 }); const nx = Math.round((x1 - x0) / 2.3), nz = Math.round((z1 - z0) / 2.3), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + (i + .5) * dx, z = z0 + (j + .5) * dz; slab(k, x, F2 + .001, z, dx * .78, dz * .78, '#d6a85e'); slab(k, x, F2 + .004, z, dx * .66, dz * .66, '#efe8d8'); k.at(x, F2 + .008, z, PI / 4, () => slab(k, 0, 0, 0, dx * .34, dx * .34, VERONA)); } };
  k.room('Stair corridor', () => {
    inlay(X0, -Z, X1, Z); k.ground(ring(-22, -Z, X0, Z), F2, IVORY, MAR);
    k.wall([X0, Z], [X0, -Z], F2, T, SIENA, { ...big, solid: false, holes: [-2, -1, 0, 1, 2].map(i => ({ s: Z - i * 3.36, w: 2.5, y0: F2, y1: 11.0, arch: true, deep: .01, trim: { w: .28, d: .05, col: '#e2c78e' } })) });
    for (let i = -2; i <= 2; i++) for (const e of [-1, 1]) if (abs(i + e * .5) < 2.4) k.solid([-22, (i + e * .5) * 3.36 - .43], [-22, (i + e * .5) * 3.36 + .43], F2, 10); for (const s of [-1, 1]) k.solid([-22, s * Z], [-22, s * (Z - .43)], F2, 10);
    k.wall([X1, -Z], [X1, Z], F2, T, SIENA, { ...big, holes: [{ s: Z, w: 1.9, y0: F2, y1: 8.35, deep: .6, reveal: '#22201d', trim: { w: .36, d: .12, col: '#26221e', kind: 'marble', scale: 2 } }] });
    for (const s of [-1, 1]) k.wall(s < 0 ? [X0, -Z] : [X1, Z], s < 0 ? [X1, -Z] : [X0, Z], F2, T, SIENA, { ...big, holes: [{ s: 3.5, w: 2.4, y0: F2, y1: 9.4, arch: true, deep: .5, trim: { w: .3, d: .06, col: IVORY } }] });
    sign4(k, 'x', X1 - .03, -7.7, 7.7, 8.95, 12.05, -1, [2048, 420], (c, w, h) => { art.muses(c, w, h, rng(4)); art.weave(c, w, h, rng(5), .2); }); panel(k, 'x', X1, 0, 8.85, 12.15, 15.7, -1, null, '#ecc888');
    k.sweep([[X1, -Z], [X1, Z], [X0, Z], [X0, -Z]], T, TRIM.grand, '#f0e2bd', { closed: true }); coffers(k, X0, -Z, X1, Z, T, 3, 7, .5, .3, '#f1e3be', { step: '#ead7a6', back: '#f3e8cb', side: '#e2c98f' });
    for (const z of [-5.6, 0, 5.6]) { k.light(-18, 11.6, z, { power: 80, col: '#ffe2ae', r: .3 }); } for (const s of [-1, 1]) { k.box(X1 - .3, F2, s * 4.6, .5, .5, 2.2, SIENA2, { ...big, solid: true }); stand(k, X1 - .6, F2, s * 2.2, 2.0, .2); k.light(X1 - .9, F2 + 2.2, s * 2.2, { power: 26, col: '#ffdc9e' }); }
  });
  const small = (name, z0, z1, c1, c2, c3, extra) => k.room(name, () => {
    const m = (z0 + z1) / 2, x = (X0 + X1) / 2; inlay(X0, z0, X1, z1); extra(m);
    const y = 10.2, hx = 3.5, hz = (z1 - z0) / 2, Q = hx * hx + hz * hz; sail(k, x, m, hx, hz, 7.9, (u, v, p) => { const d = hypot(p[0] - x, p[2] - m), a = floor(Math.atan2(p[2] - m, p[0] - x) / TAU * 16 + 40) % 2; return d < .7 ? GILT : d < 1.9 ? (a ? c1 : c2) : d < 2.15 ? GILT : TESS(p[0], p[2]) > .8 ? GILT : c3; });
    k.tube([x, 11.9, m], [x, 9.6, m], .02, BRASS, MET); k.lathe(x, 9.2, m, [[.05, 0], [.3, .12], [.36, .32], [.3, .4]], BRASS, { ...MET, n: 14 }); for (let i = 0; i < 6; i++) globe(k, x + cos(i / 6 * TAU) * .38, 9.7, m + sin(i / 6 * TAU) * .38, .1, 5); k.light(x, 9.0, m, { power: 170, col: '#ffe0b0', r: .3 });
  });
  small('Pompeian lobby', 8.9, 14.1, '#a83a28', '#e2c98f', '#7a2a20', m => { shell(k, X0, 8.9, X1, 14.1, F2, 12.2, '#b04a34', { all: { kind: 'plaster' }, n: { holes: [{ s: 3.5, w: 2.4, y0: F2, y1: 9.4, arch: true, deep: .01 }] }, s: { holes: [{ s: 3.5, w: 1.9, y0: F2, y1: 8.5, deep: .5, trim: { w: .3, d: .1, col: LEVANTO, kind: 'marble', scale: 2 } }] } }); gap(k, X0 + 2.3, 8.4, X1 - 2.3, 8.9, F2); for (const [a, s] of [['x', X0], ['x', X1]]) for (const z of [m - 1.4, m + 1.4]) panel(k, a, s, z, 6.6, 9.4, 2.0, s === X0 ? 1 : -1, '#7a2a20', '#d9b45e'); k.sweep([[X1, 8.9], [X1, 14.1], [X0, 14.1], [X0, 8.9]], 6.5, TRIM.chair, '#d9b45e', { closed: true }); });
  small('Venetian lobby', -14.1, -8.9, '#2f5a48', '#d8b45a', '#5a2a30', m => { shell(k, X0, -14.1, X1, -8.9, F2, 12.2, '#8a6a4a', { all: { kind: 'plaster' }, s: { holes: [{ s: 3.5, w: 2.4, y0: F2, y1: 9.4, arch: true, deep: .01 }] }, w: { holes: [{ s: 1.7, w: 2.0, y0: F2, y1: 8.9, arch: true, deep: .5, trim: { w: .26, d: .08, col: '#c8b48c' } }] }, n: { holes: [{ s: 3.5, w: 1.8, y0: F2, y1: 8.4, deep: .16, shut: true, trim: { w: .26, d: .08, col: '#c8b48c' } }] } }); gap(k, X0 + 2.3, -8.9, X1 - 2.3, -8.4, F2); k.box(-18, F2, -14.22, 1.8, 2.8, .06, OAKD, OAKS); for (const z of [m - 1.4, m + 1.4]) panel(k, 'x', X1, z, 6.6, 9.4, 2.0, -1, '#2f5a48', '#d9b45e'); k.sign([-19.2, 8.72, -14.08], [-16.8, 8.72, -14.08], [-16.8, 9.0, -14.08], [-19.2, 9.0, -14.08], [600, 70], art.words('ELLIOTT ROOM', { back: '#d8c49a', space: 6 })); });
}

function vaultBay(k, z0, z1, d) {
  const col = '#e6d6b4', side = '#d0b98e', back = '#e0cda6', zs = [.5, 1.02, .5, 1.02, .5], ts = [], n = 9, unit = (PI * R - .5) / (n * 1.02 + (n + 1) * .5), L = z1 - z0, kz = (L - .22 * 6) / 3.54, kt = unit;
  let t = .25 / R; for (let i = 0; i < n * 2 + 1; i++) { const w = (i % 2 ? 1.02 : .5) * kt; ts.push([t + .1 * kt / R, t + (w - .1 * kt) / R, i % 2]); t += w / R; }
  const Z = []; let z = z0 + .22; for (let i = 0; i < 5; i++) { const w = zs[i] * kz; Z.push([z, z + w, i % 2]); z += w + .22; }
  const P = (t, r, z) => [BX - r * cos(t), SPRING + r * sin(t), z], q = (t0, t1, z0, z1, r0, r1, c) => k.quad(P(t0, r0, z0), P(t1, t1 === t0 ? r1 : r0, z0), P(t1, r1, z1), P(t0, t1 === t0 ? r0 : r1, z1), c, { seg: 4, toward: [BX, 9, (z0 + z1) / 2] });
  const flat = (t0, t1, a, b, r, c, seg = 1) => { for (let i = 0; i < seg; i++) { const u = t0 + (t1 - t0) * i / seg, v = t0 + (t1 - t0) * (i + 1) / seg; k.quad(P(u, r, a), P(v, r, a), P(v, r, b), P(u, r, b), c, { seg: 4, toward: [BX, 9, (a + b) / 2] }); } };
  const pit = (t0, t1, a, b, r0, r1, c) => { const m = (t0 + t1) / 2, C = P(m, (r0 + r1) / 2, (a + b) / 2); for (const e of [a, b]) k.quad(P(t0, r0, e), P(t1, r0, e), P(t1, r1, e), P(t0, r1, e), c, { seg: 4, toward: C }); for (const e of [t0, t1]) k.quad(P(e, r0, a), P(e, r0, b), P(e, r1, b), P(e, r1, a), c, { seg: 4, toward: C }); };
  let last = 0; for (const [a, b] of ts) { flat(last, a, z0, z1, R, col); last = b; } flat(last, PI, z0, z1, R, col);
  for (const [t0, t1, bt] of ts) {
    let e = z0; for (const [a, b] of Z) { flat(t0, t1, e, a, R, col); e = b; } flat(t0, t1, e, z1, R, col);
    for (const [a, b, bz] of Z) {
      const g = .09, h = g / R; pit(t0, t1, a, b, R, R + .1, side);
      if (bt && bz) { flat(t0, t0 + h, a, b, R + .1, col); flat(t1 - h, t1, a, b, R + .1, col); flat(t0 + h, t1 - h, a, a + g, R + .1, col); flat(t0 + h, t1 - h, b - g, b, R + .1, col); pit(t0 + h, t1 - h, a + g, b - g, R + .1, R + .24, side); flat(t0 + h, t1 - h, a + g, b - g, R + .24, '#c4b48c'); const m = (t0 + t1) / 2, c = (a + b) / 2, C = P(m, 2, c); surf(k, 12, 2, (u, v) => { const w = u * TAU, q = (.32 + .07 * cos(w * 6)) * v; return P(m + q * cos(w) / R, R + .235 - .13 * sin((v * .75 + .12) * PI) - .03 * cos(w * 6) * v, c + q * sin(w)); }, C, col); }
      else { const f = .3, w = (t1 - t0) * f, v = (b - a) * f; flat(t0, t1, a, b, R + .1, back); const T0 = t0 + min(w, .13 / R), T1 = t1 - min(w, .13 / R), A = a + min(v, .13), B = b - min(v, .13), C = P((t0 + t1) / 2, R + 3, (a + b) / 2); flat(T0, T1, A, B, R + .05, col); for (const e of [A, B]) k.quad(P(T0, R + .05, e), P(T1, R + .05, e), P(T1, R + .1, e), P(T0, R + .1, e), side, { seg: 4, n: [0, 0, e === A ? -1 : 1] }); }
    }
  }
}
function tableSet(k, x, z, side, r) {
  k.box(x, F2 + .71, z, 3.66, .06, 1.07, '#a5682e', { kind: 'planks', scale: .36, gloss: .45, bottom: true, seg: .5 }); k.box(x, F2 + .6, z, 3.3, .11, .82, OAK, OAKS);
  for (const s of [-1, 1]) { const lx = x + s * 1.35; k.box(lx, F2, z, .16, .1, .86, OAKD, OAKS); k.box(lx, F2 + .5, z, .16, .12, .8, OAKD, OAKS); for (const q of [-1, 1]) { k.lathe(lx, F2 + .08, z + q * .28, [[.06, 0], [.1, .08], [.055, .2], [.1, .34], [.07, .44]], OAK, { n: 6, smooth: true, gloss: .3, seg: 2 }); k.box(lx, F2, z + q * .42, .2, .07, .16, OAKD, OAKS); } } k.box(x, F2 + .16, z, 2.6, .09, .1, OAKD, OAKS);
  for (const s of [-1, 1]) {
    const lx = x + s * .92, y = F2 + .77; k.lathe(lx, y, z, [[.12, 0], [.11, .03], [.05, .06], [.028, .1], [.034, .28], [.022, .32], [.022, .62], [.04, .66], [.015, .72]], BRASS, { ...MET, n: 8, seg: 2 });
    for (const q of [-1, 1]) { const pts = []; for (let i = 0; i <= 5; i++) { const t = i / 5; pts.push([lx + q * (.02 + .47 * t), y + .5 + .17 * sin(t * PI * .95) + .02 * t, z]); } for (let i = 0; i < 5; i++) k.tube(pts[i], pts[i + 1], .012, BRASS, { ...MET, n: 4, seg: 9 }); const e = pts[5], sy = e[1] - .17; k.tube(e, [e[0], sy + .1, z], .012, BRASS, { ...MET, n: 4, seg: 9 }); k.lathe(e[0], sy, z, [[.165, 0], [.13, .06], [.06, .1], [.03, .13]], '#008a3c', { n: 12, smooth: true, gloss: .7, glow: .36, seg: 2 }); k.quad([e[0] - .12, sy + .004, z - .12], [e[0] + .12, sy + .004, z - .12], [e[0] + .12, sy + .004, z + .12], [e[0] - .12, sy + .004, z + .12], '#fff3d2', { n: [0, -1, 0], glow: 5 }); }
  }
  for (const f of [-1, 1]) for (let i = 0; i < 4; i++) if (r() > .08) chair(k, x - 1.32 + i * .88, z + f * (.78 + r() * .14), f > 0 ? 0 : PI, r);
  if (r() > .35) for (let i = 0; i < 2; i++) { const bx = x - 1.3 + r() * 2.6, bz = z + (r() - .5) * .6, c = ['#7a2420', '#24405a', '#3a5a34', '#c9b88a'][floor(r() * 4)]; if (r() > .5) for (const s of [-1, 1]) k.quad([bx + s * .16, F2 + .79, bz - .12], [bx, F2 + .775, bz - .12], [bx, F2 + .775, bz + .12], [bx + s * .16, F2 + .79, bz + .12], '#f4efe2', { n: [0, 1, 0], seg: 3 }); else k.box(bx, F2 + .77, bz, .17, .05 + .05 * r(), .24, c, { rot: r(), seg: 3 }); }
  k.block(x - 1.85, z - 1.12, x + 1.85, z + 1.12, F2, F2 + 1.4);
}
export function chair(k, x, z, rot, r, y = F2, c = '#a4602c') {
  k.at(x, y, z, rot + (r ? (r() - .5) * .24 : 0), () => {
    const o = { gloss: .35, n: 3, seg: 9 }; k.lathe(0, .42, .0, [[.02, 0], [.2, .0], [.215, .02], [.2, .045], [0, .035]], c, { n: 7, seg: 2, gloss: .35 });
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) k.tube([a * .13, .43, b * .12], [a * .2, 0, b * .19], .016, c, o); for (const e of [-1, 1]) k.tube([e * .167, .2, -.157], [e * .167, .2, .157], .01, c, o);
    const arc = t => [-.21 * cos(t * PI), .46 + .5 * Math.pow(sin(t * PI), .62), .16 + .1 * sin(t * PI)]; for (let i = 0; i < 6; i++) k.tube(arc(i / 6), arc((i + 1) / 6), .013, c, o);
    for (let i = 1; i < 6; i++) { const t = i / 6, p = arc(t); k.tube([-.15 * cos(t * PI), .45, .16], p, .007, c, { ...o, n: 3 }); }
  });
}
export function bookcase(k, x, y, z, w, h, rot, o = {}) {
  k.at(x, y, z, rot, () => {
    const c = o.col || '#94602c', d = o.d || .42; k.box(0, 0, 0, w, .16, d + .06, o.base || '#8a4438', { ...MAR, solid: false }); const n = max(1, Math.round(w / 1.0)), u = w / n, shelf = o.shelf || .42, top = h - .34;
    k.quad([-w / 2, .16, d / 2 - .22], [w / 2, .16, d / 2 - .22], [w / 2, top, d / 2 - .22], [-w / 2, top, d / 2 - .22], c, { kind: 'books', scale: shelf, gloss: .2, uv: [x * 7 + z * 3, 0] });
    for (let i = 0; i <= n; i++) k.box(-w / 2 + i * u, .16, d / 2 - .1, .07, top - .16, .24, c, OAKS); for (let i = 1; i * shelf < top - .1; i++) if (i * shelf > .2) k.box(0, i * shelf - .012, d / 2 - .12, w, .028, .2, c, { ...OAKS, bottom: true });
    for (const s of [-1, 1]) k.box(s * (w / 2 - .02), .16, 0, .05, h - .16, d, c, OAKS); k.box(0, top, 0, w + .04, .2, d + .02, c, OAKS); k.box(0, top + .2, .03, w + .16, .14, d + .16, '#a56c34', { ...OAKS, bottom: true });
    k.quad([-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, h, -d / 2], [-w / 2, h, -d / 2], c, { ...OAKS, n: [0, 0, -1] }); k.block(-w / 2, -d / 2, w / 2, d / 2, 0, h);
    if (o.lamp !== false) { k.tube([-w * .3, h + .02, d / 2 + .2], [w * .3, h + .02, d / 2 + .2], .035, '#2a2118', { ...MET }); k.quad([-w * .3, h - .02, d / 2 + .17], [w * .3, h - .02, d / 2 + .17], [w * .3, h - .02, d / 2 + .24], [-w * .3, h - .02, d / 2 + .24], '#ffe2b0', { n: [0, -1, 0], glow: 9 }); }
  });
}

function bates(k) {
  const X0 = -13.9, X1 = -.9, E = 26.235, wallc = '#d6c4a2', st = { kind: 'ashlar', scale: .72, gloss: .05, seg: .6 }, bays = Array.from({ length: 11 }, (_, i) => (i - 5) * BAY), heavy = [-21.465, -7.155, 7.155, 21.465];
  const zone = (name, a, b) => k.room(name, () => {
    const mine = z => z >= a && z < b, lo = max(a, -E), hi = min(b, E), row = bays.filter(mine);
    k.ground(ring(X0, lo, X1, hi), F2, '#cfc3ae', { kind: 'terrazzo', scale: 1.6, gloss: .4 }); slab(k, BX, F2 + .001, (lo + hi) / 2, 1.9, hi - lo, '#ddd3c0', { kind: 'marble', scale: .95, gloss: .45 }); for (const s of [-1, 1]) slab(k, BX + s * 1.16, F2 + .003, (lo + hi) / 2, .34, hi - lo, '#4d453c');
    const top = 14.3, glass = bays.filter(z => mine(z)).map(z => ({ s: z - lo, w: 3.0, y0: 9.55, y1: 13.45, arch: true, deep: .5, window: { bars: [6, 8], col: '#3a3630', t: .045, day: 1.05 }, trim: { w: .3, d: .08, col: '#ece2cb' } }));
    k.wall([X1, lo], [X1, hi], F2, top, wallc, { ...st, holes: glass });
    k.wall([X0, hi], [X0, lo], F2, top, wallc, { ...st, holes: row.map(z => ({ s: hi - z, w: 3.0, y0: 9.55, y1: 13.45, arch: true, deep: .4, shut: true, trim: { w: .3, d: .08, col: '#ece2cb' } })).concat([[0, 1.9, 8.35], [4 * BAY, 1.9, 8.5], [-4 * BAY, 1.9, 8.5]].filter(q => mine(q[0])).map(([z, w, y], i) => ({ s: hi - z, w, y0: F2, y1: y, deep: z ? .5 : .02, shut: z < 0, reveal: '#22201d', trim: { w: .4, d: .14, col: z ? '#1f2a24' : '#26221e', kind: 'marble', scale: 2, gloss: .5 } }))) });
    for (const z of row) {
      k.quad([X0 - .4, 9.55, z + 1.5], [X0 - .4, 9.55, z - 1.5], [X0 - .4, 13.45, z - 1.5], [X0 - .4, 13.45, z + 1.5], '#e6d5b4', { n: [1, 0, 0], kind: 'plaster' });
      sign4(k, 'x', X1 + .42, z - 1.5, z + 1.5, 9.55, 13.45, -1, [384, 500], (g, w, h) => art.arched(g, w, h, () => { g.strokeStyle = '#4a453d'; g.lineWidth = 3; for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { const x = i * w / 6, y = j * h / 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 6, y + h / 8); g.moveTo(x + w / 6, y); g.lineTo(x, y + h / 8); g.stroke(); } }), { clear: true });
      for (const s of [-1, 1]) { const wx = s > 0 ? X1 : X0; for (const f of [-1, 1]) if (abs(z) < 25) { const c = z + f * 1.12; if (s < 0 && (z === 0 || abs(abs(z) - 4 * BAY) < .1)) continue; } k.box(wx - s * .03, 8.72, z, .06, .78, 3.3, '#567f79', { kind: 'plaster' }); k.box(wx - s * .06, 9.42, z, .16, .13, 3.6, '#efe6d2', { bottom: true });
        if (!(s < 0 && (z === 0 || abs(abs(z) - 4 * BAY) < .1))) bookcase(k, wx - s * .24, F2, z, 3.35, 3.05, s > 0 ? PI / 2 : -PI / 2); }
    }
    for (let i = -6; i <= 6; i++) { const z = (i + .5) * BAY; if (!mine(z) || abs(z) > E + .1) continue; const h = heavy.some(q => abs(q - z) < .1), end = abs(abs(z) - E) < .1, d = h || end ? .72 : .3, w = h || end ? 1.36 : .7, zz = end ? z - Math.sign(z) * .5 : z;
      for (const s of [-1, 1]) { const x = (s > 0 ? X1 : X0) - s * d / 2; k.box(x, F2, zz, d + .1, .5, w + .14, '#8a4438', MAR); k.box(x, F2 + .5, zz, d, 7.4, w, '#d2bf9c', st); for (const [q, hh, e] of [[13.1, .1, .1], [13.2, .55, .02], [13.75, .12, .14], [13.87, .16, .26], [14.03, .27, .4]]) k.box(x, q, zz, d + e, hh, w + e, '#dccaa6', { bottom: true }); for (let j = 0; j < (h || end ? 4 : 2); j++) k.sphere(x - s * d / 2, 13.47, zz - w / 2 + w * (j + .5) / (h || end ? 4 : 2), .13, '#e8dcc0', { n: 7, rings: 4, squash: 1.4 }); k.block(x - d / 2, zz - w / 2, x + d / 2, zz + w / 2, F2, 14);
        if (h || end) { const gx = x - s * (d / 2 + .62); k.lathe(gx, F2, zz, [[.17, 0], [.15, .06], [.05, .14], [.03, .3], [.03, 1.95], [.06, 2.0], [.02, 2.06]], BLACK, { n: 8, gloss: .5, smooth: true, seg: 2 }); globe(k, gx, F2 + 2.2, zz, .17, 5); k.light(gx - s * .1, F2 + 2.4, zz, { power: 34, col: '#ffdfa6', r: .17 }); k.box(x - s * (d / 2 + .22), F2, zz + 1.0 * 0, .4, 1.25, .4, '#4a5a52', MAR); art.place(k, busts()[(i + 9 + (s > 0 ? 2 : 0)) % 4], x - s * (d / 2 + .22), F2 + 1.25, zz, s > 0 ? PI : 0, .82, '#efe9dc', { gloss: .15 }); } }
      const wd = h || end ? 1.36 : .62; rib(k, 'z', zz, wd, BX, R, SPRING, R, h || end ? .42 : .16, '#ddc9a0', { side: '#c8b183', kind: 'plaster', n: 30 });
      if (h || end) for (let j = 1; j < 44; j++) { const t = j / 44 * PI, r0 = R - .43; k.at(BX - r0 * cos(t), SPRING + r0 * sin(t), zz, 0, () => k.quad([-.06, 0, -.46], [.06, 0, -.46], [.06, 0, .46], [-.06, 0, .46], j % 2 ? '#d2c19a' : '#c3b189', { toward: [0, -3, 0], seg: 3 })); }
    }
    for (const z of row) { const p = q => heavy.some(e => abs(e - q) < .1) ? .66 : abs(abs(q) - E) < .1 ? 1.15 : .3; vaultBay(k, z - BAY / 2 + p(z - BAY / 2), z + BAY / 2 - p(z + BAY / 2)); }
    k.sweep([[X1, lo], [X1, hi]], top, [[0, -.55], [.05, -.5], [.05, -.28], [.16, -.18], [.2, -.05], [.2, 0], [0, 0]], '#eadec2'); k.sweep([[X0, hi], [X0, lo]], top, [[0, -.55], [.05, -.5], [.05, -.28], [.16, -.18], [.2, -.05], [.2, 0], [0, 0]], '#eadec2');
    const r = rng(17 + floor(a)); for (const f of [-1, 1]) for (let j = 0; j < 8; j++) { const z = f * (2.75 + j * 2.98); if (mine(z)) for (const s of [-1, 1]) tableSet(k, BX + s * 3.22, z, s, r); }
    for (const z of row) for (const s of [-1, 1]) k.light(BX + s * 3.2, F2 + 2.9, z, { power: 22, col: '#ffdfaa', r: .5 }); for (const z of row) k.light(BX, 11.5, z, { power: 58, col: '#ffe0ae', r: .6 });
    if (mine(0)) {
      gap(k, -14.5, -.95, X0, .95, F2, '#2a2622'); k.box(X0 + .6, 9.1, 0, 1.3, .2, 3.2, '#ece2cb', { bottom: true }); for (let i = 0; i < 4; i++) k.box(X0 + .5 - i * .1, 8.95 - i * .14, 0, 1.0 - i * .22, .15, 2.9 - i * .35, '#ece2cb', { bottom: true });
      for (let i = 0; i < 9; i++) k.lathe(X0 + 1.12, 9.3, -1.4 + i * .35, [[.06, 0], [.1, .22], [.04, .45], [.07, .62]], '#efe6d2', { n: 8, smooth: true }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.lathe(X0 + .2 + i * .32, 9.3, s * 1.45, [[.06, 0], [.1, .22], [.04, .45], [.07, .62]], '#efe6d2', { n: 8, smooth: true }); k.box(X0 + .6, 9.92, 0, 1.3, .13, 3.2, '#efe6d2', { bottom: true });
    }
    for (const s of [-1, 1]) { const z = s * 4 * BAY; if (!mine(z)) continue; for (const f of [-1, 1]) corinth(k, X0 + .34, F2, z + f * 1.42, 3.2, .17, '#22342b', { cap: GILT, base: '#1d1d1a' }); k.box(X0 + .3, F2 + 3.2, z, .7, .5, 3.6, '#1f2a24', MAR); k.box(X0 + .36, F2 + 3.7, z, .9, .14, 3.9, '#2c3a32', { ...MAR, bottom: true }); if (s > 0) gap(k, -14.5, z - .95, X0, z + .95, F2, '#5a2a26'); else k.box(X0 - .1, F2, z, .06, 2.95, 1.9, OAKD, OAKS); }
  });
  zone('Bates north', -40, -11.925); zone('Bates middle', -11.925, 11.925); zone('Bates south', 11.925, 40);
  for (const s of [-1, 1]) k.room(s < 0 ? 'Bates north' : 'Bates south', () => {
    const N = 13, A = t => [BX - R * cos(t * PI), s * (E + R * sin(t * PI))], pts = Array.from({ length: N + 1 }, (_, i) => A(i / N)); k.ground(s > 0 ? [...pts].reverse() : pts, F2, '#cfc3ae', { kind: 'terrazzo', scale: 1.6, gloss: .4 });
    for (let i = 0; i < N; i++) { const a = pts[i], b = pts[i + 1], win = s > 0 ? [2, 10].includes(i) || i === 6 : i === 10; const p = s < 0 ? [a, b] : [b, a], L = hypot(b[0] - a[0], b[1] - a[1]); k.wall(p[0], p[1], F2, 14.3, wallc, { ...st, along: i * L, holes: win ? [{ s: L / 2, w: 1.42, y0: 9.55, y1: 12.9, arch: true, deep: .35, window: { bars: [3, 8], col: '#3a3630', t: .045 } }] : [] }); }
    const arc = s < 0 ? pts : [...pts].reverse(); for (const [y, c, t] of [[9.5, '#efe6d2', [[0, -.1], [.1, -.06], [.12, .04], [0, .04]]], [14.3, '#eadec2', [[0, -.55], [.05, -.5], [.05, -.28], [.16, -.18], [.2, -.05], [.2, 0], [0, 0]]]]) k.sweep(arc, y, t, c); k.sweep(arc, 8.72, [[.02, 0], [.02, .7]], '#567f79');
    if (s < 0) { const y0 = 10.2, y1 = 12.9; surf(k, 24, 1, (u, v) => { const t = (.26 + .48 * u) * PI; return [BX - (R - .05) * cos(t), y0 + (y1 - y0) * v, s * (E + (R - .05) * sin(t))]; }, [BX, 11, s * E], '#d9c5a0', { kind: 'plaster' }); const e = arc.map((p, i) => i).filter(i => i >= 4 && i <= 9).map(i => { const t = (.26 + .48 * (i - 4) / 5) * PI; return [BX - R * cos(t), s * (E + R * sin(t))]; }); for (const y of [y0 - .1, y1 + .12]) k.sweep(e, y, [[.04, -.1], [.14, -.06], [.14, .06], [.04, .1]], '#efe6d2'); }
    const D = (a, b) => [BX - R * cos(a * PI) * cos(b * PI / 2), SPRING + R * sin(b * PI / 2), s * (E + R * sin(a * PI) * cos(b * PI / 2))], C = [BX, 9, s * E]; surf(k, 36, 14, D, C, (u, v) => { const a = (u * 9) % 1, b = [.0, .3, .56, .78, 2].findIndex((q, i, l) => v < l[i + 1]); return '#dcc8a0'; }, { kind: 'plaster' });
    const G = (a, b, q) => D(a, b).map((v, i) => v + (C[i] - v) * q); for (let i = 0; i < 9; i++) for (const [b0, b1] of [[.04, .27], [.31, .52], [.56, .72], [.75, .85]]) { const a0 = i / 9 + .016, a1 = (i + 1) / 9 - .016, da = .14 * (a1 - a0), db = .14 * (b1 - b0); for (const [p, q, u, v] of [[a0, b0, a1, b0 + db], [a0, b1 - db, a1, b1], [a0, b0 + db, a0 + da, b1 - db], [a1 - da, b0 + db, a1, b1 - db]]) k.quad(G(p, q, .012), G(u, q, .012), G(u, v, .012), G(p, v, .012), '#e8d8b4', { toward: C, seg: 3 }); const m = [(a0 + a1) / 2, (b0 + b1) / 2], p = G(...m, .012); k.sphere(p[0], p[1], p[2], .16 * cos(b0 * PI / 2) + .05, '#d8c89f', { n: 7, rings: 4 }); }
    for (let i = 1; i < N - 1; i++) { const a = A((i + .5) / N), t = Math.atan2(-(a[0] - BX), a[1] - s * E); if (i === 6 && s < 0) continue; bookcase(k, BX + (a[0] - BX) * .955, F2, s * E + (a[1] - s * E) * .955, 1.42, 3.05, t + PI, { lamp: false }); }
    if (s < 0) { k.box(BX, F2, s * (E + 5.9), 1.7, 3.2, .4, OAK, { ...OAKS, solid: true }); k.sphere(BX, F2 + 3.62, s * (E + 5.9), .42, '#b99a58', { gloss: .4, rings: 10, n: 18 }); }
    for (const q of [-2.6, 2.6]) tableSet(k, BX + q, s * (E + 1.4), 1, rng(5 + s + q)); k.light(BX, F2 + 3.4, s * (E + 2.6), { power: 90, col: '#ffe8c4', r: .5 }); k.light(BX, 12, s * (E + 2), { power: 75, col: '#ffe0ae', r: .6 });
  });
}

function abbey(k) {
  const X0 = -24.6, X1 = -14.5, Z0 = 14.6, Z1 = 34, T = 11.75, W = 9.0, WD = '#6a3218', WL = '#7c3f20', cz = 24.3;
  k.room('Abbey Room', () => {
    const q = .721, nx = 14, nz = 27, dx = (X1 - X0) / nx, dz = (Z1 - Z0) / nz, r = rng(8), tones = ['#cf8a72', '#c47f68', '#d99a80', '#a8604e'], pale = ['#e9dcc4', '#dfd3bd', '#efe4cf']; k.floor(ring(X0, Z0, X1, Z1), F2); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.quad([X0 + i * dx, F2, Z0 + (j + 1) * dz], [X0 + (i + 1) * dx, F2, Z0 + (j + 1) * dz], [X0 + (i + 1) * dx, F2, Z0 + j * dz], [X0 + i * dx, F2, Z0 + j * dz], (i + j) % 2 ? tones[floor(r() * 4)] : pale[floor(r() * 3)], { kind: 'marble', scale: 5, gloss: .6, seg: .8, uv: [i * 3.1, j * 2.7] });
    const lev = { w: .5, d: .16, col: '#6d2f2c', kind: 'marble', scale: 2, gloss: .5 }, dz1 = 4 * BAY, dz2 = 29.4, wood = { kind: 'wood', gloss: .3 };
    k.wall([X0, Z0], [X1, Z0], F2, T + .46, WD, { ...wood, holes: [{ s: -18 - X0, w: 1.9, y0: F2, y1: 8.5, deep: .01, trim: lev }] }); k.wall([X1, Z0], [X1, Z1], F2, T + .46, WD, { ...wood, holes: [{ s: dz1 - Z0, w: 1.9, y0: F2, y1: 8.5, deep: .01, trim: lev }, { s: dz2 - Z0, w: 1.9, y0: F2, y1: 8.5, deep: .12, shut: true, trim: lev }] });
    k.wall([X1, Z1], [X0, Z1], F2, T + .46, WD, { ...wood, holes: [-2.6, 2.6].map(d => ({ s: 5.05 + d, w: 2.0, y0: F2 + .9, y1: 11.3, arch: true, deep: .45, window: { bars: [3, 8], col: '#3a2414', day: 1 }, trim: { w: .2, d: .06, col: GILT } })) }); k.wall([X0, Z1], [X0, Z0], F2, T + .46, WD, wood);
    k.box(X1 + .06, F2, dz2, .06, 2.95, 1.9, '#33423a', { gloss: .3 }); gap(k, -19, 14.1, -17, 14.6, F2, LEVANTO);
    const doorway = (axis, at, s, f) => { for (const e of [-1, 1]) { const c = s + e * 1.36; axis === 'x' ? corinth(k, at + f * .32, F2, c, 3.05, .19, '#5c3a34', { cap: '#8a4a40', base: '#6d2f2c' }) : corinth(k, c, F2, at + f * .32, 3.05, .19, '#5c3a34', { cap: '#8a4a40', base: '#6d2f2c' }); } const b = (y, h, d, w, c) => axis === 'x' ? k.box(at + f * d / 2, F2 + y, s, d, h, w, c, { ...MAR, bottom: true }) : k.box(s, F2 + y, at + f * d / 2, w, h, d, c, { ...MAR, bottom: true }); b(3.05, .16, .58, 3.3, '#7d3a34'); b(3.21, .3, .5, 3.2, '#3f2a28'); b(3.51, .12, .66, 3.5, '#8a4a40'); b(3.63, .1, .78, 3.7, '#a05a4c'); };
    doorway('x', X1, dz1, -1); doorway('x', X1, dz2, -1); doorway('z', Z0, -18, 1);
    const red = { ...MAR, gloss: .5 }; for (const s of [-1, 1]) k.box(X1 - .35, F2, cz + s * 1.35, .7, 2.0, .5, '#8a4438', { ...red, solid: true }); k.box(X1 - .3, F2 + 2.0, cz, .75, .9, 3.3, '#8a4438', { ...red, bottom: true }); k.box(X1 - .38, F2 + 2.9, cz, .95, .18, 3.7, '#a05a4c', { ...red, bottom: true }); k.box(X1 - .3, F2 + 3.08, cz, .6, .22, 3.2, '#8a4438', red); k.box(X1 - .02, F2, cz, .06, 2, 2.2, '#5a3422', { kind: 'brick' }); k.box(X1 - .5, F2, cz, 1.0, .05, 3.6, '#7a3a30', red); k.solid([X1 - .4, cz - 1.1], [X1 - .4, cz + 1.1], F2, 8); for (let i = 0; i < 9; i++) k.sphere(X1 - .7, F2 + 2.45, cz - 1.2 + i * .3, .1, '#a05a4c', { n: 7, rings: 4 }); k.sphere(X1 - .66, F2 + 2.2, cz, .2, '#a05a4c', { n: 10, rings: 6 });
    const run = (axis, at, a, b, f, skip) => { const n = Math.round((b - a) / 1.45), w = (b - a) / n; for (let i = 0; i < n; i++) { const s = a + (i + .5) * w; if (skip.some(([c, h]) => abs(s - c) < h + w * .42)) continue; panel(k, axis, at, s, F2 + .95, F2 + 2.75, w * .74, f, WL, '#8a4c28', { ...wood, t: .07 }); const pil = (c, d, h, e, y, q) => axis === 'x' ? k.box(at + f * e / 2, y, c, e, h, d, q, wood) : k.box(c, y, at + f * e / 2, d, h, e, q, wood); if (!skip.some(([c, h]) => abs(s - w / 2 - c) < h + .1)) { pil(s - w / 2, .2, 2.05, .1, F2 + .75, WL); pil(s - w / 2, .28, .16, .16, F2 + 2.8, '#8a4c28'); } pil(s, w, .08, .5, F2 + .42, WL); pil(s, w, .42, .06, F2, WD); pil(s - w * .4, .1, .42, .4, F2, WL); axis === 'x' ? k.solid([at + f * .5, s - w / 2], [at + f * .5, s + w / 2], F2, F2 + .5) : k.solid([s - w / 2, at + f * .5], [s + w / 2, at + f * .5], F2, F2 + .5); } };
    run('x', X1, Z0, Z1, -1, [[dz1, 1.7], [dz2, 1.7], [cz, 1.75]]); run('x', X0, Z0, Z1, 1, []); run('z', Z0, X0, X1, 1, [[-18, 1.7]]); run('z', Z1, X0, X1, -1, [[-22.15, 1.1], [-16.95, 1.1]]);
    k.sweep([[X1, Z0], [X1, Z1], [X0, Z1], [X0, Z0]], F2 + 3.32, [[0, -.3], [.07, -.3], [.07, -.18], [.2, -.06], [.2, 0], [0, 0]], '#8a4c28', { closed: true, ...wood });
    let n = 0; const mural = (axis, at, s0, s1, f) => { const i = n++; sign4(k, axis, at + f * .03, s0 + .08, s1 - .08, W + .02, 11.35, f, [min(1024, Math.round((s1 - s0) * 210)), 480], (c, w, h) => art.grail(c, w, h, rng(300 + i), i)); for (const s of [s0, s1]) axis === 'x' ? k.box(at + f * .05, W, s, .1, 2.4, .16, GILT, MET) : k.box(s, W, at + f * .05, .16, 2.4, .1, GILT, MET); };
    const along = (axis, at, l, f) => { for (let i = 0; i < l.length - 1; i++) mural(axis, at, l[i], l[i + 1], f); }; along('x', X1, [Z0, 17.2, 20.9, 27.4, 30.2, Z1], -1); along('x', X0, [Z0, 19.4, 24.0, 26.6, 30.4, Z1], 1); along('z', Z0, [X0, -20.2, X1], 1);
    k.sweep([[X1, Z0], [X1, Z1], [X0, Z1], [X0, Z0]], T - .02, [[0, -.36], [.08, -.36], [.08, -.24], [.22, -.1], [.22, 0], [0, 0]], GILT, { closed: true, ...MET });
    k.ceiling(ring(X0, Z0, X1, Z1), T + .45, '#1d2b26'); for (let i = 0; i < 52; i++) { const z = Z0 + .2 + i * .373; k.box((X0 + X1) / 2, T + .2, z, X1 - X0, .25, .16, '#3c2114', { ...wood, bottom: true, seg: 1.4 }); k.box((X0 + X1) / 2, T + .185, z, X1 - X0, .02, .05, '#b98a34', { bottom: true, seg: 2 }); }
    for (const z of [Z0 + .3, 19.6, cz, 29, Z1 - .3]) { k.box((X0 + X1) / 2, T - .18, z, X1 - X0, .5, .62, '#6e4a22', { bottom: true, kind: 'wood' }); for (const s of [-1, 1]) k.box((X0 + X1) / 2, T - .2, z + s * .26, X1 - X0, .04, .07, GILT, { bottom: true }); for (let i = 0; i < 6; i++) { const x = X0 + 1 + i * 1.62; surf(k, 14, 1, (u, v) => [x + cos(u * TAU) * (.12 + .09 * v), T - .205, z + sin(u * TAU) * (.12 + .09 * v)], [x, 0, z], GILT, MET); } }
    for (const x of [X0 + 3.36, X0 + 6.73]) { k.box(x, T - .1, cz, .4, .45, Z1 - Z0, '#6e4a22', { bottom: true, kind: 'wood' }); for (const s of [-1, 1]) k.box(x + s * .15, T - .12, cz, .05, .03, Z1 - Z0, GILT, { bottom: true }); }
    for (const z of [19.6, 29]) { const x = -19.55, y = 9.5; for (const [a, b] of [[.05, 0], [-.05, 0]]) k.tube([x + a, T - .2, z], [x + a, y + .75, z], .014, BLACK); k.lathe(x, y - .1, z, [[0, 0], [.22, .04], [.4, .16], [.44, .24]], '#e9dfc8', { n: 20, smooth: true, glow: .9 }); k.lathe(x, y + .14, z, [[.46, 0], [.5, .05], [.46, .1]], '#5a4a38', { ...MET, n: 24 }); k.lathe(x, y + .7, z, [[.03, 0], [.12, .05], [.04, .14]], '#5a4a38', { ...MET, n: 10 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; globe(k, x + cos(a) * .56, y + .2, z + sin(a) * .56, .062, 9); if (i % 5 === 0) k.tube([x + cos(a) * .48, y + .24, z + sin(a) * .48], [x, y + .78, z], .01, '#5a4a38', MET); } k.light(x, y - .4, z, { power: 190, col: '#ffdfa8', r: .5 }); k.light(x, y + .7, z, { power: 60, col: '#ffdfa8', r: .4 }); }
    const brac = (x, z, fx, fz) => { const y = F2 + 2.35; k.tube([x, y - .45, z], [x + fx * .28, y - .1, z + fz * .28], .03, '#4a3a28', MET); for (const e of [-1, 0, 1]) globe(k, x + fx * .3 + fz * e * .16, y + (e ? 0 : .12), z + fz * .3 + fx * e * .16, .085, 7); k.light(x + fx * .6, y + .1, z + fz * .6, { power: 22, col: '#ffdca0', r: .15 }); };
    for (const z of [cz - 2.35, cz + 2.35]) brac(X1, z, -1, 0); for (const z of [17.5, 22, 26.6, 31]) brac(X0, z, 1, 0); brac(-22.8, Z0, 0, 1); brac(-15.8, Z0, 0, 1);
  });
}

function sargent(k) {
  const X0 = -21.5, X1 = -14.5, Z = 12.8, cx = -18, S = 17.7, G = F3, grey = '#b7aa90', st = { kind: 'ashlar', scale: .75, gloss: .05 };
  k.room('Sargent stair', () => {
    const a = -25.7, b = -22, z0 = -20, z1 = -8.9, mid = 9.4, sand = '#d3c3a4'; k.ground(ring(a, -10.6, b, z1), F2, sand, { ...st, kind: 'marble', scale: 1 }); gap(k, b, -11.4, -21.5, -9.4, F2); k.ground(ring(b - 1.8, -10.62, b, -10.6), F2, sand, {});
    k.wall([a, z1], [a, z0], F2, 17.2, sand, { ...st, holes: [-12, -15].map(z => ({ s: z1 - z, w: 1.3, y0: 11.6, y1: 14.8, arch: true, deep: .4, window: { bars: [2, 5] } })) }); k.wall([a, z0], [b, z0], F2, 17.2, sand, st); k.wall([b, z1], [a, z1], F2, 17.2, sand, st);
    k.wall([b, z0], [b, z1], F2, F3 - .3, sand, { ...st, holes: [{ s: 9.6, w: 2.0, y0: F2, y1: 8.9, arch: true, deep: .02 }] }); k.wall([b, z0], [b, z1], F3 - .3, F3, sand, { ...st, solid: false }); k.wall([b, z0], [b, z1], F3, 17.2, sand, { ...st, holes: [{ s: 10.2, w: 1.5, y0: F3, y1: 15.9, deep: .02 }] });
    k.stairs([b - .9, -10.6], [b - .9, -17.6], 1.75, F2, mid, '#ddd0b6', { n: 23, side: sand, gloss: .1 }); k.ground(ring(a, z0, b, -17.6), mid, '#ddd0b6', { ...MAR }); k.quad([a, mid - .25, z0], [b, mid - .25, z0], [b, mid - .25, -17.6], [a, mid - .25, -17.6], sand, { n: [0, -1, 0] }); k.stairs([a + .9, -17.6], [a + .9, -10.6], 1.75, mid, F3, '#ddd0b6', { n: 23, side: sand, gloss: .1, open: true, under: .35 });
    k.ground(ring(a, -10.6, b, z1), F3, '#ddd0b6', { ...MAR }); k.quad([a, F3 - .3, -10.6], [b, F3 - .3, -10.6], [b, F3 - .3, z1], [a, F3 - .3, z1], sand, { n: [0, -1, 0] }); k.quad([a, F3 - .3, -10.6], [b, F3 - .3, -10.6], [b, F3, -10.6], [a, F3, -10.6], sand, { n: [0, 0, -1] }); k.rail([[b - 1.8, F3, -10.55], [b, F3, -10.55]], { style: 'bar', col: BLACK, top: BRASS, step: .13 });
    for (const x of [b - 1.78, a + 1.78]) { const u = x > -23.9, y = [[x, u ? F2 : F3, -10.6], [x, mid, -17.6]]; k.rail(y, { style: 'bar', col: BLACK, top: BRASS, step: .22 }); } k.ceiling(ring(a, z0, b, z1), 17.2, IVORY); for (const [y, z] of [[8.6, -10], [12, -18.6], [12.4, -13.5], [16.2, -10], [16.2, -15]]) k.light(-23.8, y, z, { power: 55, col: '#ffe2b4', r: .2 });
  });
  k.room('Sargent Gallery', () => {
    k.ground(ring(X0, -Z, X1, Z), G, '#d9cdb6', { kind: 'marble', scale: 1.2, gloss: .35 }); gap(k, -22, -10.55, X0, -9.0, G);
    const P = [-12.8, -4.6, 4.6, 12.8], bays = [[-11.9, -5.2], [-4.0, 4.0], [5.2, 11.9]].map(([a, b]) => [a, b]);
    k.wall([X0, Z], [X0, -Z], G, S + 3, grey, { ...st, holes: [{ s: Z + 9.8, w: 1.5, y0: G, y1: 15.9, deep: .5, trim: { w: .2, d: .06, col: '#ded0b2' } }] }); k.wall([X1, -Z], [X1, Z], G, S + 3, grey, st); k.wall([X0, -Z], [X1, -Z], G, 21.5, grey, { ...st, holes: [{ s: 3.5, w: 1.4, y0: G, y1: 15.5, deep: .14, shut: true, trim: { w: .2, d: .08, col: '#ded0b2' } }] }); k.wall([X1, Z], [X0, Z], G, 21.5, grey, { ...st, holes: [{ s: 3.5, w: 1.4, y0: G, y1: 15.5, deep: .14, shut: true, trim: { w: .2, d: .08, col: '#ded0b2' } }] });
    for (const s of [-1, 1]) { k.box(cx, G, s * (Z + .1), 1.4, 2.3, .05, '#3a2416', OAKS); k.box(cx, G + 2.35, s * (Z - .06), 2.3, .34, .12, '#e2d6ba'); sign4(k, 'z', s * (Z - .13), cx - 1.05, cx + 1.05, G + 2.38, G + 2.66, -s, [640, 86], art.words(s < 0 ? 'THE CHARLOTTE CUSHMAN ROOM' : 'WIGGIN GALLERY', { back: '#e2d6ba', space: 3 })); }
    groin(k, 'z', -Z, Z, cx, 3.5, S, 3.3, bays, (u, v, p, main) => { const d = abs(p[0] - cx); return !main ? (abs(u - .5) > .44 ? '#a8702c' : '#b5a27c') : d < 1.3 ? '#6e4022' : d < 1.5 ? '#c08a34' : '#b8a680'; }, { cross: 2.7, n: 26 });
    const edges = [[-12.8, -11.9], [-5.2, -4.0], [4.0, 5.2], [11.9, 12.8]]; for (const [a, b] of edges) { barrel(k, 'z', a, b, cx, 3.5, S, 3.3, '#cdbb98', { kind: 'plaster', n: 26 }); for (const z of [a + .1, b - .1]) rib(k, 'z', z, .2, cx, 3.5, S, 3.3, .09, '#b27a34', { ...MET, n: 26 }); for (const x of [X0, X1]) { const f = x === X0 ? 1 : -1; k.box(x + f * .13, G, (a + b) / 2, .26, 4.2, b - a, '#bfb296', st); k.box(x + f * .18, S - .32, (a + b) / 2, .4, .32, b - a + .16, '#e2d6ba', { bottom: true }); k.sphere(x + f * .3, S + .25, (a + b) / 2, .3, GILT, { ...MET, squash: 1.6, n: 10 }); } }
    for (const [a, b] of bays) { const m = (a + b) / 2; k.box(cx, S + 3.2, m, 2.7, .06, b - a - 1.2, '#7a4a28', { bottom: true }); k.quad([cx - .85, S + 3.18, m - 2], [cx + .85, S + 3.18, m - 2], [cx + .85, S + 3.18, m + 2], [cx - .85, S + 3.18, m + 2], '#eef4fa', { kind: 'sky', glow: 2.2, n: [0, -1, 0] }); for (const s of [-1, 1]) { k.box(cx + s * .92, S + 3.1, m, .14, .1, 4.2, GILT, { ...MET, bottom: true }); k.box(cx, S + 3.1, m + s * 2.05, 1.9, .1, .14, GILT, { ...MET, bottom: true }); } }
    bays.forEach(([a, b], i) => { for (const f of [-1, 1]) { const x = f > 0 ? X1 : X0, m = (a + b) / 2, h = (b - a) / 2 - .12; sign4(k, 'x', x - f * .05, m - h, m + h, S + .05, S + 2.6, -f, [900, 380], (c, w, H) => { c.save(); c.beginPath(); c.ellipse(w / 2, H, w / 2, H, 0, PI, 0); c.closePath(); c.clip(); art.lunette(c, w, H, rng(500 + i * 2 + f), i * 2 + (f > 0 ? 1 : 0)); c.restore(); }, { clear: true }); if (!(f < 0 && i === 0)) { panel(k, 'x', x, m, G + 1.0, S - .5, (b - a) - .8, -f, '#a3916c', '#cdbb94'); if (i === 1) { sign4(k, 'x', x - f * .06, m - 1.3, m + 1.3, G + 1.3, S - .8, -f, [520, 470], (c, w, H) => art.lunette(c, w, H, rng(700 + f), 3 + f)); } } } });
    k.sweep([[X1, -Z], [X1, Z], [X0, Z], [X0, -Z]], S, [[0, -.24], [.06, -.24], [.06, -.14], [.18, -.04], [.18, 0], [0, 0]], '#e2d6ba', { closed: true });
    for (const s of [-1, 1]) { const z = s * (Z - .03); sign4(k, 'z', z, X0 + .15, X1 - .15, G + 2.75, S - .3, -s, [1600, 420], s < 0 ? (c, w, h) => art.prophets(c, w, h, rng(2)) : (c, w, h) => art.redemption(c, w, h, rng(2))); sign4(k, 'z', s * (Z - .04), cx - 3.4, cx + 3.4, S + .02, S + 3.22, -s, [1300, 640], (c, w, h) => { c.save(); c.beginPath(); c.ellipse(w / 2, h, w / 2, h, 0, PI, 0); c.closePath(); c.clip(); (s < 0 ? art.idols : art.dogma)(c, w, h, rng(6)); c.restore(); }, { clear: true }); k.box(cx, G + 2.68, s * (Z - .06), 6.9, .08, .12, GILT, MET); k.box(cx, S - .28, s * (Z - .08), 6.9, .3, .16, GILT, MET); sign4(k, 'z', s * (Z - .17), cx - 3.3, cx + 3.3, S - .24, S - .02, -s, [1400, 50], art.words(s < 0 ? 'ZEPHANIAH · JOEL · OBADIAH · HOSEA · AMOS · NAHUM · ELIJAH · MOSES · JOSHUA · JEREMIAH · JONAH · ISAIAH · HABAKKUK' : 'REMISSA SUNT PECCATA MUNDI', { back: '#c79a3c', col: '#5a3a10', size: 34 })); }
    for (const [x, z] of [[-16, -7], [-16, 0], [-16, 7], [-20, 2.5], [-20, -4.5], [-20, 7]]) { k.lathe(x, G, z, [[.26, 0], [.26, .1], [.17, .16], [.2, .28], [.1, .36], [.085, .5], [.07, 1.9], [.12, 1.96], [.2, 2.12]], '#1d1c18', { n: 14, flute: 0, gloss: .5, seg: .8 }); k.lathe(x, G + 2.1, z, [[.12, 0], [.28, .06], [.4, .22], [.42, .3]], '#fff0d2', { n: 18, glow: 2.4, smooth: true }); k.lathe(x, G + 2.4, z, [[.42, 0], [.45, .02], [.42, .05], [.3, .02]], '#1d1c18', { n: 18 }); k.light(x, G + 2.75, z, { power: 34, col: '#ffe0a8', r: .2 }); k.post(x, z, .24, G, G + 2); }
    for (const s of [-1, 1]) for (const e of [-1, 1]) { const x = cx + e * 2.9, z = s * (Z - .35); for (let i = 0; i < 3; i++) globe(k, x + (i - 1) * .17, G + 2.5 + (i === 1 ? .12 : 0), z, .09, 6); k.light(x, G + 2.3, s * (Z - .9), { power: 26, col: '#ffd898', r: .15 }); } k.box(-18.6, G, 9.6, .5, .45, 2.2, OAKD, { ...OAKS, solid: true });
  });
}

function sides(k) {
  for (const s of [-1, 1]) k.room(s < 0 ? 'North passage' : 'South passage', () => {
    const z = v => s * v, X0 = -20.3, X1 = -15.6, c = '#dccaa6', tile = '#d9b98a', H = 4.6, f = (a, b, o) => { const A = [a[0], z(a[1])], B = [b[0], z(b[1])]; s > 0 ? k.wall(A, B, 0, H, c, o) : k.wall(B, A, 0, H, c, { ...o, holes: o.holes?.map(h => ({ ...h, s: hypot(b[0] - a[0], b[1] - a[1]) - h.s })) }); }, st = { ...STO };
    const pts = [[X0, 8.2], [X1, 8.2], [X1, 20.9], [-26, 20.9], [-26, 17.4], [X0, 17.4]], R0 = pts.map(p => [p[0], z(p[1])]);
    k.ground(R0, 0, '#c9a284', { kind: 'tiles', scale: .42, gloss: .25 }); gap(k, -18.95, min(z(7.6), z(8.2)), -17.05, max(z(7.6), z(8.2)), 0);
    f([X0, 8.2], [X1, 8.2], { ...st, holes: [{ s: X0 * -1 - 18, w: 1.9, y0: 0, y1: 2.6, deep: .01 }] }); f([X1, 8.2], [X1, 20.9], { ...st, holes: [11.5, 16].map(q => ({ s: q - 8.2, w: 1.4, y0: 0, y1: 2.5, deep: .14, shut: true, trim: { w: .14, d: .05, col: IVORY } })) }); for (const q of [11.5, 16]) k.box(X1 + .1, 0, z(q), .06, 2.5, 1.4, OAKD, OAKS);
    f([X1, 20.9], [-26, 20.9], st); f([-26, 20.9], [-26, 17.4], { ...st, holes: [{ s: 1.75, w: 2.4, y0: 0, y1: 3.4, arch: true, deep: .45 }] }); f([-26, 17.4], [X0, 17.4], st); f([X0, 17.4], [X0, 8.2], st);
    const V = (x0, z0, x1, z1) => sail(k, (x0 + x1) / 2, z((z0 + z1) / 2), (x1 - x0) / 2, (z1 - z0) / 2, 2.2, (u, v) => (floor(u * 14) + floor(v * 14)) % 2 ? '#e0c79a' : '#d8bb8a'); V(X0, 8.2, X1, 12.8); V(X0, 12.8, X1, 17.4); V(X0, 17.4, X1, 20.9); V(-26, 17.4, X0, 20.9);
    for (const [x, q] of [[X0, 8.2], [X1, 8.2], [X0, 12.8], [X1, 12.8], [X0, 17.4], [X1, 17.4], [X0, 20.9], [X1, 20.9], [-26, 17.4], [-26, 20.9]]) { k.box(x, 2.0, z(q), .5, .16, .5, IVORY, { bottom: true }); k.box(x, 1.86, z(q), .34, .14, .34, IVORY, { bottom: true }); k.box(x, 0, z(q), .3, 1.86, .3, '#cdb88e', STO); }
    for (const [x, q] of [[-17.95, 10.5], [-17.95, 15.1], [-17.95, 19.1], [-23.1, 19.1]]) { k.tube([x, 5, z(q)], [x, 3.6, z(q)], .012, BLACK); k.lathe(x, 3.3, z(q), [[.03, 0], [.15, .08], [.17, .24], [.08, .33]], '#ffe6bd', { glow: 4, n: 10 }); k.light(x, 3.1, z(q), { power: 60, col: '#ffe0b0', r: .15 }); }
    k.sign(...(s < 0 ? [[-20.28, 1.5, -14.2], [-20.28, 1.5, -15.4], [-20.28, 2.3, -15.4], [-20.28, 2.3, -14.2]] : [[-20.28, 1.5, 15.4], [-20.28, 1.5, 14.2], [-20.28, 2.3, 14.2], [-20.28, 2.3, 15.4]]), [360, 240], art.words(['Courtyard', s < 0 ? 'Map Room Tea Lounge' : 'Orientation Room', 'Johnson Building'], { back: '#1f5a5a', col: '#fff', size: 34, font: 'Arial, sans-serif' }));
  });
}

function court(k) {
  const X1 = -26, X0 = -56.6, Z = 21, ax = -52.9, az = 17.3, brick = '#bf9d72', wh = '#ddd8cc', TW = 6.55, TOP = 19.7;
  k.room('Courtyard', () => {
    k.ground(ring(ax, -az, X1, az), -.15, '#77787a', { kind: 'tiles', scale: 1.1, gloss: .1, holes: [ring(X1 - 7.5, -8.7, X1, 8.7)] }); const brickf = { kind: 'brick', gloss: .08 };
    for (const r of [ring(X0, -Z, X1, -az + .3), ring(X0, az - .3, X1, Z), ring(X0, -az + .3, ax + .3, az - .3)]) k.ground(r, 0, '#a8705a', brickf); for (const [a, b] of [[[ax + .3, -az + .3], [X1, -az + .3]], [[X1, az - .3], [ax + .3, az - .3]], [[ax + .3, az - .3], [ax + .3, -az + .3]]]) k.quad([a[0], -.15, a[1]], [b[0], -.15, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]], wh, { toward: [-40, 0, 0] });
    const inner = '#c9b893', win = (s, y0, w, h) => ({ s, w, y0, y1: y0 + h, deep: .25, shut: true, window: { bars: [1, 2], col: '#6a6258', glass: '#5a6a74', day: .22 }, trim: { w: .12, d: .04, col: wh } });
    const wins = (n, p, L) => Array.from({ length: n }, (_, i) => (i + .5) * p).filter((_, i) => i % 2).map(s => win(s, 1.2, 1.0, 1.7));
    k.wall([X0, -Z], [X1, -Z], 0, 5.6, inner, { ...STO, seg: .8, holes: wins(6, 4.9) }); k.wall([X1, Z], [X0, Z], 0, 5.6, inner, { ...STO, seg: .8, holes: wins(6, 4.9) }); k.wall([X0, Z], [X0, -Z], 0, 5.6, inner, { ...STO, seg: .8, holes: [...Array.from({ length: 7 }, (_, i) => win(4 + i * 4.33, 1.2, 1.0, 1.7)), { s: Z + 19.15, w: 2.6, y0: 0, y1: 3.4, arch: true, deep: .6, trim: { w: .2, d: .06, col: wh } }] });
    for (const s of [-1, 1]) k.wall(s < 0 ? [X1, -Z] : [X1, az - .35], s < 0 ? [X1, -az + .35] : [X1, Z], 0, 5.6, inner, { ...STO, holes: [{ s: s < 0 ? 1.85 : 2.2, w: 2.4, y0: 0, y1: 3.4, arch: true, deep: .02 }] }); for (const s of [-1, 1]) gap(k, X1, s * 19.15 - 1.2, X1 + .001, s * 19.15 + 1.2, 0);
    const bay = 4.4833, spr = 3.15, hw = bay / 2 - .3, arcade = (a, b, n) => { const L = hypot(b[0] - a[0], b[1] - a[1]), p = L / n; k.wall(a, b, spr - .02, TW, wh, { gloss: .1, seg: 1, solid: false, holes: Array.from({ length: n }, (_, i) => ({ s: (i + .5) * p, w: p - .6, y0: spr - .03, y1: spr + (p - .6) / 2, arch: true, deep: .55, trim: { w: .2, d: .05, col: '#f6f3ea' } })) }); const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], m = [u[1], -u[0]]; k.wall([b[0] + m[0] * .55, b[1] + m[1] * .55], [a[0] + m[0] * .55, a[1] + m[1] * .55], spr - .02, 5.6, wh, { gloss: .1, seg: 1, solid: false, holes: Array.from({ length: n }, (_, i) => ({ s: (i + .5) * p, w: p - .6, y0: spr - .03, y1: spr + (p - .6) / 2, arch: true, deep: .01 })) });
      for (let i = 0; i <= n; i++) { const x = a[0] + u[0] * i * p + m[0] * .27, z = a[1] + u[1] * i * p + m[1] * .27; k.box(x, 0, z, .72, .12, .72, wh); k.lathe(x, .12, z, [[.34, 0], [.34, .08], [.27, .16], [.255, .24], [.225, spr - .72], [.25, spr - .68], [.22, spr - .6], [.32, spr - .36]], wh, { n: 18, gloss: .2, seg: .7 }); k.box(x, spr - .24, z, .74, .22, .74, wh, { bottom: true }); k.post(x, z, .3, 0, 3); if (i && i < n) surf(k, 20, 2, (q, v) => { const r0 = .16 + .2 * v, c = [x - m[0] * (.27 + .05 * sin(v * PI)), z - m[1] * (.27 + .05 * sin(v * PI))]; return [c[0] + u[0] * cos(q * TAU) * r0, 5.05 + sin(q * TAU) * r0, c[1] + u[1] * cos(q * TAU) * r0]; }, [x - m[0] * 9, 5, z - m[1] * 9], '#d9d2c2'); }
      for (let i = 0; i < n; i++) { const c = [a[0] + u[0] * (i + .5) * p + m[0] * 2.15, a[1] + u[1] * (i + .5) * p + m[1] * 2.15], along = abs(u[0]) > .5; for (const e of [-1, 1]) if (i < n - 1 || e < 0) { const w = [c[0] + u[0] * e * p / 2 + m[0] * 1.55, c[1] + u[1] * e * p / 2 + m[1] * 1.55]; if (e < 0) { k.box(w[0], spr - .3, w[1], .5, .2, .5, wh, { bottom: true }); k.box(w[0], spr - .46, w[1], .32, .16, .32, wh, { bottom: true }); } } sail(k, c[0], c[1], along ? p / 2 : 1.58, along ? 1.58 : p / 2, spr - .1, '#e8dcc4'); k.tube([c[0], 5.7, c[1]], [c[0], 4.2, c[1]], .012, BLACK); k.lathe(c[0], 3.7, c[1], [[.02, 0], [.12, .06], [.15, .4], [.03, .55]], '#ffdf9e', { glow: 2.2, n: 6 }); k.light(c[0], 3.5, c[1], { power: 34, col: '#ffdca4', r: .15 }); } };
    arcade([ax, -az], [X1, -az], 6); arcade([X1, az], [ax, az], 6); arcade([ax, az], [ax, -az], 8); for (const s of [-1, 1]) sail(k, X0 + 1.85, s * (Z - 1.85), 1.85, 1.85, spr - .1, '#e8dcc4');
    const outline = [[X1, -az], [X1, az], [ax, az], [ax, -az]], line = [[X1, az], [ax, az], [ax, -az], [X1, -az]]; k.sweep(line, TW, [[0, -.62], [.06, -.62], [.06, -.5], [.22, -.4], [.22, -.3], [.02, -.26], [.02, 0], [-.3, 0]], wh); k.sweep(line, 7.25, [[0, -.7], [0, -.1], [.08, -.1], [.08, 0], [-.35, 0], [-.35, -.7]], '#b9b1a2');
    for (const r of [ring(X0, -Z, X1, -az), ring(X0, az, X1, Z), ring(X0, -az, ax, az)]) k.poly(r, 6.6, true, '#8a8478');
    const up = (a, b, n) => { const L = hypot(b[0] - a[0], b[1] - a[1]), p = L / n, H = []; for (let i = 0; i < n; i++) { const s = (i + .5) * p; H.push({ s, w: 1.7, y0: 13.1, y1: 16.9, arch: true, deep: .4, shut: true, window: { bars: [3, 5], col: '#d8d0bc', glass: '#6a7c88', day: .3 }, trim: { w: .24, d: .06, col: '#e3dccb' } }); for (const y of [8.1, 10.5]) if ((i * 7 + y * 2) % 5 !== 1) H.push(win(s, y, .74, 1.15)); } k.wall(a, b, 6.6, TOP, brick, { ...brickf, solid: false, seg: 2.6, holes: H });
      const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = [-u[1], u[0]]; for (let i = 0; i <= n; i++) { const x = a[0] + u[0] * i * p + w[0] * .06, z = a[1] + u[1] * i * p + w[1] * .06; k.at(x, 0, z, Math.atan2(u[1], u[0]), () => { k.box(0, 12.6, 0, .55, 5.2, .14, '#cfb48a', brickf); if (i < n) for (const q of [0]) surf(k, 16, 1, (c, v) => [cos(c * TAU) * (.14 + .14 * v), 18.1 + sin(c * TAU) * (.14 + .14 * v), .1], [0, 18, 9], '#b98a6a'); }); }
      for (let i = 0; i < L / .62; i++) k.at(a[0] + u[0] * (i + .5) * .62 + w[0] * .2, TOP - .75, a[1] + u[1] * (i + .5) * .62 + w[1] * .2, Math.atan2(u[1], u[0]), () => k.box(0, 0, 0, .22, .4, .4, '#e3dccb', { bottom: true })); };
    up([X0, -Z], [X1, -Z], 7); up([X1, -Z], [X1, -8.7], 3); up([X1, 8.7], [X1, Z], 3); k.wall([X1, -8.7], [X1, 8.7], 14.4, TOP, brick, { ...brickf, solid: false, seg: 2.5 }); up([X1, Z], [X0, Z], 7); up([X0, Z], [X0, -Z], 9);
    const eave = [[X1, -Z], [X1, Z], [X0, Z], [X0, -Z]]; k.sweep(eave, 12.55, [[0, -.12], [.12, -.08], [.12, .06], [0, .1]], '#e3dccb', { closed: true }); k.sweep(eave, TOP, [[0, -.95], [.1, -.95], [.1, -.8], [0, -.8], [0, -.36], [.45, -.32], [.5, -.05], [.5, 0], [0, 0]], '#e3dccb', { closed: true }); k.sweep(eave, TOP, [[.5, 0], [.62, .06], [.62, .5], [.5, .5], [.5, .56], [-.2, .56]], '#5f9c8c', { closed: true });
    for (let i = 0; i < 4; i++) { const a = eave[i], b = eave[(i + 1) % 4], q = p => [p[0] + (p[0] === X1 ? 9 : -9), p[1] + Math.sign(p[1]) * 9], A = q(a), B = q(b); k.quad([a[0], TOP + .5, a[1]], [b[0], TOP + .5, b[1]], [B[0], 26, B[1]], [A[0], 26, A[1]], '#5a4646', { kind: 'planks', scale: .3, toward: [-41, 60, 0], seg: 3 }); const sd = (h0, h1, g) => k.quad([A[0], h0, A[1]], [B[0], h0, B[1]], [B[0], h1, B[1]], [A[0], h1, A[1]], '#a9c6e6', { kind: 'sky', glow: g, toward: [-41, 30, 0], seg: 8 }); sd(26, 50, i === 1 ? 1.35 : .8); } k.ceiling(ring(X0 - 9, -Z - 9, X1 + 9, Z + 9), 50, '#93b9e6', { kind: 'sky', glow: .85, seg: 8 });
    const bx = X1 - 7.5, g2 = { kind: 'ashlar', scale: .8, gloss: .05 }; k.wall([bx, -8.7], [bx, 8.7], -.15, 14.4, GRANITE, { ...g2, seg: .9, holes: [{ s: 8.7, w: 1.75, y0: 2.9, y1: 6, deep: .3, shut: true, trim: { w: .3, d: .08, col: '#d9cfba' } }, ...[-1, 0, 1].map(i => ({ s: 8.7 + i * 3.36, w: 2.1, y0: 7.55, y1: 12, arch: true, deep: .3, shut: true, window: { bars: [3, 7], col: '#d8d0bc', glass: '#6a7c88', day: .3 }, trim: { w: .3, d: .08, col: '#d9cfba' } }))] });
    k.m = { ...k.m }; for (const s of [-1, 1]) k.quad([bx, -.15, s * 8.7], [X1, -.15, s * 8.7], [X1, 14.4, s * 8.7], [bx, 14.4, s * 8.7], GRANITE, { ...g2, n: [0, 0, s], seg: .9 }); k.solid([bx, -8.7], [bx, 8.7], -.2, 14); for (const s of [-1, 1]) k.solid([bx, s * 8.7], [X1, s * 8.7], -.2, 14); k.poly(ring(bx, -8.7, X1, 8.7), 14.4, true, '#8a8478'); k.sweep([[bx, 8.7], [X1, 8.7]], 14.4, [], GRANITE);
    k.box(bx - .75, 2.65, 0, 1.5, .26, 5.2, '#cfc3ab', { bottom: true }); for (const z of [-2, 0, 2]) for (let i = 0; i < 4; i++) k.box(bx - .55 + i * .12, 2.4 - i * .3, z, 1.1 - i * .25, .3, .5, '#cfc3ab', { bottom: true }); for (let i = 0; i < 15; i++) k.lathe(bx - 1.36, 2.91, -2.4 + i * .343, [[.07, 0], [.11, .25], [.045, .5], [.08, .7]], '#d9cfba', { n: 8, smooth: true }); k.box(bx - 1.36, 3.61, 0, .3, .14, 5.2, '#d9cfba', { bottom: true }); for (const s of [-1, 1]) k.box(bx - .75, 2.91, s * 2.5, 1.5, .84, .2, '#d9cfba');
    k.quad([bx + .28, 2.9, -.9], [bx + .28, 2.9, .9], [bx + .28, 6, .9], [bx + .28, 6, -.9], OAKD, { n: [-1, 0, 0], ...OAKS });
    garden(k, -43.2, 0); k.solid([X1, -az], [X1, -8.7], -.2, 3); k.solid([X1, 8.7], [X1, az], -.2, 3); for (const s of [-1, 1]) { k.wall([X1 - .0, s < 0 ? -az : 8.7], [X1 - .0, s < 0 ? -8.7 : az], -.15, 6.7, GRANITE, { ...g2, toward: [-40, 0, 0] }); }
  });
}
function garden(k, X, Z) {
  const y = -.15, r = rng(77); k.box(X, y, Z, 7.6, .32, 7.6, '#d8d4ca', { gloss: .15, skip: 't' }); k.poly(ring(X - 3.8, Z - 3.8, X + 3.8, Z + 3.8), y + .32, true, '#d8d4ca', { holes: [ring(X - 3.4, Z - 3.4, X + 3.4, Z + 3.4)] }); k.poly(ring(X - 3.4, Z - 3.4, X + 3.4, Z + 3.4), y + .24, true, '#23424a', { gloss: .35 }); k.block(X - 3.8, Z - 3.8, X + 3.8, Z + 3.8, y, y + .6);
  k.lathe(X, y + .2, Z, [[.62, 0], [.62, .5], [.48, .58], [.5, .9], [.56, .96], [.4, 1.02]], '#3a4640', { n: 8, gloss: .4 }); art.place(k, art.bacchante(), X, y + 1.22, Z, PI * .75, .92, '#3d5a4c', { gloss: .55, kind: 'metal' });
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, R0 = 2.1; for (let j = 0; j < 4; j++) { const h = u => 1.75 * 4 * u * (1 - u), t = j / 4, q = (j + 1) / 4, f = u => [X + cos(a) * (R0 - .5 * u), y + .24 + h(u * .62), Z + sin(a) * (R0 - .5 * u)]; k.tube(f(t), f(q), .018 + .006 * j, '#eef6fa', { n: 4, seg: 9, glow: .12, gloss: .4 }); } }
  const leaf = ['#40602f', '#4f7139', '#36532a', '#5f8245'], top = (x, z, w, h, d, px, pz) => { const a = (px - x) * 2 / w, b = (pz - z) * 2 / d; return y + .1 + h * Math.pow(max(0, 1 - Math.pow(abs(a), 6)), .5) * Math.pow(max(0, 1 - Math.pow(abs(b), 10)), .5) * (.86 + .1 * sin(px * 3.1 + pz) + .1 * sin(pz * 2.3 - px * 1.7)); };
  const bush = (x, z, w, h, d) => {
    surf(k, Math.ceil(w / .3), Math.ceil(d / .3), (u, v) => { const px = x + (u - .5) * w, pz = z + (v - .5) * d; return [px, top(x, z, w, h, d, px, pz) - .1, pz]; }, (u, v, p) => [x + (p[0] - x) * 5, 14, z + (p[2] - z) * 1.6], () => '#2b4222', { kind: 'carpet' });
    for (let i = 0; i < w * d * 62; i++) {
      const px = x + (r() - .5) * w * .96, pz = z + (r() - .5) * d * .985, py = top(x, z, w, h, d, px, pz) - .05 + r() * .08, a = r() * TAU, l = .08 + r() * .08, q = l * .36, up = (r() - .3) * l * .8, c = cos(a), t = sin(a);
      k.quad([px - t * q * .3, py, pz + c * q * .3], [px + t * q * .3, py, pz - c * q * .3], [px + c * l + t * q, py + up, pz + t * l - c * q], [px + c * l - t * q, py + up + .02, pz + t * l + c * q], leaf[i % 4], { n: [c * -.35, .9, t * -.35], seg: 2 });
    }
    for (let i = 0; i < (w + d) * 2 * h * 110; i++) {
      const m = r() * (w + d) * 2, long = m < d * 2, sd = (long ? m < d : m - d * 2 < w) ? 1 : -1, g = r() - .5, ox = long ? sd : 0, oz = long ? 0 : sd, f = r(), py = y + .06 + f * h * .92, px = x + (long ? sd * w * (.5 - f * f * .05) : g * w), pz = z + (long ? g * d : sd * d * (.5 - f * f * .02)), l = .08 + r() * .08, q = l * .36, a = (r() - .5) * 2.4, tx = -oz, tz = ox, s = sin(a), e = cos(a) * (r() < .75 ? -1 : 1), lift = .02 + r() * .06, A = [px, py, pz], T1 = [tx * s * l + ox * lift, e * l, tz * s * l + oz * lift], U = [tx * -e * q, s * q, tz * -e * q], P = (m, n) => A.map((v, o) => v + T1[o] * m + U[o] * n);
      k.quad(P(0, -.3), P(0, .3), P(1, .9), P(1, -.9), leaf[i % 4], { n: [ox * .75, .5, oz * .75], seg: 2 });
    }
  };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x0 = X + sx * 4.9, x1 = X + sx * 7.6, z0 = Z + sz * 1.6, z1 = Z + sz * 12.4, a = min(x0, x1), b = max(x0, x1), c = min(z0, z1), d = max(z0, z1), bed = (a, c, b, d) => { k.box((a + b) / 2, y, (c + d) / 2, b - a, .14, d - c, '#5a5852', { skip: 't' }); k.poly(ring(a, c, b, d), y + .14, true, '#56743f', { kind: 'carpet' }); k.block(a, c, b, d, y, y + .7); bush((a + b) / 2, (c + d) / 2, b - a - 1.3, .75, d - c - 1.3); for (let i = 0; i < (b - a + d - c) * 2.6; i++) { const q = r() * 4 | 0, t = r(), px = q < 2 ? a + .15 + t * (b - a - .3) : q === 2 ? a + .25 : b - .25, pz = q < 2 ? (q ? d - .25 : c + .25) : c + .15 + t * (d - c - .3); k.sphere(px + (r() - .5) * .2, y + .2, pz + (r() - .5) * .2, .1 + .07 * r(), leaf[i % 4], { n: 5, rings: 3 }); if (i % 3) k.sphere(px, y + .33, pz, .05, '#fbfaf4', { n: 5, rings: 3 }); } };
    bed(a, c, b, d); const xa = X + sx * 4.6, xb = X, za = Z + sz * 5.2, zb = Z + sz * 12.4; bed(min(xa - sx * .3, xb + sx * .9), min(za, zb), max(xa - sx * .3, xb + sx * .9), max(za, zb));
  }
  const cafe = (x, z, f) => { k.lathe(x, f, z, [[.2, 0], [.03, .05], [.03, .7], [.36, .71], [.36, .73], [0, .73]], '#2a2a28', { n: 14, gloss: .4 }); k.post(x, z, .3, f, f + .8); for (let i = 0; i < 2; i++) { const a = i * PI + r(); chair(k, x + sin(a) * .62, z + cos(a) * .62, a, r, f, '#23231f'); } }; for (const [x, z] of [[-54.9, -9], [-54.9, -4.5], [-54.9, 4.5], [-54.9, 9], [-48, 19.6], [-43, 19.6], [-38, 19.6], [-33, 19.6], [-45, -19.9], [-40, -19.9], [-34, -19.9]]) cafe(x, z, 0);
}

export function build(k) {
  lobby(k); stairHall(k); second(k); bates(k); abbey(k); sargent(k); sides(k); court(k); buildJohnson(k, { surf, shell, coffers, bookcase, chair, globe, corinth, art, ring, STO, MAR, MET, OAKS });
  k.path([[-8.2, 0, 0], [-19.6, 0, 0]]); k.path([[-20, F2, -7], [-20, F2, 7], [-16, F2, 7], [-16, F2, -7], [-20, F2, -7]]); k.path([[BX, F2, -26], [BX, F2, 26]]); k.path([[-22.6, F2, 17], [-16.6, F2, 17], [-16.6, F2, 32], [-22.6, F2, 32], [-22.6, F2, 17]]); k.path([[-18, F3, -10.4], [-18, F3, 10.4]]); k.path([[-28, 0, -19.1], [-51, 0, -19.1]]); k.path([[-54.0, 0, -15], [-54.0, 0, 15]]); k.path([[-28, 0, 18.4], [-51, 0, 18.4]]);
}
export const shots = [
  ['bates', BX + .2, F2, 23.5, 0, .1], ['bates-window', -12.2, F2, 1.2, 42, .14], ['bates-table', -9.0, F2, 6.2, 60, -.12], ['bates-south', BX, F2, -20, 180, .1],
  ['stair-down', -21.42, F2, 0, 270, -.5], ['stair-murals', -30.6, LAND, 6.6, 22, .26], ['stair-foot', -9.5, 0, 0, 270, .03], ['stair-landing', -30.8, LAND, 0, 90, .22], ['muses', -21.1, F2, 5.4, 62, .3],
  ['lobby', -9.2, 0, 5.9, 292, .06], ['vestibule', -3.6, 0, -5.8, 180, .05], ['abbey', -23.6, F2, 32.4, 32, .12], ['abbey-south', -19, F2, 16, 170, .12], ['sargent', -18.7, F3, 1.2, 0, .3], ['sargent-south', -17.2, F3, -4, 180, .3], ['sargent-stair', -22.9, F2, -9.6, 340, .2],
  ['court', -34.4, -.15, 12.6, 305, .2], ['court-arcade', -54.6, 0, 16.5, 5, .02], ['court-stair', -51.4, -.15, -3.6, 100, .16], ['passage', -17.9, 0, -9.4, 180 + 180, .02], ...johnsonShots,
];
