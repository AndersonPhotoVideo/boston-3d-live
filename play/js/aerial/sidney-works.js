import { SURF, disc, beam } from './kit.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { units } from './westend-parts.js';
import { works, mill, shed, pierced, around, toward, row, hole, clear, fascia, canopy, dock, shade } from './works-kit.js';

const HOME = 'cambridgeport', SE = [.737, .676], NW = [-.737, -.676], NE = [.676, -.737], SW = [-.676, .737];
const is = (f, d) => f.n[0] * d[0] + f.n[1] * d[1] > .8;
const place = (name, rings, height, build, more) => works(name, HOME, rings, height, build, more);

const ACCELERON = [[289.6, -42], [233.5, -86.6], [267.7, -125.4], [315.5, -87.3], [310.2, -81], [316.5, -75.9]];
function acceleron(k) {
  const all = mill(k, {
    ring: ACCELERON, h: 5, wall: '#8a4334', head: '#a2604a', sill: '#c9c4b8', roof: '#dcdcd6', count: 14, rim: { high: .55, out: .14 }, trim: '#1f2426', glass: '#4a5b64',
    holes: f => {
      if (is(f, NW)) { const list = row(f, 15, { y: 1, w: 2.15, h: 2.65, arch: .42, cols: 2, t0: .8, t1: f.L - .8 }); list.splice(7, 1, { ...list[7], a: list[7].a - .2, b: list[7].b + .2, c: .1, d: 3.15, arch: 0, kind: 'door', cols: 3 }); return list; }
      const n = Math.max(1, Math.round(f.L / 4.4)), list = row(f, n, { y: 1, w: 2.1, h: 2.65, arch: .42, cols: 2 }); if (is(f, SE) && f.L > 20) list[2] = hole((list[2].a + list[2].b) / 2, 3, .1, 3.2, { kind: 'roller' }); return f.L < 4 ? [] : list;
    },
  });
  const f = toward(all, ...NW); if (k.lod > 1) return;
  slab(k, f, f.L / 2 - 1.5, f.L / 2 + 1.5, 3.2, 3.95, .02, .14, '#20262b', { finish: SURF.PAINT });
}

const AXOFT = [[238.8, -15.7], [218, -20.1], [191.8, -41.5], [211.3, -63.3], [250.9, -31]];
function axoft(k) {
  const slit = { w: .85, h: 2.9, rows: 2 };
  const all = mill(k, {
    ring: AXOFT, h: 5, wall: '#e9ebea', base: [1.35, '#7b8287'], edge: 'fascia', rim: { colour: '#747b80', high: .5, out: .16 }, roof: '#565c61', count: 5, seed: 3, trim: '#15191b', glass: '#33424a', deep: .2,
    holes: f => { const list = row(f, Math.max(1, Math.round(f.L / 5.2)), { y: 1.05, ...slit }); return is(f, SW) && f.L > 20 ? [...clear(list, f.L - 5.4, f.L - .4), hole(f.L - 2.6, 2.2, .06, 2.6, { kind: 'door', cols: 2 })] : f.L < 4 ? [] : list; },
  });
  if (k.lod > 1) return;
  const side = all.find(f => is(f, SW) && f.L > 20), yard = all.find(f => f.n[1] > .9) || toward(all, 0, 1);
  for (const t of [side.L - 4.2, side.L - 1]) { const p = side.p(t, 1.1); k.cyl(p[0], p[1], .1, .1, 0, 1.05, '#d8c9a0', { seg: 8 }); }
  slab(k, yard, 1.1, 1.5, 1.5, 2.2, 0, .18, '#a9adac', { finish: SURF.PAINT });
  for (const t of [4.4, 9.2]) skip(k, yard, t);
}
function skip(k, f, t, red = '#a3161c') {
  slab(k, f, t, t + 1.9, .22, 1.15, .5, 1.6, red, { finish: SURF.PAINT, rear: true, bottom: false }); slab(k, f, t - .06, t + 1.96, 1.15, 1.24, .44, 1.66, '#232729', { finish: SURF.PAINT, rear: true });
  if (k.lod) return; for (const q of [t + .35, t + .95, t + 1.55]) slab(k, f, q - .05, q + .05, .3, 1.15, 1.6, 1.68, red, { finish: SURF.PAINT, hi: .9 }); for (const q of [t + .15, t + 1.75]) for (const o of [.65, 1.45]) { const p = f.p(q, o); k.cyl(p[0], p[1], .1, .1, .02, .22, '#1c1e1f', { seg: 8 }); }
}

