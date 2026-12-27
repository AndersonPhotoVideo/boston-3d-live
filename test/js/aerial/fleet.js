// Who sails on the Charles and how: pure numbers, no drawing (boats.js draws them). Shared metres (maps.js out()): x east,
// z south, so a heading a points along (cos a, sin a). One wind for everyone, from the west-south-west. Boats beat, reach and
// run between marks of their own between the Harvard and the Longfellow Bridge, tack when they run out of water, and look
// ahead for banks, bridges, moorings and each other.
import { HARV, LONG } from './decks.js';

export const WIND = -.35;                                    // where the wind blows to
const UP = WIND + Math.PI, TAU = Math.PI * 2;
export const wrap = a => a - TAU * Math.round(a / TAU);
export const offWind = a => wrap(a - UP);                    // 0 = straight into the wind; under 0 it comes over the starboard side
export const dice = seed => () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const NOGO = .8, smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Share of a hull's best speed at an angle off the wind: slow close to it, best across it, a little less before it.
const polar = r => { r = Math.abs(r); return r < NOGO ? .25 + .45 * smooth(.2, NOGO, r) : r < 1.5 ? .7 + .3 * smooth(NOGO, 1.5, r) : 1 - .24 * smooth(2, Math.PI, r); };

// Metres of free water around a spot: the baked map of banks, docks and moored yachts, and the two bridges.
export function waters({ f, data }) {
  const cell = (i, j) => i < 0 || j < 0 || i >= f.n || j >= f.m ? 0 : data[j * f.n + i];
  return (x, z) => {
    const u = (x - f.e0) / f.d, v = (z - f.s0) / f.d, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    const w = (cell(i, j) * (1 - a) + cell(i + 1, j) * a) * (1 - b) + (cell(i, j + 1) * (1 - a) + cell(i + 1, j + 1) * a) * b;
    return Math.min(w, HARV.to(x, z)[1] - HARV.half - 4, -LONG.to(x, z)[1] - LONG.half - 4);
  };
}

