import { beam, tidy } from './kit.js';

const FED = [[412.3, -381.9], [401.2, -388], [396.4, -379.3], [394, -380.7], [393, -378.9], [394, -378.3], [389.3, -369.8], [363.6, -384], [368.3, -392.5], [369.6, -391.8], [370.6, -393.6], [368, -395], [372.9, -403.6], [371.4, -404.4], [379, -417.9], [380.4, -417.1], [389.5, -433.3], [392, -431.8], [393, -433.5], [391.5, -434.3], [396.4, -443.1], [422.3, -428.8], [417.4, -420.1], [416.4, -420.6], [415.4, -419], [417.8, -417.6], [408.8, -401.5], [419.1, -395.8], [439, -433.2], [420.7, -456.9], [437.4, -487.4], [462.6, -454], [464.1, -457.5], [512.5, -393.3], [484.3, -341.3], [474.8, -346.4], [472.7, -342.6], [409.3, -376.5]];
const PIERS = [[[363.6, -384], [368.3, -392.5], [394, -378.3], [389.3, -369.8]], [[391.5, -434.3], [417.4, -420.1], [422.3, -428.8], [396.4, -443.1]]];
const INNER = [[371.4, -404.4], [379, -417.9], [386.1, -414], [396, -431.8], [412.7, -422.6], [402.7, -404.8], [419.1, -395.8], [439, -433.2], [420.7, -456.9], [437.4, -487.4], [484, -425.6], [449.2, -361.6], [395.2, -391.3], [389.4, -380.9], [372.7, -390.1], [378.5, -400.5]];
const TERRACE = [[462.6, -454], [464.1, -457.5], [505.5, -402.7], [472.7, -342.6], [409.3, -376.5], [412.3, -381.9], [449.2, -361.6], [484, -425.6]];
const DOCK = [[474.8, -346.4], [505.5, -402.7], [512.5, -393.3], [484.3, -341.3]];
const O = [392.95, -406.35], U = [.4892, -.8722], V = [-.8722, -.4892];
const at = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const TONES = ['#c9cccb', '#c3c7c6', '#cdd0ce', '#bfc3c3', '#c6c9c7'];
const JOINT = '#8b9190', SOFFIT = '#858b8a', NIGHT = '#262d31';

function skin(k, a, b, y0, y1, wide = 3.3, tall = 5.7) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = [-dz / L, 0, dx / L], near = k.lod === 0 && !k.mobile;
  const step = k.lod > 1 ? 3 : k.lod ? 1.5 : 1, nx = Math.max(1, Math.round(L / wide / step)), ny = Math.max(1, Math.round((y1 - y0) / tall / step)), g = near ? .02 : 0;
  const P = (t, y, d = 0) => [a[0] + dx * t / L + n[0] * d, y, a[1] + dz * t / L + n[2] * d];
  if (near) k.poly([P(0, y0, -.4), P(L, y0, -.4), P(L, y1, -.4), P(0, y1, -.4)], JOINT, 0, n);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const l = L * i / nx + g, r = L * (i + 1) / nx - g, lo = y0 + (y1 - y0) * j / ny + g, hi = y0 + (y1 - y0) * (j + 1) / ny - g;
    k.poly([P(l, lo), P(r, lo), P(r, hi), P(l, hi)], TONES[(i * 7 + j * 3 + (i * j) % 4 + Math.round(a[0])) % 5], 0, n);
  }
}
const clad = (k, ring, y0, y1, ...s) => { const r = tidy(ring); r.forEach((p, i) => skin(k, p, r[(i + 1) % r.length], y0, y1, ...s)); };
const slab = (u, v) => [at(-u, -v), at(u, -v), at(u, v), at(-u, v)];

const FIRST = 43.4, STOREYS = 29, RISE = 4.06, LAST = FIRST + STOREYS * RISE, CROWN = LAST + 4.6;
const RIB = [[0, 1.35], [1.15, 1.2], [2, .12], [2, -.12], [0, -.12]];

