import { shell, tiles, chair, round, register, plate, framed, words, lines, rng, mug, PI } from './shop-kit.js';
import { L, R, F, wood, steel } from './shop-more.js';
import { cannoli, pile, tray, lobstertail, fruit, cookies, cake, twined, stack, spool, strip, crooner, tin, longcase, espresso, GOLD } from './northend-kit.js';
import { MIKES } from './northend-spots.js';

const W = 9, D = 11.4, H = 3.45, blue = '#1e3f9a', walnut = '#54301b', FLAVOUR = [['Ricotta', 'the original'], ['Choc chip', 'ricotta'], ['Pistachio', 'ricotta'], ['Florentine', 'lace shell'], ['Choc dipped', 'ricotta'], ['Hazelnut', 'ricotta'], ['Espresso', 'ricotta'], ['Limoncello', 'ricotta']];

function left(k) {
  longcase(k, -2.55, -5.6, L, 6.2, { h: 1.36, d: .68, col: walnut, shelves: 2, fill: (j, y) => {
    for (let i = 0; i < 9; i++) { const x = -2.72 + i * .68; tray(k, x, y, .02, .56, .4); if (j) pile(k, x, y + .01, .02, PI / 2 * 0, 8, i % 3 === 2 ? 1 : 2, { dips: [['#fff4dc'], ['#3a1d10', '#fff4dc'], ['#7f9a4a'], ['#3a1d10']][i % 4], shell: i % 4 === 3 ? '#4a2413' : undefined, s: 1.25, dust: i % 2 === 0 }); else if (i % 3 === 0) for (let q = 0; q < 6; q++) lobstertail(k, x - .17 + q % 3 * .17, y + .01, -.07 + Math.floor(q / 3) * .18, PI / 2, 1.35); else if (i % 3 === 1) cookies(k, x, y + .01, .02, .5, .32, [['#e2b56a', '#c94a3a', '#e2b56a'], ['#5a3018', '#f3e6cc'], ['#7fae55', '#f2e3c4', '#d8654a']][i % 3]); else fruit(k, x, y + .01, .02, 8, .5); }
  } });
  k.at(-2.55, 0, -5.6, L, () => strip(k, 0, .885, .35, 0, 6.0, FLAVOUR, { h: .1, res: 260, rim: blue }));
}
function back(k) {
  longcase(k, -.75, -8.35, 0, 3.0, { h: 1.2, d: .62, col: walnut, shelves: 2, fill: (j, y) => { for (let i = 0; i < 5; i++) { const x = -1.2 + i * .6; if (j) { tray(k, x, y, .02, .5, .36); pile(k, x, y + .01, .02, 0, 7, 2, { s: 1.25, dips: [['#fff4dc'], ['#b98048'], ['#e9b8c4']][i % 3], dust: true }); } else cake(k, x, y, .02, .17, ['#fff4dc', '#6a3517', '#f3e0b8', '#e9c9c4', '#fff4dc'][i], ['#fffaf0', '#3f1d0e', '#d9a24a', '#c94a5a', '#fffaf0'][i], ['#c0392b', '#fff4dc', 0, '#fff', '#3f6b2c'][i]); } } });
  k.box(1.5, 0, -8.35, 1.5, 1.02, .62, walnut, { ...wood, solid: true }); k.box(1.5, 1.02, -8.35, 1.56, .045, .7, '#e9e2d2', { kind: 'marble', gloss: .7, bottom: true }); register(k, 1.75, 1.065, -8.4, PI, '#d9d4c6');
  twined(k, 1.12, 1.065, -8.25, .2, { band: blue }); twined(k, 1.1, 1.168, -8.27, -.1, { band: blue }); k.box(1.36, 1.065, -8.18, .16, .012, .22, '#f5f0e2', { seg: 1 });
  spool(k, 1.05, 2.35, -8.5, H, [1.1, 1.29, -8.27]); spool(k, -2.55, 2.35, -8.6, H, [-2.62, 1.5, -8.3]);
  k.box(-.5, 0, -D + .32, 6.4, .92, .56, '#c9ced2', { ...steel, solid: true }); k.box(-.5, .92, -D + .32, 6.44, .03, .6, '#dfe3e4', { ...steel, bottom: true });
  k.box(3.35, 0, -D + .42, 1.25, 2.1, .72, '#c3c8cb', { ...steel, solid: true }); for (const q of [-1, 1]) { k.quad([3.35 + q * .3 - .26, .3, -D + .785], [3.35 + q * .3 + .26, .3, -D + .785], [3.35 + q * .3 + .26, 1.95, -D + .785], [3.35 + q * .3 - .26, 1.95, -D + .785], '#e9f0ee', { glow: .55, n: [0, 0, 1] }); }
  espresso(k, -2.6, .95, -D + .34, 0); stack(k, -.95, -D + .3, .95, 6, 7, { band: blue, w: .27, d: .2, h: .105 }); stack(k, 1.05, -D + .3, .95, 5, 5, { band: blue, w: .27, d: .2, h: .105, tied: true });
  plate(k, -.55, 2.0, -D + .02, 0, 3.7, 1.0, 1000, (g, w, h) => {
    g.fillStyle = '#173481'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9d9a8'; g.lineWidth = 7; g.strokeRect(10, 10, w - 20, h - 20); words(g, 'CANNOLI', w / 2, h * .16, h * .19, '#fff6dc', { font: 'serif', weight: 'bold' });
    [['Plain ricotta', 'Chocolate chip', 'Chocolate dipped', 'Pistachio', 'Florentine'], ['Espresso', 'Hazelnut', 'Limoncello', 'Peanut butter', 'Amaretto']].forEach((c, j) => c.forEach((t, i) => words(g, t, w * (.06 + j * .5), h * (.35 + i * .12), h * .1, '#f4f6ff', { align: 'left', font: 'serif' }))); words(g, 'CASH IS QUICKER. SO IS KNOWING WHAT YOU WANT.', w / 2, h * .93, h * .06, '#e9d9a8', { font: 'plain', weight: 'bold' });
  }, { glow: .75 });
}
function right(k) {
  longcase(k, 2.75, -5.35, R, 4.2, { h: 1.36, d: .68, col: walnut, shelves: 2, fill: (j, y) => { for (let i = 0; i < 6; i++) { const x = -1.75 + i * .7; tray(k, x, y, .02, .58, .4); if (j ? i % 2 : i % 3 === 0) cookies(k, x, y + .01, .02, .52, .34, [['#f3e3b8', '#d8a04a'], ['#7a3b1c', '#e9c88a'], ['#e8c7cf', '#b9d69a', '#fff']][i % 3]); else if (i % 3 === 1) for (let q = 0; q < 6; q++) lobstertail(k, x - .17 + q % 3 * .17, y + .01, -.07 + Math.floor(q / 3) * .18, PI / 2, 1.35); else pile(k, x, y + .01, .02, 0, 8, 2, { s: 1.25, dips: ['#3a1d10', '#fff4dc'] }); } } });
  k.at(2.75, 0, -5.35, R, () => strip(k, 0, .885, .35, 0, 4.0, [['Lobster tail', 'no lobster'], ['Pignoli', 'by the pound'], ['Biscotti', 'by the pound'], ['Marzipan', 'not real fruit'], ['Sfogliatelle', 'say it slowly']], { h: .1, res: 260, rim: blue }));
  k.box(4.2, 0, -5.35, .5, .92, 4.2, '#c9ced2', { ...steel, solid: true }); k.at(4.2, 0, -5.4, R, () => { stack(k, -.9, 0, .92, 5, 6, { band: blue, w: .27, d: .2, h: .105 }); stack(k, .9, 0, .92, 4, 4, { band: blue, w: .27, d: .2, h: .105, tied: true }); });
}
const LAMPS = [[-1.6, -1.9], [1.6, -1.9], [-1.4, -5], [1.5, -5], [-1.4, -8], [1.5, -8]];
export function build(k) {
  k.seg = .6; const r = rng(3);
  shell(k, { w: W, d: D, h: H, door: .1, wall: '#efe9dc', style: { kind: 'tiles', scale: .16, gloss: .55 }, floor: '#6d3a26', floorStyle: { kind: 'plain', gloss: .3 }, ceil: '#a4a8aa', ceilStyle: { kind: 'metal', gloss: .55 }, windows: [{ x: -2.55, w: 2.9, y0: .72, y1: 2.6, bars: [2, 1] }, { x: 2.7, w: 2.8, y0: .72, y1: 2.6, bars: [2, 1] }], trim: '#4a2a18', leaf: '#5a331d', base: '#16307a', crown: '#c4c7c8' });
  for (const [a, b] of [[[-W / 2 + .012, 0], [-W / 2 + .012, -D]], [[-W / 2, -D + .012], [W / 2, -D + .012]], [[W / 2 - .012, -D], [W / 2 - .012, 0]]]) k.wall(a, b, .2, 1.1, blue, { kind: 'tiles', scale: .16, gloss: .6, solid: false });
  tin(k, W, D, H, ['#6f7375', '#8d9193', '#c9cccd'], .92, (x, z) => LAMPS.some(([p, q]) => Math.abs(p - x) < .75 && Math.abs(q - z) < .75));
  for (let i = 0; i < 18; i++) for (let j = 0; j < 22; j++) { const q = .3, x = -W / 2 + .1 + i * q * 1.5, z = -.12 - (j + (i % 2) / 2) * q * 1.732; if (z < -8.1 || z < -2.7 && (x < -2.3 || x > 2.5)) continue; const p = []; for (let v = 0; v < 6; v++) p.push([Math.max(-W / 2, Math.min(W / 2, x + Math.cos(v * PI / 3) * .288)), Math.min(0, z + Math.sin(v * PI / 3) * .288)]); k.poly(p, .004, true, ['#b05530', '#a34a29', '#b85f3a', '#aa5230'][(i * 3 + j * 5) % 4], { gloss: .45, seg: 2 }); }
  left(k); back(k); right(k);
  for (const [x, z] of [[-3.2, -1.35], [3.35, -1.35]]) { round(k, x, z, .36, .74, '#7b4a2a', '#2a2622'); chair(k, x - .62, z, R, '#6d4425'); chair(k, x + .62, z, L, '#6d4425'); }
  cannoli(k, -3.24, .745, -1.3, .5, { s: 1.3, fine: true }); k.box(-3.24, .741, -1.3, .2, .003, .2, '#fdfdf8', { seg: 1, rot: .3 }); mug(k, -3.02, .74, -1.48); twined(k, 3.35, .74, -1.4, .4, { band: blue });
  const wall = (z, y, w, h, i, side) => framed(k, side * (W / 2 - .012), y, z, side > 0 ? R : L, w, h, 300, (g, a, b) => crooner(g, a, b, i), '#1b1816', .025);
  wall(-3.55, 1.75, .5, .64, 0, -1); wall(-4.45, 1.72, .72, .54, 1, -1); wall(-5.45, 1.75, .5, .64, 3, -1); wall(-6.45, 1.72, .72, .54, 2, -1); wall(-3.9, 1.95, .72, .54, 4, 1); wall(-5.0, 1.95, .5, .64, 6, 1); wall(-6.1, 1.95, .72, .54, 5, 1);
  plate(k, 0, 2.62, -8.35, 0, 1.5, .34, 520, (g, w, h) => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, w, h); g.strokeStyle = blue; g.lineWidth = 9; g.strokeRect(5, 5, w - 10, h - 10); words(g, 'ORDER HERE', w / 2, h * .36, h * .4, blue, { font: 'serif', weight: 'bold' }); words(g, 'the back of the line is the other end', w / 2, h * .76, h * .2, '#b3261c', { font: 'hand' }); }); for (const q of [-.7, .7]) k.tube([q, 2.94, -8.35], [q, H, -8.35], .004, '#5a5650', { n: 3, seg: 9 });
  k.box(-3.6, 2.75, -10.2, 1.2, .3, .3, '#f2f0ea', { bottom: true, gloss: .3 });
  for (const [x, z] of LAMPS) { k.box(x, H - .06, z, 1.3, .05, .36, '#fff6e2', { glow: 2.4, bottom: true, seg: 2 }); k.light(x, H - .3, z, { power: 34, col: '#ffe9c8', r: .3 }); } k.light(0, 2.6, -10.2, { power: 18, col: '#ffe9c8', r: .3 });
  k.person('rosalba', .55, 0, -9.35, F, { act: 'serve', fig: 'f3', top: 0x1e3f9a, low: 0x20242a, hat: 'cap:#1e3f9a' }); k.person('boxer', -1.5, 0, -9.45, F, { act: 'serve', fig: 'm2', top: 0xf2efe6, low: 0x20242a, hat: 'cap:#1e3f9a' }); k.person('case', -3.5, 0, -5.2, R, { act: 'serve', fig: 'f1', top: 0x1e3f9a, low: 0x20242a, hat: 'cap:#1e3f9a' }); k.person('case', 3.68, 0, -4.7, L, { act: 'stir', fig: 'm4', top: 0xf2efe6, low: 0x20242a });
  const Q = MIKES.queue, C = [['f2', 0xa33a4a], ['m5', 0x2c5a3c], ['m1', 0x5a4a8a], ['f4', 0x3b6ea0], ['m6', 0xc78a2a]]; C.forEach(([fig, top], i) => k.person(i === 3 ? 'line' : 'queue', Q[i][0], 0, Q[i][1], r() * .3 - .15, { act: i % 2 ? 'lean' : 'talk', fig, top, low: i % 2 ? 0x26303f : 0x3a3632, hat: i === 2 ? 'cap:#1f3f7a' : 0 }));
  k.person('window', -3.82, 0, -1.35, R, { act: 'sit', bar: true, seat: .47, fig: 'm3', top: 0x6a5a4a, low: 0x26303f, hat: 'cap:#5a5a50' });
  k.act('mikes', -.35, 0, -7.3, 'Order at the counter', { r: 1.5, icon: 'heart', at: [.55, 1.6, -9.35] }); k.act('mikesline', -.4, 0, -4.0, 'Talk to the line', { r: 1.1, at: [Q[3][0], 1.6, Q[3][1]] }); k.act('mikessit', 2.72, 0, -2.1, 'Sit by the window', { r: .9, at: [3.35, .8, -1.35] }); k.act('mikesold', -2.9, 0, -2.3, 'Talk to Gus', { r: .9, at: [-3.82, 1.2, -1.35] });
}
export const shots = [['door', .1, 0, -1.0, 0, -.04], ['counter', -.5, 0, -6.4, 0, -.08], ['left', .0, 0, -5.4, -90, -.12], ['right', .2, 0, -6.1, 90, -.1], ['back', -1.2, 0, -7.4, 180, -.02], ['wide', -1.5, 0, -2.0, 18, -.03]];
