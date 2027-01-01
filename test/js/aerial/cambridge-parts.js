import { SURF, rng, beam } from './kit.js';
import { span, facing, turn } from './westend-parts.js';
import { onTod } from '../night.js';
import { shrub, leafOut, globes } from './park-parts.js';
import { Glasshouse } from './glasshouse.js';
import { share, makers } from './shared.js';
import { finish } from '../steps.js';
import { lawnCuts } from '../lawns.js';
import { meterGeometry, CELL } from '../street-furniture.js';

const shades = new Map();
export const tone = (k, c, m = 1) => {
  if (!shades.has(c)) { const q = new k.T.Color(c); shades.set(c, [q.r, q.g, q.b]); }
  return shades.get(c).map(v => Math.min(1, v * m));
};
export function frame(a, b) {
  const L = span(a, b), n = facing(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], p = (t, o = 0) => [a[0] + u[0] * t + n[0] * o, a[1] + u[1] * t + n[1] * o];
  return { a, b, L, n, u, rot: turn(a, b), p, at: (t, o, y) => { const q = p(t, o); return [q[0], y, q[1]]; } };
}
export function quad(k, P, cols, n, finish = 0, metal = false) {
  const g = k.batches[metal ? 'metal' : 'body'], q = Math.hypot(...n) || 1, m = n.map(v => v / q), up = Math.abs(m[1]) > .7, l = Math.hypot(m[0], m[2]) || 1;
  const id = P.map((p, i) => g.v([p[0], p[1] + .15, p[2]], m, up ? p[0] : (p[0] * m[2] - p[2] * m[0]) / l, up ? p[2] : p[1], cols[i] || cols[0], finish));
  for (let i = 1; i < id.length - 1; i++) g.tri(id[0], id[i], id[i + 1], m);
}
export function slab(k, f, t0, t1, y0, y1, o0, o1, c, { finish = 0, metal = false, top = true, bottom = true, left = true, right = true, rear = false, lo = 1, hi = 1, under = .45 } = {}) {
  const A = tone(k, c, lo), B = tone(k, c, hi), C = tone(k, c, lo * .55), D = tone(k, c, hi * .55), P = f.at, n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], back = u.map(v => -v);
  quad(k, [P(t0, o1, y0), P(t1, o1, y0), P(t1, o1, y1), P(t0, o1, y1)], [A, A, B, B], n, finish, metal);
  if (left) quad(k, [P(t0, o0, y0), P(t0, o1, y0), P(t0, o1, y1), P(t0, o0, y1)], [C, A, B, D], back, finish, metal);
  if (right) quad(k, [P(t1, o1, y0), P(t1, o0, y0), P(t1, o0, y1), P(t1, o1, y1)], [A, C, D, B], u, finish, metal);
  if (rear) quad(k, [P(t1, o0, y0), P(t0, o0, y0), P(t0, o0, y1), P(t1, o0, y1)], [A, A, B, B], [-f.n[0], 0, -f.n[1]], finish, metal);
  if (bottom) quad(k, [P(t0, o0, y0), P(t1, o0, y0), P(t1, o1, y0), P(t0, o1, y0)], [tone(k, c, under * .7), tone(k, c, under * .7), tone(k, c, under), tone(k, c, under)], [0, -1, 0], finish, metal);
  if (top) quad(k, [P(t0, o1, y1), P(t1, o1, y1), P(t1, o0, y1), P(t0, o0, y1)], [B, B, D, D], [0, 1, 0], finish, metal);
}
export function lattice(k, f, { t0 = 0, t1 = f.L, y0, y1, bays, floors, pier = [.5, .2], band = [.6, .12], back = .4, colour, spandrel = colour, finish = 0, soot = .82, cap = true }) {
  const H = (y1 - y0) / floors, W = (t1 - t0) / bays;
  for (let i = cap ? 0 : 1; i <= floors; i++) {
    const a = i ? y0 + i * H - band[0] * .62 : y0, b = i < floors ? y0 + i * H + band[0] * .38 : y1;
    slab(k, f, t0, t1, a, b, -back, band[1], spandrel, { finish, left: false, right: false, lo: soot, hi: 1 });
  }
  for (let i = 0; i <= bays; i++) {
    const c = t0 + i * W, a = Math.max(t0, c - pier[0] / 2), b = Math.min(t1, c + pier[0] / 2);
    slab(k, f, a, b, y0, y1, -back, pier[1], colour, { finish, top: false, bottom: y0 > .5, lo: .86, hi: 1.02 });
  }
}
export function panels(k, f, { t0 = 0, t1 = f.L, y0, y1, cols, rows, colour, out = .05, joint = .1, finish = 0, seed = 1, skip = () => false, streak = .1 }) {
  const R = rng(seed), W = (t1 - t0) / cols, H = (y1 - y0) / rows, n = [f.n[0], 0, f.n[1]], dark = tone(k, colour, .66);
  quad(k, [f.at(t0, 0, y0), f.at(t1, 0, y0), f.at(t1, 0, y1), f.at(t0, 0, y1)], [dark], n, finish);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (skip(i, j)) continue;
    const a = t0 + i * W + joint / 2, b = t0 + (i + 1) * W - joint / 2, c = y0 + j * H + joint / 2, d = y0 + (j + 1) * H - joint / 2, m = .95 + R() * .08, s = 1 - streak * (.4 + R());
    quad(k, [f.at(a, out, c), f.at(b, out, c), f.at(b, out, d), f.at(a, out, d)], [tone(k, colour, m), tone(k, colour, m * (.97 + R() * .05)), tone(k, colour, m * s), tone(k, colour, m * (s + .03))], n, finish);
  }
}
export function pleat(k, f, t0, t1, y0, y1, out, peak, colour, { metal = false, finish = 0, lo = .8, lids = true, second = colour } = {}) {
  const m = t0 + (t1 - t0) * peak, P = f.at, side = (a, b, oa, ob, c, x) => {
    const d = b - a, e = ob - oa, n = [f.n[0] * d - f.u[0] * e, 0, f.n[1] * d - f.u[1] * e], A = tone(k, c, x * (oa < ob ? .62 : 1)), B = tone(k, c, x * (ob < oa ? .62 : 1));
    quad(k, [P(a, oa, y0), P(b, ob, y0), P(b, ob, y1), P(a, oa, y1)], [A.map(v => v * lo), B.map(v => v * lo), B, A], n, finish, metal);
  };
  if (peak > .02) side(t0, m, 0, out, colour, 1);
  if (peak < .98) side(m, t1, out, 0, second, .94);
  if (lids) for (const [y, s] of [[y0, -1], [y1, 1]]) quad(k, [P(t0, 0, y), P(m, out, y), P(t1, 0, y)], [tone(k, colour, s < 0 ? .35 : .9)], [0, s, 0], finish, metal);
}
export function curtain(k, f, t0, t1, y0, y1, out, { cols, floors, glass = '#4d7f9c', bar = '#dfe5e6', spandrel = '#8fb0ac', refl = .55, cap = .25 }) {
  const P = f.p, W = (t1 - t0) / cols, H = (y1 - y0) / floors, spec = { wall: bar, glass, refl, bay: W, floor: H, win: [.985, .985], recess: .03, bars: [0, 0], metal: .2 };
  k.wall(P(t0, out), P(t1, out), y0, y1, spec, 0, 3);
  k.wall(P(t0, 0), P(t0, out), y0, y1, { ...spec, bay: out }, 0, 5); k.wall(P(t1, out), P(t1, 0), y0, y1, { ...spec, bay: out }, 0, 6);
  for (let j = 0; j < floors; j++) slab(k, f, t0 - .02, t1 + .02, y0 + j * H + .1, y0 + j * H + .95, out - .02, out + .025, spandrel, { metal: true, left: false, right: false, top: false, bottom: false, lo: .8 });
  for (let j = 0; j <= floors; j++) for (const d of j && j < floors ? [0, 1.02] : [0]) { const y = Math.min(y1 - .16, y0 + j * H + d); slab(k, f, t0 - .1, t1 + .1, y, y + .15, 0, out + .12, bar, { metal: true, lo: .92 }); }
  for (let i = 0; i <= cols; i++) { const t = t0 + i * W; slab(k, f, Math.max(t0, t - .04), Math.min(t1, t + .04), y0, y1, out, out + .08, bar, { metal: true, top: false, bottom: false }); }
  quad(k, [f.at(t0, 0, y0), f.at(t1, 0, y0), f.at(t1, out, y0), f.at(t0, out, y0)], [tone(k, bar, .5)], [0, -1, 0]);
  if (cap) slab(k, f, t0 - .15, t1 + .15, y1, y1 + cap, 0, out + .18, bar, { metal: true });
}
export function awning(k, f, t0, t1, y, { out = 1.2, drop = .7, colour = '#3b5f8a', valance = .22, finish = SURF.CANVAS, base = 0 } = {}) {
  const P = f.at, A = tone(k, colour), B = tone(k, colour, .82), D = tone(k, colour, .4), n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], o = base + out;
  quad(k, [P(t0, o, y - drop), P(t1, o, y - drop), P(t1, base, y), P(t0, base, y)], [A, A, B, B], [f.n[0] * drop, out, f.n[1] * drop], finish);
  quad(k, [P(t0, o, y - drop - .01), P(t1, o, y - drop - .01), P(t1, base, y - .02), P(t0, base, y - .02)], [D], [-f.n[0] * drop, -out, -f.n[1] * drop], finish);
  quad(k, [P(t0, o, y - drop - valance), P(t1, o, y - drop - valance), P(t1, o, y - drop), P(t0, o, y - drop)], [B, B, A, A], n, finish);
  for (const [t, s] of [[t0, -1], [t1, 1]]) quad(k, [P(t, base, y - drop - valance * .5), P(t, o, y - drop - valance), P(t, o, y - drop), P(t, base, y)], [D, B, A, B], u.map(v => v * s), finish);
}
export function sheet(T) {
  const p = [], n = [], uv = [], idx = [];
  return {
    get size() { return idx.length; },
    add(P, N, r) { const s = p.length / 3; P.forEach((q, j) => { p.push(q[0], q[1] + .15, q[2]); n.push(...N); uv.push(j === 1 || j === 2 ? r[2] : r[0], j > 1 ? r[3] : r[1]); }); idx.push(s, s + 1, s + 2, s, s + 2, s + 3); },
    mesh(material) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
      const m = new T.Mesh(g, material); m.receiveShadow = true; m.name = 'cambridge-signs'; return m;
    },
  };
}
const atlases = new Map(), glow = [];
let night = 0;
onTod('cambridge-signs', cur => { night = cur.night; for (const f of glow) f(); });
const plans = new Map();
export const announce = (key, list, options) => plans.set(key, mobile => [list, { ...options, scale: mobile ? 1 : 2 }]);
makers.set('atlas', function* (T, key) { return atlases.get(key)?.material ?? (plans.has(key) ? (yield* atlasSteps(T, key, ...plans.get(key)(announce.mobile))).material : null); });
export const atlas = (T, key, list, options) => finish(atlasSteps(T, key, list, options));
function* atlasSteps(T, key, list, { size = 1024, scale = 1, day = .12, lit = .9 } = {}) {
  if (atlases.has(key)) return atlases.get(key);
  const cv = document.createElement('canvas'), at = {}, c = (cv.width = cv.height = size * scale, cv.getContext('2d'));
  c.scale(scale, scale);
  let x = 2, y = 2, row = 0;
  for (const [name, w, h, draw] of [...list].sort((a, b) => b[2] - a[2])) {
    if (x + w + 2 > size) { x = 2; y += row + 4; row = 0; }
    yield; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(c, w, h); c.restore();
    at[name] = [(x + .5) / size, 1 - (y + h - .5) / size, (x + w - .5) / size, 1 - (y + .5) / size, w / h];
    x += w + 4; row = Math.max(row, h);
  }
  if (y + row > size) throw new Error('sign atlas ' + key + ' is too small: ' + (y + row));
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const material = new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: day, roughness: .55, alphaTest: .4 });
  if (atlases.has(key)) { t.dispose(); material.dispose(); return atlases.get(key); }
  const out = { at, material: share(material, 'atlas', key) };
  atlases.set(key, out);
  const follow = () => { material.emissiveIntensity = day + (lit - day) * night; };
  glow.push(follow); follow();
  return out;
}

