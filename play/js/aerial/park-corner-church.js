import { SURF, beam } from './kit.js';
import { quad, tone } from './cambridge-parts.js';
import { WOOD, SANDSTONE, LEAD, lay, cut, pillar, glazed, rim, pick, unlit, BRICK } from './park-corner-church-finish.js';
import { nightOnly } from './hub.js';
import { onTod } from '../night.js';
import { share, makers } from './shared.js';

const WHITE = '#e9e5da', TRIM = '#e4dfd2', GLASS = '#2f3d49', STONE = '#9f8477', GRANITE = '#b4afa4', IRON = '#1d2022', GOLD = '#d8ad4c', DIAL = '#131518', CORNICE = '#d6cdb9', HOOD = '#86705a', SEAMS = '#6f5d4b', GREYLEAD = '#747a7a';
const LAMP = [1, .74, .42];
let lit = null, night = 0;
const follow = () => lit?.color.setScalar(2.1 * night);
onTod('park-church-light', cur => { night = cur.night; follow(); });
makers.set('park-church-light', T => {
  if (!lit) { lit = share(new T.MeshBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -.1, polygonOffsetUnits: -8 }), 'park-church-light'); follow(); }
  return lit;
});

const len = v => Math.hypot(v[0], v[1], v[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], half = (a, b) => a.map((v, i) => (v + b[i]) / 2);
export class Wash {
  constructor(k, shine, cell) { this.k = k; this.shine = shine; this.cell = cell; this.p = []; this.c = []; }
  face(P, c) { for (let i = 1; i < P.length - 1; i++) for (const q of [P[0], P[i], P[i + 1]]) { this.p.push(q[0], q[1] + .15, q[2]); this.c.push(...(Array.isArray(c[0]) ? c[P.indexOf(q)] : c)); } }
  cut(a, b, c, depth) {
    const e = [[a, b, c], [b, c, a], [c, a, b]].map(t => [len(sub(t[0].p, t[1].p)), t]).sort((x, y) => y[0] - x[0])[0];
    if (depth && e[0] > this.cell(a.p, b.p, c.p)) {
      const [u, v, w] = e[1], m = { p: half(u.p, v.p), n: u.n, c: half(u.c, v.c) };
      this.cut(u, m, w, depth - 1); this.cut(m, v, w, depth - 1);
      return;
    }
    const L = [a, b, c].map(v => this.shine(v.p, v.n, v.c).map((s, i) => s * v.c[i]));
    if (Math.max(...L.flat()) < .005) return;
    [a, b, c].forEach((v, i) => { this.p.push(...v.p); this.c.push(...L[i]); });
  }
  body() {
    const { p, n, c, i } = this.k.batches.body, at = j => ({ p: [p[j * 3], p[j * 3 + 1], p[j * 3 + 2]], n: [n[j * 3] / 127, n[j * 3 + 1] / 127, n[j * 3 + 2] / 127], c: [c[j * 3] / 255, c[j * 3 + 1] / 255, c[j * 3 + 2] / 255] });
    const off = unlit.get(this.k.batches.body) || [];
    for (let j = 0; j < i.length; j += 3) if (!off.some(([a, b]) => j >= a && j < b)) this.cut(at(i[j]), at(i[j + 1]), at(i[j + 2]), 7);
  }
  finish() {
    if (!this.p.length) return;
    const { T } = this.k, g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.c), 3));
    g.computeBoundingSphere();
    const m = new T.Mesh(g, makers.get('park-church-light')(T));
    m.name = 'park-church-light'; m.castShadow = m.receiveShadow = false; m.renderOrder = 1;
    this.k.extras.push(m); nightOnly(this.k);
  }
}

