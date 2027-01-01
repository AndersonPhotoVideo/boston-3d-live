// Hub Cycle — a Boston city bicycle. Step-through frame, fenders, basket, upright rider.
// Frame: +Z forward, +X left, +Y up, origin on the ground between the wheels.
import { underCar } from '../contact.js';
import {
  gloss, std, add, tube, makeWheel, fender, label, mergeStatic, pedalingRider, useThree,
} from './parts.js';
import { tod } from '../night.js';

const R = 0.34;
const FRONT_Z = 0.58;
const REAR_Z = -0.50;
const PIVOT = [0, 0.90, 0.42];

export const hubCycle = {
  id: 'hub-cycle',
  name: 'Hub Cycle',
  kind: 'two-wheel',
  tuning: {
    mass: 90,
    wheelbase: FRONT_Z - REAR_Z,
    radius: 0.42,
    Rf: R,
    Rr: R,
    topSpeed: 8,
    accel: 2.15,
    brake: 4.2,
    coast: 0.22,
    drag: 0.05,
    steer: 0.92,
    steerFade: 0.11,
    steerRate: 7.5,
    lean: 0.62,
    leanMax: 0.46,
    leanRate: 7,
    grip: 1.05,
    scrub: 0.35,
    reverse: 1.6,
    pivot: 1.15,
    gearRatio: 2.6,
    idle: 40,
    redline: 130,
    sound: 'bike',
    chase: 4.35,
    camHeight: 1.5,
    lookY: 0.9,
  },
  build,
};

