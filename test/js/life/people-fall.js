// Hit by your car: the flight, the tumble, lying there and getting up again. people.js says when, this says how.
//
// Not a full ragdoll. The trunk is one rigid body (five round points touch the ground, the walls and your car); the head,
// the arms and the legs follow it towards a loose pose, each late in its own way, and fall flat where the ground is. So
// limbs trail, settle and never knot. Getting up is posed: hips, feet and hands go through a few places in turn and the
// joints are solved from those, the way people-motion.js does it for walking.
//
// World axes, metres. A bone's turn is its turn away from the rest pose, as in people-motion.js. Nothing is allocated
// but one record per body on the ground, and those are used again.
import { BONES, aim, mul, spin, turn, pose, ang, mix, sat, smooth, ARM, LEG } from './people-motion.js';

const { sin, cos, sqrt, min, max, abs, hypot, exp } = Math, N = BONES.length;
export const AIR = 0, LIE = 1, RISE = 2, DONE = 3;
const G = 9.81, STEP = 1 / 120;
const LIMB = [ARM[0], ARM[1], LEG[0], LEG[1]], BEND = [1, 1, -1, -1];     // elbows bend forward, knees backward
const v = new Float64Array(3), u = new Float64Array(3), q = new Float64Array(4), k4 = new Float64Array(4), P = new Float64Array(N * 3), K = { S: new Float64Array(16), U: new Float64Array(16), f: new Float64Array(4) };

// o[i..] goes the share t of the way to b[j..], the short way round.
function near(o, i, b, j, t) {
  const s = o[i] * b[j] + o[i + 1] * b[j + 1] + o[i + 2] * b[j + 2] + o[i + 3] * b[j + 3] < 0 ? -t : t; let l = 0;
  for (let k = 0; k < 4; k++) { o[i + k] += b[j + k] * s - o[i + k] * t; l += o[i + k] * o[i + k]; } l = 1 / (sqrt(l) || 1);
  for (let k = 0; k < 4; k++) o[i + k] *= l;
}
// Turns o[i..] by the least that brings the direction a to b (both of length 1).
function swing(o, i, ax, ay, az, bx, by, bz) {
  const w = 1 + ax * bx + ay * by + az * bz; if (w < 1e-4) return;
  const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = 1 / hypot(x, y, z, w);
  mul(o, i, x * l, y * l, z * l, w * l, o[i], o[i + 1], o[i + 2], o[i + 3]);
}

// ---------- loose poses, in the frame of the hips: x right, y to the head, z to the back ----------
function loose(trunk, limbs) {                 // trunk: pitch, yaw, roll of spine, chest, neck, head; limbs: which way, where its back is, bend
  const A = { S: new Float64Array(16), U: new Float64Array(16), f: new Float64Array(4) };
  trunk.forEach((t, i) => turn(A.S, i * 4, t[0], t[1], t[2])); limbs.forEach(([d, b, f], i) => { aim(A.U, i * 4, ...d, ...b); A.f[i] = f; }); return A;
}
const FLY = loose([[.10, .05, 0], [.14, .08, .04], [.08, 0, 0], [.10, .1, 0]], [[[-.85, .30, -.30], [0, -.7, .6], .55], [[.78, -.15, -.50], [0, -.8, .3], .85], [[-.20, -1, -.50], [0, 0, 1], .85], [[.22, -1, .30], [0, 0, 1], .5]]);
const ROLL = loose([[-.2, 0, 0], [-.24, 0, 0], [-.16, 0, 0], [-.16, 0, 0]], [[[-.60, -.45, -.60], [-.2, 0, 1], 1.1], [[.60, -.2, -.65], [.2, 0, 1], 1.25], [[-.22, -.85, -.62], [0, 0, 1], 1.15], [[.16, -.95, -.28], [0, 0, 1], .75]]);
const BACK = loose([[.02, .03, .05], [.02, .04, .05], [.02, .2, 0], [.04, .45, .05]], [[[-.90, -.35, 0], [.2, -1, 0], .95], [[.52, -.85, 0], [.85, .52, 0], .35], [[-.17, -1, 0], [0, 0, 1], .08], [[.42, -.90, 0], [-.75, -.35, .5], .9]]);
const FRONT = loose([[.02, -.04, .05], [.04, -.06, .04], [.06, -.4, 0], [.08, -.75, 0]], [[[-.78, .58, 0], [-.6, -.78, 0], 1.25], [[.42, -.9, 0], [-.9, -.42, 0], .4], [[-.15, -1, 0], [0, 0, 1], .1], [[.46, -.88, 0], [-.8, -.45, .4], .85]]);
const NAMES = ['S', 'U', 'f'];

const spare = [];
const make = () => ({ phase: AIR, t: 0, at: 0, calm: 0, p: new Float64Array(3), v: new Float64Array(3), R: new Float64Array(4), w: new Float64Array(3),
  S: new Float64Array(16), U: new Float64Array(16), f: new Float64Array(4), fv: new Float64Array(4), bob: new Float64Array(2), bobV: new Float64Array(2), was: new Float64Array(3), toe: new Float64Array(2),
  Q: new Float64Array(N * 4), from: new Float64Array(N * 4), keep: new Float64Array(3), out: new Float32Array(N * 8), key: new Float64Array(7 * 16), flat: 0, wall: 0, hard: false, hold: 0, car: false, over: 0, seed: 0, sup: false, h: 0, sx: 0, sz: 0, quick: 1, still: 0, ground: 0, fade: 1, watched: 0, on: 0, flatness: 0, way: new Float64Array(16), last: new Float64Array(32) });
export const release = T => { if (T && spare.length < 16) spare.push(T); };

