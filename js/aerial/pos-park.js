import { SURF, tidy, rng, circle, rect, inside, beam } from './kit.js';
import { nightOnly } from './hub.js';
import { lawnCuts } from '../lawns.js';

// Norman B. Leventhal Park, Post Office Square (Boston). A roof garden over a six-level garage (1992, Friends of Post Office Square).
// Sources (Wikimedia Commons, _review/post-office-square/SOURCES.txt): park1-park20 (pavilion, trellis columns and beams, the dome of the trellis,
// the bronze-columned fountain, brick paving with granite curbs, lawn, garden beds, tables and lamps), tel1/tel3 (the two green-roofed glass pavilions
// at the foot of 185 Franklin), lang1 (the whole park from the Langham: lawn, trellis with its dome, brick walks).
// Plan: the OpenStreetMap park ring and its mapped lawn ring; positions of the trellis, fountain, pavilion and beds were read off the MassGIS 2025
// photo with _tools/topdown.py civic 100 392 140 --plain (10 px per metre). Heights: BPDA models "130 Congress St" (trellis and dome 8.5 m,
// pavilion 10.4 m with its chimney, kiosks 5.9-8.3 m).
// The whole park stands on the pavement level: brick, curbs and beds are thin layers laid over the base map's grass, which stays as the lawn.
const PARK = [[98.3, 455.2], [82.2, 435.2], [76.5, 420.7], [67.2, 397.2], [62.4, 379.2], [51.5, 337.3], [70.4, 332.5], [90.1, 327.2], [108.2, 350.9], [155, 413.9]];
const LAWN = [[86.9, 373.3], [93.6, 369.8], [121.8, 406.4], [119.2, 409.9], [112.9, 414.4], [110.2, 416], [108.2, 416.7], [105.6, 416.7], [103.3, 415.3], [100.5, 413.3], [97.4, 410.2], [93.2, 404.3], [89.5, 397], [87.3, 389.6], [86.1, 380.5]];
// Brick: the north plaza, the walks round the lawn, the trellis walk and the south terrace; the lawn is left open.
const NORTH = [[52, 338], [70.4, 333], [90, 328], [99, 335], [108, 351], [114, 360], [100, 372], [94, 370], [86.9, 373.3], [86.1, 380.5], [80, 376], [72, 372], [64, 378], [58, 370], [54, 352]];
const EAST = [[100, 372], [114, 360], [108.2, 350.9], [155, 413.9], [135, 412], [126, 410], [122, 404], [97, 370]];
const SOUTH = [[76.5, 420.7], [86, 414], [99, 419], [113, 418], [124, 410], [135, 412], [155, 413.9], [98.3, 455.2], [82.2, 435.2]];
const WEST = [[62.4, 379.2], [67.2, 397.2], [76.5, 420.7], [86, 414], [93.2, 404.3], [89.5, 397], [87.3, 389.6], [86.1, 380.5], [80, 376], [72, 372], [64, 378]];
// Trellis: centre line T0 -> T1, 5.5 m wide, columns of speckled granite, cream beams, a ribbed dome in the middle.
const T0 = [98.5, 371], T1 = [123.5, 403];
const TL = Math.hypot(T1[0] - T0[0], T1[1] - T0[1]), TU = [(T1[0] - T0[0]) / TL, (T1[1] - T0[1]) / TL], TN = [-TU[1], TU[0]];
const tp = (s, t) => [T0[0] + TU[0] * s + TN[0] * t, T0[1] + TU[1] * s + TN[1] * t];
const TROT = Math.atan2(TU[1], TU[0]);
const FOUNT = [85, 362.5], PAV = [107.5, 434], KIOSK = [127, 419], STAIR = [130.5, 408];
const BEDS = [
  [[56, 339], [68, 336], [74, 341], [73, 352], [66, 360], [58, 357], [55, 347]],
  [[79, 334], [92, 333], [96, 340], [93, 350], [84, 353], [80, 346]],
  [[93, 349], [99, 346], [103, 350], [98, 356], [93, 355]],
  [[62, 362], [67, 361], [69, 368], [64, 370], [60, 367]],
  [[97, 428], [101, 424], [106, 426], [105, 436], [99, 440], [95, 434]],
  [[112, 421], [122, 420], [127, 426], [118, 429], [111, 426]],
  [[103, 408], [112, 407], [118, 411], [112, 417], [104, 415]],
];
const TREES = [[62, 346], [71, 351], [60, 359], [73, 341], [84, 341], [88, 336], [96, 342], [92, 358], [78, 362], [66, 368], [80, 377], [82, 389], [83, 401], [88, 413],
  [114, 383], [119, 391], [125, 399], [106, 372], [92, 424], [100, 429], [116, 425], [120, 434], [110, 446], [95, 441], [128, 415], [139, 414], [76, 428], [103, 381]];
