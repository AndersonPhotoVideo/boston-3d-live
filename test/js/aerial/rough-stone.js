import { SURF, span, along } from './westend-parts.js';

const PAVEMENT = .15, NONE = SURF.NONE, BLOCK = SURF.COURSED ? .92 : .74;
export const ROUGH = SURF.COURSED ?? SURF.QUARRY;
const shades = new Map();
const light = (k, c) => {
  if (!shades.has(c)) { const t = new k.T.Color(c); shades.set(c, [t.r, t.g, t.b]); }
  return shades.get(c);
};
const tint = (c, f) => c.map(v => v * f);
const ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const chance = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const sorted = list => [...list].sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > .03);

export const EAVES = [[0, -1.02], [.2, -.74], [.26, -.56], [.58, -.26], [.72, -.2], [.72, 0]];
export const CROWN = [[0, -1.75], [.3, -1.4], [.36, -1], [.82, -.74], [.9, -.5], [1.4, -.14], [1.4, .18], [0, .22]];
export const COVE = [[0, -.82], [.12, -.66], [.14, -.52], [.28, -.42], [.3, -.3], [.6, -.08], [.6, .12], [0, .14]];
export const STRING = [[0, -.28], [.1, -.16], [.14, .06], [0, .14]];
export const BELT = [[0, -.3], [.15, -.12], [.15, .1], [0, .24]];

export const moulding = (k, ring, y, profile, colour) => { for (let i = 0; i < profile.length - 1; i += 2) k.sweep(ring, y, profile.slice(i, i + 3), colour); };

