import { SURF, beam } from './kit.js';

const WOOD = '#6a5646', WIRE = '#22262a';
export function utilityLine(k, points, side, { top = 10.6, can = 1, out = [-side[1], side[0]] } = {}) {
  const arm = ([x, z], e, y) => [x + side[0] * e, y, z + side[1] * e];
  for (const p of points) {
    k.cyl(...p, .17, .12, 0, top + .5, WOOD, { seg: 10, finish: SURF.BARK });
    if (k.lod) { beam(k, arm(p, -1.15, top), arm(p, 1.15, top), .12, WOOD); continue; }
    for (const y of [top, top - .95]) { beam(k, arm(p, -1.15, y), arm(p, 1.15, y), .11, WOOD); for (const e of [-1.05, -.5, .5, 1.05]) { const c = arm(p, e, y); k.cyl(c[0], c[2], .045, .03, y + .06, y + .22, '#8b8f8c', { seg: 6 }); } }
  }
  if (points[can]) { const [x, z] = points[can]; k.cyl(x + out[0] * .42, z + out[1] * .42, .27, .27, 7.9, 8.9, '#8d9392', { seg: 12, finish: SURF.PAINT }); }
  const runs = [[-1.05, top + .2], [-.5, top + .2], [.5, top + .2], [1.05, top + .2], [.14, 7.4], [.14, 7]];
  for (let i = 0; i + 1 < points.length; i++) for (const [e, y] of k.lod ? runs.filter((_, j) => j % 3 === 0) : runs) {
    const a = points[i], b = points[i + 1], n = k.lod ? 2 : 5, at = s => arm([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s], e, y - 4 * s * (1 - s) * .55);
    for (let j = 0; j < n; j++) beam(k, at(j / n), at((j + 1) / n), k.lod ? .035 : .026, WIRE);
  }
}
