import { SURF } from './kit.js';
import { archBand } from './theatres-parts.js';
import { grounded, edges, front, slab, pane, xyz, glazed, words, quoins } from './stuart-parts.js';

const RING = [[221, 543.5], [239.6, 530.6], [232.4, 520.5], [230.5, 520.6], [217.4, 536.9], [217.5, 538.8]];
const HIGH = front([230.5, 520.6], [217.4, 536.9]), PEARL = front([239.6, 530.6], [232.4, 520.5]), CORNER = front([232.4, 520.5], [230.5, 520.6]);
const same = (a, b, f) => [a, b].every(p => [f.a, f.b].some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < .1));
const T = 14.3, brick = '#7b4034', gran = '#a9a7a0', iron = '#1b1e21', teal = '#27434a', frost = '#8fa8a0', cream = '#d6d0c2';

const sash = (k, f, s, w, y0, y1, { trim = cream, head = .45, glass = '#53677a' } = {}) => {
  glazed(k, f, s - w / 2, s + w / 2, y0, y1, { cols: 1, rows: 2, frame: '#24333a', glass, refl: .45, d: .06, win: [.88, .92] });
  if (k.lod > 1) return;
  slab(k, f, s - w / 2 - .22, s + w / 2 + .22, 0, .16, y1, y1 + head, trim, { finish: SURF.ASHLAR });
  slab(k, f, s - w / 2 - .2, s + w / 2 + .2, 0, .22, y0 - .2, y0, trim, { finish: SURF.ASHLAR });
};
const store = (k, f, s0, s1, n, mesh = false) => {
  slab(k, f, s0, s1, 0, .14, 0, 4.5, iron, { metal: true });
  const w = (s1 - s0) / n;
  for (let i = 0; i < n; i++) {
    const a = s0 + w * i + .34, b = s0 + w * (i + 1) - .34;
    glazed(k, f, a, b, .85, 4.05, { cols: 1, rows: 1, frame: '#2a3a3c', glass: mesh ? '#3a4446' : frost, refl: .2, d: .18, win: [.92, .96] });
    if (k.lod < 2) { slab(k, f, a, b, .14, .2, .12, .72, '#2a2f32', { metal: true }); for (const s of [s0 + w * i, s0 + w * (i + 1) - .3]) slab(k, f, s, s + .3, .14, .24, 0, 4.5, iron, { metal: true }); }
    if (!k.lod) for (const s of [s0 + w * i + .05, s0 + w * (i + 1) - .25]) for (let y = .5; y < 4.2; y += .62) slab(k, f, s, s + .2, .24, .28, y, y + .4, '#2c3134', { metal: true });
  }
};

