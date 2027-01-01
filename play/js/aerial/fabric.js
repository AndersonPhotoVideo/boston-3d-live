// Ordinary towers, office blocks and roofs in every district.
//
// dress(b, P, k, district)   towers (kind glass), mid-rise blocks (kind tower) and the upper tiers of setback towers
// roofTop(b, P, k, district, ring, y)   the roof of every building buildings.js draws itself (rows and sheds)
//
// Rules for this file
//  * Only b.ring, b.h, b.minH, b.colour, b.material, b.id and b.c are read; P is used for P.kind and, when it has
//    them, P.edges (stitched neighbour districts pass only { kind, seed, ring }).
//  * The look of a building depends on where it stands (district + rounded footprint centre), never on b.id or
//    P.seed, so a tower looks the same from every district that draws it.
//  * k.lod 0 and 1 get the full model, 2 (far neighbours) gets a bare prism: 30 to 150 triangles, no plant.
//
// Facade families, each copied from a named Boston building (photos in _review/refs/fabric, see SOURCES.md):
//   precast   JFK Federal Building, Government Center         tan precast grid, deep windows, dark crown band
//   granite   60 State Street                                 pale granite piers and spandrels
//   ribbon    One Financial Center, 28 State Street           pale spandrel bands and blue-green glass ribbons
//   bronze    One Boston Place                                dark bronze curtain wall, tall slit windows
//   mirror    Millennium Tower                                blue-green mirror unitised curtain wall
//   unitised  One Post Office Square, Winthrop Center         clear unitised glass with dark shadow-box spandrels
//   brown     One Beacon Street                               brown precast with dark window ribbons
import { districtStyle } from './frontages.js';
import { SURF, PROFILE, inset, ledge, obb, rect, circle, rng, area, tidy, inside } from './kit.js';

// ---------- colour ----------
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const tone = (c, f) => hex(hx(c).map(v => v * f));
const blend = (a, b, t) => { const p = hx(a), q = hx(b); return hex(p.map((v, i) => v + (q[i] - v) * t)); };
const luma = c => { const [r, g, b] = hx(c); return (.2126 * r + .7152 * g + .0722 * b) / 255; };
const valid = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const step = (v, n) => Math.round(v * n) / n;       // quantise, so few distinct colour strings exist

// ---------- stable seeds ----------
const KEYS = ['civic', 'zakim', 'beacon', 'common', 'southend', 'dorchester', 'backbay'];
function hash(a, b, c) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2246822519)) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return (h ^ h >>> 16) >>> 0;
}
const seedAt = (district, c) => hash(Math.round(c[0]), Math.round(c[1]), KEYS.indexOf(district) + 1) % 1000003 + 1;

// ---------- records and the spatial index ----------
// Neighbours come from the district's own building list once walk.js has handed it over (town), which is before any of it
// is drawn: a district is made ready while another is still on screen. Otherwise from the records this file has been shown so far.
const indexes = new Map(), towns = new Map();
export const town = (district, buildings) => { towns.set(district, buildings); };
export const townOf = district => towns.get(district);
export const leaveTown = (district, buildings) => { if (towns.get(district) !== buildings) return; towns.delete(district); indexes.delete(district); };
const CELL = 60;
const cellKey = (i, j) => i * 4096 + j;
function recordOf(b) {
  const ring = tidy(b.ring);
  let x = 0, z = 0;
  for (const p of ring) { x += p[0]; z += p[1]; }
  const n = ring.length || 1;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of ring) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  return { b, ring, c: [x / n, z / n], area: Math.abs(area(ring)), minH: b.minH || 0, h: b.h, id: b.id, box: [x0, z0, x1, z1] };
}
function addRecord(ix, b) {
  if (ix.recs.has(b)) return ix.recs.get(b);
  const R = recordOf(b);
  ix.recs.set(b, R);
  const [x0, z0, x1, z1] = R.box;
  for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
    const k = cellKey(i, j);
    (ix.cells.get(k) || ix.cells.set(k, []).get(k)).push(R);
  }
  return R;
}
function indexFor(district) {
  const list = towns.get(district);
  let ix = indexes.get(district);
  if (!ix || (list && ix.src !== list)) {
    ix = { src: list || null, cells: new Map(), recs: new Map() };
    indexes.set(district, ix);
    if (list) for (const b of list) addRecord(ix, b);
  }
  return ix;
}
function around(ix, x, z) {
  return ix.cells.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL))) || [];
}
const overlaps = (A, B) => inside(A.c, B.ring) || inside(B.c, A.ring);
const sameRing = (A, B) => Math.hypot(A.c[0] - B.c[0], A.c[1] - B.c[1]) < 2 && Math.abs(A.area / (B.area || 1) - 1) < .15;

// What stands around one building: duplicates, the tier above, the base below.
function context(ix, R) {
  const near = new Set();
  for (const k of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) for (const o of around(ix, R.c[0] + k[0] * CELL * .5, R.c[1] + k[1] * CELL * .5)) near.add(o);
  for (const o of around(ix, R.box[0], R.box[1])) near.add(o);
  for (const o of around(ix, R.box[2], R.box[3])) near.add(o);
  let dup = false, lift = 0, anchor = R;
  const above = [];
  for (const o of near) {
    if (o === R) continue;
    if (sameRing(R, o) && Math.abs(o.minH - R.minH) < 1 && (o.h > R.h + .01 || (Math.abs(o.h - R.h) <= .01 && o.id < R.id))) dup = true;
    if (!overlaps(R, o)) continue;
    if (o.area > anchor.area * 1.05 && !sameRing(R, o)) anchor = o;
    if (o.h > R.h + 1.5 && !sameRing(R, o) && o.minH < R.h + 4) above.push(o);
    if (o.h < R.h - 3 && o.minH < 1 && inside(R.c, o.ring) && o.area > R.area * 1.1) lift = Math.max(lift, o.h);
  }
  return { dup, lift, anchor, above, tierAbove: above.length > 0 };
}
export function whole(b, district) { const ix = indexFor(district), c = context(ix, addRecord(ix, b)); return !c.dup && !c.lift; }
// True where some taller part stands on top of this roof.
const blockedAt = (ctx, p) => ctx.above.some(o => inside(p, o.ring));

// ---------- plain helpers ----------
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len = p => Math.hypot(p[0], p[1]);

// Real piers standing proud of a wall, one on every `every`-th bay line, so they sit where the facade shader's mullions are.
function piers(k, a, b, y0, y1, bay, fin) {
  if (k.lod > 1 || y1 - y0 < 1) return;
  const L = len(sub(b, a));
  if (L < 5) return;
  const nb = Math.max(1, Math.round(L / bay)), every = Math.max(1, fin.every || 1), n = Math.max(1, Math.round(nb / every));
  const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [-u[1], u[0]], w = fin.w, out = fin.out;
  const P = (t, d, y) => [a[0] + u[0] * t + N[0] * d, y, a[1] + u[1] * t + N[1] * d];
  for (let i = 0; i <= n; i++) {
    const s = Math.min(L - w / 2, Math.max(w / 2, L * i / n)), l = s - w / 2, h = s + w / 2;
    k.poly([P(l, out, y0), P(h, out, y0), P(h, out, y1), P(l, out, y1)], fin.colour, fin.finish || 0, [N[0], 0, N[1]]);
    for (const [t, e] of [[l, -1], [h, 1]]) k.poly([P(t, 0, y0), P(t, out, y0), P(t, out, y1), P(t, 0, y1)], fin.colour, fin.finish || 0, [u[0] * e, 0, u[1] * e]);
    k.poly([P(l, 0, y1), P(h, 0, y1), P(h, out, y1), P(l, out, y1)], fin.colour, fin.finish || 0, [0, 1, 0]);
  }
}

