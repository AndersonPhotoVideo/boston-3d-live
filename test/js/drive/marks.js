import * as T from '../../vendor/three.module.min.js';
import { convert } from '../aerial/maps.js';

const { abs, hypot, max, min, sqrt } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

export const PITCH = .5, LIFE = 36, HOLD = 10, STRIDE = 7, LEAST = .05;
const RISE = .34, FALL = .2, SHARP = .5, UNEVEN = .03, NEAR = .12, DARK = .62, LIFT = .026, CLEAR = .3;

export const fade = age => { const u = clamp((age - HOLD) / (LIFE - HOLD), 0, 1); return 1 - u * u * (3 - 2 * u); };

const bite = (slide, speed) => clamp((slide / max(speed, 2.5) - .13) / .16, 0, 1) * clamp((slide - 2.6) / 2.2, 0, 1);
export const grade = (tyre, speed) => bite(hypot(tyre.sv || 0, tyre.vlat || 0), abs(speed));
export function gradeBike(wheel, car, input, tuning) {
  const v = abs(car.vx), hold = (tuning.grip || 1) * 9.80665;
  if (v < .6) return 0;
  let slide = 0;
  if (input.handbrake) slide = wheel ? v : 0;
  if (input.brake > .8 && tuning.brake > hold * .7) slide = max(slide, v * .22);
  if (wheel && !input.brake && input.throttle > .85 && v < 14 && tuning.accel > hold * .7) slide = max(slide, 5 * (1 - v / 14) + 1.6);
  if (abs(car.gLat) > (tuning.grip || 1) * .97) slide = max(slide, v * .24);
  return bite(slide, v);
}

