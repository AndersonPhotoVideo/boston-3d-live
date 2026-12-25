// North End heroes: Old North Church, the Paul Revere statue on the Prado, the Paul Revere House and Copp's Hill Burying Ground.
// Church, statue and burying ground are written in the 'northend' map's metres (data/northend.json, origin 42.3680 N 71.0553 W);
// the Paul Revere House stands south of that map and is written in 'civic' metres. Every number is read off the OpenStreetMap
// footprints (rings below are those footprints) and the photographs in _refs/photos/northend (SOURCES.txt there):
//   Old North Church (Christ Church, 1723). Nave 20.8 x 15.1 m, tower 7 m square on its west end, steeple 58 m (191 ft) with the vane.
//   Paul Revere House (about 1680). Front 10.2 m on North Square, two storeys under a steep roof, second floor jettied.
import { rect, circle, arch, disc, beam, SURF, PROFILE, rng, inside, tidy, inset } from './kit.js';

const WHITE = '#e9e5da', GOLD = '#c4a04a', IRON = '#26292c', GLASS = '#222c35', LOUVRE = '#8d959b', SLATE = '#4a4e54';
const across = n => [n[1], -n[0]];                 // left to right seen from outside a wall facing n
const wallRot = n => { const t = across(n); return Math.atan2(t[1], t[0]); };

// A round-headed window with a white surround, sill, keystone and (close up) glazing bars or louvres.
// p is the point on the wall, n the outward direction, y0 the sill, w wide, h tall to the crown.
function opening(k, p, n, y0, w, h, { louvre = false, door = false } = {}) {
  if (k.lod > 1) return;
  const q = d => [p[0] + n[0] * d, p[1] + n[1] * d];
  const a = q(.035), b = q(.07);
  arch(k, a[0], y0 - .1, a[1], w + .6, h + .42, n, WHITE, { rim: .3, foot: .1 });
  arch(k, b[0], y0, b[1], w, h, n, door ? '#7a211b' : louvre ? LOUVRE : GLASS);
  if (k.lod > 0) return;
  const rot = wallRot(n), c = q(.1), t = across(n), straight = h - w / 2;
  if (!door) {
    k.box(c[0], c[1], .07, .07, y0, y0 + h - .1, WHITE, { rot });                         // middle mullion
    if (louvre) for (let y = y0 + .25; y < y0 + straight + w * .28; y += .24) k.box(c[0], c[1], w * .94, .07, y, y + .07, WHITE, { rot });
    else for (const f of [.34, .68]) k.box(c[0], c[1], w * .96, .07, y0 + straight * f, y0 + straight * f + .04, WHITE, { rot });
  } else {
    k.box(c[0], c[1], w * .96, .07, y0 + 2.2, y0 + 2.28, WHITE, { rot });                // fanlight bar
    for (const s of [-.28, .28]) k.box(c[0] + t[0] * s * w, c[1] + t[1] * s * w, w * .34, .07, y0 + .3, y0 + 2.0, '#6a1a15', { rot });
  }
  const s = q(.22);
  k.box(s[0], s[1], w + .55, .34, y0 - .26, y0 - .08, WHITE, { rot });                    // sill
  const kk = q(.12);
  k.box(kk[0], kk[1], .34, .16, y0 + h - .02, y0 + h + .38, WHITE, { rot });             // keystone
}
// Corner quoins: alternate long and short blocks, flush with both walls of a square corner. n1 and n2 point out of the two walls.
function quoins(k, corner, n1, n2, y0, y1, colour, lod) {
  if (lod > 0) return;
  const rot = wallRot(n1);
  let long = true;
  for (let y = y0; y < y1 - .05; y += .46) {
    const w = long ? .62 : .36, d = long ? .36 : .62, s = .31;
    const cx = corner[0] - (n1[0] + n2[0]) * (s - .035), cz = corner[1] - (n1[1] + n2[1]) * (s - .035);
    k.box(cx, cz, w, d, y, y + .42, colour, { rot: rot + Math.atan2(0, 1) });
    long = !long;
  }
}

// ---------- Old North Church ----------
const R = Math.atan2(10.5, 17.9), U = [Math.cos(R), Math.sin(R)], V = [-U[1], U[0]];
const C = [70.1, 186.15];
const at = (a, b) => [C[0] + U[0] * a + V[0] * b, C[1] + U[1] * a + V[1] * b];
const NAVE = rect(...at(0, 0), 20.75, 15.1, R);
const TC = at(-12.1, .3), TOWER = rect(...TC, 7, 7, R);
const APSE = at(9.5, -.3);
// The OpenStreetMap footprint of the whole church, and of the nave, tower and chancel on their own.
const WHOLE = [[77.5, 194.1], [75.2, 197.9], [57.3, 187.4], [59.3, 183.9], [54.8, 181.3], [58.3, 175.3], [62.8, 178], [65, 174.4], [82.9, 184.9], [80.6, 188.7], [81.5, 189.7], [81.9, 190.7], [81.6, 192.7], [81, 193.5], [79.5, 194.3]];
const BRICK = '#8f5543', BRICKLIGHT = '#a96a55';
const brick = { wall: BRICK, finish: SURF.BRICK, blank: true };
const tp = (dx, dz) => [TC[0] + U[0] * dx + V[0] * dz, TC[1] + U[1] * dx + V[1] * dz];

