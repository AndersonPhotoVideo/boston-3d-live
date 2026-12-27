import { SURF, PROFILE, tidy, inset, disc, circle, rect } from './kit.js';
import { convert } from './maps.js';
import { archBand } from './theatres-parts.js';
import { grounded, edges, toward, front, pane, slab, course, face, xyz, glazed, words, blade, awning, doorway, shop, railing, dentils, quoins, crenels, lancet } from './stuart-parts.js';

const HOME = 'backbay';
const mid = f => [(f.a[0] + f.b[0]) / 2, (f.a[1] + f.b[1]) / 2];
const pick = (ring, x, z, least = 3) => edges(ring).filter(f => f.L > least).sort((p, q) => Math.hypot(mid(p)[0] - x, mid(p)[1] - z) - Math.hypot(mid(q)[0] - x, mid(q)[1] - z))[0];
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .05;
const only = (fs, yes, no) => (i, a) => fs.some(f => same(f.a, a)) ? yes : no;

const LAW = [[908.6, 182.3], [905.2, 217.7], [921.1, 220.6], [927.7, 193.2], [951.1, 200.1], [955, 183.5]];
const law = {
  name: 'New England Law Boston', home: HOME, wide: true, clear: true, height: 19.5, outline: [LAW, [[926, 194], [934, 196], [933, 203], [926, 203]]], error: [.1, .6, 2.6],
  build(k) {
    const cream = '#d2c6a8', red = '#7a4a3c', dark = '#23282b', A = { finish: SURF.ASHLAR };
    const north = pick(LAW, 932, 183), west = pick(LAW, 907, 200), east = pick(LAW, 953, 192);
    k.prism(LAW, 0, 17, { wall: red, finish: SURF.BRICK, blank: true }, false);
    k.prism(LAW, 17, 18.5, { wall: cream, blank: true }, { floor: '#77736b', wall: cream, height: .1 });
    const storeys = [[4.4, 6.55], [7.55, 9.85], [10.7, 13], [13.85, 16.15]];
    const sides = [[north, 9, [1, 2, 7, 8]], [west, 7, []], [east, 3, []]];
    if (k.lod > 1) {
      k.prism(inset(LAW, -.08), 4.2, 16.8, { wall: red, finish: SURF.BRICK, glass: '#42505a', refl: .4, bay: 5.1, floor: 3.15, win: [.62, .72], recess: .12, bars: [2, 1] }, false);
      k.prism(inset(LAW, -.12), 0, 4.2, { wall: cream, glass: '#51493c', bay: 5.1, floor: 4.2, win: [.82, .64] }, false);
      return;
    }
    for (const [f, n, lines] of sides) {
      const L = f.L, W = L / n, ground = f !== east;
      slab(k, f, 0, L, 0, .14, 16.8, 17.1, cream, A); slab(k, f, 0, L, -.4, .22, 18.35, 18.62, '#4a4d4c');
      dentils(k, f, .1, L - .1, 16.58, .22, 0, .14, cream, .42);
      slab(k, f, 0, L, 0, .16, 6.72, 7.02, cream, A);
      slab(k, f, 0, L, 0, .1, 7.18, 7.3, cream, A);
      slab(k, f, 0, L, 0, .3, 3.95, 4.2, cream, A);
      if (ground) slab(k, f, 0, L, 0, .16, 0, 3.95, cream);
      for (let i = 0; i < n; i++) {
        const s = W * (i + .5), w = Math.min(3.3, W * .66), narrow = i === 0 && n === 9;
        for (const [y0, y1] of storeys) {
          glazed(k, f, s - w / 2, s + w / 2, y0, y1, { cols: narrow ? 2 : 3, rows: 2, frame: dark, glass: '#42505a', refl: .4, recess: .12, win: [.88, .9] });
          slab(k, f, s - w / 2 - .12, s + w / 2 + .12, 0, .2, y0 - .16, y0, cream, A);
          if (!k.lod) { slab(k, f, s - w / 2 - .1, s - w / 2, 0, .1, y0, y1, dark); slab(k, f, s + w / 2, s + w / 2 + .1, 0, .1, y0, y1, dark); slab(k, f, s - w / 2, s + w / 2, 0, .12, y1, y1 + .1, dark); }
        }
        if (k.lod < 2) { slab(k, f, s - .2, s + .2, 0, .24, 17.55, 18.05, '#c0b28f', A); slab(k, f, W * i - .16, W * i + .16, 0, .1, 6.84, 7.24, cream, A); }
        if (ground && !(n === 9 && i === 7) && !(n === 9 && i === 0)) glazed(k, f, s - W * .42, s + W * .42, .75, 3.4, { cols: 4, rows: 1, frame: '#2a2723', glass: '#51493c', d: .18, refl: .3 });
      }
      quoins(k, f, 0, 4.2, 17, cream, { side: 1 }); quoins(k, f, L, 4.2, 17, cream, { side: -1 });
      for (const i of lines) quoins(k, f, W * i, 4.2, 17, cream, { w: .5 });
    }
    const W = north.L / 9;
    for (const i of [1, 7]) {
      const s = W * (i + .5);
      slab(k, north, s - W * .42, s + W * .42, -.35, .16, 18.4, 19, cream); slab(k, north, s - W * .27, s + W * .27, -.35, .16, 19, 19.4, cream);
      slab(k, north, s - W * .44, s + W * .44, -.38, .2, 18.95, 19.05, '#4a4d4c'); slab(k, north, s - W * .29, s + W * .29, -.38, .2, 19.38, 19.48, '#4a4d4c');
      if (k.lod < 2) { slab(k, north, s - .55, s + .55, .16, .3, 17.4, 18.9, '#bfb08c', A); disc(k, ...xyz(north, s, .32, 18.2), .42, north.n, '#a89a78', { seg: 6 }); }
    }
    const s7 = W * 7.5;
    slab(k, north, s7 - 1.7, s7 - 1.05, 0, .34, 0, 3.9, cream, A); slab(k, north, s7 + 1.05, s7 + 1.7, 0, .34, 0, 3.9, cream, A); slab(k, north, s7 - 1.7, s7 + 1.7, 0, .34, 3.3, 3.9, cream, A);
    pane(k, north, s7 - 1.05, s7 + 1.05, 0, 3.3, '#3b3328', { d: .17 });
    if (k.lod < 2) archBand(k, north, s7, 2.2, 1.05, 1.25, .1, .36, '#bfb08c', { finish: SURF.ASHLAR });
    glazed(k, north, s7 - .95, s7 + .95, .75, 3, { cols: 3, frame: '#2a2723', glass: '#51493c', d: .2 });
    doorway(k, north, W * .5, 2.6, 2.9, { leaves: 3, d: .2 });
    slab(k, north, .3, W - .2, .2, 2.6, 2.95, 3.45, '#1d1a18', { bottom: true });
    const navy = '#232a5c', serif = '700 {}px Georgia, "Times New Roman", serif';
    words(k, north, W * 3.6, 3.68, .34, 8.4, .5, 'NEW ENGLAND LAW | BOSTON', { fg: navy, font: serif, glow: .05, size: .95 });
    words(k, west, 7, 3.68, .34, 8.4, .5, 'NEW ENGLAND LAW | BOSTON', { fg: navy, font: serif, glow: .05, size: .95 });
    for (const i of [2, 7]) blade(k, north, W * i, 4.9, 12.6, .95, 'NEW ENGLAND LAW', { bg: navy, edge: '#8a8a88', thick: .08 });
    if (k.lod < 2) for (const [q, c] of [[W * 4.4, '#a62b35'], [W * 5.2, '#3a4a9c']]) { slab(k, north, q - .03, q + .03, 0, 1.6, 5.3, 5.36, '#d8d8d4', { metal: true }); slab(k, north, q - .02, q + .02, .8, 1.6, 4.35, 5.3, c); }
    k.box(918, 205, 5, 4, 17, 19.6, '#8f8a80', { rot: .1 }); k.box(938, 190.5, 7, 3.6, 17, 19.2, '#8f8a80', { rot: .05 });
  },
};

