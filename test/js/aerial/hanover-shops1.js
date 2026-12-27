import { HANOVER as H } from './hanover-data.js';
import { dress, TOMATO, LEMON, fascia, bracket, drain, meters, tins, clay, crates, bench, row, shell, between, piers, panels, cornice, dentils, board, raised, print, sheet, valance, front, blade, oval, cutout, blooms, pot, aboard, chalk, bistro, flag, USA, fairy, around, lantern, lamps, wares, pool, menus, glassText, facing, along, shift, rect, rim, paint, GOLD, BRASS, IRON, LEAF, SURF, CASES, SHELVES, xyz } from './hanover-parts.js';

const lobster = (c, W, H) => {
  const X = W / 2, Y = H / 2, r = Math.min(W, H) * .4; c.fillStyle = '#c62f2a'; c.strokeStyle = '#c62f2a'; c.lineWidth = r * .1; c.lineCap = 'round';
  const e = (x, y, a, b, t = 0) => { c.beginPath(); c.ellipse(X + x * r, Y + y * r, a * r, b * r, t, 0, 7); c.fill(); };
  e(0, -.1, .2, .42); for (let i = 0; i < 4; i++) e(0, .32 + i * .14, .17 - i * .025, .09); e(0, .92, .24, .1); e(-.62, -.68, .19, .3, .5); e(.62, -.68, .19, .3, -.5);
  for (const m of [-1, 1]) { c.beginPath(); c.moveTo(X + m * r * .15, Y - r * .3); c.quadraticCurveTo(X + m * r * .6, Y - r * .1, X + m * r * .6, Y - r * .5); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(X, Y + r * (i * .15 - .05)); c.lineTo(X + m * r * .5, Y + r * (i * .2 + .1)); c.stroke(); } }
};

const crossStreet = k => row(k, [
  [H.lobster, .34, (S, G, f) => {
    for (const i of [0, 1]) {
      const w = S.F[i], q = shell(S, { i, text: i ? 'd1.1 w1' : 'w1 w1', pier: .24, wall: '#274b63', sign: '#1f3d52', frame: '#e6decb', band: 3.7, seed: i, base: '#1c3444' });
      panels(S, w, q.w, .08, .48, '#33607d', '#1f3d52'); if (i) pool(S, '#cfe2ff', .3, i); dress(S, w, q, i ? { fas: ['#1f3d52', '#d9d2bf', null, 3.08, 3.56], tins: [1.75, 3], crate: [2.7, 2, LEMON] } : { fas: ['#1f3d52', '#d9d2bf', null, 3.08, 3.56], clay: [.22, -.22], bench: 1, drain: .06 });
    }
    cornice(S, 3.72, '#e6decb', 'wood');
    raised(S, S.F[0], S.F[0].L / 2, 3.36, .01, 'fjalla', 'NORTH END', { h: .3, w: 4.2, col: '#f6f2e6', track: .06, halo: '#cfe2ff' });
    raised(S, S.F[1], S.F[1].L / 2, 3.36, .01, 'fjalla', 'LOBSTER CO.', { h: .3, w: 3.9, col: '#e2453c', side: '#7d1d18', track: .04, halo: '#ffb0a0' });
    cutout(S, S.F[1], .3, .75, 2.7, oval(.95, .95), (c, W, H) => { rect(c, 0, 0, W, H, '#f6f2e6'); lobster(c, W, H); }, { col: '#274b63', halo: '#ffe2c0' });
    aboard(S, S.F[1], 3.6, .1, chalk('Lobster Roll'));
  }, .1, true],
  [H.h206, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.2 d1.05', wall: '#8c3f35', sign: '#efe4cc', frame: '#3a231c', pier: .34, room: CASES, base: '#5d2a24', cols: 2 });
    piers(S, f, between(q.P, 0, L), { col: '#8c3f35', w: .22 }); cornice(S, 3.97, '#8c3f35');
    raised(S, f, L / 2, 3.52, .01, 'playball', "Salumi & Formaggi", { h: .3, w: 5.2, col: '#8c2a22' });
    const v = S.awning(0, 0, 2.42, 3.02, .85, { col: '#2c6b45', stripe: '#f2ede0', scallop: .07, every: .26, s0: .25, s1: L - .25 }); wares(S, 0, q.w[0], 'cans');
    pot(S, f, L - .3, .3, { plant: 'ball' }); pool(S);
    dress(S, f, q, { fas: ['#e6d5b0', '#8c3f35', '#c9a060'], corbel: '#a04a3e', pan: ['#9c4a3e', '#6f3029'], crate: [1.5, 2, TOMATO], tins: [.6, 3], drain: .05 });
  }, .1, true],
  [H.pinsa, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'f1.6 d1.1', wall: '#17161a', sign: '#141316', frame: '#26241f', pier: .26, head: 2.85, base: '#17161a' });
    fairy(S, f, [[.1, 4], [L - .1, 4]], { d: .05 }); board(S, f, .15, L - .15, 3.12, 3.92, '#141316', GOLD, { d: .05, lip: .035 });
    raised(S, f, L / 2, 3.62, .08, 'abril', 'PINSA', { h: .36, w: 3.4, col: GOLD, side: '#6d5320', track: .12, halo: '#ffcf80' });
    print(S, f, L / 2, 3.25, .08, 4.2, .2, [['josefin', 'P I A Z Z A   R O M A N A', .5, .5, .62, .9, '#eadfc4']], { lit: .8 });
    S.awning(0, 0, 2.45, 3.05, .8, { col: '#17161a', stripe: null, v: .2, s0: .2, s1: L - .2 }); lantern(S, f, L - .2, 2.2); pool(S);
    bistro(S, f, 1.7, .5, { cloth: null }); flag(S, f, .3, 4.0);
    dress(S, f, q, { clay: [.22], tins: [3.2, 3], drain: .05 });
  }, .1, true],
  [H.improv, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.7 w1', wall: '#b5282c', sign: '#111114', frame: '#111114', pier: .3, sill: .7, base: '#7c1b1e', room: CASES });
    piers(S, f, between(q.P, 0, L), { col: '#8f1f23', w: .2, foot: .3 });
    raised(S, f, L / 2 + .4, 3.54, .03, 'kaushan', 'Improv Asylum', { h: .42, w: 5, col: '#ffd23d', side: '#7a5a12', halo: '#ffd060' });
    G.shape(facing(f, .75, 3.52, .06), [[-.33, -.27], [.33, -.27], [0, .33]], '#ffd23d', .9);
    G.shape(facing(f, .75, 3.5, .07), [[-.19, -.18], [.19, -.18], [0, .18]], '#b5282c', .7);
    if (S.near) for (let s = .15; s < L; s += .3) G.bulb(...xyz(f, s, .05, 3.12), .035, '#ffe9b0', 1);
    for (const p of q.w) print(S, f, (p.a + p.b) / 2, 1.48, S.glass + .04, 1.2, 1.4, [['fjalla', 'LIVE', .5, .16, .12, .8, '#ffd23d'], ['fjalla', 'COMEDY', .5, .36, .14, .84, '#fff'], ['fjalla', 'TONIGHT 8 & 10', .5, .6, .07, .84, '#fff'], ['fjalla', 'NIGHTLY SHOWS', .5, .82, .07, .84, '#ffd23d']], { bg: '#b5282c', edge: '#ffd23d', lit: .7 });
    pool(S, '#ffcf70', .5); blade(S, f, .25, .1, .85, 2.35, 3.95, (c, W, H) => { rect(c, 0, 0, W, H, '#111114'); 'COMEDY'.split('').forEach((t, i) => paint(c, 'fjalla', t, W / 2, H * (.12 + i * .152), H * .1, W * .7, '#ffd23d')); }, { lit: .9, halo: '#ffd060' });
    dress(S, f, q, { fas: ['#17161a', '#c79a2c', null, 3.2, 3.88], cor: '#7c1b1e', pan: ['#9c2226', '#7c1b1e'], sill: .7, drain: -.05 });
  }, .1, true],
]);