function church(k) {
  const lod = k.lod, EAVE = 10.6, RIDGE = 15.9, TOP = 26.4;
  // Nave: brick walls, two tiers of round-headed windows, white cornice, slate roof with brick gable ends.
  k.prism(NAVE, 0, EAVE, brick, false);
  k.pitched(NAVE, EAVE, RIDGE, SLATE, { hip: 0, finish: SURF.SLATE, gable: BRICK, gableFinish: SURF.BRICK, eaves: .25 });
  k.sweep(NAVE, EAVE - .1, PROFILE.cornice, WHITE);
  k.sweep(NAVE, .55, PROFILE.band, '#8b8a84');
  // Chancel at the east end: a round brick bay under a low cone.
  k.cyl(APSE[0], APSE[1], 2.7, 2.7, 0, 8.2, BRICK, { seg: 14, finish: SURF.BRICK });
  k.cyl(APSE[0], APSE[1], 2.95, .15, 8.2, 11.6, SLATE, { seg: 14, finish: SURF.SLATE });
  // Tower: brick shaft, white string courses, cornice and balustrade.
  k.prism(TOWER, 0, TOP, brick, false);
  k.sweep(TOWER, 11.3, PROFILE.band, WHITE);
  k.sweep(TOWER, 18.2, PROFILE.band, WHITE);
  k.sweep(TOWER, TOP - .15, PROFILE.cornice, WHITE);
  k.sweep(TOWER, .55, PROFILE.band, '#8b8a84');
  if (lod < 2) {
    for (const sgn of [-1, 1]) {
      const n = [V[0] * sgn, V[1] * sgn];
      for (const s of [-8, -4, 0, 4, 8]) {
        const p = at(s, sgn * 7.55);
        opening(k, p, n, 1.5, 1.6, 3.9);
        opening(k, p, n, 6.4, 1.6, 3.7);
      }
    }
    for (const [sgn, face] of [[-1, 1], [1, 1]]) {          // west and east ends of the nave: one tall window each side of the tower / chancel
      for (const t of [-5.4, 5.4]) {
        if (sgn < 0) { const p = at(-10.375, t), n = [-U[0], -U[1]]; opening(k, p, n, 1.5, 1.5, 3.9); opening(k, p, n, 6.4, 1.5, 3.7); }
        else { const p = at(10.375, t), n = U; opening(k, p, n, 1.5, 1.5, 3.9); opening(k, p, n, 6.4, 1.5, 3.7); }
      }
    }
    // Chancel window.
    const ap = at(12.25, -.3); k.box(...at(12.1, -.3), 2.4, .3, 1.8, 7.5, BRICK, { rot: wallRot(U), finish: SURF.BRICK }); opening(k, ap, U, 2.2, 1.7, 4.8);
    // Tower faces.
    const w = tp(-3.5, 0), wn = [-U[0], -U[1]];
    opening(k, w, wn, 0, 1.75, 3.6, { door: true });
    opening(k, w, wn, 6.6, 1.5, 3.6);
    opening(k, w, wn, 19.4, 1.6, 4.5, { louvre: true });
    if (lod < 1) {                                          // the stone tablet over the door
      const t = tp(-3.56, 0);
      k.box(t[0], t[1], 2.1, .1, 13.4, 15.1, '#c4bdaa', { rot: wallRot(wn) });
      k.box(t[0], t[1], 2.4, .12, 13.2, 13.4, WHITE, { rot: wallRot(wn) });
    }
    for (const sgn of [-1, 1]) {
      const n = [V[0] * sgn, V[1] * sgn], p = tp(0, sgn * 3.5);
      opening(k, p, n, 3.8, 1.4, 3.4);
      opening(k, p, n, 19.4, 1.6, 4.5, { louvre: true });
    }
    // Brick quoins up each corner of the tower and nave.
    for (const [sa, sb] of [[-1, -1], [-1, 1], [1, -1]]) {
      const corner = tp(sa * 3.5, sb * 3.5);
      quoins(k, corner, [U[0] * sa, U[1] * sa], [V[0] * sb, V[1] * sb], .9, TOP - .6, BRICKLIGHT, lod);
    }
    for (const [sa, sb] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      if (sa < 0) continue;                                // the west corners are hidden by the tower; the east ones are not
      quoins(k, at(sa * 10.375, sb * 7.55), [U[0] * sa, U[1] * sa], [V[0] * sb, V[1] * sb], .9, EAVE - .4, BRICKLIGHT, lod);
    }
  }
  // Steeple: all white wood. Each stage is a little smaller than the one below.
  const [x, z] = TC;
  const BAL = 6.7;
  if (lod < 1) {                                            // balustrade: posts and rail
    const ring = tidy(rect(x, z, BAL, BAL, R));
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.round(L / .42);
      for (let j = 0; j < m; j++) { const f = (j + .5) / m; k.box(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, .12, .12, TOP + .1, TOP + 1.0, WHITE, { rot: R }); }
    });
  }
  k.prism(rect(x, z, BAL, BAL, R), TOP + (lod < 1 ? .95 : 0), TOP + 1.1, { wall: WHITE, blank: true }, WHITE);
  if (lod > 0) k.prism(rect(x, z, BAL, BAL, R), TOP, TOP + .95, { wall: WHITE, blank: true }, false);
  // Four tall pinnacles on the balustrade corners.
  for (const [sa, sb] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const c = tp(sa * 3.1, sb * 3.1);
    k.box(c[0], c[1], .7, .7, TOP + 1.0, TOP + 1.7, WHITE, { rot: R });
    k.cyl(c[0], c[1], .32, .05, TOP + 1.7, TOP + 5.4, WHITE, { seg: 8 });
    k.cyl(c[0], c[1], .12, .12, TOP + 5.3, TOP + 5.75, GOLD, { seg: 6, metal: true });
  }
  // Belfry: pairs of louvred arches on every face.
  const B0 = TOP + 1.1, B1 = 36, BW = 5.5;
  k.box(x, z, BW, BW, B0, B1, WHITE, { rot: R });
  k.sweep(rect(x, z, BW, BW, R), B0 + .1, PROFILE.band, WHITE);
  k.sweep(rect(x, z, BW, BW, R), B1 - .1, PROFILE.cornice, WHITE);
  if (lod < 2) for (const n of [U, [-U[0], -U[1]], V, [-V[0], -V[1]]]) {
    const t = across(n);
    for (const s of [-1.3, 1.3]) {
      const p = [x + n[0] * BW / 2 + t[0] * s, z + n[1] * BW / 2 + t[1] * s];
      opening(k, p, n, B0 + 2.0, 1.55, 5.3, { louvre: true });
    }
  }
  // Second stage: a smaller square stage with one arched opening a face, then small corner pinnacles.
  const S0 = B1 + .45, S1 = 41.6, SW = 4.0;
  k.box(x, z, SW, SW, S0, S1, WHITE, { rot: R });
  k.sweep(rect(x, z, SW, SW, R), S1 - .1, PROFILE.cornice, WHITE);
  if (lod < 2) for (const n of [U, [-U[0], -U[1]], V, [-V[0], -V[1]]]) opening(k, [x + n[0] * SW / 2, z + n[1] * SW / 2], n, S0 + 1.0, 1.3, 3.0, { louvre: true });
  for (const [sa, sb] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const c = tp(sa * 1.75, sb * 1.75);
    k.cyl(c[0], c[1], .2, .04, B1 + .4, B1 + 3, WHITE, { seg: 6 });
    k.cyl(c[0], c[1], .09, .09, B1 + 2.95, B1 + 3.3, GOLD, { seg: 6, metal: true });
  }
  // Lantern: an octagon with a small arched opening on each face, then the cornice under the spire.
  const oct = (r, rot = R + Math.PI / 8) => circle(x, z, r, 8, r, rot);
  k.prism(oct(1.9), S1 + .45, 46, { wall: WHITE, blank: true }, WHITE);
  if (lod < 2) for (let i = 0; i < 8; i++) {
    const a = R + Math.PI / 8 + (i + .5) * Math.PI / 4, n = [Math.cos(a), Math.sin(a)], r = 1.9 * Math.cos(Math.PI / 8);
    opening(k, [x + n[0] * r, z + n[1] * r], n, S1 + 1.3, .62, 2.3, { louvre: true });
  }
  k.sweep(oct(1.9), 45.9, PROFILE.cornice, WHITE);
  // Spire, ball and vane.
  k.cyl(x, z, 1.45, .1, 46.4, 57.0, WHITE, { seg: 8 });
  k.cyl(x, z, .42, .42, 56.9, 57.35, GOLD, { seg: 10, metal: true });
  k.dome(x, z, .42, 57.35, .3, GOLD, { metal: true, seg: 10, rings: 3 });
  k.cyl(x, z, .035, .035, 57.5, 59.1, GOLD, { seg: 5, metal: true });
  k.box(x, z, 1.5, .07, 58.5, 58.9, GOLD, { rot: R + .9, metal: true });
  chapel(k);
}

