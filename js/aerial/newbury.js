import { SURF, PROFILE, tidy, rect } from './kit.js';
import { Frame, wall, shape, lancet, rose, gable, roof, lean, buttress, pinnacle, spire, pointed, round, mottle, cross, tracery } from './stonework.js';

// Landmarks on Newbury Street, Back Bay. The map had each as a plain brick block.
// Sources: Wikimedia Commons photographs kept in refs/church-of-the-covenant, refs/emmanuel-church and
// refs/exeter-street-theatre (credits in SOURCES.txt there); MassGIS 2025 overhead photograph for the roofs;
// OpenStreetMap footprints. Each building is drawn in its own frame (see stonework.js): u east along
// Newbury, n north, y up, turned to the street's bearing.
const rough = c => ({ wall: c, blank: true, finish: SURF.RUSTIC });
const dressed = c => ({ wall: c, blank: true, finish: SURF.ASHLAR });

// ---------------------------------------------------------------------------------------------
// Church of the Covenant, 67 Newbury Street at Berkeley (Richard Upjohn, 1865-67; Tiffany windows).
// Gothic Revival in rock-faced Roxbury conglomerate with brownstone dressings. The tower stands at the
// south-east corner and carries a 72 m stone spire. Nave along the street (ridge east-west), a transept
// gable and a low west gable facing Newbury, the three-arched porch on Berkeley Street.
const COVENANT = [[346.9, -133.6], [357.4, -134.3], [357.7, -129.2], [392.6, -131.4], [394.1, -109.3], [390.1, -108.5], [348.7, -106.4]];
const cv = { stone: '#80705b', quoin: '#7b6050', buff: '#a9957a', slate: '#4a5056', copper: '#6e9582', dark: '#24272c', blue: '#27385a', column: '#9a6c5c' };

