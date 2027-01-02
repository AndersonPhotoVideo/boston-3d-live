import { SURF, PROFILE, tidy, rect, circle, inset, rng, arch, beam } from './kit.js';
import { FRONTS } from './downtown-fronts.js';
import { Frame, wall, shape, lancet, round, gable, roof } from './stonework.js';

// Washington Street, Downtown Crossing: Old South Meeting House (Milk St), Macy's and the Filene's building (Summer/Winter St).
// Sources: Wikimedia Commons photographs and the HABS/Ware & Van Brunt measured elevation of Old South, listed in
// _review/downtown-crossing/refs/SOURCES.txt; City of Boston BPDA 3D Smart Model (tile BOS_H_4) for the roof heights
// (_tools/downtown_bpda.py); OpenStreetMap footprints. Everything is in civic metres (x east, z south).
const white = '#ece8dd';

// ---------------------------------------------------------------------------------------------
// Old South Meeting House, 310 Washington St at Milk St (Robert Twelves, 1729). Flemish-bond brick, 20.3 by 26 m, a
// gabled roof with its ridge along the long axis, and a tower on the Washington Street front. The tower is brick to a
// balustrade at 24.4 m, then white wood: an open belfry, a lantern with three dormers and a green-grey octagonal
// spire ending at about 50 m, 56 m with the weathervane. Dimensions read from the Ware & Van Brunt elevation (HABS MA-960).
const OLDSOUTH = [[-110.2, 315.1], [-107.9, 316.4], [-111.8, 323.3], [-114.2, 321.7], [-118.5, 328.7], [-140.9, 315.4], [-140.4, 314.6], [-146.5, 310.9], [-141.8, 303.2], [-135.7, 306.8], [-129.9, 297.3], [-107.6, 310.7]];
const os = { brick: '#86432f', plinth: '#8b8882', slate: '#53575b', green: '#6b857a', door: '#2c2119', glass: '#232d36' };

function clock(F, k, side, c, at, y, r) {
  if (k.lod > 1) return;
  const ring = (rad, n = 20) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * rad, y + Math.sin(a) * rad]; });
  shape(F, k, side, c, at, ring(r + .16), white, { off: .04 });
  shape(F, k, side, c, at, ring(r), '#f4f1e6', { off: .08 });
  if (k.lod > 0) return;
  const bar = (a, len, w) => { const cs = Math.cos(a), sn = Math.sin(a); return [[-sn * w, y + cs * w], [sn * w, y - cs * w], [sn * w + cs * len, y - cs * w + sn * len], [-sn * w + cs * len, y + cs * w + sn * len]].map(p => p); };
  shape(F, k, side, c, at, bar(Math.PI / 2 - .5, r * .85, .035).map(([t, v]) => [t, v]), '#1c1c1c', { off: .12 });
  shape(F, k, side, c, at, bar(Math.PI / 2 + 2.6, r * .6, .05), '#1c1c1c', { off: .12 });
}

