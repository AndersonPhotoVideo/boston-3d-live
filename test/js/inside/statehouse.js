import { WHITE, CREAM, MARBLE, VEIN, GREY, SLATE, SIENA, SIENA2, GREEN, NAVY, RED, GOLD, BRASS, BRONZE, WALNUT, OAK, HONEY, INKY, shell, loop, round, ringWalls, bay, annulus, inlay, doric, ionic, figure, plinth, leaf, frame, label, sign, portrait, mural, colours, banner, bench, seat, sconce, rope, chandelier, cod, TRIM } from './statehouse-parts.js';

const { PI, sin, cos, max, hypot, atan2 } = Math, N = 0, S = PI, E = -PI / 2, W = PI / 2, OUT = PI, F = .6;
const BLUE = '#aebac0', BUFF = '#d9c08a', LIGHT = '#dfe3e2', LEATHER = '#2b2422', CARPET = '#25406a', SKIRT = [...TRIM.base].reverse();
const D = { x0: -11, z0: -6, x1: 11, z1: 14, h: 5.7 }, L = { x0: 11.6, z0: 2, x1: 23, z1: 13.4, h: 3.8 }, H = { x0: -14, z0: -30, x1: 14, z1: -7.6, h: 11, up: 5.6, in: 10.2 }, C = { x: 0, z: -40.5, r: 9.2, n: 16 }, R = { x0: 10.6, z0: -50.5, x1: 30, z1: -31.2, h: 8.4 }, K = { x0: -25, z0: -42.1, x1: -10.6, z1: -38.9, h: 3.7 }, O = { x0: -33.4, z0: -45.6, x1: -25.4, z1: -36, h: 3.7 };
const box = r => [r.x0, r.z0, r.x1, r.z1], PLASTER = { kind: 'plaster' }, STONE = { kind: 'marble', scale: 2.2, gloss: .35 }, WOOD = { kind: 'wood', gloss: .4 };

export const view = () => false;
export const hide = [];

const passage = (k, a, b, w, y0, y1, top, col, o = {}) => {
  const u = [(b[0] - a[0]), (b[1] - a[1])], l = hypot(...u), n = [-u[1] / l * w / 2, u[0] / l * w / 2], P = (p, s) => [p[0] + n[0] * s, p[1] + n[1] * s], q = [P(a, 1), P(b, 1), P(b, -1), P(a, -1)];
  if (y0 === y1) k.ground(q, y0, o.floor || MARBLE, { ...STONE, ...o.look }); else k.stairs(a, b, w, y0, y1, o.floor || WHITE, { kind: 'marble', scale: 2, gloss: .35 });
  k.solid(q[0], q[1], y0 - .1, top); k.solid(q[3], q[2], y0 - .1, top);
};

function dado(k, r, y, h, col, open) {
  for (const [side, a, b] of [['n', [r.x0, r.z0], [r.x1, r.z0]], ['e', [r.x1, r.z0], [r.x1, r.z1]], ['s', [r.x1, r.z1], [r.x0, r.z1]], ['w', [r.x0, r.z1], [r.x0, r.z0]]]) {
    const len = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], cuts = (open[side] || []).map(([c, w]) => { const s = side === 'n' ? c - r.x0 : side === 's' ? r.x1 - c : side === 'e' ? c - r.z0 : r.z1 - c; return [s - w / 2, s + w / 2]; }).sort((p, q) => p[0] - q[0]);
    let s = 0; for (const [p, q] of [...cuts, [len, len]]) { if (p - s > .15) { const A = [a[0] + u[0] * s, a[1] + u[1] * s], B = [a[0] + u[0] * p, a[1] + u[1] * p]; k.sweep([A, B], y, SKIRT, col.base || WHITE, { gloss: .3 }); k.sweep([A, B], y + h, TRIM.chair, col.rail || WHITE, { gloss: .3 }); if (col.panel) { const m = Math.max(1, Math.round((p - s) / 1.5)), w = (p - s) / m; for (let i = 0; i < m; i++) { const c = s + (i + .5) * w, X = a[0] + u[0] * c - u[1] * .014, Z = a[1] + u[1] * c + u[0] * .014, rot = atan2(u[1], u[0]); k.at(X, y + .3, Z, rot, () => k.box(0, 0, 0, w - .26, h - .46, .03, col.panel, { ...(col.look || {}), seg: 1.6, skip: 'n' })); } } } s = q; }
  }
}

function doricHall(k) {
  const { x0, z0, x1, z1, h } = D, tile = 1.1, nx = 20, nz = Math.round((z1 - z0) / tile), tx = (x1 - x0) / nx, tz = (z1 - z0) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.quad([x0 + i * tx, 0, z0 + j * tz + tz], [x0 + i * tx + tx, 0, z0 + j * tz + tz], [x0 + i * tx + tx, 0, z0 + j * tz], [x0 + i * tx, 0, z0 + j * tz], (i + j) % 2 ? '#e3e0d8' : '#83878a', { kind: 'marble', scale: 9, gloss: .6, n: [0, 1, 0], seg: 1.2, uv: [i * 1.7, j * 2.3] });
  k.floor(k.rect(x0, z0, x1, z1), 0);
  const day = { bars: [3, 6], col: WHITE, day: 1 };
  shell(k, box(D), 0, h, BLUE, PLASTER, {
    n: [{ at: -6.4, w: 2.8, y0: 0, y1: 4.3, arch: true, deep: 1.6, trim: { w: .22, d: .07 }, reveal: WHITE }, { at: 6.4, w: 2.8, y0: 0, y1: 4.3, arch: true, deep: 1.6, trim: { w: .22, d: .07 }, reveal: WHITE }, { at: 0, w: 2.7, y0: 0, y1: 4.2, arch: true, deep: .02, shut: true, trim: { w: .22, d: .08 } }],
    e: [{ at: 8, w: 2.4, y0: 0, y1: 3.2, arch: true, rise: .7, deep: .62, trim: { w: .18, d: .06 }, reveal: WHITE }],
    s: [{ at: 0, w: 2.8, y0: 0, y1: 4.1, arch: true, deep: .5, shut: true, trim: { w: .24, d: .09 }, reveal: WHITE }, ...[-8.2, -4.4, 4.4, 8.2].map(at => ({ at, w: 1.5, y0: .9, y1: 4, arch: true, deep: .5, trim: { w: .15, d: .06 }, reveal: WHITE, window: day }))],
    w: [{ at: 8, w: 1.6, y0: 0, y1: 2.9, deep: .3, shut: true, trim: { w: .18, d: .06 }, reveal: WHITE }],
  });
  k.at(0, 0, z1 + .3, S, () => { leaf(k, 2.8, 2.75, { col: WALNUT }); k.box(0, 2.75, 0, 2.8, .12, .12, WHITE, { bottom: true }); });
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI, b = (i + 1) / 10 * PI, y = 2.87, q = 1.23; k.quad([cos(a) * 1.4, y + sin(a) * q, z1 + .34], [cos(b) * 1.4, y + sin(b) * q, z1 + .34], [cos(b) * .3, y + sin(b) * .2, z1 + .34], [cos(a) * .3, y + sin(a) * .2, z1 + .34], '#dfe9f2', { kind: 'sky', glow: 1, n: [0, 0, -1] }); k.tube([cos(a) * .3, y + sin(a) * .2, z1 + .31], [cos(a) * 1.4, y + sin(a) * q, z1 + .31], .022, WHITE, { n: 4 }); }
  sign(k, 0, 4.42, z1 - .03, S, 2.1, .4, label(['THE GOVERNORS\' DOOR', 'OPENED ONLY TO LEAVE FOR GOOD'], { back: '#2b2118', ink: '#e6c987', edge: '#a97f35', size: .7 }), 512);
  k.at(x0 - .22, 0, 8, E, () => leaf(k, 1.6, 2.9, { pairs: false }));
  sign(k, x0 + .03, 3.12, 8, E, 1.2, .24, label('NO ADMITTANCE', { back: '#2b2118', ink: '#e6c987' }), 256);
  const m = 10, r = 1.35, at = i => { const a = PI - i / m * PI; return [cos(a) * r, z0 - sin(a) * r * .72]; };
  for (let i = 0; i < m; i++) { const p = at(i), q = at(i + 1); k.wall(p, q, 0, 2.85, '#9fadb5', { solid: false }); for (let j = 0; j < 4; j++) { const V = (e, t) => [e[0] * cos(t * PI / 2), 2.85 + sin(t * PI / 2) * r, z0 + (e[1] - z0) * cos(t * PI / 2)]; k.quad(V(p, j / 4), V(q, j / 4), V(q, (j + 1) / 4), V(p, (j + 1) / 4), WHITE, { toward: [0, 2, z0 + .6] }); } }
  k.poly([[-1.35, z0], [1.35, z0], ...Array.from({ length: m - 1 }, (_, i) => at(m - 1 - i))], .01, true, MARBLE, STONE);
  k.cyl(0, 0, z0 - .1, 1.12, 1.12, .16, GREY, { n: 28, ...STONE }); k.cyl(0, .16, z0 - .1, .86, .86, .16, WHITE, { n: 28, ...STONE }); k.box(0, .32, z0 - .1, .84, .98, .76, WHITE, STONE); k.box(0, 1.28, z0 - .1, .98, .1, .9, WHITE, { bottom: true, ...STONE }); k.block(-1.1, z0 - 1, 1.1, z0 + .9, 0, 3);
  figure(k, 0, 1.38, z0 - .12, S, { col: '#efebe0', size: 1.02, cape: true, gloss: .2 });
  sign(k, 0, .62, z0 + .29, N, .6, .3, label(['WASHINGTON'], { back: '#e9e4d8', ink: '#3b332a' }), 200);
  for (const s of [-1, 1]) { k.box(s * 3.35, 1.35, z0 + .03, .95, 1.9, .06, BRONZE, { kind: 'metal', gloss: .5, seg: 1 }); for (let i = 0; i < 7; i++) k.box(s * 3.35, 1.6 + i * .2, z0 + .065, .7, .05, .015, '#8a7048', { kind: 'metal', gloss: .6 }); frame(k, s * 9.55, 1.7, z0 + .02, N, 1.25, 1.7, portrait(3 + s), { px: 256 }); }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) doric(k, s * 6, 0, -2.6 + i * 3.45, h - .62, .3, { pedestal: 1.05 });
    k.box(s * 6, h - .62, (z0 + z1) / 2, .78, .62, z1 - z0, WHITE, { bottom: true, skip: 'nst', seg: 1 });
    k.sweep(s > 0 ? [[5.61, z1], [5.61, z0]] : [[-5.61, z0], [-5.61, z1]], h, TRIM.crown, WHITE); k.sweep(s > 0 ? [[6.39, z0], [6.39, z1]] : [[-6.39, z1], [-6.39, z0]], h, TRIM.crown, WHITE);
  }
  k.sweep(loop(box(D)), h, TRIM.crown, WHITE, { closed: true }); k.ceiling(k.rect(x0, z0, x1, z1), h, WHITE, PLASTER);
  for (let i = 0; i < 4; i++) { const z = -.9 + i * 3.45 - .05; k.box(0, h - .2, z - 1.75, 11.2, .2, .3, WHITE, { bottom: true, skip: 'ewt' }); } 
  chandelier(k, 0, h, 4.1, 1.35, .85, 12, { power: 150 }); chandelier(k, 0, h, 10.6, 1.35, .6, 8, { power: 80 }); chandelier(k, 0, h, -2.6, 1.35, .6, 8, { power: 80 });
  for (const s of [-1, 1]) for (const z of [1, 10.5]) { sconce(k, s * (x1 - .02), 2.35, z, s > 0 ? W : E, 34); }
  dado(k, D, 0, 1.05, { panel: '#c4ced2' }, { n: [[-6.4, 3.3], [6.4, 3.3], [0, 3.2]], e: [[8, 2.8]], s: [[0, 3.3], [-8.2, 1.8], [-4.4, 1.8], [4.4, 1.8], [8.2, 1.8]], w: [[8, 2]] });
  frame(k, x0 + .02, 1.75, 4, E, 1.5, 2, portrait(5), { px: 256 }); frame(k, x0 + .02, 1.75, -1.8, E, 1.5, 2, portrait(10), { px: 256 }); frame(k, x1 - .02, 1.75, -1.6, W, 1.5, 2, portrait(7), { px: 256 }); frame(k, x1 - .02, 1.75, 3.7, W, 1.5, 2, portrait(4), { px: 256 });
  bench(k, x0 + .42, 0, 11.3, W, 1.8); bench(k, x0 + .42, 0, 1.1, W, 1.8); bench(k, x1 - .42, 0, 1.1, E, 1.8);
  banner(k, 2.2, 0, 13.2, 0); banner(k, -2.2, 0, 13.2, 0, 1); for (const x of [-1.55, 1.55]) rope(k, [[x, 13.2], [x, 11.2]], 0);
}

