import { SURF, beam } from './kit.js';
import { units, plant } from './westend-parts.js';
import { slab, quad, tone, frame, awning } from './cambridge-parts.js';
import { sides, bays, windows as flat, band as strap, cornice as crown, piers, ground, rail, column } from './stuart-masonry.js';
import { axis, place } from './main-kendall-plan.js';

const known = new Map();
export const faces = ring => { if (!known.has(ring)) known.set(ring, sides(ring, place)); return known.get(ring); };
export const face = (ring, dir) => faces(ring).filter(f => f.dir === dir).sort((a, b) => b.L - a.L)[0];
export const looksSouth = (x0, x1, z) => frame(place([x0, z]), place([x1, z]));
export const looksNorth = (x0, x1, z) => frame(place([x1, z]), place([x0, z]));
export const lid = (k, ring, y, wall, { height = .6, floor = '#8d8b86', finish = 0 } = {}) => k.roof(ring.map(place), y, { wall, floor, height, thick: .35, finish });
export const box = (k, x, z, w, d, y0, y1, c, o = {}) => { const p = place([x, z]); k.box(p[0], p[1], w, d, y0, y1, c, { rot: axis.turn, ...o }); };
export const clutter = (k, ring, y, n) => units(k, ring.map(place), y, n, axis.turn);
export const engine = (k, x, z, w, d, y, h, o) => { const p = place([x, z]); plant(k, p[0], p[1], w, d, y, y + h, axis.turn, o); };
export const steel = build => (k, ...rest) => {
  const { metal, body } = k.batches;
  k.batches.metal = { v: (p, n, u, v, c, s, f) => body.v(p, n, u, v, c, s || SURF.IRON, f), tri: (...t) => body.tri(...t) };
  build(k, ...rest); k.batches.metal = metal;
};
export const band = (k, f, y0, y1, out, c, o = {}) => strap(k, f, y0, y1, out, c, { finish: SURF.LIMESTONE, ...o });
export const cornice = (k, f, y, h, out, c, o = {}) => crown(k, f, y, h, out, c, { finish: SURF.LIMESTONE, ...o });
export function windows(k, f, o) {
  if (k.lod > 1) return flat(k, f, o);
  const { t0 = 0, t1 = f.L, y0, y1, cols, rows, wall, finish = 0, glass = '#36454f', refl = .35, win, recess = .26, bars = [1, 1], back = 0, sill = [.09, .06], lintel = null, trim = wall, seed = 3, sash = '#2f3538' } = o;
  const B = (t1 - t0) / cols, H = (y1 - y0) / rows, w = B * win[0], h = H * win[1], d = back + Math.max(.26, recess), low = j => y0 + H * (j + .5) - h / 2, m = { finish, lo: 1, hi: 1 }, near = k.lod ? 0 : 1;
  k.wall(f.p(t0, -d), f.p(t1, -d), y0, y1, { wall: sash, glass, refl, bay: B, floor: H, win: [Math.min(.985, win[0] + .03), Math.min(.985, win[1] + .03)], recess: .03, bars: near ? [0, 0] : bars, metal: .3 }, 0, seed);
  for (let j = 0; j <= rows; j++) { const a = j ? low(j - 1) + h : y0, b = j < rows ? low(j) : y1; if (b - a > .02) slab(k, f, t0, t1, a, b, -d, -back, wall, { ...m, left: false, right: false, top: j < rows, bottom: j > 0 }); }
  for (let j = 0; j < rows; j++) for (let i = 0; i <= cols; i++) {
    const a = i ? t0 + B * (i - .5) + w / 2 : t0, b = i < cols ? t0 + B * (i + .5) - w / 2 : t1, y = low(j);
    if (b - a > .02) slab(k, f, a, b, y, y + h, -d, -back, wall, { ...m, left: i > 0, right: i < cols, top: false, bottom: false });
    if (!near || i === cols) continue;
    const e = b + w, q = { finish: SURF.IRON, top: false, bottom: false };
    if (sill) slab(k, f, b - .07, e + .07, y - sill[0], y, -back - .02, sill[1] - back, trim, { finish: SURF.LIMESTONE, left: false, right: false });
    if (lintel) slab(k, f, b - .1, e + .1, y + h, y + h + lintel[0], -back - .02, lintel[1] - back, trim, { finish: SURF.LIMESTONE, left: false, right: false });
    for (let g = 1; g <= bars[0]; g++) { const t = b + w * g / (bars[0] + 1); slab(k, f, t - .03, t + .03, y, y + h, -d, -d + .09, sash, q); }
    for (let g = 1; g <= bars[1]; g++) { const u = y + h * g / (bars[1] + 1); slab(k, f, b, e, u - .025, u + .025, -d, -d + .07, sash, { finish: SURF.IRON, left: false, right: false }); }
  }
}
export const landmark = (name, rings, height, build, more = {}) => ({ name, home: 'kendall', wide: true, ghost: true, error: [.2, 1, 3], outline: rings.map(r => r.map(place)), height, build: steel(build), ...more });
export const fan = (k, f, list, y0, y1, out, w, c, o = {}) => { for (const t of list) slab(k, f, t - w / 2, t + w / 2, y0, y1, -.05, out, c, { top: false, bottom: false, finish: SURF.IRON, ...o }); };
export const steps = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

