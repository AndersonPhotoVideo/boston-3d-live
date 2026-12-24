// Boxes on the road: do two of them touch, and what happens when the player's car hits one of the cars. No three.js.
// A box is { x, z, h (0 = -z, clockwise), hl, hw }: centre, heading, half length, half width.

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
  return true;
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
export function strike(car, me, cars, fromX, fromZ) {
  let worst = 0;
  const gone = Math.hypot(car.x - fromX, car.z - fromZ), steps = gone < 12 ? Math.min(6, Math.ceil(gone / .8)) : 1;
  box.hl = me.hl; box.hw = me.hw; box.h = car.heading;
  const fx = Math.sin(car.heading), fz = -Math.cos(car.heading), lx = -Math.cos(car.heading), lz = -Math.sin(car.heading);
  for (let i = 0; i < cars.length; i++) {
    const o = cars[i];
    if (Math.abs(o.x - car.x) + Math.abs(o.z - car.z) > 14 + gone * 1.5 || me.y !== undefined && Math.abs(o.y - me.y) > 2.5) continue;
    for (let k = 1; k <= Math.max(1, steps); k++) {   // at speed, look at the places between the last frame and this one
      const t = steps < 2 ? 1 : k / steps, px = steps < 2 ? car.x : fromX + (car.x - fromX) * t, pz = steps < 2 ? car.z : fromZ + (car.z - fromZ) * t;
      box.x = px + fx * me.mid; box.z = pz + fz * me.mid;
      if (!overlap(box, o, .02)) continue;
      const nx = touch.nx, nz = touch.nz, depth = touch.depth;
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
