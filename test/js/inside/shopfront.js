import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import { parts } from './gear.js';
import { words, tubeText, tubePath } from './shop-kit.js';
import { share } from '../squeeze.js';

const PI = Math.PI, H = 3.42, inWindow = (fn, g, text, x, y, size, col, o) => fn(g, text, x, y, size, col, { max: 212, ...o });
const ring = (g, x, y, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

export const FRONTS = {
  joes: {
    w: 4.9, body: '#f3ead8', trim: '#e8489a', kick: '#6b3a1e', awning: ['#ff7a1f', '#fff6e6'], leaf: '#e8489a',
    sign(g, w, h) { g.fillStyle = '#5a2c14'; g.fillRect(0, 0, w, h); words(g, "MUG O' JOE'S", w * .42, h * .53, h * .72, '#ffd9ec', { edge: '#e8489a', max: w * .56 }); words(g, 'DONUTS & BAD DECISIONS', w * .84, h * .53, h * .24, '#ffb45a', { font: 'plain', weight: 'bold', max: w * .28 }); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#5a2c14'); ring(g, s / 2, s / 2, s * .3, s * .22, '#d99a55'); ring(g, s / 2, s / 2, s * .3, s * .17, '#ff6fae'); for (let i = 0; i < 16; i++) { g.save(); g.translate(s / 2 + Math.cos(i * 2.4) * s * (.25 + i % 3 * .05), s / 2 + Math.sin(i * 2.4) * s * (.25 + i % 3 * .05)); g.rotate(i * 1.3); g.fillStyle = ['#fff', '#ffd23f', '#43c6db'][i % 3]; g.fillRect(-9, -3, 18, 6); g.restore(); } },
    glass(g, w, h) { inWindow(tubeText, g, 'OPEN', w * .165, h * .3, h * .3, '#ff5a3a', { font: 'plain', weight: 'bold' }); inWindow(words, g, 'hot-ish coffee', w * .835, h * .24, h * .16, '#fff', { font: 'hand' }); inWindow(words, g, 'NO REFUNDS. NO ADVICE.', w * .835, h * .4, h * .1, '#ffd9ec', { font: 'plain', weight: 'bold' }); },
  },
  sullys: {
    w: 4.8, body: '#1e4a33', trim: '#caa14c', kick: '#143324', leaf: '#7a1f1a',
    sign(g, w, h) { g.fillStyle = '#153a27'; g.fillRect(0, 0, w, h); g.strokeStyle = '#caa14c'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); words(g, "SULLY'S", w / 2, h * .54, h * .74, '#f0cf7a', { font: 'serif', weight: 'bold' }); words(g, 'EST. LAST CALL', w * .14, h * .54, h * .2, '#f0cf7a', { font: 'serif' }); words(g, 'BEER · DARTS · REGRET', w * .86, h * .54, h * .2, '#f0cf7a', { font: 'serif', max: w * .24 }); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#caa14c'); disc(g, s / 2, s / 2, s * .44, '#153a27'); g.fillStyle = '#d18a2a'; g.fillRect(s * .32, s * .34, s * .3, s * .42); g.fillStyle = '#fff6e0'; g.beginPath(); g.roundRect(s * .29, s * .24, s * .36, s * .15, s * .06); g.fill(); g.strokeStyle = '#fff6e0'; g.lineWidth = s * .045; g.beginPath(); g.arc(s * .64, s * .54, s * .1, -1.4, 1.4); g.stroke(); },
    glass(g, w, h) { inWindow(tubeText, g, 'ICE COLD', w * .165, h * .22, h * .2, '#43c6ff', { font: 'plain', weight: 'bold' }); inWindow(tubeText, g, 'beer', w * .165, h * .45, h * .24, '#ffd23f'); inWindow(words, g, 'KARAOKE CANCELLED (KEVIN)', w * .835, h * .85, h * .075, '#fff6e0', { font: 'plain', weight: 'bold' }); },
  },
  lou: {
    w: 5, body: '#e0ad1f', trim: '#1b1a17', kick: '#1b1a17', leaf: '#1b1a17', bars: true,
    sign(g, w, h) { g.fillStyle = '#17140f'; g.fillRect(0, 0, w, h); words(g, "LUCKY LOU'S PAWN", w * .4, h * .54, h * .74, '#ffd23f', { max: w * .7 }); words(g, 'BUY · SELL', w * .87, h * .32, h * .3, '#ff4a3a'); words(g, 'DON\'T ASK', w * .87, h * .72, h * .3, '#fff'); },
    blade(g, s) { for (const [x, y] of [[.3, .36], [.7, .36], [.5, .7]]) { disc(g, s * x, s * y, s * .2, '#8a6414'); disc(g, s * x - s * .015, s * y - s * .015, s * .185, '#ffcf3f'); disc(g, s * x - s * .06, s * y - s * .07, s * .05, '#fff6cf'); } g.fillStyle = '#1b1a17'; g.fillRect(s * .12, s * .04, s * .76, s * .08); },
    glass(g, w, h) { inWindow(tubeText, g, 'CA$H', w * .165, h * .28, h * .34, '#5cff8c', { font: 'plain', weight: 'bold' }); inWindow(words, g, 'WE BUY GOLD', w * .835, h * .2, h * .13, '#ffd23f'); inWindow(words, g, 'ALSO TEETH', w * .835, h * .34, h * .1, '#fff'); },
  },
  threads: {
    w: 4.8, wide: 6.8, body: '#17171a', trim: '#d8b98a', kick: '#17171a', leaf: '#17171a', awning: ['#17171a', '#17171a'],
    sign(g, w, h) { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); words(g, 't h r e a d s', w / 2, h * .48, h * .66, '#17171a', { font: 'serif' }); words(g, 'CLOTHES FOR PEOPLE WITH PLANS', w * .84, h * .54, h * .15, '#17171a', { font: 'plain', max: w * .27 }); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#f4efe6'); g.strokeStyle = '#17171a'; g.lineWidth = s * .035; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(s * .5, s * .42); g.lineTo(s * .18, s * .66); g.lineTo(s * .82, s * .66); g.closePath(); g.moveTo(s * .5, s * .42); g.lineTo(s * .5, s * .36); g.arc(s * .5, s * .29, s * .07, PI / 2, PI * 1.9, false); g.stroke(); },
    glass(g, w, h) { inWindow(words, g, 'SALE', w * .165, h * .22, h * .2, '#fff', { font: 'serif' }); inWindow(words, g, 'now only too expensive', w * .165, h * .37, h * .085, '#fff', { font: 'serif' }); },
  },
  nana: {
    w: 3.3, body: '#8a2f24', trim: '#efe6d2', kick: '#5d5a55', leaf: '#1f5a3c', home: true,
    sign(g, w, h) { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h); words(g, 'NANA DOT', w * .5, h * .4, h * .56, '#8a2f24', { font: 'serif', weight: 'bold' }); words(g, 'wipe your feet', w * .5, h * .82, h * .22, '#5a3a2a', { font: 'hand' }); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#efe6d2'); g.fillStyle = '#b3261c'; g.beginPath(); g.ellipse(s * .47, s * .6, s * .28, s * .2, 0, 0, PI); g.fill(); g.fillStyle = '#3a3a3a'; g.fillRect(s * .16, s * .55, s * .62, s * .07); g.fillRect(s * .74, s * .56, s * .18, s * .045); g.strokeStyle = '#9a8f80'; g.lineWidth = s * .03; for (const x of [.34, .47, .6]) { g.beginPath(); g.moveTo(s * x, s * .47); g.quadraticCurveTo(s * (x - .07), s * .38, s * x, s * .3); g.quadraticCurveTo(s * (x + .07), s * .22, s * x, s * .14); g.stroke(); } },
    glass(g, w, h) { inWindow(words, g, 'NO SALESMEN', w * .835, h * .2, h * .1, '#fff6e0', { font: 'hand' }); inWindow(words, g, 'I HAVE A PAN', w * .835, h * .31, h * .1, '#fff6e0', { font: 'hand' }); },
  },
  prof: {
    w: 4.2, body: '#8d9296', trim: '#f0c419', kick: '#55595c', leaf: '#4a5054', hazard: true,
    sign(g, w, h) { g.fillStyle = '#dfe3e4'; g.fillRect(0, 0, w, h); words(g, 'NORMAL BASEMENT', w * .34, h * .54, h * .62, '#23282b', { font: 'plain', weight: 'bold', max: w * .57 }); words(g, 'NOTHING HUMS IN HERE', w * .815, h * .54, h * .24, '#b3261c', { font: 'plain', weight: 'bold', max: w * .3 }); },
    blade(g, s) { g.fillStyle = '#f0c419'; g.beginPath(); g.moveTo(s * .5, s * .05); g.lineTo(s * .97, s * .88); g.lineTo(s * .03, s * .88); g.fill(); g.fillStyle = '#17171a'; g.beginPath(); g.moveTo(s * .56, s * .26); g.lineTo(s * .34, s * .6); g.lineTo(s * .49, s * .6); g.lineTo(s * .42, s * .82); g.lineTo(s * .67, s * .48); g.lineTo(s * .52, s * .48); g.fill(); },
    glass(g, w, h) { inWindow(words, g, 'IF IT IS SPARKING', w * .165, h * .2, h * .095, '#fff', { font: 'type', weight: 'bold' }); inWindow(words, g, 'IT IS SUPPOSED TO', w * .165, h * .31, h * .095, '#fff', { font: 'type', weight: 'bold' }); },
  },
  club: {
    w: 5.4, body: '#15101c', trim: '#7a35d8', kick: '#0d0a12', leaf: '#241433', rope: true,
    sign(g, w, h) { g.fillStyle = '#120a1c'; g.fillRect(0, 0, w, h); tubeText(g, 'THE STICKY FLOOR', w / 2, h * .53, h * .66, '#ff3dbb', { font: 'plain', weight: 'bold', max: w * .9 }); },
    blade(g, s) { g.lineCap = g.lineJoin = 'round'; tubePath(g, '#2fe6ff', s * .05, q => { q.moveTo(s * .2, s * .2); q.lineTo(s * .8, s * .2); q.lineTo(s * .5, s * .55); q.closePath(); q.moveTo(s * .5, s * .55); q.lineTo(s * .5, s * .84); q.moveTo(s * .33, s * .86); q.lineTo(s * .67, s * .86); }); tubePath(g, '#ff3dbb', s * .04, q => { q.moveTo(s * .55, s * .32); q.lineTo(s * .8, s * .06); }); },
    glass(g, w, h) { inWindow(tubeText, g, 'DANCE', w * .165, h * .26, h * .24, '#2fe6ff', { font: 'plain', weight: 'bold' }); inWindow(tubeText, g, 'or leave', w * .165, h * .5, h * .2, '#ff3dbb'); inWindow(words, g, 'SHOES REQUIRED. SHOES WILL BE LOST.', w * .835, h * .16, h * .07, '#fff', { font: 'plain', weight: 'bold' }); },
  },
  barber: {
    w: 4.4, body: '#f1ede3', trim: '#1f3f7a', kick: '#1f3f7a', leaf: '#b3261c', awning: ['#b3261c', '#f7f4ec', '#1f3f7a', '#f7f4ec'], pole: true,
    sign(g, w, h) { g.fillStyle = '#1f3f7a'; g.fillRect(0, 0, w, h); words(g, 'A LITTLE OFF THE TOP', w * .42, h * .54, h * .66, '#fff', { max: w * .74 }); words(g, 'BARBER · THERAPIST', w * .87, h * .54, h * .22, '#ffd9a0', { font: 'plain', weight: 'bold', max: w * .22 }); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#f1ede3'); g.strokeStyle = '#1f3f7a'; g.lineWidth = s * .05; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(s * (.5 + d * .1), s * .16); g.lineTo(s * (.5 - d * .12), s * .62); g.stroke(); ring(g, s * (.5 - d * .16), s * .72, s * .09, s * .045, '#b3261c'); } },
    glass(g, w, h) { inWindow(words, g, 'HAIRCUT $12', w * .165, h * .2, h * .14, '#1f3f7a', { edge: '#fff' }); inWindow(words, g, 'GOOD HAIRCUT $30', w * .165, h * .37, h * .12, '#b3261c', { edge: '#fff' }); },
  },
  musket: {
    w: 4.6, body: '#3a2416', trim: '#8a6a3a', kick: '#22140c', leaf: '#5b1f17',
    sign(g, w, h) { g.fillStyle = '#22140c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a3a'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); words(g, 'THE LEAKY MUSKET', w * .5, h * .54, h * .64, '#e8c25a', { font: 'serif', weight: 'bold', max: w * .62 }); words(g, 'EST. BEFORE YOU', w * .1, h * .54, h * .18, '#e8d6a6', { font: 'serif' }); words(g, 'ALE & GRUDGES', w * .9, h * .54, h * .18, '#e8d6a6', { font: 'serif' }); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#22140c'); ring(g, s / 2, s / 2, s * .44, s * .03, '#e8c25a'); g.save(); g.translate(s / 2, s * .44); g.rotate(-.5); g.fillStyle = '#c9ced2'; g.fillRect(-s * .06, -s * .025, s * .42, s * .05); g.fillStyle = '#a0652f'; g.beginPath(); g.moveTo(s * .08, -s * .035); g.lineTo(-s * .16, -s * .03); g.lineTo(-s * .36, s * .06); g.lineTo(-s * .34, s * .15); g.lineTo(-s * .12, s * .05); g.lineTo(s * .08, s * .045); g.fill(); g.restore(); g.fillStyle = '#7fc4e8'; for (const [x, y] of [[.82, .42], [.8, .58]]) { g.beginPath(); g.arc(s * x, s * y, s * .032, 0, 7); g.fill(); } },
    glass(g, w, h) { inWindow(words, g, 'ARM WRESTLING', w * .165, h * .2, h * .13, '#e8c25a', { font: 'serif', weight: 'bold' }); inWindow(words, g, 'NIGHTLY, OR ELSE', w * .165, h * .33, h * .1, '#e8d6a6', { font: 'serif' }); inWindow(words, g, 'NO TORIES', w * .835, h * .2, h * .13, '#e8c25a', { font: 'serif', weight: 'bold' }); },
  },
  lowbridge: {
    w: 4.6, body: '#1f3a2e', trim: '#b98a3c', kick: '#14261e', leaf: '#4b2a1a',
    sign(g, w, h) { g.fillStyle = '#14261e'; g.fillRect(0, 0, w, h); words(g, 'The Low Bridge', w * .5, h * .52, h * .7, '#e8c98a', { font: 'serif', max: w * .74 - 240 }); g.fillStyle = '#f0c419'; for (const x of [.13, .87]) { g.fillRect(w * x - 92, h * .24, 184, h * .52); words(g, 'DUCK', w * x, h * .52, h * .42, '#17171a', { font: 'plain', weight: 'bold' }); } },
    blade(g, s) { g.fillStyle = '#f0c419'; g.save(); g.translate(s / 2, s / 2); g.rotate(PI / 4); g.fillRect(-s * .33, -s * .33, s * .66, s * .66); g.restore(); g.strokeStyle = '#17171a'; g.lineWidth = s * .05; g.beginPath(); g.arc(s / 2, s * .6, s * .2, PI, 0); g.lineTo(s * .7, s * .68); g.moveTo(s * .3, s * .6); g.lineTo(s * .3, s * .68); g.stroke(); words(g, 'LOW', s / 2, s * .33, s * .15, '#17171a', { font: 'plain', weight: 'bold' }); },
    glass(g, w, h) { inWindow(words, g, 'TRIVIA TONIGHT', w * .165, h * .2, h * .12, '#e8c98a', { font: 'serif' }); inWindow(words, g, 'and every night', w * .165, h * .32, h * .1, '#e8c98a', { font: 'serif' }); inWindow(words, g, 'downstairs, mind the head', w * .835, h * .2, h * .1, '#e8c98a', { font: 'serif' }); },
  },
  raindelay: {
    w: 5, body: '#1f5140', trim: '#e9e3d2', kick: '#143528', leaf: '#b3261c', awning: ['#b3261c', '#f4f0e4'],
    sign(g, w, h) { g.fillStyle = '#143528'; g.fillRect(0, 0, w, h); words(g, 'THE RAIN DELAY', w * .44, h * .54, h * .74, '#f4f0e4', { max: w * .62 }); words(g, 'SPORTS · BEER · DENIAL', w * .87, h * .54, h * .2, '#ffd23f', { font: 'plain', weight: 'bold', max: w * .22 }); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#f4f0e4'); g.strokeStyle = '#b3261c'; g.lineWidth = s * .03; for (const d of [-1, 1]) { g.beginPath(); g.arc(s * (.5 + d * .52), s / 2, s * .36, d < 0 ? -.9 : PI - .9, d < 0 ? .9 : PI + .9); g.stroke(); } g.fillStyle = '#23395f'; g.beginPath(); g.arc(s / 2, s * .5, s * .24, PI, 0); g.fill(); g.fillRect(s * .488, s * .5, s * .024, s * .24); g.lineWidth = s * .025; g.strokeStyle = '#23395f'; g.beginPath(); g.arc(s * .54, s * .74, s * .04, 0, PI); g.stroke(); },
    glass(g, w, h) { inWindow(tubeText, g, 'GAME ON', w * .165, h * .24, h * .2, '#ff4a3a', { font: 'plain', weight: 'bold' }); inWindow(words, g, 'NEXT YEAR IS OUR YEAR', w * .835, h * .2, h * .12, '#fff'); inWindow(words, g, 'since 1919', w * .835, h * .32, h * .1, '#ffd23f', { font: 'hand' }); },
  },
  hi: {
    w: 4.8, body: '#f1f1ee', trim: '#dcdcd8', kick: '#dcdcd8', leaf: '#f1f1ee',
    sign(g, w, h) { g.fillStyle = '#f1f1ee'; g.fillRect(0, 0, w, h); words(g, 'hi.', w * .5, h * .46, h * .86, '#17171a', { font: 'plain' }); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#8fd6b4'); words(g, 'hi.', s / 2, s * .5, s * .42, '#fff', { font: 'plain' }); },
    glass(g, w, h) { inWindow(words, g, 'one jar. one table.', w * .165, h * .2, h * .1, '#17171a', { font: 'plain' }); inWindow(words, g, 'one hour wait.', w * .165, h * .31, h * .1, '#17171a', { font: 'plain' }); inWindow(words, g, '21+', w * .835, h * .2, h * .13, '#17171a', { font: 'plain', weight: 'bold' }); },
  },
  barbs: {
    w: 4.6, body: '#7a9a6a', trim: '#f2e8d2', kick: '#5a7a4a', leaf: '#b0605a', awning: ['#e8b9b4', '#f6efdf'],
    sign(g, w, h) { g.fillStyle = '#f2e8d2'; g.fillRect(0, 0, w, h); words(g, "Aunt Barb's Garden Club", w * .5, h * .52, h * .72, '#5a7a4a', { font: 'script', max: w * .7 }); for (const x of [.08, .92]) { for (let i = 0; i < 5; i++) disc(g, w * x + Math.cos(i * 1.257) * 22, h * .5 + Math.sin(i * 1.257) * 22, 17, '#d88a90'); disc(g, w * x, h * .5, 13, '#f0c46a'); } },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#f2e8d2'); ring(g, s / 2, s / 2, s * .43, s * .03, '#7a9a6a'); g.fillStyle = '#7a9ac0'; g.beginPath(); g.ellipse(s * .48, s * .57, s * .2, s * .15, 0, 0, 7); g.fill(); g.fillRect(s * .4, s * .38, s * .16, s * .06); g.strokeStyle = '#7a9ac0'; g.lineWidth = s * .045; g.beginPath(); g.arc(s * .29, s * .56, s * .08, 0, 7); g.stroke(); g.beginPath(); g.moveTo(s * .66, s * .56); g.lineTo(s * .8, s * .43); g.stroke(); },
    glass(g, w, h) { inWindow(words, g, 'Tea. Yarn. The other thing.', w * .165, h * .2, h * .1, '#b0605a', { font: 'script' }); inWindow(words, g, 'Knock loud, Earl naps', w * .835, h * .2, h * .1, '#5a7a4a', { font: 'hand' }); inWindow(words, g, '21 and up', w * .835, h * .32, h * .09, '#5a7a4a', { font: 'hand' }); },
  },
  clinic: {
    w: 4.8, body: '#8fa89c', trim: '#efece0', kick: '#6f8a80', leaf: '#efece0',
    sign(g, w, h) { g.fillStyle = '#efece0'; g.fillRect(0, 0, w, h); words(g, 'Kneeland Street Clinic', w * .54, h * .42, h * .54, '#3f6f96', { font: 'plain', weight: 'bold', max: w * .74 }); words(g, 'walk in. sit down. bring a book.', w * .54, h * .8, h * .2, '#6f8a80', { font: 'plain' }); g.fillStyle = '#a2281e'; g.fillRect(w * .07, h * .4, h * .6, h * .2); g.fillRect(w * .07 + h * .2, h * .2, h * .2, h * .6); },
    blade(g, s) { disc(g, s / 2, s / 2, s * .48, '#efece0'); g.fillStyle = '#a2281e'; g.fillRect(s * .22, s * .41, s * .56, s * .18); g.fillRect(s * .41, s * .22, s * .18, s * .56); },
    glass(g, w, h) { inWindow(words, g, 'OPEN 9 TO 5', w * .165, h * .2, h * .11, '#3f6f96', { font: 'plain', weight: 'bold' }); inWindow(words, g, 'WINDOW 1 CLOSED', w * .165, h * .32, h * .08, '#a2281e', { font: 'type', weight: 'bold' }); inWindow(words, g, 'Gary says hi', w * .835, h * .2, h * .1, '#d9773a', { font: 'hand' }); },
  },
};

function flat(T, w, h, x, y, z, uv, ry = 0) { const g = new T.PlaneGeometry(w, h), a = g.attributes.uv; for (let i = 0; i < 4; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1])); return g.rotateY(ry).translate(x, y, z); }

export function shopfront(T, d, map) {
  const f = FRONTS[d.front] || FRONTS.joes, g = new T.Group(), p = parts(T), w = f.w, a = w / 2, list = [], put = (...q) => list.push(p.box(...q)), door = 1.14, side = (w - .56 - door - .2) / 2, mid = door / 2 + .1 + side / 2;
  g.name = 'Entrance'; g.rotation.y = PI - d.yaw * PI / 180;
  const out = d.push || 0, deep = out + (d.back || 0), wide = f.wide || w, top = f.wide ? 3.98 : H; if (out) { for (const s of [-1, 1]) put(.1, top - .06, deep + .1, f.body, s * (wide / 2 - .05), (top - .06) / 2, -deep / 2); put(wide + .1, .06, deep + .2, f.trim, 0, top - .03, -deep / 2); }
  if (f.wide) { const q = (wide - w) / 2; put(wide, .62, .3, f.body, 0, 3.65, .12); put(wide + .16, .09, .46, f.trim, 0, top - .04, .2); for (const s of [-1, 1]) { const x = s * (a + q / 2); put(q, H, .3, f.body, x, H / 2, .12); put(q - .24, 2.06, .03, f.trim, x, 1.56, .275); put(q - .32, 1.98, .03, s < 0 ? '#e8658a' : '#2f8f94', x, 1.56, .285); put(q + .06, .2, .36, f.trim, x, .1, .14); put(.2, .62, .42, f.trim, s * (wide / 2 - .15), 2.76, .3); put(.24, .06, .48, f.kick, s * (wide / 2 - .15), 3.1, .3); put(.24, .06, .48, f.kick, s * (wide / 2 - .15), 2.43, .3); } }
  put(w, .72, .3, f.body, 0, 2.98, .12); put(w + .16, .09, .46, f.trim, 0, H - .04, .2); put(w + .06, .06, .38, f.trim, 0, 2.62, .17);
  for (const s of [-1, 1]) {
    put(.28, 2.62, .34, f.body, s * (a - .14), 1.31, .14); put(.34, .22, .4, f.kick, s * (a - .14), .11, .14); put(.34, .1, .4, f.trim, s * (a - .14), 2.52, .14); put(.13, 1.9, .02, f.trim, s * (a - .14), 1.4, .316);
    put(.1, 2.6, .22, f.body, s * (door / 2 + .05), 1.3, .13); put(side, .62, .26, f.kick, s * mid, .31, .1); put(side + .04, .06, .34, f.trim, s * mid, .65, .13); put(side - .2, .36, .02, f.body, s * mid, .32, .235);
    put(.05, 1.94, .08, f.trim, s * (door / 2 + .12), 1.63, .17); put(.05, 1.94, .08, f.trim, s * (a - .3), 1.63, .17); put(.04, 1.9, .07, f.trim, s * mid, 1.63, .17); put(side, .05, .08, f.trim, s * mid, 2.16, .17);
    if (f.bars) for (let i = 1; i < 9; i++) put(.022, 1.46, .022, '#0f0f10', s * mid - side / 2 + side * i / 9, 1.42, .2);
    if (f.home) { put(side - .1, .16, .22, '#5f3a22', s * mid, .78, .36); for (let i = 0; i < 7; i++) list.push(p.ball(.07, ['#c0392b', '#e8658a', '#3f7a34', '#4c8a3a'][i % 4], s * mid - side / 2 + .14 + i * (side - .28) / 6, .92 + i % 2 * .05, .38)); }
  }
  put(.1, 2.2, .05, f.leaf, -door / 2 + .05, 1.1, .1); put(.1, 2.2, .05, f.leaf, door / 2 - .05, 1.1, .1); put(door, f.hazard ? 1 : .34, .05, f.leaf, 0, f.hazard ? .5 : .17, .1); put(door, .1, .05, f.leaf, 0, 1.06, .1); put(door, .12, .05, f.leaf, 0, 2.16, .1); put(door, .1, .16, f.body, 0, 2.27, .12);
  put(.035, .5, .035, '#d8b25a', door / 2 - .14, 1.15, .16); put(door + .3, .05, .5, '#8f8a82', 0, .025, .28);
  if (f.hazard) for (let i = 0; i < 9; i++) list.push(p.put(new T.PlaneGeometry(.1, .3), i % 2 ? '#17171a' : '#f0c419', -.44 + i * .11, .5, .13, 0, 0, -.5));
  if (f.awning) { const n = 14, L = .98, s = w / n; for (let i = 0; i < n; i++) { const c = f.awning[i % f.awning.length], x = -a + s * (i + .5); put(s * .999, .02, L, c, x, 2.52, .28 + L * .44, .42); put(s * .999, .2, .02, c, x, 2.24, .28 + L * .9); } for (const q of [-1, 1]) put(.02, .02, .92, '#8a8a8a', q * (a - .02), 2.3, .7); }
  if (f.rope) for (const q of [-1, 1]) for (const z of [.95, 2.1]) { list.push(p.cone(.028, .028, .95, '#d8b25a', q * .95, .5, z), p.cone(.15, .17, .04, '#d8b25a', q * .95, .02, z), p.ball(.05, '#d8b25a', q * .95, 1, z)); if (z < 1) for (let i = 0; i < 6; i++) { const y = t => .86 - Math.sin(t * PI) * .22, t0 = i / 6, t1 = (i + 1) / 6, L = Math.hypot(1.15 / 6, y(t1) - y(t0)); list.push(p.cone(.022, .022, L + .01, '#a3162e', q * .95, (y(t0) + y(t1)) / 2, z + 1.15 * (t0 + t1) / 2, PI / 2 - Math.atan2(y(t1) - y(t0), 1.15 / 6))); } }
  if (f.pole) { const x = a - .14, z = .46; list.push(p.ball(.1, '#e9e4d8', x, 2.34, z), p.cone(.1, .1, .07, '#c9ced2', x, 2.24, z), p.cone(.1, .1, .07, '#c9ced2', x, 1.36, z)); for (let i = 0; i < 24; i++) for (let j = 0; j < 9; j++) { const t = i / 24 * PI * 2; list.push(p.put(new T.PlaneGeometry(.0235, .0945), ['#f7f4ec', '#c0281c', '#f7f4ec', '#23479a'][(Math.floor(i / 6) + j) % 4], x + Math.sin(t) * .082, 1.44 + j * .094, z + Math.cos(t) * .082, 0, t)); } }
  put(.05, .05, 1.02, '#26282b', -(a - .1), 3.62, .6); put(.03, .5, .03, '#26282b', -(a - .1), 3.38, .2);
  const wood = new T.Mesh(mergeGeometries(list), new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 })); wood.castShadow = wood.receiveShadow = true; wood.userData.own = true; g.add(wood);
  const view = new T.Mesh(new T.PlaneGeometry(w - .5, 2.5).translate(0, 1.36, .07), new T.MeshBasicMaterial({ map, toneMapped: false })); view.userData.own = true; g.add(view);
  const c = document.createElement('canvas'), S = 1024; c.width = S; c.height = S / 2; const q = c.getContext('2d'); q.lineCap = q.lineJoin = 'round';
  const layer = (x, y, W, Hh, fn) => { q.save(); q.translate(x, y); q.beginPath(); q.rect(0, 0, W, Hh); q.clip(); fn(q, W, Hh); q.restore(); };
  layer(0, 0, S, 128, f.sign); layer(0, 134, 256, 256, f.blade); layer(300, 134, 720, 370, f.glass);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; share(t);
  const U = (x, y, W, Hh) => [x / S, 1 - (y + Hh) / 512, (x + W) / S, 1 - y / 512], bx = -(a - .1), glow = new T.Mesh(mergeGeometries([flat(T, w - .1, (w - .1) / 8, 0, 3.0, .285, U(0, 0, S, 128)), flat(T, .78, .78, bx + .03, 3.2, .68, U(0, 134, 256, 256), PI / 2), flat(T, .78, .78, bx - .03, 3.2, .68, U(0, 134, 256, 256), -PI / 2), flat(T, w - .7, 1.8, 0, 1.55, .215, U(300, 134, 720, 370))]), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .02, toneMapped: false }));
  glow.userData.own = true; glow.renderOrder = 2; g.add(glow);
  for (const o of g.children) o.position.z = out;
  return g;
}
