const { sin, cos, exp, sqrt, atan2, abs, min, max, hypot } = Math;
export const WIDEST = .28, LOWEST = .42;
const ease = (v, a, b) => { const q = max(0, min(1, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
const within = (v, m) => max(-m, min(m, v));

function spring(rate) {
  let v = 0;
  const s = { x: 0, reset() { s.x = v = 0; }, to(aim, dt) { const e = s.x - aim, c = (v + rate * e) * dt, k = exp(-rate * dt); s.x = aim + (e + c) * k; v = (v - rate * c) * k; } };
  return s;
}

export function createChase({ ground, solid }) {
  const turn = spring(3.4), peek = spring(3.4), sink = spring(3);
  let lane = 1, near = 1, lift = 0, cx = 0, cz = 0, bx = 0, bz = 0, rx = 0, rz = 0;
  function hits(x, z, u, gap) {
    const d = hypot(x, z) || 1, nx = -z / d * gap, nz = x / d * gap, px = cx + x * u, pz = cz + z * u;
    return solid(px, pz) || solid(px + nx, pz + nz) || solid(px - nx, pz - nz);
  }
  function free(over, reach, gap) {
    const x = bx + rx * over, z = bz + rz * over, end = reach + gap / (hypot(x, z) || 1);
    for (let i = 1; i <= 3; i++) if (hits(x, z, (.1 + .3 * i) * end, gap)) {
      let a = (.3 * i - .2) * end, b = (.1 + .3 * i) * end;
      for (let j = 0; j < 4; j++) { const m = (a + b) / 2; if (hits(x, z, m, gap)) b = m; else a = m; }
      return max(0, a - end + reach);
    }
    return reach;
  }
  return {
    get swing() { return turn.x; },
    reset() { turn.reset(); peek.reset(); sink.reset(); lift = 0; lane = near = 1; },
    place(P, V, dt, car, level, roof, aspect, held) {
      const v = car.vx, w = car.yawRate, pull = v * w, slip = v > 1 ? atan2(-car.vy, v) : 0;
      const wide = held ? 0 : ease(v, 4, 13) * min(1, .2 + .6 * aspect), lean = .09 * pull / sqrt(pull * pull + 36) * (1 - .75 * ease(abs(slip), .08, .35));
      turn.to(within(lean - slip + w / 5.5, WIDEST) * wide, dt); peek.to(1.2 * lean * wide, dt);
      const swing = within(turn.x, WIDEST);
      const c = cos(swing), s = sin(swing), x = P.x - car.x, z = P.z - car.z, a = V.x - car.x, b = V.z - car.z, fx = sin(car.heading), fz = -cos(car.heading);
      let dx = x * c + z * s, dz = z * c - x * s;
      V.x = car.x + a * c + b * s; V.z = car.z + b * c - a * s;
      cx = car.x; cz = car.z; rx = -fz; rz = fx;
      const off = dx * rx + dz * rz; bx = dx - rx * off; bz = dz - rz * off;
      let side = 1, reach = 1;
      if (!solid(cx, cz)) {
        while (side > .01 && free(off * side, 1, .8) < 1) side -= .2;
        side = max(0, side); if (side < .01) reach = free(0, 1, .6);
        lane += (side - lane) * (1 - exp(-(side < lane ? 7 : 1.4) * dt));
        near += (reach - near) * (1 - exp(-(reach < near ? 9 : 1.6) * dt));
        if (lane < .999 || near < .999 || side < 1) {
          for (let i = 0; i < 12 && lane > 0 && free(off * lane, near, .35) < near; i++) lane = max(0, lane - .03);
          near = min(near, max(.24, free(off * lane, near, .35)));
        }
      } else { lane += (1 - lane) * (1 - exp(-1.4 * dt)); near += (1 - near) * (1 - exp(-1.6 * dt)); }
      if (lane > .9995) lane = 1; if (near > .9995) near = 1;
      dx = (bx + rx * off * lane) * near; dz = (bz + rz * off * lane) * near;
      P.x = cx + dx; P.z = cz + dz;
      const floor = ground(P.x, P.z), high = P.y - level;
      sink.to(ease(v, 8, 40) * max(0, min(LOWEST, high - roof - .02, P.y - floor - .9)), dt);
      const drop = max(0, min(LOWEST, sink.x));
      lift = max(0, floor + .5 - P.y + drop, lift * exp(-3 * dt)); if (lift < .0005) lift = 0;
      P.y += lift - drop + (1 - near) * hypot(bx, bz) * .34;
      const lx = V.x - P.x, lz = V.z - P.z;
      let aside = peek.x;
      if (aspect < 1) {
        const ax = cx - P.x, az = cz - P.z, away = atan2(az * lx - ax * lz, ax * lx + az * lz), q = sin(away + aside), room = .08 * aspect / (1 - aspect);
        aside = atan2(q, sqrt(1 + q * q / (room * room))) - away;
      }
      const pc = cos(aside), ps = sin(aside);
      V.x = P.x + lx * pc + lz * ps; V.z = P.z + lz * pc - lx * ps;
    },
  };
}
