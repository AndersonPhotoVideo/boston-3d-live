import { SURF, beam, circle, inside, rng } from './kit.js';
import { bench, acorn, shrub, conifer, path, spray, foliage, leafOut, globes, GRANITE, PAVER, IRON, LAWN } from './park-parts.js';
import { lawnCuts } from '../lawns.js';
import { nightOnly } from './hub.js';

const O = [415.6, -86], U = [.547, -.837], V = [.837, .547];
const at = (s, t) => [O[0] + U[0] * s + V[0] * t, O[1] + U[1] * s + V[1] * t];
const back = (x, z) => [(x - O[0]) * U[0] + (z - O[1]) * U[1], (x - O[0]) * V[0] + (z - O[1]) * V[1]];
const H = 1.5, BANK = .24;
const TERRACE = [[-5, 14.5, -8, 4], [14.5, 87.7, -12.5, 4], [87.7, 98, -16, 4], [87, 96.2, 4, 10], [98, 114.8, -7, 4]];
const RAMPS = [[18.7, 22.7, -12.5, -31], [18.7, 22.7, 4, 22], [88.7, 97, -16, -34]];
const STAIRS = [[-5, -8.4, -7.9, 4, 's'], [114.8, 119.4, -7, 3.9, 's'], [10, 18.6, 87.7, 95.6, 't']];
const between = (v, a, b) => v >= Math.min(a, b) && v <= Math.max(a, b);
const flight = (s, t, pad = 0) => { for (const [a, b, c, d, way] of STAIRS) { const [p, q] = way === 's' ? [s, t] : [t, s]; if (between(p, a, b) && q >= c - pad && q <= d + pad) return H * (b - p) / (b - a); } return null; };
const sloped = (s, t) => {
  let h = 0;
  for (const [a, b, c, d] of TERRACE) h = Math.max(h, H - BANK * Math.hypot(Math.max(0, a - s, s - b), Math.max(0, c - t, t - d)));
  for (const [a, b, c, d] of RAMPS) if (between(t, c, d)) h = Math.max(h, H * (d - t) / (d - c) - .3 * Math.max(0, a - s, s - b));
  return h;
};
const rise = (x, z) => { const [s, t] = back(x, z); if (s < -14 || s > 126 || t < -38 || t > 28) return 0; const f = flight(s, t); return f === null ? sloped(s, t) : f; };

const RING = [[494.1, -258.4], [495.2, -219.7], [496.1, -185.0], [498.2, -149.9], [498.8, -88.7], [500.0, -74.2], [393.6, -54.8], [383.7, -71.2], [373.0, -87.2], [358.4, -105.9], [351.7, -113.3], [348.0, -118.6], [346.8, -127.5], [350.3, -137.0], [370.1, -166.1], [380.9, -179.0], [394.3, -190.4], [414.4, -203.3], [445.2, -222.5], [472.9, -244.6], [484.4, -264.2]];
const WALKS = [
  [[370.4, -128.7], [370.8, -121], [371.9, -115.5], [374.8, -105.6], [377.4, -100.2], [380.3, -95.3], [386.9, -86.6], [390.7, -83.1], [400, -76.1], [405.1, -73]],
  [[444.2, -181], [440.7, -176.3], [435.3, -179.4], [416.3, -178.6], [403.7, -176.2], [388.5, -167.6], [380.5, -159.5], [374.4, -148.4], [371, -138.9], [370.4, -128.7]],
  [[392.5, -125.2], [417.5, -109.2]], [[430.5, -100.8], [462, -79.8]], [[378.7, -98], [371.4, -92.7]], [[386.8, -151.5], [369.5, -162.8]], [[451.4, -176.2], [464.5, -196.2], [473.9, -212.4]], [[398.4, -173.3], [392.3, -187.1]], [[473.9, -212.4], [477.1, -215.9], [474.2, -223.4], [469.9, -222], [460.7, -232.7], [469.7, -241.4], [477.7, -254.3]],
];
const WIDE = [
  [[391, -63.4], [389.3, -65.8], [369.7, -95.4], [351.1, -118.2], [349.8, -122.3], [349.4, -125.9], [350.3, -131.1], [351.3, -133.7], [358, -145.8], [364.8, -156.1], [369.5, -162.8], [379.3, -174.8], [387.3, -182.7], [392.3, -187.1], [399, -191.8], [445.9, -221.4], [460.7, -232.7]],
];
const PROMENADE = [[393.6, -54.8], [391.5, -60.5], [394.5, -66.5], [398, -72.8], [404.4, -83.3], [414.3, -76.8], [411.3, -72.2], [421, -70.2], [431, -69.6], [441, -70.7], [451, -74.4], [462, -81.5], [470, -88.4], [476, -95.4], [480.6, -103], [484.5, -110], [487.4, -121], [488.3, -141.5], [479.1, -149.2], [483.5, -155.8], [488.8, -153.4], [487, -186], [484.3, -183.8], [475, -189.8], [481.5, -205], [484, -225], [486, -250], [494.3, -250], [495.2, -219.7], [496.1, -185], [498.2, -149.9], [498.8, -88.7], [500, -74.2]];
const BED = [[472.8, -163.8], [486.7, -185.4], [488.5, -153.8], [483.8, -156.4]];
const FOUNTAIN = [384.2, -131.2], ROSES = at(39.1, -50.8), PATIO = [479.9, -113.5];