export function createTrack(room, count = 4) {
  const data = new Float32Array(room * 4 * STRIDE), owner = new Int8Array(room).fill(-1);
  const wheels = Array.from({ length: count }, () => ({
    seen: false, on: false, shown: false, x: 0, z: 0, k: 0, t: 0, ax: 0, ay: 0, az: 0, ak: 0, at: 0, along: 0, dx: 0, dz: 0,
    lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, head: -1, back: -1, hx: 0, hz: 0, hk: 0,
  }));
  const a = { start: 0, count: 0 }, b = { start: 0, count: 0 }, NONE = [], ONE = [a], TWO = [a, b];
  let low = Infinity, high = -1;

  function touch(serial) { if (serial < low) low = serial; if (serial > high) high = serial; }
  function put(o, x, y, z, side, k, t, along) {
    data[o] = x; data[o + 1] = y; data[o + 2] = z; data[o + 3] = side; data[o + 4] = k; data[o + 5] = t; data[o + 6] = along;
  }
  function edge(serial, end, q, k, t, along) {
    const o = (serial % room * 4 + end * 2) * STRIDE;
    put(o, q.lx, q.ly, q.lz, -1, k, t, along);
    put(o + STRIDE, q.rx, q.ry, q.rz, 1, k, t, along);
    touch(serial);
  }
  function close(serial) {
    if (serial < 0 || api.serial - serial > room) return;
    const o = (serial % room * 4 + 2) * STRIDE;
    data[o + 4] = data[o + STRIDE + 4] = 0;
    touch(serial);
  }
  function collapse(q) {
    const o = q.head % room * 4 * STRIDE;
    for (let i = 0; i < 4; i++) put(o + i * STRIDE, q.ax, q.ay, q.az, 0, 0, q.at, q.along);
    q.shown = false;
    touch(q.head);
  }
  function corners(q, x, z, nx, nz, level) {
    q.lx = x + nx; q.lz = z + nz; q.rx = x - nx; q.rz = z - nz;
    q.ly = level(q.lx, q.lz, false); q.ry = level(q.rx, q.rz, false);
  }
  const even = (q, y) => abs((q.ly + q.ry) / 2 - y) < UNEVEN && abs(q.ly - q.ry) < .2;

  function claim(q, w) {
    const s = api.serial++, i = s % room;
    if (owner[i] >= 0) wheels[owner[i]].on = false;
    owner[i] = w; q.head = s;
    collapse(q);
  }
  function free(q) { if (q.head >= 0 && api.serial - q.head <= room) owner[q.head % room] = -1; q.head = -1; }
  function begin(q, w, x, z, t, level) {
    const y = level(x, z, true);
    if (!Number.isFinite(y)) return;
    q.on = true; q.ax = x; q.ay = y; q.az = z; q.at = t; q.ak = 0; q.back = -1;
    claim(q, w);
  }
  function halt(q) { collapse(q); close(q.back); free(q); q.on = false; }

  function rung(q, w, x, z, k, t, half, level) {
    const dx = (x - q.ax) / PITCH, dz = (z - q.az) / PITCH, y = level(x, z, true), middle = level((x + q.ax) / 2, (z + q.az) / 2, false);
    if (!(abs((q.ay + y) / 2 - middle) < UNEVEN)) { halt(q); begin(q, w, x, z, t, level); return; }
    if (q.back >= 0 && q.dx * dx + q.dz * dz < SHARP) { close(q.back); q.back = -1; q.ak = 0; }
    if (q.back >= 0) {
      const mx = q.dx + dx, mz = q.dz + dz, s = half / (mx * dx + mz * dz);
      corners(q, q.ax, q.az, mz * s, -mx * s, level);
    } else corners(q, q.ax, q.az, dz * half, -dx * half, level);
    if (!even(q, q.ay)) { halt(q); begin(q, w, x, z, t, level); return; }
    if (q.back >= 0 && api.serial - q.back <= room) edge(q.back, 1, q, q.ak, q.at, q.along);
    edge(q.head, 0, q, q.ak, q.at, q.along);
    corners(q, x, z, dz * half, -dx * half, level);
    if (!even(q, y)) { halt(q); begin(q, w, x, z, t, level); return; }
    const v = max(0, clamp(k > LEAST ? k : 0, q.ak - FALL, q.ak + RISE));
    q.along += PITCH;
    edge(q.head, 1, q, v, t, q.along);
    q.back = q.head; free(q);
    q.ax = x; q.ay = y; q.az = z; q.ak = v; q.at = t; q.dx = dx; q.dz = dz;
    if (v > 0) claim(q, w); else q.on = false;
  }

  function point(q, x, z, k, t, half, level) {
    const ex = x - q.ax, ez = z - q.az, long = hypot(ex, ez);
    if (long < NEAR || q.back >= 0 && (q.dx * ex + q.dz * ez) < SHARP * long) { if (q.shown) collapse(q); return; }
    if (q.shown && abs(x - q.hx) + abs(z - q.hz) < .001 && abs(k - q.hk) < .01) return;
    const nx = ez / long * half, nz = -ex / long * half, lx = q.lx, ly = q.ly, lz = q.lz, rx = q.rx, ry = q.ry, rz = q.rz;
    if (q.back < 0) corners(q, q.ax, q.az, nx, nz, level);
    edge(q.head, 0, q, q.ak, q.at, q.along);
    const held = even(q, q.ay), y = level(x, z, false);
    corners(q, x, z, nx, nz, level);
    const part = long / PITCH;
    if (held && even(q, y)) {
      edge(q.head, 1, q, max(0, clamp(k > LEAST ? k : 0, q.ak - FALL * part, q.ak + RISE * part)), t, q.along + long);
      q.shown = true; q.hx = x; q.hz = z; q.hk = k;
    } else collapse(q);
    q.lx = lx; q.ly = ly; q.lz = lz; q.rx = rx; q.ry = ry; q.rz = rz;
  }

  function roll(w, x, z, k, t, half, reach, level) {
    const q = wheels[w];
    if (q.seen && hypot(x - q.x, z - q.z) > reach) lift(w);
    if (!q.seen) { q.seen = true; if (k > LEAST) begin(q, w, x, z, t, level); }
    else {
      const x0 = q.x, z0 = q.z, k0 = q.k, t0 = q.t, vx = x - x0, vz = z - z0, A = vx * vx + vz * vz;
      let u = 0;
      if (!q.on && (k > LEAST || k0 > LEAST)) {
        u = k0 > LEAST ? 0 : clamp((LEAST - k0) / (k - k0), 0, 1);
        begin(q, w, x0 + vx * u, z0 + vz * u, t0 + (t - t0) * u, level);
      }
      while (q.on && A > 1e-12) {
        const px = x0 - q.ax, pz = z0 - q.az, B = px * vx + pz * vz, D = B * B - A * (px * px + pz * pz - PITCH * PITCH);
        const s = D < 0 ? 2 : (sqrt(D) - B) / A;
        if (!(s <= 1)) break;
        u = max(u, s);
        rung(q, w, x0 + vx * u, z0 + vz * u, k0 + (k - k0) * u, t0 + (t - t0) * u, half, level);
      }
      if (q.on) point(q, x, z, k, t, half, level);
    }
    if (q.on && k > LEAST) api.newest = t;
    q.x = x; q.z = z; q.k = k; q.t = t;
  }
  function lift(w) {
    const q = wheels[w];
    if (q.on) {
      if (q.shown && hypot(q.hx - q.ax, q.hz - q.az) > PITCH / 2) { close(q.head); free(q); q.on = q.shown = false; }
      else halt(q);
    }
    q.seen = false;
  }
  function ranges() {
    if (high < low) return NONE;
    const size = 4 * STRIDE, i = low % room, j = high % room;
    if (high - low >= room - 1) { a.start = 0; a.count = data.length; return ONE; }
    a.start = i * size;
    if (i <= j) { a.count = (j - i + 1) * size; return ONE; }
    a.count = (room - i) * size; b.start = 0; b.count = (j + 1) * size;
    return TWO;
  }
  const api = { data, room, serial: 0, newest: -Infinity, roll, lift, ranges, sent() { low = Infinity; high = -1; } };
  return api;
}

