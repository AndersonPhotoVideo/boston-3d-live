import { HANOVER as H } from './hanover-data.js';
import { dress, drain, TOMATO, LEMON, row, shell, between, piers, panels, cornice, dentils, board, raised, print, sheet, valance, blade, oval, cutout, blooms, pot, aboard, chalk, bistro, flag, ITALY, USA, fairy, around, lantern, lamps, wares, pool, menus, glassText, facing, along, shift, rect, rim, paint, beam, GOLD, BRASS, IRON, LEAF, SURF, CASES, SHELVES, xyz } from './hanover-parts.js';

const RED = '#d2232a', CREAM = '#f6efdf';
const ring = (c, W, H) => {
  const r = Math.min(W, H) / 2, X = W / 2, Y = H / 2, disc = (q, col) => { c.fillStyle = col; c.beginPath(); c.arc(X, Y, r * q, 0, 7); c.fill(); };
  disc(1, '#fff'); disc(.95, RED); disc(.7, '#fff'); disc(.675, RED);
  const arc = (text, a0, a1, flip) => [...text].forEach((t, i) => { const a = a0 + (a1 - a0) * i / (text.length - 1); c.save(); c.translate(X + Math.cos(a) * r * .82, Y + Math.sin(a) * r * .82); c.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2)); paint(c, 'fjalla', t, 0, 0, r * .13, r * .2, '#fff'); c.restore(); });
  arc('STRAIGHT FROM', -2.5, -.64); arc("BOSTON'S NORTH END", 2.72, .42, true);
  paint(c, 'kaushan', "Sal's", X, Y - r * .14, r * .46, r * 1.16, '#fff', { skew: .06 }); paint(c, 'slab', 'PIZZA', X, Y + r * .27, r * .2, r * .86, '#fff'); paint(c, 'fjalla', 'SINCE 1990', X, Y + r * .47, r * .08, r * .6, '#fff');
};
const slice = (c, W, H) => {
  c.fillStyle = '#d99a45'; c.beginPath(); c.moveTo(W * .1, H * .18); c.quadraticCurveTo(W * .5, -H * .02, W * .9, H * .18); c.lineTo(W * .5, H * .98); c.closePath(); c.fill();
  c.fillStyle = '#f3c55a'; c.beginPath(); c.moveTo(W * .17, H * .24); c.quadraticCurveTo(W * .5, H * .08, W * .83, H * .24); c.lineTo(W * .5, H * .92); c.closePath(); c.fill();
  for (const [x, y] of [[.36, .3], [.62, .3], [.48, .5], [.53, .72]]) { c.fillStyle = '#b8261f'; c.beginPath(); c.arc(W * x, H * y, W * .075, 0, 7); c.fill(); }
};

const salsRow = k => row(k, [
  [H.sals, .36, (S, G) => {
    const side = S.F[0], f = S.F[1], L = f.L, o = { wall: CREAM, fin: SURF.PAINT, sign: RED, frame: '#1a1a1b', pier: .3, head: 2.85, sill: .8, base: '#23201e', cols: 2 };
    const q = shell(S, { ...o, i: 1, text: 'w1.5 d1.15 w.8' }), r = shell(S, { ...o, i: 0, text: 'w1 w1', seed: 1 }); panels(S, f, q.w, .06, .72, '#8d2a24', '#7a211d'); panels(S, side, r.w, .06, .72, '#8d2a24', '#7a211d');
    cornice(S, 3.96, '#1a1a1b', 'wood');
    for (const [w, x, W] of [[f, L / 2, L], [side, side.L / 2, side.L]]) { raised(S, w, x - W * .19, 3.5, .03, 'kaushan', "Sal's", { h: .46, w: W * .4, col: '#fff', side: '#e9b9b5', depth: .07, lit: 1, halo: '#ff9a88', power: .5 }); raised(S, w, x + W * .2, 3.48, .03, 'slab', 'PIZZA', { h: .38, w: W * .42, col: '#fff', side: '#e9b9b5', depth: .07, lit: 1 }); }
    S.awning(0, 1, 2.42, 3.06, .85, { col: RED, stripe: '#f6efe2', every: .3, scallop: .07, v: .24, s0: .2, s1: L - .2 });
    cutout(S, f, .16, .82, 3.35, oval(1.25, 1.25, 28), ring, { t: .2, col: '#8f1519', lit: 1, halo: '#ff8a78' });
    glassText(S, 1, q.w[0], 1.72, .5, [['fjalla', 'BY THE SLICE', .5, .32, .34, .8, '#fff'], ['fira', 'whole pies . subs . salads', .5, .78, .18, .8, '#fff']], .8); G.board(facing(f, (q.w[1].a + q.w[1].b) / 2, 1.8, S.glass + .04), .55, .75, slice, { lit: .9 });
    wares(S, 1, q.w[0], 'pizza', .8); wares(S, 0, r.w[0], 'pizza', .8); aboard(S, f, q.d[0].a - .5, .1, chalk("Slice 3.50", '#ff8a7a')); menus(S, f, [q.d[0].b + .15]);
    bistro(S, f, 1.15, .5, { cloth: null, chair: RED }); pool(S, '#ffc890', .55, 1); pool(S, '#ffc890', .4, 0); flag(S, f, L - .2, 4.0);
    dress(S, f, q, { fas: ['#c0272b', '#e9d9b8', null, 3.1, 3.8], tins: [3.72, 1] }); dress(S, side, r, { fas: ['#c0272b', '#e9d9b8', null, 3.1, 3.8], crate: ['0:.15', 2, TOMATO], tins: ['0:.55', 3], bench: 1, drain: .06 });
  }, .1, true],
  [H.dolce, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.3 d1', wall: '#cddccd', sign: '#f0e6cf', frame: '#f8f4ea', pier: .26, room: CASES, sill: .6, base: '#7fb0a0' });
    panels(S, f, q.w, .06, .54, '#e3f0ea', '#a9cdbf'); cornice(S, 3.97, '#7fb0a0', 'small'); raised(S, f, L / 2, 3.58, .02, 'pacifico', 'dolce', { h: .3, w: 2.4, col: '#c9476a', side: '#7d2740', halo: '#ffc0d0' }); print(S, f, L / 2, 3.2, .03, 2.6, .2, [['josefin', 'GELATERIA', .5, .5, .62, .9, '#4c7a6b', { track: .2 }]]);
    const v = S.awning(0, 0, 2.45, 3.02, .8, { col: '#7fb0a0', stripe: '#f8f4ea', every: .24, scallop: .07, s0: .12, s1: L - .12 });
    if (S.near) for (let j = 0; j < 7; j++) { const p = q.w[0], s = p.a + .16 + (p.b - p.a - .32) * j / 6; k.dome(...f.at(s, S.glass + .2), .13, .68, .13, ['#f3b9c4', '#f7efd8', '#8fc7a4', '#7a4a30', '#f2c65a', '#c9476a', '#e9dcc6'][j], { seg: 9, rings: 3 }); }
    pool(S, '#ffe9dc', .45);
    dress(S, f, q, { fas: ['#f0e6cf', '#7fb0a0', null, 3.04, 3.88], corbel: '#8fb8a8', bench: 0, drain: -.05 });
  }, .1, true],
]);

