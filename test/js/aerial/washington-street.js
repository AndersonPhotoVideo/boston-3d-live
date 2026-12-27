import { SURF, PROFILE, beam } from './kit.js';
import { edges, slab, pane, awning, railing, course } from './stuart-parts.js';
import { xyz, archWindow } from './theatres-parts.js';
import { signAtlas, label } from './sign-atlas.js';

const near = (f, x, z) => Math.hypot((f.a[0] + f.b[0]) / 2 - x, (f.a[1] + f.b[1]) / 2 - z);
const pick = (ring, x, z) => edges(ring).filter(f => f.L > 3).sort((p, q) => near(p, x, z) - near(q, x, z))[0];
const same = (f, a) => Math.hypot(f.a[0] - a[0], f.a[1] - a[1]) < .1;
const from = (f, p) => Math.hypot(f.a[0] - p[0], f.a[1] - p[1]) < 1 ? (a, b) => [a, b] : (a, b) => [f.L - b, f.L - a];
const speck = (x, z) => [[x - 1.5, z - 1.5], [x + 1.5, z - 1.5], [x + 1.5, z + 1.5], [x - 1.5, z + 1.5]];

const room = (back, floor, draw) => (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a322a'); g.addColorStop(.16, back); g.addColorStop(.7, floor); g.addColorStop(1, '#2a221c'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const x = w * (i + .5) / 4, q = c.createRadialGradient(x, h * .08, 1, x, h * .2, w * .16); q.addColorStop(0, 'rgba(255,232,186,.85)'); q.addColorStop(1, 'rgba(255,226,170,0)'); c.fillStyle = q; c.fillRect(x - w * .16, 0, w * .32, h * .6); }
  draw(c, w, h);
};
const figure = (c, x, y, z, coat, legs) => {
  c.fillStyle = '#d8cbb8'; c.beginPath(); c.ellipse(x, y - z * .94, z * .045, z * .06, 0, 0, 7); c.fill(); c.fillRect(x - z * .018, y - z * .9, z * .036, z * .06);
  c.fillStyle = legs; c.fillRect(x - z * .075, y - z * .48, z * .065, z * .46); c.fillRect(x + z * .01, y - z * .48, z * .065, z * .46);
  c.fillStyle = coat; c.beginPath(); c.moveTo(x - z * .13, y - z * .82); c.quadraticCurveTo(x, y - z * .88, x + z * .13, y - z * .82); c.lineTo(x + z * .15, y - z * .5); c.lineTo(x + z * .1, y - z * .5); c.lineTo(x + z * .095, y - z * .38); c.lineTo(x - z * .095, y - z * .38); c.lineTo(x - z * .1, y - z * .5); c.lineTo(x - z * .15, y - z * .5); c.fill();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x - z * .008, y - z * .82, z * .016, z * .43);
};
const WINDOWS = {
  wear: [0, 0, 256, 168, room('#8f7c68', '#5d4d40', (c, w, h) => {
    c.fillStyle = '#2f2822'; c.fillRect(w * .3, h * .36, w * .4, h * .012);
    ['#5f6b74', '#7b4a3e', '#a39a88', '#3d4a3f', '#8a7d6c', '#4b4452', '#6a5a48', '#39424d'].forEach((q, i) => { c.fillStyle = q; c.fillRect(w * (.32 + i * .046), h * .375, w * .04, h * .27); });
    c.fillStyle = '#b8a78f'; c.fillRect(0, h * .9, w, h * .1);
    [[.12, '#39434f', '#22262c'], [.24, '#8b6a4a', '#3b3f46'], [.8, '#6d2f2b', '#2a2a2e'], [.92, '#c9bda8', '#4a4238']].forEach(([x, a, b]) => figure(c, w * x, h * .93, h * .66, a, b));
  })],
  cafe: [256, 0, 256, 168, room('#8a6242', '#4a3021', (c, w, h) => {
    c.fillStyle = '#d9cdb6'; c.fillRect(w * .08, h * .22, w * .3, h * .16); c.fillStyle = '#4a3a2e'; for (let i = 0; i < 4; i++) c.fillRect(w * .1, h * (.245 + i * .032), w * (.2 + (i * 7 % 3) * .025), h * .01);
    c.fillStyle = '#2f1f16'; c.fillRect(w * .05, h * .62, w * .55, h * .3); c.fillStyle = '#6b4a32'; c.fillRect(w * .04, h * .6, w * .57, h * .03);
    c.fillStyle = '#c9b9a0'; for (let i = 0; i < 4; i++) c.fillRect(w * (.12 + i * .11), h * .545, w * .035, h * .055);
    c.fillStyle = '#1f1510'; for (const x of [.68, .86]) { c.fillRect(w * x, h * .69, w * .1, h * .022); c.fillRect(w * (x + .044), h * .7, w * .012, h * .22); c.fillRect(w * (x - .035), h * .6, w * .012, h * .32); c.fillRect(w * (x - .035), h * .77, w * .04, h * .02); }
  })],
  shelf: [0, 168, 256, 168, room('#8d8577', '#5f574d', (c, w, h) => {
    for (let j = 0; j < 4; j++) { c.fillStyle = '#4c3f33'; c.fillRect(w * .04, h * (.34 + j * .17), w * .92, h * .022); for (let i = 0; i < 34; i++) { if ((i * 5 + j * 3) % 11 === 0) continue; c.fillStyle = ['#6e3b34', '#3f5363', '#a08a5c', '#475a4a', '#b9b09c', '#55495a', '#7d6a55'][(i * 5 + j * 3) % 7]; const z = .07 + (i * 7 + j) % 5 * .012; c.fillRect(w * (.05 + i * .0265), h * (.34 + j * .17 - z), w * .021, h * z); } }
    c.fillStyle = '#3f342a'; c.fillRect(w * .3, h * .84, w * .4, h * .12); c.fillStyle = '#b9ad98'; c.fillRect(w * .34, h * .81, w * .12, h * .03); c.fillRect(w * .52, h * .8, w * .1, h * .04);
  })],
  lobby: [256, 168, 256, 168, room('#b08e58', '#7d5c34', (c, w, h) => { c.fillStyle = 'rgba(255,240,200,.5)'; for (let i = 0; i < 5; i++) c.fillRect(w * (.05 + i * .2), h * .16, w * .1, h * .04); c.fillStyle = '#5e4529'; c.fillRect(w * .36, h * .66, w * .28, h * .2); c.fillStyle = '#8c6a3f'; c.fillRect(w * .35, h * .64, w * .3, h * .025); })],
};
const SIGNS = [['THREAD & HEM', '#1b1f27', '#ece4d2'], ['CORNER ROAST', '#33231a', '#e9cfa2'], ['READING ROOM', '#20382f', '#e9e0c6'], ['SOLE SHOP', '#4c1c20', '#efe2d0'], ['NOODLE BAR', '#26282b', '#f0a25c'], ['BRIGHT OPTICAL', '#e4e0d6', '#2a3b46']];
const cells = extra => {
  const C = { ...WINDOWS };
  SIGNS.forEach(([t, bg, fg], i) => { C['n' + i] = [(i % 2) * 256, 336 + Math.floor(i / 2) * 40, 256, 40, (c, w, h) => label(c, w, h, t, { bg, fg, size: .62 })]; });
  return Object.assign(C, extra);
};
const KINDS = ['wear', 'cafe', 'shelf', 'wear', 'cafe', 'shelf'];

