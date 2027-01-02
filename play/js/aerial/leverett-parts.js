import { SURF, inset } from './kit.js';

export const PAINTED = { finish: SURF.PAINT }, BARE = { finish: SURF.IRON, metal: true };
export const face = (wall, finish = SURF.PAINT) => ({ wall, finish, blank: true });

export function solid(k, ring, y0, y1, wall, finish, top, topFinish = SURF.MEMBRANE) {
  k.prism(ring, y0, y1, face(wall, finish), false);
  if (top) k.cap(ring, y1, top, topFinish);
}

export function flatRoof(k, ring, y, { floor, wall, height, thick, finish = SURF.PAINT, coping, copingFinish = finish }) {
  if (k.lod > 1) return k.cap(ring, y, floor, SURF.MEMBRANE);
  const { s } = k.batches.body, from = s.length, n = inset(ring, thick).length;
  k.roof(ring, y, { floor, wall, height, thick, finish, coping });
  s.fill(SURF.MEMBRANE, from, from + n);
  for (let i = from + n; i < s.length; i += 12) s.fill(copingFinish, i + 8, i + 12);
}
