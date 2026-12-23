import { SURF, circle, tidy, beam } from './kit.js';
import { Glasshouse, rgb } from './glasshouse.js';

const PI = Math.PI, E = [.8475, -.5308], O = [-755.7, 568.6];
const at = (a, b) => [O[0] + E[0] * a + E[1] * b, O[1] + E[1] * a - E[0] * b];
const ROT = Math.atan2(E[1], E[0]), HUB = [8, 14.5];
const TOP = 18, OUT = 28.3, FOOT = 21.3, CORE = 19.6, WEST = PI / 2;
const south = (r, b) => Math.asin((b - HUB[1]) / r);
const polar = (r, t) => [HUB[0] + Math.cos(t) * r, HUB[1] + Math.sin(t) * r];
const curve = (r, b, n) => { const e = south(r, b); return Array.from({ length: n + 1 }, (_, i) => at(...polar(r, WEST + (e - WEST) * i / n))); };
const bend = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return at(cx + Math.cos(t) * r, cy + Math.sin(t) * r); });
const conc = '#a79d8d', lit = '#b2a898', deep = '#8f8576', dark = '#1d2327', roof = '#8a8780';
const C = { finish: SURF.CONCRETE };
const NOTCH = 13.6;
const body = n => [at(1.2, NOTCH), at(1.2, 36), at(8, 36), ...curve(CORE, 5.2, n), at(14, 5.2), at(10, 9), at(10, NOTCH)];
const PYLON = [at(.6, 36.4), at(.6, 43), at(6.2, 43), at(6.2, 36.4)];
const SLAB = [at(8.2, 0), at(26, 0), at(26, 2), at(8.2, 2)];
const PIER = [at(31, 0), at(33.2, 0), at(33.2, 2), at(31, 2)];
const NOSE = [...bend(6.5, 3.2, 3.2, -PI / 2, -PI * 1.5, 8), at(8.2, 6.4), at(8.2, 0)];

