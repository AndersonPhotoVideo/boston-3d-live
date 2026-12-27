import { WALLS } from './northend-data.js';
import { Shop, paint, facing, along, shift, beam, front, xyz, SURF, CAFE, CASES, rect, rim, menu, smooth } from './northend-parts.js';

// Five more North End fronts (see northend-shops.js): Galleria Umberto, Giacomo's, Cantina Italiana, Neptune Oyster, Monica's Trattoria.

// ============================================================ Galleria Umberto: brick and grey stone piers, the plain white Rosticceria sign over the door
export function umberto(k) {
  const S = new Shop(k, WALLS.umberto, .24), f = S.f, G = S.signs, L = S.L, w = [[1.0, 2.35, .95, 3.15], [5.35, 6.7, .95, 3.15]], door = [3.15, 4.65, 0, 2.35], grey = '#a59d8f'; S.worn = true;
  S.skin(0, 0, 3.3, [...w, door], '#8e4636', { finish: SURF.BRICK }); S.skin(0, 3.3, 4.0, [], grey, { finish: SURF.CONCRETE });
  for (const s of [.35, 2.75, 5.0, L - .4]) {
    S.box(s - .17, s + .17, 0, .1, 0, 2.9, grey); S.box(s - .23, s + .23, 0, .15, 0, .28, grey);
    if (S.mid) { S.box(s - .23, s + .23, 0, .15, 2.35, 2.45, grey); S.box(s - .3, s + .3, 0, .13, 2.9, 3.3, grey); }
  }
  k.sweep([f.a, f.b], 4.0, [[0, -.1], [.12, -.06], [.16, .08], [0, .08]], '#8e4636', { closed: false });
  w.forEach((o, i) => { S.window(0, o, { frame: '#1d1b1a', theme: CAFE[i + 1], bar: 2.15, w: .09 }); if (S.mid) S.box(o[0] - .08, o[1] + .08, 0, .05, o[2] - .12, o[2], '#7d3d2f'); });
  S.door(0, door, { frame: '#1d1b1a', theme: CAFE[0], leaves: 2, h: 1.95 });
  S.box(door[0], door[1], -.22, .02, 1.98, 2.35, '#a33e22'); if (S.near) for (let y = 2.02; y < 2.34; y += .08) S.box(door[0], door[1], .02, .035, y, y + .03, '#3a2a26');       // the rolled-up shutter
  S.box(3.0, 4.8, .0, .16, 2.38, 3.6, '#b9b6ae');
  G.board(facing(f, 3.9, 2.99, .165), 1.78, 1.2, (c, W, H) => {
    rect(c, 0, 0, W, H, '#f3f2ec'); rim(c, W, H, '#c9b98c', W * .015, W * .008); paint(c, 'fira', 'Galleria Umberto', W / 2, H * .17, H * .115, W * .88, '#4b5567'); paint(c, 'fira', 'ROSTICCERIA', W / 2, H * .39, H * .13, W * .84, '#39435a', { line: '#39435a', lw: H * .016 });
    rect(c, W * .26, H * .56, W * .48, H * .3, '#d2402c'); c.strokeStyle = '#f6ece0'; c.lineWidth = H * .035; c.beginPath(); c.moveTo(W * .28, H * .78); c.bezierCurveTo(W * .42, H * .64, W * .56, H * .88, W * .72, H * .68); c.stroke();
    paint(c, 'fira', '289', W / 2, H * .925, H * .06, W * .2, '#3a3a3a');
  }, { lit: .55 });
  if (S.near) G.board(facing(f, 1.45, 1.35, -.1), .5, .62, menu, { lit: .4 });
  G.pool(f, L / 2, 1.1, 6, 3, '#ffd9a0', .35);
  S.done();
}

