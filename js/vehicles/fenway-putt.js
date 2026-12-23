// Fenway Putt — a Vespa-shaped scooter. Leg shield, floorboard, rounded tail, seated rider.
// No real badges. Frame: +Z forward, +X left, +Y up, origin on the ground.
import {
  gloss, std, add, tube, makeWheel, fender, contactShadow, label, mergeStatic, seatedRider, useThree,
} from './parts.js';

const R = 0.22;
const FRONT_Z = 0.74;
const REAR_Z = -0.54;
const PIVOT = [0, 0.92, 0.46];

export const fenwayPutt = {
  id: 'fenway-putt',
  name: 'Fenway Putt',
  kind: 'two-wheel',
  tuning: {
    mass: 165,
    wheelbase: FRONT_Z - REAR_Z,
    radius: 0.55,
    Rf: R,
    Rr: R,
    topSpeed: 50 / 3.6,
    accel: 1.15,
    taper: 1.45,
    brake: 3.4,
    coast: 0.16,
    drag: 0.032,
    steer: 0.58,
    steerFade: 0.085,
    steerRate: 3.4,
    lean: 0.34,
    leanMax: 0.36,
    leanRate: 4.2,
    grip: 0.82,
    scrub: 0.85,
    reverse: 2,
    pivot: 0.65,
    idle: 1200,
    redline: 7200,
    sound: 'moped',
    chase: 5.05,
    camHeight: 1.62,
    lookY: 0.82,
  },
  build,
};

function sideShell(THREE, points, width) {
  const sh = new THREE.Shape();
  sh.moveTo(-points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) sh.lineTo(-points[i][0], points[i][1]);
  const geo = new THREE.ExtrudeGeometry(sh, {
    depth: width, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 1, curveSegments: 6,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-width / 2, 0, 0);
  return geo;
}

function shieldGeo(THREE) {
  const sh = new THREE.Shape();
  sh.moveTo(-0.16, 0.30);
  sh.lineTo(-0.28, 0.58);
  sh.quadraticCurveTo(-0.32, 0.98, 0, 1.06);
  sh.quadraticCurveTo(0.32, 0.98, 0.28, 0.58);
  sh.lineTo(0.16, 0.30);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, {
    depth: 0.08, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 8,
  });
  geo.translate(0, 0, -0.04);
  return geo;
}

