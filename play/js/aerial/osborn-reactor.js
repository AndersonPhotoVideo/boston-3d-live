import { SURF, circle, rng, centre } from './kit.js';
import { frame, quad, slab, tone } from './cambridge-parts.js';
import { windows } from './main-kendall-north.js';
import { rail } from './west-parts.js';
import { units, plant } from './westend-parts.js';
import { around, mix, landmark, lathe, weathered, block, fence, ground, stripe, arched } from './osborn-parts.js';

const DRUM = [-618.8, 222.15], R = 10.75, STACK = [-623.8, 238.2];
const TAN = [[-625.1, 245.3], [-649.2, 203.8], [-665.2, 213], [-639.8, 255.1]], RED = [[-681.1, 222.4], [-660.5, 256.6], [-644.7, 247.1], [-665.2, 213]];
const SIDE = [[-684.1, 224.1], [-681.1, 222.4], [-667.6, 244.7], [-660.5, 256.6], [-666.3, 250.1], [-667.6, 250.9]], REAR = [[-639.8, 255.1], [-657, 266.5], [-666.3, 250.1], [-660.5, 256.6], [-644.7, 247.1]];
const LINK = [[-641.6, 216.8], [-638.7, 215.4], [-630.7, 212.4], [-626.2, 214.2], [-625.3, 230.7], [-631.3, 234.7]], ANNEX = [[-615, 212], [-612, 213.6], [-605.9, 209], [-609.9, 205.8]];
const LOW = [[-601.1, 215.3], [-595.6, 224.4], [-599, 226.4], [-604.5, 217.3]], TALL = [[-599.8, 216], [-594.9, 224.6], [-586.9, 220], [-591.8, 211.5]], FANS = [[-621.2, 235.8], [-619.5, 239.2], [-615, 236.9], [-616.8, 233.5]];
const ALL = [[-657, 266.5], [-666.3, 250.1], [-667.6, 250.9], [-684.1, 224.1], [-649.2, 203.8], [-641.6, 216.8], [-638.7, 215.4], [-637.6, 215.6], [-630.7, 212.4], [-626.2, 214.2], [-623.3, 212.3], [-621.2, 211.6], [-617.8, 211.4], [-615, 212], [-609.9, 205.8], [-605.9, 209], [-610.9, 214.8], [-609.2, 217.1], [-608, 220.9], [-608.3, 224.8], [-609.1, 226.9], [-610.3, 228.8], [-611.5, 230.1], [-613.8, 231.7], [-615.9, 232.5], [-618.1, 232.9], [-620.4, 232.8], [-622, 232.4], [-623.6, 231.8], [-625.3, 230.7], [-631.3, 234.7], [-625.1, 245.3]];
const YARD = [[-613.6, 184.8], [-646, 203.6], [-641.6, 216.8], [-630.7, 212.4], [-618.8, 211.6], [-609.9, 205.8], [-604.5, 217.3], [-599.8, 216], [-592.6, 211.9], [-604.4, 193]];
const GATE = [-613.6, 184.8], FENCE = [[-646, 203.6], [-622.4, 189.9]], SLIDE = [[-622.4, 189.9], [-615.2, 185.7]];

