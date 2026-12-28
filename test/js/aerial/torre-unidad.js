import { SURF, beam, inset, rng, tidy } from './kit.js';
import { plan, slab, xyz } from './shop-parts.js';

const G = plan([-85.8, 168.4], [.744, -.668], [.668, .744]);
const BRICK = '#47262c', BAND = '#6f4245', DEEP = '#40292e', PALE = '#a39c8f', FRAME = '#2b2a2b', PANEL = '#343233', GLASS = '#6d8486', MEMB = '#5a5d61', COPE = '#3f3d3e', STAIN = '#aba698';
const FIRST = 3.9, STEP = 2.8, N = 17, TOP = 52.6, DECK = 51.75, PENT = 59.8, F = i => FIRST + i * STEP;
const brick = { finish: SURF.BRICK }, cast = { finish: SURF.CONCRETE, bottom: true };
const blank = { wall: BRICK, finish: SURF.BRICK, blank: true };
const PANES = { wall: FRAME, glass: GLASS, refl: .38, win: [.93, .9], recess: .07 };
const HIGH = [13, 14], every = Array.from({ length: N }, (_, i) => i), but = every.filter(i => !HIGH.includes(i));
const world = r => r.map(p => G.at(...p)), side = (a, b) => G.side(a, b);

const RING = [[-2.1, 1.7], [-2.1, 19.1], [12.7, 19.1], [12.7, 1.8], [11.6, 1.8], [11.6, -2.3], [12.7, -2.3], [12.7, -8.8], [6, -8.8], [4.6, -10.2], [4.6, -17.1], [-14.1, -17.1], [-14.1, -2.3], [-1.2, -2.3], [-1.2, 1.7]];
const FACES = [
  { a: 0, b: 1, y: 0, cols: [{ t: 'win', c: 2.9, w: 1.9, g: 1 }, { t: 'bal', c: 8.95, w: 4, on: every, open: 14 }, { t: 'win', c: 13.1, w: 2.2, g: 1 }] },
  { a: 1, b: 2, y: 0, cols: [{ t: 'slot', c: 7.2, w: 2.1 }, { t: 'win', c: 13.2, w: .95, on: HIGH }] },
  { a: 2, b: 3, y: 0, cols: [{ t: 'win', c: 4.8, w: 2.3, g: 1 }, { t: 'bal', c: 8.4, w: 3.9, on: every, open: 14 }, { t: 'win', c: 12.9, w: 1.05, g: 1 }, { t: 'win', c: 14.8, w: 1.05, g: 1 }] },
  { a: 3, b: 4, y: 0, cols: [] },
  { a: 4, b: 5, y: 0, cols: [{ t: 'win', c: 2.4, w: 1.9, g: 1 }] },
  { a: 5, b: 6, y: 0, cols: [] },
  { a: 6, b: 7, y: 0, cols: [{ t: 'bal', c: 1.6, w: 2.4, on: but }, { t: 'win', c: 4.9, w: 1, on: HIGH }] },
  { a: 7, b: 8, y: 0, cols: [{ t: 'win', c: 1.2, w: .95, on: HIGH }] },
  { a: 9, b: 10, y: 0, cols: [{ t: 'door', c: 1.25, w: 1.7 }] },
  { a: 10, b: 11, y: 3.7, cols: [{ t: 'win', c: 2, w: 2.3 }, { t: 'void', c: 8.2, w: 2.9, on: HIGH }, { t: 'bal', c: 10.85, w: 2.3, on: every, open: 14 }, { t: 'win', c: 13.9, w: 2.3 }] },
  { a: 11, b: 12, y: 0, cols: [{ t: 'slot', c: 7.4, w: 2.1 }, { t: 'win', c: 13, w: .95, on: HIGH }] },
  { a: 12, b: 13, y: 3.7, cols: [{ t: 'win', c: 3.4, w: 1.9 }, { t: 'win', c: 5.9, w: 1.9 }, { t: 'win', c: 9.6, w: 1.9 }] },
  { a: 13, b: 14, y: 0, cols: [{ t: 'win', c: 2, w: 1.2, g: 1 }] },
  { a: 14, b: 0, y: 0, cols: [] }
];

