import { SURF, beam, inset, rect, tidy } from './kit.js';
import { plan } from './shop-parts.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { pierced, row, hole, around } from './works-kit.js';
import { flat, bar, ledge, deck, drum, clad } from './museum-skin.js';
import { shrub, leafOut } from './park-parts.js';

const here = plan([414.4, 117.9], [.827, .562], [-.562, .827]), { at, P, U, V } = here;
const RED = '#97533f', DRUM = '#a25d45', JOINT = '#74402f', STONE = '#d9d0ba', WHITE = '#eceae3', DARK = '#26313a', STEEL = '#4c545b', VENT = '#4b4541', GRAVEL = '#8f8a82';
const LOOK = { finish: SURF.BRICK, trim: WHITE, glass: DARK, refl: .42, deep: .22, sill: STONE };
const lip = (low, high, out, back) => [[0, low], [out, low], [out, (low + high) / 2], [out, high], [-back, high]];
const COPING = lip(-.3, .1, .14, .3), COURSE = lip(-.14, .14, .1, 0);
const box = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
const BLOCK = box(74.2, 79.8, 12, 28.4), STAIR = box(201.2, 209.1, 13.5, 19.5), SCREEN = box(206.4, 209.4, -23, 3.1);
const edge = (u0, v0, u1, v1) => frame(at(u0, v0), at(u1, v1));
const DOME = [559.4, 244.9], PORCH = { t0: 1.5, t1: 6.1, out: 2.4 };
export const DRUM_RING = Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2 + here.rot; return [DOME[0] + Math.cos(a) * 10, DOME[1] + Math.sin(a) * 10]; });
const lean = f => [f.n[0] * U[0] + f.n[1] * U[1], f.n[0] * V[0] + f.n[1] * V[1]];
const heading = f => { const [a, b] = lean(f); return Math.abs(a) > Math.abs(b) ? a > 0 ? 'e' : 'w' : b > 0 ? 's' : 'n'; };
const corner = around(DRUM_RING).find(f => lean(f).every(v => v > .5));
const LEANTO = [[PORCH.t0, 0], [PORCH.t1, 0], [PORCH.t1, PORCH.out], [PORCH.t0, PORCH.out]].map(([t, o]) => corner.p(t, o));
export const MUSEUM_WALLS = [BLOCK, STAIR, SCREEN, DRUM_RING, LEANTO].map(r => [...r, r[0]]);
const blank = wall => ({ wall, finish: SURF.BRICK, blank: true });

function opened(k, f, list, y0, y1, wall, style = {}) {
  if (!k.lod) return pierced(k, f, list, { ...LOOK, wall, base: y0 < .3 ? [.45, wall] : null, ...style, y0, y1 });
  k.wall(f.a, f.b, y0, y1, blank(wall), 0, 1);
  if (k.lod === 1) list.forEach((o, i) => k.wall(f.p(o.a, .04), f.p(o.b, .04), o.c, o.d, o.kind && o.kind !== 'door' ? o.colour || VENT : { wall: WHITE, glass: DARK, refl: .42, bay: o.b - o.a, floor: o.d - o.c, win: [.84, .84], recess: .05, bars: [0, 0], metal: .2 }, 0, i + 3));
}
function shell(k, ring, y0, y1, holes = {}, { wall = RED, spec = {} } = {}) {
  for (const f of around(ring)) {
    const side = heading(f);
    if (spec[side]) k.wall(f.a, f.b, y0, y1, spec[side], 0, f.i + 1); else opened(k, f, holes[side]?.(f) || [], y0, y1, wall);
  }
}
const joint = (k, f, t, y0, y1, w = .1) => quad(k, [f.at(t - w / 2, .025, y0), f.at(t + w / 2, .025, y0), f.at(t + w / 2, .025, y1), f.at(t - w / 2, .025, y1)], [tone(k, JOINT)], [f.n[0], 0, f.n[1]]);

