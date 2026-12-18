// Downtown waterfront, from Long Wharf out. Coordinates: the 'civic' district.
// References (real photos, see _review/refs/harbour/SOURCES.md) are named in each building's comment.
import { SURF, PROFILE, inset, obb, rect, circle, tidy, rng } from './kit.js';

export const harbour = [];

// ---------- small helpers local to this file ----------
const slab = (o, s0, s1, t0, t1) => [o.at(s0, t0), o.at(s1, t0), o.at(s1, t1), o.at(s0, t1)];
// Frame lines on a sloped face: bottom edge a0->a1 at y0, top edge b0->b1 at y1, n = outward normal.
// Ribs run up the slope every `every` metres, rows run along it.  Thin quads, pushed out a hair so they never fight the skin.
function ribs(k, a0, a1, b0, b1, y0, y1, n, { every = 8.4, w = .5, rows = [], colour = '#e6e3dc' } = {}) {
  if (k.lod > 1) return;
  const L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), cnt = Math.max(1, Math.round(L / every)), nl = Math.hypot(...n) || 1, e = [n[0] / nl * .07, n[1] / nl * .07, n[2] / nl * .07];
  const P = (f, g) => {   // f along the face 0..1, g up the slope 0..1
    const lo = [a0[0] + (a1[0] - a0[0]) * f, a0[1] + (a1[1] - a0[1]) * f], hi = [b0[0] + (b1[0] - b0[0]) * f, b0[1] + (b1[1] - b0[1]) * f];
    return [lo[0] + (hi[0] - lo[0]) * g + e[0], y0 + (y1 - y0) * g + e[1], lo[1] + (hi[1] - lo[1]) * g + e[2]];
  };
  const hw = w / 2 / L;
  for (let i = 0; i <= cnt; i++) {
    const f = i / cnt, l = Math.max(0, f - hw), r = Math.min(1, f + hw);
    k.poly([P(l, 0), P(r, 0), P(r, 1), P(l, 1)], colour, 0, n);
  }
  for (const g of rows) k.poly([P(0, g - .018), P(1, g - .018), P(1, g + .018), P(0, g + .018)], colour, 0, n);
}
// Faceted skin over a footprint whose corners stand at different heights: pts = [[x, z, h], ...].
// Walls go up from the ground to each corner's height; the top is a fan of flat polygons. metal: shiny panel batch.
function facets(k, pts, colour, { metal = false, top = colour, finish = 0, y0 = 0 } = {}) {
  const n = pts.length, cx = pts.reduce((s, p) => s + p[0], 0) / n, cz = pts.reduce((s, p) => s + p[1], 0) / n;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    let nx = q[1] - p[1], nz = p[0] - q[0];
    if (nx * ((p[0] + q[0]) / 2 - cx) + nz * ((p[1] + q[1]) / 2 - cz) < 0) { nx = -nx; nz = -nz; }
    k.poly([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], q[2], q[1]], [p[0], p[2], p[1]]], colour, finish, [nx, 0, nz], metal);
  }
  if (n > 2) {
    const a = pts[0], b = pts[1], c = pts[2], ux = [b[0] - a[0], b[2] - a[2], b[1] - a[1]], vx = [c[0] - a[0], c[2] - a[2], c[1] - a[1]];
    const nn = [ux[1] * vx[2] - ux[2] * vx[1], ux[2] * vx[0] - ux[0] * vx[2], ux[0] * vx[1] - ux[1] * vx[0]];   // in (x, y, z) order
    const nrm = [nn[2], nn[0], nn[1]];
    if (nrm[1] < 0) { nrm[0] = -nrm[0]; nrm[1] = -nrm[1]; nrm[2] = -nrm[2]; }
    k.poly(pts.map(p => [p[0], p[2], p[1]]), top, 0, nrm, metal);
  }
}
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
// which way a wall faces along the box's short axis: +1 / -1 for the long sides, 0 for the ends
const side = (o, p, q) => { const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(d[0], d[1]) || 1; if (Math.abs((d[0] * o.u[0] + d[1] * o.u[1]) / l) < .7) return 0; const m = mid(p, q); return Math.sign(m[1] - o.c[1]); };   // +1 = south wall (z grows southward), -1 = north wall

// Panel seams on a facets() wall: thin vertical joints every `every` m, and horizontal joints at the given heights (clipped to the wall's top edge).
function seams(k, pts, { every = 2.4, rows = [3.2, 6.4, 9.6, 12.8], colour = '#8d9599', w = .07, lift = .05 } = {}) {
  if (k.lod > 0) return;
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cz = pts.reduce((a, p) => a + p[1], 0) / n;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1) continue;
    let nx = q[1] - p[1], nz = p[0] - q[0]; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
    if (nx * ((p[0] + q[0]) / 2 - cx) + nz * ((p[1] + q[1]) / 2 - cz) < 0) { nx = -nx; nz = -nz; }
    const H = f => p[2] + (q[2] - p[2]) * f, X = f => p[0] + (q[0] - p[0]) * f + nx * lift, Z = f => p[1] + (q[1] - p[1]) * f + nz * lift, hw = w / 2 / L;
    const cnt = Math.max(1, Math.round(L / every));
    for (let j = 1; j < cnt; j++) { const f = j / cnt; k.poly([[X(f - hw), 0, Z(f - hw)], [X(f + hw), 0, Z(f + hw)], [X(f + hw), H(f), Z(f + hw)], [X(f - hw), H(f), Z(f - hw)]], colour, 0, [nx, 0, nz]); }
    for (const y of rows) {
      const lo = q[2] > p[2] ? (y - p[2]) / (q[2] - p[2]) : 0, hi = 1;
      const f0 = Math.abs(q[2] - p[2]) < .01 ? 0 : (q[2] > p[2] ? Math.max(0, lo) : 0), f1 = Math.abs(q[2] - p[2]) < .01 ? 1 : (q[2] > p[2] ? 1 : Math.min(1, (y - p[2]) / (q[2] - p[2])));
      if (Math.min(p[2], q[2]) > y - .05 && Math.abs(q[2] - p[2]) < .01 && p[2] < y) continue;
      if (f1 - f0 < .02 || (Math.abs(q[2] - p[2]) < .01 && p[2] <= y)) continue;
      k.poly([[X(f0), y - w / 2, Z(f0)], [X(f1), y - w / 2, Z(f1)], [X(f1), y + w / 2, Z(f1)], [X(f0), y + w / 2, Z(f0)]], colour, 0, [nx, 0, nz]);
    }
  }
}
// Posts and a top rail round a deck edge (lod 0 only).
function railing(k, ring, y, { h = 1.05, every = 1.5, colour = '#d9dcdc' } = {}) {
  if (k.lod > 0) return;
  const r = tidy(ring);
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / every)), a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (let j = 0; j < n; j++) k.box(p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n, .07, .07, y, y + h, colour);
    k.box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, L, .08, y + h - .06, y + h + .02, colour, { rot: a });
  });
}
const outward = (ring, p, q) => { const c = ring.reduce((a, r) => [a[0] + r[0] / ring.length, a[1] + r[1] / ring.length], [0, 0]); let nx = q[1] - p[1], nz = p[0] - q[0]; const l = Math.hypot(nx, nz); nx /= l; nz /= l; return nx * ((p[0] + q[0]) / 2 - c[0]) + nz * ((p[1] + q[1]) / 2 - c[1]) < 0 ? [-nx, -nz] : [nx, nz]; };

// One sloped roof-wall made of deep triangular coffers (the Marriott's zigzag).  sgn: +1/-1 which long side; run: how far the slope pulls in.
function coffers(k, o, sgn, { s0, s1, y0, top, b, run, bays, dp, w, fin, panel, ledge, glass, ledges, south }) {
  const H = top - y0, len = Math.hypot(H, run), nO = H / len, nY = run / len, V = [o.v[0] * sgn, o.v[1] * sgn], u = o.u;
  const pos = (s, tau, y, sh = 0) => { const p = o.at(s, sgn * tau); return [p[0] - V[0] * nO * sh, y - nY * sh, p[1] - V[1] * nO * sh]; };
  const nS = [V[0] * nO, nY, V[1] * nO], at = i => s0 + (s1 - s0) * i / bays, g = (s, f) => pos(s, b - run * f, y0 + H * f, dp - .04);
  for (let i = 0; i <= bays; i++) {
    const s = at(i), sa = Math.max(s0, s - w / 2), sb = Math.min(s1, s + w / 2);
    for (const [ss, e] of [[sa, -1], [sb, 1]]) k.poly([pos(ss, b, y0, dp), pos(ss, b - run, top, dp), pos(ss, b - run, top, 0), pos(ss, b, y0, 0)], fin, SURF.BRICK, [u[0] * e, 0, u[1] * e]);
    k.poly([pos(sa, b, y0, 0), pos(sb, b, y0, 0), pos(sb, b - run, top, 0), pos(sa, b - run, top, 0)], fin, SURF.BRICK, nS);
    if (i === bays) break;
    const pa = Math.min(s1, at(i) + w / 2), pb = Math.max(s0, at(i + 1) - w / 2), mid = (pa + pb) / 2;
    k.poly([pos(pa, b, y0, dp), pos(pb, b, y0, dp), pos(pb, b - run, top, dp), pos(pa, b - run, top, dp)], panel, south ? 0 : SURF.BRICK, nS);
    if (k.lod > 0) continue;
    const edges = [0, ...ledges, 1];
    for (let j = 0; j < edges.length - 1; j++) {
      const g0 = edges[j] + .06, g1 = edges[j + 1] - .06, ga = pa + .9, gb = pb - .9;
      if (south) k.poly([g(ga, g0), g(gb, g0), g(gb, g1), g(ga, g1)], glass, 0, nS);
    }
    for (const f of ledges) {
      const y = y0 + H * f, tau0 = b - run * f - dp / nO, p = o.at(mid, sgn * (tau0 + .55));
      k.box(p[0], p[1], pb - pa, 1.1, y - .3, y + .02, ledge, { rot: Math.atan2(u[1], u[0]) });
    }
  }
}