function washboard(k, side) {
  const face = 14.2, half = 22, turn = side > 0 ? 1 : -1;
  const a = at(-half * turn, face * side), b = at(half * turn, face * side), n = [V[0] * side, 0, V[1] * side];
  const flip = -(b[1] - a[1]) * n[0] + (b[0] - a[0]) * n[2] < 0, [p, q] = flip ? [b, a] : [a, b];
  k.wall(p, q, FIRST, LAST, { wall: '#5b6566', glass: '#587179', refl: .5, bay: 1.62, floor: RISE, win: [.94, .9], recess: .12, bars: [0, 1], metal: .4, seed: 5 });
  const at3 = (c, [d, y], base) => [c[0] + n[0] * d, base + y, c[1] + n[2] * d];
  const rib = k.lod > 1 ? [RIB[0], RIB[2], RIB[4]] : RIB;
  for (let i = 0; i <= STOREYS; i++) {
    const y = FIRST + i * RISE - (i === STOREYS ? .4 : 0), tone = TONES[(i * 3) % 5];
    for (let j = 0; j + 1 < rib.length; j++) {
      const [s, t] = [rib[j], rib[j + 1]], out = s[1] - t[1], up = t[0] - s[0], l = Math.hypot(out, up) || 1;
      k.poly([at3(p, s, y), at3(q, s, y), at3(q, t, y), at3(p, t, y)], up < 0 ? SOFFIT : tone, 0, [n[0] * out / l, up / l, n[2] * out / l]);
    }
    if (k.lod < 2) for (const [c, e] of [[p, -1], [q, 1]]) k.poly(RIB.map(r => at3(c, r, y)), tone, 0, [(q[0] - p[0]) * e, 0, (q[1] - p[1]) * e]);
  }
}

const RIBBON = { wall: '#c4c8c6', glass: '#2f3d44', refl: .35, bay: 7.4, floor: 3.75, win: [.985, .4], recess: .55, bars: [4, 0], metal: .1, seed: 3 };

function fed(k) {
  for (const r of PIERS) { clad(k, r, 0, 187); k.cap(r, 187, '#a5a9a7'); }
  k.prism(slab(23.95, 14.1), 30, LAST, JOINT, false);
  for (const s of [-1, 1]) washboard(k, s);
  clad(k, slab(22, 16.2), 31.4, FIRST - .15, 4.4, 5.6);
  k.cap(slab(22, 16.2), FIRST - .15, '#aeb2b0');
  k.loft(tidy(slab(21, 14.2)), 30, tidy(slab(22, 16.2)), 31.4, SOFFIT);
  k.cap(slab(21, 14.2), 30, SOFFIT, 0, true);
  if (k.lod < 2) for (let u = -18; u <= 18; u += 4.5) k.prism(slab(.22, 13.2).map(p => [p[0] + U[0] * u, p[1] + U[1] * u]), 29.6, 30, '#727877', '#727877');
  k.prism(slab(23.95, 11), LAST, CROWN, NIGHT, false);
  k.cap(slab(22, 14.2), LAST, SOFFIT);
  k.cap(slab(22, 16.2), CROWN, SOFFIT, 0, true);
  if (k.lod < 2) for (const s of [-1, 1]) for (let u = -16.5; u <= 16.5; u += 5.5) { const [x, z] = at(u, 14 * s); k.box(x, z, .6, .6, LAST, CROWN, '#a9adab', { rot: Math.atan2(U[1], U[0]) }); }
  clad(k, slab(22, 16.2), CROWN, 180, 4.4, 4.7);
  k.roof(slab(22, 16.2), 178.6, { floor: '#7c7f7d', wall: '#b9bdbb', height: 1.4 });
  k.prism(slab(9, 4.8), 178.6, 182, '#a2a6a4', '#7c7f7d');
  const deck = { floor: '#8d8f8b', wall: '#c4c8c6', height: 1 };
  k.prism(INNER, 0, 15, RIBBON, deck);
  k.prism(TERRACE, 0, 10, { ...RIBBON, floor: 5 }, deck);
  k.prism(DOCK, 0, 4, { ...RIBBON, floor: 4, win: [.985, .34] }, { ...deck, height: .8 });
  if (k.lod < 2) {
    for (const [r, ys] of [[INNER, [3.7, 7.5, 11.2, 15]], [TERRACE, [5, 10]]]) for (const y of ys) k.sweep(r, y - .1, [[0, -.16], [.22, -.16], [.22, .14], [0, .14]], '#d3d6d4');
    const a = [371.4, -404.4], b = [379, -417.9], w = (s, d) => [a[0] + (b[0] - a[0]) * s + V[0] * d, a[1] + (b[1] - a[1]) * s + V[1] * d];
    const bay = (s0, s1, d, y0, y1, c, metal) => k.poly([[...w(s1, d)], [...w(s0, d)]].map(([x, z]) => [x, y0, z]).concat([w(s0, d), w(s1, d)].map(([x, z]) => [x, y1, z])), c, 0, [V[0], 0, V[1]], metal);
    bay(.16, .84, .06, 0, 3.4, '#1f272b');
    for (let i = 0; i <= 8; i++) { const [x, z] = w(.16 + .085 * i, .1); k.box(x, z, .1, .1, 0, 3.4, '#a9afae', { metal: true }); }
    k.prism([w(.12, 0), w(.88, 0), w(.88, 2.6), w(.12, 2.6)], 3.4, 3.75, '#d3d6d4', '#b9bdbb');
    k.cap([w(.12, 0), w(.88, 0), w(.88, 2.6), w(.12, 2.6)], 3.4, SOFFIT, 0, true);
  }
}

