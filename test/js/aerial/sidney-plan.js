import { layout } from './street-layout.js';

const young = { space: 15, off: 1.35, each: R => ({ v: R() < .6 ? 2 : 1, size: .6 + R() * .2 }) }, rules = { trees: young, racks: { space: 52 }, benches: false, papers: false, bins: false, boxes: { space: 90 }, posts: { space: 40 }, meters: false, pots: false };
const post = ([x, z], r = .22) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
export const SIDNEY_POLES = [[10, -3.8], [44, -4.2], [71, -4.45], [103, -4.95], [130, -5.3], [159, -5.6]], ERIE_POLES = [[11, 8.2], [43, 6.2], [72, 4.5]];
export const sidney = layout({
  axis: { at: [143, 2.5], turn: -.8215 }, seed: 977, lampEvery: 0, rules, crossings: [1, 57, 64, 104, 128, 137],
  left: [[[4, -3.05], [54, -3.6]], [[67, -3.75], [132, -4.72]], [[143, -4.8], [162, -5]]], right: [[[3, 2.75], [54, 2]], [[67, 2], [101, 1.3]], [[131, 1.25], [162, .9]]],
  doors: [[8, 4, 1], [48.5, 1.5, -1], [27, 1.5, -1], [33, 3, 1], [90, 1.6, -1], [93, 2, 1], [120, 2, 1], [152.7, 2.6, 1]], solids: SIDNEY_POLES.map(p => post(p)),
  taken: [...SIDNEY_POLES, [14.5, -4], [34.5, -4], [52, -6], [53, -5], [65.5, -6.5], [80, -4.5], [92, -5], [154.5, -5.5]],
});
export const erie = layout({
  axis: { at: [150, 20], turn: .7493 }, seed: 983, lampEvery: 0, rules: { ...rules, racks: { space: 40, side: -1 } }, crossings: [1, 40, 80],
  left: [[[6, .7], [74, -4.2]]], right: [[[5, 7.95], [74, 3.7]]], solids: ERIE_POLES.map(p => post(p)), taken: [...ERIE_POLES, [18.5, -1], [43, -3], [63.5, -4.5], [76, 5]],
});
