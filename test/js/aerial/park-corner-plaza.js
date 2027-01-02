import { SURF, beam, rng, area } from './kit.js';
import { lawnCuts } from '../lawns.js';
import { frame, quad, slab, tone } from './cambridge-parts.js';
import { lathe } from './osborn-parts.js';
import { cutout, ellipse, tube } from './corner-parts.js';
import { umbrella } from './west-parts.js';
import { taper } from './park-fence.js';
import { local } from './common-north-parts.js';
import { globes } from './park-parts.js';
import { letters, measure, ribbon } from './sign-letters.js';
import { single } from './stuart-masonry.js';
import { lamplight } from './park-corner-plaza-light.js';
import { cycle } from './park-corner-plaza-bike.js';
import { GRID, toGrid, fromGrid, EDGE, OUTLINE, KERBSIDE, racks, boulders, bollards, lampPole, signalPole, signPole, kiosk, food, goods, crate, notice, wall, hoops, parked, trail, heads, mown } from './park-corner-plaza-plan.js';

const Y = .036, UP = [0, 1, 0], BLACK = '#1b1e20', GRANITE = '#b3aea3', I = { finish: SURF.IRON }, G = { finish: SURF.GRANITE }, P = { finish: SURF.PAINT }, E = { finish: SURF.LACQUER };
const TAN = '#b7a790', BAND = '#9c8f82', SLAB = '#c9c5ba', PALE = '#bfb4a3', CLAY = '#9a5443';
const { wide: W, long: H } = GRID, BRICK = .677;
const ease = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); };

const DEEP = { kerb: .3, ramp: .2, lawn: .14, path: .42, rim: .3, wall: .36, join: 0 };
const RIM = (() => {
  const n = EDGE.length, turn = area(OUTLINE) > 0 ? 1 : -1, lines = EDGE.map((p, i) => { const q = EDGE[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return { d, m: [-d[1] * turn, d[0] * turn], w: DEEP[p[2]] }; });
  return EDGE.map((p, i) => {
    const a = lines[(i - 1 + n) % n], b = lines[i], cross = a.d[0] * b.d[1] - a.d[1] * b.d[0];
    if (Math.abs(cross) < .12) { const w = (a.w + b.w) / 2; return [p[0] + (a.m[0] + b.m[0]) / 2 * w, p[1] + (a.m[1] + b.m[1]) / 2 * w]; }
    const A = [p[0] + a.m[0] * a.w, p[1] + a.m[1] * a.w], B = [p[0] + b.m[0] * b.w, p[1] + b.m[1] * b.w], t = ((B[0] - A[0]) * b.d[1] - (B[1] - A[1]) * b.d[0]) / cross;
    return [A[0] + a.d[0] * t, A[1] + a.d[1] * t];
  });
})();

const INNER = RIM.map(toGrid);
const street = i => ['kerb', 'ramp'].includes(EDGE[(i + EDGE.length) % EDGE.length][2]), SPIN = area(OUTLINE) > 0 ? 1 : -1;
const OVER = EDGE.map((p, i) => {
  const n = EDGE.length, N = [i - 1, i].filter(street).map(j => { const a = EDGE[(j + n) % n], b = EDGE[(j + 1 + n) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l * SPIN, (a[0] - b[0]) / l * SPIN]; });
  if (!N.length) return p;
  const x = N.reduce((s, v) => s + v[0], 0) / N.length, z = N.reduce((s, v) => s + v[1], 0) / N.length, q = Math.max(.6, x * x + z * z);
  return [p[0] + x / q * .15, p[1] + z / q * .15];
});
const steps = (size, cuts, axis, more = []) => {
  const v = INNER.map(p => p[axis]), lo = Math.min(...v), hi = Math.max(...v), r = [lo, hi, ...more];
  for (let i = Math.floor(lo / size) - 1; i <= Math.ceil(hi / size); i++) for (const c of cuts) r.push(i * size + c);
  return r.filter(q => q >= lo && q <= hi).sort((a, b) => a - b).filter((q, i, l) => !i || q - l[i - 1] > 1e-4);
};
const cut = (ring, axis, at, side) => {
  const r = [];
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], a = (p[axis] - at) * side, b = (q[axis] - at) * side; if (a >= 0) r.push(p); if (a >= 0 !== b >= 0) { const t = a / (a - b), e = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; e[axis] = at; r.push(e); } });
  return r;
};
const near = (v, size) => v - Math.round(v / size) * size;
function panel(u, v) {
  if (v < -22.4 || u < -18.83 && v < -1.72) return ['pale', 0, 0];
  if (v < -6.7 && v > -10.33 && u < -7.91) return ['pale', 1, 0];
  if (Math.abs(near(u, W)) < .585 && Math.abs(near(v, H)) < .625) return ['clay'];
  for (let m = Math.floor(u / W) - 1; m <= Math.floor(u / W) + 1; m++) for (let n = Math.floor(v / H) - 1; n <= Math.floor(v / H) + 1; n++) {
    const a = u - (m + .5) * W, b = v - (n + .5) * H;
    if ((m + n) % 2 === 0) { if (Math.abs(a) < 4.25 && Math.abs(b) < 3.75) return ['big', m, n]; continue; }
    if (Math.abs(a) < 3.08 && Math.abs(b) < 1.225) return [m === 1 && n === 0 || m === -3 && n === 0 ? 'clay' : 'slab', m, n];
    if (Math.abs(a) < 1.83 && Math.abs(b) < 6.1) return ['long', m, n];
  }
  return ['band'];
}
const TILES = (() => {
  const us = steps(W, [-.585, .585, 1.835, 5.495], 0, [-18.83]), vs = steps(H, [-.625, .625, 1.725, 4.25, 6.7, 9.225], 1), r = [];
  for (let i = 1; i < us.length; i++) {
    const strip = cut(cut(INNER, 0, us[i - 1], 1), 0, us[i], -1);
    for (let j = 1; j < vs.length; j++) {
      const ring = cut(cut(strip, 1, vs[j - 1], 1), 1, vs[j], -1).filter((p, q, l) => { const z = l[(q + l.length - 1) % l.length]; return Math.hypot(p[0] - z[0], p[1] - z[1]) > 1e-5; });
      if (ring.length > 2 && Math.abs(area(ring)) > 1e-4) r.push({ ring, box: [us[i - 1], vs[j - 1], us[i], vs[j]], kind: panel((us[i - 1] + us[i]) / 2, (vs[j - 1] + vs[j]) / 2) });
    }
  }
  return r;
})();

