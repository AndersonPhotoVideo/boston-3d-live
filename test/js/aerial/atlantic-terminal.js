import { SURF, beam, tidy } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { edges, hedge } from './atlantic-towers.js';

const { CONCRETE, GRANITE, PAINT } = SURF, GREY = '#a9aaa6', PALE = '#bcbdb9', STEEL = '#3b4a4d';
const box = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
export const HALL = box(80.6, 114.2, 25.4, 44.5), LIFTS = [box(75, 80.7, 18.8, 24.9), box(114.1, 120.4, 18.7, 24.9)], SIDES = [box(70, 80.6, 24.9, 44.2), box(114.2, 125.8, 24.9, 43.1)], VENT = box(150, 172.6, 19.6, 33), SHAFT = box(138.6, 150, 19.6, 34), STACKS = [box(39.8, 52.7, 34.5, 44.5), box(10.8, 32.7, 34.8, 44.8), box(-8.8, 3.3, 35.1, 45), box(-38, -8.8, 35.4, 45.2), box(7, 13.2, 19.6, 25.7)];
export const WALLS = [HALL, ...LIFTS, ...SIDES, VENT, SHAFT, ...STACKS], RINGS = [...WALLS, box(106, 111.6, 19.8, 25)];

const panels = (wall = GREY, more = {}) => ({ wall, finish: CONCRETE, glass: '#8f918d', refl: .05, bay: 1.9, floor: 1.35, win: [.965, .95], recess: .03, bars: [0, 0], ...more });
const front = r => frame(r[1], r[0]);
function lift(k, r, S) {
  const h = 25.4, c = k.lod ? 1 : 2; k.prism(r, -.17, .9, '#8b8c88', false); k.prism(r, .9, h, { wall: '#9fb0ae', glass: '#3f6a69', refl: .75, bay: 1.9, floor: 2.9, win: [.95, .95], recess: .04, bars: [0, 0], metal: .6 }, false); k.roof(r, h, { floor: '#8f9492', wall: '#9fb0ae', height: .5, coping: '#c6cccb' });
  if (k.lod > 1) return;
  for (const f of edges(r, 3)) { k.fins(f.a, f.b, .9, h + .2, { every: f.L / 3, w: .12, out: .1, colour: '#b9c4c2' }); for (let y = 3.8; y < h; y += 2.9 * c) slab(k, f, 0, f.L, y - .09, y + .09, 0, .12, '#b9c4c2'); if (!k.lod) for (let y = .9, i = 0; y < h - 3; y += 2.9, i++) beam(k, f.at(i % 2 ? .2 : f.L - .2, .07, y + .2), f.at(i % 2 ? f.L - .2 : .2, .07, y + 2.8), .08, STEEL); }
  S.on(front(r), 'banner', front(r).L / 2, .2, 6.4, 5.2);
}
export function terminal(F, S) {
  const { k } = F, top = 17.4, beamY = 13.4, f = front(HALL), g = frame(f.p(0, .9), f.p(f.L, .9));
  const low = panels(); for (const r of [HALL, ...SIDES]) k.prism(r, -.17, 0, '#87867f', false);
  k.prism(HALL, 0, top, low, '#9c9c95'); SIDES.forEach((r, i) => { k.prism(r, 0, i ? 11 : 12.4, { ...low, glass: '#4a5252', win: [.9, .5], bay: 5.4, floor: 4, recess: .5 }, '#9c9c95'); });
  k.prism(box(90.5, 114, 28, 44), top, 25, { wall: PALE, glass: '#8d908d', refl: .1, bay: 23, floor: .62, win: [1, .5], recess: .12, bars: [0, 0] }, '#a5a69f');
  LIFTS.forEach(r => lift(k, r, S));
  k.wall(g.a, g.b, 0, beamY, { wall: '#aab8b3', glass: '#4f8a80', refl: .7, bay: f.L / 12, floor: beamY / 5, win: [.95, .94], recess: .05, bars: [0, 0], metal: .5 }, 0, 9);
  slab(k, f, -.1, f.L + .1, beamY, top + .5, -.2, 2, PALE, { finish: CONCRETE, rear: true }); if (k.lod > 1) return;
  for (const t of [.7, 11.4, 22.2, f.L - .7]) { slab(k, f, t - .7, t + .7, 0, beamY, .9, 2, PALE, { finish: CONCRETE, top: false, lo: .86 }); if (!k.lod) for (let y = 1.7; y < beamY; y += 1.7) slab(k, f, t - .72, t + .72, y, y + .05, 1.94, 2.02, '#82837e'); }
  for (const y of [14.4, 15.8]) slab(k, f, 0, f.L, y, y + .07, 1.96, 2.03, '#82837e'); k.fins(g.a, g.b, 0, beamY, { every: f.L / 12, w: .12, out: .14, colour: '#c6d0cc' }); for (let j = 1; j < 5; j++) slab(k, g, 0, g.L, j * beamY / 5 - .06, j * beamY / 5 + .06, 0, .12, '#c6d0cc');
  for (const c of [5.8, 16.8, 28]) { slab(k, g, c - 2.3, c + 2.3, 0, 2.5, .05, .12, '#2e4443', { metal: .4 }); for (let i = 0; i < 5; i++) slab(k, g, c - 2.3 + i * 1.15 - .05, c - 2.3 + i * 1.15 + .05, 0, 2.6, .1, .2, '#c9cfcd'); }
  slab(k, g, 13.2, 20.4, 2.9, 3.6, .1, 2.2, '#3a4647', { rear: true }); S.on(g, 'bus', 16.8, 2.24, 3.25, 6.4);
  for (let i = 0; i < 8; i++) { const p = f.p(2 + i * 4.2, 7.4); k.cyl(...p, .2, .2, 0, .95, '#a7a59d', { seg: 10, finish: GRANITE }); }
}
const leaf = (i, j) => { const v = Math.sin(i * 12.9 + j * 78.2) * 43758.5; return v - Math.floor(v); };
export function vent(k) {
  const c = '#dfe1df', high = 22.4, tall = 28.4, f = front(VENT), plain = panels(c, { bay: 3.8, floor: 2.9, glass: '#d3d6d4' });
  k.prism(VENT, -.17, high, plain, '#a9aaa6'); k.prism(SHAFT, -.17, tall, plain, '#a9aaa6'); for (const [r, y] of [[VENT, high], [SHAFT, tall]]) k.roof(r, y, { floor: '#a3a5a1', wall: c, height: .7, coping: '#c3c6c4' });
  for (let i = 0; i < 2; i++) slab(k, f, 3.4, f.L - 6.4, 17 + i * 2.1, 18.9 + i * 2.1, 0, .09, '#3d474b', { metal: .3 }); if (k.lod > 1) return;
  for (let i = 0; i <= 8; i++) { const t = 3.4 + i * (f.L - 9.8) / 8; slab(k, f, t - .07, t + .07, 16.9, 21.1, .05, .18, c); } const s = front(SHAFT); for (let i = 0; i < 3; i++) slab(k, s, 2 + i * 1.2, 2.9 + i * 1.2, 24.4, 25.6, .02, .08, '#4a5356');
  const N = [f.n[0], 0, f.n[1]], stems = k.lod ? 6 : 9, pairs = k.lod ? 5 : 8, top = 15.6, greens = ['#2f7a3b', '#4f9a46', '#7db556', '#2b6a4c', '#a3c766'];
  for (let i = 0; i < stems; i++) {
    const u0 = 1.6 + (i + .5) * (f.L - 3.2) / stems, lean = (leaf(i, 1) - .5) * 4.6, high = top * (.66 + leaf(i, 2) * .34), at = s => [u0 + lean * s * s, 1 + (high - 1.4) * s], size = (f.L - 3) / stems * .6;
    for (let j = 0; j < 6; j++) { const a = at(j / 6), b = at((j + 1) / 6); beam(k, f.at(a[0], .07, a[1]), f.at(b[0], .07, b[1]), .13 - j * .012, '#3a6b3f'); }
    for (let j = 0; j < pairs * 2 + 1; j++) {
      const s = (j + 1) / (pairs * 2 + 1), [u, y] = at(s), end = j === pairs * 2, side = j % 2 ? 1 : -1, r = size * (1.12 - s * .5) * (.86 + leaf(i, j) * .3), ang = end ? Math.PI / 2 : Math.PI / 2 - side * (.95 - s * .3), d = [Math.cos(ang), Math.sin(ang)], e = [-d[1], d[0]], q = (m, n) => f.at(Math.min(f.L - .3, Math.max(.3, u + (d[0] * m + e[0] * n) * r)), .12 + j % 2 * .012, Math.max(.8, y + (d[1] * m + e[1] * n) * r)), c = tone(k, greens[leaf(j, i + 7) * 5 | 0]), dark = c.map(v => v * .74);
      quad(k, [q(0, 0), q(.32, -.3), q(.72, -.2), q(1.15, 0)], [c], N, PAINT); quad(k, [q(0, 0), q(1.15, 0), q(.72, .2), q(.32, .3)], [dark], N, PAINT);
    }
  }
  const h = front(box(139, 172, 17.9, 19.4)); for (let i = 0; i < 9; i++) hedge(k, h.p(1.8 + i * 3.55, -.75), 3.3, 1.1, Math.atan2(h.u[1], h.u[0]), '#8f8c84');
}
export function decks(k) {
  const spec = { wall: GREY, finish: CONCRETE, glass: '#5b615f', refl: .1, bay: 2.4, floor: 2.4, win: [.88, .88], recess: .16, bars: [1, 1] };
  STACKS.forEach((r, i) => { const h = [25, 25, 25, 21, 21][i]; k.prism(r, -.17, h - 5.5, panels(), false); k.prism(r, h - 5.5, h, spec, false); k.roof(r, h, { floor: '#9a9b95', wall: GREY, height: .5, coping: PALE }); });
  for (const [y, a, b] of [[7.6, -8.6, 69.8], [12.6, -8.6, 69.8]]) { k.prism(box(a, b, 33.6, 50), y, y + 1.1, { wall: PALE, finish: CONCRETE, blank: true }, '#77766f'); k.cap(box(a, b, 33.6, 50), y, '#77756e', CONCRETE, true); if (k.lod < 2) for (const t of [33.7]) { slab(k, frame([b, t], [a, t]), 0, b - a, y + 1.1, y + 1.9, -.2, 0, PALE, { finish: CONCRETE, rear: true }); } }
  if (k.lod < 2) for (const u of [4.9, 9.2, 34.4, 38.2, 54.4, 62, 68.8]) k.box(u, 34.6, .9, 1.3, 0, 12.6, GREY, { finish: CONCRETE });
}