const parcelRow = k => row(k, [
  [H.cvs, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 w1 d1.9 w1', wall: '#8a4b3a', fin: SURF.BRICK, sign: '#e8e4da', frame: '#5d6266', metal: true, pier: .55, cols: 2, sill: .6, room: CASES, base: '#6f675c' }); cornice(S, 3.97, '#c3b7a3', 'wood');
    raised(S, f, L / 2 - 1.1, 3.5, .02, 'fira', 'CVS', { h: .42, w: 3, col: '#c8202c', depth: .06, lit: 1 }); raised(S, f, L / 2 + 1.3, 3.48, .02, 'fira', 'pharmacy', { h: .3, w: 3, col: '#c8202c', depth: .05, lit: 1 }); q.w.forEach((p, i) => wares(S, 0, p, 'cans', .6)); pool(S, '#f4f7ff', .4); drain(S, f, .12);
  }],
  [H.h224, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.1 w1', wall: '#d6b98c', sign: '#234a52', frame: '#234a52', pier: .32, cols: 2, sill: .6, room: CASES, base: '#234a52' }); panels(S, f, q.w, .06, .52, '#e2caa0', '#bfa074'); cornice(S, 3.97, '#234a52', 'wood'); raised(S, f, L / 2, 3.5, .02, 'yellowtail', 'Cannoli e Caffe', { h: .36, w: 6, col: '#fbeccb', side: '#10262b', halo: '#ffd9a0' });
    S.awning(0, 0, 2.42, 3.02, .8, { col: '#234a52', stripe: '#f3e7cc', every: .32, scallop: .07, s0: .15, s1: L - .15 }); wares(S, 0, q.w[0], 'bread', .6); bistro(S, f, 1.6, .5, { cloth: null, chair: '#234a52' }); pool(S);
    dress(S, f, q, { fas: ['#234a52', '#d9bf92', GOLD], corbel: '#d9bf92', bench: 1, clay: [2.9, 4.36], drain: -.05 });
  }, .1, true],
  [H.lucca, .38, (S, G, f, L) => {
    const q = shell(S, { text: 'f1 d1.25 f1', wall: '#141413', sign: '#141413', frame: '#26241f', pier: .55, head: 2.85, base: '#0c0c0c' }); cornice(S, 3.97, '#26241f', 'wood'); piers(S, f, between(q.P, 0, L), { col: '#1d1c1b', w: .34 });
    raised(S, f, L / 2, 3.5, .03, 'leckerli', 'Lucca', { h: .56, w: 4.2, col: '#f3c233', side: '#7a5a12', depth: .09, lit: 1, halo: '#ffd070', power: .5 }); lamps(S, f, 5, 4.05, { reach: .55 }); const v = S.awning(0, 0, 2.42, 3.02, .85, { col: '#17161a', v: .24, s0: q.d[0].a - .2, s1: q.d[0].b + .2 }); valance(S, v, 'LUCCA', { font: 'cinzel', y: 2.54, h: .13, col: '#f3c233', w: 1.3 });
    if (S.mid) for (const p of q.w) for (let j = 0, n = Math.round((p.b - p.a) / .32); j <= n; j++) { const s = p.a + (p.b - p.a) * j / n; k.dome(...f.at(s, .03), .24, 2.72 + (j * 5 % 3) * .06, .26, LEAF[j % 3], { seg: 7, rings: 3, finish: SURF.SHRUB }); if (j % 3 === 0) k.dome(...f.at(s, .03), .13, 2.45, .3, LEAF[(j + 1) % 3], { seg: 6, rings: 3, finish: SURF.SHRUB }); }
    for (const s of between(q.P, 0, L)) lantern(S, f, s, 2.2, { d: .1 }); bistro(S, f, 1.8, .55, {}); bistro(S, f, L - 1.8, .55, {}); menus(S, f, [q.d[0].a - .28], 1.45, .16); pool(S, '#ffd39a', .5);
    dress(S, f, q, { fas: ['#191816', '#6d5320', null, 3.1, 3.86], corbel: '#3a342a', on: [.27, 4.5, 6.3, -.27], clay: [.25, -.25] });
  }, .1, true],
]);

