import { SURF, beam, rect as plot, rng, disc } from './kit.js';
import { front, xyz } from './theatres-parts.js';
import { Signs, paint, facing, along, rect, rim } from './northend-parts.js';
import { Glasshouse, lamplit, rgb } from './glasshouse.js';
import './market-letters.js';

const O = [87.05, -33.65], END = [250.2, -54.2], LONG = Math.hypot(END[0] - O[0], END[1] - O[1]), U = [(END[0] - O[0]) / LONG, (END[1] - O[1]) / LONG], V = [-U[1], U[0]], TURN = Math.atan2(U[1], U[0]);
const at = (s, d) => [O[0] + U[0] * s + V[0] * d, O[1] + U[1] * s + V[1] * d];
const WALL = 8.42, IRON = '#26292c', STEEL = '#3a3f43', GOLD = '#d3a945', GRANITE = '#a9a69e', SLAB = '#a3a199', SETT = '#77756f', WOOD = '#8a5e3c', CASTGREEN = '#1f4a3a';
const SIDES = [
  { sign: 1, runs: [[20, 39, 10, 1], [39, 71, 7.4], [71, 94, 9.7, 2], [94, 125.3, 7.8], [125.3, 146, 10, 1]], names: ['BOSTON CAMPUS GEAR', 'BOSTON KIDS', 'STITCH BY STITCH', 'DESTINATION BOSTON', 'SEA BOSTON USA', 'SOCK IT TO ME', 'NEW ENGLAND SPORTSWEAR'] },
  { sign: -1, runs: [[18.6, 38.4, 9.6, 1], [38.4, 71, 7], [71, 94, 8.4, 2], [94, 125.5, 7], [125.5, 146, 9.8, 1]], names: ['A HAT FOR EVERY HEAD', 'BOSTON LOGOS', 'MUSICALLY YOURS', 'ILLUSIONS', 'STAR JEWELRY', 'FOREVER LEAF'] },
];
const HIGH = 6.12, POST = 3.1;
const LOW = r => r[3] === 2 ? 4.55 : r[3] ? 3.35 : 3.75;
const runBays = r => Math.max(2, Math.round((r[1] - r[0]) / POST));
const open = (i, n) => i % 3 === 1 || n < 4 && i === 0;
const CARTS = SIDES.flatMap(side => side.runs.flatMap(r => {
  const n = Math.floor((r[1] - r[0] - 2) / 5.3);
  return Array.from({ length: n }, (_, i) => ({ s: r[0] + 1 + (i + .5) * (r[1] - r[0] - 2) / n, d: side.sign * (WALL + r[2] * .56), side: side.sign }));
}));
const ringOf = (s, d, w, h) => { const p = at(s, d), q = plot(p[0], p[1], w, h, TURN); return [...q, q[0]]; };

const TREES = [[106, -14], [114, -16], [121, -17], [128, -17], [141, -19], [149, -20], [158, -21], [188, -25], [195, -26], [238, -31], [246, -32]];
const PLANT = [[106.3, -7.8], [115, -9], [142.3, -13], [150.4, -14.2], [159.3, -15.2], [188.6, -19], [196, -20], [239, -25], [247.2, -26], [99.5, -58.8], [114, -60.8], [186.5, -70], [207, -72.4], [234.5, -67.6], [241.6, -69.2], [90.6, -49.4]];
const BLOCKS = [[78.6, -29.4, 1.45], [78.1, -24.6, 1.45], [77.6, -19.8, 1.45], [86.6, -52.4, TURN], [166, -9.6, TURN], [178, -11.3, TURN], [203, -14.6, TURN], [230, -18.2, TURN], [126, -62.4, TURN], [147, -65.4, TURN], [218, -74, TURN]];
const LAMPS = [[89.5, -7.6], [82.5, -44.8], [111.5, -11.6], [132.5, -9.2], [154.6, -12.2], [176.6, -14.6], [199.6, -17.4], [224.6, -20.8], [243.4, -21.4], [104.6, -61.6], [122, -60.6], [142, -63.2], [164, -66], [180, -68], [200, -70.6], [227, -73.6], [251, -62]];
const INFO = [170.95, -15.75];
const TENT = [98.7, -19.6];
const KIOSK = [99.6, -10.4];

const cartSign = (text, col) => (c, W, H) => { rect(c, 0, 0, W, H, col); rim(c, W, H, '#f2e6c8', H * .06, H * .08); paint(c, 'fira', text, W / 2, H / 2, H * .5, W * .84, '#f6eed8'); };