function lobby(k) {
  const { x0, z0, x1, z1, h } = L;
  k.ground(k.rect(x0 - .1, z0, x1, z1), 0, '#b9b2a4', { kind: 'terrazzo', scale: 1.2, gloss: .45 }); k.ground(k.rect(D.x1, 6.8, x0, 9.2), .002, WHITE, STONE); k.solid([D.x1, 6.8], [x0, 6.8], 0, 3); k.solid([D.x1, 9.2], [x0, 9.2], 0, 3);
  shell(k, box(L), 0, h, '#d8cdb4', PLASTER, {
    w: [{ at: 8, w: 2.4, y0: 0, y1: 3.2, arch: true, rise: .7, deep: .001, trim: { w: .16, d: .05 }, reveal: WHITE }],
    s: [{ at: 19.6, w: 2.2, y0: 0, y1: 2.6, deep: .35, shut: true, trim: { w: .16, d: .05 } }, { at: 14.6, w: 1.7, y0: 1, y1: 3, deep: .35, trim: { w: .12, d: .05 }, window: { bars: [3, 4], col: WHITE } }],
    e: [{ at: 6, w: 1.7, y0: 1, y1: 3, deep: .35, trim: { w: .12, d: .05 }, window: { bars: [3, 4], col: WHITE } }, { at: 10.4, w: 1.7, y0: 1, y1: 3, deep: .35, trim: { w: .12, d: .05 }, window: { bars: [3, 4], col: WHITE } }],
    n: [{ at: 20.4, w: 1.2, y0: 0, y1: 2.4, deep: .1, shut: true, trim: { w: .12, d: .05 } }],
  });
  k.at(19.6, 0, z1 + .25, S, () => leaf(k, 2.2, 2.6, { glass: true })); k.at(20.4, 0, z0 - .08, N, () => leaf(k, 1.2, 2.4, { pairs: false }));
  sign(k, 20.4, 2.62, z0 + .02, N, .95, .2, label('BREAK ROOM', { back: '#2b2118', ink: '#e6c987' }), 256);
  k.sweep(loop(box(L)), h, TRIM.crown, WHITE, { closed: true }); k.ceiling(k.rect(x0, z0, x1, z1), h, WHITE, PLASTER);
  dado(k, L, 0, .95, { base: WALNUT, rail: WALNUT }, { w: [[8, 2.8]], s: [[19.6, 2.6]], n: [[20.4, 1.5]] });
  for (const [x, z] of [[14.4, 5], [14.4, 10.6], [19.6, 5], [19.6, 10.6]]) { k.tube([x, h, z], [x, h - .5, z], .015, BRASS, { kind: 'metal' }); k.sphere(x, h - .68, z, .2, '#fff0d4', { glow: 4, rings: 7 }); k.light(x, h - 1, z, { power: 62, col: '#ffe6c2', r: .2 }); }
  k.at(16.6, 0, 9.2, 0, () => { for (const s of [-1, 1]) k.box(0, 0, s * .52, .55, 2.15, .13, '#cfd2d2', { gloss: .4 }); k.box(0, 2.15, 0, .55, .24, 1.17, '#8a9094', { gloss: .4, bottom: true }); k.box(-.285, 2.22, 0, .02, .1, .5, '#ff5a3c', { glow: 3 }); k.box(.285, 2.22, 0, .02, .1, .5, '#52e06a', { glow: 3 }); k.block(-.28, -.6, .28, -.44, 0, 2.3); k.block(-.28, .44, .28, .6, 0, 2.3); });
  k.at(16.6, 0, 6.9, 0, () => { const g = { gloss: .4, seg: 1 }; k.box(0, 0, 0, 3.3, .72, .78, '#5d6468', g); k.box(0, .72, 0, 3.3, .05, .66, '#22252a', g); k.box(0, .77, 0, 1.25, .78, .9, '#d5d8d6', g); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) k.box(s * .63, .8, -.26 + i * .13, .015, .5, .11, '#1b1d20', {}); } k.box(1.2, .78, 0, .42, .09, .32, '#8d9296', g); k.box(-1.15, .78, .02, .42, .09, .32, '#8d9296', g); k.box(-.1, 1.55, -.1, .5, .36, .06, '#1b1d20', g); k.block(-1.65, -.4, 1.65, .4, 0, 1.5); });
  sign(k, 16.5, 1.6, 6.86, N, .42, .27, (g, w, q) => { g.fillStyle = '#0c1a22'; g.fillRect(0, 0, w, q); g.fillStyle = '#e8a03a'; g.fillRect(w * .1, q * .3, w * .5, q * .5); g.fillStyle = '#3aa0e8'; g.beginPath(); g.ellipse(w * .4, q * .52, w * .09, q * .24, .4, 0, 7); g.fill(); g.fillStyle = '#58d06a'; g.fillRect(w * .7, q * .5, w * .18, q * .12); }, 160, { glow: 1.4 });
  k.at(13.6, 0, 4.1, 0, () => { k.box(0, 0, 0, 2.6, 1.05, .7, WALNUT, WOOD); k.box(0, 1.05, 0, 2.8, .06, .86, '#5b5148', { ...STONE, bottom: true }); k.box(-.6, 1.11, -.05, .5, .34, .05, INKY, { gloss: .4 }); k.cyl(.9, 1.11, .1, .045, .04, .11, '#f0ece0', { n: 10 }); k.box(.4, 1.11, .1, .34, .06, .28, '#e8a8b8'); k.block(-1.4, -.45, 1.4, .45, 0, 1.2); });
  sign(k, 13.6, .3, 4.47, N, 1.5, .4, label(['ALL VISITORS', 'ALL POCKETS'], { back: WALNUT, ink: '#e6c987', size: .78 }), 256);
  sign(k, 13.6, 2.1, z0 + .03, N, 1.9, 1.05, label(['NO WEAPONS', 'NO SIGNS ON STICKS', 'NO OUTSIDE LOBSTER'], { back: '#1c2b46', edge: '#e6c987', size: .6 }), 384);
  rope(k, [[18.6, 10.7], [16.9, 10.7]], 0); rope(k, [[16.6, 10.7], [16.6, 13]], 0); rope(k, [[16.6, 4.4], [16.6, 6.3]], 0); rope(k, [[18.4, 7.9], [20.9, 7.9]], 0);
  bench(k, 22.5, 0, 8.2, E, 1.7); k.cyl(22.3, 0, 12.6, .3, .26, .62, '#7a7f80', { n: 14, kind: 'metal', gloss: .5, solid: true });
  frame(k, 17.2, 1.7, z0 + .02, N, 1.1, 1.4, portrait(9), { px: 200 });
}

