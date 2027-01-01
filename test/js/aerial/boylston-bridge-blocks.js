import { SURF, tidy, inset } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { openings, spaced, storeys, belt, roofing, bar, blind } from './west-parts.js';

export const edges = ring => { const r = tidy(ring); return r.map((p, i) => frame(p, r[(i + 1) % r.length])); };
export const facing = (ring, x, z) => edges(ring).reduce((m, f) => f.L * (f.n[0] * x + f.n[1] * z) > m.L * (m.n[0] * x + m.n[1] * z) ? f : m);

export function grid(F, ring, y0, y1, { floor = 3.6, bay = 3, glass = '#3d6480', refl = .62, bar: colour = '#e6e6e1', out = .34, band = .55, fin = .3, finish = SURF.PAINT, skip = () => false, roof = '#a9aaa6', frameBar = '#454e53' } = {}) {
  const { k } = F, n = Math.round((y1 - y0) / floor), h = (y1 - y0) / n;
  if (k.lod > 1) { k.prism(ring, y0, y1, { wall: colour, glass, refl, bay, floor: h, win: [.84, .8], bars: [0, 0], recess: .2 }, roof); return; }
  k.prism(ring, y0, y1, { wall: frameBar, finish: SURF.IRON, glass, refl, bay: bay / 2, floor: h, win: [.95, .97], bars: [0, 0], recess: .04 }, roof);
  for (const f of edges(ring)) {
    if (skip(f)) continue;
    for (let j = 0; j <= n; j++) { const y = y0 + j * h; slab(k, f, -.1, f.L + .1, Math.max(y0, y - band / 2), y + band / 2, 0, out, colour, { finish, left: false, right: false, lo: .92 }); }
    const m = Math.max(1, Math.round(f.L / bay)); for (let i = f.L > bay * .8 ? 0 : 1; i < m; i++) { const t = f.L * i / m; slab(k, f, t - fin / 2, t + fin / 2, y0, y1, 0, out + .05, colour, { finish, top: false, bottom: false }); }
  }
}
export function brick(F, ring, top, { wall, finish = SURF.BRICK, glass = '#3a4953', trim = '#2c3033', stone = '#d3cab8', pitch = 2.7, wide = 1.25, y0 = 0, low = 1, high = 1.9, floor = 3.5, first = 4.4, sill = stone, head = stone, blank = () => false, cornice = .5, skip = () => false, plainWall = null, open = () => 0, roof = '#b4b2ab', base = null } = {}) {
  const { k } = F, spec = { wall, finish, glass, refl: .4, bay: pitch, floor, win: [wide / pitch, high / floor], recess: .22, bars: [0, 1] };
  if (k.lod > 1) { k.prism(ring, y0, top, spec, roof); return; }
  const n = Math.floor((top - first - .5) / floor);
  for (const f of edges(ring)) {
    if (skip(f)) continue;
    if (blank(f) || f.L < 2.4) { k.wall(f.a ?? f.p(0), f.b ?? f.p(f.L), y0, top, { ...spec, wall: plainWall || wall, blank: true }); continue; }
    const m = Math.max(1, Math.round((f.L - .8) / pitch)), cols = Array.from({ length: m }, (_, i) => { const t = .4 + (f.L - .8) * (i + .5) / m; return [t - wide / 2, t + wide / 2]; });
    openings(k, f, { y0: y0 + open(f), y1: top, cols, rows: storeys(first, floor, n, low, floor - low - high), wall, finish, glass, trim, sill, head, set: .24, bay: wide, tall: high / 2 });
    if (base) belt(k, f, first - .35, .4, .14, base, { finish: SURF.LIMESTONE });
    if (cornice) { belt(k, f, top - .35, .3, cornice * .5, stone, { finish: SURF.LIMESTONE }); belt(k, f, top - .05, .28, cornice, stone, { finish: SURF.LIMESTONE }); }
  }
  roofing(k, ring, top, wall, { height: .7, finish });
}
export function escape(k, f, t, y0, floors, high, { w = 3.2, out = 1, colour = '#26292a', base = 0 } = {}) {
  if (k.lod > 1) return; const o = base, I = { finish: SURF.IRON, rear: true };
  for (let j = 0; j < floors; j++) {
    const y = y0 + j * high; slab(k, f, t - w / 2, t + w / 2, y, y + .07, o, o + out, colour, I); slab(k, f, t - w / 2, t + w / 2, y + .9, y + .95, o + out - .04, o + out, colour, I); slab(k, f, t - w / 2, t + w / 2, y + .48, y + .51, o + out - .03, o + out, colour, I);
    for (const e of [-1, 1]) { slab(k, f, t + e * w / 2 - .03, t + e * w / 2 + .03, y, y + .95, o, o + .04, colour, I); slab(k, f, t + e * w / 2 - .03, t + e * w / 2 + .03, y, y + .95, o + out - .05, o + out, colour, I); }
    if (k.lod) continue; const N = k.mobile ? 6 : 9; for (let i = 1; i < N; i++) slab(k, f, t - w / 2 + w * i / N - .012, t - w / 2 + w * i / N + .012, y, y + .92, o + out - .03, o + out - .005, colour, I);
    if (j) { const s = j % 2 ? 1 : -1, a = f.at(t - s * w * .36, o + out * .6, y - high + .1), b = f.at(t + s * w * .3, o + out * .6, y); bar(k, a, b, .07, colour); bar(k, f.at(t - s * w * .36, o + out * .95, y - high + .1), f.at(t + s * w * .3, o + out * .95, y), .05, colour); for (let i = 1; i < 8; i++) { const q = i / 8, c = t - s * w * .36 + s * w * .66 * q, h = y - high + .1 + (high - .1) * q; slab(k, f, c - .12, c + .12, h, h + .03, o + out * .6, o + out * .95, colour, I); } }
  }
}
export { spaced, storeys, inset, blind, quad, tone };