const WHITEHEAD = [[147.1, -37.5], [183.6, -37.5], [183.5, -133.7], [155.8, -135.2]];
export const whiteheadFront = face(WHITEHEAD, 's');
function whitehead(k) {
  const c = '#86614f', H = 24.6, T = H / 6;
  for (const f of faces(WHITEHEAD)) {
    if (f !== whiteheadFront || k.lod > 1) { k.wall(f.a, f.b, 0, H, { wall: c, finish: SURF.CONCRETE, glass: '#33424c', bay: 4.2, floor: T, win: [.72, .42], recess: .35, bars: [2, 0] }, 0, f.i); continue; }
    const p0 = 7.4, p1 = 16.4;
    windows(k, f, { t0: 0, t1: p0, y0: 0, y1: H - .8, cols: 2, rows: 6, wall: c, finish: SURF.CONCRETE, glass: '#3b4e5b', win: [.5, .44], recess: .4, bars: [1, 0], back: .01 });
    windows(k, f, { t0: p1, t1: f.L, y0: 0, y1: H - .8, cols: 3, rows: 6, wall: c, finish: SURF.CONCRETE, glass: '#3b4e5b', win: [.86, .42], recess: .5, bars: [3, 0], back: .01 });
    slab(k, f, 0, f.L, H - .8, H + .6, -.5, .02, c, { finish: SURF.CONCRETE });
    for (const t of [p0, p1]) slab(k, f, t - .05, t + .05, 0, H - .8, -4.6, .02, c, { finish: SURF.CONCRETE, top: false, bottom: false });
    k.wall(f.p(p0, -4.5), f.p(p1, -4.5), 0, H - .8, { wall: '#4a3a33', glass: '#4a6a7c', refl: .5, bay: 2.25, floor: T, win: [.9, .78], recess: .08, bars: [1, 1] });
    const m = place([147.1 + (p0 + p1) / 2, -41.9]); for (let j = 1; j < 6; j++) { k.cyl(m[0], m[1], 3.1, 3.1, j * T + .1, j * T + 1.1, c, { seg: 26 }); k.cyl(m[0], m[1], 2.95, 2.95, j * T + 1.1, (j + 1) * T + .1, '#3f5f70', { seg: 26, cap: false }); }
    for (const t of [p0 + .8, p0 + 3.3, p1 - 3.3, p1 - .8]) { const q = f.p(t, -.7); k.cyl(q[0], q[1], .34, .34, 0, H - .8, '#ddd6c8', { seg: 14, cap: false }); }
    if (!k.lod) for (let j = 1; j < 6; j++) slab(k, f, 0, f.L, j * T - .06, j * T + .06, .02, .05, '#6f4e3f', { left: false, right: false });
  }
  lid(k, WHITEHEAD, H + .6, c, { height: .4 }); clutter(k, WHITEHEAD, H + .6, 9); engine(k, 168, -62, 15, 10, H + .6, 3.6, { wall: '#7c5b4b', fans: 3 });
  const drum = place([159, -45]); k.cyl(drum[0], drum[1], 3.4, 3.4, H, H + 2.6, '#4f4742', { seg: 24 });
  if (k.lod > 1) return;
  const w = looksSouth(157, 182, -32.6); slab(k, w, 0, 25, 0, 1.25, -.7, 0, c, { finish: SURF.CONCRETE, rear: true }); slab(k, w, -.06, 25.06, 1.25, 1.36, -.76, .06, '#a08374', { rear: true });
  for (let i = 0; i < 4; i++) { const s = looksSouth(148, 156.4, -33.2 - i * .45); slab(k, s, 0, s.L, i * .16, (i + 1) * .16, -.45, 0, '#a89f92', { finish: SURF.GRANITE }); }
}

