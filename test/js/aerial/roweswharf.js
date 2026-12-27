import { SURF, PROFILE, tidy, inset, circle, beam, disc, inside } from './kit.js';
import { finger } from './harbour.js';
import { hangingFlag } from './flag.js';
import { nightOnly } from './hub.js';
import { shrub, leafOut, globes } from './park-parts.js';
import { onTod } from '../night.js';

const RW = [[574.3, 448.3], [543.2, 441.6], [512.7, 434.3], [515.0, 421.5], [518.5, 395.9], [520.3, 373.4], [521.0, 357.2], [521.0, 341.1], [520.5, 324.9], [519.5, 308.8], [520.9, 306.5], [552.6, 298.2], [553.9, 315.9], [554.4, 331.2], [554.4, 351.3], [553.9, 364.3], [552.7, 380.4], [551.0, 396.5], [549.3, 409.2], [547.4, 420.5], [556.9, 422.7], [557.3, 420.5], [569.1, 423.0], [587.0, 426.2]];
const BODY = [[543.2, 441.6], [512.7, 434.3], [515.0, 421.5], [518.5, 395.9], [520.3, 373.4], [521.0, 357.2], [521.0, 341.1], [520.5, 324.9], [519.5, 308.8], [519.9, 307.2], [521.4, 306.2], [552.6, 298.2], [553.9, 315.9], [554.4, 331.2], [554.4, 351.3], [553.9, 364.3], [552.7, 380.4], [551.0, 396.5], [549.3, 409.2], [547.4, 420.5]];
const C = [537.1, 366], U = [-.042, .9991], V = [.9991, .042];
const at = (a, t) => [C[0] + U[0] * a + V[0] * t, C[1] + U[1] * a + V[1] * t];
const back = ([x, z]) => [(x - C[0]) * U[0] + (z - C[1]) * U[1], (x - C[0]) * V[0] + (z - C[1]) * V[1]];
const quad = (a0, a1, t0, t1) => [at(a0, t0), at(a1, t0), at(a1, t1), at(a0, t1)];
const HALF = 13, WEST = -17.1, EAST = 18.1, TOP = 31, SPRING = 10.2, OUT = 9.8, IN = 8.3, HALL = 10.5, RING = SPRING + HALL;
const PATHWAY = quad(-HALF, HALF, WEST, EAST);

const cut = (ring, s, keepNorth) => {
  const out = [], on = p => keepNorth ? back(p)[0] <= s : back(p)[0] >= s;
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], a = back(p)[0], b = back(q)[0];
    if (on(p)) out.push(p);
    if (on(p) !== on(q)) { const f = (s - a) / (b - a); out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); }
  });
  return out;
};
const part = (s0, s1) => cut(cut(BODY, s1, true), s0, false);

const BRK = '#86584c', LIME = '#cbbb98', PALE = '#d6c8a8', MAUVE = '#ab958b', PATINA = '#b3c4ba', DARK = '#5a4f42', VAULT = '#bba988';
const brick = { wall: BRK, finish: SURF.BRICK, glass: '#7391a0', refl: .36, bay: 3.35, floor: 3.55, win: [.62, .56], recess: .28, bars: [2, 0] };
const shops = { wall: LIME, finish: SURF.GRANITE, glass: '#3c4c54', refl: .32, bay: 5, floor: 6.4, win: [.72, .74], recess: .4, bars: [3, 1] };
const bow = { wall: '#ecebe5', glass: '#8db2be', refl: .5, bay: 2.1, floor: 3.4, win: [.9, .84], recess: .1, bars: [1, 1], fit: false };
const stone = { wall: LIME, finish: SURF.GRANITE, glass: '#33434b', refl: .35 };

