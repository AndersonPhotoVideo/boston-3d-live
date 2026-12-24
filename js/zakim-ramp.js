import * as T from 'three';
import { FLY } from './aerial/flyover-data.js';

// South approach of the Zakim Bridge and the north portal of the O'Neill Tunnel (I-93).
//
// The OSM motorway data steps from the bridge deck down to a flat 4.8 m deck and then to a tunnel deck at -3.2 m, so the
// road ended in mid-air above the street. This builds one continuous grade instead: the bridge deck runs on, descends on
// piers, then on retained fill, drops into an open cut between retaining walls and goes under a concrete portal frame.
// Ground and city stay at street level over the tunnel roof (Portal Park lies on it, right at the mouth).
//
// Positions: the portal sits where the OSM tunnel way begins (axis distance s = -327, measured south-east of the
// district origin). Width is the landmark's deck width (Zakim span 183 ft), so the deck runs straight on to the ramp.
// The grade is steeper than the real ~4-5 % ramp (the mapped bridge end and the mapped portal are only 132 m apart).
// Frame: s along the I-93 axis (positive north-west, toward Charlestown), t across it (positive east-north-east).
const FT = .3048;
const half = 745 * FT / 2;
export const RAMP = {
  s0: -half - 267 * FT,    // where the landmark deck stops
  portal: -327,            // mouth of the tunnel
  end: -372,               // far wall of the dark stretch modelled inside
  t0: -22.89, t1: 32.94,   // deck edges, as the landmark's steel box
  top: 14.63,              // deck surface at s0
  floor: -5.6,             // road surface inside the tunnel
  roof: -1.0,              // underside of the roof slab (the city sits on top of it)
  girder: 2.25,
  wall: .45,
  // Highway decks the flight layer must not draw inside this box (see js/aerial/highways.js)
  clip: { s0: -392, s1: -183, t0: -25, t1: 35.5 },
};
export const at = (s, t, y = 0) => [-.647 * s + .7625 * t, y, -.7625 * s - .647 * t];
export const toST = (x, z) => [-.647 * x - .7625 * z, .7625 * x - .647 * z];

const { s0, portal, end, t0, t1, top, floor, roof, girder, wall } = RAMP;
const GROUND = .15,   // street level: the pavement sits .15 m up (SIDEWALK_Y in js/world.js)
  LEN = s0 - portal, CURVE = 18, GRADE = (top - floor) / (LEN - CURVE);
// Height of the road surface at axis distance s: level at the bridge, a constant grade, level again at the portal.
export function roadY(s) {
  const u = s0 - s;
  if (u <= 0) return top;
  if (u >= LEN) return floor;
  if (u < CURVE) return top - GRADE * u * u / (2 * CURVE);
  if (u < LEN - CURVE) return top - GRADE * (CURVE / 2 + u - CURVE);
  const v = u - (LEN - CURVE);
  return top - GRADE * (CURVE / 2 + LEN - 2 * CURVE) - GRADE * (v - v * v / (2 * CURVE));
}
const solve = y => { let a = s0, b = portal; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (roadY(m) > y) a = m; else b = m; } return (a + b) / 2; };
const SG = solve(GROUND + .05), SA = solve(5.0);      // road meets the ground; deck becomes a girder on piers (north of SA)
export const RAMP_AT = { ground: SG, abutment: SA };

// Street lamps stand along the OSM median; the road runs over and into them now.
export function prepareRamp(data) {
  const l = data.lamps;
  if (!l) return;
  const keep = [];
  for (let i = 0; i < l.length; i += 2) {
    const [s, t] = toST(l[i], l[i + 1]);
    if (s < SA - 4 && s > portal - 5 && t > t0 - 1 && t < t1 + 1) continue;
    keep.push(l[i], l[i + 1]);
  }
  data.lamps = keep;
}

function builder() {
  const p = [], n = [], c = [], i = [];
  const col = new T.Color();
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return {
    // Four corners in order around the face; `out` is any direction the face looks toward, so winding never matters.
    quad(a, b, d, e, out, color) {
      let m = cross(sub(d, a), sub(e, b));
      const L = Math.hypot(...m);
      if (L < 1e-6) return;
      m = m.map(v => v / L);
      if (m[0] * out[0] + m[1] * out[1] + m[2] * out[2] < 0) { m = m.map(v => -v); [b, e] = [e, b]; }
      col.set(color);
      const base = p.length / 3;
      for (const v of [a, b, d, e]) { p.push(...v); n.push(...m); c.push(col.r, col.g, col.b); }
      i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    },
    geometry() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setIndex(i);
      return g;
    },
    get count() { return i.length; },
  };
}