function entry(k, f, s, w, h, frame, d = .1) {
  slab(k, f, s - w / 2, s + w / 2, d, d + .06, 0, h, '#3b3027', { metal: true });
  for (const [a, b, y0, y1] of [[s - w / 2, s - w / 2 + .1, 0, h], [s + w / 2 - .1, s + w / 2, 0, h], [s - .07, s + .07, 0, h], [s - w / 2, s + w / 2, h - .12, h], [s - w / 2, s + w / 2, 0, .22]]) slab(k, f, a, b, d, d + .11, y0, y1, frame, { metal: true });
  if (!k.lod) for (const e of [-1, 1]) slab(k, f, s + e * .14 - .02, s + e * .14 + .02, d + .11, d + .18, .85, 1.5, '#c8c5bc', { metal: true });
}

function shopfronts(k, f, A, s0, s1, h, { every = 9, first = 0, frame = '#2b2e31', pier = '#4d4a47', finish = SURF.GRANITE, awn = null, names = true, d = .1 } = {}) {
  const n = Math.max(1, Math.round((s1 - s0) / every)), w = (s1 - s0) / n;
  slab(k, f, s0, s1, 0, .22 + d, 0, .45, pier, { finish });
  for (let i = 0; i <= n; i++) slab(k, f, s0 + w * i - (i ? .35 : 0), s0 + w * i + (i < n ? .35 : 0), 0, .4 + d, 0, h, pier, { finish });
  for (let i = 0; i < n; i++) {
    const a = s0 + w * i + .35, b = s0 + w * (i + 1) - .35, j = (i + first) % 6, y1 = h - 1, door = a + (b - a) * (i % 2 ? .82 : .18);
    pane(k, f, a, b, .45, y1, '#8d7450', { d: d + .02 });
    if (k.lod < 2) {
      const m = Math.max(1, Math.round((b - a) / 4.4));
      for (let q = 0; q < m; q++) A.front(KINDS[j], f, a + (b - a) * q / m, a + (b - a) * (q + 1) / m, .45, y1, d + .05);
      for (let q = 0; q <= m * 2; q++) { const s = a + (b - a) * q / (m * 2); slab(k, f, s - .05, s + .05, d, d + .14, .45, y1, frame, { metal: true }); }
      slab(k, f, a, b, d, d + .14, 2.75, 2.85, frame, { metal: true });
      entry(k, f, door, 1.7, 2.5, frame, d + .14);
      if (names) A.front('n' + j, f, (a + b) / 2 - 2.6, (a + b) / 2 + 2.6, y1 + .12, y1 + .94, d + .32);
    }
    slab(k, f, a, b, 0, d + .3, y1, h, names ? SIGNS[j][1] : frame);
    if (awn && k.lod < 2) awning(k, f, a + .1, b - .1, y1 + .05, { out: 1.3, drop: .7, colour: awn });
  }
}