const lay = (k, ring, uv, colour, finish, y = Y) => {
  const g = k.batches.body, id = ring.map(p => { const [x, z] = fromGrid(p), [s, t] = uv(p); return g.v([x, y + .15, z], UP, s, t, colour, finish); });
  if (ring.length === 4) { g.tri(id[0], id[1], id[2], UP); g.tri(id[0], id[2], id[3], UP); return; }
  for (const t of k.T.ShapeUtils.triangulateShape(ring.map(p => new k.T.Vector2(...p)), [])) g.tri(id[t[0]], id[t[1]], id[t[2]], UP);
};
const SX = 2.44, SY = 1.22;
function paving(k) {
  const shade = { big: TAN, long: TAN, slab: SLAB, pale: PALE, band: BAND };
  for (const { ring, box: [u0, v0, u1, v1], kind: [kind, m = 0, n = 0] } of TILES) {
    if (kind === 'clay') { lay(k, ring, ([u, v]) => [u, v * BRICK], tone(k, CLAY), SURF.BRICK); continue; }
    const a = ([u]) => u - (m + .5) * W, b = ([, v]) => v - (n + .5) * H, e = Math.floor(ease(u0, v0) * 40), c = Math.max(1, Math.round((u1 - u0) / 1.25)), d = Math.max(1, Math.round((v1 - v0) / 1.25));
    const uv = {
      big: p => [(a(p) + 4.25) / 2.125 * SX, (b(p) + 3.75) / 1.25 * SY], long: p => [b(p) + 6.1 + n * SX * 9, a(p) + 1.83 + m * SY * 7], slab: p => [(b(p) + 1.225) / 1.225 * SX, (a(p) + 3.08) / 1.232 * SY],
      pale: ([u, v]) => [(u + 18.83) / 1.6 * SX, v / 1.5 * SY], band: ([u, v]) => [((u - u0) / (u1 - u0) * c + e) * SX, ((v - v0) / (v1 - v0) * d + e * 3) * SY],
    }[kind];
    lay(k, ring, uv, tone(k, shade[kind], kind === 'band' ? 1 : .97 + .06 * ease(m, n)), SURF.CONCRETE);
  }
}

function edging(k) {
  const g = k.batches.body, n = EDGE.length, C = tone(k, GRANITE), S = tone(k, '#8e8a82'), D = tone(k, GRANITE, .7); let t = 0;
  EDGE.forEach((p, i) => {
    const j = (i + 1) % n, q = EDGE[j], kind = p[2], a = RIM[i], b = RIM[j], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (kind === 'join') return;
    const top = kind === 'rim' ? .25 : Y, low = { path: .008, rim: .25 }[kind] ?? Y, out = [q[1] - p[1], 0, p[0] - q[0]], m = area(OUTLINE) > 0 ? 1 : -1, N = out.map(v => v * m);
    const put = (r, y, s, e) => g.v([r[0], y + .15, r[1]], UP, kind === 'path' ? r[0] : s, kind === 'path' ? r[1] : e, kind === 'path' ? S : C, kind === 'path' ? SURF.PAVING : SURF.GRANITE);
    const id = [put(p, low, t, .2), put(q, low, t + L, .2), put(b, top, t + L, .5), put(a, top, t, .5)]; g.tri(id[0], id[1], id[2], UP); g.tri(id[0], id[2], id[3], UP);
    if (kind === 'lawn' || kind === 'rim' || kind === 'wall') quad(k, [[p[0], -.06, p[1]], [q[0], -.06, q[1]], [q[0], low, q[1]], [p[0], low, p[1]]], [D, D, C, C], N, SURF.GRANITE);
    if (street(i)) { const y = kind === 'ramp' ? -.012 : .004, v = [put(OVER[i], y, t, .05), put(OVER[j], y, t + L, .05), put(q, Y, t + L, .2), put(p, Y, t, .2)]; g.tri(v[0], v[1], v[2], UP); g.tri(v[0], v[2], v[3], UP); }
    if (kind === 'rim') {
      quad(k, [[a[0], Y, a[1]], [b[0], Y, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]], [D, D, C, C], N.map(v => -v), SURF.GRANITE);
      for (const [x, y, s, on] of [[p, a, -1, EDGE[(i - 1 + n) % n][2]], [q, b, 1, q[2]]]) if (on !== 'rim') quad(k, [[x[0], 0, x[1]], [y[0], 0, y[1]], [y[0], top, y[1]], [x[0], top, x[1]]], [D, D, C, C], [(q[0] - p[0]) * s, 0, (q[1] - p[1]) * s], SURF.GRANITE);
    }
    t += L;
  });
}

