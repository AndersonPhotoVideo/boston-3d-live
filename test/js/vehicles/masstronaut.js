import { forge } from './forge.js';
import { voice } from './voice.js';
import { tod } from '../night.js';
import { boosting, plumes, haze } from './afterburner.js';

const L = 2.68, SF = 1.04, HOVER = 0.12, HOP = 7.6, REST = 3.2, CLEAR = 1.3;
const NOSE = [[0, 0], [0.15, 0.018], [0.32, 0.065], [0.5, 0.14], [0.66, 0.22], [0.79, 0.295], [0.88, 0.365], [0.95, 0.445], [1.05, 0.74]];
const EDGE = [[-0.1, 0.52], [0.5, 0.52], [0.9, 0.44], [1.4, 0.285], [2.7, 0.265], [3.3, 0.3], [3.8, 0.33], [4.7, 0.4]];
const { min, max, abs, sin, cos, exp, PI } = Math;
const ease = (v, to, rate, dt) => v + (to - v) * (1 - exp(-rate * dt));
let high = false;

function chair(g, x, y, k, lean) {
  g.save(); g.translate(x, y); g.transform(1, 0, lean, 1, 0, 0); g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round';
  const web = (a, b, c, d, w) => { for (const [color, width] of [['#0c3b22', w], ['#1fa35a', w * 0.74]]) { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } g.setLineDash([0.055, 0.055]); g.strokeStyle = '#f4f6f0'; g.lineWidth = w * 0.72; g.lineCap = 'butt'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.setLineDash([]); g.lineCap = 'round'; };
  g.fillStyle = '#ff9a1f'; g.beginPath(); g.moveTo(-0.26, -0.44); g.lineTo(-0.16, -0.94); g.lineTo(0, -0.62); g.lineTo(0.12, -1.02); g.lineTo(0.26, -0.44); g.fill(); g.fillStyle = '#fff2b0'; g.beginPath(); g.moveTo(-0.12, -0.44); g.lineTo(-0.02, -0.74); g.lineTo(0.13, -0.44); g.fill();
  g.strokeStyle = '#20242b'; g.lineWidth = 0.075; g.beginPath(); g.moveTo(-0.36, 0); g.lineTo(0.3, -0.42); g.moveTo(0.34, 0); g.lineTo(-0.3, -0.42); g.moveTo(-0.34, -0.43); g.lineTo(0.34, -0.43); g.moveTo(-0.4, 0.27); g.lineTo(0.24, 0.27); g.moveTo(-0.38, 0.27); g.lineTo(-0.36, 0); g.stroke();
  web(-0.36, 0.02, 0.34, 0.02, 0.17); web(0.34, 0.04, 0.52, 0.72, 0.17); g.restore();
}