export const covenant = {
  name: 'Church of the Covenant', home: 'backbay', wide: true, anchor: [388.9, -111.6], height: 74, outline: [COVENANT], error: [.2, 1, 3.5],
  build(k) {
    const F = new Frame([348.7, -106.4], -2.9), near = k.lod === 0, mid = k.lod < 2;
    const S = rough(cv.stone), QN = dressed(cv.quoin);
    const eave = 14, ridge = 26, NAVE = { u0: 0, u1: 42.5, n0: 3.5, n1: 22.7 }, TRAN = { u0: 8.75, u1: 24.25 };
    const win = o => ({ stone: cv.buff, glass: cv.blue, ...o });
    // ---- Nave, north wall, east gable, roof
    wall(F, k, 'N', 0, 42.5, 22.7, 0, eave, S);
    wall(F, k, 'E', 3.5, 22.7, 42.5, 0, eave, S);
    gable(F, k, 'E', 3.5, 22.7, 42.5, eave, eave, ridge, cv.stone, SURF.RUSTIC);
    wall(F, k, 'S', 24.25, 36.2, 3.5, 7.2, eave, S);
    roof(F, k, { ...NAVE, ridge: 'u', yEave: eave, yRidge: ridge, colour: cv.slate });
    // ---- Transept: gable on Newbury and another on the north side
    wall(F, k, 'S', TRAN.u0, TRAN.u1, 0, 0, eave, S);
    gable(F, k, 'S', TRAN.u0, TRAN.u1, 0, eave, eave, 24.5, cv.stone, SURF.RUSTIC);
    gable(F, k, 'N', TRAN.u0, TRAN.u1, 22.7, eave, eave, 24.5, cv.stone, SURF.RUSTIC);
    roof(F, k, { u0: TRAN.u0, u1: TRAN.u1, n0: 0, n1: 22.7, ridge: 'n', yEave: eave, yRidge: 24.5, colour: cv.slate });
    // ---- Low west gable facing Newbury
    wall(F, k, 'S', 0, 8.75, 0, 0, 8.5, S);
    gable(F, k, 'S', 0, 8.75, 0, 8.5, 8.5, 14.5, cv.stone, SURF.RUSTIC);
    roof(F, k, { u0: 0, u1: 8.75, n0: 0, n1: 13, ridge: 'n', yEave: 8.5, yRidge: 14.5, colour: cv.slate });
    wall(F, k, 'W', 0, 27.3, 0, 0, 14, S);
    // ---- North wing behind (parish rooms), flat roof
    F.box(k, 0, 10.1, 22.7, 27.3, 0, 10.5, cv.stone, { finish: SURF.RUSTIC });
    wall(F, k, 'N', 0, 10.1, 27.3, 0, 10.5, S);
    wall(F, k, 'E', 22.7, 27.3, 10.1, 0, 10.5, S);
    k.cap(F.ring([[0, 22.7], [10.1, 22.7], [10.1, 27.3], [0, 27.3]]), 10.5, cv.slate, SURF.SLATE);
    // ---- South aisle between transept and tower: wall, lean-to roof
    wall(F, k, 'S', 24.25, 36.2, 0, 0, 7.2, S);
    lean(F, k, { u0: 24.25, u1: 36.2, n0: 0, n1: 3.5, y0: 7.2, y1: 10.4, colour: cv.slate });
    // ---- Tower and spire
    tower(F, k, near, mid);
    // ---- Porch across the east front
    porch(F, k, near, mid);
    if (!mid) return;
    // ---- Eaves and string courses
    for (const [side, c0, c1, c] of [['N', 0, 42.5, 22.7], ['S', 24.25, 36.2, 0]]) void side;
    k.sweep(F.ring([[0, 22.7], [42.5, 22.7]]), eave, PROFILE.band, cv.buff, { finish: SURF.ASHLAR, closed: false });
    k.sweep(F.ring([[24.25, 0], [36.2, 0]]), 7.2, PROFILE.band, cv.buff, { finish: SURF.ASHLAR, closed: false });
    // copper edge to the slate where the roofs meet the walls
    k.sweep(F.ring([[-.35, 3.5 - .35], [42.85, 3.5 - .35]]), eave - .1, [[0, -.12], [.05, -.12], [.05, .02], [0, .02]], cv.copper, { closed: false });
    // ---- Windows
    // Transept front: pair of tall lancets over a plain base, wheel window in the gable.
    for (const c of [14.1, 18.9]) lancet(F, k, 'S', c, 0, 5, 2.6, 10, win({ lights: 2 }));
    rose(F, k, 'S', 16.5, 0, 19, 1.9, { stone: cv.buff, glass: cv.blue });
    lancet(F, k, 'S', 11.2, 0, 1.7, 1.5, 3.6, win({}));
    lancet(F, k, 'S', 21.8, 0, 1.7, 1.5, 3.6, win({}));
    for (const c of [16.5]) lancet(F, k, 'S', c, 0, 1.0, 1.3, 2.4, win({ glass: cv.dark }));
    // West gable
    for (const c of [2.2, 6.55]) lancet(F, k, 'S', c, 0, 2.2, 1.7, 5.4, win({}));
    rose(F, k, 'S', 4.375, 0, 11.2, .75, { stone: cv.buff, glass: cv.blue });
    // Aisle windows, clerestory
    for (const c of [26.5, 29.3, 32.0, 34.7]) lancet(F, k, 'S', c, 0, 1.6, 1.5, 4.6, win({}));
    for (const c of [27, 30, 33]) lancet(F, k, 'S', c, 3.5, 10.9, 1.2, 2.9, win({}));
    // North wall
    for (let c = 11.4; c < 41; c += 4.6) lancet(F, k, 'N', c, 22.7, 3, 1.9, 8.6, win({}));
    for (const c of [16.5]) rose(F, k, 'N', c, 22.7, 19, 1.9, { stone: cv.buff, glass: cv.blue });
    for (const c of [14.1, 18.9]) lancet(F, k, 'N', c, 22.7, 5, 2.6, 10, win({ lights: 2 }));
    // East gable: two lancets and a wheel above the porch
    for (const c of [13.7, 18.3]) lancet(F, k, 'E', c, 42.5, 8.2, 2.4, 9.5, win({}));
    rose(F, k, 'E', 16, 42.5, 20.6, 1.7, { stone: cv.buff, glass: cv.blue });
    // ---- Buttresses along the north wall and the aisle
    for (let c = 9; c <= 41; c += 4.6) buttress(F, k, 'N', c, 22.7, .9, 1.1, 0, 12.5, cv.quoin, { steps: near ? 3 : 1 });
    for (const c of [24.25, 28, 31.5, 35.5]) buttress(F, k, 'S', c, 0, .8, .9, 0, 7, cv.quoin, { steps: near ? 2 : 1 });
    for (const c of [8.75, 24.25]) buttress(F, k, 'S', c, 0, 1.0, 1.1, 0, 14, cv.quoin, { steps: near ? 3 : 1 });
    for (const u of [0, 8.75]) { void u; }
    // ---- Pinnacled buttresses at the gable corners
    if (mid) {
      for (const [u, n] of [[8.75, -.5], [24.25, -.5], [8.75, 23.2], [24.25, 23.2]]) pinnacle(F, k, u, n, 1.4, eave - 1, eave + 4.5, eave + 8.4, cv.quoin, { tipColour: cv.stone });
      for (const n of [3.5 - .6, 22.7 + .5]) pinnacle(F, k, 42.9, n, 1.3, eave - 1, eave + 3.5, eave + 7.2, cv.quoin, { tipColour: cv.stone });
    }
    // ---- Gable finials
    for (const [u, n, y] of [[16.5, -.15, 24.5], [16.5, 22.85, 24.5], [4.375, -.15, 14.5], [42.65, 13.1, 26]]) k.cyl(...F.xz(u, n), .18, .06, y, y + 1.5, cv.buff, { seg: 6 });
  },
};

