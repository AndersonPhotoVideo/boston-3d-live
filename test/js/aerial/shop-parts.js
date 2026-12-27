import { SURF, beam } from './kit.js';
import { front, xyz, pane, face, sideFace } from './theatres-parts.js';

export { front, xyz, pane, face, sideFace };
export function slab(k, f, s0, s1, d0, d1, y0, y1, colour, { finish = 0, metal = false, bottom = false } = {}) {
  const P = (s, d, y) => xyz(f, s, d, y), n = (s, d) => [f.u[0] * s + f.n[0] * d, 0, f.u[1] * s + f.n[1] * d];
  k.poly([P(s0, d1, y0), P(s1, d1, y0), P(s1, d1, y1), P(s0, d1, y1)], colour, finish, n(0, 1), metal);
  k.poly([P(s0, d0, y1), P(s1, d0, y1), P(s1, d1, y1), P(s0, d1, y1)], colour, finish, [0, 1, 0], metal);
  if (d1 - d0 > .03) for (const [s, g] of [[s0, -1], [s1, 1]]) k.poly([P(s, d0, y0), P(s, d1, y0), P(s, d1, y1), P(s, d0, y1)], colour, finish, n(g, 0), metal);
  if (d0 !== 0) k.poly([P(s1, d0, y0), P(s0, d0, y0), P(s0, d0, y1), P(s1, d0, y1)], colour, finish, n(0, -1), metal);
  if (bottom) k.poly([P(s0, d0, y0), P(s1, d0, y0), P(s1, d1, y0), P(s0, d1, y0)], colour, finish, [0, -1, 0], metal);
}
export const letters = (string, ink, { edge = null, font = '900 # "Arial Black", Arial, sans-serif', back = null, size = .92, stretch = 1.6, at = .54 } = {}) => (c, w, h) => {
  c.clearRect(0, 0, w, h);
  if (back) { c.fillStyle = back; c.fillRect(0, 0, w, h); }
  c.font = font.replace('#', `${h * size}px`); c.textAlign = 'center'; c.textBaseline = 'middle';
  const s = Math.min(stretch, w * .95 / c.measureText(string).width);
  c.save(); c.translate(w / 2, h * at); c.scale(s, Math.min(1, s * 1.5));
  if (edge) { c.lineWidth = h * .1; c.strokeStyle = edge; c.lineJoin = 'round'; c.strokeText(string, 0, 0); }
  c.fillStyle = ink; c.fillText(string, 0, 0); c.restore();
};
export const stack = (string, ink, back, { font = '700 # Georgia, serif', edge = null } = {}) => (c, w, h) => {
  c.fillStyle = back; c.fillRect(0, 0, w, h);
  const step = h / (string.length + .6);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink;
  [...string].forEach((q, i) => {
    c.font = font.replace('#', `${Math.min(w * .86, step * 1.02) * (q === q.toLowerCase() ? .8 : 1)}px`);
    if (edge) { c.lineWidth = w * .07; c.strokeStyle = edge; c.strokeText(q, w / 2, step * (i + .85)); }
    c.fillText(q, w / 2, step * (i + .85));
  });
};
export function glass(k, f, s0, s1, y0, y1, cols, rows, { frame = '#2a2b2c', pane: colour = '#2f3a42', w = .07, d = .02, out = .09 } = {}) {
  pane(k, f, s0, s1, y0, y1, colour, { d });
  if (k.lod === 2) return;
  const n = k.lod ? 1 : cols, m = k.lod ? 1 : rows;
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; slab(k, f, s - w / 2, s + w / 2, 0, out, y0, y1, frame); }
  for (let j = 0; j <= m; j++) { const y = y0 + (y1 - y0) * j / m; slab(k, f, s0, s1, 0, out, y - w / 2, y + w / 2, frame); }
}
export function awning(k, f, s0, s1, y0, y1, out, colour, { stripe = null, valance = .22 } = {}) {
  const P = (s, d, y) => xyz(f, s, d, y), up = [f.n[0] * (y1 - y0), out, f.n[1] * (y1 - y0)], N = [f.n[0], 0, f.n[1]];
  const strip = (a, b, c) => { k.poly([P(a, out, y0), P(b, out, y0), P(b, .02, y1), P(a, .02, y1)], c, 0, up); if (valance) k.poly([P(a, out, y0 - valance), P(b, out, y0 - valance), P(b, out, y0), P(a, out, y0)], c, 0, N); };
  if (stripe) { const w = Math.min(.5, (s1 - s0) * .2), m = (s0 + s1) / 2; strip(s0, m - w / 2, colour); strip(m - w / 2, m + w / 2, stripe); strip(m + w / 2, s1, colour); } else strip(s0, s1, colour);
  if (k.lod === 2) return;
  for (const [s, g] of [[s0, -1], [s1, 1]]) k.poly([P(s, .02, y0), P(s, out, y0), P(s, .02, y1)], colour, 0, [f.u[0] * g, 0, f.u[1] * g]);
  k.poly([P(s0, .02, y0), P(s1, .02, y0), P(s1, out, y0), P(s0, out, y0)], '#2a2c2a', 0, [0, -1, 0]);
}
export const edges = ring => ring.map((p, i) => front(p, ring[(i + 1) % ring.length]));
export function along(points) {
  const parts = []; let t = 0;
  for (let i = 1; i < points.length; i++) { const f = front(points[i - 1], points[i]); parts.push({ f, t }); t += f.L; }
  return { L: t, at: (s, d = 0) => { const p = parts.findLast(q => q.t <= s + 1e-6) || parts[0]; return p.f.at(s - p.t, d); }, chord(a, b) { return front(this.at(a), this.at(b)); } };
}
export const bollard = (k, x, z, colour = '#4f6f6a', h = 1) => { k.cyl(x, z, .14, .12, 0, h * .84, colour, { seg: 8 }); k.dome(x, z, .15, h * .84, h * .18, colour, { seg: 8, rings: 3 }); };
export function gabled(k, { P, dir }, a, b, c0, c1, y0, eave, peak, axis, { over = .45, ends = [1, 1], roof = '#7d8086', wall = '#a5402f', trim = '#2e2622', finish = SURF.CLAPBOARD } = {}) {
  const Q = axis === 'u' ? (s, t, y) => P(s, t, y) : (s, t, y) => P(t, s, y), n = (s, t) => axis === 'u' ? dir(s, t) : dir(t, s), mid = (c0 + c1) / 2, half = (c1 - c0) / 2, lift = (peak - eave) / half * over;
  for (const [t, g] of [[c0, -1], [c1, 1]]) { const N = n(0, g); k.poly([Q(a, t, y0), Q(b, t, y0), Q(b, t, eave), Q(a, t, eave)], wall, finish, [N[0], 0, N[1]]); }
  for (const [s, g, on] of [[a, -1, ends[0]], [b, 1, ends[1]]]) if (on) { const N = n(g, 0); k.poly([Q(s, c0, y0), Q(s, c1, y0), Q(s, c1, eave), Q(s, mid, peak), Q(s, c0, eave)], wall, finish, [N[0], 0, N[1]]); }
  const A = a - (ends[0] ? over : 0), B = b + (ends[1] ? over : 0);
  for (const [t, g] of [[c0, -1], [c1, 1]]) {
    const N = n(0, g), w = [N[0] * (peak - eave), half, N[1] * (peak - eave)], e = t + g * over;
    k.poly([Q(A, e, eave - lift), Q(B, e, eave - lift), Q(B, mid, peak), Q(A, mid, peak)], roof, SURF.SLATE, w);
    if (k.lod === 2) continue;
    k.poly([Q(A, e, eave - lift - .16), Q(B, e, eave - lift - .16), Q(B, mid, peak - .16), Q(A, mid, peak - .16)], trim, 0, w.map(q => -q));
    k.poly([Q(A, e, eave - lift - .2), Q(B, e, eave - lift - .2), Q(B, e, eave - lift), Q(A, e, eave - lift)], trim, 0, [N[0], 0, N[1]]);
    for (const [s, m, on] of [[A, -1, ends[0]], [B, 1, ends[1]]]) if (on) { const M = n(m, 0); k.poly([Q(s, e, eave - lift - .28), Q(s, mid, peak - .28), Q(s, mid, peak), Q(s, e, eave - lift)], trim, 0, [M[0], 0, M[1]]); }
  }
}
export function bunting(k, f, s0, s1, y0, y1) {
  if (k.lod === 2) return;
  const n = Math.max(1, Math.round((s1 - s0) / 1.75)), w = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const s = s0 + w * (i + .5), y = y0 + (y1 - y0) * (i + .5) / n, N = [f.n[0], 0, f.n[1]], fan = (r, d, c) => { const m = k.lod ? 6 : 10; k.poly([xyz(f, s - r, d, y), ...Array.from({ length: m - 1 }, (_, j) => { const a = Math.PI + Math.PI * (j + 1) / m; return xyz(f, s + Math.cos(a) * r, d, y + Math.sin(a) * r * .8); }), xyz(f, s + r, d, y)], c, 0, N); };
    fan(w * .47, .1, '#26357a'); fan(w * .36, .115, '#eeebe4'); fan(w * .28, .13, '#b62a31'); fan(w * .13, .145, '#26357a');
  }
}
export function plan(O, U, V) {
  const at = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v], rot = Math.atan2(U[1], U[0]);
  return {
    O, U, V, rot, at, P: (u, v, y) => { const [x, z] = at(u, v); return [x, y, z]; }, dir: (u, v) => [U[0] * u + V[0] * v, U[1] * u + V[1] * v], side: (a, b) => front(at(...a), at(...b)),
    box(k, u0, u1, v0, v1, y0, y1, colour, o = {}) { k.box(...at((u0 + u1) / 2, (v0 + v1) / 2), u1 - u0, v1 - v0, y0, y1, colour, { rot, ...o }); }
  };
}
export function sash(k, f, s, y, w, h, { trim = '#8d9c95', frame = '#e9e5d6', pane: colour = '#39444b', cols = 3, rows = 4, sill = null, edge = .11 } = {}) {
  pane(k, f, s - w / 2 - edge, s + w / 2 + edge, y - edge, y + h + edge, trim, { d: .04 });
  glass(k, f, s - w / 2, s + w / 2, y, y + h, cols, rows, { frame, pane: colour, w: .035, d: .05, out: .07 });
  if (k.lod < 2) slab(k, f, s - w / 2, s + w / 2, 0, .1, y + h / 2 - .03, y + h / 2 + .03, frame);
  if (sill && k.lod < 2) slab(k, f, s - w / 2 - .15, s + w / 2 + .15, 0, .14, y - edge - .1, y - edge, sill);
}
export function flag(k, f, s, d, y, h = 1.1, w = 1.9) {
  const out = (a, b, y0, y1, c, m) => k.poly([xyz(f, s, d + a, y0), xyz(f, s, d + b, y0 - .25), xyz(f, s, d + b, y1 - .25), xyz(f, s, d + a, y1)], c, 0, m);
  const side = [f.u[0], 0, f.u[1]], rows = k.lod ? 5 : 13;
  for (const m of [side, side.map(v => -v)]) for (let i = 0; i < rows; i++) out(0, w, y - h * (i + 1) / rows, y - h * i / rows, i % 2 ? '#efece6' : '#b5333a', m);
  for (const g of [-.012, .012]) k.poly([xyz(f, s + g, d, y - h * .54), xyz(f, s + g, d + w * .4, y - h * .54 - .1), xyz(f, s + g, d + w * .4, y - .1), xyz(f, s + g, d, y)], '#2b3a6b', 0, g > 0 ? side : side.map(v => -v));
}