function marks(k) {
  const y = Y + .004, round = (u, v, r, c) => lay(k, ellipse(u, v, r, r, k.lod ? 12 : 22), ([a, b]) => [.5 + (a - u) * .5, .6 + (b - v) * .4], tone(k, c), SURF.CONCRETE, y);
  round(-10.2, 6.9, 1.1, '#cfccc4'); round(5.95, 7.1, .8, '#c4c1b9');
  const o = ellipse(-1.8, -4.8, .95, .95, 22), q = ellipse(-1.8, -4.8, .85, .85, 22), D = tone(k, '#5c564e');
  o.forEach((p, i) => { const j = (i + 1) % o.length; lay(k, [p, o[j], q[j], q[i]], r => r, D, SURF.IRON, y); });
  for (let i = 1; i < trail.length; i++) { const f = frame(trail[i - 1], trail[i]), at = ([s, e]) => toGrid(f.p(s, e)), R = [[0, -.1], [f.L, -.1], [f.L, .1], [0, .1]]; let j = 0; lay(k, R.map(at), () => { const [s, e] = R[j++]; return [s, (e + .1) * BRICK]; }, tone(k, '#a8402f'), SURF.BRICK, y); }
}

const plain = k => ({ k: Object.assign(Object.create(k), { lod: 1 }) });
const say = (k, f, str, mid, y, h, tile, o = 0, max = 9) => { const s = Math.min(1, max / measure(str, h)); letters(plain(k), f, str, mid, y, h, { o0: o, o1: o + .008, tile, squeeze: s, weight: .19, curve: 2 }); };
const both = (a, b, draw) => { draw(frame(a, b), 0); draw(frame(b, a), 1); };
const X = [[-1, 0], [1, 0]], hoop = (x, y, r, n, z = 0) => ellipse(x, y, r, r, n).concat([[x + r, y]]).map(([a, b]) => [a, b, z]);

function rack(k) {
  for (const s of [-.46, .46]) { k.cyl(s, 0, .075, .06, Y, .07, BLACK, { seg: 8, ...I }); k.cyl(s, 0, .043, .043, .07, .9, BLACK, { seg: 8, cap: false, ...I }); k.dome(s, 0, .05, .9, .05, BLACK, { seg: 8, rings: 3, ...I }); }
  for (const [y0, y1] of [[.8, .855], [.6, .645]]) k.box(0, 0, .86, .045, y0, y1, BLACK, { bottom: true, ...I });
  if (k.lod) return;
  for (const s of [-.3, .3]) tube(k, hoop(s, .7225, .066, 10), .024, BLACK, I);
  for (const s of [-.17, .17]) beam(k, [s, .64, 0], [s, .8, 0], .032, BLACK, I);
  for (const s of [-.075, .075]) tube(k, hoop(s, .695, .04, 8), .013, BLACK, I);
  for (const [a, b] of [[[-.075, .695], [-.03, .75]], [[-.03, .75], [.045, .75]], [[.045, .75], [-.005, .695]], [[-.005, .695], [-.03, .75]], [[-.005, .695], [-.075, .695]], [[.04, .77], [.075, .695]]]) beam(k, [...a, 0], [...b, 0], .013, BLACK, I);
}
function bollard(k, x, z) {
  const A = tone(k, '#202326'), B = tone(k, '#101214'), n = 18;
  lathe(k, x, z, [[.17, Y - .02], [.17, .08], [.13, .12], [.125, .2], [.1, .25], [.092, .78], [.12, .81], [.12, .86], [.082, .9], [.1, .95], [.07, 1], [0, 1.03]], n, (t, y) => y > .22 && y < .8 && Math.round(t / 6.2832 * n) % 2 ? B : A, I);
}
function boulder(k, r, h, seed) {
  const n = 8, g = k.batches.body, row = (j, e, y) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, q = r * e * (.76 + .42 * ease(seed + i * 5, 2) + .12 * ease(seed + i, j)); return [Math.cos(a) * q * 1.15, Y - .03 + h * y * (.88 + .24 * ease(seed + i * 3, j + 7)), Math.sin(a) * q * .82]; });
  const R = [row(0, .97, 0), row(1, 1.02, .4), row(2, .86, .84), row(3, .5, 1)], top = [0, Y + h * (seed % 2 ? 1.02 : .74), 0];
  const face = (P, c, out) => {
    const [a, b, d] = P, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m) || 1, s = m[0] * out[0] + m[1] * out[1] + m[2] * out[2] < 0 ? -1 : 1, N = m.map(q => q / l * s), flat = Math.abs(N[1]) > .7, w = Math.hypot(N[0], N[2]) || 1;
    const id = P.map(q => g.v([q[0], q[1] + .15, q[2]], N, .9 + (flat ? q[0] : (q[0] * N[2] - q[2] * N[0]) / w), 1 + (flat ? q[2] : q[1]), c, SURF.GRANITE)); for (let i = 1; i < id.length - 1; i++) g.tri(id[0], id[i], id[i + 1], N);
  };
  R.forEach((q, j) => q.forEach((p, i) => { const e = q[(i + 1) % n], c = tone(k, '#9f978a', .86 + .22 * ease(i, j + seed)), x = p[0] + e[0], z = p[2] + e[2]; if (j === 3) { face([p, e, top], c, [x * .3, 1, z * .3]); return; } const a = R[j + 1][(i + 1) % n], b = R[j + 1][i]; face([p, e, a], c, [x, .3 + j * .5, z]); face([p, a, b], c, [x, .3 + j * .5, z]); }));
}