export function flank(k, body, y0, y1) {
  const small = (f, n, t0, t1, y) => row(f, n, { y, w: 1.15, h: .95, t0, t1, bars: [0, 0] });
  shell(k, body, y0, y1, {
    e: f => [...small(f, 10, 4, 27.4, 20), ...small(f, 5, 15.7, 27.4, 16.2)],
    w: f => [...small(f, 10, .8, 17, 20), ...small(f, 10, .8, 17, 16.2)],
  });
  if (k.lod > 1) return;
  for (const f of around(inset(tidy(body), .5))) {
    if (heading(f) === 's') continue;
    const n = Math.round(f.L / 2.2), thin = { top: false, bottom: false, left: !k.lod, right: !k.lod };
    for (let i = 0; i <= n; i++) bar(k, f, f.L * i / n - .1, f.L * i / n + .1, y1, y1 + 3.6, 0, .16, WHITE, { ...thin, h: .9 });
    bar(k, f, -.5, f.L + .5, y1 - .16, y1 + .3, 0, .62, WHITE, { bottom: !k.lod });
  }
  if (k.lod) return;
  joint(k, edge(118.6, 27, 118.6, -8), 14, y0, y1); joint(k, edge(96.8, -8, 96.8, 27), 20, y0, y1);
}

export function penthouse(k, y) {
  const ring = box(107.4, 118.2, -1, 7.6), top = y + 4.1, glazed = (n, a, b) => f => row(f, n, { y: y + .5, w: (f.L - .8) / n - .42, h: 2, t0: .4 + a, t1: f.L - .4 - b, bars: [0, 1] });
  shell(k, ring, y, top, { s: glazed(6, 0, 0), e: glazed(5, 0, 0), w: glazed(5, 0, 0) });
  flat(k, ring, top, GRAVEL);
  if (k.lod > 1) return;
  ledge(k, ring, top, COPING, WHITE);
  if (k.lod) return;
  for (const [f, n] of [[edge(107.4, 7.6, 118.2, 7.6), 6], [edge(118.2, 7.6, 118.2, -1), 5], [edge(107.4, -1, 107.4, 7.6), 5]]) for (let i = 0; i <= n; i++) { const t = .4 + (f.L - .8) * i / n; bar(k, f, t - .17, t + .17, y, y + 2.7, 0, .16, WHITE, { h: .9, bottom: false }); }
}

export function crown(k, x, z) {
  const cube = rect(x, z, 4.4, 4.4, here.rot);
  clad(k, cube, 40.6, 42, WHITE, { finish: SURF.LIMESTONE, w: 1.47, h: .7, stack: true }); flat(k, cube, 42, WHITE);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + here.rot + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), q = (r, y, o = 0) => [x + c * r - s * o, y, z + s * r + c * o];
    const blade = o => [q(1.25, 42.2, o), q(1.5, 48.6, 0), q(.5, 45.4, o), q(.4, 42.2, o)];
    k.poly(blade(.09), STEEL, 0, [-s, 0, c], true); k.poly(blade(-.09), STEEL, 0, [s, 0, -c], true);
    beam(k, q(1.28, 42), q(1.52, 48.7), .13, '#dfe2e1', { metal: true });
    if (!k.lod) beam(k, q(.42, 42.4), q(1.5, 48.5), .07, '#dfe2e1', { metal: true });
  }
}