function stairHall(k) {
  const { x0, z0, x1, z1, h, up, in: q } = H, wall = '#d9cdb2', AR = BUFF, zs = [-26.6, -22.6, -18.6, -14.6];
  k.ground(k.rect(x0, z0, x1, z1), F, MARBLE, { ...STONE, scale: 1.6, gloss: .55 });
  for (let i = 0; i < 3; i++) inlay(k, -8.8 + i * 6.2, -29.2, -3.6 + i * 6.2 + 0, -24.4, F + .004, ['#4a3a34', '#efe7d6', i === 1 ? '#c98f4c' : '#dcd2c0', i === 1 ? '#7c2c28' : '#c98f4c']);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) inlay(k, s * 7 - 2.3, -23.7 + i * 4.9, s * 7 + 2.3, -19.2 + i * 4.9, F + .004, ['#4a3a34', '#efe7d6', '#dcd2c0', i % 2 ? '#7c2c28' : '#c98f4c']);
  shell(k, box(H), F, h, wall, { ...STONE, scale: 3.4, gloss: .25 }, {
    s: [-6.4, 6.4].map(at => ({ at, w: 2.8, y0: F, y1: 4.3, arch: true, deep: .001, trim: { w: .3, d: .08, col: AR, ...STONE }, reveal: WHITE })),
    n: [{ at: 0, w: 4, y0: F, y1: 5.2, arch: true, deep: 1.6, trim: { w: .4, d: .1, col: AR, ...STONE }, reveal: AR }, { at: 12.1, w: 1.9, y0: F, y1: 3.4, deep: 1.3, trim: { w: .2, d: .07, col: AR, ...STONE }, reveal: AR }, { at: -12.1, w: 1.9, y0: F, y1: 3.4, deep: .3, shut: true, trim: { w: .2, d: .07, col: AR, ...STONE }, reveal: AR }],
    e: [-24.6, -20.6, -16.6].map(at => ({ at, w: 1.5, y0: up + 1, y1: up + 4, arch: true, deep: .4, trim: { w: .14, d: .05 }, window: { bars: [3, 6], col: WHITE } })), w: [-24.6, -20.6, -16.6].map(at => ({ at, w: 1.5, y0: up + 1, y1: up + 4, arch: true, deep: .4, trim: { w: .14, d: .05 }, window: { bars: [3, 6], col: WHITE } })),
  });
  k.at(-12.1, F, z0 - .25, N, () => leaf(k, 1.9, 2.8)); sign(k, -12.1, 3.75, z0 + .03, N, 1.5, .26, label('SENATE - ASLEEP', { back: '#2b2118', ink: '#e6c987' }), 256);
  for (const s of [-6.4, 6.4]) passage(k, [s, D.z0], [s, z1], 2.8, 0, F, 4.4, WHITE);
  passage(k, [0, z0], [0, C.z + C.r * cos(PI / C.n)], 4, F, F, 5.2, MARBLE, { floor: '#c9b48e' }); passage(k, [12.1, z0], [12.1, R.z1], 1.9, F, F, 3.4, MARBLE);
  const arch = zs.map(z => ({ at: z + 2, w: 3, y0: F, y1: 4.75, arch: true, deep: .7, trim: { w: .26, d: .07, col: AR, ...STONE }, reveal: AR }));
  for (const s of [-1, 1]) {
    const a = [s * q, z0], b = [s * q, z1 + 0], from = s < 0 ? b : a, to = s < 0 ? a : b, L2 = z1 - z0, spot = z => s < 0 ? z1 - z : z - z0, back = z => s < 0 ? z - z0 : z1 - z;
    const holes = [-28.1, -24.1, -20.1, -16.1].map(z => z), hw = 2.9, open = { at: -10.3, w: 4.2 };
    k.wall(from, to, F, up - .5, AR, { ...STONE, scale: 1.4, holes: [...holes.map(z => ({ s: spot(z), w: hw, y0: F, y1: 4.7, arch: true, deep: .7, reveal: AR, trim: { w: .2, d: .07, col: '#e8d6ad', ...STONE } })), { s: spot(open.at), w: open.w, y0: F, y1: 4.7, deep: .7, reveal: AR }] });
    k.at(s * (q + .7) - s * q, 0, 0, 0, () => k.wall(to, from, F, up - .5, AR, { ...STONE, scale: 1.4, holes: [...holes.map(z => ({ s: back(z), w: hw, y0: F, y1: 4.7, arch: true, deep: .001 })), { s: back(open.at), w: open.w, y0: F, y1: 4.7, deep: .001 }] }));
    k.box(s * (q + .35), up - .5, (z0 + z1) / 2, .96, .5, L2, VEIN, { kind: 'marble', scale: 4, gloss: .4, bottom: true, skip: 'ns', seg: .8 }); k.box(s * (q - .13), up - .09, (z0 + z1) / 2, .22, .09, L2, WHITE, { bottom: true, skip: 'ns', seg: 1.2 });
    k.ground(s < 0 ? k.rect(x0, z0, -q + .1, z1) : k.rect(q - .1, z0, x1, z1), up, '#cfc3a8', { ...STONE, gloss: .5 }); k.ceiling(s < 0 ? k.rect(x0, z0, -q - .6, z1) : k.rect(q + .6, z0, x1, z1), up - .3, WHITE, PLASTER);
    k.sweep(loop(s < 0 ? [x0, z0, -q - .7, z1] : [q + .7, z0, x1, z1]), up - .3, TRIM.crown, WHITE, { closed: true });
    k.rail([[s * (q + .1), up, z0], [s * (q + .1), up, -14.2]], { h: 1.02, step: .34, col: WHITE, top: VEIN, w: .24, topStyle: STONE }); k.rail([[s * (q + .1), up, -11.4], [s * (q + .1), up, z1]], { h: 1.02, step: .34, col: WHITE, top: VEIN, w: .24, topStyle: STONE });
    for (const z of [-29.4, -26.1, -22.1, -18.1, -14.55, -11, -8.2]) { k.box(s * (q + .35), up, z, .74, 1.1, .74, VEIN, { kind: 'marble', scale: 3, gloss: .4 }); ionic(k, s * (q + .35), up + 1.1, z, h - up - 1.72, .24, '#cbb894', { kind: 'marble', scale: 2, gloss: .5 }); k.post(s * (q + .35), z, .4, up, h); }
    k.box(s * (q + .35), h - .62, (z0 + z1) / 2, .8, .62, L2, WHITE, { bottom: true, skip: 'nst', seg: 1 });
    for (const z of [-26.1, -22.1, -18.1]) { k.light(s * 12.4, up - 1.1, z, { power: 52, col: '#ffe0b4', r: .2 }); k.tube([s * 12.4, up - .3, z], [s * 12.4, up - .7, z], .014, BRASS, { kind: 'metal' }); k.sphere(s * 12.4, up - .85, z, .17, '#ffedcf', { glow: 4, rings: 7 }); }
    k.light(s * 12.4, up - 1.1, -11, { power: 52, col: '#ffe0b4', r: .2 }); k.sphere(s * 12.4, up - .85, -11, .17, '#ffedcf', { glow: 4, rings: 7 });
    [-24.1, -16.1].forEach((z, i) => { frame(k, s * 13.97, F + 1.25, z, s > 0 ? W : E, 3.1, 1.95, mural(11 + i * 3 + s), { px: 460, t: .13 }); bench(k, s * 13.5, F, z - 4 + 0, s > 0 ? -W : W, 1.7); });
    k.at(s * 12.7, F, -20.1, 0, () => { plinth(k, .55 * s, 0, 0, .5, 1.15, .5, VEIN); k.lathe(.55 * s, 1.15, 0, [[.1, 0], [.24, .1], [.26, .2], [.17, .3], [.075, .36], [.075, .44]], BRONZE, { n: 14, smooth: true, kind: 'metal', gloss: .5 }); k.sphere(.55 * s, 1.72, 0, .12, BRONZE, { squash: 1.3, kind: 'metal', gloss: .5 }); });
  }
  const w = 4.6, zb = -20.6, zt = -14.3, zl = -11.1, mid = 3.1, V = { kind: 'marble', scale: 2, gloss: .45 };
  k.stairs([0, zb], [0, zt], w, F, mid, WHITE, { ...V, riser: '#e4dbc8', side: VEIN });
  for (const s of [-1, 1]) { const X = s * (w / 2 + .012), q4 = [[X, F, zb], [X, F, zt], [X, mid, zt], [X, F + .17, zb]]; k.quad(...q4, '#d8cdbb', { ...V, n: [s, 0, 0] }); }
  k.box(0, F, (zt + zl) / 2, w, mid - F, zt - zl > 0 ? zt - zl : zl - zt, VEIN, { ...V, skip: 'n' }); k.floor(k.rect(-w / 2, zt, w / 2, zl), mid); for (const s of [-1, 1]) k.solid([s * w / 2, zb], [s * w / 2, zl], F, mid - .3); k.solid([-w / 2, zl], [w / 2, zl], F, mid + 1); k.solid([-w / 2, zt + .1], [w / 2, zt + .1], F, mid - .4);
  for (const s of [-1, 1]) {
    k.stairs([s * w / 2, (zt + zl) / 2 - .1], [s * (q + .1), (zt + zl) / 2 - .1], 2.6, mid, up, WHITE, { ...V, riser: '#e4dbc8', side: VEIN, open: true, under: .3 });
    const y = x => mid + (up - mid) * (x - w / 2) / (q + .1 - w / 2);
    for (const z of [zt + .22, zl - .22]) { k.rail([[s * w / 2, mid, z], [s * (q - .1), up, z]], { h: 1, step: .3, col: WHITE, top: VEIN, w: .2, topStyle: STONE }); }
    k.rail([[s * (w / 2 - .12), F + .1, zb + .2], [s * (w / 2 - .12), mid, zt]], { h: 1, step: .3, col: WHITE, top: VEIN, w: .2, topStyle: STONE });
    k.box(s * (w / 2 - .1), F, zb - .1, .42, 1.25, .42, VEIN, { ...V, solid: true }); k.cyl(s * (w / 2 - .1), F + 1.25, zb - .1, .1, .05, .5, BRONZE, { n: 10, kind: 'metal', gloss: .5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.sphere(s * (w / 2 - .1) + cos(a) * .2, F + 1.95, zb - .1 + sin(a) * .2, .09, '#ffedcf', { glow: 4, rings: 6 }); } k.light(s * (w / 2 - .1), F + 2.4, zb - .1, { power: 46, col: '#ffe0b4', r: .2 });
    k.box(s * (w / 2 - .1), mid, zt + .1, .34, 1.12, .34, VEIN, V);
  }
  k.rail([[-w / 2, mid, zl - .12], [w / 2, mid, zl - .12]], { h: 1, step: .3, col: WHITE, top: VEIN, w: .2, topStyle: STONE });
  frame(k, 0, up + .2, z1 - .03, S, 7.6, 4, mural(6), { px: 900, t: .2 }); frame(k, 0, up + .5, z0 + .03, N, 7, 3.9, mural(8), { px: 900, t: .2 });
  k.at(0, F, -24.6, S, () => { k.box(0, 0, 0, 1.9, .16, 1.9, GREY, STONE); k.box(0, .16, 0, 1.4, .82, 1.5, '#d8cdbb', STONE); k.box(0, .98, 0, 1.55, .1, 1.65, '#d8cdbb', { ...STONE, bottom: true }); k.block(-.95, -.95, .95, .95, 0, 1.7); figure(k, .12, 1.08, .34, 0, { col: BRONZE, kind: 'metal', gloss: .45, kneel: true, size: 1.08 }); figure(k, .1, 1.08, -.32, 0, { col: BRONZE, kind: 'metal', gloss: .45, lie: true, size: .82 }); });
  k.sweep([[-q + .05, z0], [q - .05, z0], [q - .05, z1], [-q + .05, z1]], h, TRIM.grand, WHITE, { closed: true });
  k.ceiling(k.rect(x0, z0, -q, z1), h - .02, WHITE, PLASTER); k.ceiling(k.rect(q, z0, x1, z1), h - .02, WHITE, PLASTER);
  const nx = 5, nz = 6, X0 = -q + .5, Z0 = z0 + .5, dx = (q * 2 - 1) / nx, dz = (z1 - z0 - 1) / nz; k.poly(k.rect(-q, z0, q, z1), h, false, WHITE, { holes: Array.from({ length: nx * nz }, (_, i) => { const a = X0 + (i % nx) * dx + .24, b = Z0 + Math.floor(i / nx) * dz + .24; return k.rect(a, b, a + dx - .48, b + dz - .48); }) });
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = X0 + i * dx + .24, b = Z0 + j * dz + .24, A = a + dx - .48, B = b + dz - .48; k.quad([a, h + .5, b], [A, h + .5, b], [A, h + .5, B], [a, h + .5, B], i % 4 && j % 5 ? '#eef3f4' : '#f3e3b8', { kind: 'sky', glow: .62, n: [0, -1, 0] }); for (const [p, r] of [[[a, b], [A, b]], [[A, b], [A, B]], [[A, B], [a, B]], [[a, B], [a, b]]]) k.wall(p, r, h, h + .5, CREAM, { solid: false }); }
}