function booth(k) {
  const C = '#1f4036', D = '#16302a', R = '#4f7d68', w = .6;
  k.box(0, 0, 1.62, 1.62, 0, .13, '#b9b4a9', { finish: SURF.CONCRETE });
  for (const x of [-w, w]) for (const z of [-w, w]) { k.box(x, z, .15, .15, .13, 2.06, C, P); if (!k.lod) k.box(x, z, .2, .2, .13, .24, D, P); }
  for (const [a, b] of [[X[0], X[1]], [X[1], X[0]], [[0, 1], [0, -1]], [[0, -1], [0, 1]]]) {
    const f = frame(a, b), t = [1 - w, 1 + w], rail = (y0, y1, o = .06, c = C) => slab(k, f, t[0] + .07, t[1] - .07, y0, y1, w - o, w + .05, c, { rear: true, ...P });
    slab(k, f, 1 - .68, 1 + .68, 2.04, 2.32, w - .07, w + .09, C, { rear: true, ...P }); rail(.2, .28); rail(1.9, 1.98, .04, D);
    if (b[1] !== -1) { rail(.56, .63, .34, D); rail(1.28, 1.34, .05); }
    if (!k.lod) slab(k, f, .76, 1.24, 2.1, 2.24, w + .09, w + .1, '#d8d6cb', { ...P });
  }
  k.box(0, 0, 1.66, 1.66, 2.32, 2.38, C, { bottom: true, ...P }); taper(k, 0, 0, 1.17, .1, 2.38, 2.86, R, { finish: SURF.COPPER }); k.cyl(0, 0, .07, .02, 2.84, 2.98, R, { seg: 6, finish: SURF.COPPER });
  if (!k.lod) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; beam(k, [Math.cos(a) * 1.16, 2.39, Math.sin(a) * 1.16], [Math.cos(a) * .1, 2.87, Math.sin(a) * .1], .035, '#3f6a57', { finish: SURF.COPPER }); }
}

