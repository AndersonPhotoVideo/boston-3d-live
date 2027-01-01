import { SURF, beam, rng } from './kit.js';
import { units, plant } from './westend-parts.js';
import { nightOnly } from './hub.js';
import { slab, quad, tone, frame, shop } from './cambridge-parts.js';
import { sides } from './stuart-masonry.js';
import { places, axes } from './common-edge-plan.js';

export const IRON = '#1a1d1c', STONE = '#a9a498';
const up = [0, 1, 0];

export function town(street) {
  const place = places[street], turn = axes[street].turn, known = new Map();
  const faces = ring => { if (!known.has(ring)) known.set(ring, sides(ring, place)); return known.get(ring); };
  return {
    place, turn, faces,
    face: (ring, dir) => faces(ring).filter(f => f.dir === dir).sort((a, b) => b.L - a.L)[0],
    north: (x0, x1, z) => ({ ...frame(place([x1, z]), place([x0, z])), from: [x1, z], to: [x0, z] }),
    south: (x0, x1, z) => ({ ...frame(place([x0, z]), place([x1, z])), from: [x0, z], to: [x1, z] }),
    lid: (k, ring, y, wall, { height = .7, floor = '#8a8781', finish = 0 } = {}) => k.roof(ring.map(place), y, { wall, floor, height, thick: .35, finish }),
    clutter: (k, ring, y, n) => units(k, ring.map(place), y, n, turn),
    engine: (k, x, z, w, d, y, h, o) => { const p = place([x, z]); plant(k, p[0], p[1], w, d, y, y + h, turn, o); },
    box: (k, x, z, w, d, y0, y1, c, o = {}) => { const p = place([x, z]); k.box(p[0], p[1], w, d, y0, y1, c, { rot: turn, ...o }); },
  };
}
export const along = (f, x) => (f.from[0] - x) * (f.from[0] > f.to[0] ? 1 : -1) * f.L / Math.abs(f.from[0] - f.to[0]);
export const middle = ([a, b]) => (a + b) / 2;
export const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

