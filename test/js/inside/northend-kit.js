import { words, lines, PI } from './shop-kit.js';
import { wood, steel, soft } from './shop-more.js';

const { sin, cos } = Math;
export const GOLD = '#d2a544', CREAMY = '#fff4dc', SHELL = '#b9742f';

function shellOf(k, rings, col, o = {}) {
  const r = k.r, N = o.n || 4, V = [], W = v => Array.isArray(v) ? v : [v, v];
  rings.forEach(([x, w, h, c], j) => { const p = rings[Math.max(0, j - 1)], q = rings[Math.min(rings.length - 1, j + 1)], tilt = -(W(q[1])[0] - W(p[1])[0]) / (q[0] - p[0] || 1e-3); for (let i = 0; i <= N; i++) { const a = i / N * PI, y = sin(a), z = cos(a), l = Math.hypot(1, tilt), [t, kv] = k.style(c || col, { gloss: .3, ...o }); V.push(r.vertex(k.P([x, y * h, z * w]), k.N([tilt / l, y / l, z / l]), x, a * w, t, kv)); } });
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) { const a = V[j * (N + 1) + i], b = a + 1, e = a + N + 1, f = e + 1; r.i.push(a, e, f, a, f, b); }
}
export function cannoli(k, x, y, z, rot = 0, o = {}) {
  const s = o.s || 1, r = .0165 * s, l = .058 * s, fill = o.fill || CREAMY, n = o.fine ? 7 : 3;
  k.at(x, y, z, rot, () => {
    shellOf(k, [[-l, r * 1.05, r * 2, o.shell || SHELL], [l, r * 1.05, r * 2, o.shell || SHELL]], SHELL, { n });
    if (o.empty) return;
    shellOf(k, [[l - .001, r * .95, r * 1.9], [l + r * .9, r * .3, r * .9]], o.dip || fill, { n }); shellOf(k, [[-l - r * .9, r * .3, r * .9], [-l + .001, r * .95, r * 1.9]], fill, { n });
  });
}
export function pile(k, x, y, z, rot, n, rows, o = {}) {
  k.at(x, y, z, rot, () => { for (let j = 0; j < rows; j++) for (let i = 0; i < n - j; i++) cannoli(k, 0, j * .03, (i - (n - j - 1) / 2) * .041, 0, { ...o, dip: o.dips ? o.dips[(i + j) % o.dips.length] : o.dip }); });
}
export function tray(k, x, y, z, w, d, col = GOLD) { k.box(x, y, z, w, .012, d, col, { ...steel, seg: 1, skip: 'n' }); }
export function lobstertail(k, x, y, z, rot, s = 1) {
  k.at(x, y, z, rot, () => shellOf(k, [[-.062, .012, .02, CREAMY], [-.05, .036, .05, CREAMY], [-.044, .037, .054, '#d79a4e'], [-.02, .032, .046, '#a8622a'], [.0, .029, .042, '#d79a4e'], [.022, .021, .03, '#a8622a'], [.056, .003, .006, '#c98a45']].map(([a, w, h, c]) => [a * s, w * s, h * s, c]), SHELL));
}
const dome = (k, x, y, z, r, h, col, n = 6) => k.lathe(x, y, z, [[r, 0], [r * .8, h * .7], [0, h]], col, { n, seg: 9, smooth: true, gloss: .4 });
export function fruit(k, x, y, z, n, w) { const C = ['#d8452e', '#e8b13a', '#6fa23c', '#e07a2e', '#c23a5a', '#9cbf3f']; for (let i = 0; i < n; i++) for (const q of [-1, 1]) dome(k, x - w / 2 + (i + .5) * w / n, y, z + q * .05, .026, .042, C[(i * 2 + (q > 0 ? 3 : 0)) % 6]); }
export function cookies(k, x, y, z, w, d, ink) { const n = Math.floor(w / .085), m = Math.floor(d / .085), r = k.r; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X = x - w / 2 + (i + .5) * w / n, Z = z - d / 2 + (j + .5) * d / m, [t, kv] = k.style(ink[(i + j * 2) % ink.length], { gloss: .1 }), V = [r.vertex(k.P([X, y + .024, Z]), [0, 1, 0], 0, 0, t, kv)]; for (let q = 0; q < 6; q++) { const a = q / 6 * PI * 2; V.push(r.vertex(k.P([X + cos(a) * .036, y + .004, Z + sin(a) * .036]), k.N([cos(a) * .7, .7, sin(a) * .7]), 0, 0, t, kv)); } for (let q = 0; q < 6; q++) r.i.push(V[0], V[1 + (q + 1) % 6], V[1 + q]); } }
export function cake(k, x, y, z, r, side, top, dot) { k.lathe(x, y, z, [[r * 1.15, 0], [r * 1.15, .006], [0, .007]], '#f3efe2', { n: 16 }); k.cyl(x, y + .008, z, r, r, .075, side, { n: 16, cap: false, seg: 1 }); k.lathe(x, y + .08, z, [[r, 0], [r * .96, .012], [0, .013]], top, { n: 16, gloss: .5 }); if (dot) for (let i = 0; i < 8; i++) k.sphere(x + cos(i * PI / 4) * r * .75, y + .096, z + sin(i * PI / 4) * r * .75, .014, dot, { rings: 4, n: 6 }); }
export function twined(k, x, y, z, rot, o = {}) {
  const w = o.w || .24, d = o.d || .18, h = o.h || .1, c = o.string || '#f6f1e4';
  k.at(x, y, z, rot, () => {
    k.box(0, 0, 0, w, h, d, o.col || '#f7f6f2', { seg: 2, gloss: .15 });
    if (o.band) for (const q of [-1, 1]) k.box(0, h * .18, q * d / 2, w * .86, h * .5, .002, o.band, { seg: 2 });
    if (o.tied === false) return;
    k.box(0, h, 0, w + .004, .003, .004, c, { seg: 2 }); k.box(0, h, 0, .004, .003, d + .004, c, { seg: 2 }); for (const q of [-1, 1]) { k.box(q * w / 2, 0, 0, .003, h, .004, c, { seg: 2 }); k.box(0, 0, q * d / 2, .004, h, .003, c, { seg: 2 }); }
    for (const a of [.5, 2.4]) { const p = [cos(a) * .035, h + .014, sin(a) * .035]; k.tube([0, h + .003, 0], p, .002, c, { n: 3, seg: 9 }); k.tube(p, [p[0] * .3, h + .004, p[2] * 1.3], .002, c, { n: 3, seg: 9 }); }
  });
}
export function stack(k, x, z, y, cols, rows, o = {}) {
  const w = o.w || .24, h = o.h || .1, d = o.d || .18;
  for (let i = 0; i < cols; i++) { const n = rows - (i * 7 % 3 ? 0 : 1), X = x + (i - (cols - 1) / 2) * (w + .015), Z = z + (i % 2) * .012; k.box(X, y, Z, w, n * h, d, o.col || '#f7f6f2', { seg: 2, gloss: .15 }); for (let j = 0; j < n; j++) { const Y = y + j * h, f = (a, b, u, v, c, q) => k.quad([X + a, Y + u, Z + d / 2 + q], [X + b, Y + u, Z + d / 2 + q], [X + b, Y + v, Z + d / 2 + q], [X + a, Y + v, Z + d / 2 + q], c, { n: [0, 0, 1], seg: 2 }); f(-w / 2, w / 2, h - .004, h, '#8f8b84', .001); if (o.band) f(-w * .4, w * .4, h * .22, h * .72, o.band, .0015); if (o.tied) f(-.003, .003, 0, h, '#b9ad92', .003); } }
}
export function spool(k, x, y, z, top, to) { k.tube([x, y + .16, z], [x, top, z], .006, '#3a3632', { n: 4, seg: 9 }); k.box(x, y + .13, z, .2, .03, .03, '#3a3632', { ...steel, seg: 1, bottom: true }); k.lathe(x, y, z, [[.05, 0], [.052, .01], [.022, .13], [0, .13]], '#f3ecd8', { n: 10, ...soft }); k.lathe(x, y, z, [[0, 0], [.05, .001]], '#e6dcc2', { n: 10 }); if (to) k.tube([x + .03, y + .02, z], to, .0022, '#f6f1e4', { n: 3, seg: .7 }); }
export function card(g, w, h, a, b, o = {}) { g.fillStyle = o.bg || '#fffdf4'; g.fillRect(0, 0, w, h); if (o.rim) { g.strokeStyle = o.rim; g.lineWidth = h * .07; g.strokeRect(h * .05, h * .05, w - h * .1, h - h * .1); } words(g, a, w / 2, h * .36, h * .36, o.ink || '#1f2c66', { font: o.font || 'serif', weight: 'bold', max: w * .88 }); if (b) words(g, b, w / 2, h * .74, h * .26, o.ink2 || '#b3261c', { font: 'plain', weight: 'bold', max: w * .88 }); }
export function strip(k, x, y, z, rot, len, list, o = {}) {
  const n = list.length, h = o.h || .085; k.at(x, y, z, rot, () => k.sign([-len / 2, 0, 0], [len / 2, 0, 0], [len / 2, h, 0], [-len / 2, h, 0], [Math.round(len * (o.res || 300)), Math.round(h * (o.res || 300))], (g, W, H) => { g.clearRect(0, 0, W, H); const c = W / n, q = Math.min(c * .84, H * 2.6); list.forEach(([a, b], i) => { g.save(); g.translate(i * c + (c - q) / 2, 0); card(g, q, H, a, b, o); g.restore(); }); }, { clear: true }));
}
export function crooner(g, w, h, i) {
  const s = ['#8a8880', '#77756e', '#96938a', '#6d6a64'][i % 4]; g.fillStyle = '#d9d6cc'; g.fillRect(0, 0, w, h); g.fillStyle = s; g.fillRect(w * .07, h * .06, w * .86, h * .88);
  const man = (x, y, r, coat, hair) => { g.fillStyle = coat; g.beginPath(); g.ellipse(x, y + r * 2.5, r * 1.75, r * 1.7, 0, Math.PI, 0); g.fill(); g.fillStyle = '#d8d4ca'; g.beginPath(); g.moveTo(x - r * .5, y + r); g.lineTo(x + r * .5, y + r); g.lineTo(x, y + r * 2); g.fill(); g.fillStyle = '#cfcabf'; g.beginPath(); g.ellipse(x, y, r * .78, r, 0, 0, 7); g.fill(); g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - r * .45, r * .85, r * .66, 0, Math.PI, 0); g.fill(); g.fillStyle = '#2a2926'; for (const q of [-1, 1]) { g.beginPath(); g.arc(x + q * r * .3, y, r * .08, 0, 7); g.fill(); } g.strokeStyle = '#4a4742'; g.lineWidth = r * .08; g.beginPath(); g.arc(x, y + r * .3, r * .3, .3, 2.84); g.stroke(); };
  g.save(); g.beginPath(); g.rect(w * .07, h * .06, w * .86, h * .88); g.clip(); if (i % 3 === 1) { man(w * .33, h * .42, h * .13, '#2b2a28', '#22211f'); man(w * .67, h * .46, h * .125, '#55524c', '#e4e0d6'); } else if (i % 3 === 2) { for (const [q, c] of [[.24, '#e8e4da'], [.5, '#f1eee6'], [.76, '#e8e4da']]) man(w * q, h * .45, h * .1, c, '#2b2a28'); } else man(w * .5, h * .42, h * .17, '#22211f', '#2f2d2a'); g.restore();
}
export function tin(k, w, d, h, tones, s = .62, skip = () => false) {
  const nx = Math.floor(w / s), nz = Math.floor(d / s), o = { gloss: .6, seg: 9 }, a = s * .44, b = s * .24, y0 = h - .003, y1 = h - .03, N = [[0, -.8, -.6], [.6, -.8, 0], [0, -.8, .6], [-.6, -.8, 0]];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = (i - (nx - 1) / 2) * s, z = -d / 2 + (j - (nz - 1) / 2) * s; if (skip(x, z)) continue;
    const ring = (r, y) => [[x - r, y, z - r], [x + r, y, z - r], [x + r, y, z + r], [x - r, y, z + r]], O = ring(a, y0), I = ring(b, y1);
    for (let q = 0; q < 4; q++) k.quad(O[q], O[(q + 1) % 4], I[(q + 1) % 4], I[q], tones[q % 2 ? 1 : 0], { ...o, n: N[q] });
    k.quad(I[0], I[1], I[2], I[3], tones[2], { ...o, n: [0, -1, 0] });
  }
}
export function bowl(k, x, y, z, col = '#fff0d2', o = {}) { k.lathe(x, y, z, [[0, 0], [.1, .01], [.16, .045], [.185, .09]], col, { n: 16, glow: o.glow || 2.2, smooth: true, seg: 9 }); k.lathe(x, y + .085, z, [[.195, 0], [.195, .02], [.06, .05]], o.rim || '#b98d3e', { ...steel, n: 16, seg: 9 }); k.light(x, y - .12, z, { power: o.power ?? 24, col: o.light || '#ffe2b4', r: .16 }); }
export function espresso(k, x, y, z, rot, col = '#c9ced2') { k.at(x, y, z, rot, () => { k.box(0, 0, 0, .74, .08, .48, '#26221f', { gloss: .4 }); k.box(0, .08, -.1, .74, .42, .28, col, steel); k.box(0, .38, .06, .74, .12, .34, col, { ...steel, bottom: true }); k.box(0, .5, -.02, .8, .025, .46, GOLD, steel); for (const q of [-.2, .2]) { k.cyl(q, .3, .13, .032, .038, .08, '#8f8b84', { ...steel, n: 8 }); k.tube([q, .31, .15], [q, .3, .31], .013, '#1b1816', { n: 6 }); k.lathe(q, .08, .14, [[.022, 0], [.03, .045]], '#fff', { n: 10, gloss: .5 }); } for (let i = 0; i < 6; i++) k.lathe(-.28 + i * .11, .525, 0, [[.03, 0], [.034, .05], [.03, .05], [0, .012]], i % 2 ? '#fff' : '#f0e6d2', { n: 9, gloss: .5 }); k.sphere(.3, .42, .235, .014, '#ff5a3a', { glow: 5, rings: 4, n: 6 }); }); }
export function longcase(k, x, z, rot, len, o = {}) {
  const h = o.h || 1.32, d = o.d || .62, low = o.low ?? .4, c = o.col || '#5a2f1a', lip = o.lip || c, n = o.shelves || 2, step = (h - low - .06) / n;
  k.at(x, 0, z, rot, () => {
    k.box(0, 0, 0, len, low, d, c, wood); k.box(0, 0, d / 2 + .006, len, .09, .012, '#1f1510', { seg: 1 }); const m = Math.max(1, Math.round(len / .8)); for (let i = 0; i < m; i++) k.box(-len / 2 + (i + .5) * len / m, .13, d / 2 + .004, len / m - .12, low - .18, .012, o.panel || '#713e22', { ...wood, seg: 1 });
    k.box(0, h - .05, 0, len + .04, .05, d + .04, lip, { ...wood, gloss: .7, bottom: true, seg: .6 }); for (const a of [-1, 1]) k.box(a * (len / 2 - .02), low, d / 2 - .02, .04, h - low - .05, .04, c, { ...wood, seg: 1 }); for (let i = 1; i < m; i++) k.box(-len / 2 + i * len / m, low, d / 2 - .012, .022, h - low - .05, .02, c, { ...wood, seg: 1 });
    k.quad([-len / 2, low, -d / 2 + .02], [len / 2, low, -d / 2 + .02], [len / 2, h - .05, -d / 2 + .02], [-len / 2, h - .05, -d / 2 + .02], '#efe6d2', { n: [0, 0, 1], gloss: .4 }); for (const a of [-1, 1]) k.quad([a * (len / 2 - .01), low, d / 2], [a * (len / 2 - .01), low, -d / 2], [a * (len / 2 - .01), h - .05, -d / 2], [a * (len / 2 - .01), h - .05, d / 2], '#d9ccb2', { n: [-a, 0, 0] });
    k.pane([-len / 2 + .03, low, d / 2 - .004], [len / 2 - .03, low, d / 2 - .004], [len / 2 - .03, h - .05, d / 2 - .004], [-len / 2 + .03, h - .05, d / 2 - .004], { op: .09 });
    for (let j = 0; j < n; j++) { const y = low + .004 + j * step; k.box(0, y - .012, -.02, len - .05, .014, d - .1, '#f4efe2', { gloss: .6, bottom: true, seg: 1 }); o.fill?.(j, y + .003, step); }
    k.box(0, h - .066, d / 2 - .07, len - .12, .014, .022, '#fff3d6', { glow: 4, seg: .6 }); for (let i = 0; i < m; i += 2) k.light(-len / 2 + (i + .7) * len / m, h - .12, d / 2 - .02, { power: o.power ?? 3.4, col: '#fff0d2', r: .08 });
    k.block(-len / 2, -d / 2, len / 2, d / 2, 0, h);
  });
}
export { words, lines };
