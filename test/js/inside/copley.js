import { rng } from './kit.js';

const { sin, cos, PI, hypot, atan2, max, min } = Math;
const CREAM = '#eadfc9', PALE = '#f1ead9', ROSE = '#b98f78', TAN = '#cbb597', DARK = '#4b2f24', GREEN = '#2f4a3e', BRASS = '#ad8f58', BRONZE = '#33271f', WHITE = '#e9ebe6', LAMP = '#ffe3b8';
const L1 = 5.75, C1 = 10.4, L2 = 11.35, C2 = 16.2, ST = .15;
const metal = { gloss: .9, seg: 2 }, marble = { kind: 'marble', gloss: .55 }, flat = { seg: 9 };
const OX = -123, OZ = 302, TURN = atan2(24, 107), CX = 60.4, A = 14, WELL = 10.2, JX = 109.7;
const BX = -267.4, BZ = 277, BTURN = atan2(17.2, 82.55), HALF = 2.2, EAVE = 8.3, RIDGE = 9.3, TOPW = 1.3, PODS = [20.95, 56.3];
const turnTo = (t, x, z) => [x * cos(t) - z * sin(t), x * sin(t) + z * cos(t)], turnFrom = (t, x, z) => [x * cos(t) + z * sin(t), z * cos(t) - x * sin(t)];
const mallToCity = (x, z) => { const p = turnTo(TURN, x, z); return [OX + p[0], OZ + p[1]]; }, cityToMall = (x, z) => turnFrom(TURN, x - OX, z - OZ);
const bridgeToMall = (s, d) => { const p = turnTo(BTURN, s, d); return cityToMall(BX + p[0], BZ + p[1]); };
const bridgeEnd = d => 82 - 1.02 * d;
const MOUTH_N = bridgeToMall(bridgeEnd(-HALF), -HALF), MOUTH_S = bridgeToMall(bridgeEnd(HALF), HALF);
const oct = (a, x = 0, z = 0) => { const b = a * .41421; return [[-b, -a], [b, -a], [a, -b], [a, b], [b, a], [-b, a], [-a, b], [-a, -b]].map(p => [p[0] + x, p[1] + z]); };
const arm = (k, fn) => k.at(JX, 0, -5, -PI / 2, fn), westin = (k, fn) => k.at(JX + .6, 0, -78.5, -PI / 2 + .0387, fn);
const WLEN = 27;

export const reach = 135;
export const hide = ['Huntington Avenue skywalk', 'Copley Place mall'];
export function view(x, y, z) {
  const [a, b] = cityToMall(x, z);
  if (a < 0 && a > -155 && y > 4.5 && y < 11 && b > -4.2 && b < 14) return true;
  return a > 100 && a < 120 && y > 4.5 && (b < -78.4 || b < -74.9 && a > JX - 1.6);
}

const text = (t, ink, font = '600 {}px Georgia', gap = 0) => (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font.replace('{}', Math.round(h * .74));
  if (gap) g.letterSpacing = Math.round(h * gap) + 'px';
  g.fillText(t, w / 2 + (gap ? h * gap / 2 : 0), h * .54, w * .97);
};
function words(k, x, y, z, h, t, o = {}) {
  const w = o.w || min(o.max || 99, t.length * h * (o.gap ? .74 + o.gap : .72) + h * .4), a = o.back ? -1 : 1;
  k.sign([x - a * w / 2, y, z], [x + a * w / 2, y, z], [x + a * w / 2, y + h, z], [x - a * w / 2, y + h, z], [Math.round(min(640, w / h * 76)), 76], text(t, o.ink || '#fff', o.font, o.gap), { clear: true, glow: o.glow ?? 1 });
}
const along = (k, a, b, y, fn) => { const L = hypot(b[0] - a[0], b[1] - a[1]); k.at(a[0], y, a[1], atan2(b[1] - a[1], b[0] - a[0]), () => fn(L)); };
const face = (k, x0, y0, x1, y1, z, col, o = {}) => k.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], col, o);

function spot(k, x, y, z, r = .11, glow = 7) { const e = Array.from({ length: 8 }, (_, i) => [x + cos(i * PI / 4) * r, z + sin(i * PI / 4) * r]); k.poly(e, y - .012, false, LAMP, { glow, seg: 9 }); }
function palm(k, x, y, z, h = 2.6, seed = 1) {
  const r = rng(seed * 31 + 7);
  k.lathe(x, y, z, [[.3, 0], [.36, .06], [.4, .5], [.43, .54], [.43, .6], [.38, .6], [.36, .52], [0, .52]], BRASS, { n: 16, ...metal }); k.post(x, z, .42, y, y + .7);
  k.tube([x, y + .5, z], [x + .05, y + h * .55, z], .035, '#6d5a3c', { n: 5 });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + r() * .4, up = .35 + r() * .75, R = .75 + r() * .55, c = i % 3 ? '#3f6b35' : '#5b8443', P = (t, s) => { const w = s * .055 * sin(PI * min(1, t * .85 + .12)); return [x + .05 + cos(a) * R * t - sin(a) * w, y + h * (.5 + (i % 4) * .06) + up * sin(t * 2.3) - t * t * .25, z + sin(a) * R * t + cos(a) * w]; };
    for (let j = 0; j < 3; j++) { const p = P(j / 3, -1), q = P(j / 3, 1), s = P((j + 1) / 3, 1), t = P((j + 1) / 3, -1); k.quad(p, q, s, t, c, flat); k.quad(q, p, t, s, c, flat); }
  }
}
function bench(k, x, y, z, rot, w = 1.8) {
  k.at(x, y, z, rot, () => { for (const s of [-1, 1]) k.box(s * (w / 2 - .22), 0, 0, .2, .4, .44, TAN, { ...marble, seg: 2 }); k.box(0, .4, 0, w, .08, .52, DARK, { kind: 'wood', gloss: .45, bottom: true, seg: 2 }); k.block(-w / 2, -.26, w / 2, .26, 0, .48); });
}
function bed(k, x, y, z, w, d, seed = 3) {
  const r = rng(seed);
  k.box(x, y, z, w, .5, d, ROSE, { ...marble, seg: 1.2, skip: 't', solid: true }); k.box(x, y + .5, z, w + .1, .07, d + .1, CREAM, { ...marble, seg: 1.2, bottom: true });
  for (let i = 0, n = Math.round(w * d * 5); i < n; i++) { const c = r(), R = .11 + r() * .12; k.sphere(x + (r() - .5) * (w - .4), y + .63 + r() * .14, z + (r() - .5) * (d - .4), R, c < .5 ? '#3a6232' : c < .84 ? '#557c3e' : '#b8432f', { n: 6, rings: 4, squash: .85 }); }
}

