import { SURF, circle } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { shrub } from './park-parts.js';
import { north, south, spaced, storeys, openings, rail, steps, roofing, storefront, pier, belt, blind, doors, bar as beam } from './west-parts.js';

const LIME = '#d6cebd', IRON = '#1f2224', stone = { finish: SURF.LIMESTONE };
const rows = (y0, high, n, low, top) => storeys(y0, high, n, low, top);
const edges = ring => ring.map((p, i) => frame(p, ring[(i + 1) % ring.length]));
const turned = ring => { let a = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; a += p[0] * q[1] - q[0] * p[1]; } return a > 0 ? ring.slice().reverse() : ring; };

export const RINGS = {
  apartments525: [[12, -55.8], [-2.2, -45.3], [-.9, -43.4], [-18.1, -33.2], [-38.9, -18.4], [-38.9, -16.4], [-33.3, -16.4], [-12.2, -16.9], [6.1, -27.2], [12.1, -16.7], [30, -16.3], [34.7, -18.4], [30.7, -25.8], [29.8, -25.3]],
  apartments491: [[57.6, -17.6], [48.4, -32.8], [64.4, -42], [78.4, -46.7], [86, -33.7], [99.5, -28.6], [110.2, -38.9], [123, -17.6]],
  rubenstein: [[287.3, 28.4], [287.2, 34.7], [293.6, 34.9], [293.2, 39], [274, 53.4], [230.5, 34.9], [234.1, 26.2], [234.3, 17.1], [270.7, 17.3], [270.4, 30.3], [280.3, 30.5], [280.6, 17.3], [295.3, 17.3], [294.6, 28.5]],
  burstein: [[295.9, 17.6], [319.3, 18.4], [319.2, 21], [293.9, 38.7]],
  slabH: [[376, 23.2], [343.6, 23.1], [343.7, 27.8], [376, 28]], bodyH: [[346, 27.9], [346.4, 48], [372.2, 48.2], [372.2, 28]],
  wingH: [[346.2, 30.4], [336.3, 30.4], [335.9, 30.1], [303.3, 62.6], [314.4, 73.9], [317.3, 71], [320.5, 74.5], [341.9, 53], [368.2, 53.1], [368.3, 48.2], [346.4, 48]],
  cargill: [[421.9, 24.9], [403.4, 24.9], [399, 28.2], [399.1, 35.2], [403.7, 39.8], [403.5, 41.2], [407, 45.3], [412.3, 45.4], [412.3, 51.3], [422.8, 51.3], [423.1, 27.2]],
  stearns: [[425.1, 24.3], [442.9, 24], [443.1, 51.3], [425.2, 51.3]], knowles: [[459.9, 51.6], [460.6, 23.5], [499.4, 23.5], [498.9, 51.8]],
  dorm: [[427, -15.7], [415.8, -31], [446.3, -52.2], [455.1, -40.7], [437, -28.7], [433.9, -33.6], [428.8, -30.3], [435.2, -20.7], [458.7, -36.1], [472.1, -15.5]],
};
for (const k in RINGS) RINGS[k] = turned(RINGS[k]);

