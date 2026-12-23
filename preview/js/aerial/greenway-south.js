import { SURF, inside, rng, inset, tidy } from './kit.js';
import { bench, shrub, conifer, foliage, leafOut, path, LAWN } from './park-parts.js';
import { lawnCuts } from '../lawns.js';

const A = [[240.5, 633], [246, 625.5], [285, 599.5], [289.5, 601.5], [313.8, 636], [275.8, 660.2], [264.5, 664]];
const B = [[303, 586.8], [352, 556], [369, 543.8], [391, 526.8], [404.2, 530.4], [428.8, 558.4], [411.8, 571], [335.2, 621.2], [330.5, 622.2], [312, 601.5]];
const oval = (x, z, a, b, r, n = 22) => Array.from({ length: n }, (_, i) => { const h = i / n * 2 * Math.PI, u = Math.cos(h) * a, v = Math.sin(h) * b; return [x + u * Math.cos(r) - v * Math.sin(r), z + u * Math.sin(r) + v * Math.cos(r)]; });
const GREENS = [oval(285, 631.5, 17.5, 13.2, 1.45), [[346, 578.5], [354.5, 578.8], [353.5, 586], [346, 597], [337, 607], [330.5, 615], [329, 604], [333, 592], [338, 583]], [[393, 541], [400, 536.5], [410, 548], [411, 558], [404, 568], [394, 574.5], [381, 574], [377, 571.5], [380, 564], [387, 550]]];
const PATHS = [
  [[274.9, 661.6], [274, 655.1], [269.5, 639.6], [268.8, 632.1], [270.6, 620.7], [273, 617.7], [278.3, 607.5], [284, 597.5]],
  [[244.8, 623.9], [251.1, 626.7], [260.8, 625.8], [266.1, 623.7], [270.6, 620.7]],
  [[301.2, 584.6], [317.3, 587], [326.5, 583.2], [339.6, 573.5], [347.5, 573.9], [358.5, 576], [365.1, 576.4]],
  [[365.1, 576.4], [360.2, 580.2], [356, 589], [348.7, 599.6], [339, 610], [332.7, 619.1], [329.9, 624.2]],
  [[400.6, 524.1], [393.4, 531.6], [384.6, 546], [376.3, 563.7], [372.7, 570], [365.1, 576.4]],
  [[365.1, 576.4], [371, 576.7], [382.8, 578.3], [388.3, 581.4], [391.9, 587]],
];
const EVERGREENS = [[258.2, 632.6, 9], [278.8, 614.5, 7], [301.5, 637.8, 10], [304.5, 631.5, 8], [272.4, 650.8, 6.5], [328.7, 571.5, 7], [333.6, 567.2, 6], [320.7, 580.3, 8.5], [360.3, 602, 9], [375.6, 581.8, 8], [367.7, 550.9, 8.5], [414.5, 564.6, 7], [363, 570.8, 5]];
const TREES = [[250.5, 632.5], [256, 641], [263.5, 650], [262.8, 617.8], [272.5, 609.2], [287.5, 607], [296, 615], [302.5, 624], [290.5, 648.5], [283, 654.5], [308, 634],
  [311, 582.8], [322, 575.5], [331, 580], [344, 565.5], [354, 560], [361.5, 562], [372, 555.5], [382, 541.5], [396, 530.5], [408, 540.5], [418.5, 552.5], [411.5, 565.8], [396, 578.5], [384, 584.5], [371, 591.5], [353, 603.5], [342.5, 611], [323, 603.5], [317, 596], [326, 611.5], [350, 569]];

const off = (p, l) => { let m = 1e9; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], d = [b[0] - a[0], b[1] - a[1]], f = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); m = Math.min(m, Math.hypot(p[0] - a[0] - d[0] * f, p[1] - a[1] - d[1] * f)); } return m; };
const planted = p => (inside(p, A) || inside(p, B)) && !GREENS.some(g => inside(p, g)) && PATHS.every(l => off(p, l) > 1.5);

