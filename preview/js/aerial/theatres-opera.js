import { SURF, PROFILE, tidy, inset, disc } from './kit.js';
import { FRONT, OUTLINE } from './theatres-data.js';
import { xyz, pane, slab, course, face, sideFace, dots, archBand, archWindow, boxWindow, doors, glazing, poster, lamp, blank, flat, shell, volumes, FR, stone } from './theatres-parts.js';

// Boston Opera House, 539 Washington St (1928, Benjamin Wistar Morris, white glazed terracotta in the Beaux-Arts manner),
// the granite house to its south under a slate mansard, and the dark bronze-and-glass marquee. Drawn from Wikimedia
// Commons photographs (refs/opera-house/): the red OPERA HOUSE banners hang on iron arms over the marquee.
const OPERA = FRONT.opera, tc = '#e9e5d9', tcShade = '#d7d2c4', tcHi = '#f4f1e8', bronze = '#4a4636', gold = '#d3a64a', mansard = '#5b5f66';
const oFace = { wall: tc, finish: SURF.ASHLAR, glass: '#2f3943', refl: .3, bay: 3.1, floor: 3.35, win: [.5, .66], recess: .5, bars: [1, 2] };
const nFace = { wall: '#aaa9a3', finish: SURF.ASHLAR, glass: '#28313a', refl: .3, bay: 2.4, floor: 3.35, win: [.42, .72], recess: .35, bars: [1, 2] };
const paleTower = { wall: '#cdcac2', finish: SURF.NONE, glass: '#46545f', refl: .35, bay: 3, floor: 3.5, win: [.62, .62], recess: .3, bars: [1, 0] };

