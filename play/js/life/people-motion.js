// How a body moves: where the feet stand, and from them the pose of 19 bones, worked out each frame.
//
// A foot that is down stays exactly where it was put: the walk is built up from the footprints (step), the hips ride
// over them, and the legs are solved to reach (pose). So feet cannot slide, whatever the speed or the turn.
//
// Body space: x right, y up, z back (forward is -z), origin on the ground under the hips. Metres and radians.
// A pose is 19 bones x 8 floats: a turn away from the rest pose (quaternion) and the offset that goes with it:
//   point' = offset + turn * point
export const BONES = ['pelvis', 'spine', 'chest', 'neck', 'head', 'uarmL', 'farmL', 'handL', 'uarmR', 'farmR', 'handR', 'thighL', 'shinL', 'footL', 'toeL', 'thighR', 'shinR', 'footR', 'toeR'];
export const POSE = BONES.length * 8;
const PELVIS = 0, SPINE = 1, CHEST = 2, NECK = 3, HEAD = 4, ARM = [5, 8], LEG = [11, 15], TAU = Math.PI * 2;
const { sin, cos, sqrt, min, max, abs, hypot } = Math;
const mix = (a, b, t) => a + (b - a) * t, sat = t => t < 0 ? 0 : t > 1 ? 1 : t, smooth = t => (t = sat(t), t * t * (3 - 2 * t));

// ---------- small vector kit: everything in flat arrays, nothing allocated ----------
const Q = new Float64Array(BONES.length * 4), P = new Float64Array(BONES.length * 3), q1 = new Float64Array(4), q2 = new Float64Array(4), v1 = new Float64Array(3), v2 = new Float64Array(3);
function mul(o, i, ax, ay, az, aw, bx, by, bz, bw) {
  o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx;
  o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
function turn(o, i, x, y, z) {                 // yaw (y), then pitch (x), then roll (z): small body turns
  const a = sin(x / 2), b = cos(x / 2), c = sin(y / 2), d = cos(y / 2), e = sin(z / 2), f = cos(z / 2);
  const px = a * d, py = b * c, pz = -a * c, pw = b * d;
  o[i] = px * f + py * e; o[i + 1] = py * f - px * e; o[i + 2] = pz * f + pw * e; o[i + 3] = pw * f - pz * e;
}
function spin(o, qx, qy, qz, qw, x, y, z) {    // o = q * v
  const tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
  o[0] = x + qw * tx + qy * tz - qz * ty; o[1] = y + qw * ty + qz * tx - qx * tz; o[2] = z + qw * tz + qx * ty - qy * tx;
}
// The turn that points a hanging limb along d, with its back (z) as near to b as it goes.
function aim(o, i, dx, dy, dz, bx, by, bz) {
  let l = 1 / (sqrt(dx * dx + dy * dy + dz * dz) || 1); const yx = -dx * l, yy = -dy * l, yz = -dz * l;
  let k = bx * yx + by * yy + bz * yz, zx = bx - k * yx, zy = by - k * yy, zz = bz - k * yz; l = 1 / (sqrt(zx * zx + zy * zy + zz * zz) || 1); zx *= l; zy *= l; zz *= l;
  const xx = yy * zz - yz * zy, xy = yz * zx - yx * zz, xz = yx * zy - yy * zx, t = xx + yy + zz;
  if (t > 0) { const s = .5 / sqrt(t + 1); o[i + 3] = .25 / s; o[i] = (yz - zy) * s; o[i + 1] = (zx - xz) * s; o[i + 2] = (xy - yx) * s; }
  else if (xx > yy && xx > zz) { const s = 2 * sqrt(1 + xx - yy - zz); o[i + 3] = (yz - zy) / s; o[i] = .25 * s; o[i + 1] = (yx + xy) / s; o[i + 2] = (zx + xz) / s; }
  else if (yy > zz) { const s = 2 * sqrt(1 + yy - xx - zz); o[i + 3] = (zx - xz) / s; o[i] = (yx + xy) / s; o[i + 1] = .25 * s; o[i + 2] = (zy + yz) / s; }
  else { const s = 2 * sqrt(1 + zz - xx - yy); o[i + 3] = (xy - yx) / s; o[i] = (zx + xz) / s; o[i + 1] = (zy + yz) / s; o[i + 2] = .25 * s; }
}

// ---------- a figure's measurements ----------
// joints: 19 rest positions, then for each side heel, ball, toe tip and knuckle (body space)
export function build(rest, extra) {
  const J = rest, at = i => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]], d = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const B = { J, inv: new Float64Array(BONES.length * 4) };
  for (let i = 0; i < BONES.length; i++) B.inv[i * 4 + 3] = 1;
  const keep = (b, from, to, bx, by, bz) => { aim(q1, 0, to[0] - from[0], to[1] - from[1], to[2] - from[2], bx, by, bz); B.inv[b * 4] = -q1[0]; B.inv[b * 4 + 1] = -q1[1]; B.inv[b * 4 + 2] = -q1[2]; B.inv[b * 4 + 3] = q1[3]; };
  B.side = [0, 1].map(s => {
    const a = ARM[s], g = LEG[s], sh = at(a), el = at(a + 1), wr = at(a + 2), hip = at(g), kn = at(g + 1), an = at(g + 2), ball = at(g + 3), heel = extra[s].heel, toe = extra[s].toe;
    keep(a, sh, el, 0, 0, 1); keep(a + 1, el, wr, 0, 0, 1); keep(a + 2, el, wr, 0, 0, 1); keep(g, hip, kn, 0, 0, 1); keep(g + 1, kn, an, 0, 0, 1);
    const yaw = Math.atan2(ball[0] - an[0], -(ball[2] - an[2]));
    return { ua: d(sh, el), fa: d(el, wr), th: d(hip, kn), sn: d(kn, an), abduct: Math.atan2(abs(wr[0] - sh[0]), sh[1] - wr[1]), ank: an[1], back: hypot(heel[0] - an[0], heel[2] - an[2]), fore: hypot(ball[0] - an[0], ball[2] - an[2]), ballY: ball[1], tip: hypot(toe[0] - ball[0], toe[2] - ball[2]), yaw };
  });
  B.leg = (B.side[0].th + B.side[0].sn + B.side[1].th + B.side[1].sn) / 2; B.hipY = J[LEG[0] * 3 + 1];
  B.ank = (B.side[0].ank + B.side[1].ank) / 2; B.half = .052 * B.hipY / .9;
  B.drop = J[1] - B.hipY;                      // pelvis joint above the hips
  B.palm = extra.palm ?? .6; B.name = extra.name; B.knuckle = [0, 1].map(s => extra[s].knuckle?.map((c, e) => c - J[(ARM[s] + 2) * 3 + e]));
  for (const [s, g] of B.side.entries()) g.hang = Math.asin(min(.3, max(.04, ((extra.hip || .17) + .035 - abs(J[ARM[s] * 3])) / (g.ua + g.fa))));   // the arms hang just clear of the hips
  return B;
}