const MOTOR = [[746.9, 166.9], [751.8, 123.9], [804.7, 95.2], [810.8, 96.7], [839.5, 109.6], [830.8, 159.6]];
const motor = {
  name: 'Motor Mart Garage', home: HOME, wide: true, clear: true, height: 28, outline: [MOTOR], error: [.15, .8, 3],
  build(k) {
    const c = '#cfc9ba', base = '#34322f', A = {}, T = 27, Y0 = 5, Y1 = 22.1;
    if (k.lod > 1) {
      const far = tidy(inset(MOTOR, -.5));
      k.prism(far, 0, Y0, { wall: base, glass: '#25282a', bay: 6.2, floor: Y0, win: [.8, .7] }, false);
      k.prism(far, Y0, Y1, { wall: c, glass: '#33424c', refl: .3, bay: 5.9, floor: 2.85, win: [.53, .72], recess: .5 }, false);
      k.prism(far, Y1, T, { wall: c, blank: true }, '#a09c93');
      k.box(803, 128, 8, 26, T, T + 4, '#b8b2a5', { rot: .17 });
      return;
    }
    k.prism(MOTOR, 0, T, (i, a, b) => ({ wall: k.lod > 1 ? c : '#54524c', finish: SURF.GRANITE, blank: true }), { floor: '#a09c93', wall: c, height: 1 });
    for (const f of edges(MOTOR)) {
      const L = f.L, end = L > 30 ? 6.6 : L > 12 ? 2 : 1.2, inner = L - 2 * end, n = Math.max(1, Math.round(inner / 5.9)), W = inner / n, D = .5;
      slab(k, f, 0, L, 0, D, Y1, T, c, A);
      slab(k, f, 0, L, 0, D + .02, 4.75, Y0 + .25, c, A);
      const strip = (s, w) => {
        for (let j = 0; j < 6; j++) {
          const y = Y0 + .4 + j * (Y1 - Y0 - .4) / 6, h = (Y1 - Y0 - .4) / 6;
          pane(k, f, s - w / 2, s + w / 2, y, y + h * .3, '#4a4f50', { d: .05, metal: true });
          glazed(k, f, s - w / 2, s + w / 2, y + h * .3, y + h, { cols: 4, rows: 3, frame: '#30373a', glass: '#33424c', refl: .35, recess: .03, win: [.88, .9] });
          if (!k.lod) disc(k, ...xyz(f, s, .08, y + h * .15), .22, f.n, '#6f7672', { seg: 8, metal: true });
        }
      };
      const pier = (s0, s1) => {
        slab(k, f, s0, s1, 0, D, Y0, Y1, c, A);
        if (k.lod) return;
        const m = Math.max(2, Math.round((s1 - s0) / .5));
        if (s1 - s0 < 4) for (let i = 1; i < m; i++) { const s = s0 + (s1 - s0) * i / m; slab(k, f, s - .06, s + .06, D, D + .07, Y0 + 1.6, Y1 - .5, '#dcd6c8', A); }
        slab(k, f, s0 - .05, s1 + .05, D, D + .1, Y1 - .35, Y1 - .05, '#dcd6c8', A);
      };
      const w = Math.min(3.1, W * .54);
      if (L > 30) {
        for (const s of [end * .52, L - end * .52]) {
          strip(s, 2.1);
          slab(k, f, s - 1.5, s - 1.05, D, D + .22, Y0 + .3, Y0 + 3.4, '#dcd6c8', A); slab(k, f, s + 1.05, s + 1.5, D, D + .22, Y0 + .3, Y0 + 3.4, '#dcd6c8', A);
          slab(k, f, s - 1.6, s + 1.6, D, D + .3, Y0 + 3.4, Y0 + 3.75, '#dcd6c8', A);
        }
        pier(0, end * .52 - 1.05); pier(end * .52 + 1.05, end + W / 2 - w / 2);
        pier(L - end * .52 + 1.05, L); pier(L - end - W / 2 + w / 2, L - end * .52 - 1.05);
        if (k.lod < 2) for (const s of [end * .52, L - end * .52]) {
          disc(k, ...xyz(f, s, D + .12, 24.4), 1.15, f.n, '#dcd6c8', { seg: 20, finish: 0 }); disc(k, ...xyz(f, s, D + .18, 24.4), .85, f.n, '#b3ac9b', { seg: 20 }); disc(k, ...xyz(f, s, D + .24, 24.4), .5, f.n, '#dcd6c8', { seg: 14 });
          for (const e of [-1, 1]) for (let q = 0; q < 4; q++) k.poly([xyz(f, s + e * .95, D + .1, 24.1 + q * .22), xyz(f, s + e * (2.9 - q * .28), D + .1, 25 + q * .16), xyz(f, s + e * (2.8 - q * .28), D + .1, 25.2 + q * .16), xyz(f, s + e * .95, D + .1, 24.28 + q * .22)], '#e3ddd0', 0, [f.n[0], 0, f.n[1]]);
        }
      } else { pier(0, end + W / 2 - w / 2); pier(L - end - W / 2 + w / 2, L); }
      for (let i = 0; i < n; i++) {
        const s = end + W * (i + .5);
        strip(s, w);
        if (i) pier(s - W + w / 2, s - w / 2);
        if (k.lod < 2) {
          pane(k, f, s - w * .48, s + w * .48, 23.2, 25, '#5b574e', { d: D + .02 });
          const m = k.lod ? 0 : 7;
          for (let j = 0; j < m; j++) for (const e of [-1, 1]) { const x = s - w * .48 + w * .96 * (j + .5) / m, g = w * .07; k.poly([xyz(f, x - e * g, D + .05, 23.2), xyz(f, x - e * g + .11, D + .05, 23.2), xyz(f, x + e * g + .11, D + .05, 25), xyz(f, x + e * g, D + .05, 25)], c, 0, [f.n[0], 0, f.n[1]]); }
          if (i) disc(k, ...xyz(f, s - W / 2, D + .1, 23), .32, f.n, '#dcd6c8', { seg: 12 });
        }
      }
      if (!k.lod) for (let y = 6.6; y < 26; y += 1.45) for (const [a, b] of y > 22.4 ? [[0, L]] : L > 30 ? [[0, end * .52 - 1.05], [L - end * .52 + 1.05, L]] : []) slab(k, f, a, b, D, D + .012, y, y + .03, '#a39d8f');
      slab(k, f, 0, L, 0, D + .15, 22.05, 22.35, c, A);
      dentils(k, f, .2, L - .2, 25.75, .28, D, D + .28, c, .55);
      slab(k, f, -.2, L + .2, -.5, D + .5, 26.05, 26.5, c, A); slab(k, f, -.4, L + .4, -.5, D + .75, 26.5, 26.95, c, A);
      if (k.lod < 2) for (let s = .6; s < L; s += 4.2) { slab(k, f, s - .28, s + .28, D - .1, D + .45, 26.95, 27.45, '#dcd6c8', A); slab(k, f, s - .16, s + .16, D, D + .35, 27.45, 27.85, '#dcd6c8', A); }
      const m = Math.max(1, Math.round(L / 6.2));
      slab(k, f, 0, L, 0, .55, 3.8, 4.8, '#2c2a28', { finish: SURF.GRANITE });
      for (let i = 0; i < m; i++) shop(k, f, L * i / m + .42, L * (i + 1) / m - .42, 4.8, { pier: base, frame: '#25282a', bg: '#2c2a28', d: .3, door: i % 3 === 1 ? .5 : null, cols: 3 });
      for (let i = 0; i <= m; i++) slab(k, f, Math.max(0, L * i / m - .42), Math.min(L, L * i / m + .42), 0, .55, 0, 3.8, base, { finish: SURF.GRANITE });
    }
    const stuart = pick(MOTOR, 789, 163), west = pick(MOTOR, 749, 145);
    blade(k, stuart, stuart.L * .83, 7, 21.5, 1.7, 'GARAGE', { bg: '#1c3d5c', edge: '#d3cdbf', thick: .4, gap: .6 });
    slab(k, stuart, stuart.L * .72, stuart.L * .8, .3, .62, 0, 3.8, '#15171a'); words(k, stuart, stuart.L * .76, 4.3, .58, 5.5, .7, 'PARKING', { fg: '#ffffff', bg: '#1c3d5c', glow: .6 });
    words(k, west, west.L * .8, 4.3, .58, 7, .75, "MAGGIANO'S", { fg: '#f3e6c8', bg: '#2a2320', font: '700 {}px Georgia, serif', glow: .6 });
    k.box(803, 128, 8, 26, T, T + 4, '#b8b2a5', { rot: .17 }); k.box(784, 130, 7, 6, T, T + 3.4, '#b8b2a5', { rot: .17 });
  },
};

