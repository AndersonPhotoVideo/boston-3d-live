import { SURF, beam } from './kit.js';
import { front, xyz, slab as block, pane, archBand } from './theatres-parts.js';

const wide = (a, b) => b - a < .07 ? [(a + b) / 2 - .035, (a + b) / 2 + .035] : [a, b];
export const slab = (k, f, s0, s1, d0, d1, y0, y1, colour, o) => block(k, f, ...wide(s0, s1), ...(d1 - d0 < .07 ? [d1 - .07, d1] : [d0, d1]), y0, y1, colour, o);
const lot = ([x, z], y) => Math.abs(Math.round(x * 31 + z * 73 + y * 17)) % 89 + 1;
export const glazed = (k, f, s, y, w, h, { frame = '#3b3632', glass = '#33424c', refl = .22, bars = [1, 1], d = .07, share = .93 } = {}) =>
  k.wall(f.at(s - w / 2, d), f.at(s + w / 2, d), y, y + h, { wall: frame, glass, refl, bay: w, floor: h, win: [share, share], recess: .1, bars, seed: lot(f.at(s, 0), y) });

export function sashWindow(k, f, s, y, w, h, { trim = null, frame, glass, bars = [0, 1], sill = trim, lintel = trim, side = 0, finish = SURF.ASHLAR, d = .16 } = {}) {
  glazed(k, f, s, y, w, h, { frame, glass, bars });
  if (k.lod > 1 || !trim) return;
  slab(k, f, s - w / 2 - .16, s + w / 2 + .16, 0, d + .08, y - .17, y, sill, { finish, bottom: true });
  slab(k, f, s - w / 2 - .16, s + w / 2 + .16, 0, d, y + h, y + h + .26, lintel, { finish, bottom: true });
  if (side) for (const e of [-1, 1]) slab(k, f, s + e * (w / 2 + side / 2) - side / 2, s + e * (w / 2 + side / 2) + side / 2, 0, d - .02, y, y + h, trim, { finish });
}

export function archedWindow(k, f, s, y, w, h, { wall, ring, width = .5, frame, glass, bars = [1, 3], depth = .2, finish = SURF.RUSTIC, wallFinish = finish, jamb = width } = {}) {
  const r = w / 2, spring = y + h - r, n = k.lod ? 4 : 8;
  glazed(k, f, s, y, w, h, { frame, glass, bars, d: .05 });
  if (k.lod > 1) return;
  for (const e of [-1, 1]) {
    const P = [xyz(f, s + e * r, .09, y + h + .02)];
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; P.push(xyz(f, s + e * Math.cos(a) * r, .09, spring + Math.sin(a) * r)); }
    k.poly(P, wall, wallFinish, [f.n[0], 0, f.n[1]]);
    if (jamb) slab(k, f, s + e * (r + jamb / 2) - jamb / 2, s + e * (r + jamb / 2) + jamb / 2, 0, depth, y, spring, ring, { finish });
  }
  archBand(k, f, s, spring, r, r + width, 0, depth, ring, { finish, seg: k.lod ? 8 : 16 });
}

export function ironRail(k, f, s0, s1, d, y, h = 1, colour = '#22252a', every = .32) {
  slab(k, f, s0, s1, d - .03, d + .03, y + h - .05, y + h, colour, { bottom: true });
  slab(k, f, s0, s1, d - .02, d + .02, y + .1, y + .14, colour);
  if (k.lod > 0) return;
  const n = Math.max(1, Math.round((s1 - s0) / every / (k.mobile ? 2 : 1)));
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; slab(k, f, s - .014, s + .014, d - .014, d + .014, y, y + h, colour); }
}

export const rod = (k, f, a, b, w, colour) => beam(k, xyz(f, ...a), xyz(f, ...b), w, colour, { metal: true });
export { front, xyz, pane, archBand, beam };
