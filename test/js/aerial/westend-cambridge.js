import { SURF, PROFILE, place, edges, strip, plant, units, signOn, along, turn, facing, span, tidy, inset, archWindow, gableWindow } from './westend-parts.js';
import { disc, arch, beam, ledge } from './kit.js';
import { frame, slab, lattice, panels, curtain, awning, quad, tone } from './cambridge-parts.js';

const roof = (k, ring, y, wall, floor = '#c6c7c3', height = 1.1) => k.roof(ring, y, { floor, wall, height, thick: .35 });
const base = { home: 'beacon', wide: true, ghost: true, error: [.15, .8, 3] };
const BRICK = '#8c4a3a', WHITE = '#e6e1d3', STONE = '#d3cab6';

const CO = [314.9, -363.4], CU = [.9994, -.034], CN = [.034, .9994];
const cp = (s, d) => [CO[0] + CU[0] * s + CN[0] * d, CO[1] + CU[1] * s + CN[1] * d];
const cbox = (a, b, c, d) => [cp(a, c), cp(b, c), cp(b, d), cp(a, d)];
const oldWest = {
  ...base, name: 'Old West Church', height: 35, outline: [[[301.9, -391.4], [325.7, -392.4], [326.7, -369.3], [320.7, -369.1], [320.9, -363.6], [309.2, -363.2], [308.9, -368.6], [302.9, -368.3]]],
  build(k) {
    const body = cbox(-12, 12, -28.6, -5.4), front = cbox(-6, 6, -9, 0), brick = { wall: BRICK, finish: SURF.FLEMISH, blank: true }, slate = '#3f474d', rot = Math.atan2(CU[1], CU[0]);
    const E = 12.6;
    k.prism(body, 0, E, brick, false); k.cap(body, E, slate);
    const R = (s, d, y) => { const p = cp(s, d); return [p[0], y, p[1]]; };
    for (const s of [-1, 1]) k.poly([R(s * 12.5, -29, E), R(s * 12.5, -5, E), R(0, -5, 19.4), R(0, -29, 19.4)], slate, SURF.SLATE, [CU[0] * s * 6.8, 12.5, CU[1] * s * 6.8]);
    k.poly([R(-12, -28.6, E), R(12, -28.6, E), R(0, -28.6, 19.2)], BRICK, SURF.FLEMISH, [-CN[0], 0, -CN[1]]);
    k.poly([R(-12, -5.4, E), R(12, -5.4, E), R(6.5, -5.4, 17.4), R(-6.5, -5.4, 17.4)], BRICK, SURF.FLEMISH, [CN[0], 0, CN[1]]);
    k.prism(front, 0, 13.6, brick, false);
    const second = cbox(-5.6, 5.6, -8.4, -.35), third = cbox(-4.7, 4.7, -7.8, -.9), bell = cbox(-3, 3, -7.2, -1.5);
    k.prism(second, 13.6, 19, brick, false); k.prism(third, 19, 22.2, brick, false); k.cap(third, 22.2, WHITE);
    k.prism(bell, 22.2, 27.6, { wall: WHITE, blank: true }, WHITE);
    const [bx, bz] = cp(0, -4.35);
    k.dome(bx, bz, 2.7, 28, 2.5, '#8fb3a2', { seg: 20, rings: 7 });
    if (k.lod > 1) return;
    k.sweep(body, E, PROFILE.cornice, WHITE); k.sweep(body, 6.6, PROFILE.band, STONE);
    k.sweep(front, 13.6, PROFILE.cornice, WHITE); k.sweep(second, 19, PROFILE.cornice, WHITE); k.sweep(third, 22.2, PROFILE.cornice, WHITE); k.sweep(bell, 27.7, PROFILE.cornice, WHITE);
    for (const e of edges(body)) if (e.l > 20) { const n = 5; for (let i = 0; i < n; i++) { const t = e.l * (i + .6) / (n + .2); if (e.n[1] > .8 && Math.abs(t - e.l / 2) < 8) continue; gableWindow(k, e.a, e.b, t, 1.8, 1.5, 3, { trim: STONE, bars: [2, 4] }); gableWindow(k, e.a, e.b, t, 7.7, 1.5, 3.4, { trim: STONE, bars: [2, 5] }); } }
    for (const [t] of [[-9.2], [9.2]]) { const a = cp(-12, -5.4), b = cp(12, -5.4); gableWindow(k, a, b, t + 12, 1.8, 1.4, 2.8, { trim: STONE, bars: [2, 4] }); gableWindow(k, a, b, t + 12, 7.7, 1.4, 3.2, { trim: STONE, bars: [2, 5] }); }
    const a = cp(-6, 0), b = cp(6, 0);
    for (const t of [.45, 3.15, 4.15, 7.85, 8.85, 11.55]) { const c = along(a, b, t, .14); k.box(c[0], c[1], .62, .28, 1.4, 12.9, '#9b5644', { rot, finish: SURF.FLEMISH }); k.box(c[0], c[1], .8, .4, 12.5, 12.95, STONE, { rot }); }
    for (const [t, w] of [[1.8, 1.7], [6, 2.4], [10.2, 1.7]]) {
      k.wall(along(a, b, t - w / 2 - .15, .05), along(a, b, t + w / 2 + .15, .05), 1.4, 5.5, STONE); k.wall(along(a, b, t - w / 2, .1), along(a, b, t + w / 2, .1), 1.4, 5.3, { wall: '#2f7168', glass: '#28625a', refl: 0, bay: w / 2, floor: 1.95, win: [.78, .78], recess: .05, bars: [0, 0] });
      ledge(k, along(a, b, t - .8), along(a, b, t + .8), .08, 6.5, 7.4, STONE); gableWindow(k, a, b, t, 8.4, 1.75, 3.6, { trim: STONE, bars: [2, 5] });
    }
    for (const e of edges(second)) { const L = e.l, n = L > 10 ? 3 : 2; for (let i = 0; i < n; i++) archWindow(k, e.a, e.b, L * (i + .5) / n, 14.7, 1.35, 3.2, { trim: WHITE, frame: WHITE, glass: '#48545c' }); for (let i = 0; i <= n; i++) for (const s of n === 3 && i > 0 && i < n ? [-.5, .5] : [0]) { const c = along(e.a, e.b, Math.min(L - .3, Math.max(.3, L * i / n + s)), .12); k.box(c[0], c[1], .46, .24, 13.9, 18.4, WHITE, { rot: turn(e.a, e.b) }); } }
    for (const e of edges(third)) { const c = along(e.a, e.b, e.l / 2, .08), d = along(e.a, e.b, e.l / 2, .14), h = along(e.a, e.b, e.l / 2, .2); disc(k, c[0], 20.6, c[1], 1.35, e.n, '#d8c78c', { seg: 24 }); disc(k, d[0], 20.6, d[1], 1.22, e.n, '#262c31', { seg: 24 }); if (!k.lod) for (const [q, l] of [[1.1, .95], [-.5, .66]]) beam(k, [h[0], 20.6, h[1]], [h[0] + -e.n[1] * -Math.sin(q) * l, 20.6 + Math.cos(q) * l, h[1] + e.n[0] * -Math.sin(q) * l], .09, '#e0cd8a'); if (e.l > 9) for (const t of [1.5, e.l - 1.5]) gableWindow(k, e.a, e.b, t, 20, 1.3, .95, { trim: WHITE, bars: [2, 1], sill: false, lintel: false }); }
    const f = cp(-2.9, -.1), g = cp(2.9, -.1); k.poly([[f[0], 22.4, f[1]], [g[0], 22.4, g[1]], [(f[0] + g[0]) / 2, 23.7, (f[1] + g[1]) / 2]], WHITE, 0, [CN[0], 0, CN[1]]);
    for (const e of edges(bell)) { archWindow(k, e.a, e.b, e.l / 2, 23.6, 1.7, 3.2, { trim: WHITE, glass: '#20262a', bars: false }); for (const t of [.45, 1.15, e.l - 1.15, e.l - .45]) { const c = along(e.a, e.b, t, .32); k.cyl(c[0], c[1], .23, .2, 22.7, 27.1, WHITE, { seg: 8 }); } }
    k.cyl(bx, bz, .16, .05, 30.4, 34, '#8b7d4c', { seg: 6 }); const v = [bx, bz]; k.box(v[0], v[1], 1.9, .08, 32.6, 33.1, '#c8a94f', { rot: .5 }); k.box(v[0], v[1], 1.2, .06, 31.6, 31.7, '#5c553f', { rot: 0 }); k.box(v[0], v[1], .06, 1.2, 31.6, 31.7, '#5c553f', { rot: 0 });
    for (let i = 0; i < 7; i++) { const c = cp(0, .25 + (7 - i) * .36); k.box(c[0], c[1], 9.6, .4, 0, .2 * (i + 1), '#aaa79f', { rot }); }
    const pad = cp(0, .15); k.box(pad[0], pad[1], 9.6, .5, 0, 1.4, '#aaa79f', { rot });
  },
};
const fence = {
  name: 'Old West Church fence', home: 'beacon', bare: true, open: true, height: 3, outline: [cbox(-13, 13, 6, 19)], error: [.1, .5, 2],
  build(k) {
    if (k.lod > 1) return;
    const iron = '#25292b', rail = (a, b) => { k.fins(a, b, .15, 1.75, { every: k.lod || k.mobile ? .9 : .22, w: .04, out: .04, colour: iron }); for (const y of [.35, 1.55]) { const c = along(a, b, span(a, b) / 2, .02); k.box(c[0], c[1], span(a, b), .06, y, y + .07, iron, { rot: turn(a, b) }); } };
    for (const s of [-1, 1]) { const x = s * 1.9; rail(cp(x, 18.6), cp(x, 6)); rail(cp(Math.min(x, s * 12.5), 18.6), cp(Math.max(x, s * 12.5), 18.6)); }
    k.poly([cp(-1.7, 3.2), cp(1.7, 3.2), cp(1.7, 19), cp(-1.7, 19)].map(p => [p[0], .03, p[1]]), '#a8a49a', SURF.NONE, [0, 1, 0]);
  },
};

