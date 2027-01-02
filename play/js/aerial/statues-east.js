import { SURF, rect, circle, area, spare } from './kit.js';
import { onTod } from '../night.js';
import { lawnCuts } from '../lawns.js';
import { MAPS, convert, within as covers } from './maps.js';

// Statues and monuments of the east half of the city, each a hero (aerial/index.js): New England Holocaust Memorial, Franklin and
// Quincy at Old City Hall, Curley, Auerbach, Bobby Orr, the Irish Famine Memorial, Prescott and the rest of the list in
// _review/statues-east/SOURCES.txt. Positions are OpenStreetMap nodes in each district's metres; sizes come from Wikimedia Commons photos.
//   * none of these claim buildings (`bare`) or add collision while the district is laid out (`open`): streetscape.js rolls its trees,
//     lamps and cars from one random sequence, and any obstacle added before it runs would re-roll them across the whole district.
//     Collision goes in afterwards, from build(), the first time a hero is drawn (index.js passes the world as a third argument).
//   * figures are smooth skins lofted along limbs (skin / limb / blob), not stacked boxes: head 1/7.5 of the height, tapered limbs.

const GR = .15;                       // pavement level in world.js (Kit adds it to every y)
// Bronze: dark chocolate with green-black streaks where rain runs, rubbed lighter on faces, hands and shoulders (see tone()).
const BRONZE = '#3a2e22', BRONZE_L = '#44362a', BRONZE_HI = '#5a4530', PATINA = '#1b2a20', VERD = '#2f4a3b', WORN = '#8a7450';
const STEEL = '#3c4346', GRANITE_L = '#a6a49d', GRANITE_D = '#2c2d2f', GRANITE_M = '#85837d', BRICK = '#7a4535';
const TAU = Math.PI * 2;

// ---------- vector helpers ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

// ---------- bronze ----------
// All bronze of one piece goes into one mesh with its own material (roughness .45, metalness .6) and a colour per vertex: the base
// brown, patina streaks running down from the top (stronger low on the figure and under overhangs) and worn highlights on the
// surfaces that face up. No random numbers: the streaks come from a hashed value noise of the position.
const bronzeOf = new WeakMap(), linOf = new Map();
const GAIN = 2.3;                                         // the metal shader reflects a dark city: lift the vertex colour so the brown reads
let RANGE = [0, 3];                                       // lowest and highest y of the piece being drawn
const lin = (T, c) => { if (!linOf.has(c)) { const q = new T.Color(c); linOf.set(c, [q.r, q.g, q.b]); } return linOf.get(c); };
const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
};
function tone(T, base, p, n) {
  const t = clamp((p[1] - RANGE[0]) / (RANGE[1] - RANGE[0]));
  const streak = vnoise((p[0] + p[2]) * 8 + p[2] * 3, p[1] * 1.1) * .7 + vnoise(p[0] * 21 + 3, p[2] * 21 + p[1] * 6) * .3;
  const s = clamp(clamp((streak - .36) * 2.2) * (.3 + .7 * (1 - t)) + Math.max(0, -n[1]) * .3, 0, .9);
  const w = clamp(n[1] * .5 + .3) * (1 - s) * (.35 + .65 * vnoise(p[0] * 13 + p[1] * 9, p[2] * 13));
  const pat = lin(T, PATINA), ver = lin(T, VERD), worn = lin(T, WORN);
  return base.map((b0, i) => { const b = b0 * GAIN; let c = b + (pat[i] - b) * s; c += (ver[i] - c) * s * .25; return c + (worn[i] - c) * w * .8; });
}
function endBronze(k) {
  const B = bronzeOf.get(k); bronzeOf.delete(k);
  if (!B || !B.i.length) return;
  const T = k.T, g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(B.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(B.c, 3));
  g.setIndex(B.i); g.computeBoundingSphere();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .6 }));
  m.castShadow = m.receiveShadow = true; m.name = 'bronze'; k.extras.push(m);
}

// ---------- smooth skins ----------
// rings: array of rings, each an array of n points [x, y, z] (same n). Shaded smooth, so bronze reads as one curved surface.
function skin(k, rings, colour, { metal = true } = {}) {
  const T = k.T, c = new T.Color(colour), base = [c.r, c.g, c.b], m = rings.length, n = rings[0].length;
  const B = metal ? (bronzeOf.get(k) || bronzeOf.set(k, { p: [], n: [], c: [], i: [] }).get(k)) : null, g = metal ? null : k.batches.body;
  const mid = rings.map(r => { const s = [0, 0, 0]; for (const p of r) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; } return mul(s, 1 / n); });
  const id = rings.map((r, i) => r.map((p, j) => {
    const du = sub(r[(j + 1) % n], r[(j + n - 1) % n]), dv = sub(rings[Math.min(m - 1, i + 1)][j], rings[Math.max(0, i - 1)][j]);
    let nr = cross(du, dv);
    if (len(nr) < 1e-9) nr = sub(p, mid[i]);
    nr = unit(nr);
    if (dot(nr, sub(p, mid[i])) < 0) nr = mul(nr, -1);
    if (B) { B.p.push(p[0], p[1] + GR, p[2]); B.n.push(nr[0], nr[1], nr[2]); B.c.push(...tone(T, base, p, nr)); return B.p.length / 3 - 1; }
    return g.v([p[0], p[1] + GR, p[2]], nr, 0, 0, base, 0);
  }));
  const tri = (a, b, c2, nn) => {
    if (!B) return g.tri(a, b, c2, nn);
    const P = B.p, A = a * 3, Bi = b * 3, C = c2 * 3, x = P[Bi] - P[A], y = P[Bi + 1] - P[A + 1], z = P[Bi + 2] - P[A + 2], X = P[C] - P[A], Y = P[C + 1] - P[A + 1], Z = P[C + 2] - P[A + 2];
    if ((y * Z - z * Y) * nn[0] + (z * X - x * Z) * nn[1] + (x * Y - y * X) * nn[2] >= 0) B.i.push(a, b, c2); else B.i.push(a, c2, b);
  };
  const nrm = a => B ? [B.n[a * 3], B.n[a * 3 + 1], B.n[a * 3 + 2]] : [g.n[a * 3] / 127, g.n[a * 3 + 1] / 127, g.n[a * 3 + 2] / 127];
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) {
    const a = id[i][j], b = id[i][(j + 1) % n], c2 = id[i + 1][(j + 1) % n], d = id[i + 1][j], nn = nrm(a);
    tri(a, b, c2, nn); tri(a, c2, d, nn);
  }
}
const segs = k => k.lod === 0 ? (k.mobile ? 9 : 14) : k.lod === 1 ? 7 : 5;
// notch pulls the front of the ring in (a coat open down the middle); fold raises nf ridges round it (cloth)
const ringAt = (c, A, B, n, notch = 0, fold = 0, nf = 7, ph = 0) => Array.from({ length: n }, (_, j) => {
  const a = j / n * TAU, t = Math.sin(a); let s = Math.cos(a);
  if (notch && s > 0) s *= 1 - notch * Math.exp(-Math.pow(t / .32, 2));
  const m = fold ? 1 + fold * Math.sin(a * nf + ph) : 1;
  return [c[0] + (A[0] * s + B[0] * t) * m, c[1] + (A[1] * s + B[1] * t) * m, c[2] + (A[2] * s + B[2] * t) * m];
});
// A round tube along a path with a radius at every point, rounded off at both ends.
function tube(k, P, R, colour, opt = {}) {
  const n = opt.seg || segs(k), rings = [], last = P.length - 1;
  const dirAt = i => unit(sub(P[Math.min(last, i + 1)], P[Math.max(0, i - 1)]));
  const frame = d => { const ref = Math.abs(d[1]) > .85 ? [1, 0, 0] : [0, 1, 0], u = unit(cross(d, ref)); return [u, cross(d, u)]; };
  const cap = (c, d, r, sign) => [[mul(d, sign * r * .55), r * .82], [mul(d, sign * r * .85), r * .45], [mul(d, sign * r * .98), 0.0015]];
  const fr = P.map((_, i) => frame(dirAt(i)));
  if (!opt.flat0) for (const [o, rr] of cap(P[0], dirAt(0), R[0], -1).reverse()) rings.push(ringAt(add(P[0], o), mul(fr[0][0], rr), mul(fr[0][1], rr), n));
  P.forEach((c, i) => rings.push(ringAt(c, mul(fr[i][0], R[i]), mul(fr[i][1], R[i]), n)));
  if (!opt.flat1) for (const [o, rr] of cap(P[last], dirAt(last), R[last], 1)) rings.push(ringAt(add(P[last], o), mul(fr[last][0], rr), mul(fr[last][1], rr), n));
  skin(k, rings, colour, opt);
}
// An ellipsoid with half axes X, Y, Z (vectors in metres).
function blob(k, c, X, Y, Z, colour, opt = {}) {
  const n = opt.seg || segs(k), bands = Math.max(4, Math.round(n * .7)), rings = [];
  for (let b = 0; b <= bands; b++) {
    const a = -Math.PI / 2 + b / bands * Math.PI, h = Math.sin(a), r = Math.max(.0015, Math.cos(a));
    rings.push(ringAt(add(c, mul(Y, h)), mul(X, r), mul(Z, r), n));
  }
  skin(k, rings, colour, opt);
}