const IRON = '#1b1e20', STEEL = '#9da3a5', GRANITE = '#a7a39a';
const face = (x, z, s) => frame([x - .5 * s, z], [x + .5 * s, z]);
const ring = (k, x, z, r0, r1, y, colour, n = 10, finish = 0) => k.poly(Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r1, y, z + Math.sin(a) * r1]; }), colour, finish, [0, 1, 0]);

function head(k, x, z, dx, dz, top, glow) {
  const reach = 1.55, pts = [[0, -.95], [.34, -.28], [.8, .1], [1.25, .12], [reach, -.1]], at = ([o, h]) => [x + dx * o, top + h, z + dz * o];
  for (let i = 1; i < pts.length; i++) beam(k, at(pts[i - 1]), at(pts[i]), .085, IRON, { metal: true });
  beam(k, at([.03, -1.5]), at([.52, -.18]), .05, IRON, { metal: true });
  const [a, , c] = at([reach, 0]);
  k.cyl(a, c, .07, .05, top - .32, top - .08, IRON, { seg: 6, metal: true }); k.cyl(a, c, .3, .09, top - .68, top - .32, IRON, { seg: 10, metal: true, cap: false }); k.cyl(a, c, .33, .3, top - .74, top - .68, IRON, { seg: 10, metal: true, cap: false });
  k.cyl(a, c, .12, .25, top - .9, top - .7, '#e9e1cb', { seg: 8, cap: false });
  glow.push([a, top - .84, c, '#ffd9a0']);
}
export function lamp(k, x, z, arms, glow, tall = 8.6) {
  k.cyl(x, z, .3, .27, 0, .22, IRON, { seg: 10, metal: true }); k.cyl(x, z, .24, .17, .22, .95, IRON, { seg: 10, metal: true }); k.cyl(x, z, .2, .2, .95, 1.06, IRON, { seg: 10, metal: true }); k.cyl(x, z, .125, .075, 1.06, tall - .2, IRON, { seg: 8, metal: true, cap: false });
  for (const y of [2.9, tall - 1.5]) k.cyl(x, z, .15, .15, y, y + .1, IRON, { seg: 8, metal: true }); k.cyl(x, z, .1, .015, tall - .2, tall + .18, IRON, { seg: 6, metal: true });
  for (const [dx, dz] of arms) head(k, x, z, dx, dz, tall - .1, glow);
}
export function pit(k, x, z, s, seed) {
  const R = rng(seed), f = face(x, z, 1), w = .78, d = .62;
  quad(k, [f.at(.5 - w, -d, .03), f.at(.5 + w, -d, .03), f.at(.5 + w, d, .03), f.at(.5 - w, d, .03)], [tone(k, '#4a382b')], [0, 1, 0], SURF.GRAVEL);
  for (const [a, b, c, e] of [[-w - .09, w + .09, d, d + .09], [-w - .09, w + .09, -d - .09, -d]]) quad(k, [f.at(.5 + a, c, .035), f.at(.5 + b, c, .035), f.at(.5 + b, e, .035), f.at(.5 + a, e, .035)], [tone(k, GRANITE)], [0, 1, 0], SURF.GRANITE);
  for (const a of [-1, 1]) { const c = .5 + a * (w + .045); quad(k, [f.at(c - .045, -d, .035), f.at(c + .045, -d, .035), f.at(c + .045, d, .035), f.at(c - .045, d, .035)], [tone(k, GRANITE)], [0, 1, 0], SURF.GRANITE); }
  if (k.lod) return;
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = f.p(.5 + i * w * .86, j * d * .82); k.cyl(p[0], p[1], .035, .03, 0, .62, IRON, { seg: 5 }); }
  const tint = ['#c9527a', '#e6c04b', '#d9d6ea', '#b5452f'][Math.floor(R() * 4)];
  for (let i = 0; i < 9; i++) { const a = i * .7 + R() * .4, r = .34 + R() * .2, p = [x + Math.cos(a) * r * 1.2, z + Math.sin(a) * r]; k.dome(p[0], p[1], .15, .02, .17, '#4e6b3a', { seg: 5, rings: 2, finish: SURF.SHRUB }); if (i % 2) k.dome(p[0], p[1], .06, .17, .07, tint, { seg: 5, rings: 2 }); }
}
function wheel(k, c, u, r, y) {
  const n = k.lod ? 8 : 12, at = (a, q) => [c[0] + u[0] * Math.cos(a) * q, y + Math.sin(a) * q, c[1] + u[1] * Math.cos(a) * q];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; for (const s of [1, -1]) k.poly([at(a, r), at(b, r), at(b, r - .045), at(a, r - .045)], '#1d1e1f', 0, [-u[1] * s, 0, u[0] * s]); }
  for (let i = 0; i < 3; i++) beam(k, at(i * 1.05, r), at(i * 1.05 + Math.PI, r), .012, STEEL, { metal: true });
}
export function bike(k, x, z, rot, colour, seed) {
  const u = [Math.cos(rot), Math.sin(rot)], v = [-u[1], u[0]], at = (o, y, s = 0) => [x + u[0] * o + v[0] * s, y, z + u[1] * o + v[1] * s], r = .34, m = { metal: true };
  wheel(k, [x - u[0] * .52, z - u[1] * .52], u, r, r); wheel(k, [x + u[0] * .52, z + u[1] * .52], u, r, r);
  const bb = at(-.08, .3), seat = at(-.24, .82), top = at(.34, .8);
  for (const [a, b, w] of [[bb, seat, .035], [bb, top, .045], [seat, top, .035], [bb, at(-.52, r), .028], [seat, at(-.52, r), .022], [at(.36, .92), at(.52, r), .032]]) beam(k, a, b, w, colour, m);
  beam(k, at(.33, .98, -.24), at(.33, .98, .24), .028, '#202224', m); k.box(at(-.27, 0)[0], at(-.27, 0)[2], .25, .13, .86, .92, '#17181a', { rot }); beam(k, seat, at(-.26, .88), .025, STEEL, m);
  if (seed % 3 === 0) k.box(at(.5, 0)[0], at(.5, 0)[2], .26, .32, .82, 1.04, '#3a3027', { rot });
}
export function rack(k, p, i) {
  const R = rng(300 + i), rot = R() < .5 ? .08 : -.1, n = 10, at = a => [p.x + Math.cos(a) * .36, .78 + Math.sin(a) * .36, p.z];
  beam(k, [p.x, 0, p.z], [p.x, .44, p.z], .07, STEEL, { metal: true }); for (let j = 0; j < n; j++) beam(k, at(j / n * Math.PI * 2), at((j + 1) / n * Math.PI * 2), .05, STEEL, { metal: true });
  const C = ['#2c5f9a', '#9c2f2a', '#23272a', '#3d7a5b', '#c9c4b8', '#d08a2c'];
  for (let j = 0; j < p.bikes; j++) bike(k, p.x + (R() - .5) * .2, p.z + (j ? -.2 : .2), rot + (j ? Math.PI : 0), C[Math.floor(R() * 6)], Math.floor(R() * 9));
}
export function seat(k, p) {
  const f = face(p.x, p.z, p.s > 0 ? 1 : -1), w = .95;
  for (const o of [-.2, -.07, .06, .19]) slab(k, f, .5 - w, .5 + w, .42, .47, o - .055, o + .055, '#7d5a3c', { finish: SURF.NONE, left: !k.lod, right: !k.lod, rear: o < -.1 });
  for (const y of [.56, .7, .84]) slab(k, f, .5 - w, .5 + w, y, y + .1, -.3 - (y - .5) * .2, -.25 - (y - .5) * .2, '#7d5a3c', { left: false, right: false, rear: true });
  for (const t of [-.84, 0, .84]) { beam(k, f.at(.5 + t, .22, 0), f.at(.5 + t, .2, .62), .06, IRON, { metal: true }); beam(k, f.at(.5 + t, -.24, 0), f.at(.5 + t, -.36, .96), .06, IRON, { metal: true }); beam(k, f.at(.5 + t, -.28, .62), f.at(.5 + t, .24, .62), .05, IRON, { metal: true }); }
}
export function paper(k, p, i) {
  const f = face(p.x, p.z, -p.s), C = ['#1e4f96', '#b5322a', '#d6a02a', '#2d6b47', '#dedad0', '#26292b'];
  for (let j = 0; j < p.n; j++) {
    const t = .5 + (j - (p.n - 1) / 2) * .54, c = C[(i * 2 + j * 5) % 6];
    slab(k, f, t - .22, t + .22, .3, 1.12, -.2, .2, c, { lo: .8, rear: true }); slab(k, f, t - .2, t + .2, 1.12, 1.2, -.2, .12, c, { rear: true }); slab(k, f, t - .17, t + .17, .66, 1.05, .2, .215, '#cfd6d8', { metal: true }); slab(k, f, t - .13, t + .13, .7, 1, .215, .222, '#efeadd'); slab(k, f, t - .16, t + .16, .36, .6, .2, .212, '#f1eee6');
    for (const e of [-.16, .16]) k.cyl(...f.p(t + e, 0), .025, .025, 0, .3, IRON, { seg: 5, cap: false });
  }
}
export function bin(k, p) {
  k.cyl(p.x, p.z, .27, .3, .08, .88, '#23302b', { seg: 12, cap: false }); k.cyl(p.x, p.z, .33, .33, .86, .94, '#1a2420', { seg: 12 }); k.cyl(p.x, p.z, .31, .12, .94, 1.16, '#1a2420', { seg: 12 }); k.cyl(p.x, p.z, .22, .22, 0, .08, '#141a17', { seg: 10 });
  if (!k.lod) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; beam(k, [p.x + Math.cos(a) * .3, .1, p.z + Math.sin(a) * .3], [p.x + Math.cos(a) * .325, .87, p.z + Math.sin(a) * .325], .022, '#31443c'); }
}
export function cabinet(k, p, i) {
  const f = face(p.x, p.z, -p.s), c = ['#8d9490', '#51675a', '#a7a59c'][i % 3];
  slab(k, f, .02, .98, 0, .1, -.28, .28, GRANITE, { rear: true }); slab(k, f, .06, .94, .1, 1.34, -.24, .24, c, { lo: .76, rear: true }); slab(k, f, .03, .97, 1.34, 1.4, -.27, .27, c, { rear: true }); slab(k, f, .485, .515, .16, 1.3, .24, .245, '#3a3f3d'); slab(k, f, .42, .46, .66, .84, .24, .28, '#2c2f2e');
  for (const y of [.26, .34, .42]) for (const t of [.14, .6]) slab(k, f, t, t + .26, y, y + .03, .24, .252, '#414644'); if (i % 2) { slab(k, f, .6, .84, .7, 1.06, .24, .247, '#e6dfcd'); slab(k, f, .63, .81, .86, 1.02, .247, .25, '#b9483a'); }
}
export function post(k, p, i) {
  const f = face(p.x, p.z, -p.s); beam(k, [p.x, 0, p.z], [p.x, 2.75, p.z], .055, STEEL, { metal: true });
  const plate = (y, w, h, c, d) => { for (const s of [1, -1]) { const g = s > 0 ? f : frame(f.b, f.a); slab(k, g, .5 - w / 2, .5 + w / 2, y, y + h, .03, .04, c, { left: false, right: false }); if (d) { slab(k, g, .5 - w * .4, .5 + w * .4, y + h * .68, y + h * .9, .04, .043, d, { left: false, right: false, top: false, bottom: false }); for (const q of [.2, .38, .54]) slab(k, g, .5 - w * .32, .5 + w * .32, y + h * q, y + h * (q + .05), .04, .043, d, { left: false, right: false, top: false, bottom: false }); } } };
  if (i % 4 === 0) { plate(2.1, .46, .5, '#1f5aa8', '#f4f4f2'); plate(1.72, .3, .32, '#f3f2ee', '#2b6e44'); } else if (i % 4 === 1) { plate(2.12, .3, .46, '#f3f2ee', '#b3282b'); plate(1.68, .3, .4, '#f3f2ee', '#2b6e44'); } else if (i % 4 === 2) plate(2.06, .46, .6, '#f3f2ee', '#202224'); else plate(2.14, .3, .46, '#f3f2ee', '#2b6e44');
}
const LABEL = { face: '#9fb5a8', solar: '#14181d', sticker: '#c9c4b6', cards: '#d8d6cf', coin: '#8f9294', notice: '#b9473c', dial: '#dcdad2', plate: '#a9adb0' }, meters = [];
function meterModel(k) {
  const far = k.lod ? 1 : 0; if (meters[far]) return meters[far];
  const g = meterGeometry(k.T, !!far), { position: P, normal: N, color: C, uv: U } = g.attributes, paint = [];
  for (let i = 0; i < P.count; i++) {
    const c = [C.getX(i), C.getY(i), C.getZ(i)], u = U.getX(i) * 1024, v = (1 - U.getY(i)) * 1024, name = c[0] > .9 && Object.keys(LABEL).find(n => { const [x, y, w, h] = CELL[n]; return u >= x - 1 && v >= y - 1 && u <= x + w + 1 && v <= y + h + 1; });
    paint.push(name ? tone(k, LABEL[name]) : c);
  }
  return meters[far] = { P: P.array, N: N.array, paint, I: [...g.index.array] };
}
export function meter(k, p) {
  const { P, N, paint, I } = meterModel(k), { n: [s, c] } = face(p.x, p.z, -p.s), g = k.batches.body, id = paint.map((q, i) => { const a = 3 * i; return g.v([p.x + P[a] * c + P[a + 2] * s, P[a + 1] + .15, p.z - P[a] * s + P[a + 2] * c], [N[a] * c + N[a + 2] * s, N[a + 1], -N[a] * s + N[a + 2] * c], P[a], P[a + 1], q, 0); });
  for (let i = 0; i < I.length; i += 3) { const q = I[i] * 3; g.tri(id[I[i]], id[I[i + 1]], id[I[i + 2]], [N[q] * c + N[q + 2] * s, N[q + 1], -N[q] * s + N[q + 2] * c]); }
}
export function pot(k, x, z, seed, { r = .46, h = .62 } = {}) {
  const R = rng(seed); k.cyl(x, z, r * .74, r, 0, h, '#b5ada0', { seg: 12, cap: false, finish: SURF.CONCRETE }); k.cyl(x, z, r * 1.07, r * 1.07, h, h + .07, '#c3bbad', { seg: 12 }); ring(k, x, z, 0, r * .9, h + .075, '#47372b', 10, SURF.GRAVEL);
  shrub(k, x, z, r * .78, .52, '#5d7c42', { y: h + .05, seed, leaves: 12 }); const tint = ['#c8324b', '#f2efe4', '#d65d8d'][seed % 3];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * (.35 + R() * .55); k.dome(x + Math.cos(a) * q, z + Math.sin(a) * q, .075, h + .16 + (1 - q / r) * .34, .08, tint, { seg: 5, rings: 2 }); }
}
export function grass(k, x, z, h, colour, R, y = .34) {
  const g = k.batches.body, near = !k.lod, n = near ? (k.mobile ? 34 : 60) : 14, put = (p, m, c) => g.v([p[0], p[1] + .15, p[2]], m, p[0], p[1], c, 0);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * .7, out = h * (.1 + .5 * Math.sqrt((i + .5) / n)) * (.7 + R() * .5), tall = h * (.72 + R() * .42), r = .015 + R() * .085, w = (near ? .0085 : .022) * (.8 + R() * .5), bow = 1.35 + R() * .75, c = Math.cos(a), s = Math.sin(a), b = a + 1.57 + (R() - .5) * 1.6, sx = Math.cos(b) * w, sz = Math.sin(b) * w;
    const at = (u, e) => { const d = r + out * u ** 1.6, v = tall * Math.sin(u * bow); return [x + c * d + sx * e, y + v, z + s * d + sz * e]; }, f = i % 2 ? 1 : -1, face = [-sz * f, .0005, sx * f], m = [c * .45, .85, s * .45], dry = R() < .18, q = .8 + R() * .32, A = tone(k, colour, .4), B = tone(k, colour, .9 * q), D = tone(k, dry ? '#a8985c' : colour, (dry ? .9 : 1.22) * q);
    const id = [put(at(0, -1), m, A), put(at(0, 1), m, A), put(at(.5, 1.2), m, B), put(at(.5, -1.2), m, B), put(at(.8, .8), m, D), put(at(.8, -.8), m, D), put(at(1, 0), m, D)];
    g.tri(id[0], id[1], id[2], face); g.tri(id[0], id[2], id[3], face); g.tri(id[3], id[2], id[4], face); g.tri(id[3], id[4], id[5], face); g.tri(id[5], id[4], id[6], face);
  }
  for (let i = 0; i < (near ? 5 : 2); i++) { const a = i * 2.4 + R() * 2, d = h * (.14 + R() * .3), top = h * (1.05 + R() * .3), p = e => [x + Math.cos(a) * d * e ** 1.7, y + top * e * (1.12 - .12 * e), z + Math.sin(a) * d * e ** 1.7]; spike(k, p(.08), p(.84), .005, '#8f8a55', '#a2946a'); spike(k, p(.8), p(1.03), .0125, '#a18d66', '#8c7650'); }
}
export function spike(k, a, b, w, colour, tip = colour) {
  const g = k.batches.body, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], A = tone(k, colour, .72), B = tone(k, colour), C = tone(k, tip, 1.12), row = [];
  for (let i = 0; i < 3; i++) { const t = i * 2.094, n = [Math.cos(t), .35, Math.sin(t)], at = (e, r, c) => g.v([a[0] + d[0] * e + n[0] * r, a[1] + d[1] * e + .15, a[2] + d[2] * e + n[2] * r], n, t, e, c, 0); row.push([at(0, w * .5, A), at(.34, w, B), at(1, .002, C), n]); }
  for (let i = 0; i < 3; i++) { const p = row[i], q = row[(i + 1) % 3], n = [p[3][0] + q[3][0], 0, p[3][2] + q[3][2]]; g.tri(p[0], q[0], q[1], n); g.tri(p[0], q[1], p[1], n); g.tri(p[1], q[1], p[2], n); }
}
export function island(k, b, i, trees = [], { stone = GRANITE, earth = '#4b3729', high = .42, soil = .36 } = {}) {
  const R = rng(500 + i), out = b.ring, n = out.length, A = tone(k, stone, .72), B = tone(k, stone, 1.02), S = tone(k, earth), turn = out.reduce((s, p, j) => { const q = out[(j + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
  const normal = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...d) || 1; return [d[1] / l * turn, -d[0] / l * turn]; }, sides = out.map((p, j) => normal(p, out[(j + 1) % n]));
  const inner = out.map((p, j) => { const a = sides[(j + n - 1) % n], c = sides[j], m = [a[0] + c[0], a[1] + c[1]], l = m[0] * m[0] + m[1] * m[1] || 1; return [p[0] - m[0] * .48 / l, p[1] - m[1] * .48 / l]; });
  for (let j = 0; j < n; j++) {
    const e = (j + 1) % n, p = out[j], q = out[e], r = inner[j], s = inner[e], N = [sides[j][0], 0, sides[j][1]];
    quad(k, [[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], high, q[1]], [p[0], high, p[1]]], [A, A, B, B], N, SURF.GRANITE); quad(k, [[p[0], high, p[1]], [q[0], high, q[1]], [s[0], high, s[1]], [r[0], high, r[1]]], [B], [0, 1, 0], SURF.GRANITE); quad(k, [[r[0], soil - .05, r[1]], [s[0], soil - .05, s[1]], [s[0], high, s[1]], [r[0], high, r[1]]], [A], N.map(v => -v), SURF.GRANITE);
  }
  for (let j = 1; j < b.along.length; j++) { const x0 = b.along[j - 1], x1 = b.along[j], h0 = b.half(x0) - .2, h1 = b.half(x1) - .2; quad(k, [[x0, soil, b.mid(x0) + h0], [x1, soil, b.mid(x1) + h1], [x1, soil, b.mid(x1) - h1], [x0, soil, b.mid(x0) - h0]], [S], [0, 1, 0], SURF.GRAVEL); }
  for (const [x, d] of [[b.x0, -1], [b.x1, 1]]) { const h = b.half(x) - .2; quad(k, [[x, soil, b.mid(x) + h], [x + d * h * .6, soil, b.mid(x) + h * .6], [x + d * h * .88, soil, b.mid(x)], [x + d * h * .6, soil, b.mid(x) - h * .6], [x, soil, b.mid(x) - h]], [S], [0, 1, 0], SURF.GRAVEL); }
  for (let x = b.x0 + .2, j = 0; x < b.x1; x += .5 + R() * .22, j++) {
    const kind = (i + Math.floor((x - b.x0) / 7)) % 4, h = Math.max(.1, b.half(x) - (kind === 1 ? .72 : .55)), z = b.mid(x) + (j % 2 ? 1 : -1) * h * (.2 + R() * .8), near = trees.some(t => Math.abs(t.x - x) < .75);
    if (near && R() < .4) continue;
    if (kind === 0) shrub(k, x, z, .44 + R() * .16, .55 + R() * .22, ['#56753f', '#6c8a49', '#48683f'][j % 3], { y: soil - .02, seed: j, leaves: 11 });
    else if (kind === 1) grass(k, x, z, .62 + R() * .24, ['#71803f', '#7f8a4a', '#66783f'][j % 3], R, soil - .02);
    else if (kind === 2) { shrub(k, x, z, .34 + R() * .1, .36, '#6f8265', { y: soil - .02, seed: j, leaves: 9 }); for (let q = 0; q < 9; q++) { const a = q * 2.4 + R(), d = .06 + R() * .22, y = .7 + R() * .16, p = e => [x + Math.cos(a) * d * e, .5 + (y - .5) * e, z + Math.sin(a) * d * e]; spike(k, p(.55), p(1.25), .019, q % 2 ? '#75659b' : '#8878ab', '#a596c4'); } }
    else { shrub(k, x, z, .38 + R() * .14, .42 + R() * .16, '#5f7d3f', { y: soil - .02, seed: j, leaves: 10 }); for (let q = 0; q < 4; q++) k.dome(x + (R() - .5) * .6, z + (R() - .5) * .5, .07, .66 + R() * .1, .07, ['#e8b93a', '#d9588a', '#efece2'][(j + q) % 3], { seg: 5, rings: 2 }); }
  }
}
export function trough(k, x, z, w = 3.4, d = 1.5, h = .55) {
  const f = frame([x, z], [x + w, z]), e = d / 2 - .15, y = h + .01; slab(k, f, 0, w, 0, h, -d / 2, d / 2, '#a9a59c', { finish: SURF.GRANITE, lo: .74, rear: true }); quad(k, [f.at(.14, -e, y), f.at(w - .14, -e, y), f.at(w - .14, e, y), f.at(.14, e, y)], [tone(k, '#47372b')], [0, 1, 0], SURF.GRAVEL);
  for (let i = 0; i < Math.round(w / .85); i++) shrub(k, x + .5 + i * .8, z + (i % 2 ? .18 : -.18), .46, .62, ['#5b7a41', '#6f8b4b'][i % 2], { y: h - .01, seed: i + x, leaves: 12 });
}
export function bollard(k, x, z, colour = '#8f9698', band = null) { k.cyl(x, z, .1, .1, 0, .95, colour, { seg: 10, metal: !band }); if (band) k.cyl(x, z, .105, .105, .7, .82, band, { seg: 10 }); }
export function cafeTables(k, f, spots, { colour = '#3b6d8f', board = null } = {}) {
  for (const t of spots) {
    const c = f.p(t, .5); k.cyl(c[0], c[1], .3, .3, .7, .73, '#c9ccca', { seg: 10, metal: true }); k.cyl(c[0], c[1], .03, .03, 0, .7, IRON, { seg: 5, cap: false }); k.cyl(c[0], c[1], .19, .16, 0, .04, IRON, { seg: 8 });
    for (const e of [-1, 1]) { const q = f.p(t + e * .62, .5), rot = f.rot, b = f.p(t + e * .8, .5); k.box(q[0], q[1], .36, .36, .43, .46, colour, { rot }); k.box(b[0], b[1], .05, .36, .5, .86, colour, { rot }); for (const [a, d] of [[-.15, -.15], [.15, -.15], [.15, .15], [-.15, .15]]) { const l = f.p(t + e * .62 + a, .5 + d); k.box(l[0], l[1], .045, .045, 0, .43, IRON, { rot }); } }
  }
  if (board === null) return;
  const g = frame(f.p(board, .45), f.p(board, 1.05));
  for (const e of [1, -1]) { const h = e > 0 ? g : frame(g.b, g.a); quad(k, [h.at(0, .28, 0), h.at(.6, .28, 0), h.at(.6, .02, .95), h.at(0, .02, .95)], [tone(k, '#2b2c29')], [h.n[0], .28, h.n[1]]); quad(k, [h.at(.06, .262, .1), h.at(.54, .262, .1), h.at(.54, .05, .87), h.at(.06, .05, .87)], [tone(k, '#e7e1d0')], [h.n[0], .28, h.n[1]]); }
}
export function swing(k, axis) {
  if (!axis) return;
  const c = Math.cos(axis.turn), s = Math.sin(axis.turn), [X, Z] = axis.at, M = new k.T.Matrix4().makeRotationY(-axis.turn).setPosition(X, 0, Z), one = new k.T.Matrix4();
  for (const b of Object.values(k.batches)) for (let i = 0; i < b.p.length; i += 3) { const x = b.p[i], z = b.p[i + 2], u = b.n[i], w = b.n[i + 2]; b.p[i] = X + x * c - z * s; b.p[i + 2] = Z + x * s + z * c; b.n[i] = Math.round(u * c - w * s); b.n[i + 2] = Math.round(u * s + w * c); }
  for (const m of k.extras) { if (m.isInstancedMesh) { for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, one); m.setMatrixAt(i, one.premultiply(M)); } m.computeBoundingSphere(); } else m.geometry.applyMatrix4(M); }
}
export function streetStretch(street, name, x0, x1, z0, z1, { home, more = null, height = 9 }) {
  const { plan, beds, rows, bedded, axis, place } = street, lay = world => { if (world && beds.length) lawnCuts.set(name, { world, inside: (x, z) => bedded(x, z) }); };
  return {
    name, home, bare: true, open: true, height, error: [.2, 1, 3], outline: [[[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(place)],
    lay,
    build(k, at, world) {
      if (k.lod > 1) return;
      const glow = [], each = (list, f) => list.forEach((p, i) => p.x >= x0 && p.x < x1 && f(p, i));
      lay(world);
      each(plan.lamps, p => lamp(k, p.x, p.z, [[0, -p.s]], glow)); each(plan.twins, p => lamp(k, p.x, p.z, [[0, -1], [0, 1]], glow, 9.2)); each(plan.trees, (p, i) => pit(k, p.x, p.z, p.s, 100 + i)); each(plan.racks, (p, i) => rack(k, p, i)); each(plan.benches, p => seat(k, p)); each(plan.papers, (p, i) => paper(k, p, i));
      each(plan.bins, p => bin(k, p)); each(plan.boxes, (p, i) => cabinet(k, p, i)); each(plan.posts, (p, i) => post(k, p, i)); each(plan.meters, p => meter(k, p)); each(plan.pots, (p, i) => pot(k, p.x, p.z, 60 + i));
      beds.forEach((b, i) => b.x0 >= x0 && b.x0 < x1 && island(k, b, i, rows)); more?.(k, glow);
      leafOut(k); globes(k, glow, .16, 5.5); swing(k, axis);
    },
  };
}

export const write = (text, colour, { font = 'Arial, sans-serif', weight = 700, size = .74, bg = null, spread = '0px', y = .54 } = {}) => (c, W, H) => {
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
  c.font = `${weight} ${H * size}px ${font}`; c.letterSpacing = spread; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = colour; c.fillText(text, W / 2, H * y, W * .96);
};
export const poster = (bg, a, b, seed) => (c, W, H) => {
  const R = rng(seed); c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = a; c.beginPath(); c.arc(W * (.3 + R() * .4), H * .36, W * .3, 0, 7); c.fill();
  c.fillStyle = b; for (let i = 0; i < 5; i++) c.fillRect(W * .12, H * (.66 + i * .06), W * (.4 + R() * .36), H * .026); c.fillRect(W * .12, H * .07, W * .6, H * .06);
};
export function shop(F, f, t0, t1, { y1 = 3.7, depth = 5.5, set = -.3, cols = 1, doors = [], plinth = .35, transom = 2.55, bar = '#2a2d2f', wall = '#c9b89b', floor = '#7c6a55', ceiling = '#a59d90', back = wall, theme = null, seed = 1, left = true, right = true, glass = true, room = true, slabs = true, near = t0, farther = t1 } = {}) {
  const { k, g } = F, C = (c, m = 1) => tone(k, c, 1).map(v => v * m), o = set - depth, a = near, b = farther, R = rng(seed), P = f.at, bottom = .03;
  if (room) {
    g.room([P(a, o, bottom), P(b, o, bottom), P(b, o, y1), P(a, o, y1)], [C(back, .62), C(back, .62), C(back, 1.1), C(back, 1.1)]);
    if (slabs) g.room([P(a, o, bottom), P(b, o, bottom), P(b, set, bottom), P(a, set, bottom)], [C(floor, .6), C(floor, .6), C(floor, 1), C(floor, 1)]);
    if (slabs) g.room([P(a, o, y1), P(b, o, y1), P(b, set, y1), P(a, set, y1)], [C(ceiling, .8), C(ceiling, .8), C(ceiling, .55), C(ceiling, .55)]);
    for (const [t, on] of [[a, left], [b, right]]) if (on) g.room([P(t, o, bottom), P(t, set, bottom), P(t, set, y1), P(t, o, y1)], [C(wall, .55), C(wall, .8), C(wall, .8), C(wall, .95)]);
    const rows = Math.max(1, Math.round((b - a) / 2.6));
    for (let i = 0; i < rows; i++) for (const d of [.28, .7]) { const t = a + (b - a) * (i + .5) / rows, q = set - depth * d; g.room([P(t - .62, q - .11, y1 - .03), P(t + .62, q - .11, y1 - .03), P(t + .62, q + .11, y1 - .03), P(t - .62, q + .11, y1 - .03)], [2.6, 2.4, 2.05]); }
  }
  theme?.({ ...F, f, a, b, o, set, depth, y1, R, C, crate: (t, d, w, e, lo, hi, c, top = c, m = 1) => { const p = f.p(t, set - d); g.crate(p[0], p[1], w, e, lo, hi, C(c, m), { rot: f.rot, top: C(top, m * 1.15) }); } });
  if (!glass) return;
  g.pane([P(t0, set, plinth), P(t1, set, plinth), P(t1, set, y1), P(t0, set, y1)], 'clear');
  const s = (u, v, lo, hi, d = .06, c = bar) => slab(k, f, u, v, lo, hi, set - .05, set + d, c, { metal: true, top: lo < 1, bottom: lo > 1 });
  if (plinth > .12) slab(k, f, t0, t1, 0, plinth, set - .12, set + .09, '#5d554b', { finish: SURF.GRANITE, left: false, right: false, lo: .7 });
  s(t0, t1, y1 - .1, y1); s(t0, t1, plinth, plinth + .07); if (transom && transom < y1 - .4) s(t0, t1, transom, transom + .07);
  for (let i = 0; i <= cols; i++) { const t = t0 + (t1 - t0) * i / cols; if (doors.some(d => Math.abs(d - t) < 1)) continue; s(Math.max(t0, t - .035), Math.min(t1, t + .035), plinth, y1, .09); }
  for (const d of doors) {
    for (const t of [d - 1, d + 1]) s(t - .05, t + .05, 0, y1, .1); s(d - 1, d + 1, 2.38, 2.5, .1); s(d - .045, d + .045, .02, 2.38, .07);
    for (const e of [-1, 1]) { s(d + e * .5 - .46, d + e * .5 + .46, .02, .3, .05, '#3a3d3f'); s(d + e * .91 - .04, d + e * .91 + .04, .02, 2.38, .05); s(d + e * .14 - .02, d + e * .14 + .02, .8, 1.5, .14, '#c8cccd'); }
    quad(k, [P(d - 1, set + .1, .018), P(d + 1, set + .1, .018), P(d + 1, set + 1.1, .018), P(d - 1, set + 1.1, .018)], [tone(k, '#2b2a29')], [0, 1, 0]);
  }
}
const table = (q, t, d) => { q.crate(t, d, .62, .62, .7, .75, '#b98b5b'); q.crate(t, d, .08, .08, .03, .7, '#2b2a28'); for (const e of [-.62, .62]) { q.crate(t + e, d, .38, .38, .42, .47, '#3c2f25'); q.crate(t + e * 1.28, d, .05, .38, .47, .88, '#3c2f25'); } if (q.R() < .7) q.crate(t + .12, d - .1, .09, .09, .75, .86, '#eee8da'); };
export const cafe = q => {
  const { a, b, depth, y1, crate, R, s, f, o } = q, m = (a + b) / 2;
  crate(m + 2, depth - 1.9, 8.4, .8, .03, 1.05, '#6b4a32', '#d8cdb8'); crate(m + 4, depth - 1.9, 3.2, .74, 1.05, 1.45, '#e9dfc8'); for (let i = 0; i < 9; i++) crate(m + 2.7 + i * .33, depth - 1.85, .22, .4, 1.12, 1.24, ['#c98d4b', '#8d5a2f', '#dfb77b', '#b0402f'][i % 4], undefined, 1.3);
  crate(m + 2, depth - .22, 8.6, .36, 1.5, 1.56, '#4a3626'); crate(m + 2, depth - .22, 8.6, .36, 1.95, 2, '#4a3626'); for (let i = 0; i < 26; i++) crate(m - 2 + i * .32, depth - .22, .14 + R() * .1, .2, i % 2 ? 1.56 : 2, (i % 2 ? 1.56 : 2) + .16 + R() * .18, ['#e9e2d2', '#7c9a8b', '#b8643f', '#2f3b42', '#d6a54b'][Math.floor(R() * 5)]);
  crate(m - .9, depth - 1.8, .62, .5, 1.05, 1.5, '#b9bec0'); for (const t of [m, m + 2.4, m + 4.8]) { crate(t, depth - 2.1, .02, .02, 2.3, y1, '#222'); crate(t, depth - 2.1, .26, .26, 2.12, 2.3, '#ffe2b0', undefined, 2.2); }
  for (const t of [a + 1.6, a + 4.4, a + 10, a + 13, a + 16, a + 18.6]) if (t < b - 1) table(q, t, 1.15 + R() * .3);
  s.on(f, 'menu', m + .8, o + .06, y1 - .95, 2.4); s.on(f, 'menu', m + 3.6, o + .06, y1 - .95, 2.4);
};
export const optical = q => {
  const { a, b, depth, crate, R } = q, n = Math.floor((b - a) / 1.3);
  for (let i = 0; i < n; i++) { const t = a + (b - a) * (i + .5) / n; crate(t, depth - .15, 1.05, .25, .5, 2.5, '#f2efe7', undefined, 1.25); for (let j = 0; j < 5; j++) for (let c = 0; c < 3; c++) crate(t - .32 + c * .32, depth - .3, .2, .05, .75 + j * .34, .82 + j * .34, R() < .3 ? '#7c3b2c' : '#1d1f21'); }
  for (const t of [a + 2, b - 2.2]) { crate(t, depth - 2.1, 1.5, .6, .03, .95, '#8a6a4a', '#efe9dc'); crate(t, depth - 2.1, .42, .05, .98, 1.3, '#26353d'); crate(t, depth - 1.3, .45, .45, .4, .48, '#31404a'); } crate((a + b) / 2, .9, 1.1, .5, .03, 1, '#e8e2d5');
};
export const office = tint => q => {
  const { a, b, depth, crate, R, C, f, g, set, y1 } = q, n = Math.max(1, Math.floor((b - a) / 1.9));
  for (let i = 0; i < n; i++) { const t = a + (b - a) * (i + .5) / n; if (R() < .8) { crate(t, depth * .55, 1.4, .65, .7, .75, '#b49a78'); crate(t, depth * .55, .5, .05, .8, 1.14, '#9fc6dd', undefined, 1.2); crate(t, depth * .55 + .7, .48, .48, .4, .95, tint); } if (R() < .5) crate(t, depth - .2, .95, .36, .03, 1.9, ['#6d7f86', '#8a7358', '#cfc8b8'][Math.floor(R() * 3)]); }
  const w0 = b - a, back = ['#b5533c', '#3d6f80', '#d9a441', '#55724f']; for (let i = 0; i < Math.max(2, n); i++) { const t = a + w0 * (i + .5) / Math.max(2, n); crate(t, depth - .03, .9, .05, 1.25, 2.15, '#2b2b2b'); crate(t, depth - .07, .8, .03, 1.3, 2.1, back[Math.floor(R() * 4)], undefined, 1.2); crate(t, depth * .5, .5, .5, 2.75, 2.95, '#f6e6c4', undefined, 1.9); crate(t, depth * .5, .02, .02, 2.95, y1, '#333'); }
  crate(a + .5, .8, .36, .36, .03, .5, '#dedbd2'); crate(a + .5, .8, .6, .6, .55, 1.5, '#4b7340', '#75a05c', .95); crate((a + b) / 2, 1.3, 1.5, .55, .2, .46, tint, undefined, 1.1); crate((a + b) / 2, 1, 1.5, .12, .46, .9, tint);
  for (let i = 0; i < n; i++) if (R() < .4) { const t = a + (b - a) * i / n, w = (b - a) / n, h = .5 + R() * .9; g.room([f.at(t, set - .12, y1 - h), f.at(t + w, set - .12, y1 - h), f.at(t + w, set - .12, y1), f.at(t, set - .12, y1)], C('#cfcabd', .8)); }
};
export const lobby = (wood, seats) => q => {
  const { a, b, depth, crate, R, y1 } = q, m = (a + b) / 2, L = b - a;
  for (let t = a + .5; t < b - .3; t += 1) crate(t, depth - .06, .92, .1, .03, y1 - .3, wood, undefined, .85 + R() * .3);
  crate(m, depth - 1.6, Math.min(4.4, L * .5), .75, .03, 1.1, '#5d4634', '#e8e4da'); crate(m, depth - 1.55, .5, .05, 1.14, 1.5, '#a9d4ea', undefined, 1.3);
  for (let t = a + 1.3; t < b - 1; t += 2.35) if (Math.abs(t - m) > 1.6 || seats > 1) { crate(t, 1.5, 1.7, .62, .2, .46, '#3f6579'); crate(t, 1.16, 1.7, .12, .46, .95, '#355667'); if (R() < .45) { crate(t + 1.15, 1.4, .34, .34, .03, .5, '#dedbd2'); crate(t + 1.15, 1.4, .62, .62, .6, 1.35, '#466b3c', '#6c9455', .9); } }
  for (const t of [a + L * .2, a + L * .8]) crate(t, depth - .04, 1.9, .12, .03, 2.3, '#a9aeb0', undefined, .9);
};
export const bank = q => {
  const { a, b, depth, crate, s, f } = q, L = b - a;
  crate((a + b) / 2, depth - 1.5, L * .7, .7, .03, 1.15, '#7d5b43', '#ece8de'); for (let t = a + L * .2; t < b - L * .15; t += 1.5) crate(t, depth - 1.5, .04, .6, 1.15, 1.85, '#c9dbe2'); crate((a + b) / 2, depth - .08, L * .9, .08, 2.5, 2.9, '#c8202d'); crate((a + b) / 2, depth - .08, L * .9, .08, .03, 2.5, '#22356f', undefined, .9);
  for (const t of [a + 1, a + 2.1]) { crate(t, 1.6, .75, .6, .03, 1.75, '#d5d9dc'); s.on(f, 'atm', t, q.set - 1.25, 1.35, .56); } crate(b - 1.4, 1.5, 1.2, .6, .42, .5, '#b2322c');
};
export const ramp = q => { const { a, b, depth, crate, y1, C, g, f, set } = q; for (let d = 2; d < depth; d += 3.4) for (const t of [a + .3, b - .3]) crate(t, d, .5, .5, .03, y1, '#8d877c', undefined, 1 - d / depth * .6); for (const t of [a + .02, b - .02]) g.room([f.at(t, set - depth, .05), f.at(t, set, .05), f.at(t, set, .5), f.at(t, set - depth, .5)], C('#d9a92b', .8)); crate((a + b) / 2, 8.6, 1.9, 4.2, .35, 1.05, '#7f1f1c'); crate((a + b) / 2, 8.9, 1.6, 2.1, 1.05, 1.5, '#1d2226'); for (const e of [-.66, .66]) crate((a + b) / 2 + e, 6.46, .3, .05, .68, .84, '#fff3d0', undefined, 1.8); };
export function shopfronts(name, ring, signs, { home, key, height = 24, axis = null, place = p => p, draw }) {
  announce(key, signs, { size: 1024 });
  return {
    name, home, bare: true, open: true, height, error: [.1, .5, 2], outline: [ring.map(place)],
    build(k) {
      if (k.lod > 1) return;
      const A = atlas(k.T, key, signs, { size: 1024, scale: k.mobile ? 1 : 2 }), S = sheet(k.T), g = new Glasshouse(k, 1.3);
      S.on = (f, name, t, o, y, w, flip = false) => { const r = A.at[name], h = w / r[4], n = [f.n[0], 0, f.n[1]], a = t - w / 2, b = t + w / 2; if (!flip) S.add([f.at(a, o, y - h / 2), f.at(b, o, y - h / 2), f.at(b, o, y + h / 2), f.at(a, o, y + h / 2)], n, r); else S.add([f.at(b, o, y - h / 2), f.at(a, o, y - h / 2), f.at(a, o, y + h / 2), f.at(b, o, y + h / 2)], n.map(v => -v), r); };
      draw({ k, g, s: S }, S);
      g.finish(); k.extras.push(S.mesh(A.material)); swing(k, axis);
    },
  };
}