const OA = [279.8, -347.4], OB = [295.7, -348];
const otis = {
  ...base, name: 'First Harrison Gray Otis House', height: 19, outline: [[[295.7, -348], [279.8, -347.4], [279.1, -365.1], [282.6, -365.3], [282.5, -369.6], [278.4, -369.5], [278.2, -374.6], [282.5, -374.7], [282.4, -379.1], [293.8, -379.5], [294.3, -365.8], [286.6, -365.5], [286.9, -358.4], [295.4, -358.7]]],
  build(k) {
    const L = span(OA, OB), main = [OA, OB, along(OA, OB, L, -11.6), along(OA, OB, 0, -11.6)], brick = { wall: '#85483a', finish: SURF.FLEMISH, glass: '#8f9a93', refl: .25, bay: 3.2, floor: 4.1, win: [.42, .5], recess: .16, bars: [1, 3] }, blank = { ...brick, blank: true }, E = 12.4, rot = turn(OA, OB);
    k.prism(main, 0, E, (i, a, b) => facing(a, b)[1] > .9 ? blank : brick, false); k.cap(main, E, '#4d4f52'); k.pitched(main, E, 15.4, '#575b5f', { hip: .9, eaves: .55 });
    k.prism([along(OA, OB, 1, -11.6), along(OA, OB, 7.3, -11.6), along(OA, OB, 7.1, -18), along(OA, OB, .8, -18)], 0, 10.6, brick, '#6a6a6a');
    k.prism([along(OA, OB, 2.6, -18), along(OA, OB, 14.2, -18), along(OA, OB, 14, -31.6), along(OA, OB, 2.4, -31.6)], 0, 11.4, brick, '#6a6a6a');
    for (const [s, d] of [[.7, -3.4], [L - .7, -3.4], [.7, -9], [L - .7, -9]]) { const c = along(OA, OB, s, d); k.box(c[0], c[1], .95, 1.7, E - .5, 17.6, '#8c4c3c', { rot, finish: SURF.BRICK }); k.box(c[0], c[1], 1.15, 1.9, 17.6, 17.85, STONE, { rot }); }
    if (k.lod > 1) return;
    k.sweep(main, E, PROFILE.cornice, '#4b403a'); k.sweep(main, E - .75, PROFILE.band, WHITE); k.sweep(main, 4.55, PROFILE.band, WHITE); k.sweep(main, 9.15, PROFILE.band, WHITE);
    for (const t of [2.1, 5, L - 5, L - 2.1]) { gableWindow(k, OA, OB, t, 1.35, 1.15, 2.3, { trim: WHITE, bars: [2, 5] }); gableWindow(k, OA, OB, t, 5.6, 1.15, 2.3, { trim: WHITE, bars: [2, 5] }); gableWindow(k, OA, OB, t, 9.7, 1.15, 1.15, { trim: WHITE, bars: [2, 2] }); }
    const m = L / 2, n = facing(OA, OB), fan = (y, w, glass) => { const p = along(OA, OB, m, .06), q = along(OA, OB, m, .12); arch(k, p[0], y, p[1], w + .5, w / 2 + .3, n, WHITE, { rim: .25, foot: .04, out: .16 }); arch(k, q[0], y + .04, q[1], w, w / 2, n, glass); };
    fan(9.65, 2.1, '#69757a');
    k.wall(along(OA, OB, m - 1.35, .05), along(OA, OB, m + 1.35, .05), 5.3, 7.9, WHITE); archWindow(k, OA, OB, m, 5.5, 1.1, 3, { trim: WHITE, frame: WHITE, glass: '#4c585e' }); for (const s of [-1.02, 1.02]) k.wall(along(OA, OB, m + s - .22, .12), along(OA, OB, m + s + .22, .12), 5.6, 7.5, { wall: WHITE, glass: '#4c585e', refl: .3, bay: .44, floor: 1.9, win: [.85, .95], recess: .04, bars: [0, 4] });
    k.wall(along(OA, OB, m - 1.45, .05), along(OA, OB, m + 1.45, .05), .5, 3.1, WHITE); fan(3.05, 2.4, '#39444a');
    k.wall(along(OA, OB, m - .55, .1), along(OA, OB, m + .55, .1), .5, 2.95, '#d3c493'); for (const s of [-1.02, 1.02]) k.wall(along(OA, OB, m + s - .24, .08), along(OA, OB, m + s + .24, .08), 1.1, 2.9, '#2c363c');
    for (const s of [0, 1, 2]) { const c = along(OA, OB, m, .5 + s * .34); k.box(c[0], c[1], 3 + s * .3, .36, 0, .5 - s * .16, '#b5b1a5', { rot }); }
  },
};