export function roofScreen(k, y) {
  const core = box(24.3, 71.7, 14.3, 29.7), high = 2.6;
  k.prism(core, y, y + high - .2, { wall: '#57514b', finish: SURF.SHUTTER, blank: true }, false); flat(k, core, y + high - .2, '#a7a6a1');
  for (const [f, from, open] of [[edge(24, 30, 72, 30), 5, 29], [edge(72, 30, 72, 14), 0, 0], [edge(24, 14, 24, 30), 0, 0], [edge(72, 14, 24, 14), 0, 0]]) {
    for (const [a, b] of [[0, from], [open, f.L]]) if (b > a) slab(k, f, a, b, y, y + high, -.3, 0, '#85807a', { finish: SURF.SHUTTER, left: false, right: false, bottom: false });
    for (const h of [0, high - .16]) slab(k, f, 0, f.L, y + h, y + h + .16, -.2, .06, '#aaa399', { finish: SURF.PAINT, left: false, right: false, bottom: !k.lod });
    if (k.lod) continue;
    for (let j = 1; open && j < 7; j++) slab(k, f, from, open, y + .05 + j * .34, y + .17 + j * .34, -.12, .03, '#aaa399', { finish: SURF.PAINT, left: false, right: false });
    const n = Math.max(1, Math.round(f.L / 2.9));
    for (let i = 0; i <= n; i++) slab(k, f, f.L * i / n - .07, f.L * i / n + .07, y, y + high, -.2, .09, '#b7b0a5', { finish: SURF.PAINT, top: false, bottom: false });
  }
  if (k.lod) return;
  for (let i = 0; i < 12; i++) {
    const u = 26 + i * 3.9, a = P(u, 45.6, y + .25), b = P(u + 3.4, 45.6, y + .25), c = P(u + 3.4, 43.6, y + 1.35), d = P(u, 43.6, y + 1.35);
    k.poly([a, b, c, d], '#3d4a57', 0, [V[0], 1.6, V[1]], true); k.poly([a, b, c, d], '#a9adad', 0, [-V[0], -1.6, -V[1]], true);
    for (const q of [u + .3, u + 3.1]) beam(k, P(q, 43.7, y), P(q, 43.7, y + 1.3), .07, '#a9adad', { metal: true });
  }
  for (const [u, v, w, d, h] of [[33, 37, 2.4, 1.6, 1.1], [52, 38.4, 3.4, 1.8, 1.3], [64, 36, 2, 2, .9]]) here.box(k, u - w / 2, u + w / 2, v - d / 2, v + d / 2, y, y + h, '#d6d6d1', { metal: true });
}

export function hallEnds(k, ring, y0, y1) {
  const block = BLOCK, top = y1 + 2.7;
  shell(k, block, 0, top);
  flat(k, block, top, GRAVEL);
  if (k.lod > 1) return;
  ledge(k, block, top, COPING, WHITE);
  ledge(k, ring, y1 + .8, lip(-.42, .08, .16, .35), STONE);
  const link = edge(79.8, 22.3, 94.4, 22.3);
  bar(k, link, 0, link.L, 11.5, 13.3, 0, .55, STONE, { finish: SURF.CONCRETE, h: .9, left: false, right: false });
  k.wall(link.p(0, .1), link.p(link.L, .1), 0, 11.5, { wall: '#4a4f50', finish: SURF.PAINT, glass: DARK, refl: .5, bay: link.L / 6, floor: 2.3, win: [.92, .93], recess: .04, bars: [0, 0], metal: .3 }, 0, 9);
  const east = edge(74.2, 49.4, 74.2, 28.4);
  for (const t of [7, 14]) joint(k, east, t, y0, y1 + .4);
  slab(k, east, east.L - .12, east.L - .02, y0, y1 + .5, .01, .05, '#3f2a24', { top: false, bottom: false, left: false, right: false });
  if (k.lod) return;
  for (const t of [0, link.L / 3, link.L * 2 / 3, link.L]) slab(k, link, t - .12, t + .12, 0, 11.5, 0, .3, '#4a4f50', { finish: SURF.PAINT, top: false, bottom: false });
}