function terrace(k) {
  const mid = k.lod < 2, up = [0, 1, 0], P = (s, t, y) => { const p = at(s, t); return [p[0], y, p[1]]; };
  const quad = (a, b, c, d, y, colour, finish) => k.poly([P(a, c, y), P(b, c, y), P(b, d, y), P(a, d, y)], colour, finish, up);
  for (const [a, b, c, d] of TERRACE) quad(a, b, c, d, H, PAVER, SURF.PAVING);
  const inner = (s, t) => TERRACE.some(([a, b, c, d]) => s > a && s < b && t > c && t < d);
  const step = mid ? 1.5 : 3;
  for (let s = -13; s < 124; s += step) for (let t = -37; t < 27; t += step) {
    const c = [[s, t], [s + step, t], [s + step, t + step], [s, t + step]], m = [s + step / 2, t + step / 2];
    if (c.every(p => inner(p[0] + (p[0] < m[0] ? .01 : -.01), p[1] + (p[1] < m[1] ? .01 : -.01))) || flight(m[0], m[1], .2) !== null) continue;
    const y = c.map(p => sloped(...p)); if (Math.max(...y) <= 0) continue;
    const q = c.map((p, i) => P(p[0], p[1], Math.max(-.02, y[i] - .012))), e1 = q[2].map((v, i) => v - q[0][i]), e2 = q[3].map((v, i) => v - q[1][i]);
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (n[1] < 0) n = n.map(v => -v);
    k.poly(q, LAWN, SURF.GRASS, n);
  }
  for (const [a, b, c, d] of RAMPS) {
    const n = 8, lim = (d - c) * 1.0;
    for (let i = 0; i < n; i++) { const t0 = c + lim * i / n, t1 = c + lim * (i + 1) / n, y = t => H * (d - t) / (d - c) + .025; k.poly([P(a, t0, y(t0)), P(b, t0, y(t0)), P(b, t1, y(t1)), P(a, t1, y(t1))], PAVER, SURF.PAVING, up); if (mid) for (const e of [a, b - .3]) k.poly([P(e, t0, y(t0) + .015), P(e + .3, t0, y(t0) + .015), P(e + .3, t1, y(t1) + .015), P(e, t1, y(t1) + .015)], GRANITE, SURF.GRANITE, up); }
  }
  for (const [a, b, c, d, way] of STAIRS) {
    const n = 10, X = (p, q, y) => way === 's' ? P(p, q, y) : P(q, p, y), dir = Math.sign(b - a), out = way === 's' ? [U[0] * dir, 0, U[1] * dir] : [V[0] * dir, 0, V[1] * dir];
    if (!mid) { k.poly([X(a, c, H), X(a, d, H), X(b, d, 0), X(b, c, 0)], GRANITE, SURF.GRANITE, up); continue; }
    for (let i = 0; i < n; i++) {
      const p0 = a + (b - a) * i / n, p1 = a + (b - a) * (i + 1) / n, y1 = H * (n - i) / n, y0 = H * (n - i - 1) / n;
      k.poly([X(p0, c, y1), X(p0, d, y1), X(p1, d, y1), X(p1, c, y1)], GRANITE, SURF.GRANITE, up);
      k.poly([X(p1, c, y0), X(p1, d, y0), X(p1, d, y1), X(p1, c, y1)], '#aea99d', SURF.GRANITE, out);
    }
    const side = way === 's' ? V : U;
    for (const [q, s] of [[c, -1], [d, 1]]) {
      const w = q + s * .4, top = p => H * (b - p) / (b - a) + .55, a0 = a - dir * .6, b1 = b + dir * .5, ends = [[a0, H + .55], [a, H + .55], [b, .55], [b1, .55]];
      for (let i = 0; i < 3; i++) {
        const [p0, y0] = ends[i], [p1, y1] = ends[i + 1];
        k.poly([X(p0, q, y0), X(p1, q, y1), X(p1, w, y1), X(p0, w, y0)], GRANITE, SURF.GRANITE, up);
        for (const [f, g] of [[q, -s], [w, s]]) k.poly([X(p0, f, 0), X(p1, f, 0), X(p1, f, y1), X(p0, f, y0)], '#b7b1a4', SURF.GRANITE, [side[0] * g, 0, side[1] * g]);
      }
      k.poly([X(b1, q, 0), X(b1, w, 0), X(b1, w, .55), X(b1, q, .55)], '#b7b1a4', SURF.GRANITE, out);
    }
    for (const f of [.02, .5, .98]) {
      const q = c + (d - c) * f, r = [[a - dir * .3, H + .95], [a, H + .95], [b, .95], [b + dir * .35, .95]];
      for (let i = 0; i < 3; i++) beam(k, X(r[i][0], q, r[i][1]), X(r[i + 1][0], q, r[i + 1][1]), .055, '#232726', { metal: true });
      for (const p of [a, (a + b) / 2, b]) beam(k, X(p, q, H * (b - p) / (b - a)), X(p, q, H * (b - p) / (b - a) + .95), .05, '#232726', { metal: true });
    }
  }
  if (!mid) return;
  const edge = (a, b, c, d) => { const w = Math.abs(a - b) < .01, l = w ? [[a - .2, c], [a + .2, c], [a + .2, d], [a - .2, d]] : [[a, c - .2], [b, c - .2], [b, c + .2], [a, c + .2]]; k.poly(l.map(p => P(p[0], p[1], H + .12)), GRANITE, SURF.GRANITE, up); for (let i = 0; i < 4; i++) { const p = l[i], q = l[(i + 1) % 4], m = [(p[0] + q[0]) / 2 - (l[0][0] + l[2][0]) / 2, (p[1] + q[1]) / 2 - (l[0][1] + l[2][1]) / 2]; k.poly([P(...p, H - .3), P(...q, H - .3), P(...q, H + .12), P(...p, H + .12)], GRANITE, SURF.GRANITE, [U[0] * m[0] + V[0] * m[1], 0, U[1] * m[0] + V[1] * m[1]]); } };
  for (const e of [[-5, 18.5, 4, 4], [22.9, 86.8, 4, 4], [96.4, 114.8, 4, 4], [14.5, 18.5, -12.5, -12.5], [22.9, 87.7, -12.5, -12.5], [14.5, 14.5, -12.5, -8], [98, 98, -16, -7], [98, 114.8, -7, -7], [87, 87, 4, 10], [96.2, 96.2, 4, 10], [87.7, 87.7, -16, -12.5]]) edge(...e);
  k.box(...at(4.7, -8.2), 19, .5, 0, H + .95, '#a88f80', { rot: Math.atan2(U[1], U[0]), finish: SURF.BRICK });
  k.box(...at(4.7, -8.2), 19.2, .7, H + .95, H + 1.08, GRANITE, { rot: Math.atan2(U[1], U[0]), finish: SURF.GRANITE });
}

