import { rng, tidy, inset, SURF } from './kit.js';
import { edges } from './westend-parts.js';
import { frame, slab, tone, write, poster, shop, cafe, optical, office, lobby, bank, ramp, shopfronts } from './cambridge-parts.js';
import { PAVILION } from './westend-cambridge.js';

const SIGNS = [
  ['wyndham', 500, 104, (c, W, H) => { c.strokeStyle = '#1f66ad'; c.lineWidth = 9; c.beginPath(); c.moveTo(18, H * .28); c.quadraticCurveTo(34, H * .95, 50, H * .5); c.quadraticCurveTo(66, H * .95, 86, H * .2); c.stroke(); c.font = '600 84px Arial, sans-serif'; c.textBaseline = 'middle'; c.fillStyle = '#1f66ad'; c.letterSpacing = '4px'; c.fillText('WYNDHAM', 104, H * .54, W - 112); }],
  ['flour', 250, 104, write('flour', '#22211e', { weight: 800, size: .98, font: 'Trebuchet MS, Arial, sans-serif', y: .46 })],
  ['bakery', 250, 34, write('bakery + café', '#22211e', { weight: 500, font: 'Trebuchet MS, Arial, sans-serif' })],
  ['banner', 74, 250, (c, W, H) => { c.fillStyle = '#2a6fb5'; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); c.font = '800 58px Trebuchet MS, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('flour', 0, -2); c.restore(); }],
  ['optical', 430, 64, write('PROOPTICAL', '#8e2a26', { weight: 700, spread: '6px' })],
  ['eyecare', 300, 26, write('the eyecare professionals', '#3b3633', { weight: 400 })],
  ['n175', 430, 42, write('175 CAMBRIDGE STREET', '#3a342d', { weight: 600, spread: '3px' })],
  ['parking', 430, 40, write('CHARLES RIVER PLAZA PARKING', '#ffffff', { bg: '#2c4f7c', weight: 700 })],
  ['exit', 110, 46, write('EXIT', '#ffffff', { bg: '#a3251f', weight: 800 })],
  ['clear', 200, 24, write("CLEARANCE 6'-8\"", '#1b1b1b', { bg: '#f2c431', weight: 800 })],
  ['bank', 470, 54, (c, W, H) => { c.font = '700 41px Arial, sans-serif'; c.textBaseline = 'middle'; c.fillStyle = '#12256b'; c.fillText('BANK OF AMERICA', 4, H * .54, W - 84); c.lineWidth = 6; for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? '#12256b' : '#c8202d'; c.beginPath(); c.moveTo(W - 70 + i * 4, 12 + i * 10); c.quadraticCurveTo(W - 40, 4 + i * 10, W - 10, 16 + i * 9); c.stroke(); } }],
  ['n165', 330, 40, write('165 CAMBRIDGE STREET', '#4a4a48', { weight: 600, spread: '2px' })],
  ['mgh', 520, 52, write('Massachusetts General Hospital', '#f6f4ee', { weight: 600 })],
  ['ragon', 330, 46, write('RAGON BUILDING', '#f6f4ee', { weight: 700, spread: '4px' })],
  ['pylon', 220, 330, (c, W, H) => {
    c.fillStyle = '#e7dfcd'; c.fillRect(0, 0, W, H); c.fillStyle = '#2f4a3c'; c.fillRect(0, 0, W, 64); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 21px Georgia, serif'; c.fillText('CHARLES RIVER', W / 2, 24); c.fillText('PLAZA', W / 2, 47);
    [['WHOLE FOODS', '#1d6b43'], ['MARKET', '#1d6b43'], ['CVS pharmacy', '#c4232b'], ['165 Cambridge', '#333'], ['175 Cambridge', '#333'], ['185 Cambridge', '#333']].forEach(([t, q], i) => { c.fillStyle = q; c.font = `700 ${i < 3 ? 25 : 20}px Arial, sans-serif`; c.fillText(t, W / 2, 96 + i * 40, W - 20); if (i > 1) { c.fillStyle = '#b9ae97'; c.fillRect(14, 76 + i * 40, W - 28, 2); } });
  }],
  ['p', 84, 84, (c, W, H) => { c.fillStyle = '#1b56a5'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(5, 5, W - 10, H - 10); write('P', '#fff', { weight: 800, size: .82 })(c, W, H); }],
  ['menu', 260, 130, (c, W, H) => { const R = rng(5); c.fillStyle = '#20231f'; c.fillRect(0, 0, W, H); for (let q = 0; q < 3; q++) { c.fillStyle = '#e8c46a'; c.fillRect(12 + q * 84, 10, 46, 8); for (let i = 0; i < 8; i++) { c.fillStyle = '#d9d8cf'; c.fillRect(12 + q * 84, 28 + i * 12, 26 + R() * 24, 4); c.fillRect(70 + q * 84, 28 + i * 12, 12, 4); } } }],
  ['open', 84, 36, write('OPEN', '#ff6a4d', { bg: '#241b1a', weight: 800 })],
  ['eye', 120, 150, (c, W, H) => { c.fillStyle = '#e9e4da'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3a3330'; c.lineWidth = 7; c.beginPath(); c.arc(36, 62, 22, 0, 7); c.moveTo(106, 62); c.arc(84, 62, 22, 0, 7); c.moveTo(58, 60); c.lineTo(62, 60); c.stroke(); c.fillStyle = '#8e2a26'; c.fillRect(16, 108, 88, 8); c.fillRect(30, 124, 60, 6); }],
  ['pa', 96, 130, poster('#f0ead9', '#c9563c', '#2d3b45', 3)], ['pb', 96, 130, poster('#27495f', '#e9b44c', '#f3efe4', 8)], ['pc', 96, 130, poster('#dfe7e2', '#3b7a67', '#20302c', 14)],
  ['atm', 90, 60, (c, W, H) => { c.fillStyle = '#12256b'; c.fillRect(0, 0, W, H); c.fillStyle = '#8fd0ff'; c.fillRect(10, 10, W - 20, 30); write('ATM', '#fff', { size: .3, y: .84 })(c, W, H); }],
];

const draw = (F, S) => {
  const { k, g } = F;
  const inner = inset(PAVILION, .24).map(p => [p[0], Math.max(p[1], -344.6)]); g.room(inner.map(p => [p[0], .03, p[1]]), tone(k, '#a88c69', .85)); g.room(inner.map(p => [p[0], 3.69, p[1]]), tone(k, '#a59d90', .7));
  for (const e of edges(tidy(PAVILION))) {
  if (!(e.n[1] > .25 && e.l > .2 || e.n[0] < -.5)) continue;
  const f = frame(e.a, e.b), n = Math.max(1, Math.round(e.l / 3.35)), main = e.l > 12;
  for (let i = 0; i < n; i++) {
    const t0 = f.L * i / n + (i ? .3 : .2), t1 = f.L * (i + 1) / n - (i < n - 1 ? .3 : .2);
    if (main && i === n - 1) { slab(k, f, t0, t1, 0, 3.7, -.3, -.2, '#cfc5b2'); slab(k, f, t0 + .6, t1 - .6, 0, 2.3, -.25, -.14, '#868b8d', { metal: true }); slab(k, f, t1 - .85, t1 - .75, .95, 1.15, -.14, -.06, '#d4d8d9', { metal: true }); continue; }
    shop(F, f, t0, t1, { set: -.2, room: main && !i, slabs: false, near: -2.9, farther: f.L - 3.4, left: false, depth: 6.6, cols: 2, doors: main && !i ? [(t0 + t1) / 2] : [], theme: main && !i ? cafe : null, wall: '#d9cbb0', back: '#5f7d86', floor: '#a88c69', seed: 7 });
  }
  if (main) { S.on(f, 'flour', 4.9, .19, 4.5, 1.9); S.on(f, 'bakery', 8.1, .19, 4.42, 2.5); S.on(f, 'open', 4.6, -.28, 2.1, .6); S.on(f, 'menu', 6.1, -.28, 1.5, .9); S.on(f, 'pa', 9, -.28, 1.5, .55); S.on(f, 'pc', 14.6, -.28, 1.5, .55); }
  }
  { const f = frame([109.1, -338.2], [109.1, -337.2]); slab(k, f, .1, .9, 2.9, 5.6, -.05, .05, '#2a6fb5', { metal: true, rear: true }); S.on(f, 'banner', .5, .06, 4.25, .76); S.on(f, 'banner', .5, -.06, 4.25, .76, true); }
  { const f = frame([108.6, -348.1], [130.6, -348.5]); S.on(f, 'wyndham', f.L / 2, .14, 12.4, 12.5); }
  { const f = frame([145.5, -339.9], [181.5, -340.6]), W = f.L / 8, at = i => [i * W + .5, (i + 1) * W - .5], o = { y1: 4.15, set: -.34, cols: 3, plinth: .5, transom: 2.7 };
  shop(F, f, ...at(0), { ...o, near: .5, farther: 2 * W - .1, theme: optical, wall: '#ece6da', back: '#d8d0c0', floor: '#b9a78c', depth: 5, seed: 3 }); shop(F, f, ...at(1), { ...o, room: false, doors: [1.5 * W] });
  for (const [i, c] of [[2, '#5b4a78'], [3, '#35586b'], [4, '#6b4b35'], [5, '#3e5f4d']]) shop(F, f, ...at(i), { ...o, theme: office(c), depth: 5, wall: '#d6d0c3', back: '#b8b3a8', floor: '#77736c', seed: 20 + i });
  shop(F, f, ...at(6), { ...o, near: 6 * W + .1, farther: 8 * W - .5, doors: [6.5 * W], theme: lobby('#8a5c3a', 1), depth: 7, wall: '#d9cfbd', floor: '#a59b8b', seed: 31 }); shop(F, f, ...at(7), { ...o, room: false });
  S.on(f, 'optical', W, .2, 4.72, 4.6); S.on(f, 'eyecare', W, .2, 4.3, 2.6); S.on(f, 'n175', 6.5 * W, .2, 4.66, 4); S.on(f, 'eye', .5 * W - .9, -.4, 1.7, .9); S.on(f, 'eye', 1.5 * W + 1.55, -.4, 1.6, .5);
  slab(k, f, 6 * W + .2, 7 * W - .2, 4.0, 4.16, .1, 1.5, '#3a3d3f', { metal: true }); for (const t of [6 * W + .6, 7 * W - .6]) slab(k, f, t - .03, t + .03, 4.16, 5, .1, .16, '#3a3d3f', { metal: true });
  for (const t of [2, 3, 4, 5]) slab(k, f, t * W - .11, t * W + .11, 2.75, 3.2, .1, .3, '#2e3133', { metal: true });
  for (const [t, n] of [[2.5 * W - 1.1, 'pb'], [5.5 * W + 1, 'pa']]) S.on(f, n, t, -.42, 1.7, .6); }
  { const f = frame([181.6, -341.7], [192.2, -342.1]), W = f.L / 2, o = { y1: 4.15, set: -.34, cols: 3, plinth: .5, transom: 2.7, depth: 4.6, wall: '#d6d0c3', back: '#b8b3a8', floor: '#77736c' }; shop(F, f, .5, W - .5, { ...o, theme: office('#7a3f3a'), seed: 61 }); shop(F, f, W + .5, 2 * W - .5, { ...o, theme: office('#3f5e7a'), seed: 62 }); }
  { const f = frame([137.5, -339.2], [145.5, -339.2]); shop(F, f, .5, 7.5, { y1: 4.15, set: -.5, depth: 13, glass: false, theme: ramp, wall: '#8f8a80', back: '#3a3835', floor: '#5d5a55', ceiling: '#77736b' }); S.on(f, 'parking', 4, .2, 4.62, 5.4); S.on(f, 'exit', 1.6, -.42, 3.72, .9); slab(k, f, .6, 7.4, 3.05, 3.2, -.5, -.38, '#f2c431', { metal: true }); S.on(f, 'clear', 4, -.36, 3.13, 1.25); for (const t of [.35, 7.65]) slab(k, f, t - .12, t + .12, 0, 1.1, .16, .4, '#e0b02d'); }
  { const f = frame([213.2, -343.2], [229.1, -340.9]), h = frame([229.1, -340.9], [236, -341]), o = { y1: 4.5, set: -1, plinth: .14, transom: 2.7, bar: '#4a4f52' };
  shop(F, f, .2, 9.2, { ...o, cols: 6, doors: [5], theme: lobby('#9a6b45', 2), depth: 7.5, wall: '#dcd6ca', floor: '#b5aea1', seed: 41 }); slab(k, f, 9.2, 9.8, 0, 4.55, -1.1, -.8, '#d9d5ca');
  shop(F, f, 9.8, f.L + .2, { ...o, cols: 4, theme: bank, depth: 6, wall: '#e4dfd5', back: '#d5d0c6', floor: '#8f8a80', seed: 43, right: false }); shop(F, h, .2, h.L - .1, { ...o, cols: 3, doors: [3], room: true, theme: office('#22356f'), depth: 6, wall: '#e4dfd5', back: '#d5d0c6', floor: '#8f8a80', seed: 44, left: false });
  const q = frame([229, -338.1], [243.5, -338.2]); S.on(q, 'bank', 5.4, .04, 4.8, 4.2); const u = frame([209.9, -342.2], [229, -338.1]); S.on(u, 'n165', 9.6, .04, 4.8, 3.6); S.on(f, 'pb', 11, -1.1, 1.8, .7); }
  { const f = frame([12, -340], [80.6, -340.6]), o = { y1: 5.1, set: -1.6, plinth: .12, transom: 2.9, bar: '#33383b' };
  shop(F, f, .1, 27, { ...o, cols: 17, theme: lobby('#a9784c', 2), depth: 8, wall: '#e3ded3', floor: '#c2bbae', seed: 51, right: false }); shop(F, f, 27, 54, { ...o, cols: 18, doors: [34], theme: lobby('#a9784c', 2), depth: 8, wall: '#e3ded3', floor: '#c2bbae', seed: 52, left: false });
  slab(k, f, 30.2, 37.8, 3.5, 3.72, -1.6, 1.5, '#4b5154', { metal: true }); for (const t of [30.6, 34, 37.4]) slab(k, f, t - .05, t + .05, 3.72, 3.95, -1.6, 1.4, '#6b7275', { metal: true });
  S.on(f, 'mgh', 47.2, .62, 22.9, 12.4); S.on(f, 'ragon', 49.2, .62, 21.5, 7.6); }
  { const f = frame([210.65, -339.2], [211.95, -339.2]); slab(k, f, -.15, 1.45, 0, .55, -.7, .25, '#8b8479', { finish: SURF.GRANITE, lo: .7, rear: true }); slab(k, f, 0, 1.3, .55, 4.5, -.42, .0, '#e0d6c2', { lo: .85, rear: true }); S.on(f, 'pylon', .65, .02, 3.35, 1.24); S.on(f, 'pylon', .65, -.44, 3.35, 1.24, true); S.on(f, 'p', .65, .02, 1.75, .62); }
};
export const cambridgeFronts = [shopfronts('Cambridge Street shopfronts', [[10, -352], [244, -352], [244, -334], [10, -334]], SIGNS, { home: 'beacon', key: 'cambridge', draw })];
