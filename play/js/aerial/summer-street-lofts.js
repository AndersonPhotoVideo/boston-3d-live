import { SURF, beam, disc, inside, tidy, inset } from './kit.js';
import { frame, slab, quad, tone, awning, shop as open, cafe, office, lobby } from './cambridge-parts.js';
import { clothes, gym, bar } from './seaport-street-fronts.js';

const { BRICK, LIMESTONE, GRANITE } = SURF, PALE = '#cfc3a8', COPPER = '#6f9482', DARK = '#2e3331';
const gallery = q => { const { a, b, depth, crate, R } = q, C = ['#c9563c', '#35618a', '#d9a441', '#55724f', '#7a4a78', '#2b2f33']; for (let t = a + 1.1; t < b - .7; t += 1.9) { const w = .8 + R() * .6, h = .8 + R() * .5; crate(t, depth - .06, w, .06, 1.1, 1.1 + h, '#f4f1e8', undefined, 1.3); crate(t, depth - .11, w - .22, .04, 1.2, 1 + h, C[Math.floor(R() * 6)], undefined, 1.3); } for (let t = a + 2.4; t < b - 1.4; t += 4.6) { crate(t, 2.2, .6, .6, .03, .95, '#eeeae0'); crate(t, 2.2, .3, .3, .95, 1.5 + R() * .4, C[Math.floor(R() * 6)]); } };
const golf = q => { const { a, b, depth, crate } = q; crate((a + b) / 2, depth - .05, b - a - .2, .06, .03, 3.9, '#1d2a25'); for (let t = a + 2.4; t < b - 1.6; t += 4.4) { crate(t, depth - .12, 3, .06, .95, 2.75, '#e9ece6', undefined, 1.2); crate(t, depth - .17, 2.84, .04, 1.9, 2.67, '#8fb9d6', undefined, 1.3); crate(t, depth - .17, 2.84, .04, 1.55, 1.9, '#3f6b3b', undefined, 1.2); crate(t, depth - .17, 2.84, .04, 1.03, 1.55, '#6fa352', undefined, 1.3); crate(t + .5, depth - .21, .05, .03, 1.45, 2.1, '#f3f0e4', undefined, 1.6); crate(t + .64, depth - .21, .26, .03, 1.94, 2.1, '#c8342c', undefined, 1.6); crate(t, depth - 2, 2.4, 2.2, .03, .09, '#2f7a3c'); crate(t + 2.15, depth - 1.6, .12, 3, .03, 2.9, '#24282a'); } for (let t = a + 1.4; t < b - 1; t += 2.2) { crate(t, 1.3, .7, .7, 1, 1.05, '#6b4a32'); crate(t, 1.3, .08, .08, .03, 1, '#26282a'); for (const e of [-.55, .55]) { crate(t + e, 1.3, .34, .34, .7, .76, '#26282a'); crate(t + e, 1.3, .05, .05, .03, .7, '#8f9698'); } } };