// Street trees along Congress, Milk, Pearl and Franklin round the square (_tools/pos_street_trees.py): planted after the park's own, which
// are planted last by the streetscape, so no mapped tree, lamp or parked car anywhere changes. Spots keep off buildings, junction mouths, lamps and cars.
const STREET_TREES = [[218.1, 474.0], [212.4, 466.5], [206.6, 458.9], [189.2, 436.3], [177.6, 421.3], [215.8, 499.7], [210.0, 492.2], [204.3, 484.6], [198.5, 477.1], [186.9, 462.1], [181.1, 454.5], [175.3, 447.0], [169.5, 439.5], [163.7, 432.0], [50.8, 285.2], [108.8, 324.7], [217.5, 384.3], [202.4, 395.8], [194.8, 401.5], [187.3, 407.2], [179.7, 413.0], [48.7, 292.8], [42.5, 365.7], [45.0, 374.7], [47.6, 383.8], [53.0, 402.5], [59.6, 420.8], [63.4, 430.1], [67.7, 439.0], [102.1, 486.7], [119.9, 509.0], [122.5, 482.6], [128.4, 490.0], [158.2, 397.9], [152.3, 390.4], [146.8, 382.9], [135.4, 367.7], [129.8, 360.0], [124.1, 352.4], [139.6, 443.9], [124.5, 455.6], [117.0, 461.4], [88.1, 475.7], [69.1, 479.5], [59.7, 481.3], [110.6, 334.5]];
const LAMPS = [[62, 341], [76, 356], [91, 345], [100, 357], [81, 373], [85, 404], [96, 420], [109, 423], [119, 416], [121, 376], [127, 410], [74, 331]];