// ---------- 1. Marriott Long Wharf ----------
// Photos: mar-west-south, mar-north, mar-east-north, mar-bldg, wharf-aerial-P1000075.
// Brick slab: four storeys of arched windows, then a steep sloped roof-wall on both long sides (brown glass grid
// to the south, brick with white fins to the north), a flat roof with plant, and a stepped round drum at the harbour end.
const MAR = [[424.9, -7.1], [417.2, -44.1], [558.9, -73.2], [559.6, -70.0], [563.1, -70.8], [569.5, -40.0], [566.0, -39.3], [566.6, -36.3]];
harbour.push({
  name: 'Marriott Long Wharf', home: 'civic', outline: [MAR], height: 38.5, error: [.15, .8, 3],
  build(k) {
    const o = obb(MAR), a = o.a, b = o.b, sE = a - 13, vs = Math.sign(o.v[1]) || 1, ang = Math.atan2(o.u[1], o.u[0]);
    const BRICK = '#7b4a3d', GLASS = '#8a6a48', y0 = 18.6, top = 38.2, runS = 12.5, runN = 9, H = top - y0;
    const base = slab(o, -a, sE, -b, b);
    k.prism(base, 0, y0, { wall: BRICK, finish: SURF.BRICK, glass: '#3a4550', refl: .32, bay: 3.6, floor: 4.6, win: [.5, .5], recess: .4 }, '#6c4338');
    // sloped skin: one loft far away; close up, a row of deep triangular coffers on each side
    const up = slab(o, -a, sE, vs * (b - runS), -vs * (b - runN));
    const T = vs * (b - runS), Nn = -vs * (b - runN), P = (p, y) => [p[0], y, p[1]];
    if (k.lod > 1) k.loft(tidy(base), y0, tidy(up), top, BRICK, SURF.BRICK);
    else {
      const bays = Math.round((a + sE) / 8.4);
      // brick-red ribs run down the slope; each bay steps in, with tan-brown panels, ledges and dark windows inside
      coffers(k, o, vs, { s0: -a, s1: sE, y0, top, b, run: runS, bays, dp: 2.8, w: 1.7, fin: '#7c4637', panel: '#75644f', ledge: '#6f4a3a', glass: '#2c2e33', ledges: [.34, .67], south: true });
      coffers(k, o, -vs, { s0: -a, s1: sE, y0, top, b, run: runN, bays, dp: 1.3, w: .9, fin: '#d7d2c6', panel: '#7b4a3d', ledge: '#d7d2c6', glass: '#2c2e33', ledges: [.5], south: false });
      // gable ends: trapezoids of brick; the west one carries rows of windows
      for (const [sA, e] of [[-a, -1], [sE, 1]]) {
        k.poly([P(o.at(sA, vs * b), y0), P(o.at(sA, -vs * b), y0), P(o.at(sA, Nn), top), P(o.at(sA, T), top)], BRICK, SURF.BRICK, [o.u[0] * e, 0, o.u[1] * e]);
      }
      const tS = y => vs * (b - runS * (y - y0) / H), tN = y => -vs * (b - runN * (y - y0) / H);
      for (let i = 0; i < 4; i++) { const ya = y0 + i * H / 4, yb = ya + H / 4 - .6; k.wall(o.at(-a - .05, tN(yb) * .94), o.at(-a - .05, tS(yb) * .94), ya + .4, yb, { wall: BRICK, finish: SURF.BRICK, glass: '#3b4650', refl: .3, bay: 3.4, floor: (yb - ya - .4), win: [.55, .6], recess: .35 }, 0, 3 + i); }
    }
    k.sweep(tidy(base), y0, PROFILE.band, '#d8d3c8');
    // roof: pale membrane, a long glazed lantern, white terraces and black metal plant houses
    k.roof(up, top, { floor: '#c9c6bd', wall: '#7d4f42', height: 1.1, thick: .4 });
    const r = rng(7), ridge = (runS + runN) / 2;
    if (k.lod < 2) {
      const lc = o.at(-a * .15, 0);
      k.prism(slab(o, -a * .55, a * .22, -2.4 + vs * .3, 2.4 + vs * .3), top, top + 2.3, { wall: '#d6d3cb', glass: '#5b8896', refl: .5, bay: 2.2, floor: 2.3, win: [.88, .85], recess: .1, bars: [1, 0], fit: false }, { floor: '#e6e3dc', wall: '#d6d3cb', height: .2, thick: .2 });
      for (let i = 0; i < 4; i++) { const s0 = -a + 12 + i * 21 + (r() - .5) * 3, w = 8 + r() * 4; k.prism(slab(o, s0, s0 + w, -b * .5, -b * .5 + 6 + r() * 3), top, top + .7, { wall: '#f1efe9', blank: true }, '#f1efe9'); }
      for (let i = 0; i < 3; i++) { const s0 = -a + 20 + i * 34 + (r() - .5) * 5, p = o.at(s0, (r() - .5) * 5); k.box(p[0], p[1], 7 + r() * 4, 5 + r() * 2, top, top + 3.4 + r() * 1.2, '#2c2c2f', { rot: ang, metal: true }); }
    } else k.prism(slab(o, -a * .6, sE - 6, -b * .3, b * .3), top, top + 2.2, '#a9a69d', '#a9a69d');
    // east end: curved brick base with ribbon windows, then three stepped terraces under the black metal crown
    const c = o.at(sE, 0), br = b - 3, rib = { wall: BRICK, finish: SURF.BRICK, glass: '#2f3b44', refl: .38, bay: 3.1, floor: 5.5, win: [.9, .52], recess: .35, fit: false };
    k.prism(circle(c[0], c[1], br, 26), 0, 11, { ...rib, floor: 5.5, win: [.9, .42] }, { floor: '#8c867d', wall: '#cfc9bd', height: .9, thick: .35 });
    [[11, 17.6, 15, 13], [17.6, 24.2, 15, 9.5], [24.2, 30.8, 13, 6.5]].forEach(([ya, yb, hw, ex]) => {
      const t = slab(o, sE - 14, sE + ex, -hw + 2, hw - 2);
      k.prism(t, ya, yb, { ...rib, floor: yb - ya }, { floor: '#8c867d', wall: '#cfc9bd', height: .95, thick: .35 });
    });
    if (k.lod < 2) { k.prism(slab(o, sE - 16, sE - 6, -7, 7), 30.8, top + 1.2, { wall: '#2b2b2e', blank: true, metal: 1 }, '#2b2b2e'); k.prism(slab(o, sE - 6, sE + 3, -5, 5), 30.8, 34.5, { wall: '#3b4a52', glass: '#5b8896', refl: .5, bay: 2.2, floor: 3.7, win: [.9, .85], recess: .1, fit: false }, '#2b2b2e'); }
  },
});

// ---------- 1b. Custom House Block (Ammi B. Young, 1847) ----------
// Photos: cb-gardiner-2017, cb-harbor-2017, cb-2024. Granite ashlar, 5 storeys, brick west end,
// slate roofs with dormers and balconies, a brick penthouse with a big glazed wall.
const CHB = [[625.5, -30.5], [621.4, -49.0], [659.6, -57.6], [666.9, -61.4], [689.8, -67.4], [694.6, -44.7], [670.1, -40.1]];
harbour.push({
  name: 'Custom House Block', home: 'civic', outline: [CHB], height: 27.5, error: [.15, .8, 3],
  build(k) {
    const o = obb(CHB), ang = Math.atan2(o.u[1], o.u[0]), a = o.a, b = o.b, eave = 17.9, ridge = 23.6;
    const GR = { wall: '#88867f', finish: SURF.ASHLAR, glass: '#2b3239', refl: .22, bay: 3.15, floor: 3.6, win: [.34, .56], recess: .4 };
    const BR = { wall: '#86513f', finish: SURF.BRICK, glass: '#2b3239', refl: .22, bay: 3.3, floor: 3.6, win: [.3, .55], recess: .35 };
    k.prism(CHB, 0, eave, (i, p, q) => { const m = mid(p, q); return ((m[0] - o.c[0]) * o.u[0] + (m[1] - o.c[1]) * o.u[1]) < -a + 4 ? BR : GR; }, false);
    k.sweep(tidy(CHB), eave, PROFILE.cornice, '#8e8b84');
    k.pitched(CHB, eave, ridge, '#4b4d52', { hip: .12, gable: '#86513f', gableFinish: SURF.BRICK, eaves: .5 });
    if (k.lod < 2) {
      for (let s = -a + 8; s < a - 6; s += 9.4) for (const sd of [-1, 1]) {
        const t = sd * (b - 3.2), p = o.at(s, t), y = eave + (ridge - eave) * (1 - Math.abs(t) / (b + .5));
        k.box(p[0], p[1], 3.2, 2.4, y - .3, y + 2.5, '#5a4c47', { rot: ang });
      }
      const tw = o.at(-9, 0);   // brick penthouse
      k.box(tw[0], tw[1], 11, 13, eave - 1, 27.4, '#86513f', { rot: ang, finish: SURF.BRICK });
      const vs = Math.sign(o.v[1]) || 1, ws = o.at(-9 - 5, vs * 6.55), we = o.at(-9 + 5, vs * 6.55);
      k.wall(ws, we, eave + 1.5, 26.2, { wall: '#7a4a3a', glass: '#3b4a55', refl: .45, bay: 9.5, floor: 4.2, win: [.9, .85], recess: .2, bars: [4, 0] }, 0, 5);
      const ea = o.at(a - 14, 0);
      k.box(ea[0], ea[1], 9, 7, ridge - .5, ridge + 2.3, '#4f4a49', { rot: ang });
    }
  },
});

// ---------- 1c. Chart House / Gardiner Building ----------
// Photos: cb-gardiner-2017. Three storeys of brick, hipped slate roof, two chimneys, blue-grey shutters.
const GARD = [[593.6, -30.7], [591.1, -41.7], [615.2, -47.2], [617.8, -36.2]];
harbour.push({
  name: 'Chart House', home: 'civic', outline: [GARD], height: 14, error: [.15, .8, 3],
  build(k) {
    const o = obb(GARD), ang = Math.atan2(o.u[1], o.u[0]);
    k.prism(GARD, 0, 9.6, { wall: '#8b4f3f', finish: SURF.BRICK, glass: '#2d353c', refl: .22, bay: 3.2, floor: 3.2, win: [.34, .55], recess: .3 }, false);
    k.sweep(tidy(GARD), 9.6, PROFILE.band, '#cfc8b8');
    k.pitched(GARD, 9.6, 13.8, '#4b4a4e', { hip: .12, gable: '#8b4f3f', gableFinish: SURF.BRICK, eaves: .45 });
    for (const s of [-o.a * .55, o.a * .5]) { const p = o.at(s, .8); k.box(p[0], p[1], 1.3, 1.3, 11, 16, '#7a4637', { rot: ang, finish: SURF.BRICK }); }
  },
});

// ---------- 1d. Long Wharf pavilions ----------
const PAV1 = [[558.7, -4.3], [574.9, -7.8], [576.4, -.7], [560.3, 2.9]];
const PAV2 = [[529.1, 3.3], [540.9, .7], [542.2, 6.6], [530.4, 9.2]];
harbour.push({
  name: 'Long Wharf pavilion', home: 'civic', outline: [PAV1], height: 7, error: [.15, .8, 3], open: false,
  build(k) { k.prism(PAV1, 0, 3.4, { wall: '#d7cfbd', glass: '#3a4a52', refl: .3, bay: 2.6, floor: 3.4, win: [.55, .6], recess: .2 }, false); k.pitched(PAV1, 3.4, 6.8, '#6f8d7d', { hip: .8, finish: SURF.COPPER, eaves: .7 }); },
});
harbour.push({
  name: 'Long Wharf kiosk', home: 'civic', outline: [PAV2], height: 6, error: [.15, .8, 3], open: false,
  build(k) { k.prism(PAV2, 0, 3, { wall: '#c7c0ae', glass: '#3a4a52', refl: .3, bay: 2.6, floor: 3, win: [.5, .55], recess: .2 }, false); k.pitched(PAV2, 3, 5.4, '#4c5a68', { hip: 0, eaves: .5, gable: '#c7c0ae', gableFinish: 0 }); },
});

