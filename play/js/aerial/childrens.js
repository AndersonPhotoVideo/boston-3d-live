import { SURF, PROFILE, tidy, centre, inside, beam } from './kit.js';

// Boston Children's Museum, 308 Congress Street, Fort Point Channel: a six-storey red-brick wool warehouse (1889) with a glass-and-zinc
// front built on its harbour side (the 2007 Gund Partnership addition): a three-storey glass wall behind a grey zinc portal frame,
// an orange entrance canopy and a yellow steel tower on the roof. Footprint: OpenStreetMap way 29660099 (113 x 19 m), checked against the
// City of Boston 3D model (BOS-D0O4Q-Y0KIC-G8K35: brick roof 23.2 m, front addition roof 14.1 m, tower to 31 m) and the MassGIS 2025 aerial.
// The glass front is drawn along the west face, between the south end and 60 m up it; photographs in _review/seaport/refs/children.
const RING = [[-338.6, -225.9], [-317.3, -262.1], [-308.7, -256.9], [-304.1, -254.1], [-357.7, -153.9], [-365.2, -160.3], [-372.6, -166.7], [-360.9, -187.2], [-341.7, -221.1], [-348.7, -225.1], [-345.9, -230.0]];
const G0 = [-372.6, -166.7], U = [.494, -.869], W = [-.869, -.494];     // south-west corner, up the west face, out from it (west)
const at = (s, d) => [G0[0] + U[0] * s + W[0] * d, G0[1] + U[1] * s + W[1] * d];
const P3 = (s, d, y) => { const [x, z] = at(s, d); return [x, y, z]; };
const ROT = Math.atan2(U[1], U[0]);
const GLASS_D = 3.8, PIER_D = 7.2;
const ADD = [at(5, 0), at(44, 0), at(44, 8.2), at(5, 8.2)], LOW_A = [at(44, 0), at(62, 0), at(62, 6), at(44, 6)], LOW_B = [at(62, -5), at(100, -5), at(100, 1), at(62, 1)];
const BRICK_H = 22.9, FRONT_H = 14.1;
const brick = '#8d4e40', zinc = '#6c767d', zincDark = '#4f585e', orange = '#d58a2c', yellow = '#f0b400';
const brickSpec = { wall: brick, finish: SURF.BRICK, glass: '#2a323a', refl: .3, bay: 3.6, floor: 3.82, win: [.42, .64], recess: .32, bars: [2, 3] };
const frontSpec = { wall: '#5d6870', glass: '#26323a', refl: .4, bay: 2.9, floor: 4.7, win: [.92, .88], recess: .2, bars: [2, 1] };

