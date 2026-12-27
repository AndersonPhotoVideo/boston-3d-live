import { SURF, beam } from './kit.js';
import { Frame, gable, roof } from './stonework.js';
import { Masonry, word } from './masonry.js';

// The old Museum of Natural History, 234 Berkeley Street between Newbury and Boylston (1863), now the RH furniture gallery: red brick and
// brownstone, Corinthian pilasters two storeys tall, a pediment and broad steps on Berkeley Street, and the open iron-and-glass porch RH
// added on the Newbury side.
// Sources: OpenStreetMap footprints of the museum and its porch; Wikimedia Commons photographs (2014, 2017, 1912, about 1935), credits in
// _review/lenox-rh/SOURCES.txt. The heights come from those photographs measured against the mapped width (20 m to the cornice; the map's
// 15.1 m is too low for them). Guesses: the west wall and what stands on the roof.
const RING = [[359.5, -64.1], [386.7, -65.5], [387, -59.2], [388, -57.6], [389.3, -41], [388.3, -39.2], [388.9, -33.6], [361.9, -31.8]];
const PORCH = [[367.7, -75.3], [368.3, -67.2], [370.5, -67.4], [370.7, -64.7], [374.9, -64.9], [374.7, -67.5], [376.7, -67.7], [376.1, -75.8]];
const brick = '#b55c48', brown = '#9c7c6e', base = '#ad9286', pale = '#b7afa2', bronze = '#3a2f29', iron = '#26292b', slate = '#5d6b63';
const BRICK = { wall: brick, finish: SURF.BRICK }, BASE = { wall: base, finish: SURF.ASHLAR }, B = { finish: SURF.BROWNSTONE }, G = { finish: SURF.GRANITE };
const F = new Frame([361.9, -31.8], -2.95), W = -.4, E = 26.6, S = .1, N = 32.4, EC = 27.8, C0 = 7, C1 = 26.3, MID = 16.65;
const Y = { plinth: 1.5, base: 7.2, cap: 17.1, eave: 19.2, top: 20 }, FLOOR = 1.9, DOOR = 13.1;
const BODY = F.ring([[W, S], [E, S], [E, C0], [EC, C0], [EC, C1], [E, C1], [E, N], [W, N]]);
const five = [4.5, 8.8, DOOR, 17.4, 21.7];
const win = c => ({ c, w: 2.1, y0: 8.3, y1: 12.1 }), top = c => ({ c, w: 1.9, y0: 14, y1: 16.6, arch: true }), low = c => ({ c, w: 2.3, y0: 2.35, y1: 6, arch: true });