function escape(k, f, t, y0, high, n) {
  if (k.lod > 1) return; const w = 2.3;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * high; slab(k, f, t - w, t + w, y - .07, y, .02, 1.05, IRON, { finish: SURF.IRON }); beam(k, f.at(t - w, 1.03, y + .95), f.at(t + w, 1.03, y + .95), .045, IRON); for (const e of [-w, w]) beam(k, f.at(t + e, .02, y + .95), f.at(t + e, 1.03, y + .95), .045, IRON);
    if (!k.lod) for (let j = 0; j <= 9; j++) { const q = t - w + 2 * w * j / 9; beam(k, f.at(q, 1.03, y), f.at(q, 1.03, y + .95), .022, IRON); }
    if (i < n - 1) { const s = i % 2 ? 1 : -1; for (const o of [.35, .8]) beam(k, f.at(t - s * 1.5, o, y), f.at(t + s * 1.5, o, y + high), .055, IRON); if (!k.lod) for (let j = 1; j < 9; j++) { const u = j / 9; beam(k, f.at(t + s * (3 * u - 1.5), .35, y + high * u), f.at(t + s * (3 * u - 1.5), .8, y + high * u), .04, IRON); } }
  }
}
function bay(k, f, t, w, out, y0, y1, wall, glass, high, finish) {
  const P = [[t - w / 2, 0], [t - w / 2 + .75, out], [t + w / 2 - .75, out], [t + w / 2, 0]].map(([a, o]) => f.p(a, o)), spec = { wall, finish, glass, refl: .42, floor: high, win: [.62, .6], recess: .12, bars: [0, 1] };
  for (let i = 0; i < 3; i++) k.wall(P[i], P[i + 1], y0, y1, { ...spec, bay: i === 1 ? w - 1.5 : 1.2, win: i === 1 ? [.74, .6] : [.62, .6] }, 0, 4 + i);
  const C = P.map(p => [p[0], p[1]]); for (const [y, n] of [[y0, [0, -1, 0]], [y1, [0, 1, 0]]]) k.poly(C.map(p => [p[0], y, p[1]]), wall, 0, n); if (k.lod > 1) return;
  for (let y = y0; y < y1 + .01; y += high) for (let i = 0; i < 3; i++) { const e = frame(P[i], P[i + 1]); slab(k, e, -.04, e.L + .04, y - .14, y + .08, -.02, .07, LIME, stone); }
}
function arch(k, f, t, w, h, colour) {
  slab(k, f, t - w / 2 - .7, t - w / 2, 0, h, -.05, .42, colour, stone); slab(k, f, t + w / 2, t + w / 2 + .7, 0, h, -.05, .42, colour, stone); const R = w / 2, n = k.lod ? 6 : 12, C = tone(k, colour), D = tone(k, colour, .55);
  for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, p = (r, q, o) => f.at(t - Math.cos(q) * r, o, h + Math.sin(q) * r); quad(k, [p(R, a, .42), p(R, b, .42), p(R + .7, b, .42), p(R + .7, a, .42)], [C], [f.n[0], 0, f.n[1]], SURF.LIMESTONE); quad(k, [p(R + .7, a, 0), p(R + .7, b, 0), p(R + .7, b, .42), p(R + .7, a, .42)], [C], [0, 1, 0]); quad(k, [p(R, a, -.3), p(R, b, -.3), p(R, b, .42), p(R, a, .42)], [D], [0, -1, 0]); }
  const fan = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * i / n; return f.at(t - Math.cos(a) * R, .03, h + Math.sin(a) * R); }); k.poly(fan, '#34424a', 0, [f.n[0], 0, f.n[1]]);
  quad(k, [f.at(t - R, .03, .3), f.at(t + R, .03, .3), f.at(t + R, .03, h), f.at(t - R, .03, h)], [tone(k, '#5a3a24')], [f.n[0], 0, f.n[1]], SURF.PAINT); if (k.lod) return;
  slab(k, f, t - R, t + R, h - .1, h + .1, .02, .12, '#3a281b', { finish: SURF.PAINT }); for (const q of [-1, 1]) for (const [a, b, c, d] of [[.12, .88, 1.5, h - .35]]) { slab(k, f, t + q * R * .5 - R * .36, t + q * R * .5 + R * .36, c, d, .03, .07, '#3b4a52', { finish: SURF.PAINT }); slab(k, f, t + q * .1 - .03, t + q * .1 + .03, 1.1, 1.5, .05, .14, '#c5a45a', { finish: SURF.BRASS }); } slab(k, f, t - .025, t + .025, .3, h, .03, .07, '#2c1e14', { finish: SURF.PAINT });
  steps(k, f, t - R - .5, t + R + .5, 2, .3, .38); k.box(...f.p(t, .5), .5, .6, h + R + .2, h + R + .95, colour, { rot: f.rot, finish: SURF.LIMESTONE });
}
const cornice = (k, f, y, colour, out = .55, h = .8) => { slab(k, f, -.1, f.L + .1, y, y + h * .4, -.3, out * .45, colour, stone); slab(k, f, -.1, f.L + .1, y + h * .4, y + h, -.3, out, colour, { ...stone, rear: true }); if (!k.lod) for (let t = .5; t < f.L; t += .95) slab(k, f, t - .14, t + .14, y + h * .08, y + h * .4, 0, out * .9, colour, { finish: SURF.LIMESTONE }); };

const plant = (k, y, list) => { if (k.lod > 1) return; for (const [x, z, w, d, h, c = '#9aa0a0', rot = 0] of list) { k.box(x, z, w, d, y, y + h, c, { rot, finish: SURF.IRON }); if (!k.lod) k.box(x, z, w * .7, d * .7, y + h, y + h + .18, '#6f7574', { rot, finish: SURF.IRON }); } };

