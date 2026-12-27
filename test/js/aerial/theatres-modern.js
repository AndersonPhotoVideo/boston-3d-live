import { SURF, PROFILE, disc } from './kit.js';
import { FRONT, OUTLINE } from './theatres-data.js';
import { xyz, pane, slab, course, face, archBand, archWindow, boxWindow, doors, glazing, poster, lamp, blank, flat, shell, volumes, FR, stone } from './theatres-parts.js';

// Modern Theatre, 523-525 Washington St (1876, Clarence Blackall's Savoy front, white marble over a cast-iron frame),
// and the red-brick house with the round-arched windows to its south. Drawn from Wikimedia Commons photographs
// (refs/modern-theatre/ and refs/opera-house/): one huge round arch with a carved archivolt and an owl keystone, a recessed
// panel with a medallion in each spandrel, an incised MODERN THEATRE frieze over a dentil band and a bracketed cornice,
// then an iron balcony and banded colonettes above.
const MODERN = FRONT.modern, marble = '#e3e0d6', marbleHi = '#efede5', marbleShade = '#cdc9bc', iron = '#352b29';
const bFace = { wall: '#a4503c', finish: SURF.BRICK, blank: true, glass: '#2b333c', refl: .25, bay: 2.45, floor: 4.05, win: [.46, .64], recess: .4, bars: [1, 2] };
const mFace = { wall: '#e0ddd2', finish: SURF.NONE, glass: '#262d35', refl: .25, bay: 3.67, floor: 4.0, win: [.55, .72], recess: .5, bars: [1, 2] };
const iFace = { wall: '#dbd0bb', finish: SURF.ASHLAR, glass: '#2d3a44', refl: .3, bay: 3.65, floor: 3.8, win: [.7, .7], recess: .35, bars: [0, 1] };
const suffolk = { wall: '#9c7a68', finish: SURF.BRICK, glass: '#35434e', refl: .3, bay: 2.6, floor: 3.25, win: [.58, .62], recess: .3, bars: [1, 0] };

// The red-brick house: a pale arcade on the ground floor, then five storeys of round-arched windows in rows, brownstone quoins,
// string courses and a dentilled cornice.
function brickHouse(k, f) {
  const L = f.L, bs = '#b6917a', bsHi = '#c8a58d', glass = '#262b32';
  pane(k, f, 0, L, 0, 8.3, '#8d3e35', { finish: SURF.BRICK });
  pane(k, f, .3, L - .3, .3, 3.0, '#231f1e', { d: .08 });
  glazing(k, f, .5, 3.6, .55, 2.7, { light: '#eadcb8' }); doors(k, f, L / 2, 1.9, 2.6, { frame: '#d8d2c4' }); glazing(k, f, L - 3.6, L - .5, .55, 2.7, { light: '#eadcb8' });
  slab(k, f, 0, L, 0, .3, 2.85, 3.3, '#e7e6df');
  const aw = (L - .5) / 4, white = '#edeee9';
  for (let i = 0; i < 4; i++) {
    const c = .25 + aw * (i + .5);
    archWindow(k, f, c, 3.3, aw - .42, 4.3, { glass: '#3a4d58', stone: white, ring: .16, depth: .24, sill: false, bars: false, finish: 0 });
    if (k.lod < 2) {
      for (const q of [-.33, 0, .33]) slab(k, f, c + q * (aw - .4) - .035, c + q * (aw - .4) + .035, .05, .13, 3.3, q ? 7.0 : 7.5, white);
      for (const y of [4.6, 5.9]) slab(k, f, c - aw * .4, c + aw * .4, .05, .13, y, y + .06, white);
      for (const e of [-1, 1]) archBand(k, f, c + e * aw * .2, 6.35, .36, .43, .05, .14, white, { seg: 8 });
    }
  }
  for (let i = 0; i <= 4; i++) slab(k, f, .25 + aw * i - .14, .25 + aw * i + .14, 0, .36, 0, 8.2, i % 4 ? white : '#7c2430');
  slab(k, f, -.05, L + .05, -.1, .4, 8.2, 9.0, '#8f2c33'); slab(k, f, -.1, L + .1, -.1, .62, 9.0, 9.3, '#a4434a');
  if (k.lod < 1) for (let s = .15; s < L - .1; s += .42) slab(k, f, s - .09, s + .09, .4, .56, 8.62, 9.0, '#b25a5c');
  // quoins at both ends
  for (const s of [.25, L - .25]) slab(k, f, s - .3, s + .3, 0, .25, 9.3, 27.4, bs, { finish: SURF.ASHLAR });
  // five floors, four arched windows across; the two middle floors taller, the top a row of short arches
  const rows = [[10.1, 3.1], [14.4, 3.1], [18.6, 3.0], [22.5, 2.8]];
  rows.forEach(([y, h], r) => {
    if (r > 1 && k.lod >= 1 && r % 2 === 0) { pane(k, f, .7, L - .7, y, y + h, glass, { d: .05 }); return; }
    for (let i = 0; i < 4; i++) archWindow(k, f, .95 + i * 2.2, y, 1.25, h, { glass, stone: bsHi, ring: .2, depth: .22, sill: true });
    slab(k, f, .5, L - .5, 0, .3, y - .35, y - .22, bs, { finish: SURF.ASHLAR });
  });
  for (const y of [13.7, 18.0, 22.0]) slab(k, f, .1, L - .1, 0, .22, y, y + .22, bs, { finish: SURF.ASHLAR });          // string courses
  slab(k, f, -.05, L + .05, -.2, .5, 26.8, 27.5, bs, { finish: SURF.ASHLAR });                                           // cornice
  if (k.lod < 1) for (let s = .1; s < L; s += .35) slab(k, f, s - .07, s + .07, .3, .6, 26.45, 26.8, bsHi);              // dentils
  slab(k, f, -.1, L + .1, -.3, .6, 27.5, 28, bs, { finish: SURF.ASHLAR });
}

