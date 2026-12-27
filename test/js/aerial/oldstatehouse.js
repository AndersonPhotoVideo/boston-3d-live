import { rect, SURF, PROFILE, beam, tidy } from './kit.js';
import { house, face } from './georgian.js';

// The Old State House, Washington and State Streets (1713; Flemish-bond brick, slate roof, white wooden steeple).
// Plan from the map (OpenStreetMap part 572, 397 m2) checked against the City of Boston 3D model: 33.6 x 12 m, long
// axis 3.3 degrees off east-west. Heights are the city model's, measured from the wall foot: wall top at the gable
// steps 15.1 m, ridge and gable apex 18.4 m, steeple stages 23.2 / 28.2 / 30.9 m, vane tip 33.6 m. Everything else
// (window rows, porches, dormers, the east balcony, the lion and unicorn, the west eagle) follows the photographs in
// _refs/photos/osh (see SOURCES.txt there).
// East gable faces State Street and the Boston Massacre site; the west gable faces Washington Street.
const CX = -51.1, CZ = 120.5, ROT = -.0576, W = 33.6, D = 12;
const BRICK = '#94493b', BRICK2 = '#a35747', TRIM = '#e9e0c8', TOWER = '#ddd4bc', SLATE = '#4f5257', COPPER = '#6c8f82', GOLD = '#d7a736', GLASS = '#2a3744', GRANITE = '#9b988f';
const EAVE = 12.3, RIDGE = 18.4, STEP = 15.1, SHOULDER = 16.9, SLOPE = (RIDGE - EAVE) / (D / 2);
const FLEMISH = SURF.FLEMISH, wallSpec = { wall: BRICK, finish: FLEMISH, blank: true };
const PITCH = 3.36, BAYS = 10, PORCH = { S: [1, 6], N: [3, 8] };      // bay numbers counted from the face's left; porches stand over the 2nd and 7th bay from the west