const BEDS = ring => {
  const R = rng(Math.round(ring[0][0])), t = inset(ring, 1.3), xs = t.map(p => p[0]), zs = t.map(p => p[1]), out = [];
  for (let x = Math.min(...xs); x < Math.max(...xs); x += 2.4) for (let z = Math.min(...zs); z < Math.max(...zs); z += 2.4) {
    const p = [x + (R() - .5) * 1.5, z + (R() - .5) * 1.5], q = R();
    if (!inside(p, t) || !planted(p) || EVERGREENS.some(e => Math.hypot(e[0] - p[0], e[1] - p[1]) < 2) || TREES.some(e => Math.hypot(e[0] - p[0], e[1] - p[1]) < .9)) continue;
    out.push({ p, q, kind: (Math.sin(p[0] * .21 + 1) + Math.cos(p[1] * .17 + p[0] * .05) + 2) / 4 });
  }
  return out;
};
let plan;

export const greenwaySouth = [{
  name: 'Greenway gardens, Congress Street to Oliver Street', home: 'civic', ghost: true, bare: true, open: true, height: 9, outline: [[...A.slice(0, 5), ...B, ...A.slice(5)]], error: [.12, .55, 2.6], trees: TREES,
  walls: EVERGREENS.map(([x, z]) => [[x - .4, z - .4], [x + .4, z - .4], [x + .4, z + .4], [x - .4, z + .4], [x - .4, z - .4]]),
  build(k, home, world) {
    const mid = k.lod < 2, near = k.lod === 0, y = mid ? .02 : .06, tufts = [], R = rng(2008);
    plan ||= [...BEDS(A), ...BEDS(B)];
    if (world && home === 'civic') lawnCuts.set('greenway-south', { world, inside: (x, z) => (inside([x, z], A) || inside([x, z], B)) && (planted([x, z]) || PATHS.some(l => off([x, z], l) < 1.5)) });
    for (const r of [A, B]) k.cap(tidy(r), y, mid ? '#5a693c' : '#5f6a41', SURF.GRASS);
    for (const g of GREENS) k.cap(g, y + .025, LAWN, SURF.GRASS);
    for (const l of PATHS) path(k, l, 2.5, y + .05, '#988f7c', { finish: SURF.CONCRETE, edge: .12, edging: '#8f8a80' });
    for (const [x, z, h] of EVERGREENS) conifer(k, x, z, h);
    plan.forEach(({ p, q, kind }, i) => {
      if (!near && i % (mid ? 2 : 4)) return;
      const big = mid ? 1 : 1.7;
      if (q < .4) {
        const hydrangea = kind > .5;
        shrub(k, ...p, (hydrangea ? .75 : .65) * big, (hydrangea ? 1.15 : 1) * (.85 + q * .5), hydrangea ? '#66864a' : '#587640', { seed: i, leaves: 15, bloom: near && !k.mobile && i % 2 ? (hydrangea ? '#eef0de' : '#f3f1e8') : null });
      } else if (mid) {
        const lily = kind < .45, n = near ? (k.mobile ? 5 : 10) : 5;
        for (let j = 0; j < n; j++) { const a = R() * 6.28, d = R() * 1.3; tufts.push({ p: [p[0] + Math.cos(a) * d, y + .1 + R() * .2, p[1] + Math.sin(a) * d], n: [Math.cos(a) * .35, 1, Math.sin(a) * .35], q: R(), hue: lily ? .23 : .29, light: lily ? .25 : .19 }); }
        if (near && !k.mobile && i % 2) for (let j = 0; j < 4; j++) { const a = R() * 6.28, d = R() * .8; k.dome(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, .07, .42 + R() * .25, .08, lily ? '#eec43c' : '#b8283f', { seg: 5, rings: 2 }); }
      }
    });
    if (!mid) return;
    foliage(k, tufts, near ? .6 : .85); leafOut(k);
    for (const [x, z, f] of [[266.6, 634, [1, 0]], [267.4, 640.6, [1, -.25]], [276.6, 606.6, [-.87, -.5]], [357.6, 590.6, [-.85, -.5]], [351, 600.4, [-.8, -.6]], [381.4, 555.8, [-.9, -.42]], [342, 571.6, [0, 1]], [386, 577.6, [-.3, 1]]]) bench(k, x, z, f);
  },
}];
