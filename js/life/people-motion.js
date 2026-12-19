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
  let l = 1 / (hypot(dx, dy, dz) || 1); const yx = -dx * l, yy = -dy * l, yz = -dz * l;
  let k = bx * yx + by * yy + bz * yz, zx = bx - k * yx, zy = by - k * yy, zz = bz - k * yz; l = 1 / (hypot(zx, zy, zz) || 1); zx *= l; zy *= l; zz *= l;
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
  B.palm = extra.palm ?? .6;
  for (const [s, g] of B.side.entries()) g.hang = Math.asin(min(.3, max(.04, ((extra.hip || .17) + .035 - abs(J[ARM[s] * 3])) / (g.ua + g.fa))));   // the arms hang just clear of the hips
  return B;
}

// ---------- footprints ----------
export const strideOf = (B, v) => (v < 2.2 ? .70 + .54 * v : 1.888 + .52 * (v - 2.2)) * B.leg / .86;
const downFor = v => mix(.62, .38, smooth((v - 1.9) / .9));   // the part of a stride one foot is on the ground
// The shape of the walk, fitted so that hip and knee follow the angles measured on real walkers (level ground, about 1.3 m/s):
// land: how far short of the middle a foot comes down; top, bob, dip: height, fall and timing of the hips; roll, push: when the heel
// starts to rise and how far; go, slow: how fast a foot sets off and arrives; hold: how long it hangs; lift: how high; turn: the pelvis
export const GAIT = { land: .048, top: 1.006, bob: .80, dip: .084, roll: .686, push: -1.35, go: 1.2, slow: .01, hold: 3.3, lift: .031, turn: .07 };
const PITCH0 = .30;                            // toes up as the heel lands
const CATCH = .3;                              // how much quicker a step may go when the body has got ahead of the stride