const LAF = [[360.5, 208.3], [364.2, 207.6], [364.2, 177.1], [356.2, 171.5], [352.7, 169.6], [349.7, 166.9], [347.3, 163.8], [345.7, 160.2], [344.8, 156.3], [344.8, 152.3], [345.6, 148.4], [346.8, 145.4], [349, 142.1], [351.3, 139.7], [354.6, 137.4], [357.6, 136.1], [361.5, 135.2], [364.2, 135.1], [364.2, 75.9], [352.4, 65.4], [279.5, 165.7], [336.2, 203.1], [348.4, 211.7], [350.5, 208.5], [358.3, 206.9]];
const PROW = [279.5, 165.7];
const brick = '#c26f50', brickDk = '#8f4a36', metal = '#a9b1b3', aqua = '#4f8088';
const lafayette = {
  name: 'Lafayette City Center', home: 'common', wide: true, clear: true, anchor: PROW, height: 27, outline: [LAF, speck(350, 159.6)], error: [.2, 1, 3.5],
  build(k) {
    const west = pick(LAF, 316, 115.5), south = pick(LAF, 308, 184.4), T = 25.2, G = 5.4, A21 = 21.6;
    const A = signAtlas(k, 512, cells({ lcc: [0, 458, 512, 54, (c, w, h) => label(c, w, h, 'Lafayette City Center', { bg: '#4b4f52', fg: '#f4f5f2', size: .72, font: '500 {}px Arial, sans-serif' })] }), { glow: .42 });
    const skin = { seed: -1, wall: brick, finish: SURF.BRICK, glass: aqua, refl: .5, bay: 6.2, floor: 4.05, win: [.64, .62], recess: .4, bars: [2, 1], metal: .1 };
    const rear = { wall: '#77685e', finish: SURF.BRICK, glass: '#48585c', refl: .4, bay: 6.2, floor: 4.3, win: [.4, .42], recess: .25, bars: [1, 0] };
    const street = a => same(west, a) || same(south, a);
    k.prism(LAF, 0, G, (i, a) => street(a) ? { wall: '#5d5954', finish: SURF.GRANITE, blank: true } : rear, false);
    k.prism(LAF, G, A21, (i, a) => street(a) ? skin : rear, false);
    k.prism(LAF, A21, T, (i, a) => street(a) ? { seed: -2, wall: metal, glass: '#5d9098', refl: .6, bay: 1.55, floor: 3.6, win: [.93, .82], recess: .08, bars: [0, 1], metal: .7 } : rear, { floor: '#98958d', wall: metal, height: .7 });
    for (const f of [west, south]) {
      const at = from(f, PROW), sl = (a, b, ...r) => slab(k, f, ...at(a, b), ...r);
      sl(-1.3, f.L, 0, 1.5, T - .1, T + .45, '#c3c9ca', { metal: true, bottom: true });
      sl(-1.45, f.L, 1.4, 1.62, T - .2, T + .6, '#d9dddd', { metal: true });
      sl(12.4, f.L, 0, .28, G - .35, G + .35, '#d0c3ae', { finish: SURF.ASHLAR }); sl(12.4, f.L, 0, .34, A21 - .25, A21 + .35, '#c98465', { finish: SURF.BRICK });
      sl(12.4, f.L, 0, .2, 13.35, 13.65, '#cf8d6e', { finish: SURF.BRICK });
      const n = Math.round((f.L) / 6.2), w = f.L / n;
      if (k.lod < 2) for (let i = 2; i <= n; i++) {
        const s = w * i;
        sl(Math.max(12.4, s - .62), Math.min(f.L, s + .62), 0, .24, G, A21, brick, { finish: SURF.BRICK });
        if (k.lod || i === n) continue;
        for (const y of [9.45, 17.55]) sl(s + .95, s + w - .95, .02, .12, y - .7, y + .55, '#8f9a9c', { metal: true });
        for (let j = 0; j < 4; j++) sl(s + .95, s + w - .95, 0, .26, G + 4.05 * j + .55, G + 4.05 * j + .72, '#d2b49d', { finish: SURF.ASHLAR });
      }
      const [g0, g1] = at(0, 12.2);
      k.wall(f.at(g0, .55), f.at(g1, .55), G, A21 + .2, { seed: -3, wall: '#8f9b9e', glass: '#4b7a88', refl: .8, bay: 2.03, floor: 4.05, win: [.96, .72], recess: .06, bars: [0, 1], metal: .75 });
      sl(12.1, 12.45, 0, .9, 0, T, metal, { metal: true });
      for (let j = 0; j <= 4; j++) sl(j ? -.95 : -.8, 12.45, .4, j ? 1.35 : 1.1, G + 4.05 * j - .22, G + 4.05 * j + .12, '#c9cfd0', { metal: true, bottom: true });
      if (k.lod < 2) for (let i = 1; i < 6; i++) sl(i * 2.03 - .05, i * 2.03 + .05, .55, .72, G, A21, '#c3cacc', { metal: true });
      const [d0, d1] = at(.2, 12);
      shopfronts(k, f, A, d0, d1, G - .3, { every: 12, first: 3, frame: '#8f999c', pier: '#8f999c', finish: 0, names: false });
    }
    k.cyl(PROW[0] + .35, PROW[1] - .05, .75, .75, G, A21, '#7fa0a8', { seg: 10, metal: true });
    const [a0, a1] = from(west, PROW)(12.6, west.L - .3);
    shopfronts(k, west, A, a0, a1, G - .35, { every: 9.3, pier: '#6b5f57' });
    const at = from(south, PROW), [b0, b1] = at(12.6, 32), [c0, c1] = at(50, south.L - .3), [e0, e1] = at(33, 49);
    shopfronts(k, south, A, b0, b1, G - .35, { every: 9.6, first: 2, pier: '#6b5f57', names: false }); shopfronts(k, south, A, c0, c1, G - .35, { every: 9.6, first: 4, pier: '#6b5f57', names: false });
    pane(k, south, e0, e1, 0, G - .3, '#9c7a48', { d: .05 });
    if (k.lod < 2) for (let i = 0; i < 4; i++) A.front('lobby', south, e0 + 4 * i, e0 + 4 * (i + 1), 0, G - .5, .09);
    if (k.lod < 2) for (let i = 0; i <= 10; i++) slab(k, south, e0 + 1.6 * i - .04, e0 + 1.6 * i + .04, 0, .2, 0, G - .4, '#8d9698', { metal: true });
    const m = (e0 + e1) / 2;
    slab(k, south, e0 - .8, e1 + .8, 0, 4.2, G - .35, G + .3, '#6f777a', { metal: true, bottom: true });
    A.front('lcc', south, m - 4.6, m + 4.6, 3.25, 4.2, .26);
    for (const s of [m - 3, m, m + 3]) entry(k, south, s, 2.3, 2.6, '#c5cacb', .2);
    for (const [x, z, a, b, h, c] of [[326, 150, 16, 9, 3.4, '#8f9698'], [338, 108, 12, 8, 2.8, '#a3a7a6'], [318, 164, 7, 5, 2.2, '#b4b7b5'], [334, 186, 9, 6, 2.6, '#8f9698'], [351, 92, 8, 6, 2.4, '#b4b7b5'], [312, 142, 4, 4, 1.6, '#c0c2bf'], [354, 188, 6, 5, 2.2, '#a3a7a6'], [325, 128, 5, 3, 1.5, '#c0c2bf']]) if (k.lod < 2 || a > 10) k.box(x, z, a, b, T, T + h, c, { rot: -.94, metal: true });
    A.done();
  },
};

