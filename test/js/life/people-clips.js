import { mul, spin, pose, mix, sat, smooth } from './people-motion.js';

const { sin, cos, sqrt, min, max, hypot, floor } = Math, FIELDS = 68, BONE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17], LEG = [11, 15], FOOT = [13, 16], ARM = [5, 8];
const HANG = .2, SOMA = { leg: .855, chest: .232 };
export const moves = { by: null, asked: null, girth: {} };

export function loadMoves(url = new URL('../../assets/people/moves.bin', import.meta.url).href) {
  return moves.asked ||= (async () => {
    const r = await fetch(url); if (!r.ok) throw Error('moves ' + r.status);
    const raw = new Uint8Array(await new Response(new Blob([await r.arrayBuffer()]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const l = new DataView(raw.buffer).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + l))), by = {};
    moves.girth = head._girth || {}; delete head._girth;
    for (const name in head) {
      const [n, len, loop, feet, at] = head[name], m = n * FIELDS, lo = 4 + l + at, hi = lo + m, data = new Int16Array(m);
      for (let f = 0; f < FIELDS; f++) { let v = 0; for (let i = 0; i < n; i++) { const k = f * n + i; v = v + (raw[lo + k] | raw[hi + k] << 8) << 16 >> 16; data[i * FIELDS + f] = v; } }
      by[name] = { name, n, len, loop: !!loop, feet: !!feet, data };
    }
    moves.by = by; pose.clip = apply; return by;
  })().catch(e => { console.warn('moves', e); return null; });
}

const row = () => ({ q: new Float64Array(68), h: new Float64Array(3), b: new Float64Array(6), t: new Float64Array(2), c: new Float64Array(6), a: new Float64Array(6) });
const X = row(), Y = row(), O = row(), v = new Float64Array(3), u = new Float64Array(3), q1 = new Float64Array(4);
const near = (o, i, a, j, x, y, z, w, k) => { const s = a[j] * x + a[j + 1] * y + a[j + 2] * z + a[j + 3] * w < 0 ? -k : k, f = 1 - k; x = a[j] * f + x * s; y = a[j + 1] * f + y * s; z = a[j + 2] * f + z * s; w = a[j + 3] * f + w * s; const l = 1 / (sqrt(x * x + y * y + z * z + w * w) || 1); o[i] = x * l; o[i + 1] = y * l; o[i + 2] = z * l; o[i + 3] = w * l; };

function read(R, c, t, B, P) {
  const p = c.loop ? (t / c.len - floor(t / c.len)) * c.n : min(1, max(0, t / c.len)) * (c.n - 1), i = min(c.n - 1, floor(p)), f = p - i, j = i + 1 < c.n ? i + 1 : c.loop ? 0 : i, d = c.data, a = i * FIELDS, b = j * FIELDS, r = B.leg / SOMA.leg, J = B.J;
  for (let n = 0; n < 17; n++) {
    const k = a + n * 3, m = b + n * 3, x0 = d[k] / 32767, y0 = d[k + 1] / 32767, z0 = d[k + 2] / 32767, x1 = d[m] / 32767, y1 = d[m + 1] / 32767, z1 = d[m + 2] / 32767;
    q1[0] = x0; q1[1] = y0; q1[2] = z0; q1[3] = sqrt(max(0, 1 - x0 * x0 - y0 * y0 - z0 * z0)); near(q1, 0, q1, 0, x1, y1, z1, sqrt(max(0, 1 - x1 * x1 - y1 * y1 - z1 * z1)), f);
    if (n > 4 && n !== 13 && n !== 16) { const o = BONE[n] * 4, w = B.inv; mul(R.q, n * 4, q1[0], q1[1], q1[2], q1[3], w[o], w[o + 1], w[o + 2], w[o + 3]); }
    else if (n > 4) { const y = B.side[n === 13 ? 0 : 1].yaw / 2; mul(R.q, n * 4, q1[0], q1[1], q1[2], q1[3], 0, sin(y), 0, cos(y)); }
    else for (let e = 0; e < 4; e++) R.q[n * 4 + e] = q1[e];
  }
  const at = n => (d[a + n] * (1 - f) + d[b + n] * f) / 8192;
  R.h[0] = at(51) * r; R.h[1] = B.ank + (at(52) - .077) * r; R.h[2] = at(53) * r; R.t[0] = at(60); R.t[1] = at(61); for (let n = 0; n < 6; n++) R.c[n] = at(62 + n) * r;
  for (let s = 0; s < 2; s++) {
    const g = B.side[s], n = FOOT[s] * 4, k = s * 3;
    if (!c.feet) { const o = (LEG[s] + 2) * 3; R.a[k] = P[o]; R.a[k + 1] = P[o + 1]; R.a[k + 2] = P[o + 2]; R.t[s] = 0; continue; }
    const m = (LEG[s] + 2) * 3; spin(v, R.q[n], R.q[n + 1], R.q[n + 2], R.q[n + 3], J[m] - J[m + 3], J[m + 1] - J[m + 4], J[m + 2] - J[m + 5]);
    R.a[k] = at(54 + k) * r + v[0]; R.a[k + 1] = g.ballY + max(0, at(55 + k) - .02) * r + v[1]; R.a[k + 2] = at(56 + k) * r + v[2];
    const y = g.yaw / 2, h = R.t[s] / 2; mul(q1, 0, R.q[n], R.q[n + 1], R.q[n + 2], R.q[n + 3], 0, -sin(y), 0, cos(y)); spin(v, q1[0], q1[1], q1[2], q1[3], 0, -g.ank, g.back); let deep = -R.a[k + 1] - v[1];
    spin(v, q1[0], q1[1], q1[2], q1[3], 0, g.ballY - g.ank, -g.fore); spin(u, q1[0], q1[1], q1[2], q1[3], 0, g.ballY * .1 * cos(h * 2) + g.tip * sin(h * 2) - g.ballY, -g.tip * cos(h * 2)); deep = max(deep, -R.a[k + 1] - v[1] - u[1] + 0, -R.a[k + 1] - v[1] + g.ballY); if (deep > 0) R.a[k + 1] += deep;
  }
  R.feet = c.feet;
}