const RACK = ['#2b2b30', '#d8cfc0', '#7a2d2c', '#3b4a63', '#b99a6b', '#eceae4', '#596250'];
function figure(k, x, z, col, dress, h = 1) {
  k.cyl(x, 0, z, .2, .19, .03, '#cfcac2', { n: 10 });
  k.at(x, .03, z, 0, () => {
    if (dress) k.lathe(0, 0, 0, [[.05, 0], [.05, .42], [.27, .45], [.18, .92], [.135, 1.04], [.18, 1.26], [.17, 1.38], [.06, 1.44]], col, { n: 9, smooth: true, kind: 'fabric' });
    else { for (const s of [-1, 1]) k.lathe(s * .085, 0, 0, [[.05, 0], [.07, .4], [.09, .84]], '#2a2c33', { n: 6, smooth: true }); k.lathe(0, .8, 0, [[.17, 0], [.16, .2], [.2, .46], [.17, .58], [.06, .64]], col, { n: 9, smooth: true, kind: 'fabric' }); }
    for (const s of [-1, 1]) k.tube([s * .19, 1.34, 0], [s * .24, .82, .05], .04, col, { n: 5, seg: 2 });
    k.cyl(0, 1.42, 0, .045, .045, .1, '#dcd6cc', { n: 6, cap: false }); k.sphere(0, 1.6, 0, .1, '#dcd6cc', { n: 8, rings: 5, squash: 1.25 });
  });
}
function bag(k, x, y, z, w, col) {
  k.box(x, y, z, w, w * .7, w * .38, col, { gloss: .4, seg: 2 }); k.box(x, y + w * .5, z + w * .2, w * .16, w * .1, .015, BRASS, { ...metal });
  const e = Array.from({ length: 5 }, (_, i) => [x - cos(i / 4 * PI) * w * .27, y + w * .7 + sin(i / 4 * PI) * w * .34, z]); for (let i = 0; i < 4; i++) k.tube(e[i], e[i + 1], .013, col, { n: 4, seg: 2 });
}
const shoe = (k, x, y, z, col) => { k.box(x, y, z, .1, .1, .12, col, { seg: 2, gloss: .4 }); k.box(x, y, z + .13, .1, .055, .15, col, { seg: 2, gloss: .4 }); };
function plinth(k, x, z, w, h, col = '#f0ece4') { k.box(x, 0, z, w, h, w, col, { seg: 2, gloss: .3 }); }
function goods(k, w, D, s, r) {
  const back = -D + .28, tones = s.tones || RACK, pick = () => tones[Math.floor(r() * tones.length)], slots = [], half = s.dw / 2 + .35;
  for (const [a, b] of [[.75, w / 2 - half], [w / 2 + half, w - .75]]) { const n = max(1, Math.round((b - a) / 1.05)); for (let i = 0; i < n; i++) slots.push(a + (b - a) * (i + .5) / n); }
  const shelf = y => k.box(w / 2, y, back, w - 1.2, .04, .4, s.wood || '#e9e2d4', { seg: 3, bottom: true });
  const t = s.t;
  if (t === 'bag') { for (const y of [.75, 1.4, 2.05]) { shelf(y); for (let x = 1; x < w - .8; x += .72) bag(k, x, y + .04, back + .02, .26 + r() * .1, pick()); } slots.forEach((x, i) => { const h = .5 + (i % 2) * .35; plinth(k, x, -.65, .42, h); bag(k, x, h, -.65, .38, pick()); }); }
  if (t === 'wear') { k.tube([.6, 1.62, back + .05], [w - .6, 1.62, back + .05], .015, BRASS, metal); for (let x = .75; x < w - .7; x += .16) if (r() > .12) k.box(x, .72 + r() * .12, back + .05, .05, .86, .42, pick(), { seg: 2, kind: 'fabric' }); shelf(2.05); for (let x = 1; x < w - .8; x += .5) k.box(x, 2.09, back, .32, .08 + r() * .16, .26, pick(), { seg: 2 }); slots.forEach((x, i) => figure(k, x, -.65, pick(), s.dress ? i % 3 !== 2 : false)); }
  if (t === 'shoe') { for (const y of [.55, 1, 1.45, 1.9]) { shelf(y); for (let x = .9; x < w - .7; x += .42) { const c = pick(); shoe(k, x, y + .04, back - .04, c); shoe(k, x + .13, y + .04, back - .04, c); } } slots.forEach((x, i) => { const h = .4 + (i % 3) * .28, c = pick(); plinth(k, x, -.62, .36, h); shoe(k, x - .07, h, -.68, c); shoe(k, x + .07, h, -.64, c); }); }
  if (t === 'gem') {
    for (let x = 1.1; x < w - .8; x += 1.5) { face(k, x - .5, .9, x + .5, 2.5, -D + .06, s.f, { seg: 1, gloss: .3 }); k.box(x, 1.25, back, .7, .03, .25, '#e9e6de', { seg: 2 }); k.sphere(x, 1.36, back, .07, BRASS, { n: 7, rings: 5, ...metal }); }
    for (const x of [w * .27, w * .73]) { k.box(x, 0, -1.9, w * .3, .82, .55, s.wood || DARK, { kind: 'wood', gloss: .4, seg: 1 }); k.box(x, .82, -1.9, w * .3, .16, .55, '#f3e6c8', { glow: .5, seg: 2 }); }
    slots.forEach(x => { k.box(x, 0, -.55, .5, .95, .5, s.f, { gloss: .35, seg: 1.2 }); k.lathe(x, .95, -.55, [[.1, 0], [.13, .08], [.07, .17], [.05, .26], [0, .28]], '#f4f1ea', { n: 9, smooth: true }); k.lathe(x, 1.02, -.55, [[.128, 0], [.14, .015], [.128, .03]], BRASS, { n: 10, ...metal }); });
  }
  if (t === 'case') { slots.concat(slots.map(x => x + .4)).forEach((x, i) => { if (x > w - .6) return; const h = .55 + (i % 3) * .12, c = pick(); k.box(x, .06, -.7 - (i % 2) * .35, .4, h, .26, c, { seg: 2, gloss: .35 }); k.box(x, .06 + h, -.7 - (i % 2) * .35, .22, .22, .02, '#777', { seg: 2 }); }); for (const y of [.9, 1.75]) { shelf(y); for (let x = 1; x < w - .7; x += .62) k.box(x, y + .04, back, .42, .46, .24, pick(), { seg: 2, gloss: .3 }); } }
  if (t === 'cafe') {
    k.box(w / 2, 0, -2.1, w - 2.2, 1.05, .65, s.wood || DARK, { kind: 'wood', gloss: .35, seg: 1 }); k.box(w / 2, 1.05, -2.1, w - 2, .06, .75, '#e7e0d2', { ...marble, seg: 1.5, bottom: true });
    for (let x = 1.4; x < w - 1; x += .5) k.cyl(x, 1.11, -2.05, .05, .06, .16 + r() * .1, pick(), { n: 7 });
    shelf(1.6); shelf(2.1); for (let x = .9; x < w - .7; x += .22) { k.cyl(x, 1.64, back, .045, .04, .2 + r() * .08, pick(), { n: 6 }); k.cyl(x, 2.14, back, .045, .04, .18 + r() * .1, pick(), { n: 6 }); }
    slots.forEach(x => { k.cyl(x, 0, -.8, .2, .2, .02, BRONZE, { n: 10 }); k.cyl(x, 0, -.8, .03, .03, .72, BRONZE, { n: 6, cap: false }); k.lathe(x, .72, -.8, [[0, 0], [.32, 0], [.32, .03], [0, .03]], s.wood || DARK, { n: 14 }); for (const q of [-.42, .42]) k.box(x + q, 0, -.85, .26, .46, .3, BRONZE, { seg: 2 }); });
  }
  if (t === 'food') { for (const y of [.6, 1.1, 1.6, 2.1]) { shelf(y); for (let x = .85; x < w - .7; x += .24) k.box(x, y + .04, back, .18, .14 + r() * .18, .16, pick(), { seg: 2 }); } slots.forEach(x => { plinth(k, x, -.65, .55, .7, s.f); for (let i = 0; i < 5; i++) k.box(x + (i % 3 - 1) * .16, .7 + (i > 2 ? .14 : 0), -.65, .14, .13, .14, pick(), { seg: 2 }); }); }
  if (t === 'bank') { for (const x of slots.length > 1 ? [slots[0], slots[slots.length - 1]] : slots) { k.box(x, 0, back + .1, .8, 1.75, .6, '#d9d9d6', { seg: 1.5, gloss: .3 }); face(k, x - .28, 1.05, x + .28, 1.45, back + .41, '#4aa3d8', { glow: .9 }); face(k, x - .35, 1.5, x + .35, 1.7, back + .41, s.f, { glow: .4 }); } }
}
const shopSeed = { n: 1 };
function shop(k, w, H, s) {
  const r = rng(++shopSeed.n), D = s.deep || 3.5, dw = s.dw = min(1.9, w * .34), G = 3.05, pil = s.pil || '#a5836c', wall = s.wall || '#efe6d6', trim = s.trim || BRASS, sg = { seg: 1.1 };
  for (const x of [.17, w - .17]) { k.box(x, 0, -.02, .34, H, .3, pil, { ...marble, seg: .9, scale: 1.2 }); k.box(x, 0, 0, .37, .16, .31, trim, metal); k.box(x, H - .22, 0, .38, .22, .33, CREAM, sg); }
  face(k, .34, 4.02, w - .34, H, 0, CREAM, { seg: .8 });
  k.box(w / 2, 3.12, -.06, w - .68, .9, .24, s.f || '#1d1b1a', { gloss: .35, seg: 1, bottom: true }); for (const y of [3.09, 4.0]) k.box(w / 2, y, -.05, w - .68, .035, .3, trim, metal);
  words(k, w / 2, 3.37, .068, .42, s.n, { max: w - 1.1, ink: s.ink || '#f4ead2', font: s.font, gap: s.gap ?? .1, glow: .9 });
  k.solid([0, 0], [w, 0], 0, 3);
  if (s.soon) {
    face(k, .34, 0, w - .34, 3.12, -.03, s.board || '#6b4a3a', { seg: 1 }); words(k, w / 2, 1.6, .0, .3, s.soon, { max: w - 1.4, ink: s.bink || '#e8d9b4', gap: .12, glow: s.bink ? 0 : .3 });
    face(k, .9, 1.5, w - .9, 1.515, 0, BRASS, { glow: .15 }); return;
  }
  const x0 = .34, x1 = w - .34, a = w / 2 - dw / 2, b = w / 2 + dw / 2;
  k.poly(k.rect(x0, -D, x1, 0), .012, true, s.floor || '#cdbfa8', { kind: s.carpet ? 'carpet' : 'marble', gloss: s.carpet ? 0 : .35, seg: 1.1 });
  k.poly(k.rect(x0, -D, x1, -.18), 3.1, false, '#f3efe6', { seg: 1.1 });
  k.quad([x0, 0, -D], [x1, 0, -D], [x1, 3.1, -D], [x0, 3.1, -D], wall, { seg: .9, kind: s.panel ? 'wood' : 'plaster' });
  k.quad([x0, 0, 0], [x0, 0, -D], [x0, 3.1, -D], [x0, 3.1, 0], wall, { seg: 1.1 }); k.quad([x1, 0, -D], [x1, 0, 0], [x1, 3.1, 0], [x1, 3.1, -D], wall, { seg: 1.1 });
  for (const z of [-.55, -2.4]) k.quad([x0 + .4, 3.085, z - .1], [x1 - .4, 3.085, z - .1], [x1 - .4, 3.085, z + .1], [x0 + .4, 3.085, z + .1], LAMP, { glow: 6, seg: 1.5, n: [0, -1, 0] });
  k.light(w / 2, 2.6, -1.4, { power: 26, r: .3 });
  for (const [p, q] of [[x0, a], [b, x1]]) { k.box((p + q) / 2, 0, -.05, q - p, .3, .16, pil, { ...marble, seg: 1.2 }); k.pane([p, .3, -.02], [q, .3, -.02], [q, G, -.02], [p, G, -.02], { op: .06 }); k.box((p + q) / 2, .3, -.03, q - p, .035, .07, trim, metal); }
  for (const x of [a, w / 2, b]) k.box(x, 0, -.02, x === w / 2 ? .05 : .07, G, .08, trim, metal);
  k.box(w / 2, 2.55, -.02, dw, .05, .08, trim, metal); k.pane([a, .02, -.02], [b, .02, -.02], [b, G, -.02], [a, G, -.02], { op: .08 });
  for (const q of [-.12, .12]) k.tube([w / 2 + q, .85, .06], [w / 2 + q, 1.45, .06], .016, trim, metal);
  goods(k, w, D, s, r);
}
function row(k, a, b, y, H, list) { along(k, a, b, y, L => { const sum = list.reduce((s, q) => s + (q.w || 1), 0); let x = 0; for (const q of list) { const w = L * (q.w || 1) / sum; k.at(x, 0, 0, 0, () => shop(k, w, H, q)); x += w; } }); }
function pier(k, a, b, y0, y1, o = {}) { k.wall(a, b, y0, y1, o.col || TAN, { ...marble, scale: 1.4, seg: .9, ...o }); }

