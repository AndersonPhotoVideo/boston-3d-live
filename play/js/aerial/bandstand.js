import { SURF, circle } from './kit.js';
import { front, slab } from './stuart-parts.js';

const AT = [-8.49, 117.14], FACE = -8 * Math.PI / 180;
const E = [Math.sin(FACE), -Math.cos(FACE)], S = [-E[1], E[0]], TURN = Math.atan2(E[1], E[0]);
const R = 4.2, DECK = 1.65, RING = 3.78, TOP = 5.45, N = 12;
const GRANITE = '#aca292', COPING = '#9d917f', STONE = '#cdc0aa', ATTIC = '#a8957c', DOME = '#b8a68c', BRONZE = '#5d716d';
const at = (e, s) => [AT[0] + E[0] * e + S[0] * s, AT[1] + E[1] * e + S[1] * s];
const spot = (a, r) => [AT[0] + Math.cos(a) * r, AT[1] + Math.sin(a) * r];
const angle = i => TURN + (i + .5) * Math.PI * 2 / N;
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };

function block(k, e0, e1, s0, s1, y0, y1, colour, finish = SURF.GRANITE, rise = null) {
  const P = (e, s, y) => { const p = at(e, s); return [p[0], y, p[1]]; }, a = rise ?? y1, n = (e, s) => [E[0] * e + S[0] * s, 0, E[1] * e + S[1] * s];
  k.poly([P(e1, s0, y0), P(e1, s1, y0), P(e1, s1, a), P(e1, s0, y1)], colour, finish, n(1, 0));
  k.poly([P(e0, s0, y0), P(e0, s1, y0), P(e0, s1, a), P(e0, s0, y1)], colour, finish, n(-1, 0));
  k.poly([P(e0, s0, y0), P(e1, s0, y0), P(e1, s0, y1), P(e0, s0, y1)], colour, finish, n(0, -Math.sign(s1 - s0)));
  k.poly([P(e0, s1, y0), P(e1, s1, y0), P(e1, s1, a), P(e0, s1, a)], colour, finish, n(0, Math.sign(s1 - s0)));
  k.poly([P(e0, s0, y1), P(e1, s0, y1), P(e1, s1, a), P(e0, s1, a)], colour, finish, [0, 1, 0]);
}

function rod(k, a, b, r, colour, { seg = 5, metal = true, finish = 0, ends = false } = {}) {
  const d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = Math.abs(d[1]) > .9 ? [1, 0, 0] : unit([-d[2], 0, d[0]]);
  const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
  const ring = p => Array.from({ length: seg }, (_, i) => { const q = i / seg * Math.PI * 2, c = Math.cos(q) * r, s = Math.sin(q) * r; return [0, 1, 2].map(j => p[j] + u[j] * c + v[j] * s); });
  const A = ring(a), B = ring(b);
  for (let i = 0; i < seg; i++) { const j = (i + 1) % seg, q = (i + .5) / seg * Math.PI * 2; k.poly([A[i], A[j], B[j], B[i]], colour, finish, [0, 1, 2].map(m => u[m] * Math.cos(q) + v[m] * Math.sin(q)), metal); }
  if (ends) { k.poly(A, colour, finish, d.map(c => -c), metal); k.poly(B, colour, finish, d, metal); }
}

