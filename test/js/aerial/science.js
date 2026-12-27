import { SURF, PROFILE, tidy, inside, circle, rect } from './kit.js';

// Museum of Science on the Charles River Dam, and its garage.
// Sources: SAH Archipedia "Museum of Science, Hayden Planetarium, and Mugar Omni Theater" (east wing 1951,
// Hayden Planetarium 1958, central wing with a tower carrying an aluminium steeple and weathervane 1961,
// garage 1968, west wing 1972, Omni Theater addition 1987; red brick modernist additions); Wikipedia
// "Museum of Science (Boston)" (glass Public Science Common replacing a blank wall on the river side).
// Footprints: docs/duet/footprints.json. No published heights were found: the map's 10 m everywhere is a
// guess, so storeys are estimated from photos (exhibit halls about 4.5 m a floor): east and west wings
// 15-18 m, the 1987 Omni block 19 m, the tower 30 m with its steeple to 42 m. Garage 14.6 m is mapped.
const MAIN = [[411.6, 150.9], [463.2, 186.5], [467.1, 180.7], [479.6, 189.2], [477.9, 191.9], [480.1, 193.4], [475.8, 199.7], [496.4, 213.5], [504.2, 202.1], [546.7, 230.6], [546.0, 231.6], [552.7, 236.1], [561.8, 234.5], [568.7, 239.1], [569.9, 247.1], [576.4, 251.6], [579.6, 247.0], [578.0, 245.9], [584.1, 237.0], [585.8, 238.1], [600.5, 216.6], [597.3, 214.5], [596.0, 218.1], [586.9, 231.4], [562.6, 214.9], [571.6, 201.8], [574.5, 199.2], [578.0, 197.5], [581.8, 196.7], [585.7, 197.0], [589.4, 198.2], [495.1, 134.1], [485.6, 147.8], [436.6, 114.5], [422.0, 135.7], [401.5, 121.7], [415.8, 100.9], [410.4, 97.2], [411.9, 95.0], [410.1, 93.8], [390.4, 122.4], [393.2, 124.3], [389.8, 129.2], [414.9, 146.1]];
const HALL = [[416.7, 154.2], [405.4, 170.7], [447.8, 199.4], [458.8, 183.4]];
const GARAGE = [[424.4, 71.9], [413.4, 87.9], [410.1, 93.8], [383.9, 132.2], [310.1, 81.9], [350.9, 22.2]];
const OMNI = [559.4, 244.9], PLAN = [414.4, 117.9];
const OMNI_RING = circle(...OMNI, 8.5, 19), PLAN_RING = circle(...PLAN, 8.5, 19);
// Cut a ring by a straight line: keep the side where (p - o) . n >= 0.
function clip(ring, o, n) {
  const r = tidy(ring), out = [], side = p => (p[0] - o[0]) * n[0] + (p[1] - o[1]) * n[1];
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length], a = side(p), b = side(q);
    if (a >= 0) out.push(p);
    if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
}
// The long axis runs east-south-east; the wings are cut across it.
const AX = [.83, .56], cut = (ring, at, keep) => clip(ring, at, keep > 0 ? AX : [-AX[0], -AX[1]]);
const WEST = cut(cut(MAIN, [470, 160], -1), [400, 0], 1), CENTRE = cut(cut(MAIN, [470, 160], 1), [530, 200], -1), EAST = cut(MAIN, [530, 200], 1);
const TOWER = [503, 172], T_ROT = Math.atan2(AX[1], AX[0]);
const brick = '#9a5947', concrete = '#c9c4b8', pale = '#d9d6cd', glassy = '#3d5361', roofing = '#86827b';
const ribbon = (wall, finish, floor = 4.6) => ({ wall, finish, glass: glassy, refl: .4, bay: 3.2, floor, win: [.78, .42], recess: .3, bars: [2, 0] });
const flat = wall => ({ floor: roofing, wall, height: .9, finish: SURF.CONCRETE, coping: concrete });

