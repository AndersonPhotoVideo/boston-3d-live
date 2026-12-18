import { SURF, PROFILE, disc } from './kit.js';
import { FRONT, MASS, OUTLINE } from './theatres-data.js';
import { xyz, pane, slab, face, sideFace, dots, frame, zig, archBand, doors, glazing, poster, lamp, blank, flat, shell, FR } from './theatres-parts.js';

// Paramount Theatre, 559 Washington St (1932, Art Deco): pale grey limestone front, fluted pier, black lattice windows, the
// navy blade sign and the stepped, bulb-lined marquee. Drawn from Wikimedia Commons photographs (refs/paramount/).
const PARA = FRONT.paramount[0][1];
const stoneP = '#c2c4c0', pier = '#b9bbb7', navy = '#1b2652', gold = '#f2b83a', red = '#d8333c', pink = '#f7a3b2';

// The blade: 3.7 m wide, 20 m tall, navy with a chevron top and a stepped foot, PARAMOUNT in pink neon, a gold-bulb border.
function blade(k, f, s, d0, d1, y0, y1) {
  const dm = (d0 + d1) / 2, T = .25, w = d1 - d0, step = .7, tip = y1 + 1.0, face0 = y0 + 2.1;
  // body: a main block, the chevron crown and three steps at the foot, each as a slab with two faces and edges
  const rects = [[d0, d1, face0, y1], [d0 + step * .5, d1 - step * .5, face0 - .7, face0], [d0 + step, d1 - step, face0 - 1.4, face0 - .7], [d0 + step * 1.5, d1 - step * 1.5, y0, face0 - 1.4]];
  for (const [a, b, ya, yb] of rects) slab(k, f, s - T, s + T, a, b, ya, yb, navy);
  k.poly([xyz(f, s + T, d0, y1), xyz(f, s + T, d1, y1), xyz(f, s + T, dm, tip)], navy, 0, [f.u[0], 0, f.u[1]]);
  k.poly([xyz(f, s - T, d0, y1), xyz(f, s - T, d1, y1), xyz(f, s - T, dm, tip)], navy, 0, [-f.u[0], 0, -f.u[1]]);
  k.poly([xyz(f, s - T, d0, y1), xyz(f, s + T, d0, y1), xyz(f, s + T, dm, tip), xyz(f, s - T, dm, tip)], navy, 0, [-f.n[0] * 1.0, .8, -f.n[1] * 1.0]);
  k.poly([xyz(f, s - T, d1, y1), xyz(f, s + T, d1, y1), xyz(f, s + T, dm, tip), xyz(f, s - T, dm, tip)], navy, 0, [f.n[0], .8, f.n[1]]);
  const h = tip - y0, draw = (ctx, W, H) => {
    const X = d => (d - d0) / w * W, Y = y => (tip - y) / h * H;      // facade metres to canvas
    const lw = W * .68;                                                // lettered column; the rest holds the medallions
    ctx.strokeStyle = gold; ctx.lineWidth = W * .018;
    // border follows the chevron, the sides and the stepped foot
    const edge = [[d0, face0], [d0, y1], [dm, tip - .12], [d1, y1], [d1, face0], [d1 - step * .5, face0], [d1 - step * .5, face0 - .7], [d1 - step, face0 - .7], [d1 - step, face0 - 1.4], [d1 - step * 1.5, face0 - 1.4], [d1 - step * 1.5, y0 + .1], [d0 + step * 1.5, y0 + .1], [d0 + step * 1.5, face0 - 1.4], [d0 + step, face0 - 1.4], [d0 + step, face0 - .7], [d0 + step * .5, face0 - .7], [d0 + step * .5, face0], [d0, face0]];
    for (let i = 0; i < edge.length - 1; i++) dots(ctx, X(edge[i][0]) + (edge[i][0] === d0 ? 5 : edge[i][0] === d1 ? -5 : 0), Y(edge[i][1]), X(edge[i + 1][0]) + (edge[i + 1][0] === d0 ? 5 : edge[i + 1][0] === d1 ? -5 : 0), Y(edge[i + 1][1]), W * .016, gold, '#ffd978');
    // wavy neon rule between letters and medallions
    ctx.strokeStyle = '#ee7a3c'; ctx.lineWidth = W * .022; ctx.beginPath(); for (let y = Y(y1 - .3); y < Y(face0 + .2); y += 4) ctx.lineTo(lw + Math.sin(y / 6) * W * .018, y); ctx.stroke();
    ctx.strokeStyle = '#ffd04a'; ctx.lineWidth = W * .01; ctx.beginPath(); for (let y = Y(y1 - .3); y < Y(face0 + .2); y += 4) ctx.lineTo(lw + W * .035 + Math.sin(y / 6 + 1) * W * .018, y); ctx.stroke();
    // letters: red neon tubes round a pale pink core, bars between them
    ctx.font = `bold ${lw * .8}px Arial Black, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const word = 'PARAMOUNT', top = Y(y1 - .45) + lw * .32, bot = Y(face0 + .5) - lw * .32, st = (bot - top) / (word.length - 1);
    [...word].forEach((c, i) => {
      const y = top + i * st, x = lw * .5 + W * .02;
      ctx.lineWidth = lw * .1; ctx.strokeStyle = '#e04058'; ctx.strokeText(c, x, y); ctx.lineWidth = lw * .04; ctx.strokeStyle = '#fff0f2'; ctx.strokeText(c, x, y); ctx.fillStyle = pink; ctx.fillText(c, x, y);
      if (i) { ctx.fillStyle = '#eaf0fa'; ctx.fillRect(lw * .06, y - st / 2 - 1.5, lw * .88, 3); }
    });
    // medallions on the right-hand band
    const cx = lw + (W - lw) * .55;
    ['#d8506c', '#f2c23a', '#e8803a', '#d8506c', '#f2c23a', '#e8803a', '#d8506c'].forEach((c, i) => { const y = Y(y1 - 1.6) + i * (Y(face0 + 1.5) - Y(y1 - 1.6)) / 6; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, y, W * .045, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 2; ctx.stroke(); });
  };
  sideFace(k, f, s + T + .01, (y0 + tip) / 2, dm, w, h, 1, draw, { px: 256, glow: .55 });
  sideFace(k, f, s - T - .01, (y0 + tip) / 2, dm, w, h, -1, draw, { px: 256, glow: .55 });
  // iron brackets back to the wall
  for (const y of [y0 + 3, y1 - 3]) k.box(...f.at(s, (0 + d0) / 2), .12, d0, y, y + .12, '#2a2c30', { rot: f.rot, metal: true });
}

// One tier of the marquee: a navy body with a lit front. `paint(ctx, W, H)` draws the face; w x h metres, face d out.
function tier(k, f, s0, s1, d0, d1, y0, y1, paint, { px = 40, glow = .38, sides = true } = {}) {
  slab(k, f, s0, s1, d0, d1, y0, y1, navy, { metal: true });
  face(k, f, (s0 + s1) / 2, (y0 + y1) / 2, d1 + .02, s1 - s0, y1 - y0, paint, { px: Math.round((s1 - s0) * px), glow });
  if (sides) for (const [s, dir] of [[s0 - .02, -1], [s1 + .02, 1]]) sideFace(k, f, s, (y0 + y1) / 2, (d0 + d1) / 2, d1 - d0, y1 - y0, dir, (ctx, W, H) => { ctx.fillStyle = navy; ctx.fillRect(0, 0, W, H); frame(ctx, W * .08, H * .15, W * .84, H * .7, Math.max(2, H * .09), gold, red); }, { px: 64, glow });
}
const nameBoard = (ctx, W, H) => {            // PARAMOUNT in gold capitals on navy, deco chevrons either side
  ctx.fillStyle = navy; ctx.fillRect(0, 0, W, H); frame(ctx, 4, 4, W - 8, H - 8, H * .06, gold, red);
  ctx.fillStyle = '#f6d878'; ctx.font = `bold ${H * .52}px Arial Black, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PARAMOUNT', W / 2, H * .54);
};

export const paramount = {
  name: 'Paramount Theatre', home: 'common', anchor: [231, 186], height: 31.6, outline: OUTLINE.paramount, error: [.2, 1, 3.5],
  build(k) {
    const f = FR.para, mid = k.lod < 2, L = f.L;
    k.prism(PARA, 0, 25.5, shell(f, blank(stoneP, SURF.CONCRETE), blank()), flat('#b0b2ae'));
    for (const [h, ring] of MASS.paramount) k.prism(ring, 0, h, blank(), flat());
    blade(k, f, 9.4, .5, 4.2, 10.6, 29.6);
    if (!mid) return;
    k.sweep(PARA, 25.5, PROFILE.cornice, '#d2d3cf', { finish: SURF.ASHLAR });
    // ---- the front: a dark polished granite base, then limestone with the fluted pier, lattice windows and medallions
    pane(k, f, 0, L, 0, 3.4, '#3a3c41', { finish: SURF.ASHLAR });
    slab(k, f, 0, L, -.05, .3, 3.3, 3.55, '#9a9c9a', { finish: SURF.ASHLAR });
    slab(k, f, 0, 8.4, -3, .2, 25.5, 26.7, pier); slab(k, f, 0, 5.4, -3, .2, 26.7, 27.7, pier); slab(k, f, 0, 2.8, -3, .2, 27.7, 28.3, pier);    // stepped parapet at the south end
    slab(k, f, 14.2, L, -3, .2, 25.5, 26.2, pier);
    // fluted pier: stepped back, grooved by thin ribs
    slab(k, f, 11.8, 13.1, 0, .22, 3.5, 25.5, pier);
    for (let i = 0; i < 9; i++) slab(k, f, 11.95 + i * .115, 11.95 + i * .115 + .06, .22, .3, 3.5, 25.2, '#a9aba8');
    slab(k, f, 11.7, 13.2, 0, .35, 25.1, 25.5, pier);
    // zigzag banding at the head of the pier and below the parapet
    face(k, f, 18.5, 22.4, .08, 6.2, 1.3, (ctx, W, H) => { zig(ctx, 6, W - 6, H * .5, H * .32, W / 22, '#8a8d8d', 5); zig(ctx, 6, W - 6, H * .5, H * .32, W / 22, 'rgba(255,255,255,.5)', 1.5); }, { px: 512 });
    // black lattice windows (tall slot at the south end, the big one right of the blade)
    const lattice = (ctx, W, H) => { ctx.fillStyle = '#26282d'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#5a5f69'; ctx.lineWidth = 2;
      for (let y = 0; y < H; y += W * 1.3) for (let x = 0; x < W; x += W / 2) { ctx.beginPath(); ctx.moveTo(x, y + W * .65); ctx.lineTo(x + W / 4, y); ctx.lineTo(x + W / 2, y + W * .65); ctx.lineTo(x + W / 4, y + W * 1.3); ctx.closePath(); ctx.stroke(); }
      ctx.strokeStyle = '#8b909a'; ctx.lineWidth = 3; ctx.strokeRect(2, 2, W - 4, H - 4); };
    pane(k, f, 1.5, 3.1, 8.5, 21.6, '#8f9190', { d: .07 }); face(k, f, 2.3, 15.05, .09, 1.4, 13, lattice, { px: 96 });
    pane(k, f, 17.0, 19.9, 7.6, 20.2, '#8f9190', { d: .07 }); face(k, f, 18.45, 13.9, .09, 2.6, 12.4, lattice, { px: 128 });
    // medallions: a ring of relief round a disc
    for (const [s, y, r] of [[18.3, 22.4, 1.1], [3.3, 21.0, 1.0]]) {
      archBand(k, f, s, y, r, r + .22, 0, .14, '#a2a5a3', { finish: SURF.ASHLAR, a0: 0, a1: Math.PI * 2, seg: 20 });
      disc(k, ...xyz(f, s, .08, y), r, f.n, '#8e918f', { finish: SURF.ASHLAR });
      disc(k, ...xyz(f, s, .12, y), r * .62, f.n, '#b6b8b5', { finish: SURF.ASHLAR });
    }
    // ---- the marquee: stepped Art Deco tiers in navy, gold and red, every edge a row of bulbs
    const M0 = 1.0, M1 = L - .8, D = 3.0, Y0 = 3.75, Y1 = 6.5;
    k.poly([xyz(f, M0, 0, Y0), xyz(f, M1, 0, Y0), xyz(f, M1, D, Y0), xyz(f, M0, D, Y0)], '#e6b04a', 0, [0, -1, 0], true);          // gold soffit
    tier(k, f, M0, M1, 0, D, Y0, Y1, (ctx, W, H) => {                                                                                     // the long front: bulbs above and below a bright message band
      ctx.fillStyle = '#5a1620'; ctx.fillRect(0, 0, W, H);
      const r = H * .05;
      for (const [y, c, c2] of [[.05, red, '#ff9a8a'], [.14, gold, '#ffe58a'], [.23, '#f09a2a', '#ffd070'], [.77, '#f09a2a', '#ffd070'], [.86, gold, '#ffe58a'], [.95, red, '#ff9a8a']]) dots(ctx, r * 1.5, H * y, W - r * 1.5, H * y, r, c, c2);
      ctx.fillStyle = '#2a1018'; ctx.fillRect(W * .028, H * .29, W * .624, H * .42); ctx.fillStyle = '#fffaf0'; ctx.fillRect(W * .035, H * .32, W * .61, H * .36);
      ctx.fillStyle = '#e9e2d2'; for (let i = 0; i < 3; i++) ctx.fillRect(W * .06, H * (.38 + i * .1), W * (.55 - i * .12), H * .03);
      ctx.fillStyle = '#16171b'; ctx.fillRect(W * .68, H * .28, W * .29, H * .44); ctx.strokeStyle = gold; ctx.lineWidth = 3; ctx.strokeRect(W * .68, H * .28, W * .29, H * .44);
      ctx.fillStyle = '#ffcc55'; for (let i = 0; i < 3; i++) ctx.fillRect(W * .71, H * (.35 + i * .1), W * (.2 - i * .03), H * .045);
    }, { px: 80 });
    tier(k, f, 2.6, 12.0, .5, D - .5, Y1, 8.3, (ctx, W, H) => {                                                                           // second tier with the name board, chevrons either side
      nameBoard(ctx, W, H);
      ctx.strokeStyle = gold; ctx.lineWidth = 3; for (const x of [W * .1, W * .9]) { ctx.beginPath(); ctx.moveTo(x - 10, H * .3); ctx.lineTo(x, H * .5); ctx.lineTo(x - 10, H * .7); ctx.stroke(); }
    }, { px: 80 });
    tier(k, f, 4.4, 10.2, .9, D - 1.0, 8.3, 9.4, (ctx, W, H) => { ctx.fillStyle = navy; ctx.fillRect(0, 0, W, H); frame(ctx, 3, 3, W - 6, H - 6, H * .08, gold, red); zig(ctx, W * .1, W * .9, H * .5, H * .2, W / 14, '#e8d080', 3); }, { px: 70 });
    tier(k, f, 15.3, M1, .5, D - .3, Y1, 8.9, (ctx, W, H) => { ctx.fillStyle = navy; ctx.fillRect(0, 0, W, H); frame(ctx, 3, 3, W - 6, H - 6, H * .06, gold, red); ctx.fillStyle = '#f6d878'; ctx.font = `bold ${H * .38}px Arial Black, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PARAMOUNT', W / 2, H * .53); }, { px: 90 });
    tier(k, f, 16.6, M1 - 1.0, .9, D - .7, 8.9, 10.5, (ctx, W, H) => { ctx.fillStyle = navy; ctx.fillRect(0, 0, W, H); frame(ctx, 3, 3, W - 6, H - 6, H * .07, gold, red); zig(ctx, W * .12, W * .88, H * .5, H * .2, W / 12, '#e8d080', 3); }, { px: 80 });
    tier(k, f, 18.4, M1 - 2.6, 1.2, D - 1.2, 10.5, 11.6, (ctx, W, H) => { ctx.fillStyle = navy; ctx.fillRect(0, 0, W, H); frame(ctx, 3, 3, W - 6, H - 6, H * .09, gold, red); }, { px: 80 });
    // rods to the wall
    for (const s of [3.4, 21]) { k.box(...f.at(s, D / 2), .1, D, 6.5, 6.62, '#2a2c30', { rot: f.rot, metal: true }); }
    // ---- entrances under the canopy
    doors(k, f, 6.2, 2.1, 2.55); doors(k, f, 12.3, 2.1, 2.55); doors(k, f, 18.4, 2.1, 2.55);
    glazing(k, f, 8.6, 10.2, .95, 2.4, { label: 'BOX OFFICE' }); glazing(k, f, 14.4, 16.0, .95, 2.4, { label: 'TICKETS' });
    poster(k, f, 3.3, .9, 1.4, 1.9, 0); poster(k, f, 21.2, .9, 1.4, 1.9, 1);
    // ---- lamps at the kerb
    for (const s of [.5, L * .5, L - .5]) { const [x, z] = f.at(s, 3.3); lamp(k, x, z, f.rot); }
  },
};