const block = (name, rings, height, build, more = {}) => ({ ...base, error: [.2, 1, 3], name, outline: rings, height, build(k) { build(k, tidy(rings[0])); }, ...more });
const shopSpec = (wall = '#4a4d4e') => ({ wall, glass: '#5b6c73', refl: .35, bay: 4.6, floor: 5, win: [.88, .74], recess: .35, bars: [2, 0] });

const WYN = [[108.6, -348.1], [107.5, -407.3], [129.1, -407.6], [130.6, -348.5]];
const wyndham = block('Wyndham Boston Beacon Hill', [WYN], 47, (k, r) => {
  const stone = '#d3c8b4', top = 38.3, far = k.lod > 1;
  const room = { wall: '#8b745e', finish: SURF.NONE, glass: '#41627a', refl: .42, bay: 3.7, floor: 2.74, win: [.6, .84], recess: .06, bars: [1, 0] };
  const shop = { wall: '#6f675b', glass: '#5b6c73', refl: .35, bay: 3.7, floor: 4.6, win: [.9, .86], recess: .2, bars: [2, 1] };
  for (const e of edges(r)) {
    const f = frame(e.a, e.b);
    if (e.l < 25) { panels(k, f, { y0: 0, y1: top, cols: 7, rows: 14, colour: stone, seed: 3 + e.i, streak: .09 }); continue; }
    const bays = Math.round(e.l / 3.7), street = e.n[0] < 0;
    k.wall(f.p(0, far ? 0 : -.42), f.p(f.L, far ? 0 : -.42), 5.4, top, far ? { ...room, wall: stone, win: [.44, .5] } : room, 0, e.i);
    k.wall(f.p(0, -.5), f.p(f.L, -.5), 0, 5.4, street ? shop : stone, 0, e.i);
    if (far) continue;
    lattice(k, f, { y0: 5.4, y1: top, bays, floors: 12, pier: [.62, .16], band: [.72, .07], back: .46, colour: stone, spandrel: '#cbbfa9' });
    slab(k, f, 0, f.L, 4.5, 5.4, -.5, .34, stone);
    for (let i = 0; i <= bays; i++) { const t = Math.min(f.L - .36, Math.max(.36, f.L * i / bays)); slab(k, f, t - .36, t + .36, .5, 4.5, -.5, .26, stone, { lo: .78 }); slab(k, f, t - .42, t + .42, 0, .5, -.5, .33, '#8d857a', { lo: .7 }); }
    if (!street) continue;
    for (let i = 0; i < bays; i++) if (i < 6 || i > 8) awning(k, f, f.L * i / bays + .42, f.L * (i + 1) / bays - .42, 4.2, { out: 1, drop: .62, colour: '#7d93a3', base: -.1 });
    k.fins(f.p(0, .18), f.p(f.L, .18), 5.4, 6.15, { every: k.mobile ? .62 : .42, w: .13, out: .13, colour: '#e8e4d9' }); slab(k, f, 0, f.L, 6.15, 6.3, .12, .38, '#efebe0');
    const t0 = f.L * 6 / bays, t1 = f.L * 9 / bays;
    slab(k, f, t0 - .3, t1 + .3, 3.75, 4.45, .2, 2.5, '#ded6c6'); slab(k, f, t0 - .4, t1 + .4, 4.45, 4.6, .2, 2.6, '#8d857a');
    for (const t of [t0 + .5, t1 - .5]) { slab(k, f, t - .38, t + .38, 0, 3.75, 1.5, 2.26, '#6f4f3e', { finish: SURF.GRANITE, lo: .8 }); slab(k, f, t - .46, t + .46, 0, .35, 1.42, 2.34, '#5a4134'); }
  }
  k.prism(inset(r, far ? 0 : .3), top, 41, { wall: '#c9bda7', glass: '#3f7199', refl: .55, bay: 3.1, floor: 2.7, win: [.95, .9], recess: .08, bars: [1, 0] }, false);
  const lid = inset(r, far ? 0 : -.85); k.prism(lid, 41, 41.9, '#e6dfcf', false); k.cap(lid, 41, '#a79f90', 0, true); k.roof(lid, 41.9, { floor: '#77777a', wall: '#e6dfcf', height: .35, thick: .5 });
  plant(k, 120, -381, 9, 16, 41.9, 46, .02, { wall: '#cfc6b4', fans: 3 }); units(k, r, 41.9, 7, 0);
  if (!far) { k.box(120.5, -365, 5, 6, 41.9, 45.4, '#cbbfa9'); for (const [x, z] of [[113, -354], [125, -356], [114, -399]]) k.cyl(x, z, .28, .28, 41.9, 43.1, '#8f9598', { seg: 8 }); k.cyl(126, -401, .07, .04, 41.9, 49.5, '#9aa0a2', { seg: 5 }); }
});

