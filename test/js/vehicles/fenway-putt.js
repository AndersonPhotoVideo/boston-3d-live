import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 1.28;

function livery(a) {
  a.side((g, write, which) => {
    g.fillStyle = '#17181a'; for (let k = 0; k < 6; k++) { const x = 1.29 + k * 0.042; g.beginPath(); g.moveTo(x, 0.455); g.lineTo(x + 0.018, 0.455); g.lineTo(x + 0.040, 0.565); g.lineTo(x + 0.022, 0.565); g.fill(); }
    write('FENWAY PUTT', 1.42, 0.625, 0.036, { fill: '#1c6b42', font: 'Georgia, serif', weight: 'italic bold' });
    write('FRIED CLAMS', 1.70, 1.125, 0.066, { fill: '#b3231c' }); write('HOT-ISH IN 30 MINS', 1.70, 1.050, 0.040, { fill: '#1c6b42' }); write('OR MAYBE 90', 1.70, 0.995, 0.040, { fill: '#1c6b42' });
    g.fillStyle = '#1c6b42'; g.fillRect(1.49, 0.925, 0.42, 0.022); g.fillRect(1.49, 0.895, 0.42, 0.010);
  });
  a.rear((g, write) => { write('IF I AM DRIVING', 0, 1.150, 0.045, { fill: '#1c6b42' }); write('LIKE AN IDIOT', 0, 1.090, 0.058, { fill: '#b3231c' }); write('CALL MY MOTHAH', 0, 1.020, 0.045, { fill: '#1c6b42' }); g.fillStyle = '#1c6b42'; g.fillRect(-0.22, 0.925, 0.44, 0.022); g.fillRect(-0.22, 0.895, 0.44, 0.010); });
}

export const fenwayPutt = {
  id: 'fenway-putt', file: 'putt', name: 'Fenway Putt', kind: 'two-wheel', topKmh: 50, badge: 'PUTT', dial: 60, plate: 'PUTT', turns: 0,
  plateStyle: { ink: '#1c6b42', foot: 'Barely a Vehicle' },
  paint: { color: 0xe6dfca, metal: 0, flop: [0.7, 0.68, 0.6] },
  livery,
  tuning: {
    mass: 165, wheelbase: L, L, a0: L / 2, b0: L / 2, radius: 0.55, Rf: 0.225, Rr: 0.225, trackF: 0, trackR: 0, topSpeed: 50 / 3.6, accel: 1.15, taper: 1.45, brake: 3.4, coast: 0.16, drag: 0.032, steer: 0.58, steerFade: 0.085, steerRate: 3.4,
    lean: 0.34, leanMax: 0.36, leanRate: 4.2, grip: 0.82, scrub: 0.85, reverse: 2, pivot: 0.65, idle: 1200, redline: 7200, sound: 'moped', chase: 5.05, camHeight: 1.62, lookY: 0.82, length: 1.95, width: 0.75, height: 1.6,
  },
  voice: voice({ hits: [1, 0.72], late: [0, 0.06], pipes: [[165, 3, 1.1], [390, 3, 1.1], [900, 2.4, 0.7]], long: 0.0022, rough: 0.4, drive: 0.62, speeds: [1200, 2200, 3600, 5200, 7000], slow: 0.8, tone: 800, open: 2400, level: 0.38, pops: 0.8, knock: 0.35 }),
  build: (THREE, o) => forge(THREE, fenwayPutt, o),
};