// ---------- the blow ----------
// blow: { vx, vz (your car), fx, fz (its way forward), off (-1..1: where across its front), side (a glancing blow: -1, 0, 1), light (a bicycle) }
// The body starts exactly as it was drawn: pose() is asked once more, and everything goes on from there.
export function launch(a, B, blow) {
  const T = spare.pop() || make(), s = a.size, J = B.J, speed = hypot(blow.vx, blow.vz);
  pose(a, B, T.out, 0); take(T, a, B); T.phase = AIR; T.t = T.at = T.calm = T.flat = T.wall = T.still = T.ground = T.watched = T.over = T.on = 0; T.fade = 1; T.car = !blow.light; T.seed = a.seed; T.hard = speed > 16.5; T.hold = 1 + a.limp * 1.4 + min(1, speed / 16);
  T.R.set(T.Q.subarray(0, 4)); T.bob.fill(0); T.bobV.fill(0); T.fv.fill(0); T.toe.fill(-.2); T.w.fill(0);
  for (let i = 0; i < 4; i++) {                // trunk: each turn on top of the one below; limbs: where they point, and their bend
    const b = (i + 1) * 4, d = b - 4; mul(T.S, i * 4, -T.Q[d], -T.Q[d + 1], -T.Q[d + 2], T.Q[d + 3], T.Q[b], T.Q[b + 1], T.Q[b + 2], T.Q[b + 3]);
    const g = LIMB[i] * 4, n = B.inv; mul(T.U, i * 4, T.Q[g], T.Q[g + 1], T.Q[g + 2], T.Q[g + 3], -n[g], -n[g + 1], -n[g + 2], n[g + 3]);
    mul(q, 0, T.Q[g + 4], T.Q[g + 5], T.Q[g + 6], T.Q[g + 7], -n[g + 4], -n[g + 5], -n[g + 6], n[g + 7]); spin(v, q[0], q[1], q[2], q[3], 0, -1, 0); spin(u, T.U[i * 4], T.U[i * 4 + 1], T.U[i * 4 + 2], T.U[i * 4 + 3], 0, -1, 0);
    T.f[i] = Math.acos(max(-1, min(1, v[0] * u[0] + v[1] * u[1] + v[2] * u[2])));
  }
  const x = blow.fx * Math.sign(blow.vx * blow.fx + blow.vz * blow.fz || 1), z = blow.fz * Math.sign(blow.vx * blow.fx + blow.vz * blow.fz || 1), rx = -z, rz = x;   // the way the car goes, and its right
  const e = min(speed, 27), fast = smooth((e - 13) / 8), mid = smooth((e - 4.5) / 4), r1 = (a.seed * 37.7) % 1 * 2 - 1, r2 = (a.seed * 91.3) % 1 * 2 - 1;
  let on = e * mix(mix(1.02, .74, mid), .62, fast), up = mix(.7 + e * .13, 1.7 + e * .165, mid) + fast * .7, out = blow.off * (.8 + e * .06) + r1 * .3, tip = mix(1.5, 1.6 + e * .24, mid) + fast * 1.3, yaw = blow.off * (1 + e * .10) + r2 * .6, roll = r1 * .5;
  if (blow.side) { on = e * .42; up = .9 + e * .10; out = blow.side * (1.4 + e * .20); tip = .8 + e * .06; yaw = blow.side * (2.5 + e * .16); roll = blow.side * (1 + e * .05); }
  if (blow.light) { on *= .6; up *= .55; out += Math.sign(out || 1) * .8; tip *= .5; }
  if (!blow.side && mid < 1) out += Math.sign(blow.off || r1) * .7 * (1 - mid);   // at a crawl they fall to the side, out of the way of the wheels
  T.v[0] = x * on + rx * out; T.v[1] = up; T.v[2] = z * on + rz * out;
  // the legs go with the bumper, the head comes back over the bonnet
  T.w[0] = -z * tip + x * roll; T.w[1] = -yaw; T.w[2] = x * tip + z * roll;
  for (let i = 0; i < 4; i++) T.fv[i] = (2 + e * .12) * (i & 1 ? 1 : .6);
  T.way.fill(0); for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) T.last[i * 4 + k] = T.Q[(LIMB[i >> 1] + (i & 1)) * 4 + k];
  T.bobV[0] = 2 + e * .2; T.bobV[1] = -blow.off * 2; T.was.set(T.w);
  return T;
}
// Reads the turns and the place of the hips back out of a drawn pose.
function take(T, a, B) {
  const o = T.out, s = a.size, J = B.J; for (let b = 0; b < N; b++) for (let i = 0; i < 4; i++) T.Q[b * 4 + i] = o[b * 8 + i];
  spin(v, o[0], o[1], o[2], o[3], J[0], J[1], J[2]); T.p[0] = a.x + (o[4] + v[0]) * s; T.p[1] = a.y + (o[5] + v[1]) * s; T.p[2] = a.z + (o[6] + v[2]) * s;
}

