import { SURF, beam, inset, rng } from './kit.js';
import { Glasshouse, rgb } from './glasshouse.js';
import { lit } from './hub.js';

// Samuel Adams Boston Taproom, 60 State Street, on the Faneuil Hall side (Bergmeyer, opened January 2020): a low wedge of glass with a
// grey metal band, a roof deck behind glass rails, an upper room under a big folded roof lined with timber, and a black-boarded wing to the east.
// Sources: OpenStreetMap footprint 2102; the 2025 MassGIS overhead photo for the deck, the folded roof and the wing; the architects'
// published photographs (looked at only, not kept) for the fronts. Heights scaled on the north front, 21.7 m long on the map: band
// 2.9 to 3.65 m, rail to 4.9 m, roof edge about 6 to 7 m.
// On State Street's side the real plaza is a storey higher. The map is flat, so here that side shows a plain pale base under the black boards.
const NE = [27.1, 6], NW = [5.6, 8.9], W = [2.2, 13.4], SW = [16.3, 23.6], SE = [38.9, 20], E = [42.2, 14.4], EN = [37.8, 11.8], IN = [31.1, 12.7];
const RING = [NE, NW, W, SW, SE, E, EN, IN], MAIN = [NE, NW, W, SW, [34.6, 20.7], IN];
const ROOF = [[27.9, 7.9], [12.7, 13.8], [18.2, 24], [35.4, 20.6]], UPPER = [[25.8, 10.1], [16, 13.9], [19, 22.7], [33.6, 20.4], [29.9, 12.6]];
const BAND = 2.9, DECK = 3.65, RAIL = 4.9, WING = 4.95, GUT = .22;
// the roof is one tilted plane through three corners
const roofY = (() => { const [a, b, c] = [[...ROOF[0], 6.75], [...ROOF[1], 6.1], [...ROOF[2], 6]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], d = u[0] * v[1] - u[1] * v[0], p = (u[2] * v[1] - v[2] * u[1]) / d, q = (u[0] * v[2] - v[0] * u[2]) / d; return (x, z) => a[2] + p * (x - a[0]) + q * (z - a[1]); })();
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), on = (p, y) => [p[0], y, p[1]];
const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), out = (a, b) => { const l = gap(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
// corner i of an open run of walls, pushed out by d so that neighbouring faces meet
const corner = (run, i, d) => {
  const n = [i ? out(run[i - 1], run[i]) : null, i < run.length - 1 ? out(run[i], run[i + 1]) : null], u = n[0] || n[1], v = n[1] || n[0], q = 1 + u[0] * v[0] + u[1] * v[1];
  return [run[i][0] + (u[0] + v[0]) / q * d, run[i][1] + (u[1] + v[1]) / q * d];
};
const boards = '#3b3832', bronze = '#4b4a46', grey = '#6c6b67', pale = '#b3a792', blue = '#1d4f9e';

const script = (lines, paper, halo) => (c, w, h) => {                        // white letters with a blue edge, as on the black wall
  if (paper) { c.fillStyle = paper; c.fillRect(0, 0, w, h); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const [text, y, size, serif] of lines) {
    c.font = serif ? `700 ${h * size}px "Book Antiqua", Georgia, serif` : `700 ${h * size}px "Segoe UI", Arial, sans-serif`;
    if (halo) { c.shadowColor = '#2f6bff'; c.shadowBlur = h * .09; c.strokeStyle = '#2c62e6'; c.lineWidth = h * .02; c.strokeText(text, w / 2, h * y, w * .9); c.shadowBlur = 0; }
    c.fillStyle = '#f4f7ff'; c.fillText(text, w / 2, h * y, w * .9);
  }
};
const CREST = [['SAMUEL', .27, .3, 1], ['ADAMS', .56, .34, 1], ['TAP ROOM', .86, .15, 0]];

export const samadams = [{
  name: 'Samuel Adams Boston Taproom', home: 'civic', wide: true, ghost: true, open: true, height: 6.8, outline: [RING], error: [.1, .6, 2.5],
  walls: [[...RING, NE]],
  build(k) {
    const near = k.lod === 0 && !k.mobile, mid = k.lod < 2, T = k.T, G = new Glasshouse(k, .8), rand = rng(60);
    const warm = rgb(T, '#ffdca6'), wood = rgb(T, '#94704d'), dark = rgb(T, '#2a2725');

    // A run of framed glass from a to b (left to right from outside): posts at `at` (metres), a foot, a head rail.
    const glaze = (a, b, y0, y1, at, { foot = .42, look = 'clear', post = .1 } = {}) => {
      const n = out(a, b), L = gap(a, b), p = (u, y, d = 0) => { const q = mix(a, b, u / L); return [q[0] + n[0] * d, y, q[1] + n[1] * d]; };
      G.pane([p(0, y0 + foot), p(L, y0 + foot), p(L, y1), p(0, y1)], look);
      if (foot) k.poly([p(0, y0, .06), p(L, y0, .06), p(L, y0 + foot, .06), p(0, y0 + foot, .06)], '#3e3d3b', SURF.GRANITE, [n[0], 0, n[1]]);
      if (mid) { for (const u of at) beam(k, p(u, y0 + foot, .03), p(u, y1, .03), post, bronze, { metal: true }); if (foot) beam(k, p(0, y0 + foot, .05), p(L, y0 + foot, .05), .12, bronze, { metal: true }); }
      return p;
    };
    const even = (L, n) => Array.from({ length: n + 1 }, (_, i) => L * i / n);

    // ----- ground floor: the north front on the square, measured from its east end; the glass goes round the west point -----
    const L = gap(NE, NW), front = glaze(NE, NW, 0, BAND, [.1, 1.2, 2.3, 3.4, 6.45, 7.6, ...even(8.9, 12).map(v => v + 7.75), 16.9, 17.95, 19.05, 20.2, L - .1]);
    glaze(NW, W, 0, BAND, even(gap(NW, W), 5)); glaze(W, mix(W, SW, .55), 0, BAND, even(gap(W, SW) * .55, 8));
    const nf = out(NE, NW), rf = Math.atan2(NW[1] - NE[1], NW[0] - NE[0]);
    { const c = front(4.92, 0, .12); k.box(c[0], c[2], 2.85, .34, 0, BAND, bronze, { rot: rf, metal: true });
      for (const s of [-.46, .46]) { const d = front(4.92 + s, 0, .3); k.box(d[0], d[2], .86, .1, .05, 2.55, blue, { rot: rf }); }
      for (const s of [-1.16, 1.16]) { const d = front(4.92 + s, 0, .3); k.box(d[0], d[2], .42, .06, .3, 2.55, '#20262b', { rot: rf, metal: true }); }
      if (mid) for (const s of [-.16, .16]) { beam(k, front(4.92 + s, .55, .4), front(4.92 + s, 2.2, .4), .16, '#2a3036', { metal: true }); beam(k, front(4.92 + s * .5, .95, .5), front(4.92 + s * .5, 1.45, .5), .04, '#c8cacb', { metal: true }); } }
    // the rest of the base: pale stone-coloured wall
    const side = (a, b, y0, y1, colour, finish = 0, d = 0) => { const n = out(a, b); k.poly([[a[0] + n[0] * d, y0, a[1] + n[1] * d], [b[0] + n[0] * d, y0, b[1] + n[1] * d], [b[0] + n[0] * d, y1, b[1] + n[1] * d], [a[0] + n[0] * d, y1, a[1] + n[1] * d]], colour, finish, [n[0], 0, n[1]]); };
    const panels = (a, b, top) => {
      side(a, b, 0, top, pale); if (!mid) return;
      const n = Math.max(1, Math.round(gap(a, b) / 2.1)), o = out(a, b), p = (t, y) => { const q = mix(a, b, t); return [q[0] + o[0] * .004, y, q[1] + o[1] * .004]; };
      for (let i = 1; i < n; i++) beam(k, p(i / n, .12), p(i / n, top), .02, '#7d7464'); beam(k, p(0, .06), p(1, .06), .12, '#5d574c'); if (top > 3) beam(k, p(0, 2.05), p(1, 2.05), .02, '#7d7464');
    };
    panels(mix(W, SW, .55), SW, DECK); panels(SW, MAIN[4], DECK); panels(IN, NE, DECK);
    // the grey metal band round the glass, in panels, with the name
    const run = [NE, NW, W, mix(W, SW, .55)];
    [10, 3, 5].forEach((n, i) => {
      const o = out(run[i], run[i + 1]), p = (t, y, d) => on(mix(corner(run, i, d), corner(run, i + 1, d), t), y), top = DECK + .06;
      k.poly([p(0, BAND, .16), p(1, BAND, .16), p(1, top, .16), p(0, top, .16)], grey, 0, [o[0], 0, o[1]]); k.poly([p(0, BAND, 0), p(1, BAND, 0), p(1, BAND, .16), p(0, BAND, .16)], '#33322f', 0, [0, -1, 0]); k.poly([p(0, top, .16), p(1, top, .16), p(1, top, -.1), p(0, top, -.1)], grey, 0, [0, 1, 0]);
      k.poly([p(0, 0, .07), p(1, 0, .07), p(1, .42, .07), p(0, .42, .07)], '#3e3d3b', SURF.GRANITE, [o[0], 0, o[1]]);
      if (near) for (let j = 1; j < n; j++) beam(k, p(j / n, BAND, .165), p(j / n, top, .165), .025, '#3a3937');
    });
    const name = (p, w, h, n, draw, d, g) => { k.sign(p[0], p[1], p[2], w, h, n, draw, { glow: d }); lit(k, d, g); };
    name(front(4.92, 3.28, .2), 2.3, .6, nf, script([['TAP ROOM', .54, .74, 0]], null, true), .3, .6);
    { const o = out(W, SW), q = mix(W, SW, .26); name([q[0] + o[0] * .2, 3.28, q[1] + o[1] * .2], 3.4, .6, o, script([['SAMUEL ADAMS', .54, .74, 1]], null, true), .3, .6); }
    if (mid) { const p = front(7.02, 1.85, .05); k.sign(p[0], p[1], p[2], .8, .8, nf, script([['SAMUEL', .34, .24, 1], ['ADAMS', .64, .28, 1]], null), { glow: .4 }); }

    // ----- the deck behind its glass rail -----
    k.cap(MAIN, DECK, '#a39c92', SURF.MEMBRANE);
    const rim = inset(MAIN, .12), edge = [rim.reduce((b, p) => gap(p, NE) < gap(b, NE) ? p : b), rim.reduce((b, p) => gap(p, NW) < gap(b, NW) ? p : b), rim.reduce((b, p) => gap(p, W) < gap(b, W) ? p : b), rim.reduce((b, p) => gap(p, SW) < gap(b, SW) ? p : b)];
    for (let i = 0; i < 3; i++) {
      const a = edge[i], b = edge[i + 1]; G.pane([on(a, DECK + .08), on(b, DECK + .08), on(b, RAIL), on(a, RAIL)], 'clear');
      beam(k, on(a, RAIL), on(b, RAIL), .07, '#8c8d8c', { metal: true });
      if (mid) { const n = Math.round(gap(a, b) / 1.75); for (let j = 0; j <= n; j++) { const p = mix(a, b, j / n); beam(k, on(p, DECK), on(p, RAIL), .06, '#77787a', { metal: true }); } }
    }
    // ----- upper room: glass on three sides, the big roof with its timber underside -----
    for (let i = 0; i < 3; i++) { const a = UPPER[i], b = UPPER[i + 1], y = Math.min(roofY(...a), roofY(...b)) - GUT; if (i === 2) { const c = mix(a, b, .7); glaze(a, c, DECK, y, even(gap(a, c), 8), { foot: 0, post: .08 }); continue; } glaze(a, b, DECK, y, even(gap(a, b), 8), { foot: 0, post: .08 }); beam(k, on(a, DECK + 2.1), on(b, DECK + 2.1), .07, bronze, { metal: true }); }
    side(UPPER[3], UPPER[4], DECK, 5.9, boards); side(UPPER[4], UPPER[0], DECK, 6, boards);
    const top = ROOF.map(p => on(p, roofY(...p))), low = ROOF.map(p => on(p, roofY(...p) - GUT));
    k.poly(top, '#8d8a83', SURF.MEMBRANE, [0, 1, 0]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = out(ROOF[i], ROOF[j]); k.poly([low[i], low[j], top[j].map((v, q) => q === 1 ? v + .12 : v), top[i].map((v, q) => q === 1 ? v + .12 : v)], bronze, 0, [n[0], 0, n[1]], true); }
    G.room(low, wood);
    if (mid) for (let i = 1; i < (near ? 44 : 12); i++) { const t = i / (near ? 44 : 12), a = mix(low[0], low[3], t), b = mix(low[1], low[2], t), d = mix(low[0], low[3], t + .003), e = mix(low[1], low[2], t + .003); G.room([a, b, e, d].map(p => [p[0], p[1] - .012, p[2]]), wood.map(v => v * .45)); }
    if (near) { const c = mix(ROOF[0], ROOF[2], .52); k.box(c[0] + 3, c[1] + 1, 1.1, .9, roofY(c[0] + 3, c[1] + 1), roofY(c[0] + 3, c[1] + 1) + .5, '#b7b7b3'); }

    // ----- the east wing: pale base, black vertical boards, blue-edged white letters -----
    const wing = [IN, MAIN[4], SE, E, EN], skirt = [MAIN[4], SE, E, EN, IN];
    for (let i = 0; i < 4; i++) {
      const a = skirt[i], b = skirt[i + 1], o = out(a, b), n3 = [o[0], 0, o[1]], len = gap(a, b), p = (t, y, d) => on(mix(corner(skirt, i, d), corner(skirt, i + 1, d), t), y);
      panels(a, b, 2.05); k.poly([p(0, 2.05, .22), p(1, 2.05, .22), p(1, WING, .22), p(0, WING, .22)], boards, 0, n3);
      k.poly([p(0, 2.05, 0), p(1, 2.05, 0), p(1, 2.05, .22), p(0, 2.05, .22)], '#f3e4c4', 0, [0, -1, 0]); k.poly([p(0, WING, .22), p(1, WING, .22), p(1, WING, 0), p(0, WING, 0)], '#57534a', 0, [0, 1, 0]);
      if (near) for (let u = .2; u < len; u += .4) beam(k, p(u / len, 2.05, .23), p(u / len, WING, .23), .05, '#57534a');
      if (mid) G.room([p(0, 1.75, .02), p(1, 1.75, .02), p(1, 2.04, .02), p(0, 2.04, .02)], warm);
    }
    for (const [i, s] of [[0, -1], [4, 1]]) {                                  // close the two ends of the overhanging boards
      const q = skirt[i], e = corner(skirt, i, .22), n = [(skirt[i ? 4 : 1][0] - skirt[i ? 3 : 0][0]) * s, 0, (skirt[i ? 4 : 1][1] - skirt[i ? 3 : 0][1]) * s], [u, v] = s < 0 ? [q, e] : [e, q];
      k.poly([on(u, 2.05), on(v, 2.05), on(v, WING), on(u, WING)], boards, 0, n);
    }
    // State Street's side: the glazed room behind a black rail, then boards with the name under the end of the roof
    {
      const a = mix(SW, MAIN[4], .68), b = corner(skirt, 0, .22), c = mix(UPPER[2], UPPER[3], .7), o = out(a, b), len = gap(a, b), p = (u, y, d) => { const q = mix(a, b, u / len); return [q[0] + o[0] * d, y, q[1] + o[1] * d]; }, high = 5.75;
      k.poly([p(0, DECK, .1), p(len, DECK, 0), p(len, high, 0), p(0, high, .1)], boards, 0, [o[0], 0, o[1]]); k.poly([p(0, DECK, 0), p(len, DECK, 0), p(len, DECK, 0), p(0, DECK, .1)], boards, 0, [0, -1, 0]);
      k.poly([on(c, DECK), p(0, DECK, .1), p(0, high, .1), on(c, high)], boards, 0, [-1, 0, 0]);
      side(b, MAIN[5], WING, high, boards); if (near) for (let u = .2; u < len; u += .4) beam(k, p(u, DECK, .11), p(u, high, .11), .05, '#57534a');
      name(p(len * .5, 4.72, .16), 2.9, 1.7, o, script(CREST, null, true), .35, .55);
      const from = mix(SW, MAIN[4], .01), w = out(SW, MAIN[4]), rail = (t, y) => { const q = mix(from, a, t); return [q[0] - w[0] * .1, y, q[1] - w[1] * .1]; };
      beam(k, rail(0, DECK + 1.05), rail(1, DECK + 1.05), .06, '#25262a', { metal: true });
      if (mid) { beam(k, rail(0, DECK + .12), rail(1, DECK + .12), .04, '#25262a', { metal: true }); const n = near ? 60 : 8; for (let i = 0; i <= n; i++) beam(k, rail(i / n, DECK), rail(i / n, DECK + 1.05), i % 10 ? .02 : .05, '#25262a', { metal: true }); }
    }
    k.cap(wing, WING, '#c9c6bf', SURF.MEMBRANE);
    if (near) k.box(35.2, 16.2, 1.2, .9, WING, WING + .6, '#8f8f8c', { metal: true });
    { const o = out(EN, IN), q = mix(EN, IN, .5); name([q[0] + o[0] * .28, 3.55, q[1] + o[1] * .28], 3.3, 2, o, script(CREST, null, true), .35, .55); }

    // ----- inside: the bar, benches, brewing tanks in blue light, lamps; tables upstairs and on the deck -----
    const ux = [(NW[0] - NE[0]) / L, (NW[1] - NE[1]) / L], at = (u, d) => [NE[0] + ux[0] * u - nf[0] * d, NE[1] + ux[1] * u - nf[1] * d];
    const floor = [NE, NW, W, mix(W, SW, .55), at(5, 11), IN].map(p => on(p, .06));
    G.room(floor, rgb(T, '#8e7a63')); G.room(floor.map(p => [p[0], BAND - .04, p[2]]), dark);
    { const a = at(.6, 8.2), b = at(15.5, 8.2); G.room([on(b, .06), on(a, .06), on(a, BAND), on(b, BAND)], rgb(T, '#6d4b32')); if (mid) { const c = at(8.5, 6.9), m = at(8.5, 8); G.crate(c[0], c[1], 12, .7, .06, 1.12, rgb(T, '#3a2a1f'), { rot: rf, top: wood }); G.crate(m[0], m[1], 12, .3, 1.5, 2.5, warm.map(v => v * .7), { rot: rf }); } }
    // brewing tanks: steel in blue light, a cone below and a dome above
    const steel = rgb(T, '#9fb4d8'), glow = rgb(T, '#2c56d8'), n = near ? 14 : 7;
    for (const [u, d] of mid ? [[17.7, 1.8], [19.2, 1.7], [20.5, 2.2], [18.4, 3.6], [19.9, 3.8]] : [[19, 2]]) {
      const c = at(u, d), q = (i, r, y) => [c[0] + Math.cos(i / n * 6.2832) * r, y, c[1] + Math.sin(i / n * 6.2832) * r], outline = [[.12, .45], [.55, .95], [.55, 2.2], [.3, 2.45], [.06, 2.5]];
      for (let i = 0; i < n; i++) {
        const s = .5 + .5 * Math.cos((i + .5) / n * 6.2832 - 2.2), tint = steel.map((v, j) => v * s ** 3 * .8 + glow[j] * (.25 + .35 * s));
        for (let j = 0; j < 4; j++) { const [r0, y0] = outline[j], [r1, y1] = outline[j + 1]; G.room([q(i, r0, y0), q(i + 1, r0, y0), q(i + 1, r1, y1), q(i, r1, y1)], tint.map(v => v * [.55, 1, .8, .6][j])); }
      }
      if (near) for (let i = 0; i < 4; i++) { const p = q(i * n / 4 + .5, .42, 0); G.crate(p[0], p[2], .06, .06, .06, 1, steel.map(v => v * .35)); }
    }
    if (mid) G.room([on(at(16.8, 5), .06), on(at(16.8, .4), .06), on(at(16.8, .4), BAND), on(at(16.8, 5), BAND)], rgb(T, '#16306e'));
    if (near) {
      const table = (p, y, r) => { G.crate(p[0], p[1], 1.5, .7, y + .7, y + .76, wood, { rot: r }); for (const s of [-.6, .6]) G.crate(p[0] + Math.cos(r) * s, p[1] + Math.sin(r) * s, .07, .5, y, y + .7, dark, { rot: r }); for (const s of [-.65, .65]) G.crate(p[0] - Math.sin(r) * s, p[1] + Math.cos(r) * s, 1.4, .28, y + .42, y + .47, wood, { rot: r }); };
      for (let i = 0; i < 8; i++) table(at(1.6 + i * 1.95 + (i > 1 ? 1.6 : 0), 2.1 + (i % 2) * 2), .06, rf + 1.57);
      for (const [x, z] of [[18.5, 15.8], [21.4, 14.8], [24.2, 13.6], [20, 18.6], [23.2, 17.6], [26.4, 16.6]]) table([x, z], DECK, rf);
      for (const [x, z] of [[8, 11.2], [11, 10.6], [7, 14], [10.4, 15.6], [14, 19.4], [14.2, 10], [17.2, 9.6]]) table([x, z], DECK, rf);
      const bulbs = [];
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const p = at(1.4 + i * 1.75, 1.6 + j * 2.1); bulbs.push([p[0], 2.45 - rand() * .25, p[1], '#ffcf8a']); }
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const p = mix(mix(UPPER[0], UPPER[1], (i + .5) / 9), mix(UPPER[3], UPPER[2], (i + .5) / 9), .12 + j * .24); bulbs.push([p[0], roofY(...p) - GUT - .45, p[1], '#ffcf8a']); }
      k.bulbs(bulbs, .055, 2.2);
    }
    G.finish();
  },
}];
