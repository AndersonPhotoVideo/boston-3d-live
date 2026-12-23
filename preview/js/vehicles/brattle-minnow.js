// Brattle Minnow — a compact hatch in the shape of a modern Mini.
// The shell is Kenney's CC0 sports hatch (see assets/vehicles/CREDITS.md).
// Red panels, a pale roof, and round lamps. No badges or brand marks.
import { assembleCar } from './kit.js';

const modelUrl = new URL('../../assets/vehicles/minnow/model.glb', import.meta.url).href;

const tuning = {
  topKmh: 200,
  length: 3.82,
  width: 1.74,
  height: 1.47,
  feel: 'peppy, grippy, go-kart',
  m0: 1230,
  L: 2.172,
  a0: 0.847,
  b0: 1.325,
  trackF: 0.804,
  trackR: 0.804,
  hCG0: 0.46,
  Izz0: 1100,
  Iwr: 0.8,
  kf: 125000,
  kr: 135000,
  mu0f: 1.22,
  mu0r: 1.28,
  FzNom: 3000,
  kLoad: 0.08,
  Rf: 0.402,
  Rr: 0.402,
  Crr: 0.012,
  CdA: 0.40,
  ClA: 0.08,
  redline: 6800,
  idle: 850,
  shiftUpRpm: 6300,
  shiftDownRpm: 2500,
  torqueTable: [
    [850, 150], [1600, 185], [2500, 205], [3400, 210], [4200, 200], [5200, 185], [6000, 160], [6800, 125],
  ],
  gears: [3.35, 2.05, 1.45, 1.12, 0.90, 0.74],
  finalDrive: 4.05,
  clutchC: 150,
  clutchCap: 340,
  brakeMax: 9000,
  biasF: 0.64,
  drive: 'fwd',
  steerK: 0.50,
  steerFade: 0.034,
  steerIn: 8.2,
  steerOut: 10,
  steerGrip: 14.5,
  steerQuad: 0.0016,
  rollF: 0.55,
  suspRate: 18,
  poseGain: 0.72,
  radius: 1.05,
  nose: 1.35,
  tail: -1.55,
  midR: 0.9,
};

function dress(THREE, body, box, M) {
  const w = box.max.x - box.min.x, len = box.max.z - box.min.z;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.045, len * 0.38), M.roof);
  roof.position.set(0, box.max.y + 0.01, (box.min.z + box.max.z) * 0.5 - len * 0.06);
  roof.castShadow = true;
  body.add(roof);
  for (const x of [w * 0.28, -w * 0.28]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12).scale(1, 1, 0.42), M.head);
    lamp.position.set(x, box.max.y * 0.46, box.max.z + 0.01);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.014, 6, 18), M.chrome);
    ring.position.set(x, lamp.position.y, box.max.z + 0.04);
    body.add(lamp, ring);
  }
  for (const x of [w * 0.32, -w * 0.32]) {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.16, 0.07, 0.03), M.tail);
    tail.position.set(x, box.max.y * 0.38, box.min.z - 0.01);
    body.add(tail);
  }
}

async function build(THREE) {
  // Native hatch is 2.85 m long. 3.82 / 2.85 is the Mini's length, wheels still round.
  return assembleCar(THREE, modelUrl, tuning.a0, 3.82 / 2.85, dress);
}

export const brattleMinnow = {
  id: 'brattle-minnow',
  name: 'Brattle Minnow',
  kind: 'car',
  build,
  tuning,
};