// ============================================================ Giacomo's: dark green board with raised gold letters and a scallop shell, black canopy with lamps over the big window
export function giacomos(k) {
  const S = new Shop(k, WALLS.giacomos, .28, .1), f = S.f, G = S.signs, L = S.L, black = '#1b1f1f'; S.worn = true;
  const w = [[.3, 1.85, .5, 2.75], [2.05, 3.65, .5, 2.75]], door = [3.95, 4.95, 0, 2.75], side = [5.5, 6.3, 0, 2.5];
  S.skin(0, 0, 2.95, [...w, door, side], black, { finish: SURF.PAINT }); S.skin(0, 2.95, 3.95, [], '#6f7672', { finish: SURF.GRANITE });
  w.forEach((o, i) => S.window(0, o, { frame: black, theme: CAFE[i + 3], cols: 2, bar: 2.15, w: .08 })); S.door(0, door, { frame: black, theme: CAFE[0] }); S.door(0, side, { frame: '#7d6233', theme: CAFE[1], h: 2.1, solid: '#8a6d3a' });
  if (S.mid) for (let y = 0; y < 14; y++) S.box(5.06 + (y % 3) * .02, 5.42 - (y % 2) * .03, 0, .06 + (y * 7 % 3) * .025, y * .2, y * .2 + .18, ['#8b8a84', '#6f6d68', '#a09b90'][y % 3], { finish: SURF.GRANITE });       // the rough stone pier by the door
  S.box(.12, L - .12, 0, .14, 3.02, 3.82, '#a98638'); S.box(.17, L - .17, .14, .17, 3.07, 3.77, '#15291f');
  const gold = { depth: .035, col: '#e8c566', side: '#8f6c22', lit: .85 };
  G.words(facing(f, 1.65, 3.42, .172), 'playball', "Giacomo's", { h: .34, w: 2.2, ...gold }); G.words(facing(f, 4.85, 3.42, .172), 'playball', 'Ristorante', { h: .34, w: 2.3, ...gold });
                                                              // the shell: ribs fanned out from the hinge
  for (let i = 0; i < 11; i++) { const t = (i / 10 - .5) * 2.1, r = .64 - Math.abs(t) * .1, p = (a, l) => [Math.sin(a) * l, Math.cos(a) * l]; G.shape(facing(f, 3.2, 3.12, .2 + (i % 2) * .02), [[0, 0], p(t + .115, r), p(t, r + .05), p(t - .115, r)], i % 2 ? '#c79a35' : '#f0d078', .7); }
  G.halo(facing(f, L / 2, 3.45, .6), L * 1.1, 1.9, '#ffc870', .38);
  // upstairs: one broad dark window with boxes of greenery, under the black canopy
  const y0 = 4.2, y1 = 6.75, frame = '#17191a'; S.box(.55, 5.95, -S.D, -.12, y0, y1, frame);
  for (const [a, b] of [[.7, 3.15], [3.35, 5.8]]) {
    k.poly([xyz(f, a, -.11, y0 + .15), xyz(f, b, -.11, y0 + .15), xyz(f, b, -.11, y1 - .12), xyz(f, a, -.11, y1 - .12)], '#2c3a40', SURF.WINDOW, [f.n[0], 0, f.n[1]]);
    if (S.mid) for (let q = 1; q < 4; q++) S.box(a + (b - a) * q / 4 - .03, a + (b - a) * q / 4 + .03, -.11, -.07, y0 + .15, y1 - .12, frame);
  }
  if (S.mid) for (const a of [.75, 2.0, 3.4, 4.65]) { S.box(a, a + 1.1, -.1, .16, 4.2, 4.45, '#241f1b'); for (let q = 0; S.near && q < 6; q++) k.dome(...f.at(a + .12 + q * .17, .03 + (q % 2) * .06), .13, 4.4, .2 + (q * 5 % 4) * .04, ['#4c6b3a', '#3c5a31', '#6d8450'][q % 3], { seg: 7, rings: 3, finish: SURF.SHRUB }); }
  S.box(.25, L - .25, -S.D, 1.05, 6.95, 7.65, '#141517');
  G.board(facing(f, L / 2, 7.3, 1.056), 1.1, .56, (x, W, H) => {
    x.strokeStyle = '#e9e6dc'; x.lineWidth = H * .03;
    for (let i = 0; i < 7; i++) { const t = (i / 6 - .5) * 1.9; x.beginPath(); x.moveTo(W / 2, H * .5); x.lineTo(W / 2 + Math.sin(t) * H * .34, H * .5 - Math.cos(t) * H * .4); x.stroke(); }
    paint(x, 'playball', "Giacomo's", W / 2, H * .68, H * .22, W * .9, '#e9e6dc');
  }, { lit: .5 });
  for (const s of [1.4, L / 2, L - 1.4]) { const q = xyz(f, s, .55, 6.93); G.bulb(...q, .07); G.halo(facing(f, s, 6.5, .1), 1.5, 1.4, '#ffb45e', .5); }
  G.pool(f, L / 2, 1.1, L * 1.1, 3.2, '#ffc98a', .45);
  S.done();
}