// Carved foliage on the archivolt: a ring of cells, each stepped out to its own depth so the band reads as relief rather than a smooth ring.
function foliage(k, f, cx, yc, ra, rb, d1, amp, colour) {
  const N = 46, R = 3, P = (r, a, d) => xyz(f, cx + Math.cos(a) * r, d, yc + Math.sin(a) * r);
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) {
    const a = Math.PI * i / N, b = Math.PI * (i + 1) / N, m = (a + b) / 2, r0 = ra + (rb - ra) * j / R, r1 = ra + (rb - ra) * (j + 1) / R;
    const d = d1 + amp * (((i + j) % 2) ? 1 : .35) + (i % 5 === 2 ? amp * .5 : 0), cm = Math.cos(m), sm = Math.sin(m);
    k.poly([P(r0, a, d), P(r1, a, d), P(r1, b, d), P(r0, b, d)], colour, SURF.ASHLAR, [f.n[0], 0, f.n[1]]);
    for (const [aa, e] of [[a, -1], [b, 1]]) k.poly([P(r0, aa, 0), P(r1, aa, 0), P(r1, aa, d), P(r0, aa, d)], colour, 0, [-Math.sin(aa) * e * f.u[0], Math.cos(aa) * e, -Math.sin(aa) * e * f.u[1]]);
    k.poly([P(r1, a, 0), P(r1, b, 0), P(r1, b, d), P(r1, a, d)], colour, 0, [cm * f.u[0], sm, cm * f.u[1]]);
  }
}

// The owl keystone: a scrolled bracket under the frieze holding a feathered owl, wings folded, with ear tufts, round eyes and a beak.
function owl(k, f, s, yTop, d) {
  const sh = '#d9d5c8', hi = marbleHi, dark = '#4d493f';
  slab(k, f, s - .5, s + .5, 0, d, yTop - .35, yTop, hi, { finish: SURF.ASHLAR });                            // the bracket
  slab(k, f, s - .3, s + .3, 0, d - .1, yTop - .55, yTop - .35, sh, { finish: SURF.ASHLAR });
  k.dome(...f.at(s, d * .6), .34, yTop - 1.35, .85, hi, { rz: .27, rot: f.rot, seg: 10, rings: 4, finish: SURF.ASHLAR });          // the body
  for (const e of [-1, 1]) {
    slab(k, f, s + e * .3 - .07, s + e * .3 + .07, d * .35, d * .95, yTop - 1.25, yTop - .6, sh, { finish: SURF.ASHLAR });          // folded wings
    slab(k, f, s + e * .17 - .05, s + e * .17 + .05, d * .45, d * 1.0, yTop - 1.05, yTop - .75, hi, { finish: SURF.ASHLAR });
    slab(k, f, s + e * .2 - .06, s + e * .2 + .06, d * .55, d * .8, yTop - .58, yTop - .38, hi, { finish: SURF.ASHLAR });             // ear tufts
    disc(k, ...xyz(f, s + e * .13, d * 1.0 + .03, yTop - .72), .085, f.n, dark);                                                      // eyes
  }
  k.poly([xyz(f, s - .05, d * 1.0 + .03, yTop - .82), xyz(f, s + .05, d * 1.0 + .03, yTop - .82), xyz(f, s, d * 1.0 + .06, yTop - .98)], '#b8a88a', 0, [f.n[0], 0, f.n[1]]);   // beak
}