function canopies(k) {
  const near = k.lod === 0 && !k.mobile, close = k.lod === 0, mid = k.lod < 2, G = new Glasshouse(k, .9), S = new Signs(k), rand = rng(1826);
  S.near = near;
  for (const side of SIDES) {
    const f = side.sign > 0 ? front(at(0, WALL), at(LONG, WALL)) : front(at(LONG, -WALL), at(0, -WALL)), n3 = [f.n[0], 0, f.n[1]], u3 = [f.u[0], 0, f.u[1]];
    side.runs.forEach((r, q) => {
      const [a, b] = side.sign > 0 ? [r[0], r[1]] : [LONG - r[1], LONG - r[0]], deep = r[2], low = LOW(r), P = (s, d, y) => xyz(f, s, d, y), n = runBays(r), w = (b - a) / n;
      const y = d => HIGH + (low - HIGH) * d / deep, bar = (p, z, t, col = IRON) => beam(k, p, z, t, col, { metal: true });
      const box = (s0, s1, d0, d1, y0, y1, col = IRON, metal = true) => { const c = f.at((s0 + s1) / 2, (d0 + d1) / 2); k.box(c[0], c[1], s1 - s0, d1 - d0, y0, y1, col, { rot: f.rot, metal, bottom: true }); };
      if (!mid) k.poly([P(a, 0, HIGH), P(b, 0, HIGH), P(b, deep, low), P(a, deep, low)], '#7f9298', 0, [n3[0], 3, n3[2]], true);
      else G.pane([P(a, 0, HIGH), P(b, 0, HIGH), P(b, deep, low), P(a, deep, low)], 'roof');
      box(a, b, deep - .12, deep + .14, low - .42, low + .06);
      box(a, b, .02, .16, HIGH - .14, HIGH + .1);
      const count = near ? n * 2 : n;
      if (mid) for (let i = 0; i <= count; i++) { const s = a + (b - a) * i / count; bar(P(s, .05, HIGH + .04), P(s, deep, low + .04), i % 2 && near ? .07 : .13, STEEL); }
      if (close) for (let d = 1.9; d < deep - .6; d += 1.9) bar(P(a, d, y(d) + .05), P(b, d, y(d) + .05), .05, STEEL);
      for (let i = 0; i <= n; i++) if (mid) box(a + i * w - .08, a + i * w + .08, deep - .08, deep + .08, 0, low - .4, STEEL);
      if (mid) for (let i = 0; i < n; i++) {
        const s0 = a + i * w, s1 = s0 + w, gap = open(i, n);
        G.pane([P(s0, deep, gap ? 2.45 : .45), P(s1, deep, gap ? 2.45 : .45), P(s1, deep, low - .4), P(s0, deep, low - .4)], 'clear');
        box(s0, s1, deep - .05, deep + .06, 2.38, 2.52);
        if (!gap) {
          box(s0, s1, deep - .07, deep + .07, 0, .45, '#2e3a38', false);
          if (near) for (const t of [1 / 3, 2 / 3]) box(s0 + w * t - .025, s0 + w * t + .025, deep - .03, deep + .04, .45, low - .4);
        } else if (near) for (const e of [s0 + .16, s1 - .16]) box(e - .05, e + .05, deep, deep + 1.0, .1, 2.35);
      }
      const shut = [q === 0 || side.runs[q - 1][2] < deep, q === side.runs.length - 1 || side.runs[q + 1][2] < deep], ends = side.sign > 0 ? [[a, shut[0], q ? side.runs[q - 1] : null], [b, shut[1], side.runs[q + 1]]] : [[b, shut[0], q ? side.runs[q - 1] : null], [a, shut[1], side.runs[q + 1]]];
      if (mid) for (const [s, on, next] of ends) if (on) {
        const d0 = next ? next[2] : 0;
        G.pane([P(s, d0, .1), P(s, deep, .1), P(s, deep, low), P(s, d0, y(d0))], 'clear');
        if (close) for (let d = d0 + (deep - d0) / 3; d < deep - .1; d += (deep - d0) / 3) bar(P(s, d, 0), P(s, d, y(d)), .08, STEEL);
      }
      if (mid) G.room([P(a, deep - .15, .03), P(b, deep - .15, .03), P(b, .3, .03), P(a, .3, .03)], rgb(k.T, '#66544a'));
      if (close) {
        const m = Math.max(1, Math.floor((b - a) / 13));
        for (let i = 0; i < m; i++) S.words(facing(f, a + (i + .5) * (b - a) / m, low - .17, deep + .14), 'fira', side.names[(q * 2 + i) % side.names.length], { h: .22, w: 5.2, depth: .03, col: '#f1ead8', lit: .8 });
      }
      if (near) k.bulbs(Array.from({ length: n * 2 }, (_, i) => { const p = f.at(a + (i + .5) * w / 2, deep * .5); return [p[0], y(deep * .5) - .35, p[1], '#ffd9a0']; }), .08, 1.9);
      if (r[3] === 1 && close) for (let i = 0; i < Math.floor((b - a) / 3.1); i++) {
        const s = a + 1.6 + i * 3.1, c = f.at(s, 1.6);
        k.cyl(c[0], c[1], .42, .42, .7, .75, WOOD, { seg: 10 });
        k.cyl(c[0], c[1], .04, .04, 0, .7, IRON, { seg: 5 });
        for (const e of [-.8, .8]) { box(s + e - .19, s + e + .19, 1.41, 1.79, .44, .48, '#6a5a4a', false); box(s + e - .025, s + e + .025, 1.575, 1.625, 0, .44, IRON); };
      }
    });
  }

  const cloth = ['#8c2f2b', '#23506e', '#2f5d43', '#a56a25', '#5a3560', '#b8a37a'], goods = ['#c94f4f', '#e2b24d', '#3f77a8', '#5d9a6a', '#e9e2d2', '#8a5aa0', '#2b2d31', '#d98c4a'], names = ['HATS', 'BOSTON', 'JEWELRY', 'SOCKS', 'GIFTS', 'TOYS', 'ART', 'LEATHER'];
  if (mid) CARTS.forEach((c, i) => {
    if (!near && i % 2) return;
    const [x, z] = at(c.s, c.d), p = (a, b) => [x + U[0] * a + V[0] * b, z + U[1] * a + V[1] * b], col = cloth[i % cloth.length];
    const part = (a, b, w, d, y0, y1, colour, o = {}) => { const q = p(a, b); k.box(q[0], q[1], w, d, y0, y1, colour, { rot: TURN, ...o }); };
    part(0, 0, 2.5, 1.15, .5, .96, i % 3 ? WOOD : '#6b2a24', { bottom: true });
    if (!close) return part(0, 0, 2.7, 1.5, 2.25, 2.5, col, { bottom: true });
    for (const a of [-1.15, 1.15]) for (const b of [-.5, .5]) part(a, b, .07, .07, .96, 2.3, '#5c3d27');
    const e = [[-1.45, -.8], [1.45, -.8], [1.45, .8], [-1.45, .8]].map(v => p(...v)), top = [p(-1.1, 0), p(1.1, 0)], y0 = 2.22, y1 = 2.72, roof = (pts, m) => { k.poly(pts, col, 0, m); k.poly(pts, '#3a2c22', 0, m.map(v => -v)); };
    roof([[e[0][0], y0, e[0][1]], [e[1][0], y0, e[1][1]], [top[1][0], y1, top[1][1]], [top[0][0], y1, top[0][1]]], [-V[0] * .5, 1, -V[1] * .5]);
    roof([[e[3][0], y0, e[3][1]], [e[2][0], y0, e[2][1]], [top[1][0], y1, top[1][1]], [top[0][0], y1, top[0][1]]], [V[0] * .5, 1, V[1] * .5]);
    roof([[e[1][0], y0, e[1][1]], [e[2][0], y0, e[2][1]], [top[1][0], y1, top[1][1]]], [U[0], 1, U[1]]);
    roof([[e[0][0], y0, e[0][1]], [e[3][0], y0, e[3][1]], [top[0][0], y1, top[0][1]]], [-U[0], 1, -U[1]]);
    for (const b of [-.6, .6]) for (const a of [-.72, .72]) {
      const q = p(a, b), out = [V[0] * Math.sign(b), V[1] * Math.sign(b)];
      disc(k, q[0], .44, q[1], .44, out, '#7b2d22', { seg: 14 });
      if (near) { disc(k, q[0] + out[0] * .012, .44, q[1] + out[1] * .012, .36, out, '#2c221b', { seg: 14 }); for (let j = 0; j < 4; j++) { const t = j / 4 * Math.PI, h = [U[0] * Math.cos(t) * .38, Math.sin(t) * .38, U[1] * Math.cos(t) * .38], o = .025; beam(k, [q[0] + out[0] * o - h[0], .44 - h[1], q[1] + out[1] * o - h[2]], [q[0] + out[0] * o + h[0], .44 + h[1], q[1] + out[1] * o + h[2]], .045, '#7b2d22'); } }
    }
    if (near) {
      part(0, 0, 2.2, .08, .96, 2.0, '#6f4a30');
      for (let a = 0; a < 6; a++) for (const b of [-1, 1]) {
        const h = .14 + rand() * .2;
        const lit = () => rgb(k.T, goods[Math.floor(rand() * goods.length)]).map(v => v * 1.2);
        G.crate(...p(-.95 + a * .38, b * .3), .25, .3, .965, .965 + h * .8, lit(), { rot: TURN });
        G.crate(...p(-.95 + a * .38, b * .1), .28, .1, 1.42, 1.62 + rand() * .25, lit(), { rot: TURN });
      }
    }
    for (const b of [-1, 1]) {
      const q = p(0, b * .815), t = { o: [q[0], 2.13, q[1]], r: [U[0] * b, U[1] * b], n: [V[0] * b, V[1] * b] };
      S.board(t, 1.7, .24, cartSign(names[i % names.length], col), { lit: .5 });
      part(0, b * .8, 2.9, .02 + .03, 2.02, 2.24, col);
    }
  });

  for (const e of [0, 1]) {
    const o = at(e ? LONG : 0, 0), n = e ? U : [-U[0], -U[1]], f = front([o[0] - n[1] * 8, o[1] + n[0] * 8], [o[0] + n[1] * 8, o[1] - n[0] * 8]), mid8 = 8, box = (s0, s1, d0, d1, y0, y1, col, fin = 0) => { const c = f.at((s0 + s1) / 2, (d0 + d1) / 2); k.box(c[0], c[1], s1 - s0, d1 - d0, y0, y1, col, { rot: f.rot, finish: fin }); };
    box(mid8 - 7.2, mid8 + 7.2, 1.0, 1.2, 10.46, 11.52, '#b4afa3', SURF.ASHLAR);
    if (mid) {
      S.words(facing(f, mid8, 10.98, 1.2), 'market', 'QUINCY MARKET', { h: .74, w: 11.4, depth: .1, track: .06, col: GOLD, side: '#8d6a25', lit: .5 });
      const c = xyz(f, mid8, 1.46, 13.35);
      disc(k, c[0], c[1], c[2], .78, f.n, '#c5c0b3', { seg: 24 });
      const g = xyz(f, mid8, 1.48, 13.35);
      disc(k, g[0], g[1], g[2], .55, f.n, '#33414b', { seg: 24, metal: true });
      const flag = (x, W, H) => {
        for (let i = 0; i < 13; i++) rect(x, W * i / 13, 0, W / 13 + 1, H, i % 2 ? '#f0ede4' : '#a92433');
        rect(x, 0, 0, W * 7 / 13, H * .4, '#26325c');
        for (let i = 0; i < 9; i++) for (let j = 0; j < 5 + (i % 2 ? 0 : 1); j++) { x.fillStyle = '#f0ede4'; x.beginPath(); x.arc(W * 7 / 13 * (j + (i % 2 ? 1 : .5)) / 6, H * .4 * (i + .7) / 9.4, W * .013, 0, 7); x.fill(); }
      };
      S.board(facing(f, mid8, 7.75, .1), 2.3, 3.7, flag, { lit: .2 });
      const back = { ...f, n: [-f.n[0], -f.n[1]], u: [-f.u[0], -f.u[1]] }, w = facing(f, mid8, 7.75, .06);
      S.board({ o: w.o, r: back.u, n: back.n }, 2.3, 3.7, flag, { lit: .2 });
      beam(k, xyz(f, mid8 - 2.0, .08, 9.66), xyz(f, mid8 + 2.0, .08, 9.66), .05, IRON, { metal: true });
    }
  }
  if (mid) for (const s of [9, 47, LONG - 47, LONG - 9]) { const c = at(s, 0); k.box(c[0], c[1], 1.9, 1.15, 14.4, 16.6, '#aba79c', { rot: TURN, finish: SURF.ASHLAR }); k.box(c[0], c[1], 2.15, 1.4, 16.6, 16.85, '#bab5a9', { rot: TURN }); }
  G.finish();
  S.done();
}

