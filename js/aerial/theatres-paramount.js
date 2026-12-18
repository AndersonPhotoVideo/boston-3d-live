import { SURF, PROFILE, disc } from './kit.js';
import { FRONT, MASS, OUTLINE } from './theatres-data.js';
import { xyz, pane, slab, face, sideFace, zig, archBand, doors, glazing, poster, lamp, blank, flat, shell, bulbLine, bulbBox, reveal, FR } from './theatres-parts.js';

// Paramount Theatre, 559 Washington St (1932, Art Deco): pale grey limestone front, fluted pier, black lattice windows set in
// deep reveals, recessed entrances under a stepped marquee, and the blue blade sign. Drawn from Wikimedia Commons photographs
// (refs/paramount/). Every bulb on the blade and marquee is a real lit lamp (Kit.bulbs), not paint.
const PARA = FRONT.paramount[0][1];
const faceBlue = '#08134e', faceDk = '#050b34';
const stoneP = '#c2c4c0', pier = '#b9bbb7', blue = '#0b1544', blueDk = '#070e2c', gold = '#ffb52e', orange = '#ff8a1c', cream = '#fff1cf', warm = '#ffe9b0', red = '#e23a3a';
const AMBER = [gold, orange, gold, warm];

// The blade: 3.7 m wide, 19 m tall, deep blue with a chevron top and a stepped foot, cream letters, a thick gold-and-orange bulb border.
function blade(k, f, s, d0, d1, y0, y1, bulbs) {
  const dm = (d0 + d1) / 2, T = .25, w = d1 - d0, step = .7, tip = y1 + 1.0, face0 = y0 + 2.1;
  const rects = [[d0, d1, face0, y1], [d0 + step * .5, d1 - step * .5, face0 - .7, face0], [d0 + step, d1 - step, face0 - 1.4, face0 - .7], [d0 + step * 1.5, d1 - step * 1.5, y0, face0 - 1.4]];
  for (const [a, b, ya, yb] of rects) slab(k, f, s - T, s + T, a, b, ya, yb, blue);
  k.poly([xyz(f, s + T, d0, y1), xyz(f, s + T, d1, y1), xyz(f, s + T, dm, tip)], blue, 0, [f.u[0], 0, f.u[1]]);
  k.poly([xyz(f, s - T, d0, y1), xyz(f, s - T, d1, y1), xyz(f, s - T, dm, tip)], blue, 0, [-f.u[0], 0, -f.u[1]]);
  k.poly([xyz(f, s - T, d0, y1), xyz(f, s + T, d0, y1), xyz(f, s + T, dm, tip), xyz(f, s - T, dm, tip)], blue, 0, [-f.n[0], .8, -f.n[1]]);
  k.poly([xyz(f, s - T, d1, y1), xyz(f, s + T, d1, y1), xyz(f, s + T, dm, tip), xyz(f, s - T, dm, tip)], blue, 0, [f.n[0], .8, f.n[1]]);
  const h = tip - y0, inset = .17;
  // the border, as (d, y) corner points, inset from the silhouette; the same on both faces
  const edge = [[d0 + inset, face0], [d0 + inset, y1], [dm, tip - inset - .1], [d1 - inset, y1], [d1 - inset, face0], [d1 - step * .5 - inset, face0], [d1 - step * .5 - inset, face0 - .7], [d1 - step - inset, face0 - .7], [d1 - step - inset, face0 - 1.4], [d1 - step * 1.5 - inset, face0 - 1.4], [d1 - step * 1.5 - inset, y0 + inset],
    [d0 + step * 1.5 + inset, y0 + inset], [d0 + step * 1.5 + inset, face0 - 1.4], [d0 + step + inset, face0 - 1.4], [d0 + step + inset, face0 - .7], [d0 + step * .5 + inset, face0 - .7], [d0 + step * .5 + inset, face0], [d0 + inset, face0]];
  const draw = dir => (ctx, W, H) => {
    // canvas x runs against d on the north face and with it on the south face
    const X = d => (dir > 0 ? (d1 - d) : (d - d0)) / w * W, Y = y => (tip - y) / h * H;
    ctx.fillStyle = faceBlue; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#e8821e'; ctx.lineWidth = W * .075; ctx.lineJoin = 'miter'; ctx.beginPath(); edge.forEach(([d, y], i) => i ? ctx.lineTo(X(d), Y(y)) : ctx.moveTo(X(d), Y(y))); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = '#ffc94a'; ctx.lineWidth = W * .02; ctx.stroke();
    const lw = W * .66;                                                                           // lettered column; the right hand band holds the chasing lights
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold ${lw * .84}px Arial Black, Arial, sans-serif`;
    const word = 'PARAMOUNT', top = Y(y1 - .5) + lw * .34, bot = Y(face0 + .55) - lw * .34, st = (bot - top) / (word.length - 1);
    [...word].forEach((c, i) => {
      const yy = top + i * st, xx = lw * .5 + W * .1;
      ctx.lineJoin = 'round'; ctx.lineWidth = lw * .1; ctx.strokeStyle = '#ff7a3a'; ctx.strokeText(c, xx, yy);
      ctx.fillStyle = cream; ctx.fillText(c, xx, yy);
      if (i) { ctx.fillStyle = '#ffd9a0'; ctx.fillRect(lw * .16, yy - st / 2 - 2, lw * .92, 4); }
    });
    // the chasing band: three wavy tubes, orange, yellow, orange, beside a column of round medallions
    const bx = lw + W * .18, y0c = Y(y1 - .35), y1c = Y(face0 + .4);
    [['#ff8a1c', 0, 8], ['#ffd23a', W * .045, 5], ['#ff8a1c', W * .09, 8]].forEach(([c, o, lwd]) => { ctx.strokeStyle = c; ctx.lineWidth = lwd; ctx.beginPath(); for (let y = y0c; y < y1c; y += 3) ctx.lineTo(bx + o + Math.sin(y / 7 + o) * W * .018, y); ctx.stroke(); });
    const cx = lw + W * .39;
    for (let i = 0; i < 7; i++) { const y = y0c + 22 + i * (y1c - y0c - 44) / 6; ctx.fillStyle = ['#e8506c', '#ffc23a', '#ff8a2a'][i % 3]; ctx.beginPath(); ctx.arc(cx, y, W * .036, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 2; ctx.stroke(); }
  };
  sideFace(k, f, s + T + .01, (y0 + tip) / 2, dm, w, h, 1, draw(1), { px: 256, glow: .3 });
  sideFace(k, f, s - T - .01, (y0 + tip) / 2, dm, w, h, -1, draw(-1), { px: 256, glow: .3 });
  for (const y of [y0 + 3, y1 - 3]) k.box(...f.at(s, d0 / 2), .12, d0, y, y + .12, '#2a2c30', { rot: f.rot, metal: true });
  // lamps: a thick border on both faces, and two lines down the chasing band
  for (const sd of [T + .05, -T - .05]) {
    for (let i = 0; i < edge.length; i++) bulbLine(bulbs, f, [s + sd, ...edge[i]], [s + sd, ...edge[(i + 1) % edge.length]], .27, AMBER);
  }
}

// One tier of the marquee: a blue body with a lit front. `paint(ctx, W, H)` draws the face; w x h metres, face d1 out.
function tier(k, f, s0, s1, d0, d1, y0, y1, paint, { px = 40, glow = .3, sides = true } = {}) {
  slab(k, f, s0, s1, d0, d1, y0, y1, blue, { metal: true });
  face(k, f, (s0 + s1) / 2, (y0 + y1) / 2, d1 + .02, s1 - s0, y1 - y0, paint, { px: Math.round((s1 - s0) * px), glow });
  if (sides) for (const [s, dir] of [[s0 - .02, -1], [s1 + .02, 1]]) sideFace(k, f, s, (y0 + y1) / 2, (d0 + d1) / 2, d1 - d0, y1 - y0, dir, (ctx, W, H) => { ctx.fillStyle = faceDk; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#e8821e'; ctx.lineWidth = H * .12; ctx.strokeRect(W * .06, H * .14, W * .88, H * .72); }, { px: 64, glow });
}
const nameBoard = (ctx, W, H) => {            // PARAMOUNT in cream capitals on blue inside a gold rule
  ctx.fillStyle = faceDk; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#e8821e'; ctx.lineWidth = H * .1; ctx.strokeRect(H * .07, H * .07, W - H * .14, H * .86);
  ctx.fillStyle = '#ffe9a8'; ctx.font = `bold ${H * .5}px Arial Black, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PARAMOUNT', W / 2, H * .54);
};
const panelBlue = (ctx, W, H) => { ctx.fillStyle = faceDk; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#e8821e'; ctx.lineWidth = H * .14; ctx.strokeRect(H * .1, H * .12, W - H * .2, H * .76); };

export const paramount = {
  name: 'Paramount Theatre', home: 'common', anchor: [231, 186], height: 31.6, outline: OUTLINE.paramount, error: [.2, 1, 3.5],
  build(k) {
    const f = FR.para, mid = k.lod < 2, L = f.L, bulbs = [];
    k.prism(PARA, 0, 25.5, shell(f, blank(stoneP, SURF.CONCRETE), blank()), flat('#b0b2ae'));
    for (const [h, ring] of MASS.paramount) k.prism(ring, 0, h, blank(), flat());
    blade(k, f, 9.4, .5, 4.2, 10.6, 29.6, bulbs);
    if (!mid) { k.bulbs(bulbs, .1); return; }
    k.sweep(PARA, 25.5, PROFILE.cornice, '#d2d3cf', { finish: SURF.ASHLAR });
    // ---- the front: polished granite base, limestone with the fluted pier, black lattice windows deep in their reveals
    pane(k, f, 0, L, 0, 3.4, '#3a3c41', { finish: SURF.ASHLAR });
    slab(k, f, 0, 8.4, -3, .2, 25.5, 26.7, pier); slab(k, f, 0, 5.4, -3, .2, 26.7, 27.7, pier); slab(k, f, 0, 2.8, -3, .2, 27.7, 28.3, pier);    // stepped parapet at the south end
    slab(k, f, 14.2, L, -3, .2, 25.5, 26.2, pier);
    slab(k, f, 11.8, 13.1, 0, .3, 3.5, 25.5, pier);                                                                                              // the fluted pier, ribbed and standing proud
    for (let i = 0; i < 9; i++) slab(k, f, 11.92 + i * .12, 11.92 + i * .12 + .07, .3, .42, 3.5, 25.2, '#a2a5a2');
    slab(k, f, 11.65, 13.25, 0, .5, 25.0, 25.5, pier);
    slab(k, f, 10.6, 14.3, 0, .18, 3.5, 25.5, '#c9cbc7', { finish: SURF.ASHLAR });                                                               // a wider shallow pilaster behind it
    for (const y of [7.2, 21.1]) slab(k, f, 0, L, 0, .35, y, y + .25, '#cfd1cd', { finish: SURF.ASHLAR });                                       // string courses that catch the light
    face(k, f, 18.5, 22.4, .08, 6.2, 1.3, (ctx, W, H) => { zig(ctx, 6, W - 6, H * .5, H * .32, W / 22, '#8a8d8d', 5); zig(ctx, 6, W - 6, H * .5, H * .32, W / 22, 'rgba(255,255,255,.5)', 1.5); }, { px: 512 });
    const lattice = (ctx, W, H) => { ctx.fillStyle = '#26282d'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#5a5f69'; ctx.lineWidth = 2;
      for (let y = 0; y < H; y += W * 1.3) for (let x = 0; x < W; x += W / 2) { ctx.beginPath(); ctx.moveTo(x, y + W * .65); ctx.lineTo(x + W / 4, y); ctx.lineTo(x + W / 2, y + W * .65); ctx.lineTo(x + W / 4, y + W * 1.3); ctx.closePath(); ctx.stroke(); }
      ctx.strokeStyle = '#8b909a'; ctx.lineWidth = 3; ctx.strokeRect(2, 2, W - 4, H - 4); };
    for (const [s0, s1, y0, y1, px] of [[1.5, 3.1, 8.5, 21.6, 96], [17.0, 19.9, 7.6, 20.2, 128]]) {
      pane(k, f, s0, s1, y0, y1, '#15171b', { d: .05 });
      face(k, f, (s0 + s1) / 2, (y0 + y1) / 2, .07, s1 - s0, y1 - y0, lattice, { px });
      reveal(k, f, s0, s1, y0, y1, { depth: .45, thick: .32, colour: '#aeb0ac' });
    }
    for (const [s, y, r] of [[18.3, 23.4, 1.1], [3.3, 21.0, 1.0]]) {
      archBand(k, f, s, y, r, r + .24, 0, .2, '#a2a5a3', { finish: SURF.ASHLAR, a0: 0, a1: Math.PI * 2, seg: 20 });
      disc(k, ...xyz(f, s, .12, y), r, f.n, '#8e918f', { finish: SURF.ASHLAR });
      disc(k, ...xyz(f, s, .16, y), r * .62, f.n, '#b6b8b5', { finish: SURF.ASHLAR });
    }
    // ---- recessed entrances: polished piers and a lintel make deep bays, with the doors at the back and lamps in the soffit
    const M0 = 1.0, M1 = L - .8, D = 3.0, Y0 = 3.75, Y1 = 6.5;
    for (const s of [.9, 4.7, 7.7, 10.9, 13.7, 16.9, 20.0, 23.2]) slab(k, f, s - .3, s + .3, 0, .95, 0, 3.4, '#2e3036', { finish: SURF.ASHLAR });
    slab(k, f, 0, L, 0, .95, 3.4, Y0, '#2e3036', { finish: SURF.ASHLAR });
    doors(k, f, 6.2, 2.1, 2.55, { d: .12 }); doors(k, f, 12.3, 2.1, 2.55, { d: .12 }); doors(k, f, 18.45, 2.1, 2.55, { d: .12 });
    glazing(k, f, 8.5, 10.1, .95, 2.4, { label: 'BOX OFFICE' }); glazing(k, f, 14.3, 15.9, .95, 2.4, { label: 'TICKETS' });
    poster(k, f, 2.9, .9, 1.4, 1.9, 0); poster(k, f, 21.6, .9, 1.4, 1.9, 1);
    for (const [a, b] of [[.9, 4.7], [4.7, 7.7], [7.7, 10.9], [10.9, 13.7], [13.7, 16.9], [16.9, 20], [20, 23.2]]) bulbLine(bulbs, f, [a + .6, .5, 3.33], [b - .6, .5, 3.33], .55, [warm]);          // lights in the bay soffits
    // ---- the marquee: a sloping, stepped crown over a deep soffit, every edge a row of lamps
    k.poly([xyz(f, M0, 0, Y0), xyz(f, M1, 0, Y0), xyz(f, M1, D, Y0), xyz(f, M0, D, Y0)], '#e6b04a', 0, [0, -1, 0], true);                          // gilded soffit
    for (const d of [1.2, 2.2]) bulbLine(bulbs, f, [M0 + .5, d, Y0 - .06], [M1 - .5, d, Y0 - .06], .7, [warm]);                                    // soffit lights
    bulbLine(bulbs, f, [M0 + .5, D - .1, Y0 - .06], [M1 - .5, D - .1, Y0 - .06], .35, AMBER);
    tier(k, f, M0, M1, 0, D, Y0, Y1, (ctx, W, H) => {                                                                                         // the long front: a bright message band and the black message board
      ctx.fillStyle = '#4a1c0e'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2a1018'; ctx.fillRect(W * .028, H * .29, W * .624, H * .42); ctx.fillStyle = '#fffaf0'; ctx.fillRect(W * .035, H * .32, W * .61, H * .36);
      ctx.fillStyle = '#e9e2d2'; for (let i = 0; i < 3; i++) ctx.fillRect(W * .06, H * (.38 + i * .1), W * (.55 - i * .12), H * .03);
      ctx.fillStyle = '#16171b'; ctx.fillRect(W * .68, H * .26, W * .29, H * .48); ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(W * .68, H * .26, W * .29, H * .48);
      ctx.fillStyle = '#ffcc55'; for (let i = 0; i < 3; i++) ctx.fillRect(W * .71, H * (.35 + i * .1), W * (.2 - i * .03), H * .045);
    }, { px: 80, glow: .2 });
    for (const [y, c] of [[Y1 - .15, AMBER], [Y1 - .42, [orange, gold]], [Y1 - .69, [gold, warm]], [Y0 + .69, [gold, warm]], [Y0 + .42, [orange, gold]], [Y0 + .15, [red, gold, red, orange]]]) bulbLine(bulbs, f, [M0 + .15, D + .05, y], [M1 - .15, D + .05, y], .26, c);
    // sloping top: a blue ramp up from the front edge, a gold lip, two rows of lamps on the slope
    const rise = .95, back = 1.0;
    k.poly([xyz(f, M0, D, Y1), xyz(f, M1, D, Y1), xyz(f, M1, back, Y1 + rise), xyz(f, M0, back, Y1 + rise)], blueDk, 0, [f.n[0] * .6, .8, f.n[1] * .6], true);
    for (const [s, dir] of [[M0, -1], [M1, 1]]) k.poly([xyz(f, s, D, Y1), xyz(f, s, back, Y1), xyz(f, s, back, Y1 + rise)], blue, 0, [f.u[0] * dir, 0, f.u[1] * dir]);
    for (const t of [.2, .55]) bulbLine(bulbs, f, [M0 + .3, D - t * (D - back) - .02, Y1 + t * rise + .06], [M1 - .3, D - t * (D - back) - .02, Y1 + t * rise + .06], .35, [gold, '#ffe58a']);
    // the left tower: name board with a stepped, zigzag crown
    tier(k, f, 2.6, 12.0, .6, D - .5, Y1 + rise, 8.5, (ctx, W, H) => { nameBoard(ctx, W, H); ctx.strokeStyle = gold; ctx.lineWidth = 3; for (const x of [W * .09, W * .91]) { ctx.beginPath(); ctx.moveTo(x - 10, H * .3); ctx.lineTo(x, H * .5); ctx.lineTo(x - 10, H * .7); ctx.stroke(); } }, { px: 80 });
    bulbBox(bulbs, f, 2.75, 11.85, Y1 + rise + .12, 8.4, D - .45, .3, AMBER);
    tier(k, f, 4.4, 10.2, 1.0, D - 1.1, 8.5, 9.6, (ctx, W, H) => { panelBlue(ctx, W, H); zig(ctx, W * .12, W * .88, H * .5, H * .2, W / 14, '#ffe9a8', 3); }, { px: 70 });
    bulbBox(bulbs, f, 4.5, 10.1, 8.6, 9.55, D - 1.05, .3, AMBER);
    // the right-hand sub-sign: a boxed PARAMOUNT board over the black message display, with a stepped crest at the far end
    tier(k, f, 17.6, M1, .6, D - .3, Y1 + rise, 9.2, (ctx, W, H) => { nameBoard(ctx, W, H); }, { px: 90 });
    bulbBox(bulbs, f, 17.75, M1 - .15, Y1 + rise + .12, 9.1, D - .25, .3, AMBER);
    tier(k, f, 21.2, M1, .9, D - 1.0, 9.2, 10.7, (ctx, W, H) => { panelBlue(ctx, W, H); zig(ctx, W * .12, W * .88, H * .5, H * .2, W / 8, '#ffe9a8', 3); }, { px: 70 });
    bulbBox(bulbs, f, 21.3, M1 - .1, 9.3, 10.6, D - .95, .3, AMBER);
    tier(k, f, 22.2, M1, 1.2, D - 1.5, 10.7, 12.0, panelBlue, { px: 70 });
    bulbBox(bulbs, f, 22.3, M1 - .1, 10.8, 11.9, D - 1.45, .3, [orange, gold]);
    for (const s of [3.4, 21]) k.box(...f.at(s, D / 2), .1, D, 6.5, 6.62, '#2a2c30', { rot: f.rot, metal: true });
    // ---- lamps at the kerb
    for (const s of [.5, L - .5]) { const [x, z] = f.at(s, 3.5); lamp(k, x, z, f.rot); }
    k.bulbs(bulbs, .1);
  },
};