// Fields a walker carries: ph (0..1, left heel lands at 0, right at .5), still (0 walking .. 1 standing), held (has come to rest), and per foot
// fx fz fh fy (where it stands), nx nz nh ny (where it lands next), up (in the air).
// Someone already walking gets their feet where the stride has them, not side by side.
export function feet(a, B, ground) {
  const down = downFor(a.v), stride = a.v < .1 ? 0 : strideOf(B, a.v) * (a.size || 1) * a.stride, c = cos(a.h), n = sin(a.h);
  for (let s = 0; s < 2; s++) {
    const o = (s ? 1 : -1) * B.half * (a.size || 1) * a.foot * 1.1, p = wrap(a.ph - s * .5), air = stride > 0 && p >= down, l = (down * .5 - GAIT.land - (air ? down : p)) * stride, to = air ? (1 - p + down * .5 - GAIT.land) * stride : l;
    a.fx[s] = a.x + c * o + n * l; a.fz[s] = a.z + n * o - c * l; a.nx[s] = a.x + c * o + n * to; a.nz[s] = a.z + n * o - c * to;
    a.fh[s] = a.nh[s] = a.h + (s ? a.toe : -a.toe); a.fy[s] = ground(a.fx[s], a.fz[s]); a.ny[s] = air ? ground(a.nx[s], a.nz[s]) : a.fy[s]; a.up[s] = air ? 1 : 0;
  }
  a.gv = a.v;
}
const wrap = t => t - Math.floor(t), ang = t => { t = (t + Math.PI) % TAU; return (t < 0 ? t + TAU : t) - Math.PI; };
// Moves the gait on by dt. a.x a.z a.h a.v must already hold the body's new place. vx, vz: its velocity.
export function step(a, B, dt, vx, vz, ground) {
  const fast = hypot(vx, vz), most = min(3.6, a.v + .8); if (fast > most) { vx *= most / fast; vz *= most / fast; }   // being pushed aside is not a faster walk
  a.gv += (min(fast, most) - a.gv) * min(1, dt * 8);
  const v = a.gv, down = downFor(v), rx = cos(a.h), rz = sin(a.h), half = B.half * (a.size || 1) * a.foot, stride = strideOf(B, v) * (a.size || 1) * a.stride;
  let off = 0;                                 // how badly the feet fit the body if it stopped here
  for (let s = 0; s < 2; s++) { const o = (s ? 1 : -1) * half * 1.1; off = max(off, hypot(a.fx[s] - a.x - rx * o, a.fz[s] - a.z - rz * o), abs(ang(a.fh[s] - a.h)) * .28); }
  const bothDown = !a.up[0] && !a.up[1], rest = v < .06 && bothDown && off < (a.still > .5 ? .16 : .09);
  a.still += ((rest ? 1 : 0) - a.still) * min(1, dt * (rest ? 6 : 12));
  if (rest) { a.held = 1; return; }
  if (a.held) {              // set off with the foot that lags furthest behind
    const back = s => (a.fx[s] - a.x) * sin(a.h) - (a.fz[s] - a.z) * cos(a.h) - abs(ang(a.fh[s] - a.h)) * .2;
    a.ph = back(0) < back(1) ? down - .09 : wrap(.5 + down - .09); a.held = 0;
  }
  let rate = max(v / stride, v < .5 ? .62 : .5);
  for (let s = 0; s < 2; s++) if (!a.up[s]) {   // a leg left too far behind is picked up sooner
    const lag = hypot(a.fx[s] - a.x, a.fz[s] - a.z) - (.5 * down * stride + .06); if (lag > 0) rate *= 1 + min(2, lag * 22);
  }
  if (bothDown || a.up[0] !== a.up[1]) {       // the body is further on than the stride is (setting off): the stride catches up, with a short quick step
    const s = a.up[0] ? 1 : a.up[1] ? 0 : wrap(a.ph) < wrap(a.ph - .5) ? 0 : 1, p = wrap(a.ph - s * .5), late = (a.x - a.fx[s]) * sin(a.h) - (a.z - a.fz[s]) * cos(a.h) - (p - down * .5 + GAIT.land) * stride;
    if (p < down && late > .06) rate *= 1 + min(CATCH, (late - .06) * 5);
  }
  a.ph = wrap(a.ph + dt * rate);
  for (let s = 0; s < 2; s++) {
    const p = wrap(a.ph - s * .5);
    if (p >= down) {                           // in the air: aim for where the hips will be half a stance after landing
      if (!a.up[s]) a.up[s] = 1;
      const u = (p - down) / (1 - down);
      if (u < .8 || a.nx[s] === a.fx[s]) {
        const t = (1 - p + down * .5 - GAIT.land) / rate, o = (s ? 1 : -1) * half * (1 - .35 * smooth((v - 2) / 1.5)), k = u < .25 ? 1 : min(1, dt * 14);
        const tx = a.x + vx * t + rx * o, tz = a.z + vz * t + rz * o;
        a.nx[s] += (tx - a.nx[s]) * k; a.nz[s] += (tz - a.nz[s]) * k; a.nh[s] = a.h + a.wh * min(t, .3) + (s ? a.toe : -a.toe); a.ny[s] = ground(a.nx[s], a.nz[s]);
      }
    } else if (a.up[s]) { a.up[s] = 0; a.fx[s] = a.nx[s]; a.fz[s] = a.nz[s]; a.fh[s] = a.nh[s]; a.fy[s] = a.ny[s]; a.steps++; }
  }
}

// Ankle of a foot that is down, from its footprint: rolls on over the heel, flat, then the ball. Writes F: along, up, pitch, toes.
const F = new Float64Array(4);
function roll(g, p, down, still, soft, size) {
  let t = 0;
  if (p < .11) t = PITCH0 * soft * (1 - smooth(p / .11));
  else if (p > down * GAIT.roll) { const u = (p - down * GAIT.roll) / (down * (1 - GAIT.roll)); t = GAIT.push * soft * u * u * (1.6 - .6 * u); }
  t *= 1 - still;
  const c = cos(t), s = sin(t);
  if (t >= 0) { F[0] = -g.back + g.back * c - g.ank * s; F[1] = g.back * s + g.ank * c; F[3] = t; }
  else { const h = g.ank - g.ballY; F[0] = g.fore - g.fore * c - h * s; F[1] = g.ballY - g.fore * s + h * c; F[3] = 0; }
  F[0] *= size; F[1] *= size; F[2] = t;
}