const MP = [[318.6, 244.5], [314.3, 244.7], [303.3, 237.5], [290.1, 228.1], [276, 229.1], [273.1, 247.2], [248, 248.3], [247.1, 233], [258.3, 200.7], [268.1, 181.1], [324.1, 218.7]];
const sand = '#cbb79a', steel = '#23282e';
const millennium = {
  name: 'Millennium Place', home: 'common', wide: true, clear: true, anchor: [268.1, 181.1], height: 51, outline: [MP, speck(287, 231.5)], error: [.2, 1, 3.5],
  build(k) {
    const T = 47, G = 4.8, n = 14, F = (T - G) / n, A = signAtlas(k, 512, cells({ lx: [0, 458, 256, 54, (c, w, h) => label(c, w, h, 'LEGAL CROSSING', { bg: '#15171a', fg: '#ff4a3a', size: .62 })], mp: [256, 458, 256, 54, (c, w, h) => label(c, w, h, 'MILLENNIUM PLACE', { bg: '#23282e', fg: '#efe6d2', size: .5, font: '500 {}px Georgia, serif' })] }), { glow: .42 });
    const N = pick(MP, 296, 200), W = [pick(MP, 263.2, 191), pick(MP, 252.7, 217), pick(MP, 247.5, 240.6)], all = edges(MP);
    const glass = { seed: -4, wall: '#343c44', glass: '#64808f', refl: .34, bay: 1.4, floor: F, win: [.95, .8], recess: .07, bars: [0, 3], metal: .6 };
    const ashlar = { seed: -5, wall: sand, finish: SURF.ASHLAR, glass: '#3c4a54', refl: .4, bay: 4.6, floor: F, win: [.26, .42], recess: .35, bars: [0, 0] };
    k.prism(MP, 0, G, { wall: '#2b2e32', finish: SURF.GRANITE, blank: true }, false);
    k.prism(MP, G, T, (i, a) => W.some(f => same(f, a)) ? glass : ashlar, { floor: '#a3a098', wall: '#5c5f60', height: 1.1 });
    const bay = (f, s0, s1, out, y1) => {
      k.wall(f.at(s0, out), f.at(s1, out), G, y1, { ...glass, seed: -6 - Math.round(s0 + out * 10) % 23, bay: (s1 - s0) / Math.max(1, Math.round((s1 - s0) / 1.4)), floor: (y1 - G) / Math.round((y1 - G) / F) });
      for (const s of [s0, s1]) slab(k, f, s - .13, s + .13, 0, out + .28, G - .1, y1 + .3, steel, { metal: true });
      slab(k, f, s0, s1, 0, out + .2, y1, y1 + .35, steel, { metal: true });
      if (k.lod > 1) return;
      for (let j = 0; j < Math.round((y1 - G) / F); j++) slab(k, f, s0, s1, out, out + .16, G + F * j - .14, G + F * j + .2, steel, { metal: true });
      if (!k.lod) for (let s = s0 + 5.4; s < s1 - 3; s += 5.4) slab(k, f, s - .06, s + .06, out, out + .14, G, y1, steel, { metal: true });
    };
    let t = 0;
    for (const f of W) { const m = Math.max(1, Math.round(f.L / 10.8)); for (let i = 0; i < m; i++, t++) bay(f, f.L * i / m + .1, f.L * (i + 1) / m - .1, t % 2 ? .9 : .3, T - (t % 3 === 1 ? 0 : .02) + (t % 2 ? 1.2 : .4)); }
    const L = N.L, five = same(N, [324.1, 218.7]) ? s => L - s : s => s, seg = (a, b) => [Math.min(five(a), five(b)), Math.max(five(a), five(b))];
    for (let i = 0; i < 6; i++) { const a = i ? 7.5 + (i - 1) * 11.6 + 5.6 : .2, b = a + (i ? 5.2 : 6.2); if (b < L) bay(N, ...seg(a, b), i ? 1.1 : .3, T + (i ? .2 : 1.2)); }
    if (!k.lod) for (const f of all) { if (W.includes(f) || f.L < 6) continue; for (let j = 1; j < n; j += 1) slab(k, f, 0, f.L, 0, .03, G + F * j - .02, G + F * j + .02, '#a08d72'); }
    slab(k, N, 0, L, 0, .3, G - .3, G + .25, sand, { finish: SURF.ASHLAR });
    W.forEach((f, i) => { slab(k, f, 0, f.L, 0, 1.15, G - .3, G + .1, steel, { metal: true, bottom: true }); shopfronts(k, f, A, .3, f.L - .3, G - .3, { every: 7.6, first: [1, 4, 2][i], frame: '#17191b', pier: '#33363a', awn: i === 1 ? '#7e1c20' : null }); });
    const [q0, q1] = seg(1, 20), [r0, r1] = seg(24, 33), [u0, u1] = seg(37, L - .4);
    shopfronts(k, N, A, q0, q1, G - .3, { every: 9.5, first: 1, frame: '#17191b', pier: '#33363a', names: false });
    shopfronts(k, N, A, u0, u1, G - .3, { every: 9.8, first: 0, frame: '#17191b', pier: '#33363a', names: false });
    pane(k, N, r0, r1, 0, G - .3, '#9c7a48', { d: .05 }); A.front('lobby', N, r0, (r0 + r1) / 2, 0, G - .4, .08); A.front('lobby', N, (r0 + r1) / 2, r1, 0, G - .4, .08);
    slab(k, N, r0 - .4, r1 + .4, 0, 3, 3.7, 4.05, steel, { metal: true, bottom: true }); A.front('mp', N, (r0 + r1) / 2 - 2.6, (r0 + r1) / 2 + 2.6, 4.1, 5.1, .36);
    entry(k, N, (r0 + r1) / 2, 2.4, 2.7, '#1f2225', .12);
    const w0 = W[0], ls = same(w0, [268.1, 181.1]) ? 3.4 : w0.L - 3.4;
    A.front('lx', w0, ls - 2.7, ls + 2.7, G + .2, G + 1.3, 1.22); slab(k, w0, ls - 2.8, ls + 2.8, .9, 1.19, G + .1, G + 1.4, '#15171a', { metal: true });
    const c = [259.5, 238], P = [[249.5, 246], [270.5, 245], [270, 229], [251.5, 229]];
    k.box(...c, 19, 14, T, T + 3.1, '#5f6a70', { rot: -.04, metal: true });
    const q = P.map(([x, z], i) => [x, T + (i < 2 ? 3.7 : 5), z]);
    k.poly(q, '#33393e', 0, [0, 1, 0], true); k.poly(q.map(p => [p[0], p[1] - .3, p[2]]), '#7a6a52', 0, [0, -1, 0]);
    if (k.lod < 2) q.forEach((p, i) => { const r = q[(i + 1) % 4]; beam(k, [p[0], p[1] - .15, p[2]], [r[0], r[1] - .15, r[2]], .35, steel, { metal: true }); k.box(p[0], p[2], .22, .22, T, p[1], steel, { metal: true }); });
    for (const [x, z, a, b, h] of [[290, 214, 14, 8, 3.2], [308, 224, 7, 5, 2.4], [272, 199, 6, 5, 2.2], [281, 220, 4, 3, 1.5]]) if (k.lod < 2 || a > 10) k.box(x, z, a, b, T, T + h, '#8b8d8c', { rot: .59 });
    A.done();
  },
};