const SEAMS = [3.15, 6.3, 9.45, 12.55], CROWN = 15.6, BALL = 23.4;
const cap = r => CROWN - (BALL - Math.sqrt(BALL * BALL - r * r));
function drum(k) {
  const steel = tone(k, '#ccd6da'), grey = tone(k, '#8d9596'), rust = tone(k, '#a98c74'), Q = rng(41), runs = Array.from({ length: 48 }, () => [Q() ** 2, Q() ** 3]);
  const run = (t, i) => { const q = (t / (Math.PI * 2) * 48 + 48) % 48, a = Math.floor(q), b = (a + 1) % 48; return runs[a][i] + (runs[b][i] - runs[a][i]) * (q - a); };
  const paint = (t, y, r) => {
    const fall = y <= 12.6 ? Math.exp((y - 12.6) / 4.6) : .5 + .5 * (r / R) ** 6, c = mix(mix(steel, grey, .62 * run(t, 0) * fall + .07), rust, y < 12.6 ? .5 * run(t, 1) * (.35 + .65 * fall) : .12 * run(t, 1));
    return c;
  };
  const wall = k.lod > 1 ? [0, 6, 12.1] : k.lod ? [0, 5, 9.4, 11.5, 12.6] : [0, 3, 6.3, 9.4, 11, 12, 12.6];
  const turn = k.lod > 1 ? [[R - .4, 13]] : [[R - .06, 12.95], [R - .24, 13.22], [R - .54, 13.45]];
  const top = (k.lod > 1 ? [6, 0] : k.lod ? [9.2, 6.6, 3.4, 0] : [9.6, 8.2, 6.4, 4.4, 2.2, 0]).map(r => [r, cap(r)]);
  lathe(k, ...DRUM, [...wall.map(y => [R, y]), ...turn, ...top], k.lod > 1 ? 44 : 72, paint, { finish: SURF.PAINT });
  if (k.lod > 1) return;
  const plates = 12, dark = mix(steel, grey, k.lod ? .3 : .5), at = (t, r, y) => [DRUM[0] + Math.cos(t) * r, y, DRUM[1] + Math.sin(t) * r];
  for (const y of SEAMS) k.cyl(...DRUM, R + .025, R + .025, y - .03, y + .03, '#a9b3b6', { seg: 72, cap: false, finish: SURF.PAINT });
  [0, ...SEAMS].slice(0, 4).forEach((y, j) => { for (let i = 0; i < plates; i++) { const t = (i + (j % 2) / 2 + .2) / plates * Math.PI * 2, e = (k.lod ? .045 : .024) / R; quad(k, [at(t - e, R + .025, y), at(t + e, R + .025, y), at(t + e, R + .025, SEAMS[j]), at(t - e, R + .025, SEAMS[j])], [dark], [Math.cos(t), 0, Math.sin(t)], SURF.PAINT); } });
  if (!k.lod) for (let i = 0; i < 18; i++) { const t = i / 18 * Math.PI * 2, e = k.lod ? .05 : .028, s = [-Math.sin(t) * e, Math.cos(t) * e]; for (const [a, b] of [[9.9, 7.4], [7.4, 4.6], [4.6, 2.3]]) { const p = at(t, a, cap(a) + .035), q = at(t, b, cap(b) + .035); quad(k, [[p[0] - s[0], p[1], p[2] - s[1]], [p[0] + s[0], p[1], p[2] + s[1]], [q[0] + s[0], q[1], q[2] + s[1]], [q[0] - s[0], q[1], q[2] - s[1]]], [dark], [Math.cos(t) * .3, 1, Math.sin(t) * .3], SURF.PAINT); } }
  k.cyl(...DRUM, .55, .5, CROWN - .05, CROWN + .22, '#c4cccf', { seg: 14, finish: SURF.PAINT });
}

function stack(k) {
  const brick = tone(k, '#b65f3f'), soot = tone(k, '#5a3a30'), pale = tone(k, '#c9855f');
  const line = k.lod > 1 ? [[1.95, 0], [1.3, 13], [.66, 39.4], [.78, 41], [.1, 41]] : [[2.02, 0], [1.72, 4], [1.5, 8], [1.3, 13], [1.14, 18], [.98, 24], [.83, 30.5], [.7, 37], [.66, 39.2], [.74, 39.5], [.74, 40.1], [.82, 40.35], [.82, 41], [.5, 41], [.5, 40.2], [.02, 40.2]];
  lathe(k, ...STACK, line, 24, (t, y) => mix(mix(brick, pale, .18 + .18 * Math.sin(t * 3 + y * .31)), soot, Math.max(0, (y - 35.5) / 7.4)), { finish: SURF.BRICK });
  if (k.lod > 1) return;
  for (const [y, h, n] of [[37.3, .95, 8], [35.1, .28, 6]]) for (let i = 0; i < n; i++) { const t = (i + .3) / n * Math.PI * 2, f = frame([STACK[0] + Math.cos(t + .12) * .71, STACK[1] + Math.sin(t + .12) * .71], [STACK[0] + Math.cos(t - .12) * .71, STACK[1] + Math.sin(t - .12) * .71]); slab(k, f, .02, f.L - .02, y, y + h, -.1, .045, '#1b1412', { top: false, bottom: false }); }
  for (const y of [13, 22, 31]) { const r = y === 13 ? 1.34 : y === 22 ? 1.07 : .86; k.cyl(...STACK, r, r, y, y + .12, '#5d5149', { seg: 24, cap: false, finish: SURF.IRON }); }
}