function flags(k) {
  const { x, z, r, n } = C, A = r * cos(PI / n), top = 5.9, eye = 9.6, open = { 0: { w: 2.9, y1: 4.9 }, 4: { w: 2.6, y1: 4.4 }, 12: { w: 2.6, y1: 4.4 } }, holes = { all: [{ w: 2.2, y0: F + .75, y1: 4.7, arch: true, deep: .45, shut: true, reveal: '#2a211a', trim: { w: .16, d: .06, col: BUFF, ...STONE } }] };
  for (const [i, o] of Object.entries(open)) holes[i] = [{ w: o.w, y0: F, y1: o.y1, arch: true, deep: .001, reveal: BUFF, trim: { w: .22, d: .07, col: BUFF, ...STONE } }];
  annulus(k, x, z, 7.4, r, F, '#c9b48e', { ...STONE, n: 48 }); annulus(k, x, z, 6.9, 7.4, F, '#6d3028', { ...STONE, n: 48 }); annulus(k, x, z, 3.4, 6.9, F, '#e6dfd0', { ...STONE, scale: 1.4, gloss: .6, n: 48 }); annulus(k, x, z, 3.05, 3.4, F, '#3d4b45', { ...STONE, n: 48 }); annulus(k, x, z, 1.4, 3.05, F, '#d3a565', { ...STONE, gloss: .6, n: 48 }); annulus(k, x, z, 0, 1.4, F, '#efe9da', { ...STONE, gloss: .6, n: 32 }); k.floor(round(x, z, r, r, 32), F);
  ringWalls(k, x, z, r, r, n, F, top, '#d9c49a', { ...STONE, scale: 1.5 }, holes);
  for (let i = 0; i < n; i++) {
    const a = i / n * PI * 2, g = (i + .5) / n * PI * 2, cx = x + sin(g) * (r - .52), cz = z + cos(g) * (r - .52);
    k.at(cx, F, cz, -g, () => { k.box(0, 0, 0, .74, .5, .74, SIENA2, { ...STONE, scale: 1.2 }); k.lathe(0, .5, 0, [[.33, 0], [.33, .08], [.26, .16]], WHITE, { n: 16 }); k.lathe(0, .66, 0, [[.255, 0], [.215, 3.7]], SIENA, { n: 16, kind: 'marble', scale: 1.1, gloss: .7, seg: .8 }); k.box(0, 4.36, 0, .5, .3, .5, WHITE, { bottom: true }); k.box(0, 4.62, 0, .66, .12, .66, WHITE, { bottom: true }); k.box(0, 4.74, .1, .62, .56, .84, BUFF, { ...STONE, bottom: true }); }); k.post(cx, cz, .36, F, top);
    if (open[i]) { const o = open[i]; bay(x, z, r, r, n, i, () => sign(k, 0, o.y1 + .28, -.04, S, 1.9, .3, label({ 0: 'GRAND STAIR', 4: 'HOUSE CHAMBER', 12: 'OFFICES' }[i], { back: '#2b2118', ink: '#e6c987' }), 300), k); continue; }
    if (i === 8) { bay(x, z, r, r, n, i, () => { k.box(0, F + .75, .44, 2.2, 4, .02, '#17110d', { skip: 'ewtb' }); figure(k, 0, F + .75, .1, 0, { col: BRONZE, kind: 'metal', gloss: .5, cape: true, size: 1.25 }); }, k); continue; }
    bay(x, z, r, r, n, i, () => { k.box(0, F + .75, .46, 2.2, 4, .02, '#17110d', { skip: 'ewtb', seg: 1 }); sign(k, 0, F + 1.05, .4, S, 1.85, 2.75, colours(i), 190, { glow: 1.05 }); k.box(0, F + .45, -.09, 1.1, .2, .1, BRASS, { kind: 'metal', gloss: .7 }); }, k);
  }
  const ring = (R, off = 0) => round(x, z, R, R, n * 2, off).reverse(); k.sweep(ring(r - .98), F + 4.74 + .56, [[0, -.16], [.08, -.16], [.08, -.06], [.2, .06], [.2, .14], [0, .14]].map(([d, y]) => [d, y]), WHITE, { closed: true }); annulus(k, x, z, r - 1.05, r, F + 5.44, VEIN, { ...STONE, n: n * 2 });
  const rr = round(x, z, r - .95, r - .95, n * 2 + 1 - 1); for (let i = 0; i < rr.length; i++) { const p = rr[i], q = rr[(i + 1) % rr.length]; k.rail([[p[0], F + 5.44, p[1]], [q[0], F + 5.44, q[1]]], { h: .95, step: .42, col: WHITE, top: VEIN, w: .2, topStyle: STONE, solid: false }); }
  ringWalls(k, x, z, r + .02, r + .02, n, top, 8.7, '#cdb98c', { ...STONE, solid: false }); for (let i = 0; i < n; i += 2) bay(x, z, r, r, n, i, () => k.sign([1.5, 6.25, -.03], [-1.5, 6.25, -.03], [-1.5, 8.55, -.03], [1.5, 8.55, -.03], [260, 200], mural(20 + i, { arch: true })), k);
  const cove = 8.7, rib = 6; for (let i = 0; i < n * 2; i++) { const g = j => (j / (n * 2)) * PI * 2, V = (j, t) => { const R = 3.6 + (r - 3.6) * cos(t * PI / 2), a = g(j); return [x + sin(a) * R, cove + sin(t * PI / 2) * 2.1, z + cos(a) * R]; }; for (let j = 0; j < rib; j++) k.quad(V(i, j / rib), V(i + 1, j / rib), V(i + 1, (j + 1) / rib), V(i, (j + 1) / rib), i % 2 ? '#e9dfc6' : '#f1ead8', { toward: [x, F, z], seg: .9 }); if (i % 2) for (let j = 0; j < rib; j++) k.tube(V(i, j / rib), V(i, (j + 1) / rib), .07, GOLD, { n: 5, gloss: .4 }); }
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, y = cove + 2.1; k.quad([x + sin(a) * 3.6, y + .02, z + cos(a) * 3.6], [x + sin(b) * 3.6, y + .02, z + cos(b) * 3.6], [x + sin(b) * 1.1, y + .42, z + cos(b) * 1.1], [x + sin(a) * 1.1, y + .42, z + cos(a) * 1.1], i % 2 ? '#f7ecc9' : '#e3eef0', { kind: 'sky', glow: 1.25, toward: [x, F, z] }); k.tube([x + sin(a) * 3.6, y, z + cos(a) * 3.6], [x + sin(a) * 1.1, y + .4, z + cos(a) * 1.1], .045, BRONZE, { n: 5 }); }
  k.poly(round(x, z, 1.12, 1.12, 16), cove + 2.52, false, '#dfae4c', { kind: 'sky', glow: 1.5 }); k.lathe(x, cove + 1.98, z, [[3.6, 0], [3.72, .05], [3.72, .16], [3.55, .2]], GOLD, { n: 32, gloss: .4 });
  for (const i of [1, 3, 5, 7, 9, 11, 13, 15]) { const a = i / n * PI * 2, R = A - 1.25; k.light(x + sin(a) * R, 5.4, z + cos(a) * R, { power: 34, col: '#ffdba6', r: .12 }); }
  banner(k, x, F, z, 0, 1); const ro = round(x, z, 1.25, 1.25, 8); rope(k, [...ro, ro[0]], F);
}

