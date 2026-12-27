import { solver } from '../life/impact.js';
export { real, clash, meeting } from '../life/impact.js';

const { sin, cos, abs, max, min, hypot, sqrt, asin, atan2, PI, exp, sign } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const GRAVITY = 9.81;

export function createBody(o) {
  const M = o.m, h = o.h, tx = o.track / 2, zf = o.front, zr = -o.rear, hl = o.hl, hw = o.hw, H = o.H, mid = o.mid || 0, base = zf - zr;
  const Ip = M * ((2 * hl) ** 2 + H * H) / 12 * .92, Ir = max(o.roll || 0, M * ((2 * hw) ** 2 + H * H) / 12), Iy = o.yaw || M * (hl * hl + hw * hw) / 3;
  const hz = o.hertz || 1.7, stiff = (2 * PI * hz) ** 2, sag = GRAVITY / stiff, bump = o.bump || .1, damp = 2 * (o.zeta || .38) * sqrt(stiff);
  const Z = [zf, zf, zr, zr], X = [tx, -tx, tx, -tx], share = [-zr / base / 2, -zr / base / 2, zf / base / 2, zf / base / 2].map(v => v * M);
  const low = .16 - h, roof = H - h, hull = [];
  for (const s of [1, -1]) {
    hull.push([s * hw * .94, low, mid + hl * .97], [s * hw * .94, low, mid - hl * .97], [s * hw, .75 - h, mid + hl * .9], [s * hw, .75 - h, mid - hl * .9]);
    hull.push([s * hw * (o.boxy ? .94 : .74), roof, mid + hl * (o.boxy ? .5 : .16)], [s * hw * (o.boxy ? .94 : .74), roof, mid - hl * (o.boxy ? .92 : .42)]);
  }
  const floor = o.floor, pen = [0, 0, 0, 0], load = [0, 0, 0, 0], grip = [1, 1, 1, 1], g = [0, 0, 0, 0], climb = [0, 0, 0, 0];
  const out = { x: 0, y: 0, z: 0, pitch: 0, roll: 0, yaw: PI, heave: 0, dive: 0, lean: 0, hang: [0, 0, 0, 0] };
  const land = { t: 0, height: 0, metres: 0, speed: 0, hop: false };
  const b = {
    M, h, Ip, Ir, Iy, sag, load, grip, out, live: false, wild: false, air: false, flight: 0, top: 0, landed: null, over: 0, calm: 0, still: false, flip: 0, level: 0,
    y: 0, vy: 0, p: 0, r: 0, wp: 0, wr: 0, trip: 0, gy: 0, x: 0, z: 0, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, dazed: 0, event: null,
  };
  let x0 = 0, z0 = 0, gap = 0, gapX = 0, gapZ = 0, ghost = 0, qx = 0, qy = 0, qz = 0, qw = 1, nX = 0, nZ = 0, normalAt = 0, soft = 0;
  let Lx = 1, Ly = 0, Lz = 0, Ux = 0, Uy = 1, Uz = 0, Fx = 0, Fy = 0, Fz = 1;

  function ground(x, z, ref, was) {
    const y = floor(x, z, ref);
    if (y - was > .55) return was;
    return y;
  }
  b.seat = (x, z, heading, y) => {
    b.live = true; b.wild = b.air = b.still = false; b.flight = b.over = b.calm = b.flip = b.trip = b.vy = b.wp = b.wr = b.p = b.r = 0; b.landed = null; gap = ghost = 0;
    const s = sin(heading), c = -cos(heading), at = y ?? floor(x, z, undefined);
    for (let i = 0; i < 4; i++) g[i] = clamp(floor(x + s * Z[i] + c * X[i], z + c * Z[i] - s * X[i], at + .5), at - .5, at + .5);
    level(); b.gy = floor(x, z, at + .3); pen.fill(0); grip.fill(1); b.x = x; b.z = z; report(x, z, heading);
  };
  function level() {
    const f = (g[0] + g[1]) / 2, k = (g[2] + g[3]) / 2; b.p = -atan2(f - k, base); b.r = atan2((g[0] + g[2] - g[1] - g[3]) / 2, 2 * tx); b.y = k + (f - k) * -zr / base;
  }
  b.move = (y, x, z) => { const d = y - b.y; b.y = y; b.gy += d; b.level += d; for (let i = 0; i < 4; i++) g[i] += d; x0 = x; z0 = z; gap = 0; if (b.wild) { b.cy += d; b.x = x; b.z = z; } };
  b.turn = a => {
    const c = cos(a), s = sin(a), vx = b.vx * c - b.vz * s, wx = b.wx * c - b.wz * s; b.vz = b.vx * s + b.vz * c; b.vx = vx; b.wz = b.wx * s + b.wz * c; b.wx = wx;
    const k = sin(-a / 2), q = cos(a / 2), X = q * qx + k * qz, Y = q * qy + k * qw, Zq = q * qz - k * qx, W = q * qw - k * qy; qx = X; qy = Y; qz = Zq; qw = W; axes();
  };

  b.ride = (dt, car, ax, ay) => {
    if (!b.live) b.seat(car.x, car.z, car.heading);
    const s = sin(car.heading), c = -cos(car.heading), sp = sin(b.p), sr = sin(b.r), vF = car.vx;
    let n = 0, lift = 0, mp = 0, mr = 0, far = 1e9;
    const was = b.gy; let y = floor(car.x, car.z, b.y + .3);
    if (y < was - 1.2 && !b.air) { if (!gap) { gapX = car.x; gapZ = car.z; } gap += dt; if (gap < .12 && hypot(car.x - gapX, car.z - gapZ) < 3) y = was; } else gap = 0;
    const jump = y - was; if (jump > .55 && y - b.y > .45) { ghost -= y - b.y; b.y = y; b.vy = max(0, b.vy); g.fill(y); level(); }
    b.gy = y;
    for (let i = 0; i < 4; i++) {
      const wx = car.x + s * Z[i] + c * X[i], wz = car.z + c * Z[i] - s * X[i], dy = X[i] * sr - Z[i] * sp, q = floor(wx, wz, b.y + dy + .5);
      const seen = q - y > .55 + abs(Z[i] * b.p) || y - q > 1.2 && !b.air ? y - Z[i] * sp + X[i] * sr : q, step = seen - g[i], cap = .012 + abs(vF) * dt * .75;
      const add = step > cap && step < .5 ? cap : step; g[i] += add; climb[i] = add / dt;
      const now = g[i] - b.y - dy, rate = b.air && pen[i] < -sag ? 0 : clamp((now - pen[i]) / dt, -2.6, 2.6); pen[i] = now; far = min(far, -now);
      let N = 0; if (now > -sag) N = max(0, share[i] * (stiff * (now + sag) + damp * rate));
      load[i] = N = min(N, share[i] * GRAVITY * 7); grip[i] = clamp((now + sag + .13) / .05, 0, 1);
      if (N) n++; lift += N; mp -= N * Z[i]; mr += N * X[i];
    }
    const light = clamp(lift / (M * GRAVITY * .45), 0, 1); if (light < 1) for (let i = 0; i < 4; i++) grip[i] *= light;
    const tipAt = M * GRAVITY * tx * (b.trip > 0 ? 1.25 : .82), on = n ? 1 : 0;
    b.trip = max(0, b.trip - dt);
    mp -= M * ax * h * 1.35 * on; mr += clamp(M * ay * h * (o.sway || 1.15), -tipAt, tipAt) * on;
    if (rise > 0) { const u = min(rise, 22 * dt); rise -= u; b.vy += u; b.wp -= u * .05; }
    b.vy += (lift / M - GRAVITY) * dt; b.wp += mp / Ip * dt; b.wr += mr / Ir * dt;
    if (!n) { b.wp += ((-atan2(b.vy, max(9, abs(vF))) * .6 - b.p) * 1.5 - b.wp * .5) * dt; b.wr += (-b.r * 1.3 - b.wr * .4) * dt; }
    let blow = 0;
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) {
      const deep = pen[i] - bump; if (deep <= 0) continue;
      const rise = slopeRate(i, car), v = b.vy + b.wr * X[i] - b.wp * Z[i] - rise; if (v >= 0) continue;
      const J = -v * (v < -1.5 ? 1.16 : 1) / (1 / M + X[i] * X[i] / Ir + Z[i] * Z[i] / Ip); b.vy += J / M; b.wr += J * X[i] / Ir; b.wp -= J * Z[i] / Ip; if (-v > blow) { blow = -v; soft = i; }
    }
    b.y += b.vy * dt; b.p += b.wp * dt; b.r += b.wr * dt;
    let deep = 0; for (let i = 0; i < 4; i++) deep = max(deep, g[i] - (b.y + X[i] * sin(b.r) - Z[i] * sin(b.p)) - bump - .02); if (deep > 0) b.y += deep * .5;
    if (n && b.air) { land.t = b.flight; land.height = b.top; land.metres = hypot(car.x - x0, car.z - z0); land.speed = max(0, b.fall); if (b.flight > .1) b.landed = land; b.air = false; }
    if (!n && !b.air) { b.air = true; b.flight = b.top = 0; x0 = car.x; z0 = car.z; }
    if (b.air) { b.flight += dt; b.top = max(b.top, min(far, b.y - y)); b.fall = -b.vy; }
    if (blow > 2.2 && b.event) b.event(X[soft] > 0 ? hw : -hw, .15, Z[soft] > 0 ? hl : -hl, 0, 1, 0, blow, 'ground');
    ghost *= exp(-dt * 16);
    if (!(abs(b.y) < 1e4) || !(abs(b.p) < 9) || !(abs(b.r) < 9) || !(abs(b.vy) < 200)) b.seat(car.x, car.z, car.heading);
    if (abs(b.r) > .66 || abs(b.p) > .85 || abs(b.wr) > 4.2 && abs(b.r) > .2) launch(car);
    else report(car.x, car.z, car.heading);
  };
  function slopeRate(i, car) { const w = i ^ 2, a = clamp((g[i] - g[w]) / (Z[i] - Z[w]) * car.vx, -8, 8), q = climb[i]; return a * q <= 0 ? 0 : abs(a) < abs(q) ? a : q; }

  let bend = 0, wait = 0, rise = 0;
  b.crest = (car, slope, free) => {
    wait -= abs(car.vx) / 60; if (rise > 0 || car.vx < 18 || b.air || b.wild || wait > 0) return;
    const s = sin(car.heading), c = -cos(car.heading), k = (slope(car.x - s * 6, car.z - c * 6, car.heading) - slope(car.x + s * 6, car.z + c * 6, car.heading)) / 12, top = bend; bend = k;
    if (k < .0018 || k > .02 || k > top || abs(car.ayPrev || 0) > 5 || !free()) return;
    rise = clamp((car.vx - 12) / 12, .5, 1) * clamp(.6 + k / .009, .8, 1.15) * 2.9; wait = 70; bend = 0;
  };

  b.kick = (jf, jl, up = 0, lf = 0, ll = 0) => {
    if (b.wild) return;
    const side = abs(jl) / M, hard = max(0, side - 7); up += M * min(3, hard * .3);
    b.wp = clamp(b.wp - clamp(jf, -M * 20, M * 20) * h * .72 / Ip - up * lf / Ip, -5, 5); b.wr = clamp(b.wr + jl * h * (.3 + min(.6, hard * .07)) / Ir + up * ll / Ir, -8, 8); b.vy += up / M;
    b.trip = max(b.trip, min(1.2, hypot(jf, jl) / M * .12));
  };

  b.struck = (df, dl) => {
    const a = abs(dl), r = -sign(dl) * min(6, .105 * a ** 1.35) * min(1.5, h / tx / .72), p = clamp(-df * .055, -1.2, 1.2), up = min(2.6, .16 * max(0, hypot(df, dl) - 3));
    if (b.wild) { b.gyro(p, r); b.vy += up; b.calm = 0; b.still = false; } else { b.wp = clamp(b.wp + p, -5, 5); b.wr = clamp(b.wr + r, -8, 8); b.vy += up; b.trip = max(b.trip, min(1.2, a * .1)); }
  };

  function report(x, z, heading) {
    const a = max(pen[0], -sag), e = max(pen[1], -sag), d = max(pen[2], -sag), k = max(pen[3], -sag), f = min(bump, (a + e) / 2), q = min(bump, (d + k) / 2), l = (a + d) / 2, m = (e + k) / 2;
    const rise = q + (f - q) * -zr / base, tilt = -atan2(f - q, base), lean = atan2(l - m, 2 * tx);
    out.x = x; out.z = z; out.y = b.y + rise + ghost; out.pitch = b.p + tilt; out.roll = b.r + lean; out.yaw = PI - heading; out.heave = rise; out.dive = -tilt; out.lean = -lean; b.level = b.y + ghost;
    for (let i = 0; i < 4; i++) out.hang[i] = clamp(clamp(pen[i], -sag, bump) - rise + Z[i] * tilt - X[i] * lean, -.1, .1);
  }

  function axes() {
    const n = 1 / hypot(qx, qy, qz, qw); qx *= n; qy *= n; qz *= n; qw *= n;
    Lx = 1 - 2 * (qy * qy + qz * qz); Ly = 2 * (qx * qy + qw * qz); Lz = 2 * (qx * qz - qw * qy);
    Ux = 2 * (qx * qy - qw * qz); Uy = 1 - 2 * (qx * qx + qz * qz); Uz = 2 * (qy * qz + qw * qx);
    Fx = 2 * (qx * qz + qw * qy); Fy = 2 * (qy * qz - qw * qx); Fz = 1 - 2 * (qx * qx + qy * qy);
  }
  function euler(yaw, p, r) {
    const a = sin(yaw / 2), A = cos(yaw / 2), e = sin(p / 2), E = cos(p / 2), c = sin(r / 2), C = cos(r / 2);
    qx = e * A * C + E * a * c; qy = E * a * C - e * A * c; qz = E * A * c - e * a * C; qw = E * A * C + e * a * c; axes();
  }
  function launch(car) {
    const s = sin(car.heading), c = -cos(car.heading); euler(PI - car.heading, b.p, b.r);
    b.vx = s * car.vx + c * car.vy; b.vz = c * car.vx - s * car.vy; b.x = car.x + Ux * h; b.z = car.z + Uz * h; b.cy = b.y + Uy * h + ghost; ghost = 0;
    const X1 = cos(PI - car.heading), X3 = -sin(PI - car.heading); b.wx = b.wp * X1 + b.wr * Fx; b.wy = car.yawRate + b.wr * Fy; b.wz = b.wp * X3 + b.wr * Fz; begin(); show();
  }
  function begin() { b.live = b.wild = true; b.still = false; b.over = b.calm = b.flip = b.age = 0; b.landed = null; normalAt = 0; pen.fill(-1); }
  b.launch = launch;
  b.start = (x, y, z, heading, vx, vz, w, pitch = 0) => { euler(PI - heading, pitch, 0); b.x = x + Ux * h; b.z = z + Uz * h; b.cy = y + Uy * h; b.gy = y; b.vx = vx; b.vy = 0; b.vz = vz; b.wx = b.wz = 0; b.wy = w; begin(); show(); };

  function push(rx, ry, rz, jx, jy, jz) {
    b.vx += jx / M; b.vy += jy / M; b.vz += jz / M;
    const a = ry * jz - rz * jy, e = rz * jx - rx * jz, d = rx * jy - ry * jx, l = (a * Lx + e * Ly + d * Lz) / Ip, u = (a * Ux + e * Uy + d * Uz) / Iy, f = (a * Fx + e * Fy + d * Fz) / Ir;
    b.wx += l * Lx + u * Ux + f * Fx; b.wy += l * Ly + u * Uy + f * Fy; b.wz += l * Lz + u * Uz + f * Fz;
  }
  function give(rx, ry, rz, nx, ny, nz) {
    const a = ry * nz - rz * ny, e = rz * nx - rx * nz, d = rx * ny - ry * nx, l = a * Lx + e * Ly + d * Lz, u = a * Ux + e * Uy + d * Uz, f = a * Fx + e * Fy + d * Fz;
    return 1 / M + l * l / Ip + u * u / Iy + f * f / Ir;
  }
  function touch(rx, ry, rz, nx, ny, nz, e, mu) {
    const vx = b.vx + b.wy * rz - b.wz * ry, vy = b.vy + b.wz * rx - b.wx * rz, vz = b.vz + b.wx * ry - b.wy * rx, vn = vx * nx + vy * ny + vz * nz; if (vn >= 0) return 0;
    const J = -(1 + (vn < -1.3 ? e : 0)) * vn / give(rx, ry, rz, nx, ny, nz); let tx = vx - vn * nx, ty = vy - vn * ny, tz = vz - vn * nz; const vt = hypot(tx, ty, tz);
    if (vt > 1e-4) { tx /= vt; ty /= vt; tz /= vt; const F = min(mu * J, vt / give(rx, ry, rz, tx, ty, tz)); push(rx, ry, rz, J * nx - F * tx, J * ny - F * ty, J * nz - F * tz); } else push(rx, ry, rz, J * nx, J * ny, J * nz);
    return -vn;
  }
  b.hit = (px, py, pz, jx, jy, jz) => { if (!b.wild) return; push(px - b.x, py - b.cy, pz - b.z, jx, jy, jz); b.still = false; b.calm = 0; };
  b.top3 = () => b.cy;
  b.gyro = (p, r) => { b.wx += Lx * p + Fx * r; b.wy += Ly * p + Fy * r; b.wz += Lz * p + Fz * r; };

  b.tumble = (dt, walls, hold = .2) => {
    b.age += dt; if (b.flip) return turnOver(dt);
    b.vy -= GRAVITY * dt; const quiet = exp(-dt * .25), W = hypot(b.wx, b.wy, b.wz), k = quiet * (W > 9 ? 9 / W : 1); b.wx *= k; b.wy *= k; b.wz *= k;
    if (b.age >= normalAt) { normalAt = b.age + .06; const y = floor(b.x, b.z, b.cy), a = floor(b.x + .8, b.z, b.cy) - y, d = floor(b.x, b.z + .8, b.cy) - y; nX = abs(a) < .5 ? -a / .8 : 0; nZ = abs(d) < .5 ? -d / .8 : 0; if (!(y - b.gy > .9)) b.gy = y; }
    const nl = 1 / hypot(nX, 1, nZ), nx = nX * nl, ny = nl, nz = nZ * nl, at = (x, z) => b.gy - (x - b.x) * nX - (z - b.z) * nZ;
    let n = 0, deep = 0, blow = 0, bx = 0, by = 0, bz = 0;
    if (Uy > .3) for (let i = 0; i < 4; i++) {
      const rx = Lx * X[i] - Ux * h + Fx * Z[i], ry = Ly * X[i] - Uy * h + Fy * Z[i], rz = Lz * X[i] - Uz * h + Fz * Z[i], now = at(b.x + rx, b.z + rz) - b.cy - ry;
      const vy = b.vy + b.wz * rx - b.wx * rz, vx = b.vx + b.wy * rz - b.wz * ry, vz = b.vz + b.wx * ry - b.wy * rx; pen[i] = now; load[i] = 0;
      if (now <= -sag) continue; const N = clamp(share[i] * (stiff * (now + sag) - damp * clamp(vy + vx * nX + vz * nZ, -2.6, 2.6)), 0, share[i] * GRAVITY * 7); load[i] = N; if (!N) continue; n++;
      const fl = 1 / (hypot(Fx, Fz) || 1), fx = Fx * fl, fz = Fz * fl, va = vx * fx + vz * fz, vs = vx * fz - vz * fx, roll = clamp(-va * share[i], -hold * N * dt, hold * N * dt), side = clamp(-vs * share[i] * .8, -.85 * N * dt, .85 * N * dt);
      push(rx, ry, rz, nx * N * dt + fx * roll + fz * side, ny * N * dt, nz * N * dt + fz * roll - fx * side);
      if (now > bump) { const v = touch(rx, ry, rz, nx, ny, nz, .14, .2); if (v > blow) { blow = v; bx = X[i]; by = -h; bz = Z[i]; } deep = max(deep, now - bump); }
    }
    else pen.fill(-1);
    let roofed = 0, on = n;
    for (let j = 0; j < 2; j++) for (let i = 0; i < hull.length; i++) {
      const q = hull[i], rx = Lx * q[0] + Ux * q[1] + Fx * q[2], ry = Ly * q[0] + Uy * q[1] + Fy * q[2], rz = Lz * q[0] + Uz * q[1] + Fz * q[2], now = at(b.x + rx, b.z + rz) - b.cy - ry; if (now <= 0) continue;
      if (!j) { on++; if (q[1] > .1) roofed++; } deep = max(deep, now);
      const v = touch(rx, ry, rz, nx, ny, nz, .22, .42); if (v > blow) { blow = v; bx = q[0]; by = q[1]; bz = q[2]; }
    }
    if (deep > .01) b.cy += min(.05, (deep - .01) * .35);
    if (walls) wall(walls);
    const was = b.cy; b.x += b.vx * dt; b.cy += b.vy * dt; b.z += b.vz * dt;
    const a = b.wx * dt / 2, e = b.wy * dt / 2, d = b.wz * dt / 2, x = qx + a * qw + e * qz - d * qy, y = qy + e * qw + d * qx - a * qz, z = qz + d * qw + a * qy - e * qx, w = qw - a * qx - e * qy - d * qz; qx = x; qy = y; qz = z; qw = w; axes();
    b.gy -= b.vx * dt * nX + b.vz * dt * nZ;
    if (!(abs(b.x) < 1e6) || !(abs(b.cy) < 1e4) || !(abs(b.z) < 1e6) || !(abs(qw) <= 1.01)) { b.lost = true; b.x = b.x0 || 0; b.z = b.z0 || 0; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; qx = qz = 0; qy = 1; qw = 0; axes(); b.cy = floor(b.x, b.z, undefined) + h; } else { b.x0 = b.x; b.z0 = b.z; }
    if (blow > 2 && b.event) b.event(bx, by + h, bz, Lx * nx + Ly * ny + Lz * nz, Ux * nx + Uy * ny + Uz * nz, Fx * nx + Fy * ny + Fz * nz, blow, by > .1 ? 'roof' : 'ground');
    b.air = !on; const slow = hypot(b.vx, b.vy, b.vz) < .35 && hypot(b.wx, b.wy, b.wz) < .35; const leaning = Uy > .45 && Uy < .93 || Uy > -.8 && Uy < -.45;
    if (on && leaning && hypot(b.wx, b.wy, b.wz) < 1.2) { const q = (Uy > 0 ? 3.5 : -3.5) * dt; b.wx -= Uz * q; b.wz += Ux * q; }
    if (on && b.age > 4) { const q = exp(-dt * 2); b.wx *= q; b.wy *= q; b.wz *= q; b.vx *= q; b.vz *= q; }
    b.calm = on && slow && !leaning ? b.calm + dt : 0;
    b.upright = Uy > .93 && n > 2; b.over = Uy < .5 && hypot(b.vx, b.vz) < 1.6 && on ? b.over + dt : Uy < .5 ? b.over : 0; b.still = b.calm > .35; show();
  };
  function wall(walls) {
    const fl = hypot(Fx, Fz), tall = fl < .5, r = tall ? hw * 1.15 : hw + .02, reach = tall ? 0 : hl - hw, fx = Fx / (fl || 1), fz = Fz / (fl || 1);
    for (let k = tall ? 0 : 1; k > -2; k -= 2) {
      const ox = fx * (mid + reach * k), oz = fz * (mid + reach * k), f = walls(b.x + ox, b.z + oz, r); if (!f.hit) { if (tall) break; continue; }
      const l = hypot(f.nx, f.nz) || 1, nx = f.nx / l, nz = f.nz / l, dx = f.x - b.x - ox, dz = f.z - b.z - oz, d = hypot(dx, dz), c = d > .6 ? .6 / d : 1; b.x += dx * c; b.z += dz * c;
      const rx = ox - nx * r, ry = -h * .25, rz = oz - nz * r, v = touch(rx, ry, rz, nx, 0, nz, .18, .3);
      if (v > 1.5 && b.event) b.event(rx * Lx + ry * Ly + rz * Lz, rx * Ux + ry * Uy + rz * Uz + h, rx * Fx + ry * Fy + rz * Fz, nx * Lx + nz * Lz, nx * Ux + nz * Uz, nx * Fx + nz * Fz, v, 'wall');
      if (tall) break;
    }
  }
  let fromY = 0; const from = [0, 0, 0, 1], to = [0, 0, 0, 1];
  b.right = () => {
    if (b.flip) return; b.flip = .001; from[0] = qx; from[1] = qy; from[2] = qz; from[3] = qw; fromY = b.cy; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0;
    const a = abs(Fy) < .92 ? atan2(Fx, Fz) : atan2(-Ux * sign(Fy), -Uz * sign(Fy)); to[0] = to[2] = 0; to[1] = sin(a / 2); to[3] = cos(a / 2); if (from[1] * to[1] + from[3] * to[3] < 0) { to[1] *= -1; to[3] *= -1; }
  };
  function turnOver(dt) {
    b.flip = min(1, b.flip + dt / 1.15); const u = b.flip, e = u * u * (3 - 2 * u), dot = clamp(from[0] * to[0] + from[1] * to[1] + from[2] * to[2] + from[3] * to[3], -1, 1), a = Math.acos(dot), s = sin(a) || 1, k = a < 1e-3 ? 1 - e : sin((1 - e) * a) / s, j = a < 1e-3 ? e : sin(e * a) / s;
    qx = from[0] * k + to[0] * j; qy = from[1] * k + to[1] * j; qz = from[2] * k + to[2] * j; qw = from[3] * k + to[3] * j; axes();
    const y = floor(b.x, b.z, b.cy); b.cy = fromY + (y + h - fromY) * e + sin(PI * u) * (hw * .55); if (u >= 1) { b.flip = 0; b.over = 0; b.upright = true; b.calm = 0; b.gy = y; } show();
  }
  function show() {
    out.x = b.x - Ux * h; out.z = b.z - Uz * h; out.y = b.cy - Uy * h; out.pitch = -asin(clamp(Fy, -1, 1)); out.roll = atan2(Ly, Uy); out.yaw = atan2(Fx, Fz); b.level = b.cy - h;
    const d = Uy > .3 ? clamp((pen[0] + pen[1] + pen[2] + pen[3]) / 4, -sag, bump) : -sag; out.heave = d; out.dive = out.lean = 0; out.hang.fill(0); out.x += Ux * d; out.y += Uy * d; out.z += Uz * d; b.Uy = Uy;
  }
  b.settle = car => {
    const heading = PI - atan2(Fx, Fz), X1 = cos(PI - heading), X3 = -sin(PI - heading); b.wild = false; b.p = -asin(clamp(Fy, -1, 1)); b.r = atan2(Ly, Uy); b.wp = b.wx * X1 + b.wz * X3; b.wr = b.wx * Fx + b.wy * Fy + b.wz * Fz; b.y = b.cy - Uy * h;
    const x = b.x - Ux * h, z = b.z - Uz * h; g.fill(b.gy); for (let i = 0; i < 4; i++) g[i] = b.y + X[i] * sin(b.r) - Z[i] * sin(b.p) + clamp(pen[i], -sag, bump); b.flight = 0; b.air = false; b.over = 0;
    const s = sin(heading), c = -cos(heading); car.x = x; car.z = z; car.heading = heading; car.vx = b.vx * s + b.vz * c; car.vy = b.vx * c - b.vz * s; car.yawRate = b.wy;
  };
  b.flat = () => { const f = hypot(Fx, Fz); return f > .35 ? PI - atan2(Fx, Fz) : null; };
  Object.defineProperty(b, 'up', { get: () => b.wild ? Uy : 1 });
  return b;
}

solver.make = createBody;