const LOW = [[787.4, 185.7], [786.8, 242.8], [851.2, 243.9], [852.2, 186.5], [807.3, 185.8], [807.3, 182], [799.7, 181.9], [799.7, 185.8]];
const SLAB = [[851.2, 243.9], [852.2, 186.5], [870.5, 186.7], [869.6, 244.3]];
const SIDE = [[869.6, 244.3], [876.5, 244.4], [877.3, 186.8], [870.5, 186.7]];
const revere = {
  name: 'Revere Hotel', home: HOME, wide: true, clear: true, height: 84, outline: [LOW, SLAB, SIDE], error: [.2, 1, 3.5],
  build(k) {
    const pale = '#bdbab2', dark = '#33383b', C = { finish: SURF.CONCRETE }, T = 79.7, y0 = 28.7;
    const deck = (ring, h) => k.prism(ring, 0, h, { wall: k.lod > 1 ? '#7d7b75' : '#383a3b', finish: SURF.CONCRETE, blank: true }, { floor: '#8d8a83', wall: pale, height: 1, finish: SURF.CONCRETE });
    deck(LOW, 28.7); deck(SIDE, 28.7);
    k.prism(SLAB, 0, T, only([pick(SLAB, 851.7, 215), pick(SLAB, 870, 215)], { wall: '#5d6163', glass: '#36434b', refl: .4, bay: 3.85, floor: (T - y0) / 18, win: [.9, .8], recess: .1, bars: [1, 0], fit: true }, { wall: pale, blank: true }), { floor: '#9a978f', wall: pale, height: 1.4, finish: SURF.CONCRETE });
    for (const f of [pick(SLAB, 851.7, 215), pick(SLAB, 870, 215)]) {
      const n = 18, h = (T - y0) / n, m = 15;
      if (k.lod > 1) continue;
      for (let j = 0; j <= n; j++) { slab(k, f, 0, f.L, 0, 1.35, y0 + h * j - .14, y0 + h * j + .14, pale, { finish: SURF.CONCRETE, bottom: true }); if (j < n) slab(k, f, .2, f.L - .2, 1.22, 1.32, y0 + h * j + .14, y0 + h * j + 1.12, '#8f9294'); }
      for (let i = 0; i <= m; i++) slab(k, f, Math.max(0, f.L * i / m - .11), Math.min(f.L, f.L * i / m + .11), 0, 1.3, y0, T, pale, C);
    }
    for (const f of [pick(SLAB, 861, 186.6), pick(SLAB, 860, 244)]) {
      if (k.lod < 2) { for (let j = 1; j < 18; j++) slab(k, f, 0, f.L, 0, .03, y0 + (T - y0) * j / 18, y0 + (T - y0) * j / 18 + .06, '#8e8b83'); slab(k, f, f.L * .44, f.L * .56, 0, .06, 6.4, T - 1, '#4b5052'); for (let j = 1; j < 9; j++) slab(k, f, 0, f.L, 0, .03, 4 + 2.8 * j, 4.06 + 2.8 * j, '#8e8b83'); for (let j = -7; j < 18; j++) glazed(k, f, f.L * .45, f.L * .55, y0 + (T - y0) * j / 18 + .5, y0 + (T - y0) * j / 18 + 2.2, { d: .08, cols: 2 }); }
    }
    for (const [r, skip] of [[LOW, f => f.n[0] > .8 && f.a[0] > 840], [SIDE, f => f.n[0] < -.8]]) for (const f of edges(r)) {
      if (f.L < 2 || skip(f) || k.lod > 1) continue;
      for (let j = 0; j < 7; j++) { const y = 6.2 + j * 3.2; slab(k, f, 0, f.L, 0, .45, y, y + 1.35, pale, C); if (!k.lod) slab(k, f, 0, f.L, .45, .5, y + .08, y + .16, '#8e8b83'); }
      const m = Math.max(1, Math.round(f.L / 8));
      for (let i = 0; i <= m; i++) slab(k, f, Math.max(0, f.L * i / m - .35), Math.min(f.L, f.L * i / m + .35), 0, .62, 5.2, 28.7, '#aaa79f', C);
      slab(k, f, 0, f.L, 0, .7, 4.6, 5.4, '#6d6b66', C);
    }
    const s1 = pick(LOW, 830, 186), s0 = pick(LOW, 793, 186), jut = pick(LOW, 803, 182), n = pick(SLAB, 861, 186.6), e = pick(SIDE, 877, 215), n2 = pick(SIDE, 874, 186.7);
    const G = (f, a, b, o = {}) => shop(k, f, a, b, 4.6, { pier: '#4a4b4b', bg: '#2a2d2f', d: .1, ...o });
    const st = (f, step, o = {}) => { const m = Math.max(1, Math.round(f.L / step)); for (let i = 0; i < m; i++) { G(f, f.L * i / m + .3, f.L * (i + 1) / m - .3, { door: i % 3 === 1 ? .5 : null, ...o }); slab(k, f, f.L * i / m - (i ? .3 : 0), f.L * i / m + .3, 0, .45, 0, 4.6, '#77746e', C); } };
    st(s1, 7); st(s0, 6); st(n2, 6); st(e, 7);
    G(jut, .3, jut.L - .3, { name: 'PARKING', door: null });
    G(n, .4, n.L * .5 - .2, { name: 'REVERE HOTEL', bg: '#1d2226', fg: '#e9dfc8', font: '600 {}px Georgia, serif' });
    G(n, n.L * .5 + .2, n.L - .4, { name: "REBEL'S GUILD", bg: '#3a1f1a', fg: '#f0d9a8', door: .3, font: '700 {}px Georgia, serif' });
    slab(k, n, .6, n.L * .55, .4, 4.2, 3.75, 4.35, '#25292c', { metal: true, bottom: true });
    words(k, n, n.L * .29, 4.05, 4.22, 6.5, .46, 'REVERE HOTEL', { fg: '#f3ead4', font: '600 {}px Georgia, serif', glow: .9, size: .95 });
    const b = []; for (let q = 1; q < n.L * .55; q += 1.1) for (const d of [1.4, 2.8]) b.push([...xyz(n, q, d, 3.7), '#ffe0aa']); k.bulbs(b, .06, 1.6);
    k.box(861, 208, 7, 12, T, T + 4, '#a7a49c', { rot: 0 });
    k.box(818, 214, 18, 22, 28.7, 32.4, '#aaa79f'); k.box(840, 214, 9, 18, 28.7, 28.95, '#3e8fa8');
  },
};