// ---------- footprints ----------
export const strideOf = (B, v, fine) => (v < 2.2 ? .70 + .54 * v : 1.888 + (fine ? .44 : .52) * (v - 2.2)) * B.leg / .86;
const runAt = v => smooth((v - 1.95) / .75), downFor = (v, fine) => shape(v, fine).down;
// The shape of the walk, fitted so that hip and knee follow the angles measured on real walkers (level ground, about 1.3 m/s):
// land: how far short of the middle a foot comes down; top, bob, dip: height, fall and timing of the hips; roll, push: when the heel
// starts to rise and how far; go, slow: how fast a foot sets off and arrives; hold: how long it hangs; lift: how high; turn: the pelvis
export const GAIT = { land: .041, top: 1.02, bob: .765, dip: .122, roll: .728, push: -1.255, go: 1.05, slow: .023, hold: 4.13, lift: .031, turn: .07 };
export const BRISK = { land: .0411, top: .9811, bob: .5751, dip: .0616, roll: .7496, push: -1.3205, go: .764, slow: .2915, hold: 4.3456, lift: .0188, turn: .07 };
export const RUN = { down: .32, land: .045, top: .992, bob: .074, dip: .15, roll: .5, push: -1.08, pitch: .17, flat: .16, lean: .20, back: -.26, arm: .62, bend: 1.42 };
export const FINE = { down: .315, land: .052, top: .980, bob: .062, dip: .165, roll: .46, push: -1.10, pitch: .14, flat: .18, lean: .235, back: -.24, arm: .66, bend: 1.38, turn: .085 };
const THIGH = [-24, -25, -12, 11, 32, 45, 43, 30], KNEE = [20, 40, 75, 102, 103, 80, 40, 16], SOLE = [-62, -80, -98, -100, -78, -42, -8, 10], RAD = Math.PI / 180;
const curve = (T, u) => { const x = sat(u) * 7, i = min(6, Math.floor(x)), f = x - i, a = T[i], b = T[i + 1], m = i ? (b - T[i - 1]) / 2 : b - a, n = i < 6 ? (T[i + 2] - a) / 2 : b - a, g = f * f, h = g * f; return (a * (2 * h - 3 * g + 1) + b * (3 * g - 2 * h) + m * (h - 2 * g + f) + n * (h - g)) * RAD; };
const S = { ...GAIT, pitch: .3, flat: .11 / .62, run: 0, brisk: 0, down: .62 }; let shaped = -1, tuned = false;
const shape = (v, fine = false) => {
  if (v === shaped && fine === tuned) return S;
  shaped = v; tuned = fine; const k = smooth((v - 1.3) / .5), r = runAt(v), G = GAIT, B = BRISK, R = fine ? FINE : RUN;
  S.land = mix(mix(G.land, B.land, k), R.land, r); S.top = mix(mix(G.top, B.top, k), R.top, r); S.bob = mix(mix(G.bob, B.bob, k), R.bob, r); S.dip = mix(mix(G.dip, B.dip, k), R.dip, r); S.roll = mix(mix(G.roll, B.roll, k), R.roll, r); S.push = mix(mix(G.push, B.push, k), R.push, r); S.go = mix(G.go, B.go, k); S.slow = mix(G.slow, B.slow, k); S.hold = mix(G.hold, B.hold, k); S.lift = mix(G.lift, B.lift, k); S.turn = mix(mix(G.turn, B.turn, k), R.turn ?? B.turn, r);
  S.run = r; S.brisk = k; S.down = mix(mix(.62, .59, k), R.down, r); S.pitch = mix(.3, R.pitch, r); S.flat = mix(.11 / .62, R.flat, r); return S;
};
const CATCH = .3;                              // how much quicker a step may go when the body has got ahead of the stride