function blend(o, a, b, k, feet) {
  for (let i = 0; i < 68; i += 4) near(o.q, i, a.q, i, b.q[i], b.q[i + 1], b.q[i + 2], b.q[i + 3], k);
  for (let i = 0; i < 3; i++) o.h[i] = mix(a.h[i], b.h[i], k); for (let i = 0; i < 6; i++) o.c[i] = mix(a.c[i], b.c[i], k);
  for (let s = 0; s < 2; s++) {
    const w = feet ? smooth(sat(k * 1.9 - s * .9)) : k, n = s * 3, m = FOOT[s] * 4, x = b.a[n] - a.a[n], z = b.a[n + 2] - a.a[n + 2], up = 4 * w * (1 - w) * min(.07, hypot(x, z) * .4);
    o.a[n] = a.a[n] + x * w; o.a[n + 1] = mix(a.a[n + 1], b.a[n + 1], w) + up; o.a[n + 2] = a.a[n + 2] + z * w; o.t[s] = mix(a.t[s], b.t[s], w);
    near(o.q, m, a.q, m, b.q[m], b.q[m + 1], b.q[m + 2], b.q[m + 3], w);
  }
}

export const player = () => ({ k: 0, c: null, t: 0, last: null, lt: 0, u: 1, fade: .25 });
export function start(m, name, fade = .25, t = 0) {
  const c = moves.by?.[name]; if (!c) return false; if (m.k > .01 && m.c) { m.last = m.c; m.lt = m.t; m.u = 0; } else { m.last = null; m.u = 1; } m.c = c; m.t = t; m.fade = fade; return true;
}
export function tick(m, on, dt) { m.t += dt * (m.rate || 1); m.lt += dt; if (m.u < 1) { m.u = min(1, m.u + dt / m.fade); if (m.u === 1) m.last = null; } m.k = on ? min(1, m.k + dt / m.fade) : max(0, m.k - dt / (m.c.feet ? .42 : .26)); }

const TALK = ['talk1', 'talk2', 'talk3'], WAIT = ['idle1', 'idle3', 'idle2'];
export function street(a, dt, calm) {
  const talk = a.say > 0 || a.talk && sin(a.t * .42) * (a.talk === 1 ? 1 : -1) > (a.chat ? -.1 : .1), m = a.move, on = calm && a.v < .1;
  if (!on && !(m && m.k > 0)) return;
  const p = a.move ||= player();
  if (on) { const set = talk ? TALK : WAIT, n = (floor(a.seed * 7) + (a.turnN || 0)) % 3; if (p.k === 0 || talk !== a.chat || p.u === 1 && p.t > p.c.len - .6) { a.chat = talk; a.turnN = (a.turnN || 0) + 1; start(p, set[n], .5, p.k === 0 ? a.t % 4 : 0); p.rate = 1; } }
  tick(p, on, dt);
}

