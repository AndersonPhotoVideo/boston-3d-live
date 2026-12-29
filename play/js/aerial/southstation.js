import { tidy, inside, SURF } from './kit.js';
import { headhouse } from './south-station-front.js';
import { tower } from './south-station-tower.js';

// The platform yard behind it, cut off where the bus terminal deck begins (about z -195).
const YARD = [[231.5, -195], [234.5, -203.6], [239.6, -202.1], [250.6, -231.6], [245.3, -233.7], [252.6, -253.7], [250.9, -254.3], [264.0, -289.2], [264.8, -288.9], [268.2, -286.6], [287.5, -278.9], [307.4, -328.2], [331.5, -335.9], [372.6, -305.5], [352.7, -299.4], [351.6, -300.9], [337.3, -311.4], [331.3, -312.6], [324.5, -312.1], [318.2, -309.1], [313.3, -305.3], [307.3, -288.7], [315.2, -263.6], [335.4, -249.4], [341.5, -246.6], [343.5, -246.4], [345.5, -247.2], [347.4, -248.4], [348.7, -249.7], [353.9, -262.1], [366.2, -257.7], [358.3, -237.7], [365.4, -235.3], [354.8, -207.1], [350.5, -195]];
// The concourse: glass-roofed hall between the headhouse, the new tower and the platform ends.
const HALL = [[258.7, -275], [264.0, -289.2], [264.8, -288.9], [268.2, -286.6], [287.5, -278.9], [307.4, -328.2], [331.5, -335.9], [372.6, -305.5], [352.7, -299.4], [351.6, -300.9], [337.3, -311.4], [331.3, -312.6], [324.5, -312.1], [318.2, -309.1], [313.3, -305.3], [307.3, -288.7], [303.0, -275]];
const U = [-.287, .958], V = [.958, .287];                 // along the tracks (south-south-west) and across them
const O = [264.0, -289.2];                                   // west corner of the yard
const yard = tidy(YARD), hall = tidy(HALL), lid = hall.map(p => [p[0] + (300 - p[0]) * .08, p[1] + (-300 - p[1]) * .08]);

export const southstation = [headhouse, tower, {
  // Takes away only the map's one big 21 m block over the tracks (its middle is at 292.7, -263.8);
  // the bus terminal deck and the new tower stay as mapped.
  name: 'South Station platforms', home: 'chinatown', height: 12.4, outline: [[[286, -270], [300, -270], [300, -257], [286, -257]]], open: true, error: [.2, 1, 3.5],
  build(k) {
    k.cap(yard, .04, '#4a4640', SURF.GRAVEL);
    // Concourse: glass walls under a flat, lightly raised glass roof.
    k.prism(hall, 0, 11, { wall: '#9ea4a6', glass: '#55646c', refl: .5, bay: 3, floor: 5.5, win: [.85, .85], recess: .1, bars: [2, 1], metal: .6 }, false);
    k.prism(hall, 11, 11.6, '#c9ccc9', false);
    if (k.lod < 2) { k.loft(hall, 11.6, lid, 12.4, '#8fa3a8', 0, true); k.cap(lid, 12.4, '#7f9298'); } else k.cap(hall, 11.6, '#7f9298');
    // Seven platforms with their canopies, two tracks between each pair, laid out from the west corner.
    const line = t => {                                        // longest stretch of a line inside the yard and clear of the hall
      let best = null, run = null;
      for (let s = -20; s <= 130; s += 1) {
        const p = [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
        if (inside(p, yard) && !inside(p, hall)) { run ??= [s, s]; run[1] = s; if (!best || run[1] - run[0] > best[1] - best[0]) best = [...run]; } else run = null;
      }
      return best && best[1] - best[0] > 12 ? best : null;
    };
    const strip = (t, w, [s0, s1]) => [[s0, t - w / 2], [s1, t - w / 2], [s1, t + w / 2], [s0, t + w / 2]].map(([s, v]) => [O[0] + U[0] * s + V[0] * v, O[1] + U[1] * s + V[1] * v]);
    let t = 3;
    for (let i = 0; i < 7; i++) {
      const w = i ? 9 : 6, s = line(t + w / 2);
      if (s) {
        const top = i ? 1.1 : .9;
        k.prism(strip(t + w / 2, w, s), 0, top, '#8c877e', '#a7a297');
        k.prism(strip(t + w / 2, w - 2, [s[0] + 2, s[1] - 2]), 4.6, 5.1, '#5c6266', '#d2d4d0');
        if (k.lod < 2) for (let q = s[0] + 4; q < s[1] - 2; q += 9) k.cyl(O[0] + U[0] * q + V[0] * (t + w / 2), O[1] + U[1] * q + V[1] * (t + w / 2), .14, .14, top, 4.6, '#4f5659', { seg: 6, metal: true });
      }
      t += w;
      if (i < 6) for (const tr of [0, 1]) {                    // two tracks after each island platform
        const c = t + 2.25 + tr * 4.5, r = line(c);
        if (r && k.lod < 2) k.prism(strip(c, 2.6, r), .04, .16, '#5a5249', false);
        if (r && k.lod === 0) for (const e of [-.72, .72]) k.prism(strip(c + e, .08, r), .16, .3, '#6d6a66', '#8e8b86');
      }
      if (i < 6) t += 9;
    }
  },
}];