// Flat roof with a parapet and coping. skip(i) leaves a wall out where a taller part stands on that edge.
function parapet(k, ring, y, { h = 1, t = .3, wall = '#a39b8e', coping = null, floor = '#77736b', finish = 0, skip = null, thin = false } = {}) {
  const r = tidy(ring), n = r.length;
  k.cap(r,y,floor,floor===MEMBRANE.gravel?SURF.GRAVEL:SURF.MEMBRANE);
  if (k.lod > 1 || Math.abs(area(r)) < 14) return;
  const q = inset(r, t), P = (p, hh) => [p[0], y + hh, p[1]];
  const cheap = thin || n > 20;
  for (let i = 0; i < n; i++) {
    if (skip && skip(i)) continue;
    const j = (i + 1) % n, o = [r[i][1] - r[j][1], 0, r[j][0] - r[i][0]];
    k.poly([P(r[i], 0), P(r[j], 0), P(r[j], h), P(r[i], h)], wall, finish, o);
    if (!cheap) k.poly([P(q[i], 0), P(q[j], 0), P(q[j], h), P(q[i], h)], wall, finish, [-o[0], 0, -o[2]]);
    k.poly([P(r[i], h), P(r[j], h), P(q[j], h), P(q[i], h)], coping || wall, finish, [0, 1, 0]);
  }
}

// ---------- roof plant ----------
const MEMBRANE = { white: '#d4d6d4', pale: '#b1b7bb', grey: '#858990', black: '#44474e', tan: '#aca598', gravel: '#999993' };
function membrane(r, kind) {
  const v = r();
  if (kind === 'row') return v < .23 ? MEMBRANE.black : v < .47 ? MEMBRANE.grey : v < .64 ? MEMBRANE.gravel : v < .83 ? MEMBRANE.pale : MEMBRANE.white;
  if (kind === 'tall') return v < .45 ? MEMBRANE.pale : v < .75 ? MEMBRANE.gravel : v < .9 ? MEMBRANE.grey : MEMBRANE.white;
  return v < .4 ? MEMBRANE.white : v < .65 ? MEMBRANE.pale : v < .82 ? MEMBRANE.grey : v < .92 ? MEMBRANE.black : MEMBRANE.tan;
}
const HVAC = ['#9fa5a8', '#8b9194', '#b0b4b2', '#7d8386'], DARK = '#2b2e31', GLASSROOF = '#34464f';

// Scatter stair and lift penthouses, cooling towers, air handlers, ducts and skylights over a roof, aligned to its
// long axis, inside the footprint and clear of any taller part. o: { tall, size, wall, r }
function plant(k, R, ring, y, ctx, r, o = {}) {
  if (k.lod > 1) return;
  const ob = obb(ring), rot = Math.atan2(ob.u[1], ob.u[0]), A = Math.abs(area(ring));
  if (A < 60 || ob.b < 3.4) return;
  const placed = [], wall = o.wall || '#8d887d', margin = 1.5;
  const free = (s, t, w, d, m = margin) => {
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) {
      const p = ob.at(s + i * (w / 2 + m), t + j * (d / 2 + m));
      if (!inside(p, ring) || (ctx && blockedAt(ctx, p))) return false;
    }
    for (const q of placed) if (Math.abs(s - q.s) < (w + q.w) / 2 + .6 && Math.abs(t - q.t) < (d + q.d) / 2 + .6) return false;
    return true;
  };
  const put = (w, d, tries = 10) => {
    for (let n = 0; n < tries; n++) {
      const s = (r() * 2 - 1) * Math.max(0, ob.a - w / 2 - margin), t = (r() * 2 - 1) * Math.max(0, ob.b - d / 2 - margin);
      if (free(s, t, w, d)) { placed.push({ s, t, w, d }); const c = ob.at(s, t); return { x: c[0], z: c[1], s, t }; }
    }
    return null;
  };
  const box = (w, d, h, col, tries) => { const p = put(w, d, tries); if (!p) return null; k.box(p.x, p.z, w, d, y, y + h, col, { rot }); return { ...p, w, d, h }; };
  const unit = () => {                       // air handler on a curb
    const w = 1.3 + r() * 1.6, d = 1 + r() * 1.1, p = put(w, d); if (!p) return;
    const c = HVAC[Math.floor(r() * HVAC.length)];
    k.box(p.x, p.z, w + .3, d + .3, y, y + .32, '#55585a', { rot });
    const top=y+1.12+r()*.5;
    k.box(p.x,p.z,w,d,y+.32,top,c,{rot});
    if(!k.mobile)k.cap(circle(p.x,p.z,Math.min(w,d)*.34,8),top+.04,DARK);
  };
  const A1 = o.tall ? 1 : 0;
  // penthouse: stairs and lifts
  const pw = o.tall ? 5 + r() * 5 : 2.6 + r() * 2, pd = o.tall ? 5 + r() * 4 : 2.4 + r() * 2.4;
  if (A > 90) box(Math.min(pw, ob.a * .6), Math.min(pd, ob.b * .7), o.tall ? 4.2 + r() * 3 : 2.5 + r() * .6, wall, 14);
  if (o.tall) {                              // cooling towers with fans, a duct run, a mast
    const nt = A > 700 ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2);
    for (let i = 0; i < nt; i++) {
      const b = box(3.4, 3.4, 3.2, '#7f878a', 12);
      if (b) k.cyl(b.x, b.z, 1.2, 1.2, y + 3.2, y + 3.45, DARK, { seg: 10 });
    }
    for (let i = 0; i < 2 + Math.floor(r() * 3); i++) unit();
    if (r() < .5) { const w = 9 + r() * 8, d = put(w, .8, 8); if (d) k.box(d.x, d.z, w, .8, y, y + .9, '#9ea3a4', { rot }); }
    if (r() < .35) { const m = put(1, 1, 6); if (m) k.cyl(m.x, m.z, .28, .08, y, y + 26 + r() * 22, '#a9adaf', { seg: 6 }); }
  } else {
    const nu = Math.min(6, Math.floor(A / 150) + 1 + Math.floor(r() * 3));
    for (let i = 0; i < nu; i++) unit();
    const ns = A > 260 && r() < .7 ? 1 + Math.floor(r() * 2) : 0;
    for (let i = 0; i < ns; i++) { const w = 1.4 + r() * 1.6, p = put(w, 2.6 + r() * 2.5, 8); if (p) k.box(p.x, p.z, w, 2.6, y, y + .7, GLASSROOF, { rot }); }
    if (r() < .4) { const p = put(.9, .9, 6); if (p) k.box(p.x, p.z, .9, .9, y, y + .45, DARK, { rot }); }
  }
}

