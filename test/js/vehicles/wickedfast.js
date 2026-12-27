import { forge } from './forge.js';
import { voice } from './voice.js';

const L = 1.43, IDLE = 1300, RED = 13500, TOP = 80, GEARS = [0.27, 0.42, 0.58, 0.75, 0.9, 1.05];

function livery(a) {
  a.side((g, write) => {
    g.fillStyle = '#0b0d10'; g.beginPath(); g.moveTo(0.66, 0.15); g.lineTo(1.4, 0.15); g.lineTo(1.30, 0.42); g.lineTo(0.72, 0.36); g.fill();
    g.fillStyle = '#f4f6f8'; g.beginPath(); g.moveTo(0.70, 0.375); g.lineTo(1.29, 0.435); g.lineTo(1.27, 0.462); g.lineTo(0.70, 0.40); g.fill();
    g.fillStyle = '#0b0d10'; g.beginPath(); g.moveTo(0.34, 0.80); g.lineTo(0.56, 0.90); g.lineTo(0.86, 0.90); g.lineTo(0.86, 0.865); g.lineTo(0.58, 0.865); g.fill();
    g.fillStyle = '#f4f6f8'; g.beginPath(); g.moveTo(1.55, 0.90); g.lineTo(2.05, 0.995); g.lineTo(2.05, 1.005); g.lineTo(1.55, 0.925); g.fill();
    write('WICKED FAST', 0.985, 0.30, 0.068, { fill: '#f4f6f8', weight: 'italic bold', sx: 0.95 });
    write('1000', 0.96, 0.895, 0.075, { fill: '#f4f6f8', weight: 'italic bold' });
  });
  a.top((g, write) => { g.fillStyle = '#f4f6f8'; g.fillRect(0.72, -0.012, 0.6, 0.024); g.fillStyle = '#0b0d10'; g.fillRect(0.72, -0.09, 0.62, 0.05); g.fillRect(0.72, 0.04, 0.62, 0.05); });
  a.rear((g, write) => { write('LANE', 0, 1.30, 0.062, { fill: '#f4f6f8', weight: 'italic bold' }); write('SPLITTER', 0, 1.235, 0.062, { fill: '#f4f6f8', weight: 'italic bold' }); });
}

const four = voice({ hits: [1, 0.94, 0.97, 0.92], late: [0, 0.02, 0, 0.015], pipes: [[210, 2.6, 0.9], [520, 2.6, 1.2], [1150, 2.2, 0.8]], long: 0.0014, rough: 0.12, drive: 0.7, speeds: [1300, 3200, 5800, 8800, 12500], slow: 0.75, tone: 900, open: 4200, level: 0.42, pops: 0.7, whine: 300, whineBase: 180, whineLevel: 0.03 });

function gearbox(ctx, out) {
  const v = four(ctx, out); let was = 0, pause = 0, last = 0;
  return Object.assign(Object.create(v), { update(rpm, throttle, load, shifting) {
    const now = ctx.currentTime, dt = Math.min(0.1, now - last); last = now;
    const pull = Math.max(0, (rpm - IDLE) / (RED - IDLE)) / 0.95; let k = 0; while (k < 5 && pull > GEARS[k]) k++;
    if (k > was) pause = 0.11; was = k; pause -= dt;
    const low = k ? GEARS[k - 1] * 0.5 : 0, r = IDLE + (RED - IDLE) * Math.min(1, Math.max(pull / GEARS[k], throttle > 0.3 ? 0.26 : low));
    v.update(r, pause > 0 ? 0 : throttle, r / RED, pause > 0);
  } });
}

export const wickedfast = {
  id: 'wickedfast', name: 'Wicked Fast 1000', kind: 'two-wheel', topKmh: 288, badge: 'WICKED', dial: 300, plate: 'BYE MA', turns: 0,
  plateStyle: { ink: '#0b0d10', foot: 'Organ Donor State' },
  paint: { color: 0x18c23a, metal: 0.7, flop: [0.4, 0.6, 0.3] },
  livery,
  tuning: {
    mass: 260, wheelbase: L, L, a0: L / 2, b0: L / 2, radius: 0.45, Rf: 0.305, Rr: 0.315, trackF: 0, trackR: 0, topSpeed: TOP, accel: 11.5, taper: 1.35, brake: 11, coast: 0.5, drag: 0.022, steer: 0.5, steerFade: 0.34, steerRate: 2.6,
    lean: 0.62, leanMax: 0.86, leanRate: 5.5, grip: 1.32, scrub: 1.6, reverse: 1.8, pivot: 0.55, idle: IDLE, redline: RED, sound: 'moped', chase: 4.1, camHeight: 1.55, lookY: 1.0, length: 2.1, width: 0.7, height: 1.6,
  },
  voice: gearbox,
  live: ({ body }) => {
    let up = 0, dive = 0;
    return { tick(dt, car) {
      if (!car) return; const v = car.vx, k = v > 3 && v < 34 && car.gLong > 0.75 && Math.abs(car.steer) < 0.03 ? 1 : 0; up += (0.26 * k - up) * (1 - Math.exp(-dt * (k ? 2.2 : 5)));
      dive += ((car.gLong < -0.8 && v > 5 ? 0.05 : 0) - dive) * (1 - Math.exp(-dt * 6));
      const w = up - dive, z0 = -L / 2, y0 = 0.315, s = Math.sin(w), c = Math.cos(w);
      body.rotation.x -= w; body.position.y += y0 - (y0 * c + z0 * s); body.position.z = z0 - (z0 * c - y0 * s);
    } };
  },
  build: (THREE, o) => forge(THREE, wickedfast, o),
};
