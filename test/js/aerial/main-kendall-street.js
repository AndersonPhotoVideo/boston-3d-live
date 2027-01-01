import { SURF, beam, rng } from './kit.js';
import { globes, leafOut } from './park-parts.js';
import { slab, quad, tone, frame, pit, rack, bin, cabinet, post, bike, bollard, grass, swing } from './cambridge-parts.js';
import { single } from './stuart-masonry.js';
import { axis, place, westEnd, squareEnd, canalEnd, hedges } from './main-kendall-plan.js';

const BLACK = '#17191b', STEEL = '#9aa1a3';
function mast(k, x, z, s, glow, i) {
  const top = 8.2, d = -s; k.cyl(x, z, .2, .17, 0, .7, BLACK, { seg: 10 }); k.cyl(x, z, .1, .07, .7, top, BLACK, { seg: 8, cap: false });
  let a = [x, top - .9, z]; for (const [o, y] of [[.5, top - .1], [1.2, top + .28], [2.1, top + .3]]) { const b = [x, y, z + d * o]; beam(k, a, b, .075, BLACK); a = b; }
  k.cyl(x, z + d * 2.1, .08, .2, top + .04, top + .3, BLACK, { seg: 8 }); k.cyl(x, z + d * 2.1, .17, .1, top - .14, top + .05, '#efe6cf', { seg: 8 }); glow.push([x, top - .05, z + d * 2.1, '#ffe2b4']);
  const c = ['#1f7a8c', '#e07a2f', '#3b6fb0'][i % 3];
  for (const e of [-1, 1]) { beam(k, [x, 5.9, z], [x + e * .72, 5.9, z], .035, BLACK); beam(k, [x, 4.2, z], [x + e * .72, 4.2, z], .035, BLACK); const f = e > 0 ? frame([x + .12, z], [x + .7, z]) : frame([x - .7, z], [x - .12, z]); for (const g of [f, frame(f.b, f.a)]) { slab(k, g, 0, .58, 4.22, 5.88, 0, .015, e > 0 ? c : '#f0eee6'); slab(k, g, .08, .5, 4.5, 4.9, .015, .02, e > 0 ? '#f0eee6' : c); } }
}
function plank(k, p) {
  const f = frame([p.x - 1.1, p.z], [p.x + 1.1, p.z]); for (const o of [-.22, 0, .22]) slab(k, f, 0, 2.2, .42, .48, o - .09, o + .09, '#26292b', { rear: true }); for (const t of [.2, 1.1, 2]) slab(k, f, t - .03, t + .03, 0, .42, -.26, .26, '#26292b', { rear: true });
  for (const t of [.55, 1.65]) slab(k, f, t - .025, t + .025, .48, .68, -.28, .28, '#3a3e40', { rear: true });
}
function dock(k, x0, n, z) {
  for (let i = 0; i < n; i++) { const x = x0 + i * .82; slab(k, frame([x - .12, z - .9], [x + .12, z - .9]), 0, .24, 0, .82, -.16, .16, '#3b4043', { rear: true }); slab(k, frame([x - .1, z - .9], [x + .1, z - .9]), 0, .2, .5, .78, .16, .18, '#1f6fb4'); if (i % 4 !== 2) bike(k, x, z - .1, Math.PI / 2, '#1f6fb4', i); }
  slab(k, frame([x0 - .5, z - .8], [x0 + n * .82 - .3, z - .8]), 0, n * .82 + .2, 0, .06, -.3, .3, '#55595a', { rear: true });
  const f = frame([x0 - 1.7, z - .6], [x0 - .9, z - .6]); for (const g of [f, frame(f.b, f.a)]) slab(k, g, 0, .8, 0, 2.1, 0, .14, '#1f6fb4'); slab(k, f, .1, .7, 1, 1.9, .14, .15, '#e9edee');
}
function shelter(k, x, z) {
  const f = frame([x - 2.3, z], [x + 2.3, z]); for (const t of [.05, 1.55, 3.05, 4.55]) for (const o of [0, 1.35]) if (!o || t < .1 || t > 4.5) slab(k, f, t - .045, t + .045, 0, 2.5, o - .045, o + .045, '#3a3f42', { rear: true });
  slab(k, f, -.15, 4.75, 2.5, 2.62, -.2, 1.65, '#3a3f42', { rear: true }); for (const y of [.25, 2.3]) slab(k, f, 0, 4.6, y, y + .06, -.03, .03, '#3a3f42', { rear: true }); slab(k, f, .5, 3.3, .44, .5, .25, .6, '#6f7779', { rear: true }); for (const t of [.8, 3]) slab(k, f, t - .03, t + .03, 0, .44, .35, .5, '#3a3f42', { rear: true });
  const e = frame([x + 2.28, z + .1], [x + 2.28, z + 1.25]); for (const g of [e, frame(e.b, e.a)]) { slab(k, g, 0, 1.15, .4, 2.2, 0, .05, '#2c5f7a'); slab(k, g, .1, 1.05, 1.1, 2.1, .05, .06, '#e6c15a'); }
}
function parasol(k, x, z, c) {
  k.cyl(x, z, .28, .28, 0, .08, '#3a3f42', { seg: 10 }); k.cyl(x, z, .03, .03, 0, 2.5, '#d8d6cd', { seg: 6, cap: false }); const n = 8, r = 1.45, P = i => [x + Math.cos(i / n * 6.2832) * r, 2.15, z + Math.sin(i / n * 6.2832) * r];
  for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), m = (i + .5) / n * 6.2832, N = [Math.cos(m) * .5, .9, Math.sin(m) * .5]; quad(k, [a, b, [x, 2.75, z]], [tone(k, i % 2 ? c : '#1f2122')], N, SURF.CANVAS); quad(k, [a, b, [x, 2.72, z]].map(q => [q[0], q[1] - .03, q[2]]), [tone(k, i % 2 ? c : '#1f2122', .5)], N.map(v => -v), SURF.CANVAS); }
  k.cyl(x, z, .42, .42, .7, .74, '#c9ccca', { seg: 12 }); for (const a of [.6, 2.7, 4.8]) { const q = [x + Math.cos(a) * .85, z + Math.sin(a) * .85]; k.box(q[0], q[1], .38, .38, .42, .47, '#2b2e30', { rot: -a }); for (const [u, v] of [[-.15, -.15], [.15, .15], [-.15, .15], [.15, -.15]]) k.box(q[0] + u, q[1] + v, .046, .046, 0, .42, '#2b2e30'); }
}
function crib(k, x, z, w, d, seed, h = .5) {
  const R = rng(seed), f = frame([x - w / 2, z], [x + w / 2, z]); slab(k, f, 0, w, 0, h, -d / 2, d / 2, '#b3afa5', { finish: SURF.CONCRETE, lo: .74, rear: true }); quad(k, [f.at(.12, -d / 2 + .12, h + .01), f.at(w - .12, -d / 2 + .12, h + .01), f.at(w - .12, d / 2 - .12, h + .01), f.at(.12, d / 2 - .12, h + .01)], [tone(k, '#47372b')], [0, 1, 0], SURF.GRAVEL);
  for (let t = .35; t < w - .2; t += .55) { const o = (R() - .5) * (d - .6); if (R() < .55) grass(k, x - w / 2 + t, z + o, .5 + R() * .2, ['#71803f', '#8a8f52', '#66783f'][Math.floor(R() * 3)], R, h); else k.dome(x - w / 2 + t, z + o, .3 + R() * .12, h - .02, .34 + R() * .16, ['#55723e', '#698549'][Math.floor(R() * 2)], { seg: 7, rings: 3, finish: SURF.SHRUB }); }
}
function stretch(name, s, x0, x1, more) {
  const fill = single(k => {
    const glow = [], { plan } = s; plan.lamps.forEach((p, i) => mast(k, p.x, p.z, p.s, glow, i)); plan.trees.forEach((p, i) => pit(k, p.x, p.z, p.s, 400 + i)); plan.racks.forEach((p, i) => rack(k, p, i)); plan.benches.forEach(p => plank(k, p));
    plan.bins.forEach(p => bin(k, p)); plan.boxes.forEach((p, i) => cabinet(k, p, i)); plan.posts.forEach((p, i) => post(k, p, i)); more(k); leafOut(k); globes(k, glow, .2, 6);
  });
  return { name: 'Main Street in Kendall furniture, ' + name, home: 'kendall', bare: true, open: true, height: 10, error: [.2, 1, 3], outline: [[[x0, -34], [x1, -34], [x1, 30], [x0, 30]].map(place)], build(k) { if (k.lod > 1) return; fill(k); swing(k, axis); } };
}
export const kendallStreet = [
  stretch('Ames Street', westEnd, 145, 428, k => { dock(k, 166, 13, -14.4); crib(k, 205, -11.6, 6, 1.5, 3); crib(k, 246, -11.6, 6, 1.5, 4); for (const x of [380, 400]) crib(k, x, 12, 4.4, 1.2, x); }),
  stretch('the Square', squareEnd, 428, 604, k => { shelter(k, 474, -11); for (const x of [470.8, 477.4]) bin(k, { x, z: -11 }); for (const [x, z, w] of [[446, -14, 6], [456, -13, 5], [439, 12.4, 5]]) crib(k, x, z, w, 1.3, x); for (let i = 0; i < 6; i++) bollard(k, 571 + i * 2.2, 13.3 + i * .36, '#2b2e30'); }),
  stretch('Third Street to the canal', canalEnd, 604, 800, k => { dock(k, 668, 20, -13); for (const [x, z] of [[650, -18], [654, -16.4], [658, -18.4], [662, -16.6]]) parasol(k, x, z, '#f2c832'); for (const [a, b] of hedges) slab(k, frame([a, -8.4], [b, -8.4]), 0, b - a, 0, .85, -.45, .35, '#4f6b3a', { finish: SURF.SHRUB, rear: true, lo: .7 }); }),
];