const S = (n, t, o = {}) => ({ n, t, ...o });
const wear = (n, o) => S(n, 'wear', o), bags = (n, o) => S(n, 'bag', o), shoes = (n, o) => S(n, 'shoe', o), gems = (n, o) => S(n, 'gem', o);
const LEATHER = ['#5a3420', '#7b4a2a', '#1f1c1b', '#c9a987', '#7c1f24'], INK = { f: '#f1ece2', ink: '#1c1a19' }, SANS = { font: '500 {}px Arial' };
const SHOPS = {
  entryS: [S('SANTANDER', 'bank', { f: '#c8102e', ink: '#fff', ...SANS, gap: .04 }), S('HARBOR SWEETS', 'food', { f: '#1f3a5a', tones: ['#c2a35a', '#1f3a5a', '#ece7dc', '#8c2f2b'] })],
  hallN: [wear('JOHN VARVATOS', { f: '#201d1c', tones: ['#26262b', '#4a4038', '#6d6a66', '#8b7a62'], wood: '#5a4030' }), wear('AMI PARIS', { ...INK, ...SANS, dress: true })],
  hallS: [gems('TIFFANY & CO.', { f: '#7fcac3', ink: '#1b2423', wall: '#dff0ee', w: 1.2, trim: '#c3c9c7' }), S('TUMI', 'case', { f: '#1a1a1b', ink: '#fff', ...SANS, gap: .3, tones: ['#1c1d20', '#3a3d42', '#6a2027', '#28384a'] })],
  w1N: [wear('BURBERRY', { f: '#e9dfca', ink: '#1a1817', dress: true, tones: ['#c4a878', '#a98a5c', '#22222a', '#7d2a27'] }), shoes('CHRISTIAN LOUBOUTIN', { f: '#9d1420', wall: '#f4e2dc', tones: ['#1b1a1a', '#b3121f', '#dcb998', '#c7c2bb'] }), wear('CH CAROLINA HERRERA', { f: '#7e1b22', dress: true, tones: ['#f0ece6', '#b11f2c', '#17171a', '#e7c6b5'] })],
  w1S: [wear('BOSS', { f: '#141414', ink: '#fff', ...SANS, gap: .2, tones: ['#1e2025', '#3d4452', '#8d8f93', '#e8e6e1'] }), gems('BUCHERER 1888', { f: '#1d2f2a', wood: '#5b3a24' }), bags('TORY BURCH', { f: '#c4622d', ink: '#fff', tones: ['#c4622d', '#2f4d3b', '#e8dcc6', '#5a3420'] })],
  w2N: [bags('CELINE', { ...INK, gap: .2, tones: LEATHER }), bags('GUCCI', { f: '#1c3a2c', ink: '#e7cd8c', gap: .3, wall: '#e8d9b8', tones: ['#7c5a37', '#b69462', '#7c1f24', '#214232'], w: 1.3 }), gems('MONTBLANC', { f: '#151515', ink: '#fff' })],
  w2S: [wear('THOM BROWNE', { f: '#55585c', ink: '#fff', ...SANS, tones: ['#5f6368', '#8a8d92', '#2a2d33', '#e9e7e2'] }), wear('ALEXANDER McQUEEN', { f: '#101010', ink: '#fff', dress: true, tones: ['#141416', '#7c1f24', '#e6e2da'] }), S('LA MAISON DU CHOCOLAT', 'food', { f: '#3c2219', tones: ['#3c2219', '#6d4229', '#d9b98f', '#f0e7d8'] })],
  court1: [S('DIOR', 'bag', { f: '#eeeae3', ink: '#1b1b1c', gap: .25, tones: ['#2a3348', '#c8b9a6', '#1b1b1d', '#a9465b'] }), wear("SAKS FIFTH AVENUE MEN'S STORE", { f: '#111', ink: '#fff', gap: .04, tones: ['#20232a', '#3b4a63', '#8d8f93', '#d8cfc0'] }), bags('FENDI', { f: '#e4bd3a', ink: '#171512', gap: .25, tones: ['#8a5a2f', '#e4bd3a', '#2a211c', '#c9a987'] }), shoes('JIMMY CHOO', { f: '#d9c9bd', ink: '#241d1b', tones: ['#c9a24f', '#1b1a1a', '#d8b4a5', '#9a9aa2'] }), wear('SAINT LAURENT', { f: '#0d0d0d', ink: '#fff', ...SANS, wall: '#b9b7b4', dress: true, tones: ['#111113', '#2b2b30', '#d9d6d0'] }), shoes('FERRAGAMO', { f: '#a4262c', ink: '#fff', tones: ['#7b4a2a', '#1f1c1b', '#a4262c', '#c9a987'] })],
  e1N: [shoes('COURTSIDE KICKS', { f: '#15233f', ink: '#ffb52e', font: '800 {}px Arial', tones: ['#d8382e', '#f1f1ef', '#1d4fa0', '#222', '#f2b22c'] }), bags('LOEWE', { f: '#d8cfbf', ink: '#2b2420', gap: .25, tones: LEATHER }), S('DAVID YURMAN', 'gem', { f: '#2a2a2c', wood: '#3c332c' })],
  e1S: [S('DOLCE & GABBANA', 'wear', { f: '#0f0f10', soon: 'OPENING SOON' }), wear('MONCLER', { f: '#13294b', ink: '#fff', ...SANS, tones: ['#13294b', '#c8202e', '#17181b', '#eceae4'] }), gems('GRAND SEIKO', { f: '#1a2a3e', ink: '#fff' }), wear('WOLFORD', { f: '#231f20', ink: '#fff', ...SANS, dress: true, tones: ['#1b1a1c', '#4a2a2e', '#c9b3a6'] })],
  a1W: [bags('LOUIS VUITTON', { f: '#4a2c1b', ink: '#e8c983', w: 1.7, wall: '#e2c79c', tones: ['#6b4327', '#8a5d38', '#c9a06a', '#2a1b13'] }), S('APM MONACO', 'gem', { f: '#ecebe7', ink: '#17171a', ...SANS })],
  a1E: [shoes('GOLDEN GOOSE', { f: '#c8a24c', ink: '#201a10', tones: ['#f1f0ec', '#c8a24c', '#d5d1c9', '#8a3b34'] }), S('NEIMAN MARCUS', 'wear', { f: '#ded5c3', ink: '#2a2420', w: 1.7, soon: 'A NEW CHAPTER IS COMING', board: '#d9cfbd', bink: '#5a4632' })],
  a2W: [S('BALENCIAGA', 'bag', { f: '#0f0f10', ink: '#fff', ...SANS, wall: '#c8c8c6', tones: ['#151517', '#8c8d90', '#e5e3de'] }), gems('TAG HEUER', { f: '#1a1a1c', ink: '#fff', ...SANS }), S('BOGOSPLIT', 'wear', { ...INK, ...SANS })],
  a2E: [S('CAFFE NERO', 'cafe', { f: '#1b3b52', ink: '#fff', w: 1.3, wall: '#7a5a42', floor: '#8a6a4c', tones: ['#f1ece2', '#1b3b52', '#3a2418'] }), wear('ANN TAYLOR', { ...INK, dress: true, tones: ['#e9d9d2', '#33405c', '#17171a', '#b9545c'] })],
  a3W: [wear('TALBOTS', { f: '#a3202e', ink: '#fff', dress: true, tones: ['#a3202e', '#22304f', '#f0ece6', '#4d7a5b'] }), wear('SUITMEN', { f: '#20242c', ink: '#e5dcc7', ...SANS, tones: ['#22262f', '#494e59', '#7b7f88'] })],
  a3E: [wear('LOFT', { f: '#f0ede6', ink: '#24303a', ...SANS, gap: .3, dress: true }), S('GOATED COLLECTIBLES', 'food', { f: '#46226b', ink: '#ffd34d', font: '800 {}px Arial', gap: .03, tones: ['#ffd34d', '#46226b', '#d8382e', '#2a7fc0'] })],
  u1N: [wear('BANANA REPUBLIC', { f: '#e7e0d2', ink: '#201c18', dress: true }), wear("VICTORIA'S SECRET", { f: '#d982a2', ink: '#fff', wall: '#f7dfe7', dress: true, tones: ['#e08aa8', '#1b1a1c', '#f4e8ea', '#a62c4e'] }), wear('LUCKY BRAND', { f: '#2f4a3e', ink: '#eadfc9', tones: ['#33476b', '#5a6f96', '#7c2c2a', '#d9cdb7'] })],
  u1S: [wear('UNTUCKit', { f: '#22375a', ink: '#fff', ...SANS, gap: .04, tones: ['#7fa3cc', '#d9e3ee', '#22375a', '#b95a50'] }), S('THIRDLOVE', 'wear', { f: '#e6cfc4', ink: '#3a2a26', soon: 'COMING SOON', board: '#e9d9cf', bink: '#5a4632' }), S('HIVE & COLONY', 'wear', { f: '#1c2230', tones: ['#22262f', '#494e59', '#7d5b3a'] })],
  u2N: [wear('TOMMY BAHAMA', { f: '#e5d9c0', ink: '#1f4b57', tones: ['#e08b5a', '#3f8d92', '#f0ead9', '#7ba86a'] }), S('BOSTON BARKERY', 'food', { f: '#2e6fa3', ink: '#fff', tones: ['#d9a55a', '#2e6fa3', '#c4483a', '#efe7d8'] }), S('CURRENCY EXCHANGE', 'bank', { f: '#0f5a46', ink: '#fff', ...SANS, gap: .04 })],
  u2S: [wear('INSTYLE RUNWAY', { f: '#1b1a1c', dress: true, tones: ['#c4304f', '#e5c15c', '#1b1a1c', '#7f9ec6'] }), S("KIM'S FASHION DESIGN", 'wear', { f: '#6d2b3b', dress: true }), S('RELAXXA BODYWORK', 'food', { f: '#4f6a5c', ink: '#f1ece2', tones: ['#e9e2d2', '#4f6a5c', '#b99a6b'] })],
  court2: [wear('J.CREW', { ...INK, gap: .16, dress: true, tones: ['#22304f', '#c65b4d', '#efe9dd', '#6b8b6d'] }), S('BOSTON FAN STOP', 'wear', { f: '#0c2340', ink: '#fff', font: '800 {}px Arial', gap: .04, tones: ['#bd3039', '#0c2340', '#007a33', '#ffb81c', '#f1f1ef'] }), bags('COACH', { f: '#5a3420', ink: '#f1e3c8', gap: .2, tones: LEATHER }), S('LEGAL SEA FOODS', 'cafe', { f: '#17405a', ink: '#fff', wood: '#6a4328', wall: '#cfdadd', tones: ['#e9e4d8', '#17405a', '#c65b3b'] }), wear('MICHELE LOPRIORE', { f: '#efe9de', ink: '#2a2420', dress: true, tones: ['#f3efe8', '#c9a7a0', '#1b1a1c'] }), S('MALL OFFICE', 'wear', { f: '#3a332d', soon: 'SKY LOBBY  ·  OFFICE TOWERS 1 - 4' })],
  v1N: [S('QUEENIA', 'wear', { f: '#7d5b8c', ink: '#fff', dress: true, tones: ['#7d5b8c', '#e2c8d8', '#1b1a1c'] }), S('COPLEY PLACE', 'wear', { f: '#3a332d', soon: 'NEW STORES ARE COMING' })],
};

function floorBand(k, x0, x1, y, holes = []) {
  const f = (a, b, c, d, col, o = {}) => k.poly(k.rect(a, b, c, d), y, true, col, { ...marble, seg: .8, scale: 1, ...o }), w = holes[0];
  for (const s of [-1, 1]) { const q = z => s < 0 ? [z, 0] : z; const zz = (a, b) => s < 0 ? [-b, -a] : [a, b]; for (const [a, b, col] of [[4.6, 5, DARK], [4.25, 4.6, TAN]]) { const [p, r] = zz(a, b); f(x0, p, x1, r, col, { scale: .8 }); } }
  const n = max(1, Math.round((x1 - x0) / 5.8)), L = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * L, b = a + L, m = .3;
    for (const [p, q, col] of [[a, a + m, DARK], [a + m, a + 2 * m, TAN], [a + 2 * m, b, i % 2 ? '#b3876e' : '#a97b63']]) {
      if (!w || q <= w[0] + .001 || p >= w[2] - .001) f(p, -4.25, q, 4.25, col);
      else { const l = max(p, w[0]), r = min(q, w[2]); if (l > p) f(p, -4.25, l, 4.25, col); if (r < q) f(r, -4.25, q, 4.25, col); f(l, -4.25, r, w[1], col); f(l, w[3], r, 4.25, col); }
    }
  }
}
const EDGE = [[0, -.95], [.05, -.95], [.05, -.72], [.02, -.66], [.02, -.24], [.09, -.14], [.09, 0], [0, 0]];
function wellRing(k, ring, o = {}) {
  k.sweep(ring, L2, EDGE, PALE, { closed: true, seg: 1 });
  k.sweep(ring, C1 + .42, [[.022, 0], [.05, 0], [.05, .045], [.022, .045]], LAMP, { closed: true, seg: 2, glow: 1.6 });
}
const glassRail = (k, a, b, y = L2, o = {}) => { k.rail([[a[0], y, a[1]], [b[0], y, b[1]]], { style: 'glass', top: BRASS, h: 1.07, op: .1, ...o }); const L = hypot(b[0] - a[0], b[1] - a[1]), n = max(1, Math.round(L / 1.5)); for (let i = 0; i <= n; i++) { const t = i / n; k.box(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t, .05, 1.06, .05, BRASS, metal); } };

function run(k, x0, x1, N1, S1, N2, S2, o = {}) {
  const w = [x0 + 2.4, -1.75, x1 - 2.4, 1.75], ring = k.rect(...w), a = o.a ?? x0, b = o.b ?? x1;
  floorBand(k, x0, x1, L1); k.floor(k.rect(x0, -5, x1, 5), L1);
  floorBand(k, x0, x1, L2, [w]); k.floor(k.rect(x0, -5, x1, 5), L2, [ring]);
  k.ceiling(k.rect(x0, -5, x1, 5), C1, PALE, { holes: [ring], seg: .9 });
  for (let x = x0 + 1.4; x < x1 - .5; x += 2.4) for (const z of [-3.4, 3.4]) { spot(k, x, C1, z); spot(k, x, C2, z); }
  for (let x = x0 + 3; x < x1 - 1; x += 5) for (const z of [-3.4, 3.4]) { k.light(x, C1 - .5, z, { power: 34 }); k.light(x, C2 - .6, z, { power: 38 }); }
  wellRing(k, ring);
  for (const [p, q] of [[0, 1], [1, 2], [2, 3], [3, 0]]) glassRail(k, ring[p], ring[q]);
  for (const s of [-1, 1]) k.ceiling(s < 0 ? k.rect(x0, -5, x1, -2) : k.rect(x0, 2, x1, 5), C2, PALE, { seg: .9 });
  k.vault([x0, 0], [x1, 0], 4, C2, 1.5, '#f4eee0', { n: 12, seg: 1 });
  for (const s of [-1, 1]) k.quad([x0, C2 - .02, s * 2.02], [x1, C2 - .02, s * 2.02], [x1, C2 + .16, s * 1.9], [x0, C2 + .16, s * 1.9], LAMP, { glow: 3.2, seg: 1.5, toward: [(x0 + x1) / 2, C2 + .3, 0] });
  for (let x = x0; x <= x1 + .01; x += (x1 - x0) / 4) for (let i = 0; i < 10; i++) { const p = i / 10 * PI, q = (i + 1) / 10 * PI; k.tube([min(x1 - .06, max(x0 + .06, x)), C2 + sin(p) * 1.46, -cos(p) * 1.96], [min(x1 - .06, max(x0 + .06, x)), C2 + sin(q) * 1.46, -cos(q) * 1.96], .05, BRASS, { n: 4, ...metal }); }
  for (const [x, s] of [[x0, 1], [x1, -1]]) if ((o.ends || '').includes(s > 0 ? 'a' : 'b')) for (let i = 0; i < 12; i++) { const p = i / 12 * PI, q = (i + 1) / 12 * PI, z0 = -cos(p) * 2.02, z1 = -cos(q) * 2.02; k.quad([x, C2 - .02, z0], [x, C2 - .02, z1], [x, C2 + sin(q) * 1.5, z1], [x, C2 + sin(p) * 1.5, z0], '#f4eee0', { n: [s, 0, 0], seg: 1 }); }
  if (N1) row(k, [a, -5], [b, -5], L1, C1 - L1, N1); if (S1) row(k, [b, 5], [a, 5], L1, C1 - L1, S1);
  if (N2) row(k, [a, -5], [b, -5], L2, C2 - L2, N2); if (S2) row(k, [b, 5], [a, 5], L2, C2 - L2, S2);
  const m = (x0 + x1) / 2;
  if (o.bed !== false) { bed(k, m, L1, 0, 4.2, 1.5, Math.round(m) + 40); for (const s of [-1, 1]) bench(k, m + s * 3.7, L1, 0, PI / 2, 1.5); }
  for (const x of [x0 + 1.2, x1 - 1.2]) palm(k, x, L2, x < m ? -1.4 : 1.4, 2.5, x + 90);
}

