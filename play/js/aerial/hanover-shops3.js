import { HANOVER as H } from './hanover-data.js';
import { dress, drain, TOMATO, LEMON, row, shell, between, piers, panels, cornice, dentils, board, raised, print, sheet, valance, blade, oval, cutout, blooms, pot, aboard, chalk, bistro, flag, USA, fairy, around, lantern, lamps, wares, pool, menus, glassText, facing, along, rect, rim, paint, beam, GOLD, BRASS, IRON, LEAF, SURF, CASES, SHELVES, xyz } from './hanover-parts.js';

const lemons = (S, f, s, d) => { pot(S, f, s, d, { r: .23, col: '#c46a42', plant: 'ball', tall: 1.35 }); if (S.near) for (let j = 0; j < 8; j++) { const c = f.at(s, d), a = j * .8; S.k.dome(c[0] + Math.cos(a) * .24, c[1] + Math.sin(a) * .24, .045, 1.25 + j % 4 * .09, .06, '#f2d02f', { seg: 6, rings: 3 }); } };

const panzaRow = k => row(k, [
  [H.panza, .34, (S, G, f) => {
    const e = S.F[1], o = { wall: '#201d1c', sign: '#8d4a39', signFin: SURF.BRICK, frame: '#201d1c', pier: .3, sill: .6, cols: 2 }; const q = shell(S, { ...o, i: 0, text: 'w1.2 d1.1 w1' }), r = shell(S, { ...o, i: 1, text: 'w1', seed: 3 });
    const v = S.awning(0, 1, 2.45, 3.6, .9, { col: '#17161a', v: .36, s0: .12, s1: e.L - .12 }); v.forEach((w, i) => { G.board(facing(w, w.L / 2, 2.65, .02), w.L * .94, .3, (c, W, H) => { rect(c, 0, H * .04, W, H * .06, '#fff'); rect(c, 0, H * .88, W, H * .06, '#c8202c'); paint(c, 'marck', i ? 'Ristorante' : 'Panza Ristorante', W / 2, H * .48, H * .5, W * .8, '#fff'); }, { lit: .7 }); });
    fairy(S, f, around(q.w[0])); fairy(S, f, around(q.w[1])); menus(S, f, [q.d[0].a - .15]); pot(S, e, e.L - .3, .28, { plant: 'cone' }); flag(S, f, .3, 4.0); pool(S);
    dress(S, f, q, { cor: '#2e2926', clay: [2.36], drain: .05 }); dress(S, e, r, { tins: ['0:.25', 3], bench: 0 });
  }, .1, true],
  [H.h332, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.6 w1', wall: '#cbc9b8', sign: '#4a6a66', frame: '#f4f3ec', pier: .3, cols: 2, room: CASES, sill: .5, base: '#8fa09c' }); piers(S, f, between(q.P, 0, L), { col: '#d9d4c2', w: .22 }); cornice(S, 3.97, '#4a6a66', 'wood'); raised(S, f, L / 2, 3.5, .02, 'norican', 'Merceria Rosa', { h: .34, w: 4.8, col: '#f8f3e4', side: '#22332f' }); wares(S, 0, q.w[0], 'books', .5); wares(S, 0, q.w[1], 'books', .5);
    q.w.forEach(p => S.awning(0, 0, 2.42, 3.0, .7, { col: '#d98f8a', stripe: '#f8f3e4', every: .2, scallop: .06, v: .2, s0: p.a - .08, s1: p.b + .08 })); pool(S);
    dress(S, f, q, { fas: ['#4a6a66', '#d9d2bd', GOLD], corbel: '#cfc8b2', pan: ['#d9d4c2', '#a8a694'], sill: .5, bench: 1, drain: -.05 });
  }, .1, true],
  [H.h334, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'f1.5 d1.1', wall: '#7a2430', sign: '#7a2430', frame: '#e8d6a8', pier: .32, base: '#4a141c', head: 2.85 }); cornice(S, 3.97, '#8c2d3a', 'bold'); dentils(S, f, 3.72, '#e8d6a8'); raised(S, f, L / 2, 3.44, .02, 'cinzel', 'TAVERNA NAPOLI', { h: .3, w: 5.4, col: '#f0dfae', side: '#3a0f16', track: .06, halo: '#ffd39a' }); lantern(S, f, .17, 2.3); lantern(S, f, L - .17, 2.3); bistro(S, f, 1.5, .52, { cloth: '#f3f1ea' }); pot(S, f, 2.9, .28, { plant: 'bush' }); menus(S, f, [q.d[0].a - .16]); pool(S, '#ffd39a', .5);
    dress(S, f, q, { fas: ['#7a2430', '#c9ad72', null, 3.1, 3.66], tins: [3.4, 3], clay: [4.55] });
  }, .1, true],
  [H.h336, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'd1 w1 w1', wall: '#e6dabc', sign: '#e6dabc', frame: '#2d5f45', pier: .26, cols: 1, room: CASES, sill: .6, base: '#2d5f45' }); const v = S.awning(0, 0, 2.45, 3.3, .85, { col: '#2d5f45', stripe: '#f4efe0', every: .4, v: .3, s0: .1, s1: L - .1 }); raised(S, f, L / 2, 3.64, .02, 'fjalla', 'SALUMERIA DEL CORSO', { h: .2, w: 5, col: '#2d5f45' }); q.w.forEach((p, i) => wares(S, 0, p, i ? 'bread' : 'cans', .6)); if (S.near) for (let j = 0; j < 6; j++) { const p = q.w[j % 2], c = f.at(p.a + .3 + (j >> 1) * .5, S.glass + .2); k.cyl(...c, .05, .035, 2.0, 2.42, ['#7a2f26', '#8c3a2e', '#d9b88a'][j % 3], { seg: 7 }); } pool(S);
    dress(S, f, q, { glow: [5, .9, 3.64], fas: ['#e6dabc', '#2d5f45', null, 3.42, 3.86], cor: '#2d5f45', pan: ['#3a7256', '#234c37'], sill: .6, crate: ['0:.2', 2, TOMATO], tins: ['1:.3', 3], drain: -.05 });
  }, .1, true],
]);