function livery(a) {
  const dark = '#17181c', seam = 'rgba(120,126,140,.75)', gold = '#c98a2b';
  const grid = (g, x0, x1, y0, y1) => { g.strokeStyle = seam; g.lineWidth = 0.007; g.beginPath(); for (let x = x0; x <= x1; x += 0.1) { g.moveTo(x, y0); g.lineTo(x, y1); } for (let y = y0; y <= y1; y += 0.1) { g.moveTo(x0, y); g.lineTo(x1, y); } g.stroke(); for (let x = x0, i = 0; x < x1; x += 0.1, i++) for (let y = y0, j = 0; y < y1; y += 0.1, j++) { const n = (i * 73 + j * 151) % 11; if (n < 3) { g.fillStyle = n ? 'rgba(90,96,110,.22)' : 'rgba(0,0,0,.4)'; g.fillRect(x, y, 0.1, 0.1); } } };
  a.side((g, write) => {
    g.save(); g.beginPath(); g.moveTo(-0.1, 0); for (const [s, y] of EDGE) g.lineTo(s, y); g.lineTo(4.7, 0); g.clip(); g.fillStyle = dark; g.fillRect(-0.1, 0, 4.9, 0.6); grid(g, -0.1, 4.8, 0, 0.6); g.restore();
    g.strokeStyle = gold; g.lineWidth = 0.014; g.beginPath(); for (const [s, y] of EDGE) if (s > 1.2) g.lineTo(s, y + 0.024); g.stroke();
    chair(g, 4.36, 1.07, 0.235, 0.0);
    write('SPACE SAVER', 2.02, 0.425, 0.115, { fill: '#20242b', weight: 'italic bold', sx: 1.05 });
    write('NO STEP, KID', 3.62, 0.795, 0.036, { fill: '#a4262c' });
  });
  a.top(g => {
    g.save(); g.beginPath(); g.moveTo(-0.2, -1.1); const line = [...NOSE].reverse().map(([x, s]) => [x, s]); for (const [x, s] of line) g.lineTo(s + 0.15 + 0.1 * (x / 0.9) ** 2, -x); for (const [x, s] of NOSE) g.lineTo(s + 0.15 + 0.1 * (x / 0.9) ** 2, x); g.lineTo(-0.2, 1.1); g.clip(); g.fillStyle = dark; g.fillRect(-0.2, -1.1, 1.6, 2.2); grid(g, -0.1, 1.2, -1.1, 1.1); g.restore();
    g.fillStyle = gold; g.fillRect(3.34, -0.013, 0.52, 0.026);
  });
  a.front(g => { g.fillStyle = dark; g.fillRect(-1.2, 0, 2.4, 0.5); grid(g, -1.1, 1.1, 0, 0.5); });
  a.rear((g, write) => { g.fillStyle = dark; g.fillRect(-1.2, 0, 2.4, 0.36); write('OBJECTS IN MIRROR', 0, 0.40, 0.03, { fill: dark }); });
}

const jet = voice({ hits: [1, 0.94, 1, 0.92, 0.98, 0.95, 1, 0.93, 0.97, 0.95, 0.99, 0.92], late: [0, 0.02, 0, 0.03, 0, 0.02, 0, 0.03, 0, 0.02, 0, 0.03], pipes: [[92, 1.6, 1.5], [230, 2, 1.1], [610, 2, 0.8], [1900, 1.6, 0.5]], long: 0.0022, rough: 0.5, drive: 0.75, speeds: [1200, 2300, 4100, 6400, 9200], tone: 700, open: 3600, level: 0.42, pops: 0.35, whine: 5200, whineBase: 760, whineLevel: 0.028 });

