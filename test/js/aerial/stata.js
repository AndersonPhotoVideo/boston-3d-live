import { SURF, beam, tidy, arc, inset, rect } from './kit.js';
import { front, xyz, pane, slab, face, letters, glass } from './shop-parts.js';
import { V, quad, skin, hatch, twist, crumple, drum, plate, lawn, solid, sill } from './kendall-parts.js';

const orange = '#f48c0c', deep = '#e07a0c', paving = '#b86f45', coping = '#b9a893', steel = '#b3a895', bright = '#cfc4b0', dark = '#7f776b', yellow = '#e0b62c', white = '#eceeed', pale = '#cfd1cf', T = 5.4;
const brick = { wall: orange, finish: SURF.BRICK, glass: '#4d5f6a', refl: .5, bay: 4.1, floor: 4.05, win: [.46, .56], recess: .26, bars: [1, 0] };
const curtain = { wall: '#6d777c', glass: '#4b6470', refl: .62, bay: 1.7, floor: 2.1, win: [.92, .93], recess: .06, bars: [0, 0], metal: .5 };

const BOWL = [-76.4, 76.8], RIM = 16.4, STAGE = 4.8;
const bowl = (r, n = 14) => arc(BOWL, r, -Math.PI / 2 + .02, -Math.PI * 1.5 - .02, n);
const PODIUM = tidy([[-171, 40], [-164.5, 35.5], [-156, 36.5], [-142, 34], [-140.8, 21.8], [-127, 18], [-115.5, 23], [-104.3, 12.6], [-89.4, 23.2], [-90.5, 33], [-77.5, 33.6], [-69.4, 52.4], [-72.6, 60.2], ...bowl(RIM), [-77, 93.4], [-115.8, 110.6], [-126, 108], [-128.8, 114.8], [-133.6, 112.4], [-154, 107], [-175.6, 105.2], [-174.6, 90.3], [-181.8, 89.2], [-181.5, 76.5], [-190, 77]]);
const GARDEN = tidy([[-151.7, 92], [-150.1, 113.6], [-132, 112.2], [-133.6, 90.6]]);
const LAWN = tidy([[-93.4, 88], [-79, 92.9], [-115.2, 109.4], [-125.6, 106.6], [-126.6, 98.6], [-112, 94]]);
const RAMP = [[-138.9, 112.6], [-133.6, 112.6], [-132.5, 131.6], [-145.9, 137.6], [-148, 133], [-137.9, 128.4]];
const D1 = tidy([[-185.4, 48.8], [-171.1, 39.7], [-162, 53.7], [-175.8, 61.4], [-168.6, 77.2], [-181.6, 78], [-190.3, 78.2], [-199.6, 58.8]]);
const D1TOP = tidy([[-200.1, 65.9], [-195, 77], [-186.3, 73.2], [-185.2, 75.7], [-177.8, 72.5], [-182.2, 62.9], [-185.9, 64.5], [-187.8, 60.4]]);
const D2 = tidy([[-153.8, 91.8], [-154.8, 106.7], [-175.6, 105.2], [-174.6, 90.3]]);
const D3 = tidy([[-182, 77.4], [-167.5, 77.2], [-166.6, 90.8], [-181.8, 89.4]]);
const G1 = tidy([[-104.3, 12.6], [-89.4, 23.2], [-99.7, 36], [-115.1, 25.7]]);
const G2 = tidy([[-140.7, 21.7], [-115.5, 23], [-114.8, 30.5], [-130, 37.2], [-141.5, 36.2]]);
const G3 = tidy([[-117, 29], [-109, 28.2], [-98.6, 37], [-95, 46], [-103.5, 57], [-114, 49], [-130, 37.2]]);
const G4 = tidy([[-95.7, 47.4], [-84.9, 52], [-91.7, 65.1], [-102, 60]]);
const D5 = tidy([[-203.5, 57.5], [-196.4, 47.5], [-188.5, 48.8], [-186, 52], [-196, 62.5], [-200.4, 63.6]]);
const LOBBY = tidy([[-92, 19.4], [-88.4, 14.6], [-80.5, 13.4], [-74.8, 15.6], [-74.2, 25.4], [-78.2, 33.4], [-90.4, 33]]);