const arcTo = (x, z, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
export const PAVILION = [[108.6, -348.1], [108.75, -341.1], ...arcTo(112.15, -341.1, 3.4, Math.PI, Math.PI / 2, 5).slice(1), [131.7, -337.7], [132.3, -348.5]];
const wyndhamShops = block('Cambridge Street at Blossom', [[[108.6, -348.1], [108.8, -337.7], [131.7, -337.7], [132.3, -348.5]]], 10, k => {
  const r = tidy(PAVILION), stone = '#d9cfbc', far = k.lod > 1;
  k.prism(inset(r, .3), 4.9, 7.3, { wall: '#3b3f42', glass: '#2f4452', refl: .5, bay: 1.55, floor: 2.4, win: [.93, .92], recess: .06, bars: [0, 0], metal: .5 }, false);
  for (const e of edges(r)) {
    const f = frame(e.a, e.b), front = e.n[1] > .25 && e.l > .2 || e.n[0] < -.5;
    if (!front || far) { panels(k, f, { y0: 0, y1: 4.9, cols: Math.max(1, Math.round(e.l / 2.2)), rows: 3, colour: stone, seed: e.i }); slab(k, f, 0, f.L, 4.9, 7.7, -.3, 0, stone, { left: false, right: false }); continue; }
    const n = Math.max(1, Math.round(e.l / 3.35));
    const x = e.l < 2 ? .02 : 0;
    slab(k, f, -x, f.L + x, 3.7, 4.05, -.35, .05, stone, { left: false, right: false }); slab(k, f, -x, f.L + x, 4.05, 4.9, -.35, .12, stone, { left: false, right: false }); slab(k, f, -x, f.L + x, 7.3, 7.9, -.35, .12, stone, { left: false, right: false });
    for (let i = 0; i <= n; i++) { const t = f.L * i / n, w = e.l > 4 && i && i < n ? .3 : .2; slab(k, f, Math.max(-x, t - w), Math.min(f.L + x, t + w), 0, 3.7, -.35, .07, stone, { lo: .74, top: false }); slab(k, f, Math.max(0, t - w * .5), Math.min(f.L, t + w * .5), 4.9, 7.3, -.3, .02, stone, { top: false, bottom: false }); }
  }
  const X = [106.3, 113.6, 120.6, 127.4, 134.2], Y = [9.75, 8.15, 9, 8.1, 8.75], z0 = -348.3, z1 = -335.5, skin = '#d4d8d6', under = '#c9a998';
  for (let i = 0; i < 4; i++) {
    const a = X[i], b = X[i + 1], p = Y[i], q = Y[i + 1], up = [p - q, b - a, 0];
    quad(k, [[a, p, z0], [b, q, z0], [b, q, z1], [a, p, z1]], [tone(k, skin, .96)], up, 0, true);
    quad(k, [[a, p - .34, z0], [b, q - .34, z0], [b, q - .34, z1], [a, p - .34, z1]], [tone(k, under, .5), tone(k, under, .5), tone(k, under, .95), tone(k, under, .95)], up.map(v => -v));
    quad(k, [[a, p - .42, z1], [b, q - .42, z1], [b, q, z1], [a, p, z1]], [tone(k, skin, .88), tone(k, skin, .88), tone(k, skin), tone(k, skin)], [0, 0, 1], 0, true);
  }
  for (const [x, y, s] of [[X[0], Y[0], -1], [X[4], Y[4], 1]]) quad(k, [[x, y - .42, z0], [x, y - .42, z1], [x, y, z1], [x, y, z0]], [tone(k, skin, .9)], [s, 0, 0], 0, true);
  k.cap(r, 7.9, '#8c8c88');
  for (const e of edges(r)) if (e.l > .2) { const f = frame(e.a, e.b), y = x => { const i = Math.min(3, Math.max(0, X.findIndex((v, j) => x < X[j + 1]))); return Y[i] + (Y[i + 1] - Y[i]) * (x - X[i]) / (X[i + 1] - X[i]) - .34; }, n = Math.max(1, Math.round(e.l / 3.3)); for (let i = 0; i < n; i++) { const a = f.p(f.L * i / n), b = f.p(f.L * (i + 1) / n); quad(k, [[a[0], 7.85, a[1]], [b[0], 7.85, b[1]], [b[0], y(b[0]), b[1]], [a[0], y(a[0]), a[1]]], [tone(k, '#55636c', .8)], [f.n[0], 0, f.n[1]]); } }
});

export const PLAZA = [[181.5, -340.6], [145.5, -339.9], [145.5, -339.2], [137.5, -339.2], [137.3, -360], [143.7, -360.2], [143.5, -370], [182.9, -370.8], [183, -366.5], [191.5, -366.7], [191.6, -365.5], [202, -365.6], [202.5, -343.3], [192.2, -343.1], [192.2, -342.1], [181.6, -341.7]];
const plaza = block('Charles River Plaza, 175 Cambridge Street', [PLAZA], 26, (k, r) => {
  const stone = '#d5c9b3', granite = '#7c675a', far = k.lod > 1, H = 21.2;
  const pane = { wall: '#9aa6a8', glass: '#4f7f9b', refl: .5, bay: 2.25, floor: 4.05, win: [.95, .94], recess: .05, bars: [0, 1], metal: .3 };
  const low = { wall: '#7d7163', glass: '#54666e', refl: .4, bay: 4.5, floor: 5, win: [.82, .7], recess: .35, bars: [2, 0] };
  if (far) { k.prism(r, 0, 5, low, false); k.prism(r, 5, H, { ...pane, wall: stone, bay: 4.5, win: [.66, .62] }, false); }
  else for (const e of edges(r)) {
    const f = frame(e.a, e.b), south = e.n[1] > .8;
    if (e.l < 2.4) { slab(k, f, 0, f.L, 0, H, -.5, 0, stone, { left: false, right: false, bottom: false, lo: .8 }); continue; }
    const glassy = south && e.a[0] > 191, bays = Math.max(1, Math.round(e.l / 4.5));
    if (glassy) {
      curtain(k, f, 0, f.L, 4.7, H, .12, { cols: 6, floors: 4 });
      for (const t of [.9, 5.15, f.L - .9]) { k.cyl(...f.p(t, -.7), .34, .34, 0, 4.7, '#c9c1b2', { seg: 14, cap: false }); k.cyl(...f.p(t, -.7), .42, .42, 0, .25, '#8a8378', { seg: 14 }); }
      k.wall(f.p(0, -3.2), f.p(f.L, -3.2), 0, 4.7, { wall: '#5c5f60', glass: '#6c7f86', refl: .35, bay: 1.7, floor: 2.3, win: [.9, .5], recess: .1, bars: [0, 6], metal: .5 });
      quad(k, [f.at(0, -3.2, 4.7), f.at(f.L, -3.2, 4.7), f.at(f.L, .1, 4.7), f.at(0, .1, 4.7)], [tone(k, '#b9b2a4', .35), tone(k, '#b9b2a4', .35), tone(k, '#b9b2a4', .7), tone(k, '#b9b2a4', .7)], [0, -1, 0]);
      continue;
    }
    k.wall(f.p(0, -.42), f.p(f.L, -.42), 5, H, pane, 0, e.i);
    lattice(k, f, { y0: 5, y1: H, bays, floors: 4, pier: [1.25, .13], band: [1.35, .06], back: .46, colour: stone, soot: .8 });
    for (let j = 1; j < 4; j++) slab(k, f, 0, f.L, 5 + j * 4.05 + .53, 5 + j * 4.05 + .6, .05, .2, '#b8ab94', { left: false, right: false });
    if (!south) { k.wall(f.p(0, -.3), f.p(f.L, -.3), 0, 5, low, 0, e.i); slab(k, f, 0, f.L, 4.4, 5, -.4, .1, stone); for (let i = 0; i <= bays; i++) { const t = f.L * i / bays; slab(k, f, Math.max(0, t - .5), Math.min(f.L, t + .5), 0, 4.4, -.4, .08, stone, { lo: .75, top: false }); } continue; }
    slab(k, f, 0, f.L, 4.15, 5.05, -.5, .14, stone, { left: false, right: false }); slab(k, f, 0, f.L, 5.05, 5.18, -.5, .26, '#e0d6c2', { left: false, right: false });
    for (let i = 0; i <= bays; i++) { const t = f.L * i / bays, a = Math.max(0, t - .5), b = Math.min(f.L, t + .5); if (e.l < 9 && i === 1 && bays === 2) continue; slab(k, f, a, b, 1, 4.15, -.5, .1, stone, { lo: .84, top: false, bottom: false }); slab(k, f, Math.max(0, a - .04), Math.min(f.L, b + .04), 0, 1, -.5, .15, granite, { finish: SURF.GRANITE, lo: .7 }); }
    if (e.l > 30) for (const t of [4.5, 15.5, 26.5]) curtain(k, f, t, t + 6.6, 5.3, H - .2, 1.05, { cols: 4, floors: 4 });
  }
  const lid = inset(r, far ? 0 : -1.15); k.prism(lid, H, H + .42, '#e9e5da', false); k.cap(lid, H, '#8f887c', 0, true); k.roof(lid, H + .42, { floor: '#85868a', wall: '#e9e5da', height: .25, thick: .4 });
  k.prism([[179, -366], [190, -364], [190, -346], [179, -345.5]], H + .4, 25.4, { wall: '#b3b5b2', glass: '#6b7072', refl: .1, bay: 1.2, floor: 4, win: [.6, .7], recess: .12, bars: [0, 4] }, '#a5a7a5'); units(k, r, H + .4, 9, 0);
  plant(k, 156, -357, 14, 7, H + .4, 24.2, 0, { wall: '#bdbfbb', fans: 4 });
});

const SIM = [[211.9, -402.7], [205.6, -410.3], [202.2, -410.2], [202.2, -409.1], [160, -405.4], [137.1, -407.7], [136.8, -409.5], [130.9, -409.5], [129.3, -412.2], [127.7, -412.1], [127.7, -437.9], [128.6, -437.9], [128.6, -448.8], [153.7, -449.2], [153.6, -449.8], [235.9, -451.4], [239.4, -448.1], [242.6, -443.2], [244.4, -439.2], [245.5, -434.7], [245.6, -433], [263.4, -433.4], [264.8, -406.4], [234.6, -405.7], [234.7, -403.1]];
const simches = block('Simches Research Center', [SIM], 52, (k, r) => {
  const T = tidy([[205.6, -410.3], [160, -405.4], [137.1, -407.7], [130.9, -409.5], [127.7, -412.1], [127.7, -437.9], [128.6, -448.8], [153.6, -449.8], [235.9, -451.4], [239.4, -448.1], [242.6, -443.2], [244.4, -439.2], [245.5, -434.7], [246, -411]]);
  const rib = { wall: '#c4c5c1', finish: SURF.NONE, glass: '#4b5c65', refl: .4, bay: 9, floor: 4.6, win: [.97, .46], recess: .3, bars: [5, 0] }, green = { wall: '#5e7d72', glass: '#6f9a8a', refl: .62, bay: 1.7, floor: 4.6, win: [.96, .84], recess: .08 };
  k.prism(r, 0, 9.4, { ...shopSpec('#a5a49d'), floor: 4.7 }, { floor: '#9a9a96', wall: '#a5a49d', height: 1.1 });
  k.prism([[246, -432], [263.4, -433.4], [264.8, -406.4], [246, -406]], 9.4, 16, { ...rib, floor: 3.3 }, '#8d8f8e');
  for (const e of edges(T)) if (e.n[1] < -.8 && e.l > 60) strip(k, e.a, e.b, 9.4, 42, [[18, rib], [46, green], [18, rib]], e.i); else if (e.n[1] > .8 && e.l > 40) strip(k, e.a, e.b, 9.4, 42, [[12, rib], [24, green], [10, rib]], e.i); else k.wall(e.a, e.b, 9.4, 42, rib, 0, e.i);
  roof(k, T, 42, '#c4c5c1', '#5c5f63');
  k.prism([[148, -441], [240, -443], [240, -412], [150, -409]], 42, 50, { wall: '#8ba0ad', glass: '#7890a0', refl: .2, bay: 1.4, floor: 8, win: [.7, .9], recess: .12, metal: .6 }, '#77797c');
  for (const x of [170, 201]) plant(k, x, -437, 13, 12, 50, 52.5, 0, { wall: '#e2e3df', fans: 0, louvre: false });
  plant(k, 226, -420, 26, 8, 50, 52, 0, { fans: 6 });
}, {});

const one65 = block('165 Cambridge Street', [[[234.7, -403.1], [236, -341], [229.1, -340.9], [213.2, -343.2], [211.9, -402.7]]], 47, (k, r) => {
  const white = '#e2dfd6', far = k.lod > 1, pane = { wall: '#aeb4b4', glass: '#3f6a86', refl: .5, bay: 1.24, floor: 3.5, win: [.9, .92], recess: .06, bars: [0, 0], metal: .2 };
  const low = { wall: '#77726a', glass: '#55676f', refl: .4, bay: 4.1, floor: 4.6, win: [.88, .8], recess: .3, bars: [2, 1] };
  if (far) { k.prism(r, 0, 5, low, false); k.prism(r, 5, 40, { ...pane, wall: white, bay: 2.48, win: [.68, .56] }, false); }
  else {
    for (const e of edges(r)) {
      const f = frame(e.a, e.b), bays = Math.max(1, Math.round(e.l / 7.4)), south = e.n[1] > .8;
      k.wall(f.p(0, -.45), f.p(f.L, -.45), 5, 40, pane, 0, e.i);
      lattice(k, f, { y0: 5, y1: 40, bays: bays * 3, floors: 10, pier: [.56, .1], band: [1.45, .04], back: .5, colour: white, spandrel: '#d9d5ca', soot: .84, cap: true });
      for (let i = 0; i <= bays; i++) { const t = f.L * i / bays; slab(k, f, Math.max(0, t - .24), Math.min(f.L, t + .24), 4.6, 40.9, .08, .62, '#eceae2', { lo: .88 }); }
      if (!south) { k.wall(f.p(0, -1), f.p(f.L, -1), 0, 5, low, 0, e.i); for (let i = 0; i <= bays; i++) { const t = Math.min(f.L - .5, Math.max(.5, f.L * i / bays)); slab(k, f, t - .42, t + .42, 0, 5, -1, -.05, white, { lo: .74, top: false }); } }
    }
    k.cap(r, 5, '#a9a59a', 0, true);
    const lip = [[209.9, -342.2], [229, -338.1], [243.5, -338.2], [243.5, -345], [236, -345], [236, -341], [229.1, -340.9], [213.2, -343.2], [213, -346], [210, -346]];
    k.prism(lip, 4.55, 5.05, '#f0eee6', false); k.cap(lip, 5.05, '#c9c8c2'); k.cap(lip, 4.55, '#b7b1a4', 0, true);
    for (const [x, z] of [[214.2, -341.6], [219, -340.6], [224, -339.5], [229.6, -338.9], [236.4, -338.9], [242.6, -339]]) { k.cyl(x, z, .3, .3, 0, 4.55, '#e9e6dd', { seg: 14, cap: false }); k.cyl(x, z, .4, .4, 0, .16, '#8c887f', { seg: 14 }); }
    k.prism([[241.7, -344.8], [243.2, -344.8], [243.2, -343.4], [241.7, -343.4]], 0, 4.55, '#d8d3c6', false);
  }
  roof(k, r, 40, white, '#77797a'); plant(k, 223.5, -382, 15, 24, 40, 45, .02, { wall: '#c9c6bb', fans: 4 }); units(k, r, 40, 6, 0, 2);
});

const LIB = [[265.5, -369.6], [265.9, -356.4], [254.2, -349.4], [250.4, -351.3], [244.7, -347.7], [235.8, -347.6], [235.2, -375.6], [249.5, -376], [249.5, -373.7], [253.6, -376.2]];
const library = block('West End Branch Library', [LIB], 10, (k, r) => {
  const white = '#dedbd1', far = k.lod > 1, clear = { wall: '#5d6466', glass: '#7c99a4', refl: .4, bay: 1.6, floor: 1.5, win: [.94, .9], recess: .05, bars: [0, 0], metal: .4 };
  for (const e of edges(r)) {
    const f = frame(e.a, e.b), n = Math.max(1, Math.round(e.l / 3.2)), south = e.n[1] > .3;
    k.wall(f.p(0, far ? 0 : -.3), f.p(f.L, far ? 0 : -.3), 4.3, 5.8, clear, 0, e.i);
    if (far) { k.wall(e.a, e.b, 0, 4.3, white); k.wall(e.a, e.b, 5.8, 6.4, white); continue; }
    if (south && e.l > 6) {
      k.wall(f.p(0, -.3), f.p(f.L, -.3), 0, 4.3, { ...clear, floor: 2.1, bay: 1.6, glass: '#6d858e' }); slab(k, f, 0, f.L, 3.9, 4.35, -.32, .03, white, { left: false, right: false }); slab(k, f, 0, f.L, 0, .7, -.32, .05, '#a29c90', { left: false, right: false, finish: SURF.GRANITE });
      for (let i = 0; i <= n; i++) { const t = f.L * i / n; slab(k, f, Math.max(0, t - .16), Math.min(f.L, t + .16), 0, 6, -.3, .2, white, { lo: .78 }); }
    } else if (south) {
      const a = f.L / 2 - 1.1, b = f.L / 2 + 1.1, ink = '#2c3235';
      panels(k, f, { t1: a, y0: 0, y1: 4.3, cols: 1, rows: 2, colour: white, seed: 3 }); panels(k, f, { t0: b, y0: 0, y1: 4.3, cols: 1, rows: 2, colour: white, seed: 4 }); panels(k, f, { t0: a, t1: b, y0: 2.95, y1: 4.3, cols: 1, rows: 1, colour: white, seed: 5 });
      k.wall(f.p(a, -.3), f.p(b, -.3), 0, 2.95, { ...clear, glass: '#8fa3a6', bay: 1.1, floor: 2.95, win: [.9, .94] });
      for (const t of [a + .04, (a + b) / 2, b - .04]) slab(k, f, t - .05, t + .05, 0, 2.95, -.3, -.16, ink); for (const y of [.1, 2.3, 2.9]) slab(k, f, a, b, y - .05, y + .05, -.3, -.16, ink);
      for (const t of [-.16, .1]) slab(k, f, (a + b) / 2 + t, (a + b) / 2 + t + .06, .85, 1.35, -.16, -.08, '#b9bec0', { rear: true });
      slab(k, f, a - .5, b + .5, 2.98, 3.14, 0, 1.5, white);
    } else { panels(k, f, { y0: 0, y1: 4.3, cols: Math.max(1, Math.round(e.l / 2.6)), rows: 2, colour: white, seed: e.i }); for (let i = 1; i < n; i++) { const t = f.L * i / n; slab(k, f, t - .07, t + .07, 4.3, 5.9, -.3, .03, white); } }
    slab(k, f, 0, f.L, 5.8, 6.1, -.3, .05, white, { left: false, right: false });
  }
  const lid = inset(r, far ? 0 : -.75); k.prism(lid, 6.1, 6.6, '#f1eee5', false); k.cap(lid, 6.1, '#a8a296', 0, true); k.roof(lid, 6.6, { floor: '#c9cac6', wall: '#f1eee5', height: .2, thick: .3 });
  units(k, r, 6.6, 3, 0);
  for (const e of edges(r)) if (e.n[1] > .6 && e.l > 8) signOn(k, e.a, e.b, e.l / 2, 6.35, Math.min(6.6, e.l * .7), .36, 'WEST END BRANCH LIBRARY', '#3a4247', { out: .78 });
});
const st20 = block('20 Staniford Street', [[[269.4, -386.7], [267.2, -437], [295.6, -438.2], [297.8, -387.9]]], 21, (k, r) => {
  k.prism(r, 0, 16, { wall: '#8e5644', finish: SURF.BRICK, glass: '#404e55', refl: .32, bay: 3.8, floor: 4, win: [.6, .5], recess: .28, bars: [1, 0] }, { floor: '#d2d2cc', wall: '#8e5644', height: 1.1 });
  k.sweep(r, 16, PROFILE.band, '#cbbfa8'); plant(k, 283, -412, 9, 24, 16, 20, .04, { fans: 5 }); units(k, r, 16, 6, 0);
});
const REG = [[175, -460.5], [174.9, -468.8], [173.7, -468.7], [173.7, -472.4], [174.9, -472.4], [174.8, -483.8], [173.3, -483.8], [173.3, -487.6], [174.8, -487.6], [174.7, -490.3], [173.2, -490.3], [173.2, -493.8], [174.7, -493.8], [174.6, -505.1], [172.9, -505.1], [172.8, -519.6], [184.8, -519.7], [184.9, -516], [188.9, -516.1], [189, -509.5], [187.3, -509.4], [187.4, -506.7], [189, -506.7], [189.1, -503.1], [187.4, -503.1], [187.5, -492], [189.6, -492], [189.7, -481.1], [187.6, -481.1], [187.7, -470.3], [189.7, -470.4], [189.7, -466.1], [187.8, -466.1], [187.8, -460.6]];
const regina = block('Regina Cleri Residence', [REG], 31, (k, r) => {
  k.prism(r, 0, 26, { wall: '#8b5341', finish: SURF.BRICK, glass: '#414e55', refl: .3, bay: 3.2, floor: 3.4, win: [.5, .54], recess: .26, bars: [1, 1] }, { floor: '#5b5d60', wall: '#8b5341', height: 1 });
  k.sweep(r, 3.6, PROFILE.band, '#cdc2ad'); k.sweep(r, 26, PROFILE.cornice, '#cdc2ad'); plant(k, 180, -514, 6, 6, 26, 30, 0, { fans: 1 }); units(k, r, 26, 6, 0);
});
const shriners = { ...block('Shriners Children\'s Boston', [place('zakim', [[109.7, -510.3], [109.2, -557.3], [156, -557.8], [156.5, -510.8]])], 53, (k, R) => {
  const at = r => place('zakim', r), D = tidy(at([[120.4, -510.5], [109.7, -510.3], [109.2, -557.3], [156, -557.8], [156.1, -549.4], [155.1, -541], [151.4, -531.4], [147, -524.8], [139.3, -517.7], [128.8, -512.6]]));
  const w = { wall: '#b7ab98', finish: SURF.NONE, glass: '#35434b', refl: .42, bay: 9, floor: 4.3, win: [.97, .44], recess: .4, bars: [5, 0], fit: true };
  k.prism(R, 0, 15.4, { ...w, bay: 5, win: [.8, .5], floor: 5 }, { floor: '#a5a49d', wall: '#b7ab98', height: 1.1 }); k.prism(D, 15.4, 48, w, false); roof(k, D, 48, '#b7ab98', '#9c968a');
  const c = at([[122, -548], [140, -546], [122, -528]]); for (const [x, z] of c) plant(k, x, z, 10, 9, 48, 52, 0, { wall: '#d5d4cd', fans: 2 });
}), home: 'zakim' };
const church = { ...block('Saint Joseph Church', [place('zakim', [[202.7, -554.4], [237.1, -544.8], [230.8, -522.5], [196.4, -532.1]])], 20, (k, r) => {
  const w = { wall: '#8d8a83', finish: SURF.ASHLAR, blank: true };
  k.prism(r, 0, 12.6, w, false); k.cap(r, 12.6, '#5a5d60'); k.pitched(r, 12.6, 18.6, '#8f8f8a', { hip: 0, gable: '#8d8a83', gableFinish: SURF.ASHLAR, eaves: .5 });
  k.sweep(r, 12.6, PROFILE.cornice, '#bab6ab');
  for (const e of edges(r)) if (e.l > 30) for (let i = 0; i < 6; i++) archWindow(k, e.a, e.b, e.l * (i + .5) / 6, 3.4, 1.9, 6.4, { trim: '#bab6ab', frame: '#c9c4b4', glass: '#4b4d5a' });
  else for (const f of [.2, .5, .8]) archWindow(k, e.a, e.b, e.l * f, f === .5 ? .4 : 1.2, f === .5 ? 2.8 : 1.9, f === .5 ? 5.2 : 4.2, { trim: '#bab6ab', glass: f === .5 ? '#4a3a2c' : '#4b4d5a', bars: false });
}), home: 'zakim' };

const NAMES = [[[120.1, -307], [106.3, -306.7], 'THE HILL TAVERN', '#ecd08a'], [[83.1, -306.8], [71.2, -306.5], "ANNA'S TAQUERIA", '#ffe9b8'], [[10.4, -304.5], [4, -304.4], 'MA MAISON', '#f3ead6']];
const shops = NAMES.map(([a, b, name, ink]) => ({
  name: `${name} sign`, home: 'beacon', bare: true, open: true, height: 5, error: [.1, .6, 2], outline: [[a, b, along(a, b, span(a, b), .5), along(a, b, 0, .5)]],
  build(k) { signOn(k, a, b, span(a, b) / 2, 3.86, Math.min(span(a, b) * .8, 6.2), .5, name, ink, { out: .4, glow: .6, weight: 700 }); },
}));

const GARDENS = [[-82.8, -290.4], [-83.2, -303], [-62.7, -303.7], [-62.3, -291]];
const gardens = { ...base, name: 'Harvard Gardens', height: 10, outline: [GARDENS], build(k) {
  const r = tidy(GARDENS), brick = '#6b3a31', cream = '#dcd3c0';
  k.prism(r, 0, 7.9, { wall: brick, finish: SURF.BRICK, blank: true }, { floor: '#5c5d5f', wall: brick, height: .7 });
  if (k.lod > 1) return;
  k.sweep(r, 4, PROFILE.band, cream); k.sweep(r, 7.9, PROFILE.cornice, cream);
  for (const e of edges(r)) if (e.n[1] < -.9 || e.n[0] > .9) { const n = Math.round(e.l / 4.2), w = e.l / n; for (let i = 0; i < n; i++) {
    const t = w * (i + .5); k.wall(along(e.a, e.b, t - 1.5, .05), along(e.a, e.b, t + 1.5, .05), .75, 3.2, cream); k.wall(along(e.a, e.b, t - 1.28, .1), along(e.a, e.b, t + 1.28, .1), .95, 3, { wall: '#1f2223', glass: '#59645f', refl: .28, bay: 2.56, floor: 2.05, win: [.96, .95], recess: .05, bars: [1, 0] });
    k.wall(along(e.a, e.b, t - 1.6, .06), along(e.a, e.b, t + 1.6, .06), 4.7, 7, { wall: '#2a2d2e', glass: '#4f5d63', refl: .34, bay: 1.6, floor: 2.3, win: [.95, .95], recess: .05 });
  } if (e.n[1] < -.9) signOn(k, e.a, e.b, e.l * .45, 3.62, 9, .62, 'HARVARD GARDENS', '#e0b04a', { out: .14, font: 'Georgia, serif', glow: .5 }); }
} };
const C296 = [[-49.7, -286.4], [-50.5, -303.9], [-20.6, -305.7], [-19.9, -288.1]];
const c296 = { ...base, name: '296 Cambridge Street', height: 23, outline: [C296], build(k) {
  const r = tidy(C296), lime = '#c9c0b0', red = '#8e4b3a', bronze = '#4a302c', top = 18;
  const win = { wall: red, finish: SURF.BRICK, glass: '#53646a', refl: .36, bay: 2.1, floor: 3.35, win: [.62, .58], recess: .22, bars: [1, 0] }, slot = { ...win, wall: bronze, finish: SURF.NONE, bay: 1.7, win: [.86, .56] }, frame = { wall: lime, blank: true };
  for (const e of edges(r)) {
    if (e.n[1] > .9) { k.wall(e.a, e.b, 0, top, { ...win, bay: 3 }); continue; }
    k.wall(e.a, e.b, 0, 4.6, { wall: lime, glass: '#5a676a', refl: .3, bay: 4.2, floor: 4.6, win: [.82, .72], recess: .4, bars: [2, 0] });
    strip(k, e.a, e.b, 4.6, top - 1, e.l > 25 ? [[.7, frame], [7.4, win], [.6, frame], [3.4, slot], [.6, frame], [6.6, win], [.6, frame], [3.4, slot], [.6, frame], [5, win], [.7, frame]] : [[.8, frame], [6, { ...win, wall: lime, finish: SURF.NONE }], [2.6, slot], [6, { ...win, wall: lime, finish: SURF.NONE }], [.8, frame]], e.i);
    k.wall(e.a, e.b, top - 1, top, frame);
  }
  roof(k, r, top, lime, '#76787a', .9);
  k.prism(inset(r, 3.6), top, top + 2.8, { wall: '#3f6656', glass: '#3f6656', refl: 0, bay: .9, floor: 2.8, win: [.8, .98], recess: .12 }, '#7d8080');
  if (k.lod > 1) return;
  k.sweep(r, 4.6, PROFILE.band, lime); k.sweep(r, top, PROFILE.cornice, lime);
  for (const e of edges(r)) if (e.n[1] < -.9) { signOn(k, e.a, e.b, e.l - 5.4, 4.05, 4.4, .75, "DUNKIN'", '#ef6a1a', { weight: 900, glow: .7 }); signOn(k, e.a, e.b, 7, 4.05, 4.2, .6, 'sweetgreen', '#2b3f30', { glow: .3 }); }
} };

const market = {
  name: 'Whole Foods and CVS at Charles River Plaza', home: 'beacon', bare: true, open: true, height: 9, outline: [[[203, -405], [236, -403], [236, -401], [203, -403]]], error: [.1, .6, 2],
  build(k) {
    if (k.lod > 1) return;
    const a = [160, -405.4], b = [202, -409], g = '#1d5c3c', face = (t0, t1, col) => { k.wall(along(a, b, t0, .25), along(a, b, t1, .25), 0, 4.6, { wall: '#3d4241', glass: '#7a8a86', refl: .3, bay: 2.4, floor: 4.6, win: [.92, .9], recess: .1, bars: [1, 1] }); k.wall(along(a, b, t0, .4), along(a, b, t1, .4), 4.6, 6.4, col); const c = along(a, b, (t0 + t1) / 2, 1.2); k.box(c[0], c[1], t1 - t0, 2.2, 4.35, 4.6, col, { rot: turn(a, b), bottom: true }); };
    face(17, 40, g); signOn(k, a, b, 28.5, 5.5, 11, 1.3, 'WHOLE FOODS MARKET', '#f3f1e6', { out: .5, glow: .5, px: 1024 });
    face(2, 15, '#e9e6df'); signOn(k, a, b, 8.5, 5.5, 7, 1.3, 'CVS pharmacy', '#c1231f', { out: .5, glow: .5, weight: 800 });
  },
};
export const westendCambridge = [oldWest, fence, otis, wyndham, wyndhamShops, plaza, simches, one65, library, st20, regina, shriners, church, market, ...shops, gardens, c296];
