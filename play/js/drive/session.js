// Drive mode on the walk page: the GT3, chase / hood / cockpit, and the Back Bay lap.
import * as THREE from 'three';
import * as BGU from '../../vendor/BufferGeometryUtils.js';
import { createCar } from '../car.js';
import { createEngineSound } from './engine-sound.js';
import { createVehicle } from './vehicle.js';
import { real } from './body.js';
import { findVehicle } from '../vehicles/index.js';
import { carRadio } from '../radio.js';
import { convert, crossing, link, within, MAPS } from '../aerial/maps.js';
import { onTod } from '../night.js';
import { createSmoke } from './smoke.js';
import { createMarks } from './marks.js';
import { follow } from './follow.js';
import { createChase } from './chase.js';


const $ = id => document.getElementById(id);
const smooth = (cur, tgt, rate, dt) => cur + (tgt - cur) * (1 - Math.exp(-rate * dt));
const clamp = (x, a, b) => x < a ? a : (x > b ? b : x);

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function shine(mats, sky) {
  for (const k of ['paint', 'glass', 'rim', 'chrome', 'disc', 'carbon', 'head', 'tail', 'black', 'cell', 'roof']) {
    if (!mats[k]) continue;
    mats[k].envMap = sky;
    mats[k].envMapIntensity = k === 'glass' ? 1.4 : k === 'paint' ? 0.9 : k === 'black' || k === 'cell' ? 0.35 : 0.8;
  }
}
export async function sample({ scene, renderer, light }, id) {
  const spec = id && findVehicle(id), built = spec ? await spec.build(THREE) : (await createCar(THREE, BGU, { aCG: 1.2, bCG: 1.3, trackF: 1.6, trackR: 1.6, Rf: .34, Rr: .35, lite: !!globalThis.boston?.mobile }));
  const group = built.group || built, u = built.group ? built : built.userData;
  light?.wire(group);
  if (!u.ownSky && u.materials) shine(u.materials, scene.environment || carEnvironment(renderer));
  return group;
}

