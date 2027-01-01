import { corner, box4, placer, slab, toS, SURF } from './corner-parts.js';
import { PARTS, SIZE, STREET_SIGNS, lightLine, band } from './hero-street-parts.js';

const Q = Math.PI / 2;
const WASHINGTON = [
  ['basketLamp', 36, 4.9, Q], ['basketLamp', 62, 4.9, Q], ['basketLamp', 23.5, -5.6, Q], ['basketLamp', 49.5, -5.6, Q],
  ['bowl', 14, 5.6], ['bowl', 29, 5.4], ['bowl', 42, 5.4], ['bowl', 55, 5.4], ['bowl', 20, -6.2], ['bowl', 44, -6.2], ['bowl', 70, -6],
  ['news', 17.5, 5.6, Math.PI], ['relay', 25.5, 5.6, Math.PI], ['belly', 32.5, 5.6, -Q], ['belly', 47, -6.4, Q], ['kiosk', 66.5, 5.3, Q], ['kiosk', 52, 5.2, Q],
  ['cart', 27, -6, 0, 'pretzel'], ['cart', 39, 5.6, 0, 'fruit'], ['table', 45.5, 5.7], ['table', 48.6, 5.9], ['table', 56, -6.2], ['table', 59.2, -6.5],
];
const SOUTH = [
  ['basketLamp', -28.5, -4.6, Q], ['basketLamp', -54.5, -4.6, Q], ['basketLamp', -16, 5.6, Q], ['basketLamp', -42, 5.4, Q],
  ['bowl', -13, 6.6], ['bowl', -25, 6.4], ['bowl', -38.6, 6.2], ['bowl', -51.5, 5.8], ['bowl', -31, -5], ['bowl', -41, -5], ['bowl', -57, -4.8],
  ['news', -18.7, 6.8, Math.PI], ['relay', -22, 6.8, Math.PI], ['belly', -33, -5.2, -Q], ['belly', -48.4, 6, Q], ['kiosk', -35, 5.6, Q], ['kiosk', -47.5, -4.6, Q], ['cart', -45.4, 6, 0, 'fruit'],
  ['table', -24.6, -5.2], ['table', -36.4, -5.2], ['table', -58, 5.6],
];
const POSTS = [[26, -3.4], [35, 4.2], [44, -3.2], [56, 3.9], [65, -3.1], [80.5, 3.7], [83, -3], [104.5, 3.2], [113, -3]];
const WINTER = [
  ...POSTS.map(([x, z]) => ['basketLamp', x, z, Q]),
  ['bowl', 31.5, 4.1], ['bowl', 53.4, 3.9], ['bowl', 78.5, 3.5], ['bowl', 101.5, 3.6], ['belly', 58, -3.2, 0], ['belly', 94.5, 3.9, Math.PI], ['news', 39, 4.3, Math.PI], ['kiosk', 61.6, -3, Q], ['rack', 85, 3.6], ['rack', 86.2, 3.6], ['rack', 87.4, 3.6],
];
const JERSEY = [
  ['yearLamp', 39, 5.6, Q], ['yearLamp', 54, 5.6, Q], ['yearLamp', 69, 5.6, Q], ['yearLamp', 84, 5.6, Q], ['yearLamp', 99, 5.6, Q], ['yearLamp', 114, 5.6, Q], ['yearLamp', 129, 5.6, Q],
  ['trough', 29, 5.8], ['trough', 44, 5.8], ['trough', 59, 5.8], ['trough', 74, 5.8], ['trough', 120, 5.8],
  ['cart', 34, 7.4, 0, 'sausage'], ['cart', 64, 7.4, 0, 'peanuts'], ['cart', 79, 7.4, 0, 'program'], ['cart', 124, 7.2, 0, 'sausage'],
  ['barrier', 89, 5.5, 0], ['barrier', 91.4, 5.5, 0], ['barrier', 93.8, 5.5, 0], ['barrier', 96.2, 5.5, 0], ['barrier', 102, 5.5, 0], ['barrier', 104.4, 5.5, 0], ['barrier', 106.8, 5.5, 0], ['barrier', 109.2, 5.5, 0],
  ['detector', 98, 9.2, 0], ['detector', 99.6, 9.2, 0], ['detector', 101.2, 9.2, 0], ['detector', 102.8, 9.2, 0],
  ['redBin', 31.5, 7.2], ['redBin', 51, 5.7], ['redBin', 67, 7.2], ['redBin', 87, 7], ['redBin', 117, 5.7], ['rack', 47.5, 6, Q], ['rack', 48.7, 6, Q], ['rack', 49.9, 6, Q], ['blade', 17, 5.4, 0], ['blade', 143, 5.4, 0],
];
const AXES = { crossing: { home: 'common', at: [402, -6], turn: Math.atan2(-.772, .636) }, winter: { home: 'common', at: [402, -6], turn: Math.atan2(-.525, -.851) }, jersey: { home: 'fenway', at: [-61, -156], turn: Math.atan2(-.938, -.345) } };
export const heroStreetPlan = [['crossing', WASHINGTON], ['crossing', SOUTH], ['winter', WINTER], ['jersey', JERSEY]].map(([a, list]) => ({ ...AXES[a], list }));

const footprint = ([kind, x, z, rot = 0]) => { const [w, d] = SIZE[kind], r = typeof rot === 'number' ? rot : 0; return box4(-w, w, -d, d).map(placer([x, z], r)); };
const set = (F, list) => list.forEach(([kind, x, z, rot = 0, what], i) => PARTS[kind](F, x, z, rot, i, what));
const stretch = (name, axis, list, box, height, more = () => {}) => corner({ name, key: 'hero-streets', signs: STREET_SIGNS, ...AXES[axis], outline: [box4(...box)], solid: list.map(footprint), height, bulb: .15, pool: 3.4, error: [.12, .5, 2], draw: F => { set(F, list); more(F); } });
const walks = ({ k }, rows) => { for (const [x0, x1, a, b] of rows) { band(k, x0, x1, a, b, '#a79f93', { joints: 1.5 }); const e = Math.abs(a) < Math.abs(b) ? a : b; band(k, x0, x1, e - .16, e + .16, '#c5c0b4', { y: .035, finish: SURF.GRANITE }); } };
export const heroStreets = [
  stretch('Downtown Crossing, Washington Street north', 'crossing', WASHINGTON, [9, 74, -7, 7], 4.6, F => walks(F, [[18, 72, 4.1, 8.5], [13, 72, -9.6, -4.9]])),
  stretch('Downtown Crossing, Washington Street south', 'crossing', SOUTH, [-64, -12, -6, 7.6], 4.6, F => walks(F, [[-62, -14, -7.7, -4], [-62, -14, 4.8, 9.3]])),
  stretch('Winter Street lights', 'winter', WINTER, [20, 116, -4, 5], 4.8, F => { const dots = POSTS.slice(1).flatMap((b, i) => [[4.35, .5], [3.95, .75]].flatMap(([y, sag]) => lightLine(F, POSTS[i], b, y, 18, sag))); if (!F.k.lod) F.k.bulbs(dots, .045, 2); }),
  stretch('Jersey Street on game day', 'jersey', JERSEY, [16, 144, 4.8, 10], 5.4),
];
