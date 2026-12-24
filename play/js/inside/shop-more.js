import { words, PI } from './shop-kit.js';

const { sin, cos, hypot } = Math;
export const L = -PI / 2, R = PI / 2, F = PI;
export const wood = { kind: 'wood', gloss: .4 }, steel = { kind: 'metal', gloss: .7 }, soft = { kind: 'fabric' };

export function loft(k, rings, col, o = {}) {
  const n = o.n || 14, r = k.r, row = [], M = rings.length;
  rings.forEach(([x, y, z, rx, ry], j) => {
    const p = rings[Math.max(0, j - 1)], q = rings[Math.min(M - 1, j + 1)], dz = q[2] - p[2] || 1e-3, slope = -((q[3] + q[4]) - (p[3] + p[4])) / 2 / dz;
    for (let i = 0; i <= n; i++) { const a = i / n * PI * 2, c = cos(a), s = sin(a), nx = c / Math.max(rx, .001), ny = s / Math.max(ry, .001), l = hypot(nx, ny) || 1, m = hypot(1, slope), [t, kv] = k.style(typeof col === 'function' ? col(j / (M - 1), a) : col, o); row.push(r.vertex(k.P([x + c * rx, y + s * ry, z]), k.N([nx / l / m, ny / l / m, slope / m]), i / n, j / M, t, kv)); }
  });
  for (let j = 0; j < M - 1; j++) for (let i = 0; i < n; i++) { const a = row[j * (n + 1) + i], b = a + 1, e = a + n + 1, f = e + 1; rings[j + 1][2] > rings[j][2] ? r.i.push(a, b, f, a, f, e) : r.i.push(a, f, b, a, e, f); }
}
export function rack(k, x, z, len, rot, inks, o = {}) {
  k.at(x, 0, z, rot, () => {
    const h = o.h || 1.5; for (const s of [-1, 1]) { k.tube([s * len / 2, 0, 0], [s * len / 2, h, 0], .014, '#c9a24c', { ...steel, n: 6 }); k.tube([s * len / 2, .02, -.22], [s * len / 2, .02, .22], .014, '#c9a24c', { ...steel, n: 6 }); } k.tube([-len / 2, h, 0], [len / 2, h, 0], .014, '#c9a24c', { ...steel, n: 6 });
    const N = Math.floor(len / .085); for (let i = 0; i < N; i++) { const X = -len / 2 + .07 + i * (len - .14) / (N - 1), c = inks[i * 7 % inks.length], L2 = .62 + i * 13 % 5 * .07, a = .02; k.quad([X - a, h - .1, -.2], [X - a, h - .1, .2], [X - a, h - .04, .03], [X - a, h - .04, -.03], c, { ...soft, seg: 2 }); k.box(X, h - .1 - L2, 0, .045, L2, .4 - i % 3 * .05, c, { ...soft, seg: .4, bottom: true }); k.box(X, h - .1, 0, .04, .05, .22, c, { ...soft, seg: 1 }); k.tube([X, h - .05, 0], [X, h + .02, 0], .004, '#c9ced2', { n: 3, seg: 9 }); }
    k.block(-len / 2, -.22, len / 2, .22, 0, h);
  });
}
export function doll(k, x, z, rot, top, low, o = {}) {
  k.at(x, o.y || 0, z, rot, () => {
    const skin = o.skin || '#d9cbb8'; k.lathe(0, 0, 0, [[.2, 0], [.19, .02], [.02, .03], [.02, .1]], '#c9ced2', { ...steel, n: 18 });
    for (const s of [-1, 1]) k.lathe(s * .085, .06, 0, [[.05, 0], [.055, .06], [.058, .4], [.075, .5], [.09, .8], [.1, .88]], low, { ...soft, n: 10, smooth: true, seg: .3 });
    k.at(0, .88, 0, 0, () => { const p = [[.165, 0], [.17, .08], [.15, .2], [.185, .4], [.2, .5], [.14, .58], [.055, .61]]; for (let j = 0; j < p.length - 1; j++) for (let i = 0; i < 14; i++) { const q = (r, y, t) => [cos(t) * r, y, sin(t) * r * .62], a = i / 14 * PI * 2, b = (i + 1) / 14 * PI * 2, mid = [cos((a + b) / 2) * 9, p[j][1] + .4, sin((a + b) / 2) * 9]; k.quad(q(p[j][0], p[j][1], a), q(p[j][0], p[j][1], b), q(p[j + 1][0], p[j + 1][1], b), q(p[j + 1][0], p[j + 1][1], a), top, { ...soft, seg: 1, toward: mid }); } });
    k.lathe(0, 1.48, 0, [[.05, 0], [.045, .08]], skin, { n: 10 }); k.sphere(0, 1.66, 0, .1, skin, { squash: 1.25, gloss: .3, n: 14 });
    const arm = o.arm || 0; for (const s of [-1, 1]) { const e = s > 0 && arm ? [s * .34, 1.5, -.12] : [s * .27, 1.13, .02], h = s > 0 && arm ? [s * .28, 1.75, -.16] : [s * .26, .86, -.1]; k.tube([s * .19, 1.4, 0], e, .045, top, { ...soft, n: 8, seg: .3 }); k.tube(e, h, .036, o.bare ? skin : top, { ...soft, n: 8, seg: .3 }); k.sphere(h[0], h[1] - .03, h[2], .035, skin, { rings: 5, n: 7 }); }
    k.post(0, 0, .2, 0, 1.7);
  });
}
export function guitar(k, x, y, z, rot, col, o = {}) {
  k.at(x, y, z, rot, () => { const el = o.electric, c = '#2a1a10'; for (const [Y, r] of [[0, .17], [.2, .13]]) { k.lathe(0, Y, 0, [[0, 0]], col); const N = 16; for (let i = 0; i < N; i++) { const a = i / N * PI * 2, b = (i + 1) / N * PI * 2, d = el ? .045 : .09; k.quad([cos(a) * r, Y + sin(a) * r, d], [cos(b) * r, Y + sin(b) * r, d], [0, Y, d], [0, Y, d], col, { gloss: .8, seg: 1, n: [0, 0, 1] }); k.quad([cos(a) * r, Y + sin(a) * r, 0], [cos(b) * r, Y + sin(b) * r, 0], [cos(b) * r, Y + sin(b) * r, d], [cos(a) * r, Y + sin(a) * r, d], c, { gloss: .5, seg: 1, toward: [cos(a) * 9, Y + sin(a) * 9, 0] }); } } k.box(0, .3, .06, .05, .5, .03, c, wood); k.box(0, .8, .06, .075, .14, .02, el ? col : c, wood); if (el) k.box(0, .02, .05, .12, .05, .012, '#1b1816'); else k.quad([-.05, .06, .095], [.05, .06, .095], [.05, .16, .095], [-.05, .16, .095], '#140c07', { n: [0, 0, 1] }); for (let i = 0; i < 3; i++) k.tube([-.012 + i * .012, -.08, el ? .062 : .1], [-.012 + i * .012, .8, .082], .0015, '#e9e4d8', { n: 3, seg: 9 }); });
}
export function glasscase(k, x, z, rot, len, o = {}) {
  const h = o.h || 1, d = o.d || .55, frame = o.col || '#6b4526', low = o.low ?? .42;
  k.at(x, 0, z, rot, () => {
    k.box(0, 0, 0, len, low, d, frame, { ...wood }); k.quad([-len / 2, low + .002, d / 2], [len / 2, low + .002, d / 2], [len / 2, low + .002, -d / 2], [-len / 2, low + .002, -d / 2], o.felt || '#23395f', { ...soft, n: [0, 1, 0] });
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * (len / 2 - .015), low, b * (d / 2 - .015), .03, h - low, .03, '#c9a24c', { ...steel, seg: 1 }); for (const b of [-1, 1]) k.box(0, h - .025, b * (d / 2 - .015), len, .025, .03, '#c9a24c', { ...steel, seg: 1, bottom: true }); for (const a of [-1, 1]) k.box(a * (len / 2 - .015), h - .025, 0, .03, .025, d, '#c9a24c', { ...steel, seg: 1, bottom: true });
    k.quad([-len / 2, low, -d / 2 + .01], [len / 2, low, -d / 2 + .01], [len / 2, h, -d / 2 + .01], [-len / 2, h, -d / 2 + .01], frame, { ...wood, n: [0, 0, 1] });
    k.pane([-len / 2, low, d / 2], [len / 2, low, d / 2], [len / 2, h, d / 2], [-len / 2, h, d / 2], { op: .1 }); k.pane([-len / 2, h, d / 2], [len / 2, h, d / 2], [len / 2, h, -d / 2], [-len / 2, h, -d / 2], { op: .14 });
    k.box(0, h - .04, d / 2 - .06, len - .1, .012, .02, '#fff2d0', { glow: 3, seg: .5 }); k.light(0, h - .08, d / 2 - .1, { power: o.power ?? 2.2 * len, col: '#fff0d0', r: .1 });
    k.block(-len / 2, -d / 2, len / 2, d / 2, 0, h); o.fill?.(low + .004, h);
  });
}
export const tag = (g, w, h, t, col = '#b3261c') => { g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); words(g, t, w / 2, h / 2, h * .7, col, { font: 'hand', max: w * .92 }); };