function tower(F, k, near, mid) {
  // Measured from the Commons corner photograph: the belfry ends about 60 % of the way up, four corner
  // pinnacles stand round the foot of a slender needle that is little more than half the belfry's width.
  const cu = 40.7, cn = 4.5, half = [4.6, 4.2, 3.9], ys = [0, 16, 28, 40], TIP = 72.5, SW = 5.4;
  const sq = (h) => F.ring([[cu - h, cn - h], [cu + h, cn - h], [cu + h, cn + h], [cu - h, cn + h]]);
  const S = rough(cv.stone), top = ys[3];
  k.prism(sq(half[0]), ys[0], ys[1], S, false);
  k.prism(sq(half[1]), ys[1], ys[2], S, false);
  k.prism(sq(half[2]), ys[2], ys[3], { wall: cv.stone, blank: true, finish: SURF.ASHLAR }, false);
  // Weathered set-offs where the tower narrows
  for (const [y, a, b] of [[ys[1], half[0], half[1]], [ys[2], half[1], half[2]]]) k.loft(tidy(sq(a)), y - .9, tidy(sq(b)), y, cv.buff, SURF.ASHLAR);
  // Belfry parapet and the ledge round the foot of the spire
  k.cap(sq(half[2] + .05), top, cv.slate, SURF.SLATE);
  const sp = (colours) => spire(F, k, cu, cn, SW, top, TIP, colours);
  if (!mid) { sp([cv.stone]); return; }
  for (const y of [8, 22, 26.5, 30.5]) k.sweep(sq(y < ys[1] ? half[0] : y < ys[2] ? half[1] : half[2]), y, PROFILE.band, cv.buff, { finish: SURF.ASHLAR });
  k.sweep(sq(half[2]), top, PROFILE.cornice, cv.buff, { finish: SURF.ASHLAR });
  // Corner buttresses, stepped, on the three exposed corners
  for (const [su, sn] of [[1, -1], [-1, -1], [1, 1]]) {
    const u = cu + su * (half[0] - .1), n = cn + sn * (half[0] - .1);
    for (const [w, y0, y1] of [[1.7, 0, 8], [1.4, 8, 15], [1.1, 15, 22]]) F.box(k, u - w / 2, u + w / 2, n - w / 2, n + w / 2, y0, y1, cv.quoin, { finish: SURF.ASHLAR });
  }
  // Four tall corner pinnacles standing on the belfry corners
  for (const [su, sn] of [[1, -1], [-1, -1], [1, 1], [-1, 1]]) pinnacle(F, k, cu + su * (half[2] - .55), cn + sn * (half[2] - .55), 1.2, top, top + 6.5, top + 13.5, cv.stone, { tipColour: cv.copper });
  if (near) for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const edge = half[2] - .55;
    for (const d of [-1,1]) {
      const u = cu + i*(edge - (d<0 ? 1 : 0)), n = cn + j*(edge - (d>0 ? 1 : 0));
      pinnacle(F,k,u,n,.54,top-.8,top+3.6,top+7.4,cv.buff,{tipColour:cv.stone});
    }
    for (const y of [top+1,top+4.9,top+6.4]) {
      const u = cu+i*edge, n = cn+j*edge;
      F.box(k,u-.72,u+.72,n-.72,n+.72,y,y+.22,cv.buff);
    }
  }
  // Belfry: a pair of very tall open lancets on each face under steep gabled hoods; a blind arcade below
  const side = (s, c, at) => {
    for (const d of [-1.05, 1.05]) lancet(F, k, s, c + d, at, top - 11.2, 1.3, 8.9, { stone: cv.buff, glass: cv.dark, lights: 1, jamb: .22 });
    gable(F, k, s, c - 2.2, c + 2.2, at, top - 1.6, top - 1.6, top + 2.2, cv.buff, SURF.ASHLAR);
    if (near) for (let i = -3; i <= 3; i++) shape(F, k, s, c + i * .95, at, pointed(.62, 1.15, 3).map(([t, y]) => [t, y + top - 13.8]), cv.dark, { off: .08 });
  };
  const bh = half[2];
  side('S', cu, cn - bh); side('N', cu, cn + bh); side('E', cn, cu + bh); side('W', cn, cu - bh);
  // Slits and the south doorway
  for (const [s, c, at] of [['S', cu - 2, cn - half[0]], ['S', cu + 2, cn - half[0]], ['E', cn - 2, cu + half[0]], ['E', cn + 2, cu + half[0]]]) lancet(F, k, s, c, at, 9, .6, 3.2, { stone: cv.buff, glass: cv.dark, lights: 1, jamb: .18 });
  lancet(F, k, 'S', cu, cn - half[0], 18, .6, 3, { stone: cv.buff, glass: cv.dark, lights: 1, jamb: .18 });
  lancet(F, k, 'E', cn, cu + half[1], 18, .6, 3, { stone: cv.buff, glass: cv.dark, lights: 1, jamb: .18 });
  // Doorway: pointed arch with a gabled hood in buff stone
  lancet(F, k, 'S', cu - 1.1, cn - half[0], 0, 2.5, 5.2, { stone: cv.buff, glass: '#1b1917', lights: 1, jamb: .45 });
  gable(F, k, 'S', cu - 3.2, cu + 1.0, cn - half[0] - .3, 6.6, 6.6, 9.4, cv.buff, SURF.ASHLAR);
  // The spire: four faces in bands of stone, a gabled lucarne low on each face, collar bands, an iron cross
  sp([cv.stone, '#76664f']);
  const face = y => SW / 2 * (1 - (y - top) / (TIP - top));
  if (near) {
    for (const [s, sg, ax] of [['S', -1, 'n'], ['N', 1, 'n'], ['E', 1, 'u'], ['W', -1, 'u']]) {
      const out = face(top + 3.4) + .4, inn = face(top + 8) - .3, c = ax === 'n' ? cu : cn, o0 = (ax === 'n' ? cn : cu);
      const a = o0 + sg * out, b = o0 + sg * inn;
      const lo = Math.min(a, b), hi = Math.max(a, b);
      if (ax === 'n') F.box(k, c - .6, c + .6, lo, hi, top + 2.6, top + 8, cv.buff, { finish: SURF.ASHLAR });
      else F.box(k, lo, hi, c - .6, c + .6, top + 2.6, top + 8, cv.buff, { finish: SURF.ASHLAR });
      lancet(F, k, s, c, a, top + 3.2, .5, 3.0, { stone: cv.stone, glass: cv.dark, lights: 1, jamb: .14 });
      gable(F, k, s, c - .75, c + .75, a, top + 8, top + 8, top + 10.6, cv.buff, SURF.ASHLAR);
    }
    for (const y of [top + 14, top + 21]) k.sweep(rect2(F, cu, cn, face(y) * 2 + .2), y, [[0, -.15], [.18, -.15], [.18, .12], [0, .12]], cv.buff, { finish: SURF.ASHLAR });
  }
  k.cyl(...F.xz(cu, cn), .2, .05, TIP - 1.5, TIP + 1.5, '#2e2d2b', { seg: 6, metal: true });
  k.box(...F.xz(cu, cn), 1.1, .1, TIP - .6, TIP - .45, '#2e2d2b', { rot: F.rot, metal: true });
}
const rect2 = (F, u, n, w) => F.ring([[u - w / 2, n - w / 2], [u + w / 2, n - w / 2], [u + w / 2, n + w / 2], [u - w / 2, n + w / 2]]);

