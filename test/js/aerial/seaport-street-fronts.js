import { SURF, rng } from './kit.js';
import { frame, slab, quad, tone, write, poster, shop as open, cafe, office, lobby, bank, awning } from './cambridge-parts.js';
import { HOARDING, CANOPY } from './seaport-street-plan.js';

const SANS = 'Arial, sans-serif', SERIF = 'Georgia, serif', wide = (text, colour, o = {}) => write(text, colour, { weight: 700, font: SANS, ...o });
export const SIGNS = [
  ['equinox', 330, 58, wide('EQUINOX', '#1d2022', { spread: '9px' })], ['wework', 250, 58, wide('wework', '#1d2022', { weight: 800, size: .9 })], ['warby', 430, 50, wide('WARBY PARKER', '#f4f4f0', { weight: 500, spread: '5px' })],
  ['lucky', 420, 84, (c, W, H) => { c.fillStyle = '#c6252c'; c.beginPath(); c.ellipse(W / 2, H / 2, W / 2 - 2, H / 2 - 2, 0, 0, 7); c.fill(); c.strokeStyle = '#f4efe2'; c.lineWidth = 4; c.stroke(); write('LUCKY STRIKE', '#f8f3e6', { weight: 900, size: .5 })(c, W, H); }],
  ['shake', 400, 58, wide('SHAKE SHACK', '#f4f4f0', { spread: '4px' })], ['burger', 74, 74, (c, W, H) => { c.strokeStyle = '#7ec242'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, 32, 25, Math.PI, 0); c.closePath(); c.moveTo(10, 44); c.quadraticCurveTo(22, 54, 37, 44); c.quadraticCurveTo(52, 34, 64, 44); c.moveTo(12, 60); c.lineTo(62, 60); c.stroke(); }],
  ['tuscan', 400, 54, write('TUSCAN KITCHEN', '#efe3c6', { weight: 600, font: SERIF, spread: '3px' })], ['ben', 380, 64, (c, W, H) => { c.fillStyle = '#1f4f9c'; c.fillRect(0, 0, W, H); write("BEN & JERRY'S", '#f7f3e4', { weight: 900, size: .66, font: 'Trebuchet MS, Arial, sans-serif' })(c, W, H); }],
  ['chase', 300, 58, (c, W, H) => { write('CHASE', '#f4f4f0', { weight: 800, size: .86 })(c, W - 60, H); c.fillStyle = '#2a73c4'; c.translate(W - 32, H / 2); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(-10, -24); c.lineTo(12, -24); c.lineTo(23, -12); c.lineTo(-10, -12); c.fill(); } }],
  ['att', 210, 58, (c, W, H) => { c.fillStyle = '#2f9fd6'; c.beginPath(); c.arc(30, H / 2, 25, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; for (const y of [-12, 0, 12]) { c.beginPath(); c.moveTo(12, H / 2 + y); c.quadraticCurveTo(30, H / 2 + y + 7, 48, H / 2 + y); c.stroke(); } c.translate(62, 0); write('AT&T', '#f4f4f0', { weight: 800, size: .8 })(c, W - 62, H); }],
  ['cvs', 400, 62, (c, W, H) => { c.textBaseline = 'middle'; c.fillStyle = '#e02330'; c.font = `900 56px ${SANS}`; c.fillText('CVS', 4, H * .54, 130); c.font = `700 48px ${SANS}`; c.fillText('pharmacy', 148, H * .54, W - 156); }],
  ['starbucks', 440, 46, wide('STARBUCKS COFFEE', '#f4f4f0', { weight: 800 })], ['siren', 84, 84, (c, W, H) => { c.fillStyle = '#0b6b45'; c.beginPath(); c.arc(42, 42, 40, 0, 7); c.fill(); c.strokeStyle = '#f4f4ee'; c.lineWidth = 4; c.beginPath(); c.arc(42, 42, 30, 0, 7); c.stroke(); c.fillStyle = '#f4f4ee'; c.beginPath(); c.arc(42, 36, 10, 0, 7); c.fill(); c.fillRect(24, 50, 36, 5); c.fillRect(28, 60, 28, 5); }],
  ['n101', 380, 54, wide('101 SEAPORT', '#2b3236', { weight: 600, spread: '4px' })], ['mercury', 380, 46, wide('bluemercury', '#f4f4f0', { weight: 500, size: .86, spread: '2px' })], ['mt', 300, 58, (c, W, H) => { c.fillStyle = '#0d6a4c'; c.fillRect(0, 0, W, H); write('M&T BANK', '#f7f5e9', { weight: 800, size: .7 })(c, W, H); }],
  ['everlane', 330, 48, wide('EVERLANE', '#f4f4f0', { weight: 600, spread: '6px' })], ['f1', 330, 62, (c, W, H) => { c.fillStyle = '#e10e1b'; c.font = `italic 900 60px ${SANS}`; c.textBaseline = 'middle'; c.fillText('F1', 6, H * .54, 84); c.fillStyle = '#f4f4f0'; c.font = `italic 700 46px ${SANS}`; c.fillText('ARCADE', 104, H * .55, W - 110); }],
  ['lucid', 270, 46, wide('L U C I D', '#f4f4f0', { weight: 400, size: .9 })], ['levis', 190, 74, (c, W, H) => { c.fillStyle = '#c4122f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H * .7); c.quadraticCurveTo(W * .75, H * 1.15, W / 2, H * .74); c.quadraticCurveTo(W * .25, H * 1.15, 0, H * .7); c.fill(); write("Levi's", '#fff', { weight: 900, size: .58, y: .4 })(c, W, H); }],
  ['yotel', 330, 74, wide('YOTEL', '#f4f4f0', { weight: 900, size: .96, spread: '8px' })], ['ocean', 420, 54, write('OCEAN PRIME', '#f2ead4', { weight: 600, font: SERIF, spread: '5px' })], ['n55', 330, 48, wide('55 SEAPORT', '#f4f4f0', { weight: 600, spread: '4px' })], ['n60', 330, 48, wide('ONE SEAPORT', '#1d2022', { weight: 600, spread: '4px' })], ['n133', 350, 42, wide('ECHELON SEAPORT', '#3b4043', { weight: 600, spread: '3px' })], ['regis', 330, 42, write('THE ST. REGIS', '#f6ecd8', { weight: 700, font: SERIF, spread: '4px' })],
  ['boston', 640, 124, wide('BOSTON', '#f4f4f0', { weight: 900, size: 1, spread: '14px' })], ['coming', 330, 40, wide('SEAPORT SQUARE', '#1d4f72', { weight: 700, spread: '4px' })],
  ['t', 92, 92, (c, W) => { c.fillStyle = '#f6f5f0'; c.beginPath(); c.arc(46, 46, 45, 0, 7); c.fill(); c.strokeStyle = '#17191a'; c.lineWidth = 5; c.beginPath(); c.arc(46, 46, 40, 0, 7); c.stroke(); c.fillStyle = '#17191a'; c.fillRect(18, 24, 56, 15); c.fillRect(38, 24, 16, 48); }], ['courthouse', 330, 36, wide('COURTHOUSE', '#2a2d2f', { weight: 700, spread: '3px' })],
  ['menu', 200, 100, (c, W, H) => { const R = rng(9); c.fillStyle = '#1f2321'; c.fillRect(0, 0, W, H); for (let q = 0; q < 3; q++) { c.fillStyle = '#9ccf5a'; c.fillRect(10 + q * 64, 8, 36, 7); for (let i = 0; i < 7; i++) { c.fillStyle = '#d9d8cf'; c.fillRect(10 + q * 64, 24 + i * 10, 18 + R() * 18, 4); c.fillRect(52 + q * 64, 24 + i * 10, 9, 4); } } }],
  ['open', 74, 32, write('OPEN', '#ff6a4d', { bg: '#241b1a', weight: 800 })], ['atm', 80, 54, (c, W, H) => { c.fillStyle = '#14508f'; c.fillRect(0, 0, W, H); c.fillStyle = '#9fd6ff'; c.fillRect(9, 8, W - 18, 26); write('ATM', '#fff', { size: .3, y: .84 })(c, W, H); }],
  ['pa', 84, 114, poster('#f0ead9', '#c9563c', '#2d3b45', 3)], ['pb', 84, 114, poster('#27495f', '#e9b44c', '#f3efe4', 8)], ['pc', 84, 114, poster('#dfe7e2', '#3b7a67', '#20302c', 14)], ['pd', 84, 114, poster('#2b2530', '#d6557d', '#f0e6ea', 21)],
  ['band', 500, 70, (c, W, H) => { const q = ['#5b3a8c', '#d6557d', '#2b87a5', '#e9b44c', '#c9412f', '#3a9a5b']; for (let i = 0; i < 12; i++) { c.fillStyle = q[i % 6]; c.fillRect(i * W / 12, 0, W / 12 + 1, H); c.fillStyle = q[(i + 2) % 6]; c.beginPath(); c.arc((i + .5) * W / 12, H / 2, 12 + i % 3 * 6, 0, 7); c.fill(); } }],
];

export const clothes = (rail = '#2b2d2e', palette = ['#2d3c55', '#b9a78a', '#7c8a78', '#d9d3c6', '#8c3f35', '#3a3a3c']) => q => {
  const { a, b, depth, crate, R } = q, L = b - a;
  for (let t = a + 1; t < b - .8; t += 2.1) { const d = 2 + R() * 1.1; crate(t, d, 1.5, .04, 1.42, 1.46, rail); for (const e of [-.72, .72]) crate(t + e, d, .04, .04, .03, 1.44, rail); for (let i = 0; i < 9; i++) crate(t - .62 + i * .155, d, .09, .42, .62 + R() * .16, 1.4, palette[Math.floor(R() * palette.length)], undefined, .9 + R() * .3); }
  for (let t = a + .7; t < b - .4; t += 1.25) { crate(t, depth - .16, 1.1, .28, .4, 2.5, '#efe9dc'); for (let j = 0; j < 4; j++) crate(t, depth - .36, .8, .16, .62 + j * .46, .86 + j * .46, palette[Math.floor(R() * palette.length)]); }
  for (let t = a + .9; t < b - .5; t += L / Math.max(1, Math.round(L / 2.6))) { const c = palette[Math.floor(R() * palette.length)]; crate(t, .75, .5, .4, .03, .22, '#dedad0'); crate(t, .75, .13, .13, .22, .95, '#d9d4ca'); crate(t, .75, .42, .24, .92, 1.62, c, undefined, 1.15); crate(t, .75, .17, .18, 1.68, 1.92, '#e4ddd1'); }
};
export const gym = q => {
  const { a, b, depth, crate, R } = q;
  for (let t = a + 1; t < b - .7; t += 1.5) { crate(t, 1.7, .8, 1.7, .1, .28, '#25282a', '#3a3f42'); for (const e of [-.38, .38]) crate(t + e, .95, .06, .06, .28, 1.35, '#8f9698'); crate(t, .92, .8, .12, 1.25, 1.55, '#1c1f21'); crate(t, .99, .5, .03, 1.28, 1.5, '#8fd0ff', undefined, 1.3); }
  for (let t = a + 1; t < b - .6; t += 1.9) { crate(t, depth - .1, 1.5, .1, .5, 2.5, '#9fb4bb', undefined, 1.15); crate(t, depth - .7, 1.3, .4, .03, .8, '#2c2f31'); for (let i = 0; i < 5; i++) crate(t - .5 + i * .25, depth - .7, .16, .3, .8, .96, '#15181a'); }
};
export const bar = (glow, tint) => q => {
  const { a, b, depth, crate, R, y1 } = q, m = (a + b) / 2, L = b - a;
  crate(m, depth - 2.1, L * .68, .7, .03, 1.1, tint, '#d9c9a8'); for (let t = a + L * .2; t < b - L * .2; t += .9) { crate(t, depth - 2.95, .36, .36, .7, .76, '#26282a'); crate(t, depth - 2.95, .06, .06, .03, .7, '#8f9698'); }
  for (const y of [1.5, 2.05, 2.6]) { crate(m, depth - .2, L * .66, .3, y, y + .05, glow, undefined, 2); for (let t = a + L * .19; t < b - L * .19; t += .3) crate(t, depth - .22, .1, .1, y + .05, y + .22 + R() * .16, ['#7c9a8b', '#b8643f', '#d6a54b', '#cfd8da'][Math.floor(R() * 4)], undefined, 1.2); }
  for (let t = a + 1.2; t < b - .8; t += 2.3) { crate(t, 1.5, .8, .8, .7, .76, '#5d4231'); crate(t, 1.5, .1, .1, .03, .7, '#26282a'); for (const e of [-.75, .75]) { crate(t + e, 1.5, .42, .42, .4, .48, tint); crate(t + e * 1.25, 1.5, .07, .42, .48, .95, tint); } crate(t, 1.5, .3, .3, 2.5, 2.8, glow, undefined, 2.2); crate(t, 1.5, .02, .02, 2.8, y1, '#222'); }
};
const pharmacy = q => { const { a, b, depth, crate, R } = q, C = ['#c8323a', '#2f6fae', '#e6b33c', '#3d8c5b', '#efeee8', '#8e4b8c']; for (let t = a + 1.2; t < b - .8; t += 1.9) { crate(t, 3.2, .7, 3.2, .03, 1.5, '#dfe2e2'); for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) for (const e of [-.37, .37]) crate(t + e, 1.9 + i * .42, .08, .34, .25 + j * .42, .5 + j * .42, C[Math.floor(R() * 6)], undefined, 1.1); } crate((a + b) / 2, depth - .1, b - a - .6, .1, 2.2, 2.8, '#c8202d', undefined, 1.3); };
const car = q => { const { a, b, crate } = q, m = (a + b) / 2; for (const [o, c] of b - a > 9 ? [[-3.1, '#d9dcdc'], [3.1, '#39454f']] : [[0, '#b9a26c']]) { crate(m + o, 2.4, 4.7, 1.85, .32, .8, c, undefined, 1.15); crate(m + o + .1, 2.4, 2.7, 1.6, .8, 1.28, '#20272c', c); for (const e of [-1.5, 1.5]) crate(m + o + e, 1.5, .66, .2, .03, .68, '#17191a'); crate(m + o - 2.34, 2.4, .05, 1.5, .62, .7, '#fff3d8', undefined, 2); } crate(m, q.depth - .1, 3, .08, 1.2, 2.6, '#cfd8da', undefined, 1.4); };

const shop = (F, f, t0, t1, o) => F.k.lod > 1 ? slab(F.k, f, t0, t1, 0, o.y1, -.5, o.set, '#56636a', { top: false, left: false, right: false }) : open(F, f, t0, t1, o);
const fascia = (k, f, t0, t1, y0, c, o = .14, finish = 0) => slab(k, f, t0, t1, y0, 5.06, -.5, o, c, { finish, lo: .86 });
const pier = (k, f, t, w, c, { o = .16, y1 = 5.06, finish = 0 } = {}) => slab(k, f, t - w / 2, t + w / 2, 0, y1, -.5, o, c, { finish, top: false, lo: .78 });
const soffit = (k, f, t0, t1, y) => quad(k, [f.at(t0, -.5, y), f.at(t1, -.5, y), f.at(t1, .14, y), f.at(t0, .14, y)], [tone(k, '#55534e')], [0, -1, 0]);
const canopy = (k, f, t0, t1, y, out, c = '#eeece6') => { slab(k, f, t0, t1, y, y + .24, 0, out, c); for (const t of [t0 + .5, t1 - .5]) slab(k, f, t - .03, t + .03, y + .24, y + 1.3, 0, .06, '#9aa0a2'); };
const row = (F, f, list, o) => { const { k } = F; for (const [t0, t1, more = {}] of list) { shop(F, f, t0 + .25, t1 - .25, { y1: 4.2, set: -.34, depth: 6, plinth: .16, transom: 2.9, cols: Math.max(2, Math.round((t1 - t0) / 1.9)), ...o, ...more }); soffit(k, f, t0, t1, 4.19); } };

const west = (F, S) => {
  const { k } = F;
  { const f = frame([11.1, -20.1], [30.7, -21]), g = frame([30.7, -21], [41.7, -21.3]), h = frame([41.7, -21.3], [74.4, -28.4]), c = '#e9e7e1';
    row(F, f, [[.1, 9.8, { theme: gym, doors: [5], wall: '#3d3f40', back: '#55585a', floor: '#3b3a38', seed: 3 }], [9.8, f.L, { theme: gym, wall: '#3d3f40', back: '#55585a', floor: '#3b3a38', seed: 4 }]], {}); row(F, g, [[0, g.L, { theme: lobby('#8f6844', 2), doors: [5.5], wall: '#dcd6ca', floor: '#aaa396', seed: 5 }]], {});
    row(F, h, [[0, 10.6, { theme: office('#d08a2c'), doors: [5.3], wall: '#d6d0c3', back: '#c2bcae', seed: 6 }], [10.6, 21.6, { theme: cafe, doors: [16], wall: '#cdbb9a', back: '#617b72', seed: 7 }], [21.6, h.L, { theme: clothes(), doors: [27], wall: '#ded9cd', back: '#cfc9bc', seed: 8 }]], {});
    for (const q of [f, g, h]) { fascia(k, q, 0, q.L, 4.2, c, .3); slab(k, q, 0, q.L, 4.2, 4.32, .3, .36, '#bdbab2'); }
    for (const [q, l] of [[f, [.15, 9.8]], [g, [0]], [h, [0, 10.6, 21.6, h.L - .15]]]) for (const t of l) pier(k, q, Math.max(.2, t), .42, c, { o: .22 });
    S.on(f, 'equinox', 9.9, .38, 4.7, 3.7); S.on(g, 'wework', 5.5, .38, 4.68, 2.4); S.on(f, 'pd', 2, -.42, 1.7, .7); S.on(h, 'pa', 12, -.42, 1.6, .6); S.on(h, 'menu', 19.4, -.42, 1.8, 1.1); S.on(h, 'pc', 31.6, -.42, 1.7, .7); S.on(h, 'n60', 16, .38, 4.7, 3.2); }
  { const f = frame([101.9, -24.2], [122, -28.2]), g = frame([122, -28.2], [162.8, -28.2]), c = '#26292b';
    row(F, f, [[0, 10, { theme: bar('#ff9a5a', '#7b2f2a'), doors: [5], wall: '#3a2b2a', back: '#55302c', floor: '#3a302a', seed: 11 }], [10, f.L, { theme: bar('#ffb870', '#31484f'), wall: '#3a2b2a', back: '#473437', floor: '#3a302a', seed: 12 }]], { bar: '#17191a' });
    row(F, g, [[0, 9.6, { theme: lobby('#a9784c', 2), doors: [4.8], wall: '#e3ded3', floor: '#c2bbae', seed: 13 }], [9.6, 19.4, { theme: clothes('#1d4f8a', ['#1d4f8a', '#e7e2d6', '#c9a15c', '#3b6a93']), doors: [14.5], wall: '#ece7da', back: '#dfe7ea', seed: 14 }], [19.4, 30.4, { theme: cafe, doors: [25], wall: '#c9b89b', back: '#6b4a3c', seed: 15 }], [30.4, g.L, { theme: clothes(), doors: [35.5], wall: '#dcd7cb', back: '#c4bfb2', seed: 16 }]], { bar: '#17191a' });
    for (const q of [f, g]) fascia(k, q, 0, q.L, 4.2, c, .2);
    for (const [q, l] of [[f, [.2, 10, f.L - .2]], [g, [9.6, 19.4, 30.4, g.L - .2]]]) for (const t of l) pier(k, q, t, .4, '#3a3f42');
    S.on(f, 'lucky', 5, .24, 4.72, 4.2); S.on(f, 'pd', 11.4, -.42, 1.7, .7); S.on(f, 'pb', 18.4, -.42, 1.7, .7); S.on(g, 'warby', 14.5, .22, 4.65, 3.9); S.on(g, 'open', 21, -.42, 2, .7); S.on(g, 'menu', 28.6, -.42, 1.7, 1.2); S.on(g, 'pa', 39, -.42, 1.7, .7); canopy(k, g, 1.4, 8.2, 3.5, 2, '#3a3f42'); }
  { const f = frame([83.3, 15.8], [56.4, 16.3]), c = '#77797a';
    row(F, f, [[0, 9, { theme: bar('#ffc98a', '#5b4a35'), wall: '#4b443d', back: '#6a5a48', floor: '#574a3d', seed: 21 }], [9, 18, { theme: bar('#ffc98a', '#3e5448'), doors: [13.4], wall: '#4b443d', back: '#6a5a48', floor: '#574a3d', seed: 22 }], [18, f.L, { theme: lobby('#6f5340', 1), doors: [22.5], wall: '#d3cdc1', floor: '#9d968a', seed: 23 }]], { bar: '#202325' });
    fascia(k, f, 0, f.L, 4.2, c, .16, SURF.LIMESTONE); for (const t of [.35, 9, 18, f.L - .35]) pier(k, f, t, .7, c, { o: .2, finish: SURF.LIMESTONE }); awning(k, f, .9, 8.5, 3.9, { out: 1.5, drop: .5, colour: '#3c3f41', base: .02 }); awning(k, f, 9.5, 17.5, 3.9, { out: 1.5, drop: .5, colour: '#3c3f41', base: .02 }); S.on(f, 'n55', 22.5, .19, 4.62, 3.3); S.on(f, 'menu', 11.2, -.42, 1.7, 1.1); S.on(f, 'open', 7.4, -.42, 2.1, .7); }
  { const f = frame([165, 16.9], [96, 17.9]), W = f.L / 8, c = '#f0efeb', purple = ['#6d4a9c', '#3d3d58', '#d9d4e6'];
    for (let i = 0; i < 8; i++) {
      const a = i * W, b = a + W, theme = i === 3 ? lobby('#5a4a78', 2) : i === 4 ? bar('#c79bff', '#4b3a68') : i < 3 ? bar('#ffb98a', i % 2 ? '#47555a' : '#6a4a3a') : i === 7 ? office(purple[0]) : clothes('#2b2d2e', purple);
      shop(F, f, a + .75, b - .75, { y1: 3.9, set: -.55, depth: 6.2, plinth: .16, transom: 2.8, cols: 4, doors: i === 3 || i === 4 || i === 1 ? [a + W / 2] : [], theme, wall: i === 3 || i === 4 ? '#cfc6de' : '#d6d0c6', back: i === 3 ? '#7c62a8' : '#8d8a92', floor: '#77737a', seed: 30 + i });
      slab(k, f, a, a + .55, 0, 4.1, -.6, .05, '#8d9193'); slab(k, f, b - .55, b, 0, 4.1, -.6, .05, '#8d9193');
      slab(k, f, a + .55, a + .8, 0, 3.72, -.6, .34, c, { lo: .9 }); slab(k, f, b - .8, b - .55, 0, 3.72, -.6, .34, c, { lo: .9 }); slab(k, f, a + .95, b - .95, 3.9, 4.15, -.6, .34, c); 
      for (const [t, e] of [[a + .55, 1], [b - .55, -1]]) { const P = (u, y, o) => f.at(t + e * u, o, y), n = [f.n[0], 0, f.n[1]], col = [tone(k, c, .97)]; quad(k, e > 0 ? [P(0, 3.72, .34), P(.25, 3.72, .34), P(.4, 3.9, .34), P(.4, 4.15, .34)] : [P(.25, 3.72, .34), P(0, 3.72, .34), P(.4, 4.15, .34), P(.4, 3.9, .34)], col, n); quad(k, [P(0, 3.72, -.5), P(0, 3.72, .34), P(.4, 4.15, .34), P(.4, 4.15, -.5)], col, [-f.u[0] * e, .9, -f.u[1] * e]); }
    }
    slab(k, f, 0, f.L, 4.1, 5.06, -.5, .05, '#8d9193', { lo: .9 }); S.on(f, 'yotel', 3.5 * W, .12, 4.62, 3.7); for (const t of [5.5, 6.55]) S.on(f, 'band', t * W, .1, 4.6, 6.2); S.on(f, 'pb', 1.15, .08, 2, .6); S.on(f, 'pd', 4 * W, .08, 2, .74); S.on(f, 'menu', 1.3 * W, -.64, 1.8, 1.2); canopy(k, f, 3 * W + .8, 4 * W - .8, 3.3, 2.2, '#f0efeb'); }
};
const mid = (F, S) => {
  const { k } = F;
  { const f = frame([232.5, 15.3], [182.9, 16]), c = '#8a5f4d', p = '#b9b9b4';
    row(F, f, [[0, 8, { theme: cafe, doors: [4], wall: '#e9e1cf', back: '#a9c7dd', floor: '#8a7c68', seed: 41 }], [8, 19.5, { theme: bar('#ffce8f', '#6b3a2c'), doors: [], wall: '#5b4434', back: '#8a4b38', floor: '#5d4a3a', seed: 42 }], [19.5, 31, { theme: bar('#ffce8f', '#3e5448'), doors: [25], wall: '#5b4434', back: '#8a4b38', floor: '#5d4a3a', seed: 43 }], [31, 40, { theme: cafe, doors: [], wall: '#b98a5c', back: '#4f6b4a', floor: '#77695a', seed: 44 }], [40, f.L, { theme: cafe, doors: [42.4], wall: '#b98a5c', back: '#4f6b4a', floor: '#77695a', seed: 45 }]], { bar: '#1f2224' });
    fascia(k, f, 0, f.L, 4.2, '#2b2e30', .16); for (const t of [.3, 8, 19.5, 31, f.L - .3]) { pier(k, f, t, .56, c, { finish: SURF.BRICK }); slab(k, f, t - .36, t - .28, 0, 5.06, .1, .24, p); slab(k, f, t + .28, t + .36, 0, 5.06, .1, .24, p); }
    S.on(f, 'ben', 4, .2, 4.66, 3.5); S.on(f, 'tuscan', 13.7, .2, 4.64, 4.6); S.on(f, 'shake', 39, .2, 4.64, 4.2); S.on(f, 'burger', 35.9, .2, 4.64, .72); awning(k, f, 8.6, 19, 4, { out: 1.6, drop: .6, colour: '#7a2f28', base: .02 }); awning(k, f, 20, 30.6, 4, { out: 1.6, drop: .6, colour: '#7a2f28', base: .02 }); canopy(k, f, 31.4, 49, 3.45, 1.7, '#3b4043'); S.on(f, 'menu', 46.8, -.42, 1.9, 1.5); S.on(f, 'menu', 1.4, -.42, 1.8, 1); S.on(f, 'open', 28, -.42, 2, .7); S.on(f, 'pc', 32.3, -.42, 1.7, .7); }
  { const f = frame([265.1, 14.8], [242.8, 15.4]), g = frame([242.8, 15.4], [232.5, 15.3]), h = frame([270.7, 18.3], [265.1, 14.8]), c = '#33322f';
    row(F, h, [[.2, h.L, { theme: bank, doors: [2.6], wall: '#e4e6e6', back: '#1d5b9e', floor: '#8f8a80', seed: 50, right: false }]], {}); row(F, f, [[0, 8.4, { theme: bank, doors: [6], wall: '#e4e6e6', back: '#d9dfe3', floor: '#8f8a80', seed: 51, left: false }], [8.4, 15, { theme: office('#2f9fd6'), doors: [11.7], wall: '#f0f0ee', back: '#4fb2df', seed: 52 }], [15, f.L, { theme: pharmacy, doors: [], wall: '#e9eae8', back: '#dedfda', floor: '#b3aea3', seed: 53 }]], {});
    shop(F, g, .25, g.L - .25, { y1: 3.9, set: -.34, depth: 6, plinth: .16, transom: 2.8, cols: 5, doors: [4.4], theme: pharmacy, wall: '#e9eae8', back: '#dedfda', floor: '#b3aea3', seed: 54 });
    for (const q of [f, h]) fascia(k, q, 0, q.L, 4.2, c, .2); slab(k, g, 0, g.L, 3.9, 4.5, -.5, .2, c); for (const [q, t] of [[f, .2], [f, 8.4], [f, 15], [f, 22], [g, 10]]) pier(k, q, t, .4, '#6b5747', { y1: q === g ? 3.95 : 5.06 });
    S.on(f, 'chase', 4, .22, 4.64, 2.7); S.on(f, 'att', 11.7, .22, 4.64, 2.1); S.on(f, 'cvs', 18.8, .22, 4.62, 3.6); S.on(g, 'cvs', 4.6, .22, 4.2, 3); S.on(h, 'chase', 2.8, .22, 4.64, 2.6); S.on(f, 'pb', 9.3, -.42, 1.7, .6); S.on(f, 'pa', 17, -.42, 1.7, .7); }
  { const f = frame([HOARDING[0], HOARDING[2]], [HOARDING[1], HOARDING[2]]); S.on(f, 'boston', 38.8, .05, 1.35, 7.4); S.on(f, 'coming', 10, .05, 1.5, 5); S.on(f, 'coming', 63, .05, 1.5, 5); for (const [t, n] of [[3, 'pa'], [18, 'pb'], [56, 'pc'], [70.6, 'pd']]) S.on(f, n, t, .05, 1.35, 1.2); }
  { const f = frame([CANOPY[0] - 5, CANOPY[1]], [CANOPY[0] + 5, CANOPY[1]]); S.on(f, 'courthouse', 5, 1.72, 3.17, 2.5); S.on(f, 't', 10.8, .68, 3.5, .84); S.on(f, 't', 10.8, .52, 3.5, .84, true); }
};
const common = (F, S) => {
  const { k } = F;
  { const f = frame([348.8, 13.1], [293.1, 15.8]), c = '#e6e8e6', m = '#a9b2b6';
    row(F, f, [[0, 9.3, { theme: clothes('#2b2d2e', ['#1f4f8a', '#e7eef2', '#b9cfdd', '#dcd2c0']), doors: [], wall: '#eef1f2', back: '#9fc0d6', seed: 61 }], [9.3, 18.6, { theme: clothes('#2b2d2e', ['#1f4f8a', '#e7eef2', '#b9cfdd', '#dcd2c0']), doors: [10.9], wall: '#eef1f2', back: '#9fc0d6', seed: 62 }], [18.6, 37.2, { theme: lobby('#b07f52', 2), doors: [25.6, 30.4], depth: 6.8, wall: '#e9e6de', floor: '#c9c4b9', seed: 63, transom: 3 }], [37.2, 46.4, { theme: cafe, doors: [], wall: '#cbb58e', back: '#2f5a48', floor: '#7c6a55', seed: 64 }], [46.4, f.L, { theme: cafe, doors: [47.9], wall: '#cbb58e', back: '#2f5a48', floor: '#7c6a55', seed: 65 }]], { bar: '#6f787c' });
    fascia(k, f, 0, 18.4, 4.2, '#2b2e30', .16); fascia(k, f, 37.4, f.L, 4.2, '#2b2e30', .16); fascia(k, f, 18.4, 37.4, 4.2, c, .16); for (const t of [.25, 9.3, 18.6, 37.2, 46.4, f.L - .25]) pier(k, f, t, .5, m);
    canopy(k, f, 19.6, 36.2, 3.55, 3.4); for (let t = 20; t <= 36; t += 2) { slab(k, f, t - .05, t + .05, 3.3, 3.55, .1, 3.3, '#dfe2e1'); } for (const t of [21, 35]) k.cyl(...f.p(t, 3), .1, .1, 0, 3.5, '#dfe2e1', { seg: 8, cap: false });
    S.on(f, 'n101', 27.9, 3.42, 3.68, 3.4); S.on(f, 'mercury', 10.9, .2, 4.64, 3.7); S.on(f, 'starbucks', 46.6, .2, 4.64, 4.6); S.on(f, 'siren', 43.2, .2, 4.64, .8); S.on(f, 'menu', 51.4, -.42, 1.9, 1.5); S.on(f, 'pc', 40, -.42, 1.7, .7); S.on(f, 'pa', 7.4, -.42, 1.7, .7); S.on(f, 'open', 53.6, -.42, 2.1, .6); }
  { const line = [[419.9, 13.4], [394.3, 16.7], [386.9, 14.7], [379.7, 13.9], [375.4, 15.2], [371.7, 17.5], [368.9, 21.6]], c = '#f0f0ec', look = [[bank, '#d9e4dd', '#0f6a4c'], [clothes(), '#ece8dd', '#d9d2c4'], [bar('#ff6a5a', '#2b2d30'), '#3a3b40', '#55282b']];
    for (let i = 0; i < line.length - 1; i++) {
      const f = frame(line[i], line[i + 1]), part = (a, b, [theme, wall, back], o = {}) => shop(F, f, a, b, { y1: 4.3, set: -.3, depth: f.L > 20 ? 6.4 : 4.6, plinth: .14, transom: 3, cols: Math.max(1, Math.round((b - a) / 1.8)), bar: '#8c9598', theme, wall, back, floor: '#8c867b', seed: 70 + i, ...o });
      if (!i) { part(.3, 8.4, look[0], { doors: [4.3] }); part(8.7, 17.2, look[1], { doors: [13] }); part(17.5, f.L, look[1], { right: false, seed: 77 }); for (const t of [.15, 8.55, 17.35]) pier(k, f, t, .34, c, { o: .1 }); } else part(0, f.L, look[2], { left: false, right: false, room: f.L > 4.6, doors: i === 2 ? [3.6] : [] });
      slab(k, f, -.06, f.L + .06, 4.3, 5.06, -.4, .5, c, { lo: .9 }); slab(k, f, -.06, f.L + .06, 3, 3.1, -.3, .2, c); pier(k, f, f.L, .24, c, { o: .06 });
      if (!i) { S.on(f, 'mt', 4.3, .54, 4.68, 2.8); S.on(f, 'everlane', 13, .54, 4.68, 3.4); S.on(f, 'atm', 7.3, -.36, 1.5, .7); S.on(f, 'pa', 20, -.36, 1.7, .7); } if (i === 2) S.on(f, 'f1', 3.6, .54, 4.7, 3.2); if (i === 1) S.on(f, 'pd', 2, -.36, 1.7, .7);
    } }
};
const east = (F, S) => {
  const { k } = F, c = '#ebeae5';
  const steps = [[[534.2, 17.6], [521, 18.5]], [[520.8, 16.4], [507.5, 17.3]], [[507.5, 15], [494.2, 15.9]], [[494.1, 13.6], [478.1, 14.7]], [[478, 13.5], [463.5, 14.6]], [[463.9, 19.3], [447, 20.2]]];
  const use = [[clothes('#2b2d2e', ['#25354d', '#3c567a', '#6f8cab', '#c9c2b2']), '#b08a63', '#7c3f32'], [clothes('#2b2d2e', ['#25354d', '#3c567a', '#6f8cab', '#c9c2b2']), '#b08a63', '#7c3f32'], [lobby('#a5744a', 2), '#e9e3d6', '#c9b291'], [car, '#e9ebeb', '#bfc6c9'], [car, '#e9ebeb', '#bfc6c9'], [cafe, '#cdbb9a', '#50685a']], door = [null, 6.6, 6.6, 8, 7.2, 8.4];
  steps.forEach(([a, b], i) => {
    const f = frame(a, b), [theme, wall, back] = use[i];
    shop(F, f, .6, f.L - .6, { y1: 4.3, set: -.5, depth: 6.2, plinth: .14, transom: 3, cols: 6, bar: '#24282a', theme, wall, back, floor: i === 2 ? '#c4bcae' : '#a8a398', doors: door[i] ? [door[i]] : [], seed: 80 + i });
    pier(k, f, .3, .6, c, { o: .42 }); pier(k, f, f.L - .3, .6, c, { o: .42 }); slab(k, f, 0, f.L, 4.3, 5.06, -.5, .42, c, { lo: .92 }); soffit(k, f, .6, f.L - .6, 4.29);
    if (i === 2) { canopy(k, f, 3, 10.2, 3.6, 3, '#eeece6'); for (let t = 3.2; t < 10; t += .5) slab(k, f, t, t + .3, 3.52, 3.6, .05, 2.95, '#a5744a'); S.on(f, 'n133', 6.6, 3.02, 3.72, 2.6); }
    if (i === 1) S.on(f, 'levis', 6.6, .46, 4.68, 1.5); if (i === 3) S.on(f, 'lucid', 8, .46, 4.68, 2.8); if (i === 0) S.on(f, 'pb', 2, -.58, 1.7, .7); if (i === 4) S.on(f, 'pa', 2, -.58, 1.7, .7); if (i === 5) { S.on(f, 'menu', 12, -.58, 1.9, 1.5); S.on(f, 'open', 4, -.58, 2.1, .7); }
  });
  for (const [a, b, n, o] of [[[495, -17.7], [500.5, -18.1], 0], [[500.3, -15.1], [508.8, -15.5], 1], [[508.9, -14], [531.2, -14.4], 2]]) {
    const f = frame(a, b), s = '#eae6dd';
    if (n < 2) { shop(F, f, .4, f.L - .4, { y1: 4.3, set: -.4, depth: 5.6, plinth: .3, transom: 3, cols: 3, bar: '#5a4c3d', theme: lobby('#8a5c3a', 1), wall: '#e4dccd', floor: '#b9b1a3', seed: 90 + n }); } else {
      shop(F, f, .5, 15, { y1: 4.3, set: -.9, depth: 6, plinth: .14, transom: 3, cols: 8, doors: [7.75], bar: '#5a4c3d', theme: lobby('#8a5c3a', 2), wall: '#e4dccd', floor: '#b9b1a3', seed: 92 });
      for (let j = 0; j < 9; j++) slab(k, f, 16.1, 21.6, .05 + j * .4, .41 + j * .4, -.5, -.42, '#6d6459', { lo: .9 }); slab(k, f, 16.1, 21.6, 3.65, 4.3, -.5, -.3, s); pier(k, f, 15.55, 1.1, s, { finish: SURF.LIMESTONE }); canopy(k, f, 2.5, 13, 3.6, 2.6, '#8b6a4a'); S.on(f, 'regis', 7.75, 2.64, 3.72, 2.4);
    }
    pier(k, f, .2, .6, s, { finish: SURF.LIMESTONE }); pier(k, f, f.L - .2, .6, s, { finish: SURF.LIMESTONE }); slab(k, f, 0, f.L, 4.3, 5.06, -.5, .2, s, { finish: SURF.LIMESTONE }); soffit(k, f, .4, f.L - .4, 4.29);
  }
  { const f = frame([459.9, -39.4], [485.7, -28.6]), s = '#d9d1c1';
    row(F, f, [[.3, 9.5, { theme: bar('#ffd39a', '#3b5866'), wall: '#4a4f55', back: '#5d7480', floor: '#5b4f43', seed: 95 }], [9.5, 18.7, { theme: bar('#ffd39a', '#3b5866'), doors: [14.1], wall: '#4a4f55', back: '#5d7480', floor: '#5b4f43', seed: 96 }], [18.7, f.L - .3, { theme: bar('#ffd39a', '#3b5866'), wall: '#4a4f55', back: '#5d7480', floor: '#5b4f43', seed: 97 }]], { bar: '#3a3530' });
    fascia(k, f, 0, f.L, 4.2, s, .2, SURF.LIMESTONE); for (const t of [.5, 9.5, 18.7, f.L - .5]) pier(k, f, t, 1, s, { o: .24, finish: SURF.LIMESTONE }); S.on(f, 'ocean', 14.1, .26, 4.64, 4.6); S.on(f, 'menu', 16.9, -.42, 1.7, 1); }
};
export const FRONTS = { west, mid, common, east };
