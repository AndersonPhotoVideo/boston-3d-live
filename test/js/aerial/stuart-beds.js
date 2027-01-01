import { SURF, rng } from './kit.js';
import { shrub, leafOut } from './park-parts.js';
import { slab, quad, tone } from './cambridge-parts.js';

export { slab, quad, tone };
export function shrubBed(k, f, a, b, o, w, y, seed, h = .42) {
  const R = rng(900 + Math.round(seed)), n = Math.max(2, Math.round((b - a) / (k.lod ? 1.2 : .72)));
  if (y > .6) slab(k, f, a, b, y - .5, y, o - w / 2, o + w / 2, '#3b3f41', { rear: true });
  for (let i = 0; i < n; i++) {
    const p = f.p(a + (b - a) * (i + .5) / n, o); k.dome(p[0], p[1], .44, y - .04, h * (.8 + R() * .4), ['#4f6d3b', '#5d7c42', '#466437'][i % 3], { seg: 7, rings: 3, finish: SURF.SHRUB });
    if (h < .6 && !k.lod) for (let j = 0; j < 3; j++) { const q = f.p(a + (b - a) * (i + .2 + j * .3) / n, o + .16 + R() * .12); k.dome(q[0], q[1], .08, y + h * .45 + R() * .1, .09, ['#d9476b', '#f0ebdc', '#8e5fb0'][(i + j) % 3], { seg: 5, rings: 2 }); }
  }
}
export { shrub, leafOut };
