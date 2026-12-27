import { SURF, beam } from './kit.js';
import { front, xyz, pane, face, slab, letters, sash, bunting, flag } from './shop-parts.js';

const A = [-430.6, 150.5], B = [-425.9, 142], C = [-417.9, 146.2], D = [-424.3, 155.8], WING = [[-418.2, 146], [-424.6, 142.6], [-417.2, 131.2], [-411.2, 134.9]];
const cream = '#e8dfa6', trim = '#c3b594', blue = '#8fa8a2', roof = '#85868a', board = { blank: true, wall: cream, finish: SURF.CLAPBOARD };
const grow = (r, by) => { const c = r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]); return r.map(p => { const d = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(...d); return [p[0] + d[0] / l * by, p[1] + d[1] / l * by]; }); };

function tavern(k) {
  const body = [A, B, C, D], out = grow(body, .5);
  k.prism(body, 0, 7.2, board, false);
  k.prism(out, 7, 7.3, trim, false); k.cap(out, 7, trim, 0, true); k.pyramid(out, 7.3, 9.7, roof);
  k.prism(WING, 0, 2.9, board, false); k.pitched(WING, 2.9, 5, roof, { gable: cream, gableFinish: SURF.CLAPBOARD, eaves: .25 });
  const M = front(A, D), S = front(D, C), N = front(B, A), wing = front(WING[0], WING[3]);
  k.box(...M.at(1.4, -2.2), .8, .8, 8, 10.4, '#8d5a48', { finish: SURF.BRICK, rot: M.rot });
  if (k.lod === 2) { for (const [f, l] of [[M, [2.9, 4.9, 6.9]], [S, [1.6, 4, 8.4, 10.2]]]) for (const s of l) for (const y of [1, 3.2, 5.4]) if (s < f.L) pane(k, f, s - .45, s + .45, y, y + 1.3, '#4a5359', { d: .04 }); return; }
  for (const f of [M, S]) { slab(k, f, 0, f.L, 0, .1, 0, .45, trim); slab(k, f, 0, .28, 0, .07, .45, 7, trim); slab(k, f, f.L - .28, f.L, 0, .07, .45, 7, trim); }
  const w = { trim: blue, frame: '#d9d3c0', pane: '#3a4247', sill: trim };
  const last = S.L - 1.15, cols = [[M, [1, 3, 4.95, 6.9]], [S, [1.45, 3.55, 7.9, last]]];
  for (const [f, list] of cols) for (const s of list) {
    if (f !== M || s > 1) sash(k, f, s, .95, .9, 1.5, w);
    sash(k, f, s, 3.25, .9, 1.45, w); sash(k, f, s, 5.45, .85, 1.15, w);
  }
  sash(k, S, 5.75, 3.25, .9, 1.45, w); sash(k, S, 5.75, 5.45, .85, 1.15, w);
  for (const [f, list] of [[M, [3, 4.95, 6.9]], [S, [1.45, 3.55]]]) for (const s of list) {
    slab(k, f, s - .62, s + .62, .02, .34, .5, .78, '#d5c7a2');
    if (!k.lod) for (let i = 0; i < 5; i++) k.dome(...f.at(s - .48 + i * .24, .2), .13, .76, .2, i % 2 ? '#c9507a' : '#5d8a3c', { seg: 6, rings: 3 });
  }
  pane(k, M, .5, 1.5, .1, 2.35, trim, { d: .05 }); pane(k, M, .62, 1.38, .1, 2.2, '#2c2a26', { d: .07 });
  const dw = 5.75;
  for (const s of [dw - .95, dw + .95]) slab(k, S, s - .16, s + .16, 0, .5, 0, 2.5, trim);
  slab(k, S, dw - 1.2, dw + 1.2, 0, .62, 2.45, 2.62, trim); pane(k, S, dw - .55, dw + .55, .1, 2.3, '#5a4634', { d: .06 });
  const arc = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * i / 10; return [dw - Math.cos(a) * 1.15, 2.62 + Math.sin(a) * .72]; });
  k.poly(arc.map(([s, y]) => xyz(S, s, .6, y)), trim, 0, [S.n[0], 0, S.n[1]]);
  for (let i = 0; i < 10; i++) k.poly([xyz(S, arc[i][0], 0, arc[i][1]), xyz(S, arc[i + 1][0], 0, arc[i + 1][1]), xyz(S, arc[i + 1][0], .62, arc[i + 1][1]), xyz(S, arc[i][0], .62, arc[i][1])], '#77705f', 0, [S.u[0] * (i - 4.5), 4, S.u[1] * (i - 4.5)]);
  for (const s of [3, 4.95]) bunting(k, M, s - .75, s + .75, 3.1, 3.1);
  for (const s of [2.5, last]) bunting(k, S, s - .75, s + .75, 3.1, 3.1);
  const y = 5.1, tip = .95;
  beam(k, xyz(S, .35, 0, y + .5), xyz(S, .35, tip + .75, y + .5), .05, '#2f2f2d');
  for (const d of [tip - .45, tip + .45]) beam(k, xyz(S, .35, d, y + .15), xyz(S, .35, d, y + .5), .03, '#2f2f2d');
  const F = front(S.at(.35, tip - .55), S.at(.35, tip + .55)), G = front(F.b || S.at(.35, tip + .55), F.a || S.at(.35, tip - .55));
  for (const f of [F, G]) { pane(k, f, 0, f.L, y - 1.05, y + .15, '#d7d8c8', { d: .03 }); if (!k.lod) face(k, f, f.L / 2, y - .45, .045, f.L * .92, 1.08, (c, a, b) => { c.fillStyle = '#5c8a80'; c.fillRect(0, 0, a, b); c.fillStyle = '#efe6bf'; c.textAlign = 'center'; c.textBaseline = 'middle'; [['FOOD & SPIRITS', .13, .1], ['WARREN', .38, .24], ['TAVERN', .63, .24], ['1780', .87, .13]].forEach(([t, h, z]) => { c.font = `700 ${b * z}px Georgia, serif`; const g = Math.min(1, a * .9 / c.measureText(t).width); c.save(); c.translate(a / 2, b * h); c.scale(g, 1); c.fillText(t, 0, 0); c.restore(); }); }, { px: 256, glow: .1 }); }

  beam(k, xyz(S, 7, .05, 3.3), xyz(S, 7, 1.6, 5.3), .05, '#d9d5c9'); flag(k, S, 7, .75, 5.1, 1, 1.5);
  slab(k, N, 0, N.L, 0, .06, 0, .4, trim);
  for (const s of [2.2, 5, 8, 11]) if (s < wing.L - 1) sash(k, wing, s, .9, .85, 1.35, w);
}
const ring = [[-424.3, 155.8], [-430.6, 150.5], [-425.9, 142], [-424.2, 142.8], [-417.2, 131.2], [-411.2, 134.9]];
export const warrenTavern = [{ name: 'Warren Tavern', home: 'charlestown', outline: [ring], height: 10.4, wide: true, ghost: true, error: [.12, .7, 3], build: tavern }];