const flask = (c, W, H) => {
  const X = W / 2; rect(c, 0, 0, W, H, '#f7f3e6'); const D = W * .46, cy = W * .5; c.save(); c.beginPath(); c.arc(X, cy, D, 0, 7); c.clip(); rect(c, 0, 0, W, cy * 1.15, '#8fc0de'); c.fillStyle = '#5d86a8'; c.beginPath(); c.moveTo(0, cy * 1.1); c.quadraticCurveTo(W * .42, cy * .35, W, cy * 1.12); c.fill(); rect(c, 0, cy * 1.1, W, cy, '#d8b46a');
  c.fillStyle = '#274d2c'; c.beginPath(); c.ellipse(X, cy * 1.22, W * .17, W * .2, 0, 0, 7); c.fill(); rect(c, X - W * .04, cy * .42, W * .08, cy * .55, '#274d2c'); c.fillStyle = '#c79a52'; c.beginPath(); c.ellipse(X, cy * 1.36, W * .18, W * .14, 0, 0, 7); c.fill(); c.restore();
  c.strokeStyle = '#2f6d3f'; c.lineWidth = W * .035; c.beginPath(); c.arc(X, cy, D, 0, 7); c.stroke();
  paint(c, 'playball', 'Ristorante', X, H * .67, H * .055, W * .62, '#2f6d3f'); paint(c, 'playball', 'Bella Vista', X, H * .82, H * .085, W * .86, '#2f6d3f'); rect(c, W * .2, H * .91, W * .6, H * .012, '#c8202c');
};
const BLADE = [...Array.from({ length: 13 }, (_, i) => { const a = -.72 + i / 12 * (Math.PI + 1.44); return [Math.cos(a) * .5, .98 + Math.sin(a) * .5]; }), [-.5, .56], [-.5, 0], [.5, 0], [.5, .56]];

