import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 3.06;

function shield(g, x, y, r, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -r : r, r);
  g.beginPath(); g.moveTo(-0.8, 0.9); g.quadraticCurveTo(0, 0.7, 0.8, 0.9); g.quadraticCurveTo(1, -0.2, 0, -1); g.quadraticCurveTo(-1, -0.2, -0.8, 0.9);
  g.fillStyle = '#f0c040'; g.fill(); g.lineWidth = 0.1; g.strokeStyle = '#1b2a55'; g.stroke();
  g.beginPath(); g.arc(0, 0.12, 0.42, 0, 7); g.fillStyle = '#c86a2a'; g.fill(); g.beginPath(); g.arc(0, 0.12, 0.16, 0, 7); g.fillStyle = '#f0c040'; g.fill();
  g.restore();
}

function livery(a) {
  const white = '#e9ecef', navy = '#17264f';
  a.side((g, write, which) => {
    g.fillStyle = white; g.beginPath(); g.moveTo(1.58, 0.2); g.lineTo(1.63, 0.955); g.lineTo(1.50, 1.0); g.lineTo(1.50, 1.6); g.lineTo(4.5, 1.6); g.lineTo(4.5, 1.045); g.lineTo(3.84, 1.045); g.lineTo(3.60, 0.62); g.lineTo(3.44, 0.2); g.fill();
    g.fillStyle = '#2f62d8'; g.beginPath(); g.moveTo(1.36, 0.545); g.lineTo(3.52, 0.545); g.lineTo(4.95, 0.70); g.lineTo(4.95, 0.665); g.lineTo(3.55, 0.50); g.lineTo(1.36, 0.50); g.fill();
    write('BAWSTIN POLICE', 2.52, 0.725, 0.165, { fill: navy, sx: 1.12 });
    write('TO PROTECT AND SWERVE', 2.36, 0.415, 0.062, { fill: navy, weight: 'italic bold' });
    write('617', 4.55, 0.86, 0.13, { fill: white });
    shield(g, 1.40, 0.735, 0.085, which === 'right');
  });
  a.top((g, write) => {
    g.fillStyle = white; g.beginPath(); g.moveTo(1.92, -0.8); g.lineTo(3.98, -0.8); g.lineTo(4.34, -0.62); g.lineTo(4.34, 0.62); g.lineTo(3.98, 0.8); g.lineTo(1.92, 0.8); g.fill();
    g.save(); g.translate(3.18, 0); g.rotate(-Math.PI / 2); g.fillStyle = navy; g.font = 'bold 0.42px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.scale(1, 1); g.fillText('617', 0, 0); g.restore();
  });
  a.rear((g, write) => write('POLICE  K-9 & PASTRY UNIT', 0, 0.615, 0.055, { fill: white }));
}

export const interceptor = {
  id: 'interceptor', name: 'Bawstin PD Cruller Interceptor', kind: 'car', topKmh: 250, badge: 'CRULLER', dial: 260, plate: 'WEEWOO', turns: 6,
  plateStyle: { ink: '#1b3a8a', foot: 'Municipal Vehicle, Allegedly' },
  paint: { color: 0x0a0d14, metal: 0.25, flop: [0.5, 0.55, 0.7] },
  livery, glows: { blue: 0x1238ff, red: 0xff1206 },
  tuning: {
    m0: 1890, L, a0: 0.47 * L, b0: 0.53 * L, hCG0: 0.52, Izz0: 3100, trackF: 1.62, trackR: 1.62, Rf: 0.345, Rr: 0.345,
    mu0f: 1.18, mu0r: 1.20, kLoad: 0.13, CdA: 0.72, ClA: 0.1, kf: 62000, kr: 64000, cbf: 4200, crf: 5600, cbr: 4300, crr: 5700,
    redline: 6400, idle: 780, shiftUpRpm: 6000, shiftTime: 0.2,
    torqueTable: [[780, 430], [1600, 560], [2600, 650], [3600, 680], [4600, 660], [5400, 600], [6000, 510], [6400, 360]],
    gears: [3.4, 2.15, 1.5, 1.1, 0.84], finalDrive: 3.4, brakeMax: 15500, biasF: 0.6, driveRear: 0.75, escGain: 0.8, thrExp: 1.2, steerK: 0.55, steerGrip: 12.5,
    nose: 1.65, tail: -1.5, radius: 1.0, length: 5.24, width: 1.97, height: 1.58,
  },
  voice: voice({ hits: [1, 0.8, 0.95, 0.75, 0.9, 1, 0.78, 0.92], late: [0, 0.07, 0, 0.05, 0.07, 0, 0.06, 0], pipes: [[74, 2.2, 1.1], [148, 2.6, 1.3], [290, 3, 1.1], [600, 2, 0.6]], long: 0.0036, rough: 0.24, drive: 0.6, speeds: [650, 1200, 2100, 3400, 5200], slow: 0.9, tone: 520, open: 1900, level: 0.52, pops: 0.35, whine: 900, whineBase: 180, whineLevel: 0.01 }),
  live: ({ materials: M }) => {
    let on = false, off = true;
    const set = (r, b) => { M.red.emissiveIntensity = r; M.blue.emissiveIntensity = b; };
    set(0.12, 0.12);
    return {
      tick(dt, car, t) {
        if (!on) { if (!off) { off = true; set(0.12, 0.12); } return; }
        off = false; const p = t * 2.2 % 1, beat = p * 8 % 1 < 0.6 ? 1 : 0.1;
        set(p < 0.5 ? 9 * beat : 0.15, p >= 0.5 ? 14 * beat : 0.15);
      },
      data: { siren(v = !on) { on = v; return on; }, get sirenOn() { return on; } },
    };
  },
  build: (THREE, o) => forge(THREE, interceptor, o),
};