function porch(F, k, near, mid) {
  const u0 = 42.5, u1 = 45.2, n0 = 9.6, n1 = 22.3, hy = 5.8;
  // piers and front wall with three pointed openings; each opening has a steep gablet over it
  const centres = [12.3, 16.0, 19.7];
  wall(F, k, 'E', n0, n1, u1, 0, hy, { wall: cv.quoin, blank: true, finish: SURF.ASHLAR });
  wall(F, k, 'S', u0, u1, n0, 0, hy, { wall: cv.quoin, blank: true, finish: SURF.ASHLAR });
  wall(F, k, 'N', u0, u1, n1, 0, hy, { wall: cv.quoin, blank: true, finish: SURF.ASHLAR });
  lean(F, k, { u0, u1, n0, n1, y0: hy, y1: hy + .1, colour: cv.slate, axis: 'u' });
  k.cap(F.ring([[u0, n0], [u1, n0], [u1, n1], [u0, n1]]), hy + .05, cv.slate, SURF.SLATE);
  if (!mid) return;
  for (const c of centres) {
    shape(F, k, 'E', c, u1, pointed(3.0, 4.6).map(([t, y]) => [t, y + 0.3]), '#2a2724', { off: .06 });
    shape(F, k, 'E', c, u1, pointed(3.7, 5.2).map(([t, y]) => [t, y + .15]), cv.buff, { finish: SURF.ASHLAR, off: .03 });
    gable(F, k, 'E', c - 1.9, c + 1.9, u1 + .1, hy - .4, hy + .1, hy + 3.4, cv.buff, SURF.ASHLAR);
    if (near) F.box(k, u1 - .55, u1 + .35, c - .1, c + .1, hy + 3.3, hy + 3.9, cv.buff, { finish: SURF.ASHLAR });
  }
  if (near) for (const c of [n0 + .35, 14.15, 17.85, n1 - .35]) k.cyl(...F.xz(u1 - .2, c), .28, .26, 0, 3.4, cv.column, { seg: 10 });
}

// ---------------------------------------------------------------------------------------------
// Emmanuel Church, 15 Newbury Street (Alexander Esty, 1861-62; Leslie Lindsey Memorial Chapel by Allen &
// Collens, 1920-24): Gothic Revival in Roxbury puddingstone with buff dressings and a blue-grey slate roof.
// The chapel gable stands on the street at the west end, the nave runs behind low aisles, and a gabled
// porch marks the transept front. A rectory and parish rooms flank it (the map's footprint takes them in).
const EMMANUEL = [[539.3, -120.6], [479.0, -116.0], [476.7, -143.6], [537.1, -148.2]];
const em = { stone: '#9a8c75', trim: '#c7b998', chapel: '#b6ab92', slate: '#5a656e', brick: '#8b6a5a', dark: '#23272b', glass: '#2b394f', door: '#2c211a' };