const sageRow = k => row(k, [
  [H.seven, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.7 w1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#f4f3ee', frame: '#9aa0a4', metal: true, pier: .4, cols: 2, sill: .5, room: CASES }); for (const [j, c] of [[0, '#e8792a'], [1, '#d2232a'], [2, '#0f7a4a']]) S.box(.05, L - .05, 0, .06, 3.14 + j * .09, 3.2 + j * .09, c, { f }); raised(S, f, L / 2, 3.68, .02, 'fira', '7-Eleven', { h: .28, w: 3, col: '#0f7a4a', depth: .04 }); wares(S, 0, q.w[1], 'cans', .5); pool(S, '#f0fff4', .45); drain(S, f, .1);
  }],
  [H.h342, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.2 d1.05', wall: '#3b4b63', sign: '#3b4b63', frame: '#e9e3d0', pier: .3, cols: 2, sill: .65, base: '#263247' }); panels(S, f, q.w, .06, .56, '#465976', '#2c3a50'); cornice(S, 3.97, '#465976', 'wood'); raised(S, f, L / 2, 3.5, .02, 'yellowtail', 'Bar Centrale', { h: .36, w: 4.2, col: '#ffe9b8', side: '#1c2536', halo: '#ffd39a' }); S.awning(0, 0, 2.45, 3.02, .8, { col: '#e9e3d0', stripe: '#3b4b63', every: .32, s0: .12, s1: L - .12 }); bistro(S, f, 1.4, .5, { cloth: null, chair: '#c8a05a' }); pool(S);
    dress(S, f, q, { fas: ['#3b4b63', '#a88a4a', GOLD], corbel: '#465976', tins: [2.6, 3], drain: .05 });
  }, .1, true],
  [H.h350, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'd1 w1.3', wall: '#d8c7a4', sign: '#5a6b3a', frame: '#f4ecd6', pier: .26, cols: 2, room: CASES, base: '#5a6b3a' }); raised(S, f, L / 2, 3.5, .02, 'leckerli', 'Pasta Fresca', { h: .3, w: 3.7, col: '#fbf1d6', side: '#2f3a1c' }); cornice(S, 3.97, '#5a6b3a', 'small'); S.awning(0, 0, 2.42, 3.02, .8, { col: '#5a6b3a', stripe: null, scallop: .08, every: .24, s0: .1, s1: L - .1 }); wares(S, 0, q.w[0], 'cans'); pool(S);
    dress(S, f, q, { fas: ['#5a6b3a', '#d8c7a4', GOLD], corbel: '#cbb88e', pan: ['#e2d3b2', '#b3a07a'], crate: ['0:.15', 2, TOMATO], tins: ['0:.55', 3], drain: -.05 });
  }, .1, true],
  [H.sage, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.15 w1 w1', wall: '#5f6f5c', sign: '#5f6f5c', frame: '#f0ebdc', pier: .32, cols: 2, sill: .65, base: '#42503f' }); panels(S, f, q.w, .06, .56, '#6c7e69', '#4c5a4a'); cornice(S, 3.97, '#6c7e69', 'wood'); raised(S, f, L / 2, 3.5, .02, 'marck', 'Little Sage', { h: .4, w: 5.6, col: '#f5efdc', side: '#2f3a2d', halo: '#ffe6b8' }); q.w.forEach(p => { blooms(S, f, p.a, p.b, .63, .02, { kind: 'white', box: '#42503f' }); fairy(S, f, around(p)); }); lamps(S, f, 4, 4.0, { reach: .45, col: BRASS }); menus(S, f, [q.d[0].a - .16]); pot(S, f, q.d[0].b + .16, .22, { plant: 'ball', tall: 1.2, r: .15 }); pool(S);
    dress(S, f, q, { fas: ['#5f6f5c', '#d9cfb6'], corbel: '#6c7e69', clay: [3.44, 5.3], drain: .05 });
  }, .1, true],
]);

