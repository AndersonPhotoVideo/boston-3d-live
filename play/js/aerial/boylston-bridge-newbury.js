import { SURF, rng } from './kit.js';
import { frame, slab, quad, tone, shop, cafe, cafeTables } from './cambridge-parts.js';
import { openings, storeys, belt, rail, steps, roofing, pier, blind, bar, rect, south, north, umbrella, doors, lean } from './west-parts.js';
import { brick, escape, grid, facing, edges } from './boylston-bridge-blocks.js';

const BACKS = [
  [-805.9, 24.7, -798.1, 23.9, 15.6], [-798.1, 23.9, -790.6, 23.4, 19.2], [-790.6, 23.4, -782.7, 22.9, 19.2], [-782.7, 22.9, -773.2, 22.3, 15.6], [-772.9, 27.6, -762.9, 27, 19.2], [-762.9, 27, -755, 26.5, 19.2], [-755, 26.5, -739.2, 25.4, 15.6], [-739.2, 25.4, -734.6, 25.1, 19.2],
  [-733.5, 20.1, -726.7, 19.6, 19.2], [-726.7, 19.6, -720.1, 19.2, 19.2], [-718.3, 24, -712.9, 23.7, 15.6], [-712.9, 23.7, -706.3, 23.3, 15.6], [-706.3, 23.3, -699.6, 22.8, 19.2], [-700, 17.8, -692, 17.3, 19.2], [-691.8, 21.2, -682.8, 20.4, 15.6], [-682.6, 21.9, -662.9, 20.4, 19.2],
];
const BRICKS = ['#9c4f3c', '#a9614a', '#8e4636', '#b0694f', '#96503e'], STONE = '#cfc4b0';

export function backs({ k }) {
  if (k.lod > 1) return;
  BACKS.forEach(([x0, z0, x1, z1, h], i) => {
    const f = frame([x0, z0], [x1, z1]), o = .34, wall = BRICKS[i * 3 % 5], top = h + .45, m = Math.max(2, Math.round(f.L / 2.5)), w = [1.05, 1.15, .95][i % 3], n = Math.floor((top - 1.2) / 3.45), cols = Array.from({ length: m }, (_, j) => { const t = .35 + (f.L - .7) * (j + .5) / m; return [t - w / 2, t + w / 2]; });
    const light = k.mobile ? Object.create(k, { lod: { value: 1 } }) : k, rows = storeys(.7, 3.45, n, .95, .65); if (k.mobile && !k.lod) for (const [c] of rows) belt(k, f, c - .18, .18, o + .07, STONE, { finish: SURF.LIMESTONE, deep: 0 });
    openings(light, f, { t0: .05, t1: f.L - .05, y0: 0, y1: top, cols, rows, wall, set: .2, out: o, glass: ['#39454d', '#42525b', '#33414a'][i % 3], trim: i % 2 ? '#e3ded0' : '#2e3234', sill: STONE, tall: .95, bay: 1.2 });
    for (const [t, s] of [[.05, -1], [f.L - .05, 1]]) quad(k, [f.at(t, 0, 0), f.at(t, o, 0), f.at(t, o, top), f.at(t, 0, top)], [tone(k, wall, .8)], [f.u[0] * s, 0, f.u[1] * s], SURF.BRICK);
    slab(k, f, 0, f.L, top, top + .18, -.3, o + .14, i % 2 ? '#3d4244' : STONE, { finish: i % 2 ? SURF.COPPER : SURF.LIMESTONE, rear: true }); belt(k, f, top - .75, .16, o + .08, wall, { finish: SURF.BRICK, deep: 0 });
    if (k.lod) return;
    k.cyl(...f.p(f.L - .4, o + .1), .06, .06, 0, top - .3, '#4b5254', { seg: 6, cap: false, finish: SURF.IRON });
    if (i % 3 === 1) escape(k, f, f.L * .5, 4.5, n - 1, 3.45, { w: Math.min(3.4, f.L * .55), base: o });
    if (i % 4 === 2) { slab(k, f, .6, f.L - .6, 4.2, 4.35, o, o + 2.1, '#8a6a4b', { rear: false }); for (const t of [.7, f.L - .7]) slab(k, f, t - .08, t + .08, 0, 5.2, o + 1.95, o + 2.1, '#7a5c40', { rear: true }); slab(k, f, .6, f.L - .6, 5.15, 5.25, o + 1.98, o + 2.08, '#8a6a4b', { rear: true }); for (let t = .9; t < f.L - .7; t += k.mobile ? .42 : .22) slab(k, f, t - .025, t + .025, 4.35, 5.15, o + 2, o + 2.05, '#8a6a4b', { rear: true, top: false, bottom: false }); }
  });
  const f = frame([-819.55, 43.2], [-804.1, 46.9]), e = frame([-804.1, 46.9], [-805.7, 24.9]), wall = '#8f4a39', top = 19.7;
  for (const [g, m, j] of [[f, 5, 0], [e, 7, 1]]) {
    const w = 1.5, cols = Array.from({ length: m }, (_, i) => { const t = .7 + (g.L - 1.4) * (i + .5) / m; return [t - w / 2, t + w / 2]; });
    openings(k, g, { t0: -.34 * j, y0: 0, y1: top, cols, rows: storeys(1.1, 3.6, 5, .9, .7), wall, out: .34, set: .26, glass: '#39505d', trim: '#2d3133', sill: STONE, head: STONE, bay: .8, tall: 1 });
    belt(k, g, 4.35, .3, .46, STONE, { finish: SURF.LIMESTONE }); belt(k, g, top - .6, .22, .5, STONE, { finish: SURF.LIMESTONE }); slab(k, g, -.4, g.L + .4, top - .1, top + .35, -.4, .85, STONE, { finish: SURF.LIMESTONE, rear: true });
    for (let i = 0; i <= m; i++) pier(k, g, Math.min(g.L - .1, Math.max(.3, .7 + (g.L - 1.4) * i / m)), .62, top - .6, wall, { out: .46, finish: SURF.BRICK, deep: 0 });
  }
  if (!k.lod) escape(k, e, 6.4, 4.7, 4, 3.6, { base: .46 });
}