export const emmanuel = {
  name: 'Emmanuel Church', home: 'backbay', wide: true, anchor: [508, -132], height: 22.5, outline: [EMMANUEL], error: [.2, 1, 3.5],
  build(k) {
    const F = new Frame([479.0, -116.0], -3.6), near = k.lod === 0, mid = k.lod < 2;
    const S = rough(em.stone), T = dressed(em.trim), C = dressed(em.chapel);
    const win = o => ({ stone: em.trim, glass: em.glass, ...o });
    const brick = { wall: em.brick, finish: SURF.BRICK, glass: '#2b333b', refl: .25, bay: 3, floor: 3.4, win: [.5, .62], recess: .3, bars: [1, 0] };
    const AY = 1.5, NW = 7, eaveA = 7.6, eaveN = 12.5, ridgeN = 21, eaveT = 13, ridgeT = 25;      // aisle front, nave side wall, heights
    // ---- Chapel at the west end: tall gable on the street, big traceried window, pinnacled buttresses
    wall(F, k, 'S', 0, 8.5, 0, 0, 14.5, C);
    wall(F, k, 'W', 0, 14, 0, 0, 14.5, C);
    wall(F, k, 'E', 0, 14, 8.5, 0, 14.5, C);
    wall(F, k, 'N', 0, 8.5, 14, 0, 14.5, C);
    gable(F, k, 'S', 0, 8.5, 0, 14.5, 14.5, 21.5, em.chapel, SURF.ASHLAR);
    gable(F, k, 'N', 0, 8.5, 14, 14.5, 14.5, 21.5, em.chapel, SURF.ASHLAR);
    roof(F, k, { u0: 0, u1: 8.5, n0: 0, n1: 14, ridge: 'n', yEave: 14.5, yRidge: 21.5, colour: em.slate });
    // ---- Parish rooms behind the chapel and the rectory at the east end: brick, flat roofs
    k.prism(F.ring([[0, 14], [6.5, 14], [6.5, 28], [0, 28]]), 0, 13, brick, { floor: '#6d6a66', wall: em.brick, height: .9, finish: SURF.BRICK });
    k.prism(F.ring([[51, 0], [60.4, .8], [60, 28.4], [51, 27.9]]), 0, 13.4, brick, { floor: '#6d6a66', wall: em.brick, height: .9, finish: SURF.BRICK });
    // ---- Aisles along the front: stone wall, lean-to slate roof up to the nave wall
    for (const [u0, u1] of [[8.5, 19], [33, 51]]) {
      wall(F, k, 'S', u0, u1, AY, 0, eaveA, S);
      lean(F, k, { u0, u1, n0: AY, n1: NW, y0: eaveA, y1: 10.9, colour: em.slate });
      wall(F, k, 'S', u0, u1, NW, 10.9, eaveN, S);                     // nave side wall above the aisle roof
    }
    // ---- Nave: north wall, east gable, slate roof
    wall(F, k, 'N', 6.5, 51, 28, 0, eaveN, S);
    wall(F, k, 'E', NW, 28, 51, 0, eaveN, S);
    gable(F, k, 'E', NW, 28, 51, eaveN, eaveN, ridgeN, em.stone, SURF.RUSTIC);
    roof(F, k, { u0: 6.5, u1: 51, n0: NW, n1: 28, ridge: 'u', yEave: eaveN, yRidge: ridgeN, colour: em.slate });
    // ---- Transept: front gable with the porch, matching gable on the north
    wall(F, k, 'S', 19, 33, AY, 0, eaveT, S);
    gable(F, k, 'S', 19, 33, AY, eaveT, eaveT, ridgeT, em.stone, SURF.RUSTIC);
    gable(F, k, 'N', 19, 33, 28, eaveT, eaveT, ridgeT, em.stone, SURF.RUSTIC);
    roof(F, k, { u0: 19, u1: 33, n0: AY, n1: 28, ridge: 'n', yEave: eaveT, yRidge: ridgeT, colour: em.slate });
    // ---- Porch
    const pu0 = 22.6, pu1 = 29.4;
    wall(F, k, 'S', pu0, pu1, 0, 0, 5, T);
    wall(F, k, 'W', 0, AY, pu0, 0, 5, T);
    wall(F, k, 'E', 0, AY, pu1, 0, 5, T);
    gable(F, k, 'S', pu0 - .3, pu1 + .3, -.05, 5, 5, 8.4, em.trim, SURF.ASHLAR);
    roof(F, k, { u0: pu0, u1: pu1, n0: 0, n1: AY + .2, ridge: 'n', yEave: 5, yRidge: 8.4, colour: em.slate });
    if (mid) {
      shape(F, k, 'S', (pu0 + pu1) / 2, 0, pointed(3.0, 4.2).map(([t, y]) => [t, y + .2]), em.door, { off: .05 });
      shape(F, k, 'S', (pu0 + pu1) / 2, 0, pointed(3.7, 4.8).map(([t, y]) => [t, y + .1]), em.trim, { finish: SURF.ASHLAR, off: .02 });
      shape(F, k, 'S', (pu0 + pu1) / 2, 0, pointed(3.0, 4.2).map(([t, y]) => [t, y + .2]), em.door, { off: .08 });
    }
    // ---- Small gabled doorways at the west and east ends of the aisles
    for (const c of [13.8, 44.5]) {
      wall(F, k, 'S', c - 1.9, c + 1.9, .2, 0, 4.4, T);
      wall(F, k, 'W', .2, AY, c - 1.9, 0, 4.4, T);
      wall(F, k, 'E', .2, AY, c + 1.9, 0, 4.4, T);
      gable(F, k, 'S', c - 2.1, c + 2.1, .15, 4.4, 4.4, 7.2, em.trim, SURF.ASHLAR);
      roof(F, k, { u0: c - 1.9, u1: c + 1.9, n0: .2, n1: AY + .2, ridge: 'n', yEave: 4.4, yRidge: 7.2, colour: em.slate });
      if (mid) shape(F, k, 'S', c, .2, pointed(2.1, 3.3).map(([t, y]) => [t, y + .1]), em.door, { off: .06 });
    }
    // ---- Puddingstone: courses of blocks in tan, grey and brown over the flat stone
    const pud = ['#a39679', '#8e836f', '#b4a487', '#85796a', '#9d8c6c', '#a8a08f'];
    for (const [u0, u1] of [[8.5, 19], [33, 51]]) { mottle(F, k, 'S', u0, u1, AY, 0, eaveA, pud, { seed: u0 + 3 }); mottle(F, k, 'S', u0, u1, NW, 10.9, eaveN, pud, { seed: u0 + 9 }); }
    mottle(F, k, 'S', 19, 33, AY, 0, eaveT, pud, { seed: 41 });
    mottle(F, k, 'N', 6.5, 51, 28, 0, eaveN, pud, { seed: 77 });
    mottle(F, k, 'E', NW, 28, 51, 0, eaveN, pud, { seed: 55 });
    // ---- Windows
    // Chapel: one tall traceried window, a niche statue above, a doorway at the foot, pinnacled corner buttresses
    lancet(F, k, 'S', 4.25, 0, 3.4, 4.4, 11.4, win({ stone: em.chapel, lights: 4, jamb: .35 }));
    tracery(F, k, 'S', 4.25, 0, 3.4, 4.4, 11.4, { stone: em.chapel, glass: em.glass, lights: 4 });
    if (mid) {                                                                           // the carved band at the foot of the gable, and the chapel's string courses
      F.box(k, -.15, 8.65, -.3, .05, 14.3, 14.8, em.trim, { finish: SURF.ASHLAR });
      F.box(k, -.15, 8.65, -.3, .05, 3.0, 3.4, em.trim, { finish: SURF.ASHLAR });
      if (near) for (let c = .6; c < 8; c += .9) shape(F, k, 'S', c, 0, Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * 6.2832) * .28, 13.4 + Math.sin(i / 12 * 6.2832) * .28]), em.dark, { off: .08 });
    }
    lancet(F, k, 'S', 4.25, 0, 0, 2.0, 3.2, win({ glass: em.door, stone: em.chapel, lights: 1 }));
    if (mid) {
      shape(F, k, 'S', 4.25, 0, [[-.35, 16.2], [.35, 16.2], [.35, 18.8], [0, 19.2], [-.35, 18.8]], em.trim, { finish: SURF.ASHLAR, off: .1 });
      for (const [u, n] of [[.35, -.4], [8.15, -.4]]) pinnacle(F, k, u, n, .8, 8, 18.5, 24.5, em.chapel, { tipColour: em.chapel });
    }
    // Transept front: tall window and a quatrefoil
    lancet(F, k, 'S', 26, AY, 6.2, 4.2, 12.6, win({ lights: 4, jamb: .35 }));
    tracery(F, k, 'S', 26, AY, 6.2, 4.2, 12.6, { stone: em.trim, glass: em.glass, lights: 4 });
    rose(F, k, 'S', 26, AY, 21.3, .85, { stone: em.trim, glass: em.glass, spokes: 4 });
    for (const c of [20.3, 31.7]) lancet(F, k, 'S', c, AY, 6.8, .9, 3.2, win({}));
    // Raised stone saddle bars and jewel-coloured panes behind the tracery.
    if (near) for (const [c,n,y,w] of [[4.25,0,3.4,4.4],[26,AY,6.2,4.2]]) {
      for (let j=0;j<4;j++) {
        const u=c+(j-1.5)*w/4;
        for(let i=0;i<5;i++)shape(F,k,'S',u,n,[[-.33,y+.24+i*1.33],[.33,y+.24+i*1.33],[.33,y+1.37+i*1.33],[-.33,y+1.37+i*1.33]],
          ['#354962','#4c3845','#385759'][(j+i)%3],{off:.135});
      }
      for(let i=1;i<=5;i++)F.box(k,c-w*.48,c+w*.48,n-.24,n-.13,y+i*1.33,y+i*1.33+.07,em.trim);
    }
    // Aisle windows and nave clerestory
    for (const c of [10.4, 17.2, 35.3, 38.5, 41.2, 48.1]) lancet(F, k, 'S', c, AY, 2.3, 1.3, 3.9, win({ lights: 1 }));
    for (const c of [11.4, 12.4, 13.4, 36.4, 37.4, 38.4, 41.4, 42.4, 43.4, 46.4, 47.4, 48.4]) lancet(F, k, 'S', c, NW, 11.1, .62, 1.25, win({ lights: 1, jamb: .12 }));
    // North wall and east gable
    for (let c = 9.5; c < 50; c += 3.3) lancet(F, k, 'N', c, 28, 2.6, 1.3, 5.6, win({ lights: 1 }));
    lancet(F, k, 'N', 26, 28, 5.4, 3.0, 9.2, win({ lights: 2 }));
    lancet(F, k, 'E', 17.5, 51, 5.8, 2.8, 8.3, win({ lights: 2 }));
    // ---- Buttresses and pinnacles
    if (mid) {
      for (const c of [8.9, 18.1, 33.9, 37, 39.9, 49.7]) buttress(F, k, 'S', c, AY, .7, .85, 0, 7.2, em.trim, { steps: near ? 2 : 1 });
      for (const [u, n] of [[18.7, AY - .4], [33.3, AY - .4]]) pinnacle(F, k, u, n, 1.3, 6, 13.5, 18.4, em.trim, { tipColour: em.stone });
      for (let c = 9.5; c < 51; c += 6.6) buttress(F, k, 'N', c, 28, .8, .9, 0, 11.5, em.trim, { steps: near ? 3 : 1 });
      k.sweep(F.ring([[8.5, AY - .1], [19, AY - .1]]), eaveA, PROFILE.band, em.trim, { finish: SURF.ASHLAR, closed: false });
      k.sweep(F.ring([[33, AY - .1], [51, AY - .1]]), eaveA, PROFILE.band, em.trim, { finish: SURF.ASHLAR, closed: false });
    }
    for (const [u, n, y, ax] of [[4.25, -.1, 21.5, 'u'], [26, AY - .1, 25, 'u'], [26, 27.9, 25, 'u'], [51.1, 17.5, 22, 'n'], [4.25, 13.9, 21.5, 'u']]) cross(F, k, u, n, y, em.trim, ax);
  },
};