// The frame of a figure: f forward, u up, r to its right, all in units of its height H, standing at (x, y, z) facing `face`
// (radians in the map, 0 = +x, 90 deg = +z). roll twists it about its own long axis, then pitch tips it forward about pivot [f, u].
function frame(x, y, z, face, H, { pitch = 0, roll = 0, pivot = [0, 0] } = {}) {
  const ca = Math.cos(face), sa = Math.sin(face), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const rot = (f, u, r, o) => { f -= o[0]; u -= o[1]; const f1 = f * cr - r * sr, r1 = f * sr + r * cr; return [o[0] + f1 * cp + u * sp, o[1] - f1 * sp + u * cp, r1]; };
  const out = (f, u, r) => [(f * ca - r * sa) * H, u * H, (f * sa + r * ca) * H];
  return {
    P: (f, u, r) => { const v = out(...rot(f, u, r, pivot)); return [x + v[0], y + v[1], z + v[2]]; },
    V: (f, u, r) => out(...rot(f, u, r, [0, 0])),
  };
}

// ---------- the figure: one helper for every person ----------
// k, position (x, y, z) of the feet, face, height H; o is the pose and the costume. Joints are [forward, up, right] in units of H.
//   legs {R, L}   hip-knee-ankle            hip     height of the hips (.5 standing, .27 seated)     lean   body leaning forward
//   armR / armL   shoulder-elbow-wrist (the hand follows the forearm)   grip  0 open .. 1 fist per hand [gR, gL]
//   coat 'frock' | 'long' | 'jacket' | null with lapels, fur collar, cloak; vest, under (the garment on the torso)
//   hair 'short' | 'long' | null, hat 'wide' | null, turn (head), nod, slim (gaunt .7), bulk (stout 1.2), shoes 'shoe' | 'skate' | 'bare'
//   tank (sleeveless top), shorts (fraction of the thigh covered), pitch / roll / pivot (a tilted body), extra(F) for props.
// The proportions are those of a man 7.5 heads tall: shoulders 0.29 H wide, head 0.133 H high.
function figure(k, x, y, z, face, H, o = {}) {
  const lod = k.lod, hi = lod === 0;
  RANGE = [y, y + H * 1.02];
  const { P, V } = frame(x, y, z, face, H, o);
  const col = o.cloth || BRONZE, skinC = o.skin || BRONZE_HI, hairC = o.hairColour || BRONZE, slim = o.slim || 1, bulk = o.bulk || 1;
  const hip = o.hip ?? .5, dy = hip - .5, lean = o.lean || 0;
  const nb = hi ? (k.mobile ? 16 : 26) : lod === 1 ? 12 : 8;
  const L = u => lean * Math.max(0, u - hip) / .33;
  const tb = (pts, radii, c = col, opt) => tube(k, pts.map(p => P(...p)), radii.map(r => r * H), c, opt);
  const ell = (c, X, Y, Z, cc = col, opt) => blob(k, P(...c), V(...X), V(...Y), V(...Z), cc, opt);
  const body = (secs, c = col, opt = {}) => skin(k, secs.map(([f, u, r, df, wr, nt = 0, fd = 0]) => ringAt(P(f, u, r), V(df, 0, 0), V(0, 0, wr), nb, nt, fd, opt.nf || 7, opt.ph || 0)), c);
  const F = { H, P, V, colour: col, limb: tb, ell, body, blob: (c, [a, b, d], cc = col, opt) => ell(c, [a, 0, 0], [0, b, 0], [0, 0, d], cc, opt) };
  const mir = a => a.map(p => [p[0], p[1], -p[2]]);
  const legR = o.legs?.R || [[0, .5, .062], [0, .285, .062], [0, .045, .062]], legL = o.legs?.L || mir(legR);

  // --- feet: a shoe is four blobs (sole, toe cap, heel, instep); a skate adds a blade; bare feet take the skin colour ---
  const foot = (an, side) => {
    const kind = o.shoes || 'shoe', t = side * (o.toe ?? .2), ct = Math.cos(t), st = Math.sin(t), d = [ct, 0, st], e = [-st, 0, ct], sc = kind === 'bare' ? skinC : (o.shoeColour || '#2c2620');
    const base = [an[0], an[1] - .03, an[2]], at = (a, b = 0) => [base[0] + d[0] * a, base[1] + b, base[2] + d[2] * a];
    if (lod > 1) { ell(at(.04), mul(d, .07), [0, .022, 0], mul(e, .032), sc); return; }
    ell(at(.04), mul(d, .072), [0, .022, 0], mul(e, .032), sc);
    ell(at(.085, .002), mul(d, .036), [0, .018, 0], mul(e, .03), sc);
    ell(at(-.022), mul(d, .026), [0, .02, 0], mul(e, .028), sc);
    ell(at(.02, .026), mul(d, .04), [0, .02, 0], mul(e, .027), sc);
    if (kind === 'skate') tb([at(-.07, -.03), at(.02, -.036), at(.14, -.03)], [.006, .006, .005], '#c5c9cb', { flat0: false });
  };
  // --- legs ---
  const bareLegs = o.shoes === 'bare' || o.shorts;
  const leg = (pts, side) => {
    const [h, kn, an] = pts, md = [(h[0] + kn[0]) / 2, (h[1] + kn[1]) / 2, (h[2] + kn[2]) / 2];
    const ca = [kn[0] * .62 + an[0] * .38 - .01, kn[1] * .62 + an[1] * .38, kn[2] * .62 + an[2] * .38];
    tb([h, md, kn, ca, an], [.066, .059, .046, .044, .028].map(r => r * slim * (o.legK || 1)), bareLegs ? skinC : (o.trousers || col));
    if (o.shorts) { const e = [h[0] + (kn[0] - h[0]) * o.shorts, h[1] + (kn[1] - h[1]) * o.shorts, h[2] + (kn[2] - h[2]) * o.shorts]; tb([[h[0], h[1] + .02, h[2] * .85], e], [.076, .08], col, { flat1: true }); }
    foot(an, side);
  };
  leg(legR, 1); leg(legL, -1);

  // --- torso: hips, waist, ribs, chest, the slope of the shoulders into the neck ---
  const sec = (u, df, wr, r = 0) => [L(u), u + dy, r, df * (slim > 1 ? 1 : .55 + .45 * slim) * bulk, wr * slim * (bulk > 1 ? 1 + (bulk - 1) * .6 : 1)];
  const lowerT = [sec(.485, .066, .108), sec(.55, .066, .1), sec(.62, .066, .098), sec(.69, .074, .114), sec(.745, .08, .128)];
  const upperT = [sec(.745, .08, .128), sec(.783, .072, .146), sec(.812, .06, .128), sec(.836, .046, .088), sec(.856, .036, .052)];
  if (o.tank) { body(lowerT, col); body(upperT, skinC); body([sec(.70, .084, .075), sec(.76, .086, .082), sec(.80, .07, .06)], col); }
  else body([...lowerT, ...upperT.slice(1)], o.under || col);

  // --- coat: open at the front (notch), folds that deepen towards the hem, lapels, a collar ---
  const hem = o.hem ?? (o.coat === 'long' ? .27 : o.coat === 'frock' ? .36 : .47);
  if (o.coat) {
    const cs = (u, df, wr, nt, fd = 0) => [...sec(u, df, wr), nt, fd];
    const open = o.coat === 'jacket' ? .5 : .75;
    const list = [[.805, .074, .158, 0], [.745, .098, .16, .3], [.66, .104, .152, open * .8, .01], [.55, .108, .158, open, .02], [.45, .114, .18, open, .03]].filter(q => q[0] > hem + .11).map(q => cs(...q));
    body([...list, cs(hem + .1, .118, .19, open, .05), cs(hem, .122, .205, open, .07)], col, { nf: o.coat === 'jacket' ? 5 : 7, ph: .4 });
    if (o.lapels !== false && lod < 2) for (const s of [-1, 1]) body([[.02 + L(.8), .812 + dy, s * .058, .026, .026], [.072 + L(.74), .742 + dy, s * .05, .02, .03], [.092 + L(.66), .665 + dy, s * .034, .016, .028], [.088 + L(.6), .6 + dy, s * .028, .012, .02]], BRONZE_L, { nf: 1 });
    if (hi) for (let b = 0; b < 4; b++) ell([.094 + L(.7 - b * .05), .7 - b * .052 + dy, 0], [.008, 0, 0], [0, .008, 0], [0, 0, .008], BRONZE_L);
    if (o.collar === 'fur') body([[-.004 + L(.84), .845 + dy, 0, .062, .09, 0, .05], [-.004 + L(.815), .815 + dy, 0, .08, .128, 0, .05], [-.004 + L(.78), .78 + dy, 0, .084, .142, .2, .03]], BRONZE_L, { nf: 11 });
    if (o.cloak) { const s = o.cloak; body([[.0, .76 + dy, s * .1, .07, .1], [.015, .62 + dy, s * .15, .075, .11, 0, .06], [.02, .48 + dy, s * .17, .07, .11, 0, .09], [.02, hem + .02 + dy, s * .17, .06, .1, 0, .1]], BRONZE_L, { nf: 5 }); }
  }

  // --- head: a profile (chin, jaw, cheek, brow, crown), nose, brow ridge, lips, ears, hair or hat ---
  const hu = .932 + dy, hf = L(.93) + (o.nod || 0) + .012, turn = o.turn || 0, ct = Math.cos(turn), st = Math.sin(turn);
  const hp = (f, u, r) => [hf + f * ct - r * st, hu + u, f * st + r * ct], hv = (f, u, r) => [f * ct - r * st, u, f * st + r * ct];
  const hl = (c, [a, b, d], cc = skinC) => ell(hp(...c), hv(a, 0, 0), hv(0, b, 0), hv(0, 0, d), cc);
  const HS = [[-.066, .03, .018, .016], [-.054, .02, .038, .034], [-.03, .012, .053, .045], [0, .006, .06, .052], [.03, .004, .062, .052], [.052, 0, .058, .05], [.067, -.004, .046, .04], [.0745, -.004, .016, .015]];
  skin(k, HS.map(([u, f, df, wr]) => ringAt(P(...hp(f, u, 0)), V(...hv(df, 0, 0)), V(...hv(0, 0, wr)), nb)), skinC);
  tb([[L(.83), .832 + dy, 0], [hf - .004, hu - .052, 0]], [.032 * slim, .029 * slim], skinC);
  hl([.064, -.007, 0], [.016, .024, .011]);
  if (lod < 2) { hl([.056, .031, 0], [.012, .007, .046]); hl([.056, -.03, 0], [.009, .007, .018]); for (const s of [-1, 1]) hl([-.006, .003, s * .049], [.006, .015, .003]); }
  if (o.hair) {
    hl([-.016, .03, 0], [.058, .05, .052], hairC);
    for (const s of [-1, 1]) hl([.012, -.008, s * .05], [.014, .03, .006], hairC);
    if (o.hair === 'long') {
      const q = [hp(-.03, .03, 0), hp(-.052, -.03, 0), hp(-.044, -.09, 0)];
      tb(q, [.05, .047, .035], hairC);
      for (const s of [-1, 1]) tb([hp(-.004, .02, s * .05), hp(-.014, -.04, s * .056), hp(-.024, -.095, s * .06)], [.017, .02, .02], hairC);
    }
  }
  if (o.hat === 'wide') { hl([-.004, .052, 0], [.052, .026, .047], o.hatColour || col); hl([0, .036, 0], [.105, .009, .1], o.hatColour || col); }
  if (o.hat === 'cap') hl([.006, .048, 0], [.06, .026, .054], o.hatColour || col);

  // --- arms: a shoulder, the arm in sleeve or bare, a cuff, a hand ---
  const hand = (el, wr, side, grip) => {
    const d = unit(sub(wr, el)), ref = Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1], a = unit(cross(d, ref)), b = cross(d, a), pn = mul(b, side);
    const at = (...parts) => parts.reduce((q, [v, s]) => add(q, mul(v, s)), wr);
    const pc = at([d, .03]);
    ell(pc, mul(d, .034), mul(a, .022), mul(b, .012), skinC);
    if (lod > 0) { ell(at([d, .056]), mul(d, .024), mul(a, .02), mul(b, .014), skinC); return; }
    const f0 = at([d, .054], [pn, .004]), f1 = at([d, .054 + .03 * (1 - grip)], [pn, .008 + .02 * grip]), f2 = at([d, .054 + .042 * (1 - grip)], [pn, .012 + .036 * grip]);
    tb([f0, f1, f2], [.014, .012, .008], skinC);
    tb([at([a, -.016], [d, -.004]), at([a, -.028], [d, .02]), at([a, -.022], [d, .042], [pn, .012 + .01 * grip])], [.009, .008, .006], skinC);
  };
  const arm = (pts, side, grip) => {
    if (!pts) return;
    const sl = o.sleeve ?? (o.tank ? 0 : 1), c = sl ? col : skinC, K = (o.limbK || 1) * slim;
    ell(pts[0], [.044 * K, 0, 0], [0, .05, 0], [0, 0, .044 * K], c);
    tb(pts, [.04, .033, .024].map(r => r * K), c);
    const w = pts[pts.length - 1], e = pts[pts.length - 2], d = unit(sub(w, e));
    if (sl && lod < 2) tb([sub(w, mul(d, .028)), w], [.031 * K, .029 * K], c, { flat0: true });
    hand(e, w, side, grip);
  };
  const sh = s => [L(.8), .785 + dy, s * .143 * slim];
  arm(o.armR || [sh(1), [.0, .625 + dy, .14 * slim], [.012, .47 + dy, .127 * slim]], 1, o.grip?.[0] ?? .3);
  arm(o.armL || [sh(-1), [.0, .625 + dy, -.14 * slim], [.012, .47 + dy, -.127 * slim]], -1, o.grip?.[1] ?? .3);
  o.extra?.(F);
  return F;
}
const slab = (k, x, z, face, w, d, y0, y1, c, metal = false) => k.box(x, z, w, d, y0, y1, c, { rot: face + Math.PI / 2, finish: SURF.GRANITE, metal });
const bench = (k, x, z, face, w, backed = true) => {          // a park bench seen from the side it faces (face = the way the sitter looks)
  const a = face, fx = Math.cos(a), fz = Math.sin(a);
  k.box(x, z, w, .46, .43, .5, '#5a4631', { rot: a + Math.PI / 2 });
  if (backed) k.box(x - fx * .22, z - fz * .22, w, .06, .5, .95, '#5a4631', { rot: a + Math.PI / 2 });
  for (const s of [-1, 1]) { const cx = x + (-fz) * s * (w / 2 - .12), cz = z + fx * s * (w / 2 - .12); k.box(cx, cz, .08, .5, 0, .43, '#252622', { rot: a + Math.PI / 2, metal: true }); }
};