const around = (f, t, y, r, a) => [t + Math.cos(a) * r, y + Math.sin(a) * r];
export function pierced(k, f, y0, y1, holes, { out = .24, back = 0, colour, finish = SURF.BRICK, seg = 10, t0 = -out, t1 = f.L + out, deep = true, face = true, map = (t, y) => [t, y] } = {}) {
  const P = f.at, n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], w = u.map(v => -v), A = tone(k, colour), J = tone(k, colour, .8), D = tone(k, colour, .55), d = out - back, put = (q, uv, cols, m) => lay(k, q, uv.map(v => map(...v)), cols, m, finish);
  const wall = q => face && put(q.map(([t, y]) => P(t, out, y)), q, [A], n), plate = (a, b, c, e) => { if (b - a > .01 && e - c > .01) wall([[a, c], [b, c], [b, e], [a, e]]); };
  let at = t0;
  for (const h of [...holes].sort((a, b) => a.t - b.t)) {
    const a = h.t - h.w, b = h.t + h.w, s = h.y1, arc = h.arch ? Array.from({ length: seg + 1 }, (_, i) => around(f, h.t, s, h.w, Math.PI * (1 - i / seg))) : null, m = seg / 2, rise = h.w * Math.PI / 2, bow = finish === SURF.BRICK ? (Math.round((s + rise) / BRICK[1] - .5) + .5) * BRICK[1] - s : rise;
    plate(at, a, y0, y1); plate(a, b, y0, h.y0);
    if (arc) { wall([[a, y1], ...arc.slice(0, m + 1), [h.t, y1]]); wall([[b, y1], [h.t, y1], ...arc.slice(m)]); }
    else plate(a, b, s, y1);
    if (deep) {
      put([P(a, back, h.y0), P(a, out, h.y0), P(a, out, s), P(a, back, s)], [[a + d, h.y0], [a, h.y0], [a, s], [a + d, s]], [D, J, J, D], u);
      put([P(b, out, h.y0), P(b, back, h.y0), P(b, back, s), P(b, out, s)], [[b, h.y0], [b - d, h.y0], [b - d, s], [b, s]], [J, D, D, J], w);
      if (arc) for (let i = 0; i < seg; i++) {
        const q = Math.PI * (1 - (i + .5) / seg), [c, e] = [arc[i], arc[i + 1]], left = i < m, v = j => s + bow / m * (left ? j : seg - j), x = left ? a : b, z = left ? a + d : b - d;
        put([P(c[0], back, c[1]), P(c[0], out, c[1]), P(e[0], out, e[1]), P(e[0], back, e[1])], [[z, v(i)], [x, v(i)], [x, v(i + 1)], [z, v(i + 1)]], [D, J, J, D], [-Math.cos(q) * u[0], -Math.sin(q), -Math.cos(q) * u[2]]);
      } else if (s < y1 - .01) put([P(a, back, s), P(b, back, s), P(b, out, s), P(a, out, s)], [[a, s + d], [b, s + d], [b, s], [a, s]], [D], [0, -1, 0]);
      if (h.y0 > y0 + .01) put([P(a, back, h.y0), P(b, back, h.y0), P(b, out, h.y0), P(a, out, h.y0)], [[a, h.y0 - d], [b, h.y0 - d], [b, h.y0], [a, h.y0]], [J], [0, 1, 0]);
    }
    at = b;
  }
  plate(at, t1, y0, y1);
}
export function hoop(k, f, t, y, r0, r1, o0, o1, colour, { a0 = 0, a1 = Math.PI, seg = 10, finish = WOOD, inner = true, outer = true } = {}) {
  const clay = finish === SURF.BRICK, sand = finish === SANDSTONE, N0 = clay && !k.lod ? seg * 2 : seg, mean = (r0 + r1) / 2 * (a1 - a0), w = r1 - r0, d = o1 - o0;
  const many = clay ? Math.round(mean / BRICK[1]) * BRICK[1] : sand ? Math.max(3, Math.round(mean / .5)) * .94 : mean, stub = BRICK[0] / 2, ring = clay ? stub * Math.max(1, Math.round(w / stub)) / w : 1;
  const uv = (s, q) => clay ? [q * ring, s * many] : sand ? [s * many, .04 + Math.max(0, Math.min(1, q / w)) * .3] : [r0 + q, 30 + s * many];
  const A = tone(k, colour), D = tone(k, colour, .62), n = [f.n[0], 0, f.n[1]], at = (r, a, o) => { const q = around(f, t, y, r, a); return f.at(q[0], o, q[1]); };
  for (let i = 0; i < N0; i++) {
    const s = i / N0, e = (i + 1) / N0, a = a0 + (a1 - a0) * s, b = a0 + (a1 - a0) * e, m = (a + b) / 2, N = [f.u[0] * Math.cos(m), Math.sin(m), f.u[1] * Math.cos(m)];
    lay(k, [at(r0, a, o1), at(r1, a, o1), at(r1, b, o1), at(r0, b, o1)], [uv(s, 0), uv(s, w), uv(e, w), uv(e, 0)], [A], n, finish);
    if (inner) lay(k, [at(r0, a, o0), at(r0, a, o1), at(r0, b, o1), at(r0, b, o0)], [uv(s, sand ? d : -d), uv(s, 0), uv(e, 0), uv(e, sand ? d : -d)], [D], N.map(v => -v), finish);
    if (outer) lay(k, [at(r1, a, o0), at(r1, a, o1), at(r1, b, o1), at(r1, b, o0)], [uv(s, sand ? w - d : w + d), uv(s, w), uv(e, w), uv(e, sand ? w - d : w + d)], [A], N, finish);
  }
}
const stroke = (k, f, a, b, w, o, colour, finish = WOOD) => {
  const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d) || 1, s = [-d[1] / l * w / 2, d[0] / l * w / 2];
  quad(k, [[a[0] - s[0], a[1] - s[1]], [b[0] - s[0], b[1] - s[1]], [b[0] + s[0], b[1] + s[1]], [a[0] + s[0], a[1] + s[1]]].map(q => f.at(q[0], o, q[1])), [tone(k, colour)], [f.n[0], 0, f.n[1]], finish);
};
export function sash(k, f, t, y0, y1, w, o, { bars = [2, 4], arch = false, win = [.84, .93], gothic = false, id = [0, 1], seed = 1 } = {}) {
  const r = w / 2, q = r * win[0], seg = k.lod ? 6 : k.mobile ? 8 : 10;
  glazed(k, f, [[t - r, y0], [t + r, y0], [t + r, y1], [t - r, y1]], o, { at: [t - r, y0], bay: w, floor: y1 - y0, win, bars, id, seed });
  rim(k, f, t - r, t + r, y0, y1, r - q, (y1 - y0) * (1 - win[1]) / 2, o + .02, TRIM);
  if (!arch) return;
  const n = [f.n[0], 0, f.n[1]];
  hoop(k, f, t, y1, q, r, o, o, TRIM, { seg, inner: false, outer: false });
  glazed(k, f, Array.from({ length: seg + 1 }, (_, i) => around(f, t, y1, q, Math.PI * i / seg)), o, { at: [t - r, y1 - r], bay: w, floor: w, win: [win[0], win[0]], id, seed });
  if (k.lod) return;
  if (gothic) tracery(k, f, t, y1, q, o + .03, bars[0]);
  else {
    for (let i = 1; i < 8; i++) stroke(k, f, [t, y1], around(f, t, y1, q, Math.PI * i / 8), .045, o + .03, TRIM);
    quad(k, Array.from({ length: 5 }, (_, i) => { const p = around(f, t, y1, q * .24, Math.PI * i / 4); return f.at(p[0], o + .05, p[1]); }), [tone(k, TRIM)], n, WOOD);
  }
  stroke(k, f, [t - r, y1], [t + r, y1], .09, o + .05, TRIM);
  stroke(k, f, [t - q, (y0 + y1) / 2], [t + q, (y0 + y1) / 2], .09, o + .03, TRIM);
}
function tracery(k, f, t, y, r, o, bars) {
  for (let i = 1; i <= bars; i++) for (const d of [-1, 1]) {
    const x = (i / (bars + 1) * 2 - 1) * r, end = Math.acos(Math.min(1, (d * x + r) / (2 * r))), at = a => [t + x + d * (r - r * Math.cos(a)), y + r * Math.sin(a)];
    for (let j = 0; j < 4; j++) stroke(k, f, at(end * j / 4), at(end * (j + 1) / 4), .045, o, TRIM);
  }
}
export function panes(k, f, t, y0, y1, w, o, cols, rows) {
  for (let i = 1; i <= cols; i++) { const x = t - w + 2 * w * i / (cols + 1); stroke(k, f, [x, y0], [x, y1], .05, o, TRIM); }
  for (let i = 1; i <= rows + 1; i++) { const y = y0 + (y1 - y0) * i / (rows + 1); stroke(k, f, [t - w, y], [t + w, y], .05, o, TRIM); }
  tracery(k, f, t, y1, w, o, cols);
}
export function lintel(k, f, t, y, w, h, o, colour) {
  const n = [f.n[0], 0, f.n[1]], p = o + (k.lod ? .12 : .05), A = tone(k, colour), D = tone(k, colour, .6), e = w + h * .32, P = (x, v, d) => f.at(t + x, d, v), i = Math.floor(pick(t, y, f.L) * 40), uv = (x, v) => [(i + .03 + (x + e) / (2 * e) * .94) * .94, .04 + v * .3];
  lay(k, [P(-w, y, p), P(w, y, p), P(e, y + h, p), P(-e, y + h, p)], [uv(-w, 0), uv(w, 0), uv(e, 1), uv(-e, 1)], [A], n, SANDSTONE);
  if (k.lod) return;
  lay(k, [P(-w, y, o - .1), P(w, y, o - .1), P(w, y, p), P(-w, y, p)], [uv(-w, .5), uv(w, .5), uv(w, 0), uv(-w, 0)], [D], [0, -1, 0], SANDSTONE);
  for (const s of [-1, 1]) lay(k, [P(s * w, y, o), P(s * w, y, p), P(s * e, y + h, p), P(s * e, y + h, o)], [uv(s * w * .9, 0), uv(s * w, 0), uv(s * e, 1), uv(s * e * .9, 1)], [tone(k, colour, .85)], [f.u[0] * s, -.4, f.u[1] * s], SANDSTONE);
}
export function doors(k, f, t, y0, y1, w, o) {
  const C = '#cfc7b6', h = y1 - y0;
  cut(k, f, t - w / 2, t + w / 2, y0, y1, 0, o + .03, C, { finish: WOOD });
  if (k.lod) return;
  stroke(k, f, [t, y0], [t, y1], .03, o + .06, '#6f6a60');
  for (const s of [-1, 1]) for (const [a, b] of [[.08, .4], [.46, .68], [.74, .94]]) panel(k, f, t + s * (s < 0 ? .44 : .07) * w, t + s * (s < 0 ? .07 : .44) * w, y0 + a * h, y0 + b * h, o + .055, C);
  cut(k, f, t + .05, t + .1, y0 + h * .44, y0 + h * .52, o + .03, o + .1, IRON, { finish: SURF.IRON });
}
function panel(k, f, a, b, y0, y1, o, c) {
  const n = [f.n[0], 0, f.n[1]], e = Math.min(.05, (b - a) * .18), Q = [[a, y0], [b, y0], [b, y1], [a, y1]], I = [[a + e, y0 + e], [b - e, y0 + e], [b - e, y1 - e], [a + e, y1 - e]], P = ([t, y], d) => f.at(t, o + d, y), uv = ([t, y]) => [t, y - y0 + 30];
  lay(k, I.map(q => P(q, 0)), I.map(uv), [tone(k, c, .95)], n, WOOD);
  [[.9, [0, 1, 0]], [.66, [-1, 0, 0]], [.6, [0, -1, 0]], [.9, [1, 0, 0]]].forEach(([m, d], i) => { const j = (i + 1) % 4; lay(k, [P(Q[i], .004), P(Q[j], .004), P(I[j], 0), P(I[i], 0)], [uv(Q[i]), uv(Q[j]), uv(I[j]), uv(I[i])], [tone(k, c, m)], [n[0] + f.u[0] * d[0] * .6, d[1] * .6, n[2] + f.u[1] * d[0] * .6], WOOD); });
}

