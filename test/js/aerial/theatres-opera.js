import { SURF, PROFILE, tidy, inset, disc } from './kit.js';
import { FRONT, OUTLINE } from './theatres-data.js';
import { xyz, pane, slab, course, dots, archBand, archWindow, boxWindow, bulbLine, lamp, blank, flat, shell, volumes, FR, stone } from './theatres-parts.js';
import { signAtlas, label } from './sign-atlas.js';

// Boston Opera House, 539 Washington St (1928, Benjamin Wistar Morris, white glazed terracotta in the Beaux-Arts manner),
// the granite house to its south under a slate mansard, and the dark bronze-and-glass marquee. Drawn from Wikimedia
// Commons photographs (refs/opera-house/): the red OPERA HOUSE banners hang on iron arms over the marquee.
const OPERA = FRONT.opera, tc = '#e9e5d9', tcShade = '#d7d2c4', tcHi = '#f4f1e8', bronze = '#4a4636', gold = '#d3a64a', mansard = '#5b5f66';
const oFace = { wall: tc, finish: SURF.ASHLAR, glass: '#2f3943', refl: .3, bay: 3.1, floor: 3.35, win: [.5, .66], recess: .5, bars: [1, 2] };
const nFace = { wall: '#aaa9a3', finish: SURF.ASHLAR, glass: '#28313a', refl: .3, bay: 2.4, floor: 3.35, win: [.42, .72], recess: .35, bars: [1, 2] };
const paleTower = { wall: '#cdcac2', finish: SURF.NONE, glass: '#46545f', refl: .35, bay: 3, floor: 3.5, win: [.62, .62], recess: .3, bars: [1, 0] };