// ---------- 1e. Wharf-end pavilions ----------
const WEND = [[706.2, -59.5], [704.3, -68.6], [704.6, -68.4], [715.9, -70.7], [715.6, -71.9], [718.2, -72.5], [718.5, -71.2], [724.0, -72.3], [723.8, -73.4], [726.3, -73.9], [726.5, -72.9], [737.7, -75.1], [739.8, -66.1], [728.3, -64.0], [728.6, -62.7], [726.1, -62.2], [725.8, -63.5], [720.3, -62.4], [720.5, -61.2], [717.9, -60.6], [717.7, -61.9], [706.4, -59.6]];
const flagUS = (ctx, W, H) => {
  for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 ? '#f3f1ea' : '#b3202a'; ctx.fillRect(0, i * H / 13, W, H / 13 + 1); }
  ctx.fillStyle = '#2b3a78'; ctx.fillRect(0, 0, W * .42, H * 7 / 13);
};
harbour.push({
  name: 'Wharf-end pavilions', home: 'civic', outline: [WEND], height: 34, error: [.15, .8, 3], open: false,
  build(k) {
    const o = obb(WEND), ang = Math.atan2(o.u[1], o.u[0]);
    const parts = [[-o.a * .62, o.a * .3, 4.4], [-o.a * .22, o.a * .12, 3.6], [o.a * .42, o.a * .42, 4.4]];
    for (const [s, w, h] of parts) {
      const c = o.at(s, 0), r = rect(c[0], c[1], w * 2, o.b * 1.7, ang);
      k.prism(r, 0, h, { wall: '#cdc2ad', glass: '#3a4a52', refl: .3, bay: 2.8, floor: 3.4, win: [.5, .55], recess: .2 }, false);
      k.pitched(r, h, h + 2.6, '#565c60', { hip: 0, eaves: .5, gable: '#cdc2ad', gableFinish: 0 });
    }
    // the compass-rose paving medallion and the flagpole at the end of the wharf (overhead photo and wharf-aerial-P1000075)
    const mx = 726.2, mz = -46.5, Y = .05, ring = (r, n) => Array.from({ length: n }, (_, i) => [mx + Math.cos(i / n * 6.2832) * r, mz + Math.sin(i / n * 6.2832) * r]);
    const flat = (pts, col) => k.poly(pts.map(p => [p[0], Y, p[1]]), col, 0, [0, 1, 0]);
    if (k.lod < 2) {
      const star = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, r = i % 2 ? 5.2 : 8.6; star.push([mx + Math.cos(a) * r, mz + Math.sin(a) * r]); }
      flat(star, '#a07a6a'); flat(ring(5.6, 24), '#bdb4a3');
      for (let i = 0; i < 4; i++) { const a = i * 1.5708; k.poly([[mx + Math.cos(a) * 1.4 - Math.sin(a) * .3, Y + .01, mz + Math.sin(a) * 1.4 + Math.cos(a) * .3], [mx + Math.cos(a) * 5.4, Y + .01, mz + Math.sin(a) * 5.4], [mx + Math.cos(a) * 1.4 + Math.sin(a) * .3, Y + .01, mz + Math.sin(a) * 1.4 - Math.cos(a) * .3]], '#5a4a40', 0, [0, 1, 0]); }
      flat(ring(1.3, 12), '#5a4a40');
      const fx = 746.5, fz = -48.5;
      k.cyl(fx, fz, .22, .1, 0, 31, '#e8e8e4', { seg: 8, cap: false });
      k.cyl(fx, fz, .5, .5, 0, .8, '#8a867d', { seg: 8 });
      k.box(fx, fz, 4.4, .08, 24.2, 24.4, '#e8e8e4', { rot: 1.1 });
      k.sign(fx + 1.3, 29.2, fz + .2, 4.6, 2.5, [.2, 1], flagUS, { glow: .1, px: 128 });
    }
  },
});

// ---------- 2a. 255 State Street (1990s, limestone-faced office, base / shaft / cap) ----------
// Photos: s255-harbor (east face, matched), wharf-aerial-P1000075 (roof and west face), aq-harbor-2017.
// Pinkish-grey stone piers, red-brown spandrels, wide paired teal windows, small top-storey windows, deep cornice,
// a glazed roof terrace and stepped brown screen walls above it.
const S255 = [[438.0, 74.9], [429.4, 33.7], [476.8, 23.7], [479.7, 25.9], [481.8, 63.5], [479.9, 66.3]];
// Piers that line up with the bays wall() fits, so stone piers sit between the window pairs.
function piers(k, ring, y0, y1, bay, opts = {}) {
  const r = tidy(ring);
  r.forEach((p, i) => {
    const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < bay * .9) return;
    k.fins(p, q, y0, y1, { every: L / Math.max(1, Math.round(L / bay)), w: opts.w ?? .95, out: opts.out ?? .42, colour: opts.colour ?? '#b3a79b', finish: opts.finish ?? SURF.GRANITE });
  });
}
harbour.push({
  name: '255 State Street', home: 'civic', outline: [S255], height: 48, error: [.15, .8, 3],
  build(k) {
    const o = obb(S255), ang = Math.atan2(o.u[1], o.u[0]), se = Math.sign(o.u[0]) || 1;
    const STONE = '#bdb09f', BRICKRED = '#a4614a', slabE = (e0, e1, t0, t1) => slab(o, Math.min(se * e0, se * e1), Math.max(se * e0, se * e1), t0, t1);
    const Y0 = 11.1, Y1 = 35.6, Y2 = 40.0;
    k.prism(S255, 0, Y0, { wall: '#b8ab9a', finish: SURF.GRANITE, glass: '#2f444b', refl: .4, bay: 6, floor: 3.7, win: [.72, .56], recess: .45, bars: [1, 0] }, false);
    k.sweep(tidy(S255), Y0, PROFILE.cornice, '#bcb0a3');
    k.prism(S255, Y0, Y1, { wall: BRICKRED, finish: SURF.BRICK, glass: '#4a8794', refl: .42, bay: 6, floor: 3.5, win: [.82, .66], recess: .5, bars: [1, 0] }, false);
    piers(k, S255, Y0, Y1, 6, { w: 1.25, colour: '#bfb2a0' });
    k.sweep(tidy(S255), Y1, PROFILE.band, '#bcb0a3');
    k.prism(S255, Y1, Y2, { wall: STONE, finish: SURF.GRANITE, glass: '#33505a', refl: .35, bay: 3, floor: 4.4, win: [.58, .5], recess: .4 }, false);
    k.sweep(tidy(S255), Y2, PROFILE.grand, '#c4b8aa');
    // roof reaches the parapet all round, so no water or sky shows through at the corners
    k.roof(tidy(S255), Y2 + .2, { floor: '#55524f', wall: '#c4b8aa', height: .95, thick: .45 });
    const R = Y2 + .2;
    if (k.lod < 2) {
      // glazed terrace pavilion with a pale flat roof, east side
      const gl = slabE(5, 15, -o.b + 6, o.b - 6);
      k.prism(gl, R, R + 3.3, { wall: '#d9d3c6', glass: '#6c9ea8', refl: .45, bay: 2.4, floor: 3.3, win: [.86, .82], recess: .12, bars: [1, 0], fit: false }, { floor: '#c9c5bb', wall: '#d9d3c6', height: .25, thick: .2 });
      // stepped screen walls behind it
      k.prism(slabE(-9, 5, -o.b + 7, o.b - 7), R, R + 5.6, { wall: '#8c8377', finish: SURF.CONCRETE, glass: '#3a3f42', blank: true }, '#6f6a62');
      k.prism(slabE(-18, -5, -o.b + 11, o.b - 11), R, R + 9.2, { wall: '#938a7d', finish: SURF.CONCRETE, glass: '#3a3f42', blank: true }, '#6f6a62');
      k.prism(slabE(-4, 8, -o.b + 15, o.b - 15), R + 5.6, R + 8, { wall: '#7d766b', finish: SURF.CONCRETE, glass: '#3a3f42', blank: true }, '#6f6a62');
      // plant on the roof
      const r = rng(255);
      for (let i = 0; i < 6; i++) { const p = o.at((r() - .5) * 2 * (o.a - 6), (r() - .5) * 2 * (o.b - 6)); k.box(p[0], p[1], 2 + r() * 2, 1.6 + r() * 1.6, R, R + 1.2 + r() * 1.2, '#8a8a86', { rot: ang }); }
    } else {
      k.prism(slabE(-18, 5, -o.b + 8, o.b - 8), R, R + 5.5, '#8c8377', '#6f6a62');
    }
  },
});