function gate(k) {
  const near = k.lod === 0, mid = k.lod < 2, N = near ? (k.mobile ? 16 : 28) : mid ? 24 : 20, glow = [];
  const P = (a, t, y) => { const p = at(a, t); return [p[0], y, p[1]]; };
  const D = (a, t, y) => [U[0] * a + V[0] * t, y, U[1] * a + V[1] * t];
  const skin = (q, colour, finish, n, lit = true) => { k.poly(q, colour, finish, n); if (lit && mid) glow.push([q, n]); };
  const arcAt = (r, i) => { const h = Math.PI * i / N; return [Math.cos(h) * r, SPRING + Math.sin(h) * r]; };

  for (const g of [-1, 1]) {
    const face = g < 0 ? WEST : EAST, deep = d => face - g * d, out = D(0, g, 0), w = (a0, a1, y0, y1, spec, d = 0) => { const [l, r] = g < 0 ? [a0, a1] : [a1, a0]; k.wall(at(l, deep(d)), at(r, deep(d)), y0, y1, spec, 0, 3); };
    const pane = (a0, a1, y0, y1, d, colour, finish = 0) => k.poly([P(a0, deep(d), y0), P(a1, deep(d), y0), P(a1, deep(d), y1), P(a0, deep(d), y1)], colour, finish, out);
    const EDGE = 11.5, PANEL = 22.2;
    for (const e of [-1, 1]) {
      const lo = Math.min(e * EDGE, e * HALF), hi = Math.max(e * EDGE, e * HALF);
      w(lo, hi, 0, 7.2, { ...stone, bay: 1.5, floor: 7.2, win: [.52, .42], recess: .35 });
      w(lo, hi, 7.2, 23.7, { ...stone, bay: 1.5, floor: 3.3, win: [.52, .26], recess: .3 });
      w(lo, hi, 23.7, TOP, { ...stone, blank: true });
      pane(Math.min(e * OUT, e * EDGE), Math.max(e * OUT, e * EDGE), 0, SPRING, 0, LIME, SURF.GRANITE);
      if (mid) k.box(...at((lo + hi) / 2, deep(-.02)), .9, .1, 28.2, 29.1, '#4a5a62', { rot: Math.atan2(U[1], U[0]) });
    }
    for (let i = 0; i < N; i++) {
      const [a0, y0] = arcAt(OUT, i), [a1, y1] = arcAt(OUT, i + 1);
      const edge = (a, y) => { const f = Math.min(EDGE / Math.max(1e-6, Math.abs(a)), (PANEL - SPRING) / Math.max(1e-6, y - SPRING)); return [a * f, SPRING + (y - SPRING) * f]; };
      const e0 = edge(a0, y0), e1 = edge(a1, y1), q = [[a0, y0], e0];
      if (Math.abs(Math.abs(e0[0]) - EDGE) < .01 !== (Math.abs(Math.abs(e1[0]) - EDGE) < .01)) q.push([Math.sign(e0[0] + e1[0]) * EDGE, PANEL]);
      q.push(e1, [a1, y1]);
      k.poly(q.map(([a, y]) => P(a, deep(0), y)), MAUVE, SURF.GRANITE, out);
    }
    w(-EDGE, EDGE, PANEL, 23.2, { ...stone, blank: true });
    w(-9.6, 9.6, 23.2, 29.6, { ...stone, bay: 3.2, floor: 6.4, win: [.5, .9], recess: .5, bars: [1, 1] });
    for (const e of [-1, 1]) w(Math.min(e * 9.6, e * EDGE), Math.max(e * 9.6, e * EDGE), 23.2, 29.6, { ...stone, blank: true });
    w(-EDGE, EDGE, 29.6, TOP, { ...stone, blank: true });
    if (mid) {
      const line = g < 0 ? [at(-HALF, face), at(HALF, face)] : [at(HALF, face), at(-HALF, face)];
      k.sweep(line, TOP, PROFILE.cornice, PALE, { closed: false });
      k.sweep(line, 22.75, [[0, -.5], [.22, -.4], [.3, .1], [0, .25]], PALE, { closed: false });
      for (let i = 0; i < 6; i++) {
        const a = -8 + i * 3.2, c = at(a, deep(.05));
        k.box(...at(a, deep(.18)), 1.56, .3, 25.75, 27.25, LIME, { rot: Math.atan2(U[1], U[0]), finish: SURF.GRANITE });
        disc(k, c[0] + V[0] * g * .06, 26.5, c[1] + V[1] * g * .06, .48, [V[0] * g, V[1] * g], '#7fa394', { finish: SURF.COPPER });
      }
      for (let i = 0; i < 7; i++) k.box(...at(-9.6 + i * 3.2, deep(-.13)), .8, .3, 23.3, 29.7, PALE, { rot: Math.atan2(U[1], U[0]), finish: SURF.GRANITE });
      for (const e of [-1, 1]) k.box(...at(e * (EDGE - .02), deep(-.08)), .34, .2, 0, PANEL + .2, PALE, { rot: Math.atan2(U[1], U[0]), finish: SURF.GRANITE });
      const R = [[OUT, .02], [OUT, -.18], [OUT + .35, -.3], [OUT + 1.05, -.3], [OUT + 1.25, -.16], [OUT + 1.4, 0]];
      for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) {
        const [r0, d0] = R[j], [r1, d1] = R[j + 1], m = Math.PI * (i + .5) / N, dr = r1 - r0, dd = d1 - d0;
        const q = (r, d, i) => { const [a, y] = arcAt(r, i); return P(a, deep(d), y); }, rad = dd, axial = dr, s = j < 1 ? -1 : 1;
        k.poly([q(r0, d0, i), q(r1, d1, i), q(r1, d1, i + 1), q(r0, d0, i + 1)], PALE, SURF.GRANITE, D(Math.cos(m) * (j < 1 ? -1 : rad * s), g * Math.max(axial, .001), Math.sin(m) * (j < 1 ? -1 : rad * s)));
      }
      for (const e of [-1, 1]) k.box(...at(e * (OUT + .55), deep(-.12)), 1.5, .36, SPRING - .55, SPRING, PALE, { rot: Math.atan2(U[1], U[0]), finish: SURF.GRANITE });
    }

    const depth = Math.abs(face - g * HALL);
    const prof = [[OUT, 0], [OUT, .6], [IN, 3.6], [IN, depth]];
    for (let j = 0; j < 3; j++) {
      const [r0, d0] = prof[j], [r1, d1] = prof[j + 1], slope = (r0 - r1) / (d1 - d0), coffered = j === 1 && near;
      for (const e of [-1, 1]) skin([P(e * r0, deep(d0), 0), P(e * r1, deep(d1), 0), P(e * r1, deep(d1), SPRING), P(e * r0, deep(d0), SPRING)], j === 1 ? PALE : LIME, SURF.GRANITE, D(-e, g * slope, 0));
      const S = (h, f, dep) => { const r = r0 + (r1 - r0) * f + dep; return P(Math.cos(h) * r, deep(d0 + (d1 - d0) * f), SPRING + Math.sin(h) * r); };
      if (!coffered) {
        for (let i = 0; i < N; i++) { const h0 = Math.PI * i / N, h1 = Math.PI * (i + 1) / N, m = (h0 + h1) / 2; skin([S(h0, 0, 0), S(h1, 0, 0), S(h1, 1, 0), S(h0, 1, 0)], j === 1 ? VAULT : LIME, SURF.GRANITE, D(-Math.cos(m), g * slope, -Math.sin(m))); }
        if (j === 1 && mid) for (let i = 0; i < 18; i++) for (const [f0, f1] of [[.1, .46], [.56, .9]]) { const h0 = Math.PI * (i + .2) / 18, h1 = Math.PI * (i + .8) / 18, m = (h0 + h1) / 2; k.poly([S(h0, f0, -.06), S(h1, f0, -.06), S(h1, f1, -.06), S(h0, f1, -.06)], DARK, 0, D(-Math.cos(m), g * slope, -Math.sin(m))); }
        continue;
      }
      const M = 22, bands = [0, .1, .46, .56, .9, 1];
      for (let i = 0; i < M; i++) {
        const h = f => Math.PI * (i + f) / M, m = h(.5), n = D(-Math.cos(m), g * slope, -Math.sin(m)), tile = (h0, h1, f0, f1, dep, c) => skin([S(h0, f0, dep), S(h1, f0, dep), S(h1, f1, dep), S(h0, f1, dep)], c, SURF.GRANITE, n, dep < .1);
        tile(h(0), h(.18), 0, 1, 0, VAULT); tile(h(.82), h(1), 0, 1, 0, VAULT);
        for (const b of [0, 2, 4]) tile(h(.18), h(.82), bands[b], bands[b + 1], 0, VAULT);
        for (const b of [1, 3]) {
          const f0 = bands[b], f1 = bands[b + 1], h0 = h(.18), h1 = h(.82), dep = .3, i0 = h(.26), i1 = h(.74), g0 = f0 + .05, g1 = f1 - .05;
          tile(i0, i1, g0, g1, dep, b === 1 ? '#7a5548' : '#6f6552');
          const side = (p, q, r, s, n) => k.poly([S(...p, 0), S(...q, 0), S(...r, dep), S(...s, dep)], '#94836a', SURF.GRANITE, n);
          side([h0, f0], [h0, f1], [i0, g1], [i0, g0], D(-Math.sin(h0), 0, Math.cos(h0)));
          side([h1, f0], [h1, f1], [i1, g1], [i1, g0], D(Math.sin(h1), 0, -Math.cos(h1)));
          side([h0, f0], [h1, f0], [i1, g0], [i0, g0], D(-Math.cos(m) * .3, -g, -Math.sin(m) * .3));
          side([h0, f1], [h1, f1], [i1, g1], [i0, g1], D(-Math.cos(m) * .3, g, -Math.sin(m) * .3));
        }
      }
    }

    const inn = g * HALL, nin = D(0, -g, 0), rim = Math.max(8, N);
    for (const e of [-1, 1]) skin([P(e * IN, inn, 0), P(e * HALL, inn, 0), P(e * HALL, inn, SPRING), P(e * IN, inn, SPRING)], LIME, SURF.GRANITE, nin);
    for (let i = 0; i < rim; i++) { const h0 = Math.PI * i / rim, h1 = Math.PI * (i + 1) / rim, q = (h, r) => P(Math.cos(h) * r, inn, SPRING + Math.sin(h) * r); skin([q(h0, IN), q(h1, IN), q(h1, HALL), q(h0, HALL)], PALE, SURF.GRANITE, nin); }

    const wall = g * HALL, nw = D(-g, 0, 0), q = (h, r, d = 0) => P(wall + g * d, Math.cos(h) * r, SPRING + Math.sin(h) * r);
    skin([P(wall, -HALL, 0), P(wall, HALL, 0), P(wall, HALL, SPRING), P(wall, -HALL, SPRING)], LIME, SURF.GRANITE, nw);
    for (let i = 0; i < rim; i++) { const h0 = Math.PI * i / rim, h1 = Math.PI * (i + 1) / rim, m = (h0 + h1) / 2;
      skin([q(h0, IN), q(h1, IN), q(h1, HALL), q(h0, HALL)], PALE, SURF.GRANITE, nw);
      if (mid) skin([q(h0, IN), q(h1, IN), q(h1, IN, 1.2), q(h0, IN, 1.2)], VAULT, SURF.GRANITE, D(0, -Math.cos(m), -Math.sin(m)), false);
      k.poly([P(wall + g * (mid ? 1.2 : 0), 0, SPRING), q(h0, IN, mid ? 1.2 : 0), q(h1, IN, mid ? 1.2 : 0)], '#4d5a5e', 0, nw); }
    if (mid) {
      const rot = Math.atan2(V[1], V[0]);
      k.box(...at(wall - g * .12, 0), HALL * 2, .3, SPRING - .5, SPRING, PALE, { rot, finish: SURF.GRANITE, bottom: true });
      if (near) for (let i = -5; i <= 5; i++) { const s = i * 1.5, h = Math.sqrt(IN * IN - s * s); beam(k, P(wall + g * 1.12, s, SPRING), P(wall + g * 1.12, s, SPRING + h), .1, '#b9ab8c'); if (i > 0) { const c = Math.sqrt(IN * IN - (i * 1.5) ** 2); beam(k, P(wall + g * 1.12, -c, SPRING + i * 1.5), P(wall + g * 1.12, c, SPRING + i * 1.5), .1, '#b9ab8c'); } }
      for (const s of [-6, 0, 6]) {
        k.box(...at(wall - g * .06, s), 3, .2, .5, 5.4, PALE, { rot, finish: SURF.GRANITE });
        k.box(...at(wall - g * .1, s), 2.3, .2, .02, 4.6, '#33291f', { rot });
        if (near) for (const e of [-.02, 1.13, -1.17]) k.box(...at(wall - g * .14, s + e), .1, .2, .02, 4.6, '#8a7a5c', { rot });
      }
      for (const s of [-HALL + 1.2, HALL - 1.2]) for (const y of [2.6, 7]) k.box(...at(wall - g * .05, s), 1, .14, y - .5, y + .5, '#8d7d62', { rot });
    }
  }

  const BIG = HALL * Math.SQRT2, rows = near ? 10 : mid ? 6 : 3, cols = near ? 10 : mid ? 5 : 3;
  const web = (i, j, e, f) => { const y = HALL * i / rows, r = Math.sqrt(BIG * BIG - y * y), h0 = Math.acos(Math.min(1, HALL / r)), h = h0 + (Math.PI / 2 - 2 * h0) * j / cols; return [P(e * Math.cos(h) * r, f * Math.sin(h) * r, SPRING + y), D(-e * Math.cos(h) * r, -f * Math.sin(h) * r, -y)]; };
  for (const e of [-1, 1]) for (const f of [-1, 1]) for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const c = [web(i, j, e, f), web(i, j + 1, e, f), web(i + 1, j + 1, e, f), web(i + 1, j, e, f)], n = [0, 1, 2].map(q => c.reduce((s, p) => s + p[1][q], 0)), q = i ? c.map(p => p[0]) : [c[0][0], c[2][0], c[3][0]];
    skin(q, VAULT, 0, n);
  }
  const lathe = (pts, colours, seg) => { for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < seg; j++) {
    const [r0, y0] = pts[i], [r1, y1] = pts[i + 1], h0 = j / seg * 2 * Math.PI, h1 = (j + 1) / seg * 2 * Math.PI, m = (h0 + h1) / 2, q = (r, h, y) => P(Math.cos(h) * r, Math.sin(h) * r, y);
    let nr = -(y1 - y0), ny = r1 - r0; if (nr * -r0 + ny * (8 - y0) < 0) { nr = -nr; ny = -ny; }
    skin([q(r0, h0, y0), q(r0, h1, y0), q(r1, h1, y1), q(r1, h0, y1)], colours[i % colours.length], 0, D(Math.cos(m) * nr, Math.sin(m) * nr, ny));
  } };
  lathe([[HALL, RING], [HALL - .35, RING], [HALL - .35, RING + .5], [HALL - .9, RING + .6], [8.6, RING + 1.1], [6.9, RING + 1.6], [6.6, RING + 1.45], [6.1, RING + 1.45], [6.1, RING + 3], [4.7, RING + 3.6], [4.5, RING + 3.4], [3.7, RING + 3.4], [3.7, RING + 7]], [PALE, PALE, PALE, VAULT, VAULT, VAULT, PALE, PALE, '#a8977a', VAULT, PALE, PALE, '#a8977a'], near ? 48 : mid ? 28 : 14);
  if (mid) {
    const T = k.T, m = new T.Mesh(new T.CircleGeometry(3.75, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#dfe9e2' })), c = at(0, 0);
    m.position.set(c[0], RING + 6.4, c[1]); k.extras.push(m); lantern.push(m.material);
    for (let i = 0; i < 8; i++) { const h = i / 8 * Math.PI; beam(k, P(Math.cos(h) * 3.6, Math.sin(h) * 3.6, RING + 6.25), P(-Math.cos(h) * 3.6, -Math.sin(h) * 3.6, RING + 6.25), .1, '#5d7a6d'); }
    for (const r of [1.2, 2.5]) { const pts = circle(0, 0, r, 20); pts.forEach((p, i) => { const q = pts[(i + 1) % 20]; beam(k, P(p[0], p[1], RING + 6.2), P(q[0], q[1], RING + 6.2), .09, '#5d7a6d'); }); }
    beam(k, P(-4.6, 0, 20.05), P(4.6, 0, 20.05), .11, '#4d4a44', { metal: true, ends: true });
    for (const e of [-1, 1]) beam(k, P(e * 4.4, 0, 20.05), P(e * 6.3, 0, RING + 1.5), .04, '#4d4a44', { metal: true });
  }
  const c = at(0, 0);
  hangingFlag(k, c[0], 19.9, c[1], 7.2, 11.5, [-V[0], -V[1]]);

  if (mid && glow.length) {
    const T = k.T, p = [], col = [], tint = new T.Color('#ffb866');
    for (const [q, n] of glow) {
      const l = Math.hypot(...n) || 1, v = q.map(a => [a[0] + n[0] / l * .03, a[1] + n[1] / l * .03 + .15, a[2] + n[2] / l * .03]);
      for (let i = 1; i < v.length - 1; i++) for (const a of [v[0], v[i], v[i + 1]]) { p.push(...a); const f = .1 + .5 * Math.exp(-(((a[1] - 12.5) / 7) ** 2)); col.push(tint.r * f, tint.g * f, tint.b * f); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    k.extras.push(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .55 })));
    nightOnly(k);
  }
}
const lantern = [];

