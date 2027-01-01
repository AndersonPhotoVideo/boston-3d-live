import { SURF, rng } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { units } from './westend-parts.js';
import { around, landmark, arched } from './osborn-parts.js';

const MILL = [[-522.6, 33.5], [-530.7, 114.5], [-517.3, 107.5], [-514.6, 79.8], [-507.5, 80.3], [-507.9, 85.4], [-494.9, 86.9], [-488.9, 32.1], [-483.3, 25.5], [-486.5, 23.1], [-494.5, 19.3], [-501.8, 18.5], [-507.6, 18.7], [-509.2, 34.9]];
const RED = '#9c4c36', HEAD = '#b0613f', H = 14.8;

function shade(k, f, t, y) {
  slab(k, f, t - .05, t + .05, y + .2, y + .5, 0, .1, '#2a2d2e', { finish: SURF.IRON }); const q = f.p(t, .3);
  slab(k, f, t - .025, t + .025, y + .42, y + .47, .1, .3, '#2a2d2e', { finish: SURF.IRON }); k.cyl(q[0], q[1], .09, .09, y + .16, y + .5, '#e4e4de', { seg: 8, finish: SURF.PAINT }); k.cyl(q[0], q[1], .27, .1, y, y + .17, '#e4e4de', { seg: 12, finish: SURF.PAINT });
}

function mill(k) {
  const faces = around(MILL), osborn = faces.find(f => f.L > 75), albany = faces.reduce((a, b) => b.L < 20 && b.n[1] > .5 && b.a[0] < -516 ? b : a);
  for (const f of faces) {
    if (f.L < 3.2) { slab(k, f, 0, f.L, 0, H, -.3, 0, RED, { finish: SURF.BRICK, lo: 1, top: false, bottom: false, left: false, right: false }); continue; }
    const rich = f === osborn || f === albany, t0 = f === albany ? 2.1 : 0, cols = f === osborn ? 27 : f === albany ? 6 : Math.max(1, Math.round(f.L / 3.05));
    if (t0) slab(k, f, 0, t0, 0, H, -.24, 0, RED, { finish: SURF.BRICK, lo: 1, top: false, bottom: false, left: false, right: false });
    arched(k, f, { t0, y0: 0, y1: H, cols, rows: 4, w: f === albany ? 1.2 : 1.32, h: 2.15, low: 1, rise: .2, wall: RED, head: HEAD, rich, doors: f === osborn ? [5, 14, 22] : f === albany ? [4] : [], seed: 3 + f.i });
  }
  for (const f of faces) {
    const e = f.L > 3.2 ? 1 : 0;
    for (const [y0, y1, o] of k.lod > 1 ? [[H, H + .9, 0]] : [[H, H + .2, .05], [H + .2, H + .38, .12], [H + .38, H + .78, .18], [H + .78, H + .88, .24]]) slab(k, f, -o * e, f.L + o * e, y0, y1, -.35, o, y0 > H + .7 ? '#6f5a50' : RED, { finish: y0 > H + .7 ? SURF.SLATE : SURF.BRICK, lo: 1, rear: y1 > H + .5 && k.lod < 1 });
  }
  k.cap(MILL, H + .12, '#a7a399', SURF.MEMBRANE);
  if (k.lod > 1) return;
  const B = osborn.L / 27; if (!k.lod) for (let i = 2; i < 27; i += 4) shade(k, osborn, B * i, 3.75);
  slab(k, albany, .9, 1.25, 5.3, 5.62, 0, .2, '#6e7274', { finish: SURF.PAINT });
  const top = [[-521, 36], [-528.6, 110], [-518.6, 104], [-515.8, 78], [-496, 84], [-490.6, 33], [-500, 22], [-507, 36]]; units(k, top, H + .12, 6, Math.atan2(81, -8.1), 2);
  k.box(-519, 52, 4.6, 5.4, H + .12, H + 3.1, '#7f4133', { rot: -.1, finish: SURF.BRICK }); k.box(-500, 50, 3.4, 4.2, H + .12, H + 2.7, '#9da1a0', { rot: -.1, finish: SURF.PAINT });
}

export const osbornMill = [landmark('Osborn Street Mill', [MILL], 15.7, mill, { screens: [[MILL, H]] })];
