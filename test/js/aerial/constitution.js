import { beam } from './kit.js';

// USS Constitution, "Old Ironsides" (launched 1797), afloat at Pier 1 in the Charlestown Navy Yard.
// Sources: Naval History and Heritage Command fact sheet (waterline 175 ft, beam 43.5 ft, draft 22.5 ft aft,
// "main mast 172 ft from the spar deck", 30 long guns on the gun deck); Wikipedia "USS Constitution"
// (207 ft billet head to taffrail, 305 ft overall with the jib-boom; foremast 198 ft, mainmast 220 ft,
// mizzen 172.5 ft). The two disagree on the mainmast: 172 ft above the deck puts its top about 59 m over
// the water, 220 ft about 67 m. Wikipedia's three heights are used, read from the waterline, because
// they give all three masts; the Navy's figure is written here so it can be checked against a photo.
// The hull is the mapped outline in docs/duet/footprints.json: blunt transom to the south-west,
// pointed bow to the east-south-east. Black hull, one white stripe through the gun ports, copper below.
const S = [93.6, 322.2], U = [.841, .541], V = [-.541, .841], ROT = Math.atan2(U[1], U[0]);
const LEN = 64, HALF = 6.63, WATER = -.6, DECK = 5.7, RAIL = 6.6;
const at = (s, t, y) => [S[0] + U[0] * s + V[0] * t, y, S[1] + U[1] * s + V[1] * t];
const flat = (s, t) => [S[0] + U[0] * s + V[0] * t, S[1] + U[1] * s + V[1] * t];
// Half-width along the hull, f = 0 at the transom, 1 at the stem.
const shape = f => f < .25 ? .74 + .26 * Math.sin(f / .25 * Math.PI / 2) : f < .62 ? 1 : Math.max(.02, Math.sqrt(1 - ((f - .62) / .38) ** 2));
const K = 16;
const ring = (s0, s1, w) => {
  const side = Array.from({ length: K }, (_, i) => { const f = i / (K - 1); return [s0 + (s1 - s0) * f, shape(f) * HALF * w]; });
  return [...side.map(([s, t]) => flat(s, t)), ...side.reverse().map(([s, t]) => flat(s, -t))];
};
const halfAt = (s, y) => { const [s0, s1, w] = y < 3 ? [1.5, 61.5, 1] : [1, 62.5, .99]; return shape((s - s0) / (s1 - s0)) * HALF * w; };
// [height above the pavement, first and last metre along the hull, width factor]
const LEVELS = [[-3, 5, 54, .8], [WATER, 3.2, 58, .95], [.4, 2.6, 59.5, .98], [2.6, 1.5, 61.5, 1], [3.8, 1, 62.5, .99], [RAIL, 0, LEN, .93]];
const BANDS = ['#6e4a33', '#7b4f32', '#1c1b1a', '#e6e0cf', '#1f1e1c'];
const black = '#1d1c1b', spar = '#2a2520', deck = '#9b8463';
// Masts: metres from the transom, top above the pavement, scale of tops and yards.
const MASTS = [[48, 60 + WATER, .9], [32, 67 + WATER, 1], [15, 52.6 + WATER, .72]];
const YARDS = [[.37, 29, .42], [.58, 22, .32], [.79, 15, .24], [.92, 10, .18]];