function roofs(k) {
  const c = at(0, 0), mid = k.lod < 2, seg = 40;
  for (const e of [-1, 1]) {
    const [a, b] = e > 0 ? [at(HALF, EAST), at(HALF, WEST)] : [at(-HALF, WEST), at(-HALF, EAST)];
    k.wall(b, a, 0, TOP, { ...stone, blank: true });
    k.wall(a, b, 0, TOP, { ...stone, blank: true });
  }
  k.cap(quad(-HALF, HALF, WEST, EAST), TOP, '#8b877e');
  k.prism(circle(...c, 12.4, seg), TOP, TOP + .8, { ...stone, blank: true }, '#a59a82');
  k.prism(circle(...c, 11.2, seg), TOP + .8, TOP + 4.4, { wall: '#d8d3c4', glass: '#86a8b4', refl: .5, bay: 1.75, floor: 3.6, win: [.9, .9], recess: .12, bars: [1, 1], fit: false }, false);
  if (mid) for (const q of [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4, 7 * Math.PI / 4]) for (const o of [-.22, 0, .22]) k.box(...at(Math.cos(q + o) * 11.3, Math.sin(q + o) * 11.3), 2.6, .7, TOP + .8, TOP + 4.4, LIME, { rot: Math.atan2(U[1], U[0]) + Math.PI / 2 - (q + o), finish: SURF.GRANITE });
  k.prism(circle(...c, 11.7, seg), TOP + 4.4, TOP + 7.4, { ...stone, bay: 2.45, floor: 3, win: [.34, .3], recess: .3, fit: false }, false);
  if (mid) { k.sweep(circle(...c, 11.7, seg), TOP + 4.5, PROFILE.band, PALE); k.sweep(circle(...c, 11.7, seg), TOP + 7.4, PROFILE.cornice, PALE); }
  k.dome(...c, 12, TOP + 7.45, 3.1, PATINA, { seg, rings: 8, finish: SURF.COPPER });
  if (k.lod === 0) for (let i = 0; i < 32; i++) { const h = i / 32 * 2 * Math.PI, p = f => { const g = f * Math.PI / 2, q = at(Math.cos(h) * Math.cos(g) * 12.02, Math.sin(h) * Math.cos(g) * 12.02); return [q[0], TOP + 7.48 + Math.sin(g) * 3.1, q[1]]; }; for (let j = 0; j < 4; j++) beam(k, p(j * .2), p((j + 1) * .2), .09, '#9db2a6'); }
  k.cyl(...c, 3.4, 3.4, TOP + 9.8, TOP + 11, '#cfd3c6', { seg: 16 });
  k.dome(...c, 3.7, TOP + 11, 1.3, PATINA, { seg: 16, rings: 4, finish: SURF.COPPER });
  const barrel = (a0, a1, t0, t1, y, r) => {
    const n = mid ? 8 : 4, w = (t1 - t0) / 2, m = (t0 + t1) / 2, p = (a, h) => { const q = at(a, m - Math.cos(h) * w); return [q[0], y + Math.sin(h) * r, q[1]]; };
    k.prism(quad(a0, a1, t0, t1), y - 3, y, { wall: '#c9c0aa', finish: SURF.GRANITE, glass: '#7f9aa4', refl: .4, bay: 2.4, floor: 3, win: [.7, .6], recess: .15 }, false);
    for (let i = 0; i < n; i++) { const h0 = Math.PI * i / n, h1 = Math.PI * (i + 1) / n, v = (h0 + h1) / 2; k.poly([p(a0, h0), p(a1, h0), p(a1, h1), p(a0, h1)], PATINA, SURF.COPPER, [-Math.cos(v) * V[0], Math.sin(v), -Math.cos(v) * V[1]]); }
    for (const [a, s] of [[a0, -1], [a1, 1]]) k.poly(Array.from({ length: n + 1 }, (_, i) => p(a, Math.PI * i / n)), '#dcd9cc', 0, [U[0] * s, 0, U[1] * s]);
  };
  return barrel;
}