const paninoRow = k => row(k, [
  [H.panino, .4, (S, G, f, L) => {
    const e = S.F[1], WHITE = '#e4dbc8', bays = [];
    for (const [i, w] of [[0, f], [1, e]]) {
      const q = shell(S, { i, text: 'f1', wall: WHITE, fin: SURF.BRICK, sign: WHITE, signFin: SURF.BRICK, frame: '#23211f', pier: .75, head: 2.95, reveal: '#d8d4ca', seed: i * 2, base: '#b7b2a6' }), p = q.P[0]; bays.push(p); dress(S, w, q, { glow: [3.6, .8], fas: ['#e6dcc4', '#2a2826', null, 3.34, 3.68, w.L / 2 - 1.75, w.L / 2 + 1.75], cor: i ? '#cfc4aa' : null, tins: [w.L / 2 - .27, 3], drain: i ? .1 : null });
      if (S.mid) for (let j = 0; j <= 14; j++) { const t = j / 14, s = p.a + (p.b - p.a) * t, y = 2.72 + Math.sin(t * Math.PI) * .34; if (j < 14) S.box(s, s + (p.b - p.a) / 14 + .005, .0, .05, y, y + .2, '#d6d1c5', { f: w }); }
      const v = S.awning(i, i, 2.42, 3.3, .85, { col: i ? '#eae0c9' : '#a5a298', stripe: i ? null : null, bow: 1, s0: p.a - .08, s1: p.b + .08, v: .28 }); valance(S, v, 'Trattoria Il Panino', { font: 'playball', y: 2.57, h: .16, col: i ? '#2a2826' : '#fbf9f2', w: 3.8 });
      lamps(S, w, 4, 3.98, { s0: .3, s1: w.L - .3, reach: .5 }); raised(S, w, w.L / 2, 3.5, .02, 'playball', i ? 'Il Panino' : 'Ristorante', { h: .22, w: 3, col: '#23211f' });
      fairy(S, w, [[p.a + .05, .25], [p.a + .05, 2.8], [p.b - .05, 2.8], [p.b - .05, .25]], { d: -.05 }); bistro(S, w, w.L / 2 - 1.2, .52, {}); bistro(S, w, w.L / 2 + 1.2, .52, {}); pool(S, '#ffd39a', .5, i);
    }
    for (const [w, s, t] of [[f, .34, 'Il Panino'], [e, e.L - .34, 'Trattoria Il Panino']]) { blade(S, w, s, .1, .72, 1.95, 4.1, (c, W, H) => { rect(c, 0, 0, W, H, '#f7f5ee'); c.save(); c.translate(W / 2, H * .5); c.rotate(-Math.PI / 2); paint(c, 'playball', t, 0, 0, W * .42, H * .88, '#23211f'); c.restore(); rect(c, 0, 0, W / 3, H * .03, ITALY[0]); rect(c, W * 2 / 3, 0, W / 3, H * .03, ITALY[2]); }, { t: .04, lit: .6 }); pot(S, w, w === f ? .32 : w.L - .32, .3, { plant: 'cone', tall: 1.3, col: '#ece9e1' }); }
  }, .1, true],
  [H.saraceno, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.4 d1.05', wall: '#e6ddca', fin: SURF.BRICK, sign: '#e6ddca', signFin: SURF.BRICK, frame: '#1f3f7a', pier: .4, cols: 2, sill: .7, base: '#c9c4b8', band: 3.95 });
    const v = S.awning(0, 0, 2.38, 3.02, .85, { col: '#b8232b', v: .3, s0: .15, s1: L - .15 }); valance(S, v, 'RISTORANTE SARACENO', { font: 'cinzel', y: 2.54, h: .15, col: '#fbf3df', w: 4.1 });
    G.board(facing(f, L / 2, 3.24, .06), L - .5, .34, (c, W, H) => { rect(c, 0, 0, W, H, '#9cc9e4'); c.fillStyle = '#6d8fb0'; c.beginPath(); c.moveTo(W * .2, H * .6); c.lineTo(W * .42, H * .12); c.lineTo(W * .47, H * .18); c.lineTo(W * .52, H * .12); c.lineTo(W * .8, H * .6); c.fill(); rect(c, 0, H * .58, W, H * .42, '#2f6fa8'); for (let i = 0; i < 26; i++) rect(c, W * (i * .039), H * (.5 - (i * 7 % 5) * .03), W * .03, H * .14, ['#f0dcb8', '#e8b48a', '#f4efe2', '#d98f6a'][i % 4]); for (let i = 0; i < 5; i++) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W * (.1 + i * .19), H * .84); c.lineTo(W * (.13 + i * .19), H * .84); c.lineTo(W * (.115 + i * .19), H * .62); c.fill(); } }, { lit: .55 });
    if (S.mid) for (const e of [-1, 1]) { const w = L / 2 - .3, m = L / 2 + e * w / 2, P = facing(f, m, 3.7, .2); G.board(P, w - .05, .4, (c, W, H) => { rect(c, 0, 0, W, H, '#fbf8ef'); rim(c, W, H, '#1f3f7a', H * .07, H * .07); paint(c, 'cinzel', e < 0 ? 'RISTORANTE' : 'SARACENO', W / 2, H / 2, H * .46, W * .84, e < 0 ? '#1f3f7a' : '#b8232b'); }, { lit: .8 }); S.box(m - w / 2 + .02, m + w / 2 - .02, 0, .19, 3.49, 3.91, '#1f3f7a', { f }); }
    blooms(S, f, q.w[0].a, q.w[0].b, .68, .02, { kind: 'red', box: '#1f3f7a' }); lamps(S, f, 3, 4.0, { reach: .5 }); menus(S, f, [q.d[0].a - .2]); pool(S);
    dress(S, f, q, { cor: '#c9b48a', clay: [3.1], drain: .05 });
  }, .1, true],
  [H.bella, .38, (S, G, f, L) => {
    const q = shell(S, { text: 'd1.25 w1', wall: '#8a4636', fin: SURF.BRICK, sign: '#8a4636', signFin: SURF.BRICK, frame: '#141414', pier: .5, end: .45, sill: .75, head: 2.75, cols: 1, bar: null, room: [.353, .224], base: '#5b4a40', reveal: '#6d3528' }), d = q.d[0], w = q.w[0], m = (d.a + d.b) / 2;
    if (S.mid) {
      for (let j = 0; j <= 10; j++) { const a = j / 10 * Math.PI, s = m + Math.cos(a) * .72, y = 2.32 + Math.sin(a) * .56; S.box(s - .09, s + .09, 0, .06, y - .09, y + .09, '#c9beac', { f, finish: SURF.ASHLAR }); }
      for (const s of [d.a - .1, d.b + .1]) for (let j = 0; j < 6; j++) S.box(s - .1, s + .1, 0, j % 2 ? .04 : .065, j * .385, j * .385 + .365, '#c9beac', { f, finish: SURF.ASHLAR });
      if (S.near) for (let j = 0; j < 5; j++) for (const e of [0, 1]) { const s = e ? d.b - .05 : d.a + .03; S.box(s, s + .02, .02 + j * .1, .035 + j * .1, .05, 1.95, IRON, { f, metal: true }); }
      S.box(w.a - .08, w.b + .08, -.02, .1, .66, .76, '#c9beac', { f, finish: SURF.ASHLAR }); S.box(w.a - .05, w.b + .05, 0, .06, 2.75, 2.92, '#c9beac', { f, finish: SURF.ASHLAR });
    }
    const z = board(S, f, .35, L - .75, 3.14, 3.86, '#1d5236', GOLD, { d: .08, lip: .045 });
    raised(S, f, L / 2 + .15, 3.5, z, 'playball', 'Bella Vista', { h: .4, w: 4.2, col: '#f0c85a', side: '#7a5a18', depth: .06, lit: 1, halo: '#ffe0a0', power: .5 });
    G.board(facing(f, .92, 3.5, z), .62, .5, (c, W, H) => { rect(c, 0, 0, W, H, '#8fc0de'); c.fillStyle = '#5d86a8'; c.beginPath(); c.moveTo(0, H * .62); c.quadraticCurveTo(W * .5, -H * .02, W, H * .62); c.fill(); rect(c, 0, H * .6, W, H * .4, '#2f6fa8'); for (let i = 0; i < 7; i++) rect(c, W * i / 7, H * (.52 + i % 3 * .03), W * .12, H * .14, i % 2 ? '#f0dcb8' : '#d98f6a'); rim(c, W, H, GOLD, H * .06, H * .03); }, { lit: .8 });
    lamps(S, f, 4, 4.02, { s0: .3, s1: L - .7, reach: .62 });
    cutout(S, f, L - .24, .72, 2.5, BLADE, (c, W, H) => flask(c, W, H), { t: .16, col: '#e9e4d4', lit: .95, halo: '#fff0d0' });
    menus(S, f, [d.b + .32], 1.6, .08); fairy(S, f, around(w)); blooms(S, f, w.a, w.b, .72, .1, { kind: 'red', box: '#1d5236', hang: false }); aboard(S, f, d.b + 1.05, .16, chalk('Bella Vista', '#f0c85a', 'playball'));
    glassText(S, 0, w, 1.42, .4, [['playball', 'Cucina Italiana', .5, .5, .5, .8, '#f3d98a']], .8); lantern(S, f, d.a - .22, 2.35); pool(S, '#ffd39a', .5); flag(S, f, .3, 4.02);
    dress(S, f, q, { clay: [2.02], tins: [5.2, 3, .46], drain: .05 });
  }, .1, true],
]);

