import { sides, toS, toN, toE, toW, frame, box4, cutout, ellipse, tube, pad, kerb, bollard, fill, text, slab, tone, quad, beam, rng, SURF } from './corner-parts.js';
import { inset } from './kit.js';

const M = { metal: true };
export const pecten = (c, x, y, r, { red = '#d8241f', yellow = '#fbce07' } = {}) => {
  const shape = e => { c.beginPath(); c.moveTo(x - r * .34 * e, y + r * .9 * e); c.lineTo(x - r * .42 * e, y + r * .58 * e); c.lineTo(x - r * .98 * e, y + r * .2 * e); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1 + i / 6) + .0, q = 1.0 * e; c.quadraticCurveTo(x + Math.cos(a - .26) * r * 1.06 * q, y + Math.sin(a - .26) * r * .98 * q - r * .02, x + Math.cos(a) * r * q, y + Math.sin(a) * r * .9 * q); } c.lineTo(x + r * .98 * e, y + r * .2 * e); c.lineTo(x + r * .42 * e, y + r * .58 * e); c.lineTo(x + r * .34 * e, y + r * .9 * e); c.closePath(); };
  c.fillStyle = red; shape(1); c.fill(); c.fillStyle = yellow; shape(.84); c.fill(); c.strokeStyle = red; c.lineWidth = r * .07; c.lineCap = 'round';
  for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * .4; c.beginPath(); c.moveTo(x + i * r * .075, y + r * .5); c.lineTo(x + Math.cos(a) * r * .76, y + Math.sin(a) * r * .68); c.stroke(); }
};
export const SHELL = { top: '#d9dad5', bands: [['#f6f5ef', .3], ['#fbce07', .34], ['#ee7d1a', .12], ['#d8241f', .24]], pump: '#f4f3ee', stripe: '#fbce07', accent: '#d8241f', key: 'pecten' };
export const fuelSigns = (prices, names = ['Regular', 'V-Power', 'Diesel']) => [
  ['pecten', 200, 200, (c, w, h) => { c.fillStyle = '#f6f5ef'; c.fillRect(0, 0, w, h); pecten(c, w / 2, h * .48, w * .41); }],
  ['shell', 200, 200, (c, w, h) => pecten(c, w / 2, h * .48, w * .47)],
  ['price', 176, 300, (c, w, h) => { fill(c, '#f6f5ef', 0, 0, w, h); names.forEach((n, i) => { const y = 8 + i * 98; fill(c, '#d8241f', 8, y, w - 16, 26); text(c, n, w / 2, y + 14, 19, '#fff', { max: w - 30 }); fill(c, '#15181a', 8, y + 28, w - 16, 60); text(c, prices[i], w / 2 - 8, y + 60, 54, i === 2 ? '#7bea7a' : '#ff5b3c', { font: '"Courier New", monospace', weight: 800, max: w - 40 }); text(c, '9', w - 22, y + 46, 20, i === 2 ? '#7bea7a' : '#ff5b3c'); }); }],
  ['dial', 72, 104, (c, w, h) => { fill(c, '#1a1e20', 0, 0, w, h); fill(c, '#a9d7e6', 7, 8, w - 14, 34); text(c, 'PAY HERE', w / 2, 18, 11, '#1a2a33'); text(c, '$ 0.00', w / 2, 32, 14, '#1a2a33'); for (let i = 0; i < 12; i++) fill(c, '#8b9498', 12 + i % 3 * 17, 50 + Math.floor(i / 3) * 10, 13, 7); fill(c, '#3fc06b', 12, 92, 48, 7); }],
  ['grades', 72, 40, (c, w, h) => { ['#f4f3ee', '#f4f3ee', '#f4f3ee'].forEach((q, i) => { fill(c, q, 3 + i * 23, 4, 20, 32); text(c, ['87', '89', '93'][i], 13 + i * 23, 16, 13, '#16191b'); fill(c, ['#d8241f', '#ee7d1a', '#1d4c9c'][i], 5 + i * 23, 25, 16, 8); }); }],
  ['mart', 300, 50, (c, w, h) => { fill(c, '#d8241f', 0, 0, w, h); text(c, 'FOOD MART', w / 2, h * .54, 34, '#fff', { weight: 800, max: w - 20 }); }],
  ['ice', 120, 56, (c, w, h) => { fill(c, '#1f5fb0', 0, 0, w, h); text(c, 'ICE', w / 2, h * .55, 46, '#fff', { weight: 900, edge: '#9fd4f5', wide: 5 }); }],
  ['gas', 120, 40, (c, w, h) => { fill(c, '#f4f3ee', 0, 0, w, h); text(c, 'PROPANE', w / 2, h * .54, 22, '#c9242b', { weight: 800, max: w - 10 }); }],
  ['air', 70, 90, (c, w, h) => { fill(c, '#1f5fb0', 0, 0, w, h); text(c, 'AIR', w / 2, 30, 28, '#fff', { weight: 800 }); text(c, 'FREE', w / 2, 62, 20, '#fbce07', { weight: 800 }); }],
  ['poster', 90, 120, (c, w, h) => { fill(c, '#fbce07', 0, 0, w, h); c.fillStyle = '#5a3320'; c.beginPath(); c.moveTo(24, 40); c.lineTo(66, 40); c.lineTo(60, 92); c.lineTo(30, 92); c.fill(); fill(c, '#f6f5ef', 21, 34, 48, 9); text(c, 'COFFEE', w / 2, 16, 19, '#d8241f', { weight: 800 }); text(c, '$1.49', w / 2, 107, 17, '#d8241f', { weight: 800 }); }],
  ['lamp', 24, 24, (c, w, h) => fill(c, '#fdfbf2', 0, 0, w, h)],
  ['shelves', 260, 120, (c, w, h) => { const R = rng(3); fill(c, '#e9e6dc', 0, 0, w, h); for (let j = 0; j < 4; j++) { fill(c, '#8a8f92', 0, 27 + j * 29, w, 3); for (let x = 2; x < w - 8; x += 8 + R() * 5) { fill(c, ['#d8241f', '#fbce07', '#1f5fb0', '#3b9a55', '#ee7d1a', '#f6f5ef', '#6d3fa0'][R() * 7 | 0], x, 7 + j * 29 + R() * 6, 7, 20 - 6 * R()); } } }],
];