const mallRow = k => row(k, [
  [H.h354, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.1 w1 w1', wall: '#a34a32', sign: '#f1e3c0', frame: '#3c2018', pier: .34, cols: 2, sill: .65, base: '#6d2f20' }); piers(S, f, between(q.P, 0, L), { col: '#b4563c', w: .24 }); cornice(S, 3.97, '#a34a32', 'wood'); raised(S, f, L / 2, 3.52, .02, 'playball', 'Ristorante Sorrento', { h: .36, w: 6.8, col: '#8c2a1c', side: '#4a140c' }); q.w.forEach((p, i) => blooms(S, f, p.a, p.b, .63, .02, { kind: ['pink', 'mixed', 'red'][i], box: '#3c2018', hang: true })); flag(S, f, .4, 4.0); lantern(S, f, q.d[0].b + .17, 2.3, { d: .1 }); menus(S, f, [q.d[0].a - .17], 1.5, .14); bistro(S, f, 5.6, .55, {}); pool(S, '#ffd39a', .5);
    dress(S, f, q, { glow: [7, 1.1], fas: ['#ead9b2', '#8f3f2a', '#8c2a1c'], corbel: '#b4563c', clay: [2.46], drain: -.05 });
  }, .1, true],
  [H.h358, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 w1 d1.05', wall: '#d2d0c2', sign: '#dcd6c2', frame: '#30495c', pier: .28, cols: 1, room: CASES, sill: .6, base: '#30495c' }); const v = S.awning(0, 0, 2.45, 3.2, .8, { col: '#30495c', s0: .1, s1: L - .1, v: .28 }); valance(S, v, 'FARMACIA . PROFUMERIA', { font: 'josefin', y: 2.61, h: .15, col: '#eef4f6', track: .14, w: 6 }); raised(S, f, L / 2, 3.52, .02, 'abril', 'Antica Farmacia', { h: .28, w: 5, col: '#30495c' }); wares(S, 0, q.w[0], 'wine', .6); blade(S, f, L - .2, .1, .72, 2.55, 3.17, (c, W, H) => { rect(c, 0, 0, W, H, '#f4f6f4'); rect(c, W * .38, H * .14, W * .24, H * .72, '#1f9a57'); rect(c, W * .14, H * .38, W * .72, H * .24, '#1f9a57'); }, { lit: .9, halo: '#a0ffc0' }); pool(S, '#f0fff8', .4);
    dress(S, f, q, { glow: [5.2, 1], fas: ['#dcd6c2', '#30495c', null, 3.28, 3.84], cor: '#30495c', bench: 1, clay: [6.24], drain: .05 });
  }, .1, true],
  [H.h364, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.2 d1.05', wall: '#17263b', sign: '#17263b', frame: '#caa85c', pier: .3, cols: 2, sill: .6, base: '#0d1726' }); board(S, f, .3, L - .3, 3.16, 3.84, '#17263b', '#caa85c', { d: .06, lip: .03 }); raised(S, f, L / 2, 3.5, .09, 'limelight', 'GELATO & CAFFE', { h: .28, w: 4.8, col: '#f1d9a0', side: '#6d5320' }); S.awning(0, 0, 2.45, 3.05, .8, { col: '#f1e6cc', stripe: '#c2703c', every: .3, scallop: .07, s0: .15, s1: L - .15 }); pot(S, f, L - .28, .28, { plant: 'cone', tall: 1.2 }); pool(S);
    dress(S, f, q, { cor: '#8a7440', pan: ['#21344e', '#0d1726'], sill: .6, bench: 0, clay: [4.56], drain: .05 });
  }, .1, true],
]);

const tableRow = k => row(k, [
  [H.table, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'd1.1 w1.2 w1', wall: '#d9b7a6', fin: SURF.ASHLAR, sign: '#d9b7a6', signFin: SURF.ASHLAR, frame: '#1f1e1d', pier: .34, cols: 2, sill: .6, room: [.118, .224, .353] }); cornice(S, 3.96, '#e4c8b8', 'bold'); raised(S, f, L / 2 - .6, 3.5, .02, 'josefin', 'TABLE CAFFE', { h: .32, w: 4, col: '#2a2320', track: .1 }); print(S, f, L - 1.1, 3.48, .03, 1.4, .34, [['pacifico', 'gelato', .5, .5, .42, .94, '#a83a4a']], { lit: .6 });
    blade(S, f, L - .25, .1, .5, 2.2, 4.05, (c, W, H) => { rect(c, 0, 0, W, H, '#1f1e1d'); 'COFFEE'.split('').forEach((t, i) => paint(c, 'fjalla', t, W / 2, H * (.12 + i * .152), H * .09, W * .7, '#f4efe2')); }, { t: .1, lit: .9 }); lamps(S, f, 3, 4.0, { s1: L - .8, reach: .5 }); lemons(S, f, q.d[0].b + .2, .3); lemons(S, f, L - .4, .34); bistro(S, f, 3.4, .52, { cloth: null }); pool(S);
    dress(S, f, q, { tins: ['1:.25', 3], drain: .08 });
  }, .1, true],
  [H.h400, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.1 w1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#2e3b32', frame: '#2e3b32', pier: .55, cols: 2, sill: .75, room: CASES }); cornice(S, 3.96, '#2e3b32', 'wood'); raised(S, f, L / 2, 3.52, .02, 'marcellus', 'Galleria North End', { h: .28, w: 6, col: '#e9e0c4' }); q.w.forEach(p => blooms(S, f, p.a, p.b, .73, .02, { kind: 'white', box: '#2e3b32' })); for (const s of [q.d[0].a - .25, q.d[0].b + .25]) lantern(S, f, s, 2.3); pool(S, '#ffd39a', .35);
    dress(S, f, q, { fas: ['#2e3b32', '#8d7a52'], corbel: '#3a4a3f', clay: [3.36, 5.08], meters: [8.14, 1], drain: .1 });
  }, .1, true],
  [H.h406, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 w1 d1.05', wall: '#efe2c4', sign: '#a8452c', frame: '#5c2a1a', pier: .3, cols: 2, sill: .6, room: CASES, base: '#b08a58' }); piers(S, f, between(q.P, 0, L), { col: '#f5ead0', w: .2 }); raised(S, f, L / 2, 3.5, .02, 'kaushan', 'Forno Antico', { h: .36, w: 5.4, col: '#fff0cc', side: '#4f1c10' }); cornice(S, 3.97, '#5c2a1a', 'small'); S.awning(0, 0, 2.42, 3.02, .8, { col: '#e9c98a', stripe: '#a8452c', every: .3, scallop: .07, s0: .12, s1: L - .12 }); q.w.forEach(p => wares(S, 0, p, 'bread', .6)); pool(S);
    dress(S, f, q, { fas: ['#a8452c', '#e6d6b2', GOLD], corbel: '#e6d6b2', pan: ['#f0e2c2', '#c4ad7e'], sill: .6, crate: ['0:.15', 3], bench: 1, drain: -.05 });
  }, .1, true],
  [H.belmonte, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 w1 d1.2 w1', wall: '#2b3a33', sign: '#2b3a33', frame: '#d8c79a', pier: .34, cols: 2, sill: .6, base: '#1b2621' }); panels(S, f, q.w, .06, .52, '#35473e', '#202c27'); cornice(S, 3.97, '#35473e', 'bold'); raised(S, f, L / 2, 3.42, .02, 'abril', 'Belmonte', { h: .4, w: 6, col: '#f1e3b8', side: '#121a16', track: .06, halo: '#ffe0a0' }); for (const p of q.w) blooms(S, f, p.a, p.b, .58, .02, { kind: 'red', box: '#1b2621' }); lantern(S, f, q.d[0].a - .17, 2.3); lantern(S, f, q.d[0].b + .17, 2.3); flag(S, f, .4, 4.0); aboard(S, f, 2, .1, chalk('Belmonte')); pool(S);
    dress(S, f, q, { fas: ['#2b3a33', '#a8945e', null, 3.1, 3.68], clay: [5.3, 6.86], drain: -.05 });
  }, .1, true],
  [H.h412, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.1 w1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#4a5a72', frame: '#e2dbc9', pier: .5, cols: 2, sill: .75, room: CASES }); cornice(S, 3.96, '#f0ede4', 'wood'); raised(S, f, L / 2, 3.5, .02, 'fjalla', 'LAUNDROMAT', { h: .28, w: 5, col: '#f0ede4', track: .08 }); pot(S, f, q.d[0].a - .25, .22, { plant: 'ball', tall: 1.1, r: .16 }); pot(S, f, q.d[0].b + .25, .22, { plant: 'ball', tall: 1.1, r: .16 }); pool(S, '#eef4ff', .3);
    dress(S, f, q, { fas: ['#4a5a72', '#ddd6c4'], corbel: '#ddd6c4', bench: 1, meters: [.24, 1], drain: -.06 });
  }, .1, true],
]);

