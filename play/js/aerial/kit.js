// Modelling kit for buildings seen from the air. Everything is in metres.
//   x, z   map position in the building's home district     y   height above the pavement
// A ring is [[x,z],...], open or closed, either direction. Colours are '#rrggbb'.
// Finishes for solid surfaces come from SURF (BRICK, ASHLAR, CONCRETE, COPPER, SLATE, ...).
//
// Facade spec (all optional):
//   wall '#b5ab9c'   pier and spandrel colour      finish SURF.*   texture of the wall
//   glass '#33424e'  glass tint                    refl .35        0 clear .. 1 mirror
//   bay 3            width of one window bay       floor 3.7       storey height
//   win [.6,.6]      window size, part of the bay  recess .25      how far the glass sits back
//   bars [1,0]       mullions per window           metal 0         metal panels, 0..1
// Bays are stretched a little so a whole number fits each wall, unless fit:false (use that on
// round towers made of many short walls, so the pattern runs on around the curve).
import { SURF, applySurface, microFinish } from '../surfaces.js';
import { facadeMaterial } from './facade.js';
import { spare } from '../squeeze.js';
import { uncrate } from './shared.js';
export { SURF };

const GROUND = .15;   // pavement level in world.js
const FACADE = { wall: '#b5ab9c', finish: SURF.NONE, glass: '#33424e', refl: .35, bay: 3, floor: 3.7, win: [.6, .6], recess: .25, bars: [1, 0], metal: 0 };

export function createMaterials(T, mobile) {
  return {
    body: applySurface(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), 'attr'),
    facade: facadeMaterial(T, mobile),
    metal: microFinish(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: .36, metalness: .6 }), { scale: 2.1, slope: .07, tone: .07, rough: .16, pits: .1, wave: .035 }),
  };
}

let T3;
const linear = new Map();
const lin = c => {
  if (Array.isArray(c)) return c;
  if (!linear.has(c)) { const k = new T3.Color(c); linear.set(c, [k.r, k.g, k.b]); }
  return linear.get(c);
};
const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const plain = s => typeof s === 'string' || Array.isArray(s);

