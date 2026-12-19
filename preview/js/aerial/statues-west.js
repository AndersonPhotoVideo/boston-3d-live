// Statues and monuments of the west half of the city: Public Garden, Boston Common, State House lawn, Commonwealth Avenue
// Mall, Copley Square, the Esplanade and Fenway. Positions are the OpenStreetMap nodes (lat, lon) turned into each district's metres;
// sizes and poses come from the photographs listed in _review/statues-west/SOURCES.txt.
//
// Nothing here claims a building (every hero is `bare`) and nothing is solid while the district is being laid out (`open`): the street
// trees, lamps, benches and parked cars come from one random sequence that reacts to every obstacle already in the world, so a statue
// that is solid too early would re-roll them across the whole district. statueObstacles() (called from walk.js after the streetscape
// and props exist) makes the plinths solid and adds the night uplights.
import { SURF, PROFILE, rng, rect, circle, tidy } from './kit.js';
import { MAPS, LAT, LON, convert, within } from './maps.js';
import { addFlood, onTod } from '../night.js';

const G = .15;                                   // pavement level, as in kit.js
const MAT = { metal: true, patina: .55 };       // old bronze: a dark chocolate-brown metal (roughness .36, metalness .6 from the kit) with green-black streaks and worn highlights; stone figures switch both off
const BRONZE = '#5e4630', VERD = '#25332b', WORN = '#a5834f', GRANITE = '#b6b5ae', GRANITE_D = '#9d9c96', GRANITE_L = '#c6c5be';
const tau = Math.PI * 2;
// ---------- tiny vector kit (local statue metres: f forward, y up, s to the left) ----------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// OpenStreetMap lat, lon -> metres in a district's own frame (maps.js turns the shared east/south metres into each district).
export function toDistrict(key, lat, lon) {
  const m = MAPS[key], e = (lon - LON) * 111320 * Math.cos(LAT * Math.PI / 180), s = (LAT - lat) * 110540;
  const c = Math.cos(m.angle), n = Math.sin(m.angle), ee = (e - m.e) / m.k, ss = s - m.s;
  return [c * ee - n * ss, n * ee + c * ss];
}
// Compass heading (0 north, 90 east) of a statue's front -> heading in a district frame, which is turned by the map's angle.
const headingIn = (key, deg) => (deg * Math.PI / 180) + MAPS[key].angle;

// ---------- the pen: draws in statue-local metres, placed in the district ----------
export class Pen {
  constructor(k, x, z, heading, y0 = 0, s = 1) {
    this.k = k; this.x = x; this.z = z; this.y0 = y0; this.S = s; this.h = heading;
    this.d = [Math.sin(heading), -Math.cos(heading)];              // forward
    this.l = [-Math.cos(heading), -Math.sin(heading)];             // left
    this.rot = heading - Math.PI / 2;                              // k.box rotation whose width runs along `forward`
    this.col = new Map();
  }
  P(p) { const S = this.S; return [this.x + (this.d[0] * p[0] + this.l[0] * p[2]) * S, this.y0 + p[1] * S + G, this.z + (this.d[1] * p[0] + this.l[1] * p[2]) * S]; }
  N(n) { return [this.d[0] * n[0] + this.l[0] * n[2], n[1], this.d[1] * n[0] + this.l[1] * n[2]]; }
  C(c) {
    if (Array.isArray(c)) return c;
    if (!this.col.has(c)) { const q = new this.k.T.Color(c); this.col.set(c, [q.r, q.g, q.b]); }
    return this.col.get(c);
  }
  get lod() { return this.k.lod; }
  segs(n) { return Math.max(5, Math.round(n / (1 + .55 * this.k.lod))); }
  // A pen at another place on the same statue (for a part with its own frame): offset in local metres, turned by `turn`.
  at(p, turn = 0, y0 = null) { const w = this.P(p); return new Pen(this.k, w[0], w[2], this.h + turn, y0 ?? (w[1] - G), this.S); }
}
const batchOf = (pen, metal) => pen.k.batches[metal ? 'metal' : 'body'];
// patina: sun-facing surfaces of old bronze are greener, down-facing ones darker; a little noise breaks it up.
let WORNC = [.4, .3, .17];
const hash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
function tint(base, n, p, k, g) {
  if (!k) return base;
  // streaks run down the surface (they depend on x and z, not on height), green-black where rain collects; edges and upward faces are rubbed lighter
  const up = Math.max(0, n[1]), dn = Math.max(0, -n[1]), v = .88 + .24 * hash(Math.round(p[0] * 11), Math.round(p[2] * 11), 3);
  const st = hash(Math.round(p[0] * 6), Math.round(p[2] * 6), 9), green = Math.max(0, (st - .5) / .5) * k * (.65 + .6 * up) + dn * .3;
  const w = WORNC, hi = Math.max(0, hash(Math.round(p[0] * 17), Math.round(p[1] * 17), Math.round(p[2] * 17)) - .55) * 1.1 * (.3 + up) * k;
  const m = (c, i) => (base[i] + (w[i] - base[i]) * hi) * (1 - green) + g[i] * green;
  return [m(0, 0) * v * (1 - dn * .25), m(1, 1) * v * (1 - dn * .25), m(2, 2) * v * (1 - dn * .25)];
}

// Join rings of vertices {p, n} (local) into a smooth skin.
function skin(pen, rings, col, metal, k, wrap = true) {
  WORNC = pen.C(WORN);
  const g = batchOf(pen, metal), c0 = pen.C(col), gr = pen.C(VERD), ids = rings.map((r, i) => r.map((v, j) => {
    const w = pen.P(v.p), n = pen.N(v.n);
    return g.v(w, n, i, j, tint(c0, v.n, v.p, k, gr), 0);
  }));
  for (let i = 0; i < rings.length - 1; i++) {
    const m = rings[i].length;
    for (let j = 0; j < (wrap ? m : m - 1); j++) {
      const j2 = (j + 1) % m, n = pen.N(add(rings[i][j].n, rings[i + 1][j2].n));
      g.tri(ids[i][j], ids[i][j2], ids[i + 1][j2], n); g.tri(ids[i][j], ids[i + 1][j2], ids[i + 1][j], n);
    }
  }
  return ids;
}
// Smooth Catmull-Rom through points, with radii following.
function smooth(P, R, n) {
  if (!n || P.length < 3) return { P, R };
  const q = [], r = [], ext = [P[0], ...P, P[P.length - 1]], er = [R[0], ...R, R[R.length - 1]];
  const rad = (a, b, t) => Array.isArray(a) ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] : a + (b - a) * t;
  for (let i = 1; i < ext.length - 2; i++) for (let j = 0; j < n; j++) {
    const t = j / n, t2 = t * t, t3 = t2 * t;
    q.push([0, 1, 2].map(c => .5 * (2 * ext[i][c] + (-ext[i - 1][c] + ext[i + 1][c]) * t + (2 * ext[i - 1][c] - 5 * ext[i][c] + 4 * ext[i + 1][c] - ext[i + 2][c]) * t2 + (-ext[i - 1][c] + 3 * ext[i][c] - 3 * ext[i + 1][c] + ext[i + 2][c]) * t3)));
    r.push(rad(er[i], er[i + 1], t));
  }
  q.push(P[P.length - 1]); r.push(R[R.length - 1]);
  return { P: q, R: r };
}
// A round or oval tapered tube along a path. R is a radius or [radius along u, radius along w] at every point (u = `ref` pushed
// square to the path, default forward for upright tubes and up for level ones). wave: { amp, n, from } ripples the surface into folds.
export function tube(pen, P, R, col, { seg = 12, metal = MAT.metal, ref = null, wave = null, caps = [true, true], div = 0, patina = MAT.patina } = {}) {
  seg = pen.segs(seg);
  if (typeof R === 'number') R = P.map(() => R);
  ({ P, R } = smooth(P, R, div));
  const m = P.length, rings = [];
  const mean = r => Array.isArray(r) ? (r[0] + r[1]) / 2 : r;
  for (let i = 0; i < m; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(m - 1, i + 1)], d = norm(sub(b, a));
    let rf = ref || (Math.abs(d[1]) > .7 ? [1, 0, 0] : [0, 1, 0]), u = sub(rf, mul(d, dot(rf, d)));
    if (len(u) < .05) u = sub([0, 0, 1], mul(d, d[2]));
    u = norm(u); const w = cross(d, u), r = R[i], ru = Array.isArray(r) ? r[0] : r, rw = Array.isArray(r) ? r[1] : r;
    const sl = (mean(R[Math.min(m - 1, i + 1)]) - mean(R[Math.max(0, i - 1)])) / Math.max(.001, len(sub(b, a)));
    const ring = [];
    for (let j = 0; j < seg; j++) {
      const t = j / seg * tau, ca = Math.cos(t), sa = Math.sin(t), wv = wave ? 1 + wave.amp * Math.cos(wave.n * t + (wave.phase || 0)) * (wave.from === undefined ? 1 : Math.max(0, (i / (m - 1) - wave.from) / (1 - wave.from))) : 1;
      const off = add(mul(u, ru * ca * wv), mul(w, rw * sa * wv)), n0 = norm(add(mul(u, ca / Math.max(.003, ru)), mul(w, sa / Math.max(.003, rw))));
      ring.push({ p: add(P[i], off), n: norm(sub(n0, mul(d, sl))) });
    }
    rings.push(ring);
  }
  skin(pen, rings, col, metal, patina);
  const g = batchOf(pen, metal), c0 = pen.C(col), gr = pen.C(VERD);
  caps.forEach((on, e) => {
    const r0 = mean(R[e ? m - 1 : 0]);
    if (!on || r0 < .012) return;
    const ring = rings[e ? m - 1 : 0], i = e ? m - 1 : 0, d = norm(sub(P[Math.min(m - 1, i + 1)], P[Math.max(0, i - 1)])), n = e ? d : mul(d, -1);
    const c = ring.reduce((s, v) => add(s, v.p), [0, 0, 0]).map(v => v / ring.length), wn = pen.N(n);
    const ci = g.v(pen.P(c), wn, 0, 0, tint(c0, n, c, patina, gr), 0), vi = ring.map(v => g.v(pen.P(v.p), wn, 0, 0, tint(c0, n, v.p, patina, gr), 0));
    for (let j = 0; j < vi.length; j++) g.tri(ci, vi[j], vi[(j + 1) % vi.length], wn);
  });
}
// An ellipsoid: head, hand, fist, bird body, bun. r = radii along f, y, s; rot = [yaw, pitch] turns it about its middle.
export function blob(pen, c, r, col, { rot = [0, 0], seg = 12, rings = 7, metal = MAT.metal, patina = MAT.patina } = {}) {
  seg = pen.segs(seg); rings = Math.max(3, Math.round(rings / (1 + .45 * pen.lod)));
  const cy = Math.cos(rot[0]), sy = Math.sin(rot[0]), cp = Math.cos(rot[1]), sp = Math.sin(rot[1]);
  const turn = v => { const f = v[0] * cy - v[2] * sy, s = v[0] * sy + v[2] * cy; return [f * cp + v[1] * sp, -f * sp + v[1] * cp, s]; };
  const rowsOut = [];
  for (let j = 0; j <= rings; j++) {
    const ph = -Math.PI / 2 + j / rings * Math.PI, cph = Math.cos(ph), sph = Math.sin(ph), ring = [];
    for (let i = 0; i < seg; i++) {
      const t = i / seg * tau, ct = Math.cos(t), st = Math.sin(t);
      const o = [r[0] * cph * ct, r[1] * sph, r[2] * cph * st], n = norm([cph * ct / r[0], sph / r[1], cph * st / r[2]]);
      ring.push({ p: add(c, turn(o)), n: turn(n) });
    }
    rowsOut.push(ring);
  }
  skin(pen, rowsOut, col, metal, patina);
}
// A turned shape (hat crown, urn, fountain bowl): profile [[y, radius], ...] about the upright axis through c.
export function lathe(pen, c, profile, col, o = {}) { tube(pen, profile.map(([y, r]) => [c[0], c[1] + y, c[2]]), profile.map(p => p[1]), col, { seg: 16, ...o }); }
// Two-bone reach: the elbow (or knee) for a limb from A to W with bones l1, l2, bending toward pole.
function reach(A, W, l1, l2, pole) {
  let d = sub(W, A), L = len(d); const mx = (l1 + l2) * .999;
  if (L > mx) { W = add(A, mul(d, mx / L)); L = mx; d = sub(W, A); }
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), dn = norm(d);
  let pv = sub(pole, mul(dn, dot(pole, dn))); if (len(pv) < .01) pv = [0, 0, 1]; pv = norm(pv);
  return { elbow: add(add(A, mul(dn, a)), mul(pv, h)), wrist: W };
}

