import { SURF, edges, signOn, turn, tidy } from './westend-parts.js';
import { beam, disc } from './kit.js';

const track = x => -331.5 + (x + 322) * .0826, UNDER = 5, SLOT = 3.1;
const HEAD = [[-205.7, -300.4], [-202.7, -299.4], [-199.6, -299.1], [-196.2, -298.9], [-192.6, -299.2], [-186.5, -300.3], [-180.4, -302.7], [-177.3, -304.4], [-177.5, -306.4], [-175.3, -313.9], [-173.4, -315.2], [-175.3, -318.7], [-177.7, -322.1], [-181.6, -325.9], [-184.2, -327.9], [-187.5, -329.9], [-192.8, -332.5], [-198.7, -334.3], [-198.8, -333.1]];
const SOUTH = [[-238.2, -314], [-235.6, -313.9], [-228.8, -312.5], [-223.8, -309.8], [-218.7, -306.3], [-214.5, -304], [-205.7, -300.4], [-202, -318.4], [-237.6, track(-237.6) + SLOT]];
const NORTH = [[-236.7, -330.9], [-237, track(-237) - SLOT], [-200.7, -324.6], [-198.8, -333.1], [-205, -333.7], [-210.9, -333.2], [-218.2, -331.5], [-226.4, -330.7]];
const SHELL = [[-324.2, -325.8], ...SOUTH.slice(0, 7), ...HEAD.slice(1, 18), ...NORTH.slice(4), [-323, -338.1]];
const ARMS = [
  { side: 1, out: [[-324.2, -325.8], [-238.2, -314.4]] },
  { side: -1, out: [[-323, -338.1], [-236.7, -330.9]] },
];
const ROUND = [[-236, -331.2], [-236, -326.5], [-236, -321], [-205, -311.5], [-209.1, -303.5]];
const PIERS = [-314, -300, -286, -264].flatMap(x => [-1, 1].map(s => [x, track(x) + s * 2.4]));
const square = ([x, z], r) => [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r], [x - r, z - r]];

const COPPER = '#79b59b', RIB = '#8cc4aa', STEEL = '#35332f', SILVER = '#b9bdbf', BAND = '#e4e6e4', RED = '#b3222b';
const glass = { wall: '#46585c', glass: '#62958f', refl: .56, bay: 1.7, floor: 1.25, win: [.95, .9], recess: .08, bars: [0, 0] };
const tall = { wall: '#5a6b6f', glass: '#66969a', refl: .6, bay: 1.75, floor: 3.4, win: [.95, .96], recess: .1, bars: [0, 0] };