export function hallStair(k) {
  if (k.lod > 1) return;
  const f = edge(16, 47, 21.4, 47), y = 20;
  slab(k, f, 4.55, 5.3, .1, 18.6, .01, .05, '#2b2624', { top: false, bottom: false, left: false, right: false });
  beam(k, P(18.6, 36, y), P(18.6, 36, y + 6.4), .12, '#e3e5e4', { metal: true });
}
export function link(k) {
  const f = edge(-14, 23, 16, 23), top = 8.2, eave = 6.6, sill = 4.4, back = 20.2;
  k.wall(f.a, f.b, 0, sill, blank(RED), 0, 1); k.wall(at(16, 10.4), at(-14, 10.4), 0, top, blank(RED), 0, 2);
  k.wall(f.a, f.b, sill, eave, { wall: '#8b9aa0', finish: SURF.PAINT, glass: '#3f5a66', refl: .5, bay: 2, floor: eave - sill, win: [.93, .84], recess: .1, bars: [0, 0], metal: .4 }, 0, 3);
  for (const [u, s] of [[-14, -1], [16, 1]]) k.poly([P(u, 10.4, 0), P(u, 23, 0), P(u, 23, eave), P(u, back, top), P(u, 10.4, top)], RED, SURF.BRICK, [U[0] * s, 0, U[1] * s]);
  const n = [V[0] * (top - eave), 23 - back, V[1] * (top - eave)], l = Math.hypot(...n), q = n.map(v => v / l);
  k.poly([P(-14, 23, eave), P(16, 23, eave), P(16, back, top), P(-14, back, top)], '#8eaab4', 0, q, true);
  deck(k, box(-14, 16, 10.4, back), top, { floor: GRAVEL, wall: '#8b9aa0', height: .3, coping: '#c9cecd', metal: true });
  bar(k, f, 0, f.L, sill - .2, sill, 0, .1, STONE, { left: false, right: false });
  slab(k, f, 0, f.L, eave - .12, eave + .1, 0, .16, '#c9cecd', { metal: true, left: false, right: false });
  if (k.lod) return;
  for (let i = 0; i <= 15; i++) beam(k, P(-14 + i * 2, 23, eave + .06), P(-14 + i * 2, back, top + .06), .09, '#d3d8d7', { metal: true });
}
export function garageTrim(k, ring, n, h) {
  const r = tidy(ring), sides = around(r), last = n * h - .05;
  ledge(k, r, last, [[0, 0], [-.3, 0], [-.3, -.62]], '#cbbfa6', { w: 2.3 });
  for (const f of sides) for (let i = 0; i < n; i++) bar(k, f, 0, f.L, (i + 1) * h - 1.57, (i + 1) * h - 1.27, 0, .07, '#d8d0bd', { w: f.L / Math.max(1, Math.round(f.L / 9.2)) / 4, left: false, right: false });
  if (k.lod) return;
  for (const f of sides) {
    for (let i = 0; i < n; i++) {
      if (i < n - 1) slab(k, f, .4, f.L - .4, (i + 1) * h + .32, (i + 1) * h + .38, -.3, -.24, '#b9b6ac', { metal: true, left: false, right: false });
    }
  }
  for (const [u, v] of [[-24, -37], [-24, 23], [-100, -37], [-100, 23]]) {
    const b = box(u - 3.4, u + 3.4, v - 3.2, v + 3.2), into = u > -60 ? edge(u - 3.4, v - 3.2, u - 3.4, v + 3.2) : edge(u + 3.4, v + 3.2, u + 3.4, v - 3.2);
    ledge(k, b, 17.4, COPING, STONE);
    slab(k, into, 2.5, 3.7, 13.95, 16.1, .01, .06, '#5d676b', { metal: true }); slab(k, into, 2.35, 3.85, 16.1, 16.3, 0, .5, '#c9ccca', { metal: true });
  }
  for (let u = -92; u < -30; u += 5.4) for (const v of [-20, -6, 8]) quad(k, [P(u, v, 13.93), P(u, v + 5, 13.93), P(u + .12, v + 5, 13.93), P(u + .12, v, 13.93)], [tone(k, '#d6d4cb')], [0, 1, 0]);
}

export function theatre(k, ring, y) {
  if (k.lod) return;
  for (const f of around(ring)) joint(k, f, .05, 0, y, .09);
}