// ---------------------------------------------------------------------------------------------
// Exeter Street Theatre, 26 Exeter Street (the First Spiritual Temple; Hartwell and Richardson, 1884-85).
// Romanesque Revival in rock-faced red granite with bands of buff stone, round-arched windows, corner
// turrets, gabled dormers and a hipped slate roof with a louvred cupola. The long face is on Newbury, the
// narrow front, with the great round entrance arch, is on Exeter.
const EXETER = [[-112.4, -75.3], [-145.6, -73.2], [-147.4, -99.1], [-114.8, -101.1], [-113.3, -89.6]];
const ex = { red: '#6a5042', dark: '#4d392f', buff: '#a89478', slate: '#474e55', glass: '#27303a', pane: '#2f3b47', trim: '#7c6050' };

export const exeter = {
  name: 'Exeter Street Theatre', home: 'backbay', wide: true, anchor: [-130, -87], height: 36, outline: [EXETER], error: [.2, 1, 3.5],
  build(k) {
    const F = new Frame([-145.6, -73.2], -3.6), near = k.lod === 0, mid = k.lod < 2;
    const W = 33.3, D = 26, G = 5.4, M = 11.6, U = 16.8, E = 22.4;                    // width, depth, floor levels and the eaves
    const R = rough(ex.red), B = rough(ex.buff), K = rough(ex.dark);
    // ---- The four elevations: dark base, buff stone with the big arches, red stone above
    for (const [side, c0, c1, at] of [['S', 0, W, 0], ['E', 0, D, W], ['N', 0, W, D], ['W', 0, D, 0]]) {
      wall(F, k, side, c0, c1, at, 0, G, K);
      wall(F, k, side, c0, c1, at, G, M, B);
      wall(F, k, side, c0, c1, at, M, E, R);
    }
    // ---- Courses and the corbel table under the eaves
    if (mid) for (const [u0, u1, n0, n1] of [[-.2, W + .2, -.28, .05], [-.2, W + .2, D - .05, D + .28], [-.28, .05, -.2, D + .2], [W - .05, W + .28, -.2, D + .2]]) {
      F.box(k, u0, u1, n0, n1, G - .25, G + .25, ex.trim, { finish: SURF.ASHLAR });
      F.box(k, u0, u1, n0, n1, M - .3, M + .3, ex.trim, { finish: SURF.ASHLAR });
      F.box(k, u0, u1, n0, n1, E - .5, E + .25, ex.trim, { finish: SURF.ASHLAR });
    }
    // ---- Hipped slate roof, the cupola and its louvres
    k.pitched(F.ring([[-.3, -.3], [W + .3, -.3], [W + .3, D + .3], [-.3, D + .3]]), E, E + 5.8, ex.slate, { hip: .86, finish: SURF.SLATE, eaves: .3 });
    if (mid) {
      F.box(k, 13.5, 18.3, 10.2, 15, E + 4.2, E + 8.2, ex.dark, { finish: SURF.ASHLAR });
      for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) k.cyl(...F.xz(13.5 + x * 4.8, 10.2 + y * 4.8), .2, .2, E + 4.2, E + 8.4, ex.red, { seg: 8, finish: SURF.ASHLAR });
      for (let i = 0; i < 4; i++) { const y0 = E + 5 + i * .75; for (const [s, c] of [['S', 15.9], ['N', 15.9]]) shape(F, k, s, c, s === 'S' ? 10.2 : 15, [[-1.7, y0], [1.7, y0], [1.7, y0 + .32], [-1.7, y0 + .32]], '#171a1d', { off: .06 }); }
      k.pyramid(F.ring([[13.1, 9.8], [18.7, 9.8], [18.7, 15.4], [13.1, 15.4]]), E + 8.2, E + 14, '#53626a', SURF.COPPER);
    }
    // ---- Corner turrets
    if (mid) for (const [u, n] of [[.2, .2], [W - .2, .2], [.2, D - .2], [W - .2, D - .2]]) {
      k.cyl(...F.xz(u, n), 1.25, 1.05, 6, E + 1.2, ex.red, { seg: 14, finish: SURF.RUSTIC });
      k.cyl(...F.xz(u, n), 1.45, 1.45, E + 1.2, E + 1.8, ex.buff, { seg: 14, finish: SURF.ASHLAR });
      k.cyl(...F.xz(u, n), 1.35, .06, E + 1.8, E + 5.2, '#3b4249', { seg: 14, finish: SURF.SLATE });
    }
    // ---- Newbury face: glazed ground storey, the arched piano nobile, paired windows above
    const sq = (side, c, at, y0, w, h, o = {}) => {                                  // a square-headed opening with a stone surround
      shape(F, k, side, c, at, [[-w / 2 - .3, y0 - .25], [w / 2 + .3, y0 - .25], [w / 2 + .3, y0 + h + .3], [-w / 2 - .3, y0 + h + .3]], o.frame || ex.trim, { finish: SURF.ASHLAR, off: .05 });
      shape(F, k, side, c, at, [[-w / 2, y0], [w / 2, y0], [w / 2, y0 + h], [-w / 2, y0 + h]], o.glass || ex.glass, { off: .1 });
      if (near && w > 1.6) shape(F, k, side, c, at, [[-.04, y0], [.04, y0], [.04, y0 + h], [-.04, y0 + h]], o.frame || ex.trim, { off: .14 });
    };
    if (mid) {
      for (const c of [3.6, 9.2, 14.8, 20.4, 26, 30.6]) sq('S', c, 0, .8, c > 29 ? 2.6 : 4.4, 3.6, { frame: ex.dark, glass: ex.pane });
      [[3.3, 1.5, 3.2], [8.8, 2.5, 4.9], [14.8, 3, 5.4], [21, 2.8, 4.9], [26.6, 1.9, 3.7], [30.6, 1.6, 3.2]].forEach(([c, w, h]) => lancet(F, k, 'S', c, 0, G + 1.1, w, h, { stone: ex.red, glass: ex.glass, lights: w > 2.4 ? 3 : 2, jamb: .42, round: true, finish: SURF.RUSTIC }));
      for (const [y0, h] of [[M + 1.4, 2.5], [U + 1, 2.8]]) for (const c of [3.4, 9.2, 14.8, 20.4, 26, 31]) for (const d of [-.85, .85]) sq('S', c + d, 0, y0, .95, h, { frame: ex.buff });
      // the dormers: gabled fronts standing up through the eaves
      for (const c of [8.5, 16.6, 24.7]) {
        wall(F, k, 'S', c - 2, c + 2, .1, E, E + 2.7, R);
        gable(F, k, 'S', c - 2.1, c + 2.1, .1, E + 2.7, E + 2.7, E + 5.1, ex.red, SURF.RUSTIC);
        wall(F, k, 'N', c - 2, c + 2, 1.8, E, E + 2.7, R); gable(F, k, 'N', c - 2.1, c + 2.1, 1.8, E + 2.7, E + 2.7, E + 5.1, ex.red, SURF.RUSTIC);
        roof(F, k, { u0: c - 2, u1: c + 2, n0: .1, n1: 1.8, ridge: 'n', yEave: E + 2.7, yRidge: E + 5.1, colour: ex.slate });
        for (const d of [-.8, .8]) sq('S', c + d, .1, E + .5, .85, 1.7, { frame: ex.buff });
      }
    }
    // ---- Exeter face: the great entrance arch, three arched windows, the lettered band, paired windows, the gable
    if (mid) {
      lancet(F, k, 'W', 13, 0, 0, 7.6, 8.2, { stone: ex.red, glass: '#1d242b', lights: 5, jamb: .9, round: true, finish: SURF.RUSTIC });
      for (const c of [7.8, 13, 18.2]) lancet(F, k, 'W', c, 0, G + 2.2, 2.2, 4.4, { stone: ex.red, glass: ex.glass, lights: 2, jamb: .4, round: true, finish: SURF.RUSTIC });
      shape(F, k, 'W', 13, 0, [[-6.2, M - .3], [6.2, M - .3], [6.2, M + .7], [-6.2, M + .7]], '#5f382d', { finish: SURF.ASHLAR, off: .12 });
      for (const [y0, h] of [[M + 1.4, 2.6], [U + 1, 2.8]]) for (const c of [4.4, 9.4, 16.6, 21.6]) for (const d of [-.85, .85]) sq('W', c + d, 0, y0, .95, h, { frame: ex.buff });
      gable(F, k, 'W', 4, 22, -.02, E, E, E + 6.4, ex.red, SURF.RUSTIC);
      roof(F, k, { u0: -.3, u1: 1.4, n0: 4, n1: 22, ridge: 'u', yEave: E, yRidge: E + 6.4, colour: ex.slate });
      for (const c of [7.5, 10.2, 13, 15.8, 18.5]) lancet(F, k, 'W', c, 0, E + .8, .5, 2.6, { stone: ex.buff, glass: ex.glass, lights: 1, jamb: .14, round: true });
      // the canopy over the doors
      F.box(k, -3.6, 0, 3, 23, 4.5, 4.9, '#2b2d30', { finish: SURF.NONE, metal: true });
      F.box(k, -3.6, -3.4, 3, 23, 4.0, 4.5, '#1f2124', { finish: SURF.NONE, metal: true });
      // rusticated drums either side of the arch, and the checkerboard of the spandrels
      for (const n of [13 - 5.35, 13 + 5.35]) k.cyl(...F.xz(-.55, n), .85, .8, 0, 9.4, ex.dark, { seg: 12, finish: SURF.RUSTIC });
      for (const n of [13 - 5.35, 13 + 5.35]) k.cyl(...F.xz(-.55, n), 1.0, 1.0, 9.4, 9.9, ex.buff, { seg: 12, finish: SURF.ASHLAR });
    }
    // ---- Checkerboard bands: small raised squares alternating along the string course of the Newbury and Exeter fronts
    if (near) {
      for (const [side, c0, c1, y0] of [['W', .6, D - .6, G - 2.0], ['W', 3.2, 22.8, M + 0.9]]) {
        const sz = .6, rows = side === 'W' && y0 > M ? 1 : 2;
        for (let r = 0; r < rows; r++) for (let c = c0, i = 0; c < c1 - sz; c += sz, i++) {
          if ((i + r) % 2 || (y0 < G && Math.abs(c + sz / 2 - 13) < 5.3)) continue;
          shape(F, k, side, c + sz / 2, 0, [[-sz / 2, y0 + r * sz], [sz / 2, y0 + r * sz], [sz / 2, y0 + (r + 1) * sz], [-sz / 2, y0 + (r + 1) * sz]], ex.dark, { finish: SURF.RUSTIC, off: .1 });
        }
      }
    }
    // ---- North and east faces: the plain brick-and-stone side, regular windows
    if (mid) for (const [side, at, n] of [['N', D, 7], ['E', W, 4]]) for (const [y0, h, w] of [[1.1, 2.8, 1.3], [G + 1.6, 3.4, 1.5], [M + 1.4, 2.6, 1.3], [U + 1, 2.8, 1.3]]) {
      const cs = side === 'N' ? [3, 7.6, 12.2, 16.8, 21.4, 26, 30.4] : [4.2, 10.4, 15.8, 21.4];
      for (const c of cs) sq(side, c, at, y0, w, h, { frame: ex.buff });
    }
  },
};

// ---------------------------------------------------------------------------------------------
export const newbury = [covenant, emmanuel, exeter];