function shell(k, rim, y0, rise) {
  const seg = k.lod ? 24 : 48, rows = k.lod > 1 ? 3 : k.lod ? 5 : 9, big = (rim * rim + rise * rise) / (2 * rise), low = y0 + rise - big;
  const P = (a, f) => { const r = rim * f, y = low + Math.sqrt(big * big - r * r), p = spot(a, r); return [p[0], y, p[1]]; };
  const g = k.batches.body, colour = [.479, .381, .262], grid = [];
  for (let j = 0; j <= rows; j++) grid.push(Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI * 2, p = P(a, 1 - j / rows); return g.v([p[0], p[1] + .15, p[2]], unit([p[0] - AT[0], p[1] - low, p[2] - AT[1]]), a * rim, rim * j / rows, colour, SURF.CONCRETE); }));
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
    const a = (i + .5) / seg * Math.PI * 2, n = [Math.cos(a) * .4, 1, Math.sin(a) * .4];
    g.tri(grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], n);
    if (j < rows - 1) g.tri(grid[j][i], grid[j + 1][i + 1], grid[j + 1][i], n);
  }
  if (k.lod) return;
  for (let i = 0; i < 24; i++) { const a = angle(i / 2); for (let j = 0; j < 6; j++) { const p = P(a, .99 - j * .135), q = P(a, .99 - (j + 1) * .135); rod(k, [p[0], p[1] - .012, p[2]], [q[0], q[1] - .012, q[2]], .022, '#9a8d7b', { seg: 4, metal: false, finish: SURF.CONCRETE }); } }
}

function mark(k, a, r, w, y0, y1, colour, finish = 0) {
  const o = [Math.cos(a), Math.sin(a)], p = spot(a, r), P = (s, y) => [p[0] - o[1] * s * w / 2, y, p[1] + o[0] * s * w / 2];
  k.poly([P(-1, y0), P(1, y0), P(1, y1), P(-1, y1)], colour, finish, [o[0], 0, o[1]]);
}

function column(k, i) {
  const a = angle(i), [x, z] = spot(a, RING), g = { finish: SURF.GRANITE }, o = [Math.cos(a), Math.sin(a)], t = [-o[1], o[0]], near = k.lod < 1;
  if (k.lod < 2) { k.cyl(x, z, .32, .32, DECK, DECK + .1, STONE, { seg: 18, ...g }); k.cyl(x, z, .3, .255, DECK + .1, DECK + .22, STONE, { seg: 18, ...g }); }
  const low = DECK + (k.lod < 2 ? .22 : 0), neck = TOP - .26;
  if (near) { const mid = low + (neck - low) * .38; k.cyl(x, z, .235, .228, low, mid, STONE, { seg: 20, cap: false, ...g }); k.cyl(x, z, .228, .196, mid, neck, STONE, { seg: 20, cap: false, ...g }); }
  else k.cyl(x, z, .235, .198, low, neck, STONE, { seg: 14, cap: false, ...g });
  if (k.lod > 1) return k.cyl(x, z, .28, .28, neck, TOP, STONE, { seg: 8, ...g });
  k.cyl(x, z, .2, .27, neck, neck + .1, STONE, { seg: 16, ...g });
  for (const s of [-1, 1]) {
    const c = d => [x + t[0] * s * .24 + o[0] * d, TOP - .2, z + t[1] * s * .24 + o[1] * d];
    rod(k, c(-.25), c(.25), .115, STONE, { seg: near ? 12 : 6, metal: false, finish: SURF.GRANITE, ends: true });
    if (near) rod(k, c(.25), c(.268), .045, '#b9b09f', { seg: 8, metal: false, ends: true });
  }
  k.box(x, z, .5, .5, TOP - .1, TOP, STONE, { rot: a + Math.PI / 2, bottom: true, ...g });
}

