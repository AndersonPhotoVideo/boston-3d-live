import { SURF, beam, rng } from './kit.js';

// The broad granite stairs on the south side of City Hall, climbing from Congress Street, opposite Faneuil Hall, to the plaza
// (Kallmann McKinnell & Knowles, 1968), with the brick terrace in front of 28 State Street that holds their south side.
// Evidence that they stand today: Commons photographs "Boston City Hall Mar 2025 40" and "45" (flights, brick landings, walls, rails), the
// 2025 MassGIS overhead photo, and the four runs marked as steps in OpenStreetMap. They are not the old steps on the north side: the
// plaza works finished in 2022 turned those into the sloped Hanover Walk.
// Measured: four flights of about 5 m, 9.3 m wide. Counted on the photographs: 13 risers of 15 cm each, 7.9 m in all.
// The map is flat, while the real plaza stays at the height of the top step. So past the top landing a brick slope leads down to it.
const C = .9926, S = .1217;                                           // u runs east along City Hall's south wall, v runs south
const P = (u, v) => [u * C + v * S, v * C - u * S];
const N = -17.2, M = -6.8, TOP = 7.9, FOOT = -118, HEAD = -87;
const FLIGHTS = [[-47.7, -52.8], [-54.7, -59.7], [-61.6, -66.8], [-74.8, -79.5]], RISERS = 13, RISE = TOP / 4;
const LINE = [...FLIGHTS.flatMap(([a, b], i) => [[a, i * RISE], [b, (i + 1) * RISE]]), [HEAD, TOP], [FOOT, 0]];        // [u, height] along the way up and over
const high = u => { for (let i = 0; i < LINE.length - 1; i++) { const [a, p] = LINE[i], [b, q] = LINE[i + 1]; if (u <= a && u >= b) return p + (q - p) * (u - a) / (b - a); } return 0; };
// The real terrace reaches a little further west; its corner steps back here to leave the Bill Russell statue its place.
const TERRACE = [[-67.6, 1.35], [-40.6, -1.97], [-37.5, 24.3], [-50.2, 26.2], [-62.3, 27.4], [-62.3, 15.6], [-66.3, 15.2]], DECK = 8;

const granite = '#b3a48f', nose = '#c6b8a3', brick = '#8e4f3f', floor = '#93594a', cope = '#96807a';
const thin = (v, w) => [P(LINE[0][0], v - w), P(-117, v - w), P(-117, v + w), P(LINE[0][0], v + w), P(LINE[0][0], v - w)];