// ---------- facade families ----------
// Each returns the pieces a tower or block is built from. `r` is the building's own random stream.
const WALL = (c, extra) => ({ wall: c, ...extra });
const FAMILY = {
  // JFK Federal Building (Paul Rudolph/Gropius): tan precast frame, deep punched windows, dark band at the top
  precast: r => {
    const wall = tone('#a99b87', step(.94 + r() * .12, 25));
    return {
      floor: 3.9, lobby: 6.6, mechFloors: 2, crown: 'band',
      shaft: { wall, finish: SURF.CONCRETE, glass: '#2a3035', refl: .22, bay: 3.05, floor: 3.9, win: [.5, .6], recess: .55, bars: [1, 0] },
      lobbySpec: { wall: tone(wall, .86), finish: SURF.CONCRETE, glass: '#222a2f', refl: .3, bay: 4.6, floor: 6.6, win: [.7, .72], recess: .6 },
      mech: { wall: '#4b4036', finish: SURF.CONCRETE, glass: '#171a1c', refl: .1, bay: 3.05, floor: 3.9, win: [.2, .8], recess: .3 },
      fin: { every: 1, w: .55, out: .32, colour: tone(wall, 1.05), finish: SURF.CONCRETE }, parapet: tone(wall, .9),
    };
  },
  // 60 State Street: pale pink-grey granite piers and spandrels, deep windows
  granite: r => {
    const wall = tone('#a8a09a', step(.94 + r() * .12, 25));
    return {
      floor: 3.9, lobby: 7, mechFloors: 2, crown: 'step',
      shaft: { wall, finish: SURF.NONE, glass: '#273036', refl: .3, bay: 3.1, floor: 3.9, win: [.62, .52], recess: .5, bars: [1, 0] },
      lobbySpec: { wall: tone(wall, .8), finish: SURF.NONE, glass: '#1f272c', refl: .35, bay: 6.2, floor: 7, win: [.8, .8], recess: .5 },
      mech: { wall: tone(wall, .72), glass: '#2f363a', refl: .1, bay: 1.2, floor: 3.9, win: [.8, .6], recess: .15 },
      fin: { every: 1, w: .42, out: .3, colour: tone(wall, 1.08) }, parapet: tone(wall, .92),
    };
  },
  // One Financial Center / 28 State Street: pale spandrel bands, blue-green glass ribbons, chamfered corners
  ribbon: r => {
    const wall = tone('#b0aca2', step(.94 + r() * .1, 25));
    return {
      floor: 3.8, lobby: 6, mechFloors: 2, crown: 'flat',
      shaft: { wall, finish: SURF.NONE, glass: '#3a5560', refl: .5, bay: 9, floor: 3.8, win: [.97, .56], recess: .22, bars: [5, 0] },
      lobbySpec: { wall: tone(wall, .8), finish: SURF.NONE, glass: '#2d4048', refl: .45, bay: 4.5, floor: 6, win: [.85, .8], recess: .35 },
      mech: { wall: tone(wall, .7), glass: '#3b4248', refl: .1, bay: 1.3, floor: 3.8, win: [.8, .6], recess: .12 },
      fin: null, parapet: tone(wall, .95),
    };
  },
  // One Boston Place: dark bronze curtain wall, 1.5 m bays, tall slit windows, heavy corner piers
  bronze: r => {
    const wall = tone('#2b2823', step(.9 + r() * .25, 20));
    return {
      floor: 3.96, lobby: 7, mechFloors: 2, crown: 'flat',
      shaft: { wall, finish: SURF.NONE, glass: '#4d4533', refl: .32, bay: 1.52, floor: 3.96, win: [.6, .86], recess: .25, bars: [1, 0] },
      lobbySpec: { wall: '#2a2724', finish: SURF.NONE, glass: '#3a3428', refl: .3, bay: 3.04, floor: 7, win: [.8, .85], recess: .4 },
      mech: { wall: '#35322d', glass: '#201e1b', refl: .05, bay: 1.0, floor: 3.96, win: [.6, .75], recess: .12 },
      fin: { every: 2, w: .3, out: .26, colour: wall }, parapet: '#35312b',
    };
  },
  // Millennium Tower: blue-green mirror unitised wall, thin vertical lines
  mirror: r => {
    const glass = blend('#5f7f8c', '#6f8a93', r());
    return {
      floor: 4.0, lobby: 6.5, mechFloors: 2, crown: 'step',
      shaft: { wall: '#4b5a62', finish: SURF.NONE, glass, refl: .86, bay: 1.5, floor: 4.0, win: [.97, .9], recess: .1, bars: [1, 0] },
      lobbySpec: { wall: '#3f4b52', finish: SURF.NONE, glass: '#41606c', refl: .6, bay: 3, floor: 6.5, win: [.9, .86], recess: .2 },
      mech: { wall: '#566067', glass: '#2c363c', refl: .3, bay: 1.5, floor: 4.0, win: [.9, .6], recess: .12 },
      fin: null, parapet: '#4f5c63',
    };
  },
  // One Post Office Square / Winthrop Center: clear glass between dark shadow-box spandrels
  unitised: r => ({
    floor: 4.1, lobby: 7, mechFloors: 2, crown: 'step',
    shaft: { wall: '#26303a', finish: SURF.NONE, glass: blend('#4d6e84', '#5c7f94', r()), refl: .72, bay: 1.5, floor: 4.1, win: [.96, .72], recess: .22, bars: [1, 0] },
    lobbySpec: { wall: '#222a32', finish: SURF.NONE, glass: '#3a566a', refl: .55, bay: 3, floor: 7, win: [.92, .88], recess: .3 },
    mech: { wall: '#3a424a', glass: '#222a31', refl: .25, bay: 1.5, floor: 4.1, win: [.9, .6], recess: .12 },
    fin: null, parapet: '#3c4650',
  }),
  // Little Building (little-1), pre-war limestone: grey stone piers, dark recessed spandrels, two-storey shopfront base,
  // a cornice where the upper floors step back
  prewar: r => {
    const wall = tone('#a7a59c', step(.94 + r() * .12, 25));
    return {
      floor: 3.7, lobby: 7.4, mechFloors: 0, crown: 'step', steps: [5, 3.2], cornice: true,
      shaft: { wall, finish: SURF.NONE, glass: '#252a2e', refl: .22, bay: 3.3, floor: 3.7, win: [.6, .72], recess: .5, bars: [1, 0] },
      lobbySpec: { wall: tone(wall, .84), finish: SURF.NONE, glass: '#1f2529', refl: .3, bay: 4.4, floor: 3.7, win: [.82, .86], recess: .5 },
      mech: { wall: tone(wall, .8), glass: '#2a3034', refl: .1, bay: 1.3, floor: 3.7, win: [.7, .6], recess: .2 },
      fin: { every: 1, w: .5, out: .28, colour: tone(wall, 1.04) }, parapet: tone(wall, .95),
    };
  },
  // ?facades=data: a brick-clad tower (OSM material=brick above 60 m): red-brown brick piers and spandrels, deep windows in a regular grid
  brick: r => {
    const wall = tone('#7d4a3b', step(.9 + r() * .2, 25));
    return {
      floor: 3.5, lobby: 5.5, mechFloors: 1, crown: 'flat',
      shaft: { wall, finish: SURF.BRICK, glass: '#3d4b54', refl: .34, bay: 3.2, floor: 3.5, win: [.46, .62], recess: .4, bars: [1, 1] },
      lobbySpec: { wall: tone(wall, .88), finish: SURF.BRICK, glass: '#4a5b66', refl: .4, bay: 4.4, floor: 5.5, win: [.7, .8], recess: .4 },
      mech: { wall: tone(wall, .8), finish: SURF.BRICK, glass: '#2d363c', refl: .1, bay: 1.6, floor: 3.5, win: [.6, .6], recess: .2 },
      fin: null, parapet: tone(wall, .92),
    };
  },
  // One Beacon Street: brown precast with dark window ribbons
  brown: r => {
    const wall = tone('#6c5446', step(.92 + r() * .16, 25));
    return {
      floor: 3.8, lobby: 6, mechFloors: 2, crown: 'flat',
      shaft: { wall, finish: SURF.CONCRETE, glass: '#262a2d', refl: .22, bay: 4.2, floor: 3.8, win: [.78, .46], recess: .4, bars: [2, 0] },
      lobbySpec: { wall: tone(wall, .85), finish: SURF.CONCRETE, glass: '#222628', refl: .3, bay: 4.2, floor: 6, win: [.7, .8], recess: .5 },
      mech: { wall: tone(wall, .8), glass: '#1c1e20', refl: .08, bay: 1.1, floor: 3.8, win: [.7, .6], recess: .2 },
      fin: null, parapet: tone(wall, .9),
    };
  },
};