const ONE = [[858.8, 93.1], [861.3, 137.9], [849.1, 138.8], [846.2, 159.6], [883, 158.5], [880.3, 95.8], [879, 74.1], [849.2, 68.1], [844.2, 90.5]];
const PATIO = [[858.8, 93.1], [844.2, 90.5], [849.1, 138.8], [861.3, 137.9]];
const oneCharles = {
  name: 'One Charles', home: HOME, wide: true, clear: true, height: 60, outline: [ONE, PATIO], error: [.2, 1, 3.5],
  build(k) {
    const T = 53.4, F = 3.12, y0 = 7.4, red = '#8c5344';
    const glass = { wall: '#a9bcc0', glass: '#4f7583', refl: .7, bay: 1.55, floor: F, win: [.93, .62], recess: .08, bars: [0, 0], metal: .5 };
    const brick = { wall: red, finish: SURF.BRICK, glass: '#3a4a54', refl: .45, bay: 3.9, floor: F, win: [.5, .62], recess: .25, bars: [1, 0] };
    const east = [pick(ONE, 881.6, 127), pick(ONE, 879.6, 85)], north = pick(ONE, 864, 71), south = pick(ONE, 865, 159), west = [pick(ONE, 860, 115), pick(ONE, 847.6, 149), pick(ONE, 846.7, 79)];
    k.prism(ONE, 0, y0, { wall: '#5b5650', finish: SURF.GRANITE, blank: true }, false);
    k.prism(ONE, y0, T, (i, a) => [...east, north].some(f => same(f.a, a)) ? glass : brick, false);
    k.prism(ONE, T, 56.5, { ...glass, floor: 3.1, bay: 2.2, win: [.95, .9] }, { floor: '#8f8c84', wall: '#c7bfae', height: .4 });
    k.prism(PATIO, 0, 8.3, { wall: '#5b5650', finish: SURF.GRANITE, glass: '#3a4a54', refl: .4, bay: 4, floor: 4.1, win: [.7, .6] }, { floor: '#8f8c84', wall: '#5b5650' });
    if (k.lod < 2) {
      const flare = [[0, 0], [1.7, .55], [1.7, .8], [0, .8]];
      k.sweep(ONE, 56.5, flare, '#c9c0ab');
      for (const f of [...east, north]) k.fins(f.a, f.b, y0, T, { every: 6.2, w: .3, out: .55, colour: '#b7c4c6', metal: true });
      const e = east[0];
      for (const q of [.28, .62]) for (let j = 1; j < 14; j++) { const s = e.L * q, y = y0 + F * j; slab(k, e, s - 2.4, s + 2.4, 0, 1.5, y - .12, y + .1, '#c8c9c4', { bottom: true }); slab(k, e, s - 2.4, s + 2.4, 1.44, 1.5, y + .1, y + 1.1, '#8fa9ae', { metal: true }); }
    }
    for (const f of [north, south]) {
      const a = f === north ? 0 : 0, b = f.L * .3;
      const A0 = f === north ? f.L - b : a, A1 = f === north ? f.L : b;
      slab(k, f, A0, A1, 0, .35, y0, T, red, { finish: SURF.BRICK });
      if (k.lod < 2) for (let j = 0; j < 14; j++) for (const q of [.28, .72]) { const s = A0 + (A1 - A0) * q; glazed(k, f, s - .95, s + .95, y0 + F * j + .75, y0 + F * j + 2.6, { cols: 2, d: .38, frame: '#d2d2cc', glass: '#3e4f5a' }); slab(k, f, s - 1.05, s + 1.05, .35, .5, y0 + F * j + .6, y0 + F * j + .75, '#c8bfac'); }
    }
    for (const f of [...east, north, south]) {
      if (k.lod < 2) { slab(k, f, 0, f.L, 0, .4, 6.8, 7.4, '#b9b09c', { finish: SURF.ASHLAR }); slab(k, f, 0, f.L, 0, .3, 4.6, 4.9, '#b9b09c', { finish: SURF.ASHLAR }); }
      const m = Math.max(1, Math.round(f.L / 5.6));
      for (let i = 0; i < m; i++) {
        const a = f.L * i / m + .35, b = f.L * (i + 1) / m - .35;
        shop(k, f, a, b, 4.6, { pier: '#4a4641', bg: '#35322e', d: .08, fascia: .8, door: i % 3 === 1 ? .5 : null });
        glazed(k, f, a + .2, b - .2, 5, 6.7, { cols: 3, frame: '#35322e' });
      }
    }
    const e = east[0];
    slab(k, e, e.L * .5 - 3.5, e.L * .5 + 3.5, 0, 3.2, 4.1, 4.6, '#3a3631', { metal: true, bottom: true });
    words(k, e, e.L * .5, 4.35, 3.22, 5, .4, 'ONE CHARLES', { fg: '#f0e5c8', font: '500 {}px Georgia, serif', glow: .8, size: .95 });
    words(k, south, south.L - 6, 4.2, .24, 4.6, .6, 'OSTRA', { fg: '#f4efe2', font: '500 {}px Georgia, serif', glow: .8 });
    k.box(870, 118, 8, 28, 56.5, 60, '#9d9a92', { rot: 0 });
  },
};

