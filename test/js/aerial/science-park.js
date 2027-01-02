import { SURF, edges, signOn, turn } from './westend-parts.js';
import { arch, beam, disc } from './kit.js';
import { PAINTED, face, solid } from './leverett-parts.js';
import { southSide, southOutline, southSolids } from './leverett-station.js';

const O = [-398.41, 194.4], U = [.82422, .56628], V = [-.56628, .82422];
const at = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const block = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
const closed = r => [...r, r[0]], ROT = turn(at(0, 0), at(1, 0));
const GREEN = '#1f8a68', PANEL = '#bdb9ab', STONE = '#a59d8a', GREY = '#8b9094', END = 47, TOP = 9.4;
const SIDES = [[-1, 4.3, 7.9], [1, 4.3, 7]];
const TOWERS = [[-1.6, .9, -7.4, -4.3], [-1.6, .9, 4.3, 7.4], [END, END + 3.4, -8, 4.6]];
const HALL = [.4, 7, -5.4, 5.4], LOBBY = [1.6, 6.6, -13.6, -8.4], LIFT = [2.3, 5.5, -11.7, -8.5];
const LEGS = [[8.2, -6.6], [42, -6.6], [42, -3.6], [8.6, 6.4]];
const glass = { wall: '#77807f', finish: SURF.PAINT, glass: '#8fb0ae', refl: .5, bay: 1.6, floor: 2.7, win: [.9, .88], recess: .08, bars: [0, 0] };