// Mid-rise blocks of 25 to 60 m: buff brick, red brick, grey granite, limestone, precast, glass infill.
const BLOCK = {
  buff: r => ({ wall: tone('#ae9870', step(.92 + r() * .14, 25)), finish: SURF.BRICK, glass: '#2d353a', refl: .25, bay: 3.4, win: [.5, .6], recess: .3, bars: [1, 0], floor: 3.7, cornice: true }),
  brick: r => ({ wall: tone('#8a5a48', step(.9 + r() * .16, 25)), finish: SURF.BRICK, glass: '#2b3236', refl: .22, bay: 3.2, win: [.48, .6], recess: .3, bars: [1, 0], floor: 3.6, cornice: true }),
  granite: r => ({ wall: tone('#8e8e89', step(.92 + r() * .14, 25)), finish: SURF.ASHLAR, glass: '#2a3338', refl: .3, bay: 3.2, win: [.52, .58], recess: .38, bars: [1, 0], floor: 3.8, cornice: true }),
  limestone: r => ({ wall: tone('#aaa89d', step(.92 + r() * .12, 25)), finish: SURF.ASHLAR, glass: '#242a2e', refl: .22, bay: 3.3, win: [.6, .7], recess: .46, bars: [1, 0], floor: 3.7, cornice: true }),
  precast: r => ({ wall: tone('#a29c90', step(.92 + r() * .14, 25)), finish: SURF.CONCRETE, glass: '#2c3338', refl: .28, bay: 3.6, win: [.62, .5], recess: .4, bars: [2, 0], floor: 3.8, cornice: false }),
  infill: r => ({ wall: '#4e565a', finish: SURF.NONE, glass: blend('#3f5663', '#506b78', r()), refl: .5, bay: 1.5, win: [.92, .78], recess: .14, bars: [1, 0], floor: 3.8, cornice: false }),
  // Theatre District and Downtown Crossing: cream glazed terracotta over a stone base, tall windows with a sill course
  terracotta: r => ({ wall: tone('#d0c2a2', step(.92 + r() * .16, 25)), finish: SURF.ASHLAR, glass: '#33414a', refl: .3, bay: 3.1, win: [.5, .7], recess: .38, bars: [1, 2], floor: 3.9, cornice: true }),
  // painted brick: white, grey, buff or yellow over brick (Chinatown, Leather District, Kenmore)
  paintedbrick: r => ({ wall: ['#c9bfa8', '#b7b3a8', '#b8a589', '#a79a85', '#d6d1c4'][Math.floor(r() * 5)], finish: SURF.BRICK, glass: '#2f3a40', refl: .26, bay: 3.2, win: [.48, .62], recess: .3, bars: [1, 1], floor: 3.7, cornice: true }),
  // ?facades=data families (js/facade-data.js decides who wears them). Photos and sources: _review/facade-truth/refs.
  // Fort Point and Seaport brick warehouse (Summer Street refs: dark red, orange and buff brick side by side), regular six-over-six windows, a corbelled cornice, loading doors at street level
  brickwall: r => ({ wall: tone(['#7a4837', '#83503a', '#6f4333', '#8a5a3e'][Math.floor(r() * 4)], step(.86 + r() * .14, 25)), finish: SURF.BRICK, glass: '#2b3236', refl: .22, bay: 3.2, win: [.5, .62], recess: .3, bars: [1, 1], floor: 3.7, cornice: true , trim: '#c4b9a6' }),
  buffbrick: r => ({ wall: tone(['#b09a74', '#a58e68', '#b8a37e'][Math.floor(r() * 3)], step(.94 + r() * .12, 25)), finish: SURF.BRICK, glass: '#2d353a', refl: .25, bay: 3.4, win: [.5, .6], recess: .3, bars: [1, 0], floor: 3.7, cornice: true , trim: '#d0c6b0' }),
  warehouse: r => ({ wall: tone(['#86513f', '#8e5440', '#7a4a3c', '#a67a4e', '#9c6a46'][Math.floor(r() * 5)], step(.9 + r() * .2, 25)), finish: SURF.BRICK, glass: '#2a3135', refl: .18, bay: 3.15, win: [.6, .66], recess: .32, bars: [1, 2], floor: 3.9, cornice: true, noBase: true, docks: 9 , trim: '#bdb2a0' }),
  // Kendall Square lab: concrete frame in bands, near-continuous glass ribbons, a glazed ground floor
  lab: r => ({ wall: tone('#b3afa6', step(.9 + r() * .2, 25)), finish: SURF.CONCRETE, glass: blend('#3c5562', '#4d6876', r()), refl: .45, bay: 3.0, win: [.9, .6], recess: .2, bars: [1, 0], floor: 4.2, cornice: false }),
  // Seaport shed and convention hall: pale metal panels, a high ribbon of small windows, roll-up doors
  metalshed: r => ({ wall: tone(['#aeaca4', '#a7aaa8', '#b4b0a6'][Math.floor(r() * 3)], step(.9 + r() * .16, 25)), ribs: 1.1, finish: SURF.NONE, metal: .85, glass: '#2b3439', refl: .3, bay: 6, win: [.42, .14], recess: .12, bars: [1, 0], floor: 6.2, cornice: false, noBase: true, docks: 12, strip: true }),
  // precast or tilt-up concrete panels with small windows
  concrete: r => ({ wall: tone('#a29d93', step(.9 + r() * .16, 25)), finish: SURF.CONCRETE, glass: '#2a3338', refl: .25, bay: 5, win: [.52, .3], recess: .2, bars: [1, 0], floor: 4.4, cornice: false, noBase: true, docks: 14 }),
  // metal-clad mid-rise (a lab or office in aluminium panels)
  metal: r => ({ wall: tone('#98a1a7', step(.9 + r() * .16, 25)), finish: SURF.NONE, metal: .8, glass: '#33414a', refl: .35, bay: 3.2, win: [.68, .55], recess: .2, bars: [1, 0], floor: 4, cornice: false }),
  // vinyl or wood siding on a larger frame building
  clapboard: r => ({ wall: tone('#e4dfd0', step(.88 + r() * .12, 25)), finish: SURF.CLAPBOARD, glass: '#303a3f', refl: .2, bay: 2.7, win: [.5, .56], recess: .1, bars: [1, 1], floor: 3.3, cornice: false, noBase: true }),
  plaster: r => ({ wall: tone('#cdbfa6', step(.9 + r() * .14, 25)), finish: SURF.NONE, glass: '#2d353a', refl: .22, bay: 2.9, win: [.46, .56], recess: .22, bars: [1, 1], floor: 3.4, cornice: true, noBase: true }),
};
// A tag's own colour replaces the family's, where it is a plausible wall (not black, not white paper).
const TINTED = new Set(['brickwall', 'warehouse', 'lab', 'metalshed', 'concrete', 'metal', 'clapboard', 'plaster', 'brick', 'precast', 'limestone', 'granite']);
const tinted = (F, name, colour) => {
  if (!colour || !TINTED.has(name) || !valid(colour) || luma(colour) < .22 || luma(colour) > .93) return F;
  return { ...F, wall: colour };
};
// Blocks that share a family must not read as copies: each takes its own bay, window, storey height and wall tone from its seed.
// Glass is a lighter blue-grey that reflects the sky, so windows read as glass with sills, not black holes.
function vary(F, seed) {
  const v = rng(seed + 19), t = (lo, hi) => lo + v() * (hi - lo), sky = '#6f8796';
  return { ...F, bay: Math.max(2.4, F.bay * t(.9, 1.18)), win: [Math.min(.97, F.win[0] * t(.9, 1.1)), Math.min(.95, F.win[1] * t(.94, 1.08))], floor: F.floor * t(.95, 1.1),
    wall: valid(F.wall) ? tone(F.wall, t(.88, 1.12)) : F.wall, glass: blend(F.glass, sky, t(.3, .5)), refl: Math.max(F.refl, t(.34, .44)), sills: !F.strip, lit: true,
    cornice: F.cornice === undefined ? v() < .5 : F.cornice };
}