// ---------- 2b. New England Aquarium (Cambridge Seven, 1969; Simons wing 1998) ----------
// Photos: wharf-aerial-P1000075 (roof, west face), aq-harbor-2017 (east face), aq-harborwalk-69.
const AQ = [[653.4, 88.6], [617.2, 95.7], [616.1, 90.2], [612.0, 91.0], [602.2, 89.0], [580.2, 92.7], [580.4, 82.1], [613.6, 77.9], [610.9, 64.0], [587.5, 67.2], [570.6, 56.4], [644.1, 41.6], [644.8, 45.5], [658.0, 42.9], [662.3, 64.2], [649.1, 66.8]];
const AQ_E = [[674.3, 80.1], [669.7, 83.0], [670.2, 85.3], [653.4, 88.6], [644.1, 41.6], [666.8, 37.0], [671.8, 61.5], [673.0, 61.3], [674.2, 63.1], [676.5, 67.7], [676.4, 75.1], [674.0, 78.6]];
const AQ_NE = [[686.1, 33.1], [691.0, 57.7], [671.8, 61.5], [666.8, 37.0]];
const AQ_W = [[582.8, 74.8], [562.7, 71.4], [552.7, 69.7], [558.1, 61.5], [567.4, 60.3], [588.2, 71.5]];
const AQ_W2 = [[570.6, 56.4], [567.4, 60.3], [582.6, 68.4], [584.9, 65.4]];
const aqSign = (ctx, W, H) => {
  const r = H * .46, cx = H * .5, cy = H / 2;
  ctx.fillStyle = '#1d5fa8'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx, cy, r * .62, r * .3, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + r * .45, cy); ctx.lineTo(cx + r * .86, cy - r * .3); ctx.lineTo(cx + r * .86, cy + r * .3); ctx.fill();
  ctx.fillStyle = '#1d3f73'; ctx.font = `bold ${Math.round(H * .34)}px Arial, sans-serif`; ctx.textBaseline = 'middle';
  ctx.fillText('New England', H * 1.12, H * .33); ctx.fillText('Aquarium', H * 1.12, H * .68);
};
harbour.push({
  name: 'New England Aquarium', home: 'civic', outline: [AQ, AQ_E, AQ_NE, AQ_W, AQ_W2], height: 32, error: [.15, .8, 3],
  build(k) {
    const CON = '#aaa79a', DARK = '#9b9484', SIL = '#cfd4d6', lo = k.lod;
    // main block: smooth board-marked concrete, tall recessed slots, projecting box bays
    const MAIN = [[644.1, 41.6], [653.4, 88.6], [617.2, 95.7], [607.8, 48.9]];
    k.prism(MAIN, 0, 15.5, { wall: CON, finish: 0, glass: '#2b3236', refl: .25, bay: 7.4, floor: 10.5, win: [.14, .7], recess: .8 }, false);
    k.roof(tidy(MAIN), 15.5, { floor: '#76746e', wall: CON, height: 1.1, thick: .5 });
    const mr = tidy(MAIN);
    mr.forEach((p, i) => { const q = mr[(i + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]); k.fins(p, q, 0, 15.5, { every: L / Math.max(1, Math.round(L / 9.6)), w: 3.3, out: 1.3, colour: DARK, ends: false }); });
    for (const y of [6.5, 13]) k.sweep(mr, y, PROFILE.band, '#a49d8b');
    // the stepped roof volumes with plant
    const om = obb(MAIN), A = om.a, B = om.b, h0 = 15.5;
    if (lo < 2) {
      const stack = [[-.55, .2, -.6, .2, 2.4], [-.2, .5, -.1, .7, 3.6], [.1, .45, .2, .55, 5.2]];
      stack.forEach(([s0, s1, t0, t1, h], i) => k.prism(slab(om, s0 * A, s1 * A, t0 * B, t1 * B), h0, h0 + h, { wall: i % 2 ? DARK : CON, finish: 0, glass: '#2b3236', bay: 6, floor: 8, win: [.12, .5], recess: .5 }, '#7a7872'));
      const r = rng(69);
      for (let i = 0; i < 9; i++) { const p = om.at((r() - .5) * 1.6 * A, (r() - .5) * 1.5 * B); if (lo < 1 || i < 5) k.cyl(p[0], p[1], .5 + r() * .5, .5 + r() * .5, h0, h0 + 1.8 + r() * 2.2, '#c7c8c4', { seg: 8 }); }
      for (let i = 0; i < 7; i++) { const p = om.at((r() - .5) * 1.5 * A, (r() - .5) * 1.4 * B); k.box(p[0], p[1], 2 + r() * 2.5, 1.8 + r() * 2, h0, h0 + 1.2 + r() * 1.4, '#9a9a94', { rot: .2 }); }
    } else k.prism(slab(om, -.55 * A, .5 * A, -.6 * B, .7 * B), h0, h0 + 7, CON, '#7a7872');
    // round blue logo and sign on the south face
    if (lo < 2) {
      const pE = [653.4, 88.6], pW = [617.2, 95.7], L = Math.hypot(pE[0] - pW[0], pE[1] - pW[1]), d = [(pE[0] - pW[0]) / L, (pE[1] - pW[1]) / L], n = outward(MAIN, pW, pE), cL = 12;
      k.sign(pW[0] + d[0] * cL + n[0] * 1.7, 13.2, pW[1] + d[1] * cL + n[1] * 1.7, 17, 3, n, aqSign, { glow: .15, px: 1024 });
    }
    // the folded stainless wing on the plaza side: light panels with seams
    const W1 = [[570.6, 56.4, 8], [607.8, 48.9, 16], [610.9, 64, 16], [587.5, 67.2, 7]], W2 = [[587.5, 67.2, 7], [610.9, 64, 16], [613.6, 77.9, 11], [595.8, 80.1, 4.5], [592.9, 78.3, 4.5]], W3 = [[552.7, 69.7, 3], [558.1, 61.5, 5], [567.4, 60.3, 6.5], [588.2, 71.5, 8], [582.8, 74.8, 7], [562.7, 71.4, 3]];
    facets(k, W1, SIL, {}); facets(k, W2, '#c8cdd0', {}); facets(k, W3, '#bcc3c6', {});
    for (const W of [W1, W2, W3]) seams(k, W);
    // glazed entrance hall under a pale cantilevered roof
    const HALL = [[580.4, 82.1], [613.6, 77.9], [616.1, 90.2], [612.0, 91.0], [602.2, 89.0], [580.2, 92.7]];
    k.prism(HALL, 0, 7.6, { wall: '#9aa0a2', glass: '#6c8f9b', refl: .5, bay: 3.8, floor: 3.8, win: [.88, .82], recess: .15, bars: [2, 1] }, false);
    piers(k, HALL, 0, 7.6, 3.8, { w: .16, out: .2, colour: '#e9ebea', finish: 0 });
    facets(k, [[576, 80.6, 8.6], [615.4, 75.7, 8.6], [618.3, 92.4, 8.6], [576, 95, 8.6]], '#dcddd9', { y0: 7.8 });
    // harbour-side restaurant and its white louvred canopy
    const EP = [[647.6, 59.5], [671.9, 67.5], [672.6, 70.8], [674.1, 77.7], [652.2, 82.5], [650.8, 75.3]];
    k.prism(EP, 0, 5.2, { wall: '#d5d6d1', glass: '#6c8f9b', refl: .45, bay: 3.6, floor: 5.2, win: [.9, .8], recess: .15, bars: [2, 0] }, false);
    const cp = [[644, 57, 9.4], [676, 66.5, 7.6], [678, 82, 7.6], [648, 86, 9.4]];
    facets(k, cp, '#e3e4e0', { y0: 8.9 });
    ribs(k, [676, 66.5], [678, 82], [644, 57], [648, 86], 7.6, 9.4, [0, 1, 0], { every: 1.7, w: .16, rows: [.2, .4, .6, .8], colour: '#f4f4f1' });
    ribs(k, [676, 66.5], [678, 82], [644, 57], [648, 86], 7.6, 9.4, [0, 1, 0], { every: 7.7, w: .3, rows: [], colour: '#9d7048' });
    if (lo < 2) { const er = tidy(EP); er.forEach((p, i) => { const q = er[(i + 1) % er.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / 3.7)); for (let j = 0; j < m; j++) k.cyl(p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m, .26, .26, 0, 8.4, '#f0f0ec', { seg: 8 }); }); }
    k.prism(AQ_E, 0, 4.4, { wall: '#bdb9ae', glass: '#4d6670', refl: .4, bay: 4, floor: 4.4, win: [.7, .6], recess: .2 }, '#77868c');
    railing(k, AQ_E, 4.4, {});
    // north-east glasshouse
    k.prism(AQ_NE, 0, 4.6, { wall: '#d5d6d1', glass: '#4d6670', refl: .45, bay: 3.6, floor: 4.6, win: [.85, .8], recess: .2 }, false);
    k.pitched(AQ_NE, 4.6, 8.4, '#dfe3e4', { hip: 0, eaves: .4, gable: '#9db0b8', gableFinish: 0, finish: 0 });
  },
});

