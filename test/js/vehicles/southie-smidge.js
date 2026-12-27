import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 2.02;

function luck(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }

function rust(g, spots, seed) {
  const r = luck(seed);
  for (const [x, y, size, n] of spots) for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * size, k = size * (0.05 + 0.17 * r() * (1 - d / size * 0.6));
    g.fillStyle = r() < 0.4 ? 'rgba(46,20,9,.92)' : r() < 0.6 ? 'rgba(112,48,17,.85)' : 'rgba(150,78,30,.5)';
    g.beginPath(); g.ellipse(x + Math.cos(a) * d * 1.5, y + Math.sin(a) * d * 0.7, k * (1 + r()), k, r() * 3, 0, 7); g.fill();
  }
}

function door(g) {
  g.beginPath(); g.moveTo(1.02, 1.5); g.lineTo(0.985, 0.90); g.lineTo(0.985, 0.50); g.quadraticCurveTo(0.985, 0.27, 1.10, 0.265); g.lineTo(1.94, 0.265); g.quadraticCurveTo(2.05, 0.27, 2.05, 0.60); g.lineTo(2.05, 1.5); g.fill();
}

function life(a) {
  a.side((g, write, which) => {
    if (which === 'left') { g.fillStyle = '#6f7679'; door(g); write('PASS INSPECTION', 1.53, 0.745, 0.058, { fill: '#d9dcd6', font: 'cursive', weight: 'normal' }); }
    else { write('SMIDGE', 1.33, 0.70, 0.085, { fill: '#2b1d06', weight: 'italic bold' }); write('1.0 LITAH, SOMETIMES', 1.53, 0.545, 0.04, { fill: '#2b1d06' }); }
    rust(g, [[0.24, 0.50, 0.05, 26], [0.98, 0.36, 0.09, 60], [2.24, 0.36, 0.10, 70], [2.98, 0.45, 0.07, 40], [2.62, 0.63, 0.05, 30], [1.6, 0.285, 0.05, 50], [0.62, 0.62, 0.04, 22]], which === 'left' ? 71 : 1203);
    g.fillStyle = 'rgba(70,52,30,.20)'; g.fillRect(0, 0.18, 3.2, 0.13);
    if (which === 'right') { g.fillStyle = '#9da1a4'; g.save(); g.translate(2.42, 0.80); g.rotate(0.5); g.fillRect(-0.17, -0.024, 0.34, 0.048); g.rotate(-1.05); g.fillRect(-0.17, -0.024, 0.34, 0.048); g.restore(); }
  });
  a.top(g => {
    g.fillStyle = '#8d2a1c'; g.beginPath(); g.moveTo(0.10, -0.30); g.quadraticCurveTo(0.12, -0.55, 0.45, -0.60); g.lineTo(0.79, -0.625); g.lineTo(0.81, 0); g.lineTo(0.79, 0.625); g.lineTo(0.45, 0.60); g.quadraticCurveTo(0.12, 0.55, 0.10, 0.30); g.fill();
    rust(g, [[0.20, 0.36, 0.06, 40], [0.62, -0.52, 0.05, 26], [1.36, 0.42, 0.05, 24], [2.8, -0.3, 0.06, 22]], 977);
  });
  a.rear((g, write) => {
    const tag = (x, y, w, h, fill, text, ink, t) => { g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = fill; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); write(text, x, y, h * 0.52, { fill: ink }); };
    tag(-0.30, 0.80, 0.36, 0.085, '#f2efe2', 'MY OTHER CAR ALSO LEAKS', '#a3201a', 0); tag(0.31, 0.84, 0.31, 0.075, '#1c4fa0', 'HONK IF PARTS FALL OFF', '#ffffff', 0); tag(0.31, 0.735, 0.27, 0.07, '#17803d', 'STUDENT DRIVAH, 11TH YEAR', '#ffffff', 0);
    rust(g, [[0.5, 0.53, 0.06, 34], [-0.46, 0.55, 0.05, 28], [0.05, 0.955, 0.03, 14]], 411);
  });
}

export const southieSmidge = {
  id: 'southie-smidge', file: 'smidge', name: 'Southie Smidge', kind: 'car', topKmh: 118, badge: 'SMIDGE', dial: 160, plate: 'SPACE SVR', turns: 6,
  plateStyle: { foot: 'Expired. So What.' },
  paint: { color: 0xc98a12, metal: 0.05, flop: [0.7, 0.55, 0.4] },
  livery: life,
  tuning: {
    m0: 860, L, a0: 0.46 * L, b0: 0.54 * L, hCG0: 0.60, Izz0: 780, trackF: 1.33, trackR: 1.33, Rf: 0.285, Rr: 0.285, Iwr: 0.6,
    mu0f: 0.96, mu0r: 0.88, kLoad: 0.16, FzNom: 2150, CdA: 0.62, ClA: 0, Crr: 0.016, kf: 27000, kr: 25000, cbf: 1700, crf: 2300, cbr: 1700, crr: 2300,
    redline: 6000, idle: 900, shiftUpRpm: 5300, shiftDownRpm: 2100, shiftTime: 0.34,
    torqueTable: [[900, 78], [1600, 108], [2400, 130], [3200, 140], [4000, 136], [4800, 122], [5400, 100], [6000, 66]],
    gears: [3.4, 2.1, 1.42, 1.05, 0.84], finalDrive: 4.2, clutchC: 70, clutchCap: 170, brakeMax: 5600, biasF: 0.6, driveRear: 1, escGain: 0.4, thrExp: 1.05, steerK: 0.64, steerGrip: 11,
    poseGain: 2.6, suspRate: 5.5, bounce: 42, bounceDamp: 3.2, nose: 1.0, tail: -1.05, radius: 0.85, length: 3.24, width: 1.6, height: 1.5,
  },
  voice: voice({ hits: [1, 0.5, 0.85, 0.3], late: [0, 0.12, 0.03, 0.22], pipes: [[96, 2.2, 0.9], [210, 3, 1.2], [470, 3, 0.9], [980, 2, 0.5]], long: 0.0030, rough: 0.55, drive: 0.6, speeds: [650, 1200, 2100, 3400, 5000], slow: 0.8, tone: 700, open: 1800, level: 0.44, pops: 1.6, knock: 0.6 }),
  build: (THREE, o) => forge(THREE, southieSmidge, o),
};