// ---------- the body from its turns ----------
const hang = (T, J, s, b, par) => { const i = par * 4, Q = T.Q; spin(v, Q[i], Q[i + 1], Q[i + 2], Q[i + 3], J[b * 3] - J[par * 3], J[b * 3 + 1] - J[par * 3 + 1], J[b * 3 + 2] - J[par * 3 + 2]); P[b * 3] = P[par * 3] + v[0] * s; P[b * 3 + 1] = P[par * 3 + 1] + v[1] * s; P[b * 3 + 2] = P[par * 3 + 2] + v[2] * s; };
function chain(T, J, s) {                      // every joint, from the turns in T.Q
  P[0] = T.p[0]; P[1] = T.p[1]; P[2] = T.p[2];
  for (let b = 1; b < N; b++) hang(T, J, s, b, b === 5 || b === 8 ? 2 : b === 11 || b === 15 ? 0 : b - 1);
}
// One limb: upper part U, lower part by its bend, both laid on the ground when they would go through it, and let down to it as the body comes to rest.
const tipR = [.045, .045, .075, .075], endR = [.035, .035, .065, .065];
function limb(T, B, s, i, env) {
  const b = LIMB[i], J = B.J, S = B.side[i & 1], U = T.U, n = B.inv, Q = T.Q, leg = i > 1, la = (leg ? S.th : S.ua) * s, lb = (leg ? S.sn : S.fa + .13) * s; hang(T, J, s, b, leg ? 0 : 2);
  const x = P[b * 3], y = P[b * 3 + 1], z = P[b * 3 + 2];
  spin(u, U[i * 4], U[i * 4 + 1], U[i * 4 + 2], U[i * 4 + 3], 0, -1, 0); lay(T, env, U, i * 4, x, y, z, la, tipR[i] * s, i * 2);
  let j = i * 4; mul(Q, b * 4, U[j], U[j + 1], U[j + 2], U[j + 3], n[b * 4], n[b * 4 + 1], n[b * 4 + 2], n[b * 4 + 3]);
  const ex = x + u[0] * la, ey = y + u[1] * la, ez = z + u[2] * la, h = T.f[i] * BEND[i] / 2;
  mul(q, 0, U[j], U[j + 1], U[j + 2], U[j + 3], sin(h), 0, 0, cos(h)); spin(u, q[0], q[1], q[2], q[3], 0, -1, 0); lay(T, env, q, 0, ex, ey, ez, lb, endR[i] * s, 8 + i * 2);
  const c = (b + 1) * 4; mul(Q, c, q[0], q[1], q[2], q[3], n[c], n[c + 1], n[c + 2], n[c + 3]);
  P[b * 3 + 3] = ex; P[b * 3 + 4] = ey; P[b * 3 + 5] = ez; const lw = leg ? lb : S.fa * s; P[b * 3 + 6] = ex + u[0] * lw; P[b * 3 + 7] = ey + u[1] * lw; P[b * 3 + 8] = ez + u[2] * lw;
  if (!leg) { for (let k = 0; k < 4; k++) Q[c + 4 + k] = Q[c + k]; return; }
  // the foot hangs, and gives way where its toes meet the ground
  const k = i - 2, w = T.toe, gnd = env.floor(P[b * 3 + 6], P[b * 3 + 8]), toe = tip => { mul(Q, c + 4, Q[c], Q[c + 1], Q[c + 2], Q[c + 3], sin(tip / 2), 0, 0, cos(tip / 2)); spin(v, Q[c + 4], Q[c + 5], Q[c + 6], Q[c + 7], J[(b + 3) * 3] - J[(b + 2) * 3], J[(b + 3) * 3 + 1] - J[(b + 2) * 3 + 1], (J[(b + 3) * 3 + 2] - J[(b + 2) * 3 + 2]) * 1.6); return P[b * 3 + 7] + v[1] * s - gnd; };
let want = -.45; for (let m = 0; m < 12 && toe(want) < .03; m++) want -= .1;
  w[k] += (want - w[k]) * .16; toe(w[k]); for (let m = 0; m < 4; m++) Q[c + 8 + m] = Q[c + 4 + m];
  w[k] += (want - w[k]) * .25; toe(w[k]); for (let m = 0; m < 4; m++) Q[c + 8 + m] = Q[c + 4 + m];
}
function lay(T, env, o, i, x, y, z, l, r, m) { // u: where it points; the far end stays r above what is below it. m: which way it lay last, for a limb that points straight down
  const W = T.way; let hx = u[0] + W[m] * .35, hz = u[2] + W[m + 1] * .35; const f = hypot(hx, hz); if (f < 1e-4) { hx = 1; hz = 0; } else { hx /= f; hz /= f; } W[m] = hx; W[m + 1] = hz;
  const gx = x + u[0] * l, gz = z + u[2] * l; let floor = env.floor(gx, gz); if (T.over > 0) floor = max(floor, over(env.car, gx, gz, .3) - .04);
  let to, bx, bz;
  for (let k = 0; k < 2; k++) {                // over a kerb the end comes down on other ground than it is above now: aimed again at the higher of the two
    const low = max(-.98, min(.98, (floor + r - y - min(0, T.v[1]) * .07) / l)); to = u[1] < low ? low : u[1] + (low - u[1]) * T.flat * T.flat; const d = abs(to - u[1]); if (d < 1e-5) return;
    const m = sat(d * 5), g = hypot(u[0], u[2]) || 1; bx = mix(u[0] / g, hx, m); bz = mix(u[2] / g, hz, m); const n = sqrt(1 - to * to) / (hypot(bx, bz) || 1); bx *= n; bz *= n;
    const there = env.floor(x + bx * l, z + bz * l); if (there < floor + .01) break; floor = there;
  }
  swing(o, i, u[0], u[1], u[2], bx, to, bz); u[0] = bx; u[1] = to; u[2] = bz;
}
// How high your car is at a place, in world metres; -1e9 beside it. `ease`: metres over which it rises from the edge.
const SHAPE = [0, .62, .10, .72, .24, 1, .56, 1, .76, .64, 1, .50];   // from tail to nose: where, and what share of its height
function over(car, x, z, ease) {
  if (!car || !car.on) return -1e9; const dx = x - car.mx, dz = z - car.mz, f = dx * car.fx + dz * car.fz, l = abs(dx * -car.fz + dz * car.fx), in_ = min(car.hl - abs(f), car.hw - l); if (in_ < 0) return -1e9;
  const t = (f + car.hl) / (2 * car.hl); let i = 0; while (i < 8 && t > SHAPE[i + 2]) i += 2; const h = car.top * mix(SHAPE[i + 1], SHAPE[i + 3], (t - SHAPE[i]) / (SHAPE[i + 2] - SHAPE[i]));
  return car.y + h * (ease ? min(1, in_ / ease) : 1);
}