function brick(F, ring, { top, high, base, wall, trim, street, glass = '#3f4c52', cap = 1, floor = '#8a8780' }) {
  const { k } = F, es = edges(ring), n = Math.round((top - base) / high);
  es.forEach((f, i) => {
    if (street.includes(i) && !k.lod && f.L > 3) {
      const cols = spaced(.5, f.L - .5, Math.max(1, Math.round(f.L / 2.9)), 1.55), low = spaced(.5, f.L - .5, Math.max(1, Math.round(f.L / 2.9)), 1.3);
      openings(k, f, { y0: 0, y1: base, cols: low, rows: [[1.1, base - .75]], wall: trim, finish: SURF.LIMESTONE, glass, trim: '#e4e0d4', bay: 1.6, tall: 1.5, set: .3 });
      openings(k, f, { y0: base, y1: top, cols, rows: rows(base, high, n, .95, .65), wall, glass, trim: '#e4e0d4', bay: 1.7, tall: 1.1, sill: trim, head: trim, set: .22 });
    } else { k.wall(f.a, f.b, 0, base, { wall: trim, finish: SURF.LIMESTONE, glass, bay: 2.9, floor: base, win: [.5, .5], recess: .16, bars: [0, 1] }, 0, i); k.wall(f.a, f.b, base, top, { wall, finish: SURF.BRICK, glass, bay: 2.9, floor: high, win: [.46, .54], recess: .16, bars: [0, 1] }, 0, i + 3); }
    if (k.lod < 2) { belt(k, f, base - .18, .34, .14, trim, stone); belt(k, f, top - high - .1, .26, .1, trim, stone); cornice(k, f, top, trim); }
  });
  roofing(k, ring, top, wall, { finish: SURF.BRICK, height: cap, floor }); return es;
}
const long = (es, sign) => es.map((f, i) => [i, f]).filter(([, f]) => f.n[1] * sign > .35).map(([i]) => i);