const BROAD = [[192.1, -13.9], [257.9, -14.9], [257.4, -53.5], [233.5, -53.2], [221, -53], [220.8, -65.7], [191.4, -65.2]];
const NOTCH = [[231.2, -53.4], [232.4, -53.4], [232.4, -55.2], [231.2, -55.2]];
export const broadFront = face(BROAD, 's'), broadWest = face(BROAD, 'w'), broadEast = face(BROAD, 'e'), broadOpen = bays(broadFront.L, 8, .9, 1.2);
function broad(k) {
  const pale = '#d6cfbd', H = 36.4, T = (H - 5.2) / 7;
  for (const f of faces(BROAD)) {
    const front = f === broadFront;
    if (k.lod > 1 || !(front || f === broadWest || f === broadEast)) { k.wall(f.a, f.b, 0, H, { wall: pale, glass: '#4d6c7c', refl: .45, bay: 3.3, floor: T, win: [.62, .56], recess: .25 }, 0, f.i); continue; }
    if (front) {
      const a = 9.2, b = f.L - 8.4; k.wall(f.p(a, -.02), f.p(b, -.02), 5.2, H, { wall: '#a9bcc2', glass: '#47718a', refl: .55, bay: 1.6, floor: T, win: [.95, .78], recess: .06, metal: .4 });
      for (const [p, q] of [[0, a], [b, f.L]]) windows(k, f, { t0: p, t1: q, y0: 5.2, y1: H, cols: 3, rows: 7, wall: pale, finish: SURF.LIMESTONE, glass: '#47697c', refl: .45, win: [.62, .58], recess: .3, bars: [1, 0] });
      for (let j = 1; j <= 7; j++) { const y = 5.2 + j * T; slab(k, f, a, b, y - .18, y - .08, 0, .75, '#cfd8d9', { left: false, right: false }); if (!k.lod) for (const e of [.5, .95, 1.4]) slab(k, f, a, b, y - .2 - e, y - .15 - e, .55, .68, '#dce3e3', { left: false, right: false }); }
      fan(k, f, steps(11, a, b), 5.2, H, .72, .12, '#dfe5e5');
    } else {
      windows(k, f, { y0: 5.2, y1: H, cols: Math.round(f.L / 3.2), rows: 7, wall: pale, finish: SURF.LIMESTONE, glass: '#47697c', refl: .45, win: [.6, .58], recess: .3, bars: [1, 0], seed: f.i });
      k.wall(f.a, f.b, 0, 5.2, { wall: pale, glass: '#3c5360', refl: .4, bay: 5.4, floor: 5.2, win: [.8, .74], recess: .4, bars: [2, 1] });
    }
    band(k, f, 5, 5.6, .18, pale); band(k, f, H, H + .7, .22, pale);
    if (front) { ground(k, f, broadOpen, { y1: 4.3, top: 5, colour: pale, finish: SURF.LIMESTONE, foot: .35, deep: 1.1 }); for (let i = 1; i < 8; i++) { const q = f.p(f.L * i / 8, .42); k.cyl(q[0], q[1], .36, .36, 0, 5, '#d9d2c2', { seg: 14, cap: false }); } slab(k, f, 0, f.L, 4.6, 5, 0, 1.15, '#c9c2b2'); }
  }
  lid(k, BROAD, H + .7, pale, { height: .5 }); const up = [[200, -22], [250, -22.6], [249.8, -48], [200.2, -58]]; k.prism(up.map(place), H + .7, H + 6.4, { wall: '#b9bdb8', finish: SURF.CONCRETE, blank: true }, '#9a9b96'); clutter(k, up, H + 6.4, 8);
  if (k.lod > 1) return;
  const f = broadFront; for (const i of [6, 7]) awning(k, f, broadOpen[i][0], broadOpen[i][1], 3.5, { out: 1.4, drop: .8, colour: '#2f62b5', base: .1 });
}

const FIVE = [[296.7, -14.3], [363.2, -13.7], [357, -45.3], [352.1, -47.2], [296.9, -46.6]];
const FIVE_UP = [[308.4, -14.2], [363.2, -13.7], [357, -45.3], [352.1, -47.2], [308.6, -46.8]], FIVE_LOW = [[296.7, -14.3], [308.4, -14.2], [308.6, -46.8], [296.9, -46.6]];
export const fiveFront = face(FIVE, 's'), fiveWest = face(FIVE, 'w'), fiveOpen = bays(fiveFront.L, 9, .8, 1).slice(2);
function five(k) {
  const red = '#7f4a3c', T = 3.73, strip = { wall: red, finish: SURF.BRICK, glass: '#52788c', refl: .5, bay: 1.5, floor: T, win: [.97, .5], recess: .16, bars: [0, 0] };
  const ribbon = (k, f, t0, t1, y0, y1, rows, back = 0) => windows(k, f, { t0, t1, y0, y1, cols: Math.max(1, Math.round((t1 - t0) / 1.5)), rows, wall: red, finish: SURF.BRICK, glass: strip.glass, refl: .5, win: [.965, .5], recess: .3, bars: [0, 0], back, trim: '#c8b9a6', sash: '#3a4246' });
  for (const f of faces(FIVE)) {
    const front = f === fiveFront;
    if (k.lod > 1) { k.wall(f.a, f.b, 0, 18.65, { ...strip, bay: 6 }, 0, f.i); continue; }
    if (!front && f !== fiveWest) { k.wall(f.a, f.b, 0, 18.65, strip, 0, f.i); continue; }
    const c0 = front ? 0 : f.L - 11, c1 = front ? 11.7 : f.L, r0 = front ? c1 : 0, r1 = front ? f.L : c0;
    ribbon(k, f, r0, r1, 7.46, 14.92, 2); ribbon(k, f, 0, f.L, 14.92, 18.65, 1);
    k.wall(f.p(c0, -5), f.p(c1, -5), 0, 14.92, { wall: '#5a3a31', glass: '#4f7688', refl: .5, bay: 2, floor: T, win: [.9, .7], recess: .08 });
    quad(k, [f.at(c0, -5, 14.92), f.at(c1, -5, 14.92), f.at(c1, 0, 14.92), f.at(c0, 0, 14.92)], [tone(k, '#9b8c80')], [0, -1, 0]);
    for (const t of front ? [.6, 6, 11.3] : [f.L - .6, f.L - 6]) { const q = f.p(t, -.5); k.cyl(q[0], q[1], .5, .5, 0, 14.92, '#cfc6b4', { seg: 16, cap: false }); }
    if (front) for (const m of [3.3, 8.6]) { const top = f.at(m, 1.6, 6.9), c = [[m - 2.5, -.4], [m + 2.5, -.4], [m + 2.5, 3.6], [m - 2.5, 3.6]].map(([t, o]) => f.at(t, o, 5.1)); for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], n = [(a[0] + b[0]) / 2 - top[0], 1.4, (a[2] + b[2]) / 2 - top[2]]; quad(k, [a, b, top], [tone(k, '#efeee6')], n, SURF.CANVAS); quad(k, [a, b, top].map(q => [q[0], q[1] - .04, q[2]]), [tone(k, '#b9b8b0')], n.map(v => -v), SURF.CANVAS); beam(k, a, b, .06, '#8c9294'); } for (const q of [c[2], c[3]]) beam(k, [q[0], 0, q[2]], q, .09, '#8c9294'); }
    if (front) { ground(k, f, fiveOpen, { y1: 3.5, top: 7.46, colour: red, finish: SURF.BRICK, t0: c1, foot: .3 }); ribbon(k, f, r0, r1, 3.72, 7.46, 1, -.01); } else k.wall(f.p(r0), f.p(r1), 0, 7.46, strip);
    if (!k.lod) for (const y of [7.46, 11.19, 14.92]) slab(k, f, y < 14 ? r0 : 0, y < 14 ? r1 : f.L, y - .14, y + .14, 0, .07, '#c8b9a6', { left: false, right: false });
  }
  lid(k, FIVE_LOW, 18.65, red, { height: .8, finish: SURF.BRICK }); for (const f of faces(FIVE_UP)) if (k.lod < 2 && f.dir === 's') ribbon(k, f, 0, f.L, 18.65, 44.8, 7); else k.wall(f.a, f.b, 18.65, 44.8, strip, 0, f.i); lid(k, FIVE_UP, 44.8, red, { height: 1, finish: SURF.BRICK });
  for (const f of faces(FIVE_UP)) if (k.lod < 2) for (let j = 6; j < 12; j += 1) slab(k, f, 0, f.L, j * T - .12, j * T + .12, 0, .06, '#c8b9a6', { left: false, right: false });
  clutter(k, FIVE_UP, 44.8, 7); engine(k, 336, -30, 24, 12, 44.8, 4.4, { wall: '#8b8d8c', fans: 4 });
}