// The brick chapel along the nave's south side. Its gable end stands on Salem Street, beside the tower, with the pedimented doorway
// and the round window in the gable (the right-hand block in the photograph from Salem and Hull Streets).
const CHAPEL = [[47.4, 194.3], [52, 186.6], [69.2, 196.8], [64.6, 204.5]];
const CHC = [58.3, 195.55], CH = rect(CHC[0], CHC[1], 19.9, 9.0, R);
function chapel(k) {
  const lod = k.lod, E = 7.9, RG = 12.3;
  k.prism(CH, 0, E, brick, false);
  k.pitched(CH, E, RG, SLATE, { hip: 0, finish: SURF.SLATE, gable: BRICK, gableFinish: SURF.BRICK, eaves: .25 });
  k.sweep(CH, E - .1, PROFILE.cornice, WHITE);
  k.sweep(CH, .55, PROFILE.band, '#8b8a84');
  const west = [-U[0], -U[1]], wc = [CHC[0] + west[0] * 9.95, CHC[1] + west[1] * 9.95];     // middle of the west end
  const t = across(west), rot = wallRot(west), q = d => [wc[0] + west[0] * d, wc[1] + west[1] * d];
  const ap = q(.05);                                                                          // a small stone cross on the gable apex
  k.box(ap[0], ap[1], .16, .16, RG, RG + 1.5, '#cfc9b8', { rot });
  k.box(ap[0], ap[1], .8, .16, RG + .75, RG + 1.0, '#cfc9b8', { rot });
  if (lod > 1) return;
  // pedimented doorway: arched door, white pilasters and a triangular pediment
  opening(k, wc, west, 0, 1.7, 3.5, { door: true });
  for (const s of [-1, 1]) { const c = q(.16); k.box(c[0] + t[0] * s * 1.45, c[1] + t[1] * s * 1.45, .38, .3, 0, 4.1, WHITE, { rot }); }
  const lintel = q(.2); k.box(lintel[0], lintel[1], 3.6, .4, 4.1, 4.4, WHITE, { rot });
  const a = (s, y) => { const b = q(.22); return [b[0] + t[0] * s, y, b[1] + t[1] * s]; };
  k.poly([a(-1.9, 4.4), a(1.9, 4.4), a(0, 5.55)], WHITE, 0, [west[0], 0, west[1]]);
  // round window in the gable
  const rw = q(.06), rg = q(.1);
  disc(k, rw[0], 9.2, rw[1], 1.05, west, WHITE);
  disc(k, rg[0], 9.2, rg[1], .78, west, GLASS);
  // two tall windows on the Salem Street end, one each side of the door
  for (const s of [-2.9, 2.9]) opening(k, [wc[0] + t[0] * s, wc[1] + t[1] * s], west, 1.3, 1.1, 3.6);
  // the long south side: round-headed windows in two tiers
  for (const s of [-7, -3.5, 0, 3.5, 7]) {
    const c = [CHC[0] + U[0] * s + V[0] * 4.5, CHC[1] + U[1] * s + V[1] * 4.5];
    opening(k, c, V, 1.3, 1.3, 2.9);
    opening(k, c, V, 4.8, 1.3, 2.6);
  }
}

