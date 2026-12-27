import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 1.82, CRAWL = 4.1;
let held = false, listening = false;
function boosting() {
  const m = globalThis.boston?.game?.mods?.motors; if (m && 'boosting' in m) return m.boosting;
  if (!listening) { listening = true; for (const k of ['keydown', 'keyup']) addEventListener(k, e => { if (e.key === 'Shift') held = k === 'keydown'; }); addEventListener('blur', () => { held = false; }); }
  return held;
}

function livery(a) {
  const navy = '#123a8c', red = '#cc2018';
  a.side((g, write) => {
    g.fillStyle = navy; g.fillRect(-0.2, 0.3, 4.2, 0.36); g.fillStyle = red; g.fillRect(-0.2, 0.68, 4.2, 0.035);
    write('SLIPPERY', 1.02, 1.62, 0.235, { fill: navy, weight: 'italic bold' }); write('PETE', 1.02, 1.385, 0.235, { fill: red, weight: 'italic bold' });
    write('SMOOTH OPERATAH SINCE 1949', 1.0, 1.80, 0.06, { fill: navy });
    write('0-9 IN A WEEK', 2.72, 1.18, 0.11, { fill: navy, weight: 'italic bold', sx: 0.9 });
  });
  a.front((g, write) => { g.fillStyle = navy; g.fillRect(-1.2, 0.3, 2.4, 0.3); write('PETE', 0, 1.42, 0.30, { fill: red, weight: 'italic bold', stroke: navy, line: 0.03 }); write('YIELD TO ICE', 0, 1.18, 0.09, { fill: navy }); });
  a.rear((g, write) => { g.fillStyle = navy; g.fillRect(-1.2, 0.3, 2.4, 0.36); write('DO NOT LICK', 0, 0.93, 0.115, { fill: red, weight: 'italic bold' }); });
}

export const slippery = {
  id: 'slippery', name: 'Slippery Pete', kind: 'car', topKmh: 15, badge: 'PETE', dial: 20, capped: true, plate: '4 CHECK', turns: 9, nitro: { thrust: 0, drain: 0.13 },
  plateStyle: { ink: '#123a8c', foot: 'The Zero Traction State' },
  paint: { color: 0xeef2f6, metal: 0, flop: [0.7, 0.75, 0.85] },
  livery, glows: { flame: 0xff7a18 },
  tuning: {
    m0: 3300, L, a0: 0.5 * L, b0: 0.5 * L, hCG0: 0.7, Izz0: 5200, trackF: 1.70, trackR: 1.70, Rf: 0.50, Rr: 0.50,
    mu0f: 1.0, mu0r: 0.98, kLoad: 0.10, FzNom: 8200, CdA: 1.2, ClA: 0, kf: 56000, kr: 56000, cbf: 5200, crf: 5600, cbr: 5200, crr: 5600,
    redline: 5200, idle: 700, shiftUpRpm: 4700, shiftDownRpm: 1700, shiftTime: 0.5, Iwr: 16,
    torqueTable: [[700, 200], [1800, 260], [3200, 270], [4600, 220], [5200, 120]],
    gears: [5.5, 3.0, 1.6], finalDrive: 7, brakeMax: 24000, biasF: 0.55, driveRear: 0.5, escGain: 1, thrExp: 1, steerK: 0.7, steerGrip: 8, poseGain: 2.4,
    nose: 1.2, tail: -1.7, radius: 1.05, length: 4.5, width: 2.3, height: 2.3,
  },
  voice: voice({ hits: [1, 0.9, 0.95, 0.88], late: [0, 0.02, 0, 0.03], pipes: [[120, 3, 1.2], [240, 3, 1.0], [520, 2, 0.4]], long: 0.0035, rough: 0.18, drive: 0.35, speeds: [600, 1300, 2300, 3500, 4900], slow: 0.9, tone: 380, open: 900, level: 0.42, pops: 0, whine: 620, whineBase: 120, whineLevel: 0.05, knock: 0.3 }),
  live: ({ nodes, materials: M }) => {
    const f = nodes.flame; if (f) f.visible = false; let hot = 0;
    return { tick(dt, car, t) {
      if (!car) return; const on = boosting(); hot += ((on ? 1 : 0) - hot) * Math.min(1, dt * 9);
      if (on) car.vx += 17 * Math.max(0, 1 - Math.max(0, car.vx) / 52) * dt; else if (car.vx > CRAWL) car.vx -= Math.min(car.vx - CRAWL, 7 * dt);
      if (f) { f.visible = hot > 0.05; const k = 0.8 + 0.2 * Math.sin(t * 61) + 0.12 * Math.sin(t * 143); f.scale.set(1, 1, 1); f.position.z = 0; f.scale.z = Math.max(0.05, hot * k); f.position.z = -3.8 * (1 - f.scale.z); if (M.flame) M.flame.emissiveIntensity = 3 + 2 * k; }
    } };
  },
  build: (THREE, o) => forge(THREE, slippery, o),
};
