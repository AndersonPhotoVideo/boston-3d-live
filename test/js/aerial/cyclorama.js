import { tidy, SURF, PROFILE, arch, beam } from './kit.js';
import { front, pane, slab, face, archBand } from './theatres-parts.js';
import { label, masonry } from './avenue.js';

export const cyclo = [[51.8, -192.2], [75.1, -129.4], [36.4, -115.5], [13.4, -178.2]];
const C = [44.6, -154.4], N = 16, TURN = 1.225, BRICK = '#8a4a3c', STONE = '#e2dccd', IRON = '#263131', COPPER = '#7fb0a6', SCALE = '#5c6a69', GLASS = '#8499a6', WHITE = '#dedfda';
const spot = (a, r, y) => [C[0] + Math.cos(a) * r, y, C[1] + Math.sin(a) * r];
const DOME = [[18.7, 15.7], [15.4, 17.9], [11.8, 19.8], [7.9, 21.3]], CROWN = [[7.6, 21.65], [4.6, 22.5], [1.5, 23.05]];

const shell = (k, prof, n, colour, finish) => {
  for (let i = 0; i < n; i++) {
    const a = TURN + i / n * 2 * Math.PI, b = TURN + (i + 1) / n * 2 * Math.PI, m = (a + b) / 2;
    for (let j = 0; j < prof.length - 1; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1];
      k.poly([spot(a, r0, y0), spot(b, r0, y0), spot(b, r1, y1), spot(a, r1, y1)], colour, finish, [Math.cos(m) * (y1 - y0), r0 - r1, Math.sin(m) * (y1 - y0)]);
    }
  }
};