// ---------- 2c. Simons IMAX Theatre (Cambridge Seven, 1998) ----------
// Photo: aq-harbor-2017 (south and east faces, matched), wharf-aerial-P1000075 (roof). Leaning champagne-bronze panel walls to the
// south and west, light silver panels to the east and north, a pale ribbed roof sloping up to the back with a curved skylight,
// a vertical glazed slot at the east corner and the blue IMAX sign.
const IMAX = [[535.6, 127.9], [530.6, 110.2], [530.7, 99.7], [556.5, 96.1], [568.7, 100.2], [570.2, 107.1], [567.7, 107.6], [569.5, 121.4], [552.6, 126.8], [552.1, 124.5]];
const imaxSign = (ctx, W, H) => {
  ctx.fillStyle = '#1f5fb4'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(H * .74)}px Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('IMAX', W / 2, H * .54);
};
harbour.push({
  name: 'Simons IMAX Theatre', home: 'civic', outline: [IMAX], height: 23, error: [.15, .8, 3],
  build(k) {
    const H = (z, x = 569) => 19.5 + .27 * (z - 112) + .13 * (569 - x), n = IMAX.length, lo = k.lod;
    const cx = IMAX.reduce((a, p) => a + p[0], 0) / n, cz = IMAX.reduce((a, p) => a + p[1], 0) / n;
    const CHAMP = '#bda985', SILVER = '#d0d4d6';
    const edge = i => { const p = IMAX[i], q = IMAX[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = (q[1] - p[1]) / L, nz = (p[0] - q[0]) / L; if (nx * ((p[0] + q[0]) / 2 - cx) + nz * ((p[1] + q[1]) / 2 - cz) < 0) { nx = -nx; nz = -nz; } const warm = (-.7 * nx + .7 * nz) > .25 || i === 4 || i === 5; return { p, q, L, nx, nz, warm, lean: i === 4 || i === 5 ? 1 : warm ? 3.2 : .5 }; };
    const E = IMAX.map((_, i) => edge(i));
    const top = IMAX.map((p, i) => { const e0 = E[(i - 1 + n) % n], e1 = E[i], l = (e0.lean + e1.lean) / 2, nx = e0.nx + e1.nx, nz = e0.nz + e1.nz, m = Math.hypot(nx, nz) || 1; return [p[0] - nx / m * l, p[1] - nz / m * l]; });
    E.forEach((e, i) => {
      const j = (i + 1) % n, a = IMAX[i], b = IMAX[j], ta = top[i], tb = top[j], ha = H(ta[1], ta[0]), hb = H(tb[1], tb[0]), col = e.warm ? CHAMP : SILVER, nrm = [e.nx * 15, e.lean, e.nz * 15];
      k.poly([[a[0], 0, a[1]], [b[0], 0, b[1]], [tb[0], hb, tb[1]], [ta[0], ha, ta[1]]], col, 0, nrm);
      if (lo > 0) return;
      const P = (f, g) => { const x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, tx = ta[0] + (tb[0] - ta[0]) * f, tz = ta[1] + (tb[1] - ta[1]) * f, h = ha + (hb - ha) * f; return [x + (tx - x) * g + e.nx * .05, h * g, z + (tz - z) * g + e.nz * .05]; };
      const cnt = Math.max(1, Math.round(e.L / 2.1)), dk = e.warm ? '#8e7d5a' : '#9aa1a5';
      for (let c = 1; c < cnt; c++) { const f = c / cnt, w = .035 / e.L; k.poly([P(f - w, 0), P(f + w, 0), P(f + w, 1), P(f - w, 1)], dk, 0, nrm); }
      for (const g of [.2, .4, .6, .8]) k.poly([P(0, g - .006), P(1, g - .006), P(1, g + .006), P(0, g + .006)], dk, 0, nrm);
    });
    // roof: one tilted plane, triangulated (the footprint has a notch)
    const T = k.T, tri = T.ShapeUtils.triangulateShape(top.map(p => new T.Vector2(p[0], p[1])), []);
    for (const t of tri) k.poly(t.map(i => [top[i][0], H(top[i][1], top[i][0]), top[i][1]]), '#d8dbdc', 0, [0, 1, .3]);
    if (lo < 2) {
      for (let x = 534; x <= 568; x += 2.4) k.poly([[x - .06, H(122, x) + .06, 122], [x + .06, H(122, x) + .06, 122], [x + .06, H(100, x) + .06, 100], [x - .06, H(100, x) + .06, 100]], '#a9afb2', 0, [0, 1, .3]);
      k.dome(552, 109, 2.6, H(109, 552) + .05, 1.6, '#a7c1cc', { rz: 11, rot: 0, seg: 14, rings: 4 });
      // glazed slot on the east face, and the blue sign above it
      const a = IMAX[5], b = IMAX[4], at = f => [a[0] + (b[0] - a[0]) * f + .15, a[1] + (b[1] - a[1]) * f];
      k.wall(at(.12), at(.88), 1.2, 10.5, { wall: '#9aa1a5', glass: '#4f7f9a', refl: .6, bay: 5, floor: 9, win: [.9, .95], recess: .12, bars: [1, 0], fit: false });
      k.sign(570.25, 17, 114, 9, 2.4, [1, .05], imaxSign, { glow: .3, px: 512 });
    }
  },
});

// ---------- 2d. Harbor Garage ----------
// Photos: wharf-aerial-P1000075 (right edge). Open-deck concrete car park, long horizontal slots.
const GAR = [[464.7, 202.5], [447.6, 120.8], [510.4, 108.4], [527.2, 190.2]];
harbour.push({
  name: 'Harbor Garage', home: 'civic', outline: [GAR], height: 31, error: [.15, .8, 3],
  build(k) {
    // pale concrete floor plates with dark open gaps between them (ht-2024, wharf-aerial)
    k.prism(inset(GAR, 1.6), 0, 29.6, { wall: '#6b675f', finish: 0, blank: true }, false);
    const FL = 3.3, PL = '#d6d1c4';
    for (let y = 0; y < 9; y++) k.prism(GAR, y * FL, y * FL + 1.6, { wall: PL, finish: SURF.CONCRETE, blank: true }, y === 8 ? { floor: '#a9a69d', wall: PL, height: .9, thick: .3 } : false);
    const o = obb(GAR), ang = Math.atan2(o.u[1], o.u[0]);
    if (k.lod < 2) GAR.forEach((p, i) => { const q = GAR[(i + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(2, Math.round(L / 6)); for (let j = 0; j <= m; j++) k.box(p[0] + (q[0] - p[0]) * j / m + (o.c[0] - p[0]) * .012, p[1] + (q[1] - p[1]) * j / m + (o.c[1] - p[1]) * .012, .7, .7, 0, 29.6, '#b9b4a7', { rot: ang }); });
    for (const [s, t] of [[-o.a + 4, -o.b + 4], [o.a - 4, o.b - 4]]) { const p = o.at(s, t); k.box(p[0], p[1], 7, 7, 29.6, 33.4, '#c3beb1', { rot: ang, finish: SURF.CONCRETE }); }
  },
});

// ---------- 3. Harbor Towers I and II (I. M. Pei & Partners, 1971) ----------
// Photos: ht-2024, ht-custom-2017, ht-ip-2017. Cream precast concrete, square punched windows, a stack of
// jutting balconies up the narrow face, open two-storey base, a stepped crown with plant.
const HT1 = [[533.4, 223.0], [539.6, 252.2], [531.6, 253.8], [532.0, 255.6], [516.4, 258.4], [514.6, 250.3], [512.6, 250.7], [506.9, 223.7], [513.7, 222.3], [513.3, 220.2], [529.0, 216.9], [530.4, 223.6]];
const HT2 = [[566.0, 177.5], [593.2, 171.8], [594.7, 178.9], [597.3, 178.4], [600.7, 194.8], [591.1, 196.8], [591.5, 198.9], [565.8, 204.3], [564.3, 197.1], [561.6, 197.7], [558.2, 181.3], [566.4, 179.6]];
function harborTower(ring) {
  return k => {
    const o = obb(ring), ang = Math.atan2(o.u[1], o.u[0]), H = 116.6, r = tidy(ring), lo = k.lod;
    const CREAM = '#ece2c9', TAN = '#e0d5bb';
    // pale warm cream stone, tall windows that almost fill thin bays (seven on the broad face), thin ribs that run past the roof edge,
    // blank north and south side walls and blank chamfers (ht-2024)
    const win = { wall: CREAM, finish: 0, glass: '#8aa4b5', refl: .35, bay: 2.45, floor: 3.04, win: [.92, .88], recess: .22 };
    const blank = { wall: CREAM, finish: 0, blank: true };
    const spec = (i, p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / L, nz = (p[0] - q[0]) / L, sg = Math.sign(nx * ((p[0] + q[0]) / 2 - o.c[0]) + nz * ((p[1] + q[1]) / 2 - o.c[1])) || 1; return L < 8.5 || Math.abs(nz * sg) > .85 ? blank : win; };
    // open base: glazed lobby set back behind columns under the overhanging tower
    k.prism(inset(r, 2.4), 0, 6.1, { wall: '#9a958a', finish: 0, glass: '#2f3b44', refl: .4, bay: 3.1, floor: 6.1, win: [.8, .8], recess: .2 }, false);
    if (lo < 2) r.forEach((p, i) => { const q = r[(i + 1) % r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / 6.1)); for (let j = 0; j < m; j++) k.cyl(p[0] + (q[0] - p[0]) * j / m + (o.c[0] - p[0]) * .03, p[1] + (q[1] - p[1]) * j / m + (o.c[1] - p[1]) * .03, .5, .5, 0, 6.1, TAN, { seg: 8 }); });
    k.prism(ring, 6.1, H, spec, { floor: '#86847d', wall: CREAM, height: 1.1, thick: .4 });
    k.sweep(r, 6.1, PROFILE.band, TAN);
    // ribs up the windowed walls only, carried 1.1 m above the roof edge
    const wr = []; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; if (spec(i, p, q) === win) wr.push([p, q]); });
    if (lo < 2) for (const [p, q] of wr) k.fins(p, q, 6.2, H + 1.1, { every: 2.45, w: .34, out: .3, colour: CREAM, finish: 0, ends: true });
    // the roof carries one plain, blank, recessed box
    k.prism(slab(o, -o.a * .5, o.a * .5, -o.b * .45, o.b * .45), H, H + 3.8, { wall: TAN, finish: 0, blank: true }, '#7c7a75');
    // balcony stacks only at the two ends of the broad (windowed) walls
    if (lo === 0) {
      const walls = wr.map(([p, q]) => ({ p, q, l: Math.hypot(q[0] - p[0], q[1] - p[1]) })).filter(w => w.l > 12).sort((a, b) => b.l - a.l).slice(0, 2);
      for (const w of walls) {
        const L = w.l, ux = (w.q[0] - w.p[0]) / L, uz = (w.q[1] - w.p[1]) / L, out = outward(r, w.p, w.q), rot = Math.atan2(uz, ux);
        for (const off of [1.6, L - 1.6]) for (let f = 2; f < 38; f++) {
          const y = 6.1 + f * 3.04, cx = w.p[0] + ux * off + out[0] * .85, cz = w.p[1] + uz * off + out[1] * .85;
          k.box(cx, cz, 2.3, 1.7, y - .2, y + .12, '#d8cdb3', { rot });
          k.box(cx + out[0] * .78, cz + out[1] * .78, 2.3, .05, y + .12, y + 1.05, '#8d979c', { rot });
        }
      }
    } else if (lo === 1) {
      for (const [p, q] of wr) k.fins(p, q, 6.2, H + 1, { every: 14, w: 1.6, out: .9, colour: CREAM, ends: true });
    }
  };
}
harbour.push({ name: 'Harbor Towers I', home: 'civic', outline: [HT1], height: 122, error: [.2, 1, 3.5], build: harborTower(HT1) });
harbour.push({ name: 'Harbor Towers II', home: 'civic', outline: [HT2], height: 122, error: [.2, 1, 3.5], build: harborTower(HT2) });