function low(k) {
  const raw = '#a9a49a', stained = '#9a8d7d';
  block(k, TALL, 4.5, raw, { streak: .6, step: 1.6 }); block(k, LOW, 3, raw, { streak: .5 }); block(k, ANNEX, 3.5, stained, { streak: .7 }); block(k, LINK, 3, stained, { streak: .75, damp: .5 }); block(k, FANS, 3.4, '#b4b1a8');
  if (k.lod > 1) return;
  const t = around(TALL), front = t.reduce((a, b) => b.n[1] - b.n[0] * -.4 < a.n[1] - a.n[0] * -.4 ? b : a), w = around(LOW).reduce((a, b) => b.n[0] < a.n[0] ? b : a);
  for (const f of t) for (const q of [1.5, 3]) slab(k, f, 0, f.L, q - .02, q + .02, 0, .02, '#7f7a70', { left: false, right: false });
  slab(k, front, 1.2, 2.3, 0, 2.2, -.1, .05, '#4d5558', { finish: SURF.PAINT }); slab(k, front, 1.1, 2.4, 2.2, 2.34, 0, .5, '#7d7a72', { finish: SURF.CONCRETE });
  slab(k, front, 4.4, 7.4, 2.3, 3.7, -.1, .04, '#6e7476', { finish: SURF.SHUTTER }); slab(k, w, 3, 4.1, 0, 2.15, -.1, .05, '#5a6265', { finish: SURF.PAINT });
  const m = centre(TALL), v = centre(FANS), b = Math.atan2(8.6, 4.9);
  plant(k, m[0], m[1], 4.2, 2.6, 4.5, 6, b, { wall: '#aeb2b1', fans: 2 }); plant(k, v[0], v[1], 2.6, 2, 3.4, 4.6, b, { wall: '#9da2a1', fans: 1 });
  const l = centre(LOW); k.cyl(l[0], l[1], .55, .55, 3, 3.7, '#8d9394', { seg: 12 }); k.cyl(l[0] + 1.5, l[1] + 2.5, .4, .4, 3, 3.9, '#8d9394', { seg: 12 });
  for (const f of around(LOW)) if (f.L > 5) rail(k, f, .2, f.L - .2, -.3, 1, { y: 3, colour: '#3a3f41', bars: 0 });
  fence(k, [[-641.2, 217], [-638.7, 215.6], [-630.7, 212.7], [-626.4, 214.4]], 2.3, { y: 3.25, arms: 1, mesh: .3 }); fence(k, [[-614.6, 212], [-609.9, 206.2], [-606.3, 209]], 2.2, { y: 3.75, arms: 1, mesh: .3 });
}