function corridor(k) {
  const { x0, z0, x1, z1, h } = K, wall = '#d7d2c0', dr = (at, o = {}) => ({ at, w: 1.15, y0: F, y1: F + 2.25, deep: .28, trim: { w: .13, d: .045 }, reveal: WHITE, ...o });
  passage(k, [C.x - C.r * cos(PI / C.n), C.z], [x1, C.z], 2.6, F, F, 4.4, MARBLE, { floor: '#c9b48e' });
  k.wall([x1, C.z - 1.3], [C.x - C.r * cos(PI / C.n), C.z - 1.3], F, 3.1, BUFF, { ...STONE, solid: false }); k.wall([C.x - C.r * cos(PI / C.n), C.z + 1.3], [x1, C.z + 1.3], F, 3.1, BUFF, { ...STONE, solid: false }); k.vault([x1, C.z], [C.x - C.r * cos(PI / C.n), C.z], 2.6, 3.1, 1.3, BUFF, { ...STONE, n: 12 });
  k.ground(k.rect(x0, z0, x1, z1), F, '#bdb39b', { kind: 'tiles', scale: .6, gloss: .5 }); k.poly(k.rect(x0 + .5, z0 + .85, x1 - .3, z1 - .85), F + .006, true, '#6f2430', { kind: 'carpet' });
  shell(k, box(K), F, F + h - .3, wall, PLASTER, {
    e: [{ at: C.z, w: 2.6, y0: F, y1: 3.95, arch: true, rise: .85, deep: .001, trim: { w: .16, d: .05, col: BUFF } }],
    n: [dr(-13), dr(-18.6), dr(-22.6, { shut: true })], s: [dr(-13.8), dr(-19.4), dr(-23.2, { shut: true })], w: [dr(C.z, { w: 1.5, y1: F + 2.4 })],
  });
  const top = F + h - .3; k.ceiling(k.rect(x0, z0, x1, z1), top, WHITE, PLASTER); k.sweep(loop(box(K)), top, TRIM.crown, WHITE, { closed: true });
  for (const x of [-12.6, -16.6, -20.6, -24]) { k.box(x, top - .2, C.z, .16, .2, z1 - z0, WHITE, { bottom: true, skip: 'nst' }); } for (const x of [-14.6, -18.6, -22.4]) { k.tube([x, top, C.z], [x, top - .3, C.z], .014, BRASS, { kind: 'metal' }); k.sphere(x, top - .45, C.z, .17, '#fff0d4', { glow: 4, rings: 7 }); k.light(x, top - .75, C.z, { power: 40, col: '#ffe4bc', r: .17 }); }
  dado(k, K, F, .95, { base: WALNUT, rail: WALNUT, panel: '#cbc5b1' }, { e: [[C.z, 3]], n: [[-13, 1.45], [-18.6, 1.45], [-22.6, 1.45]], s: [[-13.8, 1.45], [-19.4, 1.45], [-23.2, 1.45]], w: [[C.z, 1.8]] });
  k.at(-22.6, F, z0 - .1, N, () => leaf(k, 1.15, 2.25, { pairs: false, glass: true })); k.at(-23.2, F, z1 + .1, S, () => leaf(k, 1.15, 2.25, { pairs: false, glass: true }));
  const name = (x, s, t) => sign(k, x, F + 2.45, s > 0 ? z1 - .02 : z0 + .02, s > 0 ? S : N, 1.05, .22, label(t, { back: '#2b2118', ink: '#e6c987' }), 256);
  name(-13, -1, 'CLERKS'); name(-18.6, -1, 'CLERKS'); name(-22.6, -1, 'ETHICS (VACANT)'); name(-13.8, 1, 'JANITOR'); name(-19.4, 1, 'COPY ROOM'); name(-23.2, 1, 'LOST AND FUNDED'); sign(k, x0 + .02, F + 2.62, C.z, E, 1.35, .3, label('S. - RECORDS', { back: '#2b2118', ink: '#e6c987' }), 300);
  for (const [x, s] of [[-15.8, -1], [-16.6, 1], [-21.4, 1], [-20.6, -1]]) frame(k, x, F + 1.35, s > 0 ? z1 - .02 : z0 + .02, s > 0 ? S : N, .75, .95, portrait(Math.round(-x)), { px: 150, t: .07 });
  k.at(-16, F, z1 - .28, 0, () => { k.box(0, 0, 0, .75, .78, .4, WALNUT, { ...WOOD, solid: true }); k.lathe(0, .78, 0, [[.1, 0], [.15, .1], [.08, .28], [.12, .34]], '#3a5f7a', { n: 12, smooth: true, gloss: .6 }); }); bench(k, -10.95 - .6, F, z1 - .32, 0, 1);
  const cl = [-15.2, z1 + .28, -12.4, -35.6], yT = F + 2.7;
  k.ground(k.rect(cl[0], z1, cl[2], cl[3]), F, '#8d8f8a', { kind: 'tiles', scale: .3, gloss: .3 }); shell(k, cl, F, yT, '#a9b0a4', PLASTER, { n: [dr(-13.8, { deep: .001, trim: null })] }); k.ceiling(k.rect(...cl), yT, '#d6d6cf', PLASTER); k.solid([-14.375, z1], [-14.375, cl[1]], F, yT); k.solid([-13.225, z1], [-13.225, cl[1]], F, yT);
  k.light(-13.8, yT - .3, -37.2, { power: 24, col: '#ffe9c8', r: .06 }); k.sphere(-13.8, yT - .16, -37.2, .06, '#fff2d8', { glow: 12, rings: 6 });
  for (const y of [.5, 1.05, 1.6]) { k.box(-14.9, F + y, -37, .45, .035, 2.2, '#7b6a52', { ...WOOD, bottom: true }); for (let i = 0; i < 6; i++) k.cyl(-14.9, F + y + .035, -37.95 + i * .36, .085, .075, .2 + (i % 3) * .06, ['#d8423a', '#e9e4d4', '#3a78b0', '#e0a62a', '#4f8f57'][(i + y * 10 | 0) % 5], { n: 9, gloss: .4 }); } k.block(-15.2, -38.2, -14.6, -35.7, F, F + 2);
  k.cyl(-12.85, F, -36, .2, .24, .32, '#e8b52a', { n: 12, solid: true }); k.tube([-12.9, F + .1, -36.05], [-12.6, F + 1.6, -35.7], .016, '#b98a55', { n: 5 }); k.box(-13.7, F, -35.85, .6, .02, .3, '#5d6468');
  const cp = [-22, z1 + .28, -15.8, -34.4];
  k.ground(k.rect(cp[0], z1, cp[2], cp[3]), F, '#77808a', { kind: 'carpet' }); shell(k, cp, F, F + 3.1, '#c9cbb8', PLASTER, { n: [dr(-19.4, { deep: .001, trim: { w: .12, d: .04 } })], s: [{ at: -18.9, w: 1.9, y0: F + .9, y1: F + 2.6, deep: .3, trim: { w: .1, d: .04 }, window: { bars: [3, 3], col: WHITE } }] }); k.ceiling(k.rect(...cp), F + 3.1, '#e4e4dd', PLASTER); k.solid([-19.975, z1], [-19.975, cp[1]], F, 3); k.solid([-18.825, z1], [-18.825, cp[1]], F, 3);
  k.box(-18.9, F + 3.02, -36.5, 1.6, .08, .5, '#fff6e2', { glow: 3.2, bottom: true }); k.light(-18.9, F + 2.8, -36.5, { power: 46, col: '#fff0d8', r: .3 });
  k.at(-16.5, F, -36.4, W, () => { const g = { gloss: .4, seg: 1 }; k.box(0, 0, 0, 1.15, .95, .7, '#d9d8d0', g); k.box(0, .95, -.03, 1.1, .16, .62, '#6a7074', g); k.box(.4, 1.0, .33, .3, .1, .14, '#1d3a2c', g); k.box(-.72, .55, 0, .34, .05, .5, '#c4c4bc', { ...g, bottom: true }); k.box(-.74, .6, 0, .28, .06, .36, '#f4f1e8'); k.block(-.95, -.4, .62, .4, 0, 1.2); });
  k.box(-20.9, F, -34.85, 1.9, .85, .6, '#8f969a', { gloss: .3, solid: true }); for (let i = 0; i < 5; i++) k.box(-21.6 + i * .34, F + .85, -34.85, .24, .1 + (i * 7 % 5) * .07, .32, '#efeade'); for (let i = 0; i < 4; i++) k.box(-21.65, F, -36.6 - i * .52, .5, 1.35, .48, ['#5d6a5c', '#66735f'][i % 2], { gloss: .3 }); k.block(-21.95, -38.5, -21.4, -36.3, F, F + 1.4);
  const of = [-20.6, -49.4, -11, z0 - .28];
  k.ground(k.rect(of[0], of[1], of[2], z0), F, '#5f6a63', { kind: 'carpet' }); shell(k, of, F, F + 3.2, '#cfc9ae', PLASTER, { s: [dr(-13, { deep: .001, trim: { w: .12, d: .04 } }), dr(-18.6, { deep: .001, trim: { w: .12, d: .04 } })], n: [-13, -15.8, -18.6].map(at => ({ at, w: 1.5, y0: F + .95, y1: F + 2.7, deep: .35, trim: { w: .1, d: .04 }, window: { bars: [3, 4], col: WHITE } })) }); k.ceiling(k.rect(...of), F + 3.2, '#ecebe2', PLASTER); for (const x of [-13, -18.6]) for (const s of [-1, 1]) k.solid([x + s * .575, z0], [x + s * .575, of[3]], F, 3);
  for (const x of [-13.4, -18.2]) for (const z of [-44.6, -47.4]) { k.box(x, F + 3.12, z, 1.5, .08, .45, '#fff6e2', { glow: 3, bottom: true }); k.light(x, F + 2.9, z, { power: 34, col: '#fff0d8', r: .3 }); }
  for (const [x, z, r] of [[-12.6, -47.6, 0], [-15.8, -47.6, 0], [-19, -47.6, 0], [-15.8, -44.9, PI], [-12.4, -45, PI]]) desk(k, x, F, z, r); for (const [x, z] of [[-14.2, -47.5], [-17.4, -47.5], [-17.55, -44.9]]) { k.box(x, F, z, .06, 1.35, 1.9, '#8a8f82', { kind: 'fabric' }); k.block(x - .05, z - .95, x + .05, z + .95, F, F + 1.4); }
  for (let i = 0; i < 4; i++) k.box(-11.3, F, -44 - i * .5 - 1.6, .5, 1.35, .46, '#66735f', { gloss: .3 }); k.block(-11.6, -47.4, -11, -45.4, F, F + 1.4);
}
function desk(k, x, y, z, rot, o = {}) {
  k.at(x, y, z, rot, () => {
    const c = o.col || '#8b6a45', w = o.w || 1.5; k.box(0, .7, 0, w, .05, .72, c, { ...WOOD, bottom: true }); for (const s of [-1, 1]) k.box(s * (w / 2 - .22), 0, 0, .4, .7, .64, c, WOOD); k.box(0, .3, -.3, w - .7, .4, .03, c, WOOD); k.block(-w / 2, -.38, w / 2, .38, 0, .9); seat(k, 0, 0, .72, 0);
    if (!o.bare) { k.box(-.3, .75, -.14, .5, .04, .2, '#1d1f22'); k.box(-.3, .82, -.14, .52, .34, .04, '#1d1f22', { gloss: .4 }); k.box(.4, .75, .05, .26, .1, .34, '#efeade'); k.box(.42, .85, .03, .24, .07, .32, '#d9b36a'); k.cyl(.06, .75, .16, .04, .035, .1, '#f0ece0', { n: 9 }); }
  });
}

