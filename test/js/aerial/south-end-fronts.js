const HOMES = new Set(['northeastern', 'southend']);
const SHORT = 3, DEEP = 2.6, MOST = 18;

function spans(P) {
  const n = P.length;
  let A = 0;
  for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; A += p[0] * q[1] - q[0] * p[1]; }
  const way = Math.sign(A);
  const E = P.map((p, i) => { const q = P[(i + 1) % n], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z) || 1; return { l, x: x / l, z: z / l }; });
  const axes = E.filter(e => e.l >= 5);
  let best = null;
  for (let i = 0; i < n; i++) for (let k = 2; k <= Math.min(MOST, n - 2); k++) {
    const last = E[(i + k - 1) % n];
    if (last.l >= SHORT) break;
    if (E[i].l >= SHORT) break;
    const a = P[i], b = P[(i + k) % n], x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z);
    if (l < 2.4 || best && l <= best.l) continue;
    const u = [x / l, z / l];
    let ok = true, bend = true, far = 0;
    for (let j = 0; j < k && ok; j++) {
      const e = E[(i + j) % n], p = P[(i + j) % n];
      if (e.x * u[0] + e.z * u[1] < -.05) ok = false;
      const out = way * ((p[0] - a[0]) * u[1] - (p[1] - a[1]) * u[0]);
      if (out < -.35 || out > DEEP) ok = false;
      far = Math.max(far, out);
      if (j) { const o = E[(i + j - 1) % n]; if (e.x * o.x + e.z * o.z < .34) bend = false; }
    }
    if (!ok || far < .25) continue;
    const square = axes.some(e => { const c = Math.abs(e.x * u[0] + e.z * u[1]); return c > .978 || c < .21; });
    if (square ? !(bend && k > 2 || k > 3) : !(bend && k > 2)) continue;
    best = { i, k, l };
  }
  return best;
}

export function squareFronts(data, home) {
  if (!HOMES.has(home)) return 0;
  let count = 0;
  for (const b of data.buildings) {
    const f = b[8];
    if (b[7] || b[1] > .2 || b[0] < 9 || b[0] > 27 || f.length < 14) continue;
    let P = [];
    for (let i = 0; i < f.length; i += 2) if (!P.length || Math.hypot(f[i] - P.at(-1)[0], f[i + 1] - P.at(-1)[1]) > .05) P.push([f[i], f[i + 1]]);
    if (Math.hypot(P[0][0] - P.at(-1)[0], P[0][1] - P.at(-1)[1]) < .05) P.pop();
    let size = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; size += (p[0] * q[1] - q[0] * p[1]) / 2; }
    if (Math.abs(size) < 45 || Math.abs(size) > 1100) continue;
    let cut = 0;
    for (let s; cut < 9 && P.length > 4 && (s = spans(P)); cut++) {
      const gone = new Set(Array.from({ length: s.k - 1 }, (_, j) => (s.i + j + 1) % P.length));
      P = P.filter((_, i) => !gone.has(i));
    }
    if (Math.abs(size) < 420) for (let k = 1; k < 4; k++) for (let i = 0; i < P.length && P.length > 3 + k; i++) {
      const n = P.length, a = P[(i + n - 1) % n], p = P[i], q = P[(i + k) % n], c = P[(i + k + 1) % n];
      const u = [p[0] - a[0], p[1] - a[1]], v = [c[0] - q[0], c[1] - q[1]], w = [q[0] - p[0], q[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), lw = Math.hypot(...w);
      if (lu < 4.5 || lv < 4.5 || lw > (k > 1 ? 5.6 : 4.6) || lw < .1 || Math.abs(u[0] * v[0] + u[1] * v[1]) > .35 * lu * lv) continue;
      const slant = (u[0] * w[0] + u[1] * w[1]) / lu / lw, cross = u[0] * v[1] - u[1] * v[0];
      if (slant < .25 || slant > .97 || (u[0] * w[1] - u[1] * w[0]) * cross < 0 || Math.sign(cross) !== Math.sign(size)) continue;
      const steps = Array.from({ length: k + 2 }, (_, j) => { const g = P[(i + n - 1 + j) % n], h = P[(i + j) % n], l = Math.hypot(h[0] - g[0], h[1] - g[1]) || 1; return [(h[0] - g[0]) / l, (h[1] - g[1]) / l]; });
      if (steps.some((g, j) => j && (g[0] * steps[j - 1][0] + g[1] * steps[j - 1][1] < .2 || (steps[j - 1][0] * g[1] - steps[j - 1][1] * g[0]) * cross < -.02 * lu * lv))) continue;
      const t = (w[0] * v[1] - w[1] * v[0]) / cross, gone = new Set(Array.from({ length: k }, (_, j) => (i + j + 1) % n));
      P[i] = [p[0] + u[0] * t, p[1] + u[1] * t];
      P = P.filter((_, j) => !gone.has(j));
      cut++;
    }
    if (!cut) continue;
    for (let i = 0; i < P.length && P.length > 4; i++) {
      const a = P[(i + P.length - 1) % P.length], p = P[i], c = P[(i + 1) % P.length], x = c[0] - a[0], z = c[1] - a[1], l = Math.hypot(x, z);
      if (l > .1 && Math.abs((p[0] - a[0]) * z - (p[1] - a[1]) * x) / l < .3 && (p[0] - a[0]) * x + (p[1] - a[1]) * z > 0) P.splice(i--, 1);
    }
    b[8] = [...P, P[0]].flat();
    count++;
  }
  return count;
}
