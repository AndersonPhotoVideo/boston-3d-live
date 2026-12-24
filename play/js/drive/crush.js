const { abs, max, min, hypot, floor } = Math;
const smooth = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const tri = x => abs(x - floor(x) - .5) * 2;
export const grain = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - floor(v); };

export function skin({ P, N, C, stride, I, part }) {
  return { n: P.length / 3, P, N, C, stride, I, part: part || new Uint8Array(P.length / 3) };
}

function grow(S, count) {
  if (count * 3 <= S.P.length) return; const room = Math.ceil(count * 1.15) + 64;
  for (const [k, w] of [['P', 3], ['N', 3], ['C', S.stride], ['part', 1]]) { const a = new S[k].constructor(room * w); a.set(S[k].subarray(0, S.n * w)); S[k] = a; }
}

export function* refine(S, cut, rounds = 1, most = 65000) {
  let todo = null; for (let r = 0; r < rounds; r++) {
    const I = S.I, seen = new Map(), next = [], count = todo ? todo.length : I.length / 3; let any = false;
    const split = (a, b) => {
      if (a > b) { const t = a; a = b; b = t; } const P = S.P, t = cut(P[a * 3], P[a * 3 + 1], P[a * 3 + 2], P[b * 3], P[b * 3 + 1], P[b * 3 + 2]); if (!(t > 0 && t < 1)) return -1;
      const key = a * 262144 + b, was = seen.get(key); if (was !== undefined) return was; let m = -1;
      {
        grow(S, S.n + 1); m = S.n++; any = true; const Q = S.P, N = S.N, C = S.C, w = S.stride;
        for (let k = 0; k < 3; k++) Q[m * 3 + k] = Q[a * 3 + k] + (Q[b * 3 + k] - Q[a * 3 + k]) * t;
        const x = N[a * 3] * (1 - t) + N[b * 3] * t, y = N[a * 3 + 1] * (1 - t) + N[b * 3 + 1] * t, z = N[a * 3 + 2] * (1 - t) + N[b * 3 + 2] * t, l = hypot(x, y, z) || 1; N[m * 3] = x / l; N[m * 3 + 1] = y / l; N[m * 3 + 2] = z / l;
        for (let k = 0; k < w; k++) C[m * w + k] = w === 4 && k === 0 ? C[b * w] : C[a * w + k] + (C[b * w + k] - C[a * w + k]) * t;
        S.part[m] = S.part[a];
      }
      seen.set(key, m); return m;
    };
    const put = (i, a, b, c, ...more) => { I[i] = a; I[i + 1] = b; I[i + 2] = c; next.push(i); for (let q = 0; q < more.length; q += 3) { next.push(I.length); I.push(more[q], more[q + 1], more[q + 2]); } };
    for (let e = 0; e < count; e++) {
      if (!(e & 511)) yield;
      const i = todo ? todo[e] : e * 3, a = I[i], b = I[i + 1], c = I[i + 2], ab = split(a, b), bc = split(b, c), ca = split(c, a), n = (ab >= 0) + (bc >= 0) + (ca >= 0);
      if (!n) continue;
      if (n === 3) put(i, a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
      else if (n === 1) { if (ab >= 0) put(i, a, ab, c, ab, b, c); else if (bc >= 0) put(i, a, b, bc, a, bc, c); else put(i, a, b, ca, ca, b, c); }
      else if (ab < 0) put(i, c, ca, bc, ca, a, bc, a, b, bc); else if (bc < 0) put(i, a, ab, ca, ab, b, ca, b, c, ca); else put(i, b, bc, ab, bc, c, ab, c, a, ab);
    }
    todo = next; if (!any || S.n > most) break;
  }
}
export const across = (axis, at, inside) => (ax, ay, az, bx, by, bz) => {
  const u = axis === 0 ? ax : axis === 1 ? ay : az, v = axis === 0 ? bx : axis === 1 ? by : bz; if ((u - at) * (v - at) >= 0 || abs(u - at) < .004 || abs(v - at) < .004) return 0;
  return inside((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2) ? (at - u) / (v - u) : 0;
};
export const finer = (h, size) => (ax, ay, az, bx, by, bz) => {
  const dx = bx - ax, dy = by - ay, dz = bz - az, l = dx * dx + dy * dy + dz * dz; if (l < size * size) return 0;
  const x = (ax + bx) / 2 - h.x, y = (ay + by) / 2 - h.y, z = (az + bz) / 2 - h.z, t = x * h.dx + y * h.dy + z * h.dz, r = hypot(x - h.dx * t, y - h.dy * t, z - h.dz * t);
  return t < h.long * 1.05 && r < h.r1 * 1.02 ? .5 : 0;
};

let fx = 0, fy = 0, fz = 0;
const spared = (list, x, y, z) => { let k = 1; for (const w of list) { if (x * w.side < w.x - .24) continue; const d = hypot(z - w.z, y - w.r) - w.r * 1.13; if (d < .2) k = min(k, smooth(d / .2)); } return k; };
function field(h, px, py, pz) {
  const x = px - h.x, y = py - h.y, z = pz - h.z, t = x * h.dx + y * h.dy + z * h.dz, lx = x - h.dx * t, ly = y - h.dy * t, lz = z - h.dz * t, r = hypot(lx, ly * h.squat, lz);
  fx = fy = fz = 0; if (t > h.long || r > h.r1) return 0;
  const w = 1 - smooth((r - h.r0) / (h.r1 - h.r0)), q = t < 0 ? 1 : 1 - t / h.long, s = -h.dz * lx + h.dx * lz;
  const f1 = tri(t * h.fold + tri(s * .85 + h.seed) * .7 + ly * .4 + h.seed), f2 = tri(s * 1.5 + t * .6 + h.seed * 1.7 + ly * .7), f3 = tri(ly * 1.7 + s * .5 + h.seed * 2.3);
  const k = w * (t < 0 ? 1 : q), a = h.crease * w * min(1, q * 2.2), push = h.depth * k * (.86 + .28 * f2) + a * (f2 * .9 + f3 * .7 - .8), up = a * h.lift * (f1 - .28) * smooth((py - .45) / .35), out = a * .55 * (f3 - .5);
  fx = h.dx * push - h.dz * out; fy = h.dy * push + up; fz = h.dz * push + h.dx * out; if (h.wheels) { const g = spared(h.wheels, px, py, pz); fx *= g; fy *= g; fz *= g; } return k;
}

export function* press(S, h, wheels) {
  h = { ...h, wheels };
  const { P, N } = S, e = .012; let moved = 0; const R = hypot(h.r1 / Math.min(1, h.squat), h.long) + .1;
  for (let i = 0; i < S.n; i++) {
    if (!(i & 255)) yield;
    const o = i * 3, x = P[o], y = P[o + 1], z = P[o + 2]; if (abs(x - h.x) > R || abs(z - h.z) > R) continue;
    if (!field(h, x, y, z) && !fx && !fz) continue; let dx = fx, dy = fy, dz = fz; moved++;
    field(h, x + e, y, z); const ax = 1 + (fx - dx) / e, ay = (fy - dy) / e, az = (fz - dz) / e;
    field(h, x, y + e, z); const bx = (fx - dx) / e, by = 1 + (fy - dy) / e, bz = (fz - dz) / e;
    field(h, x, y, z + e); const cx = (fx - dx) / e, cy = (fy - dy) / e, cz = 1 + (fz - dz) / e;
    const nx = N[o], ny = N[o + 1], nz = N[o + 2], mx = (by * cz - bz * cy) * nx + (cy * az - cz * ay) * ny + (ay * bz - az * by) * nz, my = (bz * cx - bx * cz) * nx + (cz * ax - cx * az) * ny + (az * bx - ax * bz) * nz, mz = (bx * cy - by * cx) * nx + (cx * ay - cy * ax) * ny + (ax * by - ay * bx) * nz, l = hypot(mx, my, mz);
    if (l > 1e-5) { N[o] = mx / l; N[o + 1] = my / l; N[o + 2] = mz / l; }
    for (const w of wheels) {
      const hit = (qx, qy, qz) => abs(qx) > w.x - .22 && (qz - w.z) ** 2 + (qy - w.r) ** 2 < (w.r * 1.1) ** 2 && qx * w.side > 0;
      if (!hit(x + dx, y + dy, z + dz)) continue; if (hit(x, y, z)) { dx = dy = dz = 0; break; }
      let lo = 0, hi = 1; for (let k = 0; k < 5; k++) { const m = (lo + hi) / 2; if (hit(x + dx * m, y + dy * m, z + dz * m)) hi = m; else lo = m; } dx *= lo; dy *= lo; dz *= lo;
    }
    P[o] = x + dx; P[o + 1] = max(.06, y + dy); P[o + 2] = z + dz;
  }
  return moved;
}

export function* lift(S, id, dark) {
  const { P, N, C, part, I, stride: w } = S, map = new Map(), order = [], J = [], edge = new Set(), key = i => ((Math.round(P[i * 3] * 2000) + 40000) * 131072 + Math.round(P[i * 3 + 1] * 2000) + 40000) * 131072 + Math.round(P[i * 3 + 2] * 2000) + 40000;
  for (let i = 0; i < I.length; i += 3) if (part[I[i]] === id) for (let k = 0; k < 3; k++) { const v = I[i + k]; let m = map.get(v); if (m === undefined) { m = order.length; map.set(v, m); order.push(v); } J.push(m); }
  yield; if (!J.length) return null; const n = order.length, out = { n, P: new Float32Array(n * 3), N: new Float32Array(n * 3), C: new Uint8Array(n * w), stride: w, I: J, part: new Uint8Array(n) };
  order.forEach((v, m) => { for (let k = 0; k < 3; k++) { out.P[m * 3 + k] = P[v * 3 + k]; out.N[m * 3 + k] = N[v * 3 + k]; } for (let k = 0; k < w; k++) out.C[m * w + k] = C[v * w + k]; });
  if (!dark) { S.I = I.filter((v, i) => part[I[i - i % 3]] !== id); return out; }
  yield; for (let i = 0; i < S.n; i++) { if (!(i & 1023)) yield; if (part[i] !== id) edge.add(key(i)); }
  for (const v of order) { if (!edge.has(key(v))) { P[v * 3] -= N[v * 3] * .045; P[v * 3 + 1] -= N[v * 3 + 1] * .045; P[v * 3 + 2] -= N[v * 3 + 2] * .045; } dark(C, v * w); }
  for (const v of order) part[v] = 0;
  return out;
}

export function* tag(S, rule) {
  const { P, N, C, I, stride: w } = S, twin = new Map(), first = S.n; let a, b, c;
  const ids = new Uint8Array(I.length / 3);
  for (let i = 0; i < I.length; i += 3) {
    if (!(i % 3072)) yield;
    a = I[i] * 3; b = I[i + 1] * 3; c = I[i + 2] * 3;
    ids[i / 3] = rule((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3, N[a] + N[b] + N[c], N[a + 1] + N[b + 1] + N[c + 1], N[a + 2] + N[b + 2] + N[c + 2], C, I[i + 2] * w);
  }
  for (let i = 0; i < I.length; i++) {
    if (!(i & 4095)) yield;
    const id = ids[(i / 3) | 0]; if (!id) continue; const v = I[i], key = v * 16 + id; let m = twin.get(key);
    if (m === undefined) { grow(S, S.n + 1); m = S.n++; for (const [k, s] of [['P', 3], ['N', 3], ['C', w]]) for (let q = 0; q < s; q++) S[k][m * s + q] = S[k][v * s + q]; S.part[m] = id; twin.set(key, m); }
    I[i] = m;
  }
  return S.n - first;
}

export function* facet(S, near, amount) {
  const { I } = S, w = S.stride;
  for (let i = 0; i < I.length; i += 3) {
    if (!(i % 3072)) yield;
    const P = S.P, a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = near((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3) * amount; if (k < .05) continue;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = hypot(x, y, z); if (l < 1e-7) continue; x /= l; y /= l; z /= l;
    for (let q = 0; q < 3; q++) {
      const v = I[i + q]; grow(S, S.n + 1); const m = S.n++, N = S.N, o = m * 3, f = x * N[v * 3] + y * N[v * 3 + 1] + z * N[v * 3 + 2] < 0 ? -k : k; for (let e = 0; e < 3; e++) S.P[o + e] = S.P[v * 3 + e]; for (let e = 0; e < w; e++) S.C[m * w + e] = S.C[v * w + e]; S.part[m] = S.part[v];
      const nx = N[v * 3] * (1 - k) + x * f, ny = N[v * 3 + 1] * (1 - k) + y * f, nz = N[v * 3 + 2] * (1 - k) + z * f, n = hypot(nx, ny, nz) || 1; N[o] = nx / n; N[o + 1] = ny / n; N[o + 2] = nz / n; I[i + q] = m;
    }
  }
}

export function* cracks(S, keep, wide) {
  const { I } = S, seen = new Set(), end = I.length, w = S.stride;
  for (let i = 0; i < end; i += 3) for (let q = 0; q < 3; q++) {
    if (!q && !(i % 768)) yield;
    const P = S.P, N = S.N, a = I[i + q], b = I[i + (q + 1) % 3], c = I[i + (q + 2) % 3], x = P[a * 3], y = P[a * 3 + 1], z = P[a * 3 + 2], u = P[b * 3], v = P[b * 3 + 1], t = P[b * 3 + 2], g = grain(Math.round((x + u) * 300), Math.round((y + v) * 300), Math.round((z + t) * 300)), id = a < b ? a * 262144 + b : b * 262144 + a;
    if (seen.has(id) || !keep((x + u) / 2, (y + v) / 2, (z + t) / 2, N[a * 3], g)) continue; seen.add(id);
    let mx = P[c * 3] - (x + u) / 2, my = P[c * 3 + 1] - (y + v) / 2, mz = P[c * 3 + 2] - (z + t) / 2; const ex = u - x, ey = v - y, ez = t - z, e = ex * ex + ey * ey + ez * ez || 1, k = (mx * ex + my * ey + mz * ez) / e; mx -= ex * k; my -= ey * k; mz -= ez * k; const l = hypot(mx, my, mz) || 1, r = wide * (.5 + g) / l;
    grow(S, S.n + 4); const m = S.n; S.n += 4; [[a, 0], [b, 0], [b, 1], [a, 1]].forEach(([o, side], j) => { const at = (m + j) * 3; for (let n = 0; n < 3; n++) { S.P[at + n] = S.P[o * 3 + n] + S.N[o * 3 + n] * .003 + (side ? [mx, my, mz][n] * r : 0); S.N[at + n] = S.N[o * 3 + n]; } for (let n = 0; n < w; n++) S.C[(m + j) * w + n] = n < 3 ? 245 : n === 7 ? 130 + 90 * g : n === 4 ? 150 : S.C[o * w + n]; });
    I.push(m, m + 1, m + 2, m, m + 2, m + 3);
  }
}

export function* mark(S, h, reach, f) {
  for (let i = 0; i < S.n; i++) { if (!(i & 2047)) yield; const o = i * 3, x = S.P[o] - h.x, y = S.P[o + 1] - h.y, z = S.P[o + 2] - h.z, d = hypot(x, y, z); if (d < reach) f(S.C, i * S.stride, 1 - d / reach, S.P[o], S.P[o + 1], S.P[o + 2]); }
}
export const bytes = S => S.n * (S.stride === 4 ? 16 : 26) + S.I.length * 2;
export { smooth, max, min };