const quad = (k, f, s0, s1, y0, y1, d, colour, finish = SURF.BRICK) => { if (s1 - s0 > .01 && y1 - y0 > .01) k.poly([xyz(f, s0, d, y0), xyz(f, s1, d, y0), xyz(f, s1, d, y1), xyz(f, s0, d, y1)], colour, finish, [f.n[0], 0, f.n[1]]); };
function pocket(k, f, s0, s1, y0, y1, depth, colour, ends = true) {
  const P = (s, d, y) => xyz(f, s, d, y);
  for (const [s, g] of [[s0, 1], [s1, -1]]) k.poly([P(s, -depth, y0), P(s, 0, y0), P(s, 0, y1), P(s, -depth, y1)], colour, SURF.BRICK, [f.u[0] * g, 0, f.u[1] * g]);
  if (!ends) return;
  k.poly([P(s0, -depth, y0), P(s1, -depth, y0), P(s1, 0, y0), P(s0, 0, y0)], PALE, SURF.CONCRETE, [0, 1, 0]);
  k.poly([P(s0, -depth, y1), P(s1, -depth, y1), P(s1, 0, y1), P(s0, 0, y1)], colour, SURF.BRICK, [0, -1, 0]);
}
const seed = (f, s, i) => Math.round(Math.abs(f.at(s)[0] * 3 + f.at(s)[1] * 7) + i * 5) % 17;

