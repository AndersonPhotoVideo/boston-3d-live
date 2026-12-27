import { WALLS } from './northend-data.js';
import { Shop, paint, facing, along, shift, beam, front, xyz, SURF, CAFE, CASES, rect, rim, menu, smooth } from './northend-parts.js';
import { cantina, neptune, monicas, giacomos, umberto } from './northend-shops2.js';
import { bench, clay, drain, tins } from './worn.js';

// The North End's best-known shops and restaurants, built onto the buildings the map already has (`bare`: no building is replaced).
// Each front is a real shopfront: cladding with openings, recessed windows and doors, awnings, raised letters, neon tubes, projecting signs.
//   Mike's Pastry, 300 Hanover St             Caffe Vittoria and Stanza dei Sigari, 290-296 Hanover St
//   Modern Pastry, 257-263 Hanover St         Galleria Umberto, 289 Hanover St
//   Giacomo's, 355 Hanover St                 Cantina Italiana, 346 Hanover St
//   Neptune Oyster, 63 Salem St               Monica's Trattoria, 67 Prince St
//   Bova's Bakery, 134 Salem St               Regina Pizzeria, 11 1/2 Thacher St
// Walls: northend-data.js. Building blocks: northend-parts.js. The last five fronts: northend-shops2.js.
// Photographs, authors and licences: _review/northend-shops/SOURCES.txt.
// Heights are metres above the pavement. The plain facade's first upstairs windows have their sills at 4.23, so cladding stays under that.

const GOLD = '#e0b64a';
const loop = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
// A projecting box sign with both its faces: s along the wall, from d0 to d1 out, y0 to y1.
function blade(S, f, s, d0, d1, y0, y1, t, colour, draw, { lit = .5, edge = .02, halo = null } = {}) {
  S.box(s - t / 2, s + t / 2, d0, d1, y0, y1, colour, { f });
  for (const dir of [1, -1]) {
    const p = along(f, s + dir * (t / 2 + .006), (y0 + y1) / 2, (d0 + d1) / 2, dir);
    S.signs.board(p, d1 - d0 - edge * 2, y1 - y0 - edge * 2, draw, { lit });
    if (halo) S.signs.halo(shift(p, 0, 0, .2), (d1 - d0) * 1.9, (y1 - y0) * 1.5, halo, .35);
  }
}

// ============================================================ Mike's Pastry: pink stucco, red granite, the big yellow script on its V-shaped board
function mikes(k) {
  const S = new Shop(k, WALLS.mikes, .32), f = S.f, G = S.signs, L = S.L, bays = [[.5, 1.95], [2.6, 4.05], [7.1, 8.5], [9.1, 10.5]], door = [4.75, 6.5, 0, 2.75]; S.worn = true;
  const ops = [...bays.map(b => [...b, .5, 3.0]), door];
  S.skin(0, 0, 3.12, ops, '#9c6257', { finish: SURF.GRANITE });                             // polished red granite up to the window heads
  S.skin(0, 3.12, 5.3, [], '#b98f87', { finish: SURF.CONCRETE });                            // pink stucco with a pale metal coping
  S.box(-.06, L + .06, -.36, .07, 5.3, 5.42, '#d9d3cc');
  bays.forEach((b, i) => S.window(0, [...b, .5, 3.0], { frame: '#e9e7e2', theme: CASES[i], bar: 2.45, w: .07 }));
  S.door(0, door, { frame: '#6b3a22', leaves: 2, theme: CASES[1], h: 2.3, solid: '#5a2f1b' });
  for (const s of [.22, 2.28, 4.4, 6.8, 8.8, 10.77]) S.globe(f, s, 2.82, .13);
  // the board: two faces meeting in a blunt ridge over the door
  const y0 = 3.5, y1 = 4.78, pts = [[.35, .12], [L / 2, .95], [L - .35, .12]].map(([s, d]) => f.at(s, d)), wall = [f.at(L - .35, 0), f.at(.35, 0)];
  k.prism([...pts, ...wall], y0, y1, '#2a2827', '#2a2827'); k.cap([...pts, ...wall], y0, '#1b1a19', 0, true);
  for (let i = 0; i < 2; i++) {
    const b = front(pts[i], pts[i + 1]), p = facing(b, b.L / 2, (y0 + y1) / 2, .02);
    G.words(p, 'norican', "Mike's Pastry", { h: .68, w: b.L * .93, depth: .12, col: '#ffc726', side: '#c98a12', lit: 1 });
    G.halo(shift(p, 0, 0, .3), b.L * 1.15, 2.6, '#ffb52e', .5);
    if (S.mid) for (let q = 0; q < 4; q++) { const s = b.L * (q + .5) / 4, c = xyz(b, s, .16, y0 - .12); S.box(s - .09, s + .09, .02, .26, y0 - .17, y0 - .03, '#d8d4ca', { f: b }); G.bulb(c[0], y0 - .18, c[2], .05); }
  }
  // the yellow boards inside the window right of the door, and trays of pastry behind the panes
  if (S.near) for (const [t, q] of [['COFFEE', 7.45], ['PASTRY', 8.15]]) G.board(facing(f, q, 2.2, -S.D + .12), .6, .2, (c, W, H) => { rect(c, 0, 0, W, H, '#e6c93f'); paint(c, 'fira', t, W / 2, H / 2, H * .5, W * .86, '#2c2015'); }, { lit: .5 });
  if (S.near) for (const [a, b] of bays) for (let y = 0; y < 3; y++) {
    S.box(a + .1, b - .1, -.27, -.1, .72 + y * .42, .75 + y * .42, '#cfcac0', { metal: true });
    for (let q = 0; q < 6; q++) S.box(a + .2 + q * (b - a - .5) / 5, a + .33 + q * (b - a - .5) / 5, -.24, -.13, .75 + y * .42, .84 + y * .42, ['#c08a48', '#e9d8b4', '#8a5a30'][(q + y) % 3]);
  }
  G.pool(f, L / 2, 1.3, L * 1.15, 4, '#ffe0a8', .5);
  S.done();
}