const BRICK = '#f4c0a2', BRICK2 = '#edb99b', GRANITE = '#aeaaa2', GRANITE_D = '#8f8b84', CREAM = '#e8e3cc', CREAM_D = '#d3cdb0', GREEN_ROOF = '#86ae80', BRONZE = '#6d5a3e', COPPER = '#a8613a', SOIL = '#7d6248', COL = '#c1bbb0';
const strip = (k, line, w0, w1, y, colour, finish = 0, closed = false) => {
  const r = line, n = r.length, m = closed ? n : n - 1;
  const nrm = i => { const a = r[i % n], b = r[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const at = (i, o) => { const p = r[i % n], a = closed || i > 0 ? nrm((i - 1 + n) % n) : nrm(0), b = closed || i < n - 1 ? nrm(i % n) : a, c = o / Math.max(.4, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * c, y, p[1] + (a[1] + b[1]) * c]; };
  for (let i = 0; i < m; i++) k.poly([at(i, w0), at(i + 1, w0), at(i + 1, w1), at(i, w1)], colour, finish, [0, 1, 0]);
};
// A ring whose left-hand side faces outward, so strip() offsets are away from the middle.
const outward = r => { const t = tidy(r), c = t.reduce((a, p) => [a[0] + p[0] / t.length, a[1] + p[1] / t.length], [0, 0]), a = t[0], b = t[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, p = [(a[0] + b[0]) / 2 - (b[1] - a[1]) / l, (a[1] + b[1]) / 2 + (b[0] - a[0]) / l]; return inside(p, t) ? t.reverse() : t; };
const curb = (k, ring, y = 0, colour = GRANITE) => { const r = outward(ring); k.sweep(r, y, [[-.18, 0], [-.18, .2], [.06, .2], [.06, 0]], colour, { finish: SURF.GRANITE, closed: true }); };

function bench(k, x, z, rot) {
  const c = Math.cos(rot), s = Math.sin(rot);
  k.box(x, z, 1.8, .5, .42, .5, '#8a5a32', { rot });
  k.box(x - s * .22, z + c * .22, 1.8, .06, .5, .95, '#8a5a32', { rot });
  for (const d of [-.8, .8]) k.box(x + c * d, z + s * d, .06, .5, 0, .45, '#2b2b2b', { rot });
}
function lamp(k, x, z, bulbs) {
  k.cyl(x, z, .14, .1, 0, .5, '#1d1e1f', { seg: 8 });
  k.cyl(x, z, .08, .07, .5, 4.1, '#1d1e1f', { seg: 8, metal: true });
  k.cyl(x, z, .2, .2, 4.1, 4.2, '#1d1e1f', { seg: 8 });
  for (const [dx, dz, y] of [[0, 0, 4.55], [.34, 0, 4.25], [-.34, 0, 4.25], [0, .34, 4.25], [0, -.34, 4.25]]) {
    k.dome(x + dx, z + dz, .17, y - .12, .3, '#efe8d4', { seg: 8, rings: 3 });
    bulbs.push([x + dx, y + .08, z + dz, '#ffd9a0']);
  }
}

export const pos_park = [{
  name: 'Norman B. Leventhal Park (Post Office Square)', home: 'civic', wide: true, ghost: true, open: true, height: 12, outline: [PARK], error: [.15, .8, 3],
  trees: [...TREES, ...STREET_TREES],
  // Solid parts for the walker, standing only after the street furniture is planned: the pavilion, the kiosks and the fountain basin.
  walls: [circle(...PAV, 5.6, 8), rect(...KIOSK, 7, 8, -.5), rect(...STAIR, 4.4, 3.6, -.5), circle(...FOUNT, 5.4, 12)].map(r => [...r, r[0]]),
  build(k, home, world) {
    const R = rng(7712), mid = k.lod < 2, hi = k.lod === 0, bulbs = [], warm = [], red = [];
    // ----- paving, curbs, beds -----
    for (const [ring, col] of [[NORTH, BRICK], [EAST, BRICK2], [SOUTH, BRICK], [WEST, BRICK2]]) k.cap(tidy(ring), .03, col, SURF.PAVING);
    // the lawn blades of lawns.js stop at the brick and the beds, so none stand through the paving
    if (world) lawnCuts.set('pos-park', { world, inside: (x, z) => inside([x, z], PARK) });
    k.cap(tidy(LAWN), .035, '#7cbd4e', SURF.GRASS);   // the lawn of park9: a brighter, mown green than the base map's
    if (!mid) return;
    // soft-edged bands of darker brick beside the lawn, and a ring of cobbles round the fountain
    strip(k, outward(LAWN), 0, 1.6, .05, '#c48e75', SURF.PAVING, true);
    curb(k, LAWN, .03);
    // beds: raised granite-edged planting, shrubs and flowers
    const LEAF = ['#5d9140', '#7aa84a', '#3f7a3a', '#9bb85a', '#4f8a45', '#6b9a3c'], BLOOM = ['#d23a3a', '#f0c23a', '#e87ab0', '#f2efe6', '#8a5cc4', '#ee8a30'];
    BEDS.forEach((b, bi) => {
      k.cap(tidy(b), .1, SOIL, 0); curb(k, b, .03, GRANITE_D);
      const c = b.reduce((a, p) => [a[0] + p[0] / b.length, a[1] + p[1] / b.length], [0, 0]);
      const n = hi ? 36 : 12;
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283, d = R() * 3.4, x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d;
        if (!inside([x, z], tidy(b))) continue;
        k.dome(x, z, .45 + R() * .5, .08, .14 + R() * .2, LEAF[Math.floor(R() * 6)], { seg: 8, rings: 2, finish: SURF.SHRUB });
        if (i % 2 === 0) k.dome(x + .25, z - .2, .22 + R() * .15, .2, .1 + R() * .08, BLOOM[(i + bi) % 6], { seg: 6, rings: 2 });
      }
    });
    // ----- the fountain: granite basin with a copper coping, four bronze columns, a green-bronze disc, a ring of jets -----
    const [fx, fz] = FOUNT;
    strip(k, circle(fx, fz, 5.4, 36), 0, 2.4, .05, '#55524e', SURF.GRANITE, true);
    k.cap(circle(fx, fz, 4.9, 28), .14, '#3d5b6b', 0);
    k.cyl(fx, fz, 5.2, 5.2, 0, 1.15, '#8d8274', { seg: 28, finish: SURF.RUSTIC, cap: false });
    k.cyl(fx, fz, 5.3, 5.3, .98, 1.15, '#c06a35', { seg: 28, metal: true, cap: false });
    strip(k, circle(fx, fz, 4.9, 28), 0, 1.1, 1.16, '#b8b2a7', SURF.GRANITE, true);
    k.cap(circle(fx, fz, 3.7, 24), .3, '#4d7f8f', 0);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; k.cyl(fx + Math.cos(a) * 2.5, fz + Math.sin(a) * 2.5, .26, .26, .3, 4.1, '#7a6444', { seg: 8, metal: true }); }
    // the columns are tied at the top by a bronze ring; there is no roof or disc (park12, park10)
    const CT = 16, topRing = Array.from({ length: CT }, (_, i) => [fx + Math.cos(i / CT * 6.283) * 2.5 * 1.0, 4.1, fz + Math.sin(i / CT * 6.283) * 2.5]);
    for (let i = 0; i < CT; i++) beam(k, topRing[i], topRing[(i + 1) % CT], .3, '#7a6444', { metal: true });
    // a ring of jets arching from the cobbles inside the basin wall (park5, park6)
    const JN = hi ? 36 : mid ? 16 : 0;
    for (let i = 0; i < JN; i++) {
      const a = i / JN * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      const pts = [[3.8, .3], [4.05, 1.1], [4.35, 1.5], [4.65, 1.3], [4.9, .4]].map(([r, y]) => [fx + c * r, y, fz + sn * r]);
      for (let j = 0; j < 4; j++) beam(k, pts[j], pts[j + 1], .045, '#eef5f8', {});
    }
    // ----- the trellis -----
    const col = COL, beamY = 4.2;
    for (const side of [-1, 1]) {
      const a = tp(0, side * 2.45), b = tp(TL, side * 2.45);
      k.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, TL, .32, beamY, beamY + .45, '#a3b585', { rot: TROT });
      k.wall(side > 0 ? a : b, side > 0 ? b : a, beamY + .45, beamY + 1.3, { wall: '#8aa06c', finish: SURF.PAINT, glass: '#5f7650', refl: 0, bay: .55, floor: .42, win: [.7, .7], recess: .05, bars: [0, 0] });
      for (let s = 1.5; s < TL; s += 4.1) {
        if (Math.abs(s - TL / 2) < 3.2) continue;
        const [x, z] = tp(s, side * 2.45);
        k.cyl(x, z, .4, .34, .5, beamY, col, { seg: 10, finish: SURF.GRANITE });
        k.box(x, z, .95, .95, 0, .5, GRANITE_D, { rot: TROT, finish: SURF.GRANITE });
        k.cyl(x, z, .42, .42, beamY - .25, beamY, '#a9a398', { seg: 10, finish: SURF.GRANITE });
      }
    }
    for (let s = .6; s < TL; s += 1.15) {
      if (Math.abs(s - TL / 2) < 3.6) continue;
      const [x, z] = tp(s, 0);
      k.box(x, z, 6.6, .2, beamY + .45, beamY + .7, CREAM, { rot: TROT + Math.PI / 2 });
    }
    if (hi) for (let t = -2.4; t <= 2.4; t += .8) { const [x, z] = tp(TL / 2, t); k.box(x - TU[0] * (TL / 4 + 1.8), z - TU[1] * (TL / 4 + 1.8), TL / 2 - 3.4, .09, beamY + .7, beamY + .82, CREAM_D, { rot: TROT }); k.box(x + TU[0] * (TL / 4 + 1.8), z + TU[1] * (TL / 4 + 1.8), TL / 2 - 3.4, .09, beamY + .7, beamY + .82, CREAM_D, { rot: TROT }); }
    // the dome: eight granite columns, a ring beam, eight ribs and three hoops
    const [dx, dz] = tp(TL / 2, 0), DR = 3.7;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8, x = dx + Math.cos(a) * DR, z = dz + Math.sin(a) * DR; k.cyl(x, z, .4, .34, .5, beamY, col, { seg: 10, finish: SURF.GRANITE }); k.box(x, z, .95, .95, 0, .5, GRANITE_D, { finish: SURF.GRANITE }); }
    const ring = (r, y) => Array.from({ length: 16 }, (_, i) => [dx + Math.cos(i / 16 * 6.283) * r, y, dz + Math.sin(i / 16 * 6.283) * r]);
    for (const [r, y, w] of [[DR + .1, beamY + .1, .5], [DR * .8, beamY + 1.5, .22], [DR * .52, beamY + 2.4, .2], [DR * .22, beamY + 2.95, .2]]) {
      const P = ring(r, y); for (let i = 0; i < 16; i++) beam(k, P[i], P[(i + 1) % 16], w, CREAM, {});
    }
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, pts = [[DR + .1, beamY + .15], [DR * .8, beamY + 1.5], [DR * .52, beamY + 2.4], [DR * .22, beamY + 2.95]];
      for (let j = 0; j < 3; j++) beam(k, [dx + Math.cos(a) * pts[j][0], pts[j][1], dz + Math.sin(a) * pts[j][0]], [dx + Math.cos(a) * pts[j + 1][0], pts[j + 1][1], dz + Math.sin(a) * pts[j + 1][0]], .2, CREAM, {});
    }
    // the canopy: a dense mat of vine over the whole roof with only the oculus of the dome open, hanging fringes down both beams (park3, park4)
    {
      const gap = 3.7, seg = [[0, TL / 2 - gap], [TL / 2 + gap, TL]];
      // the mat is a run of leafy bands across the trellis with gaps and ragged ends, so the underside is dappled and sky shows through (park3)
      for (const [s0, s1] of seg) for (let u = s0 + .3; u < s1 - .3; u += .55 + R() * .5) {
        const bw = .55 + R() * .5, len = 3.2 + R() * 2.2, off = (R() - .5) * (5.6 - len), [mx, mz] = tp(Math.min(u + bw / 2, s1), off);
        if (R() < .14) continue;
        k.box(mx, mz, bw, len, beamY + .5, beamY + .7, ['#46743a', '#3d6a34', '#58853f'][Math.floor(R() * 3)], { rot: TROT, finish: SURF.SHRUB });
      }
      if (mid) for (const side of [-1, 1]) for (let s = 0; s < TL; s += 1.5) {
        if (Math.abs(s + .75 - TL / 2) < gap) continue;
        const [x, z] = tp(s + .75, side * 2.55), h = .2 + R() * .45;
        k.dome(x, z, .55 + R() * .25, beamY - h * .8, .3 + h * .5, ['#4c7a38', '#3f6c32', '#5a8a40'][Math.floor(R() * 3)], { seg: 8, rings: 3, finish: SURF.SHRUB });
      }
      for (let i = 0; i < (hi ? 170 : mid ? 70 : 0); i++) {
        const s = R() * TL; if (Math.abs(s - TL / 2) < gap) continue;
        const [x, z] = tp(s, (R() - .5) * 5.2);
        k.dome(x, z, .8 + R() * .7, beamY + .65, .3 + R() * .35, ['#4f7d3c', '#3d6a34', '#62934a', '#456f38'][i % 4], { seg: 7, rings: 2, finish: SURF.SHRUB });
      }
    }
    // vines: loose green clumps along both beams and the cross slats, thicker over the dome (park3, park4)
    const GREENS = ['#4f7a3f', '#3d6a34', '#5f8d42', '#456f38'];
    for (let i = 0; i < (hi ? 110 : mid ? 46 : 0); i++) {
      const s = R() * TL, side = R() < .5 ? -1 : 1, edge = R() < .6, t = edge ? side * (2.3 + R() * .5) : (R() - .5) * 5, [x, z] = tp(s, t);
      k.dome(x, z, .45 + R() * .5, beamY + (edge ? .15 : .7), .3 + R() * .3, GREENS[i % 4], { seg: 7, rings: 2, finish: SURF.SHRUB });
    }
    if (hi) for (let i = 0; i < 50; i++) { const a = R() * 6.283, d = DR * (.35 + R() * .65); k.dome(dx + Math.cos(a) * d, dz + Math.sin(a) * d, .6 + R() * .5, beamY + 1.2 + (DR - d) * .3, .4, GREENS[i % 4], { seg: 6, rings: 2, finish: SURF.SHRUB }); }
    for (let s = 1; s < TL; s += 1.8) for (const side of [-1, 1]) { const [x, z] = tp(s, side * 2.5); red.push([x, beamY + .3, z, '#ff6a34']); }
    // ----- the pavilion (the cafe): a glass octagon with four low wings under a green copper roof, on a brick terrace -----
    const [px, pz] = PAV, oct = circle(px, pz, 4.6, 8, 4.6, Math.PI / 8), glass = { wall: '#d9d6ca', finish: SURF.PAINT, glass: '#47616b', refl: .35, bay: 1.35, floor: 3.2, win: [.82, .86], recess: .12, bars: [2, 3] };
    k.cap(circle(px, pz, 11.5, 24), .035, BRICK, SURF.PAVING);
    k.prism(oct, 0, .55, { wall: GRANITE, finish: SURF.GRANITE, blank: true }, false);
    k.prism(oct, .55, 3.7, glass, false);
    const ro = tidy(oct);
    k.loft(ro.map(p => [p[0] + (p[0] - px) * .09, p[1] + (p[1] - pz) * .09]), 3.7, ro.map(p => [px + (p[0] - px) * .16, pz + (p[1] - pz) * .16]), 8.6, GREEN_ROOF, SURF.COPPER);
    k.cyl(px, pz, .22, .05, 8.6, 10.4, '#5a7d6c', { seg: 6, metal: true });
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, wx = px + Math.cos(a) * 5.6, wz = pz + Math.sin(a) * 5.6, wr = a, wing = tidy(rect(wx, wz, 3.4, 3.4, wr));
      k.prism(wing, 0, 3, glass, false);
      k.loft(wing.map(p => [p[0] + (p[0] - wx) * .14, p[1] + (p[1] - wz) * .14]), 3, wing.map(p => [wx + (p[0] - wx) * .3, wz + (p[1] - wz) * .3]), 5, GREEN_ROOF, SURF.COPPER);
    }
    for (const [dxo, dzo] of [[-3.8, -7.4], [3.6, -7.2], [-8, -2], [8, -3], [-7, 5], [7.5, 5.5]]) {
      const x = px + dxo, z = pz + dzo;
      if (hi) { k.cyl(x, z, .46, .46, .72, .78, '#2b2b2b', { seg: 10, metal: true }); k.cyl(x, z, .04, .04, 0, .72, '#2b2b2b', { seg: 5 }); }
    }
    if (hi) {
      for (const [x, z] of [[px - 9, pz - 3], [px + 2, pz - 9.5], [px + 9, pz - 5]]) { k.cyl(x, z, .04, .04, .1, 2.5, '#333', { seg: 4 }); k.dome(x, z, 1.5, 2.2, .42, '#b8272d', { seg: 10, rings: 3 }); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = px + Math.cos(a) * 9.6, z = pz + Math.sin(a) * 9.6; k.cyl(x, z, .4, .4, 0, .9, '#aaa69e', { seg: 10, finish: SURF.GRANITE }); }
    }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; warm.push([px + Math.cos(a) * 4.5, 3.2, pz + Math.sin(a) * 4.5, '#ffe0a8']); }
    // ----- the garage kiosks: a glass pavilion with a green hipped roof, and the low stair head -----
    const kr = tidy(rect(...KIOSK, 7, 8, -.5)), kc = KIOSK;
    k.prism(kr, 0, .5, { wall: GRANITE, finish: SURF.GRANITE, blank: true }, false);
    k.prism(kr, .5, 3.4, glass, false);
    k.loft(kr.map(p => [p[0] + (p[0] - kc[0]) * .12, p[1] + (p[1] - kc[1]) * .12]), 3.4, kr.map(p => [kc[0] + (p[0] - kc[0]) * .25, kc[1] + (p[1] - kc[1]) * .25]), 6.4, GREEN_ROOF, SURF.COPPER);
    const sr = tidy(rect(...STAIR, 4.4, 3.6, -.5));
    k.prism(sr, 0, 2.6, { wall: GRANITE, finish: SURF.GRANITE, glass: '#47616b', refl: .3, bay: 1.5, floor: 2.4, win: [.6, .7], recess: .1, bars: [1, 0] }, false);
    k.loft(sr.map(p => [p[0] + (p[0] - STAIR[0]) * .1, p[1] + (p[1] - STAIR[1]) * .1]), 2.6, sr.map(p => [STAIR[0] + (p[0] - STAIR[0]) * .3, STAIR[1] + (p[1] - STAIR[1]) * .3]), 4, GREEN_ROOF, SURF.COPPER);
    // ----- lamps, benches, tables -----
    for (const [x, z] of LAMPS) lamp(k, x, z, bulbs);
    if (hi) {
      for (const [x, z, r] of [[90.5, 385, 1.57], [91, 397, 1.6], [95, 408, 2.4], [68, 366, .3], [96, 355, 2.2], [104, 346, 2.5], [82, 342, 3], [119, 413, 3.4]]) bench(k, x, z, r);
      for (const [x, z] of [[96, 438], [100, 441], [113, 441], [118, 436], [101, 423], [123, 424]]) { k.cyl(x, z, .4, .4, .7, .75, '#2b2b2b', { seg: 8, metal: true }); k.cyl(x, z, .04, .04, 0, .7, '#2b2b2b', { seg: 4 }); k.cyl(x + .75, z, .22, .22, .43, .47, '#2b2b2b', { seg: 6 }); k.cyl(x - .75, z + .2, .22, .22, .43, .47, '#2b2b2b', { seg: 6 }); }
    }
    for (let i = 0; i < 18; i++) { const [x, z] = tp(R() * TL, (R() - .5) * 5.4); warm.push([x, 4.9 + R() * .4, z, '#ffe0a8']); }
    if (bulbs.length) { k.bulbs(bulbs, .09, 3); nightOnly(k); }
    if (red.length) { k.bulbs(red, .06, 2.6); nightOnly(k); }
    if (warm.length) { k.bulbs(warm, .07, 2.4); nightOnly(k); }
  },
}];