const rinaRow = k => row(k, [
  [H.bencotto, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'f1 d1.2 f1.2', wall: '#dcd3bf', sign: '#5a5f63', frame: '#33383c', pier: .34, head: 2.85, base: '#8c9196' }); raised(S, f, L / 2, 3.5, .02, 'josefin', 'BENCOTTO', { h: .38, w: 7, col: '#f6f4ee', side: '#2a2d30', track: .24, halo: '#ffe6c0' }); lamps(S, f, 5, 4.0, { reach: .45 }); q.w.forEach(p => S.awning(0, 0, 2.45, 3.0, .75, { col: '#e9dfc8', s0: p.a - .05, s1: p.b + .05, v: .2 })); bistro(S, f, 1.6, .52, {}); bistro(S, f, 7.6, .52, {}); for (const s of [q.d[0].a - .17, q.d[0].b + .17]) pot(S, f, s, .24, { plant: 'cone', tall: 1.2, r: .17 }); menus(S, f, [q.d[0].a - .17], 1.75); pool(S, '#ffd39a', .5);
    dress(S, f, q, { fas: ['#5a5f63', '#2a2d30', null, 3.12, 3.86], cor: '#33383c', tins: [2.7, 3], clay: [.2], drain: -.05 });
  }, .1, true],
  [H.wine, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.4 d1.05 w1', wall: '#5a1f2b', sign: '#eadcb8', frame: '#5a1f2b', pier: .28, cols: 2, sill: .5, room: CASES, base: '#3a121b' }); cornice(S, 3.97, '#5a1f2b', 'wood'); raised(S, f, L / 2, 3.52, .02, 'baskerville', 'Hanover Wine & Spirits', { h: .26, w: 5.5, col: '#5a1f2b' }); q.w.forEach(p => wares(S, 0, p, 'wine', .5)); G.tube(facing(f, (q.w[0].a + q.w[0].b) / 2, 1.95, S.glass + .1), [[-.6, -.14], [.6, -.14], [.6, .14], [-.6, .14]], { col: '#ff4b43', r: .012, closed: true }); glassText(S, 0, q.w[0], 1.95, .24, [['fjalla', 'OPEN', .5, .5, .62, .6, '#5ab4ff']], 1); pool(S);
    dress(S, f, q, { glow: [5.4, 1.1], fas: ['#eadcb8', '#5a1f2b', '#a8863e'], corbel: '#6d2a37', pan: ['#6d2a37', '#3a121b'], sill: .5, crate: ['0:.35', 3], clay: [2.66], drain: .05 });
  }, .1, true],
  [H.h369, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.6 w1', wall: '#dccfae', sign: '#2f4f6f', frame: '#2f4f6f', pier: .3, cols: 2, sill: .6, room: CASES, base: '#a39166' }); piers(S, f, between(q.P, 0, L), { col: '#e6dbbf', w: .22 }); cornice(S, 3.97, '#e6dbbf', 'bold'); raised(S, f, L / 2, 3.46, .02, 'pacifico', 'Cioccolato', { h: .34, w: 4.6, col: '#f8edcf', side: '#17283a' }); const v = S.awning(0, 0, 2.45, 3.0, .75, { col: '#2f4f6f', v: .24, scallop: .07, every: .28, s0: .15, s1: L - .15 }); wares(S, 0, q.w[0], 'books', .6); wares(S, 0, q.w[1], 'cans', .6); pool(S);
    dress(S, f, q, { fas: ['#2f4f6f', '#dccfae', null, 3.06, 3.68], pan: ['#e6dbbf', '#b3a47e'], sill: .6, bench: 0, tins: ['1:.25', 3], drain: -.05 });
  }, .1, true],
  [H.rina, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1.4 d1.05', wall: '#e0d5bc', sign: '#1f1e1d', frame: '#1f1e1d', pier: .3, cols: 2, sill: .7, base: '#2c2a28' }); raised(S, f, L / 2, 3.56, .02, 'kaushan', "Rina's", { h: .36, w: 3.4, col: '#f4efe2', side: '#8a8578', halo: '#ffd9b0' }); print(S, f, L / 2, 3.2, .03, 3.6, .2, [['josefin', 'PIZZERIA & CAFE', .5, .5, .64, .94, '#e8b04a', { track: .16 }]], { lit: .8 }); S.awning(0, 0, 2.42, 3.03, .8, { col: '#1f7a45', stripe: '#f4f1e8', every: .34, s0: .12, s1: L - .12 }); wares(S, 0, q.w[0], 'pizza', .7); print(S, f, (q.w[0].a + q.w[0].b) / 2, 1.62, S.glass + .085, 2.4, .36, [['fjalla', 'PIZZA & CUTLETS', .5, .5, .5, .9, '#fff']], { lit: .9 }); aboard(S, f, q.w[0].b - .8, .1, chalk('Cutlets')); pool(S, '#ffd39a', .5);
    dress(S, f, q, { fas: ['#1f1e1d', '#8a6a3a', null, 3.06, 3.88], cor: '#2c2a28', crate: ['0:.08', 2, TOMATO], tins: ['0:.3', 3], drain: -.05 });
  }, .1, true],
  [H.h375, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.1 w1.3', wall: '#51362a', sign: '#51362a', frame: '#e3c98e', pier: .36, cols: 2, sill: .65, base: '#34211a' }); piers(S, f, between(q.P, 0, L), { col: '#634435', w: .26 }); cornice(S, 3.97, '#634435', 'bold'); dentils(S, f, 3.72, '#e3c98e'); raised(S, f, L / 2, 3.42, .02, 'greatvibes', 'Osteria Siciliana', { h: .4, w: 6, col: '#f5dfa6', side: '#241510', halo: '#ffd39a' }); q.w.forEach(p => blooms(S, f, p.a, p.b, .62, .02, { kind: 'mixed', box: '#34211a' })); lantern(S, f, q.d[0].a - .18, 2.3, { d: .1, col: BRASS }); lantern(S, f, q.d[0].b + .18, 2.3, { d: .1, col: BRASS }); flag(S, f, L - .4, 4.0); pool(S);
    dress(S, f, q, { fas: ['#51362a', '#c0a468', null, 3.1, 3.66], clay: [2.9, 4.42], drain: .05 });
  }, .1, true],
]);