const FLUTE = [[747.7, 186.6], [746.6, 196.5], [747.3, 196.6], [746.5, 202.5], [783.8, 204.4], [784.6, 183.8]];
const flute = {
  name: '212 Stuart Street', home: HOME, wide: true, clear: true, height: 67, outline: [FLUTE], error: [.15, .8, 3],
  build(k) {
    const c = '#d6d2c7', T = 66.1, y0 = 6.2, blocks = [4, 4, 3, 4, 3], F = (T - y0) / 18;
    k.prism(FLUTE, 0, y0, { wall: '#3c4144', glass: '#46525a', refl: .35, bay: 3.2, floor: 6.2, win: [.94, .86], recess: .15, bars: [1, 1], metal: .6 }, false);
    k.prism(FLUTE, y0, T, k.lod > 1 ? { wall: c, glass: '#44545e', refl: .4, bay: 3.3, floor: F, win: [.5, .8] } : { wall: '#5d666b', glass: '#46596a', refl: .5, bay: 1.65, floor: F, win: [.94, .84], recess: .06, bars: [0, 0], metal: .5 }, { floor: '#96938b', wall: c, height: 1.3 });
    if (k.lod > 1) return;
    for (const f of edges(FLUTE)) {
      if (f.L < 5) continue;
      let y = y0, m = Math.round(f.L / 3.3), W = f.L / m;
      blocks.forEach((b, q) => {
        const y1 = y + F * b, sh = q % 2 ? .5 : 0;
        slab(k, f, 0, f.L, 0, .5, y1 - .32, y1 + .05, c, { finish: 0 });
        for (let i = 0; i <= m; i++) {
          const s = (i + sh) * W; if (s > f.L + .01) continue;
          const wide = .55 + .35 * ((i * 7 + q * 3) % 3) / 2, a = Math.max(0, s - wide), d = Math.min(f.L, s + wide), t = (a + d) / 2, seg = k.lod ? 2 : 5;
          for (let g = 0; g < seg; g++) {
            const u0 = a + (d - a) * g / seg, u1 = a + (d - a) * (g + 1) / seg, dep = u => .18 + .38 * ((u - t) / ((d - a) / 2)) ** 2, sl = dep(u1) - dep(u0), w = u1 - u0;
            k.poly([xyz(f, u0, dep(u0), y), xyz(f, u1, dep(u1), y), xyz(f, u1, dep(u1), y1 - .3), xyz(f, u0, dep(u0), y1 - .3)], c, 0, [f.n[0] * w - f.u[0] * sl, 0, f.n[1] * w - f.u[1] * sl]);
          }
          for (const [u, e] of [[a, -1], [d, 1]]) k.poly([xyz(f, u, 0, y), xyz(f, u, .56, y), xyz(f, u, .56, y1 - .3), xyz(f, u, 0, y1 - .3)], c, 0, [f.u[0] * e, 0, f.u[1] * e]);
        }
        y = y1;
      });
    }
    const st = pick(FLUTE, 766, 185);
    slab(k, st, 8, 15, 0, 2.2, 3.7, 4.1, '#d6d2c7', { finish: 0, bottom: true });
    words(k, st, 11.5, 4.6, .3, 4, .8, '212 STUART', { fg: '#ffffff', glow: .7, font: '500 {}px Arial, sans-serif' });
    doorway(k, st, 11.5, 2.4, 3);
  },
};