const parlaRow = k => row(k, [
  [H.parla, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'f1.3 d1.15 f1.3', wall: '#6d4f3c', fin: SURF.GRANITE, sign: '#131212', frame: '#191716', pier: .4, head: 2.85, reveal: '#191716' });
    piers(S, f, between(q.P, 0, L), { col: '#8a6a52', finish: SURF.ASHLAR, w: .32, d: .08, foot: .4, cap: .22 }); cornice(S, 3.97, '#2b2624', 'small');
    raised(S, f, L / 2, 3.52, .03, 'limelight', 'PARLA', { h: .5, w: 4.4, col: '#ffe2a6', side: '#a9864a', track: .22, lit: 1, halo: '#ffcf80', power: .55 });
    if (S.near) for (const p of q.w) for (let j = 0; j < 4; j++) G.bulb(...xyz(f, p.a + (p.b - p.a) * (j + .5) / 4, -.12, 2.5 - (j % 2) * .16), .055, '#ffd58a', 1);
    menus(S, f, [q.d[0].a - .2]); pot(S, f, .2, .22, { plant: 'cone', tall: 1.1, r: .18 }); pot(S, f, L - .2, .22, { plant: 'cone', tall: 1.1, r: .18 }); pool(S, '#ffcf8a', .5);
    bistro(S, f, 1.9, .5, { cloth: null, chair: '#8a5a34' });
    dress(S, f, q, { fas: ['#141312', '#8a6c38', GOLD, 3.1, 3.88], drain: -.05 });
  }, .1, true],
  [H.thinking, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.2 d1.1 w1 w1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#7b6248', signFin: SURF.PAINT, frame: '#161514', pier: .42, cols: 2, sill: .6, room: [.092, .118, .216, .353], reveal: '#161514', band: 3.9 });
    if (S.near) for (let i = 0; i < 4; i++) S.box(.05, L - .05, .0, .02 + (i % 2) * .012, 3.08 + i * .205, 3.08 + i * .205 + .195, ['#7b6248', '#6c543c', '#866d52', '#735b43'][i], { f });
    raised(S, f, 3.6, 3.5, .04, 'courier', 'THINKING CUP', { h: .32, w: 5.4, col: '#f0e6cf', side: '#4a3b2b', track: .02 });
    print(S, f, 8.1, 3.5, .05, 2.9, .3, [['courier', 'patisserie . coffee bar', .5, .5, .42, .96, '#f0e6cf']], { lit: .7 });
    lamps(S, f, 5, 3.98, { reach: .5 }); q.w.forEach((p, i) => blooms(S, f, p.a, p.b, .55, .02, { kind: ['white', 'red', 'pink'][i], box: '#161514', h: .2 }));
    cutout(S, f, L - .25, .62, 2.75, oval(.8, .8), (c, W, H) => { rect(c, 0, 0, W, H, '#241c16'); c.strokeStyle = '#f0e6cf'; c.lineWidth = W * .035; c.beginPath(); c.arc(W / 2, H / 2, W * .43, 0, 7); c.stroke(); c.fillStyle = '#f0e6cf'; c.beginPath(); c.moveTo(W * .3, H * .42); c.lineTo(W * .66, H * .42); c.quadraticCurveTo(W * .64, H * .7, W * .48, H * .7); c.quadraticCurveTo(W * .32, H * .7, W * .3, H * .42); c.fill(); c.beginPath(); c.arc(W * .68, H * .51, W * .07, 0, 7); c.stroke(); }, { col: '#7b6248' });
    aboard(S, f, q.d[0].b + 1.1, .1, chalk('Hot Chocolate')); pool(S);
    dress(S, f, q, { corbel: '#5e4936', on: [.1], cor: '#4c3a2a', clay: [3.2], meters: [4.66, 1], drain: .05 });
  }, .1, true],
  [H.lit, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.1 w1', wall: '#e3d8c2', sign: '#e3d8c2', frame: '#111112', pier: .22, sill: .35, room: CASES, base: '#c9c4ba' });
    const v = S.awning(0, 0, 2.45, 3.12, .9, { col: '#111112', s0: .1, s1: L - .1, v: .3 }); valance(S, v, 'BOUTIQUE', { font: 'josefin', y: 2.6, h: .14, col: '#f4f1ea', track: .3, w: 3 });
    raised(S, f, L / 2, 3.4, .02, 'abril', 'LIT', { h: .34, w: 3, col: '#111112', track: .12 });
    if (S.near) for (const p of q.w) for (let j = 0; j < 2; j++) { const c = f.at(p.a + (p.b - p.a) * (j + .5) / 2, S.glass + .24), t = ['#b23a48', '#2f4f6b', '#d9b36a', '#3a3a3c'][(j + p.a | 0) % 4]; k.cyl(...c, .05, .05, .37, 1.0, '#8c857a', { seg: 6 }); k.cyl(...c, .1, .15, 1.0, 1.35, t, { seg: 8 }); k.cyl(...c, .15, .12, 1.35, 1.7, t, { seg: 8 }); k.dome(...c, .08, 1.74, .15, '#d8cbb8', { seg: 8, rings: 3 }); }
    pool(S, '#fff0d8', .4);
    dress(S, f, q, { glow: [4.2, 1, 3.42], fas: ['#e6dac0', '#1a1919', null, 3.18, 3.72], cor: '#cfc2a6', corbel: '#cfc2a6', clay: [2.9, 4.2], drain: -.05 });
  }, .1, true],
  [H.spagnuolo, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.3 d1.05', wall: '#e2d9c6', fin: SURF.BRICK, sign: '#141414', frame: '#1d1c1b', pier: .4, cols: 3, sill: .75, base: '#5a4a3c' });
    raised(S, f, L / 2 - .3, 3.52, .02, 'norican', "La Famiglia Spagnuolo's", { h: .3, w: 4.4, col: '#f6f2e8', side: '#8a8578' });
    for (let j = 0; j < 3 && S.mid; j++) { const a = j * .27, P = (s, d, y) => xyz(f, s, d, y); k.poly([P(.15, .75 - a, 2.55 + a * .75), P(L - .15, .75 - a, 2.55 + a * .75), P(L - .15, .5 - a + .02, 2.78 + a * .75), P(.15, .5 - a + .02, 2.78 + a * .75)], ['#6b4a34', '#7a5640', '#61432f'][j], SURF.SLATE, [f.n[0], 1, f.n[1]]); }
    if (S.mid) { S.box(.15, L - .15, .7, .76, 2.44, 2.56, '#4a3222', { f }); for (const s of [.3, L - .3]) S.k && S.box(s - .04, s + .04, 0, .7, 2.44, 2.52, '#4a3222', { f }); }
    cutout(S, f, L - .2, .68, 3.45, oval(.85, .85), (c, W, H) => { rect(c, 0, 0, W, H, '#f4efe2'); c.strokeStyle = '#1f7a45'; c.lineWidth = W * .06; c.beginPath(); c.arc(W / 2, H / 2, W * .45, 0, 7); c.stroke(); paint(c, 'norican', "Spagnuolo's", W / 2, H * .42, H * .15, W * .76, '#1c1a18'); paint(c, 'josefin', 'RISTORANTE', W / 2, H * .66, H * .08, W * .6, '#c8202c'); }, {});
    blooms(S, f, q.w[0].a, q.w[0].b, .72, .02, { kind: 'red', hang: true }); menus(S, f, [q.d[0].a - .2]); pool(S); flag(S, f, .35, 4.0);
    dress(S, f, q, { fas: ['#161514', '#8a6a3a', null, 3.2, 3.84], cor: '#2a211b', clay: [4.1], drain: .05 });
  }, .1, true],
]);