function escalator(k, a, b, y0, y1, w = 1.05) {
  const L = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], P = (s, t, y) => [a[0] + u[0] * s + n[0] * t, y, a[1] + u[1] * s + n[1] * t], h = w / 2, at = s => y0 + (y1 - y0) * max(0, min(1, s / L));
  k.stairs(a, b, w, y0, y1, '#7d8083', { n: Math.round((y1 - y0) / .2), open: true, under: .55, kind: 'treads', gloss: .4, riser: '#4c4f52', side: '#8d8f90', seg: 3 });
  for (const s of [-1, 1]) {
    const t = s * (h + .09), e = [-.75, 0, L, L + .75];
    for (let i = 0; i < 3; i++) {
      const p = e[i], q = e[i + 1], yp = at(p), yq = at(q);
      const A = P(p, t, yp), B = P(q, t, yq); k.pane([A[0], A[1] + .28, A[2]], [B[0], B[1] + .28, B[2]], [B[0], B[1] + .95, B[2]], [A[0], A[1] + .95, A[2]], { op: .12 });
      k.tube([A[0], A[1] + .98, A[2]], [B[0], B[1] + .98, B[2]], .045, '#1c1c1d', { n: 6, gloss: .4 });
      for (const v of [-.1, .1]) { const C = P(p, t + v, yp), D = P(q, t + v, yq), dn = p < 0 || p >= L ? 0 : -.5; k.quad([C[0], C[1] + dn, C[2]], [D[0], D[1] + dn, D[2]], [D[0], D[1] + .3, D[2]], [C[0], C[1] + .3, C[2]], '#b9a47c', { ...metal, seg: 2, n: [n[0] * Math.sign(v), 0, n[1] * Math.sign(v)] }); }
      const C = P(p, t - .1, yp + .3), D = P(q, t - .1, yq + .3), E = P(q, t + .1, yq + .3), F = P(p, t + .1, yp + .3); k.quad(C, D, E, F, BRASS, { ...metal, toward: [C[0], C[1] + 5, C[2]] });
      k.solid([A[0], A[2]], [B[0], B[2]], min(yp, yq) - .1, max(yp, yq) + 1);
    }
    for (const q of [-.75, L + .75]) { const C = P(q, t, at(q)); k.lathe(C[0], C[1], C[2], [[.05, .28], [.05, .98]], '#1c1c1d', { n: 6 }); }
  }
}
function hang(k, x, y, z, rot, w, lines, o = {}) {
  k.at(x, y, z, rot, () => {
    const h = lines.length * .3 + .14; for (const s of [-1, 1]) k.tube([s * (w / 2 - .15), h, 0], [s * (w / 2 - .15), h + (o.drop || .5), 0], .012, BRASS, metal);
    k.box(0, 0, 0, w, h, .1, BRONZE, { bottom: true, gloss: .4, seg: 2 });
    lines.forEach((t, i) => { const yy = h - .3 * (i + 1) - .02; words(k, 0, yy, .058, .24, t, { max: w - .2, ...SANS, gap: 0, glow: .9, ink: '#f7ecd2' }); if (!o.one) words(k, 0, yy, -.058, .24, (o.rear || lines)[i], { max: w - .2, ...SANS, gap: 0, glow: .9, ink: '#f7ecd2', back: true }); });
  });
}
function totem(k, x, y, z, rot) {
  k.at(x, y, z, rot, () => {
    k.box(0, 0, 0, .95, .12, .35, BRASS, metal); k.box(0, .12, 0, .85, 1.95, .2, BRONZE, { gloss: .4, seg: 1 }); k.block(-.45, -.18, .45, .18, 0, 2);
    const draw = (g, w, h) => { g.fillStyle = '#f5efe2'; g.fillRect(0, 0, w, h); g.fillStyle = '#4b2f24'; g.fillRect(0, 0, w, 54); g.fillStyle = '#f2dcae'; g.font = '600 30px Georgia'; g.textAlign = 'center'; g.fillText('COPLEY PLACE', w / 2, 38); g.strokeStyle = '#b98f78'; g.lineWidth = 26; g.lineJoin = 'round'; g.beginPath(); g.moveTo(40, 190); g.lineTo(80, 178); g.lineTo(255, 214); g.lineTo(286, 96); g.stroke(); g.fillStyle = '#b98f78'; g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(166 + cos(i * PI / 4 + .4) * 34, 196 + sin(i * PI / 4 + .4) * 34); g.fill(); g.fillStyle = '#c8102e'; g.beginPath(); g.arc(150, 194, 7, 0, 7); g.fill(); g.fillStyle = '#2a211c'; g.font = '15px Arial'; g.textAlign = 'left'; ['Prudential Center: skybridge, west', 'Center Court: octagon, both levels', 'Westin: bridge, Level 1, north', 'Huntington Avenue: lower hall'].forEach((t, i) => g.fillText(t, 24, 286 + i * 24)); };
    for (const s of [1, -1]) k.sign([-s * .37, .45, s * .106], [s * .37, .45, s * .106], [s * .37, 1.98, s * .106], [-s * .37, 1.98, s * .106], [320, 660 * .62], draw, { glow: .55 });
  });
}
function posterBox(k, x, y, z, rot, w, h, draw) { k.at(x, y, z, rot, () => { k.box(0, 0, -.04, w + .12, h + .12, .08, BRONZE, { seg: 2, bottom: true }); k.sign([-w / 2, .06, .006], [w / 2, .06, .006], [w / 2, h + .06, .006], [-w / 2, h + .06, .006], [Math.round(w * 220), Math.round(h * 220)], draw, { glow: .75 }); }); }
const skylinePoster = (a, b, c, title, line) => (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, a); s.addColorStop(.7, b); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = c;
  for (const [x, t, q] of [[.06, .42, .1], [.17, .52, .08], [.27, .2, .13], [.42, .46, .1], [.54, .14, .09], [.65, .4, .12], [.79, .5, .14]]) g.fillRect(x * w, t * h, q * w, h * (.74 - t));
  g.fillStyle = '#f7efdf'; g.fillRect(0, h * .74, w, h * .26); g.fillStyle = '#2a211c'; g.textAlign = 'center'; const f = min(w, h * .66); g.font = `600 ${Math.round(f * .115)}px Georgia`; g.fillText(title, w / 2, h * .85, w * .9); g.font = `${Math.round(f * .07)}px Arial`; g.fillText(line, w / 2, h * .93, w * .9);
};

function bridge(k) {
  const F = L1, tube = { n: 8, seg: 3, gloss: .3 }, dark = { gloss: .4, kind: 'metal', seg: 3 }, cuts = [.4, PODS[0] - 3.7, PODS[0] + 3.7, PODS[1] - 3.7, PODS[1] + 3.7];
  const tile = { kind: 'tiles', scale: .6, gloss: .35, seg: .8 };
  const beam = (a, b, t, col = BRONZE, o = dark) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = hypot(...d); if (Math.abs(d[1]) > L * .98) k.box(a[0], min(a[1], b[1]), a[2], t, L, t, col, o); else k.tube(a, b, t * .56, col, { ...o, n: 4 }); };
  k.floor([[-.1, -1.9], [.5, -1.9], [.5, 1.9], [-.1, 1.9]], F);
  [[0, cuts[0], d => cuts[1], 'bridge-a'], [1, cuts[2], d => cuts[3], 'bridge-b'], [2, cuts[4], bridgeEnd, 'bridge-c']].forEach(([i, s0, end, name]) => k.room(name, () => {
    const ring = w => [[s0, -w], [end(-w), -w], [end(w), w], [s0, w]];
    k.ground(ring(HALF - .5), F, '#b9aea0', tile); for (const s of [-1, 1]) k.poly(s < 0 ? [[s0, -HALF], [end(-HALF), -HALF], [end(-1.7), -1.7], [s0, -1.7]] : [[s0, 1.7], [end(1.7), 1.7], [end(HALF), HALF], [s0, HALF]], F, true, '#6f5a4b', tile);
    k.ceiling([[s0, -TOPW], [end(-TOPW), -TOPW], [end(TOPW), TOPW], [s0, TOPW]], RIDGE, '#dcd6c8', { seg: 1 });
    for (const d of [-.7, .7]) k.quad([s0 + .4, RIDGE - .03, d - .07], [end(d) - .4, RIDGE - .03, d - .07], [end(d) - .4, RIDGE - .03, d + .07], [s0 + .4, RIDGE - .03, d + .07], LAMP, { glow: 2.2, seg: 2, n: [0, -1, 0] });
    for (let s = s0 + 2; s < end(0) - 1; s += 4.5) k.light(s, RIDGE - .3, 0, { power: 22 });
    for (const w of [-1, 1]) {
      const e = end(w * HALF), L = e - s0, n = max(1, Math.round(L / 2.9)), st = L / n, z = w * HALF, zi = w * (HALF - .24), up = (s, d, y) => [s, y, w * d];
      k.pane([s0, F, z], [e, F, z], [e, EAVE, z], [s0, EAVE, z], { op: .06 }); k.pane([s0, EAVE, z], [e, EAVE, z], [e, RIDGE, w * TOPW], [s0, RIDGE, w * TOPW], { op: .1 });
      for (const [y, t] of [[F + .05, .14], [F + .92, .07], [EAVE, .17]]) beam([s0, y, z], [e, y, z], t); beam([s0, RIDGE, w * TOPW], [e, RIDGE, w * TOPW], .12);
      k.quad([s0, F - .7, z + w * .12], [e, F - .7, z + w * .12], [e, F, z + w * .12], [s0, F, z + w * .12], '#b9b6ac', { kind: 'sky', glow: .4, seg: 9, n: [0, 0, w] });
      k.tube([s0, F + 1.02, w * 1.82], [e - (w < 0 ? .1 : 0), F + 1.02, w * 1.82], .03, BRONZE, { ...dark, n: 6 }); k.solid([s0, w * 1.84], [e, w * 1.84], F, EAVE);
      for (const y of [F + .12, EAVE - .12]) k.tube([s0, y, zi], [e, y, zi], .065, WHITE, tube);
      for (let j = 0; j <= n; j++) {
        const s = s0 + st * j; beam([s, F, z], [s, EAVE, z], .13); beam(up(s, HALF, EAVE), up(s, TOPW, RIDGE), .1); k.tube([s, F, zi], [s, EAVE, zi], .05, WHITE, tube); k.box(s, F, w * 1.82, .05, 1.02, .05, BRONZE, dark);
        if (j === n) break;
        beam(up(s + st / 2, HALF, EAVE), up(s + st / 2, TOPW, RIDGE), .06); const [y0, y1] = j % 2 ? [EAVE - .12, F + .12] : [F + .12, EAVE - .12]; k.tube([s, y0, zi], [s + st, y1, zi], .075, WHITE, tube);
      }
    }
  }));
  PODS.forEach((c, i) => k.room('pod-' + 'ab'[i], () => {
    const ring = f => [[-3.7, -HALF], [-2.6, -3.55], [2.6, -3.55], [3.7, -HALF], [3.7, HALF], [2.6, 3.55], [-2.6, 3.55], [-3.7, HALF]].map(([s, d]) => [c + s * f, d * f]), O = ring(1), I = ring(.2), H = 9, Y = 12.3;
    k.poly(O, F, true, '#6f5a4b', { ...tile, holes: [ring(.82)] }); k.poly(ring(.82), F, true, '#b9aea0', { ...tile, holes: [ring(.42)] }); k.poly(ring(.42), F, true, ROSE, { ...marble, seg: .8 }); k.floor(O, F);
    O.forEach((p, j) => {
      const q = O[(j + 1) % 8], a = I[j], b = I[(j + 1) % 8], open = j === 3 || j === 7, lo = open ? EAVE : F, P = (v, y) => [v[0], y, v[1]], N = [(p[0] + q[0]) / 2 - c, (p[1] + q[1]) / 2];
      k.pane(P(p, lo), P(q, lo), P(q, H), P(p, H), { op: .06 }); k.pane(P(p, H), P(q, H), P(b, Y), P(a, Y), { op: .1 });
      beam(P(p, F), P(p, H), .18); beam(P(p, H), P(q, H), .2); beam(P(p, H), P(a, Y), .14);
      const mid = t => [p, q].map((v, z) => { const g = z ? b : a; return [v[0] + (g[0] - v[0]) * t, H + (Y - H) * t, v[1] + (g[1] - v[1]) * t]; }); beam(...mid(.36), .07); beam(...mid(.7), .07); beam(P(a, Y), P(b, Y), .12);
      k.tube([c + (p[0] - c) * .94, H - .25, p[1] * .94], [c + (p[0] - c) * .1, H + .55, p[1] * .1], .055, WHITE, tube);
      if (open) return beam(P(p, EAVE), P(q, EAVE), .14);
      const l = hypot(...N), n = [N[0] / l, 0, N[1] / l]; k.quad(P(p, F - .7), P(q, F - .7), P(q, F), P(p, F), '#b9b6ac', { kind: 'sky', glow: .4, seg: 9, n });
      beam(P(p, F + .05), P(q, F + .05), .14); beam(P(p, F + .92), P(q, F + .92), .07); beam(P(p, EAVE), P(q, EAVE), .08); k.solid(p.map((v, z) => z ? v * .93 : c + (v - c) * .95), q.map((v, z) => z ? v * .93 : c + (v - c) * .95), F, H);
      if (Math.abs(p[0] - q[0]) > 3) for (const t of [1 / 3, 2 / 3]) { const e = [p[0] + (q[0] - p[0]) * t, p[1]], g = [a[0] + (b[0] - a[0]) * t, a[1]]; beam(P(e, F), P(e, H), .09); beam(P(e, H), P(g, Y), .06); }
    });
    k.sphere(c, H + .55, 0, .3, WHITE, { n: 12 }); k.cyl(c, H + .12, 0, .24, .24, .12, BRONZE, { n: 16, cap: false }); spot(k, c, H + .13, 0, .22, 5);
    k.light(c, H - .2, 0, { power: 70 });
    const turn = atan2(1.35, 1.1), art = [skylinePoster('#f0a35e', '#f7d9a4', '#5b3a4a', 'COPLEY PLACE', 'Level 1 and Level 2'), skylinePoster('#24406b', '#8fb2d6', '#132238', 'PRUDENTIAL CENTER', 'Shops and arcades')];
    posterBox(k, c - 3.02, F + .35, -2.76, -turn, 1.1, 1.75, art[i]); posterBox(k, c + 3.02, F + .35, 2.76, PI - turn, 1.1, 1.75, art[1 - i]);
    k.box(c, 0, 0, 2.8, F - .7, 1.8, '#8f8a80', { kind: 'sky', glow: .3, seg: 9 });
  }));
  k.room('bridge-b', () => { hang(k, 38.6, EAVE - .15, 0, PI / 2, 3, ['COPLEY PLACE  ·  WESTIN  ·  MARRIOTT'], { rear: ['PRUDENTIAL CENTER  ·  BOYLSTON STREET'], drop: .7 }); k.quad([-2, 14.5, -7], [78, 14.5, -7], [78, 14.5, 7], [-2, 14.5, 7], '#ffffff', { kind: 'sky', glow: .75, seg: 14, n: [0, 1, 0] }); });
}