const globeGlass = T => {
  const m = lamplit(T, 'market-globe', { color: '#c9d3d6', emissive: '#ffe3b4', d: .04, n: 1.7, roughness: .06 });
  m.transparent = true;
  m.opacity = .5;
  m.depthWrite = false;
  m.metalness = .35;
  return m;
};
const quad = (s0, s1, d0, d1) => [at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)];
const SQUARE = [[72.6, -47.4], [86, -49.4], [86.2, -44.6], [83.4, -44.2], [86.3, -23], [89.6, -23.5], [90.2, -14.4], [104.2, -16.1], [105.2, -4.6], [78.3, -1.2], [77.2, -8.2], [76.6, -28.4], [72.8, -29.4]];
const WEST = [[66.8, -36.4], [72.6, -37], [72.8, -29.4], [76.6, -28.4], [77.2, -8.2], [70.2, -7.2]];

function square(k) {
  const near = k.lod === 0 && !k.mobile, close = k.lod === 0, mid = k.lod < 2, S = new Signs(k), up = [0, 1, 0];
  S.near = near;
  const flat = (ring, y, col, fin) => k.cap(ring, y, col, fin);
  const flags = (ring, y, turn, wide, long) => {
    flat(ring, y, close ? '#716f69' : SLAB, SURF.GRANITE);
    if (!close) return;
    const c = Math.cos(turn), s = Math.sin(turn), P = ring.map(p => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]), y1 = y + .005, gap = .011, tones = ['#a3a199', '#9b9992', '#aba89f', '#94938d', '#a5a095'];
    const cut = v => { const r = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] > v) !== (b[1] > v)) r.push(a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1])); }); return r.sort((a, b) => a - b); };
    const w = (a, b) => [a * c - b * s, y1, a * s + b * c], lo = Math.min(...P.map(p => p[1])), hi = Math.max(...P.map(p => p[1])), rand = rng(Math.round(Math.abs(lo) * 10) + 7000);
    const size = near ? long : long * 3;
    for (let v = lo; v < hi - .02; v += wide) {
      const e = Math.min(hi, v + wide), m = cut((v + e) / 2), one = [cut(v + gap), cut(e - gap)], fit = one.every((r, i) => r.length === m.length && r.every((x, j) => Math.abs(x - m[j]) < 1.6)), A = fit ? one[0] : m, B = fit ? one[1] : m;
      for (let i = 0; i + 1 < Math.min(A.length, B.length); i += 2) {
        const l0 = A[i], l1 = B[i], r0 = A[i + 1], r1 = B[i + 1], from = Math.max(l0, l1), to = Math.min(r0, r1);
        let a = from, first = true;
        while (a < to - .05) {
          let b = a + size * (first ? .3 + rand() * .7 : .7 + rand() * .6);
          if (b > to - .5) b = to;
          const last = b === to;
          k.poly([w(first ? l0 : a + gap, v + gap), w(last ? r0 : b - gap, v + gap), w(last ? r1 : b - gap, e - gap), w(first ? l1 : a + gap, e - gap)], tones[Math.floor(rand() * 5)], SURF.GRANITE, up);
          a = b;
          first = false;
        }
      }
    }
  };
  flags(SQUARE, .02, Math.PI / 2 + TURN, .92, 2.3);
  flat(WEST, .02, SETT, SURF.PAVING);
  for (const [s0, s1, d0, d1, sett] of [[17, 45, 19.2, 31.6, 1], [45, 52, 19.2, 32.4], [52, 73.5, 19.2, 32.4, 1], [73.5, 96, 19.2, 32.4], [96, 113, 19.2, 32.4, 1], [113, 141, 19.2, 32.4], [141, 163, 9.2, 32.4, 1], [70, 72, -31, -17.6], [92.5, 95, -31, -17.6]]) {
    if (sett) { flat(quad(s0, s1, d0, d1), .02, SETT, SURF.PAVING); if (mid) for (const d of [d0, d1 - .5]) flat(quad(s0, s1, d, d + .5), .028, SLAB, SURF.GRANITE); }
    else flags(quad(s0, s1, d0, d1), .024, TURN, .92, 2.3);
  }

  const stone = (x, z, w, d, y0, y1, rot = TURN, col = GRANITE) => k.box(x, z, w, d, y0, y1, col, { rot, finish: SURF.ASHLAR });
  if (mid) {
    [...TREES, ...PLANT].forEach(([x, z], i) => {
      const h = 1.45, c = Math.cos(TURN), s = Math.sin(TURN), p = (a, b) => [x + a * c - b * s, z + a * s + b * c];
      for (const [a, b, w, d] of [[0, -h, 2 * h + .24, .24], [0, h, 2 * h + .24, .24], [-h, 0, .24, 2 * h - .24], [h, 0, .24, 2 * h - .24]]) { const q = p(a, b); stone(q[0], q[1], w, d, 0, .26); }
      k.cap(plot(x, z, 2 * h, 2 * h, TURN), .17, '#3a2f25', SURF.GRAVEL);
      if (i % 2 === 0) { const q = p(0, z > -40 ? h + .62 : -h - .62); stone(q[0], q[1], 2.7, .72, 0, .47, TURN, '#b0ada5'); }
      if (near) for (let j = 0; j < 4; j++) { const q = p((j % 2 ? .8 : -.8) + (i % 3) * .12, j > 1 ? .8 : -.8); k.dome(q[0], q[1], .3, .15, .34, j % 2 ? '#3c5a2c' : '#4c6b34', { seg: 7, rings: 3, finish: SURF.SHRUB }); }
    });
    for (const [x, z, r] of BLOCKS) { stone(x, z, 3.2, .8, 0, .46, r, '#b0ada5'); if (near) stone(x, z, 3.0, .62, .46, .5, r, '#b9b6ae'); }
  }

  const globes = [];
  for (const [x, z] of LAMPS) {
    k.cyl(x, z, .1, .085, .5, 5.7, '#1c1d1f', { seg: 8, metal: true });
    if (!mid) continue;
    k.cyl(x, z, .52, .34, 0, .52, '#b3b0a8', { seg: 12, finish: SURF.CONCRETE });
    k.cyl(x, z, .17, .17, .5, .72, '#1c1d1f', { seg: 8, metal: true });
    for (let row = 0; row < 5; row++) for (let j = 0; j < 4; j++) {
      const y = 3.35 + row * .43, t = j * Math.PI / 2 + (row % 2) * Math.PI / 4, c = [x + Math.cos(t) * .36, z + Math.sin(t) * .36];
      if (near) beam(k, [x, y, z], [c[0], y, c[1]], .06, '#1c1d1f', { metal: true });
      globes.push([c[0], y, c[1]]);
      if (close) k.cyl(c[0], c[1], .055, .04, y + .02, y + .24, '#e9e2cc', { seg: 5 });
    }
    if (close) for (const t of [.6, 3.7]) beam(k, [x, 5.65, z], [x + Math.cos(t) * .35, 5.8, z + Math.sin(t) * .35], .17, '#1c1d1f', { metal: true, ends: true });
    if (near) S.halo({ o: [x, 4.2, z], r: [U[0], U[1]], n: V }, 3.4, 4, '#ffe2b0', .5);
  }
  if (globes.length) {
    const T = k.T, m = new T.InstancedMesh(new T.SphereGeometry(near ? .2 : .22, near ? 10 : 6, near ? 7 : 4), globeGlass(T), globes.length), o = new T.Object3D();
    globes.forEach((g, i) => { o.position.set(g[0], g[1] + .15, g[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    k.extras.push(m);
  }

  const bench = (x, z, rot) => {
    const c = Math.cos(rot), s = Math.sin(rot), p = (a, b) => [x + a * c - b * s, z + a * s + b * c], part = (a, b, w, d, y0, y1, col) => { const q = p(a, b); k.box(q[0], q[1], w, d, y0, y1, col, { rot, bottom: true }); };
    if (!close) { part(0, 0, 1.9, .5, .36, .46, WOOD); return part(0, -.26, 1.9, .06, .46, .88, WOOD); }
    for (let i = 0; i < 4; i++) part(0, -.16 + i * .13, 1.9, .1, .43, .47, '#9a6b45');
    for (let i = 0; i < 3; i++) part(0, -.26 - i * .025, 1.9, .045, .56 + i * .13, .66 + i * .13, '#9a6b45');
    for (const e of [-.82, .82]) { part(e, .2, .06, .06, 0, .44, CASTGREEN); part(e, -.24, .06, .08, 0, .92, CASTGREEN); part(e, -.02, .06, .5, .38, .43, CASTGREEN); part(e, 0, .06, .46, .64, .69, CASTGREEN); }
  };
  if (mid) BENCHES.forEach(b => bench(...b));

  salty(k, S, { near, close, mid });
  kiosk(k, S, { near, close, mid });
  info(k, S, { near, close, mid });
  booth(k, { near, close, mid });
  S.done();
}

const NORTHFACE = front([92, -61.3], [247, -80.9]);
const BENCHES = [[13, 1], [20, 1], [44, 1], [51, 1], [58, 1], [79.5, 1], [86, 1], [93, 1], [114, 1], [121, 1], [128, 1]].map(([s]) => { const p = NORTHFACE.at(s, 2.6); return [p[0], p[1], TURN]; })
  .concat([[136.6, -10.4], [168.4, -12.6], [183.2, -15.4], [211, -17.2]].map(([x, z]) => [x, z, TURN]));

function salty(k, S, { near, close, mid }) {
  const [x, z] = TENT, blue = '#1f55a0', p = (a, b) => [x + U[0] * a + V[0] * b, z + U[1] * a + V[1] * b], e = [[-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]].map(v => p(...v)), y0 = 2.75, y1 = 4.3;
  const both = (pts, m, col = blue) => { k.poly(pts, col, 0, m); k.poly(pts, '#17427f', 0, m.map(v => -v)); };
  e.forEach((a, i) => {
    const b = e[(i + 1) % 4], m = [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - z];
    both([[a[0], y0, a[1]], [b[0], y0, b[1]], [x, y1, z]], [m[0], 3.4, m[2]]);
    both([[a[0], y0 - .36, a[1]], [b[0], y0 - .36, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]], m);
    if (mid) k.cyl(a[0] + (x - a[0]) * .03, a[1] + (z - a[1]) * .03, .06, .06, 0, y0, '#d8d8d4', { seg: 6, metal: true });
    if (close) { const l = Math.hypot(m[0], m[2]), n = [m[0] / l, m[2] / l]; S.board({ o: [x + m[0] + n[0] * .015, y0 - .18, z + m[2] + n[1] * .015], r: [n[1], -n[0]], n }, 4.6, .26, (c, W, H) => { rect(c, 0, 0, W, H, blue); paint(c, 'fira', i % 2 ? 'THE SALTY DOG' : 'FRESH SEAFOOD', W / 2, H / 2, H * .6, W * .8, '#f4f6f8'); }, { lit: .2 }); }
  });
  if (!mid) return;
  const table = (a, b) => {
    const q = p(a, b);
    k.cyl(q[0], q[1], .42, .42, .7, .75, '#3c3f42', { seg: 10, metal: true });
    k.cyl(q[0], q[1], .04, .04, 0, .7, IRON, { seg: 5 });
    if (close) for (const t of [0, 1, 2, 3]) { const c = p(a + Math.cos(t * 1.571) * .75, b + Math.sin(t * 1.571) * .75); k.box(c[0], c[1], .38, .38, .42, .46, '#565a5d', { rot: TURN, bottom: true }); if (near) { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) beam(k, [c[0] + i * .16, 0, c[1] + j * .16], [c[0] + i * .16, .42, c[1] + j * .16], .04, '#4a4d50'); const d = p(a + Math.cos(t * 1.571) * .94, b + Math.sin(t * 1.571) * .94); k.box(d[0], d[1], Math.abs(Math.cos(t * 1.571)) > .5 ? .05 : .38, Math.abs(Math.cos(t * 1.571)) > .5 ? .38 : .05, .46, .88, '#565a5d', { rot: TURN }); } }
  };
  for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3], [4.6, -1.5], [4.6, 1.4], [-4.5, -1.6]]) table(a, b);
  for (const [a, b] of [[4.6, -1.5], [-4.5, -1.6]]) {
    const q = p(a, b), r = 1.5, rim6 = Array.from({ length: 8 }, (_, i) => [q[0] + Math.cos(i * .785) * r, q[1] + Math.sin(i * .785) * r]);
    k.cyl(q[0], q[1], .03, .03, .75, 2.9, '#d9d6cc', { seg: 5 });
    rim6.forEach((v, i) => { const w = rim6[(i + 1) % 8]; both([[v[0], 2.3, v[1]], [w[0], 2.3, w[1]], [q[0], 2.95, q[1]]], [(v[0] + w[0]) / 2 - q[0], 2.6, (v[1] + w[1]) / 2 - q[1]]); });
  }
  if (close) {
    const line = [[-6, -3.2], [-6, 3.6], [-2, 3.6], [2, 3.6], [6, 3.6]].map(v => p(...v));
    line.forEach(([a, b]) => { k.cyl(a, b, .05, .05, 0, .95, '#17181a', { seg: 7, metal: true }); k.cyl(a, b, .16, .12, 0, .08, '#17181a', { seg: 8, metal: true }); });
    line.slice(1).forEach((q, i) => { const o = line[i], m = [(o[0] + q[0]) / 2, (o[1] + q[1]) / 2]; beam(k, [o[0], .88, o[1]], [m[0], .62, m[1]], .03, '#2b2c2f'); beam(k, [m[0], .62, m[1]], [q[0], .88, q[1]], .03, '#2b2c2f'); });
  }
}

