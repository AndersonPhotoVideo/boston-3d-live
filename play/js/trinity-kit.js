const PI = Math.PI, EPS = 1e-5;
const X0 = 158.06, Z0 = 83.46, CO = .99499, SI = .1, Y0 = .15;

const grow = (a, n) => { const b = new a.constructor(Math.max(n, a.length * 2)); b.set(a); return b; };
export class Mesh {
  constructor(THREE, room = 24000) { this.T = THREE; this.count = 0; this.corners = 0; this.P = new Float32Array(room * 3); this.N = new Float32Array(room * 3); this.C = new Float32Array(room * 3); this.U = new Float32Array(room * 2); this.S = new Float32Array(room); this.I = new Uint32Array(room * 2); }
  v(x, y, z, nx, ny, nz, u, v, c, k) {
    const i = this.count++, j = i * 3;
    if (i >= this.S.length) for (const [q, w] of [['P', 3], ['N', 3], ['C', 3], ['U', 2], ['S', 1]]) this[q] = grow(this[q], (i + 1) * w);
    const { P, N, C, U } = this;
    P[j] = x; P[j + 1] = y; P[j + 2] = z; N[j] = nx; N[j + 1] = ny; N[j + 2] = nz; C[j] = c[0]; C[j + 1] = c[1]; C[j + 2] = c[2]; U[i * 2] = u; U[i * 2 + 1] = v; this.S[i] = k;
    return i;
  }
  tri(a, b, c, x, y, z) {
    const P = this.P, i = a * 3, j = b * 3, k = c * 3, ax = P[i], ay = P[i + 1], az = P[i + 2], ex = P[j] - ax, ey = P[j + 1] - ay, ez = P[j + 2] - az, fx = P[k] - ax, fy = P[k + 1] - ay, fz = P[k + 2] - az;
    if (this.corners + 3 > this.I.length) this.I = grow(this.I, this.corners + 3);
    const front = (ey * fz - ez * fy) * x + (ez * fx - ex * fz) * y + (ex * fy - ey * fx) * z >= 0, at = this.corners;
    this.I[at] = a; this.I[at + 1] = front ? b : c; this.I[at + 2] = front ? c : b; this.corners = at + 3;
  }
  geo() {
    const { T, count: n } = this, g = new T.BufferGeometry(), put = (name, a, w) => g.setAttribute(name, new T.BufferAttribute(a.slice(0, n * w), w));
    put('position', this.P, 3); put('normal', this.N, 3); put('uv', this.U, 2); put('color', this.C, 3); put('surf', this.S, 1);
    const I = this.I.subarray(0, this.corners);
    g.setIndex(new T.BufferAttribute(n > 65535 ? I.slice() : new Uint16Array(I), 1)); g.computeBoundingSphere();
    this.P = this.N = this.C = this.U = this.S = this.I = null;
    return g;
  }
}