// A season banner on a bracket: a red cloth hung at right angles to the wall, a scrolled iron arm above and a bar below.
function banner(k, f, s, d0, d1, y0, y1) {
  const dm = (d0 + d1) / 2, w = d1 - d0, h = y1 - y0, ym = (y0 + y1) / 2;
  slab(k, f, s - .04, s + .04, d0, d1, y0, y1, '#bf2a2c');
  const draw = (ctx, W, H) => {
    ctx.fillStyle = '#c8302f'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#f2b6aa'; ctx.lineWidth = W * .02; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(W * .3, H * .06, W * (.12 + i * .08), Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    ctx.fillStyle = '#f8f0e2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${W * .2}px Georgia, serif`; ctx.fillText('THE', W / 2, H * .17);
    ctx.save(); ctx.translate(W * .31, H * .33); ctx.rotate(Math.PI / 2); ctx.font = `bold ${W * .4}px Georgia, serif`; ctx.fillText('OPERA', 0, 0); ctx.restore();       // OPERA and HOUSE read down the cloth
    ctx.save(); ctx.translate(W * .7, H * .3); ctx.rotate(Math.PI / 2); ctx.font = `bold ${W * .3}px Georgia, serif`; ctx.fillText('HOUSE', 0, 0); ctx.restore();
    ctx.fillStyle = '#dd5a50'; ctx.beginPath(); ctx.arc(W / 2, H * .8, W * .42, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f8f0e2'; ctx.font = `bold ${W * .16}px Arial, sans-serif`; ctx.fillText('LIVE NATION', W / 2, H * .955);
  };
  sideFace(k, f, s + .05, ym, dm, w, h, 1, draw, { px: 192, glow: .1 });
  sideFace(k, f, s - .05, ym, dm, w, h, -1, draw, { px: 192, glow: .1 });
  const I = '#26282a';
  slab(k, f, s - .04, s + .04, 0, d1 + .1, y1 + .05, y1 + .15, I, { metal: true });          // top arm to the wall
  slab(k, f, s - .04, s + .04, d0 - .1, d1 + .1, y0 - .15, y0 - .05, I, { metal: true });      // lower bar
  for (const x of [d0 + .1, d1 - .1]) slab(k, f, s - .04, s + .04, x - .04, x + .04, y1 - .05, y1 + .05, I, { metal: true });
  if (k.lod < 1) for (const [d, y] of [[d0 + .35, y1 + .3], [d1 - .35, y1 + .3], [dm, y0 - .35]]) disc(k, ...xyz(f, s + .06, d, y), .17, [f.u[0], f.u[1]], I, { metal: true });
}

// The marquee: a deep bronze canopy, gold edge and a lit cream message box with an oval 'Opera House' sign on the south end.
function marquee(k, f, s0, s1, y0, y1, D) {
  slab(k, f, s0, s1, 0, D, y0, y1, bronze, { metal: true });
  k.poly([xyz(f, s0, 0, y0), xyz(f, s1, 0, y0), xyz(f, s1, D, y0), xyz(f, s0, D, y0)], '#c79a46', 0, [0, -1, 0], true);          // gilded soffit
  slab(k, f, s0 - .1, s1 + .1, D - .2, D + .1, y1 - .55, y1 + .25, gold, { metal: true });                                     // gold fascia
  slab(k, f, s0 - .1, s1 + .1, D - .15, D + .08, y0 - .1, y0 + .25, gold, { metal: true });
  face(k, f, (s0 + s1) / 2, (y0 + y1) / 2 - .02, D + .12, s1 - s0 - .6, y1 - y0 - .6, (ctx, W, H) => {
    ctx.fillStyle = '#2c2a22'; ctx.fillRect(0, 0, W, H);
    const r = H * .05; for (const y of [.09, .91]) dots(ctx, r * 2, H * y, W - r * 2, H * y, r, '#ffe9a8', '#ffd070');
    ctx.fillStyle = '#e9e1c8'; ctx.fillRect(W * .04, H * .22, W * .92, H * .56);
    ctx.fillStyle = '#6b1e24'; ctx.font = `bold ${H * .32}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BOSTON OPERA HOUSE', W / 2, H * .5);
  }, { px: Math.round((s1 - s0) * 50), glow: .4 });
  for (const [s, dir] of [[s0 - .02, -1], [s1 + .02, 1]]) sideFace(k, f, s, (y0 + y1) / 2, D / 2, D, y1 - y0, dir, (ctx, W, H) => { ctx.fillStyle = bronze; ctx.fillRect(0, 0, W, H); dots(ctx, W * .08, H * .2, W * .92, H * .2, H * .05, '#ffe9a8'); dots(ctx, W * .08, H * .8, W * .92, H * .8, H * .05, '#ffe9a8'); }, { px: 64, glow: .3 });
  for (const s of [s0 + 1.6, s1 - 1.6]) slab(k, f, s - .05, s + .05, 0, D, y1 - .02, y1 + .08, '#26282a', { metal: true });
  disc(k, ...xyz(f, s0 + .2, D + .2, y1 + 1.4), 1.0, f.n, '#e6602a', { metal: true });             // the round red-orange sign
}

export const opera = {
  name: 'Boston Opera House', home: 'common', anchor: [232, 150], height: 40, outline: OUTLINE.opera, error: [.2, 1, 3.5],
  build(k) {
    const f = FR.opera, g = FR.n1, mid = k.lod < 2, L = f.L;
    k.prism(OPERA[0][1], 0, 23.5, shell(f, oFace, blank()), flat(stone));
    k.prism(OPERA[1][1], 0, 17.5, shell(g, nFace, blank()), false);
    const top = OPERA[1][1], rim = tidy(top), up = inset(rim, 2.3);
    k.loft(rim, 17.5, up, 21, mansard, SURF.SLATE);
    k.cap(up, 21, '#5a5d62');
    volumes(k, 'opera', (h, ring) => h > 38 && ring.reduce((a, p) => a + p[1], 0) / ring.length > 150 ? paleTower : blank());
    if (!mid) return;
    k.sweep(OPERA[0][1], 23.5, PROFILE.cornice, tcHi, { finish: SURF.ASHLAR });
    course(k, g, 17.5, PROFILE.cornice, '#c9c7c0', { finish: SURF.ASHLAR });
    // ---- ground storey: a bronze-framed entrance under the marquee, three pairs of doors, box office and poster cases
    pane(k, f, 0, L, 0, 4.5, '#cfc9ba', { finish: SURF.ASHLAR });
    pane(k, f, 1.5, L - 1.5, .1, 4.1, '#2a2a26', { d: .08 });
    for (const s of [6.4, 9.85, 13.3]) doors(k, f, s, 2.2, 3.1, { frame: '#6b5a34' });
    glazing(k, f, 2.3, 4.2, 1.0, 2.8, { label: 'BOX OFFICE' }); glazing(k, f, 15.6, 17.5, 1.0, 2.8, { label: 'TICKETS' });
    poster(k, f, .9, 1.0, 1.1, 1.7, 2); poster(k, f, L - .9, 1.0, 1.1, 1.7, 0);
    marquee(k, f, 1.4, L - 1.4, 4.6, 7.2, 3.1);
    // ---- the terracotta front: four giant pilasters, three tall arched bays, a heavy cornice and a crest
    const P = [.35, 6.8, 12.9, L - .35];
    for (const s of P) { slab(k, f, s - .5, s + .5, 0, .32, 4.5, 22.3, tc, { finish: SURF.ASHLAR }); slab(k, f, s - .62, s + .62, 0, .45, 4.5, 4.9, tcShade, { finish: SURF.ASHLAR }); slab(k, f, s - .62, s + .62, 0, .5, 21.4, 22.3, tcHi, { finish: SURF.ASHLAR }); }
    course(k, f, 11.3, PROFILE.cornice, tcHi, { finish: SURF.ASHLAR });
    course(k, f, 22.4, PROFILE.cornice, tcHi, { finish: SURF.ASHLAR });
    slab(k, f, 0, L, 0, .55, 22.4, 22.9, tcHi, { finish: SURF.ASHLAR });
    for (let i = 0; i < 3; i++) {
      const s = (P[i] + P[i + 1]) / 2, w = P[i + 1] - P[i] - 1.4;
      boxWindow(k, f, s, 7.6, w * .62, 2.9, { glass: '#2d343c', stone: tcShade, ring: .24, depth: .3, pediment: true });                          // lower window with a pediment
      archWindow(k, f, s, 12.6, w * .8, 7.8, { glass: '#2d343c', stone: tcHi, ring: .34, depth: .3 });                                          // tall arched window
      slab(k, f, s - w * .5, s + w * .5, 0, .1, 10.8, 11.3, tcShade, { finish: SURF.ASHLAR });
      if (k.lod < 1) {                                                                                                                         // a swag panel and a shell in the frieze
        pane(k, f, s - w * .42, s + w * .42, 19.5, 21.0, tcShade, { d: .08, finish: SURF.ASHLAR });
        disc(k, ...xyz(f, s, .14, 20.25), .5, f.n, tcHi, { finish: SURF.ASHLAR });
      }
    }
    if (k.lod < 1) for (let s = .6; s < L - .4; s += .55) slab(k, f, s - .12, s + .12, .2, .7, 22.05, 22.4, tcShade, { finish: SURF.ASHLAR });    // modillions
    slab(k, f, 5.4, 14.3, 0, .8, 22.9, 24.4, tcHi, { finish: SURF.ASHLAR });                                                                    // crest
    slab(k, f, 7.4, 12.3, 0, .6, 24.4, 25.6, tcHi, { finish: SURF.ASHLAR });
    disc(k, ...xyz(f, L / 2, .62, 23.7), .55, f.n, gold, { metal: true });
    // two red banners on arms, as in the photograph: bottom 7.9, top 15.2, 1.1 m wide, 1.2 m out from the wall
    banner(k, f, 10.2, .55, 1.65, 8.0, 15.3); banner(k, f, 15.6, .55, 1.65, 8.0, 15.3);
    // ---- the granite house next door
    pane(k, g, 0, g.L, 0, 4.2, '#4a4b4f', { finish: SURF.ASHLAR });
    pane(k, g, 1.2, g.L - 1.0, .1, 3.5, '#2a2a26', { d: .08 });
    doors(k, g, 3.4, 1.9, 2.7, { frame: '#3c3a33' }); glazing(k, g, 5.8, 7.6, .9, 2.8);
    for (let i = 0; i < 3; i++) for (const y of [6.0, 10.2, 14.0]) if (k.lod < 1 || y < 11) archWindow(k, g, 1.6 + i * 2.9, y, 1.4, y > 12 ? 2.6 : 3.2, { glass: '#28313a', stone: '#c3c1ba', ring: .22, depth: .2 });
    slab(k, g, 0, g.L, -.1, .3, 4.2, 4.6, '#c3c1ba', { finish: SURF.ASHLAR });
    // ---- the lamps at the kerb
    for (const s of [3.5, L - 3.4]) { const [x, z] = f.at(s, 3.9); lamp(k, x, z, f.rot); }
  },
};