function kiosk(k, S, { near, close, mid }) {
  const [x, z] = KIOSK, rot = TURN + Math.PI / 2, c = Math.cos(rot), s = Math.sin(rot), p = (a, b) => [x + a * c - b * s, z + a * s + b * c], pink = '#eeb3c6', red = '#c22f3c';
  const part = (a, b, w, d, y0, y1, col, o = {}) => { const q = p(a, b); k.box(q[0], q[1], w, d, y0, y1, col, { rot, ...o }); };
  part(0, 0, 4.8, 2.3, .12, 2.55, pink);
  part(0, 0, 4.9, 2.4, 0, .13, '#7b6a5a');
  for (const e of [-1, 1]) {
    const a0 = e < 0 ? -2.5 : .55, a1 = a0 + 1.95, A = (a, b, y) => { const q = p(a, b); return [q[0], y, q[1]]; };
    for (const t of [-1, 1]) k.poly([A(a0, t * 1.35, 2.5), A(a1, t * 1.35, 2.5), A(a1, 0, 3.05), A(a0, 0, 3.05)], '#d9dde0', 0, [-s * t * .5, 1, c * t * .5], true);
    for (const [a, m] of [[a0, -1], [a1, 1]]) k.poly([A(a, -1.3, 2.5), A(a, 1.3, 2.5), A(a, 0, 3.02)], '#f0eef0', 0, [c * m, 0, s * m]);
  }
  part(0, 0, 1.2, 2.5, 2.55, 2.68, '#cdd1d4', { metal: true });
  if (!mid) return;
  for (const b of [-1, 1]) {
    const n = [-s * b, c * b], r = [n[1], -n[0]], spot = (a, y, d = 1.165) => { const q = p(a, b * d); return { o: [q[0], y, q[1]], r, n }; };
    S.board(spot(0, 1.35), 4.78, 2.4, (g, W, H) => {
      rect(g, 0, 0, W, H, '#f3c3d2');
      g.fillStyle = '#d991bd';
      g.beginPath();
      g.moveTo(0, 0);
      for (let i = 0; i <= 16; i++) { const u = W * i / 16; g.lineTo(u, H * (i % 2 ? .24 : .09 + (i % 3) * .02)); }
      g.lineTo(W, 0);
      g.fill();
      for (let i = 0; i < 40; i++) rect(g, W * ((i * 37 % 100) / 100), H * .02 + H * .07 * ((i * 13 % 10) / 10), W * .01, H * .012, ['#f7e36b', '#7ec8e3', '#ffffff'][i % 3]);
      rect(g, W * .05, H * .3, W * .38, H * .42, red);
      rect(g, W * .065, H * .335, W * .35, H * .35, '#fdf3ee');
      ["LIZZIE'S", 'POP UP', 'BAKERY'].forEach((w, i) => paint(g, 'fira', w, W * .24, H * (.41 + i * .1), H * .07, W * .3, red));
      rect(g, W * .52, H * .22, W * .43, H * .52, red);
      rect(g, W * .54, H * .26, W * .39, H * .44, '#3a2c2a');
      for (let i = 0; i < 12; i++) rect(g, W * (.555 + (i % 6) * .062), H * (.42 + Math.floor(i / 6) * .15), W * .045, H * .07, ['#d9a35c', '#f3d3dc', '#8a5532'][i % 3]);
    }, { lit: .45 });
    if (close) part(1.13, b * 1.32, 2.0, .34, .92, .98, '#f3eff0');
  }
  for (const [a, b] of [[-2.0, 2.1], [2.1, 2.0]]) if (close) { const q = p(a, b); k.cyl(q[0], q[1], .24, .28, 0, .5, '#eceae4', { seg: 10 }); k.dome(q[0], q[1], .42, .5, .9, '#3f6a35', { seg: 9, rings: 5, finish: SURF.SHRUB }); }
  const m = [94.2, -8.2], turn = TURN + .35, dark = '#4a4541';
  k.box(m[0], m[1], 1.5, .32, 0, .12, GRANITE, { rot: turn });
  k.box(m[0], m[1], 1.35, .2, .12, 2.25, dark, { rot: turn, finish: SURF.CONCRETE });
  if (close) for (const b of [-1, 1]) {
    const n = [Math.sin(turn) * -b, Math.cos(turn) * b];
    S.board({ o: [m[0] + n[0] * .112, 1.25, m[1] + n[1] * .112], r: [n[1], -n[0]], n }, 1.2, 1.9, (g, W, H) => {
      rect(g, 0, 0, W, H, dark);
      rect(g, W * .17, H * .1, W * .66, H * .62, '#5f1330');
      paint(g, 'fira', 'FANEUIL HALL', W / 2, H * .17, H * .03, W * .5, '#e9c9a0');
      paint(g, 'fira', 'MARKETPLACE', W / 2, H * .215, H * .03, W * .5, '#e9c9a0');
      for (let i = 0; i < 6; i++) rect(g, W * .26, H * (.31 + i * .055), W * (.48 - (i % 3) * .06), H * .014, '#d8b9b0');
      rect(g, W * .32, H * .82, W * .36, H * .06, '#c99a4a');
      for (let i = 0; i < 5; i++) rect(g, W * (.34 + i * .075), H * .84, W * .025, H * .04, dark);
      paint(g, 'fira', 'i', W * .88, H * .06, H * .05, W * .1, '#c99a4a');
    }, { lit: .6 });
  }
}