const SPANS = [[-1, 18.6], [35.8, 85.7], [99.3, 113.6]];
function trellis(k) {
  const near = k.lod === 0, mid = k.lod < 2, P = (s, t, y) => { const p = at(s, t); return [p[0], H + y, p[1]]; }, R = 2.55, EAVE = 3.05, bark = '#8b7560', old = '#a08b73';
  const leaves = [], blue = [], rand = rng(431);
  for (const [a, b] of SPANS) {
    const n = Math.round((b - a) / 3.1), L = b - a;
    for (let i = 0; i <= n; i++) for (const e of [-1, 1]) {
      const p = at(a + .35 + (L - .7) * i / n, e * R);
      k.cyl(...p, .27, .26, H, H + 2.55, '#b9b5aa', { seg: 14 });
      if (near) k.cyl(...p, .33, .33, H, H + .1, '#a39f94', { seg: 14 });
      if (mid && (i + (e > 0)) % 2 === 0) for (let j = 0; j < (near ? 2 : 1); j++) { const S = a + .35 + (L - .7) * i / n, coil = h => { const w = j * 3.1 + i + h * (j ? .5 : -.62); return P(S + .295 * Math.cos(w), e * R + .295 * Math.sin(w), h * .24); }; for (let h = 0; h < 11; h++) beam(k, coil(h), coil(h + 1.06), .085 - .003 * h, '#66523f'); }
    }
    for (const e of [-1, 1]) { for (const o of [-.17, .17]) beam(k, P(a - .25, e * R + o, 2.72), P(b + .25, e * R + o, 2.72), .17, old, { ends: true }); beam(k, P(a - .3, e * R, 2.95), P(b + .3, e * R, 2.95), .2, old, { ends: true }); }
    const arcPt = (s, h, r = R) => P(s, Math.cos(h) * r, EAVE + Math.sin(h) * r), seg = near ? 11 : mid ? 8 : 6, every = near ? .62 : mid ? 1.55 : 6, hoops = Math.round(L / every);
    for (let i = 0; i <= hoops; i++) { const s = a + L * i / hoops, end = i === 0 || i === hoops; for (let j = 0; j < seg; j++) beam(k, arcPt(s, Math.PI * j / seg), arcPt(s, Math.PI * (j + 1) / seg), end ? .16 : near ? .055 : .08, end ? old : bark); }
    for (const h of near ? [.12, .27, .42, .5, .58, .73, .88] : [.25, .5, .75]) beam(k, arcPt(a, Math.PI * h, R + .05), arcPt(b, Math.PI * h, R + .05), .08, old);
    if (near && !k.mobile) for (let s = a; s < b - .3; s += 1.24) for (const d of [-1, 1]) for (let j = 0; j < 6; j++) { const h0 = Math.PI * (j + .5) / 7, h1 = Math.PI * (j + 1.5) / 7, f = j / 6 * 3.1, g = (j + 1) / 6 * 3.1, x0 = s + (d > 0 ? f : 3.1 - f), x1 = s + (d > 0 ? g : 3.1 - g); if (x0 > b || x1 > b) continue; beam(k, arcPt(x0, h0, R - .05), arcPt(x1, h1, R - .05), .045, bark); }
    const count = Math.round(L * (k.lod === 0 ? (k.mobile ? 26 : 74) : k.lod === 1 ? (k.mobile ? 14 : 30) : 12));
    for (let i = 0; i < count; i++) {
      const s = a + rand() * L, h = Math.PI * (.02 + .96 * rand()), thick = Math.sin(h) < .35 ? .5 : .2;
      if (Math.sin(s * .9) * Math.sin(h * 3 + s * .35) > .62) continue;
      leaves.push([s, h, R + .1 + rand() * thick, rand()]);
    }
    if (mid) for (let s = a; s <= b; s += near ? .62 : 1.24) for (let j = 0; j <= 18; j++) blue.push([...arcPt(s, Math.PI * j / 18, j % 2 ? R - .1 : R + .42), j % 3 ? '#1238ff' : '#2b62ff']);
    if (mid) for (const e of [-1, 1]) for (let s = a; s <= b; s += .5) blue.push([...P(s, e * (R + (s * 2 % 2 < 1 ? -.2 : .32)), 2.62), '#1f4dff']);
  }
  foliage(k, leaves.map(([s, h, r, q]) => ({ p: P(s, Math.cos(h) * r, EAVE + Math.sin(h) * r), n: [V[0] * Math.cos(h), Math.sin(h), V[1] * Math.cos(h)], q })), k.lod === 0 ? .82 : k.lod === 1 ? 1.2 : 2);
  if (mid && blue.length) { k.bulbs(blue, .085, 1.7); nightOnly(k); }
}

