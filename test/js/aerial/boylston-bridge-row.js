import { SURF } from './kit.js';
import { frame, slab, quad, tone, shop, cafe, lobby, awning, pleat } from './cambridge-parts.js';
import { shrub } from './park-parts.js';
import { openings, storeys, spaced, belt, rail, steps, roofing, pier, blind, bar, doors, rect } from './west-parts.js';
import { brick, escape, edges, facing, grid } from './boylston-bridge-blocks.js';

const PALE = '#d6cdbb', DARK = '#2b3032';
const LOTS = [
  [-974.7, 111.6, -967.8, 111.3, -966.4, 135.8, -972.8, 136.1, 13.2, '#b5664b', 'pair'], [-967.8, 111.3, -961.6, 111, -960.1, 135.5, -966.4, 135.8, 12.4, '#cbbfa6', 'bay'], [-961.6, 111, -954.7, 110.6, -953.2, 135.1, -960.1, 135.5, 13.6, '#8f4a39', 'arch'], [-954.7, 110.6, -942.3, 109.7, -940.6, 134.2, -953.2, 135.1, 12.6, '#a45a44', 'wide'],
  [-942.3, 109.7, -936.4, 109.2, -934.6, 133.8, -940.6, 134.2, 14.2, '#c9b899', 'pair'], [-936.4, 109.2, -929.7, 108.8, -928, 133.4, -934.6, 133.8, 13.2, '#96503e', 'bay'], [-929.7, 108.8, -917.1, 107.9, -915.4, 132.7, -928, 133.4, 16.6, '#a9614a', 'arch'], [-917.1, 107.9, -911.1, 107.4, -909.3, 132.3, -915.4, 132.7, 13.4, '#d3c9b4', 'wide'],
  [-911.1, 107.4, -898.3, 106.5, -896.4, 131.5, -909.3, 132.3, 15.2, '#d6cebd', 'dark'], [-898.3, 106.5, -890.8, 106, -888.9, 130.7, -896.4, 131.5, 14, '#9a5341', 'wide'], [-890.8, 106, -885.5, 105.6, -883.7, 130.3, -888.9, 130.7, 15, '#b7a88c', 'pair'],
];
const CORNER = [[-885.5, 105.6], [-882.4, 105.4], [-881.2, 104.3], [-879.7, 104.3], [-879.2, 104.8], [-879, 106], [-877.2, 129.9], [-883.7, 130.3]];
const MART = [[-986.1, 112.2], [-997.7, 134.5], [-995.3, 136.9], [-972.8, 136.1], [-974.7, 111.6]];
const lotRing = l => [[l[0], l[1]], [l[2], l[3]], [l[4], l[5]], [l[6], l[7]]];
const SPLIT = 8, plainLots = (k, list) => { for (const l of list) k.prism(lotRing(l), 0, l[8], { wall: l[9], finish: SURF.BRICK, glass: '#39464f', refl: .4, bay: 2.6, floor: 3.9, win: [.5, .6], recess: .2 }, '#aeaca5'); };
export const ROW_RINGS = [...LOTS.slice(0, SPLIT).map(lotRing), MART], CORNER_RINGS = [...LOTS.slice(SPLIT).map(lotRing), CORNER];
export function rowCorner(F) {
  const { k, far } = F; if (far) { plainLots(k, LOTS.slice(SPLIT)); k.prism(CORNER, 0, 17.6, { wall: '#a55c46', finish: SURF.BRICK, glass: '#39464f', bay: 2.6, floor: 3.4, win: [.5, .6], recess: .2 }, '#aeaca5'); return; }
  LOTS.slice(SPLIT).forEach((l, i) => upper(F, l, i + SPLIT));
  brick(F, CORNER, 17.6, { wall: '#a55c46', pitch: 2.5, wide: 1.25, first: 4.4, floor: 3.6, cornice: .8, blank: f => f.n[0] < -.5, base: '#ded4c0', stone: '#ded4c0' });
}

