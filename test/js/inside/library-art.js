import { rng } from './kit.js';

const { hypot, sin, cos, min, max, floor, ceil, PI, abs, sqrt, atan2 } = Math, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

function field(prims, dent) {
  return (x, y, z) => {
    let d = 9;
    for (const q of prims) {
      let e;
      if (q.e) { const u = (x - q.c[0]) / q.e[0], v = (y - q.c[1]) / q.e[1], w = (z - q.c[2]) / q.e[2], l = sqrt(u * u + v * v + w * w), m = hypot(u / q.e[0], v / q.e[1], w / q.e[2]) || 1e-6; e = l * (l - 1) / m; if (l < .05) e = -min(q.e[0], q.e[1], q.e[2]); }
      else { const a = q.a, b = q.b || a, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L = ux * ux + uy * uy + uz * uz, t = L ? clamp(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / L, 0, 1) : 0; e = hypot(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - (q.r + ((q.r2 ?? q.r) - q.r) * t); }
      const k = q.k ?? .06;
      if (q.cut) { const h = max(k - abs(d + e), 0) / k; d = max(d, -e) + h * h * k * .25; }
      else { const h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * k * .25; }
    }
    return dent ? d + dent(x, y, z, d) : d;
  };
}

export function carve(prims, box, step, dent) {
  const f = field(prims, dent), [x0, y0, z0, x1, y1, z1] = box, nx = ceil((x1 - x0) / step) + 1, ny = ceil((y1 - y0) / step) + 1, nz = ceil((z1 - z0) / step) + 1, G = new Float32Array(nx * ny * nz), at = (i, j, l) => i + nx * (j + ny * l);
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) G[at(i, j, l)] = f(x0 + i * step, y0 + j * step, z0 + l * step);
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], S = [], I = [];
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let n = 0, sx = 0, sy = 0, sz = 0; const v = [];
    for (let c = 0; c < 8; c++) v.push(G[at(i + (c & 1), j + (c >> 1 & 1), l + (c >> 2))]);
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) { if (a & b) continue; const c = a | b; if (v[a] < 0 === v[c] < 0) continue; const t = v[a] / (v[a] - v[c]); sx += (a & 1) + (b === 1 ? t : 0); sy += (a >> 1 & 1) + (b === 2 ? t : 0); sz += (a >> 2) + (b === 4 ? t : 0); n++; }
    if (!n) continue;
    const x = x0 + (i + sx / n) * step, y = y0 + (j + sy / n) * step, z = z0 + (l + sz / n) * step, h = step * .6;
    let gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h); const q = hypot(gx, gy, gz) || 1; gx /= q; gy /= q; gz /= q;
    const r = step * 2.2, open = clamp(f(x + gx * r, y + gy * r, z + gz * r) / r, 0, 1);
    id[at(i, j, l)] = P.length; P.push([x, y, z]); N.push([gx, gy, gz]); S.push(.5 + .5 * open);
  }
  const face = (a, b, c, d, flip) => { if (min(a, b, c, d) < 0) return; flip ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = G[at(i, j, l)] < 0;
    if (o !== G[at(i + 1, j, l)] < 0) face(id[at(i, j - 1, l - 1)], id[at(i, j, l - 1)], id[at(i, j, l)], id[at(i, j - 1, l)], !o);
    if (o !== G[at(i, j + 1, l)] < 0) face(id[at(i - 1, j, l - 1)], id[at(i - 1, j, l)], id[at(i, j, l)], id[at(i, j, l - 1)], o ? false : true);
    if (o !== G[at(i, j, l + 1)] < 0) face(id[at(i - 1, j - 1, l)], id[at(i, j - 1, l)], id[at(i, j, l)], id[at(i - 1, j, l)], !o);
  }
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [P[I[t]], P[I[t + 1]], P[I[t + 2]]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = N[I[t]];
    if ((u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] < 0) { const s = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = s; }
  }
  return { P, N, S, I };
}
export function place(k, mesh, x, y, z, turn, size, col, o = {}) {
  k.at(x, y, z, turn, () => {
    const r = k.r, [c, m] = k.style(col, o), w = o.flip ? -1 : 1, base = r.p.length / 3;
    mesh.P.forEach((p, i) => { const s = mesh.S[i]; r.vertex(k.P([p[0] * size, p[1] * size, p[2] * size * w]), k.N([mesh.N[i][0], mesh.N[i][1], mesh.N[i][2] * w]), p[0] + p[2], p[1], [c[0] * s, c[1] * s, c[2] * s], m); });
    for (let i = 0; i < mesh.I.length; i += 3) w > 0 ? r.i.push(base + mesh.I[i], base + mesh.I[i + 1], base + mesh.I[i + 2]) : r.i.push(base + mesh.I[i], base + mesh.I[i + 2], base + mesh.I[i + 1]);
  });
}
const both = f => [f(1), f(-1)];
export function lion() {
  const c = [];
  const cap = (a, b, r, r2, k) => c.push({ a, b, r, r2, k }), ell = (p, e, k) => c.push({ c: p, e, k });
  cap([-.72, .36, 0], [.3, .42, 0], .27, .31, .1);
  for (const s of [1, -1]) {
    ell([-.7, .33, .2 * s], [.37, .31, .17], .08); cap([-.78, .1, .32 * s], [-.2, .08, .37 * s], .1, .075, .05); ell([-.12, .075, .37 * s], [.13, .08, .09], .03);
    ell([.3, .42, .2 * s], [.22, .3, .16], .08); cap([.28, .17, .27 * s], [.98, .105, .2 * s], .125, .09, .07); ell([1.06, .1, .2 * s], [.16, .1, .115], .03);
    for (const t of [-1, 0, 1]) cap([1.1, .1, .2 * s + t * .062], [1.2, .06, .2 * s + t * .068], .045, .035, .02);
  }
  ell([.4, .52, 0], [.33, .42, .3], .1); ell([.44, .82, 0], [.35, .43, .35], .08); ell([.52, 1.08, 0], [.29, .3, .3], .08); ell([.62, .62, 0], [.17, .36, .22], .07);
  ell([.75, 1.08, 0], [.19, .21, .165], .03); cap([.82, 1.17, 0], [.97, 1.07, 0], .075, .055, .05); cap([.86, 1.01, .05], [.965, 1.0, .045], .075, .062, .04); cap([.86, 1.01, -.05], [.965, 1.0, -.045], .075, .062, .04); cap([.84, .91, 0], [.93, .905, 0], .07, .05, .03);
  for (const s of [1, -1]) { cap([.89, 1.205, .035 * s], [.85, 1.19, .125 * s], .036, .03, .03); ell([.8, 1.0, .12 * s], [.09, .1, .05], .04); ell([.52, 1.33, .2 * s], [.05, .08, .07], .03); }
  cap([1.0, 1.075, -.03], [1.0, 1.075, .03], .032, .032, .02);
  for (const s of [1, -1]) { c.push({ a: [.935, 1.145, .085 * s], r: .03, cut: true, k: .02 }); c.push({ a: [.905, 1.14, .082 * s], r: .034, k: .004 }); }
  c.push({ a: [1.0, .945, -.1], b: [1.0, .945, .1], r: .016, cut: true, k: .02 }); c.push({ a: [1.03, 1.03, 0], b: [1.03, .95, 0], r: .012, cut: true, k: .015 });
  const tail = [[-1.02, .3, .05], [-1.14, .1, .16], [-1.0, .06, .36], [-.7, .06, .5], [-.35, .07, .53]]; for (let i = 0; i < 4; i++) cap(tail[i], tail[i + 1], .045, .042, .03); cap([-.38, .07, .53], [-.14, .08, .55], .075, .03, .04);
  const hair = (x, y, z, d) => {
    if (d > .12 || d < -.12) return 0;
    const near = hypot((x - .44) / .42, (y - .88) / .62, z / .43), w = clamp((1.18 - near) * 5, 0, 1) * clamp((.80 - x + abs(z) * .75) * 7, 0, 1) * clamp((y - .28) * 5, 0, 1); if (w <= 0) return 0;
    const a = atan2(z, x - .35), s = a * 7 + sin(y * 9 + a * 2) * 1.1 + sin(y * 21 + a * 5) * .35, lock = abs(((s / 2 + 40) % 1) - .5) * 2, fine = sin(s * 9 + y * 6) * .5 + .5, tier = ((y * 3.6 + sin(a * 5) * .28 + 9) % 1);
    return -w * (.055 * (1 - lock * lock) + .012 * fine + .03 * (1 - tier) - .045);
  };
  return carve(c, [-1.26, -.03, -.6, 1.32, 1.5, .68], .032, hair);
}
export function bust(seed = 1) {
  const r = rng(seed), beard = r() > .4, c = [{ c: [0, .2, 0], e: [.17, .2, .27], k: .05 }, { a: [0, .34, 0], b: [.02, .5, 0], r: .075, r2: .068, k: .06 }, { c: [.02, .62, 0], e: [.115, .15, .092], k: .04 }, { a: [.1, .62, 0], b: [.142, .59, 0], r: .016, r2: .022, k: .02 }, { a: [.09, .655, -.045], b: [.09, .655, .045], r: .022, k: .02 }, { c: [-.01, .68, 0], e: [.13, .115, .108], k: .02 }];
  if (beard) c.push({ c: [.07, .5, 0], e: [.07, .1, .068], k: .03 });
  for (const s of [1, -1]) c.push({ a: [.115, .628, .038 * s], r: .02, cut: true, k: .015 });
  c.push({ c: [0, -.05, 0], e: [.6, .08, .6], cut: true, k: .02 });
  return carve(c, [-.24, 0, -.32, .24, .86, .32], .024, (x, y, z, d) => abs(d) < .06 && (y > .7 - x * .6 || beard && y < .56 && y > .4) ? .008 * sin(x * 60 + sin(z * 50) * 2) * sin(y * 70) : 0);
}
export function bacchante() {
  const c = [], cap = (a, b, r, r2, k = .05) => c.push({ a, b, r, r2, k });
  cap([0, .06, 0], [.02, .5, 0], .05, .062); cap([.02, .5, 0], [0, .92, .06], .068, .1); cap([.2, .5, -.12], [.05, .92, -.06], .066, .1); cap([.2, .5, -.12], [-.06, .3, -.16], .06, .04); cap([-.06, .3, -.16], [-.02, .2, -.16], .035, .025); cap([0, .04, 0], [.13, .03, .01], .04, .028);
  c.push({ c: [0, .98, 0], e: [.13, .13, .16], k: .08 }, { c: [0, 1.18, 0], e: [.1, .16, .12], k: .08 }, { c: [.01, 1.34, 0], e: [.11, .13, .16], k: .08 }); for (const s of [1, -1]) c.push({ a: [.09, 1.36, .065 * s], r: .058, k: .03 });
  cap([0, 1.45, 0], [.02, 1.57, .01], .045, .042); c.push({ c: [.03, 1.68, .02], e: [.09, .115, .08], k: .03 }, { c: [-.03, 1.71, .02], e: [.1, .1, .095], k: .03 });
  cap([0, 1.44, .15], [.05, 1.66, .3], .045, .038); cap([.05, 1.66, .3], [.08, 1.93, .22], .036, .026); c.push({ a: [.09, 2.0, .2], r: .06, k: .03 }, { a: [.09, 2.07, .21], r: .04, k: .03 });
  cap([0, 1.44, -.15], [.1, 1.24, -.27], .045, .038); cap([.1, 1.24, -.27], [.2, 1.22, -.1], .036, .028); c.push({ c: [.17, 1.34, -.16], e: [.07, .12, .08], k: .03 }, { a: [.19, 1.5, -.14], r: .06, k: .03 }); cap([.18, 1.38, -.12], [.16, 1.55, .0], .025, .02);
  return carve(c, [-.24, -.02, -.4, .36, 2.16, .42], .027);
}
export function captain() {
  const c = [], cap = (a, b, r, r2, k = .05) => c.push({ a, b, r, r2, k });
  for (const s of [1, -1]) { cap([.04 * s, .06, .13 * s], [0, .5, .12 * s], .075, .075); cap([0, .5, .12 * s], [0, .95, .09 * s], .085, .12); cap([.04 * s, .05, .13 * s], [.2 + .04 * s, .04, .16 * s], .055, .045); }
  c.push({ c: [0, 1.0, 0], e: [.19, .2, .22], k: .06 }, { c: [0, 1.25, 0], e: [.16, .27, .21], k: .08 }, { c: [-.09, .95, 0], e: [.14, .62, .28], k: .06 }); cap([0, 1.5, 0], [.02, 1.6, 0], .06, .055);
  c.push({ c: [.03, 1.7, 0], e: [.095, .13, .085], k: .03 }, { c: [-.03, 1.68, 0], e: [.11, .17, .13], k: .03 }, { c: [.01, 1.82, 0], e: [.24, .035, .24], k: .02 }, { c: [0, 1.88, 0], e: [.12, .1, .12], k: .02 });
  cap([0, 1.43, .2], [.02, 1.14, .32], .07, .055); cap([.02, 1.14, .32], [.2, 1.12, .2], .052, .04); cap([0, 1.43, -.2], [.0, 1.15, -.34], .07, .055); cap([0, 1.15, -.34], [.16, 1.08, -.3], .052, .04); cap([.1, 1.0, .25], [-.35, .55, .4], .018, .012, .02);
  return carve(c, [-.42, -.02, -.46, .4, 2.02, .48], .03);
}