function steves(k) {
  const { x0, z0, x1, z1, h } = O, top = F + h - .3;
  k.ground(k.rect(x0, z0, K.x0, z1), F, '#4c3320', { kind: 'planks', scale: .1, gloss: .4 }); k.poly(k.rect(-32.2, -43.6, -26.8, -37.8), F + .006, true, '#6f2430', { kind: 'carpet' }); k.poly(k.rect(-31.9, -43.3, -27.1, -38.1), F + .009, true, '#a98a4e', { kind: 'carpet', holes: [k.rect(-31.75, -43.15, -27.25, -38.25)] });
  k.solid([K.x0, C.z - .75], [x1, C.z - .75], F, 3); k.solid([K.x0, C.z + .75], [x1, C.z + .75], F, 3);
  shell(k, box(O), F, top, '#64826f', PLASTER, { e: [{ at: C.z, w: 1.5, y0: F, y1: F + 2.4, deep: .001, trim: { w: .14, d: .05 } }], w: [-43.4, -38.2].map(at => ({ at, w: 1.5, y0: F + .8, y1: F + 2.9, deep: .35, trim: { w: .14, d: .05 }, window: { bars: [3, 4], col: WHITE, day: .8 } })) });
  k.ceiling(k.rect(...box(O)), top, WHITE, PLASTER); k.sweep(loop(box(O)), top, TRIM.crown, WHITE, { closed: true }); dado(k, O, F, .95, { panel: '#557161' }, { e: [[C.z, 1.8]], w: [[-43.4, 1.8], [-38.2, 1.8]] });
  desk(k, -30.4, F, -40.8, W, { w: 2.1, col: '#5a2f1a', bare: true });
  k.at(-30.4, F + .75, -40.8, W, () => { k.box(-.72, 0, -.05, .3, .2, .26, '#e6ddc6'); k.box(-.72, .2, -.03, .28, .16, .24, '#d9b36a'); k.box(-.7, .36, -.05, .3, .12, .26, '#e6ddc6'); k.box(.72, 0, .1, .3, .26, .3, '#d8d0b8'); k.box(.72, .26, .1, .24, .08, .22, '#c9bfa4'); k.cyl(.4, 0, -.18, .045, .04, .1, '#7a2f26', { n: 9 }); k.box(.1, 0, -.27, .5, .1, .06, WALNUT, WOOD); });
  sign(k, -30.12 + .0, F + .76, -40.9, E, .46, .08, label('STEVE', { back: '#a97f35', ink: '#2b1a10' }), 128);
  k.box(x0 + .24, F, -40.8, .42, 2.3, 2.3, WALNUT, { ...WOOD, seg: 1 }); for (let i = 0; i < 5; i++) k.quad([x0 + .46, F + .12 + i * .43, -39.75], [x0 + .46, F + .12 + i * .43, -41.85], [x0 + .46, F + .5 + i * .43, -41.85], [x0 + .46, F + .5 + i * .43, -39.75], '#6a4a32', { kind: 'books', scale: .38, n: [1, 0, 0] }); k.block(x0, -42, x0 + .5, -39.6, F, 3);
  for (let i = 0; i < 6; i++) { k.box(-32.6 + i * .56, F, z0 + .3, .52, 1.4, .56, ['#6b7466', '#5f685b'][i % 2], { gloss: .3, seg: 1 }); for (let j = 0; j < 4; j++) k.box(-32.6 + i * .56, F + .2 + j * .33, z0 + .6, .16, .03, .03, BRASS, { kind: 'metal', gloss: .7 }); } k.block(-32.9, z0, -29.5, z0 + .6, F, F + 1.5); for (let i = 0; i < 5; i++) k.box(-32.5 + i * .62, F + 1.4, z0 + .3, .42, .22 + i % 3 * .1, .36, ['#c9a56a', '#d8c9a4'][i % 2]);
  bench(k, -28, F, z1 - .4, 0, 1.8, '#5b2a24'); k.cyl(-26.2, F, z1 - .6, .2, .16, .34, '#8a4a2c', { n: 12, solid: true }); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.quad([-26.2, F + .34, z1 - .6], [-26.2 + cos(a) * .12, F + .7, z1 - .6 + sin(a) * .12], [-26.2 + cos(a) * .42, F + .85 + i % 3 * .1, z1 - .6 + sin(a) * .42], [-26.2 + cos(a + .3) * .16, F + .62, z1 - .6 + sin(a + .3) * .16], '#6b6a35', { seg: 2 }); }
  frame(k, -28, F + 1.35, z1 - .02, S, 1.3, 1.6, portrait(14), { px: 220 }); frame(k, -27.4, F + 1.5, z0 + .02, N, 1.5, 1, (g, w, q) => { label(['EMPLOYEE', 'OF THE MONTH', 'MAY 1986'], { back: '#e9dfc4', ink: '#3b2a1c', edge: '#a97f35' })(g, w, q); }, { px: 300 });
  chandelier(k, -29.4, top, -40.8, .45, .5, 6, { globe: true, power: 95, tiers: [[0, .5, 0, 6]] }); k.light(-29.6, F + 1.7, -40.1, { power: 14, col: '#ffcf8a', r: .08 });
}