const WHITE_FRONT = [[228.1, -98.4], [183.7, -50.1], [172.8, -58.8], [217.1, -107.1]], WHITE_REAR = [[217.1, -107.1], [172.8, -58.8], [150.4, -76.6], [192.2, -126.9]];
function painted(k) {
  const style = { wall: '#e8eaeb', base: [1.05, '#8d9499'], trim: '#1a1e21', glass: '#3a4a56', deep: .28, edge: 'fascia' }, rim = { colour: '#dfe2e2', high: .55, out: .2 };
  const stack = (c, w, cols) => [hole(c, w, .95, 2.1, { cols }), hole(c, w, 3.05, 2, { kind: 'panel', colour: '#a3a9ad', deep: .08 }), hole(c, w, 5.05, 1.95, { cols })];
  const slits = c => [-.95, .95].flatMap(d => [hole(c + d, .62, 1.2, 1.9), hole(c + d, .62, 5.1, 1.7)]);
  const front = mill(k, { ...style, ring: WHITE_FRONT, h: 7.7, rim, roof: '#d9dad6', count: 5, seed: 5, holes: f => {
    if (is(f, NW)) return []; const n = Math.max(1, Math.round(f.L / 7.3)), B = f.L / n;
    return Array.from({ length: n }, (_, i) => { const c = B * (i + .5); return is(f, SE) && i === 3 ? [hole(c, 2.4, .08, 2.9, { kind: 'door', cols: 2, deep: .9 }), hole(c, 3.6, 5.05, 1.95, { cols: 2 })] : i % 3 === 1 ? slits(c) : stack(c, i % 3 ? 3.2 : 4.4, i % 3 ? 2 : 3); }).flat();
  } });
  mill(k, { ...style, ring: WHITE_REAR, h: 4.6, rim: { ...rim, high: .35, out: .12 }, roof: '#dedfda', count: 12, seed: 7, holes: f => is(f, SE) ? [] : row(f, Math.max(1, Math.round(f.L / 6.2)), { y: 1.1, w: 2.5, h: 1.9, cols: 2 }).map((o, i) => i % 4 === 2 ? { ...o, a: o.a + .6, b: o.b - .6, c: .06, d: 2.4, kind: 'steel' } : o) });
  if (k.lod > 1) return;
  const f = toward(front, ...SE), bloom = (t, y, r, colour, n, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), w = r * .22; quad(k, [f.at(t + c * .08, .025, y + s * .08), f.at(t + c * r * .6 - s * w, .025, y + s * r * .6 + c * w), f.at(t + c * r, .025, y + s * r), f.at(t + c * r * .6 + s * w, .025, y + s * r * .6 - c * w)], [tone(k, colour)], [f.n[0], 0, f.n[1]], SURF.PAINT); } };
  for (const [i, c] of [[0, '#7d78b5'], [1, '#9a95c9'], [2, '#6b66a8'], [4, '#8a86bd'], [5, '#7d78b5']]) { const B = f.L / Math.round(f.L / 7.3); bloom(B * (i + 1) - .1, 2.3 + i % 2 * .9, .95, c, 7, i); bloom(B * (i + 1) + .7, 4 + i % 3 * .5, .6, c, 6, i * .7); }
}