const PALETTE = [['#8a6f52', '#5e4735', '#6a4f3a'], ['#56706f', '#39504f', '#7d6b55'], ['#94594a', '#643a30', '#58453a'], ['#9a9078', '#6e6552', '#6b5a47'], ['#66735c', '#434f3c', '#75624c'], ['#a3835a', '#73573a', '#4f4238'], ['#5b6478', '#3d4557', '#6f665c']];
const GOODS = [['#d9b25a', '#b9503c', '#efe6d2', '#3f6d7e'], ['#e7dcc4', '#8c5b3a', '#c98a45', '#5a7a5c'], ['#c9463a', '#f0e9da', '#2f5d86', '#e0b04a'], ['#ece4d4', '#a9b7b9', '#6d4f74', '#d08a5a']];
function dress(q, seed) {
  const lean = q.k.mobile, rows = lean ? 3 : 4, { g, f, a, b, o, set, depth, y1, C, R } = q, top = Math.min(y1 - .7, 2.9), S = GOODS[seed % 4], bays = depth > 3.4 && !lean ? 3 : 2, wide = b - a;
  const upright = (t, n, d0, d1, lo, hi, c, m) => g.room([f.at(t + n, d0, lo), f.at(t + n, d1, lo), f.at(t + n, d1, hi), f.at(t + n, d0, hi)], C(c, m));
  for (const [t, s] of [[a, 1], [b, -1]]) {
    if (s > 0 ? q.open === 'left' : q.open === 'right') continue;
    upright(t, s * .02, o, set - .05, .03, .95, '#3a2c22', .8);
    for (let i = 0; i < bays; i++) {
      const d0 = o + (depth - .5) * (i + .12) / bays, d1 = o + (depth - .5) * (i + .88) / bays, shelf = (i + seed) % 3;
      if (shelf === 2) { upright(t, s * .05, d0 + .2, d1 - .2, 1.15, top, '#2a211b', 1); upright(t, s * .07, d0 + .28, d1 - .28, 1.23, top - .08, S[i % 4], 1.1); continue; }
      upright(t, s * .05, d0, d1, .1, top, '#4a3526', .9);
      for (let r = 0; r < rows; r++) { const y = .3 + r * (top - .35) / rows, h = (top - .35) / rows * .62, n = lean ? 2 : 3; for (let j = 0; j < n; j++) if (R() < .9) upright(t, s * .08, d0 + (d1 - d0) * (j + .1) / n, d0 + (d1 - d0) * (j + .9) / n, y, y + h * (.65 + R() * .35), S[(r + j + i) % 4], .95 + R() * .3); }
    }
  }
  const n = Math.max(1, Math.round(wide / (lean ? 2.2 : 1.7))), back = (u, v, lo, hi, e, c, m) => g.room([f.at(u, o + e, lo), f.at(v, o + e, lo), f.at(v, o + e, hi), f.at(u, o + e, hi)], C(c, m));
  back(a, b, .03, .95, .02, '#33271e', .9);
  for (let i = 0; i < n; i++) { const u = a + wide * (i + .1) / n, v = a + wide * (i + .9) / n; back(u, v, 1.15, top, .04, '#2c221b', 1); for (let r = 0; r < 2; r++) for (let j = 0; j < 3; j++) back(u + (v - u) * (j + .1) / 3, u + (v - u) * (j + .9) / 3, 1.25 + r * (top - 1.2) / 2, 1.25 + r * (top - 1.2) / 2 + (top - 1.2) / 2 * (.5 + R() * .3), .07, S[(i + j + r) % 4], 1 + R() * .3); }
}
const within = r => {
  const lo = r.a + .08, hi = r.b - .08, far = r.depth - .04;
  return { ...r, crate: (t, d, w, e, ...rest) => { const u = Math.max(lo, t - w / 2), v = Math.min(hi, t + w / 2), m = Math.max(.02, d - e / 2), n = Math.min(far, d + e / 2); if (v - u > .015 && n - m > .015) r.crate((u + v) / 2, (m + n) / 2, v - u, n - m, ...rest); }, s: { ...r.s, on: (f, n, t, o, y, w, ...rest) => { if (t - w / 2 > r.a && t + w / 2 < r.b) r.s.on(f, n, t, o, y, w, ...rest); } } };
};
export function stores(F, f, open, o, pick) {
  open.forEach(([a, b], i) => {
    const seed = (o.seed ?? 1) + i, [wall, back, floor] = PALETTE[(seed * 3 + i) % 7], q = { cols: Math.max(1, Math.round((b - a) / 1.9)), ...o, wall, back, floor, ceiling: '#8f8778', seed, ...pick?.(i, a, b) ?? {} }, { k } = F;
    if (!k.lod) { const theme = q.theme; return shop(F, f, a, b, q.bare ? q : { ...q, theme: r => { const e = within(r); if (q.room !== false) dress({ ...e, open: q.right === false ? 'right' : q.left === false ? 'left' : '' }, seed); theme?.(e); } }); }
    const d = q.set ?? -.3;
    k.wall(f.p(a, d), f.p(b, d), 0, q.y1, { wall: q.bar ?? '#2a2d2f', glass: '#56656a', refl: .3, bay: (b - a) / q.cols, floor: q.y1, win: [.94, .88], recess: .04, bars: [0, 1] }, 0, i + 2);
  });
}

