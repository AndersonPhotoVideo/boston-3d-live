import { shell, stool, booth, round, pendant, bottle, pint, register, plate, framed, neon, tubeText, tubePath, words, lines, paper, goods, rng, TRIM, PI } from './shop-kit.js';

const L = -PI / 2, R = PI / 2, F = PI, W = 8.4, D = 11.6, H = 3.15, oak = '#5b341c', dark = '#3a2013', wood = { kind: 'wood', gloss: .45 }, steel = { kind: 'metal', gloss: .7 };

function bar(k) {
  const z0 = -2.1, z1 = -8.5, len = z0 - z1, mid = (z0 + z1) / 2, r = rng(5);
  k.box(-2.35, 0, mid, .5, 1.02, len, dark, { ...wood, solid: true }); k.box(-2.28, 1.02, mid, .78, .06, len + .12, '#6f3d1d', { ...wood, gloss: .8, bottom: true, seg: .3 });
  for (let i = 0; i < 8; i++) { const z = z0 - .4 - i * .8; k.box(-2.09, .16, z, .025, .76, .66, oak, wood); k.box(-2.075, .24, z, .02, .6, .5, dark, wood); }
  k.tube([-1.94, .2, z0 - .05], [-1.94, .2, z1 + .05], .026, '#c79a4a', { ...steel, n: 8 }); for (let i = 0; i < 5; i++) k.tube([-2.1, .2, z0 - .3 - i * 1.45], [-1.94, .2, z0 - .3 - i * 1.45], .014, '#c79a4a', steel);
  k.box(-2.94, 0, z0 - .02, 1.7, 1.02, .08, dark, wood); k.block(-4.2, z0 - .1, -2.1, z0 + .08, 0, 1.1); k.box(-3.1, 1.02, z0 - .02, 1.9, .05, .3, '#6f3d1d', { ...wood, gloss: .8, bottom: true });
  k.box(-3.98, 0, mid, .42, .92, len, dark, { ...wood, solid: true }); k.box(-3.95, .92, mid, .5, .05, len + .04, '#6f3d1d', { ...wood, bottom: true });
  for (const z of [z0 - .1, mid + 1.05, mid - 1.05, z1 + .1]) k.box(-4.06, .97, z, .26, 1.6, .14, oak, wood);
  k.box(-4.04, 2.57, mid, .34, .16, len + .1, oak, { ...wood, bottom: true }); k.box(-4.0, 2.73, mid, .44, .05, len + .2, '#6f3d1d', { ...wood, bottom: true });
  for (const [a, b] of [[z0 - .2, mid + 1.15], [mid - 1.15, z1 + .2]]) {
    k.quad([-4.17, .97, a], [-4.17, .97, b], [-4.17, 2.57, b], [-4.17, 2.57, a], '#7f6a4e', { kind: 'metal', gloss: .9, n: [1, 0, 0] });
    for (const y of [1.28, 1.68, 2.08]) { k.box(-4.05, y, (a + b) / 2, .24, .025, a - b, oak, { ...wood, bottom: true }); for (let z = a - .1; z > b + .06; z -= .095 + r() * .035) bottle(k, -4.04 + (r() - .5) * .05, y + .025, z, ['#6d3510', '#2e5a2a', '#b98a3c', '#d8dfe0', '#7a1f1a', '#254a6a', '#c9b26a'][Math.floor(r() * 7)], { s: .95 + r() * .3, label: ['#e9dcb8', '#b53a2a', '#222222', '#f3efe2', '#d3a93b'][Math.floor(r() * 5)], glow: .1 }); }
  }
  k.quad([-4.17, .97, mid + .98], [-4.17, .97, mid - .98], [-4.17, 2.57, mid - .98], [-4.17, 2.57, mid + .98], '#23140c', { ...wood, n: [1, 0, 0] });
  k.box(-3.96, .97, mid, .36, .3, .9, '#8f8b84', steel); for (let i = 0; i < 6; i++) { const z = mid - .36 + i * .145; k.tube([-3.78, 1.12, z], [-3.74, 1.2, z], .012, '#c79a4a', steel); k.box(-3.75, 1.19, z, .035, .15, .035, ['#a3281f', '#1f5a34', '#e0b13f', '#eeeeee', '#23395f', '#111111'][i], { gloss: .5 }); }
  neon(k, -4.13, 1.5, mid, L, 1.75, .95, 900, (g, w, h) => { tubeText(g, "Sully's", w * .5, h * .42, h * .5, '#38e06a', { weight: 'bold', tilt: -.06 }); tubePath(g, '#ffb43a', h * .03, q => { q.moveTo(w * .14, h * .8); q.quadraticCurveTo(w * .5, h * .68, w * .86, h * .74); }); }, '#5cff8c', { power: 16 });
  register(k, -3.95, .97, z1 + .75, L, '#8d5b2c');
  for (const z of [-3.05, -4.75, -6.9]) k.box(-2.3, 1.081, z, .24, .008, .5, '#1e4a2c', { kind: 'fabric' });
  pint(k, -2.12, 1.08, -3.15); pint(k, -2.14, 1.08, -4.72, '#2a120a'); pint(k, -2.12, 1.08, -4.98, '#c98a2a', .05); pint(k, -2.1, 1.08, -6.95); pint(k, -2.45, 1.08, -6.0, '#2a120a', .04);
  k.lathe(-2.4, 1.08, -5.7, [[.095, 0], [.11, .03], [.11, .2], [.07, .24], [.075, .27], [0, .29]], '#cfd6b0', { n: 14, gloss: .9 }); for (let i = 0; i < 9; i++) k.sphere(-2.4 + Math.cos(i * 2.4) * .062, 1.12 + i * .017, -5.7 + Math.sin(i * 2.4) * .062, .034, '#f2e6c4', { rings: 5, n: 7 });
  plate(k, -2.285, 1.12, -5.7, R + PI, .13, .1, 180, (g, w, h) => { paper(g, w, h, '#f6eeda'); lines(g, ['EGGS', '$1', '(since 2009)'], w / 2, h * .25, h * .27, h * .22, '#8a1d14', { font: 'hand' }); });
  for (let i = 0; i < 4; i++) { const z = -7.7 - (i % 2) * .16; k.cyl(-2.42 + Math.floor(i / 2) * .16, 1.08, z, .03, .036, .12, '#d8e2e2', { n: 9, gloss: .9, cap: false }); }
  k.lathe(-2.2, 1.6, z1 + .25, [[.12, 0], [.11, .03], [.07, .11], [.03, .15], [0, .155]], '#d9a93f', { n: 18, ...steel, smooth: true }); k.sphere(-2.2, 1.59, z1 + .25, .026, '#7a5a20', steel); k.tube([-2.2, 1.74, z1 + .25], [-2.2, 1.98, z1 + .25], .008, '#7a5a20', steel); k.tube([-2.2, 1.58, z1 + .25], [-2.2, 1.36, z1 + .25], .01, '#b53a2a'); k.tube([-2.2, 1.98, z1 + .25], [-2.6, 1.98, z1 + .25], .016, dark, wood); k.box(-2.6, 1.08, z1 + .25, .06, .95, .06, dark, wood);
  for (const z of [-2.8, -3.65, -4.5, -5.35, -6.2, -7.05, -7.9]) stool(k, -1.55, z, .76, '#7d1c1c');
  for (const z of [-2.9, -4.5, -6.1, -7.7]) pendant(k, -2.25, 2.02, z, H, '#1f4a30', { r: .17, power: 7 });
}