const BLUE_FRONT = [[172.2, -41.3], [162.3, -49.7], [123.7, -4.4], [133.6, 4]], BLUE_REAR = [[162.3, -49.7], [143.9, -65.1], [105.3, -19.8], [123.7, -4.4]];
const NAVY = '#234a78', MINT = { trim: '#a9bdb9', glass: '#587f7c', refl: .46 };
function metalCorner(k, f, t0, t1, holes) {
  const g = frame(f.p(t0, .16), f.p(t1, .16)); pierced(k, g, holes(g), { y1: 7.5, wall: '#dfe3e5', finish: SURF.PAINT, deep: .11, ...MINT });
  for (const [t, s] of [[0, -1], [g.L, 1]]) quad(k, [g.at(t, -.16, 0), g.at(t, 0, 0), g.at(t, 0, 7.5), g.at(t, -.16, 7.5)], [tone(k, '#dfe3e5', .8)], [g.u[0] * s, 0, g.u[1] * s], SURF.PAINT);
  if (k.lod) return; for (const y of [2.5, 5]) slab(k, g, 0, g.L, y, y + .03, 0, .012, '#a7adb0', { finish: SURF.PAINT, left: false, right: false });
}
function navy(k) {
  const style = { base: [.9, '#1c3d66'], deep: .24, edge: 'fascia', ...MINT }, rim = { colour: '#1f4470', high: .6, out: .18 };
  const front = mill(k, { ...style, wall: NAVY, ring: BLUE_FRONT, h: 7.3, rim, roof: '#4a4f55', count: 5, seed: 2, holes: f => is(f, SE) ? [...row(f, 8, { y: .95, w: 3.3, h: 2.15, cols: 2, t0: 5.4, t1: f.L - 5.4 }).map((o, i) => i === 4 ? { ...o, a: o.a + .6, b: o.b - .6, c: .08, kind: 'door' } : o), ...row(f, 8, { y: 4.75, w: 2.5, h: 1.75, cols: 2, t0: 5.4, t1: f.L - 5.4 })] : is(f, NW) ? [] : [hole(f.L / 2, .01, 0, .01)] });
  for (const f of front.filter(f => is(f, SE))) for (const [a, b, door] of [[0, 5, 1], [f.L - 5, f.L, 0]]) metalCorner(k, f, a, b, g => door ? [hole(3.6, 1.3, .1, 2.5, { kind: 'door', cols: 1 }), hole(1.5, 1.7, .6, 6.2, { rows: 4 })] : [hole(1.4, 1.3, .1, 2.5, { kind: 'door', cols: 1 }), hole(g.L - 1.5, 1.7, .6, 6.2, { rows: 4 })]);
  for (const f of front.filter(f => is(f, NE) || is(f, SW))) metalCorner(k, f, is(f, NE) ? 0 : f.L - 6.4, is(f, NE) ? 6.4 : f.L, g => [hole(g.L / 2, 4.6, .9, 2.2, { cols: 3 }), hole(g.L / 2, 4.6, 4.2, 2.4, { cols: 3 })]);
  const rear = mill(k, { ...style, wall: NAVY, ring: BLUE_REAR, h: 4.7, rim: { ...rim, high: .35, out: .12 }, roof: '#4a4f55', count: 7, seed: 4, holes: f => is(f, SE) ? [] : is(f, NW) ? [hole(8, 3.6, 1.1, 3, { kind: 'roller' }), hole(15, 1, 1.1, 2.1, { kind: 'steel' }), hole(23, 3.6, 1.1, 3, { kind: 'roller' }), hole(30, 1.2, 1.4, 2.4, { kind: 'louvre' }), ...row(f, 4, { y: 1.5, w: 2.4, h: 1.8, cols: 2, t0: 34, t1: f.L - 1 })] : row(f, Math.max(1, Math.round(f.L / 5)), { y: 1, w: 3, h: 2.05, cols: 2 }) });
  const back = toward(rear, ...NW); canopy(k, back, 3, 33, 4.35, { colour: '#8fa3b0' }); dock(k, back, 15, 3.4);
}

