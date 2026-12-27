import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 2.53;

function livery(a, coat) {
  const ink = coat.stripe || '#f6c21a', white = '#f3f1ea';
  a.side((g, write) => {
    g.fillStyle = white; g.beginPath(); g.moveTo(1.24, 0.30); g.lineTo(2.92, 0.30); g.lineTo(2.92, 0.365); g.lineTo(1.24, 0.425); g.fill();
    g.fillStyle = ink; g.beginPath(); g.moveTo(1.24, 0.440); g.lineTo(2.92, 0.380); g.lineTo(2.92, 0.415); g.lineTo(1.24, 0.505); g.fill();
    g.fillStyle = white; g.beginPath(); g.roundRect(1.62, 0.525, 0.62, 0.315, 0.03); g.fill();
    write('617', 1.93, 0.675, 0.25, { fill: '#14161a', weight: 'italic bold' });
    write('PIKE RALLY TEAM', 2.08, 0.340, 0.050, { fill: '#14161a', weight: 'italic bold' });
    write('E-ZPAZZ', 3.80, 0.535, 0.062, { fill: ink, weight: 'italic bold' });
  });
  a.top((g, write) => { g.fillStyle = ink; g.fillRect(-0.1, 0.60, 1.30, 0.030); g.fillRect(-0.1, -0.63, 1.30, 0.030); });
  a.rear((g, write) => { write('LAST EXIT WAS MINE', 0, 0.835, 0.052, { fill: white, weight: 'italic bold' }); write('MUD IS A COLOR', 0, 0.440, 0.044, { fill: ink }); });
}

export const pikeRally = {
  id: 'pike-rally', file: 'rally', name: 'Pike Rally', kind: 'car', topKmh: 200, badge: 'PIKE', dial: 240, plate: 'EXIT 17', turns: 5,
  plateStyle: { foot: 'Left Lane Only State' },
  paint: { color: 0x0f46b8, metal: 0.45, flop: [0.45, 0.6, 0.8] },
  livery,
  tuning: {
    m0: 1360, L, a0: 0.45 * L, b0: 0.55 * L, hCG0: 0.49, Izz0: 1900, trackF: 1.60, trackR: 1.60, Rf: 0.325, Rr: 0.325, Iwr: 1.1,
    mu0f: 1.24, mu0r: 1.17, kLoad: 0.1, FzNom: 3300, CdA: 0.78, ClA: 0.55, Crr: 0.013, kf: 62000, kr: 64000, cbf: 3600, crf: 4800, cbr: 3600, crr: 4800,
    redline: 7200, idle: 1000, shiftUpRpm: 6700, shiftDownRpm: 2800, shiftTime: 0.13,
    torqueTable: [[1000, 210], [1800, 330], [2700, 440], [3600, 470], [4600, 460], [5600, 420], [6400, 350], [7200, 260]],
    gears: [3.35, 2.18, 1.58, 1.22, 0.98, 0.80], finalDrive: 4.0, brakeMax: 13500, biasF: 0.60, driveRear: 0.55, lsdK: 800, lsdMaxNm: 420, escGain: 0.42, thrExp: 1.1, steerK: 0.56, steerGrip: 13.5,
    nose: 1.3, tail: -1.4, radius: 0.98, length: 4.15, width: 1.92, height: 1.46,
  },
  voice: voice({ hits: [1, 0.7, 0.95, 0.72], late: [0, 0.11, 0, 0.1], pipes: [[88, 2.6, 1.3], [180, 3, 1.35], [420, 2.4, 0.95], [980, 1.8, 0.5]], long: 0.0034, rough: 0.42, drive: 0.78, speeds: [1000, 1900, 3100, 4700, 6800], slow: 0.8, tone: 760, open: 3100, level: 0.52, pops: 2.6, whine: 900, whineBase: 220, whineLevel: 0.03 }),
  build: (THREE, o) => forge(THREE, pikeRally, o),
};
