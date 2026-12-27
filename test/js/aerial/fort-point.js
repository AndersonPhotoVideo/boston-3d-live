import { SURF, beam } from './kit.js';
import { front, xyz, pane, slab, glass, face, letters, sash, flag, plan } from './shop-parts.js';

const FM = [[-266, -106.1], [-255.8, -97.6], [-270.4, -80.3], [-277.6, -86.3]], F = front(FM[3], FM[2]), W = front(FM[0], FM[3]), E = front(FM[2], FM[1]);
const tan = '#a56f43', granite = '#978b7d', trim = '#1f4a42', slate = '#94474c', red = '#a3282c';
const part = (d0, d1) => [F.at(0, -d1), F.at(F.L, -d1), F.at(F.L, -d0), F.at(0, -d0)], wall = { blank: true, wall: tan, finish: SURF.BRICK };
function firehouse(k) {
  k.prism(FM, 0, 9.2, wall, '#6f6b66'); k.prism(part(0, 4.6), 9.2, 11.2, (i, a, b) => ({ blank: true, wall: slate, finish: SURF.SLATE }), '#6f6b66');
  for (const [a, b] of [[0, 1.75], [4.2, 5.35], [F.L - 1.55, F.L]]) { slab(k, F, a, b, 0, .28, 0, 2.85, granite, { finish: SURF.RUSTIC }); slab(k, F, a - .02, b + .02, 0, .36, 2.85, 3.5, '#bcb1a2'); }
  for (const [a, b] of [[1.75, 4.2], [5.35, F.L - 1.55]]) glass(k, F, a, b, 0, 3.5, 5, 7, { frame: red, pane: '#7f8a89' });
  slab(k, F, 0, F.L, 0, .32, 3.5, 4.35, '#b9aea0'); slab(k, F, 1.55, 8.1, .02, .16, 4.5, 5.15, '#1c1c1b');
  if (!k.lod) { face(k, F, 2.9, 3.92, .35, 2.4, .42, letters('REHAB A-10', '#4a3d31', { font: '700 # Georgia, serif' })); face(k, F, 6.8, 3.92, .35, 2.7, .42, letters('A-11 & SQUAD 10', '#4a3d31', { font: '700 # Georgia, serif' })); }
  if (k.lod < 2) face(k, F, 4.82, 4.82, .19, 6.3, .52, letters('BOSTON FIRE MUSEUM', '#e2bd55', { font: '700 # Georgia, serif', stretch: 2 }));
  const w = { trim: tan, frame: trim, pane: '#3a444a', cols: 2, rows: 2, sill: granite };
  for (const s of [1.8, 3.45, 6.1, 7.6]) { sash(k, F, s, 5.3, 1, 1.75, w); pane(k, F, s - .5, s + .5, 7.3, 8.05, '#3a444a', { d: .06 }); if (k.lod < 2) slab(k, F, s - .6, s + .6, 0, .14, 7.08, 7.28, granite); }
  slab(k, F, 0, F.L, 0, .42, 8.4, 8.75, trim);
  for (const s of [.35, F.L - .35]) slab(k, F, s - .35, s + .35, -.7, .2, 8.75, 11.9, tan, { finish: SURF.BRICK });
  const P = (s, d, y) => xyz(F, s, d, y), N = [F.n[0], 0, F.n[1]], m = F.L / 2;
  k.poly([P(m - 2.1, .16, 8.75), P(m + 2.1, .16, 8.75), P(m + 2.1, .16, 11.3), P(m + .8, .16, 12.9), P(m - .8, .16, 12.9), P(m - 2.1, .16, 11.3)], tan, SURF.BRICK, N);
  slab(k, F, m - .8, m + .8, -.9, .24, 11.2, 13.7, tan, { finish: SURF.BRICK }); if (k.lod < 2) { for (let i = 0; i < 4; i++) slab(k, F, m - .72 + i * .4, m - .55 + i * .4, .24, .34, 11.4, 13.5, '#a3795a'); slab(k, F, m - .95, m + .95, -1, .4, 13.6, 13.85, granite); }
  for (const s of [m - 1, m + 1]) sash(k, F, s, 9, .95, 1.4, w);
  for (const [f, y] of [[W, 8.3], [E, 8.3]]) { slab(k, f, 0, f.L, 0, .25, y, y + .22, '#5e8f7f'); slab(k, f, 0, f.L, 0, .1, 3.6, 3.9, granite); slab(k, f, 0, f.L, 0, .14, 0, .7, granite); }
  for (let s = 2.4; s < W.L - 1.5; s += 3.4) for (const g of [-.62, .62]) { sash(k, W, s + g, 1.25, .95, 1.75, w); sash(k, W, s + g, 5.2, .95, 1.85, w); }
  beam(k, P(m, .3, 6), P(m, 2.4, 8), .06, '#d9d5c9'); flag(k, F, m, 1.1, 7.2, 1, 1.5);
}
const p = plan([-276.2, -402], [.513, -.858], [.858, .513]), LONG = 49.3, WIDE = 9.1, crab = '#c2332f', yellow = '#f0b429';
function crabShack(k) {
  const tent = 24, eave = 2.9, ridge = 5.7, mid = WIDE / 2, P = p.P;
  p.box(k, -5, LONG, -.4, WIDE, -.35, .12, '#7d7263', { bottom: true });
  const n = 22, w = tent / n;
  for (let i = 0; i < n; i++) for (const [v, g] of [[-.4, -1], [WIDE + .4, 1]]) {
    const c = i % 2 ? crab : yellow, N = p.dir(0, g);
    k.poly([P(i * w, v, eave), P((i + 1) * w, v, eave), P((i + 1) * w, mid, ridge), P(i * w, mid, ridge)], c, 0, [N[0] * (ridge - eave), mid, N[1] * (ridge - eave)]);
    k.poly([P(i * w, v, eave - .35), P((i + 1) * w, v, eave - .35), P((i + 1) * w, v, eave), P(i * w, v, eave)], c, 0, [N[0], 0, N[1]]);
  }
  for (const [u, g] of [[-.02, -1], [tent + .02, 1]]) for (let i = 0; i < 8; i++) {
    const a = -.4 + (WIDE + .8) * i / 8, b = -.4 + (WIDE + .8) * (i + 1) / 8, y = v => ridge - (ridge - eave) * Math.abs(v - mid) / (mid + .4), N = p.dir(g, 0);
    k.poly([P(u, a, eave - .35), P(u, b, eave - .35), P(u, b, y(b)), P(u, a, y(a))], i % 2 ? crab : yellow, 0, [N[0], 0, N[1]]);
  }
  for (const [a, b] of [[[0, 0], [tent, 0]], [[tent, WIDE], [0, WIDE]], [[0, WIDE], [0, 0]]]) {
    const f = front(p.at(...b), p.at(...a)), out = f.n[0] * (p.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)[0] - p.at(tent / 2, mid)[0]) + f.n[1] * (p.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)[1] - p.at(tent / 2, mid)[1]) > 0 ? f : front(p.at(...a), p.at(...b));
    pane(k, out, 0, out.L, .12, eave - .3, '#6c7d80', { d: 0, finish: SURF.WINDOW });
    if (k.lod < 2) { const m = Math.round(out.L / 2.4); for (let i = 0; i <= m; i++) slab(k, out, Math.max(0, out.L * i / m - .07), Math.min(out.L, out.L * i / m + .07), 0, .12, .12, eave - .2, '#2f6b52'); slab(k, out, 0, out.L, 0, .14, 1, 1.12, crab); slab(k, out, 0, out.L, 0, .1, .12, .9, '#8f3230'); }
  }
  const flat = [p.at(tent, 0), p.at(LONG, 0), p.at(LONG, WIDE), p.at(tent, WIDE)];
  k.prism(flat, .12, 3.2, { wall: '#b9b3a6', finish: SURF.CLAPBOARD, glass: '#3a464b', refl: .4, bay: 2.1, floor: 3.1, win: [.74, .42], recess: .1, bars: [1, 0], metal: 0 }, { floor: '#8f908e', wall: crab, height: .35 });
  for (const [u, v] of [[29, 3], [35, 5.5], [42, 3.4]]) p.box(k, u, u + 1.8, v, v + 1.5, 3.2, 4.5, '#a9adaf');
  const shed = [p.at(-4.6, .4), p.at(-.3, .4), p.at(-.3, WIDE - .4), p.at(-4.6, WIDE - .4)]; k.prism(shed, .12, 3, { blank: true, wall: '#8a2f30', finish: SURF.CLAPBOARD }, '#8b8d8c');
  const S = p.side([-4.62, .4], [-4.62, WIDE - .4]), Q = p.dir(-1, 0), T = S.n[0] * Q[0] + S.n[1] * Q[1] > 0 ? S : p.side([-4.62, WIDE - .4], [-4.62, .4]);
  if (k.lod < 2) face(k, T, T.L / 2, 1.8, .06, T.L * .94, 1.9, (c, a, b) => { c.fillStyle = '#a3242b'; c.fillRect(0, 0, a, b); c.fillStyle = '#f4efe4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.rotate(-.03); c.font = `700 ${b * .24}px "Trebuchet MS", sans-serif`; c.fillText('the', a * .16, b * .24); c.font = `900 ${b * .5}px "Trebuchet MS", sans-serif`; c.fillText('BARKING CRAB', a * .5, b * .66, a * .92); c.restore(); });
  for (const v of [mid - .02]) {
    for (const u of [14.5, 17.5, 20.5]) beam(k, P(u, v, ridge - .1), P(u, v, ridge + .6), .1, '#77706a');
    p.box(k, 14, 21, v - .06, v + .06, ridge + .5, ridge + 1.6, crab);
    for (const g of [-1, 1]) { const a = p.side([14, v], [21, v]), f = a.n[0] * p.dir(0, g)[0] + a.n[1] * p.dir(0, g)[1] > 0 ? a : p.side([21, v], [14, v]); if (k.lod < 2) face(k, f, 3.5, ridge + 1.05, .09, 6.8, .95, letters('BARKING CRAB', '#fbf6ea', { font: '900 # Arial, sans-serif', stretch: 2 }), { glow: .4 }); }
  }
  for (let u = -4; u < LONG; u += k.lod ? 5 : 2.5) k.cyl(...p.at(u, -.3), .17, .17, -1.6, .2, '#5b5242', { seg: 6 });
  p.box(k, -8, 40, -4.4, -1.9, -.5, -.12, '#8f8778'); k.cyl(...p.at(-2.4, 1), .07, .05, 3, 11, '#dedcd5', { seg: 6 });
  const f = p.side([-2.4, 1], [0, 1]); flag(k, f, 0, .05, 10.8, 1.1, 1.8);
}
const crabRing = [p.at(-5, -.4), p.at(LONG, -.4), p.at(LONG, WIDE), p.at(-5, WIDE)];
export const fortPoint = [
  { name: 'Boston Fire Museum', home: 'seaport', outline: [FM], height: 13.9, wide: true, ghost: true, error: [.12, .7, 3], build: firehouse },
  { name: 'The Barking Crab', home: 'seaport', outline: [crabRing], height: 11, wide: true, ghost: true, error: [.12, .7, 3], build: crabShack }];