export function createFrame(key) {
  const matrix = new T.Matrix4(), far = 1000;
  let base = key, now = key, a = 1, b = 0, c = 0, d = 1, x0 = 0, z0 = 0;
  function to(next) {
    now = next;
    if (next === base) { a = d = 1; b = c = x0 = z0 = 0; }
    else {
      const o = convert(base, next, 0, 0), e = convert(base, next, far, 0), s = convert(base, next, 0, far);
      [x0, z0] = o; a = (e[0] - x0) / far; b = (e[1] - z0) / far; c = (s[0] - x0) / far; d = (s[1] - z0) / far;
    }
    matrix.set(a, 0, c, x0, 0, 1, 0, 0, b, 0, d, z0, 0, 0, 0, 1);
  }
  return {
    matrix, to, get key() { return now; },
    restart(next) { base = next; to(next); },
    home(x, z, out) { const n = a * d - b * c, u = x - x0, v = z - z0; out.x = (d * u - c * v) / n; out.z = (a * v - b * u) / n; },
    away(x, z, out) { out.x = a * x + c * z + x0; out.z = b * x + d * z + z0; },
  };
}

const vertexShader = `
attribute vec4 mark;
uniform float now, next, room;
varying vec4 v;
void main() {
  float age = now - mark.z, rank = mod(float(gl_VertexID / 4) - next, room) / room;
  v = vec4(mark.x, mark.y * (1. - smoothstep(${HOLD.toFixed(1)}, ${LIFE.toFixed(1)}, age)) * smoothstep(0., .1, rank), mark.w, 0.);
  vec4 at = modelViewMatrix * vec4(position, 1.);
  float far = length(at.xyz), steep = max(cameraPosition.y - position.y, far * .1);
  vec4 near = projectionMatrix * vec4(at.xyz * (1. - min(${LIFT.toFixed(3)} / max(steep, .01), .2)), 1.);
  v.w = far;
  gl_Position = projectionMatrix * at;
  gl_Position.z = near.z / near.w * gl_Position.w;
  if (age > ${LIFE.toFixed(1)}) gl_Position = vec4(2., 2., 2., 1.);
}`;
const fragmentShader = `
varying vec4 v;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1273)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
void main() {
  float u = abs(v.x), w = fwidth(v.x), close = 1. - smoothstep(18., 45., v.w);
  float side = 1. - smoothstep(.78 - w * .5, 1. + w * .1, u);
  float streak = noise(vec2(v.x * 7. + 40., v.z * .7)), grain = noise(vec2(v.x * 11. + 90., v.z * 34.));
  float rub = mix(.8, .5 + .42 * streak + .22 * grain, close);
  gl_FragColor = vec4(vec3(1. - ${DARK.toFixed(2)} * v.y * side * rub), 1.);
}`;