const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], WIDE = { I: .1, V: .2, X: .2 }, LINES = { I: [[0, 0]], V: [[-.075, 0], [.075, 0]], X: [[-.075, .075], [.075, -.075]] };
export function clock(k, f, t, y, o) {
  const far = k.lod > 0, step = far ? .09 : .03, seg = far ? 12 : k.mobile ? 16 : 28, R = 1.1, n = [f.n[0], 0, f.n[1]], face = Array.from({ length: seg }, (_, i) => { const q = around(f, t, y, R + .02, i / seg * Math.PI * 2); return f.at(q[0], o + step, q[1]); });
  quad(k, face, [tone(k, DIAL)], n, SURF.PAINT);
  hoop(k, f, t, y, R, 1.42, o, o + .2, WHITE, { a1: Math.PI * 2, seg, inner: !far, outer: !far });
  for (const [x, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const a = t + x * 1.5, b = y + v * 1.5, h = x ? .27 : .22, g = x ? .22 : .27; cut(k, f, a - h, a + h, b - g, b + g, o, o + .28, WHITE, { finish: WOOD }); }
  const top = o + step * 2, polar = (i, x, r) => { const a = i * Math.PI / 6; return [t + Math.sin(a) * r + Math.cos(a) * x, y + Math.cos(a) * r - Math.sin(a) * x]; };
  ROMAN.forEach((s, i) => {
    if (far) { stroke(k, f, polar(i, 0, .66), polar(i, 0, .98), i % 3 ? .14 : .22, top, GOLD, LEAD); return; }
    let x = -[...s].reduce((q, c) => q + WIDE[c], 0) / 2;
    for (const c of s) { const m = x + WIDE[c] / 2; for (const [a, b] of LINES[c]) stroke(k, f, polar(i, m + a, .99), polar(i, m + b, .67), .046, top, GOLD, LEAD); x += WIDE[c]; }
  });
  if (!far && !k.mobile) for (let i = 0; i < 24; i++) stroke(k, f, polar(i / 2, 0, 1.04), polar((i + 1) / 2, 0, 1.04), .035, top, GOLD, LEAD);
  for (const [i, r, w] of [[10.2, .55, .12], [2.1, .9, .085]]) { const a = polar(i, 0, -.22), b = polar(i, 0, r), c = polar(i, w, .12), d = polar(i, -w, .12); quad(k, [a, c, b, d].map(q => f.at(q[0], top + step * (w > .1 ? 1 : 2), q[1])), [tone(k, GOLD)], n, LEAD); }
}
export function lug(k, x, z, n, w, d, y0, y1, colour) {
  const t = [n[1], -n[0]], i = .96 + .08 * pick(x, z), A = tone(k, colour, .84 * i), B = tone(k, colour, .7 * i), D = tone(k, colour, .5 * i), P = (s, o, y) => [x + t[0] * s + n[0] * o, y, z + t[1] * s + n[1] * o], h = w / 2, e = d / 2;
  quad(k, [P(-h, e, y0), P(h, e, y0), P(h, e, y1), P(-h, e, y1)], [A, A, B, B], [n[0], 0, n[1]], WOOD);
  for (const s of [-1, 1]) quad(k, [P(s * h, -e, y0), P(s * h, e, y0), P(s * h, e, y1), P(s * h, -e, y1)], [D, A, B, D], [t[0] * s, 0, t[1] * s], WOOD);
  quad(k, [P(-h, -e, y0), P(h, -e, y0), P(h, e, y0), P(-h, e, y0)], [D], [0, -1, 0], WOOD);
}
export function gutter(k, f, t, o, y0, y1, colour = '#7a6454') {
  const [x, z] = f.p(t, o);
  k.cyl(x, z, .075, .075, y0, y1, colour, { seg: 6, cap: false, finish: LEAD });
  if (k.lod) return;
  cut(k, f, t - .2, t + .2, y1 - .5, y1, o - .16, o + .14, colour, { finish: LEAD });
  for (let y = y0 + 1.2; y < y1 - .8; y += 2.9) k.cyl(x, z, .098, .098, y, y + .07, colour, { seg: 6, finish: LEAD });
}
export function palladian(k, f, s, { back, spring }) {
  const near = !k.lod, e = near ? .03 : .09, o = { finish: WOOD };
  cut(k, f, s - 2.1, s + 2.1, spring - 3.85, spring - .35, back, back + e, TRIM, { ...o, top: false, bottom: false, left: false, right: false, lo: .9, hi: .74 });
  for (const x of [-1.42, 1.42]) sash(k, f, s + x, spring - 3.7, spring - .45, .78, back + e * 2, { bars: [2, 6], id: [3, 2] });
  sash(k, f, s, spring - 3.7, spring, 1.56, back + e * 2, { bars: [3, 7], arch: true, id: [3, 2] });
  for (const x of [-1, 1]) { const a = s + Math.min(x * .84, x * 2.16), b = a + 1.32; cut(k, f, a, b, spring - .4, spring - .1, back, back + .38, WHITE, { ...o, hi: .86 }); cut(k, f, a - .04, b + .04, spring - .1, spring, back, back + .45, WHITE, o); }
  hoop(k, f, s, spring, .78, 1.02, back, back + .34, WHITE, { seg: near ? 10 : 6 });
  if (near) hoop(k, f, s, spring, 1.02, 1.08, back, back + .39, WHITE, { seg: 10, inner: false });
  for (const x of [-2, -.92, .92, 2]) {
    const [a, c] = f.p(s + x, back + .24);
    pillar(k, a, c, f.n, .13, spring - 3.7, spring - .6, WHITE, { seg: near ? 10 : 5, base: .1, neck: .2 });
    if (near) cut(k, f, s + x - .2, s + x + .2, spring - .6, spring - .4, back + .04, back + .42, WHITE, o);
  }
  cut(k, f, s - 2.35, s + 2.35, spring - 4.2, spring - 3.85, back, .42, STONE, { finish: SANDSTONE });
}

export function entrance(k, f, s, { face, back }) {
  const near = !k.lod, P = f.at, n = [f.n[0], 0, f.n[1]], W = { finish: WOOD }, G = { finish: SURF.GRANITE }, I = { finish: SURF.IRON }, top = 1.66;
  cut(k, f, s - 1.25, s + 1.25, top, 4.7, back - .1, back, TRIM, { ...W, top: false, bottom: false, left: false, right: false, hi: .72 });
  sash(k, f, s, 3.98, 4.66, 2.3, back + .04, { bars: [5, 1], id: [3, 3] });
  for (const x of [-1, 1]) {
    const a = s + Math.min(x * .03, x * 1.17), b = a + 1.14, D = '#ddd8ca';
    cut(k, f, a, b, top, 3.92, back, back + .1, D, W);
    if (near) { for (const [c, d] of [[1.8, 2.4], [2.52, 3.12], [3.24, 3.8]]) for (const q of [.1, .6]) panel(k, f, a + q, a + q + .44, c, d, back + .12, D); cut(k, f, s + x * .12 - .025, s + x * .12 + .025, 2.66, 2.94, back + .1, back + .17, '#a8843c', { finish: SURF.BRASS }); }
  }
  cut(k, f, s - 2.15, s + 2.15, 4.75, 5.25, face, 1.75, WHITE, { ...W, hi: .8, under: .62 });
  cut(k, f, s - 2.35, s + 2.35, 5.25, 5.42, face, 1.98, CORNICE, { ...W, lo: .92 });
  const run = Math.hypot(1.98 - face, .98), wing = Math.hypot(.45, .98), H = tone(k, HOOD), E = [P(s - 2.35, 1.98, 5.42), P(s + 2.35, 1.98, 5.42), P(s + 1.9, face, 6.4), P(s - 1.9, face, 6.4)];
  lay(k, E, [[0, 0], [4.7, 0], [4.25, run], [.45, run]], [H], [f.n[0] * .98, 1.98 - face, f.n[1] * .98], LEAD);
  for (const x of [-1, 1]) lay(k, [P(s + x * 2.35, 1.98, 5.42), P(s + x * 2.35, face, 5.42), P(s + x * 1.9, face, 6.4)], [[0, 0], [1.8, 0], [1.8, wing]], [tone(k, HOOD, .8)], [f.u[0] * x * .98, .45, f.u[1] * x * .98], LEAD);
  if (near) {
    for (let i = 0; i < 11; i++) { const q = i / 5 - 1; beam(k, P(s + q * 2.33, 1.97, 5.44), P(s + q * 1.9, face + .02, 6.42), .05, SEAMS, { finish: LEAD }); }
    cut(k, f, s - 2.38, s + 2.38, 5.4, 5.46, face, 2.02, SEAMS, { finish: LEAD });
    cut(k, f, s - 1.95, s + 1.95, 6.36, 6.52, face - .02, face + .04, GREYLEAD, { finish: LEAD });
    for (let i = 0; i < 15; i++) { const [x, z] = f.p(s - 2.03 + i * .29, 1.84); lug(k, x, z, f.n, .15, .2, 5.1, 5.25, WHITE); }
  }
  for (const x of [-1.9, -1.45, 1.45, 1.9]) {
    const [a, c] = f.p(s + x, 1.5);
    pillar(k, a, c, f.n, .17, top + .08, 4.6, WHITE, { seg: near ? 12 : 5, base: .14, neck: .24 });
    if (near) for (const [u, v, r] of [[top, top + .08, .24], [4.6, 4.75, .21]]) cut(k, f, s + x - r, s + x + r, u, v, 1.5 - r, 1.5 + r, WHITE, { ...W, rear: true });
  }
  for (let i = 0; i < 10; i++) {
    const a = s - 2.75 - i * .08, b = s + 2.75 + i * .08, y = top - i * .166, o = 1.8 + i * .25, from = i ? o - .32 : face, m = .95 + .1 * pick(i, 3);
    cut(k, f, a, b, y - .166, y, from, o, GRANITE, { ...G, bottom: false, lo: .82 * m, hi: m });
    if (near) cut(k, f, a + .03, b - .03, -1.4, y - .166, i ? face + 1.5 : face, o - .02, GRANITE, { ...G, bottom: false, top: false, lo: .74, hi: .86 });
  }
  if (!near) { cut(k, f, s - 2.75, s + 2.75, -1.4, 0, face, 4, GRANITE, { ...G, bottom: false }); return; }
  const bar = (a, b, r = .06) => beam(k, a, b, r, IRON, I), far = 1.8 + 9 * .25;
  for (const x of [-2.55, -.85, .85, 2.55]) {
    bar(P(s + x, 1.85, top + .95), P(s + x, far, .98)); bar(P(s + x, 1.85, top), P(s + x, 1.85, top + .95)); bar(P(s + x, far, 0), P(s + x, far, .98)); bar(P(s + x, 1.85, top + .5), P(s + x, far, .53), .035);
  }
  for (const x of [-1, 1]) {
    const a = s + Math.min(x * 3.55, x * 5.3), b = a + 1.75, rods = 10;
    cut(k, f, a, b, -1, .42, 2.3, 2.55, GRANITE, { ...G, rear: true });
    bar(P(a, 2.42, 1.5), P(b, 2.42, 1.5), .07);
    for (let i = 0; i <= rods; i++) { const [q, z] = f.p(a + 1.75 * i / rods, 2.42); k.box(q, z, .045, .045, .42, 1.62, IRON, I); }
    const m = s + x * 4, h = .62;
    cut(k, f, m - h, m + h, 2.5, 4.5, face, face + .16, WHITE, W);
    quad(k, [[-h + .12, 2.66], [h - .12, 2.66], [h - .12, 4.36], [-h + .12, 4.36]].map(q => P(m + q[0], face + .19, q[1])), [tone(k, '#22302c')], n, SURF.PAINT);
    for (let i = 0; i < 6; i++) { const e = i % 2 ? .34 : .44; quad(k, [[-e, 4.12 - i * .27], [e, 4.12 - i * .27], [e, 4.2 - i * .27], [-e, 4.2 - i * .27]].map(q => P(m + q[0], face + .215, q[1])), [tone(k, '#cfc59f')], n, LEAD); }
    hoop(k, f, m, 4.5, 0, h, face, face + .16, WHITE, { seg: 6, inner: false });
    const [c, d] = f.p(s + x * 2.35, 1.35);
    k.cyl(c, d, .2, .24, top, top + .42, '#3a3f3b', { seg: 8, finish: SURF.IRON });
    for (let i = 0; i < 3; i++) k.cyl(c, d, .26 - i * .06, .1 - i * .02, top + .42 + i * .46, top + .96 + i * .46, '#2c4a26', { seg: 7, finish: SURF.SHRUB });
    const l = P(s + x * .95, 1.25, 4.22);
    k.cyl(l[0], l[2], .11, .15, 4.04, 4.4, '#f1e4c6', { seg: 6 }); k.cyl(l[0], l[2], .17, .02, 4.4, 4.58, IRON, { seg: 6, cap: false, ...I }); k.cyl(l[0], l[2], .02, .02, 4.52, 4.75, IRON, { seg: 5, cap: false, ...I });
  }
  cut(k, f, s - 4.9, s - 3.75, .5, 1.95, 2.62, 2.7, '#1d2b38', { rear: true, finish: SURF.PAINT });
  for (const x of [-4.84, -3.87]) cut(k, f, s + x, s + x + .06, -.6, .5, 2.63, 2.69, IRON, { ...I, rear: true, top: false, bottom: false });
  for (let i = 0; i < 3; i++) quad(k, [[-4.72, 1.6 - i * .32], [-3.93, 1.6 - i * .32], [-3.93, 1.72 - i * .32], [-4.72, 1.72 - i * .32]].map(q => P(s + q[0], 2.72, q[1])), [tone(k, '#d9cfae')], n, 0);
}
export const stoop = (f, s) => [[-2.75, 2.75, 0, 1.8], ...Array.from({ length: 9 }, (_, i) => [-2.83 - i * .08, 2.83 + i * .08, 1.55 + i * .25, 2.05 + i * .25]), [-5.3, -3.55, 2.3, 2.55], [3.55, 5.3, 2.3, 2.55], [-4.9, -3.75, 2.6, 2.72]].map(([a, b, c, d]) => [f.p(s + a, c), f.p(s + b, c), f.p(s + b, d), f.p(s + a, d), f.p(s + a, c)]);
export const lanterns = (f, s) => [-1, 1].map(x => f.at(s + x * .95, 1.25, 4.22));
export { WHITE, TRIM, STONE, GRANITE, LAMP, IRON, CORNICE, GREYLEAD };