function chamber(k) {
  const { x0, z0, x1, z1, h } = R, top = F + h, cx = (x0 + x1) / 2, P = { kind: 'wood', gloss: .4 }, pan = '#b5763a';
  passage(k, [C.r * cos(PI / C.n), C.z], [x0, C.z], 2.6, F, F, 4.4, MARBLE, { floor: '#c9b48e' }); k.wall([C.r * cos(PI / C.n), C.z - 1.3], [x0, C.z - 1.3], F, 3.1, BUFF, { ...STONE, solid: false }); k.wall([x0, C.z + 1.3], [C.r * cos(PI / C.n), C.z + 1.3], F, 3.1, BUFF, { ...STONE, solid: false }); k.vault([C.r * cos(PI / C.n), C.z], [x0, C.z], 2.6, 3.1, 1.3, BUFF, { ...STONE, n: 12 });
  k.ground(k.rect(x0, z0, x1, z1), F, CARPET, { kind: 'carpet' });
  for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) if ((i + j) % 2) { const x = x0 + .4 + i * .73, z = z0 + .4 + j * .73; k.quad([x - .035, F + .006, z], [x, F + .006, z + .035], [x + .035, F + .006, z], [x, F + .006, z - .035], '#c9a24a', { n: [0, 1, 0], seg: 1 }); }
  const win = at => ({ at, w: 1.7, y0: F + 1.3, y1: F + 4.6, arch: true, deep: .4, trim: { w: .16, d: .06, col: OAK, ...P }, window: { bars: [3, 6], col: '#e6d6b4' }, reveal: OAK });
  shell(k, box(R), F, F + 5.2, HONEY, { ...P, gloss: .3 }, { w: [{ at: C.z, w: 2.6, y0: F, y1: 3.95, arch: true, rise: .85, deep: .001, trim: { w: .2, d: .07, col: OAK, ...P } }], e: [win(-46.6), win(-40.9), win(-35.2)], s: [{ at: 12.1, w: 1.9, y0: F, y1: 3.4, deep: .001, trim: { w: .2, d: .07, col: OAK, ...P } }] });
  shell(k, box(R), F + 5.2, top, '#8a3a2c', { solid: false, seg: .7 }, {}); k.sweep(loop(box(R)), F + 5.42, [[0, -.24], [.08, -.24], [.08, -.1], [.22, 0], [.22, .1], [0, .1]], OAK, { closed: true, ...P });
  dado(k, R, F, 1.15, { base: OAK, rail: OAK, panel: '#a8672c', look: P }, { w: [[C.z, 3.1]], s: [[12.1, 2.4]], n: [[cx, 8]] });
  const all = [[x0, z0, x1, z0, N], [x1, z0, x1, z1, W], [x1, z1, x0, z1, S], [x0, z1, x0, z0, E]];
  for (const [ax, az, bx, bz, rot] of all) {
    const len = hypot(bx - ax, bz - az), m = 7, st = len / m, u = [(bx - ax) / len, (bz - az) / len], n = [-u[1], u[0]], at = (s, d) => [ax + u[0] * s + n[0] * d, az + u[1] * s + n[1] * d];
    for (let i = 0; i <= m; i++) { const p = at(Math.min(len - .2, max(.2, i * st)), .07); k.at(p[0], F, p[1], rot, () => { const door = (rot === E && Math.abs(p[1] - C.z) < 1.6) || (rot === S && Math.abs(p[0] - 12.1) < 1.2); if (!door) { k.box(0, 0, 0, .34, 5, .14, OAK, { ...P, skip: 'nt', seg: 1.2 }); k.box(0, 4.75, .03, .44, .2, .22, GOLD, { gloss: .4, bottom: true }); } k.box(0, 5.3, 0, .3, h - 5.6, .12, '#6a2a20', { skip: 'n', seg: 1.2 }); k.box(0, h - .5, .03, .4, .2, .2, GOLD, { gloss: .4, bottom: true }); }); }
    for (let i = 0; i < m; i++) { const p = at((i + .5) * st, .02); if (rot !== W && !(rot === E && i === 3) && !(rot === S && Math.abs(p[0] - 12.1) < 1.8) && !(rot === N && i === 3)) k.at(p[0], F, p[1], rot, () => { k.box(0, 1.45, 0, st - .8, 3.05, .03, '#b8742f', { ...P, skip: 'n', seg: 1 }); k.box(0, 1.6, .02, st - 1.1, 2.75, .025, HONEY, { ...P, skip: 'n', seg: 1 }); }); frame(k, p[0], F + 5.75, p[1], rot, st - .75, 1.75, i % 2 ? mural(30 + i + rot * 3 | 0) : label(['LIBERTY', 'BUDGET', 'LUNCH', 'RECESS'][(i / 2 + rot * 2 | 0) & 3], { back: '#3b2a1c', ink: '#d9b36a', size: .4 }), { px: 170, t: .07 }); }
  }
  k.sweep(loop(box(R)), top, TRIM.grand, '#d8c9a4', { closed: true }); k.sweep(loop(box(R)), top - .95, [[0, -.2], [.05, -.2], [.05, 0], [0, 0]], GREEN, { closed: true });
  const nx = 6, dx = (x1 - x0) / nx, dz = (z1 - z0) / nx; k.poly(k.rect(x0, z0, x1, z1), top, false, '#e6d9b8', { holes: Array.from({ length: nx * nx }, (_, i) => { const a = x0 + (i % nx) * dx + .3, b = z0 + Math.floor(i / nx) * dz + .3; return k.rect(a, b, a + dx - .6, b + dz - .6); }) });
  for (let i = 0; i < nx * nx; i++) { const a = x0 + (i % nx) * dx + .3, b = z0 + Math.floor(i / nx) * dz + .3, A = a + dx - .6, B = b + dz - .6, mid = [2, 3].includes(i % nx) && [2, 3].includes(Math.floor(i / nx)); k.quad([a, top + .4, b], [A, top + .4, b], [A, top + .4, B], [a, top + .4, B], mid ? '#f1ecd4' : '#3f5a4b', mid ? { kind: 'sky', glow: 1.6, n: [0, -1, 0] } : { n: [0, -1, 0] }); for (const [p, q] of [[[a, b], [A, b]], [[A, b], [A, B]], [[A, B], [a, B]], [[a, B], [a, b]]]) k.wall(p, q, top, top + .4, '#d3bf8e', { solid: false }); if (!mid) k.lathe((a + A) / 2, top + .3, (b + B) / 2, [[.02, 0], [.3, .05], [.36, .1]], GOLD, { n: 12, gloss: .4 }); }
  k.at(cx, F, z0, 0, () => {
    k.box(0, 0, 1.75, 7.6, .2, 3.5, '#2b4d80', { kind: 'carpet' }); k.floor(k.rect(-3.8, 0, 3.8, 3.5), .2); k.box(0, .2, 1.2, 5, .22, 2.4, '#2b4d80', { kind: 'carpet' }); k.floor(k.rect(-2.5, 0, 2.5, 2.4), .42);
    k.box(0, .42, 1.55, 3.3, 1.15, .62, '#4a2415', { ...P, gloss: .5 }); k.box(0, 1.57, 1.55, 3.6, .09, .8, '#5b2f1b', { ...P, bottom: true }); for (let i = 0; i < 5; i++) k.box(-1.28 + i * .64, .6, 1.88, .46, .78, .05, '#6a3820', { ...P }); k.block(-1.8, 1.1, 1.8, 2, .3, 1.7); k.box(0, .2, 2.75, 2.6, .85, .5, '#5b2f1b', P); k.block(-1.3, 2.45, 1.3, 3.05, 0, 1.1); k.cyl(0, 1.66, 1.6, .02, .02, .28, INKY, { n: 5 });
    k.box(0, .42, .35, 1, 1.9, .16, '#4a2415', P); k.box(0, .85, .55, .8, .12, .55, NAVY); k.box(0, 1, .45, .8, 1, .1, NAVY); k.block(-.6, .2, .6, .9, .4, 2);
    for (const s of [-1, 1]) { k.box(s * 1.85, 0, .22, .4, 4.3, .4, '#5b2f1b', { ...P, seg: 1.2 }); k.box(s * 1.85, 4.3, .22, .56, .22, .56, GOLD, { gloss: .4, bottom: true }); banner(k, s * 3.1, .2, .7, 0, s > 0 ? 1 : 0); }
    k.box(0, 4.52, .24, 4.4, .3, .5, '#5b2f1b', { ...P, bottom: true }); for (let i = 0; i < 13; i++) { const x = -1.62 + i * .27; k.box(x, 1.4, .1 + (i % 2) * .05, .27, 3.1, .05, '#24467c', { kind: 'fabric', skip: 'n' }); } for (let i = 0; i < 4; i++) k.lathe(-1.25 + i * .83, 3.9, .22, [[.3, .5], [.42, .2], [.3, 0]].reverse(), '#2b5190', { n: 10, from: 0, to: PI, smooth: true, kind: 'fabric' });
    k.sphere(0, 4.15, .3, .3, GOLD, { kind: 'metal', gloss: .6, rings: 6 });
  });
  const desks = [[4.9, 7], [6.7, 9], [8.5, 11], [10.3, 13], [12.1, 13]], oz = z0 + 2.2;
  desks.forEach(([rad, m], row) => { const span = [1.02, 1.0, .92, .8, .68][row]; for (let i = 0; i < m; i++) { const t = m > 1 ? i / (m - 1) * 2 - 1 : 0, a = t * span; if (Math.abs(sin(a) * rad) < .85) continue; const x = cx + sin(a) * rad, z = oz + cos(a) * rad; if (x < x0 + 2.4 || x > x1 - .9 || z > z1 - 1.6 || Math.hypot(x - 12.1, z - z1) < 3.2) continue; k.at(x, F, z, -a, () => { k.box(0, .3, 0, 1.12, .44, .46, HONEY, { ...P, skip: 'b', seg: 1.2 }); k.box(0, .74, .02, 1.2, .05, .56, '#8f5526', { ...P, bottom: true, seg: 1.3 }); k.box(0, .02, 0, .9, .28, .1, OAK, { ...P, seg: 1.2 }); if ((i * 7 + row) % 3) k.box(-.2, .79, 0, .24, .02, .32, '#f0ece0'); k.block(-.6, -.3, .6, .3, 0, .85); seat(k, 0, 0, .66, 0, LEATHER); }); } });
  for (const x of [cx - 4.8, cx + 4.8]) for (const z of [-44, -37.2]) chandelier(k, x, top, z, 1.9, .75, 8, { power: 120, tiers: [[0, .75, 0, 8]], globe: true });
  for (const z of [-48.4, -43.6, -37.8, -33.2]) { sconce(k, x1 - .02, F + 2.7, z, W, 20); if (Math.abs(z - C.z) > 2) sconce(k, x0 + .02, F + 2.7, z, E, 20); }
  cod(k, cx, F + 4.75, z1 - 4.6, 0); sign(k, cx, F + 3.3, z1 - .06, S, 2.6, .5, label(['THE SACRED COD', 'STOLEN 1933. RETURNED. STILL SMELLS.'], { back: '#3b2a1c', ink: '#e6c987', edge: '#a97f35', size: .7 }), 512);
  bench(k, cx, F, z1 - .45, 0, 2.6, '#6a3820'); bench(k, cx + 4.6, F, z1 - .45, 0, 2.6, '#6a3820');
}