// ============================================================ Caffe Vittoria: granite front, crown light box, two tall banners, gold script over the cigar room's arch
function crown(c, W, H, ink = '#14110f') {
  const x = W / 2, y = H * .5, r = H * .34;
  loop(c, [[x - r * 1.25, y - r * .35], [x - r * .95, y - r * .9], [x - r * .45, y - r * .72], [x, y - r * 1.02], [x + r * .45, y - r * .72], [x + r * .95, y - r * .9], [x + r * 1.25, y - r * .35], [x + r * .85, y + r * .85], [x, y + r], [x - r * .85, y + r * .85]], ink);
  for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI; c.beginPath(); c.arc(x - Math.cos(t) * r * 1.2, y - r * .42 - Math.sin(t * 2) ** 2 * r * .42, r * .1, 0, 7); c.fill(); }
  rect(c, x - r * .06, y - r * 1.35, r * .12, r * .4, ink); rect(c, x - r * .16, y - r * 1.25, r * .32, r * .1, ink);
}
const crownFace = (c, W, H) => {
  rect(c, 0, 0, W, H, '#efeac0'); rim(c, W, H, '#8d9094', H * .03, H * .015); crown(c, W, H);
  paint(c, 'norican', 'Caffè', W / 2, H * .42, H * .13, W * .3, '#f2edcb'); paint(c, 'norican', 'Vittoria', W / 2, H * .64, H * .14, W * .36, '#f2edcb');
  for (const [t, x, y] of [['Gelato', .15, .13], ['Pastries', .84, .13], ['Espresso', .16, .88], ['Liquors', .85, .88]]) paint(c, 'playball', t, W * x, H * y, H * .06, W * .2, '#4a463a');
};
const tall = (top, word, foot) => (c, W, H) => {
  rect(c, 0, 0, W, H, '#17181c'); rim(c, W, H, '#3c3d44', W * .02, W * .02);
  top.forEach((t, i) => paint(c, 'baskerville', t, W / 2, H * .045 + i * H * .042, H * .02, W * .8, '#e8e6e0'));
  const a = H * (top.length > 1 ? .13 : .1), b = H * .87;
  [...word].forEach((ch, i) => paint(c, 'baskerville', ch, W / 2, a + (b - a) * (i + .5) / word.length, (b - a) / word.length * .66, W * .74, '#f4f2ec'));
  foot.forEach((t, i) => paint(c, 'baskerville', t, W / 2, H * (.905 + i * .045), H * .019, W * .86, '#e8e6e0'));
};
// A three-sided bay window of painted wood, from the first floor to the cornice.
function oriel(S, f, s0, s1, levels, top) {
  const k = S.k, d = .8, sh = .72, y0 = 4.55, at = [[s0, -S.D], [s0 + sh, d - S.D], [s1 - sh, d - S.D], [s1, -S.D]].map(([s, q]) => f.at(s, q));
  const low = [[s0 + .5, -S.D], [s0 + sh + .25, .25 - S.D], [s1 - sh - .25, .25 - S.D], [s1 - .5, -S.D]].map(([s, q]) => f.at(s, q));
  for (let i = 0; i < 3; i++) {
    const b = front(at[i], at[i + 1]), l = front(low[i], low[i + 1]), w = i === 1 ? 1.5 : .52, m = b.L / 2, n = [b.n[0], 0, b.n[1]];
    k.poly([xyz(b, 0, 0, y0), xyz(b, b.L, 0, y0), xyz(b, b.L, 0, top), xyz(b, 0, 0, top)], '#c9c8b0', SURF.PAINT, n);
    k.poly([xyz(l, 0, 0, y0 - .65), xyz(l, l.L, 0, y0 - .65), xyz(b, b.L, 0, y0), xyz(b, 0, 0, y0)], '#a9a790', SURF.PAINT, [n[0], -.8, n[2]]);
    for (const y of levels) {
      S.box(m - w / 2 - .1, m + w / 2 + .1, 0, .05, y - .08, y + 1.86, '#b9b79d', { f: b });
      k.poly([xyz(b, m - w / 2, .055, y), xyz(b, m + w / 2, .055, y), xyz(b, m + w / 2, .055, y + 1.75), xyz(b, m - w / 2, .055, y + 1.75)], '#2b343c', SURF.WINDOW, n);
      if (S.near) { S.box(m - w / 2, m + w / 2, .05, .09, y + .86, y + .92, '#57564a', { f: b }); S.box(m - w / 2 - .06, m + w / 2 + .06, 0, .035, y - 1.0, y - .3, '#d5d4be', { f: b }); }
    }
  }
  k.cap(low, y0 - .65, '#a9a790', 0, true); k.sweep(at, y0 + .02, [[0, -.1], [.07, -.1], [.07, .06], [0, .06]], GOLD, { closed: false });
  k.sweep(at, top, [[0, -.35], [.12, -.3], [.22, -.05], [.22, .08], [0, .08]], '#8f8d78', { closed: false }); k.cap(at, top + .08, '#6f6d60');
}
function vittoria(k) {
  const S = new Shop(k, WALLS.vittoria, .3), f = S.f, G = S.signs, L = S.L, grey = '#b4b8bb', stone = '#b3a595', rough = '#9f9080'; S.worn = true;
  const wins = [[.85, 2.85, .8, 2.8], [4.35, 5.95, .8, 2.8], [10.0, 11.5, .8, 2.8], [12.9, 14.7, .8, 2.8]], door = [2.95, 4.25, 0, 2.8], door2 = [11.6, 12.8, 0, 2.8], arch = [7.35, 8.85, 0, 2.75];
  S.skin(0, 0, 3.5, [...wins, door, door2, arch], stone, { finish: SURF.GRANITE });
  S.skin(0, 3.5, 4.0, [], '#b3a183', { finish: SURF.CONCRETE });
  k.sweep([f.a, f.b], 4.02, [[0, -.12], [.1, -.1], [.14, .08], [.24, .12], [.24, .18], [0, .18]], '#4f5a45', { closed: false });
  if (S.near) for (let s = .1; s < L; s += .17) S.box(s, s + .08, .1, .16, 3.9, 3.98, GOLD);
  wins.forEach((w, i) => S.window(0, w, { frame: grey, theme: CAFE[i], cols: i % 2 ? 2 : 3, bar: 2.35, w: .07 }));
  S.door(0, door, { frame: grey, theme: CAFE[4], h: 2.3 }); S.door(0, door2, { frame: grey, theme: CAFE[1], h: 2.3 });
  // the arched way into Stanza dei Sigari: rough stones round it, a dark fanlight with its name
  S.door(0, arch, { frame: '#4a3422', theme: CAFE[2], leaves: 2, h: 1.95 });
  if (S.mid) {
    for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI, s = 8.1 + Math.cos(t) * .92, y = 2.1 + Math.sin(t) * .92; S.box(s - .15, s + .15, 0, .06 + (i % 2) * .03, y - .15, y + .15, rough, { finish: SURF.GRANITE }); }
    for (const s of [7.2, 9.0]) for (let y = 0; y < 5; y++) S.box(s - .15, s + .15, 0, y % 2 ? .06 : .09, y * .4, y * .4 + .37, rough, { finish: SURF.GRANITE });
  }
  G.board(facing(f, 8.1, 2.42, -.14), 1.4, .6, (c, W, H) => { c.fillStyle = '#17130f'; c.beginPath(); c.ellipse(W / 2, H, W * .5, H * .98, 0, Math.PI, 0); c.fill(); paint(c, 'norican', 'Stanza dei Sigari', W / 2, H * .66, H * .2, W * .74, '#d9c48c'); }, { lit: .6 });
  // painted cups on white discs along the stone
  for (const s of [1.8, 3.6, 5.2, 10.7, 12.2, 13.8]) G.board(facing(f, s, 3.2, .05), .42, .42, (c, W, H) => {
    for (const [col, r] of [['#26231f', .49], ['#f2efe6', .4]]) { c.fillStyle = col; c.beginPath(); c.arc(W / 2, H / 2, W * r, 0, 7); c.fill(); }
    loop(c, [[W * .33, H * .45], [W * .67, H * .45], [W * .6, H * .68], [W * .4, H * .68]], '#26231f'); rect(c, W * .28, H * .7, W * .44, H * .04, '#26231f'); for (const q of [.42, .5, .58]) rect(c, W * q - 1, H * .28, Math.max(1, W * .02), H * .12, '#26231f');
  }, { lit: .6, res: 1.3 });
  G.words(facing(f, 8.1, 3.66, .1), 'norican', 'Caffè Vittoria', { h: .42, w: 3.5, depth: .07, col: '#f0c04a', side: '#a87a22', lit: .8 }); G.halo(facing(f, 8.1, 3.6, .5), 4.6, 1.7, '#ffcb62', .5);
  for (const s of [6.05, 10.15]) { const c = xyz(f, s, .16, 0); k.cyl(c[0], c[2], .07, .17, 3.5, 3.78, GOLD, { seg: 10, metal: true }); k.cyl(c[0], c[2], .17, .12, 3.78, 3.9, GOLD, { seg: 10, metal: true }); }
  // the crown box over the left corner, on its ribbed metal bracket
  blade(S, f, .42, .55, 2.05, 3.78, 4.78, .34, '#8f9296', crownFace, { lit: .95, halo: '#fff0b0' });
  if (S.mid) for (let i = 0; i < 10; i++) { const d = i * .06, y = 3.0 + .78 * (1 - Math.sqrt(1 - ((d + .03) / .62) ** 2)); S.box(.27, .57, d, d + .06, y, 4.78, i % 2 ? '#7f8387' : '#9a9ea2', { metal: true }); }
  // the two banners and the lamps along the ledge
  for (const [s, y0, y1, face] of [[5.15, 4.95, 9.6, tall(['Caffe'], 'VITTORIA', ['Espresso', 'Cappuccino'])], [10.3, 4.75, 8.9, tall(['Stanza', 'Dei'], 'SIGARI', ['Cigars', 'Cordials'])]]) {
    S.box(s - .04, s + .04, .12, 1.14, y0, y1, '#17181c'); for (const y of [y0 + .1, y1 - .1]) S.box(s - .03, s + .03, -.3, .12, y - .03, y + .03, '#17181c', { metal: true });
    for (const dir of [1, -1]) { const p = along(f, s + dir * .047, (y0 + y1) / 2, .63, dir); G.board(p, 1.0, y1 - y0 - .04, face, { lit: .55 }); G.halo(shift(p, 0, -.4, .25), 2.2, 4.6, '#fff2dc', .16); }
  }
  for (const s of [6.5, 7.8, 9.2]) S.goose(f, s, 4.45, { d0: -.1, reach: .6, halo: false });
  // the giant cigar over the door and the red plaque hanging under it
  const c0 = xyz(f, 8.95, .1, 3.12), c1 = xyz(f, 8.95, 1.45, 3.12);
  beam(k, c0, c1, .2, '#74401f', { ends: true }); beam(k, c1, xyz(f, 8.95, 1.6, 3.12), .18, '#b9b2a8', { ends: true });
  blade(S, f, 8.95, .62, 1.36, 2.42, 2.96, .06, '#5c1a17', (c, W, H) => { rect(c, 0, 0, W, H, '#6b1d1a'); rim(c, W, H, GOLD, H * .04, H * .05); paint(c, 'norican', 'Stanza dei Sigari', W / 2, H * .5, H * .2, W * .82, '#f0dca0'); }, { lit: .4 });
  for (const [a, b] of [[.95, 4.75], [10.75, 14.75]]) oriel(S, f, a, b, [5.15, 8.45, 11.75], 16.4);
  G.pool(f, 3.4, 1.2, 8, 3.6, '#ffd08a', .45); G.pool(f, 12, 1.2, 8, 3.6, '#ffd08a', .45);
  S.done();
}