function apply(a, B, Q, P) {
  const m = a.move, J = B.J, k = smooth(m.k); let R = X;
  read(X, m.c, m.t, B, P);
  if (!X.feet) { for (let s = 0; s < 2; s++) for (let e = 0; e < 4; e++) X.q[FOOT[s] * 4 + e] = Q[(LEG[s] + 2) * 4 + e]; }
  if (m.last) { read(Y, m.last, m.lt, B, P); if (!Y.feet) for (let s = 0; s < 2; s++) for (let e = 0; e < 4; e++) Y.q[FOOT[s] * 4 + e] = Q[(LEG[s] + 2) * 4 + e]; blend(O, Y, X, smooth(m.u), X.feet || Y.feet); R = O; }
  const mx = (J[33] + J[45]) / 2 - J[0], my = (J[34] + J[46]) / 2 - J[1], mz = (J[35] + J[47]) / 2 - J[2];
  if (k < 1) {
    for (let n = 0; n < 17; n++) for (let e = 0; e < 4; e++) Y.q[n * 4 + e] = Q[BONE[n] * 4 + e];
    spin(v, Q[0], Q[1], Q[2], Q[3], mx, my, mz); for (let e = 0; e < 3; e++) Y.h[e] = P[e] + v[e];
    for (let s = 0; s < 2; s++) { const o = (LEG[s] + 2) * 3; for (let e = 0; e < 3; e++) { Y.a[s * 3 + e] = P[o + e]; Y.c[s * 3 + e] = 0; } Y.t[s] = 0; }
    const Z = R === O ? X : O; blend(Z, Y, R, k, m.c.feet || m.last?.feet); R = Z;
  }
  const look = (a.look || 0) * .8 * k; if (look) for (let n = 3; n < 5; n++) { const y = look * (n === 3 ? .4 : 1) / 2, i = n * 4; mul(q1, 0, 0, sin(y), 0, cos(y), R.q[i], R.q[i + 1], R.q[i + 2], R.q[i + 3]); for (let e = 0; e < 4; e++) R.q[i + e] = q1[e]; }
  for (let n = 0; n < 17; n++) for (let e = 0; e < 4; e++) Q[BONE[n] * 4 + e] = R.q[n * 4 + e];
  for (let s = 0; s < 2; s++) {
    const b = ARM[s] * 3, i = ARM[s] * 4; spin(v, Q[i], Q[i + 1], Q[i + 2], Q[i + 3], J[b + 3] - J[b], J[b + 4] - J[b + 1], J[b + 5] - J[b + 2]); const l = hypot(v[0], v[1], v[2]), w = smooth(sat((-v[1] / l - .86) / .1)) * max(0, HANG - B.side[s].hang) * k; if (w < .002) continue;
    const z = (s ? -1 : 1) * w / 2; for (let n = i; n < i + 12; n += 4) { mul(q1, 0, 0, 0, sin(z), cos(z), Q[n], Q[n + 1], Q[n + 2], Q[n + 3]); for (let e = 0; e < 4; e++) Q[n + e] = q1[e]; }
  }
  spin(v, Q[0], Q[1], Q[2], Q[3], mx, my, mz); P[0] = R.h[0] - v[0]; P[1] = R.h[1] - v[1]; P[2] = R.h[2] - v[2];
  let low = 0;
  for (let s = 0; s < 2; s++) { const b = LEG[s] * 3, g = B.side[s], L = (g.th + g.sn) * .9985; hang(Q, P, J, LEG[s], 0); const dx = P[b] - R.a[s * 3], dz = P[b + 2] - R.a[s * 3 + 2], top = R.a[s * 3 + 1] + sqrt(max(.01, L * L - dx * dx - dz * dz)); low = max(low, P[b + 1] - top); }
  P[1] -= low;
  hang(Q, P, J, 1, 0); hang(Q, P, J, 2, 1); hang(Q, P, J, 3, 2); hang(Q, P, J, 4, 3);
  for (let s = 0; s < 2; s++) {
    const b = LEG[s], g = B.side[s], i = b * 4, w = B.inv; hang(Q, P, J, b, 0);
    const hx = P[b * 3], hy = P[b * 3 + 1], hz = P[b * 3 + 2]; let dx = R.a[s * 3] - hx, dy = R.a[s * 3 + 1] - hy, dz = R.a[s * 3 + 2] - hz, d = hypot(dx, dy, dz) || 1; const far = (g.th + g.sn) * .9985; if (d > far) { const f = far / d; dx *= f; dy *= f; dz *= f; d = far; }
    mul(q1, 0, Q[i], Q[i + 1], Q[i + 2], Q[i + 3], -w[i], -w[i + 1], -w[i + 2], w[i + 3]); spin(v, q1[0], q1[1], q1[2], q1[3], 0, 0, -1);
    const c = sat((g.th * g.th + d * d - g.sn * g.sn) / (2 * g.th * d)), x = g.th * c, y = g.th * sqrt(1 - c * c), ux = dx / d, uy = dy / d, uz = dz / d; let fx = v[0], fy = v[1], fz = v[2]; const f = fx * ux + fy * uy + fz * uz; fx -= f * ux; fy -= f * uy; fz -= f * uz; const l = 1 / (hypot(fx, fy, fz) || 1);
    const kx = ux * x + fx * l * y, ky = uy * x + fy * l * y, kz = uz * x + fz * l * y; pose.limb(b, B, kx, ky, kz, -fx * l, -fy * l, -fz * l); pose.limb(b + 1, B, dx - kx, dy - ky, dz - kz, -fx * l, -fy * l, -fz * l);
    P[b * 3 + 3] = hx + kx; P[b * 3 + 4] = hy + ky; P[b * 3 + 5] = hz + kz; P[b * 3 + 6] = hx + dx; P[b * 3 + 7] = hy + dy; P[b * 3 + 8] = hz + dz;
    const n = (b + 2) * 4, t = R.t[s] / 2; hang(Q, P, J, b + 3, b + 2); toe(Q, n, g.yaw, t);
  }
  for (let s = 0; s < 2; s++) {
    const b = ARM[s], c = s * 3; hang(Q, P, J, b, 2); spin(v, Q[8], Q[9], Q[10], Q[11], R.c[c], R.c[c + 1], R.c[c + 2]); for (let e = 0; e < 3; e++) P[b * 3 + e] += v[e];
    hang(Q, P, J, b + 1, b); hang(Q, P, J, b + 2, b + 1); clear(Q, P, B, s, k);
  }
}
function clear(Q, P, B, s, k) {
  const G = moves.girth[B.name], N = B.knuckle?.[s]; if (!G || !N) return;
  const J = B.J, b = ARM[s], S = b * 3, W = S + 6, i = b * 4;
  for (let pass = 0; pass < 4; pass++) {
    let best = .002, px = 0, py = 0, pz = 0;
    for (let tip = .7; tip < 2; tip += .55) {
      spin(v, Q[i + 8], Q[i + 9], Q[i + 10], Q[i + 11], N[0] * tip, N[1] * tip, N[2] * tip); const x = P[W] + v[0], y = P[W + 1] + v[1], z = P[W + 2] + v[2], c = y > P[7] ? 2 : 1, q = c * 4, p = c * 3;
      spin(u, -Q[q], -Q[q + 1], -Q[q + 2], Q[q + 3], x - P[p], y - P[p + 1], z - P[p + 2]);
      const rx = u[0] + J[p], ry = u[1] + J[p + 1], rz = u[2] + J[p + 2], at = (ry - G[0]) / G[1]; if (at < -.5 || at > 7) continue;
      const n = min(6, max(0, floor(at))), f = sat(at - n), side = rz < 0 ? 2 : 18, d = mix(G[side + n], G[side + n + 1], f) + .036, h = mix(G[10 + n], G[11 + n], f) + .034, e = sqrt(rx * rx / (h * h) + rz * rz / (d * d)); if (e >= 1) continue;
      const g = 1 / max(.35, e) - 1, m = hypot(rx, rz) * g; if (m < best) continue; best = m; spin(u, Q[q], Q[q + 1], Q[q + 2], Q[q + 3], rx * g, 0, rz * g); px = u[0]; py = u[1]; pz = u[2];
    }
    if (best === .002) return;
    const ax = P[W] - P[S], ay = P[W + 1] - P[S + 1], az = P[W + 2] - P[S + 2], bx = ax + px * k, by = ay + py * k, bz = az + pz * k, l = 1 / (hypot(ax, ay, az) * hypot(bx, by, bz) || 1);
    let qx = (ay * bz - az * by) * l, qy = (az * bx - ax * bz) * l, qz = (ax * by - ay * bx) * l, qw = 1 + (ax * bx + ay * by + az * bz) * l; const r = 1 / hypot(qx, qy, qz, qw); qx *= r; qy *= r; qz *= r; qw *= r;
    for (let n = i; n < i + 12; n += 4) { mul(q1, 0, qx, qy, qz, qw, Q[n], Q[n + 1], Q[n + 2], Q[n + 3]); for (let e = 0; e < 4; e++) Q[n + e] = q1[e]; }
    hang(Q, P, J, b + 1, b); hang(Q, P, J, b + 2, b + 1);
  }
}
function toe(Q, n, yaw, t) {
  const y = yaw / 2; mul(q1, 0, Q[n], Q[n + 1], Q[n + 2], Q[n + 3], 0, -sin(y), 0, cos(y)); const a = sin(t), c = cos(t), x = q1[0], yy = q1[1], z = q1[2], w = q1[3];
  mul(q1, 0, x, yy, z, w, a, 0, 0, c); mul(Q, n + 4, q1[0], q1[1], q1[2], q1[3], 0, sin(y), 0, cos(y));
}
function hang(Q, P, J, b, par) { const i = par * 3, j = b * 3, q = par * 4; spin(v, Q[q], Q[q + 1], Q[q + 2], Q[q + 3], J[j] - J[i], J[j + 1] - J[i + 1], J[j + 2] - J[i + 2]); P[j] = P[i] + v[0]; P[j + 1] = P[i + 1] + v[1]; P[j + 2] = P[i + 2] + v[2]; }