// ---------- plan geometry ----------
export const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export const centre = r => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; };
export const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
// Open ring, no repeated points, ordered so each wall runs left to right seen from outside.
export function tidy(ring) {
  const r = [];
  for (const p of ring) { const q = r[r.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > .04) r.push(p); }
  while (r.length > 2 && Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) < .04) r.pop();
  return area(r) > 0 ? r.reverse() : r;
}
// Move every wall inward by d metres (negative grows the ring). Keeps the number of points.
export function inset(ring, d) {
  const r = tidy(ring), n = r.length;
  return r.map((p, i) => {
    const a = r[(i - 1 + n) % n], b = r[(i + 1) % n];
    const u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]];
    const lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    const n1 = [u[1] / lu, -u[0] / lu], n2 = [v[1] / lv, -v[0] / lv];      // inward
    const s = d / Math.max(1 + n1[0] * n2[0] + n1[1] * n2[1], .35);
    return [p[0] + (n1[0] + n2[0]) * s, p[1] + (n1[1] + n2[1]) * s];
  });
}
// Smallest box around a ring: centre c, long axis u, short axis v, half sizes a >= b.
export function obb(ring) {
  const r = tidy(ring);
  let best;
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < .3) return;
    const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], v = [-u[1], u[0]];
    const s = r.map(k => k[0] * u[0] + k[1] * u[1]), t = r.map(k => k[0] * v[0] + k[1] * v[1]);
    const a0 = Math.min(...s), a1 = Math.max(...s), b0 = Math.min(...t), b1 = Math.max(...t), A = (a1 - a0) * (b1 - b0);
    if (!best || A < best.A) best = { A, u, v, a: (a1 - a0) / 2, b: (b1 - b0) / 2, s: (a0 + a1) / 2, t: (b0 + b1) / 2 };
  });
  let { u, v, a, b, s, t } = best;
  const c = [u[0] * s + v[0] * t, u[1] * s + v[1] * t];
  if (b > a) { [u, v] = [v, [-u[0], -u[1]]]; [a, b] = [b, a]; }
  return { c, u, v, a, b, at: (p, q) => [c[0] + u[0] * p + v[0] * q, c[1] + u[1] * p + v[1] * q] };
}
// Rectangle from a centre, width w along the angle rot (radians), depth d across it.
export function rect(x, z, w, d, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w / 2 * c - j * d / 2 * s, z + i * w / 2 * s + j * d / 2 * c]);
}
export function circle(x, z, r, n = 24, rz = r, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, p = Math.cos(a) * r, q = Math.sin(a) * rz; return [x + p * c - q * s, z + p * s + q * c]; });
}
export const fence = run => [...run, ...run.slice(0, -1).reverse()];
export function rng(seed) {
  let a = seed * 2654435761 >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Moulding profiles for sweep(), [out, up] measured from the wall.
export const PROFILE = {
  cornice: [[0, -.7], [.12, -.7], [.12, -.52], [.28, -.42], [.28, -.3], [.6, -.08], [.6, .12], [0, .12]],
  grand: [[0, -1.6], [.2, -1.6], [.25, -1.15], [.6, -1], [.65, -.75], [1.35, -.3], [1.4, 0], [1.4, .2], [0, .2]],
  band: [[0, -.18], [.1, -.18], [.14, .06], [0, .12]],
};

class Batch {
  constructor(facade) { this.p = []; this.n = []; this.u = []; this.c = []; this.s = []; this.i = []; this.cell = []; this.deep = []; this.glaze = []; this.facade = facade; }
  v(p, n, u, v, c, s, f) {
    this.p.push(p[0], p[1], p[2]);
    this.n.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127));
    this.u.push(u, v);
    this.c.push(Math.min(255, Math.round(c[0] * 255)), Math.min(255, Math.round(c[1] * 255)), Math.min(255, Math.round(c[2] * 255)));
    this.s.push(s);
    if (f) { this.cell.push(...f.cell); this.deep.push(...f.deep); this.glaze.push(...f.glaze); }
    return this.s.length - 1;
  }
  tri(a, b, c, n) {     // wound to agree with the normal
    const P = this.p, A = a * 3, B = b * 3, C = c * 3;
    const x = P[B] - P[A], y = P[B + 1] - P[A + 1], z = P[B + 2] - P[A + 2], X = P[C] - P[A], Y = P[C + 1] - P[A + 1], Z = P[C + 2] - P[A + 2];
    if ((y * Z - z * Y) * n[0] + (z * X - x * Z) * n[1] + (x * Y - y * X) * n[2] >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
  }
  geometry() {
    const g = new T3.BufferGeometry(), set = (k, array, size, norm = false) => g.setAttribute(k, new T3.BufferAttribute(array, size, norm));
    set('position', new Float32Array(this.p), 3); set('normal', new Int8Array(this.n), 3, true); set('uv', new Float32Array(this.u), 2);
    set('color', new Uint8Array(this.c), 3, true); set('surf', new Uint8Array(this.s), 1);
    if (this.facade) { set('cell', new Float32Array(this.cell), 4); set('deep', new Float32Array(this.deep), 4); set('glaze', new Uint8Array(this.glaze.map(v => Math.round(v * 255))), 4, true); }
    g.setIndex(new T3.BufferAttribute(this.s.length > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1));
    g.computeBoundingSphere();
    return g;
  }
}

export { spare };
export class Kit {
  // lod 0: seen from under about 110 m.  1: to about 600 m.  2: farther.
  constructor(T, lod, mobile = false) {
    T3 = this.T = T; this.lod = lod; this.mobile = mobile; this.extras = [];
    this.batches = { body: new Batch(false), facade: new Batch(true), metal: new Batch(false) };
  }
  get triangles() { if (this.ready) return this.ready.triangles; let n = 0; for (const b of Object.values(this.batches)) n += b.i.length / 3; return n; }

