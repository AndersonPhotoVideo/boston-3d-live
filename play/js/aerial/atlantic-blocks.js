import { SURF, beam, disc, inset } from './kit.js';
import { frame, slab, quad, tone, awning, cafe, office, lobby } from './cambridge-parts.js';
import { clothes, gym, bar } from './seaport-street-fronts.js';
import { loft } from './summer-street-lofts.js';
import { edges, snug } from './atlantic-towers.js';

const { BRICK, LIMESTONE, CONCRETE } = SURF, PALE = '#cfc3a8', STONE = '#c9bb9d', DINE = bar('#ffc98a', '#6b3a2c'), PUB = bar('#ffb870', '#31484f'), row = (n, h, more = {}) => ({ n, h, ...more });
const front = (o, s) => edges(o.ring, 7).find(f => f.n[1] * s > .9 && Math.abs(f.p(f.L / 2)[1]) < 19);
const blade = (k, S, f, t, y0, y1, name) => { const w = name === 'b745' ? 1.2 : 2.2; slab(k, f, t - .07, t + .07, y0, y1, .3, .3 + w, name === 'b745' ? '#17191a' : '#eef0f0'); for (const y of [y0 + .3, y1 - .3]) slab(k, f, t - .03, t + .03, y - .03, y + .03, 0, .32, '#17191a'); for (const e of [-1, 1]) S.on(frame(f.p(t + e * .08, e > 0 ? .3 + w : .3), f.p(t + e * .08, e > 0 ? .3 : .3 + w)), name, w / 2, .01, (y0 + y1) / 2, w * .94); };
const canvas = (k, o, s, list, colour, y = 3.95, out = 1.25) => { const f = front(o, s), W = f.L / o.bays; for (const i of list) awning(k, f, i * W + .55, (i + 1) * W - .55, y, { out, drop: .85, colour, base: .24, valance: .34 }); return [f, W]; };
const attic = (k, r, y0, y1, colour, glass = '#44545c', win = [.62, .6]) => { k.prism(r, y0, y1, { wall: colour, finish: BRICK, glass, refl: .5, bay: 2.9, floor: 3.5, win, recess: .24, bars: [1, 0] }, false); k.roof(r, y1, { floor: '#8d8a84', wall: colour, height: .7, finish: BRICK, coping: '#b9ae98' }); };

