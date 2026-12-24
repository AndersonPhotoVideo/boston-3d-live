import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 2.66;

export const trustfund = {
  id: 'trustfund', name: 'Trustfund Tachyon', kind: 'car', topKmh: 390, badge: 'TACHYON', dial: 400, plate: 'DADS $', turns: 4,
  paint: { color: 0xf0560a, metal: 1, flop: [0.62, 0.3, 0.25] },
  tuning: {
    m0: 1340, L, a0: 0.585 * L, b0: 0.415 * L, hCG0: 0.36, Izz0: 1750, trackF: 1.66, trackR: 1.64, Rf: 0.345, Rr: 0.362,
    mu0f: 1.62, mu0r: 1.72, kLoad: 0.11, CdA: 0.62, ClA: 2.3, clF: 0.4, clR: 0.6,
    redline: 9500, idle: 1100, shiftUpRpm: 9250, shiftTime: 0.09,
    torqueTable: [[1100, 520], [2500, 780], [4000, 980], [5500, 1080], [7000, 1120], [8200, 1080], [9000, 990], [9500, 700]],
    gears: [3.1, 2.12, 1.6, 1.28, 1.05, 0.88, 0.74], finalDrive: 3.75, brakeMax: 21000, biasF: 0.56, driveRear: 0.72, thrExp: 1.5, escGain: 0.8, steerK: 0.5, steerGrip: 15,
    nose: 1.5, tail: -1.3, radius: 1.0, length: 4.65, width: 2.02, height: 1.16,
  },
  voice: voice({ hits: [1, 0.86, 0.95, 0.88, 1, 0.84, 0.97, 0.87, 0.94, 0.9, 1, 0.85], late: [0, 0.05, 0, 0.05, 0, 0.05, 0, 0.05, 0, 0.05, 0, 0.05], pipes: [[190, 2.4, 0.8], [410, 3, 1.2], [880, 3, 1.1], [1700, 2.6, 0.7]], long: 0.0012, rough: 0.1, drive: 0.7, speeds: [1100, 2100, 3700, 5800, 8300], tone: 1000, open: 5200, level: 0.4, pops: 0.8, whine: 3400, whineBase: 500, whineLevel: 0.012 }),
  build: (THREE, o) => forge(THREE, trustfund, o),
};
