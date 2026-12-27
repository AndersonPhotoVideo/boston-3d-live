import { rect, SURF, PROFILE, beam, tidy } from './kit.js';
import { house, face } from './georgian.js';

// Faneuil Hall (1742; Bulfinch's 1806 enlargement): a red-brick Georgian hall, three storeys of round-headed windows
// between brick pilasters, a pedimented gable at each end, slate roof, and the octagonal cupola with the gilded grasshopper.
// Plan from the map (OpenStreetMap part 806, 754 m2) checked against the City of Boston 3D model: 31 x 24.3 m, long axis 8
// degrees off east-west, so the gables face east and west. Heights follow the city model and the photographs
// (_refs/photos/fh): entablature 17.5 m, ridge 22.4 m, cupola on the ridge 3.2 m inside the east gable (both the map and
// the city model put it there), vane tip 36.8 m. Sam Adams stands in Dock Square, west of the hall.
const CX = 50.65, CZ = -23.6, ROT = -.1396, W = 31, D = 24.3;
const BRICK = '#88493c', TRIM = '#e4ddcc', SLATE = '#4b4f58', GOLD = '#d9aa38', GLASS = '#2a3541', SHOP = '#7a6246', DOOR = '#4a4d4b', GRANITE = '#5e5c59', BRONZE = '#3c3c37';
const EAVE = 17.5, RIDGE = 22.4, SLOPE = (RIDGE - EAVE) / (D / 2);
const wallSpec = { wall: BRICK, finish: SURF.BRICK, blank: true };
// the entablature: architrave, frieze and a modest cornice, 1.4 m tall, standing proud by .6
const ENTAB = [[0, -1.4], [.18, -1.4], [.18, -1.1], [.34, -1.05], [.34, -.72], [.62, -.62], [.62, -.18], [.4, .1], [0, .1]];