export function bulge(k, f, t, w, out, y0, y1, { wall = '#26292b', glass = '#40525c', floors = 1, flat = .56, finish = 0, metal = 0, refl = .45, win = [.84, .74], trim = wall, bars = [0, 1], lip = .16 } = {}) {
  const a = w / 2, b = a * flat, P = [[t - a, 0], [t - b, out], [t + b, out], [t + a, 0]], H = (y1 - y0) / floors;
  for (let i = 0; i < 3; i++) { const p = f.p(...P[i]), q = f.p(...P[i + 1]), L = Math.hypot(p[0] - q[0], p[1] - q[1]); k.wall(p, q, y0, y1, { wall, finish, glass, refl, bay: i === 1 ? Math.max(1.1, L / Math.max(1, Math.round(L / 1.5))) : L, floor: H, win, recess: .1, bars, metal }, 0, i + 5); }
  quad(k, P.map(([u, o]) => f.at(u, o, y1)), [tone(k, trim)], up, finish); quad(k, P.map(([u, o]) => f.at(u, o, y0)), [tone(k, trim, .4)], [0, -1, 0], finish);
  if (k.lod) return;
  for (let j = 0; j <= floors; j++) for (let i = 0; i < 3; i++) { const g = frame(f.p(...P[i]), f.p(...P[i + 1])), y = Math.min(y1 - lip, y0 + j * H); slab(k, g, -.03, g.L + .03, y, y + lip, -.02, .09, trim, { finish, left: false, right: false }); }
}
export function flag(k, f, t, y, c, { l = 2.6, d = 1.5, rise = 1.1 } = {}) {
  const a = f.at(t, 0, y), b = f.at(t, l, y + rise); beam(k, a, b, .06, '#c9c6bb');
  const P = (u, v) => { const o = .5 + (l - .6) * u, w = Math.sin(u * 5 + v * 2 + t) * .1; return f.at(t + w, o, y + rise * o / l - v * d); }, n = k.lod ? 2 : 4;
  for (let i = 0; i < n; i++) { const e = Array.isArray(c) ? c[Math.min(c.length - 1, Math.floor(i / n * c.length))] : c; for (const s of [1, -1]) quad(k, [P(i / n, 0), P((i + 1) / n, 0), P((i + 1) / n, 1), P(i / n, 1)], [tone(k, e, s > 0 ? 1 : .82)], [f.u[0] * s, 0, f.u[1] * s], SURF.CANVAS); }
}
export function striped(k, f, t0, t1, y, { out = 1.2, drop = .7, colours = ['#1f6f6c', '#e9e5da'], step = .42, valance = .24 } = {}) {
  const n = k.lod ? 1 : Math.max(2, Math.round((t1 - t0) / step)), d = [-f.n[0] * drop, -out, -f.n[1] * drop];
  for (let i = 0; i < n; i++) { const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, c = colours[i % colours.length]; quad(k, [f.at(a, out, y - drop), f.at(b, out, y - drop), f.at(b, 0, y), f.at(a, 0, y)], [tone(k, c), tone(k, c), tone(k, c, .86), tone(k, c, .86)], d.map(v => -v), SURF.CANVAS); quad(k, [f.at(a, out, y - drop - valance), f.at(b, out, y - drop - valance), f.at(b, out, y - drop), f.at(a, out, y - drop)], [tone(k, c, .9)], [f.n[0], 0, f.n[1]], SURF.CANVAS); }
  quad(k, [f.at(t0, out, y - drop - .02), f.at(t1, out, y - drop - .02), f.at(t1, 0, y - .03), f.at(t0, 0, y - .03)], [tone(k, colours[0], .4)], d, SURF.CANVAS);
  for (const [t, s] of [[t0, -1], [t1, 1]]) quad(k, [f.at(t, 0, y), f.at(t, out, y - drop), f.at(t, out, y - drop - valance), f.at(t, 0, y - drop)], [tone(k, colours[0], .8)], [f.u[0] * s, 0, f.u[1] * s], SURF.CANVAS);
}