// ---------- Paul Revere Mall (the Prado) ----------
// A brick plaza between Unity Street and Hanover Street, in line with the church: a granite fountain in the middle, rows of tall
// trees down both sides, a high brick wall with bronze plaques on the north-east side, iron-railed beds and benches on the other.
// Photographs: _refs/photos/prado (SOURCES.txt there). The axis runs from the church (70.1, 186.15) toward Hanover Street.
const PA = Math.atan2(.639, .769), PU = [Math.cos(PA), Math.sin(PA)], PV = [-PU[1], PU[0]];
const pp = (t, s) => [C[0] + PU[0] * t + PV[0] * s, C[1] + PU[1] * t + PV[1] * s];
const PT0 = 42, PT1 = 142, PW = 12;
const PRADO = rect(...pp((PT0 + PT1) / 2, 0), PT1 - PT0, 2 * PW, PA);
const PRADO_OUT = rect(...pp((PT0 + 8 + PT1) / 2, 0), PT1 - PT0 - 8, 2 * PW - 4, PA);   // what it takes over from the map: no neighbour's middle falls inside
const FOUNT = pp(92, 0);
// Two rows of tall trees down the sides: grown by the street planter (streetscape.js) like the Common's, at these spots.
const PRADO_TREES = (() => { const g = rng(1940), out = []; for (let t = PT0 + 5; t < PT1 - 2; t += 10) for (const s of [-8.2, 8.2]) out.push(pp(t + (s > 0 ? 4.5 : 0) + (g() - .5) * 1.5, s + (g() - .5) * 1.2)); return out; })();
function prado(k) {
  const lod = k.lod;
  const BR = '#d8936f', GR = '#d3cec3';
  k.cap(PRADO, .04, BR, SURF.PAVING);
  // A granite-edged rectangle of brick round the fountain, as in the photograph.
  const [fx, fz] = FOUNT;
  k.cap(rect(fx, fz, 25, 15, PA), .052, GR, SURF.PAVING);
  k.cap(rect(fx, fz, 23.4, 13.4, PA), .056, BR, SURF.PAVING);
  // fountain: a round granite basin about 4 m across with a low rim, a central column, a bowl and a jet
  k.cap(circle(fx, fz, 2.9, 20), .06, GR, SURF.PAVING);
  k.cyl(fx, fz, 2.1, 2.1, .04, .55, '#a29f95', { seg: 24, finish: SURF.GRANITE });
  k.cyl(fx, fz, 1.82, 1.82, .5, .56, '#6f9298', { seg: 24 });                     // the water
  k.cyl(fx, fz, .55, .45, .5, .95, '#8f8c82', { seg: 10, finish: SURF.GRANITE });  // foot of the column
  k.cyl(fx, fz, .3, .26, .95, 2.0, '#9a978d', { seg: 10, finish: SURF.GRANITE });  // column
  k.cyl(fx, fz, .3, 1.0, 2.0, 2.35, '#a5a297', { seg: 16, finish: SURF.GRANITE });  // bowl
  k.cyl(fx, fz, .95, .95, 2.3, 2.4, '#7d9aa0', { seg: 16 });                        // its water
  if (lod < 2) k.cyl(fx, fz, .09, .03, 2.4, 3.6, '#e6eff1', { seg: 6 });            // jet
  // the north-east side: a high brick wall with a granite coping and bronze plaques
  const wa = pp(PT0 - 2, -PW - .3), wb = pp(PT1 + 2, -PW - .3);
  const wall = rect(...pp((PT0 + PT1) / 2, -PW - .3), PT1 - PT0 + 4, .6, PA);
  k.prism(wall, 0, 3.0, { wall: '#8e4c3b', finish: SURF.BRICK, blank: true }, '#a8a398');
  if (lod < 2) {
    k.sweep(wall, 2.9, PROFILE.band, '#b6b1a5');
    if (lod < 1) for (let t = PT0 + 5; t < PT1 - 3; t += 9.5) {
      const c = pp(t, -PW + .04);
      k.box(c[0], c[1], 1.15, .06, 1.45, 2.25, '#4a4b3c', { rot: PA, metal: true });
      k.box(c[0], c[1], 1.3, .05, 1.38, 1.45, '#b6b1a5', { rot: PA });
    }
    // the south-west side: a low granite kerb, black iron rails and benches
    for (let t = PT0 + 1; t < PT1 - 4; t += 13) {
      const a = pp(t, PW - .6), b = pp(t + 9.5, PW - .6);
      k.fins(a, b, .12, 1.0, { every: .45, w: .04, out: .04, colour: IRON, finish: SURF.IRON, ends: true });
      beam(k, [a[0], .95, a[1]], [b[0], .95, b[1]], .04, IRON);
      beam(k, [a[0], .35, a[1]], [b[0], .35, b[1]], .04, IRON);
    }
    for (const t of [52, 71, 90, 109]) {
      const c = pp(t, PW - 2.4);
      k.box(c[0], c[1], 1.9, .5, .38, .46, '#b0aba0', { rot: PA });
      k.box(c[0], c[1], 1.7, .4, 0, .38, '#8b887f', { rot: PA });
    }
  }
}