export class Elevation {
  constructor(k, a, b, y0, y1, { stone, trim, soot = 2.6, ground = true, seed = 1 }) {
    Object.assign(this, { k, a, b, y0, y1, soot, ground, seed, holes: [], length: span(a, b), stone: light(k, stone), trim: light(k, trim) });
    this.u = [(b[0] - a[0]) / this.length, (b[1] - a[1]) / this.length];
    this.n = [-this.u[1], 0, this.u[0]];
  }
  at(t, y, out = 0) { const p = along(this.a, this.b, t, out); return [p[0], y, p[1]]; }
  turned(s, up) { return [this.u[0] * s, up, this.u[1] * s]; }
  node(p, n, colour, finish) {
    const up = Math.abs(n[1]) > .7, size = finish === ROUGH ? BLOCK : 1;
    return this.k.batches.body.v([p[0], p[1] + PAVEMENT, p[2]], n, (up ? p[0] : (p[0] * n[2] - p[2] * n[0]) / (Math.hypot(n[0], n[2]) || 1)) * size, (up ? p[2] : p[1]) * size, colour, finish);
  }
  paint(points, n, colours, finish = NONE) {
    const id = points.map((p, i) => this.node(p, n, colours[i] ?? colours[0], finish));
    for (let i = 1; i < id.length - 1; i++) this.k.batches.body.tri(id[0], id[i], id[i + 1], n);
  }
  age(t, y) {
    let f = 1 - .4 * ease(this.y1 - this.soot, this.y1 - .8, y);
    if (this.ground) f *= 1 - .36 * (1 - ease(this.y0, this.y0 + 1.5, y));
    for (const h of this.holes) {
      const d = h.y - y;
      if (d > -.02 && d < 2.1 && Math.abs(t - h.t) < h.w / 2 + .06) f *= 1 - (.16 + .2 * chance(h.t, h.y + this.seed)) * (1 - d / 2.1);
    }
    return f;
  }
  open(t, y, w, h, { rise = 0, round = false, depth = .32 } = {}) {
    const seg = this.k.lod ? 6 : w > 2.6 ? 12 : 10, hole = { t, y, w, h, rise, round, depth, head: [] };
    if (round) hole.edge = Array.from({ length: seg * 2 }, (_, i) => { const s = i / seg * Math.PI; return [t + Math.cos(s) * w / 2, y + h / 2 + Math.sin(s) * w / 2]; });
    else {
      if (rise) {
        const r = (w * w / 4 + rise * rise) / (2 * rise), s = Math.asin(Math.min(1, w / 2 / r)), turn = rise > w / 2 - .01 ? Math.PI / 2 : s;
        hole.head = Array.from({ length: seg + 1 }, (_, i) => { const v = turn - 2 * turn * i / seg; return [t + Math.sin(v) * r, y + h - r + Math.cos(v) * r]; });
        hole.radius = r;
      } else hole.head = [[t + w / 2, y + h], [t - w / 2, y + h]];
      hole.edge = [[t - w / 2, y], [t + w / 2, y], ...hole.head];
    }
    this.holes.push(hole);
    return hole;
  }
  build() {
    const { holes, k, y0, y1, length: L } = this, near = !k.lod, body = k.batches.body;
    const heads = holes.filter(h => h.rise || h.round).map(h => [h.round ? h.y : h.y + h.h - h.rise, h.y + h.h]);
    const xs = sorted([0, L, ...holes.flatMap(h => [h.t - h.w / 2, h.t + h.w / 2])].filter(v => v >= 0 && v <= L));
    const ys = sorted([y0, y1, ...[y1 - this.soot, y1 - .8, ...this.ground ? [y0 + .5, y0 + 1.5] : [], ...holes.flatMap(h => near ? [h.y - 1] : [])].filter(v => v > y0 && v < y1 && !heads.some(([a, b]) => v > a - .05 && v < b + .05) && !holes.some(h => Math.abs(v - h.y) < .05 || Math.abs(v - h.y - h.h) < .05)), ...holes.flatMap(h => [h.y, h.y + h.h - h.rise, h.y + h.h])].filter(v => v >= y0 && v <= y1));
    const grid = xs.map(t => ys.map(y => this.node(this.at(t, y), this.n, tint(this.stone, this.age(t, y)), ROUGH)));
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const t = (xs[i] + xs[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2;
      if (holes.some(h => Math.abs(t - h.t) < h.w / 2 && y > h.y && y < h.y + h.h)) continue;
      body.tri(grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], this.n); body.tri(grid[i][j], grid[i + 1][j + 1], grid[i][j + 1], this.n);
    }
    for (const h of holes) { this.corners(h); this.reveal(h); }
    return this;
  }
  corners(h) {
    if (!h.rise && !h.round) return;
    const fan = (t, y, line) => { for (let i = 0; i < line.length - 1; i++) this.paint([[t, y], line[i], line[i + 1]].map(p => this.at(...p)), this.n, [[t, y], line[i], line[i + 1]].map(p => tint(this.stone, this.age(...p))), ROUGH); };
    if (h.round) { const m = h.edge.length / 4; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([s, v], q) => fan(h.t + s * h.w / 2, h.y + h.h / 2 + v * h.h / 2, Array.from({ length: m + 1 }, (_, i) => h.edge[(q * m + i) % h.edge.length]))); return; }
    const m = Math.floor((h.head.length - 1) / 2);
    fan(h.t + h.w / 2, h.y + h.h, h.head.slice(0, m + 1)); fan(h.t - h.w / 2, h.y + h.h, h.head.slice(m));
  }
  reveal(h) {
    const e = h.edge, cy = h.y + h.h / 2;
    for (let i = 0; i < e.length; i++) {
      const p = e[i], q = e[(i + 1) % e.length], l = span(p, q);
      if (l < .01) continue;
      let x = -(q[1] - p[1]) / l, y = (q[0] - p[0]) / l;
      if (x * (h.t - (p[0] + q[0]) / 2) + y * (cy - (p[1] + q[1]) / 2) < 0) { x = -x; y = -y; }
      const lit = y > .8 ? .92 : y < -.5 ? .5 : .7, c = [tint(this.trim, lit), tint(this.trim, lit * .5)];
      this.paint([this.at(...p), this.at(...q), this.at(...q, -h.depth), this.at(...p, -h.depth)], this.turned(x, y), [c[0], c[0], c[1], c[1]]);
    }
  }
  slab(t0, t1, y0, y1, out, { colour = this.trim, finish = NONE, f = 1, left = true, right = true } = {}) {
    const c0 = tint(colour, f * this.age((t0 + t1) / 2, y0)), c1 = tint(colour, f * this.age((t0 + t1) / 2, y1)), P = (t, y, o) => this.at(t, y, o);
    this.paint([P(t0, y0, out), P(t1, y0, out), P(t1, y1, out), P(t0, y1, out)], this.n, [c0, c0, c1, c1], finish);
    if (this.k.lod) return;
    this.paint([P(t0, y0, 0), P(t1, y0, 0), P(t1, y0, out), P(t0, y0, out)], [0, -1, 0], [tint(c0, .6)]);
    this.paint([P(t0, y1, 0), P(t1, y1, 0), P(t1, y1, out), P(t0, y1, out)], [0, 1, 0], [c1]);
    if (left) this.paint([P(t0, y0, 0), P(t0, y0, out), P(t0, y1, out), P(t0, y1, 0)], this.turned(-1, 0), [c0, c0, c1, c1]);
    if (right) this.paint([P(t1, y0, 0), P(t1, y0, out), P(t1, y1, out), P(t1, y1, 0)], this.turned(1, 0), [c0, c0, c1, c1]);
  }
  ring(line, grow, out, back = 0, colour = this.trim, closed = false, f = 1) {
    const m = line.length, c = tint(colour, f), side = (p, q, s) => { const l = span(p, q) || 1; this.paint([this.at(...p, back), this.at(...q, back), this.at(...q, out), this.at(...p, out)], this.turned((q[1] - p[1]) / l * s, -(q[0] - p[0]) / l * s), [tint(c, .72), tint(c, .72), c, c]); };
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const j = (i + 1) % m;
      this.paint([this.at(...line[i], out), this.at(...line[j], out), this.at(...grow[j], out), this.at(...grow[i], out)], this.n, [c]);
      if (this.k.lod) continue;
      side(line[i], line[j], -1); side(grow[i], grow[j], 1);
    }
  }
  swell(h, d) {
    if (h.round) { const s = 1 + d / (h.w / 2), y = h.y + h.h / 2; return h.edge.map(p => [h.t + (p[0] - h.t) * s, y + (p[1] - y) * s]); }
    const s = 1 + d / h.radius, y = h.y + h.h - h.radius;
    return h.head.map(p => [h.t + (p[0] - h.t) * s, y + (p[1] - y) * s]);
  }
  dress(h, { jamb = .24, sill = true, key = .8 } = {}) {
    const near = !this.k.lod;
    if (h.round) return this.ring(h.edge, this.swell(h, .42), .09, 0, this.trim, true);
    const l = h.t - h.w / 2, r = h.t + h.w / 2, spring = h.y + h.h - h.rise;
    for (const [a, b] of [[l - jamb, l], [r, r + jamb]]) this.slab(a, b, h.y, spring, .045, { f: .97 });
    if (h.rise) {
      this.ring(h.head, this.swell(h, jamb + .14), .08);
      if (key) this.slab(h.t - .24, h.t + .24, h.y + h.h - .04, h.y + h.h + key, .17, { f: 1.05 });
    } else this.slab(l - jamb - .1, r + jamb + .1, h.y + h.h, h.y + h.h + .44, .07, { f: 1.03 });
    if (sill) this.slab(l - jamb - .1, r + jamb + .1, h.y - .25, h.y, near ? .15 : .1, { f: 1.06 });
  }
  glaze(h, { glass = '#33424b', frame = '#1b1e20', refl = .5, bars = [0, 0], out = .0, bay = h.w, seed = 3 } = {}) {
    this.k.wall(along(this.a, this.b, h.t - h.w / 2, out - h.depth), along(this.a, this.b, h.t + h.w / 2, out - h.depth), h.y, h.y + h.h, { wall: frame, glass, refl, bay, floor: h.h, win: [.975, .985], recess: .03, bars, seed });
  }
  bar(p, q, w, out, colour, d = w, flat = this.k.lod > 0) {
    const l = span(p, q); if (l < .02) return;
    const x = -(q[1] - p[1]) / l, y = (q[0] - p[0]) / l, c = light(this.k, colour), P = (e, s, o) => this.at(e[0] + x * s * w / 2, e[1] + y * s * w / 2, o);
    this.paint([P(p, -1, out), P(q, -1, out), P(q, 1, out), P(p, 1, out)], this.n, [c]);
    if (flat) return;
    for (const s of [-1, 1]) this.paint([P(p, s, out - d), P(q, s, out - d), P(q, s, out), P(p, s, out)], this.turned(x * s, y * s), [tint(c, .7)]);
  }
  irons(h, across, up, out = -.12, colour = '#1a1d1f') {
    if (this.k.lod) return;
    const top = t => { if (!h.rise) return h.y + h.h; const d = t - h.t; return h.y + h.h - h.radius + Math.sqrt(Math.max(0, h.radius * h.radius - d * d)); };
    for (let i = 1; i < across; i++) { const t = h.t - h.w / 2 + h.w * i / across; this.bar([t, h.y], [t, top(t)], .045, out, colour); }
    for (let j = 1; j < up; j++) { const y = h.y + h.h * j / up; if (y < h.y + h.h - h.rise + .05) this.bar([h.t - h.w / 2, y], [h.t + h.w / 2, y], .055, out + .02, colour, .05, true); }
  }
  quoins(end, y0, y1, { proud = .075, course = .58 } = {}) {
    const n = Math.max(1, Math.round((y1 - y0) / course)), h = (y1 - y0) / n, L = this.length;
    for (let j = 0; j < n; j++) {
      const long = (j + (end ? 1 : 0)) % 2 ? 1.2 : .72, a = y0 + j * h + .025, b = y0 + (j + 1) * h - .025, f = .96 + .16 * chance(j, this.seed + end * 7);
      this.slab(end ? L - long : -proud, end ? L + proud : long, a, b, proud, { f, left: !!end, right: !end });
    }
  }
  patches(count, belt) {
    if (this.k.lod) return;
    for (let i = 0, made = 0; i < count * 6 && made < count; i++) {
      const w = .55 + .6 * chance(i, this.seed), h = .3 + .2 * chance(i + 9, this.seed), t = 1.6 + chance(i + 3, this.seed * 3) * (this.length - 3.2 - w), y = this.y0 + .7 + chance(i + 5, this.seed * 5) * (this.y1 - this.y0 - 3.6);
      if (y < belt + .5 && y + h > belt - .5) continue;
      if (this.holes.some(q => t < q.t + q.w / 2 + .7 && t + w > q.t - q.w / 2 - .7 && y < q.y + q.h + 1 && y + h > q.y - .6)) continue;
      made++; this.slab(t, t + w, y, y + h, .022, { colour: this.stone.map((v, i) => (v + this.trim[i]) / 2), f: 1.08 });
    }
  }
}