export function pump(F, x, z, { way = 'x', brand = SHELL } = {}) {
  const { k, s } = F, w = way === 'x' ? 1.02 : .62, d = way === 'x' ? .62 : 1.02, T = { s: toS, n: toN, e: toE, w: toW }, four = sides(x - w / 2, x + w / 2, z - d / 2, z + d / 2), faces = way === 'x' ? [four.s, four.n] : [four.e, four.w], ends = way === 'x' ? [four.e, four.w] : [four.s, four.n];
  k.box(x, z, w + .1, d + .1, .16, .3, '#2a2e30'); k.box(x, z, w, d, .3, 1.12, brand.pump, { metal: true }); k.box(x, z, w - .06, d - .1, 1.12, 1.78, '#3b4144', { metal: true }); k.box(x, z, w + .06, d + .06, 1.78, 1.86, brand.accent); k.box(x, z, w + .02, d + .02, 1.86, 2.22, brand.stripe);
  if (k.lod) return;
  for (const f of faces) {
    const L = f.L; s.on(f, 'dial', L * .34, -.045, 1.45, .4); s.on(f, 'grades', L * .5, .012, .98, .5); s.on(f, 'shell', L / 2, .018, 2.04, .28); slab(k, f, .05, L - .05, .36, .42, 0, .02, brand.accent); slab(k, f, L * .06, L * .62, 1.14, 1.2, -.05, .03, '#9aa1a4', M);
    for (const t of [L * .74, L * .9]) { slab(k, f, t - .055, t + .055, 1.18, 1.66, -.06, .03, '#15181a'); tube(k, [f.at(t, .05, 1.3), f.at(t - .02, .16, 1.42), f.at(t - .02, .1, 1.55)], .045, t < L * .8 ? '#1b1e20' : '#2c8a4b'); const a = t, lo = .42 + (t < L * .8 ? .1 : 0); tube(k, [f.at(a, .09, 1.3), f.at(a - .02, .2, 1), f.at(a - .06, .24, lo), f.at(a - .2, .22, lo - .08), f.at(a - .26, .12, lo + .3), f.at(a - .26, .03, 1.1)], .032, '#121415'); }
  }
  for (const f of ends) slab(k, f, .06, f.L - .06, .44, 1.04, 0, .015, '#e4e3dd');
}
export function pumpIsland(F, x0, x1, z, { way = 'x', at, wide = 1.2, brand = SHELL, posts = [] } = {}) {
  const { k } = F, mid = (a, b) => way === 'x' ? [a, b] : [b, a], ring = way === 'x' ? box4(x0, x1, z - wide / 2, z + wide / 2) : box4(z - wide / 2, z + wide / 2, x0, x1);
  k.cap(ring, .16, '#b7b3a9', SURF.CONCRETE); kerb(k, ring, { high: .16, wide: .12, colour: '#d6b23a', finish: SURF.PAINT });
  for (const a of at) pump(F, ...mid(a, z), { way, brand });
  for (const a of [x0 + .28, x1 - .28]) { const [X, Z] = mid(a, z); bollard(k, X, Z, { colour: '#f0c02c', h: 1.15, band: '#23272a' }); }
  for (const a of posts) { const [X, Z] = mid(a, z); k.cyl(X + (way === 'x' ? .48 : 0), Z + (way === 'x' ? 0 : .48), .13, .11, .16, .8, '#2b3033', { seg: 8 }); if (!k.lod) { k.box(X + (way === 'x' ? .48 : 0), Z + (way === 'x' ? 0 : .48), .3, .1, .8, 1.02, '#3a76b8'); } }
}
export function soffitLamps(F, list, y, w = 1.05) { const { k, s, glow } = F; for (const [x, z] of list) { k.box(x, z, w + .12, w + .12, y - .06, y + .02, '#c9ccca', { bottom: false }); s.flat(x, y - .065, z, w, 'lamp'); glow.push([x, y - .1, z, '#fdf7e2']); } }
export function flatCanopy(F, [x0, x1, z0, z1], y0, y1, brand, { signs = [], posts = [], lamps = [], ribs = true } = {}) {
  const { k, s, far } = F, ring = box4(x0, x1, z0, z1), all = sides(x0, x1, z0, z1), H = y1 - y0;
  for (const f of Object.values(all)) { let y = y1; for (const [c, part] of brand.bands) { slab(k, f, 0, f.L, y - H * part, y, -.12, c === brand.bands[0][0] ? .03 : .015, c, { left: false, right: false, top: false, bottom: false, ...(far ? {} : {}) }); y -= H * part; } if (!far) { slab(k, f, 0, f.L, y1 - .01, y1 + .07, -.2, .05, '#eceae3', M); slab(k, f, 0, f.L, y0 - .06, y0, -.2, .045, '#eceae3', M); } }
  k.cap(ring, y1, brand.top, SURF.MEMBRANE); k.cap(ring, y0, '#f1f1ec', 0, true); for (const [x, z, r = .2] of posts) { k.box(x, z, r * 1.8, r * 1.8, 0, y0, '#e8e7e1', { metal: true }); if (!far) { k.box(x, z, r * 1.8 + .1, r * 1.8 + .1, 0, 1.1, '#d8241f'); k.box(x, z, r * 1.8 + .12, r * 1.8 + .12, 1.1, 1.2, '#fbce07'); } } if (far) return;
  if (ribs && !k.lod) for (let x = x0 + .5; x < x1; x += .5) { quad(k, [[x - .015, y0 - .004, z0], [x + .015, y0 - .004, z0], [x + .015, y0 - .004, z1], [x - .015, y0 - .004, z1]], [tone(k, '#c9cbc7')], [0, -1, 0]); }
  for (const [side, t, w] of signs) { const f = all[side]; cutout(k, f, ellipse(t, (y0 + y1) / 2, w * .5, w * .47, 20), .01, .1, '#f6f5ef', { back: false }); s.on(f, 'shell', t, .11, (y0 + y1) / 2, w * .84); }
  soffitLamps(F, lamps, y0);
}
export function pylon(F, x, z, { way = 'x', high = 6.4, wide = 2 } = {}) {
  const { k, s, far } = F, d = .36, a = way === 'x' ? sides(x - wide / 2, x + wide / 2, z - d / 2, z + d / 2) : sides(x - d / 2, x + d / 2, z - wide / 2, z + wide / 2), faces = way === 'x' ? [a.s, a.n] : [a.e, a.w], W = way === 'x' ? [wide, d] : [d, wide], top = high - wide;
  for (const e of [-1, 1]) k.box(x + (way === 'x' ? e * (wide / 2 - .16) : 0), z + (way === 'x' ? 0 : e * (wide / 2 - .16)), .2, .2, 0, high - .2, '#c9ccc9', { metal: true });
  k.box(x, z, W[0] + .5, W[1] + .5, 0, .3, '#a9a59b', { finish: SURF.CONCRETE }); k.box(x, z, W[0], W[1], top, high, '#f6f5ef', { bottom: true }); const ph = (wide - .2) * 300 / 176; k.box(x, z, W[0] - .1, W[1] - .06, top - .12 - ph, top - .12, '#e7e6e0', { bottom: true }); if (far) return;
  for (const f of faces) { s.on(f, 'pecten', wide / 2, .012, high - wide / 2, wide - .16); s.on(f, 'price', wide / 2, -.015, top - .12 - ph / 2, wide - .3); for (const [u, v, c, e] of [[0, wide, high - .06, high], [0, wide, top, top + .06], [0, .06, top, high], [wide - .06, wide, top, high]]) slab(k, f, u, v, c, e, 0, .04, '#c5c8c5', M); }
}
export function cages(F, f, t, { ice = true } = {}) {
  const { k, s } = F, bars = (a, b, hi, o) => { for (let x = a; x <= b + .01; x += .12) slab(k, f, x - .012, x + .012, .1, hi, o - .02, o, '#cfd3d3', M); for (const y of [.12, hi * .5, hi - .04]) slab(k, f, a, b, y, y + .03, o - .03, o + .005, '#b6bbbb', M); };
  slab(k, f, t, t + 1.9, 0, .1, .1, .85, '#8c8f8d', M); slab(k, f, t, t + 1.9, 1.75, 1.84, .1, .87, '#e3e2dc', M); if (!k.lod) { bars(t + .03, t + 1.87, 1.75, .85); for (const y of [.12, .95]) for (let i = 0; i < 6; i++) { const q = f.at(t + .22 + i * .3, .48, 0); k.cyl(q[0], q[2], .13, .13, y, y + .5, '#e9e8e2', { seg: 9 }); k.cyl(q[0], q[2], .07, .07, y + .5, y + .62, '#9ba1a2', { seg: 7 }); } } s.on(f, 'gas', t + .95, .87, 1.6, .9);
  if (!ice) return; slab(k, f, t + 2.2, t + 4, .1, 1.95, .1, .95, '#eef0ee', M); s.on(f, 'ice', t + 3.1, .965, 1.68, 1.1); for (const e of [2.28, 3.14]) { slab(k, f, t + e, t + e + .78, .3, 1.35, .95, .99, '#d3dbe0', M); slab(k, f, t + e + .66, t + e + .7, .6, 1.05, .99, 1.05, '#4b5255', M); }
}
export function airPost(F, x, z) { const { k, s } = F; k.box(x, z, .5, .36, 0, 1.5, '#1f5fb0', { metal: true }); const f = toS(x - .25, x + .25, z + .18); s.on(f, 'air', .25, .01, 1.1, .42); if (!k.lod) tube(k, Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 4; return f.at(.25 + Math.cos(a) * .17, .05 + i * .004, .5 + Math.sin(a) * .17); }), .028, '#17191a'); }
export { inset };