// ---------- one small step of the trunk ----------
const POINTS = [5, 8, 11, 15, 4, -1], WIDE = [.092, .092, .108, .108, .105, -0.01], c = new Float64Array(3), spare3 = new Float64Array(3), free = { x: 0, z: 0 };
function touch(T, B, s, nx, ny, nz, deep, vx, vz, grip, bounce) {   // an impulse at the place c (from the hips), against something that moves at vx, vz
  const w = T.w, V = T.v; spin(v, T.R[0], T.R[1], T.R[2], T.R[3], 0, 1, 0); const ax = v[0], ay = v[1], az = v[2], it = 1 / (.15 * s * s), ia = 1 / (.032 * s * s);
  const inv = (o, x, y, z) => { const d = (x * ax + y * ay + z * az) * (ia - it); o[0] = x * it + ax * d; o[1] = y * it + ay * d; o[2] = z * it + az * d; };
  let rx = V[0] - vx + w[1] * c[2] - w[2] * c[1], ry = V[1] + w[2] * c[0] - w[0] * c[2], rz = V[2] - vz + w[0] * c[1] - w[1] * c[0]; const vn = rx * nx + ry * ny + rz * nz;
  if (vn < 0) {
    const push = (x, y, z, j) => { inv(spare3, c[1] * z - c[2] * y, c[2] * x - c[0] * z, c[0] * y - c[1] * x); V[0] += x * j; V[1] += y * j; V[2] += z * j; w[0] += spare3[0] * j; w[1] += spare3[1] * j; w[2] += spare3[2] * j; };
    const soft = (x, y, z) => { const a = c[1] * z - c[2] * y, b = c[2] * x - c[0] * z, d = c[0] * y - c[1] * x; inv(spare3, a, b, d); return 1 + spare3[0] * a + spare3[1] * b + spare3[2] * d; };
    const j = -(1 + (vn < -1.5 ? bounce : 0)) * vn / soft(nx, ny, nz); push(nx, ny, nz, j);
    rx -= vn * nx; ry -= vn * ny; rz -= vn * nz; const l = hypot(rx, ry, rz); if (l > 1e-3) { rx /= l; ry /= l; rz /= l; push(rx, ry, rz, -min(grip * j, l / soft(rx, ry, rz))); }
  }
  const fix = min(deep * .5, .016); T.p[0] += nx * fix; T.p[1] += ny * fix; T.p[2] += nz * fix;
}
function substep(T, a, B, s, dt, env) {
  const V = T.v, w = T.w, R = T.R, J = B.J, Q = T.Q, car = env.car; V[1] -= G * dt;
  if (T.on) { spin(v, R[0], R[1], R[2], R[3], 0, 1, 0); const l = hypot(v[0], v[2]), m = l < .25 ? .25 / (l || 1) : 1; if (l < .02) v[0] = .02; w[0] += v[2] * m * 15 * dt; w[2] -= v[0] * m * 15 * dt; }   // most of the weight is above the hips: the trunk goes down when they are
  free.x = T.p[0]; free.z = T.p[2]; env.slide(free, V[0] * dt, V[2] * dt, .26); let mx = (free.x - T.p[0]) / dt, mz = (free.z - T.p[2]) / dt; const lx = V[0] - mx, lz = V[2] - mz;   // what a wall took
  if (hypot(lx, lz) > .05) { if (hypot(mx, mz) > 12) { const m = 12 / hypot(mx, mz); mx *= m; mz *= m; } V[0] = mx - lx * .18; V[2] = mz - lz * .18; w[0] *= .9; w[1] += (a.limp - .5) * min(3, hypot(lx, lz)) * .5; w[2] *= .9; T.wall = 1; }
  T.p[0] = free.x; T.p[2] = free.z; T.p[1] += V[1] * dt;
  let l = hypot(w[0], w[1], w[2]); if (l > 11) { const m = 11 / l; w[0] *= m; w[1] *= m; w[2] *= m; l = 11; }
  if (l > 1e-5) { const n = sin(l * dt / 2) / l; mul(R, 0, w[0] * n, w[1] * n, w[2] * n, cos(l * dt / 2), R[0], R[1], R[2], R[3]); l = 1 / hypot(R[0], R[1], R[2], R[3]); for (let i = 0; i < 4; i++) R[i] *= l; }
  // what pose the body falls into
  spin(v, R[0], R[1], R[2], R[3], 0, 0, -1); const up = smooth(.5 + v[1] * .9), still = T.ground, busy = sat(hypot(V[0], V[2]) / 5), x = T.phase === AIR ? 1 : 0;
  const wl = smooth(still * (1 - busy * .75) * 1.3), wr = (1 - wl) * smooth(still * 1.6 + sat(T.t - .25) * .25), wf = 1 - wl - wr;
  for (const n of NAMES) { const to = K[n], A = FLY[n], C = ROLL[n], D = BACK[n], E = FRONT[n]; if (n === 'f') { for (let i = 0; i < 4; i++) to[i] = A[i] * wf + C[i] * wr + (D[i] * up + E[i] * (1 - up)) * wl; continue; } for (let i = 0; i < 16; i += 4) { for (let k = 0; k < 4; k++) to[i + k] = A[i + k]; near(to, i, C, i, wf + wr > 0 ? wr / (wf + wr) : 0); for (let k = 0; k < 4; k++) k4[k] = E[i + k]; near(k4, 0, D, i, up); near(to, i, k4, 0, wl); } }
  // the trunk whips after its own turning, and settles
  spin(v, -R[0], -R[1], -R[2], R[3], w[0] - T.was[0], w[1] - T.was[1], w[2] - T.was[2]); T.was.set(w);
  for (let i = 0; i < 2; i++) { const b = T.bob, bv = T.bobV; bv[i] += -v[i * 2] * .55 - (b[i] * 130 + bv[i] * 13) * dt; b[i] += bv[i] * dt; if (abs(b[i]) > .42) { b[i] = .42 * Math.sign(b[i]); bv[i] *= -.2; } }
  for (let i = 0; i < 4; i++) near(T.S, i * 4, K.S, i * 4, 1 - exp(-(i > 1 ? 8 : 11) * dt));
  for (let i = 0; i < 4; i++) Q[i] = R[i];
  for (let i = 0; i < 4; i++) { const b = (i + 1) * 4, d = b - 4, n = T.S; turn(q, 0, T.bob[0] * (i > 1 ? .5 : .3), 0, T.bob[1] * (i > 1 ? .5 : .3)); mul(k4, 0, n[i * 4], n[i * 4 + 1], n[i * 4 + 2], n[i * 4 + 3], q[0], q[1], q[2], q[3]); mul(Q, b, Q[d], Q[d + 1], Q[d + 2], Q[d + 3], k4[0], k4[1], k4[2], k4[3]); }
  P[0] = T.p[0]; P[1] = T.p[1]; P[2] = T.p[2]; for (let b = 1; b < 5; b++) hang(T, J, s, b, b - 1);
  // arms and legs: late after the trunk, but never further behind it than a joint goes
  for (let i = 0; i < 4; i++) {
    const g = i < 2 ? 8 : 0, flail = x * wf * .35, n = K.U; mul(k4, 0, Q[g], Q[g + 1], Q[g + 2], Q[g + 3], n[i * 4], n[i * 4 + 1], n[i * 4 + 2], n[i * 4 + 3]);
    if (flail > .01) { turn(q, 0, sin(T.t * 9 + T.seed + i * 1.9) * flail, 0, cos(T.t * 7.3 + i * 2.3) * flail * .6); mul(k4, 0, k4[0], k4[1], k4[2], k4[3], q[0], q[1], q[2], q[3]); }
    near(T.U, i * 4, k4, 0, 1 - exp(-(i < 2 ? 7.5 : 9) * (1 + wl) * dt));
    const d = abs(T.U[i * 4] * k4[0] + T.U[i * 4 + 1] * k4[1] + T.U[i * 4 + 2] * k4[2] + T.U[i * 4 + 3] * k4[3]), far = 2 * Math.acos(min(1, d)), most = i < 2 ? 1.25 : .9; if (far > most) near(T.U, i * 4, k4, 0, min(.2, 1 - most / far));
    T.fv[i] += ((K.f[i] * (1 - .35 * sat(l / 9) * wf) - T.f[i]) * 70 - T.fv[i] * 9) * dt; T.f[i] += T.fv[i] * dt; if (T.f[i] < .04) { T.f[i] = .04; T.fv[i] = abs(T.fv[i]) * .3; } else if (T.f[i] > 2.3) { T.f[i] = 2.3; T.fv[i] *= -.3; }
  }
  // the ground, and your car while the body is still in the air
  let on = 0; T.over = 0; hang(T, J, s, 5, 2); hang(T, J, s, 8, 2); hang(T, J, s, 11, 0); hang(T, J, s, 15, 0);
  for (let i = 0; i < 6; i++) {
    const b = POINTS[i]; let r = WIDE[i] * s;
    if (b < 0) { if (a.item !== 4) continue; spin(v, Q[8], Q[9], Q[10], Q[11], -J[6], J[16] - .20 - J[7], a.F.body[0] + .15 - J[8]); c[0] = P[6] + v[0] * s; c[1] = P[7] + v[1] * s; c[2] = P[8] + v[2] * s; }   // what is on the back
    else { c[0] = P[b * 3]; c[1] = P[b * 3 + 1]; c[2] = P[b * 3 + 2]; if (b === 4) { spin(v, Q[16], Q[17], Q[18], Q[19], 0, .09 * s, -.01); c[0] += v[0]; c[1] += v[1]; c[2] += v[2]; } }
    const px = c[0], py = c[1], pz = c[2], deep = env.floor(px, pz) + r - py; c[0] -= T.p[0]; c[1] -= T.p[1]; c[2] -= T.p[2];
    if (deep > 0) { c[1] -= r; touch(T, B, s, 0, 1, 0, deep, 0, 0, .78, .2); on = 1; }
    if (T.car && T.t > 1.3 && T.p[1] - car.y < .5) T.car = false;
    if (T.car && car && car.on) {
      const dx = px - car.mx, dz = pz - car.mz, f = dx * car.fx + dz * car.fz, g = dx * -car.fz + dz * car.fx, h = over(car, px, pz, 0);
      if (h > -1e8) {
        const d = h + r - py; if (d <= 0) { if (d > -.6) T.over = 1; continue; } T.over = 1; const vx = car.fx * car.v, vz = car.fz * car.v, off = (abs(g) > .12 ? Math.sign(g) : a.limp > .5 ? 1 : -1) * (2.2 + T.t * 6) * dt; V[0] -= car.fz * off; V[2] += car.fx * off;   // nobody rides along: they slide off to a side
        if (d < .5) { const t = (f + car.hl) / (2 * car.hl), lean = t > .56 && t < .80 ? .5 : t > .8 ? .12 : 0, m = 1 / hypot(1, lean); touch(T, B, s, car.fx * lean * m, m, car.fz * lean * m, d, vx, vz, .12, .12); }
        else if (car.hw - abs(g) < car.hl - abs(f)) touch(T, B, s, -car.fz * Math.sign(g), 0, car.fx * Math.sign(g), car.hw + r - abs(g), vx, vz, .2, .1);
        else touch(T, B, s, car.fx * Math.sign(f), 0, car.fz * Math.sign(f), car.hl + r - abs(f), vx, vz, .2, .1);
      }
    }
  }
  if (env.bodies?.length) for (let i = 0; i < 5; i++) {
    const b = POINTS[i], r = WIDE[i] * s, x = P[b * 3], y = P[b * 3 + 1], z = P[b * 3 + 2];
    for (const o of env.bodies) {
      const ux = o.b[0] - o.a[0], uy = o.b[1] - o.a[1], uz = o.b[2] - o.a[2], e = ux * ux + uy * uy + uz * uz || 1e-9, t = sat(((x - o.a[0]) * ux + (y - o.a[1]) * uy + (z - o.a[2]) * uz) / e), nx = x - o.a[0] - ux * t, ny = y - o.a[1] - uy * t, nz = z - o.a[2] - uz * t, l = hypot(nx, ny, nz), deep = r + o.r - l;
      if (deep <= 0 || l < 1e-5) continue; c[0] = x - T.p[0]; c[1] = y - T.p[1]; c[2] = z - T.p[2]; touch(T, B, s, nx / l, ny / l, nz / l, deep, 0, 0, .3, .1);
    }
  }
  if (on) {
    const k = exp(-1.6 * dt); w[0] *= k; w[1] *= exp(-3 * dt); w[2] *= k; V[0] *= exp(-.5 * dt); V[2] *= exp(-.5 * dt);
    spin(v, R[0], R[1], R[2], R[3], 0, 1, 0); T.flatness = 1 - abs(v[1]); if (hypot(V[0], V[2]) < 2.5 && T.flatness > .6) { w[0] *= exp(-3 * dt); w[2] *= exp(-3 * dt); }   // the last roll dies away
    spin(v, R[0], R[1], R[2], R[3], 0, 0, -1); spin(u, R[0], R[1], R[2], R[3], 1, 0, 0);   // off the side, onto the back or the front
    const tilt = u[1] * (v[1] >= 0 ? 1 : -1) * 16 * dt; spin(c, R[0], R[1], R[2], R[3], 0, 1, 0); w[0] += c[0] * tilt; w[1] += c[1] * tilt; w[2] += c[2] * tilt;
  }
  T.on = on; T.ground += ((on ? 1 : 0) - T.ground) * min(1, dt * (on ? 5 : 1.5)); T.flat = smooth((T.ground - .35) / .6) * (1 - busy * .8);
  if (on && T.flatness > .62 && hypot(V[0], V[1], V[2]) < .35 && hypot(w[0], w[1], w[2]) < .9) T.calm += dt; else T.calm = max(0, T.calm - dt);
}
// No part of a limb turns faster than a limb can, whatever pushes it.
function steady(T, dt, rate) {
  const Q = T.Q, L = T.last, most = rate * dt;
  for (let i = 0; i < 8; i++) { const b = (LIMB[i >> 1] + (i & 1)) * 4, j = i * 4, d = 2 * Math.acos(min(1, abs(Q[b] * L[j] + Q[b + 1] * L[j + 1] + Q[b + 2] * L[j + 2] + Q[b + 3] * L[j + 3]))); for (let k = 0; k < 4; k++) k4[k] = Q[b + k]; if (d > most) { near(L, j, k4, 0, most / d); for (let k = 0; k < 4; k++) Q[b + k] = L[j + k]; } else for (let k = 0; k < 4; k++) L[j + k] = k4[k]; }
  for (let k = 0; k < 8; k++) { Q[28 + k % 4 + (k > 3 ? 12 : 0)] = Q[24 + k % 4 + (k > 3 ? 12 : 0)]; }   // hands go with the forearm, feet with the shin
  if (T.phase !== RISE) for (let i = 0; i < 2; i++) { const c = (LEG[i] + 1) * 4, t = T.toe[i] / 2; mul(Q, c + 4, Q[c], Q[c + 1], Q[c + 2], Q[c + 3], sin(t), 0, 0, cos(t)); for (let k = 0; k < 4; k++) Q[c + 8 + k] = Q[c + 4 + k]; }
}
// What the limbs could not do in time the body does: it is borne up by a knee, a foot or a hand that meets the ground.
function brace(T, env, J, s) {
  chain(T, J, s); let low = 0, top = -1e9; for (let i = 0; i < 8; i++) { const b = LIMB[i >> 1] + 1 + (i & 1), g = env.floor(P[b * 3], P[b * 3 + 2]); top = max(top, g); low = max(low, g + .03 * s - P[b * 3 + 1]); }
  if (T.phase === LIE) low = min(low, .02, max(0, top + .16 * s - T.p[1]));   // at rest: no higher than someone lies there
  if (low > 0) { low = min(low, .14); T.p[1] += low; for (let b = 0; b < N; b++) P[b * 3 + 1] += low; if (T.v[1] < 0) T.v[1] *= .6; }
}
// Head and feet stay out of walls too: the body is moved off them, and turned along them.
const ENDS = [13, 17, 4];
function walls(T, env, s) {
  const px = T.p[0], pz = T.p[2]; let left = T.phase === AIR ? .2 : .12;   // no further than this in one frame
  if (T.phase === AIR) for (let k = 0; k < 3; k++) {   // slower towards a wall an end would be in shortly, so that it gets there and no further
    const b = ENDS[k] * 3, far = .07, dx = P[b] - px + T.v[0] * far, dz = P[b + 2] - pz + T.v[2] * far, n = max(1, min(40, Math.ceil(hypot(dx, dz) / .16))); free.x = px; free.z = pz;
    for (let i = 0; i < n; i++) env.slide(free, dx / n, dz / n, .13 * s);
    const ex = free.x - px - dx, ez = free.z - pz - dz, l = hypot(ex, ez); if (l < .004) continue;
    const into = -(T.v[0] * ex + T.v[2] * ez) / l; if (into > 0) { const m = min(into, l / far) / l; T.v[0] += ex * m; T.v[2] += ez * m; }
  }
  for (let k = 0; k < 6; k++) {   // twice round: what frees one foot can push the other in
    const b = ENDS[k % 3]; free.x = T.p[0]; free.z = T.p[2]; const x = P[b * 3] + free.x - px, z = P[b * 3 + 2] + free.z - pz, dx = x - free.x, dz = z - free.z, n = max(1, min(40, Math.ceil(hypot(dx, dz) / .16)));
    for (let i = 0; i < n; i++) env.slide(free, dx / n, dz / n, .13 * s);
    let ex = free.x - x, ez = free.z - z; const l = hypot(ex, ez); if (l < .004) continue; const m = min(1, min(left, T.phase === AIR ? .2 : .06) / l); if (m <= 0) return; ex *= m; ez *= m; left -= l * m;
    const ox = T.p[0], oz = T.p[2]; free.x = ox; free.z = oz; env.slide(free, ex, ez, .26); T.p[0] = free.x; T.p[2] = free.z;
    if (T.phase === AIR) { const into = min(0, (T.v[0] * ex + T.v[2] * ez) / (l * m)) / (l * m); T.v[0] -= ex * into; T.v[2] -= ez * into; T.w[1] += (dz * ex - dx * ez) * 14; }
    else { const t = (dz * ex - dx * ez) / (dx * dx + dz * dz || 1) * .5, h = sin(t / 2); mul(T.R, 0, 0, h, 0, cos(t / 2), T.R[0], T.R[1], T.R[2], T.R[3]); for (let i = 0; i < 16; i += 4) mul(T.U, i, 0, h, 0, cos(t / 2), T.U[i], T.U[i + 1], T.U[i + 2], T.U[i + 3]); }
  }
}