const TAN = '#cdbf9f', LOW = [[-696, 62], [-680.4, 61.1], [-682.1, 35], [-697.5, 36]], MILL = [[-710.9, 62.7], [-698, 61.9], [-700, 36], [-712.8, 36.8]], MILL2 = [[-722.6, 54.1], [-711.4, 57], [-712.9, 36.9], [-723.9, 37.2]], DILLON = [[-680.1, 61.1], [-661.1, 60], [-662.8, 35], [-681.8, 36.2]];
export const EAST_RINGS = [LOW, MILL, MILL2, DILLON];
const taproom = q => { cafe(q); const { a, b, depth, crate, R } = q; for (let t = a + .5; t < b - .5; t += .2) crate(t, depth - .15, .09, .09, 1.5 + (Math.floor(t * 5) % 3) * .4, 1.78 + (Math.floor(t * 5) % 3) * .4, ['#7d9a4b', '#c98a2f', '#e6dcc0', '#8c2f26'][Math.floor(R() * 4)], undefined, 1.5); };
export function east(F) {
  const { k, s, far } = F;
  brick(F, MILL, 11.2, { wall: '#8d4a39', pitch: 3, wide: 1.5, high: 2, first: .6, floor: 3.5, cornice: .3, blank: f => f.n[1] < -.5 }); brick(F, MILL2, 7.9, { wall: '#a5614c', pitch: 2.8, wide: 1.3, first: .6, floor: 3.5, cornice: .2, blank: f => f.n[1] < -.5 }); brick(F, LOW, 7.2, { wall: '#7e4636', pitch: 3.6, wide: 2.2, high: 2.2, first: 3.3, floor: 3.4, cornice: .3, skip: f => !far && f.n[1] > .8 });
  if (far) { k.prism(DILLON, 0, 6.2, { wall: TAN, finish: SURF.LIMESTONE, glass: '#26333c', bay: 6, floor: 6.2, win: [.6, .55], recess: .3 }, '#a9a69d'); return; }
  const l = facing(LOW, 0, 1), f = facing(DILLON, 0, 1), top = 6.3, o = { y1: 4.2, set: -.35, plinth: .5, transom: 3.1, bar: '#1d3a5c', depth: 6, wall: '#7a4b35', back: '#5b3527', floor: '#6d4a33' };
  openings(k, l, { y0: 4.4, y1: 7.2, cols: [[1.2, 4.4], [5.9, 9.3], [10.9, 14.2]].filter(c => c[1] < l.L), rows: [[5, 6.5]], wall: '#7e4636', sill: STONE }); blind(k, l, 0, l.L, 3.4, 4.4, '#2b3134', SURF.PAINT);
  for (const [a, b] of [[.5, 4.9], [5.5, 10], [10.6, l.L - .5]]) shop(F, l, a, b, { ...o, y1: 3.4, transom: 2.6, bar: '#2b3134', cols: 2, room: a < 1, near: .5, farther: l.L - .5, theme: a < 1 ? taproom : null, doors: a > 5 && a < 6 ? [7.7] : [], seed: 7 }); for (const t of [.25, 5.2, 10.3, l.L - .25]) pier(k, l, t, .5, 3.4, '#7e4636', { finish: SURF.BRICK });
  s.on(l, 'taproom', l.L / 2, .06, 3.92, 6.4); belt(k, l, 7.15, .26, .3, STONE, { finish: SURF.LIMESTONE }); belt(k, l, 4.38, .14, .12, STONE, { finish: SURF.LIMESTONE });
  for (const g of edges(DILLON)) if (g !== f && g.n[1] < .5 && g.L > 3) k.wall(g.p(0), g.p(g.L), 0, top, { wall: '#8d4a39', finish: SURF.BRICK, glass: '#33424c', bay: 4, floor: top, win: [.4, .4], recess: .2, bars: [1, 1] });
  const B = f.L / 3, M = [0, 1, 2].map(i => [B * i + 1, B * (i + 1) - 1]);
  M.forEach(([a, b], i) => shop(F, f, a, b, { ...o, cols: 3, room: !i, near: .8, farther: f.L - .8, theme: i ? null : taproom, doors: i === 1 ? [(a + b) / 2] : [], seed: 4 }));
  blind(k, f, 0, f.L, 4.2, top, TAN, SURF.LIMESTONE); for (const t of [.5, B, 2 * B, f.L - .5]) { const w = t < 1 || t > f.L - 1 ? 1 : 2; pier(k, f, t, w, 4.6, TAN, { out: .22, finish: SURF.LIMESTONE }); if (!k.lod) for (let y = .55; y < 4.4; y += .62) slab(k, f, t - w / 2 - .03, t + w / 2 + .03, y, y + .5, .2, .27, TAN, { finish: SURF.LIMESTONE, lo: .93 }); }
  belt(k, f, 4.6, .26, .34, TAN, { finish: SURF.LIMESTONE }); belt(k, f, top - .5, .2, .36, TAN, { finish: SURF.LIMESTONE }); belt(k, f, top - .3, .3, .62, '#d8cbae', { finish: SURF.LIMESTONE });
  M.forEach(([a, b], i) => { blind(k, { ...f, at: (t, q, y) => f.at(t, q + .05, y) }, a, b, 3.5, 4.2, '#20242a', SURF.PAINT); s.on(f, i === 1 ? 'dillons' : 'barfood', (a + b) / 2, .07, 3.84, i === 1 ? 3.2 : 3); });
  roofing(k, DILLON, top, TAN, { height: .6, finish: SURF.LIMESTONE }); const p = f.p(f.L / 2, -.2); k.cyl(p[0], p[1], .05, .03, top, top + 4.6, '#d8d8d4', { seg: 6, finish: SURF.IRON });
  if (!k.lod) { const A = tone(k, '#a8272c'), W = tone(k, '#ece8de'), N = tone(k, '#22345f'); for (let i = 0; i < 7; i++) for (const d of [1, -1]) quad(k, [[p[0], top + 3 + i * .2, p[1]], [p[0] + 2.1, top + 2.86 + i * .2, p[1] + .4], [p[0] + 2.1, top + 3.06 + i * .2, p[1] + .4], [p[0], top + 3.2 + i * .2, p[1]]], [i % 2 ? W : A], [.2 * d, 0, d], SURF.CANVAS); for (const d of [1, -1]) quad(k, [[p[0], top + 3.6, p[1] + .012 * d], [p[0] + .9, top + 3.55, p[1] + .17 + .012 * d], [p[0] + .9, top + 4.34, p[1] + .17 + .012 * d], [p[0], top + 4.4, p[1] + .012 * d]], [N], [.2 * d, 0, d], SURF.CANVAS); }
}