const PLAZA = [[648.2, 159.6], [641.5, 157.3], [639, 86.9], [674.9, 65.5], [773.6, 68.9], [779.6, 72.7], [779.1, 79.4], [777.4, 81.1], [693.5, 132.1]];
const WINGS = [[674.9, 65.5], [639, 86.9], [639.6, 103.2], [644.6, 103], [664.6, 91.7], [669.2, 99.7], [644.9, 113.4], [639.9, 113.6], [640.6, 130.9], [645.6, 130.7], [676.1, 112.5], [681.1, 120.7], [646, 141.6], [641, 141.8], [641.5, 157.3], [648.2, 159.6], [693.5, 132.1], [742, 102.6], [736.3, 93], [693.3, 113.3], [690.8, 109.2], [695.4, 106.5], [684.2, 88.2], [679.7, 90.9], [676.1, 85], [680.7, 82.3]];
const NORTHBAR = [[680.7, 82.3], [741.6, 84.4], [741.9, 67.8], [674.9, 65.5]];
const PROW = [[741.9, 67.8], [741.6, 84.4], [736.3, 93], [742, 102.6], [777.4, 81.1], [779.1, 79.4], [779.6, 72.7], [773.6, 68.9]];
const WELLS = [[[639.6, 103.2], [644.6, 103], [664.6, 91.7], [669.2, 99.7], [644.9, 113.4], [639.9, 113.6]], [[640.6, 130.9], [645.6, 130.7], [676.1, 112.5], [681.1, 120.7], [646, 141.6], [641, 141.8]], [[680.7, 82.3], [741.6, 84.4], [736.3, 93], [693.3, 113.3], [690.8, 109.2], [695.4, 106.5], [684.2, 88.2], [679.7, 90.9], [676.1, 85]]];
const parkPlaza = {
  name: 'Boston Park Plaza', home: HOME, wide: true, clear: true, height: 50, outline: [PLAZA], error: [.15, .8, 3],
  build(k) {
    const tan = '#a38d6c', stone = '#c5b99d', pale = '#c2b8a2', A = { finish: SURF.ASHLAR };
    const rooms = { wall: tan, finish: SURF.BRICK, glass: '#3c474f', refl: .35, bay: 3.35, floor: 3.4, win: [.34, .55], recess: .16, bars: [0, 1] };
    const office = { wall: pale, finish: SURF.ASHLAR, glass: '#35463f', refl: .4, bay: 3.2, floor: 3.35, win: [.52, .6], recess: .25, bars: [1, 1] };
    for (const [r, s] of [[WINGS, rooms], [NORTHBAR, rooms], [PROW, office]]) {
      k.prism(r, 0, 11, { wall: stone, finish: SURF.ASHLAR, blank: true }, false);
      k.prism(r, 11, 45.4, s, { floor: '#8a857a', wall: s.wall, height: 1.5, finish: s.finish });
    }
    for (const w of WELLS) k.prism(w, 0, 10, { wall: stone, finish: SURF.ASHLAR, blank: true }, { floor: '#7d7a72', wall: stone, height: .8 });
    const outer = (r, f) => { const [x, z] = f.at(f.L / 2, 1.5), P = PLAZA; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return !c; };
    for (const r of [WINGS, NORTHBAR, PROW]) for (const f of edges(r)) {
      if (!outer(r, f)) continue;
      const L = f.L, hotel = r !== PROW, n = Math.max(1, Math.round(L / 3.35)), W = L / n;
      if (k.lod > 1) { k.wall(f.at(0, .1), f.at(L, .1), 0, 10.8, { wall: stone, finish: SURF.ASHLAR, glass: '#2c3230', bay: 6.7, floor: 5.4, win: [.6, .66], recess: .3 }); slab(k, f, 0, L, 0, .6, 45, 46.9, stone, A); continue; }
      slab(k, f, 0, L, 0, .3, 4.5, 5, stone, A);
      slab(k, f, 0, L, 0, .3, 10.55, 11.2, stone, A);
      slab(k, f, 0, L, 0, .2, 38.1, 38.5, stone, A);
      course(k, f, 45.5, PROFILE.cornice, stone, A);
      dentils(k, f, .1, L - .1, 44.55, .32, .05, .4, stone, .75);
      if (!k.lod) for (let y = 5.6; y < 10.4; y += .62) slab(k, f, 0, L, 0, .025, y, y + .05, '#8f8570');
      if (L < 3) continue;
      const shops = Math.max(1, Math.round(L / 6.7));
      for (let i = 0; i < shops; i++) shop(k, f, L * i / shops + .4, L * (i + 1) / shops - .4, 4.5, { pier: '#77705f', bg: hotel && i % 4 === 1 ? '#7e1a22' : '#2c3230', frame: '#33302a', door: i % 2 ? .5 : null, fascia: .85 });
      for (let i = 0; i < n; i++) {
        const s = W * (i + .5), lone = L < 9 || !hotel;
        if (hotel ? i % 2 === (n % 2 ? 0 : 1) || lone : true) {
          const w = hotel ? 1.7 : 1.5;
          glazed(k, f, s - w / 2, s + w / 2, 5.7, 9, { cols: 2, rows: 3, frame: hotel ? '#e2dccb' : '#31483f', glass: '#35424a' });
          if (hotel) { awning(k, f, s - 1.05, s + 1.05, 9.1, { colour: '#99212b', out: 1, drop: .95, round: k.lod < 1 }); }
          else if (k.lod < 2) slab(k, f, s - 1, s + 1, 0, .22, 9.1, 9.4, stone, A);
        }
        if (hotel && k.lod < 2) {
          slab(k, f, s - .95, s + .95, 0, .16, 11.55, 11.75, stone, A); slab(k, f, s - .95, s - .72, 0, .16, 11.75, 14, stone, A); slab(k, f, s + .72, s + .95, 0, .16, 11.75, 14, stone, A); slab(k, f, s - .95, s + .95, 0, .24, 14, 14.35, stone, A);
          if (!k.lod) disc(k, ...xyz(f, s, .2, 14.6), .34, f.n, stone, { seg: 8 });
        }
      }
    }
    const main = pick(NORTHBAR, 708, 66.6);
    slab(k, main, main.L * .5 - 6, main.L * .5 + 6, .1, 3.6, 4, 4.75, '#7e1a22', { bottom: true });
    slab(k, main, main.L * .5 - 6.1, main.L * .5 + 6.1, .1, 3.7, 4.75, 4.9, '#c9ab66', { metal: true });
    words(k, main, main.L * .5, 4.38, 3.63, 9, .55, 'BOSTON PARK PLAZA', { fg: '#f3e2b5', font: '600 {}px Georgia, serif', glow: .8, size: .95 });
    for (const q of [-2.6, 0, 2.6]) doorway(k, main, main.L * .5 + q, 2, 2.9, { frame: '#9a7d45', glass: '#6a5738', d: .24 });
    k.box(716, 76, 12, 6, 45.4, 49.6, '#9a8d74', { rot: .03 }); k.box(760, 81, 9, 7, 45.4, 49.4, '#a69e8c', { rot: -.5 });
  },
};

