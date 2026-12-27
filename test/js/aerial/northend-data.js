// Where the North End shopfronts of northend-shops.js stand, in civic metres. Data only (buildings.js and world.js read it too).
// Each wall is the map's own footprint line, listed left to right as seen from the street, so its normal points out over the pavement.
// How each was matched (OpenStreetMap address and place points, then the photographs): _review/northend-shops/SOURCES.txt.
import { HANOVER } from './hanover-data.js';
export const WALLS = {
  mikes: [[213.4, -477.3], [220.3, -485.9]],                  // 300 Hanover St
  vittoria: [[204.2, -464.9], [213.8, -477]],                 // 290-296 Hanover St
  modern: [[173.1, -394.6], [167.7, -386.6], [164.2, -381.5]],   // 257-263 Hanover St: the cream front, then the red-brick one
  umberto: [[204.83, -436.16], [199.63, -430.09]],            // 289 Hanover St, one part of a longer wall
  giacomos: [[277.6, -531.3], [273.7, -526.1]],               // 355 Hanover St
  cantina: [[281.5, -567.2], [287.1, -575]],                  // 346 Hanover St
  neptune: [[69.1, -383.3], [66.1, -377.1]],                  // 63 Salem St
  monicas: [[125, -592.2], [132.2, -586.7]],                  // 67 Prince St
  bovas: [[108.6, -588.2], [108.8, -591.4], [108.7, -593], [106.9, -596.1], [104.8, -598.1], [98.2, -603.1]],     // 134 Salem St, round the corner into Prince St
  regina: [[-9, -613.8], [-3.7, -614], [-1.8, -614.6], [-0.2, -615.6], [1, -617.1], [1.8, -618.9], [2, -620.8], [1.5, -629.4]],   // 11 1/2 Thacher St, round the corner into North Margin St
};
// The walls in one district's metres. buildings.js leaves out the house door, its step and the cellar vents it would put there.
let cache = {};
export function claims(district, convert) {
  return cache[district] ||= [WALLS, HANOVER].flatMap((set, slim) => Object.values(set).flatMap(l => l.slice(1).map((b, i) => Object.assign([convert('civic', district, ...l[i]), convert('civic', district, ...b)], { slim }))));
}
export const claimed = (list, x, z) => list.some(([a, b]) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), s = ((x - a[0]) * dx + (z - a[1]) * dz) / L;
  return s > -.1 && s < L + .1 && Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / L < .7;
});
// What the buildings above these shops are really built of, from the photographs (the map has no tag and picked at random): [shop, wall piece, style, brick colour].
const BUILT = [['regina', 1, 'brick'], ['umberto', 0, 'brick'], ['giacomos', 0, 'brick'], ['modern', 0, 'limestone'], ['modern', 1, 'brick'], ['vittoria', 0, 'brick', '#dba964'], ['monicas', 0, 'brick']];
// A point 3 m behind the middle of each of those walls, in one district's metres, with its style. world.js colours the building round it.
export const builtOf = (district, convert) => BUILT.map(([shop, i, style, brick]) => {
  const [a, b] = WALLS[shop].slice(i, i + 2), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  return [convert('civic', district, (a[0] + b[0]) / 2 + dz / L * 3, (a[1] + b[1]) / 2 - dx / L * 3), style, brick];
});