export const cityhallSteps = [{
  name: 'City Hall stairs, Congress Street', home: 'civic', wide: true, ghost: true, open: true, height: 9, outline: [TERRACE], error: [.1, .7, 3],
  walls: [thin(N + .2, .2), thin(M - .2, .2), [...TERRACE, TERRACE[0]]],
  build(k) {
    const near = k.lod === 0 && !k.mobile, mid = k.lod < 2, at = (u, v, y) => { const p = P(u, v); return [p[0], y, p[1]]; }, up = [0, 1, 0], east = [C, 0, -S];
    const a = N + .4, b = M - .4;
    FLIGHTS.forEach(([lo, hi], f) => {
      const y0 = f * RISE, run = (lo - hi) / RISERS, h = RISE / RISERS;
      if (!mid) { k.poly([at(hi, a, y0 + RISE), at(hi, b, y0 + RISE), at(lo, b, y0), at(lo, a, y0)], granite, SURF.GRANITE); return; }
      for (let i = 0; i < RISERS; i++) {
        const u = lo - run * i, y = y0 + h * i;
        k.poly([at(u, b, y), at(u, a, y), at(u, a, y + h), at(u, b, y + h)], granite, SURF.GRANITE, east);
        k.poly([at(u - run, a, y + h), at(u - run, b, y + h), at(u, b, y + h), at(u, a, y + h)], granite, SURF.GRANITE, up);
        if (near) k.poly([at(u - .06, a, y + h + .004), at(u - .06, b, y + h + .004), at(u + .012, b, y + h + .004), at(u + .012, a, y + h + .004)], nose, SURF.GRANITE, up);
      }
    });
    // brick landings, each with a granite edge, then the slope down to the flat plaza
    for (let i = 1; i < LINE.length - 1; i += 2) {
      const [hi, y] = LINE[i], lo = LINE[i + 1][0];
      k.poly([at(lo, a, y), at(lo, b, y), at(hi, b, y), at(hi, a, y)], floor, SURF.PAVING, up);
      if (mid) k.poly([at(hi - .45, a, y + .006), at(hi - .45, b, y + .006), at(hi, b, y + .006), at(hi, a, y + .006)], nose, SURF.GRANITE, up);
    }
    const s = TOP / (HEAD - FOOT), l = Math.hypot(1, s);
    k.poly([at(FOOT, a, 0), at(FOOT, b, 0), at(HEAD, b, TOP), at(HEAD, a, TOP)], floor, SURF.PAVING, [-C * s / l, 1 / l, S * s / l]);
    if (mid) for (let u = HEAD; u > FOOT + 1; u -= 6.2) k.poly([at(u - .5, a, high(u - .5) + .008), at(u - .5, b, high(u - .5) + .008), at(u, b, high(u) + .008), at(u, a, high(u) + .008)], granite, SURF.GRANITE, [-C * s / l, 1 / l, S * s / l]);

    // ----- brick side walls that step up with the flights, under a rounded stone coping -----
    for (const [v, out] of [[N, -1], [M, 1]]) {
      const inner = v - out * .4, n = [S * out, 0, C * out], back = n.map(q => -q);
      for (let i = 0; i < LINE.length - 1; i++) {
        const [u0, y0] = LINE[i], [u1, y1] = LINE[i + 1], t0 = y0 + Math.min(1, .6 + y0), t1 = y1 + Math.min(1, .6 + y1);
        const face = (w, nn, from0, from1) => k.poly(out * (w === v ? 1 : -1) > 0 ? [at(u1, w, from1), at(u0, w, from0), at(u0, w, t0), at(u1, w, t1)] : [at(u0, w, from0), at(u1, w, from1), at(u1, w, t1), at(u0, w, t0)], brick, SURF.BRICK, nn);
        face(v, n, 0, 0); face(inner, back, y0, y1);
        const c = v - out * .2, g = (w, h) => [at(u0, w, t0 + h), at(u1, w, t1 + h)], [p0, p1] = g(c - .28, .16), [q0, q1] = g(c + .28, .16), [r0, r1] = g(c - .28, 0), [m0, m1] = g(c + .28, 0);
        k.poly([p0, q0, q1, p1], cope, SURF.GRANITE, up); k.poly([r0, r1, p1, p0], cope, SURF.GRANITE, [-S, 0, -C]); k.poly([m1, m0, q0, q1], cope, SURF.GRANITE, [S, 0, C]);
        if (near && i < LINE.length - 2 && i % 2 === 0) for (const t of [.25, .75]) { const u = u0 + (u1 - u0) * t, y = y0 + (y1 - y0) * t + .5, w = inner - out * .02; k.poly([at(u - .22, w, y - .1), at(u + .22, w, y - .1), at(u + .22, w, y + .1), at(u - .22, w, y + .1)], '#4b4a44', 0, back, true); }   // step lights
      }
      for (const [e, nn] of [[LINE[0][0], 1], [FOOT, -1]]) {                                                                   // the two wall ends
        const lo = Math.min(v, inner), hi = Math.max(v, inner), end = (a, b, y0, y1, colour, finish) => k.poly(nn > 0 ? [at(e, b, y0), at(e, a, y0), at(e, a, y1), at(e, b, y1)] : [at(e, a, y0), at(e, b, y0), at(e, b, y1), at(e, a, y1)], colour, finish, east.map(q => q * nn));
        end(lo, hi, 0, .6, brick, SURF.BRICK); end(lo - .08, hi + .08, .6, .76, cope, SURF.GRANITE);
      }
      if (mid) for (const [lo, hi] of FLIGHTS) {                                                                              // rails on the walls
        const w = inner - out * .12, y0 = high(lo) + .9, y1 = high(hi) + .9; beam(k, at(lo + .3, w, y0), at(hi - .3, w, y1), .055, '#2c2e2d', { metal: true, ends: true });
      }
    }
    // two free-standing rails down the middle: black posts, bronze handrail
    if (mid) for (const v of [-13.7, -10.3]) for (const [lo, hi] of FLIGHTS) {
      const y0 = high(lo), y1 = high(hi), n = 3, top = t => at(lo + (hi - lo) * t, v, y0 + (y1 - y0) * t + .95);
      beam(k, top(-.06), top(1.06), .06, '#a08a5a', { metal: true, ends: true });
      if (near) beam(k, at(lo, v, y0 + .5), at(hi, v, y1 + .5), .035, '#2c2e2d', { metal: true });
      for (let i = 0; i <= n; i++) { const t = i / n, p = top(t); beam(k, [p[0], p[1] - .95, p[2]], p, .07, '#2c2e2d', { metal: true }); }
    }

    // ----- the brick terrace that holds the south side: blank walls, wide pale coping, planters and a trellis on top -----
    k.prism(TERRACE, 0, DECK, { wall: brick, finish: SURF.BRICK, blank: true }, false);
    k.roof(TERRACE, DECK, { floor, wall: brick, height: 1, thick: 1.3, finish: SURF.BRICK, coping: '#bdb3a4' });
    // the mapped driveway from Congress Street ends at the east wall: a steel garage door (its look is a guess, its place is not)
    const [ga, gb] = [6.6, 2.4].map(z => [TERRACE[1][0] + (TERRACE[2][0] - TERRACE[1][0]) * (z - TERRACE[1][1]) / (TERRACE[2][1] - TERRACE[1][1]), z]);
    const gl = Math.hypot(gb[0] - ga[0], gb[1] - ga[1]), gn = [-(gb[1] - ga[1]) / gl, (gb[0] - ga[0]) / gl], gp = (t, y, d) => [ga[0] + (gb[0] - ga[0]) * t + gn[0] * d, y, ga[1] + (gb[1] - ga[1]) * t + gn[1] * d];
    k.poly([gp(0, 0, .03), gp(1, 0, .03), gp(1, 3, .03), gp(0, 3, .03)], '#3c4043', 0, [gn[0], 0, gn[1]]);
    if (mid) { for (const t of [0, 1]) beam(k, gp(t, 0, .06), gp(t, 3.1, .06), .22, cope); beam(k, gp(-.03, 3.12, .06), gp(1.03, 3.12, .06), .26, cope); if (near) for (let y = .3; y < 3; y += .3) beam(k, gp(0, y, .035), gp(1, y, .035), .025, '#2b2e30'); }
    if (mid) {
      const rand = rng(28), turn = -.122;
      for (const [x, z] of [[-58.4, 6.6], [-47.4, 5.2]]) { k.box(x, z, 5, 4.6, DECK, DECK + .7, brick, { rot: turn, finish: SURF.BRICK }); k.box(x, z, 4.4, 4, DECK + .7, DECK + .85, '#4a5a33', { rot: turn, finish: SURF.SHRUB }); if (near) for (let i = 0; i < 14; i++) { const r = .5 + rand() * .5; k.dome(x + (rand() - .5) * 3.4, z + (rand() - .5) * 3, r, DECK + .7, r * 1.1, ['#4d6636', '#5f7a41', '#3f5530'][i % 3], { seg: 8, rings: 4, finish: SURF.SHRUB }); } }
      for (let i = 0; i < 14; i++) { const t = i / 13, p = [-58.2 + 12.6 * t, 12.6 - 1.55 * t]; k.box(p[0], p[1], .14, 2, DECK + 2.7, DECK + 2.9, '#8f9a94', { rot: turn }); if (i % 4 === 0 || i === 13) for (const d of [-.85, .85]) k.cyl(p[0] + S * d, p[1] + C * d, .08, .08, DECK, DECK + 2.7, '#6d7671', { seg: 8, metal: true }); }
    }
  },
  // The steps carry a walker: the height of the stairs stands in for the pavement between the walls.
  after(world, streets, to) {
    const o = to(0, 0); if (o[0] || o[1]) return;
    const base = world.pavementY;
    world.pavementY = (x, z, ref) => {
      const u = x * C - z * S, v = x * S + z * C;
      return u < LINE[0][0] && u > FOOT && v > N && v < M ? .15 + high(u) : base(x, z, ref);
    };
  },
}];