const sportRow = k => row(k, [
  [H.cleaners, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.5 d1.05 w1', wall: '#d9d4c6', sign: '#2a5f92', frame: '#8c9399', metal: true, pier: .24, sill: .5, cols: 2, room: CASES, base: '#9aa3a8' });
    raised(S, f, L / 2, 3.52, .02, 'firabi', 'HANOVER DRY CLEANERS', { h: .28, w: 6.2, col: '#fff', depth: .04 }); print(S, f, (q.w[0].a + q.w[0].b) / 2, 1.45, S.glass + .085, 1.7, .6, [['fira', 'Shirts . Alterations', .5, .3, .24, .92, '#2566a0'], ['fira', 'Same Day Service', .5, .72, .22, .8, '#c8202c']]);
    S.awning(0, 0, 2.48, 3.05, .7, { col: '#2566a0', stripe: '#eef2f4', every: .45, s0: .1, s1: L - .1 }); pool(S, '#f0f6ff', .35);
    dress(S, f, q, { fas: ['#2a5f92', '#d9d2bf'], cor: '#8f979a', corbel: '#d9d2bf', bench: 1, drain: -.05, clay: [3.3] });
  }, .1, true],
  [H.sport, .36, (S, G, f, L) => {
    const e = S.F[1], o = { wall: '#1f6a43', sign: '#17502f', frame: '#e9e4d4', pier: .28, head: 2.85, base: '#12402a' }, q = shell(S, { ...o, i: 0, text: 'w1 d1.2 w1 w1', sill: .55 }), r = shell(S, { ...o, i: 1, text: 'w1 w1', sill: .55, seed: 3 }); panels(S, f, q.w, .06, .48, '#267a4e', '#17502f'); panels(S, e, r.w, .06, .48, '#267a4e', '#17502f'); cornice(S, 3.97, '#e9e4d4', 'wood');
    raised(S, f, L / 2, 3.5, .02, 'baskerville', 'Caffè dello Sport', { h: .36, w: 7, col: '#fff8e4', side: '#8c1f24', depth: .07, lit: 1, halo: '#d8ffd8' }); raised(S, e, e.L / 2, 3.5, .02, 'baskerville', 'Espresso Bar', { h: .28, w: 4.4, col: '#fff8e4', side: '#8c1f24' });
    G.tube(facing(f, L / 2, 3.5, .06), [[-L / 2 + .15, -.34], [L / 2 - .15, -.34], [L / 2 - .15, .34], [-L / 2 + .15, .34]], { col: '#ff4b43', r: .014, closed: true });
    const v = S.awning(0, 1, 2.45, 3.06, .8, { col: '#1f6a43', stripe: '#f4f1e8', every: .4, s0: .15, s1: e.L - .15 });
    for (const [w, P, i] of [[f, q.w, 0], [e, r.w, 1]]) P.forEach((p, j) => glassText(S, i, p, 2.42, .2, [['fira', ['Forza Azzurri', 'Cappuccino', 'Panini', 'Calcio', 'Gelato'][(j + i * 3) % 5], .5, .5, .55, .9, '#fff']], .7)); flag(S, f, .35, 4.0); flag(S, f, L - .35, 4.0); bistro(S, f, 4.4, .5, { cloth: null, chair: '#8c1f24' }); bistro(S, f, 6.6, .5, { cloth: null, chair: '#8c1f24' }); pool(S, '#ffe0b0', .5); pool(S, '#ffe0b0', .4, 1);
    dress(S, f, q, { corbel: '#e2d9c0', on: [.1], pier: '#267a4e', tins: ['0:.3', 3] }); dress(S, e, r, { corbel: '#e2d9c0', on: [-.1], pier: '#267a4e', crate: ['0:.2', 2, ['#e07a2a', '#e89a3a']], bench: 1, drain: -.05 });
  }, .1, true],
]);

const carmelinaRow = k => row(k, [
  [H.h291, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.7 w1', wall: '#3d4a2f', sign: '#3d4a2f', frame: '#e8dcb8', pier: .32, cols: 2, room: CASES, sill: .55, base: '#2a3420' });
    piers(S, f, between(q.P, 0, L), { col: '#46552f', w: .24 }); cornice(S, 3.97, '#46552f', 'bold'); dentils(S, f, 3.72, '#e8dcb8'); raised(S, f, L / 2, 3.42, .02, 'playball', 'Enoteca Toscana', { h: .36, w: 5.4, col: '#f0dfae', side: '#1c2414', halo: '#ffe0a0' }); q.w.forEach(p => wares(S, 0, p, 'wine'));
    if (S.mid) for (const s of [.4, L - .45]) { const p = f.at(s, .36); k.cyl(...p, .2, .26, 0, .4, '#7a5230', { seg: 12, cap: false }); k.cyl(...p, .26, .2, .4, .8, '#7a5230', { seg: 12 }); for (const y of [.1, .34, .62]) k.cyl(...p, .262, .262, y, y + .05, '#4b4b4b', { seg: 12, metal: true, cap: false }); k.dome(...p, .2, .8, .24, LEAF[1], { seg: 8, rings: 4, finish: SURF.SHRUB }); }
    lamps(S, f, 3, 4.0, { reach: .45, col: BRASS }); pool(S);
    dress(S, f, q, { fas: ['#3d4a2f', '#c9b886', null, 3.1, 3.66], pan: ['#4c5c38', '#2a3420'], crate: ['1:.35', 2], drain: .05 });
  }, .1, true],
  [H.h295, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.2 d1.1 w1', wall: '#d9a24f', sign: '#7c2a24', frame: '#5a2a1e', pier: .36, cols: 2, sill: .7, base: '#a5752f' });
    cornice(S, 3.96, '#5a2a1e', 'wood'); raised(S, f, L / 2, 3.52, .02, 'marck', 'Osteria del Porto', { h: .36, w: 5.8, col: '#fbe9c0', side: '#3f1410', halo: '#ffd39a' });
    q.w.forEach((p, i) => { S.awning(0, 0, 2.38, 3.0, .7, { col: '#7c2a24', stripe: null, v: .22, scallop: .07, every: .25, s0: p.a - .1, s1: p.b + .1 }); blooms(S, f, p.a, p.b, .68, .02, { kind: i ? 'pink' : 'mixed', box: '#5a2a1e', hang: true }); }); for (const s of [q.d[0].a - .18, q.d[0].b + .18]) lantern(S, f, s, 2.35, { col: '#3a2a1c' }); menus(S, f, [q.d[0].b + .18], 1.45); bistro(S, f, 1.3, .55, { cloth: '#b8323a' }); pool(S);
    dress(S, f, q, { fas: ['#7c2a24', '#c98f42', GOLD], corbel: '#5a2a1e', clay: [3.1, 4.56], drain: -.05 });
  }, .1, true],
  [H.carmelina, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.15 f1.5', wall: '#cfc6b4', fin: SURF.ASHLAR, sign: '#d6cebd', signFin: SURF.ASHLAR, frame: '#17161a', pier: .5, sill: .6, cols: 3, head: 2.85 });
    cornice(S, 3.96, '#d6cebd', 'bold'); raised(S, f, L / 2, 3.43, .02, 'pacifico', "Carmelina's", { h: .32, w: 5.6, col: '#2a2522', side: '#5a5048', depth: .08, lit: .7, halo: '#ffe0b0', power: .5 }); print(S, f, L / 2, 3.08, .03, 2.6, .15, [['josefin', 'NORTH END', .5, .5, .7, .9, '#2a2522', { track: .3 }]]);
    fairy(S, f, around(q.w[0])); fairy(S, f, around(q.w[1]), { d: -.04 }); for (const s of [q.d[0].a - .25, q.d[0].b + .25]) { S.globe(f, s, 2.5, .1, { ring: '#17161a' }); pot(S, f, s, .24, { plant: 'cone', tall: 1.2 }); } bistro(S, f, q.w[1].a + .9, .52, { cloth: null }); bistro(S, f, q.w[1].a + 3, .52, { cloth: null }); aboard(S, f, q.w[0].b - .3, .1, chalk('Brunch', '#f3ead2', 'pacifico')); pool(S, '#ffd39a', .5);
    dress(S, f, q, { glow: [6.6, 1.3, 3.4], tins: ['0:.3', 3], clay: [-.24], drain: .1 });
  }, .1, true],
  [H.citizens, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.8 w1 w1', wall: '#d2cdc2', fin: SURF.CONCRETE, sign: '#0f7a55', frame: '#565c60', metal: true, pier: .5, cols: 2, room: CASES, sill: .5, base: '#8f8a80' });
    cornice(S, 3.96, '#d2cdc2', 'wood'); raised(S, f, L / 2 + .3, 3.5, .02, 'fira', 'Citizens', { h: .34, w: 5, col: '#fff', depth: .04 }); G.shape(facing(f, L / 2 - 1.75, 3.5, .05), oval(.44, .44, 8), '#fff', .9); G.shape(facing(f, L / 2 - 1.75, 3.5, .06), oval(.2, .2, 8), '#0f7a55', .6); pool(S, '#e8fff4', .3); drain(S, f, .1);
  }],
]);