export const oldSouth = {
  name: 'Old South Meeting House', home: 'civic', wide: true, anchor: [-135.4, 306.4], height: 56, outline: [OLDSOUTH], error: [.15, .8, 3],
  build(k) {
    const F = new Frame([-140.9, 315.4], 30.7), near = k.lod === 0, W = 21.2, L = 26, eave = 10.8, ridge = 16.2;
    const brick = { wall: os.brick, blank: true, finish: SURF.FLEMISH }, base = { wall: os.plinth, blank: true, finish: SURF.GRANITE };
    const TW = { u0: -7.2, n0: 6.9, n1: 14.3 }, tc = (TW.n0 + TW.n1) / 2;        // the tower, in front of the west gable
    const trim = { stone: white, glass: os.glass, lights: 2, round: true, finish: SURF.PAINT, jamb: .16 };
    // ---- body: plinth, brick walls
    for (const [side, a, b, at] of [['S', 0, L, 0], ['N', 0, L, W], ['E', 0, W, L]]) { wall(F, k, side, a, b, at, 0, .9, base); wall(F, k, side, a, b, at, .9, eave, brick); }
    for (const [a, b] of [[0, TW.n0], [TW.n1, W]]) { wall(F, k, 'W', a, b, 0, 0, .9, base); wall(F, k, 'W', a, b, 0, .9, eave, brick); }
    gable(F, k, 'W', 0, W, 0, eave, eave, ridge, os.brick, SURF.FLEMISH);
    gable(F, k, 'E', 0, W, L, eave, eave, ridge, os.brick, SURF.FLEMISH);
    roof(F, k, { u0: 0, u1: L, n0: 0, n1: W, ridge: 'u', yEave: eave, yRidge: ridge, colour: os.slate, o: .5 });
    k.sweep(tidy(F.ring([[0, 0], [L, 0], [L, W], [0, W]])), eave, PROFILE.cornice, white, { finish: SURF.PAINT });
    // ---- windows: two rows of round-headed sashes
    const rows = [[1.3, 2.6], [5.9, 3.1]];
    for (const [y, h] of rows) {
      for (const c of [1.9, 5.0, 16.2, 19.3]) lancet(F, k, 'W', c, 0, y, 1.3, h, trim);
      for (let i = 0; i < 6; i++) for (const side of ['S', 'N']) { const c = 2.4 + i * 4.2; if (side === 'S' && i === 2 && y < 3) continue; lancet(F, k, 'N' === side ? 'N' : 'S', c, side === 'S' ? 0 : W, y, 1.3, h, trim); }
      for (const c of [4.4, 9.6, 14.8]) lancet(F, k, 'E', c + .8, L, y, 1.3, h, trim);
    }
    lancet(F, k, 'S', 2.4 + 2 * 4.2, 0, 0, 1.5, 3.1, { ...trim, glass: os.door, lights: 2 });    // the Milk Street door
    for (const c of [1.9, 19.3]) lancet(F, k, 'W', c + 1.6, 0, 12.4, .01, .01, trim);
    // ---- the tower base and shaft
    const tb = F.ring([[TW.u0, TW.n0], [0.3, TW.n0], [0.3, TW.n1], [TW.u0, TW.n1]]);
    for (const [side, a, b, at] of [['W', TW.n0, TW.n1, TW.u0], ['S', TW.u0, 0.3, TW.n0], ['N', TW.u0, 0.3, TW.n1]]) {
      wall(F, k, side, a, b, at, 0, .9, base); wall(F, k, side, a, b, at, .9, 24.4, brick);
    }
    k.sweep(tidy(tb), 24.4, PROFILE.cornice, white, { finish: SURF.PAINT });
    k.sweep(tidy(tb), 11.4, PROFILE.band, white, { finish: SURF.PAINT });
    k.sweep(tidy(tb), 16.2, PROFILE.band, white, { finish: SURF.PAINT });
    // front door with a pedimented porch
    lancet(F, k, 'W', tc, TW.u0, 0, 2.2, 3.5, { ...trim, glass: os.door, lights: 2, jamb: .3 });
    shape(F, k, 'W', tc, TW.u0, [[-1.9, 4.0], [1.9, 4.0], [0, 5.0]], white, { finish: SURF.PAINT, off: .3 });
    for (const s of [-1, 1]) F.box(k, TW.u0 - .25, TW.u0 + .05, tc + s * 1.55 - .16, tc + s * 1.55 + .16, 0, 4.0, white, { finish: SURF.PAINT });
    F.box(k, TW.u0 - 1.1, TW.u0, tc - 2.1, tc + 2.1, 0, .35, '#8f8b84', { finish: SURF.GRANITE });
    for (const side of ['W', 'S', 'N']) {
      const at = side === 'W' ? TW.u0 : side === 'S' ? TW.n0 : TW.n1, c = side === 'W' ? tc : -3.45;
      if (side !== 'W') { lancet(F, k, side, c, at, 8.2, 1.1, 2.6, trim); }
      else lancet(F, k, side, c, at, 11.6, 1.1, 2.7, trim);
      lancet(F, k, side, c, at, 20.7, 1.2, 2.8, { ...trim, glass: '#4a4a44', lights: 1 });       // the louvred belfry window
      clock(F, k, side, c, at, 17.9, 1.0);
    }
    // ---- wooden stages
    const [cx, cz] = F.xz(-3.45, tc), rot = F.rot + Math.PI / 8, oct = (r, o = 8) => tidy(circle(cx, cz, r, o, r, rot));
    k.prism(oct(3.35), 24.4, 25.5, { wall: white, blank: true, finish: SURF.PAINT }, white);        // balustrade
    k.cyl(cx, cz, 2.55, 2.55, 25.5, 30.4, '#4a4a46', { seg: 8 });                                  // dark belfry inside the columns
    if (k.lod < 2) for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4 + Math.PI / 8; k.cyl(cx + Math.cos(a) * 2.9, cz + Math.sin(a) * 2.9, .2, .17, 25.5, 30.2, white, { seg: 8, finish: SURF.PAINT }); }
    k.cyl(cx, cz, 3.3, 3.3, 30.2, 30.6, white, { seg: 8, finish: SURF.PAINT });
    k.loft(oct(3.55), 30.6, oct(2.3), 32.4, os.green, SURF.COPPER);                                  // the belfry's hipped cap
    k.cyl(cx, cz, 1.35, 1.2, 32.4, 35.4, white, { seg: 8, finish: SURF.PAINT });                      // lantern
    if (near) for (let i = 0; i < 4; i++) { const a = rot + i * Math.PI / 2 + Math.PI / 8; const dx = Math.cos(a), dz = Math.sin(a); k.box(cx + dx * 1.35, cz + dz * 1.35, .7, .55, 33.2, 34.6, white, { rot: a, finish: SURF.PAINT }); k.pyramid(rect(cx + dx * 1.35, cz + dz * 1.35, .85, .7, a), 34.6, 35.4, os.green, SURF.COPPER); }
    k.cyl(cx, cz, 1.45, .1, 35.4, 50.4, os.green, { seg: 8, finish: SURF.COPPER });                  // the spire
    k.dome(cx, cz, .3, 50.3, .35, '#c9a24a', { metal: true });
    k.cyl(cx, cz, .05, .03, 50.6, 54, '#33302c', { seg: 5, metal: true });
    k.box(cx, cz, 1.4, .08, 52.6, 53.3, '#33302c', { rot, metal: true });
  },
};