// ============================================================ Cantina Italiana: the tall neon sign with its Chianti bottle and wine glass
const FLASK = smooth([[-1.0, 0], [-.95, .3], [-.65, .44], [-.25, .4], [.1, .2], [.45, .1], [.95, .09], [.97, -.09], [.45, -.1], [.1, -.2], [-.25, -.4], [-.65, -.44], [-.95, -.3]], 3).reverse();
const GLASS = [[-.17, -.5], [.17, -.5], [.04, -.42], [.04, -.06], [.2, .12], [.26, .52], [-.26, .52], [-.2, .12], [-.04, -.06], [-.04, -.42]];
export function cantina(k) {
  const S = new Shop(k, WALLS.cantina, .28, .1), f = S.f, G = S.signs, L = S.L, wood = '#33231c', iron = '#4a201c', black = '#1c1b1b'; S.worn = true;
  const w = [[.5, 2.6, .7, 2.7], [4.4, 6.5, .7, 2.7], [6.9, 9.0, .7, 2.7]], door = [2.95, 4.05, 0, 2.7];
  S.skin(0, 0, 3.1, [...w, door], '#5a4032', { finish: SURF.PAINT }); S.skin(0, 3.1, 3.9, [], '#3c2a22', { finish: SURF.PAINT });
  w.forEach((o, i) => S.window(0, o, { frame: wood, theme: CAFE[i + 1], cols: 3, bar: 2.2 })); S.door(0, door, { frame: wood, theme: CAFE[4], solid: '#4a2f22' });
  const val = S.awning(0, 0, 2.35, 3.65, 1.25, { col: '#2e1a18', v: .3, s0: 1.55, s1: L - .15, under: '#1c1110' })[0];
  G.board(facing(val, val.L / 2, 2.5, .02), 4.4, .24, (c, W, H) => paint(c, 'baskerville', 'CANTINA ITALIANA', W / 2, H / 2, H * .62, W * .96, '#e9d9ac', { track: .08 }), { lit: .5 });
  // the sign hangs at the left end: a tall dark column of letters, an open frame beyond it, the name box at its foot
  const s = .75, th = .3, box = (d0, d1, y0, y1, c = iron) => S.box(s - th / 2, s + th / 2, d0, d1, y0, y1, c);
  box(.42, 1.1, 5.75, 10.5); box(.42, 2.45, 4.95, 5.75); box(.62, 2.2, 4.25, 4.95, '#3c1a17'); box(2.0, 2.12, 5.75, 10.5);
  for (const y of [6.95, 7.8, 8.7, 9.6]) box(1.1, 2.0, y, y + .09);
  for (const y of [5.3, 7.4, 9.5]) beam(k, xyz(f, s, -S.D, y), xyz(f, s, .42, y), .06, black, { metal: true });
  if (S.mid) for (const d of [.8, 1.9]) beam(k, xyz(f, s, -S.D, 12.1), xyz(f, s, d, 10.6), .02, black, { metal: true });
  for (const dir of [1, -1]) {
    const p = (y, d, e = .006) => along(f, s + dir * (th / 2 + e), y, d, dir), red = { col: '#e2554e', lit: .85 }, m = dir > 0 ? -1 : 1;     // m turns "out from the wall" into the reader's right
    const neon = (q, font, t, o, r, col = '#ffffff', paintCol = red) => { G.words(q, font, t, { ...o, depth: .03, ...paintCol }); G.outline(q, font, t, { ...o, d: .06, r, col }); };
    const turn = P => m > 0 ? P : P.map(([u, v]) => [-u, v]).reverse();
    [...'CANTINA'].forEach((ch, i) => neon(p(10.1 - i * .63, .76), 'fjalla', ch, { h: .42, w: .5, skew: .22 }, .015));
    neon(p(5.35, 1.43), 'fjalla', 'ITALIANA', { h: .44, w: 1.8, skew: .18, track: .04 }, .014);
    neon(p(4.6, 1.41), 'sacramento', 'Restaurant', { h: .34, w: 1.4 }, .012, '#62ff9d', { col: '#3fae6c', lit: .7 });
    // the flask lies along the top, its neck toward the street
    const b = p(10.95, 1.35, .02), pts = turn(FLASK.map(([u, v]) => [u * 1.05, v * 1.05]));
    G.shape(b, pts, '#c9b98a', .45); G.shape(b, pts.filter(q => q[0] * m > .12), '#a8423a', .5, .006); G.tube(b, pts, { d: .04, r: .016, col: '#fff3dc', closed: true });
    const edge = u => .46 * Math.sqrt(Math.max(0, 1 - ((u + .55) / .52) ** 2));
    for (let i = -2; i <= 2; i++) for (const z of [-1, 1]) { const u = -.55 + i * .17, a = u - .14 * z, c = u + .14 * z; G.tube(b, [[a * m, -edge(a)], [c * m, edge(c)]], { d: .03, r: .009, col: '#ff7a5c' }); }
    const g = p(6.35, 2.06, .03); G.shape(g, turn(GLASS), '#2f6a4a', .45); G.tube(g, GLASS, { d: .03, r: .014, col: '#4dff96', closed: true }); G.shape(g, [[0, .03], [.12, .12], [.18, .36], [-.18, .36], [-.12, .12]], '#d63a3a', .9, .012);
    G.halo(p(8.2, .76, .35), 2.6, 6.4, '#ffd9d4', .42); G.halo(p(5.1, 1.43, .35), 3.6, 2.2, '#d9ffe4', .4); G.halo(p(10.95, 1.35, .35), 3.4, 1.9, '#ff9a6a', .35);
  }
  // the menu board on the pavement, close to the wall
  if (S.mid) for (const dir of [1, -1]) {
    const a = L - .75; S.box(a + dir * .16 - .02, a + dir * .16 + .02, .12, .72, 0, 1.12, '#2a1a12');
    G.board(along(f, a + dir * .19, .6, .42, dir), .52, .9, (c, W, H) => { rect(c, 0, 0, W, H, '#1c211f'); paint(c, 'baskerville', 'CANTINA', W / 2, H * .12, H * .05, W * .8, '#efe6d0'); for (let i = 0; i < 7; i++) rect(c, W * (.2 + (i % 2) * .06), H * (.26 + i * .09), W * (.6 - (i % 3) * .1), H * .018, '#cfc7b2'); }, { lit: .3 });
  }
  G.pool(f, L / 2, 1.2, L * 1.1, 3.4, '#ffd3a0', .42); G.pool(f, s, 1.6, 5, 5, '#ffc9c9', .3);
  S.done();
}

