// Where the decks of the two street bridges over the Charles lie and how high, in shared metres (maps.js out()).
// Pure numbers, no three.js: world.js asks it which stretch of a street is up on a deck, waterfront and walking ask it
// what you stand on, bridges.js builds the bridges on it, and _tools/far_bake.mjs leaves their lamps out of the far city.
//
// The map marks both bridges with a flag and no height, so they lay flat on the water. Here the Longfellow climbs from
// Charles Circle over Storrow Drive to its crown in mid-river and comes down to Main Street; the Harvard Bridge carries on
// level from its overpass over Storrow Drive (overpasses.js) and comes down to Memorial Drive.
import { MAPS, out } from './maps.js';

export const PAVED = .06;            // a street lower than this lies on the ground
const LIP = .9, CLEAR = 3;           // step you can take on to a ramp from the side; below CLEAR a ramp is solid

// A straight line from a to b: at(s, t) = s metres along, t metres to its side; to() is the way back.
export function axis(a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]];
  return { a, u, v, L, at: (s, t = 0) => [a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t],
    to: (e, n) => [(e - a[0]) * u[0] + (n - a[1]) * u[1], (e - a[0]) * v[0] + (n - a[1]) * v[1]] };
}
// A smooth curve through [x, y] points that never overshoots them (Fritsch and Carlson).
export function curve(P) {
  const n = P.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return x => {
    if (x <= P[0][0]) return P[0][1];
    if (x >= P[n - 1][0]) return P[n - 1][1];
    let i = 0; while (x > P[i + 1][0]) i++;
    const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t, b = a * t;
    return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1];
  };
}

// Longfellow Bridge. s runs from Boston to Cambridge, t is positive downstream (north).
const L = axis([-505, -643], [-1179, -712.96]), sl = e => (-505 - e) / -L.u[0];
export const LONG = {
  ...L, half: 16, rail: 4.4, from: sl(-590), end: sl(-1179), shore: [sl(-625), sl(-1120)],
  h: curve([[sl(-590), 6.2], [sl(-627), 6.75], [sl(-750), 8.8], [sl(-873), 9.6], [sl(-990), 8.5], [sl(-1069), 6.3], [sl(-1122), 3.5], [sl(-1163), .8], [sl(-1179), 0]]),
  // Each carriageway comes down to Charles Circle on its own side of the station: [east, south, half width, height]
  ramps: [
    [[-590, -641.9, 6, 6.2], [-574, -640.4, 6, 6.05], [-558, -638.6, 6.2, 5.6], [-546, -636.4, 6.3, 5], [-535, -634.5, 7.6, 4.2], [-521, -631.7, 9, 3], [-507, -629, 10, 1.75], [-493, -625.5, 10.8, .75], [-478, -621.5, 11.5, 0]],
    [[-590, -661.8, 6, 6.2], [-574, -660.2, 5.9, 6.05], [-558, -658.8, 5.6, 5.6], [-546, -658, 6, 5], [-535, -657.6, 6.6, 4.2], [-521, -657.2, 7.8, 3], [-507, -657, 8.8, 1.75], [-493, -658.6, 10, .75], [-478, -660.8, 11.4, 0]],
  ],
  // The Red Line runs on between them to Charles/MGH station.
  track: [[-590, -651.8], [-565, -649.6], [-540, -647.6], [-490, -643.2], [-440, -639.4]],
};
// Harvard Bridge (Massachusetts Avenue). s from Boston to Cambridge, t positive downstream (east).
const H = axis([-2025, 383], [-2222, -154]);
export const HARV = { ...H, half: 10.7, from: 14, end: 598, shore: [40, 566], h: curve([[14, 5.7], [60, 5.75], [300, 6.3], [465, 5.9], [530, 3.9], [583, .6], [598, 0]]) };

// The deck at a shared point, or null: its height above the street.
export function deck(e, s) {
  if (s > -700 - 25 && s < -600 && e < -470 && e > -1185) {
    const [a, t] = L.to(e, s);
    if (a >= LONG.from - .01 && a <= LONG.end && Math.abs(t) <= LONG.half) return LONG.h(a);
    if (a < LONG.from) for (const R of LONG.ramps) for (let i = 1; i < R.length; i++) {
      const p = R[i - 1], q = R[i], dx = q[0] - p[0], dy = q[1] - p[1], l = dx * dx + dy * dy, k = ((e - p[0]) * dx + (s - p[1]) * dy) / l;
      if (k < -.02 || k > 1.02) continue;
      if (Math.abs((e - p[0]) * dy - (s - p[1]) * dx) / Math.sqrt(l) <= p[2] + (q[2] - p[2]) * k) return Math.max(0, p[3] + (q[3] - p[3]) * k);
    }
  } else if (e < -2000 && e > -2245 && s > -190 && s < 385) {
    const [a, t] = H.to(e, s);
    if (a >= HARV.from && a <= HARV.end && Math.abs(t) <= HARV.half) return HARV.h(a);
  }
  return null;
}
// Out over the river nobody stands under a deck: whoever is put down there is on it.
const river = (e, s) => { const B = e > -1300 ? LONG : HARV, a = B.to(e, s)[0]; return a > B.shore[0] && a < B.shore[1]; };
// On the painted ground beyond the map (world.js) a bridge is a road like any other, flat on the water: is (e, s) on one?
export const bridged = (e, s) => e > -2300 && e < -500 && s > -800 && s < 450 && deck(e, s) !== null && river(e, s);
// Between the two carriageways of the Longfellow: tracks behind a fence.
const tracks = (e, s) => { if (s > -590 || s < -725) return false; const [a, t] = L.to(e, s); return a > LONG.from && a < LONG.end - 30 && Math.abs(t) < LONG.rail; };