function build(THREE) {
  useThree(THREE);
  const paint = gloss(THREE, 0xf3efe4);
  const green = gloss(THREE, 0x1c6b42);
  const black = std(THREE, { color: 0x16181b, roughness: 0.55, metalness: 0.2 });
  const chrome = std(THREE, { color: 0xd5d7db, roughness: 0.22, metalness: 0.92 });
  const rubber = std(THREE, { color: 0x202226, roughness: 0.9 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9bb4c4, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45 });
  const head = new THREE.MeshStandardMaterial({ color: 0xfff6e4, emissive: 0xfff3d2, emissiveIntensity: 0.7, roughness: 0.2 });
  const tail = new THREE.MeshStandardMaterial({ color: 0x3a0808, emissive: 0xff1a08, emissiveIntensity: 1.1, roughness: 0.32 });

  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  const body = new THREE.Group();
  group.add(body);

  const shell = sideShell(THREE, [
    [0.46, 0.28], [0.48, 0.40], [0.10, 0.40], [-0.02, 0.52],
    [-0.22, 0.66], [-0.48, 0.70],     [-0.72, 0.56], [-0.80, 0.50],
    [-0.52, 0.52], [-0.12, 0.48], [0.16, 0.34], [0.46, 0.28],
  ], 0.50);
  add(body, shell, paint, 0, 0, 0);
  add(body, shieldGeo(THREE), paint, 0, 0, 0.40);
  add(body, new THREE.BoxGeometry(0.36, 0.02, 0.42), rubber, 0, 0.40, 0.22);
  add(body, new THREE.BoxGeometry(0.30, 0.07, 0.52), black, 0, 0.76, -0.28);
  add(body, new THREE.BoxGeometry(0.22, 0.05, 0.16), green, 0, 0.80, -0.08);
  add(body, new THREE.BoxGeometry(0.34, 0.16, 0.22), paint, 0.02, 0.36, -0.22);
  tube(THREE, body, chrome, [-0.20, 0.20, -0.05], [-0.20, 0.18, -0.78], 0.018, 7);
  add(body, new THREE.BoxGeometry(0.16, 0.05, 0.04), tail, 0, 0.58, -0.80);
  add(body, new THREE.BoxGeometry(0.18, 0.10, 0.02), chrome, 0, 0.72, 0.57);
  label(THREE, body, 'PUTT', '#1c6b42', 0, 0.78, 0.45, 0.16, 0.055, 0);
  label(THREE, body, 'PUTT', '#1c6b42', 0.27, 0.62, 0.05, 0.16, 0.05, Math.PI / 2);

  fender(THREE, body, paint, R, R, REAR_Z, 0.16);

  const rear = makeWheel(THREE, R, 0.07);
  rear.steer.position.set(0, R, REAR_Z);
  group.add(rear.steer);

  const pivot = new THREE.Group();
  pivot.position.set(PIVOT[0], PIVOT[1], PIVOT[2]);
  group.add(pivot);
  const axle = [0, R - PIVOT[1], FRONT_Z - PIVOT[2]];
  const front = makeWheel(THREE, R, 0.065);
  front.steer.position.set(axle[0], axle[1], axle[2]);
  pivot.add(front.steer);
  fender(THREE, front.steer, paint, R, 0, 0, 0.14);
  tube(THREE, pivot, chrome, [0, 0.02, 0.02], axle, 0.02, 6);
  tube(THREE, pivot, chrome, [0.22, 0.10, -0.02], [-0.22, 0.10, -0.02], 0.014, 6);
  add(pivot, new THREE.CylinderGeometry(0.016, 0.016, 0.09, 6).rotateZ(Math.PI / 2), black, 0.26, 0.10, -0.02);
  add(pivot, new THREE.CylinderGeometry(0.016, 0.016, 0.09, 6).rotateZ(Math.PI / 2), black, -0.26, 0.10, -0.02);
  const lamp = add(pivot, new THREE.SphereGeometry(0.055, 12, 10), head, 0, -0.06, 0.1);
  lamp.scale.z = 0.7;
  const screen = add(pivot, new THREE.BoxGeometry(0.32, 0.22, 0.012), glass, 0, 0.16, 0.04);
  screen.rotation.x = -0.35;

  const barY = PIVOT[1] + 0.10;
  const barZ = PIVOT[2] - 0.02;
  seatedRider(THREE, body, {
    jacket: 0x1e4d34,
    hip: [0, 0.82, -0.22],
    barL: [0.22, barY, barZ],
    barR: [-0.22, barY, barZ],
    kneeL: [0.10, 0.58, 0.12],
    kneeR: [-0.10, 0.58, 0.12],
    footL: [0.10, 0.44, 0.30],
    footR: [-0.10, 0.44, 0.30],
  });

  const eye = new THREE.Object3D();
  eye.name = 'cockpitEye';
  eye.position.set(0, 1.35, -0.15);
  body.add(eye);

  mergeStatic(THREE, body);
  contactShadow(THREE, group, 0.9, 2.05);

  const spot = new THREE.SpotLight(0xfff1d0, 12, 14, 0.5, 0.5, 1.2);
  spot.position.set(0, -0.02, 0.2);
  spot.target.position.set(0, -0.4, 6);
  spot.castShadow = false;
  pivot.add(spot, spot.target);

  group.userData.body = body;
  group.userData.wheels = [
    { steer: pivot, spin: front.spin, r: R },
    { steer: rear.steer, spin: rear.spin, r: R },
  ];
  group.userData.materials = { paint, head, tail, glass, rim: chrome, chrome, black, green };
  group.userData.lights = [spot];
  return group;
}
