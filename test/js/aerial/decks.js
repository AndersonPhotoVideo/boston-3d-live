// Where the decks of the two street bridges over the Charles lie and how high, in shared metres (maps.js out()).
// Pure numbers, no three.js: world.js asks it which stretch of a street is up on a deck, waterfront and walking ask it
// what you stand on, bridges.js builds the bridges on it, and _tools/far_bake.mjs leaves their lamps out of the far city.
//
// The map marks both bridges with a flag and no height, so they lay flat on the water. Here the Longfellow climbs from
// Charles Circle over Storrow Drive to its crown in mid-river and comes down to Main Street; the Harvard Bridge carries on
// level from its overpass over Storrow Drive (overpasses.js) and comes down to Memorial Drive.
import { MAPS, convert, out } from './maps.js';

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
  apron: [[-491.49, -669.21, .6], [-487.12, -672.3, .02], [-479.65, -672.08, 0]],
  // The Red Line runs on between them to Charles/MGH station.
  track: [[-590, -651.8], [-565, -649.6], [-540, -647.6], [-490, -643.2], [-440, -639.4]],
};
export function edge(side, k, i, inset = 0) {
  const R = LONG.ramps[side], turn = j => axis(R[j], R[j + 1]).v, a = turn(Math.max(0, i - 1)), b = turn(Math.min(R.length - 2, i)), l = Math.hypot(a[0] + b[0], a[1] + b[1]), n = [(a[0] + b[0]) / l, (a[1] + b[1]) / l];
  const w = k * (R[i][2] - inset) / (n[0] * a[0] + n[1] * a[1]);
  return [R[i][0] + n[0] * w, R[i][1] + n[1] * w, R[i][3]];
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const PARAPET = .36, FOOT = .2;
export const PARAPETS = LONG.ramps.flatMap((R, side) => [-1, 1].flatMap(k => R.slice(1).flatMap((q, j) => {
  if (q[3] < .05 && R[j][3] < .5) return [];
  const cut = side && j === R.length - 2 && k * axis(R[j], q).v[1] < 0 ? FOOT : 1, [out, mid, back] = [0, PARAPET / 2, PARAPET].map(inset => { const a = edge(side, k, j, inset); return [a, mix(a, edge(side, k, j + 1, inset), cut)]; });
  return [{ side, k, out, mid, back, open: j < 2, last: j === R.length - 2, cut: cut < 1 }];
})));
// Harvard Bridge (Massachusetts Avenue). s from Boston to Cambridge, t positive downstream (east).
const H = axis([-2025, 383], [-2222, -154]);
const ease = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, EDGE = 10.7;
const rise = curve([[-122, 0], [-117, .28], [-109, .88], [-101, 1.52], [-93, 2.19], [-85, 2.88], [-77, 3.56], [-69, 4.23], [-62, 4.74], [-53, 5.44], [-44, 5.7], [14, 5.7], [60, 5.75], [300, 6.3], [465, 5.9], [530, 3.9], [576, .85], [587, .33], [592, .2], [596, 0]]);
export const HARV = {
  ...H, half: EDGE, from: -121.5, end: 596, shore: [40, 566], paved: [-115.5, 590], clear: 3.7, h: rise,
  mouth: [-35.4, -32.9, -25.9, -23.2], gate: [9.5, 12.5], wall: -74, smoot: -31.1, barrier: [-108.5, 583.5], rail: [-112, 591.5], ends: [594.4, 596],
  kerb(s, g) {
    const k = 7.35 + .65 * ease(-116, -96, s), [a, b, c, d] = HARV.mouth;
    return g < 0 || s <= a || s >= d ? k : s < b ? k + (EDGE - k) * (s - a) / (b - a) : s > c ? k + (EDGE - k) * (d - s) / (d - c) : EDGE;
  },
  walk: s => Math.max(.16, rise(s) + .13 * ease(-119, -112, s) * (1 - ease(585, 591, s))),
};
const strip = (g, t, half, ...runs) => runs.map(([a, b]) => [a, b, g * t, half]);
const flared = (g, ...runs) => runs.flatMap(([a, b]) => [
  ...strip(g, 8.15, .15, [a + 4.5, b - 4.5]),
  ...[8.6, 8.45, 8.3].flatMap((t, i) => strip(g, t, .15, [a + 1.5 * i, a + 1.5 * i + 1.5], [b - 1.5 * i - 1.5, b - 1.5 * i])),
]);
const FENCES = [
  ...flared(-1, HARV.barrier), ...flared(1, [HARV.barrier[0], HARV.mouth[0] - 1.5], [HARV.mouth[3] + 1.5, HARV.barrier[1]]),
  ...strip(-1, 10.45, .1, HARV.rail), ...strip(1, 10.45, .1, [HARV.rail[0], HARV.mouth[1]], [HARV.mouth[2], HARV.gate[0]], [HARV.gate[1], HARV.rail[1]]),
];

export const WALLS = (() => {
  const list = [], add = (a, b, lo0, lo1, hi0, hi1, half = 0) => list.push({ a: a.slice(0, 2), b: b.slice(0, 2), lo0, lo1, hi0, hi1, half });
  for (const { mid: [a, b], open, last } of PARAPETS) { add(a, b, open ? a[2] - 1 : -.3, open ? b[2] - 1 : -.3, a[2] + 1, b[2] + 1, PARAPET / 2); if (last) add(b, b, -.3, -.3, b[2] + 1.4, b[2] + 1.4, .4); }
  for (const side of [0, 1]) { const a = edge(side, -1, 2), b = edge(side, 1, 2); add(a, b, -.3, -.3, a[2], b[2]); }
  const block = (s, w, d, top) => { const r = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => L.at(s + i * w / 2, j * d / 2)); r.forEach((p, i) => add(p, r[(i + 1) % 4], -1, -1, top, top)); };
  block(LONG.from, 3, 31.6, LONG.h(LONG.from) - 1); block(LONG.shore[0] - 2.5, 5, 31.4, LONG.h(LONG.shore[0]) - 1);
  const n = Math.round((LONG.end - 8 - LONG.from) / 9), S = Array.from({ length: n + 1 }, (_, i) => LONG.from + (LONG.end - 8 - LONG.from) * i / n);
  for (let i = 1; i <= n; i++) for (const [t, top] of [[15.85, 1.26], [LONG.rail, 1.65]]) for (const g of [-1, 1]) {
    const p = S[i - 1], q = S[i], low = p > LONG.shore[1]; add(L.at(p, g * t), L.at(q, g * t), low ? -.3 : LONG.h(p) - 1, low ? -.3 : LONG.h(q) - 1, LONG.h(p) + top, LONG.h(q) + top, .07);
  }
  for (let i = 1; i < LONG.track.length; i++) { const d = axis(LONG.track[i - 1], LONG.track[i]); for (let x = 8; x < d.L; x += i < 4 ? 14 : 28) for (const k of [-1, 1]) add(d.at(x - .25, k * 2.2), d.at(x + .25, k * 2.2), 0, 0, 5.3, 5.3, .25); }
  return list;
})();