const stregaRow = k => row(k, [
  [H.strega, .36, (S, G, f) => {
    const e = S.F[1], o = { wall: '#141315', sign: '#0f0f11', frame: '#2c2b2e', pier: .3, head: 2.85, base: '#0c0c0d', reveal: '#0f0f11' }, q = shell(S, { ...o, i: 0, text: 'f1 d1.2 f1' }), r = shell(S, { ...o, i: 1, text: 'f1 f1', seed: 2 }); cornice(S, 3.97, '#2c2b2e', 'small');
    raised(S, f, f.L / 2, 3.58, .02, 'yellowtail', 'Strega', { h: .4, w: 3, col: '#e6e8ea', side: '#7d8286', depth: .08, halo: '#dfe8ff', power: .5 }); print(S, f, f.L / 2, 3.2, .03, 2.4, .17, [['josefin', 'BY NICK VARANO', .5, .5, .66, .94, '#c9ccd0', { track: .14 }]], { lit: .9 }); print(S, e, e.L / 2, 3.5, .03, 4.4, .3, [['josefin', 'WHERE IT ALL STARTED', .5, .5, .6, .96, '#e6e8ea', { track: .12 }]], { lit: .9 });
    S.awning(0, 1, 2.45, 3.05, .8, { col: '#17161a', v: .22, s0: .15, s1: e.L - .15 }); for (const s of [q.d[0].a - .15, q.d[0].b + .15]) { S.globe(f, s, 2.3, .08); pot(S, f, s, .24, { plant: 'cone', tall: 1.3, r: .16, col: '#8c9196' }); } bistro(S, e, 1.3, .52, {}); bistro(S, e, 3.7, .52, {}); pool(S, '#ffd9c0', .5); pool(S, '#ffd9c0', .4, 1);
    dress(S, f, q, { fas: ['#141416', '#5a5a60', null, 3.07, 3.86] }); dress(S, e, r, { fas: ['#141416', '#5a5a60', null, 3.14, 3.86], clay: [2.55], drain: -.08 });
  }, .1, true],
  [H.h385, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.05 w1', wall: '#e6c9a0', sign: '#7f8c4a', frame: '#fbf3dc', pier: .3, cols: 2, sill: .6, room: CASES, base: '#7f8c4a' }); panels(S, f, q.w, .06, .52, '#f0d8b4', '#cfae80'); cornice(S, 3.97, '#7f8c4a', 'wood'); raised(S, f, L / 2, 3.5, .02, 'leckerli', "Nonna's Kitchen", { h: .3, w: 5.4, col: '#fdf4da', side: '#444c24' }); S.awning(0, 0, 2.42, 3.02, .8, { col: '#fbf3dc', stripe: '#7f8c4a', every: .28, scallop: .07, s0: .12, s1: L - .12 }); wares(S, 0, q.w[0], 'cans', .6); pot(S, f, .3, .28, { col: '#c46a42' }); pool(S);
    dress(S, f, q, { fas: ['#7f8c4a', '#dcc294'], corbel: '#e4d6b0', bench: 1, tins: ['0:.45', 3], drain: -.05 });
  }, .1, true],
  [H.nando, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'f1 d1.2 f1', wall: '#0f0f10', sign: '#0b0b0c', frame: '#1c1c1e', pier: .36, head: 2.9, metal: true, base: '#0f0f10' }); board(S, f, .1, L - .1, 3.12, 4.0, '#0b0b0c', '#2a2a2c', { d: .08, lip: .02 }); raised(S, f, L / 2, 3.56, .11, 'greatvibes', 'Nando', { h: .56, w: 5, col: '#f0c45a', side: '#7a5a18', depth: .09, lit: 1, halo: '#ffcf70', power: .55 }); for (const s of between(q.P, 0, L)) S.globe(f, s, 2.4, .08, { ring: '#c9a75a' }); pot(S, f, .22, .26, { plant: 'ball', tall: 1.3 }); pot(S, f, L - .22, .26, { plant: 'ball', tall: 1.3 }); bistro(S, f, 2, .52, {}); bistro(S, f, 7.4, .52, {}); pool(S, '#ffd39a', .5);
    dress(S, f, q, { drain: -.04 });
  }, .1, true],
]);