const HEADS = [
  { name: 'Dewey Square', door: [287.75, -428.7], back: [297.2, -422.6], w: 6.25 },
  { name: 'Summer Street', door: [327, -406.2], back: [317.85, -412.3], w: 4.85 },
  { name: 'Financial Center', door: [262.7, -389.85], back: [272.5, -385.85], w: 6.4 },
  { name: 'Atlantic Avenue', door: [324, -370.1], back: [314.85, -376.2], w: 4.85 },
];
const FROST = ['#c2cfca', '#bccac5', '#c8d3ce', '#b7c6c2'], STEEL = '#4b504f', STONE = '#6d6964';

function headhouse(k, { door, back, w }) {
  const L = Math.hypot(back[0] - door[0], back[1] - door[1]), e = [(back[0] - door[0]) / L, (back[1] - door[1]) / L], f = [-e[1], e[0]], H = w / 2, TOP = 5.4, B = .95;
  const P = (t, s, y) => [door[0] + e[0] * t + f[0] * s, y, door[1] + e[1] * t + f[1] * s], G = (t, s) => { const p = P(t, s, 0); return [p[0], p[2]]; };
  const J = B + (TOP - B) / 2, F0 = 2.2, P1 = 3.4, P2 = 5, near = k.lod === 0;
  const front = h => h < .5 ? F0 * (1 - 2 * h) : P1 * (2 * h - 1), rear = h => L + (P2 - L) * h;
  const on = (t, h, s, d = 0) => { const p = P(t, s * H * (1 - h), B + (TOP - B) * h), r = TOP - B, l = Math.hypot(r, H); return [p[0] + f[0] * s * d * r / l, p[1] + d * H / l, p[2] + f[1] * s * d * r / l]; };
  const lean = s => [f[0] * s * (TOP - B), H, f[1] * s * (TOP - B)];
  for (const s of [-1, 1]) {
    k.poly([on(front(0), 0, s), on(rear(0), 0, s), on(rear(.17), .17, s), on(front(.17), .17, s)], '#5f7780', 0, lean(s));
    const rows = near ? 5 : 1;
    for (let j = 0; j < rows; j++) {
      const lo = .17 + .83 * j / rows, hi = .17 + .83 * (j + 1) / rows, ring = [on(front(lo), lo, s), on(rear(lo), lo, s), on(rear(hi), hi, s), on(front(hi), hi, s)];
      if (lo < .5 && hi > .5) ring.push(on(0, .5, s));
      k.poly(ring, FROST[(j + (s > 0 ? 1 : 0)) % 4], 0, lean(s));
    }
    k.poly([on(front(0), 0, s, -.05), on(0, .5, s, -.05), on(P1, 1, s, -.05), on(P2, 1, s, -.05), on(P2, 0, s, -.05)], '#a9b8b4', 0, lean(s).map(v => -v));
    if (k.lod < 2) {
      const bar = (a, b, wide = .08) => beam(k, a, b, wide, STEEL);
      for (const [a, b] of [[on(front(0), 0, s), on(0, .5, s)], [on(0, .5, s), on(P1, 1, s)], [on(rear(0), 0, s), on(P2, 1, s)], [on(front(0), 0, s), on(rear(0), 0, s)]]) bar(a, b, .13);
      if (near) for (let j = 0; j <= 5; j++) {
        const lo = j ? .17 + .83 * (j - 1) / 5 : 0, hi = .17 + .83 * j / 5;
        if (j < 5) bar(on(front(hi), hi, s, .03), on(rear(hi), hi, s, .03));
        for (let t = (j % 2) * .75 + .4; t < L; t += 1.5) {
          const t1 = t - (hi - lo) * 2 * F0;
          if (t > front(lo) + .2 && t < rear(lo) - .2 && t1 > front(hi) + .1 && t1 < rear(hi) - .1) bar(on(t, lo, s, .03), on(t1, hi, s, .03), .06);
        }
      }
    }
  }
  const Q = s => P(0, s * H / 2, J), peak = P(P1, 0, TOP), rise = [-e[0] * (TOP - J), P1, -e[1] * (TOP - J)];
  k.poly([Q(-1), Q(1), peak], FROST[2], 0, rise);
  k.poly([Q(-1), Q(1), peak].map(p => [p[0], p[1] - .06, p[2]]), '#a9b8b4', 0, rise.map(v => -v));
  k.poly([P(L, -H, B), P(L, H, B), P(P2, 0, TOP)], FROST[1], 0, [e[0] * (TOP - B), L - P2, e[1] * (TOP - B)]);
  if (k.lod < 2) {
    beam(k, Q(-1), Q(1), .16, STEEL); beam(k, P(P1, 0, TOP), P(P2, 0, TOP), .13, STEEL);
    if (near) for (const h of [.17, .38, .58, .79]) beam(k, on(rear(h), h, -1), on(rear(h), h, 1), .07, STEEL);
  }
  const base = (a, b) => k.prism([a[0], a[1], b[1], b[0]].map(p => G(...p)), 0, B, STONE, '#7b7771');
  for (const s of [-1, 1]) base([[1.7, s * (H + .12)], [L + .12, s * (H + .12)]], [[1.7, s * (H - .3)], [L + .12, s * (H - .3)]]);
  base([[L - .3, -H - .12], [L + .12, -H - .12]], [[L - .3, H + .12], [L + .12, H + .12]]);
  const T = 2.7, h0 = J + (TOP - J) * T / P1 - .12, h1 = .5 * H * (1 - T / P1);
  k.poly([P(T, -H + .1, 0), P(T, H - .1, 0), P(T, H - .15, B), P(T, h1, h0), P(T, -h1, h0), P(T, -H + .15, B)], '#27343a', 0, [-e[0], 0, -e[1]]);
  if (k.lod < 2) {
    for (const s of [-1.25, 0, 1.25]) { const [x, z] = G(T - .06, s); k.box(x, z, .1, .1, 0, 2.25, '#b9bebd', { metal: true }); }
    const mid = G(T - .1, 0);
    k.sign(mid[0], 2.62, mid[1], 2.5, .62, [-e[0], -e[1]], (c, W, Y) => {
      c.fillStyle = '#eceeed'; c.fillRect(0, 0, W, Y);
      c.fillStyle = '#c8202f'; c.fillRect(0, Y * .4, W, Y * .3);
      c.fillStyle = '#7d868c'; c.fillRect(0, Y * .7, W, Y * .3);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#16191b'; c.font = `bold ${Y * .32}px Helvetica, Arial, sans-serif`; c.fillText('SOUTH STATION', W / 2, Y * .21);
      c.fillStyle = '#fff'; c.font = `bold ${Y * .22}px Helvetica, Arial, sans-serif`; c.fillText('RED LINE - ALL TRAINS', W / 2, Y * .56); c.fillText('SILVER LINE', W / 2, Y * .86);
    });
  }
  if (near) for (const s of [-1, 1]) for (const [a, b] of [[P(.4, s * (H - .1), .95), P(1.75, s * (H - .1), .95)], [P(.4, s * (H - .1), 0), P(.4, s * (H - .1), .95)], [P(.4, s * (H - .1), .5), P(1.75, s * (H - .1), .5)]]) beam(k, a, b, .06, '#c6caca', { metal: true });
}
const plan = ({ door, back, w }) => { const L = Math.hypot(back[0] - door[0], back[1] - door[1]), f = [-(back[1] - door[1]) / L * w / 2, (back[0] - door[0]) / L * w / 2]; return [[door[0] + f[0], door[1] + f[1]], [back[0] + f[0], back[1] + f[1]], [back[0] - f[0], back[1] - f[1]], [door[0] - f[0], door[1] - f[1]]]; };