// ---------- plinths ----------
// Stacked blocks, each [width across, depth along the way it faces, y0, y1, colour]; the centre of every block is (cx, cz).
function blocks(k, cx, cz, face, list, finish = SURF.GRANITE) {
  for (const [w, d, y0, y1, c] of list) k.box(cx, cz, w, d, y0, y1, c, { rot: face + Math.PI / 2, finish });
}
// Letters cut into a panel of stone, on the face of a plinth looking along `face`.
function plate(k, cx, cz, face, depth, y, w, h, lines, { ground = '#9b9992', ink = '#4b4a46', px = 512, weights = [] } = {}) {
  if (k.lod > 1 || (k.lod === 1 && k.mobile)) return;
  const fx = Math.cos(face), fz = Math.sin(face);
  k.sign(cx + fx * (depth / 2 + .012), y, cz + fz * (depth / 2 + .012), w, h, [fx, fz], (ctx, W, Hh) => {
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, Hh);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.strokeRect(3, 3, W - 6, Hh - 6);
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const n = lines.length;
    lines.forEach((t, i) => {
      const size = Math.min(Hh / (n + .6) * (i === 0 ? 1 : .7), W / (t.length * .88));
      ctx.font = `${weights[i] || (i === 0 ? 'bold' : '')} ${size}px Georgia, serif`;
      ctx.fillText(t, W / 2, Hh * (i + .75) / (n + .5));
    });
  }, { glow: 0, px });
}
// A rectangular mosaic or inlay lying flat on the paving.
function inlay(k, cx, cz, rot, w, d, draw, y = .05, px = 256) {
  if (k.lod > 1) return;
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.max(16, Math.round(px * d / w)); draw(cv.getContext('2d'), cv.width, cv.height);
  const t = spare(new k.T.CanvasTexture(cv), k.mobile); t.colorSpace = k.T.SRGBColorSpace; t.anisotropy = 8;
  const m = new k.T.Mesh(new k.T.PlaneGeometry(w, d), new k.T.MeshStandardMaterial({ map: t, roughness: .7, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.rotation.set(-Math.PI / 2, 0, -rot); m.position.set(cx, y + GR, cz); m.receiveShadow = true; k.extras.push(m);
}

// ---------- collision, added after the streetscape has run ----------
const solidDone = new WeakMap();
function solid(world, key, home, name, rings) {
  if (!world?.addObstacle) return;
  const done = solidDone.get(world) || solidDone.set(world, new Set()).get(world);
  if (done.has(name)) return; done.add(name);
  for (const r of key === home ? rings : rings.map(r => r.map(q => convert(home, key, q[0], q[1]))).filter(r => covers(MAPS[key], r[0][0], r[0][1], -4))) world.addObstacle(r);
}
const ground = (world, x, z) => world?.pavementY ? Math.min(0, Math.max(-GR, world.pavementY(x, z) - GR)) : 0;

// ---------- night ----------
// A soft pool of warm light on the paving and a pale veil up the figure: no real light, so the shaders stay as they are.
function uplight(k, key, x, z, r, h, rgb = [1, .78, .5]) {
  if (k.lod > 1) return;
  const T = k.T, cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const c = cv.getContext('2d'), gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  const t = spare(new T.CanvasTexture(cv), k.mobile), col = new T.Color(...rgb);
  const mk = () => new T.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const pool = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), mk()); pool.rotation.x = -Math.PI / 2; pool.position.set(x, GR + .03, z); pool.renderOrder = 2;
  const veil = new T.Mesh(new T.CylinderGeometry(r * .32, r * .55, h, 14, 1, true), mk()); veil.position.set(x, GR + h / 2, z); veil.renderOrder = 2;
  k.extras.push(pool, veil);
  onTod(`${key}:${k.lod}`, cur => { pool.material.opacity = .55 * cur.night; veil.material.opacity = .13 * cur.night; });
}

// ======================================================================================================
// 1. NEW ENGLAND HOLOCAUST MEMORIAL (Stephan Ross; Stanley Saitowitz, 1995), Carmen Park, Union Street.
// Six glass towers, each 54 ft (16.5 m) on a 2.5 m square of four steel posts, 22 glass panels etched with seven-digit numbers,
// standing over a dark granite path with a steam grate under each. The aerial photo (MassGIS 2025) gives the six tops in a line
// 6.7 m apart; Commons photos give the post section, the open base row (a person walks through) and the five panel rows above.
// ======================================================================================================
const HM = { x0: -41.2, z0: -179.6, dx: 2.28, dz: 6.26, W: 2.5, H: 16.5, base: 3.0, row: 2.7 };
HM.yaw = Math.atan2(HM.dz, HM.dx);                       // along the row of towers
const hmAt = i => [HM.x0 + HM.dx * i, HM.z0 + HM.dz * i];

function digits(T, px) {
  const cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(px * 1.25); const c = cv.getContext('2d');
  c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, cv.width, cv.height);          // a faint haze, the numbers a light overlay
  c.fillStyle = 'rgba(245,252,250,.8)'; const fs = Math.max(7, px / 26); c.font = `${fs}px "Courier New", monospace`; c.textBaseline = 'top';
  let s = 7919;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 4; y < cv.height - fs; y += fs * 1.25) for (let x = 4; x < cv.width - fs * 4; x += fs * 4.4) c.fillText(String(Math.floor(1000000 + rnd() * 8999999)), x, y);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