// ============================================================ Modern Pastry: one green band over both houses, the red palette in white neon, the striped awning
const PALETTE = smooth([[-1.05, -.1], [-.98, -.5], [-.6, -.72], [-.15, -.7], [.15, -.52], [.42, -.66], [.62, -.6], [.6, -.3], [.86, -.02], [1.02, .3], [.86, .62], [.5, .74], [.22, .62], [-.1, .72], [-.5, .7], [-.85, .45]]);
function modern(k) {
  const S = new Shop(k, WALLS.modern, .3), f = front(S.line[0], S.line[2]), G = S.signs, green = '#0f5743', trim = '#7cc4b4'; S.worn = true;
  const a1 = [[.55, 2.5, .55, 2.75], [3.95, 6.3, .55, 2.75], [6.6, 9.2, .55, 2.75]], d1 = [2.65, 3.75, 0, 2.75], a2 = [[1.75, 3.6, .55, 2.75], [3.8, 5.7, .55, 2.75]], d2 = [.45, 1.55, 0, 2.75];
  S.skin(0, 0, 3.0, [...a1, d1], '#4b4845', { finish: SURF.GRANITE }); S.skin(1, 0, 3.0, [...a2, d2], '#4b4845', { finish: SURF.GRANITE });
  a1.forEach((w, i) => S.window(0, w, { theme: i ? CASES[i] : CAFE[0], cols: 2 })); a2.forEach((w, i) => S.window(1, w, { theme: CASES[i + 2], cols: 2 }));
  S.door(0, d1, { theme: CAFE[1] }); S.door(1, d2, { theme: CASES[0] });
  S.box(.1, f.L - .1, 0, .22, 2.95, 3.95, green, { f });
  if (S.mid) for (const y of [2.95, 3.89]) S.box(.1, f.L - .1, .22, .26, y, y + .06, trim, { f });
  for (const [t, s] of [['BAR', 3.6], ['GRILL', 13.9]]) { G.words(facing(f, s, 3.45, .225), 'baskerville', t, { h: .34, w: 2.2, depth: .03, col: '#efe2bd', lit: .6 }); for (const q of [-.8, 0, .8]) S.goose(f, s + q, 4.0, { d0: .2, reach: .5, halo: !q }); }
  // the neon box: a return end that reads up the street, then the long face
  const s0 = 7.35, s1 = 12.0, d = .62, q = [[s0, .2], [s0 + .05, d + .68], [s1, d - .1], [s1, .2]].map(([s, e]) => f.at(s, e)), b = front(q[1], q[2]), e = front(q[0], q[1]);
  k.prism(q, 3.0, 4.0, green, '#0c4536'); k.cap(q, 3.0, '#0a382c', 0, true);
  if (S.mid) for (const y of [3.0, 3.93]) S.box(.02, b.L, 0, .03, y, y + .07, trim, { f: b });
  const blob = (p, w) => {
    const pts = PALETTE.map(([u, v]) => [u * w / 2.1, v * w / 2.1]), at = (t, z) => [p.o[0] + p.r[0] * t[0] - p.n[0] * z, p.o[1] + t[1], p.o[2] + p.r[1] * t[0] - p.n[1] * z];
    if (S.mid) pts.forEach((g, i) => { const h = pts[(i + 1) % pts.length]; k.poly([at(g, 0), at(h, 0), at(h, .18), at(g, .18)], '#9ba29e', 0, [p.r[0] * (h[1] - g[1]), -(h[0] - g[0]), p.r[1] * (h[1] - g[1])], true); });
    G.shape(p, pts, '#c6cac6', .2); G.shape(p, pts.map(t => t.map(v => v * .94)), '#bd1826', .5, .01);
    const m = shift(p, -.045 * w, 0, .012), o = { h: w * .25, w: w * .7 };
    G.words(m, 'kaushan', 'modern', { ...o, depth: .02, col: '#f4efe6', lit: .7 }); G.outline(m, 'kaushan', 'modern', { ...o, d: .05, r: .012, col: '#ffffff' });
    G.halo(shift(p, 0, 0, .3), w * 1.7, w * 1.4, '#ff5a50', .5);
  };
  blob(facing(b, 1.2, 3.83, .2), 2.05); blob(facing(e, e.L / 2 - .02, 3.92, .2), 1.2);
  const ps = facing(b, 3.4, 3.46, .02), word = { h: .42, w: 2.3 };
  G.words(ps, 'fjalla', 'PASTRY SHOP', { ...word, depth: .04, col: '#eef0ea', lit: .75 }); G.outline(ps, 'fjalla', 'PASTRY SHOP', { ...word, d: .07, r: .012, col: '#ffffff' }); G.halo(shift(ps, 0, 0, .3), 3.6, 1.5, '#d8ffe9', .4);
  G.words(facing(e, e.L / 2, 3.3, .02), 'fjalla', 'PASTRY', { h: .3, w: .9, depth: .03, col: '#eef0ea', lit: .8 });
  const val = S.awning(0, 1, 2.3, 2.95, 1.15, { col: '#58655f', stripe: '#c9cfca', v: .26, s0: .25, s1: S.F[1].L - .2, every: .2 });
  val.forEach((v, i) => {
    S.box(0, v.L, -.005, .012, 2.3, 2.56, '#16473a', { f: v });
    for (const [t, s, w] of i ? [['MODERN PASTRY', v.L * .55, 2.6]] : [['MODERN PASTRY', v.L * .25, 2.6], ['ESTABLISHED 1930', v.L * .8, 1.7]]) G.board(facing(v, s, 2.43, .02), w, .2, (c, W, H) => paint(c, 'fira', t, W / 2, H / 2, H * (w > 2 ? .66 : .4), W * .98, '#f1f3ee', { track: .08 }), { lit: .5 });
  });
  if (S.near) for (const [i, w] of [[1, a2[0]], [1, a2[1]], [0, a1[2]]]) for (let y = 0; y < 2; y++) {
    S.box(w[0] + .1, w[1] - .1, -.25, -.09, .74 + y * .4, .77 + y * .4, '#cfcac0', { f: S.F[i], metal: true });
    for (let g = 0; g < 7; g++) { const s = w[0] + .2 + g * (w[1] - w[0] - .5) / 6; S.box(s, s + .13, -.23, -.12, .77 + y * .4, .85 + y * .4, ['#d9b06a', '#f0e6cf', '#7c4a2a', '#b3413a'][(g + y) % 4], { f: S.F[i] }); }
  }
  for (const [i, w] of [...a1.map(w => [0, w]), ...a2.map(w => [1, w])]) S.box(w[0] - .06, w[1] + .06, 0, .07, .47, .55, '#8f8a80', { f: S.F[i], finish: SURF.GRANITE });
  bench(S, S.F[1], a2[1][0] + .1, a2[1][1] - .1, .1, '#5f4630'); tins(S, S.F[0], a1[2][0] + .3, .16, { n: 4, red: ['#0f5743', '#b3312a', '#d8b24a'] }); clay(S, S.F[0], .26, .26, { r: .2, tall: .55 }); drain(S, S.F[0], S.F[0].L - .06, 2.95, '#41443f');
  G.pool(f, f.L / 2, 1.4, f.L * 1.1, 4, '#ffe2b0', .5);
  S.done();
}