function live({ THREE, group, body, shell, nodes, materials: M, wheels, meta, shadow }) {
  const lite = !!globalThis.boston?.mobile, shift = shell.position.z, fire = plumes(THREE, [[0.46, 0.455, -4.86, 0.198, 3.9], [-0.46, 0.455, -4.86, 0.198, 3.9], [0, 0.805, -4.80, 0.130, 3.0]], lite), glow = haze(THREE, 3.4, 6.2);
  shell.add(fire); glow.position.set(0, 0.03, 0); group.add(glow);
  const base = wheels.map(w => ({ x: w.steer.position.x, y: w.steer.position.y, side: w.steer.position.x < 0 ? -1 : 1 })), power = fire.userData.power, under = glow.userData.power, core = nodes.core;
  let fold = 0, burn = 0, was = false, roar = null, rumble = null, up = 0, rest = 0, seen = null, told = false, spark = 0, nose = 0, last = -9, clock = 0, trail = 0;
  const game = () => globalThis.boston?.game, lift = () => game()?.mods?.motors?.debug?.ride?.lift, fx = () => game()?.mods?.motors?.debug?.fx, sound = () => game()?.mods?.sound;
  const mine = () => game()?.session?.active && game()?.session?.rig?.carGroup === group;
  function hush() { roar?.stop?.(); rumble?.stop?.(); roar = rumble = null; }
  function hop() {
    const G = game(), c = G?.session?.car, l = lift(), m = G?.mods?.motors; if (!c || !l || l.air || rest > 0 || !mine() || m.wrecked || G.busy === 'cut' || G.me?.inside || abs(c.vx) < 5) return false;
    l.air = true; l.hop = true; l.vy = HOP; l.t = l.top = 0; l.x0 = c.x; l.z0 = c.z; l.from = l.y; rest = REST; up = 1; nose = 0; sound()?.play?.('boost', { vol: 1, rate: 0.62 }); sound()?.play?.('thump', { vol: 0.6, rate: 0.7 }); jets(c, l.y, 1); G.emit?.('hop', { by: 'masstronaut' }); return true;
  }
  function jets(c, y, k) {
    const f = fx(); if (!f) return; const s = sin(c.heading), z = -cos(c.heading);
    f.emit(4, c.x, y, c.z, 0, 0, 0, 0.42, 3 * k, 8.5 * k, 0.3, 0.7, 2.2, 0.75);
    for (const a of [-1.35, 1.35]) for (const b of [-0.8, 0.8]) { const x = c.x + s * a - z * b, q = c.z + z * a + s * b; for (let i = 0; i < (lite ? 2 : 4); i++) f.emit(1, x, y + 0.2, q, f.j(2.6), -0.5, f.j(2.6), 0.3 + Math.random() * 0.2, 0.5 * k, 0.12, 0.5, 1.1, 2.8, 0.9, { drag: 1 }); f.dust(x, y, q, 1.3 * k); }
  }
  function listen(G) {
    if (seen === G || !G?.on) return; seen = G;
    G.on('horn', e => { if (e?.on !== false && mine()) hop(); });
  }
  group.addEventListener('removed', () => { hush(); high = false; });
  return {
    tick(dt, car, t) {
      clock += dt; const G = game(), on = boosting() && !!car && mine(), night = tod.cur?.night || 0, v = car ? abs(car.vx) : 0, l = lift(), air = !!car?.air; listen(G);
      const slip = car ? abs(Math.atan2(car.vy, max(4, v))) : 0, want = on && v > 9 || air && up || v > (fold > 0.5 ? 40 : 50) && slip < 0.25 ? 1 : 0;
      fold += max(-dt * 3.2, min(dt * 3.6, want - fold)); burn = ease(burn, on ? 1 : 0, on ? 14 : 6, dt); rest = max(0, rest - dt);
      const k = fold * fold * (3 - 2 * fold), idle = car ? 0.35 + min(1, v / 60) * 0.5 + (car.gLong > 0.3 ? 0.35 : 0) : 0.15;
      if (car) {
        high = air && !!l && mine() && l.y - G.ground(car.x, car.z) > CLEAR;
        if (up && air && l) nose = ease(nose, max(-0.14, min(0.16, l.vy * 0.022)), 5, dt); else nose = ease(nose, 0, 7, dt);
        if (up && !air) { up = 0; jets(car, l?.y ?? 0, 0.7); sound()?.play?.('thump', { vol: 0.5 }); }
        body.position.y += k * (HOVER + 0.012 * sin(clock * 9)); body.rotation.x -= nose + burn * 0.018;
      }
      wheels.forEach((w, i) => { const b = base[i]; w.steer.rotation.order = 'ZYX'; w.steer.rotation.z = -b.side * k * 1.36; w.steer.position.x = b.x - b.side * k * 0.13; w.steer.position.y = b.y + k * 0.03; if (k > 0.02) w.steer.rotation.y *= 1 - k; });
      power.uTime.value = clock % 60; power.uFire.value = burn; power.uIdle.value = min(1, idle); power.uNight.value = night; fire.visible = !!car && (burn > 0.02 || idle > 0.4);
      under.uPower.value = k * (0.75 + 0.25 * burn) + (up ? 0.5 : 0); under.uNight.value = night; under.uTime.value = clock % 60; glow.visible = under.uPower.value > 0.02; if (glow.visible && l && car) glow.scale.setScalar(1 + (air ? min(1.2, (l.y - G.ground(car.x, car.z)) * 0.3) : 0));
      const pulse = 0.9 + 0.1 * sin(clock * 3), dim = 1 - 0.45 * night;
      M.ion.emissiveIntensity = (1.5 + k * 1.6 + burn * 1.4) * pulse * dim; M.burn.emissiveIntensity = M.core.emissiveIntensity = (1.5 + idle * 2.2 + burn * 9) * dim;
      if (on && !was) { sound()?.play?.('thump', { vol: 0.9, rate: 0.5 }); roar = sound()?.loop?.('boost', { vol: 0.75 }); rumble = sound()?.loop?.('fire', { vol: 1 }); const f = fx(); if (f && car) { const s = sin(car.heading), z = -cos(car.heading); f.emit(4, car.x - s * 3, l?.y ?? 0, car.z - z * 3, 0, 0, 0, 0.4, 2, 7, 0.4, 0.6, 2, 0.7); } }
      if (!on && was) hush(); was = on;
      if (on && car) { spark += dt * (lite ? 26 : 60); const f = fx(), s = sin(car.heading), z = -cos(car.heading), y = l?.y ?? 0; while (spark > 1 && f) { spark--; const e = (Math.random() < 0.5 ? -1 : 1) * 0.46, q = 2.6 + Math.random() * 1.6; f.emit(1, car.x - s * q - z * e, y + 0.45, car.z - z * q + s * e, s * car.vx * 0.55 + f.j(1.8), 0.6 + f.j(1.3), z * car.vx * 0.55 + f.j(1.8), 0.22 + Math.random() * 0.25, 0.07, 0.02, 1.2, 1.7, 3, 1, { fall: 5, drag: 1.2 }); } }
      if (car && mine() && !told && G?.time > 0 && v > 9 && !G.busy) { told = true; G.mods?.ui?.toast?.('Honk to hop. Do NOT honk in a garage.', { icon: 'nitro', ms: 3800 }); }
    },
    data: { hop, get folded() { return fold; }, get high() { return high; } },
  };
}