export function trinityKit({ mobile }) {
  let g = null;
  const SEG = mobile ? 6 : 12;
  const vert = (p, n, u, v, c, k) => g.v(X0 + CO * p[0] + SI * p[2], Y0 + p[1], Z0 - SI * p[0] + CO * p[2], CO * n[0] + SI * n[2], n[1], CO * n[2] - SI * n[0], u, v, c, k);
  const unit = v => { const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

  function poly(P, n, c, k = 0, U = null) {
    const many = Array.isArray(n[0]), size = P.length;
    let x, y, z, tx = 1, tz = 0, bx = 0, by = 0, bz = 1;
    if (many) { x = y = z = 0; for (const q of n) { x += q[0]; y += q[1]; z += q[2]; } const l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l; } else { x = n[0]; y = n[1]; z = n[2]; }
    if (!U) { const h = Math.sqrt(x * x + z * z); if (h >= .02) { tx = -z / h; tz = x / h; bx = -x * y / h; by = h; bz = -z * y / h; } }
    let first = 0;
    for (let i = 0; i < size; i++) { const p = P[i], id = vert(p, many ? n[i] : n, U ? U[i][0] : p[0] * tx + p[2] * tz, U ? U[i][1] : p[0] * bx + p[1] * by + p[2] * bz, c, k); if (!i) first = id; }
    const wx = CO * x + SI * z, wz = CO * z - SI * x;
    for (let i = 1; i < size - 1; i++) g.tri(first, first + i, first + i + 1, wx, y, wz);
  }
  function normal(P) {
    let x = 0, y = 0, z = 0;
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; x += (p[1] - q[1]) * (p[2] + q[2]); y += (p[2] - q[2]) * (p[0] + q[0]); z += (p[0] - q[0]) * (p[1] + q[1]); });
    return unit([x, y, z]);
  }
  function plane(P, c, k = 0, out = [0, 1, 0]) {
    let n = normal(P);
    if (n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0) n = n.map(q => -q);
    poly(P, n, c, k);
  }

  function lathe(e, s, prof, seg, c, k = 0, { a0 = 0, a1 = 2 * PI, flat = false } = {}) {
    const step = (a1 - a0) / seg, cs = [], sn = [];
    for (let i = 0; i <= 2 * seg; i++) { cs.push(Math.cos(a0 + step * i / 2)); sn.push(Math.sin(a0 + step * i / 2)); }
    for (let j = 0; j < prof.length - 1; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], dr = r1 - r0, dy = y1 - y0, l = Math.sqrt(dr * dr + dy * dy);
      if (l < EPS) continue;
      const nr = dy / l, ny = -dr / l, col = Array.isArray(c[0]) ? c[j] : c, kind = Array.isArray(k) ? k[j] : k, R = Math.max(r0, r1), tall = Math.abs(nr) > .3, v0 = tall ? y0 : r0, v1 = tall ? y0 + l : r1;
      const put = (i, r, y, n, v) => { const x = e + cs[i] * r, z = s + sn[i] * r, nx = cs[n] * nr, nz = sn[n] * nr; return g.v(X0 + CO * x + SI * z, Y0 + y, Z0 - SI * x + CO * z, CO * nx + SI * nz, ny, CO * nz - SI * nx, (a0 + step * i / 2) * R, v, col, kind); };
      for (let i = 0; i < seg; i++) {
        const a = i * 2, m = a + 1, b = a + 2, na = flat ? m : a, nb = flat ? m : b, mx = cs[m] * nr, mz = sn[m] * nr, wx = CO * mx + SI * mz, wz = CO * mz - SI * mx;
        let p, q;
        if (r0 > EPS) { p = put(a, r0, y0, na, v0); q = put(b, r0, y0, nb, v0); } else p = put(m, r0, y0, m, v0);
        if (r1 > EPS) { const t = put(b, r1, y1, nb, v1), u = put(a, r1, y1, na, v1); if (q !== undefined) g.tri(p, q, t, wx, ny, wz); g.tri(p, t, u, wx, ny, wz); }
        else if (q !== undefined) g.tri(p, q, put(m, r1, y1, m, v1), wx, ny, wz);
      }
    }
  }

  function solid(o, ax, half, c, k = 0, skip = '') {
    const [A, B, D] = ax, [a, b, d] = half, at = (i, j, l) => [0, 1, 2].map(q => o[q] + A[q] * a * i + B[q] * b * j + D[q] * d * l);
    const f = (tag, n, P) => { if (!skip.includes(tag)) poly(P, n, c, k); };
    f('r', A, [at(1, -1, -1), at(1, 1, -1), at(1, 1, 1), at(1, -1, 1)]); f('l', A.map(q => -q), [at(-1, -1, -1), at(-1, 1, -1), at(-1, 1, 1), at(-1, -1, 1)]);
    f('t', B, [at(-1, 1, -1), at(1, 1, -1), at(1, 1, 1), at(-1, 1, 1)]); f('b', B.map(q => -q), [at(-1, -1, -1), at(1, -1, -1), at(1, -1, 1), at(-1, -1, 1)]);
    f('f', D, [at(-1, -1, 1), at(1, -1, 1), at(1, 1, 1), at(-1, 1, 1)]); f('k', D.map(q => -q), [at(-1, -1, -1), at(1, -1, -1), at(1, 1, -1), at(-1, 1, -1)]);
  }
  const cube = (e0, e1, y0, y1, s0, s1, c, k = 0, skip = '') => solid([(e0 + e1) / 2, (y0 + y1) / 2, (s0 + s1) / 2], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [(e1 - e0) / 2, (y1 - y0) / 2, (s1 - s0) / 2], c, k, skip);
  function bar(p, q, w, h, c, k = 0, skip = '') {
    const d = p.map((v, i) => q[i] - v), l = Math.hypot(...d), D = d.map(v => v / l), flat = Math.hypot(D[0], D[2]);
    const A = flat < .05 ? [1, 0, 0] : [-D[2] / flat, 0, D[0] / flat], B = unit([A[1] * D[2] - A[2] * D[1], A[2] * D[0] - A[0] * D[2], A[0] * D[1] - A[1] * D[0]]), U = B[1] < 0 ? B.map(v => -v) : B;
    solid(p.map((v, i) => (v + q[i]) / 2), [A, U, D], [w / 2, h / 2, l / 2], c, k, skip);
  }
  function loft(o, ax, rings, seg, c, k = 0, folds = 0) {
    const [A, B, D] = ax, at = (x, y, z) => [0, 1, 2].map(q => o[q] + A[q] * x + B[q] * y + D[q] * z);
    const N = rings.map(([y, a, b, x = 0, z = 0], i) => {
      const p = rings[Math.max(0, i - 1)], q = rings[Math.min(rings.length - 1, i + 1)], rise = q[0] - p[0] || 1, lean = ((p[1] + p[2]) - (q[1] + q[2])) / 2 / rise;
      return Array.from({ length: seg + 1 }, (_, j) => {
        const t = j / seg * 2 * PI, f = 1 + (j & 1 ? -folds : folds) * Math.max(0, 1 - i / 3), cx = Math.cos(t), sz = Math.sin(t), l = Math.hypot(cx * b, sz * a) || 1, n = unit([cx * b / l, lean, sz * a / l]);
        return { p: at(x + cx * a * f, y, z + sz * b * f), n: [0, 1, 2].map(q => A[q] * n[0] + B[q] * n[1] + D[q] * n[2]), u: [t * Math.max(a, b), y] };
      });
    });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) {
      const Q = [N[i][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j]].filter((v, q) => q < 2 ? rings[i][1] > EPS || q === 0 : rings[i + 1][1] > EPS || q === 2);
      poly(Q.map(v => v.p), Q.map(v => v.n), c, k, Q.map(v => v.u));
    }
  }
  function sheet(rows, c, k = 0, scale = 1) {
    const n = rows[0].length, mids = rows.map(r => r.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + p[2] / n], [0, 0, 0]));
    const N = rows.map((r, i) => r.map((p, j) => {
      const a = rows[Math.max(0, i - 1)][j], b = rows[Math.min(rows.length - 1, i + 1)][j], q = r[(j + n - 1) % n], t = r[(j + 1) % n], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [t[0] - q[0], t[1] - q[1], t[2] - q[2]], m = unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
      return m[0] * (p[0] - mids[i][0]) + m[2] * (p[2] - mids[i][2]) < 0 ? m.map(w => -w) : m;
    }));
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) {
      const l = (j + 1) % n, P = [rows[i][j], rows[i][l], rows[i + 1][l], rows[i + 1][j]], M = [N[i][j], N[i][l], N[i + 1][l], N[i + 1][j]];
      poly(P, M, c, k, [[j * .05 * scale, P[0][1]], [(j + 1) * .05 * scale, P[1][1]], [(j + 1) * .05 * scale, P[2][1]], [j * .05 * scale, P[3][1]]]);
    }
  }
  function hoop(o, A, r, t, c, seg = mobile ? 8 : 14) {
    const D = unit([A[2], 0, -A[0]]);
    for (let i = 0; i < seg; i++) {
      const p = a => [o[0] + A[0] * Math.cos(a) * r, o[1] + Math.sin(a) * r, o[2] + A[2] * Math.cos(a) * r], a = i / seg * 2 * PI, b = (i + 1) / seg * 2 * PI, R = (P, a, q) => { const n = [A[0] * Math.cos(a), Math.sin(a), A[2] * Math.cos(a)]; return P.map((v, j) => v + (q[0] * n[j] + q[1] * D[j]) * t); };
      for (let j = 0; j < 4; j++) {
        const q0 = [[1, 1], [-1, 1], [-1, -1], [1, -1]][j], q1 = [[1, 1], [-1, 1], [-1, -1], [1, -1]][(j + 1) % 4], m = (a + b) / 2, out = [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2], n = [0, 1, 2].map(x => out[0] * [A[0] * Math.cos(m), Math.sin(m), A[2] * Math.cos(m)][x] + out[1] * D[x]);
        poly([R(p(a), a, q0), R(p(a), a, q1), R(p(b), b, q1), R(p(b), b, q0)], n, c);
      }
    }
  }

  const rect = (u, w, lo, hi) => ({ a: u - w / 2, b: u + w / 2, lo, hi: () => hi, top: hi, pts: [u - w / 2, u + w / 2], u, w });
  const arch = (u, w, lo, crown, seg = SEG) => {
    const r = w / 2, sp = crown - r;
    return { a: u - r, b: u + r, lo, top: crown, sp, u, w, hi: x => sp + Math.sqrt(Math.max(0, r * r - (x - u) * (x - u))), pts: Array.from({ length: seg + 1 }, (_, i) => u - r * Math.cos(i / seg * PI)) };
  };
  const arcade = (us, w, lo, crown, seg = SEG) => {
    const all = us.map(u => arch(u, w, lo, crown, seg)), sp = all[0].sp;
    return { a: all[0].a, b: all.at(-1).b, lo, top: crown, sp, u: (us[0] + us.at(-1)) / 2, w: us.at(-1) - us[0] + w, all, hi: x => { const o = all.find(o => x >= o.a - EPS && x <= o.b + EPS); return o ? o.hi(x) : sp; }, pts: [...new Set(all.flatMap(o => o.pts))] };
  };

  function ops(f) {
    const { pt, nr, cuts, along = u => u } = f;
    const spans = (a, b, more = []) => {
      const all = [a, b, ...cuts(a, b), ...more.filter(u => u > a + EPS && u < b - EPS)].sort((p, q) => p - q), out = [];
      for (let i = 0; i < all.length - 1; i++) if (all[i + 1] - all[i] > 4 * EPS) out.push([all[i], all[i + 1]]);
      return out;
    };
    const front = (a, b, y, d, c, k, sg = 1) => {
      const m = (a + b) / 2, Q = [[a, y[0]], [b, y[1]], [b, y[2]], [a, y[3]]].filter(([u, v], i, A) => { const p = A[(i + 3) % 4]; return Math.abs(p[0] - u) + Math.abs(p[1] - v) > EPS; });
      if (Q.length > 2) poly(Q.map(([u, v]) => pt(u, v, d, m)), Q.map(([u]) => nr(u, 0, 0, sg, m)), c, k, Q);
    };
    const tile = (a, b, y0, y1, d, c, k = 0) => { for (const [p, q] of spans(a, b)) front(p, q, [y0, y0, y1, y1], d, c, k); };
    function wall(a, b, bot, top, holes, c, k = 0, d = 0, { sg = 1, pts = [] } = {}) {
      const B = typeof bot === 'function' ? bot : () => bot, T = typeof top === 'function' ? top : () => top, bends = [];
      for (const h of holes) for (const y of [bot, top]) if (typeof y === 'number') for (const o of h.all || [h]) if (o.sp !== undefined && Math.abs(y - o.sp) < o.w / 2) { const x = Math.sqrt(o.w * o.w / 4 - (y - o.sp) ** 2); bends.push(o.u - x, o.u + x); }
      for (const [p, q] of spans(a, b, [...holes.flatMap(h => h.pts), ...bends, ...pts])) {
        const m = (p + q) / 2, e = (q - p) * 1e-4, L = p + e, R = q - e, t0 = T(L), t1 = T(R);
        let y0 = B(L), y1 = B(R);
        for (const h of holes.filter(h => m > h.a && m < h.b).sort((x, y) => low(x, m) - low(y, m))) {
          const l0 = Math.min(t0, low(h, L)), l1 = Math.min(t1, low(h, R));
          if (l0 - y0 > EPS || l1 - y1 > EPS) front(p, q, [y0, y1, Math.max(y1, l1), Math.max(y0, l0)], d, c, k, sg);
          y0 = Math.max(y0, h.hi(L)); y1 = Math.max(y1, h.hi(R));
        }
        if (t0 - y0 > EPS || t1 - y1 > EPS) front(p, q, [y0, y1, Math.max(y1, t1), Math.max(y0, t0)], d, c, k, sg);
      }
    }
    function run(a, b, prof, c, k = 0, { ends = '', base = null } = {}) {
      for (const [p, q] of spans(a, b)) {
        const m = (p + q) / 2; let v = prof[0][1];
        for (let j = 0; j < prof.length - 1; j++) {
          const [d0, y0] = prof[j], [d1, y1] = prof[j + 1], l = Math.hypot(d1 - d0, y1 - y0);
          if (l < EPS) continue;
          const ny = (d0 - d1) / l, nd = (y1 - y0) / l, col = Array.isArray(c[0]) ? c[j] : c, kind = Array.isArray(k) ? k[j] : k;
          poly([pt(p, y0, d0, m), pt(q, y0, d0, m), pt(q, y1, d1, m), pt(p, y1, d1, m)], [nr(p, 0, ny, nd, m), nr(q, 0, ny, nd, m), nr(q, 0, ny, nd, m), nr(p, 0, ny, nd, m)], col, kind, [[along(p, d0, m), v], [along(q, d0, m), v], [along(q, d1, m), v + l], [along(p, d1, m), v + l]]);
          v += l;
        }
      }
      for (const [tag, u, s] of [['a', a, -1], ['b', b, 1]]) if (ends.includes(tag)) {
        const m = u - s * 1e-3, z = base ?? prof[0][0], n = nr(u, s, 0, 0, m);
        for (let j = 0; j < prof.length - 1; j++) {
          const [d0, y0] = prof[j], [d1, y1] = prof[j + 1];
          if (y1 - y0 < EPS) continue;
          const Q = [[z, y0], [d0, y0], [d1, y1], [z, y1]].filter(([d], i, A) => i === 0 || i === 3 || Math.abs(d - z) > EPS);
          if (Q.length > 2) poly(Q.map(([d, y]) => pt(u, y, d, m)), n, Array.isArray(c[0]) ? c[j] : c, Array.isArray(k) ? k[j] : k, Q);
        }
      }
    }
    function box(a, b, y0, y1, d0, d1, c, k = 0, skip = '') {
      const prof = [];
      if (!skip.includes('b')) prof.push([[d0, y0], [d1, y0]]);
      if (!skip.includes('f')) prof.push([[d1, y0], [d1, y1]]);
      if (!skip.includes('t')) prof.push([[d1, y1], [d0, y1]]);
      for (const p of prof) run(a, b, p, c, k);
      if (!skip.includes('e')) for (const [u, s] of [[a, -1], [b, 1]]) { const m = u - s * 1e-3; poly([pt(u, y0, d0, m), pt(u, y0, d1, m), pt(u, y1, d1, m), pt(u, y1, d0, m)], nr(u, s, 0, 0, m), c, k, [[d0, y0], [d1, y0], [d1, y1], [d0, y1]]); }
      if (skip.includes('K')) for (const [p, q] of spans(a, b)) front(p, q, [y0, y0, y1, y1], d0, c, k, -1);
    }
    function pane(o, d, c, k = 0) { for (const [p, q] of spans(o.a, o.b, o.pts)) { const e = o.jump ? (q - p) * 1e-4 : 0; front(p, q, [o.lo, o.lo, o.hi(q - e), o.hi(p + e)], d, c, k); } }
    function reveal(o, d0, d1, c, k = 0, { sill = true, sides = true, head = true } = {}) {
      const L = spans(o.a, o.b, o.pts), side = (u, s) => { const y1 = o.hi(u + s * EPS), m = u + s * 1e-3; if (y1 - o.lo > EPS) poly([pt(u, o.lo, d0, m), pt(u, y1, d0, m), pt(u, y1, d1, m), pt(u, o.lo, d1, m)], nr(u, s, 0, 0, m), c, k, [[d0, o.lo], [d0, y1], [d1, y1], [d1, o.lo]]); };
      if (sides) { side(o.a, 1); side(o.b, -1); }
      let v = 0;
      for (const [p, q] of L) {
        const m = (p + q) / 2, y0 = o.hi(p), y1 = o.hi(q), l = Math.hypot(q - p, y1 - y0);
        if (head) poly([pt(p, y0, d0, m), pt(q, y1, d0, m), pt(q, y1, d1, m), pt(p, y0, d1, m)], nr(m, (y1 - y0) / l, -(q - p) / l, 0, m), c, k, [[v, d0], [v + l, d0], [v + l, d1], [v, d1]]);
        v += l;
        if (sill) poly([pt(p, o.lo, d0, m), pt(q, o.lo, d0, m), pt(q, o.lo, d1, m), pt(p, o.lo, d1, m)], [0, 1, 0], c, k, [[p, d0], [q, d0], [q, d1], [p, d1]]);
      }
    }
    function hood(u, y, r0, r1, d0, d1, n, c, c2 = c, k = 0, { from = 0, to = PI, inner = true } = {}) {
      const at = (a, r, d, m) => pt(u - Math.cos(a) * r, y + Math.sin(a) * r, d, m), far = typeof r1 === 'function' ? r1 : () => r1;
      for (let i = 0; i < n; i++) {
        const a = from + (to - from) * i / n, b = from + (to - from) * (i + 1) / n, t = (a + b) / 2, col = i % 2 ? c2 : c, ra = far(a), rb = far(b), R = (ra + rb) / 2, m = u - Math.cos(t) * R;
        const uv = [[a, r0], [a, ra], [b, rb], [b, r0]].map(([q, r]) => [q * R, r]);
        poly([at(a, r0, d1, m), at(a, ra, d1, m), at(b, rb, d1, m), at(b, r0, d1, m)], nr(m, 0, 0, 1, m), col, k, uv);
        poly([at(a, ra, d0, m), at(a, ra, d1, m), at(b, rb, d1, m), at(b, rb, d0, m)], nr(m, -Math.cos(t), Math.sin(t), 0, m), col, k, [[a * R, d0], [a * R, d1], [b * R, d1], [b * R, d0]]);
        if (to - from < 6 && (i === 0 || i === n - 1)) { const e = i ? b : a, z = i ? rb : ra, w = i ? 1 : -1; poly([at(e, r0, d0, m), at(e, r0, d1, m), at(e, z, d1, m), at(e, z, d0, m)], nr(m, w * Math.sin(e), w * Math.cos(e), 0, m), col, k, [[r0, d0], [r0, d1], [z, d1], [z, d0]]); }
        if (inner && r0 > EPS) poly([at(a, r0, d0, m), at(a, r0, d1, m), at(b, r0, d1, m), at(b, r0, d0, m)], nr(m, Math.cos(t), -Math.sin(t), 0, m), col, k, [[a * r0, d0], [a * r0, d1], [b * r0, d1], [b * r0, d0]]);
      }
    }
    function disc(u, y, r, d, c, k = 0, n = mobile ? 12 : 20) {
      const P = Array.from({ length: n }, (_, i) => [u + Math.cos(i / n * 2 * PI) * r, y + Math.sin(i / n * 2 * PI) * r]);
      poly(P.map(([a, b]) => pt(a, b, d, u)), nr(u, 0, 0, 1, u), c, k, P);
    }
    function checks(a, b, y0, y1, rows, cell, d, c1, c2, k1 = 0, k2 = k1, skip = null) {
      for (const [p, q] of spans(a, b)) {
        const n = Math.max(1, Math.round((q - p) / cell)), w = (q - p) / n, h = (y1 - y0) / rows, odd = Math.round(p / cell) & 1;
        for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
          if (skip?.(p + (i + .5) * w, y0 + (r + .5) * h)) continue;
          const dark = (i + r + odd) & 1;
          front(p + i * w, p + (i + 1) * w, [y0 + r * h, y0 + r * h, y0 + (r + 1) * h, y0 + (r + 1) * h], d, dark ? c1 : c2, dark ? k1 : k2);
        }
      }
    }
    function shape(Q, d0, d1, c, k = 0, back = false) {
      const m = Q.reduce((s, q) => s + q[0], 0) / Q.length, my = Q.reduce((s, q) => s + q[1], 0) / Q.length;
      poly(Q.map(([u, y]) => pt(u, y, d1, m)), nr(m, 0, 0, 1, m), c, k, Q);
      if (back) poly(Q.map(([u, y]) => pt(u, y, d0, m)), nr(m, 0, 0, -1, m), c, k, Q);
      Q.forEach((p, i) => {
        const q = Q[(i + 1) % Q.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < EPS) return;
        let nu = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l;
        if (nu * ((p[0] + q[0]) / 2 - m) + ny * ((p[1] + q[1]) / 2 - my) < 0) { nu = -nu; ny = -ny; }
        poly([pt(p[0], p[1], d0, m), pt(q[0], q[1], d0, m), pt(q[0], q[1], d1, m), pt(p[0], p[1], d1, m)], nr(m, nu, ny, 0, m), c, k, [[0, d0], [l, d0], [l, d1], [0, d1]]);
      });
    }
    return Object.assign(f, { spans, front, tile, wall, run, box, pane, reveal, hood, disc, checks, shape });
  }

  function flat(o, ax, n) {
    return ops({ flat: true, cuts: () => [], pt: (u, y, d) => [o[0] + ax[0] * u + n[0] * d, y, o[1] + ax[1] * u + n[1] * d], nr: (u, nu, ny, nd) => [ax[0] * nu + n[0] * nd, ny, ax[1] * nu + n[1] * nd] });
  }
  function path(points, { smooth = null, closed = false, flip = false } = {}) {
    const P = closed ? [...points, points[0]] : points, S = [];
    let u = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      S.push({ a, b, l, t, n: flip ? [t[1], -t[0]] : [-t[1], t[0]], u0: u, u1: u + l }); u += l;
    }
    const N = S.length, seg = m => { let i = S.findIndex(s => m <= s.u1); if (i < 0) i = N - 1; return i; };
    const nb = (i, s) => { const j = i + s; return j >= 0 && j < N ? S[j] : closed ? S[(j + N) % N] : null; };
    const where = (x, i) => Math.abs(x - S[i].u0) < 1e-4 ? -1 : Math.abs(x - S[i].u1) < 1e-4 ? 1 : 0;
    const soft = (i, w) => { if (!smooth || !w) return false; const v = w < 0 ? i : (i + 1) % P.length; return smooth === true || smooth(closed ? v % (P.length - 1) : v); };
    const pt = (x, y, d, m = x) => {
      const i = seg(m), s = S[i], w = where(x, i), o = w && nb(i, w), q = (x - s.u0) / s.l;
      let n = s.n;
      if (o) { const k = 1 + s.n[0] * o.n[0] + s.n[1] * o.n[1]; n = k > .05 ? [(s.n[0] + o.n[0]) / k, (s.n[1] + o.n[1]) / k] : s.n; }
      return [s.a[0] + (s.b[0] - s.a[0]) * q + n[0] * d, y, s.a[1] + (s.b[1] - s.a[1]) * q + n[1] * d];
    };
    const along = (x, d, m = x) => { const i = seg(m), s = S[i], w = where(x, i); if (!w || !nb(i, w) || soft(i, w)) return x; const p = pt(x, 0, d, m); return s.u0 + (p[0] - s.a[0]) * s.t[0] + (p[2] - s.a[1]) * s.t[1]; };
    const nr = (x, nu, ny, nd, m = x) => {
      const i = seg(m), s = S[i], w = where(x, i), o = w && soft(i, w) ? nb(i, w) : null;
      let n = s.n, t = s.t;
      if (o) { n = [s.n[0] + o.n[0], s.n[1] + o.n[1]]; const l = Math.hypot(...n); n = n.map(v => v / l); }
      return [t[0] * nu + n[0] * nd, ny, t[1] * nu + n[1] * nd];
    };
    return ops({ length: u, S, pt, nr, along, cuts: (a, b) => S.map(s => s.u1).filter(v => v > a + EPS && v < b - EPS), at(e, z) { let best = 1e9, r = 0; for (const s of S) { const q = Math.max(0, Math.min(s.l, (e - s.a[0]) * s.t[0] + (z - s.a[1]) * s.t[1])), d = Math.hypot(s.a[0] + s.t[0] * q - e, s.a[1] + s.t[1] * q - z); if (d < best) { best = d; r = s.u0 + q; } } return r; } });
  }
  const arc = (e, s, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [e + Math.cos(a) * r, s + Math.sin(a) * r]; });

  return { use(b) { g = b; }, poly, plane, lathe, solid, cube, bar, loft, sheet, hoop, rect, arch, arcade, flat, path, arc, unit, SEG };
}

const low = (h, u) => typeof h.lo === 'function' ? h.lo(u) : h.lo;
const frac = v => v - Math.floor(v);
function hash(x, y) {
  let a = frac(x * .1031), b = frac(y * .11369);
  const d = a * (b + 33.33) + b * (a + 33.33);
  a += d; b += d;
  return frac((a + b) * a);
}
export function panes() {
  let blue = 0, best = 1e9;
  for (let i = 70; i < 125; i++) {
    const b = (i / 255 - .2) / .3, w = hash(b * 53.1, 7.7);
    if (w > .12 && w < .4 && Math.abs(b - .6) < best) { best = Math.abs(b - .6); blue = i / 255; }
  }
  const lit = [], dim = [];
  for (let r = 4; r < 60; r++) for (let q = 4; q < 60; q++) {
    const id = hash(r + .33, q + .33), two = frac(id * 91.7 + .13);
    if (id < .66 || id > .97) continue;
    if (two > .84 && two < .97) lit.push([r / 128, q / 128, blue]);
    if (two > .04 && two < .2) dim.push([r / 128, q / 128, blue]);
  }
  return { lit, dim };
}