// ---------- 4a. Rowes Wharf (Skidmore, Owings and Merrill with Hugh Stubbins, 1987) ----------
// Photos: rw-skyline (east face, matched), rw-ground and rw-ferry2 (dome). Brown-red brick over a tan stone base, the tan stone gate
// block with the great arch facing the harbour (coffered soffit, flag, window row above), a low pale verdigris dome on a drum behind it,
// taller brick blocks beyond and hip-roofed fingers with white glass bows on their upper storeys only.
const RW = [[574.3, 448.3], [543.2, 441.6], [512.7, 434.3], [515.0, 421.5], [518.5, 395.9], [520.3, 373.4], [521.0, 357.2], [521.0, 341.1], [520.5, 324.9], [519.5, 308.8], [520.9, 306.5], [552.6, 298.2], [553.9, 315.9], [554.4, 331.2], [554.4, 351.3], [553.9, 364.3], [552.7, 380.4], [551.0, 396.5], [549.3, 409.2], [547.4, 420.5], [556.9, 422.7], [557.3, 420.5], [569.1, 423.0], [587.0, 426.2]];
const RW_E = [[563.5, 355.2], [563.4, 333.6], [623.7, 333.4], [623.7, 336.8], [625.8, 341.1], [626.0, 343.7], [625.9, 346.0], [625.4, 348.3], [623.8, 351.3], [623.8, 354.9]];
const RW_P = [[597.3, 391.5], [603.5, 394.7], [605.8, 401.7], [602.7, 407.6], [595.7, 409.8], [589.5, 406.6], [587.3, 399.8], [590.4, 393.8]];
const BRK = '#86584c', LIME = '#c1b496', PATINA = '#b3c4ba', SLATE = '#575c60';
const brickSpec = { wall: BRK, finish: SURF.BRICK, glass: '#66808b', refl: .34, bay: 3.4, floor: 3.5, win: [.62, .62], recess: .3, bars: [2, 1] };
const baseSpec = { wall: LIME, finish: SURF.GRANITE, glass: '#34454d', refl: .35, bay: 3.4, floor: 5.2, win: [.6, .8], recess: .4 };
const bowSpec = { wall: '#ecebe5', glass: '#7ea6b4', refl: .5, bay: 2.1, floor: 3.4, win: [.9, .84], recess: .1, bars: [1, 1], fit: false };
const flagFace = (ctx, W, H) => {
  for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 ? '#f3f1ea' : '#b3202a'; ctx.fillRect(0, i * H / 13, W, H / 13 + 1); }
  ctx.fillStyle = '#2b3a78'; ctx.fillRect(0, 0, W * .42, H * 7 / 13);
};
// Hipped slate roof with small dormers (lod 0 only).
function slateRoof(k, ring, y0, y1, { eaves = .6, dormers = 6.4 } = {}) {
  k.pitched(ring, y0, y1, SLATE, { hip: .7, eaves });
  if (k.lod > 0) return;
  const o = obb(ring), n = Math.max(1, Math.round(o.a * 2 / dormers));
  for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const p = o.at(-o.a + (i + .5) * 2 * o.a / n, e * (o.b - 1.8)); k.box(p[0], p[1], 1.5, 1.2, y0 + .3, y0 + 2.5, '#d9d6cd', { rot: Math.atan2(o.u[1], o.u[0]) }); }
}
// A brick finger building: tan stone base, brick, hipped slate, and a white glass bow on the upper storeys at the harbour end.
function finger(k, body, bowAt, bowR, { top = 21, bowFrom = 10.2 } = {}) {
  k.prism(body, 0, 5.4, baseSpec, false);
  k.sweep(tidy(body), 5.4, PROFILE.cornice, '#cfc3a8');
  k.prism(body, 5.4, top, { ...brickSpec, floor: 3.9 }, false);
  k.sweep(tidy(body), top, PROFILE.grand, '#cfc3a8');
  slateRoof(k, body, top + .2, top + 4.6);
  if (bowAt) {
    k.prism(circle(bowAt[0], bowAt[1], bowR, 18), 0, bowFrom, { ...brickSpec, floor: 5.1, win: [.5, .55] }, false);
    k.prism(circle(bowAt[0], bowAt[1], bowR - 1.5, 18), bowFrom, top, bowSpec, { floor: '#e9e8e2', wall: '#ecebe5', height: .5, thick: .25 });
    k.cap(circle(bowAt[0], bowAt[1], bowR, 18), bowFrom, '#7a746b');
  }
}
harbour.push({
  name: 'Rowes Wharf', home: 'civic', outline: [RW], height: 58, error: [.15, .8, 3],
  build(k) {
    const c = [536.5, 373], u = [-.042, .999], v = [.999, .042], at = (s, t) => [c[0] + u[0] * s + v[0] * t, c[1] + u[1] * s + v[1] * t];
    const slb = (s0, s1, t0, t1) => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)], W = 16.8, lo = k.lod;
    const sOf = p => (p[0] - c[0]) * u[0] + (p[1] - c[1]) * u[1];
    // tan stone base round the whole footprint
    k.prism(RW, 0, 6.4, baseSpec, false);
    k.sweep(tidy(RW), 6.4, PROFILE.cornice, '#cfc3a8');
    // brick wings and the two taller blocks
    for (const [s0, s1, h] of [[-75, -41, 51.4], [-41, -19, 31.4], [7, 28, 31.4], [28, 66, 51.4]]) {
      const ring = slb(s0, s1, -W + .3, W - .3);
      k.prism(ring, 6.4, h, brickSpec, false);
      k.sweep(tidy(ring), h, PROFILE.cornice, '#cfc3a8');
      k.roof(inset(tidy(ring), .8), h, { floor: '#6a6963', wall: '#cfc3a8', height: .9, thick: .5 });
    }
    // the gate block: tan stone, a little proud of the brick, windows above the arch
    const ge = W + 2.5, gw = -W + .3, GH = 31, sa = -14, sb = 0, sc = -7, r = 7, spring = 10.5, crown = spring + r;
    const piersSpec = (i, p, q) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return Math.abs(sOf(m) - sc) < 9.5 && Math.abs(sOf(p) - sOf(q)) < .5 ? { wall: '#b3a588', finish: SURF.ASHLAR, blank: true } : { wall: LIME, finish: SURF.ASHLAR, glass: '#35484f', refl: .35, bay: 3.2, floor: 5.2, win: [.5, .72], recess: .5 }; };
    for (const [s0, s1] of [[-19, sa], [sb, 7]]) { const ring = slb(s0, s1, gw, ge); k.prism(ring, 0, GH, piersSpec, false); k.cap(ring, GH, '#7a7770'); }
    const slabTop = slb(sa, sb, gw, ge); k.cap(slabTop, GH, '#7a7770'); k.cap(slabTop, crown + 0.01, '#8b8174', 0, true);
    k.sweep(tidy(slb(-19, 7, gw, ge)), GH, PROFILE.grand, '#cfc3a8');
    k.sweep(tidy(slb(-19, 7, gw, ge)), 6.4, PROFILE.cornice, '#cfc3a8');
    const N = lo > 1 ? 6 : 14;
    for (const [t, sg] of [[ge, 1], [gw, -1]]) {
      const n3 = [v[0] * sg, 0, v[1] * sg];
      for (let j = 0; j < N; j++) {
        const sA = sa + (sb - sa) * j / N, sB = sa + (sb - sa) * (j + 1) / N, yy = m => spring + Math.sqrt(Math.max(0, r * r - m * m)), p0 = at(sA, t), p1 = at(sB, t);
        k.poly([[p0[0], yy(sA - sc), p0[1]], [p1[0], yy(sB - sc), p1[1]], [p1[0], GH, p1[1]], [p0[0], GH, p0[1]]], LIME, SURF.ASHLAR, n3);
      }
      if (lo < 2) {
        // archivolt ring and the window row above the arch
        const M = 14, R2 = r + 1.5, q = (a, rad) => { const p = at(sc + Math.cos(a) * rad, t + sg * .25); return [p[0], spring + Math.sin(a) * rad, p[1]]; };
        for (let j = 0; j < M; j++) { const a0 = Math.PI * j / M, a1 = Math.PI * (j + 1) / M; k.poly([q(a0, r), q(a1, r), q(a1, R2), q(a0, R2)], '#b4a688', SURF.ASHLAR, n3); }
        const A = at(7, t + sg * .08), B = at(-19, t + sg * .08);
        k.wall(sg > 0 ? A : B, sg > 0 ? B : A, 21, 29, { wall: LIME, finish: SURF.ASHLAR, glass: '#34484f', refl: .35, bay: 3.2, floor: 8, win: [.52, .86], recess: .45 });
      }
    }
    // coffered soffit: checkered panels round the barrel
    if (lo < 2) {
      const M = 12, L = ge - gw, K = 8, sd = (a, rad) => [Math.cos(a) * rad, Math.sin(a) * rad];
      for (let j = 0; j < M; j++) for (let i = 0; i < K; i++) {
        const a0 = Math.PI * j / M, a1 = Math.PI * (j + 1) / M, t0 = gw + L * i / K, t1 = gw + L * (i + 1) / K, P = (a, t) => { const p = at(sc + Math.cos(a) * (r - .1), t); return [p[0], spring + Math.sin(a) * (r - .1), p[1]]; };
        const am = (a0 + a1) / 2;
        k.poly([P(a0, t0), P(a1, t0), P(a1, t1), P(a0, t1)], (i + j) % 2 ? '#a99b7d' : '#8f8166', SURF.ASHLAR, [-Math.cos(am) * u[0], -Math.sin(am), -Math.cos(am) * u[1]]);
      }
      const fp = at(sc, ge - 2.2);
      k.sign(fp[0], spring - 1.2, fp[1], 4.6, 8, [v[0], v[1]], flagFace, { glow: .1, px: 128 });
    }
    // rotunda: tan drum with a window band, then the low pale verdigris dome, cupola and spire
    const dc = at(-7, -3);
    k.prism(circle(dc[0], dc[1], 14.2, 28), GH - 2, GH + 3.6, { wall: LIME, finish: SURF.ASHLAR, glass: '#35484f', refl: .35, bay: 3.4, floor: 5.6, win: [.5, .72], recess: .4, fit: false }, false);
    k.dome(dc[0], dc[1], 14.4, GH + 3.6, 6.8, PATINA, { seg: 32, rings: 9, finish: SURF.COPPER });
    k.cyl(dc[0], dc[1], 2.2, 2.2, GH + 10.2, GH + 12.8, '#d5ceb8', { seg: 10 });
    k.dome(dc[0], dc[1], 2.5, GH + 12.8, 2.4, PATINA, { seg: 10, rings: 3, finish: SURF.COPPER });
    k.cyl(dc[0], dc[1], .1, .1, GH + 15, GH + 19, '#8b9a92', { seg: 5, cap: false });
    // south finger over the water: brick, slate, glass bow
    finger(k, [[557.3, 420.5], [569.1, 423.0], [564.2, 446.1], [552.4, 443.6]], [571.8, 437], 6.4, { top: 23, bowFrom: 11.5 });
  },
});

// ---------- 4b. Rowes Wharf: the seaward finger (hipped slate roof, glass bow at the harbour end) ----------
harbour.push({
  name: 'India Wharf', home: 'civic', outline: [RW_E], height: 27, error: [.15, .8, 3],
  build(k) { finger(k, [[563.4, 333.5], [609.1, 333.5], [609.1, 355.1], [563.5, 355.2]], [613.4, 344.2], 8.4, { top: 22, bowFrom: 11.5 }); },
});

// ---------- 4c. Rowes Wharf ferry pavilion ----------
harbour.push({
  name: 'Rowes Wharf pavilion', home: 'civic', outline: [RW_P], height: 15, error: [.15, .8, 3],
  build(k) {
    k.prism(RW_P, 0, 5.4, { wall: '#4f6258', glass: '#8aa0a5', refl: .35, bay: 2.8, floor: 5.4, win: [.75, .8], recess: .15, bars: [2, 2] }, false);
    k.sweep(tidy(RW_P), 5.4, PROFILE.cornice, '#b9ae99');
    k.dome(596.2, 400.8, 8.3, 5.8, 6, PATINA, { seg: 16, rings: 6, finish: SURF.COPPER });
    k.cyl(596.2, 400.8, 1.2, 1.2, 11.5, 13.5, '#d7d1c3', { seg: 8 });
    k.dome(596.2, 400.8, 1.5, 13.5, 1.4, PATINA, { seg: 8, rings: 3, finish: SURF.COPPER });
  },
});

