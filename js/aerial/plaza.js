import { SURF, PROFILE, arch, circle, tidy } from './kit.js';

// Christian Science Plaza, I. M. Pei & Partners with Araldo Cossutta, 1964-73. Sources: the Commons photographs in
// refs/first-church-christ-scientist (Looking-across-the-Reflecting-Pool..., Belvidere Street, Administration
// Building, the 2011 and 2004 aerials) and the MassGIS 2025 overhead photo drawn over our footprints (_tools/topdown.py).
//
// Colonnade Building. The OpenStreetMap footprints give the arcade line (25 piers every 5.42 m, 17 m eaves, 19.2 m roof).
// Measured from the straight-on photograph (about 36 px a metre): piers 3.9 m wide and 9.6 m tall, a plain lintel band to
// 11 m, a ribbon of recessed windows to 13.3 m, and above it a bull-nosed precast fascia 6 m deep that overhangs the
// piers by 1.6 m and ends in a solid abutment. The stone is a warm sand-grey, never white.
const BACK = [[-666.9, 405.7], [-650.3, 414.4], [-648.4, 417.4], [-553.3, 358.2], [-548.8, 365.3], [-543.5, 362.9], [-550, 353], [-570.2, 342.4], [-642.9, 387.9], [-666.6, 402.7]];
const FRONT = [[-675.5, 435], [-671.1, 442], [-548.8, 365.3], [-552.9, 358.8]];
// Frame of the arcade: t runs from the south-west end to the north-east end along the front edge, s is the distance
// back from the front edge, away from the pool.
const F1 = [-671.1, 442], F0 = [-548.8, 365.3];
const LEN = Math.hypot(F0[0] - F1[0], F0[1] - F1[1]);
const E = [(F0[0] - F1[0]) / LEN, (F0[1] - F1[1]) / LEN], NP = [-E[1], E[0]];   // NP points at the pool
const ROT = Math.atan2(E[1], E[0]);
const P = (t, s) => [F1[0] + E[0] * t - NP[0] * s, F1[1] + E[1] * t - NP[1] * s];
const sand = '#b8a58e', sandLit = '#c2b098', sandDark = '#9d8c78', roofGrey = '#8d8a84', dark = '#25282b';
export const CONC = { sand, sandLit, sandDark };

const PIER = { first: 5.1, pitch: 5.42, n: 24, w: 3.0, s0: 1.6, s1: 3.7, h: 9.6 };
const BULLNOSE = [[0, 0], [.9, .08], [1.7, .4], [2.1, 1.0], [2.25, 2.0], [2.2, 3.3], [1.95, 4.6], [1.3, 5.45], [.4, 5.85], [0, 5.9]];

