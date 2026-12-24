import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 3.0;

function livery(a) {
  const cream = '#fff4dc', rose = '#c21f55', choc = '#5a2a14';
  a.side((g, write) => {
    g.fillStyle = cream; g.fillRect(-0.2, 0.2, 6, 0.80);
    g.fillStyle = rose; g.beginPath(); g.moveTo(-0.2, 1.0); for (let s = -0.2; s < 5.8; s += 0.02) g.lineTo(s, 0.955 - 0.06 * Math.abs(Math.sin(s * 5.1)) - 0.045 * Math.abs(Math.sin(s * 2.3 + 1))); g.lineTo(5.8, 1.0); g.fill();
    write('GLAZED & CONFUSED', 2.52, 0.70, 0.185, { fill: rose, weight: 'italic bold', sx: 0.98 });
    write('OPEN TIL THE COPS LEAVE', 2.52, 0.50, 0.075, { fill: choc });
    write('A HOLE LOT OF DONUT', 3.57, 2.19, 0.085, { fill: cream });
  });
  a.ends((g, write, which) => { g.fillStyle = cream; g.fillRect(-1.3, 0.2, 2.6, which === 'front' ? 0.5 : 0.80); });
  a.rear((g, write) => {
    g.fillStyle = rose; g.beginPath(); g.moveTo(-1.3, 1.0); for (let s = -1.3; s < 1.3; s += 0.02) g.lineTo(s, 0.955 - 0.06 * Math.abs(Math.sin(s * 5.1)) - 0.045 * Math.abs(Math.sin(s * 2.3 + 1))); g.lineTo(1.3, 1.0); g.fill();
    write('HOW IS MY FRYING?', 0, 1.18, 0.10, { fill: cream }); write('CALL 1-800-CRULLER', 0, 1.06, 0.075, { fill: cream }); write('GLAZED & CONFUSED', 0, 2.10, 0.13, { fill: cream, weight: 'italic bold' });
  });
}

export const glazed = {
  id: 'glazed', name: 'Glazed & Confused', kind: 'car', topKmh: 118, badge: 'GLAZED', dial: 140, plate: 'DOH NUT', turns: 7,
  plateStyle: { ink: '#b01850', foot: 'Sprinkle Responsibly' },
  paint: { color: 0xf087a8, metal: 0, flop: [0.7, 0.55, 0.65] },
  livery,
  tuning: {
    m0: 2700, L, a0: 0.5 * L, b0: 0.5 * L, hCG0: 0.95, Izz0: 6200, trackF: 1.76, trackR: 1.76, Rf: 0.37, Rr: 0.37,
    mu0f: 0.94, mu0r: 0.88, kLoad: 0.12, FzNom: 6700, CdA: 2.7, ClA: 0, kf: 48000, kr: 46000, cbf: 3600, crf: 4200, cbr: 3600, crr: 4200,
    redline: 4900, idle: 760, shiftUpRpm: 4400, shiftDownRpm: 1800, shiftTime: 0.36, Iwr: 4,
    torqueTable: [[760, 330], [1500, 450], [2300, 510], [3100, 500], [3900, 430], [4500, 340], [4900, 210]],
    gears: [3.9, 2.3, 1.5, 1.05], finalDrive: 4.6, brakeMax: 17500, biasF: 0.6, driveRear: 1, escGain: 0.6, thrExp: 1.05, steerK: 0.62, steerGrip: 8.5, poseGain: 3.4, suspRate: 5, bounce: 40, bounceDamp: 3.4,
    nose: 1.7, tail: -1.75, radius: 1.02, length: 5.6, width: 2.16, height: 2.45,
  },
  voice: voice({ hits: [1, 0.8, 0.92, 0.78], late: [0, 0.05, 0.02, 0.06], pipes: [[88, 2.4, 1.2], [180, 2.4, 1.1], [420, 2, 0.6]], long: 0.0042, rough: 0.34, drive: 0.5, speeds: [600, 1000, 1700, 2800, 4200], slow: 0.9, tone: 460, open: 1500, level: 0.5, pops: 0.25, knock: 0.4 }),
  live: ({ nodes }) => {
    let bob = 0, speed = 0;
    return { tick(dt, car, t) {
      const n = nodes.donut; if (!n) return;
      n.rotation.y += dt * (0.7 + Math.min(5, Math.abs(car?.vx || 0) * 0.12));
      speed += (-(car?.gLat || 0) * 0.16 - bob * 60 - speed * 5) * Math.min(dt, 0.03); bob += speed * Math.min(dt, 0.03) * 8; n.rotation.z = Math.max(-0.2, Math.min(0.2, bob));
    } };
  },
  build: (THREE, o) => forge(THREE, glazed, o),
};