const puff = (F, place, x, y, z, r = .2) => {
  const { k, g } = F, n = k.mobile ? 6 : 9, rows = [[.5, -.95], [1, -.1], [.74, .68], [0, 1.1]], c = [2.15, 2, 1.68], at = (i, [e, h]) => { const a = i / n * 6.2832, [u, v] = place([x + Math.cos(a) * r * e, z + Math.sin(a) * r * e]); return [u, y + h * r, v]; };
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const P = [at(i, rows[j]), at(i + 1, rows[j]), at(i + 1, rows[j + 1]), at(i, rows[j + 1])]; g.room(j === 2 ? P.slice(0, 3) : P, c); }
};
export function lamps(F, place, list, pools) {
  const { k } = F;
  for (const { x, z, one, tall = 3.5 } of list) {
    k.cyl(x, z, .27, .17, 0, .8, IRON, { seg: 8 }); k.cyl(x, z, .075, .055, .8, one ? tall : tall + .8, IRON, { seg: 6, cap: false });
    if (!k.lod) for (const y of [.86, tall - .1]) k.cyl(x, z, .12, .12, y, y + .1, IRON, { seg: 8 });
    if (one) { k.cyl(x, z, .1, .14, tall, tall + .12, IRON, { seg: 8 }); puff(F, place, x, tall + .36, z, .22); k.cyl(x, z, .09, .01, tall + .6, tall + .8, IRON, { seg: 6 }); beam(k, [x - .42, tall - .5, z], [x + .42, tall - .5, z], .05, IRON); pools.push([x, z]); continue; }
    k.cyl(x, z, .09, .01, tall + .8, tall + 1.1, IRON, { seg: 6 });
    for (const s of [-1, 1]) { const q = x + s * .62; beam(k, [x, tall + .12, z], [x + s * .4, tall, z], .06, IRON); beam(k, [x + s * .4, tall, z], [q, tall + .28, z], .06, IRON); k.cyl(q, z, .1, .11, tall + .26, tall + .36, IRON, { seg: 6 }); puff(F, place, q, tall + .55, z); k.cyl(q, z, .06, .01, tall + .76, tall + .92, IRON, { seg: 5 }); }
    pools.push([x, z]);
  }
}
export function glows(k, list, r = 4.6) {
  if (k.lod || !list.length) return;
  const T = k.T, disc = new T.CircleGeometry(r, 16), n = disc.attributes.position.count, c = new Float32Array(n * 3), P = [], C = [], I = []; c.set([.34, .26, .15]);
  disc.rotateX(-Math.PI / 2);
  list.forEach(([x, z], j) => { for (let i = 0; i < n; i++) { P.push(disc.attributes.position.getX(i) + x, .27, disc.attributes.position.getZ(i) + z); C.push(c[i * 3], c[i * 3 + 1], c[i * 3 + 2]); } for (const i of disc.index.array) I.push(i + j * n); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere();
  k.extras.push(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false }))); nightOnly(k);
}

