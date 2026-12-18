import { SURF, PROFILE, disc } from './kit.js';
import { FRONT, OUTLINE } from './theatres-data.js';
import { xyz, pane, slab, course, face, archBand, archWindow, boxWindow, doors, glazing, poster, lamp, blank, flat, shell, volumes, FR, stone } from './theatres-parts.js';

// Modern Theatre, 523-525 Washington St (1876, Clarence Blackall's Savoy front, white marble over a cast-iron frame),
// and the red-brick house with the round-arched windows to its south. Drawn from Wikimedia Commons photographs
// (refs/modern-theatre/ and refs/opera-house/): one huge round arch with a carved archivolt and an owl keystone, a recessed
// panel with a medallion in each spandrel, an incised MODERN THEATRE frieze over a dentil band and a bracketed cornice,
// then an iron balcony and banded colonettes above.
const MODERN = FRONT.modern, marble = '#e3e0d6', marbleHi = '#efede5', marbleShade = '#cdc9bc', iron = '#352b29';
const bFace = { wall: '#a4503c', finish: SURF.BRICK, glass: '#2b333c', refl: .25, bay: 2.45, floor: 4.05, win: [.46, .64], recess: .4, bars: [1, 2] };
const mFace = { wall: '#e0ddd2', finish: SURF.NONE, glass: '#262d35', refl: .25, bay: 3.67, floor: 4.0, win: [.55, .72], recess: .5, bars: [1, 2] };
const iFace = { wall: '#dbd0bb', finish: SURF.ASHLAR, glass: '#2d3a44', refl: .3, bay: 3.65, floor: 3.8, win: [.7, .7], recess: .35, bars: [0, 1] };
const suffolk = { wall: '#9c7a68', finish: SURF.BRICK, glass: '#35434e', refl: .3, bay: 2.6, floor: 3.25, win: [.58, .62], recess: .3, bars: [1, 0] };

// The red-brick house: a pale arcade on the ground floor, then five storeys of round-arched windows in rows, brownstone quoins,
// string courses and a dentilled cornice.
function brickHouse(k, f) {
  const L = f.L, bs = '#b6917a', bsHi = '#c8a58d', glass = '#262b32';
  // ground floor: dark shopfront behind a white-framed Gothic arcade
  pane(k, f, 0, L, 0, 4.7, '#7b5d52', { finish: SURF.BRICK });
  pane(k, f, .9, L - .5, .2, 4.2, '#2a2b2e', { d: .08 });
  glazing(k, f, 1.2, 3.0, .9, 3.5, { light: '#eadcb8' }); doors(k, f, 4.4, 1.9, 2.7, { frame: '#d8d2c4' }); glazing(k, f, 6.0, 8.6, .9, 3.5, { light: '#eadcb8' });
  if (k.lod < 2) for (const s of [2.1, 4.4, 7.3]) archWindow(k, f, s, 3.0, s === 4.4 ? 2.2 : 1.7, 1.9, { glass: '#1d2025', stone: '#ddd8cc', ring: .14, depth: .18, sill: false, bars: false });
  slab(k, f, -.05, L + .05, -.1, .4, 4.7, 5.3, '#a6483a', { finish: SURF.BRICK });                                    // the deep red corbel band
  if (k.lod < 1) for (let s = .15; s < L - .1; s += .5) slab(k, f, s - .1, s + .1, .3, .55, 4.8, 5.2, '#9a4034');
  // quoins at both ends
  for (const s of [.25, L - .25]) slab(k, f, s - .3, s + .3, 0, .25, 5.3, 27.4, bs, { finish: SURF.ASHLAR });
  // five floors, four arched windows across; the two middle floors taller, the top a row of short arches
  const rows = [[5.9, 2.7], [10.1, 3.1], [14.4, 3.1], [18.6, 3.0], [22.5, 2.8]];
  rows.forEach(([y, h], r) => {
    if (r > 1 && k.lod >= 1 && r % 2) { pane(k, f, .7, L - .7, y, y + h, glass, { d: .05 }); return; }
    for (let i = 0; i < 4; i++) archWindow(k, f, .95 + i * 2.2, y, 1.25, h, { glass, stone: bsHi, ring: .2, depth: .22, sill: true });
    slab(k, f, .5, L - .5, 0, .3, y - .35, y - .22, bs, { finish: SURF.ASHLAR });
  });
  for (const y of [9.4, 13.7, 18.0, 22.0]) slab(k, f, .1, L - .1, 0, .22, y, y + .22, bs, { finish: SURF.ASHLAR });          // string courses
  slab(k, f, -.05, L + .05, -.2, .5, 26.8, 27.5, bs, { finish: SURF.ASHLAR });                                           // cornice
  if (k.lod < 1) for (let s = .1; s < L; s += .35) slab(k, f, s - .07, s + .07, .3, .6, 26.45, 26.8, bsHi);              // dentils
  slab(k, f, -.1, L + .1, -.3, .6, 27.5, 28, bs, { finish: SURF.ASHLAR });
}