// Fields a walker carries: ph (0..1, left heel lands at 0, right at .5), still (0 walking .. 1 standing), held (has come to rest), and per foot
// fx fz fh fy (where it stands), nx nz nh ny (where it lands next), up (in the air).
// Someone already walking gets their feet where the stride has them, not side by side.
export function feet(a, B, ground) {
  const down = downFor(a.v, a.fine), stride = a.v < .1 ? 0 : strideOf(B, a.v, a.fine) * (a.size || 1) * a.stride, c = cos(a.h), n = sin(a.h);
  for (let s = 0; s < 2; s++) {
    const o = (s ? 1 : -1) * B.half * (a.size || 1) * a.foot * 1.1, p = wrap(a.ph - s * .5), air = stride > 0 && p >= down, l = (down * .5 - GAIT.land - (air ? down : p)) * stride, to = air ? (1 - p + down * .5 - GAIT.land) * stride : l;
    a.fx[s] = a.x + c * o + n * l; a.fz[s] = a.z + n * o - c * l; a.nx[s] = a.x + c * o + n * to; a.nz[s] = a.z + n * o - c * to;
    a.fh[s] = a.nh[s] = a.h + (s ? a.toe : -a.toe); a.fy[s] = ground(a.fx[s], a.fz[s]); a.ny[s] = air ? ground(a.nx[s], a.nz[s]) : a.fy[s]; a.up[s] = air ? 1 : 0;
  }
  a.gv = a.v; a.push = a.bank = a.sag = 0; a.velX = undefined; a.lb = null; a.rush = 0; a.leg = a.aim = null; a.sagV = 0; a.fit = undefined;
}
export function haste(o, wx, wz, dt, h = null, cap = 9) {
  const wish = hypot(wx, wz), now = hypot(o.vx, o.vz); cap *= wish < now - .5 ? .8 : mix(.5, 1, smooth((wish - 1.8) / 1.4));
  let k = 1; if (h != null && (wx || wz)) { const off = abs(ang(Math.atan2(wx, -wz) - h)); k = 1 - .82 * smooth((off - .7) / 1.1) * (1 - smooth((hypot(o.vx, o.vz) - 1.6) / 1.2)); }
  const dx = wx * k - o.vx, dz = wz * k - o.vz, q = 1 - Math.exp(-dt * 13), l = hypot(dx, dz) * q, f = l > cap * dt ? cap * dt / l * q : q; o.vx += dx * f; o.vz += dz * f;
}
export function steer(a, want, dt, quick = 1) {
  const off = ang(want - a.h), d = abs(off), to = min(d * 9, sqrt(70 * quick * d), mix(7.5, 5, sat((a.v - 1) / 2.5)) * quick) * (off < 0 ? -1 : 1), most = 48 * quick * dt; a.wh += max(-most, min(most, to - a.wh)); a.h = ang(a.h + a.wh * dt);
}
const wrap = t => t - Math.floor(t), ang = t => { t = (t + Math.PI) % TAU; return (t < 0 ? t + TAU : t) - Math.PI; };
// Moves the gait on by dt. a.x a.z a.h a.v must already hold the body's new place. vx, vz: its velocity.
export function step(a, B, dt, vx, vz, ground) {
  a.dt = dt; const fast = hypot(vx, vz), most = min(5.5, a.v + .8); if (fast > most) { vx *= most / fast; vz *= most / fast; }   // being pushed aside is not a faster walk
  a.gv += (min(fast, most) - a.gv) * min(1, dt * 12);
  if (a.velX === undefined) { a.push = a.bank = 0; a.velX = vx; a.velZ = vz; }
  if (dt > 0) { const g = max(-1.6, min(1.6, ((vx - a.velX) * sin(a.h) - (vz - a.velZ) * cos(a.h)) / dt / 9.8)); a.velX = vx; a.velZ = vz; a.acc = g * 9.8; a.push += (max(-.15, min(.2, g * .5)) - a.push) * min(1, dt * 7); a.bank += (max(-.24, min(.24, a.v * a.wh / 9.8 * .5)) - a.bank) * min(1, dt * 7); }
  const v = a.gv, down = downFor(v, a.fine), rx = cos(a.h), rz = sin(a.h), half = B.half * (a.size || 1) * a.foot, stride = strideOf(B, v, a.fine) * (a.size || 1) * a.stride;
  let twist = 0; for (let s = 0; s < 2; s++) if (!a.up[s]) { const o = s ? a.toe : -a.toe, w = ang(a.fh[s] - a.h - o), d = abs(w); twist = max(twist, d); if (d > .7) { const e = min(d - .7, dt * 6) * (w < 0 ? 1 : -1), r = B.side[s].fore * (a.size || 1), h = a.fh[s]; a.fh[s] = h + e; a.fx[s] += (sin(h) - sin(h + e)) * r; a.fz[s] -= (cos(h) - cos(h + e)) * r; } }
  let off = 0;                                 // how badly the feet fit the body if it stopped here
  for (let s = 0; s < 2; s++) { const o = (s ? 1 : -1) * half * 1.1; off = max(off, hypot(a.fx[s] - a.x - rx * o, a.fz[s] - a.z - rz * o), abs(ang(a.fh[s] - a.h)) * .28); }
  const bothDown = !a.up[0] && !a.up[1], rest = v < .06 && bothDown && off < (a.still > .5 ? .16 : .09);
  a.still += ((rest ? 1 : 0) - a.still) * min(1, dt * (rest ? 6 : 12));
  if (rest) { a.held = 1; return; }
  if (a.held) {              // set off with the foot that lags furthest behind
    const back = s => (a.fx[s] - a.x) * sin(a.h) - (a.fz[s] - a.z) * cos(a.h) - abs(ang(a.fh[s] - a.h)) * .2;
    a.ph = back(0) < back(1) ? down - .03 : wrap(.5 + down - .03); a.held = 0;
  }
  let rate = max(v / stride, v < .5 ? mix(.62, 1.1, sat((off - .12) / .25)) : .5, mix(.5, a.fine ? 2.4 : 1.5, sat((twist - .3) / (a.fine ? .9 : .5))));
  let rush = 0; for (let s = 0; s < 2; s++) if (!a.up[s]) {   // a leg left too far behind is picked up sooner
    const lag = hypot(a.fx[s] - a.x, a.fz[s] - a.z) - (.5 * down * stride + max(.06, shape(v, a.fine).land * stride + .03)); if (lag > 0) rush = max(rush, min(2, lag * 22));
  }
  if (bothDown || a.up[0] !== a.up[1]) {       // the body is further on than the stride is (setting off): the stride catches up, with a short quick step
    const s = a.up[0] ? 1 : a.up[1] ? 0 : wrap(a.ph) < wrap(a.ph - .5) ? 0 : 1, p = wrap(a.ph - s * .5), late = (a.x - a.fx[s]) * sin(a.h) - (a.z - a.fz[s]) * cos(a.h) - (p - down * .5 + shape(v, a.fine).land) * stride;
    if (p < down && late > .06) rush = max(rush, min(CATCH, (late - .06) * 5));
  }
  a.rush = mix(a.rush || 0, rush, min(1, dt * 14)); rate *= 1 + a.rush;
  if (a.hurt > 0) rate *= 1 + .42 * a.hurt * sin((a.ph + .12) * TAU);   // off the bad leg quickly
  a.ph = wrap(a.ph + dt * rate);
  for (let s = 0; s < 2; s++) {
    const p = wrap(a.ph - s * .5);
    if (p >= down || (a.fine && a.up[s] && p > down * .5)) {
      if (!a.up[s]) { a.up[s] = 1; a.nh[s] = a.fh[s]; (a.lb ||= [0, 0])[s] = (a.fx[s] - a.x) * sin(a.h) - (a.fz[s] - a.z) * cos(a.h); }
      const u = (p - down) / (1 - down);
      if (u < .8 || a.nx[s] === a.fx[s]) {
        const t = (1 - p + down * .5 - shape(v, a.fine).land) / rate, o = (s ? 1 : -1) * half * (1 - .35 * smooth((v - 2) / 1.5)) - sin(a.bank) * B.hipY * .3 * (a.size || 1), k = u < .25 ? 1 : min(1, dt * (a.acc < -2 ? 30 : 14)), lead = t * max(.3, min(1.15, 1 + .5 * (a.acc || 0) * t / max(.3, v)));
        const w = max(-.7, min(.7, a.wh * t * .5)), cw = cos(w), sw = sin(w), c2 = cos(w * 2), s2 = sin(w * 2), tx = a.x + (vx * cw - vz * sw) * lead + (rx * c2 - rz * s2) * o, tz = a.z + (vz * cw + vx * sw) * lead + (rz * c2 + rx * s2) * o;
        a.nx[s] += (tx - a.nx[s]) * k; a.nz[s] += (tz - a.nz[s]) * k; a.nh[s] += ang(a.h + a.wh * min(t, .3) + (s ? a.toe : -a.toe) - a.nh[s]); a.ny[s] = ground(a.nx[s], a.nz[s]);
      }
    } else if (a.up[s]) { a.up[s] = 0; a.fx[s] = a.nx[s]; a.fz[s] = a.nz[s]; a.fh[s] = a.nh[s]; a.fy[s] = a.ny[s]; a.steps++; }
  }
}

