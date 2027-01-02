const { min, max, exp, floor, abs, sin, cos, sqrt } = Math;

export function createField(N, CELL, { turns = 12, still = .9, curl = .28 } = {}) {
  const S = N * N, make = () => new Float32Array(S);
  let u = make(), v = make(), u1 = make(), v1 = make(), p = make(), p1 = make();
  const gap = make(), spin = make(), grow = make(), solid = new Uint8Array(S);
  let i0 = 0, j0 = 0, carU = 0, carV = 0, hull = false, moving = 0;
  const INV = 1 / CELL;

  function clear() { for (const a of [u, v, p, grow]) a.fill(0); moving = 0; }
  function slide(a, b, di, dj) {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = i + di, y = j + dj;
      b[j * N + i] = x < 0 || y < 0 || x >= N || y >= N ? 0 : a[y * N + x];
    }
  }
  function move(x, z) {
    const i = floor(x * INV) - (N >> 1), j = floor(z * INV) - (N >> 1), di = i - i0, dj = j - j0;
    if (!di && !dj) return;
    i0 = i; j0 = j;
    if (abs(di) >= N || abs(dj) >= N) { clear(); return; }
    if (!moving) return;
    slide(u, u1, di, dj); slide(v, v1, di, dj); slide(p, p1, di, dj);
    let t = u; u = u1; u1 = t; t = v; v = v1; v1 = t; t = p; p = p1; p1 = t;
  }
  function splat(x, z, r, fn) {
    const a = x * INV - i0 - .5, b = z * INV - j0 - .5, w = r * INV;
    for (let j = max(1, floor(b - w)); j <= min(N - 2, b + w + 1); j++) for (let i = max(1, floor(a - w)); i <= min(N - 2, a + w + 1); i++) {
      const d = 1 - ((i - a) ** 2 + (j - b) ** 2) / (w * w);
      if (d > 0) fn(j * N + i, d * d);
    }
  }
  let pu = 0, pv = 0, pg = 0;
  const shove = (k, d) => { u[k] += (pu - u[k]) * d; v[k] += (pv - v[k]) * d; }, puff = (k, d) => { grow[k] += pg * d; };
  function stir(x, z, vx, vz, r) { pu = vx; pv = vz; splat(x, z, r, shove); moving = 1; }
  function swell(x, z, k, r) { pg = k; splat(x, z, r, puff); moving = 1; }
  function body(x, z, heading, hl, hw, vx, vz) {
    solid.fill(0); hull = true; carU = vx; carV = vz;
    const s = sin(heading), c = cos(heading), R = hl + hw, a = x * INV - i0 - .5, b = z * INV - j0 - .5, w = R * INV;
    for (let j = max(1, floor(b - w)); j <= min(N - 2, b + w + 1); j++) for (let i = max(1, floor(a - w)); i <= min(N - 2, a + w + 1); i++) {
      const dx = (i - a) * CELL, dz = (j - b) * CELL;
      if (abs(dx * s - dz * c) < hl && abs(dx * c + dz * s) < hw) solid[j * N + i] = 1;
    }
    if (vx * vx + vz * vz > 1) moving = 1;
  }
  function read(a, x, y) {
    x = min(N - 1.001, max(0, x)); y = min(N - 1.001, max(0, y));
    const i = x | 0, j = y | 0, f = x - i, g = y - j, k = j * N + i;
    return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + N] * (1 - f) + a[k + N + 1] * f) * g;
  }
  function drag() { if (hull) for (let k = 0; k < S; k++) if (solid[k]) { u[k] = carU; v[k] = carV; } }
  function step(dt) {
    if (!moving) return 0;
    const back = dt * INV, keep = exp(-still * dt), half = .5 * INV, omega = 1.6;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const k = j * N + i, x = i - u[k] * back, y = j - v[k] * back;
      u1[k] = read(u, x, y) * keep; v1[k] = read(v, x, y) * keep;
    }
    let t = u; u = u1; u1 = t; t = v; v = v1; v1 = t;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; spin[k] = (v[k + 1] - v[k - 1] - u[k + N] + u[k - N]) * half; }
    for (let j = 2; j < N - 2; j++) for (let i = 2; i < N - 2; i++) {
      const k = j * N + i, x = abs(spin[k + 1]) - abs(spin[k - 1]), y = abs(spin[k + N]) - abs(spin[k - N]), l = sqrt(x * x + y * y) + 1e-4, f = curl * spin[k] * CELL * dt * 6 / l;
      u[k] += y * f; v[k] -= x * f;
    }
    drag();
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; gap[k] = ((u[k + 1] - u[k - 1] + v[k + N] - v[k - N]) * .5 * CELL - grow[k] * CELL * CELL); }
    for (let n = 0; n < turns; n++) for (let red = 0; red < 2; red++) for (let j = 1; j < N - 1; j++) for (let i = 1 + (j + red & 1); i < N - 1; i += 2) {
      const k = j * N + i; p[k] += omega * ((p[k - 1] + p[k + 1] + p[k - N] + p[k + N] - gap[k]) * .25 - p[k]);
    }
    let top = 0;
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const k = j * N + i; u[k] -= (p[k + 1] - p[k - 1]) * half; v[k] -= (p[k + N] - p[k - N]) * half;
      const e = u[k] * u[k] + v[k] * v[k]; if (e > top) top = e;
    }
    drag(); grow.fill(0); hull = false;
    if (top < 4e-4) clear();
    return top;
  }
  return {
    move, stir, swell, hull: body, step, clear,
    at(x, z, out) { const a = x * INV - i0 - .5, b = z * INV - j0 - .5; if (!moving || a < 0 || b < 0 || a > N - 1 || b > N - 1) { out.x = out.z = 0; return out; } out.x = read(u, a, b); out.z = read(v, a, b); return out; },
    leak(i, j) { const k = j * N + i; return (u[k + 1] - u[k - 1] + v[k + N] - v[k - N]) * .5 * INV; },
    get live() { return !!moving; },
  };
}
