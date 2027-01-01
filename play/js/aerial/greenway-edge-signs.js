import { write, poster } from './cambridge-parts.js';

const SANS = 'Arial, sans-serif', SERIF = 'Georgia, serif', wide = (text, colour, o = {}) => write(text, colour, { weight: 700, font: SANS, ...o });
const block = (bg, draw) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); draw(c, W, H); };
const stack = (bg, ...rows) => block(bg, (c, W, H) => rows.forEach(([text, colour, size, y, o]) => write(text, colour, { weight: 800, size, y, ...o })(c, W, H)));
const scene = (sky, low, draw) => block(sky, (c, W, H) => { c.fillStyle = low; c.fillRect(0, H * .62, W, H); draw(c, W, H); });
const blob = (c, x, y, r, colour) => { c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export const SIGNS = [
  ['panera', 380, 62, write('Panera Bread', '#3c4a2a', { weight: 700, font: SERIF, bg: '#e6dcc0' })], ['goulston', 300, 34, wide('goulston&storrs', '#f0eee6', { weight: 600 })], ['canopy', 260, 50, write('canopy', '#f4efe2', { weight: 500, font: SERIF })],
  ['n110', 160, 60, wide('110', '#2b2724', { weight: 700 })], ['n200', 360, 50, wide('200 STATE STREET', '#eef0ee', { weight: 600, spread: '4px' })], ['docksq', 460, 46, wide('DOCK SQUARE GARAGE', '#ffffff', { weight: 800, spread: '2px' })],
  ['dockbig', 420, 190, stack('#22468c', ['DOCK SQUARE', '#ffffff', .24, .28], ['PARKING GARAGE', '#ffffff', .2, .54], ['24 HOURS', '#ffd766', .15, .8])], ['pblade', 90, 330, stack('#22468c', ['P', '#ffffff', .22, .16], ...[...'PARKING'].map((l, i) => [l, '#ffffff', .07, .36 + i * .09]))],
  ['p0', 84, 114, poster('#f0ead9', '#35618a', '#2d3b45', 15)], ['p1', 84, 114, poster('#e6ddcc', '#b5533c', '#20302c', 28)],
  ['menu', 190, 96, (c, W, H) => { c.fillStyle = '#1f2321'; c.fillRect(0, 0, W, H); for (let q = 0; q < 3; q++) { c.fillStyle = '#d9a25a'; c.fillRect(10 + q * 61, 8, 36, 7); for (let i = 0; i < 7; i++) { c.fillStyle = '#d9d8cf'; c.fillRect(10 + q * 61, 24 + i * 10, 20 + i * 5 % 14, 4); c.fillRect(50 + q * 61, 24 + i * 10, 9, 4); } } }],
  ['bikes', 120, 220, stack('#1d3f63', ['BIKE', '#ffffff', .12, .22], ['SHARE', '#ffffff', .12, .36], ['Take one,', '#a9d8ef', .07, .62], ['ride it, park it', '#a9d8ef', .06, .72])],
  ['show0', 130, 210, scene('#e7c3a4', '#b5533c', (c, W, H) => { blob(c, W * .5, H * .42, 34, '#f4ead8'); blob(c, W * .5, H * .42, 20, '#35618a'); })], ['show1', 130, 210, scene('#a9c7cf', '#2f5f6b', (c, W, H) => { c.fillStyle = '#f2efe4'; c.beginPath(); c.moveTo(W * .5, H * .16); c.lineTo(W * .74, H * .6); c.lineTo(W * .5, H * .6); c.fill(); c.fillStyle = '#b8392f'; c.fillRect(W * .25, H * .62, W * .5, 10); })],
  ['show2', 130, 210, scene('#f0e2b6', '#55724f', (c, W, H) => { for (let i = 0; i < 7; i++) blob(c, W * (.2 + i % 4 * .2), H * (.3 + Math.floor(i / 4) * .2), 12, ['#c9563c', '#d9a441', '#7a4a78'][i % 3]); })], ['show3', 130, 210, scene('#d9dde0', '#3b4a5c', (c, W, H) => { c.fillStyle = '#c9563c'; c.fillRect(W * .28, H * .2, W * .44, H * .36); c.fillStyle = '#f4efe2'; c.fillRect(W * .34, H * .27, W * .32, 6); c.fillRect(W * .34, H * .34, W * .32, 6); })],
];