const G = [[363.2, -13.7], [420.5, -13.7], [418.9, -22.6], [420.7, -30.6], [416.6, -53], [355.6, -52.7]];
export const googleFront = face(G, 's'), googleEast = faces(G).filter(f => f.dir === 'e'), googleOpen = bays(googleFront.L, 7, .7, .9);
function google(k) {
  const black = '#2b3134', skin = { wall: '#567279', glass: '#3c7785', refl: .6, bay: 1.55, floor: 4.15, win: [.94, .9], recess: .05, metal: .45, bars: [0, 0] }, far = k.lod > 1;
  for (const f of faces(G)) {
    if (far || !(f === googleFront || f.dir === 'e')) { k.wall(f.a, f.b, 0, 17, { wall: black, glass: '#44646f', refl: .45, bay: 4, floor: 4.25, win: [.9, .78], recess: .2, bars: [2, 0] }, 0, f.i); continue; }
    const front = f === googleFront, n = Math.max(1, Math.round(f.L / 8)), cut = front ? f.L - 14 : f.L;
    if (front) ground(k, f, googleOpen, { y1: 4.3, top: 5, colour: black, finish: SURF.PAINT, foot: .2, deep: .5 }); else k.wall(f.a, f.b, 0, 5, { wall: black, glass: '#4a6a76', refl: .45, bay: 2, floor: 5, win: [.92, .84], recess: .1 });
    k.wall(f.p(0, -.2), f.p(f.L, -.2), 5, 9, { wall: black, glass: '#527682', refl: .4, bay: 2.05, floor: 4, win: [.94, .86], recess: .06 });
    if (front) { k.wall(f.p(0, -.1), f.p(cut, -.1), 9.6, 17, { wall: '#3d5358', glass: '#3f6f7b', refl: .55, bay: 1.3, floor: 3.7, win: [.92, .9], recess: .05 }); } else if (Math.max(f.from[1], f.to[1]) < -20) k.wall(f.p(0, -.1), f.p(f.L, -.1), 9.6, 17, { wall: '#3d5358', glass: '#3f6f7b', refl: .55, bay: 1.3, floor: 3.7, win: [.92, .9], recess: .05 });
    for (const y of [5, 9, 16.6]) slab(k, f, 0, f.L, y, y + .6, -.3, .3, black, { finish: SURF.PAINT }); for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .2, Math.max(.2, f.L * i / n)); slab(k, f, t - .18, t + .18, 5.6, 16.6, -.2, .28, black, { finish: SURF.PAINT, top: false, bottom: false }); }
  }
  if (!far) {
    const a = place([406.5, -26]), b = place([419.6, -26]); k.wall(a, b, 9.6, 17, { wall: '#6b7f80', glass: '#55818c', refl: .4, bay: 1.9, floor: 3.7, win: [.92, .88], recess: .06 }); k.wall(place([406.5, -13.9]), place([406.5, -26]), 9.6, 17, { wall: '#6b7f80', glass: '#55818c', refl: .4, bay: 1.9, floor: 3.7, win: [.92, .88], recess: .06 });
    k.cap([[406.5, -13.9], [420.3, -13.9], [418.9, -22.6], [419.6, -26], [406.5, -26]].map(place), 9.55, '#8a7f70');
    for (const [p, q] of [[[408, -15], [417, -24]], [[418.5, -15], [409.5, -24]]]) { const A = place(p), B = place(q); beam(k, [A[0], 9.6, A[1]], [B[0], 16.7, B[1]], .42, '#3b4346'); }
    const rim = looksSouth(406.5, 420.4, -13.75); rail(k, rim, 0, rim.L, 0, 9.6, 1.1, { colour: '#6b7a7c' });
  }
  const A = [[364.2, -14.4], [412, -14.2], [419.4, -23], [415.6, -52.4], [356.4, -52.2]], B = [[363, -13.9], [420.4, -13.9], [420.4, -30.6], [416.4, -52.8], [355.8, -52.5]];
  k.cap(G.map(place), 17.2, '#6f7476');
  for (const [r, y0, y1] of [[A, 17.2, 33.8], [B, 33.8, 62.8], [A, 62.8, 81.7]]) { k.cap(r.map(place), y0, '#4c5557', 0, true); for (const f of faces(r)) k.wall(f.a, f.b, y0, y1, skin, 0, f.i + 2); lid(k, r, y1, '#567279', { height: y1 > 80 ? 1.2 : .1, floor: '#c9cbc8' }); }
  if (!far) for (const f of faces(B)) if (f.dir !== 'n') fan(k, f, steps(Math.max(1, Math.round(f.L / 9)), .1, f.L - .1), 33.8, 62.8, .22, .16, '#a9babd');
  clutter(k, A, 81.7, 6); engine(k, 384, -40, 22, 10, 81.7, 4, { wall: '#a6aaa8', fans: 4 });
}