// light grey granite pavers, 60 by 30 cm, laid in running bond with a darker joint
function pavers(c, W, Hh) {
  c.fillStyle = '#9d9b95'; c.fillRect(0, 0, W, Hh);
  const ppm = W / (Math.hypot(HM.dx, HM.dz) * 5 + 8), pw = .6 * ppm, ph = .3 * ppm; let s = 4177;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let r = 0, y = 0; y < Hh; r++, y += ph) for (let x = -(r % 2) * pw / 2; x < W; x += pw) {
    const g = 168 + Math.floor(rnd() * 22); c.fillStyle = `rgb(${g},${g - 1},${g - 5})`; c.fillRect(x + 1, y + 1, pw - 2, ph - 2);
  }
}
function holocaust(k, home, world) {
  const T = k.T, lod = k.lod, [u, v] = [[Math.cos(HM.yaw), Math.sin(HM.yaw)], [-Math.sin(HM.yaw), Math.cos(HM.yaw)]];
  const half = HM.W / 2, post = .2, rails = [HM.base, ...Array.from({ length: 5 }, (_, i) => HM.base + HM.row * (i + 1))];
  const g = ground(world, HM.x0, HM.z0);
  // the path: light grey granite pavers the width of the openings, a steam grate under every tower
  const mid = hmAt(2.5), L = Math.hypot(HM.dx, HM.dz) * 5 + 8, PW = 3.0;
  k.box(mid[0], mid[1], L, PW, -GR, .05, '#a9a7a1', { rot: HM.yaw, finish: SURF.GRANITE });
  inlay(k, mid[0], mid[1], HM.yaw, L, PW, pavers, .056, lod === 0 ? (k.mobile ? 1024 : 2048) : 1024);
  const grates = [];
  for (let i = 0; i < 6; i++) {
    const [x, z] = hmAt(i);
    k.box(x, z, HM.W - .2, HM.W - .2, .05, .075, '#6d716d', { rot: HM.yaw, metal: true });
    if (lod < 2) for (let s = -3; s <= 3; s++) { const o = [x + v[0] * s * .26, z + v[1] * s * .26]; k.box(o[0], o[1], HM.W - .45, .06, .075, .09, '#1f2121', { rot: HM.yaw }); }
    grates.push([x, z]);
  }
  // steel posts and rails
  for (let i = 0; i < 6; i++) {
    const [x, z] = hmAt(i);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box(x + u[0] * a * half + v[0] * b * half, z + u[1] * a * half + v[1] * b * half, post, post, .06, HM.H, STEEL, { rot: HM.yaw, metal: true });
    for (const y of rails) {
      k.box(x + u[0] * half, z + u[1] * half, post * .9, HM.W, y - .1, y + .1, STEEL, { rot: HM.yaw, metal: true });
      k.box(x - u[0] * half, z - u[1] * half, post * .9, HM.W, y - .1, y + .1, STEEL, { rot: HM.yaw, metal: true });
      k.box(x + v[0] * half, z + v[1] * half, HM.W, post * .9, y - .1, y + .1, STEEL, { rot: HM.yaw, metal: true });
      k.box(x - v[0] * half, z - v[1] * half, HM.W, post * .9, y - .1, y + .1, STEEL, { rot: HM.yaw, metal: true });
    }
    k.box(x, z, HM.W + .1, HM.W + .1, HM.H, HM.H + .06, STEEL, { rot: HM.yaw, metal: true });
  }
  // the glass: one merged mesh of etched panels (22 a tower, the base row open along the path), lit from within at night
  const pos = [], uv = [], nor = [], idx = [], pane = (a, b, y0, y1, n) => {
    const i = pos.length / 3; pos.push(a[0], y0 + GR, a[1], b[0], y0 + GR, b[1], b[0], y1 + GR, b[1], a[0], y1 + GR, a[1]);
    for (let q = 0; q < 4; q++) nor.push(n[0], 0, n[1]); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  const gi = half - post / 2 - .01;
  for (let i = 0; i < 6; i++) {
    const [x, z] = hmAt(i), C = (a, b) => [x + u[0] * a + v[0] * b, z + u[1] * a + v[1] * b];
    for (let r = 0; r < 6; r++) {
      const y0 = r === 0 ? .06 : rails[r - 1] + .1, y1 = rails[r] - .1 + (r === 5 ? .0 : 0);
      const faces = [[[-gi + post, -gi], [gi - post, -gi], [0, -1]], [[gi - post, gi], [-gi + post, gi], [0, 1]]];     // along the row: the two long sides
      for (const [a, b, n] of faces) pane(C(a[0], a[1]), C(b[0], b[1]), y0, y1, [v[0] * n[1], v[1] * n[1]]);
      if (r > 0) for (const s of [-1, 1]) pane(C(s * gi, -gi + post), C(s * gi, gi - post), y0, y1, [u[0] * s, u[1] * s]);
    }
  }
  if (pos.length) {
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    // clear glass you see the sky and the street through: low opacity, no metal, a sharp reflection; the etched numbers are a second layer
    const glass = new T.MeshStandardMaterial({ color: 0x8fb3ab, transparent: true, opacity: lod < 2 ? .12 : .14, roughness: .1, metalness: 0, side: T.DoubleSide, depthWrite: false, emissive: new T.Color(.3, .7, .6), emissiveIntensity: 0 });
    const m = new T.Mesh(geo, glass); m.name = 'holocaust-glass'; m.renderOrder = 1; m.receiveShadow = false; m.castShadow = false; k.extras.push(m);
    let etched = null;
    if (lod < 2) {
      const t = spare(digits(T, lod === 0 && !k.mobile ? 512 : 256), k.mobile);
      etched = new T.MeshStandardMaterial({ map: t, transparent: true, opacity: .75, roughness: .5, metalness: 0, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, emissive: new T.Color(.45, .85, .72), emissiveMap: t, emissiveIntensity: 0 });
      const e = new T.Mesh(geo, etched); e.name = 'holocaust-numbers'; e.renderOrder = 2; e.receiveShadow = false; e.castShadow = false; k.extras.push(e);
    }
    onTod(`holocaust-glow:${lod}`, cur => { glass.emissiveIntensity = .25 * cur.night; glass.opacity = (lod < 2 ? .12 : .14) + .18 * cur.night; if (etched) { etched.emissiveIntensity = 1.1 * cur.night; etched.opacity = .75 + .2 * cur.night; } });
    for (const [x, z] of grates) uplight(k, `holocaust-up${x}`, x, z, 3.3, 5, [.35, .95, .78]);
  }
  // the black granite block with the one word, at the entrance end of the path
  const e = hmAt(-.9), side = 2.2;
  k.box(e[0] + v[0] * side, e[1] + v[1] * side, 1.9, .9, 0, 1.15, GRANITE_D, { rot: HM.yaw, finish: SURF.GRANITE });
  plate(k, e[0] + v[0] * side, e[1] + v[1] * side, Math.atan2(-u[1], -u[0]) + Math.PI, 1.9, .62, 1.6, .5, ['HOLOCAUST'], { ground: '#26272a', ink: '#e8e6e0', weights: ['bold'] });
  // collision: the posts and the base-row side glass, so the path stays open
  if (world) {
    const rs = [];
    for (let i = 0; i < 6; i++) { const [x, z] = hmAt(i); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) rs.push(rect(x + u[0] * a * half + v[0] * b * half, z + u[1] * a * half + v[1] * b * half, post, post, HM.yaw)); for (const s of [-1, 1]) rs.push(rect(x + v[0] * s * (half - .02), z + v[1] * s * (half - .02), HM.W, .06, HM.yaw)); }
    solid(world, home, 'civic', 'holocaust', rs);
  }
}
const hmOutline = rect(...hmAt(2.5), HM.dz * 5 + 8, 3.2, HM.yaw);