const catchRow = k => row(k, [
  [H.amaro, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.05 w1', wall: '#2b211d', sign: '#2b211d', frame: '#c98a3a', pier: .3, cols: 1, sill: .5, base: '#1a1412' }); board(S, f, .3, L - .3, 3.14, 3.84, '#c98a3a', '#e8c07a', { d: .06, lip: .03 });
    raised(S, f, L / 2, 3.5, .09, 'limelight', 'CAFE AMARO', { h: .32, w: 5, col: '#241a16', side: '#6d4a1c', track: .08, lit: .5, halo: '#ffcf80' }); if (S.near) for (let s = .45; s < L - .3; s += .3) for (const y of [3.1, 3.88]) G.bulb(...xyz(f, s, .08, y), .03, '#ffe0a0', 1);
    S.awning(0, 0, 2.45, 3.02, .8, { col: '#6d1f24', s0: .12, s1: L - .12, v: .24 }); glassText(S, 0, q.w[0], 1.45, .7, [['norican', 'Aperitivo', .5, .3, .24, .9, '#ffd9a0'], ['norican', 'Tiramisu', .5, .72, .24, .9, '#ffd9a0']], .8); pool(S, '#ffcf8a', .5);
    dress(S, f, q, { glow: [5.6, 1.1, 3.5, .083], cor: '#4a3428', clay: [2.45, 3.86], tins: ['1:.3', 3], drain: -.05 });
  }, .1, true],
  [H.catch, .38, (S, G, f, L) => {
    const q = shell(S, { text: 'd1.1 w1 w1', wall: '#e4dac4', sign: '#e4dac4', frame: '#ece4d0', pier: .4, cols: 2, sill: .8, bar: 2.2, base: '#2f4a40' });
    piers(S, f, between(q.P, 0, L), { col: '#2f5a49', finish: SURF.GRANITE, w: .3, d: .08, cap: .12, foot: .2 }); panels(S, f, q.w, .08, .72, '#4a5358', '#3a4146');
    const v = S.awning(0, 0, 2.45, 3.8, .95, { col: '#1f6a49', v: .34, s0: .08, s1: L - .08 }); valance(S, v, 'THE DAILY CATCH', { font: 'baskerville', y: 2.64, h: .2, col: '#fbf7ea', track: .06, w: 4.9, lit: .7 });
    G.board(facing(f, L / 2, 3.32, .52), 1.7, .34, (c, W, H) => { paint(c, 'baskerville', 'EST. 1973', W / 2, H * .5, H * .5, W * .9, '#fbf7ea'); }, { lit: .6 });
    q.w.forEach((p, i) => glassText(S, 0, p, 2.35, .2, [['baskerville', i ? 'Calamari' : 'Sicilian Seafood', .5, .5, .7, .9, '#f7f1de']], .8)); menus(S, f, [q.d[0].b + .2]); aboard(S, f, 1.95, .1, chalk('Black Pasta')); pool(S, '#fff0d8', .45); lantern(S, f, .22, 2.2);
    dress(S, f, q, { crate: ['1:.35', 2, LEMON], drain: -.05 });
  }, .1, true],
  [H.martini, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.05', wall: '#4a2f1f', sign: '#c43a2a', frame: '#6a452e', pier: .3, cols: 3, sill: .7, room: CASES, base: '#2f1c12' }); piers(S, f, between(q.P, 0, L), { col: '#5a3a26', w: .24 }); cornice(S, 3.97, '#5a3a26', 'wood');
    raised(S, f, L / 2, 3.5, .02, 'yellowtail', "Martini's Smoke Shop", { h: .32, w: 5, col: '#ffe7a8', side: '#5a1510', halo: '#ffb090' }); blade(S, f, .22, .1, .8, 2.85, 3.4, sheet([['fjalla', 'CIGARS', .5, .5, .36, .84, '#ffe7a8']], '#2f1c12', '#c43a2a')); wares(S, 0, q.w[0], 'cans', .7); pool(S, '#ffcf8a', .4);
    dress(S, f, q, { fas: ['#b5392b', '#4a2f1f', GOLD], corbel: '#5a3a26', on: [-.1], pan: ['#5a3a26', '#38220f'], sill: .7, bench: 0, drain: -.05 });
  }, .1, true],
  [H.optics, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.5 d1', wall: '#e6dcc6', sign: '#eadfc8', frame: '#1c1c1e', pier: .24, cols: 1, bar: null, sill: .45, room: CASES, base: '#d2d0c8' });
    raised(S, f, L / 2 + .2, 3.5, .02, 'josefin', 'SOL OPTICS', { h: .32, w: 4.4, col: '#1c1c1e', track: .14 }); if (S.mid) { const P = along(f, L - .3, 3.05, .62, 1); for (const e of [-1, 1]) G.tube(P, oval(.42, .34, 14).map(([x, y]) => [x + e * .26, y]), { d: 0, r: .03, col: '#e08a2a', lit: .8, closed: true }); G.tube(P, [[-.06, .05], [.06, .05]], { d: 0, r: .025, col: '#e08a2a', lit: .8 }); beam(k, xyz(f, L - .3, 0, 3.24), xyz(f, L - .3, 1.05, 3.24), .03, IRON, { metal: true }); }
    if (S.near) for (let j = 0; j < 3; j++) S.box(q.w[0].a + .1, q.w[0].b - .1, S.glass + .09, S.glass + .2, .8 + j * .42, .82 + j * .42, '#e9e6de', { f }); pool(S, '#fff', .35);
    dress(S, f, q, { glow: [5, 1.1], fas: ['#eadfc8', '#26241f'], cor: '#26241f', corbel: '#d8ccb0', on: [.1], clay: [4.34], drain: .05 });
  }, .1, true],
  [H.takeout, .34, (S, G) => {
    const e = S.F[0], f = S.F[1], L = f.L, o = { wall: '#24344f', fin: SURF.BRICK, sign: '#24344f', signFin: SURF.BRICK, frame: '#16181d', pier: .3, sill: 1.0, room: [.224, .353], base: '#18233a' }, q = shell(S, { ...o, i: 1, text: 'w1.4 d1', pier: .26, cols: 2 }), r = shell(S, { ...o, i: 0, text: 'w1', pier: 1.5, cols: 2, seed: 1 });
    board(S, f, .25, L - .25, 3.2, 3.86, '#111214', '#b87a4a', { d: .07, lip: .03 }); raised(S, f, L / 2, 3.62, .1, 'baskerville', 'THE DAILY CATCH', { h: .2, w: 3.2, col: '#f4efe2', depth: .03 }); print(S, f, L / 2, 3.33, .1, 2.8, .18, [['baskerville', 'TAKE OUT . CALAMARI', .5, .5, .62, .94, '#d9925a']], { lit: .7 });
    S.awning(1, 1, 2.42, 3.05, .75, { col: '#b8734a', v: .16, s0: q.w[0].a - .08, s1: q.w[0].b + .08, under: '#7a4a2c' }); S.awning(0, 0, 2.42, 3.05, .75, { col: '#b8734a', v: .16, s0: r.w[0].a - .1, s1: r.w[0].b + .1, under: '#7a4a2c' }); S.box(q.w[0].a, q.w[0].b, 0, .3, .95, 1.02, '#8a5a38', { f });
    G.board(facing(e, .8, 1.9, .02), 1.3, 2.0, (c, W, H) => { c.strokeStyle = c.fillStyle = '#eef0ee'; c.lineCap = 'round'; c.beginPath(); c.ellipse(W * .5, H * .26, W * .2, H * .17, 0, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { const x = W * (.34 + i * .046), e = (i - 3.5) / 3.5; c.lineWidth = W * .045; c.beginPath(); c.moveTo(x, H * .36); c.bezierCurveTo(x + e * W * .3, H * .5, x + e * W * .05, H * .7, x + e * W * .36, H * (.92 - Math.abs(e) * .16)); c.stroke(); } c.fillStyle = '#24344f'; for (const m of [.43, .57]) { c.beginPath(); c.arc(W * m, H * .3, W * .03, 0, 7); c.fill(); } }, { lit: .25 });
    S.globe(f, .16, 2.6, .1); S.globe(f, L - .16, 2.6, .1); S.globe(e, .16, 2.6, .1); if (S.mid) for (const s of [.7, 1.25]) { const p = f.at(s, .42); k.cyl(...p, .15, .15, .66, .72, '#8a5a38', { seg: 10 }); k.cyl(...p, .03, .03, 0, .66, IRON, { seg: 6, metal: true }); k.cyl(...p, .16, .1, 0, .03, IRON, { seg: 10, metal: true }); } pool(S, '#ffd39a', .45, 1);
    dress(S, f, q, { cor: '#8a5a38' }); dress(S, e, r, { crate: [3.95, 3], drain: .1 });
  }, .1, true],
]);