export async function attach({ scene, camera, renderer, getCity, getState, getMates }) {
  const env = {
    collide(x, z, r) {
      const c = getCity(), th = car.heading, sn = Math.sin(th), cs = Math.cos(th); post = false;
      return c.world.collide(x, z, r, o => (post = true) && c.props?.knock?.(o, car.vx * sn - car.vy * cs, -car.vx * cs - car.vy * sn));
    },
    // Water stops the car, but never on a mapped carriageway: Fenway's bridges over the Muddy River have no deck data and
    // the MIT side's river edge overlaps Memorial Drive, First Street and the Harvard Bridge landing, so all of those read as
    // water and stopped the car dead (the invisible walls to Fenway and MIT). Placement still uses world.submerged as before.
    wet(x, z) {
      const w = getCity().world;
      if (spec?.floats || !w.submerged?.(x, z)) return false;
      const r = w.nearestRoadPoint(x, z);
      return !(r && r.dist < (r.width || 6) / 2 + 0.6 && !/footway|path|cycleway|steps|pedestrian/.test(r.type || ''));
    },
    slope(x, z, heading) {
      const h = getCity().height, d = 3;
      const fx = Math.sin(heading), fz = -Math.cos(heading);
      return (h(x + fx * d, z + fz * d) - h(x - fx * d, z - fz * d)) / (2 * d);
    },
    contain(x, z) {
      const city = getCity(), B = city.world.bounds;
      if (city.one) {
        const open = (a, b) => city.world.district(a, b) || city.world.buried?.(a, b) || city.world.deckHeights(a, b).length;
        if (open(x, z)) return { x, z, clamped: false };
        if (car && Number.isFinite(car._px) && open(car._px, car._pz)) return { x: car._px, z: car._pz, clamped: true };
      }
      // Free anywhere on a map: this district's own box, or any neighbour's. The old test (the data's edge, else 60 m inside
      // a neighbour) left a band between the two where the car stopped dead: the invisible walls on Boylston, Comm Ave and
      // Beacon Street at Fenway. The handover itself (walk.js cross) happens further on, once the next district is ready.
      if (within(MAPS[city.key], x, z) || crossing(city.key, x, z, 0) || link(city.key, x, z) || city.world.buried?.(x, z)) return { x, z, clamped: false };
      // Off every map: hold where it was, if that was on one (no jump back to the data's edge)
      if (car && Number.isFinite(car._px) && (within(MAPS[city.key], car._px, car._pz) || crossing(city.key, car._px, car._pz, 0) || link(city.key, car._px, car._pz) || city.world.buried?.(car._px, car._pz)))
        return { x: car._px, z: car._pz, clamped: true };
      const ix = Math.min(40, (B.x1 - B.x0) * 0.25), iz = Math.min(40, (B.z1 - B.z0) * 0.25);
      const cx = Math.min(B.x1 - ix, Math.max(B.x0 + ix, x));
      const cz = Math.min(B.z1 - iz, Math.max(B.z0 + iz, z));
      return { x: cx, z: cz, clamped: cx !== x || cz !== z };
    },
    onImpact(force) { audioThump(Math.min(1, force / 12)); hook?.impact?.(force); },
    pole: () => post,
    hop: () => !hook?.steady?.(),
    onHit(lx, y, lf, nl, ny, nf, dv, kind, other = null) {
      const hit = { car, group: carGroup, x: -lx, y, z: -lf, nx: -nl, ny, nz: -nf, dv, other, kind, player: true };
      if (hook?.contact) hook.contact(hit); else globalThis.boston?.onImpact?.(hit);
    },
    onKey(code) { if (code === 'KeyC') cycleCam(); else if (code === 'KeyR') resetRoad(); },
  };
  // ?car=<id> picks a registry vehicle. Anything else, including no param, stays the Storrow GT.
  if (real.on) env.floor = (x, z, ref) => {
    if (hook?.floor) return hook.floor(x, z, ref);
    const c = getCity(), h = c.height(x, z); return h + c.world.pavementY(x, z, ref === undefined ? undefined : ref - h);
  };
  let post = false, bodily = null, viewH = 0, loose = 0;
  let hook = null, spec, ride, vehicle, car, input, keys, V, dyn, built, carGroup, size, frame, body, wheels, mats, spots, hood, eye, nose, tail, half, outline;
  // A bicycle or scooter runs its own arcade solver (js/drive/twowheel.js); cars overlay the GT's numbers.
  // Registry cars come from two kits; both hand back a group with the parts in userData.
  function fitted(group) {
    const u = group.userData;
    const h = u.hood;
    const hood = Array.isArray(h) ? { x: h[0], y: h[1], z: h[2] } : h;
    return { group, body: u.body, wheels: u.wheels, materials: u.materials, tailMat: u.tailMat || u.materials.tail, lamps: u.lamps, hood, ownSky: u.ownSky };
  }
  async function make(spec) {
  const ride = spec && spec.kind === 'two-wheel' ? spec : null, own = Object.create(env);
  if (ride) { own.kind = ride.kind; own.tuning = ride.tuning; }
  const vehicle = createVehicle(own, spec && !ride ? spec.tuning : undefined), { car, input, keys, V, dyn } = vehicle;
  const built = ride ? fitted(await ride.build(THREE)) : spec ? fitted(await spec.build(THREE)) : await createCar(THREE, BGU, {
    aCG: dyn.aCG, bCG: dyn.bCG, trackF: V.trackF, trackR: V.trackR, Rf: V.Rf, Rr: V.Rr, lite: !!globalThis.boston?.mobile,
  });
  const carGroup = built.group;
  globalThis.boston?.light?.wire(carGroup);   // the city's sky, moon and floodlights reach the car's materials too
  // Outside size in metres: the car's own numbers if it has them, else measured off the built body.
  let size = null;
  if (spec) {
    const t = spec.tuning || {};
    const box = new THREE.Box3().setFromObject(carGroup), d = box.getSize(new THREE.Vector3());
    size = { length: t.length || d.z, width: t.width || d.x, height: t.height || d.y };
  }
  const frame = spec?.frame || (size && !ride ? {
    dist: Math.max(3.7, size.length * 1.55),
    height: 0.85 + size.height * 0.62,
    look: Math.max(2.4, size.length * 0.9),
    lookY: size.height * 0.42,
    side: 0.28,
  } : null);
  carGroup.visible = false;
  carGroup.rotation.order = 'YXZ';
  scene.add(carGroup);
  const body = built.body;
  const wheels = built.wheels;
  const mats = built.materials;
  if (mats.head) {
    mats.head.emissive.setHex(0xfff4e0);
    mats.head.emissiveIntensity = 3.2;
  }
  if (mats.tail) mats.tail.emissiveIntensity = 1.6;
  // Reflections for the car only (the city has no environment map): paint, glass, wheels and chrome were flat or black.
  if (!built.ownSky) shine(mats, scene.environment || carEnvironment(renderer));
  const spots = [];
  if (ride) {
    for (const l of carGroup.userData.lights || []) spots.push(l);
  } else if (built.lamps) {
    for (const lamp of built.lamps) {
      const spot = new THREE.SpotLight(0xfff1d6, 0, 34, 0.5, 0.5, 1.4);
      spot.visible = false;
      spots.push(spot);
      spot.position.set(lamp.x, lamp.y, lamp.z);
      spot.target.position.set(lamp.aimX ?? lamp.x * 0.25, lamp.aimY ?? 0.2, lamp.aimZ ?? lamp.z + 14);
      spot.castShadow = false;
      carGroup.add(spot, spot.target);
    }
  } else {
    for (const x of [-0.62, 0.62]) {
      const spot = new THREE.SpotLight(0xfff1d6, 0, 34, 0.5, 0.5, 1.4);
      spot.visible = false;
      spots.push(spot);
      spot.position.set(x, 0.66, dyn.aCG + 0.35);
      spot.target.position.set(x * 0.3, 0.25, dyn.aCG + 16);
      spot.castShadow = false;
      carGroup.add(spot, spot.target);
    }
  }
  if (!ride && !body.getObjectByName('cockpitEye')) addCockpit(body);

  const hood = new THREE.Object3D();
  const hp = ride ? { x: 0, y: ride.tuning.lookY || 1.4, z: 0.1 } : built.hood || { x: 0, y: 1.16, z: 0.72 };
  hood.position.set(hp.x, hp.y, hp.z);
  carGroup.add(hood);
  const eye = body.getObjectByName('cockpitEye');
  const nose = ride ? 1.0 : spec ? size.length * 0.5 : 2.4;
  const tail = ride ? 0.9 : spec ? size.length * 0.46 : 2.0;
  const half = ride ? 0.4 : spec ? size.width * 0.5 : 0.9;
  const outline = { hl: (nose + tail) / 2, hw: half, mid: (nose - tail) / 2, top: size ? size.height : 1.28, body: vehicle.body, m: dyn.M, I: dyn.Izz, hit: env.onHit, steady: () => !env.hop() };
  for (const w of wheels) w.rest = w.steer.position.y;
  return { spec, ride, vehicle, car, input, keys, V, dyn, built, carGroup, size, frame, body, wheels, mats, spots, hood, eye, nose, tail, half, outline };
  }
  let rig = null;
  function use(r) {
    rig = r;
    ({ spec, ride, vehicle, car, input, keys, V, dyn, built, carGroup, size, frame, body, wheels, mats, spots, hood, eye, nose, tail, half, outline } = r);
    bodily = vehicle.body; let tag = $('driveCarName');
    if (spec && $('driveHud') && !tag) { tag = document.createElement('small'); tag.id = 'driveCarName'; $('driveHud').prepend(tag); }
    if (tag) { tag.textContent = spec ? spec.name : ''; tag.hidden = !spec; }
  }
  use(await make(getState().seat?.spec ?? findVehicle(new URLSearchParams(location.search).get('car'))));
  const smoke = createSmoke(scene, { lite: !!globalThis.boston?.mobile });
  const marks = createMarks(scene, { lite: !!globalThis.boston?.mobile, getCity, floor: (x, z) => hook?.floor ? hook.floor(x, z, visualY) : ground(x, z) });

  let active = false, camMode = 0, shot = null, visualY = 0;
  let parked = null;
  // Short camera glide into and out of the car: { t, dur, pos, quat, fov }.
  let glide = null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const _gq = new THREE.Quaternion(), _gp = new THREE.Vector3();
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  const _p = new THREE.Vector3(), _q = new THREE.Vector3();
  const touch = { left: false, right: false, gas: false, brake: false };
  const audio = { ctx: null, master: null, engineGain: null, osc1: null, osc2: null, engine: null, squealGain: null, started: false };
  let heard = '';

  function ground(x, z) {
    const c = getCity(), h = c.height(x, z);
    // the height the car is at tells a bridge deck from the road beneath it
    return h + c.world.pavementY(x, z, visualY - h);
  }
  // begin: getting in, the legal way along a one-way street. R on the road keeps the way you were going.
  function spawnAt(x, z, yaw, begin) {
    const world = getCity().world;
    const lane = traffic()?.berth?.(x, z, yaw || 0);
    if (lane && (begin || Math.cos(lane.heading - (yaw || 0)) > 0)) return lane;
    const road = world.nearestRoadPoint(x, z);
    if (!road) return { x, z, heading: yaw || 0 };
    let h = road.heading;
    const diff = Math.atan2(Math.sin((yaw || 0) - h), Math.cos((yaw || 0) - h));
    if (!(begin && road.oneway) && Math.abs(diff) > Math.PI / 2) h += Math.PI;
    let px = road.x, pz = road.z;
    const fx = Math.sin(h), fz = -Math.cos(h);
    for (let i = 0; i < 14; i++) {
      const hit = world.collide(px, pz, 1.25);
      const wet = !!world.submerged?.(px, pz);
      if (!hit.hit && !wet) break;
      if (hit.hit) { px = hit.x; pz = hit.z; }
      px += fx * 4; pz += fz * 4;
    }
    return { x: px, z: pz, heading: h };
  }
  // Tilt from the surface the car is on: a bridge deck or ramp (pavementY) as well as the ground. With only the terrain
  // the car stayed level on every ramp and its nose dug into the slope.
  let tiltP = 0, tiltR = 0;
  function hillAngles(dt) {
    const h = ground, th = car.heading, d = 1.2;
    const fx = Math.sin(th), fz = -Math.cos(th);
    const lx = -Math.cos(th), lz = -Math.sin(th);
    const yF = h(car.x + fx * d, car.z + fz * d);
    const yR = h(car.x - fx * d, car.z - fz * d);
    const yL = h(car.x + lx * 0.75, car.z + lz * 0.75);
    const yRt = h(car.x - lx * 0.75, car.z - lz * 0.75);
    // a kerb or deck edge under one sample point is a step, not a slope: ignore jumps bigger than a steep ramp
    const p = Math.abs(yR - yF) < 0.5 ? Math.atan2(yR - yF, 2 * d) : tiltP;
    const r = Math.abs(yL - yRt) < 0.35 ? Math.atan2(yL - yRt, 1.5) : tiltR;
    const k = dt ? Math.min(1, dt * 12) : 1;
    tiltP += (p - tiltP) * k; tiltR += (r - tiltR) * k;
    return { pitch: tiltP, roll: tiltR };
  }
  function syncCar(dt) {
    if (bodily && !(bodily.live && dt)) { if (!bodily.wild) bodily.seat(car.x, car.z, car.heading, active && bodily.live ? bodily.y : undefined); car.pose.heave = bodily.out.heave; car.pose.pitch = bodily.out.dive; car.pose.roll = bodily.out.lean; }
    const pose = hook?.pose?.(dt), B = bodily && bodily.out, y = B ? bodily.level : pose ? pose.y : ground(car.x, car.z);
    visualY = visualY && !pose && !B ? smooth(visualY, y, 22, dt) : y;
    const hill = B || pose || hillAngles(dt);
    // Wheels stay on the road; only the body rides on its springs (the wheels used to sink into the road under braking).
    if (B) carGroup.position.set(B.x, B.y, B.z); else carGroup.position.set(car.x, visualY, car.z);
    carGroup.userData.rise = B && (bodily.air || bodily.wild) ? Math.max(0, B.y - bodily.gy) : 0;
    const lean = ride ? car.pose.roll : 0;
    carGroup.rotation.set(hill.pitch, B ? B.yaw : Math.PI - car.heading, hill.roll + lean);
    body.position.y = -car.pose.heave;
    body.rotation.x = car.pose.pitch;
    body.rotation.z = lean ? 0 : car.pose.roll;
    const spin = [car.wFL, car.wFR, car.wRL, car.wRR];
    const nW = wheels.length;
    for (let i = 0; i < nW; i++) {
      const wm = wheels[i];
      const si = nW === 4 ? i : (i === 0 ? 0 : 2);
      wm.spin.rotation.x += spin[si] * dt;
      if (B) wm.steer.position.y = wm.rest + (nW === 4 ? B.hang[i] : 0);
      if (i < (nW === 4 ? 2 : 1)) wm.steer.rotation.y = car.steer;
    }
    if (carGroup.userData.tick) carGroup.userData.tick(dt, car);
    const braking = input.brake > 0.08 || input.handbrake;
    mats.tail.emissiveIntensity = (braking ? 4.2 : 1.5) * (1 + 2.2 * night);
    mats.head.emissiveIntensity = (2.4 + Math.min(1.2, car.speedMs * 0.04)) * (1 + 1.6 * night);
  }
  function applyFov(fov, near) {
    const f = clamp(fov, 28, 90);
    if (Math.abs(camera.fov - f) > 0.05) camera.fov = f;
    camera.near = near;
    camera.updateProjectionMatrix();
  }
  const phone = () => !!hook && !!globalThis.boston?.mobile;
  const lifted = () => !!hook && (camera.aspect < 1 || phone());
  const camAim = new THREE.Vector3(NaN, NaN, NaN), lookAim = camAim.clone(), seen = new THREE.Vector3();
  const cine = still || new URLSearchParams(location.search).get('cine') === '0' ? null : createChase({ ground, solid: (x, z) => getCity().world.buildingAt(x, z) });
  function chase(at, was, x, y, z, rate, dt) {
    at.set(follow(at.x, was.x, x, rate, dt), follow(at.y, was.y, y, rate, dt), follow(at.z, was.z, z, rate, dt));
    was.set(x, y, z);
  }
  function placeChase(dt) {
    const th = (bodily ? viewH : car.heading) + input.look;
    const fx = Math.sin(th), fz = -Math.cos(th);
    const spd = clamp(car.speedMs / 60, 0, 1);
    const dist0 = frame ? frame.dist : (ride && ride.tuning.chase) || 5.6;
    const tall = lifted(), calm = phone(), lead = calm ? (car.vx || 0) * 0.85 : 0, dist = dist0 * (tall ? 1.25 : 1) + spd * (frame ? 0.7 : 1.2);
    const side = frame && !tall ? dist * frame.side : 0;
    const rx = Math.cos(th), rz = Math.sin(th);
    const tx = car.x - fx * dist + rx * side, tz = car.z - fz * dist + rz * side, ty = visualY + (frame ? frame.height : (ride && ride.tuning.camHeight) || 1.8) * (tall ? 1.4 : 1);
    chase(camPos, camAim, tx + fx * lead / 5.5, ty, tz + fz * lead / 5.5, 5.5, dt);
    const lookA = (frame ? frame.look : 5) * (tall ? 1.5 : 1);
    const lx = car.x + fx * lookA, lz = car.z + fz * lookA;
    chase(camLook, lookAim, lx + fx * lead / 8, visualY + (frame ? frame.lookY : (ride && ride.tuning.lookY) || 1.2), lz + fz * lead / 8, 8, dt);
    camera.position.copy(camPos); seen.copy(camLook);
    cine?.place(camera.position, seen, dt, car, visualY, size?.height || 1.5, camera.aspect, loose || Math.abs(input.look) > .02);
    camera.lookAt(seen);
    applyFov(58 + spd * (calm ? 3 : 10) + (hook?.fov || 0) * (calm ? 0.35 : 1), chaseNear(dt));
  }
  let roomy = 0;
  function chaseNear(dt) {
    const { x, y, z } = camera.position, { world } = getCity(), sim = traffic()?.sim;
    const tight = glide || y - ground(x, z) < 0.7 || y - visualY > 3.4 || world.collide(x, z, 0.65).hit || world.buildingAt(x, z)
      || sim?.hit(x, z, 0.65) || sim?.guests.some(c => Math.abs(c.x - x) + Math.abs(c.z - z) < c.hl + c.hw + 1);
    roomy = tight ? 0 : roomy + dt;
    return roomy > 0.4 ? 0.3 : 0.15;
  }
  function placeHood() {
    hood.getWorldPosition(_p);
    camera.position.copy(_p);
    _q.set(0, 0.9, 14);
    carGroup.localToWorld(_q);
    camera.lookAt(_q);
    applyFov(68 + (hook?.fov || 0), 0.12);
  }
  function placeCockpit() {
    eye.getWorldPosition(_p);
    camera.position.copy(_p);
    eye.localToWorld(_q.set(0, -0.04, 8));
    camera.lookAt(_q);
    applyFov(70 + (hook?.fov || 0), 0.05);
  }
  function placeQuarter() {
    const th = car.heading;
    const fx = Math.sin(th), fz = -Math.cos(th);
    const rx = Math.cos(th), rz = Math.sin(th);
    camera.position.set(car.x - fx * 8 + rx * 4.5, visualY + 2.4, car.z - fz * 8 + rz * 4.5);
    camera.lookAt(car.x + fx * 10, visualY + 0.9, car.z + fz * 10);
    applyFov(46, 0.12);
  }
  function placeGrade() {
    const th = car.heading;
    const fx = Math.sin(th), fz = -Math.cos(th);
    const yAt = (x, z) => ground(x, z);
    const camX = car.x - fx * 7, camZ = car.z - fz * 7;
    camera.position.set(camX, yAt(camX, camZ) + 1.45, camZ);
    const lx = car.x + fx * 34, lz = car.z + fz * 34;
    camera.lookAt(lx, yAt(lx, lz) + 0.6, lz);
    applyFov(50, 0.1);
  }
  function placeSide() {
    const th = car.heading;
    const rx = Math.cos(th), rz = Math.sin(th);
    const dist = frame ? Math.max(3.2, size.length * 1.4) : 4;
    const y = frame ? size.height * 0.55 : 1.15;
    const lookY = frame ? size.height * 0.42 : 0.7;
    camera.position.set(car.x + rx * dist, visualY + y, car.z + rz * dist);
    camera.lookAt(car.x, visualY + lookY, car.z);
    applyFov(frame ? 38 : 50, 0.08);
  }
  function snapChase() {
    visualY = bodily?.live ? bodily.level : ground(car.x, car.z); viewH = car.heading; camAim.setScalar(NaN); lookAim.setScalar(NaN); cine?.reset();
    const th = car.heading, fx = Math.sin(th), fz = -Math.cos(th);
    const tall = lifted(), dist0 = (frame ? frame.dist : (ride && ride.tuning.chase) || 5.6) * (tall ? 1.25 : 1);
    const side = frame && !tall ? dist0 * frame.side : 0;
    const rx = Math.cos(th), rz = Math.sin(th);
    const lookA = frame ? frame.look : 5;
    camPos.set(car.x - fx * dist0 + rx * side, visualY + (frame ? frame.height : 1.8) * (tall ? 1.4 : 1), car.z - fz * dist0 + rz * side);
    camLook.set(car.x + fx * lookA, visualY + (frame ? frame.lookY : 1.2), car.z + fz * lookA);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    applyFov(58, 0.15);
  }
  function aimView(dt) {
    if (bodily.wild) {
      if (!loose && camMode) snapChase(); loose = 1; const v = Math.hypot(bodily.vx, bodily.vz); if (v > 3) viewH += turnTo(Math.atan2(bodily.vx, -bodily.vz) - viewH) * Math.min(1, dt * 1.2);
    } else if (loose) { const d = turnTo(car.heading - viewH); loose = Math.max(0, loose - dt * 0.8); viewH = Math.abs(d) < 0.03 || !loose ? (loose = 0, car.heading) : viewH + d * Math.min(1, dt * (2 + (1 - loose) * 8)); } else viewH = car.heading;
  }
  const turnTo = a => Math.atan2(Math.sin(a), Math.cos(a));
  function updateCamera(dt) {
    if (bodily) aimView(dt);
    if (shot === 'side') { placeSide(); return; }
    if (shot === 'quarter') { placeQuarter(); return; }
    if (shot === 'grade') { placeGrade(); return; }
    if (loose && bodily) placeChase(dt);
    else if (camMode === 1) placeHood();
    else if (camMode === 2) placeCockpit();
    else placeChase(dt);
    glideFrom(dt);
  }
  function startGlide(dur) {
    glide = still ? null : { t: 0, dur, pos: camera.position.clone(), quat: camera.quaternion.clone(), fov: Math.atan(Math.tan(camera.fov * Math.PI / 360) / camera.zoom) * 360 / Math.PI };
  }
  // Blend from the remembered camera to wherever the camera was just put.
  function glideFrom(dt) {
    if (!glide) return;
    glide.t += dt;
    const k = Math.min(1, glide.t / glide.dur), e = k * k * (3 - 2 * k);
    if (k >= 1) { glide = null; return; }
    _gp.copy(camera.position); _gq.copy(camera.quaternion);
    camera.position.lerpVectors(glide.pos, _gp, e);
    camera.quaternion.slerpQuaternions(glide.quat, _gq, e);
    const f = glide.fov + (camera.fov - glide.fov) * e;
    if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
  }
  // Car footprint, a little inside the paint, as a solid for the walker (world.addObstacle ring).
  function footprint(x, z, h) {
    const fx = Math.sin(h), fz = -Math.cos(h), lx = -Math.cos(h), lz = -Math.sin(h);
    return [[nose, half], [-tail, half], [-tail, -half], [nose, -half]].map(([f, l]) => [x + fx * f + lx * l, z + fz * f + lz * l]);
  }
  // Moving cars (js/life/traffic.js), where the district has them.
  const traffic = () => getCity()?.life?.traffic;
  function park() {
    const c = getCity();
    parked = { key: c.key, home: c.key, world: c.world, x: car.x, z: car.z, heading: car.heading, here: true, marks: new Map() };
    spread(c);
  }
  function spread(c) {
    const others = getMates?.() || [], { marks } = parked;
    if (marks.size === others.length + 1 && marks.has(c.world) && others.every(m => marks.has(m.city.world))) return;
    const towns = [c, ...others.map(m => m.city)];
    for (const [world, mark] of marks) if (!towns.some(t => t.world === world)) { lift(mark); marks.delete(world); }
    for (const t of towns) {
      if (marks.has(t.world)) continue;
      const [x, z] = t.key === parked.key ? [parked.x, parked.z] : convert(parked.key, t.key, parked.x, parked.z);
      if (!t.one && !within(MAPS[t.key], x, z, -60)) { marks.set(t.world, null); continue; }
      const h = parked.heading + MAPS[t.key].angle - MAPS[parked.key].angle, flow = t.life?.traffic;
      flow?.setStill?.({ x: x + Math.sin(h) * outline.mid, z: z - Math.cos(h) * outline.mid, h, hl: outline.hl, hw: outline.hw });
      marks.set(t.world, { flow, obstacle: t.world.addObstacle?.(footprint(x, z, h)) });
    }
  }
  function lift(mark) {
    if (mark?.obstacle) mark.obstacle.minH = 99;
    mark?.flow?.setStill?.(null);
  }
  function unpark() {
    if (parked) for (const mark of parked.marks.values()) lift(mark);
    parked = null;
  }
  function rehome(c) {
    const from = parked.key, to = c.key, turn = MAPS[to].angle - MAPS[from].angle, move = p => { [p.x, p.z] = convert(from, to, p.x, p.z); };
    move(parked); move(car); move(carGroup.position);
    parked.heading += turn; car.heading += turn; carGroup.rotation.y -= turn; parked.key = to;
    if (bodily?.live) { bodily.move(bodily.y, car.x, car.z); bodily.turn(turn); move(bodily.out); bodily.out.yaw -= turn; }
  }
  // Headlights reach farther and brighter at night (the time of day lives in js/tod.js; 0 by day).
  let night = 0, lit = false;
  function beams() { for (const sp of spots) { sp.visible = lit && night > .04; sp.intensity = lit ? 46 + 120 * night : 0; sp.distance = 34 + 34 * night; } }
  onTod('player-car', cur => { night = cur.night; smoke.setNight(cur.night); if (lit) beams(); });
  function lights(on) {
    lit = on;
    beams();
    mats.head.emissiveIntensity = on ? 3.2 : 0.25;
    mats.tail.emissiveIntensity = on ? 1.5 : 0.35;
  }
  // Where to stand after getting out: beside the driver's door (US car: left side), else the other door,
  // else behind or in front, never inside the car, a building or the river. Facing up the street, turned
  // a little toward the car so it stays in view.
  function doorSpot() {
    const world = getCity().world, h = car.heading;
    const fx = Math.sin(h), fz = -Math.cos(h), lx = -Math.cos(h), lz = -Math.sin(h);
    const tries = [[0.2, 1.7, 0.45], [0.2, -1.7, -0.45], [0.2, 2.4, 0.45], [0.2, -2.4, -0.45], [-3.0, 0.6, 0.2], [3.4, 0.6, 0.2],
      [-3.0, -0.6, -0.2], [3.4, -0.6, -0.2], [0.2, 3.4, 0.45], [0.2, -3.4, -0.45]];
    for (const [f, l, turn] of tries) {
      const x = car.x + fx * f + lx * l, z = car.z + fz * f + lz * l;
      if (world.collide(x, z, 0.45).hit || world.submerged?.(x, z) || traffic()?.hit(x, z, 0.5)) continue;
      return { x, z, heading: h + turn };
    }
    const r = world.nearestRoadPoint(car.x, car.z);
    return r ? { x: r.x, z: r.z, heading: h } : { x: car.x + lx * 1.7, z: car.z + lz * 1.7, heading: h };
  }
  function cycleCam() {
    shot = null;
    camMode = (camMode + 1) % 3;
    paintHud(true);
  }
  function resetRoad() {
    vehicle.reset(spawnAt(car.x, car.z, car.heading));
    snapChase();
  }
  function pushTouch() {
    vehicle.setTouch({
      steer: touch.steer || 0,
      throttle: touch.gas ? 1 : 0,
      brake: touch.brake ? 1 : 0,
    });
  }
  function centreStick() { touch.steer = 0; const k = $('steerPad')?.firstElementChild; if (k) k.style.transform = ''; }
  function bindTouch() {
    const hold = (id, key) => {
      const el = $(id);
      if (!el || el.dataset.drive) return;
      el.dataset.drive = '1';
      const set = on => { touch[key] = on; pushTouch(); };
      el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId); set(true); });
      const up = e => { if (e && e.currentTarget && e.pointerId != null && el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId); set(false); };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    };
    const pad = $('steerPad');
    if (pad && !pad.dataset.drive) {
      pad.dataset.drive = '1';
      let id = null;
      const move = e => {
        if (e.pointerId !== id) return;
        const r = pad.getBoundingClientRect(), throwPx = r.width * 0.36;
        const x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / throwPx));
        // Soft around the middle: a small thumb wobble barely turns the wheel.
        const past = Math.max(0, Math.abs(x) - 0.08) / 0.92;
        touch.steer = -Math.sign(x) * Math.pow(past, 1.7);
        pad.firstElementChild.style.transform = `translateX(${x * throwPx}px)`;
        pushTouch();
      };
      pad.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); id = e.pointerId; pad.setPointerCapture(id); move(e); });
      pad.addEventListener('pointermove', move);
      const end = e => { if (e.pointerId === id) { id = null; centreStick(); pushTouch(); } };
      pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end); pad.addEventListener('lostpointercapture', end);
    }
    hold('pedalGas', 'gas');
    hold('pedalBrake', 'brake');
  }
  function audioUnlock() {
    if (!active) return;
    try {
      if (audio.started && (audio.ctx.state === 'closed' || audio.stuck > 180 && audio.ctx.currentTime === audio.heard)) {
        if (audio.ctx.state !== 'closed') audio.ctx.close().catch(() => {});
        audio.started = false; audio.v8 = audio.engine = null; audio.stuck = 0; if (rig) rig.engine = null;
      }
      if (!audio.started) {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        audio.ctx = ctx;
        audio.master = ctx.createGain();
        audio.master.gain.value = 0.45;
        audio.master.connect(ctx.destination);
        audio.engineGain = ctx.createGain();
        audio.engineGain.gain.value = 0;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 1.2;
        audio.osc1 = ctx.createOscillator(); audio.osc1.type = 'sawtooth';
        audio.osc2 = ctx.createOscillator(); audio.osc2.type = 'square';
        const g2 = ctx.createGain(); g2.gain.value = 0.4;
        audio.osc1.connect(lp); audio.osc2.connect(g2); g2.connect(lp);
        lp.connect(audio.engineGain); audio.engineGain.connect(audio.master);
        audio.osc1.start(); audio.osc2.start();
        voice();   // the Storrow GT's own exhaust note, in place of the two tones
        const rng = mulberry32(911);
        const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = rng() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuf; noise.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 850; bp.Q.value = 6;
        audio.squealGain = ctx.createGain(); audio.squealGain.gain.value = 0;
        noise.connect(bp); bp.connect(audio.squealGain); audio.squealGain.connect(audio.master);
        noise.start();
        audio.started = true;
      }
      audio.hushed = false;
      if (audio.ctx.state !== 'running') audio.ctx.resume().catch(() => {});
    } catch (e) { /* no audio device */ }
  }
  function voice() {
    if (!audio.ctx) return;
    const kind = typeof spec?.voice, want = !spec || kind === 'number' ? audio.v8 ||= createEngineSound(audio.ctx, audio.master) : kind === 'function' ? rig.engine ||= spec.voice(audio.ctx, audio.master) : null;
    if (audio.engine && audio.engine !== want) audio.engine.quiet();
    audio.engine = want;
  }
  // The same car radio as drive.html: N / B station, + / - volume, U your own music.
  let radio = null, tuned = false;   // tuned: the radio has been switched on once, by itself or by hand
  function tuner() {
    audioUnlock();
    return radio = carRadio({ getCtx: () => { audioUnlock(); return audio.ctx; }, toast() {} });
  }
  // The car comes with the radio on. Browsers allow sound only from a real tap or key press, so the first one at the wheel starts it.
  function radioOn(e, byHand = false) {
    if (!active || tuned || e?.target?.closest?.('#driveRadio, #g-radio') || navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    tuned = true;
    tuner().start(byHand);
  }
  for (const type of ['pointerup', 'touchend', 'click']) addEventListener(type, radioOn, true);
  function radioKey(e) {
    if (e.code === 'KeyN' || e.code === 'KeyB' || e.code === 'KeyU') tuned = true;
    else radioOn();
    if (e.code === 'KeyN') tuner().step(1);
    else if (e.code === 'KeyB') tuner().step(-1);
    else if (e.code === 'Equal' || e.code === 'NumpadAdd') tuner().volume(0.1);
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') tuner().volume(-0.1);
    else if (e.code === 'KeyU') tuner().pick();
  }
  function radioPower(on) {
    radio?.setMuted(!on);
  }
  document.getElementById('driveRadio').onclick = e => { e.currentTarget.blur(); if (tuned) tuner().step(1); else radioOn(null, true); };
  function audioThump(intensity) {
    vehicle.rumble(0.4 + intensity * 0.6, 0.6 * intensity, 160);
    if (!audio.started) return;
    const ctx = audio.ctx, rng = mulberry32(77 + Math.floor(intensity * 100));
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (rng() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
    const src = ctx.createBufferSource(); src.buffer = buf;
    const g = ctx.createGain(); g.gain.value = 0.7 * intensity;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
    src.connect(lp); lp.connect(g); g.connect(audio.master);
    src.start();
  }
  // Someone on foot against the bonnet (js/life/people.js): a dull, short knock, lower than a wall.
  function bodyThump(loud) {
    vehicle.rumble(0.25 + loud * 0.35, 0.3 * loud, 110);
    if (!audio.started) return;
    const ctx = audio.ctx, t = ctx.currentTime, out = ctx.createGain(), low = ctx.createOscillator(), src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), slap = ctx.createGain();
    out.gain.value = 0.55 * loud; out.connect(audio.master);
    low.frequency.setValueAtTime(128, t); low.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    const body = ctx.createGain(); body.gain.setValueAtTime(1, t); body.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    low.connect(body); body.connect(out); low.start(t); low.stop(t + 0.22);
    const rng = mulberry32(310 + Math.floor(loud * 100)), buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (rng() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
    src.buffer = buf; lp.type = 'lowpass'; lp.frequency.value = 620; slap.gain.value = 0.8;
    src.connect(lp); lp.connect(slap); slap.connect(out); src.start(t);
  }
  function updateAudio() {
    if (!audio.started || !active) return;
    const ctx = audio.ctx;
    if (ctx.currentTime !== audio.heard) { audio.heard = ctx.currentTime; audio.stuck = 0; }
    else if (!audio.hushed && !document.hidden && (audio.stuck = (audio.stuck || 0) + 1) % 60 === 0 && ctx.state !== 'closed') ctx.resume().catch(() => {});
    const own = audio.engine;
    if (own) audio.engine.update(car.rpm * (typeof spec?.voice === 'number' ? spec.voice : 1), input.throttle, clamp(car.rpm / V.redline, 0, 1), car.shiftT > 0);
    let f = Math.max(24, car.rpm / 60 * 3 * 2);
    if (ride && ride.tuning.sound === 'bike') f = 70 + Math.abs(car.wRL || 0) * 2.5;
    else if (ride && ride.tuning.sound === 'moped') f = 80 + car.rpm / 45;
    audio.osc1.frequency.setTargetAtTime(f, ctx.currentTime, 0.03);
    audio.osc2.frequency.setTargetAtTime(f * 0.5 + 3, ctx.currentTime, 0.03);
    const load = clamp(input.throttle * 0.7 + car.rpm / V.redline * 0.5, 0, 1);
    const gain = own ? 0 : ride
      ? (ride.tuning.sound === 'bike' ? 0.015 + input.throttle * 0.03 : 0.04 + load * 0.08)
      : 0.05 + load * 0.16;
    audio.engineGain.gain.setTargetAtTime(gain, ctx.currentTime, 0.05);
    let slipMax = 0;
    for (const t of car.tw) slipMax = Math.max(slipMax, t.slip);
    const squeal = (slipMax > 0.16 && car.speedMs > 3) ? clamp((slipMax - 0.16) * 3, 0, 0.5) : 0;
    audio.squealGain.gain.setTargetAtTime(squeal, ctx.currentTime, 0.06);
  }
  function paintHud(force) {
    const spd = Math.round(car.speedMs * 3.6);
    const gear = car.gear > 0 ? String(car.gear) : car.gear < 0 ? 'R' : 'N';
    const rpm = Math.round(car.rpm);
    const cam = ['Chase', 'Hood', 'Cockpit'][camMode];
    const line = spd + '|' + gear + '|' + rpm + '|' + cam;
    if (!force && line === heard) return;
    heard = line;
    $('driveSpeed').textContent = String(spd);
    $('driveGear').textContent = gear;
    $('driveRpm').textContent = rpm.toLocaleString('en-US');
    $('driveCam').textContent = cam;
  }
  function onKeyDown(e) {
    if (e.metaKey || e.altKey || e.ctrlKey || e.target.tagName === 'INPUT') return;
    if (!active) return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    keys[e.code] = true;
    audioUnlock();
    if (e.repeat) return;
    if (e.code === 'KeyC') cycleCam();
    radioKey(e);
    if (e.code === 'KeyR') resetRoad();
  }
  function onKeyUp(e) { keys[e.code] = false; }
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  addEventListener('pointerdown', () => { if (active) audioUnlock(); });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; centreStick(); touch.gas = touch.brake = false; pushTouch(); });
  bindTouch();

  // The parked car, if it is in this district and within reach of the walker (metres), else null.
  function nearParked(x, z, reach = 25) {
    const c = getCity();
    return parked && !parked.dead && c && parked.key === c.key && parked.world === c.world && Math.hypot(parked.x - x, parked.z - z) <= reach ? parked : null;
  }
  function enter() {
    const s = getState();
    const seat = s.seat?.x == null ? null : s.seat, p = seat ? null : nearParked(s.x, s.z);
    s.seat = null;
    startGlide(seat?.glide || 0.6);
    // Within about 25 m of the parked car: get back into it where it stands. Else it comes to the road by you.
    vehicle.reset(seat || (p ? { x: p.x, z: p.z, heading: p.heading } : spawnAt(s.x, s.z, s.yaw, true)));
    unpark(); hook?.seat?.();
    active = true;
    carGroup.visible = true;
    lights(true);
    camMode = 0;
    shot = null;
    snapChase();
    glideFrom(0);
    paintHud(true);
    audioUnlock(); voice();
    radioPower(true);
  }
  function exit() {
    active = false; smoke.clear();
    marks.end();
    radioPower(false);
    // The car stays where it stopped, engine off, solid to walk into.
    unpark();
    car.vx = car.vy = car.yawRate = 0;
    if (bodily) { bodily.flip = 0; if (bodily.up > 0.8) bodily.wild = false; }
    park();
    car.pose.heave = car.pose.pitch = car.pose.roll = 0;
    car.comp.fill(0);
    syncCar(0);
    lights(false);
    carGroup.visible = true;
    const stand = doorSpot();
    startGlide(0.45);
    for (const k in keys) keys[k] = false;
    centreStick(); touch.gas = touch.brake = false;
    pushTouch();
    if (audio.engineGain) audio.engineGain.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.05);
    audio.engine?.quiet();
    camera.fov = 58;
    camera.near = 0.11;
    camera.far = 2250;
    camera.updateProjectionMatrix();
    return stand;
  }
  // Called by walk.js each frame while on foot, after it has placed the walking camera.
  function idle(dt) {
    if (active) return;
    const c = getCity();
    if (parked && c) {
      if (parked.key !== c.key) rehome(c);
      parked.world = c.world;
      spread(c);
      parked.here = parked.home === c.key || within(MAPS[c.key], parked.x, parked.z) || !!getMates?.().some(m => m.city.key === parked.home);
    }
    const here = !!parked && !!c && parked.here;
    if (carGroup.visible !== here) carGroup.visible = here;
    if (glide) glideFrom(dt || 0.016);
  }
  // Driven over the edge into the next district, whose axes are turned: the chase camera comes along as it was, behind the car.
  function adopt(x, z, heading, level) {
    if (level !== undefined) visualY = level;
    const turn = heading - car.heading, c = Math.cos(turn), s = Math.sin(turn), up = ground(x, z) - visualY;
    for (const p of [camPos, camLook, camAim, lookAim]) {
      const dx = p.x - car.x, dz = p.z - car.z;
      p.set(x + dx * c - dz * s, p.y + up, z + dx * s + dz * c);
    }
    visualY += up;
    car.x = x; car.z = z; car.heading = heading;
    if (bodily?.live) { bodily.move(visualY, x, z); bodily.turn(turn); viewH += turn; }
  }
  let prevX = 0, prevZ = 0;
  function step(dt) {
    if (!active) return;
    prevX = car.x; prevZ = car.z;
    vehicle.step(dt);
    outline.y = visualY;
    const blow = spec?.climbs ? 0 : traffic()?.strike?.(car, outline, prevX, prevZ);
    if (blow > 1.2 && car.collided <= 0) { car.collided = 1.4; car.lastImpactSpeed = blow; env.onImpact(blow); }
    const bump = Math.abs(getCity()?.world.levelOf?.() || 0) < 1.4 ? getCity()?.life?.people?.struck?.(car, outline) : 0;
    if (bump) bodyThump(bump);
    hook?.step?.(dt, prevX, prevZ);
    if (!(Math.hypot(car.x - prevX, car.z - prevZ) < 5000)) {
      console.warn('car position lost', car.x, car.z, 'from', prevX, prevZ, 'speed', car.vx, car.vy, 'wild', vehicle.body?.wild);
      vehicle.reset({ x: prevX, z: prevZ, heading: Number.isFinite(car.heading) ? car.heading : 0 });
    }
    syncCar(dt || 0.016);
    if (wheels.length === 4 && !ride) {
      const th = car.heading, sn = Math.sin(th), cs = Math.cos(th);
      smoke.update(dt || 0.016, [wheels[2].spin, wheels[3].spin], [car.tw[2], car.tw[3]], car.vx * sn - car.vy * cs, -car.vx * cs - car.vy * sn, camera.position);
    }
    marks.update(dt || 0.016, rig);
    updateCamera(dt || 0.016);
    hook?.view?.(dt);
    updateAudio();
    paintHud(false);
  }
  function stand(at) {
    unpark(); vehicle.reset(at); park(); visualY = 0; syncCar(0); lights(false); carGroup.visible = true;
  }
  function drop(r) {
    r.engine?.stop?.(); r.engine = null; r.carGroup.removeFromParent();
    r.carGroup.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) m.dispose(); } });
  }
  async function swap(next) {
    const r = next?.vehicle ? next : await make(next), old = rig;
    if (r === old) return null;
    const from = active ? { x: car.x, z: car.z, heading: car.heading } : parked, was = { vx: car.vx, vy: car.vy, yawRate: car.yawRate, steer: car.steer }, held = { ...keys };
    if (!active) unpark(); else { for (const k in keys) keys[k] = false; for (const sp of spots) sp.visible = false; }
    carGroup.visible = false;
    use(r);
    if (from) vehicle.reset(from);
    if (active) {
      Object.assign(car, was); Object.assign(keys, held);
      if (!ride) {
        const top = g => V.redline * Math.PI / 30 / (V.gears[g - 1] * V.finalDrive) * V.Rr;
        car.gear = 1; while (car.gear < V.gears.length && car.vx > top(car.gear) * 0.9) car.gear++;
        car.wFL = car.wFR = car.vx / V.Rf; car.wRL = car.wRR = car.vx / V.Rr;
      }
      car.speedMs = Math.abs(car.vx); pushTouch(); lights(true); voice();
      carGroup.visible = true; syncCar(0); paintHud(true);
    } else lights(false);
    return { rig: old, at: from };
  }
  return {
    tunes: radioPower, hush(on) { audio.hushed = on; radioPower(!on); if (audio.ctx) on ? audio.ctx.suspend() : audio.ctx.resume(); },
    enter, exit, adopt, step, idle, swap, drop, stand, unpark, disown() { if (parked) parked.dead = true; }, ground, snapChase, resetRoad,
    get hook() { return hook; }, set hook(h) { hook = h; },
    get rig() { return rig; }, get outline() { return outline; }, get active() { return active; }, get camMode() { return camMode; },
    get vehicle() { return vehicle; }, get y() { return visualY; }, get spec() { return spec; }, get night() { return night; },
    get parked() { return parked && { key: parked.key, x: parked.x, z: parked.z, heading: parked.heading, here: parked.here }; },
    nearParked: (x, z, reach) => !!nearParked(x, z, reach),
    get car() { return car; },
    get input() { return input; },
    shot(mode) { shot = mode; if (active) updateCamera(0.016); },
  };
}

