import { SURF } from './kit.js';
import { plan, front, slab, pane, edges } from './shop-parts.js';

const HOME = 'eastcambridge', rose = '#b98374', cream = '#e2dccd', pale = '#d3d9d6', glassy = '#54707a', tan = '#d8bf8c', stone = '#b9b3a6', teal = '#5fa3a5';
const WEST = [[406.1, -130.4], [386.2, -102], [413.4, -83.2], [433.3, -111.6]], EAST = [[449.8, -143.7], [467.7, -169.5], [495.5, -150.5], [477.6, -124.7]];
const COMPLEX = [[432.4, -64.3], [410.6, -79.6], [413.4, -83.2], [386.2, -102], [406.1, -130.4], [403.5, -132.4], [441.9, -187.7], [467.7, -169.5], [495.5, -150.5], [477.6, -124.7], [454, -140.8], [450.3, -135.5], [455.6, -131.8], [441.8, -112], [436.3, -115.8], [422, -95.4], [443.6, -80.5]];
const ANNEX = [[432.4, -64.3], [410.6, -79.6], [422, -95.4], [443.6, -80.5]], DECK = [[433.3, -111.6], [406.1, -130.4], [403.5, -132.4], [441.9, -187.7], [467.7, -169.5], [449.8, -143.7], [454, -140.8], [450.3, -135.5], [455.6, -131.8], [441.8, -112], [436.3, -115.8]];
const wound = ring => { let s = 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; s += p[0] * q[1] - q[0] * p[1]; }); return s < 0 ? ring : [...ring].reverse(); };
const sides = ring => edges(wound(ring));
const unitTo = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const CUT = 3.8, PIER = 9.4, BACK = 2.2, TOP = 73.4, PEAK = 81.4, FLOORS = 24;
function gem(k, R) {
  const o = plan(R[0], unitTo(R[0], R[1]), unitTo(R[1], R[2])), A = Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]), B = Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1]), h = TOP / FLOORS;
  const corner = [[0, 0], [A, 0], [A, B], [0, B]], loop = [], kind = [];
  corner.forEach((c, i) => {
    const d = corner[(i + 1) % 4], L = Math.hypot(d[0] - c[0], d[1] - c[1]), t = [(d[0] - c[0]) / L, (d[1] - c[1]) / L], n = [-t[1], t[0]], at = (s, q) => [c[0] + t[0] * s + n[0] * q, c[1] + t[1] * s + n[1] * q];
    const s0 = CUT + PIER, s1 = L - CUT - PIER;
    for (const [s, q, z] of k.lod === 2 ? [[CUT, 0, 'pier'], [L - CUT, 0, 'corner']] : [[CUT, 0, 'pier'], [s0, 0, 'side'], [s0, BACK, 'well'], [s1, BACK, 'side'], [s1, 0, 'pier'], [L - CUT, 0, 'corner']]) { loop.push(o.at(...at(s, q))); kind.push(z); }
  });
  const spec = { pier: { wall: rose, finish: SURF.BRICK, glass: '#46545c', refl: .35, bay: 2.35, floor: h, win: [.62, .6], recess: .18, bars: [1, 0] }, well: { wall: '#9a6d61', finish: SURF.BRICK, glass: '#39454c', refl: .35, bay: 2.4, floor: h, win: [.74, .72], recess: .1, bars: [1, 0] }, corner: { wall: pale, glass: glassy, refl: .5, bay: 1.8, floor: h, win: [.84, .66], recess: .06, bars: [0, 0], metal: .3 }, side: rose };
  loop.forEach((p, i) => k.wall(...(area(loop) < 0 ? [p, loop[(i + 1) % loop.length]] : [loop[(i + 1) % loop.length], p]), 0, TOP, spec[kind[i]]));
  k.cap(loop, TOP, '#5a5f64');
  const inner = [[8.6, 8.6], [A - 8.6, 8.6], [A - 8.6, B - 8.6], [8.6, B - 8.6]].map(p => o.at(...p)); k.prism(inner, TOP, PEAK - 3.2, '#6d5a55', '#4d5257');
  corner.forEach((c, i) => {
    const d = corner[(i + 1) % 4], L = Math.hypot(d[0] - c[0], d[1] - c[1]), t = [(d[0] - c[0]) / L, (d[1] - c[1]) / L], n = [-t[1], t[0]], P = (s, q, y) => o.P(c[0] + t[0] * s + n[0] * q, c[1] + t[1] * s + n[1] * q, y), N = o.dir(-n[0], -n[1]), T = o.dir(...t);
    for (const [a, g] of [[CUT, 1], [L - CUT - PIER, -1]]) {
      const b = a + PIER, m = (a + b) / 2, deep = 9.4;
      k.poly([P(a, 0, TOP), P(b, 0, TOP), P(m, 0, PEAK)], '#a86454', SURF.BRICK, [N[0], 0, N[1]]);
      for (const [e, w] of [[a, -1], [b, 1]]) k.poly([P(e, -.25, TOP - .1), P(m, -.25, PEAK + .15), P(m, deep, PEAK + .15), P(e, deep, TOP - .1)], '#cbc3ba', 0, [T[0] * w * (PEAK - TOP), PIER / 2, T[1] * w * (PEAK - TOP)]);
      k.poly([P(a, deep, TOP), P(b, deep, TOP), P(m, deep, PEAK)], '#bdb5ac', 0, [-N[0], 0, -N[1]]);
    }
    if (k.lod === 2) return;
    const f0 = front(o.at(c[0] + t[0] * CUT, c[1] + t[1] * CUT), o.at(d[0] - t[0] * CUT, d[1] - t[1] * CUT)), f = f0.n[0] * N[0] + f0.n[1] * N[1] > 0 ? f0 : front(f0.b, f0.a), w0 = PIER, w1 = f.L - PIER;
    for (let j = 1; j <= FLOORS; j++) {
      const y = j * h; if (j < FLOORS) for (const [a, b] of [[0, PIER], [f.L - PIER, f.L]]) if (k.lod) { if (j % 2) pane(k, f, a, b, y - .22, y + .22, cream, { d: .04 }); } else slab(k, f, a, b, .01, .14, y - .2, y + .2, cream);
      if (j < 2 || j > FLOORS - 1) continue;
      if (k.lod) { if (j % 2) pane(k, f, w0, w1, y - .15, y + .95, '#8f7f78', { d: -.5 }); } else { slab(k, f, w0 + .02, w1 - .02, -BACK + .02, -.35, y - .16, y, cream, { bottom: true }); pane(k, f, w0, w1, y, y + 1, '#6f7678', { d: -.38 }); pane(k, f, (w0 + w1) / 2 - .08, (w0 + w1) / 2 + .08, y, y + h - .2, rose, { d: -.36 }); }
    }
    slab(k, f, w0, w1, -.6, 0, TOP - 5.4, TOP + .6, pale); slab(k, f, -.05, f.L + .05, .02, .25, 5.6, 6.3, cream);
  });
  if (k.lod === 2) return;
  const g = (u0, u1, v0, v1, y, q) => o.box(k, u0, u1, v0, v1, PEAK - 3.2, PEAK - 3.2 + y, q); g(12, 18, 11, 16, 2.6, '#a3a7a8'); g(20, 24, 18, 23, 2, '#8c9193'); k.cyl(...o.at(13.5, 21), 1.6, 1.6, PEAK - 3.2, PEAK - 1.2, '#c7cbcc', { seg: 12 });
}
const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
function regatta(k) {
  gem(k, WEST); gem(k, EAST);
  k.prism(ANNEX, 0, 15.4, { wall: '#c9a693', finish: SURF.BRICK, glass: '#46545c', refl: .35, bay: 2.9, floor: 3.05, win: [.6, .56], recess: .18, bars: [1, 0] }, { floor: '#b8aa94', wall: cream, height: .9 });
  k.prism(DECK, 0, 4.3, { wall: '#b89482', finish: SURF.BRICK, glass: '#23282b', refl: .1, bay: 5.2, floor: 4.3, win: [.76, .42], recess: .5, bars: [0, 0] }, { floor: '#8c8f92', wall: cream, height: 1 });
  if (k.lod === 2) return;
  for (const f of sides(ANNEX)) for (let j = 1; j < 5; j++) slab(k, f, 0, f.L, .01, .12, j * 3.08 - .15, j * 3.08 + .15, cream);
  const lobby = front([441.8, -112], [436.3, -115.8]), at = lobby.at(lobby.L / 2, 0); k.box(at[0] - 1, at[1] - 1.5, 24, 6, 3.6, 4.1, '#efefec', { rot: Math.atan2(-19.8, 13.8), bottom: true });
}
const CORE = [[300.3, -124.3], [291.3, -111.3], [311.1, -97.9], [319.6, -110.6]], NORTH = [[294.9, -148.6], [286.2, -136.2], [287.2, -135.5], [286.8, -134.9], [289.2, -133.2], [288.5, -132.3], [300.3, -124.3], [308.7, -118.4], [319.4, -133.3], [299, -147.2], [298.7, -146.9], [296.5, -148.5], [296, -147.8]];
const SLAB = [[319.6, -110.6], [317.7, -107.6], [337.9, -93.9], [339.8, -96.8], [342.8, -94.8], [344.2, -96.8], [347.4, -94.6], [355.1, -105.8], [352.4, -107.7], [354, -110], [341.4, -118.5], [340.4, -117.1], [322.9, -128.9], [323.9, -130.3], [319.4, -133.3], [308.7, -118.4]];
const SOUTH = [[292.2, -110.8], [280.9, -94.4], [285.2, -91.5], [281.6, -86.3], [292.5, -78.8], [293.9, -80.8], [296.2, -79.3], [309.7, -98.8]], LOW = [[347.4, -94.6], [344.2, -96.8], [342.8, -94.8], [339.8, -96.8], [337.9, -93.9], [332.3, -97.7], [312.5, -68.9], [324.2, -61]], END = [[344.8, -116.2], [348.8, -122], [360.7, -113.9], [355.1, -105.8], [352.4, -107.7], [354, -110]];
const WHOLE = [[292.5, -78.8], [281.6, -86.3], [285.2, -91.5], [280.9, -94.4], [292.2, -110.8], [291.3, -111.3], [300.3, -124.3], [288.5, -132.3], [289.2, -133.2], [286.8, -134.9], [287.2, -135.5], [286.2, -136.2], [294.9, -148.6], [296, -147.8], [296.5, -148.5], [298.7, -146.9], [299, -147.2], [323.9, -130.3], [322.9, -128.9], [340.4, -117.1], [341.4, -118.5], [344.8, -116.2], [348.8, -122], [360.7, -113.9], [324.2, -61], [312.5, -68.9], [332.3, -97.7], [317.7, -107.6], [311.1, -97.9], [309.7, -98.8], [296.2, -79.3], [293.9, -80.8]];
function archstone(k) {
  const yellow = { wall: tan, finish: SURF.BRICK, glass: '#4d5f66', refl: .35, bay: 2.75, floor: 3.1, win: [.56, .56], recess: .18, bars: [1, 0] }, grey = { ...yellow, wall: stone, finish: 0 }, glassBay = { wall: '#c3cbc8', glass: '#4f7880', refl: .55, bay: 1.9, floor: 3.1, win: [.86, .68], recess: .06, bars: [0, 0], metal: .4 };
  const tower = (ring, top, set) => { const r = wound(ring); k.prism(r, 0, top - set, (i, a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return l < 5 ? glassBay : yellow; }, k.lod < 2 ? { floor: '#6a6b69', wall: stone, height: .7 } : '#6a6b69'); const m = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]); k.prism(r.map(p => [m[0] + (p[0] - m[0]) * .9, m[1] + (p[1] - m[1]) * .9]), top - set, top, grey, k.lod < 2 ? { floor: '#5d6164', wall: stone, height: .8 } : '#5d6164'); };
  tower(NORTH, 66, 6.2); tower(SLAB, 74.9, 6.2); tower(SOUTH, 68.2, 6.2);
  k.prism(CORE, 0, 80.6, { ...grey, wall: '#cfcabd', bay: 2.4 }, false);
  const o = plan(CORE[1], unitTo(CORE[1], CORE[2]), unitTo(CORE[1], CORE[0])), U = Math.hypot(CORE[2][0] - CORE[1][0], CORE[2][1] - CORE[1][1]), V = Math.hypot(CORE[0][0] - CORE[1][0], CORE[0][1] - CORE[1][1]), b = (u0, u1, v0, v1) => [o.at(u0, v0), o.at(u1, v0), o.at(u1, v1), o.at(u0, v1)];
  k.prism(b(.6, U - .6, .6, V - .6), 80.6, 90.5, { wall: '#a9a597', glass: teal, refl: .6, bay: 3.6, floor: 9.9, win: [.72, .92], recess: .15, bars: [2, 2], metal: .2 }, k.lod < 2 ? { floor: '#7d8486', wall: '#d9dad3', height: 1.2 } : '#7d8486');
  if (k.lod < 2) for (const [u, v] of [[0, 0], [U, 0], [U, V], [0, V]]) k.prism(b(Math.min(u, u ? U - 3.4 : 3.4), Math.max(u, u ? U - 3.4 : 3.4), Math.min(v, v ? V - 3.4 : 3.4), Math.max(v, v ? V - 3.4 : 3.4)), 76, 88.6, { wall: '#7fb4b2', glass: teal, refl: .6, bay: 1.7, floor: 3.1, win: [.84, .8], recess: .05, bars: [0, 0], metal: .3 }, '#cfd4cf');
  const base = { wall: '#d7cdb6', finish: SURF.CONCRETE, glass: '#3f4c52', refl: .4, bay: 4.4, floor: 5.6, win: [.66, .6], recess: .3, bars: [2, 1] };
  k.prism(LOW, 0, 7.4, base, { floor: '#c4b799', wall: '#d7cdb6', height: .8 }); k.prism(END, 0, 7.9, base, '#8c8c86');
  if (k.lod === 2) return;
  const r = plan([324.2, -61], unitTo([324.2, -61], [347.4, -94.6]), unitTo([324.2, -61], [312.5, -68.9]));
  k.pitched([r.at(6, 4), r.at(25, 4), r.at(25, 10.4), r.at(6, 10.4)], 7.4, 9.4, '#a9c2c4', { finish: 0, gable: '#c9d6d5', gableFinish: 0, eaves: .1 }); for (let i = 0; i < 9 && !k.lod; i++) for (const g of [0, 1]) { const u = 7 + i * 2.2; k.poly([r.P(u, g ? 7.2 : 3.95, g ? 9.46 : 7.44), r.P(u + .16, g ? 7.2 : 3.95, g ? 9.46 : 7.44), r.P(u + .16, g ? 10.45 : 7.2, g ? 7.44 : 9.46), r.P(u, g ? 10.45 : 7.2, g ? 7.44 : 9.46)], '#eef0ec', 0, [r.V[0] * (g ? .5 : -.5), 1, r.V[1] * (g ? .5 : -.5)]); }
  for (const ring of [NORTH, SLAB, SOUTH]) for (const f of sides(ring)) {
    if (f.L < 2.4) continue; slab(k, f, 0, f.L, .02, .2, 9.1, 9.6, '#cfc7b4');
    if (!k.lod && f.L > 6) for (let j = 4; j < 19; j++) pane(k, f, 0, f.L, j * 3.1 - .08, j * 3.1 + .08, '#c0a778', { d: .03 });
  }
}
export const northPoint = [
  { name: 'Regatta Riverview towers', home: HOME, outline: [WEST, EAST, COMPLEX], height: 81.6, wide: true, ghost: true, error: [.15, .9, 3.5], build: regatta },
  { name: 'North Point yellow-brick towers', home: HOME, outline: [WHOLE], height: 91.7, wide: true, ghost: true, error: [.15, .9, 3.5], build: archstone }
];