const PALE = [[104.6, -96.9], [132.7, -74.3], [94.2, -27.1], [66, -49.7]];
function pale(k) {
  const all = mill(k, { ring: PALE, h: 4.9, wall: '#d4d6d1', base: [.7, '#9a9d99'], edge: 'fascia', rim: { colour: '#5f676b', high: .45, out: .2 }, roof: '#4d5257', count: 7, seed: 9, trim: '#54666a', glass: '#5c7478', finish: SURF.PAINT,
    holes: f => row(f, Math.max(1, Math.round(f.L / 6)), { y: 1, w: 4, h: 2.7, cols: 4, rows: 3 }).map((o, i) => i % 4 === 3 ? { ...o, a: o.a + .3, b: o.b - .3, c: .08, kind: 'roller', cols: 1, rows: 1 } : o) });
  const f = toward(all, ...SE); canopy(k, f, 4, f.L - 6, 4.2, { colour: '#9aa3a6', out: 1.8 });
}

const COURT = [[192.1, 13.1], [171.9, -3], [182.8, -16.6], [176.1, -22], [184.2, -32], [211.2, -10.6]], GARAGE_SHED = [[184.2, -32], [176.1, -22], [203, -.7], [211.2, -10.6]], WING = [[192.1, 13.1], [181.5, 4.6], [192.4, -9], [203, -.7]];
const HOUSE = [[170.2, -4.8], [164.5, -10.2], [168.5, -14.3], [174.2, -8.9]];
function court(k) {
  const list = shed(k, { front: [[184.2, -32], [176.1, -22]], deep: 34.3, eaves: 3.9, ridge: 5.9, wall: '#aeb2b4', roof: '#6d7376', finish: SURF.PAINT, base: [.5, '#8b9093'], trim: '#c8ccce', ...MINT,
    holes: (f, i) => i === 0 ? [hole(3.6, 1.5, 1.1, 1.7, { cols: 1 }), hole(6.2, 1.5, 1.1, 1.7, { cols: 1 }), hole(10.4, 1.9, 1.1, 1.7, { cols: 1 })] : i === 2 ? [hole(f.L / 2, 3, .08, 3, { kind: 'roller' })] : row(f, 5, { y: 1.25, w: 4, h: 1.5, cols: 4 }) });
  mill(k, { ring: WING, h: 6.9, wall: '#b9bdbf', finish: SURF.PAINT, edge: 'fascia', rim: { colour: '#9ba1a4', high: .3, out: .1 }, roof: '#dcddd8', count: 3, ...MINT,
    holes: f => is(f, NW) ? [hole(4, 5.4, 4.2, 1.6, { cols: 4 }), hole(4, 2.2, .08, 2.6, { kind: 'door', cols: 2 }), hole(f.L - 4.5, 5.6, .5, 5.6, { cols: 4, rows: 4 })] : row(f, 3, { y: 1, w: 2.2, h: 1.7, cols: 2 }) });
  k.cap([[182.8, -16.6], [171.9, -3], [181.5, 4.6], [192.4, -9]], .04, '#8d7466', SURF.PAVING);
  const east = list[3], west = list[1]; if (k.lod < 2) for (const f of [east, west]) for (const t of [7, 17, 27]) { const p = f.p(t, -2.8); k.cyl(p[0], p[1], .2, .2, 4.6, 5.9, '#b9bdbe', { seg: 8 }); k.cyl(p[0], p[1], .34, .1, 5.9, 6.15, '#b9bdbe', { seg: 8 }); }
  const house = mill(k, { ring: HOUSE, h: 6.5, wall: '#7c3f33', sill: '#c6bfb2', top: '#b9b0a1', roof: '#57534e', count: 0, rim: { high: .5, out: .2, cap: '#8c9296', rows: 2 }, trim: '#d4d0c6', glass: '#47555c',
    holes: f => is(f, NW) ? [hole(1.45, 1.05, 4.05, 1.7, { rows: 2 }), hole(4.25, 1.05, 4.05, 1.7, { rows: 2 }), hole(1.7, 1.75, 1.05, 1.5), hole(4.35, 1.05, .15, 2.35, { kind: 'door', cols: 1 })] : row(f, 2, { y: 4.05, w: .95, h: 1.7, rows: 2 }) });
  const f = house.find(f => is(f, NW)); shade(k, f, .15, f.L - .15, 2.85, '#17191b', { out: 1, drop: .7 });
}