function wings(k) {
  const mid = k.lod < 2, barrel = roofs(k), base = PROFILE.band;
  const tier = (s0, s1, d, y0, y1, spec, roof) => {
    const ring = d ? inset(part(s0, s1), d) : tidy(part(s0, s1));
    k.prism(ring, y0, y1, spec, false);
    if (roof) { k.sweep(ring, y1, PROFILE.cornice, '#cfc3a8'); k.roof(inset(ring, .15), y1, { floor: '#83827c', wall: '#cfc3a8', height: .9, thick: .45 }); }
    return ring;
  };
  for (const [s0, s1, t0, t1] of [[-90, -HALF + .4, -90, -29], [HALF - .4, 90, 30, 90]]) {
    const g = s0 < 0 ? -1 : 1, foot = tier(s0, s1, 0, 0, 6.4, shops);
    k.sweep(foot, 6.4, PROFILE.cornice, '#d3c6a8');
    tier(s0, s1, .25, 6.4, 21.3, brick, true);
    const inner = g < 0 ? [t1 - .3, s1] : [s0, t0 + .3];
    tier(...inner, .9, 21.3, 28.4, brick, true);
    tier(...inner, 4.2, 28.4, 31.8, { ...brick, floor: 3.4 }, true);
    const tower = g < 0 ? [t0, t1] : [t0, t1];
    tier(...tower, 1.1, 21.3, 51.2, brick);
    const crown = tier(...tower, 1.1, 51.2, 54.8, { ...brick, floor: 3.6, win: [.5, .5] }, true);
    if (mid) k.sweep(crown, 51.2, base, '#cfc3a8');
    const step = g < 0 ? [t1 - .5, t1 + 6] : [t0 - 6, t0 + .5];
    tier(...step, 3.2, 28.4, 42.4, brick, true);
    const b = at(g < 0 ? t1 + 1 : t0 - 1, 1);
    k.prism(circle(...b, 6.3, 24), 28.4, 57.4, bow, { floor: '#e6e5df', wall: '#ecebe5', height: .8, thick: .3 });
    barrel(...(g < 0 ? [-25, -12.6] : [12.6, 26]), -5.5, 5.5, 33.4, 2.4);
    barrel(...(g < 0 ? [-44, -29.5] : [30.5, 45]), -5, 5, 57.4, 2.4);
    if (mid) {
      const r = foot, awn = [];
      r.forEach((p, i) => { const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 5)), o = [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; if (L < 4) return; for (let j = 0; j < n; j++) if ((i * 3 + j) % 3 === 0) awn.push([p, q, L, (j + .5) / n * L, o]); });
      for (const [p, q, L, s, o] of awn) {
        const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], X = (d, e, y) => [p[0] + u[0] * (s + d) + o[0] * e, y, p[1] + u[1] * (s + d) + o[1] * e];
        if (inside([X(0, 1, 0)[0], X(0, 1, 0)[2]], PATHWAY)) continue;
        k.poly([X(-1.9, .06, 3.9), X(1.9, .06, 3.9), X(1.9, 1.3, 3), X(-1.9, 1.3, 3)], '#2f5145', 0, [o[0], 1.2, o[1]]);
        k.poly([X(-1.9, 1.3, 3), X(1.9, 1.3, 3), X(1.9, 1.3, 2.75), X(-1.9, 1.3, 2.75)], '#2a493e', 0, [o[0], 0, o[1]]);
      }
    }
  }
}