function info(k, S, { near, close, mid }) {
  const [x, z] = INFO, green = '#d4dcd6', G = new Glasshouse(k, .9), p = (a, b, y) => [x + U[0] * a + V[0] * b, y, z + U[1] * a + V[1] * b], bar = (a, b, w = .1) => beam(k, a, b, w, green, { metal: true });
  for (const [i, j] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const w = i ? 1.35 : 1.3, L = i ? 3.8 : 2.0, q = (o, c, y) => i ? p(i * o, c, y) : p(c, j * o, y);
    for (const e of [-1, 1]) {
      G.pane([q(0, e * w, .9), q(L, e * w, .9), q(L, e * w, 2.9), q(0, e * w, 2.9)], 'clear');
      G.pane([q(0, e * w, 2.9), q(L, e * w, 2.9), q(L, 0, 4.2), q(0, 0, 4.2)], 'roof');
      bar(q(L, e * w, 0), q(L, e * w, 2.95), .12);
      bar(q(L, e * (w + .1), 2.85), q(L, 0, 4.25), .12);
      bar(q(w, e * w, 2.92), q(L, e * w, 2.92), .12);
      if (mid) for (const o of [w, (w + L) / 2]) { bar(q(o, e * w, 0), q(o, e * w, 2.9), .08); bar(q(o, e * w, 2.94), q(o, 0, 4.24), .06); }
      const a = q(w, e * w, 0), b = q(L, e * w, 0), n = i ? [V[0] * e, 0, V[1] * e] : [U[0] * e, 0, U[1] * e];
      for (const v of [1, -1]) k.poly([[a[0], 0, a[2]], [b[0], 0, b[2]], [b[0], .9, b[2]], [a[0], .9, a[2]]], '#8b3a2f', 0, n.map(t => t * v));
    }
    G.pane([q(L, -w, .1), q(L, w, .1), q(L, w, 2.9), q(L, 0, 4.2), q(L, -w, 2.9)], 'clear');
    bar(q(L, -w, 2.55), q(L, w, 2.55), .09);
    bar(q(0, 0, 4.25), q(L, 0, 4.25), .1);
    if (close) { const o = q(L + .06, 0, 2.75), n = i ? [U[0] * i, U[1] * i] : [V[0] * j, V[1] * j]; S.words({ o, r: [n[1], -n[0]], n }, 'fira', 'INFORMATION', { h: .24, w: 2.1, depth: .03, col: '#f4f1e6', lit: .8 }); }
  }
  k.pyramid(plot(x, z, 1.5, 1.5, TURN), 4.3, 5.6, '#5f8f80', SURF.COPPER);
  k.cyl(x, z, .05, .02, 5.6, 6.4, GOLD, { seg: 5, metal: true });
  if (mid) { G.crate(x, z, 3.2, .7, .06, 1.05, rgb(k.T, '#7a5236'), { rot: TURN }); G.crate(x, z, 1.1, .25, 1.05, 1.9, rgb(k.T, '#e8e0cc'), { rot: TURN }); }
  if (near) k.bulbs([[x, 2.9, z, '#ffdca8'], [x + 2, 2.8, z, '#ffdca8'], [x - 2, 2.8, z, '#ffdca8']], .1, 1.8);
  G.finish();
}