function tread(wheel, rounded) {
  const spin = wheel.spin, back = new T.Matrix4(), m = new T.Matrix4(), p = new T.Vector3(), R = wheel.r || .33;
  let x0 = Infinity, x1 = -Infinity;
  spin.updateWorldMatrix(true, true);
  back.copy(spin.matrixWorld).invert();
  spin.traverse(o => {
    const at = o.geometry?.attributes.position; if (!at) return;
    m.multiplyMatrices(back, o.matrixWorld);
    for (let i = 0; i < at.count; i++) { p.fromBufferAttribute(at, i).applyMatrix4(m); if (hypot(p.y, p.z) > R * (rounded ? .94 : .965)) { x0 = min(x0, p.x); x1 = max(x1, p.x); } }
  });
  return clamp((x1 - x0) / 2 || .1, .018, .26);
}
const soaked = (world, x, z) => {
  if (!world.submerged?.(x, z)) return false;
  const r = world.nearestRoadPoint(x, z);
  return !(r && r.dist < (r.width || 6) / 2 + .6 && !/footway|path|cycleway|steps|pedestrian/.test(r.type || ''));
};

export function createMarks(scene, { lite = false, getCity, floor }) {
  if (/[?&]marks=0\b/.test(globalThis.location?.search || '')) return { update() {}, end() {} };
  const room = lite ? 1000 : 3200, track = createTrack(room), frame = createFrame(getCity().key);
  const clock = globalThis.boston?.light?.time || { value: 0 }, buffer = new T.InterleavedBuffer(track.data, STRIDE), geometry = new T.BufferGeometry(), index = new Uint16Array(room * 6);
  for (let i = 0; i < room; i++) index.set([0, 2, 1, 1, 2, 3].map(k => i * 4 + k), i * 6);
  buffer.setUsage(T.DynamicDrawUsage);
  buffer.clearUpdateRanges = () => {};
  buffer.onUpload(track.sent);
  geometry.setAttribute('position', new T.InterleavedBufferAttribute(buffer, 3, 0));
  geometry.setAttribute('mark', new T.InterleavedBufferAttribute(buffer, 4, 3));
  geometry.setIndex(new T.BufferAttribute(index, 1));
  geometry.setDrawRange(0, 0);
  const uniforms = { now: clock, next: { value: 0 }, room: { value: room } };
  const material = new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -14,
    blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
  const mesh = new T.Mesh(geometry, material);
  mesh.name = 'TyreMarks'; mesh.frustumCulled = mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false; mesh.renderOrder = -.45;
  mesh.onBeforeRender = () => {
    const key = getCity()?.key;
    if (key && key !== frame.key) frame.to(key);
    mesh.matrixWorld.copy(frame.matrix);
    uniforms.next.value = track.serial % room;
  };
  mesh.onAfterRender = () => { mesh.visible = clock.value - track.newest < LIFE; };
  scene.add(mesh);

  const p = new T.Vector3(), q = { x: 0, z: 0 }, half = [0, 0, 0, 0];
  let wheels = null, world = null;
  function level(x, z, whole) {
    frame.away(x, z, q);
    if (whole && (world.lawn?.(q.x, q.z) || soaked(world, q.x, q.z))) return NaN;
    return floor(q.x, q.z);
  }
  function end() { for (let i = 0; i < 4; i++) track.lift(i); }
  function update(dt, rig) {
    const { car, ride, input } = rig, city = getCity(), body = rig.vehicle.body, now = clock.value;
    if (rig.wheels !== wheels) { end(); wheels = rig.wheels; for (let i = 0; i < wheels.length && i < 4; i++) half[i] = tread(wheels[i], wheels.length < 3); }
    if (city.key !== frame.key) frame[now - track.newest > LIFE ? 'restart' : 'to'](city.key);
    world = city.world;
    const up = rig.carGroup.matrixWorld.elements, flying = car.air || body?.wild, reach = .8 + 1.7 * car.speedMs * dt;
    for (let i = 0; i < wheels.length && i < 4; i++) {
      if (flying || body?.live && body.grip[i] < .05) { track.lift(i); continue; }
      const k = ride ? gradeBike(i, car, input, ride.tuning) : grade(car.tw[i], car.speedMs), r = wheels[i].r || .33;
      wheels[i].spin.getWorldPosition(p);
      const x = p.x - up[4] * r, z = p.z - up[6] * r;
      if (k > LEAST && p.y - up[5] * r - floor(x, z) > CLEAR) { track.lift(i); continue; }
      frame.home(x, z, q);
      track.roll(i, q.x, q.z, k, now, half[i], reach, level);
    }
    const sent = track.ranges();
    if (sent.length) {
      buffer.updateRanges = sent; buffer.needsUpdate = true;
      geometry.setDrawRange(0, min(track.serial, room) * 6);
      if (now - track.newest < LIFE) mesh.visible = true;
    }
  }
  return { update, end, mesh, track };
}
