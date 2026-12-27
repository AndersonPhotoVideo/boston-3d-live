import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 1.46;

function livery(a) {
  a.side((g, write) => { write('SWAN DIVE GT', 1.28, 0.665, 0.105, { fill: '#c2186b', weight: 'italic bold', sx: 0.9 }); });
  a.rear((g, write) => write('HISS OFF', 0, 0.40, 0.07, { fill: '#c2186b', weight: 'italic bold' }));
}

export const swandive = {
  id: 'swandive', name: 'Swan Dive GT', kind: 'car', topKmh: 158, badge: 'SWAN', dial: 160, plate: 'HISS OFF', turns: 2, secret: true,
  plateStyle: { ink: '#c2186b', foot: 'Mates For Life' },
  paint: { color: 0xf4f5f4, metal: 0, flop: [0.8, 0.82, 0.95] },
  livery,
  tuning: {
    m0: 380, L, a0: 0.5 * L, b0: 0.5 * L, hCG0: 0.32, Izz0: 160, trackF: 1.22, trackR: 1.24, Rf: 0.235, Rr: 0.235,
    mu0f: 1.34, mu0r: 1.22, kLoad: 0.05, FzNom: 950, CdA: 0.56, ClA: 0.1, kf: 42000, kr: 42000, cbf: 1500, crf: 1700, cbr: 1500, crr: 1700, Iwr: 0.35,
    redline: 11800, idle: 1700, shiftUpRpm: 11200, shiftTime: 0.09,
    torqueTable: [[1700, 90], [4000, 116], [7000, 140], [9500, 156], [11000, 152], [11800, 110]], Ieng: 0.06,
    gears: [2.9, 2.0, 1.5, 1.2, 1.0], finalDrive: 4.6, brakeMax: 5200, biasF: 0.56, driveRear: 1, escGain: 0.35, thrExp: 1.0, steerK: 0.62, steerGrip: 13, poseGain: 1.2,
    nose: 1.3, tail: -1.4, radius: 0.72, length: 2.75, width: 1.45, height: 1.6,
  },
  voice: voice({ hits: [1, 0.96], late: [0, 0.03], pipes: [[260, 3, 1.2], [610, 3, 1.1], [1500, 2, 0.5]], long: 0.0016, rough: 0.22, drive: 0.9, speeds: [1700, 3600, 6000, 8600, 11200], slow: 0.8, tone: 800, open: 3400, level: 0.42, pops: 0.8, knock: 0.2 }),
  build: (THREE, o) => forge(THREE, swandive, o),
};