function hall(k) {
  const H = 9.35, N = MOUTH_N, M = MOUTH_S, G = [N[0] + 8.2, N[1] - 8.2], Z0 = G[1], Z1 = 2.8, R = [N, G, [-24, Z0], [-24, Z1], [-50, Z1], [-50 - (M[1] - Z1), M[1]], M];
  k.room('entry', () => {
    k.ground(R, L1, '#c8ae93', { ...marble, seg: .7, scale: 1.2 }); k.ceiling(R, H, PALE, { seg: .8 });
    along(k, N, G, L1, L => {
      k.pane([0, .3, 0], [L, .3, 0], [L, 3.6, 0], [0, 3.6, 0], { op: .05 }); k.box(L / 2, 0, 0, L, .3, .2, ROSE, { ...marble }); k.box(L / 2, 3.42, 0, L, .18, .16, BRONZE, { ...metal, bottom: true }); k.solid([0, .12], [L, .12], 0, 3.6);
      const n = 7; for (let i = 0; i <= n; i++) k.box(L * i / n, .3, 0, .09, 3.2, .12, BRONZE, metal); for (const y of [1.2, 2.4]) k.box(L / 2, y, 0, L, .06, .09, BRONZE, { ...metal, bottom: true });
    });
    const eN = -28.9, eM = -24.7;
    k.wall([G[0], Z0], [-24, Z0], L1, H, TAN, { ...marble, scale: 1.3, seg: .7, holes: [{ s: (eN + eM) / 2 - G[0], w: eM - eN, y0: L1, y1: H - .45, deep: .3, trim: { col: BRASS, w: .1, ...metal } }] });
    k.wall([-24, Z1], [-50, Z1], H - .01, H, TAN, { solid: false });
    row(k, [-25, Z1], [-41, Z1], L1, H - L1 - .001, SHOPS.entryS.map(s => ({ ...s, deep: 2.6 })));
    pier(k, [-24, Z1], [-25, Z1], L1, H); pier(k, [-41, Z1], [-50, Z1], L1, H);
    pier(k, [-50, Z1], R[5], L1, H);
    const w = M[0], e = R[5][0], mid = (w + e) / 2;
    k.wall(R[5], M, L1, H, TAN, { ...marble, scale: 1.3, seg: .7, holes: [{ s: (e - w) / 2, w: 4, y0: L1, y1: 8.3, deep: .25, shut: true, trim: { col: BRASS, w: .12, ...metal } }] });
    k.at(mid, L1, M[1] + .2, PI, () => { face(k, -2.6, -.05, 2.6, 2.9, -.27, '#d9b98c', { glow: .4, seg: 1 }); k.box(0, 0, -.15, 4, .03, .3, ROSE, marble); for (const x of [-2, -1, 0, 1, 2]) k.box(x, 0, -.02, .07, 2.55, .08, BRASS, metal); k.box(0, 2.1, -.02, 4, .06, .08, BRASS, metal); k.pane([-2, 0, -.02], [2, 0, -.02], [2, 2.55, -.02], [-2, 2.55, -.02], { op: .12, tint: '#6d5f4c' }); for (const x of [-1.1, -.9, .9, 1.1]) k.tube([x, .9, .08], [x, 1.5, .08], .018, BRASS, metal); words(k, 0, 2.75, .24, .34, 'BOSTON MARRIOTT COPLEY PLACE', { max: 5.2, ink: '#6d4a1e', gap: .05, glow: .12 }); });
    for (const s of [[-46, -.4], [-38, -.4], [-30, -.4], [-56, .8], [-60, 5]]) { k.lathe(s[0], H - .3, s[1], [[0, 0], [.55, .1], [.62, .28], [0, .3]], LAMP, { n: 16, glow: 1.6 }); k.lathe(s[0], H - .06, s[1], [[.64, 0], [.68, .02], [.68, .06]], BRASS, { n: 16, ...metal }); k.light(s[0], H - .6, s[1], { power: 80 }); }
    for (let x = G[0] + 3; x < eN - 1; x += 4.6) face(k, x - .03, L1, x + .03, H, Z0 + .012, BRASS, metal);
    k.at(-46, 0, Z0 + .03, 0, () => { const g = (t, x) => words(k, x, 7.2, 0, .5, t, { ink: '#8a6426', gap: .16, glow: .12 }); g('COPLEY PLACE', 0); });
    posterBox(k, -34.5, L1 + .6, Z0 + .06, 0, 1.4, 2.1, skylinePoster('#c4483a', '#f0b27a', '#3a2030', 'CENTER COURT', 'Up the escalators')); posterBox(k, -45.6, L1 + .55, Z1 - .06, PI, 1.4, 2.1, skylinePoster('#2f6f74', '#bfe0d8', '#17383c', 'BACK BAY', 'Shops on two levels'));
    palm(k, G[0] + 1.4, L1, Z0 + 1.1, 2.6, 5); palm(k, -48.7, L1, Z1 - .8, 2.4, 6); bench(k, -39.5, L1, Z0 + .6, 0); totem(k, -52, L1, 2.2, -PI / 4);
    hang(k, -33, 8.3, -.4, PI / 2, 3.2, ['CENTER COURT  ·  WESTIN', 'HUNTINGTON AVENUE  EXIT'], { rear: ['PRUDENTIAL CENTER', 'SKYBRIDGE  ·  MARRIOTT'], drop: .3 });
    k.at(-70, 13.2, -6, PI / 4, () => k.quad([2, 0, -8], [14, 0, -8], [14, 0, 5], [2, 0, 5], '#fff', { kind: 'sky', glow: .9, seg: 14, n: [0, 1, 0] }));
  });
  k.room('street-lobby', () => {
    const T = 4.3, A0 = [-35, -23.45], B = [-25, -33.45], R0 = [A0, B, [-19.5, -33.45], [-19.5, -13], [-35, -13]];
    k.ground(R0, ST, '#c8ae93', { ...marble, seg: .7, scale: 1.2 }); k.ceiling(R0, T, PALE, { seg: .8 });
    along(k, A0, B, ST, L => {
      const n = 8; for (let i = 0; i < n; i++) for (const [y0, y1] of [[.08, 2.6], [2.66, T - ST]]) k.quad([L * i / n + .05, y0, -.05], [L * (i + 1) / n - .05, y0, -.05], [L * (i + 1) / n - .05, y1, -.05], [L * i / n + .05, y1, -.05], '#dfe9f2', { kind: 'sky', glow: .9, seg: 1.2 });
      for (let i = 0; i <= n; i++) k.box(L * i / n, 0, 0, .1, T - ST, .14, BRONZE, metal); k.box(L / 2, 2.58, 0, L, .1, .16, BRONZE, { ...metal, bottom: true }); k.box(L / 2, 0, 0, L, .08, .12, BRONZE, metal);
      k.solid([0, .1], [L, .1], 0, 4); for (const i of [3, 4]) for (const q of [.88, 1.02]) k.tube([L / n * (i + (i === 3 ? q - .02 : 1 - q + .02)), .85, .1], [L / n * (i + (i === 3 ? q - .02 : 1 - q + .02)), 1.6, .1], .018, BRASS, metal);
      k.quad([L / 2 - 2.4, .012, .5], [L / 2 - 2.4, .012, 3.2], [L / 2 + 2.4, .012, 3.2], [L / 2 + 2.4, .012, .5], '#4a423b', { kind: 'carpet', n: [0, 1, 0] });
      words(k, L / 2, 3.1, .09, .4, 'HUNTINGTON AVENUE', { ink: '#3a2a1e', gap: .1, glow: .1 }); k.door('copley', L / 2, 0, .85, PI);
    });
    k.wall(B, [-19.5, -33.45], ST, T, CREAM, { ...marble, scale: 1.3 }); k.wall([-19.5, -33.45], [-19.5, -13], ST, T, CREAM, { ...marble, scale: 1.3 });
    k.wall([-19.5, -13], [-35, -13], ST, T, CREAM, { ...marble, scale: 1.3, holes: [{ s: 7.3, w: 4.2, y0: ST, y1: T, deep: .01 }] }); k.wall([-35, -13], A0, ST, T, CREAM, { ...marble, scale: 1.3 });
    const x0 = -28.9, x1 = -24.7, Z = Z0;
    for (const [x, a, b] of [[x0, Z, -13], [x1, -13, Z]]) { const n = 5; for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n, y = z => T + (H - .45 - T) * (z + 13) / (Z + 13); k.quad([x, ST, p], [x, ST, q], [x, y(q), q], [x, y(p), p], TAN, { ...marble, seg: 1, n: [x < -27 ? 1 : -1, 0, 0] }); } k.solid([x, -13], [x, Z], ST, H); }
    k.quad([x0, T, -13], [x1, T, -13], [x1, H - .45, Z], [x0, H - .45, Z], PALE, { seg: 1, toward: [-27, 0, -13] });
    for (const z of [-11, -7.5]) { const y = T + (H - .45 - T) * (z + 13) / (Z + 13) - .06; k.quad([-28, y - .1, z - .12], [-25.6, y - .1, z - .12], [-25.6, y, z + .12], [-28, y, z + .12], LAMP, { glow: 5, toward: [-27, 0, z] }); k.light(-26.8, y - .4, z, { power: 28 }); }
    k.quad([x0, ST, Z], [x1, ST, Z], [x1, L1, Z], [x0, L1, Z], TAN, { ...marble, seg: 1, toward: [-27, 2, -14] }); k.poly(k.rect(x0, Math.min(-13, Z), x1, Math.max(-13, Z)), ST, true, '#c8ae93', { ...marble, seg: 1 });
    escalator(k, [-27.85, -14.2], [-27.85, Z], ST, L1); escalator(k, [-25.75, -14.2], [-25.75, Z], ST, L1);
    k.quad([-27.1, ST, -14.2], [-26.5, ST, -14.2], [-26.5, L1, Z], [-27.1, L1, Z], ROSE, { ...marble, toward: [-27, 50, -14] });
    for (const [x, z] of [[-31, -17], [-23, -17], [-23, -27], [-29, -24]]) { k.lathe(x, T - .3, z, [[0, 0], [.55, .1], [.62, .28], [0, .3]], LAMP, { n: 16, glow: 1.6 }); k.light(x, T - .7, z, { power: 85 }); }
    hang(k, -26.8, 3.35, -15.5, PI, 4, ['PRUDENTIAL CENTER  ·  CENTER COURT'], { one: true, drop: .45 });
    palm(k, -33.6, ST, -14.3, 2.6, 8); palm(k, -20.8, ST, -14.3, 2.6, 9); bed(k, -20.8, ST, -23, 1.3, 5, 9); bench(k, -34, ST, -18.5, PI / 2); totem(k, -31, ST, -15.2, PI * .8);
  });
  k.room('escalators', () => {
    const X0 = -24, D = -5.4, U = -18.2;
    floorBand(k, X0, 0, L1); k.floor(k.rect(X0, -5, 0, 5), L1); floorBand(k, D, 0, L2); k.floor(k.rect(D, -5, 0, 5), L2);
    k.ceiling(k.rect(D, -5, 0, 5), C1, PALE, { seg: .9 }); k.ceiling(k.rect(X0, -5, 0, 5), C2 + .8, PALE, { seg: 1 });
    k.wall([X0, 5], [X0, -5], L1, C2 + .8, TAN, { ...marble, scale: 1.4, seg: .8, holes: [{ s: 5 - (Z0 + Z1) / 2, w: Z1 - Z0, y0: L1, y1: H, deep: .01 }] });
    k.at(X0 + .03, 0, 0, PI / 2, () => { words(k, 0, 12.2, 0, 1.1, 'COPLEY PLACE', { ink: '#8a6426', gap: .14, glow: .2 }); face(k, -4.6, 9.8, 4.6, 9.86, 0, BRASS, metal); face(k, -4.6, 14.6, 4.6, 14.66, 0, BRASS, metal); });
    row(k, [-23.6, -5], [-.4, -5], L1, C1 - L1, SHOPS.hallN); row(k, [-.4, 5], [-23.6, 5], L1, C1 - L1, SHOPS.hallS);
    for (const s of [-1, 1]) {
      for (const [x, y] of [[-23.8, L1], [-.2, L1]]) { const a = [x - .2, s * 5], b = [x + .2, s * 5]; s < 0 ? pier(k, a, b, y, C2 + .8) : pier(k, b, a, y, C2 + .8); }
      const a = [-23.6, s * 5], b = [-.4, s * 5]; pier(k, ...(s < 0 ? [a, b] : [b, a]), C1, C2 + .8, { col: CREAM, kind: 'plaster' });
      for (const y of [C1 + .05, C2 - .1]) k.sweep(s < 0 ? [a, b] : [b, a], y + .1, [[0, -.12], [.07, -.12], [.07, 0], [0, 0]], BRASS, { ...metal });
      for (let x = -21.7; x < -1; x += 3.9) k.at(x, 0, s * 4.98, s < 0 ? 0 : PI, () => { face(k, -1.45, 11.3, 1.45, 15.5, .01, ROSE, { ...marble, seg: .9 }); for (const q of [-1.45, 1.45]) face(k, q - .025, 11.3, q + .025, 15.5, .016, BRASS, metal); k.sphere(0, 14, .22, .17, LAMP, { glow: 4, n: 10 }); k.tube([0, 14, .02], [0, 13.75, .22], .02, BRASS, metal); });
    }
    for (let x = -21; x < 0; x += 4.2) for (const z of [-3, 0, 3]) spot(k, x, C2 + .8, z, .16, 8); for (const x of [-20, -13, -6]) k.light(x, C2, 0, { power: 150 }); for (const x of [-4, -1.4]) for (const z of [-3.4, 3.4]) { spot(k, x, C1, z); k.light(x, C1 - .5, z, { power: 26 }); }
    escalator(k, [U, -.72], [D, -.72], L1, L2); escalator(k, [U, .72], [D, .72], L1, L2);
    k.quad([0, C2 - .02, -5], [0, C2 - .02, 5], [0, C2 + .8, 5], [0, C2 + .8, -5], PALE, { n: [-1, 0, 0] });
    k.sweep([[D, 5], [D, -5]], L2, EDGE, PALE, { seg: 1 }); glassRail(k, [D, -5], [D, -1.45]); glassRail(k, [D, 1.45], [D, 5]);
    k.at(D - 2, L1, 0, PI / 2, () => { face(k, -1.4, 0, 1.4, 3.9, 0, ROSE, { ...marble, seg: .8 }); k.solid([-1.4, 0], [1.4, 0], 0, 4); }); for (const s of [-1, 1]) k.quad([U + 4.5, L1, s * 1.38], [D - 2, L1, s * 1.38], [D - 2, L1 + 4, s * 1.38], [U + 4.5, L1 + 1.3, s * 1.38], ROSE, { ...marble, seg: 1, n: [0, 0, s] });
    bed(k, -2.6, L1, 0, 3, 1.3, 77); palm(k, -1.1, L2, -4, 2.5, 11); palm(k, -1.1, L2, 4, 2.5, 12); palm(k, -22.8, L1, 3.9, 2.6, 13);
    hang(k, -4.4, C1 - 1.05, -3.3, PI / 2, 2.8, ['LEVEL 1 SHOPS'], { drop: .55, one: true });
  });
}

