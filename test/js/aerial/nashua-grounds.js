import { SURF, fence } from './kit.js';
import { frame, quad, tone } from './cambridge-parts.js';
import { slab, beam } from './nashua-materials.js';
import { shrub, leafOut, conifer, globes, bench } from './park-parts.js';
import { letters } from './sign-letters.js';
import { FENCE_WEST, FENCE_EAST, FENCE_LOT, FENCE_HOSPITAL, WALK_JAIL, WALK_HOSPITAL, PLAZA, MEDIANS, VERGE, LAWNS, PITS, LAMPS, BINS, BENCHES, TABLES, TABLET, HYDRANT, POLES, ROADSIDE } from './nashua-plan.js';
import { cast, settle, BOTH, NEAR, NONE } from './nashua-shadows.js';
import { GRANITE, brickFence, ironFence, lamp, flagpole, table, hydrant, spread } from './nashua-parts.js';

const DECK = 1.05, RISE = .15, TREAD = .33, STEEL = '#b4babc', PAVING = '#bdb7ab', GREEN = ['#4c6a30', '#55753a', '#3f5d33'], G = { finish: SURF.GRANITE };

function ground(k) {
  for (const r of LAWNS) k.cap(r, .02, '#4c6a30', SURF.GRASS);
  for (const r of [WALK_JAIL, WALK_HOSPITAL, VERGE]) k.cap(r, .035, PAVING, SURF.CONCRETE);
  for (const r of MEDIANS) k.cap(r, .035, '#c3beb3', SURF.CONCRETE);
  k.cap(PLAZA, .045, '#b1a89d', SURF.GRANITE);
  if (k.lod > 1) return;
  PITS.forEach(([x, z], i) => {
    const a = PITS[Math.max(0, i - 1)], b = PITS[Math.min(PITS.length - 1, i + 1)], t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(t), s = Math.sin(t);
    k.cap([[-.85, -.6], [.85, -.6], [.85, .6], [-.85, .6]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]), .06, '#5b4a3a', SURF.GRAVEL);
  });
}

function bush(k, x, z, r, h, i, y) {
  shrub(k, x, z, r, h, GREEN[i % 3], { y, seed: i + 1, leaves: 16 });
}

function planter(k, f, t0, t1, flower, tall) {
  const S = (...a) => slab(k, f, ...a), w = .34, o = 2.3, P = f.at, soil = .84;
  S(t0, t1, 0, 1.02, o - w, o, GRANITE, { ...G, rear: true }); S(t0, t0 + w, 0, 1.02, 0, o - w, GRANITE, { ...G, rear: false }); S(t1 - w, t1, 0, 1.02, 0, o - w, GRANITE, { ...G, rear: false });
  S(t0 - .06, t1 + .06, 1.02, 1.14, o - w - .05, o + .06, '#c0b8ad', { ...G, rear: true, bottom: !k.lod });
  quad(k, [P(t0 + w, 0, soil), P(t1 - w, 0, soil), P(t1 - w, o - w, soil), P(t0 + w, o - w, soil)], [tone(k, '#4a3b2d')], [0, 1, 0], SURF.GRAVEL);
  const n = Math.round((t1 - t0) / 1.05);
  for (let i = 0; i < n; i++) {
    const t = t0 + .75 + (t1 - t0 - 1.5) * i / (n - 1), [x, z] = f.p(t, .95 + (i % 2) * .35);
    if (tall !== undefined && Math.abs(t - tall) < 1.1) continue;
    bush(k, x, z, .58 + (i % 3) * .07, .78 + (i * 7 % 4) * .09, i, soil);
    if (!k.lod) for (let j = 0; j < 5; j++) { const [u, v] = f.p(t + Math.cos(j * 1.3 + i) * .36, 1.55 + Math.sin(j * 2.1 + i) * .16), y = soil + .22 + (j * 5 % 3) * .1; k.box(u, v, .1, .1, y, y + .09, flower, { rot: j, finish: SURF.SHRUB }); }
  }
  if (tall !== undefined) { const [x, z] = f.p(tall, 1.05); cast(k, BOTH); conifer(k, x, z, 5.6, { r: 1.05 }); cast(k, NEAR); }
}

function steps(k, f, t0, t1, rails) {
  const S = (...a) => slab(k, f, ...a), n = 6;
  if (k.lod > 1) return;
  for (let j = 1; j <= n; j++) S(t0, t1, (j - 1) * RISE, j * RISE, 0, (n + 1 - j) * TREAD, j % 2 ? '#b9b1a6' : '#b3aba0', { ...G, left: false, right: false, bottom: false });
  for (const t of rails) for (const s of k.lod ? [0] : [-.045, .045]) {
    const top = f.at(t + s, -.25, DECK + .92), head = f.at(t + s, .05, DECK + .92), foot = f.at(t + s, n * TREAD + .1, .98), end = f.at(t + s, n * TREAD + .4, .98);
    beam(k, top, head, .045, STEEL); beam(k, head, foot, .045, STEEL); beam(k, foot, end, .045, STEEL);
    beam(k, f.at(t + s, -.2, DECK), top, .045, STEEL); beam(k, f.at(t + s, n * TREAD + .36, 0), end, .045, STEEL); if (!k.lod) beam(k, f.at(t + s, 1, .6), f.at(t + s, 1, 1.5), .045, STEEL);
  }
}