// ---------------------------------------------------------------------------------------------
// Shared helpers for the two department stores. A wall of a ring, with its outward normal and a point along it.
const edgesOf = ring => { const r = tidy(ring); return r.map((p, i) => { const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, q, L, u: [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n: [-(q[1] - p[1]) / L, (q[0] - p[0]) / L] }; }); };
const along = (e, s, off = 0) => [e.p[0] + e.u[0] * s + e.n[0] * off, e.p[1] + e.u[1] * s + e.n[1] * off];
// Washington and Summer St centre lines (civic metres): the pedestrian street the stores face.
const STREETS = [[[-125, 270], [-155.5, 311.4], [-215.6, 379.9], [-301.4, 482.7], [-360.4, 554.8]], [[-301.4, 482.7], [-240.8, 538.2], [-198.5, 579.4]]];
const gap = (pt, line) => { let best = 1e9; for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(pt[0] - a[0] - t * dx, pt[1] - a[1] - t * dz)); } return best; };
const streetside = e => STREETS.some(l => gap(along(e, e.L / 2, 7), l) < 11);
const patina = '#456f5c';
// A canopy over one entrance: a shallow green-bronze roof w wide, its back edge buried in the wall (so it cannot float), a deeper
// front lip, and two rods running from the front corners back up to the wall. Centred on s along edge e at height y.
function canopy(k, e, s, w, y, out = 2.4, colour = patina) {
  const rot = Math.atan2(e.u[1], e.u[0]), m = along(e, s, out / 2 - .05), f = along(e, s, out - .08);
  k.box(m[0], m[1], w, out + .1, y, y + .3, colour, { rot, metal: true });
  k.box(f[0], f[1], w, .16, y - .4, y + .3, '#2f4a3d', { rot, metal: true });
  if (k.lod < 2) for (const d of [-1, 1]) { const q = along(e, s + d * (w / 2 - .3), out - .12), r = along(e, s + d * (w / 2 - .3), .03); beam(k, [q[0], y + .3, q[1]], [r[0], y + 1.6, r[1]], .07, '#2a3a32', { metal: true }); }
}
// Entrances along a street wall, about `every` metres apart, each with a canopy and the sign `draw` on the wall above it.
function entrances(k, e, { every = 24, w = 5.6, y = 4.6, out = 2.4, draw = null, sh = 1.1 } = {}) {
  if (e.L < 10) return;
  const n = Math.max(1, Math.round(e.L / every));
  for (let i = 0; i < n; i++) {
    const s = e.L * (i + .5) / n;
    canopy(k, e, s, w, y, out);
    if (draw && k.lod < 2) sign(k, e, s, y + .3 + .15 + sh / 2 + .2, w, sh, draw);
  }
}
function sign(k, e, s, y, w, h, draw, opts = {}) { const m = along(e, s, .14); k.sign(m[0], y, m[1], w, h, e.n, draw, { px: 1024, ...opts }); }

