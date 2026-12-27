import { SURF, beam, rng } from './kit.js';
import { Glasshouse, rgb } from './glasshouse.js';

// The Exchange at 100 Federal Street (Perkins+Will with McNamara Salvia, 2017-18): a folded glass prism on a white steel frame that fills
// the triangle between the tower and Congress Street and leans out toward Post Office Square; a grey metal wedge with black louvres closes
// its Matthews Street end. Inside is a public hall with kiosks, tables and planting.
// Sources: the City of Boston 3D model (tile BOS_I_4, BOS-IUZB4-TEFA1-ZYNOM) for the corners in plan and the roof heights, lowered by the
// 1.5 to 2.7 m its datum lies under the pavement here; the 2025 MassGIS overhead photo for the roof edges; the architects' published
// photographs (looked at only, not kept) for the folds, the mullions and the inside. The lean of the glass was solved from two of them.
const T = [106.36, 493.34], T2 = [97.52, 497.95], W = [108.5, 535], V = [120, 532.5], A = [138.74, 543.41];       // the glass roof
const roofY = (x, z) => 17 + (x - T[0]) * .00402 - (z - T[1]) * .1224;                                              // one tilted plane
const up = (p, d = 0) => [p[0], roofY(...p) + d, p[1]], on = (p, y = 0) => [p[0], y, p[1]];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const LEN = Math.hypot(A[0] - T[0], A[1] - T[1]), D = [(A[0] - T[0]) / LEN, (A[1] - T[1]) / LEN], N = [D[1], -D[0]];   // along Congress Street, and out to it
const edge = (t, o = 0) => [T[0] + D[0] * t + N[0] * o, T[1] + D[1] * t + N[1] * o];
const TC = 41.2, C = edge(TC), CB = edge(40.4, 1.45), B0 = edge(11.5, 1.75), B1 = [100.15, 506.8];                   // glass corner at the entrance; the base line
const M = mix(V, A, .267);                                                                                       // where the entrance meets the metal wall
const G0 = [141.8, 548], E = [129.1, 553.3], K = [113.4, 554.1], F = [112, 548], LINK = 9.5;
const tower = (z, d) => [95.4 + .1313 * (z - 480.4) - d, z];                                                        // the tower's east face, d in from its ring