const HEAD = [[426.4, -17.6], [441.6, -17.8], [441.4, -34.6], [426.2, -34.6]];
export const headFront = face(HEAD, 's'), headEast = face(HEAD, 'e');
function headhouse(k) {
  const stone = '#8d7c6a', f = headFront;
  for (const q of faces(HEAD)) if (q !== f) k.wall(q.a, q.b, 0, 3.7, { wall: stone, finish: SURF.GRANITE, glass: '#41565f', refl: .4, bay: 3.4, floor: 3.7, win: q.dir === 'e' ? [.84, .76] : [.3, .3], recess: .25, bars: [1, 0] }, 0, q.i);
  if (k.lod > 1) k.wall(f.a, f.b, 0, 3.7, { wall: stone, bay: 5, floor: 3.7, win: [.8, .8] });
  else { slab(k, f, 0, .8, 0, 3.7, -.6, .05, stone, { finish: SURF.GRANITE }); slab(k, f, f.L - .8, f.L, 0, 3.7, -.6, .05, stone, { finish: SURF.GRANITE }); slab(k, f, 6.6, 7.2, 0, 3.7, -.6, .05, stone, { finish: SURF.GRANITE }); }
  slab(k, f, -.9, f.L + .9, 3.7, 4.7, -17, 1.5, '#85725f', { finish: SURF.GRANITE, rear: true }); k.cap(HEAD.map(place), 4.72, '#77736b');
  if (k.lod > 1) return;
  rail(k, f, -.5, f.L + .5, 1, 4.7, 1); for (let i = 0; i < 8; i++) { const p = f.p(1 + i * 1.9, .25); k.dome(p[0], p[1], .8, 4.65, .75, i % 2 ? '#55723e' : '#698549', { seg: 8, rings: 3, finish: SURF.SHRUB }); }
  const s = looksSouth(421.4, 425.2, -18.2), n = 14; for (let i = 0; i < n; i++) slab(k, s, 0, s.L, i * .335, (i + 1) * .335, -(i + 1) * .42, -i * .42, '#a59a8c', { finish: SURF.GRANITE }); slab(k, s, 0, s.L, 4.4, 4.7, -16, -n * .42, '#85725f'); slab(k, s, -.3, 0, 0, 5.6, -6.2, .1, '#4b4f50'); slab(k, s, s.L, s.L + .25, 0, 5.6, -6.2, .1, '#8a8378');
  const t = f.p(3.4, 1.2); k.cyl(t[0], t[1], .07, .07, 4.7, 6.8, '#2a2e30', { seg: 8, cap: false });
}

