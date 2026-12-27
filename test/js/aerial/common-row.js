import { SURF } from './kit.js';
import { poster, archBand, doors } from './theatres-parts.js';
import { grounded, edges, toward, front, pane, slab, face, xyz, glazed, words, awning, doorway, shop, dentils } from './stuart-parts.js';

const HOME = 'common', base = { home: HOME, wide: true, clear: true, error: [.15, .8, 3] };
const same = (a, b, f) => [a, b].every(p => [f.a, f.b].some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < .12));
const west = (ring, least = 5) => toward(ring, -.93, -.36, least, .9)[0] || toward(ring, -1, 0, least, .9)[0];
const north = (ring, least = 5) => toward(ring, 0, -1, least, .9).sort((a, b) => b.L - a.L)[0];
const wrap = (fronts, on, off) => (i, a, b) => { const j = fronts.findIndex(f => f && same(a, b, f)); return j < 0 ? off : Array.isArray(on) ? on[j] : on; };
const string = (k, f, y, h, out, colour, finish = SURF.ASHLAR) => slab(k, f, -.05, f.L + .05, 0, out, y, y + h, colour, { finish });
const crown = (k, f, y, colour, { out = .9, h = 1.1, finish = SURF.ASHLAR } = {}) => {
  string(k, f, y - h, h * .35, out * .35, colour, finish); string(k, f, y - h * .45, h * .45, out, colour, finish); string(k, f, y, .16, out + .12, colour, finish);
  dentils(k, f, 0, f.L, y - h * .65, h * .2, 0, out * .75, colour, .55);
};
const columns = (f, n, edge = 0) => Array.from({ length: n }, (_, i) => [edge + (f.L - edge * 2) * i / n, edge + (f.L - edge * 2) * (i + 1) / n]);