// ---------- which family for which building ----------
function pickTower(anchor, r, district) {
  const b = anchor.b, col = valid(b.colour) ? b.colour : '', dark = col && luma(col) < .36, light = col && luma(col) > .78, v = r();
  if (b.material === 'glass') return v < .38 ? 'mirror' : v < .78 ? 'unitised' : 'bronze';
  if (col && hx(col)[0] > hx(col)[2] + 25 && dark) return 'brown';        // dark red: One Beacon Street
  if (dark) return v < .5 ? 'bronze' : v < .8 ? 'mirror' : 'unitised';
  if (b.material === 'concrete') return v < .6 ? 'precast' : 'ribbon';
  if (anchor.h < 115 && !dark && b.material !== 'concrete' && v < .55) return 'prewar';
  if (b.material === 'stone' || light) return v < .34 ? 'granite' : v < .68 ? 'ribbon' : 'precast';
  return v < .2 ? 'precast' : v < .38 ? 'granite' : v < .52 ? 'ribbon' : v < .68 ? 'bronze' : v < .84 ? 'mirror' : 'unitised';
}
function pickBlock(anchor, r) {
  const b = anchor.b, col = valid(b.colour) ? b.colour : '', v = r();
  if (b.material === 'glass') return 'infill';
  if (b.material === 'concrete') return v < .7 ? 'precast' : 'granite';
  if (col) {
    const [R, G, B] = hx(col);
    if (R > B + 40 && luma(col) < .55) return 'brick';
    if (luma(col) > .78) return v < .5 ? 'limestone' : 'buff';
    if (Math.abs(R - B) < 14) return v < .5 ? 'granite' : 'precast';
  }
  return v < .26 ? 'buff' : v < .46 ? 'brick' : v < .62 ? 'granite' : v < .78 ? 'limestone' : v < .9 ? 'precast' : 'infill';
}

// ---------- towers ----------
const shop = (F, r) => ({ wall: tone(F.wall, .78), finish: F.finish === SURF.BRICK ? SURF.ASHLAR : F.finish ?? SURF.NONE, glass: '#26323a', refl: .35, bay: 4.2, floor: 4.6, win: [.86, .74], recess: .3 });

function tower(k, R, F, seed, ctx, y0) {
  const r = rng(seed), ring = R.ring, y1 = R.h, H = y1 - y0, lod = k.lod, mobile = k.mobile;
  const upper = R.minH > 1 && F.upper, noBase = y0 > R.minH + .5 || R.minH > 1, top = ctx.tierAbove;
  const floor = F.floor, mechH = top || H < 40 || upper ? 0 : F.mechFloors * floor;
  const shaft = upper ? F.upper : F.shaft;
  let lobby = noBase ? 0 : Math.min(F.lobby, H * .2);
  const n = Math.max(1, Math.round((H - lobby - mechH) / floor));
  lobby = H - mechH - n * floor;
  const yA = y0 + lobby, yB = y1 - mechH;
  if (lod > 1) {
    k.prism(ring, y0, y1, { ...shaft, floor: H / Math.max(1, Math.round(H / floor)) }, false);
    k.cap(ring,y1,membrane(rng(seed+41),'tall'),SURF.MEMBRANE);
    return;
  }
  // a stepped crown (Millennium Tower): the top floors sit back from the shaft
  let yS = yB, topRing = ring;
  if (F.steps && !top && H > 60) {
    const [nf, d] = F.steps, ins = tidy(inset(ring, d));      // insetting can push two corners together
    if (Math.abs(area(ins)) > .5 * Math.abs(area(ring))) {
      yS = yB - nf * floor; topRing = ins;
      k.prism(ring, yA, yS, shaft, false);
      k.prism(ins, yS, yB, shaft, false);
      k.cap(ring, yS, F.parapet);
      if (F.cornice) k.sweep(ring, yS, PROFILE.cornice, F.parapet);
    }
  }
  if (lobby > .5) k.prism(ring, y0, yA, F.lobbySpec, false);
  if (yS === yB) k.prism(ring, yA, yB, shaft, false);
  if (mechH) k.prism(topRing, yB, y1, F.mech, false);
  const edges = ring.length;
  if (F.fin && !mobile) ring.forEach((p, i) => { const q = ring[(i + 1) % edges]; piers(k, p, q, yA, yS, shaft.bay, F.fin); });
  if (F.corner && edges <= 8) ring.forEach(p => k.box(p[0], p[1], F.corner.w, F.corner.w, yA, yS, F.corner.colour || F.parapet, { rot: Math.atan2(ring[1][1] - ring[0][1], ring[1][0] - ring[0][0]) }));
  if (lobby > 3 && !top) k.sweep(ring, yA, PROFILE.band, tone(F.parapet, .85));
  const skip = i => { const p = topRing[i], q = topRing[(i + 1) % topRing.length]; return blockedAt(ctx, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]) && blockedAt(ctx, [(p[0] * 3 + q[0]) / 4, (p[1] * 3 + q[1]) / 4]); };
  parapet(k, topRing, y1, { h: 1.2, t: .35, wall: F.parapet, coping: tone(F.parapet, 1.15), floor: membrane(rng(seed+41), 'tall'), skip: ctx.tierAbove ? skip : null });
  const ob = obb(topRing);
  let capY = y1;
  if (F.crownBox && !top) {                  // One Boston Place: a tall plant enclosure on the roof
    const { w, d, h } = F.crownBox, c = rect(ob.c[0], ob.c[1], ob.a * 2 * w, ob.b * 2 * d, Math.atan2(ob.u[1], ob.u[0]));
    k.prism(c, y1, y1 + h, F.mech, F.parapet); capY = y1;
  } else if (!top && F.crown === 'step' && ob.b > 11 && r() < .75) {       // inset mechanical crown
    const d = Math.min(ob.b * .3, 3 + r() * 3), cr = inset(topRing, d), ph = floor * (1 + Math.floor(r() * 2));
    if (Math.abs(area(cr)) > 40) { k.prism(cr, y1, y1 + ph, F.mech, false); k.cap(cr, y1 + ph, F.parapet); }
  }
  plant(k, R, topRing, capY, ctx, rng(seed + 77), { tall: true, wall: F.parapet, avoid: F.crownBox ? true : false });
}

// Loading doors along the long walls of a warehouse or shed: a dark roll-up door in a frame, a lintel, and at the near
// distance a canopy. Doors sit .04 m proud of the wall so the wall's own windows never show through.
function docks(k, ring, y0, F, r) {
  if (k.lod > 1) return;
  const n = ring.length, DOOR = '#2f373c', FRAME = tone(F.wall, .7);
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], L = len(sub(b, a));
    if (L < 11) continue;
    const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], N = [-u[1], u[0]], P = (t, d, y) => [a[0] + u[0] * t + N[0] * d, y, a[1] + u[1] * t + N[1] * d], nn = [N[0], 0, N[1]];
    const count = Math.min(7, Math.floor((L - 3) / F.docks)), pitch = (L - 3) / Math.max(1, count);
    for (let j = 0; j < count; j++) {
      const w = 2.9 + r() * .9, h = 3.1 + r() * .5, t = 1.5 + pitch * (j + .5) + (r() - .5) * pitch * .25, t0 = t - w / 2, t1 = t + w / 2;
      k.poly([P(t0 - .18, .035, y0), P(t1 + .18, .035, y0), P(t1 + .18, .035, y0 + h + .22), P(t0 - .18, .035, y0 + h + .22)], FRAME, 0, nn);
      k.poly([P(t0, .06, y0), P(t1, .06, y0), P(t1, .06, y0 + h), P(t0, .06, y0 + h)], DOOR, 0, nn);
      if (k.lod === 0) {
        for (let m = 1; m < 6; m++) k.poly([P(t0, .075, y0 + h * m / 6 - .02), P(t1, .075, y0 + h * m / 6 - .02), P(t1, .075, y0 + h * m / 6 + .02), P(t0, .075, y0 + h * m / 6 + .02)], '#4a545a', 0, nn);
        const c = P(t, .55, 0), rot = Math.atan2(u[1], u[0]);
        k.box(c[0], c[2], w + .6, 1.1, y0 + h + .25, y0 + h + .4, FRAME, { rot });
      }
    }
  }
}