function arm(k, { side, out }) {
  const cuts = [-324, -296, -237.5], at = x => { const [a, b] = out, t = (x - a[0]) / (b[0] - a[0]); return [x, a[1] + (b[1] - a[1]) * t]; }, rim = x => [x, track(x) + side * SLOT];
  const wall = (a, b, y0, y1, spec) => side > 0 ? k.wall(a, b, y0, y1, spec) : k.wall(b, a, y0, y1, spec);
  const back = (a, b, y0, y1, colour) => side > 0 ? k.wall(b, a, y0, y1, colour) : k.wall(a, b, y0, y1, colour);
  for (let i = 1; i < cuts.length; i++) {
    const p = cuts[i - 1], q = cuts[i], a = at(p), b = at(q), c = rim(q), d = rim(p), foot = i === 1 ? 7 : 5.9, ring = [a, b, c, d];
    wall(a, b, foot, 11.1, { wall: COPPER, glass: '#262d30', refl: .3, bay: 4.4, floor: 11.1 - foot, win: [.24, .2], recess: .14, bars: [1, 1] });
    wall(a, b, foot - .75, foot, STEEL);
    k.cap(ring, foot - .75, STEEL, 0, true);
    k.cap(ring, 7.3, '#8b8984', SURF.CONCRETE);
    back(d, c, foot - .75, 7.3, STEEL);
    if (k.lod < 2) {
      const [m, n] = side > 0 ? [a, b] : [b, a];
      k.fins(m, n, foot, 11.45, { every: 1.1, w: .16, out: .14, colour: RIB });
      for (const y of [foot + .05, 8.4, 11.1]) beam(k, [...line(a, side, .1, y)], [...line(b, side, .1, y)], .2, RIB);
      const e = [a[0], a[1] - side * .25], f = [b[0], b[1] - side * .25];
      back(e, f, 7.3, 11, '#a9603c');
      back([e[0], e[1] - side * .04], [f[0], f[1] - side * .04], 8.95, 9.45, RED);
      back([e[0], e[1] - side * .04], [f[0], f[1] - side * .04], 8.55, 8.95, '#dedcd6');
      const w = [d[0], d[1] + side * .55], v = [c[0], c[1] + side * .55];
      k.poly([[d[0], 7.32, d[1]], [c[0], 7.32, c[1]], [v[0], 7.32, v[1]], [w[0], 7.32, w[1]]], '#d8a92a', 0, [0, 1, 0]);
      if (!k.lod) for (let x = p + 4; x < q; x += 7.4) { const r = rim(x); k.box(x, r[1] + side * .7, .2, .2, 7.3, 11.1, STEEL); }
    }
    const lip = x => [x, track(x) + side * 1.9];
    const g = lip(p), h = lip(q);
    k.poly([[a[0], 11.35, a[1]], [b[0], 11.35, b[1]], [h[0], 11.75, h[1]], [g[0], 11.75, g[1]]], '#7b8a81', 0, [0, 1, 0]);
    k.poly([[a[0], 11.1, a[1]], [b[0], 11.1, b[1]], [h[0], 11.5, h[1]], [g[0], 11.5, g[1]]], '#6b5038', 0, [0, -1, 0]);
    k.poly([[g[0], 11.5, g[1]], [h[0], 11.5, h[1]], [h[0], 11.75, h[1]], [g[0], 11.75, g[1]]], '#59645d', 0, [0, 0, -side]);
    wall(a, b, 11.1, 11.35, RIB);
  }
  const a = at(-324), d = rim(-324);
  k.poly([[a[0], 6.25, a[1]], [d[0], 6.25, d[1]], [d[0], 11.1, d[1]], [a[0], 11.1, a[1]]], COPPER, 0, [-1, 0, 0]);
  k.poly([[-296, 5.15, at(-296)[1]], [-296, 5.15, rim(-296)[1]], [-296, 6.25, rim(-296)[1]], [-296, 6.25, at(-296)[1]]], STEEL, 0, [-1, 0, 0]);
}
const line = (p, side, out, y) => [p[0], y, p[1] + side * out];

function passage(k, ring) {
  k.prism(ring, UNDER + .75, 10.5, glass, false);
  k.prism(ring, UNDER, UNDER + .75, BAND, false);
  k.prism(ring, 10.5, 10.85, BAND, '#8d9793');
  k.cap(ring, UNDER, '#a9aaa6', 0, true);
}

