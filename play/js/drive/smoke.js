import * as THREE from 'three';
import { createTyre, feel, ROAD, DIRT, GRASS } from './tyre-rules.js';
import { createField } from './wake.js';
import { smokeLook, smokeMesh } from './smoke-look.js';
import { SURF_U } from '../surfaces.js';

const { random, min, max, exp, sin, cos, sqrt, hypot, floor, abs } = Math;
const SMOKE = 0, DUST = 1, MIST = 2, CLOD = 3, BLADE = 4, DROP = 5, DRAWN = [0, 0, 0, 1, 2, 3];
const X = 0, Y = 1, Z = 2, VX = 3, VY = 4, VZ = 5, AGE = 6, LIFE = 7, S0 = 8, S1 = 9, ROT = 10, TURN = 11, R = 12, G = 13, B = 14, A = 15, FLOOR = 16, SHEET = 17, FLIP = 18, KIND = 19, FAR = 20, FROM = 21, W = 22;
const j = k => (random() - .5) * 2 * k, clamp = x => min(1, max(0, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

export function smokeSample(lite) { const m = smokeMesh(1, lite).mesh; m.geometry.instanceCount = 1; return m; }

export function createSmoke(scene, { lite = false, getCity = () => null, floor: ground = () => 0 } = {}) {
  const PUFFS = lite ? 84 : 168, BITS = lite ? 44 : 110, N = PUFFS + BITS;
  const { mesh, geo, buffer, data } = smokeMesh(N, lite), { uniforms } = smokeLook(lite);
  mesh.visible = false; scene.add(mesh);
  const field = createField(lite ? 32 : 48, lite ? .62 : .45, { turns: lite ? 8 : 12 });
  const p = new Float32Array(N * W), on = new Uint8Array(N), order = new Uint16Array(N), tyres = [0, 1, 2, 3].map(createTyre);
  const last = new Float32Array(12), owed = new Float32Array(24), air = { x: 0, z: 0 }, hub = new THREE.Vector3(), view = new THREE.Vector3();
  let live = 0, clock = 0, puffAt = 0, bitAt = PUFFS, puffs = 0, warm = false, sun = null, fill = null, since = 0;
  const M = 20, STEP = 1.3, mass = new Float32Array(M * M), tall = new Float32Array(M * M);
  const range = buffer.updateRanges ? { start: 0, count: 0 } : null;

  function born(bit) {
    const a = bit ? PUFFS : 0, n = bit ? BITS : PUFFS; let i = bit ? bitAt : puffAt;
    for (let k = 0; k < n; k++) { i = i + 1 >= a + n ? a : i + 1; if (!on[i]) { on[i] = 1; order[live++] = i; if (bit) bitAt = i; else { puffAt = i; puffs++; } return i * W; } }
    return -1;
  }
  function put(kind, x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, low, from = 0) {
    const o = born(kind > MIST); if (o < 0) return;
    p[o + X] = x; p[o + Y] = y; p[o + Z] = z; p[o + VX] = vx; p[o + VY] = vy; p[o + VZ] = vz; p[o + AGE] = 0; p[o + LIFE] = life; p[o + S0] = s0; p[o + S1] = s1;
    p[o + ROT] = random() * 6.283; p[o + TURN] = kind > MIST ? j(14) : j(.35); p[o + R] = r; p[o + G] = g; p[o + B] = b; p[o + A] = a; p[o + FLOOR] = low;
    p[o + SHEET] = random() < .5 ? 0 : 32; p[o + FLIP] = random() < .5 ? -1 : 1; p[o + KIND] = kind; p[o + FROM] = from;
  }
  function due(slot, rate, dt) { if (rate <= 0) { owed[slot] = 0; return 0; } owed[slot] += rate * dt; const n = owed[slot] | 0; owed[slot] -= n; return min(n, 6); }

  function wheel(i, rig, dt, sn, cs, cvx, cvz, speed, wet, crowd) {
    const { car } = rig, w = rig.wheels[i], tw = car.tw[i], t = tyres[i]; if (!w || !tw) return;
    w.spin.getWorldPosition(hub);
    const x = hub.x, z = hub.z, up = ground(x, z), lifted = car.air || rig.vehicle.body?.wild || hub.y - up > w.r + .22;
    const what = getCity()?.world?.footing?.(x, z) ?? ROAD, slide = hypot(tw.sv || 0, tw.vlat || 0);
    feel(t, dt, slide, speed, lifted ? 0 : tw.Fz / 3700, what, wet);
    const k = i * 3, px = warm ? last[k] : x, pz = warm ? last[k + 2] : z, low = hub.y - w.r; last[k] = x; last[k + 1] = low; last[k + 2] = z;
    if (hypot(x - px, z - pz) > 6) return;
    const sv = tw.sv || 0, side = tw.vlat || 0, out = i % 2 ? 1 : -1;
    const tx = -sn * sv + cs * side, tz = cs * sv + sn * side, tl = hypot(tx, tz) || 1, ux = tx / tl, uz = tz / tl, kick = min(tl, 16);
    const s = i * 6, share = lite ? .5 : 1, pace = min(speed, 30);
    if (t.smoke > .02) {
      const m = t.smoke, n = due(s, (7 + 15 * m + pace * .95) * share * crowd, dt), v = 1 - .3 * t.dark;
      field.stir(x + ux * .5, z + uz * .5, ux * kick * .34 * m + cvx * .18, uz * kick * .34 * m + cvz * .18, .95); field.swell(x + ux * .3, z + uz * .3, 2.4 * m, 1.1);
      for (let q = 0; q < n; q++) {
        const f = random(), haze = random() < .16, hot = .6 + random() * .8 + (haze ? 1.2 : 0), go = kick * (.1 + random() * .17);
        put(SMOKE, px + (x - px) * f + ux * .16 + j(.1) + cs * out * .04, low + .1 + random() * .08, pz + (z - pz) * f + uz * .16 + j(.1) + sn * out * .04,
          ux * go + cvx * .16 + cs * out * random() * .9 + j(.45), .15 + random() * .5 * hot, uz * go + cvz * .16 + sn * out * random() * .9 + j(.45),
          (1.7 + 1.5 * m) * (.75 + random() * .5) * (haze ? 1.5 : 1), .16 + .1 * m, (.62 + .8 * m) * (.75 + random() * .5) * (haze ? 1.5 : 1), .84 * v, .85 * v, .87 * v, (.24 + .5 * m) * (.75 + random() * .4) * (haze ? .5 : 1), low, haze ? 15 : 0);
      }
    } else owed[s] = 0;
    if (t.dust > .012) {
      const m = t.dust, n = due(s + 1, (4 + 20 * m + pace * .3) * share * crowd, dt), soft = what === GRASS ? .7 : 1;
      if (slide > 2) { field.stir(x + ux * .5, z + uz * .5, ux * kick * .3 * m, uz * kick * .3 * m, .9); field.swell(x, z, 1.6 * m, 1.1); }
      for (let q = 0; q < n; q++) {
        const f = random(), go = kick * (.1 + random() * .22);
        put(DUST, px + (x - px) * f + j(.14), low + .08 + random() * .1, pz + (z - pz) * f + j(.14), ux * go + cvx * .14 + j(.6), .25 + random() * (.5 + 1.1 * m), uz * go + cvz * .14 + j(.6),
          (1.9 + 1.7 * m) * (.7 + random() * .6), .2 + .14 * m, (.65 + 1.15 * m) * (.7 + random() * .6), .56 * soft, .42 * soft, .28 * soft, (.12 + .44 * m) * (.7 + random() * .5), low, 8);
      }
    } else owed[s + 1] = 0;
    for (let q = due(s + 2, t.clods * 34 * share, dt); q > 0; q--) {
      const go = kick * (.25 + random() * .5), d = .5 + random() * .5;
      put(CLOD, x + j(.1), low + .06, z + j(.1), ux * go + cvx * .25 + j(.8), 1.2 + random() * (1 + kick * .24), uz * go + cvz * .25 + j(.8), 1.1 + random() * .5, .012 + random() * random() * .04, 0, .2 * d, .135 * d, .08 * d, 1, low);
    }
    for (let q = due(s + 3, t.blades * 38 * share, dt); q > 0; q--) {
      const go = kick * (.18 + random() * .4), d = .6 + random() * .6;
      put(BLADE, x + j(.12), low + .06, z + j(.12), ux * go + cvx * .25 + j(1), 1.4 + random() * (1 + kick * .18), uz * go + cvz * .25 + j(1), 1.3 + random() * .6, .035 + random() * .045, 0, .1 * d, .17 * d, .035 * d, 1, low);
    }
    if (t.spray > .02) {
      const m = t.spray, back = .1 + .1 * m;
      for (let q = due(s + 4, (8 + 22 * m) * share * crowd, dt); q > 0; q--) {
        const f = random(); put(MIST, px + (x - px) * f + j(.1), low + .12 + random() * .16, pz + (z - pz) * f + j(.1), ux * kick * .2 + cvx * .42 + cs * out * random() + j(.5), .8 + random() * 1.6 * m, uz * kick * .2 + cvz * .42 + sn * out * random() + j(.5),
          .55 + random() * .5, .14, .5 + .75 * m, .72, .76, .8, back * (.8 + random() * .6), low);
      }
      for (let q = due(s + 5, 46 * m * share, dt); q > 0; q--) put(DROP, x + j(.1), low + .08, z + j(.1), ux * kick * .4 + cvx * .5 + cs * out * random() * 2 + j(1), 1 + random() * 2.6, uz * kick * .4 + cvz * .5 + sn * out * random() * 2 + j(1), .45 + random() * .3, .006 + random() * .008, 0, .85, .9, .95, .5, low);
    }
  }

  function light(rig, sn, cs) {
    if (!sun) for (const o of scene.children) { if (o.isDirectionalLight && o.castShadow && o.name !== 'Distant shadows') sun = o; if (o.isHemisphereLight) fill = o; }
    if (!sun || !fill) return;
    const u = uniforms, n = SURF_U.uNight.value;
    u.uSun.value.copy(sun.position).sub(sun.target.position).normalize(); u.uSunTint.value.setFromColor(sun.color).multiplyScalar(sun.intensity);
    u.uSky.value.setFromColor(fill.color).multiplyScalar(fill.intensity); u.uGround.value.setFromColor(fill.groundColor).multiplyScalar(fill.intensity);
    if (n > 0) { const l = n * .5; u.uSky.value.x += l; u.uSky.value.y += l * .74; u.uSky.value.z += l * .46; }
    const map = sun.shadow.map; u.uShade.value = map?.texture || smokeLook(lite).open; u.uShadeAt.value.copy(sun.shadow.matrix); u.uShadeOn.value = map ? 1 : 0;
    const o = rig.outline, { car } = rig, back = o.hl - o.mid + .12, front = o.hl + o.mid, y = car.tw && last[1] + .72;
    u.uTail.value.set(car.x - sn * back, y, car.z + cs * back, (rig.mats.tail?.emissiveIntensity || 0) * (.03 + .1 * n)); u.uSide.value.set(cs, 0, sn).multiplyScalar(o.hw * .72);
    u.uNose.value.set(car.x + sn * front, y, car.z - cs * front, n * (rig.mats.head?.emissiveIntensity > 1 ? 3 : 0)); u.uAhead.value.set(sn, -.06, -cs);
  }

  function move(dt, rig, camera, sn, cs, cvx, cvz) {
    const { car } = rig, o = rig.outline, mx = car.x + sn * o.mid, mz = car.z - cs * o.mid, cam = camera.position, near = last[1];
    camera.getWorldDirection(view);
    const gx = mx - cam.x, gy = near + .7 - cam.y, gz = mz - cam.z, gap = hypot(gx, gy, gz) || 1, behind = smooth(.35, .8, (gx * sn - gz * cs) / gap) * smooth(16, 9, gap);
    for (let q = 0; q < live; q++) {
      const i = order[q], a = i * W, kind = p[a + KIND], age = p[a + AGE] += dt;
      if (age >= p[a + LIFE]) { on[i] = 0; if (i < PUFFS) puffs--; order[q--] = order[--live]; continue; }
      if (kind > MIST) {
        p[a + VY] -= 9.4 * dt; const drag = exp(-(kind === BLADE ? 2.6 : kind === DROP ? 1.1 : .25) * dt); p[a + VX] *= drag; p[a + VY] *= drag; p[a + VZ] *= drag;
        p[a + X] += p[a + VX] * dt; p[a + Y] += p[a + VY] * dt; p[a + Z] += p[a + VZ] * dt; p[a + ROT] += p[a + TURN] * dt;
        const low = p[a + FLOOR] + p[a + S0] * .6;
        if (p[a + Y] < low) {
          if (kind === DROP) { p[a + AGE] = p[a + LIFE]; continue; }
          p[a + Y] = low; p[a + VY] = kind === CLOD && p[a + VY] < -1.2 ? -p[a + VY] * .28 : 0; p[a + VX] *= .55; p[a + VZ] *= .55; p[a + TURN] *= .5;
        }
      } else {
        const x = p[a + X], y = p[a + Y], z = p[a + Z], u = age / p[a + LIFE], size = p[a + S0] + (p[a + S1] - p[a + S0]) * (1 - exp(-age * 1.9));
        field.at(x, z, air);
        const high = clamp(1.25 - (y - p[a + FLOOR]) * .32), k = 1.55, t = clock * .7, c = .2 + .5 * min(1, age * 1.5);
        const ax = air.x * high + c * (sin(k * z + t) + .6 * cos(k * 1.9 * y - t)), az = air.z * high + c * (sin(k * 1.3 * y + t * 1.2) + cos(k * x - t)), ay = (kind === SMOKE ? .34 + .3 * u : kind === DUST ? .16 - .3 * u : -.9 * u) + c * .55 * (sin(k * x + t) + cos(k * z - t * .8));
        const hold = 1 - exp(-(kind === MIST ? 2.2 : 2.9) * dt); p[a + VX] += (ax - p[a + VX]) * hold; p[a + VZ] += (az - p[a + VZ]) * hold; p[a + VY] += (ay - p[a + VY]) * hold;
        let nx = x + p[a + VX] * dt, ny = y + p[a + VY] * dt, nz = z + p[a + VZ] * dt;
        const low = p[a + FLOOR] + size * .5; if (ny < low) ny += (low - ny) * min(1, dt * 9);
        const dx = nx - mx, dz = nz - mz, along = dx * sn - dz * cs, across = dx * cs + dz * sn, fat = size * .42, el = o.hl + fat - abs(along), ew = o.hw + fat - abs(across);
        if (el > 0 && ew > 0 && ny - size * .5 < near + o.top * .8) {
          const e = min(1, dt * 5);
          if (ew < el) { const m = (across > 0 ? ew : -ew) * e; nx += cs * m; nz += sn * m; } else { const m = (along > 0 ? el : -el) * e; nx += sn * m; nz -= cs * m; }
        }
        p[a + X] = nx; p[a + Y] = ny; p[a + Z] = nz; p[a + ROT] += p[a + TURN] * dt * (1 - .6 * u);
      }
      p[a + FAR] = (p[a + X] - cam.x) * view.x + (p[a + Y] - cam.y) * view.y + (p[a + Z] - cam.z) * view.z;
    }
    for (let q = 1; q < live; q++) { const i = order[q], far = p[i * W + FAR]; let k = q - 1; while (k >= 0 && p[order[k] * W + FAR] < far) { order[k + 1] = order[k]; k--; } order[k + 1] = i; }
    for (let q = 0; q < live; q++) {
      const a = order[q] * W, d = q * 16, kind = p[a + KIND], u = p[a + AGE] / p[a + LIFE], x = p[a + X], y = p[a + Y], z = p[a + Z];
      let size = p[a + S0], alpha = p[a + A], f = 0;
      if (kind <= MIST) {
        size += (p[a + S1] - p[a + S0]) * (1 - exp(-p[a + AGE] * 1.9)); f = min(30.9, p[a + FROM] + (30.5 - p[a + FROM]) * u ** .8);
        const rx = x - cam.x, ry = y - cam.y, rz = z - cam.z, s = (rx * gx + ry * gy + rz * gz) / gap, off = sqrt(max(0, rx * rx + ry * ry + rz * rz - s * s)), cone = .9 + size * .55;
        const shown = 1 - .84 * behind * smooth(gap + .4, gap - 1.6, s) * smooth(cone + 1.1 * s / gap, cone * .35, off);
        alpha *= min(1, p[a + AGE] * 14) * (1 - u) ** 1.35 * shown * smooth(.5 + size * .5, 3.2 + size, p[a + FAR]);
      } else alpha *= smooth(1, .75, u);
      data[d] = x; data[d + 1] = y; data[d + 2] = z; data[d + 3] = size; data[d + 4] = p[a + R]; data[d + 5] = p[a + G]; data[d + 6] = p[a + B]; data[d + 7] = alpha;
      data[d + 8] = p[a + SHEET] + f; data[d + 9] = p[a + ROT]; data[d + 10] = DRAWN[kind]; data[d + 11] = p[a + FLOOR]; data[d + 12] = p[a + VX]; data[d + 13] = p[a + VY]; data[d + 14] = p[a + VZ]; data[d + 15] = p[a + FLIP];
    }
  }

  function pile(car) {
    mass.fill(0); tall.fill(0);
    const ox = car.x / STEP - M / 2 + .5, oz = car.z / STEP - M / 2 + .5;
    for (let q = 0; q < live; q++) {
      const a = order[q] * W; if (p[a + KIND] > MIST) continue;
      const gx = p[a + X] / STEP - ox, gz = p[a + Z] / STEP - oz, i = floor(gx), k = floor(gz); if (i < 0 || k < 0 || i > M - 2 || k > M - 2) continue;
      const d = q * 16, s = data[d + 3], m = data[d + 7] * s * s * 1.7, f = gx - i, g = gz - k, o = k * M + i, h = p[a + Y] - p[a + FLOOR];
      let v = m * (1 - f) * (1 - g); mass[o] += v; tall[o] += v * h; v = m * f * (1 - g); mass[o + 1] += v; tall[o + 1] += v * h; v = m * (1 - f) * g; mass[o + M] += v; tall[o + M] += v * h; v = m * f * g; mass[o + M + 1] += v; tall[o + M + 1] += v * h;
    }
    const to = uniforms.uSun.value;
    for (let q = 0; q < live; q++) {
      const a = order[q] * W; if (p[a + KIND] > MIST) continue;
      let veil = 0;
      for (let t = .35; t < 4; t += 1.05) {
        const gx = (p[a + X] + to.x * t) / STEP - ox, gz = (p[a + Z] + to.z * t) / STEP - oz, i = floor(gx), k = floor(gz); if (i < 0 || k < 0 || i > M - 2 || k > M - 2) break;
        const o = k * M + i, f = gx - i, g = gz - k, e = (1 - f) * (1 - g), b = f * (1 - g), c = (1 - f) * g, d = f * g;
        const m = mass[o] * e + mass[o + 1] * b + mass[o + M] * c + mass[o + M + 1] * d; if (m < .02) continue;
        const h = (tall[o] * e + tall[o + 1] * b + tall[o + M] * c + tall[o + M + 1] * d) / m;
        veil += m * smooth(2.4 * h + .4, .6 * h, p[a + Y] - p[a + FLOOR] + to.y * t);
      }
      data[q * 16 + 15] = p[a + FLIP] * (.06 + .94 * exp(-.62 * veil));
    }
  }

  function clear() { on.fill(0); owed.fill(0); live = puffs = 0; warm = false; field.clear(); geo.instanceCount = 0; mesh.visible = false; for (const t of tyres) t.smoke = t.dark = t.dust = t.clods = t.blades = t.spray = 0; }
  return {
    tyres, field, clear,
    get live() { return live; }, get puffs() { return puffs; },
    update(dt, rig, camera) {
      dt = min(dt, .05); clock += dt;
      const { car } = rig, sn = sin(car.heading), cs = cos(car.heading), cvx = car.vx * sn - car.vy * cs, cvz = -car.vx * cs - car.vy * sn, speed = hypot(cvx, cvz), wet = SURF_U.uWetness.value;
      let want = 0; for (const t of tyres) want += t.smoke + t.dust + t.spray * .6;
      const crowd = min(1, 1.9 / max(.01, want)) * smooth(PUFFS, PUFFS * .8, puffs);
      for (let i = 0; i < 4; i++) wheel(i, rig, dt, sn, cs, cvx, cvz, speed, wet, crowd);
      warm = true;
      if (!live) { if (mesh.visible) { mesh.visible = false; geo.instanceCount = 0; field.clear(); } return; }
      field.move(car.x - cvx * .22, car.z - cvz * .22);
      since += dt;
      if (since > 1 / 75) { field.hull(car.x + sn * rig.outline.mid, car.z - cs * rig.outline.mid, car.heading, rig.outline.hl, rig.outline.hw, cvx * .8, cvz * .8); field.step(min(since, .04)); since = 0; }
      light(rig, sn, cs); move(dt, rig, camera, sn, cs, cvx, cvz); pile(car);
      mesh.visible = live > 0; geo.instanceCount = live;
      if (range) { range.count = live * 16; buffer.updateRanges.length = 0; buffer.updateRanges.push(range); }
      buffer.needsUpdate = true;
    },
  };
}
