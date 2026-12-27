import { SURF } from './kit.js';
import { front } from './theatres-parts.js';

const IRON = '#2a2b2c', ZINC = '#6f7476', CLAY = '#a5583a', LEAF = ['#4c6b34', '#5d7d3c', '#3a5629'];
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
const wob = (u, s) => Math.sin(u * 2.31 + s * 5.1) * .5 + Math.sin(u * 5.83 + s * 2.7) * .3 + Math.sin(u * 12.7 + s) * .2;

export function canvasAwning(S, beam, i0, i1, y0, y1, d, { col, stripe = null, v = .26, s0 = 0, s1 = S.F[i1].L, bow = 0, scallop = 0, every = .3, sag = .05, open = !!stripe } = {}) {
  const k = S.k, G = k.batches.body, A = S.F[i0], B = S.F[i1], pts = [A.at(s0), ...S.line.slice(i0 + 1, i1 + 1), B.at(s1)], W = pts.slice(1).map((b, i) => front(pts[i], b)), m = W.length;
  const edge = (i, o) => { const a = W[Math.max(0, i - 1)].n, b = W[Math.min(m - 1, i)].n, t = o / (1 + a[0] * b[0] + a[1] * b[1]); return [pts[i][0] + (a[0] + b[0]) * t, pts[i][1] + (a[1] + b[1]) * t]; };
  const tone = c => { const q = new k.T.Color(c), l = q.r * .3 + q.g * .59 + q.b * .11; return [q.r, q.g, q.b].map(v => v * .86 + l * .1 + .012); }, face = tone(col), band = stripe && tone(stripe), seed = Math.abs(pts[0][0] * .37 + pts[0][1] * .61) % 9;
  const unit = n => { const l = Math.hypot(...n) || 1; return n.map(q => q / l); };
  const grid = (P, N, C, nu, nv, flip) => {
    const id = [];
    for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { const p = P[b][a], n = N[b][a]; id.push(G.v([p[0], p[1] + .15, p[2]], flip ? n.map(q => -q) : n, p[3], p[4], C[b][a], SURF.CANVAS)); }
    for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const o = b * (nu + 1) + a, n = flip ? N[b][a].map(q => -q) : N[b][a]; G.tri(id[o], id[o + 1], id[o + nu + 2], n); G.tri(id[o], id[o + nu + 2], id[o + nu + 1], n); }
  };
  W.forEach((f, i) => {
    const cols = Math.max(2, Math.round(f.L / (S.near ? every : every * 2))), ribs = Math.max(1, Math.round(f.L / 1.25)), rows = S.near ? 4 : 1;
    const at = (u, t) => {
      const o = bow ? d * Math.sin(t * Math.PI / 2) : d * t, y = bow ? y0 + v + (y1 - y0 - v) * Math.cos(t * Math.PI / 2) : y1 + (y0 + v - y1) * t, p = mix(edge(i, o), edge(i + 1, o), u);
      const r = u * ribs % 1, dip = S.near ? sag * Math.sin(Math.PI * r) * Math.sin(Math.PI * Math.min(1, t * .92)) * (1 + .35 * wob(u * 3, seed)) : 0;
      return [p[0], y - dip, p[1], u * f.L, t * Math.hypot(d, y1 - y0 - v)];
    };
    const normal = (u, t) => {
      const e = .01, a = at(Math.max(0, u - e), t), b = at(Math.min(1, u + e), t), c = at(u, Math.max(0, t - e)), g = at(u, Math.min(1, t + e)), x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [g[0] - c[0], g[1] - c[1], g[2] - c[2]];
      const n = unit([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]); return n[1] < 0 ? n.map(q => -q) : n;
    };
    for (let q = 0; q < cols; q++) {
      const c = band && q % 2 ? band : face, P = [], N = [], C = [], U = [];
      for (let b = 0; b <= rows; b++) {
        const t = b / rows, us = [q / cols, (q + 1) / cols]; P.push(us.map(u => at(u, t))); N.push(us.map(u => normal(u, t)));
        const shade = us.map(u => (1 - .2 * Math.max(0, t - .7) / .3 - .16 * (1 - t) ** 4) * (1 + .09 * wob(u * f.L, seed)));
        C.push(shade.map(s => c.map(h => Math.min(1, h * s)))); U.push(shade.map(s => [c[0] * s * .5, c[1] * s * .46, c[2] * s * .4]));
      }
      grid(P, N, C, 1, rows, false); grid(P.map(r => r.map(p => [p[0], p[1] - .008, p[2], p[3], p[4]])), N, U, 1, rows, true);
      const a = q / cols, z = (q + 1) / cols, n = [f.n[0], 0, f.n[1]], hem = c.map(h => h * .78), top = y0 + v, low = y0 + (scallop || 0);
      const drop = (u, y) => { const p = mix(edge(i, d), edge(i + 1, d), u), g = S.near ? -.016 * (1 + Math.sin(u * f.L * 7.3 + seed)) * (top - y) / v : 0; return [p[0] + f.n[0] * g, y, p[1] + f.n[1] * g, u * f.L, y]; };
      const tail = scallop && S.near ? [drop(a, low), drop(a + (z - a) * .2, y0 + scallop * .3), drop((a + z) / 2, y0), drop(z - (z - a) * .2, y0 + scallop * .3), drop(z, low)] : [drop(a, low), drop(z, low)], ring = [drop(a, top), ...tail, drop(z, top)];
      for (const e of [1, -1]) {
        const id = ring.map((p, j) => G.v([p[0], p[1] + .15, p[2]], n.map(h => h * e), p[3], p[4], (j && j < ring.length - 1 ? hem : c).map(h => e > 0 ? h : h * .5), SURF.CANVAS));
        for (let j = 1; j < id.length - 1; j++) G.tri(id[0], id[j], id[j + 1], n.map(h => h * e));
      }
    }
    if (!S.near) return;
    const hem = u => { const p = mix(edge(i, d - .03), edge(i + 1, d - .03), u); return [p[0], y0 + v - .03, p[1]]; }, wall = (u, y) => { const p = mix(edge(i, 0), edge(i + 1, 0), u); return [p[0], y, p[1]]; };
    beam(k, hem(0), hem(1), .035, IRON, { metal: true });
    for (let q = 0; q <= ribs; q++) {
      const u = Math.min(.996, Math.max(.004, q / ribs)); beam(k, wall(u, y1 - .035), hem(u), .026, IRON, { metal: true });
      if (q % 2 === 0 || q === ribs) beam(k, wall(u, y0 + v - .03), hem(u), .03, IRON, { metal: true });
    }
  });
  if (!open) for (const [i, f, dir] of [[0, W[0], -1], [m, W[m - 1], 1]]) {
    const r = bow ? 4 : 1, P = Array.from({ length: r + 1 }, (_, j) => { const t = j / r, e = edge(i, bow ? d * Math.sin(t * Math.PI / 2) : d * t); return [e[0], bow ? y0 + v + (y1 - y0 - v) * Math.cos(t * Math.PI / 2) : y1 + (y0 + v - y1) * t, e[1]]; }), e = edge(i, d), w = edge(i, 0);
    P.push([e[0], y0 + .03, e[1]], [w[0], y0 + v * .8, w[1]]); const n = [f.u[0] * dir, 0, f.u[1] * dir];
    k.poly(P, face.map(h => h * .94), SURF.CANVAS, n); k.poly(P.slice().reverse(), face.map(h => h * .42), SURF.CANVAS, n.map(q => -q));
  }
  return W.map((f, i) => front(edge(i, d), edge(i + 1, d)));
}

