const { sin, cos, abs, max, min } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const real = { on: !/[?&]physics=0\b/.test(globalThis.location?.search || '') };

export function clash(A, B, px, pz, nx, nz, e = .2, mu = .35) {
  const ax = px - A.x, az = pz - A.z, bx = px - B.x, bz = pz - B.z;
  const vx = A.vx + A.w * az - B.vx - B.w * bz, vz = A.vz - A.w * ax - B.vz + B.w * bx, vn = vx * nx + vz * nz;
  if (vn >= 0) return 0;
  const an = az * nx - ax * nz, bn = bz * nx - bx * nz, bounce = -vn < 1 ? 0 : e;
  const J = -(1 + bounce) * vn / (1 / A.m + 1 / B.m + an * an / A.I + bn * bn / B.I);
  const tx = -nz, tz = nx, at = az * tx - ax * tz, bt = bz * tx - bx * tz, vt = vx * tx + vz * tz;
  const F = clamp(-vt / (1 / A.m + 1 / B.m + at * at / A.I + bt * bt / B.I), -mu * J, mu * J), jx = J * nx + F * tx, jz = J * nz + F * tz;
  A.dx = jx / A.m; A.dz = jz / A.m; A.dw = (az * jx - ax * jz) / A.I;
  B.dx = -jx / B.m; B.dz = -jz / B.m; B.dw = -(bz * jx - bx * jz) / B.I;
  return -vn;
}

const spot = { x: 0, z: 0 };
export function meeting(a, b) {
  let n = 0, x = 0, z = 0;
  for (let k = 0; k < 2; k++) {
    const p = k ? b : a, q = k ? a : b, s = sin(p.h), c = -cos(p.h), t = sin(q.h), d = -cos(q.h);
    for (let i = 0; i < 4; i++) {
      const f = i < 2 ? p.hl : -p.hl, l = i & 1 ? p.hw : -p.hw, wx = p.x + s * f - c * l, wz = p.z + c * f + s * l, ex = wx - q.x, ez = wz - q.z;
      if (abs(ex * t + ez * d) < q.hl + .15 && abs(-ex * d + ez * t) < q.hw + .15) { n++; x += wx; z += wz; }
    }
  }
  if (n) { spot.x = x / n; spot.z = z / n; } else { spot.x = (a.x + b.x) / 2; spot.z = (a.z + b.z) / 2; }
  return spot;
}

export const solver = { make: null };
