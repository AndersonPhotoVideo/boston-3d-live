import { SURF, PROFILE, disc, beam } from './kit.js';
import { FRONT, MASS, OUTLINE } from './theatres-data.js';
import { xyz, pane, archBand, lamp, blank, flat, shell, bulbLine, reveal, FR } from './theatres-parts.js';
import { slab } from './stuart-parts.js';
import { signAtlas, label } from './sign-atlas.js';

const PARA = FRONT.paramount[0][1];
const stone = '#c2c4c0', pale = '#d2d3cf', pier = '#b9bbb7', navy = '#16264f', navyDk = '#0b1638', maroon = '#7c2413', black = '#14161a', granite = '#23272a';
const red = '#ff4a24', orange = '#ff8a1c', gold = '#ffb52e', warm = '#ffe9b0', white = '#fff6dc';
const AMBER = [gold, orange, gold, red], HOT = [red, orange, red, gold];
const B = { s: 9.4, t: .28, d0: .55, d1: 4.75, in1: 2.05, in2: 2.6, y0: 12.7, top: 30.4, tip: 32.2, shoulder: 27.3, neck: 1.35 };
const FOOT = [[4.2, 12.1, 12.7], [3.6, 11.4, 12.1], [2.8, 10.8, 11.4], [1.9, 10.3, 10.8]];
const Q = [[0, 2.6, 6.95], [2.6, 4.2, 7.55], [4.2, 8.0, 8.05], [8.0, 8.9, 7.8], [8.9, 14.2, 8.35], [14.2, 15.1, 7.8], [15.1, 18.9, 8.05], [18.9, 20.5, 7.55], [20.5, 23.1, 6.95]];
const TOWER = [[.15, .7, 11.4], [.7, 1.25, 10.3], [1.25, 1.9, 9.6], [1.9, 3.1, 9.1], [3.1, 3.7, 8.6]];