function grounds(k) {
  const mid = k.lod < 2, near = k.lod === 0, y = mid ? .03 : .09, clear = (x, z) => rise(x, z) <= 0, lights = [];
  for (const w of WALKS) path(k, w, 3, y, PAVER, { keep: clear });
  for (const w of WIDE) path(k, w, 4.2, y + .025, PAVER, { keep: clear });
  path(k, [[437.6, -182.4], [409.5, -200.8]], 8.4, y + .006, PAVER, { keep: clear });
  k.cap(PROMENADE, y + .05, '#9b9a95', SURF.PAVING);
  k.cap([[384.6, -69.7], [393.6, -54.8], [401, -56.2], [399, -62], [396.4, -67.2], [391.4, -66.8]], y + .08, PAVER, SURF.PAVING);
  k.cap(BED, y + .02, '#5d4a39');
  const [fx, fz] = FOUNTAIN;
  k.cap(circle(fx, fz, 10, mid ? 40 : 18), y + .012, PAVER, SURF.PAVING);
  k.poly([[348, y + .006, -133], [348, y + .006, -124], [375, y + .006, -127.2], [375, y + .006, -131.8]], PAVER, SURF.PAVING, [0, 1, 0]);
  if (mid) k.cap(circle(fx, fz, 4.7, 40), y + .035, '#a9a398', SURF.ASHLAR);
  k.cyl(fx, fz, 3.75, 3.95, 0, .62, '#a06a5c', { seg: 40, finish: SURF.GRANITE });
  k.cyl(fx, fz, 3.2, 3.32, .62, .74, '#15181a', { seg: 40 });
  k.dome(fx, fz, 3.3, .74, .2, '#2a3236', { seg: 40, rings: 4, metal: true });
  spray(k, fx, .85, fz, .85, 2);
  const A = (s, t) => at(39.1 + s, -50.8 + t), rot = Math.atan2(U[1], U[0]), Q = (s0, s1, t0, t1, h, c, f) => k.poly([A(s0, t0), A(s1, t0), A(s1, t1), A(s0, t1)].map(p => [p[0], h, p[1]]), c, f, [0, 1, 0]);
  Q(-9.5, 11.5, -8, 8, y + .012, PAVER, SURF.PAVING); Q(-8.5, 9, -4.9, 4.9, y + .03, '#b9b7b0', SURF.PAVING);
  const bay = A(11.5, 0); k.cap(circle(...bay, 5.6, 28), y + .012, PAVER, SURF.PAVING);
  for (const t of [-6, 6]) k.box(...A(0, t), 16, 1.3, 0, .85, '#3f5b34', { rot, finish: SURF.SHRUB });
  const bed = [...circle(...A(3.2, 0), 2.4, 12), ...circle(...A(-3.2, 0), 2.4, 12)];
  k.box(...A(0, 0), 8.6, 5.6, 0, .24, GRANITE, { rot, finish: SURF.GRANITE }); for (const s of [-4.3, 4.3]) k.cyl(...A(s, 0), 2.1, 2.1, 0, .24, GRANITE, { seg: 24, finish: SURF.GRANITE });
  k.box(...A(0, 0), 8.2, 5.2, .1, .27, '#5b4433', { rot }); for (const s of [-4.2, 4.2]) k.cyl(...A(s, 0), 1.85, 1.85, .1, .275, '#5b4433', { seg: 24 });
  if (mid) {
    for (let i = 0; i < 26; i++) { const a = (i * .381) % 1, b = (i * .618) % 1, p = a + b > 1 ? [1 - a, 1 - b] : [a, b], q = [474.6 + p[0] * 11.6 + p[1] * 13, -163.6 - p[0] * 19 + p[1] * 7.4]; shrub(k, ...q, .7, .8, ['#6d7f45', '#56733f', '#7a5a3f'][i % 3], { seed: i }); }
    for (const p of [[403.9, -77.8], [406, -76.4], [408.1, -75], [410.2, -73.6]]) { k.cyl(...p, .16, .14, 0, .95, IRON, { seg: 12 }); k.dome(...p, .14, .95, .1, IRON, { seg: 12, rings: 3 }); }
    for (const [x, z, a] of [[416.4, -195, 6.4], [431, -185.4, 14]]) { const r = Math.atan2(-18.4, 28.1) * -1; k.box(x, z, a, 1.7, 0, .42, GRANITE, { rot: -r, finish: SURF.GRANITE }); for (let i = 0; i < a - 1; i++) { const d = i - (a - 2) / 2; shrub(k, x + Math.cos(-r) * d, z + Math.sin(-r) * d, .6, .6, '#5f7a43', { y: .4, seed: i }); } }
    const R = rng(1987), red = ['#c3263a', '#d9566e', '#b01f35', '#e58a9a'];
    for (let i = 0; i < (near ? 34 : 16); i++) { const s = -5.4 + 10.8 * R(), t = -2.2 + 4.4 * R(); if (Math.abs(s) > 4.2 && Math.hypot(Math.abs(s) - 4.2, t) > 1.5) continue; shrub(k, ...A(s, t), .42, .75, '#4d6b3a', { y: .25, bloom: red[i % 4], seed: i }); }
    for (let i = 0; i < 13; i++) { const h = -1.3 + 2.6 * i / 12, p = [bay[0] + (U[0] * Math.cos(h) + V[0] * Math.sin(h)) * 3.6, bay[1] + (U[1] * Math.cos(h) + V[1] * Math.sin(h)) * 3.6]; shrub(k, ...p, .5, .8, '#4d6b3a', { bloom: red[i % 4], seed: i }); }
    for (const [s, t] of [[9.4, -2], [9.4, 2], [-9.2, 0]]) bench(k, ...A(s, t), s > 0 ? [-U[0], -U[1]] : U);
    for (let i = 0; i < 5; i++) { const h = 1 + i * .28; bench(k, fx + Math.cos(h) * 9, fz + Math.sin(h) * 9, [-Math.cos(h), -Math.sin(h)]); }
    for (const s of [40, 49.9, 56.2, 62.3, 73.5, 81.5]) bench(k, ...at(s, -11.5), V, { y: H });
    for (const s of [3, 7, 11]) bench(k, ...at(s, -7.2), V, { y: H });
    for (const [x, z] of [[481.5, -88.8], [483.2, -86.2]]) bench(k, x, z, [V[0], V[1]]);
    for (const [x, z] of [[365.8, -132.6]]) bench(k, x, z, [0, 1]);
    for (let s = 34; s < 86; s += 13) acorn(k, ...at(s, -8.9), lights, { y: H });
    for (const p of [at(3, 3.3), at(28, -11.6), at(112, -6.2), at(92, 9.2)]) acorn(k, ...p, lights, { y: H });
    for (const p of [[404, -119.5], [372.8, -119.5], [380, -97], [409.5, -152], [389, -164], [376, -141.5], [447, -94], [458, -86.5], [434, -184]]) if (clear(...p)) acorn(k, ...p, lights);
    globes(k, lights);
    for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const p = at(-3 + i * 2, e > 0 ? 6.3 : -10.4); shrub(k, ...p, .8, .9, i % 3 ? '#7a5a3f' : '#55703f', { y: Math.max(0, rise(...p)) - .1, seed: i }); }
    for (const c of OAKS) { const p = at(...c); k.box(...p, 1.7, 1.7, H, H + .1, GRANITE, { rot, finish: SURF.GRANITE }); k.box(...p, 1.4, 1.4, H + .02, H + .13, '#5b4a38', { rot }); }
  }
  k.cyl(...at(24.7, -9.6), 1.5, 1.5, H, H + .22, '#dedbd1', { seg: 28, finish: SURF.GRANITE });
  k.cap(circle(...PATIO, 6, 32), y + .085, '#d2c6b0', SURF.PAVING); if (mid) k.sweep(circle(...PATIO, 6, 32), .04, [[0, 0], [0, .1], [.35, .1], [.35, 0]], GRANITE, { finish: SURF.GRANITE });
  k.cyl(485, -89, 3.5, 3.5, 0, .5, GRANITE, { seg: 28, finish: SURF.GRANITE }); k.cyl(485, -89, 3.1, 3.1, .3, .53, '#5b4433', { seg: 28 });
  if (mid) for (let i = 0; i < 12; i++) shrub(k, 485 + Math.cos(i * 2.4) * (.6 + i * .19), -89 + Math.sin(i * 2.4) * (.6 + i * .19), .6, .8, i % 2 ? '#56733f' : '#6d7f45', { y: .48, seed: i, bloom: i % 3 ? null : '#e6c64a' });
  for (const [x, z, h] of PINES) conifer(k, x, z, h);
  if (mid) for (const [x, z] of [[471.5, -126.5], [464.8, -109.6], [399.6, -61.2], [417.7, -64.6], [435.6, -67.9], [453.6, -72.2], [471.5, -76.2], [489.6, -80]]) { k.cyl(x, z, 1, 1, 0, .4, '#d8d5cb', { seg: 16 }); k.cyl(x, z, .12, .09, .4, 9, '#e4e2da', { seg: 8 }); k.cyl(x, z, .75, .75, 9, 9.16, '#e4e2da', { seg: 20 }); }
}
const OAKS = [30, 38, 46, 54, 62, 70, 78, 85].map(s => [s, -6.1]);
const PINES = [[430.5, -91.5, 11], [435.5, -190.5, 9], [439, -196, 8], [448, -208, 10], [388, -174, 8], [461, -175.5, 5]];
const SYCAMORES = [[361, -143], [366, -151], [357.5, -133.5], [364, -139], [373, -158.5], [380.5, -165], [388.5, -178.5], [398, -183], [409, -188.5], [421, -200.5], [430, -205], [362, -121], [365.5, -112], [370, -105], [372.5, -99.5], [382, -86.5]];
const SHADE = [[393, -112], [387.5, -117], [380, -114], [395, -98], [388, -92.5], [402, -93], [399, -104], [418, -152], [424, -158], [413, -163], [428, -165.5], [403, -166], [436, -169], [444, -114], [462, -200.5], [469.5, -186.5], [477, -204], [452, -190.5], [413, -60.6], [424, -62.4], [444, -65.6]];