const florentineRow = k => row(k, [
  [H.florentine, .38, (S, G, f, L) => {
    const e = S.F[1], o = { wall: '#6f7072', fin: SURF.ASHLAR, sign: '#3a1a1e', frame: '#1c1a1a', pier: .42, sill: .7, cols: 2, head: 2.85, reveal: '#4a4b4d', base: '#55565a', room: [.092, .216, .353] }, q = shell(S, { ...o, i: 0, text: 'w1 w1 w1 d1.2' }), r = shell(S, { ...o, i: 1, text: 'd1.1 w1 w1', seed: 1 }); cornice(S, 3.97, '#8d8e90', 'bold');
    raised(S, f, L / 2, 3.5, .02, 'cinzel', 'FLORENTINE CAFE', { h: .38, w: 9.5, col: GOLD, side: '#6b5220', depth: .08, track: .1, halo: '#ffcf80' }); raised(S, e, e.L / 2, 3.5, .02, 'cinzel', 'FLORENTINE CAFE', { h: .32, w: 7, col: GOLD, side: '#6b5220', track: .06 });
    for (const [w, P, i] of [[f, q.w, 0], [e, r.w, 1]]) for (const p of P) { S.awning(i, i, 2.45, 3.08, .75, { col: '#6b1d25', v: .22, s0: p.a - .08, s1: p.b + .08 }); blooms(S, w, p.a, p.b, .7, .03, { kind: 'red', box: '#1c1a1a', hang: true }); if (S.near) { for (let s = p.a; s <= p.b + .01; s += .14) S.box(s - .008, s + .008, .27, .286, .72, 1.08, IRON, { f: w, metal: true }); S.box(p.a, p.b, .262, .294, 1.07, 1.1, IRON, { f: w, metal: true }); } }
    lamps(S, f, 6, 4.02, { reach: .5 }); lamps(S, e, 3, 4.02, { reach: .5 }); lantern(S, f, q.d[0].a - .22, 2.4, { col: BRASS }); lantern(S, e, r.d[0].b + .22, 2.4, { col: BRASS }); menus(S, f, [q.d[0].a - .22]); flag(S, f, L - .3, 4.0); flag(S, f, .4, 4.0); pool(S, '#ffd39a', .5); pool(S, '#ffd39a', .4, 1);
    dress(S, f, q, { fas: ['#3a1a1e', '#8d7a52', null, 3.1, 3.74], clay: [11.6, -.2] }); dress(S, e, r, { fas: ['#3a1a1e', '#8d7a52', null, 3.1, 3.74], clay: [1.7], drain: -.1 });
  }, .1, true],
  [H.h337, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'd1 w1.3', wall: '#e9d9b0', sign: '#c8562e', frame: '#f8f0da', pier: .26, cols: 1, room: CASES, sill: .6, base: '#b98f4a' }); panels(S, f, q.w, .06, .52, '#f3e6c2', '#d4b776'); cornice(S, 3.97, '#e9d9b0', 'small'); raised(S, f, L / 2, 3.5, .02, 'leckerli', 'Panificio', { h: .34, w: 3.6, col: '#fff3d4', side: '#5f2410' }); wares(S, 0, q.w[0], 'bread', .6);
    S.awning(0, 0, 2.42, 3.02, .8, { col: '#c8562e', stripe: '#f8f0da', every: .25, scallop: .07, s0: .12, s1: L - .12 }); pool(S);
    dress(S, f, q, { fas: ['#c0552f', '#e9d9b0'], corbel: '#dcc894', clay: [1.42], bench: 0, drain: -.05 });
  }, .1, true],
  [H.bottega, .38, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.05 w1', wall: '#7e4335', fin: SURF.BRICK, sign: '#7e4335', signFin: SURF.BRICK, frame: '#2a1d16', pier: .7, sill: 1.05, head: 2.35, cols: 2, bar: null, h: 2.05, room: CASES, reveal: '#5f3126' });
    if (S.mid) for (const p of q.P) for (let j = 0; j <= 8; j++) { const a = j / 8 * Math.PI, m = (p.a + p.b) / 2, R = (p.b - p.a) / 2 + .08, s = m + Math.cos(a) * R, y = 2.42 + Math.sin(a) * .42; S.box(s - .09, s + .09, 0, .05, y - .11, y + .11, j % 2 ? '#94503f' : '#8a4a3a', { f, finish: SURF.PAINT }); }
    board(S, f, .8, L - .8, 3.2, 3.76, '#2a1d16', '#8a6a45', { d: .07, lip: .03 }); raised(S, f, L / 2, 3.48, .1, 'marcellus', 'The Wine Bottega', { h: .24, w: 4.6, col: '#eadcb8' }); q.w.forEach(p => wares(S, 0, p, 'wine', 1.05)); lamps(S, f, 3, 4.0, { s0: 1, s1: L - 1, reach: .45 });
    blade(S, f, .3, .1, .75, 2.75, 3.35, (c, W, H) => { rect(c, 0, 0, W, H, '#5a1a26'); c.fillStyle = '#eadcb8'; c.beginPath(); c.moveTo(W * .32, H * .16); c.lineTo(W * .68, H * .16); c.quadraticCurveTo(W * .7, H * .55, W * .5, H * .56); c.quadraticCurveTo(W * .3, H * .55, W * .32, H * .16); c.fill(); rect(c, W * .48, H * .54, W * .04, H * .28, '#eadcb8'); rect(c, W * .36, H * .82, W * .28, H * .04, '#eadcb8'); }); if (S.mid) for (const s of [.5, L - .5]) S.box(s - .32, s + .32, .06, .42, 0, .3, '#8a6238', { f }); pool(S);
    dress(S, f, q, { cor: '#8a6a45', meters: [2.42, 1], crate: ['1:.15', 2], drain: .05 });
  }, .1, true],
  [H.h345, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.6 w1', wall: '#1f3f5e', sign: '#eadfc6', frame: '#1f3f5e', pier: .3, cols: 2, sill: .55, base: '#142a40' }); piers(S, f, between(q.P, 0, L), { col: '#28507a', w: .22 }); cornice(S, 3.97, '#1f3f5e', 'wood'); raised(S, f, L / 2, 3.6, .02, 'yellowtail', 'Trattoria Amalfi', { h: .34, w: 5.4, col: '#16375a', side: '#0e2238' });
    if (S.mid) for (let j = 0; j < 16; j++) G.board(facing(f, .24 + j * (L - .48) / 15, 3.2, .02), .3, .16, (c, W, H) => { rect(c, 0, 0, W, H, '#fff'); c.fillStyle = j % 2 ? '#f2c21f' : '#1f5f94'; c.beginPath(); c.moveTo(W / 2, H * .08); c.lineTo(W * .92, H / 2); c.lineTo(W / 2, H * .92); c.lineTo(W * .08, H / 2); c.fill(); }, { lit: .4 });
    for (const s of [q.w[0].a + .3, q.w[1].b - .3]) { pot(S, f, s, .28, { r: .22, col: '#c46a42', plant: 'ball', tall: 1.3 }); if (S.near) for (let j = 0; j < 6; j++) { const c = f.at(s, .28), a = j * 1.05; k.dome(c[0] + Math.cos(a) * .22, c[1] + Math.sin(a) * .22, .045, 1.26 + j % 3 * .1, .06, '#f2d02f', { seg: 6, rings: 3 }); } } lantern(S, f, q.d[0].a - .15, 2.3); lantern(S, f, q.d[0].b + .15, 2.3); pool(S);
    dress(S, f, q, { glow: [5.6, 1.1], corbel: '#28507a', pan: ['#28507a', '#142a40'], tins: ['0:.6', 3], bench: 1, drain: -.05 });
  }, .1, true],
  [H.h349, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.3 d1.05', wall: '#8d4a39', fin: SURF.BRICK, sign: '#1c1a19', frame: '#1c1a19', pier: .42, cols: 2, sill: .7, room: CASES }); const v = S.awning(0, 0, 2.45, 3.4, .8, { col: '#5a3f6e', bow: 1, s0: .2, s1: L - .2, v: .28 }); valance(S, v, 'SALON . SPA', { font: 'josefin', y: 2.6, h: .15, col: '#f4ecf6', track: .2, w: 3.6 }); raised(S, f, L / 2, 3.68, .02, 'greatvibes', 'Bellezza', { h: .26, w: 3, col: '#f4ecf6' }); pot(S, f, q.d[0].a - .2, .2, { plant: 'cone', r: .16 }); pool(S, '#fff0f4', .35);
    dress(S, f, q, { cor: '#3a3230', bench: 0, clay: [-.2], drain: .05 });
  }, .1, true],
]);