export const science = [{
  name: 'Museum of Science', home: 'eastcambridge', anchor: TOWER, height: 42, outline: [MAIN, HALL, OMNI_RING, PLAN_RING], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    // West wing (1972) and the exhibit hall: brick with a concrete band; centre (1961) and east (1951) wings.
    k.prism(WEST, 0, 16, ribbon(brick, SURF.BRICK), flat(brick));
    k.prism(HALL, 0, 19.5, { ...ribbon(brick, SURF.BRICK, 4.9), win: [.3, .5] }, flat(brick));
    k.prism(CENTRE, 0, 15, ribbon(concrete, SURF.CONCRETE, 5), flat(concrete));
    k.prism(EAST, 0, 18.5, { ...ribbon(pale, SURF.CONCRETE, 4.6), win: [.86, .7], glass: '#4b6472' }, flat(pale));
    if (mid) {
      for (const [r, y, c] of [[WEST, 16, concrete], [HALL, 19.5, concrete], [CENTRE, 15, pale], [EAST, 18.5, concrete]]) k.sweep(r, y, PROFILE.band, c, { finish: SURF.CONCRETE });
      k.sweep(tidy(WEST), 4.8, PROFILE.band, concrete, { finish: SURF.CONCRETE });
    }
    // Central tower with the aluminium steeple and weathervane.
    const tw = rect(...TOWER, 8, 8, T_ROT);
    k.prism(tw, 0, 30, { wall: concrete, finish: SURF.CONCRETE, glass: glassy, bay: 2.6, floor: 5, win: [.25, .7], recess: .4 }, false);
    k.cap(tw, 30, roofing);
    if (mid) k.sweep(tidy(tw), 30, PROFILE.cornice, pale, { finish: SURF.CONCRETE });
    k.cyl(...TOWER, 2.4, .25, 30, 40.6, '#bfc4c6', { seg: 8, metal: true });
    k.cyl(...TOWER, .06, .06, 40.5, 41.85, '#9a9c9a', { seg: 5, metal: true });
    if (mid) k.box(...TOWER, 1.6, .12, 41.2, 41.7, '#9a9c9a', { rot: T_ROT, metal: true });
    // The two domes: the Omni Theater over the east corner and the Hayden Planetarium by the garage.
    k.cyl(...OMNI, 8.5, 8.5, 0, 19.5, pale, { seg: 32, finish: SURF.CONCRETE });
    k.dome(...OMNI, 8.7, 19.5, 6.2, '#e4e5e2', { seg: 32, rings: 8 });
    k.cyl(...PLAN, 8.5, 8.5, 0, 12.5, concrete, { seg: 32, finish: SURF.CONCRETE });
    k.dome(...PLAN, 8.8, 12.5, 7, '#b9bfc1', { seg: 32, rings: 8, metal: true });
    if (mid) { k.cyl(...OMNI, 8.9, 8.9, 18.9, 19.5, concrete, { seg: 32 }); k.cyl(...PLAN, 9, 9, 11.9, 12.5, pale, { seg: 32 }); }
    if (!near) return;
    // The glass Public Science Common along the river side of the centre wing, and roof plant.
    const c = tidy(CENTRE);
    for (let i = 0; i < c.length; i++) {
      const p = c[i], q = c[(i + 1) % c.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (L > 12 && m[1] < 175 && !inside([m[0] + (q[1] - p[1]) / L * 2, m[1] - (q[0] - p[0]) / L * 2], c)) k.wall([p[0] + (q[1] - p[1]) / L * .2, p[1] - (q[0] - p[0]) / L * .2], [q[0] + (q[1] - p[1]) / L * .2, q[1] - (q[0] - p[0]) / L * .2], .3, 11, { wall: '#8b9599', glass: '#5d7987', refl: .6, bay: 2, floor: 3.6, win: [.92, .9], recess: .05, bars: [1, 1], metal: .7 });
    }
    for (const [x, z, w, d] of [[440, 140, 9, 6], [560, 222, 11, 7], [520, 206, 7, 5]]) k.box(x, z, w, d, 16, 18.4, '#8d8f8c', { rot: T_ROT, metal: true });
  },
}, {
  name: 'Museum of Science garage', home: 'eastcambridge', height: 15.6, outline: [GARAGE], error: [.2, 1, 3.5],
  build(k) {
    // Open decks: dark slots between concrete spandrels, a parapet, stair towers at the corners.
    k.prism(GARAGE, 0, 14.6, { wall: concrete, finish: SURF.CONCRETE, glass: '#1f2326', refl: 0, bay: 8.5, floor: 2.9, win: [.92, .46], recess: 1.2, bars: [0, 0] }, flat(concrete));
    if (k.lod < 2) for (const [x, z] of [GARAGE[1], GARAGE[3], GARAGE[5]]) k.box(...[x + (390 - x) * .06, z + (80 - z) * .06], 5, 5, 0, 15.6, '#b7b2a6', { rot: T_ROT, finish: SURF.CONCRETE });
  },
}];