// ---------- mid-rise blocks ----------
function block(k, R, F, seed, ctx, y0, P) {
  const r = rng(seed), ring = R.ring, y1 = R.h, H = y1 - y0, n = ring.length, lod = k.lod;
  const noBase = y0 > R.minH + .5 || R.minH > 1;
  const baseH = noBase || H < 11 || F.noBase ? 0 : 4.6;
  const nf = Math.max(1, Math.round((H - baseH) / F.floor));
  // Fit the upper storeys between the shop lintel and cornice. Rounding
  // down from the roof otherwise draws two sets of windows over each other.
  const fit = F.streetFit || nf * F.floor > H - baseH + .01;
  const yA = fit ? y0 + baseH : y1 - nf * F.floor;
  if (fit) F = { ...F, floor: (y1-yA)/nf };
  if (lod > 1) { k.prism(ring, y0, y1, { ...F, floor: H / Math.max(1, Math.round(H / F.floor)) }, false); k.cap(ring,y1,membrane(rng(seed+41),'block'),SURF.MEMBRANE); return; }
  const fac = i => !P?.edges || P.edges.some(e => e.fac && Math.hypot((e.p0[0] + e.p1[0]) / 2 - (ring[i][0] + ring[(i + 1) % n][0]) / 2, (e.p0[1] + e.p1[1]) / 2 - (ring[i][1] + ring[(i + 1) % n][1]) / 2) < .3) || !P.edges.some(e => e.fac);
  if (baseH) k.prism(ring, y0, y0 + baseH, (i, p, q) => (len(sub(q, p)) > 6 && fac(i) ? (F.lit ? { ...shop(F, r), glass: blend(F.glass, '#8fa5b2', .4), refl: .42 } : shop(F, r)) : { ...F, floor: baseH, win: [.34, .6], bay: F.bay }), false);
  // yA may be above y0 + baseH when rounding left a taller ground storey
  if (yA > y0 + baseH + .01) k.prism(ring, y0 + baseH, yA, { ...F, win: [.34, .6] }, false);
  const facade = k.stones && k.batches.facade, firstWall = facade?.p.length;
  k.prism(ring, yA, y1, F, false);
  const stone = F.trim ? blend(F.wall, F.trim, .55) : tone(F.wall, 1.12);   // trim: brick blocks (data mode) get a cream stone band and cornice, not a brighter red
  // Match the actual fitted window grid, including short end bays. The
  // middle-distance shader already carries the recesses and divided lights.
  if (P.detail && !lod && !noBase && (!k.mobile || k.stones)) {
    const trim = P.detail.trim;
    let vertex = firstWall;
    for(let i=0;i<n;i++) {
      const a=ring[i], b=ring[(i+1)%n], w=len(sub(b,a));
      if(w<2.45 || !fac(i)) continue;
      let instanced = false;
      if (facade) {
        while (vertex < facade.p.length && (facade.p[vertex] !== a[0] || facade.p[vertex+2] !== a[1])) vertex += 12;
        if (vertex < facade.p.length) {
          k.stones.push([vertex / 3, trim, k.mobile && !baseH ? 1 : 0]);
          instanced = true;
        }
      }
      if (k.mobile || instanced && (!P.detail.loft || !baseH)) continue;
      const pitch=w/Math.max(1,Math.round(w/F.bay)), dx=(b[0]-a[0])/w, dz=(b[1]-a[1])/w;
      const point=(u,d)=>[a[0]+dx*u-dz*d,a[1]+dz*u+dx*d];
      const h=(y1-yA)/nf, off=h*(1-F.win[1])*.5;
      for(let u=pitch/2;u<w;u+=pitch) {
        const r=pitch*F.win[0]*.5+.13;
        if (!instanced) for(let j=0;j<Math.min(nf,8);j++) {
          const y=yA+j*h;
          for(const v of [y+off-.17,y+h-off])
            ledge(k,point(u-r,0),point(u+r,0),.13,v,v+.18,trim,{top:v<10});
        }
        if (P.detail.loft && u>pitch && u+pitch<w && baseH) {
          const [x,z]=point(u-pitch/2,.12);
          k.box(x,z,.34,.32,yA,y1-.44,tone(F.wall,.76),{rot:Math.atan2(dz,dx)});
        }
      }
    }
  }
  if (F.sills && k.lod === 0 && !k.mobile && n < 22) {          // a sill course under every row of windows, so each opening has an edge
    const h = (y1 - yA) / nf, off = h * (1 - F.win[1]) / 2;
    for (let f = 0; f < nf; f++) k.sweep(ring, yA + f * h + off, PROFILE.band, blend(F.wall, '#b9b0a2', .5));
  }
  if (F.ribs && k.lod === 0 && !k.mobile && n < 22) {            // metal shed: standing-seam ribs, so the wall catches light in bands and does not read as one flat panel
    const rib = blend(F.wall, '#4f565b', .32);
    for (let y = y0 + F.ribs; y < y1 - .4; y += F.ribs) k.sweep(ring, y, PROFILE.band, rib);
  }
  if (F.docks && !noBase) docks(k, ring, y0, F, rng(seed + 9));
  if (baseH && n < 22) k.sweep(ring, y0 + baseH, PROFILE.band, stone);
  if (F.cornice && n < 22) k.sweep(ring, y1, PROFILE.cornice, stone);
  const skip = i => { const p = ring[i], q = ring[(i + 1) % n]; return ctx.tierAbove && blockedAt(ctx, [(p[0] * 3 + q[0]) / 4, (p[1] * 3 + q[1]) / 4]); };
  parapet(k, ring, y1, { h: .9, t: .3, wall: tone(F.wall, .9), coping: stone, floor: membrane(rng(seed+41), 'block'), skip: ctx.tierAbove ? skip : null });
  plant(k, R, ring, y1, ctx, rng(seed + 31), { tall: false, wall: tone(F.wall, .85) });
}

