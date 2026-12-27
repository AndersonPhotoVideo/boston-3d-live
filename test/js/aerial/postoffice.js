import { SURF, PROFILE, tidy, inset } from './kit.js';

// 260 Franklin Street (Financial District, 1990s office tower). This footprint was first drawn as the McCormack Post Office, which
// stands a block west at 5 Post Office Square (see pos-mccormack.js); the old hero is now the building that is really here.
// BPDA 3D Smart Model: flat roof 95.2 m, mechanical top 100.8 m (the map had 78.2 m). Look from the Commons harbour skylines
// (2017 Boston skyline from Boston Harbor 1, Boston Financial District skyline): dark warm-grey precast with ribbon windows,
// rounded corners and a stepped crown. The stepped crown is read from a small crop, so it is simplified.
const OUT = [[206.6, 309.3], [224.6, 296.5], [227, 295.3], [229.8, 294.8], [234.8, 295.5], [237.3, 296.5], [239.5, 298.1], [242, 301.3], [245.9, 298.7], [266.7, 327.6], [247.2, 340.7], [243.8, 342], [241.2, 342.1], [239.1, 341.7], [236.3, 340.4], [235.1, 339.4]];
const MAST = [236.4, 317.5];
const precast = '#7b746b', pale = '#9b948a', trim = '#a59e93', roofing = '#6f6d69', base = '#5d5953';
// Ribbon windows: dark glass bands between precast spandrels, as on the skyline crops.
const ribbon = (wall = precast, w = .78, h = .52) => ({ wall, finish: SURF.CONCRETE, glass: '#1f2a33', refl: .34, bay: 3.2, floor: 3.9, win: [w, h], recess: .3, bars: [0, 0] });
const flat = { floor: roofing, wall: precast, height: .9, finish: SURF.CONCRETE, coping: trim };

export const postoffice = [{
  name: '260 Franklin Street', home: 'civic', anchor: MAST, height: 100.8, outline: [OUT], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, body = tidy(OUT), s1 = tidy(inset(body, 3.2)), s2 = tidy(inset(body, 7.5)), pent = tidy(inset(body, 15));
    k.prism(body, 0, 7.8, ribbon(base, .62, .62), false);            // lobby storeys: darker, taller bays
    k.prism(body, 7.8, 62, ribbon(), flat);                          // main block
    k.prism(s1, 62, 82, ribbon(pale, .76, .5), flat);                // first setback
    k.prism(s2, 82, 95.2, ribbon(pale, .7, .5), flat);               // top storeys under the flat roof (95.2 m)
    k.prism(pent, 95.2, 100.8, { wall: pale, finish: SURF.CONCRETE, blank: true }, flat);   // mechanical penthouse to 100.8 m
    if (!mid) return;
    for (const [r, y] of [[body, 7.8], [s1, 62], [s2, 82]]) k.sweep(r, y, PROFILE.band, trim, { finish: SURF.CONCRETE });
    // Precast piers on the long faces, where the skyline crops show a stronger vertical grain.
    for (const [r, y0, y1] of [[body, 7.8, 62], [s1, 62, 82]]) for (let i = 0; i < r.length; i++) {
      const p = r[i], q = r[(i + 1) % r.length];
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 14) k.fins(p, q, y0, y1, { every: 6.4, w: .5, out: .3, colour: pale, finish: SURF.CONCRETE, ends: false });
    }
  },
}];
