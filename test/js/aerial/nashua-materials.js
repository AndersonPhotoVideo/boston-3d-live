import { SURF, beam as rod, tidy, inset } from './kit.js';
import { slab as block } from './cambridge-parts.js';

const COAT = {
  '#cfc6b8': SURF.LIMESTONE, '#b9a08f': SURF.LIMESTONE, '#b3aaa0': SURF.GRANITE, '#a89d90': SURF.GRANITE, '#9b938a': SURF.GRANITE, '#a39a8f': SURF.GRANITE, '#c0b8ad': SURF.GRANITE,
  '#e6e7e3': SURF.PAINT, '#e4e6e3': SURF.PAINT, '#b8bbb8': SURF.PAINT, '#c9c3b8': SURF.BRASS, '#6f6a63': SURF.BRASS, '#e6e0d3': SURF.BRASS, '#d8d2c6': SURF.BRASS,
  '#23272a': SURF.IRON, '#353b3f': SURF.IRON, '#3b4043': SURF.IRON, '#3b4247': SURF.IRON, '#22282b': SURF.IRON, '#a9afb1': SURF.IRON, '#b4babc': SURF.IRON,
};
export const coat = colour => COAT[colour] ?? SURF.NONE;
export const slab = (k, f, t0, t1, y0, y1, o0, o1, colour, o) => block(k, f, t0, t1, y0, y1, o0, o1, colour, { finish: coat(colour), ...o });
export const beam = (k, a, b, w, colour, o) => rod(k, a, b, w, colour, { finish: coat(colour), ...o });

export function cornice(k, f, y, colour, { h = .9, out = .6 } = {}) {
  if (k.lod > 1) return;
  const x = out * .9;
  slab(k, f, -x * .4, f.L + x * .4, y - h, y - h * .55, 0, out * .35, colour, { lo: .85 }); slab(k, f, -x, f.L + x, y - h * .3, y, 0, out, colour, { lo: .95 }); slab(k, f, -x * .7, f.L + x * .7, y - h * .55, y - h * .3, 0, out * .6, colour, { top: false });
}

export function flatRoof(k, ring, y, colour, o) {
  if (k.lod > 1) return k.cap(ring, y, colour, SURF.MEMBRANE);
  k.roof(ring, y, { floor: colour, height: .9, coping: '#cfc6b8', ...o }); k.cap(ring, y + .04, colour, SURF.MEMBRANE);
  if (k.lod) return;
  const r = tidy(ring), q = inset(r, .38), n = r.length, P = p => [p[0], y + (o?.height ?? .9) + .03, p[1]];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.poly([P(r[i]), P(r[j]), P(q[j]), P(q[i])], '#cfc6b8', SURF.LIMESTONE, [0, 1, 0]); }
}