function offices(k) {
  const tan = '#a88a66', red = '#7c4434';
  for (const f of around(TAN)) {
    const front = f.L < 20 && f.n[1] < 0, yard = f.L > 20 && f.n[0] > 0;
    if (k.lod > 1 || !front && !yard) { k.wall(f.a, f.b, 0, 6.5, { wall: tan, finish: SURF.BRICK, glass: '#39434a', refl: .25, bay: 4.4, floor: 6.5, win: [.42, .28], recess: .2, bars: [2, 1] }, 0, 4); slab(k, f, 0, f.L, 6.5, 6.9, -.3, 0, tan, { finish: SURF.BRICK }); continue; }
    if (front) {
      windows(k, f, { t0: 0, t1: 5.6, y0: 0, y1: 5.2, cols: 2, rows: 1, wall: tan, finish: SURF.BRICK, glass: '#22282b', refl: .2, win: [.58, .46], recess: .25, bars: [2, 3], trim: '#c9bda3', sash: '#22282b' });
      windows(k, f, { t0: 12.6, t1: f.L, y0: 0, y1: 5.2, cols: 2, rows: 1, wall: tan, finish: SURF.BRICK, glass: '#22282b', refl: .2, win: [.58, .46], recess: .25, bars: [2, 3], trim: '#c9bda3', sash: '#22282b' });
      for (const [a, b] of [[5.6, 6.9], [11.3, 12.6]]) slab(k, f, a, b, 0, 5.2, -.6, 0, tan, { finish: SURF.BRICK, lo: 1, top: false, bottom: false });
      slab(k, f, 6.9, 11.3, 0, 4.3, -.7, -.5, '#2b3033', { finish: SURF.SHUTTER }); slab(k, f, 6.9, 11.3, 4.3, 5.2, -.6, 0, tan, { finish: SURF.BRICK, lo: 1, left: false, right: false, top: false });
      for (const [a, b, y] of [[0, f.L, 6.3], [3.1, f.L - 3.1, 7.05], [6.2, f.L - 6.2, 7.8]]) { slab(k, f, a, b, y === 6.3 ? 5.2 : y - .75, y, -.35, 0, tan, { finish: SURF.BRICK, lo: 1, rear: true }); slab(k, f, a - .05, b + .05, y, y + .12, -.42, .07, '#3a3633', { finish: SURF.SLATE, rear: true }); }
      slab(k, f, 0, f.L, 5.1, 5.3, 0, .06, '#c9bda3', { finish: SURF.LIMESTONE });
      continue;
    }
    if (k.lod) k.wall(f.a, f.b, 0, 6.5, { wall: tan, finish: SURF.BRICK, glass: '#2c3438', refl: .22, bay: f.L / 9, floor: 6.5, win: [.34, .24], recess: .22, bars: [1, 1] }, 0, 3); else windows(k, f, { y0: 0, y1: 6.5, cols: 9, rows: 1, wall: tan, finish: SURF.BRICK, glass: '#2c3438', refl: .22, win: [.34, .24], recess: .22, bars: [1, 1], trim: '#c9bda3', sash: '#2b3134' });
    slab(k, f, 0, f.L, 6.5, 6.8, -.3, 0, tan, { finish: SURF.BRICK, lo: 1 }); slab(k, f, 0, f.L, 6.8, 6.92, -.36, .06, '#3a3633', { finish: SURF.SLATE });
    slab(k, f, 31, 32.3, 0, 2.3, -.1, .05, '#59625f', { finish: SURF.PAINT }); slab(k, f, 21.4, 23.6, 1, 2.6, -.05, .06, '#7b8183', { finish: SURF.SHUTTER });
    for (const y of [5, 5.35]) slab(k, f, 12, 40, y, y + .09, 0, .12, '#8d9496', { finish: SURF.IRON }); for (const s of [18.2, 29.6]) slab(k, f, s, s + .09, .2, 5, 0, .12, '#8d9496', { finish: SURF.IRON });
  }
  k.cap(TAN, 6.52, '#b9b5aa', SURF.MEMBRANE);
  for (const f of around(RED)) {
    if (f.n[1] < 0 && f.n[0] < 0 && f.L < 20 || f.n[0] > .3 && f.L > 20) arched(k, f, { y0: 0, y1: 13.2, cols: Math.round(f.L / 3.1), rows: 3, w: 1.35, h: 2.2, low: 1.2, wall: red, sash: '#6a6f70', trim: '#3b4143', head: '#8d5140', rich: f.L < 20 && !k.lod });
    else k.wall(f.a, f.b, 0, 13.2, { wall: red, finish: SURF.BRICK, glass: '#46525a', refl: .3, bay: 3.2, floor: 4.4, win: [.42, .5], recess: .2, bars: [2, 3] }, 0, 6);
    slab(k, f, -.08, f.L + .08, 13.2, 13.5, -.3, .1, '#8d5140', { finish: SURF.BRICK }); slab(k, f, -.14, f.L + .14, 13.5, 14, -.3, .18, red, { finish: SURF.BRICK });
  }
  k.cap(RED, 13.7, '#8b867c', SURF.MEMBRANE); k.box(-647.4, 246, 4.4, 3.6, 13.7, 16.8, '#6d4133', { rot: Math.atan2(-9.2, 16), finish: SURF.BRICK });
  k.prism(SIDE, 0, 6, { wall: red, finish: SURF.BRICK, glass: '#46525a', bay: 3.4, floor: 6, win: [.4, .3], recess: .2 }, '#8b867c'); k.prism(REAR, 0, 4, { wall: tan, finish: SURF.BRICK, glass: '#39434a', bay: 4.2, floor: 4, win: [.4, .35], recess: .2 }, '#a9a59a');
  if (k.lod > 1) return;
  units(k, RED, 13.7, 4, Math.atan2(-9.2, 16)); k.box(-644, 229, 3.2, 9, 6.52, 7.25, '#c6d2d6', { rot: Math.atan2(-9.2, 16), finish: SURF.PAINT });
}

