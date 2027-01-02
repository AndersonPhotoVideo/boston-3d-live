import { ribbon } from './sign-letters.js';

const bend = (cx, cy, rx, ry, from, to) => ({ cx, cy, rx, ry, from, to });
const bowl = bend(.28, .35, .25, .32, 20, 380);
const GLYPHS = {
  M: [.9, [[.05, 0], [.05, 1], [.45, .24], [.85, 1], [.85, 0]]], E: [.6, [[.58, 1], [.05, 1], [.05, 0], [.58, 0]], [[.05, .52], [.5, .52]]],
  G: [.8, [bend(.42, .5, .37, .48, 48, 345), [.78, .46], [.46, .46]]], B: [.66, [[.05, 0], [.05, 1], bend(.34, .76, .24, .24, 90, -90), [.05, .52]], [[.34, .52], bend(.34, .26, .28, .26, 90, -90), [.05, 0]]],
  a: [.6, [bowl], [[.53, .68], [.53, 0]]], d: [.6, [bowl], [[.53, 1], [.53, 0]]], e: [.58, [[.04, .37], [.53, .37], bend(.28, .35, .25, .32, 10, 318)]],
  s: [.48, [bend(.24, .51, .2, .16, 40, 270), bend(.24, .18, .2, .17, 90, -140)]], y: [.56, [[.03, .68], [.28, .02]], [[.53, .68], [.24, -.1], [.05, -.24]]],
  n: [.55, [[.05, 0], [.05, .68]], [[.05, .42], bend(.27, .44, .22, .24, 170, 0), [.49, 0]]], h: [.55, [[.05, 0], [.05, 1]], [[.05, .42], bend(.27, .44, .22, .24, 170, 0), [.49, 0]]],
  m: [.88, [[.05, 0], [.05, .68]], [[.05, .44], bend(.24, .47, .19, .21, 170, 0), [.43, 0]], [[.43, .44], bend(.63, .47, .2, .21, 170, 0), [.83, 0]]],
  r: [.38, [[.05, 0], [.05, .68]], [[.05, .4], bend(.28, .42, .22, .26, 170, 70)]], l: [.14, [[.07, 0], [.07, 1]]], i: [.14, [[.07, 0], [.07, .68]], [[.07, .88], [.07, 1]]],
  g: [.6, [bowl], [[.53, .68], [.53, 0], bend(.28, -.04, .25, .2, 0, -145)]],
};
const trace = (parts, n) => {
  const P = [];
  for (const p of parts) {
    if (Array.isArray(p)) { P.push(p); continue; }
    const count = Math.max(2, Math.ceil(Math.abs(p.to - p.from) / 180 * n));
    for (let i = 0; i <= count; i++) { const a = (p.from + (p.to - p.from) * i / count) * Math.PI / 180; P.push([p.cx + Math.cos(a) * p.rx, p.cy + Math.sin(a) * p.ry]); }
  }
  return P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > .02);
};
const SPACE = .32, GAP = .13;
const wide = text => [...text].reduce((w, c) => w + (c === ' ' ? SPACE : GLYPHS[c][0] + GAP), -GAP);

export function words(k, f, sheet, text, t0, t1, y, colour, { o0 = .04, o1 = .2, weight = .15, side = '#24466f', sides = !k.lod } = {}) {
  const h = (t1 - t0) / wide(text), s = { rect: () => colour, add: (P, n, c) => sheet.poly(P, c, n) }, fine = k.lod || !sides ? 3 : k.mobile ? 4 : 6;
  let t = t0;
  for (const c of text) {
    if (c === ' ') { t += SPACE * h; continue; }
    const [w, ...strokes] = GLYPHS[c];
    strokes.forEach((parts, i) => ribbon({ k, s }, f, trace(parts, fine).map(p => [t + p[0] * h, y + p[1] * h]), weight * h, o0, o1 + i * .004, 'blue', side, { sides }));
    t += (w + GAP) * h;
  }
  return h;
}

export function crest(k, f, sheet, t, y, size, colour, { o0 = .04, o1 = .2 } = {}) {
  const u = size / 10, put = (a, b, c, d) => sheet.poly([f.at(t + a * u, o1, y + c * u), f.at(t + b * u, o1, y + c * u), f.at(t + b * u, o1, y + d * u), f.at(t + a * u, o1, y + d * u)], colour, [f.n[0], 0, f.n[1]]);
  put(.6, 9.4, 0, 1.1); put(0, 10, 7.6, 8.7); put(.8, 9.2, 9, 10);
  for (const a of [1, 3.3, 5.5, 7.8]) put(a, a + 1.2, 1.5, 7.2);
}