// ============================================================ Regina Pizzeria: the round brick corner, the red T-shaped neon sign, the red awning round the corner
const reginaFace = (c, W, H) => {                                                         // the painted steel: red with a dark rim, cut to the T and its point
  const a = W * .235, b = W * .765, t = H * .168;
  const T = i => [[i, i], [W - i, i], [W - i, t - i], [b - i, t - i], [b - i, H * .955 - i], [W / 2, H - i * 1.3], [a + i, H * .955 - i], [a + i, t - i], [i, t - i]];
  loop(c, T(0), '#2a1010'); loop(c, T(W * .028), '#c4141f');
};
function regina(k) {
  const S = new Shop(k, WALLS.regina, .2, .1), G = S.signs, n = S.F.length - 1, brick = [.218, .071, .036], N = S.F[n], T0 = S.F[0];
  const win = [[4, [.5, 1.4, 1.1, 2.6]], [n, [1.0, 1.9, 1.1, 2.6]]], big = [1.0, 3.6, .95, 2.6], way = [.35, 1.5, 0, 2.5], back = [6.6, 7.6, 0, 2.5];
  S.F.forEach((f, i) => {
    const ops = [...win.filter(w => w[0] === i).map(w => w[1]), ...i === n ? [back] : i === 0 ? [big] : i === 2 ? [way] : []];
    S.skin(i, .5, 3.7, ops.map(o => [o[0], o[1], Math.max(.5, o[2]), o[3]]), brick, { finish: SURF.BRICK });
    S.skin(i, 0, .5, ops.filter(o => !o[2]).map(o => [o[0], o[1], 0, .5]), '#a39d93', { finish: SURF.GRANITE });
  });
  win.forEach(([p, w], i) => {
    S.window(p, w, { theme: CAFE[i], cols: 1, bar: 1.95 }); S.box(w[0] - .06, w[1] + .06, 0, .18, w[2] - .24, w[2] - .04, '#8a5a34', { f: S.F[p] });
  });
  S.window(0, big, { theme: CAFE[3], cols: 3, w: .07 }); S.door(2, way, { frame: '#2a2320', theme: CAFE[2], h: 2.1 }); S.door(n, back, { frame: '#3a2c22', theme: CAFE[1], solid: '#33271e' });
  // the painted panels and the small neon in the Thacher Street window
  [['Pizza', 'to', 'Go'], ['Pizzeria', 'Regina'], ['Beer', '&', 'Wine']].forEach((t, i) => G.board(facing(T0, big[0] + .45 + i * .85, 1.42, -.06), .76, .82, (c, W, H) => {
    rect(c, 0, 0, W, H, '#c32330'); c.fillStyle = '#eef0e2'; c.beginPath();
    for (let q = 0; q <= 40; q++) { const r = 1 + .09 * Math.sin(q * 2.5), x = W / 2 + Math.cos(q / 40 * 6.2832) * W * .4 * r, y = H / 2 + Math.sin(q / 40 * 6.2832) * H * .42 * r; q ? c.lineTo(x, y) : c.moveTo(x, y); } c.fill();
    t.forEach((w, j) => paint(c, 'kaushan', w, W / 2, H * (.5 + (j - (t.length - 1) / 2) * .26), H * .13, W * .66, j % 2 ? '#1d7a55' : '#c32330'));
  }, { lit: .5 }));
  const nw = facing(T0, 2.3, 2.18, -.1); G.outline(nw, 'kaushan', 'Regina', { h: .17, w: 1, d: .02, r: .012, col: '#ff4a5c' }); G.halo(shift(nw, 0, 0, .1), 1.6, .9, '#ff4458', .5); G.tube(nw, [[-.72, -.2], [.72, -.2], [.72, .24], [-.72, .24]], { d: .02, r: .012, col: '#4f9bff', closed: true });
  G.board(facing(S.F[3], .55, 1.75, .03), .42, .62, menu, { lit: .4 });
  S.awning(0, n, 2.72, 3.62, 1.05, { col: '#c8202c', v: .24, s0: .5, s1: 7.9, under: '#7a141c', scallop: .07, every: .28 });
  // the cloth banner that hangs on the brick under the awning
  G.board(facing(N, 3.6, 2.0, .03), 1.5, 1.15, (c, W, H) => { rect(c, 0, 0, W, H, '#e9e4dc'); paint(c, 'leckerli', 'Regina', W / 2, H * .24, H * .19, W * .7, '#b3202c'); paint(c, 'leckerli', 'Pizzeria', W / 2, H * .53, H * .19, W * .78, '#b3202c'); paint(c, 'fira', 'World Famous Since 1926', W / 2, H * .84, H * .075, W * .84, '#b3202c'); }, { lit: .25 });
  // the sign, over the corner door, square to the wall at the Thacher Street end of the curve
  const f = S.F[1], s = f.L * .75, y0 = 4.35, y1 = 9.75, w = 1.95, h = y1 - y0, d0 = .55, mid = d0 + w / 2, th = .34;
  for (const [a, b, c, e] of [[0, 1, .832, 1], [.235, .765, .045, .832]]) S.box(s - th / 2, s + th / 2, d0 + w * a, d0 + w * b, y0 + h * c, y0 + h * e, '#2a1010', { f });
  for (const y of [5.2, 7.2, 9.3]) beam(k, xyz(f, s, -S.D, y), xyz(f, s, y > 9 ? d0 : d0 + w * .235, y), .05, '#1c1b1b', { metal: true });
  if (S.mid) for (const y of [9.9, 10.5]) beam(k, xyz(f, s, -S.D, y + .5), xyz(f, s, mid + (y > 10 ? .6 : -.3), y1), .02, '#1c1b1b', { metal: true });
  for (const dir of [1, -1]) {
    const p = along(f, s + dir * (th / 2 + .006), (y0 + y1) / 2, mid, dir), up = v => shift(p, 0, (v - .5) * h, .004);
    const neon = (v, font, t, o, d, r, col) => { G.words(up(v), font, t, { ...o, depth: .03, col: '#fbf3ee', lit: .75 }); G.outline(up(v), font, t, { ...o, d, r, col }); };
    G.board(p, w, h, reginaFace, { lit: .5 });
    neon(.913, 'kaushan', 'Regina', { h: .5, w: 1.62 }, .06, .015, '#ff6a72');
    [...'PIZZA'].forEach((ch, i) => neon(.76 - i * .115, 'fjalla', ch, { h: .46, w: .62 }, .06, .016, '#ffb3b0'));
    neon(.175, 'fjalla', 'BEER', { h: .2, w: .72 }, .045, .009, '#b8ffd2'); neon(.115, 'fjalla', '&WINE', { h: .2, w: .72 }, .045, .009, '#b8ffd2');
    G.halo(shift(p, 0, 1.8, .35), 4, 3, '#ff3b40', .55); G.halo(shift(p, 0, -.6, .35), 2.8, 5.5, '#ff4a48', .5);
  }
  G.pool(f, f.L / 2, 2, 8, 7, '#ff6a58', .28); G.pool(N, 3.6, 1.2, 8, 3.4, '#ffd9a0', .4); G.pool(T0, 2.3, 1.2, 5, 3.2, '#ffd9a0', .4);
  S.done();
}