const BOOTH = [47.1, -.9], octagon = r => Array.from({ length: 8 }, (_, i) => [BOOTH[0] + Math.cos((i + .5) * Math.PI / 4 + TURN) * r, BOOTH[1] + Math.sin((i + .5) * Math.PI / 4 + TURN) * r]);
function booth(k, { near, close, mid }) {
  const green = '#2f5145', trim = '#d8d0ba', wall = octagon(2.6), eave = octagon(3.25), lamp = octagon(.75), [x, z] = BOOTH;
  k.prism(octagon(2.8), 0, .25, GRANITE, GRANITE);
  k.prism(wall, .25, 3.15, green, false);
  k.sweep(wall, 1.15, [[0, -.08], [.08, -.08], [.08, .05], [0, .05]], trim);
  k.sweep(wall, 3.1, [[0, -.4], [.06, -.4], [.06, -.12], [.2, 0], [0, 0]], trim);
  wall.forEach((a, i) => {
    const b = wall[(i + 1) % 8], f = front(...(((a[0] - x) * (b[1] - z) - (a[1] - z) * (b[0] - x)) > 0 ? [b, a] : [a, b])), p = f.at(.3, .03), q = f.at(f.L - .3, .03);
    if (i % 4 === 1) k.wall(p, q, .3, 2.6, { wall: trim, glass: '#39454c', refl: .35, bay: f.L - .6, floor: 2.3, win: [.8, .9], recess: .08 });
    else {
      k.wall(p, q, 1.3, 2.6, { wall: trim, glass: '#4a5a63', refl: .4, bay: f.L - .6, floor: 1.3, win: [.88, .86], recess: .1, bars: [2, 1] });
      if (mid) { const c = f.at(f.L / 2, .03); k.box(c[0], c[1], f.L - .7, .07, .45, 1.0, '#3b6152', { rot: f.rot }); }
    }
    if (close) k.cyl(a[0], a[1], .09, .09, .25, 3.0, trim, { seg: 6 });
  });
  k.cap(eave, 3.1, trim, 0, true);
  k.loft(eave, 3.12, lamp, 4.75, '#5f8f80', SURF.COPPER);
  k.prism(lamp, 4.7, 5.45, { wall: trim, glass: '#5b6a70', refl: .4, bay: .57, floor: .75, win: [.7, .7], recess: .04 }, false);
  k.pyramid(octagon(.95), 5.45, 6.2, '#5f8f80', SURF.COPPER, BOOTH);
  if (mid) k.cyl(x, z, .04, .02, 6.2, 6.8, GOLD, { seg: 5, metal: true });
}