const clockFace = (c, w, h) => {
  const r = w / 2; c.translate(r, r);
  c.fillStyle = '#c9972d'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.fillStyle = '#14181f'; c.beginPath(); c.arc(0, 0, r * .86, 0, 7); c.fill();
  c.fillStyle = '#d9ae45'; c.font = `bold ${r * .24}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(['I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][i - 1], Math.sin(a) * r * .68, -Math.cos(a) * r * .68); }
  c.strokeStyle = '#d9ae45'; c.lineCap = 'round';
  for (const [a, l, t] of [[-.9, .5, r * .07], [1.9, .75, r * .05]]) { c.lineWidth = t; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * r * l, -Math.cos(a) * r * l); c.stroke(); }
};
const sealFace = (c, w, h) => {
  c.translate(w / 2, h / 2);
  c.strokeStyle = '#2f5a3d'; c.lineWidth = w * .075; c.setLineDash([w * .06, w * .035]); c.beginPath(); c.ellipse(0, 0, w * .43, h * .42, 0, 0, 7); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#c9a444'; c.beginPath(); c.ellipse(0, 0, w * .35, h * .35, 0, 0, 7); c.fill();
  c.fillStyle = '#243f73'; c.beginPath(); c.ellipse(0, 0, w * .31, h * .31, 0, 0, 7); c.fill();
  c.fillStyle = '#d6b055'; c.fillRect(-w * .05, -h * .16, w * .1, h * .3); c.beginPath(); c.arc(0, -h * .2, w * .06, 0, 7); c.fill();
};

export const oldstatehouse = [{
  name: 'Old State House', home: 'civic', wide: true, height: 34, outline: [rect(CX, CZ, W, D, ROT)], error: [.15, .8, 3],
  build(k) {
    const lod = k.lod, b = house(k, CX, CZ, ROT, W, D), { N, S, E, Wst } = b, U = (u, v) => b.at(u, v);
    const P3 = (u, v, y) => { const [x, z] = U(u, v); return [x, y, z]; };

    // ---- walls ----
    for (const F of [N, S]) k.wall(F.a, F.b, 0, EAVE, wallSpec);
    for (const F of [E, Wst]) {
      k.wall(F.a, F.b, 0, EAVE, wallSpec);
      // Stepped gable: the outer shoulders stop at 15.1 m, the middle block runs up to a low pediment.
      for (const s of [-1, 1]) F.box(s * 4.95, 2.1, EAVE, STEP, -.45, 0, BRICK, { finish: FLEMISH });
      F.box(0, 7.8, EAVE, SHOULDER, -.45, 0, BRICK, { finish: FLEMISH });
      F.poly([[-3.9, SHOULDER], [3.9, SHOULDER], [0, RIDGE]], 0, BRICK, FLEMISH);
      F.poly([[-3.9, SHOULDER], [3.9, SHOULDER], [0, RIDGE]], -.45, BRICK, FLEMISH, false, true);
      for (const s of [-1, 1]) {
        // coping on the sloping top, as a spar along the rake, plus a flat cap on the step
        beam(k, F.P3(s * 3.95, SHOULDER + .05, .07), F.P3(0, RIDGE + .06, .07), .3, TRIM);
        F.box(s * 4.95, 2.3, STEP, STEP + .16, -.5, .08, TRIM);
        const n = [s * (RIDGE - SHOULDER) * F.u[0], 3.9, s * (RIDGE - SHOULDER) * F.u[1]];
        k.poly([F.P3(s * 3.9, SHOULDER, .07), F.P3(0, RIDGE, .07), F.P3(0, RIDGE, -.5), F.P3(s * 3.9, SHOULDER, -.5)], TRIM, 0, n);
      }
      if (lod < 2) {
        F.box(0, D, 6.9, 7.15, 0, .1, BRICK2); F.box(0, D, 11.85, 12.15, 0, .14, BRICK2);
        // chimney stack on the apex
        F.box(0, 1.6, RIDGE - .3, RIDGE + 2.1, -.9, -.1, BRICK, { finish: FLEMISH }); F.box(0, 1.8, RIDGE + 2.1, RIDGE + 2.3, -1, 0, BRICK2);
      }
    }

    // ---- roof: two slate planes, the cornice under them ----
    const ev = [-Math.sin(ROT), Math.cos(ROT)];
    for (const s of [-1, 1]) {
      const eaveV = s * (D / 2 + .5), eaveY = EAVE - SLOPE * .5;
      k.poly([P3(-W / 2, eaveV, eaveY), P3(W / 2, eaveV, eaveY), P3(W / 2, 0, RIDGE), P3(-W / 2, 0, RIDGE)], SLATE, SURF.SLATE, [s * SLOPE * ev[0], 1, s * SLOPE * ev[1]]);
    }
    if (lod < 2) for (const F of [N, S]) k.sweep([F.a, F.b], EAVE - .12, PROFILE.cornice, TRIM, { closed: false });

    const porch = (F, t) => {
      // Two fluted columns carry a small pediment over a fanlit double door; three granite steps in front.
      for (const [w, h, d1] of [[3.2, .3, 3.1], [2.8, .6, 2.5], [2.5, .9, 1.9]]) F.box(t, w, 0, h, 0, d1, GRANITE);
      F.arch(t, .9, 1.4, 3.2, .04, '#2e4a40', lod ? 5 : 10);
      F.surround(t, .9, 1.4, 3.2, .16, .04, .14, TRIM, lod ? 5 : 10);
      for (const s of [-1, 1]) k.cyl(...F.P(t + s * 1.1, 1.55), .21, .19, .9, 4.15, TRIM, { seg: 9 });
      F.box(t, 3.0, 4.15, 4.6, 0, 1.75, TRIM);
      F.poly([[t - 1.55, 4.6], [t + 1.55, 4.6], [t, 5.5]], 1.75, TRIM);
      for (const s of [-1, 1]) {
        const a = F.P3(t + s * 1.65, 4.55, 0), b = F.P3(t + s * 1.65, 4.55, 1.85), c = F.P3(t, 5.55, 1.85), e = F.P3(t, 5.55, 0);
        k.poly([a, b, c, e], COPPER, 0, [s * .95 * F.u[0], 1.65, s * .95 * F.u[1]]);
      }
    };

    // ---- long walls: ten bays of tall sash windows over small basement lights, two pedimented porches ----
    if (lod < 2) for (const [name, F] of [['S', S], ['N', N]]) {
      for (let i = 0; i < BAYS; i++) {
        const t = (i - (BAYS - 1) / 2) * PITCH, porch = PORCH[name].includes(i);
        if (!porch) F.sash(t, 3.3, 1.45, 2.8, { glass: GLASS, trim: TRIM, bars: [3, 6], lintel: BRICK2 });
        F.sash(t, 8.3, 1.45, 2.8, { glass: GLASS, trim: TRIM, bars: [3, 6], lintel: BRICK2 });
        if (!porch) F.sash(t, .35, 1.2, .85, { glass: GLASS, trim: TRIM, bars: [3, 2], sill: false, fw: .07 });
      }
      for (const i of PORCH[name]) porch(F, (i - (BAYS - 1) / 2) * PITCH);
      F.box(0, W, 6.9, 7.15, 0, .1, BRICK2);
    }
    // ---- the two gable ends ----
    if (lod < 2) {
      for (const [F, west] of [[E, false], [Wst, true]]) {
        if (west) porch(F, 0);
        for (const t of [-3.7, 0, 3.7]) if (!(west && t === 0)) F.sash(t, 3.3, t ? 1.55 : 1.7, 2.8, { glass: GLASS, trim: TRIM, bars: [3, 6], lintel: BRICK2 });
        for (const t of [-3.7, 0, 3.7]) if (!(west && t === 0)) F.sash(t, .35, 1.2, .85, { glass: GLASS, trim: TRIM, bars: [3, 2], sill: false, fw: .07 });
        for (const t of [-3.7, 3.7]) F.sash(t, 8.3, 1.55, 2.8, { glass: GLASS, trim: TRIM, bars: [3, 6], lintel: BRICK2 });
        for (const t of [-3.55, 3.55]) F.round(t, 13.4, .42, { glass: GLASS, trim: BRICK2, fw: .16 });
        F.sash(0, 12.95, 1.4, 2.5, { glass: GLASS, trim: TRIM, bars: [3, 6], lintel: null });
        // the middle bay at first-floor level: a tall window under a pediment, on Corinthian pilasters
        F.sash(0, 8.3, 1.5, 2.8, { glass: GLASS, trim: TRIM, bars: [3, 8], lintel: null, sill: false });
        for (const s of [-1, 1]) { F.box(s * 1.12, .42, 8.2, 11.1, 0, .22, TRIM); F.box(s * 1.12, .6, 11.1, 11.4, 0, .3, TRIM); }
        F.box(0, 3.1, 11.4, 11.8, 0, .32, TRIM);
        F.poly([[-1.6, 11.8], [1.6, 11.8], [0, 12.7]], .3, TRIM);
        beam(k, F.P3(-1.6, 11.82, .34), F.P3(0, 12.74, .34), .14, TRIM); beam(k, F.P3(1.6, 11.82, .34), F.P3(0, 12.74, .34), .14, TRIM);
        if (!west) {
          // the balcony over the Boston Massacre site
          F.box(0, 4.8, 7.0, 7.3, 0, 1.35, TRIM);
          for (const s of [-1, 1]) F.box(s * 1.7, .4, 6.2, 7.0, 0, .95, TRIM);
          F.balustrade(-2.35, 2.35, 7.3, .95, 1.25, TRIM);
          for (const s of [-1, 1]) F.box(s * 2.35, .12, 7.3, 8.25, 0, 1.3, TRIM);
          // dial in a gilded ring
          { const [cx, cz] = F.P(0, .08); k.sign(cx, 16.6, cz, 2.3, 2.3, F.n, clockFace, { glow: .08, px: 256 }); }
          F.ring(0, 16.6, 1.15, 1.3, .05, TRIM);
        } else {
          // the gilded eagle on its bracket, and the seal in a wreath
          beam(k, F.P3(0, 11.9, 0), F.P3(0, 11.9, 1.0), .14, '#3a3834');
          const [ex, ez] = F.P(0, 1.0); k.dome(ex, ez, .26, 11.85, .26, GOLD, { metal: true });
          beam(k, F.P3(0, 12.25, 1.0), F.P3(0, 13.0, 1.0), .34, GOLD, { metal: true });
          k.box(...F.P(0, 1.0), .24, .24, 13.0, 13.35, GOLD, { rot: F.rot, metal: true });
          for (const s of [-1, 1]) F.poly([[s * .15, 12.7], [s * .95, 13.45], [s * 1.05, 12.95], [s * .6, 12.35]], 1.0, GOLD, 0, true);
          { const [cx, cz] = F.P(0, .08); k.sign(cx, 16.6, cz, 2.5, 2.1, F.n, sealFace, { glow: .08, px: 256 }); }
        }
      }
      // the gilded scrolls on the steps of the west gable; lion and unicorn on the east gable
      const beast = (F, t, dir, horn) => {
        const y = STEP + .16, p = (r, up, d = .22) => F.P3(t + dir * r, y + up, d);
        F.box(t, 1.9, y, y + .4, -.1, .55, TRIM);
        beam(k, p(-.3, .35), p(-.15, .9), .3, GOLD, { metal: true });                          // haunch
        beam(k, p(-.15, .9), p(.35, 1.55), .46, GOLD, { metal: true });                        // body, rearing
        beam(k, p(.35, 1.55), p(.5, 1.95), .3, GOLD, { metal: true });                         // neck
        k.box(...F.P(t + dir * .62, .22), .38, .34, y + 1.9, y + 2.3, GOLD, { rot: F.rot, metal: true });   // head
        beam(k, p(.4, 1.4), p(.95, 1.75), .12, GOLD, { metal: true }); beam(k, p(.3, 1.25), p(.85, 1.35), .12, GOLD, { metal: true });
        beam(k, p(-.35, .5), p(-.7, 1.2), .08, GOLD, { metal: true });                         // tail
        if (horn) beam(k, p(.62, 2.2), p(1.15, 2.85), .06, '#e8cf8a', { metal: true });
      };
      for (const s of [-1, 1]) {
        beast(E, s * 4.95, -s, s > 0);
        Wst.box(s * 4.95, 1.6, STEP + .16, STEP + .6, -.1, .5, TRIM); k.cyl(...Wst.P(s * 4.95, .22), .5, .35, STEP + .6, STEP + 1.4, GOLD, { seg: 8, metal: true });
      }
    }

    // ---- dormers: six a side, slate cheeks, white fronts ----
    if (lod < 2) for (const s of [-1, 1]) for (const u of [-13.6, -9.2, -4.6, 4.6, 9.2, 13.6]) {
      const tf = 3.4, yb = RIDGE - SLOPE * tf, ye = yb + 2.0, yr = ye + .75, vf = s * tf, w = .9;
      const F = s < 0 ? face(k, U(u + w, vf), U(u - w, vf)) : face(k, U(u - w, vf), U(u + w, vf));
      F.quad(-w, w, yb, ye, 0, TRIM);
      F.sash(0, yb + .5, .95, 1.35, { glass: GLASS, trim: TRIM, bars: [3, 4], sill: false, fw: .08, d: .02 });
      F.poly([[-w - .12, ye], [w + .12, ye], [0, yr]], 0, TRIM);
      const vt = s * (tf - (ye - yb) / SLOPE);       // where the cheek meets the main roof
      for (const q of [-1, 1]) {
        k.poly([P3(u + q * w, vf, yb), P3(u + q * w, vf, ye), P3(u + q * w, vt, ye)], SLATE, SURF.SLATE, [q * Math.cos(ROT), 0, q * Math.sin(ROT)]);
        const ev = [-Math.sin(ROT), Math.cos(ROT)];
        k.poly([P3(u + q * (w + .12), vf * 1.04, ye), P3(u + q * (w + .12), vt, ye), P3(u, vt, yr), P3(u, vf * 1.04, yr)], SLATE, SURF.SLATE, [q * .75 * Math.cos(ROT), w + .12, q * .75 * Math.sin(ROT)]);
      }
    }

    // ---- steeple: three cream stages, each ending in a cornice and a balustrade, a gilt cap and a vane ----
    const [tx, tz] = U(0, 0), sq = w => rect(tx, tz, w, w, ROT), cube = (w, y0, y1, c = TOWER, o = {}) => k.box(tx, tz, w, w, y0, y1, c, { rot: ROT, ...o });
    const ring = (w, y, h, col) => { const r = tidy(sq(w)); for (let i = 0; i < 4; i++) { const a = r[i], c = r[(i + 1) % 4]; k.wall(a, c, y, y + h, col); } };
    cube(5.6, EAVE, 21.0);
    cube(4.2, 20.9, 26.3);
    cube(2.6, 26.2, 29.6);
    if (lod < 2) {
      k.sweep(sq(5.6), 21.7, PROFILE.cornice, TRIM); k.cap(sq(6.8), 21.82, TOWER);
      k.sweep(sq(4.2), 27.0, PROFILE.cornice, TRIM); k.cap(sq(5.4), 27.12, TOWER);
      k.sweep(sq(2.6), 30.05, PROFILE.cornice, TRIM); k.cap(sq(3.8), 30.17, TOWER);
      // balustrades round the two terraces
      for (const [w, y] of [[6.5, 21.82], [5.1, 27.12]]) {
        const r = tidy(sq(w));
        if (lod) { ring(w, y, .9, TRIM); continue; }
        for (let i = 0; i < 4; i++) {
          const a = r[i], c = r[(i + 1) % 4], L = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.round(L / .34);
          for (let j = 0; j <= n; j++) k.box(a[0] + (c[0] - a[0]) * j / n, a[1] + (c[1] - a[1]) * j / n, .1, .1, y + .1, y + .85, TRIM, { rot: ROT });
          k.box((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, L, .13, y + .85, y + .98, TRIM, { rot: Math.atan2(c[1] - a[1], c[0] - a[0]) });
          k.box(r[i][0], r[i][1], .3, .3, y, y + 1.15, TRIM, { rot: ROT });
        }
      }
      // faces: a pair of round-headed windows on every side of the middle stage, one on the top stage
      const faces = w => { const r = tidy(sq(w)); return [0, 1, 2, 3].map(i => face(k, r[i], r[(i + 1) % 4])); };
      for (const F of faces(4.2)) { for (const t of [-.62, .62]) F.archWin(t, 22.9, .95, 2.9, { glass: GLASS, trim: TRIM, bars: [2, 8], keystone: false, fw: .1 }); F.box(0, 3.0, 22.7, 22.9, 0, .1, TRIM); }
      for (const F of faces(2.6)) F.archWin(0, 28.2, 1.1, 1.4, { glass: GLASS, trim: TRIM, bars: [2, 4], keystone: false, fw: .08 });
      for (const F of faces(5.6)) { if (lod < 1) for (const s of [-1, 1]) F.box(s * 2.6, .4, 15.5, 20.9, 0, .12, TRIM); F.round(0, 19.6, .5, { glass: GLASS, trim: TRIM, fw: .1 }); }
    }
    k.dome(tx, tz, 1.7, 30.17, 1.4, '#e0b648', { metal: true });
    k.cyl(tx, tz, .14, .1, 31.4, 32.2, GOLD, { seg: 6, metal: true });
    k.dome(tx, tz, .28, 32.0, .28, GOLD, { metal: true });
    k.cyl(tx, tz, .05, .02, 32.3, 33.5, '#3a3834', { seg: 5 });
    beam(k, [tx - Math.cos(ROT) * .6, 33.1, tz - Math.sin(ROT) * .6], [tx + Math.cos(ROT) * .6, 33.1, tz + Math.sin(ROT) * .6], .05, GOLD, { metal: true });

    // ---- the Boston Massacre circle in the paving, in front of the east gable ----
    const [rx, rz] = U(W / 2 + 6.2, 0);
    k.cap(Array.from({ length: 28 }, (_, i) => [rx + Math.cos(i / 28 * 6.2832) * 1.75, rz + Math.sin(i / 28 * 6.2832) * 1.75]), .03, '#8f8b84', SURF.GRANITE);
    k.cap(Array.from({ length: 24 }, (_, i) => [rx + Math.cos(i / 24 * 6.2832) * 1.1, rz + Math.sin(i / 24 * 6.2832) * 1.1]), .05, '#6e6a65', SURF.PAVING);
  },
}];