const quattroRow = k => row(k, [
  [H.umbria, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.7 w1', wall: '#4b1f22', sign: '#3d191b', frame: '#d8c49a', pier: .36, cols: 2, base: '#2f1214', head: 2.75 });
    piers(S, f, between(q.P, 0, L), { col: '#5a262a', w: .3, d: .12 }); panels(S, f, q.w, .06, .48, '#5a262a', '#3d191b'); cornice(S, 3.97, '#5a262a', 'bold'); dentils(S, f, 3.7, '#d8c49a');
    raised(S, f, L / 2, 3.42, .02, 'cinzel', 'UMBRIA', { h: .38, w: 4, col: GOLD, side: '#6b5220', track: .2, halo: '#ffcf80' });
    for (const s of [q.d[0].a - .18, q.d[0].b + .18]) lantern(S, f, s, 2.25, { d: .12, col: BRASS }); pot(S, f, .25, .3, { plant: 'ball', tall: 1.3 }); pot(S, f, L - .25, .3, { plant: 'ball', tall: 1.3 }); pool(S);
    dress(S, f, q, { fas: ['#3d191b', '#b89a62', null, 3.1, 3.66], tins: ['0:.35', 3], bench: 1 });
  }, .1, true],
  [H.h252, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'd1 w1.5', wall: '#e3dcc8', sign: '#2f6d5a', frame: '#f4f0e4', pier: .28, cols: 2, room: CASES, base: '#2f6d5a' });
    raised(S, f, L / 2, 3.5, .02, 'pacifico', 'Gelateria', { h: .34, w: 3.4, col: '#fbf2df', side: '#1d4539' });
    S.awning(0, 0, 2.45, 3.05, .85, { col: '#f3b9c4', stripe: '#fbf6ec', scallop: .08, every: .24, s0: .12, s1: L - .12 });
    if (S.mid) { const p = f.at(.35, .35); k.cyl(...p, .04, .15, .35, .95, '#d59a52', { seg: 9 }); k.dome(...p, .17, .95, .17, '#f3b9c4', { seg: 9, rings: 4 }); k.dome(...f.at(.35, .38), .14, 1.1, .15, '#f7efd8', { seg: 9, rings: 4 }); k.dome(...f.at(.33, .34), .11, 1.24, .13, '#8fc7a4', { seg: 9, rings: 4 }); k.cyl(...p, .17, .15, 0, .06, '#2f6d5a', { seg: 9 }); k.cyl(...p, .035, .035, .06, .36, '#2f6d5a', { seg: 6 }); }
    pool(S, '#ffe4d0', .45);
    dress(S, f, q, { fas: ['#2f6d5a', '#e3dcc8'], cor: '#d9cfb4', corbel: '#d9cfb4', on: [-.1], pan: ['#e9e1cb', '#c4b894'], bench: 0, drain: -.05 });
  }, .1, true],
  [H.h256, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#22303c', frame: '#22303c', pier: .42, cols: 2, sill: .65, room: CASES });
    cornice(S, 3.95, '#22303c', 'wood'); raised(S, f, L / 2, 3.5, .02, 'marcellus', 'North End Tailor', { h: .28, w: 4.2, col: '#e9ddbd' });
    print(S, f, (q.w[0].a + q.w[0].b) / 2, 1.45, S.glass + .085, 1.6, .5, [['norican', 'Alterations & Repairs', .5, .5, .4, .96, '#f2e4bd']]);
    blade(S, f, L - .2, .1, .75, 2.75, 3.3, sheet([['marcellus', 'TAILOR', .5, .5, .3, .8, '#e9ddbd']], '#22303c', '#e9ddbd')); pool(S, '#ffd39a', .3);
    dress(S, f, q, { fas: ['#22303c', '#8d7a52'], tins: ['0:.3', 2], clay: [3.3], drain: .05 });
  }, .1, true],
  [H.america, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 w1 d1.8', wall: '#b9b2a4', fin: SURF.ASHLAR, sign: '#c4bdaf', signFin: SURF.ASHLAR, frame: '#4a4d52', metal: true, pier: .45, sill: .5, room: CASES });
    cornice(S, 3.96, '#c4bdaf', 'bold'); board(S, f, .5, L - .5, 3.18, 3.78, '#f5f4f0', '#d7d4cc', { d: .08 });
    raised(S, f, L / 2 - .35, 3.48, .11, 'firabi', 'BANK OF AMERICA', { h: .24, w: 4.6, col: '#1d3f8c', depth: .03 });
    for (let j = 0; j < 3; j++) G.shape(facing(f, L - 1.15, 3.36 + j * .1, .12), [[-.24, 0], [.18, 0], [.26, .06], [-.16, .06]], j % 2 ? '#1d3f8c' : '#c8202c', .8);
    if (S.mid) S.globe(f, q.d[0].a - .22, 2.4, .1); pool(S, '#eef2ff', .3); drain(S, f, .1);
  }],
  [H.quattro, .34, (S, G, f, L) => {
    const o = { wall: '#54382a', sign: '#6a4631', frame: '#1b1917', head: 2.85, base: '#3a261c' };
    const q = shell(S, { ...o, i: 0, text: 'f1 d1.1 f1.2', pier: .26 }), c = S.F[1], e = S.F[2]; shell(S, { ...o, i: 1, text: 'w1', pier: .2, sill: .6 });
    const r = shell(S, { ...o, i: 2, text: 'w1 w1', pier: .4, sill: .6, seed: 2 }); cornice(S, 3.97, '#3a261c', 'small');
    raised(S, f, L / 2, 3.56, .03, 'josefin', 'QUATTRO', { h: .36, w: 5, col: '#d9dde0', side: '#7d8286', track: .22, halo: '#ffe6c0' });
    raised(S, e, e.L / 2, 3.56, .03, 'josefin', 'GRILL ROSTICCERIA', { h: .24, w: 5.4, col: '#d9dde0', side: '#7d8286', track: .08 });
    const v = S.awning(0, 0, 2.45, 3.1, .85, { col: '#eadfc6', v: .26, s0: .15, s1: L - .1 }); valance(S, v, 'Pizzeria . Rosticceria . Grill', { font: 'norican', y: 2.58, h: .13, col: '#3a261c', w: 4.5 });
    q.w.forEach(p => fairy(S, f, around(p), { d: -.03 })); blooms(S, e, r.w[0].a, r.w[0].b, .58, .02, { kind: 'mixed' }); blooms(S, e, r.w[1].a, r.w[1].b, .58, .02, { kind: 'mixed' });
    bistro(S, f, 1.6, .52, {}); pool(S); pool(S, '#ffd39a', .35, 2); flag(S, f, L - .2, 4.0);
    dress(S, f, q, { fas: ['#6a4631', '#2c1c14', null, 3.16, 3.86], tins: [4.9, 3], clay: [-.2] }); dress(S, e, r, { fas: ['#6a4631', '#2c1c14', null, 3.16, 3.86], drain: -.1, clay: [3.3] });
  }, .1, true],
]);

