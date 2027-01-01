const { sin, cos, exp, abs, min, max, hypot, PI } = Math;
const G = 9.81, STEP = 1 / 60;

export const force = dv => dv <= 4.5 ? 0 : min(1, (dv - 4.5) / 15.5);

export function createBurst({ most, ground, solid, random = Math.random, bounce = .32, drag = .35, grip = 7 }) {
  const list = Array.from({ length: most }, () => ({ on: false, rest: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ax: 0, ay: 1, az: 0, turn: 0, spin: 0, size: 1, flat: 1, long: 1, kind: 0, r: 1, g: 1, b: 1, age: 0, life: 1, floor: 0, hits: 0 }));
  let next = 0, live = 0, moving = false, left = 0, turnOf = 0;
  const between = ([a, b]) => a + (b - a) * random();
  function spray({ n, x, y, z, nx, nz, vx = 0, vz = 0, speed, size, life, kind = 0, tint = [1, 1, 1], flat = 1, long = 1, up = 1, wide = 1, spot = .35 }) {
    for (let i = 0; i < n; i++) {
      const p = list[next]; next = (next + 1) % most; if (!p.on) live++;
      const a = (random() - .5) * PI * wide, s = sin(a), c = cos(a), k = speed * (.25 + random() * random() * 1.5), carry = .35 + random() * .5, u = random() * 2 - 1, w = random() * PI * 2, e = Math.sqrt(1 - u * u), shade = .75 + random() * .5;
      p.on = true; p.rest = false; p.age = p.hits = 0; p.life = between(life); p.size = between(size); p.kind = kind; p.flat = flat; p.long = 1 + (long - 1) * random();
      p.x = x + (random() - .5) * spot * 2; p.y = y + (random() - .5) * spot; p.z = z + (random() - .5) * spot * 2;
      p.vx = vx * carry + (nx * c - nz * s) * k; p.vz = vz * carry + (nz * c + nx * s) * k; p.vy = (.5 + random() * 3.4) * up * (.55 + speed * .07);
      p.ax = e * cos(w); p.ay = u; p.az = e * sin(w); p.turn = w; p.spin = (random() - .5) * 34;
      p.r = tint[0] * shade; p.g = tint[1] * shade; p.b = tint[2] * shade; p.floor = ground(p.x, p.z, p.y); p.y = max(p.y, p.floor + p.size);
    }
    moving = live > 0;
  }
  function tick(h) {
    const thin = exp(-drag * h); let loose = false; turnOf++;
    for (let i = 0; i < most; i++) {
      const p = list[i]; if (!p.on) continue;
      p.age += h; if (p.age >= p.life) { p.on = false; live--; continue; }
      if (p.rest) { if (p.life - p.age < .7) loose = true; continue; }
      loose = true; p.vy -= G * h; p.vx *= thin; p.vz *= thin;
      p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; p.turn += p.spin * h;
      const fast = hypot(p.vx, p.vz);
      if (solid && fast > 1.5 && (i + turnOf) % 3 === 0 && p.y - p.floor < 3) { const w = solid(p.x, p.z, .06 + fast * h * 2, p.y); if (w) { const into = p.vx * w.nx + p.vz * w.nz; p.x = w.x; p.z = w.z; if (into < 0) { p.vx -= 1.35 * into * w.nx; p.vz -= 1.35 * into * w.nz; } } }
      if (p.y < p.floor + .6) p.floor = ground(p.x, p.z, p.y + .5);
      const sit = p.floor + p.size * p.flat * .5;
      if (p.y <= sit) {
        const hit = -p.vy; p.y = sit;
        if (hit > .8) { p.hits++; p.vy = hit * bounce * (.6 + random() * .8); p.vx = p.vx * .68 + (random() - .5) * hit * .25; p.vz = p.vz * .68 + (random() - .5) * hit * .25; p.spin = (random() - .5) * hit * 9; }
        else { p.vy = 0; const rub = exp(-grip * h); p.vx *= rub; p.vz *= rub; p.spin *= exp(-12 * h); const k = 1 - exp(-10 * h); p.ax -= p.ax * k; p.az -= p.az * k; p.ay += ((p.ay < 0 ? -1 : 1) - p.ay) * k; const l = hypot(p.ax, p.ay, p.az) || 1; p.ax /= l; p.ay /= l; p.az /= l; if (hypot(p.vx, p.vz) < .15) { p.rest = true; p.vx = p.vz = p.spin = 0; } }
      }
    }
    return loose;
  }
  return {
    list, spray, get live() { return live; }, get moving() { return moving; },
    each(f) { for (const p of list) if (p.on) f(p); },
    step(dt) {
      if (!live || !(dt > 0)) { if (!live) moving = false; return; }
      dt = min(dt, .1); const n = max(1, Math.ceil(dt / STEP - .05)); let loose = false; for (let i = 0; i < n; i++) loose = tick(dt / n) || loose;
      moving = loose;
    },
    sweep({ x, z, h, hl, hw, v }) {
      if (!live || abs(v) < 3) return; const s = sin(h), c = -cos(h);
      for (const p of list) if (p.on && p.rest) { const dx = p.x - x, dz = p.z - z, f = dx * s + dz * c, l = dz * s - dx * c; if (abs(f) > hl || abs(l) > hw || random() > .35) continue; const k = v * (.1 + random() * .3), o = (l < 0 ? -1 : 1) * (.4 + random() * 1.6); p.rest = false; moving = true; p.vx = s * k - c * o; p.vz = c * k + s * o; p.vy = .6 + random() * 1.8; p.spin = (random() - .5) * 24; }
    },
    shift(move) { for (const p of list) if (p.on) { [p.x, p.z] = move(p.x, p.z); p.rest = false; moving = true; } },
    clear() { for (const p of list) p.on = false; live = 0; moving = false; },
  };
}