const TOWER = [[612, 210.2], [616.2, 207.4], [621.3, 210], [621.5, 215.2], [617, 218], [612, 215.6]];
const HEAD = [[619.9, 214], [621, 245], [619.1, 244.7], [602.8, 218.2], [612, 212.6]];
const DRILL = [[549.4, 250.6], [565.8, 277.1], [619.1, 244.7], [602.8, 218.2]];
const armory = {
  name: 'First Corps of Cadets Armory', home: HOME, wide: true, clear: true, height: 34, outline: [TOWER, HEAD, DRILL, circle(599.2, 219.6, 3, 10), rect(620.6, 238, 3, 16)], error: [.12, .7, 2.8],
  build(k) {
    const g = '#a1988a', trim = '#b8b0a2', G = { finish: SURF.ASHLAR }, rock = { wall: g, finish: SURF.ASHLAR, blank: true };
    const flat = { floor: '#6e6a63', wall: g, height: .9, finish: SURF.ASHLAR };
    k.prism(HEAD, 0, 18.6, rock, flat);
    k.prism(TOWER, 0, 23, rock, false);
    const wide = inset(TOWER, -.95);
    k.loft(tidy(TOWER), 23, wide, 26.4, g, SURF.ASHLAR);
    k.prism(wide, 26.4, 31.6, rock, flat);
    crenels(k, wide, 31.6, 1.5, g, { every: 1.35 });
    if (k.lod < 2) { k.sweep(TOWER, 6.6, PROFILE.band, trim, G); k.sweep(TOWER, 22.8, PROFILE.band, trim, G); k.sweep(wide, 26.4, PROFILE.band, trim, G); k.sweep(wide, 30.8, PROFILE.band, trim, G); }
    for (const f of edges(TOWER)) {
      const s = f.L / 2, [x, z] = f.at(s, 1);
      if (Math.hypot(x - 611, z - 224) < 9) continue;
      lancet(k, f, s, 3.6, .85, 1.7, { arch: false, trim }); lancet(k, f, s, 8, 1.15, 2.7, { arch: false, trim });
      lancet(k, f, s, 12.8, 1.2, 3.4, { trim }); lancet(k, f, s, 17.3, 1.2, 2.3, { trim });
      for (const e of [-1, 1]) lancet(k, f, s + e * .75, 20.7, .85, 1.35, { arch: false, trim });
    }
    for (const f of edges(wide)) if (k.lod < 2) for (const q of [.2, .4, .6, .8]) { slab(k, f, f.L * q - .22, f.L * q + .22, .01, .05, 27, 29.6, '#23282c'); slab(k, f, f.L * q - .42, f.L * q - .26, 0, .16, 26.8, 29.9, trim, G); slab(k, f, f.L * q + .26, f.L * q + .42, 0, .16, 26.8, 29.9, trim, G); }
    const [cx, cz] = [619.6, 211.4];
    k.cyl(cx, cz, 1, 1.05, 30.2, 34.4, g, { seg: 12, finish: SURF.ASHLAR }); k.cyl(cx, cz, .16, .07, 34.4, 50, '#d8d6cf', { seg: 8, metal: true });
    k.dome(cx, cz, .16, 50, .3, '#c9a24a', { seg: 8, rings: 3, metal: true });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if (k.lod < 2) {
      const col = i < 3 && j > 1 ? '#2c3a66' : j % 2 ? '#e3dfd6' : '#a3323a', x0 = cx - .1 - i * .75, x1 = x0 - .75, w = q => Math.sin(q * .9) * .22;
      for (const e of [-1, 1]) k.poly([[x0, 45.6 + j * .72, cz + w(i) + e * .01], [x1, 45.6 + j * .72 - .05, cz + w(i + 1) + e * .01], [x1, 46.32 + j * .72 - .05, cz + w(i + 1) + e * .01], [x0, 46.32 + j * .72, cz + w(i) + e * .01]], col, 0, [0, 0, e]);
    }
    const arl = pick(HEAD, 620.5, 230), L = arl.L;
    crenels(k, HEAD, 18.6, 1.3, g, { every: 1.5, skip: f => f.n[0] < 0 });
    slab(k, arl, 0, L, 0, .3, 0, 1, trim, G); slab(k, arl, 0, L, 0, .2, 5.9, 6.25, trim, G); slab(k, arl, 0, L, 0, .28, 17.9, 18.3, trim, G);
    const reach = L - 6;
    for (let i = 0; i < 9; i++) lancet(k, arl, 5 + (reach - 5) * (i + .5) / 9, 14.4, 1.25, 2.7, { trim, band: .42 });
    for (let i = 0; i < 4; i++) { const s = 7.5 + (reach - 9) * i / 3; lancet(k, arl, s, 10, 1.3, 3.2, { trim, band: .6 }); lancet(k, arl, s, 6.9, 1.1, 2.2, { arch: false, trim }); lancet(k, arl, s, 3.2, 1, 1.8, { arch: false, trim }); }
    for (const [s, r] of [[1.4, 1.35], [L - 1, 1.5]]) {
      const [x, z] = arl.at(s, .5);
      k.cyl(x, z, .3, r, 10.6, 13, g, { seg: 12, finish: SURF.ASHLAR, cap: false }); k.cyl(x, z, r, r, 13, 20.4, g, { seg: 14, finish: SURF.ASHLAR }); k.cyl(x, z, r + .22, r + .22, 19.3, 20.5, trim, { seg: 14, finish: SURF.ASHLAR });
      crenels(k, circle(x, z, r + .2, 10), 20.5, .9, g, { every: 1.2, thick: .35 });
    }
    slab(k, arl, L * .4 - 3, L * .4 + 3, .05, .5, 0, 3.4, '#1f2022');
    slab(k, arl, L * .4 - 3.2, L * .4 + 3.2, .1, 2.8, 3.1, 3.55, '#17181a', { bottom: true }); awning(k, arl, L * .4 - 3.2, L * .4 + 3.2, 4.3, { out: 2.8, drop: .8, colour: '#17181a' });
    doorway(k, arl, L * .4, 2.4, 2.8, { frame: '#6d5a36', glass: '#5a4a30', d: .55 });
    words(k, arl, L * .4, 3.33, 2.83, 5, .36, 'THE CASTLE AT PARK PLAZA', { fg: '#e8d9ae', font: '600 {}px Georgia, serif', glow: .5, size: .95 });

    k.prism(DRILL, 0, 8, rock, false);
    k.pitched(DRILL, 8, 14.5, '#5c6064', { gable: g, gableFinish: SURF.ASHLAR, eaves: .4 });
    for (const f of edges(DRILL)) {
      const [x, z] = f.at(f.L / 2, 2);
      if (Math.hypot(x - 612, z - 230) < 9) continue;
      const n = Math.round(f.L / 6.2);
      slab(k, f, 0, f.L, 0, .25, 0, 1, trim, G); slab(k, f, 0, f.L, 0, .22, 7.3, 7.7, trim, G);
      for (let i = 0; i < n; i++) { const s = f.L * (i + .5) / n; for (const e of [-1, 1]) lancet(k, f, s + e * .95, 2.6, 1.15, 2.9, { trim, band: .45 }); if (i) { slab(k, f, f.L * i / n - .5, f.L * i / n + .5, 0, .75, 0, 5.4, g, G); slab(k, f, f.L * i / n - .45, f.L * i / n + .45, 0, .45, 5.4, 7.3, g, G); } }
      if (k.lod < 2 && f.n[1] < 0 && f.L > 40) crenels(k, [f.a, f.b, inset([f.a, f.b, f.at(f.L / 2, -20)], .1)[2]], 7.9, .9, g, { every: 1.6, skip: q => q.L < 40 });
    }
    for (const [x, z, r] of [[599, 219.4, 2.9], [557.5, 245.5, 2.6]]) {
      k.cyl(x, z, r, r, 0, 9.4, g, { seg: 16, finish: SURF.ASHLAR }); k.cyl(x, z, r + .25, r + .25, 8.7, 9.6, trim, { seg: 16, finish: SURF.ASHLAR });
      k.cyl(x, z, r + .3, .05, 9.6, 14.2, '#6f9a88', { seg: 16, finish: SURF.COPPER, cap: false });
      if (k.lod < 2) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, p = [x + Math.cos(a) * r, z + Math.sin(a) * r], t = [-Math.sin(a), Math.cos(a)], f = front([p[0] + t[0] * .5, p[1] + t[1] * .5], [p[0] - t[0] * .5, p[1] - t[1] * .5]), g2 = f.n[0] * Math.cos(a) + f.n[1] * Math.sin(a) > 0 ? f : front(f.b, f.a); lancet(k, g2, .5, 6, .6, 1.7, { arch: false, trim }); }
    }
  },
};

