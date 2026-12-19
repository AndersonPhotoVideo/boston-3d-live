import { SURF, PROFILE, tidy } from './kit.js';

// MIT's Maclaurin Buildings round Killian Court (W. Welles Bosworth, 1913-16), Building 10 with the
// Great Dome in the middle, and Building 7 with the small dome on Massachusetts Avenue.
// Sources: SAH Archipedia "Maclaurin (Bldgs. 3, 4, and 10) and Rogers (Bldgs. 7 and 7A)" (colossal Ionic
// portico of ten fluted columns facing Killian Court; pavilions with Ionic columns at the wing ends);
// MIT News 2013 "Great Dome reborn" (dome 100 ft across, oculus 27 ft); OpenStreetMap's 3D parts of the
// buildings (block 30.6 m, portico 21 m, drum to 40.7 m, five stepped rings to 46.6 m, dome to 51.1 m,
// oculus glass to 51.4 m; wings 21.9 m; end pavilions 24 m under a stepped roof to 27 m). The map's
// single 58 m figure is the outline's tag, not the dome; OSM's parts agree with the 100 ft dome, so they
// are used. All pale Indiana limestone, not brick (Google Earth view Tylers_210231).
// Local axes: u along the portico (positive west-south-west), w back from it (positive north-north-west).
const M = [-237.55, 301.25], U = [-.914, .4055], N = [-.4055, -.914];
const P = (u, w) => [M[0] + U[0] * u + N[0] * w, M[1] + U[1] * u + N[1] * w];
const box = (u0, u1, w0, w1) => [P(u0, w0), P(u1, w0), P(u1, w1), P(u0, w1)];
const ROT = Math.atan2(U[1], U[0]), FACE = [-N[0], -N[1]];
const stone = '#d6cfbf', trim = '#e4dfd2', shade = '#b9b2a2', roofing = '#8f8c85', pane = '#2f3a44';
const lime = (floor, win, bay = 3.4) => ({ wall: stone, finish: SURF.ASHLAR, glass: pane, refl: .3, bay, floor, win, recess: .45, bars: [1, 2] });
const flat = { floor: roofing, wall: stone, height: .9, finish: SURF.ASHLAR, coping: trim };

// Building 10
const B10 = [[-227.2, 277.4], [-221.5, 274.9], [-215.2, 289.0], [-218.5, 290.4], [-217.6, 292.4], [-257.5, 310.1], [-258.4, 308.1], [-261.8, 309.6], [-267.9, 296.1], [-262.4, 293.6], [-277.3, 260.4], [-267.8, 255.8], [-252.1, 249.3], [-241.8, 244.7]];
const LOGGIA = [[-25.4, 2.2], [-21.8, 2.2], [-21.8, 4.6], [21.8, 4.6], [21.8, 2.2], [25.6, 2.2], [25.6, 17.1], [19.6, 17.1], [19.8, 53.5], [-19, 53.4], [-19.1, 17.6], [-25.4, 17.6]].map(p => P(...p));
const DOME = P(.4, 34.4), RINGS = [[17, 40.7, 43.8], [16.1, 43.8, 44.5], [15.5, 44.5, 45.2], [14.6, 45.2, 45.9], [14, 45.9, 46.6]];
// Buildings 3 and 4 with the river-end pavilions (1 and 2), as one hero
const B3 = [[-313.9, 309.8], [-291.5, 300.1], [-288.2, 298.5], [-270.4, 290.8], [-262.4, 308.4], [-288.4, 319.8], [-251.8, 401.8], [-250.9, 401.5], [-244.2, 416.3], [-258.8, 422.8], [-267.2, 404.2], [-271.2, 406.0]];
const B4 = [[-216.2, 286.8], [-224.2, 268.9], [-198.4, 257.6], [-198.7, 256.9], [-180.4, 248.7], [-137.0, 345.4], [-141.2, 347.2], [-133.5, 364.3], [-147.3, 370.4], [-153.2, 357.5], [-152.2, 357.0], [-189.1, 274.8]];
const PAV = [[52.7, 68.8, -102.5, -86.2], [-69.5, -54.3, -99.8, -85.6]];
// Building 7 on Massachusetts Avenue: front to the west-south-west (u about 125)
const B7 = [[-306.2, 327.1], [-313.9, 309.8], [-331.1, 317.4], [-333.4, 312.0], [-341.5, 315.6], [-355.5, 284.3], [-375.0, 292.9], [-360.9, 324.3], [-361.8, 324.7], [-360.7, 327.2], [-362.7, 328.1], [-352.2, 351.6], [-350.0, 350.6], [-349.0, 352.9], [-320.6, 340.2], [-323.2, 334.6]];
const DOME7 = P(108.4, 14.2);

