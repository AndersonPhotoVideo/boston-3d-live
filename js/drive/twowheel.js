// Arcade two-wheeler. Auto-balances: it leans into the turn and never falls over.
// Kinematic bicycle (yaw = v * tan(steer) / wheelbase) plus a grip cap, so a light
// bike can flick through a junction and a heavier moped scrubs instead of flipping.
// Writes the same state the car solver uses (vx, steer, wheel spin, pose.roll).
//
// tuning: mass, wheelbase, radius, Rf, Rr, topSpeed (m/s), accel, brake, coast, drag,
// steer (rad at rest), steerFade (per m/s), steerRate, lean, leanMax, leanRate,
// grip (g), scrub, reverse, pivot, gearRatio, idle, redline, sound ('bike'|'moped').

const G = 9.80665;
const clamp = (x, a, b) => x < a ? a : (x > b ? b : x);

export function stepTwoWheel(car, input, tuning, dt, env) {
  if (dt <= 0) return;
  const T = tuning;
  const throttle = clamp(input.throttle || 0, 0, 1);
  const brake = clamp(Math.max(input.brake || 0, input.handbrake ? 1 : 0), 0, 1);
  const spd = Math.abs(car.vx);

  if (spd < 0.45 && brake > 0.55 && throttle < 0.12) car._hold = (car._hold || 0) + dt;
  else car._hold = throttle > 0.2 ? 0 : (car._hold || 0) * 0.5;
  if (car._hold > 0.28) car._rev = true;
  if (throttle > 0.2) car._rev = false;

  let ax;
  if (car._rev && throttle < 0.15) {
    const target = -(T.reverse || 2);
    ax = (target - car.vx) * 2.4 * Math.max(brake, 0.35);
  } else if (brake > 0.04 && car.vx > 0.15) {
    ax = -brake * T.brake;
  } else if (throttle > 0.02) {
    const frac = Math.max(0, car.vx / T.topSpeed);
    const room = 1 - Math.pow(frac, T.taper == null ? 2 : T.taper);
    ax = throttle * T.accel * Math.max(0, room);
  } else {
    const drag = (T.coast || 0.2) + spd * (T.drag || 0.04);
    ax = -Math.sign(car.vx) * drag;
    if (spd < drag * dt) ax = -car.vx / Math.max(dt, 1e-4);
  }

  car.vx += ax * dt;
  car.vx = clamp(car.vx, -(T.reverse || 2), T.topSpeed);

  const steerMax = T.steer / (1 + (T.steerFade || 0) * Math.abs(car.vx));
  const steerTarget = clamp(input.steerCmd || 0, -1, 1) * steerMax;
  const rate = T.steerRate || 4;
  car.steer += clamp(steerTarget - car.steer, -rate * dt, rate * dt);

  let yaw = car.vx * Math.tan(clamp(car.steer, -1.15, 1.15)) / T.wheelbase;
  if (Math.abs(car.vx) < 1.2) yaw += car.steer * (1.2 - Math.abs(car.vx)) * (T.pivot == null ? 0.9 : T.pivot);
  const ay = car.vx * yaw;
  const ayMax = (T.grip || 1) * G;
  if (Math.abs(ay) > ayMax && Math.abs(car.vx) > 0.8) {
    yaw *= ayMax / Math.abs(ay);
    car.vx -= Math.sign(car.vx) * (T.scrub || 0.5) * dt;
    car.vx = clamp(car.vx, -(T.reverse || 2), T.topSpeed);
  }
  car.yawRate = yaw;
  car.vy *= Math.exp(-10 * dt);

  const leanT = clamp(-car.steer * Math.abs(car.vx) * (T.lean || 0.4), -(T.leanMax || 0.4), T.leanMax || 0.4);
  const kLean = 1 - Math.exp(-(T.leanRate || 6) * dt);
  car.pose.roll += (leanT - car.pose.roll) * kLean;
  const pitchT = clamp(-ax * 0.012, -0.05, 0.045);
  car.pose.pitch += (pitchT - car.pose.pitch) * (1 - Math.exp(-8 * dt));
  car.pose.heave += (0 - car.pose.heave) * (1 - Math.exp(-8 * dt));

  car.wFL = car.wFR = car.vx / T.Rf;
  car.wRL = car.wRR = car.vx / T.Rr;

  const th = car.heading;
  const fx = Math.sin(th), fz = -Math.cos(th);
  const prevX = car.x, prevZ = car.z;
  car.x += fx * car.vx * dt;
  car.z += fz * car.vx * dt;
  car.heading -= yaw * dt;

  if (env && env.wet && env.wet(car.x, car.z)) {
    car.x = prevX; car.z = prevZ;
    car.vx *= 0.35;
  }
  if (env && env.collide) {
    const hit = env.collide(car.x, car.z, T.radius || 0.5);
    if (hit && hit.hit) {
      car.x = hit.x; car.z = hit.z;
      const nx = hit.nx || 0, nz = hit.nz || 0;
      const nd = fx * nx + fz * nz;
      const vn = car.vx * nd;
      // Drop only the speed aimed into the wall, so a scrape slides instead of stopping dead.
      if (vn < 0) {
        car.vx -= vn * nd;
        car.vx *= 0.86;
        const impact = -vn;
        if (impact > 1.2 && car.collided <= 0) {
          car.collided = 1.2;
          car.lastImpactSpeed = impact;
          if (env.onImpact) env.onImpact(impact);
        }
      }
    }
  }
  if (env && env.contain) {
    const box = env.contain(car.x, car.z);
    if (box && box.clamped) {
      car.x = box.x; car.z = box.z;
      car.vx *= 0.2;
    }
  }

  car.speedMs = Math.hypot(car.vx, car.vy);
  car.speedMph = car.speedMs * 2.23694;
  car.gLong = ax / G;
  car.gLat = (car.vx * yaw) / G;
  car.axPrev = ax;
  car.ayPrev = car.vx * yaw;
  car.distance = (car.distance || 0) + Math.abs(car.vx) * dt;
  car.odometer = (car.odometer || 0) + Math.abs(car.vx) * dt;
  car.gear = car.vx > 0.35 ? 1 : (car.vx < -0.35 ? -1 : 0);

  if (T.sound === 'moped') {
    const idle = T.idle || 1200, red = T.redline || 7000;
    const pull = Math.abs(car.vx) / T.topSpeed;
    car.rpm = idle + pull * (red - idle) * (0.55 + 0.45 * throttle);
    if (throttle > 0.2 && car.rpm < idle + 600) car.rpm = idle + 600;
  } else {
    const wheelRpm = Math.abs(car.wRL) * 60 / (2 * Math.PI);
    car.rpm = (T.idle || 40) + wheelRpm / (T.gearRatio || 2.6);
  }
  car.engOmega = car.rpm * Math.PI / 30;

  const Fz = (T.mass || 90) * G * 0.5;
  for (let i = 0; i < 4; i++) {
    const t = car.tw[i];
    if (!t) continue;
    t.Fz = Fz; t.mu = T.grip || 1; t.kappa = 0; t.alpha = 0;
    t.Fx = 0; t.Fy = 0; t.used = 0; t.slip = 0; t.locked = false;
    t.sv = 0; t.vlat = 0;
  }
  if (car.collided > 0) car.collided -= dt;
}