export const plaza = [{
  name: 'Christian Science Colonnade', home: 'backbay', height: 20, outline: [BACK, FRONT], open: true, error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    // The block behind the arcade. Its pool wall is deep-set glass between the piers; the rest is plain office floors.
    const pool = { wall: '#1f1b17', finish: SURF.CONCRETE, glass: '#07090a', refl: .08, bay: 2.71, floor: 3.2, win: [.82, .86], recess: .8, bars: [2, 2] };
    const office = { wall: sand, finish: SURF.CONCRETE, glass: '#33414b', refl: .4, bay: 3.1, floor: 3.9, win: [.62, .5], recess: .35, bars: [1, 0] };
    k.prism(BACK, 0, 19.2, (i, a, b) => {
      const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]);
      return l > 20 && (-d[1] * NP[0] + d[0] * NP[1]) / l > .9 ? pool : office;
    }, { floor: roofGrey, wall: sand, height: .7, finish: SURF.CONCRETE });
    // Soffit over the arcade, the lintel band, the recessed window ribbon and the bull-nosed fascia.
    k.cap([P(0, 0), P(LEN, 0), P(LEN, 8.4), P(0, 8.4)], PIER.h, '#3d352c', SURF.CONCRETE, true);
    k.wall(P(0, PIER.s0), P(LEN, PIER.s0), PIER.h, 11, sandLit);
    k.wall(P(0, 2.4), P(LEN, 2.4), 11, 13.3, { wall: sand, finish: SURF.CONCRETE, glass: '#2f3b43', refl: .45, bay: PIER.pitch / 2, floor: 2.3, win: [.62, .8], recess: .35, bars: [1, 0] });
    k.cap(FRONT, 19.2, roofGrey);
    if (mid) k.sweep([P(0, 2.4), P(LEN, 2.4)], 13.3, BULLNOSE, sand, { finish: SURF.CONCRETE, closed: false });
    else k.wall(P(0, .4), P(LEN, .4), 13.3, 19.2, sand);
    if (mid) k.sweep([P(0, 1.6), P(LEN, 1.6)], 9.6, PROFILE.band, sandLit, { finish: SURF.CONCRETE, closed: false });
    // Piers: free-standing square blocks 2.1 m deep and 3 m wide with 2.4 m open bays between them. In each bay a round-headed door in the
    // recessed wall behind, with a globe lamp on a bracket.
    for (let i = 0; i <= PIER.n; i++) {
      const t = PIER.first + i * PIER.pitch, [x, z] = P(t, (PIER.s0 + PIER.s1) / 2);
      k.box(x, z, PIER.w, PIER.s1 - PIER.s0, 0, PIER.h, i % 2 ? sandLit : '#cdbba2', { rot: ROT, finish: SURF.CONCRETE });
      if (i === PIER.n || !near) continue;
      const tc = t + PIER.pitch / 2, [dx, dz] = P(tc, 8.3);
      arch(k, dx, 0, dz, 1.3, 3.0, NP, '#1b1e21', { finish: 0 });
      const [lx, lz] = P(tc + 1.05, 8.1);
      k.cyl(lx, lz, .24, .24, 3.2, 3.7, '#e8e6df', { seg: 8 });
    }
    // The abutments at both ends, with the fascia carried round them.
    for (const t of [1.3, LEN - 1.3]) {
      const [x, z] = P(t, 4.2);
      k.box(x, z, 2.6, 8.4, 0, 19.2, sand, { rot: ROT, finish: SURF.CONCRETE });
    }
  },
}];

// Administration Building: 26 floors of tan board-formed concrete. The long faces are a deep-set square grid of windows
// (about 0.9 m back) held between blank pylons at both ends; the narrow ends are blank; a solid band closes the top.
// Footprint: OpenStreetMap building 5 in backbay-data (slab 47 x 20 m, long axis north-east), 102 m by its tag.
const ADMIN = [[-565.7, 470.3], [-570, 465.8], [-568, 459.5], [-566.5, 458.5], [-571, 451], [-529.5, 427.6], [-523.8, 431.7], [-525.6, 439.2], [-527.6, 440.4], [-523.4, 447.5], [-564.4, 470.5]];
const tan = '#9b9181', tanLit = '#a69c8c', tanDark = '#867c6f';
export const adminBuilding = [{
  name: 'Christian Science Administration Building', home: 'backbay', height: 102, wide: true, outline: [ADMIN], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    // egg-crate: square bays 3.1 m wide, the glass set 1.1 m back behind heavy concrete frames
    const grid = { wall: tan, finish: SURF.CONCRETE, glass: '#0c1013', refl: .22, bay: 3.1, floor: 3.9, win: [.7, .76], recess: 1.1, bars: [2, 2] };
    const blank = { wall: tan, finish: SURF.CONCRETE, blank: true };
    const top = 98;
    k.prism(ADMIN, 0, 4, blank, tanDark);
    k.prism(ADMIN, 4, top, (i, a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 24 ? grid : blank, tanDark);
    k.prism(ADMIN, top, 102, blank, tanDark);
    k.cap(ADMIN, 102, tanDark);
    if (mid) { k.sweep(tidy(ADMIN), 102, PROFILE.cornice, tanLit, { finish: SURF.CONCRETE }); k.sweep(tidy(ADMIN), top, PROFILE.band, tanLit, { finish: SURF.CONCRETE }); k.sweep(tidy(ADMIN), 4, PROFILE.band, tanLit, { finish: SURF.CONCRETE }); }
    // two blank pylons stand proud of the grid at the ends of each long face; the one at the north-east end carries the tall lit slot
    const r = tidy(ADMIN);
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 24) continue;
      const u = [dx / L, dz / L], n = [-u[1], u[0]], rot = Math.atan2(u[1], u[0]);
      k.fins(a,b,4,top,{every:3.1,w:.48,out:.64,colour:tanLit,finish:SURF.CONCRETE});
      for (const t of [3.2, L - 3.2]) k.box(a[0] + u[0] * t + n[0] * .55, a[1] + u[1] * t + n[1] * .55, 6.4, 1.1, 0, top, tanLit, { rot, finish: SURF.CONCRETE });
      if (n[1] > 0 && mid) { const t = L - 3.2; k.box(a[0] + u[0] * t + n[0] * 1.15, a[1] + u[1] * t + n[1] * 1.15, .55, .12, 4, 96, '#f0c964', { rot }); }
    }
  },
}];