const SUFFOLK = [[170.8, 54.5], [167, 64.7], [203.4, 85.1], [209.3, 77.9]];
const suffolk = {
  ...base, name: '150 Tremont Street', height: 38.5, outline: [SUFFOLK],
  build(k) {
    const H = 38, f = west(SUFFOLK), stone = '#b9ac96', teal = '#5f7d79', plain = { wall: '#9b8468', finish: SURF.BRICK, glass: '#3a464d', bay: 3.4, floor: 3.3, win: [.42, .55], recess: .2, bars: [1, 1] };
    k.prism(SUFFOLK, 0, H, wrap([f], { wall: stone, finish: SURF.ASHLAR, blank: true }, plain), { floor: '#9d998f', wall: stone, height: 1.2 });
    const cols = columns(f, 3, .95);
    for (const [a, b] of cols) {
      glazed(k, f, a + .3, b - .3, 5.5, 8.7, { cols: 3, rows: 1, frame: teal, glass: '#44596a', d: .06, win: [.88, .9] });
      glazed(k, f, a + .3, b - .3, 9.9, 35.4, { cols: 3, rows: 8, frame: teal, glass: '#44596a', d: .06, win: [.86, .68], recess: .1 });
    }
    if (k.lod < 2) for (const s of [0, ...cols.map(c => c[1])]) slab(k, f, Math.max(0, s - (s ? .3 : 0)), Math.min(f.L, s + (s ? .3 : .95)), 0, .32, 9.8, 36, stone, { finish: SURF.ASHLAR });
    string(k, f, 9.1, .6, .4, stone); string(k, f, 4.75, .5, .3, '#7e8f88', 0); crown(k, f, H, stone);
    shop(k, f, .6, f.L - .6, 4.7, { bg: '#17181a', frame: '#1f2123', pier: '#26282a', fascia: .9, door: .5, sill: .35 });
    if (k.lod < 2) face(k, f, f.L / 2, 4.05, .42, 1.7, 1.7, (c, W, H2) => { c.fillStyle = '#c8202a'; c.beginPath(); c.arc(W / 2, H2 / 2, W * .49, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 700 ${W * .34}px Georgia, serif`; c.fillText("Sal's", W / 2, H2 * .44); c.font = `700 ${W * .13}px Arial, sans-serif`; c.fillText('PIZZA', W / 2, H2 * .68); }, { px: 256, glow: .6 });
  },
};

const COMMON151 = [[163.3, 75.8], [167, 64.7], [203.4, 85.1], [181.1, 112.1], [160.7, 150.1], [138.7, 140.8]];
const SLAB151 = [[166.6, 78.7], [146.1, 132.9], [161.2, 142.8], [183.8, 83.5]];
const onCommon = {
  ...base, name: 'Tremont on the Common, 151 Tremont Street', height: 82, outline: [COMMON151], error: [.2, 1, 3.5],
  build(k) {
    const P = 14.6, H = 81, buff = '#c3b294', slate = '#3b424b', f = toward(COMMON151, -.93, -.36, 40)[0], g = edges(COMMON151).find(e => Math.abs(e.L - 11.7) < .3);
    const brick = { wall: buff, finish: SURF.BRICK, blank: true };
    k.prism(COMMON151, 0, P, brick, { floor: '#a19c90', wall: buff, height: 1.1, finish: SURF.BRICK });
    const n = 10, w = f.L / n;
    for (let i = 0; i < n; i++) {
      const s = w * (i + .5);
      slab(k, f, s - .75, s - .25, 0, .75, 5.7, 13.6, '#a39a89'); slab(k, f, s + .25, s + .75, 0, .75, 5.7, 13.6, '#a39a89');
      glazed(k, f, s - .25, s + .25, 5.9, 13.5, { cols: 1, rows: 5, frame: '#5c6266', glass: '#3f5a70', refl: .5, d: .3, win: [.94, .92] });
    }
    if (k.lod < 2) string(k, f, 9.6, .06, .03, '#9e9077', 0);
    slab(k, f, 0, f.L, 0, .55, 4, 5.6, slate); if (g) slab(k, g, 0, g.L, 0, .55, 4, 5.6, slate);
    const o = { bg: slate, frame: '#8d9296', pier: '#59544c', sill: .3, fascia: .01, d: .08, top: 1 }, unit = (a, b, extra) => { glazed(k, f, a, b, .3, 4, { cols: Math.round((b - a) / 1.5), rows: 2, frame: o.frame, glass: '#46555c', d: .08, win: [.93, .93] }); slab(k, f, a, b, 0, .2, 0, .3, o.pier); if (extra !== null) doorway(k, f, a + (b - a) * extra, 1.9, 2.6, { d: .16, frame: '#8d9296' }); };
    for (const [a, b, d] of [[1, 9, .5], [10, 18, .3], [19, 24, null], [37, 45, .5], [46, 54, .25], [55, 61, .5], [62, f.L - 1, .5]]) unit(a, b, d);
    for (const s of [.5, 9.5, 18.5, 24.5, 36.5, 45.5, 54.5, 61.5, f.L - .5]) slab(k, f, s - .5, s + .5, 0, .4, 0, 4, buff, { finish: SURF.BRICK });
    words(k, f, 14, 4.8, .6, 5.4, 1.05, 'BAKEY', { fg: '#e3352b', bg: '#4a525c', font: '800 {}px Arial, sans-serif', glow: .7 });
    words(k, f, 50, 4.8, .6, 5.6, .95, '', { fg: '#ffffff', bg: '#2a2f55', glow: .5, lines: ['GLOBAL PACK SHIP'] });
    const m = 30.5, r = 6;
    pane(k, f, m - r, m + r, 0, 4, '#1b2023', { d: .05 }); glazed(k, f, m - r + .4, m + r - .4, .2, 4, { cols: 8, rows: 2, frame: '#3c4245', glass: '#3f5450', d: .1, win: [.94, .94] });
    doorway(k, f, m, 3.4, 2.8, { leaves: 4, d: .18, frame: '#3c4245' });
    const seg = k.lod ? 6 : 14, A = Math.PI * .24, q = r / Math.sin(A), yc = 6.7 - q * 1, top = a => [m + Math.sin(a) * q, yc + Math.cos(a) * q];
    for (let i = 0; i < seg; i++) {
      const a = top(-A + 2 * A * i / seg), b = top(-A + 2 * A * (i + 1) / seg);
      k.poly([xyz(f, a[0], .5, a[1]), xyz(f, b[0], .5, b[1]), xyz(f, b[0], 3.6, b[1]), xyz(f, a[0], 3.6, a[1])], '#3f464c', 0, [0, 1, 0], true);
      k.poly([xyz(f, a[0], .5, a[1] - .12), xyz(f, b[0], .5, b[1] - .12), xyz(f, b[0], 3.6, b[1] - .12), xyz(f, a[0], 3.6, a[1] - .12)], '#2f353a', 0, [0, -1, 0], true);
      k.poly([xyz(f, a[0], 3.62, a[1] - .7), xyz(f, b[0], 3.62, b[1] - .7), xyz(f, b[0], 3.62, b[1]), xyz(f, a[0], 3.62, a[1])], '#5a6268', 0, [f.n[0], 0, f.n[1]], true);
    }
    for (const s of [m - r + .3, m + r - .3]) { const [x, z] = f.at(s, 3.3); k.cyl(x, z, .12, .12, 0, 4.9, '#3a4146', { seg: 8, metal: true }); }
    words(k, f, m, 4.45, 3.7, 4.2, .62, '151 TREMONT', { fg: '#f0ece0', bg: '#30363b', font: '600 {}px Georgia, serif', glow: .5 });

    const FL = (H - P) / 24, conc = '#c8bba0', skin = { wall: conc, finish: SURF.CONCRETE, glass: '#51708a', refl: .5, bay: 3, floor: FL, win: [.72, .56], recess: .2, bars: [1, 0] };
    k.prism(SLAB151, P, H, skin, { floor: '#98948a', wall: conc, height: 1.4 });
    for (const t of edges(SLAB151)) {
      if (t.L < 30) continue;
      const bays = 5, bw = t.L / bays;
      for (let i = 0; i < bays; i++) {
        const s0 = bw * i + 1.2, s1 = bw * (i + 1) - 4.6;
        for (const e of [s1 + .9, s1 + 3.4]) slab(k, t, e - .35, e + .35, 0, .7, P, H + .6, conc, { finish: SURF.CONCRETE });
        glazed(k, t, s1 + 1.25, s1 + 3.05, P, H, { cols: 1, rows: 24, frame: '#4d6071', glass: '#4b6f92', refl: .6, d: .07, win: [.94, .86] });
        if (k.lod < 2) for (let j = 0; j < 24; j++) slab(k, t, s0, s1, .05, 1.35, P + FL * j + .02, P + FL * j + 1.12, conc, { bottom: true });
      }
    }
    k.box(163, 110, 22, 9, H, H + 5, '#b3a88f', { rot: 1.93, finish: SURF.CONCRETE });
  },
};

const GRAND = [[125.8, 169.9], [136.8, 145.3], [138.7, 140.8], [160.7, 150.1], [158.7, 154.6], [146.8, 178.6]];
const GWEST = front([138.7, 140.8], [125.8, 169.9]);
const grandview = {
  ...base, name: 'The Grandview, 165 Tremont Street', height: 51, outline: [GRAND],
  build(k) {
    const f = GWEST, B = 12.4, H = 50, stone = '#bdb4a1', red = '#7d4038', dark = '#2c3034', fl = (H - 3 - B) / 13;
    const side = { wall: red, finish: SURF.BRICK, glass: '#3c4a54', refl: .3, bay: 3.6, floor: fl, win: [.5, .56], recess: .22, bars: [1, 0] };
    k.prism(GRAND, 0, B, (i, a, b) => b[0] < 139 && a[0] < 139 ? { wall: stone, finish: SURF.ASHLAR, blank: true } : { ...side, wall: stone, finish: SURF.ASHLAR, floor: 4.1 }, false);
    k.prism(GRAND, B, H, (i, a, b) => b[0] < 139 && a[0] < 139 ? { wall: red, finish: SURF.BRICK, blank: true } : side, { floor: '#9a958b', wall: stone, height: 1.2 });
    const T = 5.2;
    slab(k, f, 0, T, 0, .35, 0, H - 2, stone, { finish: SURF.ASHLAR });
    const p = front(f.at(0, .35), f.at(T, .35));
    for (const s of [1.55, 3.65]) glazed(k, p, s - .55, s + .55, B - 2, H - 5, { cols: 1, rows: 14, frame: dark, glass: '#44607a', refl: .5, win: [.9, .8] });
    pane(k, p, .95, 4.25, 0, 5.4, '#1c2022', { d: .05 });
    archTop(k, p, T / 2, 5.4, 1.65, '#1c2022'); archBand(k, p, T / 2, 5.4, 1.65, 2.35, 0, .18, stone, { finish: SURF.ASHLAR });
    if (!k.lod) { for (const s of [1.7, 2.6, 3.5]) slab(k, p, s - .03, s + .03, .05, .09, 3.9, 6.6, '#3b4348', { metal: true }); for (const y of [4.6, 5.4, 6.2]) slab(k, p, 1.2, 4, .05, .09, y, y + .05, '#3b4348', { metal: true }); }
    slab(k, p, .7, 4.5, 0, .5, 3, 3.9, '#191b1d', { metal: true }); doorway(k, p, T / 2, 2.4, 2.8, { frame: '#5d6b63', glass: '#7b8a83', d: .12 });
    const n = 6, w = (f.L - T) / n;
    for (let i = 0; i < n; i++) {
      const a = T + w * i, b = a + w, wide = i % 2 === 0;
      glazed(k, f, a + .55, b - .55, .4, 4.2, { cols: 3, rows: 1, frame: dark, glass: '#4a4a40', d: .1, win: [.94, .94] });
      glazed(k, f, a + .55, b - .55, 5, 8, { cols: 3, rows: 1, frame: dark, glass: '#46596a', d: .1, win: [.94, .94] });
      glazed(k, f, a + .55, b - .55, 8.9, 11.6, { cols: 3, rows: 1, frame: dark, glass: '#4a647c', d: .1, win: [.94, .92] });
      slab(k, f, a - .05, a + .55, 0, .5, 0, B - .3, stone, { finish: SURF.ASHLAR }); slab(k, f, b - .55, b + .05, 0, .5, 0, B - .3, stone, { finish: SURF.ASHLAR });
      slab(k, f, a + .5, b - .5, 0, .3, 4.2, 5, stone, { finish: SURF.ASHLAR }); slab(k, f, a + .5, b - .5, 0, .3, 8, 8.9, stone, { finish: SURF.ASHLAR });
      if (wide) {
        const o = 1.05, F = front(f.at(a + .75, o), f.at(b - .75, o));
        for (const [y0, m] of [[B + fl, 5], [B + fl * 7, 5]]) {
          const y1 = y0 + fl * m;
          slab(k, f, a + .75, b - .75, 0, o, y0 - .3, y1 + .25, dark, { metal: true, bottom: true });
          glazed(k, F, 0, F.L, y0, y1, { cols: 3, rows: m, frame: dark, glass: '#4d6c86', refl: .55, win: [.92, .82] });
        }
      } else glazed(k, f, a + 1.1, b - 1.1, B + .5, H - 3.2, { cols: 2, rows: 12, frame: dark, glass: '#47637c', refl: .5, d: .06, win: [.9, .72] });
    }
    string(k, f, B - .3, .7, .75, stone); string(k, f, B + fl * 6.35, .45, .35, stone); crown(k, f, H, stone, { out: 1 });
    const A = T + w * 2 + .6;
    awning(k, f, A, A + w - 1.2, 4.6, { out: 1.6, drop: .8, colour: '#5b3224' }); awning(k, f, T + w * 3 + .6, T + w * 4 - .6, 4.6, { out: 1.6, drop: .8, colour: '#5b3224' });
    words(k, f, T + w * 3, 4.6, .56, 5.8, .62, 'THINKING CUP', { fg: '#f3e6cf', bg: '#3d2219', font: '700 {}px Georgia, serif', glow: .5 });
    slab(k, f, T + .5, T + w - .5, 0, 1.9, 3.5, 3.85, stone, { finish: SURF.ASHLAR, bottom: true }); doorway(k, f, T + w / 2, 2.2, 2.7, { d: .2, frame: '#8a744a' });
    words(k, f, T + w / 2, 3.68, 1.94, 1, .3, '165', { fg: '#3a342a', glow: .2 });
    for (const i of [2, 3, 5]) doorway(k, f, T + w * (i + .5), 1.1, 2.5, { leaves: 1, d: .18, frame: dark });
    if (k.lod < 2) for (let i = 0; i <= n; i++) slab(k, f, T + w * i - .14, T + w * i + .14, .5, .72, 3.2, 3.9, '#a8854c', { metal: true });
  },
};
function archTop(k, f, s, yc, r, colour, d = .05) {
  const n = k.lod ? 6 : 12;
  k.poly(Array.from({ length: n + 1 }, (_, i) => xyz(f, s + Math.cos(Math.PI * i / n) * r, d, yc + Math.sin(Math.PI * i / n) * r)), colour, 0, [f.n[0], 0, f.n[1]]);
}

const PARK = [[135.9, 205], [114.8, 196.3], [123.5, 175.4], [125.8, 169.9], [146.8, 178.6], [144.6, 184.1]];
const PWEST = front([125.8, 169.9], [114.8, 196.3]);
const parkside = {
  ...base, name: 'The Parkside, 170 Tremont Street', height: 52, outline: [PARK],
  build(k) {
    const f = PWEST, H = 51, B = 14.2, stone = '#c6ab8c', red = '#7f4a3e', fl = 3.3, L = f.L, face0 = (a, b) => a[0] < 126 && b[0] < 126;
    const side = { wall: red, finish: SURF.BRICK, glass: '#3f505c', refl: .3, bay: 3.8, floor: fl, win: [.46, .52], recess: .22, bars: [1, 0] };
    k.prism(PARK, 0, B, (i, a, b) => face0(a, b) ? { wall: stone, finish: SURF.ASHLAR, blank: true } : { ...side, wall: stone, finish: SURF.ASHLAR }, false);
    k.prism(PARK, B, H, (i, a, b) => face0(a, b) ? { wall: red, finish: SURF.BRICK, blank: true } : side, { floor: '#98938a', wall: stone, height: 1.2 });
    if (!k.lod) for (let y = 1; y < B - .4; y += .95) if (y < 4.4 || y > 5.6) slab(k, f, 0, L, 0, .025, y, y + .06, '#957c60');
    const m = L / 2, win = (s, w, y0, y1, cols, d = .06) => { glazed(k, f, s - w / 2, s + w / 2, y0, y1, { cols, rows: 1, frame: '#33404a', glass: '#4b6a88', refl: .5, d, win: [.93, .92] }); if (k.lod < 2) slab(k, f, s - w / 2 - .15, s + w / 2 + .15, 0, .24, y0 - .22, y0, stone, { finish: SURF.ASHLAR }); };
    for (const y of [7.2, 10.6]) for (const e of [-1, 1]) { win(m + e * 1.9, 3, y, y + 2, 3); win(m + e * 5.6, 1.6, y - 1.9 + (y > 8 ? 1.9 : 1.9), y + 2, 2); win(m + e * 9.8, 3.2, y, y + 2, 3); }
    slab(k, f, m - 4.2, m + 4.2, 0, .4, B, H - 5, stone, { finish: SURF.ASHLAR });
    const c = front(f.at(m - 4.2, .4), f.at(m + 4.2, .4));
    for (const s of [2.3, 6.1]) glazed(k, c, s - 1.5, s + 1.5, B + .6, H - 6, { cols: 3, rows: 9, frame: '#33404a', glass: '#4b6a88', refl: .5, win: [.92, .62], recess: .12 });
    for (const e of [-1, 1]) for (const [q, w] of [[6.2, 1.7], [9.8, 3]]) {
      glazed(k, f, m + e * q - w / 2, m + e * q + w / 2, B + .8, H - 3, { cols: Math.round(w), rows: 10, frame: red, finish: SURF.BRICK, glass: '#4b6a88', refl: .45, d: .05, win: [.9, .54], recess: .15, metal: 0 });
      if (!k.lod) for (let j = 0; j < 10; j++) { const y = B + .8 + (H - 3 - B - .8) * j / 10; slab(k, f, m + e * q - w / 2 - .1, m + e * q + w / 2 + .1, 0, .2, y + .55, y + .75, stone); }
    }
    string(k, f, B - .3, .6, .55, stone); string(k, f, H - 6, .4, .5, stone); crown(k, f, H, stone);
    slab(k, f, 0, L, 0, .1, 0, .7, '#3c3a38', { finish: SURF.GRANITE });
    const r = 2.3;
    pane(k, f, m - r, m + r, 0, 3.7, '#201d1a', { d: .06 }); archTop(k, f, m, 3.7, r, '#201d1a', .06); archBand(k, f, m, 3.7, r, r + .75, 0, .22, stone, { finish: SURF.ASHLAR });
    doorway(k, f, m, 2.6, 2.8, { frame: '#a88a4a', glass: '#6d6350', d: .14 });
    const seg = k.lod ? 5 : 10, cr = 1.75, y0 = 3.05, out = 4.2;
    for (let i = 0; i < seg; i++) {
      const a = Math.PI * i / seg, b = Math.PI * (i + 1) / seg, P = (t, d) => xyz(f, m + Math.cos(t) * cr, d, y0 + Math.sin(t) * cr), mid = (a + b) / 2, N = [f.u[0] * Math.cos(mid), Math.sin(mid), f.u[1] * Math.cos(mid)];
      k.poly([P(a, .25), P(a, out), P(b, out), P(b, .25)], '#75767a', 0, N);
      if (k.lod < 2) { const Q = (t, d) => xyz(f, m + Math.cos(t) * (cr - .05), d, y0 + Math.sin(t) * (cr - .05)); k.poly([Q(a, .25), Q(a, out), Q(b, out), Q(b, .25)], '#4a4b4e', 0, N.map(v => -v)); }
    }
    archTop(k, f, m, y0, cr, '#75767a', out);
    for (const e of [-1, 1]) { slab(k, f, m + e * cr - .03, m + e * cr + .03, .25, out, y0 - .45, y0, '#75767a'); const [x, z] = f.at(m + e * (cr - .08), out - .1); k.cyl(x, z, .045, .045, 0, y0, '#b8944a', { seg: 8, metal: true }); }
    slab(k, f, m - cr, m + cr, out - .05, out + .02, y0 - .45, y0, '#75767a');
    words(k, f, m, y0 - .2, out + .05, 2.6, .42, '— 170 —', { fg: '#f4f2ea', font: '700 {}px Georgia, serif', glow: .3, size: .9 });
    for (const e of [-1, 1]) {
      const s = m + e * 7.6;
      glazed(k, f, s - 2.6, s + 2.6, .7, 3.4, { cols: 4, rows: 1, frame: '#26292b', glass: '#4b5a55', d: .08, win: [.94, .93] });
      slab(k, f, s - 2.7, s + 2.7, 0, .3, 3.4, 3.9, stone, { finish: SURF.ASHLAR }); awning(k, f, s - 2.6, s + 2.6, 3.4, { out: 1.2, drop: .6, colour: '#55585c' });
      doorway(k, f, s + e * 1.2, 1.1, 2.5, { leaves: 1, d: .16, frame: '#26292b' });
    }
  },
};

const NAN = [[126.8, 269.8], [94.1, 267.1], [96.2, 259.9], [127.3, 262.2]];
const jiang = {
  ...base, name: '177 Tremont Street', height: 35.5, outline: [NAN],
  build(k) {
    const f = west(NAN), H = 34.7, B = 7, tan = '#b2926a', plain = { wall: '#a17f5e', finish: SURF.BRICK, glass: '#3c4950', bay: 3.4, floor: 3.4, win: [.4, .52], recess: .2, bars: [1, 1] };
    k.prism(NAN, 0, H, wrap([f], { wall: tan, finish: SURF.BRICK, blank: true }, plain), { floor: '#96928a', wall: tan, height: 1, finish: SURF.BRICK });
    slab(k, f, 0, f.L, 0, .18, 0, B, '#191b1d', { finish: SURF.GRANITE });
    const g = front(f.at(0, .18), f.at(f.L, .18)), m = f.L / 2;
    for (const [s, w, c] of [[1.35, 1, 1], [m, 2.8, 3], [f.L - 1.35, 1, 1]]) glazed(k, f, s - w / 2, s + w / 2, B + .9, H - 1.8, { cols: c, rows: 8, frame: '#8f7450', finish: SURF.BRICK, glass: '#47647c', refl: .45, d: .05, win: [.92, .64], recess: .14, metal: 0 });
    if (!k.lod) for (let j = 0; j < 8; j++) { const y = B + .9 + (H - 2.7 - B) * j / 8; slab(k, f, .7, f.L - .7, 0, .2, y + .3, y + .46, '#c9b087'); }
    crown(k, f, H, '#c0a47a', { out: .6 }); string(k, f, B, .35, .3, '#c0a47a');
    glazed(k, g, .5, f.L - .5, .3, 3.5, { cols: 5, rows: 1, frame: '#2a2622', glass: '#5b4a33', win: [.92, .93] });
    doorway(k, g, m, 1.9, 2.6, { d: .14, frame: '#8c6a3a', glass: '#7a5c34' });
    words(k, g, m, 5.6, .04, 5.6, .85, 'JIANG NAN', { fg: '#e9d9a8', font: '500 {}px Georgia, serif', glow: .8 });
    slab(k, g, .7, 1.25, 0, .05, 5.15, 6.05, '#b98a3c', { metal: true });
  },
};

const COARD = [[123.1, 286.2], [90.8, 283.9], [94.1, 267.1], [126.8, 269.8], [125.7, 282.8]];
const coard = {
  ...base, name: '178 Tremont Street', height: 40, outline: [COARD],
  build(k) {
    const f = west(COARD), H = 38.8, B = 8.6, white = '#cfcabd', band = '#bfae88', plain = { wall: '#b09c80', finish: SURF.BRICK, glass: '#3c4950', bay: 3.6, floor: 3.5, win: [.44, .54], recess: .2, bars: [1, 1] };
    k.prism(COARD, 0, H, wrap([f], { wall: white, finish: SURF.ASHLAR, blank: true }, plain), { floor: '#96928a', wall: white, height: 1.2 });
    const S = [[1.7, 1.3, 1], [5.4, 2.7, 2], [9.6, 2.7, 2], [13.6, 2.7, 2], [16.1, 1, 1]].filter(([s]) => s < f.L - .6);
    for (const [s, w, c] of S) {
      glazed(k, f, s - w / 2, s + w / 2, 9.4, 12, { cols: c, rows: 1, frame: '#2c3033', glass: '#4b6073', d: .06, win: [.9, .92] });
      glazed(k, f, s - w / 2, s + w / 2, 13.3, H - 2.6, { cols: c, rows: 7, frame: white, finish: SURF.ASHLAR, glass: '#4b6073', d: .05, win: [.88, .62], recess: .16, metal: 0 });
      if (!k.lod) for (let j = 0; j < 7; j++) { const y = 13.3 + (H - 15.9) * j / 7; slab(k, f, s - w / 2 - .15, s + w / 2 + .15, 0, .22, y + .4, y + .58, '#ded9cc'); }
    }
    string(k, f, 12.3, .8, .4, band); string(k, f, B, .55, .45, band); crown(k, f, H, white, { out: 1.1, h: 1.6 });
    slab(k, f, 0, 1.9, 0, .2, 0, B, '#1f2a4a', { finish: SURF.GRANITE }); slab(k, f, 1.9, f.L, 0, .12, 7.7, B, '#1f2a4a');
    slab(k, f, 1.9, f.L, 0, .3, 4.3, 5.1, '#dcd8cd', { finish: SURF.ASHLAR });
    glazed(k, f, 5.6, f.L - .5, 5.2, 7.6, { cols: 6, rows: 1, frame: '#6b4a34', glass: '#516879', d: .08, win: [.86, .9] });
    glazed(k, f, 2.2, 4.4, 5.2, 7.6, { cols: 2, rows: 1, frame: '#dcd8cd', glass: '#516879', d: .08, win: [.8, .86] });
    glazed(k, f, 5.6, f.L - .5, .35, 4.2, { cols: 7, rows: 1, frame: '#33373a', glass: '#454a48', d: .08, win: [.94, .94] });
    slab(k, f, 4.6, 5.5, 0, .4, 0, 8, '#d6d1c4', { finish: SURF.ASHLAR });
    doorway(k, f, 3.3, 1.9, 2.7, { frame: '#d5d2c9', glass: '#3a4247', d: .12 }); words(k, f, 3.3, 3.5, .2, 1.3, .62, '178', { fg: '#1f2a4a', font: '700 {}px Georgia, serif' });
    doorway(k, f, 11, 2, 2.7, { frame: '#33373a', d: .18 });
  },
};

const banner = (k, f, s, y0, y1, out, colour, text) => {
  if (k.lod > 1) return;
  slab(k, f, s - .05, s + .05, 0, out + .15, y1, y1 + .07, '#2a2c2e', { metal: true }); slab(k, f, s - .05, s + .05, 0, out + .15, y0 - .07, y0, '#2a2c2e', { metal: true });
  slab(k, f, s - .03, s + .03, .2, out, y0, y1, colour);
};
const ANSIN = [[86.5, 304.1], [90.5, 286.2], [122.8, 289], [121.4, 307.5]];
const ansin = {
  ...base, name: 'Ansin Building, 180 Tremont Street', height: 50, outline: [ANSIN],
  build(k) {
    const f = west(ANSIN), H = 48.1, B = 5.6, stone = '#aca08c', dark = '#34383a', plain = { wall: '#a08f76', finish: SURF.BRICK, glass: '#3c4950', bay: 3.6, floor: 3.4, win: [.44, .56], recess: .2, bars: [1, 1] };
    k.prism(ANSIN, 0, H, wrap([f], { wall: stone, finish: SURF.ASHLAR, blank: true }, plain), { floor: '#96928a', wall: stone, height: 1.6 });
    const n = 5, w = f.L / n;
    for (let i = 0; i < n; i++) {
      const a = w * i, c = i % 4 === 0 ? 1 : 2, x = c === 1 ? 1.15 : .55;
      glazed(k, f, a + x, a + w - x, B + 1, 13.4, { cols: c, rows: 2, frame: dark, glass: '#4c6372', d: .06, win: [.84, .74] });
      glazed(k, f, a + x, a + w - x, 14.8, H - 3, { cols: c, rows: 9, frame: dark, glass: '#4c6372', d: .06, win: [.84, .7] });
    }
    if (k.lod < 2) for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, w * i - .42), Math.min(f.L, w * i + .42), 0, .45, B, H + (i % n ? .7 : 1.4), stone, { finish: SURF.ASHLAR });
    string(k, f, 13.6, .9, .55, stone); string(k, f, H - 2.6, .5, .55, stone);
    slab(k, f, 0, f.L, 0, .15, 0, B, '#77695c', { finish: SURF.GRANITE });
    slab(k, f, -.1, f.L + .1, 0, 2.3, 4.6, 5.3, '#b39252', { metal: true, bottom: true }); slab(k, f, .1, f.L - .1, .1, 2.1, 4.45, 4.6, '#6d5630', { metal: true, bottom: true });
    if (!k.lod) dentils(k, f, 0, f.L, 5.3, .28, 2.05, 2.25, '#c8a662', .5);
    for (const [a, b] of [[.7, 5.6], [6.3, 12.4]]) glazed(k, f, a, b, .7, 4.2, { cols: 3, rows: 1, frame: '#2b2e30', glass: '#4c5a5e', d: .2, win: [.95, .95] });
    slab(k, f, 13.1, f.L - .3, 0, .4, 0, 4.4, '#c9bca4', { finish: SURF.ASHLAR }); const g = front(f.at(0, .4), f.at(f.L, .4)); doors(k, g, (12.8 + f.L) / 2, 2.2, 3.1, { frame: '#9a7a3c' });
    words(k, f, 9, 4.95, 2.34, 6.4, .48, 'EMERSON COLLEGE', { fg: '#2c2316', font: '600 {}px Georgia, serif', glow: .3, size: .85 });
    for (const s of [w, w * 4]) banner(k, f, s, 8, 14.4, 1.7, '#4b2a86');
    words(k, f, f.L - .7, 3.4, 2.4, .5, .5, 'E', { fg: '#fff', bg: '#4b2a86' });
  },
};

const LODGE = [[87.4, 331.6], [84.7, 328.2], [86.5, 304.1], [123.7, 307.7], [122.5, 328.8], [120.8, 332.6]];
const lodge = {
  ...base, name: 'Grand Lodge of Masons, 186 Tremont Street', height: 40, outline: [LODGE],
  build(k) {
    const f = west(LODGE, 15), g = toward(LODGE, 0, 1, 20, .9)[0], c = edges(LODGE).find(e => Math.abs(e.L - 4.35) < .4), H = 38.5, B = 6.6, gran = '#b5b4b0', back = { wall: '#a59c8c', finish: SURF.BRICK, glass: '#3c4950', bay: 3.8, floor: 3.8, win: [.42, .54], recess: .2, bars: [1, 1] };
    const fronts = [f, g, c].filter(Boolean);
    k.prism(LODGE, 0, H, wrap(fronts, { wall: gran, finish: SURF.GRANITE, blank: true }, back), { floor: '#96928a', wall: gran, height: 1.3 });
    for (const e of fronts) {
      const n = Math.max(1, Math.round(e.L / 4.2)), w = e.L / n;
      if (!k.lod) for (let y = .9; y < 13.6; y += .82) slab(k, e, 0, e.L, 0, .03, y, y + .06, '#82817d');
      for (let i = 0; i < n; i++) {
        const s = w * (i + .5), hw = Math.min(1.5, w * .36);
        glazed(k, e, s - hw, s + hw, .5, 5.2, { cols: n < 2 ? 2 : 2, rows: 2, frame: '#1c1e20', glass: '#4a4d49', d: .08, win: [.93, .93] });
        slab(k, e, s - hw - .2, s + hw + .2, 0, .25, 5.2, 5.5, '#1c1e20');
        glazed(k, e, s - hw * .85, s + hw * .85, 7.8, 10.4, { cols: 2, rows: 1, frame: '#24272a', glass: '#4b6073', d: .07, win: [.84, .92] });
        glazed(k, e, s - hw * .5, s + hw * .5, 11.5, 13.1, { cols: 1, rows: 1, frame: '#24272a', glass: '#4b6073', d: .07, win: [.86, .92] });
        glazed(k, e, s - hw * .85, s + hw * .85, 15.2, 28.6, { cols: 2, rows: 4, frame: gran, finish: SURF.GRANITE, glass: '#4b6073', d: .06, win: [.78, .66], recess: .18, metal: 0 });
        glazed(k, e, s - hw * .8, s + hw * .8, 30.4, 34, { cols: 2, rows: 1, frame: '#24272a', glass: '#4b6073', d: .07, win: [.86, .95] });
        archTop(k, e, s, 34, hw * .8, '#3a4a56', .07); archBand(k, e, s, 34, hw * .8, hw * .8 + .35, 0, .2, gran, { finish: SURF.GRANITE });
        if (k.lod < 2) { slab(k, e, s - .22, s + .22, 0, .3, 10.4, 11, gran, { finish: SURF.GRANITE }); for (const y of [7.6, 11.3, 30.2]) slab(k, e, s - hw - .1, s + hw + .1, 0, .25, y, y + .2, gran, { finish: SURF.GRANITE }); }
      }
      for (const [y, h, o] of [[B - .2, .7, .45], [13.8, .8, .5], [29, .6, .4]]) string(k, e, y, h, o, gran, SURF.GRANITE);
      crown(k, e, H, gran, { out: 1.2, h: 1.7, finish: SURF.GRANITE });
    }
    if (g) { const s = g.L * .5; archBand(k, g, s, 3.2, 1.7, 2.4, .05, .35, gran, { finish: SURF.GRANITE }); }
    words(k, f, f.L * .5, 6.45, .48, 8.4, .5, 'GRAND LODGE OF MASONS', { fg: '#4c4b48', font: '600 {}px Georgia, serif', glow: 0, size: .85 });
  },
};

const LITTLE = [[25.1, 351.1], [26.6, 339.3], [58.4, 341.3], [45.7, 408], [18.3, 404.1], [20.6, 392.1], [24.5, 355.9]];
const little = {
  ...base, name: 'Little Building, 80 Boylston Street', height: 49, outline: [LITTLE], error: [.2, 1, 3.5],
  build(k) {
    const f = north(LITTLE, 20), g = toward(LITTLE, .98, .18, 30, .9)[0], H = 46, B = 8.6, cast = '#c4b79c', wood = '#5a4138', back = { wall: '#a3937b', finish: SURF.BRICK, glass: '#3c4950', bay: 3.6, floor: 3.4, win: [.44, .56], recess: .2, bars: [1, 1] };
    const fronts = [f, g].filter(Boolean);
    k.prism(LITTLE, 0, H, wrap(fronts, { wall: cast, finish: SURF.ASHLAR, blank: true }, back), { floor: '#96928a', wall: cast, height: 1.2 });
    fronts.forEach((e, which) => {
      const n = Math.round(e.L / 6.2), w = e.L / n;
      for (let i = 0; i < n; i++) {
        const a = w * i, arch = which === 0 && i === 2;
        glazed(k, e, a + .6, a + w - .6, 9.6, 12, { cols: 4, rows: 1, frame: cast, finish: SURF.ASHLAR, glass: '#4b647a', d: .05, win: [.82, .9], metal: 0 });
        glazed(k, e, a + .6, a + w - .6, 13.2, H - 3, { cols: 4, rows: 9, frame: '#b0a488', finish: SURF.ASHLAR, glass: '#4b647a', d: .05, win: [.78, .7], recess: .16, metal: 0 });
        if (arch) {
          pane(k, e, a + .9, a + w - .9, 0, 5, '#241f1c', { d: .06 }); archTop(k, e, a + w / 2, 5, w / 2 - .9, '#241f1c', .06); archBand(k, e, a + w / 2, 5, w / 2 - .9, w / 2 - .45, 0, .3, cast, { finish: SURF.ASHLAR });
          doorway(k, e, a + w / 2, 2.6, 2.9, { d: .14, frame: '#3a3f42' });
        } else {
          glazed(k, e, a + .6, a + w - .6, .4, 4, { cols: 3, rows: 1, frame: '#23272a', glass: '#4b4a40', d: .08, win: [.95, .95] });
          slab(k, e, a + .55, a + w - .55, 0, .2, 4, 5.1, wood); glazed(k, e, a + .6, a + w - .6, 5.1, 7.7, { cols: 4, rows: 1, frame: wood, glass: '#53718c', refl: .5, d: .08, win: [.88, .93] });
          if (i % 2 === 1 || which === 0) doorway(k, e, a + w * .62, 1.2, 2.6, { leaves: 1, d: .16, frame: '#23272a' });
        }
        if (k.lod < 2) { slab(k, e, a - .5 + (i ? 0 : .5), a + .5, 0, .5, 0, H - 1.5, cast, { finish: SURF.ASHLAR }); slab(k, e, a - .28 + (i ? 0 : .28), a + .28, .5, .75, B, H + 1.2, cast, { finish: SURF.ASHLAR }); slab(k, e, a + w / 2 - .14, a + w / 2 + .14, 0, .35, 9, H - 2, cast, { finish: SURF.ASHLAR }); }
      }
      if (k.lod < 2) slab(k, e, e.L - .5, e.L, 0, .5, 0, H + 1.2, cast, { finish: SURF.ASHLAR });
      string(k, e, B - .6, .6, .6, cast); string(k, e, 12.3, .5, .55, cast); string(k, e, H - 2.4, .6, .6, cast); crown(k, e, H, cast, { out: .7, h: .8 });
    });
    const w = f.L / Math.round(f.L / 6.2);
    words(k, f, w * 3.5, 4.55, .24, 4.4, .55, "EL JEFE'S TAQUERIA", { fg: '#f2ede0', font: '600 {}px Arial, sans-serif', glow: .8, size: .9 });
    words(k, f, w * .5, 4.55, .24, 3.2, .66, 'tatte', { fg: '#f2ede0', font: '400 {}px Georgia, serif', glow: .8, size: .95 });
    banner(k, f, w * 2, 1.2, 3.6, .6, '#4b2a86'); banner(k, f, w * 4, 10, 15, 1.6, '#4b2a86');
  },
};

const COLONIAL = [[-7.7, 336.2], [-8.7, 351.2], [4.3, 351.9], [4, 361], [-8.8, 359.7], [-11.2, 376.6], [3.4, 377.6], [.3, 380.1], [-.1, 385], [3.5, 387.6], [-11.9, 386.1], [-13.4, 399.7], [16.3, 404.4], [18.8, 388.7], [14.7, 388.3], [14.8, 386.5], [18.5, 386.6], [21.2, 354.2], [24.7, 354.4], [26.6, 339.3]];
const colonial = {
  ...base, name: 'Colonial Building, 100-106 Boylston Street', height: 41, outline: [COLONIAL], error: [.2, 1, 3.5],
  build(k) {
    const f = north(COLONIAL, 25), H = 39.7, B = 10.4, gran = '#b3aca0', steel = '#39424a', back = { wall: '#a08d76', finish: SURF.BRICK, glass: '#3c4950', bay: 3.6, floor: 3.4, win: [.44, .56], recess: .2, bars: [1, 1] };
    k.prism(COLONIAL, 0, H, wrap([f], { wall: gran, finish: SURF.ASHLAR, blank: true }, back), { floor: '#96928a', wall: gran, height: 1.2 });
    const n = 12, w = f.L / n;
    for (let i = 0; i < n; i++) { const s = w * (i + .5); glazed(k, f, s - .72, s + .72, 11.6, 13.7, { cols: 1, rows: 1, frame: '#2a3036', glass: '#4b647a', d: .06, win: [.86, .92] }); glazed(k, f, s - .72, s + .72, 15.2, H - 3, { cols: 1, rows: 6, frame: gran, finish: SURF.ASHLAR, glass: '#4b647a', d: .05, win: [.84, .62], recess: .16, metal: 0 }); if (!k.lod) for (let j = 0; j < 6; j++) { const y = 15.2 + (H - 18.2) * j / 6; slab(k, f, s - .95, s + .95, 0, .25, y + .45, y + .65, '#c5beb1'); } }
    string(k, f, B, .8, .55, gran); dentils(k, f, 0, f.L, B - .35, .35, 0, .4, gran, .6); string(k, f, 14.2, .5, .45, gran); string(k, f, H - 2.6, .4, .4, gran); crown(k, f, H, gran, { out: 1.3, h: 1.5 });
    if (!k.lod) for (let y = .9; y < B - .5; y += .85) slab(k, f, 0, f.L, 0, .03, y, y + .06, '#857f74');
    const arch = (s, r) => { pane(k, f, s - r, s + r, 0, 4.2, '#2a2723', { d: .06 }); archTop(k, f, s, 4.2, r, '#2a2723', .06); archBand(k, f, s, 4.2, r, r + .6, 0, .25, gran, { finish: SURF.ASHLAR }); doors(k, f, s, r * 1.5, 3, { frame: '#7a6234' }); };
    arch(4, 1.8); for (const s of [4, 29.5]) glazed(k, f, s - 2, s + 2, 7.4, 9.8, { cols: 1, rows: 1, frame: '#2a3036', glass: '#53718c', d: .06, win: [.94, .92] });
    glazed(k, f, 8, 17.5, .6, 6.4, { cols: 5, rows: 2, frame: steel, glass: '#50697a', refl: .5, d: .1, win: [.94, .92] }); slab(k, f, 7.8, 17.7, 0, .5, 6.4, 7.9, steel, { metal: true }); doorway(k, f, 12.75, 1.7, 2.7, { d: .2, frame: steel });
    words(k, f, 12.75, 7.15, .56, 4.6, 1.05, 'Emerson', { fg: '#f1efe8', font: '700 {}px Georgia, serif', glow: .8, size: .85 });
    glazed(k, f, 8, 17.5, 8.1, 9.9, { cols: 3, rows: 1, frame: '#a58c5a', glass: '#53718c', d: .08, win: [.94, .92] });
    const M0 = 20, M1 = 32.6;
    slab(k, f, M0, M1, 0, 3.2, 4.4, 5.7, '#1f1d1f', { bottom: true }); slab(k, f, M0 - .08, M1 + .08, 0, 3.28, 5.7, 5.9, '#a9853f', { metal: true }); slab(k, f, M0 - .08, M1 + .08, 0, 3.28, 4.28, 4.42, '#a9853f', { metal: true, bottom: true });
    words(k, f, (M0 + M1) / 2, 5.05, 3.24, 10.6, .95, 'EMERSON COLONIAL THEATRE', { fg: '#ffe9b8', bg: '#3a1418', font: '700 {}px Georgia, serif', glow: .9, size: .62 });
    const pts = []; if (k.lod < 2) for (let s = M0 + .3; s < M1; s += .7) { const [x, z] = f.at(s, 3.33); pts.push([x, 5.8, z, '#ffd890'], [x, 4.35, z, '#ffd890']); } k.bulbs(pts, .06, 2);
    for (const s of [22.4, 24.9, 27.4, 29.9]) doors(k, f, s, 1.9, 2.9, { frame: '#9a7a3c' });
    if (k.lod < 2) { poster(k, f, 20.6, .9, 1.1, 1.9, 0); poster(k, f, 32, .9, 1.1, 1.9, 1); }
  },
};

export const commonRow = grounded([suffolk, onCommon, grandview, parkside, jiang, coard, ansin, lodge, little, colonial]);