// A patch of red brick plaza under a piece, where the real ground is brick or paving and the map draws grass: an irregular outline,
// a grey granite kerb round it, sitting flush with the pavement. It is a mesh of its own (so the brick has a texture), pulled toward the
// camera in depth, and the lawn blades of lawns.js are trimmed inside it (lawnCuts) so none stand through the brick. No obstacle and no
// random number is involved, so the streetscape that has already run is untouched.
const brickTex = new WeakMap();
function bricks(T) {
  if (brickTex.has(T)) return brickTex.get(T);
  const cv = document.createElement('canvas'); cv.width = 688; cv.height = 702; const c = cv.getContext('2d');   // 1.72 x 1.755 m: 8 bricks of 21.5 cm by 27 courses of 6.5 cm
  c.fillStyle = '#4a2d25'; c.fillRect(0, 0, 688, 702);
  let s = 9127; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let r = 0; r < 27; r++) for (let q = -1; q < 9; q++) {
    const x = q * 86 + (r % 2) * 43, y = r * 26, t = rnd();
    c.fillStyle = `rgb(${Math.round(120 + t * 46)},${Math.round(62 + t * 24)},${Math.round(48 + t * 18)})`; c.fillRect(x + 2, y + 2, 82, 22);
  }
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  brickTex.set(T, t); return t;
}
// a lobed oval: semi-axes a (along rot) and b, the edge swelling and shrinking a little so it reads as a laid patch, not a rug
const oval = (cx, cz, a, b, rot, ph, n = 44) => Array.from({ length: n }, (_, i) => {
  const t = i / n * TAU, w = 1 + .07 * Math.sin(3 * t + ph) + .045 * Math.sin(5 * t + 2 * ph + 1), u = a * Math.cos(t) * w, v = b * Math.sin(t) * w;
  return [cx + u * Math.cos(rot) - v * Math.sin(rot), cz + u * Math.sin(rot) + v * Math.cos(rot)];
});
const rounded = (pts, times = 2) => { for (let n = 0; n < times; n++) pts = pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return [[p[0] * .75 + q[0] * .25, p[1] * .75 + q[1] * .25], [p[0] * .25 + q[0] * .75, p[1] * .25 + q[1] * .75]]; }); return pts; };
const within = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
function pad(k, world, key, home, name, pts) {
  const T = k.T, n = pts.length, KERB = .26;
  const area2 = pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * p[1], 0), sg = area2 > 0 ? 1 : -1;
  const out = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0] + dz / l * KERB * sg, p[1] - dx / l * KERB * sg]; });
  const cx = pts.reduce((s, p) => s + p[0], 0) / n, cz = pts.reduce((s, p) => s + p[1], 0) / n;
  // brick: the polygon triangulated, the texture laid by world position
  const tri = T.ShapeUtils.triangulateShape(pts.map(p => new T.Vector2(p[0] - cx, p[1] - cz)), []);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pts.flatMap(p => [p[0] - cx, 0, p[1] - cz]), 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(pts.flatMap(() => [0, 1, 0]), 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(pts.flatMap(p => [p[0] / 1.72, p[1] / 1.755]), 2));
  g.setIndex(tri.flat());
  const flush = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3000, side: T.DoubleSide };
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: k.lod < 2 ? bricks(T) : null, color: k.lod < 2 ? 0xe6d2c6 : 0x7a4535, roughness: .88, ...flush }));
  m.position.set(cx, GR + .012, cz); m.receiveShadow = true; m.name = 'brick-plaza'; k.extras.push(m);
  // the granite kerb: a flat band round the edge
  const kg = new T.BufferGeometry(), pos = [];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const q of [pts[i], out[i], out[j], pts[i], out[j], pts[j]]) pos.push(q[0] - cx, 0, q[1] - cz); }
  kg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); kg.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  const km = new T.Mesh(kg, new T.MeshStandardMaterial({ color: 0x9a9892, roughness: .8, ...flush, polygonOffsetFactor: -3 }));
  km.position.set(cx, GR + .03, cz); km.receiveShadow = true; km.name = 'brick-kerb'; k.extras.push(km);
  if (world) lawnCuts.set(name + ':' + key, { world, inside: key === home ? (x, z) => within([x, z], out) : (x, z) => within(convert(key, home, x, z), out) });
}
const SHOULDER = (dy, s, slim = 1) => [0, .785 + dy, s * .143 * slim];

// ======================================================================================================
// 2. BENJAMIN FRANKLIN (Richard Saltonstall Greenough, 1856) and JOSIAH QUINCY (Thomas Ball, 1879), forecourt of Old City Hall,
// School Street. Franklin: 8 ft bronze in a frock coat with a fur collar, long hair, tricorn held to his chest, cane in his right hand, on a
// grey granite step and block, a green marble shaft with bronze reliefs (about 3.9 m); Quincy in a long frock coat with a cloak drawn
// across his left arm, on a darker plinth. Both face School Street (south). The Democratic donkey is a mosaic in the paving with two
// bronze footprints (Wikipedia: Old City Hall); no photo of it on Commons, so it is drawn flat.
// ======================================================================================================
const FRK = { x: -223.7, z: 208.9, face: 1.62, H: 2.42 };
const QNC = { x: -206.5, z: 217.8, face: 1.50, H: 2.55 };
const MARBLE = '#a8a690', MARBLE_L = '#bab8a4';