function head(k) {
  const ring = tidy(HEAD), a = HEAD[0], b = HEAD[18];
  k.prism(ring, 0, .95, '#b4b0a6', false);
  for (const e of edges(ring)) {
    if (e.l > 25) {
      k.wall(e.a, e.b, .95, UNDER, { wall: '#a3a49f', glass: '#39474c', refl: .4, bay: 5.4, floor: 4, win: [.52, .8], recess: .3, bars: [3, 1] });
      k.wall(e.a, e.b, UNDER, 10.85, '#a3a49f');
      k.wall(e.a, e.b, 10.85, 14.6, { ...tall, floor: 3.75 });
    } else k.wall(e.a, e.b, .95, 14.6, tall);
  }
  k.prism(ring, 14.6, 15, BAND, '#8f9896');
  if (k.lod > 1) return;
  beam(k, [a[0] - .1, 0, a[1] + .1], [a[0] - 1, 15.6, a[1] + .3], .42, '#eceeec');
  beam(k, [b[0] - .1, UNDER, b[1] - .1], [b[0] - .5, 15.2, b[1] - .4], .34, '#eceeec');
  const n = [-.978, -.206], P = (t, out, y) => [b[0] + (a[0] - b[0]) * t + n[0] * out, y, b[1] + (a[1] - b[1]) * t + n[1] * out];
  const fin = [P(.93, 0, 10.85), P(.93, 5.6, 10.85), P(.93, 7, 14), P(.93, 0, 15)], far = [P(.68, 0, 10.85), P(.68, 3.4, 10.85), P(.68, 4.4, 13), P(.68, 0, 14.6)], G = '#85898c';
  k.poly(fin, G, 0, [-.2, 0, 1]); k.poly(far, G, 0, [.2, 0, -1]);
  k.poly([fin[1], fin[2], far[2], far[1]], G, 0, [-1, -.3, -.2]); k.poly([fin[2], fin[3], far[3], far[2]], '#777b7e', 0, [-.2, 1, 0]);
  const c = [P(.99, 0, 4.95), P(.99, 3.4, 4.95), P(.99, 3.9, 3.9), P(.99, 0, 3.5)], d = [P(.6, 0, 4.95), P(.6, 2.2, 4.95), P(.6, 2.4, 4.2), P(.6, 0, 3.7)], H = '#a4a7a9';
  k.poly(c, H, 0, [-.2, 0, 1]); k.poly(d, H, 0, [.2, 0, -1]);
  k.poly([c[1], c[2], d[2], d[1]], H, 0, [-1, 0, -.2]); k.poly([c[2], c[3], d[3], d[2]], '#8d9092', 0, [0, -1, 0]);
  if (k.lod) return;
  const T = P(1.002, 1.9, 4.45);
  disc(k, T[0], T[1], T[2] + .06, .42, [0, 1], '#f2f2f0'); disc(k, T[0], T[1], T[2] + .08, .36, [0, 1], '#2a2c2e');
  k.box(T[0], T[2] + .12, .44, .08, 4.55, 4.66, '#f2f2f0'); k.box(T[0], T[2] + .12, .11, .08, 4.18, 4.6, '#f2f2f0');
  const s = [P(1, 4.7, 0), P(1, 1.5, 0)].map(p => [p[0], p[2]]);
  k.box((s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2, 3.2, .16, 2.85, 3.42, RED, { rot: turn(...s), bottom: true });
  signOn(k, s[0], s[1], 1.6, 3.14, 3, .46, 'CHARLES/MGH', '#ffffff', { out: .1, bg: RED });
  const { a: p, b: q, l } = edges(ring).find(e => e.l > 25);
  signOn(k, p, q, l / 2, 3.9, 7, .62, 'CHARLES/MGH', '#ffffff', { out: .08, bg: RED });
  for (let i = 0; i < 7; i++) k.cyl((HEAD[i][0] + HEAD[i + 1][0]) / 2, (HEAD[i][1] + HEAD[i + 1][1]) / 2 + 1.7, .16, .16, 0, .85, '#8b8e90', { seg: 10 });
}

const station = k => {
  for (const a of ARMS) arm(k, a);
  passage(k, SOUTH); passage(k, NORTH);
  const deck = [[-237.6, track(-237.6) + SLOT], [-202, -318.4], [-200.7, -324.6], [-237, track(-237) - SLOT]];
  k.cap(deck, UNDER + .02, '#6d6e6b', 0, true);
  k.cap([[-222, track(-222) + SLOT], [-202, -318.4], [-200.7, -324.6], [-222, track(-222) - SLOT]], 6.2, '#55504a', SURF.GRAVEL);
  for (const [x, z] of ROUND) { k.cyl(x, z, .46, .46, 0, UNDER, SILVER, { seg: 18, metal: true, cap: false }); if (!k.lod) k.cyl(x, z, .72, .72, 0, .28, '#a5a39c', { seg: 18 }); }
  for (const [x, z] of PIERS) k.box(x, z, 1.1, 1.1, 0, 4.4, '#a39f95', { finish: SURF.CONCRETE });
  for (const x of [-314, -300, -286, -264]) { const z = track(x); k.box(x, z, 1.2, x < -296 ? 7 : 11.6, 4.4, 5.25, x < -296 ? '#a39f95' : STEEL, { bottom: true }); }
  head(k);
};

export const charlesMgh = [{
  name: 'Charles/MGH station', home: 'beacon', wide: true, ghost: true, open: true, stands: true, height: 15, outline: [SHELL], footing: [HEAD], error: [.15, .8, 3],
  walls: [[...HEAD, HEAD[0]], ...ROUND.map(p => square(p, .46)), ...PIERS.map(p => square(p, .55))],
  anchor: [-190, -316], build: station,
}];