export const arched = (g, w, h, fn) => { g.save(); g.beginPath(); g.moveTo(0, h); g.lineTo(0, w / 2); g.arc(w / 2, w / 2, w / 2, PI, 0); g.lineTo(w, h); g.closePath(); g.clip(); fn(); g.restore(); };
const fade = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
export function dabs(g, w, h, r, n, cols, a = .12, s = 1) { for (let i = 0; i < n; i++) { g.globalAlpha = a * (.4 + r()); g.fillStyle = cols[floor(r() * cols.length)]; g.beginPath(); g.ellipse(r() * w, r() * h, (4 + r() * 26) * s, (2 + r() * 7) * s, (r() - .5) * 1.4, 0, TAU); g.fill(); } g.globalAlpha = 1; }
export function brush(g, r, n = 1) {
  const cv = g.canvas; if (!cv || !g.getImageData) return; const W = cv.width, H = cv.height, d = g.getImageData(0, 0, W, H).data, L = max(3, sqrt(W * H) * .016 * n); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.lineCap = 'round';
  const N = min(9000, W * H / 42); for (let i = 0; i < N; i++) { const x = r() * W, y = r() * H, o = (floor(y) * W + floor(x)) * 4; if (d[o + 3] < 200) continue; const o2 = (min(H - 1, floor(y + L * .4)) * W + floor(x)) * 4, o3 = (floor(y) * W + min(W - 1, floor(x + L * .4))) * 4, gy = d[o2] - d[o], gx = d[o3] - d[o], a = abs(gx) + abs(gy) > 24 ? atan2(gx, -gy) : .5 + sin(x / W * 5 + y / H * 7) * .9, v = .86 + .28 * r(), w = L * (.18 + .3 * r()), l = L * (.35 + .5 * r()); g.globalAlpha = .55; g.strokeStyle = `rgb(${min(255, d[o] * v)},${min(255, d[o + 1] * v)},${min(255, d[o + 2] * (v + (r() - .5) * .08))})`; g.lineWidth = w; g.beginPath(); g.moveTo(x - cos(a) * l, y - sin(a) * l); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); }
  g.restore();
}
export function weave(g, w, h, r, dark = .3) { brush(g, r); const q = g.createRadialGradient(w / 2, h / 2, min(w, h) * .3, w / 2, h / 2, max(w, h) * .72); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(20,12,4,${dark})`); g.fillStyle = q; g.fillRect(0, 0, w, h); }

export function person(g, x, y, h, o = {}) {
  const r = rng(o.seed || floor(x * 7 + y * 13 + h)), robe = o.robe || '#e6dfcc', skin = o.skin || '#c9966f', hair = o.hair || '#3a261a', d = o.face || 1, head = h * .068, sx = o.wide || 1;
  g.save(); g.translate(x, y); if (o.tilt) g.rotate(o.tilt); g.scale(d, 1);
  const sit = o.sit ? .74 : 1, H = h * sit, top = -H + head * 2.1, W = h * .125 * sx;
  if (o.wings) for (const s of [-1, 1]) { g.fillStyle = fade(g, 0, top, s * h * .42, -H * .2, o.wings, '#7d705c'); g.beginPath(); g.moveTo(s * W * .3, top + h * .05); g.quadraticCurveTo(s * h * .3, top - h * .32, s * h * .36, top - h * .02); g.quadraticCurveTo(s * h * .3, -H * .4, s * W * .5, -H * .5); g.fill(); g.strokeStyle = 'rgba(60,45,30,.35)'; g.lineWidth = h * .006; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(s * W * .4, top + h * (.05 + i * .035)); g.quadraticCurveTo(s * h * .24, top - h * (.12 - i * .05), s * h * (.35 - i * .012), top + h * (.0 + i * .055)); g.stroke(); } }
  const body = () => { g.beginPath(); g.moveTo(-head * .5, top); g.bezierCurveTo(-W * 1.15, top + h * .02, -W * 1.05, top + h * .2, -W * .72, -H * .52); g.bezierCurveTo(-W * 1.05, -H * .3, -W * 1.25, -h * .1, -W * (1.2 + .3 * r()), 0); g.quadraticCurveTo(0, h * .022, W * (1.25 + .3 * (o.sit ? 2.4 : 0)), 0); if (o.sit) { g.bezierCurveTo(W * 2.3, -H * .2, W * 2.4, -H * .42, W * 1.3, -H * .48); } g.bezierCurveTo(W * 1.05, -H * .3, W * .8, -H * .4, W * .72, -H * .55); g.bezierCurveTo(W * 1.05, top + h * .2, W * 1.15, top + h * .02, head * .5, top); g.closePath(); };
  body(); g.fillStyle = robe; g.fill(); g.save(); g.clip();
  g.fillStyle = fade(g, -W * 1.3, 0, W * 1.6, 0, 'rgba(20,12,10,.55)', 'rgba(20,12,10,.05)', 'rgba(255,245,220,.2)', 'rgba(20,12,10,.3)'); g.fillRect(-W * 3, -H, W * 6, H * 1.05);
  for (let i = 0; i < 15; i++) { const u = (r() - .5) * 2, t = -H * (.5 + .4 * r()); g.strokeStyle = i % 3 ? `rgba(25,14,10,${.15 + .25 * r()})` : 'rgba(255,248,228,.32)'; g.lineWidth = h * (.004 + .009 * r()); g.beginPath(); g.moveTo(u * W * .5, t); g.bezierCurveTo(u * W * .9 + (r() - .5) * W * .5, t * .7, u * W, t * .4, u * W * 1.3, 0); g.stroke(); }
  if (o.sash) { g.strokeStyle = o.sash; g.lineWidth = W * .55; g.beginPath(); g.moveTo(-W, top + h * .05); g.bezierCurveTo(-W * .2, -H * .6, W * .5, -H * .5, W * .9, -H * .2); g.stroke(); g.strokeStyle = 'rgba(20,10,10,.3)'; g.lineWidth = h * .006; g.stroke(); }
  g.restore();
  const limb = (pts, c, w) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  const arm = (s, kind) => { const S = [s * W * .78, top + h * .055], E = kind === 'up' ? [s * W * 1.5, top - h * .01] : kind === 'out' ? [s * W * 1.75, top + h * .11] : [s * W * 1.02, top + h * .2], Q = kind === 'up' ? [s * W * 1.7, top - h * .17] : kind === 'out' ? [s * W * 2.9, top + h * .08] : kind === 'chin' ? [head * .3 * s, top + h * .02] : [s * W * .25, top + h * .25]; limb([S, E], o.bare ? skin : robe, h * .043); limb([E, Q], skin, h * .026); g.fillStyle = skin; g.beginPath(); g.arc(Q[0], Q[1], h * .016, 0, TAU); g.fill(); if (kind === 'up' && o.hold) { g.fillStyle = o.hold; g.beginPath(); g.arc(Q[0], Q[1] - h * .03, h * .028, 0, TAU); g.fill(); } };
  arm(-1, o.left || 'fold'); arm(1, o.right || 'fold');
  g.fillStyle = skin; g.fillRect(-head * .34, top - head * .55, head * .68, head * .8); const cy = top - head * 1.05;
  if (o.halo) { g.fillStyle = o.halo; g.beginPath(); g.arc(0, cy, head * 1.9, 0, TAU); g.fill(); g.strokeStyle = 'rgba(80,50,10,.5)'; g.lineWidth = head * .1; g.stroke(); }
  g.fillStyle = o.hood || hair; g.beginPath(); g.ellipse(-head * .15, cy - head * .12, head * (o.hood ? 1.15 : .95), head * (o.hood ? 1.3 : 1.12), 0, 0, TAU); g.fill();
  if (o.hood) { g.beginPath(); g.moveTo(-head * 1.2, cy); g.quadraticCurveTo(-W * 1.1, top, -W * .9, top + h * .12); g.lineTo(W * .7, top + h * .1); g.quadraticCurveTo(head, top, head * .9, cy); g.fill(); }
  g.fillStyle = fade(g, -head, cy, head, cy, '#6b4630', skin, skin); g.beginPath(); g.ellipse(head * .18, cy + head * .05, head * .66, head * .9, 0, 0, TAU); g.fill();
  if (h > 110) { g.fillStyle = 'rgba(50,28,18,.6)'; g.fillRect(head * .3, cy - head * .1, head * .22, head * .1); g.fillRect(-head * .15, cy - head * .1, head * .22, head * .1); g.fillRect(head * .1, cy + head * .42, head * .34, head * .07); g.fillStyle = 'rgba(80,45,28,.35)'; g.fillRect(head * .2, cy - head * .05, head * .1, head * .35); }
  if (o.beard) { g.fillStyle = o.beard; g.beginPath(); g.ellipse(head * .2, cy + head * .85, head * .5, head * .75, 0, 0, TAU); g.fill(); }
  if (o.crown) { g.strokeStyle = o.crown; g.lineWidth = head * .3; g.beginPath(); g.arc(0, cy - head * .2, head * .85, PI * 1.05, PI * 1.95); g.stroke(); }
  g.restore();
}
export function tree(g, x, y, h, r, bark = '#5b5140', leaf = ['#6d7a4c', '#86905a', '#59683f']) { g.strokeStyle = bark; g.lineCap = 'round'; g.lineWidth = h * .02; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + h * .015, y - h * .5, x - h * .01, y - h); g.stroke(); for (let i = 0; i < 7; i++) { const t = .45 + .5 * r(); g.lineWidth = h * .006; g.beginPath(); g.moveTo(x, y - h * t); g.lineTo(x + (r() - .5) * h * .3, y - h * (t + .13)); g.stroke(); } for (let i = 0; i < 60; i++) { g.globalAlpha = .35 + .3 * r(); g.fillStyle = leaf[floor(r() * 3)]; const a = r() * TAU, q = sqrt(r()); g.beginPath(); g.ellipse(x + cos(a) * q * h * .17, y - h * .86 + sin(a) * q * h * .17, h * .022, h * .014, a, 0, TAU); g.fill(); } g.globalAlpha = 1; }
export function hills(g, w, y, amp, col, r, shade = 'rgba(30,30,40,.25)') { const a = r() * 9, b = r() * 9, f = u => y + amp * (.6 * sin(u * 4 + a) + .4 * sin(u * 9 + b)); g.beginPath(); g.moveTo(0, 4000); for (let i = 0; i <= 40; i++) g.lineTo(w * i / 40, f(i / 40)); g.lineTo(w, 4000); g.closePath(); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = shade; for (let i = 0; i < 14; i++) { g.globalAlpha = .5 * r(); g.beginPath(); g.ellipse(r() * w, y + r() * amp * 5, w * .16, amp * (.3 + r()), (r() - .5) * .5, 0, TAU); g.fill(); } g.globalAlpha = 1; g.restore(); }
export function rock(g, x, y, w, h, col, r) { g.save(); g.beginPath(); g.moveTo(x - w / 2, y); const n = 7; for (let i = 0; i <= n; i++) g.lineTo(x - w / 2 + w * i / n, y - h * sin((i + .5) / (n + 1) * PI) * (.72 + .3 * r())); g.lineTo(x + w / 2, y); g.closePath(); g.fillStyle = col; g.fill(); g.clip(); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? 'rgba(40,28,30,.22)' : 'rgba(255,240,215,.2)'; const a = x + (r() - .5) * w; g.beginPath(); g.moveTo(a, y); g.lineTo(a + w * .1 * r(), y - h); g.lineTo(a + w * .16, y - h * .3 * r()); g.fill(); } g.restore(); }

const base = (g, w, h, a, b, c) => { g.fillStyle = fade(g, 0, 0, 0, h, a, b, c || b); g.fillRect(0, 0, w, h); };
export const PUVIS = {
  virgil(g, w, h, r) { base(g, w, h, '#a9b4b4', '#d6d0b0', '#93a07c'); hills(g, w, h * .33, h * .03, '#6d8290', r); hills(g, w, h * .47, h * .02, '#9aa274', r); g.fillStyle = '#b9c8cb'; g.fillRect(w * .45, h * .55, w * .55, h * .04); hills(g, w, h * .63, h * .015, '#8b9560', r); for (let i = 0; i < 7; i++) tree(g, w * (.34 + i * .045), h * (.76 + .02 * (i % 2)), h * .72, r, '#6c6350'); rock(g, w * .78, h * .72, w * .4, h * .1, '#bfae93', r); person(g, w * .25, h * .82, h * .44, { robe: '#ece4cf', sash: '#8f86a8', right: 'up', hold: '#8aa05a', crown: '#7d8f4a' }); person(g, w * .74, h * .93, h * .2, { robe: '#c5a27a', sit: true, face: -1 }); },
  aeschylus(g, w, h, r) { base(g, w, h, '#8fa3b8', '#7f9db6', '#5d86a4'); rock(g, w * .62, h * .55, w * .52, h * .47, '#8e7d86', r); for (const [x, y, t, d] of [[.2, .22, 1.2, 1], [.36, .2, .9, 1], [.83, .33, -1.1, -1], [.2, .5, .2, 1], [.42, .5, .3, -1]]) person(g, w * x, h * y + h * .06, h * .2, { robe: '#dccfc0', skin: '#e0bfa2', hair: '#8a5a3a', tilt: t * .5, left: 'up', right: 'up', face: d, bare: true }); person(g, w * .64, h * .28, h * .19, { robe: '#caa98d', skin: '#c49a78', left: 'up', right: 'up', bare: true }); g.fillStyle = '#6f96b0'; for (let i = 0; i < 40; i++) { g.globalAlpha = .3; g.fillRect(r() * w, h * (.55 + .2 * r()), w * .16, 2); } g.globalAlpha = 1; rock(g, w * .72, h, w * .8, h * .3, '#c3ac90', r); tree(g, w * .16, h * .97, h * .3, r); person(g, w * .68, h * .9, h * .33, { robe: '#8a7296', skin: '#c99a74', sit: true, face: -1, bare: true, left: 'out', beard: '#6b5a48' }); },
  homer(g, w, h, r) { base(g, w, h, '#9fb0bd', '#cdbf9c', '#b39a68'); hills(g, w, h * .3, h * .04, '#a2794e', r); rock(g, w * .25, h * .6, w * .7, h * .42, '#c49255', r); g.fillStyle = '#7fa0b0'; g.fillRect(w * .5, h * .4, w * .5, h * .1); hills(g, w, h * .68, h * .012, '#b59a62', r); person(g, w * .3, h * .86, h * .47, { robe: '#efe8d6', sit: true, beard: '#d8d2c4', hair: '#cfc8b8', left: 'chin' }); person(g, w * .62, h * .85, h * .46, { robe: '#c2674a', left: 'up', hold: '#7a8a45', hair: '#5a3a22', face: -1 }); person(g, w * .84, h * .85, h * .46, { robe: '#4f4a63', right: 'up', hold: '#7a8a45', hair: '#3b2a20' }); },
  history(g, w, h, r) { base(g, w, h, '#a8b7c2', '#c8c4ac', '#8c946c'); hills(g, w, h * .4, h * .03, '#7f8d78', r); for (const x of [.62, .74, .86]) { g.fillStyle = '#c9bfa6'; g.fillRect(w * x, h * .32, w * .05, h * .34); g.fillStyle = 'rgba(60,50,50,.25)'; g.fillRect(w * (x + .033), h * .32, w * .017, h * .34); } rock(g, w * .75, h * .8, w * .6, h * .18, '#a99a80', r); person(g, w * .32, h * .84, h * .45, { robe: '#ded8c8', sash: '#6e8296', right: 'out' }); person(g, w * .62, h * .88, h * .36, { robe: '#c7a184', skin: '#d8ae8b', right: 'up', hold: '#e8c25a', bare: true }); tree(g, w * .1, h * .8, h * .6, r); },
  astronomy(g, w, h, r) { base(g, w, h, '#33486a', '#6d86a4', '#8f8f86'); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,248,220,.8)'; g.fillRect(r() * w, r() * h * .4, 2, 2); } hills(g, w, h * .55, h * .02, '#6c7a80', r); hills(g, w, h * .72, h * .015, '#8a7f66', r); g.fillStyle = '#7d6f58'; g.beginPath(); g.moveTo(w * .62, h * .8); g.lineTo(w * .8, h * .5); g.lineTo(w * .99, h * .8); g.fill(); person(g, w * .3, h * .86, h * .45, { robe: '#a98a66', skin: '#a87850', right: 'up', bare: true }); person(g, w * .52, h * .88, h * .4, { robe: '#d8cbb0', skin: '#a87850', beard: '#4a3828', left: 'chin' }); person(g, w * .78, h * .92, h * .26, { robe: '#7f6f86', sit: true, face: -1 }); },
  philosophy(g, w, h, r) { base(g, w, h, '#9db4c6', '#cfd0b8', '#a6a67c'); hills(g, w, h * .34, h * .03, '#8598a2', r); g.fillStyle = '#e6dcc4'; g.fillRect(w * .5, h * .27, w * .36, h * .03); for (let i = 0; i < 6; i++) g.fillRect(w * (.51 + i * .065), h * .3, w * .022, h * .12); g.fillRect(w * .48, h * .42, w * .4, h * .015); hills(g, w, h * .52, h * .012, '#93a070', r); for (const x of [.08, .17, .93]) tree(g, w * x, h * .78, h * .6, r, '#5d5442', ['#4f6340', '#61754b', '#74855a']); person(g, w * .35, h * .85, h * .46, { robe: '#efe9da', beard: '#d9d4c8', hair: '#d0cabc', right: 'out' }); person(g, w * .64, h * .86, h * .43, { robe: '#93a0b4', left: 'chin', face: -1 }); person(g, w * .86, h * .76, h * .24, { robe: '#c9a57c', sit: true, face: -1 }); },
  chemistry(g, w, h, r) { base(g, w, h, '#9fb2c0', '#b8b09a', '#7d7a62'); rock(g, w * .5, h * .75, w * 1.1, h * .5, '#8f7f72', r); g.fillStyle = 'rgba(255,190,90,.55)'; g.beginPath(); g.ellipse(w * .5, h * .7, w * .16, h * .06, 0, 0, TAU); g.fill(); person(g, w * .5, h * .5, h * .36, { robe: '#e8e2d4', wings: '#e6dfd0', right: 'out', left: 'out' }); for (const x of [.2, .78]) person(g, w * x, h * .9, h * .3, { robe: '#d9b594', skin: '#dcb390', face: x > .5 ? -1 : 1, right: 'out', bare: true }); },
  physics(g, w, h, r) { base(g, w, h, '#8fa9c0', '#c9cbb8', '#8c9a78'); hills(g, w, h * .7, h * .02, '#7f8f72', r); g.strokeStyle = '#4a4438'; g.lineWidth = 3; g.fillStyle = '#6a604c'; g.fillRect(w * .78, h * .2, w * .025, h * .62); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, h * (.2 + i * .018)); g.quadraticCurveTo(w * .4, h * (.3 + i * .018), w * .79, h * (.22 + i * .018)); g.stroke(); } person(g, w * .36, h * .52, h * .38, { robe: '#efe9dc', right: 'out', tilt: .35, hair: '#8a6038' }); person(g, w * .52, h * .8, h * .36, { robe: '#3d3a4c', left: 'chin', tilt: -.25, face: -1 }); },
};
export function muses(g, w, h, r) {
  base(g, w, h, '#b9c9d6', '#d9dcc9', '#9fae80'); hills(g, w, h * .42, h * .03, '#8fb0c6', r, 'rgba(255,255,255,.2)'); g.fillStyle = '#86acc6'; g.fillRect(0, h * .4, w, h * .2); for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(230,242,246,.5)'; g.fillRect(r() * w, h * (.41 + .18 * r()), 30, 2); }
  hills(g, w, h * .63, h * .025, '#a7b383', r); hills(g, w, h * .82, h * .02, '#8f9d6c', r); for (let i = 0; i < 26; i++) { const x = r() * w; if (abs(x - w / 2) > w * .1) tree(g, x, h * (.99 + .06 * r()), h * (.16 + .16 * r()), r, '#6f6a55', ['#7d8b57', '#96a066', '#69794a']); }
  const q = g.createRadialGradient(w / 2, h * .3, 5, w / 2, h * .3, h * .5); q.addColorStop(0, 'rgba(255,250,215,.95)'); q.addColorStop(1, 'rgba(255,250,215,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  person(g, w / 2, h * .72, h * .5, { robe: '#e9d9b6', skin: '#e2bd97', wings: '#f4ecd8', left: 'up', right: 'up', hold: '#fff6c8', bare: true });
  [[.07, .9], [.15, .72], [.23, .86], [.31, .66], [.39, .84], [.62, .84], [.7, .66], [.79, .86], [.88, .72]].forEach(([x, y], i) => person(g, w * x, h * y, h * .5, { robe: ['#f3eee2', '#e9e6dc', '#f0e6d2'][i % 3], skin: '#dcb794', hair: ['#5a3a22', '#8a5c30', '#3d2a1e'][i % 3], tilt: x < .5 ? .22 : -.22, face: x < .5 ? 1 : -1, right: i % 2 ? 'up' : 'out', hold: i % 4 === 1 ? '#8aa05a' : null }));
  for (const x of [.04, .96]) { rock(g, w * x, h, w * .1, h * .35, '#c5b79c', r); person(g, w * x, h * .92, h * .42, { robe: '#b9c2cc', sit: true, face: x < .5 ? 1 : -1, left: 'chin' }); }
}
export function grail(g, w, h, r, n) {
  const mood = [['#3a4038', '#77734f'], ['#2a2c38', '#7a5a34'], ['#4a3a30', '#a08a56'], ['#26302c', '#6a6a44']][n % 4]; base(g, w, h, mood[0], mood[1], '#2a2119'); dabs(g, w, h, r, 260, ['#8d8558', '#40382a', '#a07a3c', '#33403a', '#6d2b20'], .2, 1.6);
  if (n % 3 === 1) for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(190,170,120,.35)'; g.fillRect(w * (i + .3) / 6, 0, w * .045, h * .8); g.beginPath(); g.arc(w * (i + .82) / 6, h * .2, w * .06, PI, 0); g.fill(); }
  if (n % 4 === 2) { hills(g, w, h * .4, h * .04, '#5d6a48', r); for (let i = 0; i < 9; i++) tree(g, w * r(), h * .8, h * .75, r, '#3a3022', ['#4b5a34', '#6b7040', '#3d4a30']); }
  const N = max(3, ceil(w / h * 4.2)), hero = n % 5 === 0 ? floor(N * .62) : floor(N * .4);
  for (let row = 0; row < 2; row++) for (let i = 0; i < N; i++) if (row || r() > .25) person(g, w * (i + .5 + (r() - .5) * .4) / N, h * (row ? .99 : .88), h * (row ? .8 : .66) * (.93 + .1 * r()), { seed: n * 50 + i + row * 20, robe: row && i === hero ? '#b3231c' : ['#ded3b6', '#6e6f6a', '#4a3c48', '#8a6a3a', '#c9b98e', '#3d4a4e', '#e6dcc4'][floor(r() * 7)], hood: r() > .55 ? ['#d8ccb0', '#5a5348', '#3a3436'][floor(r() * 3)] : null, wings: n % 5 === 0 && row && i === hero + 1 ? '#efe6d0' : null, halo: row && i === hero || n % 5 === 0 && i === hero + 1 ? '#c99a3a' : null, right: r() > .7 ? 'out' : 'fold', face: r() > .5 ? 1 : -1, hair: r() > .5 ? '#6a4224' : '#2a1c14' });
  weave(g, w, h, r, .5);
}
export function prophets(g, w, h, r) {
  g.fillStyle = fade(g, 0, 0, 0, h, '#c98a24', '#b87718'); g.fillRect(0, 0, w, h); dabs(g, w, h, r, 400, ['#e0a83c', '#9c6214', '#d59730'], .18);
  const c = ['#8a6f52', '#4a3526', '#e6dac0', '#d8c8a6', '#e2d2b0', '#8f2f22', '#0', '#a63c26', '#dfc79c', '#e4d3b2', '#1d1714', '#cdbda0', '#6f5a44'];
  c.forEach((robe, i) => { if (i === 6) return; const x = w * (i + .55) / 13.1; person(g, x, h * .99, h * .9 * (.96 + .05 * (i % 3)), { seed: 90 + i, robe, hood: i % 3 === 0 ? robe : i === 4 ? '#17120f' : null, beard: i % 2 ? '#4a3a2c' : '#b8ab94', skin: '#a8744c', right: i === 10 ? 'up' : i % 4 === 1 ? 'chin' : 'fold', face: i < 6 ? 1 : -1, wide: 1.25 }); });
  const x = w * .5; g.fillStyle = '#7a3a1a'; g.fillRect(x - w * .055, h * .02, w * .11, h); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? '#d8932c' : '#8c4a18'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, h * .18); g.quadraticCurveTo(x + s * w * .03, h * (.02 + i * .03), x + s * w * .055, h * (.06 + i * .055)); g.stroke(); }
  for (const s of [-1, 1]) { g.fillStyle = '#dcae5c'; g.beginPath(); g.moveTo(x + s * w * .008, h * .96); g.lineTo(x + s * w * .008, h * .44); g.quadraticCurveTo(x + s * w * .03, h * .36, x + s * w * .05, h * .44); g.lineTo(x + s * w * .05, h * .96); g.fill(); g.fillStyle = '#4a2a10'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) g.fillRect(x + s * w * .029 - w * .016 + j * w * .0066, h * (.5 + i * .085), w * .0045, h * .035); }
  person(g, x, h * .52, h * .42, { robe: '#c07a24', beard: '#d8a24a', skin: '#c98a4a', left: 'up', right: 'up', crown: '#f0c050' });
  brush(g, r, .7);
}
export function idols(g, w, h, r) {
  base(g, w, h, '#3b1614', '#7a2a1c', '#4a3a22'); dabs(g, w, h, r, 420, ['#a5341f', '#d08a2a', '#2a2430', '#6b4a24', '#1f2a2c'], .22, 1.5); const X = w / 2; const q = g.createRadialGradient(X, h * .2, 10, X, h * .2, w * .28); q.addColorStop(0, 'rgba(225,80,40,.9)'); q.addColorStop(1, 'rgba(225,80,40,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { g.strokeStyle = i % 2 ? '#c9973a' : '#1d1a1c'; g.lineWidth = 8; g.beginPath(); g.moveTo(X + s * w * .12, h * .5); g.quadraticCurveTo(X + s * w * .22, h * (.36 + i * .016), X + s * w * (.33 - i * .006), h * (.42 + i * .03)); g.stroke(); }
  person(g, X - w * .14, h * .95, h * .82, { robe: '#d9a13a', skin: '#8a5a34', right: 'out', crown: '#e8c050', sash: '#2a3a5a' }); person(g, X + w * .14, h * .95, h * .82, { robe: '#2f2a30', skin: '#6a4a34', left: 'out', crown: '#c9973a', beard: '#1d1614', face: -1 });
  for (let i = 0; i < 13; i++) person(g, X + (i - 6) * w * .032, h * (1 - .03 * (i % 3)), h * .42, { robe: '#d2a27c', skin: '#d9ab86', hair: '#5a3422', left: i % 2 ? 'up' : 'fold', right: 'up', bare: true, seed: i + 5 });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) person(g, X + s * w * (.27 + i * .035), h * 1.0, h * .4, { robe: ['#5a4630', '#8a7048', '#3a3a34'][i % 3], face: -s, right: 'out', skin: '#8a6040' }); weave(g, w, h, r, .5);
}
export function dogma(g, w, h, r) {
  base(g, w, h, '#26304e', '#4a3a4a', '#8a6326'); dabs(g, w, h, r, 300, ['#c9973a', '#2a3860', '#7a2a24'], .16); for (let i = 0; i < 3; i++) { const x = w * (.32 + i * .18); person(g, x, h * .82, h * .62, { robe: '#9a2f24', sash: '#d8a840', halo: '#dcae48', beard: '#5a3a24', crown: '#f0c858', sit: true, wide: 1.3 }); }
  for (let i = 0; i < 17; i++) person(g, w * (i + .5) / 17, h * 1.0, h * .4, { seed: i, robe: ['#d8c9a8', '#6a7a94', '#b0793a', '#8a3a30'][i % 4], halo: '#c9973a', wings: i % 3 === 0 ? '#e6d8b8' : null, face: i < 8 ? 1 : -1 }); weave(g, w, h, r, .4);
}
export function redemption(g, w, h, r) {
  g.fillStyle = fade(g, 0, 0, 0, h, '#b98a34', '#8a5a1c'); g.fillRect(0, 0, w, h); for (let i = 0; i < 11; i++) if (abs(i - 5) > 1) person(g, w * (i + .5) / 11, h * .99, h * .9, { seed: 40 + i, robe: ['#8a2f28', '#c9b080', '#384a6a', '#d8cba8'][i % 4], wings: '#d9c08a', halo: '#e8c468', right: 'fold', face: i < 5 ? 1 : -1 });
  g.fillStyle = '#4a2a14'; g.fillRect(w * .488, 0, w * .024, h); g.fillRect(w * .4, h * .2, w * .2, h * .09); person(g, w * .5, h * .9, h * .72, { robe: '#a3282a', skin: '#c99a70', left: 'out', right: 'out', halo: '#f0c858', beard: '#4a2a18' }); for (const s of [-1, 1]) person(g, w * (.5 + s * .055), h * .99, h * .5, { robe: '#7a5a34', skin: '#b5835a', face: -s });
  brush(g, r, .7);
}
export function lunette(g, w, h, r, n) { base(g, w, h, ['#5a6a74', '#6a5a3a', '#4a5a48', '#7a4a30', '#3a4660', '#6a6a52'][n % 6], '#a8905a', '#4a3a26'); hills(g, w, h * .7, h * .03, '#5d5a3c', r); dabs(g, w, h, r, 200, ['#c9a860', '#3a3a34', '#8a4a2a', '#8a9a9a'], .2, 1.4); for (let i = 0; i < 9; i++) person(g, w * (.14 + i * .09), h * .98, h * (.42 + .3 * sin((i + .5) / 9 * PI)), { seed: n * 9 + i, robe: ['#e0d4b4', '#8a3426', '#4a5a72', '#c9a050', '#5a4a3c'][floor(r() * 5)], halo: i === 4 ? '#d8a840' : null, wings: n % 2 && i % 4 === 0 ? '#ddd0b0' : null, right: r() > .5 ? 'out' : 'up', face: i < 5 ? 1 : -1 }); weave(g, w, h, r, .5); }

export function siena(g, w, h, r, tone = ['#c99e54', '#b58640', '#dcb870']) {
  g.fillStyle = tone[0]; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.globalAlpha = .1 + .16 * r(); g.fillStyle = [tone[1], tone[2], '#b58a4c', '#eedcb0'][floor(r() * 4)]; g.beginPath(); g.ellipse(r() * w, r() * h, w * (.04 + .2 * r()), h * (.03 + .1 * r()), r() * 3, 0, TAU); g.fill(); } g.globalAlpha = 1;
  const vein = (x, y, a, n, t) => { for (let i = 0; i < n; i++) { const s = w * .035; a += (r() - .5) * 1.1; const X = x + cos(a) * s, Y = y + sin(a) * s; g.strokeStyle = `rgba(${84 + 34 * r()},${66 + 20 * r()},${54 + 14 * r()},${.14 + .36 * r()})`; g.lineWidth = t * (.4 + 3.4 * r() * r()); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (r() > .8 && t > .8) vein(X, Y, a + (r() - .5) * 2.4, n * .4, t * .6); x = X; y = Y; } };
  for (let i = 0; i < 9; i++) vein(r() * w, r() * h, r() * TAU, 26, w * .005); const cx = w * (.3 + .4 * r()), cy = h * (.3 + .4 * r()); for (let i = 0; i < 14; i++) vein(cx + (r() - .5) * w * .3, cy + (r() - .5) * h * .3, r() * TAU, 9, w * .008);
}
export function vines(g, w, h, r) {
  g.fillStyle = '#e9dcbc'; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 60; i++) { g.fillStyle = r() > .5 ? 'rgba(150,125,85,.22)' : 'rgba(255,250,232,.4)'; g.fillRect(floor(r() * w / 4) * 4, floor(r() * h / 4) * 4, 3, 3); }
  const S = w / 8; g.strokeStyle = '#a8804a'; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * S, h * .2); g.lineTo(i * S, h * .8); g.stroke(); } for (let j = 0; j <= 7; j++) { g.beginPath(); g.moveTo(S * .7, h * (.2 + j * .6 / 7)); g.lineTo(w - S * .7, h * (.2 + j * .6 / 7)); g.stroke(); }
  for (let v = 0; v < 15; v++) { let x = r() * w, y = r() > .5 ? h * .04 : h * .96, a = y < h / 2 ? PI / 2 : -PI / 2; for (let i = 0; i < 34; i++) { a += (r() - .5) * .9; const X = x + cos(a) * w * .026, Y = y + sin(a) * h * .02; g.strokeStyle = '#6d5a34'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; for (const s of [-1, 1]) { const L = w * .018 * (.6 + r()), b = a + s * 1.2; g.fillStyle = ['#5f7a4a', '#7d9058', '#48663f', '#9aa05e', '#b58a46'][floor(r() * 5)]; g.beginPath(); g.ellipse(x + cos(b) * L, y + sin(b) * L, L, L * .45, b, 0, TAU); g.fill(); } if (r() > .88) { g.fillStyle = '#7a3f4e'; for (let q = 0; q < 7; q++) { g.beginPath(); g.arc(x + (r() - .5) * 11, y + r() * 14, 3, 0, TAU); g.fill(); } } } }
  for (const y of [.012, .97]) { g.fillStyle = '#8a4a34'; g.fillRect(0, h * y, w, h * .018); g.fillStyle = '#c99a44'; for (let i = 0; i < 40; i++) g.fillRect(i * w / 40, h * (y + .005), w / 80, h * .008); }
}
export function zodiac(g, w, h, n) {
  g.fillStyle = '#ece6d8'; g.fillRect(0, 0, w, h); const c = '#a87f3a'; g.strokeStyle = g.fillStyle = c; g.lineWidth = 7; g.strokeRect(12, 12, w - 24, h - 24); g.lineCap = 'round'; g.lineJoin = 'round'; g.save(); g.translate(w / 2, h / 2); g.scale(w / 256, h / 256);
  const L = (...p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }, B = (x, y, a, b, t = 0) => { g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); }, beast = tail => { B(0, 0, 52, 22); B(58, -20, 18, 14, .4); g.lineWidth = 11; for (const x of [-40, -24, 28, 42]) L([x, 12], [x + (x > 0 ? 12 : -8), 52]); g.lineWidth = 6; L([-50, -6], [-74, -30], [-66, -52]); tail?.(); }, man = (x, up) => { B(x, -48, 12, 14); g.lineWidth = 17; L([x, -26], [x, 14]); g.lineWidth = 10; L([x, 14], [x - 13, 60]); L([x, 14], [x + 13, 60]); g.lineWidth = 8; L([x - 26, up ? -50 : 8], [x, -24], [x + 26, up ? -40 : 8]); };
  [() => beast(() => { g.beginPath(); g.arc(50, -34, 14, 0, 5); g.stroke(); }), () => beast(() => { L([60, -32], [72, -52]); L([52, -32], [44, -54]); }), () => { man(-26); man(26); L([0, -14], [0, 40]); }, () => { B(0, 0, 42, 28); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L([s * 34, -10 + i * 10], [s * 66, -26 + i * 24]); for (const s of [-1, 1]) L([s * 26, -22], [s * 44, -56], [s * 20, -62]); }, () => { beast(); B(48, -20, 28, 26); }, () => { man(0, true); B(0, 34, 26, 26); }, () => { L([0, -60], [0, 40]); L([-60, -40], [60, -40]); for (const s of [-1, 1]) { L([s * 60, -40], [s * 40, 14], [s * 78, 14], [s * 60, -40]); B(s * 59, 18, 24, 9); } }, () => { B(-6, 10, 20, 32); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L([-6 + s * 16, -8 + i * 12], [-6 + s * 50, -18 + i * 20]); L([-6, 40], [30, 62], [56, 34], [44, 10]); }, () => { beast(); B(44, -46, 11, 13); g.lineWidth = 9; L([44, -34], [40, -6]); g.beginPath(); g.arc(70, -30, 26, -1.4, 1.4); g.stroke(); }, () => { beast(); L([62, -32], [40, -62]); L([54, -34], [30, -56]); }, () => { man(-8, true); L([22, -44], [44, -20], [38, 20], [56, 58]); L([30, -40], [56, -14], [52, 24], [70, 58]); }, () => { B(0, -26, 54, 15); B(0, 26, 54, 15); L([-54, -26], [-74, -44]); L([-54, -26], [-74, -10]); L([54, 26], [74, 10]); L([54, 26], [74, 44]); L([54, -26], [-54, 26]); }][n % 12]();
  g.restore();
}
export const words = (text, o = {}) => (g, w, h) => { if (o.back) { g.fillStyle = o.back; g.fillRect(0, 0, w, h); } g.fillStyle = o.col || '#3a2c1c'; g.textAlign = o.left ? 'left' : 'center'; g.textBaseline = 'middle'; const L = [].concat(text), s = o.size || h / L.length * .62; g.font = `${o.weight || 600} ${s}px ${o.font || 'Georgia, serif'}`; if ('letterSpacing' in g) g.letterSpacing = (o.space || 0) + 'px'; L.forEach((t, i) => g.fillText(t, o.left ? s * .5 : w / 2, h * (i + .5) / L.length, w * .94)); };