export function planetarium(k, O, dome) {
  const high = 9.8, mid = k.lod < 2;
  const low = (t, w = 2.3) => hole(t, w, .5, 1.15, { bars: [0, 0], cols: 2 }), vent = (t, w = 1.7) => hole(t, w, 2.5, .8, { kind: 'louvre', colour: VENT });
  for (const f of around(O)) {
    const [a, b] = lean(f), m = f.L / 2;
    let list = [];
    if (a > .9) list = [low(2.1), low(5.5), vent(m)];
    else if (b > .9) list = [low(2.1), low(5.5), vent(2.1), vent(5.5)];
    else if (a < -.9) list = [vent(m)];
    else if (a < 0 && b > 0) list = [low(m, 3.2), vent(m, 2.2)];
    opened(k, f, list, 0, high, DRUM);
    if (a > .5 && b > .5 && mid) porch(k, f);
  }
  flat(k, O, high, '#e4e2dc');
  if (mid) { ledge(k, O, 4, COURSE, STONE); ledge(k, O, high, lip(-.34, .1, .16, .5), WHITE); drum(k, ...dome, 9.02, 8.86, high, high + .5, '#f4f4f0', { seg: 40, cap: '#f4f4f0' }); }
}
function porch(k, f) {
  const { t0, t1, out } = PORCH, face = frame(f.p(t0, out), f.p(t1, out)), eave = 2.55, top = 3.35;
  opened(k, face, [hole(1.1, 1.05, .04, 2.1, { kind: 'steel', colour: '#66736b' }), hole(3.1, 1.5, 1, 1, { bars: [1, 0] })], 0, eave, DRUM);
  for (const [t, s] of [[t0, -1], [t1, 1]]) k.poly([f.at(t, 0, 0), f.at(t, out, 0), f.at(t, out, eave), f.at(t, 0, top)], DRUM, SURF.BRICK, [f.u[0] * s, 0, f.u[1] * s]);
  const R = h => [f.at(t0 - .2, 0, top + h), f.at(t1 + .2, 0, top + h), f.at(t1 + .2, out + .3, eave - .1 + h), f.at(t0 - .2, out + .3, eave - .1 + h)], n = [f.n[0] * .35, 1, f.n[1] * .35];
  k.poly(R(.08), '#7f8b88', 0, n, true); k.poly(R(-.04), '#5d6664', SURF.PAINT, n.map(v => -v));
  if (!k.lod) slab(k, f, t0 - .2, t1 + .2, eave - .2, eave + .02, out + .26, out + .34, '#dedbd0', { finish: SURF.WORN });
}