function build(k) {
  const box = (u0, u1, v0, v1, y0, y1, spec, roof) => k.prism(block(u0, u1, v0, v1), y0, y1, spec, roof);
  k.cap(block(0, END + 1, -4.2, 4.2), TOP, '#6a655d', SURF.GRAVEL);
  k.cap(block(0, END + 1, -4.4, 4.4), TOP - 1.7, '#2c4a40', SURF.PAINT, true);
  for (const s of [-1, 1]) {
    k.box(...at(END / 2 + .5, s * 4.3), END + 1, .35, TOP - 2.1, TOP + (s < 0 ? .5 : .5), GREEN, { rot: ROT, bottom: true, ...PAINTED });
    for (const r of [1.2, 2.7]) k.box(...at(END / 2 + .5, s * r), END + 1, .1, TOP, TOP + .15, '#6f6a64', { rot: ROT, finish: SURF.IRON });
    if (k.lod < 2) for (let u = 1; u < END; u += 2.2) k.box(...at(u, s * 4.55), .12, .16, TOP - 2.1, TOP + .4, '#187457', { rot: ROT, ...PAINTED });
  }
  if (k.lod < 2) for (let u = 3; u < END; u += 5.2) k.box(...at(u, 0), .3, 8.4, TOP - 2, TOP - 1.65, GREEN, { rot: ROT, bottom: true, ...PAINTED });
  for (const [s, a, b] of SIDES) {
    const p = at(.2, s * b), q = at(37, s * b), [m, n] = s < 0 ? [q, p] : [p, q], v = [s * a, s * b].sort((x, y) => x - y);
    k.cap(block(.2, 37, ...v), TOP + .5, '#a3a19a', SURF.CONCRETE); k.cap(block(.2, 37, ...v), TOP - .3, '#4d6d62', SURF.PAINT, true);
    k.wall(m, n, TOP - .3, 11, face(PANEL)); k.wall(m, n, 11, 12.4, { wall: PANEL, finish: SURF.PAINT, glass: '#9fb4b5', refl: .5, bay: 6.1, floor: 1.4, win: [.72, .86], recess: .08, bars: [3, 0] }); k.wall(m, n, 12.4, 13.4, face(PANEL));
    k.wall(n, m, TOP + .5, 13.4, face('#c9c5b8'));
    k.box(...at(18.6, s * (b - .3)), 36.4, .5, TOP - 1.6, TOP - .3, GREEN, { rot: ROT, bottom: true, ...PAINTED });
    k.box(...at(18.6, s * (a + b - .6) / 2), 36.8, b - a + 1.2, 13.4, 13.65, GREY, { rot: ROT, bottom: true, ...PAINTED });
    for (const u of [.2, 37]) { const e = [at(u, s * a), at(u, s * b)], w = (u > 1) === (s > 0) ? [e[1], e[0]] : e; k.wall(w[0], w[1], TOP - 1.6, 13.4, face(PANEL)); }
    if (k.lod < 2) {
      for (let u = 4; u < 37; u += 6.6) k.box(...at(u, s * (a + .35)), .18, .18, TOP + .5, 13.4, '#46504d', { rot: ROT, ...PAINTED });
      k.box(...at(18.6, s * (a + .3)), 36.4, .5, TOP + .5, TOP + .54, '#d2b23a', { rot: ROT, ...PAINTED });
      for (let u = 3; u < 37; u += 3.05) k.box(...at(u, s * (b + .03)), .06, .05 * 2, TOP - .3, 13.4, '#98958a', { rot: ROT, ...PAINTED });
    }
  }
  for (const [u, v] of LEGS) { k.box(...at(u, v), .6, .6, 0, TOP - 1.6, GREEN, { rot: ROT, ...PAINTED }); if (!k.lod) k.box(...at(u, v), 1, 1, 0, .35, '#a5a39c', { rot: ROT, finish: SURF.CONCRETE }); }
  k.box(...at(42, -5.1), .5, 3.8, TOP - 2.1, TOP - 1.6, GREEN, { rot: ROT, bottom: true, ...PAINTED });
  TOWERS.forEach(([u0, u1, v0, v1], i) => {
    const y = i < 2 ? 12.6 : TOP + 1.5;
    solid(k, block(u0, u1, v0, v1), 0, 1.6, STONE, SURF.CONCRETE); solid(k, block(u0 + .15, u1 - .15, v0 + .15, v1 - .15), 1.6, y, STONE, SURF.CONCRETE, STONE, SURF.CONCRETE);
    if (k.lod < 2) solid(k, block(u0 - .05, u1 + .05, v0 - .05, v1 + .05), y - .5, y - .1, '#b1a996', SURF.CONCRETE, '#b1a996', SURF.CONCRETE);
    if (i > 1 || k.lod > 1) return;
    const s = i ? 1 : -1, c = at((u0 + u1) / 2, s < 0 ? v0 + .1 : v1 - .1), n = [V[0] * s, V[1] * s];
    arch(k, c[0], y - 1.2, c[1], u1 - u0 - .4, 3.2, n, STONE, { finish: SURF.CONCRETE }); arch(k, c[0] - n[0] * 1.2, y - 1.2, c[1] - n[1] * 1.2, u1 - u0 - .4, 3.2, [-n[0], -n[1]], STONE, { finish: SURF.CONCRETE });
    if (!k.lod) k.box(c[0] + n[0] * .02, c[1] + n[1] * .02, 0.7, .1, 8.6, 10.9, '#57544c', { rot: ROT, finish: SURF.CONCRETE });
  });
  solid(k, block(...HALL), 0, .9, '#aaa79d', SURF.CONCRETE); box(...HALL, .9, TOP - 2.1, { ...glass, wall: GREY, bay: 2.7, floor: 3.1, win: [.7, .72] }, false);
  solid(k, block(...LOBBY), 0, .8, '#b0aca2', SURF.CONCRETE); box(...LOBBY, .8, 3.5, { ...glass, bay: 2.5, floor: 2.7 }, false); solid(k, block(LOBBY[0] - .5, LOBBY[1] + .5, LOBBY[2] - .5, LOBBY[3] + .3), 3.5, 4.3, '#9ca1a4', SURF.PAINT, '#85898b');
  if (k.lod < 2) k.cap(block(LOBBY[0] - .5, LOBBY[1] + .5, LOBBY[2] - .5, LOBBY[3] + .3), 3.5, '#85898b', SURF.PAINT, true);
  box(...LIFT, 4.3, 14.4, { ...glass, wall: GREY, bay: 3.2, floor: 1.7, win: [.7, .9] }, false); solid(k, block(...LIFT), 14.4, 17, GREY, SURF.PAINT, '#3e4244');
  box(2.8, 5, -8.6, -7.8, TOP - .2, 13, { ...glass, bay: 1.7, floor: 3.2 }, false); k.cap(block(2.8, 5, -8.6, -7.8), 13, GREY, SURF.MEMBRANE);
  southSide(k);
  if (k.lod > 1) return;
  for (const e of edges(block(...LIFT))) {
    const m = [(e.a[0] + e.b[0]) / 2 + e.n[0] * .03, (e.a[1] + e.b[1]) / 2 + e.n[1] * .03];
    disc(k, m[0], 15.7, m[1], .62, e.n, '#2b3032', PAINTED); disc(k, m[0] + e.n[0] * .02, 15.7, m[1] + e.n[1] * .02, .53, e.n, '#e6e8e8', PAINTED);
    if (!k.lod) { const r = turn(e.a, e.b), p = [m[0] + e.n[0] * .05, m[1] + e.n[1] * .05]; k.box(p[0], p[1], .7, .08, 15.86, 16, '#2b3032', { rot: r, ...PAINTED }); k.box(p[0], p[1], .16, .08, 15.32, 15.9, '#2b3032', { rot: r, ...PAINTED }); }
  }
  if (k.lod) return;
  const front = edges(block(...LOBBY)).find(e => e.n[0] * V[0] + e.n[1] * V[1] < -.9);
  signOn(k, front.a, front.b, front.l / 2, 3.15, 3.8, .5, 'SCIENCE PARK / WEST END', '#ffffff', { out: .1, bg: '#1f8a5c' });
  const w = at(9, -8.05), z = at(36, -8.05);
  beam(k, [w[0], TOP - .1, w[1]], [z[0], TOP - .1, z[1]], .22, '#187457', PAINTED);
}

export const sciencePark = [{
  name: 'Science Park station', home: 'zakim', wide: true, ghost: true, open: true, stands: true, height: 17,
  outline: [block(-4.4, 12, -17.2, 15.2), block(12, 37.2, -11.8, 6.6), ...southOutline], footing: [block(...HALL), block(...LOBBY), ...southSolids], error: [.15, .8, 3],
  walls: [...TOWERS, HALL, LOBBY].map(b => closed(block(...b))).concat(LEGS.map(([u, v]) => closed(block(u - .35, u + .35, v - .35, v + .35))), southSolids.map(closed)),
  anchor: at(18, 0), build,
}];