const annaRow = k => row(k, [
  [H.anna, .34, (S, G, f, L) => {
    const o = { wall: '#b8b2a6', fin: SURF.CONCRETE, sign: '#1e4a35', frame: '#1e4a35', pier: .5, cols: 2, sill: .7, base: '#8e887d' };
    const q = shell(S, { ...o, i: 0, text: 'w1 d1.2 w1' }), r = shell(S, { ...o, i: 1, text: 'w1 w1', seed: 2 }), e = S.F[1]; cornice(S, 3.97, '#163a29', 'wood');
    raised(S, f, L / 2, 3.5, .02, 'cinzel', "MOTHER ANNA'S", { h: .36, w: 7.4, col: GOLD, side: '#6b5220', track: .06, halo: '#ffcf80' }); raised(S, e, e.L / 2, 3.5, .02, 'cinzel', "SINCE 1937", { h: .28, w: 5, col: GOLD, side: '#6b5220', track: .08 });
    for (const [w, P] of [[f, q.w], [e, r.w]]) for (const p of P) { S.awning(w === f ? 0 : 1, w === f ? 0 : 1, 2.4, 3.05, .7, { col: '#1e4a35', stripe: null, v: .22, s0: p.a - .1, s1: p.b + .1, scallop: .06, every: .3 }); blooms(S, w, p.a, p.b, .68, .02, { kind: 'red', box: '#163a29' }); }
    for (const s of [q.d[0].a - .24, q.d[0].b + .24]) lantern(S, f, s, 2.3); menus(S, f, [q.d[0].b + .24], 1.45); flag(S, f, .4, 4.0); flag(S, f, L - .4, 4.0, { bands: USA }); pool(S); pool(S, '#ffd39a', .35, 1);
    dress(S, f, q, { fas: ['#1e4a35', '#b8975a', GOLD], corbel: '#163a29', clay: [3.85, 5.55] }); dress(S, e, r, { fas: ['#1e4a35', '#b8975a'], corbel: '#163a29', on: [-.1], meters: [3.1, 1], drain: -.1 });
  }, .1, true],
  [H.h213, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.1 d1.05', wall: '#c9b48a', sign: '#6b2b33', frame: '#6b2b33', pier: .3, cols: 2, room: CASES, base: '#8a7850', sill: .5 });
    piers(S, f, between(q.P, 0, L), { col: '#c9b48a', w: .22 }); cornice(S, 3.97, '#c9b48a', 'wood'); raised(S, f, L / 2, 3.5, .02, 'marck', 'Fiori', { h: .42, w: 3, col: '#f7ead0', side: '#3a161b', halo: '#ffd9b0' });
    if (S.mid) for (let j = 0; j < 5; j++) { const p = f.at(.45 + j * .5, .26 + j % 2 * .16); k.cyl(...p, .1, .13, 0, .34, ['#8c9296', '#c46a42', '#5d7d8c'][j % 3], { seg: 9 }); k.dome(...p, .19, .3, .3, LEAF[j % 3], { seg: 7, rings: 3, finish: SURF.SHRUB }); if (S.near) for (let m = 0; m < 6; m++) { const a = m * 1.05 + j; k.dome(p[0] + Math.cos(a) * .12, p[1] + Math.sin(a) * .12, .06, .52 + m % 3 * .05, .07, ['#e0475a', '#f3c640', '#f4f0e6', '#c07ac4', '#f08a4a'][(j + m % 2) % 5], { seg: 6, rings: 2 }); } }
    S.awning(0, 0, 2.42, 3.02, .85, { col: '#6b2b33', stripe: '#f1e6d0', every: .35, s0: .15, s1: L - .15 }); pool(S);
    dress(S, f, q, { fas: ['#6b2b33', '#c9b48a', GOLD], corbel: '#bfa878', pan: ['#d6c29a', '#a89468'], sill: .5, tins: [2.9, 2], drain: -.05 });
  }, .1, true],
  [H.post, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.6 w1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#e9e6dd', frame: '#7d8287', metal: true, pier: .4, sill: .8, room: CASES });
    raised(S, f, L / 2, 3.5, .02, 'firabi', 'UNITED STATES POST OFFICE', { h: .22, w: 4.8, col: '#1d3f7a', depth: .03 });
    if (S.mid) { const p = f.at(.55, .34); S.box(.28, .82, .08, .6, .22, 1.12, '#1d3f7a', { f }); S.box(.28, .82, .14, .54, 1.12, 1.24, '#1d3f7a', { f }); for (const s of [.3, .74]) for (const d of [.1, .52]) S.box(s, s + .06, d, d + .06, 0, .22, '#14284a', { f }); G.board(facing(f, .55, .72, .605), .4, .14, (c, W, H) => paint(c, 'firabi', 'US MAIL', W / 2, H / 2, H * .6, W * .9, '#fff')); }
    flag(S, f, L - .5, 3.95, { bands: USA }); pool(S, '#eaf0ff', .3); drain(S, f, .1);
  }],
  [H.mare, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'f1.4 d1.1 f1', wall: '#ddd5c2', sign: '#e2dac6', frame: '#2e4a5a', pier: .24, head: 2.85, base: '#9fb0b6' });
    raised(S, f, L / 2, 3.58, .02, 'marcellus', 'MARE', { h: .42, w: 3, col: '#2e4a5a', side: '#16262f', track: .3 }); print(S, f, L / 2, 3.2, .03, 3.4, .2, [['josefin', 'OYSTER BAR', .5, .5, .6, .8, '#2e4a5a', { track: .3 }]]);
    S.awning(0, 0, 2.45, 3.05, .85, { col: '#2e4a5a', stripe: '#ece5d3', every: .32, s0: .12, s1: L - .12 }); lamps(S, f, 3, 3.98, { reach: .45 }); bistro(S, f, 1.4, .5, { cloth: null, chair: '#e9efef' }); pot(S, f, L - .25, .25, { col: '#e9efef', plant: 'ball' }); pool(S, '#dff0ff', .35);
    dress(S, f, q, { glow: [4.6, 1.2], fas: ['#e2dac6', '#2e4a5a', null, 3.06, 3.88], cor: '#2e4a5a', corbel: '#2e4a5a', crate: [4.2, 2, ['#cfc8b4', '#b9b2a0']], drain: .05 });
  }, .1, true],
  [H.sunrise, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'd1 w1.4', wall: '#2f6d46', sign: '#e0ac2a', frame: '#e9e6dc', pier: .24, cols: 2, sill: .5, room: CASES, base: '#234f34' });
    raised(S, f, L / 2, 3.58, .02, 'firabi', 'SUNRISE EXPRESS', { h: .24, w: 4.2, col: '#c8202c' }); print(S, f, L / 2, 3.2, .03, 4.1, .2, [['fira', 'Groceries . Coffee . Lottery', .5, .5, .62, .94, '#1f3f2a']], { lit: .8 });
    wares(S, 0, q.w[0], 'cans', .5); if (S.mid) for (let j = 0; j < 3; j++) { S.box(2.1 + j * .62, 2.66 + j * .62, .08, .46, .3 + j % 2 * .02, .52, '#b48a56', { f }); if (S.near) for (let m = 0; m < 8; m++) { const p = f.at(2.18 + j * .62 + m % 4 * .13, .18 + (m >> 2) * .16); k.dome(...p, .065, .5, .08, ['#e07a2a', '#c8323a', '#7aa23a'][j], { seg: 6, rings: 3 }); } S.box(2.14 + j * .62, 2.2 + j * .62, .1, .16, 0, .3, '#7a5a34', { f }); S.box(2.56 + j * .62, 2.62 + j * .62, .1, .16, 0, .3, '#7a5a34', { f }); }
    S.awning(0, 0, 2.45, 3.02, .8, { col: '#2f6d46', stripe: '#f2ede0', scallop: .07, every: .27, s0: .1, s1: L - .1 }); pool(S, '#fff2d8', .45);
    dress(S, f, q, { fas: ['#e0ac2a', '#234f34', null, 3.04, 3.88], cor: '#234f34', corbel: '#234f34', pan: ['#357a50', '#234f34'], sill: .5, drain: -.05 });
  }, .1, true],
]);

