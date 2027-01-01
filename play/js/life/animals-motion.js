import { HEAD, ROW } from './animals-draw.js';

const RAD = Math.PI / 180;

export function rig(skeletons, clips) {
  const out = {};
  for (const [key, s] of Object.entries(skeletons)) {
    const n = s.names.length, ix = {}, at = new Float32Array(n * 3), arm = new Float32Array(n * 3), up = Int8Array.from(s.parent);
    s.names.forEach((k, i) => { ix[k] = i; });
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { at[i * 3 + k] = s.at[i][k]; arm[i * 3 + k] = s.at[i][k] - (up[i] < 0 ? 0 : s.at[up[i]][k]); }
    const moves = {};
    for (const [name, c] of Object.entries(clips[key] || {})) {
      const w = 3 + n * 3, d = new Float32Array(w * c.n), m = 3 + c.b.length * 3;
      for (let f = 0; f < c.n; f++) { for (let k = 0; k < 3; k++) d[f * w + k] = c.d[f * m + k] * 1e-4; c.b.forEach((b, j) => { for (let k = 0; k < 3; k++) d[f * w + 3 + b * 3 + k] = c.d[f * m + 3 + j * 3 + k] * .1 * RAD; }); }
      moves[name] = { n: c.n, len: c.len, loop: !!c.loop, speed: c.speed, d, w };
    }
    out[key] = { key, n, ix, at, arm, up, moves, size: s.size, neck: s.names.filter(k => k.startsWith('neck') || k === 'head').map(k => ix[k]) };
  }
  return out;
}

export class Pose {
  constructor(skel) { this.s = skel; this.v = new Float32Array(3 + skel.n * 3); this.q = new Float32Array(skel.n * 4); this.p = new Float32Array(skel.n * 3); }
  clear() { this.v.fill(0); return this; }
  add(name, t, k = 1) {
    const c = this.s.moves[name]; if (!c || k <= .001) return this;
    let f = t / c.len; f = c.loop ? (f - Math.floor(f)) * c.n : Math.min(.99999, Math.max(0, f)) * (c.n - 1);
    const a = Math.floor(f), b = c.loop ? (a + 1) % c.n : Math.min(c.n - 1, a + 1), u = f - a, d = c.d, w = c.w, v = this.v;
    for (let i = 0, x = a * w, y = b * w; i < w; i++, x++, y++) v[i] += k * (d[x] + (d[y] - d[x]) * u);
    return this;
  }
  turn(bone, pitch, yaw = 0, roll = 0) { const i = 3 + bone * 3, v = this.v; v[i] += pitch; v[i + 1] += yaw; v[i + 2] += roll; }
  look(yaw, pitch) { const b = this.s.neck, n = b.length; for (let i = 0; i < n; i++) { const w = (i + 1) * 2 / (n * (n + 1)); this.turn(b[i], pitch * w, yaw * w); } }
  write(out, row, x, y, z, size, q0) {
    const { n, up, arm, at } = this.s, { v, q, p } = this, o = row * ROW + HEAD * 4;
    for (let i = 0; i < n; i++) {
      const a = v[3 + i * 3] * .5, b = v[4 + i * 3] * .5, c = v[5 + i * 3] * .5, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sc = Math.sin(c), cc = Math.cos(c);
      const lx = cb * sa * cc + sb * ca * sc, ly = sb * ca * cc - cb * sa * sc, lz = cb * ca * sc - sb * sa * cc, lw = cb * ca * cc + sb * sa * sc;
      const u = up[i]; let px, py, pz, pw, ox, oy, oz, ax = arm[i * 3], ay = arm[i * 3 + 1], az = arm[i * 3 + 2];
      if (u < 0) { px = q0[0]; py = q0[1]; pz = q0[2]; pw = q0[3]; ox = oy = oz = 0; ax += v[0]; ay += v[1]; az += v[2]; }
      else { px = q[u * 4]; py = q[u * 4 + 1]; pz = q[u * 4 + 2]; pw = q[u * 4 + 3]; ox = p[u * 3]; oy = p[u * 3 + 1]; oz = p[u * 3 + 2]; }
      const qx = pw * lx + px * lw + py * lz - pz * ly, qy = pw * ly - px * lz + py * lw + pz * lx, qz = pw * lz + px * ly - py * lx + pz * lw, qw = pw * lw - px * lx - py * ly - pz * lz;
      let tx = 2 * (py * az - pz * ay), ty = 2 * (pz * ax - px * az), tz = 2 * (px * ay - py * ax);
      const gx = ox + ax + pw * tx + py * tz - pz * ty, gy = oy + ay + pw * ty + pz * tx - px * tz, gz = oz + az + pw * tz + px * ty - py * tx;
      q[i * 4] = qx; q[i * 4 + 1] = qy; q[i * 4 + 2] = qz; q[i * 4 + 3] = qw; p[i * 3] = gx; p[i * 3 + 1] = gy; p[i * 3 + 2] = gz;
      const rx = at[i * 3], ry = at[i * 3 + 1], rz = at[i * 3 + 2];
      tx = 2 * (qy * rz - qz * ry); ty = 2 * (qz * rx - qx * rz); tz = 2 * (qx * ry - qy * rx);
      const k = o + i * 8;
      out[k] = qx; out[k + 1] = qy; out[k + 2] = qz; out[k + 3] = qw;
      out[k + 4] = gx - (rx + qw * tx + qy * tz - qz * ty); out[k + 5] = gy - (ry + qw * ty + qz * tx - qx * tz); out[k + 6] = gz - (rz + qw * tz + qx * ty - qy * tx); out[k + 7] = 1;
    }
    const h = row * ROW; out[h] = x; out[h + 1] = y; out[h + 2] = z; out[h + 3] = size;
  }
}

export function facing(out, yaw, pitch = 0, roll = 0) {
  const a = pitch * .5, b = -yaw * .5, c = roll * .5, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b), sc = Math.sin(c), cc = Math.cos(c);
  out[0] = cb * sa * cc + sb * ca * sc; out[1] = sb * ca * cc - cb * sa * sc; out[2] = cb * ca * sc - sb * sa * cc; out[3] = cb * ca * cc + sb * sa * sc; return out;
}
