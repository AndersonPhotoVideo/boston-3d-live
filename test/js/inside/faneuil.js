import { TRIM, rng } from './kit.js';

const TAUPE = '#8c8883', BROWN = '#836c59', COAL = '#2c2723', CREAM = '#efe6d3', WHITE = '#f3efe6', MAPLE = '#b98a55', WALNUT = '#4a2617', GOLD = '#c79a3c', GRANITE = '#b9b1a6', BRICKW = '#e6e0d5', BRASS = '#a97f35', RED = '#9c1f2b', BLUE = '#22335f';
const F1 = .6, LAND = 2.75, F2 = 4.6, G = 9.82, TOP = 13.1, F4 = 14.5, HX = 7.9, X0 = -14.9, X1 = 14.9, Z = 11.6, GZ = 7.4, GX = 4.6;
const bays = Array.from({ length: 7 }, (_, i) => -13 + 3.07 * i);

export const view = () => false;
export const hide = [];

function globe(k, x, y, z, out, glow = 5) {
  k.tube([x, y - .1, z], [x + out[0] * .22, y - .16, z + out[1] * .22], .014, BRASS, { kind: 'metal', gloss: .7 });
  k.tube([x + out[0] * .22, y - .16, z + out[1] * .22], [x + out[0] * .22, y - .02, z + out[1] * .22], .02, BRASS, { kind: 'metal', gloss: .7 });
  k.sphere(x + out[0] * .22, y + .1, z + out[1] * .22, .115, '#ffe2b4', { glow, rings: 6 });
}
function doric(k, x, y, z, h, r = .21) {
  k.box(x, y, z, r * 2.7, .1, r * 2.7, CREAM); k.lathe(x, y + .1, z, [[r * 1.28, 0], [r * 1.28, .06], [r * 1.06, .11]], CREAM, { n: 20 });
  k.lathe(x, y + .2, z, [[r, 0], [r * .84, h - .5]], CREAM, { flute: 16, seg: .5 });
  k.lathe(x, y + h - .3, z, [[r * .86, 0], [r * .95, .03], [r * .95, .06], [r * 1.3, .15]], CREAM, { n: 20 }); k.box(x, y + h - .15, z, r * 2.8, .15, r * 2.8, CREAM, { bottom: true });
}
function ionic(k, x, y, z, h, r = .17) {
  k.box(x, y, z, r * 2.7, .08, r * 2.7, CREAM); k.lathe(x, y + .08, z, [[r * 1.3, 0], [r * 1.3, .05], [r * 1.08, .1]], CREAM, { n: 18 });
  k.lathe(x, y + .18, z, [[r, 0], [r * .85, h - .48]], CREAM, { flute: 14, seg: .5 });
  k.box(x, y + h - .3, z, r * 2.1, .16, r * 2.1, CREAM, { bottom: true });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.tube([x + a * r * 1.02, y + h - .24, z + b * r * 1.1], [x + a * r * 1.02, y + h - .24, z + b * r * .1], .085, CREAM, { n: 10 });
  k.box(x, y + h - .14, z, r * 2.7, .14, r * 2.7, CREAM, { bottom: true });
}
export function chair(k, x, y, z, rot) {
  k.at(x, y, z, rot, () => {
    const o = { kind: 'wood', gloss: .35, seg: 3 };
    for (const s of [-1, 1]) {
      k.tube([s * .2, 0, -.22], [s * .2, .86, .24], .016, WALNUT, { n: 4, ...o }); k.tube([s * .2, 0, .24], [s * .2, .44, -.2], .016, WALNUT, { n: 4, ...o });
    }
    k.box(0, .43, -.01, .43, .025, .4, WALNUT, { ...o, bottom: true });
    for (const h of [.56, .67, .78]) k.box(0, h, .1 + (h - .5) * .42, .4, .075, .016, WALNUT, o);
  });
}
function bust(k, x, y, z, rot, col = '#ece8df') {
  k.at(x, y, z, rot, () => {
    k.cyl(0, 0, 0, .12, .1, .1, col, { n: 12 });
    k.lathe(0, .1, 0, [[.09, 0], [.24, .1], [.25, .2], [.17, .3], [.075, .36], [.075, .44]], col, { n: 14, smooth: true });
    k.sphere(0, .56, -.01, .115, col, { squash: 1.3 }); k.box(0, .53, -.125, .025, .06, .04, col, { seg: 1 });
  });
}
function frame(k, A, u, w, h, n, draw, t = .1, px = 420) {
  const P = (s, y, d) => [A[0] + u[0] * s + n[0] * d, A[1] + y, A[2] + u[1] * s + n[1] * d], o = { kind: 'metal', gloss: .55, seg: 1.5 };
  for (const [a, b, c, d] of [[-w / 2 - t, w / 2 + t, -t, 0], [-w / 2 - t, w / 2 + t, h, h + t], [-w / 2 - t, -w / 2, 0, h], [w / 2, w / 2 + t, 0, h]]) {
    k.quad(P(a, c, .09), P(b, c, .09), P(b, d, .09), P(a, d, .09), GOLD, o); k.quad(P(a, c, 0), P(b, c, 0), P(b, c, .09), P(a, c, .09), GOLD, o); k.quad(P(a, d, .09), P(b, d, .09), P(b, d, 0), P(a, d, 0), GOLD, o);
    k.quad(P(a, c, 0), P(a, c, .09), P(a, d, .09), P(a, d, 0), GOLD, o); k.quad(P(b, c, .09), P(b, c, 0), P(b, d, 0), P(b, d, .09), GOLD, o);
  }
  k.quad(P(-w / 2, 0, .02), P(w / 2, 0, .02), P(w / 2, h, .02), P(-w / 2, h, .02), '#2a2119', { seg: 2 });
  k.sign(P(-w / 2, 0, .03), P(w / 2, 0, .03), P(w / 2, h, .03), P(-w / 2, h, .03), [px, Math.round(px * h / w)], draw);
}
function sitter(seed) {
  return (g, w, h) => {
    const r = rng(seed), bg = g.createRadialGradient(w * .55, h * .35, 10, w * .5, h * .5, h * .75); bg.addColorStop(0, ['#6b5436', '#5d4b3a', '#4d4a3c'][seed % 3]); bg.addColorStop(1, '#17110c'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const cx = w * (.48 + r() * .05), hy = h * .33, s = w * .115;
    g.fillStyle = ['#15161c', '#241811', '#1a2230', '#3a1512'][seed % 4]; g.beginPath(); g.moveTo(cx - s * 2.9, h); g.quadraticCurveTo(cx - s * 2.8, hy + s * 2, cx - s * .7, hy + s * 1.4); g.lineTo(cx + s * .7, hy + s * 1.4); g.quadraticCurveTo(cx + s * 2.8, hy + s * 2, cx + s * 2.9, h); g.fill();
    g.fillStyle = '#ddd5c4'; g.beginPath(); g.moveTo(cx - s * .55, hy + s * 1.1); g.lineTo(cx + s * .55, hy + s * 1.1); g.lineTo(cx + s * .2, hy + s * 3); g.lineTo(cx - s * .2, hy + s * 3); g.fill();
    const f = g.createRadialGradient(cx - s * .3, hy - s * .2, s * .1, cx, hy, s * 1.3); f.addColorStop(0, '#e6bd97'); f.addColorStop(1, '#8e5c3e'); g.fillStyle = f; g.beginPath(); g.ellipse(cx, hy, s * .82, s * 1.12, 0, 0, 7); g.fill();
    g.fillStyle = ['#cfc8ba', '#3b2a1c', '#7a6a55'][seed % 3]; g.beginPath(); g.ellipse(cx, hy - s * .62, s * .95, s * .72, 0, Math.PI, 0); g.ellipse(cx - s * .86, hy, s * .22, s * .7, 0, 0, 7); g.ellipse(cx + s * .86, hy, s * .22, s * .7, 0, 0, 7); g.fill();
    g.fillStyle = '#3c251a'; g.fillRect(cx - s * .45, hy - s * .1, s * .26, s * .1); g.fillRect(cx + s * .2, hy - s * .1, s * .26, s * .1); g.fillRect(cx - s * .22, hy + s * .58, s * .46, s * .07);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > .5 ? 255 : 0},${r() > .5 ? 220 : 0},${r() > .5 ? 170 : 0},.03)`; g.fillRect(r() * w, r() * h, r() * 40, 2 + r() * 3); }
  };
}
function webster(g, w, h) {
  const r = rng(7), b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, '#3a2a18'); b.addColorStop(.42, '#6b5230'); b.addColorStop(.62, '#4a351f'); b.addColorStop(1, '#1b110a'); g.fillStyle = b; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7a6340'; for (let i = 0; i < 9; i++) { const x = w * (.06 + i * .11); g.fillStyle = 'rgba(150,122,80,.55)'; g.fillRect(x, h * .16, w * .012, h * .3); g.fillStyle = 'rgba(20,12,6,.5)'; g.fillRect(x + w * .012, h * .16, w * .004, h * .3); }
  g.fillStyle = 'rgba(30,18,10,.75)'; g.fillRect(0, h * .3, w, h * .035);
  const person = (x, y, s, coat, light) => { g.fillStyle = coat; g.beginPath(); g.ellipse(x, y + s * 1.5, s * .85, s * 1.3, 0, 0, 7); g.fill(); g.fillStyle = light; g.beginPath(); g.ellipse(x, y, s * .42, s * .54, 0, 0, 7); g.fill(); g.fillStyle = r() > .4 ? '#2a1a10' : '#b9ad98'; g.beginPath(); g.ellipse(x, y - s * .28, s * .44, s * .34, 0, Math.PI, 0); g.fill(); };
  for (let i = 0; i < 110; i++) person(r() * w, h * (.2 + r() * .08), w * .008, ['#5a2a24', '#30343f', '#6a5a3e', '#7b6a55'][i % 4], '#c79a74');
  for (let row = 0; row < 5; row++) for (let i = 0; i < 26; i++) { const x = (i + r() * .8) / 26 * w; if (Math.abs(x - w * .66) < w * .055 && row > 1) continue; person(x, h * (.45 + row * .085 + r() * .02), w * (.0115 + row * .0026), ['#17130f', '#221a14', '#2a2420', '#1b202b'][Math.floor(r() * 4)], ['#d2a27a', '#b98862', '#c9966e'][i % 3]); }
  const s = g.createRadialGradient(w * .66, h * .5, 4, w * .66, h * .6, h * .5); s.addColorStop(0, 'rgba(255,214,140,.5)'); s.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  person(w * .66, h * .47, w * .021, '#0e1220', '#e3b48b'); g.fillStyle = '#0e1220'; g.fillRect(w * .648, h * .56, w * .024, h * .25); g.fillStyle = '#e8e0cc'; g.fillRect(w * .657, h * .52, w * .008, h * .06);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,210,140' : '10,6,2'},.05)`; g.fillRect(r() * w, r() * h, r() * 30, 1 + r() * 3); }
}
function clockFace(g, w) { g.fillStyle = '#f6f0dd'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fill(); g.fillStyle = '#1a1712'; g.font = `600 ${w * .12}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i * Math.PI / 6; g.save(); g.translate(w / 2 + Math.sin(a) * w * .39, w / 2 - Math.cos(a) * w * .39); g.rotate(a); g.fillText(t, 0, 0); g.restore(); }); g.lineCap = 'round'; for (const [a, l, t] of [[5.3, .22, .035], [1.05, .33, .022]]) { g.lineWidth = w * t; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + Math.sin(a) * w * l, w / 2 - Math.cos(a) * w * l); g.stroke(); } }
function flag(k, x, y, z, rot) {
  k.at(x, y, z, rot, () => {
    k.cyl(0, 0, 0, .16, .12, .06, BRASS, { n: 12, kind: 'metal', gloss: .7 }); k.tube([0, .05, 0], [0, 2.5, 0], .016, '#6a4526', { n: 6 }); k.sphere(0, 2.55, 0, .045, GOLD, { kind: 'metal', gloss: .7 });
    for (let i = 0; i < 7; i++) { const a = -.6 + i * .2, b = a + .2, q = i % 2 ? .17 : .33, p = i % 2 ? .33 : .17; k.quad([Math.sin(a) * q, .95, Math.cos(a) * q], [Math.sin(b) * p, .95, Math.cos(b) * p], [Math.sin(b) * .07, 2.42, Math.cos(b) * .03], [Math.sin(a) * .07, 2.42, Math.cos(a) * .03], i < 2 ? BLUE : i % 2 ? '#e9e4da' : RED, { kind: 'fabric' }); }
  });
}

function hall(k) {
  const lower = bays.map(x => x + 1.535).filter(x => x < HX - 1), low = (s) => lower.map(x => ({ s: s(x), w: 1.45, y0: F2 + 1.05, y1: F2 + 4.1, arch: true, deep: .5, trim: { w: .13 }, window: { bars: [3, 7] } })), high = s => lower.map(x => ({ s: s(x), w: 1.35, y0: G + .75, y1: G + 2.5, deep: .5, trim: { w: .12 }, window: { bars: [3, 4] } }));
  const wall = { kind: 'plaster' };
  k.wall([X0, -Z], [HX, -Z], F2, TOP, TAUPE, { ...wall, holes: [...low(x => x - X0), ...high(x => x - X0)] });
  k.wall([HX, Z], [X0, Z], F2, TOP, TAUPE, { ...wall, holes: [...low(x => HX - x), ...high(x => HX - x)] });
  const niches = [-4.4, -2.2, 0, 2.2, 4.4];
  k.wall([X0, Z], [X0, -Z], F2, TOP, TAUPE, { ...wall, holes: niches.map(z => ({ s: Z - z, w: 1.25, y0: F2 + 1.35, y1: F2 + 3.4, arch: true, deep: .4, trim: { w: .12 }, shut: true })) });
  for (const z of niches) k.quad([X0 - .4, F2 + 1.3, z + .7], [X0 - .4, F2 + 1.3, z - .7], [X0 - .4, F2 + 3.45, z - .7], [X0 - .4, F2 + 3.45, z + .7], '#857a6d', wall);
  const doors = [-6.5, -1.6, 1.6, 6.5];
  k.wall([HX, -Z], [HX, Z], F2, TOP, TAUPE, { ...wall, holes: [{ s: Z, w: 2, y0: F2, y1: F2 + 2.75, deep: .3, trim: { w: .16 } }, ...[-1, 1].map(s => ({ s: Z + s * 4.6, w: 1.3, y0: F2, y1: F2 + 2.6, deep: .3, trim: { w: .15 } })), ...[-1, 1].map(s => ({ s: Z + s * 6.5, w: 1.2, y0: G, y1: G + 2.2, deep: .3, trim: { w: .13 } }))] });
  k.ground(k.rect(X0, -Z, HX, Z), F2, MAPLE, { kind: 'planks', scale: .085, gloss: .5 });
  k.ceiling(k.rect(X0, -Z, HX, Z), TOP, WHITE, { kind: 'plaster' });
  k.sweep([[X0, -Z], [HX, -Z], [HX, Z], [X0, Z]], TOP, TRIM.grand, CREAM, { closed: true }); k.sweep([[X0, -Z], [HX, -Z], [HX, Z], [X0, Z]], F2, TRIM.base, CREAM, { closed: true });
  for (const z of [-1, 1]) for (const x of bays) { const s = z > 0 ? 1 : -1; k.box(x, F2, s * (Z - .05), .42, G - F2 - .4, .1, CREAM, { skip: 'tb' }); k.box(x, G, s * (Z - .05), .36, TOP - G - .8, .1, CREAM, { skip: 'tb' }); }
  for (const z of [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5, -7.1, 7.1]) k.box(X0 + .06, F2, z, .12, TOP - F2 - .85, .3, CREAM, { skip: 'wb' });
  k.sweep([[X0, 7.2], [X0, -7.2]], F2 + 4.3, TRIM.chair, CREAM);
  k.box(X0 + 2.25, F2, 0, 4.5, 1.15, 9.4, MAPLE, { kind: 'planks', scale: .085, gloss: .4, skip: 'ewns' }); k.floor(k.rect(X0, -4.7, X0 + 4.5, 4.7), F2 + 1.15);
  k.wall([X0 + 4.5, 4.7], [X0 + 4.5, -4.7], F2, F2 + 1.15, WHITE, {});
  k.wall([X0 + 4.5, -4.7], [X0, -4.7], F2, F2 + 1.15, WHITE, {}); k.wall([X0, 4.7], [X0 + 4.5, 4.7], F2, F2 + 1.15, WHITE, {});
  for (let i = 0; i < 9; i++) k.box(X0 + 4.52, F2 + .2, -4.2 + i * 1.05, .04, .7, .72, WHITE, { skip: 'wb' });
  k.box(X0 + 4.53, F2 + 1.07, 0, .12, .09, 9.45, CREAM, { gloss: .2 });
  for (const s of [-1, 1]) k.stairs([X0 + 2.6, s * 6.3], [X0 + 2.6, s * 4.7], 1.2, F2, F2 + 1.15, MAPLE, { kind: 'wood', gloss: .3, riser: WHITE, side: WHITE });
  for (let i = 0; i < 6; i++) {
    const c = -3.95 + i * 1.58, x = X0 + 4.56, cols = [BLUE, '#eee9de', RED];
    for (let b = 0; b < 3; b++) for (let a = 0; a < 10; a++) { const t0 = a / 10 * Math.PI, t1 = (a + 1) / 10 * Math.PI, R = r => t => [x + .03 + .05 * Math.abs(Math.sin(t * 5)), F2 + 1.05 - Math.sin(t) * r * .92, c - Math.cos(t) * r], o = R(.78 - b * .24), n = R(.78 - (b + 1) * .24); k.quad(o(t1), o(t0), n(t0), n(t1), cols[b], { kind: 'fabric', n: [1, 0, 0] }); k.quad(o(t0), o(t1), n(t1), n(t0), cols[b], { kind: 'fabric', n: [1, 0, 0] }); }
  }
  frame(k, [X0 + .14, F2 + 3.95, 0], [0, -1], 8.6, 4.25, [1, 0], webster, .24, 1400);
  niches.forEach((z, i) => { k.box(X0 - .2, F2 + 1.35, z, .4, .45, .4, '#a59b8d'); bust(k, X0 - .18, F2 + 1.8, z, -Math.PI / 2, i === 1 ? '#3b332c' : '#ece8df'); });
  for (const s of [-1, 1]) { frame(k, [X0 + .04, F2 + 1.5, s * 6.35], [0, -1], 1.3, 2.1, [1, 0], sitter(3 + s), .13, 380); frame(k, [X0 + .04, F2 + 5.1, s * 6.3], [0, -1], .95, 1.2, [1, 0], sitter(6 + s), .1, 300); frame(k, [X0 + .04, F2 + 5.1, s * 9.4], [0, -1], .95, 1.2, [1, 0], sitter(9 + s), .1, 300); flag(k, X0 + 1.1, F2 + 1.15, s * 3.9, Math.PI / 2 * s); flag(k, X0 + 1.4, F2 + 1.15, s * 3.3, Math.PI / 2 * s); }
  k.box(X0 + 3.4, F2 + 1.15, 0, .5, 1.12, .75, WALNUT, { kind: 'wood', gloss: .5, solid: true }); k.box(X0 + 3.36, F2 + 2.27, 0, .62, .05, .85, WALNUT, { kind: 'wood', gloss: .5 });
  for (const z of [-2.4, -1.5, 1.5, 2.4, 0]) { k.box(X0 + 1.6, F2 + 1.55, z, .5, .1, .52, '#6b2a22', { kind: 'fabric' }); k.box(X0 + 1.36, F2 + 1.62, z, .08, .75, .52, '#6b2a22', { kind: 'fabric' }); for (const a of [-.2, .2]) for (const b of [-.22, .22]) k.box(X0 + 1.6 + a, F2 + 1.15, z + b, .05, .4, .05, WALNUT); }

  const edge = [[X0, -GZ], [GX, -GZ], [GX, GZ], [X0, GZ]], ringG = [[X0, -Z], [HX, -Z], [HX, Z], [X0, Z], [X0, GZ], [GX, GZ], [GX, -GZ], [X0, -GZ]];
  k.ground(ringG, G, '#7a5a3a', { kind: 'planks', scale: .1, gloss: .25 }); k.ceiling(ringG, G - .42, WHITE, { kind: 'plaster' });
  for (let i = 0; i < 3; i++) k.wall(edge[i], edge[i + 1], G - .42, G + .06, CREAM, { solid: false });
  k.sweep(edge, G + .06, [[0, -.12], [.06, -.12], [.1, -.05], [.16, -.03], [.16, .03], [0, .03]], CREAM); k.sweep(edge, G - .38, [[0, -.04], [.04, -.04], [.04, .03], [0, .03]], GOLD, { kind: 'metal', gloss: .4 });
  k.rail(edge.map(p => [p[0] + (p[0] > 0 ? -.02 : 0), G + .08, p[1]]), { h: .92, step: .15, w: .14, topStyle: { kind: 'plain', gloss: .25 } });
  for (const s of [-1, 1]) for (const x of bays.filter(x => x < GX + .2)) { doric(k, x, F2, s * (GZ + .22), G - F2 - .42); k.post(x, s * (GZ + .22), .22, F2, G); ionic(k, x, G, s * (GZ + .22), TOP - G - .55); k.post(x, s * (GZ + .22), .2, G, TOP); }
  for (const z of [-4.4, -1.6, 1.6, 4.4]) { doric(k, GX + .22, F2, z, G - F2 - .42); k.post(GX + .22, z, .22, F2, G); }
  for (const s of [-1, 1]) { k.box((X0 + HX) / 2, TOP - .6, s * (GZ + .22), HX - X0, .6, .5, CREAM, { skip: 't', bottom: true }); for (const x of bays.filter(x => x < GX)) globe(k, x + 1.53, G - .3, s * (GZ - .02), [0, -s]); }
  for (const z of [-6, -4, -2, 2, 4, 6]) globe(k, GX - .02, G - .3, z, [-1, 0]);
  k.box(GX - .05, G - .1, 0, .3, 1.55, 1.5, CREAM); k.lathe(GX - .23, G + .62, 0, [[0, 0]], CREAM);
  k.at(GX - .22, G + .62, 0, 0, () => { for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, b = (i + 1) / 20 * Math.PI * 2; k.tube([0, Math.sin(a) * .5, Math.cos(a) * .5], [0, Math.sin(b) * .5, Math.cos(b) * .5], .05, GOLD, { kind: 'metal', gloss: .7 }); } k.sign([-.015, -.48, -.48], [-.015, -.48, .48], [-.015, .48, .48], [-.015, .48, -.48], [256, 256], clockFace, { clear: true }); });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.sphere(GX - .2, G + .2 + i * .2, s * (.72 + Math.sin(i * 1.5) * .12), .1, GOLD, { kind: 'metal', gloss: .7, rings: 5 });
  k.at(GX - .05, G + 1.45, 0, 0, () => { k.lathe(0, 0, 0, [[.1, 0], [.17, .2], [.16, .42], [.08, .6]], '#2c241b', { smooth: true, n: 10, gloss: .3 }); k.sphere(-.04, .68, 0, .09, '#2c241b', {}); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.quad([-.02, .5 - i * .07, s * .1], [-.02, .62 - i * .16, s * (.62 - i * .04)], [-.02, .5 - i * .17, s * (.58 - i * .04)], [-.02, .4 - i * .07, s * .1], '#2c241b', { n: [-1, 0, 0], gloss: .3 }); });
  for (const s of [-1, 1]) { frame(k, [HX - .04, F2 + 1.4, s * 2.95], [0, 1], .9, 1.15, [-1, 0], sitter(12 + s), .1, 300); frame(k, [HX - .04, F2 + 1.3, s * 9], [0, 1], 1.5, 1.9, [-1, 0], sitter(15 + s), .14, 380); }

  for (let r = 0; r < 12; r++) { const x = -8.4 + r * .98; for (const s of [-1, 1]) { for (let i = 0; i < 11; i++) chair(k, x, F2, s * (1.25 + i * .52), Math.PI * 1.5); k.block(x - .22, s > 0 ? 1 : -6.7, x + .22, s > 0 ? 6.7 : -1, F2, F2 + .8); } }
  k.poly(k.rect(-9.6, -.85, 7.6, .85), F2 + .012, true, '#4c4a48', { kind: 'carpet' });
  for (const s of [-1, 1]) for (let r = 0; r < 2; r++) { k.box((X0 + 5 + GX) / 2, F2, s * (9.1 + r * 1.25), GX - X0 - 5, .2 + r * .2, 1.25, MAPLE, { kind: 'planks', scale: .085, gloss: .3 }); k.floor(k.rect(X0 + 5, s * (9.1 + r * 1.25) - .62, GX, s * (9.1 + r * 1.25) + .62), F2 + .2 + r * .2); for (let i = 0; i < 24; i++) chair(k, -9.4 + i * .57, F2 + .2 + r * .2, s * (9.1 + r * 1.25), s > 0 ? 0 : Math.PI); }
  for (const s of [-1, 1]) for (let r = 0; r < 2; r++) { k.box(-4.6, G + .4, s * (9 + r * 1.1), 17, .06, .4, WALNUT, { kind: 'wood', gloss: .4, bottom: true }); k.box(-4.6, G + .5, s * (9.24 + r * 1.1), 17, .42, .05, WALNUT, { kind: 'wood', gloss: .4 }); k.block(-13.1, s * (9 + r * 1.1) - .25, 3.9, s * (9 + r * 1.1) + .28, G, G + .9); for (let i = 0; i < 9; i++) k.box(-13 + i * 2.1, G, s * (9.05 + r * 1.1), .06, .9, .46, WALNUT, { kind: 'wood' }); }
  for (const x of [-10, -3.2, 3.6]) { k.lathe(x, TOP - .02, 0, [[.55, 0], [.4, -.08], [.1, -.12]], WHITE, { n: 24 }); }
  for (const [x, z] of [[-10.5, -4.5], [-10.5, 4.5], [-5, -4.5], [-5, 4.5], [.5, -4.5], [.5, 4.5]]) k.light(x, TOP - 2.4, z, { power: 185, col: '#ffeeda', r: .6 });
  for (const s of [-1, 1]) for (const x of [-11, -5, 1]) { k.light(x, F2 + 3.2, s * 9.6, { power: 45, col: '#ffe2bd', r: .3 }); k.light(x, G + 2.2, s * 9.8, { power: 38, col: '#ffe2bd', r: .3 }); }
}

function stairHall(k) {
  const E = 9.3, L = 13, w = { kind: 'plaster' }, tread = { kind: 'treads', gloss: .4, riser: '#171412' };
  const arch = (s, y0, y1) => ({ s, w: 1.35, y0, y1, arch: true, deep: .5, trim: { w: .14 }, reveal: CREAM, window: { bars: [3, 7], col: '#2a2521' } });
  k.wall([X1, -7.5], [X1, 7.5], F1 - .6, TOP, BROWN, { ...w, holes: [-3.4, 0, 3.4].map(z => ({ s: 7.5 + z, w: 1.6, y0: F1, y1: F1 + 2.05, deep: .3, trim: { w: .12 }, shut: true, reveal: CREAM })).concat([-3.4, 0, 3.4].map(z => arch(7.5 + z, LAND + 1, LAND + 4.1)), [-5.6, 5.6].map(z => arch(7.5 + z, F2 + 3.3, F2 + 6)) ) });
  for (const z of [-3.4, 0, 3.4]) { k.quad([X1 + .28, F1, z - .8], [X1 + .28, F1, z + .8], [X1 + .28, F1 + 2.05, z + .8], [X1 + .28, F1 + 2.05, z - .8], '#3d4a42', { kind: 'wood', gloss: .3 }); for (const s of [-.4, .4]) k.quad([X1 + .26, F1 + .95, z + s - .27], [X1 + .26, F1 + .95, z + s + .27], [X1 + .26, F1 + 1.9, z + s + .27], [X1 + .26, F1 + 1.9, z + s - .27], '#dfe9f2', { kind: 'sky', glow: .8 }); }
  for (const s of [-1, 1]) s < 0 ? k.wall([HX, -7.5], [X1, -7.5], F1, TOP, BROWN, w) : k.wall([X1, 7.5], [HX, 7.5], F1, TOP, BROWN, w);
  k.wall([HX + .3, 7.5], [HX + .3, -7.5], F2, TOP, BROWN, { ...w, solid: false, holes: [{ s: 7.5, w: 2, y0: F2, y1: F2 + 2.75, deep: .001, trim: { w: .16 } }, ...[-1, 1].map(s => ({ s: 7.5 + s * 4.6, w: 1.3, y0: F2, y1: F2 + 2.6, deep: .001, trim: { w: .15 } })), ...[-1, 1].map(s => ({ s: 7.5 + s * 6.5, w: 1.2, y0: G, y1: G + 2.2, deep: .001, trim: { w: .13 } }))] });
  k.ceiling(k.rect(HX, -7.5, X1, 7.5), TOP, WHITE, w); k.sweep([[HX + .3, -7.5], [X1, -7.5], [X1, 7.5], [HX + .3, 7.5]], TOP, TRIM.grand, CREAM, { closed: true });
  k.ground(k.rect(HX, -7.5, X1, 7.5), F1, '#b9a98e', { kind: 'terrazzo', scale: 1.2, gloss: .45 });
  const slab = (r, y) => { k.ground(r, y, '#4a423a', { kind: 'terrazzo', scale: 1.2, gloss: .55 }); k.ceiling(r, y - .24, WHITE, w); };
  slab(k.rect(HX, -7.5, E, 7.5), F2); k.wall([E, 3.55], [E, -3.55], F2 - .24, F2, CREAM, { solid: false }); k.wall([E, -3.55], [E, 3.55], F2 - .24, F2, CREAM, { solid: false });
  slab(k.rect(L, -3.55, X1, 3.55), LAND); k.wall([L, 3.55], [L, -3.55], LAND - .24, LAND, CREAM, { solid: false });
  for (const s of [-1, 1]) { slab(k.rect(E, s > 0 ? 3.7 : -7.5, X1, s > 0 ? 7.5 : -3.7), F2); slab(k.rect(L, s > 0 ? 3.8 : -7.5, X1, s > 0 ? 7.5 : -3.8), F2 + 2.6); slab(k.rect(HX, s > 0 ? 5.6 : -7.5, E, s > 0 ? 7.5 : -5.6), G); k.wall(s > 0 ? [L, 7.5] : [L, -3.8], s > 0 ? [L, 3.8] : [L, -7.5], F2 + 2.36, F2 + 2.6, CREAM, { solid: false }); }
  k.stairs([L, 0], [E, 0], 3, LAND, F2, COAL, { ...tread, open: true, side: CREAM }); k.poly(k.rect(L, -.9, X1 - .4, .9), LAND + .012, true, '#45413d', { kind: 'carpet' });
  for (const s of [-1, 1]) {
    k.stairs([E, s * 2.6], [L, s * 2.6], 1.75, F1, LAND, COAL, { ...tread, open: true, side: CREAM });
    k.stairs([E, s * 4.6], [L, s * 4.6], 1.55, F2, F2 + 2.6, COAL, { ...tread, open: true, side: CREAM }); k.stairs([L, s * 6.5], [E, s * 6.5], 1.75, F2 + 2.6, G, COAL, { ...tread, open: true, side: CREAM });
    const iron = { col: CREAM, top: '#2a1510', style: 'baluster', step: .17, h: .95 };
    k.rail([[L, LAND, s * 1.55], [E, F2, s * 1.55]], iron); k.rail([[E, F1, s * 1.68], [L, LAND, s * 1.68]], iron); k.rail([[E, F1, s * 3.5], [L, LAND, s * 3.5]], iron); k.rail([[E, F2, s * 2.36], [E, F2, s * 3.75]], iron);
    k.rail([[E, F2, s * 3.8], [L, F2 + 2.6, s * 3.8]], iron); k.rail([[L, F2 + 2.6, s * 3.8], [X1, F2 + 2.6, s * 3.8]], iron); k.rail([[E, F2, s * 5.4], [L, F2 + 2.6, s * 5.4]], iron); k.rail([[L, F2 + 2.6, s * 5.6], [E, G, s * 5.6]], iron); k.rail([[E, G, s * 5.6], [HX, G, s * 5.6]], iron); k.solid([E, s * 3.72], [E, s * 3.8], F2, F2 + 1);
    for (const [x, y, h, q] of [[E - .12, F2, TOP - F2, 1.98], [L + .1, LAND, TOP - LAND, 1.8]]) { k.box(x, y, s * q, .74, .1, .74, CREAM); k.post(x, s * q, .3, y, TOP); k.lathe(x, y, s * q, [[.36, 0], [.36, .12], [.29, .2], [.25, .3], [.22, h - 1.1], [.28, h - 1.05], [.24, h - .95], [.3, h - .6], [.46, h - .2], [.46, h]], CREAM, { n: 22 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; globe(k, x + Math.cos(a) * .26, y + (y > 4 ? 3.3 : 4.7), s * q + Math.sin(a) * .26, [Math.cos(a), Math.sin(a)], 5); } k.lathe(x, y + (y > 4 ? 3.1 : 4.5), s * q, [[.25, 0], [.3, .05], [.25, .1]], BRASS, { kind: 'metal', gloss: .6, n: 18 }); }
    k.cyl(E + .15, F1, s * 3.55, .24, .24, F2 - F1 - .24, CREAM, { n: 20, cap: false }); k.post(E + .15, s * 3.55, .24, F1, F2 - .3);
  }
  for (const z of [-5.5, -2, 2, 5.5]) k.light(10.6, TOP - 1.6, z, { power: 260, col: '#ffe2bd', r: .3 });
  for (const z of [-5.5, 0, 5.5]) k.light(8.6, F2 - .8, z, { power: 110, col: '#ffdfb8', r: .15 });
}

function market(k) {
  const M0 = X0 + .2, M1 = HX, ZM = 11.4, w = { kind: 'brick', gloss: .06 }, H = F2 - .24, cream = '#d9cdb8';
  const win = (s) => ({ s, w: 1.5, y0: F1 + .9, y1: F1 + 3.1, arch: true, deep: .45, trim: { w: .1 }, window: { bars: [3, 5], col: '#3d4a42' } });
  k.wall([M0, -ZM], [M1, -ZM], F1, H, BRICKW, { ...w, holes: [-12.6, -9.4, -6.2, -3, .2, 3.4, 6.2].map(x => win(x - M0)) }); k.wall([M1, ZM], [M0, ZM], F1, H, BRICKW, { ...w, holes: [-12.6, -9.4, -6.2, -3, .2, 3.4, 6.2].map(x => win(M1 - x)) });
  k.wall([M0, ZM], [M0, -ZM], F1, H, BRICKW, { ...w, holes: [-8.5, -4.8, 4.8, 8.5].map(z => win(ZM - z)) });
  k.wall([M1, -ZM], [M1, ZM], F1, H, BRICKW, { ...w, holes: [{ s: ZM, w: 3, y0: F1, y1: F1 + 2.9, arch: true, rise: .9, deep: .3, trim: { w: .14 } }, ...[-1, 1].map(s => ({ s: ZM + s * 4.4, w: 1.9, y0: F1, y1: F1 + 2.6, arch: true, rise: .6, deep: .3, trim: { w: .12 } }))] });
  k.wall([M1 + .3, 7.5], [M1 + .3, -7.5], F1, H, BRICKW, { ...w, solid: false, holes: [{ s: 7.5, w: 3, y0: F1, y1: F1 + 2.9, arch: true, rise: .9, deep: .001 }, ...[-1, 1].map(s => ({ s: 7.5 + s * 4.4, w: 1.9, y0: F1, y1: F1 + 2.6, arch: true, rise: .6, deep: .001 }))] });
  k.ground(k.rect(M0, -ZM, M1, ZM), F1, '#a99c88', { kind: 'terrazzo', scale: 1.5, gloss: .5 });
  const rows = [-7.4, -2.5, 2.5, 7.4], xs = [-13, -9.93, -6.86, -3.79, -.72, 2.35, 5.42];
  for (let i = 0; i < xs.length; i++) k.vault([xs[i] + 1.53, -ZM], [xs[i] + 1.53, ZM], 3.0, H - .52, .44, BRICKW, { kind: 'brick', n: 10, seg: 1 });
  for (const x of [...xs, xs[6] + 3.07]) if (x < M1) { k.box(x, H - .62, 0, .12, .2, ZM * 2, '#4b4a46', { bottom: true, skip: 'ns' }); k.box(x, H - .64, 0, .24, .03, ZM * 2, '#4b4a46', { bottom: true, skip: 'ns' }); }
  k.quad([M0, H, -ZM], [M1, H, -ZM], [M1, H, ZM], [M0, H, ZM], BRICKW, { n: [0, -1, 0], kind: 'brick' });
  for (const z of rows) for (const x of xs) { const mid = Math.abs(z) < 5; if (mid) { k.lathe(x, F1, z, [[.2, 0], [.2, .08], [.13, .16], [.1, .3], [.09, H - F1 - .95], [.13, H - F1 - .85], [.22, H - F1 - .66]], '#51604f', { n: 14, gloss: .3 }); k.post(x, z, .13, F1, H); } else { k.box(x, F1, z, .42, H - F1 - .64, .42, cream, { solid: true, skip: 'tb' }); } }
  for (const [z, y] of [[-5, 0], [5, 0], [.4, 0]]) { k.tube([M0, H - .8, z], [M1, H - .8, z], .06, '#8b8a85', { n: 8 }); k.tube([M0, H - .78, z + .22], [M1, H - .78, z + .22], .03, '#9c3a2c', { n: 6 }); }
  const names = [['CANDY', '#7c2438'], ['BOOKS & PRINTS', '#24453a'], ['BOSTON GIFTS', '#1f3557'], ['TOYS', '#8a5a1e'], ['PRETZELS', '#5b3a1f'], ['CARDS', '#4c2f55'], ['TEES & CAPS', '#23324f'], ['HONEY & JAM', '#7a5216']], r = rng(31);
  const stall = (cx, cz, wd, dp, rot, i) => k.at(cx, F1, cz, rot, () => {
    const [name, col] = names[i % names.length], T = 2.35;
    k.wall([-wd / 2, -dp / 2], [wd / 2, -dp / 2], 0, T, '#cdbb9c', { kind: 'wood' }); k.wall([wd / 2, -dp / 2 - .06], [-wd / 2, -dp / 2 - .06], 0, T, '#7a5f42', { kind: 'wood', solid: false }); k.box(0, T, -dp / 2 - .03, wd, .05, .12, WALNUT);
    for (let h = 0; h < 4; h++) { k.box(0, .55 + h * .45, -dp / 2 + .2, wd - .2, .03, .36, WALNUT, { kind: 'wood', bottom: true }); for (let x = -wd / 2 + .25; x < wd / 2 - .2; x += .17 + r() * .12) { const a = .08 + r() * .08, c = ['#c4483a', '#e2b04a', '#4c7fa3', '#5c8d5a', '#e9dfca', '#8d4f7c', '#d98a4b'][Math.floor(r() * 7)]; r() > .35 ? k.box(x, .58 + h * .45, -dp / 2 + .2, a, .1 + r() * .2, .12 + r() * .1, c, { seg: 2, gloss: .3 }) : k.cyl(x, .58 + h * .45, -dp / 2 + .2, a * .5, a * .5, .12 + r() * .16, c, { n: 8, gloss: .5 }); } }
    k.box(0, 0, dp / 2 - .3, wd - 1.1, .95, .55, '#8a6844', { kind: 'wood', gloss: .3, solid: true }); k.box(0, .95, dp / 2 - .3, wd - 1, .04, .65, '#d8d0c2', { kind: 'marble', scale: 2, gloss: .6 });
    for (let x = -wd / 2 + .8; x < wd / 2 - .7; x += .3) if (r() > .3) k.box(x, .99, dp / 2 - .3, .2, .06 + r() * .16, .28, ['#c4483a', '#e2b04a', '#4c7fa3', '#e9dfca', '#6d3b24'][Math.floor(r() * 5)], { seg: 2 });
    k.box(0, T - .02, dp / 2, wd, .42, .1, col, { bottom: true, gloss: .3 }); k.sign([-wd / 2 + .1, T + .03, dp / 2 + .052], [wd / 2 - .1, T + .03, dp / 2 + .052], [wd / 2 - .1, T + .35, dp / 2 + .052], [-wd / 2 + .1, T + .35, dp / 2 + .052], [Math.round((wd - .2) * 170), 54], (g, W, Hh) => { g.fillStyle = col; g.fillRect(0, 0, W, Hh); g.fillStyle = '#f0d9a0'; g.font = '600 34px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, W / 2, Hh / 2 + 2); });
    for (const s of [-1, 1]) { k.box(s * wd / 2, 0, dp / 2, .1, T, .1, WALNUT, { kind: 'wood' }); k.solid([s * wd / 2, -dp / 2], [s * wd / 2, dp / 2 - .1], 0, 1.4); }
    for (const x of [-wd / 4, wd / 4]) { k.tube([x, H - F1 - .55, 0], [x, 2.75, 0], .008, '#222', { n: 4 }); k.lathe(x, 2.5, 0, [[.2, 0], [.15, .12], [.04, .24]], '#2f3b34', { n: 14 }); k.sphere(x, 2.52, 0, .07, '#ffe6c0', { glow: 8, rings: 5 }); }
  });
  let n = 0; for (const s of [-1, 1]) for (const x of [-11.5, -7.4, -3.2, 1, 5]) stall(x, s * 9.7, 3.7, 2.9, s < 0 ? 0 : Math.PI, n++);
  for (const s of [-1, 1]) for (const x of [-8.6, -2.3]) stall(x, s * 1.35, 5.2, 2.5, s > 0 ? 0 : Math.PI, n++);
  for (const x of [-11.5, -7.5, -3.5, .5, 4.5]) for (const z of [-5.6, 5.6]) k.light(x, H - .95, z, { power: 95, col: '#ffe6c8', r: .12 }); for (const x of [-9, -2.3, 4.3]) k.light(x, H - .95, .1, { power: 90, col: '#ffe6c8', r: .12 });
  k.box(4.6, F1, 0, 1.1, 1.02, 2.6, WALNUT, { kind: 'wood', gloss: .4, solid: true }); k.box(4.6, F1 + 1.02, 0, 1.25, .05, 2.75, '#d8d0c2', { kind: 'marble', gloss: .6 });
  k.sign([5.16, F1 + .3, 1.1], [5.16, F1 + .3, -1.1], [5.16, F1 + .8, -1.1], [5.16, F1 + .8, 1.1], [360, 82], (g, W, Hh) => { g.fillStyle = '#2b2118'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#f0e6d2'; g.font = '600 38px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('INFORMATION', W / 2, Hh / 2); });
}

function armory(k) {
  const A0 = X0, A1 = 8.3, W = 7.3, H = F4 + 4.5, P = '#efe9da', w = { kind: 'plaster' }, FL = '#7a3322', CR = '#8c1c24';
  const door = s => ({ s, w: 1.15, y0: F4, y1: F4 + 2.35, deep: .12, trim: { w: .13 }, shut: true }), xs = [-13, -10, -7, -4, -1, 2, 5];
  k.wall([A0, -W], [A1, -W], F4, H, P, { ...w, holes: xs.map(x => door(x - A0)) }); k.wall([A1, W], [A0, W], F4, H, P, { ...w, holes: xs.map(x => door(A1 - x)) });
  for (const x of xs) for (const s of [-1, 1]) { const a = [x - .58 * -s, 0], q = s < 0 ? [x - .58, x + .58] : [x + .58, x - .58]; k.quad([q[0], F4, s * (W + .12)], [q[1], F4, s * (W + .12)], [q[1], F4 + 2.35, s * (W + .12)], [q[0], F4 + 2.35, s * (W + .12)], WALNUT, { kind: 'wood', gloss: .4 }); for (const y of [.2, 1.25]) k.box(x, F4 + y, s * (W + .1), .8, .85, .04, '#5b3220', { kind: 'wood', gloss: .4 }); }
  k.wall([A0, W], [A0, -W], F4, H, P, { ...w, holes: [{ s: W, w: 3.4, y0: F4 + 2.2, y1: F4 + 3.9, arch: true, rise: 1.7, deep: .4, trim: { w: .14 }, window: { bars: [6, 3] } }, ...[-5, 5].map(z => ({ s: W - z, w: 1.3, y0: F4 + .9, y1: F4 + 2.9, deep: .4, trim: { w: .12 }, window: { bars: [3, 4] } }))] });
  k.wall([A1, -W], [A1, W], F4, H, P, { ...w, holes: [{ s: W, w: 2.5, y0: F4, y1: F4 + 3.75, arch: true, deep: .5, trim: { w: .16, col: GOLD, kind: 'metal', gloss: .5 } }] });
  k.ground(k.rect(A0, -W, A1, W), F4, FL, { kind: 'planks', scale: .07, gloss: .85 }); k.ceiling(k.rect(A0, -W, A1, W), H, WHITE, w); k.sweep([[A0, -W], [A1, -W], [A1, W], [A0, W]], H, TRIM.crown, P, { closed: true }); k.sweep([[A0, -W], [A1, -W], [A1, W], [A0, W]], F4, TRIM.base, WALNUT, { closed: true });
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const x0 = A0 + .7 + i * 2.06, zz = s * (W - .04); for (let j = 0; j < 8; j++) { const t0 = j / 8, t1 = (j + 1) / 8, y = t => H - .75 - Math.sin(t * Math.PI) * .34; k.tube([x0 + t0 * 1.9, y(t0), zz], [x0 + t1 * 1.9, y(t1), zz], .035 + .03 * Math.sin((t0 + .06) * Math.PI), GOLD, { kind: 'metal', gloss: .55, n: 5 }); } k.sphere(x0 - .05, H - .72, zz, .09, GOLD, { kind: 'metal', gloss: .6, rings: 5 }); }
  for (const x of [-11, -3.3, 4.4]) { k.lathe(x, H - .02, 0, [[1.05, 0], [.95, -.1], [.6, -.06], [.2, -.05]], WHITE, { n: 28 }); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; k.sphere(x + Math.cos(a) * .82, H - .19, Math.sin(a) * .82, .06, '#ffe5bb', { glow: 12, rings: 5 }); } k.light(x, H - .5, 0, { power: 170, col: '#ffdcaa', r: .5 }); }
  let n = 20; for (const s of [-1, 1]) { for (let i = 0; i < 22; i++) { const x = A0 + .75 + i * 1.02; frame(k, [x, F4 + 2.86, s * (W - .02)], [s < 0 ? 1 : -1, 0], .42, .5, [0, -s], sitter(n++), .045, 96); } for (const x of [-11.5, -8.5, -5.5, -2.5, .5, 3.5]) { frame(k, [x, F4 + 1.05, s * (W - .02)], [s < 0 ? 1 : -1, 0], 1.25, .95, [0, -s], (g, W2, H2) => { const r = rng(n++), sky = g.createLinearGradient(0, 0, 0, H2); sky.addColorStop(0, '#6f7f8a'); sky.addColorStop(.5, '#c9a877'); sky.addColorStop(1, '#3a3220'); g.fillStyle = sky; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 70; i++) { const y = H2 * (.55 + r() * .4), h = H2 * .06 + y * .05; g.fillStyle = ['#7a231d', '#27304a', '#2b2318'][i % 3]; g.fillRect(r() * W2, y - h, h * .4, h); } g.fillStyle = 'rgba(230,215,190,.35)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(r() * W2, H2 * (.45 + r() * .2), 10 + r() * 26, 0, 7); g.fill(); } }, .07, 260); k.box(x, F4 + .1, s * (W - .25), 1.5, .8, .4, WALNUT, { kind: 'wood', gloss: .5, solid: true }); k.pane([x - .7, F4 + .92, s * (W - .45)], [x + .7, F4 + .92, s * (W - .45)], [x + .7, F4 + 1, s * (W - .1)], [x - .7, F4 + 1, s * (W - .1)]); } }
  k.at(A0 + .1, F4 + 1.75, 0, 0, () => { k.lathe(0, 0, 0, [[0, 0]], GOLD); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = (i + 1) / 24 * Math.PI * 2; k.tube([.04, Math.sin(a) * .62, Math.cos(a) * .62], [.04, Math.sin(b) * .62, Math.cos(b) * .62], .05, GOLD, { kind: 'metal', gloss: .6 }); } k.sign([.06, -.6, .6], [.06, -.6, -.6], [.06, .6, -.6], [.06, .6, .6], [256, 256], (g, W2) => { g.fillStyle = '#1d3566'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.fillStyle = '#c79a3c'; g.beginPath(); g.ellipse(128, 120, 30, 56, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(128, 90); g.quadraticCurveTo(40, 30, 26, 120); g.quadraticCurveTo(70, 110, 128, 150); g.quadraticCurveTo(186, 110, 230, 120); g.quadraticCurveTo(216, 30, 128, 90); g.fill(); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#efe9da' : '#9c1f2b'; g.fillRect(107 + i * 6, 118, 6, 50); } }, { clear: true }); });
  for (let r = 0; r < 14; r++) for (const s of [-1, 1]) { const x = -12.6 + r * 1.22, c = s * 3.05; if (x > 4.4) continue; k.box(x, F4 + .42, c, .42, .045, 4, WALNUT, { kind: 'wood', gloss: .6, bottom: true }); for (let j = 0; j < 3; j++) k.box(x - .2 - j * .02, F4 + .55 + j * .14, c, .025, .09, 4, WALNUT, { kind: 'wood', gloss: .6 }); for (const q of [-1.95, 0, 1.95]) { k.box(x, F4, c + q, .4, .42, .05, WALNUT, { kind: 'wood', gloss: .4 }); k.box(x - .22, F4, c + q, .05, .92, .05, WALNUT, { kind: 'wood', gloss: .4 }); } k.block(x - .25, c - 2, x + .22, c + 2, F4, F4 + .9); }
  const S0 = 7.1, S1 = 10.9, U = F4 + 2.15; k.stairs([S0, 0], [S1, 0], 2.4, F4, U, '#1b1715', { n: 13, gloss: .4, kind: 'wood', riser: '#1b1715' });
  ['DELAWARE', 'PENNSYLVANIA', 'NEW JERSEY', 'GEORGIA', 'CONNECTICUT', 'MASSACHUSETTS', 'MARYLAND', 'SOUTH CAROLINA', 'NEW HAMPSHIRE', 'VIRGINIA', 'NEW YORK', 'NORTH CAROLINA', 'RHODE ISLAND'].forEach((t, i) => { const run = (S1 - S0) / 13, x = S0 + i * run, y = F4 + i * 2.15 / 13, h = 2.15 / 13; k.quad([x - .012, y, .8].map((v, j) => j === 2 ? -.8 : v), [x - .012, y, .8], [x - .012, y + h, .8], [x - .012, y + h, -.8], CR, { kind: 'carpet', n: [-1, 0, 0] }); k.quad([x - .04, y + h + .012, .8], [x + run, y + h + .012, .8], [x + run, y + h + .012, -.8], [x - .04, y + h + .012, -.8], CR, { kind: 'carpet', n: [0, 1, 0] }); k.sign([x - .02, y + .035, -.45], [x - .02, y + .035, .45], [x - .02, y + h - .03, .45], [x - .02, y + h - .03, -.45], [260, 30], (g, W2, H2) => { g.fillStyle = '#d9cfb8'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#231b14'; g.font = '700 22px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W2 / 2, H2 / 2 + 1, W2 - 12); }); });
  for (const s of [-1, 1]) { flag(k, 7.5, F4, s * 1.75, -Math.PI / 2); flag(k, 7.7, F4, s * 2.35, -Math.PI / 2); k.solid([S0, s * 1.25], [A1, s * 1.25], F4, F4 + 1.2); }
  k.wall([A1, -1.25], [S1, -1.25], F4, H, P, w); k.wall([S1, 1.25], [A1, 1.25], F4, H, P, w); k.ceiling(k.rect(A1, -1.25, S1, 1.25), H, WHITE, w); k.wall([S1 - .01, 1.25], [S1 - .01, -1.25], Math.min(H, U + 2.6), Math.max(H, U + 2.6), P, { ...w, solid: false });
  k.at(A1 - .1, F4 + 3.98, 0, 0, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2; k.tube([-.02, Math.sin(a) * .3, Math.cos(a) * .3], [-.02, Math.sin(b) * .3, Math.cos(b) * .3], .04, GOLD, { kind: 'metal', gloss: .6 }); } k.sign([-.03, -.29, -.29], [-.03, -.29, .29], [-.03, .29, .29], [-.03, .29, -.29], [160, 160], clockFace, { clear: true }); });
  const HC = U + 3.6, oval = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [12.85 + Math.cos(a) * 1.5, Math.sin(a) * 4.6]; });
  k.ground(k.rect(S1, -W, X1, W), U, '#6a2430', { kind: 'carpet' }); k.ceiling(k.rect(S1, -W, X1, W), HC, WHITE, { ...w, holes: [oval] }); for (let i = 0; i < 28; i++) for (let j = 0; j < 4; j++) { const q = (r, a) => [12.85 + (oval[a % 28][0] - 12.85) * Math.cos(r * Math.PI / 8), HC + Math.sin(r * Math.PI / 8) * .85, oval[a % 28][1] * Math.cos(r * Math.PI / 8)]; k.quad(q(j, i + 1), q(j, i), q(j + 1, i), q(j + 1, i + 1), WHITE, { ...w, toward: [12.85, U, 0] }); }
  k.wall([S1, W], [S1, -W], U, HC, P, { ...w, holes: [{ s: W, w: 2.5, y0: U, y1: U + 2.6, arch: true, rise: .9, deep: .001, trim: true }] }); k.wall([X1, -W], [X1, W], U, HC, P, { ...w, holes: [-4.6, 0, 4.6].map(z => ({ s: W + z, w: 1.5, y0: U + .9, y1: U + 2.9, arch: true, deep: .4, trim: true, window: { bars: [3, 5] } })) }); k.wall([S1, -W], [X1, -W], U, HC, P, w); k.wall([X1, W], [S1, W], U, HC, P, w);
  k.sweep([[S1, -W], [X1, -W], [X1, W], [S1, W]], HC, TRIM.crown, GOLD, { closed: true }); for (const z of [-6.6, -2.4, 2.4, 6.6]) { ionic(k, X1 - .3, U, z, HC - U - .3); k.post(X1 - .3, z, .17, U, HC); }
  k.box(12.9, U, -4.4, 1.2, .78, 3, WALNUT, { kind: 'wood', gloss: .6, solid: true }); for (const z of [-5.3, -4.4, -3.5]) for (const s of [-1, 1]) { k.box(12.9 + s, U, z, .5, .46, .5, '#6b2a22', { kind: 'fabric' }); k.box(12.9 + s * 1.22, U + .4, z, .07, .7, .5, '#6b2a22', { kind: 'fabric' }); }
  k.tube([12.85, HC + .8, 0], [12.85, HC - .5, 0], .02, BRASS, { kind: 'metal' }); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.tube([12.85, HC - .7, 0], [12.85 + Math.cos(a) * .55, HC - .6, Math.sin(a) * .55], .012, BRASS, { kind: 'metal', gloss: .7 }); k.sphere(12.85 + Math.cos(a) * .55, HC - .5, Math.sin(a) * .55, .05, '#ffe5bb', { glow: 10, rings: 5 }); } k.light(12.85, HC - .9, 0, { power: 100, col: '#ffdcaa', r: .3 });
}

export function build(k) {
  k.room('hall', () => hall(k)); k.room('stairs', () => stairHall(k)); k.room('market', () => market(k)); k.room('armory', () => armory(k));
  k.path([[6.9, F1, -4.4], [6.9, F1, 4.1], [-12.2, F1, 4.1], [-12.2, F1, -5.5], [6.9, F1, -5.5], [6.9, F1, -4.4]]); k.path([[7.1, F2, 0], [-9.3, F2, 0]], 3); k.path([[6.4, F2, -7], [6.4, F2, 7]], 2); k.path([[-9.9, F2, 3.2]], 2); k.path([[7, G, -8.3], [7, G, 8.3]], 2); k.path([[-14, F4, 0], [6, F4, 0]], 4); k.path([[-14, F4, -5.9], [6.4, F4, -5.9], [6.4, F4, 5.9], [-14, F4, 5.9], [-14, F4, -5.9]], 5); k.path([[5.9, F4, 3.6]], 2);
  k.door('east', 14.2, F1, 4.6, -Math.PI / 2);
  k.lift('g', 'a', 6.9, G, -10.6, -Math.PI / 2, 'Up to the Armory'); k.lift('a', 'g', 6.6, F4, -6.2, -Math.PI / 2, 'Down to the Great Hall');
}
export const shots = [
  ['market', 6.5, F1, -5.6, -80, .02], ['stair-up', 12.9, F1, 0, -90, .12], ['landing', 8.1, F2, 0, 90, -.2], ['stage', 2.6, F2, 0, -90, .12], ['balcony', -9.3, F2, 1.5, 78, .12], ['gallery', -3.2, G, 8.25, 28, -.12], ['armory', 6, F4, 3, -75, .05], ['states', 4.6, F4, 0, 90, .1], ['commandery', 12.6, F4 + 2.15, 5.5, 5, .05],
];