function court(k) {
  const O = oct(A, CX), I = oct(WELL, CX), T = 24.5;
  k.room('court', () => {
    const ring = (a, b, y, col, o = {}) => k.poly(oct(a, CX), y, true, col, { ...marble, seg: .9, ...(b ? { holes: [oct(b, CX)] } : {}), ...o });
    ring(A, 12.6, L1, TAN); ring(12.6, 12.1, L1, DARK); ring(12.1, 8.2, L1, '#b3876e'); ring(8.2, 7.7, L1, DARK); ring(7.7, 4.2, L1, TAN); ring(4.2, 3.7, L1, GREEN); ring(3.7, 0, L1, ROSE); k.floor(O, L1);
    ring(A, 13.5, L2, DARK); ring(13.5, 13.1, L2, TAN); ring(13.1, WELL + .5, L2, '#b3876e'); ring(WELL + .5, WELL, L2, DARK); k.floor(O, L2, [I]);
    k.ceiling(O, C1, PALE, { holes: [I], seg: 1 }); k.ceiling(O, C2, PALE, { holes: [oct(11.2, CX)], seg: 1 });
    wellRing(k, I);
    const D = CX + WELL, U = D - 12.4;
    I.forEach((p, i) => { const q = I[(i + 1) % 8]; if (i === 4) { glassRail(k, p, [CX + 1.05, WELL]); glassRail(k, [CX - 1.05, WELL], q); } else if (i === 2) { glassRail(k, p, [D, -1.45]); glassRail(k, [D, 1.45], q); } else glassRail(k, p, q); });
    escalator(k, [U, -.72], [D, -.72], L1, L2); escalator(k, [U, .72], [D, .72], L1, L2);
    k.at(D - 2, L1, 0, PI / 2, () => { face(k, -1.4, 0, 1.4, 3.9, 0, ROSE, { ...marble, seg: .9 }); k.solid([-1.4, 0], [1.4, 0], 0, 4); }); for (const s of [-1, 1]) k.quad([U + 4.5, L1, s * 1.38], [D - 2, L1, s * 1.38], [D - 2, L1 + 4, s * 1.38], [U + 4.5, L1 + 1.3, s * 1.38], ROSE, { ...marble, seg: 1, n: [0, 0, s] });
    const order = [0, 1, 3, 4, 5, 7];
    order.forEach((e, i) => { const p = O[e], q = O[(e + 1) % 8]; row(k, p, q, L1, C1 - L1, [SHOPS.court1[i]]); row(k, p, q, L2, C2 - L2, [SHOPS.court2[i]]); });
    for (const [x, s] of [[CX - A, 1], [CX + A, -1]]) for (const y of [[L1, C1], [L2, C2]]) for (const z of [-1, 1]) { const a = [x, z * 5], b = [x, z * A * .41421]; (z < 0) === (s > 0) ? pier(k, a, b, ...y) : pier(k, b, a, ...y); }
    oct(12.1, CX).forEach((p, i) => { k.cyl(p[0], L1, p[1], .34, .34, C1 - L1, CREAM, { n: 18, gloss: .3, cap: false, solid: true }); k.lathe(p[0], L1, p[1], [[.42, 0], [.42, .22], [.35, .28]], BRASS, { n: 18, ...metal }); k.cyl(p[0], L2, p[1], .3, .3, C2 - L2, CREAM, { n: 18, gloss: .3, cap: false, solid: true }); k.lathe(p[0], L2, p[1], [[.37, 0], [.37, .18], [.31, .24]], BRASS, { n: 18, ...metal }); });
    oct(12.1, CX).forEach((p, i, r) => { const q = r[(i + 1) % 8]; for (const t of [.25, .5, .75]) { const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; spot(k, x, C1, z); spot(k, x, C2, z); if (t === .5) { k.light(x, C1 - .5, z, { power: 46 }); k.light(x, C2 - .6, z, { power: 46 }); } } });
    for (const [x, z, w, d] of [[CX - 1.5, -6.2, 4.6, 1.8], [CX - 1.5, 6.2, 4.6, 1.8]]) bed(k, x, L1, z, w, d, Math.round(z) + 60);
    for (const [x, z, r] of [[CX - 6.4, -3.6, PI / 4], [CX - 6.4, 3.6, -PI / 4], [CX + 4.8, -6.2, PI / 2], [CX + 4.8, 6.2, PI / 2]]) bench(k, x, L1, z, r);
    for (const [i, a] of [.32, .7, 1.25, 1.9, 2.45, 2.85].entries()) for (const s of [-1, 1]) { const x = CX + cos(a) * 12.2, z = s * sin(a) * 12.2; if (i % 2 === 0) palm(k, CX + cos(a) * 11.3, L2, s * sin(a) * 11.3, 2.7, i + s * 3 + 20); }
    totem(k, CX - 8.6, L1, 0, PI / 2);
    const ex = CX, ez = WELL - .3;
    k.at(ex, 0, ez, 0, () => { for (const x of [-1, 1]) for (const z of [-.3, .25]) k.tube([x, L1 + 2.9, z], [x, L2, z], .04, BRASS, metal); k.pane([-1, L1 + 2.9, .25], [1, L1 + 2.9, .25], [1, L2, .25], [-1, L2, .25]); k.pane([-1, L1 + 2.9, -.3], [1, L1 + 2.9, -.3], [1, L2, -.3], [-1, L2, -.3]); for (const [y, id, to, t] of [[L1, 'cc1', 'cc2', 'Up to Level 2'], [L2, 'cc2', 'cc1', 'Down to Level 1']]) { k.box(0, y, 0, 2, 2.9, .5, '#8a6a42', { gloss: .5, seg: 1 }); face(k, -.62, y + .05, .62, y + 2.3, .256, BRASS, { ...metal, seg: 1 }); face(k, -.01, y + .05, .01, y + 2.3, .262, BRONZE); words(k, 0, y + 2.42, .262, .26, 'ELEVATOR', { ink: '#f2dcae', gap: .1 }); k.block(-1, -.25, 1, .25, y, y + 2.9); face(k, -.92, y + .12, .92, y + 2.3, .254, '#5a4232', { gloss: .6, seg: 1 }); k.at(0, 0, 0, PI, () => { for (const x of [-.62, 0, .62]) face(k, x - .29, y + .15, x + .29, y + 2.3, .256, '#c9b48a', { gloss: .9, seg: 1 }); words(k, 0, y + 2.42, .262, .26, 'ELEVATOR', { ink: '#f2dcae', gap: .1 }); }); k.lift(id, to, 0, y, .95, PI, t); } });
    hang(k, CX - 12.6, C1 - 1.05, 0, PI / 2, 4.4, ['WESTIN  ·  STUART STREET', 'DARTMOUTH STREET'], { rear: ['PRUDENTIAL CENTER', 'HUNTINGTON AVENUE'], drop: .4 });
  });
  k.room('court-top', () => {
    const W = 11.2, w = oct(W, CX), V = (p, y) => [p[0], y, p[1]];
    w.forEach((p, i) => {
      const q = w[(i + 1) % 8];
      along(k, p, q, 0, L => {
        const band = (a, b, z, col, o) => face(k, 0, a, L, b, z, col, o);
        band(C2, C2 + 1.05, 0, PALE, { seg: 1 }); band(C2 + 3.5, C2 + 4.6, 0, PALE, { seg: 1 }); band(C2 + 7, T, 0, PALE, { seg: 1 });
        for (const y of [C2 + 1.05, C2 + 4.6]) {
          k.quad([0, y, -.5], [0, y, 0], [L, y, 0], [L, y, -.5], CREAM, { n: [0, 1, 0], seg: 1.2 }); k.quad([0, y + 2.45, -.5], [L, y + 2.45, -.5], [L, y + 2.45, 0], [0, y + 2.45, 0], CREAM, { n: [0, -1, 0], seg: 1.2 });
          const n = 6; for (let j = 0; j < n; j++) { const lit = (i * 5 + j * 3 + (y > 20 ? 2 : 0)) % 4 < 2; face(k, L * j / n + .04, y, L * (j + 1) / n - .04, y + 2.45, -.5, lit ? '#cdbb8a' : '#5f7a72', { gloss: .85, glow: lit ? .38 : .05, seg: 1.3 }); k.box(L * j / n, y, -.46, .08, 2.45, .1, WHITE, { seg: 3 }); }
          k.tube([0, y + .9, -.06], [L, y + .9, -.06], .02, BRASS, metal); k.box(L / 2, y - .08, .03, L, .1, .1, BRASS, { ...metal, bottom: true });
        }
      });
      k.cyl(p[0], C2, p[1], .28, .28, T - C2, PALE, { n: 14, cap: false });
      const tip = oct(1.1, CX), a = tip[i], b = tip[(i + 1) % 8], P = 30, S = 5, at = (c, d, t) => [c[0] + (d[0] - c[0]) * t, T + (P - T) * t, c[1] + (d[1] - c[1]) * t], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], mt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      for (let j = 0; j < S; j++) k.quad(at(p, a, j / S), at(q, b, j / S), at(q, b, (j + 1) / S), at(p, a, (j + 1) / S), '#dcecf6', { kind: 'sky', glow: .52, seg: 1.6, toward: [CX, 15, 0] });
      k.tube(V(p, T), V(a, P), .13, WHITE, { n: 6 }); k.tube(V(mid, T), V(mt, P), .06, WHITE, { n: 5 }); for (const t of [.25, .75]) { const e = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], f = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; k.tube(V(e, T), V(f, P), .04, WHITE, { n: 4 }); }
      for (const t of [.2, .4, .6, .8]) k.tube(at(p, a, t).map((v, z) => z === 1 ? v - .03 : v), at(q, b, t).map((v, z) => z === 1 ? v - .03 : v), .05, WHITE, { n: 4 }); k.tube(V(a, P), V(b, P), .1, WHITE, { n: 5 });
      k.box(p[0], T - .2, p[1], .5, .3, .5, PALE, { bottom: true }); k.tube(V(p, T), V(q, T), .16, WHITE, { n: 6 });
      k.sphere(CX + (p[0] - CX) * .96, C2 + .5, p[1] * .96, .2, LAMP, { glow: 5, n: 10 });
      k.light(CX + (p[0] - CX) * .85, 21.5, p[1] * .85, { power: 55 });
    });
    k.poly(oct(1.1, CX), 30, false, '#dcecf6', { kind: 'sky', glow: .52 }); k.light(CX, 18, 0, { power: 170, r: .5 });
  });
}

