import { SURF, PROFILE, arch, arc, circle, rect, tidy } from './kit.js';

// The Christian Science Sunday School (Pei Cobb Freed / Araldo Cossutta, 1971), 25 Huntington Avenue, at the west end of the pool.
// Photographs: WTB-Sunday-School-and-Horticulture-Hall, Curved-section-of-the-235-Huntington-Avenue-building,
// and the MassGIS 2025 overhead photo drawn in our frame (_tools/topdown.py backbay -640 420 420; arc fitted by eye to a radius of 24 m
// about (-753, 549)). A half-round tub of board-formed concrete: a glazed ground storey set back behind slim columns, the upper
// storeys thrown out over it on a ribbed soffit, a dark slot under the flat roof, and a plain tall block at the east end.
// The 15 m height is the one the distant-box layer gave it (the box it replaces stood 15 m).
// It lies beyond the mapped data of every district, so it carries `clear: true` and the horizon box is left out.
const PI = Math.PI;
const C = [-753, 549.5], R = 21;
const conc = '#a79d8d', concLit = '#b2a898', concDark = '#8f8576', dark = '#1d2327';
const core = () => [...arc(C, 19.6, 2 * PI, PI, 30), [C[0] - 19.6, C[1]]];
const base = [...arc(C, 25.2, 2 * PI, PI, 30), [C[0] - 25.2, C[1]]];
const BLOCK = rect(-731, 555.5, 12, 13);

export const sundaySchool = [{
  name: 'Christian Science Sunday School', home: 'backbay', height: 19, wide: true, clear: true, outline: [base, BLOCK], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    const blank = { wall: conc, finish: SURF.CONCRETE, blank: true };
    const glass = { wall: concDark, finish: SURF.CONCRETE, glass: '#2d3a42', refl: .4, bay: 2.6, floor: 4.1, win: [.86, .8], recess: .5, bars: [1, 1] };
    const ring = core();
    // glazed ground storey behind the columns, a solid core above it, the flat roof
    const lower = arc(C, R - 2.2, 2 * PI, PI, near ? 30 : 14);
    for (let i = 0; i < lower.length - 1; i++) k.wall(lower[i], lower[i + 1], 0, 4.6, glass);
    k.prism(ring, 4.6, 15, blank, concDark);
    k.cap(base, 15, '#8a8780');
    // the flare: the upper storeys swing out over the ground storey on a curved soffit
    const path = arc(C, R, 2 * PI, PI, near ? 36 : 20);
    k.sweep(path, 0, [[-1.8, 4.6], [-.4, 4.6], [1.5, 5.4], [3.1, 7.2], [3.9, 9.6], [4.1, 12.8], [4.1, 15], [-1.8, 15]], conc, { closed: false, finish: SURF.CONCRETE });
    if (mid) k.sweep(path, 13.4, [[4.1, 0], [4.45, 0], [4.45, .5], [4.1, .5]], dark, { closed: false });   // the slot under the roof
    if (mid) k.sweep(path, 15, PROFILE.band, concLit, { closed: false, finish: SURF.CONCRETE });
    // radial fins under the soffit, and the slim columns of the ground storey
    if (near) {
      for (let i = 1; i < 30; i++) {
        const a = PI + i / 30 * PI, u = [Math.cos(a), Math.sin(a)], m = [C[0] + u[0] * (R + .4), C[1] + u[1] * (R + .4)];
        k.box(m[0], m[1], 4.4, .5, 4.9, 6.1, concLit, { rot: a, finish: SURF.CONCRETE });
      }
      for (let i = 0; i <= 22; i++) {
        const a = PI + i / 22 * PI, p = [C[0] + Math.cos(a) * (R - .6), C[1] + Math.sin(a) * (R - .6)];
        k.cyl(p[0], p[1], .38, .38, 0, 4.7, concLit, { seg: 8, finish: SURF.CONCRETE });
      }
    }
    // the plain tall block at the east end, and the straight face along the pool end
    k.prism(BLOCK, 0, 19, { wall: conc, finish: SURF.CONCRETE, glass: '#2b343a', refl: .35, bay: 3.2, floor: 4.7, win: [.18, .5], recess: .4, bars: [1, 0] }, concDark);
    if (mid) k.sweep(tidy(BLOCK), 19, PROFILE.band, concLit, { finish: SURF.CONCRETE });
    k.prism(rect(-742.5, 551.8, 14, 4.4), 0, 15, blank, concDark);
  },
}];