const white = '#e9ece9', black = '#1c1f21', metal = '#a6a8a8', dark = '#26282a', granite = '#33322f';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Parallel lines `every` metres apart across a flat convex polygon, running along dir: [[from, to], ...]
function rule(P, dir, every, first = every) {
  const n = unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))), f = unit(sub(dir, n.map(v => v * dot(dir, n)))), m = cross(n, f);
  const s = P.map(p => dot(p, m)), lines = [];
  for (let h = Math.min(...s) + first; h < Math.max(...s) - .05; h += every) {
    const hit = [];
    P.forEach((p, i) => { const j = (i + 1) % P.length; if ((s[i] < h) !== (s[j] < h)) hit.push(mix(p, P[j], (h - s[i]) / (s[j] - s[i]))); });
    if (hit.length === 2) lines.push(hit);
  }
  return lines;
}
// White steel: lit by the hall's own lamps at night, so it belongs to the rooms.
function bar(G, a, b, w, colour, deep = w) {
  const f = unit(sub(b, a)), s = unit(cross(f, Math.abs(f[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), t = cross(s, f);
  const at = (p, i, j) => p.map((v, q) => v + s[q] * i * w / 2 + t[q] * j * deep / 2), R = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  R.forEach((p, i) => { const q = R[(i + 1) % 4]; G.room([at(a, ...p), at(b, ...p), at(b, ...q), at(a, ...q)], colour.map(v => v * [.62, .84, 1, .74][i])); });
}
const letters = (text, size = .62, ink = '#f4f4f0', paper = '#3b3d3e') => (c, w, h) => {
  c.fillStyle = paper; c.fillRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `500 ${h * size}px Futura, "Century Gothic", Arial, sans-serif`; c.fillText(text, w / 2, h * .54, w * .92);
};

const OUTLINE = [[105, 553.4], [98, 500.5], [107, 494.5], [138.4, 536.6], [116.9, 549.6]];
export const exchange = [{
  name: 'The Exchange at 100 Federal Street', home: 'civic', wide: true, ghost: true, open: true, height: 17, outline: [OUTLINE], error: [.12, .7, 3],
  walls: [[edge(11.5, 2.6), edge(40.8, 2.8), CB, M, G0, E, K, [103, 555], tower(506, 3), B1, B0, edge(11.5, 2.6)]],
  build(k) {
    const G = new Glasshouse(k, .62), near = k.lod === 0 && !k.mobile, mid = k.lod < 2, rand = rng(100);
    const steel = rgb(k.T, white), bright = rgb(k.T, '#fff6e4'), wood = rgb(k.T, '#b98d5c'), leaf = ['#5d7d42', '#47683a', '#76924d', '#3c5a33'];
    const top = up(T), top2 = up(T2), tw = up(W), tv = up(V), ta = up(A), tc = up(C), tm = up(M);

    // ----- the glass: the long face on Congress Street, the leaning end toward the square, the entrance, the clerestory, the roof -----
    const face = [on(CB), on(B0), top, tc], end = [on(B0), on(B1), top2, top], door = [on(M), on(CB), tc, tm];
    const west = [[T2[0], LINK, T2[1]], [W[0], LINK, W[1]], tw, top2];
    G.pane(face, 'clear'); G.pane(end, 'clear'); G.pane([[M[0], 3.1, M[1]], [CB[0] + (C[0] - CB[0]) * .25, 3.1, CB[1] + (C[1] - CB[1]) * .25], tc, tm], 'clear'); G.pane(west, 'clear');
    const roofA = [top, top2, tw, tv], roofB = [top, tv, ta];
    G.pane(roofA, 'roof'); G.pane(roofB, 'roof');
    const line = (a, b, w) => beam(k, a, b, w, black, { metal: true });
    const bays = 8;
    if (mid) {
      const w = near ? .075 : .12;
      for (let i = 1; i < bays; i++) line(mix(face[0], face[1], i / bays), mix(face[3], face[2], i / bays), w);                 // mullions that fan with the lean
      const s = sub(face[1], face[0]), L = Math.hypot(...s);
      for (const [a, b] of rule(face, [s[0] / L, -.3, s[2] / L], near ? 1.75 : 3.5)) line(a, b, w);                          // and the raking ones across them
      for (let i = 1; i < 6; i++) line(mix(end[0], end[1], i / 6), mix(end[3], end[2], i / 6), w);
      for (const t of [.2, .47, .75]) line(mix(end[0], end[3], t), mix(end[1], end[2], t), w);
      line(end[0], end[2], .13);                                                                                        // the one brace
      for (let i = 1; i < 4; i++) line([...mix([M[0], 3.1, M[1]], [CB[0], 3.1, CB[1]], i / 4)], mix(tm, tc, i / 4), w);
      for (const y of [3.1, 6.4]) line([M[0], y, M[1]], mix(on(CB), tc, y / tc[1]), w);
      for (let i = 1; i < 8; i++) line(mix(west[0], west[1], i / 8), mix(west[3], west[2], i / 8), w);
      for (const P of [roofA, roofB]) for (const [a, b] of rule(P, sub(tw, top2), near ? 1.6 : 3.2)) line(a.map((v, i) => i === 1 ? v + .04 : v), b.map((v, i) => i === 1 ? v + .04 : v), near ? .06 : .1);
    }
    for (const [a, b, w] of [[on(B0), top, .3], [on(B1), top2, .3], [top, top2, .34], [top, ta, .34], [top2, tw, .26], [tw, tv, .3], [tv, ta, .3]]) beam(k, a, b, w, black, { metal: true, ends: true });

    // ----- the white steel inside: leaning columns, roof beams, the V columns that carry the low ceiling by the tower -----
    if (mid) {
      const go = [-.977, .212], cut = p => { const u = [W[0] - T2[0], W[1] - T2[1]], d = go[0] * u[1] - go[1] * u[0]; return ((T2[0] - p[0]) * u[1] - (T2[1] - p[1]) * u[0]) / d; };
      const inn = (p, d) => [p[0] - N[0] * d, p[1], p[2] - N[1] * d];
      for (let i = 0; i < bays; i++) {
        const a = inn(mix(face[1], face[0], (i + .5) / bays), .4), b = inn(mix(face[2], face[3], (i + .5) / bays), .35); b[1] -= .35;
        bar(G, a, b, .34, steel, .5);
        const p = [b[0], b[2]], s = Math.max(1, cut(p)), q = [p[0] + go[0] * s, p[1] + go[1] * s];
        bar(G, b, [q[0], roofY(...q) - .4, q[1]], .2, steel, .46);
      }
      for (let i = 0; i < 6; i++) {
        const p = mix(B1, W, (i + .4) / 6), a = [p[0] + .5, 0, p[1]], d = unit([W[0] - B1[0], 0, W[1] - B1[1]]);
        bar(G, a, [a[0] + d[0] * 1.7, 5.4, a[2] + d[2] * 1.7], .5, steel); if (i % 2) bar(G, a, [a[0] - d[0] * 2, 5.4, a[2] - d[2] * 2], .5, steel);
        const b = [a[0] + d[0] * 1.2, LINK, a[2] + d[2] * 1.2]; bar(G, b, [b[0] - d[0], roofY(b[0], b[2]) - .4, b[2] - d[2]], .3, steel);
      }
      if (near) for (const P of [roofA, roofB]) for (const [a, b] of rule(P, sub(tw, top2), 1.6)) bar(G, [a[0], a[1] - .12, a[2]], [b[0], b[1] - .12, b[2]], .08, steel, .2);
    }
    // white band and ceiling between the hall and the tower, and the tower's granite lobby behind it
    const far = [tower(507, 3.1), tower(535, 3.1)], lip = [B1, W];
    G.room([[lip[0][0], 5.5, lip[0][1]], [lip[1][0], 5.5, lip[1][1]], [lip[1][0], LINK, lip[1][1]], [lip[0][0], LINK, lip[0][1]]], steel.map(v => v * .86));
    G.room([[lip[0][0], 5.5, lip[0][1]], [lip[1][0], 5.5, lip[1][1]], on(far[1], 5.5), on(far[0], 5.5)], bright);
    G.room([on(far[0]), on(far[1]), on(far[1], 5.5), on(far[0], 5.5)], rgb(k.T, '#8a6a4f'));
    G.room([on(W), on(far[1]), on(far[1], 5.5), on(W, 5.5)], steel.map(v => v * .7));
    G.room([on(W), on(V), tv, tw], steel.map(v => v * .78)); G.room([on(V), on(M), tm, tv], steel.map(v => v * .7));
    const floor = rgb(k.T, '#cfccc4'); G.room([on(B0, .05), on(B1, .05), on(W, .05), on(V, .05)], floor); G.room([on(B0, .05), on(V, .05), on(M, .05), on(CB, .05)], floor);
    G.room([on(B1, .05), on(far[0], .05), on(far[1], .05), on(W, .05)], floor.map(v => v * .8));

    // ----- the low link to the tower: flat roof with a black fascia, glass front and doors toward the square -----
    const L0 = tower(503.5, 2.9), L1 = mix(T2, W, .16), Lf = [tower(506.6, 2.9), B1];
    k.poly([on(L0, LINK), on(tower(555, 2.9), LINK), on(K, LINK), on(F, LINK), on(W, LINK), on(L1, LINK)], '#8f9190', SURF.MEMBRANE, [0, 1, 0]);
    const fd = unit([L1[0] - L0[0], 0, L1[1] - L0[1]]), fn = [fd[2], 0, -fd[0]];
    k.poly([on(L1, 7.6), on(L0, 8.6), on(L0, LINK + .25), on(L1, LINK + .25)], black, 0, fn, true);
    k.poly([on(L0, 8.6), on(L1, 7.6), on(Lf[1], 7.2), on(Lf[0], 7.2)], dark, 0, [0, -1, 0], true);
    G.pane([on(Lf[1]), on(Lf[0]), on(Lf[0], 7.2), on(Lf[1], 7.2)], 'clear');
    if (mid) {
      for (let i = 0; i <= 4; i++) { const p = mix(Lf[1], Lf[0], i / 4); line(on(p), on(p, 7.2), .1); }
      for (const y of [2.6, 3.5, 5.6]) line(on(Lf[1], y), on(Lf[0], y), .09);
      const p = mix(...Lf, .5); k.sign(p[0] + fn[0] * .12, 3.05, p[1] + fn[2] * .12, 3.9, .8, [fn[0], fn[2]], letters('100 FEDERAL STREET', .46, '#50555a', '#d5d8d9'), { glow: .25 });
    }

    // ----- the metal wedge: panelled wall, louvred slope to Matthews Street, folded grey roofs -----
    const an = unit([V[1] - A[1], 0, A[0] - V[0]]).map(v => -v), gl = on(G0, 1.1), wn = an[2] < 0 ? an : an.map(v => -v);
    k.poly([gl, on(M, 0), [M[0], tm[1] - .1, M[1]], [A[0], ta[1], A[1]]], metal, 0, wn);
    const of = (p, d) => [p[0] + wn[0] * d, p[1], p[2] + wn[2] * d];
    k.poly([of(on(G0), .3), of(on(mix(G0, M, .62)), .3), of(on(mix(G0, M, .62), 1.05), .3), of(on(G0, 1.15), .3)], granite, SURF.GRANITE, wn);
    if (mid) {
      const body = [gl, on(M, .2), [M[0], tm[1] - .1, M[1]], [A[0], ta[1], A[1]]];
      for (const [a, b] of rule(body, sub(on(M), on(G0)), near ? 1.15 : 2.3)) beam(k, of(a, .01), of(b, .01), .07, '#6e7173', { metal: true });
      for (const t of [.12, .3, .48, .66, .84]) {
        const x = mix(G0, M, t), l = Math.hypot(M[0] - A[0], M[1] - A[1]), a = (Math.hypot(x[0] - M[0], x[1] - M[1])) / l;      // 0 at the entrance, past 1 under the sloping ridge
        const h = a <= 1 ? tm[1] + (ta[1] - tm[1]) * a : 1.1 + (ta[1] - 1.1) * Math.max(0, t * Math.hypot(M[0] - G0[0], M[1] - G0[1])) / Math.hypot(G0[0] - A[0], G0[1] - A[1]);
        beam(k, of(on(x, 1.1), .01), of(on(x, h - .25), .01), .05, '#7d8082', { metal: true });
      }
      // the shop window beside the entrance
      const s0 = mix(G0, M, .64), s1 = mix(G0, M, .97);
      G.room([of(on(s0, .1), .04), of(on(s1, .1), .04), of(on(s1, 3.4), .04), of(on(s0, 3.4), .04)], rgb(k.T, '#5c5342'));
      G.pane([of(on(s0, .1), .12), of(on(s1, .1), .12), of(on(s1, 3.4), .12), of(on(s0, 3.4), .12)], 'clear');
      for (let i = 0; i <= 4; i++) { const p = mix(s0, s1, i / 4); beam(k, of(on(p), .14), of(on(p, 3.4), .14), .08, black, { metal: true }); }
      const c = of(on(mix(s0, s1, .3)), .2); k.sign(c[0], 2.2, c[2], 1.9, .75, [wn[0], wn[2]], (g, w, h) => { letters('', .4, '#fff', '#18363f')(g, w, h); g.textAlign = 'left'; g.font = `600 ${h * .3}px Futura, "Century Gothic", Arial`; g.fillText('THE EXCHANGE', w * .05, h * .32, w * .9); g.fillText('100 FEDERAL', w * .05, h * .7, w * .9); }, { glow: .3 });
    }
    // the steel ridge down to the pavement, and the black louvres behind it
    beam(k, [A[0], ta[1] + .1, A[1]], on(G0, .9), .62, '#c3c6c7', { metal: true, ends: true });
    const Eh = [E[0], 3.6, E[1]], El = [129.6, 1.1, 554];
    for (const P of [[gl, [A[0], ta[1], A[1]], Eh], [gl, Eh, El]]) {
      k.poly(P, '#15171a', 0, null, true);
      if (mid) for (const [a, b] of rule(P, sub(Eh, gl).map((v, i) => i === 1 ? 0 : v), near ? .34 : 1.1, .2)) { const o = [.04, .09, .08]; beam(k, a.map((v, i) => v + o[i]), b.map((v, i) => v + o[i]), near ? .13 : .3, '#2b2e31', { metal: true }); }
    }
    const plinth = [[142.2, 548.3], [129.8, 554.4], [113.4, 555.2], [103.6, 555.6]];
    for (let i = 0; i < 3; i++) { const p = plinth[i + 1], q = plinth[i]; k.poly([on(p), on(q), on(q, 1.15), on(p, 1.15)], granite, SURF.GRANITE, unit([-(q[1] - p[1]), 0, q[0] - p[0]])); }
    const kt = on(K, 8.2), ft = on(F, 9.2), grey = '#a2a5a5', S = [0, 0, 1];
    for (const P of [[ta, tv, ft], [ta, ft, Eh], [tv, tw, ft], [ft, kt, Eh], [on(W, LINK), ft, tw]]) {
      const q = unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))), n = q[1] < 0 ? q.map(v => -v) : q; k.poly(P.map(p => [p[0], p[1] - .12, p[2]]), grey, SURF.MEMBRANE, n);
    }
    k.poly([on([113.4, 555.2], 1.15), on([129.8, 554.4], 1.15), Eh, kt], metal, 0, S);
    if (mid) { const P = [on([113.4, 555.22], 1.15), on([129.8, 554.45], 1.15), [E[0], 3.6, E[1] + .05], [kt[0], kt[1], kt[2] + .05]]; for (const [a, b] of rule(P, [1, 0, -.05], 1.15)) beam(k, a, b, .07, '#6e7173', { metal: true }); for (const [a, b] of rule(P, [0, 1, 0], 3.2)) beam(k, a, b, .05, '#7d8082', { metal: true }); }
    k.wall([103.6, 555.6], [113.4, 555.2], 1.15, 8.2, { wall: metal, glass: '#22282c', refl: .4, bay: 3.2, floor: 7, win: [.8, .6], recess: .3, bars: [1, 2] });
    k.poly([on([103.6, 555.6], 8.2), on([113.4, 555.2], 8.2), on(K, LINK), on([103.6, 555], LINK)], metal, 0, unit([0, .5, 1]), true);

    // ----- the entrance under the point of the roof: white tray, lettering, doors -----
    const tray = mix(A, V, .2);
    G.room([[C[0], tc[1] - .25, C[1]], [A[0], ta[1] - .25, A[1]], [tray[0], roofY(...tray) - .25, tray[1]]], steel.map(v => v * .95));
    bar(G, on(CB), [C[0], tc[1], C[1]], .5, steel, .34);
    if (mid) {
      const dn = unit([CB[1] - M[1], 0, -(CB[0] - M[0])]).map(v => -v), o = dn[2] < 0 ? dn.map(v => -v) : dn, P = (t, y, d = 0) => { const p = mix(M, CB, t); return [p[0] + o[0] * d, y, p[1] + o[2] * d]; };
      const s = P(.5, 2.95, .3); k.sign(s[0], s[1], s[2], 6.8, .95, [o[0], o[2]], letters('100 FEDERAL STREET', .5), { glow: .7 });
      for (const t of [.08, .3, .42, .58, .7, .92]) line(P(t, 0), P(t, 2.5), .1);
      for (const t of [.19, .81]) line(P(t, 0), P(t, 2.5), .06);
      G.pane([P(.08, 0), P(.92, 0), P(.92, 2.5), P(.08, 2.5)], 'clear');
      const c = P(.5, 0, .1); k.cyl(c[0], c[2], 1.15, 1.15, 2.35, 2.6, black, { seg: 20, metal: true });                       // the drum of the revolving door
    }

    // ----- pavement and planting: granite-edged beds under the leaning end and along Congress Street -----
    k.poly([edge(2, 1.4), edge(57, 2.6), G0, [129.8, 554.6], [103.6, 555.8], tower(500, 2), T2].map(p => on(p, .035)), '#9a9995', SURF.PAVING, [0, 1, 0]);
    const bed = [edge(4, .9), edge(40.8, 2.8), CB, B0, mix(B0, B1, .45)];
    for (let i = 0; i < 5; i++) { if (i === 2) continue; const a = bed[i], b = bed[(i + 1) % 5]; beam(k, on(a, .2), on(b, .2), .42, granite, { finish: SURF.GRANITE, ends: true }); }
    k.poly([bed[0], B0, mix(B0, B1, .45)].map(p => on(p, .36)), '#4c5a35', SURF.SHRUB, [0, 1, 0]); k.poly([bed[0], bed[1], CB, B0].map(p => on(p, .36)), '#4c5a35', SURF.SHRUB, [0, 1, 0]);
    if (near) {
      const tuft = (x, y, z, h, put) => { for (let j = 0; j < 4; j++) { const a = rand() * 6.28, c = leaf[rand() * 4 | 0], r = h * .55; put([[x - Math.sin(a) * r * .4, y, z + Math.cos(a) * r * .4], [x + Math.sin(a) * r * .4, y, z - Math.cos(a) * r * .4], [x + Math.cos(a) * r, y + h * (.7 + rand() * .4), z + Math.sin(a) * r]], c); } };
      const out = (P, c) => { k.poly(P, c, SURF.SHRUB, [0, 1, 0]); k.poly([P[1], P[0], P[2]], c, SURF.SHRUB, [0, 1, 0]); };
      for (let i = 0; i < 210; i++) { const t = rand(), p = i < 130 ? mix(mix(bed[0], bed[1], t), mix(B0, CB, t), .15 + rand() * .7) : mix(mix(bed[0], B0, t), mix(bed[0], bed[4], t), rand()); tuft(p[0], .34, p[1], .35 + rand() * .3, out); }
      // ----- the hall: planter along the glass, coffee kiosks, tables and chairs, hanging lamps -----
      const along = Math.atan2(D[1], D[0]), q = (t, o) => { const p = mix(B0, CB, t); return [p[0] - N[0] * o, p[1] - N[1] * o]; };
      const pc = q(.5, 1.7); G.crate(pc[0], pc[1], 25, .7, .05, .5, rgb(k.T, '#2a2c2c'), { rot: along, top: rgb(k.T, '#3d5230') });
      for (let i = 0; i < 70; i++) { const p = q(.1 + rand() * .8, 1.5 + rand() * .4); tuft(p[0], .5, p[1], .4 + rand() * .3, (P, c) => G.room(P, rgb(k.T, c))); }
      for (const [t, o, w] of [[.2, 6.4, 5], [.62, 7.6, 4.2]]) { const p = q(t, o); G.crate(p[0], p[1], w, 2.2, .05, 1.1, steel, { rot: along, top: wood }); G.crate(p[0] - N[0] * 1.3, p[1] - N[1] * 1.3, w, .3, .05, 2.5, wood, { rot: along }); G.crate(p[0], p[1], w + .6, 2.9, 2.5, 3.3, bright, { rot: along }); }
      for (let i = 0; i < 26; i++) {
        const p = q(.08 + (i % 13) * .07, 3.1 + (i / 13 | 0) * 1.7 + (i % 2) * .5), a = rand() * 3;
        G.crate(p[0], p[1], .8, .8, .76, .8, steel, { rot: a }); G.crate(p[0], p[1], .08, .08, .05, .76, rgb(k.T, '#888888'));
        for (const s of [-1, 1]) { const x = p[0] + Math.cos(a) * .8 * s, z = p[1] + Math.sin(a) * .8 * s; G.crate(x, z, .42, .42, .44, .48, wood, { rot: a }); G.crate(x + Math.cos(a) * .2 * s, z + Math.sin(a) * .2 * s, .04, .42, .48, .86, wood, { rot: a }); G.crate(x, z, .05, .05, .05, .44, rgb(k.T, '#777777')); }
      }
      for (let i = 0; i < 26; i++) { const p = q(.06 + rand() * .86, 2 + rand() * 7), y = roofY(...p) - 2.6 - rand() * 3; if (y > 6) G.crate(p[0], p[1], .09, .09, y, y + 1.1, bright.map(v => v * 3)); }
      for (let i = 0; i < 12; i++) { const p = mix(mix(B1, W, (i + .5) / 12), mix(far[0], far[1], (i + .5) / 12), .5); G.crate(p[0], p[1], .5, .5, 5.46, 5.49, [3.4, 3.2, 3]); }
    }
    G.finish();
  },
}];
