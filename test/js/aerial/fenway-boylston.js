import { SURF, rng } from './kit.js';
import { write, poster } from './cambridge-parts.js';
import { bar as beam, district, rect } from './west-parts.js';
import { boylston, cobras } from './fenway-boylston-plan.js';
import { NORTH_EAST, NORTH_WEST } from './fenway-boylston-north.js';
import { SOUTH_EAST, SOUTH_WEST } from './fenway-boylston-south.js';

const sans = 'Trebuchet MS, Arial, sans-serif', cond = 'Arial Narrow, Arial, sans-serif';
const fill = (c, q, ...r) => { c.fillStyle = q; c.fillRect(...r); };
const line = (c, text, x, y, size, q, { font = sans, weight = 700, max } = {}) => { c.font = `${weight} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = q; c.fillText(text, x, y, max); };
const player = (bg, ink, seed) => (c, W, H) => {
  const R = rng(seed); const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, bg); g.addColorStop(1, ink); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.translate(W * .5, H * .55); c.rotate(-.7 + R() * .5); c.fillStyle = ['#b8632a', '#d9a13c', '#8c2b24'][seed % 3];
  for (const [x, y, r] of [[-34, 0, 30], [-4, 0, 22]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } fill(c, '#3a2418', 8, -5, 92, 10); fill(c, '#1e1410', 96, -9, 24, 18); c.fillStyle = '#1b120d'; c.beginPath(); c.arc(-12, 0, 9, 0, 7); c.fill(); c.strokeStyle = '#efe6d2'; c.lineWidth = 1.2; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(-46, i * 2); c.lineTo(112, i * 2); c.stroke(); } c.restore();
};
const SIGNS = [
  ['lamp', 24, 24, (c, W, H) => fill(c, '#fff4d8', 0, 0, W, H)],
  ['berklee', 74, 524, (c, W, H) => [...'BERKLEE'].forEach((t, i) => line(c, t, W / 2, H * (i + .55) / 7, 70, '#d8352c', { font: 'Arial, sans-serif', weight: 800 }))],
  ['price', 132, 282, (c, W, H) => { fill(c, '#1d4c9c', 0, 0, W, H); fill(c, '#f3c327', 0, 0, W, 74); line(c, 'SUNOCO', W / 2, 40, 30, '#1d4c9c', { weight: 800, max: W - 12 }); [['REGULAR', '3.19'], ['PLUS', '3.79'], ['ULTRA', '4.09']].forEach(([a, b], i) => { fill(c, '#f6f6f2', 10, 84 + i * 64, W - 20, 54); line(c, a, W / 2, 94 + i * 64, 13, '#1d4c9c'); line(c, b, W / 2, 118 + i * 64, 34, '#c9242b', { weight: 800 }); }); }],
  ['musicA', 190, 126, player('#1d4f86', '#0d1d36', 4)], ['musicB', 190, 126, player('#157f86', '#092f3a', 8)], ['musicC', 190, 126, player('#a32a2a', '#3a0d14', 15)],
  ['billA', 380, 156, (c, W, H) => { fill(c, '#1f5fa8', 0, 0, W, H); c.fillStyle = '#f2f4f4'; c.beginPath(); c.arc(70, 78, 48, 0, 7); c.fill(); c.fillStyle = '#c33028'; c.beginPath(); c.arc(70, 78, 30, 0, 7); c.fill(); line(c, 'GAME DAY', 248, 58, 52, '#fff', { weight: 800, max: 240 }); line(c, 'STARTS ON BOYLSTON', 248, 108, 24, '#cfe2f5', { max: 240 }); }],
  ['billB', 380, 156, (c, W, H) => { fill(c, '#efe9dc', 0, 0, W, H); fill(c, '#24503f', 0, 0, 120, H); line(c, 'FENS', 60, 64, 34, '#fff'); line(c, 'FEST', 60, 100, 34, '#e8c04a'); line(c, 'MUSIC IN THE PARK', 250, 56, 28, '#24503f', { max: 236 }); line(c, 'every Sunday', 250, 102, 26, '#a0442c', { weight: 400 }); }],
  ['board', 360, 200, (c, W, H) => { fill(c, '#16181a', 0, 0, W, H); line(c, 'FENWAY', W / 2, 54, 54, '#f0ede4', { font: 'Georgia, serif' }); line(c, 'LIVE TONIGHT', W / 2, 110, 36, '#e7683a', { weight: 800 }); line(c, 'pool · patio · records', W / 2, 160, 24, '#7fc3c9', { weight: 400 }); }],
  ['verb', 360, 176, (c, W, H) => { c.save(); c.translate(W / 2, H * .56); c.rotate(-.09); c.font = 'italic 700 150px "Segoe Script", "Brush Script MT", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeText('Verb', 0, 0, W * .9); c.fillStyle = '#fff'; c.fillText('Verb', 0, 0, W * .9); c.restore(); }],
  ['leasing', 300, 92, (c, W, H) => { line(c, 'NOW LEASING', W / 2, 28, 36, '#fff', { weight: 800, max: W - 10 }); fill(c, '#d2382c', 14, 52, W - 28, 4); line(c, 'RESTAURANT / RETAIL SPACE', W / 2, 74, 18, '#fff', { weight: 400, max: W - 10 }); }],
  ['instruments', 430, 40, write('INSTRUMENTS    LESSONS', '#b5232a', { weight: 800, size: .8 })], ['rentals', 430, 40, write('RENTALS    REPAIRS', '#b5232a', { weight: 800, size: .8 })],
  ['pick', 120, 136, (c, W, H) => { const p = e => { c.beginPath(); c.moveTo(W / 2, H - 4 - e); c.bezierCurveTo(W * .2, H * .78 - e, e, H * .4, e, H * .22); c.quadraticCurveTo(e, e, W * .3, e); c.lineTo(W * .7, e); c.quadraticCurveTo(W - e, e, W - e, H * .22); c.bezierCurveTo(W - e, H * .4, W * .8, H * .78 - e, W / 2, H - 4 - e); c.fill(); }; c.fillStyle = '#f4f1ea'; p(1); c.fillStyle = '#c0252b'; p(8); line(c, 'MUSIC', W / 2, 42, 27, '#fff', { weight: 800, max: 92 }); line(c, '& ARTS', W / 2, 70, 23, '#fff', { weight: 800, max: 74 }); }],
  ['sojuba', 380, 90, (c, W, H) => { c.font = `900 78px ${sans}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#1e9aa0'; c.lineWidth = 11; c.strokeText('SOJUBA', W / 2, H * .54, W - 20); c.fillStyle = '#f7f5ee'; c.fillText('SOJUBA', W / 2, H * .54, W - 20); }],
  ['sportsbar', 300, 46, write('SPORTS BAR', '#efe7d3', { weight: 700, font: 'Georgia, serif', spread: '3px' })], ['grill', 190, 46, write('GRILL', '#efe7d3', { weight: 700, font: 'Georgia, serif', spread: '5px' })],
  ['n1295', 320, 38, write('1295 BOYLSTON', '#f4f1e8', { weight: 600, spread: '2px' })], ['sunoco', 300, 66, write('SUNOCO', '#ffffff', { weight: 900, spread: '3px' })],
  ['chicken', 400, 44, write("DAVE'S HOT CHICKEN", '#f2c230', { weight: 900 })], ['halal', 400, 44, write('THE HALAL GUYS', '#f4c52f', { weight: 900, bg: '#b3262b' })], ['carbon', 340, 44, write('Carbon Health', '#f3f5f4', { weight: 600 })],
  ['bon', 200, 84, write('BON', '#f4f2ec', { weight: 300, size: .95, spread: '12px' })], ['bonroof', 300, 120, write('BON', '#c8486a', { weight: 800, size: .98, spread: '16px' })],
  ['yoga', 480, 48, (c, W, H) => { c.font = `700 42px ${sans}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.fillText('corepower', 50, H * .5, 220); c.fillStyle = '#ef8a3c'; c.fillText('YOGA', 290, H * .5, 180); c.strokeStyle = '#ef8a3c'; c.lineWidth = 7; c.beginPath(); c.arc(24, H / 2, 15, .6, 5.7); c.stroke(); }],
  ['sweetgreen', 330, 44, write('sweetgreen', '#ffffff', { weight: 700 })], ['chase', 240, 48, (c, W, H) => { line(c, 'CHASE', 96, H * .54, 42, '#f5f6f6', { weight: 800, max: 170 }); c.strokeStyle = '#3a7ccb'; c.lineWidth = 9; c.strokeRect(192, 10, 28, 28); }],
  ['rainbow', 340, 36, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, 0); ['#d8352c', '#e8902c', '#e9cf3a', '#3f9a55', '#2f6fb5', '#7a4da0'].forEach((q, i) => g.addColorStop(i / 5, q)); c.fillStyle = g; c.fillRect(0, 0, W, H); line(c, 'NOW LEASING', W / 2, H * .54, 25, '#fff', { weight: 800 }); }],
  ['citizen', 340, 40, write('THE CITIZEN', '#f0e9d8', { font: 'Georgia, serif', weight: 700, spread: '3px' })], ['banner1330', 92, 270, (c, W, H) => { fill(c, '#a82c2c', 0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); line(c, '1330', 0, 2, 84, '#fff', { weight: 800, font: cond }); c.restore(); }],
  ['n1330', 92, 46, write('1330', '#f6f4ee', { weight: 700, size: .8 })], ['saloniki', 380, 46, (c, W, H) => { line(c, 'saloniki', 116, H * .48, 42, '#f5f2ea', { weight: 800, max: 220 }); line(c, 'GREEK', 308, H * .52, 34, '#4aa0d0', { weight: 600, max: 130 }); }],
  ['coffee', 260, 48, write('coffee', '#f7f0e0', { weight: 700, font: 'Georgia, serif', size: .9 })], ['basho', 260, 52, write('BASHO', '#e8782c', { weight: 800, spread: '6px' })],
  ['fenwayhealth', 420, 42, write('FENWAY HEALTH', '#f4f6f6', { weight: 700, spread: '2px' })], ['ansin', 300, 40, write('ANSIN BUILDING', '#f1efe8', { weight: 700, spread: '2px' })],
  ['menu', 260, 130, (c, W, H) => { const R = rng(9); fill(c, '#1e211f', 0, 0, W, H); for (let q = 0; q < 3; q++) { fill(c, '#e8a84a', 12 + q * 84, 10, 46, 8); for (let i = 0; i < 8; i++) { fill(c, '#d9d8cf', 12 + q * 84, 28 + i * 12, 26 + R() * 24, 4); fill(c, '#d9d8cf', 70 + q * 84, 28 + i * 12, 12, 4); } } }],
  ['atm', 90, 60, (c, W, H) => { fill(c, '#123a6b', 0, 0, W, H); fill(c, '#8fd0ff', 10, 10, W - 20, 30); write('ATM', '#fff', { size: .3, y: .84 })(c, W, H); }],
  ['pa', 96, 130, poster('#f0ead9', '#b3262b', '#1f3550', 23)], ['pb', 96, 130, poster('#1f5f6b', '#e9b44c', '#f3efe4', 28)], ['pc', 96, 130, poster('#e6e1ee', '#7a4da0', '#2b2433', 34)],
  ['sox', 84, 190, (c, W, H) => { fill(c, '#1d3f7c', 0, 0, W, H); c.fillStyle = '#c8252d'; for (const x of [30, 52]) { c.fillRect(x - 7, 26, 14, 34); c.beginPath(); c.ellipse(x + 5, 64, 15, 9, 0, 0, 7); c.fill(); } fill(c, '#fff', 20, 24, 42, 5); line(c, 'BOSTON', W / 2, 98, 18, '#fff', { weight: 800 }); line(c, 'FENWAY', W / 2, 122, 17, '#fff', { weight: 800 }); fill(c, '#7fa4d6', 14, 142, W - 28, 3); line(c, 'welcome', W / 2, 162, 16, '#dce7f6', { weight: 400 }); }],
];

const POLE = '#a9a69d';
function cobra({ k, s, glow }, p, i) {
  const d = -p.s, h = 8.9; k.cyl(p.x, p.z, .17, .09, 0, h, POLE, { seg: 8, cap: false, finish: SURF.IRON }); k.cyl(p.x, p.z, .24, .22, 0, .5, '#8f8c84', { seg: 8, finish: SURF.CONCRETE });
  const at = (o, y) => [p.x, y, p.z + d * o]; beam(k, at(0, h - .1), at(.9, h + .45), .09, '#9ba0a1'); beam(k, at(.9, h + .45), at(2.5, h + .55), .08, '#9ba0a1'); k.box(p.x, p.z + d * 2.85, .3, .8, h + .42, h + .6, '#8d9394', { finish: SURF.IRON }); k.box(p.x, p.z + d * 2.9, .24, .5, h + .36, h + .42, '#f3ead2'); glow.push([p.x, h + .36, p.z + d * 2.9, '#ffdba6']);
  if (i % 2) return; const f = { u: [0, d], n: [-d, 0], at: (t, o, y) => [p.x - d * o, y, p.z + d * (.18 + t)] }; for (const y of [4.55, 6.6]) beam(k, at(0, y), at(1.02, y), .035, '#6d7273'); s.on(f, 'sox', .44, .01, 5.57, .88); s.on(f, 'sox', .44, -.01, 5.57, .88, true);
}
const draw = (list, x0, x1) => F => { for (const f of list) f(F); if (!F.far) cobras.forEach((p, i) => p.x >= x0 && p.x < x1 && cobra(F, p, i)); };
const SHARED = ['menu', 'pa', 'pb', 'pc', 'sox'], WEST = ['billA', 'billB', 'saloniki', 'coffee', 'basho', 'citizen', 'banner1330', 'n1330', 'fenwayhealth', 'ansin'];
const common = { street: boylston, home: 'fenway', height: 56 };
const EAST = [rect(467.5, 495.4, -49, -15.3), rect(440, 467.5, -49, -16), rect(417, 440, -49.4, -17), rect(362.5, 427.6, -78.5, -62.2), rect(364.4, 383, -62.2, -30), rect(386.4, 406.3, -62.2, -16.6), rect(299, 333, -92.1, -15.5), rect(406, 477.8, 17.2, 50.4), rect(301.6, 397.9, 16.3, 45)];
const PUMPS = [rect(489.3, 490.7, 22.4, 28.2), rect(502.8, 504.2, 22.4, 28.2), rect(484, 490, 32.3, 34.7), rect(486, 503, 13.3, 13.5)];
export const fenwayBoylston = [
  district({ ...common, name: 'Boylston Street in the Fenway, west', key: 'fenway-boylston-west', signs: SIGNS.filter(([n]) => SHARED.includes(n) || WEST.includes(n)), x0: -90, x1: 291, outline: [rect(215.3, 240.4, -50.5, -17.9), rect(246, 267.2, -46.6, -25.6), rect(197.8, 281, 15.9, 48.2), rect(170.8, 197.8, 16.2, 48)], draw: draw([...NORTH_WEST, ...SOUTH_WEST], -90, 291) }),
  district({ ...common, name: 'Boylston Street in the Fenway, east', key: 'fenway-boylston-east', signs: SIGNS.filter(([n]) => !WEST.includes(n)).map(([n, w, h, d]) => [n, Math.round(w * .86), Math.round(h * .86), c => { c.scale(.86, .86); d(c, w, h); }]), x0: 291, x1: 530, outline: [...EAST, rect(484.9, 508.8, 20.4, 30.3)], solid: [...EAST, ...PUMPS], draw: draw([...NORTH_EAST, ...SOUTH_EAST], 291, 530) }),
];
