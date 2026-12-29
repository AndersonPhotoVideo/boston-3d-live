import { tidy, SURF } from './kit.js';
import { front, slab, pane } from './theatres-parts.js';

export const plan = (ox, oz, ux, uz) => (s, d) => [ox + s * ux + d * uz, oz + s * uz - d * ux];
export const box4 = (at, s0, s1, d0, d1) => tidy([at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)]);
export const walls = (ring, least = 0) => { const r = tidy(ring); return r.map((a, i) => front(a, r[(i + 1) % r.length])).filter(f => f.L > least); };
export const stack = (k, ring, bands) => { for (const [y0, y1, spec] of bands) k.prism(ring, y0, y1, spec, false); };
export function trims(k, f, bay, y0, y1, half, colour, { hood = 0, sill = true, finish = SURF.GRANITE, out = .3 } = {}) {
  const n = Math.max(1, Math.round(f.L / bay)), w = f.L / n;
  for (let i = 0; i < n; i++) {
    const s = (i + .5) * w;
    if (sill) slab(k, f, s - half - .22, s + half + .22, -.02, .22, y0 - .24, y0 - .02, colour, { finish });
    if (!hood) continue;
    slab(k, f, s - half - .34, s + half + .34, -.02, out + .16, y1 + hood, y1 + hood + .3, colour, { finish, bottom: true });
    pane(k, f, s - half - .2, s + half + .2, y1 + .06, y1 + hood, colour, { d: .12, finish });
  }
}
export const belt = (k, f, y0, y1, out, colour, finish = SURF.GRANITE) => slab(k, f, -out + .01, f.L + out - .01, -.05, out, y0, y1, colour, { finish, bottom: true });