export function fascia(S, f, s0, s1, y0, y1, col, trim, { d = .09, gild = null } = {}) {
  S.box(s0, s1, 0, d, y0, y1, col, { f }); if (!S.mid) return d;
  const w = .055, e = d + .035;
  for (const [a, b, c, g] of [[s0, s1, y0, y0 + w], [s0, s1, y1 - w, y1], [s0, s0 + w, y0 + w, y1 - w], [s1 - w, s1, y0 + w, y1 - w]]) S.box(a, b, d, e, c, g, trim, { f });
  if (S.near && gild) { const o = w + .035, t = .014; for (const [a, b, c, g] of [[s0 + o, s1 - o, y0 + o, y0 + o + t], [s0 + o, s1 - o, y1 - o - t, y1 - o], [s0 + o, s0 + o + t, y0 + o + t, y1 - o - t], [s1 - o - t, s1 - o, y0 + o + t, y1 - o - t]]) S.box(a, b, d, d + .008, c, g, gild, { f }); }
  return d + .004;
}
export function bracket(S, f, s, y0, y1, col, { w = .2, d = .24 } = {}) {
  if (!S.mid) return;
  const h = y1 - y0, step = S.near ? [[0, .16, .3], [.16, .3, .5], [.3, .5, .42], [.5, .72, .62], [.72, .9, .88], [.9, 1, 1.12]] : [[0, .5, .4], [.5, 1, 1]];
  for (const [a, b, g] of step) S.box(s - w / 2 * (g > 1 ? 1.16 : 1), s + w / 2 * (g > 1 ? 1.16 : 1), 0, d * g, y0 + h * a, y0 + h * b, col, { f });
}
export function drain(S, f, s, y1 = 4.1, col = '#5a4a3c') {
  if (!S.mid) return;
  const k = S.k, c = f.at(s, .09), e = f.at(s, .2); k.cyl(...c, .048, .048, .16, y1, col, { seg: S.near ? 9 : 5, cap: false, finish: SURF.WORN });
  if (!S.near) return;
  for (const y of [.55, 1.75, 2.95]) { k.cyl(...c, .062, .062, y, y + .06, col, { seg: 9, finish: SURF.WORN }); S.box(s - .085, s + .085, 0, .04, y, y + .05, col, { f }); }
  k.cyl(...c, .1, .055, y1 - .22, y1, col, { seg: 9, finish: SURF.WORN }); k.cyl(...e, .05, .05, .02, .1, col, { seg: 9, finish: SURF.WORN }); S.box(s - .05, s + .05, .06, .24, .06, .2, col, { f });
}
export function meters(S, f, s, n = 2, y = .75) {
  if (!S.near) return;
  const k = S.k; for (let j = 0; j < n; j++) {
    const x = s + j * .34, c = f.at(x, .13); S.box(x - .11, x + .11, .05, .2, y, y + .26, ZINC, { f }); k.cyl(...c, .09, .09, y + .26, y + .32, ZINC, { seg: 10, finish: SURF.WORN });
    S.box(x - .07, x + .07, .2, .21, y + .1, y + .2, '#d9d6c8', { f }); for (const m of [-.075, .075]) { const p = f.at(x + m, .12); k.cyl(...p, .018, .018, y + .3, y + .5, ZINC, { seg: 6, cap: false }); } const g = f.at(x, .12); k.cyl(...g, .02, .02, .05, y, ZINC, { seg: 6, cap: false });
  }
  S.box(s - .1, s + (n - 1) * .34 + .1, .1, .14, y + .48, y + .52, ZINC, { f });
}
export function tins(S, f, s, d, { n = 3, herb = true, red = ['#b3312a', '#d8b24a', '#3d6b45'] } = {}) {
  if (!S.mid) return;
  const k = S.k; for (let j = 0; j < n; j++) {
    const p = f.at(s + j * .27, d + (j % 2) * .1), h = .3 - (j % 3) * .035, c = red[j % red.length]; k.cyl(...p, .105, .105, 0, h, c, { seg: S.near ? 12 : 6, finish: SURF.WORN });
    if (S.near) { k.cyl(...p, .109, .109, h * .3, h * .7, '#eadfc2', { seg: 12, cap: false, finish: SURF.WORN }); for (const y of [.012, h - .02]) k.cyl(...p, .11, .11, y, y + .012, '#a9a59a', { seg: 12, cap: false }); }
    if (herb) for (let q = 0; q < (S.near ? 5 : 1); q++) { const a = q * 1.26 + j, r = S.near ? .055 : 0, o = [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; k.dome(...o, S.near ? .07 : .13, h - .01 + (q % 2) * .04, .13 + (q * 3 + j) % 3 * .035, LEAF[(q + j) % 3], { seg: 6, rings: 3, finish: SURF.SHRUB }); }
  }
}
export function clay(S, f, s, d, { r = .17, tall = .42 } = {}) {
  if (!S.mid) return;
  const k = S.k, p = f.at(s, d), h = r * 1.75; k.cyl(...p, r * .68, r * .96, 0, h * .8, CLAY, { seg: 11, finish: SURF.WORN }); k.cyl(...p, r * 1.08, r * 1.08, h * .78, h, CLAY, { seg: 11, finish: SURF.WORN });
  for (let q = 0; q < (S.near ? 6 : 2); q++) { const a = q * 1.05, o = f.at(s + Math.cos(a) * r * .5, d + Math.sin(a) * r * .5); k.dome(...o, r * .62, h - .03, tall * (.7 + (q * 5 % 4) * .13), LEAF[q % 3], { seg: 7, rings: 3, finish: SURF.SHRUB }); }
}
export function crates(S, f, s, d, n = 2, fill = null) {
  if (!S.mid) return;
  for (let j = 0; j < n; j++) {
    const x = s + (j % 2) * .035, y = j * .27, c = ['#a07a4c', '#8e6a42', '#b08a58'][j % 3], w = .52;
    for (const y1 of S.near ? [.015, .1, .185] : [.05]) { S.box(x, x + w, d + .3, d + .32, y + y1, y + y1 + (S.near ? .065 : .2), c, { f }); S.box(x, x + .02, d, d + .3, y + y1, y + y1 + (S.near ? .065 : .2), c, { f }); S.box(x + w - .02, x + w, d, d + .3, y + y1, y + y1 + (S.near ? .065 : .2), c, { f }); }
    S.box(x + .02, x + w - .02, d, d + .3, y + .01, y + .06, '#5f452a', { f });
  }
  if (S.near && fill) for (let q = 0; q < 12; q++) { const p = f.at(s + .09 + (q % 4) * .115, d + .06 + (q >> 2) * .095); S.k.dome(...p, .055, (n - 1) * .27 + .15 + (q * 3 % 4) * .012, .07, fill[q % fill.length], { seg: 7, rings: 3 }); }
}
export function bench(S, f, s0, s1, d = .12, col = '#6d4a2e') {
  if (!S.mid) return;
  for (const o of S.near ? [0, .12, .24] : [.1]) S.box(s0, s1, d + o, d + o + .105, .42, .46, col, { f });
  for (const y of S.near ? [.62, .76] : [.68]) S.box(s0, s1, d - .03, d, y, y + .09, col, { f });
  if (S.near) for (const s of [s0 + .12, s1 - .16]) { S.box(s, s + .04, d - .04, d - .01, 0, .86, IRON, { f, metal: true }); S.box(s, s + .04, d + .29, d + .33, 0, .42, IRON, { f, metal: true }); S.box(s, s + .04, d, d + .3, .38, .42, IRON, { f, metal: true }); }
}