const RITZ = [[207.8, 193.3], [232.5, 193.4], [239.2, 196.5], [232.9, 207.3], [223.1, 227.2], [220.3, 226.8], [220.1, 226], [189.8, 225.7], [190.4, 213], [192.5, 213.1], [193.9, 192.9]];
const SHAFT = [[207.8, 193.4], [214.5, 193.4], [214.5, 225.95], [189.8, 225.7], [190.4, 213], [192.5, 213.1], [193.9, 193]];
const ritz = {
  name: 'Ritz-Carlton Residences, north tower', home: 'common', wide: true, clear: true, anchor: [233, 206], height: 138, outline: [RITZ], error: [.2, 1, 3.5],
  build(k) {
    const T = 21.4, H = 135, G = 5, n = 5, F = (T - G) / n, A = signAtlas(k, 512, cells({}), { glow: .42 });
    const e1 = pick(RITZ, 236, 202), e2 = pick(RITZ, 228, 217.3), S = pick(RITZ, 215, 226), low = [e1, e2];
    const glass = { seed: -31, wall: '#aebabc', glass: '#6b8d8c', refl: .34, bay: 1.45, floor: F, win: [.94, .78], recess: .07, bars: [0, 3], metal: .6 };
    const shaft = { seed: -32, wall: '#7f97a8', glass: '#5a86a6', refl: .85, bay: 1.45, floor: 3.45, win: [.94, .74], recess: .05, bars: [0, 0], metal: .7 };
    k.prism(RITZ, 0, G, { wall: '#4a4c4e', finish: SURF.GRANITE, blank: true }, false);
    k.prism(RITZ, G, T, glass, { floor: '#a29f97', wall: '#b9c1c2', height: 1.1 });
    k.prism(SHAFT, T, H - 7, shaft, false);
    k.prism(SHAFT, H - 7, H, { ...shaft, glass: '#8fb0c0' }, { floor: '#8d9294', wall: '#aab8c0', height: 2.4 });
    if (k.lod < 2) for (const f of edges(SHAFT)) if (f.L > 5) k.fins(f.a, f.b, T, H + 2.4, { every: 2.9, w: .16, out: .38, colour: '#dfe6e9', metal: true });
    k.box(202, 211, 11, 17, H, H + 5.5, '#97a3aa', { metal: true });
    for (const f of low) {
      slab(k, f, 0, f.L, 0, .3, G - .5, G + .15, '#c9c4b8', { finish: SURF.ASHLAR }); slab(k, f, -.2, f.L + .2, 0, .5, T - .15, T + .3, '#ccd3d4', { metal: true });
      if (k.lod < 2) for (let j = 1; j < n; j++) slab(k, f, 0, f.L, 0, .22, G + F * j - .16, G + F * j + .16, '#c4cccd', { metal: true });
      if (!k.lod) for (let j = 0; j < n; j++) for (const y of [.95, 1.5, 2.05]) slab(k, f, f === e1 ? 0 : .2, f.L, 0, .14, G + F * j + y, G + F * j + y + .05, '#aab7b9', { metal: true });
    }
    const s1 = same(e1, [239.2, 196.5]) ? 0 : e1.L, D = s1 ? -1 : 1, sp = (a, b) => [Math.min(s1 + D * a, s1 + D * b), Math.max(s1 + D * a, s1 + D * b)];
    slab(k, e1, ...sp(.05, 4.3), 0, .16, G + .2, T, '#8b9698', { metal: true });
    for (let j = 0; j < n; j++) {
      const y = G + F * j + .3, [a, b] = sp(.25, 4.2);
      slab(k, e1, a, b, 0, 1.5, y - .2, y, '#c9ced0', { bottom: true });
      if (k.lod > 1) continue;
      k.wall(e1.at(a + .4, .18), e1.at(b - .3, .18), y, y + 2.4, { seed: -41 - j, wall: '#4a5356', glass: '#4d7076', refl: .34, bay: (b - a - .7) / 2, floor: 2.4, win: [.93, .93], recess: .07, bars: [0, 0], metal: .6 });
      railing(k, e1, a, b, y, 1.05, 1.44, '#697276', .3);
      for (const s of [a, b]) slab(k, e1, s - .03, s + .03, .1, 1.45, y + .95, y + 1.05, '#697276', { metal: true });
    }
    low.forEach((f, i) => shopfronts(k, f, A, .25, f.L - .25, G - .5, { every: 6.8, first: i * 2 + 2, frame: '#1b1d1f', pier: '#4a4c4e', awn: '#16181a' }));
    if (S && S.L > 6) shopfronts(k, S, A, .4, S.L - .4, G - .5, { every: 8, first: 5, frame: '#1b1d1f', pier: '#4a4c4e', names: false });
    A.done();
  },
};