function windowColumn(k, f, { c, w, on = every, g = 0 }, y0, y1, dice) {
  const s0 = c - w / 2, s1 = c + w / 2, list = g ? [-1, ...on] : on, cells = list.map(i => i < 0 ? [.75, 2.6] : [F(i) + .5, F(i) + 2.32]);
  let from = y0;
  for (const [a, b] of [...cells, [y1, y1]]) { quad(k, f, s0, s1, from, a, 0, BRICK); from = b; }
  if (k.lod) return on.length && k.wall(f.at(s0, -.01), f.at(s1, -.01), F(on[0]), F(on.at(-1)) + STEP, { ...PANES, bay: w, floor: STEP, win: [.94, .5], recess: .12, bars: [w > 1.5 ? 1 : 0, 0], wall: PANEL });
  cells.forEach(([a, b], i) => {
    pocket(k, f, s0, s1, a, b, .16, DEEP);
    k.wall(f.at(s0, -.15), f.at(s1, -.15), a + .5, b, { ...PANES, bay: w, floor: b - a - .5, bars: [w > 1.5 ? 1 : 0, 1], seed: seed(f, c, i) });
    quad(k, f, s0, s1, a, a + .5, -.11, PANEL, 0);
    slab(k, f, s0, s1, -.12, .03, a + .46, a + .52, FRAME);
    if (dice() < .28) { const s = c + (w > 1.5 ? (dice() < .5 ? -.25 : .25) * w : 0); slab(k, f, s - .32, s + .32, -.14, .24, a + .55, a + .95, '#d3d5d2', { bottom: true }); }
  });
}
function notch(k, f, s0, s1) {
  quad(k, f, s0, s1, DECK, TOP, -.32, DEEP);
  k.poly([xyz(f, s0, -1.35, DECK), xyz(f, s1, -1.35, DECK), xyz(f, s1, -.32, DECK), xyz(f, s0, -.32, DECK)], DEEP, SURF.CONCRETE, [0, -1, 0]);
}
function balconies(k, f, { c, w, on, open }, y0, y1) {
  const s0 = c - w / 2, s1 = c + w / 2, runs = [];
  for (const i of on) { const r = runs.at(-1); if (r && r[1] === i - 1) r[1] = i; else runs.push([i, i]); }
  let from = y0;
  for (const [a, b] of [...runs.map(([p, q]) => [F(p), q === N - 1 ? y1 : F(q) + 2.55]), [y1, y1]]) {
    quad(k, f, s0, s1, from, a, 0, BRICK); from = b;
    if (b === a) continue;
    pocket(k, f, s0, s1, a, b, 1.35, DEEP, b < y1);
    k.wall(f.at(s0, -1.34), f.at(s1, -1.34), a, a + STEP * Math.round((b - a) / STEP), { wall: DEEP, finish: SURF.BRICK, glass: '#4a5a5e', refl: .3, bay: w > 3 ? w / 2 : w, floor: STEP, win: [.72, .74], recess: .1, bars: [1, 0] });
    if (b === y1) notch(k, f, s0, s1);
  }
  for (const i of on) {
    if (i === open) continue;
    slab(k, f, s0 - .02, s1 + .02, -1.34, .06, F(i) - .2, F(i) + .02, PALE, cast);
    slab(k, f, s0, s1, -.08, .05, F(i) + .82, F(i) + 1.04, PALE, { ...cast, bottom: !k.lod });
    if (k.lod) continue;
    slab(k, f, s0, s1, -.04, .01, F(i) + .44, F(i) + .5, FRAME);
    const n = Math.round(w / .55);
    for (let j = 0; j <= n; j++) { const s = s0 + .04 + (w - .08) * j / n; beam(k, xyz(f, s, -.02, F(i)), xyz(f, s, -.02, F(i) + .82), .04, FRAME); }
  }
}
function voids(k, f, { c, w, on }, y0, y1) {
  const s0 = c - w / 2, s1 = c + w / 2, a = F(on[0]) - .1, b = F(on.at(-1)) + 2.55;
  quad(k, f, s0, s1, y0, a, 0, BRICK); quad(k, f, s0, s1, b, y1, 0, BRICK);
  pocket(k, f, s0, s1 - .01, a, b, 1.35, DEEP);
  k.wall(f.at(s0, -1.34), f.at(s1, -1.34), a, b, { wall: DEEP, finish: SURF.BRICK, glass: '#4a5a5e', refl: .3, bay: w, floor: STEP, win: [.5, .52], recess: .1, bars: [1, 0] });
  slab(k, f, s0, s1, -.3, .1, a - .16, a + .1, '#8fa08f', cast);
}
function slot(k, f, { c, w }, y0, y1) {
  const s0 = c - w / 2, s1 = c + w / 2;
  pocket(k, f, s0, s1, y0, y1, .85, DEEP, false);
  quad(k, f, s0, s1, y0, F(0), -.84, DEEP); notch(k, f, s0, s1);
  strip(k, f, s0, s1, -.84, 0, N);
}
function strip(k, f, s0, s1, d, i0, i1) {
  const w = s1 - s0;
  if (k.lod) return k.wall(f.at(s0, d), f.at(s1, d), F(i0), F(i1), { ...PANES, wall: PANEL, bay: w, floor: STEP, win: [.9, .5], bars: [1, 0] });
  for (let i = i0; i < i1; i++) {
    k.wall(f.at(s0, d), f.at(s1, d), F(i) + .95, F(i) + 2.4, { ...PANES, bay: w, floor: 1.45, bars: [1, 1], seed: seed(f, s0, i) });
    quad(k, f, s0, s1, F(i) - .4, F(i) + .95, d, PANEL, 0);
    slab(k, f, s0, s1, d, d + .07, F(i) + .9, F(i) + .97, FRAME); slab(k, f, s0, s1, d, d + .12, F(i) - .12, F(i) + .06, DEEP, brick);
  }
  quad(k, f, s0, s1, F(i1) - .4, F(i1), d, PANEL, 0);
}
function face(k, { a, b, y, cols }, dice) {
  const f = side(RING[a], RING[b]);
  let from = 0;
  for (const o of cols) {
    quad(k, f, from, o.c - o.w / 2, y, TOP, 0, BRICK); from = o.c + o.w / 2;
    if (o.t === 'win') windowColumn(k, f, o, y, TOP, dice);
    else if (o.t === 'bal') balconies(k, f, o, y, TOP);
    else if (o.t === 'void') voids(k, f, o, y, TOP);
    else if (o.t === 'slot') slot(k, f, o, y, TOP);
    else {
      quad(k, f, o.c - o.w / 2, from, 2.6, TOP, 0, BRICK);
      pocket(k, f, o.c - o.w / 2, from, 0, 2.6, .5, DEEP);
      k.wall(f.at(o.c - o.w / 2, -.49), f.at(from, -.49), .02, 2.6, { ...PANES, glass: '#3b4648', bay: o.w / 2, floor: 2.58, bars: [0, 1] });
    }
  }
  quad(k, f, from, f.L, y, TOP, 0, BRICK);
  const cuts = cols.filter(o => o.t !== 'win' && o.t !== 'door').map(o => [o.c - o.w / 2, o.c + o.w / 2, o]);
  for (let i = 0; i <= N; i++) {
    let s = 0;
    const gaps = cuts.filter(([, , o]) => o.t === 'slot' || (i < N && (o.on.includes(i) || o.on.includes(i - 1))));
    if (F(i) - .3 < y) continue;
    for (const [p, q] of [...gaps, [f.L, f.L]]) {
      if (p - s > .05) k.lod ? quad(k, f, s, p, F(i) - .28, F(i) - .02, .025, BAND) : slab(k, f, s, p, 0, .035, F(i) - .28, F(i) - .02, BAND, { ...brick, bottom: true });
      s = q;
    }
  }
  const tops = cuts.filter(([, , o]) => o.t === 'slot' || o.t === 'bal');
  let s = -.02;
  if (!k.lod) for (const [p, q] of [...tops, [f.L + .02]]) { slab(k, f, s, p, -.02, .06, TOP - .22, TOP, COPE, { bottom: true }); s = q; }
}
function parapet(k, ring, deck, top, t, colour) {
  const r = tidy(world(ring)), q = inset(r, t), P = (p, y) => [p[0], y, p[1]];
  k.cap(q, deck, colour, SURF.MEMBRANE);
  r.forEach((p, i) => {
    const j = (i + 1) % r.length, n = [p[1] - r[j][1], 0, r[j][0] - p[0]];
    k.poly([P(q[i], deck), P(q[j], deck), P(q[j], top), P(q[i], top)], DEEP, SURF.BRICK, n.map(v => -v));
    k.poly([P(p, top), P(r[j], top), P(q[j], top), P(q[i], top)], COPE, 0, [0, 1, 0]);
  });
}
function walls(k, ring, y0, y1, skip = -1) {
  ring.forEach((p, i) => {
    if (i === skip) return;
    const f = side(p, ring[(i + 1) % ring.length]);
    quad(k, f, 0, f.L, y0, y1, 0, BRICK);
    if (k.lod < 2) for (let y = y1 - 1.7; y > y0 + .4; y -= STEP) quad(k, f, 0, f.L, y, y + .26, .025, BAND);
  });
}
function crown(k) {
  const far = k.lod > 1, HOUSE = [[-2, -2.1], [4.5, -2.1], [4.6, -7.4], [6, -8.8], [4.6, -10.2], [4.6, -10.9], [-2, -10.9]];
  walls(k, HOUSE, DECK, PENT, 3);
  const f = side([6, -8.8], [4.6, -10.2]);
  strip(k, f, .16, f.L - .16, -.06, -1, 19);
  for (const s of [0, f.L - .16]) slab(k, f, s, s + .16, -.1, .03, 0, PENT, BRICK, brick);
  quad(k, f, 0, f.L, 0, 1.2, 0, BRICK); quad(k, f, 0, f.L, F(19), PENT, 0, BRICK);
  parapet(k, HOUSE, PENT - .5, PENT, .3, MEMB);
  const RAISE = [[-2.2, -10.9], [4.6, -10.9], [4.6, -17.1], [-2.2, -17.1]];
  walls(k, RAISE, TOP, 54.4); parapet(k, RAISE, 53.9, 54.4, .3, MEMB);
  if (far) return;
  const rib = side([4.6, -10.9], [4.6, -17.1]);
  k.wall(rib.at(.5, .03), rib.at(5.7, .03), 50.9, 52.2, { ...PANES, bay: 1.3, floor: 1.3, bars: [0, 0] });
  slab(k, rib, .4, 5.8, 0, .08, 50.78, 50.92, FRAME); slab(k, rib, .4, 5.8, 0, .08, 52.18, 52.32, FRAME);
  for (const v of [-15.4, -12.4]) { G.box(k, -1.2, 3.5, v - .75, v + .75, 53.9, 54.75, '#8e9496'); for (let i = 0; i < 4; i++) k.poly([[0, -.58], [1, -.58], [1, .58], [0, .58]].map(([s, t]) => G.P(-1.05 + (s * .98 + i) * 1.12, v + t, 54.79)), '#a9c4c4', 0, [0, 1, 0]); }
  for (const [u0, u1, v0, v1] of [[-8.6, -5.6, -9.4, -6.3], [.2, 4, 13.6, 17]]) {
    G.box(k, u0, u1, v0, v1, DECK, 54.7, BRICK, brick); G.box(k, u0 - .1, u1 + .1, v0 - .1, v1 + .1, 54.7, 54.86, COPE, { bottom: true });
    const d = side([u0, v1], [u1, v1]); k.lod || slab(k, d, 1, 1.95, 0, .06, DECK + .1, DECK + 2.15, '#7b7f80');
  }
  const caps = [[8.3, 16.3], [9.3, 16.6], [2.6, 10.6], [5.3, 7.7], [6.1, 7.2], [3.4, 5.6], [8.2, 4.6], [6.2, 3.2], [7.1, 2.8], [2.2, 3.1], [9.7, -5.4], [10.7, -5.7], [-10.6, -6.1], [-11.4, -13]];
  for (const [u, v] of caps) { const p = G.at(u, v); k.cyl(...p, .22, .22, DECK, DECK + .5, '#b7babb', { seg: 8 }); k.dome(...p, .42, DECK + .5, .34, '#dfe1e0', { seg: 8, rings: 3 }); }
  G.box(k, -11.8, -10.6, -5.2, -4, DECK, DECK + .95, '#c4c7c6'); G.box(k, 6.4, 8, -7.4, -6.4, DECK, DECK + 1.1, '#c4c7c6');
  const y = PENT + .02;
  for (let i = 0; i < 12 && !k.lod; i++) { const u = 1.2, v = -9.9 + i * .62; beam(k, G.P(u - .35, v, y - .3), G.P(u + .35, v, y - .3), .07, '#d9dbda'); }
  for (const s of [-.35, .35]) beam(k, G.P(1.2 + s, -10.1, y - .3), G.P(1.2 + s, -2.9, y - .3), .07, '#d9dbda');
  for (const [u, v, h] of [[-1.5, -2.7, 2.6], [4, -2.6, 2.2], [4.1, -10.3, 3], [-1.5, -10.4, 2.2], [5.2, -8.8, 2.4]]) { const p = G.at(u, v); k.cyl(...p, .05, .04, PENT - .5, PENT + h, '#c9cccb', { seg: 5 }); G.box(k, u - .13, u + .13, v - .09, v + .09, PENT + h * .35, PENT + h * .9, '#e3e5e4'); }
  G.box(k, 2.2, 3.6, -9.2, -7.8, PENT - .5, PENT + .5, '#cfd2d1');
}
function porch(k) {
  const lod = k.lod;
  const front = side([4.2, -14.2], [-13.6, -14.2]), back = side([-13.6, -4.6], [-1.2, -4.6]);
  k.wall(front.at(0), front.at(front.L), 0, 3.7, { ...PANES, glass: '#3c484a', wall: '#2b2827', bay: 1.5, floor: 3.7, win: [.92, .86], bars: [0, 2] });
  k.wall(back.at(0), back.at(back.L), 0, 3.7, { wall: DEEP, finish: SURF.BRICK, glass: '#3c484a', bay: 3, floor: 3.7, win: [.5, .4], bars: [1, 0] });
  k.cap(world([[4.6, -17.1], [-14.1, -17.1], [-14.1, -14.2], [4.6, -14.2]]), 3.7, '#a9a69c', SURF.CONCRETE, true);
  k.cap(world([[-14.1, -4.6], [-1.2, -4.6], [-1.2, -2.3], [-14.1, -2.3]]), 3.7, '#a9a69c', SURF.CONCRETE, true);
  for (const [a, b] of [[[4.6, -14.2], [4.6, -17.1]], [[-14.1, -17.1], [-14.1, -14.2]], [[-14.1, -4.6], [-14.1, -2.3]]]) { const f = side(b, a); quad(k, f, 0, f.L, 0, 3.7, 0, DEEP); }
  for (const u of [-10, -5.6, -1.2]) { G.box(k, u - .4, u + .4, -17.05, -16.25, 0, 3.7, BRICK, brick); if (u < -2) G.box(k, u - .4, u + .4, -3.15, -2.35, 0, 3.7, BRICK, brick); }
  const Y0 = 3.75, Y1 = 5.25;
  for (const [u0, u1, v0, v1] of [[10.4, 13.3, -19.2, -8.85], [6.2, 10.4, -19.2, -14.8], [6.2, 10.4, -9.8, -8.85], [4.65, 6.2, -19.2, -10.25], [-14.3, 4.65, -19.2, -17.12]]) G.box(k, u0, u1, v0, v1, Y0, Y1, STAIN, cast);
  if (lod > 1) return;
  for (const [u, v] of [[12.5, -18.4], [12.5, -14.2], [8.3, -18.4], [3.4, -18.4], [-3.4, -18.4], [-7.8, -18.4], [-13.5, -18.4]]) { G.box(k, u - .42, u + .42, v - .42, v + .42, 0, Y0, BRICK, brick); if (!lod) G.box(k, u - .5, u + .5, v - .5, v + .5, 0, .2, '#8f8b82', { finish: SURF.CONCRETE }); }
  G.box(k, 4.7, 13, -19, -9, 0, .08, '#aaa59a', { finish: SURF.CONCRETE });
  if (lod) return;
  for (const [a, b] of [[[13.3, -8.85], [13.3, -19.2]], [[13.3, -19.2], [-14.3, -19.2]]]) { const f = side(a, b); slab(k, f, -.03, f.L + .03, 0, .05, Y1 - .12, Y1 + .03, '#8c897e', { bottom: true }); slab(k, f, 0, f.L, 0, .02, Y0, Y0 + .1, '#8c897e', { bottom: true }); }
  const w = side([4.6, -10.2], [4.6, -17.1]), at = w.at(4.6, .06);
  k.sign(at[0], 2.25, at[1], 3.6, .9, w.n, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#17120f'; c.font = `700 ${H * .36}px Arial, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('80 WEST DEDHAM', W * .02, H * .27, W * .96); c.fillText('TORRE UNIDAD', W * .02, H * .74, W * .82); }, { glow: 0 });
  slab(k, w, 2.4, 6.6, 0, .75, 0, .5, '#9c988e', cast);
  G.box(k, 10.2, 10.8, -16.3, -15.7, 0, 1, '#3b5a86');
  for (const [u, v] of [[8.3, -17], [5.5, -12.6], [11.8, -11.4]]) G.box(k, u - .2, u + .2, v - .2, v + .2, Y0 - .16, Y0 - .01, '#2c2b2a', { bottom: true });
}
function rail(k, a, b, h = 1) {
  const f = side(a, b), n = Math.max(1, Math.round(f.L / .2));
  for (const y of [.12, h - .1]) beam(k, xyz(f, 0, 0, y), xyz(f, f.L, 0, y), .045, FRAME);
  for (let i = 0; i <= n; i++) { const s = f.L * i / n; beam(k, xyz(f, s, 0, 0), xyz(f, s, 0, h), i % 10 ? .025 : .07, FRAME); }
}
function build(k) {
  const dice = rng(18);
  if (k.lod > 1) {
    const spec = { wall: '#4d2d33', finish: SURF.BRICK, glass: GLASS, bay: 4.2, floor: STEP, win: [.42, .5], recess: .3, bars: [1, 0] };
    const plainAt = new Set([3, 5, 7, 8, 9]);
    RING.forEach((p, i) => { const q = RING[(i + 1) % RING.length], f = side(p, q), y = i === 10 || i === 12 ? 3.7 : 0; if (i !== 8) k.wall(f.at(0), f.at(f.L), y, TOP, plainAt.has(i) || f.L < 2 ? { ...spec, blank: true } : spec, 0, i + 1); });
    k.cap(world(RING), DECK + .5, MEMB);
  } else {
    for (const q of FACES) face(k, q, dice);
    parapet(k, RING, DECK, TOP, .32, MEMB);
  }
  crown(k); porch(k);
  G.box(k, -11.5, -2.1, 8.6, 12.6, 0, 3.6, BRICK, brick);
  if (k.lod > 1) return;
  G.box(k, -11.65, -2.1, 8.45, 12.75, 3.6, 3.85, '#c9c7bf', { bottom: true });
  if (k.lod) return;
  const shed = side([-11.5, 12.6], [-2.1, 12.6]);
  for (const s of [2, 5.6]) { slab(k, shed, s, s + 2.3, 0, .06, .05, 2.5, '#6e7274', { finish: SURF.IRON }); }
  G.box(k, 12.75, 14.5, -8.2, 18.7, 0, .16, '#7c4a38', { finish: SURF.GRAVEL });
  rail(k, [14.5, 18.7], [14.5, -8.2]); rail(k, [12.75, 18.7], [14.5, 18.7]); rail(k, [14.5, -8.2], [12.75, -8.2]);
  for (let i = 0; i < 17; i++) { const r = .32 + dice() * .3, u = 13.35 + dice() * .55, v = -7.4 + i * 1.57; k.dome(...G.at(u, v), r, .12, r * 1.5, dice() < .3 ? '#5d7a42' : '#49683a', { seg: 8, rings: 3, finish: SURF.GRASS }); }
}
const OUT = world([[-2.3, 19.3], [13.3, 19.3], [13.3, -19.2], [-14.3, -19.2], [-14.3, -2.2], [-2.3, -2.2], [-2.3, 8.4], [-11.7, 8.4], [-11.7, 12.8], [-2.3, 12.8]]);
function after(world, streets, to) {
  const o = to(...G.at(0, 0)), a = to(...G.at(1, 0)), U = [a[0] - o[0], a[1] - o[1]];
  const sweep = () => { for (const items of [streets.trees, streets.lamps]) for (let i = items.length - 1; i >= 0; i--) {
    const t = items[i], x = t.x - o[0], z = t.z - o[1], u = x * U[0] + z * U[1], v = z * U[0] - x * U[1];
    if (u < -15 || u > (items === streets.trees ? 20 : 14.8) || v < -20.2 || v > 19.6 || (u < -3 && v > 13.4)) continue;
    if (t.solid) t.solid.minH = 99;
    items.splice(i, 1);
  } }, { adopt } = streets;
  sweep();
  streets.adopt = mine => { adopt(mine); sweep(); };
}
export const torreUnidad = [{ name: 'Torre Unidad', home: 'southend', wide: true, ghost: true, outline: [OUT], height: 62.8, error: [.12, .7, 3], after, build }];