// The deck at a shared point, or null: its height above the street.
export function deck(e, s) {
  if (s > -700 - 25 && s < -600 && e < -470 && e > -1185) {
    const [a, t] = L.to(e, s);
    if (a >= LONG.from - .01 && a <= LONG.end && Math.abs(t) <= LONG.half) return LONG.h(a) + (Math.abs(t) > 13.2 ? .14 : 0);
    if (a < LONG.from) for (const R of LONG.ramps) for (let i = 1; i < R.length; i++) {
      const p = R[i - 1], q = R[i], dx = q[0] - p[0], dy = q[1] - p[1], l = dx * dx + dy * dy, k = ((e - p[0]) * dx + (s - p[1]) * dy) / l;
      if (k < (i === 1 ? -.09 : -.06) || k > (i === R.length - 1 ? 1.02 : 1.06)) continue;
      if (Math.abs((e - p[0]) * dy - (s - p[1]) * dx) / Math.sqrt(l) <= p[2] + (q[2] - p[2]) * k) return Math.max(0, p[3] + (q[3] - p[3]) * k);
    }
    if (a < LONG.from) {
      const [p, q, r] = LONG.apron, d = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1]), i = ((q[1] - r[1]) * (e - r[0]) + (r[0] - q[0]) * (s - r[1])) / d, j = ((r[1] - p[1]) * (e - r[0]) + (p[0] - r[0]) * (s - r[1])) / d;
      if (i >= 0 && j >= 0 && i + j <= 1) return i * p[2] + j * q[2];
    }
  } else if (e < -1960 && e > -2245 && s > -190 && s < 505) {
    const [a, t] = H.to(e, s);
    if (a >= HARV.from && a <= HARV.end && Math.abs(t) <= HARV.half) return Math.abs(t) <= HARV.kerb(a, Math.sign(t)) ? HARV.h(a) : a <= HARV.ends[t < 0 ? 0 : 1] ? HARV.walk(a) : null;
  }
  return null;
}
// Out over the river nobody stands under a deck: whoever is put down there is on it.
const river = (e, s) => { const B = e > -1300 ? LONG : HARV, a = B.to(e, s)[0]; return a > B.shore[0] && a < B.shore[1]; };
// On the painted ground beyond the map (world.js) a bridge is a road like any other, flat on the water: is (e, s) on one?
export const bridged = (e, s) => e > -2300 && e < -500 && s > -800 && s < 450 && deck(e, s) !== null && river(e, s);
export const landing = (key, x, z) => {
  if (!MAPS[key]) return false;
  const [s, t] = HARV.to(...out(MAPS[key], x, z));
  return s > HARV.end && s < HARV.end + 40 && Math.abs(t) < 14;
};
export const painted = (key, line) => {
  if (!MAPS[key]) return null;
  const [a, b] = [line[0], line.at(-1)].map(p => HARV.to(...out(MAPS[key], ...p))), s = (a[0] + b[0]) / 2, t = (a[1] + b[1]) / 2, way = Math.sign(b[0] - a[0]);
  if (s < HARV.from || s > HARV.end || Math.abs(a[1]) > 1.5 || Math.abs(b[1]) > 1.5) return null;
  return { on: [4.8 - way * t, 1.6 - way * t], back: [4.8 + way * t, 1.6 + way * t], right: 6.2, left: 6.2, sides: 0 };
};
// Between the two carriageways of the Longfellow: tracks behind a fence.
const tracks = (e, s) => { if (s > -590 || s < -725) return false; const [a, t] = L.to(e, s); return a > LONG.from && a < LONG.end - 30 && Math.abs(t) < LONG.rail; };