export const masstronaut = {
  id: 'masstronaut', name: 'The Masstronaut', kind: 'car', topKmh: 420, badge: 'ORBIT', dial: 520, plate: 'STAHSHIP', turns: 3,
  plateStyle: { ink: '#1b2f6b', top: 'Massachusetts', foot: 'One Small Step, Kid' },
  paint: { color: 0xeceff3, metal: 0.55, flop: [0.62, 0.68, 0.98] },
  livery, glows: { ion: 0x3aa2ff, burn: 0x6f9dff, core: 0x6f9dff },
  nitro: { thrust: 27, drain: 0.2 },
  get climbs() { return high; },
  tuning: {
    m0: 1280, L, a0: 0.575 * L, b0: 0.425 * L, hCG0: 0.31, Izz0: 1700, trackF: 1.70, trackR: 1.70, Rf: 0.335, Rr: 0.365,
    mu0f: 1.86, mu0r: 1.98, kLoad: 0.09, CdA: 0.5, ClA: 2.9, clF: 0.42, clR: 0.58,
    redline: 10500, idle: 1200, shiftUpRpm: 10200, shiftTime: 0.06,
    torqueTable: [[1200, 700], [2500, 1040], [4000, 1270], [5500, 1380], [7000, 1420], [8500, 1380], [9800, 1240], [10500, 900]],
    gears: [3.2, 2.2, 1.66, 1.31, 1.06, 0.88, 0.72], finalDrive: 3.55, brakeMax: 25000, biasF: 0.56, driveRear: 0.72, thrExp: 1.1, escGain: 0.9, steerK: 0.5, steerGrip: 17,
    nose: 1.5, tail: -1.5, radius: 1.02, length: 4.9, width: 2.06, height: 1.30,
  },
  frame: { dist: 7.3, height: 2.05, look: 4.6, lookY: 0.62, side: 0.2 },
  voice: jet, live,
  build: (THREE, o) => forge(THREE, masstronaut, o),
};