export const ANNEX = [[-828.4, 111], [-827.9, 119], [-811.4, 117.9], [-811.9, 109.7]];
export function annex(F) {
  const { k, s, far } = F, wall = '#8b3f33', top = 14.5; if (far) { k.prism(ANNEX, 0, top, { wall, finish: SURF.BRICK, blank: true }, '#a5a29a'); return; }
  brick(F, ANNEX, top, { wall, blank: f => f.n[1] < .5 && Math.abs(f.n[0]) < .5, pitch: 3.3, wide: 1.3, first: 3.4, cornice: .25 }); const f = facing(ANNEX, 0, -1);
  belt(k, f, 4.3, .2, .1, '#6f3127', { finish: SURF.BRICK }); belt(k, f, 9.4, .2, .1, '#6f3127', { finish: SURF.BRICK }); for (let i = 0; i <= 4; i++) pier(k, f, Math.min(f.L - .35, Math.max(.35, f.L * i / 4)), .7, top - .4, wall, { out: .16, finish: SURF.BRICK });
  for (const t of [f.L * .375, f.L * .625]) slab(k, f, t - 1.15, t + 1.15, 10.2, 12.6, 0, .07, '#6d3329', { finish: SURF.BRICK }); s.on(f, 'mural', f.L * .5, .2, 6.9, 7.6); slab(k, f, f.L * .5 - 4, f.L * .5 + 4, 4.72, 4.86, .1, .28, '#2a2d2f', { finish: SURF.IRON }); escape(k, f, 2.4, 4.6, 3, 3.1, { base: .18, w: 3 }); doors(k, f, 2.4, 1, 1.1, 2.3, .17, { colour: '#3c4144' }); doors(k, f, 12.4, 2, .95, 2.4, .17);
}

