import { SURF, PROFILE, tidy } from './kit.js';

// Christian Science Plaza: the Colonnade Building along the reflecting pool (I. M. Pei & Partners with
// Araldo Cossutta, 1972). A long arcade of tall, slender white concrete columns under a deep fascia, the
// office floors set back in shade behind it (Google Earth view Tylers_205854). Column places and the
// 17 m arcade / 19 m roof heights are OpenStreetMap's parts; they replace the plain blocks the map drew.
const BACK = [[-666.9, 405.7], [-650.3, 414.4], [-648.4, 417.4], [-553.3, 358.2], [-548.8, 365.3], [-543.5, 362.9], [-550, 353], [-570.2, 342.4], [-642.9, 387.9], [-666.6, 402.7]];
const FRONT = [[-675.5, 435], [-671.1, 442], [-548.8, 365.3], [-552.9, 358.8]];
const A = [-558.7, 366.8], B = [-669.1, 435.6], N = 24, ENDS = [[-552.8, 363.0], [-672.3, 437.7]];
const ROT = Math.atan2(B[1] - A[1], B[0] - A[0]);
const white = '#e4e2dc', shade = '#c9c6be', dark = '#2c3338';

export const plaza = [{
  name: 'Christian Science Colonnade', home: 'backbay', height: 20, outline: [BACK, FRONT], open: true, error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2;
    // Offices behind: dark glass under the arcade, a white band above it.
    k.prism(BACK, 0, 15.5, { wall: shade, finish: SURF.CONCRETE, glass: dark, refl: .45, bay: 2.7, floor: 3.9, win: [.86, .74], recess: .3, bars: [1, 0] }, false);
    k.prism(BACK, 15.5, 19.2, { wall: white, finish: SURF.CONCRETE, glass: dark, bay: 2.7, floor: 3.7, win: [.5, .3], recess: .5 }, { floor: '#8d8a84', wall: white, height: .6, finish: SURF.CONCRETE });
    // The fascia carried by the arcade, its soffit, and the columns flaring into it.
    k.prism(FRONT, 15.6, 19.2, white, '#a8a59f');
    k.cap(FRONT, 15.6, shade, SURF.CONCRETE, true);
    if (mid) k.sweep(tidy(FRONT), 19.2, PROFILE.band, white, { finish: SURF.CONCRETE });
    for (let i = 0; i <= N; i++) {
      const x = A[0] + (B[0] - A[0]) * i / N, z = A[1] + (B[1] - A[1]) * i / N;
      if (!mid) { k.box(x, z, .9, .9, 0, 15.6, white, { rot: ROT }); continue; }
      k.cyl(x, z, .46, .42, 0, 13.2, white, { seg: 10, finish: SURF.CONCRETE });
      k.cyl(x, z, .42, 1.35, 13.2, 15.6, white, { seg: 10, finish: SURF.CONCRETE, cap: false });
    }
    for (const [x, z] of ENDS) k.box(x, z, 2.4, 2.4, 0, 15.6, white, { rot: ROT, finish: SURF.CONCRETE });
  },
}];