// ============================================================ Bova's Bakery: white ribbed metal round the corner, the steel band, the box sign
const flag = (c, x, y, s) => ['#1f7a45', '#f4f1e8', '#c8202c'].forEach((q, i) => rect(c, x + i * s * .34, y, s * .34, s * .7, q));
const bovaFace = (c, W, H) => {
  rect(c, 0, 0, W, H, '#efe9d4'); rim(c, W, H, '#2a2320', W * .05, W * .025); flag(c, W * .2, H * .06, W * .2);
  c.save(); c.translate(W * .5, H * .27); c.rotate(-.16); paint(c, 'leckerli', "Bova's", 0, 0, H * .125, W * .8, '#c8202c', { line: '#2a1512', lw: W * .02 }); c.restore();
  for (const [f, t, y, h, col] of [['fjalla', 'BAKERY', .48, .095, '#26201c'], ['fira', 'North Ends', .605, .045, '#26496e'], ['fira', 'FAMOUS', .68, .05, '#26496e'], ['fira', 'Italian Bread', .755, .045, '#26496e']]) paint(c, f, t, W / 2, H * y, H * h, W * .72, col);
  rect(c, W * .08, H * .84, W * .84, H * .1, '#c8202c'); paint(c, 'fira', 'OPEN 24hrs', W / 2, H * .89, H * .05, W * .72, '#ffffff');
};
function bovas(k) {
  const S = new Shop(k, WALLS.bovas, .24, .21), G = S.signs, F = S.F, l = F.map(f => f.L), steel = '#b9b9b5'; S.closing = 15;
  const ops = [[[.5, 2.75, .95, 2.6]], [[.35, 1.35, 0, 2.6]], [[.35, l[2] - .25, .95, 2.75]], [[.5, 1.55, 0, 2.6], [1.85, l[3] - .2, .95, 2.6]], [[.5, 3.1, .95, 2.6], [3.7, 4.7, 0, 2.6], [5.4, 7.7, .95, 2.6]]];
  F.forEach((f, i) => {
    S.skin(i, 0, 2.95, ops[i], '#cdc8bd', { finish: SURF.PAINT });
    S.skin(i, 2.95, 3.65, [], i === 1 || i === 2 ? '#2f5a4a' : '#a9b3a6', { finish: SURF.PAINT });
    if (S.near) for (let s = .06; s < f.L - .04; s += .115) { const o = ops[i].find(o => s > o[0] - .07 && s < o[1] + .03); if (!o || o[2] > .5) S.box(s, s + .045, 0, .022, .08, o ? o[2] - .06 : 2.95, '#dad6cc', { f }); }      // the ribs of the corrugated metal
  });
  for (const [y, d, c] of [[2.95, .07, steel], [3.08, .05, '#8f3b33'], [3.16, .07, steel], [3.65, .1, '#d7d4cb'], [3.74, .06, steel]]) k.sweep(S.line, y, [[0, 0], [d, 0], [d, .07], [0, .07]], c, { closed: false, metal: c === steel });
  ops.forEach((list, i) => list.forEach((o, j) => o[2] ? S.window(i, o, { frame: steel, metal: true, theme: CASES[(i + j) % 4], cols: i === 4 ? 2 : 1 }) : S.door(i, o, { frame: i ? '#8e918f' : '#54606a', theme: CASES[3] })));
  // the corner window: the name over BAKERY, loaves on the sills
  const w = ops[2][0];
  G.board(facing(F[2], (w[0] + w[1]) / 2 - .35, 1.95, S.glass + .025), 2.1, 1.5, (x, W, H) => {
    flag(x, W * .28, H * .02, W * .12); x.save(); x.translate(W * .45, H * .34); x.rotate(-.14); paint(x, 'leckerli', "Bova's", 0, 0, H * .27, W * .78, '#c8202c', { line: '#f4ede0', lw: W * .014 }); x.restore();
    paint(x, 'fjalla', 'BAKERY', W * .5, H * .85, H * .19, W * .8, '#f4f6f2');
  }, { lit: .9 });
  if (S.near) for (const [i, o] of [[0, ops[0][0]], [2, w], [3, ops[3][1]], [4, ops[4][0]]]) for (let g = 0; g < 8; g++) { const s = o[0] + .12 + g * (o[1] - o[0] - .4) / 7; S.box(s, s + .2, -.2, -.09, o[2] + .06, o[2] + .16 + (g % 2) * .05, g % 3 ? '#b8793c' : '#cf9a58', { f: F[i] }); }
  // the box sign at the Salem Street end, square to the wall
  blade(S, F[0], .55, .32, 1.55, 4.25, 6.45, .3, '#2a2320', bovaFace, { lit: .95, halo: '#fff3d2' });
  for (const y of [4.6, 6.1]) beam(k, xyz(F[0], .55, -S.D, y), xyz(F[0], .55, .32, y), .05, '#1c1b1b', { metal: true });
  for (const [i, m] of [[0, 1.6], [2, 1.8], [4, 4]]) G.pool(F[i], m, 1.2, i === 4 ? 9 : 4.6, 3.4, '#fff0d0', .42);
  S.done();
}

const BUILD = { mikes: ["Mike's Pastry", mikes, 5.5], vittoria: ['Caffe Vittoria', vittoria, 16.5], modern: ['Modern Pastry', modern, 4.6], regina: ['Regina Pizzeria', regina, 10.5], bovas: ["Bova's Bakery", bovas, 6.5],
  umberto: ['Galleria Umberto', umberto, 4], giacomos: ["Giacomo's", giacomos, 7.7], cantina: ['Cantina Italiana', cantina, 11.5], neptune: ['Neptune Oyster', neptune, 3.8], monicas: ["Monica's Trattoria", monicas, 4] };
// A strip along the wall marks the place for the detail distance. `open`: no new collision wall, the building behind already stops people.
const strip = line => { const S = line.slice(1).map((b, i) => front(line[i], b)), z = S[S.length - 1]; return [...line, z.at(z.L, 1), S[0].at(0, 1)]; };
export const northendShops = Object.entries(BUILD).map(([key, [name, build, height]]) => ({ name, home: 'civic', anchor: WALLS[key][0], outline: [strip(WALLS[key])], height, error: [.12, .7, 3], bare: true, open: true, build }));