const PLAIN = [[114.9, 28], [93.4, 10.2], [100.3, 2], [96.5, -1.1], [100, -5.4], [120.5, 11.6], [112.8, 20.9], [117.5, 24.9]];
function whiteMill(k) {
  const all = mill(k, { ring: PLAIN, h: 11.2, wall: '#e6e5df', base: [.9, '#cfcfc9'], rim: { high: .45, out: .14, rows: 2, cap: '#c9c8c1' }, roof: '#6c6e6c', count: 3, trim: '#3b3f40', glass: '#39454b', sill: '#dad8d0',
    holes: f => f.L < 4 ? [] : [[.25, .55], [1.75, 1.95], [5.05, 1.95], [8.35, 1.95]].flatMap(([y, h], j) => row(f, Math.max(1, Math.round(f.L / 2.7)), { y, w: 1.15, h, rows: j ? 2 : 1 })) });
  const f = toward(all, ...NE); if (k.lod > 1) return;
  slab(k, f, f.L / 2 - 1.5, f.L / 2 + 1.5, 7.9, 8.02, 0, 1.1, '#3a3f41', { finish: SURF.IRON }); slab(k, f, f.L / 2 - 1.5, f.L / 2 + 1.5, 8.02, 8.95, 1.02, 1.1, '#3a3f41', { finish: SURF.IRON, rear: true });
}

const EMILY = [[181.5, -135.6], [152.2, -157.7], [144.5, -148.5], [173.7, -126.5]], EMILY_REAR = [[173.7, -126.5], [144.1, -91.7], [155.5, -82.8], [150.4, -76.6], [110.8, -107.4], [117, -114.3], [111.3, -119.5], [126.7, -136.5], [131.2, -132.4], [144.5, -148.5]];
function emily(k) {
  const style = { wall: '#7d4234', sill: '#b9b0a0', trim: '#15181a', glass: '#4b5c62', roof: '#dfe0db' };
  const all = mill(k, { ...style, ring: EMILY, h: 7.4, rim: { high: .7, out: .24, rows: 4, cap: '#4a4643' }, count: 3, holes: f => { if (is(f, SW)) return []; const n = f.L > 20 ? 6 : 2; return [...row(f, n, { y: .95, w: 3.9, h: 2.15, cols: 3 }).map((o, i) => n === 6 && i === 2 ? { ...o, a: o.a + .8, b: o.b - .8, c: .1, kind: 'door', cols: 2 } : o), ...row(f, n, { y: 4.55, w: 3.9, h: 2, cols: 3 })]; } });
  mill(k, { ...style, ring: EMILY_REAR, h: 4.2, rim: { high: .35, out: .12, rows: 2 }, count: 10, seed: 6, holes: f => is(f, NE) && f.L > 30 || f.L < 5 ? [] : row(f, Math.max(1, Math.round(f.L / 5)), { y: 1, w: 3, h: 1.95, cols: 3 }).map((o, i) => i % 5 === 4 ? { ...o, c: .08, d: 3.1, kind: 'roller' } : o) });
  return all;
}