const ONE = [[493.5, -14.7], [552.3, -15.3], [552.2, -20.5], [558.5, -20.6], [558.5, -32.9], [552.7, -32.9], [552.7, -39.7], [535.3, -39.5], [535.3, -43.1], [529.7, -43], [529.7, -46.2], [524.3, -46.1], [524.3, -49.3], [518.3, -49.1], [518.3, -52.3], [513, -52.2], [512.9, -56.1], [507.6, -56], [507.6, -58.9], [492.9, -58.6]];
const WING = [[478.3, -14.1], [493.5, -14.7], [492.9, -58.6], [482.2, -58], [482.6, -19.5], [478.2, -19.6]];
export const oneFront = face(ONE, 's'), wingFront = face(WING, 's'), wingWest = face(WING, 'w'), oneOpen = bays(oneFront.L, 9, 1.6, 2), wingOpen = [[1.2, 6.6], [8.2, 13.8]], cicFace = faces(ONE).find(f => f.dir === 'e' && f.L < 6), lobbyFaces = faces(ONE).slice(2, 4);
function one(k) {
  const red = '#87483a', H = 44.8, T = 3.45, pane = { wall: red, finish: SURF.BRICK, glass: '#4c6b7c', refl: .45 };
  faces(ONE).forEach(f => {
    const front = f === oneFront, glassy = f.to && f.from[0] > 552 && f.from[1] < -19 && f.to[0] > 552 && f.to[1] > -33.5;
    const lo = glassy ? 14 : front ? 5.4 : 0;
    if (k.lod > 1 || !front) k.wall(f.a, f.b, lo, H, { ...pane, bay: 3.3, floor: T, win: [.56, .5], recess: .25, bars: [1, 0] }, 0, f.i);
    else { windows(k, f, { ...pane, y0: 5.4, y1: 11.2, cols: 18, rows: 1, win: [.5, .5], recess: .7, bars: [0, 0], glass: '#2b3236' }); windows(k, f, { ...pane, y0: 11.2, y1: H - .8, cols: 18, rows: 10, win: [.56, .52], recess: .28, bars: [1, 0], sill: [.12, .06], trim: '#a06a58' }); slab(k, f, 0, f.L, H - .8, H, -.3, 0, red, { finish: SURF.BRICK }); ground(k, f, oneOpen, { y1: 4.3, top: 5.4, colour: red, finish: SURF.BRICK, foot: .4, deep: .9 }); }
    if (glassy) k.wall(f.a, f.b, 0, 14, { wall: '#3e474b', glass: '#5c8fa8', refl: .5, bay: 2.1, floor: 4.6, win: [.94, .92], recess: .06, metal: .5 });
  });
  if (k.lod < 2) { const e = faces(ONE).find(f => f.from[0] > 552 && f.to[0] > 558 && Math.abs(f.from[1] + 20.5) < .3) ?? cicFace; slab(k, e, -.1, e.L + .6, 13.4, 14, -4, 1, '#2f3538', { rear: true }); }
  lid(k, ONE, H, red, { height: 1, finish: SURF.BRICK }); clutter(k, ONE, H, 6); engine(k, 524, -28, 26, 11, H, 5, { wall: '#8a5546', fans: 4 });
  for (const f of faces(WING)) {
    const front = f === wingFront;
    if (k.lod > 1 || !front) { k.wall(f.a, f.b, 0, 11.2, { ...pane, bay: 4.6, floor: 5.4, win: [.56, .5], recess: .3, bars: [1, 0] }, 0, f.i); continue; }
    ground(k, f, wingOpen, { y1: 3.7, top: 5, colour: '#b5a48e', finish: SURF.LIMESTONE, foot: .2 });
    for (const [t0, t1] of [[0, f.L / 2], [f.L / 2, f.L]]) windows(k, f, { ...pane, t0, t1, y0: 5, y1: 11.2, cols: 1, rows: 1, win: [3.5 / (t1 - t0), .4], recess: .3, bars: [3, 1], seed: 4 });
  }
  lid(k, WING, 11.2, red, { height: .7, finish: SURF.BRICK });
}
const STAIR = [541, 552, -13.4, -10.4];
function outbound(k, x0, x1, z0, z1, flip) {
  if (k.lod > 1) return;
  const g = '#a58d79', o = { finish: SURF.GRANITE, rear: true }, s = looksSouth(x0, x1, z1), n = looksSouth(x0, x1, z0 + .35), L = x1 - x0;
  slab(k, s, 0, L, 0, 1.15, -.35, 0, g, o); slab(k, n, 0, L, 0, 1.15, -.35, 0, g, o); const e = flip ? 0 : L - .35; slab(k, s, e, e + .35, 0, 1.15, -(z1 - z0), 0, g, o);
  k.cap([[x0 + .1, z0 + .35], [x1 - .1, z0 + .35], [x1 - .1, z1 - .35], [x0 + .1, z1 - .35]].map(place), .02, '#211e1c');
  const w = z1 - z0 - .7, run = L - 1; for (let i = 0; i < 9; i++) { const a = flip ? L - i * .42 : i * .42; slab(k, s, Math.min(a, a + (flip ? -.42 : .42)), Math.max(a, a + (flip ? -.42 : .42)), .03, .05 + .001 * i, -.35 - w, -.35, i % 2 ? '#8f8a82' : '#a29c93', { left: false, right: false }); }
  const gate = flip ? L - .3 : .3; for (const d of [-.17, -(z1 - z0) + .17]) { const p = s.p(gate, d); k.cyl(p[0], p[1], .07, .07, 0, 3.5, '#b9bdbc', { seg: 8 }); }
  return frame(s.p(gate, flip ? .1 : -(z1 - z0) - .1), s.p(gate, flip ? -(z1 - z0) - .1 : .1));
}
export const outGate = { at: STAIR, draw: outbound };

