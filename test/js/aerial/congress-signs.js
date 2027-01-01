import { write, poster } from './cambridge-parts.js';

const plate = (bg, draw) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); draw(c, W, H); };
const words = (c, text, x, y, px, colour, { weight = 700, font = 'Arial, sans-serif', align = 'center', max } = {}) => { c.font = `${weight} ${px}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = colour; c.fillText(text, x, y, max); };
const upright = (c, W, H, text, px, colour, opt) => { c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); words(c, text, 0, 2, px, colour, { max: H * .92, ...opt }); c.restore(); };
const SERIF = { font: 'Georgia, serif' };

export const SIGNS = [
  ['beacon', 330, 46, plate('#123a4a', (c, W, H) => { c.fillStyle = '#e7b23c'; c.beginPath(); c.moveTo(14, 36); c.lineTo(26, 8); c.lineTo(38, 36); c.fill(); words(c, 'BeaconBank', 52, H * .54, 34, '#f4f2ea', { align: 'left', max: W - 62 }); })],
  ['n26', 210, 40, write('26 CONGRESS', '#e9dfc8', { ...SERIF, bg: '#3a2c22', spread: '2px' })],
  ['lease', 150, 210, plate('#f2efe6', (c, W, H) => { c.fillStyle = '#1f5f8f'; c.fillRect(0, 0, W, 62); words(c, 'FOR LEASE', W / 2, 33, 25, '#fff', { weight: 800, max: W - 14 }); words(c, 'RETAIL', W / 2, 92, 26, '#22343f', { weight: 800 }); words(c, 'SPACE', W / 2, 122, 26, '#22343f', { weight: 800 }); c.fillStyle = '#d09a3c'; c.fillRect(20, 150, W - 40, 8); words(c, 'GROUND FLOOR', W / 2, 180, 14, '#22343f'); })],
  ['state53', 300, 46, write('53 STATE', '#eef2f3', { weight: 600, spread: '7px' })],
  ['office', 130, 230, plate('#2158a5', (c, W, H) => { words(c, 'OFFICE', W / 2, 44, 29, '#fff', { weight: 800 }); words(c, 'SPACE', W / 2, 78, 29, '#fff', { weight: 800 }); c.fillStyle = '#7fc4e8'; c.beginPath(); c.moveTo(0, 190); c.lineTo(46, 120); c.lineTo(84, 168); c.lineTo(W, 104); c.lineTo(W, H); c.lineTo(0, H); c.fill(); words(c, 'NOW LEASING', W / 2, 206, 16, '#123a6a', { weight: 800 }); })],
  ['twelve', 500, 34, plate('#2b2622', (c, W, H) => words(c, 'TWELVE  POST  OFFICE  SQUARE', W / 2, H * .55, 24, '#dcb45c', { ...SERIF, max: W - 20 }))],
  ['leaseb', 50, 220, plate('#b3262b', (c, W, H) => upright(c, W, H, 'NOW LEASING', 27, '#fff', { weight: 800 }))],
  ['fedex', 250, 42, plate('#f4f3ef', (c, W, H) => { words(c, 'FedEx', 70, H * .54, 32, '#4d2b82', { weight: 800, align: 'center' }); words(c, 'Office', 172, H * .54, 30, '#e8632c', { weight: 600 }); })],
  ['chase', 180, 40, plate('#1473d2', (c, W, H) => { words(c, 'CHASE', 78, H * .55, 26, '#fff', { weight: 800 }); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(140, 10, 18, 18); })],
  ['n121', 60, 28, write('121', '#e7e9ea', { weight: 700 })],
  ['n34', 300, 28, write('34 FEDERAL ST BUILDING', '#4b4338', { ...SERIF, weight: 700 })],
  ['n30', 160, 34, write('30 FEDERAL', '#e9e2d2', { weight: 700, bg: '#2a2c2e' })],
  ['n127', 46, 40, plate('#22272b', (c, W, H) => words(c, '127', W / 2, H * .54, 21, '#fff'))],
  ['schwab', 58, 280, plate('#17191b', (c, W, H) => upright(c, W, H, 'charles SCHWAB', 31, '#f2f2f0', { weight: 600 }))],
  ['n145', 60, 28, write('145', '#4a4a46', { ...SERIF, weight: 700 })],
  ['avail', 90, 110, plate('#1d3f86', (c, W, H) => { words(c, 'OFFICE', W / 2, 24, 17, '#fff', { weight: 800 }); words(c, 'SPACE', W / 2, 44, 17, '#fff', { weight: 800 }); words(c, 'AVAILABLE', W / 2, 66, 13, '#fff'); c.fillStyle = '#fff'; c.fillRect(16, 84, 58, 3); })],
  ['square', 56, 330, plate('#1b1e21', (c, W, H) => upright(c, W, H, 'POST OFFICE SQUARE', 25, '#e8e9e6', { weight: 500 }))],
  ['fidelity', 260, 52, plate('#23272a', (c, W, H) => { c.fillStyle = '#e0a526'; c.beginPath(); c.arc(28, H / 2, 17, 0, 7); c.fill(); c.fillStyle = '#23272a'; c.beginPath(); c.moveTo(18, 36); c.lineTo(28, 14); c.lineTo(38, 36); c.fill(); words(c, 'Fidelity', 54, 22, 33, '#f5f4ef', { align: 'left', weight: 700 }); words(c, 'INVESTMENTS', 58, 43, 11, '#f5f4ef', { align: 'left' }); })],
  ['cbuild', 330, 30, write('CONGRESS BUILDING', '#6a6253', { ...SERIF, weight: 700, spread: '5px' })],
  ['n211', 50, 30, write('211', '#5a5347', { ...SERIF, weight: 700 })],
  ['bagels', 150, 150, (c, W, H) => { c.strokeStyle = '#eef0ea'; c.lineWidth = 5; c.beginPath(); c.arc(W / 2, H / 2, 68, 0, 7); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, 34, 0, 7); c.stroke(); words(c, 'B', W / 2, H / 2 + 3, 46, '#eef0ea', { weight: 900, ...SERIF }); words(c, 'BETTER', W / 2, 25, 18, '#eef0ea', { weight: 900 }); words(c, 'BAGELS', W / 2, 127, 18, '#eef0ea', { weight: 900 }); }],
  ['high', 300, 64, write('99 HIGH', '#f3f4f2', { weight: 500, spread: '6px' })],
  ['citizens', 290, 56, (c, W, H) => { c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { c.save(); c.translate(28, H / 2); c.rotate(i * Math.PI / 4); c.fillRect(7, -4, 15, 8); c.restore(); } words(c, 'Citizens', 62, H * .54, 46, '#fff', { align: 'left', weight: 700, max: W - 66 }); }],
  ['lunette', 220, 36, write('LUNETTE OPTIC', '#e9d9ae', { weight: 600, spread: '4px' })],
  ['ego', 240, 36, write('E.G.O. MARKET', '#f1ece0', { weight: 800, spread: '2px' })],
  ['bwench', 190, 36, write('b.good', '#9fd06a', { weight: 800, font: 'Trebuchet MS, Arial, sans-serif' })],
  ['n230', 280, 36, write('230 CONGRESS', '#d9b35c', { weight: 700, spread: '3px' })],
  ['peabody', 480, 42, write('Peabody Office Furniture', '#2b2320', { weight: 800, size: .76 })],
  ['peab', 60, 210, plate('#3a2f2a', (c, W, H) => upright(c, W, H, 'PEABODY', 40, '#e8d9b6', { weight: 800 }))],
  ['sale', 60, 210, plate('#c79a3b', (c, W, H) => upright(c, W, H, 'SHOWROOM', 36, '#2b2320', { weight: 800 }))],
  ['menu', 210, 110, plate('#20231f', (c, W, H) => { for (let q = 0; q < 3; q++) { c.fillStyle = '#e8c46a'; c.fillRect(10 + q * 68, 8, 38, 7); c.fillStyle = '#d9d8cf'; for (let i = 0; i < 7; i++) { c.fillRect(10 + q * 68, 24 + i * 12, 22 + (i * 7 + q * 5) % 17, 4); c.fillRect(56 + q * 68, 24 + i * 12, 8, 4); } } })],
  ['open', 84, 36, write('OPEN', '#ff6a4d', { bg: '#241b1a', weight: 800 })],
  ['pa', 96, 130, poster('#eef0ea', '#2f6f86', '#2b2a28', 21)], ['pb', 96, 130, poster('#3f2c4b', '#e6a84c', '#efe6d8', 5)],
];