// The Modern Theatre's marble front, as restored for Suffolk University (2010): fluted Corinthian pilasters either side of one huge
// archivolt, a glazed arch behind a porch of two columns each side, MT medallions in the spandrels, the incised MODERN THEATRE frieze,
// a modillion cornice and an iron balcony. Drawn from refs/modern-theatre/Modern_Theatre_Boston_Massachusetts_0.jpg and facade_0/1.
function modernFront(k, f) {
  const L = f.L, cx = L / 2, r0 = 3.0, yc = 7.2, FRZ = [11.7, 13.4], MOD = 14.7, BAL = 15.25, M = 0, P0 = 1.4;
  const glassC = '#394b54';
  // the marble wall, and the stepped base
  pane(k, f, 0, L, 0, BAL, marble, { finish: M });
  slab(k, f, -.05, L + .05, -.12, .22, 0, .35, marbleShade, { finish: M });
  // fluted pilasters with Corinthian capitals
  for (const [s0, s1] of [[0, P0], [L - P0, L]]) {
    slab(k, f, s0, s1, 0, .38, .35, 10.7, marbleHi, { finish: M });
    if (k.lod < 2) for (let i = 0; i < 7; i++) slab(k, f, s0 + .13 + i * (P0 - .26) / 6.5, s0 + .13 + i * (P0 - .26) / 6.5 + .07, .38, .47, .6, 10.5, marbleShade, { finish: M });
    slab(k, f, s0 - .05, s1 + .05, -.05, .5, .35, .85, marbleShade, { finish: M });                       // base
    slab(k, f, s0 - .08, s1 + .08, -.05, .5, 10.7, 11.1, marbleHi, { finish: SURF.ASHLAR });             // necking
    slab(k, f, s0 - .12, s1 + .12, -.08, .58, 11.1, 11.7, '#e4e0d4', { finish: SURF.ASHLAR });           // the capital block
    if (k.lod < 1) for (const s of [s0 - .02, s1 + .02, (s0 + s1) / 2]) slab(k, f, s - .12, s + .12, .15, .65, 11.0, 11.8, marbleHi, { finish: SURF.ASHLAR });   // volutes and acanthus
  }
  // the glazed arch: one big pane with a centre mullion and a transom at the springing
  pane(k, f, cx - r0, cx + r0, 5.5, yc, glassC, { d: .1 });
  archBand(k, f, cx, yc, 0, r0, 0, .1, glassC, { seg: 22 });
  slab(k, f, cx - .05, cx + .05, 0, .16, 5.5, yc + r0 - .05, '#2a3033', { metal: true });
  slab(k, f, cx - r0, cx + r0, 0, .16, yc - .05, yc + .05, '#2a3033', { metal: true });
  if (k.lod < 2) {
    archBand(k, f, cx, yc, r0, r0 + .3, 0, .22, marbleHi, { finish: M, seg: 22 });                       // the plain inner moulding
    if (k.lod < 1) foliage(k, f, cx, yc, r0 + .3, r0 + .78, .1, .1, '#dcd8cb');                          // the carved foliage band, stepped
    else archBand(k, f, cx, yc, r0 + .3, r0 + .78, 0, .3, '#d6d2c4', { finish: M, seg: 16 });
    archBand(k, f, cx, yc, r0 + .78, r0 + 1.0, 0, .24, marbleHi, { finish: M, seg: 22 });                // the outer moulding
    for (const s of [cx - r0 - .15, cx + r0 + .15]) slab(k, f, s - .15, s + .15, 0, .25, 5.5, yc, marbleHi, { finish: M });
    owl(k, f, cx, yc + r0 + 1.0, .62);
    // spandrels: recessed triangular panels with the round MT medallion
    for (const e of [-1, 1]) {
      const s = cx + e * 3.55;
      slab(k, f, s - .75, s + .75, 0, .1, yc + 1.8, yc + 4.1, marbleShade, { finish: M });
      slab(k, f, s - .6, s + .6, .1, .16, yc + 1.95, yc + 3.95, marble, { finish: M });
      archBand(k, f, s, yc + 3.0, .42, .6, .16, .26, marbleHi, { finish: M, a0: 0, a1: Math.PI * 2, seg: 16 });
      disc(k, ...xyz(f, s, .22, yc + 3.0), .42, f.n, '#d6d2c5', { finish: M });
      face(k, f, s, yc + 3.0, .24, .55, .55, (ctx, W, H) => { ctx.clearRect(0, 0, W, H); ctx.strokeStyle = '#8c8878'; ctx.lineWidth = W * .07; ctx.beginPath(); ctx.moveTo(W * .2, H * .78); ctx.lineTo(W * .3, H * .22); ctx.lineTo(W * .5, H * .62); ctx.lineTo(W * .7, H * .22); ctx.lineTo(W * .8, H * .78); ctx.stroke(); }, { px: 64 });
    }
  }
  // the porch: two columns each side carry short entablatures; between them the lobby glass and the SUFFOLK UNIVERSITY fascia
  pane(k, f, P0, L - P0, 0, 3.4, '#1d2326', { d: .05 });
  glazing(k, f, P0 + .35, cx - .1, .35, 3.1, { frame: '#3a3f42', light: '#6c7a78', dark: '#2a3032' }); glazing(k, f, cx + .1, L - P0 - .35, .35, 3.1, { frame: '#3a3f42', light: '#6c7a78', dark: '#2a3032' });
  slab(k, f, P0, L - P0, -.12, .3, 3.4, 4.1, marbleShade, { finish: M });
  face(k, f, cx, 3.75, .2, L - 2 * P0 - .4, .55, (ctx, W, H) => { ctx.fillStyle = '#d9d5c8'; ctx.fillRect(0, 0, W, H); ctx.font = `bold ${H * .6}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = `${H * .08}px`; ctx.fillStyle = '#4d4a42'; ctx.fillText('SUFFOLK UNIVERSITY', W / 2, H * .52); }, { px: 512, glow: .05 });
  for (const e of [-1, 1]) {
    const s = cx + e * 2.95;
    k.cyl(...f.at(s, .75), .26, .22, .3, 4.7, '#e8e4d8', { seg: 10, finish: SURF.ASHLAR });
    k.cyl(...f.at(s, .75), .34, .34, 0, .3, marbleShade, { seg: 10 });
    slab(k, f, s - .5, s + .5, .25, 1.25, 4.7, 5.5, marbleHi, { finish: SURF.ASHLAR });
    if (k.lod < 1) for (let i = 0; i < 7; i++) slab(k, f, s - .45 + i * .15, s - .45 + i * .15 + .08, 1.2, 1.32, 4.95, 5.2, marbleShade, { finish: SURF.ASHLAR });   // dentils
  }
  // the frieze: MODERN THEATRE incised in a plain marble band over a dentil row and the bracketed cornice
  slab(k, f, -.05, L + .05, -.14, .3, FRZ[0] - .45, FRZ[0], marbleShade, { finish: M });
  slab(k, f, -.05, L + .05, -.08, .15, FRZ[0], FRZ[1], marble, { finish: M });
  face(k, f, L / 2, (FRZ[0] + FRZ[1]) / 2, .17, L - 2 * P0 - .3, FRZ[1] - FRZ[0] - .1, (ctx, W, H) => {
    ctx.fillStyle = marble; ctx.fillRect(0, 0, W, H);
    ctx.font = `${H * .5}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = `${H * .12}px`;
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fillText('MODERN THEATRE', W / 2 + 1.5, H * .5 + 2.5, W * .92);
    ctx.fillStyle = '#7a776b'; ctx.fillText('MODERN THEATRE', W / 2, H * .5, W * .92);
    ctx.fillStyle = '#8c8a7e'; for (const x of [W * .012, W * .988]) { ctx.beginPath(); ctx.arc(x, H * .5, H * .05, 0, 7); ctx.fill(); }
  }, { px: 768, glow: .04 });
  if (k.lod < 1) for (let s = .15; s < L - .1; s += .3) slab(k, f, s - .08, s + .08, 0, .24, FRZ[1], FRZ[1] + .35, marbleShade, { finish: M });
  slab(k, f, -.15, L + .15, -.2, .5, FRZ[1] + .35, MOD, '#9e9a8b', { finish: M });
  if (k.lod < 1) for (let s = .45; s < L - .2; s += .9) slab(k, f, s - .17, s + .17, .3, .95, MOD - .6, MOD, marbleHi, { finish: SURF.ASHLAR });
  slab(k, f, -.15, L + .15, -.2, 1.05, MOD, BAL, marbleHi, { finish: SURF.ASHLAR });
  // the balcony: an iron railing over the banded upper floors
  const a = f.at(.05, 1.0), b = f.at(L - .05, 1.0);
  k.fins(a, b, BAL, BAL + 1.05, { every: .17, w: .03, out: .03, colour: iron, metal: true, ends: true });
  slab(k, f, .05, L - .05, .96, 1.04, BAL + 1.0, BAL + 1.1, iron, { metal: true }); slab(k, f, .05, L - .05, .96, 1.04, BAL + .15, BAL + .25, iron, { metal: true });
  for (const s of [.1, L / 3 + .1, 2 * L / 3 - .1, L - .1]) slab(k, f, s - .04, s + .04, .94, 1.06, BAL, BAL + 1.1, iron, { metal: true });
  for (const s of [L / 3, 2 * L / 3]) face(k, f, s, 22.0, .06, .9, 13.5, (ctx, W, H) => { for (let y = 0; y < H; y += H / 34) { ctx.fillStyle = (y / (H / 34)) % 2 < 1 ? '#c2674f' : '#eae5d6'; ctx.fillRect(0, y, W, H / 34 + 1); } }, { px: 96 });
  for (const s of [.35, L / 3 - .55, L / 3 + .55, 2 * L / 3 - .55, 2 * L / 3 + .55, L - .35]) k.cyl(...f.at(s, .2), .17, .15, BAL + 1.1, 28.3, '#e9e5d8', { seg: 8 });
  for (const y of [21.6, 25.5]) slab(k, f, -.05, L + .05, -.08, .22, y, y + .3, marbleShade, { finish: M });
}