const HOTEL = [[427.2, -56.6], [482.3, -54.4], [482, -67.3], [477.3, -67.3], [477.2, -72.3], [473.3, -72.2], [473.2, -74.5], [469.5, -74.4], [469.4, -76.2], [465.5, -76.1], [465.5, -78.2], [461.6, -78.1], [461.6, -80], [457, -79.9], [457, -81.8], [448.5, -81.6], [448.4, -80.1], [443.8, -80], [443.8, -78.7], [440, -78.6], [440, -76.5], [435.9, -76.4], [436, -74.5], [432.1, -74.5], [432.2, -73.1], [426.1, -72.9], [424.5, -70]];
export const marriottFront = face(HOTEL, 's');
function marriott(k) {
  const H = 88.3, red = '#8d5140', f = marriottFront;
  for (const q of faces(HOTEL)) if (q === f && k.lod < 2) windows(k, f, { y0: 7.2, y1: H, cols: 18, rows: 25, wall: red, finish: SURF.BRICK, glass: '#56788b', refl: .45, win: [.46, .48], recess: .28, bars: [1, 0], sill: null }); else k.wall(q.a, q.b, 0, H, { wall: red, finish: SURF.BRICK, glass: '#56788b', refl: .45, bay: 3.05, floor: 3.25, win: [.46, .48], recess: .18, bars: [1, 0] }, 0, q.i);
  for (const t of [6, 20, 35, 49]) if (k.lod < 2) k.wall(f.p(t - 1.5, .7), f.p(t + 1.5, .7), 12, H - 3, { wall: '#4f5a60', glass: '#4f7f98', refl: .55, bay: 1.5, floor: 3.25, win: [.9, .82], recess: .05 }), slab(k, f, t - 1.5, t + 1.5, 12, H - 3, 0, .69, red, { finish: SURF.BRICK });
  lid(k, HOTEL, H, red, { height: 1.2, finish: SURF.BRICK }); clutter(k, HOTEL, H, 5); box(k, 454, -66, 20, 9, H, H + 5, '#7f4a3b', { finish: SURF.BRICK });
  if (k.lod > 1) return;
  slab(k, f, 0, f.L, 7.2, 8, 0, 5.4, '#dfe0da', { rear: true }); for (let i = 0; i <= 9; i++) slab(k, f, Math.min(f.L - .3, f.L * i / 9), Math.min(f.L, f.L * i / 9 + .3), 0, 7.2, 4.9, 5.2, '#dfe0da', { top: false, bottom: false, rear: true }); k.wall(f.p(0, .05), f.p(f.L, .05), 0, 7.2, { wall: '#4a4f50', glass: '#4f7180', refl: .4, bay: 3, floor: 3.6, win: [.9, .84], recess: .08 });
}

const BROADWAY = [[609.1, -43.9], [635.9, -32.4], [659.4, -86.4], [632.6, -97.9]], MARKET = [[635.9, -32.4], [640.1, -31.3], [641.2, -34.2], [658.1, -28.1], [664.8, -26.1], [672.6, -24.5], [686.2, -22.7], [693.1, -22.2], [697.8, -22.5], [696.9, -83], [659.4, -86.4]];
export const marketFaces = faces(MARKET).filter(f => f.dir === 's' && f.L > 5), broadwayFront = face(BROADWAY, 's');
function market(k) {
  const H = 14.6, silver = '#c3cbcd';
  for (const f of faces(BROADWAY)) {
    k.wall(f.p(0, -.35), f.p(f.L, -.35), 0, 88.3, { wall: '#8e928f', glass: '#35505f', refl: .5, bay: 1.5, floor: 3.8, win: [.92, .62], recess: .05 }, 0, f.i);
    if (k.lod < 2) { fan(k, f, steps(Math.round(f.L / (k.mobile ? 2.1 : 1.5)), .25, f.L - .25), 8, 87, .35, .5, '#e2e0d8', { finish: SURF.CONCRETE }); for (const [y0, y1] of [[7.4, 8.6], [86.6, 88.9]]) slab(k, f, -.3, f.L + .3, y0, y1, -.4, .45, '#e2e0d8', { finish: SURF.CONCRETE }); for (const t of steps(4, .6, f.L - .6)) slab(k, f, t - .55, t + .55, 0, 7.4, -.4, .4, '#e2e0d8', { finish: SURF.CONCRETE, top: false }); }
  }
  lid(k, BROADWAY, 88.3, '#d6d4cc', { height: .6 }); engine(k, 634, -65, 14, 22, 88.3, 5, { wall: '#9a9d9a', fans: 4 });
  for (const f of faces(MARKET)) {
    if (k.lod > 1 || !marketFaces.includes(f)) { k.wall(f.a, f.b, 0, H, { wall: silver, glass: '#4c7286', refl: .5, bay: 3, floor: 4.8, win: [.84, .7], recess: .15 }, 0, f.i); continue; }
    k.wall(f.p(0, -.1), f.p(f.L, -.1), 5, H - .6, { wall: '#8fa0a6', glass: '#4f8197', refl: .55, bay: 1.7, floor: 4.5, win: [.95, .84], recess: .05, metal: .5 }); ground(k, f, [[.25, f.L - .25]], { y1: 4.4, top: 5, colour: silver, foot: 0, deep: .5 });
    fan(k, f, steps(Math.max(2, Math.round(f.L / 1.7)), .1, f.L - .1), 5.2, H - .6, .55, .07, '#d9dfe0'); for (const y of [9.3, H - .6]) slab(k, f, -.1, f.L + .1, y, y + .3, -.2, y > 12 ? 1.7 : .6, silver, { rear: true, finish: SURF.IRON }); slab(k, f, 0, f.L, 4.5, 4.9, 0, 1.6, '#59646a');
  }
  lid(k, MARKET, H, silver, { height: .5, floor: '#a9aaa6' }); clutter(k, MARKET, H, 9); engine(k, 672, -50, 20, 12, H, 3.4, { wall: '#aeb2b1', fans: 3 });
}