  // Flat polygon through 3D points [x,y,z]. Pass the outward direction n whenever you know it.
  poly(P, colour, finish = 0, n = null, metal = false) {
    if (!n) { const [a, b, c] = P; n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]; }
    n = unit(n);
    const g = this.batches[metal ? 'metal' : 'body'], col = lin(colour), up = Math.abs(n[1]) > .7, l = Math.hypot(n[0], n[2]) || 1;
    const id = P.map(p => g.v([p[0], p[1] + GROUND, p[2]], n, up ? p[0] : (p[0] * n[2] - p[2] * n[0]) / l, up ? p[2] : p[1], col, finish));
    for (let k = 1; k < id.length - 1; k++) g.tri(id[0], id[k], id[k + 1], n);
  }
  // One elevation from a to b, left to right seen from outside. spec: a facade spec, or a colour for a blank wall.
  wall(a, b, y0, y1, spec, along = 0, seed = 1) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < .02 || y1 - y0 < .01) return;
    const n = [-dz / L, 0, dx / L], flat = (c, finish, metal) => this.poly([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], c, finish, n, metal);
    if (plain(spec)) return flat(spec, 0, false);
    const s = { ...FACADE, ...spec };
    if (s.blank || L < s.bay * .45 && s.fit !== false) return flat(s.wall, s.finish, s.metal > .5);
    const bay = s.fit === false ? s.bay : L / Math.max(1, Math.round(L / s.bay)), floors = Math.max(1, Math.round((y1 - y0) / s.floor));
    const f = { cell: [bay, (y1 - y0) / floors, s.win[0], s.win[1]], deep: [s.recess, s.bars[0] + 8 * s.bars[1], s.seed ?? seed % 17, s.metal], glaze: [...lin(s.glass), s.refl] };
    const g = this.batches.facade, col = lin(s.wall), H = y1 - y0, o = s.fit === false ? along : 0;
    const id = [[a, y0, o, 0], [b, y0, o + L, 0], [b, y1, o + L, H], [a, y1, o, H]].map(([p, y, u, v]) => g.v([p[0], y + GROUND, p[1]], n, u, v, col, s.finish, f));
    g.tri(id[0], id[1], id[2], n); g.tri(id[0], id[2], id[3], n);
  }
  // Upright block on any footprint. spec may be (i,a,b) => spec to vary by wall.
  // roof: false for none, a colour, or an options object for roof().
  prism(ring, y0, y1, spec, roof = '#8b867d') {
    const r = tidy(ring);
    let along = 0;
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length];
      this.wall(p, q, y0, y1, typeof spec === 'function' ? spec(i, p, q) : spec, along, i + 1);
      along += Math.hypot(q[0] - p[0], q[1] - p[1]);
    });
    if (roof) plain(roof) ? this.cap(r, y1, roof) : this.roof(r, y1, roof);
  }
  cap(ring, y, colour, finish = 0, down = false) {
    const r = tidy(ring), n = [0, down ? -1 : 1, 0], g = this.batches.body, col = lin(colour);
    const id = r.map(p => g.v([p[0], y + GROUND, p[1]], n, p[0], p[1], col, finish));
    for (const t of T3.ShapeUtils.triangulateShape(r.map(p => new T3.Vector2(p[0], p[1])), [])) g.tri(id[t[0]], id[t[1]], id[t[2]], n);
  }
  // Flat roof with a real parapet around it.
  roof(ring, y, { floor = '#77736b', wall = '#a39b8e', height = 1.05, thick = .35, finish = 0, coping = null } = {}) {
    const r = tidy(ring), n = r.length;
    if (this.lod > 1 || Math.abs(area(r)) < 12) return this.cap(r, y, floor);
    const q = inset(r, thick), P = (p, h) => [p[0], y + h, p[1]];
    this.cap(q, y, floor);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, o = [r[i][1] - r[j][1], 0, r[j][0] - r[i][0]];
      this.poly([P(r[i], 0), P(r[j], 0), P(r[j], height), P(r[i], height)], wall, finish, o);
      this.poly([P(q[i], 0), P(q[j], 0), P(q[j], height), P(q[i], height)], wall, finish, [-o[0], 0, -o[2]]);
      this.poly([P(r[i], height), P(r[j], height), P(q[j], height), P(q[i], height)], coping || wall, finish, [0, 1, 0]);
    }
  }
  // Sloped skin between two rings with the same number of points (tapers, crowns, hipped roofs).
  // Build the second ring with inset(first, d), or by moving points of tidy(first).
  loft(A, y0, B, y1, colour, finish = 0, metal = false) {
    const n = A.length, turn = area(A) > 0 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, o = unit([-(A[j][1] - A[i][1]) * turn, 0, (A[j][0] - A[i][0]) * turn]);
      const m = [(B[i][0] + B[j][0] - A[i][0] - A[j][0]) / 2, (B[i][1] + B[j][1] - A[i][1] - A[j][1]) / 2], lean = m[0] * o[0] + m[1] * o[2];
      const P = [[A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]]];
      const point = Math.hypot(B[i][0] - B[j][0], B[i][1] - B[j][1]) < .02;
      this.poly(point ? P.slice(0, 3) : P, colour, finish, [o[0] * (y1 - y0), -lean, o[2] * (y1 - y0)], metal);
    }
  }
  pyramid(ring, y0, y1, colour, finish = 0, tip = null) { const r = tidy(ring), t = tip || centre(r); this.loft(r, y0, r.map(() => t), y1, colour, finish); }
  // Gabled or hipped roof over the smallest box around the footprint. hip 0 = gable, 1 = full hip.
  pitched(ring, y0, y1, colour, { hip = 0, finish = SURF.SLATE, gable = '#9b5b45', gableFinish = SURF.BRICK, eaves = .35 } = {}) {
    const o = obb(ring), a = o.a + eaves, b = o.b + eaves, k = a - hip * b, h = y1 - y0;
    const P = (s, t, y) => { const p = o.at(s, t); return [p[0], y, p[1]]; };
    const q = hip > .01 ? [] : tidy(ring);
    if (q.length === 4) {
      const along = i => { const p = q[i], r = q[(i + 1) % 4]; return Math.abs((r[0] - p[0]) * o.u[0] + (r[1] - p[1]) * o.u[1]) / (Math.hypot(r[0] - p[0], r[1] - p[1]) || 1); };
      const f = along(0) + along(2) >= along(1) + along(3) ? 0 : 1, c = [0, 1, 2, 3].map(i => q[(i + f) % 4]);
      const mid = (p, r) => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], push = (p, from, l) => { const x = p[0] - from[0], z = p[1] - from[1], d = Math.hypot(x, z) || 1; return [p[0] + x / d * l, p[1] + z / d * l]; };
      const e = c.map((p, i) => push(push(p, c[i ^ 1], eaves), c[3 - i], eaves)), ridge = [mid(e[3], e[0]), mid(e[1], e[2])], V = (p, y) => [p[0], y, p[1]], centre = mid(...ridge);
      const out = (p, r) => { const x = r[1] - p[1], z = p[0] - r[0], l = Math.hypot(x, z) || 1, m = mid(p, r), s = (m[0] - centre[0]) * x + (m[1] - centre[1]) * z < 0 ? -1 : 1; return [x / l * s, z / l * s]; };
      for (const [i, j, A, B] of [[0, 1, 0, 1], [2, 3, 1, 0]]) { const n = out(e[i], e[j]); this.poly([V(e[i], y0), V(e[j], y0), V(ridge[B], y1), V(ridge[A], y1)], colour, finish, [n[0] * h, b, n[1] * h]); }
      for (const [i, j, A] of [[1, 2, 1], [3, 0, 0]]) { const n = out(e[i], e[j]); this.poly([V(e[i], y0), V(e[j], y0), V(ridge[A], y1)], gable, gableFinish, [n[0], 0, n[1]]); this.poly([V(e[i], y0), V(e[j], y0), V(c[j], y0), V(c[i], y0)], gable, gableFinish, [0, -1, 0]); }
      return;
    }
    for (const s of [-1, 1]) {
      this.poly([P(-a, s * b, y0), P(a, s * b, y0), P(k, 0, y1), P(-k, 0, y1)], colour, finish, [o.v[0] * s * h, b, o.v[1] * s * h]);
      const end = [P(s * a, -b, y0), P(s * a, b, y0), P(s * k, 0, y1)];
      if (hip > .01) this.poly(end, colour, finish, [o.u[0] * s * h, a - k, o.u[1] * s * h]);
      else this.poly(end, gable, gableFinish, [o.u[0] * s, 0, o.u[1] * s]);
    }
  }
  box(x, z, w, d, y0, y1, colour, { rot = 0, finish = 0, metal = false, bottom = false } = {}) {
    const r = tidy(rect(x, z, w, d, rot)), P = (p, y) => [p[0], y, p[1]];
    r.forEach((p, i) => { const q = r[(i + 1) % 4]; this.poly([P(p, y0), P(q, y0), P(q, y1), P(p, y1)], colour, finish, [p[1] - q[1], 0, q[0] - p[0]], metal); });
    this.poly(r.map(p => P(p, y1)), colour, finish, [0, 1, 0], metal);
    if (bottom) this.poly(r.map(p => P(p, y0)), colour, finish, [0, -1, 0], metal);
  }
  // Round column, drum, cone or mast, smooth shaded. Segments drop with distance.
  cyl(x, z, r0, r1, y0, y1, colour, { seg = 20, finish = 0, metal = false, cap = true } = {}) {
    seg = Math.max(5, Math.round(seg / (1 + .6 * this.lod)));
    const g = this.batches[metal ? 'metal' : 'body'], col = lin(colour), slope = (r0 - r1) / ((y1 - y0) || 1);
    const row = (r, y) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return g.v([x + c * r, y + GROUND, z + s * r], unit([c, slope, s]), a * Math.max(r0, r1), y, col, finish); });
    const lo = row(r0, y0), hi = row(r1, y1);
    for (let i = 0; i < seg; i++) {
      const a = (i + .5) / seg * Math.PI * 2, n = [Math.cos(a), slope, Math.sin(a)];
      if (r0 > .01) g.tri(lo[i], lo[i + 1], hi[i + 1], n);
      if (r1 > .01) g.tri(lo[i], hi[i + 1], hi[i], n);
    }
    if (cap && r1 > .05) this.poly(circle(x, z, r1, seg).map(p => [p[0], y1, p[1]]), colour, finish, [0, 1, 0], metal);
  }
  bush(x, z, r, y0, h, colour, rz, rot, seg, rings) {
    const g = this.batches.body, R = rng(Math.round(x * 131 + z * 67 + y0 * 29)), base = lin(colour), cr = Math.cos(rot), sr = Math.sin(rot), total = seg * (rings * 2 - 1), large = r > .75;
    const S = large ? seg : 6, N = large ? rings : 2, leaves = large ? Math.round(total * .3) : total - S * (N * 2 - 1), turn = R() * 6.28, shade = m => base.map(v => v * m), rows = [];
    const put = (d, k, m) => { const n = unit([d[0] / r, d[1] / h + .15, d[2] / rz]), p = [d[0] * r * k, d[1] * h * k, d[2] * rz * k]; return g.v([x + p[0] * cr - p[2] * sr, y0 + p[1] + GROUND, z + p[0] * sr + p[2] * cr], [n[0] * cr - n[2] * sr, n[1], n[0] * sr + n[2] * cr], p[0], p[1], shade(m), SURF.SHRUB); };
    const ray = (a, f) => [Math.cos(a) * Math.cos(f), Math.sin(f), Math.sin(a) * Math.cos(f)];
    for (let j = 0; j <= N; j++) {
      const row = Array.from({ length: S }, (_, i) => put(ray(turn + (i + j * .5) / S * 6.2832, j / N * 1.5708), (large ? .9 : .82) + (j === N ? .1 : R() * .2), .55 + .4 * j / N)); row.push(row[0]); rows.push(row);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < S; i++) {
      const at = rows[j][i] * 3, n = [g.n[at], g.n[at + 1] + 1, g.n[at + 2]];
      g.tri(rows[j][i], rows[j][i + 1], rows[j + 1][i], n);
      if (j < N - 1) g.tri(rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i], n);
    }
    const size = Math.min(.95, .26 / Math.max(r, .2) + .3) * (large ? .6 : .8);
    for (let i = 0; i < leaves; i++) {
      const f = Math.asin(Math.min(.98, .04 + .94 * (i + R() * .6) / leaves)), a = turn + i * 2.39996 + R() * .5, d = ray(a, f), e = size * (.75 + R() * .5), side = [-Math.sin(a), 0, Math.cos(a)], lift = [-Math.cos(a) * Math.sin(f), Math.cos(f), -Math.sin(a) * Math.sin(f)], w = R() * 6.2832, u = side.map((v, q) => v * Math.cos(w) + lift[q] * Math.sin(w)), t = side.map((v, q) => lift[q] * Math.cos(w) - v * Math.sin(w)), m = .8 + R() * .45;
      const at = (b, l, o) => d.map((v, q) => v * o + u[q] * b * e + t[q] * l * e), A = at(-.36, -.35, .8), B = at(.36, -.35, .8), C = at(0, .75, 1.14), low = v => [v[0], Math.max(0, v[1]), v[2]];
      g.tri(put(low(A), 1, m * .75), put(low(B), 1, m * .75), put(low(C), 1, m * 1.15), [d[0] * cr - d[2] * sr, d[1], d[0] * sr + d[2] * cr]);
    }
  }
  dome(x, z, r, y0, h, colour, { rz = r, rot = 0, seg = 24, rings = 8, finish = 0, metal = false } = {}) {
    seg = Math.max(8, Math.round(seg / (1 + .6 * this.lod))); rings = Math.max(3, Math.round(rings / (1 + .6 * this.lod)));
    if (finish === SURF.SHRUB && this.lod < 2 && !metal) return this.bush(x, z, r, y0, h, colour, rz, rot, seg, rings);
    const g = this.batches[metal ? 'metal' : 'body'], col = lin(colour), cr = Math.cos(rot), sr = Math.sin(rot), rows = [];
    for (let j = 0; j <= rings; j++) {
      const f = j / rings * Math.PI / 2, c = Math.cos(f), s = Math.sin(f);
      rows.push(Array.from({ length: seg + 1 }, (_, i) => {
        const a = i / seg * Math.PI * 2, p = Math.cos(a) * c, q = Math.sin(a) * c, n = unit([p / r, s / h, q / rz]);
        return g.v([x + p * r * cr - q * rz * sr, y0 + s * h + GROUND, z + p * r * sr + q * rz * cr], [n[0] * cr - n[2] * sr, n[1], n[0] * sr + n[2] * cr], a * r, f * h, col, finish);
      }));
    }
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const at = rows[j][i] * 3, n = [g.n[at], g.n[at + 1] + 1, g.n[at + 2]];
      g.tri(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], n);
      if (j < rings - 1) g.tri(rows[j][i], rows[j + 1][i + 1], rows[j + 1][i], n);
    }
  }
  // Moulding swept around a ring, or along an open line with closed:false. Skipped at lod 2.
  sweep(line, y, profile, colour, { finish = 0, closed = true, metal = false } = {}) {
    if (this.lod > 1) return;
    const r = closed ? tidy(line) : line, n = r.length, m = closed ? n : n - 1;
    const prof = this.lod ? profile.filter((_, i) => i === 0 || i === profile.length - 1 || i % 2) : profile;
    const dir = i => { const a = r[i], b = r[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const at = (i, [o, h]) => {
      const p = r[i % n], a = closed || i > 0 ? dir((i - 1 + n) % n) : dir(0), b = closed || i < n - 1 ? dir(i % n) : a;
      const k = o / Math.max(.4, 1 + a[0] * b[0] + a[1] * b[1]);
      return [p[0] + (a[0] + b[0]) * k, y + h, p[1] + (a[1] + b[1]) * k];
    };
    for (let i = 0; i < m; i++) {
      const d = dir(i);
      for (let k = 0; k < prof.length - 1; k++) {
        const a = prof[k], b = prof[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = (b[1] - a[1]) / l, up = (a[0] - b[0]) / l;
        this.poly([at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)], colour, finish, [d[0] * o, up, d[1] * o], metal);
      }
    }
  }
  // Upright fins or piers standing proud of a wall, so it casts real shadow lines. `every` metres apart.
  fins(a, b, y0, y1, { every = 3, w = .35, out = .4, colour = '#b5ab9c', finish = 0, metal = false, ends = true } = {}) {
    if (this.lod > 1) return;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / every)), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [-u[1], u[0]];
    const P = (t, d, y) => [a[0] + u[0] * t + N[0] * d, y, a[1] + u[1] * t + N[1] * d];
    for (let i = ends ? 0 : 1; i <= (ends ? n : n - 1); i++) {
      const s = Math.min(L - w / 2, Math.max(w / 2, L * i / n)), l = s - w / 2, h = s + w / 2;
      this.poly([P(l, out, y0), P(h, out, y0), P(h, out, y1), P(l, out, y1)], colour, finish, [N[0], 0, N[1]], metal);
      for (const [t, e] of [[l, -1], [h, 1]]) this.poly([P(t, 0, y0), P(t, out, y0), P(t, out, y1), P(t, 0, y1)], colour, finish, [u[0] * e, 0, u[1] * e], metal);
      this.poly([P(l, 0, y1), P(h, 0, y1), P(h, out, y1), P(l, out, y1)], colour, finish, [0, 1, 0], metal);
    }
  }
  // Lettering or a clock face. draw(ctx, W, H) paints a clear canvas; facing = outward [nx, nz]; x,y,z = middle.
  // Lit bulbs for marquees and signs: pts = [[x, y, z, colour], ...], r metres. One instanced mesh of small unlit octahedra, so
  // they keep their glow when the scene darkens. Far lods thin them out and swell the rest; lod 2 drops them.
  bulbs(pts, r = .07, glow = 2.4) {
    if (this.lod > 1 || !pts.length) return;
    const list = this.lod ? pts.filter((_, i) => i % 2 === 0) : pts, rr = this.lod ? r * 1.5 : r;
    const m = new T3.InstancedMesh(new T3.OctahedronGeometry(rr, 0), new T3.MeshBasicMaterial({ color: 0xffffff }), list.length);
    const o = new T3.Object3D(), c = new T3.Color();
    list.forEach((p, i) => { o.position.set(p[0], p[1] + GROUND, p[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p[3]).multiplyScalar(glow)); });
    m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
    this.extras.push(m);
  }
  paint(job) { if (this.later) this.later.push(job); else job(); }
  sign(x, y, z, w, h, facing, draw, { glow = .35, px = 512 } = {}) {
    const cv = document.createElement('canvas');
    cv.width = px; cv.height = Math.max(16, Math.round(px * h / w));
    this.paint(() => draw(cv.getContext('2d'), cv.width, cv.height));
    const t = new T3.CanvasTexture(cv);
    t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; spare(t, this.mobile);
    const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: glow, roughness: .6, alphaTest: .4 }));
    m.position.set(x, y + GROUND, z); m.rotation.y = Math.atan2(facing[0], facing[1]);
    this.extras.push(m);
  }
  build(materials, group = new this.T.Group()) {
    for (const [k, b] of Object.entries(this.batches)) if (this.ready ? this.ready.batches[k] : b.i.length) {
      const m = new this.T.Mesh(this.ready ? uncrate(this.T, this.ready.batches[k]) : b.geometry(), materials[k]);
      m.castShadow = m.receiveShadow = true; m.name = 'aerial-' + k;
      group.add(m);
    }
    for (const e of this.extras) group.add(e);
    return group;
  }
}

