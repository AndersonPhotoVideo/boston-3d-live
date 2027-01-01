import { rng } from './kit.js';
import { write, poster } from './cambridge-parts.js';

const plate = (bg, draw) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); draw(c, W, H); };
const words = (c, text, x, y, px, colour, { weight = 700, font = 'Arial, sans-serif', align = 'center', max } = {}) => { c.font = `${weight} ${px}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = colour; c.fillText(text, x, y, max); };
const spot = (c, x, y, r, colour) => { c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const upright = (c, W, H, text, px, colour, opt) => { c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); words(c, text, 0, 2, px, colour, { max: H * .92, ...opt }); c.restore(); };

export const SIGNS = [
  ['touchstone', 420, 40, write('TOUCHSTONE CLOSING', '#f1ead8', { weight: 600, spread: '4px', font: 'Georgia, serif' })],
  ['law', 230, 34, write('LAW OFFICES', '#f1ead8', { weight: 600, spread: '4px', font: 'Georgia, serif' })],
  ['doner', 330, 56, (c, W, H) => { spot(c, 28, H / 2, 24, '#b4261e'); words(c, 'B', 28, H * .54, 32, '#f6ecd6'); words(c, 'BOSTON DÖNER', 62, H * .54, 36, '#f6ecd6', { align: 'left', weight: 800, max: W - 66 }); }],
  ['higs', 350, 56, plate('#1b3f86', (c, W, H) => { c.fillStyle = '#b3232b'; c.fillRect(0, H - 16, W, 16); words(c, 'Higs Tickets', W / 2, 21, 36, '#fff', { font: 'Georgia, serif', weight: 800 }); words(c, 'CONCERTS  SPORTS  THEATRE', W / 2, H - 7, 12, '#fff'); })],
  ['dunkin', 300, 52, plate('#d5ccba', (c, W, H) => words(c, "DUNKIN'", W / 2, H * .54, 50, '#f0651f', { weight: 900, font: 'Arial Rounded MT Bold, Arial, sans-serif', max: W - 8 }))],
  ['causeway', 300, 56, (c, W, H) => { c.fillStyle = '#cdc8bb'; c.fillRect(0, 0, W, H); words(c, 'CAUSEWAY', W / 2, H * .55, 50, '#1f4f37', { weight: 900, font: 'Georgia, serif', max: W - 6 }); words(c, 'CAUSEWAY', W / 2 - 2, H * .55 - 2, 50, '#cf2a22', { weight: 900, font: 'Georgia, serif', max: W - 6 }); }],
  ['restbar', 300, 30, plate('#cdc8bb', (c, W, H) => words(c, 'RESTAURANT & BAR', W / 2, H * .55, 25, '#22262a', { weight: 800, max: W - 6 }))],
  ['heart', 210, 150, (c, W, H) => {
    c.fillStyle = '#dfe5e8'; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(W / 2 + s * (62 - i * 6), 62 + i * 15, 36 - i * 4, 8, s * -.5, 0, 7); c.fill(); }
    c.fillStyle = '#cf2f2c'; c.beginPath(); c.moveTo(W / 2, 136); c.bezierCurveTo(W / 2 - 92, 76, W / 2 - 54, 6, W / 2, 42); c.bezierCurveTo(W / 2 + 54, 6, W / 2 + 92, 76, W / 2, 136); c.fill(); words(c, 'BOS', W / 2, 74, 36, '#fff', { weight: 900 });
  }],
  ['harp', 300, 60, plate('#f0ece0', (c, W, H) => { words(c, 'THE HARP', W / 2, H * .55, 46, '#1f3b2c', { weight: 800, font: 'Georgia, serif' }); })],
  ['seven', 330, 44, plate('#1d6b45', (c, W, H) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, W, 7); c.fillStyle = '#e06a28'; c.fillRect(0, 7, W, 5); words(c, '7-ELEVEN', W / 2, 29, 27, '#fff', { weight: 800 }); })],
  ['sevenb', 84, 84, plate('#f5f3ec', (c, W, H) => { c.fillStyle = '#d33a26'; c.fillRect(14, 10, 56, 13); c.beginPath(); c.moveTo(70, 23); c.lineTo(46, 74); c.lineTo(30, 74); c.lineTo(52, 23); c.fill(); words(c, 'ELEVEN', W / 2, 50, 17, '#1d6b45', { weight: 900 }); })],
  ['nails', 64, 190, plate('#2557a4', (c, W, H) => upright(c, W, H, 'NAILS & SPA', 32, '#fff'))],
  ['chip', 250, 46, write('CHIP CITY', '#f4f0e4', { weight: 900, font: 'Trebuchet MS, Arial, sans-serif', spread: '3px' })],
  ['pnc', 350, 54, (c, W, H) => { spot(c, 28, H / 2, 25, '#ee7a22'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(28, 9); c.lineTo(44, 38); c.lineTo(12, 38); c.fill(); words(c, 'PNC BANK', 66, H * .54, 44, '#f4f4f2', { align: 'left', weight: 800, max: W - 70 }); }],
  ['pncb', 84, 110, plate('#1d3a78', (c, W, H) => { spot(c, W / 2, 40, 26, '#ee7a22'); words(c, 'PNC', W / 2, 88, 27, '#fff', { weight: 800 }); })],
  ['liquor', 430, 42, write('North Station Liquors', '#e0322b', { weight: 800, size: .84, font: 'Georgia, serif' })],
  ['liquorb', 64, 190, plate('#b3231f', (c, W, H) => upright(c, W, H, 'LIQUORS', 42, '#fff', { weight: 800 }))],
  ['boba', 200, 44, plate('#2d68b0', (c, W, H) => words(c, 'BOBA BAR', W / 2, H * .55, 30, '#f5cf44', { weight: 900 }))],
  ['halftime', 460, 58, (c, W, H) => { words(c, 'HALFTIME', 116, H * .55, 44, '#f5f2ea', { weight: 900, max: 222 }); words(c, 'KING OF PIZZA', 348, H * .55, 32, '#e13a2c', { weight: 900, max: 220 }); }],
  ['check', 46, 190, (c, W, H) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 17; j++) { c.fillStyle = (i + j) % 2 ? '#c62d26' : '#f4f0e6'; c.fillRect(i * W / 4, j * H / 17, W / 4 + 1, H / 17 + 1); } }],
  ['mural', 190, 190, plate('#23282b', (c, W, H) => { spot(c, W / 2, 82, 70, '#c9843c'); spot(c, W / 2, 82, 60, '#e8b84e'); const R = rng(4); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 10 + R() * 42; spot(c, W / 2 + Math.cos(a) * r, 82 + Math.sin(a) * r, 7, i % 4 ? '#b5362a' : '#4f7a3a'); } words(c, 'PIZZA BY THE SLICE', W / 2, 172, 18, '#f4f0e6', { weight: 800 }); })],
  ['sale', 240, 50, plate('#f2efe6', (c, W, H) => { words(c, 'PROPERTY FOR SALE', W / 2, 18, 22, '#1d3f76', { weight: 800, max: W - 20 }); words(c, 'RETAIL  RESTAURANT', W / 2, 38, 13, '#333'); })],
  ['santander', 280, 46, (c, W, H) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(26, 30, 20, 9, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(20, 28); c.quadraticCurveTo(14, 14, 26, 4); c.quadraticCurveTo(28, 16, 36, 27); c.fill(); words(c, 'Santander', 56, H * .55, 36, '#fff', { align: 'left', weight: 700, max: W - 60 }); }],
  ['canalst', 120, 300, plate('#ec6f86', (c, W, H) => { c.fillStyle = '#f7c95b'; c.fillRect(0, 170, W, 70); spot(c, W / 2, 96, 40, '#fff4e2'); words(c, 'GARDEN', W / 2, 34, 23, '#fff', { weight: 900 }); words(c, 'SEASON', W / 2, 205, 24, '#7a2340', { weight: 900 }); words(c, 'ON SALE NOW', W / 2, 270, 14, '#fff'); })],
  ['cvs', 400, 54, (c, W, H) => { c.fillStyle = '#cc1f2b'; c.beginPath(); c.moveTo(28, 47); c.bezierCurveTo(-10, 22, 12, -2, 28, 15); c.bezierCurveTo(44, -2, 66, 22, 28, 47); c.fill(); words(c, 'CVS', 64, H * .54, 48, '#d8232f', { align: 'left', weight: 900 }); words(c, 'pharmacy', 176, H * .54, 42, '#d8232f', { align: 'left', weight: 500, max: W - 180 }); }],
  ['avenir', 190, 40, write('AVENIR', '#eceae2', { weight: 400, spread: '9px' })],
  ['station', 300, 40, plate('#2a2d30', (c, W, H) => { spot(c, 20, 20, 17, '#fff'); c.fillStyle = '#17181a'; c.fillRect(8, 11, 24, 6); c.fillRect(17, 11, 6, 20); words(c, 'North Station', 48, 21, 27, '#fff', { align: 'left', max: 160 }); c.fillStyle = '#2f8f46'; c.fillRect(214, 8, 36, 24); c.fillStyle = '#ed8b1c'; c.fillRect(256, 8, 36, 24); })],
  ['tavern', 470, 52, write('TAVERN IN THE SQUARE', '#e0332a', { weight: 800, spread: '2px' })],
  ['rbp', 330, 30, write('RESTAURANT  BAR  PATIO', '#e0332a', { weight: 700, spread: '2px' })],
  ['lunch', 110, 40, write('LUNCH', '#f1eee6', { weight: 800, bg: '#1b1d1f' })], ['dinner', 110, 40, write('DINNER', '#f1eee6', { weight: 800, bg: '#1b1d1f' })], ['game', 110, 40, write('GAME', '#f1eee6', { weight: 800, bg: '#1b1d1f' })], ['brunch', 110, 40, write('BRUNCH', '#f1eee6', { weight: 800, bg: '#1b1d1f' })],
  ['court', 70, 300, plate('#1d2b3b', (c, W, H) => { c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); words(c, 'COURTYARD', -8, -8, 40, '#eef1f2', { weight: 500, max: 260 }); words(c, 'BY MARRIOTT', 50, 20, 13, '#eef1f2', { weight: 500 }); c.restore(); })],
  ['ab', 360, 44, write('A&B KITCHEN + BAR', '#e8a23a', { weight: 800, spread: '2px' })],
  ['n239', 120, 50, write('239', '#eceae4', { weight: 700 })], ['n251', 110, 44, plate('#d2c5a9', (c, W, H) => words(c, '251', W / 2, H * .55, 42, '#2f2a24', { weight: 800 }))],
  ['n226', 90, 90, (c, W, H) => { spot(c, W / 2, H / 2, 44, '#22272a'); words(c, '226', W / 2, H * .54, 40, '#efeadc', { weight: 600 }); }],
  ['gym', 300, 44, write('FITNESS CLUB', '#d52b27', { weight: 900, spread: '3px' })],
  ['rail', 150, 44, plate('#7b2f83', (c, W, H) => words(c, 'Commuter Rail', W / 2, H * .54, 20, '#fff'))],
  ['menu', 210, 110, (c, W, H) => { const R = rng(9); c.fillStyle = '#20231f'; c.fillRect(0, 0, W, H); for (let q = 0; q < 3; q++) { c.fillStyle = '#e8c46a'; c.fillRect(10 + q * 68, 8, 38, 7); for (let i = 0; i < 7; i++) { c.fillStyle = '#d9d8cf'; c.fillRect(10 + q * 68, 24 + i * 12, 20 + R() * 20, 4); c.fillRect(56 + q * 68, 24 + i * 12, 10, 4); } } }],
  ['atm', 90, 60, plate('#1d3a78', (c, W, H) => { c.fillStyle = '#8fd0ff'; c.fillRect(10, 10, W - 20, 30); words(c, 'ATM', W / 2, 51, 17, '#fff'); })],
  ['open', 84, 36, write('OPEN', '#ff6a4d', { bg: '#241b1a', weight: 800 })],
  ['pa', 96, 130, poster('#f0ead9', '#c9563c', '#2d3b45', 3)], ['pb', 96, 130, poster('#27495f', '#e9b44c', '#f3efe4', 8)], ['pc', 96, 130, poster('#e6c14a', '#1f6a45', '#20302c', 14)],
];