const ERIE = [[202.8, 60], [231.6, 82.7], [269, 35.9], [236.5, 10.3], [218.2, 33.3], [221.8, 36.1]];
function erie(k) {
  const pattern = [[.9], [1.9], [1.9], [.75, .75, .75]];
  mill(k, { ring: ERIE, h: 7.9, wall: '#854637', base: [.35, '#c4c0b6'], sill: '#9a5a48', edge: 'fascia', rim: { colour: '#b4b8b6', high: .22, out: .08 }, roof: '#e0e1dc', count: 12, seed: 8, trim: '#d4d8d3', glass: '#5d8f80', refl: .4,
    holes: f => { if (f.L < 6) return []; const out = [], n = Math.round(f.L / 4.2), B = f.L / n; for (let i = 0; i < n; i++) pattern[i % 4].forEach((w, j, a) => { const c = B * (i + .5) + (j - (a.length - 1) / 2) * 1.25; out.push(hole(c, w, 4.85, 1.85, { cols: w > 1.5 ? 2 : 1 })); if (w > .8) out.push(hole(c, w, .95, 1.95, { cols: w > 1.5 ? 2 : 1 })); }); return out; } });
}

const DECKS = [[210.7, -8.1], [175, 36.3], [202.6, 58.1], [220.3, 36.1], [216.7, 33.2], [234.6, 10.8]];
function decks(k) {
  const all = around(DECKS), H = 21, n = 7, D = H / n, stone = '#b9ae97', dim = '#3b3732', open = all.filter(f => (is(f, SW) || is(f, NE)) && f.L > 20);
  for (const f of all) {
    if (!open.includes(f)) { quad(k, [f.at(0, 0, 0), f.at(f.L, 0, 0), f.at(f.L, 0, H + 1), f.at(0, 0, H + 1)], [tone(k, '#aaa59a', .92), tone(k, '#aaa59a', .92), tone(k, '#b5b0a5'), tone(k, '#b5b0a5')], [f.n[0], 0, f.n[1]], SURF.PAINT); if (!k.lod && f.L > 20) { for (let y = D; y < H; y += D) slab(k, f, 0, f.L, y - .07, y + .07, 0, .05, '#96928a', { finish: SURF.PAINT, left: false, right: false }); for (let i = 1, m = Math.round(f.L / 7.5); i < m; i++) slab(k, f, f.L * i / m - .16, f.L * i / m + .16, 0, H + 1, 0, .1, '#a19d94', { finish: SURF.PAINT }); } continue; }
    const tower = is(f, SW) ? [f.L - 4.6, f.L] : [0, 4.6], a = tower[0] ? 0 : 4.6, b = tower[0] ? tower[0] : f.L, back = k.lod > 1 ? -.05 : -4.5;
    for (let i = 0; i < n; i++) {
      const y = D * i; slab(k, f, a, b, y ? y - .25 : 0, y + 1, -.25, 0, stone, { finish: SURF.CONCRETE, bottom: k.lod < 2, top: k.lod < 2, left: false, right: false, rear: false });
      quad(k, [f.at(a, back, y + .9), f.at(b, back, y + .9), f.at(b, back, y + D), f.at(a, back, y + D)], [tone(k, dim, 1.1)], [f.n[0], 0, f.n[1]], SURF.CONCRETE);
      if (k.lod > 1) continue;
      quad(k, [f.at(a, back, y + D - .25), f.at(b, back, y + D - .25), f.at(b, 0, y + D - .25), f.at(a, 0, y + D - .25)], [tone(k, dim), tone(k, dim), tone(k, stone, .62), tone(k, stone, .62)], [0, -1, 0], SURF.CONCRETE);
      if (!k.lod) for (const q of [1.25, 1.5]) slab(k, f, a, b, y + q - .03, y + q + .03, -.1, -.05, '#a5a9a8', { finish: SURF.IRON, left: false, right: false });
    }
    slab(k, f, a, b, H - .25, H + 1, -.25, 0, stone, { finish: SURF.CONCRETE, rear: k.lod < 1 });
    if (k.lod < 2) for (let i = 0, m = Math.round((b - a) / 8); i <= m; i++) { const t = Math.min(b - .3, Math.max(a + .02, a + (b - a) * i / m - .14)); slab(k, f, t, t + .28, 0, H + 1, 0, .22, '#a3a8a9', { finish: SURF.PAINT }); }
    const g = frame(f.p(tower[0], .3), f.p(tower[1], .3)); k.wall(g.a, g.b, 0, H + 2, { wall: '#b4babc', finish: SURF.PAINT, glass: '#4d6b80', refl: .5, bay: g.L / 3, floor: D, win: [.9, .9], recess: .06, bars: [0, 1] }, 0, 3);
    for (const [t, s] of [[0, -1], [g.L, 1]]) quad(k, [g.at(t, -4, 0), g.at(t, 0, 0), g.at(t, 0, H + 2), g.at(t, -4, H + 2)], [tone(k, '#a9b0b2')], [g.u[0] * s, 0, g.u[1] * s], SURF.PAINT);
    k.cap([g.p(0), g.p(g.L), g.p(g.L, -4), g.p(0, -4)], H + 2, '#8f9698');
  }
  k.cap(DECKS, H, '#77756f', SURF.ASPHALT);
}