function build(THREE) {
  useThree(THREE);
  const paint = gloss(THREE, 0x0c6ebd);
  const silver = std(THREE, { color: 0xc5cacf, roughness: 0.28, metalness: 0.85 });
  const black = std(THREE, { color: 0x141618, roughness: 0.62, metalness: 0.15 });
  const grip = std(THREE, { color: 0x1a1a1a, roughness: 0.8 });
  const tan = std(THREE, { color: 0xc4a574, roughness: 0.75 });
  const head = new THREE.MeshStandardMaterial({ color: 0xfff4dd, emissive: 0xfff1cc, emissiveIntensity: 1.1, roughness: 0.25 });
  const tail = new THREE.MeshStandardMaterial({ color: 0x3a0808, emissive: 0xff2208, emissiveIntensity: 0.9, roughness: 0.3 });

  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const body = new THREE.Group();
  group.add(body);

  const bb = [0, 0.29, 0.04];
  tube(THREE, body, paint, [0, 0.64, 0.48], [0, 0.40, 0.16], 0.018);
  tube(THREE, body, paint, [0, 0.40, 0.16], bb, 0.018);
  tube(THREE, body, paint, bb, [0, 1.00, -0.16], 0.02);
  tube(THREE, body, paint, [0, 0.64, 0.48], [0, 0.96, 0.40], 0.02);
  for (const x of [0.045, -0.045]) {
    tube(THREE, body, paint, bb, [x, R, REAR_Z], 0.012);
    tube(THREE, body, paint, [0, 0.78, -0.12], [x, R, REAR_Z], 0.011);
  }
  tube(THREE, body, black, [0, 0.86, -0.22], [0, 0.84, -0.55], 0.012);
  tube(THREE, body, black, [0.12, 0.84, -0.48], [-0.12, 0.84, -0.48], 0.01);
  add(body, new THREE.BoxGeometry(0.14, 0.045, 0.28), black, 0, 0.98, -0.18);
  label(THREE, body, 'HUB', '#e8f2fb', 0.03, 0.62, 0.08, 0.12, 0.045, Math.PI / 2);
  add(body, new THREE.CylinderGeometry(0.15, 0.15, 0.02, 12).rotateZ(Math.PI / 2), black, -0.03, bb[1], bb[2]);

  fender(THREE, body, silver, R, R, REAR_Z, 0.07);
  add(body, new THREE.BoxGeometry(0.05, 0.035, 0.04), tail, 0, R + R * 0.72, REAR_Z - 0.28);

  const rear = makeWheel(THREE, R, 0.04);
  rear.steer.position.set(0, R, REAR_Z);
  group.add(rear.steer);

  const pivot = new THREE.Group();
  pivot.position.set(PIVOT[0], PIVOT[1], PIVOT[2]);
  group.add(pivot);
  const axle = [0, R - PIVOT[1], FRONT_Z - PIVOT[2]];
  const front = makeWheel(THREE, R, 0.038);
  front.steer.position.set(axle[0], axle[1], axle[2]);
  pivot.add(front.steer);
  fender(THREE, front.steer, silver, R, 0, 0, 0.065);
  for (const x of [0.03, -0.03]) tube(THREE, pivot, silver, [x, 0.08, -0.02], [x * 0.3, axle[1], axle[2]], 0.012);
  tube(THREE, pivot, silver, [0, 0.12, -0.04], [0, 0.20, -0.10], 0.016);
  tube(THREE, pivot, silver, [0.26, 0.18, -0.12], [-0.26, 0.18, -0.12], 0.013);
  add(pivot, new THREE.CylinderGeometry(0.016, 0.016, 0.1, 6).rotateZ(Math.PI / 2), grip, 0.28, 0.18, -0.12);
  add(pivot, new THREE.CylinderGeometry(0.016, 0.016, 0.1, 6).rotateZ(Math.PI / 2), grip, -0.28, 0.18, -0.12);
  add(pivot, new THREE.SphereGeometry(0.032, 16, 10), head, 0, 0.22, 0.02);

  const basketY = 0.02, basketZ = 0.16;
  add(pivot, new THREE.BoxGeometry(0.36, 0.02, 0.24), tan, 0, basketY, basketZ);
  add(pivot, new THREE.BoxGeometry(0.36, 0.14, 0.012), tan, 0, basketY + 0.07, basketZ + 0.11);
  add(pivot, new THREE.BoxGeometry(0.36, 0.14, 0.012), tan, 0, basketY + 0.07, basketZ - 0.11);
  add(pivot, new THREE.BoxGeometry(0.012, 0.14, 0.24), tan, 0.17, basketY + 0.07, basketZ);
  add(pivot, new THREE.BoxGeometry(0.012, 0.14, 0.24), tan, -0.17, basketY + 0.07, basketZ);
  label(THREE, pivot, 'HUB', '#f4f7fb', 0, basketY + 0.08, basketZ + 0.12, 0.16, 0.06, 0);

  const eye = new THREE.Object3D();
  eye.name = 'cockpitEye';
  eye.position.set(0, 1.55, -0.05);
  body.add(eye);

  mergeStatic(THREE, body);
  const rider = pedalingRider(THREE, body, {
    jacket: 0xb4332a,
    helmet: 0x22262c,
    hip: [0, 0.97, -0.15],
    bb,
    crank: 0.17,
    lu: 0.46,
    ll: 0.45,
    gearRatio: 2.6,
    bar: [0.26, PIVOT[1] + 0.18, PIVOT[2] - 0.12],
    pivot: PIVOT,
  });


  group.userData.body = body;
  group.userData.wheels = [
    { steer: pivot, spin: front.spin, r: R },
    { steer: rear.steer, spin: rear.spin, r: R },
  ];
  underCar(group, { length: 1.7, width: 0.5, height: 1.1, wheels: group.userData.wheels });
  group.userData.materials = { paint, head, tail, rim: silver, chrome: silver, black };
  const lit = new Set(); group.traverse(o => { for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial && m !== head && m !== tail && !m.map) lit.add(m); });
  for (const m of lit) { m.emissive.copy(m.color); m.emissiveIntensity = 0; }
  group.userData.tick = (...a) => { rider.tick(...a); const n = 0.13 * (tod.cur?.night || 0); for (const m of lit) m.emissiveIntensity = n; };
  return group;
}
