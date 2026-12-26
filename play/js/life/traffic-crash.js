// Boxes on the road: do two of them touch, and what happens when the player's car hits one of the cars. No three.js.
// A box is { x, z, h (0 = -z, clockwise), hl, hw }: centre, heading, half length, half width.

import { clash, meeting, real, solver } from './impact.js';

export const touch = { depth: 0, nx: 0, nz: 0 };   // last overlap: how deep, and the way box a has to move to come free
// True when boxes a and b (b made `pad` wider all round) overlap; fills `touch`. No allocation.
export function overlap(a, b, pad = 0) {
  const dx = a.x - b.x, dz = a.z - b.z, reach = a.hl + a.hw + b.hl + b.hw + pad;
  if (dx * dx + dz * dz > reach * reach) return false;
  const afx = Math.sin(a.h), afz = -Math.cos(a.h), bfx = Math.sin(b.h), bfz = -Math.cos(b.h), bl = b.hl + pad, bw = b.hw + pad;
  const ff = Math.abs(afx * bfx + afz * bfz), fr = Math.abs(-afx * bfz + afz * bfx);
  touch.depth = Infinity;
  for (let k = 0; k < 4; k++) {
    const ux = k === 0 ? afx : k === 1 ? -afz : k === 2 ? bfx : -bfz, uz = k === 0 ? afz : k === 1 ? afx : k === 2 ? bfz : bfx;
    const ra = k === 0 ? a.hl : k === 1 ? a.hw : k === 2 ? a.hl * ff + a.hw * fr : a.hl * fr + a.hw * ff;
    const rb = k === 2 ? bl : k === 3 ? bw : k === 0 ? bl * ff + bw * fr : bl * fr + bw * ff;
    const d = dx * ux + dz * uz, depth = ra + rb - Math.abs(d);
    if (depth <= 0) return false;
    if (depth < touch.depth) { const s = d < 0 ? -1 : 1; touch.depth = depth; touch.nx = ux * s; touch.nz = uz * s; }
  }
  return touch.depth < Infinity;
}
// Distance from a point to a box's outline; 0 inside it.
export function gapTo(o, x, z) {
  const dx = x - o.x, dz = z - o.z, s = Math.sin(o.h), c = Math.cos(o.h);
  const f = Math.abs(dx * s - dz * c) - o.hl, r = Math.abs(dx * c + dz * s) - o.hw;
  return f > 0 && r > 0 ? Math.sqrt(f * f + r * r) : Math.max(0, f, r);
}
// Moves a walker { x, z } standing within r of box o out to its side.
export function pushOut(o, p, r) {
  const dx = p.x - o.x, dz = p.z - o.z, s = Math.sin(o.h), c = Math.cos(o.h);
  const f = dx * s - dz * c, t = dx * c + dz * s, cf = Math.max(-o.hl, Math.min(o.hl, f)), ct = Math.max(-o.hw, Math.min(o.hw, t));
  let nf = f - cf, nt = t - ct, d = Math.hypot(nf, nt);
  if (d >= r) return false;
  let gf, gt;
  if (d > 1e-4) { gf = cf + nf / d * r; gt = ct + nt / d * r; }
  else if (o.hl - Math.abs(f) < o.hw - Math.abs(t)) { gf = (f < 0 ? -1 : 1) * (o.hl + r); gt = t; }
  else { gf = f; gt = (t < 0 ? -1 : 1) * (o.hw + r); }
  p.x = o.x + gf * s + gt * c; p.z = o.z - gf * c + gt * s;
  return true;
}