function spoked(k, x, z, r, colour, hub) {
  const n = k.lod ? 8 : 14, y = r + Y; tube(k, hoop(x, y, r - .025, n, z), .05, colour, P);
  for (let i = 0; i < (k.lod ? 4 : 10); i++) { const a = i / (k.lod ? 4 : 10) * 6.2832; beam(k, [x, y, z], [x + Math.cos(a) * (r - .03), y + Math.sin(a) * (r - .03), z], .026, colour, P); }
  cutout(k, frame([0, 0], [1, 0]), ellipse(x, y, .055, .055, 8), z - .05, z + .05, hub, E);
}
const tyre = (k, x, z, r) => cutout(k, frame([0, 0], [1, 0]), ellipse(x, r + Y, r, r, k.lod ? 8 : 12), z - .04, z + .04, '#1c1d1e', { side: '#131415' });
function board(k, x0, x1, y0, y1, z, c, tile, text, h) { both([x0, z], [x1, z], (f, i) => { slab(k, f, 0, f.L, y0, y1, 0, .025, c, E); if (!k.lod) say(k, f, text, f.L / 2, (y0 + y1) / 2, h, tile, .027, f.L - .12); }); }
function grill(k) {
  const steel = '#b4b9bb', red = '#b3261f', gold = '#e2b02c', R = rng(17);
  k.box(-.8, 0, 1.4, .82, .36, .98, steel, { bottom: true, finish: SURF.IRON }); k.box(-.8, 0, 1.52, .94, .98, 1.03, '#d3d6d7', { bottom: true, finish: SURF.IRON }); for (const z of [-.44, .44]) { tyre(k, -1.15, z, .24); tyre(k, -.45, z, .24); }
  k.box(.78, 0, 1.3, .78, .12, .96, gold, { bottom: true, ...P }); k.box(.78, 0, 1.4, .88, .96, 1.01, '#efe9da', { bottom: true, ...E });
  both([.14, 0], [1.42, 0], f => { slab(k, f, 0, f.L, .6, .9, .39, .405, '#efe9da', P); if (!k.lod) say(k, f, 'LEMONADE', f.L / 2, .75, .17, 'red', .407, 1.15); });
  both([-1.5, 0], [-.1, 0], f => slab(k, f, .05, f.L - .05, .5, .9, .41, .425, red, P));
  for (const x of [-1.42, -.18, .24, 1.34]) beam(k, [x, 1, 0], [x, 1.98, 0], .035, '#8d9294', I);
  board(k, -1.46, -.14, 1.66, 1.96, 0, red, 'gold', 'HOT DOGS', .18); board(k, .2, 1.38, 1.66, 1.96, 0, red, 'gold', 'SAUSAGE', .17);
  for (const [x, c] of [[.42, '#d9482b'], [.72, '#e9a51f'], [1.02, '#f0dc7a']]) { k.cyl(x, .18, .11, .11, 1.01, 1.36, c, { seg: 10, ...E }); k.cyl(x, .18, .12, .1, 1.36, 1.42, '#e8e6df', { seg: 10, ...E }); }
  k.box(-1.05, -.1, .5, .5, 1.03, 1.24, '#8f9597', { finish: SURF.IRON }); k.cyl(-.5, .12, .1, .1, 1.03, 1.2, red, { seg: 10, ...E }); k.cyl(-.28, .14, .045, .03, 1.03, 1.24, gold, { seg: 8, ...E }); k.cyl(-.38, .2, .045, .03, 1.03, 1.24, red, { seg: 8, ...E });
  parasol(k, -.86, -.2, '#b81f26', { r: 1.42, h: 2.62 }); parasol(k, .98, -.18, '#d4686a', { r: 1.18, h: 2.54 });
  if (k.lod) return;
  k.box(-1.82, .1, .42, .5, Y, .46, '#2a5a9c', E); k.box(-1.82, .1, .45, .53, .46, .52, '#e6e6e2', E); k.cyl(1.72, .05, .2, .18, Y, .78, '#26292b', { seg: 12, ...E }); k.cyl(1.72, .05, .215, .215, .74, .8, '#1a1c1e', { seg: 12, ...E });
  for (let i = 0; i < 7; i++) k.box(-1.35 + i * .17, .36, .1, .07, 1.03, 1.11 + R() * .05, ['#d8a33a', '#a52a20', '#e9e2cf'][i % 3], E);
}
function souvenirs(k) {
  const wood = '#85502c', dark = '#4d2f1c', R = rng(29), dye = ['#1f3f86', '#b0252c', '#2d6e49', '#e0dccf', '#23272b', '#c98a2b', '#6d4a8c'];
  k.box(0, 0, 1.75, .84, .56, .98, wood, { bottom: true, ...E }); for (const z of [-.44, .44]) { k.box(0, z, 1.83, .05, .5, .58, dark, { bottom: true, ...E }); k.box(0, z, 1.83, .05, .96, 1.03, dark, { bottom: true, ...E }); spoked(k, -.3, z + Math.sign(z) * .08, .42, '#a5502a', dark); }
  for (const x of [-.82, .82]) for (const z of [-.38, .38]) beam(k, [x, x > 0 ? Y : .5, z], [x, 2.02, z], .05, dark, E);
  for (const z of [-.38, .38]) beam(k, [-.95, 2, z], [.95, 2, z], .05, dark, E); k.box(0, 0, 1.6, .7, 1.42, 1.46, wood, { bottom: true, ...E });
  parasol(k, 0, 0, '#dd7a7e', { r: 1.36, h: 2.58 });
  const n = k.lod ? 5 : 15; both([-.9, 0], [.9, 0], (f, s) => { for (let i = 0; i < n; i++) { const t = (i + .2) * 1.8 / n, w = 1.8 / n * .78, l = .3 + R() * .26; slab(k, f, t, t + w, 1.98 - l, 1.98, .41, .45, dye[(i * 3 + s) % 7], { finish: SURF.CANVAS, rear: true }); if (!k.lod && i % 2) slab(k, f, t, t + w * 1.3, .99 - l * .9, .99, .47, .5, dye[(i * 5 + 2 + s) % 7], { finish: SURF.CANVAS }); } });
  if (!k.lod) for (let i = 0; i < 9; i++) { const x = -.7 + i * .175; k.box(x, -.12 + (i % 3) * .13, .13, .13, 1.46, 1.55 + R() * .14, dye[(i * 2 + 1) % 7], { finish: SURF.CANVAS }); k.box(x, .16 - (i % 2) * .2, .14, .2, 1.03, 1.12 + R() * .12, dye[(i * 4 + 3) % 7], { finish: SURF.CANVAS }); }
  k.box(1.25, 0, .42, .5, Y, .78, '#1f2123', { finish: SURF.CANVAS });
}