// ---------- a person ----------
// Human proportions (a head is about 1/7.5 of the height): ankle .045 H, knee .285 H, hip joint .525 H, shoulders .815 H, chin .867 H.
// Poses are given as targets: wrist and ankle positions in statue-local metres, and the elbows and knees are solved.
//   H        height from sole to crown        pelvis [f,y,s]  hip centre (lower it to sit)       lean [f,s]  shoulders over hips
//   turn     shoulders turned (radians)       hand {l,r}      wrist targets (absolute)           foot {l,r}  ankle targets (absolute)
//   pole     {l,r} elbow bend direction       head {yaw,pitch,f}       hat 'tricorn'|'top'|'cap'|'flat'|'hair'|'bun'|'none'
//   coat     {to, k, flare, amp}  skirt of a frock coat or a dress from the waist down to height `to` (fraction of H)
//   cloak    {to, w, k}  a cape hanging behind the shoulders       sleeve, trouser, boot: thickness multipliers
export function figure(pen, F, col = BRONZE) {
  const H = F.H, lod = pen.lod, bulk = F.bulk || 1, sl = F.sleeve || 1, tr = F.trouser || 1.18, seg = lod ? 8 : 12;
  const pel = F.pelvis || [0, .525 * H, 0], lean = F.lean || [0, 0], L = .29 * H;
  const sh = [pel[0] + lean[0], pel[1] + Math.sqrt(Math.max(.01, L * L - lean[0] ** 2 - lean[1] ** 2)), pel[2] + lean[1]];
  const turn = F.turn || 0, sd = [Math.sin(turn), 0, Math.cos(turn)], fw = [Math.cos(turn), 0, -Math.sin(turn)];
  const hd = F.head || {}, neckTop = add(sh, [hd.f ?? .012 * H, .108 * H, hd.s || 0]), headC = add(neckTop, [0, .02 * H, 0]);
  // legs
  const feet = F.foot || {}, legs = {};
  for (const sg of [1, -1]) {
    const hip = [pel[0], pel[1] - .01 * H, pel[2] + sg * .055 * H], ank = (sg > 0 ? feet.l : feet.r) || [pel[0] + .02 * H, .045 * H, sg * .085 * H];
    const { elbow: knee, wrist: an } = reach(hip, ank, .245 * H, .24 * H, [1, 0, sg * .15]);
    legs[sg] = { hip, knee, an };
    tube(pen, [hip, knee, an], [.056 * H * tr, .041 * H * tr, .027 * H * tr], col, { seg, div: lod ? 0 : 2, caps: [false, false] });
    // shoe: a long oval from heel to toe, under the ankle, pitched with the shin
    const sy = F.footYaw ? F.footYaw[sg > 0 ? 0 : 1] : 0, pit = F.footPitch ? F.footPitch[sg > 0 ? 0 : 1] : 0;
    blob(pen, add(an, [Math.cos(sy) * .032 * H, -.021 * H, Math.sin(sy) * .032 * H]), [.078 * H, .027 * H, .033 * H], col, { rot: [sy, pit], seg: 10, rings: 5 });
  }
  // torso: hips, waist, chest, shoulders as stacked ovals along the spine
  const spine = t => lerp(pel, sh, t), TW = (r, s2) => [r * bulk, s2 * bulk];
  const rows = [[-.2, .064, .098], [0, .066, .102], [.3, .058, .09], [.6, .068, .105], [.88, .062, .132], [1.0, .05, .09]];
  tube(pen, rows.map(([t, a, b]) => { const p = spine(t); p[1] += t > .95 ? .012 * H : 0; return p; }), rows.map(([t, a, b]) => TW(a * H * (F.coat ? 1.08 : 1), b * H * (F.coat ? 1.06 : 1))), col, { seg: seg + 2, div: lod ? 0 : 1, ref: [fw[0], 0, fw[2]], caps: [true, true] });
  // neck and head
  tube(pen, [add(sh, [0, .0, 0]), neckTop], [.044 * H, .037 * H], col, { seg: 8, caps: [false, false] });
  const hr = [.058 * H, .068 * H, .048 * H], rot = [hd.yaw || 0, hd.pitch || 0], hv = v => { const cy = Math.cos(rot[0]), sy = Math.sin(rot[0]), cp = Math.cos(rot[1]), sp = Math.sin(rot[1]), f = v[0] * cy - v[2] * sy, s2 = v[0] * sy + v[2] * cy; return [f * cp + v[1] * sp, -f * sp + v[1] * cp, s2]; };
  blob(pen, headC, hr, col, { rot, seg: 12, rings: 8 });
  blob(pen, add(headC, hv([.058 * H, -.008 * H, 0])), [.016 * H, .026 * H, .013 * H], col, { rot, seg: 6, rings: 4 });        // nose
  if (lod < 2) blob(pen, add(headC, hv([.046 * H, -.049 * H, 0])), [.02 * H, .017 * H, .028 * H], col, { rot, seg: 6, rings: 4 });   // chin
  if (lod < 2) {
    blob(pen, add(headC, hv([.014 * H, -.036 * H, 0])), [.046 * H, .036 * H, .044 * H], col, { rot, seg: 8, rings: 4 });             // jaw
    blob(pen, add(headC, hv([.04 * H, .022 * H, 0])), [.022 * H, .012 * H, .046 * H], col, { rot, seg: 8, rings: 3 });              // brow
    for (const sg of [1, -1]) blob(pen, add(headC, hv([-.006 * H, -.004 * H, sg * .057 * H])), [.012 * H, .022 * H, .009 * H], col, { rot, seg: 6, rings: 3 });   // ears
  }
  // coat: lapels in a V down the chest, a collar and cravat, wider shoulders
  if (F.coat && lod < 2) {
    for (const sg of [1, -1]) tube(pen, [add(spine(.99), [.052 * H * bulk, .01 * H, sg * .032 * H]), add(spine(.78), [.07 * H * bulk, 0, sg * .07 * H]), add(spine(.4), [.077 * H * bulk, 0, sg * .018 * H])], [[.01 * H, .02 * H], [.012 * H, .024 * H], [.008 * H, .014 * H]], col, { seg: 6, ref: [1, 0, 0], caps: [true, true] });
    blob(pen, add(sh, [.036 * H, .0, 0]), [.026 * H, .028 * H, .05 * H], col, { seg: 8, rings: 4 });
  }
  // coat skirt / dress
  if (F.coat) {
    const c = F.coat, top = pel[1] + .07 * H, hem = c.to * H, k = c.k || 1, fl = (c.flare || 0) * H, n = 4;
    const P = [], R = [];
    for (let i = 0; i <= n; i++) { const t = i / n, y = top + (hem - top) * t; P.push([pel[0] + (c.back || 0) * H * t * t, y, pel[2]]); R.push([(.08 + .02 * t) * H * k * bulk + fl * t * t, (.114 + .04 * t) * H * k * bulk + fl * t * t]); }
    tube(pen, P, R, col, { seg: lod ? 10 : 18, wave: c.amp ? { amp: c.amp, n: c.n || 7, from: .25, phase: c.phase || 0 } : null, ref: [1, 0, 0], caps: [false, true] });
  }
  if (F.cloak) {
    const c = F.cloak, to = c.to * H, w = (c.w || .17) * H, f0 = sh[0] - .055 * H;
    tube(pen, [[f0, sh[1] + .01 * H, sh[2]], [f0 - .03 * H, sh[1] - .15 * H, sh[2]], [f0 - (c.back || .07) * H, (sh[1] + to) / 2, sh[2]], [f0 - (c.back || .07) * H * 1.3, to, sh[2]]], [[.03 * H, w * .8], [.035 * H, w * 1.0], [.05 * H, w * 1.1], [.06 * H, w * 1.2]], col, { seg: lod ? 10 : 16, div: lod ? 0 : 1, wave: { amp: .06, n: 5, from: .2 }, ref: [1, 0, 0], caps: [false, true] });
  }
  // arms
  const arms = {};
  for (const sg of [1, -1]) {
    const J = add(sh, mul(sd, sg * .135 * H));
    let wr = (sg > 0 ? (F.hand || {}).l : (F.hand || {}).r) || add(J, [.012 * H, -.31 * H, sg * .02 * H]);
    if (typeof wr === 'function') wr = wr(sh, H);
    const pole = (sg > 0 ? (F.pole || {}).l : (F.pole || {}).r) || [-.4, -.1, sg * .9];
    const { elbow, wrist } = reach(J, wr, .17 * H, .145 * H, pole);
    arms[sg] = { J, elbow, wrist };
    blob(pen, J, [.048 * H, .045 * H, .048 * H], col, { seg: 8, rings: 4 });
    tube(pen, [J, elbow, wrist], [.034 * H * sl, .028 * H * sl, .02 * H], col, { seg: seg - 1, div: lod ? 0 : 2, caps: [false, false] });
    // hand: a flat oval continuing the forearm
    const dir = norm(sub(wrist, elbow));
    if (!(F.noHand && F.noHand.includes(sg))) {
      tube(pen, [wrist, add(wrist, mul(dir, .055 * H)), add(wrist, mul(dir, .098 * H))], [[.02 * H, .03 * H], [.02 * H, .034 * H], [.012 * H, .024 * H]], col, { seg: 8, ref: [0, 0, 1] });
      if (lod < 2) blob(pen, add(wrist, add(mul(dir, .03 * H), [0, .008 * H, sg * -.012 * H])), [.016 * H, .014 * H, .012 * H], col, { seg: 6, rings: 3 });   // thumb
    }
  }
  // hat or hair
  const top = add(headC, hv([0, .045 * H, 0]));
  const hat = F.hat || 'none';
  if (hat === 'tricorn') {
    // Washington's cocked hat: a low crown with the brim turned up at the front and back
    lathe(pen, headC, [[.045 * H, .056 * H], [.07 * H, .058 * H], [.1 * H, .06 * H], [.1 * H, 0]], col, { caps: [false, true], seg: 12 });
    blob(pen, add(headC, [0, .05 * H, 0]), [.115 * H, .008 * H, .13 * H], col, { rot: [hd.yaw || 0, 0], seg: 14, rings: 3 });
    blob(pen, add(headC, [.045 * H, .075 * H, 0]), [.012 * H, .045 * H, .1 * H], col, { rot: [hd.yaw || 0, .3], seg: 8, rings: 3 });
    blob(pen, add(headC, [-.05 * H, .08 * H, 0]), [.012 * H, .05 * H, .1 * H], col, { rot: [hd.yaw || 0, -.3], seg: 8, rings: 3 });
  } else if (hat === 'top') {
    lathe(pen, headC, [[.05 * H, .05 * H], [.055 * H, .056 * H], [.1 * H, .055 * H], [.18 * H, .052 * H], [.18 * H, 0]], col, { caps: [false, true] });
    blob(pen, add(headC, [0, .05 * H, 0]), [.09 * H, .006 * H, .09 * H], col, { seg: 14, rings: 3 });
  } else if (hat === 'flat') {
    lathe(pen, headC, [[.05 * H, .055 * H], [.065 * H, .058 * H], [.085 * H, .056 * H], [.085 * H, 0]], col, { caps: [false, true] });
    blob(pen, add(headC, hv([.02 * H, .055 * H, 0])), [.1 * H, .006 * H, .09 * H], col, { seg: 14, rings: 3 });
  } else if (hat === 'cap') {
    blob(pen, add(headC, hv([0, .02 * H, 0])), [.06 * H, .055 * H, .052 * H], col, { rot, seg: 10, rings: 5 });
    blob(pen, add(headC, hv([.06 * H, .028 * H, 0])), [.045 * H, .006 * H, .04 * H], col, { rot, seg: 8, rings: 3 });
  } else if (hat === 'hair' || hat === 'bun') {
    blob(pen, add(headC, hv([-.012 * H, .014 * H, 0])), [.06 * H, .066 * H, .055 * H], col, { rot, seg: 10, rings: 5 });
    if (hat === 'bun') blob(pen, add(headC, hv([-.05 * H, .02 * H, 0])), [.03 * H, .03 * H, .03 * H], col, { rot, seg: 8, rings: 4 });
  }
  return { sh, headC, legs, arms, top, pel };
}