const shield = (x, z, w, d, rot = TURN) => { const r = plot(x, z, w, d, rot); return [...r, r[0]]; };
const glassLines = SIDES.flatMap(side => side.runs.flatMap((r, q) => {
  const n = runBays(r), w = (r[1] - r[0]) / n, d = side.sign * (WALL + r[2]), out = [], order = i => side.sign > 0 ? i : n - 1 - i;
  for (let i = 0; i < n; i++) if (!open(order(i), n)) { const a = at(r[0] + i * w, d), b = at(r[0] + (i + 1) * w, d); out.push([a, b]); }
  for (const [s, next] of [[r[0], side.runs[q - 1]], [r[1], side.runs[q + 1]]]) if (!next || next[2] < r[2]) out.push([at(s, side.sign * (WALL + (next ? next[2] : 0))), at(s, d)]);
  return out;
}));

export const marketplace = [{
  name: 'Quincy Market canopies', home: 'civic', wide: true, ghost: true, open: true, height: 9, error: [.12, .6, 2.5],
  outline: [quad(17.5, 146.8, 8.9, 18.9), quad(17.5, 146.8, -18.9, -8.9)],
  walls: [...glassLines, ...CARTS.map(c => ringOf(c.s, c.d, 2.5, 1.2))],
  build: canopies,
}, {
  name: 'Faneuil Hall Marketplace square', home: 'civic', wide: true, ghost: true, open: true, height: 7, error: [.12, .6, 3],
  outline: [plot(...TENT, 6, 6, TURN), plot(...INFO, 8.4, 5, TURN), octagon(3.4)],
  trees: PLANT,
  walls: [
    ...BLOCKS.map(([x, z, r]) => shield(x, z, 3.2, .8, r)), ...LAMPS.map(([x, z]) => shield(x, z, .8, .8)), ...BENCHES.map(([x, z, r]) => shield(x, z, 1.9, .6, r)),
    ...[...TREES, ...PLANT].map(([x, z]) => shield(x, z, 3.1, 3.1)), shield(...KIOSK, 2.4, 4.9), shield(94.2, -8.2, 1.4, .4, TURN + .35), shield(...INFO, 7.6, 2.7), shield(...INFO, 2.6, 4), [...octagon(2.7), octagon(2.7)[0]],
    ...[[-2.6, -2.6], [2.6, -2.6], [2.6, 2.6], [-2.6, 2.6]].map(([a, b]) => shield(TENT[0] + U[0] * a + V[0] * b, TENT[1] + U[1] * a + V[1] * b, .3, .3)),
  ],
  build: square,
}];