// A small city-and-sky environment map, made in code, for the car's reflections: sky above, a band of dark
// buildings with lit windows at the horizon, asphalt below. Built once with PMREM.
function carEnvironment(renderer) {
  if (!renderer?.capabilities) return null;
  const W = 512, H = 256, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), rng = mulberry32(4242);
  const sky = g.createLinearGradient(0, 0, 0, H * 0.5);
  sky.addColorStop(0, '#6f9fd6'); sky.addColorStop(0.75, '#bcd3e8'); sky.addColorStop(1, '#e9eef0');
  g.fillStyle = sky; g.fillRect(0, 0, W, H * 0.5);
  const road = g.createLinearGradient(0, H * 0.5, 0, H);
  road.addColorStop(0, '#5a5a58'); road.addColorStop(1, '#2a2a2b');
  g.fillStyle = road; g.fillRect(0, H * 0.5, W, H * 0.5);
  for (let x = 0; x < W;) {
    const w = 10 + rng() * 34, h = 12 + rng() * 52, c = 40 + rng() * 50 | 0;
    g.fillStyle = `rgb(${c},${c * 0.95 | 0},${c * 0.9 | 0})`;
    g.fillRect(x, H * 0.5 - h, w, h);
    g.fillStyle = 'rgba(255,236,200,0.55)';
    for (let y = H * 0.5 - h + 3; y < H * 0.5 - 3; y += 5) for (let k = x + 2; k < x + w - 2; k += 4) if (rng() < 0.25) g.fillRect(k, y, 2, 2);
    x += w + rng() * 4;
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  try {
    const pm = new THREE.PMREMGenerator(renderer);
    const rt = pm.fromEquirectangular(tex);
    pm.dispose(); tex.dispose(); rt.texture.userData.made = true;
    return rt.texture;
  } catch (e) { return null; }
}

function addCockpit(body) {
  const leather = new THREE.MeshStandardMaterial({ color: 0x1a1c1f, roughness: 0.82 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.42, metalness: 0.35 });
  const dashMat = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.55 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.48), leather);
  seat.position.set(0.34, 0.52, -0.02);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.08), leather);
  back.position.set(0.34, 0.78, -0.26);
  back.rotation.x = -0.4;
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 8, 18), wheelMat);
  wheel.position.set(0.34, 0.78, 0.38);
  wheel.rotation.x = 0.55;
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.32), dashMat);
  dash.position.set(0, 0.7, 0.52);
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), dashMat);
  pod.position.set(0.34, 0.78, 0.4);
  pod.rotation.x = 0.55;
  const eye = new THREE.Object3D();
  eye.name = 'cockpitEye';
  eye.position.set(0.32, 1.08, 0.02);
  body.add(seat, back, wheel, dash, pod, eye);
}
