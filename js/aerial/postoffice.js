import { SURF, PROFILE, tidy, inset } from './kit.js';

// John W. McCormack Post Office and Courthouse, Post Office Square (Cram & Ferguson, 1933): Art Deco,
// pale limestone over a granite base, 22 storeys rising in setbacks, deep vertical piers and a flag mast
// on the crown (Google Earth view Tylers_205553). Heights: the map's 78.2 m roof and 81.6 m crown;
// the setback levels are estimated from that view. The map had it as a plain glass tower.
const OUT = [[206.6, 309.3], [224.6, 296.5], [227, 295.3], [229.8, 294.8], [234.8, 295.5], [237.3, 296.5], [239.5, 298.1], [242, 301.3], [245.9, 298.7], [266.7, 327.6], [247.2, 340.7], [243.8, 342], [241.2, 342.1], [239.1, 341.7], [236.3, 340.4], [235.1, 339.4]];
const CORE = [[242.2, 329.9], [240.1, 330.5], [239.2, 330.4], [238.4, 329.9], [221.2, 311.9], [231.2, 304.6], [232.6, 304.2], [233.9, 304.2], [235.7, 304.8], [250, 324.3]];
const MAST = [236.4, 317.5];
const lime = '#d3ccbc', trim = '#e2dccf', granite = '#8f8a83', roofing = '#86837c';
const deco = (floor, win, wall = lime) => ({ wall, finish: SURF.ASHLAR, glass: '#2b333b', refl: .3, bay: 1.9, floor, win, recess: .55, bars: [0, 1] });
const flat = { floor: roofing, wall: lime, height: 1, finish: SURF.ASHLAR, coping: trim };

export const postoffice = [{
  name: 'McCormack Post Office and Courthouse', home: 'civic', anchor: MAST, height: 89, outline: [OUT], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, base = tidy(OUT), step1 = inset(base, 5.5), step2 = inset(base, 9), core = tidy(CORE), crown = inset(core, 2.2);
    k.prism(base, 0, 6, deco(6, [.5, .62], granite), false);
    k.prism(base, 6, 27, deco(3.5, [.34, .62]), flat);
    k.prism(step1, 27, 50, deco(3.5, [.34, .62]), flat);
    k.prism(step2, 50, 70, deco(3.5, [.34, .62]), flat);
    k.prism(core, 70, 78.2, deco(3.6, [.3, .6]), flat);
    k.prism(crown, 78.2, 81.6, deco(3.4, [.22, .5]), { ...flat, height: .6 });
    if (!mid) return;
    for (const [r, y] of [[base, 27], [step1, 50], [step2, 70], [core, 78.2]]) k.sweep(r, y, PROFILE.band, trim, { finish: SURF.ASHLAR });
    k.sweep(base, 6, PROFILE.cornice, trim, { finish: SURF.ASHLAR });
    // Deep piers on the long faces, which give the building its upward lines.
    for (const [r, y0, y1] of [[base, 6, 27], [step1, 27, 50], [step2, 50, 70]]) for (let i = 0; i < r.length; i++) {
      const p = r[i], q = r[(i + 1) % r.length];
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 12) k.fins(p, q, y0, y1, { every: 3.8, w: .55, out: .45, colour: trim, finish: SURF.ASHLAR, ends: false });
    }
    k.cyl(...MAST, .22, .1, 81.6, 89, '#5d5f5f', { seg: 6, metal: true });
    k.box(...MAST, 3.2, .16, 86.6, 86.8, '#5d5f5f', { metal: true });
  },
}];
