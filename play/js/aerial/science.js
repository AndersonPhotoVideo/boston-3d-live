import { SURF, PROFILE, tidy, inset, circle, rect, beam } from './kit.js';
import { plan, slab, pane, face, letters } from './shop-parts.js';
import { frame } from './cambridge-parts.js';
import { around } from './works-kit.js';
import { flat, skin, clad, streaks, bar, framed, ledge, mass, deck, drum, gored, seams, glazed } from './museum-skin.js';
import { flank, penthouse, crown, roofScreen, hallEnds, theatre, planetarium, eastEnd, roofTurbines, planting, hallStair, link, garageTrim, DRUM_RING, MUSEUM_WALLS } from './museum-details.js';

const HOME = 'eastcambridge', here = plan([414.4, 117.9], [.827, .562], [-.562, .827]), { at, P, side } = here;
const MAIN = [[411.6, 150.9], [463.2, 186.5], [467.1, 180.7], [479.6, 189.2], [477.9, 191.9], [480.1, 193.4], [475.8, 199.7], [496.4, 213.5], [504.2, 202.1], [546.7, 230.6], [546, 231.6], [552.7, 236.1], [561.8, 234.5], [568.7, 239.1], [569.9, 247.1], [576.4, 251.6], [579.6, 247], [578, 245.9], [584.1, 237], [585.8, 238.1], [600.5, 216.6], [597.3, 214.5], [596, 218.1], [586.9, 231.4], [562.6, 214.9], [571.6, 201.8], [574.5, 199.2], [578, 197.5], [581.8, 196.7], [585.7, 197], [589.4, 198.2], [495.1, 134.1], [485.6, 147.8], [436.6, 114.5], [422, 135.7], [401.5, 121.7], [415.8, 100.9], [410.4, 97.2], [411.9, 95], [410.1, 93.8], [390.4, 122.4], [393.2, 124.3], [389.8, 129.2], [414.9, 146.1]];
const HALL = [[416.7, 154.2], [405.4, 170.7], [447.8, 199.4], [458.8, 183.4]];
const GARAGE = [[424.4, 71.9], [413.4, 87.9], [410.1, 93.8], [383.9, 132.2], [310.1, 81.9], [350.9, 22.2]];
const OMNI = [559.4, 244.9], PLAN = [414.4, 117.9], OMNI_RING = circle(...OMNI, 8.5, 19), PLAN_RING = circle(...PLAN, 8.5, 19);
const brick = '#97533f', pale = '#d9d0ba', white = '#eceae3', grey = '#8d8f8e', dark = '#26313a', slate = '#4a4e52', buff = '#b9ab92', gravel = '#8f8a82';
const box = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
const edge = (u0, v0, u1, v1) => frame(at(u0, v0), at(u1, v1));
const roof = (floor = gravel, height = .8) => ({ floor, wall: brick, height, finish: SURF.BRICK, coping: pale });
const solid = { wall: brick, finish: SURF.BRICK, blank: true };
const strip = (glassy = dark) => ({ wall: brick, finish: SURF.BRICK, glass: glassy, refl: .45, bay: 2.6, floor: 4.6, win: [.9, .5], recess: .2, bars: [1, 0] });
const NAME = letters('MUSEUM OF SCIENCE', '#f3f0e6', { font: '700 # Arial, sans-serif', size: .8 });
function threeLines(c, w, h) {
  c.clearRect(0, 0, w, h); c.fillStyle = '#f3f0e6'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [t, y, s] of [['MUSEUM', .2, .27], ['OF', .5, .16], ['SCIENCE', .8, .27]]) { c.font = `700 ${h * s}px Arial, sans-serif`; c.fillText(t, w / 2, h * y, w * .94); }
}
function hall(k) {
  const y0 = 4.4, y1 = 18.6, base = box(21.4, 74.2, 27.8, 49.4), mid = k.lod < 2;
  mass(k, base, y0 + 1.1, y1, solid, roof('#dcdad3'));
  clad(k, box(21.1, 74.5, 27.8, 49.7), y0, y0 + 1.1, pale, { h: 1.1, calm: true });
  flat(k, box(21.1, 74.5, 27.8, 49.7), y0, '#4d4a45', { finish: SURF.CONCRETE, down: true });
  if (mid) mass(k, box(16, 21.4, 27, 47), 0, y1 + 1.4, solid, roof());
  if (mid) roofScreen(k, y1); else k.prism(box(24, 72, 14, 30), y1, y1 + 2.6, { wall: grey, blank: true, metal: .3 }, '#a7a6a1');
  hallEnds(k, base, y0, y1);
  hallStair(k);
  const f = side([21.4, 49.4], [74.2, 49.4]), legs = 6;
  if (mid) for (let i = 0; i < legs; i++) for (const v of [48.4, 39]) { const [x, z] = at(24.4 + i * 9.4, v); k.cyl(x, z, .5, .5, -2.4, y0, pale, { seg: k.lod ? 10 : 24, cap: false }); }
  else k.prism(box(23, 73, 30, 47), -1.2, y0, '#2c2d2d', false);
  if (!mid) return;
  for (let i = 1; i < 6; i++) pane(k, f, i * 8.8 - .06, i * 8.8 + .06, y0 + 1.1, y1, '#6f3a2c', { d: .03 });
  for (let i = 0; i < 5; i++) {
    const s = 8.8 + i * 8.8, y = 12, blob = (ds, dy, w, h, d) => slab(k, f, s + ds - w / 2, s + ds + w / 2, .02, d, y + dy, y + dy + h, i % 2 ? '#8b8c8a' : '#7f8180', { bottom: true, metal: true });
    blob(0, -1.4, 1.7, 2.8, .3);
    if (!k.lod) { blob(-.5, .5, 1.1, 1.5, .55); blob(.55, -1.7, .9, 1.7, .5); blob(.2, -.4, 1.2, 1, .7); blob(-.75, -1.1, .6, 1.1, .6); }
  }
}
function centre(k) {
  const mid = k.lod < 2, stone = k.lod ? SURF.LIMESTONE : SURF.NONE, top = 26.4, body = box(96.8, 118.6, -8, 27);
  mass(k, box(94.4, 121.6, 18.5, 33), 0, 4.9, { wall: white, finish: stone, glass: dark, refl: .4, bay: 3.4, floor: 4.9, win: [.8, .62], recess: .35, bars: [1, 0] }, { floor: '#c9c6bd', wall: white, height: .95 });
  for (const [f, n, wrap] of [[edge(121.6, 33, 121.6, 18.5), 4, [1, 0]], [edge(94.4, 33, 121.6, 33), 8, [1, 1]], [edge(94.4, 18.5, 94.4, 33), 4, [0, 1]]]) framed(k, f, n, 0, 4.9, [.8, .62], white, { wrap });
  flank(k, body, 4.9, top - 3.6);
  k.prism(inset(tidy(body), .5), top - 3.6, top, { wall: '#3a4147', finish: SURF.PAINT, glass: dark, refl: .5, bay: 2.2, floor: 3.6, win: [.86, .84], recess: .1, bars: [0, 0], metal: .5 }, false);
  const lid = box(94.2, 119.6, -9.4, 28.2);
  clad(k, lid, top, top + .75, white, { finish: SURF.LIMESTONE, h: .75 });
  flat(k, lid, top + .75, '#e7e6e1');
  if (mid) flat(k, lid, top, white, { finish: SURF.CONCRETE, down: true });
  const f = side([98.6, 27], [118.6, 27]), g = { wall: white, finish: stone, glass: '#33424d', refl: .45, bay: 1.66, floor: 3.5, win: [.74, .72], recess: .3, bars: [0, 1] };
  k.prism(box(98.6, 118.6, 27, 27.9), 4.9, top, g, false);
  if (mid) {
    const h = edge(98.6, 27.9, 118.6, 27.9);
    for (let i = 0; i <= 6; i++) bar(k, h, i * f.L / 6 - .16, i * f.L / 6 + .16, 4.9, top, .02, .5, white, { h: 3.583 / 4, top: false, bottom: false });
    for (let j = 1; j < 6; j++) bar(k, h, 0, f.L, 4.9 + j * 3.58 - .18, 4.9 + j * 3.58 + .18, .02, .34, white, { w: f.L / 12, left: false, right: false });
    const w = side([96.8, -8], [96.8, 27]);
    face(k, w, w.L - 5, 19.6, .08, 5.6, 3.4, threeLines, { px: 256, glow: .2 });
  }
  penthouse(k, top + .75);
  mass(k, box(107, 119.4, -15, -1), 0, 33.4, solid, roof(slate));
  clad(k, box(108.6, 117.2, -13.2, -4.6), 33.4, 40.6, white, { finish: SURF.LIMESTONE, w: 8.6 / 7, h: .9, stack: true, wash: 2 });
  flat(k, box(108.6, 117.2, -13.2, -4.6), 40.6, slate);
  const [x, z] = at(112.9, -8.9);
  if (mid) { k.cyl(x, z, 1.7, 1.7, 40.6, 42.2, grey, { seg: 8, metal: true }); k.cyl(x, z, .55, 1.15, 42.2, 45.6, '#5d666c', { seg: 8, metal: true }); }
  k.cyl(x, z, .62, .1, mid ? 45.4 : 40.6, 57, '#d5d9da', { seg: 8, metal: true });
  if (!mid) return;
  crown(k, x, z);
  k.box(x, z, 2.6, .08, 56, 56.35, '#b5b9ba', { rot: here.rot, metal: true });
  for (const h of [side([107, -15], [107, -1]), side([119.4, -1], [119.4, -15])]) face(k, h, 7, 30.2, .08, 8, 4, threeLines, { px: 256, glow: .2 });
  for (const h of [edge(119.4, -15, 107, -15), edge(107, -1, 119.4, -1)]) for (let j = 0; j < 3; j++) glazed(k, h, 2.2 + j * 2.9, 4 + j * 2.9, 27.8, 31.4, { rows: 2, frame: white, glass: dark });
}
function wings(k) {
  const mid = k.lod < 2;
  if (mid) link(k);
  if (mid) mass(k, box(-17, -8.5, -14.8, 10.4), 0, 11.4, solid, roof());
  mass(k, box(16.3, 75.8, -15.3, 0), 0, 11.6, (i) => i === 0 ? strip() : solid, roof());
  mass(k, box(16.3, 78.9, 0, 27.9), 0, 17.4, solid, roof());
  mass(k, box(78.9, 94.4, -14, 22.3), 0, 13.4, { ...strip('#37444d'), win: [.9, .6] }, roof('#c4c1b8'));
  mass(k, box(75.8, 96.8, -32, -14), 0, 13.2, (i) => i === 0 ? strip('#3f525d') : solid, roof());
  mass(k, box(96.8, 107, -32, -8), 0, 15.6, solid, roof());
  mass(k, box(107, 177.1, -24.5, -15), 0, 13.6, solid, roof());
  mass(k, box(118.6, 158, -15, 12), 0, 14.4, { ...strip(), win: [.94, .42] }, roof('#dcdad3'));
  eastEnd(k, { ...strip(), win: [.92, .55] });
  deck(k, box(158, 208, -3, 14), 11.6, roof(slate));
  mass(k, box(121.6, 172.8, 12, 18.9), 0, 4.7, { wall: white, finish: k.lod ? SURF.LIMESTONE : SURF.NONE, glass: dark, refl: .4, bay: 3.2, floor: 4.7, win: [.84, .58], recess: .5, bars: [1, 0] }, { floor: '#a19d94', wall: white, height: 1.1 });
  framed(k, edge(121.6, 18.9, 172.8, 18.9), 16, 0, 4.7, [.84, .58], white);
  if (mid) { k.prism(box(121.6, 158, 12, 14.5), 4.7, 9.6, { ...strip(), win: [.94, .8] }, false); flat(k, box(121.6, 158, 12, 14.5), 9.6, slate); }
  const D = [at(177.1, -3.1), ...Array.from({ length: (mid ? 12 : 4) + 1 }, (_, i) => { const a = Math.PI + Math.PI * i / (mid ? 12 : 4); return at(191.8 + Math.cos(a) * 14.7, -17.3 + Math.sin(a) * 14.7); }), at(206.5, -3.1)];
  mass(k, D, 0, 18.4, solid, roof(slate, 1.2));
  theatre(k, D, 18.4);
  if (mid) { ledge(k, D, 18.9, PROFILE.band, pale); const a = P(186, -21, 18.9), b = P(197, -11, 18.9), c = P(197, -21, 18.9), d = P(186, -11, 18.9); beam(k, a, b, .5, '#d2d0c9'); beam(k, c, d, .5, '#d2d0c9'); }
  clad(k, circle(...PLAN, 9, [20, 12, 8][k.lod]), 0, 15.6, pale, { finish: SURF.LIMESTONE, w: 1.41, h: .975 });
  if (mid) drum(k, ...PLAN, 9.3, 9.3, 15.2, 16, white, { seg: 32, h: .8, cap: white });
  gored(k, ...PLAN, 8.6, mid ? 16 : 15.6, 6.6, '#f1f1ee', { seg: mid ? 32 : 18, rings: mid ? 8 : 6 });
  planetarium(k, DRUM_RING, OMNI);
  gored(k, ...OMNI, 8.7, 9.8, 6.4, '#f1f1ee', { seg: mid ? 32 : 18, rings: mid ? 8 : 6 });
  if (!mid) return;
  roofTurbines(k);
  planting(k, OMNI);
  if (!k.lod) for (const [c, y, h] of [[PLAN, 16, 6.6], [OMNI, 9.8, 6.4]]) seams(k, ...c, c === PLAN ? 8.6 : 8.7, y, h, 32, 8, { colour: '#dededa' });
  const river = edge(121.6, 18.9, 172.8, 18.9);
  bar(k, river, -.4, river.L + .4, 4.1, 4.9, .02, .8, white, { h: .8, rear: .85 });
  if (!k.lod) for (let s = .6; s < river.L; s += 5.6) bar(k, river, s - .18, s + .18, 0, 4.1, .35, .7, white, { h: 4.1 / 5, rear: 1, top: false, bottom: false });
  const road = edge(176.9, -24.5, 107, -24.5);
  for (let s = 5; s < road.L - 3; s += 8.8) for (const [a, b] of [[.9, 4.2], [7.4, 10.6]]) glazed(k, road, s, s + 5.6, a, b, { cols: 4, glass: dark });
  const door = side([96.8, -32], [75.8, -32]);
  pane(k, door, 1.4, door.L - 1.4, 5, 7.6, '#7f3f30', { d: .1, finish: SURF.PAINT });
  slab(k, door, 1, door.L - 1, .1, 4.6, 4.2, 4.8, '#c9ccca', { bottom: true, metal: true });
  for (const s of [2, 7.5, 13, door.L - 2]) slab(k, door, s - .13, s + .13, 4, 4.26, 0, 4.2, '#7d8385', { metal: true });
  face(k, door, door.L / 2, 6.3, .14, 17.5, 1.9, NAME, { px: 512, glow: .35 });
  const west = edge(75.8, -15.3, 16.3, -15.3);
  for (const [a, b] of [[4.6, 5.3], [10.8, 11.6]]) bar(k, west, 0, west.L, a, b, .02, .22, pale, { h: b - a });
  for (const [u, v, w, d, y, h] of [[34, 6, 9, 5, 17.4, 2], [52, 8, 12, 6, 17.4, 2.4], [70, 10, 6, 7, 17.4, 1.8], [103, -26, 6, 6, 15.6, 2], [136, -2, 12, 3, 14.4, 1.2], [150, -20, 5, 3, 13.6, 1.4], [86, -26, 3, 3, 13.2, 1.5]]) here.box(k, u - w / 2, u + w / 2, v - d / 2, v + d / 2, y, y + h, grey, { metal: true });
}
function garage(k) {
  const r = tidy(GARAGE), n = 5, h = 14.6 / n, core = inset(r, 1.4);
  k.prism(core, 0, 14, { wall: '#2a2825', finish: SURF.CONCRETE, blank: true }, false);
  for (let i = 0; i < n; i++) {
    const y = (i + 1) * h;
    around(r).forEach((f, q) => {
      const m = Math.max(1, Math.round(f.L / 9.2)), uv = skin(k, f, y - 1.55, y - .05, buff, { w: f.L / m / 4, h: 1.5, calm: true });
      if (!k.lod) streaks(k, f, y - .05, Array.from({ length: m * 4 }, (_, j) => [f.L * (j + .3 + .08 * ((j * 3 + i * 7 + q) % 6)) / m / 4, .5 + .6 * ((j * 7 + i * 3 + q) % 5) / 5, .6 + .8 * ((j * 5 + i * 11 + q * 2) % 7) / 7, j]).filter((_, j) => (j * 3 + i + q) % 4 < 2), buff, uv, { dark: .76 });
    });
    if (k.lod < 2) flat(k, r, y - 1.55, '#6f6858', { finish: SURF.CONCRETE, down: true });
  }
  flat(k, r, 13.9, gravel);
  if (k.lod === 2) return;
  garageTrim(k, GARAGE, n, h);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length], f = { L: Math.hypot(b[0] - a[0], b[1] - a[1]) }, m = Math.max(1, Math.round(f.L / 9.2));
    for (let j = 0; j <= m; j++) { const t = j / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, c = [357, 76], l = Math.hypot(c[0] - x, c[1] - z); clad(k, rect(x + (c[0] - x) / l * .9, z + (c[1] - z) / l * .9, .7, .7, here.rot), 0, 13, '#9d917b'); }
  });
  for (const [u, v] of [[-24, -37], [-24, 23], [-100, -37], [-100, 23]]) { const b = box(u - 3.4, u + 3.4, v - 3.2, v + 3.2); k.prism(b, 13.9, 17.4, solid, false); flat(k, b, 17.4, pale); }
  const [x, z] = at(-30.8, 25.9);
  k.prism(box(-33.4, -28.2, 23.8, 28), 13.9, 16.4, solid, false); flat(k, box(-33.4, -28.2, 23.8, 28), 16.4, pale);
  drum(k, x, z, 2, 2, 16.4, 17.1, '#dfe0dc', { seg: k.lod ? 10 : 18, h: .7 }); k.dome(x, z, 2.05, 17.1, 1.9, '#c3c9cb', { seg: 18, rings: 5, metal: true });
  if (!k.lod) seams(k, x, z, 2.05, 17.1, 1.9, 18, 5, { slot: 8 });
}
export const science = [
  { name: 'Museum of Science', home: HOME, anchor: at(112.9, -8.9), height: 57, outline: [MAIN, HALL, OMNI_RING, PLAN_RING], cut: [MAIN, HALL, OMNI_RING, PLAN_RING], wide: true, ghost: true, walls: MUSEUM_WALLS, error: [.2, 1, 3.5], build(k) { wings(k); hall(k); centre(k); } },
  { name: 'Museum of Science garage', home: HOME, height: 19, outline: [GARAGE, circle(...at(-30, 28.4), 2.4, 10)], cut: [GARAGE], wide: true, ghost: true, error: [.2, 1, 3.5], build: garage }
];