// ---------- every frame ----------
// env: { floor(x, z), slide(point, dx, dz, r), car }. Moves a.x, a.z and a.high along. Returns the phase.
export function fall(T, a, B, dt, env) {
  const s = a.size; T.t += dt; T.at += dt;
  if (T.phase === AIR || T.phase === LIE && T.at < 1.2) {
    const n = max(1, Math.ceil(dt / STEP - .01)); for (let i = 0; i < n; i++) substep(T, a, B, s, dt / n, env);
    for (let i = 0; i < 4; i++) limb(T, B, s, i, env); steady(T, dt, 15); brace(T, env, B.J, s); walls(T, env, s); if (T.wall || T.phase === AIR) brace(T, env, B.J, s);
    if (T.phase === AIR && (T.calm > .22 || T.t > 7)) { T.phase = LIE; T.at = 0; T.car = false; }
    if (T.phase === LIE) { T.v[0] *= .8; T.v[2] *= .8; for (let i = 0; i < 3; i++) T.w[i] *= .8; }
  } else if (T.phase === RISE) rise(T, a, B, env, dt);
  if (T.phase !== RISE) { a.x = T.p[0]; a.z = T.p[2]; a.y = env.floor(a.x, a.z); a.high = max(0, T.p[1] - a.y - .14); }
  return T.phase;
}
// Pushed along the ground, by your car touching someone who lies there.
export function shove(T, dx, dz, env) { free.x = T.p[0]; free.z = T.p[2]; env.slide(free, dx, dz, .26); T.p[0] = free.x; T.p[2] = free.z; }
export function write(T, a, B, out, o) {
  const s = a.size, J = B.J; chain(T, J, s);
  for (let b = 0; b < N; b++) { const i = b * 4, j = b * 3, k = o + b * 8, Q = T.Q; spin(v, Q[i], Q[i + 1], Q[i + 2], Q[i + 3], J[j], J[j + 1], J[j + 2]); for (let m = 0; m < 4; m++) out[k + m] = Q[i + m]; out[k + 4] = (P[j] - a.x) / s - v[0]; out[k + 5] = (P[j + 1] - a.y) / s - v[1]; out[k + 6] = (P[j + 2] - a.z) / s - v[2]; out[k + 7] = 0; }
}