function entrance(k) {
  const f = frame(...ROADSIDE), b = f.L / 9;
  steps(k, f, 2 * b, 7 * b, [2, 3, 4, 5, 6, 7].map(i => i * b + (i === 2 ? .3 : i === 7 ? -.3 : 0)));
  planter(k, f, .1, 2 * b, '#f0efe8', 3.6); planter(k, f, 7 * b, f.L - .1, '#c0392f');
}

function tablet(k) {
  const [x, z] = TABLET, u = [.874, -.486], w = 1.05, ends = [[x + u[0] * w, z + u[1] * w], [x - u[0] * w, z - u[1] * w]];
  for (const [i, f] of [frame(...ends), frame(ends[1], ends[0])].entries()) {
    const S = (...a) => slab(k, f, ...a), text = (word, y, h, squeeze) => letters({ k }, f, word, w, y, h, { o0: .045, o1: .06, side: '#26312c', tile: 'plain', trim: true, squeeze, curve: 1 });
    if (!i) { for (const t of [.45, w * 2 - .45]) S(t - .06, t + .06, 0, .74, -.05, .05, '#5a4534', { finish: SURF.WORN, rear: true, top: false }); S(0, w * 2, .74, 2.02, -.03, .03, '#33473c', { finish: SURF.PAINT, rear: true }); }
    S(.06, w * 2 - .06, .8, 1.96, .03, .05, '#b9bbb0', { finish: SURF.PAINT, top: false, bottom: false, left: false, right: false });
    if (k.lod) { S(.25, 1.85, 1.64, 1.78, .05, .07, '#5c655f', { finish: SURF.PAINT }); S(.6, 1.5, 1.34, 1.48, .05, .07, '#5c655f', { finish: SURF.PAINT }); S(.3, 1.8, 1.02, 1.1, .05, .07, '#7c847d', { finish: SURF.PAINT }); continue; }
    text('NASHUA STREET', 1.72, .2, .74); text('PARK', 1.43, .22, .9); S(.3, w * 2 - .3, 1.22, 1.265, .045, .06, '#3d6b52', { finish: SURF.PAINT }); text('CHARLES RIVER', 1.09, .11, .8); text('RESERVATION', .93, .11, .8);
  }
}

function bin(k, x, z, dx, dz) {
  const rot = Math.atan2(dz, dx);
  k.box(x, z, .62, .62, .05, 1.12, '#2b3134', { rot, finish: SURF.IRON }); k.box(x, z, .68, .68, 1.12, 1.22, '#3a4145', { rot, finish: SURF.IRON });
  if (!k.lod) { k.box(x + dx * .3, z + dz * .3, .06, .44, .84, 1.02, '#0f1213', { rot, finish: SURF.IRON }); k.box(x + dx * .3, z + dz * .3, .05, .4, .3, .62, '#5d7f93', { rot, finish: SURF.PAINT }); }
}

function build(k) {
  const lights = [];
  cast(k, NONE); ground(k);
  for (const line of [FENCE_WEST, FENCE_EAST, FENCE_LOT]) brickFence(k, line);
  ironFence(k, FENCE_HOSPITAL);
  for (const l of LAMPS) lamp(k, l, lights);
  for (const [x, z, kind] of POLES) flagpole(k, x, z, kind ? 9.2 : 10.6, kind);
  if (k.lod < 2) {
    entrance(k); tablet(k); hydrant(k, ...HYDRANT);
    for (const b of BINS) bin(k, ...b);
    for (const [x, z, a, b] of BENCHES) bench(k, x, z, [a, b], { colour: '#7b6045' });
    for (const t of TABLES) table(k, ...t);
    const hedge = spread(FENCE_HOSPITAL.slice(1, 7), 1.15);
    hedge.forEach(([x, z], i) => { const q = hedge[Math.min(hedge.length - 1, i + 1)], p = hedge[Math.max(0, i - 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; bush(k, x + n[0] * .85, z + n[1] * .85, .68, 1.02 + (i % 3) * .05, i, 0); });
    cast(k, NONE); k.dome(POLES[1][0], POLES[1][1], 2.9, 0, .32, '#5b6f3a', { rz: 1.5, rot: .5, seg: 14, rings: 3, finish: SURF.SHRUB });
    leafOut(k);
  }
  globes(k, lights, .17, 5.5);
  settle(k);
}

const around = [[-353, 168], [-345, 192], [-290, 199], [-205, 145], [-150, 160], [-145, 128], [-196, 86], [-228, 84], [-262, 82], [-306, 98]];
export const nashuaGrounds = { name: 'Nashua Street grounds', home: 'zakim', bare: true, open: true, wide: true, ghost: true, outline: [around], height: 10.6, error: [.12, .6, 2.4], walls: [FENCE_WEST, FENCE_EAST, FENCE_LOT, FENCE_HOSPITAL].map(fence), build };