// ============================================================ Neptune Oyster: the navy awning, globe lamps, the oyster window with its lemons
export function neptune(k) {
  const S = new Shop(k, WALLS.neptune, .3, .1), f = S.f, G = S.signs, L = S.L, dark = '#2a211d', win = [2.45, 5.95, .75, 2.65], door = [.75, 2.0, 0, 2.65], pale = '#efe9d8', white = '#f3f4f6';
  S.skin(0, 0, 2.85, [win, door], dark, { finish: SURF.PAINT, s0: .3, s1: 6.3 }); for (const [a, b] of [[0, .3], [6.3, L]]) S.box(a, b, -S.D, .04, 0, 3.8, '#d9d6cf', { finish: SURF.PAINT });
  S.box(.3, 6.3, -S.D, -.02, 2.85, 3.8, '#3a302b');
  S.window(0, win, { frame: dark, theme: CASES[0], w: .08 }); S.door(0, door, { frame: dark, theme: CAFE[4], h: 2.1 });
  G.board(facing(f, 1.37, 2.38, -.16), .55, .2, (c, W, H) => { rect(c, 0, 0, W, H, '#14100e'); rim(c, W, H, '#b79a5a', H * .06, H * .06); paint(c, 'marcellus', '63', W / 2, H / 2, H * .52, W * .6, '#d9bd78'); }, { lit: .6 });
  const g0 = xyz(f, 1.37, .25, 2.5); k.cyl(g0[0], g0[2], .012, .012, 2.6, 2.9, '#1b1b1c', { seg: 5, metal: true }); G.bulb(...g0, .12); G.halo(facing(f, 1.37, 2.45, .4), 1.6, 1.6, '#ffe2ae', .6);
  // the name on the glass: an arc of letters under a trident, as painted on the real pane
  G.board(facing(f, 4.15, 1.85, -.2), 2.6, 1.35, (c, W, H) => {
    c.strokeStyle = pale; c.lineWidth = H * .016; c.beginPath(); c.arc(W / 2, H * .17, H * .14, 0, 7); c.stroke();
    for (const q of [-.05, 0, .05]) rect(c, W / 2 + q * H - H * .006, H * .07, H * .012, q ? H * .09 : H * .2, pale); rect(c, W / 2 - H * .056, H * .155, H * .112, H * .012, pale);
    [...'NEPTUNE'].forEach((ch, i) => { const a = (i - 3) * .2; c.save(); c.translate(W / 2 + Math.sin(a) * H * 1.25, H * 1.78 - Math.cos(a) * H * 1.25); c.rotate(a); paint(c, 'marcellus', ch, 0, 0, H * .2, W * .2, pale, { line: '#1a120d', lw: H * .03 }); c.restore(); });
    paint(c, 'marcellus', 'OYSTER', W / 2, H * .86, H * .12, W * .46, pale, { track: .12, line: '#1a120d', lw: H * .022 });
  }, { lit: .7 });
  if (S.near) {                                                                                    // the raw bar: ice, oysters and a row of lemons along the sill
    S.box(win[0] + .1, win[1] - .1, -.27, -.07, .81, .95, '#cfd6d8');
    for (let i = 0; i < 24; i++) { const q = f.at(win[0] + .22 + i * .132, -.11); k.dome(...q, .05, .95, .075, '#f0c53a', { seg: 8, rings: 3 }); if (i % 2) k.dome(...f.at(win[0] + .2 + i * .132, -.2), .07, .95, .04, '#8d8a80', { seg: 8, rings: 3 }); }
  }
  const val = S.awning(0, 0, 2.6, 3.72, 1.05, { col: '#2b3876', v: .4, s0: .2, s1: 6.4, bow: 1, under: '#1a2148' })[0];
  G.board(facing(val, val.L / 2, 2.8, .02), 6.0, .36, (c, W, H) => {
    paint(c, 'marcellus', 'NEPTUNE OYSTER', W / 2, H * .5, H * .62, W * .58, white, { line: white, lw: H * .035, track: .05 }); paint(c, 'fira', 'WINE', W * .075, H * .5, H * .36, W * .12, white); paint(c, 'fira', 'BAR', W * .935, H * .5, H * .36, W * .1, white);
    for (const x of [.165, .85]) { c.strokeStyle = white; c.lineWidth = H * .04; c.beginPath(); c.arc(W * x, H * .5, H * .12, 0, 7); c.stroke(); rect(c, W * x - H * .03, H * .47, H * .06, H * .06, white); }
  }, { lit: .55 });
  G.pool(f, L / 2, 1.1, 6.5, 3.2, '#ffd9a0', .45);
  S.done();
}

