import { SURF, beam } from './kit.js';
import { frame } from './cambridge-parts.js';
import { ellipse, cutout, tube } from './corner-parts.js';
import { local } from './common-north-parts.js';

const I = { finish: SURF.IRON }, E = { finish: SURF.LACQUER }, STEEL = '#a9afb1', RUBBER = '#1b1c1d', flat = frame([0, 0], [1, 0]);
const loop = (x, y, r, n) => { const p = ellipse(x, y, r, r, n).map(([a, b]) => [a, b, 0]); return [...p, p[0]]; };

function wheel(k, x, r) {
  const y = r + .036;
  tube(k, loop(x, y, r - .018, 22), .036, RUBBER); tube(k, loop(x, y, r - .045, 22), .02, STEEL, I);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, s = i % 2 ? .03 : -.03; beam(k, [x + Math.cos(a + .5) * .02, y + Math.sin(a + .5) * .02, s], [x + Math.cos(a) * (r - .05), y + Math.sin(a) * (r - .05), 0], .006, STEEL, I); }
  cutout(k, flat, ellipse(x, y, .024, .024, 8), -.05, .05, STEEL, I);
}
export function cycle(k, x, z, rot, colour, seed) {
  const r = .345, hub = r + .036, bb = [-.07, .32, 0], seat = [-.21, .78, 0], head = [.335, .8, 0], fork = [.375, .68, 0], W = [-.53, hub], F = [.53, hub];
  local(k, x, z, rot, () => {
    wheel(k, W[0], r); wheel(k, F[0], r);
    for (const [a, b, w] of [[bb, seat, .034], [bb, fork, .042], [[-.2, .745, 0], [.345, .775, 0], .034], [head, fork, .046]]) beam(k, a, b, w, colour, E);
    for (const s of [-.05, .05]) { beam(k, [-.07, .32, s * .6], [...W, s], .02, colour, E); beam(k, [-.2, .74, s * .5], [...W, s], .017, colour, E); beam(k, [.378, .69, s], [...F, s], .024, colour, E); }
    beam(k, [.378, .69, -.06], [.378, .69, .06], .03, colour, E); beam(k, seat, [-.235, .89, 0], .026, STEEL, I);
    k.box(-.28, 0, .17, .15, .885, .925, '#17181a', { bottom: true, ...E }); k.box(-.15, 0, .13, .06, .89, .922, '#17181a', { bottom: true, ...E });
    beam(k, head, [.322, .93, 0], .028, STEEL, I); beam(k, [.322, .93, 0], [.4, .96, 0], .028, STEEL, I);
    for (const s of [-1, 1]) { beam(k, [.4, .96, 0], [.385, .99, s * .17], .024, STEEL, I); beam(k, [.385, .99, s * .17], [.33, .985, s * .28], .032, '#17181a', { ...E, ends: true }); beam(k, [.41, .97, s * .17], [.385, .955, s * .25], .01, STEEL, I); }
    cutout(k, flat, ellipse(-.07, .32, .085, .085, 14), .045, .055, '#5b6062', I); for (const s of [-1, 1]) { const e = [-.07 + s * .1, .32 - s * .13, s * .075]; beam(k, [-.07, .32, s * .07], e, .022, '#5b6062', I); k.box(e[0], e[2] + s * .05, .09, .07, e[1] - .012, e[1] + .012, '#1b1c1d', { bottom: true }); }
    beam(k, [-.07, .395, .05], [-.53, hub + .035, .05], .009, '#3b3e40', I); beam(k, [-.07, .245, .05], [-.53, hub - .035, .05], .009, '#3b3e40', I);
    if (seed % 3 === 0) { k.box(.56, 0, .3, .34, .8, .82, '#4a3c2c', { bottom: true, ...E }); for (const [a, b] of [[[.41, -.17], [.71, -.17]], [[.71, -.17], [.71, .17]], [[.71, .17], [.41, .17]], [[.41, .17], [.41, -.17]]]) { for (const y of [.88, .94, 1]) beam(k, [a[0], y, a[1]], [b[0], y, b[1]], .014, '#4a3c2c', E); beam(k, [a[0], .8, a[1]], [a[0], 1.01, a[1]], .016, '#4a3c2c', E); } }
    else if (seed % 3 === 2) { k.box(-.56, 0, .34, .13, .785, .8, '#2b2e30', { bottom: true, ...I }); for (const s of [-.055, .055]) beam(k, [-.62, .785, s], [...W, s], .01, '#2b2e30', I); }
  });
}