function panel(k, i) {
  const pick = s => { const a = angle(i), b = angle(i + 1), p = spot(a, RING), q = spot(b, RING), l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = s / l; return [p[0] + (q[0] - p[0]) * c, p[1] + (q[1] - p[1]) * c, l]; };
  const L = pick(0)[2], a = pick(.3), b = pick(L - .3), f = front(a, b), w = f.L, y = DECK, metal = { metal: true };
  for (const h of [.1, .86, .98]) slab(k, f, 0, w, -.022, .022, y + h, y + h + .035, BRONZE, metal);
  for (const s of [0, w]) slab(k, f, s - .025, s + .025, -.03, .03, y, y + 1.08, BRONZE, metal);
  if (k.lod) return;
  const P = (s, h) => { const p = f.at(s, 0); return [p[0], y + h, p[1]]; }, m = w / 2, half = .44;
  for (const s of [.2, m - half, m + half, w - .2]) slab(k, f, s - .014, s + .014, -.014, .014, y + .1, y + 1, BRONZE, metal);
  for (const [u, v] of [[m - half, m + half], [m + half, m - half]]) rod(k, P(u, .13), P(v, .87), .012, BRONZE, { seg: 4 });
  rod(k, P(m, .13), P(m, .87), .012, BRONZE, { seg: 4 }); rod(k, P(m - half, .5), P(m + half, .5), .012, BRONZE, { seg: 4 });
  for (const [u, v] of [[.2, m - half], [m + half, w - .2]]) for (let n = 1, c = Math.max(2, Math.round((v - u) / .11)); n < c; n++) rod(k, P(u + (v - u) * n / c, .13), P(u + (v - u) * n / c, .87), .009, BRONZE, { seg: 4 });
  for (const s of [.1, w - .1]) for (const h of [.3, .5, .7]) { const c = P(s, h); for (let n = 0; n < 8; n++) { const e = n * Math.PI / 4, g = e + Math.PI / 4; rod(k, [P(s + Math.cos(e) * .065, 0)[0], c[1] + Math.sin(e) * .085, P(s + Math.cos(e) * .065, 0)[2]], [P(s + Math.cos(g) * .065, 0)[0], c[1] + Math.sin(g) * .085, P(s + Math.cos(g) * .065, 0)[2]], .01, BRONZE, { seg: 3 }); } }
}

function lamp(k, e, s) {
  const [x, z] = at(e, s), y = DECK;
  block(k, e - .24, e + .24, s - .24, s + .24, y, y + .14, COPING);
  k.cyl(x, z, .17, .1, y + .14, y + .42, BRONZE, { seg: 12, metal: true }); k.cyl(x, z, .065, .05, y + .42, y + 1.62, BRONZE, { seg: 10, metal: true }); k.cyl(x, z, .06, .13, y + 1.62, y + 1.76, BRONZE, { seg: 12, metal: true });
  k.dome(x, z, .2, y + 1.94, .2, '#f4f0e4', { seg: 16, rings: 6 }); k.cyl(x, z, .12, .2, y + 1.76, y + 1.94, '#f4f0e4', { seg: 16, cap: false });
  k.bulbs([[x, y + 1.94, z, '#ffe2b0']], .1, 1.6);
}

function stairs(k) {
  const wide = .95, run = .3, steps = 9, rise = DECK / steps, inner = 1.2, outer = 5.55, edge = 5.95;
  block(k, 3, edge, -wide, wide, 0, DECK, GRANITE);
  block(k, 3.9, edge + .05, -wide - .04, wide + .04, DECK - .2, DECK + .01, COPING);
  for (const q of [-1, 1]) {
    for (let i = 0; i < steps - 1; i++) block(k, inner, outer, q * (wide + i * run), q * (wide + (i + 1) * run), 0, DECK - (i + 1) * rise, i % 2 ? '#c0baae' : '#bab4a8');
    const far = wide + (steps - 1) * run;
    block(k, outer, edge, q * wide, q * far, 0, DECK + .12, GRANITE, SURF.GRANITE, .62);
    block(k, outer, edge, q * far, q * (far + .5), 0, .62, GRANITE, SURF.GRANITE, .5);
    lamp(k, edge - .3, q * (wide - .28));
    if (k.lod > 1) continue;
    const P = (e, s, y) => { const p = at(e, s); return [p[0], y, p[1]]; }, rail = [P(outer - .25, q * (wide + .1), DECK + .88), P(outer - .25, q * (far - .1), 1.02), P(outer - .25, q * (far + .15), .95)];
    for (let n = 0; n < 2; n++) rod(k, rail[n], rail[n + 1], .024, '#6c7a78', { seg: 6 });
    for (const [s, y] of [[wide + .2, DECK - rise], [(wide + far) / 2, DECK / 2 - .1], [far - .15, .15]]) { const c = (s - wide - .1) / (far - wide - .2); rod(k, P(outer - .25, q * s, y), P(outer - .25, q * s, DECK + .88 + (1.02 - DECK - .88) * c), .018, '#6c7a78', { seg: 5 }); }
  }
}

