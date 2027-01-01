import { SURF, beam } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { rail } from './west-parts.js';
import { around, landmark, weathered, ground } from './osborn-parts.js';

const SHED = [[-511.9, 124.5], [-524.9, 133.3], [-511, 153.7], [-498.2, 145.1]], LEAN = [[-507.4, 121.6], [-511.9, 124.5], [-501.7, 139.8], [-497.2, 136.8]];
const TALL = [[-527.8, 131.5], [-534.5, 135.8], [-529.5, 143.5], [-522.8, 139.2]], WING = [[-532.9, 138.4], [-545.7, 146.7], [-535.1, 162.7], [-515.6, 150], [-522.8, 139.2], [-529.5, 143.5]];
const CREAM = '#dcc192', WHITE = '#e6e4dc', EAVES = 9.1, RIDGE = 10.7;

function ribs(k, f, t0, t1, y0, top, colour = CREAM) {
  const gap = k.lod ? 1.1 : k.mobile ? .6 : .36, n = Math.max(1, Math.round((t1 - t0) / gap)), W = (t1 - t0) / n, out = .05, A = tone(k, colour, .97), B = tone(k, colour, .74), N = [f.n[0], 0, f.n[1]];
  const put = (a, b, p, q, c) => quad(k, [f.at(a, p, y0), f.at(b, q, y0), f.at(b, q, top(b)), f.at(a, p, top(a))], [c], p === q ? N : [f.n[0] * (b - a) - f.u[0] * (q - p), 0, f.n[1] * (b - a) - f.u[1] * (q - p)], SURF.PAINT);
  if (k.lod > 1) return put(t0, t1, 0, 0, A);
  for (let i = 0; i < n; i++) { const a = t0 + W * i, e = W * .16; put(a, a + W * .5, 0, 0, A); put(a + W * .5, a + W * .5 + e, 0, out, B); put(a + W * .5 + e, a + W - e, out, out, A); put(a + W - e, a + W, out, 0, B); }
}

function shed(k) {
  const [front, west, back, east] = around(SHED), M = front.L / 2, gable = t => EAVES + (RIDGE - EAVES) * (1 - Math.abs(t - M) / M), roof = '#8a5b46', iron = { finish: SURF.PAINT };
  for (const f of [front, back]) { if (k.lod > 1) { quad(k, [f.at(0, 0, 0), f.at(f.L, 0, 0), f.at(f.L, 0, EAVES), f.at(f.L / 2, 0, RIDGE), f.at(0, 0, EAVES)], [tone(k, CREAM)], [f.n[0], 0, f.n[1]], SURF.PAINT); continue; } ribs(k, f, 0, f.L / 2, .25, gable); ribs(k, f, f.L / 2, f.L, .25, gable); }
  for (const f of [west, east]) ribs(k, f, 0, f.L, k.lod > 1 ? 0 : .25, () => EAVES);
  const cols = k.lod > 1 ? 1 : k.lod ? 10 : 26, D = west.L, P = (s, d, y, e = 0) => { const a = west.p(d, s < .5 ? e : 0), b = front.p(s * front.L); const o = [b[0] - front.a[0], b[1] - front.a[1]], w = west.p(d); return [w[0] - (front.b[0] - front.a[0]) + o[0], y, w[1] - (front.b[1] - front.a[1]) + o[1]]; };
  for (const [s, e, lift] of [[0, .5, 1], [1, .5, -1]]) for (let i = 0; i < cols; i++) {
    const a = -.35 + (D + .7) * i / cols, b = -.35 + (D + .7) * (i + 1) / cols, over = lift * -.022, n = [-front.u[0] * lift * (RIDGE - EAVES), M, -front.u[1] * lift * (RIDGE - EAVES)];
    quad(k, [P(s + over, a, EAVES - .07), P(s + over, b, EAVES - .07), P(e, b, RIDGE + .06), P(e, a, RIDGE + .06)], [tone(k, roof, i % 2 ? .9 : 1.04)], n, SURF.MEMBRANE);
    if (k.lod < 2) quad(k, [P(s + over, a, EAVES - .14), P(s + over, b, EAVES - .14), P(e, b, RIDGE - .02), P(e, a, RIDGE - .02)], [tone(k, '#77756c')], n.map(v => -v), SURF.PAINT);
  }
  if (k.lod > 1) return;
  for (const f of [front, back]) {
    for (const t of [0, f.L - .22]) slab(k, f, t, t + .22, 0, EAVES, -.1, .1, WHITE, iron);
    for (const [a, b] of [[0, M], [f.L, M]]) beam(k, f.at(a, .34, EAVES - .05), f.at(b, .34, RIDGE + .06), .24, WHITE, iron);
  }
  for (const f of around(SHED)) slab(k, f, 0, f.L, 0, .25, -.1, .07, '#33363a', { finish: SURF.CONCRETE });
  for (const f of [west, east]) slab(k, f, -.3, f.L + .3, EAVES - .22, EAVES - .06, .05, .32, WHITE, iron);
  const d0 = 8.7, d1 = 12.6; slab(k, front, d0 - .16, d1 + .16, 0, 4.5, .02, .12, '#cfcdc4', iron); slab(k, front, d0, d1, .05, 4.32, .1, .15, WHITE, { finish: SURF.SHUTTER });
  for (const t of [d0 + 1, d1 - 1.55]) slab(k, front, t, t + .55, 1.55, 1.95, .15, .18, '#20272b', { finish: SURF.LACQUER });
  slab(k, front, 11.4, 12.9, 6.9, 8, .04, .14, '#b7ad92', { finish: SURF.SHUTTER }); slab(k, front, 13.3, 13.6, 4.6, 4.9, .05, .3, '#3c4042', iron);
  for (const t of [d0 - .6, d1 + .6]) { const p = front.p(t, .55); k.cyl(p[0], p[1], .09, .09, 0, 1, '#d2a93a', { seg: 8 }); }
  for (const t of [5.1, 11]) { const p = P(.3, t * 1.5, 0); k.cyl(p[0], p[2], .18, .18, RIDGE - .7, RIDGE + .8, '#8f9391', { seg: 8 }); k.cyl(p[0], p[2], .3, .05, RIDGE + .8, RIDGE + 1.05, '#8f9391', { seg: 8 }); }
  slab(k, back, 6, 7.6, 6.2, 7.4, .03, .12, '#39434a', iron);
}