function parasol(k, x, z, colour, size) {
  umbrella(k, x, z, colour, size); if (k.lod) return;
  const { r, h } = size, at = (i, y, e = 1) => { const a = i / 8 * 6.2832; return [x + Math.cos(a) * r * e, h - .42 + y, z + Math.sin(a) * r * e]; };
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.2832, n = [Math.cos(a), 0, Math.sin(a)], c = tone(k, colour, i % 2 ? .88 : 1), P = [at(i, -.15, .985), at(i + 1, -.15, .985), at(i + 1, 0), at(i, 0)]; quad(k, P, [c], n, SURF.CANVAS); quad(k, P, [tone(k, colour, .5)], n.map(v => -v), SURF.CANVAS); beam(k, [x, h - .05, z], at(i, -.01, .97), .016, '#4b4038', E); }
  k.cyl(x, z, .045, .02, h + .08, h + .2, '#4b4038', { seg: 6, ...E });
}
const blade = (k, [x, z], [u, v], y, text) => {
  const L = measure(text, .15) + .2, a = [x + u * .13, z + v * .13], b = [a[0] + u * L, a[1] + v * L];
  both(a, b, f => { slab(k, f, 0, L, y, y + .25, 0, .012, '#0b6a45', E); slab(k, f, .015, L - .015, y + .012, y + .024, .012, .014, '#e9ebe4', E); if (!k.lod) say(k, f, text, L / 2, y + .125, .15, 'white', .014); });
};
function shaft(k, r0, r1, y0, y1, colour) {
  const g = k.batches.body, n = 8, m = k.lod ? 1 : Math.ceil((y1 - y0) / 1.05), c = tone(k, colour), at = j => r0 + (r1 - r0) * j / m, h = (y1 - y0) / m;
  for (let j = 0; j < m; j++) {
    const row = e => Array.from({ length: n + 1 }, (_, i) => { const a = (i + .5) / n * 6.2832, r = at(j + e); return g.v([Math.cos(a) * r, y0 + (j + e) * h + .15, Math.sin(a) * r], [Math.cos(a), 0, Math.sin(a)], .5 + a * r0, .07 + e * Math.min(h, 1.08), c, SURF.CONCRETE); }), A = row(0), B = row(1);
    for (let i = 0; i < n; i++) { const a = (i + 1) / n * 6.2832, N = [Math.cos(a), 0, Math.sin(a)]; g.tri(A[i], A[i + 1], B[i + 1], N); g.tri(A[i], B[i + 1], B[i], N); }
  }
}
function mast(k) {
  const [x, z] = lampPole, C = '#a59c8d', T = { finish: SURF.CONCRETE };
  local(k, x, z, KERBSIDE, () => {
    k.box(0, 0, .46, .46, Y - .02, Y + .05, '#cbc7bd', T); shaft(k, .19, .115, Y, 9.5, C); k.dome(0, 0, .115, 9.5, .05, C, { seg: 8, rings: 3, ...T }); for (const y of [2.05, 2.5, 3.05, 4.1, 4.5]) { const r = .201 - .075 * (y - Y) / (9.5 - Y); k.cyl(0, 0, r, r, y, y + .03, '#85898a', { seg: 16, ...I }); }
    for (const s of [-1, 1]) {
      tube(k, [[0, 9.05, 0], [0, 9.42, s * .55], [0, 9.62, s * 1.25], [0, 9.66, s * 2.05]], .075, '#8f9496', I); if (!k.lod) beam(k, [0, 9.32, 0], [0, 9.61, s * 1.1], .035, '#8f9496', I);
      const f = s > 0 ? frame([-1, 0], [1, 0]) : frame([1, 0], [-1, 0]); slab(k, f, .85, 1.15, 9.6, 9.74, 2, 2.72, '#9da2a3', { rear: true, hi: 1.08, ...I }); slab(k, f, .9, 1.1, 9.74, 9.79, 2.08, 2.5, '#9da2a3', I); slab(k, f, .88, 1.12, 9.55, 9.6, 2.16, 2.62, '#f3e6c4', E);
    }
    const f = frame(...X); slab(k, f, .84, 1.16, 2.45, 3.05, .17, .185, '#2458a6', { rear: true, ...E }); slab(k, f, .97, 1.03, 2.56, 2.86, .185, .19, '#f2f2ec', E); if (!k.lod) { quad(k, [f.at(.9, .19, 2.84), f.at(1.1, .19, 2.84), f.at(1, .19, 2.98)], [tone(k, '#f2f2ec')], [0, 0, 1], SURF.LACQUER); }
    const g = frame(X[1], X[0]); slab(k, g, .8, 1.2, 2.3, 2.95, .17, .182, '#e4e3dc', { rear: true, ...E });
    if (k.lod) return;
    k.box(.02, .26, .3, .22, 7.1, 7.55, '#2f66ab', { bottom: true, ...E }); k.box(0, -.24, .24, .2, 6.5, 6.9, '#a7abab', { bottom: true, ...I });
    for (const [s, y] of [[1, 8.1], [-1, 8.25]]) { beam(k, [0, y, 0], [s * .72, y + .05, 0], .05, '#8f9496', I); k.cyl(s * .72, 0, .09, .1, y - .1, y + .04, '#dcdcd6', { seg: 10, ...E }); k.cyl(s * .72, 0, .02, .088, y - .2, y - .1, '#23272b', { seg: 10, ...E }); }
  });
  blade(k, lampPole, [-.643, .766], 4.18, 'TREMONT ST'); blade(k, lampPole, [-.62, -.784], 4.56, 'PARK ST');
}
function signal(k) {
  const A = tone(k, '#1f2225'), C = '#1a1d1f';
  lathe(k, 0, 0, [[.27, Y - .02], [.27, .12], [.22, .16], [.19, .62], [.13, .72], [.14, .78], [.075, .84], [.06, 4.05], [.075, 4.08], [0, 4.16]], 12, () => A, I);
  for (const [turn, y] of [[0, 2.98], [Math.PI / 2 + .1, 2.98]]) {
    const c = Math.cos(turn), s = Math.sin(turn), at = (a, b) => [a * c - b * s, a * s + b * c], f = frame(at(-1, 0), at(1, 0));
    slab(k, f, .83, 1.17, y, y + 1.02, .1, .36, C, { rear: true, ...E }); if (k.lod) continue;
    [['#3d8f5f', .17], ['#a8842c', .51], ['#8f2f28', .85]].forEach(([q, h]) => { const e = ellipse(1, y + h, .11, .11, 12); quad(k, e.map(([t, v]) => f.at(t, .365, v)), [tone(k, q, .5)], [f.n[0], 0, f.n[1]], SURF.LACQUER); const v = ellipse(1, y + h, .13, .13, 8, 0, Math.PI); for (let i = 1; i < v.length; i++) for (const w of [1, -1]) quad(k, [f.at(v[i - 1][0], .36, v[i - 1][1]), f.at(v[i][0], .36, v[i][1]), f.at(v[i][0], .55, v[i][1] - .02), f.at(v[i - 1][0], .55, v[i - 1][1] - .02)], [tone(k, C, w > 0 ? 1 : .5)], [f.u[0] * (v[i][0] - 1) * w, (v[i][1] - y - h) * w, f.u[1] * (v[i][0] - 1) * w], SURF.LACQUER); });
    for (const h of [.1, .92]) beam(k, [0, y + h, 0], f.at(1, .12, y + h), .04, C, I);
  }
  const f = frame(X[1], X[0]); slab(k, f, .8, 1.2, 2.3, 2.72, .08, .3, C, { rear: true, ...E }); if (k.lod) return;
  slab(k, f, .84, 1.16, 2.35, 2.67, .3, .304, '#33312c', E); slab(k, f, .93, 1.07, 1.02, 1.24, .05, .12, '#d9a92c', E); slab(k, f, .9, 1.1, 1.3, 1.55, .06, .07, '#e9e8e1', { rear: true, ...E });
}
function founded(k) {
  const [x, z] = signPole, d = [-.7655, -.6434], at = (t, y) => [x + d[0] * t, y, z + d[1] * t], C = '#15181a', gold = { k: plain(k).k };
  k.cyl(x, z, .09, .07, Y, .3, C, { seg: 8, ...I }); k.cyl(x, z, .045, .04, .3, 3.5, C, { seg: 8, ...I }); k.dome(x, z, .065, 3.48, .1, C, { seg: 8, rings: 3, ...I });
  beam(k, at(0, 3.3), at(1.02, 3.3), .045, C, I); tube(k, [at(.04, 2.85), at(.3, 2.98), at(.42, 3.28)], .025, C, I); for (const t of [.26, .86]) beam(k, at(t, 3.3), at(t, 3.14), .018, C, I);
  both([x + d[0] * .14, z + d[1] * .14], [x + d[0] * .98, z + d[1] * .98], f => {
    const m = f.L / 2, R = [[.05, 2.24], [m - .16, 2.2], [m, 2.1], [m + .16, 2.2], [f.L - .05, 2.24], [f.L, 2.3], [f.L, 3.06], [f.L - .07, 3.14], [.07, 3.14], [0, 3.06], [0, 2.3]]; cutout(k, f, R, 0, .025, '#20282a', { side: '#b08d3f', back: false, ...E }); if (k.lod) return;
    say(k, f, 'BOSTON', m, 2.98, .12, 'gold', .027, .68); say(k, f, 'COMMON', m, 2.81, .12, 'gold', .027, .68); say(k, f, 'FOUNDED', m, 2.66, .065, 'gold', .027);
    const h = .12, w = .07, D = [[[0, .8], [.5, 1], [.5, 0]], [[1, .9], [.4, 1], [0, .55], [0, .15], [.4, 0], [1, .15], [1, .4], [.5, .55], [0, .4]], [[0, .95], [.7, 1], [1, .75], [.4, .54], [1, .3], [.7, 0], [0, .06]], [[.75, 0], [.75, 1], [0, .3], [1, .3]]];
    D.forEach((q, i) => ribbon(gold, f, q.map(([a, b]) => [m - .2 + i * .11 + a * w, 2.45 + b * h]), .02, .027, .035, 'gold'));
  });
}
function notices(k) {
  k.cyl(0, 0, .05, .045, 0, 2.1, BLACK, { seg: 8, ...I }); const f = frame(...X); for (const [y0, y1, c] of [[1.5, 2.02, '#d9d8d0'], [1.08, 1.42, '#c9cac5']]) { slab(k, f, .84, 1.16, y0, y1, .05, .062, c, { rear: true, ...E }); if (!k.lod) for (let i = 0; i < 4; i++) slab(k, f, .88, 1.12 - (i % 2) * .06, y1 - .09 - i * .075, y1 - .065 - i * .075, .062, .064, '#4a5052', E); }
}
function low(k) {
  wall.slice(1).forEach((b, i) => { const f = frame(wall[i], b); slab(k, f, -.01, f.L + .01, 0, .41, .03, .33, CLAY, { finish: SURF.BRICK, rear: true, top: false, bottom: false, lo: .85 }); slab(k, f, -.04, f.L + .04, .41, .48, -.01, .37, GRANITE, { rear: true, top: false, ...G });
    const g = k.batches.body, c = tone(k, GRANITE, 1.04), id = [[-.04, -.01], [f.L + .04, -.01], [f.L + .04, .37], [-.04, .37]].map(([t, o]) => { const [x, y, z] = f.at(t, o, .48); return g.v([x, y + .15, z], UP, t, .5 + o, c, SURF.GRANITE); }); g.tri(id[0], id[1], id[2], UP); g.tri(id[0], id[2], id[3], UP);
  });
  if (k.lod) return;
  hoops.forEach(([x, z, r], i) => {
    local(k, x, z, r, () => { tube(k, [[-.3, 0, 0], [-.3, .68, 0], [-.22, .78, 0], [.22, .78, 0], [.3, .68, 0], [.3, 0, 0]], .05, '#8b9193', I); for (const s of [-.3, .3]) k.box(s, 0, .14, .1, Y, Y + .012, '#777d7f', I); });
    const j = parked.indexOf(i); if (j >= 0) cycle(k, x - Math.sin(r) * .2, z + Math.cos(r) * .2, r + .06, ['#2b6ca8', '#8d2f2a'][j], j + 1);
  });
}
function stand(k) { k.box(0, 0, .6, .44, Y, .86, '#d9ab2a', P); k.box(0, 0, .66, .5, .86, .94, '#c2951f', P); local(k, 1.1, .04, .2, () => { both([-.3, 0], [.3, 0], f => quad(k, [f.at(0, .22, Y), f.at(f.L, .22, Y), f.at(f.L, .02, 1.1), f.at(0, .02, 1.1)], [tone(k, '#1e6fa8'), tone(k, '#1e6fa8'), tone(k, '#57b0d8')], [f.n[0], .2, f.n[1]], SURF.PAINT)); }); }