export const modern = {
  name: 'Modern Theatre', home: 'common', anchor: [268, 128], height: 52, outline: OUTLINE.modern, error: [.2, 1, 3.5],
  build(k) {
    const f = FR.modern, b = FR.b2, i = FR.infill, mid = k.lod < 2;
    k.prism(MODERN[0][1], 0, 28, shell(b, bFace, blank()), flat('#8f5a48'));
    k.prism(MODERN[1][1], 0, 29.5, shell(f, mFace, blank()), flat(stone));
    k.prism(MODERN[2][1], 0, 30, shell(i, iFace, blank()), flat(stone));
    volumes(k, 'modern', h => h > 38 ? suffolk : h > 28 ? blank('#a08272') : blank());
    if (!mid) return;
    k.sweep(MODERN[0][1], 28, PROFILE.cornice, '#c8b8a2', { finish: SURF.ASHLAR });
    k.sweep(MODERN[1][1], 29.5, PROFILE.cornice, '#ece8dc', { finish: SURF.ASHLAR });
    k.sweep(MODERN[2][1], 30, PROFILE.cornice, '#e2d8c4', { finish: SURF.ASHLAR });
    brickHouse(k, b);
    modernFront(k, f);
    // the pale terracotta infill beyond: a plain shop base
    pane(k, i, 0, i.L, 0, 4.2, '#5b5a56', { finish: SURF.ASHLAR }); glazing(k, i, 1.0, i.L - 1.0, .8, 3.3);
    for (const [fr, s] of [[b, 1.2], [b, b.L - 1.2], [f, f.L - .4]]) { const [x, z] = fr.at(s, 3.6); lamp(k, x, z, fr.rot); }
  },
};