function forecourt(k) {
  const mid = k.lod < 2, P = (a, t, y) => { const p = at(a, t); return [p[0], y, p[1]]; }, up = [0, 1, 0], rot = Math.atan2(U[1], U[0]);
  const y = mid ? .035 : .09, band = (a0, a1, t0, t1) => k.poly([P(a0, t0, y + .02), P(a1, t0, y + .02), P(a1, t1, y + .02), P(a0, t1, y + .02)], '#c9b79c', SURF.GRANITE, up);
  k.cap(quad(-HALL + .05, HALL - .05, WEST, EAST), y, '#a3695a', SURF.PAVING);
  k.cap(quad(-HALF, HALF, -26, WEST - .05), y, '#a3695a', SURF.PAVING);
  k.cap(quad(-HALF, HALF, EAST + .05, 31), y, '#a3695a', SURF.PAVING);
  if (!mid) return;
  for (const t of [-22.5, -9.8, 9.8, 23, 28]) band(-8.2, 8.2, t - .2, t + .2);
  for (const a of [-8, -4, 0, 4, 8]) band(a - .16, a + .16, -26, 31);
  const lights = [];
  for (let i = 0; i < 9; i++) { const p = at(-12 + i * 3, -21); k.cyl(...p, .16, .15, .03, .82, '#17181a', { seg: 10 }); k.cyl(...p, .2, .2, .82, .9, '#17181a', { seg: 10 }); k.dome(...p, .17, .9, .14, '#17181a', { seg: 8, rings: 3 }); }
  for (const a of [-10.6, 10.6]) for (const t of [WEST - 1.5, EAST + 1.5]) {
    const p = at(a, t); k.box(...p, 2.6, 1.1, .03, .8, '#c8c1b2', { rot, finish: SURF.GRANITE });
    for (const d of [-.85, 0, .85]) shrub(k, p[0] + U[0] * d, p[1] + U[1] * d, .5, .75, '#5b7a42', { y: .72, seed: d * 9 });
  }
  for (const [a, t] of [[-14.5, 24], [14.5, 24], [-14.5, 30], [14.5, 30]]) {
    const p = at(a, t);
    k.cyl(...p, .22, .14, .03, .9, '#1f2422', { seg: 10 }); k.cyl(...p, .08, .06, .9, 4, '#1f2422', { seg: 8 });
    beam(k, P(a - .5, t, 3.9), P(a + .5, t, 3.9), .07, '#1f2422');
    for (const [d, h] of [[-.5, 4], [.5, 4], [0, 4.35]]) { const g = at(a + d, t); k.dome(...g, .2, h + .16, .2, '#f0ead8', { seg: 10, rings: 4 }); k.cyl(...g, .1, .2, h, h + .16, '#f0ead8', { seg: 10, cap: false }); lights.push([g[0], h + .2, g[1], '#ffd9a0']); }
  }
  leafOut(k);
  globes(k, lights, .23, 3.6);
}