const nicoRow = k => row(k, [
  [H.lucia, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.2 w1', wall: '#c9bfa8', fin: SURF.ASHLAR, sign: '#c9bfa8', signFin: SURF.ASHLAR, frame: '#5a1f26', pier: .6, cols: 2, sill: .75 }); cornice(S, 3.96, '#d6cdb8', 'bold'); raised(S, f, L / 2, 3.5, .02, 'norican', 'Lucia', { h: .46, w: 4, col: '#7a1f2a', side: '#3a0e14', depth: .08, lit: .8, halo: '#ffd9c0' }); print(S, f, L - 1.4, 3.42, .03, 1.7, .18, [['josefin', 'RISTORANTE', .5, .5, .66, .94, '#5a1f26', { track: .14 }]]); q.w.forEach(p => { S.awning(0, 0, 2.38, 3.05, .75, { col: '#7a1f2a', bow: 1, v: .22, s0: p.a - .12, s1: p.b + .12 }); blooms(S, f, p.a, p.b, .73, .02, { kind: 'red', box: '#5a1f26', hang: true }); }); lantern(S, f, q.d[0].a - .3, 2.35, { col: BRASS }); lantern(S, f, q.d[0].b + .3, 2.35, { col: BRASS }); menus(S, f, [q.d[0].b + .3], 1.5); flag(S, f, .4, 4.0); pool(S);
    dress(S, f, q, { glow: [4.4, 1.3], clay: [3.34, 5.1], drain: .1 });
  }, .1, true],
  [H.nico, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.15 w1', wall: '#3f3a38', fin: SURF.GRANITE, sign: '#1a191a', frame: '#e9e6de', pier: .4, cols: 2, sill: .6, reveal: '#2a2726' }); const v = S.awning(0, 0, 2.42, 3.1, .85, { col: '#131214', v: .3, s0: .12, s1: L - .12 }); valance(S, v, 'RISTORANTE . WINE BAR . LOUNGE', { font: 'josefin', y: 2.58, h: .13, col: '#f4f1ea', track: .1, w: 6 }); raised(S, f, L / 2, 3.58, .02, 'cinzel', 'NICO', { h: .44, w: 4, col: '#dfe3e6', side: '#7d8286', track: .24, depth: .08, halo: '#e6eeff' });
    if (S.near) { for (const p of q.w) for (const e of [0, 1]) for (let j = 0; j < 3; j++) { const s = e ? p.b - .16 - j * .1 : p.a + .06 + j * .1; S.box(s, s + .07, S.glass + .075, S.glass + .1 + j % 2 * .02, .68, 2.7, '#f1eee6', { f }); } for (const p of q.w) for (let s = p.a; s < p.b; s += .13) S.box(s, s + .016, -.05, -.034, .62, 1.05, IRON, { f, metal: true }); } q.w.forEach(p => S.mid && S.box(p.a, p.b, .04, .42, 0, .44, '#9a958c', { f, finish: SURF.ASHLAR })); lantern(S, f, q.d[0].a - .2, 2.2); lantern(S, f, q.d[0].b + .2, 2.2); pool(S);
    dress(S, f, q, { fas: ['#1a191a', '#6d7074', null, 3.2, 3.88], cor: '#4a4442', drain: -.05 });
  }, .22, true],
  [H.h421, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.1 w1 w1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#e0d2b0', frame: '#254a3a', pier: .5, cols: 2, sill: .7, room: SHELVES }); cornice(S, 3.96, '#254a3a', 'wood'); raised(S, f, L / 2, 3.52, .02, 'marcellus', 'Bottega del Libro', { h: .3, w: 6.4, col: '#254a3a' }); wares(S, 0, q.w[0], 'books', .7); wares(S, 0, q.w[2], 'books', .7); lamps(S, f, 4, 4.0, { reach: .45 }); aboard(S, f, q.d[0].b + .8, .1, chalk('Libri')); pool(S, '#ffd39a', .35);
    dress(S, f, q, { glow: [6.6, 1], fas: ['#e0d2b0', '#254a3a'], corbel: '#2f5a47', bench: 2, clay: [2.76], drain: .1 });
  }, .1, true],
]);