const briccoRow = k => row(k, [
  [H.h229, .34, (S, G, f, L) => {
    const a = shell(S, { s1: L / 2, text: 'w1 d1', wall: '#27435a', sign: '#1d3447', frame: '#e8e2d2', pier: .28, cols: 2, room: CASES, base: '#1d3447' }), b = shell(S, { s0: L / 2, text: 'd1 w1', wall: '#c7b08c', sign: '#8c2f2a', frame: '#4a2a20', pier: .28, cols: 2, room: CASES, base: '#9a8460', seed: 1 });
    const u = fascia(S, f, .16, L / 2 - .1, 3.12, 3.84, '#1d3447', '#c9b98f', { gild: GOLD }), v = fascia(S, f, L / 2 + .1, L - .16, 3.12, 3.84, '#8c2f2a', '#5f1d1a', { gild: '#e6c477' });
    raised(S, f, L * .25, 3.48, u, 'limelight', 'BARBIERE', { h: .3, w: 3.2, col: '#f1e7cf', side: '#0f1d29' }); raised(S, f, L * .75, 3.48, v, 'playball', 'Pasticceria', { h: .34, w: 3.2, col: '#fbeccb', side: '#4a1512' });
    for (const s of [.08, L / 2, L - .08]) bracket(S, f, s, 3.42, 3.94, '#e8e2d2', { w: .16, d: .22 }); piers(S, f, [...between(a.P, 0, L / 2).slice(0, 2), L / 2], { col: '#27435a', w: .2 }); panels(S, f, a.w, .08, .46, '#2f506b', '#1d3447'); panels(S, f, b.w, .08, .46, '#b59d78', '#8a7452');
    bench(S, f, a.w[0].a + .1, a.w[0].b - .1, .1); clay(S, f, L - .24, .26); tins(S, f, b.w[0].a + .1, .2, { n: 2 }); lantern(S, f, L / 2 + .02, 2.35);
    if (S.mid) { const c = f.at(a.d[0].b + .16, .14); k.cyl(...c, .085, .085, 1.5, 2.3, '#f3f1ea', { seg: 12, cap: false }); k.dome(...c, .1, 2.3, .09, '#b9bdc0', { seg: 10, rings: 3, metal: true }); k.cyl(...c, .1, .1, 1.42, 1.5, '#b9bdc0', { seg: 10, metal: true }); for (let j = 0; j < 4; j++) k.cyl(...c, .088, .088, 1.56 + j * .18, 1.62 + j * .18, j % 2 ? '#27539a' : '#c8202c', { seg: 12, cap: false }); }
    S.awning(0, 0, 2.42, 3.02, .8, { col: '#8c2f2a', stripe: '#f4ead6', every: .3, scallop: .07, s0: L / 2 + .12, s1: L - .12 }); wares(S, 0, b.w[0], 'bread'); cornice(S, 3.97, '#e8e2d2', 'small'); pool(S);
  }, .1, true],
  [H.tresca, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 w1 d1.6 w1 w1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#8d4a39', signFin: SURF.BRICK, frame: '#17161a', pier: .5, cols: 2, sill: .7, band: 3.95, room: [.08, .224, .353] });
    q.w.forEach((p, i) => { const v = S.awning(0, 0, 2.35, 3.35, .8, { col: '#141316', s0: p.a - .12, s1: p.b + .12, v: .28 }); valance(S, v, 'TRESCA', { font: 'cinzel', y: 2.5, h: .15, col: GOLD, track: .16, w: 1.7 }); blooms(S, f, p.a, p.b, .68, .02, { kind: i % 2 ? 'white' : 'red', hang: true, box: '#17161a' }); });
    const d = q.d[0], m = (d.a + d.b) / 2; if (S.mid) { S.box(d.a - .25, d.b + .25, 0, .85, 3.1, 3.22, '#17161a', { f }); for (const s of [d.a - .2, d.b + .2]) S.box(s - .05, s + .05, .72, .82, 0, 3.1, '#17161a', { f }); }
    raised(S, f, m, 3.5, .5, 'cinzel', 'TRESCA', { h: .3, w: 2, col: GOLD, side: '#6b5220', track: .1, halo: '#ffcf80' }); aboard(S, f, d.b + .85, .1, chalk('Tresca', GOLD, 'cinzel')); menus(S, f, [d.a - .24]); lantern(S, f, d.a - .24, 2.3); lantern(S, f, d.b + .24, 2.3); pool(S);
    fascia(S, f, .3, L - .3, 3.68, 3.93, '#1b1a1d', '#3a2f28', { d: .1 }); lamps(S, f, 4, 4.0, { reach: .42 }); drain(S, f, .14); meters(S, f, q.w[0].b + .14, 1); clay(S, f, d.a - .5, .3, { r: .2, tall: .6 }); clay(S, f, d.b + .5, .3, { r: .2, tall: .6 });
  }, .1, true],
  [H.bricco, .36, (S, G, f, L) => {
    const e = S.F[1], o = { wall: '#5e3a26', sign: '#4a1519', frame: '#7a4d31', pier: .3, head: 2.85, base: '#40271a' };
    const a = shell(S, { ...o, i: 0, text: 'f1 d1.2 f1' }), b = shell(S, { ...o, i: 1, text: 'f1 f1', seed: 2 }); cornice(S, 3.97, '#351013', 'wood');
    raised(S, f, f.L / 2, 3.46, .05, 'abril', 'Bricco', { h: .38, w: 4, col: '#f7f1e2', side: '#8a7d68', track: .04, halo: '#ffe2b0' }); raised(S, e, e.L / 2, 3.46, .05, 'abril', 'Boutique Italian Cuisine', { h: .22, w: 5, col: '#f7f1e2', side: '#8a7d68' });
    S.awning(0, 1, 2.45, 3.08, .9, { col: '#efe3c8', v: .24, s0: .2, s1: e.L - .2 });
    for (const [w, s] of [[f, .3], [e, e.L - .3]]) blade(S, w, s, .12, .74, 2.0, 4.05, (c, W, H) => { rect(c, 0, 0, W, H, '#5a3320'); c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 2); paint(c, 'abril', 'Bricco', 0, 0, W * .5, H * .8, '#f7f1e2'); c.restore(); }, { t: .05, lit: .5 });
    bistro(S, f, 1.3, .52, {}); bistro(S, e, 1.6, .52, {}); bistro(S, e, 4.4, .52, {}); pot(S, f, f.L - .3, .28, { plant: 'cone', tall: 1.2 }); pot(S, e, .3, .28, { plant: 'cone', tall: 1.2 }); pool(S); pool(S, '#ffd39a', .42, 1);
    for (const [w, q] of [[f, a], [e, b]]) { fascia(S, w, .1, w.L - .1, 3.14, 3.82, '#4a1519', '#7a4d31', { d: .015 }); piers(S, w, between(q.P, 0, w.L), { col: '#6b432c', w: .22 }); for (const s of between(q.P, 0, w.L)) bracket(S, w, s, 3.46, 3.92, '#5a3521', { w: .18, d: .26 }); dentils(S, w, 3.83, '#7a4d31'); }
    crates(S, e, 2.9, .06, 2, ['#c8323a', '#e07a2a']); drain(S, e, e.L - .1);
  }, .1, true],
  [H.h249, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.3 d1', wall: '#38524a', sign: '#e9d9b4', frame: '#38524a', pier: .28, cols: 2, room: SHELVES, base: '#263a34' });
    piers(S, f, between(q.P, 0, L), { col: '#38524a', w: .2 }); cornice(S, 3.97, '#38524a', 'wood'); raised(S, f, L / 2, 3.5, .02, 'baskerville', 'LIBRI & CARTE', { h: .22, w: 4, col: '#7a2b26' }); wares(S, 0, q.w[0], 'books'); lamps(S, f, 2, 3.98, { reach: .42 }); pool(S, '#ffd39a', .3);
    for (const s of [.1, L - .1]) bracket(S, f, s, 3.4, 3.92, '#38524a', { w: .18 }); panels(S, f, q.w, .08, .46, '#46645a', '#2a3f38');
    const m = q.w[0].a + .25; if (S.mid) { S.box(m, m + 1.1, .14, .5, .3, .36, '#7a5a38', { f }); S.box(m, m + 1.1, .14, .18, .36, .95, '#7a5a38', { f }); for (const s of [m, m + 1.06]) S.box(s, s + .04, .14, .5, 0, .95, '#6b4d2f', { f }); S.box(m, m + 1.1, .14, .4, .62, .66, '#7a5a38', { f }); }
    if (S.near) for (let y = 0; y < 2; y++) for (let j = 0; j < 14; j++) S.box(m + .07 + j * .069, m + .125 + j * .069, .19, .36 - (j * 7 % 3) * .02, .36 + y * .3, .55 + y * .3 + (j * 5 % 4) * .018, ['#8c3b32', '#2e4a5e', '#c9b48a', '#4a5a3a', '#6b3d57', '#d6c7a4'][(j + y * 2) % 6], { f });
  }, .1, true],
  [H.paradiso, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'f1 d1.1 f1', wall: '#1d5a3c', sign: '#174a31', frame: '#d9c48c', pier: .24, head: 2.8, base: '#123a26' });
    board(S, f, .2, L - .2, 3.14, 3.88, '#174a31', '#c8202c', { d: .08 }); raised(S, f, L / 2, 3.52, .11, 'baskerville', 'Caffé Paradiso', { h: .3, w: 4.6, col: '#fdf6e4', side: '#7f1a1f', halo: '#d8ffd8' });
    G.tube(facing(f, L / 2, 3.52, .1), [[-L / 2 + .28, -.3], [L / 2 - .28, -.3], [L / 2 - .28, .3], [-L / 2 + .28, .3]], { col: '#ff5a4a', r: .014, closed: true });
    S.awning(0, 0, 2.42, 3.05, .85, { col: '#c8202c', stripe: '#f4efe2', every: .3, s0: .15, s1: L - .15 }); blade(S, f, .2, .1, .8, 2.95, 3.95, (c, W, H) => { rect(c, 0, 0, W / 3, H, '#1f7a45'); rect(c, W / 3, 0, W / 3, H, '#f4f1e8'); rect(c, W * 2 / 3, 0, W / 3, H, '#c8202c'); paint(c, 'josefin', 'ARYA', W / 2, H * .5, H * .16, W * .9, '#1a1a1a'); }, { lit: .7 });
    bistro(S, f, 1.2, .5, { cloth: null, chair: '#1d5a3c' }); glassText(S, 0, q.w[1], 1.45, .4, [['norican', 'Espresso . Gelato', .5, .5, .4, .94, '#f7efd8']]); pool(S);
    for (const s of [.1, L - .1]) bracket(S, f, s, 3.4, 3.94, '#174a31', { w: .18 }); cornice(S, 3.97, '#174a31', 'wood'); piers(S, f, between(q.P, 0, L), { col: '#1d5a3c', w: .18 }); tins(S, f, q.d[0].b + .3, .16, { n: 3, red: ['#c8202c', '#e0b64a', '#1f7a45'] }); drain(S, f, L - .02);
  }, .1, true],
]);