// The player's car against the moving cars, after the car's own step: both are pushed apart and share the blow like two
// cars of about the same weight. Returns the closing speed (m/s) of a fresh hit, 0 when nothing was touched.
// car: js/drive/vehicle.js; me: { hl, hw, mid } half length and width, and how far the box's middle lies ahead of car.x/z.
const box = { x: 0, z: 0, h: 0, hl: 0, hw: 0 };
const MASS = [1480, 1230, 1950, 2300, 2150, 9500, 1560], A = { m: 0, I: 0, x: 0, z: 0, vx: 0, vz: 0, w: 0, dx: 0, dz: 0, dw: 0 }, B = { ...A }, spot = { x: 0, z: 0 };
export const heft = c => c.mass || MASS[c.kind] || (c.hl > 4 ? 9500 : 1500);
function load(o, c) { o.m = heft(c); o.I = c.I || o.m * (c.hl * c.hl + c.hw * c.hw) / 3; o.x = c.x; o.z = c.z; o.vx = c.vx; o.vz = c.vz; o.w = -(c.w || 0); o.dx = o.dz = o.dw = 0; return o; }
export function collideCars(a, b, nx, nz) {
  const p = meeting(a, b); spot.x = p.x; spot.z = p.z; load(A, a); load(B, b); const v = clash(A, B, p.x, p.z, nx, nz); result.a = A; result.b = B; result.x = p.x; result.z = p.z; return v;
}
export const result = { a: A, b: B, x: 0, z: 0 };
export function scrape(c, nx, nz, px, pz) {
  load(A, c); B.m = B.I = 1e12; B.x = px; B.z = pz; B.vx = B.vz = B.w = B.dx = B.dz = B.dw = 0; const l = Math.hypot(nx, nz) || 1, v = clash(A, B, px, pz, nx / l, nz / l, .2, .3);
  if (v) { c.vx += A.dx; c.vz += A.dz; c.w = Math.max(-5, Math.min(5, c.w - A.dw)); } return v;
}
export function blowOn(c, px, pz, nx, nz, dv, kind, other, y = .5) {
  const s = Math.sin(c.h), k = Math.cos(c.h), dx = px - c.x, dz = pz - c.z;
  return { car: c, group: c.group || null, x: dx * k + dz * s, y, z: -(dx * s - dz * k), nx: nx * k + nz * s, ny: 0, nz: -(nx * s - nz * k), dv, other, kind };
}
export function createTosser({ floor, walls, max, tell }) {
  const spare = new Map(), busy = [];
  function take(c, H) {
    if (!solver.make) return null;
    if (busy.length >= max) { const i = busy.findIndex(o => o.toss.still && o.over); if (i < 0) return null; drop(busy[i], true); }
    const key = c.hl.toFixed(2) + c.hw.toFixed(2) + H.toFixed(2), pool = spare.get(key) || spare.set(key, []).get(key), m = heft(c), base = c.base || c.hl * 1.17;
    const own = pool.pop(), b = own || solver.make({ m, h: H * .37, track: c.hw * 1.68, front: base * .47, rear: base * .53, hl: c.hl, hw: c.hw, H, boxy: H > 1.85, hertz: 1.5, floor: (x, z, ref) => floor(x, z, ref) + (b?.lift || 0) }); b.pool = pool; b.left = 0; return b;
  }
  function drop(c, keep) { const i = busy.indexOf(c), b = c.toss; if (i >= 0) busy.splice(i, 1); if (b) { b.event = null; b.pool.push(b); c.toss = null; } if (!keep) { c.over = false; c.ox = c.oz = c.tip = c.high = 0; } }
  function toss(c, H, dx, dz) {
    const s = Math.sin(c.h), k = -Math.cos(c.h), df = dx * s + dz * k, dl = dx * k - dz * s;
    if (!c.toss) {
      if (c.over) return false; const b = take(c, H); if (!b) return false; c.toss = b; busy.push(c); const y = c.y - c.pitch * (c.hl - c.nose); b.lift = Math.max(-1, Math.min(1, y - floor(c.x, c.z, y + .5))); b.start(c.x, y, c.z, c.h, c.vx, c.vz, -(c.w || 0));
      b.event = (lx, y, lf, nl, ny, nf, dv, kind) => tell?.({ car: c, group: c.group || null, x: -lx, y, z: -lf, nx: -nl, ny, nz: -nf, dv, other: null, kind });
    }
    c.toss.struck(df, dl); return true;
  }
  function step(c, dt, flip) {
    const b = c.toss; if (b.still && b.calm > .8 && !b.flip && b.up < .5) { b.over += dt; b.left = 0; } else b.left = Math.min(.1, b.left + dt); while (b.left >= 1 / 120) { b.left -= 1 / 120; b.tumble(1 / 120, walls, .7); }
    if (!b.flip && (flip && b.over > 2.5 || b.up >= .5 && b.calm > 1 && !b.upright)) b.right();
    const o = b.out; c.x = b.x; c.z = b.z; c.h = Math.atan2(Math.sin(Math.PI - o.yaw), Math.cos(Math.PI - o.yaw)); c.vx = b.vx; c.vz = b.vz; c.w = -b.wy; c.ox = o.x - c.x; c.oz = o.z - c.z; c.pitch = Math.tan(Math.max(-1.45, Math.min(1.45, -o.pitch))); c.tip = -o.roll; c.floorY = b.gy; c.high = Math.max(0, b.cy - b.gy - b.h); c.y = o.y + c.pitch * (c.hl - c.nose); c.roll = c.dive = 0;
    c.over = b.up < .5; if (b.upright && !b.flip && Math.hypot(b.wx, b.wz) < 1.2) { c.pitch = Math.tan(-o.pitch); drop(c); return false; } return true;
  }
  function dispose() { for (const c of [...busy]) drop(c); spare.clear(); floor = walls = tell = null; }
  return { toss, step, drop, dispose, get busy() { return busy.length; } };
}
export function strike(car, me, cars, fromX, fromZ, drawn) {
  let worst = 0;
  const gone = Math.hypot(car.x - fromX, car.z - fromZ), steps = gone < 12 ? Math.min(6, Math.ceil(gone / .8)) : 1;
  box.hl = me.hl; box.hw = me.hw; box.h = car.heading;
  const fx = Math.sin(car.heading), fz = -Math.cos(car.heading), lx = -Math.cos(car.heading), lz = -Math.sin(car.heading);
  for (let i = 0; i < cars.length; i++) {
    const o = cars[i];
    if (Math.abs(o.x - car.x) + Math.abs(o.z - car.z) > 14 + gone * 1.5 || me.y !== undefined && Math.abs(o.y - me.y) > 2.5 || !drawn(o.x, o.z)) continue;
    for (let k = 1; k <= Math.max(1, steps); k++) {   // at speed, look at the places between the last frame and this one
      const t = steps < 2 ? 1 : k / steps, px = steps < 2 ? car.x : fromX + (car.x - fromX) * t, pz = steps < 2 ? car.z : fromZ + (car.z - fromZ) * t;
      box.x = px + fx * me.mid; box.z = pz + fz * me.mid;
      if (!overlap(box, o, .02)) continue;
      const nx = touch.nx, nz = touch.nz, depth = touch.depth;
      if (me.body && real.on) { const v = ram(car, me, o, nx, nz, depth, px, pz, fx, fz, lx, lz); if (v > worst) worst = v; break; }
      car.x = px + nx * depth; car.z = pz + nz * depth;
      const wx = fx * car.vx + lx * car.vy, wz = fz * car.vx + lz * car.vy;
      const closing = -((wx - o.vx) * nx + (wz - o.vz) * nz);
      if (closing > 0) {
        const J = closing * 1.15 * .5, ax = nx * J, az = nz * J;
        car.vx += ax * fx + az * fz; car.vy += ax * lx + az * lz;
        // Off-centre blows turn both cars.
        const hx = box.x - nx * me.hw - car.x, hz = box.z - nz * me.hw - car.z;
        car.yawRate += Math.max(-1.6, Math.min(1.6, -(hx * az - hz * ax) * .18));
        o.knock(-ax, -az, box.x, box.z);
        worst = Math.max(worst, closing);
      }
      break;
    }
  }
  return worst;
}
const mine = { m: 0, I: 0, x: 0, z: 0, vx: 0, vz: 0, w: 0, dx: 0, dz: 0, dw: 0 };
export function ram(car, me, o, nx, nz, depth, px, pz, fx, fz, lx, lz, soft = 1) {
  const b = me.body, mo = heft(o), share = o.mode === undefined ? 1 : Math.max(.5, mo / (me.m + mo)), ox = nx * depth * share, oz = nz * depth * share;
  car.x = px + ox; car.z = pz + oz; if (b.wild) { b.x = car.x; b.z = car.z; } if (share < 1 && !o.toss) { o.x -= nx * depth * (1 - share); o.z -= nz * depth * (1 - share); }
  const at = meeting(box, o), hx = at.x, hz = at.z; mine.m = me.m; mine.I = me.I; mine.x = car.x; mine.z = car.z; mine.vx = b.wild ? b.vx : fx * car.vx + lx * car.vy; mine.vz = b.wild ? b.vz : fz * car.vx + lz * car.vy; mine.w = car.yawRate; mine.dx = mine.dz = mine.dw = 0; load(B, o);
  const closing = clash(mine, B, hx, hz, nx, nz, .2, .15); if (!closing) return 0;
  const dx = mine.dx * soft, dz = mine.dz * soft, dv = Math.hypot(dx, dz), even = me.steady?.() || false, hard = Math.max(0, Math.min(1, (dv - (even ? 11 : 5)) / 6)), dw = mine.dw * soft * (even ? hard : .1 + .9 * hard), df = dx * fx + dz * fz, dl = dx * lx + dz * lz;
  if (b.wild) b.hit(hx, b.cy, hz, dx * me.m, 0, dz * me.m); else { car.vx += df; car.vy += dl; const most = 1.6 + 4.4 * hard; car.yawRate = Math.max(-most, Math.min(most, car.yawRate + dw)); if (hard > .5) b.dazed = .8; if (dv > 1.5) { const q = even ? hard : .15 + .85 * hard; b.struck(df * q, dl * q); } }
  o.knock(B.dx, B.dz, hx, hz, -B.dw, box);
  if (dv > 1) { const rx = hx - car.x, rz = hz - car.z; me.hit(rx * lx + rz * lz, .5, rx * fx + rz * fz, nx * lx + nz * lz, 0, nx * fx + nz * fz, dv, 'car', o); }
  return closing;
}
export function aim(car, me, x, z) { box.hl = me.hl; box.hw = me.hw; box.h = car.heading; box.x = x; box.z = z; return box; }