const P65 = [[697.8, -22.5], [698.3, -13.8], [732.3, -14], [732.7, -86.1], [699.5, -93.2]], T65 = [[706.4, -19.5], [731.6, -19.6], [731.9, -84], [706.8, -88.6]];
export const front65 = face(P65, 's');
function residence(k) {
  const cream = '#cfc2ab', grid = { wall: '#e6e5df', glass: '#4b7c95', refl: .55, bay: 3.2, floor: 3.15, win: [.82, .76], recess: .22, bars: [1, 0] };
  for (const f of faces(P65)) {
    const front = f === front65;
    k.wall(f.p(0, front ? -2.4 : 0), f.p(f.L, front ? -2.4 : 0), 0, 6, { wall: '#4b4641', glass: '#56798a', refl: .4, bay: 2.1, floor: 6, win: [.94, .9], recess: .06 }, 0, f.i);
    if (k.lod > 1 || f.dir === 'n') k.wall(f.a, f.b, 6, 22, { wall: cream, finish: SURF.BRICK, glass: '#44606e', bay: 3.4, floor: 3.2, win: [.6, .66], recess: .3 }, 0, f.i);
    else windows(k, f, { y0: 6.4, y1: 21.6, cols: Math.round(f.L / 3.4), rows: 5, wall: cream, finish: SURF.BRICK, glass: '#44606e', refl: .45, win: [.64, .7], recess: .34, bars: [1, 0], sill: [.1, .1], trim: '#b8a98f' });
    if (k.lod < 2) { slab(k, f, 0, f.L, 6, 6.4, -.4, .02, '#b5683a', { metal: true }); slab(k, f, 0, f.L, 21.6, 22.2, -.3, .1, cream); }
    if (front && k.lod < 2) { quad(k, [f.at(0, -2.4, 6), f.at(f.L, -2.4, 6), f.at(f.L, 0, 6), f.at(0, 0, 6)], [tone(k, '#c26a35')], [0, -1, 0]); for (const t of [.5, 8.6, 17, 25.4, 33.5]) slab(k, f, t - .32, t + .32, 0, 6, -.7, -.06, cream, { finish: SURF.BRICK, top: false, rear: true }); }
  }
  lid(k, P65, 22, cream, { height: .9, floor: '#8a6f55' }); k.prism(T65.map(place), 22, 81.6, () => grid, false); lid(k, T65, 81.6, '#e6e5df', { height: 1.1 });
  for (const f of faces(T65)) if (k.lod < 2 && f.L > 20) for (const t of [f.L * .3, f.L * .72]) k.wall(f.p(t - 1.6, .25), f.p(t + 1.6, .25), 22, 84, { wall: '#9fb0b6', glass: '#47819f', refl: .6, bay: 1.6, floor: 3.15, win: [.95, .9], recess: .04 }), fan(k, f, [t - 1.6, t + 1.6], 22, 84, .3, .12, '#f0efe9');
  engine(k, 719, -52, 14, 34, 81.6, 4.6, { wall: '#c9c9c3', fans: 5 }); if (k.lod < 2) for (let i = 0; i < 5; i++) box(k, 702.2, -28 - i * 11, 4, 2.2, 22, 22.9, '#5e7a46', { finish: SURF.SHRUB });
}

const MILL = [[740.6, -9.4], [769, -9.5], [768.8, -40.9], [740.5, -40.7]];
export const millFront = face(MILL, 's'), millOpen = bays(millFront.L, 7, 1, 1.3).slice(0, 6);
function mill(k) {
  const red = '#8c4b3a', stone = '#c9bfa9', H = 17.9;
  for (const f of faces(MILL)) {
    const n = f.dir === 's' || f.dir === 'n' ? 7 : 8, lit = f.dir === 's';
    if (k.lod > 1 || f.dir === 'n') { k.wall(f.a, f.b, 0, H, { wall: red, finish: SURF.BRICK, bay: 4, floor: 4.4, win: [.5, .6], recess: .25, bars: [1, 2] }, 0, f.i); continue; }
    windows(k, f, { y0: 5, y1: 16.7, cols: n, rows: 3, wall: red, finish: SURF.BRICK, glass: '#3f5866', win: [.58, .64], recess: .32, bars: [1, 2], sill: [.18, .14], lintel: [.34, .1], trim: stone, seed: f.i });
    if (lit) ground(k, f, millOpen, { y1: 3.9, top: 4.7, colour: stone, finish: SURF.RUSTIC, foot: .4 }); else windows(k, f, { y0: 0, y1: 4.7, cols: n, rows: 1, wall: stone, finish: SURF.RUSTIC, win: [.56, .62], recess: .35, bars: [1, 1] });
    band(k, f, 4.7, 5.05, .16, stone); cornice(k, f, H, 1.1, .6, '#a08a6e'); piers(k, f, n, .5, .1, 5.05, 16.7, red, { finish: SURF.BRICK });
  }
  lid(k, MILL, H, red, { height: .5 }); clutter(k, MILL, H, 4); box(k, 754, -26, 12, 9, H, H + 3.4, '#6b6f70', { finish: SURF.CONCRETE });
}
export const vassar = [[WHITEHEAD, BROAD, NOTCH], k => { whitehead(k); broad(k); }];
export const kendallNorth = [
  landmark('Main Street in Kendall, Ames Street to the station', [FIVE, G, HEAD], 88, k => { five(k); google(k); headhouse(k); }),
  landmark('Main Street in Kendall, station to Broadway', [ONE, WING, HOTEL], 95, k => { one(k); marriott(k); }),
  landmark('Main Street in Kendall, Third Street to the canal', [BROADWAY, MARKET, P65, MILL], 95, k => { market(k); residence(k); mill(k); }),
];