export function cyclorama(k) {
  const f = front(cyclo[2], cyclo[1]), m = f.L / 2, block = tidy(cyclo), near = k.lod === 0, mid = k.lod < 2;
  k.prism(block, 0, 11.3, { ...masonry(BRICK, 4.5, 5.4), finish: SURF.BRICK }, { floor: WHITE, wall: BRICK, height: .9, thick: .35, coping: '#cfcdc4' });
  slab(k, f, 0, f.L, -.2, .1, 0, 10.95, BRICK, { finish: SURF.BRICK });
  k.box(...f.at(m, -.25), f.L, .5, 11, 12.6, BRICK, { rot: f.rot, finish: SURF.BRICK });
  slab(k, f, 0, f.L, -.6, .35, 12.3, 12.75, STONE);
  slab(k, f, 0, f.L, 0, .3, 10.9, 11.35, STONE);
  slab(k, f, m - 3.6, m + 3.6, -.55, .32, 12.6, 14.1, STONE);
  const ring = r => Array.from({ length: N }, (_, i) => { const p = spot(TURN + i / N * 2 * Math.PI, r, 0); return [p[0], p[2]]; });
  k.prism(ring(18.2), 11.2, 15.5, { blank: true, wall: BRICK, finish: SURF.BRICK }, false);
  k.sweep(ring(18.2), 14.7, PROFILE.cornice, BRICK, { finish: SURF.BRICK });
  shell(k, DOME, N, SCALE, SURF.SLATE);
  shell(k, [[7.9, 21.1], [7.9, 21.65]], N, IRON, 0);
  shell(k, CROWN, mid ? 32 : N, GLASS, 0);
  k.cyl(C[0], C[1], 1.5, 1.35, 23, 23.7, IRON, { seg: 12 });
  k.cyl(C[0], C[1], 1.75, .2, 23.7, 24.3, COPPER, { seg: 12 });
  if (mid) {
    for (let i = 0; i < N; i++) {
      const a = TURN + i / N * 2 * Math.PI, b = a + Math.PI / N, [x, , z] = spot(a, 18.6, 0);
      for (let j = 0; j < DOME.length - 1; j++) beam(k, spot(a, DOME[j][0], DOME[j][1] + .08), spot(a, DOME[j + 1][0], DOME[j + 1][1] + .08), near ? .3 : .38, COPPER);
      beam(k, spot(a, 18.75, 15.75), spot(a + 2 * Math.PI / N, 18.75, 15.75), .32, COPPER);
      k.cyl(x, z, .85, .85, 11.2, 16.5, BRICK, { seg: 8, finish: SURF.BRICK });
      k.cyl(x, z, .95, .95, 16.4, 16.75, '#a3553f', { seg: 8 });
      k.cyl(x, z, .55, 1.15, 16.75, 17.25, COPPER, { seg: 8 });
      k.dome(x, z, 1.1, 17.25, .55, COPPER, { seg: 8, rings: 3 });
      const n = [Math.cos(b), 0, Math.sin(b)], w = near ? [-1.9, 0, 1.9] : [0];
      for (const s of w) {
        const r = 18.2 * Math.cos(Math.PI / N) + .06, px = C[0] + n[0] * r - n[2] * s, pz = C[1] + n[2] * r + n[0] * s, rot = Math.atan2(n[0], -n[2]);
        k.box(px, pz, 1.3, .1, 12.2, 14.2, STONE, { rot }); k.box(px + n[0] * .06, pz + n[2] * .06, 1.05, .1, 12.35, 14.05, '#3b4850', { rot });
      }
    }
    for (let i = 0; i < 32; i++) { const a = TURN + i / 32 * 2 * Math.PI; for (let j = 0; j < 2; j++) beam(k, spot(a, CROWN[j][0], CROWN[j][1] + .03), spot(a, CROWN[j + 1][0], CROWN[j + 1][1] + .03), .09, '#5f7580'); }
    for (const [s, d, w, e, h, c] of [[6, -9, 3.2, 2.4, 1.9, '#a7aaa6'], [8.5, -14, 2.2, 2.2, 1.5, '#8f9491'], [m - 2.5, -9.5, 1.1, 8, 1.3, '#4d5254'], [m + 2.5, -10.5, 1.1, 6, 1.3, '#4d5254'], [m, -13.2, 6, 1.1, 1.3, '#4d5254'], [33, -9, 3, 2.6, .5, '#3d474b'], [35, -15, 2, 1.6, 1.4, '#a7aaa6'], [6, -60, 2.6, 2, .5, '#b69a62'], [34, -61, 2.8, 2, 1.5, '#a7aaa6'], [18, -63, 2.4, 1.8, .5, '#3d474b']]) k.box(...f.at(s, d), w, e, 11.3, 11.3 + h, c, { rot: f.rot });
  }
  for (let i = -3; i <= 3; i++) {
    const s = m + i * 5.5, big = !i || Math.abs(i) === 3, w = big ? 4.6 : 3, h = big ? 8.6 : 6.9, y = big ? .9 : 1.4, [x, z] = f.at(s, .21);
    if (big) slab(k, f, s - w / 2 - .75, s + w / 2 + .75, 0, .16, 0, 10.9, STONE);
    arch(k, x, y, z, w, h, f.n, '#334451');
    archBand(k, f, s, y + h - w / 2, w / 2, w / 2 + .36, .2, .46, STONE);
    for (const j of [-1, 1]) slab(k, f, s + j * (w / 2 + .17) - .17, s + j * (w / 2 + .17) + .17, .16, .4, y, y + h - w / 2, STONE);
    slab(k, f, s - .3, s + .3, .16, .56, y + h - .1, y + h + .75, STONE);
    slab(k, f, s - w / 2 - .4, s + w / 2 + .4, .1, .5, y - .25, y, STONE);
    if (!mid) continue;
    for (let j = -1; j <= 1; j++) pane(k, f, s + j * w / 4 - .05, s + j * w / 4 + .05, y, y + h * .82, STONE, { d: .25 });
    for (let q = y + 1; q < y + h - w / 2 + .2; q += 1.5) pane(k, f, s - w / 2, s + w / 2, q, q + .09, STONE, { d: .26 });
  }
  if (mid) for (const s of [m - 8.25, m - 2.95 - .4, m + 2.95 + .4, m + 8.25]) { slab(k, f, s - .42, s + .42, .3, .36, 4.2, 8.8, '#b8322b'); slab(k, f, s - .5, s + .5, .1, .4, 8.8, 8.9, IRON); }
  slab(k, f, m - 2.6, m + 2.6, 0, .42, 0, 3, IRON);
  for (const u of [-1.8, -.6, .6, 1.8]) {
    pane(k, f, m + u - .51, m + u + .51, .27, 2.74, '#415563', { d: .44, finish: SURF.WINDOW });
    if (near) slab(k, f, m + u + .34, m + u + .42, .44, .54, 1, 1.9, '#c9b27a');
  }
  if (near) {
    slab(k, f, m - 3.6, m + 3.6, .3, 1.72, 3.05, 3.95, IRON);
    face(k, f, m, 3.55, 1.76, 6.1, .7, label('BOSTON CENTER FOR THE ARTS', IRON, '#eadfc8'));
    for (let s = .6; s < f.L; s += 1.2) slab(k, f, s - .22, s + .22, .05, .3, 11.4, 11.75, STONE);
  }
}