// deck() in the metres of one district, or null for the districts neither bridge touches.
export function held(key) {
  if (key !== 'backbay' && key !== 'beacon' && key !== 'kendall') return null;
  const m = MAPS[key];
  return (x, z) => deck(...out(m, x, z));
}
// The overpass plan of a district (overpasses.js), and on top of it the stretches of street these bridges carry: world.js
// leaves the road surface, kerbs, markings and parked cars out there and keeps everything else as it was.
const NAMES = /Longfellow|Massachusetts Avenue|Main Street|Harvard Bridge/;
export function carry(B, key, plan) {
  const up = held(key), base = plan(up);
  if (!up) return base;
  const mine = new Map();
  const spans = i => {
    if (!mine.has(i)) {
      const r = B.roads[i], f = r?.[4] || []; let on = false;
      if (r && (r[3] & 2 || NAMES.test(B.names[r[2]]))) for (let j = 0; j + 3 < f.length && !on; j += 2) for (let k = 0; k <= 4; k++) on ||= up(f[j] + (f[j + 2] - f[j]) * k / 4, f[j + 1] + (f[j + 3] - f[j + 1]) * k / 4) > PAVED;
      mine.set(i, on);
    }
    return mine.get(i);
  };
  return { ground: PAVED, ways: [], groundParts: () => null, ...base, held: up,
    lift(i, before) { const b = base?.lift(i, before) || null; return !before && spans(i) ? (x, z) => Math.max(b ? b(x, z) : 0, up(x, z) || 0) : b; } };
}
// The lamps, trees and parked cars of the flat street go, once everything is placed (so nothing else in the district moves).
export function clearDecks(streets, key) {
  const up = held(key);
  if (up) for (const list of [streets.lamps, streets.trees, streets.parked]) for (let i = list.length - 1; i >= 0; i--) if (up(list[i].x, list[i].z) > PAVED) {
    if (list[i].solid) { list[i].solid.minH = 99; list[i].solid.gone = true; }
    list.splice(i, 1);
  }
}
// Walking and driving on the decks. `spot()` says where the player is, so a question about the ground there, asked with the
// height they stand at, tells a deck from the street or the water under it.
export function stand(world, key, spot, hill = () => 0) {
  const m = MAPS[key], height = (x, z) => deck(...out(m, x, z)), pavement = world.pavementY, wet = world.submerged, decks = world.deckHeights;
  let level = 0;
  world.pavementY = (x, z, ref) => {
    const g = pavement(x, z, ref);
    if (ref === undefined) return g;
    const [e, s] = out(m, x, z), d = deck(e, s);
    const y = d === null ? g : river(e, s) ? d : d < CLEAR ? (ref > d - LIP ? d : g) : Math.abs(d - ref) < Math.abs(g - ref) ? d : g;
    const p = spot(); if (Math.abs(p.x - x) + Math.abs(p.z - z) < 1.5) level = y;
    return y;
  };
  world.submerged = (x, z) => {
    const [e, s] = out(m, x, z), d = deck(e, s);
    if (d === null) return level > 1 && deckHere(x, z) ? true : wet(x, z);
    if (level > d - LIP || river(e, s) && deckHere(x, z, true)) return tracks(e, s);
    return d < CLEAR || wet(x, z);
  };
  // Standing on one of these decks, off its edge is as good as water: the railing keeps you on.
  const deckHere = (x, z, only) => { const p = spot(), d = height(p.x, p.z); return d !== null && Math.abs(level - d) < 1.2 && (only || !decks?.(x, z).some(o => Math.abs(o.h - level) < 1.5)); };
  if (decks) world.deckHeights = (x, z) => { const r = decks(x, z), d = height(x, z); if (d !== null) r.push({ h: d, clear: d < CLEAR ? 0 : d - 1 }); return r; };
  else world.deckHeights = (x, z) => { const d = height(x, z); return d === null ? [] : [{ h: d, clear: d < CLEAR ? 0 : d - 1 }]; };
}
