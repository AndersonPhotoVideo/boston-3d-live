// Comm Ave Coupe — pony-car look-alike. The body is Mint's CC0 "Low Poly Muscle Car"
// (see assets/vehicles/CREDITS.md): long hood, short deck, fastback, hood scoop,
// racing stripes. Baked wheels are gone; dark wheels sit in the arches, and the
// tail lamps are three bars a side. No pony badge.
// Feel: rear-wheel drive, strong straight-line pull, the tail steps out under power. About 250 km/h.
import { loadBody, mountBody } from './glb-body.js';

const modelUrl = new URL('../../assets/vehicles/comm-coupe.glb', import.meta.url).href;
const gltf = await loadBody(modelUrl);

// Source mesh is about 1.89 m long and chunky. Uniform scale keeps round arches.
// The wheelbase is the arch spacing of that mesh, not a stretched 2.72 m.
const L = 1.881, front = 0.53;
const a = (1 - front) * L, b = front * L;

export const commCoupe = {
  id: 'comm-coupe',
  name: 'Comm Ave Coupe',
  kind: 'car',
  topKmh: 250,
  tuning: {
    m0: 1720, L, a0: a, b0: b, hCG0: 0.45, Izz0: 2600,
    trackF: 1.419, trackR: 1.386, Rf: 0.314, Rr: 0.322,
    mu0f: 1.18, mu0r: 1.06, kLoad: 0.16,
    CdA: 0.52, ClA: 0.08, Crr: 0.013,
    redline: 7400, idle: 850, shiftUpRpm: 7000,
    torqueTable: [
      [850, 340], [1500, 500], [2500, 570], [3500, 590], [4500, 570],
      [5500, 530], [6400, 470], [7000, 410], [7400, 350],
    ],
    gears: [3.15, 2.02, 1.44, 1.12, 0.92, 0.76],
    finalDrive: 3.55,
    brakeMax: 16500, biasF: 0.55,
    lsdK: 1100, lsdMaxNm: 420,
    driveRear: 1,
    escGain: 0.38,
  },
  build(THREE) {
    const bars = [];
    // Just proud of the tail face (the mesh ends near z = -0.95) and inboard of the quarters.
    for (const x of [0.36, -0.36]) {
      for (const y of [-0.015, 0.035, 0.085]) {
        bars.push({ x, y, z: -0.975, w: 0.16, h: 0.022, d: 0.018 });
      }
    }
    return mountBody(THREE, gltf, {
      paint: 0xc41418, rim: 0x4c5158,
      scale: 1.65, ground: -0.440, zShift: -0.007,
      axles: [
        { x: 0.43, y: -0.250, z: 0.54, r: 0.19, width: 0.24, spokes: 5 },
        { x: 0.42, y: -0.245, z: -0.60, r: 0.195, width: 0.25, spokes: 5 },
      ],
      bars,
      lamps: [[0.40, -0.02, 0.88], [-0.40, -0.02, 0.88]],
      plate: { text: 'COMM', y: -0.12, nose: 0.92, tail: -0.94 },
      shadow: [3.3, 2.0],
      eye: [-0.18, 0.06, -0.08],
      hood: [0, -0.04, 0.62],
    });
  },
};