// ---------- Paul Revere statue on the Prado (Cyrus Dallin, 1940) ----------
const ST = pp(114, 0), ST_ROT = PA;           // faces Hanover Street; the church steeple stands behind it
// A round tapered tube along a 3D path (points [x, y, z], radius at each): legs, neck, head, tail and the rider's limbs.
function tube(k, P, R, colour, seg) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const rings = P.map((c, i) => {
    const d = norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])), u = norm(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = cross(d, u);
    return Array.from({ length: seg }, (_, j) => { const a = j / seg * Math.PI * 2, n = [0, 1, 2].map(q => u[q] * Math.cos(a) + w[q] * Math.sin(a)); return { n, p: [0, 1, 2].map(q => c[q] + n[q] * R[i]) }; });
  });
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < seg; j++) {
    const a = rings[i][j], b = rings[i][(j + 1) % seg], c = rings[i + 1][(j + 1) % seg], d = rings[i + 1][j];
    k.poly([a.p, b.p, c.p, d.p], colour, 0, [0, 1, 2].map(q => a.n[q] + b.n[q]), true);
  }
  for (const [i, sg] of [[0, -1], [P.length - 1, 1]]) if (R[i] > .04) k.poly(rings[i].map(r => r.p), colour, 0, norm(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)])).map(x => x * sg), true);
}
function statue(k) {
  const u = [Math.cos(ST_ROT), Math.sin(ST_ROT)], v = [-u[1], u[0]], seg = k.lod ? 6 : 10, SC = .88;
  const stone = '#9a9992', bronze = '#2e3a2e';
  // A tall granite plinth (2 m) under the bronze (about 3.3 m): about 5.3 m in all.
  k.box(...ST, 5.4, 2.8, 0, .3, '#aaa9a1', { rot: ST_ROT, finish: SURF.GRANITE });
  k.box(...ST, 4.2, 1.9, .3, 1.7, stone, { rot: ST_ROT, finish: SURF.GRANITE });
  k.box(...ST, 4.6, 2.2, 1.7, 2.0, '#b0afa7', { rot: ST_ROT, finish: SURF.GRANITE });
  const y0 = 2.0;
  // [along the way it faces, height, across] in metres of the unscaled model, turned onto the plinth
  const T = ([a, y, b]) => [ST[0] + (u[0] * a + v[0] * b) * SC, y0 + y * SC, ST[1] + (u[1] * a + v[1] * b) * SC];
  const part = (pts, radii) => tube(k, pts.map(T), radii.map(r => r * SC), bronze, seg);
  // body, neck and head (the head lowered, ears pricked), tail
  part([[-1.45, 1.85, 0], [-.75, 1.98, 0], [.2, 2.02, 0], [1.0, 1.98, 0], [1.3, 1.95, 0]], [.34, .5, .56, .5, .42]);
  part([[1.0, 2.0, 0], [1.45, 2.5, 0], [1.85, 2.9, 0]], [.4, .3, .22]);
  part([[1.85, 2.9, 0], [2.3, 2.72, 0], [2.72, 2.32, 0]], [.2, .15, .09]);
  if (k.lod < 2) for (const s of [-.1, .1]) part([[1.9, 3.05, s], [1.95, 3.3, s]], [.05, .02]);
  part([[-1.45, 1.95, 0], [-1.95, 1.7, 0], [-2.15, 1.0, 0], [-2.1, .45, 0]], [.1, .12, .1, .03]);
  // legs in a walking pose: near fore leg lifted and bent, the other three planted
  const leg = (a, b, hipY, kneeA, kneeY, footA, footY, r) => part([[a, hipY, b], [kneeA, kneeY, b], [footA, footY, b]], [r, r * .62, r * .45]);
  leg(1.0, .3, 1.75, 1.55, 1.25, 1.1, .9, .26);          // lifted fore (hoof off the ground)
  leg(.95, -.3, 1.75, 1.0, .95, .95, .03, .26);
  leg(-1.0, .3, 1.75, -1.35, .95, -1.1, .03, .28);
  leg(-.95, -.3, 1.75, -.55, .95, -.35, .35, .28);        // hind leg stepping off
  if (k.lod < 2) {
    // rider: legs, torso, arms, head and a three-cornered hat
    part([[.15, 2.55, .3], [.25, 2.0, .46], [.3, 1.55, .44]], [.16, .13, .1]);
    part([[.15, 2.55, -.3], [.25, 2.0, -.46], [.3, 1.55, -.44]], [.16, .13, .1]);
    part([[.1, 2.5, 0], [.2, 3.0, 0], [.22, 3.35, 0]], [.34, .3, .26]);
    part([[.25, 3.25, .3], [.7, 3.0, .38], [1.0, 2.85, .3]], [.09, .08, .07]);
    part([[.22, 3.25, -.3], [-.2, 3.0, -.45], [-.55, 2.55, -.5]], [.09, .09, .12]);
    part([[.22, 3.35, 0], [.22, 3.62, 0]], [.2, .19]);
    part([[.22, 3.6, 0], [.22, 3.66, 0]], [.42, .42]);
    part([[.22, 3.66, 0], [.22, 3.88, 0]], [.26, .2]);
  }
}