function lean(k) {
  const [front, , back, side] = around(LEAN), top = t => 3.7 + 1.15 * t / front.L, hi = k.lod > 1 ? 0 : .2;
  if (k.lod > 1) for (const f of [front, back]) quad(k, [f.at(0, 0, 0), f.at(f.L, 0, 0), f.at(f.L, 0, f === front ? 4.85 : 3.7), f.at(0, 0, f === front ? 3.7 : 4.85)], [tone(k, CREAM)], [f.n[0], 0, f.n[1]], SURF.PAINT);
  else { ribs(k, front, 0, front.L, hi, top); ribs(k, back, 0, back.L, hi, t => 4.85 - 1.15 * t / back.L); }
  ribs(k, side, 0, side.L, hi, () => 3.7);
  const a = front.at(-.2, .3, 3.72), b = front.at(front.L, .3, 4.92), c = back.at(0, .3, 4.92), d = back.at(back.L + .2, .3, 3.72); quad(k, [a, b, c, d], [tone(k, '#936450')], [side.n[0] * 1.15, front.L, side.n[1] * 1.15], SURF.MEMBRANE);
  if (k.lod > 1) return;
  for (const f of [front, side, back]) slab(k, f, 0, f.L, 0, .2, -.1, .07, '#33363a', { finish: SURF.CONCRETE });
  slab(k, front, 1.5, 2.7, 0, 2.2, .02, .1, '#cfcdc4', { finish: SURF.PAINT }); slab(k, front, 1.58, 2.62, .05, 2.12, .1, .13, WHITE, { finish: SURF.PAINT }); slab(k, front, 2.42, 2.5, 1, 1.12, .13, .2, '#4a4e50', { finish: SURF.BRASS });
  slab(k, front, 1.9, 2.3, 2.5, 2.72, .05, .26, '#45494b', { finish: SURF.PAINT }); slab(k, side, -.1, side.L + .1, 3.55, 3.7, .05, .26, WHITE, { finish: SURF.PAINT });
  for (const t of [.05, front.L - .2]) slab(k, front, t, t + .15, 0, top(t), 0, .09, WHITE, { finish: SURF.PAINT });
}