// The Modern Theatre's marble front.
function modernFront(k, f) {
  const L = f.L, cx = 4.6, r0 = 3.9, yc = 6.4, Y0 = 3.7, P = 5.9, FRZ = [11.7, 13.4], MOD = 14.7, BAL = 15.25;
  const M = 0;                                                                                         // marble is smooth: no block pattern
  // black base with glazed entrance and shop windows
  pane(k, f, 0, L, 0, Y0, '#26272b', { finish: SURF.ASHLAR });
  slab(k, f, -.05, L + .05, -.12, .22, Y0 - .1, Y0 + .25, marbleShade, { finish: M });
  glazing(k, f, .6, 2.7, .7, 2.9, { frame: '#8a7a58', light: '#e0d2a8' }); doors(k, f, 5.3, 2.3, 2.7, { frame: '#7a6a44' }); glazing(k, f, 7.9, 10.4, .7, 2.9, { frame: '#8a7a58', light: '#e0d2a8' });
  poster(k, f, 3.9, 1.0, .0 + 0.9, 1.3, 1);
  // the marble wall to the frieze
  pane(k, f, 0, L, Y0, BAL, marble, { finish: M });
  // the arch: a flat white panel (the boarded opening) with legs to the plinths, ringed by three bands of archivolt
  pane(k, f, cx - r0, cx + r0, Y0 + .05, yc, '#e6e3da', { d: .09, finish: M });
  archBand(k, f, cx, yc, 0, r0, 0, .09, '#e6e3da', { finish: M, seg: 22 });
  if (k.lod < 2) {
    archBand(k, f, cx, yc, r0, r0 + .3, 0, .22, marbleHi, { finish: M, seg: 22 });                       // inner moulding
    archBand(k, f, cx, yc, r0 + .3, r0 + .78, 0, .3, '#d6d2c4', { finish: M, seg: 22 });      // the carved foliage band
    archBand(k, f, cx, yc, r0 + .78, r0 + .98, 0, .22, marbleHi, { finish: M, seg: 22 });               // outer moulding
    for (const s of [cx - r0 - .5, cx + r0 + .5]) slab(k, f, s - .5, s + .5, 0, .3, P, yc, marbleHi, { finish: M });                      // jambs
    slab(k, f, cx - r0 - 1.1, cx - r0 + .5, 0, .4, yc - .22, yc + .05, marbleShade, { finish: M });                                       // imposts
    slab(k, f, cx + r0 - .5, cx + r0 + 1.1, 0, .4, yc - .22, yc + .05, marbleShade, { finish: M });
    for (const s of [cx - r0 - .5, cx + r0 + .5]) slab(k, f, s - .9, s + .9, 0, .55, Y0 + .25, P, marbleHi, { finish: M });                // the plinths
    // the owl keystone: a scrolled bracket with a feathered face, hanging from the frieze over the crown
    const yk = yc + r0 + .98;
    slab(k, f, cx - .45, cx + .45, 0, .6, yk - 1.15, yk + .2, marbleHi, { finish: SURF.ASHLAR });
    k.dome(...f.at(cx, .3), .45, yk - 1.15, .45, marbleHi, { seg: 8, rings: 3, finish: SURF.ASHLAR });
    face(k, f, cx, yk - .6, .62, .8, 1.0, (ctx, W, H) => { ctx.clearRect(0, 0, W, H); ctx.strokeStyle = 'rgba(130,125,110,.7)'; ctx.lineWidth = 3; for (let y = H * .14; y < H; y += H * .13) { ctx.beginPath(); ctx.arc(W / 2, y, W * .36, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); } }, { px: 96 });
    // spandrels: a recessed triangular panel with the round MT medallion; the left one is half hidden by the wall end
    for (const [s, w] of [[cx + r0 + 1.6, 1.9]]) {
      if (s + w / 2 > L - .02) continue;
      slab(k, f, s - w / 2, s + w / 2, 0, .14, yc + .6, yc + 4.2, marbleShade, { finish: M });
      slab(k, f, s - w / 2 + .14, s + w / 2 - .14, .14, .2, yc + .75, yc + 4.05, marble, { finish: M });
      archBand(k, f, s, 9.4, .46, .64, .2, .3, marbleHi, { finish: M, a0: 0, a1: Math.PI * 2, seg: 16 });
      disc(k, ...xyz(f, s, .26, 9.4), .46, f.n, '#dad6c9', { finish: M });
      face(k, f, s, 9.4, .28, .6, .6, (ctx, W, H) => { ctx.clearRect(0, 0, W, H); ctx.strokeStyle = '#8c8878'; ctx.lineWidth = W * .07; ctx.beginPath(); ctx.moveTo(W * .2, H * .78); ctx.lineTo(W * .3, H * .22); ctx.lineTo(W * .5, H * .62); ctx.lineTo(W * .7, H * .22); ctx.lineTo(W * .8, H * .78); ctx.stroke(); }, { px: 64 });
    }
  }
  // the frieze: MODERN THEATRE incised in a plain marble band, with end blocks, under a dentil row and the bracketed cornice
  slab(k, f, -.05, L + .05, -.14, .3, FRZ[0] - .45, FRZ[0], marbleShade, { finish: M });                       // architrave
  slab(k, f, -.05, L + .05, -.08, .15, FRZ[0], FRZ[1], marble, { finish: M });
  face(k, f, L / 2, (FRZ[0] + FRZ[1]) / 2, .17, L - .5, FRZ[1] - FRZ[0] - .1, (ctx, W, H) => {
    ctx.fillStyle = marble; ctx.fillRect(0, 0, W, H);
    ctx.font = `${H * .5}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = `${H * .12}px`;
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fillText('MODERN THEATRE', W / 2 + 1.5, H * .5 + 2.5);
    ctx.fillStyle = '#7a776b'; ctx.fillText('MODERN THEATRE', W / 2, H * .5);                                             // incised: dark cut with a light lip
    ctx.fillStyle = '#8c8a7e'; for (const x of [W * .012, W * .988]) { ctx.beginPath(); ctx.arc(x, H * .5, H * .05, 0, 7); ctx.fill(); }
  }, { px: 1024, glow: .04 });
  if (k.lod < 1) for (let s = .15; s < L - .1; s += .3) slab(k, f, s - .08, s + .08, 0, .24, FRZ[1], FRZ[1] + .35, marbleShade, { finish: M });             // dentils
  slab(k, f, -.15, L + .15, -.2, .5, FRZ[1] + .35, MOD, '#9e9a8b', { finish: M });                                                       // the soffit behind the brackets
  if (k.lod < 1) for (let s = .45; s < L - .2; s += .9) { slab(k, f, s - .17, s + .17, .3, .95, MOD - .6, MOD, marbleHi, { finish: SURF.ASHLAR }); }   // modillions
  slab(k, f, -.15, L + .15, -.2, 1.05, MOD, BAL, marbleHi, { finish: SURF.ASHLAR });                                                     // the carved cornice and balcony floor
  // the balcony: an iron railing over the banded upper floors
  const a = f.at(.05, 1.0), b = f.at(L - .05, 1.0);
  k.fins(a, b, BAL, BAL + 1.05, { every: .17, w: .03, out: .03, colour: iron, metal: true, ends: true });
  slab(k, f, .05, L - .05, .96, 1.04, BAL + 1.0, BAL + 1.1, iron, { metal: true }); slab(k, f, .05, L - .05, .96, 1.04, BAL + .15, BAL + .25, iron, { metal: true });
  for (const s of [.1, L / 3 + .1, 2 * L / 3 - .1, L - .1]) slab(k, f, s - .04, s + .04, .94, 1.06, BAL, BAL + 1.1, iron, { metal: true });
  // upper floors: brick-and-stone banded piers between the windows, colonettes in front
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
    for (const [fr, s] of [[b, 1.2], [b, b.L - 1.2], [f, 3.0], [f, f.L - .6]]) { const [x, z] = fr.at(s, 3.6); lamp(k, x, z, fr.rot); }
  },
};