export const constitution = [{
  name: 'USS Constitution', home: 'charlestown', anchor: flat(32, 0), height: 66.5, open: true, error: [.15, .8, 3],
  outline: [[[96.4, 317.8], [92.8, 322.7], [91.7, 326.0], [117.1, 344.2], [130.3, 352.7], [136.3, 355.0], [144.2, 355.6], [147.4, 356.8], [145.4, 354.3], [141.5, 346.7], [136.0, 341.8], [109.2, 324.8]]],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    // Hull: lofted between waterlines, each band its own colour; the stern is the flat transom.
    const levels = mid ? LEVELS : LEVELS.slice(1);
    for (let i = 0; i + 1 < levels.length; i++) {
      const [y0, a0, b0, w0] = levels[i], [y1, a1, b1, w1] = levels[i + 1];
      k.loft(ring(a0, b0, w0), y0, ring(a1, b1, w1), y1, BANDS[i + (mid ? 0 : 1)]);
    }
    const inner = ring(.5, LEN - 1.2, .93 - .3 / HALF), top = ring(0, LEN, .93);
    k.cap(inner, DECK, deck);
    for (let i = 0; i < inner.length; i++) {                      // inside of the bulwarks and the rail cap
      const j = (i + 1) % inner.length, p = inner[i], q = inner[j], m = [(p[0] + q[0]) / 2 - S[0], (p[1] + q[1]) / 2 - S[1]];
      const side = Math.sign(m[0] * V[0] + m[1] * V[1]) || 1;
      k.poly([[p[0], DECK, p[1]], [q[0], DECK, q[1]], [q[0], RAIL, q[1]], [p[0], RAIL, p[1]]], '#d4ccba', 0, [-V[0] * side, 0, -V[1] * side]);
      k.poly([[p[0], RAIL, p[1]], [q[0], RAIL, q[1]], [top[j][0], RAIL, top[j][1]], [top[i][0], RAIL, top[i][1]]], black, 0, [0, 1, 0]);
    }
    if (mid) for (let n = 0; n < 15; n++) for (const sd of [-1, 1]) {   // fifteen gun ports a side in the white stripe
      const s = 11 + n * 2.95, [x, z] = flat(s, sd * (halfAt(s, 3.2) + .03));
      k.box(x, z, .85, .08, 2.85, 3.6, black, { rot: ROT });
    }
    // Bowsprit and jib-boom, rising forward over the stem.
    const tip = at(LEN + 27, 0, 15.5), root = at(LEN - 6, 0, DECK + .5);
    beam(k, root, at(LEN + 12, 0, 11.4), mid ? .75 : 1.1, spar);
    beam(k, at(LEN + 8, 0, 10.4), tip, .36, spar);
    // Masts with their tops, crosstrees and yards.
    for (const [s, h, sc] of MASTS) {
      const [x, z] = flat(s, 0), H = h - DECK, y = f => DECK + H * f;
      if (!mid) { k.cyl(x, z, .5 * sc, .1, DECK, h, spar, { seg: 6 }); for (const [f, L, w] of YARDS.slice(0, 2)) beam(k, at(s, -L * sc / 2, y(f)), at(s, L * sc / 2, y(f)), w * 1.6, spar); continue; }
      k.cyl(x, z, .5 * sc, .44 * sc, DECK, y(.42), spar, { seg: 10 });
      k.cyl(x, z, .33 * sc, .28 * sc, y(.36), y(.68), spar, { seg: 8 });
      k.cyl(x, z, .2 * sc, .09, y(.64), h, spar, { seg: 6 });
      k.box(x, z, 3.6 * sc, 4.8 * sc, y(.4), y(.4) + .3, spar, { rot: ROT });          // the fighting top
      k.box(x, z, 1.6 * sc, 3 * sc, y(.66), y(.66) + .25, spar, { rot: ROT });        // crosstrees
      k.cyl(x, z, .2, .2, h - .3, h, '#c9b27a', { seg: 6 });                         // truck
      for (const [f, L, w] of YARDS) beam(k, at(s, -L * sc / 2, y(f)), at(s, L * sc / 2, y(f)), w * sc + .05, spar);
      if (!near) continue;
      // Shrouds to the channels on each side, and from the top to the crosstrees: rope 6 cm thick.
      for (const sd of [-1, 1]) {
        for (let i = 0; i < 5; i++) { const ss = s - 3.2 + i * 1.1; beam(k, at(ss, sd * (halfAt(ss, 5) + .5), RAIL - .3), at(s - .3 + i * .2, sd * 2.2 * sc, y(.4)), .06, '#2d2a26'); }
        for (let i = 0; i < 3; i++) beam(k, at(s - 1.2 + i * .9, sd * 2.2 * sc, y(.41)), at(s, sd * .7 * sc, y(.66)), .06, '#2d2a26');
        beam(k, at(s - 9, sd * (halfAt(s - 9, 5) + .4), RAIL - .3), at(s, sd * .3, y(.9)), .06, '#2d2a26');   // backstay
      }
    }
    // Stays forward between the masts and to the bowsprit; spanker boom and gaff on the mizzen.
    const [fs, fh] = MASTS[0], [ms, mh] = MASTS[1], [zs, zh] = MASTS[2], yy = (h, f) => DECK + (h - DECK) * f;
    if (mid) {
      beam(k, at(zs, 0, yy(zh, .3)), at(zs - 13, 0, yy(zh, .3) + 5), .2, spar);
      beam(k, at(zs, 0, DECK + 2.3), at(-5, 0, DECK + 2.8), .26, spar);
    }
    if (!near) return;
    for (const [a, b] of [[at(fs, 0, yy(fh, .4)), at(LEN + 3, 0, 8.5)], [at(fs, 0, yy(fh, .66)), at(LEN + 18, 0, 12.6)], [at(fs, 0, yy(fh, .95)), tip],
      [at(ms, 0, yy(mh, .4)), at(fs + 1, 0, DECK + 1)], [at(ms, 0, yy(mh, .66)), at(fs, 0, yy(fh, .42))], [at(ms, 0, yy(mh, .95)), at(fs, 0, yy(fh, .68))],
      [at(zs, 0, yy(zh, .4)), at(ms - .6, 0, DECK + 2)], [at(zs, 0, yy(zh, .66)), at(ms, 0, yy(mh, .42))]]) beam(k, a, b, .06, '#2d2a26');
    // Stern: a row of lit windows across the transom, and the carved name board.
    for (let i = -2; i <= 2; i++) { const [x, z] = flat(.42, i * 1.45); k.box(x, z, .1, .9, 4.4, 5.3, '#d9cfa9', { rot: ROT }); }
    { const [x, z] = flat(.62, 0); k.box(x, z, .08, 6.4, 3.85, 4.2, '#c9a85c', { rot: ROT, metal: true }); }
  },
}];