const INTELLIA_LOW = [[295.7, 87.8], [293.1, 85.8], [289.3, 88.1], [274.6, 76.2], [277.1, 73.4], [265.3, 64.3], [281.1, 44.4], [305.7, 81.1]], INTELLIA = [[305.7, 81.1], [281.1, 44.4], [297.6, 23.5], [307.5, 31.2], [309.2, 29.2], [313.1, 27.7], [318.6, 36.5], [317.4, 38], [333.7, 62.3]];
function intellia(k) {
  const style = { wall: '#eeeeea', finish: SURF.CONCRETE, trim: '#3d5a58', glass: '#6f9a94', refl: .44, edge: 'fascia', deep: .18 }, rim = { colour: '#8d949a', high: .32, out: .16 }, bay = f => Math.max(1, Math.round(f.L / 6.2)), skin = '#c9cbc6';
  const sash = (c, w) => [hole(c, w, 1.4, 1.2, { kind: 'panel', colour: skin, deep: .1 }), hole(c, w, 2.6, 3.2, { cols: 4, rows: 3 })];
  mill(k, { ...style, ring: INTELLIA_LOW, h: 6.7, rim, roof: '#dcddd7', count: 4, holes: f => f.L < 5 ? [] : Array.from({ length: bay(f) }, (_, i) => sash(f.L * (i + .5) / bay(f), f.L / bay(f) - 1)).flat() });
  mill(k, { ...style, ring: INTELLIA, h: 10, rim, roof: '#5a6065', count: 8, seed: 4, holes: (f, all, n) => f.L < 5 ? [] : Array.from({ length: bay(f) }, (_, i) => {
    const B = f.L / bay(f), c = B * (i + .5), w = B - 1, e = (w - 3.3) / 2, upper = [hole(c - w / 2 + e / 2, e, 6.5, 2.9, { kind: 'panel', colour: skin, deep: .1 }), hole(c, 3.3, 6.5, .7, { kind: 'panel', colour: skin, deep: .1 }), hole(c, 3.3, 7.2, 1.7, { cols: 3, rows: 2 }), hole(c, 3.3, 8.9, .5, { kind: 'panel', colour: skin, deep: .1 }), hole(c + w / 2 - e / 2, e, 6.5, 2.9, { kind: 'panel', colour: skin, deep: .1 })];
    return [...upper, ...(i % 4 === 2 ? [hole(c, 3.4, .08, 4, { kind: 'roller', colour: '#8f9596' })] : i % 4 === 1 ? [hole(c - 1.2, 1.1, .08, 2.3, { kind: 'steel' }), hole(c + 1.2, 1.7, 1.5, 3, { kind: 'louvre', colour: '#60686b' })] : sash(c, w))];
  }).flat() });
}