function spine(k) {
  const e = CX - A - 2.6, f = CX + A + 2.6, g = 101;
  k.room('spine-a', () => run(k, 0, 21.9, SHOPS.w1N, SHOPS.w1S, SHOPS.u1N, SHOPS.u1S, { ends: 'a' }));
  k.room('spine-b', () => { run(k, 21.9, CX - A, SHOPS.w2N, SHOPS.w2S, SHOPS.u2N, SHOPS.u2S, { b: e, ends: 'b' }); for (const y of [[L1, C1], [L2, C2]]) { pier(k, [e, -5], [CX - A, -5], ...y); pier(k, [CX - A, 5], [e, 5], ...y); } });
  k.room('spine-c', () => {
    run(k, CX + A, 104.7, SHOPS.e1N, null, [S('COPLEY PLACE', 'wear', { f: '#234a4a', soon: 'NEW STORES ARE COMING' }), S('COPLEY PLACE', 'food', { f: '#8a6426', soon: 'NEW STORES ARE COMING', board: '#4b2f24' })], null, { a: f, b: g, ends: 'ab' });
    row(k, [104.7, 5], [f, 5], L1, C1 - L1, SHOPS.e1S); row(k, [104.7, 5], [f, 5], L2, C2 - L2, SHOPS.v1N);
    for (const y of [[L1, C1], [L2, C2]]) { pier(k, [CX + A, -5], [f, -5], ...y); pier(k, [g, -5], [104.7, -5], ...y); pier(k, [f, 5], [CX + A, 5], ...y); }
  });
  k.room('junction', () => {
    const X = 104.7, Y = 114.7, I = oct(2.9, JX), box = k.rect(X, -5, Y, 5);
    for (const y of [L1, L2]) { const up = y === L2; k.poly(box, y, true, TAN, { ...marble, seg: .8, holes: [oct(4.3, JX)] }); k.poly(oct(4.3, JX), y, true, '#b3876e', { ...marble, seg: .8, holes: [oct(3.2, JX)] }); k.poly(oct(3.2, JX), y, true, DARK, { ...marble, seg: .8, holes: [I] }); if (!up) k.poly(I, y, true, ROSE, { ...marble, seg: .8 }); k.floor(box, y, up ? [I] : undefined); }
    k.ceiling(box, C1, PALE, { holes: [I], seg: 1 }); wellRing(k, I); I.forEach((p, i) => glassRail(k, p, I[(i + 1) % 8]));
    k.ceiling(box, C2, PALE, { holes: [oct(3.4, JX)], seg: 1 }); const r = oct(3.4, JX), t = oct(.5, JX); r.forEach((p, i) => { const q = r[(i + 1) % 8]; k.quad([p[0], C2, p[1]], [q[0], C2, q[1]], [t[(i + 1) % 8][0], C2 + 1.5, t[(i + 1) % 8][1]], [t[i][0], C2 + 1.5, t[i][1]], '#f4eee0', { toward: [JX, 10, 0], seg: 1 }); k.tube([p[0], C2 + .02, p[1]], [q[0], C2 + .02, q[1]], .06, BRASS, metal); }); k.poly(t, C2 + 1.5, false, LAMP, { glow: 5 });
    k.light(JX, C2, 0, { power: 130 }); for (const [x, z] of [[-3.8, -3.8], [3.8, -3.8], [3.8, 3.8], [-3.8, 3.8]]) { spot(k, JX + x, C1, z, .14); spot(k, JX + x, C2, z, .14); k.light(JX + x, C1 - .5, z, { power: 34 }); }
    row(k, [Y, 5], [X, 5], L1, C1 - L1, [S('MOBILE CLINIC', 'gem', { f: '#dfe8ea', ink: '#1c4c66', ...SANS, soon: 'BY APPOINTMENT', board: '#3b5d6b' })]);
    row(k, [Y, 5], [X, 5], L2, C2 - L2, [S('GERMAN CONSULATE', 'wear', { f: '#2a2a2c', soon: 'SUITE 500  ·  SKY LOBBY' })]);
    row(k, [Y, -5], [Y, 5], L1, C1 - L1, [S('NEIMAN MARCUS', 'wear', { f: '#ded5c3', ink: '#2a2420', soon: 'A NEW CHAPTER IS COMING', board: '#d9cfbd', bink: '#5a4632' })]); row(k, [Y, -5], [Y, 5], L2, C2 - L2, [S('NEIMAN MARCUS', 'wear', { f: '#ded5c3', ink: '#2a2420', soon: 'THIS ENTRANCE IS CLOSED', board: '#d9cfbd', bink: '#5a4632' })]);
    bed(k, JX, L1, 0, 1.9, 1.9, 91); palm(k, X + .9, L2, 3.9, 2.5, 31); palm(k, Y - .9, L2, 3.9, 2.5, 32); palm(k, Y - .9, L1, 3.9, 2.6, 33);
  });
}

