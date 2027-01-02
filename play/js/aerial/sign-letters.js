import { tone, quad } from './cambridge-parts.js';
import { cutout, ellipse } from './corner-parts.js';

const o = (u, v) => [u, v, 1], ROUND = [o(.3, 1), o(0, .76), o(0, .24), o(.3, 0), o(.7, 0), o(1, .24), o(1, .76), o(.7, 1)];
const FONT = {
  A: [.84, [[0, 0], [.5, 1], [1, 0]], [[.17, .34], [.83, .34]]], B: [.72, [[0, 0], [0, 1], o(.95, 1), o(.95, .53), [0, .53]], [[.4, .53], o(1, .53), o(1, 0), [0, 0]]],
  C: [.78, [[1, .78], o(.72, 1), o(.28, 1), o(0, .76), o(0, .24), o(.28, 0), o(.72, 0), [1, .22]]], D: [.78, [[0, 0], [0, 1], o(.6, 1), o(1, .76), o(1, .24), o(.6, 0), [0, 0]]],
  E: [.64, [[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .52], [.86, .52]]], F: [.62, [[1, 1], [0, 1], [0, 0]], [[0, .5], [.84, .5]]],
  G: [.8, [[1, .78], o(.72, 1), o(.28, 1), o(0, .76), o(0, .24), o(.28, 0), o(.72, 0), o(1, .2), [1, .47], [.58, .47]]], H: [.76, [[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .52], [1, .52]]],
  I: [.2, [[.5, 0], [.5, 1]]], J: [.6, [[1, 1], o(1, .1), o(.5, -.06), [0, .22]]], K: [.76, [[0, 0], [0, 1]], [[1, 1], [0, .38]], [[.3, .58], [1, 0]]], L: [.6, [[0, 1], [0, 0], [1, 0]]],
  M: [.94, [[0, 0], [0, 1], [.5, .3], [1, 1], [1, 0]]], N: [.78, [[0, 0], [0, 1], [1, 0], [1, 1]]], O: [.84, [...ROUND, [.3, 1]]], P: [.7, [[0, 0], [0, 1], o(1, 1), o(1, .46), [0, .46]]],
  Q: [.84, [...ROUND, [.3, 1]], [[.6, .28], [1.04, -.08]]], R: [.74, [[0, 0], [0, 1], o(1, 1), o(1, .47), [0, .47]], [[.5, .47], [1, 0]]],
  S: [.7, [[1, .8], o(.72, 1), o(.26, 1), o(0, .84), o(0, .6), o(.3, .53), o(.7, .47), o(1, .4), o(1, .15), o(.74, 0), o(.28, 0), [0, .2]]], T: [.72, [[0, 1], [1, 1]], [[.5, 1], [.5, 0]]],
  U: [.76, [[0, 1], o(0, .2), o(.28, 0), o(.72, 0), o(1, .2), [1, 1]]], V: [.8, [[0, 1], [.5, 0], [1, 1]]], W: [1.12, [[0, 1], [.25, 0], [.5, .8], [.75, 0], [1, 1]]], X: [.78, [[0, 0], [1, 1]], [[0, 1], [1, 0]]],
  Y: [.78, [[0, 1], [.5, .46], [1, 1]], [[.5, .46], [.5, 0]]], Z: [.7, [[0, 1], [1, 1], [0, 0], [1, 0]]], '&': [.82, [[1, 0], [.24, .72], o(.2, 1), o(.66, 1), o(.66, .7), [.1, .36], o(0, 0), o(.66, -.04), [.98, .42]]], "'": [.16, [[.5, 1], [.4, .76]]], '-': [.4, [[0, .48], [1, .48]]], '.': [.16, [[.5, 0], [.5, .05]]],
};
const soft = (P, n) => { if (!n) return P; const Q = []; P.forEach((p, i) => { const a = P[i - 1], b = P[i + 1]; if (!p[2] || !a || !b) { Q.push(p); return; } for (let j = 0; j <= n; j++) { const e = j / n, l = .5, A = [p[0] + (a[0] - p[0]) * l, p[1] + (a[1] - p[1]) * l], B = [p[0] + (b[0] - p[0]) * l, p[1] + (b[1] - p[1]) * l], u = (1 - e) ** 2, v = 2 * e * (1 - e), w = e * e; const q = [A[0] * u + p[0] * v + B[0] * w, A[1] * u + p[1] * v + B[1] * w], z = Q[Q.length - 1]; if (!z || Math.hypot(z[0] - q[0], z[1] - q[1]) > 1e-3) Q.push(q); } }); return Q; };