// ---------- hand-tuned towers (district civic) ----------
// Matched by the nearest footprint centre. Each is copied from the photo named; the sides no photo shows stay plain.
const L = (c, a, b) => ({ wall: c, finish: SURF.NONE, glass: a, refl: .3, bay: 4, floor: 7, win: [.8, .8], recess: .4, ...b });
const TUNED = [
  // One Boston Place (obp-1, obp-2): near-black bronze, 1.5 m bays, tall slits, fat corner pylons, a plant house on the roof
  { name: 'One Boston Place', at: [-121, 139], r: 45, fam: r => ({ ...FAMILY.bronze(r), crownBox: { w: .5, d: .3, h: 15 }, corner: { w: 1.6, colour: '#2b2824' } }) },
  // 28 State Street (28state-1): pale taupe granite and blue-grey glass ribbons, two heights make the notched top
  { name: '28 State Street', at: [-50, 55], r: 40, fam: r => ({ ...FAMILY.ribbon(r), lobby: 8,
    shaft: { wall: '#9b9792', finish: SURF.NONE, glass: '#4c6273', refl: .5, bay: 6, floor: 3.8, win: [.97, .6], recess: .25, bars: [4, 0] }, parapet: '#948f8a' }) },
  // 60 State Street (60state-1): pink-grey granite grid, deep windows, a stepped notch at the top
  { name: '60 State Street', at: [30, 58], r: 45, fam: r => ({ ...FAMILY.granite(r), floor: 3.85, lobby: 7.5,
    shaft: { wall: '#a99a93', finish: SURF.NONE, glass: '#242c32', refl: .3, bay: 3.1, floor: 3.85, win: [.58, .5], recess: .6, bars: [1, 0] },
    fin: { every: 1, w: .5, out: .36, colour: '#b1a29b' }, parapet: '#a09189' }) },
  // Exchange Place (exch-2, exch-1): black curving glass over a limestone base
  { name: 'Exchange Place', at: [45, 156], r: 50, fam: r => ({ ...FAMILY.mirror(r), floor: 4, lobby: 8,
    shaft: { wall: '#16191b', finish: SURF.NONE, glass: '#2a3943', refl: .62, bay: 1.5, floor: 4, win: [.97, .86], recess: .12 },
    lobbySpec: L('#b0a898', '#252d33', { bay: 4.5, win: [.6, .8] }), parapet: '#1e2225' }) },
  // One Post Office Square (opos-1): clear blue unitised glass between pale slab edges
  { name: 'One Post Office Square', at: [138, 325], r: 45, fam: r => ({ ...FAMILY.unitised(r), floor: 4.1,
    shaft: { wall: '#a4aeb4', finish: SURF.NONE, glass: '#5f849b', refl: .78, bay: 1.5, floor: 4.1, win: [.97, .8], recess: .2 },
    lobbySpec: L('#8f999f', '#4d6f84', { bay: 3, win: [.95, .92], refl: .6 }), parapet: '#8c969c' }) },
  // 225 Franklin Street, State Street Bank (ssb-1, ssb-2): pale precast grid
  { name: '225 Franklin Street', at: [241, 403], r: 40, fam: r => ({ ...FAMILY.precast(r), floor: 3.7,
    shaft: { wall: '#bdb8ac', finish: SURF.CONCRETE, glass: '#2b3236', refl: .3, bay: 2.4, floor: 3.7, win: [.5, .6], recess: .4, bars: [1, 0] },
    fin: { every: 1, w: .4, out: .3, colour: '#c6c1b5', finish: SURF.CONCRETE }, parapet: '#aaa598' }) },
  // Millennium Tower (mill-1): blue-green mirror unitised wall, top twelve floors set back
  { name: 'Millennium Tower', at: [-222, 440], r: 40, fam: r => ({ ...FAMILY.mirror(r), steps: [12, 2.2] }) },
  // JFK Federal Building (jfk-2): tan precast grid, a dark brown slotted band on the top 22 m
  { name: 'JFK Federal Building', at: [-264, -146], r: 50, fam: r => ({ ...FAMILY.precast(r), mechFloors: 0, lobby: 7,
    shaft: { wall: '#a89583', finish: SURF.CONCRETE, glass: '#2a2a2a', refl: .22, bay: 3.05, floor: 3.9, win: [.46, .66], recess: .6, bars: [1, 0] },
    upper: { wall: '#4d3c30', finish: SURF.CONCRETE, glass: '#120f0d', refl: .08, bay: 3.05, floor: 3.9, win: [.28, .8], recess: .35 },
    fin: { every: 1, w: .5, out: .3, colour: '#b09d8b', finish: SURF.CONCRETE }, parapet: '#7a6a5c' }) },
  // One Beacon Street (obeacon-1): brown precast, dark window ribbons, louvred plant floors at the top
  { name: 'One Beacon Street', at: [-320, 165], r: 40, fam: r => ({ ...FAMILY.brown(r), mechFloors: 1, lobby: 7,
    shaft: { wall: '#6b5a4c', finish: SURF.CONCRETE, glass: '#2b2c2d', refl: .2, bay: 3.7, floor: 3.9, win: [.9, .5], recess: .5, bars: [1, 0] },
    mech: { wall: '#5d4e42', glass: '#1c1d1e', refl: .05, bay: 3.7, floor: 3.9, win: [.9, .4], recess: .3 }, parapet: '#615145' }) },
  // Winthrop Center (winthrop-1): blue unitised glass
  { name: 'Winthrop Center', at: [-20, 578], r: 45, fam: r => ({ ...FAMILY.unitised(r),
    shaft: { wall: '#2c3a48', finish: SURF.NONE, glass: '#5a83a8', refl: .8, bay: 1.5, floor: 4.1, win: [.97, .78], recess: .18 } }) },
  // One Congress (onecong-1 and the overhead photo: an oval plan): blue glass
  { name: 'One Congress', at: [-259, -316], r: 40, fam: r => ({ ...FAMILY.unitised(r), steps: [8, 1.8],
    shaft: { wall: '#8a98a2', finish: SURF.NONE, glass: '#6d93a8', refl: .72, bay: 1.5, floor: 4.1, win: [.97, .8], recess: .18 } }) },
  // The Sudbury (onecong-1): pale grey panelled grid with large windows
  { name: 'The Sudbury', at: [-230, -269], r: 30, fam: r => ({ ...FAMILY.precast(r), floor: 3.4, lobby: 6, mechFloors: 1,
    shaft: { wall: '#c3c7ca', finish: SURF.NONE, glass: '#4a6074', refl: .4, bay: 3.2, floor: 3.4, win: [.62, .78], recess: .35, bars: [1, 0] }, fin: null, parapet: '#b9bdc0' }) },
];
function tunedAt(district, c) {
  if (district !== 'civic') return null;
  let best = null, bd = 1e9;
  for (const t of TUNED) { const d = Math.hypot(c[0] - t.at[0], c[1] - t.at[1]); if (d < t.r && d < bd) { best = t; bd = d; } }
  return best;
}

// ---------- the hook ----------
export function dress(b, P, k, district) {
  const kind = P.kind;
  if (kind === 'row' || !b.ring || b.ring.length < 3) return false;
  const ix = indexFor(b.town || district), R = addRecord(ix, b);
  if (R.ring.length < 3 || R.area < 20) return false;
  const ctx = context(ix, R);
  if (ctx.dup) return true;
  const y0 = Math.max(R.minH, ctx.lift);
  if (kind === 'plain' && R.minH < 1 && !ctx.lift) return false;      // low sheds keep the plain version
  if (R.h - y0 < 3) return true;
  const A = ctx.anchor, seed = seedAt(district, A.c), r = rng(seed), T = tunedAt(district, R.c);
  const tall = R.h > 60 || A.h > 60;
  const fam = A.b.fam || R.b.fam;       // ?facades=data only: the family js/facade-data.js chose from the tags. Never set otherwise.
  if (tall) {
    const F = T ? T.fam(rng(seed + 5)) : FAMILY[fam && FAMILY[fam] ? fam : pickTower(A, r, district)](rng(seed + 5));
    if (obb(R.ring).b < 1.8) { k.prism(R.ring, y0, R.h, F.shaft.wall, false); return true; }       // thin glass strips in the map data
    tower(k, R, F, seed, ctx, y0);
  } else {
    const name = fam && BLOCK[fam] ? fam : pickBlock(A, r);
    const F0 = BLOCK[name](rng(seed + 5));
    const style = P.edges?.map(e=>districtStyle(district,...R.c,e.fac?.road)).find(Boolean);
    if (style) {
      const variant = Math.abs(seed%4);
      Object.assign(F0,{streetFit:true,win:[.54+variant*.04,.69],bay:3.1+variant*.23,recess:.52,bars:[1,1],sills:true,noBase:false});
      if (style==='bulfinch') Object.assign(F0,{finish:SURF.BRICK,wall:['#985943','#784735','#b39371','#854738'][variant],win:[.65,.72],bars:[variant%2+1,1],bay:2.85+.24*variant});
      if (style==='leather') Object.assign(F0,{finish:SURF.BRICK,wall:['#854730','#714034','#9d654d','#8c5841'][variant],win:[.68,.73],bars:[2,2],bay:3.45+variant*.19,recess:.67,trim:'#c1ad8f'});
      if (style==='fort') Object.assign(F0,{finish:SURF.BRICK,wall:['#8b4938','#a85b3c','#94603d','#77483a'][variant],win:[.71,.7],bars:[2,2],bay:3.65+variant*.16,floor:4.05,recess:.74,trim:'#c4ac8c'});
      if (style==='common') Object.assign(F0,{floor:3.6+variant*.18,trim:'#c8bba3',cornice:true});
    }
    if (!y0) P.decorate?.();
    if (P.detail) {
      const {seed:s,loft,north,trim}=P.detail;
      Object.assign(F0,{streetFit:true, noBase:false, floor:loft?4:3.6,
        bay:(loft?3.2:2.57)+(s%7)*.16, bars:[loft?2:s%2,1], recess:.62,
        win:[(loft?.67:.49)+(s%5)*.04,.62+(s%4)*.04], trim, cornice:false, sills:false});
      if (loft || north) Object.assign(F0,{finish:SURF.BRICK,wall:['#864236','#9e5942','#764536','#a8664d','#743832'][s%5]});
      F0.wall=tone(F0.wall,.86+(s%29)*.01);
    }
    block(k, R, fam ? vary(tinted(F0, name, A.b.tint || R.b.tint), seed) : A.b.facadeVary ? vary(F0, seed) : F0, seed, ctx, y0, P);   // ?facades=data only: facadeVary / fam
    globalThis.__facadeLog?.push([district, b.id, name]);
  }
  return true;
}