// ---------- getting up ----------
// Each row: when; hips along (from where they will stand), height (share of standing); pitch of the hips, bend of the back, head; then
// left foot along, height, heel up; right foot the same; left hand along, aside, height; right hand along, aside, height. First row: as they lie.
const COLS = 18;
const FROM_BACK = [
  [.70, -.40, .165, .42, -.75, -.30, .10, .09, 0, .22, .09, 0, -.66, .30, .05, -.60, .34, .05],
  [1.25, -.30, .26, -.35, -.95, -.10, .00, .09, 0, .14, .09, 0, -.46, .36, .05, .10, .20, .50],
  [1.85, -.13, .58, -.80, -.60, .25, .00, .09, 0, .06, .09, 0, .10, .16, .50, .16, .16, .50],
  [2.50, -.02, .93, -.25, -.22, .10, .00, .09, 0, .01, .09, 0, .08, .24, .72, .08, .24, .72],
  [2.95, 0, 1, 0, 0, 0, 0, .09, 0, 0, .09, 0, 0, .25, .80, 0, .25, .80]];
const FROM_FRONT = [
  [.65, -.30, .53, -1.10, .10, .25, -.66, .075, -1.2, -.62, .075, -1.2, .22, .24, .05, .24, .24, .05],
  [1.25, -.30, .55, -1.00, -.10, .25, -.62, .085, -1.1, .02, .09, 0, .26, .26, .05, .24, .18, .45],
  [1.85, -.12, .64, -.75, -.45, .25, -.14, .12, -.5, .02, .09, 0, .14, .15, .50, .16, .16, .50],
  [2.50, -.02, .93, -.25, -.20, .10, .00, .09, 0, .00, .09, 0, .08, .24, .72, .08, .24, .72],
  [2.95, 0, 1, 0, 0, 0, 0, .09, 0, 0, .09, 0, 0, .25, .80, 0, .25, .80]];