const NORTH = [-.647, 0, -.7625], EAST = [.7625, 0, -.647], UP = [0, 1, 0];
const neg = v => v.map(x => -x);
const ASPHALT = 0x45464a, STEEL = 0x77838a, GRANITE = 0xd7d6d0, CONCRETE = 0xaaa69d, FASCIA = 0xbdb9af, PIER = 0x9a968d;

export function zakimRamp(group, world) {
  const solid = builder(), dark = builder();
  // Axis-aligned (in s, t, y) box with outward faces only where asked.
  const box = (b, sa, sb, ta, tb, ya, yb, color, faces = 'nsewu') => {
    const P = (s, t, y) => at(s, t, y);
    if (faces.includes('n')) b.quad(P(sa, ta, ya), P(sa, tb, ya), P(sa, tb, yb), P(sa, ta, yb), NORTH, color);
    if (faces.includes('s')) b.quad(P(sb, ta, ya), P(sb, tb, ya), P(sb, tb, yb), P(sb, ta, yb), neg(NORTH), color);
    if (faces.includes('e')) b.quad(P(sa, tb, ya), P(sb, tb, ya), P(sb, tb, yb), P(sa, tb, yb), EAST, color);
    if (faces.includes('w')) b.quad(P(sa, ta, ya), P(sb, ta, ya), P(sb, ta, yb), P(sa, ta, yb), neg(EAST), color);
    if (faces.includes('u')) b.quad(P(sa, ta, yb), P(sb, ta, yb), P(sb, tb, yb), P(sa, tb, yb), UP, color);
    if (faces.includes('d')) b.quad(P(sa, ta, ya), P(sb, ta, ya), P(sb, tb, ya), P(sa, tb, ya), neg(UP), color);
  };
  // Cross-sections every 2 m, plus the two zone changes.
  const S = [];
  for (let s = s0; s > portal + .01; s -= 2) S.push(s);
  S.push(portal);
  for (const k of [SG, SA]) S.push(k);
  S.sort((a, b) => b - a);
  const secs = S.filter((v, k) => !k || S[k - 1] - v > .05);

  const mark = (a, b, t, w, y, color, b2 = solid) => {   // a strip lying on the road between two cross-sections
    const ya = roadY(a) + y, yb = roadY(b) + y;
    b2.quad(at(a, t - w / 2, ya), at(a, t + w / 2, ya), at(b, t + w / 2, yb), at(b, t - w / 2, yb), UP, color);
  };
  const SOLID = [-20, -2, 2, 20, 24, 31.4], DASH = [-16.4, -12.8, -9.2, -5.6, 5.6, 9.2, 12.8, 16.4, 27.7], RAIL = [-22.65, 0, 22.65, 32.7];
  const lineColor = t => Math.abs(t) === 2 ? 0xe6bd68 : 0xe1ddd0;

  for (let k = 0; k < secs.length - 1; k++) {
    const a = secs[k], b = secs[k + 1], m = (a + b) / 2, ya = roadY(a), yb = roadY(b);
    const P = (s, t, y) => at(s, t, y);
    // road surface
    solid.quad(P(a, t0, ya), P(a, t1, ya), P(b, t1, yb), P(b, t0, yb), UP, ASPHALT);
    for (const t of SOLID) mark(a, b, t, .17, .03, lineColor(t));
    if (m >= SA) {
      // girder on piers: steel box under the deck
      solid.quad(P(a, t0, ya - girder), P(a, t1, ya - girder), P(b, t1, yb - girder), P(b, t0, yb - girder), neg(UP), STEEL);
      for (const [t, out] of [[t0, neg(EAST)], [t1, EAST]]) solid.quad(P(a, t, ya - girder), P(b, t, yb - girder), P(b, t, yb), P(a, t, ya), out, STEEL);
    } else if (m >= SG) {
      // retained fill: concrete faces down to the ground
      for (const [t, out] of [[t0, neg(EAST)], [t1, EAST]]) solid.quad(P(a, t, GROUND - .45), P(b, t, GROUND - .45), P(b, t, yb), P(a, t, ya), out, CONCRETE);
    } else {
      // open cut: walls rise .3 m above the street
      const lip = GROUND + .3;
      for (const [t, o, inward] of [[t0, -wall, EAST], [t1, wall, neg(EAST)]]) {
        solid.quad(P(a, t, ya), P(b, t, yb), P(b, t, lip), P(a, t, lip), inward, CONCRETE);                     // face toward the road
        solid.quad(P(a, t + o, ya), P(b, t + o, yb), P(b, t + o, lip), P(a, t + o, lip), neg(inward), PIER);   // face toward the street
        solid.quad(P(a, t, lip), P(b, t, lip), P(b, t + o, lip), P(a, t + o, lip), UP, FASCIA);                 // coping
      }
    }
    // granite barriers along both edges and the median, as on the bridge
    for (const r of RAIL) {
      const x0 = r - .235, x1 = r + .235, h = .17, hi = 1.04;
      solid.quad(P(a, x0, ya + hi), P(a, x1, ya + hi), P(b, x1, yb + hi), P(b, x0, yb + hi), UP, GRANITE);
      solid.quad(P(a, x0, ya - h), P(b, x0, yb - h), P(b, x0, yb + hi), P(a, x0, ya + hi), neg(EAST), GRANITE);
      solid.quad(P(a, x1, ya - h), P(b, x1, yb - h), P(b, x1, yb + hi), P(a, x1, ya + hi), EAST, GRANITE);
    }
  }
  // dashed lane lines, continuing the bridge's pattern (every 12 m from s0 + 4)
  for (let s = s0 + 4 - 12; s - 1.65 > portal; s -= 12) for (const t of DASH) mark(s + 1.65, s - 1.65, t, .17, .03, 0xe8e7dd);

  // Piers where the deck stands well above the street: a cap beam under the girder on five columns.
  const piers = [];
  for (const s of [-213, -236]) {
    if (s <= SA) continue;
    const bottom = roadY(s) - girder, capH = 1.35;
    box(solid, s + 1.6, s - 1.6, t0 + .6, t1 - .6, bottom - capH, bottom, PIER, 'nsewd');
    for (const t of [-17, -6, 6, 17, 28]) {
      box(solid, s + 1.1, s - 1.1, t - 1.1, t + 1.1, 0, bottom - capH, PIER, 'nsew');
      const a = at(s, t, 0), r = 1.4;
      piers.push([[a[0] - r, a[2] - r], [a[0] + r, a[2] - r], [a[0] + r, a[2] + r], [a[0] - r, a[2] + r]]);
    }
  }
  // Abutment: the fill ends in a wall facing the open stretch under the girder.
  solid.quad(at(SA, t0, GROUND - .45), at(SA, t1, GROUND - .45), at(SA, t1, roadY(SA) - girder), at(SA, t0, roadY(SA) - girder), NORTH, PIER);

  // Portal frame at the mouth: lintel across both bores, three piers, set in a headwall that rises .4 m above the street.
  const lip = GROUND + .3, d = .9, p0 = portal, p1 = portal - d;
  const wl = t0 - wall, wr = t1 + wall;
  box(solid, p0, p1, wl, wr, roof, lip, FASCIA, 'nu');
  for (const [a, b] of [[wl, t0 + 1.2], [-1, 1], [t1 - 1.2, wr]]) {
    box(solid, p0, p1, a, b, floor, roof, CONCRETE, 'nu');
    box(solid, p0, p1, a, b, roof, lip, FASCIA, 'u');
  }
  solid.quad(at(p0, t0, roof), at(p0, t0, floor), at(p1, t0, floor), at(p1, t0, roof), EAST, CONCRETE);   // opening reveals
  solid.quad(at(p0, t1, roof), at(p0, t1, floor), at(p1, t1, floor), at(p1, t1, roof), neg(EAST), CONCRETE);
  for (const t of [-1, 1]) solid.quad(at(p0, t, roof), at(p0, t, floor), at(p1, t, floor), at(p1, t, roof), t < 0 ? neg(EAST) : EAST, CONCRETE);

  // Inside: the road and walls fade to black, so the mouth reads as a tunnel.
  const fade = s => Math.max(0, 1 - (portal - s) / 52) ** 1.6;
  const lit = (hex, f) => new T.Color(hex).multiplyScalar(f), through = FLY.names.includes('O\'Neill Tunnel'), bay = through ? 22.65 : t0, sides = through ? [[bay, EAST], [t1, neg(EAST)]] : [[t0, EAST], [t1, neg(EAST)], [-1, neg(EAST)], [1, EAST]], lights = through ? [27] : [-11, 11, 27];
  for (let s = portal; s > end + .01; s -= 2) {
    const sb = Math.max(end, s - 2), m = (s + sb) / 2, f = fade(m);
    const P = (ss, t, y) => at(ss, t, y);
    dark.quad(P(s, bay, floor), P(s, t1, floor), P(sb, t1, floor), P(sb, bay, floor), UP, lit(0x56575b, f));
    dark.quad(P(s, bay, roof), P(s, t1, roof), P(sb, t1, roof), P(sb, bay, roof), neg(UP), lit(0x6d6a64, f * .9));
    for (const [t, out] of sides) dark.quad(P(s, t, floor), P(sb, t, floor), P(sb, t, roof), P(s, t, roof), out, lit(0x8b887f, f * .8));
    for (const t of SOLID.filter(t => t > bay)) dark.quad(P(s, t - .085, floor + .03), P(s, t + .085, floor + .03), P(sb, t + .085, floor + .03), P(sb, t - .085, floor + .03), UP, lit(lineColor(t), f));
    if (Math.round(s) % 6 === 0) for (const t of lights) dark.quad(P(s, t - .5, roof - .03), P(s, t + .5, roof - .03), P(s - 1.2, t + .5, roof - .03), P(s - 1.2, t - .5, roof - .03), neg(UP), lit(0xfff1c8, Math.min(1, f * 2.2)));
  }
  dark.quad(at(end, bay, floor), at(end, t1, floor), at(end, t1, roof), at(end, bay, roof), NORTH, 0x000000);
  const skirt = new T.Color().setRGB(.1, .11, .115), tile = new T.Color().setRGB(.86, .82, .68);
  if (through) for (const [a, b, c, d, o] of [[p0, bay, -330.7, 18.8, neg(EAST)], [p1, t0 + 1.2, -330.7, -20.9, EAST]])
    for (const [y0, y1, k] of [[floor, floor + 1, skirt], [floor + 1, floor + 3.6, tile], [floor + 3.6, roof, skirt]]) dark.quad(at(a, b, y0), at(c, d, y0), at(c, d, y1), at(a, b, y1), o, k);

  if (through) solid.quad(at(p0, t0 + 1.2, roof), at(p0, t0 + 1.2, floor), at(p1, t0 + 1.2, floor), at(p1, t0 + 1.2, roof), EAST, CONCRETE);

  const std = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 });
  const ramp = new T.Mesh(solid.geometry(), std);
  ramp.name = 'I-93 south ramp';
  ramp.castShadow = ramp.receiveShadow = true;
  const tunnel = new T.Mesh(dark.geometry(), new T.MeshBasicMaterial({ vertexColors: true }));
  tunnel.name = 'O\'Neill Tunnel portal interior';

  // The street layers are painted in order with depth always passing (see js/world.js). A flat sheet painted after them,
  // written at the far plane and with no colour, opens a hole in the ground over the cut; the walls, floor and portal
  // are drawn after it and fill that hole. Nothing outside the cut is touched.
  const m0 = t0 - wall, m1 = t1 + wall;
  const hole = new T.BufferGeometry();
  const quad = [at(SG, m0, GROUND), at(SG, m1, GROUND), at(portal, m1, GROUND), at(portal, m0, GROUND)].flat();   // exactly the ground's height, or the edge slides at a low angle
  hole.setAttribute('position', new T.Float32BufferAttribute(quad, 3));
  hole.setIndex([0, 1, 2, 0, 2, 3]);
  const punch = new T.Mesh(hole, new T.ShaderMaterial({
    colorWrite: false, depthFunc: T.AlwaysDepth, depthWrite: true, side: T.DoubleSide,
    vertexShader: 'void main(){ gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww; }',
    fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }',
  }));
  punch.name = 'Cut through the street';
  punch.renderOrder = -.5;
  punch.frustumCulled = false;
  group.add(punch, ramp, tunnel);

  // Walkers stay out of the cut and the fill, and off the piers.
  const ring = (a, b) => [at(a, m0), at(a, m1), at(b, m1), at(b, m0)].map(q => [q[0], q[2]]);
  world.addObstacle(ring(SA, portal));
  for (const q of piers) world.addObstacle(q);
}