const highStreet = {
  name: '121-123 High Street', home: 'civic', wide: true, clear: true, height: 18.6, outline: [RING], error: [.12, .7, 3],
  build(k) {
    const near = k.lod < 2, L = HIGH.L;
    k.prism(RING, 0, T, (i, a, b) => same(a, b, HIGH) ? { wall: brick, finish: SURF.BRICK, blank: true } : same(a, b, PEARL) || same(a, b, CORNER) ? { wall: gran, finish: SURF.GRANITE, blank: true } : { wall: brick, finish: SURF.BRICK, blank: true }, '#77736b');
    k.prism(RING, T, 17.7, { wall: '#3c4c50', glass: '#5f8a9c', refl: .6, metal: .6, bay: 1.35, floor: 3.4, win: [.93, .86], recess: .05, bars: [0, 1] }, '#6d7270');
    for (const f of edges(RING)) { if (f.L < 1) continue; slab(k, f, -.1, f.L + .1, -.1, .45, 17.7, 18, '#34464a', { metal: true, bottom: true }); slab(k, f, -.05, f.L + .05, 0, .3, T - .15, T + .2, cream, { finish: SURF.ASHLAR }); }
    for (const f of [HIGH, PEARL, CORNER]) slab(k, f, -.04, f.L + .04, 0, .26, 4.5, 5.2, '#9b9a94', { finish: SURF.GRANITE });

    store(k, PEARL, 0, PEARL.L - .1, 5); store(k, CORNER, 0, CORNER.L, 1, true); store(k, HIGH, .1, 3.7, 1); store(k, HIGH, 14.6, L, 3);
    for (let i = 0; i < 5; i++) for (const y of [6, 8.9, 11.7]) sash(k, PEARL, PEARL.L * (i + .5) / 5, 1.15, y, y + 1.85, { trim: '#bbb9b2', head: .3 });
    for (const y of [6, 8.9, 11.7]) sash(k, CORNER, CORNER.L / 2, 1.1, y, y + 1.85, { trim: '#bbb9b2', head: .3 });
    if (near) for (const y of [8.4, 11.2]) for (const f of [PEARL, CORNER]) slab(k, f, 0, f.L, 0, .18, y, y + .2, '#b7b5ae', { finish: SURF.GRANITE });
    quoins(k, PEARL, PEARL.L, 5.3, T - .2, '#b9b7b0', { side: -1 }); quoins(k, HIGH, 0, 5.3, T - .2, '#b9b7b0', { side: 1 });

    for (const y of [6, 8.9, 11.7]) { sash(k, HIGH, 2.3, 1.25, y, y + 1.9); for (const s of [15.9, 17.8, 19.7]) sash(k, HIGH, s, 1.1, y, y + 1.9); }
    for (const s of [3.95, 14.3]) slab(k, HIGH, s - .28, s + .28, 0, .22, 5.2, T - .2, brick, { finish: SURF.BRICK });
    for (const s of [5.6, 12.6]) glazed(k, HIGH, s - .6, s + .6, 5.7, 11.1, { cols: 1, rows: 4, frame: teal, glass: '#53677a', refl: .45, d: .07, win: [.86, .93] });
    if (near) for (const s of [5.6, 12.6]) slab(k, HIGH, s - .6, s + .6, .07, .12, 8.1, 8.7, teal);
    const m = 9.1;
    for (const e of [-1, 1]) {
      glazed(k, HIGH, m + e * 1.05 - .88, m + e * 1.05 + .88, 5.8, 8, { cols: 1, rows: 1, frame: teal, glass: '#53677a', refl: .45, d: .07, win: [.9, .92] });
      glazed(k, HIGH, m + e * 1.05 - .88, m + e * 1.05 + .88, 8.9, 10.3, { cols: 1, rows: 1, frame: teal, glass: '#53677a', refl: .45, d: .07, win: [.9, .92] });
    }
    const R = 3.9, yc = 11.1 - R, A = Math.asin(1.95 / R), n = k.lod ? 5 : 10, P = (a, r) => xyz(HIGH, m + Math.sin(a) * r, .07, yc + Math.cos(a) * r);
    k.poly([xyz(HIGH, m + 1.95, .07, 10.3), ...Array.from({ length: n + 1 }, (_, i) => P(A - 2 * A * i / n, R)), xyz(HIGH, m - 1.95, .07, 10.3)], '#53677a', 0, [HIGH.n[0], 0, HIGH.n[1]], true);
    if (near) archBand(k, HIGH, m, yc, R, R + .4, 0, .18, '#6b352b', { finish: SURF.BRICK, a0: Math.PI / 2 - A, a1: Math.PI / 2 + A });
    slab(k, HIGH, m - 2.1, m + 2.1, 0, .2, 8.1, 8.8, '#94927f', { finish: SURF.ASHLAR }); slab(k, HIGH, m - 2.1, m + 2.1, 0, .2, 5.5, 5.72, cream, { finish: SURF.ASHLAR });
    slab(k, HIGH, 4.3, 14, 0, .2, 11.35, 11.55, cream, { finish: SURF.ASHLAR });
    for (const s of [5.6, 7.9, 10.3, 12.6]) { sash(k, HIGH, s, 1.05, 11.8, 13.6, { head: .25 }); if (near) for (const e of [-1, 1]) slab(k, HIGH, s + e * .64 - .1, s + e * .64 + .1, 0, .14, 11.8, 13.6, cream, { finish: SURF.ASHLAR }); }

    if (near) for (let y = .75; y < 4.4; y += .72) for (const [a, b] of [[3.75, m - 1.5], [m + 1.5, 14.55]]) slab(k, HIGH, a, b, 0, .035, y, y + .1, '#2b211f');
    pane(k, HIGH, m - 1.4, m + 1.4, 0, 3.7, '#151617', { d: .05 });
    for (const e of [-1, 1]) slab(k, HIGH, m + e * 1.5 - .14, m + e * 1.5 + .14, 0, .3, 0, 3.7, brick, { finish: SURF.BRICK });
    slab(k, HIGH, m - 1.75, m + 1.75, 0, .5, 3.7, 4.3, iron, { metal: true, bottom: true });
    words(k, HIGH, m, 4, .53, 2.5, .42, '121 HIGH ST', { fg: '#c9a558', font: '600 {}px Georgia, serif', glow: .4, size: .8 });
    if (near) {
      for (let i = 0; i < 4; i++) slab(k, HIGH, m - 1.3, m + 1.3, 0, .3 + (3 - i) * .28, i * .16, (i + 1) * .16, '#a5a298', { finish: SURF.GRANITE });
      const dx = front(HIGH.at(m - 1.4, .06), HIGH.at(m + 1.4, .06)); k.wall(dx.at(.3), dx.at(2.5), .64, 3.4, { wall: '#1f2224', glass: '#6a5c44', bay: 1.1, floor: 2.8, win: [.8, .9], recess: .05, bars: [0, 0], metal: .6 });
      for (const e of [-1, 1]) {
        const s = m + e * 2.35, [x, z] = HIGH.at(s, .42);
        slab(k, HIGH, s - .04, s + .04, 0, .42, 3.2, 3.26, '#151718', { metal: true });
        k.cyl(x, z, .1, .2, 2.35, 2.5, '#151718', { seg: 6, metal: true }); k.cyl(x, z, .17, .2, 2.5, 3.05, '#e8cf94', { seg: 6 }); k.cyl(x, z, .26, .05, 3.05, 3.4, '#151718', { seg: 6, metal: true });
      }
    }
  },
};
export const highStreetBuildings = grounded([highStreet]);