// ---------- 5. Custom House Tower (Peabody & Stearns, 1915) on the Greek Revival Custom House (Ammi B. Young, 1847) ----------
// Photos: ht-custom-2017 (east face), ht-2024, rw-skyline. Granite; a Doric temple front north and south; the tower rises from the
// middle in a shaft, a colonnade, a clock stage with a clock on each face, a copper cornice and a steep stone pyramid.
const CHT = [[263.5, 109.6], [260.6, 98.6], [259.5, 98.8], [254.5, 79.6], [255.5, 79.3], [252.5, 68.0], [276.6, 61.7], [279.6, 73.1], [280.6, 72.8], [285.7, 92.0], [284.6, 92.3], [287.5, 103.3]];
const CHT_T = [[280.6, 72.8], [254.5, 79.6], [259.5, 98.8], [285.7, 92.0]];
const clockFace = (ctx, W, H) => {
  const c = W / 2, r = c - 6;
  ctx.fillStyle = '#e9e4d4'; ctx.beginPath(); ctx.arc(c, c, r, 0, 7); ctx.fill();
  ctx.lineWidth = W * .05; ctx.strokeStyle = '#3d3a33'; ctx.stroke();
  ctx.lineWidth = W * .012; ctx.strokeStyle = '#2b2924';
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; ctx.beginPath(); ctx.moveTo(c + Math.sin(a) * r * .82, c - Math.cos(a) * r * .82); ctx.lineTo(c + Math.sin(a) * r * .94, c - Math.cos(a) * r * .94); ctx.stroke(); }
  ctx.fillStyle = '#2b2924'; ctx.font = `bold ${Math.round(W * .13)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.2832; ctx.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i - 1], c + Math.sin(a) * r * .68, c - Math.cos(a) * r * .68); }
  ctx.lineWidth = W * .028; ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c - r * .42, c - r * .3); ctx.stroke();
  ctx.lineWidth = W * .02; ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + r * .2, c - r * .66); ctx.stroke();
};
harbour.push({
  name: 'Custom House Tower', home: 'civic', outline: [CHT], height: 156, error: [.2, 1, 3.5],
  build(k) {
    const o = obb(CHT_T), ang = Math.atan2(o.u[1], o.u[0]), a = o.a, b = o.b, G = '#cbc9c2', GR = { wall: G, finish: SURF.GRANITE, glass: '#38424a', refl: .25 };
    const tier = (da, db, y0, y1, spec, roof = false) => k.prism(slab(o, -(a - da), a - da, -(b - db), b - db), y0, y1, spec, roof);
    // the Greek Revival house: central block, north and south temple fronts
    tier(0, 0, 0, 26, { ...GR, bay: 3.6, floor: 4.3, win: [.36, .6], recess: .45 }, '#8d8f8b');
    k.sweep(tidy(slab(o, -a, a, -b, b)), 26, PROFILE.cornice, '#b9b7ae');
    for (const [ring, front] of [[[[252.5, 68.0], [276.6, 61.7], [279.6, 73.1], [255.5, 79.3]], [[252.5, 68.0], [276.6, 61.7]]], [[[284.6, 92.3], [260.6, 98.6], [263.5, 109.6], [287.5, 103.3]], [[263.5, 109.6], [287.5, 103.3]]]]) {
      k.prism(ring, 0, 12, { ...GR, bay: 3.8, floor: 4.0, win: [.3, .55], recess: .5 }, false);
      k.pitched(ring, 12, 18.6, '#7a7d7b', { hip: 0, eaves: .5, gable: G, gableFinish: SURF.ASHLAR, finish: SURF.NONE });
      if (k.lod < 2) {   // Doric columns across the front
        const [p, q] = front, L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, nx = uz, nz = -ux;
        const cx = (p[0] + q[0]) / 2 - ring.reduce((s, r) => s + r[0], 0) / 4, cz = (p[1] + q[1]) / 2 - ring.reduce((s, r) => s + r[1], 0) / 4, sg = Math.sign(nx * cx + nz * cz);
        for (let i = 0; i < 6; i++) { const t = (i + .5) / 6 * L; k.cyl(p[0] + ux * t + sg * nx * 1.6, p[1] + uz * t + sg * nz * 1.6, .85, .72, 0, 11.4, '#b4b2aa', { seg: 10 }); }
      }
    }
    // tower (ht-2024): a plain shaft at the full tower width with small paired windows in clear columns, a tall colonnade of the same width,
    // a heavy cornice with eagles at the corners, the narrower clock stage with a small dial in a stone surround, a green balustrade and a
    // pale stone pyramid with rows of small dormers
    const sq = h => slab(o, -h, h, -h, h), PALE = '#d6d4cd';
    const SH = slab(o, -(a - 1.2), a - 1.2, -(b - 1.4), b - 1.4), SH2 = slab(o, -(a - 1.5), a - 1.5, -(b - 1.7), b - 1.7);
    k.prism(SH, 26, 73, { ...GR, bay: 3.3, floor: 3.6, win: [.5, .62], recess: .4, bars: [1, 1] }, false);
    piers(k, SH, 26, 73, 3.3, { w: .5, out: .22, colour: PALE, finish: SURF.GRANITE });
    k.sweep(tidy(SH), 73, PROFILE.band, PALE);
    k.prism(SH2, 73, 90, { ...GR, glass: '#2f4a44', refl: .2, bay: 3.6, floor: 17, win: [.6, .86], recess: .9, bars: [1, 0] }, false);
    piers(k, SH2, 73, 90, 3.6, { w: 1.1, out: .75, colour: PALE, finish: SURF.GRANITE });
    k.sweep(tidy(slab(o, -(a - .6), a - .6, -(b - .8), b - .8)), 90, PROFILE.grand, PALE);
    k.prism(sq(8.0), 91.2, 97, { wall: PALE, finish: SURF.GRANITE, glass: '#2d343a', refl: .2, bay: 3, floor: 6, win: [.3, .4], recess: .4 }, false);
    k.sweep(tidy(sq(8.0)), 97, PROFILE.cornice, PALE);
    if (k.lod < 2) for (const [e, f] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const pp = o.at(e * 7.4, f * 7.4); k.box(pp[0], pp[1], 1.7, 1.7, 97, 98.4, '#c3c1b8', { rot: ang }); k.box(pp[0], pp[1], 1.3, 1.3, 98.4, 101.2, '#b9b6ac', { rot: ang }); }
    k.prism(sq(6.2), 97, 122, { wall: G, finish: SURF.GRANITE, glass: '#2d343a', refl: .2, bay: 2.7, floor: 25, win: [.34, .16], recess: .4, bars: [1, 0] }, false);
    k.sweep(tidy(sq(6.2)), 122, PROFILE.grand, '#7aa396');
    if (k.lod < 2) railing(k, sq(6.5), 123.2, { h: 1.1, every: 1.2, colour: '#7fa595' });
    k.prism(sq(5.8), 122.6, 128.6, { wall: G, finish: SURF.GRANITE, glass: '#2d343a', refl: .2, bay: 2.5, floor: 6, win: [.34, .5], recess: .4 }, false);
    k.sweep(tidy(sq(5.8)), 128.6, PROFILE.cornice, PALE);
    k.pyramid(sq(5.9), 128.9, 150, '#d4d2ca', 0, o.c);
    k.cyl(o.c[0], o.c[1], .5, .1, 150, 155.4, '#8a8a84', { seg: 6, cap: false });
    if (k.lod < 2) for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {   // rows of small dormers up each pyramid face
      const rad = y => 5.9 * (150 - y) / 21.1, side = (c, y, w) => { const lat = c, pp = o.at(e * (rad(y) - .15) + (f ? lat : 0), f * (rad(y) - .15) + (e ? lat : 0)); k.box(pp[0], pp[1], f ? w : 1.3, f ? 1.3 : w, y - .8, y + .9, '#c4c2b8', { rot: ang }); };
      for (const [y, w] of [[131.6, 1.5], [135, 1.3], [138.2, 1.1], [141.2, .9]]) side(0, y, w);
      for (const y of [133.3, 136.8]) { side(-1.6 * (150 - y) / 21.1 * 1.3, y, .8); side(1.6 * (150 - y) / 21.1 * 1.3, y, .8); }
    }
    // Close the ledges between the shaft, the clock pavilion and the pyramid.
    k.cap(slab(o,-a+.6,a-.6,-b+.8,b-.8),90.18,'#858884');
    k.prism(sq(8.05),90,91.25,PALE,false);
    k.cap(sq(8),97,'#8e958e');
    k.cap(sq(6.2),122,'#70978a');
    k.prism(sq(5.9),128.55,128.91,PALE,false);
    // Recessed clock faces with projecting hoods and sill courses.
    if (k.lod < 2) for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const p = o.at(e * 6.45, f * 6.45), q = o.at(e * 6.2, f * 6.2), n = [o.u[0] * e + o.v[0] * f, o.u[1] * e + o.v[1] * f];
      k.box(q[0], q[1], f ? 5.4 : .5, f ? .5 : 5.4, 110.3, 115.7, '#dedcd5', { rot: ang });
      for(const h of [110.1,115.9])k.box(q[0],q[1],f?6.2:1,f?1:6.2,h-.24,h+.24,PALE,{rot:ang});
      k.sign(p[0]+n[0]*.065,113,p[1]+n[1]*.065,4.85,4.85,n,clockFace,{glow:.12,px:256});
    }
  },
});

// North and South Market flank the granite rotunda. Keep the alleys open
// and use the actual irregular ends where the arcades meet the plaza.
for(const [name,ring,wall] of [
  ['North Market',[[92,-61.3],[81.4,-62.6],[79.8,-75.6],[90,-79.1],[195.9,-92.1],[244.8,-96.6],[247,-80.9]],'#9a5745'],
  ['South Market',[[100,23],[93,24],[90.8,7.4],[98,3.6],[254.9,-16.2],[257.4,3.3]],'#8c5343']
]){
  harbour.push({name,home:'civic',outline:[ring],height:17.8,build(k){
    const o=obb(ring),rot=Math.atan2(o.u[1],o.u[0]);
    k.prism(ring,0,4.4,{wall:'#c7b7a2',bay:3.8,floor:4.4,glass:'#223232',win:[.78,.8]},false);
    k.prism(ring,4.4,13.3,{wall,finish:SURF.BRICK,bay:3.2,floor:3,glass:'#364452',win:[.46,.64],bars:[1,2]},false);
    k.sweep(ring,13.3,PROFILE.cornice,'#b8ac9c');
    k.pitched(ring,13.4,17.3,'#696970',{hip:.55,gable:wall});
    if(k.lod===2)return;
    k.sweep(ring,4.4,PROFILE.band,'#d0beaa');
    for(let i=-7;i<=7;i++){
      const u=i*10;
      for(const s of [-1,1]){
        const r=rect(...o.at(u,s*5.3),2,2.8,rot);
        k.prism(r,14,16.1,{wall:'#bab6ad',glass:'#293944',bay:2,floor:2,win:[.64,.67]},false);
        k.pitched(r,16.1,16.9,'#43474d',{eaves:.1,gable:'#ccc5b8'});
      }
      if(i%3===0)k.box(...o.at(u,1.2),1.6,1.1,16,18.4,wall,{rot,finish:SURF.BRICK});
    }
  }});
}

// ---------- 6a. International Place: the pink granite cylinder and its crown ----------
// Photos: ht-ip-2017, ht-2024, rw-skyline. Round shaft of small arched windows, a crenellated rim, a metal pyramid.
const IP2 = [[425.8, 375.7], [427.7, 380.4], [428.5, 385.5], [428.3, 390.5], [427.3, 394.6], [425.6, 398.5], [422.1, 403.3], [419.0, 406.1], [415.4, 408.4], [410.7, 410.2], [405.7, 411.0], [400.7, 410.8], [396.5, 409.8], [391.2, 407.3], [387.2, 404.2], [386.0, 403.0], [383.5, 399.6], [381.9, 396.6], [381.0, 394.2], [380.1, 390.1], [388.2, 386.0], [382.7, 375.5], [384.5, 372.7], [387.5, 369.3], [391.6, 366.2], [393.8, 365.0], [397.0, 363.8], [401.9, 362.8], [405.3, 362.7], [410.0, 363.4], [411.4, 361.5], [427.2, 373.9]];
harbour.push({
  name: 'International Place (Two)', home: 'civic', outline: [IP2], height: 172, error: [.2, 1, 3.5],
  build(k) {
    const PINK = '#9d847c', cx = 404, cz = 387, lo = k.lod;
    // pink granite shaft: a pale grid of wide glass in small piers
    const spec = { wall: PINK, finish: SURF.GRANITE, glass: '#7c8d99', refl: .4, bay: 2.7, floor: 3.9, win: [.72, .58], recess: .4, fit: false };
    k.prism(IP2, 0, 138, spec, false);
    piers(k, IP2, 0, 138, 2.7, { w: .4, out: .22, colour: '#a58c84', finish: SURF.GRANITE });
    k.sweep(tidy(IP2), 138, PROFILE.grand, '#b49c93');
    // the crown: a narrower drum of tall vertical glazing, a crenellated rim, a steep metal cone
    const crown = circle(cx, cz, 14.6, 28);
    k.prism(crown, 138, 152, { wall: '#9c8780', finish: SURF.GRANITE, glass: '#6f8794', refl: .5, bay: 1.9, floor: 14, win: [.56, .9], recess: .25, fit: false }, false);
    k.sweep(tidy(crown), 152, PROFILE.cornice, '#b49c93');
    if (lo < 2) for (let i = 0; i < 24; i++) { const an = i / 24 * 6.2832; k.box(cx + Math.cos(an) * 14.7, cz + Math.sin(an) * 14.7, 2.1, 1.3, 152.4, 154.2, '#9a8179', { rot: an + 1.5708 }); }
    k.cap(crown, 152.4, '#8d8780');
    k.pyramid(circle(cx, cz, 14.2, 28), 152.4, 172, '#a9b2b6', 0, [cx, cz]);
    k.cyl(cx, cz, .3, .1, 172, 176, '#9ea6aa', { seg: 5, cap: false });
  },
});

// ---------- 6b. International Place: the glass cylinder ----------
const IP1 = [[395.2, 430.6], [392.3, 440.7], [411.0, 446.1], [412.3, 451.9], [412.3, 457.6], [411.1, 463.1], [408.5, 468.3], [404.4, 473.3], [400.3, 476.4], [395.3, 478.8], [389.5, 480.1], [383.9, 480.1], [377.1, 478.4], [375.5, 480.0], [360.8, 465.2], [362.6, 463.5], [361.5, 460.3], [361.2, 457.6], [361.2, 451.8], [362.5, 446.2], [364.9, 441.2], [368.5, 436.6], [372.9, 433.2], [378.2, 430.6], [383.7, 429.3], [389.6, 429.3]];
const IP_W = [[399.4, 416.3], [392.3, 440.7], [417.8, 448.0], [424.9, 423.5]];
harbour.push({
  name: 'International Place (One)', home: 'civic', outline: [IP1], height: 186, error: [.2, 1, 3.5],
  build(k) {
    const glass = { wall: '#5a6c76', glass: '#4a6a80', refl: .7, bay: 3.3, floor: 3.98, win: [.86, .76], recess: .12, fit: false };
    k.prism(IP1, 0, 172, glass, false);
    k.sweep(tidy(IP1), 172, PROFILE.band, '#5a6a73');
    k.prism(inset(IP1, 3.2), 172, 183, { ...glass, win: [.8, .7] }, { floor: '#6a6f72', wall: '#55636b', height: 1.2, thick: .5 });
  },
});
harbour.push({
  name: 'International Place wing', home: 'civic', outline: [IP_W], height: 93, error: [.15, .8, 3],
  build(k) {
    k.prism(IP_W, 0, 91.7, { wall: '#9f8a82', finish: SURF.CONCRETE, glass: '#3a4047', refl: .3, bay: 3, floor: 3.4, win: [.4, .55], recess: .5 }, { floor: '#6a6963', wall: '#9f8a82', height: 1, thick: .4 });
  },
});

// ---------- 6c. Federal Reserve Bank of Boston (Hugh Stubbins, 1976) ----------
// Photos: fed-2017 (the two broad faces and the void), fed-2. Two solid stone-clad end piers the full height, between them a glass
// block hung from the top on washboard aluminium floors, a high open void under it, a stone podium round the foot.
const FED = [[235.3, 814.2], [224.3, 808.1], [219.5, 816.7], [217.1, 815.4], [216.1, 817.2], [217.1, 817.8], [212.4, 826.2], [186.7, 812.0], [191.4, 803.6], [192.7, 804.3], [193.7, 802.5], [191.1, 801.1], [196.0, 792.4], [194.5, 791.6], [202.0, 778.1], [203.5, 778.9], [212.5, 762.8], [215.1, 764.2], [216.1, 762.5], [214.6, 761.7], [219.5, 752.9], [245.4, 767.2], [240.5, 776.0], [239.4, 775.4], [238.5, 777.1], [240.9, 778.4], [231.9, 794.6], [242.2, 800.3], [262.1, 762.8], [243.7, 739.1], [260.5, 708.7], [285.6, 742.0], [287.2, 738.5], [335.6, 802.8], [307.4, 854.8], [297.8, 849.6], [295.8, 853.5], [232.4, 819.6]];
const fedHero = (home, dx, dz, claimRings) => harbour.push({
  name: 'Federal Reserve Bank' + (home === 'civic' ? '' : ' (' + home + ')'), home, outline: [FED.map(p => [p[0] + dx, p[1] + dz]), ...claimRings],  height: 190, error: [.2, 1, 3.5],
  build(k) {
    const C = [300.2 + dx, 781 + dz], d = [.634, .773], nn = [-.773, .634], at = (s, t) => [C[0] + d[0] * s + nn[0] * t, C[1] + d[1] * s + nn[1] * t];
    const R = (s0, s1, t0, t1) => [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)], T = 13.5, lo = k.lod, STONE = '#a2a099', top = 187;
    k.prism(FED.map(p => [p[0] + dx, p[1] + dz]), 0, 15, { wall: '#9d9b94', finish: SURF.GRANITE, glass: '#2d3a41', refl: .35, bay: 6, floor: 7.5, win: [.5, .5], recess: .5 }, { floor: '#6d6c68', wall: '#9d9b94', height: 1, thick: .5 });
    // solid stone end piers
    for (const [a, b] of [[-26, -17], [17, 26]]) k.prism(R(a, b, -T, T), 0, top, STONE, '#85847d');
    // stone bridge over the void and a stone cap under the roof
    k.prism(R(-17, 17, -T, T), 56, 62, STONE, false);
    k.cap(R(-17, 17, -T, T), 56, '#6e6d68', 0, true);
    k.prism(R(-17, 17, -T, T), 172, top - 4, STONE, '#85847d');
    // the hung glass block with washboard floors
    const g = { wall: '#9ca3a5', glass: '#6c8c95', refl: .45, bay: 2.4, floor: 3.9, win: [.94, .6], recess: .2 };
    k.wall(at(-17, T), at(17, T), 62, 172, g); k.wall(at(17, -T), at(-17, -T), 62, 172, g);
    for (const e of [-1, 1]) k.poly([at(e * 17, -T), at(e * 17, T), at(e * 17, T), at(e * 17, -T)].map((p, i) => [p[0], i < 2 ? 62 : 172, p[1]]), '#7c8486', 0, [d[0] * e, 0, d[1] * e]);
    if (lo < 2) for (let y = 62; y < 172; y += 3.9) for (const sg of [1, -1]) {
      const a = at(-17, sg * T), b = at(17, sg * T), n = [nn[0] * sg, nn[1] * sg], o2 = .9;
      k.poly([[a[0] + n[0] * o2, y + .1, a[1] + n[1] * o2], [b[0] + n[0] * o2, y + .1, b[1] + n[1] * o2], [b[0], y + 1.6, b[1]], [a[0], y + 1.6, a[1]]], '#a9afb1', 0, [n[0] * 1.5, .9, n[1] * 1.5], true);
    }
  },
});
fedHero('civic', 0, 0, [[[197, 759], [238, 759], [238, 820], [197, 820]]]);

// ---------- 6d. Granite wharf warehouses: Commercial, Lewis and Union Wharf (no photo of any side: plain, consistent granite) ----------
const CWA = [[634.2, -216.2], [498.8, -270.1], [498.7, -288.9], [641.0, -233.3]];
const CWB = [[604.3, -353.3], [495.7, -385.9], [494.4, -408.1], [610.4, -373.3]];
const CWC = [[581.7, -433.9], [558.0, -437.1], [559.4, -447.2], [493.7, -456.1], [494.6, -463.1], [491.9, -463.4], [493.4, -474.2], [585.5, -461.6]];
const CWD = [[571.3, -618.9], [548.0, -619.2], [484.5, -620.9], [484.9, -645.1], [571.7, -644.6]];
function warehouse(name, ring, h, pitch) {
  harbour.push({
    name, home: 'civic', outline: [ring], height: h + 5, error: [.15, .8, 3],
    build(k) {
      const G = '#8d8a82', fl = 3.6;
      k.prism(ring, 0, h, { wall: G, finish: SURF.ASHLAR, glass: '#2f393f', refl: .25, bay: 3.6, floor: fl, win: [.42, .6], recess: .45 }, false);
      k.sweep(tidy(ring), h, PROFILE.cornice, '#a29f96');
      if (pitch) { k.pitched(ring, h + .2, h + pitch, '#555b5e', { hip: 0, eaves: .4, gable: G, gableFinish: SURF.ASHLAR }); if (k.lod === 0) { const o = obb(ring), n = Math.max(1, Math.round(o.a * 2 / 8)); for (let i = 0; i < n; i++) for (const e of [-1, 1]) { const p = o.at(-o.a + (i + .5) * 2 * o.a / n, e * o.b * .5); k.box(p[0], p[1], 1.5, 1.3, h + .6, h + 2.8, '#a29f96', { rot: Math.atan2(o.u[1], o.u[0]) }); } } }
      else k.roof(tidy(ring), h, { floor: '#6e6c66', wall: '#a29f96', height: .9, thick: .4 });
    },
  });
}
warehouse('Commercial Wharf building', CWA, 14, 4);
warehouse('Lewis Wharf building', CWB, 18, 4.5);
warehouse('Wharf building (Union)', CWC, 20, 0);
warehouse('Wharf building (north)', CWD, 10, 3);