export function apartments525(F) {
  const ring = RINGS.apartments525, es = edges(ring), street = long(es, 1); brick(F, ring, { top: 16.8, high: 3.25, base: 3.8, wall: '#8d4a3a', trim: '#cfc3ab', street });
  const a = es.find(f => f.n[1] > .9 && Math.min(f.a[0], f.b[0]) < -30 && f.L > 15), b = es.find(f => f.n[1] > .9 && Math.max(f.a[0], f.b[0]) > 28 && f.L > 12); plant(F.k, 16.8, [[2, -32, 4.5, 3.4, 2.6, '#8d4a3a', .6], [-14, -25, 2.2, 1.6, 1.3], [20, -30, 2.4, 1.8, 1.3, '#a9adab', .5], [9, -44, 1.8, 1.8, 1.2]]); if (F.far) return;
  arch(F.k, a, a.L * .5, 2.6, 2.7, '#d9cfb9'); arch(F.k, b, b.L * .5, 2.2, 2.6, '#d9cfb9'); escape(F.k, a, a.L * .2, 7.1, 3.25, 3); escape(F.k, b, b.L * .8, 7.1, 3.25, 3); F.s?.on(a, 'n525', a.L * .5, .47, 4.9, 2.6);
}
export function apartments491(F) {
  const { k } = F, ring = RINGS.apartments491, es = edges(ring), street = long(es, 1); brick(F, ring, { top: 20.2, high: 3.2, base: 4.2, wall: '#96503d', trim: '#dccfb6', street, cap: 1.2, floor: '#77746d' }); plant(k, 20.2, [[72, -29, 5, 3.6, 2.8, '#96503d'], [90, -23, 2.4, 1.8, 1.3], [104, -25, 2.6, 2, 1.4, '#a9adab'], [62, -25, 2, 2, 1.2], [78, -39, 2.2, 1.6, 1.2, '#a9adab', .5]]); const f = es.find(e => e.n[1] > .95 && e.L > 50);
  for (const t of [10, 23.5, 42, 55.5]) bay(k, f, t, 4.6, .95, 4.2, 20.1, '#96503d', '#3f4c52', 3.18, SURF.BRICK);
  for (const [x, z] of [[f.p(1.6)[0], f.p(0, -1.6)[1]], [f.p(f.L - 1.6)[0], f.p(0, -1.6)[1]]]) { const r = circle(x, z, 2.5, k.lod ? 8 : 14); k.prism(r, 0, 4.2, { wall: '#dccfb6', finish: SURF.LIMESTONE, glass: '#3f4c52', bay: 1.3, floor: 4.2, win: [.5, .5], recess: .1, bars: [0, 1] }, false); k.prism(r, 4.2, 20.4, { wall: '#96503d', finish: SURF.BRICK, glass: '#3f4c52', bay: 1.3, floor: 3.2, win: [.5, .56], recess: .1, bars: [0, 1] }, false); k.cyl(x, z, 2.62, 2.95, 20.3, 21.1, '#dccfb6', { seg: 18, finish: SURF.LIMESTONE }); k.cyl(x, z, 2.85, .1, 21.1, 22.9, '#5d4a42', { seg: 18, finish: SURF.SLATE, cap: false }); k.cyl(x, z, .05, .02, 22.8, 23.9, IRON, { seg: 5, finish: SURF.IRON }); if (k.lod < 2) k.cyl(x, z, 2.62, 2.62, 4, 4.4, '#dccfb6', { seg: 18, cap: false, finish: SURF.LIMESTONE }); }
  if (F.far) return; arch(k, f, f.L / 2, 2.8, 2.8, '#e2d7c0'); escape(k, f, f.L * .5, 7.6, 3.2, 4); F.s?.on(f, 'n491', f.L / 2, .47, 5.2, 2.6);
  if (!k.lod) for (let t = 5; t < f.L - 4; t += 3.1) if (Math.abs(t - f.L / 2) > 4) { const p = f.p(t, .75); shrub(k, p[0], p[1], .5, .75, t % 2 > 1 ? '#4d6b3b' : '#5a7540', { seed: t, leaves: 12 }); }
}
export function rubenstein(F) {
  const { k } = F, ring = RINGS.rubenstein, es = edges(ring), W = '#d8d2c4', G = '#47555c', top = 18.6; roofing(k, ring, top, W, { finish: SURF.LIMESTONE, height: 1.3, floor: '#8f8c84' }); plant(k, top, [[256, 30, 9, 5, 2.8, '#c4beb0'], [244, 24, 2.6, 2, 1.4], [265, 42, 3, 2.2, 1.5, '#a9adab', .6], [284, 40, 2.4, 2, 1.3]]);
  es.forEach((f, i) => {
    const front = f.n[1] < -.9 && f.L > 8 && Math.abs(f.a[1] - 17.2) < 1.2; if (!front || k.lod) { k.wall(f.a, f.b, 0, 3.9, { wall: '#c9c2b3', finish: SURF.RUSTIC, glass: G, bay: 3, floor: 3.9, win: [.5, .55], recess: .16, bars: [0, 1] }, 0, i); k.wall(f.a, f.b, 3.9, top, { wall: W, finish: SURF.LIMESTONE, glass: G, bay: 3, floor: 3.68, win: [.46, .58], recess: .16, bars: [0, 1] }, 0, i + 2); }
    else {
      const n = Math.round(f.L / 2.9), cols = spaced(.6, f.L - .6, n, 1.45); openings(k, f, { y0: 0, y1: 3.9, cols, rows: [[1.1, 3.1]], wall: '#c9c2b3', finish: SURF.RUSTIC, glass: G, trim: '#3d4648', bay: 1.6, tall: 1, set: .3 });
      openings(k, f, { y0: 3.9, y1: top, cols, rows: rows(3.9, 3.68, 4, .95, .62), wall: W, finish: SURF.LIMESTONE, glass: G, trim: '#3d4648', bay: 1.6, tall: 1.05, sill: '#e4dfd2', set: .26 });
      for (const [a, b] of cols) { const R = (b - a) / 2, c = (a + b) / 2, y = 3.9 + 3.68 * 3 - .62; for (let j = 0; j < 8; j++) { const p = Math.PI * j / 8, q = Math.PI * (j + 1) / 8, P = (r, v, o) => f.at(c - Math.cos(v) * r, o, y + Math.sin(v) * r * .62); quad(k, [P(R * .86, p, .07), P(R * .86, q, .07), P(R * 1.24, q, .07), P(R * 1.24, p, .07)], [tone(k, '#e6e1d5')], [f.n[0], 0, f.n[1]], SURF.LIMESTONE); } k.poly(Array.from({ length: 9 }, (_, j) => f.at(c - Math.cos(Math.PI * j / 8) * R * .86, .03, y + Math.sin(Math.PI * j / 8) * R * .53)), G, 0, [f.n[0], 0, f.n[1]]); }
      for (let j = 0; j <= n; j += 3) pier(k, f, Math.min(f.L - .4, Math.max(.4, .6 + (f.L - 1.2) * j / n)), .7, top, W, { out: .18, y0: 3.9, finish: SURF.LIMESTONE });
    }
    if (k.lod < 2) { belt(k, f, 3.8, .4, .2, '#e4dfd2', stone); belt(k, f, 11.1, .26, .12, '#e4dfd2', stone); cornice(k, f, top, '#e0dacc', .7, 1); }
  });
  if (F.far) return; const f = es.find(e => e.n[1] < -.9 && e.L > 30); arch(k, f, f.L * .3, 2.6, 2.7, '#e6e1d5'); F.s?.on(f, 'rubenstein', f.L * .3, .47, 5.1, 3.6);
}
export function burstein(F) {
  const { k } = F, ring = RINGS.burstein, W = '#cfc9bb', T = '#4a3b30', top = 4.3, es = edges(ring); roofing(k, ring, top, W, { height: .5, finish: SURF.CONCRETE, floor: '#8b8982' }); plant(k, top, [[303, 23, 2.2, 1.7, 1.2], [310, 21.4, 1.4, 1.4, .9, '#a9adab']]);
  es.forEach((f, i) => { const front = f.n[1] < -.9; if (!front || k.lod) k.wall(f.a, f.b, 0, top, { wall: front ? T : '#b9b2a3', finish: front ? SURF.CLAPBOARD : SURF.CONCRETE, blank: !front, glass: '#32404a', bay: 4, floor: 4.3, win: [.3, .34], recess: .14 }, 0, i); else front && facade(f); if (k.lod < 2) belt(k, f, top - .1, .62, .22, W, { finish: SURF.CONCRETE }); });
  function facade(f) {
    openings(k, f, { y0: 0, y1: top, cols: [[3, 4.4], [9.6, 10.7], [15.8, 17.2]], rows: [[1.25, 2.7]], wall: T, finish: 0, glass: '#35444d', trim: '#ded9cc', bay: .7, tall: .8, set: .14 }); for (let t = .3; t < f.L; t += .24) if (![[3, 4.4], [9.6, 10.7], [15.8, 17.2]].some(([a, b]) => t > a - .05 && t < b + .05) && (t < 18.3 || t > 22.4)) slab(k, f, t - .022, t + .022, .25, 3.75, 0, .035, '#3a2d24', { top: false, bottom: false, finish: SURF.PAINT });
    for (const t of [.35, 6.9, 13.4, 18.1, f.L - .35]) pier(k, f, t, .62, top, W, { out: .2, finish: SURF.CONCRETE }); slab(k, f, 18.45, 22.9, .3, 3.9, 0, .05, '#ece8dc', { finish: SURF.PAINT }); for (const t of [18.5, 19.95, 21.4, 22.85]) slab(k, f, t - .07, t + .07, .3, 3.9, .04, .1, T, { finish: SURF.PAINT }); for (const y of [.35, 2, 3.8]) slab(k, f, 18.45, 22.9, y - .07, y + .07, .04, .1, T, { finish: SURF.PAINT }); beam(k, f.at(18.5, .07, .4), f.at(19.95, .07, 2), .1, T, { finish: SURF.PAINT }); beam(k, f.at(22.85, .07, .4), f.at(21.4, .07, 2), .1, T, { finish: SURF.PAINT });
    slab(k, f, 12, 13, 0, 2.25, .02, .07, '#7a3b2c', { finish: SURF.PAINT }); steps(k, f, 11.7, 13.3, 1, .15, .45); slab(k, f, 11.7, 13.3, 2.45, 2.55, 0, .8, '#3a2d24', { finish: SURF.PAINT }); F.s?.on(f, 'n450', 12.5, .06, 2.95, 1);
  }
}
export function westVillage(F) {
  const { k } = F, G = { wall: '#b9cfdc', finish: SURF.IRON, glass: '#3f78a6', refl: .62, bay: 1.55, floor: 3.42, win: [.95, .87], recess: .05, bars: [0, 0] }, P = { wall: '#dfe1de', finish: SURF.CONCRETE, glass: '#3a4b57', refl: .45, bay: 2.9, floor: 3.42, win: [.5, .5], recess: .16, bars: [0, 0] }, { slabH, bodyH, wingH } = RINGS;
  edges(slabH).forEach((f, i) => { k.wall(f.a, f.b, 0, 7.4, { wall: '#9fa8ab', finish: SURF.IRON, glass: '#35505f', refl: .5, bay: 2.1, floor: 3.7, win: [.93, .9], recess: .08, bars: [0, 0] }, 0, i); k.wall(f.a, f.b, 7.4, 61.5, G, 0, i); if (k.lod > 1) return; for (const y of [7.3, 34.6, 61.2]) belt(k, f, y, .4, .1, '#dfe6e8', { finish: SURF.IRON }); for (const t of [.12, f.L - .12]) pier(k, f, t, .24, 61.5, '#dfe6e8', { out: .1, finish: SURF.IRON }); if (k.lod) return; const n = Math.round(f.L / 1.55); for (let j = 1; j < n; j++) slab(k, f, f.L * j / n - .035, f.L * j / n + .035, 7.7, 61.2, 0, .16, '#c3d2da', { top: false, bottom: false, finish: SURF.IRON }); if (f.n[1] < -.9) for (let j = 1; j < 16; j++) slab(k, f, .1, f.L - .1, 7.4 + 3.381 * j - .05, 7.4 + 3.381 * j + .05, 0, .07, '#c3d2da', { left: false, right: false, finish: SURF.IRON }); }); roofing(k, slabH, 61.5, '#dfe6e8', { height: 1, floor: '#9b9e9c' });
  edges(bodyH).forEach((f, i) => { k.wall(f.a, f.b, 0, 11.2, { ...P, wall: '#c8cbc8', floor: 3.73, win: [.7, .7] }, 0, i); k.wall(f.a, f.b, 11.2, 54.8, P, 0, i); if (!k.lod && f.L > 15) for (let y = 11.2; y < 54; y += 3.42) belt(k, f, y - .04, .09, .03, '#b9bdbb', { finish: SURF.LIMESTONE }); }); roofing(k, bodyH, 54.8, '#dfe1de', { height: 1.2, floor: '#9b9e9c' }); k.box(360, 39, 12, 9, 54.8, 58.4, '#c2c6c4', { finish: SURF.IRON }); k.box(353, 33, 3, 3, 54.8, 57, '#a8acab', { finish: SURF.IRON });
  edges(wingH).forEach((f, i) => { k.wall(f.a, f.b, 0, 11.2, { ...P, wall: '#c8cbc8', bay: 2.6, floor: 3.73, win: [.66, .62] }, 0, i); if (k.lod < 2) { belt(k, f, 3.6, .18, .05, '#e6e8e5', { finish: SURF.LIMESTONE }); belt(k, f, 10.9, .5, .1, '#e6e8e5', { finish: SURF.LIMESTONE }); } }); roofing(k, wingH, 11.2, '#d3d6d3', { height: .8, floor: '#93968f' }); plant(k, 11.2, [[325, 52, 4, 2.6, 1.6, '#a9adab', .8], [333, 44, 2.4, 2, 1.3, '#9aa0a0', .8]]);
  if (F.far) return; const f = south(343.6, 376, 23.15); slab(k, f, 8, 25, 4.35, 4.75, 0, 3.1, '#e5e8e6', { rear: true, finish: SURF.IRON }); slab(k, f, 8.3, 24.7, 4.3, 4.35, .1, 2.9, '#8b6a47', { finish: SURF.PAINT }); for (const t of [9, 16.5, 24]) { const p = f.p(t, 2.7); k.cyl(p[0], p[1], .14, .14, 0, 4.35, '#b7bcbd', { seg: 10, finish: SURF.IRON }); }
  doors(k, f, 16.5, 6, .95, 2.7, .05); F.s?.on(f, 'westvillage', 16.5, 3.13, 4.55, 4.2);
}
export function cargill(F) {
  const { k } = F, ring = RINGS.cargill, W = '#a8a39b', S = '#8a8190', top = 7.4; k.prism(ring, 0, top, { wall: W, finish: SURF.CONCRETE, glass: '#33424a', bay: 4.2, floor: 7.4, win: [.34, .6], recess: .2, bars: [0, 2] }, false); roofing(k, ring, top, W, { height: .6, finish: SURF.CONCRETE, floor: '#8b8982' }); plant(k, top, [[413, 34, 4, 3, 1.5, '#a9adab'], [408, 41, 1.8, 1.8, 1.1]]);
  const f = south(403.4, 417.5, 24.9), back = o => o; const n = 6, m = 5; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = f.L * i / n + .025, b = f.L * (i + 1) / n - .025, c = 8.6 * j / m + .025, d = 8.6 * (j + 1) / m - .025, o = y => 2.5 - y * .27; if (k.lod > 1 && (i || j)) continue; const A = k.lod > 1 ? [0, f.L, 0, 8.6] : [a, b, c, d], q = tone(k, S, .84 + ((i * 7 + j * 5) % 6) * .055); quad(k, [f.at(A[0], o(A[2]), A[2]), f.at(A[1], o(A[2]), A[2]), f.at(A[1], o(A[3]), A[3]), f.at(A[0], o(A[3]), A[3])], [q], [f.n[0], .27, f.n[1]], SURF.LIMESTONE); }
  const E = tone(k, S, .6); for (const [t, s] of [[0, -1], [f.L, 1]]) k.poly([f.at(t, 0, 0), f.at(t, 2.48, 0), f.at(t, .16, 8.6), f.at(t, 0, 8.6)], '#5e5764', SURF.LIMESTONE, [f.u[0] * s, 0, f.u[1] * s]); quad(k, [f.at(0, 2.47, 0), f.at(f.L, 2.47, 0), f.at(f.L, .17, 8.58), f.at(0, .17, 8.58)], [E], [f.n[0], .27, f.n[1]]); slab(k, f, 0, f.L, 8.5, 8.66, -.3, .24, '#6d6573', { rear: true, finish: SURF.LIMESTONE });
  if (F.far) return; if (F.s) F.s.lean(f, 'carving', f.L * .6, 1.1, 7.4, y => 2.54 - y * .27);
  storefront(k, south(417.6, 421.8, 25), 0, 4.2, 4.2); slab(k, south(417.6, 421.8, 25), -.2, 4.3, 4.2, 4.78, -.1, 1.5, '#ccc8be', { rear: true, finish: SURF.CONCRETE }); F.s?.on(south(417.6, 421.8, 25), 'cargill', 2.05, 1.53, 4.49, 3.9);
  const g = south(403, 417, 21.2); slab(k, g, 0, g.L, 0, 1.25, -.2, .1, '#c9c3b5', { rear: true, finish: SURF.CONCRETE }); F.s?.on(g, 'mural', g.L / 2, .115, .64, g.L - .3); if (!k.lod) rail(k, g, 0, g.L, -1.5, .95, { bars: 0 });
}
export function stearns(F) {
  const { k } = F, W = '#c9c7bf', D = '#4a372c', G = '#26333b', top = 14.8, f = south(425.1, 442.9, 24.15), es = edges(RINGS.stearns), strips = spaced(1, f.L - 1, 7, 1.3); roofing(k, RINGS.stearns, top, W, { height: .9, finish: SURF.BRICK, floor: '#827f78' }); plant(k, top, [[434, 38, 8, 5, 2.6, '#aeb1ae'], [430, 30, 2.2, 1.8, 1.3], [438, 46, 2.4, 2, 1.3, '#9aa0a0']]);
  es.forEach((e, i) => { if (e.n[1] < -.9 && !k.lod) return; k.wall(e.a, e.b, 3.5, top, { wall: W, finish: SURF.BRICK, glass: G, bay: 2.5, floor: 11.3, win: [.42, .88], recess: .2, bars: [0, 2] }, 0, i); if (e.n[1] > -.9) k.wall(e.a, e.b, 0, 3.5, { wall: D, blank: true, finish: SURF.BRICK }, 0, i); });
  const o = -1.3; k.wall(f.p(0, o), f.p(f.L, o), 0, 3.5, { wall: D, finish: SURF.BRICK, glass: '#35454e', bay: 3, floor: 3.5, win: [.55, .62], recess: .1, bars: [0, 0] }, 0, 3); k.poly([f.at(0, o, 3.5), f.at(f.L, o, 3.5), f.at(f.L, 0, 3.5), f.at(0, 0, 3.5)], '#8d8a83', 0, [0, -1, 0]); for (const [t, s] of [[0, 1], [f.L, -1]]) k.poly([f.at(t, o, 0), f.at(t, 0, 0), f.at(t, 0, 3.5), f.at(t, o, 3.5)], D, SURF.BRICK, [f.u[0] * s, 0, f.u[1] * s]); if (F.far) return;
  if (!k.lod) openings(k, f, { y0: 3.5, y1: top, cols: strips, rows: [[4.3, 14.1]], wall: W, glass: G, trim: '#3b4246', bay: 1.2, tall: 1.65, set: .34 });
  belt(k, f, 3.42, .5, .06, '#c2c0b8', { finish: SURF.LIMESTONE }); belt(k, f, top + .8, .14, .1, '#c2c0b8', { deep: .4, finish: SURF.LIMESTONE }); for (const t of [3, 8.9, 14.8]) { const p = f.p(t, -.3); k.box(p[0], p[1], .4, .4, 0, 3.5, '#cfcdc6', { finish: SURF.CONCRETE }); } doors(k, f, f.L / 2, 4, .95, 2.45, -1.26); F.s?.on(f, 'stearns', f.L / 2, -1.26 + .03, 3.08, 6.6);
  if (k.lod) return; const g = south(425.6, 436, 21.4); rail(k, g, 0, g.L, 0, .95, { every: 2.1 }); for (let t = .8, i = 0; t < g.L; t += 1.15, i++) { const p = g.p(t, -1.1 - (i % 2) * .5); shrub(k, p[0], p[1], .62, .85, '#55733d', { seed: i, bloom: i % 2 ? '#c9d4ea' : '#e9ded8', leaves: 14 }); }
}
export function knowles(F) {
  const { k } = F, W = '#a9a7a2', G = '#25323a', top = 16.4, ring = RINGS.knowles, es = edges(ring), f = south(460.6, 499.4, 23.5), door = [12.6, 19]; roofing(k, ring, top, W, { height: .6, finish: SURF.BRICK, floor: '#7d7b75' }); plant(k, top, [[480, 39, 13, 7, 2.9, '#a5a8a6'], [467, 30, 3, 2.2, 1.4], [492, 32, 2.6, 2, 1.3, '#a9adab'], [470, 46, 2.2, 2.2, 1.2]]);
  es.forEach((e, i) => { if (e.n[1] < -.9 && !k.lod) return; k.wall(e.a, e.b, 0, 13.9, { wall: W, finish: SURF.BRICK, glass: G, bay: 1.42, floor: 13.9, win: [.52, .9], recess: .24, bars: [0, 3] }, 0, i); k.wall(e.a, e.b, 13.9, top, { wall: W, blank: true, finish: SURF.BRICK }, 0, i); }); if (F.far) return;
  if (!k.lod) {
    const glass = { wall: '#39444a', finish: SURF.IRON, glass: G, refl: .48, bay: 1.42, floor: 3.35, win: [.96, .8], recess: .04, bars: [0, 0] }; for (const [a, b] of [[0, door[0]], [door[1], f.L]]) { k.wall(f.p(a, -.42), f.p(b, -.42), .7, 13.9, glass, 0, 5); slab(k, f, a, b, 0, .7, -.5, .06, '#8f8d88', { finish: SURF.CONCRETE }); const n = Math.round((b - a) / 1.42); for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; slab(k, f, Math.max(a, t - .33), Math.min(b, t + .33), .7, 13.9, -.42, .04, W, { finish: SURF.BRICK, top: false, bottom: false }); } }
    slab(k, f, 0, f.L, 13.9, top, -.5, .04, W, { finish: SURF.BRICK, top: false }); k.wall(f.p(door[0], -.9), f.p(door[1], -.9), 0, 13.9, { wall: '#39444a', finish: SURF.IRON, glass: '#3c5462', refl: .55, bay: 1.6, floor: 2.78, win: [.94, .94], recess: .04, bars: [0, 0] }, 0, 8); for (const [t, s] of [[door[0], 1], [door[1], -1]]) k.poly([f.at(t, -.9, 0), f.at(t, .04, 0), f.at(t, .04, 13.9), f.at(t, -.9, 13.9)], '#8d8b86', SURF.BRICK, [f.u[0] * s, 0, f.u[1] * s]);
  }
  belt(k, f, top + .5, .16, .1, '#c9c7c1', { deep: .4, finish: SURF.LIMESTONE }); slab(k, f, door[0] - .3, door[1] + .3, 3.7, 4.15, -.9, 1.7, '#3b4246', { rear: true, finish: SURF.IRON }); doors(k, f, (door[0] + door[1]) / 2, 4, 1.05, 2.5, -.86, { y: .3 }); F.s?.on(f, 'knowles', (door[0] + door[1]) / 2, 1.73, 3.925, 6); F.s?.on(f, 'law', 29, .06, 15.1, 9.5); steps(k, f, door[0], door[1], 2, .3, 1); const g = south(482, 498.6, 20.9); slab(k, g, 0, g.L, 0, .5, -.15, .15, '#b4b1a9', { finish: SURF.CONCRETE, rear: true }); rail(k, g, 0, g.L, 0, .95, { y: .5, bars: 0 });
}
export function dorm(F) {
  const { k } = F, ring = RINGS.dorm, es = edges(ring), W = '#cdb88f', T = '#ddd5c2', f = es.find(e => e.n[1] > .95 && e.L > 30); brick(F, ring, { top: 17.4, high: 3.4, base: 3.8, wall: W, trim: T, street: [es.indexOf(f)], cap: 1.1, floor: '#86837b' }); plant(k, 17.4, [[442, -21, 4.4, 3.2, 2.6, '#cdb88f'], [456, -24, 2.2, 1.8, 1.3], [424, -33, 2.4, 1.8, 1.3, '#a9adab', .6], [441, -44, 2.2, 1.8, 1.2, '#9aa0a0', .6]]);
  for (const t of [6.2, 15, 30, 37.6]) bay(k, f, t, 4, .7, 3.9, 17.3, W, '#414c50', 3.38, SURF.BRICK); const c = [469.9, -17.9], r = circle(...c, 2.75, k.lod ? 8 : 14); k.prism(r, 0, 3.8, { wall: T, finish: SURF.LIMESTONE, glass: '#414c50', bay: 1.3, floor: 3.8, win: [.5, .5], recess: .1, bars: [0, 1] }, false); k.prism(r, 3.8, 17.6, { wall: W, finish: SURF.BRICK, glass: '#414c50', bay: 1.3, floor: 3.4, win: [.52, .58], recess: .1, bars: [0, 1] }, false); k.cyl(...c, 2.85, 3.25, 17.5, 18.4, T, { seg: 18, finish: SURF.LIMESTONE }); k.cyl(...c, 3.05, .1, 18.4, 19.9, '#59625d', { seg: 18, finish: SURF.SLATE, cap: false });
  if (F.far) return; k.cyl(...c, 2.87, 2.87, 3.65, 4, T, { seg: 18, cap: false, finish: SURF.LIMESTONE }); arch(k, f, 22.5, 2.3, 2.6, '#e5ddcb'); slab(k, f, 20.2, 24.8, 4.55, 4.85, 0, .8, '#e5ddcb', { ...stone, rear: true }); k.poly([f.at(20.2, .6, 4.85), f.at(24.8, .6, 4.85), f.at(22.5, .6, 5.95)], '#e5ddcb', SURF.LIMESTONE, [f.n[0], 0, f.n[1]]); for (const s of [0, 1]) quad(k, [f.at(s ? 24.8 : 20.2, 0, 4.85), f.at(s ? 24.8 : 20.2, .6, 4.85), f.at(22.5, .6, 5.95), f.at(22.5, 0, 5.95)], [tone(k, '#e5ddcb')], [f.u[0] * (s ? 1 : -1), 1.5, f.u[1] * (s ? 1 : -1)]); escape(k, f, 10.6, 7.25, 3.4, 4); escape(k, f, 33.8, 7.25, 3.4, 4); F.s?.on(f, 'n407', 22.5, .83, 4.7, .9);
}