const NORTH = [...part(-90, -HALF + .4), ...[]], notch = e => {
  const w = [at(e * HALF, WEST), at(e * OUT, WEST), at(e * OUT, WEST + .6), at(e * IN, WEST + 3.6), at(e * IN, -HALL), at(e * HALL, -HALL), at(e * HALL, HALL), at(e * IN, HALL), at(e * IN, EAST - 3.6), at(e * OUT, EAST - .6), at(e * OUT, EAST), at(e * HALF, EAST)];
  return [...w, w[0]];
};
const closed = r => [...r, r[0]], SOUTH = cut(RW, back(at(HALF - .4, 0))[0], false);

export const rowesWharf = [{
  name: 'Rowes Wharf', home: 'civic', outline: [RW], open: true, height: 58, error: [.15, .8, 3],
  walls: [closed(tidy(NORTH)), closed(tidy(SOUTH)), notch(-1), notch(1)],
  build(k) {
    wings(k); gate(k); forecourt(k);
    finger(k, [[557.3, 420.5], [569.1, 423.0], [564.2, 446.1], [552.4, 443.6]], [571.8, 437], 6.4, { top: 23, bowFrom: 11.5 });
    onTod('rowes-lantern', cur => { for (const m of lantern) m.color.set('#dfe9e2').lerp(new k.T.Color('#ffcf8a'), cur.night).multiplyScalar(1 - .35 * cur.night); });
  },
}];
