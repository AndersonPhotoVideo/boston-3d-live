import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 2.69;

function livery(a) {
  a.rear((g, write) => { write('COMMONWEALTH', 0, 0.640, 0.052, { fill: '#d9dce0' }); write('grand touring to brunch', 0, 0.360, 0.034, { fill: '#aeb4ba' }); });
  a.side((g, write) => { write('GT-B', 1.60, 0.735, 0.040, { fill: '#d9dce0', weight: 'italic bold' }); });
}

export const commCoupe = {
  id: 'comm-coupe', file: 'coupe', name: 'Comm Ave Coupe', kind: 'car', topKmh: 250, badge: 'COMM AVE', dial: 320, plate: 'OLD MNY', turns: 5.5,
  plateStyle: { foot: 'Inherited Parking State' },
  paint: { color: 0x0a3b26, metal: 0.65, flop: [0.45, 0.7, 0.5] },
  livery,
  tuning: {
    m0: 1690, L, a0: 0.48 * L, b0: 0.52 * L, hCG0: 0.44, Izz0: 2700, trackF: 1.58, trackR: 1.60, Rf: 0.335, Rr: 0.345, Iwr: 1.5,
    mu0f: 1.24, mu0r: 1.22, kLoad: 0.1, FzNom: 4100, CdA: 0.66, ClA: 0.35, Crr: 0.012, kf: 64000, kr: 66000, cbf: 4200, crf: 5400, cbr: 4300, crr: 5600,
    redline: 7400, idle: 780, shiftUpRpm: 6900, shiftDownRpm: 2500, shiftTime: 0.12,
    torqueTable: [[780, 360], [1600, 500], [2600, 590], [3600, 630], [4600, 640], [5600, 610], [6500, 540], [7400, 420]],
    gears: [3.10, 2.02, 1.46, 1.12, 0.90, 0.74], finalDrive: 3.55, brakeMax: 17500, biasF: 0.57, driveRear: 1, lsdK: 1200, lsdMaxNm: 600, escGain: 0.65, thrExp: 1.2, steerK: 0.52, steerGrip: 14.5,
    nose: 1.45, tail: -1.4, radius: 0.98, length: 4.56, width: 1.92, height: 1.27,
  },
  voice: voice({ hits: [1, 0.88, 0.94, 0.9, 0.98, 0.86, 0.95, 0.9], late: [0, 0.03, 0.01, 0.04, 0, 0.03, 0.02, 0.03], pipes: [[74, 2.6, 1.15], [150, 3, 1.3], [310, 2.8, 1.05], [690, 2, 0.65]], long: 0.0042, rough: 0.24, drive: 0.6, speeds: [780, 1600, 2900, 4600, 6900], slow: 0.8, tone: 620, open: 2900, level: 0.52, pops: 1.4 }),
  build: (THREE, o) => forge(THREE, commCoupe, o),
};