const KINDS = {
  sloop: { wind: true, turn: .42, clear: 30, gap: 17 }, eight: { turn: .13, clear: 34, gap: 24, v: 4.3 },
  scull: { turn: .2, clear: 26, gap: 18, v: 3.4 }, kayak: { turn: .3, clear: 10, gap: 11, v: 1.3 },
};
export function createFleet(free, { sloops, eights, sculls, kayaks, moored }) {
  const roll = dice(1630), boats = [], moorings = [];
  // Moorings: along the Boston bank at Community Boating, and off the MIT sailing pavilion.
  for (const [cx, cz, n] of [[-716, -440, moored * .65], [-1590, -190, moored * .35]]) for (let k = 0, got = 0; k < 4000 && got < Math.round(n); k++) {
    const x = cx + (roll() - .5) * 230, z = cz + (roll() - .5) * 230, w = free(x, z);
    if (w < 15 || w > 34 || moorings.some(m => Math.hypot(m.x - x, m.z - z) < 15)) continue;
    moorings.push({ x, z, a: UP + (roll() - .5) * .2, size: .95 + roll() * .4, seed: roll() }); got++;
  }
  // A spot with this much free water, rather toward the wide lower basin.
  const spot = (w, near) => { for (let k = 0; k < 3000; k++) { const x = -2080 + 1420 * Math.pow(roll(), .75), z = -640 + 960 * roll(); if (free(x, z) > w && (!near || near(x, z))) return [x, z]; } return [-1000, -300]; };
  const put = (kind, n) => { for (let i = 0; i < n; i++) {
    const K = KINDS[kind], away = d => (x, z) => boats.every(b => Math.hypot(b.x - x, b.z - z) > d), [x, z] = spot(K.clear + 12, away(44));
    const b = { kind, x, z, a: roll() * TAU, w: 0, v: 1, side: 1, heel: 0, trim: .8, luff: 0, t: roll() * 40, next: roll() * .5, seed: roll(), size: kind === 'sloop' ? 1 + (roll() ** 3) * .5 : 1, best: K.v || 1.9 + roll() * 1.1, row: roll() * TAU };
    if (K.wind) { while (Math.abs(offWind(b.a)) < 1) b.a = roll() * TAU; b.side = offWind(b.a) < 0 ? -1 : 1; b.v = b.best * .8; }
    b.want = b.a; mark(b); boats.push(b);
  } };
  const mark = b => { const K = KINDS[b.kind]; [b.mx, b.mz] = spot(K.clear + (K.wind ? 30 : 8), K.wind ? (x, z) => Math.hypot(x - b.x, z - b.z) > 160 : b.kind === 'kayak' ? (x, z) => Math.hypot(x - b.x, z - b.z) > 60 && free(x, z) < 60 : (x, z) => Math.abs(x - b.x) > 420); };
  put('eight', eights); put('scull', sculls); put('sloop', sloops); put('kayak', kayaks);

  // The best heading of a fan of them: toward the mark, not into the wind, off the banks, clear of the others.
  function think(b) {
    const K = KINDS[b.kind], dx = b.mx - b.x, dz = b.mz - b.z, far = Math.hypot(dx, dz); if (far < (K.wind ? 35 : 30)) { mark(b); return; }
    const goal = Math.atan2(dz, dx), now = offWind(b.a); let best = -1e9, take = b.want;
    const near = boats.filter(o => o !== b && Math.abs(o.x - b.x) < 110 && Math.abs(o.z - b.z) < 110);
    for (let k = 0; k < 36; k++) {
      const a = b.want + k * TAU / 36, r = offWind(a); if (K.wind && Math.abs(r) < NOGO) continue;
      const c = Math.cos(a), s = Math.sin(a), turn = Math.abs(wrap(a - b.a)), v = K.wind ? b.best * polar(r) : b.best;
      let score = Math.cos(a - goal) * (K.wind ? polar(r) : 1) - (K.wind ? .1 : .3) * turn;
      if (K.wind && r * now < 0 && Math.abs(now) + Math.abs(r) < Math.PI) score -= .25 + 1.5 * Math.exp(-b.t / 22);            // through the wind: not again at once
      else if (K.wind && r * now < 0) score -= .4;                                                                              // a gybe
      for (const d of K.wind ? [10, 24, 45, 70] : [12, 30, 60, 100]) { const w = free(b.x + c * d, b.z + s * d) - K.clear; if (w < 0) score += w / K.clear * (d < 50 ? 2.6 : 1.4); }
      for (const o of near) {
        const ux = o.x - b.x, uz = o.z - b.z, vx = Math.cos(o.a) * o.v - c * v, vz = Math.sin(o.a) * o.v - s * v, q = vx * vx + vz * vz;
        const t = Math.max(0, Math.min(18, q ? -(ux * vx + uz * vz) / q : 0)), d = Math.hypot(ux + vx * t, uz + vz * t), gap = Math.max(K.gap, KINDS[o.kind].gap) + 3;
        if (d < gap) score -= (gap - d) / gap * (3.6 - t * .1);
      }
      if (score > best) { best = score; take = a; }
    }
    b.want = take;
  }
  function step(dt) {
    for (const b of boats) {
      const K = KINDS[b.kind]; b.t += dt; b.next -= dt;
      if (b.next < 0) { b.next = .5; think(b); }
      const before = offWind(b.a), d = wrap(b.want - b.a), rate = K.turn * Math.max(-1, Math.min(1, d * 2.2));
      b.w += (rate - b.w) * Math.min(1, dt * 2.5); b.a = wrap(b.a + b.w * dt);
      const r = offWind(b.a), g = Math.abs(r); if (K.wind && before * r < 0 && g < 1) b.t = 0;
      const gust = 1 + .12 * Math.sin(b.t * .31 + b.seed * 9) + .06 * Math.sin(b.t * .83 + b.seed * 20);
      b.v += ((K.wind ? b.best * polar(r) * gust : b.best * (1 - .75 * smooth(.35, 1.3, Math.abs(d)))) - b.v) * Math.min(1, dt * .45);
      // A last nudge apart, so two that misjudged it slide by.
      for (const o of boats) if (o !== b) { const x = b.x - o.x, z = b.z - o.z, l = Math.hypot(x, z), m = (K.gap + KINDS[o.kind].gap) * .36; if (l < m && l > 0) { b.x += x / l * (m - l) * dt * .8; b.z += z / l * (m - l) * dt * .8; } }
      b.x += Math.cos(b.a) * b.v * dt; b.z += Math.sin(b.a) * b.v * dt;
      if (K.wind) {
        b.side += ((r < 0 ? -1 : 1) - b.side) * Math.min(1, dt * 2.2);                                                          // the side the sails stand out to: away from the wind
        b.luff += ((g < .62 ? 1 : 0) - b.luff) * Math.min(1, dt * 3);
        b.trim += (.2 + 1.12 * smooth(.75, 2.9, g) - b.trim) * Math.min(1, dt * 1.3);
        b.heel += (b.side * (.27 - .2 * smooth(.9, 2.6, g)) * gust * gust * (1 - .7 * b.luff) - b.heel) * Math.min(1, dt * 1.6);
      } else b.row += dt * (b.kind === 'kayak' ? 3.1 : b.kind === 'scull' ? 2.7 : 3.2);
    }
  }
  return { boats, moorings, step };
}