const easternRow = k => row(k, [
  [H.h267, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.05 w1', wall: '#e2cfa8', sign: '#e6d5b0', frame: '#a63a2c', pier: .26, cols: 1, room: CASES, base: '#a63a2c' });
    const v = S.awning(0, 0, 2.45, 3.2, .85, { col: '#a63a2c', s0: .1, s1: L - .1, v: .3, scallop: .08, every: .36 }); valance(S, v, 'BISCOTTI . CANNOLI . TORRONE', { font: 'fjalla', y: 2.66, h: .12, col: '#fdf3df', w: 5 });
    raised(S, f, L / 2, 3.55, .04, 'leckerli', 'Dolce Vita', { h: .27, w: 4, col: '#a63a2c', side: '#5d1c15', halo: '#ffd0a0' }); wares(S, 0, q.w[0], 'bread'); wares(S, 0, q.w[1], 'bread'); pool(S);
    cornice(S, 3.97, '#dcc79c', 'wood'); for (const s of [.1, L - .1]) bracket(S, f, s, 3.42, 3.94, '#dcc79c', { w: .18 }); panels(S, f, q.w, .08, .46, '#b8483a', '#8a2f24'); piers(S, f, between(q.P, 0, L), { col: '#d8c393', w: .2 }); clay(S, f, .2, .26); tins(S, f, q.w[1].a + .2, .18, { n: 3 }); clay(S, f, L - .2, .26);
  }, .1, true],
  [H.eastern, .34, (S, G) => {
    const f = S.F[2], L = f.L, o = { wall: '#c8c1b2', fin: SURF.ASHLAR, sign: '#c8c1b2', signFin: SURF.ASHLAR, frame: '#3a4148', metal: true, pier: .55, sill: .55, cols: 2, room: CASES }, q = shell(S, { ...o, i: 2, text: 'd1.8 w1 w1' }), r = shell(S, { ...o, i: 0, text: 'w1 w1 w1', seed: 1 }); S.skin(1, 0, 3.95, [], '#c8c1b2', { finish: SURF.ASHLAR }); board(S, S.F[0], 2.4, S.F[0].L - 2.4, 3.2, 3.7, '#1f4b8a', '#dfe3e6', { d: .08, lip: .03 }); raised(S, S.F[0], S.F[0].L / 2, 3.44, .11, 'fira', 'Eastern Bank', { h: .22, w: 3.4, col: '#fff', depth: .03 });
    cornice(S, 3.96, '#c8c1b2', 'bold'); board(S, f, 1, L - 1, 3.16, 3.76, '#1f4b8a', '#dfe3e6', { d: .08, lip: .03 }); raised(S, f, L / 2, 3.46, .11, 'fira', 'Eastern Bank', { h: .28, w: 5.4, col: '#fff', depth: .03 }); pool(S, '#eef2ff', .3, 2); pool(S, '#eef2ff', .25, 0);
    for (const p of q.w) print(S, f, (p.a + p.b) / 2, 1.35, S.glass + .085, 1.1, .8, [['fira', 'Welcome', .5, .35, .16, .8, '#1f4b8a'], ['fira', 'ATM inside', .5, .68, .11, .8, '#1f4b8a']], { bg: '#f4f6f8' }); drain(S, S.F[0], .1);
  }],
  [H.dental, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.05 w1', wall: '#7f8f86', sign: '#ebe3d0', frame: '#ebe3d0', pier: .3, sill: .75, cols: 2, room: CASES, base: '#5e6d65' });
    panels(S, f, q.w, .08, .66, '#8c9c93', '#6c7c73'); cornice(S, 3.97, '#7f8f86', 'wood'); raised(S, f, L / 2, 3.5, .02, 'marcellus', 'Giangrasso Dental', { h: .28, w: 4.8, col: '#2f4a42' }); raised(S, S.F[1], S.F[1].L / 2, 3.48, .02, 'marcellus', 'Giangrasso Dental', { h: .28, w: 5.2, col: '#2f4a42' }); pot(S, f, q.d[0].a - .15, .2, { plant: 'ball', tall: 1, r: .15 }); pot(S, f, q.d[0].b + .15, .2, { plant: 'ball', tall: 1, r: .15 }); pool(S, '#f2f6ff', .28);
    const e = S.F[1], r = shell(S, { i: 1, text: 'w1 w1 d1.05 w1 w1', wall: '#7f8f86', sign: '#ebe3d0', frame: '#ebe3d0', pier: .5, sill: .75, cols: 2, room: CASES, base: '#5e6d65', seed: 2 }); panels(S, e, r.w, .08, .66, '#8c9c93', '#6c7c73'); lantern(S, e, r.d[0].a - .25, 2.3); lantern(S, e, r.d[0].b + .25, 2.3); for (const p of [r.w[0], r.w[3]]) blooms(S, e, p.a, p.b, .73, .02, { kind: 'white', box: '#5e6d65' }); pool(S, '#f2f6ff', .22, 1);
    dress(S, f, q, { glow: [5.6], fas: ['#ebe3d0', '#5e6d65'], corbel: '#6c7c73', drain: .05 }); dress(S, e, r, { fas: ['#ebe3d0', '#5e6d65'], corbel: '#6c7c73', on: [-.1], drain: -.06, bench: 1 });
  }, .1, true],
  [H.h283, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.2 d1.1', wall: '#2a2f45', sign: '#2a2f45', frame: '#c9a75a', pier: .28, cols: 2, room: CASES, base: '#1b1f30' });
    piers(S, f, between(q.P, 0, L), { col: '#333a55', w: .22 }); cornice(S, 3.97, '#333a55', 'bold'); raised(S, f, L / 2, 3.46, .02, 'greatvibes', 'Gioielleria', { h: .38, w: 4.2, col: GOLD, side: '#6b5220', halo: '#ffcf80' });
    lamps(S, f, 2, 3.98, { reach: .4, col: BRASS }); pool(S, '#fff0d0', .35); blade(S, f, L - .2, .1, .7, 2.75, 3.25, sheet([['greatvibes', 'Oro', .5, .5, .5, .8, GOLD]], '#2a2f45', GOLD));
    dress(S, f, q, { fas: ['#2a2f45', '#a88a4a', null, 3.1, 3.66], pan: ['#3a4160', '#1b1f30'], clay: [.2, 4.56], drain: -.05 });
  }, .1, true],
  [H.h287, .34, (S, G, f, L) => { const q = shell(S, { text: 'd1.05', wall: '#8d4a39', fin: SURF.BRICK, sign: '#8d4a39', signFin: SURF.BRICK, frame: '#1f4a35', pier: .2, solid: '#1f4a35' }), d = q.d[0]; if (S.mid) { for (const s of [d.a - .11, d.b + .11]) S.box(s - .1, s + .1, 0, .07, 0, 2.8, '#c3b7a3', { f, finish: SURF.ASHLAR }); S.box(d.a - .3, d.b + .3, 0, .12, 2.8, 3.06, '#c3b7a3', { f, finish: SURF.ASHLAR }); } cornice(S, 3.95, '#c3b7a3', 'small'); print(S, f, L / 2, 2.93, .13, .6, .2, [['cinzel', '287', .5, .5, .7, .9, '#2a2320']]); lantern(S, f, .28, 2.35);
    dress(S, f, q, { meters: [1.72, 1], clay: [-.18] });
  }, .1, true],
]);

export const SOUTH = { parcelRow: ['Hanover Street: 218 to 226, CVS and Lucca', parcelRow, ['cvs', 'h224', 'lucca']], crossStreet: ['Hanover Street: Cross Street corner', crossStreet, ['lobster', 'h206', 'pinsa', 'improv']], parlaRow: ['Hanover Street: Parla to Spagnuolo', parlaRow, ['parla', 'thinking', 'lit', 'spagnuolo']], quattroRow: ['Hanover Street: Umbria to Quattro', quattroRow, ['umbria', 'h252', 'h256', 'america', 'quattro']], annaRow: ["Hanover Street: Mother Anna's to Sunrise", annaRow, ['anna', 'h213', 'post', 'mare', 'sunrise']], briccoRow: ['Hanover Street: Tresca to Paradiso', briccoRow, ['h229', 'tresca', 'bricco', 'h249', 'paradiso']], easternRow: ['Hanover Street: Richmond Street', easternRow, ['h267', 'eastern', 'dental', 'h283', 'h287']] };