const upperRow = (n, h, more = {}) => ({ n, h, ...more });
const DINE = bar('#ffc98a', '#6b3a2c');
export const BLOCKS = [
  { id: '250 Summer', part: 0, ring: [[-59, -41.7], [-58.1, -14.3], [-16.6, -14.4], [-17.4, -43.1]], brick: '#b98a55', bays: 8, per: 2, glass: '#46524f', frame: '#5f6f66', stone: 2, cornice: [COPPER, 1.5, 1.05, 1],
    groups: [upperRow(1, 3.7, { win: [.74, .8], bars: [1, 1], band: [.6, .3, PALE] }), upperRow(4, 3.95, { win: [.56, .64], key: 1 }), upperRow(1, 4.1, { win: [.56, .7], arch: .62 }), upperRow(1, 3.9, { win: [.5, .5] })],
    units: [[0, 2, lobby('#7d5b43', 2), { door: 0 }], [2, 5, office('#4f7a6a')], [5, 8, gallery, { door: 6 }]], sign: [['n250', .5, 4.55, 1.3]] },
  { id: '260 Summer', part: 0, ring: [[-17.4, -43.1], [3.4, -43.5], [4.3, -14.5], [-16.6, -14.4]], brick: '#d0a866', bays: 4, per: 2, glass: '#4a3a36', frame: '#6d2f2c', stone: 1, cornice: [COPPER, 1.5, 1.05, 1],
    groups: [upperRow(4, 4, { win: [.58, .64], sill: 1 }), upperRow(1, 4.2, { win: [.6, .74], arch: .76, rim: 1 }), upperRow(1, 4.2, { per: 1, win: [.66, .72], arch: 1, rim: 1, bars: [3, 1] }), upperRow(1, 3.9, { win: [.5, .5] })], band: PALE,
    units: [[0, 3, office('#8a4b3a')], [3, 4, lobby('#8f6844', 1), { door: 3 }]], entry: [[3, 'round', '#d8c8a4']], sign: [['n260', 2.5, 4.55, 1.3]] },
  { id: '268 Summer', part: 0, ring: [[3.4, -43.5], [4, -56], [19.6, -52.9], [19.3, -37.8], [23.9, -37.4], [23.7, -13.8], [4.3, -14.5]], brick: '#a65f4b', bays: 4, per: 2, glass: '#414c4b', frame: '#23282a', stone: 1, panel: 1, cornice: [COPPER, 1.5, 1.05, 1],
    groups: [upperRow(1, 3.9, { win: [.6, .66], key: 1, band: [.55, .34, PALE] }), upperRow(4, 3.95, { win: [.56, .64], key: 1 }), upperRow(1, 4.3, { per: 1, win: [.72, .76], arch: .8, rim: 1, bars: [3, 1] }), upperRow(1, 3.9, { win: [.5, .5] })],
    units: [[0, 2, clothes(), { door: 1 }], [2, 4, cafe, { door: 2 }]], sign: [['n268', 1.5, 4.52, 1.3]], pots: [1, 2] },
  { id: '274 Summer', part: 0, ring: [[28.4, -51.2], [46.2, -49], [47.1, -14.5], [23.7, -13.8], [23.9, -37.4], [29.1, -37.6]], brick: '#a86450', bays: 5, per: 2, glass: '#414c4b', frame: '#23282a', stone: 1, panel: 1, cornice: [COPPER, 1.5, 1.05, 1],
    groups: [upperRow(1, 3.9, { win: [.6, .66], key: 1, band: [.55, .34, PALE] }), upperRow(4, 3.95, { win: [.56, .64], key: 1 }), upperRow(1, 4.3, { per: 1, win: [.72, .76], arch: .8, rim: 1, bars: [3, 1] }), upperRow(1, 3.9, { win: [.5, .5] })],
    units: [[0, 3, lobby('#a5744a', 2), { door: 2 }], [3, 5, office('#d08a2c'), { door: 3 }]], sign: [['n274', 2.5, 4.52, 3.1], ['lams', 4.5, 4.52, 2]], pots: [2] },
  { id: '280 Summer', part: 0, ring: [[46.2, -49], [47.1, -14.5], [90.2, -14.6], [90.4, -41.7], [72.8, -44.6]], brick: '#c07743', bays: 8, per: 2, glass: '#46524f', frame: '#5d7168', stone: 2, diamonds: 1, cornice: [COPPER, 1.5, 1.05, 1],
    groups: [upperRow(1, 3.9, { win: [.66, .7], band: [.45, .24, PALE] }), upperRow(4, 4, { win: [.56, .64], sill: 1 }), upperRow(1, 4, { win: [.56, .7], arch: .5, key: 1 }), upperRow(1, 3.8, { win: [.5, .5] })],
    units: [[0, 3, gallery], [3, 5, lobby('#8f6844', 2), { door: 3 }], [5, 8, lobby('#b07f52', 2), { door: 6 }]], sign: [], more: 'canopy' },
  { id: '300 Summer', part: 0, ring: [[90.4, -41.7], [141.2, -33.6], [141.5, -15], [90.2, -14.6]], brick: '#b55d34', bays: 10, per: 2, glass: '#46524f', frame: '#4f6f5f', stone: 3, cornice: [COPPER, 1.4, 1, 1],
    groups: [upperRow(1, 4.1, { per: 1, win: [.7, .78], arch: .8, rim: 1, bars: [3, 1], band: [.4, .22, PALE] }), upperRow(3, 3.95, { win: [.58, .64], sill: 1 }), upperRow(1, 4.2, { win: [.58, .74], arch: .72, rim: 1 }), upperRow(1, 3.7, { win: [.5, .5] })],
    units: [[0, 3, gallery, { door: 1 }], [3, 5, cafe], [5, 7, lobby('#7d5b43', 1), { door: 5 }], [7, 10, gallery, { door: 8 }]], sign: [['n300', 2.5, 4.58, 9.4]], more: 'boulder' },
  { id: '253 Summer', part: 0, ring: [[19.7, 30.5], [10, 30.6], [10.1, 37.9], [-12, 33.4], [-15, 32.4], [-16.5, 31.4], [-18.3, 29.9], [-19.7, 28.2], [-21.4, 25], [-22.8, 21.8], [-23.8, 18], [19.7, 17.5]], brick: '#98503e', bays: 8, per: 2, glass: '#3d4a48', frame: '#2c4a3c', stone: 4, cornice: ['#3b3430', 1.3, .95, 1],
    groups: [upperRow(2, 3.95, { win: [.58, .66], key: 1, band: [.5, .24, PALE] }), upperRow(4, 3.95, { win: [.56, .64], sill: 1 }), upperRow(1, 3.9, { win: [.5, .62], arch: .58 })],
    units: [[0, 2, office('#4f7a6a')], [2, 5, DINE, { door: 2 }], [5, 8, cafe, { door: 5 }]], sign: [['n253', 2.5, 4.62, 1.2]], more: 'frame' },
  { id: '263 Summer', part: 0, ring: [[19.7, 17.5], [58.6, 17.1], [58.8, 39], [54.6, 39.1], [54.6, 47], [23.4, 40.6], [23.4, 30.5], [19.7, 30.5]], brick: '#cb9c4c', bays: 8, per: 1, glass: '#39443f', frame: '#26302c', stone: 1, pier: .8, cornice: ['#a3855a', 1.4, .9, 1],
    groups: [upperRow(5, 3.95, { win: [.84, .7], bars: [5, 2], sill: 1 }), upperRow(1, 4, { win: [.84, .74], bars: [5, 2], arch: .7 })], medal: COPPER,
    units: [[0, 3, gym], [3, 5, lobby('#a9784c', 2), { door: 4 }], [5, 8, office('#2f6f8f')]], entry: [[4, 'round', '#c9b283']], blades: ['n263', [2, 6]] },
  { id: '281 Summer', part: 0, ring: [[58.6, 17.1], [81.8, 16.8], [82.1, 50.9], [79, 50.9], [63, 48.3], [64.7, 38.9], [58.8, 39]], brick: '#dcc491', bays: 5, per: 2, glass: '#43505a', frame: '#3a4246', stone: 5, cornice: ['#b3a791', 1.3, .8, 1],
    groups: [upperRow(1, 3.9, { per: 1, win: [.72, .76], bars: [2, 1], band: [.45, .26, '#cfc6b4'] }), upperRow(3, 4, { win: [.6, .66], sill: 1 }), upperRow(1, 4.2, { win: [.6, .76], arch: .76, rim: 1 }), upperRow(1, 3.4, { win: [.46, .5] })],
    units: [[0, 2, office('#b5533c')], [2, 4, lobby('#6f5340', 2), { door: 3 }], [4, 5, office('#4f7a6a'), { door: 4 }]], sign: [['n281', 3.5, 4.55, 1.2]] },
  { id: '285 Summer', part: 0, ring: [[81.8, 16.8], [130.9, 16.2], [131.1, 31.2], [97.4, 33.2], [82, 33.3]], brick: '#b3784e', bays: 13, per: 1, glass: '#414e55', frame: '#58686f', stone: 0, pier: .62, fascia: '#5f7078', cornice: ['#a56c45', 1.5, .8, 2],
    groups: [upperRow(4, 4.2, { win: [.68, .66], bars: [2, 1], sill: 1, lintel: '#a06a44' })], medal: '#c9bda3',
    units: [[0, 3, clothes()], [3, 6, office('#d08a2c')], [6, 7, lobby('#7a5232', 0), { door: 6 }], [7, 11, office('#35618a')], [11, 13, cafe, { door: 12 }]], sign: [], more: 'navy' },
  { id: '312 Summer', part: 1, ring: [[189, -15.7], [160.5, -15.2], [160.2, -36.6], [189, -37.2]], brick: '#d8c599', bays: 9, per: 1, glass: '#3f4c47', frame: '#315744', stone: 0, pier: .7, cornice: ['#b0a58d', 1.5, .8, 2],
    groups: [upperRow(2, 4.1, { win: [.66, .64], bars: [1, 1], sill: 1, gems: 1 }), upperRow(1, 4.3, { win: [.66, .74], arch: .6, rim: 1 }), upperRow(1, 3.9, { win: [.6, .56] })], medal: '#d8cfba',
    units: [[0, 3, office('#4f7a6a')], [3, 4, lobby('#3c6a50', 0), { door: 3 }], [4, 7, gallery], [7, 8, lobby('#3c6a50', 0), { door: 7 }], [8, 9, office('#8a4b3a')]], sign: [['n312', 3.5, 4.6, 1.1]] },
  { id: '322 Summer', part: 1, ring: [[232.6, -16.5], [189, -15.7], [189, -37.2], [220, -37.7], [220, -33.4], [232.4, -33.5]], brick: '#d0a65a', bays: 9, per: 2, glass: '#414e46', frame: '#3b6550', stone: 1, cornice: ['#a58a5f', 1.4, .9, 1],
    groups: [upperRow(1, 4, { win: [.6, .66], band: [.4, .22, PALE] }), upperRow(3, 4, { win: [.6, .64], sill: 1 }), upperRow(1, 3.9, { win: [.56, .56], gems: 1 })],
    units: [[0, 3, office('#b49a78')], [3, 4, lobby('#7d5b43', 0), { door: 3 }], [4, 7, office('#35618a')], [7, 9, lobby('#8f6844', 1), { door: 7 }]], sign: [['n322', 3.5, 4.6, 1.1]] },
  { id: '311 Summer', part: 1, ring: [[189.5, 45.7], [161.6, 46], [161.4, 15.1], [189.2, 14.7]], brick: '#d3a84e', bays: 6, per: 1, glass: '#3d4a44', frame: '#1f3b2e', stone: 0, pier: .8, fascia: '#1f3b2e', cornice: ['#3f352c', 1.3, .9, 1],
    groups: [upperRow(4, 4.2, { win: [.78, .66], bars: [2, 1], sill: 1, lintel: '#a98850' })], medal: '#d9c9a0',
    units: [[0, 3, golf, { door: 1 }], [3, 6, golf, { door: 4 }]], sign: [['golf', 1.5, 4.58, 6.6], ['golf2', 4.5, 4.58, 6]] },
  { id: '321 Summer', part: 1, ring: [[189.2, 14.7], [219.6, 14.3], [219.6, 30.7], [224.7, 30.5], [224.8, 45.2], [189.5, 45.7]], brick: '#964b3b', bays: 5, per: 2, glass: '#414c4f', frame: '#2b2f30', stone: 1, pier: 1.2, cornice: ['#7d3e31', 1.4, .8, 2],
    groups: [upperRow(1, 4.1, { per: 1, win: [.66, .74], arch: .7, rim: 2, bars: [3, 1], band: [.4, .22, '#e2dccb'] }), upperRow(5, 4, { win: [.58, .64], sill: 1 }), upperRow(1, 3.9, { win: [.54, .56] })],
    units: [[0, 2, office('#b5533c')], [2, 3, lobby('#a5744a', 0), { door: 2 }], [3, 5, clothes(), { door: 3 }]], sign: [['n321', 2.5, 4.6, 2.9]] },
  { id: '337 Summer', part: 1, ring: [[269, 44.6], [268.7, 13.9], [219.6, 14.3], [219.6, 30.7], [224.7, 30.5], [224.8, 45.2]], brick: '#b27a50', bays: 11, per: 1, glass: '#414e4a', frame: '#2f4a3d', stone: 0, pier: .74, fascia: '#2f4a3d', cornice: ['#9c6842', 1.7, 1.15, 1],
    groups: [upperRow(4, 4.2, { win: [.7, .66], bars: [2, 1], sill: 1, lintel: '#9c6a46' })], medal: '#cdbf9f',
    units: [[0, 3, office('#d08a2c')], [3, 6, lobby('#8f6844', 1), { door: 4 }], [6, 9, DINE, { door: 7 }], [9, 11, office('#35618a')]], sign: [], more: 'builders' },
];
const BASE = 5.1, GLASS = 4.15;
for (const o of BLOCKS) o.top = BASE + o.groups.reduce((s, g) => s + g.n * g.h, 0) + o.cornice[1];