const HALL = [[-848, 140.5], [-846, 173.5], [-813.5, 190], [-795, 150], [-800, 137.2]], TOWER = [[-843.7, 198.6], [-842.2, 224.2], [-841.6, 231.4], [-826.9, 239], [-814, 214]];
export const BERKLEE_RINGS = [HALL, TOWER];
const spacedCols = (a, b) => { const n = Math.round((b - a) / 3); return Array.from({ length: n }, (_, i) => { const c = a + (b - a) * (i + .5) / n; return [c - .9, c + .9]; }); };
const studio = q => { const { a, b, depth, crate, R } = q; for (let t = a + 1.6; t < b - 1; t += 3.6) { crate(t, 1.5, 1.7, .6, .36, .46, '#3a4f6b'); crate(t, 1.8, 1.7, .12, .46, .95, '#3a4f6b'); crate(t + 1.5, 3.6, .7, .7, .6, 1.02, '#20201f'); } for (let t = a + .8; t < b - .8; t += 1.7) crate(t, depth - .1, 1.2, .04, 1.1, 2.9, ['#b3262b', '#d8b24a', '#28506b', '#ece5d5'][Math.floor(R() * 4)], undefined, 1.3); };
export function berklee(F) {
  const { k, s, far } = F, wall = '#a65543', top = 22.6, W = facing(HALL, -1, 0), D = facing(HALL, -.5, .87);
  brick(F, HALL, top, { wall, pitch: 2.9, wide: 1.25, high: 1.95, first: 4.9, floor: 3.45, cornice: 1, stone: '#d9cfba', blank: f => f.n[1] < -.7, base: '#d9cfba', open: f => !far && (f.a === W.a || f.a === D.a) ? 4.05 : 0 });
  if (!far) {
    for (const [f, ends] of [[W, [0, 1]], [D, [0, 1]]]) { for (const e of ends) for (let y = 5.2, i = 0; y < top - .8; y += .62, i++) { const w = i % 2 ? .75 : 1.1, t = e ? f.L - w / 2 : w / 2; slab(k, f, t - w / 2, t + w / 2, y, y + .5, 0, .1, wall, { finish: SURF.BRICK }); } for (const y of [5.6, 6.3, 7]) belt(k, f, y, .12, .07, wall, { finish: SURF.BRICK }); }
    const o = { y1: 4, set: .05, plinth: .25, transom: 3, bar: '#8d9496', depth: 6, wall: '#d9d3c6', back: '#a33b33', floor: '#8c877d' };
    for (const [f, n, t0, t1] of [[W, 7, .6, W.L - .4], [D, 4, .4, 16]]) { const w = (t1 - t0) / n; for (let i = 0; i < n; i++) shop(F, f, t0 + w * i + .12, t0 + w * (i + 1) - .12, { ...o, room: !i, near: t0, farther: t1, cols: 2, theme: i ? null : studio, doors: f === W && (i === 3) ? [t0 + w * (i + .5)] : [], seed: 9 + i }); slab(k, f, t0 - .6, t1 + .8, 4.05, 4.75, -.02, 2.1, '#b9bfc1', { finish: SURF.PAINT }); slab(k, f, t0 - .6, t1 + .8, 4.62, 4.8, .1, 2.25, '#d5d9da', { finish: SURF.PAINT }); for (let i = 0; i <= n; i += n > 4 ? 7 : 4) k.cyl(...f.p(Math.min(t1, t0 + w * i), 1.8), .09, .09, 0, 4.1, '#8d9496', { seg: 8, cap: false, finish: SURF.IRON }); }
    openings(k, D, { t0: 16.3, y0: 0, y1: 4.05, cols: spacedCols(16.9, D.L - .6), rows: [[1, 3.3]], wall, trim: '#2c3033', sill: '#d9cfba', head: '#d9cfba', bay: 1.2, tall: 1.2 }); for (const [f, t] of [[W, .24], [W, W.L - .2], [D, .2], [D, 16.15]]) pier(k, f, t, .5, 4.1, '#d9cfba', { finish: SURF.RUSTIC });
    s.on(W, 'college', W.L * .5, 2.27, 4.42, 11); s.on(D, 'college', 8.2, 2.27, 4.42, 9);
    for (const t of [W.L * .32, W.L * .68]) { bar(k, W.at(t, .1, 9.4), W.at(t, 1.1, 9.4), .05, '#2a2d2f'); s.on({ ...W, at: (q, e, y) => { const p = W.p(t + e, .2 + q); return [p[0], y, p[1]]; }, n: W.u }, 'redflag', .45, .01, 7.9, .9); s.on({ ...W, at: (q, e, y) => { const p = W.p(t + e, .2 + q); return [p[0], y, p[1]]; }, n: W.u }, 'redflag', .45, -.01, 7.9, .9, true); }
  }
  const y = 4.5; if (!far) for (const f of edges(TOWER)) k.wall(f.p(0), f.p(f.L), 0, y, { wall: '#9aa1a3', finish: SURF.PAINT, glass: '#334a57', refl: .5, bay: 3, floor: y, win: [.9, .8], recess: .1, bars: [1, 1] });
  grid(F, TOWER, far ? 0 : y, 16, { floor: 3.9, bay: 3, glass: '#4f8296', bar: '#aeb5b7', out: .18, band: .3, fin: .16 }); grid(F, TOWER, 16, 56, { floor: 3.64, bay: 2.4, glass: '#5b90a6', refl: .68, bar: '#dfe6e7', out: .14, band: .22, fin: .1, roof: '#9fa3a3' });
  if (far) return; for (const f of edges(TOWER)) if (f.n[0] > .3 || f.n[1] < -.3) for (let j = 0; j < 11; j++) for (let t = (j % 3) * 1.1; t < f.L - 2.6; t += 7.2) slab(k, f, t + .3, t + 2.6, 16.4 + j * 3.64, 19.2 + j * 3.64, .02, .2, '#7f8688', { finish: SURF.PAINT });
  const t = TOWER.reduce((s, p) => [s[0] + p[0] / 5, s[1] + p[1] / 5], [0, 0]); k.box(t[0], t[1], 9, 9, 56, 59.5, '#a7adae', { finish: SURF.PAINT });
}
