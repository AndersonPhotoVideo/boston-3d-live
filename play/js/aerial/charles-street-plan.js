import { layout } from './street-layout.js';

const along = (line, z) => { for (let i = 1; i < line.length; i++) if (z >= line[i][1]) { const a = line[i - 1], b = line[i], f = (z - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * f; } return line[line.length - 1][0]; };
const EAST = [[-205.65, -480], [-198.6, -500], [-192.56, -516], [-189.3, -524], [-184.05, -536]], NORTH = [[-180.6, -545.7], [-168.6, -575.1]], WEST = [[-233.77, -496], [-231.88, -500], [-226.21, -512], [-222.43, -520], [-218.65, -528], [-215.09, -536]];
const step = (line, z, off) => { const e = .01, d = [along(line, z - e) - along(line, z + e), -2 * e], l = Math.hypot(...d); return [along(line, z) - d[1] / l * off, z + d[0] / l * off]; };
export const east = (z, off) => step(EAST, z, off), north = (z, off) => step(NORTH, z, off), west = (z, off) => step(WEST, z, -off);

export const pits = [-489.5, -496.5, -503.5, -510.1, -516.7, -524.2].map(z => east(z, 1.1)).concat([-549, -556.6, -564.2, -571.8].map(z => north(z, 1.1)));
const strip = [-496.4, -503.6, -510.8, -518, -525.2].map(z => west(z, 1.15));
const thicket = [[-246.9, -526, .68], [-251.9, -520.4, .84], [-257.2, -515.4, .9], [-256.9, -510.9, .8], [-262.2, -510.9, .92], [-263.2, -506.2, .72], [-240.2, -531.8, .6]];
export const fenceLine = [-494, -500, -512, -520, -528.4].map(z => west(z, 2.3));
export const lot = [[-237.42, -494.27], [-234.14, -501.07], [-228.47, -513.07], [-221.57, -527.67], [-227.0, -527.6], [-229.09, -524], [-230.92, -520], [-232.71, -516], [-234.5, -512], [-236.29, -508], [-238.08, -504], [-239.87, -500], [-242.75, -494]];
export const lamps = [[...east(-506.8, .62), ...[-.938, -.346]], [...east(-485.6, .62), ...[-.943, -.333]], [...west(-507.2, .62), ...[.904, .427]], [...west(-528, .62), ...[.91, .41]]];
const TO_WEST = [-.938, -.346], TO_EAST = [.904, .427], DOWN = [-.34, .94], UP = [.42, -.907];
export const posts = [[...east(-493, .5), UP, 'access'], [...east(-500.1, .5), UP, 'access'], [...east(-513.2, .5), TO_WEST, 'stop'], [...east(-520.6, .5), UP, 'hours'], [...west(-500, .5), DOWN, 'stop'], [...west(-521.6, .5), TO_EAST, 'hours']];
const box = ([x, z], w = .4) => [[x - w / 2, z - w / 2], [x + w / 2, z - w / 2], [x + w / 2, z + w / 2], [x - w / 2, z + w / 2]];
const thin = (a, b, w = .06) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / d * w, (b[0] - a[0]) / d * w]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; };
const size = (i, a, b) => a + (i * .618 % 1) * (b - a);
export const charlesStreet = layout({
  lampEvery: 0, seed: 1201, rules: {},
  grove: [...pits.map(([x, z], i) => [x, z, 2, size(i, .72, .86)]), ...strip.map(([x, z], i) => [x, z, 2, size(i + 3, .74, .92)]), ...thicket.map(([x, z, s], i) => [x, z, i % 3 === 1 ? 1 : 2, s])],
  solids: [...lamps.map(p => box(p, .3)), ...posts.map(p => box(p, .12)), ...fenceLine.slice(1).map((p, i) => thin(fenceLine[i], p))],
});