// ---------- Paul Revere House ----------
const A = [262.4, -425.7], Bp = [266.3, -435.1];
const FRONT = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), F = [(Bp[0] - A[0]) / FRONT, (Bp[1] - A[1]) / FRONT], IN = [F[1], -F[0]];
const M = [(A[0] + Bp[0]) / 2, (A[1] + Bp[1]) / 2];
const rp = (a, b) => [M[0] + F[0] * a + IN[0] * b, M[1] + F[1] * a + IN[1] * b];
const HW = FRONT / 2, DEPTH = 6.5, JET = .33;
const MAIN = [rp(-HW, 0), rp(HW, 0), rp(HW, DEPTH), rp(-HW, DEPTH)];
const UPPER = [rp(-HW, -JET), rp(HW, -JET), rp(HW, DEPTH), rp(-HW, DEPTH)];
const WING = [rp(.4, DEPTH), rp(HW, DEPTH), rp(HW, 11.7), rp(.4, 11.7)];
const REVERE_OUT = [[266.3, -435.1], [259.9, -437.1], [255.6, -439.6], [253.8, -434.7], [257.4, -431.4], [256.4, -428], [262.4, -425.7], [266.3, -435.1]];
const OUTN = [-IN[0], -IN[1]];                       // out of the front wall, toward North Square
// The side court, south of the house: a brick-cobbled yard behind a brick wall, entered by an iron gate in the street line.
const COURT = [rp(-9.8, 0), rp(-5.1, 0), rp(-5.1, 4.8), rp(-9.8, 4.8)];
const COURT_WALLS = [[rp(-9.8, 0), rp(-9.8, 4.8), rp(-5.1, 4.8)]];
function revere(k) {
  const lod = k.lod, wood = '#665d4f', dark = '#3d362d', shingle = '#5d5247', shutter = '#4f4b3b';
  const clap = { wall: wood, finish: SURF.CLAPBOARD, blank: true };
  const E1 = 3.15, E2 = 6.3, RIDGE = 10.5;
  // Ground storey, then the jetty: the upper storey stands out over the street and rests on a beam and pendant drops.
  k.prism(MAIN, 0, E1, clap, false);
  k.cap(UPPER, E1, dark, 0, true);
  k.prism(UPPER, E1, E2, clap, false);
  k.pitched(UPPER, E2, RIDGE, shingle, { hip: 0, finish: SURF.SLATE, gable: wood, gableFinish: SURF.CLAPBOARD, eaves: .28 });
  k.prism(WING, 0, 5.3, clap, false);
  k.pitched(WING, 5.3, 8.7, shingle, { hip: 0, finish: SURF.SLATE, gable: wood, gableFinish: SURF.CLAPBOARD, eaves: .25 });
  // Brick chimneys on the ridge.
  for (const a of [-2.5, 2.9]) {
    const c = rp(a, (DEPTH - JET) / 2 + 0), rot = Math.atan2(F[1], F[0]);
    k.box(c[0], c[1], 1.7, 1.0, RIDGE - 1.4, RIDGE + 1.7, '#8b5140', { rot, finish: SURF.BRICK });
    k.box(c[0], c[1], 1.95, 1.25, RIDGE + 1.55, RIDGE + 1.8, '#6e6a63', { rot });
  }
  // The cobbled court beside the house, its brick walls and the gate onto North Square.
  {
    const rf = Math.atan2(F[1], F[0]), rb = Math.atan2(IN[1], IN[0]), brickW = { wall: '#86483a', finish: SURF.BRICK, blank: true };
    k.cap(COURT, .17, '#74665a', SURF.PAVING);
    const wl = (c, w, d, rt) => k.box(c[0], c[1], w, d, 0, 2.5, '#86483a', { rot: rt, finish: SURF.BRICK });
    wl(rp(-9.8, 2.4), 4.9, .5, rb);                       // the wall along the south side
    wl(rp(-7.45, 4.8), .5, 4.7, rf);                     // the back wall
    k.box(...rp(-9.8, 2.4), .62, 5.0, 2.5, 2.62, '#a8a398', { rot: rb, finish: SURF.GRANITE });
    k.box(...rp(-7.45, 4.8), 4.8, .62, 2.5, 2.62, '#a8a398', { rot: rf, finish: SURF.GRANITE });
    if (lod < 2) {
      for (const a of [-9.55, -5.3]) { const c = rp(a, .3); k.box(c[0], c[1], .55, .55, 0, 2.55, '#86483a', { rot: rf, finish: SURF.BRICK }); k.box(c[0], c[1], .7, .7, 2.55, 2.68, '#a8a398', { rot: rf }); }
      const ga = rp(-9.2, .3), gb = rp(-5.6, .3);
      k.fins(ga, gb, .15, 2.2, { every: .16, w: .035, out: .035, colour: IRON, finish: SURF.IRON, ends: true });
      for (const y of [.35, 1.1, 2.1]) beam(k, [ga[0], y, ga[1]], [gb[0], y, gb[1]], .045, IRON);
      for (const a of [-8.6, -7.4, -6.2]) { const c = rp(a, .3); k.cyl(c[0], c[1], .05, .01, 2.1, 2.45, IRON, { seg: 4 }); }
    }
  }
  if (lod > 1) return;
  const rot = Math.atan2(F[1], F[0]);
  // Pendant drops under the overhang: at the corners and between.
  for (const a of [-HW + .25, -HW * .4, 0, HW * .4, HW - .25]) { const c = rp(a, -JET + .12); k.box(c[0], c[1], .2, .2, E1 - .55, E1, dark, { rot }); }
  // Front: casements with shutters, a studded door.
  const casement = (p, n, y0, w, h) => {
    const q = d => [p[0] + n[0] * d, p[1] + n[1] * d], r = wallRot(n);
    const f = q(.04), g = q(.07);
    k.box(f[0], f[1], w + .16, .08, y0 - .08, y0 + h + .08, '#4a4338', { rot: r });
    k.box(g[0], g[1], w, .07, y0, y0 + h, GLASS, { rot: r });
    if (lod < 1) {
      const lead = q(.1), c = across(n);
      for (let i = -2; i <= 2; i++) {
        const o = i * w / 4;
        beam(k, [lead[0] + c[0] * (o - w / 4), y0, lead[1] + c[1] * (o - w / 4)], [lead[0] + c[0] * (o + w / 4), y0 + h, lead[1] + c[1] * (o + w / 4)], .02, '#7a8186');
        beam(k, [lead[0] + c[0] * (o + w / 4), y0, lead[1] + c[1] * (o + w / 4)], [lead[0] + c[0] * (o - w / 4), y0 + h, lead[1] + c[1] * (o - w / 4)], .02, '#7a8186');
      }
      k.box(lead[0], lead[1], .07, .07, y0, y0 + h, '#4a4338', { rot: r });
      for (const s of [-1, 1]) { const sh = q(.08), t = across(n); k.box(sh[0] + t[0] * s * (w / 2 + .32), sh[1] + t[1] * s * (w / 2 + .32), .52, .07, y0 - .05, y0 + h + .05, shutter, { rot: r, finish: SURF.SHUTTER }); }
    }
  };
  for (const a of [-3.5, 0, 3.5]) { const p = rp(a, -JET); casement(p, OUTN, E1 + 1.0, 1.2, 1.35); }
  for (const a of [-3.5, -1.1, 4.0]) { const p = rp(a, 0); casement(p, OUTN, .95, 1.2, 1.35); }
  { const p = rp(1.8, 0), r = wallRot(OUTN), q = d => [p[0] + OUTN[0] * d, p[1] + OUTN[1] * d], d = q(.06), f = q(.03);
    k.box(f[0], f[1], 1.5, .08, 0, 2.35, '#4a4338', { rot: r });
    k.box(d[0], d[1], 1.1, .06, 0, 2.15, '#4a4538', { rot: r, finish: SURF.SHUTTER });
    const s = q(.3); k.box(s[0], s[1], 1.5, .55, 0, .18, '#8b8a84', { rot: r, finish: SURF.GRANITE }); }
  // Side and rear windows.
  const sideN = [-F[0], -F[1]], northN = F;
  casement(rp(-HW, 3.0), [-F[0], -F[1]], E1 + 1.0, 1.1, 1.3);
  casement(rp(HW, 3.0), F, E1 + 1.0, 1.1, 1.3);
  casement(rp(HW, 3.0), F, .95, 1.1, 1.3);
}