const carriageway = (e, s) => {
  if (s < -725 || s > -600 || e < -1185 || e > -478) return null;
  const [a, t] = L.to(e, s), side = t < 0 ? 0 : 1;
  if (a >= LONG.from) return a > LONG.end - 45 ? null : L.at(a, (side ? 1 : -1) * (LONG.rail + 13.2) / 2);
  const R = LONG.ramps[side]; let best = null;
  for (let i = 1; i < R.length; i++) {
    const p = R[i - 1], q = R[i], dx = q[0] - p[0], dy = q[1] - p[1], k = Math.max(0, Math.min(1, ((e - p[0]) * dx + (s - p[1]) * dy) / (dx * dx + dy * dy))), c = [p[0] + dx * k, p[1] + dy * k], d = Math.hypot(e - c[0], s - c[1]);
    if (!best || d < best[2]) best = [...c, d, p[3] + (q[3] - p[3]) * k];
  }
  if (best[2] > 9) return null;
  const w = Math.min(1, best[3] / .75); return [e + (best[0] - e) * w, s + (best[1] - s) * w];
};

// deck() in the metres of one district, or null for the districts neither bridge touches.
export function held(key) {
  if (key !== 'backbay' && key !== 'beacon' && key !== 'kendall') return null;
  const m = MAPS[key];
  return (x, z) => deck(...out(m, x, z));
}
// The overpass plan of a district (overpasses.js), and on top of it the stretches of street these bridges carry: world.js
// leaves the road surface, kerbs and markings out there and keeps everything else as it was.
const NAMES = /Longfellow|Massachusetts Avenue|Main Street|Harvard Bridge/;
export function carry(B, key, plan) {
  const up = held(key);
  if (!up) return plan(up);
  const m = MAPS[key], laid = (x, z) => { const d = up(x, z); if (d === null) return d; const [e, s] = out(m, x, z), a = e < -1960 ? H.to(e, s)[0] : 0; return e < -1960 && (a < HARV.paved[0] || a > HARV.paved[1]) ? 0 : d; };
  const base = plan(laid);
  const mine = new Map();
  const spans = i => {
    if (!mine.has(i)) {
      const r = B.roads[i], f = r?.[4] || []; let on = false;
      if (r && (r[3] & 2 || NAMES.test(B.names[r[2]]))) for (let j = 0; j + 3 < f.length && !on; j += 2) for (let k = 0; k <= 4; k++) on ||= laid(f[j] + (f[j + 2] - f[j]) * k / 4, f[j + 1] + (f[j + 3] - f[j + 1]) * k / 4) > PAVED;
      mine.set(i, on);
    }
    return mine.get(i);
  };
  B.roads.forEach((r, i) => { if (r[3] & 1 && /Longfellow/.test(B.names[r[2]]) && spans(i)) r[1] = Math.min(r[1], 10.6); });
  const centre = (i, x, z) => {
    if (!spans(i)) return null;
    const p = carriageway(...out(m, x, z)); return p && convert('common', key, ...p);
  };
  return { ground: PAVED, ways: [], groundParts: () => null, ...base, held: up, centre,
    road: (x, z, y) => { const d = up(x, z); return d !== null && d > .02 && Math.abs(d - y) < 3 ? d : null; },
    lift(i) { const b = base?.lift(i) || null; return spans(i) ? (x, z) => Math.max(b ? b(x, z) : 0, laid(x, z) || 0) : b; } };
}
// The lamps and trees of the flat street go, once everything is placed (so nothing else in the district moves).
export function clearDecks(streets, key) {
  const up = held(key);
  if (up) for (const list of [streets.lamps, streets.trees]) for (let i = list.length - 1; i >= 0; i--) if (up(list[i].x, list[i].z) > PAVED) {
    if (list[i].solid) { list[i].solid.minH = 99; list[i].solid.gone = true; }
    list.splice(i, 1);
  }
}
// Walking and driving on the decks. `spot()` says where the player is, so a question about the ground there, asked with the
// height they stand at, tells a deck from the street or the water under it.
export function stand(world, key, spot, hill = () => 0) {
  const m = MAPS[key], height = (x, z) => deck(...out(m, x, z)), pavement = world.pavementY, wet = world.submerged, decks = world.deckHeights;
  const solid = e => e > -1300 ? CLEAR : HARV.clear;
  let level = 0;
  world.pavementY = (x, z, ref) => {
    const g = pavement(x, z, ref);
    if (ref === undefined) return g;
    const [e, s] = out(m, x, z), d = deck(e, s);
    const y = d === null ? g : river(e, s) ? d : d < solid(e) ? (ref > d - LIP ? d : g) : Math.abs(d - ref) < Math.abs(g - ref) ? d : g;
    const p = spot(); if (Math.abs(p.x - x) + Math.abs(p.z - z) < 1.5) level = y;
    return y;
  };
  world.submerged = (x, z) => {
    const [e, s] = out(m, x, z), d = deck(e, s);
    if (d === null) return level > 1 && deckHere(x, z) ? true : !decks?.(x, z).some(o => Math.abs(o.h - level) < 1.5) && wet(x, z);
    if (level > d - LIP || river(e, s) && deckHere(x, z, true)) return tracks(e, s);
    return d < solid(e) || wet(x, z);
  };
  // Standing on one of these decks, off its edge is as good as water: the railing keeps you on.
  const deckHere = (x, z, only) => { const p = spot(), d = height(p.x, p.z); return d !== null && Math.abs(level - d) < 1.2 && (only || !decks?.(x, z).some(o => Math.abs(o.h - level) < 1.5)); };
  if (decks) world.deckHeights = (x, z) => { const r = decks(x, z), d = height(x, z); if (d !== null) r.push({ h: d, clear: d < solid(out(m, x, z)[0]) ? 0 : d - 1.1 }); return r; };
  else world.deckHeights = (x, z) => { const d = height(x, z); return d === null ? [] : [{ h: d, clear: d < solid(out(m, x, z)[0]) ? 0 : d - 1.1 }]; };
  if (key === 'beacon') return;
  const collide = world.collide, walk = world.moveWalker, back = (s, t) => convert('common', key, ...HARV.at(s, t));
  const aboard = (x, z, r) => {
    const p = spot(); if (Math.abs(p.x - x) + Math.abs(p.z - z) > r) return null;
    const [e, s] = out(m, x, z), d = deck(e, s); if (d === null || e > -1960 || Math.abs(level - d) > 1.3) return null;
    return HARV.to(e, s);
  };
  const push = (p, r) => {
    let n = null;
    for (const [a, b, t, half] of FENCES) {
      const s = p[0] - Math.max(a, Math.min(b, p[0])), q = p[1] - t, l = Math.hypot(s, q);
      if (l >= half + r) continue;
      n = l > 1e-4 ? [s / l, q / l] : [0, -Math.sign(t)];
      p = [p[0] + n[0] * (half + r - l), p[1] + n[1] * (half + r - l)];
    }
    return n && [p, n];
  };
  world.collide = (x, z, r, smash) => {
    const at = aboard(x, z, 4); if (!at) return collide(x, z, r, smash);
    const c = level > 1.4 ? { x, z, hit: false, nx: 0, nz: 0 } : collide(x, z, r, smash), got = push(HARV.to(...out(m, c.x, c.z)), r);
    if (!got) return c;
    const [px, pz] = back(...got[0]), [qx, qz] = back(got[0][0] + got[1][0], got[0][1] + got[1][1]), nx = qx - px + (c.hit ? c.nx : 0), nz = qz - pz + (c.hit ? c.nz : 0), l = Math.hypot(nx, nz) || 1;
    return { x: px, z: pz, hit: true, nx: nx / l, nz: nz / l };
  };
  world.moveWalker = (state, dx, dz, radius = .31) => {
    if (!aboard(state.x, state.z, .6)) return walk(state, dx, dz, radius);
    if (level > 1.4) { state.x += dx; state.z += dz; } else walk(state, dx, dz, radius);
    const got = push(HARV.to(...out(m, state.x, state.z)), radius); if (got) [state.x, state.z] = back(...got[0]);
  };
}