function upper(F, l, i) {
  const { k } = F, [x0, z0, x1, z1, , , , , top, wall, kind] = l, ring = lotRing(l), f = frame([x1, z1], [x0, z0]), stone = kind === 'dark' || kind === 'bay' || wall[1] > 'b' ? '#e2dac8' : PALE, fin = wall[1] > 'b' || wall === '#b7a88c' ? SURF.LIMESTONE : SURF.BRICK, n = top > 15 ? 3 : 2, h = (top - 1.9 - 4.4) / n, mid = f.L / 2;
  for (const g of edges(ring)) if (g.n[1] > -.7) k.wall(g.p(0), g.p(g.L), 0, top, { wall: '#8d5140', finish: SURF.BRICK, glass: '#33414a', refl: .35, bay: 2.8, floor: 3.4, win: [.42, .52], recess: .2, bars: [0, 1], blank: Math.abs(g.n[0]) > .7 }); blind(k, f, 0, f.L, 0, 4.4, '#4a4440', SURF.PAINT, 1);
  let cols; if (kind === 'wide') cols = spaced(.55, f.L - .55, Math.max(2, Math.round(f.L / 3.6)), .55); else if (kind === 'dark') cols = [[.9, 4.3], [4.9, f.L - 4.9], [f.L - 4.3, f.L - .9]]; else if (kind === 'bay') cols = [[mid - 1.9, mid + 1.9]]; else { const m = Math.max(2, Math.round(f.L / 2.1)); cols = Array.from({ length: m }, (_, j) => { const t = .5 + (f.L - 1) * (j + .5) / m; return [t - .56, t + .56]; }); }
  const big = kind === 'wide' || kind === 'dark' || kind === 'bay', rows = storeys(4.4, h, n, big ? .75 : .95, big ? .5 : .7);
  openings(k, f, { y0: 4.4, y1: top, cols, rows, wall, finish: fin, trim: i % 3 ? DARK : '#4e5a50', sill: stone, head: kind === 'arch' ? null : stone, set: .26, glass: ['#3b4d57', '#33454f', '#465861'][i % 3], bay: big ? 1.2 : 1.1, tall: big ? 1.3 : 1 });
  if (kind === 'arch' && !k.lod) for (const [, d] of rows) for (const [a, b] of cols) { const c = (a + b) / 2; for (const [p, q, y] of [[a - .2, c - .18, 0], [c - .18, c + .18, .1], [c + .18, b + .2, 0]]) slab(k, f, p, q, d + y * .2, d + .34 + y, 0, .1, stone, { finish: SURF.LIMESTONE }); }
  if (kind === 'bay' || kind === 'dark') for (const [a, b] of kind === 'dark' ? [cols[0], cols[2]] : cols) {
    const y0 = 4.95, y1 = top - 1.75, o = .85, c = .7, metal = kind === 'dark' ? '#2f3638' : '#3f5148', P = [[a, 0], [a + c, o], [b - c, o], [b, 0]].map(([t, d]) => f.p(t, d)); for (let j = 0; j < 3; j++) k.wall(P[j], P[j + 1], y0, y1, { wall: metal, finish: SURF.COPPER, glass: '#3f5560', refl: .5, bay: j === 1 ? (b - a - 2 * c) / 2 : 1.1, floor: h, win: [.84, .68], recess: k.lod ? .1 : .14, bars: [0, 1] });
    for (const y of [y0, y1]) { const q = P.map(p => [p[0], y, p[1]]); quad(k, q, [tone(k, metal, y === y0 ? .5 : .9)], [0, y === y0 ? -1 : 1, 0], SURF.COPPER); } slab(k, f, a + c - .1, b - c + .1, y1 - .02, y1 + .22, o - .2, o + .16, metal, { finish: SURF.COPPER }); slab(k, f, a + c - .1, b - c + .1, y0 - .2, y0 + .04, o - .2, o + .1, metal, { finish: SURF.COPPER }); slab(k, f, a + c, b - c, y0 + h - .42, y0 + h - .2, o - .05, o + .06, metal, { finish: SURF.COPPER });
  }
  belt(k, f, 4.2, .3, .42, stone, { finish: SURF.LIMESTONE }); belt(k, f, top - 1.35, .16, .14, stone, { finish: SURF.LIMESTONE }); belt(k, f, top - .62, .22, .3, stone, { finish: SURF.LIMESTONE }); belt(k, f, top - .4, .26, .55, stone, { finish: SURF.LIMESTONE });
  if (!k.lod) { const m = Math.round(f.L / .62); for (let j = 0; j <= m; j++) { const t = .15 + (f.L - .3) * j / m; slab(k, f, t - .1, t + .1, top - .95, top - .62, 0, .24, stone, { finish: SURF.LIMESTONE }); } } for (const t of [.22, f.L - .22]) pier(k, f, t, .44, top + .5, wall, { y0: 4.4, out: .1, finish: fin, top: true });
  roofing(k, ring, top, wall, { finish: fin, height: .75 }); if (kind === 'arch' || kind === 'wide') { slab(k, f, mid - 1.5, mid + 1.5, top + .7, top + 1.35, -.35, .06, stone, { rear: true, finish: SURF.LIMESTONE }); slab(k, f, mid - 1, mid + 1, top + 1.35, top + 1.7, -.35, .1, stone, { rear: true, finish: SURF.LIMESTONE }); }
  const c = f.p(f.L * .3, -12); k.box(c[0], c[1], 2, 1.6, top, top + 1.5, '#9ba0a0', { finish: SURF.IRON }); if (!k.lod && i % 4 === 2) escape(k, f, f.L * .78, 5, 2, 3.4, { w: 2.6, base: .05 });
}
const pantry = q => { const { a, b, depth, crate, R } = q, C = ['#c23a2c', '#e1b13c', '#3d7a4a', '#e9e4d6', '#2f5f97', '#d4703a']; for (const d of [1.6, 3.4]) for (const y of [.15, .7, 1.25]) { crate((a + b) / 2, d, b - a - 1.6, .5, y - .05, y, '#d9d8d2'); for (let t = a + 1; t < b - 1; t += .34) crate(t, d, .27, .42, y, y + .3 + R() * .14, C[Math.floor(R() * 6)], undefined, 1.1); } for (let t = a + .7; t < b - .6; t += 1) { crate(t, depth - .3, .92, .5, .2, 2.2, '#dfe8ea', undefined, 1.5); for (const y of [.5, 1, 1.5]) crate(t, depth - .58, .8, .08, y, y + .3, C[Math.floor(R() * 6)], undefined, 1.3); } };
function mart(F) {
  const { k, s, far } = F, top = 21.4, wall = '#b9a98c', north = facing(MART, .3, -1), west = facing(MART, -1, -.3);
  brick(F, MART, top, { wall, pitch: 2.5, wide: 1.5, high: 1.7, first: 4.6, floor: 3.1, cornice: .7, stone: '#d9d0bd', blank: f => f.n[0] > .7, base: '#d9d0bd', open: f => !far && (f.a === north.a || f.a === west.a) ? 3.9 : 0 }); k.prism([[-984, 117], [-993, 133], [-978, 133], [-977, 117]], top, top + 3.4, { wall: '#5b6468', finish: SURF.IRON, glass: '#54798a', refl: .6, bay: 1.8, floor: 3.4, win: [.94, .9], recess: .05 }, '#8f9493'); if (far) return;
  const o = { y1: 3.9, set: .06, plinth: .4, transom: 2.9, bar: '#23272a', depth: 7, wall: '#efeee8', back: '#d6d9d6', floor: '#a8a69e' }, w = west.L - 1;
  shop(F, north, .5, north.L - .4, { ...o, cols: 5, theme: pantry, doors: [north.L - 3.2], seed: 3 }); for (let i = 0; i < 4; i++) shop(F, west, .5 + w * i / 4 + .15, .5 + w * (i + 1) / 4 - .15, { ...o, cols: 2, room: i === 0 || i === 2, near: .6 + w * i / 4, farther: .4 + w * (i + 2) / 4, theme: i ? cafe : pantry, back: i ? '#7a4b35' : '#d6d9d6', doors: i === 2 ? [.5 + w * 2.5 / 4] : [], seed: 5 + i });
  for (const t of [.25, north.L - .2]) pier(k, north, t, .5, 3.95, wall, { finish: SURF.BRICK }); for (let i = 0; i < 5; i++) pier(k, west, Math.min(west.L - .3, .5 + w * i / 4), .55, 3.95, wall, { finish: SURF.BRICK });
  slab(k, north, 0, north.L, 3.9, 4.55, 0, .3, '#1c1f21', { finish: SURF.PAINT }); slab(k, west, 0, west.L, 3.9, 4.55, 0, .3, '#1c1f21', { finish: SURF.PAINT }); s.on(north, 'mart', north.L / 2, .32, 4.23, 7.4); s.on(west, 'mart', west.L * .28, .32, 4.23, 7); s.on(west, 'noodles', west.L * .74, .32, 4.23, 6);
  for (const f of [north, west]) for (const y of [7.5, 13.7]) belt(k, f, y, .14, .08, '#d9d0bd', { finish: SURF.LIMESTONE });
}
export function row(F) {
  const { k, s, far } = F; mart(F);
  if (far) { plainLots(k, LOTS.slice(0, SPLIT)); return; }
  LOTS.slice(0, SPLIT).forEach((l, i) => upper(F, l, i));
  const a = frame([-911.3, 107.45], [-916.9, 107.86]), b = frame([-942.6, 109.7], [-954.4, 110.55]), o = { y1: 3.55, set: .22, plinth: .45, transom: 2.7, bar: '#23302c', depth: 6, wall: '#e4dccb', back: '#a98a63', floor: '#7d6248' };
  shop(F, a, .15, a.L - .15, { ...o, cols: 2, theme: cafe, doors: [4.2], seed: 61 }); shop(F, b, .15, 5.8, { ...o, cols: 2, theme: lobby('#7d5c3d', 2), bar: '#6b2230', doors: [1.6], seed: 62 }); shop(F, b, 6.1, b.L - .15, { ...o, cols: 2, theme: pantry, bar: '#1d2c3c', doors: [10], seed: 63 });
  for (const [f, t0, t1, c, id] of [[a, 0, a.L, '#23302c', 'bakery'], [b, 0, 5.95, '#6b2230', 'strings'], [b, 5.95, b.L, '#1d2c3c', 'market']]) { slab(k, f, t0 + .05, t1 - .05, 3.55, 4.25, -.05, .34, c, { finish: SURF.PAINT }); s.on(f, id, (t0 + t1) / 2, .36, 3.9, Math.min(t1 - t0 - .6, 4.6)); for (const t of [t0 + .12, t1 - .12]) pier(k, f, t, .22, 3.6, c, { out: .36, finish: SURF.PAINT }); }
  awning(k, a, .2, a.L - .2, 3.5, { out: 1.15, drop: .55, colour: '#31584a', base: .3 });
}