export const columbusPark = [{
  name: 'Christopher Columbus Waterfront Park', home: 'civic', ghost: true, bare: true, open: true, height: 8, outline: [RING], error: [.12, .55, 2.6],
  trees: [...OAKS.map(p => at(...p)), ...SYCAMORES, ...SHADE],
  walls: [
    ...SPANS.flatMap(([a, b]) => { const n = Math.round((b - a) / 3.1); return Array.from({ length: n + 1 }, (_, i) => [-2.55, 2.55].map(t => { const r = circle(...at(a + .35 + (b - a - .7) * i / n, t), .32, 6); return [...r, r[0]]; })).flat(); }),
    ...[[...FOUNTAIN, 3.95], [485, -89, 3.5]].map(([x, z, r]) => { const c = circle(x, z, r, 14); return [...c, c[0]]; }),
    [at(-4.8, -8.2), at(14.2, -8.2)], [at(-8.8, -8.1), at(-5, -8.1)], [at(-8.8, 4.2), at(-5, 4.2)], [at(114.8, -7.2), at(119.8, -7.2)], [at(114.8, 4.1), at(119.8, 4.1)], [at(87.5, 10), at(87.5, 19)], [at(95.8, 10), at(95.8, 19)],
    [at(30.4, -57.1), at(47.1, -57.1), at(47.1, -56.4), at(30.4, -56.4), at(30.4, -57.1)], [at(31.1, -45.4), at(47.1, -45.4), at(47.1, -44.2), at(31.1, -44.2), at(31.1, -45.4)],
  ],
  build(k, home, world) {
    if (world && home === 'civic') {
      const cut = (x, z) => rise(x, z) > 0 || inside([x, z], PROMENADE) || inside([x, z], BED) || Math.abs(x - 423.5 + (z + 191.6) * 1.527) < 9.5 && x > 405 && x < 442 && z < -178 || Math.hypot(x - FOUNTAIN[0], z - FOUNTAIN[1]) < 10.2 || Math.hypot(x - PATIO[0], z - PATIO[1]) < 6.4 || (([s, t]) => Math.abs(s - 41) < 12 && Math.abs(t + 50.8) < 8.2)(back(x, z)) || [...WALKS, ...WIDE].some(w => w.some((p, i) => { if (!i) return false; const q = w[i - 1], d = [p[0] - q[0], p[1] - q[1]], f = Math.max(0, Math.min(1, ((x - q[0]) * d[0] + (z - q[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(x - q[0] - d[0] * f, z - q[1] - d[1] * f) < (w.length > 15 ? 2.5 : 1.95); }));
      const marks = [...PROMENADE, ...BED, ...WALKS.flat(), ...WIDE.flat(), at(-14, -38), at(-14, 28), at(126, -38), at(126, 28), at(29, -59), at(29, -42.6), at(53, -59), at(53, -42.6), [405, -210], [442, -173], [FOUNTAIN[0] - 10.2, FOUNTAIN[1] - 10.2], [FOUNTAIN[0] + 10.2, FOUNTAIN[1] + 10.2], [PATIO[0] - 6.4, PATIO[1] - 6.4], [PATIO[0] + 6.4, PATIO[1] + 6.4]];
      const x0 = Math.min(...marks.map(p => p[0])) - 4, x1 = Math.max(...marks.map(p => p[0])) + 4, z0 = Math.min(...marks.map(p => p[1])) - 4, z1 = Math.max(...marks.map(p => p[1])) + 4;
      lawnCuts.set('columbus-park', { world, inside: (x, z) => x > x0 && x < x1 && z > z0 && z < z1 && cut(x, z), cut });
    }
    terrace(k); trellis(k); grounds(k); leafOut(k);
  },
  after(world, streets, to) {
    const o = to(0, 0); if (o[0] || o[1]) return;
    const base = world.pavementY;
    world.pavementY = (x, z, ref) => { const h = x > 370 && x < 510 && z > -215 && z < -50 ? rise(x, z) : 0; return h > 0 ? .15 + h : base(x, z, ref); };
  },
}];