const jenRow = k => row(k, [
  [H.jen, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 w1 d1.2 w1 w1', wall: '#23343a', sign: '#23343a', frame: '#f0ece0', pier: .4, cols: 2, sill: .6, base: '#162226' }); panels(S, f, q.w, .06, .52, '#2c4148', '#1a282d'); cornice(S, 3.97, '#2c4148', 'wood'); raised(S, f, L / 2, 3.5, .02, 'playball', 'Table', { h: .44, w: 4, col: '#f6f0dc', side: '#101a1d', halo: '#ffe6b8' }); q.w.forEach((p, i) => i % 2 ? blooms(S, f, p.a, p.b, .58, .02, { kind: 'white', box: '#162226' }) : fairy(S, f, around(p))); lamps(S, f, 5, 4.0, { reach: .45, col: BRASS }); pot(S, f, q.d[0].a - .2, .26, { plant: 'cone' }); pot(S, f, q.d[0].b + .2, .26, { plant: 'cone' }); pool(S);
    dress(S, f, q, { fas: ['#23343a', '#8d7a52'], corbel: '#2c4148', tins: ['0:.3', 3], bench: 2, drain: -.05 });
  }, .1, true],
]);

const richmondRow = k => row(k, [
  [H.salumeria, .34, (S, G, f, L) => {
    const q = shell(S, { text: 'w1 d1.05 w1', wall: '#8d4a39', fin: SURF.BRICK, sign: '#dfe0dc', frame: '#d8dad6', pier: .34, cols: 2, sill: .6, room: CASES }); S.box(.2, L * .56, 0, .22, 3.12, 3.86, '#c9cbc8', { f }); G.board(facing(f, (.2 + L * .56) / 2, 3.49, .23), L * .56 - .28, .68, sheet([['playball', 'Salumeria Italiana', .5, .48, .4, .94, '#1f1e1d']], '#fbfaf4'), { lit: .95 }); S.box(L * .58, L - .2, 0, .22, 3.12, 3.86, '#c9cbc8', { f }); G.board(facing(f, (L * .58 + L - .2) / 2, 3.49, .23), L * .42 - .28, .68, sheet([['fjalla', 'ITALIAN', .5, .34, .3, .9, '#fff'], ['fjalla', 'SPECIALTY GROCER', .5, .72, .2, .9, '#fff']], '#1f7a45'), { lit: .95 }); q.w.forEach(p => wares(S, 0, p, 'cans', .6)); pool(S, '#f6fff0', .45); flag(S, f, .3, 4.0);
  }],
  [H.vinoteca, .36, (S, G, f, L) => {
    const q = shell(S, { text: 'f1 w1 d1.2 w1 f1', wall: '#a3222a', sign: '#a3222a', frame: '#7a161d', pier: .34, sill: .6, cols: 2, base: '#6d141a' }); cornice(S, 3.97, '#b82e36', 'wood'); print(S, f, 1.7, 3.5, .03, 2.8, .26, [['josefin', 'restaurant', .5, .5, .64, .94, '#fff', { track: .24 }]], { lit: .9 }); raised(S, f, L / 2, 3.5, .02, 'josefin', 'VINOTECA di MONICA', { h: .28, w: 4.8, col: '#fff', side: '#d8b4b4', track: .1 }); print(S, f, L - 1.6, 3.5, .03, 2.4, .26, [['josefin', 'wine bar', .5, .5, .64, .94, '#fff', { track: .24 }]], { lit: .9 });
    if (S.mid) for (let j = 0, n = 26; j < n; j++) { const s = .3 + (L - .6) * j / (n - 1), y = 3.08 - Math.abs(Math.sin(j / (n - 1) * Math.PI * 4)) * .14; G.shape(facing(f, s, y, .12), [[-.12, 0], [0, -.24], [.12, 0]], ['#1f7a45', '#f4f1e8', '#f2c21f'][j % 3], .4); } for (const p of q.w) if (p.t === 'w') blooms(S, f, p.a, p.b, .58, .02, { kind: 'white', box: '#7a161d' }); bistro(S, f, 1.6, .55, {}); bistro(S, f, L - 1.6, .55, {}); menus(S, f, [q.d[0].a - .17]); pool(S);
  }],
  [H.aqua, .36, (S, G, f) => {
    const e = S.F[4], o = { wall: '#8d4a39', fin: SURF.BRICK, sign: '#17161a', frame: '#17161a', pier: .42, cols: 2, sill: .75, head: 2.8 }, q = shell(S, { ...o, i: 0, text: 'w1 w1 d1.1' }), r = shell(S, { ...o, i: 4, text: 'd1.1 w1 w1', seed: 2 }); for (const i of [1, 2, 3]) { S.skin(i, 0, 3.05, [], '#8d4a39', { finish: SURF.BRICK }); S.skin(i, 3.05, 3.95, [], '#17161a', { finish: SURF.PAINT }); } raised(S, f, f.L / 2, 3.5, .02, 'marcellus', 'AQUA PAZZA', { h: .34, w: 5.6, col: '#dfe3e6', side: '#7d8286', track: .1, halo: '#d8f0ff' }); raised(S, e, e.L / 2, 3.5, .02, 'marcellus', 'AQUA PAZZA', { h: .34, w: 5.4, col: '#dfe3e6', side: '#7d8286', track: .1 }); S.awning(0, 4, 2.42, 3.05, .85, { col: '#8fc4dc', stripe: '#f7f9f9', every: .34, v: .24, s0: .15, s1: e.L - .15 }); [[f, q.w], [e, r.w]].forEach(([w, P]) => P.forEach(p => blooms(S, w, p.a, p.b, .73, .02, { kind: 'white', box: '#17161a' }))); bistro(S, f, 1.4, .55, {}); pool(S, '#e0f2ff', .4); pool(S, '#e0f2ff', .4, 4);
  }],
]);