export function head(k, f, c, w, y, rise, colour, rim) {
  const n = k.lod ? 3 : 6, r = w / 2, at = (e, i, grow = 0) => { const a = i / n * Math.PI / 2; return [c + e * Math.cos(a) * (r + grow), y - rise + Math.sin(a) * (rise + grow)]; }, N = [f.n[0], 0, f.n[1]];
  for (const e of [-1, 1]) {
    quad(k, [f.at(c + e * r, .012, y + .02), ...Array.from({ length: n + 1 }, (_, i) => { const [t, v] = at(e, i); return f.at(t, .012, v + (i === n ? .02 : 0)); })], [tone(k, colour)], N, BRICK);
    if (rim && !k.lod) for (let i = 0; i < n; i++) { const a = at(e, i), b = at(e, i + 1), d = at(e, i + 1, .26), g = at(e, i, .26); quad(k, [a, b, d, g].map(([t, v]) => f.at(t, .05, v)), [tone(k, rim, i % 2 ? .93 : 1.03)], N, LIMESTONE); }
  }
  if (rim && !k.lod) slab(k, f, c - .15, c + .15, y - .04, y + .46, 0, .1, rim, { finish: LIMESTONE });
}
export function upper(k, f, o, bays, plainly = false) {
  const W = f.L / bays; let y = BASE;
  for (const g of o.groups) {
    const y1 = y + g.n * g.h, per = g.per ?? o.per, n = bays * per, w = W / per, [ww, wh] = g.win;
    k.wall(f.a, f.b, y, y1, { wall: o.brick, finish: BRICK, glass: o.glass, refl: .5, bay: w, floor: g.h, win: g.win, recess: .32, bars: g.bars ?? [1, 1], metal: 0 }, 0, o.seed);
    if (k.lod < 2) for (let j = 0; j < g.n; j++) {
      const mid = y + (j + .5) * g.h, hi = mid + wh * g.h / 2, lo = mid - wh * g.h / 2, close = !k.lod && !plainly && hi < (k.mobile ? 22 : 40);
      for (let i = 0; i < n; i++) {
        const c = (i + .5) * w, r = ww * w / 2;
        if (g.arch) head(k, f, c, ww * w, hi, g.arch * Math.min(1, ww * w / 2 / .8) * .98, o.brick, plainly ? 0 : g.rim === 2 ? '#e6e0d0' : g.rim ? PALE : 0);
        if (!close) continue;
        if (g.key && !g.arch) quad(k, [f.at(c - .13, .05, hi - .02), f.at(c + .13, .05, hi - .02), f.at(c + .2, .05, hi + .42), f.at(c - .2, .05, hi + .42)], [tone(k, PALE)], [f.n[0], 0, f.n[1]], LIMESTONE);
        if (g.sill || g.key) slab(k, f, c - r - .1, c + r + .1, lo - .16, lo, 0, .11, PALE, { finish: LIMESTONE, left: false, right: false, bottom: false });
        if (g.lintel) slab(k, f, c - r - .12, c + r + .12, hi, hi + .3, 0, .07, g.lintel, { finish: BRICK, left: false, right: false });
        if (g.gems) { const v = lo - .52, s = .24; quad(k, [f.at(c - s * 1.5, .05, v), f.at(c, .05, v - s), f.at(c + s * 1.5, .05, v), f.at(c, .05, v + s)], [tone(k, PALE)], [f.n[0], 0, f.n[1]], LIMESTONE); }
      }
    }
    y = y1;
    if (g.band && k.lod < 2) { const [h, out, c] = g.band; slab(k, f, -.06, f.L + .06, y - h / 2, y + h / 2, 0, out, c, { finish: LIMESTONE }); if (!k.lod) slab(k, f, -.1, f.L + .1, y + h / 2 - .1, y + h / 2 + .06, 0, out + .12, c, { finish: LIMESTONE }); }
  }
  return y;
}
export function crown(k, f, o, y, e0, e1) {
  const [c, h, out, kind] = o.cornice, top = y + h;
  k.wall(f.a, f.b, y, top, { wall: o.brick, finish: BRICK, blank: true }); if (k.lod > 1) return;
  for (const [a, b, d] of [[.1, .3, .3], [.56, .76, .66], [.76, 1, 1]]) slab(k, f, -e0 * out * d, f.L + e1 * out * d, y + h * a, y + h * b, 0, out * d, c, { left: true, right: true });
  if (k.lod) return;
  const s = kind > 1 ? .62 : 1.3, n = Math.round(f.L / s);
  for (let i = 0; i < n; i++) { const t = (i + .5) * f.L / n; slab(k, f, t - (kind > 1 ? .15 : .13), t + (kind > 1 ? .15 : .13), y + h * .3, y + h * .56, 0, out * (kind > 1 ? .4 : .58), c, { top: false }); }
}
export function piers(k, f, o, bays, y, low, plainly) {
  const W = f.L / bays, w = o.pier ?? .96, n = k.lod ? 0 : o.stone;
  for (let i = 0; i <= bays; i++) {
    const c = i * W, a = Math.max(0, c - w / 2), b = Math.min(f.L, c + w / 2);
    slab(k, f, a, b, low, y, -.05, .2, o.brick, { finish: BRICK, bottom: false, lo: .9 });
    if (plainly) continue;
    slab(k, f, a, b, 0, low, -.62, .24, o.fascia && !n ? o.fascia : o.brick, { finish: o.fascia && !n ? 0 : BRICK, top: false, bottom: false, lo: .74 });
    slab(k, f, a - .05, b + .05, 0, n === 2 ? 1.3 : .62, -.62, .34, n === 2 ? '#8f8b84' : '#a39a8b', { finish: GRANITE, bottom: false, lo: .76 });
    if (n === 1) for (const v of [1.5, 2.7, 3.9]) slab(k, f, a - .03, b + .03, v, v + .34, -.1, .3, PALE, { finish: LIMESTONE });
    if (n === 2) { slab(k, f, a - .08, b + .08, .12, .58, .3, .42, '#9b968e', { finish: GRANITE }); slab(k, f, a - .06, b + .06, 4.2, 4.7, -.1, .36, PALE, { finish: LIMESTONE }); }
    if (n >= 3) for (let v = .9; v < low - .2; v += n === 4 ? .52 : .8) slab(k, f, a - .02, b + .02, v, v + (n === 4 ? .15 : .36), -.1, .29, n === 5 ? '#d4cbba' : PALE, { finish: LIMESTONE });
  }
}
function squeeze(f, r, L) {
  let a = 0, b = L;
  for (const d of [1, 2.5, 4, 6.6]) for (let i = 0; i < r.length; i++) {
    const [p, q] = [r[i], r[(i + 1) % r.length]].map(([x, z]) => [(x - f.a[0]) * f.u[0] + (z - f.a[1]) * f.u[1], (x - f.a[0]) * f.n[0] + (z - f.a[1]) * f.n[1] + d]);
    if (p[1] * q[1] >= 0) continue;
    const t = p[0] + (q[0] - p[0]) * p[1] / (p[1] - q[1]); if (t < L / 2) a = Math.max(a, t); else b = Math.min(b, t);
  }
  return [a, b];
}
export function ground(F, S, f, o, fit) {
  const { k } = F, W = f.L / o.bays, [lo, hi] = fit ? squeeze(f, o.ring, f.L) : [0, f.L];
  if (lo > .3) slab(k, f, 0, lo + .1, 0, GLASS, -.6, 0, o.brick, { finish: BRICK }); if (hi < f.L - .3) slab(k, f, hi - .1, f.L, 0, GLASS, -.6, 0, o.brick, { finish: BRICK });
  o.units.forEach(([i0, i1, theme, { door } = {}], j) => {
    const t0 = Math.max(lo + .1, i0 * W + .3), t1 = Math.min(hi - .1, i1 * W - .3), more = { y1: GLASS, set: -.5, depth: 6, plinth: .5, transom: 2.9, cols: Math.max(2, Math.round((t1 - t0) / 1.35)), bar: o.frame, theme, seed: o.seed * 7 + j, wall: '#d3c6ad', back: ['#a5705a', '#c9bda6', '#8f9a8c', '#b49a78'][(o.seed + j) % 4], floor: '#8a765f', doors: door === undefined ? [] : [(door + .5) * W] };
    if (o.open?.[0] && !j) Object.assign(more, { left: false, near: t0 + .35 }); if (o.open?.[1] && j === o.units.length - 1) Object.assign(more, { right: false, farther: t1 - .35 });
    if (k.lod > 1) slab(k, f, t0, t1, 0, GLASS, -.6, -.5, '#4f5a5c', { top: false, left: false, right: false }); else open(F, f, t0, t1, more);
  });
  slab(k, f, 0, f.L, GLASS, BASE, -.62, .08, o.fascia || o.brick, { finish: o.fascia ? 0 : BRICK, lo: .9 });
  if (k.lod < 2) slab(k, f, 0, f.L, BASE - .18, BASE + .1, 0, .3, o.fascia || (o.stone === 5 ? '#cfc6b4' : PALE), { finish: o.fascia ? 0 : LIMESTONE });
  if (k.lod) return;
  if (!o.fascia) for (let i = 0; i < o.bays; i++) slab(k, f, i * W + .5, (i + 1) * W - .5, GLASS, GLASS + .55, -.4, .12, o.frame, { left: false, right: false });
  const named = (o.sign || []).map(s => Math.floor(s[1]));
  if (o.panel) for (let i = 0; i < o.bays; i++) if (!named.includes(i)) for (const e of [-1, 0, 1]) { const c = (i + .5) * W + e * 1.15, p = f.at(c, .15, GLASS + .28); disc(k, ...p, e ? .2 : .25, f.n, PALE, { seg: 12 }); }
  if (o.diamonds) for (let i = 0; i < o.bays; i++) for (let e = -1.5; e < 2; e++) { const c = (i + .5) * W + e * .9, v = GLASS + .28; quad(k, [f.at(c - .3, .14, v), f.at(c, .14, v - .2), f.at(c + .3, .14, v), f.at(c, .14, v + .2)], [tone(k, '#93a79d')], [f.n[0], 0, f.n[1]]); }
  for (const i of o.pots || []) for (const e of [-1, 1]) { const p = f.p((i + .5) * W + e * 1.35, .55); k.cyl(...p, .2, .26, 0, .5, '#2f3335', { seg: 8 }); k.dome(...p, .27, .48, .62, '#4f6f3c', { seg: 7, rings: 3, finish: SURF.SHRUB }); }
  for (const [i, , c] of o.entry || []) {
    const t = (i + .5) * W, r = 1.62, n = 10, P = (a, d, o1) => f.at(t + Math.cos(a) * (r + d), o1, 2.5 + Math.sin(a) * (r + d)), N = [f.n[0], 0, f.n[1]];
    for (let j = 0; j < n; j++) { const a = j / n * Math.PI, b = (j + 1) / n * Math.PI; quad(k, [P(a, 0, .34), P(b, 0, .34), P(b, .46, .34), P(a, .46, .34)], [tone(k, c, j % 2 ? .94 : 1.04)], N, LIMESTONE); quad(k, [P(a, 0, -.4), P(b, 0, -.4), P(b, 0, .34), P(a, 0, .34)], [tone(k, c, .7)], [-(f.u[0] * Math.cos((a + b) / 2)), -Math.sin((a + b) / 2), -(f.u[1] * Math.cos((a + b) / 2))], LIMESTONE); }
    for (const e of [-1, 1]) { slab(k, f, t + (e > 0 ? r : -r - .46), t + (e > 0 ? r + .46 : -r), 0, 2.5, -.4, .34, c, { finish: LIMESTONE, top: false, lo: .8 }); quad(k, [f.at(t + e * (W / 2 - .3), -.02, GLASS), ...Array.from({ length: 6 }, (_, j) => P(e > 0 ? j / 5 * Math.PI / 2 : Math.PI - j / 5 * Math.PI / 2, .02, -.02))], [tone(k, c, .82)], N, LIMESTONE); }
  }
  for (const [name, at, y, w] of o.sign || []) { const long = w > W - .9; if (long) slab(k, f, at * W - w / 2 - .15, at * W + w / 2 + .15, y - .3, y + .3, .1, .34, o.fascia || o.frame); S.on(f, name, at * W, long ? .36 : .16, y, w); }
  if (o.blades) for (const i of o.blades[1]) { const t = i * W, g = frame(f.p(t + .03, .34), f.p(t + .03, 1.5)), h = frame(f.p(t - .03, 1.5), f.p(t - .03, .34)); for (const q of [g, h]) S.on(q, o.blades[0], .58, .05, 3.3, .8); beam(k, f.at(t, .2, 3.76), f.at(t, 1.1, 3.76), .05, '#1b1d1e'); }
}
const EXTRA = {
  canopy(k, f, o, S) {
    const W = f.L / o.bays, a = 2.1 * W, b = 7.9 * W; slab(k, f, a, b, 3.5, 3.62, .2, 1.7, '#51625a', { rear: true }); slab(k, f, a, b, 3.5, 4.05, 1.64, 1.72, '#6f857b', { rear: true }); for (const t of [a, b]) slab(k, f, t - .04, t + .04, 3.5, 4.05, .2, 1.72, '#6f857b');
    for (let i = 3; i < 8; i++) beam(k, f.at(i * W, .24, 5), f.at(i * W, 1.6, 4.05), .06, '#3d4a44'); S.on(f, 'n280', (a + b) / 2, 1.74, 3.78, 6);
    for (const i of [2, 8]) { const t = i * W - .2, P = f.at(t, .2, 5.6), Q = f.at(t, 2.1, 8.2); beam(k, P, Q, .07, '#d6d3c8'); for (const s of [1, -1]) k.poly([f.at(t, 1.15, 6.9), f.at(t, 2.05, 8.1), f.at(t + .1, 2.05, 6.7), f.at(t + .1, 1.2, 5.8)], i > 4 ? '#b8392f' : '#2b4f86', SURF.CANVAS, [f.u[0] * s, 0, f.u[1] * s]); }
  },
  boulder(k, f, o, S) {
    const W = f.L / o.bays, t = 5.5 * W, r = 2.2, n = k.lod ? 6 : 11, N = [f.n[0], 0, f.n[1]], P = (a, d, q) => f.at(t + Math.cos(a) * (r + d), q, 2.1 + Math.sin(a) * (r + d));
    for (let j = 0; j < n; j++) { const a = j / n * Math.PI + .02, b = (j + 1) / n * Math.PI - .02, d = .95 + (j % 3) * .16, q = .42 + (j % 2) * .12, c = ['#8d867b', '#a0988a', '#958d80'][j % 3]; quad(k, [P(a, 0, q), P(b, 0, q), P(b, d, q), P(a, d, q)], [tone(k, c)], N, GRANITE); quad(k, [P(a, d, 0), P(b, d, 0), P(b, d, q), P(a, d, q)], [tone(k, c, .85)], [f.u[0] * Math.cos(a), Math.sin(a), f.u[1] * Math.cos(a)], GRANITE); quad(k, [P(a, 0, -.45), P(b, 0, -.45), P(b, 0, q), P(a, 0, q)], [tone(k, c, .6)], [-f.u[0] * Math.cos(a), -Math.sin(a), -f.u[1] * Math.cos(a)], GRANITE); for (const [v, e] of [[a, -1], [b, 1]]) quad(k, [P(v, 0, 0), P(v, 0, q), P(v, d, q), P(v, d, 0)], [tone(k, c, .7)], [-f.u[0] * Math.sin(v) * e, Math.cos(v) * e, -f.u[1] * Math.sin(v) * e], GRANITE); }
    for (const e of [-1, 1]) for (let j = 0; j < 3; j++) slab(k, f, t + (e > 0 ? r : -r - 1.05 - j % 2 * .14), t + (e > 0 ? r + 1.05 + j % 2 * .14 : -r), j * .7 + .01, j * .7 + .69, -.45, .44 + j % 2 * .1, ['#8d867b', '#a0988a', '#958d80'][j], { finish: GRANITE });
    for (let j = 0; j < 9; j++) { const a = f.at(t - 2.3 + j * .575, .5, 3.1 + Math.sin(j * .9) * .2), b = f.at(t - 2 + j * .5, 2, 3.5 + Math.cos(j * 1.3) * .3); beam(k, a, b, .09, '#8a4a2c'); if (j) beam(k, f.at(t - 2.5 + j * .5, 2, 3.5 + Math.cos((j - 1) * 1.3) * .3), b, .08, '#9a5733'); }
  },
  frame(k, f, o) {
    const y = o.top, n = 9; for (const v of [2.4, 4.6, 6.8]) beam(k, f.at(6, -2.2, y + v), f.at(38, -2.2, y + v), .14, '#4a3f38'); for (let i = 0; i <= n; i++) { const t = 6 + i * 32 / n; beam(k, f.at(t, -2.2, y + .2), f.at(t, -2.2, y + 6.8), .16, '#4a3f38'); if (!k.lod) beam(k, f.at(t, -5.4, y + .2), f.at(t, -2.2, y + 5), .12, '#4a3f38'); }
  },
  navy(k, f, o, S) { const W = f.L / o.bays, t = 12.5 * W; awning(k, f, t - 1.5, t + 1.5, 3.9, { out: 1.5, drop: .7, colour: '#22345c', base: .24, valance: .5 }); S.on(f, 'n285', t, 1.76, 2.95, .9); const d = 6.5 * W; slab(k, f, d - 1.9, d + 1.9, GLASS - .1, GLASS + .5, 0, .5, '#c9bda3', { finish: LIMESTONE }); },
  builders(k, f, o, S) {
    const y = [2.5, 4.9, 7.3, 9.7, 12.1]; const a = .6, b = f.L * .42;
    for (let t = a; t <= b + .1; t += 2.4) for (const d of [1.25, .45]) beam(k, f.at(t, d, 0), f.at(t, d, 13.2), .06, '#a8adae');
    for (const v of y) { slab(k, f, a - .2, b + .2, v, v + .06, .4, 1.3, '#8a7350', { rear: true }); if (!k.lod) for (const h of [.55, 1.05]) beam(k, f.at(a, 1.26, v + h), f.at(b, 1.26, v + h), .05, '#a8adae'); } S.on(f, 'schneider', (a + b) / 2, 1.32, 8.7, 6);
  },
};
const own = BLOCKS.map(o => o.ring);
export function loft(F, S, o, rings = own) {
  const { k } = F, r = tidy(o.ring), side = r.reduce((s, p) => s + p[1], 0) < 0 ? 1 : -1, n = r.length, body = o.top - o.cornice[1];
  const edge = r.map((p, i) => { const f = frame(p, r[(i + 1) % n]), m = f.p(f.L / 2, .7), shared = rings.some(q => q !== o.ring && inside(m, q)), mid = f.p(f.L / 2); return { f, shared, front: !shared && f.n[1] * side > .9 && Math.abs(mid[1]) < 19 && f.L > 7, curve: !shared && f.L < 7 && (o.round || f.n[0] < -.1 && mid[0] < -10), second: !shared && Math.abs(f.n[0]) > .8 && f.L > 12 }; });
  const blankTop = { wall: o.brick, finish: BRICK, blank: true }, wind = { wall: o.brick, finish: BRICK, glass: o.glass, refl: .45, bay: 3.3, floor: 4, win: [.42, .54], recess: .25, bars: [1, 1] };
  let along = 0; k.prism(r, -.17, 0, '#7d766c', false);
  edge.forEach(({ f, shared, front, curve, second }, i) => {
    const before = edge[(i + n - 1) % n], after = edge[(i + 1) % n], e0 = before.shared ? 0 : 1, e1 = after.shared ? 0 : 1;
    if (shared) return k.wall(f.a, f.b, 0, o.top, blankTop);
    if (front) { const y = upper(k, f, o, o.bays); if (k.lod < 2) piers(k, f, o, o.bays, y, BASE, false); ground(F, S, f, o, rings !== own); crown(k, f, o, y, e0, e1); if (k.lod < 2) { if (o.more) EXTRA[o.more](k, f, o, S); if (o.medal && !k.lod) { const p = f.at(f.L / 2, .14, y + .1); disc(k, ...p, .85, f.n, o.medal, { seg: 20, finish: LIMESTONE }); disc(k, ...f.at(f.L / 2, .2, y + .1), .55, f.n, o.brick, { seg: 16 }); } } return; }
    if (second) { const bays = Math.max(2, Math.round(f.L / 5.2)); k.wall(f.a, f.b, 0, BASE, { ...wind, bay: f.L / bays, floor: BASE, win: [.6, .56], bars: [3, 1], glass: '#39434a' }, 0, o.seed); const y = upper(k, f, { ...o, per: o.per === 1 ? 2 : o.per }, bays, true); if (k.lod < 2) piers(k, f, o, bays, y, .6, true); return crown(k, f, o, y, e0, e1); }
    if (curve) { k.wall(f.a, f.b, 0, GLASS, { wall: o.frame, glass: '#3f4b4d', refl: .5, bay: 1.9, floor: GLASS, win: [.86, .84], recess: .12, bars: [0, 1], fit: false }, along, o.seed); k.wall(f.a, f.b, GLASS, BASE, blankTop); k.wall(f.a, f.b, BASE, body, { ...wind, bay: 2.72, floor: 3.95, win: [.56, .64], fit: false }, along, o.seed); along += f.L; crown(k, f, o, body, .1, .1); if (k.lod < 2) for (const [y, h, d] of [[BASE - .18, .28, .3], [BASE + 7.65, .5, .24]]) slab(k, f, -.04, f.L + .04, y, y + h, 0, d, PALE, { finish: LIMESTONE }); return; }
    k.wall(f.a, f.b, 0, o.top, f.L > 5 ? { ...wind, floor: 4.1 } : blankTop, 0, o.seed);
  });
  k.roof(r, o.top, { floor: ['#8d8a84', '#a7a49c', '#77736c'][o.seed % 3], wall: o.brick, height: .8, finish: BRICK, coping: '#b9ae98' });
  if (k.lod > 1) return;
  const c = r.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
  k.box(c[0] + 3, c[1], 5.5, 4.2, o.top, o.top + 3, '#8a7f72', { finish: BRICK }); for (const [x, z] of [[-5, 2], [-5, -3], [9, 1]]) if (inside([c[0] + x, c[1] + z], inset(r, 2))) k.box(c[0] + x, c[1] + z, 2.2, 1.7, o.top, o.top + 1.5, '#b4b7b5', { metal: false });
}
BLOCKS.forEach((o, i) => { o.seed = i + 2; });