// The Reflecting Pool (204 x 33 m) gets its stone coping, and the circular fountain at the north-east end its basin.
const POOL = [[-728.1, 537.1], [-554.7, 428.5], [-571.9, 401.0], [-745.4, 509.3]];
const FOUNTAIN = [-533.5, 391.5];
export const reflectingPool = [{
  name: 'Christian Science Reflecting Pool', home: 'backbay', height: 3, wide: true, outline: [POOL, circle(...FOUNTAIN, 21, 24)], open: true, error: [.1, .6, 2],
  build(k) {
    const stone = '#cfc4b0', stoneDark = '#b3a690', water = '#2f4a5f';
    k.sweep(POOL, 0, [[0, -.2], [0, .3], [-.45, .3], [-.45, .12]], stone, { finish: SURF.GRANITE });
    k.sweep(POOL, 0, [[.45, 0], [.45, .22], [.0, .3], [.0, 0]], stoneDark, { finish: SURF.GRANITE });
    const [fx, fz] = FOUNTAIN, basin = circle(fx, fz, 14.2, 40).reverse();   // reversed: a sweep's outward side is to the left of travel
    k.cap(basin, .2, water, 0);
    k.sweep(basin, 0, [[0, -.2], [0, .55], [1.1, .55], [1.1, .3], [1.6, .3], [1.6, 0]], stone, { finish: SURF.GRANITE });
    if (k.lod < 2) {
      k.cap(circle(fx, fz, 5.2, 24), .5, stoneDark, SURF.GRANITE);
      k.cyl(fx, fz, 5.2, 5.2, .2, .55, stoneDark, { seg: 24 });
      for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI; k.cyl(fx + Math.cos(a) * 8.4, fz + Math.sin(a) * 8.4, .12, .05, .2, 1.4, '#e6eef2', { seg: 5 }); }
    }
  },
}];

// Plaza paving. The ground under the whole map is one brick; the real plaza is pale concrete pavers in a grid with granite bands
// (photos pair-A, pair-E). Laid as flat bands 6 cm over the brick, only where the plaza is: round the pool, round the fountain
// and on the apron in front of the church. No building is removed (`bare`).
export const pavers = [{
  name: 'Christian Science Plaza paving', home: 'backbay', height: 1, bare: true, open: true, outline: [POOL, circle(...FOUNTAIN, 26, 24), circle(-757, 454, 36, 24)], error: [.1, .6, 2],
  build(k) {
    const Y = .06, pale = '#cbc0af', pink = '#c7b0a1', granite = '#98928a';
    const flat = (w0, w1) => [[w0, 0], [w1, 0], [w1, .02], [w0, .02]];
    // beside the coping: 6 m of pale concrete, a granite course, then 8 m of paler pavers
    k.sweep(POOL, Y, flat(0, 6), pale, { finish: SURF.PAVING });
    k.sweep(POOL, Y, flat(6, 6.7), granite, { finish: SURF.GRANITE });
    k.sweep(POOL, Y, flat(6.7, 14), pink, { finish: SURF.PAVING });
    // the fountain: a ring of pale pavers with a granite course
    const ring = r => circle(...FOUNTAIN, r, 48).reverse();
    k.sweep(ring(15.9), Y, flat(0, 7), pale, { finish: SURF.PAVING });
    k.sweep(ring(22.9), Y, flat(0, .7), granite, { finish: SURF.GRANITE });
    // the apron round the portico
    const apron = circle(-757, 454, 34, 40).reverse();
    k.sweep(apron, Y, flat(-20, 0), pale, { finish: SURF.PAVING });
    k.sweep(apron, Y, flat(-.7, 0), granite, { finish: SURF.GRANITE });
  },
}];