const LOT = [[212, -126], [196.4, -137.9], [231.1, -183.2], [246.7, -171.4], [236.8, -158.5], [240, -156.1], [236.1, -151.1], [232.9, -153.4]], TUDOR = [[198.7, -152.5], [186.4, -161.8], [213.3, -196.9], [225.6, -187.6]];
function lot(k) {
  const all = mill(k, { ring: LOT, h: 7.2, wall: '#95503e', sill: '#b7ab99', roof: '#4b5054', count: 6, rim: { high: .45, out: .18, cap: '#3c3e40' }, trim: '#26302f', glass: '#5b6d70',
    holes: f => f.L < 5 ? [] : [[1, 2], [4.4, 1.95]].flatMap(([y, h], j) => row(f, Math.max(1, Math.round(f.L / 3.9)), { y, w: 2.9, h, cols: 3, rows: 2 }).map((o, i) => !j && i % 7 === 3 ? { ...o, a: o.a + .6, b: o.b - .6, c: .1, kind: 'door', cols: 2, rows: 1 } : o)) });
  if (k.lod < 2) for (const f of all) if (f.L > 5) for (let i = 0, n = Math.max(1, Math.round(f.L / 3.9)); i <= n; i++) { const t = Math.min(f.L - .3, Math.max(.3, f.L * i / n)); slab(k, f, t - .28, t + .28, 0, 7.2, 0, .14, '#95503e', { finish: SURF.BRICK }); }
  mill(k, { ring: TUDOR, h: 7.8, wall: '#6e4337', sill: '#a79d8d', top: '#8a6a5b', roof: '#3f4448', count: 3, seed: 3, rim: { high: .4, out: .14 }, trim: '#dcd9cf', glass: '#46545a',
    holes: f => [[1, 1.9], [4.7, 1.8]].flatMap(([y, h], j) => row(f, Math.max(1, Math.round(f.L / 3.1)), { y, w: 1.45, h, cols: 1, rows: 2 }).map((o, i) => !j && i === 2 ? { ...o, c: .1, kind: 'steel' } : o)) });
}

export const sidneyWorks = [
  place('Sidney Street Arched Works', [ACCELERON], 5.7, acceleron, { screens: [[ACCELERON, 5]] }),
  place('Sidney Street White Shed', [AXOFT], 5.6, axoft, { screens: [[AXOFT, 5]] }),
  place('Sidney Street Painted Works', [WHITE_FRONT, WHITE_REAR], 8.4, painted, { screens: [[WHITE_FRONT, 7.7], [WHITE_REAR, 4.6]] }),
  place('Sidney Street Blue Works', [BLUE_FRONT, BLUE_REAR], 8, navy, { screens: [[BLUE_FRONT, 7.3], [BLUE_REAR, 4.7]] }),
  place('Erie Street Pale Works', [PALE], 5.5, pale, { screens: [[PALE, 4.9]] }),
  place('Sidney Street Court', [COURT, HOUSE], 7.2, court, { open: true, screens: [[GARAGE_SHED, 3.9], [WING, 6.9], [HOUSE, 6.5]], walls: [GARAGE_SHED, WING, HOUSE].map(r => [...r, r[0]]) }),
  place('Erie Street White Mill', [PLAIN], 11.8, whiteMill, { screens: [[PLAIN, 11.2]] }),
  place('Emily Street Works', [EMILY, EMILY_REAR], 8.2, emily, { screens: [[EMILY, 7.4], [EMILY_REAR, 4.2]] }),
  place('Erie Street Brick Works', [ERIE], 8.2, erie, { screens: [[ERIE, 7.9]] }),
  place('Merriam Street Garage', [DECKS], 23, decks),
  place('Albany Street White Works', [INTELLIA_LOW, INTELLIA], 10.5, intellia, { screens: [[INTELLIA_LOW, 6.7], [INTELLIA, 10]] }),
  place('Emily Street Brick Row', [LOT, TUDOR], 8.3, lot, { screens: [[LOT, 7.2], [TUDOR, 7.8]] }),
];