// ---------- a horse ----------
// w = height at the withers. Coordinates are in units of w: f forward, y up, s left. Legs are listed as joint paths.
export function horse(pen, w, col, pose = {}) {
  const lod = pen.lod, W = p => [p[0] * w, p[1] * w, p[2] * w], r = v => v * w, seg = lod ? 9 : 14;
  const pts = (l) => l.map(W);
  // barrel, chest and croup
  tube(pen, pts([[.41, .76, 0], [.3, .75, 0], [.05, .73, 0], [-.2, .77, 0], [-.4, .82, 0]]), [[r(.2), r(.15)], [r(.23), r(.18)], [r(.235), r(.18)], [r(.23), r(.18)], [r(.2), r(.16)]], col, { seg: seg + 2, div: lod ? 0 : 2, ref: [0, 1, 0] });
  blob(pen, W([.34, .77, 0]), [r(.19), r(.22), r(.16)], col, { seg, rings: 6 });
  blob(pen, W([-.36, .82, 0]), [r(.19), r(.2), r(.18)], col, { seg, rings: 6 });
  for (const sg of [1, -1]) { blob(pen, W([-.3, .66, sg * .12]), [r(.17), r(.24), r(.09)], col, { seg, rings: 5 }); blob(pen, W([.3, .68, sg * .1]), [r(.14), r(.2), r(.075)], col, { seg, rings: 5 }); }
  // neck and head
  const hd = pose.head || [[.3, .96, 0], [.46, 1.1, 0], [.58, 1.2, 0]];
  tube(pen, pts(hd), [[r(.22), r(.13)], [r(.15), r(.105)], [r(.11), r(.08)]], col, { seg, div: lod ? 0 : 1, ref: [0, 1, 0] });
  const poll = W(hd[2]), nose = W(pose.nose || [.75, .97, 0]);
  tube(pen, [poll, lerp(poll, nose, .45), nose], [[r(.115), r(.075)], [r(.085), r(.063)], [r(.055), r(.05)]], col, { seg: seg - 2, div: lod ? 0 : 1, ref: [0, 1, 0] });
  if (lod < 2) for (const sg of [1, -1]) tube(pen, [add(poll, [-r(.02), r(.03), sg * r(.04)]), add(poll, [-r(.015), r(.13), sg * r(.05)])], [r(.025), r(.005)], col, { seg: 5, caps: [true, true] });
  // tail
  tube(pen, pts(pose.tail || [[-.42, .8, 0], [-.6, .66, 0], [-.66, .38, 0]]), [[r(.04), r(.035)], [r(.08), r(.055)], [r(.06), r(.03)]], col, { seg: 8, div: lod ? 0 : 1, ref: [0, 1, 0] });
  // legs: [hip/shoulder, knee, ..., hoof]
  const L = pose.legs;
  const radii = [r(.1), r(.065), r(.042), r(.046), r(.056)];
  for (const leg of L) {
    const P = pts(leg), n = P.length;
    tube(pen, P, n === 5 ? radii : [r(.1), r(.065), r(.042), r(.046), r(.056)].slice(0, n), col, { seg: lod ? 7 : 10, div: lod ? 0 : 1, caps: [false, true] });
    const hoof = P[n - 1];
    blob(pen, add(hoof, [r(.01), r(.012), 0]), [r(.045), r(.03), r(.04)], col, { seg: 8, rings: 4 });
  }
}

// ---------- stone ----------
// Boxes, rings and mouldings placed by statue-local metres. Granite is light grey with a cornice, base mouldings and a carved name.
const SG = SURF.GRANITE;
export const MOULD = {
  cap: [[0, -.9], [.22, -.9], [.22, -.74], [.4, -.66], [.4, -.5], [.56, -.38], [.7, -.3], [.7, -.12], [.58, 0], [0, 0]],
  band: [[0, -.2], [.12, -.2], [.16, -.08], [.16, .04], [0, .1]],
  foot: [[0, -.16], [.2, -.16], [.2, -.02], [.12, .06], [0, .1]],
};
const scaled = (pr, s) => pr.map(([a, b]) => [a * s, b * s]);
export function slab(pen, f, s, w, d, y0, y1, col = GRANITE, o = {}) {
  const [x, , z] = pen.P([f, 0, s]); pen.k.box(x, z, w * pen.S, d * pen.S, y0 * pen.S + pen.y0, y1 * pen.S + pen.y0, col, { rot: pen.rot + (o.rot || 0), finish: SG, ...o });
}
// A ring in plan: rectangle (w along the way the statue faces) or stadium (round ends), as district [x, z] points.
export function planRect(pen, f, s, w, d) { const p = pen.P([f, 0, s]); return rect(p[0], p[2], w * pen.S, d * pen.S, pen.rot); }
export function planStadium(pen, L, Wd, n = 8, f0 = 0, s0 = 0) {
  const a = L / 2, r = Wd / 2, pts = [];
  for (let i = 0; i <= n; i++) { const t = -Math.PI / 2 + i / n * Math.PI; pts.push([f0 + a - r + r * Math.cos(t), s0 + r * Math.sin(t)]); }
  for (let i = 0; i <= n; i++) { const t = Math.PI / 2 + i / n * Math.PI; pts.push([f0 - a + r + r * Math.cos(t), s0 + r * Math.sin(t)]); }
  return pts.map(p => { const q = pen.P([p[0], 0, p[1]]); return [q[0], q[2]]; });
}
export function layer(pen, ring, y0, y1, col = GRANITE) {
  const k = pen.k, a = y0 * pen.S + pen.y0, b = y1 * pen.S + pen.y0;
  k.prism(ring, a, b, { blank: true, wall: col, finish: SG }, false);
  k.cap(ring, b + 0, col, SG);
}
export function mould(pen, ring, y, prof, col = GRANITE, scale = 1) { pen.k.sweep(ring, y * pen.S + pen.y0, scaled(prof, scale * pen.S), col, { finish: SG }); }
// Carved lettering on a flat face: centre f, s on the wall, facing out along `out` = +1 (left) or -1 (right) or 0 (front) / 2 (back).
export function carve(pen, f, y, s, w, h, face, lines, { col = '#4d4c47', px = 512, serif = true } = {}) {
  if (pen.lod > 0) return;
  const nrm = face === 'front' ? pen.d : face === 'back' ? [-pen.d[0], -pen.d[1]] : face === 'left' ? pen.l : [-pen.l[0], -pen.l[1]];
  const [x, , z] = pen.P([f, 0, s]);
  pen.k.sign(x + nrm[0] * .012, y * pen.S + pen.y0, z + nrm[1] * .012, w * pen.S, h * pen.S, nrm, (g, W, Hh) => {
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
    const fam = serif ? 'Georgia, "Times New Roman", serif' : 'Arial, sans-serif', n = lines.length;
    lines.forEach(([t, size, bold], i) => { g.font = `${bold ? 'bold ' : ''}${Math.round(Hh * size)}px ${fam}`; g.letterSpacing = Math.round(Hh * size * .12) + 'px'; g.fillText(t, W / 2, Hh * (i + .5) / n, W * .94); });
  }, { glow: 0, px });
}

// ---------- registry ----------
const REG = [];
function hero(o) {
  const [x, z] = toDistrict(o.home, o.lat, o.lon), hd = headingIn(o.home, o.heading), rot = hd - Math.PI / 2;
  const fp = rect(x, z, o.w, o.d, rot);
  const h = {
    name: o.name, home: o.home, anchor: [x, z], outline: [fp], height: o.height, error: o.error || [.05, .3, 1.3], open: true, bare: true,
    build(k) { const pen = new Pen(k, x, z, hd); pen.hc = o.heading; o.build(pen, k.lod); },
  };
  REG.push({ h, home: o.home, x, z, ring: fp, solid: o.solid, lit: o.lit });
  return h;
}
// Called from walk.js once the streetscape and props are laid out: statues become solid, and the big ones get a soft uplight.
export function statueObstacles(world, key) {
  for (const s of REG) {
    const here = s.home === key, p = here ? [s.x, s.z] : convert(s.home, key, s.x, s.z);
    if (!here && !within(MAPS[key], p[0], p[1], -4)) continue;
    if (s.solid !== false) world.addObstacle(tidy(here ? s.ring : s.ring.map(q => convert(s.home, key, q[0], q[1]))));
    if (s.lit) addFlood({ x: p[0], y: s.lit.y ?? 2.5, z: p[1], r: s.lit.r, i: s.lit.i, rgb: [1, .78, .5] });
  }
}
export const STATUES_WEST = REG;