function eastArm(k) {
  arm(k, () => {
    k.room('arm-a', () => {
      run(k, 0, 22, SHOPS.a1W, SHOPS.a1E, [S('COPLEY PLACE', 'wear', { f: '#3a332d', soon: 'NEW STORES ARE COMING' }), S('COPLEY PLACE', 'wear', { f: '#234a4a', soon: 'LEASING  ·  SKY LOBBY' })], [S('NEIMAN MARCUS', 'wear', { f: '#ded5c3', ink: '#2a2420', soon: 'LEVEL 2  ·  CLOSED', board: '#d9cfbd', bink: '#5a4632' })], { ends: 'ab' });
      pier(k, [22, -5], [22, 5], L2, C2);
      k.at(21.96, L2, 0, PI / 2, () => { words(k, 0, 2.9, 0, .55, 'COPLEY PLACE', { ink: '#8a6426', gap: .16, glow: .15 }); for (const x of [-3, 3]) posterBox(k, x, .7, .06, 0, 1.4, 2.1, skylinePoster('#7b4a86', '#f0b9a0', '#2b1f3a', 'STUART STREET', 'Westin bridge on Level 1')); });
    });
    [['arm-b', 22, 46, SHOPS.a2W, SHOPS.a2E], ['arm-c', 46, 70, SHOPS.a3W, SHOPS.a3E]].forEach(([name, x0, x1, W, E], i) => k.room(name, () => {
      floorBand(k, x0, x1, L1); k.floor(k.rect(x0, -5, x1, 5), L1);
      const n = 4, L = (x1 - x0) / n, holes = Array.from({ length: n }, (_, j) => k.rect(x0 + j * L + .7, -2.2, x0 + (j + 1) * L - .7, 2.2)); k.ceiling(k.rect(x0, -5, x1, 5), C1, PALE, { holes, seg: .9 });
      holes.forEach((h, j) => { const c = (h[0][0] + h[1][0]) / 2; h.forEach((p, q) => k.wall(p, h[(q + 1) % 4], C1, C1 + .8, CREAM, { seg: 1, solid: false })); k.ceiling(h, C1 + .8, '#f4eee0', { seg: 1.1 }); k.sweep(h, C1 + .3, [[0, -.06], [.12, -.06], [.12, 0], [0, .06]], LAMP, { closed: true, glow: 2.6, seg: 1.5 }); k.sweep(h, C1 + .02, [[-.1, -.05], [.03, -.05], [.03, 0]], BRASS, { closed: true, ...metal }); k.lathe(c, C1 + .1, 0, [[0, 0], [.42, .08], [.5, .3], [0, .32]], LAMP, { n: 14, glow: 1.8 }); k.tube([c, C1 + .4, 0], [c, C1 + .8, 0], .015, BRASS, metal); k.light(c, C1 - .2, 0, { power: 62 }); });
      for (let x = x0 + 1.5; x < x1; x += 3) for (const z of [-3.7, 3.7]) spot(k, x, C1, z);
      row(k, [x0, -5], [x1 - (i ? .3 : 0), -5], L1, C1 - L1, W); row(k, [x1 - (i ? .3 : 0), 5], [x0, 5], L1, C1 - L1, E);
      const m = (x0 + x1) / 2; bed(k, m, L1, 0, 3.6, 1.4, 120 + i); for (const s of [-1, 1]) bench(k, m + s * 3.4, L1, 0, PI / 2, 1.4); palm(k, x0 + 3, L1, 0, 2.8, 41 + i); palm(k, x1 - 3, L1, 0, 2.8, 44 + i);
      if (i) hang(k, 60, C1 - 1.05, 0, PI / 2, 4, ['WESTIN COPLEY PLACE', 'BRIDGE OVER STUART STREET'], { rear: ['CENTER COURT', 'PRUDENTIAL CENTER'], drop: .4 });
    }));
    k.room('vestibule', () => {
      const X0 = 70, X1 = 73.5, a = -4.6, b = 2.4, T = L1 + 2.65, m = { ...marble, scale: 1.3, seg: .6 };
      k.wall([X0, -5], [X0, 5], L1, C1, TAN, { ...m, holes: [{ s: 1.7, w: 2, y0: L1, y1: L1 + 2.5, deep: .3, trim: { col: BRASS, w: .12, ...metal } }] });
      k.at(X0 - .03, L1, 0, PI / 2, () => { words(k, -.0, 3.5, 0, .5, 'THE WESTIN COPLEY PLACE', { max: 8.6, ink: '#6d4a1e', gap: .06, glow: .15 }); posterBox(k, 1.6, .5, .05, 0, 3.4, 2.1, skylinePoster('#2b4a7a', '#f2c58f', '#1a2740', 'BRIDGE TO THE WESTIN', 'Stuart Street  ·  Copley Square')); });
      k.floor(k.rect(X0 - .1, -4.3, X0 + .6, -2.3), L1); k.poly(k.rect(X0, -4.3, X0 + .3, -2.3), L1, true, DARK, m);
      k.ground(k.rect(X0 + .3, a, X1, b), L1, '#5d3a35', { kind: 'carpet', seg: .7 }); k.ceiling(k.rect(X0 + .3, a, X1, b), T, PALE, { seg: .8 });
      k.wall([X0 + .3, a], [X1, a], L1, T, CREAM, m); k.wall([X1, b], [X0 + .3, b], L1, T, CREAM, m);
      k.wall([X0 + .3, b], [X0 + .3, a], L1, T, CREAM, { ...m, holes: [{ s: b + 3.3, w: 2, y0: L1, y1: L1 + 2.5, deep: .01 }] });
      k.wall([X1, a], [X1, b], L1, T, CREAM, { ...m, holes: [{ s: .6 - a, w: 2.6, y0: L1, y1: L1 + 2.5, deep: .15, trim: { col: BRASS, w: .1, ...metal } }] });
      k.box(X0 + 1.4, L1, -1.6, 2.2, T - L1, .16, ROSE, { ...m, solid: true }); k.at(X0 + 1.4, L1, -1.69, PI, () => words(k, 0, 1.55, 0, .3, 'WESTIN BRIDGE', { ink: '#f4ead2', gap: .06, max: 2, glow: .5 })); k.at(X0 + 1.4, L1, -1.51, 0, () => words(k, 0, 1.55, 0, .3, 'COPLEY PLACE', { ink: '#f4ead2', gap: .06, max: 2, glow: .5 }));
      for (const z of [-3.2, .6]) { spot(k, 71.9, T, z, .2); k.light(71.9, T - .5, z, { power: 34 }); }
    });
  });
  k.room('westin-bridge', () => westin(k, () => {
    const W = 1.5, F = L1, T = F + 2.6, L = WLEN, tube = { n: 8, seg: 3, gloss: .3 };
    k.ground(k.rect(-.2, -W, L, W), F, '#5d3a35', { kind: 'carpet', seg: .8 }); k.ceiling(k.rect(-.2, -W, L, W), T, '#e6e1d6', { seg: .8 });
    for (let x = 1.6; x < L - .5; x += 3) { k.quad([x - .6, T - .012, -.25], [x + .6, T - .012, -.25], [x + .6, T - .012, .25], [x - .6, T - .012, .25], LAMP, { glow: 3, n: [0, -1, 0] }); k.light(x, T - .4, 0, { power: 13 }); }
    const n = 9, st = L / n;
    for (const w of [-1, 1]) {
      const z = w * W; k.box(L / 2, F, z, L, .5, .12, '#d9d4c8', { seg: 1 }); k.box(L / 2, T - .3, z, L, .3, .12, '#d9d4c8', { seg: 1, bottom: true }); k.pane([0, F + .5, z], [L, F + .5, z], [L, T - .3, z], [0, T - .3, z], { op: .14, tint: '#7c8c90' }); k.solid([-.2, w * 1.3], [L, w * 1.3], F, T);
      k.tube([0, F + .98, w * 1.28], [L, F + .98, w * 1.28], .025, BRASS, metal); k.tube([0, F + .5, w * 1.4], [L, F + .5, w * 1.4], .05, WHITE, tube); k.tube([0, T - .35, w * 1.4], [L, T - .35, w * 1.4], .05, WHITE, tube);
      for (let i = 0; i <= n; i++) { const x = min(L - .04, i * st); k.box(x, F + .5, z, .09, 1.8, .1, BRONZE, metal); k.tube([x, F + .5, w * 1.4], [x, T - .3, w * 1.4], .035, WHITE, tube); if (i < n) k.tube([x, i % 2 ? T - .35 : F + .5, w * 1.4], [x + st, i % 2 ? F + .5 : T - .35, w * 1.4], .055, WHITE, tube); }
      k.quad([0, F - 1, w * 5.5], [L, F - 1, w * 5.5], [L, T + 1.5, w * 5.5], [0, T + 1.5, w * 5.5], '#fff', { kind: 'sky', glow: 1, seg: 12, n: [0, 0, w] });
    }
    k.at(L, F, 0, PI / 2, () => { face(k, -W, 0, W, 2.6, 0, '#7a5b41', { kind: 'wood', gloss: .3, seg: .8 }); k.solid([-W, .05], [W, .05], 0, 2.6); for (const s of [-1, 1]) { k.box(s * .52, .02, .02, 1, 2.15, .06, '#54351f', { kind: 'wood', gloss: .45, seg: 1 }); for (const y of [.25, 1.15]) k.box(s * .52, y, .06, .7, .75, .02, '#67452b', { kind: 'wood', gloss: .45, seg: 1 }); k.tube([s * .1, .85, .13], [s * .1, 1.4, .13], .018, BRASS, metal); } k.box(0, 2.2, .02, 2.2, .06, .1, BRASS, metal); words(k, 0, 2.29, .05, .22, 'THE WESTIN COPLEY PLACE', { max: 2.7, ink: '#f4dfae', gap: .04, glow: .7 }); });
  }));
}

function outside(k) {
  const STONE = [.47, .27, .05], PALER = [.52, .32, .1], sky = { kind: 'sky', seg: 99 };
  const strip = (a, b, y0, y1, holes = [], glazed = null) => along(k, a, b, 0, L => {
    const put = (s0, s1, ya, yb, col, glow) => { let list = [[s0, s1]]; for (const [p, q, lo, hi] of holes) if (yb > lo && ya < hi) list = list.flatMap(([u, v]) => q <= u || p >= v ? [[u, v]] : [[u, p], [q, v]].filter(e => e[1] - e[0] > .01)); for (const [u, v] of list) k.quad([u, ya, 0], [v, ya, 0], [v, yb, 0], [u, yb, 0], col, { ...sky, glow }); };
    if (glazed) { const [g0, g1] = glazed, n = 28, w = (g1 - g0) / n, h = 1.55; for (let y = 0; y < 18; y += h) { for (let i = 0; i < n; i++) put(g0 + i * w + .05, g0 + (i + 1) * w - .05, y + .05, y + h - .05, (i * 7 + y * 3) % 5 < 2 ? [0, .17, .24] : [0, .11, .18], .27); put(g0, g1, y - .05, y + .05, [0, .02, .02], .1); } for (let i = 0; i <= n; i++) put(g0 + i * w - .05, g0 + i * w + .05, 0, 18.5, [0, .02, .02], .1); }
    for (const [p, q] of glazed ? [[0, glazed[0]], [glazed[1], L]] : [[0, L]]) for (let y = y0; y < y1 - .5; y += 4.6) {
      const t = min(y1, y + 4.6); put(p, q, y, min(t, y + 1.35), STONE, .36); if (t - y < 4) { put(p, q, y + 1.35, t, STONE, .36); continue; } put(p, q, y + 3.55, t, PALER, .39);
      const n = max(1, Math.round((q - p) / 4.8)), w = (q - p) / n; for (let i = 0; i < n; i++) { put(p + i * w, p + i * w + .5, y + 1.35, y + 3.55, STONE, .34); put(p + i * w + .5, p + (i + 1) * w - .5, y + 1.35, y + 3.55, [0, .05, .1], .2); put(p + (i + 1) * w - .5, p + (i + 1) * w, y + 1.35, y + 3.55, STONE, .34); }
    }
  });
  k.room('front', () => {
    const a = cityToMall(-130.6, 257.9), b = cityToMall(-211.4, 309), L = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], t = p => (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1], n = t(MOUTH_N), m = t(MOUTH_S);
    strip(a, b, 0, 18.5, [[n - 11.6, n, L1, 9.35], [n, m, L1 - .75, 9.45]], [45.1, 89.1]);
    const C = (x, z) => cityToMall(x, z), up = (p, q, y = 18.5) => strip(C(...p), C(...q), y, 42.3);
    up([-124.9, 259.4], [-147.4, 273.5]); up([-147.4, 273.5], [-132.2, 297]); up([-132.2, 297], [-113.7, 301.3]); up([-67.8, 272.7], [-124.9, 259.4], 0); up([-60.8, 283.9], [-67.8, 272.7], 0); up([-52.9, 285.7], [-60.8, 283.9], 0); up([-41.7, 278.7], [-52.9, 285.7], 0); up([-17, 284.4], [-41.7, 278.7], 0); up([-3.6, 287.5], [-17, 284.4]);
  });
}

export function build(k) {
  shopSeed.n = 1;
  k.at(BX, 0, BZ, BTURN, () => bridge(k));
  k.at(OX, 0, OZ, TURN, () => {
    hall(k); spine(k); court(k); eastArm(k); outside(k);
    k.path([[-60, L1, 4.4], [-54, L1, .4], [-32, L1, -.6], [-21.5, L1, 0], [-20.5, L1, -3.4], [1, L1, -3.3], [49.6, L1, -3.2], [52.5, L1, -8], [54.8, L1, -9.4]], 5);
    k.path([[1, L1, 3.3], [49.6, L1, 3.2], [52.5, L1, 8], [54, L1, 9.4], [66.5, L1, 9.4], [70.3, L1, 6], [71.2, L1, 3.2], [103, L1, 3.3], [105.9, L1, 3.4]], 5);
    k.path([[-4, L2, 0], [1, L2, -3], [46, L2, -3.2], [CX - 11.6, L2, -3], [CX - 11.6, L2, 3], [46, L2, 3.2], [1, L2, 3]], 5);
    k.path([[CX + 11.6, L2, 3], [76, L2, 3.2], [103.6, L2, 3.2]], 3);
    arm(k, () => k.path([[-1, L1, 3.3], [68, L1, 3.3], [68, L1, -3.3], [-1, L1, -3.3]], 6));
  });
  k.at(BX, 0, BZ, BTURN, () => k.path([[2, L1, .5], [PODS[0], L1, 1.4], [38, L1, .6], [PODS[1], L1, -1.4], [79, L1, -.4]], 4));
}

const deg = 180 / PI, shot = (name, x, y, z, yaw, pitch) => { const p = mallToCity(x, z); return [name, p[0], y, p[1], yaw + TURN * deg, pitch]; };
const span = (name, s, d, yaw, pitch) => { const p = turnTo(BTURN, s, d); return [name, BX + p[0], L1, BZ + p[1], yaw + BTURN * deg, pitch]; };
export const shots = [
  span('skywalk', 26, .6, 92, .02), span('skywalk-north', 39, .9, 12, -.12), span('skywalk-south', 40, -.9, 200, -.1), span('skywalk-pod', 17.5, .6, 80, .22), span('skywalk-back', 60, 0, 270, 0),
  shot('landing', -70, L1, 6, 98, .02), shot('entry', -52, L1, .5, 92, .02), shot('entry-glass', -51, L1, 1.6, -48, -.05), shot('street', -29.3, ST, -29, 150, .05), shot('escalators', -23, L1, .2, 90, .12), shot('up-look-back', -1, L2, -2.8, 262, .0),
  shot('spine-low', 2, L1, -3.2, 84, .02), shot('spine-high', 1.2, L2, 3, 97, 0), shot('court-low', 47.5, L1, 3, 82, .2), shot('court-high', 49.2, L2, 4.6, 97, .03), shot('court-up', 56, L1, 4.5, 60, .85), shot('spine-east', 76, L1, 3.2, 95, .02), shot('junction', 103, L2, -3.3, 105, -.1),
  shot('arm', 106.5, L1, -4, 0, .03), shot('arm-end', 112.6, L1, -55, -8, .02), shot('shop', 9.5, L1, -1.9, 0, .0), shot('vestibule', 106.7, L1, -78.2, 118, 0), shot('vestibule-east', 111.4, L1, -77.6, 215, 0), shot('marriott', -62, L1, 5, 160, .05), shot('elevator', 57.5, L2, 12.4, 45, .05), shot('street-up', -26.8, ST, -17.5, 180, .15), shot('westin-bridge', 110.4, L1, -80, 2, 0), shot('westin-west', 110.6, L1, -92, -75, -.12), shot('westin-east', 110.4, L1, -92, 78, -.12),
];