const cloth = (bg, big, small) => (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f8f0e2';
  c.save(); c.translate(w * .34, h * .4); c.rotate(Math.PI / 2); c.font = `600 ${w * .56}px Georgia, serif`; c.fillText(big, 0, 0, h * .62); c.restore();
  c.save(); c.translate(w * .77, h * .4); c.rotate(Math.PI / 2); c.font = `600 ${w * .24}px Georgia, serif`; c.fillText(small, 0, 0, h * .56); c.restore();
  c.globalAlpha = .28; for (const r of [.44, .34, .24]) { c.beginPath(); c.arc(w / 2, h * .9, w * r, Math.PI, 0); c.fill(); } c.globalAlpha = 1;
};
const bill = (bg, fg, rows) => (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.beginPath(); c.arc(w / 2, h * .36, w * .28, 0, 7); c.fill(); c.translate(0, h * .64); label(c, w, h * .28, rows, { fg, size: .8 }); };
const CELLS = {
  red: [0, 0, 92, 512, cloth('#c4282b', 'OPERA HOUSE', 'BOSTON')], plum: [92, 0, 92, 512, cloth('#4b2430', 'BALLET', 'BOSTON')],
  board: [184, 0, 840, 118, (c, w, h) => { label(c, w, h, 'BOSTON OPERA HOUSE', { bg: '#f1ead6', fg: '#6b1e24', font: '700 {}px Georgia, serif', size: .56 }); }],
  doors: [184, 122, 150, 212, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0cf8d'); g.addColorStop(1, '#6b4d2a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(50,30,16,.4)'; c.fillRect(w * .12, h * .55, w * .2, h * .3); c.fillRect(w * .68, h * .6, w * .18, h * .25); c.strokeStyle = '#7a5a2a'; c.lineWidth = w * .05; for (const x of [.02, .5]) c.strokeRect(w * x, h * .02, w * .48, h * .96); c.fillStyle = '#f0d080'; c.fillRect(w * .43, h * .42, w * .03, h * .2); c.fillRect(w * .54, h * .42, w * .03, h * .2); }],
  box: [338, 122, 170, 150, (c, w, h) => { c.fillStyle = '#ecd19a'; c.fillRect(0, 0, w, h); c.fillStyle = '#4c3520'; c.fillRect(0, 0, w, h * .26); c.fillRect(0, h * .78, w, h * .22); label(c, w, h * .26, 'BOX OFFICE', { fg: '#ffe6b0', size: .66 }); }],
  shop: [728, 122, 200, 150, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3d3023'); g.addColorStop(.3, '#a3824f'); g.addColorStop(1, '#40301f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2018'; c.fillRect(w * .08, h * .66, w * .5, h * .26); for (const x of [.68, .86]) { c.fillRect(w * x, h * .7, w * .1, h * .03); c.fillRect(w * (x + .04), h * .7, w * .015, h * .22); } c.fillStyle = '#ffe2a6'; for (const x of [.2, .45, .8]) { c.beginPath(); c.arc(w * x, h * .24, h * .045, 0, 7); c.fill(); } }],
  b0: [512, 122, 104, 170, bill('#5b1c2b', '#f0d79c', ['THE', 'NUTCRACKER'])], b1: [620, 122, 104, 170, bill('#1d3357', '#f2ead6', ['GRAND', 'TOUR'])],
};

function banner(k, f, A, s, d0, d1, y0, y1, name) {
  const dm = (d0 + d1) / 2;
  slab(k, f, s - .04, s + .04, d0, d1, y0, y1, name === 'red' ? '#bf2a2c' : '#4b2430');
  for (const dir of [1, -1]) A.side(name, f, s + dir * .05, dir, d0, d1, y0, y1);
  const I = '#26282a';
  slab(k, f, s - .04, s + .04, 0, d1 + .1, y1 + .05, y1 + .15, I, { metal: true });          // top arm to the wall
  slab(k, f, s - .04, s + .04, d0 - .1, d1 + .1, y0 - .15, y0 - .05, I, { metal: true });      // lower bar
  for (const x of [d0 + .1, d1 - .1]) slab(k, f, s - .04, s + .04, x - .04, x + .04, y1 - .05, y1 + .05, I, { metal: true });
  if (k.lod < 1) for (const [d, y] of [[d0 + .35, y1 + .3], [d1 - .35, y1 + .3], [dm, y0 - .35]]) disc(k, ...xyz(f, s + .06, d, y), .17, [f.u[0], f.u[1]], I, { metal: true });
}

// The marquee: a deep bronze canopy, gold edge and a lit cream message box with an oval 'Opera House' sign on the south end.
function marquee(k, f, A, s0, s1, y0, y1, D, bulbs) {
  slab(k, f, s0, s1, 0, D, y0, y1, bronze, { metal: true });
  k.poly([xyz(f, s0, 0, y0), xyz(f, s1, 0, y0), xyz(f, s1, D, y0), xyz(f, s0, D, y0)], '#c79a46', 0, [0, -1, 0], true);          // gilded soffit
  slab(k, f, s0 - .1, s1 + .1, D - .2, D + .1, y1 - .55, y1 + .25, gold, { metal: true });                                     // gold fascia
  slab(k, f, s0 - .1, s1 + .1, D - .15, D + .08, y0 - .1, y0 + .25, gold, { metal: true });
  slab(k, f, s0 + .1, s1 - .1, D, D + .1, y0 + .25, y1 - .5, '#2c2a22');
  A.front('board', f, s0 + .4, s1 - .4, y0 + .5, y1 - .72, D + .13);
  for (const [s, dir] of [[s0 - .03, -1], [s1 + .03, 1]]) { slab(k, f, s - .06, s + .06, .1, D, y0 + .25, y1 - .5, '#2c2a22'); A.side('board', f, s + dir * .08, dir, .3, D - .2, y0 + .75, y0 + 1.35); }
  for (const y of [y0 + .38, y1 - .62]) { bulbLine(bulbs, f, [s0 + .15, D + .16, y], [s1 - .15, D + .16, y], .32, ['#fff0c0', '#ffd070']); for (const e of [s0 - .14, s1 + .14]) bulbLine(bulbs, f, [e, .2, y], [e, D, y], .32, ['#fff0c0', '#ffd070']); }
  for (let s = s0 + .6; s < s1; s += .8) bulbLine(bulbs, f, [s, .8, y0 - .05], [s, D - .3, y0 - .05], .8, ['#fff0c0']);
  for (const s of [s0 + 1.6, s1 - 1.6]) slab(k, f, s - .05, s + .05, 0, D, y1 - .02, y1 + .08, '#26282a', { metal: true });
  slab(k, f, s0 + .75, s0 + .85, D - .2, D - .1, y1, y1 + .5, '#26282a', { metal: true }); disc(k, ...xyz(f, s0 + .8, D - .08, y1 + .85), .55, f.n, '#d8452c'); disc(k, ...xyz(f, s0 + .8, D - .06, y1 + .85), .36, f.n, '#f3e3cd');
}

function frontispiece(k, f, c) {
  const S = { finish: SURF.ASHLAR }, near = k.lod < 1;
  slab(k, f, c - 3.5, c + 3.5, -1.4, .75, 22.9, 27.4, tc, S);
  for (const e of [-1, 1]) {
    for (const q of [2.95, 1.75]) { slab(k, f, c + e * q - .27, c + e * q + .27, .7, 1.05, 23.3, 26.8, tcHi, S); slab(k, f, c + e * q - .36, c + e * q + .36, .7, 1.15, 26.5, 27.1, tcShade, S); slab(k, f, c + e * q - .36, c + e * q + .36, .7, 1.15, 22.9, 23.3, tcShade, S); }
    const [x, z] = f.at(c + e * 3.1, .35);
    k.cyl(x, z, .42, .2, 28.0, 28.4, tcShade, { seg: 8 }); k.cyl(x, z, .2, .46, 28.4, 29.3, tcHi, { seg: 10 }); k.dome(x, z, .46, 29.3, .5, tcHi, { seg: 10, rings: 3 });
    archBand(k, f, c + e * 2.5, 28.9, .35, .75, -.3, .5, tcHi, { ...S, a0: e > 0 ? 0 : Math.PI * .5, a1: e > 0 ? Math.PI * .5 : Math.PI, seg: 8 });
    slab(k, f, c + e * 4.3 - .8, c + e * 4.3 + .8, -.4, .4, 22.9, 24.1, tcHi, S);
  }
  slab(k, f, c - 3.8, c + 3.8, -1.5, 1.35, 27.4, 28.0, tcHi, S);
  slab(k, f, c - 2.1, c + 2.1, -1.2, .6, 28.0, 30.2, tc, S);
  slab(k, f, c - 2.4, c + 2.4, -1.3, .85, 30.2, 30.6, tcHi, S);
  archBand(k, f, c, 25.1, .85, 1.2, .7, 1.1, tcHi, { ...S, a0: 0, a1: Math.PI * 2, seg: 18 });
  disc(k, ...xyz(f, c, .95, 25.1), .85, f.n, tcShade, S);
  disc(k, ...xyz(f, c, 1.0, 25.1), .42, f.n, gold, { metal: true });
  const n = near ? 11 : 6, R = 2.3, N = [f.n[0], 0, f.n[1]];
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, m = (a + b) / 2, P = (t, r, d) => xyz(f, c + Math.cos(t) * r, d, 30.6 + Math.sin(t) * r);
    k.poly([P(a, .25, .35), P(a, R * .93, .35), P(m, R, .75), P(m, .25, .6)], tcHi, SURF.ASHLAR, N); k.poly([P(m, .25, .6), P(m, R, .75), P(b, R * .93, .35), P(b, .25, .35)], tcShade, SURF.ASHLAR, N);
    k.poly([P(b, .05, -.1), P(b, R * .93, -.1), P(a, R * .93, -.1), P(a, .05, -.1)], tcShade, SURF.ASHLAR, [-N[0], 0, -N[2]]);
    k.poly([P(a, R * .93, -.1), P(b, R * .93, -.1), P(b, R * .93, .35), P(m, R, .75), P(a, R * .93, .35)], tcHi, SURF.ASHLAR, [f.u[0] * Math.cos(m), Math.sin(m), f.u[1] * Math.cos(m)]);
  }
  k.dome(...f.at(c, .55), .42, 30.6, .5, tcHi, { seg: 10, rings: 3 });
  if (near) for (const e of [-1, 1]) for (let i = 0; i < 5; i++) disc(k, ...xyz(f, c + e * (.35 + i * .33), .64, 29.5 - Math.sin((i + .5) / 5 * Math.PI) * .45), .2, f.n, i % 2 ? tcHi : tcShade, { seg: 8, ...S });
}

export const opera = {
  name: 'Boston Opera House', home: 'common', anchor: [232, 150], height: 40, outline: OUTLINE.opera, error: [.2, 1, 3.5],
  build(k) {
    const f = FR.opera, g = FR.n1, mid = k.lod < 2, L = f.L, bulbs = [], A = signAtlas(k, 512, CELLS, { glow: .5, wide: 1024 });
    k.prism(OPERA[0][1], 0, 23.5, shell(f, mid ? blank(tc, SURF.ASHLAR) : oFace, blank()), flat(stone));
    k.prism(OPERA[1][1], 0, 17.5, shell(g, mid ? blank('#aaa9a3', SURF.ASHLAR) : nFace, blank()), false);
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
    const door = (fr, s, w, h) => { slab(k, fr, s - w / 2 - .1, s + w / 2 + .1, 0, .16, 0, h + .12, '#6b5a34', { metal: true }); A.front('doors', fr, s - w / 2, s + w / 2, .04, h, .18); };
    const cased = (fr, n, a, b, y0, y1) => { slab(k, fr, a - .08, b + .08, 0, .16, y0 - .08, y1 + .08, '#8a7440', { metal: true }); A.front(n, fr, a, b, y0, y1, .18); };
    for (const s of [6.0, 8.6, 11.1, 13.7]) door(f, s, 2.1, 3.0);
    cased(f, 'box', 2.3, 4.3, 1.0, 2.8); cased(f, 'box', 15.5, 17.4, 1.0, 2.8); cased(f, 'b0', .45, 1.35, 1.1, 2.7); cased(f, 'b1', L - 1.35, L - .45, 1.1, 2.7);
    marquee(k, f, A, 1.4, L - 1.4, 4.6, 6.9, 3.1, bulbs);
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
    frontispiece(k, f, L / 2);
    // two red banners on arms, as in the photograph: bottom 7.9, top 15.2, 1.1 m wide, 1.2 m out from the wall
    banner(k, f, A, 6.6, .55, 1.95, 8.0, 15.8, 'red'); banner(k, f, A, 13.1, .55, 1.95, 8.0, 15.8, 'plum');
    // ---- the granite house next door
    pane(k, g, 0, g.L, 0, 4.2, '#4a4b4f', { finish: SURF.ASHLAR });
    pane(k, g, 1.2, g.L - 1.0, .1, 3.5, '#2a2a26', { d: .08 });
    for (const s of [3.0, 9.4]) door(g, s, 1.9, 2.7); for (const [a, b] of [[4.6, 7.6], [11, 14.2]]) cased(g, 'shop', a, b, .7, 3.0);
    const gn = 6, gw = (g.L - .8) / gn;
    for (let i = 0; i < gn; i++) {
      const c = .4 + gw * (i + .5);
      for (const [y, h] of [[5.1, 3.2], [9.3, 3], [13.4, 2.7]]) archWindow(k, g, c, y, 1.35, h, { glass: '#28313a', stone: '#c3c1ba', ring: .2, depth: .16 });
      if (k.lod < 1) {
        for (const e of [-.55, .55]) slab(k, g, c + e * gw * .75 - .11, c + e * gw * .75 + .11, 0, .5, 16.75, 17.35, '#c3c1ba', { finish: SURF.ASHLAR });
      }
      if (i % 2 === 0 || k.lod < 1) {
        slab(k, g, c - .72, c + .72, -2.2, -.35, 17.7, 19.9, '#8f9298', { finish: SURF.ASHLAR });
        pane(k, g, c - .45, c + .45, 18.0, 19.6, '#2a333c', { d: -.33 });
        slab(k, g, c - .85, c + .85, -2.3, -.2, 19.9, 20.1, '#6d7178', { finish: SURF.SLATE });
      }
    }
    for (const y of [8.75, 12.9]) slab(k, g, 0, g.L, 0, .14, y, y + .22, '#c3c1ba', { finish: SURF.ASHLAR });
    slab(k, g, 0, g.L, -.1, .3, 4.2, 4.6, '#c3c1ba', { finish: SURF.ASHLAR });
    A.done(); k.bulbs(bulbs, .085);
    // ---- the lamps at the kerb
    for (const s of [3.5, L - 3.4]) { const [x, z] = f.at(s, 3.9); lamp(k, x, z, f.rot); }
  },
};