// ---------- roofs of houses and sheds ----------
const DECK = { southend: .22, northeastern: .22, beacon: .14, backbay: .14, civic: .1, common: .1 };
const TIMBER = '#7a6046', SKY = '#2f3f47';

// A row house roof: membrane, low parapet on the sides and rear, stair head, hatch, skylights, condensers, sometimes a deck.
function rowRoof(k, P, ring, y, district, r) {
  const n = ring.length, edges = P.edges || [];
  const frontOf = i => {                      // the plan edge that matches this ring edge, by its middle
    const mx = (ring[i][0] + ring[(i + 1) % n][0]) / 2, mz = (ring[i][1] + ring[(i + 1) % n][1]) / 2;
    let best = null, d = 1.2;
    for (const e of edges) { const q = Math.hypot((e.p0[0] + e.p1[0]) / 2 - mx, (e.p0[1] + e.p1[1]) / 2 - mz); if (q < d) { d = q; best = e; } }
    return best;
  };
  const E = ring.map((_, i) => frontOf(i));
  const wallCol = P.wallCol || '#8a5a48';
  parapet(k, ring, y, {
    h: .42 + r() * .12, t: .22, wall: wallCol, finish: wallCol.k || 0, coping: '#b2aca0', floor: membrane(r, 'row'),
    skip: i => !E[i] || E[i].fac || E[i].l < 2.2,
  });
  if (k.lod > 1) return;
  const A = Math.abs(area(ring));
  if (A < 45) return;
  // axes: N points out of the front (or along the long axis when no front is known)
  let front = null;
  for (const e of edges) if (e.fac && (!front || e.l > front.l)) front = e;
  const ob = obb(ring), N = front ? front.N : ob.v, U = [-N[1], N[0]];
  const dots = ring.map(p => p[0] * N[0] + p[1] * N[1]), lat = ring.map(p => p[0] * U[0] + p[1] * U[1]);
  const n1 = Math.max(...dots), n0 = Math.min(...dots), l0 = Math.min(...lat), l1 = Math.max(...lat), D = n1 - n0, W = l1 - l0;
  if (D < 5 || W < 3) return;
  const rot = Math.atan2(U[1], U[0]);
  const at = (a, b) => [N[0] * a + U[0] * b, N[1] * a + U[1] * b];       // (depth, lateral) -> map
  const fits = (a, b, w, d) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([i, j]) => inside(at(a + i * (d / 2 + .9), b + j * (w / 2 + .9)), ring));
  const placed = [];
  const put = (w, d, a0, a1, tries = 8) => {
    for (let t = 0; t < tries; t++) {
      const a = n0 + D * (a0 + (a1 - a0) * r()), b = l0 + W * (.12 + .76 * r());
      if (!fits(a, b, w, d)) continue;
      if (placed.some(q => Math.abs(q.a - a) < (q.d + d) / 2 + .5 && Math.abs(q.b - b) < (q.w + w) / 2 + .5)) continue;
      placed.push({ a, b, w, d });
      const c = at(a, b);
      return { x: c[0], z: c[1], a, b };
    }
    return null;
  };
  const bx = (p, w, d, h, col) => k.box(p.x, p.z, w, d, y, y + h, col, { rot });
  // stair head toward the middle of the house
  if (W > 4.2 && r() < .8) {
    const w = Math.min(2.5, W * .45), d = 2.4 + r() * .7, p = put(w, d, .34, .62);
    if (p) { bx(p, w, d, 2.35 + r() * .4, r() < .6 ? tone('#6a645c', .9) : wallCol); k.box(p.x, p.z, w + .24, d + .24, y + 2.35, y + 2.52, '#8d877c', { rot, bottom: true }); }
  }
  if (r() < .5) { const p = put(.85, .85, .2, .8); if (p) bx(p, .85, .85, .5, '#2b2e31'); }
  const sk = r() < .55 ? 1 + Math.floor(r() * 2) : 0;
  for (let i = 0; i < sk; i++) { const w = .9 + r() * .8, d = 1.4 + r() * 1.4, p = put(w, d, .15, .85); if (p) bx(p, w, d, .55, SKY); }
  if(A>70 && r()<(k.mobile?.4:.77)){
    const p=put(1.25,1.08,.5,.95);
    if(p){
      const h=.85+r()*.3;
      bx(p,1.25,1.08,h,HVAC[Math.floor(r()*4)]);
      if(!k.mobile)k.cap(circle(p.x,p.z,.4,8),y+h+.035,DARK);
    }
  }
  if (D > 9 && W > 4.5 && r() < (DECK[district] ?? .05)) {
    const w = Math.min(W - 2, 3.2 + r() * 1.2), d = Math.min(D * .36, 4.2), p = put(w, d, .02, .4, 12);
    if (p) { bx(p, w, d, .14, TIMBER); if (k.lod === 0) for (const [aa, bb, ww, dd] of [[d / 2, 0, w, .06], [0, w / 2, .06, d], [0, -w / 2, .06, d]]) { const c = at(p.a + aa, p.b + bb); k.box(c[0], c[1], ww, dd, y + .14, y + 1.0, '#4a3f35', { rot }); } }
  }
}

export function roofTop(b, P, k, district, ring, y) {
  if (!ring || ring.length < 3) return false;
  const rg = tidy(ring), n = rg.length;
  if (n < 3) return false;
  const c = rg.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), r = rng(seedAt(district, c));
  if (P.kind === 'row') { rowRoof(k, P, rg, y, district, r); return true; }
  const ix = indexFor(b.town || district), R = addRecord(ix, b);
  if (around(ix, ...R.c).some(o => o !== R && Math.abs(o.minH - R.h) < .6 && o.h > R.h + 1 && sameRing(R, o))) return true;
  parapet(k, rg, y, { h: .55, t: .25, wall: '#8d887d', floor: membrane(r, 'block'), thin: true });
  plant(k, null, rg, y, null, r, { tall: false, wall: '#8d887d' });
  return true;
}