// ---------- Copp's Hill Burying Ground ----------
const LOT = [[-2.8, 57.4], [-7.5, 64.4], [-12.8, 75.8], [-10.6, 76.7], [-17.1, 90.5], [-15.5, 92], [-1.5, 101], [16.1, 109.4], [-3.3, 143.4], [-66.7, 111], [-93.1, 97.8], [-92.6, 90.5], [-83.8, 4.3], [-82.1, 1.6], [-59.6, 18], [-36.1, 33.1], [-23.3, 42.4], [-13.6, 49.7]];
const GATE_EDGE = 8, GATE_AT = .5, GATE_W = 3.6;   // the Hull Street gate: edge 7 of LOT (from [-3.3,143.4] to [-66.7,111]), halfway along
// The ring edges as fence runs, the Hull Street one cut in two to leave the gate open.
const runs = () => {
  const out = [], n = LOT.length;
  for (let i = 0; i < n; i++) {
    const a = LOT[i], b = LOT[(i + 1) % n];
    if (i !== GATE_EDGE) { out.push([a, b]); continue; }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], m = L * GATE_AT;
    const at = d => [a[0] + u[0] * d, a[1] + u[1] * d];
    out.push([a, at(m - GATE_W / 2)], [at(m + GATE_W / 2), b]);
  }
  return out;
};
const GATE = (() => { const a = LOT[GATE_EDGE], b = LOT[(GATE_EDGE + 1) % LOT.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * GATE_AT, a[1] + (b[1] - a[1]) * GATE_AT, (b[0] - a[0]) / L, (b[1] - a[1]) / L]; })();
// Big trees through the ground, kept off the gate path: elms and maples grown by streetscape.js like the Common's.
const COPPS_TREES = (() => {
  const g = rng(1661), inner = tidy(inset(tidy(LOT), 5.5)), out = [], N = [-GATE[3], GATE[2]], into = N[1] < 0 ? N : [-N[0], -N[1]];
  for (let i = 0; i < 600 && out.length < 12; i++) {
    const p = [-92 + g() * 112, 4 + g() * 138];
    if (!inside(p, inner) || out.some(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < 13)) continue;
    const d = (p[0] - GATE[0]) * into[1] - (p[1] - GATE[1]) * into[0], along = (p[0] - GATE[0]) * into[0] + (p[1] - GATE[1]) * into[1];
    if (along > -2 && along < 48 && Math.abs(d) < 6.5) continue;
    out.push(p);
  }
  return out;
})();
function burying(k) {
  const lod = k.lod, Y = .2, ring = tidy(LOT), g = rng(1659);
  // The ground is the sidewalk's height, so people walk straight in at the Hull Street gate. A low granite kerb edges it.
  k.cap(ring, Y, '#5a7340', SURF.GRASS);
  const N = [-GATE[3], GATE[2]];                       // from the gate into the ground
  const into = N[1] < 0 ? N : [-N[0], -N[1]];
  k.cap(rect(GATE[0] + into[0] * 17, GATE[1] + into[1] * 17, 2.6, 34, Math.atan2(into[1], into[0])), Y + .02, '#8c6b59', SURF.PAVING);
  k.cap(rect(GATE[0] + into[0] * 1.4, GATE[1] + into[1] * 1.4, GATE_W + 1.2, 2.8, Math.atan2(GATE[3], GATE[2])), Y + .03, '#8c6b59', SURF.PAVING);
  if (lod < 2) for (const [a, b] of runs()) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const [p, q] of [[a, b], [b, a]]) {
      k.fins(p, q, 0, .62, { every: L / 2, w: L, out: .21, colour: '#8b8a82', finish: SURF.GRANITE, ends: false });
      k.fins(p, q, .62, 1.9, { every: lod ? 2.6 : .55, w: .05, out: .025, colour: IRON, finish: SURF.IRON, ends: true });
    }
    for (const y of [.95, 1.8]) beam(k, [a[0], y, a[1]], [b[0], y, b[1]], .05, IRON);
  }
  if (lod < 2) {                                         // iron gate posts either side of the opening
    for (const s of [-1, 1]) { const c = [GATE[0] + GATE[2] * s * (GATE_W / 2 + .1), GATE[1] + GATE[3] * s * (GATE_W / 2 + .1)]; k.box(c[0], c[1], .45, .45, 0, 2.3, '#8b8a82', { rot: Math.atan2(GATE[3], GATE[2]), finish: SURF.GRANITE }); }
  }
  const inner = tidy(inset(ring, 5.5)), trees = COPPS_TREES;      // the trees are the street planter's (see `trees` on the hero)
  if (lod < 1) {
    // Low slate headstones in loose rows (the stones lean and face the paths), a few table tombs.
    const slate = ['#6c6d69', '#777670', '#5f6160', '#807d72'];
    const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
    for (let z = Math.min(...zs); z < Math.max(...zs); z += 3.3) for (let x = Math.min(...xs); x < Math.max(...xs); x += 3.5) {
      const p = [x + (g() - .5) * 1.6 + (Math.floor(z / 3.3) % 2) * 1.7, z + (g() - .5) * 1.0];
      if (!inside(p, inner) || g() < .12 || trees.some(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < 3.6)) continue;
      const along = (p[0] - GATE[0]) * into[0] + (p[1] - GATE[1]) * into[1], d = (p[0] - GATE[0]) * into[1] - (p[1] - GATE[1]) * into[0];
      if (along > -2 && along < 36 && Math.abs(d) < 2.4) continue;
      const w = .36 + g() * .22, h = .45 + g() * .4, rot = .52 + (g() - .5) * .5, c = slate[Math.floor(g() * 4)];
      // a thin tablet with a rounded head, made as a body and a narrower shoulder
      k.box(p[0], p[1], w, .07, Y, Y + h * .82, c, { rot, finish: SURF.GRANITE });
      k.box(p[0], p[1], w * .66, .07, Y + h * .82, Y + h, c, { rot, finish: SURF.GRANITE });
      if (g() < .2) k.box(p[0] + Math.cos(rot) * w * .5, p[1] + Math.sin(rot) * w * .5, w * .9, .06, Y, Y + h * .35, '#8c8b84', { rot });
    }
    for (let i = 0, t = 0; i < 400 && t < 14; i++) {
      const p = [Math.min(...xs) + g() * (Math.max(...xs) - Math.min(...xs)), Math.min(...zs) + g() * (Math.max(...zs) - Math.min(...zs))];
      if (!inside(p, inner) || trees.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 4)) continue;
      k.box(p[0], p[1], 1.9, .95, Y, Y + .62, '#9a9a92', { rot: .52, finish: SURF.GRANITE });
      k.box(p[0], p[1], 2.1, 1.15, Y + .6, Y + .7, '#b0afa6', { rot: .52 });
      t++;
    }
  }
}

export const northend = [
  { ghost: true, name: 'Paul Revere Mall', home: 'northend', outline: [PRADO_OUT], open: true, wide: true, height: 20, trees: PRADO_TREES, walls: [circle(FOUNT[0], FOUNT[1], 2.4, 12), [pp(PT0 - 2, -PW - .3), pp(PT1 + 2, -PW - .3)]], error: [.12, .7, 3], build: prado },
  { ghost: true, name: 'Old North Church', home: 'northend', outline: [WHOLE, NAVE, TOWER, CHAPEL], wide: true, height: 59.2, error: [.15, .8, 3], build: church },
  { ghost: true, name: 'Paul Revere statue', home: 'northend', outline: [rect(...ST, 5.4, 2.8, ST_ROT)], wide: true, height: 5.5, error: [.1, .5, 2], build: statue },
  { ghost: true, name: 'Paul Revere House', home: 'civic', outline: [REVERE_OUT], wide: true, walls: COURT_WALLS, height: 12.2, error: [.1, .6, 2.5], build: revere },
  { ghost: true, name: "Copp's Hill Burying Ground", home: 'northend', outline: [LOT], open: true, wide: true, height: 22, trees: COPPS_TREES, walls: runs(), error: [.15, .8, 3], build: burying },
];