// ============================================================ Monica's Trattoria: black front, the bowed board with tall pale letters
export function monicas(k) {
  const S = new Shop(k, WALLS.monicas, .3, .1), f = S.f, G = S.signs, L = S.L, black = '#17181a';
  const w = [[.35, 1.95, .5, 2.95], [2.3, 3.75, .5, 2.95], [5.3, 6.75, .5, 2.95], [7.1, 8.7, .5, 2.95]], door = [4.0, 5.05, 0, 2.95];
  S.skin(0, 0, 3.1, [...w, door], black, { finish: SURF.PAINT }); S.skin(0, 3.1, 3.95, [], '#25201f', { finish: SURF.BRICK });
  if (S.mid) for (const s of [.17, 2.12, 3.87, 5.17, 6.92, 8.88]) { S.box(s - .12, s + .12, 0, .08, 0, 3.1, '#1d1f21'); for (const y of [0, 2.92]) S.box(s - .16, s + .16, 0, .13, y, y + .18, '#26282a'); }
  w.forEach((o, i) => S.window(0, o, { frame: black, theme: CAFE[i], cols: i % 3 ? 1 : 2, bar: 2.25, w: .07 })); S.door(0, door, { frame: black, theme: CAFE[4], h: 2.2, handle: '#b5b7b8' });
  // the board bows out over the door, one letter after another round its curve
  const n = k.lod ? 8 : 16, a = .55, b = L - .55, bow = s => .16 + .5 * Math.sin((s - a) / (b - a) * Math.PI), pts = Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n).map(s => f.at(s, bow(s))), back = [f.at(b, 0), f.at(a, 0)];
  k.prism([...pts, ...back], 3.15, 3.88, '#2a2d30', '#222427'); k.cap([...pts, ...back], 3.15, '#141516', 0, true);
  const word = [..."MONICA'S TRATTORIA"], gaps = word.map(c => ({ M: 1.35, "'": .5, I: .55, ' ': .8, S: .9, N: 1.1 })[c] || 1), unit = 7 / gaps.reduce((p, c) => p + c, 0);
  let x = L / 2 - 3.5;
  word.forEach((ch, i) => {
    const s = x + gaps[i] * unit / 2; x += gaps[i] * unit; if (ch === ' ') return;
    const t = front(f.at(s - .1, bow(s - .1)), f.at(s + .1, bow(s + .1))); G.words(facing(t, t.L / 2, 3.51, .03), 'josefin', ch, { h: .46, w: .4, depth: .05, col: '#f5e6cc', side: '#c9a878', lit: 1, sideLit: .8 });
  });
  G.halo(facing(f, L / 2, 3.5, .95), 8.4, 1.8, '#ffdca8', .45);
  for (const s of [3.87, 5.17]) if (S.near) G.board(facing(f, s, 1.6, .09), .2, .5, menu, { lit: .5 });
  if (S.mid) for (const s of [.5, 8.55]) { const c = f.at(s, .36); k.cyl(...c, .17, .21, 0, .38, '#202123', { seg: 10 }); k.cyl(...c, .26, .04, .38, 1.25, '#3f5f35', { seg: 9, finish: SURF.SHRUB }); }       // clipped bushes in black pots
  G.pool(f, L / 2, 1.1, L, 3.2, '#ffd39a', .45);
  S.done();
}
