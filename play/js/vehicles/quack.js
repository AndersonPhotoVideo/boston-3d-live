import { forge } from './forge.js';
import { voice } from './voice.js';
import { floater } from './terrain.js';

const L = 4.1;

function livery(a) {
  const navy = '#0d3b52', red = '#c8281c', cream = '#fff3cf';
  a.side((g, write) => {
    g.fillStyle = navy; g.beginPath(); g.moveTo(-0.2, 0.3); g.lineTo(8.3, 0.3); g.lineTo(8.3, 0.80);
    for (let i = 0; i <= 34; i++) { const s = 8.3 - i * 0.25; g.lineTo(s, 0.80 + (i % 2 ? 0.085 : 0)); }
    g.closePath(); g.fill();
    g.fillStyle = cream; g.beginPath(); for (let i = 0; i <= 34; i++) { const s = 8.3 - i * 0.25; g.lineTo(s, 0.835 + (i % 2 ? 0.085 : 0)); } for (let i = 34; i >= 0; i--) { const s = 8.3 - i * 0.25; g.lineTo(s, 0.80 + (i % 2 ? 0.085 : 0)); } g.fill();
    write('QUACK ATTACK', 3.68, 1.16, 0.27, { fill: red, weight: 'italic bold', stroke: cream, line: 0.05, sx: 0.8 });
    write('LAND + SEA + LAWSUITS', 6.95, 1.285, 0.082, { fill: navy, sx: 0.72 });
  });
  a.rear((g, write) => {
    g.fillStyle = navy; g.fillRect(-1.4, 0.3, 2.8, 0.5);
    write('QUACK ATTACK', 0, 1.30, 0.17, { fill: red, weight: 'italic bold', stroke: cream, line: 0.035 });
    write('IF YOU CAN READ THIS, WE ARE SINKING', 0, 1.13, 0.062, { fill: navy });
  });
  a.front(g => { g.fillStyle = navy; g.fillRect(-1.4, 0.3, 2.8, 0.5); });
}

export const quack = {
  id: 'quack', name: 'Quack Attack Duck Boat', kind: 'car', topKmh: 78, badge: 'QUACK', dial: 90, plate: 'QUACK', turns: 8, floats: true,
  plateStyle: { ink: '#0d5a78', foot: 'Bird Is The Word' },
  paint: { color: 0xf2b10c, metal: 0, flop: [0.75, 0.6, 0.35] },
  livery,
  tuning: {
    m0: 5200, L, a0: 0.5 * L, b0: 0.5 * L, hCG0: 0.82, Izz0: 22000, trackF: 1.98, trackR: 1.98, Rf: 0.54, Rr: 0.54,
    mu0f: 0.86, mu0r: 0.84, kLoad: 0.10, FzNom: 13000, CdA: 24, ClA: 0, kf: 90000, kr: 90000, cbf: 7000, crf: 8000, cbr: 7000, crr: 8000,
    redline: 3400, idle: 520, shiftUpRpm: 3000, shiftDownRpm: 1200, shiftTime: 0.5, Iwr: 30,
    torqueTable: [[520, 1500], [1000, 2100], [1700, 2300], [2400, 2150], [3000, 1700], [3400, 900]],
    gears: [4.4, 2.5, 1.55, 1.0], finalDrive: 6.4, brakeMax: 34000, biasF: 0.58, driveRear: 0.5, escGain: 0.9, thrExp: 1.0, steerK: 0.62, steerGrip: 7, steerIn: 2.2, steerOut: 3.2, poseGain: 2.6, suspRate: 4.5,
    nose: 2.8, tail: -2.8, radius: 1.16, length: 8.1, width: 2.5, height: 3.0,
  },
  voice: voice({ hits: [1, 0.75, 0.9, 0.7], late: [0, 0.08, 0.02, 0.1], pipes: [[46, 2.6, 1.6], [98, 2.6, 1.3], [210, 2.4, 0.8]], long: 0.008, rough: 0.5, drive: 0.6, speeds: [420, 700, 1200, 1900, 2800], slow: 0.8, tone: 360, open: 1100, level: 0.6, pops: 0.5, knock: 0.6 }),
  live: ctx => floater(ctx, { draft: 0.98, top: 11 }),
  build: (THREE, o) => forge(THREE, quack, o),
};