const mow = world => { if (world) lawnCuts.set('park street corner', { world, inside: mown, paved: true }); };
const build = single((k, home, world) => {
  mow(world); paving(k); edging(k); if (k.lod > 1) return;
  const set = ([x, z, r = KERBSIDE], draw) => local(k, x, z, r, () => draw(k));
  marks(k); const from = k.batches.body.i.length; low(k); set(kiosk, booth); set(food, grill); set(goods, souvenirs); mast(k); founded(k); set([...signalPole], signal);
  racks.forEach(([x, z, n], i) => { set([x, z], rack); if (n && !k.lod) for (let j = 0; j < n; j++) { const s = j ? -.17 : .17; cycle(k, x - Math.sin(KERBSIDE) * s + (j ? .1 : 0), z + Math.cos(KERBSIDE) * s, KERBSIDE + (j ? Math.PI : .05), ['#20242a', '#3f7f6a', '#b8b9b4'][(i + j) % 3], i * 2 + j + 1); } });
  bollards.forEach(([x, z]) => bollard(k, x, z)); boulders.forEach(([x, z, r, h, n]) => set([x, z], () => boulder(k, r, h, n)));
  if (!k.lod) { set(crate, stand); set(notice, notices); }
  globes(k, heads.map(([x, z]) => [x, 9.36, z, '#ffe2b0']), .11, 0); lamplight(k, from);
});
export const parkCornerHeroes = [{ name: 'Park Street Station plaza', home: 'common', bare: true, open: true, drape: true, height: 10, error: [.03, .08, 1.2], outline: [OUTLINE], lay: mow, build }];