const bandstand = {
  home: 'common', wide: true, clear: true, error: [.05, .3, 1.4], name: 'Parkman Bandstand', height: 9, outline: [circle(...AT, 4.25, 20)],
  build(k) {
    const [x, z] = AT, g = { finish: SURF.GRANITE }, seg = 64, ring = circle(x, z, 1, k.lod ? 24 : 48).map(p => [p[0] - x, p[1] - z]), round = r => ring.map(p => [x + p[0] * r, z + p[1] * r]);
    if (k.lod < 2) {
      k.cyl(x, z, 8.45, 8.45, 0, .035, '#a7a198', { seg, ...g });
      k.cyl(x, z, 8.1, 8.1, 0, .045, '#8a5346', { seg, finish: SURF.PAVING });
      k.cyl(x, z, 5.15, 5.1, 0, .09, '#aaa49a', { seg, ...g });
    }
    k.cyl(x, z, R + .3, R + .28, 0, .3, GRANITE, { seg, ...g }); k.cyl(x, z, R + .26, R + .06, .3, .48, GRANITE, { seg, ...g });
    k.cyl(x, z, R, R, .3, DECK - .2, GRANITE, { seg, cap: false, ...g });
    k.cyl(x, z, R + .05, R + .05, DECK - .2, DECK, COPING, { seg, ...g }); k.cap(round(R + .05), DECK - .2, COPING, SURF.GRANITE, true);
    k.cyl(x, z, R - .3, R - .3, DECK, DECK + .012, '#a9a499', { seg, finish: SURF.CONCRETE });
    if (k.lod < 2) {
      for (const y of [.8, 1.12]) k.cyl(x, z, R + .004, R + .004, y - .008, y + .008, '#857f75', { seg, cap: false, ...g });
      for (let i = 0; i < 36; i++) { const a = (i + .5) * Math.PI / 18; for (const [y0, y1, q] of [[.48, .8, 0], [.8, 1.12, .5], [1.12, 1.45, 0]]) { if (k.lod) continue; mark(k, a + q * Math.PI / 18, R + .005, .014, y0, y1, '#857f75'); } }
      for (let i = 0; i < N; i++) { const a = angle(i + .5); if (i === N - 1) continue; mark(k, a, R + .007, .09, .82, 1.4, '#20211f'); }
    }
    for (let i = 0; i < N; i++) column(k, i);
    if (k.lod < 2) for (let i = 0; i < N - 1; i++) panel(k, i);
    k.cap(round(R), TOP, '#cdc5b5', SURF.CONCRETE, true);
    k.cyl(x, z, R, R, TOP, TOP + .24, STONE, { seg, cap: false, ...g }); k.cyl(x, z, R, R + .03, TOP + .24, TOP + .27, STONE, { seg, cap: false, ...g }); k.cyl(x, z, R + .03, R + .03, TOP + .27, TOP + .58, STONE, { seg, cap: false, ...g });
    k.cyl(x, z, R + .03, R + .09, TOP + .58, TOP + .66, STONE, { seg, cap: false, ...g }); k.cyl(x, z, R + .09, R + .33, TOP + .66, TOP + .78, STONE, { seg, cap: false, ...g });
    k.cyl(x, z, R + .33, R + .34, TOP + .78, TOP + .9, COPING, { seg, ...g }); k.cyl(x, z, R + .34, 3.75, TOP + .9, TOP + .98, ATTIC, { seg, ...g });
    if (!k.lod) for (let i = 0; i < 108; i++) { const a = i / 108 * Math.PI * 2, p = spot(a, R + .07); k.box(p[0], p[1], .1, .07, TOP + .585, TOP + .655, STONE, { rot: a + Math.PI / 2, bottom: true }); }
    const A = TOP + .96, B = TOP + 1.82;
    k.cyl(x, z, 3.72, 3.72, A, A + .1, ATTIC, { seg, ...g }); k.cyl(x, z, 3.64, 3.64, A + .1, B, ATTIC, { seg, cap: false, finish: SURF.CONCRETE });
    k.cyl(x, z, 3.68, 3.78, B, B + .07, ATTIC, { seg, ...g }); k.cyl(x, z, 3.78, 3.58, B + .07, B + .15, DOME, { seg, ...g });
    shell(k, 3.56, B + .14, 1.22);
    if (k.lod > 1) return stairs(k);
    for (let i = 0; i < N; i++) {
      const a = angle(i + .5), o = [Math.cos(a), Math.sin(a)], t = [-o[1], o[0]], P = (s, h, d) => [x + o[0] * (3.62 + d) + t[0] * s, A + h, z + o[1] * (3.62 + d) + t[1] * s], p = spot(a, 3.62);
      k.box(p[0], p[1], .72, .1, A + .13, A + .79, '#a8997f', { rot: a + Math.PI / 2, ...g }); k.box(p[0], p[1], .58, .12, A + .18, A + .74, '#33403d', { rot: a + Math.PI / 2, metal: true });
      if (!k.lod) {
        const c = [0, .46];
        for (let n = 0; n < 8; n++) { const q = n * Math.PI / 4; rod(k, P(0, .46, .07), P(Math.cos(q) * (n % 2 ? .36 : .26), c[1] + Math.sin(q) * (n % 2 ? .36 : .26), .07), .012, '#77908a', { seg: 4 }); }
        for (const r of [.12, .23]) for (let n = 0; n < 12; n++) { const q = n * Math.PI / 6, w = q + Math.PI / 6; rod(k, P(Math.cos(q) * r, .46 + Math.sin(q) * r, .07), P(Math.cos(w) * r, .46 + Math.sin(w) * r, .07), .011, '#77908a', { seg: 4 }); }
        for (const [u, v, m, w] of [[-.28, .18, .28, .18], [.28, .18, .28, .74], [.28, .74, -.28, .74], [-.28, .74, -.28, .18]]) rod(k, P(u, v, .07), P(m, w, .07), .018, '#5d716d', { seg: 4 });
      }
      const b = angle(i), c = spot(b, 4.1), bo = [Math.cos(b), Math.sin(b)], bt = [-bo[1], bo[0]], Y = TOP + .92;
      const fan = Array.from({ length: k.lod ? 5 : 9 }, (_, n, m = k.lod ? 4 : 8) => { const q = Math.PI * n / m; return [Math.cos(q) * .2, .1 + Math.sin(q) * .33]; }), F = (s, h, d) => [c[0] + bt[0] * s + bo[0] * d, Y + h, c[1] + bt[1] * s + bo[1] * d];
      const face = [[.15, 0], ...fan, [-.15, 0]];
      k.poly(face.map(([s, h]) => F(s, h, .06)), STONE, SURF.GRANITE, [bo[0], .15, bo[1]]); k.poly(face.map(([s, h]) => F(s, h, -.06)), STONE, SURF.GRANITE, [-bo[0], .15, -bo[1]]);
      for (let n = 0; n < face.length - 1; n++) { const [s0, h0] = face[n], [s1, h1] = face[n + 1]; k.poly([F(s0, h0, .06), F(s1, h1, .06), F(s1, h1, -.06), F(s0, h0, -.06)], STONE, SURF.GRANITE, [bt[0] * (s0 + s1), h0 + h1 - .2, bt[1] * (s0 + s1)]); }
      if (!k.lod) for (let n = 1; n < 8; n++) { const q = Math.PI * n / 8; rod(k, F(0, .08, .07), F(Math.cos(q) * .18, .1 + Math.sin(q) * .29, .07), .014, '#b8ae9c', { seg: 4, metal: false }); }
    }
    stairs(k);
  },
};
export const bandstandSolids = [circle(...AT, R + .3, 20), [at(3, 3.85), at(3, -3.85), at(6, -3.85), at(6, 3.85)]];
export const bandstands = [bandstand];
