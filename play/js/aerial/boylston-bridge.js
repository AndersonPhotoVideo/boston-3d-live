import { rng } from './kit.js';
import { write, poster } from './cambridge-parts.js';
import { district } from './west-parts.js';
import { bridge, NORTH_CUT, SOUTH_CUT } from './boylston-bridge-plan.js';
import { pike, decks, beds, handOver, takeOver } from './boylston-bridge-pike.js';
import { backs, east, annex, berklee, EAST_RINGS, ANNEX, BERKLEE_RINGS } from './boylston-bridge-newbury.js';
import { lyrik, lyrikFront, TOWER, HOTEL, SMALL } from './boylston-bridge-lyrik.js';
import { row, northSide, church, infill, rowCorner, ROW_RINGS, CORNER_RINGS, NORTH_RINGS } from './boylston-bridge-row.js';

const nothing = { trees: [], lamps: [], twins: [], benches: [], racks: [], bins: [], papers: [], meters: [], posts: [], boxes: [], pots: [] };
const serif = 'Georgia, serif', fill = (c, q, ...r) => { c.fillStyle = q; c.fillRect(...r); };
const line = (c, text, x, y, size, q, { font = 'Trebuchet MS, Arial, sans-serif', weight = 700, max } = {}) => { c.font = `${weight} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = q; c.fillText(text, x, y, max); };
const LIGHT = ['lamp', 24, 24, (c, W, H) => fill(c, '#fff4d8', 0, 0, W, H)];
const mural = (c, W, H) => {
  const R = rng(37), g = c.createLinearGradient(0, 0, W, H); ['#1f4f7d', '#3c8a93', '#e8b04a', '#c9472f'].forEach((q, i) => g.addColorStop(i / 3, q)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.lineWidth = 9;
  for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(250,240,215,.75)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, H * .36 + i * 13 + Math.sin(x / 46) * 20); c.stroke(); }
  for (let i = 0; i < 11; i++) { const x = 22 + i * (W - 40) / 10, y = H * .36 + 26 + Math.sin(x / 46) * 20 + (R() - .5) * 44; c.fillStyle = ['#fff3d8', '#20242c', '#f2d06a'][i % 3]; c.beginPath(); c.ellipse(x, y, 10, 7, -.4, 0, 7); c.fill(); c.fillRect(x + 7, y - 38, 3.4, 38); }
};
const EAST_SIGNS = [
  LIGHT, ['taproom', 420, 44, write('BUKOWSKI TAVERN', '#f0d9a0', { weight: 800, font: serif, spread: '2px' })], ['dillons', 260, 48, write("Dillon's", '#f0dca6', { weight: 700, font: serif, size: .84 })], ['barfood', 260, 48, write('BAR · KITCHEN', '#f0dca6', { weight: 600, font: serif, size: .6 })],
  ['mural', 460, 230, mural], ['college', 760, 44, write('BERKLEE COLLEGE OF MUSIC', '#b3262b', { weight: 800, size: .86, spread: '2px' })],
  ['redflag', 90, 250, (c, W, H) => { fill(c, '#b3202a', 0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); line(c, 'Berklee', 0, 2, 58, '#fff', { weight: 800 }); c.restore(); }],
  ['menu', 260, 130, (c, W, H) => { const R = rng(9); fill(c, '#1e211f', 0, 0, W, H); for (let q = 0; q < 3; q++) { fill(c, '#e8a84a', 12 + q * 84, 10, 46, 8); for (let i = 0; i < 8; i++) { fill(c, '#d9d8cf', 12 + q * 84, 28 + i * 12, 26 + R() * 24, 4); fill(c, '#d9d8cf', 70 + q * 84, 28 + i * 12, 12, 4); } } }],
  ['pa', 96, 130, poster('#f0ead9', '#b3262b', '#1f3550', 23)], ['pb', 96, 130, poster('#1f5f6b', '#e9b44c', '#f3efe4', 28)], ['pc', 96, 130, poster('#e6e1ee', '#7a4da0', '#2b2433', 34)],
];
const art = (a, b, d, seed) => (c, W, H) => { const R = rng(seed); fill(c, a, 0, 0, W, H); for (let i = 0; i < 9; i++) { c.fillStyle = [b, d, '#f4efe2'][i % 3]; c.beginPath(); c.ellipse(W * R(), H * R(), 14 + R() * 34, 10 + R() * 30, R() * 3, 0, 7); c.fill(); } };
const number = (t, bg) => (c, W, H) => { fill(c, bg, 0, 0, W, H); line(c, t, W / 2, H * .54, H * .8, '#f4ecd8', { font: serif, max: W - 10 }); };
const WEST_SIGNS = [
  LIGHT, ...EAST_SIGNS.slice(-4), ['lyrik', 250, 44, write('LYRIK', '#f5f4ef', { weight: 800, spread: '8px' , bg: '#2b3134' })], ['thread', 300, 44, write('THREAD + LOOM', '#f5f4ef', { weight: 600, spread: '2px' , bg: '#2b3134' })], ['gelato', 300, 44, write('GELATO', '#f6c2cd', { weight: 800, spread: '5px' , bg: '#a8435c' })], ['coffee', 330, 44, write('COFFEE · BAKERY', '#f0dfb6', { weight: 600, font: serif , bg: '#2f4a42' })],
  ['vinyl', 300, 44, write('SECOND SPIN', '#f2b84a', { weight: 800, spread: '2px' , bg: '#2b3134' })], ['offices', 300, 44, write('1001 BOYLSTON', '#eef0f0', { weight: 600, spread: '3px' , bg: '#39444a' })], ['arta', 180, 190, art('#1f4f7d', '#e8b04a', '#c9472f', 5)], ['artb', 180, 190, art('#c9472f', '#1d2430', '#e9c06a', 12)], ['artc', 180, 190, art('#2f6a5a', '#e7a3b4', '#f0d27a', 19)],
  ['hynes', 560, 42, (c, W, H) => { fill(c, '#1f6a41', 0, 0, W, H); line(c, 'HYNES CONVENTION CENTER', W / 2, H * .54, 31, '#fff', { max: W - 20, font: 'Arial, sans-serif' }); }], ['bus', 210, 24, write('BUS  1  55', '#173f68', { weight: 800, size: .8 })],
  ['mart', 560, 48, write('24 HOUR MARKET', '#f3c23a', { weight: 800, spread: '3px' })], ['noodles', 460, 48, write('HAND-PULLED NOODLES', '#ef6a4a', { weight: 800 })], ['bakery', 330, 48, write('BREAD & BUTTER', '#f3e7c8', { weight: 700, font: serif })], ['strings', 330, 48, write('STRINGS & BOWS', '#f3e1b4', { weight: 700, font: serif })], ['market', 330, 48, write('CORNER GROCER', '#f2f0e8', { weight: 800 })],
  ['pourhouse', 380, 48, write('BOYLSTON TAP ROOM', '#f0d9a0', { weight: 800, font: serif })], ['n1085', 260, 48, write('1085 BOYLSTON', '#f3f1ea', { weight: 600 })], ['n1091', 140, 50, number('1091', '#234a3d')],
  ['books', 320, 46, write('USED BOOKS', '#f0dfb6', { weight: 700, font: serif, spread: '3px' })], ['florist', 320, 46, write('FENS FLORIST', '#dfeccb', { weight: 700, font: serif, spread: '2px' })], ['tailor', 320, 46, write('TAILOR · SHOE REPAIR', '#f2eee2', { weight: 700 })],
  ['parish', 150, 96, (c, W, H) => { fill(c, '#22302b', 0, 0, W, H); fill(c, '#e9e2cf', 6, 6, W - 12, H - 12); line(c, 'ST. CLEMENT', W / 2, 30, 19, '#22302b', { font: serif, max: W - 20 }); line(c, 'ALL ARE WELCOME', W / 2, 56, 12, '#22302b', { font: serif }); line(c, 'open daily', W / 2, 76, 12, '#6b5a3c', { font: serif, weight: 400 }); }],
];
const common = { street: bridge, home: 'backbay' }, run = list => F => { for (const f of list) f(F); }, pick = (list, ...ids) => list.filter(([id]) => ids.includes(id)), shared = ['lamp', 'menu', 'pa', 'pb', 'pc'];
const TINY = [[-665.2, 33.2], [-661.5, 33.2], [-661.5, 36.6], [-665.2, 36.6]], OVER = [...EAST_RINGS, ANNEX], CORNER = [TOWER, HOTEL, ...CORNER_RINGS], HEADHOUSE = [[-900.7, 12.5], [-896.5, 12.5], [-896.5, 23], [-900.7, 23]], REST = [...ROW_RINGS, ...NORTH_RINGS];
export const boylstonBridge = [
  district({ ...common, name: 'Boylston Street over the Mass Pike', key: 'boylston-bridge-pike', signs: pick(EAST_SIGNS, ...shared, 'taproom', 'dillons', 'barfood', 'mural'), x0: -860, x1: -655, height: 30, outline: [...OVER, NORTH_CUT, SOUTH_CUT, TINY], solid: OVER, draw: run([pike, decks, beds(-860, -600), backs, east, annex, handOver]) }),
  district({ ...common, street: { ...bridge, plan: nothing }, name: 'Berklee at 150 and 160 Massachusetts Avenue', key: 'boylston-bridge-berklee', signs: pick(EAST_SIGNS, ...shared, 'college', 'redflag'), x0: -860, x1: -655, height: 60, outline: BERKLEE_RINGS, draw: berklee }),
  district({ ...common, name: 'The corner of Boylston Street and Massachusetts Avenue', key: 'boylston-bridge-corner', signs: pick(WEST_SIGNS, ...shared, 'lyrik', 'thread', 'gelato', 'coffee', 'vinyl', 'offices', 'arta', 'artb', 'artc', 'hynes', 'bus'), x0: -861, x1: -860, height: 110, outline: [...CORNER, ...SMALL], solid: [...CORNER, HEADHOUSE], draw: run([lyrik, rowCorner]) }),
  district({ ...common, name: 'Boylston Street at Hemenway Street', key: 'boylston-bridge-row', signs: pick(WEST_SIGNS, ...shared, 'mart', 'noodles', 'bakery', 'strings', 'market', 'pourhouse', 'n1085', 'n1091', 'parish', 'books', 'florist', 'tailor'), x0: -1100, x1: -861, height: 24, outline: REST, draw: run([takeOver(bridge, -861), beds(-1200, -860), lyrikFront, row, northSide, church, infill]) }),
];