// ---------- small helpers added for the landmark heroes ----------
// Upright flat shapes facing outward along facing = [nx, nz]; x, z is the middle of the base line.
const across = f => { const l = Math.hypot(f[0], f[1]) || 1; return [f[1] / l, -f[0] / l]; };     // left to right seen from outside
// A round face (clock, rose window, shield) centred at x, y, z.
export function disc(k, x, y, z, r, facing, colour, { seg = 20, finish = 0, metal = false } = {}) {
  seg = Math.max(8, Math.round(seg / (1 + .6 * k.lod)));
  const t = across(facing);
  k.poly(Array.from({ length: seg }, (_, i) => { const a = -i / seg * Math.PI * 2; return [x + t[0] * Math.cos(a) * r, y + Math.sin(a) * r, z + t[1] * Math.cos(a) * r]; }), colour, finish, [facing[0], 0, facing[1]], metal);
}
export function ledge(k, a, b, d, y0, y1, colour, { finish = 0, top = true, face = true } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], P = (p, o, y) => [p[0] + n[0] * o, y, p[1] + n[1] * o];
  const put = (q, m) => k.poly(q, colour, finish, m);
  if (face) put([P(a, d, y0), P(b, d, y0), P(b, d, y1), P(a, d, y1)], [n[0], 0, n[1]]);
  put([P(a, 0, y0), P(a, d, y0), P(a, d, y1), P(a, 0, y1)], [-u[0], 0, -u[1]]);
  put([P(b, d, y0), P(b, 0, y0), P(b, 0, y1), P(b, d, y1)], [u[0], 0, u[1]]);
  put([P(a, 0, y0), P(b, 0, y0), P(b, d, y0), P(a, d, y0)], [0, -1, 0]);
  if (top) put([P(a, d, y1), P(b, d, y1), P(b, 0, y1), P(a, 0, y1)], [0, 1, 0]);
}
export function reveal(k, at, facing, outer, inner, back, out, colour, finish = 0, open = false) {
  const t = across(facing), n = [facing[0], 0, facing[1]], m = outer.length;
  for (let i = 0; i < m - open; i++) {
    const j = (i + 1) % m, side = (a, b, s, d0, d1) => { const u = b[0] - a[0], v = b[1] - a[1], l = Math.hypot(u, v); if (l > .015) k.poly([at(...a, d0), at(...b, d0), at(...b, d1), at(...a, d1)], colour, finish, [t[0] * v / l * s, -u / l * s, t[1] * v / l * s]); };
    k.poly([at(...outer[i], out), at(...outer[j], out), at(...inner[j], out), at(...inner[i], out)], colour, finish, n);
    side(outer[i], outer[j], 1, 0, out); side(inner[i], inner[j], -1, back, out);
  }
}
// A round-headed opening (door, arched window) w wide, h tall to the crown, its sill at y0.
export function arch(k, x, y0, z, w, h, facing, colour, { seg = 8, finish = 0, rim = 0, foot = 0, out = .2 } = {}) {
  seg = Math.max(3, Math.round(seg / (1 + k.lod))); const t = across(facing), r = w / 2, s = Math.max(.01, h - r);
  const line = (r, y) => { const P = [[-r, y], [r, y], [r, s]]; for (let i = 1; i < seg; i++) { const a = i / seg * Math.PI; P.push([Math.cos(a) * r, s + Math.sin(a) * r]); } P.push([-r, s]); return P; }, P = line(r, 0);
  if (rim && !k.lod) reveal(k, (u, v, d) => [x + t[0] * u + facing[0] * d, y0 + v, z + t[1] * u + facing[1] * d], facing, P, line(r - rim, foot), 0, out, colour, finish);
  k.poly(P.map(([u, v]) => [x + t[0] * u, y0 + v, z + t[1] * u]), colour, finish, [facing[0], 0, facing[1]]);
}
// Points along a circular arc around c, from angle a0 to a1 (radians), radius r.
export const arc = (c, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; });
// A straight square-section spar from a to b ([x, y, z] each), w wide (spars, masts that lean, rigging).
export function beam(k, a, b, w, colour, { finish = 0, metal = false, ends = false } = {}) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d);
  if (L < .02) return;
  const f = d.map(v => v / L), up = Math.abs(f[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let s = cr(f, up); const l = Math.hypot(...s); s = s.map(v => v / l); const t = cr(s, f), h = w / 2;
  const at = (p, i, j) => [p[0] + (s[0] * i + t[0] * j) * h, p[1] + (s[1] * i + t[1] * j) * h, p[2] + (s[2] * i + t[2] * j) * h];
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const [p, q] = [C[i], C[(i + 1) % 4]], n = [0, 1, 2].map(k => s[k] * (p[0] + q[0]) + t[k] * (p[1] + q[1]));
    k.poly([at(a, ...p), at(b, ...p), at(b, ...q), at(a, ...q)], colour, finish, n, metal);
  }
  if (ends) for (const [e, sg] of [[a, -1], [b, 1]]) k.poly(C.map(c => at(e, ...c)), colour, finish, f.map(v => v * sg), metal);
}