// =====================================================================================================================
// PUBLIC GARDEN
// =====================================================================================================================
// George Washington (Thomas Ball, 1869), at the Arlington Street gate. About 11.6 m in all: granite pedestal about 6.7 m,
// bronze horse and rider about 4.9 m. The horse stands facing west toward Arlington Street, near fore leg lifted; Washington sits
// upright in a cocked hat, reins in his left hand, sabre at his left hip.
const washington = hero({
  name: 'George Washington equestrian statue', home: 'common', lat: 42.35385, lon: -71.07095, heading: 270, w: 9.0, d: 5.6, height: 11.6,
  error: [.08, .4, 1.6], lit: { r: 15, i: 9, y: 4.5 },
  build(p, lod) {
    const k = p.k, w = 3.45;
    // three granite steps, then the base, die and cap of the pedestal (round ends, as in the photographs)
    [[9.0, 5.6], [8.3, 5.0], [7.6, 4.4]].forEach(([a, b], i) => { layer(p, planRect(p, 0, 0, a, b), i * .2, i * .2 + .2, i % 2 ? GRANITE : GRANITE_L); });
    const base = planStadium(p, 6.9, 3.8), die = planStadium(p, 6.2, 3.3), top = planStadium(p, 6.6, 3.6), att = planStadium(p, 6.7, 3.7);
    layer(p, base, .6, 1.95); mould(p, base, 1.95, MOULD.foot, GRANITE_L, 1);
    layer(p, die, 2.0, 4.2, GRANITE);
    if (lod < 2) { mould(p, die, 2.45, MOULD.band, GRANITE_L, 1); mould(p, die, 4.2, MOULD.cap, GRANITE_L, 1.0); }
    layer(p, att, 4.2, 5.2, GRANITE); mould(p, att, 5.2, MOULD.band, GRANITE_L, 1.3);
    layer(p, top, 5.2, 5.85, GRANITE_L);
    if (lod < 2) {
      // raised panel and pilasters on each long side, the name cut in the panel
      for (const sg of [1, -1]) {
        slab(p, 0, sg * 1.66, 3.1, .06, 2.6, 4.0, GRANITE_D);
        for (const f of [-1.9, 1.9]) slab(p, f, sg * 1.67, .5, .1, 2.4, 4.1, GRANITE_L);
        carve(p, 0, 3.35, sg * 1.7, 2.8, .5, sg > 0 ? 'left' : 'right', [['WASHINGTON', .8, true]], { px: 512 });
      }
    }
    // the bronze base plate, then horse and rider
    const y = 5.85;
    k.prism(top, y, y + .15, '#2b2f28', false); k.cap(top, y + .15, '#2b2f28', 0);
    const T = new Pen(k, p.x, p.z, p.h, y + .15);
    horse(T, w, BRONZE, {
      head: [[.28, .94, 0], [.42, 1.12, .0], [.55, 1.26, 0]], nose: [.7, .98, 0], tail: [[-.42, .86, 0], [-.62, .72, 0], [-.7, .42, 0]],
      legs: [
        [[.3, .68, .11], [.58, .54, .12], [.5, .38, .12], [.44, .29, .12], [.43, .23, .12]],             // near fore: lifted and bent, hoof tucked back
        [[.3, .68, -.11], [.35, .33, -.11], [.35, .16, -.11], [.35, .07, -.11], [.35, .0, -.11]],
        [[-.36, .7, .12], [-.24, .48, .13], [-.5, .34, .13], [-.43, .12, .13], [-.43, .0, .13]],
        [[-.36, .7, -.12], [-.28, .46, -.13], [-.58, .36, -.13], [-.53, .12, -.13], [-.54, .0, -.13]],
      ],
    });
    blob(T, [.02 * w, 1.0 * w, 0], [.2 * w, .045 * w, .13 * w], BRONZE, { seg: 10, rings: 4 });                       // saddle
    const H = 1.25 * w, fig = figure(T, {
      H, bulk: 1.12, sleeve: 1.15, trouser: 1.12, pelvis: [0, 1.04 * w, 0], lean: [-.04, 0], hat: 'tricorn', head: { yaw: 0, pitch: -.05 }, coat: { to: .68, k: 1.12, flare: .035 * H, amp: .03, n: 6 },
      foot: { l: [-.05 * w, .6 * w, .27 * w], r: [-.05 * w, .6 * w, -.27 * w] }, footYaw: [0, 0],
      hand: { l: (sh, H) => add(sh, [.13 * H, -.17 * H, .035 * H]), r: (sh, H) => add(sh, [.12 * H, -.21 * H, -.04 * H]) }, pole: { l: [-.3, -.5, 1], r: [-.3, -.5, -1] },
    });
    // reins from the hands to the bit, and the sabre
    if (lod < 2) {
      tube(T, [add(fig.arms[1].wrist, [.04, 0, 0]), [.55 * w, 1.12 * w, .1], [.7 * w, .97 * w, .06]], .022, BRONZE, { seg: 5, caps: [false, true] });
      tube(T, [[-.1, 1.0 * w + .1, .5], [-.5, .76 * w, .66], [-1.4, .57 * w, .74]], [.05, .04, .03], BRONZE, { seg: 6 });
    }
  },
});


// ---------- extrusion: a flat convex outline in the (s, y) plane (left-right, up), given depth from f0 to f1 ----------
export function extrude(pen, prof, f0, f1, col, { finish = SG, metal = false } = {}) {
  const k = pen.k, P = (f, p) => pen.P([f, p[1], p[0]]), N = a => pen.N(a), n = prof.length;
  const area = prof.reduce((a2, p, i) => { const q = prof[(i + 1) % n]; return a2 + p[0] * q[1] - q[0] * p[1]; }, 0);
  const ord = area > 0 ? prof : [...prof].reverse();       // counter-clockwise in (s, y)
  k.poly(ord.map(p => P(f1, p)), col, finish, N([1, 0, 0]), metal);
  k.poly(ord.map(p => P(f0, p)), col, finish, N([-1, 0, 0]), metal);
  for (let i = 0; i < n; i++) {
    const a = ord[i], b = ord[(i + 1) % n], ds = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(ds, dy) || 1;
    k.poly([P(f0, a), P(f1, a), P(f1, b), P(f0, b)], col, finish, N([0, -ds / l, dy / l]), metal);
  }
}
const arched = (s0, s1, y0, y1, rise, n = 10) => {
  const pts = [[s0, y0], [s1, y0], [s1, y1]];
  for (let i = 1; i < n; i++) { const t = i / n, s2 = s1 + (s0 - s1) * t; pts.push([s2, y1 + rise * Math.sin(t * Math.PI) ** .8]); }
  pts.push([s0, y1]); return pts;
};


// Make Way for Ducklings (Nancy Schon, 1987): Mrs. Mallard and her eight ducklings in single file on the path, set in cobblestones.
// Every bird is an egg-shaped body, a breast, a lifted tail, an S-curved neck, a head and a flat bill, in smooth bronze.
function duck(p, col) {
  const lod = p.lod, old = MAT.patina; MAT.patina = .3;
  blob(p, [-.02, .42, 0], [.47, .27, .26], col, { rot: [0, .1], seg: 14, rings: 8 });                                  // body: the egg
  blob(p, [.27, .5, 0], [.24, .25, .2], col, { rot: [0, .35], seg: 10, rings: 6 });                                    // breast
  tube(p, [[-.34, .5, 0], [-.54, .58, 0], [-.66, .7, 0]], [[.1, .13], [.07, .1], [.02, .04]], col, { seg: 8, ref: [0, 1, 0], caps: [false, true] });   // tail
  tube(p, [[.4, .6, 0], [.52, .78, 0], [.47, .95, 0], [.53, 1.07, 0]], [.1, .075, .066, .062], col, { seg: 9, div: lod ? 0 : 1, caps: [false, false] });    // neck
  blob(p, [.57, 1.13, 0], [.115, .09, .085], col, { seg: 10, rings: 6 });                                              // head
  blob(p, [.71, 1.09, 0], [.13, .03, .058], col, { rot: [0, -.15], seg: 8, rings: 3 });                                // bill
  if (lod < 2) for (const sg of [1, -1]) blob(p, [-.06, .5, sg * .22], [.34, .15, .06], col, { rot: [0, -.04], seg: 8, rings: 4 });   // folded wings
  MAT.patina = old;
}
const ORIGIN = [42.3555154, -71.0697604];
const DUCKS = [[42.355496, -71.0697772], [42.3555, -71.069768], [42.3555059, -71.0697596], [42.3555118, -71.0697528], [42.3555165, -71.0697471], [42.3555231, -71.0697432], [42.3555307, -71.0697378], [42.3555354, -71.0697347], [42.3555409, -71.0697328]];
const ducklings = hero({
  name: 'Make Way for Ducklings', home: 'common', lat: ORIGIN[0], lon: ORIGIN[1], heading: 216, w: 7.4, d: 2.6, height: 1.2, error: [.02, .12, .5], solid: false,
  build(p, lod) {
    const k = p.k, hc = p.hc * Math.PI / 180, ef = Math.sin(hc), nf = Math.cos(hc), cl = Math.cos(ORIGIN[0] * Math.PI / 180);
    const off = ([lat, lon]) => { const e = (lon - ORIGIN[1]) * 111320 * cl, n = (lat - ORIGIN[0]) * 110540; return [e * ef + n * nf, -e * nf + n * ef]; };   // [f, s]; left = (-nf, ef)
    const pts = DUCKS.map(off);
    const mid = [(pts[0][0] + pts[8][0]) / 2, (pts[0][1] + pts[8][1]) / 2], ang = Math.atan2(pts[8][1] - pts[0][1], pts[8][0] - pts[0][0]), ca = Math.cos(ang), sa = Math.sin(ang);
    // a patch of granite cobblestones under the line: a dark bed, then rows of setts of slightly different grey and height
    const L = 7.0, Wd = 1.9, [bx0, , bz0] = p.P([mid[0], 0, mid[1]]);
    k.box(bx0, bz0, L, Wd, 0, .07, '#4a4640', { rot: p.rot + ang, finish: SURF.GRANITE });
    if (lod < 2) {
      const cell = lod ? .45 : .22, rows = Math.round(Wd / cell), cols = Math.round(L / cell);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const a = (c + .5 + (r % 2) * .5) * cell - L / 2, b = (r + .5) * cell - Wd / 2; if (Math.abs(a) > L / 2 - cell * .3) continue;
        const h = hash(c, r, 5), g = .26 + .16 * hash(c, r, 11);
        const f = mid[0] + a * ca - b * sa, s2 = mid[1] + a * sa + b * ca, [x, , z] = p.P([f, 0, s2]);
        k.box(x, z, cell * .95, cell * .85, 0, .08 + .03 * h, '#' + [g, g * .97, g * .91].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''), { rot: p.rot + ang + (h - .5) * .2, finish: SURF.GRANITE });
      }
    }
    if (lod > 1) return;
    pts.forEach(([f, s2], i) => {
      const sc = i ? .36 - .019 * (i - 1) : .82;                                              // Mrs. Mallard about a metre tall, the ducklings smaller down the line
      const q = new Pen(k, ...(([x, , z]) => [x, z])(p.P([f, 0, s2])), p.h + (i ? .1 * Math.sin(i * 1.9) : 0), .06, sc);
      if (i === 0 || lod < 1 || i % 2 === 1) duck(q, BRONZE);
    });
  },
});