function slit(k, f, a, b, y0, y1) {
  const c = '#4b565b'; slab(k, f, a, b, y0, y1, -.52, -.46, c, { finish: SURF.LACQUER, top: false, bottom: false, left: false, right: false });
  const gap = k.lod ? .8 : .4; for (let y = y0 + gap; y < y1 - .05; y += gap) slab(k, f, a, b, y - .03, y + .03, -.46, -.4, '#aeb6b4', { left: false, right: false }); for (const t of [.33, .67]) slab(k, f, a + (b - a) * t - .025, a + (b - a) * t + .025, y0, y1, -.46, -.41, '#aeb6b4', { top: false, bottom: false });
}

function concrete(k) {
  const c = '#c6b29a', cope = '#4a4641', wing = around(WING), tall = around(TALL), front = wing.find(f => f.n[1] < -.5 && f.L > 14), mass = wing.find(f => f.n[0] < -.5 && f.L > 18), rear = wing.find(f => f.n[1] > .5 && f.L > 20);
  for (const f of tall) weathered(k, f, 0, 10.3, c, { seed: 4, streak: .2, damp: .15 });
  const cuts = [[5.1, 6.5], [9.2, 10.6]];
  for (const f of wing) {
    if (f !== front || k.lod > 1) { weathered(k, f, 0, 8, c, { seed: 6, streak: .2, damp: .15 }); continue; }
    let a = 0; for (const [p, q] of [...cuts, [f.L, f.L]]) { weathered(k, f, 0, 8, c, { seed: 6, streak: .2, damp: .15, t0: a, t1: p }); if (q > p) { weathered(k, f, 0, .5, c, { seed: 7, t0: p, t1: q }); weathered(k, f, 7.1, 8, c, { seed: 7, t0: p, t1: q }); for (const [t, s] of [[p, 1], [q, -1]]) quad(k, [f.at(t, -.5, .5), f.at(t, 0, .5), f.at(t, 0, 7.1), f.at(t, -.5, 7.1)], [tone(k, c, .6)], [f.u[0] * s, 0, f.u[1] * s], SURF.CONCRETE); quad(k, [f.at(p, 0, .5), f.at(q, 0, .5), f.at(q, -.5, .5), f.at(p, -.5, .5)], [tone(k, c)], [0, 1, 0], SURF.CONCRETE); slit(k, f, p, q, .5, 7.1); } a = q; }
  }
  for (const [list, ring, y] of [[tall, TALL, 10.3], [wing, WING, 8]]) { k.cap(ring, y + .02, '#dcdad2', SURF.MEMBRANE); if (k.lod < 2) for (const f of list) slab(k, f, -.05, f.L + .05, y, y + .34, -.3, .06, cope, { finish: SURF.SLATE, rear: true }); }
  if (k.lod > 1) return;
  for (const f of [front, mass, rear]) rail(k, f, .2, f.L - .2, -.35, 1, { y: 8.3, colour: '#b9b4a6', bars: 0, every: 2.2 });
  const m = tall[0]; k.cyl(...m.p(4, .02), .02, .02, 0, .01, c, { seg: 5 }); slab(k, m, 3.3, 4.5, 7.2, 8.4, 0, .1, '#55504a', { finish: SURF.SHUTTER });
  slab(k, front, 2.2, 2.55, 3.4, 3.75, 0, .24, '#3c4042', { finish: SURF.PAINT });
  slab(k, mass, 13.2, 14.5, 0, 2.35, -.1, .05, '#c98272', { finish: SURF.PAINT }); slab(k, mass, 13.05, 14.65, 2.35, 2.5, 0, .7, '#a1937d', { finish: SURF.CONCRETE });
  for (const t of [3.2, 7.4]) { slab(k, mass, t, t + 1.5, 4.6, 6.2, 0, .05, '#5d5a52', { finish: SURF.PAINT }); slab(k, mass, t + .1, t + 1.4, 4.7, 6.1, .05, .08, '#39454b', { finish: SURF.LACQUER }); }
  slab(k, rear, 4, 5.2, 0, 2.3, -.1, .05, '#8f3b33', { finish: SURF.PAINT }); slab(k, rear, 0, rear.L, 3.4, 3.7, 0, .03, '#9c4b40', { finish: SURF.PAINT, left: false, right: false });
  k.box(-531, 152, 3, 2.4, 8, 9.5, '#a8acaa', { rot: .6, finish: SURF.PAINT });
}

export const osbornSheds = [landmark('Albany Street Shed and N10', [SHED, LEAN, TALL, WING], 11, k => { shed(k); lean(k); concrete(k); })];