const now = new Float64Array(COLS), first = new Float64Array(COLS), reach = new Float64Array(6);
export function getUp(T, a, B, env, quick) {
  const s = a.size, R = T.R; chain(T, B.J, s); T.keep.set(T.p); T.from.set(T.Q); spin(v, R[0], R[1], R[2], R[3], 0, 0, -1); T.sup = v[1] > 0; spin(v, R[0], R[1], R[2], R[3], 0, 1, 0);
  const m = T.sup ? -1 : 1; T.h = Math.atan2(v[0] * m, -v[2] * m); const go = (T.sup ? .40 : .24) * s; free.x = T.p[0]; free.z = T.p[2]; for (let i = 0; i < 4; i++) env.slide(free, sin(T.h) * go / 4, -cos(T.h) * go / 4, .26);
  T.sx = free.x; T.sz = free.z; T.quick = quick; T.phase = RISE; T.at = 0;
  const x = T.sx, z = T.sz, fx = sin(T.h), fz = -cos(T.h), g = env.floor(x, z), al = b => ((P[b * 3] - x) * fx + (P[b * 3 + 2] - z) * fz) / s, hi = b => (P[b * 3 + 1] - env.floor(P[b * 3], P[b * 3 + 2])) / s, si = (b, d) => ((P[b * 3] - x) * -fz + (P[b * 3 + 2] - z) * fx) / s * d;
  const k = T.key; k[0] = al(0); k[1] = (P[1] - g) / s / B.J[1]; k[2] = T.sup ? 1.5 : -1.5; k[3] = k[4] = 0; k[5] = al(13); k[6] = hi(13); k[7] = T.sup ? 0 : -1.3; k[8] = al(17); k[9] = hi(17); k[10] = k[7]; k[11] = al(7); k[12] = si(7, -1); k[13] = hi(7); k[14] = al(10); k[15] = si(10, 1); k[16] = hi(10);
}
function rise(T, a, B, env, dt) {
  const s = a.size, J = B.J, Q = T.Q, rows = T.sup ? FROM_BACK : FROM_FRONT, t = T.at * T.quick, n = rows.length, x = T.sx, z = T.sz, fx = sin(T.h), fz = -cos(T.h), g = env.floor(x, z);
  let i = 0; while (i < n - 1 && t > rows[i][0]) i++;
  const val = (r, c) => r < 0 ? T.key[c - 1] : rows[min(n - 1, r)][c], time = r => r < 0 ? 0 : rows[min(n - 1, r)][0], t0 = time(i - 1), t1 = time(i), d = sat((t - t0) / (t1 - t0)), d2 = d * d, d3 = d2 * d;
  for (let c = 1; c < COLS; c++) {             // through the rows without stopping at each
    const p0 = val(i - 1, c), p1 = val(i, c), span = t1 - t0, m0 = i > 0 ? (p1 - val(i - 2, c)) / (t1 - time(i - 2)) : 0, m1 = i < n - 1 ? (val(i + 1, c) - p0) / (time(i + 1) - t0) : 0, flat = (p1 - p0) * m0 <= 0 || i < 1 ? 0 : m0, end = (p1 - p0) * m1 <= 0 || i >= n - 1 ? 0 : m1;
    now[c] = (2 * d3 - 3 * d2 + 1) * p0 + (d3 - 2 * d2 + d) * span * flat + (3 * d2 - 2 * d3) * p1 + (d3 - d2) * span * end;
  }
  const yaw = -T.h, put = (b, rx) => { turn(q, 0, rx, 0, 0); mul(Q, b * 4, 0, sin(yaw / 2), 0, cos(yaw / 2), q[0], q[1], q[2], q[3]); };
  T.p[0] = x + fx * now[1] * s; T.p[2] = z + fz * now[1] * s; T.p[1] = g + now[2] * J[1] * s;
  put(0, now[3]); put(1, now[3] + now[4] * .35); put(2, now[3] + now[4] * .75); put(3, now[3] + now[4] + now[5] * .4); put(4, now[3] + now[4] + now[5]);
  P[0] = T.p[0]; P[1] = T.p[1]; P[2] = T.p[2]; for (let b = 1; b < 5; b++) hang(T, J, s, b, b - 1);
  for (let m = 0; m < 2; m++) {
    const sd = m ? 1 : -1, S = B.side[m], o = 6 + m * 3, leg = LEG[m], arm = ARM[m], w = B.half * a.foot * 1.1 * sd; hang(T, J, s, leg, 0); hang(T, J, s, arm, 2);
    { const tx = x + (fx * now[o] - fz * w) * s, tz = z + (fz * now[o] + fx * w) * s, ty = env.floor(tx, tz) + now[o + 1] * s; solve(T, B, leg, S.th * s, S.sn * s, tx, ty, tz, fx - fz * sd * .16, .25, fz + fx * sd * .16, -1);
      turn(q, 0, now[o + 2], 0, 0); mul(k4, 0, 0, sin(yaw / 2), 0, cos(yaw / 2), q[0], q[1], q[2], q[3]); for (let k = 0; k < 4; k++) Q[(leg + 2) * 4 + k] = Q[(leg + 3) * 4 + k] = k4[k]; }
    const h = 12 + m * 3, side = now[h + 1] * sd, tx = x + (fx * now[h] - fz * side) * s, tz = z + (fz * now[h] + fx * side) * s, ty = env.floor(tx, tz) + now[h + 2] * s;
    solve(T, B, arm, S.ua * s, S.fa * s, tx, ty, tz, -fx * .5 - fz * sd * .7, -.15, -fz * .5 + fx * sd * .7, 1); for (let k = 0; k < 4; k++) Q[(arm + 2) * 4 + k] = Q[(arm + 1) * 4 + k];
  }
  const start = 1 - smooth(t / .6);            // out of the way they lay there
  if (start > 0) { for (let b = 0; b < N; b++) near(Q, b * 4, T.from, b * 4, start); for (let k = 0; k < 3; k++) T.p[k] = mix(T.p[k], T.keep[k], start); }
  const last = rows[n - 1][0], e = smooth((t - last + .75) / .75), go = smooth(t / last); a.h = ang(T.h); a.high = 0; a.y = g; a.x = x; a.z = z;
  if (e > 0) {                                 // and into the way they stand
    pose(a, B, T.out, 0); for (let b = 0; b < N; b++) { for (let k = 0; k < 4; k++) k4[k] = T.out[b * 8 + k]; near(Q, b * 4, k4, 0, e); }
    const o = T.out; spin(v, o[0], o[1], o[2], o[3], J[0], J[1], J[2]); T.p[0] = mix(T.p[0], a.x + (o[4] + v[0]) * s, e); T.p[1] = mix(T.p[1], a.y + (o[5] + v[1]) * s, e); T.p[2] = mix(T.p[2], a.z + (o[6] + v[2]) * s, e);
  }
  steady(T, dt, 9); chain(T, J, s); let low = 0; for (const b of [6, 7, 9, 10, 12, 13, 16, 17]) low = max(low, env.floor(P[b * 3], P[b * 3 + 2]) + .05 * s - P[b * 3 + 1]);
  for (let b = 8; b < 12; b += 3) low = max(low, env.floor(P[b * 3], P[b * 3 + 2]) - P[b * 3 + 1]);   // nor the fingers
  T.p[1] += low; a.fall = 1 - go; if (t >= last) T.phase = DONE;
}
// Two bones from the joint b to a place, the middle joint towards e. way 1: an arm, -1: a leg (which side of the limb is its back)
function solve(T, B, b, la, lb, tx, ty, tz, ex, ey, ez, way) {
  const x = P[b * 3], y = P[b * 3 + 1], z = P[b * 3 + 2], n = B.inv, Q = T.Q; let dx = tx - x, dy = ty - y, dz = tz - z, d = hypot(dx, dy, dz) || 1e-3; const far = (la + lb) * .998, low = abs(la - lb) + .06; if (d > far || d < low) { const m = (d > far ? far : low) / d; dx *= m; dy *= m; dz *= m; d *= m; }
  const ux = dx / d, uy = dy / d, uz = dz / d, c = max(-1, min(1, (la * la + d * d - lb * lb) / (2 * la * d))), f = ex * ux + ey * uy + ez * uz; ex -= f * ux; ey -= f * uy; ez -= f * uz; const l = la * sqrt(1 - c * c) / (hypot(ex, ey, ez) || 1), kx = ux * la * c + ex * l, ky = uy * la * c + ey * l, kz = uz * la * c + ez * l;
  const bx = ex * way, by = ey * way, bz = ez * way; aim(q, 0, kx, ky, kz, bx, by, bz); let i = b * 4; mul(Q, i, q[0], q[1], q[2], q[3], n[i], n[i + 1], n[i + 2], n[i + 3]); aim(q, 0, dx - kx, dy - ky, dz - kz, bx, by, bz); i += 4; mul(Q, i, q[0], q[1], q[2], q[3], n[i], n[i + 1], n[i + 2], n[i + 3]);
}