// ---------------------------------------------------------------------------------------------
// The Filene's building, 426 Washington St (Daniel Burnham, 1912; restored 2016 under Millennium Tower). A steel frame faced
// in cream glazed terracotta, tall windows between piers whose bronze spandrels have weathered green, a deep cornice, a ground
// floor of bronze and plate glass under a green-patina canopy, and FILENE'S in gilt letters. Photographs: Commons
// "Primark store Boston" (entrance detail) and "Downtown Crossing - Boston" (the east side of Washington St, looking north).
// BPDA roof: 42 m, plant to 51 m. Millennium Tower (209 m) stands behind it on its own footprint.
const FILENES = [[-286.5, 477.6], [-268.3, 494.6], [-238, 525.7], [-209.3, 490.6], [-257, 443.7]];
const fl = { cream: '#d8d1be', stone: '#cfc7b3', bronze: '#4d7562', dark: '#2c3d37' };
export const filenes = {
  name: "Filene's (Burnham building)", home: 'civic', wide: true, anchor: [-250, 485], height: 43, outline: [FILENES], error: [.2, 1, 3.5],
  build(k) {
    const H = 41.6;
    // Ground floor: cream rusticated stone, tall plate-glass bays between broad piers (photos: Primark entrance, Old South Building).
    const base = { wall: fl.stone, finish: SURF.ASHLAR, glass: '#2a3a40', refl: .35, bay: 6.6, floor: 5.4, win: [.7, .74], recess: .5, bars: [1, 0], metal: .2 };
    const lower = { wall: fl.stone, finish: SURF.ASHLAR, glass: '#35444f', refl: .3, bay: 3.3, floor: 4.1, win: [.52, .72], recess: .5, bars: [1, 1] };
    const mid = { wall: fl.cream, finish: SURF.ASHLAR, glass: '#33444a', refl: .32, bay: 3.3, floor: 3.65, win: [.64, .8], recess: .5, bars: [1, 1] };
    const attic = { ...mid, floor: 4.4, win: [.42, .52], recess: .4 };
    const ring = tidy(FILENES);
    k.prism(ring, 0, 5.4, base, false);
    k.prism(ring, 5.4, 13.6, lower, false);
    k.prism(ring, 13.6, 36.6, mid, false);
    k.prism(ring, 36.6, H, attic, { floor: '#6f6b64', wall: fl.cream, height: 1.1, finish: SURF.ASHLAR, coping: '#e2dccb' });
    if (k.lod > 1) return;
    k.sweep(ring, 5.4, PROFILE.band, fl.cream, { finish: SURF.ASHLAR });
    k.sweep(ring, 13.6, PROFILE.cornice, fl.cream, { finish: SURF.ASHLAR });
    k.sweep(ring, 36.6, PROFILE.grand, fl.cream, { finish: SURF.ASHLAR });
    const name = (c, W, Hh) => { c.fillStyle = '#254537'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#c9a85a'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, Hh - 20); c.fillStyle = '#d8b865'; c.font = 'bold ' + Math.round(Hh * .62) + 'px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("FILENE'S", W / 2, Hh / 2 + 4); };
    for (const e of edgesOf(FILENES)) {
      if (e.L < 8 || !streetside(e)) continue;
      if (k.lod < 2) {
        k.fins(e.p, e.q, 13.6, 36.6, { every: 3.3, w: .34, out: .34, colour: fl.bronze, finish: SURF.COPPER, ends: false });
        k.fins(e.p, e.q, 5.4, 13.6, { every: 6.6, w: .7, out: .3, colour: fl.cream, finish: SURF.ASHLAR, ends: false });
      }
      entrances(k, e, { every: 24, w: 5.6, draw: name });
    }
  },
};

// ---------------------------------------------------------------------------------------------
// Macy's, 450 Washington St (Jordan Marsh, 1851 onward; the 1970s block). The block between Washington St, Summer St and Avon
// Place. BPDA roofs: about 29 m on the old building along Washington St and round the back, 41 m on the later block that fronts
// Summer St, with its plant to 45 m. The old part is cream limestone with tall windows; the later block is dark brown panel with
// slit windows, a bronze-green canopy and brushed-steel MACY'S lettering with the red star. Photograph: Commons "Downtown Crossing - Boston".
const MACYS = [[-350.9, 553.9], [-300.3, 497], [-216.2, 582.7], [-215.4, 583.8], [-214.6, 585.9], [-214.4, 588], [-214.7, 589.7], [-215.5, 591.7], [-224.6, 603.7], [-255.3, 639.3]];
const MACYS_OLD = [[-300.3, 497], [-350.9, 553.9], [-255.3, 639.3], [-240.9, 622.6], [-318.9, 543.1], [-288.5, 509]];
const MACYS_NEW = [[-224.6, 603.7], [-215.5, 591.7], [-214.7, 589.7], [-214.4, 588], [-214.6, 585.9], [-215.4, 583.8], [-216.2, 582.7], [-288.5, 509], [-318.9, 543.1], [-240.9, 622.6]];
const star = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };
export const macys = {
  name: "Macy's Downtown Crossing", home: 'civic', wide: true, anchor: [-280, 570], height: 46, outline: [MACYS], error: [.2, 1, 3.5],
  build(k) {
    const stone = { wall: '#c4bba8', finish: SURF.ASHLAR, blank: true };
    const slab = { wall: '#3b3631', finish: SURF.NONE, glass: '#2d3a41', refl: .45, bay: 6.0, floor: 5.4, win: [.8, .8], recess: .3, bars: [2, 0], metal: .25 };
    const old = { wall: '#d2c9b4', finish: SURF.ASHLAR, glass: '#34434d', refl: .3, bay: 3.4, floor: 3.9, win: [.56, .74], recess: .5, bars: [1, 1] };
    const brown = { wall: '#76675a', finish: SURF.CONCRETE, glass: '#2b343a', refl: .4, bay: 6.4, floor: 4.6, win: [.2, .3], recess: .35, bars: [1, 0] };
    const cap = { floor: '#6b6761', wall: '#c8bfab', height: 1.1, finish: SURF.ASHLAR };
    const oldR = tidy(MACYS_OLD), newR = tidy(MACYS_NEW);
    k.prism(oldR, 0, 5.4, stone, false); k.prism(oldR, 5.4, 28, old, cap);
    k.prism(newR, 0, 5.4, slab, false); k.prism(newR, 5.4, 41, brown, { ...cap, wall: '#6a5b4f', finish: SURF.CONCRETE });
    if (k.lod > 1) return;
    k.sweep(oldR, 5.4, PROFILE.band, '#d9d0bc', { finish: SURF.ASHLAR }); k.sweep(oldR, 28, PROFILE.grand, '#d9d0bc', { finish: SURF.ASHLAR });
    k.sweep(newR, 5.4, PROFILE.band, '#5a4a40', { finish: SURF.CONCRETE }); k.sweep(newR, 41, PROFILE.cornice, '#5a4a40', { finish: SURF.CONCRETE });
    // The old block: a stone base with tall round-headed show windows between the piers, then tall fins up the upper floors.
    for (const e of edgesOf(MACYS_OLD)) {
      if (e.L < 8 || !streetside(e)) continue;
      if (k.lod < 2) k.fins(e.p, e.q, 5.4, 28, { every: 3.4, w: .5, out: .32, colour: '#d9d0bc', finish: SURF.ASHLAR, ends: false });
      const n = Math.max(1, Math.round(e.L / 5.4));
      for (let i = 0; i < n; i++) {
        const c = along(e, e.L * (i + .5) / n, .07), c2 = along(e, e.L * (i + .5) / n, .12), c3 = along(e, e.L * (i + .5) / n, .17);
        arch(k, c[0], .35, c[1], 3.6, 4.8, e.n, '#e0d8c5', { finish: SURF.ASHLAR, rim: .3, foot: .2, out: .3 });
        arch(k, c2[0], .55, c2[1], 3.0, 4.4, e.n, '#27343b');
        if (k.lod < 1) { const rot = Math.atan2(e.u[1], e.u[0]); k.box(c3[0], c3[1], .09, .05, .55, 3.7, '#cfc6b2', { rot }); k.box(c3[0], c3[1], 3.0, .05, 2.5, 2.6, '#cfc6b2', { rot }); }
      }
      entrances(k, e, { every: 40, w: 5.2, y: 5.0, out: 2.2 });
    }
    for (const e of edgesOf(MACYS_NEW)) {
      if (e.L < 20 || !streetside(e)) continue;
      entrances(k, e, { every: 36, w: 6, y: 4.8, out: 2.6 });
      for (const f of [.14, .5, .86]) sign(k, e, e.L * f, 22, 15, 3.6, (c, W, Hh) => { c.fillStyle = '#3d322c'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#cfd1d2'; c.font = 'bold ' + Math.round(Hh * .78) + 'px Arial, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; const t = 'macy'; c.fillText(t, W * .2, Hh / 2 + 6); const w = c.measureText(t).width; c.fillStyle = '#e21a2c'; star(c, W * .2 + w + Hh * .3, Hh * .52, Hh * .32); c.fillStyle = '#cfd1d2'; c.fillText('s', W * .2 + w + Hh * .62, Hh / 2 + 6); }, { glow: .4 });
    }
  },
};

// ---------------------------------------------------------------------------------------------
// The pedestrian street itself: Washington St from Milk St to Temple Place, with Summer and Winter St. Brick herringbone paving
// and granite kerbs come from the map's own street surface. What this adds, from the Commons photograph "Downtown Crossing - Boston":
// black cast-iron double globe lamps, steel bollards, newsstand kiosks, granite planters, litter bins, and on the shop fronts a fascia
// sign over each ground floor, striped awnings and hanging banners. The signs share one texture so they cost one draw call.
const WINTER = [[-445, 392.9], [-380, 440], [-301.4, 482.7]];
const LINES = [STREETS[0], STREETS[1], WINTER];
// Points along a polyline every `step` metres, with the direction of travel; `off` pushes them sideways (positive = to the left of travel).
function beads(line, step, off = 0, first = step / 2) {
  const out = []; let carry = first;
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (let t = carry; t < L; t += step) out.push({ x: a[0] + u[0] * t + u[1] * off, z: a[1] + u[1] * t - u[0] * off, u });
    carry = (carry - L) % step; if (carry < 0) carry += step;
  }
  return out;
}
const SIGNS = [['JEWELERS', '#16325c', '#e8d08a'], ['SHOES', '#7a1f26', '#f1e9d8'], ['PHARMACY', '#17603f', '#ffffff'], ['COFFEE', '#2b2220', '#f0c89a'], ['OPTICAL', '#1f4e79', '#ffffff'], ['BOOKS', '#3b3f1f', '#ecdcae'], ['MOBILE', '#111418', '#4fd1ff'], ['OUTLET', '#b3261e', '#ffffff']];
const BANNERS = [['#14305c', '#e9e2cf'], ['#6b1a22', '#f0dca6'], ['#1d5a3e', '#f4f0e4'], ['#2a2a2e', '#e8b53a']];
function atlas(T) {
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const c = cv.getContext('2d');
  SIGNS.forEach(([name, bg, fg], i) => {
    const x = i % 4 * 512, y = Math.floor(i / 4) * 256; c.fillStyle = bg; c.fillRect(x, y, 512, 256); c.strokeStyle = fg; c.globalAlpha = .6; c.lineWidth = 6; c.strokeRect(x + 10, y + 10, 492, 236); c.globalAlpha = 1;
    c.fillStyle = fg; c.font = 'bold 92px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, x + 256, y + 132, 470);
  });
  BANNERS.forEach(([bg, fg], i) => {
    const x = i * 256, y = 512; c.fillStyle = bg; c.fillRect(x, y, 256, 512); c.fillStyle = fg; c.fillRect(x + 20, y + 24, 216, 8); c.fillRect(x + 20, y + 480, 216, 8);
    c.beginPath(); c.arc(x + 128, y + 200, 62, 0, Math.PI * 2); c.fill(); c.fillStyle = bg; c.beginPath(); c.arc(x + 128, y + 200, 40, 0, Math.PI * 2); c.fill();
    c.fillStyle = fg; c.font = 'bold 40px Arial, sans-serif'; c.textAlign = 'center'; c.fillText('DOWNTOWN', x + 128, y + 330, 210); c.fillText('CROSSING', x + 128, y + 376, 210);
  });
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const outward = e => ({ p: [e[0], e[1]], q: [e[2], e[3]], L: Math.hypot(e[2] - e[0], e[3] - e[1]), u: [(e[2] - e[0]) / Math.hypot(e[2] - e[0], e[3] - e[1]), (e[3] - e[1]) / Math.hypot(e[2] - e[0], e[3] - e[1])], n: [-(e[3] - e[1]) / Math.hypot(e[2] - e[0], e[3] - e[1]), (e[2] - e[0]) / Math.hypot(e[2] - e[0], e[3] - e[1])], H: e[4] });
const ring0 = (line, w) => { const l = [], r = []; line.forEach((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * w, (b[0] - a[0]) / L * w]; l.push([p[0] + n[0], p[1] + n[1]]); r.push([p[0] - n[0], p[1] - n[1]]); }); return [...l, ...r.reverse()]; };
const lamp = (k, x, z, rot, near) => {
  k.cyl(x, z, .2, .15, 0, .8, '#1d1e20', { seg: 8, metal: true }); k.cyl(x, z, .09, .06, .8, 4.1, '#1d1e20', { seg: 8, metal: true });
  if (k.lod > 0) return;
  k.cyl(x, z, .13, .13, 4.05, 4.2, '#1d1e20', { seg: 8, metal: true });
  for (const sd of [-1, 1]) { const ax = x + Math.cos(rot) * sd * .55, az = z + Math.sin(rot) * sd * .55; k.box((x + ax) / 2, (z + az) / 2, .55, .07, 4.12, 4.2, '#1d1e20', { rot, metal: true }); k.cyl(ax, az, .06, .06, 4.12, 4.32, '#1d1e20', { seg: 6, metal: true }); k.dome(ax, az, .27, 4.32, .3, '#efe9d6', { seg: 12, rings: 4 }); k.cyl(ax, az, .22, .27, 4.28, 4.34, '#efe9d6', { seg: 12 }); }
};

export const street = {
  name: 'Downtown Crossing pedestrian street', home: 'civic', open: true, anchor: [-243, 432], height: 8, outline: [ring0(STREETS[0].slice(1), .5)], error: [.5, 2, 8],
  build(k) {
    const R = rng(7), T = k.T;
    // lamps on both kerbs, staggered
    for (const [li, line] of LINES.entries()) for (const side of [-1, 1]) for (const b of beads(line, 26, side * 7.7, side < 0 ? line === WINTER ? 32 : 6 : 19)) lamp(k, b.x, b.z, Math.atan2(b.u[1], b.u[0]) + Math.PI / 2, k.lod === 0);
    if (k.lod > 0) { this.signs(k, true); return; }
    // bollards in short rows beside the lamps, where the street opens at each side street
    for (const line of LINES) for (const side of [-1, 1]) for (const b of beads(line, 7.5, side * 8.15, 2.2 + side + (line === WINTER ? 7.5 : 0))) k.cyl(b.x, b.z, .1, .1, 0, .85, '#2b2d30', { seg: 8, metal: true });
    // kiosks (a booth with a flat roof and a lit panel), planters, litter bins
    const place = (line, f, off) => { const b = beads(line, 1, off, f)[0]; return b || { x: line[0][0], z: line[0][1], u: [1, 0] }; };
    const spots = [[0, 62, 5.2], [0, 128, -5.4], [0, 188, 5.0], [0, 252, -5.2], [1, 40, 4.6], [1, 78, -4.8]];
    for (const [li, f, off] of spots) { const b = place(LINES[li], f, off), rot = Math.atan2(b.u[1], b.u[0]);
      k.box(b.x, b.z, 3.2, 2.2, 0, 2.6, '#1f3a2e', { rot, metal: false }); k.box(b.x, b.z, 3.9, 2.9, 2.6, 2.85, '#17181a', { rot, metal: true });
      k.box(b.x, b.z, 2.7, 2.28, .9, 2.1, '#8fb4c0', { rot }); k.box(b.x, b.z, 3.3, 2.25, 0, .9, '#2a2c2e', { rot, metal: true }); }
    for (const [li, f, off] of [[0, 100, 6.6], [0, 160, -6.7], [0, 222, 6.7], [1, 60, 6.6], [0, 30, -6.8]]) { const b = place(LINES[li], f, off), rot = Math.atan2(b.u[1], b.u[0]);
      k.box(b.x, b.z, 3, 1.1, 0, .75, '#8b8a85', { rot, finish: SURF.GRANITE }); k.dome(b.x, b.z, 1.2, .75, .9, '#3f6b36', { rz: .6, rot, seg: 12, rings: 4 }); }
    for (const [li, f, off] of [[0, 78, 7.2], [0, 141, -7.2], [0, 205, 7.3], [0, 266, -7.3], [1, 52, 7.1], [1, 92, -7.2]]) { const b = place(LINES[li], f, off); k.cyl(b.x, b.z, .32, .3, 0, .95, '#1b1c1e', { seg: 10, metal: true }); }
    this.signs(k, false);
  },
  // Fascia signs, awnings and banners on the shop fronts (FRONTS, from the map). One textured mesh for all signs.
  signs(k, far) {
    const T = k.T, R = rng(11), pos = [], uv = [], idx = [];
    const quad = (P, rect) => { const n = pos.length / 3; for (const p of P) pos.push(...p); const [u0, v0, u1, v1] = rect; uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    const board = (a, b, y0, y1, n, rect) => {
      const A = [a[0] - n[0] * .3, a[1] - n[1] * .3], B = [b[0] - n[0] * .3, b[1] - n[1] * .3], P = (p, y) => [p[0], y, p[1]], u = rect[0] + .004, v = rect[3] - .006, edge = [u, v, u + .001, v + .001];
      quad([P(a, y0), P(b, y0), P(b, y1), P(a, y1)], rect);
      quad([P(A, y0), P(a, y0), P(a, y1), P(A, y1)], edge); quad([P(b, y0), P(B, y0), P(B, y1), P(b, y1)], edge);
      quad([P(a, y1), P(b, y1), P(B, y1), P(A, y1)], edge); quad([P(A, y0), P(B, y0), P(b, y0), P(a, y0)], edge);
    };
    const cell = i => { const x = i % 4 * 512, y = Math.floor(i / 4) * 256; return [x / 2048, 1 - (y + 256) / 1024, (x + 512) / 2048, 1 - y / 1024]; };
    const flag = i => [i * 256 / 2048, 0, (i + 1) * 256 / 2048, .5];
    for (const f of FRONTS) {
      const e = outward(f), usable = e.L - 2.4; if (usable < 3 || far) continue;
      // The first front is the Park Street station house (street-blocks.js), no shop: it spends its random numbers, so the others keep their signs, and draws nothing.
      const station = f === FRONTS[0], was = [pos.length, uv.length, idx.length];
      const w = Math.min(usable * .86, 9), s0 = (e.L - w) / 2, a = along(e, s0, .12), b = along(e, s0 + w, .12), y0 = 4.15, y1 = 5.05;
      board(a, b, y0, y1, e.n, cell(Math.floor(R() * SIGNS.length)));
      if (e.H > 10 && e.L > 12) for (const q of [.12, .88]) { const c = along(e, e.L * q, .1), d = along(e, e.L * q + 1.0, .1), bl = along(e, e.L * q, .62), id = Math.floor(R() * BANNERS.length);
        board(c, d, 6.2, 8.3, e.n, flag(id)); }
      if (R() < .4 && k.lod === 0) { const ac = along(e, e.L / 2, 1.0), rot = Math.atan2(e.u[1], e.u[0]); const cloth = R() < .5 ? '#c4571f' : '#1f4f86'; if (!station) k.box(ac[0], ac[1], Math.min(usable * .7, 7), 2.0, 3.5, 3.6, cloth, { rot }); }
      if (station) [pos, uv, idx].forEach((v, i) => { v.length = was[i]; });
    }
    if (!pos.length) return;
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const t = this.map ??= atlas(T);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .25, roughness: .65 })); m.name = 'shop-signs'; m.castShadow = false; m.receiveShadow = true; m.position.y = .15; k.extras.push(m);
  },
};

export const downtown = [oldSouth, filenes, macys, street];