// ---------- the pose ----------
// a: the walker (see step), plus  y (ground under the hips), lean, wh (turn rate), look, nod, armL/armR { k, x, y, z, out } wrist targets
//    in chest space with weight k, sit (0..1), seat (height), fall (0..1), fx.. ; tilt axis tx, tz; sway seed
// out: Float32Array, o: where the 19 x 8 floats go.
const SH = new Float64Array(3);
export function pose(a, B, out, o) {
  const size = a.size || 1;
  const v = a.gv, run = smooth((v - 1.9) / .9), w = 1 - a.still, ph = a.ph, down = downFor(v), c1 = cos(ph * TAU), J = B.J, pace = sat(v / 1.4);
  const ch = cos(a.h), shh = sin(a.h), sitting = a.sit, fall = a.fall;
  // feet, in body space
  const A = pose.A, soft = mix(.62, 1, pace);
  for (let s = 0; s < 2; s++) {
    const g = B.side[s], p = wrap(ph - s * .5), k = s * 6;
    let wx, wz, wy, yaw, pitch, toe;
    if (!a.up[s]) {
      roll(g, p < down ? p : down, down, a.still, soft, size); yaw = a.fh[s]; wx = a.fx[s] + sin(yaw) * F[0]; wz = a.fz[s] - cos(yaw) * F[0]; wy = a.fy[s] + F[1]; pitch = F[2]; toe = F[3];
    } else {
      const u = sat((p - down) / (1 - down)), e = u * u * (3 - 2 * u) + w * (1 - run) * u * (1 - u) * (GAIT.go * (1 - u) - GAIT.slow * u), h0 = a.fh[s], h1 = a.nh[s];
      roll(g, down, down, a.still, soft, size); const ax = a.fx[s] + sin(h0) * F[0], az = a.fz[s] - cos(h0) * F[0], ay = a.fy[s] + F[1], p0 = F[2];
      roll(g, 0, down, 0, soft, size); const bx = a.nx[s] + sin(h1) * F[0], bz = a.nz[s] - cos(h1) * F[0], by = a.ny[s] + F[1];
      const far = min(1, hypot(bx - ax, bz - az) / .5);
      wx = mix(ax, bx, e); wz = mix(az, bz, e); wy = mix(ay, by, smooth(u * 1.15)) + sin(Math.PI * u) * (mix(.018, GAIT.lift, far) + run * .12) + max(0, a.ny[s] - a.fy[s]) * sin(Math.PI * min(1, u * 1.3)) * .5;
      pitch = mix(p0, F[2], 1 - (1 - u) ** mix(GAIT.hold, 2.4, run)) - run * .5 * sin(Math.PI * u) ** 2; toe = pitch < 0 ? mix(0, pitch, min(1, u * 4)) : pitch; yaw = h0 + ang(h1 - h0) * smooth(u);
    }
    const dx = (wx - a.x) / size, dz = (wz - a.z) / size; A[k] = dx * ch + dz * shh; A[k + 2] = -dx * shh + dz * ch; A[k + 1] = (wy - a.y) / size; A[k + 3] = ang(yaw - a.h); A[k + 4] = pitch; A[k + 5] = toe;
  }
  // hips: over the feet, dipping when both are down and rising over the straight leg
  const reach = .232 * strideOf(B, v) * a.stride, top = B.hipY * mix(GAIT.top, .955, run) - .003, bob = mix(GAIT.bob * max(.004, top - B.ank - .017 * soft - sqrt(max(.01, B.leg * B.leg - reach * reach)) + .004), .045, run) * w;
  let hip = top - bob * (.5 + .5 * cos((ph - mix(GAIT.dip, .17, run)) * 2 * TAU)) + sin(a.t * 1.7 + a.seed) * .0015;
  const side = sin((ph - .06) * TAU), px = -side * .021 * a.sway * w * (1 - run * .5) + sin(a.t * .43 + a.seed) * .012 * a.still * (1 - sitting);
  const py = -GAIT.turn * c1 * w * mix(.75, 1.2, pace), list = -.062 * side * w * a.sway;
  hip = mix(hip, a.seat + .06, sitting) - a.crouch * B.hipY;
  for (let s = 0; s < 2; s++) if (fall < .01) {   // never higher than a planted leg can reach, and already on the way down to the one about to land
    const hx = px + J[LEG[s] * 3] - A[s * 6], hz = -A[s * 6 + 2], L = B.leg * mix(.9985, .996, w), K = mix(.004, .05, w), soon = a.up[s] ? (1 - wrap(ph - s * .5)) * .22 : 0, lim = A[s * 6 + 1] + sqrt(max(.01, L * L - hx * hx - hz * hz)) + soon, k = sat(.5 + (lim - hip) / K); hip = mix(lim, hip, k) - K * .5 * k * (1 - k);   // the lower of the two, without a corner
  }
  const lean = a.lean + .03 * pace + .13 * run;   // forward
  turn(Q, PELVIS * 4, -lean * .5 - a.crouch * .5, py, list);
  P[0] = px; P[1] = hip + B.drop; P[2] = 0;
  turn(Q, SPINE * 4, -lean * .8 - a.crouch * .9 + .02 * a.still, py * .1 - a.wh * .05, list * .2 - a.wh * .03 * v);
  turn(Q, CHEST * 4, -lean - a.crouch * 1.1 + sin(a.t * 1.7 + a.seed) * .006, -py * .75 - a.wh * .09 + a.chest, -list * .35 - a.wh * .035 * v);
  const look = a.look;
  turn(Q, NECK * 4, -lean * .5 - a.crouch * .4 + a.nod * .4, a.chest * .6 + look * .45, 0);
  turn(Q, HEAD * 4, -lean * .15 - a.crouch * .2 + a.nod + .012 * cos(ph * 2 * TAU) * w, a.chest * .4 + look, look * .06);
  const hang = (b, par) => { const i = par * 3, j = b * 3, q = par * 4; spin(v1, Q[q], Q[q + 1], Q[q + 2], Q[q + 3], J[j] - J[i], J[j + 1] - J[i + 1], J[j + 2] - J[i + 2]); P[j] = P[i] + v1[0]; P[j + 1] = P[i + 1] + v1[1]; P[j + 2] = P[i + 2] + v1[2]; };
  hang(SPINE, PELVIS); hang(CHEST, SPINE); hang(NECK, CHEST); hang(HEAD, NECK);
  // legs
  for (let s = 0; s < 2; s++) {
    const b = LEG[s], g = B.side[s], k = s * 6; hang(b, PELVIS);
    const hx = P[b * 3], hy = P[b * 3 + 1], hz = P[b * 3 + 2], yaw = A[k + 3];
    let dx = A[k] - hx, dy = A[k + 1] - hy, dz = A[k + 2] - hz;
    if (fall > 0) { const sx = s ? 1 : -1; dx = mix(dx, sx * (.07 + .05 * a.limp), fall); dy = mix(dy, -(B.leg * (s ? .90 : .97)), fall); dz = mix(dz, s ? -.12 : .05, fall); }
    let d = hypot(dx, dy, dz); const far = (g.th + g.sn) * .9985; if (d > far) { const f = far / d; dx *= f; dy *= f; dz *= f; d = far; }
    const c = sat((g.th * g.th + d * d - g.sn * g.sn) / (2 * g.th * d)), x = g.th * c, y = g.th * sqrt(1 - c * c), ux = dx / d, uy = dy / d, uz = dz / d;
    let fx = sin(yaw * .7) + (s ? .04 : -.04), fy = 0, fz = -cos(yaw * .7); const f = fx * ux + fy * uy + fz * uz; fx -= f * ux; fy -= f * uy; fz -= f * uz; const l = 1 / (hypot(fx, fy, fz) || 1);
    const kx = hx + ux * x + fx * l * y, ky = hy + uy * x + fy * l * y, kz = hz + uz * x + fz * l * y, bx = -sin(yaw * .7), bz = cos(yaw * .7);
    limb(b, B, kx - hx, ky - hy, kz - hz, bx, .0, bz); P[b * 3 + 3] = kx; P[b * 3 + 4] = ky; P[b * 3 + 5] = kz;
    limb(b + 1, B, hx + dx - kx, hy + dy - ky, hz + dz - kz, bx, .0, bz); P[b * 3 + 6] = hx + dx; P[b * 3 + 7] = hy + dy; P[b * 3 + 8] = hz + dz;
    turnAbout(b + 2, -yaw, mix(A[k + 4], -.5, fall), g.yaw); hang(b + 3, b + 2); turnAbout(b + 3, -yaw, mix(A[k + 5], -.5, fall), g.yaw);
  }
  // arms: swing against the legs, or reach for something
  for (let s = 0; s < 2; s++) {
    const b = ARM[s], g = B.side[s], sx = s ? 1 : -1, t = s ? a.armR : a.armL, q = CHEST * 4; hang(b, CHEST);
    const beat = cos((ph - s * .5 - .02) * TAU), amp = mix(.30, .50, run) * pace * w * a.swing, flex = -beat * amp + mix(-.02, -.10, pace * w) + run * .20, bend = .13 + a.bend + (.14 - .16 * beat) * pace * w + run * 1.08, ab = g.hang + a.wide;
    let ux = sx * sin(ab), uy = -cos(ab) * cos(flex), uz = -cos(ab) * sin(flex), e = flex + bend, fx = sx * (sin(ab) * .55 - run * .25), fy = -cos(e), fz = -sin(e), bx = 0, by = -sin(flex), bz = cos(flex), cy = -sin(e), cz = cos(e);   // b, c: the back of the upper arm and of the forearm
    { const l = hypot(Q[q + 1], Q[q + 3]) || 1, qy = Q[q + 1] / l, qw = Q[q + 3] / l; spin(v1, 0, qy, 0, qw, ux, uy, uz); ux = v1[0]; uz = v1[2]; spin(v1, 0, qy, 0, qw, fx, fy, fz); fx = v1[0]; fz = v1[2]; }
    if (t.k > .001) {                          // two-bone reach towards a point in chest space
      spin(v1, Q[q], Q[q + 1], Q[q + 2], Q[q + 3], t.x * sx - J[b * 3], t.y + J[CHEST * 3 + 1] - J[b * 3 + 1], t.z - J[b * 3 + 2]);
      let dx = v1[0], dy = v1[1], dz = v1[2], d = hypot(dx, dy, dz); const far = (g.ua + g.fa) * .995; if (d > far) { dx *= far / d; dy *= far / d; dz *= far / d; d = far; }
      const c = max(-1, min(1, (g.ua * g.ua + d * d - g.fa * g.fa) / (2 * g.ua * d))), x = g.ua * c, y = g.ua * sqrt(1 - c * c);
      let ex = sx * t.out, ey = -1, ez = .35; const f = (ex * dx + ey * dy + ez * dz) / d; ex -= f * dx / d; ey -= f * dy / d; ez -= f * dz / d; const l = 1 / (hypot(ex, ey, ez) || 1);
      const kx = dx / d * x + ex * l * y, ky = dy / d * x + ey * l * y, kz = dz / d * x + ez * l * y, k = t.k;
      ux = mix(ux, kx / g.ua, k); uy = mix(uy, ky / g.ua, k); uz = mix(uz, kz / g.ua, k); fx = mix(fx, (dx - kx) / g.fa, k); fy = mix(fy, (dy - ky) / g.fa, k); fz = mix(fz, (dz - kz) / g.fa, k); bx = mix(bx, ex * l, k); by = mix(by, ey * l, k); bz = mix(bz, ez * l, k); cy = mix(cy, ey * l, k); cz = mix(cz, ez * l, k);
    }
    if (fall > 0) { ux = mix(ux, sx * .75, fall); uy = mix(uy, -.62 + s * .5, fall); uz = mix(uz, -.12, fall); fx = mix(fx, sx * .35, fall); fy = mix(fy, -.6 + s * 1.3, fall); fz = mix(fz, -.25, fall); }
    limb(b, B, ux, uy, uz, bx, by, bz); let l = g.ua / (hypot(ux, uy, uz) || 1); P[b * 3 + 3] = P[b * 3] + ux * l; P[b * 3 + 4] = P[b * 3 + 1] + uy * l; P[b * 3 + 5] = P[b * 3 + 2] + uz * l;
    limb(b + 1, B, fx, fy, fz, bx, cy, cz); l = g.fa / (hypot(fx, fy, fz) || 1); P[b * 3 + 6] = P[b * 3 + 3] + fx * l; P[b * 3 + 7] = P[b * 3 + 4] + fy * l; P[b * 3 + 8] = P[b * 3 + 5] + fz * l;
    { const i = (b + 1) * 4, r = (b + 2) * 3, t2 = sx * -.5 * B.palm * (1 - t.k) * (1 - run), k = sin(t2) / g.fa;   // the palm turned to the back of it, about the line of the forearm
      mul(Q, i + 4, Q[i], Q[i + 1], Q[i + 2], Q[i + 3], (J[r] - J[r - 3]) * k, (J[r + 1] - J[r - 2]) * k, (J[r + 2] - J[r - 1]) * k, cos(t2)); }
  }
  // into the street: heading, and the tilt of someone who is going down
  q2[0] = 0; q2[1] = sin(-a.h / 2); q2[2] = 0; q2[3] = cos(a.h / 2); let lift = 0;
  if (a.tilt > .001) { const r = sin(a.tilt / 2); q1[0] = a.ax * r; q1[1] = 0; q1[2] = a.az * r; q1[3] = cos(a.tilt / 2); mul(q2, 0, q1[0], q1[1], q1[2], q1[3], q2[0], q2[1], q2[2], q2[3]); lift = .125 * sin(a.tilt); }
  for (let b = 0; b < BONES.length; b++) {
    const i = b * 4, j = b * 3, k = o + b * 8;
    mul(q1, 0, q2[0], q2[1], q2[2], q2[3], Q[i], Q[i + 1], Q[i + 2], Q[i + 3]); const l = 1 / (hypot(q1[0], q1[1], q1[2], q1[3]) || 1), x = q1[0] * l, y = q1[1] * l, z = q1[2] * l, ww = q1[3] * l;
    spin(v1, q2[0], q2[1], q2[2], q2[3], P[j], P[j + 1], P[j + 2]); spin(v2, x, y, z, ww, J[j], J[j + 1], J[j + 2]);
    out[k] = x; out[k + 1] = y; out[k + 2] = z; out[k + 3] = ww; out[k + 4] = v1[0] - v2[0]; out[k + 5] = v1[1] + lift - v2[1]; out[k + 6] = v1[2] - v2[2]; out[k + 7] = 0;
  }
}
pose.A = new Float64Array(12);
function limb(b, B, dx, dy, dz, bx, by, bz) { aim(q1, 0, dx, dy, dz, bx, by, bz); const i = b * 4, v = B.inv; mul(Q, i, q1[0], q1[1], q1[2], q1[3], v[i], v[i + 1], v[i + 2], v[i + 3]); }
function turnAbout(b, yaw, pitch, rest) {     // a foot: undo its rest yaw, pitch it, turn it to where it points
  const y = yaw / 2, p = pitch / 2, r = rest / 2, a = sin(y), c = cos(y), d = sin(p), e = cos(p);
  mul(q1, 0, 0, a, 0, c, d, 0, 0, e); mul(Q, b * 4, q1[0], q1[1], q1[2], q1[3], 0, sin(r), 0, cos(r));
}
// The world place of a point of the body (rest pose x, y, z, on bone b) after pose() wrote it at o.
export function place(res, out, o, b, x, y, z) { const k = o + b * 8; spin(res, out[k], out[k + 1], out[k + 2], out[k + 3], x, y, z); res[0] += out[k + 4]; res[1] += out[k + 5]; res[2] += out[k + 6]; return res; }
export { PELVIS, CHEST, HEAD, ARM, LEG, ang, mix, sat, smooth };