const glyph = (c, w, h, fg) => {
  c.strokeStyle = fg; c.lineWidth = h * .09;
  for (const [x0, e] of [[w * .1, 1], [w * .9, -1]]) for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(x0 + e * w * .04 * i, h * (.82 - i * .2)); c.lineTo(x0 + e * w * (.17 + .05 * i), h * (.82 - i * .2)); c.lineTo(x0 + e * w * (.17 + .05 * i), h * (.62 - i * .2)); c.lineTo(x0 + e * w * .38, h * (.62 - i * .2)); c.stroke();
  }
};
const letter = t => (c, w, h) => {
  c.fillStyle = navy; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffe6cf'; c.fillRect(0, h * .965, w, h * .035);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.font = `600 ${h * .84}px "Century Gothic", Futura, "Trebuchet MS", Arial, sans-serif`;
  c.lineWidth = h * .085; c.strokeStyle = '#ff6a4a'; c.strokeText(t, w / 2, h * .52, w * .84);
  c.lineWidth = h * .03; c.strokeStyle = c.fillStyle = '#fff4e4'; c.strokeText(t, w / 2, h * .52, w * .84); c.fillText(t, w / 2, h * .52, w * .84);
};
const column = (c, w, h) => {
  const H = B.tip - B.y0, X = d => (d - B.d0) / (B.in1 - B.d0) * w, Y = y => (B.tip - y) / H * h;
  c.fillStyle = navy; c.fillRect(0, 0, w, h);
  const path = (o, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(X(B.in1), Y(B.top - .5 - o)); c.lineTo(X(B.neck + o), Y(B.top - .5 - o)); c.lineTo(X(B.neck + o), Y(B.shoulder - o)); c.lineTo(X(B.d0 + o), Y(B.shoulder - o)); c.lineTo(X(B.d0 + o), Y(B.y0 + o)); c.lineTo(X(B.in1), Y(B.y0 + o)); c.stroke(); };
  path(.09, '#fff6dc', w * .1); path(.27, '#ffb92e', w * .075);
  ['#ff4b3a', '#ffcf3c', '#ff8a3a', '#ff4b5e', '#ffe04a', '#ff8a3a', '#ff4b3a', '#ffcf3c'].forEach((col, i) => {
    const x = X(1.42), y = Y(26.2 - i * 1.17), r = w * (.17 + (i % 3 === 1 ? .04 : 0));
    c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = '#fff0b8'; for (let a = 0; a < 8; a++) { c.beginPath(); c.arc(x + Math.cos(a * .785) * r * .68, y + Math.sin(a * .785) * r * .68, r * .13, 0, 7); c.fill(); }
    c.beginPath(); c.arc(x, y, r * .2, 0, 7); c.fill();
  });
  for (const [o, col, lw] of [[0, '#fff6dc', w * .07], [.2, '#ffb92e', w * .06]]) { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(X(1.02 + o), Y(17.0 - o), X(1.84 - o) - X(1.02 + o), Y(13.4 + o) - Y(17.0 - o)); }
};
const wave = (c, w, h) => {
  c.fillStyle = '#8e2412'; c.fillRect(0, 0, w, h);
  [[.2, '#ff5a2c'], [.42, '#ffc23a'], [.64, '#ff5a2c'], [.84, '#ffc23a']].forEach(([x, col]) => { c.strokeStyle = col; c.lineWidth = w * .13; c.beginPath(); for (let y = 0; y <= h; y += 3) c.lineTo(w * x + Math.sin(y / 8.5) * w * .09, y); c.stroke(); });
};
const doorCell = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d9b676'); g.addColorStop(1, '#4a3524'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(30,20,14,.45)'; for (const [x, z] of [[.16, .3], [.62, .22], [.84, .34]]) c.fillRect(w * x, h * (1 - z - .12), w * .06, h * z);
  c.strokeStyle = '#7d5a2c'; c.lineWidth = w * .05; for (const x of [.02, .5]) c.strokeRect(w * x, h * .02, w * .48, h * .97);
  c.fillStyle = '#e8c87a'; c.fillRect(w * .43, h * .42, w * .03, h * .2); c.fillRect(w * .54, h * .42, w * .03, h * .2);
};
const posterCell = (bg, fg, rows) => (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.beginPath(); c.arc(w * .5, h * .34, w * .27, 0, 7); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(w * .62, h * .3, w * .2, 0, 7); c.fill(); c.save(); c.translate(0, h * .62); label(c, w, h * .3, rows, { fg, size: .8 }); c.restore(); };
const board = (c, w, h) => { c.fillStyle = black; c.fillRect(0, 0, w, h); label(c, w, h, 'PARAMOUNT', { fg: '#fff0b0', font: '800 {}px "Century Gothic", Futura, Arial, sans-serif', size: .74, fill: .92 }); };
const window_ = (text, bg = '#e2c48a') => (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = '#5a4226'; c.fillRect(0, h * .74, w, h * .26); c.fillRect(0, 0, w, h * .3); c.save(); label(c, w, h * .3, text, { fg: '#ffe6b0', size: .7 }); c.restore(); };
const CELLS = { column: [0, 0, 112, 1024, column], colLow: [0, 257, 112, 767, 'column'], colTop: [60, 121, 52, 136, 'column'], wave: [112, 0, 48, 1024, wave] };
[...'PARMOUNT'].forEach((t, i) => { CELLS[t] = [160 + (i % 4) * 216, Math.floor(i / 4) * 180, 216, 180, letter(t)]; });
Object.assign(CELLS, {
  board: [160, 364, 432, 84, board],
  glyph: [592, 364, 432, 84, (c, w, h) => { c.fillStyle = '#4a4d55'; c.fillRect(0, 0, w, h); glyph(c, w, h, '#d9dbe0'); }],
  led: [160, 452, 864, 84, (c, w, h) => { c.fillStyle = '#0a0c12'; c.fillRect(0, 0, w, h); label(c, w, h, 'TONIGHT ON THE ROBERT J. ORCHARD STAGE  ::  DOORS 7 PM', { fg: '#6fd0ff', size: .56, fill: .95 }); }],
  end: [160, 540, 288, 200, (c, w, h) => { c.fillStyle = '#0c0d11'; c.fillRect(0, 0, w, h); label(c, w, h, ['LIVE', 'ON STAGE', 'TONIGHT'], { fg: '#ffdcae', font: '700 {}px "Courier New", monospace', size: .72 }); }],
  doors: [452, 540, 170, 230, doorCell],
  p0: [626, 540, 110, 165, posterCell('#6f1f2a', '#f0cf86', ['NEW', 'PLAYS'])], p1: [740, 540, 110, 165, posterCell('#17455a', '#f3ead4', ['DANCE', 'WEEK'])], p2: [854, 540, 110, 165, posterCell('#2d5a41', '#f2dc9a', ['FILM', 'SERIES'])],
  box: [160, 746, 180, 130, window_('BOX OFFICE')], cafe: [344, 776, 180, 130, window_('TICKETS')],
  lattice: [528, 776, 160, 240, (c, w, h) => { c.fillStyle = '#1b1d22'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a7079'; c.lineWidth = 3; for (let x = 0; x <= 4; x++) { c.beginPath(); c.moveTo(x * w / 4, 0); c.lineTo(x * w / 4, h); c.stroke(); } for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.beginPath(); c.ellipse((x + .5) * w / 4, (y + .5) * h / 4, w * .085, h * .11, 0, 0, 7); c.stroke(); } }],
});

function blade(k, f, A, bulbs) {
  const { s, t, d0, d1, in1, in2, y0, top, tip, shoulder, neck } = B, near = k.lod < 2;
  slab(k, f, s - t, s + t, in2, d1, y0, top, navy); slab(k, f, s - t, s + t, d0, in1, y0, shoulder, navy); slab(k, f, s - t, s + t, neck, in1, shoulder, top - .5, navy);
  slab(k, f, s - t - .1, s + t + .1, in1, in2, y0, tip, maroon);
  slab(k, f, s - t - .08, s + t + .08, in2 - .05, d1 + .08, top, top + .28, '#c4551c');
  for (const [w, a, b] of FOOT) { const m = (d0 + d1) / 2; slab(k, f, s - t - .06, s + t + .06, m - w / 2, m + w / 2, a, b, maroon, { bottom: true }); }
  if (!near) { [...'PARAMOUNT'].forEach((_, i) => { const h = (top - y0) / 9; slab(k, f, s - t - .03, s + t + .03, in2 + .55, d1 - .55, top - h * (i + .85), top - h * (i + .15), '#ffd9b8'); }); return; }
  const h = (top - y0) / 9, H = tip - y0;
  for (const dir of [1, -1]) {
    const at = s + dir * (t + .012);
    [...'PARAMOUNT'].forEach((c, i) => A.side(c, f, at, dir, in2, d1, top - h * (i + 1), top - h * i));
    A.side('colLow', f, at, dir, d0, in1, y0, shoulder, dir > 0); A.side('colTop', f, at, dir, neck, in1, shoulder, top - .5, dir > 0);
    A.side('wave', f, s + dir * (t + .112), dir, in1, in2, y0, tip);
    const x = s + dir * (t + .09), m = (d0 + d1) / 2;
    for (const [w, a, b] of FOOT) for (const y of [a + .14, b - .16]) bulbLine(bulbs, f, [x, m - w / 2 + .12, y], [x, m + w / 2 - .12, y], .26, HOT);
    bulbLine(bulbs, f, [x, in2 + .1, top + .14], [x, d1, top + .14], .24, AMBER);
    bulbLine(bulbs, f, [x, d0 + .02, y0 + .1], [x, d0 + .02, shoulder], .3, [white]);
  }
  for (let y = y0 + .3; y < top; y += .3) if (!k.lod) bulbs.push([...xyz(f, s, d1 + .06, y), AMBER[Math.round(y * 3.3) % 4]]);
  for (const y of [y0 + 1.2, (y0 + shoulder) / 2, shoulder - 1]) slab(k, f, s - .12, s + .12, 0, d0, y, y + .22, '#2a2c30', { metal: true });
  for (const e of [-1, 1]) beam(k, xyz(f, s + e * 3.2, .1, 27), xyz(f, s, 3.4, 24), .05, '#2a2c30', { metal: true });
}

function marquee(k, f, A, bulbs, L) {
  const M0 = .5, M1 = L - .45, D = 3.9, Y0 = 3.9, YL = 4.75, YT = 5.95, YB = 6.45, near = k.lod < 2, W = M1 - M0;
  slab(k, f, M0, M1, 0, D, Y0 + .35, YB, black, { metal: true });
  slab(k, f, M0 + .35, M1 - .35, 0, D - .35, Y0, Y0 + .35, maroon);
  slab(k, f, M0 - .1, M1 + .1, D - .25, D + .1, YT, YB, maroon); slab(k, f, M0 - .1, M1 + .1, D - .25, D + .1, Y0 + .35, YL, maroon);
  for (const s of [M0, M1]) { slab(k, f, s - .1, s + .1, 0, D, YT + .95, YT + 1.2, maroon); slab(k, f, s - .1, s + .1, 0, D, Y0 + .35, YL, maroon); slab(k, f, s - .14, s + .14, D - .3, D + .14, Y0 + .3, YB + .5, maroon); }
  k.poly([xyz(f, M0, 0, Y0 - .01), xyz(f, M1, 0, Y0 - .01), xyz(f, M1, D, Y0 + .1), xyz(f, M0, D, Y0 + .1)], '#caa046', 0, [0, -1, 0], true);
  const X = W / 23.1;
  for (const [a, b, y] of Q) slab(k, f, M0 + a * X, M0 + b * X, D - .45, D - .1, YB, y, maroon);
  for (const s of [M0, M1]) for (const [a, b, y] of TOWER) slab(k, f, s - .14, s + .14, a, b, YB + .5, y, maroon);
  if (!near) { pane(k, f, M0 + .3, M1 - .3, YL, YT, '#7fc4ea', { d: D + .03 }); return; }
  A.front('led', f, M0 + .15, M1 - .15, YL, YT, D + .03);
  A.front('board', f, M0 + 9.05 * X, M0 + 14.05 * X, YB + .32, 7.95, D - .08);
  for (const [a, b] of [[4.35, 7.85], [15.25, 18.75]]) A.front('glyph', f, M0 + a * X, M0 + b * X, YB + .32, 7.75, D - .08);
  for (const [s, dir] of [[M0, -1], [M1, 1]]) {
    const o = s + dir * .16;
    slab(k, f, s - .14, s + .14, .1, D - .3, YL, YB + 1.45, black);
    A.side('end', f, o, dir, .35, D - .35, YL + .05, YB - .02); A.side('board', f, o, dir, .3, D - .35, YB + .1, YB + .8);
    A.side('glyph', f, o, dir, 1.3, 3.0, 8.1, 8.85);
    const e = s + dir * .19, P = [];
    for (const [a, b, y] of TOWER) P.push([a, y - .08], [b, y - .08]);
    for (let i = 0; i + 1 < P.length; i++) bulbLine(bulbs, f, [e, P[i][0] + .05, P[i][1]], [e, P[i + 1][0] - .02, P[i + 1][1]], .24, AMBER);
    bulbLine(bulbs, f, [e, .2, YB + .95], [e, D - .2, YB + .95], .26, HOT); bulbLine(bulbs, f, [e, .24, YB + 1.2], [e, .24, 11.2], .26, HOT);
    for (const y of [Y0 + .45, Y0 + .72]) bulbLine(bulbs, f, [e, .2, y], [e, D, y], .27, AMBER);
    for (const d of [.18, D - .1]) bulbLine(bulbs, f, [e, d, YL], [e, d, YB + .85], .27, HOT);
  }
  for (const [y, c] of [[Y0 + .45, AMBER], [Y0 + .72, HOT], [YT + .12, HOT], [YB - .1, AMBER]]) bulbLine(bulbs, f, [M0, D + .13, y], [M1, D + .13, y], .27, c);
  const R = [];
  for (const [a, b, y] of Q) R.push([M0 + a * X, y], [M0 + b * X, y]);
  for (const [o, c] of [[.07, AMBER], [.33, HOT]]) for (let i = 0; i + 1 < R.length; i++) bulbLine(bulbs, f, [R[i][0], D - .06, R[i][1] - o], [R[i + 1][0], D - .06, R[i + 1][1] - o], .27, c);
  for (const a of [4.2, 8.0, 8.9, 14.2, 15.1, 18.9]) bulbLine(bulbs, f, [M0 + a * X, D - .04, YB + .1], [M0 + a * X, D - .04, 7.7], .27, HOT);
  for (let s = M0 + .5; s < M1; s += .62) bulbLine(bulbs, f, [s, .9, Y0 + .0], [s, D - .2, Y0 + .06], k.lod ? 1.2 : .6, ['#fff0a8']);
  for (const s of [3.2, 8.2, 15.6, 21]) beam(k, xyz(f, s, .05, 11.6), xyz(f, s, D - .7, 7.0), .06, '#5b3a34', { metal: true });
}

export const paramount = {
  name: 'Paramount Theatre', home: 'common', anchor: [231, 186], height: 32.4, outline: OUTLINE.paramount, error: [.2, 1, 3.5],
  build(k) {
    const f = FR.para, L = f.L, bulbs = [], A = signAtlas(k, 1024, CELLS, { glow: .75 }), S = { finish: SURF.ASHLAR };
    k.prism(PARA, 0, 25.5, shell(f, blank(stone, SURF.CONCRETE), blank('#a08475')), flat('#b0b2ae'));
    for (const [h, ring] of MASS.paramount) k.prism(ring, 0, h, blank(), flat());
    blade(k, f, A, bulbs);
    marquee(k, f, A, bulbs, L);
    if (k.lod > 1) return;
    k.sweep(PARA, 25.5, PROFILE.cornice, pale, S);
    slab(k, f, 0, 7.2, -3, .2, 25.5, 26.5, pier); slab(k, f, 14.4, L, -3, .2, 25.5, 26.8, pier); slab(k, f, 16.4, L - 2, -3, .24, 26.8, 27.4, pier);
    if (!k.lod) for (let y = 3.9; y < 25; y += 1.3) slab(k, f, 0, L, 0, .025, y, y + .035, '#8f938f');
    if (!k.lod) for (let j = 0, y = 3.9; y < 25; y += 1.3, j++) for (let s = j % 2 ? 1.2 : 2.4; s < L; s += 2.4) if (s < 7 || s > 14.6) slab(k, f, s - .018, s + .018, 0, .025, y, y + 1.3, '#8f938f');
    for (const [a, b, y] of [[7.0, 11.6, 24.6], [11.6, 14.4, 28.2]]) {
      slab(k, f, a, b, -1, .3, 3.5, y, pier, S);
      for (let s = a + .16; s < b - .1; s += k.lod ? .5 : .29) slab(k, f, s, s + .15, .3, .44, 3.5, y - (a > 9 ? 2.6 : .5), '#c8cac6');
      slab(k, f, a - .08, b + .08, -1, .5, y - .3, y, pale, S);
    }
    slab(k, f, 11.9, 14.1, .3, .4, 25.9, 27.7, '#a9aca8', S);
    if (!k.lod) for (const s of [12.4, 13.0, 13.6]) for (const y of [26.3, 26.9]) disc(k, ...xyz(f, s, .43, y + (s === 13 ? .18 : 0)), .27, f.n, '#d0d2ce', { seg: 9, ...S });
    for (const [s0, s1, y0, y1] of [[2.0, 3.7, 8.6, 20.6], [17.2, 20.0, 7.8, 21.4]]) {
      pane(k, f, s0, s1, y0, y1, '#15171b', { d: .05 });
      const n = Math.round((y1 - y0) / ((s1 - s0) * 1.5));
      for (let i = 0; i < n; i++) A.front('lattice', f, s0, s1, y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n, .07);
      reveal(k, f, s0, s1, y0, y1, { depth: .3, thick: .28, colour: '#aeb0ac' });
    }
    for (const [s, y, r] of [[18.6, 23.6, 1.15], [2.85, 22.6, 1.05]]) {
      archBand(k, f, s, y, r, r + .2, 0, .2, '#a2a5a3', { ...S, a0: 0, a1: Math.PI * 2, seg: 20 });
      disc(k, ...xyz(f, s, .1, y), r, f.n, '#8e918f', S); disc(k, ...xyz(f, s, .16, y), r * .5, f.n, '#c4c6c3', S);
      if (!k.lod) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; disc(k, ...xyz(f, s + Math.cos(a) * r * .74, .16, y + Math.sin(a) * r * .74), r * .19, f.n, '#bfc1be', { seg: 8, ...S }); }
    }
    pane(k, f, 0, L, 0, 3.9, '#0f1113', { d: .04 });
    const G = [0, 4.0, 8.0, 12.0, 16.0, 20.0, L];
    G.forEach((s, i) => slab(k, f, Math.max(0, s - .42), Math.min(L, s + .42), 0, .8, 0, 3.75, granite, { finish: 0, metal: true }));
    slab(k, f, 0, L, 0, .8, 3.2, 3.8, granite, { metal: true }); slab(k, f, 0, L, 0, .86, 0, .28, '#3a3f42', S);
    const door = s => { slab(k, f, s - 1.02, s + 1.02, 0, .2, 0, 2.95, '#6b4c26', { metal: true }); A.front('doors', f, s - .92, s + .92, .06, 2.45, .22); slab(k, f, s - .92, s + .92, .2, .24, 2.55, 2.85, '#ffdf9e'); };
    for (const s of [6.0, 10.0, 14.0]) for (const e of [-.98, .98]) door(s + e * .85);
    const frame = (n, a, b, y0, y1) => { slab(k, f, a - .09, b + .09, 0, .2, y0 - .09, y1 + .09, '#8a8d8f', { metal: true }); A.front(n, f, a, b, y0, y1, .22); };
    frame('p0', .75, 1.85, .8, 2.6); frame('p1', 2.2, 3.3, .8, 2.6); frame('box', 16.7, 19.3, .9, 2.7); frame('p2', 20.7, 21.75, .8, 2.6); frame('cafe', 22.1, 23.4, .9, 2.4);
    for (const s of [.5, L - .5]) { const [x, z] = f.at(s, 4.6); lamp(k, x, z, f.rot); }
    A.done();
    k.bulbs(bulbs, .1);
  },
};