export const AVENUE_BLOCKS = [
  { id: 'Plymouth Rock', ring: [[187.3, -13], [238.7, -13.6], [237.1, -49.2], [193.5, -51.5], [190.6, -33.3]], brick: '#7e4438', bays: 10, per: 2, glass: '#46524f', frame: '#3a3330', stone: 5, cornice: ['#b7a98c', 1.9, 1.35, 1],
    groups: [row(1, 3.8, { win: [.5, .62], key: 1, band: [.7, .5, STONE] }), row(1, 4.2, { per: 1, win: [.52, .76], arch: .9, rim: 1, bars: [1, 1], band: [.4, .3, STONE] }), row(5, 3.65, { win: [.4, .58], sill: 1 }), row(1, 3.7, { win: [.4, .6], key: 1, band: [.5, .3, STONE] })],
    units: [[0, 4, office('#b02a2f'), { door: 1 }], [4, 6, lobby('#7d5b43', 2), { door: 4 }], [6, 10, office('#b02a2f'), { door: 8 }]], sign: [],
    after(k, o, S) { const [f, W] = canvas(k, o, 1, [0, 1, 2, 3, 6, 7, 8, 9], '#b3202c'); if (k.lod > 1) return; for (let y = 5.5; y < 12.6; y += .78) for (const t of [.55, f.L - .55]) slab(k, f, t - .75, t + .75, y, y + .5, -.1, .3, STONE, { finish: LIMESTONE }); for (const i of [1, 7]) S.on(f, 'plymouth', (i + 1) * W, .34, 5.0, 4.4); blade(k, S, f, 5 * W, 9.2, 12.2, 'bply'); } },
  { id: 'East Street corner', ring: [[141.2, -16], [175, -17.6], [180.1, -49.3], [139.3, -49.7]], brick: '#a4523a', bays: 7, per: 2, glass: '#46524f', frame: '#3f5a4c', stone: 0, pier: .9, fascia: '#3f5a4c', cornice: ['#8d4632', 1.5, .8, 2],
    groups: [row(6, 4.1, { win: [.44, .66], sill: 1, lintel: '#c9b795' }), row(1, 4.2, { win: [.44, .7], arch: .5, band: [.4, .24, '#c9b795'] })],
    units: [[0, 2, DINE, { door: 0 }], [2, 3, lobby('#7d5b43', 0), { door: 2 }], [3, 5, clothes(), { door: 4 }], [5, 7, cafe, { door: 6 }]], sign: [['dunkin', 6, 4.62, 5]],
    after(k, o) { canvas(k, o, 1, [0, 1, 3, 4, 5], '#b3202c'); } },
  { id: 'Beach Street rounded corner', round: 1, ring: [[133.4, -15.1], [105.8, -14], [102.1, -15.9], [98.4, -18.7], [94.6, -23.7], [92.3, -29.4], [92.5, -57.1], [113.1, -62.1], [114.5, -49.2], [132.2, -49.9]], brick: '#8c4a38', bays: 5, per: 2, glass: '#414c4b', frame: '#23282a', stone: 3, cornice: ['#b0a58d', 1.5, 1, 1],
    groups: [row(1, 3.9, { win: [.6, .66], band: [.5, .3, PALE] }), row(3, 3.9, { win: [.54, .64], key: 1 }), row(1, 3.9, { win: [.54, .66], arch: .56, rim: 1 })],
    units: [[0, 2, PUB, { door: 1 }], [2, 3, lobby('#8f6844', 1), { door: 2 }], [3, 5, office('#4f7a6a'), { door: 4 }]], sign: [['grill', 1, 4.62, 5]] },
  { id: '745 Atlantic', round: 1, ring: [[39.3, -12.9], [41.7, -9.9], [70.4, -10.6], [74, -14.4], [76.6, -18.4], [78.6, -24], [77.5, -57.9], [74.2, -60.8], [37.8, -52.8]], brick: '#a95636', bays: 6, per: 2, glass: '#4b5a60', frame: '#2b2f30', stone: 1, pier: 1, cornice: ['#5c3c30', 1.6, .95, 2],
    groups: [row(5, 3.95, { win: [.56, .6], sill: 1, lintel: '#8d442b' }), row(1, 3.9, { win: [.56, .5], band: [.4, .2, '#c9b795'] })],
    units: [[0, 2, office('#35618a')], [2, 4, lobby('#8f6844', 2), { door: 3 }], [4, 6, cafe, { door: 5 }]], sign: [],
    after(k, o, S) { const y = o.top; attic(k, [[41.5, -16], [62, -15.8], [72, -28], [71, -50], [40.6, -47]], y, y + 7.4, '#b8745a'); k.cyl(67.5, -21, 9.2, 9.2, y, y + 9.4, '#b8745a', { seg: k.lod ? 12 : 20, finish: BRICK }); if (k.lod > 1) return; for (const v of [1.5, 5.1]) k.cyl(67.5, -21, 9.3, 9.3, y + v, y + v + 1.9, '#3f545f', { seg: k.lod ? 12 : 20, metal: true }); k.cyl(67.5, -21, 9.8, 9.8, y + 9.2, y + 9.8, '#8f8678', { seg: 20 }); const f = front(o, 1); blade(k, S, f, f.L - 1, 8, 13, 'b745'); S.on(f, 'n745', f.L * .5, .22, 4.62, 2.6); } },
  { id: '755 Atlantic', ring: [[17, -11.7], [39.3, -12.9], [38.2, -52.8], [14.6, -47.5]], brick: '#8f5340', bays: 5, per: 2, glass: '#43504f', frame: '#2f4a3d', stone: 0, pier: .8, fascia: '#2f4a3d', cornice: ['#7a4433', 1.3, .8, 2],
    groups: [row(3, 4, { win: [.58, .66], sill: 1, lintel: '#c2b191' }), row(1, 3.9, { win: [.58, .68], arch: .7, rim: 1 })],
    units: [[0, 2, clothes(), { door: 1 }], [2, 3, lobby('#8f6844', 0), { door: 2 }], [3, 5, DINE, { door: 3 }]], sign: [['noodle', 1, 4.62, 4.6]], after(k, o) { canvas(k, o, 1, [0, 1], '#2b3f57'); } },
  { id: 'Kneeland corner', ring: [[-9.9, -10.5], [17, -11.7], [14.6, -47.5], [-12.3, -41.5]], brick: '#b8976a', bays: 6, per: 2, glass: '#4b5552', frame: '#3b4446', stone: 5, cornice: ['#b5a684', 1.8, 1.2, 1],
    groups: [row(1, 3.9, { win: [.56, .66], band: [.6, .34, PALE] }), row(6, 3.75, { win: [.5, .6], sill: 1 }), row(1, 4, { per: 1, win: [.6, .72], arch: .8, rim: 1, bars: [3, 1] })],
    units: [[0, 2, office('#35618a')], [2, 4, lobby('#6f5340', 2), { door: 3 }], [4, 6, cafe, { door: 4 }]], sign: [] },
];
export const PURCHASE_BLOCKS = [
  { id: '200 High', ring: [[49.4, -15.3], [82.5, -14], [83.2, -47.6], [60.4, -50.6]], brick: '#b58d62', bays: 7, per: 2, glass: '#4d5a60', frame: '#1b1d1e', stone: 0, pier: .62, fascia: '#1b1d1e', cornice: ['#3b352e', 1.7, 1.45, 1],
    groups: [row(1, 3.5, { per: 1, win: [.86, .74], bars: [2, 0], band: [.5, .36, '#1b1d1e'] }), row(1, 4.1, { per: 1, win: [.66, .76], bars: [2, 0], band: [.6, .32, STONE] }), row(4, 3.75, { win: [.5, .62], sill: 1, lintel: '#a07c55' }), row(1, 3.7, { win: [.5, .6], band: [.4, .26, STONE] })],
    units: [[0, 3, DINE, { door: 2 }], [3, 5, lobby('#7d5b43', 2), { door: 4 }], [5, 7, office('#4f7a6a'), { door: 6 }]], sign: [['trade', 1.5, 4.62, 5.4]],
    after(k, o) { const [f, W] = canvas(k, o, 1, [0, 1, 2, 4, 5, 6], '#c2432b', 3.9, 1.4); if (k.lod > 1) return; for (let i = 1; i < 7; i++) { const p = i * W; slab(k, f, p - .55, p + .55, 8.7, 12.6, 0, .24, STONE, { finish: LIMESTONE }); disc(k, ...f.at(p, .34, 11.6), .78, f.n, '#d8ccb2', { seg: k.lod ? 10 : 18, finish: LIMESTONE }); disc(k, ...f.at(p, .4, 11.6), .44, f.n, '#a58f6c', { seg: k.lod ? 8 : 14 }); slab(k, f, p - .36, p + .36, 9.5, 10.9, .2, .42, '#d8ccb2', { finish: LIMESTONE }); } } },
  { id: 'narrow brick', ring: [[106.1, -13.2], [114.6, -12.9], [115.4, -43.3], [107, -44.4]], brick: '#9c5440', bays: 2, per: 2, glass: '#44504f', frame: '#2a3336', stone: 1, pier: .8, cornice: ['#8a7a60', 1.3, .9, 1], groups: [row(3, 3.8, { win: [.56, .64], sill: 1, key: 1 }), row(1, 3.8, { win: [.56, .66], arch: .6, rim: 1 })], units: [[0, 1, cafe, { door: 0 }], [1, 2, lobby('#8f6844', 0), { door: 1 }]], sign: [] },
  { id: 'Congress corner', ring: [[114.6, -12.9], [150.8, -11.5], [150.7, -46.5], [141.2, -43.3], [125.7, -41.9], [115.4, -43.3]], brick: '#a85a3a', bays: 7, per: 1, glass: '#556970', frame: '#d9d5c8', stone: 0, pier: 1.1, fascia: '#a39a8b', cornice: ['#d9d3c3', 1.2, .5, 2],
    groups: [row(1, 4, { win: [.78, .6], bars: [3, 0], band: [.5, .16, '#d9d3c3'] }), row(3, 4, { win: [.74, .6], bars: [3, 1], lintel: '#d9d3c3', sill: 1 })], units: [[0, 2, gym, { door: 1 }], [2, 5, office('#35618a'), { door: 3 }], [5, 7, PUB, { door: 5 }]], sign: [['firehouse', 6, 4.62, 5]] },
];
export const JETTY = [[82.5, -14], [106.1, -13.2], [107, -44.4], [83.2, -47.6]];
export const RUSSIA = { id: 'Russia Building', ring: [[17.2, 41.3], [15, 18.8], [17.4, 15.9], [71.4, 11.4], [73.8, 36.5]], round: 1, brick: '#c09a66', bays: 10, per: 2, glass: '#46524f', frame: '#2e3b3a', stone: 5, cornice: ['#a88c62', 1.4, 1.1, 1],
  groups: [row(1, 3.7, { per: 1, win: [.6, .7], bars: [3, 1], band: [.5, .34, STONE] }), row(4, 3.6, { win: [.46, .6], sill: 1 }), row(1, 3.9, { win: [.5, .74], arch: .96, rim: 1, band: [.4, .24, STONE] })],
  units: [[0, 3, cafe, { door: 1 }], [3, 5, lobby('#8f6844', 2), { door: 4 }], [5, 8, office('#4f7a6a')], [8, 10, DINE, { door: 9 }]], entry: [[4, 'round', '#d8c8a4']], sign: [['russia', 6.5, 4.6, 6.2]] };