export function eastEnd(k, strip) {
  const wing = box(158, 208, -3, 14), stair = STAIR, screen = SCREEN;
  shell(k, wing, 0, 11.6, { e: () => [...[1.7, 5.4, 8.5].map(t => hole(t, 1.4, 5.2, 2.1, { bars: [0, 0] })), hole(9.1, 2.1, .05, 2.6, { kind: 'door', deep: .6, trim: '#3a3f42' })] }, { spec: k.lod < 2 ? { s: strip, w: strip, n: strip } : { s: strip, w: strip, n: strip } });
  shell(k, stair, 0, 11.4, { s: () => [hole(6.3, .85, 4.7, 3.7, { bars: [0, 2] }), hole(3.4, 1.1, .04, 2.2, { kind: 'steel', colour: '#c9cac4' })] });
  shell(k, screen, 0, 9.6, { e: () => [hole(21.5, 2.6, .6, 1, { kind: 'louvre', colour: VENT }), hole(24.4, 1.8, .6, 1, { kind: 'louvre', colour: VENT })] });
  flat(k, stair, 11.4, GRAVEL); flat(k, screen, 9.6, '#cfcabd');
  if (k.lod > 1) return;
  ledge(k, wing, 12.2, lip(-.24, .06, .12, .2), STONE); ledge(k, stair, 11.4, COPING, WHITE); ledge(k, screen, 9.6, COPING, WHITE); ledge(k, stair, 4, COURSE, STONE);
  const end = edge(209.4, 3.1, 209.4, -23);
  for (const t of [6.5, 13, 19.5]) joint(k, end, t, 0, 9.3);
  if (k.lod) return;
  const door = edge(208, 5.9, 208, 3.1);
  slab(k, door, -.2, door.L, 2.85, 3.05, 0, 1.3, '#c9ccca', { metal: true });
  for (const [u, v, w, d, h] of [[184, 8.4, 3.6, 2.4, 1.7], [189.6, 7.6, 2.6, 2.6, 1.3], [197.4, 9, 4.2, 2.2, 1.9], [172, 9, 3, 2.4, 1.5]]) {
    here.box(k, u - w / 2, u + w / 2, v - d / 2, v + d / 2, 11.8, 11.8 + h, '#a9adac', { metal: true });
    const f = edge(u - w / 2, v + d / 2, u + w / 2, v + d / 2);
    for (let j = 1; j < 5; j++) slab(k, f, .2, w - .2, 11.8 + h * j / 5, 11.86 + h * j / 5, 0, .05, '#6d7272', { metal: true, left: false, right: false });
  }
}

function turbine(k, u, v, y, high, r, blades, { wheel = false, w = .11 } = {}) {
  const hub = y + high, tip = (a, q = r) => P(u + Math.cos(a) * q, v, hub + Math.sin(a) * q);
  beam(k, P(u, v - .12, y), P(u, v - .12, hub + .05), wheel || r > 1.2 ? .15 : .08, '#c6cacb', { metal: true });
  for (let i = 0; i < blades; i++) beam(k, tip(0, 0), tip(Math.PI / 2 + i / blades * Math.PI * 2), w, '#e6e8e7');
  for (let i = 0; wheel && i < 14; i++) beam(k, tip(i / 14 * Math.PI * 2), tip((i + 1) / 14 * Math.PI * 2), .09, '#d6d9d9', { metal: true });
}
export function roofTurbines(k) {
  if (k.lod > 1) return;
  turbine(k, 187.8, -25, 18.5, 11, 2.7, 3, { w: .2 });
  if (k.lod) return;
  turbine(k, 101.5, 20, 27.15, 2.6, 1.25, 5, { wheel: true });
  for (let i = 0; i < 5; i++) turbine(k, 109.4 + i * 1.9, 26.6, 27.15, 1.9 + (i % 2) * .3, .75, 5, { w: .13 });
}

export function planting(k, [x, z]) {
  if (k.lod > 1) return;
  const green = ['#4f6b38', '#5d7a40', '#466037', '#6a7f46'];
  const list = [[210.5, 12.6, 1, 1.2], [210.8, 10.7, 1.2, 1.5], [210.5, 8.7, 1, 1.1], [210.4, 18.7, .9, .9], [210.6, 16.9, 1.1, 1.3], [210.4, 15, .9, 1], [210.9, .6, 1, 1.1], [210.9, -2, 1.1, 1.3], [210.8, -5, .9, 1]].map(([u, v, r, h]) => [...at(u, v), r, h]);
  for (const [deg, r, h] of [[16, .8, .8], [74, 1, .9], [90, .8, .7], [106, 1, 1], [124, 1.2, 1.4], [142, 1, 1.1], [160, 1.2, 1.3], [178, 1, 1]]) { const a = deg / 180 * Math.PI, d = 10.9; list.push([x + (U[0] * Math.cos(a) + V[0] * Math.sin(a)) * d, z + (U[1] * Math.cos(a) + V[1] * Math.sin(a)) * d, r, h]); }
  list.forEach(([a, b, r, h], i) => shrub(k, a, b, r, h, green[i % 4], { seed: i, leaves: 18 }));
  leafOut(k);
}