const squareRow = k => row(k, [
  [H.ciao, .4, (S, G, f, L) => {
    const c1 = S.F[1], e = S.F[2], WOOD = '#3a2b24', o = { wall: '#efe6d2', sign: '#efe6d2', frame: WOOD, pier: .34, sill: .75, head: 2.7, cols: 2, bar: 2.2, reveal: WOOD, base: '#8a7c66', room: [.092, .216, .353, .224] };
    const q = shell(S, { ...o, i: 0, text: 'w1 w1 d1.15 w1 w1' }), r = shell(S, { ...o, i: 2, text: 'w1 w1', seed: 2 }); shell(S, { ...o, i: 1, text: 'w1', pier: .32, seed: 1 }); panels(S, c1, [{ a: .32, b: c1.L - .32 }], .08, .68, '#4a382e', WOOD); blooms(S, c1, .32, c1.L - .32, .74, .05, { kind: 'red', box: WOOD, hang: true }); piers(S, f, between(q.P, 0, L), { col: WOOD, w: .2, d: .07, foot: .34, cap: .14 }); piers(S, e, between(r.P, 0, e.L), { col: WOOD, w: .2, d: .07, foot: .34, cap: .14 });
    panels(S, f, q.w, .08, .68, '#4a382e', WOOD); panels(S, e, r.w, .08, .68, '#4a382e', WOOD); cornice(S, 3.97, WOOD, 'wood');
    raised(S, f, L / 2, 3.56, .03, 'sacramento', 'Ciao Roma', { h: .5, w: 6.4, col: '#b8232b', side: '#6d1216', depth: .07, lit: 1, halo: '#ffb0a0', power: .45 }); raised(S, e, e.L / 2, 3.56, .03, 'sacramento', 'Ciao Roma', { h: .42, w: 4, col: '#b8232b', side: '#6d1216', lit: 1 }); print(S, f, L - 1.7, 3.5, .04, 2, .16, [['josefin', 'RISTORANTE', .5, .5, .7, .94, WOOD, { track: .2 }]]); print(S, f, 1.7, 3.5, .04, 2, .16, [['josefin', 'CUCINA ROMANA', .5, .5, .7, .94, WOOD, { track: .12 }]]);
    for (const [w, P, i] of [[f, q.P, 0], [e, r.P, 2]]) for (const p of P) { S.awning(i, i, 2.36, 3.12, .85, { col: '#c8232b', stripe: '#f7f1e4', every: .2, scallop: .07, v: .24, s0: p.a - .12, s1: p.b + .12 }); if (p.t === 'w') blooms(S, w, p.a, p.b, .74, .05, { kind: 'red', box: WOOD, hang: true }); }
    cutout(S, c1, c1.L / 2, .72, 2.9, [[-.42, 0], [.42, 0], [.42, .92], [.2, 1.08], [-.2, 1.08], [-.42, .92]], (c, W, H) => { rect(c, 0, 0, W, H, '#b8232b'); rim(c, W, H, '#f7f1e4', W * .03, W * .05); paint(c, 'sacramento', 'Ciao', W / 2, H * .38, H * .2, W * .7, '#f7f1e4'); paint(c, 'sacramento', 'Roma', W / 2, H * .66, H * .2, W * .74, '#f7f1e4'); }, { t: .14, col: '#7d1519', lit: 1, halo: '#ff9a88' });
    for (const p of q.w) fairy(S, f, around(p), { d: .02 }); for (const p of r.w) fairy(S, e, around(p), { d: .02 }); for (const s of [q.d[0].a - .17, q.d[0].b + .17]) lantern(S, f, s, 2.25, { d: .07, col: BRASS }); menus(S, f, [q.d[0].b + .17], 1.4, .13); pot(S, f, q.d[0].a - .45, .3, { plant: 'ball', tall: 1.3, col: '#c46a42' }); pot(S, f, q.d[0].b + .45, .3, { plant: 'ball', tall: 1.3, col: '#c46a42' });
    bistro(S, f, 1.5, .62, {}); bistro(S, f, 3.5, .62, {}); bistro(S, f, L - 1.5, .62, {}); aboard(S, f, L - 3.4, .15, chalk('Cacio e Pepe')); flag(S, f, .5, 4.02); flag(S, f, L - .5, 4.02); pool(S, '#ffd39a', .55); pool(S, '#ffd39a', .4, 2);
  }, .16],
  [H.mamma, .36, (S, G) => {
    const e = S.F[0], f = S.F[1], o = { wall: '#e3bf62', sign: '#2f5a3f', frame: '#2f5a3f', pier: .4, sill: .8, cols: 2, reveal: '#2f5a3f', base: '#8c7440', head: 2.7 }, q = shell(S, { ...o, i: 1, text: 'w1 d1.15 w1' }), r = shell(S, { ...o, i: 0, text: 'w1 w1', seed: 2 }); cornice(S, 3.96, '#f2e8cc', 'bold'); piers(S, f, between(q.P, 0, f.L), { col: '#2f5a3f', w: .2, d: .06 });
    raised(S, f, f.L / 2, 3.5, .02, 'greatvibes', 'Mamma Maria', { h: .46, w: 5.4, col: '#f7ecc8', side: '#16301f', lit: 1, halo: '#ffe0a0' }); raised(S, e, e.L / 2, 3.5, .02, 'greatvibes', 'Mamma Maria', { h: .4, w: 4.6, col: '#f7ecc8', side: '#16301f' });
    for (const [w, P] of [[f, q.w], [e, r.w]]) for (const p of P) { blooms(S, w, p.a, p.b, .78, .02, { kind: 'white', box: '#2f5a3f', hang: true }); for (const m of [-1, 1]) if (S.mid) { const s = m < 0 ? p.a - .2 : p.b + .02; S.box(s, s + .18, 0, .04, .8, 2.7, '#244a33', { f: w }); if (S.near) for (let y = .9; y < 2.6; y += .12) S.box(s + .03, s + .15, .04, .055, y, y + .06, '#356b4a', { f: w }); } }
    for (const s of [q.d[0].a - .2, q.d[0].b + .2]) lantern(S, f, s, 2.3, { d: .06, col: BRASS }); pot(S, f, .3, .3, { plant: 'cone', tall: 1.3 }); pot(S, f, f.L - .3, .3, { plant: 'cone', tall: 1.3 }); flag(S, f, .5, 4.0); flag(S, f, f.L - .5, 4.0, { bands: USA }); pool(S, '#ffd39a', .45, 1); pool(S, '#ffd39a', .35, 0);
  }],
]);

export const MIDDLE = { salsRow: ["Hanover Street: Sal's Pizza", salsRow, ['sals', 'dolce']], paninoRow: ['Hanover Street: Il Panino to Bella Vista', paninoRow, ['panino', 'saraceno', 'bella']], sportRow: ['Hanover Street: Caffè dello Sport', sportRow, ['cleaners', 'sport']], carmelinaRow: ["Hanover Street: Carmelina's", carmelinaRow, ['h291', 'h295', 'carmelina', 'citizens']], catchRow: ['Hanover Street: The Daily Catch', catchRow, ['amaro', 'catch', 'martini', 'optics', 'takeout']], florentineRow: ['Hanover Street: Florentine Cafe', florentineRow, ['florentine', 'h337', 'bottega', 'h345', 'h349']], squareRow: ['North Square: Ciao Roma', squareRow, ['ciao', 'mamma']] };