export const faneuilhall = [{
  name: 'Faneuil Hall', home: 'civic', wide: true, height: 37, outline: [rect(CX, CZ, W, D, ROT)], error: [.15, .8, 3],
  build(k) {
    const lod = k.lod, b = house(k, CX, CZ, ROT, W, D), { N, S, E, Wst } = b, U = (u, v) => b.at(u, v);
    const P3 = (u, v, y) => { const [x, z] = U(u, v); return [x, y, z]; };
    const ev = [-Math.sin(ROT), Math.cos(ROT)], eu = [Math.cos(ROT), Math.sin(ROT)];

    // ---- walls, entablature, roof ----
    for (const F of [N, S, E, Wst]) k.wall(F.a, F.b, 0, EAVE, lod > 1 ? { wall: BRICK, finish: SURF.BRICK, glass: '#39414a', bay: F.L / (F === N || F === S ? 9 : 7), floor: 5.8, win: [.42, .56], recess: .2, bars: [2, 3] } : wallSpec);
    if (lod < 2) k.sweep(rect(CX, CZ, W, D, ROT), EAVE - .1, ENTAB, TRIM);
    for (const s of [-1, 1]) k.poly([P3(-W / 2, s * D / 2, EAVE), P3(W / 2, s * D / 2, EAVE), P3(W / 2, 0, RIDGE), P3(-W / 2, 0, RIDGE)], SLATE, SURF.SLATE, [s * SLOPE * ev[0], 1, s * SLOPE * ev[1]]);
    for (const F of [E, Wst]) {
      F.poly([[-D / 2, EAVE], [D / 2, EAVE], [0, RIDGE]], 0, BRICK, SURF.BRICK);
      for (const s of [-1, 1]) {
        beam(k, F.P3(s * D / 2, EAVE + .1, .22), F.P3(0, RIDGE + .1, .22), .5, TRIM);
        if (lod < 2) beam(k, F.P3(s * D / 2, EAVE - .05, .1), F.P3(0, RIDGE - .22, .1), .25, '#d3cbb8');
      }
      F.box(0, 1.1, RIDGE - .5, RIDGE + 1.7, -1, 0, BRICK, { finish: SURF.BRICK }); F.box(0, 1.3, RIDGE + 1.7, RIDGE + 1.9, -1.1, .1, TRIM);   // chimney on the apex
    }

    if (lod < 2) {
      for (const F of [E, Wst, N, S]) {
        const n = F === N || F === S ? 9 : 7, pitch = F.L / n, T = i => (i - (n - 1) / 2) * pitch;
        const doors = n === 9 ? [2, 4, 6] : [1, 3, 5];
        // belts and pilasters
        F.box(0, F.L + .4, 4.1, 5.1, 0, .2, TRIM); F.box(0, F.L + .4, 9.8, 10.6, 0, .2, TRIM);
        for (let i = 0; i <= n; i++) {
          const t = (i - n / 2) * pitch;
          for (const [y0, y1, c0] of [[0, 3.55, 3.55], [5.1, 9.05, 9.05], [10.6, 15.45, 15.45]]) {
            F.box(t, .72, y0, y1, 0, .2, BRICK, { finish: SURF.BRICK });
            F.box(t, 1.05, c0, c0 + .55, 0, .36, TRIM);
          }
        }
        for (let i = 0; i < n; i++) {
          const t = T(i);
          if (doors.includes(i)) {
            F.archWin(t, .3, 1.8, 3.5, { glass: DOOR, trim: TRIM, bars: [2, 3], fw: .17, sill: false, seg: lod ? 6 : 12 });
            F.arch(t, 2.4, 1.5, 1.35, .1, '#8d7b57', lod ? 5 : 9);      // the fanlight, lit
            if (lod < 1) for (const j of [-.4, 0, .4]) F.quad(t + j - .015, t + j + .015, 2.4, 3.45, .12, TRIM);
          } else {
            F.archWin(t, 1.15, 1.6, 2.65, { glass: SHOP, trim: TRIM, bars: [3, 4], fw: .16, seg: lod ? 6 : 12 });
          }
          F.archWin(t, 6.0, 1.55, 3.5, { glass: GLASS, trim: TRIM, bars: [3, 9], fw: .15 });
          if (n === 9) {
            F.sash(t, 10.95, 1.62, 2.55, { glass: GLASS, trim: TRIM, bars: [4, 5], fw: .15, lintel: TRIM, lintelH: .16 });
            F.archWin(t, 14.18, 1.62, .82, { glass: GLASS, trim: TRIM, bars: [4, 1], fw: .15, keystone: false, sill: false });
          } else F.archWin(t, 11.2, 1.55, 3.15, { glass: GLASS, trim: TRIM, bars: [3, 8], fw: .15 });
          if (lod < 1) for (const g of [-.5, -.25, 0, .25]) for (const q of [-.13, 0, .13]) F.box(t + g * pitch + q, .08, 9.98, 10.44, .18, .25, '#cdc5b3');
        }
      }
      // the gable ends: a segmental lunette in a deep brick arch, a round window each side
      for (const F of [E, Wst]) {
        const seg = lod ? 8 : 16, R = 5.0, c = [0, RIDGE - 2.7 - R + 0], cy = EAVE + 2.7 - R;       // moulding arc: chord 8.9 m, rise 2.7 m
        const arcPts = (r, a0, a1, y0cut) => Array.from({ length: seg + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / seg; return [Math.cos(a) * r, cy + Math.sin(a) * r]; });
        const half = Math.asin(4.45 / R), A0 = Math.PI / 2 + half, A1 = Math.PI / 2 - half;
        const inner = arcPts(R, A0, A1), outer = arcPts(R + .32, A0, A1);
        for (let i = 0; i < seg; i++) F.poly([inner[i], inner[i + 1], outer[i + 1], outer[i]], .07, TRIM);
        // lunette window (chord 4.2, rise 1.4)
        const R2 = (2.1 * 2.1 + 1.4 * 1.4) / (2 * 1.4), cy2 = EAVE + .5 + 1.4 - R2, h2 = Math.asin(2.1 / R2);
        const lune = Array.from({ length: seg + 1 }, (_, i) => { const a = Math.PI / 2 + h2 - 2 * h2 * i / seg; return [Math.cos(a) * R2, cy2 + Math.sin(a) * R2]; });
        F.poly(lune, .04, GLASS);
        const rim = Array.from({ length: seg + 1 }, (_, i) => { const a = Math.PI / 2 + h2 - 2 * h2 * i / seg; return [Math.cos(a) * (R2 + .14), cy2 + Math.sin(a) * (R2 + .14)]; });
        for (let i = 0; i < seg; i++) F.poly([lune[i], lune[i + 1], rim[i + 1], rim[i]], .08, TRIM);
        F.box(0, 4.6, EAVE + .4, EAVE + .5, 0, .12, TRIM);
        if (lod < 1) {
          for (let i = -4; i <= 4; i++) { const x = i * .45; if (Math.abs(x) < 2.05) F.quad(x - .02, x + .02, EAVE + .5, cy2 + Math.sqrt(R2 * R2 - x * x), .06, TRIM); }
          F.quad(-2.05, 2.05, EAVE + 1.1, EAVE + 1.14, .06, TRIM);
        }
        for (const s of [-1, 1]) F.round(s * 5.8, 18.2, .7, { glass: GLASS, trim: TRIM, fw: .15, spokes: 8 });
        F.box(0, 1.3, EAVE - .1, EAVE + .1, 0, .75, TRIM);
      }
      // skylights lying on the slate
      for (const s of [-1, 1]) for (const u of [-10.5, -5.5, -.5, 4.5]) {
        const y = v => RIDGE - SLOPE * v + .06;
        for (const [g, col] of [[.1, '#55565a'], [0, '#24303b']]) k.poly([P3(u - .6 - g, s * 5.0, y(5.0) + (g ? -.01 : 0)), P3(u + .6 + g, s * 5.0, y(5.0) + (g ? -.01 : 0)), P3(u + .6 + g, s * (7.2 + g), y(7.2 + g) + (g ? -.01 : 0)), P3(u - .6 - g, s * (7.2 + g), y(7.2 + g) + (g ? -.01 : 0))], col, 0, [s * SLOPE * ev[0], 1, s * SLOPE * ev[1]]);
      }
    }

    // ---- the cupola, on the ridge 3.2 m inside the east gable ----
    const [cx, cz] = U(12.3, 0), sq = w => rect(cx, cz, w, w, ROT), cube = (w, y0, y1, col, o = {}) => k.box(cx, cz, w, w, y0, y1, col, { rot: ROT, ...o });
    cube(5.2, 20.5, 25.0, BRICK, { finish: SURF.BRICK });
    if (lod < 2) k.sweep(sq(5.2), 25.0, PROFILE.cornice, TRIM);
    cube(4.2, 24.9, 28.3, TRIM);
    if (lod < 2) {
      k.sweep(sq(4.2), 28.3, PROFILE.cornice, TRIM); k.cap(sq(5.4), 28.42, TRIM);
      const r = tidy(sq(4.2));
      for (let i = 0; i < 4; i++) { const F = face(k, r[i], r[(i + 1) % 4]); F.archWin(0, 25.7, .9, 1.9, { glass: GLASS, trim: TRIM, bars: [2, 4], keystone: false, fw: .1 }); for (const s of [-1, 1]) F.box(s * 2.0, .3, 25.0, 28.0, 0, .08, '#cfc7b3'); }
    }
    // lantern: eight slim posts round a dark core, a white drum above, the gilded dome
    k.cyl(cx, cz, 1.85, 1.85, 28.42, 31.5, '#2c3138', { seg: 8 });
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2 + ROT; k.cyl(cx + Math.cos(a) * 2.0, cz + Math.sin(a) * 2.0, .19, .19, 28.42, 31.6, TRIM, { seg: 7 }); }
    k.cyl(cx, cz, 2.3, 2.3, 28.42, 28.75, TRIM, { seg: 8 }); k.cyl(cx, cz, 2.3, 2.3, 31.5, 32.1, TRIM, { seg: 8 });
    k.dome(cx, cz, 2.3, 32.1, 1.6, GOLD, { metal: true, seg: 16 });
    k.cyl(cx, cz, .16, .1, 33.6, 34.5, GOLD, { seg: 6, metal: true });
    k.dome(cx, cz, .3, 34.4, .3, GOLD, { metal: true });
    k.cyl(cx, cz, .04, .03, 34.7, 36.1, '#3a3834', { seg: 5 });
    // the grasshopper: body, head, folded wings, long hind legs, along the roof's long axis
    const g = (d, y, s = 0) => [cx + eu[0] * d - ev[0] * s, y, cz + eu[1] * d - ev[1] * s];
    beam(k, g(-.55, 36.25), g(.4, 36.15), .17, GOLD, { metal: true });
    k.dome(...[g(.5, 36.2)[0], g(.5, 36.2)[2]], .14, 36.1, .2, GOLD, { metal: true });
    beam(k, g(-.35, 36.3), g(-.95, 36.45), .07, GOLD, { metal: true });
    for (const s of [-1, 1]) { beam(k, g(-.1, 36.2, s * .05), g(-.55, 35.85, s * .22), .045, GOLD, { metal: true }); beam(k, g(-.55, 35.85, s * .22), g(-.7, 35.55, s * .22), .04, GOLD, { metal: true }); beam(k, g(.2, 36.1, s * .05), g(.4, 35.85, s * .14), .04, GOLD, { metal: true }); }

    // ---- Samuel Adams in Dock Square, on his granite plinth, west of the hall ----
    if (lod < 2) {
      const d = 11.5, t = 3.6;
      Wst.box(t, 6.6, 0, .35, d - 3.3, d + 3.3, '#7a7873', { finish: SURF.GRANITE });
      Wst.box(t, 4.4, .35, .7, d - 2.2, d + 2.2, '#6a6864', { finish: SURF.GRANITE });
      Wst.box(t, 2.8, .7, 1.5, d - 1.4, d + 1.4, GRANITE, { finish: SURF.GRANITE });
      Wst.box(t, 2.0, 1.5, 4.0, d - 1, d + 1, GRANITE, { finish: SURF.GRANITE });
      Wst.box(t, 2.4, 4.0, 4.3, d - 1.2, d + 1.2, '#6d6b67', { finish: SURF.GRANITE });
      if (lod < 1) {
        const [x, z] = Wst.P(t, d);
        k.box(x, z, .55, .4, 4.3, 5.35, BRONZE, { rot: Wst.rot, metal: true });
        k.box(x, z, .72, .42, 5.35, 6.35, BRONZE, { rot: Wst.rot, metal: true });
        k.dome(x, z, .21, 6.3, .26, BRONZE, { metal: true });
        k.box(x, z, .85, .22, 5.8, 6.0, BRONZE, { rot: Wst.rot, metal: true });
      } else { const [x, z] = Wst.P(t, d); k.box(x, z, .7, .45, 4.3, 6.5, BRONZE, { rot: Wst.rot }); }
    }
  },
}];