const strap = (k, a, b, y0, y1, c, e = .02) => { const n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...n) || 1; for (const s of [1, -1]) { const o = [n[0] / l * s, n[1] / l * s]; quad(k, [[a[0] + o[0] * e, y0[0], a[1] + o[1] * e], [b[0] + o[0] * e, y0[1], b[1] + o[1] * e], [b[0] + o[0] * e, y1[1], b[1] + o[1] * e], [a[0] + o[0] * e, y1[0], a[1] + o[1] * e]], [tone(k, c)], [o[0], 0, o[1]], SURF.IRON); } };
export function fence(k, run, { h = 1.05, kerb = .16, every = 22 } = {}) {
  let walked = 0;
  const pillar = (p, r) => { k.box(p[0], p[1], .46, .46, 0, h + .34, STONE, { rot: r, finish: SURF.GRANITE, bottom: false }); if (!k.lod) k.box(p[0], p[1], .56, .56, h + .34, h + .46, STONE, { rot: r, finish: SURF.GRANITE }); };
  run.slice(1).forEach((b, i) => {
    const f = frame(run[i], b), step = k.lod ? 1.7 : k.mobile ? .58 : .3, n = Math.round(f.L / step), y = h * .78;
    if (kerb) slab(k, f, 0, f.L, 0, kerb, -.15, .15, STONE, { finish: SURF.GRANITE, rear: true, left: false, right: false, bottom: false, lo: .8 });
    for (const v of [kerb + .1, y]) strap(k, f.p(0), f.p(f.L), [v, v], [v + .05, v + .05], IRON, .025);
    for (let j = 0; j <= n; j++) {
      const t = f.L * j / n, p = f.p(t), q = f.p(t, 0), w = [f.u[0] * .013, f.u[1] * .013];
      strap(k, [p[0] - w[0], p[1] - w[1]], [q[0] + w[0], q[1] + w[1]], [kerb, kerb], [y + .04, y + .04], IRON, .012);
      if (k.lod || j === n) continue;
      const s = f.L / n, m = k.mobile ? 4 : 6, at = e => [f.p(t + s * e), y + Math.sin(e * Math.PI) * h * .24];
      for (let e = 0; e < m; e++) { const [c, u] = at(e / m), [d, v] = at((e + 1) / m); strap(k, c, d, [u, v], [u + .03, v + .03], IRON, .012); }
    }
    for (let t = i ? every - walked : 0; t < f.L - 2; t += every) { pillar(f.p(t), f.rot); walked = f.L - t; }
  });
  const a = run[run.length - 2], b = run[run.length - 1]; pillar(b, Math.atan2(b[1] - a[1], b[0] - a[0]));
}