// Ionic column: plinth, shaft, a capital wider across the face than through it.
function ionic(k, [x, z], y0, y1, r) {
  k.box(x, z, r * 2.5, r * 2.5, y0, y0 + r * .7, trim, { rot: ROT, finish: SURF.ASHLAR });
  k.cyl(x, z, r, r * .86, y0 + r * .7, y1 - r * .55, stone, { seg: k.lod ? 12 : 24, finish: SURF.ASHLAR });
  k.box(x, z, r * 2.9, r * 2.1, y1 - r * .55, y1, trim, { rot: ROT, finish: SURF.ASHLAR });
}
function steps(k, u0, u1, w0, n, rise, run) { for (let i = 0; i < n; i++) k.prism(box(u0, u1, w0 - (n - i) * run, w0), rise * i, rise * (i + 1), shade, trim); }

export const mit = [{
  name: 'MIT Great Dome', home: 'kendall', anchor: DOME, height: 51.5, outline: [B10],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    // Block behind the portico, the attic over it, and the higher square block that carries the drum.
    k.prism(LOGGIA, 0, 21, mid ? lime(4.9, [.5, .6]) : lime(4.9, [.5, .6]), false);
    k.prism(box(-25.4, 25.6, 2.2, 17.6), 21, 25.6, lime(4.6, [.42, .4]), flat);
    k.prism(box(-19.1, 19.8, 17.3, 53.5), 21, 30.6, lime(4.6, [.42, .5]), flat);
    // Portico: podium, ten fluted Ionic columns, entablature with the names frieze.
    k.prism(box(-23, 23, -1.6, 4.6), 0, 1.5, shade, trim);
    k.box(...P(0, 2.05), 45.4, 5.3, 18.4, 21, stone, { rot: ROT, finish: SURF.ASHLAR, bottom: true });
    for (let i = 0; i < 10; i++) {
      const u = -19.6 + i * 4.355;
      if (mid) ionic(k, P(u, 1.1), 1.5, 18.4, .95); else k.box(...P(u, 1.1), 1.8, 1.8, 1.5, 18.4, stone, { rot: ROT });
    }
    if (mid) {
      const front = tidy(box(-22.7, 22.7, -.4, 4.5));
      k.sweep(front, 21, PROFILE.cornice, trim, { finish: SURF.ASHLAR });
      k.sweep(front, 19.3, PROFILE.band, trim, { finish: SURF.ASHLAR });
      k.sweep(tidy(box(-25.4, 25.6, 2.2, 17.6)), 25.6, PROFILE.cornice, trim, { finish: SURF.ASHLAR });
      k.sweep(tidy(box(-19.1, 19.8, 17.3, 53.5)), 30.6, PROFILE.cornice, trim, { finish: SURF.ASHLAR });
      steps(k, -20, 20, -1.6, 5, .3, .9);
    }
    // The Great Dome: drum, five stepped rings like the Pantheon's, a low dome and the glass oculus.
    k.cyl(...DOME, 19.3, 19.3, 30.6, 40.7, stone, { seg: 48, finish: SURF.ASHLAR });
    if (mid) { k.cyl(...DOME, 19.55, 19.55, 39.9, 40.7, trim, { seg: 48 }); k.cyl(...DOME, 19.5, 19.5, 30.6, 31.3, shade, { seg: 48 }); }
    for (const [r, y0, y1] of mid ? RINGS : [RINGS[0], [14, 43.8, 46.6]]) k.cyl(...DOME, r, r, y0, y1, r === 17 ? stone : '#cdc6b6', { seg: 48, finish: SURF.ASHLAR });
    k.dome(...DOME, 13.4, 46.6, 4.5, '#c9c3b5', { seg: 48, rings: 8, finish: SURF.ASHLAR });
    k.cyl(...DOME, 4.3, 4.3, 50.6, 51.35, '#566a74', { seg: 24, metal: true });
    if (!near) return;
    // Bronze doors at the back of the loggia and the lamps either side of the steps.
    for (const u of [-4.4, 0, 4.4]) k.box(...P(u, 4.55), 2.6, .12, 1.5, 7.2, '#3a3227', { rot: ROT });
    for (const s of [-1, 1]) { const [x, z] = P(s * 21.5, -6.5); k.cyl(x, z, .14, .1, 0, 4, '#2a2b2a', { seg: 8, metal: true }); k.cyl(x, z, .35, .3, 4, 4.7, '#e9e2c8', { seg: 8 }); }
  },
}, {
  name: 'MIT Killian Court wings', home: 'kendall', height: 27, outline: [B3, B4], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2;
    for (const r of [B3, B4]) {
      k.prism(r, 0, 21.9, lime(4.4, [.48, .58], 3.3), flat);
      if (mid) { k.sweep(r, 21.9, PROFILE.cornice, trim, { finish: SURF.ASHLAR }); k.sweep(r, 4.6, PROFILE.band, trim, { finish: SURF.ASHLAR }); }
    }
    // River-end pavilions: higher, a two-storey window framed by Ionic columns, stepped stone roof.
    for (const [u0, u1, w0, w1] of PAV) {
      k.prism(box(u0, u1, w0, w1), 0, 24, lime(4.4, [.48, .58], 3.3), false);
      for (let i = 0; i < 5; i++) { const d = .95 + i * 1.1; k.prism(box(u0 + d, u1 - d, w0 + d, w1 - d), 24 + i * .6, 24.6 + i * .6, '#9ea6a3', '#a9b0ad'); }
      if (!mid) continue;
      k.sweep(tidy(box(u0, u1, w0, w1)), 24, PROFILE.cornice, trim, { finish: SURF.ASHLAR });
      const inward = u0 > 0 ? u0 : u1, s = u0 > 0 ? -1 : 1;        // the face toward the court
      for (const w of [w0 + 3, w0 + 6.6, w1 - 6.6, w1 - 3]) {
        const [x, z] = P(inward + s * .9, w);
        k.box(x, z, 1.4, 1.4, 0, .7, trim, { rot: ROT });
        k.cyl(x, z, .55, .47, .7, 15.4, stone, { seg: 12, finish: SURF.ASHLAR });
        k.box(x, z, 1.6, 1.6, 15.4, 15.9, trim, { rot: ROT });
      }
      const [x, z] = P(inward + s * .9, (w0 + w1) / 2);
      k.box(x, z, 2, w1 - w0 - 4, 15.9, 17.4, stone, { rot: ROT, bottom: true });
    }
  },
}, {
  name: 'MIT Building 7', home: 'kendall', anchor: DOME7, height: 34.9, outline: [B7], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2;
    k.prism(B7, 0, 22.7, lime(4.4, [.48, .58], 3.3), flat);
    k.prism(box(91.7, 122.8, -2, 29), 22.7, 24.5, lime(3, [.3, .4]), flat);
    // Portico on Massachusetts Avenue: six Ionic columns under an entablature, steps to the street.
    k.box(...P(124.1, 13.3), 2.6, 25.8, 18.7, 22.7, stone, { rot: ROT, finish: SURF.ASHLAR, bottom: true });
    for (let i = 0; i < 6; i++) { const at = P(124.1, 1.6 + i * 4.68); if (mid) ionic(k, at, .9, 18.7, .85); else k.box(...at, 1.6, 1.6, .9, 18.7, stone, { rot: ROT }); }
    if (mid) {
      k.prism(box(122.4, 125.4, -.4, 26.9), 0, .9, shade, trim);
      for (let i = 0; i < 3; i++) k.prism(box(125.4, 125.4 + (3 - i) * .8, -.4, 26.9), i * .3, (i + 1) * .3, shade, trim);
      k.sweep(tidy(B7), 22.7, PROFILE.cornice, trim, { finish: SURF.ASHLAR });
    }
    // The small dome: drum, stepped rings, low dome, glass eye.
    k.cyl(...DOME7, 16.6, 16.6, 24.5, 27, stone, { seg: 40, finish: SURF.ASHLAR });
    for (const [r, y0, y1] of [[12, 27, 27.8], [11.4, 27.8, 28.5], [10.8, 28.5, 29.2], [10.2, 29.2, 30]]) k.cyl(...DOME7, r, r, y0, y1, '#cdc6b6', { seg: 40, finish: SURF.ASHLAR });
    k.dome(...DOME7, 9.6, 30, 4.4, '#c9c3b5', { seg: 40, rings: 7, finish: SURF.ASHLAR });
    k.cyl(...DOME7, 3.3, 3.3, 34, 34.75, '#566a74', { seg: 16, metal: true });
  },
}];