// Ankle of a foot that is down, from its footprint: rolls on over the heel, flat, then the ball. Writes F: along, up, pitch, toes.
const F = new Float64Array(4);
function roll(g, p, down, still, soft, size) {
  let t = 0;
  const flat = S.flat * down;
  if (p < flat) t = S.pitch * soft * (1 - smooth(p / flat));
  else if (p > down * S.roll) { const u = (p - down * S.roll) / (down * (1 - S.roll)); t = S.push * soft * u * u * (1.6 - .6 * u); }
  t *= 1 - still;
  const c = cos(t), s = sin(t);
  if (t >= 0) { F[0] = -g.back + g.back * c - g.ank * s; F[1] = g.back * s + g.ank * c; F[3] = t; }
  else { const h = g.ank - g.ballY; F[0] = g.fore - g.fore * c - h * s; F[1] = g.ballY - g.fore * s + h * c; F[3] = 0; }
  F[0] *= size; F[1] *= size; F[2] = t;
}

// ---------- the pose ----------
// a: the walker (see step), plus  y (ground under the hips), lean, wh (turn rate), look, nod, armL/armR { k, x, y, z, out } wrist targets
//    in chest space with weight k, sit (0..1), seat (height), hurt (0..1: limps), fx.. ; sway seed. Knocked down: people-fall.js
// out: Float32Array, o: where the 19 x 8 floats go.
const air = new Float64Array(10), land = new Float64Array(2), N = new Float64Array(2);
const bend = (g, on, down) => { const d = min(hypot(on, down), (g.th + g.sn) * .9985); N[0] = Math.atan2(on, down) + Math.acos(sat((g.th * g.th + d * d - g.sn * g.sn) / (2 * g.th * d))); N[1] = Math.PI - Math.acos(max(-1, min(1, (g.th * g.th + g.sn * g.sn - d * d) / (2 * g.th * g.sn)))); };
const aimed = (a, s, to) => { const y = (a.aim ||= [to, to]), most = 14 * (a.dt || 1), want = max(-1.25, min(1.25, y[s] + ang(to - y[s]))); return y[s] += max(-most, min(most, want - y[s])); };
const settled = (a, to) => { const dt = min(.05, a.dt ?? 1), k = to > (a.sag || 0) ? 130 : 15, x = (a.sag || 0) - to, e = Math.exp(-k * dt), c = (a.sagV || 0) + k * x; a.sagV = (c - k * (x + c * dt)) * e; return max(0, to + (x + c * dt) * e); };
const note = () => ({ q: 0, n: 0, f: 0, dq: 0, dn: 0, df: 0, t: 0, on: false });
function keepLeg(m, g, on, down, f, dt) {
  bend(g, on, down); const q = N[0], n = N[1];
  if (dt > 0) { if (m.on) { const k = .6; m.dq += (max(-14, min(14, (q - m.q) / dt)) - m.dq) * k; m.dn += (max(-14, min(14, (n - m.n) / dt)) - m.dn) * k; m.df += (max(-16, min(16, (f - m.f) / dt)) - m.df) * k; } else m.dq = m.dn = m.df = 0; m.on = true; }
  m.q = q; m.n = n; m.f = f; m.t = 0;
}
function swing(a, B, s, g, hz, hy, low, p, down, run, v, bob, size) {
  const A = pose.A, k = s * 6, i = s * 5, m = (a.leg ||= [note(), note()])[s], u = sat((p - down) / (1 - down)), z = mix(.7, 1, sat((v - 2.1) / 1.7)); m.t += a.dt || 0; m.on = false;
  const w0 = 1 - smooth(u / .5), w1 = smooth((u - .5) / .5), w = 1 - w0 - w1, far = .07 * (1 - Math.exp(-m.t / .07)), rise = hy - low;
  bend(g, hz - land[s], rise - bob * (.5 + .5 * cos((s * .5 - S.dip) * 2 * TAU)) - air[i + 2]); const q1 = N[0], n1 = N[1], lift = x => x * z + (1 - z) * 16 * RAD;
  const q = curve(THIGH, u) * z * w + (m.q + m.dq * far) * w0 + q1 * w1, bent = max(.06, lift(curve(KNEE, u)) * w + (m.n + m.dn * far) * w0 + n1 * w1), n = q - bent, f = curve(SOLE, u) * z * w + (m.f + m.df * far) * w0 + air[i + 4] * w1;
  const e1 = smooth((u - .3) / .7), sole = (mix(a.fy[s], a.ny[s], e1) - a.y) / size + (f < 0 ? g.ballY - (g.fore + g.tip * .7 * min(1, u * 4)) * sin(f) + (g.ank - g.ballY) * cos(f) : g.back * sin(f) + g.ank * cos(f)), y = hy - g.th * cos(q) - g.sn * cos(n), d = y - sole, up = sole + .5 * (d + sqrt(d * d + .0001));
  A[k + 1] = mix(A[k + 1], up, run); A[k + 2] = mix(A[k + 2], hz - g.th * sin(q) - g.sn * sin(n), run); A[k + 4] = mix(A[k + 4], f, run); A[k + 5] = mix(A[k + 5], f < 0 ? f * min(1, u * 4) : f, run);
}
export function pose(a, B, out, o) {
  const size = a.size || 1;
  const v = a.gv, w = 1 - a.still, ph = a.ph, fine = a.fine; shape(v, fine); const R = fine ? FINE : RUN, run = S.run, down = S.down, pathed = strideOf(B, v, fine) * a.stride, c1 = cos(ph * TAU), J = B.J, pace = sat(v / 1.4);
  const ch = cos(a.h), shh = sin(a.h), sitting = a.sit;
  // feet, in body space
  const A = pose.A, soft = mix(.62, 1, pace), push = a.push || 0, bank = a.bank || 0, tw = max(-2.6, min(2.6, a.wh));
  for (let s = 0; s < 2; s++) {
    const g = B.side[s], p = wrap(ph - s * .5), k = s * 6;
    let wx, wz, wy, yaw, pitch, toe;
    if (!a.up[s]) {
      const gone = ((a.x - a.fx[s]) * shh - (a.z - a.fz[s]) * ch) / (pathed * size) + down * .5 - S.land;
      roll(g, min(down, max(p < down ? p : down, gone)), down, a.still, soft, size); yaw = a.fh[s]; wx = a.fx[s] + sin(yaw) * F[0]; wz = a.fz[s] - cos(yaw) * F[0]; wy = a.fy[s] + F[1]; pitch = F[2]; toe = F[3];
    } else {
      const u = sat((p - down) / (1 - down)), e = u * u * (3 - 2 * u) + w * (1 - run) * u * (1 - u) * (S.go * (1 - u) - S.slow * u), h0 = a.fh[s], h1 = a.nh[s];
      roll(g, down, down, a.still, soft, size); const ax = a.fx[s] + sin(h0) * F[0], az = a.fz[s] - cos(h0) * F[0], ay = a.fy[s] + F[1], p0 = F[2];
      if (run > 0) { air[s * 5] = -(a.lb ? a.lb[s] : -(down * .5 + S.land) * pathed * size) / size - F[0] / size; air[s * 5 + 1] = (ay - a.y) / size; air[s * 5 + 3] = p0; }
      roll(g, 0, down, 0, soft, size); const bx = a.nx[s] + sin(h1) * F[0], bz = a.nz[s] - cos(h1) * F[0], by = a.ny[s] + F[1];
      if (run > 0) { const ex = (bx - a.x) / size, ez = (bz - a.z) / size; air[s * 5 + 2] = (by - a.y) / size; air[s * 5 + 4] = F[2]; land[s] = -ex * shh + ez * ch + (1 - p) * pathed; }
      const far = min(1, hypot(bx - ax, bz - az) / .5);
      wx = mix(ax, bx, e); wz = mix(az, bz, e); wy = mix(ay, by, smooth(u * 1.15)) + sin(Math.PI * u) * (mix(.018, S.lift, far) + run * .12) + max(0, a.ny[s] - a.fy[s]) * sin(Math.PI * min(1, u * 1.3)) * .5;
      pitch = mix(p0, F[2], 1 - (1 - u) ** mix(S.hold, 2.4, run)) - run * .5 * sin(Math.PI * u) ** 2; toe = pitch < 0 ? mix(0, pitch, min(1, u * 4)) : pitch; yaw = h0 + (h1 - h0) * smooth(u * 1.3);
    }
    const dx = (wx - a.x) / size, dz = (wz - a.z) / size; A[k] = dx * ch + dz * shh; A[k + 2] = -dx * shh + dz * ch; A[k + 1] = (wy - a.y) / size; A[k + 3] = ang(yaw - a.h); A[k + 4] = pitch; A[k + 5] = toe;
  }
  // hips: over the feet, dipping when both are down and rising over the straight leg
  const reach = .232 * pathed, top = B.hipY * S.top - .003, bob = mix(mix(GAIT.bob, BRISK.bob, S.brisk) * max(.004, top - B.ank - .017 * soft - sqrt(max(.01, B.leg * B.leg - reach * reach)) + .004), R.bob * B.hipY, run) * w;
  let hip = top - bob * (.5 + .5 * cos((ph - S.dip) * 2 * TAU)) + sin(a.t * 1.7 + a.seed) * .0015;
  const side = sin((ph - .06) * TAU), hy = B.hipY * .55, pz = -sin(push) * hy, px = sin(bank) * hy - side * .021 * a.sway * w * (1 - run * .5) + sin(a.t * .43 + a.seed) * .012 * a.still * (1 - sitting);
  const py = -S.turn * c1 * w * mix(.75, 1.2, pace) * (1 + .5 * run), bad = a.hurt * max(0, side) * w, list = -.062 * side * w * a.sway - .09 * bad;
  hip = mix(hip, a.seat + .06, sitting) - a.crouch * B.hipY - .035 * bad;
  const high = hip;
  for (let s = 0; s < 2; s++) {   // never higher than a planted leg can reach, and already on the way down to the one about to land
    const hx = px + J[LEG[s] * 3] - A[s * 6], hz = pz - A[s * 6 + 2], L = B.leg * mix(.9985, .996, w), K = mix(.004, .05, w), p = wrap(ph - s * .5), soon = a.up[s] ? (1 - p) * (.22 + .5 * run) + 2 * (1 - p) ** 2 : 0, lim = A[s * 6 + 1] + sqrt(max(.01, L * L - hx * hx - hz * hz)) + soon, k = sat(.5 + (lim - hip) / K); hip = mix(lim, hip, k) - K * .5 * k * (1 - k);   // the lower of the two, without a corner
  }
  const sag = high - hip, held = (a.sag || 0) - .8 * (a.dt ?? 1); a.sag = fine ? settled(a, max(sag, 0)) : max(sag, held, 0); hip = high - a.sag;
  const fit = fine ? (a.fit = mix(a.fit ?? run, run, 1 - Math.exp(-(a.dt ?? 1) * 6.5))) : run;
  const lean = a.lean + .03 * pace + R.lean * fit * mix(.6, 1, sat((v - 2) / 1.8)) + .05 * a.hurt + push * (fine ? 1.35 : 1.1) + (fine ? .045 * pace * (1 - run) : 0);
  turn(Q, PELVIS * 4, -lean * .5 - a.crouch * .5, py, list - bank * .8);
  P[0] = px; P[1] = hip + B.drop; P[2] = pz;
  turn(Q, SPINE * 4, -lean * .8 - a.crouch * .9 + .02 * a.still, py * .1 - tw * .05, list * .2 - bank);
  turn(Q, CHEST * 4, -lean - a.crouch * 1.1 + sin(a.t * 1.7 + a.seed) * .006, -py * mix(fine ? 1.1 : .75, fine ? 1.9 : 1.5, run) - tw * .09 + a.chest, -list * .35 - bank * 1.05);
  const look = a.look;
  turn(Q, NECK * 4, -lean * .5 - a.crouch * .4 + a.nod * .4, a.chest * .6 + look * .45 - tw * .06, -bank * .5);
  turn(Q, HEAD * 4, -lean * .15 - a.crouch * .2 + a.nod + .012 * cos(ph * 2 * TAU) * w, a.chest * .4 + look - tw * .06, look * .06 - bank * .25);
  const hang = (b, par) => { const i = par * 3, j = b * 3, q = par * 4; spin(v1, Q[q], Q[q + 1], Q[q + 2], Q[q + 3], J[j] - J[i], J[j + 1] - J[i + 1], J[j + 2] - J[i + 2]); P[j] = P[i] + v1[0]; P[j + 1] = P[i + 1] + v1[1]; P[j + 2] = P[i + 2] + v1[2]; };
  hang(SPINE, PELVIS); hang(CHEST, SPINE); hang(NECK, CHEST); hang(HEAD, NECK);
  // legs
  for (let s = 0; s < 2; s++) {
    const b = LEG[s], g = B.side[s], k = s * 6; hang(b, PELVIS);
    const hx = P[b * 3], hy = P[b * 3 + 1], hz = P[b * 3 + 2], yaw = A[k + 3], aim = fine ? aimed(a, s, yaw) : yaw;
    if (run > 0 && a.up[s] && fine) swing(a, B, s, g, hz, hy, hip - top, wrap(ph - s * .5), down, run, v, bob, size);
    else if (run > 0 && a.up[s]) {
      const u = sat((wrap(ph - s * .5) - down) / (1 - down)), i = s * 5, z = mix(.7, 1, sat((v - 2.1) / 1.7)), rise = hy - hip + top, e0 = 1 - smooth(u / .75), e1 = smooth((u - .3) / .7);
      bend(g, hz - air[i], rise - bob * (.5 + .5 * cos((down + s * .5 - S.dip) * 2 * TAU)) - air[i + 1]); const q0 = N[0], n0 = N[1];
      bend(g, hz - land[s], rise - bob * (.5 + .5 * cos((s * .5 - S.dip) * 2 * TAU)) - air[i + 2]); const q1 = N[0], n1 = N[1];
      const kn = u => (curve(KNEE, u) - 16 * RAD) * z + 16 * RAD, q = curve(THIGH, u) * z + (q0 - THIGH[0] * z * RAD) * e0 + (q1 - THIGH[7] * z * RAD) * e1, bent = max(.06, kn(u) + (n0 - kn(0)) * e0 + (n1 - kn(1)) * e1), n = q - bent;
      const f = curve(SOLE, u) * z + (air[i + 3] - SOLE[0] * z * RAD) * e0 + (air[i + 4] - SOLE[7] * z * RAD) * e1;
      const sole = (mix(a.fy[s], a.ny[s], e1) - a.y) / size + (f < 0 ? g.ballY - (g.fore + g.tip * .7 * min(1, u * 4)) * sin(f) + (g.ank - g.ballY) * cos(f) : g.back * sin(f) + g.ank * cos(f)); A[k + 1] = mix(A[k + 1], max(sole, hy - g.th * cos(q) - g.sn * cos(n)), run); A[k + 2] = mix(A[k + 2], hz - g.th * sin(q) - g.sn * sin(n), run); A[k + 4] = mix(A[k + 4], f, run); A[k + 5] = mix(A[k + 5], f < 0 ? f * min(1, u * 4) : f, run);
    }
    let dx = A[k] - hx, dy = A[k + 1] - hy, dz = A[k + 2] - hz;
    let d = sqrt(dx * dx + dy * dy + dz * dz); const far = (g.th + g.sn) * .9985; if (d > far) { const f = far / d; dx *= f; dy *= f; dz *= f; d = far; }
    if (fine) { const m = ((a.leg ||= [note(), note()])[s]); if (!a.up[s]) keepLeg(m, g, hz - A[k + 2], hy - A[k + 1], A[k + 4], a.dt); }
    const c = sat((g.th * g.th + d * d - g.sn * g.sn) / (2 * g.th * d)), x = g.th * c, y = g.th * sqrt(1 - c * c), ux = dx / d, uy = dy / d, uz = dz / d;
    let fx = sin(aim * .7) + (s ? .04 : -.04), fy = a.kneeUp || 0, fz = -cos(aim * .7); const f = fx * ux + fy * uy + fz * uz; fx -= f * ux; fy -= f * uy; fz -= f * uz; const l = 1 / (hypot(fx, fy, fz) || 1);
    const kx = hx + ux * x + fx * l * y, ky = hy + uy * x + fy * l * y, kz = hz + uz * x + fz * l * y, bx = -sin(aim * .7), bz = cos(aim * .7);
    limb(b, B, kx - hx, ky - hy, kz - hz, bx, a.kneeUp ? -7 : .0, bz); P[b * 3 + 3] = kx; P[b * 3 + 4] = ky; P[b * 3 + 5] = kz;
    limb(b + 1, B, hx + dx - kx, hy + dy - ky, hz + dz - kz, bx, a.kneeUp ? -.3 : .0, bz); P[b * 3 + 6] = hx + dx; P[b * 3 + 7] = hy + dy; P[b * 3 + 8] = hz + dz;
    turnAbout(b + 2, -yaw, A[k + 4], g.yaw); hang(b + 3, b + 2); turnAbout(b + 3, -yaw, A[k + 5], g.yaw);
  }
  // arms: swing against the legs, or reach for something
  for (let s = 0; s < 2; s++) {
    const b = ARM[s], g = B.side[s], sx = s ? 1 : -1, t = s ? a.armR : a.armL, q = CHEST * 4; hang(b, CHEST);
    const beat = cos((ph - s * .5 - .02) * TAU), amp = mix(.30, R.arm, fit) * pace * w * a.swing, flex = -beat * amp + mix(-.02, -.10, pace * w) + fit * (.10 + R.back), fold = .13 + a.bend + (.14 - .16 * beat) * pace * w * (1 + fit * .3) + fit * (R.bend - .13), ab = g.hang + a.wide;
    let ux = sx * sin(ab), uy = -cos(ab) * cos(flex), uz = -cos(ab) * sin(flex), e = flex + fold, fx = sx * (sin(ab) * .55 - fit * .25), fy = -cos(e), fz = -sin(e), bx = 0, by = -sin(flex), bz = cos(flex), cy = -sin(e), cz = cos(e);
    { const l = hypot(Q[q + 1], Q[q + 3]) || 1, qy = Q[q + 1] / l, qw = Q[q + 3] / l; spin(v1, 0, qy, 0, qw, ux, uy, uz); ux = v1[0]; uz = v1[2]; spin(v1, 0, qy, 0, qw, fx, fy, fz); fx = v1[0]; fz = v1[2]; }
    if (t.k > .001) {                          // two-bone reach towards a point in chest space
      spin(v1, Q[q], Q[q + 1], Q[q + 2], Q[q + 3], t.x * sx - J[b * 3], t.y + J[CHEST * 3 + 1] - J[b * 3 + 1], t.z - J[b * 3 + 2]);
      let dx = v1[0], dy = v1[1], dz = v1[2], d = hypot(dx, dy, dz); const far = (g.ua + g.fa) * .995; if (d > far) { dx *= far / d; dy *= far / d; dz *= far / d; d = far; }
      const c = max(-1, min(1, (g.ua * g.ua + d * d - g.fa * g.fa) / (2 * g.ua * d))), x = g.ua * c, y = g.ua * sqrt(1 - c * c);
      let ex = sx * t.out, ey = -1, ez = a.fine ? mix(.35, 2.6, smooth(sat((t.z + .1) / .25))) : .35; const f = (ex * dx + ey * dy + ez * dz) / d; ex -= f * dx / d; ey -= f * dy / d; ez -= f * dz / d; const l = 1 / (hypot(ex, ey, ez) || 1);
      const kx = dx / d * x + ex * l * y, ky = dy / d * x + ey * l * y, kz = dz / d * x + ez * l * y, k = t.k;
      ux = mix(ux, kx / g.ua, k); uy = mix(uy, ky / g.ua, k); uz = mix(uz, kz / g.ua, k); fx = mix(fx, (dx - kx) / g.fa, k); fy = mix(fy, (dy - ky) / g.fa, k); fz = mix(fz, (dz - kz) / g.fa, k); bx = mix(bx, ex * l, k); by = mix(by, ey * l, k); bz = mix(bz, ez * l, k); cy = mix(cy, ey * l, k); cz = mix(cz, ez * l, k);
    }
    limb(b, B, ux, uy, uz, bx, by, bz); let l = g.ua / (hypot(ux, uy, uz) || 1); P[b * 3 + 3] = P[b * 3] + ux * l; P[b * 3 + 4] = P[b * 3 + 1] + uy * l; P[b * 3 + 5] = P[b * 3 + 2] + uz * l;
    limb(b + 1, B, fx, fy, fz, bx, cy, cz); l = g.fa / (hypot(fx, fy, fz) || 1); P[b * 3 + 6] = P[b * 3 + 3] + fx * l; P[b * 3 + 7] = P[b * 3 + 4] + fy * l; P[b * 3 + 8] = P[b * 3 + 5] + fz * l;
    { const i = (b + 1) * 4, r = (b + 2) * 3, t2 = sx * -.5 * B.palm * (1 - t.k) * (1 - fit), k = sin(t2) / g.fa;
      mul(Q, i + 4, Q[i], Q[i + 1], Q[i + 2], Q[i + 3], (J[r] - J[r - 3]) * k, (J[r + 1] - J[r - 2]) * k, (J[r + 2] - J[r - 1]) * k, cos(t2)); }
  }
  if (a.move && a.move.k > .001) pose.clip(a, B, Q, P);
  // into the street
  q2[0] = 0; q2[1] = sin(-a.h / 2); q2[2] = 0; q2[3] = cos(a.h / 2);
  for (let b = 0; b < BONES.length; b++) {
    const i = b * 4, j = b * 3, k = o + b * 8;
    mul(q1, 0, q2[0], q2[1], q2[2], q2[3], Q[i], Q[i + 1], Q[i + 2], Q[i + 3]); const l = 1 / (sqrt(q1[0] * q1[0] + q1[1] * q1[1] + q1[2] * q1[2] + q1[3] * q1[3]) || 1), x = q1[0] * l, y = q1[1] * l, z = q1[2] * l, ww = q1[3] * l;
    spin(v1, q2[0], q2[1], q2[2], q2[3], P[j], P[j + 1], P[j + 2]); spin(v2, x, y, z, ww, J[j], J[j + 1], J[j + 2]);
    out[k] = x; out[k + 1] = y; out[k + 2] = z; out[k + 3] = ww; out[k + 4] = v1[0] - v2[0]; out[k + 5] = v1[1] - v2[1]; out[k + 6] = v1[2] - v2[2]; out[k + 7] = 0;
  }
}
pose.A = new Float64Array(12); pose.limb = limb;
function limb(b, B, dx, dy, dz, bx, by, bz) { aim(q1, 0, dx, dy, dz, bx, by, bz); const i = b * 4, v = B.inv; mul(Q, i, q1[0], q1[1], q1[2], q1[3], v[i], v[i + 1], v[i + 2], v[i + 3]); }
function turnAbout(b, yaw, pitch, rest) {     // a foot: undo its rest yaw, pitch it, turn it to where it points
  const y = yaw / 2, p = pitch / 2, r = rest / 2, a = sin(y), c = cos(y), d = sin(p), e = cos(p);
  mul(q1, 0, 0, a, 0, c, d, 0, 0, e); mul(Q, b * 4, q1[0], q1[1], q1[2], q1[3], 0, sin(r), 0, cos(r));
}
// The world place of a point of the body (rest pose x, y, z, on bone b) after pose() wrote it at o.
export function place(res, out, o, b, x, y, z) { const k = o + b * 8; spin(res, out[k], out[k + 1], out[k + 2], out[k + 3], x, y, z); res[0] += out[k + 4]; res[1] += out[k + 5]; res[2] += out[k + 6]; return res; }
export { PELVIS, CHEST, HEAD, ARM, LEG, ang, mix, sat, smooth, aim, mul, spin, turn };