const SHELL = [[-129.6, 362.1], [-140, 363.1], [-140.2, 364.3], [-149.6, 359.7], [-150.6, 361.8], [-139.2, 395.2], [-119.3, 461.3], [-116.2, 462.6], [-111.2, 477.5], [-99, 473.4], [-97.7, 470.4], [-91.3, 468.3], [-88.3, 469.9], [-66, 462.4], [-59, 460.8], [-51.1, 460.2], [-25.8, 461.5], [-24.9, 460.7], [-16.7, 461.4], [-14.9, 459.8], [1.9, 461.1], [3.5, 462], [28.4, 463.6], [30.9, 461.4], [35, 460.8], [39, 439.3], [31.9, 438.7], [3.6, 434.7], [-24.4, 431.3], [-23.9, 409.5], [-43.6, 407.8], [-45, 439.5], [-59.5, 439.8], [-74.3, 443.4], [-89.4, 399.8], [-92.1, 391.9], [-116.8, 399.6]];
const FOOT = [[-129.6, 362.1], [-140, 363.1], [-150.6, 361.8], [-139.2, 395.2], [-111.2, 477.5], [-88.3, 469.9], [-66, 462.4], [-51.1, 460.2], [-16.7, 461.2], [3.5, 462], [28.4, 463.6], [35, 460.8], [39, 439.3], [3.6, 434.7], [-24.4, 431.3], [-23.9, 409.5], [-43.6, 407.8], [-45, 439.5], [-59.5, 439.8], [-74.3, 443.4], [-89.4, 399.8], [-92.1, 391.9], [-116.8, 399.6]];
const ATRIUM = [[-92.1, 391.9], [-89.4, 399.8], [-74.3, 443.4], [-59.5, 439.8], [-45, 439.5], [-43.6, 407.8], [-82.6, 405.6], [-82.1, 392.5]];
const TENANTS = [['CVS pharmacy', 927, 147, '#c8161d', '#f0eee8'], ['7-ELEVEN', 956, 150, '#ffffff', '#0f7a45'], ["DUNKIN'", 975, 152, '#f26a1b', '#f5f1ea'], ['URGENT CARE', 986, 156, '#ffffff', '#1f6d78'], ['THE HALAL GUYS', 993, 158, '#ffd12e', '#b3141c'], ["DAVE'S HOT CHICKEN", 1002, 161, '#ffffff', '#1a1a1a'], ["P.F. CHANG'S", 901, 37, '#f0d9a8', '#2a1c18'], ['CHIPOTLE', 911, 83, '#ffffff', '#6d2a1a']];
const transport = {
  name: 'State Transportation Building', home: 'common', wide: true, clear: true, height: 32, outline: [SHELL, ATRIUM, rect(-133, 416, 3, 4)], error: [.18, .9, 3.5],
  build(k) {
    const red = '#9a5a45', B = { finish: SURF.BRICK }, T = 28.6, y0 = 5.2, F = (T - y0) / 7;
    const upper = { wall: red, finish: SURF.BRICK, glass: '#353d42', refl: .3, bay: 5.2, floor: F, win: [.78, .44], recess: .4, bars: [3, 0] };
    const outward = f => { const [x, z] = f.at(f.L / 2, 2); let c = false; const P = ATRIUM; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return !c; };
    const back = inset(FOOT, 2.4);
    k.prism(back, 0, y0, { wall: '#6b4336', finish: SURF.BRICK, blank: true }, false);
    k.cap(SHELL, y0, '#8d8378', 0, true);
    k.prism(SHELL, y0, T, upper, false);
    const top = inset(FOOT, 1.6);
    k.prism(top, T, 31.4, { wall: red, finish: SURF.BRICK, glass: '#353d42', refl: .3, bay: 2.6, floor: 2.8, win: [.42, .5], recess: .3, bars: [0, 0] }, { floor: '#c4c0b7', wall: red, height: .9, finish: SURF.BRICK });
    k.cap(SHELL, T, '#a8a299');
    k.prism(ATRIUM, 0, 14.6, { wall: red, finish: SURF.BRICK, glass: '#4a5a60', refl: .4, bay: 3, floor: 3.6, win: [.8, .7] }, '#7f9296');
    const spots = TENANTS.map(([n, x, z, fg, bg]) => { const p = convert('backbay', 'common', x, z); return { n, p, fg, bg }; });
    const fronts = edges(back), used = new Map();
    for (const t of spots) {
      const f = fronts.filter(f => f.L > 7 && outward(f)).map(f => { const s = Math.max(4, Math.min(f.L - 4, (t.p[0] - f.a[0]) * f.u[0] + (t.p[1] - f.a[1]) * f.u[1])), q = f.at(s); return { f, s, d: Math.hypot(q[0] - t.p[0], q[1] - t.p[1]) }; }).sort((a, b) => a.d - b.d)[0];
      if (f && f.d < 16) used.set(t, f);
    }
    for (const f of fronts) {
      if (k.lod > 1 || f.L < 3 || !outward(f)) continue;
      const m = Math.max(1, Math.round(f.L / 6.4)), W = f.L / m, names = [...used].filter(([, q]) => q.f.a === f.a), taken = new Map();
      for (const [t, q] of names) { let i = Math.min(m - 1, Math.max(0, Math.floor(q.s / W))); while (taken.has(i) && i < m - 1) i++; if (!taken.has(i)) taken.set(i, t); }
      for (let i = 0; i < m; i++) { const t = taken.get(i); shop(k, f, W * i + .3, W * (i + 1) - .3, 4.7, { pier: '#6b4336', finish: SURF.BRICK, bg: t ? t.bg : '#33302d', fg: t ? t.fg : '#ffffff', name: t ? t.n : '', door: t || i % 2 ? .5 : null, fascia: .9, glow: .7 }); }
    }
    for (const f of edges(FOOT)) {
      if (k.lod > 1 || f.L < 3 || !outward(f)) continue;
      const m = Math.max(1, Math.round(f.L / 6.4));
      for (let i = 0; i <= m; i++) { const s = Math.min(f.L - .5, Math.max(.5, f.L * i / m)); slab(k, f, s - .5, s + .5, -1.1, -.05, 0, y0, red, B); if (k.lod < 2) slab(k, f, s - .58, s + .58, -1.18, .03, 0, .5, '#77706a', { finish: SURF.GRANITE }); }
    }
    for (const f of edges(SHELL)) {
      if (!outward(f) || k.lod > 1) continue;
      slab(k, f, 0, f.L, 0, .18, y0 - .1, y0 + .75, red, B); slab(k, f, -.05, f.L + .05, -.3, .18, T - .7, T + .75, red, B); slab(k, f, -.05, f.L + .05, -.35, .24, T + .75, T + .92, '#b7a593');
      for (let j = 1; j < 7; j++) slab(k, f, 0, f.L, 0, .13, y0 + F * j - .28, y0 + F * j + .5, red, B);
      if (!k.lod) for (let j = 1; j < 7; j++) slab(k, f, 0, f.L, 0, .17, y0 + F * j + .5, y0 + F * j + .6, '#b7a593');
    }
    const stu = edges(SHELL).filter(f => f.L > 20 && f.n[1] > .9)[0];
    if (stu) words(k, stu, stu.L / 2, y0 + .32, .2, 13, .55, 'STATE TRANSPORTATION BUILDING', { fg: '#ece4d2', glow: .15, font: '600 {}px Arial, sans-serif', size: .95 });
    for (const [x, z, w, d] of [[-105, 430, 12, 8], [-10, 445, 18, 7], [-60, 450, 14, 5]]) k.box(x, z, w, d, 31.4, 34, '#a9a49a', { rot: x < -90 ? -.35 : .07 });
  },
};

export const parkSquare = grounded([law, motor, revere, oneCharles, flute, parkPlaza, armory, transport]);
