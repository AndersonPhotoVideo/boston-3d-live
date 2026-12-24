import { forge } from './forge.js';
import { voice } from './voice.js';
import { climber } from './terrain.js';

const L = 3.34;

function flame(g, lift) {
  g.beginPath(); g.moveTo(-0.2, 1.10);
  g.lineTo(-0.2, 1.90); g.bezierCurveTo(0.5, 1.98, 1.0, 1.92, 2.05, 1.88); g.bezierCurveTo(1.6, 1.82, 1.5, 1.76, 1.55, 1.71);
  g.bezierCurveTo(1.9, 1.78, 2.4, 1.76, 3.25, 1.64); g.bezierCurveTo(2.6, 1.66, 2.1, 1.62, 2.05, 1.55); g.bezierCurveTo(2.4, 1.58, 2.7, 1.52, 3.0, 1.42);
  g.bezierCurveTo(2.5, 1.46, 2.0, 1.44, 1.85, 1.36); g.bezierCurveTo(2.0, 1.34, 2.2, 1.30, 2.35, 1.22); g.bezierCurveTo(1.6, 1.26, 0.8, 1.2, -0.2, 1.10); g.closePath();
}

function livery(a, coat) {
  const hot = coat.flame || ['#fff06a', '#ff9a1a', '#ff3d0a'];
  a.side((g, write) => {
    const p = g.createLinearGradient(0, 0, 3.2, 0); p.addColorStop(0, hot[0]); p.addColorStop(0.45, hot[1]); p.addColorStop(1, hot[2]);
    flame(g); g.fillStyle = p; g.fill(); g.lineWidth = 0.018; g.strokeStyle = '#fffbe8'; g.stroke();
    write('COMPENSATOR', 4.46, 1.85, 0.135, { fill: '#fffbe8', weight: 'italic bold', sx: 1.05, stroke: '#0a0f1c', line: 0.028 });
    write('0% DOWN  84 MONTHS', 2.62, 1.30, 0.052, { fill: '#fffbe8' });
  });
  a.top(g => {
    for (const k of [1, -1]) {
      const p = g.createLinearGradient(0, 0, 1.6, 0); p.addColorStop(0, hot[0]); p.addColorStop(0.5, hot[1]); p.addColorStop(1, hot[2]); g.fillStyle = p; g.strokeStyle = '#fffbe8'; g.lineWidth = 0.016;
      g.beginPath(); g.moveTo(-0.2, k * 1.1); g.lineTo(-0.2, 0); g.lineTo(0.28, 0); g.bezierCurveTo(0.35, k * 0.1, 0.5, k * 0.16, 0.95, k * 0.18); g.bezierCurveTo(0.6, k * 0.24, 0.55, k * 0.3, 0.7, k * 0.36);
      g.bezierCurveTo(0.95, k * 0.4, 1.2, k * 0.42, 1.6, k * 0.44); g.bezierCurveTo(1.2, k * 0.52, 0.85, k * 0.54, 0.9, k * 0.62); g.bezierCurveTo(1.1, k * 0.68, 1.3, k * 0.72, 1.55, k * 0.74); g.bezierCurveTo(1.1, k * 0.84, 0.9, k * 0.9, 0.9, k * 1.1); g.closePath(); g.fill(); g.stroke();
    }
  });
  a.front(g => { const p = g.createLinearGradient(0, 1.1, 0, 1.95); p.addColorStop(0, hot[1]); p.addColorStop(0.5, hot[0]); g.fillStyle = p; g.fillRect(-1.2, 1, 2.4, 1.2); });
  a.rear((g, write) => {
    write('COMPENSATOR', 0, 1.76, 0.17, { fill: '#fffbe8', weight: 'italic bold', stroke: '#0a0f1c', line: 0.03, sx: 1.1 });
    write('HONK IF PARTS FALL OFF', 0, 1.42, 0.062, { fill: '#ffb21f' });
  });
}

export const compensator = {
  id: 'compensator', name: 'The Compensator 9000', kind: 'car', topKmh: 165, badge: 'BIGGER', dial: 180, plate: 'SRY BUD', turns: 7, climbs: true,
  plateStyle: { ink: '#1b5a34', foot: 'Takes Up Two Spaces' },
  paint: { color: 0x0d3fae, metal: 1, flop: [0.4, 0.5, 0.85] },
  livery,
  tuning: {
    m0: 3100, L, a0: 0.48 * L, b0: 0.52 * L, hCG0: 0.78, Izz0: 5600, trackF: 2.06, trackR: 2.06, Rf: 0.76, Rr: 0.76,
    mu0f: 1.02, mu0r: 1.0, kLoad: 0.12, FzNom: 7600, CdA: 4.7, ClA: 0, kf: 52000, kr: 54000, cbf: 4200, crf: 4600, cbr: 4400, crr: 4800,
    redline: 5200, idle: 620, shiftUpRpm: 4800, shiftDownRpm: 1900, shiftTime: 0.34, Iwr: 24,
    torqueTable: [[620, 1300], [1400, 1750], [2200, 1950], [3000, 1950], [3800, 1780], [4600, 1450], [5200, 900]],
    gears: [3.6, 2.1, 1.4, 1.0], finalDrive: 5.9, brakeMax: 24000, biasF: 0.58, driveRear: 0.55, escGain: 0.7, thrExp: 1.1, steerK: 0.6, steerGrip: 9.5, poseGain: 3.0, suspRate: 5.5,
    nose: 1.75, tail: -1.75, radius: 1.12, length: 5.95, width: 2.58, height: 2.75,
  },
  voice: voice({ hits: [1, 0.6, 0.9, 0.95, 0.55, 1, 0.65, 0.8], late: [0, 0.16, 0, 0.03, 0.16, 0, 0.14, 0.02], pipes: [[40, 2.2, 1.6], [82, 2.8, 1.5], [150, 3, 1.0], [300, 2, 0.6]], long: 0.0066, rough: 0.55, drive: 0.8, speeds: [500, 950, 1600, 2600, 4000], slow: 0.7, tone: 430, open: 1500, level: 0.7, pops: 0.6, whine: 1500, whineBase: 260, whineLevel: 0.05 }),
  live: ({ group, wheels }) => ({ tick: climber({ group, wheels, tuning: compensator.tuning }) }),
  build: (THREE, o) => forge(THREE, compensator, o),
};