const LIFT = [[299.4, -428.3], [301.8, -426.6], [303.9, -429.5], [301.5, -431.2]];
function lift(k) {
  k.prism(LIFT, 0, .95, STONE, false);
  k.prism(LIFT, .95, 3.9, k.lod > 1 ? FROST[0] : { wall: STEEL, glass: '#c2cfca', refl: .05, bay: 1.2, floor: .98, win: [.93, .92], recess: .03 }, false);
  k.prism(LIFT, 3.9, 4.15, STEEL, '#8a908e');
  if (k.lod < 2) {
    const [a, b] = [LIFT[0], LIFT[3]], n = [-.84, -.55], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], t = [(b[0] - a[0]) / 3.57, (b[1] - a[1]) / 3.57];
    const p = (s, y) => [m[0] + t[0] * s + n[0] * .06, y, m[1] + t[1] * s + n[1] * .06];
    k.poly([p(-.65, 0), p(.65, 0), p(.65, 2.2), p(-.65, 2.2)], '#8f9695', 0, [n[0], 0, n[1]], true);
  }
}

const INTAKE = [[361.5, -514.3], [389.7, -534.4], [403.8, -514.9], [375.6, -494.8]];
const HALL = [[398, -522.9], [400.5, -519.5], [395, -515.6], [398.3, -511], [375.6, -494.8], [369.8, -502.8]];
const SHAFT = [[395, -515.6], [398.3, -511], [403.8, -514.9], [400.5, -519.5]];
const DRUM = { a: [366, -508.75], b: [393.85, -528.65], r: 7.1 };
const ZINC = ['#a9afb3', '#a4aaae', '#aeb3b7'], SEAM = '#7d8488';
function intake(k) {
  k.prism(HALL, 0, 13, '#c0a698', { floor: '#8d8a84', wall: '#b59c8f', height: .9 });
  const a = [375.6, -494.8], u = [.814, -.581], n = [.581, 0, .814], P = (s, y, d) => [a[0] + u[0] * s + n[0] * d, y, a[1] + u[1] * s + n[2] * d];
  const pane = (s0, s1, y0, y1, d, c, m) => k.poly([P(s0, y0, d), P(s1, y0, d), P(s1, y1, d), P(s0, y1, d)], c, 0, n, m);
  for (let i = 0; i < 4; i++) {
    const s = 3 + i * 6.1;
    pane(s, s + 2.7, .9, 11, .04, '#4f828b');
    if (k.lod < 2) {
      for (const [p, q, y0, y1] of [[s - .22, s, .7, 11.2], [s + 2.7, s + 2.92, .7, 11.2]]) k.prism([P(p, 0, 0), P(q, 0, 0), P(q, 0, .3), P(p, 0, .3)].map(v => [v[0], v[2]]), y0, y1, '#a98f82', '#a98f82');
      for (let y = 2.6; y < 11; y += 1.68) beam(k, P(s, y, .1), P(s + 2.7, y, .1), .1, '#6d7a7e');
      beam(k, P(s + 1.35, .9, .1), P(s + 1.35, 11, .1), .1, '#6d7a7e');
    }
  }
  if (k.lod === 0) for (const y of [3.3, 6.6, 9.9]) for (let i = 0; i < 5; i++) pane(i ? 3 + (i - 1) * 6.1 + 3 : .1, i < 4 ? 3 + i * 6.1 - .3 : 27.6, y, y + .05, .03, '#94796d');
  const r = SHAFT, hi = [15.2, 15.2, 20, 20], Q = (p, y) => [p[0], y, p[1]], q = [r[1], r[2], r[3], r[0]];
  const rows = k.lod > 1 ? 1 : k.lod ? 6 : 16;
  const side = (p, s, y0, y1, out) => { for (let j = 0; j < rows; j++) { const f = j / rows, g = (j + 1) / rows; k.poly([Q(p, y0 * f), Q(s, y1 * f), Q(s, y1 * g), Q(p, y0 * g)], ZINC[j % 3], 0, out); if (k.lod === 0 && j) beam(k, Q(p, y0 * f), Q(s, y1 * f), .05, SEAM); } };
  const c = [399.4, -515.25], away = (p, s) => { const m = [(p[0] + s[0]) / 2 - c[0], (p[1] + s[1]) / 2 - c[1]]; const d = [s[1] - p[1], -(s[0] - p[0])]; return d[0] * m[0] + d[1] * m[1] > 0 ? [d[0], 0, d[1]] : [-d[0], 0, -d[1]]; };
  for (let i = 0; i < 4; i++) side(q[i], q[(i + 1) % 4], hi[i], hi[(i + 1) % 4], away(q[i], q[(i + 1) % 4]));
  k.poly(q.map((p, i) => Q(p, hi[i])), ZINC[2], 0, [n[0] * 4.8, 5.6, n[2] * 4.8]);
  if (k.lod < 2) { const g = (s, y) => [q[0][0] + (q[1][0] - q[0][0]) * s + n[0] * .04, y, q[0][1] + (q[1][1] - q[0][1]) * s + n[2] * .04]; k.poly([g(.12, 12.4), g(.88, 12.4), g(.88, 12.9), g(.12, 12.9)], '#2b3033', 0, n); }
  const { a: d0, b: d1, r: R } = DRUM, seg = k.lod > 1 ? 6 : k.lod ? 10 : 18, v = [.581, .814];
  const edge = Array.from({ length: seg + 1 }, (_, i) => { const t = Math.PI * i / seg; return [Math.cos(t) * R, 13 + Math.sin(t) * 7]; });
  const X = (e, [s, y]) => [e[0] + v[0] * s, y, e[1] + v[1] * s], bays = k.lod ? 1 : 12;
  for (let i = 0; i < seg; i++) for (let j = 0; j < bays; j++) {
    const f = t => [d0[0] + (d1[0] - d0[0]) * t, d0[1] + (d1[1] - d0[1]) * t], [e, g] = [f(j / bays), f((j + 1) / bays)], t = Math.PI * (i + .5) / seg;
    k.poly([X(e, edge[i]), X(g, edge[i]), X(g, edge[i + 1]), X(e, edge[i + 1])], ZINC[(i + j) % 3], 0, [v[0] * Math.cos(t), Math.sin(t), v[1] * Math.cos(t)]);
  }
  for (const [e, s] of [[d0, -1], [d1, 1]]) k.poly([X(e, [R, 0]), ...edge.map(p => X(e, p)), X(e, [-R, 0])], ZINC[1], 0, [u[0] * s, 0, u[1] * s]);
  if (k.lod === 0) for (const e of [d0, d1]) {
    for (let y = 1.2; y < 20; y += 1.2) { const w = y < 13 ? R : R * Math.sqrt(1 - ((y - 13) / 7) ** 2); beam(k, X(e, [-w, y]), X(e, [w, y]), .05, SEAM); }
    for (let x = -4.8; x < 5; x += 2.4) beam(k, X(e, [x, 0]), X(e, [x, 13 + 7 * Math.sqrt(1 - (x / R) ** 2)]), .05, SEAM);
  }
  const w = [d0, d1].map(e => X(e, [-R, 0]));
  k.wall([w[1][0], w[1][2]], [w[0][0], w[0][2]], 0, 13, ZINC[0]);
  k.wall([w[0][0], w[0][2]], [w[1][0], w[1][2]], 0, 13, ZINC[0]);
  if (k.lod < 2) for (let y = 1.6; y < 13; y += 1.6) beam(k, [w[0][0], y, w[0][2]], [w[1][0], y, w[1][2]], .09, '#8b9296', { metal: true });
}