export const childrens = [{
  name: "Boston Children's Museum", home: 'seaport', wide: true, anchor: at(33, 4), height: 24, outline: [RING, ADD, LOW_A, LOW_B], error: [.2, 1, 3.5],
  build(k) {
    const lod = k.lod, ring = tidy(RING), mid = centre(ring);
    // ---- the brick warehouse ----
    k.prism(ring, 0, BRICK_H, lod > 1 ? brick : brickSpec, false);
    k.roof(ring, BRICK_H, { floor: '#6b6966', wall: brick, height: .9, thick: .4, finish: SURF.BRICK, coping: '#b5a893' });
    if (lod < 2) k.sweep(ring, BRICK_H - .1, PROFILE.cornice, '#a56b58', { finish: SURF.BRICK });
    // dormers set back from both long parapets, rooftop plant in the middle
    if (lod < 2) {
      const a = [-304.1, -254.1], b = [-357.7, -153.9], L = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], nrm = [-e[1], e[0]];
      const rot = Math.atan2(e[1], e[0]);
      for (let s = 6; s < L - 5; s += 7.3) for (const d of [2.4, 15.5]) {
        const x = a[0] + e[0] * s + nrm[0] * d * (inside([a[0] + e[0] * s + nrm[0] * 8, a[1] + e[1] * s + nrm[1] * 8], ring) ? 1 : -1), z = a[1] + e[1] * s + nrm[1] * d * (inside([a[0] + e[0] * s + nrm[0] * 8, a[1] + e[1] * s + nrm[1] * 8], ring) ? 1 : -1);
        if (!inside([x, z], ring)) continue;
        k.box(x, z, 1.9, 1.7, BRICK_H, BRICK_H + 1.9, brick, { rot, finish: SURF.BRICK });
        if (lod < 1) k.pitched([[x - .95, z - .85], [x + .95, z - .85], [x + .95, z + .85], [x - .95, z + .85]].map(p => rotAbout(p, [x, z], rot)), BRICK_H + 1.9, BRICK_H + 3, '#4c4f55', { hip: 0, gable: brick, gableFinish: SURF.BRICK, eaves: .15 });
      }
      for (const [s, d] of [[32, 8.5], [62, 8.5], [92, 8.5]]) {
        const x = a[0] + e[0] * s + nrm[0] * d * (inside([a[0] + e[0] * s + nrm[0] * 8, a[1] + e[1] * s + nrm[1] * 8], ring) ? 1 : -1), z = a[1] + e[1] * s + nrm[1] * d * (inside([a[0] + e[0] * s + nrm[0] * 8, a[1] + e[1] * s + nrm[1] * 8], ring) ? 1 : -1);
        if (inside([x, z], ring)) k.box(x, z, 5.5, 4, BRICK_H, BRICK_H + 3.4, '#9a9a96', { rot });
      }
    }

    // ---- the 2007 front on the harbour side, from the south end: glass lobby, three-storey zinc portal, low zinc block ----
    // (layout read off Boston_Children_s_Museum_54960643491_.jpg: portal 32 m long and 14 m high, the low block 9.6 m, orange panels)
    const flat = '#48535a', glassSpec = lod > 1 ? '#3b4a52' : frontSpec;
    // glass lobby at the south end, against the brick
    const lob = [at(5, 0), at(14, 0), at(14, 6.5), at(5, 6.5)];
    k.wall(at(5, 6.5), at(14, 6.5), 0, 13.6, glassSpec);
    k.wall(at(14, 6.5), at(14, 0), 0, 13.6, glassSpec);
    k.wall(at(5, 0), at(5, 6.5), 0, 13.6, glassSpec);
    k.roof(lob, 13.6, { floor: '#7b7e7f', wall: zincDark, height: .4, thick: .3 });
    // the portal: glass wall set back behind a row of zinc piers and a deep zinc beam that carries the lettering
    k.wall(at(44, GLASS_D), at(14, GLASS_D), 0, FRONT_H, glassSpec);
    k.wall(at(14, GLASS_D), at(14, 0), 0, FRONT_H, flat);
    k.wall(at(44, 0), at(44, GLASS_D), 0, FRONT_H, flat);
    k.roof([at(14, 0), at(44, 0), at(44, GLASS_D), at(14, GLASS_D)], FRONT_H, { floor: '#7b7e7f', wall: zincDark, height: .45, thick: .3 });
    const piers = [15, 24, 33, 43];
    for (const sp of piers) {
      k.box(...at(sp, PIER_D), 1.5, 1.7, 0, FRONT_H + 1.3, zinc, { rot: ROT });
      k.box(...at(sp, (PIER_D + GLASS_D) / 2), .9, PIER_D - GLASS_D, FRONT_H - .9, FRONT_H + .8, zinc, { rot: ROT });
    }
    k.box(...at(29, PIER_D), 29 + 1.5, 1.0, FRONT_H - .7, FRONT_H + 1.4, zinc, { rot: ROT });
    // low zinc block with orange louvre panels running north (the part behind the portal's north end)
    const lowA = [at(44, 0), at(62, 0), at(62, 6), at(44, 6)], lowB = [at(62, -5), at(100, -5), at(100, 1), at(62, 1)];
    for (const [r, d0, d1] of [[lowA, 0, 6], [lowB, -5, 1]]) {
      const sa = r === lowA ? 44 : 62, sb = r === lowA ? 62 : 100;
      k.wall(at(sb, d1), at(sa, d1), 0, 4.6, glassSpec);
      k.wall(at(sb, d1), at(sa, d1), 4.6, 9.6, flat);
      k.wall(at(sa, d1), at(sa, d0), 0, 9.6, flat); k.wall(at(sb, d0), at(sb, d1), 0, 9.6, flat);
      k.roof(r, 9.6, { floor: '#6e6f6e', wall: zincDark, height: .35, thick: .25 });
      if (lod < 2) for (let sp = sa + 2; sp < sb - 2.5; sp += 5.2) k.box(...at(sp + 1.2, d1 + .12), 2.4, .16, 5.2, 9.2, orange, { rot: ROT });
    }
    // orange entrance canopy and the museum name
    k.box(...at(39.5, 5.2), 7.8, 3.6, 4.4, 6.4, orange, { rot: ROT });
    if (lod < 2) {
      const nm = (c, w, h, col, fs) => { c.fillStyle = col; c.font = `bold ${Math.round(h * fs)}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("BOSTON CHILDREN'S MUSEUM", w / 2, h / 2 + 2); };
      const e = at(39.5, 7.03);
      k.sign(e[0], 5.4, e[1], 7.4, 1.0, W, (c, w, h) => nm(c, w, h, '#ffffff', .62), { glow: .25, px: 1024 });
      const x = at(28.5, PIER_D + .56);
      k.sign(x[0], FRONT_H + .45, x[1], 27, 1.3, W, (c, w, h) => nm(c, w, h, '#454e53', .76), { glow: .15, px: 2048 });
    }
    // the yellow steel tower with its figure, standing on the low block's roof just north of the portal
    const TX = at(51, 3);
    const T0 = 9.6, T1 = 17.6;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box(TX[0] + (U[0] * i + W[0] * j) * 1.7, TX[1] + (U[1] * i + W[1] * j) * 1.7, .35, .35, T0, T1, yellow, { rot: ROT, metal: true });
    if (lod < 2) {
      for (const y of [T0 + 3.4, T1 - .25]) k.box(...TX, 3.8, 3.8, y, y + .25, yellow, { rot: ROT, metal: true });
      if (lod < 1) for (const y of [T0, T0 + 3.7]) for (const [i, j, i2, j2] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) {
        const p = (ii, jj, yy) => [TX[0] + (U[0] * ii + W[0] * jj) * 1.7, yy, TX[1] + (U[1] * ii + W[1] * jj) * 1.7];
        beam(k, p(i, j, y), p(i2, j2, y + 3.7), .12, yellow, { metal: true });
      }
      k.box(TX[0], TX[1], 2.2, 1.4, T1, T1 + 2.1, '#2e5ea8', { rot: ROT });       // the figure's body
      k.cyl(TX[0], TX[1], .8, .8, T1 + 2.1, T1 + 3.1, '#f4e3c4', { seg: 10 });
    }
  },
}];

function rotAbout(p, c, a) { const co = Math.cos(a), si = Math.sin(a), x = p[0] - c[0], z = p[1] - c[1]; return [c[0] + x * co - z * si, c[1] + x * si + z * co]; }