// =====================================================================================================================
// SHAW MEMORIAL
// =====================================================================================================================
// Robert Gould Shaw and Fifty-Fourth Regiment Memorial (Augustus Saint-Gaudens, 1897; frame by Charles McKim), on Beacon Street facing
// the State House. A white marble frame (two Ionic pilasters, an arched top, a cornice) around a bronze high relief 0.55 m deep: the
// regiment marching to the right in three ranks, Colonel Shaw on horseback in front of them, and an angel floating above.
// The relief is real geometry (figures, horse, rifles, wings), so it catches the light and throws shadows on its back plate.
const MARBLE = '#e8e4db', MARBLE_D = '#d5d0c5';
function marcher(T, H, lod, o = {}) {      // a soldier in profile, walking toward +s (T is already turned to face that way), rifle on the shoulder
  const f = figure(T, {
    H, bulk: 1.0, hat: 'cap', coat: { to: .4, k: .95, amp: .01 }, head: { pitch: -.02 }, lean: [.03 * H, 0],
    foot: { l: [.2 * H, .045 * H, .09 * H], r: [-.17 * H, .09 * H, -.09 * H] },
    hand: { l: arm(.1, -.27, .05), r: arm(.04, -.08, -.1) }, pole: { l: [-.3, -.4, 1], r: [-.3, -.2, -1] }, ...o,
  });
  tube(T, [[-.13 * H, .52 * H, -.12 * H], [.0, .84 * H, -.12 * H], [.16 * H, 1.16 * H, -.12 * H]], [.012 * H, .012 * H, .009 * H], BRONZE, { seg: 6, caps: [true, true] });   // rifle
  if (lod < 2) blob(T, [-.1 * H, .7 * H, 0], [.06 * H, .07 * H, .1 * H], BRONZE, { seg: 8, rings: 4 });                                                                // knapsack
  return f;
}
function angel(T, lod) {                    // the Angel of Victory, flying to the right with a wreath and an arm outstretched
  tube(T, [[-.5, .1, 0], [0, .2, 0], [.45, .25, 0]], [[.2, .28], [.17, .23], [.1, .14]], BRONZE, { seg: 12, div: 1, ref: [0, 1, 0], wave: { amp: .1, n: 5, from: .1 }, caps: [false, true] });
  tube(T, [[-.5, .1, 0], [-1.0, -.05, .05], [-1.6, -.3, .1]], [[.18, .24], [.14, .2], [.03, .06]], BRONZE, { seg: 10, ref: [0, 1, 0], wave: { amp: .25, n: 4, from: 0 }, caps: [false, true] });   // trailing drapery
  blob(T, [.62, .34, 0], [.12, .13, .11], BRONZE, { seg: 10, rings: 6 });
  tube(T, [[.35, .3, -.12], [.75, .5, -.2], [1.15, .62, -.18]], [.06, .045, .035], BRONZE, { seg: 6, caps: [false, true] });
  tube(T, [[1.1, .6, -.18], [1.18, .7, -.18], [1.28, .66, -.18]], [.12, .12, .1], BRONZE, { seg: 10, caps: [false, false] });   // wreath
  if (lod < 2) for (const sg of [1, -1]) blob(T, [-.15, .6, sg * .08], [.2, .5, .04], BRONZE, { rot: [sg * .15, .5], seg: 8, rings: 5 });   // wings
}
const shaw = hero({
  name: 'Robert Gould Shaw and 54th Regiment Memorial', home: 'common', lat: 42.3574806, lon: -71.0635011, heading: 355, w: 5.2, d: 6.4, height: 5.8,
  error: [.08, .4, 1.6], lit: { r: 12, i: 8, y: 3 },
  build(p, lod) {
    const k = p.k;
    slab(p, 1.45, 0, 1.2, 7.0, 0, .18, GRANITE_L); slab(p, .9, 0, 1.4, 6.4, .18, .4, GRANITE);
    layer(p, planRect(p, 0, 0, 1.6, 6.0), .4, 1.3, MARBLE_D);
    if (lod < 2) mould(p, planRect(p, 0, 0, 1.6, 6.0), 1.3, MOULD.band, MARBLE, 1.3);
    const w2 = 2.75;
    extrude(p, arched(-w2, w2, 1.35, 4.95, .55), -.55, -.22, MARBLE);
    for (const sg of [1, -1]) {
      slab(p, .05, sg * 2.38, .85, .95, 1.35, 4.75, MARBLE);                                  // pilasters
      if (lod < 2) { slab(p, .05, sg * 2.38, 1.02, 1.12, 4.75, 5.0, MARBLE_D); slab(p, .08, sg * 2.38, .95, 1.05, 1.35, 1.6, MARBLE_D); }
    }
    extrude(p, arched(-w2 - .2, w2 + .2, 4.92, 5.2, .6), -.6, .62, MARBLE_D);                   // cornice
    // the bronze relief: a dark back plate, then the figures in front of it
    bx(p, -.19, 0, .06, 3.8, 1.4, 5.0, '#2c2118');
    const y0 = 1.62;
    if (lod < 2) {
      const rank = (f, H, ss, tag) => ss.forEach((s, i) => marcher(p.at([f, y0, s], -Math.PI / 2), H, lod, { hat: i % 3 === 1 ? 'flat' : 'cap' }));
      if (lod < 1) rank(-.04, 2.3, [-1.75, -1.25, -.75], 'back');
      rank(.08, 2.5, [-1.5, -1.0], 'mid'); rank(.2, 2.65, [-1.25, -.7], 'front');
      marcher(p.at([.1, y0, 1.85], -Math.PI / 2), 2.4, lod);
      // Colonel Shaw on his horse, walking to the right in front of the ranks
      const T = p.at([.3, y0, .55], -Math.PI / 2), w = 1.62;
      horse(T, w, BRONZE, HORSE_WALK(w)); rider(T, w);
      angel(p.at([.25, 4.15, .3], -Math.PI / 2), lod);
    } else {
      bx(p, .1, .2, .3, 3.3, 1.6, 4.1, BRONZE);
    }
    carve(p, 1.52, .8, 0, 4.6, .45, 'front', [['ROBERT GOULD SHAW', .8, true]], { px: 512 });
    carve(p, -.56, 3.1, 0, 3.6, 2.6, 'back', [['TO THE FIFTY FOURTH REGIMENT', .12], ['OF MASSACHUSETTS INFANTRY', .12], ['THE WHITE OFFICERS', .1, true], ['TAKING LIFE AND HONOR IN THEIR HANDS', .08], ['THE BLACK RANK AND FILE', .1, true], ['VOLUNTEERED WHEN DISASTER CLOUDED THE UNION CAUSE', .08]], { px: 768 });
    layer(p, planRect(p, -1.35, 0, 1.2, 5.6), 0, .5, GRANITE);                                 // behind: the low granite bench
  },
});

// =====================================================================================================================
// HELPERS FOR THE SMALLER MONUMENTS
// =====================================================================================================================
const stone = fn => { const m = { ...MAT }; MAT.metal = false; MAT.patina = 0; try { return fn(); } finally { Object.assign(MAT, m); } };
const bx = (p, f, s, fw, sw, y0, y1, col, o = {}) => slab(p, f, s, fw, sw, y0, y1, col, { finish: 0, ...o });
const ringAt = (p, f, s, r, n = 20) => { const q = p.P([f, 0, s]); return circle(q[0], q[2], r * p.S, n); };
// A granite pedestal: steps, a base course, the die with its cap, and the name cut into the front. Returns the height of the top.
function pedestal(p, lod, o) {
  const { fw, sw, h, steps = 0, name, name2, cap = .32, base = .4, col = GRANITE, dark } = o, step = .15;
  let y = 0;
  for (let i = 0; i < steps; i++) { const g = (steps - i) * .34; layer(p, planRect(p, 0, 0, fw + .3 + g * 2, sw + .3 + g * 2), y, y + step, i % 2 ? GRANITE : GRANITE_L); y += step; }
  const b0 = planRect(p, 0, 0, fw + .3, sw + .3);
  layer(p, b0, y, y + base, dark ? '#55565a' : GRANITE_L);
  if (lod < 2) mould(p, b0, y + base, MOULD.foot, dark ? '#55565a' : GRANITE_L, .5);
  layer(p, planRect(p, 0, 0, fw, sw), y + base, y + h - cap, dark || col);
  const c0 = planRect(p, 0, 0, fw + .22, sw + .22);
  layer(p, c0, y + h - cap, y + h, dark ? '#55565a' : GRANITE_L);
  if (lod < 2) mould(p, planRect(p, 0, 0, fw, sw), y + h - cap, MOULD.cap, dark ? '#55565a' : GRANITE_L, .36);
  if (name) carve(p, fw / 2, y + (base + h - cap) / 2 + .05, 0, sw * .82, Math.min(.6, (h - base - cap) * .5), 'front', name2 ? [[name, .55, true], [name2, .3]] : [[name, .7, true]], { px: 512, col: dark ? '#d2d0c8' : '#4d4c47' });
  return y + h;
}
// A hero for a figure (or group) on a pedestal; `draw(T, lod, p, top)` puts the bronze on the pen T standing on the pedestal top.
function stand(o) {
  const ped = o.ped || { fw: 1.4, sw: 1.4, h: 1.2 }, g = (ped.steps || 0) * .34 + .3, rise = o.rise || 3;
  return hero({
    name: o.name, home: o.home || 'common', lat: o.lat, lon: o.lon, heading: o.heading, w: (o.fw || ped.fw) + g * 2, d: (o.sw || ped.sw) + g * 2, height: o.height || ped.h + rise,
    error: o.error || [.04, .25, 1.0], lit: o.lit, solid: o.solid,
    build(p, lod) { const top = ped.h ? pedestal(p, lod, { ...ped, name: o.label ?? ped.name }) : 0; o.draw(p.at([0, top, 0]), lod, p, top); },
  });
}
const sit = (H, o = {}) => ({     // a seated person: hips low, knees forward, hands in the lap
  H, pelvis: [-.02 * H, .26 * H, 0], lean: [.02 * H, 0], foot: { l: [.3 * H, .045 * H, .09 * H], r: [.3 * H, .045 * H, -.09 * H] },
  hand: { l: (sh, h) => add(sh, [.2 * h, -.24 * h, .06 * h]), r: (sh, h) => add(sh, [.2 * h, -.24 * h, -.06 * h]) }, pole: { l: [-.3, -.4, 1], r: [-.3, -.4, -1] }, ...o,
});
const chair = (T, H, col = BRONZE) => {
  bx(T, -.02 * H, 0, .3 * H, .34 * H, .17 * H, .22 * H, col);                              // seat
  bx(T, -.15 * H, 0, .04 * H, .34 * H, .17 * H, .78 * H, col);                            // back
  for (const sg of [1, -1]) bx(T, 0, sg * .17 * H, .26 * H, .03 * H, .22 * H, .42 * H, col);   // arms
  for (const sg of [1, -1]) for (const f of [-.12, .08]) bx(T, f * H, sg * .15 * H, .03 * H, .03 * H, 0, .17 * H, col);
};