export function ribbon({ k, s }, f, P, wide, o0, o1, tile, side = '#c9c9c4', { shut = false, sides = k.lod < 1, back = null, trim = null } = {}) {
  const w = i => (Array.isArray(wide) ? wide[i] : wide) / 2, n = P.length, L = [], R = [], face = [f.n[0], 0, f.n[1]], dir = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  P.forEach((p, i) => { const a = i ? dir(P[i - 1], p) : shut ? dir(P[n - 2], p) : null, b = i < n - 1 ? dir(p, P[i + 1]) : shut ? dir(p, P[1]) : null, d = a && b ? [a[0] + b[0], a[1] + b[1]] : a || b, l = Math.hypot(...d) || 1, m = [-d[1] / l, d[0] / l], r = a && b ? Math.max(.45, Math.abs(-a[1] * m[0] + a[0] * m[1])) : 1, h = w(i) / r; L.push([p[0] + m[0] * h, p[1] + m[1] * h]); R.push([p[0] - m[0] * h, p[1] - m[1] * h]); });
  if (trim) for (const q of [...L, ...R]) q[1] = Math.max(trim[0], Math.min(trim[1], q[1]));
  const S = tone(k, side), D = tone(k, side, .7), r = s?.rect(tile), FLAT = { white: '#eeeee8', green: '#00754a', red: '#c8322b', gold: '#d9ab45' };
  for (let i = 0; i + 1 < n; i++) {
    const Z = [R[i], R[i + 1], L[i + 1], L[i]].map(q => f.at(q[0], o1, q[1])); s ? s.add(Z, face, r) : quad(k, Z, [tone(k, FLAT[tile] || side)], face); if (back) quad(k, [L[i], L[i + 1], R[i + 1], R[i]].map(q => f.at(q[0], o0, q[1])), [tone(k, back)], face.map(v => -v));
    if (sides) for (const [A, B, g] of [[R[i], R[i + 1], -1], [L[i], L[i + 1], 1]]) { const d = dir(A, B), u = -d[1] * g, v = d[0] * g; quad(k, [f.at(A[0], o0, A[1]), f.at(B[0], o0, B[1]), f.at(B[0], o1, B[1]), f.at(A[0], o1, A[1])], [D, D, S, S], [f.u[0] * u, v, f.u[1] * u]); }
  }
  if (sides && !shut) for (const [i, j, g] of [[0, 1, -1], [n - 1, n - 2, -1]]) { const d = dir(P[i], P[j]), u = d[0] * g, v = d[1] * g; quad(k, [f.at(L[i][0], o0, L[i][1]), f.at(R[i][0], o0, R[i][1]), f.at(R[i][0], o1, R[i][1]), f.at(L[i][0], o1, L[i][1])], [D, D, S, S], [f.u[0] * u, v, f.u[1] * u]); }
}
export const measure = (str, h, { gap = .15, squeeze = 1, space = .42 } = {}) => [...str].reduce((a, q) => a + (q === ' ' ? space : FONT[q][0] + gap) * h * squeeze, 0) - gap * h * squeeze;
export function letters(F, f, str, mid, y, h, { o0 = .02, o1 = .09, tile = 'white', side, weight = .18, gap = .15, squeeze = 1, space = .42, back = null, trim = false, curve = F.k.lod ? 1 : F.k.mobile ? 2 : 4 } = {}) {
  const w = weight * h; let t = mid - measure(str, h, { gap, squeeze, space }) / 2;
  for (const q of str) { if (q === ' ') { t += space * h * squeeze; continue; } const [W, ...S] = FONT[q], x = W * h * squeeze; S.forEach((P, j) => { const shut = q === 'O' || q === 'Q' && !j; ribbon(F, f, soft(shut ? [...P.slice(0, -1), P[0]] : P, curve).map(p => [t + w / 2 + p[0] * (x - w), y - h / 2 + w / 2 + p[1] * (h - w)]), w, o0, o1 + j * .002, tile, side, { back, shut: false, trim: trim && !'QJ&'.includes(q) ? [y - h / 2, y + h / 2] : null }); }); t += x + gap * h * squeeze; }
}
export function dial(F, f, t, y, r, o1, tile, { n = F.k.lod ? 14 : 26 } = {}) { const P = ellipse(t, y, r, r, n), c = F.s.rect(tile); for (let i = 1; i + 1 < n; i += 2) F.s.add([P[0], P[i], P[i + 1], P[Math.min(n - 1, i + 2)]].map(q => f.at(q[0], o1, q[1])), [f.n[0], 0, f.n[1]], c); }

