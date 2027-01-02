import { HEAD_TEXELS } from '../life/people-draw.js';

const { hypot, max, min, sqrt } = Math;
const ROW = 168, AT = HEAD_TEXELS * 4;
const PARTS = [['belly', 0, 1, .165], ['chest', 1, 2, .160], ['head', 3, 4, .112], ['armL', 5, 6, .062], ['armL', 6, 7, .050], ['armR', 8, 9, .062], ['armR', 9, 10, .050], ['legL', 11, 12, .088], ['legL', 12, 13, .064], ['legR', 15, 16, .088], ['legR', 16, 17, .064], ['chest', 5, 8, .085]];

export function createHull(people) {
  const P = PARTS.map(([part, , , r]) => ({ part, r, a: [0, 0, 0], b: [0, 0, 0] })), out = { part: '', t: 0, x: 0, y: 0, z: 0 };
  function joint(o, a, k, b, up = 0, d = people.D.data) {
    const J = a.B.J, i = k + b * 8, x = J[b * 3], y = J[b * 3 + 1] + up, z = J[b * 3 + 2], qx = d[i], qy = d[i + 1], qz = d[i + 2], qw = d[i + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x), s = a.size;
    o[0] = a.x + (x + qw * tx + qy * tz - qz * ty + d[i + 4]) * s; o[1] = a.y + (y + qw * ty + qz * tx - qx * tz + d[i + 5]) * s; o[2] = a.z + (z + qw * tz + qx * ty - qy * tx + d[i + 6]) * s;
  }
  function wrap(a, to = P, d = people.D?.data) {
    if (!d || !(a.row >= 0) || !a.B?.J) return null;
    const k = a.row * ROW + AT, wide = a.def?.hull || 1;
    PARTS.forEach(([part, i, j, r], n) => { const p = to[n], body = n < 2; joint(p.a, a, k, i, part === 'head' ? .04 : 0, d); joint(p.b, a, k, j, part === 'head' ? .11 : n === 1 ? .04 : 0, d); p.part = part; p.r = r * a.size * (body ? wide : 1); });
    return to;
  }
  function ray(a, ox, oy, oz, dx, dy, dz, pad = 0) {
    const parts = wrap(a); if (!parts) return null; let best = 1e9, who = null;
    for (const p of parts) {
      const bx = p.b[0] - p.a[0], by = p.b[1] - p.a[1], bz = p.b[2] - p.a[2], wx = ox - p.a[0], wy = oy - p.a[1], wz = oz - p.a[2], e = bx * bx + by * by + bz * bz || 1e-6, f = bx * dx + by * dy + bz * dz, c = dx * wx + dy * wy + dz * wz, g = bx * wx + by * wy + bz * wz, m = e - f * f;
      let u = m > 1e-6 ? (g - f * c) / m : 0; u = max(0, min(1, u)); let t = u * f - c; if (t < 0) t = 0; u = max(0, min(1, (g + t * f) / e)); t = max(0, u * f - c);
      const l = hypot(wx + dx * t - bx * u, wy + dy * t - by * u, wz + dz * t - bz * u), r = p.r + pad; if (l > r) continue; const hit = max(0, t - sqrt(r * r - l * l)); if (hit < best) { best = hit; who = p; }
    }
    if (!who) return null; out.part = who.part; out.t = best; out.x = ox + dx * best; out.y = oy + dy * best; out.z = oz + dz * best; return out;
  }
  return { wrap, ray };
}