const polcariCorner = k => row(k, [[H.polcari, .34, (S, G) => {
  const f = S.F[0], c1 = S.F[1], e = S.F[2], TEAL = '#1f6d6a', o = { wall: TEAL, sign: TEAL, frame: '#0f4543', pier: .26, sill: .6, cols: 2, room: CASES, base: '#0f4543' }, q = shell(S, { ...o, i: 0, text: 'w1 w1' }), r = shell(S, { ...o, i: 2, text: 'w1 w1', seed: 1 }); shell(S, { ...o, i: 1, text: 'd1.1', pier: .3 }); cornice(S, 3.97, '#0f4543', 'wood');
  for (const [w, t] of [[f, "POLCARI'S COFFEE"], [e, "POLCARI'S COFFEE"]]) { const z = board(S, w, .25, w.L - .25, 3.2, 3.86, '#f6f4ec', '#c8202c', { d: .08, lip: .03 }); raised(S, w, w.L / 2, 3.53, z, 'fjalla', t, { h: .3, w: w.L - 1, col: '#c8202c', depth: .03 }); } { const z = board(S, c1, .15, c1.L - .15, 3.2, 3.86, '#f6f4ec', '#c8202c', { d: .08, lip: .03 }); raised(S, c1, c1.L / 2, 3.53, z, 'fjalla', 'COFFEE', { h: .24, w: c1.L - .6, col: '#1f1e1d', depth: .03 }); }
  S.awning(0, 2, 2.5, 3.08, .75, { col: '#a7abad', stripe: '#989da0', every: .16, v: .14, s0: .1, s1: e.L - .1 }); [[0, q.w], [2, r.w]].forEach(([i, P]) => P.forEach(p => wares(S, i, p, 'cans', .6))); if (S.mid) for (const s of [.8, 1.6, 4]) { const p = f.at(s, .3); k.cyl(...p, .2, .22, 0, .42, '#b89464', { seg: 9 }); k.dome(...p, .2, .42, .1, ['#4a2c1a', '#6d4a2a', '#e6dcc0'][s * 5 % 3 | 0], { seg: 9, rings: 3 }); } pool(S); pool(S, '#ffd39a', .35, 2);
}]]);

const giorgio = k => row(k, [[H.giorgio, .36, (S, G, f, L) => {
  const q = shell(S, { text: 'w1 d1.7 w1', wall: '#6a3f24', sign: '#5a341d', frame: '#3a2212', pier: .4, cols: 3, sill: .75, base: '#3a2212' }); panels(S, f, q.w, .06, .66, '#7d4d2e', '#4a2c18'); piers(S, f, between(q.P, 0, L), { col: '#7d4d2e', w: .3, d: .12 }); cornice(S, 3.97, '#7d4d2e', 'bold'); dentils(S, f, 3.72, '#8f5b38');
  const v = S.awning(0, 0, 2.45, 3.55, .9, { col: '#17161a', v: .34, s0: .15, s1: L - .15 }); valance(S, v, "LA FAMIGLIA GIORGIO'S", { font: 'cinzel', y: 2.64, h: .19, col: GOLD, track: .06, w: 6.4, lit: .7 }); if (S.mid) for (const s of [1.2, L - 1.2]) { const p = f.at(s, .5); k.cyl(...p, .12, .2, 2.05, 2.25, '#3a2212', { seg: 8 }); k.dome(...p, .3, 2.12, .26, LEAF[1], { seg: 8, rings: 4, finish: SURF.SHRUB }); beam(k, xyz(f, s, .5, 2.2), xyz(f, s, .5, 2.6), .015, IRON, {}); }
  lantern(S, f, q.d[0].a - .2, 2.2, { d: .12, col: BRASS }); lantern(S, f, q.d[0].b + .2, 2.2, { d: .12, col: BRASS }); menus(S, f, [q.d[0].a - .2], 1.5, .16); flag(S, f, .5, 4.0); pool(S);
}]]);

export const NORTH = { panzaRow: ['Hanover Street: Panza', panzaRow, ['panza', 'h332', 'h334', 'h336']], sageRow: ['Hanover Street: Little Sage', sageRow, ['seven', 'h342', 'h350', 'sage']], mallRow: ['Hanover Street: by the Revere Mall', mallRow, ['h354', 'h358', 'h364']], tableRow: ['Hanover Street: Table Caffe', tableRow, ['table', 'h400', 'h406', 'belmonte', 'h412']], rinaRow: ["Hanover Street: Bencotto to Rina's", rinaRow, ['bencotto', 'wine', 'h369', 'rina', 'h375']], stregaRow: ['Hanover Street: Strega and Nando', stregaRow, ['strega', 'h385', 'nando']], nicoRow: ['Hanover Street: Lucia and Nico', nicoRow, ['lucia', 'nico', 'h421']], jenRow: ['Hanover Street: Table', jenRow, ['jen']], richmondRow: ['Richmond Street', richmondRow, ['salumeria', 'vinoteca', 'aqua']], polcariCorner: ["Polcari's Coffee", polcariCorner, ['polcari']], giorgio: ["La Famiglia Giorgio's", giorgio, ['giorgio']] };
