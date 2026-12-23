// Pike Rally — rally-hatch look-alike. The body is Mint's CC0 "Low Poly Rally Car"
// (see assets/vehicles/CREDITS.md), recolored rally blue, with the baked wheels
// removed and gold wheels hung in the arches. Roof scoop, flared arches and the
// rear wing come from that mesh. No star badge.
// Feel: all-wheel drive, hard launch, high grip, a slide you can catch. About 250 km/h.
import { loadBody, mountBody } from './glb-body.js';

const modelUrl = new URL('../../assets/vehicles/pike-rally.glb', import.meta.url).href;
const gltf = await loadBody(modelUrl);

// Source mesh is about 1.89 m long. Uniform scale keeps the arches round.
// Roof lands near 1.50 m; the wheelbase below is where those arches actually are.
const L = 2.00, front = 0.58;
const a = (1 - front) * L, b = front * L;

export const pikeRally = {
  id: 'pike-rally',
  name: 'Pike Rally',
  kind: 'car',
  topKmh: 250,
  tuning: {
    m0: 1485, L, a0: a, b0: b, hCG0: 0.48, Izz0: 2100,
    trackF: 1.31, trackR: 1.31, Rf: 0.319, Rr: 0.302,
    mu0f: 1.28, mu0r: 1.22, kLoad: 0.12,
    CdA: 0.40, ClA: 0.28, Crr: 0.012,
    redline: 6800, idle: 900, shiftUpRpm: 6400,
    torqueTable: [
      [900, 190], [1600, 320], [2300, 410], [3200, 440], [4200, 445],
      [5200, 430], [6000, 380], [6500, 330], [6800, 290],
    ],
    gears: [3.54, 2.21, 1.60, 1.23, 0.97, 0.80],
    finalDrive: 3.70,
    brakeMax: 15000, biasF: 0.60,
    lsdK: 700, lsdMaxNm: 380,
    driveRear: 0.50,
    escGain: 0.72,
  },
  build(THREE) {
    return mountBody(THREE, gltf, {
      paint: 0x0e5fce, rim: 0xc6a04a,
      scale: 1.724, ground: -0.440, zShift: 0.012,
      axles: [
        { x: 0.38, y: -0.255, z: 0.48, r: 0.185, width: 0.22, spokes: 8 },
        { x: 0.38, y: -0.265, z: -0.68, r: 0.175, width: 0.23, spokes: 8 },
      ],
      bars: [
        { x: 0.40, y: -0.02, z: -0.88, w: 0.07, h: 0.10, d: 0.015 },
        { x: -0.40, y: -0.02, z: -0.88, w: 0.07, h: 0.10, d: 0.015 },
      ],
      lamps: [[0.32, -0.04, 0.90], [-0.32, -0.04, 0.90]],
      plate: { text: 'PIKE', y: -0.10, nose: 0.94, tail: -0.92 },
      shadow: [3.4, 1.9],
      eye: [-0.20, 0.10, 0.02],
      hood: [0, 0.00, 0.55],
    });
  },
};