[...AVENUE_BLOCKS, ...PURCHASE_BLOCKS, RUSSIA].forEach((o, i) => { o.seed = 30 + i; o.units = o.units.map(([a, b, theme, more]) => [a, b, snug(theme), more]); o.top = 5.1 + o.groups.reduce((s, g) => s + g.n * g.h, 0) + o.cornice[1]; });
const draw = (list, rings) => (F, S) => list.forEach(o => { loft(F, S, o, rings); o.after?.(F.k, o, S); });
export const avenue = draw(AVENUE_BLOCKS, AVENUE_BLOCKS.map(o => o.ring));
const row2 = draw(PURCHASE_BLOCKS, [...PURCHASE_BLOCKS.map(o => o.ring), JETTY]);
export const russia = draw([RUSSIA], [RUSSIA.ring]);
export function purchase(F, S) { row2(F, S); jetty(F.k); }
function jetty(k) {
  const top = 40.4, skin = '#b8a99c', lower = 14.4, f = front({ ring: JETTY }, 1), W = f.L / 5; k.prism(JETTY, -.17, 0, '#8d867d', false);
  const spec = { wall: skin, finish: CONCRETE, glass: '#4f8088', refl: .7, bay: W, floor: 3.55, win: [.36, .44], recess: .28, bars: [0, 1] };
  k.prism(JETTY, 0, lower, { ...spec, floor: 4.8, win: [.5, .56] }, false); k.prism(JETTY, lower, top, spec, false); k.roof(JETTY, top, { floor: '#98938b', wall: skin, height: 1, finish: CONCRETE, coping: '#cfc4b8' });
  const P = (t, o) => f.p(t, o), jut = [P(.2, 0), P(f.L - .2, 0), P(f.L - .2, 1.7), P(.2, 1.7)], ring = jut; k.prism(ring, lower, 30, { ...spec, bay: W }, '#a79b90'); k.cap(ring, lower, '#2b3230', 0, true); if (k.lod > 1) return;
  for (let i = 0; i <= 5; i++) { const t = Math.min(f.L - .5, Math.max(.5, i * W)); slab(k, f, t - .4, t + .4, 0, lower, 0, .36, skin, { finish: CONCRETE, top: false, lo: .84 }); beam(k, f.at(t, .3, lower - 2.4), f.at(t, 1.6, lower - .1), .3, '#2b3230'); }
  for (let i = 0; i < 5; i++) { slab(k, f, i * W + .7, (i + 1) * W - .7, .9, 3.5, .02, .1, '#1f2424'); if (!k.lod) for (let j = 1; j < 9; j++) slab(k, f, i * W + .7 + j * (W - 1.4) / 9 - .03, i * W + .7 + j * (W - 1.4) / 9 + .03, .9, 3.5, .1, .15, '#3a4240'); }
  for (const y of [lower + 3.55, lower + 7.1, lower + 10.65, 29.9]) slab(k, f, .2, f.L - .2, y - .04, y + .04, 1.7, 1.74, '#8d8077');
}
