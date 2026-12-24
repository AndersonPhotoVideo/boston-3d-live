// Porsche 911 GT3 RS (991.2), tuned up 2026-12-20: torque x1.5 x1.36 (~1000 hp), final drive 3.80, CdA 0.50
// (was 166 km/h, drag-limited). Started as the drive.html vehicle; retuned for the city (see _tools/drive_handling.mjs):
// stable load transfer, brakes and drive wheels that do not chatter, a reverse gear, stability control, a wall
// contact that slides instead of sticking.
// Body frame: x forward, y left. World heading 0 faces -Z (north).
// env: collide, wet, contain, slope, onImpact, onKey.
// tuning: optional overlay from js/vehicles. Omitted, every number below is the Storrow GT.
// Optional env.kind === 'two-wheel' and env.tuning select the arcade bicycle solver
// (js/drive/twowheel.js) instead of this 4-wheel model. With neither set, the car
// below is unchanged.

import { applyTuning } from '../vehicles/index.js';
import { stepTwoWheel } from './twowheel.js';
import { createBody } from './body.js';

export function createVehicle(env, tuning) {
  const FIXED_DT = 1 / 240;
  const MAX_SUBSTEPS = 30;
  const V = {
    m0: 1450.0, frontPct: 0.39, rearPct: 0.61, L: 2.453,
    trackF: 1.588, trackR: 1.505, hCG0: 0.440, clearance: 0.1125,
    a0: 0.61 * 2.453, b0: 0.39 * 2.453,
    Izz0: 2150.0, Ixx0: 520.0, Iwr: 1.55, Ieng: 0.30,
    kf: 95000, kr: 135000, cbf: 5800, crf: 8200, cbr: 7200, crr: 10400,
    FzNom: 4000.0, kLoad: 0.14, mu0f: 1.32, mu0r: 1.36,
    Cx: 1.65, Bx: 11.5, Ex: 0.15, Cy: 1.45, By: 10.2, Ey: -0.25,
    kappaRef: 0.11, alphaRef: 0.14, Rf: 0.3468, Rr: 0.3642, Crr: 0.013,
    rho: 1.225, CdA: 0.50, ClA: 1.05, clF: 0.32, clR: 0.68,
    redline: 9000, idle: 950, shiftUpRpm: 8700, Teb: -0.014,
    torqueTable: [
      [950, 547], [1500, 636], [2000, 702], [2500, 759], [3000, 808],
      [3500, 849], [4000, 885], [4500, 914], [5000, 934], [5500, 949],
      [6250, 959], [7000, 951], [7500, 928], [8000, 889], [8500, 827],
      [9000, 479],
    ],
    gears: [3.750, 2.280, 1.700, 1.344, 1.114, 0.957, 0.844],
    finalDrive: 3.80, reverse: 3.2, reverseMax: 5.5, clutchC: 260, clutchCap: 1300, shiftTime: 0.22,
    lsdK: 900, lsdMaxNm: 300, brakeMax: 14500, biasF: 0.58,
    balMassMax: 200, balPosMin: -1.2, balPosMax: 1.2, balH: 0.60,
  };
  applyTuning(V, tuning);
  // Drift window (the Porsche only, i.e. no tuning overlay): in 1st and 2nd, stability and traction control let
  // the tail slide to about DRIFT_SLIP, then catch it firmly by DRIFT_CATCH so it never spins. 3rd and up unchanged.
  const driftAssist = V.driftAssist ?? !tuning;
  const DRIFT_SLIP = V.driftSlip ?? 0.52, DRIFT_CATCH = V.driftCatch ?? 0.26;
  // ~1000 hp: a progressive pedal keeps a light touch gentle (parking, phone throttle); full throttle is unchanged.
  const thrExp = V.thrExp ?? (tuning ? 1.0 : 1.7);
  // Share of drive torque at the rear: 1 = rear-wheel drive (the GT), 0.5 = even all-wheel drive,
  // 0 = front-wheel drive. A vehicle sets driveRear, or drive: 'fwd' / 'rwd'.
  const rearShare = V.driveRear != null ? V.driveRear : V.drive === 'fwd' ? 0 : 1;
  const ballast = { mass: 0, pos: 0.0, lsdLock: 0.65, preload: 0 };
  const dyn = { M: V.m0, aCG: V.a0, bCG: V.b0, hCG: V.hCG0, Izz: V.Izz0, FzStaticF: 0, FzStaticR: 0 };
  function refreshDynamics() {
    const m = ballast.mass, r = ballast.pos;
    dyn.M = V.m0 + m;
    dyn.aCG = V.a0 + (m * r) / dyn.M;
    dyn.bCG = V.L - dyn.aCG;
    dyn.hCG = (V.m0 * V.hCG0 + m * V.balH) / dyn.M;
    dyn.Izz = V.Izz0 + m * 1.96;
    dyn.FzStaticF = dyn.M * 9.80665 * dyn.bCG / V.L;
    dyn.FzStaticR = dyn.M * 9.80665 * dyn.aCG / V.L;
  }
  refreshDynamics();
  if (env.kind === 'two-wheel' && env.tuning) {
    if (env.tuning.redline) V.redline = env.tuning.redline;
    if (env.tuning.idle) V.idle = env.tuning.idle;
  }
  const cfg = { transmission: 'auto', abs: true, tc: true, esc: true, muScale: 1.0 };
  const G0 = 9.80665;
  const clamp = (x, a, b) => x < a ? a : (x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const sign = x => x < 0 ? -1 : 1;
  const smoothDamp = (cur, tgt, rate, dt) => cur + (tgt - cur) * (1 - Math.exp(-rate * dt));
  function interpTable(table, x) {
    if (x <= table[0][0]) return table[0][1];
    const n = table.length;
    if (x >= table[n - 1][0]) return table[n - 1][1];
    for (let i = 1; i < n; i++) {
      if (x <= table[i][0]) {
        const t = (x - table[i - 1][0]) / (table[i][0] - table[i - 1][0]);
        return lerp(table[i - 1][1], table[i][1], t);
      }
    }
    return table[n - 1][1];
  }

  const keys = Object.create(null);
  let gearHold = 0;
  const input = { throttle: 0, brake: 0, steerCmd: 0, handbrake: false, look: 0 };
  const touch = { steer: 0, throttle: 0, brake: 0, hand: false };
  const pad = { index: -1, prev: {}, look: 0, rumbleT: 0 };
  const PAD_BTN = ['cross', 'circle', 'square', 'triangle', 'l1', 'r1', 'l2b', 'r2b', 'create', 'options', 'l3', 'r3', 'up', 'down', 'left', 'right', 'ps', 'touch'];

  function readPad() {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = list[pad.index];
    if (!gp || !gp.connected) {
      gp = [...list].find(g => g && g.connected);
      if (!gp) return null;
      pad.index = gp.index;
    }
    const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const bv = i => (gp.buttons[i] ? gp.buttons[i].value : 0);
    const out = { lx: gp.axes[0] || 0, rx: gp.axes[2] || 0, r2: 0, l2: 0, btn: {} };
    if (gp.mapping === 'standard') {
      out.r2 = bv(7); out.l2 = bv(6);
      PAD_BTN.forEach((n, i) => { out.btn[n] = b(i); });
    }
    return out;
  }
  function padPressed(p, n) { return p.btn[n] && !pad.prev[n]; }
  function rumble(strong, weak, ms) {
    const list = navigator.getGamepads ? navigator.getGamepads() : [], gp = list[pad.index];
    const act = gp && gp.vibrationActuator;
    if (act && act.playEffect) act.playEffect('dual-rumble', { duration: ms, strongMagnitude: clamp(strong, 0, 1), weakMagnitude: clamp(weak, 0, 1) }).catch(() => {});
  }

  function pollInput(dt) {
    const tRaw = (keys['KeyW'] || keys['ArrowUp']) ? 1 : 0;
    const bRaw = (keys['KeyS'] || keys['ArrowDown']) ? 1 : 0;
    const sRaw = ((keys['KeyA'] || keys['ArrowLeft']) ? 1 : 0) - ((keys['KeyD'] || keys['ArrowRight']) ? 1 : 0);
    const p = readPad();
    let thr = Math.max(tRaw, touch.throttle), brk = Math.max(bRaw, touch.brake), steer = sRaw, analog = false;
    let padThr = 0, padBrk = 0;
    if (touch.steer) steer = touch.steer;
    if (p) {
      const dz = (v, d) => Math.abs(v) < d ? 0 : Math.sign(v) * (Math.abs(v) - d) / (1 - d);
      const lx = dz(p.lx, 0.07);
      if (lx !== 0) { steer = -Math.sign(lx) * Math.pow(Math.abs(lx), 1.6); analog = true; }
      if (p.r2 > 0.02) thr = Math.max(thr, padThr = p.r2);
      if (p.l2 > 0.02) brk = Math.max(brk, padBrk = p.l2);
      pad.look = smoothDamp(pad.look, dz(p.rx, 0.12) * Math.PI * 0.85, 8, dt);
      if (padPressed(p, 'r1')) keys['KeyE'] = true;
      if (padPressed(p, 'l1')) keys['KeyQ'] = true;
      if (padPressed(p, 'triangle')) env.onKey('KeyC');
      if (padPressed(p, 'circle')) env.onKey('KeyR');
      pad.prev = { ...p.btn };
      pad.rumbleT -= dt;
      if (pad.rumbleT <= 0) {
        pad.rumbleT = 0.08;
        let slip = 0;
        for (const t of car.tw) slip = Math.max(slip, t.slip);
        const s = clamp((slip - 0.12) * 2.2, 0, 0.8);
        if (s > 0.02) rumble(s, s * 0.4, 110);
      }
    } else pad.look = smoothDamp(pad.look, 0, 8, dt);
    input.look = pad.look;
    // Reverse like an automatic: at a stop, keep holding brake and the car backs up (brake pedal = gas
    // while in R, gas pedal = brake). Gas at a stop goes back to first.
    const stopped = Math.abs(car.vx) < 0.7, back = car.gear < 0;
    const want = back ? thr > 0.4 && brk < 0.1 : brk > 0.4 && thr < 0.1;
    gearHold = stopped && want ? gearHold + dt : 0;
    if (gearHold > (back ? 0.12 : 0.3)) { car.gear = back ? 1 : -1; car.shiftT = 0; gearHold = 0; input.throttle = input.brake = 0; }
    if (car.gear < 0) { [thr, brk] = [brk, thr]; [padThr, padBrk] = [padBrk, padThr]; }
    const analogPedal = analog || padThr > 0.02 || touch.throttle > 0;
    input.throttle = analogPedal ? smoothDamp(input.throttle, thr, 18, dt) : smoothDamp(input.throttle, thr, thr ? 7.5 : 11, dt);
    input.brake = padBrk > 0.02 || touch.brake > 0 ? smoothDamp(input.brake, brk, 22, dt) : smoothDamp(input.brake, brk, brk ? 12 : 14, dt);
    input.steerCmd = smoothDamp(input.steerCmd, steer, analog || touch.steer ? 12 : steer ? 4.2 : 9, dt);
    input.handbrake = !!keys['Space'] || touch.hand || !!(p && p.btn.cross);
  }

  const car = {
    x: 0, z: 0, heading: 0, vx: 0, vy: 0, yawRate: 0,
    wFL: 0, wFR: 0, wRL: 0, wRR: 0,
    rpm: V.idle, engOmega: V.idle * Math.PI / 30, gear: 0,
    shiftT: 0, shiftDir: 0, revMatchTarget: 0, driveTorqueSmooth: 0,
    steer: 0, axPrev: 0, ayPrev: 0,
    tw: [0, 1, 2, 3].map(() => ({ Fz: 0, mu: 0, kappa: 0, alpha: 0, Fx: 0, Fy: 0, used: 0, slip: 0, locked: false, sv: 0, vlat: 0 })),
    comp: [0, 0, 0, 0], compV: [0, 0, 0, 0], pose: { heave: 0, pitch: 0, roll: 0 },
    odometer: 0, distance: 0, gLong: 0, gLat: 0, speedMs: 0, speedMph: 0,
    collided: 0, lastImpactSpeed: 0, _px: 0, _pz: 0,
  };
  function wheelPos(i) {
    const halfF = V.trackF / 2, halfR = V.trackR / 2;
    switch (i) {
      case 0: return { x: dyn.aCG, y: halfF };
      case 1: return { x: dyn.aCG, y: -halfF };
      case 2: return { x: -dyn.bCG, y: halfR };
      default: return { x: -dyn.bCG, y: -halfR };
    }
  }
  const wheelR = [V.Rf, V.Rf, V.Rr, V.Rr];
  const body = env.floor && env.kind !== 'two-wheel' ? createBody({
    m: dyn.M, h: dyn.hCG, track: Math.min(V.trackF, V.trackR), front: dyn.aCG, rear: dyn.bCG, hl: (V.length || 4.55) / 2, hw: (V.width || 1.9) / 2, H: V.height || 1.28, mid: V.length ? 0 : 0.1,
    yaw: dyn.Izz, roll: V.Ixx0, hertz: V.hertz || (V.bounce ? 1.45 : tuning ? 1.65 : 1.9), boxy: (V.height || 0) > 2, floor: env.floor,
  }) : null;
  let half = 0, told = 0, crestT = 0;
  function tell(lx, y, lf, nl, ny, nf, dv, kind, other) {
    if (kind !== 'car' && dv < told) return;
    told = Math.max(told, dv * 1.25); env.onHit?.(lx, y, lf, nl, ny, nf, dv, kind, other);
  }
  if (body) body.event = (lx, y, lf, nl, ny, nf, dv, kind) => { tell(lx, y, lf, nl, ny, nf, dv, kind); if (dv > 3 && kind !== 'wall' && car.collided <= 0) { car.collided = 0.5; car.lastImpactSpeed = dv; env.onImpact(dv * (kind === 'roof' ? 0.8 : 0.35)); } };
  const wheelDriven = [rearShare < 0.999, rearShare < 0.999, rearShare > 0.001, rearShare > 0.001];
  // axle: [left, right] wheels on the locking diff. The rears, unless the car is front-wheel drive.
  const axle = rearShare <= 0.001 ? [0, 1] : [2, 3];
  const isFront = [true, true, false, false];
  // Wheel speed the gearbox sees: front and rear axles weighted by their share of drive.
  function drivenSpin() {
    return (car.wRL + car.wRR) * 0.5 * rearShare + (car.wFL + car.wFR) * 0.5 * (1 - rearShare);
  }
  function tireMu(i, Fz) {
    const mu0 = (i < 2 ? V.mu0f : V.mu0r) * cfg.muScale;
    return mu0 * Math.max(0.55, 1 - V.kLoad * (Fz - V.FzNom) / V.FzNom);
  }
  function pacejkaFx(kappa, Dx) {
    const Bxk = V.Bx * kappa;
    return Dx * Math.sin(V.Cx * Math.atan(Bxk - V.Ex * (Bxk - Math.atan(Bxk))));
  }
  function pacejkaFy(alpha, Dy) {
    const Bya = V.By * alpha;
    return -Dy * Math.sin(V.Cy * Math.atan(Bya - V.Ey * (Bya - Math.atan(Bya))));
  }
  function gearMaxSpeed(g) {
    const ratio = V.gears[g - 1] * V.finalDrive;
    const Rd = axle[0] < 2 ? V.Rf : V.Rr;
    return (V.redline * Math.PI / 30) / ratio * Rd;
  }
  function idleOmegaMin() { return V.idle * Math.PI / 30; }
  function startShift(dir) {
    const ng = car.gear + dir;
    if (ng < 0 || ng > V.gears.length) return;
    car.shiftT = V.shiftTime;
    car.shiftDir = dir;
    if (dir < 0 && ng >= 1) {
      const newRatio = V.gears[ng - 1] * V.finalDrive;
      const wRear = drivenSpin();
      car.revMatchTarget = Math.max(wRear * newRatio, idleOmegaMin());
    }
    car.gear = ng;
  }
  function requestShift(dir) {
    if (car.shiftT > 0) return;
    if (cfg.transmission !== 'manual' && dir > 0) { startShift(+1); return; }
    const ng = car.gear + dir;
    if (dir > 0 && ng > V.gears.length) return;
    if (dir < 0 && ng < 0) return;
    if (dir < 0) {
      const newRatio = V.gears[ng - 1] * V.finalDrive;
      const pred = drivenSpin() * newRatio * 30 / Math.PI;
      if (pred > V.redline + 300) return;
    }
    startShift(dir);
  }

  function reflectWorld(nx, nz, impactScale) {
    const th = car.heading;
    const fx = Math.sin(th), fz = -Math.cos(th);
    const lx = -Math.cos(th), lz = -Math.sin(th);
    let wvx = fx * car.vx + lx * car.vy;
    let wvz = fz * car.vx + lz * car.vy;
    const vn = wvx * nx + wvz * nz;
    let impact = 0;
    if (vn < 0) {
      impact = -vn;
      wvx -= (1 + 0.25) * vn * nx;
      wvz -= (1 + 0.25) * vn * nz;
      wvx *= 0.72; wvz *= 0.72;
      car.vx = fx * wvx + lx * wvz;
      car.vy = fz * wvx + lz * wvz;
      car.yawRate *= 0.55;
    }
    return impact * (impactScale || 1);
  }

  // A wall or parked car touched at d metres ahead of the centre (negative: behind). Impulse with a
  // little bounce and scraping friction, so a glancing hit slides and turns the car along the wall
  // instead of sticking to it, and a hit on one corner swings the car round.
  function contact(nx, nz, d, rad) {
    const th = car.heading;
    if (body) return scrape(nx * Math.sin(th) - nz * Math.cos(th), -nx * Math.cos(th) - nz * Math.sin(th), d, rad);
    const nb = nx * Math.sin(th) - nz * Math.cos(th);        // normal in the body frame (x forward, y left)
    const nl = -nx * Math.cos(th) - nz * Math.sin(th);
    const py = car.vy + car.yawRate * d;
    const vn = car.vx * nb + py * nl;
    if (vn >= 0) return 0;
    const M = dyn.M, I = dyn.Izz;
    const J = -(1 + 0.2) * vn / (1 / M + (d * nl) ** 2 / I);
    const tb = -nl, tl = nb, vt = car.vx * tb + py * tl;
    const Jt = clamp(-vt / (1 / M + (d * tl) ** 2 / I), -0.3 * J, 0.3 * J);
    car.vx += (J * nb + Jt * tb) / M;
    car.vy += (J * nl + Jt * tl) / M;
    car.yawRate += d * (J * nl + Jt * tl) / I;
    car.yawRate *= 0.9;
    return -vn;
  }
  function scrape(nb, nl, d, rad) {
    const rf = d - nb * rad, rl = -nl * rad, u = car.vx - car.yawRate * rl, v = car.vy + car.yawRate * rf, vn = u * nb + v * nl;
    if (vn >= 0) return 0;
    const M = dyn.M, I = dyn.Izz, rn = rf * nl - rl * nb, tb = -nl, tl = nb, rt = rf * tl - rl * tb, vt = u * tb + v * tl;
    const J = -(1 + (vn < -12 ? 0.12 : 0.2)) * vn / (1 / M + rn * rn / I), F = clamp(-vt / (1 / M + rt * rt / I), -0.3 * J, 0.3 * J);
    const jf = J * nb + F * tb, jl = J * nl + F * tl;
    car.vx += jf / M; car.vy += jl / M; const hard = clamp((-vn - 5) / 6, 0, 1); car.yawRate = (car.yawRate + (rf * jl - rl * jf * hard) / I) * (0.9 + 0.07 * hard); if (hard > 0.5) body.dazed = 0.8;
    if (vn < -1.5) { body.kick(jf, jl); tell(rl, 0.5, rf, nl, 0, nb, Math.hypot(jf, jl) / M, env.pole?.() ? 'pole' : 'wall'); }
    return -vn;
  }
  function collideCity() {
    let hit = false, impact = 0;
    const nose = V.nose ?? 1.45, tailP = V.tail ?? -1.1, rad = V.radius ?? 1.0, midR = V.midR ?? 1.05;
    for (const d of [nose, tailP, 0]) {
      const fx = Math.sin(car.heading), fz = -Math.cos(car.heading);
      const cx = car.x + fx * d, cz = car.z + fz * d;
      const r = env.collide(cx, cz, d ? rad : midR);
      if (!r.hit) continue;
      hit = true;
      car.x += r.x - cx; car.z += r.z - cz;
      const nl = Math.hypot(r.nx, r.nz);
      if (nl > 1e-6) impact = Math.max(impact, contact(r.nx / nl, r.nz / nl, d, d ? rad : midR));
    }
    if (env.wet(car.x, car.z)) {
      const nx = car._px - car.x, nz = car._pz - car.z, nl = Math.hypot(nx, nz) || 1;
      hit = true;
      impact = Math.max(impact, reflectWorld(nx / nl, nz / nl));
      car.x = car._px; car.z = car._pz;
      car.vx *= 0.45;
    } else {
      const th = car.heading, fx = Math.sin(th), fz = -Math.cos(th);
      if (car.vx > 0.4 && env.wet(car.x + fx * 2.2, car.z + fz * 2.2)) car.vx = Math.min(car.vx, 0);
    }
    const box = env.contain(car.x, car.z);
    if (box.clamped) {
      const th = car.heading;
      const fx = Math.sin(th), fz = -Math.cos(th);
      const lx = -Math.cos(th), lz = -Math.sin(th);
      let wvx = fx * car.vx + lx * car.vy;
      let wvz = fz * car.vx + lz * car.vy;
      const ox = car.x - box.x, oz = car.z - box.z;
      if (ox) wvx = ox > 0 ? Math.min(wvx, 0) : Math.max(wvx, 0);
      if (oz) wvz = oz > 0 ? Math.min(wvz, 0) : Math.max(wvz, 0);
      car.vx = fx * wvx + lx * wvz;
      car.vy = fz * wvx + lz * wvz;
      car.x = box.x; car.z = box.z;
      hit = true;
    }
    if (hit && impact > 1.2 && car.collided <= 0) {
      car.collided = 1.4;
      car.lastImpactSpeed = impact;
      env.onImpact(impact);
    }
  }

  function physicsStep(dt) {
    const M = dyn.M;
    const spd = Math.hypot(car.vx, car.vy);
    // Full lock for parking, gentle at speed. Hands off, the wheel counters any swing so the car settles straight.
    // ...and never more lock than the tyres can turn into grip (about 1.2 g plus a little slip), so a held key
    // at speed carves a fast corner instead of throwing the tail out.
    const steerK = V.steerK ?? 0.52, steerFade = V.steerFade ?? 0.045, steerQuad = V.steerQuad ?? 0.0028, steerGrip = V.steerGrip ?? 11.5;
    let steerMax = Math.min(steerK / (1 + steerFade * spd + steerQuad * spd * spd), V.L * steerGrip / Math.max(1, spd * spd) + 0.035);
    const beta = spd > 3 ? Math.atan2(car.vy, Math.abs(car.vx)) : 0;   // body slip: + = sliding to the left
    const lowGear = driftAssist && !car.air && car.gear >= 1 && car.gear <= 2;
    // Power mode: in 1st/2nd, full throttle means it. Stability control stops catching the slide and traction
    // control lets the rear tyres spin, so the tail steps out on the gas and full lock turns it into a donut.
    const donut = lowGear && input.throttle > 0.85;
    // Sliding, the wheel can countersteer as far as the slide needs (a fixed-lock car, not the grip-limited road lock).
    if (lowGear && Math.abs(beta) > 0.08) steerMax = Math.max(steerMax, Math.min(steerK, Math.abs(beta) + 0.12));
    const settle = spd > 6 && !input.handbrake ? (1 - Math.min(1, Math.abs(input.steerCmd) * 3)) * clamp(car.yawRate * 0.12, -0.06, 0.06) : 0;
    const steerTarget = input.steerCmd * steerMax - settle;
    const rate = Math.abs(steerTarget) > Math.abs(car.steer) ? (V.steerIn ?? 3.6) : (V.steerOut ?? 5.2);
    car.steer += clamp(steerTarget - car.steer, -rate * dt, rate * dt);

    const ax = car.axPrev, ay = car.ayPrev, h = dyn.hCG;
    let FzF = dyn.FzStaticF - M * ax * h / V.L;
    let FzR = dyn.FzStaticR + M * ax * h / V.L;
    const latTot = M * ay * h;
    const rollF = V.rollF ?? 0.6;
    const latF = latTot * rollF, latR = latTot * (1 - rollF);
    const Fz = new Array(4);
    Fz[0] = FzF * 0.5 - latF * 0.5;
    Fz[1] = FzF * 0.5 + latF * 0.5;
    Fz[2] = FzR * 0.5 - latR * 0.5;
    Fz[3] = FzR * 0.5 + latR * 0.5;
    for (let i = 0; i < 4; i++) Fz[i] = car.air ? 0 : Math.max(0, Fz[i]) * (body ? body.grip[i] : 1);

    const w = [car.wFL, car.wFR, car.wRL, car.wRR];
    const R = wheelR;
    let FxSum = 0, FySum = 0, yawMoment = 0;
    const forces = [];
    for (let i = 0; i < 4; i++) {
      const p = wheelPos(i);
      const vpx = car.vx - car.yawRate * p.y;
      const vpy = car.vy + car.yawRate * p.x;
      const delta = isFront[i] ? car.steer : 0;
      const cd = Math.cos(delta), sd = Math.sin(delta);
      const vwx = vpx * cd + vpy * sd;
      const vwy = -vpx * sd + vpy * cd;
      const vRef = Math.max(Math.abs(vwx), 0.6);
      const kappa = (w[i] * R[i] - vwx) / vRef;
      const alpha = Math.atan2(vwy, vRef);
      const sx = kappa / V.kappaRef, sy = alpha / V.alphaRef;
      const sTot = Math.hypot(sx, sy);
      let kEff = kappa, aEff = alpha;
      if (sTot > 1) { const s = 1 / sTot; kEff *= s; aEff *= s; }
      const mu = tireMu(i, Fz[i]);
      const Dx = mu * Fz[i], Dy = mu * Fz[i] * (isFront[i] ? 1 : 1.1);   // the rear tyres are 325s, the fronts 265s
      let Fx0 = pacejkaFx(kEff, Dx);
      let Fy0 = pacejkaFy(aEff, Dy);
      const sF = Math.hypot(Fx0 / Math.max(Dx, 1), Fy0 / Math.max(Dy, 1));
      if (sF > 1 && Dx > 1) { Fx0 /= sF; Fy0 /= sF; }
      // How hard the tyre pulls the wheel back per rad/s of spin (for a stable wheel update at low speed).
      const kw = Math.max(0, (pacejkaFx(kEff + 1e-3, Dx) - pacejkaFx(kEff - 1e-3, Dx)) / 2e-3) * R[i] / vRef;
      forces.push({ Fx: Fx0, Fy: Fy0, Fz: Fz[i], mu, kappa, alpha, vwx, vwy, kw });
    }

    const ratio = car.gear > 0 ? V.gears[car.gear - 1] * V.finalDrive : car.gear < 0 ? -V.reverse * V.finalDrive : 0;
    const omegaEq = ratio ? drivenSpin() * ratio : 0;
    const idleOmega = V.idle * Math.PI / 30;
    // Stability control (Porsche's PSM): if the car rotates faster than the steering asks for, it trims
    // the yaw (as braking one front wheel would) and eases the throttle. Off while the handbrake is held.
    let escMz = 0, escCut = 1;
    if (cfg.esc && !input.handbrake && !donut && spd > 5 && lowGear) {
      // Drift window: no help until the slide passes DRIFT_SLIP, then yaw damping and a throttle cut grow
      // until DRIFT_CATCH further, only while the car rotates deeper into the slide.
      const over = (Math.abs(beta) - DRIFT_SLIP) / DRIFT_CATCH;
      if (over > 0 && Math.sign(car.yawRate) === -Math.sign(beta)) {
        escMz = -Math.sign(car.yawRate) * Math.min(9000, 3000 + over * 9000);
        escCut = Math.max(0.15, 1 - over * 0.9);
      }
    } else if (cfg.esc && !car.air && !input.handbrake && !donut && spd > 5) {
      const rMax = 13 / spd, rRef = clamp(car.vx * car.steer / V.L, -rMax, rMax);
      const err = car.yawRate - rRef, over = Math.abs(err) - 0.07;
      if (over > 0 && Math.sign(err) === Math.sign(car.yawRate)) {
        escMz = -Math.sign(err) * Math.min(9000, over * 20000);
        escCut = Math.max(0.2, 1 - over * 4);
      }
    }
    if (V.escGain != null && V.escGain !== 1) {
      escMz *= V.escGain;
      escCut = 1 - (1 - escCut) * V.escGain;
    }
    // While the rear tyres spin on the gas, the tail wags a little (about 1.6 Hz) for the driver to catch.
    if (donut && spd > 2) {
      const spin = clamp((Math.abs(car.tw[2].kappa) + Math.abs(car.tw[3].kappa)) * 0.5 - 0.25, 0, 0.6) / 0.6;
      car.fishT = (car.fishT || 0) + dt;
      escMz += Math.sin(car.fishT * 10) * 6500 * spin;
    }
    const thr = Math.pow(clamp(input.throttle, 0, 1), thrExp) * escCut;
    let Ten;
    if (thr > 0.03 && car.gear !== 0 && car.shiftT <= 0) Ten = interpTable(V.torqueTable, car.rpm) * thr * (car.gear < 0 ? clamp((V.reverseMax + car.vx) / 1.5, 0, 0.6) : 1);
    else if (thr > 0.03 && car.shiftT > 0) Ten = interpTable(V.torqueTable, car.rpm) * thr * 0.4;
    else {
      Ten = V.Teb * car.rpm;
      if (car.rpm < V.idle + 60 && car.gear !== 0 && car.shiftT <= 0 && input.brake < 0.1) Ten = Math.max(Ten, 120 * (1 - (car.rpm - V.idle) / 200));
    }
    if (car.rpm > V.redline) Ten *= Math.max(0, 1 - (car.rpm - V.redline) / 220);
    const lambdaPower = 0.45;
    const tau = 0.25 * (1 - lambdaPower) + 0.05;
    car.driveTorqueSmooth += (Ten - car.driveTorqueSmooth) * (dt / tau);
    Ten = car.driveTorqueSmooth;

    let Tdrive = 0, locked = false;
    if (car.shiftT > 0) {
      car.shiftT -= dt;
      if (car.shiftDir < 0) {
        const blip = clamp(V.Ieng * (car.revMatchTarget - car.engOmega) / 0.18, -300, 900);
        car.engOmega += blip / V.Ieng * dt;
      }
      car.engOmega += (Ten - 25 - car.rpm * 0.006) / V.Ieng * dt * 0.5;
      if (car.shiftT <= 0) {
        car.engOmega = Math.max(idleOmega, omegaEq);
        if (car.gear > 0 && car.rpm < V.idle) car.rpm = V.idle;
      }
    } else if (car.gear !== 0 && !(cfg.transmission === 'auto' && thr < 0.05 && omegaEq < idleOmega * 1.3)) {
      // (below that, off the gas, the automatic's clutch is open: no chatter against the brakes, no creep)
      // Pulling away the clutch slips with the engine held at launch revs; above them it is locked and the
      // engine turns with the wheels. The old stiff clutch spring bounced the drive wheels at 240 Hz.
      const launch = idleOmega + thr * 250;
      if (omegaEq < launch && thr > 0.05) {
        car.engOmega = smoothDamp(car.engOmega, launch, 12, dt);
        Tdrive = Math.min(Ten, V.clutchCap);
      } else {
        car.engOmega = Math.max(idleOmega, omegaEq);
        Tdrive = Ten - (25 + car.rpm * 0.006);
        locked = true;
      }
    } else {
      car.engOmega += (Ten - (25 + car.rpm * 0.006) - (car.engOmega - idleOmega) * 40) / V.Ieng * dt;
      car.engOmega = Math.max(idleOmega, car.engOmega);
    }
    car.rpm = car.engOmega * 30 / Math.PI;

    if (car.shiftT <= 0 && cfg.transmission === 'auto') {
      if (car.gear < 0) { /* R: one ratio */ }
      else if (car.gear === 0) { if (input.throttle > 0.05) { car.gear = 1; car.shiftT = 0; } }
      // Sideways in the drift window with the throttle in, hold the gear (as a PDK does) and ride the limiter.
      else if (car.rpm > V.shiftUpRpm && car.gear < V.gears.length && !(lowGear && (Math.abs(beta) > 0.08 || car.speedMs < gearMaxSpeed(car.gear) * 0.7) && input.throttle > 0.3)) startShift(+1);
      else if (car.rpm < (V.shiftDownRpm ?? 2750) && car.gear > 1 && car.speedMs < gearMaxSpeed(car.gear - 1) * 0.92) startShift(-1);
    }
    if (keys['KeyE'] || keys['Period']) { keys['KeyE'] = false; keys['Period'] = false; requestShift(+1); }
    if (keys['KeyQ'] || keys['Comma']) { keys['KeyQ'] = false; keys['Comma'] = false; requestShift(-1); }

    let Tw = Tdrive * ratio * 0.92;
    if (car.shiftT > 0) Tw = 0;
    const wDiff = w[axle[1]] - w[axle[0]];
    const lsdCap = ballast.preload + (lowGear ? Math.max(V.lsdMaxNm, 900) : V.lsdMaxNm) * ballast.lsdLock;   // drift window: a tighter diff spins both rear tyres
    // Rear wheels carry the engine's inertia through the gears when the clutch is locked.
    const engI = locked ? V.Ieng * 0.5 * ratio * ratio * 0.46 : 0;
    const Irear = V.Iwr + engI * rearShare;
    const Ifront = V.Iwr + engI * (1 - rearShare);
    const Ilsd = axle[0] < 2 ? Ifront : Irear;
    let Tlsd = clamp(V.lsdK * wDiff / (1 + V.lsdK * dt * 2 / Ilsd), -lsdCap, lsdCap);
    if (Math.abs(wDiff) < 0.4 && ballast.preload > 0) Tlsd = clamp(Tlsd + sign(wDiff || 1) * ballast.preload * 0.5, -lsdCap, lsdCap);
    const Trear = Tw * rearShare, Tfront = Tw - Trear;
    const Tax = [Tfront * 0.5, Tfront * 0.5, Trear * 0.5, Trear * 0.5];
    Tax[axle[0]] += Tlsd; Tax[axle[1]] -= Tlsd;   // the locking diff feeds the slower wheel (it fed the faster one)

    const brakeCmd = Math.pow(clamp(input.brake, 0, 1), 1.15);
    let TbrakeTot = brakeCmd * V.brakeMax;
    if (input.handbrake) TbrakeTot = Math.max(TbrakeTot, 5200);
    const Tbrake = [0, 0, 0, 0];
    Tbrake[0] = Tbrake[1] = TbrakeTot * V.biasF * 0.5;
    Tbrake[2] = Tbrake[3] = TbrakeTot * (1 - V.biasF) * 0.5;
    if (input.handbrake) { Tbrake[2] = Tbrake[3] = Math.max(Tbrake[2], 4200); Tbrake[0] = Tbrake[1] *= 0.25; }
    for (let i = 0; i < 4; i++) {
      const f = forces[i];
      if (cfg.abs && !input.handbrake && f.kappa < -0.15 && Math.abs(f.vwx) > 2) {
        const excess = -f.kappa - 0.15;
        Tbrake[i] *= Math.max(0.08, 1 - excess * 9);
      }
    }
    let tcScale = 1;
    if (cfg.tc && thr > 0.1) {
      const tcIx = rearShare >= 0.999 ? [2, 3] : rearShare <= 0.001 ? [0, 1] : [0, 1, 2, 3];
      const kTc = donut ? (Math.abs(input.steerCmd) > 0.85 ? 4 : 1.4) : lowGear ? 0.8 : 0.15;   // power: lots of spin, full lock: free   // low gears: enough wheelspin to step the tail out, never a free-spinning tyre
      for (const i of tcIx) if (forces[i].kappa > kTc) tcScale = Math.min(tcScale, Math.max(0.25, 1 - (forces[i].kappa - kTc) * 6));
    }
    for (let i = 0; i < 4; i++) {
      const f = forces[i];
      const Twheel = Tax[i] * tcScale;
      // Brakes are friction: they take the wheel toward a stop and hold it there, never spin it backwards.
      // Semi-implicit: the stiff low-speed tyre made the wheel flip between full grip forwards and backwards.
      const Iw = i > 1 ? Irear : Ifront;
      w[i] += (Twheel - f.Fx * R[i]) / Iw * dt / (1 + dt / Iw * R[i] * f.kw);
      const dB = Tbrake[i] * dt / Iw;
      w[i] = Math.abs(w[i]) <= dB ? 0 : w[i] - Math.sign(w[i]) * dB;
      if (!wheelDriven[i] && Tbrake[i] < 1 && Math.abs(w[i]) < 60) w[i] = lerp(w[i], f.vwx / R[i], clamp(6 * dt, 0, 1));
      if (Math.abs(w[i]) < 0.05 && Math.abs(f.vwx) < 0.05 && Tbrake[i] < 1 && Math.abs(Twheel) < 1) w[i] = 0;
      f.locked = Math.abs(w[i]) < 0.5 && Math.abs(f.vwx) > 2.5;
    }
    car.wFL = w[0]; car.wFR = w[1]; car.wRL = w[2]; car.wRR = w[3];

    for (let i = 0; i < 4; i++) {
      const f = forces[i], p = wheelPos(i);
      const delta = isFront[i] ? car.steer : 0;
      const cd = Math.cos(delta), sd = Math.sin(delta);
      const Fbx = f.Fx * cd - f.Fy * sd;
      const Fby = f.Fx * sd + f.Fy * cd;
      f.FxBody = Fbx; f.FyBody = Fby;
      FxSum += Fbx; FySum += Fby;
      yawMoment += p.x * Fby - p.y * Fbx;
      if (Math.abs(f.vwx) > 0.2) FxSum -= sign(f.vwx) * V.Crr * f.Fz;
    }
    const vLong = car.vx;
    FxSum -= V.rho * V.CdA * vLong * Math.abs(vLong) + Math.sign(vLong) * Math.abs(escMz) * 0.4;
    if (!car.air) FxSum -= M * G0 * clamp(env.slope(car.x, car.z, car.heading), -0.45, 0.45);

    const axNew = FxSum / M + car.yawRate * car.vy;
    const ayNew = FySum / M - car.yawRate * car.vx;
    // Load transfer follows what the tyres push (the felt g), not dv/dt in the turning body frame:
    // in a slide that term is huge and lifted whole wheels off the road. Lagged like a damped spring.
    car.axPrev = smoothDamp(car.axPrev, FxSum / M, 30, dt);
    car.ayPrev = smoothDamp(car.ayPrev, FySum / M, 30, dt);
    car.vx += axNew * dt;
    car.vy += ayNew * dt;
    car.yawRate += ((yawMoment + escMz) / dyn.Izz) * dt;
    if (Math.abs(car.vx) < 0.05 && Math.abs(input.throttle) < 0.02) car.vx = 0;

    const th = car.heading;
    const fx = Math.sin(th), fz = -Math.cos(th);
    const lx = -Math.cos(th), lz = -Math.sin(th);
    const worldVx = fx * car.vx + lx * car.vy;
    const worldVz = fz * car.vx + lz * car.vy;
    car._px = car.x; car._pz = car.z;
    car.x += worldVx * dt;
    car.z += worldVz * dt;
    car.heading -= car.yawRate * dt;
    car.distance += Math.hypot(worldVx, worldVz) * dt;
    car.speedMs = Math.hypot(car.vx, car.vy);
    car.speedMph = car.speedMs * 2.23694;
    const aWorldX = fx * axNew + lx * ayNew;
    const aWorldZ = fz * axNew + lz * ayNew;
    car.gLong = FxSum / M / G0;
    car.gLat = FySum / M / G0;

    for (let i = 0; i < 4; i++) {
      const f = forces[i], t = car.tw[i];
      t.Fz = f.Fz; t.mu = f.mu; t.kappa = f.kappa; t.alpha = f.alpha;
      t.Fx = f.Fx; t.Fy = f.Fy;
      t.used = Math.hypot(f.Fx, f.Fy) / Math.max(1.0, f.mu * f.Fz);
      t.slip = Math.max(Math.abs(f.kappa), Math.abs(f.alpha));
      t.locked = f.locked;
      t.sv = smoothDamp(t.sv || 0, w[i] * R[i] - f.vwx, 12, dt);
      t.vlat = smoothDamp(t.vlat || 0, f.vwy, 12, dt);
    }
    for (let i = 0; i < 4; i++) {
      const k = isFront[i] ? V.kf : V.kr;
      const target = clamp((car.tw[i].Fz - (isFront[i] ? dyn.FzStaticF : dyn.FzStaticR) * 0.5) / k, -0.075, 0.075);
      if (V.bounce) {
        const vel = car.compV[i];
        const acc = (target - car.comp[i]) * V.bounce - vel * (V.bounceDamp ?? 4.2);
        car.compV[i] = vel + acc * dt;
        car.comp[i] = clamp(car.comp[i] + car.compV[i] * dt, -0.09, 0.09);
      } else car.comp[i] = smoothDamp(car.comp[i], target, V.suspRate ?? 14, dt);
    }
    const cF = (car.comp[0] + car.comp[1]) * 0.5, cR = (car.comp[2] + car.comp[3]) * 0.5;
    const cL = (car.comp[0] + car.comp[2]) * 0.5, cRt = (car.comp[1] + car.comp[3]) * 0.5;
    const pose = V.poseGain ?? 1.6;
    car.pose.heave = smoothDamp(car.pose.heave, (cF + cR) * 0.5, 12, dt);
    car.pose.pitch = smoothDamp(car.pose.pitch, Math.atan((cF - cR) / V.L) * pose, 11, dt);
    car.pose.roll = smoothDamp(car.pose.roll, Math.atan((cRt - cL) / V.trackF) * pose, 11, dt);
    if (body && (half ^= 1)) {
      if (env.hop && (crestT += dt * 2) > 1 / 60) { crestT = 0; body.crest(car, env.slope, env.hop); }
      body.ride(dt * 2, car, car.axPrev, car.ayPrev); car.air = body.air;
      if (body.wild) return;
    }
    if (body) { body.dazed = Math.max(0, body.dazed - dt); car.pose.heave = body.out.heave; car.pose.pitch = body.out.dive; car.pose.roll = body.out.lean; told = Math.max(0, told - dt * 40); }
    collideCity();
    car.odometer += Math.hypot(worldVx, worldVz) * dt;
    if (car.collided > 0) car.collided -= dt;
  }

  function tumbling(dt) {
    body.tumble(dt, env.collide); told = Math.max(0, told - dt * 40);
    const h = body.flat(), th = h ?? car.heading, s = Math.sin(th), c = -Math.cos(th);
    if (h != null && body.up > 0.2) car.heading = h;
    car._px = car.x; car._pz = car.z; car.x = body.x; car.z = body.z;
    car.vx = body.vx * Math.sin(car.heading) - body.vz * Math.cos(car.heading); car.vy = -body.vx * Math.cos(car.heading) - body.vz * Math.sin(car.heading); car.yawRate = body.wy; car.speedMs = Math.hypot(body.vx, body.vz); car.speedMph = car.speedMs * 2.23694;
    car.pose.heave = body.out.heave; car.pose.pitch = car.pose.roll = 0; car.air = true; car.axPrev = car.ayPrev = 0;
    car.wFL = car.wFR = car.vx / V.Rf; car.wRL = car.wRR = car.vx / V.Rr; car.engOmega = Math.max(idleOmegaMin(), car.engOmega * (1 - dt)); car.rpm = car.engOmega * 30 / Math.PI;
    for (const t of car.tw) { t.slip = t.kappa = t.alpha = 0; }
    if (env.wet(car.x, car.z)) { body.vx *= -0.3; body.vz *= -0.3; body.x = car.x = car._px; body.z = car.z = car._pz; }
    const box = env.contain(car.x, car.z); if (box.clamped) { body.x = car.x = box.x; body.z = car.z = box.z; body.vx *= -0.2; body.vz *= -0.2; }
    if (car.collided > 0) car.collided -= dt;
    if (body.over > 2.5 && !body.flip) body.right();
    if (body.upright && !body.flip && Math.hypot(body.wx, body.wz) < 1.6) { body.settle(car); car.air = false; car.gear = 1; car.shiftT = 0; car.wFL = car.wFR = car.vx / V.Rf; car.wRL = car.wRR = car.vx / V.Rr; }
  }
  let acc = 0;
  function step(dt) {
    if (dt > 0.25) dt = 0.25;
    pollInput(dt);
    if (env.kind === 'two-wheel') {
      stepTwoWheel(car, input, env.tuning, dt, env);
      return;
    }
    acc += dt;
    let n = 0;
    while (acc >= FIXED_DT && n < MAX_SUBSTEPS) {
      if (body?.wild) { if (half ^= 1) tumbling(FIXED_DT * 2); } else physicsStep(FIXED_DT);
      acc -= FIXED_DT;
      n++;
    }
    if (n === MAX_SUBSTEPS) acc = 0;
  }
  function reset(pose) {
    car.x = pose.x; car.z = pose.z; car.heading = pose.heading;
    car.vx = car.vy = car.yawRate = 0;
    car.wFL = car.wFR = car.wRL = car.wRR = 0;
    car.gear = 0; car.shiftT = 0; car.rpm = V.idle; car.engOmega = idleOmegaMin();
    car.steer = 0; car.axPrev = car.ayPrev = 0; car.driveTorqueSmooth = 0;
    car.compV.fill(0);
    if (body) { body.live = body.wild = false; car.air = false; told = 0; }
    car.speedMs = 0;
    if (env.kind === 'two-wheel') {
      car.pose.heave = car.pose.pitch = car.pose.roll = 0;
      car._rev = false;
      car._hold = 0;
    }
    input.throttle = input.brake = input.steerCmd = 0;
    input.handbrake = false;
    acc = 0;
  }
  function setTouch(t) {
    touch.steer = t.steer || 0;
    touch.throttle = t.throttle || 0;
    touch.brake = t.brake || 0;
    touch.hand = !!t.hand;
  }
  return { car, input, keys, V, dyn, cfg, step, reset, setTouch, rumble, body };
}