function franklin(k, home, world) {
  const { x, z, face, H } = FRK, lod = k.lod;
  pad(k, world, home, 'civic', 'franklin', oval(x, z, 4.7, 4.4, face, 1));
  blocks(k, x, z, face, [[2.9, 2.9, 0, .45, GRANITE_L], [2.25, 2.25, .45, 1.72, '#9c9a94']]);
  blocks(k, x, z, face, [[1.62, 1.62, 1.72, 1.86, MARBLE], [1.5, 1.5, 1.86, 2.02, MARBLE_L], [1.38, 1.38, 2.02, 3.38, MARBLE], [1.62, 1.62, 3.38, 3.56, MARBLE_L], [1.3, 1.3, 3.56, 3.7, MARBLE], [1.12, .92, 3.7, 3.86, '#3a3d33']], SURF.NONE);
  plate(k, x, z, face, 2.25, 1.0, 1.75, .62, ['BENJAMIN FRANKLIN', 'BORN IN BOSTON 17 JANUARY 1706', 'DIED IN PHILADELPHIA 17 APRIL 1790'], { px: 640 });
  if (lod < 2) for (const s of [0, 1, 2, 3]) {          // bronze reliefs on the shaft
    const a = face + s * Math.PI / 2, fx = Math.cos(a), fz = Math.sin(a);
    k.box(x + fx * .70, z + fz * .70, .06, .96, 2.3, 3.15, BRONZE_L, { rot: a, metal: true });
    if (lod < 1) k.box(x + fx * .715, z + fz * .715, .06, .7, 2.5, 3.0, BRONZE_HI, { rot: a, metal: true });
  }
  figure(k, x, 3.86, z, face, H, {
    coat: 'frock', collar: 'fur', hair: 'long', bulk: 1.08, lean: .008,
    legs: { R: [[.03, .5, .062], [.055, .285, .062], [.05, .045, .066]], L: [[-.01, .5, -.062], [-.005, .285, -.06], [-.02, .045, -.064]] },
    armR: [SHOULDER(0, 1), [.012, .625, .145], [.045, .475, .125]],
    armL: [SHOULDER(0, -1), [.03, .63, -.165], [.115, .655, -.055]], grip: [.9, .35],
    extra: F => {
      F.limb([[.05, .462, .128], [.062, .23, .14], [.072, .0, .152]], [.01, .008, .007], BRONZE_L);        // the cane, held in the right hand
      F.blob([.05, .47, .128], [.02, .02, .02], BRONZE_L);
      F.blob([.14, .67, -.07], [.1, .013, .08], BRONZE_L);                                                     // the tricorn held against the belly
      F.blob([.14, .685, -.07], [.06, .016, .05], BRONZE);
    },
  });
  if (lod === 0) uplight(k, 'franklin', x, z, 3.3, 3.7 + 2.4);
  if (world) solid(world, home, 'civic', 'franklin', [rect(x, z, 2.9, 2.9, face + Math.PI / 2)]);
}

function quincy(k, home, world) {
  const { x, z, face, H } = QNC, lod = k.lod;
  pad(k, world, home, 'civic', 'quincy', oval(x, z, 4.1, 3.9, face, 2));
  blocks(k, x, z, face, [[2.4, 2.4, 0, .4, GRANITE_M], [1.9, 1.9, .4, 1.9, '#74726d'], [2.05, 2.05, 1.9, 2.1, '#7d7b75'], [1.55, 1.55, 2.1, 2.7, '#6e6c67'], [1.0, 1.0, 2.7, 2.82, '#57554f']]);
  plate(k, x, z, face, 1.9, 1.05, 1.5, .6, ['JOSIAH QUINCY', 'MAYOR OF BOSTON', '1823  1828'], { ground: '#84827c', px: 512 });
  figure(k, x, 2.82, z, face, H, {
    coat: 'long', hair: 'short', cloak: -1, lean: .006,
    legs: { R: [[0, .5, .06], [0, .27, .058], [-.01, .04, .06]], L: [[.01, .5, -.06], [.045, .27, -.064], [.07, .045, -.066]] },
    armR: [SHOULDER(0, 1), [0, .63, .145], [.015, .49, .13]],
    armL: [SHOULDER(0, -1), [.03, .66, -.17], [.085, .6, -.12]], grip: [.4, .6],
  });
  if (lod === 0) uplight(k, 'quincy', x, z, 2.6, 2.82 + 2.55);
  if (world) solid(world, home, 'civic', 'quincy', [rect(x, z, 2.4, 2.4, face + Math.PI / 2)]);
}

// the Democratic donkey in the School Street paving, with its two bronze footprints "stand in opposition"
const DNK = { x: -215.0, z: 221.8, rot: 1.62 };
function donkey(k, home, world) {
  pad(k, world, home, 'civic', 'donkey', oval(DNK.x, DNK.z, 3.3, 2.5, DNK.rot, 3));
  inlay(k, DNK.x, DNK.z, DNK.rot, 2.4, 1.7, (c, W, Hh) => {
    c.fillStyle = '#a8a59d'; c.fillRect(0, 0, W, Hh);
    c.fillStyle = '#4b4f58'; c.beginPath(); c.ellipse(W * .5, Hh * .5, W * .26, Hh * .2, 0, 0, TAU); c.fill();
    c.fillRect(W * .66, Hh * .2, W * .08, Hh * .3); c.beginPath(); c.ellipse(W * .72, Hh * .2, W * .07, Hh * .11, -.3, 0, TAU); c.fill();
    for (const lx of [.34, .42, .58, .66]) c.fillRect(W * lx, Hh * .56, W * .03, Hh * .3);
    c.fillStyle = '#3c3f46'; c.fillRect(W * .76, Hh * .02, W * .02, Hh * .14); c.fillRect(W * .7, Hh * .02, W * .02, Hh * .14);
    c.fillStyle = '#6b5a38'; for (const fx of [.34, .52]) c.fillRect(W * fx, Hh * .9, W * .08, Hh * .08);
  }, .06);
}

// ======================================================================================================
// 3. WILLIAM PRESCOTT (William Wetmore Story, 1881), Charlestown, 20 m in front of the Bunker Hill Monument. Photo: a 2.3 m bronze in
// an open frock coat, a slouch hat, his sword held point-down in the right hand and the left hand out; red-pink granite pedestal
// with an inscription panel, on a grey plinth. He faces south. (The Monument itself is in bunkerhill.js.)
// ======================================================================================================
const PRS = { x: -236.4, z: -74.6, face: Math.PI / 2, H: 2.3 };
const PINK = '#b08c80', PINK_D = '#a07d73';
function prescott(k, home, world) {
  const { x, z, face, H } = PRS;
  blocks(k, x, z, face, [[2.7, 2.7, 0, .28, '#5f5f5e'], [2.25, 2.25, .28, .55, PINK_D], [1.85, 1.85, .55, .8, PINK], [1.45, 1.45, .8, 2.3, PINK], [1.7, 1.7, 2.3, 2.45, PINK_D], [1.92, 1.92, 2.45, 2.72, PINK], [1.2, 1.2, 2.72, 2.84, '#4a4f44']]);
  plate(k, x, z, face, 1.45, 1.5, 1.12, .96, ['COLONEL', 'WILLIAM PRESCOTT', 'JUNE 17, 1775'], { ground: '#b3908a', ink: '#6e4f48', px: 512 });
  figure(k, x, 2.84, z, face, H, {
    coat: 'long', hat: 'wide', lean: .01, hair: 'short',
    legs: { R: [[.0, .5, .06], [.0, .285, .058], [.01, .045, .06]], L: [[.0, .5, -.06], [.05, .29, -.064], [.07, .045, -.066]] },
    armR: [SHOULDER(0, 1), [.0, .64, .15], [.045, .52, .118]],
    armL: [SHOULDER(0, -1), [.05, .66, -.27], [.09, .565, -.4]], grip: [1, .1],
    extra: F => { F.limb([[.05, .53, .115], [.02, .26, .13], [-.03, .035, .15]], [.008, .007, .005], BRONZE_L); F.blob([.0, .035, .14], [.05, .014, .05], BRONZE_L); },
  });
  if (k.lod === 0) uplight(k, 'prescott', x, z, 3, 5.1);
  if (world) solid(world, home, 'charlestown', 'prescott', [rect(x, z, 2.7, 2.7, face + Math.PI / 2)]);
}