const BLOOM = [['#d6456a', '#f1ece0', '#e9b93a'], ['#7b5ea8', '#efe9dc', '#d86a9a'], ['#e2572f', '#f0b83a', '#f4efe2'], ['#c8324b', '#e88bb0', '#f3efe6']];
export function bloom(k, x0, x1, z0, z1, y, seed, { gap = .42, tall = .34 } = {}) {
  const R = rng(seed), g = k.batches.body, e = gap * (k.lod ? 1.9 : k.mobile ? 1.4 : .82), lean = k.mobile || k.lod, petals = lean ? 4 : 5, leaves = lean ? 5 : 6, C = BLOOM[Math.floor(R() * 4)], flip = (a, b, c, n) => { g.tri(a, b, c, n); };
  const nx = Math.max(1, Math.ceil((x1 - x0) / e)), nz = Math.max(1, Math.ceil((z1 - z0) / e - .25));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + (x1 - x0) * (i + .5) / nx, z = z0 + (z1 - z0) * (j + .5) / nz;
    const X = x + (R() - .5) * e * .7, Z = z + (R() - .5) * e * .6, r = .17 + R() * .1, h = tall * (.75 + R() * .5), leaf = ['#4f6e38', '#5f8043', '#6c8a4a'][(i + j) % 3], turn = R() * 6;
    for (let q = 0; q < leaves; q++) {
      const a = turn + q * 6.2832 / leaves, c = Math.cos(a), s = Math.sin(a), w = .085, N = [c * .5, .8, s * .5], put = (o, v, u, t) => g.v([X + c * o - s * u, y + v + .15, Z + s * o + c * u], N, o, v, tone(k, leaf, t), 0);
      const A = put(.02, 0, 0, .5), B = put(r * .7, h * .72, w, 1), D = put(r * .7, h * .72, -w, 1), E = put(r * 1.5, h * .5, 0, 1.2);
      flip(A, B, D, [c, .6, s]); flip(D, B, E, [c * .4, 1, s * .4]); if (!lean) flip(A, D, B, [-c, .1, -s]);
    }
    if (k.lod && (i + j) % 2) continue;
    for (let q = 0; q < 2; q++) {
      const a = turn + Math.round(1 + q * 2.6) * 6.2832 / leaves, o = r * (.55 + R() * .4), cx = X + Math.cos(a) * o, cz = Z + Math.sin(a) * o, v = h * (.5 + R() * .14), d = .062 + R() * .025, c = C[(i + q + (R() < .2 ? 1 : 0)) % 3], ring = Array.from({ length: petals }, (_, u) => { const b = u * 6.2832 / petals; return g.v([cx + Math.cos(b) * d, y + v + .15, cz + Math.sin(b) * d], [Math.cos(b) * .5, .85, Math.sin(b) * .5], 0, 0, tone(k, c), 0); }), top = g.v([cx, y + v + .19, cz], up, 0, 0, tone(k, c, 1.2), 0);
      for (let u = 0; u < petals; u++) flip(ring[u], ring[(u + 1) % petals], top, up);
    }
  }
}
export function tray(k, x0, x1, z0, z1, h, seed, { stone = STONE, rim = .14, lip = false, finish = SURF.GRANITE, tall } = {}) {
  const f = frame([x0, z0], [x1, z0]), d = z1 - z0, o = { finish, lo: .78, rear: true, bottom: false };
  slab(k, f, 0, f.L, 0, h, 0, rim, stone, o); slab(k, f, 0, f.L, 0, h, d - rim, d, stone, o); for (const t of [0, f.L - rim]) slab(k, f, t, t + rim, 0, h, rim, d - rim, stone, { ...o, rear: false });
  if (lip && !k.lod) for (const [a, b] of [[-.04, rim], [d - rim, d + .04]]) slab(k, f, -.04, f.L + .04, h - .09, h + .02, a, b, stone, { ...o, bottom: true });
  quad(k, [f.at(rim, rim, h - .05), f.at(f.L - rim, rim, h - .05), f.at(f.L - rim, d - rim, h - .05), f.at(rim, d - rim, h - .05)], [tone(k, '#45352a')], up, SURF.GRAVEL);
  bloom(k, x0 + rim, x1 - rim, z0 + rim, z1 - rim, h - .06, seed, { tall });
}
export function treebed(k, x, z, seed) {
  const w = .84, d = .68, G = tone(k, STONE), flat = (a, b, c, e, y, t, m) => quad(k, [[x + a, y, z + e], [x + b, y, z + e], [x + b, y, z + c], [x + a, y, z + c]], [t], up, m);
  flat(-w, w, -d, d, .03, tone(k, '#4a382b'), SURF.GRAVEL); for (const s of [-1, 1]) { flat(-w - .1, w + .1, Math.min(s * d, s * (d + .1)), Math.max(s * d, s * (d + .1)), .04, G, SURF.GRANITE); flat(Math.min(s * w, s * (w + .1)), Math.max(s * w, s * (w + .1)), -d, d, .04, G, SURF.GRANITE); }
  for (const s of [-1, 1]) bloom(k, x - w + .06, x + w - .06, z + (s > 0 ? .3 : -d + .04), z + (s > 0 ? d - .04 : -.3), .02, seed + s + 1, { gap: .36, tall: .26 });
  if (k.lod) return;
  const q = [[-w, -d], [w, -d], [w, d], [-w, d]]; q.forEach(([a, b], i) => { const [c, e] = q[(i + 1) % 4]; k.cyl(x + a, z + b, .03, .025, 0, .5, IRON, { seg: 4 }); beam(k, [x + a, .42, z + b], [x + c, .42, z + e], .025, IRON); });
}
export function grate(k, x, z) {
  const A = tone(k, '#45413c'), B = tone(k, '#1d1815'), r = .76, flat = (a, b, c, d, y, t) => quad(k, [[x + a, y, z + d], [x + b, y, z + d], [x + b, y, z + c], [x + a, y, z + c]], [t], up, SURF.IRON);
  flat(-r - .1, r + .1, -r - .1, r + .1, .022, tone(k, STONE)); flat(-r, r, -r, r, .03, A); flat(-.3, .3, -.3, .3, .036, tone(k, '#3f2f23'));
  if (!k.lod) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const o = -.62 + i * .25; flat(o - .035, o + .035, s > 0 ? .36 : -.68, s > 0 ? .68 : -.36, .037, B); if (Math.abs(o) < .32) flat(s > 0 ? .36 : -.68, s > 0 ? .68 : -.36, o - .035, o + .035, .037, B); }
}
export function stairwell(k, [x0, x1, z0, z1]) {
  const f = frame([x0, z0], [x1, z0]), d = z1 - z0, w = .32, o = { finish: SURF.GRANITE, rear: true, bottom: false, lo: .82 }, c = '#b3aea2';
  slab(k, f, 0, f.L, 0, .95, 0, w, c, o); slab(k, f, 0, f.L, 0, .95, d - w, d, c, o); slab(k, f, 0, w, 0, .95, w, d - w, c, o);
  for (const a of [0, d - w]) slab(k, f, -.05, f.L + .05, .95, 1.07, a - .05, a + w + .05, c, { ...o, bottom: true }); slab(k, f, -.05, w + .05, .95, 1.07, w, d - w, c, o);
  const n = 9; for (let i = 0; i < n; i++) { const t = f.L - (i + 1) * (f.L - w) / n, e = Math.max(.05, .62 - i * .075); quad(k, [f.at(t, w, .03), f.at(t + (f.L - w) / n, w, .03), f.at(t + (f.L - w) / n, d - w, .03), f.at(t, d - w, .03)], [tone(k, '#8f8a80', e)], up, SURF.GRANITE); quad(k, [f.at(t + .02, w, .034), f.at(t + .09, w, .034), f.at(t + .09, d - w, .034), f.at(t + .02, d - w, .034)], [tone(k, '#d8b23a', e)], up); }
  for (const a of [w + .1, d - w - .1]) { beam(k, f.at(f.L - .15, a, 0), f.at(f.L - .15, a, 1), .05, '#9da3a5'); beam(k, f.at(f.L - .15, a, 1), f.at(w, a, 1.02), .05, '#9da3a5'); }
}
export function shell(k, T, ring, { H, base, top = .6, streets = ['n'], wall, finish = 0, rows, bay = 2.6, win = [.5, .6], bars = [1, 1], glass = '#3a4952', sash = '#2f3538', refl = .35, recess = .26, sill = [.09, .06], lintel = null, trim = wall, side = {}, crown = null, height = .7, units: n = 4, least = 2, only = null, cols = null }, { windows, cornice }) {
  const out = [];
  for (const f of T.faces(ring)) {
    if (!streets.includes(f.dir) || f.L < least || only && !only(f)) { k.wall(f.a, f.b, 0, H, { wall, finish, glass, refl, bay: 3.2, floor: (H - base) / rows, win: [.4, .52], recess: .2, bars: [1, 1], ...side }, 0, f.i + 1); continue; }
    windows(k, f, { y0: base, y1: H - top, cols: cols ?? Math.max(1, Math.round(f.L / bay)), rows, wall, finish, win, bars, glass, sash, refl, recess, sill, lintel, trim, seed: f.i + 2 });
    slab(k, f, 0, f.L, H - top, H, -.5, 0, wall, { finish, top: false, bottom: false, left: false, right: false });
    if (crown) cornice(k, f, H + (crown.up ?? .25), crown.h, crown.out, crown.c ?? trim, { dentil: crown.dentil ?? .6, ends: crown.ends ?? true });
    out.push(f);
  }
  T.lid(k, ring, H, wall, { height, finish }); if (n) T.clutter(k, ring, H, n);
  return out;
}

export function wing(f, deep, size, pier) {
  const near = f.from[1] < f.to[1], n = Math.max(1, Math.round((f.L - deep) / size)), rest = Array.from({ length: n }, (_, i) => [deep + (f.L - deep) * i / n + pier / 2, deep + (f.L - deep) * (i + 1) / n - pier / 2]), O = [[pier, deep - pier / 2], ...rest];
  return { O: near ? O : O.map(([a, b]) => [f.L - b, f.L - a]), first: 0 };
}
