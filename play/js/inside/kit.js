import * as T from '../../vendor/three.module.min.js';

export const KIND = { plain: 0, wood: 1, planks: 2, marble: 3, tiles: 4, brick: 5, carpet: 6, books: 7, terrazzo: 8, metal: 9, plaster: 10, treads: 11, ashlar: 12, fabric: 13, sky: 15 };
const { hypot, cos, sin, ceil, max, min, PI, abs } = Math, TAU = PI * 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const colours = new Map();
const lin = c => {
  if (Array.isArray(c)) return c;
  if (!colours.has(c)) { const k = new T.Color(c); colours.set(c, [k.r, k.g, k.b]); }
  return colours.get(c);
};
export const rng = seed => { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

export const TRIM = {
  crown: [[0, -.42], [.05, -.42], [.05, -.34], [.12, -.26], [.12, -.2], [.3, -.05], [.3, 0], [0, 0]],
  grand: [[0, -.9], [.06, -.9], [.06, -.7], [.12, -.62], [.12, -.46], [.24, -.36], [.24, -.28], [.52, -.08], [.56, -.06], [.56, 0], [0, 0]],
  base: [[0, 0], [.035, 0], [.035, .16], [.012, .2], [0, .2]].reverse(),
  chair: [[0, -.05], [.03, -.04], [.05, 0], [.03, .04], [0, .05]],
};

class Room {
  constructor(name) { this.name = name; this.p = []; this.n = []; this.u = []; this.c = []; this.k = []; this.i = []; }
  vertex(p, n, u, v, c, k) {
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.u.push(u, v); this.c.push(c[0], c[1], c[2]); this.k.push(k[0], k[1], k[2], k[3]);
    return this.p.length / 3 - 1;
  }
}

export class Kit {
  constructor() {
    this.rooms = []; this.floors = []; this.walls = []; this.lights = []; this.doors = {}; this.lifts = []; this.signs = []; this.panes = []; this.paths = []; this.acts = []; this.folk = []; this.seg = .6; this.wallHeight = 0;
    this.m = { x: 0, y: 0, z: 0, c: 1, s: 0 };
    this.room('main');
  }
  room(name, fn) {
    const before = this.r; let r = this.rooms.find(q => q.name === name);
    if (!r) this.rooms.push(r = new Room(name));
    this.r = r;
    if (fn) { fn(); this.r = before; }
  }
  at(x, y, z, turn, fn) {
    const o = this.m, c = cos(turn), s = sin(turn);
    this.m = { x: o.x + x * o.c - z * o.s, y: o.y + y, z: o.z + x * o.s + z * o.c, c: o.c * c - o.s * s, s: o.s * c + o.c * s };
    try { fn(); } finally { this.m = o; }
  }
  P(p) { const m = this.m; return [m.x + p[0] * m.c - p[2] * m.s, m.y + p[1], m.z + p[0] * m.s + p[2] * m.c]; }
  N(n) { const m = this.m; return [n[0] * m.c - n[2] * m.s, n[1], n[0] * m.s + n[2] * m.c]; }
  Q(q) { const p = this.P([q[0], 0, q[1]]); return [p[0], p[2]]; }
  style(col, o) { return [lin(col), [typeof o.kind === 'string' ? KIND[o.kind] : o.kind || 0, o.scale ?? 1, o.gloss || 0, o.glow || 0]]; }

  quad(A, B, C, D, col, o = {}) {
    const seg = o.seg || this.seg, w = hypot(...sub(B, A)), w2 = hypot(...sub(C, D)), h = hypot(...sub(D, A)), h2 = hypot(...sub(C, B));
    if (max(w, w2) < .0005 || max(h, h2) < .0005) return;
    const own = unit(cross(w > w2 ? sub(B, A) : sub(C, D), h > h2 ? sub(D, A) : sub(C, B))), want = Array.isArray(o.n) ? o.n : o.toward ? sub(o.toward, A) : own, flip = own[0] * want[0] + own[1] * want[1] + own[2] * want[2] < 0;
    const n = this.N(Array.isArray(o.n) ? o.n : flip ? own.map(v => -v) : own), [c, k] = this.style(col, o), nu = max(1, ceil(max(w, w2) / seg - .001)), nv = max(1, ceil(max(h, h2) / seg - .001)), r = this.r;
    const [u0, v0] = o.uv || [0, 0], id = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = j / nv, p = mix(mix(A, B, s), mix(D, C, s), t);
      id.push(o.turn ? r.vertex(this.P(p), n, v0 + t * h, u0 + s * w, c, k) : r.vertex(this.P(p), n, u0 + s * w, v0 + t * h, c, k));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id[j * (nu + 1) + i], b = id[j * (nu + 1) + i + 1], d = id[(j + 1) * (nu + 1) + i], e = id[(j + 1) * (nu + 1) + i + 1]; flip ? r.i.push(a, e, b, a, d, e) : r.i.push(a, b, e, a, e, d); }
  }
  poly(ring, y, up, col, o = {}) {
    const seg = o.seg || this.seg, V = ring.map(p => new T.Vector2(p[0], p[1])), H = (o.holes || []).map(h => h.map(p => new T.Vector2(p[0], p[1])));
    if (T.ShapeUtils.area(V) < 0) V.reverse();
    for (const h of H) if (T.ShapeUtils.area(h) > 0) h.reverse();
    const all = V.concat(...H), n = [0, up ? 1 : -1, 0], [c, k] = this.style(col, o), r = this.r, seen = new Map(), a = o.turn || 0, ca = cos(a), sa = sin(a);
    const id = (x, z) => { const key = x.toFixed(4) + ',' + z.toFixed(4); if (!seen.has(key)) seen.set(key, r.vertex(this.P([x, y, z]), n, x * ca + z * sa, z * ca - x * sa, c, k)); return seen.get(key); };
    const split = (p, q, s) => {
      const d = [hypot(p[0] - q[0], p[1] - q[1]), hypot(q[0] - s[0], q[1] - s[1]), hypot(s[0] - p[0], s[1] - p[1])], m = max(...d);
      if (m > seg * 1.42) {
        const [a, b, e] = m === d[0] ? [p, q, s] : m === d[1] ? [q, s, p] : [s, p, q], h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        split(a, h, e); split(h, b, e); return;
      }
      if (up) r.i.push(id(...p), id(...s), id(...q)); else r.i.push(id(...p), id(...q), id(...s));
    };
    for (const t of T.ShapeUtils.triangulateShape(V, H)) split(...t.map(i => [all[i].x, all[i].y]));
  }
  rect(x0, z0, x1, z1) { return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
  ground(ring, y, col, o = {}) { this.poly(ring, y, true, col, o); if (o.walk !== false) this.floor(ring, y, o.holes); }
  ceiling(ring, y, col, o = {}) { this.poly(ring, y, false, col, o); }

  wall(a, b, y0, y1, col, o = {}) {
    o = { seg: .42, ...o };
    const L = hypot(b[0] - a[0], b[1] - a[1]); if (L < .001) return;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], P = (s, y, d = 0) => [a[0] + u[0] * s - n[0] * d, y, a[1] + u[1] * s - n[1] * d];
    const holes = (o.holes || []).map(h => ({ ...h, l: h.s - h.w / 2, r: h.s + h.w / 2 })).sort((p, q) => p.l - q.l), cuts = [...new Set([0, L, ...holes.flatMap(h => [max(0, h.l), min(L, h.r)])])].sort((p, q) => p - q);
    const face = (s0, s1, ya, yb) => { if (s1 - s0 > .001 && yb - ya > .001) this.quad(P(s0, ya), P(s1, ya), P(s1, yb), P(s0, yb), col, { ...o, uv: [(o.along || 0) + s0, ya] }); };
    for (let i = 0; i < cuts.length - 1; i++) {
      const s0 = cuts[i], s1 = cuts[i + 1], mid = (s0 + s1) / 2; let y = y0;
      for (const h of holes.filter(h => h.l < mid && h.r > mid).sort((p, q) => p.y0 - q.y0)) { face(s0, s1, y, h.y0); y = max(y, h.y1); }
      face(s0, s1, y, y1);
    }
    for (const h of holes) {
      const deep = h.deep ?? .25, rc = h.reveal || col, ro = { ...o, ...(h.revealStyle || {}), holes: undefined, along: 0 }, rise = h.arch ? (h.rise ?? h.w / 2) : 0, ys = h.y1 - rise, N = h.arch ? max(8, ceil(h.w * 5)) : 1;
      this.quad(P(h.l, h.y0, deep), P(h.l, h.y0), P(h.l, ys), P(h.l, ys, deep), rc, { ...ro, n: [u[0], 0, u[1]] });
      this.quad(P(h.r, h.y0), P(h.r, h.y0, deep), P(h.r, ys, deep), P(h.r, ys), rc, { ...ro, n: [-u[0], 0, -u[1]] });
      if (h.y0 > y0 + .02) this.quad(P(h.l, h.y0), P(h.r, h.y0), P(h.r, h.y0, deep), P(h.l, h.y0, deep), h.sill || rc, { ...ro, n: [0, 1, 0] });
      const curve = Array.from({ length: N + 1 }, (_, i) => h.arch ? [h.s - cos(i / N * PI) * h.w / 2, ys + sin(i / N * PI) * rise] : [i ? h.r : h.l, h.y1]);
      for (let i = 0; i < N; i++) {
        const [s0, ya] = curve[i], [s1, yb] = curve[i + 1];
        this.quad(P(s0, ya, deep), P(s1, yb, deep), P(s1, yb), P(s0, ya), rc, ro);
        if (h.arch) this.quad(P(s0, ya), P(s1, yb), P(s1, h.y1), P(s0, h.y1), col, { ...o, uv: [(o.along || 0) + s0, ya], n: [n[0], 0, n[1]] });
      }
      if (h.window) this.window(P, h, curve, ys, deep, u, n);
      if (h.trim) this.casing(P, h, curve, ys, n);
    }
    if (o.solid !== false) {
      let s = 0;
      for (const h of holes.filter(h => !h.window && !h.shut && h.y1 - max(h.y0, y0) > 1.7).sort((p, q) => p.l - q.l)) { const A = [P(h.l, 0)[0], P(h.l, 0)[2]], B = [P(h.r, 0)[0], P(h.r, 0)[2]]; if (h.y0 > y0 + .4) this.solid(A, B, y0, h.y0); if (h.y1 < y1 - .05) this.solid(A, B, h.y1, y1); if (h.l > s) this.solid([P(s, 0)[0], P(s, 0)[2]], [P(h.l, 0)[0], P(h.l, 0)[2]], y0, y1); s = max(s, h.r); }
      if (s < L) this.solid([P(s, 0)[0], P(s, 0)[2]], b, y0, y1);
    }
  }
  casing(P, h, curve, ys, n) {
    const t = h.trim === true ? {} : h.trim, w = t.w || .14, d = t.d || .05, col = t.col || '#efe9da', o = { gloss: .15, ...t };
    const inner = [[h.l, h.y0], ...(h.arch ? curve : [[h.l, h.y1], [h.r, h.y1]]), [h.r, h.y0]], outer = [[h.l - w, h.y0], ...(h.arch ? curve.map(([s, y]) => [h.s + (s - h.s) * (1 + 2 * w / h.w), ys + (y - ys) * (1 + w / (h.y1 - ys))]) : [[h.l - w, h.y1 + w], [h.r + w, h.y1 + w]]), [h.r + w, h.y0]];
    for (let i = 0; i < inner.length - 1; i++) {
      const a = inner[i], b = inner[i + 1], c = outer[i + 1], e = outer[i];
      this.quad(P(a[0], a[1], -d), P(b[0], b[1], -d), P(c[0], c[1], -d), P(e[0], e[1], -d), col, { ...o, n: [n[0], 0, n[1]] });
      this.quad(P(e[0], e[1], -d), P(c[0], c[1], -d), P(c[0], c[1]), P(e[0], e[1]), col, o);
      this.quad(P(b[0], b[1], -d), P(a[0], a[1], -d), P(a[0], a[1]), P(b[0], b[1]), col, o);
    }
  }
  window(P, h, curve, ys, deep, u, n) {
    const w = h.window === true ? {} : h.window, col = w.col || '#e8e2d2', [nx, ny] = w.bars || [2, 4], t = w.t || .05, z = deep - .06, nn = [n[0], 0, n[1]], sky = w.glass || '#dfe9f2';
    const pane = { kind: 'sky', glow: w.day ?? 1, n: nn, seg: 1.2 };
    if (ys > h.y0) this.quad(P(h.l, h.y0, deep), P(h.r, h.y0, deep), P(h.r, ys, deep), P(h.l, ys, deep), sky, pane);
    if (h.arch) for (let i = 0; i < curve.length - 1; i++) this.quad(P(curve[i][0], ys, deep), P(curve[i + 1][0], ys, deep), P(curve[i + 1][0], curve[i + 1][1], deep), P(curve[i][0], curve[i][1], deep), sky, pane);
    const top = s => h.arch ? ys + Math.sqrt(max(0, 1 - ((s - h.s) / (h.w / 2)) ** 2)) * (h.y1 - ys) : h.y1, half = y => h.arch && y > ys ? h.w / 2 * Math.sqrt(max(0, 1 - ((y - ys) / (h.y1 - ys)) ** 2)) : h.w / 2;
    const bar = (s0, s1, ya, yb) => {
      const f = (A, B, C, D, m) => this.quad(A, B, C, D, col, { n: m, seg: 3 });
      f(P(s0, ya, z - t), P(s1, ya, z - t), P(s1, yb, z - t), P(s0, yb, z - t), nn);
      f(P(s0, ya, z), P(s0, ya, z - t), P(s0, yb, z - t), P(s0, yb, z), [-u[0], 0, -u[1]]); f(P(s1, ya, z - t), P(s1, ya, z), P(s1, yb, z), P(s1, yb, z - t), [u[0], 0, u[1]]);
      f(P(s0, yb, z - t), P(s1, yb, z - t), P(s1, yb, z), P(s0, yb, z), [0, 1, 0]);
    };
    for (let i = 0; i <= nx; i++) { const e = i === 0 || i === nx, b = e ? t * 1.5 : t * .6, s = h.l + h.w * i / nx, m = i === 0 ? s + b / 2 : i === nx ? s - b / 2 : s; bar(m - b / 2, m + b / 2, h.y0, e ? ys : top(m)); }
    for (let j = 0; j <= ny; j++) { const e = j === 0 || j === ny && !h.arch, b = e ? t * 1.5 : t * .6, y = h.y0 + (h.y1 - h.y0) * j / ny, m = j === 0 ? y + b / 2 : j === ny ? y - b / 2 : y, g = half(m); if (g > .1) bar(h.s - g, h.s + g, m - b / 2, m + b / 2); }
  }

  box(x, y, z, w, h, d, col, o = {}) {
    const run = () => {
      const a = w / 2, b = d / 2, V = (i, j, l) => [i * a, j ? h : 0, l * b], f = (A, B, C, D) => this.quad(A, B, C, D, col, o), skip = o.skip || '';
      if (!skip.includes('s')) f(V(-1, 0, 1), V(1, 0, 1), V(1, 1, 1), V(-1, 1, 1));
      if (!skip.includes('n')) f(V(1, 0, -1), V(-1, 0, -1), V(-1, 1, -1), V(1, 1, -1));
      if (!skip.includes('e')) f(V(1, 0, 1), V(1, 0, -1), V(1, 1, -1), V(1, 1, 1));
      if (!skip.includes('w')) f(V(-1, 0, -1), V(-1, 0, 1), V(-1, 1, 1), V(-1, 1, -1));
      if (!skip.includes('t')) f(V(-1, 1, 1), V(1, 1, 1), V(1, 1, -1), V(-1, 1, -1));
      if (o.bottom) f(V(-1, 0, -1), V(1, 0, -1), V(1, 0, 1), V(-1, 0, 1));
      if (o.solid) this.block(-a, -b, a, b, 0, h);
    };
    this.at(x, y, z, o.rot || 0, run);
  }
  lathe(x, y, z, prof, col, o = {}) {
    const N = o.n || 16, r = this.r, [c, k] = this.style(col, o), a0 = o.from || 0, a1 = o.to ?? TAU, flute = o.flute || 0, M = flute ? flute * 4 : N;
    for (let j = 0; j < prof.length - 1; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], L = hypot(r1 - r0, y1 - y0); if (L < 1e-5) continue;
      const nr = (y1 - y0) / L, ny = (r0 - r1) / L, nv = max(1, ceil(L / (o.seg || max(this.seg, .6)))), row = [];
      const slope = t => { if (!o.smooth) return [nr, ny]; const p = prof[max(0, j - 1)], q = prof[min(prof.length - 1, j + 2)], A = [prof[j + 1][1] - p[1], p[0] - prof[j + 1][0]], B = [q[1] - prof[j][1], prof[j][0] - q[0]], v = [A[0] / (hypot(...A) || 1) * (1 - t) + B[0] / (hypot(...B) || 1) * t, A[1] / (hypot(...A) || 1) * (1 - t) + B[1] / (hypot(...B) || 1) * t], l = hypot(...v) || 1; return [v[0] / l, v[1] / l]; };
      for (let q = 0; q <= nv; q++) for (let i = 0; i <= M; i++) {
        const t = q / nv, a = a0 + (a1 - a0) * i / M, [nr2, ny2] = slope(t), cut = flute ? (i % 4 === 0 ? 1 : i % 4 === 2 ? .925 : .945) : 1, R = (r0 + (r1 - r0) * t) * cut, tilt = flute ? (i % 4 === 1 ? .55 : i % 4 === 3 ? -.55 : 0) : 0;
        row.push(r.vertex(this.P([x + cos(a) * R, y + y0 + (y1 - y0) * t, z + sin(a) * R]), this.N(unit([cos(a + tilt) * nr2, ny2, sin(a + tilt) * nr2])), a * max(r0, r1), y0 + (y1 - y0) * t, c, k));
      }
      for (let q = 0; q < nv; q++) for (let i = 0; i < M; i++) { const a = row[q * (M + 1) + i], b = row[q * (M + 1) + i + 1], d = row[(q + 1) * (M + 1) + i], e = row[(q + 1) * (M + 1) + i + 1]; r.i.push(a, e, b, a, d, e); }
    }
  }
  cyl(x, y, z, r0, r1, h, col, o = {}) { this.lathe(x, y, z, [[r0, 0], [r1, h], ...(o.cap === false ? [] : [[0, h]])], col, o); if (o.solid) this.post(x, z, max(r0, r1), y, y + h); }
  sphere(x, y, z, r, col, o = {}) { const N = o.rings || 8; this.lathe(x, y, z, Array.from({ length: N + 1 }, (_, i) => [sin(i / N * PI) * r, -cos(i / N * PI) * r * (o.squash || 1)]), col, { n: 12, smooth: true, ...o }); }
  tube(A, B, r, col, o = {}) {
    const d = sub(B, A), L = hypot(...d); if (L < 1e-4) return;
    const w = unit(d), s = unit(cross(w, abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), t = cross(w, s), N = o.n || 6, q = this.r, [c, k] = this.style(col, o), M = max(1, ceil(L / (o.seg || 1.2))), id = [];
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = i / N * TAU, n = [s[0] * cos(a) + t[0] * sin(a), s[1] * cos(a) + t[1] * sin(a), s[2] * cos(a) + t[2] * sin(a)], p = mix(A, B, j / M); id.push(q.vertex(this.P([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r]), this.N(n), a * r, j / M * L, c, k)); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = id[j * (N + 1) + i], b = a + 1, e = a + N + 1, f = e + 1; q.i.push(a, b, f, a, f, e); }
  }
  sweep(path, y, prof, col, o = {}) {
    const n = path.length, closed = o.closed, seg = i => { const a = path[i % n], b = path[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const off = path.map((p, i) => {
      const a = i > 0 ? seg(i - 1) : closed ? seg(n - 1) : seg(0), b = i < n - 1 || closed ? seg(i) : seg(n - 2), d = max(1 + a[0] * b[0] + a[1] * b[1], .3);
      return [(a[0] + b[0]) / d, (a[1] + b[1]) / d];
    });
    for (let i = 0; i < (closed ? n : n - 1); i++) { const a = path[i], b = path[(i + 1) % n], p = off[i], q = off[(i + 1) % n]; for (let j = 0; j < prof.length - 1; j++) { const [d0, y0] = prof[j], [d1, y1] = prof[j + 1], V = (r, m, d, h) => [r[0] + m[0] * d, y + h, r[1] + m[1] * d]; this.quad(V(a, p, d0, y0), V(b, q, d0, y0), V(b, q, d1, y1), V(a, p, d1, y1), col, { seg: 1.2, ...o }); } }
  }
  vault(a, b, w, y, rise, col, o = {}) {
    const L = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], N = o.n || 20, V = (p, i) => { const t = i / N * PI; return [p[0] - n[0] * cos(t) * w / 2, y + sin(t) * rise, p[1] - n[1] * cos(t) * w / 2]; };
    for (let i = 0; i < N; i++) this.quad(V(b, i), V(a, i), V(a, i + 1), V(b, i + 1), col, { ...o, toward: [(a[0] + b[0]) / 2, y - 1, (a[1] + b[1]) / 2], uv: [0, i / N * PI * w / 2] });
  }
  stairs(a, b, w, y0, y1, col, o = {}) {
    const L = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], N = o.n || max(1, Math.round((y1 - y0) / .165)), rise = (y1 - y0) / N, run = L / N, P = (s, y, t) => [a[0] + u[0] * s + n[0] * t, y, a[1] + u[1] * s + n[1] * t], h = w / 2, under = o.under ?? .25;
    for (let i = 0; i < N; i++) {
      const s = i * run, y = y0 + i * rise, t = y + rise;
      this.quad(P(s, y, h), P(s, y, -h), P(s, t, -h), P(s, t, h), o.riser || col, { ...o, n: [-u[0], 0, -u[1]] });
      this.quad(P(s - .03, t, h), P(s - .03, t, -h), P(s + run, t, -h), P(s + run, t, h), col, { ...o, n: [0, 1, 0] });
      for (const q of [-1, 1]) { const lo = o.open ? max(y0, y - under) : y0, e = [P(s, lo, q * h), P(s + run, lo, q * h), P(s + run, t, q * h), P(s, t, q * h)]; this.quad(...(q > 0 ? e : [e[1], e[0], e[3], e[2]]), o.side || col, { ...o, n: [n[0] * q, 0, n[1] * q] }); }
    }
    if (o.open) this.quad(P(L, y1 - rise - under, h), P(L, y1 - rise - under, -h), P(L, y1 - .02, -h), P(L, y1 - .02, h), o.side || col, { ...o, kind: 0, n: undefined, toward: P(L + 50, y1, 0) });
    if (o.open) this.quad(P(L, y1 - rise - under, h), P(L, y1 - rise - under, -h), P(0, y0 - under, -h), P(0, y0 - under, h), o.side || col, { ...o, kind: 0, n: undefined, toward: P(L / 2, y0 - 50, 0) });
    this.ramp(a, b, w, y0, y1);
  }
  rail(path, o = {}) {
    const H = o.h || 1, col = o.col || '#efe9da', top = o.top || col, st = o.style || 'baluster', step = o.step || .16;
    for (let i = 0; i < path.length - 1; i++) {
      const A = path[i], B = path[i + 1], L = hypot(B[0] - A[0], B[2] - A[2]), up = p => [p[0], p[1] + H, p[2]];
      const M = max(1, Math.round(L / step));
      if (st === 'glass') { this.pane([A[0], A[1] + .04, A[2]], [B[0], B[1] + .04, B[2]], [B[0], B[1] + H - .02, B[2]], [A[0], A[1] + H - .02, A[2]], o); this.tube(up(A), up(B), .024, top, { gloss: .6, kind: 'metal' }); }
      else {
        for (let j = 0; j < M; j++) { const p = mix(A, B, (j + .5) / M); if (st === 'baluster') this.lathe(p[0], p[1] + .08, p[2], [[.03, 0], [.045, H * .28], [.018, H * .5], [.03, H * .86]], col, { n: 6, seg: 9, smooth: true }); else this.tube([p[0], p[1] + .06, p[2]], [p[0], p[1] + H - .03, p[2]], o.r || .012, col, { n: 4, seg: 9 }); }
        const t = Math.atan2(B[2] - A[2], B[0] - A[0]), bar = (y, w, h, c) => { const m = [-sin(t) * w / 2, cos(t) * w / 2], V = (p, s, q) => [p[0] + m[0] * s, p[1] + y + q, p[2] + m[1] * s], f = (a, b, c2, d) => this.quad(a, b, c2, d, c, { gloss: .3, kind: 'wood', ...(o.topStyle || {}) }); f(V(A, 1, 0), V(B, 1, 0), V(B, 1, h), V(A, 1, h)); f(V(B, -1, 0), V(A, -1, 0), V(A, -1, h), V(B, -1, h)); f(V(A, 1, h), V(B, 1, h), V(B, -1, h), V(A, -1, h)); f(V(A, -1, 0), V(B, -1, 0), V(B, 1, 0), V(A, 1, 0)); };
        bar(H - .06, o.w || .09, .07, top); bar(0, (o.w || .09) + .03, .08, col);
      }
      if (o.solid !== false) this.solid([A[0], A[2]], [B[0], B[2]], min(A[1], B[1]) - .1, max(A[1], B[1]) + H);
    }
  }
  sign(A, B, C, D, px, draw, o = {}) { const n = this.N(unit(cross(sub(B, A), sub(D, A)))); this.signs.push({ room: this.r.name, p: [A, B, C, D].map(p => this.P(p)), n, px, draw, glow: o.glow || 0, clear: !!o.clear, gloss: o.gloss || 0, fade: !!o.fade }); }
  pane(A, B, C, D, o = {}) { this.panes.push({ room: this.r.name, p: [A, B, C, D].map(p => this.P(p)), n: this.N(unit(cross(sub(B, A), sub(D, A)))), col: lin(o.tint || '#bcd2d2'), op: o.op ?? .12 }); }

  light(x, y, z, o = {}) { this.lights.push({ p: this.P([x, y, z]), power: o.power ?? 60, col: lin(o.col || '#ffd9a8'), r: o.r ?? .12 }); }
  floor(ring, y, holes) { this.floors.push({ ring: ring.map(p => this.Q(p)), holes: holes?.map(h => h.map(p => this.Q(p))), y: y + this.m.y }); }
  ramp(a, b, w, y0, y1) {
    const L = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2];
    this.floors.push({ ring: [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]].map(p => this.Q(p)), y: y0 + this.m.y, y1: y1 + this.m.y, a: this.Q(a), b: this.Q(b) });
  }
  solid(a, b, y0, y1) { this.walls.push({ a: this.Q(a), b: this.Q(b), y0: y0 + this.m.y, y1: y1 + this.m.y }); }
  block(x0, z0, x1, z1, y0, y1) { const r = this.rect(x0, z0, x1, z1); r.forEach((p, i) => this.solid(p, r[(i + 1) % 4], y0, y1)); }
  post(x, z, r, y0, y1) { const q = r * .8; this.block(x - q, z - q, x + q, z + q, y0, y1); }
  door(id, x, y, z, yaw, o = {}) { const p = this.P([x, y, z]); this.doors[id] = { p, yaw: yaw + Math.atan2(this.m.s, this.m.c), ...o }; }
  lift(id, to, x, y, z, yaw, label, o = {}) { this.lifts.push({ id, to, p: this.P([x, y, z]), yaw: yaw + Math.atan2(this.m.s, this.m.c), label, ...o }); }
  act(id, x, y, z, label, o = {}) { this.acts.push({ id, p: this.P([x, y, z]), label, r: o.r ?? 1.7, ...o }); }
  person(id, x, y, z, yaw, o = {}) { this.folk.push({ id, ...o, p: this.P([x, y, z]), yaw: yaw + Math.atan2(this.m.s, this.m.c) }); }
  path(points, n = 2) { this.paths.push({ points: points.map(p => this.P(p)), n }); }
}

export const stamp = kit => { let h = 2166136261; for (const r of kit.rooms) for (let i = 0; i < r.p.length; i += 7) h = Math.imul(h ^ Math.round(r.p[i] * 200), 16777619); return (h >>> 0).toString(36) + '-' + kit.rooms.reduce((s, r) => s + r.p.length / 3, 0); };