export const sundaySchool = [{
  name: 'Christian Science Sunday School', home: 'backbay', height: 19, wide: true, clear: true, error: [.2, 1, 3.5],
  outline: [body(14), PYLON, SLAB, PIER, NOSE],
  build(k) {
    const near = k.lod === 0, mid = k.lod < 2, N = near ? 40 : mid ? 24 : 14, T = k.T;
    const blank = { wall: conc, finish: SURF.CONCRETE, blank: true };
    const up = (P, y) => P.map(([x, z]) => [x, y, z]);
    const band = (r, y0, y1, colour, spec = blank, b = 2) => { const L = curve(r, b, N); for (let i = 0; i < N; i++) k.wall(L[i + 1], L[i], y0, y1, { ...spec, wall: colour }); };
    const ledge = (r0, r1, y, colour, down, b = 2) => { const A = curve(r0, b, N), B = curve(r1, b, N); for (let i = 0; i < N; i++) k.poly(up([A[i], A[i + 1], B[i + 1], B[i]], y), colour, SURF.CONCRETE, [0, down ? -1 : 1, 0]); };
    const box = (a, b, w, d, y0, y1, colour = conc, o = {}) => { const [x, z] = at(a, b); k.box(x, z, w, d, y0, y1, colour, { rot: ROT, ...C, ...o }); };

    const B = tidy(body(N));
    k.prism(B, 0, TOP - .9, (i, p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3.4 ? { ...blank, wall: deep } : blank, false);
    k.cap(B, TOP - .9, roof, SURF.MEMBRANE);
    ledge(CORE - .1, OUT - .4, TOP - .9, roof, false);
    for (const R of [PYLON, SLAB, NOSE, PIER]) k.prism(R, 0, TOP, blank, lit);

    const glass = { ...blank, blank: false, glass: '#2b3940', refl: .42, bay: 3.05, win: [.96, .94], recess: .12, bars: [0, 0] };
    band(CORE + .15, 0, 3, dark, { ...glass, floor: 3 }, 5.2);
    band(FOOT + .6, 3, 3.7, lit); ledge(CORE, FOOT + .6, 3, deep, true); ledge(CORE, FOOT + .6, 3.7, lit, false);
    band(FOOT - .5, 3.7, 6.7, dark, { ...glass, floor: 1.5, win: [.94, .86], recess: .25 });
    if (mid) {
      const e = south(FOOT, 3.4), bays = Math.round((WEST - e) * FOOT / 3.05);
      for (let i = 0; i <= bays; i++) {
        const t = WEST + (e - WEST) * i / bays, turn = ROT - t;
        const put = (r, w, d, y0, y1, colour) => { const [x, z] = at(...polar(r, t)); k.box(x, z, d, w, y0, y1, colour, { rot: turn, ...C }); };
        put(FOOT - .55, .42, 2.3, 0, 3, lit);
        put(FOOT - .3, .3, .5, 3.7, 6.7, lit);
      }
      band(FOOT - .2, 5.05, 5.4, lit);
      ledge(FOOT - .5, FOOT - .2, 5.4, lit, false); ledge(FOOT - .5, FOOT - .2, 5.05, deep, true);
    }
    const low = curve(FOOT - .5, 2, N), high = curve(OUT, 2, N), rise = near ? .75 : 0;
    for (let i = 0; i < N; i++) {
      const [p, q, r, s] = [low[i], low[i + 1], high[i + 1], high[i]], out = at(...polar(1, WEST + (south(OUT, 2) - WEST) * (i + .5) / N)), hub = at(...HUB);
      k.poly([[p[0], 6.7 + rise, p[1]], [q[0], 6.7 + rise, q[1]], [r[0], 10.5 + rise, r[1]], [s[0], 10.5 + rise, s[1]]], deep, SURF.CONCRETE, [(out[0] - hub[0]) * .5, -1, (out[1] - hub[1]) * .5]);
    }
    if (near) {
      const e = south(OUT, 2.4), ribs = k.mobile ? 28 : 46;
      for (let i = 0; i <= ribs; i++) {
        const t = WEST - .015 + (e - WEST) * i / ribs, h = .17, side = [-Math.sin(t) * h, Math.cos(t) * h];
        const P = (r, s) => { const [a, b] = polar(r, t); return at(a + side[0] * s, b + side[1] * s); }, n = [P(0, 1)[0] - P(0, -1)[0], P(0, 1)[1] - P(0, -1)[1]];
        const [a0, a1, b0, b1] = [P(FOOT - .5, -1), P(FOOT - .5, 1), P(OUT - .02, -1), P(OUT - .02, 1)];
        for (const [f, g, s] of [[a0, b0, -1], [a1, b1, 1]]) k.poly([[f[0], 6.7, f[1]], [g[0], 10.5, g[1]], [g[0], 11.25, g[1]], [f[0], 7.45, f[1]]], conc, SURF.CONCRETE, [n[0] * s, 0, n[1] * s]);
        const o = [b0[0] - a0[0], b0[1] - a0[1]];
        k.poly([[a0[0], 6.7, a0[1]], [a1[0], 6.7, a1[1]], [b1[0], 10.5, b1[1]], [b0[0], 10.5, b0[1]]], lit, SURF.CONCRETE, [o[0] * .4, -Math.hypot(...o), o[1] * .4]);
      }
    }
    band(OUT, 10.5, 13, conc);
    band(OUT - .7, 13, 13.45, dark, { blank: true });
    ledge(OUT - .7, OUT, 13, lit, false); ledge(OUT - .7, OUT, 13.45, deep, true);
    band(OUT, 13.45, TOP, conc);
    ledge(OUT - .4, OUT, TOP, lit, false);
    { const L = curve(OUT - .4, 2, N); for (let i = 0; i < N; i++) k.wall(L[i], L[i + 1], TOP - .9, TOP, blank); }

    box(7.55, HUB[1] + (CORE + OUT) / 2, .9, OUT - CORE, 0, TOP, conc);
    box(6.65, 38.7, .9, 5.4, 0, TOP - .5, dark, { finish: 0 });
    if (mid) for (let y = 2.6; y < TOP; y += 2.6) box(6.65, 41.42, .9, .06, y, y + .1, deep, { finish: 0 });

    const arch = [28.5, 2.5, 5], steps = near ? 12 : 6;
    for (const [b, s] of [[0, 1], [2, -1]]) {
      const n = [-E[1] * s, 0, E[0] * s];
      let last = null;
      for (let i = 0; i <= steps; i++) {
        const t = PI - PI * i / steps, a = arch[0] + Math.cos(t) * arch[1], y = arch[2] + Math.sin(t) * arch[1], p = at(a, b);
        if (last) k.poly([[last[0], last[1], last[2]], [p[0], y, p[1]], [p[0], TOP, p[1]], [last[0], TOP, last[2]]], conc, SURF.CONCRETE, n);
        last = [p[0], y, p[1]];
      }
    }
    for (let i = 0; i < steps; i++) {
      const [t, u] = [PI - PI * i / steps, PI - PI * (i + 1) / steps], P = (w, b) => { const p = at(arch[0] + Math.cos(w) * arch[1], b); return [p[0], arch[2] + Math.sin(w) * arch[1], p[1]]; };
      const m = (t + u) / 2, d = at(-Math.cos(m), 0);
      k.poly([P(t, 0), P(u, 0), P(u, 2), P(t, 2)], deep, SURF.CONCRETE, [d[0] - O[0], -Math.sin(m), d[1] - O[1]]);
    }
    k.poly(up([at(26, 0), at(31, 0), at(31, 2), at(26, 2)], TOP), lit, SURF.CONCRETE, [0, 1, 0]);
    k.cap([at(8.2, 2), at(28, 2), at(28, 5.3), at(8.2, 5.3)], 7.5, lit, SURF.CONCRETE, true);
    k.cap([at(8.2, 2), at(20, 2), at(20, 9), at(8.2, 9)], TOP - .9, roof, SURF.MEMBRANE);
    { const [p, q] = [at(8.2, 6.4), at(10.05, 9)]; k.wall(q, p, 7.4, TOP, blank); k.wall(p, q, 7.4, TOP, blank); }
    if (near) k.bulbs(Array.from({ length: 7 }, (_, i) => { const [x, z] = at(12 + i * 2.6, 4.85); return [x, 5.4, z, '#ffe6bd']; }), .2, 1.4);

    const G = new Glasshouse(k, .9), warm = rgb(T, '#8d8576');
    { const [p, q] = [at(1.6, NOTCH - .12), at(9.6, NOTCH - .12)], w = [at(1.6, NOTCH - .04), at(9.6, NOTCH - .04)];
      G.room([[w[0][0], .5, w[0][1]], [w[1][0], .5, w[1][1]], [w[1][0], 2.9, w[1][1]], [w[0][0], 2.9, w[0][1]]], warm);
      G.pane([[p[0], .5, p[1]], [q[0], .5, q[1]], [q[0], 2.9, q[1]], [p[0], 2.9, p[1]]], 'clear');
      box(5.6, NOTCH - .16, 8.2, .3, 0, .5, lit); box(5.6, NOTCH - .16, 8.2, .3, 2.9, 3.4, lit);
      if (mid) for (let a = 1.6; a <= 9.7; a += 1.6) box(a, NOTCH - .16, .09, .16, .5, 2.9, dark, { finish: 0 });
      box(5.6, NOTCH - 1.0, 8.8, 2, 7.4, 8.6, conc, { bottom: true });
    }
    if (near) {
      for (const b of [19, 27]) { box(1.16, b, .1, 2.3, 0, 2.6, '#6d675d', { finish: 0 }); box(1.1, b, .06, .05, 0, 2.6, dark, { finish: 0 }); box(1.05, b - .2, .08, .06, 1, 1.3, '#b9b6ad', { finish: 0, metal: true }); }
      for (const y of [4.5, 9, 13.5]) { const p = at(1.19, 14), q = at(1.19, 36); beam(k, [p[0], y, p[1]], [q[0], y, q[1]], .05, deep); }
      for (const [a, b] of [[24, 30], [12, 41]]) { const [x, z] = at(a, b); k.cyl(x, z, .07, .07, TOP - .9, TOP + .9, dark, { seg: 6 }); k.box(x, z, .7, .4, TOP + .9, TOP + 1.35, '#3a3d3e', { rot: ROT }); }
    }
    if (mid) { const [x, z] = at(24, 10); k.box(x, z, 5, 3, TOP - .9, TOP + .5, '#b9b8b2', { rot: ROT }); k.cap(circle(...at(16, 26), 1.1, 12), TOP - .85, '#6f6d68'); }
    G.finish();
  },
}];