const BROWN = [[-973.3, 77.1], [-958, 76.4], [-960.2, 50.7], [-975.5, 51.8]], CREAM = [[-989.1, 78.6], [-973.4, 77.1], [-975.5, 51.8], [-979, 51.8], [-979.8, 42.5], [-992.7, 43.7]];
const CHURCH = [[-1037.6, 80.9], [-1020, 79.4], [-1020.2, 74], [-1019, 74], [-1018.8, 50], [-1038, 49]], ANNEX = [[-1038.2, 50], [-1044, 50.4], [-1044.6, 42.3], [-1028.8, 41], [-1028.1, 48.9]];
export const NORTH_RINGS = [BROWN, CREAM, CHURCH];
export function northSide(F) {
  const { k, s, far } = F, B = facing(BROWN, 0, 1), C = facing(CREAM, 0, 1), W = facing(CREAM, -1, 0), buff = '#dccfae', green = '#6f9c86';
  brick(F, BROWN, 20.6, { wall: '#7a5443', pitch: 3.6, wide: 2, high: 2, first: 4.4, floor: 3.15, cornice: 0, trim: '#23282a', sill: null, head: null, blank: f => f.n[0] < -.5 }); if (!far) roofing(k, BROWN, 20.6, '#5b6063', { finish: SURF.PAINT, height: 1 });
  brick(F, CREAM, 18.4, { wall: buff, finish: SURF.BRICK, pitch: 2.35, wide: 1.1, high: 1.85, first: 1.4, floor: 3.25, cornice: 0, stone: '#e8dec6', trim: '#3a4a42' });
  if (far) return;
  for (const t of [3.3, B.L - 3.3]) { for (let j = 0; j < 5; j++) { const y = 4.6 + j * 3.15; slab(k, B, t - 2, t + 2, y, y + 3.05, 0, .95, '#e9e7e0', { finish: SURF.PAINT }); k.wall(B.p(t - 1.75, .99), B.p(t + 1.75, .99), y + .45, y + 2.75, { wall: '#2b3134', finish: SURF.IRON, glass: '#3d5967', refl: .55, bay: 1.17, floor: 2.3, win: [.93, .95], recess: .04, bars: [0, 0] }); } }
  const o = { y1: 3.8, set: .04, plinth: .3, transom: 2.9, bar: '#2b3134', depth: 6, wall: '#ded7c8', back: '#9a7550', floor: '#8b7d6a' }; shop(F, B, .4, 7.4, { ...o, cols: 3, theme: cafe, doors: [6.2], seed: 71 }); shop(F, B, 7.9, B.L - .4, { ...o, cols: 3, theme: lobby('#8d6a48', 2), doors: [11.6], seed: 72 }); slab(k, B, 0, B.L, 3.8, 4.45, 0, 1.3, '#50575a', { finish: SURF.IRON }); s.on(B, 'pourhouse', 3.9, 1.32, 4.12, 5); s.on(B, 'n1085', 11.5, 1.32, 4.12, 3.4);
  const top = 18.4, cor = f => { belt(k, f, top - .9, .3, .3, green, { finish: SURF.COPPER }); belt(k, f, top - .6, .3, .75, green, { finish: SURF.COPPER }); belt(k, f, top - .3, .35, 1, green, { finish: SURF.COPPER }); if (!k.lod) for (let t = .3; t < f.L; t += .9) slab(k, f, t - .12, t + .12, top - .95, top - .6, .2, .66, green, { finish: SURF.COPPER }); belt(k, f, 4.35, .3, .2, '#e8dec6', { finish: SURF.LIMESTONE }); belt(k, f, 0, .9, .14, '#cfc3a8', { finish: SURF.LIMESTONE }); }; cor(C); cor(W);
  for (const [f, t] of [[C, 4.4], [C, 11.4], [W, 6], [W, 17], [W, 28]]) { const r = 2, n = 6, P = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return [t - Math.cos(a) * r, Math.sin(a) * 1.35]; }); if (t + r > f.L) continue; for (let i = 0; i < n; i++) k.wall(f.p(...P[i]), f.p(...P[i + 1]), .9, top - .95, { wall: buff, finish: SURF.BRICK, glass: '#3b4b52', refl: .42, bay: Math.hypot(P[i][0] - P[i + 1][0], P[i][1] - P[i + 1][1]), floor: 3.25, win: [i % 2 ? .9 : .5, .56], recess: .1, bars: [0, 1] }, 0, i); for (const [y, h, e, c, q] of [[top - .95, .9, 1.16, green, SURF.COPPER], [4.3, .32, 1.06, '#e8dec6', SURF.LIMESTONE], [0, .95, 1.06, '#cfc3a8', SURF.LIMESTONE]]) { const Q = P.map(([a, b]) => f.p(t + (a - t) * e, b * e)); for (let i = 0; i < n; i++) { const g = frame(Q[i], Q[i + 1]); slab(k, g, 0, g.L, y, y + h, -.5, 0, c, { finish: q, left: false, right: false }); } } }
  doors(k, C, 7.9, 2, .8, 2.5, .16, { y: .5, colour: '#4a3626' }); steps(k, C, 6.6, 9.2, 3, .5, .32); awning(k, C, 6.5, 9.3, 3.7, { out: 2.2, drop: .5, colour: '#234a3d', base: .1 }); s.on(C, 'n1091', 7.9, 2.35, 3.05, 1.3); escape(k, W, 11.5, 4.6, 4, 3.25, { w: 3, base: .2 });
}
export function church(F) {
  const { k, s, far } = F, wall = '#a9a69b', stone = '#cfcabd', slate = '#575c61', x0 = -1037.6, x1 = -1025.2, mid = (x0 + x1) / 2, z0 = 50, z1 = 80, eave = 10.5, ridge = 18.4, R = SURF.RUSTIC;
  const f = frame([x0, z1], [x1, z1]), w = frame([x0, z0], [x0, z1]), e = frame([x1, z1], [x1, z0]), b = frame([x1, z0], [x0, z0]), n = [f.n[0], 0, f.n[1]], A = tone(k, wall, .8), B = tone(k, wall), S = tone(k, slate), c = f.L / 2;
  const light = { wall, finish: R, glass: '#3a3f55', refl: .25, bay: 4.2, floor: eave, win: [.34, .6], recess: .35, bars: [1, 3] }; k.wall(w.p(0), w.p(w.L), 0, eave, light); k.wall(e.p(0), e.p(e.L), 0, eave, light); k.wall(b.p(0), b.p(b.L), 0, eave, { ...light, blank: true });
  for (const [z, m] of [[z1, n], [z0, [0, 0, -1]]]) { quad(k, [[x0, 0, z], [x1, 0, z], [x1, eave, z], [x0, eave, z]], [A, A, B, B], m, R); quad(k, [[x0 - .1, eave, z], [x1 + .1, eave, z], [mid, ridge, z]], [B], m, R); }
  for (const [x, d] of [[x0 - .5, -1], [x1 + .5, 1]]) quad(k, [[x, eave - .35, z0 - .3], [x, eave - .35, z1 + .05], [mid, ridge + .1, z1 + .05], [mid, ridge + .1, z0 - .3]], [S], [d * .78, .62, 0], SURF.SLATE);
  const t0 = -1025.3, t1 = -1020.1, T = rect(t0, t1, 73.9, 79.3), high = 22; k.prism(T, 0, high, { wall, finish: R, glass: '#2c3034', refl: .1, bay: 5, floor: 7.3, win: [.24, .46], recess: .4, bars: [0, 2] }, slate); k.prism(rect(x1, -1018.9, 51, 73.8), 0, 5.6, { ...light, floor: 5.6, win: [.3, .5] }, slate); k.prism(ANNEX, 0, 9, { ...light, bay: 3.4, floor: 4.5, win: [.36, .5] }, slate); if (far) return;
  const point = (g, t, y, wide, tall, o, colour, fin = 0) => { const r = wide / 2, P = [[t - r, y], [t + r, y], [t + r, y + tall - wide * .85], [t + r * .72, y + tall - wide * .4], [t, y + tall], [t - r * .72, y + tall - wide * .4], [t - r, y + tall - wide * .85]]; quad(k, P.map(([a, h]) => g.at(a, o, h)), [tone(k, colour)], [g.n[0], 0, g.n[1]], fin); };
  point(f, c, 5.2, 5.2, 9.4, .1, stone, SURF.LIMESTONE); point(f, c, 5.5, 4.5, 8.7, .13, '#3b3f5c', SURF.WINDOW); for (const d of [-1.1, 0, 1.1]) { slab(k, f, c + d - .07, c + d + .07, 5.5, d ? 12 : 13.6, .1, .26, stone, { finish: SURF.LIMESTONE }); } for (const y of [7.6, 9.8]) slab(k, f, c - 2.2, c + 2.2, y, y + .12, .1, .24, stone, { finish: SURF.LIMESTONE });
  point(f, c, 0, 3.6, 4.7, .1, stone, SURF.LIMESTONE); point(f, c, .3, 2.8, 4, .13, '#5d3a24'); bar(k, f.at(c, .16, .3), f.at(c, .16, 3.9), .05, '#33231a'); steps(k, f, c - 2.4, c + 2.4, 2, .32, .36); for (const t of [.45, 3, f.L - 3, f.L - .45]) { slab(k, f, t - .4, t + .4, 0, 7.6, 0, 1, wall, { finish: R }); slab(k, f, t - .4, t + .4, 7.6, 11.5, 0, .6, wall, { finish: R }); slab(k, f, t - .46, t + .46, 7.5, 7.72, 0, 1.08, stone, { finish: SURF.LIMESTONE }); }
  for (const g of [w, e]) for (let t = 4.2; t < g.L - 1; t += 4.2) { slab(k, g, t - .35, t + .35, 0, 6.6, 0, .95, wall, { finish: R }); slab(k, g, t - .4, t + .4, 6.5, 6.72, 0, 1.02, stone, { finish: SURF.LIMESTONE }); }
  bar(k, [mid, ridge, z1 - .1], [mid, ridge + 1.9, z1 - .1], .14, stone, { finish: SURF.LIMESTONE }); bar(k, [mid - .6, ridge + 1.25, z1 - .1], [mid + .6, ridge + 1.25, z1 - .1], .14, stone, { finish: SURF.LIMESTONE });
  for (const g of edges(T)) { belt(k, g, 7, .22, .12, stone, { finish: SURF.LIMESTONE }); belt(k, g, 14.4, .22, .12, stone, { finish: SURF.LIMESTONE }); belt(k, g, high - .2, .3, .24, stone, { finish: SURF.LIMESTONE }); for (let i = 0; i < 4; i++) slab(k, g, g.L * i / 4 + .2, g.L * i / 4 + g.L / 4 - .35, high, high + 1, -.4, .1, wall, { finish: R, rear: true }); for (const t of [.35, g.L - .35]) slab(k, g, t - .35, t + .35, 0, 15.5, 0, .5, wall, { finish: R }); }
  const q = frame([-1044.5, 86.6], [-1010, 84.3]); slab(k, q, 0, q.L, 0, .32, -.14, .14, '#b9b4a8', { finish: SURF.GRANITE, rear: true }); rail(k, q, 0, 14.6, 0, .95, { y: .32 }); rail(k, q, 18.6, q.L, 0, .95, { y: .32 }); for (const t of [14.4, 18.8]) { const p = q.p(t); k.box(p[0], p[1], .5, .5, 0, 1.6, stone, { finish: SURF.LIMESTONE }); }
  if (!k.lod) for (let i = 0; i < 22; i++) { const t = 1 + i * 1.5; if (t > 13 && t < 20) continue; const p = q.p(t, -1 - (i % 3) * .4); shrub(k, p[0], p[1], .55, .75, ['#4f6f3c', '#5f7d45', '#47653a'][i % 3], { seed: i, leaves: 11, bloom: i % 4 ? null : '#e6dfe6' }); } s.on(q, 'parish', 21.4, .16, .95, 1.5);
}
export function infill(F) {
  const { k, s } = F; if (k.lod > 1) return; const f = frame(INFILL[0], INFILL[1]), o = .34, top = 13.6, wall = '#9a5644', stone = '#d8cebb', third = f.L / 3, mid = [1.5, 4.5, 7.5, 10.5, 13.5].map(t => t * f.L / 15);
  openings(k, f, { y0: 4.2, y1: top, cols: mid.map(t => [t - .75, t + .75]), rows: storeys(4.2, 4.1, 2, .95, .95), wall, out: o, set: .26, trim: '#2c3336', sill: stone, head: stone, bay: .8, tall: 1.1 });
  openings(k, f, { y0: 0, y1: 4.2, cols: [0, 1, 2].map(i => [third * i + .45, third * (i + 1) - .45]), rows: [[.55, 3.4]], wall: '#3b4145', finish: SURF.PAINT, out: o, set: .3, glass: '#4a5f68', refl: .5, trim: '#22282a', bay: 1.5, tall: 2.1 });
  for (const [t, d] of [[0, -1], [f.L, 1]]) quad(k, [f.at(t, 0, 0), f.at(t, o, 0), f.at(t, o, top), f.at(t, 0, top)], [tone(k, wall, .8)], [f.u[0] * d, 0, f.u[1] * d], SURF.BRICK);
  belt(k, f, 3.5, .62, o + .1, '#2a3a4c', { finish: SURF.PAINT }); belt(k, f, 4.12, .26, o + .3, stone, { finish: SURF.LIMESTONE }); belt(k, f, top - .7, .26, o + .22, stone, { finish: SURF.LIMESTONE }); slab(k, f, -.1, f.L + .1, top - .1, top + .3, -.4, o + .5, stone, { finish: SURF.LIMESTONE, rear: true });
  for (let i = 0; i <= 3; i++) pier(k, f, Math.min(f.L - .28, Math.max(.28, third * i)), .5, top - .7, wall, { out: o + .12, finish: SURF.BRICK, deep: 0 });
  s.on(f, 'books', third * .5, o + .12, 3.82, 3.6); s.on(f, 'florist', third * 1.5, o + .12, 3.82, 3.6); s.on(f, 'tailor', third * 2.5, o + .12, 3.82, 3.6); if (!k.lod) for (const t of [third * .8, third * 1.8, third * 2.8]) doors(k, f, t, 1, 1, 2.5, o - .24, { y: .05 });
}
const INFILL = [[-1058.6, 82.9], [-1043.6, 81.8]];
