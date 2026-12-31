import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 2.88;

function live({ materials: M }) {
  M.led.emissiveIntensity = 2.2; M.ember.emissiveIntensity = 0.5;
  let heat = 0;
  return {
    tick(dt, car) {
      const pull = car ? Math.min(1, Math.max(0, (car.throttle ?? 0) * 0.7 + (car.rpm ?? 0) / 24000)) : 0;
      heat += (pull - heat) * Math.min(1, dt * 3);
      M.led.emissiveIntensity = 1.4 + 0.35 * Math.min(5, M.head.emissiveIntensity);
      M.ember.emissiveIntensity = 0.35 + 2.6 * heat * heat;
    },
  };
}

export const bananaSplit = {
  id: 'banana-split', name: 'NB-X Banana Split', kind: 'car', topKmh: 430, badge: 'NB-X', dial: 480, plate: 'PEEL OUT', turns: 3.4,
  plateStyle: { foot: 'Slip Happens' },
  paint: { color: 0xe8a60a, metal: 0.9, flop: [0.78, 0.5, 0.22] },
  glows: { led: 0xff8a1c, ember: 0xff5a10 },
  tuning: {
    m0: 1180, L, a0: 0.575 * L, b0: 0.425 * L, hCG0: 0.31, Izz0: 1680, trackF: 1.69, trackR: 1.70, Rf: 0.362, Rr: 0.362,
    mu0f: 2.25, mu0r: 2.3, kLoad: 0.09, CdA: 0.48, ClA: 3.0, clF: 0.42, clR: 0.58,
    redline: 10800, idle: 1200, shiftUpRpm: 10500, shiftTime: 0.055,
    torqueTable: [[1200, 700], [2500, 1020], [4000, 1230], [5500, 1340], [7000, 1390], [8500, 1360], [9800, 1250], [10800, 900]],
    gears: [3.2, 2.2, 1.66, 1.31, 1.06, 0.88, 0.72], finalDrive: 3.5, brakeMax: 25500, biasF: 0.56, driveRear: 0.72, thrExp: 1.15, escGain: 0.9, steerK: 0.78, steerFade: 0.026, steerQuad: 0.0012, steerGrip: 27,
    nose: 1.5, tail: -1.5, radius: 1.05, length: 4.75, width: 2.14, height: 1.14,
  },
  frame: { dist: 7.2, height: 1.95, look: 4.5, lookY: 0.55, side: 0.2 },
  voice: voice({ hits: [1, 0.9, 0.96, 0.88, 1, 0.86, 0.97, 0.9, 0.95, 0.88], late: [0, 0.03, 0, 0.03, 0, 0.03, 0, 0.03, 0, 0.03], pipes: [[230, 2.6, 0.7], [520, 3.2, 1.2], [1100, 3, 1.2], [2100, 2.6, 0.8]], long: 0.001, rough: 0.08, drive: 0.75, speeds: [1200, 2300, 3900, 6100, 8900], tone: 1150, open: 5800, level: 0.4, pops: 0.9, whine: 3900, whineBase: 600, whineLevel: 0.012 }),
  live,
  build: (THREE, o) => forge(THREE, bananaSplit, o),
};