// =====================================================================================================================
// SOLDIERS AND SAILORS MONUMENT (Martin Milmore, 1877), Flagstaff Hill, Boston Common
// =====================================================================================================================
// A square granite base with four bronze figures at the corners, a round column (about 38 m to the top) and, on its capital,
// the bronze Genius of America holding a wreath and a sword.
const soldiers = hero({
  name: 'Soldiers and Sailors Monument', home: 'common', lat: 42.3554667, lon: -71.0664122, heading: 0, w: 14, d: 14, height: 38.5,
  error: [.2, 1.2, 5], lit: { r: 24, i: 10, y: 9 },
  build(p, lod) {
    const k = p.k;
    [14.0, 12.6, 11.2, 9.8].forEach((a, i) => layer(p, planRect(p, 0, 0, a, a), i * .22, i * .22 + .22, i % 2 ? GRANITE : GRANITE_L));
    const b = planRect(p, 0, 0, 8.6, 8.6), d = planRect(p, 0, 0, 6.4, 6.4);
    layer(p, b, .88, 3.6, GRANITE); if (lod < 2) { mould(p, b, .88 + 0, MOULD.foot, GRANITE_L, 1); mould(p, b, 3.6, MOULD.cap, GRANITE_L, .8); }
    layer(p, d, 3.6, 8.4, GRANITE_L); if (lod < 2) mould(p, d, 8.4, MOULD.cap, GRANITE_L, .8);
    // four bronze figures on the corners of the base (soldier, sailor, and two more), and a bronze relief panel on each side of the die
    if (lod < 2) {
      [[1, 1, .8, 'soldier'], [1, -1, -.8, 'sailor'], [-1, 1, 2.35, 'sailor'], [-1, -1, -2.35, 'soldier']].forEach(([sf, ss, tn, kind]) => {
        bx(p, sf * 3.7, ss * 3.7, 1.7, 1.7, 3.6, 4.1, GRANITE_L, { finish: SG });
        const q = p.at([sf * 3.7, 4.1, ss * 3.7], tn);
        figure(q, { H: 2.7, bulk: 1.12, hat: kind === 'soldier' ? 'cap' : 'flat', coat: { to: kind === 'soldier' ? .36 : .5, k: 1.05, amp: .02 }, hand: { l: arm(.08, -.3, .08), r: arm(.07, -.2, -.1) } });
        if (kind === 'soldier') tube(q, [[.2, 0, -.3], [.2, 2.1, -.3]], .04, BRONZE, { seg: 6 });
      });
      [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((tn, i) => {
        const q = p.at([0, 0, 0], tn);
        bx(q, 3.22, 0, .12, 4.0, 4.4, 7.4, '#2c2118');
        if (lod < 1) for (const [s2, h] of [[-.9, 1.9], [.9, 2.1]]) figure(q.at([3.36, 4.75, s2]), { H: h, bulk: 1.05, hat: i % 2 ? 'flat' : 'cap', coat: { to: .4, k: .95, amp: .01 }, hand: { l: arm(.08, -.28, .06), r: arm(.05, -.22, -.08) } });
        else bx(q, 3.3, 0, .1, 2.4, 4.8, 7.0, BRONZE);
      });
    }
    // the column: a tapering round shaft with rope bands and a flared capital
    const T = p.at([0, 8.4, 0]);
    const prof = [[0, 1.85], [.4, 1.75], [.9, 1.66], [1.1, 1.66], [1.3, 1.6], [20, 1.32], [21.5, 1.27], [22.4, 1.22], [22.7, 1.3], [23.0, 1.18], [24.6, 1.72], [25.4, 1.85], [25.7, 1.6]];
    tube(T, prof.map(([y]) => [0, y, 0]), prof.map(p2 => p2[1]), '#efeee8', { seg: 24, metal: false, patina: 0, caps: [false, true] });
    if (lod < 2) for (const y of [1.2, 11, 22.7]) tube(T, [[0, y - .08, 0], [0, y + .08, 0]], [y < 5 ? 1.7 : y < 15 ? 1.5 : 1.3, y < 5 ? 1.7 : y < 15 ? 1.5 : 1.3], GRANITE_D, { seg: 22, metal: false, patina: 0, caps: [false, false] });
    // Genius of America, a draped standing figure with a wreath raised in the right hand
    const top = p.at([0, 8.4 + 25.7, 0], .7);
    stone(() => { });
    figure(top, { H: 4.6, bulk: 1.05, hat: 'hair', coat: { to: .03, k: 1.2, flare: .1, amp: .05, n: 7 }, hand: { l: (sh, H) => add(sh, [.1 * H, -.2 * H, .1 * H]), r: (sh, H) => add(sh, [.04 * H, .3 * H, -.14 * H]) }, pole: { r: [0, 1, -.4] }, head: { pitch: .08 } });
  },
});
function stand_figure(T, H, lod) { figure(T, { H, bulk: 1.1, hat: 'cap', coat: { to: .4, k: 1.05, amp: .02 }, hand: { l: (sh, h) => add(sh, [.06 * h, -.3 * h, .06 * h]), r: (sh, h) => add(sh, [.05 * h, -.28 * h, -.06 * h]) } }); }

// =====================================================================================================================
// BREWER FOUNTAIN (1868), Park Street end of the Common
// =====================================================================================================================
const brewer = hero({
  name: 'Brewer Fountain', home: 'common', lat: 42.3562, lon: -71.0631, heading: 0, w: 8, d: 8, height: 6.2, error: [.05, .3, 1.2],
  build(p, lod) {
    const k = p.k, r = ringAt;
    layer(p, r(p, 0, 0, 4.1, 28), 0, .34, GRANITE_L); layer(p, r(p, 0, 0, 3.8, 28), .34, .62, GRANITE);
    // a water surface inside the lowest basin, dark and flat
    k.cap(r(p, 0, 0, 3.5, 28), .6 * p.S + p.y0, '#3d5560', 0);
    const T = p.at([0, .6, 0]);
    const lathePts = [[0, 1.1], [.3, 1.0], [1.2, .6], [1.6, .55], [1.9, .8], [2.3, .75], [2.6, .45], [2.9, .38], [3.1, .45], [3.2, .8], [3.3, .55], [3.4, .0]];
    tube(T, [[0, 0, 0], [0, 1.2, 0]], [.75, .55], BRONZE, { seg: 16, caps: [false, false] });                        // pedestal under the lower bowl
    tube(T, [[0, 1.2, 0], [0, 1.45, 0], [0, 1.8, 0], [0, 2.0, 0], [0, 2.1, 0]], [.8, 1.7, 2.2, 2.15, .7], BRONZE, { seg: 22, caps: [false, true], div: 1 });  // lower bowl
    tube(T, [[0, 2.1, 0], [0, 3.0, 0], [0, 4.0, 0], [0, 4.6, 0]], [.6, .38, .34, .5], BRONZE, { seg: 14, caps: [false, false], div: 1 });    // stem
    tube(T, [[0, 4.4, 0], [0, 4.55, 0], [0, 4.8, 0], [0, 5.0, 0], [0, 5.05, 0]], [.45, 1.0, 1.55, 1.5, .5], BRONZE, { seg: 20, caps: [false, true], div: 1 });  // upper bowl
    tube(T, [[0, 4.95, 0], [0, 5.5, 0], [0, 5.9, 0]], [.28, .2, .12], BRONZE, { seg: 10, caps: [true, true] });
    // three reclining river gods on the base and three children on the stem
    if (lod < 2) for (let i = 0; i < 3; i++) {
      const a = i / 3 * tau, q = T.at([Math.cos(a) * 1.55, 1.4, Math.sin(a) * 1.55], -a + Math.PI / 2);
      figure(q, { H: 1.3, bulk: 1.1, pelvis: [0, .2 * 1.3, 0], lean: [.1, 0], foot: { l: [.55, .06, .14], r: [.5, .06, -.14] }, hand: { l: (sh, H) => add(sh, [.2 * H, -.2 * H, .1 * H]), r: (sh, H) => add(sh, [.2 * H, -.2 * H, -.1 * H]) }, hat: 'hair' });
    }
    if (lod < 1) for (let i = 0; i < 3; i++) { const a = i / 3 * tau + .5; figure(T.at([Math.cos(a) * .42, 3.25, Math.sin(a) * .42], -a), { H: .85, bulk: 1.2, hat: 'hair' }); }
  },
});


// =====================================================================================================================
// STATE HOUSE LAWN
// =====================================================================================================================
const coatFig = (H, o = {}) => ({ H, bulk: 1.08, hat: 'hair', coat: { to: .3, k: 1.1, amp: .025 }, ...o });
const arm = (a, b, c) => (sh, H) => add(sh, [a * H, b * H, c * H]);
const SH = 'common';
// Daniel Webster (Hiram Powers, 1859): standing in a frock coat, left hand holding the fasces.
const webster = stand({ name: 'Daniel Webster', lat: 42.35796, lon: -71.06349, heading: 180, ped: { fw: 1.5, sw: 1.5, h: 2.4, steps: 1, name: 'WEBSTER' },
  draw(T) { figure(T, coatFig(2.7, { hand: { l: arm(.08, -.22, .1), r: arm(.05, -.3, -.07) }, head: { pitch: .03 } })); if (T.lod < 2) tube(T, [[.2, 0, .45], [.2, 1.7, .45]], .07, BRONZE, { seg: 8 }); } });
// Horace Mann (Emma Stebbins, 1865): a long robe, a book at the hip.
const mann = stand({ name: 'Horace Mann', lat: 42.35792, lon: -71.06376, heading: 180, ped: { fw: 1.5, sw: 1.5, h: 2.2, steps: 1, name: 'HORACE MANN' },
  draw(T) { figure(T, coatFig(2.6, { coat: { to: .03, k: 1.06, flare: .02, amp: .05, n: 6 }, hand: { l: arm(.12, -.18, .1), r: arm(.04, -.3, -.08) } })); } });
// Anne Hutchinson with her daughter (Cyrus Dallin, 1922): in a long dress and shawl on a low base.
const hutchinson = stand({ name: 'Anne Hutchinson', lat: 42.35784, lon: -71.06435, heading: 180, ped: { fw: 1.8, sw: 1.2, h: .9, name: 'ANNE HUTCHINSON' }, rise: 2.5,
  draw(T) {
    figure(T.at([0, 0, .2]), coatFig(2.15, { hat: 'bun', coat: { to: .02, k: 1.18, flare: .06, amp: .05, n: 6 }, cloak: { to: .25, w: .16 }, hand: { l: arm(.08, -.28, .1), r: arm(.1, -.25, -.1) } }));
    figure(T.at([.05, 0, -.45]), coatFig(1.1, { hat: 'hair', coat: { to: .03, k: 1.15, amp: .03 } }));
  } });
// Mary Dyer (Sylvia Shaw Judson, 1959): a seated Quaker woman in plain dress and bonnet.
const dyer = stand({ name: 'Mary Dyer', lat: 42.35805, lon: -71.06290, heading: 180, ped: { fw: 1.5, sw: 2.4, h: 1.6, name: 'MARY DYER', name2: 'QUAKER' }, rise: 1.9,
  draw(T) { chair(T, 1.9); figure(T, sit(1.9, { hat: 'bun', coat: { to: .2, k: 1.12, flare: .03, amp: .03, n: 6 }, bulk: 1.05 })); } });
// Joseph Hooker (Daniel Chester French and Edward Clark Potter, 1903): an equestrian statue on a long granite pedestal.
const HORSE_WALK = w => ({
  head: [[.28, .94, 0], [.42, 1.12, 0], [.55, 1.26, 0]], nose: [.7, .98, 0], tail: [[-.42, .86, 0], [-.62, .72, 0], [-.7, .42, 0]],
  legs: [
    [[.3, .68, .11], [.58, .54, .12], [.5, .38, .12], [.44, .29, .12], [.43, .23, .12]],
    [[.3, .68, -.11], [.35, .33, -.11], [.35, .16, -.11], [.35, .07, -.11], [.35, .0, -.11]],
    [[-.36, .7, .12], [-.24, .48, .13], [-.5, .34, .13], [-.43, .12, .13], [-.43, .0, .13]],
    [[-.36, .7, -.12], [-.28, .46, -.13], [-.58, .36, -.13], [-.53, .12, -.13], [-.54, .0, -.13]],
  ],
});
function rider(T, w, o = {}) {
  blob(T, [.02 * w, 1.0 * w, 0], [.2 * w, .045 * w, .13 * w], BRONZE, { seg: 10, rings: 4 });
  const H = 1.25 * w;
  return figure(T, { H, bulk: 1.12, sleeve: 1.15, trouser: 1.12, pelvis: [0, 1.04 * w, 0], lean: [-.04, 0], hat: 'flat', head: { pitch: -.05 }, coat: { to: .68, k: 1.12, flare: .035 * H, amp: .03, n: 6 },
    foot: { l: [-.05 * w, .6 * w, .27 * w], r: [-.05 * w, .6 * w, -.27 * w] }, footYaw: [0, 0], hand: { l: arm(.13, -.17, .035), r: arm(.12, -.21, -.04) }, pole: { l: [-.3, -.5, 1], r: [-.3, -.5, -1] }, ...o });
}
const hooker = stand({ name: 'Joseph Hooker equestrian statue', lat: 42.35800, lon: -71.06314, heading: 180, ped: { fw: 5.4, sw: 2.6, h: 3.0, steps: 2, name: 'HOOKER' }, rise: 4.6, fw: 5.4, sw: 2.6, error: [.06, .35, 1.4],
  draw(T, lod) { const w = 2.6; horse(T, w, BRONZE, HORSE_WALK(w)); rider(T, w); } });
// John F. Kennedy (Isabel McIlvain, 1990): standing, left hand in his coat pocket, on a low base.
const jfk = stand({ name: 'John F. Kennedy', lat: 42.35797, lon: -71.06412, heading: 270, ped: { fw: 1.6, sw: 1.6, h: .5 }, rise: 2.6,
  draw(T) { figure(T, coatFig(2.55, { coat: { to: .47, k: .98, amp: .01 }, hand: { l: arm(.1, -.3, .09), r: arm(.07, -.26, -.1) }, head: { pitch: -.02 } })); } });

// =====================================================================================================================
// COMMONWEALTH AVENUE MALL
// =====================================================================================================================
const CA = 'backbay';
// Alexander Hamilton (William Rimmer, 1865): granite, frock coat, one hand holding a scroll.
const hamilton = stand({ name: 'Alexander Hamilton', home: CA, lat: 42.35345, lon: -71.07244, heading: 196, ped: { fw: 1.8, sw: 1.8, h: 3.0, steps: 2, name: 'HAMILTON' }, rise: 3, lit: { r: 11, i: 7, y: 4.6 },
  draw(T) { stone(() => figure(T, coatFig(2.8, { hand: { l: arm(.08, -.26, .1), r: arm(.2, -.13, -.14) }, head: { yaw: .15 } }), '#8f8b80')); } });
// General John Glover (Martin Milmore, 1875): bronze, cocked hat, cloak, a hand on the sword.
const glover = stand({ name: 'John Glover', home: CA, lat: 42.35283, lon: -71.07472, heading: 196, ped: { fw: 1.5, sw: 1.5, h: 2.8, steps: 1, name: 'JOHN GLOVER' }, rise: 3,
  draw(T) { figure(T, coatFig(2.9, { hat: 'tricorn', cloak: { to: .2, w: .18 }, hand: { l: arm(.1, -.27, .1), r: arm(.12, -.2, -.1) }, head: { yaw: -.1 } })); } });
// Patrick Collins (Henry Hudson Kitson, 1908): a tall granite shaft with a bronze bust, two allegorical women at its foot.
const collins = stand({ name: 'Patrick Collins', home: CA, lat: 42.35226, lon: -71.07685, heading: 196, ped: { fw: 1.7, sw: 1.7, h: 5.8, steps: 2, name: 'PATRICK ANDREW COLLINS' }, rise: 1.4,
  draw(T, lod, p) {
    blob(T, [0, .5, 0], [.28, .38, .46], BRONZE, { seg: 12, rings: 6 }); blob(T, [.02, 1.0, 0], [.2, .27, .2], BRONZE, { seg: 12, rings: 6 });
    if (lod < 2) for (const sg of [1, -1]) figure(p.at([.05, .3, sg * 1.5], sg * .4), coatFig(2.2, { hat: 'hair', coat: { to: .03, k: 1.15, flare: .05, amp: .05, n: 6 }, hand: { l: arm(.1, -.28, .1), r: arm(.1, -.26, -.1) } }));
  } });
// William Lloyd Garrison (Olin Warner, 1886): seated in an armchair.
const garrison = stand({ name: 'William Lloyd Garrison', home: CA, lat: 42.35166, lon: -71.07906, heading: 196, ped: { fw: 1.8, sw: 2.8, h: 1.5, steps: 2, name: 'WILLIAM LLOYD GARRISON' }, rise: 2.2,
  draw(T) { chair(T, 2.1); figure(T, sit(2.1, { hat: 'hair', coat: { to: .3, k: 1.05, amp: .01 }, bulk: 1.05 })); } });
// Samuel Eliot Morison (Penelope Jencks, 1982): seated on a boulder, in a windcheater.
const morison = stand({ name: 'Samuel Eliot Morison', home: CA, lat: 42.35118, lon: -71.08083, heading: 196, ped: { h: 0 }, fw: 3.6, sw: 3.6, height: 3.8,
  draw(T) {
    stone(() => {
      blob(T, [0, 1.0, 0], [1.5, 1.2, .95], '#a99c84', { seg: 9, rings: 6, rot: [.5, .25] }); blob(T, [.3, 1.5, .1], [.9, .8, .7], '#b3a68d', { seg: 8, rings: 5, rot: [1.1, -.3] });
      blob(T, [-.4, .8, .5], [.9, .7, .6], '#9f9279', { seg: 8, rings: 5, rot: [-.4, .5] }); blob(T, [.9, .35, .7], [.65, .4, .45], '#a89c86', { seg: 7, rings: 4, rot: [.8, 0] });
      blob(T, [-.9, .3, -.9], [.6, .35, .4], '#a39880', { seg: 7, rings: 4, rot: [.2, .3] }); blob(T, [.5, .25, -1.1], [.5, .25, .4], '#b4a890', { seg: 7, rings: 4, rot: [1.4, 0] });
    });
    figure(T.at([-.1, 1.95, 0]), { H: 1.95, bulk: 1.05, hat: 'cap', pelvis: [0, .26 * 1.95, 0], lean: [.04, 0], foot: { l: [.38, -.6, .12], r: [.25, -.9, -.12] }, hand: { l: arm(.2, -.22, .06), r: arm(.12, -.3, -.1) } });
  } });
// Domingo Sarmiento (Anne Whitney, 1973)
const sarmiento = stand({ name: 'Domingo Sarmiento', home: CA, lat: 42.35001, lon: -71.08520, heading: 196, ped: { fw: 1.7, sw: 1.7, h: 1.9, steps: 1, name: 'SARMIENTO' }, rise: 3,
  draw(T) { figure(T, coatFig(2.8, { coat: { to: .4, k: 1.05, amp: .03 }, hand: { l: arm(.0, -.3, .05), r: arm(-.05, -.25, -.12) }, bulk: 1.12, head: { pitch: .05 } })); } });
// Leif Erikson (Anne Whitney, 1887): a bronze figure shading his eyes, on a red granite pedestal with ship prows, over a round basin.
const leif = stand({ name: 'Leif Erikson', home: CA, lat: 42.34903, lon: -71.09137, heading: 286, ped: { fw: 2.3, sw: 2.3, h: 3.7, steps: 1, name: 'LEIF ERIKSON', col: '#9c6a5c' }, rise: 3.4, fw: 7, sw: 7, lit: { r: 12, i: 7, y: 5 },
  draw(T, lod, p) {
    if (lod < 2) { layer(p, ringAt(p, 0, 0, 3.6, 24), 0, .5, GRANITE); layer(p, ringAt(p, 0, 0, 3.1, 24), .5, .62, '#4c6a72'); }
    figure(T, { H: 3.2, bulk: 1.08, hat: 'cap', coat: { to: .6, k: 1.0, amp: .02 }, head: { pitch: .06, yaw: .1 }, hand: { l: arm(.06, -.3, .1), r: arm(.16, .12, -.1) }, pole: { r: [0, 1, -.5] }, cloak: { to: .5, w: .17 } });
  } });
// Boston Women's Memorial (Meredith Bergmann, 2003): Phillis Wheatley, Lucy Stone and Abigail Adams, each on a low plinth.
const women = hero({
  name: "Boston Women's Memorial", home: CA, lat: 42.35050, lon: -71.08336, heading: 196, w: 3.2, d: 10.5, height: 2.6, error: [.05, .3, 1.2],
  build(p, lod) {
    for (const [s, kind] of [[3.4, 'wheatley'], [0, 'stone'], [-3.4, 'adams']]) {
      const q = p.at([0, 0, s]); layer(q, planRect(q, 0, 0, 2.2, 2.2), 0, .55, GRANITE); mould(q, planRect(q, 0, 0, 2.2, 2.2), .55, MOULD.cap, GRANITE_L, .3);
      const T = q.at([0, .55, 0]);
      if (kind === 'wheatley') { chair(T, 1.6); bx(T, .55, 0, .5, .8, .5, .62, BRONZE); bx(T, .55, .3, .06, .06, 0, .5, BRONZE); bx(T, .55, -.3, .06, .06, 0, .5, BRONZE); figure(T, sit(1.6, { hat: 'bun', coat: { to: .15, k: 1.1, amp: .03 }, hand: { l: arm(.34, -.2, .06), r: arm(.34, -.18, -.06) } })); }
      else if (kind === 'stone') figure(T, coatFig(1.7, { hat: 'bun', coat: { to: .03, k: 1.15, flare: .04, amp: .04, n: 6 }, hand: { l: arm(.12, -.25, .1), r: arm(.18, -.12, -.1) } }));
      else { bx(T, 0, 0, .7, 1.2, 0, .45, GRANITE_D, { finish: SG }); figure(T.at([0, .45, 0]), sit(1.55, { hat: 'bun', coat: { to: .05, k: 1.15, flare: .03, amp: .04, n: 6 } })); }
    }
  },
});

// =====================================================================================================================
// COPLEY SQUARE
// =====================================================================================================================
const BK = 'backbay';
// Phillips Brooks (Augustus Saint-Gaudens, 1910): the preacher, one arm raised, with a hooded Christ behind him, in a columned niche.
const brooks = hero({
  name: 'Phillips Brooks statue', home: BK, lat: 42.35016, lon: -71.07557, heading: 345, w: 4.6, d: 4.2, height: 6.8, error: [.05, .3, 1.2],
  build(p, lod) {
    const top = pedestal(p, lod, { fw: 2.0, sw: 2.8, h: 1.7, steps: 2, name: 'PHILLIPS BROOKS', name2: 'PREACHER OF THE WORD OF GOD', col: '#d1cfc8' });
    extrude(p, arched(-1.9, 1.9, top, top + 3.9, .9), -.75, -.45, '#d1cfc8');
    for (const sg of [1, -1]) { stone(() => { tube(p.at([0, top, sg * 1.55]), [[0, 0, 0], [0, 4.0, 0]], .22, '#e4e2db', { seg: 14, caps: [false, false] }); }); bx(p, 0, sg * 1.55, .62, .62, top + 3.9, top + 4.15, '#e4e2db', { finish: SG }); bx(p, 0, sg * 1.55, .55, .55, top, top + .12, '#e4e2db', { finish: SG }); }
    extrude(p, arched(-1.95, 1.95, top + 4.15, top + 4.4, .85), -.85, .35, '#d9d7d0');
    bx(p, -.5, 0, .1, .12, top + 5.3, top + 7.4, BRONZE); bx(p, -.5, 0, .1, 1.1, top + 6.4, top + 6.55, BRONZE);
    const T = p.at([0, top, 0]);
    figure(T.at([.3, 0, -.25]), coatFig(2.55, { hat: 'hair', coat: { to: .05, k: 1.15, flare: .05, amp: .05, n: 6 }, cloak: { to: .1, w: .2 }, hand: { l: arm(.18, -.1, .1), r: arm(.08, .22, -.22) }, pole: { r: [0, 1, -.4] } }));
    figure(T.at([-.15, 0, .55]), coatFig(2.7, { hat: 'hair', coat: { to: .02, k: 1.35, flare: .1, amp: .07, n: 7 }, cloak: { to: .03, w: .22, back: .1 }, hand: { l: arm(.1, -.28, .1), r: arm(.1, .15, -.12) } }));
  },
});
// John Singleton Copley (Lewis Cohen, 2004): the painter with brush and palette, on a black granite plinth.
const copley = stand({ name: 'John Singleton Copley', home: BK, lat: 42.35003, lon: -71.07643, heading: 20, ped: { fw: 1.5, sw: 1.5, h: 1.4, dark: '#454649', name: 'JOHN SINGLETON COPLEY', name2: '1738 - 1815' }, rise: 2.4,
  draw(T) { figure(T, coatFig(2.2, { hat: 'hair', coat: { to: .42, k: 1.05, amp: .02 }, hand: { l: arm(.2, -.15, .12), r: arm(.16, -.05, -.1) } })); blob(T, [.38, 1.2, .24], [.03, .17, .12], BRONZE, { seg: 8, rings: 4 }); } });
// The Tortoise and the Hare (Nancy Schon, 1996)
const tortoise = hero({
  name: 'Tortoise and the Hare', home: BK, lat: 42.35022, lon: -71.07581, heading: 100, w: 4.5, d: 2.4, height: 1.6, error: [.04, .25, 1.0],
  build(p, lod) {
    const t = p.at([.8, .08, .5], .3);
    blob(t, [0, .45, 0], [.7, .42, .55], BRONZE, { seg: 14, rings: 8 }); blob(t, [0, .15, 0], [.75, .12, .6], BRONZE, { seg: 12, rings: 4 });
    tube(t, [[.55, .35, 0], [.95, .6, 0], [1.15, .7, 0]], [.2, .15, .13], BRONZE, { seg: 8 }); blob(t, [1.22, .72, 0], [.22, .17, .15], BRONZE, { seg: 8, rings: 4 });
    for (const [f, s] of [[.45, .45], [.45, -.45], [-.45, .45], [-.45, -.45]]) blob(t, [f, .12, s], [.22, .12, .12], BRONZE, { seg: 6, rings: 3 });
    const h = p.at([-1.0, .05, -.7], -.5);
    blob(h, [0, .42, 0], [.8, .38, .4], BRONZE, { seg: 12, rings: 7 }); blob(h, [.85, .55, 0], [.3, .27, .24], BRONZE, { seg: 10, rings: 5 }); blob(h, [1.1, .5, 0], [.2, .13, .12], BRONZE, { seg: 8, rings: 4 });
    for (const sg of [1, -1]) tube(h, [[.85, .75, sg * .1], [.6, 1.15, sg * .2], [.3, 1.45, sg * .3]], [.07, .06, .02], BRONZE, { seg: 6, caps: [true, true] });
    for (const sg of [1, -1]) { blob(h, [-.55, .2, sg * .28], [.42, .17, .15], BRONZE, { seg: 8, rings: 4 }); blob(h, [.5, .1, sg * .3], [.35, .1, .09], BRONZE, { seg: 8, rings: 4 }); }
  },
});

// =====================================================================================================================
// ESPLANADE, BOYLSTON/CHARLES, FENWAY
// =====================================================================================================================
// Edgar Allan Poe "Poe Returning to Boston" (Stefanie Rocknak, 2014): striding forward, coat and cloak streaming out behind him, a suitcase
// in one hand and a raven beside him. On a low base at Edgar Allan Poe Square.
function raven(T, c, yaw = 0, sc = 1) {
  const R = (v) => v * sc, P = (f, y, s) => [c[0] + R(f), c[1] + R(y), c[2] + R(s)];
  blob(T, P(0, 0, 0), [R(.3), R(.13), R(.12)], BRONZE, { rot: [yaw, .15], seg: 10, rings: 6 });                    // body
  blob(T, P(.32, .1, 0), [R(.1), R(.09), R(.085)], BRONZE, { rot: [yaw, 0], seg: 8, rings: 5 });                  // head
  blob(T, P(.46, .08, 0), [R(.1), R(.03), R(.035)], BRONZE, { rot: [yaw, -.2], seg: 6, rings: 3 });               // beak
  blob(T, P(-.38, .0, 0), [R(.22), R(.025), R(.1)], BRONZE, { rot: [yaw, -.1], seg: 8, rings: 3 });               // tail
  for (const sg of [1, -1]) blob(T, P(-.04, .1, sg * R(.5) / sc), [R(.2), R(.025), R(.5)], BRONZE, { rot: [yaw, 0], seg: 10, rings: 3 });   // spread wings
}
const poe = hero({
  name: 'Poe Returning to Boston', home: BK, lat: 42.3523362, lon: -71.0672502, heading: 90, w: 2.8, d: 2.4, height: 2.5, error: [.03, .2, .9],
  build(p, lod) {
    layer(p, planRect(p, 0, 0, 2.8, 2.0), 0, .25, GRANITE);
    const q = p.at([0, .25, 0]), H = 2.1;
    const f = figure(q, {
      H, bulk: 1.1, hat: 'hair', pelvis: [.1, .525 * H, 0], lean: [.2, 0], head: { pitch: .06, yaw: -.1 },
      foot: { l: [.55, .045 * H, .12], r: [-.42, .2 * H, -.1] }, footPitch: [0, -.5],
      coat: { to: .3, k: 1.0, back: -.45, flare: .02 * H, amp: .1, n: 5, phase: .5 }, cloak: { to: .12, w: .26, back: .25 },
      hand: { l: arm(.2, -.2, .12), r: arm(-.12, -.3, -.13) }, pole: { l: [-.3, -.3, 1], r: [-.3, -.4, -1] },
    });
    const wr = f.arms[-1].wrist; bx(q, wr[0], wr[2] - .06, .5, .15, wr[1] - .38, wr[1] + .08, BRONZE);   // suitcase
    if (lod < 2) { bx(q, wr[0], wr[2] - .06, .52, .17, wr[1] - .26, wr[1] - .22, '#2c2118'); raven(q, [.05, 1.55, .95], .3, .9); }
  },
});
// Arthur Fiedler Memorial (Ralph Helmick, 2012): a giant head in profile built from layered aluminium slabs, each cut to the face outline.
function slabS(pen, outline, s0, s1, col) {
  const g = batchOf(pen, true), c = pen.C(col), n = outline.length;
  const cen = outline.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]);
  const area = outline.reduce((a, q, i) => { const r = outline[(i + 1) % n]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), sg = area > 0 ? 1 : -1;
  const V = (f, y, s, nn) => g.v(pen.P([f, y, s]), pen.N(nn), 0, 0, c, 0);
  for (const [ns, s] of [[1, s1], [-1, s0]]) {
    const ci = V(cen[0], cen[1], s, [0, 0, ns]), ids = outline.map(q => V(q[0], q[1], s, [0, 0, ns]));
    for (let i = 0; i < n; i++) g.tri(ci, ids[i], ids[(i + 1) % n], pen.N([0, 0, ns]));
  }
  for (let i = 0; i < n; i++) {
    const a = outline[i], b = outline[(i + 1) % n], nn = [(b[1] - a[1]) * sg, -(b[0] - a[0]) * sg, 0], l = Math.hypot(nn[0], nn[1]) || 1, nl = [nn[0] / l, nn[1] / l, 0];
    const i0 = V(a[0], a[1], s0, nl), i1 = V(b[0], b[1], s0, nl), i2 = V(b[0], b[1], s1, nl), i3 = V(a[0], a[1], s1, nl), wn = pen.N(nl);
    g.tri(i0, i1, i2, wn); g.tri(i0, i2, i3, wn);
  }
}
const FACE = [[-.7, 0], [-.75, .9], [-1.0, 1.5], [-1.05, 2.2], [-.9, 2.9], [-.45, 3.35], [.15, 3.45], [.6, 3.25], [.75, 3.0], [.82, 2.75], [.72, 2.55], [.82, 2.35], [1.0, 2.05], [1.55, 1.75], [1.05, 1.6], [1.1, 1.42], [.98, 1.32], [1.08, 1.15], [.95, .95], [1.0, .7], [.7, .5], [.3, .45], [.35, 0]];
const fiedler = hero({
  name: 'Arthur Fiedler Memorial', home: BK, lat: 42.3565005, lon: -71.0754454, heading: 20, w: 3.6, d: 5.0, height: 3.8, error: [.04, .25, 1.0],
  build(p, lod) {
    layer(p, planRect(p, 0, 0, 3.4, 4.8), 0, .3, GRANITE);
    const T = p.at([0, .3, 0]), n = lod ? 6 : 10, cx = 0, cy = 1.75, th = 1.9 / n * .6;
    for (let i = 0; i < n; i++) {
      const s = ((i + .5) / n - .5) * 2 * .95, c = Math.sqrt(Math.max(.1, 1 - (s / 1.08) ** 2)), j = (i % 2 ? .05 : -.03), up = (i % 3 - 1) * .03;
      const prof = FACE.map(([f, y]) => [cx + (f - cx) * c + j, cy + (y - cy) * (.55 + .45 * c) + up]);
      slabS(T, prof, s - th / 2, s + th / 2, i % 2 ? '#a9b0b6' : '#8f979d');
    }
  },
});
// Ted Williams (Fenway Park, Gate B): the batter with a young fan.
const williams = hero({
  name: 'Ted Williams statue', home: 'fenway', lat: 42.34606, lon: -71.09604, heading: 330, w: 2.8, d: 2.4, height: 2.5, error: [.03, .2, .9],
  build(p, lod) {
    layer(p, planRect(p, 0, 0, 2.8, 2.2), 0, .22, GRANITE);
    const q = p.at([0, .22, 0]), H = 2.15;
    const f = figure(q, { H, bulk: 1.12, hat: 'cap', coat: { to: .35, k: 1.04, amp: .01 }, hand: { l: arm(.16, -.12, .08), r: arm(.2, -.04, -.1) }, head: { pitch: -.03 } });
    tube(q, [f.arms[-1].wrist, add(f.arms[-1].wrist, [.2, 1.0, .1])], [.04, .035], BRONZE, { seg: 8 });
    figure(q.at([.15, 0, -.7]), { H: 1.1, bulk: 1.1, hat: 'cap', coat: { to: .4, k: 1.0, amp: .01 }, hand: { l: arm(.02, -.3, .05), r: arm(.12, -.12, -.1) } });
  },
});

export const statuesWest = [washington, ducklings, shaw, soldiers, brewer, webster, mann, hutchinson, dyer, hooker, jfk, hamilton, glover, collins, garrison, morison, sarmiento, leif, women, brooks, copley, tortoise, poe, fiedler, williams];
