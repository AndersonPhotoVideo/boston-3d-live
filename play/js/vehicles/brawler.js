import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 2.80;

function stripes(a, coat) {
  const ink = coat.stripe || '#f4f0e4';
  a.top(g => { g.fillStyle = ink; for (const k of [1, -1]) { g.fillRect(-0.3, k * 0.215 - 0.125, 5.6, 0.25); g.fillRect(-0.3, k * 0.375 - 0.012, 5.6, 0.024); } });
  a.ends(g => { g.fillStyle = ink; for (const k of [1, -1]) { g.fillRect(k * 0.215 - 0.125, 0, 0.25, 1.4); g.fillRect(k * 0.375 - 0.012, 0, 0.024, 1.4); } });
  a.side((g, write) => {
    g.fillStyle = ink; g.beginPath(); g.moveTo(1.36, 0.385); g.lineTo(3.30, 0.385); g.lineTo(3.24, 0.325); g.lineTo(1.36, 0.325); g.fill();
    g.fillRect(1.36, 0.405, 1.96, 0.012);
    write('454 WICKED', 2.30, 0.355, 0.052, { fill: '#1a1022', weight: 'italic bold' });
  });
}

export const brawler = {
  id: 'brawler', name: 'Revere Brawler 454', kind: 'car', topKmh: 215, badge: 'BRAWLER', dial: 260, plate: 'NO MPG', turns: 7,
  plateStyle: { foot: 'Premium Unleaded State' },
  paint: { color: 0x3a0f78, metal: 0.7, flop: [0.5, 0.4, 0.75] },
  livery: stripes,
  tuning: {
    m0: 1760, L, a0: 0.45 * L, b0: 0.55 * L, hCG0: 0.52, Izz0: 2900, trackF: 1.55, trackR: 1.56, Rf: 0.338, Rr: 0.352,
    mu0f: 1.02, mu0r: 0.92, kLoad: 0.15, CdA: 0.86, ClA: -0.1, Crr: 0.015, kf: 42000, kr: 46000, cbf: 2500, crf: 3400, cbr: 2700, crr: 3700,
    redline: 6200, idle: 720, shiftUpRpm: 5800, shiftDownRpm: 2300, shiftTime: 0.32, Iwr: 2.2,
    torqueTable: [[720, 520], [1500, 690], [2400, 800], [3200, 830], [4000, 800], [4800, 720], [5600, 590], [6200, 380]],
    gears: [2.95, 1.9, 1.36, 1.0], finalDrive: 3.55, brakeMax: 11500, biasF: 0.62, driveRear: 1, escGain: 0.4, thrExp: 1.25, lsdK: 1300, lsdMaxNm: 700, steerK: 0.56, steerGrip: 11,
    nose: 1.6, tail: -1.35, radius: 1.0, length: 4.95, width: 1.96, height: 1.36,
  },
  voice: voice({ hits: [1, 0.55, 0.95, 0.9, 0.5, 1, 0.6, 0.85], late: [0, 0.2, 0, 0.02, 0.2, 0, 0.18, 0.02], pipes: [[52, 2.4, 1.35], [104, 2.8, 1.45], [190, 3, 1.1], [360, 2, 0.8], [760, 1.5, 0.45]], long: 0.0052, rough: 0.5, drive: 0.72, speeds: [600, 1100, 1900, 3100, 4800], slow: 0.82, tone: 560, open: 2100, level: 0.62, pops: 1.1 }),
  build: (THREE, o) => forge(THREE, brawler, o),
};