export function build(k) {
  k.room('doric', () => doricHall(k)); k.room('lobby', () => lobby(k)); k.room('stair', () => stairHall(k)); k.room('flags', () => flags(k)); k.room('corridor', () => corridor(k)); k.room('office', () => steves(k)); k.room('chamber', () => chamber(k));
  k.door('front', 0, 0, D.z1 - .5, 0); k.door('hooker', 19.6, 0, L.z1 - .5, 0);
  k.person('xray', 16.7, 0, 5.9, OUT, { act: 'talk', fig: 'm2', top: 0x26365c, low: 0x182036 }); k.person('clerk', -15.8, F, -46.88, 0, { act: 'sit', fig: 'f3', top: 0x7a5a6a, seat: .47 });
  const cx = (R.x0 + R.x1) / 2; k.person('speaker', cx, F + .42, R.z0 + 1.02, OUT, { act: 'talk', fig: 'm5', top: 0x2b2f3a, low: 0x2b2f3a });
  k.path([[-3, 0, 2], [-3, 0, 10]], 2); k.path([[9, F, -19], [-9, F, -22]].slice(0, 1), 2);
}
export const shots = [
  ['doric', 1.2, 0, 12.6, -6, .06], ['doric-back', -3.4, 0, -4.4, -208, .04], ['lobby', 21.8, 0, 12, -40, .02], ['stair', 3.4, F, -28.6, -188, .14], ['stair-north', 8.2, F, -11.4, -26, .06], ['aisle', 12.2, F, -10, -4, .02], ['gallery', 11.6, 5.6, -13, -48, -.14], ['flags', 1.8, F, -33.6, -8, .12], ['flags-up', -4.5, F, -37, 50, .45],
  ['corridor', -11.6, F, -40.6, -90, 0], ['clerks', -20, F, -43.2, 48, -.02], ['closet', -13.6, F, -38.2, -170, -.05], ['copy', -19.4, F, -38, -205, -.05], ['steve', -26.2, F, -39.4, -100, -.02], ['chamber', 20.3, F, -33.2, -2, .06], ['chamber-back', 18.9, F, -45.6, -190, .1], ['chamber-in', 11.4, F, -39.4, 62, .04],
];