function darts(k) {
  const x = 1.35, z = -D + .02;
  k.box(x, 1.05, z + .03, 1.25, 1.35, .06, '#1c1210', { kind: 'fabric' }); for (const s of [-1, 1]) k.box(x + s * .68, .98, z + .05, .1, 1.5, .1, oak, wood); k.box(x, 2.4, z + .1, 1.5, .12, .2, oak, { ...wood, bottom: true }); k.box(x, .95, z + .06, 1.46, .08, .12, oak, wood);
  k.at(x, 1.73, z + .065, 0, () => {
    k.sign([-.245, -.245, 0], [.245, -.245, 0], [.245, .245, 0], [-.245, .245, 0], [640, 640], (g, w) => {
      const c = w / 2, u = w / 2 / 225, N = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
      g.fillStyle = '#0d0c0b'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
      for (let i = 0; i < 20; i++) { const a = (i - 10.5) * PI / 10 + PI / 2 - PI, b = a + PI / 10; for (const [r0, r1, p] of [[170, 162, 1], [162, 107, 0], [107, 99, 1], [99, 16, 0]]) { g.fillStyle = p ? (i % 2 ? '#1d7a3f' : '#b3261c') : (i % 2 ? '#e8d9b4' : '#15120f'); g.beginPath(); g.arc(c, c, r0 * u, a, b); g.arc(c, c, r1 * u, b, a, true); g.fill(); } words(g, String(N[i]), c + Math.cos((a + b) / 2) * 194 * u, c + Math.sin((a + b) / 2) * 194 * u, 27 * u, '#efe9da', { font: 'plain', weight: 'bold' }); }
      g.fillStyle = '#1d7a3f'; g.beginPath(); g.arc(c, c, 16 * u, 0, 7); g.fill(); g.fillStyle = '#b3261c'; g.beginPath(); g.arc(c, c, 6.5 * u, 0, 7); g.fill();
    }, { clear: true });
  });
  k.sphere(x, 2.36, z + .3, .035, '#fff0cc', { glow: 8, rings: 6 }); k.box(x, 2.38, z + .28, .3, .03, .2, '#1b1816', { ...steel, bottom: true }); k.light(x, 2.3, z + .7, { power: 9, col: '#ffe0b0', r: .1 });
  plate(k, x - 1.12, 1.3, z, 0, .5, .8, 320, (g, w, h) => { g.fillStyle = '#1f2624'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b4526'; g.lineWidth = 16; g.strokeRect(0, 0, w, h); words(g, 'DARTS', w / 2, h * .1, h * .09, '#f3efe2', { font: 'hand' }); lines(g, ['Fitzy   3', 'Sully   41', 'Wall    208', 'Kevin   0', '', 'Aim for', 'the board,', 'Kevin'], w / 2, h * .23, h * .092, h * .066, '#e9e4d4', { font: 'hand' }); });
  k.poly(k.rect(x - .5, -D + .3, x + .5, -D + 2.75), .008, true, '#161413', { kind: 'carpet' }); k.poly(k.rect(x - .5, -D + 2.6, x + .5, -D + 2.67), .012, true, '#d9b53a');
  const r = rng(9); for (let i = 0; i < 7; i++) { const a = r() * 6.3, q = .3 + r() * .28, p = [x + Math.cos(a) * q, 1.75 + Math.sin(a) * q * .8, z + .06]; k.tube(p, [p[0] + .01, p[1] + .02, p[2] + .11], .005, '#c9a24c', { n: 5, ...steel }); k.box(p[0] + .01, p[1], p[2] + .1, .004, .045, .04, '#c0392b', { seg: 9, bottom: true }); }
}

function jukebox(k, x, z, rot) {
  k.at(x, 0, z, rot, () => {
    k.box(0, 0, 0, .9, .95, .56, '#5a2a12', { ...wood, solid: true }); k.at(0, .95, 0, 0, () => { const n = 14, p = Array.from({ length: n + 1 }, (_, i) => [-Math.cos(i / n * PI) * .45, Math.sin(i / n * PI) * .5]); for (let i = 0; i < n; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; k.quad([c, d, .28], [c, d, -.28], [a, b, -.28], [a, b, .28], '#5a2a12', { ...wood, toward: [(a + c) * 5, (b + d) * 5, 0] }); k.quad([a, 0, .28], [c, 0, .28], [c, d, .28], [a, b, .28], '#2a1108', { seg: 3 }); k.quad([a * .98, b * .98, .3], [c * .98, d * .98, .3], [c * .82, d * .82, .3], [a * .82, b * .82, .3], ['#ff7a1f', '#ff3d6a', '#ffc23a'][i % 3], { glow: 2.2, seg: 3 }); } });
    for (const s of [-1, 1]) k.box(s * .39, .08, .29, .07, .87, .03, s > 0 ? '#ff7a1f' : '#ffc23a', { glow: 2 });
    plate(k, 0, .98, .295, 0, .66, .34, 420, (g, w, h) => { g.fillStyle = '#ffe9b8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const X = 6 + i % 3 * (w / 3), Y = 6 + Math.floor(i / 3) * (h / 4); g.fillStyle = i % 2 ? '#fff' : '#fbd0c0'; g.fillRect(X, Y, w / 3 - 10, h / 4 - 8); words(g, ['WICKED LONELY', 'PAHK MY HEART', 'ROTARY LOVE', 'DUMPSTER RAIN', 'NANA SAID NO', 'BRIDGE TOLL BLUES', 'MY EX DRIVES A ZAMBONI', 'GREEN LINE CRYING', 'CHOWDAH BABY', 'STORROWED', 'IRISH GOODBYE', 'KEVIN'][i], X + w / 6 - 5, Y + h / 8 - 3, h * .085, '#7a1f12', { font: 'plain', weight: 'bold', max: w / 3 - 16 }); } }, { glow: 1.1 });
    k.box(0, .3, .3, .6, .42, .03, '#c9a24c', steel); for (let i = 0; i < 9; i++) k.box(-.24 + i * .06, .33, .32, .02, .36, .012, '#4a2a10', steel); k.light(0, 1.1, .7, { power: 12, col: '#ff8a4a', r: .2 });
  });
}

export function build(k) {
  const r = rng(11);
  k.seg = .55;
  shell(k, { w: W, d: D, h: H, door: 1.4, wall: '#8a3a2c', backWall: '#7a5440', backStyle: { kind: 'brick' }, floor: '#7a5233', ceil: '#b39c72', ceilStyle: { kind: 'tiles', scale: .5, gloss: .3 }, windows: [{ x: -2.1, w: 2.2, y0: 1.0, y1: 2.45, bars: [3, 1] }], trim: dark, leaf: '#1f3a28', base: dark, wainscot: { h: 1.12, col: '#6a3d22' }, crown: '#3a2013' });
  bar(k); darts(k); jukebox(k, 3.65, -10.0, R);
  for (const z of [-2.2, -4.75]) {
    booth(k, 3.1, z - .35, F, 1.75, '#7b1f24', dark); booth(k, 3.1, z - 2.05, 0, 1.75, '#7b1f24', dark);
    k.box(3.2, .72, z - 1.2, 1.5, .045, .72, '#6f3d1d', { ...wood, gloss: .7, bottom: true }); k.cyl(3.1, 0, z - 1.2, .05, .05, .72, '#1f1c1a', { ...steel, n: 8, cap: false }); k.lathe(3.1, 0, z - 1.2, [[.26, 0], [.25, .02], [.05, .05]], '#1f1c1a', steel); k.block(2.5, z - 1.5, 3.95, z - .9, 0, .8);
    pendant(k, 3.1, 1.8, z - 1.2, H, '#7a1f1a', { r: .2, power: 8 }); pint(k, 2.8, .765, z - 1.05); pint(k, 3.05, .765, z - 1.4, '#2a120a', .06); k.lathe(3.65, .765, z - 1.2, [[.05, 0], [.05, .1], [.035, .12], [0, .13]], '#c0281c', { n: 10, gloss: .5 }); k.lathe(3.52, .765, z - 1.12, [[.11, 0], [.13, .03], [.12, .03], [0, .012]], '#e9e2d2', { n: 14 }); for (let i = 0; i < 7; i++) k.box(3.52 + Math.cos(i * 2) * .05, .785 + i * .006, z - 1.12 + Math.sin(i * 2) * .05, .015, .013, .1, '#e0b04a', { rot: i, seg: 9 });
  }
  const pic = (y, z, w, h, f, draw, px = 420) => framed(k, f > 0 ? W / 2 : -W / 2, y, z, f > 0 ? R : L, w, h, px, draw, dark);
  pic(1.42, -2.55, .62, .82, 1, (g, w, h) => { paper(g, w, h, '#f0e4c4'); words(g, 'LOST', w / 2, h * .12, h * .15, '#b3261c'); g.fillStyle = '#3a3a3a'; g.beginPath(); g.ellipse(w / 2, h * .46, w * .26, h * .13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(w * .7, h * .42); g.quadraticCurveTo(w * .95, h * .3, w * .85, h * .55); g.lineWidth = 12; g.strokeStyle = '#3a3a3a'; g.stroke(); g.fillStyle = '#fff'; for (const x of [.4, .5]) { g.beginPath(); g.arc(w * x, h * .43, 9, 0, 7); g.fill(); } lines(g, ['ONE TOOTH (MINE)', 'Last seen: Tuesday', 'Reward: a beer'], w / 2, h * .7, h * .09, h * .06, '#2a1a10', { font: 'type' }); });
  pic(1.42, -3.45, .8, .58, 1, (g, w, h) => { g.fillStyle = '#14304a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6d3a4'; g.fillRect(0, h * .72, w, h * .28); g.fillStyle = '#c33'; g.beginPath(); g.moveTo(w * .3, h * .62); g.lineTo(w * .74, h * .62); g.lineTo(w * .66, h * .76); g.lineTo(w * .36, h * .76); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * .5, h * .12); g.lineTo(w * .5, h * .58); g.lineTo(w * .72, h * .58); g.fill(); words(g, 'SS LIABILITY, 1987 (SANK)', w / 2, h * .9, h * .08, '#3a2413', { font: 'type' }); });
  pic(1.45, -5.15, .72, .72, 1, (g, w, h) => { g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, w, h); lines(g, ['SOFTBALL', 'CHAMPIONS'], w / 2, h * .13, h * .12, h * .12, '#1f5a34'); for (let i = 0; i < 9; i++) { const X = w * (.14 + i % 5 * .18), Y = h * (.48 + Math.floor(i / 5) * .24); g.fillStyle = '#1f5a34'; g.fillRect(X - 18, Y, 36, 50); g.fillStyle = ['#e0b08a', '#8a5a3a', '#c98f68'][i % 3]; g.beginPath(); g.arc(X, Y - 14, 15, 0, 7); g.fill(); g.fillStyle = '#23395f'; g.fillRect(X - 16, Y - 32, 32, 9); } words(g, '(other team got arrested)', w / 2, h * .94, h * .055, '#3a2413', { font: 'hand' }); });
  pic(1.42, -6.1, .55, .8, 1, (g, w, h) => { g.fillStyle = '#b3261c'; g.fillRect(0, 0, w, h); lines(g, ['BAR', 'RULES'], w / 2, h * .1, h * .11, h * .12, '#ffe9b8'); lines(g, ['1. No fighting', '2. Fight outside', '3. Not THAT outside', '4. Tip the bartender', '5. Not like a cow', '6. Kevin is banned', '7. Hi Kevin'], w / 2, h * .36, h * .087, h * .056, '#fff6e0', { font: 'type', weight: 'bold' }); });
  neon(k, W / 2 - .02, 1.95, -8.0, R, 1.25, .62, 700, (g, w, h) => { tubePath(g, '#ff4a3a', h * .03, q => q.roundRect(w * .05, h * .08, w * .9, h * .84, h * .2)); tubeText(g, 'COLD BEER', w / 2, h * .36, h * .27, '#ffd23f', { font: 'plain', weight: 'bold' }); tubeText(g, 'warm welcome', w / 2, h * .68, h * .24, '#ff4a3a'); }, '#ff6a4a', { power: 12 });
  plate(k, W / 2 - .01, 1.35, -8.0, R, .9, .42, 520, (g, w, h) => { g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f5a34'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); words(g, 'DAYS SINCE LAST FIGHT', w * .5, h * .22, h * .15, '#1f5a34'); words(g, '0', w * .5, h * .62, h * .55, '#b3261c', { font: 'hand' }); });
  k.wall([-3.55, -D + .02], [-2.6, -D + .02], 0, 2.1, '#2f4a38', { ...wood, solid: false }); for (const x of [-3.6, -2.55]) k.box(x, 0, -D + .05, .1, 2.2, .1, dark, wood); k.box(-3.075, 2.1, -D + .05, 1.15, .1, .1, dark, wood); k.sphere(-2.7, 1.02, -D + .08, .035, '#c9a24c', steel);
  plate(k, -3.075, 1.5, -D + .03, 0, .5, .3, 360, (g, w, h) => { g.fillStyle = '#e0b13f'; g.fillRect(0, 0, w, h); lines(g, ['BATHROOM', 'good luck'], w / 2, h * .34, h * .36, h * .27, '#1a1208', { font: 'fat' }); });
  plate(k, -1.2, 1.25, -D + .01, 0, .72, .95, 460, (g, w, h) => { paper(g, w, h, '#e6d6ae'); words(g, 'WANTED', w / 2, h * .1, h * .13, '#3a1d10', { font: 'serif', weight: 'bold' }); g.fillStyle = '#cbb78a'; g.fillRect(w * .18, h * .2, w * .64, h * .42); g.fillStyle = '#5a4630'; g.beginPath(); g.arc(w / 2, h * .38, h * .1, 0, 7); g.fill(); g.fillRect(w * .32, h * .48, w * .36, h * .14); g.fillStyle = '#3a2a1c'; g.fillRect(w * .33, h * .26, w * .34, h * .05); lines(g, ['KEVIN', 'for: karaoke', 'REWARD $40'], w / 2, h * .71, h * .1, h * .09, '#3a1d10', { font: 'serif', weight: 'bold' }); });
  k.at(-1.2, 2.33, -D + .02, 0, () => { k.box(0, 0, .06, .95, .56, .07, '#111214', { gloss: .5 }); k.sign([-.43, .04, .1], [.43, .04, .1], [.43, .52, .1], [-.43, .52, .1], [520, 290], (g, w, h) => { g.fillStyle = '#2b7a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#b5834a'; g.beginPath(); g.moveTo(w * .5, h * .3); g.lineTo(w * .75, h * .55); g.lineTo(w * .5, h * .82); g.lineTo(w * .25, h * .55); g.fill(); g.fillStyle = '#fff'; for (const [x, y] of [[.5, .3], [.75, .55], [.5, .82], [.25, .55]]) g.fillRect(w * x - 7, h * y - 5, 14, 10); g.fillStyle = 'rgba(8,16,40,.9)'; g.fillRect(0, h * .83, w, h * .17); words(g, 'BOSTON 1   NEW YORK 14   TOP 3RD', w / 2, h * .915, h * .1, '#ffe38a', { font: 'plain', weight: 'bold' }); g.fillStyle = '#c22'; g.fillRect(12, 12, 74, 30); words(g, 'LIVE', 49, 28, 22, '#fff', { font: 'plain', weight: 'bold' }); }, { glow: 1.6 }); });
  round(k, -.35, -9.7, .34, 1.05, '#6f3d1d'); k.post(-.35, -9.7, .3, 0, 1.05); pint(k, -.45, 1.055, -9.6); pint(k, -.22, 1.055, -9.82, '#2a120a'); 
  k.box(-1.25, 0, -D + .32, .7, .75, .5, '#24556b', { gloss: .4, solid: true }); k.box(-1.25, .75, -D + .3, .7, .35, .42, '#d9d2c0', { gloss: .4 }); plate(k, -1.25, .12, -D + .575, 0, .6, .55, 300, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); lines(g, ['SCRATCH', 'TICKETS'], w / 2, h * .25, h * .24, h * .22, '#b3261c', { edge: '#fff' }); words(g, 'RETIRE BY FRIDAY', w / 2, h * .8, h * .11, '#23395f'); }, { glow: .5 });
  k.cyl(3.65, 0, -8.75, .2, .22, .5, '#4d4a44', { ...steel, cap: false, solid: true }); k.lathe(3.65, .49, -8.75, [[.21, 0], [.17, .04], [0, .05]], '#22201d');
  for (let i = 0; i < 26; i++) { const a = i / 25, x = -.9 + Math.sin(a * PI * 3) * .06, z = -.5 - a * (D - 1), y = H - .28 - Math.abs(Math.sin(a * PI * 5)) * -.18; k.sphere(x, y, z, .022, ['#ff5a3a', '#5adf6a', '#ffcf4a', '#5ab0ff'][i % 4], { glow: 4, rings: 4, n: 6 }); if (i < 25) { const b = (i + 1) / 25; k.tube([x, y + .02, z], [-.9 + Math.sin(b * PI * 3) * .06, H - .28 - Math.abs(Math.sin(b * PI * 5)) * -.18 + .02, -.5 - b * (D - 1)], .005, '#14301c', { n: 3, seg: 9 }); } }
  for (const z of [-1.6, -4.6, -7.6, -10.2]) k.light(.6, 2.55, z, { power: 50, col: '#ffcf9c', r: .6 }); k.light(3.2, 2.5, -8.4, { power: 16, col: '#ffc890', r: .5 });
  k.poly(k.rect(.75, -1.7, 2.05, -.3), .012, true, '#2a2624', { kind: 'carpet' });
  k.person('sully', -3.15, 0, -4.4, R, { act: 'serve', fig: 'm2', top: 0xf2efe6, low: 0x20242a, size: 1.02 });
  for (const [z, fig, top, low, hat] of [[-3.65, 'm5', 0x2c5a3c, 0x26303f, 'cap:#7a1f1a'], [-4.5, 'm4', 0, 0, 0], [-7.05, 'f2', 0xa33a4a, 0x26303f, 0]]) k.person('regular', -1.55, 0, z, L, { act: 'sit', bar: true, seat: .76, foot: .26, fig, top, low, hat });
  k.person('kevin', .45, 0, -9.75, L, { act: 'talk', fig: 'm3', top: 0xd89a2a, hat: 'traffic' }); k.person('pal', -1.1, 0, -9.15, 2.0, { act: 'talk', fig: 'm6' });
  k.person('booth', 3.35, 0, -2.6, F, { act: 'sit', fig: 'f4', top: 0x3b6ea0 }); k.person('booth', 3.35, 0, -4.2, 0, { act: 'sit', fig: 'm1', top: 0x5a4a8a, low: 0x222222 });
  k.act('sully', -1.75, 0, -4.05, 'Talk to Sully', { r: 1.5, at: [-3.15, 1.5, -4.4] });
  k.act('darts', 1.35, 0, -D + 2.75, 'Play darts', { r: 1.35, at: [1.35, 1.73, -D] });
  k.act('bell', -1.65, 0, -8.35, 'Ring the bell', { r: .95, at: [-2.2, 1.6, -8.25] });
  k.act('juke', 2.7, 0, -10.0, 'Feed the jukebox', { r: 1, at: [3.65, 1, -10] });
  k.act('scratch', -1.25, 0, -D + 1.3, 'Buy a scratch ticket', { r: .8, icon: 'cash', at: [-1.25, 1, -D + .3] });
  k.act('kevin', .2, 0, -8.9, 'Talk to Kevin', { r: .9, at: [.45, 1.6, -9.75] });
}
export const shots = [['door', 1.4, 0, -1.3, -18, -.04], ['bar', .3, 0, -2.6, -50, -.05], ['darts', 1.2, 0, -7.2, 5, -.02], ['back', .4, 0, -9.0, 160, -.05], ['booths', -.6, 0, -6.6, 60, -.08]];
