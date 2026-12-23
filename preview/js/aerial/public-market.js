import { SURF, beam, tidy, rng } from './kit.js';
import { Shop, facing, front, xyz, CASES, CAFE } from './northend-parts.js';

const RING = [[-4.1, -244.4], [-52.6, -207.8], [-55.4, -206], [-58.2, -205.8], [-60.6, -207.2], [-62.2, -211.1], [-81.9, -246.3], [-94.3, -265.7], [-103.6, -281.4], [-99.4, -291], [-74.3, -306.4], [-72, -302.3], [-70.5, -308.2], [-66.4, -310.7], [-58.7, -309], [-56, -305.3], [-56.2, -301.6], [-37, -282.6], [-24.1, -269.7], [-19.9, -261.5], [-18, -262.8]];
const TOWERS = [[[-37.8, -249.8], [-33.1, -241.7], [-19.6, -249.6], [-24.1, -257.3]], [[-35.1, -274.9], [-30.2, -266.7], [-43.1, -259.5], [-47.7, -267.3]]];
const brick = '#a3553f', band = '#4c4146', stone = '#bcb4a6', red = '#7d2f2b', metal = '#7f8b92', TOP = 14.4;

export const publicMarket = [{
  name: 'Boston Public Market and Haymarket garage', home: 'civic', wide: true, ghost: true, height: 34, outline: [RING], error: [.12, .7, 3],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0, r = tidy(RING), n = r.length, S = new Shop(k, [...r, r[0]], .1), r0 = rng(7);
    const steel = f => f.a[0] < -90 && Math.abs(f.b[0] + 81.9) < .5;
    r.forEach((a, i) => {
      const b = r[(i + 1) % n], f = front(a, b), N3 = [f.n[0], 0, f.n[1]], market = (a[1] + b[1]) / 2 > -232, bays = Math.max(1, Math.round(f.L / 5.6)), w = f.L / bays, box = (s0, s1, d0, d1, y0, y1, c, o = {}) => S.box(s0, s1, d0, d1, y0, y1, c, { f, ...o });
      k.wall(f.at(0, -.9), f.at(f.L, -.9), 0, 4.5, { wall: '#5a3f3a', glass: '#4b565a', refl: .2, bay: f.L > 4 ? w / 3 : f.L, floor: 4.5, win: [.9, .86], recess: .1, bars: [0, 2], seed: i });
      k.poly([xyz(f, 0, 0, 4.5), xyz(f, f.L, 0, 4.5), xyz(f, f.L, -1, 4.5), xyz(f, 0, -1, 4.5)], '#8d867b', 0, [0, -1, 0]);
      k.wall(a, b, 4.5, 11.5, { wall: brick, finish: SURF.BRICK, glass: '#14171a', refl: .04, bay: f.L > 4 ? w / 2 : f.L, floor: 3.5, win: f.L > 4 ? [.62, .5] : [.7, .5], recess: .5, bars: [1, 1], seed: i + 3 });
      k.wall(a, b, 11.5, TOP, { wall: brick, finish: SURF.BRICK, blank: true });
      if (!mid) return;
      box(0, f.L, 0, .1, 4.4, 5.25, market ? '#8fae3c' : '#a39b8e');
      for (const [y, h, c, d] of [[5.35, .3, band, .04], [7.15, .32, stone, .12], [8.85, .3, band, .04], [10.65, .34, stone, .12], [11.15, .3, band, .04]]) box(0, f.L, 0, d, y, y + h, c, { finish: c === stone ? SURF.RUSTIC : SURF.BRICK });
      box(0, f.L, -.3, .16, TOP - .1, TOP + .5, stone, { finish: SURF.RUSTIC });
      for (let q = 0; q <= bays; q++) { const s = Math.min(f.L - .35, Math.max(.35, q * w)); if (f.L < 4 && q) continue; box(s - .4, s + .4, -.9, .06, 0, 4.4, stone, { finish: SURF.GRANITE }); if (near && market) for (const [y, c] of [[.35, '#c9a13b'], [.9, '#4f9ec0'], [1.45, '#8fae3c']]) box(s - .41, s + .41, -.2, .075, y, y + .5, c); if (f.L > 4) box(s - .07, s + .07, .02, .14, 5.6, TOP - .1, '#6f3a30', { metal: true }); }
      if (near && f.L > 4) for (let q = 0; q < bays * 2; q++) for (const y of [5.38, 8.88]) { const s = (q + .5) * w / 2, e = w * .155; for (const t of [-e, 0, e]) box(s + t - .04, s + t + .04, .0, .08, y, y + 1.75, red, { metal: true }); box(s - e, s + e, 0, .1, y + .75, y + .83, red, { metal: true }); }
      if (steel(f)) { k.poly([xyz(f, .6, .3, 5.3), xyz(f, f.L - .6, .3, 5.3), xyz(f, f.L - .6, .3, 12.6), xyz(f, .6, .3, 12.6)], '#56626b', 0, N3, true); for (let s = 1; s < f.L - .6; s += near ? 1.45 : 4.4) { beam(k, xyz(f, s, 1.9, 4.9), xyz(f, s, .35, 13), .14, metal, { metal: true }); box(s - .05, s + .05, .3, .5, 5.3, 12.6, '#39434b', { metal: true }); } for (const y of [7.2, 9, 10.8]) box(.6, f.L - .6, .3, .42, y, y + .14, metal, { metal: true }); k.poly([xyz(f, .6, .3, 5.6), xyz(f, f.L - .6, .3, 5.6), xyz(f, f.L - .6, 2.4, 4.7), xyz(f, .6, 2.4, 4.7)], '#9db0b0', 0, [f.n[0] * .4, 1, f.n[1] * .4], true); }
    });
    k.cap(r, TOP - .5, '#6d6c69', SURF.CONCRETE);
    const u = [.87, -.49], v = [.49, .87], O = [-76, -268];
    if (mid) for (let q = 0; q < 3; q++) for (let i = 0; i < (near ? 11 : 6); i++) { const s = i * (near ? 2.7 : 5) - 12, c = [O[0] + v[0] * s + u[0] * (q * 9.5 - 5), O[1] + v[1] * s + u[1] * (q * 9.5 - 5)]; k.box(c[0], c[1], 4.6, .1, TOP - .49, TOP - .47, '#d9d8d2', { rot: Math.atan2(u[1], u[0]) }); if (r0() < .6) { const g = [c[0] + v[0] * 1.35, c[1] + v[1] * 1.35], col = ['#d8dadb', '#33383d', '#8a2f2c', '#3d5a78', '#a9acad'][r0() * 5 | 0], rot = Math.atan2(u[1], u[0]); k.box(g[0], g[1], 4.3, 1.8, TOP - .3, TOP + .3, col, { rot }); k.box(g[0], g[1], 2.3, 1.6, TOP + .3, TOP + .85, '#2a3238', { rot }); } }
    const lift = [[-57.6, -239], [-43.6, -214.6], [-8.6, -241.2], [-17.1, -256.8]];
    k.prism(lift, TOP, 18.6, { wall: metal, glass: '#32525c', refl: .5, bay: 2.4, floor: 4.2, win: [.8, .72], recess: .08, bars: [0, 1], metal: .5 }, { floor: '#a8a9a5', wall: metal, height: .5, thick: .25 });
    TOWERS.forEach((t, i) => {
      const q = tidy(t), y0 = 25.4, y1 = 31, cm = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
      k.prism(q, TOP - .5, y0, { wall: brick, finish: SURF.BRICK, blank: true }, false);
      q.forEach((a, j) => { const b = q[(j + 1) % 4], f = front(a, b); k.wall(a, b, y0, y1, { wall: '#8d999f', glass: '#2d363c', refl: .1, bay: f.L / 2, floor: near ? .8 : 1.4, win: [.92, .5], recess: .2, bars: [0, 0], metal: .4 }); if (mid) { S.box(f.L / 2 - .7, f.L / 2 + .7, 0, .3, y0 - 4, y1, metal, { f, metal: true }); S.box(f.L / 2 - .06, f.L / 2 + .06, .3, .42, y0 - 4, y1, '#39434b', { f }); for (const y of [17, 19.5, 22]) S.box(0, f.L, 0, .05, y, y + .28, band, { f, finish: SURF.BRICK }); } });
      const [a, b, c, d] = q, m1 = cm(a, b, .5), m2 = cm(d, c, .5), P = (p, y) => [p[0], y, p[1]], hi = y1 + 2.4, lo = y1 + .2;
      for (const [p, s, e, g] of [[a, d, m2, m1], [b, c, m2, m1]]) { k.poly([P(p, hi), P(s, hi), P(e, lo), P(g, lo)], '#6b767d', 0, [(g[0] - p[0]) * .3, 1, (g[1] - p[1]) * .3], true); const o = [p[0] - g[0], 0, p[1] - g[1]]; k.poly([P(p, y1), P(s, y1), P(s, hi), P(p, hi)], '#8d999f', 0, o, true); }
      for (const [p, s, g] of [[a, b, m1], [d, c, m2]]) { const o = [p[0] - (p === a ? d : a)[0], 0, p[1] - (p === a ? d : a)[1]]; k.poly([P(p, y1), P(g, y1), P(g, lo), P(p, hi)], '#8d999f', 0, o, true); k.poly([P(g, y1), P(s, y1), P(s, hi), P(g, lo)], '#8d999f', 0, o, true); }
    });
    const f = r.map((a, i) => front(a, r[(i + 1) % n])).find(q => Math.abs(q.b[0] + 62.2) < .5 && q.L > 20) || front(r[0], r[1]);
    S.signs.words(facing(f, f.L - 9.3, 6.32, .14), 'fira', 'BOSTON PUBLIC MARKET', { h: 1.15, w: 16.5, depth: .1, col: '#e4e6e4', side: '#8b8e8e', lit: .5 }); S.done();
  },
}];