// ======================================================================================================
// 4. RED AUERBACH (Lloyd Lillie, 1985), Quincy Market: bronze, sitting on a bench with a cigar in his right hand, jacket open, legs crossed.
// Wikipedia puts him on the south side of the walk, at the east end of the market. The only free photo (Commons: back view at night)
// shows the cigar hand and the jacket; the rest follows the museum description (5 ft x 6 ft x 2 ft 3 in, a basketball under the bench).
// ======================================================================================================
const AUE = { x: 216.5, z: -14.4, face: -Math.PI / 2, H: 2.0 };
const SEAT = { R: [[.02, .27, .06], [.27, .28, .064], [.3, .045, .062]], L: [[.02, .27, -.06], [.27, .28, -.064], [.3, .045, -.062]] };
function auerbach(k, home, world) {
  const { x, z, face, H } = AUE, fx = Math.cos(face), fz = Math.sin(face), sx = -fz, sz = fx;
  bench(k, x - sx * .6, z - sz * .6, face, 2.0);
  figure(k, x - fx * .08, .0, z - fz * .08, face, H, {
    hip: .27, coat: 'jacket', hair: 'short', lean: .02, nod: .008, hem: .3,
    // his right leg crossed over the left knee, the left foot on the ground
    legs: { R: [[.02, .27, .06], [.27, .345, -.045], [.37, .14, -.07]], L: [[.02, .27, -.06], [.27, .275, -.075], [.31, .045, -.075]] }, toe: .1,
    armR: [SHOULDER(-.23, 1), [.07, .43, .165], [.17, .55, .065]], armL: [SHOULDER(-.23, -1), [.05, .42, -.18], [.22, .345, -.11]], grip: [.8, .3],
    extra: F => { F.limb([[.2, .555, .045], [.27, .56, .03]], [.009, .009], BRONZE_L); },
  });
  k.cyl(x + sx * .55, z + sz * .55, .12, .12, .0, .24, '#6a3d1f');
  if (world) solid(world, home, 'civic', 'auerbach', [rect(x - sx * .6, z - sz * .6, 2.0, .6, face + Math.PI / 2)]);
}

// ======================================================================================================
// 5. JAMES MICHAEL CURLEY (Lloyd Lillie, 1980), Union Street near Faneuil Hall: two bronzes, one seated on a bench, one standing
// as if giving a speech, a campaign button on his lapel. Placed on the brick plaza at the OSM point; the pair 5 m apart.
// ======================================================================================================
const CUR = { x: -17.6, z: -82.4, face: 0.3 }, CUS = { x: -10.2, z: -77.4, face: Math.PI + .5 };
function curley(k, home, world) {
  pad(k, world, home, 'civic', 'curley', oval(-14.2, -79.5, 7.2, 4.9, .6, 4));          // the round brick plaza the pair sit on, wide enough that no lawn edge is near them
  { const { x, z, face } = CUR, fx = Math.cos(face), fz = Math.sin(face);
    bench(k, x - fx * .02, z - fz * .02, face, 1.9);
    figure(k, x - fz * .45 - fx * .06, 0, z + fx * .45 - fz * .06, face, 1.95, {
      hip: .27, coat: 'jacket', hair: 'short', lean: .015, hem: .3, turn: .25,
      legs: SEAT, armR: [SHOULDER(-.23, 1), [.06, .43, .16], [.24, .33, .1]], armL: [SHOULDER(-.23, -1), [-.02, .44, -.17], [.0, .37, -.16]], grip: [.3, .3] });
    if (world) solid(world, home, 'civic', 'curley-seat', [rect(x, z, 1.9, .6, face + Math.PI / 2)]); }
  { const { x, z, face } = CUS;
    slab(k, x, z, face, .9, .9, 0, .12, GRANITE_M);
    figure(k, x, .12, z, face, 1.9, {
      coat: 'jacket', hair: 'short', lean: .02, turn: -.2,
      legs: { R: [[.0, .5, .06], [.0, .285, .058], [.0, .045, .06]], L: [[.0, .5, -.06], [.05, .29, -.064], [.08, .045, -.066]] },
      armR: [SHOULDER(0, 1), [.1, .7, .21], [.21, .8, .23]], armL: [SHOULDER(0, -1), [.02, .65, -.15], [.03, .55, -.125]], grip: [.1, .5] });
    if (world) solid(world, home, 'civic', 'curley-stand', [rect(x, z, .9, .9, face)]); }
}

// ======================================================================================================
// 6. BOBBY ORR, "The Goal" (Harry Weber, 2010), Portal Park beside TD Garden: Orr in the air after his 1970 Cup winner. The Commons
// photo (Harryweberorr.jpg) shows the body slanting up at about 45 degrees from one skate on a silver splash, right arm up with the stick,
// left glove open, on a tapered black granite plinth with a plaque. Position taken from the shadow in the MassGIS photo.
// ======================================================================================================
const ORR = { x: 227.6, z: 261.6, face: .55, H: 2.3, pitch: .85, roll: .35 };
function orr(k, home, world) {
  const { x, z, face, H } = ORR, lod = k.lod;
  k.cyl(x, z, .85, .6, 0, 1.02, GRANITE_D, { seg: 4, finish: SURF.GRANITE });
  slab(k, x, z, face, 1.7, 1.7, 0, .12, '#3b3c3e');
  plate(k, x, z, face, 1.3, .55, .7, .3, ['THE GOAL'], { ground: '#202123', ink: '#d9d6c6', weights: ['bold'] });
  k.cyl(x, z, .62, .5, 1.02, 1.1, '#c5c9cb', { seg: 14, metal: true });
  for (let i = 0; i < (lod === 0 ? 8 : 4); i++) { const a = i / 8 * TAU, r = .42; k.cyl(x + Math.cos(a) * r, z + Math.sin(a) * r, .07, .0, 1.08, 1.2 + (i % 3) * .06, '#d6dadc', { seg: 5, metal: true }); }
  figure(k, x, 1.1, z, face, H, {
    pitch: ORR.pitch, roll: ORR.roll, pivot: [0, 0], coat: 'jacket', hem: .5, lapels: false, hair: 'short', shoes: 'skate', toe: .05,
    legs: { R: [[0, .5, .06], [.05, .27, .06], [-.01, .05, .06]], L: [[0, .5, -.06], [-.1, .3, -.065], [-.27, .12, -.07]] },
    armR: [SHOULDER(0, 1), [-.02, .93, .25], [-.1, 1.04, .2]], armL: [SHOULDER(0, -1), [.08, .9, -.27], [.18, .99, -.3]], grip: [1, 0],
    extra: F => { F.limb([[-.1, .99, .2], [-.2, 1.25, .18], [-.33, 1.6, .15]], [.008, .007, .006], '#9a9d9a'); F.limb([[-.33, 1.6, .15], [-.4, 1.7, .15], [-.5, 1.74, .15]], [.006, .008, .01], '#9a9d9a'); },
  });
  if (lod === 0) uplight(k, 'orr', x, z, 3.4, 3.6);
  if (world) solid(world, home, 'zakim', 'orr', [rect(x, z, 1.7, 1.7, face)]);
}