function tower(k, ring, y0, y1, { base = 0, spread = .55, spec = brick, roof = '#cfcdc8', seed = 2 } = {}) {
  const s = { ...spec, seed };
  if (base) {
    const wide = inset(ring, -spread), foot = inset(ring, -spread * 2.1), low = Math.min(y0 + 4, base - 4);
    k.loft(foot, y0, wide, low, orange, SURF.BRICK);
    k.prism(wide, low, base, s, false); k.cap(wide, base, coping);
    if (k.lod < 2) for (let i = 0; i < ring.length; i++) {
      const f = front(foot[i], foot[(i + 1) % foot.length]), n = Math.round(f.L / 4.1);
      if (f.L < 6 || low - y0 < 3) continue;
      for (let j = 0; j < n; j++) { const q = f.L * (j + .5) / n; if (!sill(k, f, q - 1.05, q + 1.05, y0 + .75, .14, .16, '#a9aeb0')) continue; pane(k, f, q - 1, q + 1, y0 + .9, y0 + 3, '#8f979b'); pane(k, f, q - .85, q + .85, y0 + 1.02, y0 + 2.88, '#4d5f6a', { d: .09 }); if (!k.lod) pane(k, f, q - .05, q + .05, y0 + 1.02, y0 + 2.88, '#c3c8ca', { d: .12 }); }
    }
    k.prism(ring, base, y1, s, { floor: roof, wall: deep, height: .9, thick: .4, finish: SURF.BRICK });
  } else k.prism(ring, y0, y1, s, { floor: roof, wall: deep, height: .9, thick: .4, finish: SURF.BRICK });
  if (k.lod) return;
  for (let i = 0; i < ring.length; i++) {
    const f = front(ring[i], ring[(i + 1) % ring.length]), n = Math.max(1, Math.round(f.L / s.bay)), from = base || y0, m = Math.max(1, Math.round((y1 - from) / s.floor)), w = f.L / n, h = (y1 - from) / m;
    if (f.L < 3) continue;
    for (let j = 0; j < n; j++) for (let q = 0; q < m; q++) sill(k, f, w * (j + .5 - s.win[0] / 2) - .08, w * (j + .5 + s.win[0] / 2) + .08, from + h * (q + .5 - s.win[1] / 2) - .16, .14, .12, '#a9aeb0');
  }
}
function plant(k, x, z, w, d, y, h, rot, louvre = '#a7abac') {
  k.box(x, z, w, d, y, y + h, '#c9cac7', { rot });
  if (!k.lod) for (let i = 0; i < 3; i++) k.box(x, z, w + .06, d + .06, y + h * (.2 + i * .25), y + h * (.3 + i * .25), louvre, { rot });
}
function podium(k) {
  k.prism(PODIUM, 0, T, { wall: orange, finish: SURF.BRICK, blank: true }, false);
  k.cap(PODIUM, T, paving, SURF.PAVING);
  const E = PODIUM.map((p, i) => front(p, PODIUM[(i + 1) % PODIUM.length]));
  if (k.lod < 2) for (const f of E) {
    const mx = (f.a[0] + f.b[0]) / 2, mz = (f.a[1] + f.b[1]) / 2;
    if (Math.hypot(mx - BOWL[0], mz - BOWL[1]) < RIM + 1 && mx < BOWL[0] + .5 || f.L < 4 || mz > 88 && mx > -130) continue;
    if (mz > 86 || mx > -91 && mz > 30) { slab(k, f, 0, f.L, -.32, .06, T, T + 1, orange, { finish: SURF.BRICK }); if (!k.lod) slab(k, f, 0, f.L, -.36, .1, T + 1, T + 1.1, coping); }
  }
  if (k.lod < 2) {
    const f = E.find(q => q.n[0] > .8 && q.L > 18), c = f.L / 2, step = [[c - 3, 0], [c + 3, 0], [c + 3, 6.4], [c - 3, 6.4]].map(q => f.at(...q));
    k.cap(tidy(step), .07, paving, SURF.PAVING);
    pane(k, f, c - 5, c + 5, 0, 3.9, '#3d4a50', { d: .05 });
    slab(k, f, c - 6, c + 6, 0, 2.2, 4, 4.3, '#a59a87', { bottom: true });
    if (!k.lod) {
      for (let i = 0; i <= 6; i++) { const q = c - 5 + i * 10 / 6; slab(k, f, q - .06, q + .06, 0, .2, 0, 3.9, '#b7b1a5'); }
      slab(k, f, c - 5, c + 5, 0, .16, 2.55, 2.7, '#b7b1a5');
      for (const q of [-1, 1]) for (const o of [-.14, .14]) slab(k, f, c + q * 1.667 + o - .025 - q * .83, c + q * 1.667 + o + .025 - q * .83, .1, .22, .85, 1.75, '#dcd8ce');
    }
  }
  lawn(k, LAWN, T + .05);
  for (const [x, z, h, r] of [[-118, 98, 13, 3.2], [-112.6, 101.4, 12, 3], [-104, 97, 7, 3.2], [-99, 93.6, 5, 2.2], [-121.6, 103, 9, 2.6]].slice(0, k.lod ? 2 : 5)) {
    k.cyl(x, z, .24, .18, T, T + h * .3, '#5b4a3a', { seg: 6, cap: false });
    if (h > 8) for (const [a, b, q] of [[.14, .55, 1], [.38, .8, .72], [.62, 1, .46]]) k.cyl(x, z, r * q, .06, T + h * a, T + h * b, '#3f5637', { seg: 9, finish: SURF.SHRUB, cap: false });
    else k.dome(x, z, r, T + h * .3, h * .7, '#5f7a42', { seg: 10, rings: 4, finish: SURF.SHRUB });
  }
}
function amphitheatre(k) {
  const n = k.lod ? 1 : 12, m = k.lod === 2 ? 5 : k.lod ? 8 : 14, w = (RIM - STAGE) / n, a0 = -Math.PI / 2 + .02, a1 = -Math.PI * 1.5 - .02;
  if (k.lod) { const A = arc(BOWL, STAGE, a0, a1, m), B = arc(BOWL, RIM, a0, a1, m); for (let i = 0; i < m; i++) k.poly([V(A[i], .05), V(A[i + 1], .05), V(B[i + 1], T), V(B[i], T)], '#d88432', SURF.BRICK, [BOWL[0] - (A[i][0] + A[i + 1][0]) / 2, 9, BOWL[1] - (A[i][1] + A[i + 1][1]) / 2]); }
  else for (let q = 0; q < n; q++) {
    const A = arc(BOWL, STAGE + q * w, a0, a1, m), B = arc(BOWL, STAGE + (q + 1) * w, a0, a1, m), y = T * q / n, h = T * (q + 1) / n;
    for (let i = 0; i < m; i++) {
      k.poly([V(A[i], y), V(A[i + 1], y), V(A[i + 1], h), V(A[i], h)], orange, SURF.BRICK, [BOWL[0] - (A[i][0] + A[i + 1][0]) / 2, 0, BOWL[1] - (A[i][1] + A[i + 1][1]) / 2]);
      k.poly([V(A[i], h), V(A[i + 1], h), V(B[i + 1], h), V(B[i], h)], q % 2 ? '#c09a80' : '#b88a6e', SURF.PAVING, [0, 1, 0]);
    }
  }
  for (const a of [a0, a1]) {
    const p = arc(BOWL, STAGE, a, a, 1)[0], q = arc(BOWL, RIM, a, a, 1)[0], s = a === a0 ? -1 : 1, d = s * .55;
    k.poly([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], T, q[1]]], orange, SURF.BRICK, [1, 0, 0]);
    if (k.lod < 2) { const P = [[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], T + .75, q[1]], [p[0], .75, p[1]]]; k.poly(P.map(v => [v[0] + .5, v[1], v[2]]), orange, SURF.BRICK, [1, 0, 0]); k.poly([P[3], P[2], [P[2][0] + .5, P[2][1], P[2][2]], [P[3][0] + .5, P[3][1], P[3][2]]], coping, 0, [0, 1, d * .1]); k.poly([[p[0], 0, p[1]], [p[0] + .5, 0, p[1]], [p[0] + .5, .75, p[1]], [p[0], .75, p[1]]], coping, 0, [0, 0, -s]); }
  }
}
function garden(k) {
  k.prism(GARDEN, T, 8.6, { wall: orange, finish: SURF.BRICK, blank: true }, false);
  if (k.lod === 2) { k.cap(GARDEN, 8.6, '#7d6a50'); return; }
  k.prism(GARDEN, 0, T, { wall: orange, finish: SURF.BRICK, blank: true }, false);
  const r = inset(GARDEN, 2); k.cap(r, 8.2, '#6f6a48', SURF.GRASS);
  const n = GARDEN.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.poly([V(GARDEN[i], 8.6), V(GARDEN[j], 8.6), V(r[j], 8.6), V(r[i], 8.6)], coping, 0, [0, 1, 0]); k.poly([V(r[i], 8.2), V(r[j], 8.2), V(r[j], 8.6), V(r[i], 8.6)], orange, SURF.BRICK, [GARDEN[i][1] - GARDEN[j][1], 0, GARDEN[j][0] - GARDEN[i][0]].map(v => -v)); }
  k.box(-141.8, 102, 7.4, 7.8, 8.2, 11.4, orange, { rot: .07, finish: SURF.BRICK }); k.box(-141.8, 102, 6.8, 7.2, 11.4, 11.6, coping, { rot: .07 });
  k.box(-127.4, 104.4, 7, 7.4, T, 9.6, orange, { rot: .07, finish: SURF.BRICK }); k.box(-127.4, 104.4, 7.2, 7.6, 9.6, 9.85, pale, { rot: .07 });
}
function stairs(k) {
  const [a, b, c, d, e, g] = RAMP, mid = 2.9;
  const flight = (L0, R0, L1, R1, y0, y1, n) => {
    if (k.lod) { const p = [V(L0, y0), V(R0, y0), V(R1, y1), V(L1, y1)]; k.poly(p, '#b88a6e', SURF.PAVING, [0, 1, 0]); return; }
    const at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], way = [L0[0] - L1[0], 0, L0[1] - L1[1]];
    for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, y = y0 + (y1 - y0) * v, p = [at(L0, L1, u), at(R0, R1, u), at(R0, R1, v), at(L0, L1, v)], lo = y0 + (y1 - y0) * u; k.poly([V(p[0], lo), V(p[1], lo), V(p[1], y), V(p[0], y)], '#a8755a', 0, way.map(q => -q * Math.sign(y0 - y1) * -1)); k.poly(p.map(q => V(q, y)), '#c09a80', SURF.PAVING, [0, 1, 0]); }
  };
  flight(g, c, a, b, mid, T, 14); flight(e, d, g, c, 0, mid, 14);
  const side = (p, q, y0, y1) => { const f = front(p, q), P = (s, o, y) => xyz(f, s, o, y);
    k.poly([P(0, 0, 0), P(f.L, 0, 0), P(f.L, 0, y1 + 1), P(0, 0, y0 + 1)], orange, SURF.BRICK, [f.n[0], 0, f.n[1]]);
    if (k.lod < 2) { k.poly([P(0, -.4, 0), P(f.L, -.4, 0), P(f.L, -.4, y1 + 1), P(0, -.4, y0 + 1)], orange, SURF.BRICK, [-f.n[0], 0, -f.n[1]]); k.poly([P(0, 0, y0 + 1), P(f.L, 0, y1 + 1), P(f.L, -.4, y1 + 1), P(0, -.4, y0 + 1)], coping, 0, [0, 1, 0]); for (const [s, y] of [[0, y0], [f.L, y1]]) k.poly([P(s, 0, 0), P(s, -.4, 0), P(s, -.4, y + 1), P(s, 0, y + 1)], orange, SURF.BRICK, [f.u[0] * (s ? 1 : -1), 0, f.u[1] * (s ? 1 : -1)]); }
    return f; };
  side(c, b, mid, T); side(a, g, T, mid); side(g, e, mid, 0);
  const f = side(d, c, 0, mid);
  if (!k.lod) face(k, f, f.L * .62, 1.55, .06, 7.4, .62, letters('THE RAY AND MARIA STATA CENTER', '#2c2623', { font: '600 # Arial, sans-serif', size: .8 }));
}
function dreyfoos(k) {
  tower(k, D1, 0, 33, { spread: .35, base: 17.4, seed: 5 });
  k.prism(D1TOP, 33, 41, { ...brick, bay: 5, win: [.3, .4] }, { floor: '#c3c0b8', wall: deep, height: .8, thick: .35 });
  tower(k, D2, 0, 36, { base: 17.4, seed: 7 });
  plant(k, -164.8, 98.4, 11, 8, 36, 2.8, .07);
  k.prism(D3, 0, 27, { ...brick, bay: 4.8 }, { floor: '#cfcdc8', wall: deep, height: .9, thick: .4, finish: SURF.BRICK });
  const hex = tidy([[-169.4, 58.9], [-162, 54.9], [-158, 60], [-159.7, 67.4], [-166, 68]]);
  crumple(k, hex, T, twist(hex, { grow: .92, turn: .1, move: [.6, -.3] }), 24, { colour: dark, rows: 5, cap: false, flat: true });
  crumple(k, twist(hex, { grow: 1.12, turn: .22, move: [.4, -.4] }), 22.6, twist(hex, { grow: 1.02, turn: .05, move: [-.4, .5] }), 35, { colour: '#90877a', rows: 3, tops: [34, 36.4, 35.2, 33.6, 34.6], foot: true });
  const at = [drum(k, -159.6, 83.4, [[5, T], [4.7, 12], [4.9, 20], [5.3, 34]], steel, { seg: 22, cap: '#c9cdce', slope: [2.4, 1.1] }), drum(k, -165.4, 78, [[4.4, 17.5], [4.9, 21], [4.7, 27], [4.2, 32]], bright, { seg: 20, cap: '#c9cdce', slope: [.6, .9] })];
  if (k.lod < 2) { for (const [a, y] of [[-.5, 8], [.35, 8.2], [-.6, 13], [.5, 13], [-.1, 17.6], [-.7, 22], [.1, 22.4], [.8, 22], [-.5, 27.4], [.35, 27.2]]) hatch(k, at[0](a, y, 1.9, 2.2), .5, .5, 1.9, 2.2); }
  k.prism([[-176, 61.5], [-169.4, 58.9], [-166, 68], [-159.7, 67.4], [-153.6, 68.2], [-156.4, 80], [-168.4, 77]], T, 16.5, curtain, '#5a6a74');
}
function west(k) {
  const S = '#bfb4a1', legs = [[[-203.8, 0, 55.6], [-199.6, 9, 56.2]], [[-191.4, 0, 46.8], [-192.6, 9, 51]]];
  k.prism(D5.map(p => [p[0] + 1.6, p[1] + 2.4]), 0, 9, { ...curtain, wall: '#3c4448', glass: '#26343c', refl: .3 }, false);
  for (const [a, b] of legs) if (k.lod < 2) { const n = k.lod ? 8 : 14, c = (p, r) => Array.from({ length: n }, (_, i) => [p[0] + Math.cos(i / n * 6.2832) * r, p[2] + Math.sin(i / n * 6.2832) * r]); k.loft(tidy(c(a, .75)), 0, tidy(c(b, .95)), 9.2, '#a59b8b', 0, true); } else k.box(a[0], a[2], 1.4, 1.4, 0, 9.2, steel, { metal: true });
  const L = tidy([[-203.4, 56.6], [-198.4, 49.6], [-192.8, 53.8], [-197.6, 61.6]]), R = tidy([[-197, 49], [-190.4, 45.4], [-186.6, 50.6], [-192.6, 55.4]]);
  crumple(k, L, 9, twist(L, { grow: .9, turn: -.12, move: [1.2, 1.1] }), 22, { colour: '#a39884', rows: 3, foot: true, cap: false });
  crumple(k, twist(L, { grow: .98, turn: -.04, move: [1.5, 1.2] }), 21.4, twist(L, { grow: .86, turn: .16, move: [2.4, 2.4] }), 35, { colour: S, rows: 3, tops: [35, 37.4, 34, 33.2], foot: true });
  crumple(k, R, 9, twist(R, { grow: .92, turn: .1, move: [-.6, .8] }), 19, { colour: bright, rows: 2, foot: true, cap: false });
  crumple(k, twist(R, { grow: 1.04, turn: .18, move: [-.4, .4] }), 18.4, twist(R, { grow: .86, turn: -.05, move: [.2, 2] }), 34, { colour: '#ab9f8c', rows: 4, tops: [32.4, 35.6, 34.4, 33], foot: true });
  k.prism([[-194.6, 56.4], [-189.6, 52.2], [-186.8, 55.4], [-191.6, 60]], 9, 32, curtain, '#aab0b3');
  if (!k.lod) {
    const D = D5.map(p => [p[0] + 1.6, p[1] + 2.4]), f = D.map((p, i) => front(p, D[(i + 1) % D.length])).find(q => q.L > 11 && q.n[0] < -.5), c = f.L * .56;
    pane(k, f, c - 1.8, c + 1.8, .05, 2.8, '#51636c', { d: .08 });
    for (const q of [-1.85, 0, 1.85]) slab(k, f, c + q - .06, c + q + .06, 0, .18, 0, 2.9, '#c9c0b1');
    slab(k, f, c - 1.9, c + 1.9, 0, .18, 2.8, 2.95, '#c9c0b1');
    for (const q of [-.17, .17]) slab(k, f, c + q - .025, c + q + .025, .18, .27, .85, 1.75, '#dcd8ce');
  }
  const flap = (P, stripe) => { plate(k, P, .35, '#b3a895', { under: '#5f7f99', edge: '#d5d9db' }); if (stripe && k.lod < 2) { const f = quad(P[0], P[1], P[2], P[3]), up = f.n[1] < 0 ? -1 : 1; for (const [u, v] of [[.04, .3], [.72, .97]]) k.poly([[u, 0], [v, 0], [v, 1], [u, 1]].map(q => f.at(...q, .03 * up)), '#2f7fb8', 0, f.n.map(q => q * up)); } };
  flap([[-206.6, 7.4, 55.2], [-201.2, 6.2, 47.6], [-197.4, 11.4, 50.4], [-202.4, 12.4, 58.4]], 1);
  flap([[-200.6, 6.6, 47.8], [-195.6, 8.8, 43.4], [-192.4, 12.6, 48], [-197.4, 10.8, 51.4]], 0);
  flap([[-195.2, 7.6, 43.6], [-187.2, 6.4, 41.6], [-185.4, 11.8, 47.4], [-191.8, 12.6, 49.2]], 1);
}
function vassar(k) {
  const east = drum(k, -148, 33.4, [[9.4, 0], [8, 3.4], [7, 7.6], [6.6, 10.2]], steel, { seg: 26 });
  drum(k, -148, 33.4, [[5.4, 9.6], [7.1, 10.4], [7, 14], [6.4, 20.4]], bright, { seg: 26 });
  const upper = drum(k, -148, 33.4, [[6.6, 10.2], [7.1, 10.4], [7, 14], [6.4, 20.4]], bright, { seg: 8, span: .01 });
  drum(k, -147.4, 34, [[5.5, 20.2], [5, 24], [3.8, 27], [2.2, 28.6]], '#c6bba8', { seg: 22, cap: '#c9cdce' });
  k.poly(arc([-148, 33.4], 6.4, 0, Math.PI * 2, 14).slice(0, -1).map(p => V(p, 20.3)), '#b9bec1', 0, [0, 1, 0], true);
  const wst = drum(k, -162.4, 37.6, [[8.9, 0], [8, 4], [7.5, 9], [6.9, 15.6]], bright, { seg: 26, cap: '#aeb3b6' });
  drum(k, -162.4, 37.6, [[5.3, 15.4], [5.4, 19], [6, 24], [7, 29]], '#b9ae9b', { seg: 26, cap: '#a9aeb1', slope: [-2.6, 2] });
  if (k.lod < 2) {
    for (const [f, y, A] of [[east, 2.4, [-2.3, -1.75, -1.2, -.65]], [east, 7.4, [-2.1, -1.5, -.9]], [upper, 13, [-2.35, -1.75, -1.1, -.5]], [upper, 17, [-2.1, -1.45, -.8]], [wst, 2.4, [-2.9, -2.35, -1.8, -1.25]], [wst, 7.8, [-2.7, -2.1, -1.5]]])
      for (const a of A) hatch(k, f(a, y, 1.9, 2.3), .5, .5, 1.9, 2.3);
  }
  const A = [-163.6, 47.6], B = [-142.6, 37.6], u = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...u), n = [-u[1] / l * 1.7, u[0] / l * 1.7], C = [A, B, [B[0] + n[0], B[1] + n[1]], [A[0] + n[0], A[1] + n[1]]], h = [38, 29.5, 29.5, 38];
  C.forEach((p, i) => { const q = C[(i + 1) % 4], m = [(p[0] + q[0]) / 2 - (A[0] + C[2][0]) / 2, 0, (p[1] + q[1]) / 2 - (A[1] + C[2][1]) / 2]; k.poly([V(p, 0), V(q, 0), V(q, h[(i + 1) % 4]), V(p, h[i])], white, 0, m); });
  k.poly(C.map((p, i) => V(p, h[i])), white, 0, [0, 1, 0]);
  if (!k.lod) for (let i = 1; i < 12; i++) { const t = i / 12, x = A[0] + u[0] * t, z = A[1] + u[1] * t, o = [-n[0] / 1.7 * .05, -n[1] / 1.7 * .05]; k.poly([[x - .05, 0, z], [x + .05, 0, z], [x + .05, 37.8 - 8.5 * t, z], [x - .05, 37.8 - 8.5 * t, z]].map(p => [p[0] + (n[0] > 0 ? -.05 : .05) * Math.abs(n[0]) / 1.7 * 1.2, p[1], p[2] + (n[1] > 0 ? -.05 : .05)]), '#c4c8c9', 0, [-n[0], 0, -n[1]]); }
  k.prism([[-171, 41.4], [-164.4, 45.4], [-162.6, 49.2], [-165.8, 52.6]], 0, 32, curtain, '#9aa2a6');
  k.prism([[-145.4, 38.6], [-141.8, 34], [-139.6, 36.2], [-142.8, 40]], 0, 26, curtain, '#9aa2a6');
  k.prism([[-158.6, 46.4], [-143.4, 39.2], [-137.6, 49.6], [-152.4, 57]], T, 13, { ...brick, bay: 3.6, win: [.62, .5] }, { floor: paving, wall: orange, height: .9, thick: .35, finish: SURF.BRICK });
  k.box(-146.2, 46.4, 6.4, 5, 13, 17.4, orange, { rot: -.44, finish: SURF.BRICK });
  const s = [[[-163, 48.4], [-154.6, 44.6], [-153, 52], [-160, 56]], [[-160, 56], [-153, 52], [-147.8, 58.4], [-153, 63]]];
  s.forEach((q, i) => { const r = tidy(q); crumple(k, r, T, twist(r, { grow: .9, turn: .1 * (i ? 1 : -1) }), 15, { colour: i ? pale : steel, tops: i ? [15, 11.6, 14, 17] : [16, 13, 17.4, 14.4], rows: 2, cols: [1, 1, 1, 1], roof: '#d9dbda' }); });
}
function court(k) {
  const cone = drum(k, -128.6, 55.4, [[7.9, T], [7.3, 10], [6.5, 17.4]], yellow, { seg: 28, metal: false, cap: '#e4bf45' });
  drum(k, -124.8, 55.8, [[3, 17.4], [2.5, 22.6]], yellow, { seg: 18, metal: false, cap: '#c8cdcf' });
  if (k.lod < 2) hatch(k, cone(1.9, 13.6, 2.6, 1.7), .5, .5, 2.6, 1.7, { out: .1, frame: '#8a7a3a', side: '#a5872a' });
  if (!k.lod) { for (const y of [8, 11, 14]) for (let i = 0; i < 28; i += 2) { const f = cone(i / 28 * 6.283, y, 1.4, .06); k.poly([f.at(0, 0, .03), f.at(1, 0, .03), f.at(1, 1, .03), f.at(0, 1, .03)], '#b8921f', 0, f.n); } }
  drum(k, -133.6, 43, [[4.9, T], [5.6, 11], [6, 16], [5.4, 21], [3.6, 25.4], [1.4, 27.6], [0, 28]], white, { seg: 24, metal: false, rz: 1.08, turn: .5, drift: [-1.4, .5] });
  const K = tidy([[-153.4, 71.4], [-146.6, 65.4], [-139.8, 71.8], [-143.4, 80.4], [-151.4, 80.2]]), top = inset(K, 1.5);
  k.loft(K, T, top, 19, orange, SURF.BRICK); k.cap(top, 19, '#c9c6bf');
  k.loft(inset(top, 1.7), 19, inset(top, 1.9), 23.4, orange, SURF.BRICK); k.cap(inset(top, 1.9), 23.4, '#d5d5d1');
  if (k.lod < 2) K.forEach((p, i) => { const j = (i + 1) % 5, f = quad(V(p, T), V(K[j], T), V(top[j], 19), V(top[i], 19)); hatch(k, f, .5, .3, 2, 6.4, { out: .16, glass: '#5b7480' }); hatch(k, f, .5, .76, 1.7, 2.1, { out: .2 }); });
  const a = [-126.4, 90.6], b = [-113.4, 68.4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], m = k.lod === 2 ? 4 : k.lod ? 8 : 12, w = 5.9;
  const spot = (t, j) => { const q = Math.PI * j / m, swell = 1 + .16 * Math.sin(Math.PI * t), r = w * swell, bend = 2.6 * Math.sin(Math.PI * t); return [a[0] + u[0] * L * t + n[0] * (Math.cos(q) * r + bend), T + 2.6 + Math.sin(q) * 5.2 * swell + (t < .5 ? 1 : -.3) * .6, a[1] + u[1] * L * t + n[1] * (Math.cos(q) * r + bend)]; };
  const cuts = k.lod === 2 ? [0, .5, 1] : k.lod ? [0, .33, .66, 1] : [0, .17, .34, .51, .68, .84, 1];
  for (let i = 0; i < cuts.length - 1; i++) for (let j = 0; j < m; j++) { const q = Math.PI * (j + .5) / m; k.poly([spot(cuts[i], j), spot(cuts[i + 1], j), spot(cuts[i + 1], j + 1), spot(cuts[i], j + 1)], (i + j) % 3 ? '#cdd5da' : '#bcc6cd', 0, [n[0] * Math.cos(q), Math.sin(q), n[1] * Math.cos(q)], true); }
  for (const [t, s] of [[0, -1], [1, 1]]) k.poly([...Array.from({ length: m + 1 }, (_, j) => spot(t, j))], s < 0 ? '#53636c' : '#5f7078', 0, [u[0] * s, 0, u[1] * s]);
  for (const j of [0, m]) for (let i = 0; i < cuts.length - 1; i++) { const p = spot(cuts[i], j), q = spot(cuts[i + 1], j), s = j ? -1 : 1, N = [n[0] * s, 0, n[1] * s]; k.poly([[p[0], T, p[2]], [q[0], T, q[2]], q, p], '#3f4d55', 0, N); if (!k.lod) k.poly([[p[0], T, p[2]], [p[0] + u[0] * .3, T, p[2] + u[1] * .3], [p[0] + u[0] * .3, p[1], p[2] + u[1] * .3], p].map(v => [v[0] + N[0] * .04, v[1], v[2] + N[2] * .04]), bright, 0, N); }
  drum(k, -118.6, 81.6, [[1.5, 9.5], [1.8, 15], [2.4, 23.4]], '#dfe6ea', { seg: 18, cap: '#8f979b' });
  k.prism([[-135, 81.4], [-130.2, 70], [-124.8, 79.6]], T, 9.6, curtain, '#5f7680');
  plate(k, [[-131, 13.4, 68.4], [-124, 10, 80.6], [-126.4, 9.8, 81.2], [-133.4, 11.6, 72.6]], .3, '#dfe1e0', { under: '#a9afb2' });
  if (!k.lod) for (const [x, z, c] of [[-137.4, 58.6, '#2f9bc4'], [-135.8, 61.4, '#e2b93a'], [-120.6, 63, '#58a86a'], [-119.4, 65.4, '#2f9bc4']]) { k.box(x, z, .6, .6, T + .35, T + .45, c); k.box(x + .28, z, .08, .6, T + .4, T + 1.05, c); for (const e of [-.26, .26]) k.box(x, z + e, .6, .06, T, T + .62, c); }
}
function gates(k) {
  tower(k, G1, 0, 37, { base: 17.4, seed: 3 }); tower(k, G2, 0, 32.4, { base: 9, seed: 4 }); tower(k, G4, T, 36, { base: 17.4, seed: 9 });
  plant(k, -101.4, 24, 11, 9.4, 37, 4.6, .62); k.prism([[-128.3, 22.8], [-116.6, 23.4], [-117.2, 30], [-128.6, 30.2]], 32.4, 37, '#8c9193', { floor: '#c2c3be', wall: '#8c9193', height: .4 });
  k.prism(G3, T, 30, { ...curtain, wall: '#8f969a', bay: 2.6, floor: 4.1, win: [.8, .7] }, { floor: '#d6d5d0', wall: '#a9aeb0', height: .8, thick: .4 });
  plant(k, -108.6, 40, 9, 6, 30, 3.4, .68); plant(k, -99.4, 44.6, 5, 5, 30, 2.6, .4);
  k.prism([[-129.4, 36.8], [-114.4, 48.8], [-118.8, 51], [-126.4, 48.2]], T, 12.4, curtain, '#566a75');
  const a = tidy([[-115.8, 13.4], [-107.6, 16.6], [-110.6, 24.6], [-118.6, 21.6]]), b = tidy([[-121.4, 14], [-115.4, 13.6], [-115, 23.6], [-121.6, 23.8]]), c = tidy([[-128.6, 16.6], [-121.6, 14.6], [-121.4, 24], [-128, 24.4]]);
  crumple(k, a, 0, twist(a, { grow: .95, turn: .03 }), 25, { colour: steel, rows: 6, cols: [2, 2, 2, 2], tops: [25, 26.4, 25.4, 24.6] });
  crumple(k, twist(a, { grow: .72, move: [1.8, 1.6], turn: .3 }), 24, twist(a, { grow: .66, move: [2.2, 1], turn: .1 }), 38, { colour: bright, rows: 3, tops: [37, 40.4, 38, 35.6] });
  crumple(k, b, 11, twist(b, { grow: .9, turn: .1, move: [1, 1.4] }), 25, { colour: bright, rows: 3, foot: true, cap: false });
  crumple(k, twist(b, { grow: 1.04, turn: -.1, move: [.6, .6] }), 24.4, twist(b, { grow: .84, turn: .2, move: [1.4, 1] }), 38, { colour: steel, rows: 3, tops: [36.4, 39.6, 37.6, 36], foot: true });
  crumple(k, c, 10.4, twist(c, { grow: .92, turn: -.1, move: [-.8, 1.6] }), 22, { colour: '#a39884', rows: 3, foot: true, cap: false });
  crumple(k, twist(c, { grow: 1.06, turn: .06, move: [-.6, 1] }), 21.4, twist(c, { grow: .82, turn: -.14, move: [.6, 2] }), 35, { colour: bright, rows: 3, tops: [33.6, 36.6, 35, 33], foot: true });
  k.prism([[-128.6, 19], [-114, 19.4], [-114, 24], [-128.6, 24]], 0, 11, { ...curtain, wall: '#33393c', glass: '#1f2a30', refl: .25, bay: 2.4, floor: 3.6 }, false);
  const zig = [[-136.4, 8, 17.4], [-131, 10.8, 14.6], [-126.8, 5.6, 9.6], [-122.4, 10.6, 13.2], [-117.6, 5.8, 10.6], [-113.4, 10, 12], [-108.8, 6.2, 10.6]], back = [[-134, 13.8, 20.4], [-129.4, 15.2, 18.6], [-125.4, 12, 17], [-121.2, 15, 17], [-117, 12, 16], [-113, 14, 16.4], [-108, 11.4, 17]];
  for (let i = 0; i < 6; i++) plate(k, [zig[i], zig[i + 1], back[i + 1], back[i]], .28, i % 2 ? '#a59a87' : '#c9beab', { under: '#7b8388', edge: '#dadddd' });
  if (k.lod < 2) for (const [p, q] of [[[-130.4, 0, 16.4], [-128.6, 10.6, 18]], [[-121.8, 0, 13.4], [-121.8, 10.8, 16.4]]]) beam(k, p, q, .7, '#988e7e', { metal: true });
  const e1 = tidy([[-99.4, 35.6], [-90.4, 35], [-82.6, 42.6], [-86.6, 50], [-96, 47]]);
  crumple(k, e1, 0, twist(e1, { grow: .95, turn: .02 }), 18, { colour: steel, rows: 4, cols: [2, 2, 2, 2, 2], tops: [17, 18.6, 19.6, 18, 17] });
  crumple(k, twist(e1, { grow: .8, move: [-1, -.6], turn: .12 }), 17, twist(e1, { grow: .72, move: [-1.6, -.8], turn: -.06 }), 37, { colour: bright, rows: 5, cols: [1, 2, 2, 1, 1], tops: [35, 38.4, 40, 36, 34.6] });
  const p = tidy([[-119.9, 51.4], [-114.6, 46.9], [-109.4, 49.4], [-108.4, 56], [-114, 61], [-118.6, 58.2]]), q = tidy([[-109.6, 50], [-103.8, 55], [-102.4, 60], [-106, 64.6], [-112.2, 61.4]]);
  crumple(k, p, T, twist(p, { grow: .76, turn: .12, move: [.6, -.6] }), 21, { colour: '#9f9482', rows: 4, cap: false, tone: 1 });
  crumple(k, twist(p, { grow: .98, turn: .3, move: [-.6, .4] }), 20, twist(p, { grow: .9, turn: .02, move: [-1.4, 1.2] }), 34, { colour: steel, rows: 3, tops: [34, 36, 32.4, 31, 33.6, 35], foot: true, tone: 2 });
  crumple(k, twist(q, { grow: 1.16 }), T, twist(q, { grow: .78, turn: -.1, move: [.4, -.6] }), 20, { colour: bright, rows: 4, cap: false, tone: 3 });
  crumple(k, twist(q, { grow: .98, turn: -.28, move: [.2, -.2] }), 19, twist(q, { grow: .92, turn: .06, move: [-1.2, .8] }), 34.6, { colour: bright, rows: 3, tops: [36, 33, 32.4, 34, 37.4], foot: true, tone: 1 });
  plate(k, [[-105.4, 13.4, 63.4], [-95.6, 15.6, 61], [-90.6, 8.6, 65.8], [-98.8, 8, 76.6]], .4, '#ab9f8c', { under: '#777f84' });
  k.prism([[-104.6, 63.4], [-96.4, 61.8], [-95.4, 66.6], [-101.4, 70]], T, 9, curtain, false);
  if (k.lod < 2) beam(k, [-98, T, 72.4], [-98.4, 8.2, 74.4], .3, '#988e7e', { metal: true });
}
function lobby(k) {
  k.prism(LOBBY, 0, 4.6, { ...curtain, bay: 2, floor: 4.6, win: [.92, .94], bars: [1, 1] }, false);
  k.cap(LOBBY, 4.6, '#aab0b3');
  plate(k, [[-94, 5, 19.4], [-86.8, 9.6, 12.4], [-82.6, 8.2, 24], [-90.6, 5.2, 33.6]], .3, '#b7ac99'); plate(k, [[-85.6, 6.2, 12], [-79.4, 9, 11], [-78, 8.6, 21], [-84, 6.6, 22]], .3, '#cbc0ad'); plate(k, [[-79.4, 5.6, 12.6], [-74, 7.8, 13.8], [-73.4, 5.2, 26], [-79, 8.2, 25]], .3, '#a79c89'); plate(k, [[-90.8, 5, 33.8], [-83, 8, 24], [-73.4, 5, 26.4], [-77.4, 4.9, 34]], .3, '#c1b6a3');
  drum(k, -82, 23.4, [[4.6, 4.6], [4.3, 10.6]], steel, { seg: 22, cap: '#5f7680' });
  if (k.lod) return;
  for (let i = -3; i <= 3; i++) { const w = Math.sqrt(4.1 ** 2 - (i * 1.15) ** 2); k.box(-82 + i * 1.15, 23.4, .12, w * 2, 10.62, 10.72, '#d2d7da'); k.box(-82, 23.4 + i * 1.15, w * 2, .12, 10.62, 10.7, '#d2d7da'); }
  const f = front(LOBBY[0], LOBBY[1]);
  for (const g of LOBBY.map((p, i) => front(p, LOBBY[(i + 1) % LOBBY.length])).filter(g => g.n[1] < -.6 && g.L > 5)) { const m = g.L / 2; slab(k, g, m - 2, m + 2, 0, .12, 2.55, 2.72, '#c8cdd0'); for (const s of [-1.95, -.98, 0, .98, 1.95]) slab(k, g, m + s - .05, m + s + .05, 0, .12, 0, 2.6, '#c8cdd0'); for (const s of [-.16, .16]) slab(k, g, m + s - .02, m + s + .02, .12, .2, .8, 1.7, '#e4e7e8'); }
}
const VA = tidy([[-115.8, 13.4], [-107.6, 16.6], [-110.6, 24.6], [-118.6, 21.6]]), VB = tidy([[-128.6, 16.6], [-115.4, 13.6], [-115, 24], [-128, 24.4]]), GE = tidy([[-99.4, 35.6], [-90.4, 35], [-82.6, 42.6], [-86.6, 50], [-96, 47]]), GS = tidy([[-119.9, 51.4], [-114.6, 46.9], [-109.4, 49.4], [-103.8, 55], [-102.4, 60], [-106, 64.6], [-118.6, 58.2]]);
const SOLID = [[D1, 0, 33], [D1TOP, 33, 41], [D2, 0, 36], [D3, 0, 27], [G1, 0, 37], [G2, 0, 32.4], [G3, 0, 30], [G4, 0, 36], [PODIUM, 0, T], [VA, 0, 25], [VB, 11, 34], [GE, 0, 17], [inset(GE, 1), 17, 35], [inset(VA, 1.2), 25, 36], [inset(GS, .8), T, 32], [tidy([[-169.4, 58.9], [-162, 54.9], [-158, 60], [-159.7, 67.4], [-166, 68]]), T, 34], [tidy(rect(-160, 82.4, 7.6, 7.6)), T, 33], [tidy(rect(-147.4, 47.6, 14, 10, -.44)), T, 13], [tidy([[-202, 57], [-196, 50], [-188, 50], [-188, 55], [-197, 62]]), 9, 32]];
const block = (k, r, y0, y1, spec, roof = '#cfcdc8') => k.prism(r, y0, y1, spec, roof);
function far(k) {
  const metal = { wall: steel, glass: '#4d5f6a', refl: .4, bay: 4, floor: 4, win: [.42, .52], recess: .1, bars: [0, 0], metal: .5 }, lean = (r, y0, y1, o, tops, c = steel) => crumple(k, r, y0, twist(r, o), y1, { colour: c, rows: Math.round((y1 - y0) / 4), tops });
  block(k, tidy([[-171, 40], [-141, 33], [-104, 12.6], [-89, 23], [-77.5, 33.6], [-72.6, 60.2], [-88, 65], [-92, 80], [-77, 93.4], [-116, 110.6], [-175.6, 105.2], [-181.5, 76.5]]), 0, T, { wall: orange, finish: SURF.BRICK, blank: true }, paving);
  block(k, tidy([[-185.4, 48.8], [-171.1, 39.7], [-162, 53.7], [-168.6, 77.2], [-190.3, 78.2], [-199.6, 58.8]]), 0, 33, brick); block(k, tidy([[-200, 66], [-195, 77], [-178, 72.5], [-184, 60]]), 33, 41, brick);
  for (const [r, y0, y1] of [[D2, 0, 36], [G1, 0, 40], [G2, 0, 33.5], [G4, T, 36]]) block(k, r, y0, y1, brick);
  block(k, tidy([[-117, 29], [-109, 28.2], [-95, 46], [-103.5, 57], [-130, 37.2]]), T, 30, curtain, '#d6d5d0');
  lean(tidy([[-169.4, 58.9], [-162, 54.9], [-158, 60], [-160, 67.4], [-166, 68]]), T, 35, { move: [.6, -.3] }, [34, 36.4, 35, 33.6, 34.6], dark);
  lean(tidy([[-203.4, 56.6], [-198.4, 49.6], [-192.8, 53.8], [-197.6, 61.6]]), 8, 35, { grow: .9, move: [2.4, 2.4] }, [35, 37.4, 34, 33.2]);
  lean(tidy([[-197, 49], [-190.4, 45.4], [-186.6, 50.6], [-192.6, 55.4]]), 8, 34, { grow: .9, move: [.2, 2] }, [32.4, 35.6, 34.4, 33], bright);
  block(k, tidy([[-202, 60], [-195, 50], [-188, 52], [-197, 64]]), 0, 8, '#4a565c', false);
  drum(k, -160.6, 82, [[5, T], [5, 33]], steel, {});
  drum(k, -148, 33.4, [[9, 0], [6.9, 11], [6, 21], [2.6, 28]], bright, { cap: '#c9cdce' });
  drum(k, -162.4, 37.6, [[8.6, 0], [6.4, 16], [7, 29]], bright, { cap: '#a9aeb1' });
  block(k, tidy([[-163.6, 47.6], [-142.6, 37.6], [-141.8, 39.2], [-162.8, 49.2]]), 0, 34, white, false);
  lean(VA, 0, 26, { grow: .95 }, null); lean(VB, 11, 37, { grow: .9, move: [1, 1.6] }, [34, 39, 37, 34], bright);
  lean(GE, 0, 37, { grow: .82, move: [-1.4, -.8] }, [35, 38.4, 40, 36, 34.6]); lean(GS, T, 34, { grow: .94, move: [-1, .4] }, [34, 36, 32, 33, 37, 34, 35], bright);
  plate(k, [[-136.4, 8, 17.4], [-108.8, 6.2, 9.6], [-108, 12.4, 17], [-134, 13.8, 20.4]], .3, '#bfb4a1');
  plate(k, [[-105.4, 13.4, 63.4], [-95.6, 15.6, 61], [-90.6, 8.6, 65.8], [-98.8, 8, 76.6]], .4, '#ab9f8c');
  drum(k, -128.6, 55.4, [[7.9, T], [6.5, 17.4]], yellow, { metal: false, cap: '#e4bf45' }); drum(k, -124.8, 55.8, [[3, 17.4], [2.5, 22.6]], yellow, { metal: false, cap: '#c8cdcf' });
  drum(k, -133.6, 43, [[5, T], [5.9, 16], [0, 28]], white, { metal: false });
  const K = tidy([[-153.4, 71.4], [-146.6, 65.4], [-139.8, 71.8], [-143.4, 80.4], [-151.4, 80.2]]); k.loft(K, T, inset(K, 1.6), 21, orange, SURF.BRICK); k.cap(inset(K, 1.6), 21, '#c9c6bf');
  block(k, tidy([[-129.4, 86], [-117.4, 65.4], [-109.6, 70], [-121.6, 90.6]]), T, 11, '#8b979e', '#cdd5da');
  drum(k, -118.6, 81.6, [[1.7, 9.5], [2.4, 23.4]], '#dfe6ea', { cap: '#8f979b' });
  k.pyramid([[-92, 19.4], [-80.5, 13.4], [-74.2, 25.4], [-90.4, 33]], 0, 9, '#b3a895');
}
function build(k) {
  if (k.lod === 2) return far(k);
  solid(SOLID); podium(k); amphitheatre(k); garden(k); stairs(k); dreyfoos(k); west(k); vassar(k); court(k); gates(k); lobby(k); solid([]);
}
const closed = r => [...r, r[0]];
const OUT = [[-141.9, 24], [-137, 13], [-119, 4.6], [-107, 10], [-90, 14], [-74, 9], [-70, 30], [-66.5, 53], [-70.6, 93.2], [-116, 111.8], [-130, 118], [-130, 134], [-149, 140], [-151, 114], [-176.6, 106.4], [-191, 79.4], [-206, 56], [-186, 41], [-160, 24]];
export const stata = [{ name: 'Stata Center', home: 'kendall', wide: true, ghost: true, open: true, outline: [OUT], footing: [], height: 41, error: [.12, .7, 3],
  walls: [closed(PODIUM), closed(D1), closed(LOBBY), closed(D5.map(p => [p[0] + 1.6, p[1] + 2.4])), closed(G2), arc([-148, 33.4], 9.4, -3, .2, 7), arc([-162.4, 37.6], 8.9, -3.4, 0, 7), closed(tidy([[-138.9, 112.6], [-133.6, 112.6], [-132.5, 131.6], [-145.9, 137.6], [-148, 133], [-137.9, 128.4]])), closed(GARDEN), arc([-203.8, 55.6], .8, 0, 6.2832, 6), arc([-191.4, 46.8], .8, 0, 6.2832, 6)], build }];