export function siren(F, f, t, y, r, { o0 = 0, deep = .07, back = false } = {}) {
  const { k } = F, o1 = o0 + deep, q = o1 + r * .05, X = (u, v) => [t + u * r, y + v * r], rb = (P, w, tile = 'white', e = 0) => ribbon(F, f, P.map(p => X(...p)), Array.isArray(w) ? w.map(v => v * r) : w * r, o1, q + e, tile, '#e9ece6');
  cutout(k, f, ellipse(t, y, r, r, k.lod ? 16 : 30), o0, o1 - .004, '#07613f', { back, side: '#054a30' }); dial(F, f, t, y, r * .985, o1, 'green');
  if (k.lod) { rb([[0, .62], [0, -.2]], [.5, .62]); for (const g of [-1, 1]) rb([[g * .36, -.1], [g * .62, -.3], [g * .68, .2], [g * .5, .5]], [.3, .3, .24, .1]); return; }
  rb([[0, .33], [0, .22], [0, .05], [0, -.1], [0, -.17]], [.27, .36, .35, .2, .1]); rb([[-.2, .44], [0, .47], [.2, .44]], .09); for (const g of [-1, 0, 1]) rb([[g * .17, .47], [g * .21, .62 + (g ? 0 : .1)]], [.11, .02]); rb([[0, .78], [0, .9]], [.1, .02]); rb([[0, .78], [0, .71]], [.1, .02]);
  for (const g of [-1, 1]) { rb([[g * .045, .21], [g * .125, .21]], .035, 'green', .004); rb([[g * .25, .42], [g * .31, .2], [g * .27, -.02], [g * .35, -.24], [g * .29, -.46]], [.05, .1, .09, .1, .03]); rb([[g * .36, .4], [g * .43, .18], [g * .39, -.04], [g * .47, -.24], [g * .42, -.44]], [.04, .08, .08, .08, .03]); rb([[g * .2, -.22], [g * .17, -.5], [g * .22, -.8], [g * .36, -.84]], [.12, .2, .16, .05]); rb([[g * .4, -.76], [g * .62, -.52], [g * .7, -.2], [g * .62, .1], [g * .72, .34]], [.06, .2, .2, .16, .04]); rb([[g * .72, .3], [g * .84, .42]], [.06, .02]); rb([[g * .7, .3], [g * .62, .52]], [.08, .03]); for (const [u, v] of [[.62, -.5], [.7, -.3], [.69, -.1], [.64, .08]]) rb([[g * (u - .1), v], [g * (u + .1), v + .05]], .03, 'green', .004); }
  rb([[-.05, .09], [.05, .09]], .03, 'green', .004); rb([[-.1, -.3], [0, -.27], [.1, -.3]], [.1, .16, .1]); rb([[0, -.38], [0, -.86]], [.12, .05]);
}