// One front: arched windows in the stone base, tall windows under hoods, arched windows above. loggia: the columned middle on Berkeley Street.
function storeys(M, side, at, c0, c1, list, { door = -1, loggia = false } = {}) {
  const near = !M.k.lod, glaze = (h, bars) => M.pane(side, at, h.c - h.w / 2, h.c + h.w / 2, h.y0, h.y1, { frame: bronze, bars });
  const lows = list.map((c, i) => i === door ? { c, w: 2.7, y0: FLOOR, y1: 6.2, arch: true } : low(c)), a = list.map(win), b = list.map(top);
  M.band(side, at, c0, c1, 0, Y.base, BASE, lows); M.band(side, at, c0, c1, Y.base, 13.4, BRICK, a); M.band(side, at, c0, c1, 13.4, Y.cap, BRICK, b);
  for (const h of lows) { M.arch(side, at, h, base, { j: .42, p: .12 }); glaze(h, [1, 2]); }
  for (const h of a) {
    M.frame(side, at, h, brown, { j: .26, p: .14, ...B }); glaze(h, [1, 2]);
    if (loggia) {
      for (const s of [-1, 1]) column(M, side, at, h.c + s * 1.3, 8.2, 12.2);
      M.block(side, at, h.c - 1.6, h.c + 1.6, 0, .45, 12.2, 12.75, brown, { ...B, bottom: true }); balusters(M, side, at, h.c - 1.3, h.c + 1.3, Y.base + .2, .75, .25);
    } else {
      M.hood(side, at, h.c, h.w + 1.1, 12.45, .62, brown, B);
      if (near) for (const s of [-1, 1]) M.block(side, at, h.c + s * 1.35 - .12, h.c + s * 1.35 + .12, 0, .26, 11.75, 12.45, brown, { ...B, bottom: true });
    }
  }
  for (const h of b) {
    M.arch(side, at, h, brown, { j: loggia ? .42 : .26, p: loggia ? .3 : .14, ...B }); glaze(h, [1, 1]);
    if (loggia) { for (const s of [-1, 1]) column(M, side, at, h.c + s * 1.3, 13.6, 15.65); M.block(side, at, h.c - 1.6, h.c + 1.6, 0, .4, 13.35, 13.6, brown, { ...B, bottom: true }); }
  }
  // joints of the stone base
  if (near) for (let y = 2.1; y < Y.base - .5; y += .62) {
    let from = c0; const line = to => { if (to - from > .1) M.block(side, at, from, to, 0, .012, y, y + .05, '#75594d'); };
    for (const h of lows) if (y > h.y0 - .2 && y < h.y1 + .4) { line(h.c - h.w / 2 - .44); from = h.c + h.w / 2 + .44; }
    line(c1);
  }
}
function column(M, side, at, c, y0, y1) {
  if (M.k.lod) return M.block(side, at, c - .13, c + .13, .05, .33, y0, y1, brown, B);
  const [x, , z] = M.at(side, at, c, .24, 0);
  M.k.cyl(x, z, .15, .13, y0 + .18, y1 - .22, brown, { seg: 10, ...B, cap: false });
  M.block(side, at, c - .2, c + .2, 0, .45, y0, y0 + .18, brown, B); M.block(side, at, c - .2, c + .2, 0, .45, y1 - .22, y1, brown, { ...B, bottom: true });
}
function balusters(M, side, at, c0, c1, y, h, d, w = .22) {
  M.block(side, at, c0, c1, d - w, d, y, y + h * .16, brown, B); M.block(side, at, c0, c1, d - w - .04, d + .04, y + h * .84, y + h, brown, { ...B, bottom: true });
  if (M.k.lod) return;
  const n = Math.round((c1 - c0) / .42);
  for (let i = 0; i < n; i++) { const c = c0 + (c1 - c0) * (i + .5) / n; M.block(side, at, c - .08, c + .08, d - w + .03, d - .03, y + h * .16, y + h * .84, brown, B); }
}
function build(k) {
  const M = new Masonry(F, k), G0 = C0 - 1.2, G1 = C1 + 1.2, front = EC + .5, A = 23.9;
  if (k.lod > 1) {
    k.prism(BODY, 0, Y.base, { ...BASE, bay: 4.4, floor: Y.base, win: [.5, .5] }, false); k.prism(BODY, Y.base, Y.cap, { ...BRICK, bay: 4.4, floor: 4.95, win: [.48, .62] }, false); k.prism(BODY, Y.cap, Y.top, brown, slate);
    gable(F, k, 'E', G0, G1, front, Y.top, Y.top, A, brown); return roof(F, k, { u0: 12, u1: front, n0: G0, n1: G1, ridge: 'u', yEave: Y.top, yRidge: A, colour: slate, o: .1 });
  }
  // ---- the four fronts
  storeys(M, 'N', N, W, E, five, { door: 2 }); storeys(M, 'S', S, W, E, five); storeys(M, 'W', W, S, N, [4.4, 10.3, 16.2, 22.1, 28]);
  storeys(M, 'E', E, S, C0, [4.3]); storeys(M, 'E', E, C1, N, [28.9]); storeys(M, 'E', EC, C0, C1, [MID - 4.6, MID, MID + 4.6], { door: 1, loggia: true });
  for (const [side, at] of [['S', C0], ['N', C1]]) { M.plain(side, at, E, EC, 0, Y.base, BASE); M.plain(side, at, E, EC, Y.base, Y.cap, BRICK); }
  const order = (side, at, list) => { for (const c of list) M.pilaster(side, at, c, 1.05, Y.base + .35, Y.cap, brick, brown, { p: .3, cap: 1.25, foot: .55 }); };
  for (const [side, at] of [['N', N], ['S', S]]) order(side, at, [.25, 1.85, 6.65, 10.95, 15.25, 19.55, 24.35, 25.95]);
  order('W', W, [.8, 2.3, 7.35, 13.25, 19.15, 25.05, 30.2, 31.7]); order('E', E, [.75, 2.1, 31.1]); order('E', EC, [7.65, 9.3, MID - 2.3, MID + 2.3, 24, 25.65]);
  // ---- plinth, belt, entablature, cornice
  k.sweep(BODY, Y.plinth, [[0, -1.5], [.3, -1.5], [.3, -.15], [.1, .1], [0, .1]], base, { finish: SURF.ASHLAR }); k.sweep(BODY, Y.base, [[0, -.45], [.16, -.45], [.2, -.1], [.45, .1], [.45, .35], [0, .35]], brown, B);
  k.prism(BODY, Y.cap, Y.top, { wall: brown, ...B, blank: true }, false);
  k.sweep(BODY, Y.cap, [[0, 0], [.42, 0], [.42, .5], [.5, .55], [.5, .7], [.36, .72], [.36, Y.eave - Y.cap], [0, Y.eave - Y.cap]], brown, B);
  k.sweep(BODY, Y.eave, [[0, 0], [.4, 0], [.5, .25], [1.05, .35], [1.1, .6], [1.25, .8], [0, .8]], brown, B);
  const rails = [['N', N, W, E], ['S', S, W, E], ['W', W, S, N], ['E', E, S, C0 - 1], ['E', E, C1 + 1, N]];
  for (const [side, at, a, b] of [...rails, ['E', EC, C0, C1]]) M.teeth(side, at, a - .2, b + .2, .62, .24, .95, Y.eave - .02, Y.eave + .3, brown);
  k.cap(BODY, Y.top, slate, SURF.MEMBRANE);
  // ---- balustrade, then the pediment with its low copper roof
  for (const [side, at, a, b] of rails) {
    balusters(M, side, at, a, b, Y.top, 1.15, .4);
    const n = Math.max(1, Math.round((b - a) / 5.4)); for (let i = 0; i <= n; i++) { const c = a + (b - a) * i / n; M.block(side, at, c - .42, c + .42, -.1, .5, Y.top, Y.top + 1.3, brown, B); }
  }
  gable(F, k, 'E', G0, G1, front, Y.top, Y.top, A, brown, SURF.BROWNSTONE); gable(F, k, 'W', G0, G1, 12, Y.top, Y.top, A, brown, SURF.BROWNSTONE);
  roof(F, k, { u0: 12, u1: front + .6, n0: G0, n1: G1, ridge: 'u', yEave: Y.top, yRidge: A, colour: slate, finish: SURF.COPPER, o: .05 });
  for (const s of [-1, 1]) {
    const e = s < 0 ? G0 : G1; beam(k, F.p(front + .45, e, Y.top + .12), F.p(front + .45, MID, A + .02), .5, brown, B); beam(k, F.p(front + .1, e - s * 2.2, Y.top + .42), F.p(front + .1, MID, A - .75), .26, brown, B);
    if (!k.lod) for (let i = 1; i < 16; i++) { const t = i / 16, n = e + (MID - e) * t, y = Y.top + (A - Y.top) * t; F.box(k, front, front + .55, n - .12, n + .12, y - .42, y - .1, brown); }
  }
  // ---- Berkeley Street steps between stone blocks with urns
  const n = k.lod ? 4 : 11; for (let i = 0; i < n; i++) M.block('E', EC, MID - 7.4, MID + 7.4, .1, 1.5 + (n - i) * 3.9 / n, i * FLOOR / n, (i + 1) * FLOOR / n, pale, G);
  for (const s of [-1, 1]) {
    const c = MID + s * 9.1, [x, z] = F.xz(EC + 4.3, c);
    M.block('E', EC, c - 1.7, c + 1.7, .3, 5.8, 0, 1.75, pale, G); M.block('E', EC, c - 1.85, c + 1.85, .3, 5.95, 1.75, 1.95, pale, G);
    k.cyl(x, z, .4, .34, 1.95, 2.35, pale, { seg: 14 }); k.cyl(x, z, .45, 1.15, 2.35, 2.95, pale, { seg: 18, cap: false }); k.cyl(x, z, 1.2, 1.2, 2.95, 3.12, pale, { seg: 18 }); k.dome(x, z, .95, 3.1, .5, '#3f6b36', { seg: 12, rings: 4, finish: SURF.SHRUB });
    M.letters('E', EC, c, 1.12, 1.3, .62, 5.83, word('RH', '400 $px Georgia, serif', '#3c3833', { spacing: .06 }), { glow: 0, px: 256 });
    if (k.lod) continue;
    const r = MID + s * 2.6; beam(k, F.p(EC + 1.5, r, FLOOR + .95), F.p(EC + 5.4, r, 1), .05, iron, { metal: true });
    for (const [o, y] of [[1.5, FLOOR], [5.4, 0]]) M.block('E', EC, r - .025, r + .025, o - .03, o + .03, y, y + .95, iron);
  }
  for (const [side, at, c] of [['E', EC, MID], ['N', N, DOOR]]) M.letters(side, at, c, 18.3, 2.3, 1.15, .42, word('RH', '400 $px Georgia, serif', '#241f1c', { spacing: .08 }), { glow: .05, px: 256 });
  porch(k);
}
// The porch on the Newbury side: iron posts in pairs, a lattice beam and the bars of a glazed hipped roof, open all round, steps inside.
function porch(k) {
  const u0 = 8.5, u1 = 17.7, n0 = N + .6, n1 = 43, h = 5.2, peak = 7.5, near = !k.lod, m = { metal: true }, o = .55, back = 4, half = (u1 - u0) / 2 + o, tip = n1 + o, cnt = near ? 8 : 4;
  const post = (u, n) => F.box(k, u - .06, u + .06, n - .06, n + .06, 0, h, iron, m), pair = near ? [-.22, .22] : [0];
  for (const d of pair) { for (const u of [u0, 11.2, 15, u1]) post(u + d, n1); for (const u of [u0, u1]) for (const n of [36.4, 39.7, n0 + .3]) post(u, n + d); }
  for (const y of [h - .7, h - .06]) { for (const n of [n0, n1]) F.box(k, u0 - .3, u1 + .3, n - .08, n + .08, y, y + .14, iron, { ...m, bottom: true }); for (const u of [u0, u1]) F.box(k, u - .08, u + .08, n0, n1, y, y + .14, iron, { ...m, bottom: true }); }
  if (near) for (let t = u0; t < u1; t += .66) F.box(k, t - .025, t + .025, n1 - .03, n1 + .03, h - .6, h, iron, m);
  // the roof: t runs from the eaves (0) to the ridge (1)
  const up = t => h + .1 + (peak - h - .1) * t, side = (s, n, t) => F.p(DOOR + s * half * (1 - t), n, up(t)), end = (u, t) => F.p(u, tip - (back + o) * t, up(t)), bar = (a, b, w = .07) => beam(k, a, b, w, iron, m);
  bar(side(1, n0, 1), side(1, n1 - back, 1), .12);
  for (const s of [-1, 1]) {
    bar(side(s, tip, 0), side(s, n1 - back, 1), .1);
    for (let i = 0; i < cnt; i++) { const n = n0 + (tip - n0) * i / cnt; bar(side(s, n, 0), side(s, n, n > n1 - back ? (tip - n) / (back + o) : 1)); }
    for (const t of [0, .36, .7]) bar(side(s, n0, t), side(s, tip - (back + o) * t, t));
  }
  for (let i = 1; i < cnt; i++) { const u = DOOR - half + 2 * half * i / cnt; bar(end(u, 0), end(u, 1 - Math.abs(u - DOOR) / half)); }
  for (const t of [0, .36, .7]) bar(end(DOOR - half * (1 - t), t), end(DOOR + half * (1 - t), t));
  const st = near ? 10 : 4; for (let i = 0; i < st; i++) F.box(k, 11.3, 14.9, N, N + 1.2 + (st - i) * 3.4 / st, i * FLOOR / st, (i + 1) * FLOOR / st, pale, G);
  for (const u of [11, 14.9]) F.box(k, u, u + .3, N, N + 4.8, 0, FLOOR * .62, pale, G);
  F.box(k, u0 - .6, u1 + .6, N + 4.6, n1 + 1.2, 0, .04, '#8a5648', { finish: SURF.PAVING });
  if (!near) return;
  const c = F.xz(DOOR, 39.4); k.cyl(...c, .02, .02, 5.3, 7.3, iron, { seg: 5 });      // the crystal lamp
  k.bulbs(Array.from({ length: 40 }, (_, i) => { const a = i * 2.4, r = .12 + .3 * Math.sin((i % 8 + 1) / 9 * Math.PI); return [c[0] + Math.cos(a) * r, 4.1 + (i % 8) * .16, c[1] + Math.sin(a) * r, '#ffd9a0']; }), .035, 1.6);
}
const closed = r => [...r, r[0]], block = c => closed(F.ring([[EC, c - 1.8], [EC + 5.9, c - 1.8], [EC + 5.9, c + 1.8], [EC, c + 1.8]]));
export const naturalHistory = [{ name: 'RH Boston, the old Museum of Natural History', home: 'backbay', wide: true, ghost: true, open: true, height: 24, outline: [RING, PORCH], error: [.15, .9, 3], build,
  walls: [closed(BODY), block(MID - 9.1), block(MID + 9.1), F.ring([[8.4, N], [8.4, 43.1]]), F.ring([[17.8, N], [17.8, 43.1]])] }];