const TEMPLE = [[331.5, 68.2], [308.9, 53], [292, 76.9], [314.2, 91]];
const temple = {
  name: 'Blake and Amory Building', home: 'common', wide: true, clear: true, anchor: [331.5, 68.2], height: 37, outline: [TEMPLE], error: [.2, 1, 3.5],
  build(k) {
    const T = 34.7, G = 4.5, M = 7.6, U = 12.6, n = 6, F = (T - 1.6 - U) / n, white = '#dcdad2', green = '#2c3d37', S = { finish: SURF.ASHLAR }, A = signAtlas(k, 512, cells({}), { glow: .42 });
    const fronts = [pick(TEMPLE, 322.8, 79.6), pick(TEMPLE, 320.2, 60.6)], street = a => fronts.some(f => same(f, a));
    const glass = { seed: -33, wall: '#c9c7be', finish: SURF.ASHLAR, glass: '#3f5358', refl: .5, bay: 1.95, floor: F, win: [.74, .74], recess: .22, bars: [0, 1] };
    k.prism(TEMPLE, 0, U, (i, a) => street(a) ? { wall: green, blank: true } : { wall: '#a4877a', finish: SURF.BRICK, blank: true }, false);
    k.prism(TEMPLE, U, T, (i, a) => street(a) ? glass : { wall: '#a4877a', finish: SURF.BRICK, glass: '#3a464c', refl: .3, bay: 4.2, floor: F, win: [.3, .5], recess: .2, bars: [1, 1] }, { floor: '#98958d', wall: white, height: 1 });
    fronts.forEach((f, q) => {
      const m = Math.max(1, Math.round(f.L / 3.9)), w = f.L / m;
      shopfronts(k, f, A, .2, f.L - .2, G, { every: 7.4, first: q * 3, frame: green, pier: green, finish: 0, names: false });
      slab(k, f, 0, f.L, 0, .55, G - .35, G + .3, green); slab(k, f, 0, f.L, 0, .45, M - .15, M + .2, green);
      k.wall(f.at(0, .12), f.at(f.L, .12), G + .3, M - .15, { seed: -34, wall: green, glass: '#50666a', refl: .5, bay: w / 2, floor: M - G - .45, win: [.9, .86], recess: .08, bars: [0, 0], metal: .3 });
      for (let i = 0; i < m; i++) {
        const c = w * (i + .5);
        archWindow(k, f, c, M + .25, w - .95, U - M - .75, { glass: '#3a4c50', stone: green, ring: .2, depth: .3, sill: false, bars: false, finish: 0 });
        if (k.lod < 2) { for (const e of [-.32, .32]) slab(k, f, c + e * (w - .95) - .05, c + e * (w - .95) + .05, .05, .22, M + .2, U - 1.1, green); slab(k, f, c - (w - .95) / 2, c + (w - .95) / 2, .05, .24, M + 2.1, M + 2.35, green); }
      }
      for (let i = 0; i <= m; i++) {
        const c = Math.min(f.L - .3, Math.max(.3, w * i));
        slab(k, f, c - .3, c + .3, 0, .42, M + .9, T + .3, white, S);
        if (k.lod > 1) continue;
        slab(k, f, c - .46, c + .46, 0, .72, M + .1, M + .95, '#8f8a78', S); slab(k, f, c - .3, c + .3, 0, .55, M - .45, M + .1, '#8f8a78', S);
        if (i < m) slab(k, f, w * (i + .5) - .1, w * (i + .5) + .1, 0, .26, U, T, white, S);
      }
      if (k.lod < 2) for (let j = 0; j <= n; j++) slab(k, f, 0, f.L, 0, .16, U + F * j - .12, U + F * j + .16, white, S);
      slab(k, f, -.3, f.L + .3, 0, .85, T - .5, T, white, S); slab(k, f, -.4, f.L + .4, 0, 1.05, T, T + .35, '#e6e4dc', S);
      if (!k.lod) for (let x = .3; x < f.L; x += .6) slab(k, f, x - .14, x + .14, .3, .75, T - .85, T - .5, white, S);
    });
    k.box(311, 73, 9, 6, T, T + 3, '#8f9490', { rot: .59 }); k.box(302, 66, 4, 3, T, T + 1.8, '#b4b7b5', { rot: .59 });
    A.done();
  },
};

export const washingtonStreet = [lafayette, millennium, ritz, temple];