const CIVIC_FED = [[235.3, 814.2], [224.3, 808.1], [219.5, 816.7], [217.1, 815.4], [216.1, 817.2], [217.1, 817.8], [212.4, 826.2], [186.7, 812.0], [191.4, 803.6], [192.7, 804.3], [193.7, 802.5], [191.1, 801.1], [196.0, 792.4], [194.5, 791.6], [202.0, 778.1], [203.5, 778.9], [212.5, 762.8], [215.1, 764.2], [216.1, 762.5], [214.6, 761.7], [219.5, 752.9], [245.4, 767.2], [240.5, 776.0], [239.4, 775.4], [238.5, 777.1], [240.9, 778.4], [231.9, 794.6], [242.2, 800.3], [262.1, 762.8], [243.7, 739.1], [260.5, 708.7], [285.6, 742.0], [287.2, 738.5], [335.6, 802.8], [307.4, 854.8], [297.8, 849.6], [295.8, 853.5], [232.4, 819.6]];
const CIVIC_YARD = [[197, 759], [238, 759], [238, 820], [197, 820]];
const clearYard = (world, streets, to) => {
  const corners = CIVIC_YARD.map(p => to(...p));
  for (const cell of world.edgeHash.values()) for (const [o] of cell) if (o.ring.length === 5 && corners.every(c => o.ring.some(p => Math.hypot(p[0] - c[0], p[1] - c[1]) < .1))) o.minH = 99;
};
const common = { home: 'chinatown', wide: true, ghost: true };
export const dewey = [
  { name: 'Federal Reserve Bank site', home: 'civic', height: 190, outline: [CIVIC_FED, CIVIC_YARD], error: [.2, 1, 3.5], build: () => {}, after: clearYard },
  { name: 'Federal Reserve Bank of Boston', ...common, height: 187, outline: [FED, ...PIERS, TERRACE, DOCK], error: [.12, .7, 3], build: fed },
  ...HEADS.map(h => ({ name: `South Station entrance, ${h.name}`, ...common, height: 5.4, outline: [plan(h)], error: [.05, .3, 1.2], build: k => headhouse(k, h) })),
  { name: 'Dewey Square elevator', ...common, height: 4.2, outline: [LIFT], error: [.05, .3, 1.2], build: lift },
  { name: 'Dewey Square Air Intake', ...common, height: 20, outline: [INTAKE], error: [.08, .4, 1.8], build: intake },
];