// ======================================================================================================
// 7. BOSTON IRISH FAMINE MEMORIAL (Robert Shure, 1998), Washington and School Streets: two bronze groups in the plaza. The starving
// family (gaunt figures, a mother looking up with a raised hand) stands in the round bed; the prosperous family strides past across
// the paving. Both read from the aerial photo's shadows and from the three Commons photos.
// ======================================================================================================
const FAM = { x: -148.4, z: 271.7 }, FAP = { x: -138.0, z: 268.8 };
// the triangular brick plaza between Washington and School Streets (outline read from the MassGIS photo, kept 1 m inside the kerbs)
const FAM_PLAZA = rounded([[-151, 260.5], [-137, 264.2], [-131.5, 267.6], [-132.8, 271], [-137.6, 273.6], [-142.8, 277], [-147, 279.8], [-151.6, 278], [-152.4, 272], [-152.2, 264.5]], 2);
function famine(k, home, world) {
  pad(k, world, home, 'civic', 'famine', FAM_PLAZA);
  const lean = { slim: .74, coat: null, hair: 'short', shoes: 'bare', toe: .3 };
  { const { x, z } = FAM;
    figure(k, x - .5, 0, z - .2, -.9, 1.72, { ...lean, coat: 'long', hem: .3, lapels: false, armR: [SHOULDER(0, 1, .74), [.0, .98, .17], [.01, 1.12, .12]], armL: [SHOULDER(0, -1, .74), [.1, .62, -.2], [.2, .56, -.3]], nod: -.02, grip: [.1, .4] });
    figure(k, x + .75, 0, z + .5, -2.1, 1.15, { ...lean, hip: .3, legs: { R: [[.0, .3, .05], [.17, .06, .055], [-.05, .02, .055]], L: [[.0, .3, -.05], [.16, .05, -.055], [-.06, .02, -.055]] }, lean: .12, armR: [[.05, .63, .12], [.2, .7, .2], [.36, .8, .2]], armL: [[.05, .63, -.12], [.22, .66, -.16], [.38, .76, -.12]], grip: [.2, .2] });
    figure(k, x - .3, 0, z + 1.4, -1.4, .95, { ...lean, armR: [SHOULDER(0, 1, .74), [.1, .83, .2], [.2, .95, .18]], grip: [.1, .3] });
  }
  { const { x, z } = FAP, go = 2.7;
    const step = { R: [[.0, .5, .062], [.11, .27, .06], [.07, .05, .062]], L: [[.0, .5, -.062], [-.07, .28, -.06], [-.17, .05, -.064]] };
    figure(k, x, 0, z, go, 1.82, { coat: 'frock', hair: 'short', hat: 'wide', legs: step, armR: [SHOULDER(0, 1), [.02, .63, .145], [.05, .5, .125]], armL: [SHOULDER(0, -1), [.08, .7, -.2], [.15, .64, -.18]] });
    figure(k, x + .7, 0, z - .35, go, 1.62, { coat: 'long', hair: 'short', legs: step, armR: [SHOULDER(0, 1), [.04, .66, .15], [.08, .6, .125]], armL: [SHOULDER(0, -1), [.0, .63, -.14], [.0, .5, -.125]] });
    figure(k, x + .25, 0, z + 1.0, go, 1.05, { coat: 'frock', hair: 'short', legs: step });
  }
  if (world) solid(world, home, 'civic', 'famine', [rect(FAM.x, FAM.z, 3.2, 3.2, 0), rect(FAP.x + .3, FAP.z + .3, 2.6, 2.6, 0)]);
}

// ======================================================================================================
// 8. CHRISTOPHER COLUMBUS pedestal, Christopher Columbus Park. The marble statue was taken down in June 2020 (Commons photo shows it
// before), so only what still stands is built: the granite pedestal with its inscription, on a cobble apron, four chain posts.
// ======================================================================================================
const COL = { x: 465.62, z: -163.08, y: 1.5, face: .579 };
function columbus(k, home, world) {
  const { x, z, y, face } = COL;
  slab(k, x, z, face, 2.8, 2.4, y, y + .06, '#7b7a74');
  blocks(k, x, z, face, [[2.2, 1.9, .06, .5, GRANITE_L], [1.75, 1.5, .5, 1.12, GRANITE_L], [1.55, 1.3, 1.12, 2.1, '#aeaca5'], [1.7, 1.42, 2.1, 2.25, GRANITE_L], [1.18, 1.0, 2.25, 2.37, '#303030']].map(([w, d, a, b, c]) => [w, d, a + y, b + y, c]));
  plate(k, x, z, face, 1.3, y + 1.6, 1.3, .8, ['ERECTED BY', 'FRIENDS OF CHRISTOPHER', 'COLUMBUS COMMITTEE'], { ground: '#a9a7a0', ink: '#5b5a55', px: 512 });
  const fx = Math.cos(face), fz = Math.sin(face), sx = -fz, sz = fx;
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) k.box(x + sx * a * 1.6 + fx * b * 1.7, z + sz * a * 1.6 + fz * b * 1.7, .36, .36, y, y + 1.2, GRANITE_L, { rot: face, finish: SURF.GRANITE });
  if (world) solid(world, home, 'civic', 'columbus', [rect(x, z, 2.4, 2.1, face)]);
}

// ======================================================================================================
// 9. BILL RUSSELL (Ann Hirsch, unveiled in front of a crowd in 2013), City Hall Plaza. Commons has three photos of it (the two Obama
// pictures and the cropped one): a bronze about 3 m tall in a Celtics jersey (number 6) and shorts, both hands round a ball held at his
// right shoulder, bare arms and legs, head turned to the left, standing on brick with black granite blocks of different heights round
// him, cut with his words. OSM node (42.35963, -71.05767) on the plaza; the aerial shows open brick there.
// ======================================================================================================
const RUS = { x: -67.5, z: 21.0, face: .6, H: 3.0 };
function russell(k, home, world) {
  const { x, z, face, H } = RUS, lod = k.lod, rects = [rect(x, z, 1.7, 1.7, 0)];
  // the granite blocks: [angle from the way he faces (deg), distance, width, depth, height]
  const BL = [[95, 2.6, 1.0, .6, 1.5], [130, 3.0, .9, .6, 1.0], [165, 2.7, 1.2, .6, 1.8], [205, 3.0, 1.0, .6, .6], [240, 2.6, 1.1, .6, 1.3], [275, 3.1, .9, .6, .8], [50, 3.6, 1.0, .6, .5]];
  for (const [a, r, w, d, h] of BL.slice(0, lod ? 4 : BL.length)) {
    const an = face + a * Math.PI / 180, bx = x + Math.cos(an) * r, bz = z + Math.sin(an) * r;
    k.box(bx, bz, w, d, 0, h, GRANITE_D, { rot: an + Math.PI / 2, finish: SURF.GRANITE }); rects.push(rect(bx, bz, w, d, an + Math.PI / 2));
  }
  figure(k, x, 0, z, face, H, {
    tank: true, shorts: .6, bulk: 1.12, hair: 'short', lean: .012, turn: .35, cloth: BRONZE_L, limbK: 1.15, legK: 1.18, toe: .25,
    legs: { R: [[0, .5, .07], [.03, .28, .105], [.0, .045, .115]], L: [[0, .5, -.07], [.02, .28, -.1], [.01, .045, -.12]] },
    armR: [SHOULDER(0, 1), [.0, .6, .185], [.095, .7, .09]], armL: [SHOULDER(0, -1), [.04, .735, -.225], [.11, .795, -.1]], grip: [.9, .9],
    extra: F => { F.ell([.115, .765, .045], [.068, 0, 0], [0, .068, 0], [0, 0, .068], BRONZE_L, { seg: 16 }); },
  });
  if (lod === 0) uplight(k, 'russell', x, z, 3.6, 3.8);
  if (world) solid(world, home, 'civic', 'russell', rects);
}

// ======================================================================================================
// registration
// ======================================================================================================
const hero = (name, home, outline, height, build, extra = {}) => ({ name, home, outline, height, bare: true, open: true, error: [.03, .2, .9], build: (k, h, w) => { build(k, h, w); endBronze(k); }, ...extra });
export const statuesEast = [
  hero('New England Holocaust Memorial', 'civic', [hmOutline], HM.H + .2, holocaust, { error: [.05, .3, 1.2] }),
  hero('Benjamin Franklin statue', 'civic', [rect(FRK.x, FRK.z, 2.9, 2.9, FRK.face)], 6.4, franklin),
  hero('Josiah Quincy statue', 'civic', [rect(QNC.x, QNC.z, 2.4, 2.4, QNC.face)], 5.4, quincy),
  hero('William Prescott statue', 'charlestown', [rect(PRS.x, PRS.z, 2.7, 2.7, 0)], 5.2, prescott),
  hero('Red Auerbach statue', 'civic', [rect(AUE.x, AUE.z, 2.4, 1.2, 0)], 2.2, auerbach),
  hero('James Michael Curley statues', 'civic', [rect((CUR.x + CUS.x) / 2, (CUR.z + CUS.z) / 2, 11, 8, 0)], 3.4, curley),
  hero('Bobby Orr statue', 'zakim', [rect(ORR.x, ORR.z, 1.8, 1.8, 0)], 4.2, orr),
  hero('Boston Irish Famine Memorial', 'civic', [rect((FAM.x + FAP.x) / 2, (FAM.z + FAP.z) / 2, 16, 9, 0)], 3.0, famine),
  hero('Columbus Park pedestal', 'civic', [rect(COL.x, COL.z, 3.2, 3.2, 0)], 4.1, columbus),
  hero('Bill Russell statue', 'civic', [rect(RUS.x, RUS.z, 8, 8, 0)], 3.6, russell),
  hero('Old City Hall donkey mosaic', 'civic', [rect(DNK.x, DNK.z, 2.4, 1.7, DNK.rot)], .2, donkey, { error: [.02, .1, .6] }),
];
