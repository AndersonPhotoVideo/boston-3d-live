import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 2.45;

function fish(g, x, y, k, flip, ink) {
  g.save(); g.translate(x, y); g.scale(flip ? -k : k, k); g.fillStyle = ink;
  g.beginPath(); g.moveTo(-1, 0.02); g.bezierCurveTo(-0.6, 0.5, 0.3, 0.5, 0.75, 0.05); g.lineTo(1.2, 0.38); g.quadraticCurveTo(1.05, 0, 1.2, -0.36); g.lineTo(0.75, -0.03); g.bezierCurveTo(0.3, -0.45, -0.6, -0.42, -1, 0.02); g.fill();
  g.fillStyle = '#16181b'; g.beginPath(); g.arc(-0.62, 0.1, 0.08, 0, 7); g.fill();
  g.restore();
}

function livery(a, coat) {
  const ink = coat.stripe || '#f2efe6';
  a.top(g => {
    g.fillStyle = ink; g.beginPath(); g.moveTo(1.98, -0.565); g.lineTo(3.7, -0.60); g.lineTo(3.7, 0.60); g.lineTo(1.98, 0.565); g.quadraticCurveTo(1.88, 0, 1.98, -0.565); g.fill();
    for (const s of [1, -1]) { g.fillRect(-0.1, s * 0.30 - 0.085, 1.42, 0.17); g.fillRect(-0.1, s * 0.42 - 0.010, 1.42, 0.020); }
  });
  a.side((g, write, which) => {
    g.fillStyle = ink; g.beginPath(); g.moveTo(1.12, 0.345); g.lineTo(2.76, 0.345); g.lineTo(2.79, 0.385); g.lineTo(1.09, 0.385); g.fill(); g.fillRect(1.12, 0.318, 1.64, 0.012);
    write('MINNOW', 1.95, 0.445, 0.075, { fill: ink, weight: 'italic bold' }); fish(g, 1.09, 0.80, 0.075, false, ink);
  });
  a.rear((g, write) => { write('MY CHILD IS ON PROBATION', 0, 0.485, 0.046, { fill: ink }); write('AT AN HONOR SCHOOL', 0, 0.430, 0.040, { fill: ink }); });
}

export const brattleMinnow = {
  id: 'brattle-minnow', file: 'minnow', name: 'Brattle Minnow', kind: 'car', topKmh: 160, badge: 'MINNOW', dial: 200, plate: 'SMOL', turns: 5,
  plateStyle: { foot: 'Parallel Parking State' },
  paint: { color: 0xb0121c, metal: 0.35, flop: [0.6, 0.35, 0.4] },
  livery,
  tuning: {
    m0: 1180, L, a0: 0.42 * L, b0: 0.58 * L, hCG0: 0.48, Izz0: 1350, trackF: 1.54, trackR: 1.54, Rf: 0.318, Rr: 0.318, Iwr: 0.9,
    mu0f: 1.14, mu0r: 1.18, kLoad: 0.09, FzNom: 2950, CdA: 0.62, ClA: 0.08, Crr: 0.012, kf: 60000, kr: 64000, cbf: 3300, crf: 4300, cbr: 3300, crr: 4300,
    redline: 6800, idle: 850, shiftUpRpm: 6300, shiftDownRpm: 2500, shiftTime: 0.2,
    torqueTable: [[850, 170], [1600, 215], [2500, 245], [3400, 250], [4200, 242], [5200, 222], [6000, 190], [6800, 140]],
    gears: [3.35, 2.05, 1.45, 1.12, 0.90, 0.74], finalDrive: 4.05, clutchC: 150, clutchCap: 400, brakeMax: 9400, biasF: 0.62, driveRear: 0.3, escGain: 0.7, thrExp: 1.1, steerK: 0.54, steerGrip: 13.5,
    nose: 1.2, tail: -1.3, radius: 0.95, length: 3.92, width: 1.8, height: 1.46,
  },
  voice: voice({ hits: [1, 0.86, 0.94, 0.8], late: [0, 0.03, 0.01, 0.04], pipes: [[125, 2.4, 1.1], [265, 2.8, 1.2], [610, 2.4, 0.8]], long: 0.0024, rough: 0.2, drive: 0.62, speeds: [850, 1600, 2800, 4400, 6400], slow: 0.8, tone: 680, open: 2700, level: 0.44, pops: 1.2, whine: 620, whineBase: 140, whineLevel: 0.012 }),
  build: (THREE, o) => forge(THREE, brattleMinnow, o),
};