function yard(k) {
  if (k.lod > 1) return;
  ground(k, YARD, '#5b5b59', { finish: SURF.ASPHALT });
  const f = frame(FENCE[1], FENCE[0]), g = frame(FENCE[0], FENCE[1]);
  for (let t = .8; t < 24; t += 2.75) stripe(k, g.p(t, 2.4), g.p(t, 7.2), .11, .05, '#d9d8d0');
  slab(k, g, .2, g.L, 0, .1, .2, 1.35, '#5b4636', { finish: SURF.GRAVEL, rear: true });
  for (let t = 1.4; t < g.L - 3; t += 3.35) { slab(k, g, t, t + 3, 0, .3, 1.3, 1.85, '#b3afa5', { finish: SURF.CONCRETE, rear: true }); slab(k, g, t, t + 3, .3, .82, 1.47, 1.68, '#bcb8ae', { finish: SURF.CONCRETE, rear: true }); }
  fence(k, [g.a, g.b], 1.55, { mesh: .2 });
  const s = frame(SLIDE[0], SLIDE[1]); for (const y of [.14, .95, 1.75]) slab(k, s, 0, s.L, y, y + .06, -.03, .03, '#e5e7e4', { rear: true, finish: SURF.PAINT });
  for (let t = 0; t <= s.L; t += k.lod ? 1.4 : .35) slab(k, s, t - .025, t + .025, .14, 1.8, -.025, .025, '#e5e7e4', { rear: true, finish: SURF.PAINT });
  for (const t of [6, 17]) { slab(k, f, t, t + .5, .8, 1.3, .05, .07, '#f1f0ea'); slab(k, f, t + .05, t + .45, 1.1, 1.24, .07, .09, '#b5322a'); }
  const q = weathered; q(k, frame([-604.4, 193], [-613.6, 184.8]), 0, 1, '#aaa59a', { seed: 9 }); q(k, frame([-613.6, 184.8], [-604.4, 193]), 0, 1, '#aaa59a', { seed: 9, o: .3 });
  slab(k, frame([-604.4, 193], [-613.6, 184.8]), 0, 12.3, 1, 1.1, -.34, .04, '#bab6ab', { finish: SURF.CONCRETE });
}

const closed = r => [...r, r[0]];
export const osbornReactor = [landmark('MIT Nuclear Reactor', [ALL, circle(...STACK, 2.1, 12), LOW, TALL, FANS], 41, k => { drum(k); stack(k); low(k); offices(k); yard(k); }, { walls: [FENCE, SLIDE, [GATE, [-604.4, 193]]] })];
