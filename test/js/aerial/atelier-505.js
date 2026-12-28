import { SURF, beam } from './kit.js';
import { front, xyz, pane, slab, plan, awning, letters } from './shop-parts.js';
import { openings } from './boston-ballet.js';

const A = plan([51.8, -192.2], [.9425, -.3342], [.3342, .9425]), at = A.at;
const brick = '#783633', cream = '#b3aa98', coping = '#dfdcd2', steel = '#23272b', metal = '#757980', pale = '#a7aab2', glass = '#41565f', blue = '#24558a', membrane = '#494c53', stone = '#77787a', paver = '#aaa49a';
const S0 = at(1, 42.6), S1 = [122.2, -172.4], S2 = [139.8, -195.9];
const x0 = 58.7, x1 = 63, x2 = 84.5, x3 = 88.8, z0 = -1.9, z1 = 2.3, z2 = 19.2, z3 = 23.4;
const face = { frame: steel, glass, refl: .42, depth: .24 };
const hole = (s, y, w, h, bars = [2, 1], more = {}) => ({ s, y, w, h, bars, ...more });

function balcony(k, f, s, w, y, out = 1.45) {
  if (k.lod === 2) return pane(k, f, s - w / 2, s + w / 2, y - .25, y + .8, steel, { d: .5 });
  const P = (a, d, h) => xyz(f, s + a, d, h), h = w / 2, N = [f.n[0], 0, f.n[1]], side = e => [f.u[0] * e, 0, f.u[1] * e];
  k.poly([P(-h, .02, y), P(h, .02, y), P(h, out, y), P(-h, out, y)], '#3a3d40', 0, [0, 1, 0]);
  k.poly([P(-h, .02, y - .55), P(h, .02, y - .55), P(h, out, y - .16), P(-h, out, y - .16)], '#2c2f32', 0, [f.n[0] * .3, -1, f.n[1] * .3]);
  k.poly([P(-h, out, y - .16), P(h, out, y - .16), P(h, out, y), P(-h, out, y)], steel, 0, N);
  for (const e of [-1, 1]) k.poly([P(e * h, .02, y - .55), P(e * h, out, y - .16), P(e * h, out, y), P(e * h, .02, y)], steel, 0, side(e));
  const bar = (v, t) => {
    k.poly([P(-h, out, v), P(h, out, v), P(h, out, v + t), P(-h, out, v + t)], steel, 0, N);
    for (const e of [-1, 1]) k.poly([P(e * h, .02, v), P(e * h, out, v), P(e * h, out, v + t), P(e * h, .02, v + t)], steel, 0, side(e));
  };
  if (k.lod) return [.2, .45, .7, .98].forEach(v => bar(y + v, .08));
  const top = y + 1.06;
  beam(k, P(-h, out - .03, top), P(h, out - .03, top), .06, steel);
  for (const e of [-1, 1]) { beam(k, P(e * (h - .03), .02, top), P(e * (h - .03), out, top), .06, steel); beam(k, P(e * (h - .03), out - .03, y), P(e * (h - .03), out - .03, top), .06, steel); }
  for (const v of [.18, .35, .52, .69, .86]) bar(y + v, .035);
}
function steelBay(k, f, s0, s1, y0, y1, floors, cols, d = .42) {
  slab(k, f, s0, s1, 0, d, y0, y1, steel, { bottom: true });
  k.wall(f.at(s0, d + .03), f.at(s1, d + .03), y0 + .15, y1 - .1, { wall: steel, glass, refl: .42, bay: (s1 - s0) / cols, floor: (y1 - y0 - .25) / floors, win: [.86, .74], recess: .12, bars: [2, 1] });
}
function monitor(k, f, s0, s1, back, out, y0, y1) {
  slab(k, f, s0, s1, -back, out, y0, y1, metal);
  const P = (s, d, h) => xyz(f, s, d, h);
  k.poly([P(s0 - .06, -back, y1 + .03), P(s1 + .06, -back, y1 + .03), P(s1 + .06, out + .08, y1 + .12), P(s0 - .06, out + .08, y1 + .12)], membrane, SURF.MEMBRANE, [0, 1, 0]);
  if (k.lod < 2) { k.poly([P(s0 - .06, out + .08, y1 - .1), P(s1 + .06, out + .08, y1 - .1), P(s1 + .06, out + .08, y1 + .12), P(s0 - .06, out + .08, y1 + .12)], metal, 0, [f.n[0], 0, f.n[1]]); for (const [s, e] of [[s0 - .06, -1], [s1 + .06, 1]]) k.poly([P(s, -back, y1 - .1), P(s, out + .08, y1 - .1), P(s, out + .08, y1 + .12), P(s, -back, y1 + .03)], metal, 0, [f.u[0] * e, 0, f.u[1] * e]); }
  k.wall(f.at(s0 + .3, out + .03), f.at(s1 - .3, out + .03), y0 + .45, y1 - .3, { wall: steel, glass, refl: .42, bay: s1 - s0 - .6, floor: y1 - y0 - .75, win: [.97, .95], recess: .1, bars: [4, 2] });
}
function shop(k, f, s, w, sign = true) {
  if (k.lod === 2) return;
  if (sign) awning(k, f, s - w / 2, s + w / 2, 3.35, 4.45, 1.25, blue, { valance: .25 });
}
const shopHole = (s, w, depth = .7) => hole(s, .12, w, 4.4, [2, 1], { depth, glass: '#27343b' });

function tower(k) {
  const near = !k.lod, far = k.lod === 2, E = A.side([x3, z3], [x3, z0]), N = A.side([x3, z0], [x0, z0]), Wf = A.side([x0, z0], [x0, z3]), S = A.side([x0, z3], [x3, z3]);
  const rows = [13.6, 17, 20.4, 23.8, 27.2, 30.6];
  const wall = (f, s0, s1, y0, y1, list, spec) => openings(k, f, s0, s1, y0, y1, list, { ...face, wall: cream, finish: SURF.LIMESTONE, far: { wall: cream, finish: SURF.LIMESTONE, glass: '#33434b', bay: 4.25, floor: 3.4, win: [.68, .64], ...spec } });
  for (const [f, n, skip, from] of [[E, 6, [1, 2, 3, 4], 2], [N, 7, [1, 2, 4, 5], 3]]) {
    const p = f.L / n, c = i => (i + .5) * p, all = Array.from({ length: n }, (_, i) => i);
    wall(f, 0, f.L, 0, 5.2, all.map(i => shopHole(c(i), 3, .4)), { floor: 5.2, win: [.7, .8] });
    wall(f, 0, f.L, 5.2, 13.6, all.filter(i => !skip.includes(i)).flatMap(i => [hole(c(i), 5.9, 2.9, 3), hole(c(i), 10.1, 2.9, 3)]), { floor: 4.2, glass: '#2a353b' });
    wall(f, 0, f.L, 13.6, 34.2, rows.flatMap((y, r) => all.filter(i => from === 2 || r > 0 || !skip.includes(i)).map(i => hole(c(i), y + .7, 2.9, 2.2))));
    all.forEach(i => shop(k, f, c(i), 3.1));
    const yt = from === 2 ? 13.7 : 17.05;
    for (let i = 0; i < skip.length; i += from === 2 ? 1 : 2) from === 2 ? steelBay(k, f, c(skip[i]) - 1.6, c(skip[i]) + 1.6, 5.4, yt, 2, 1) : steelBay(k, f, c(skip[i]) - 1.65, c(skip[i + 1]) + 1.65, 5.4, yt, 3, 2);
    if (from === 2) { skip.forEach(i => { if (!far) balcony(k, f, c(i), 3.2, 13.72, .95); }); balcony(k, f, f.L / 2, 4 * p - .5, 30.7, 1.35); }
    else for (const y of [17.1, 20.5, 23.9, 27.3, 30.7]) for (const m of [c(1.5), c(4.5)]) balcony(k, f, m, p * 2 - .7, y, 1.35);
    if (!far) for (const y of [5.02, 34.02]) slab(k, f, 0, f.L, 0, .1, y, y + .22, coping, { finish: SURF.LIMESTONE, bottom: true });
    if (near) for (const i of all.slice(1)) slab(k, f, i * p - .07, i * p + .07, 0, .14, 2.3, 3.6, '#c9d3cd', { bottom: true });
  }
  k.wall(Wf.at(0), Wf.at(Wf.L), 0, 18.4, { wall: cream, finish: SURF.LIMESTONE, blank: true });
  const p = Wf.L / 6;
  wall(Wf, 0, Wf.L, 18.4, 34.2, rows.slice(2).flatMap(y => [0, 1, 2, 3, 4, 5].map(i => hole((i + .5) * p, y + .7, 2.9, 2.2))));
  balcony(k, Wf, Wf.L / 2, 4 * p - .5, 30.7, 1.35);
  wall(S, 0, S.L, 30.6, 34.2, [hole(27.8, 31.3, 2.6, 2.2)]);
  const sx = 25.6, su = S.L - sx;
  wall(S, sx, S.L, 0, 5.2, [shopHole(sx + su / 2, 2.9, .4)], { floor: 5.2 });
  wall(S, sx, S.L, 5.2, 30.6, [5.9, 10.1].map(y => hole(sx + su / 2, y, 2.6, 3)).concat(rows.slice(0, 5).map(y => hole(sx + su / 2, y + .7, 2.6, 2.2))));
  shop(k, S, sx + su / 2, 3);

  const arms = [[A.side([x2, z0], [x1, z0]), 5], [A.side([x3, z2], [x3, z1]), 4], [A.side([x1, z3], [x2, z3]), 5], [A.side([x0, z1], [x0, z2]), 4]];
  const teal = '#8fb0aa', fill = (k, f, h, z) => {
    const d = k.lod ? .06 : z, a = h.s - h.w / 2, b = h.s + h.w / 2, m = h.y + h.h * .36;
    pane(k, f, a, b, m, h.y + h.h, teal, { d });
    k.wall(f.at(a, d), f.at(b, d), h.y, m, { wall: steel, glass: '#2f3f47', refl: .42, bay: h.w, floor: m - h.y, win: [.92, .9], recess: .06, bars: [2, 1] });
    if (near) { for (let i = 1; i < 9; i++) { const y = m + (h.y + h.h - m) * i / 9; pane(k, f, a, b, y - .03, y + .03, '#6c8c88', { d: d + .02 }); } pane(k, f, a, b, m - .08, m + .08, steel, { d: d + .04 }); }
  };
  for (const [f, n] of arms) {
    const q = f.L / n;
    openings(k, f, 0, f.L, 34.2, 41.6, Array.from({ length: n }, (_, i) => hole((i + .5) * q, 34.9, 2.8, 6, [2, 1], { fill, depth: .55 })), { ...face, wall: cream, finish: SURF.LIMESTONE, far: { glass: '#7f9f9b', refl: .2, bay: q, floor: 7.4, win: [.65, .82] } });
    k.wall(f.at(0), f.at(f.L), 41.6, 47.2, { wall: cream, finish: SURF.LIMESTONE, blank: true });
    if (!far) for (let i = 0; i < n; i++) pane(k, f, (i + .5) * q - .1, (i + .5) * q + .1, 43.4, 45.3, '#4d4840', { d: .025 });
    if (near) for (let i = 1; i < n; i++) pane(k, f, i * q - .025, i * q + .025, 41.6, 47.1, '#ad9b7c', { d: .02 });
  }
  for (const [a, b] of [[[x2, z1], [x2, z0]], [[x3, z1], [x2, z1]], [[x1, z1], [x0, z1]], [[x1, z0], [x1, z1]], [[x2, z2], [x3, z2]], [[x2, z3], [x2, z2]], [[x0, z2], [x1, z2]], [[x1, z2], [x1, z3]]]) {
    const f = A.side(a, b);
    k.wall(f.at(0), f.at(f.L), 34.2, 47.2, { wall: metal, blank: true });
    if (!far) k.wall(f.at(.7, .04), f.at(f.L - .9, .04), 34.35, 37.2, { wall: steel, glass, refl: .4, bay: f.L - 1.6, floor: 2.85, win: [.93, .92], recess: .08, bars: [1, 0] });
    if (near) for (let i = 1; i < 4; i++) pane(k, f, f.L * i / 4 - .02, f.L * i / 4 + .02, 37.6, 47.1, '#737885', { d: .02 });
  }
  const outer = [[x1, z0], [x2, z0], [x2, z1], [x3, z1], [x3, z2], [x2, z2], [x2, z3], [x1, z3], [x1, z2], [x0, z2], [x0, z1], [x1, z1]];
  for (const [a, b, c, d, e, g] of [[x0, x1, z0, z1, -1, -1], [x2, x3, z0, z1, 1, -1], [x0, x1, z2, z3, -1, 1], [x2, x3, z2, z3, 1, 1]]) {
    k.cap([[a, c], [b, c], [b, d], [a, d]].map(p => at(...p)), 34.24, paver, SURF.CONCRETE);
    if (far) continue;
    const u0 = e > 0 ? a : b, v0 = g > 0 ? c : d, R = 5, n = near ? 4 : 2, y = (u, v) => 40.2 + (u + v) * .1, P = (u, v) => { const q = at(u0 + e * u, v0 + g * v); return [q[0], y(u, v), q[1]]; };
    for (let i = 0; i <= n; i++) { const t = R * i / n; beam(k, P(t, 0), P(t, R), i === n ? .34 : .2, coping); beam(k, P(0, t), P(R, t), i === n ? .34 : .2, coping); }
    for (const [f, s] of [[e * g < 0 ? A.side(e > 0 ? [b, c] : [a, d], e > 0 ? [a, c] : [b, d]) : A.side(e > 0 ? [a, d] : [b, c], e > 0 ? [b, d] : [a, c]), 0], [e > 0 ? A.side([b, d], [b, c]) : A.side([a, c], [a, d]), 0]]) for (const h of near ? [34.55, 34.8, 35.05, 35.3] : [34.9, 35.3]) beam(k, xyz(f, s, -.08, h), xyz(f, f.L, -.08, h), h > 35.2 ? .07 : .04, steel);
  }
  const wIn = .55, inn = outer.map(([u, v]) => [u + (u < 70 ? wIn : -wIn), v + (v < 10 ? wIn : -wIn)]), Q = (p, y) => { const [x, z] = at(...p); return [x, y, z]; };
  const bed = 46.1, pit = [65.2, 82.8, .2, 10.4], floors = [[x0 + wIn, x3 - wIn, 10.4, z2 - wIn], [x1 + wIn, x2 - wIn, z2 - wIn, z3 - wIn], [x0 + wIn, pit[0], z1 + wIn, 10.4], [pit[1], x3 - wIn, z1 + wIn, 10.4], [x1 + wIn, x2 - wIn, z0 + wIn, pit[2]], [x1 + wIn, pit[0], pit[2], z1 + wIn], [pit[1], x2 - wIn, pit[2], z1 + wIn]];
  if (far) return k.cap(outer.map(p => at(...p)), 47.2, membrane, SURF.MEMBRANE);
  outer.forEach((p, i) => {
    const j = (i + 1) % 12, q = outer[j], n = A.dir(p[1] - q[1], q[0] - p[0]), o = [n[0], 0, n[1]];
    k.poly([Q(p, 47.2), Q(q, 47.2), Q(inn[j], 47.2), Q(inn[i], 47.2)], coping, 0, [0, 1, 0]);
    k.poly([Q(inn[i], bed), Q(inn[j], bed), Q(inn[j], 47.2), Q(inn[i], 47.2)], metal, 0, o);
  });
  outer.forEach((p, i) => { const q = outer[(i + 1) % 12], f = A.side(q, p); slab(k, f, -.05, f.L + .05, 0, .08, 46.95, 47.21, coping); });
  for (const [a, b, c, d] of floors) k.cap([[a, c], [b, c], [b, d], [a, d]].map(p => at(...p)), bed, membrane, SURF.MEMBRANE);
  const [a, b, c, d] = pit; k.cap([[a, c], [b, c], [b, d], [a, d]].map(p => at(...p)), 42, '#3d4046', SURF.MEMBRANE);
  for (const [p, q] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]]) { const f = A.side(p, q); k.wall(f.at(0), f.at(f.L), 42, bed, { wall: '#5d626c', blank: true }); }
  const box = (u0, u1, v0, v1, y0, y1, c, o) => A.box(k, u0, u1, v0, v1, y0, y1, c, o);
  box(75, 81.5, 5.4, 9.8, 42, 45.6, '#94826a'); box(75.4, 79.2, 5.8, 8.2, 45.6, 46.5, '#dedcd4'); box(79.4, 81.2, 1, 4.4, 42, 44.8, '#9aa0a4'); box(66, 68.4, 1, 6, 42, 45.2, '#8fa3b5');
  for (const u of [70.5, 73.4]) { const [x, z] = at(u, 3.2); k.cyl(x, z, 1.25, 1.25, 42, 45.5, '#9b9da0', { seg: 16 }); k.cyl(x, z, .95, .95, 45.5, 45.54, '#3c3f43', { seg: 14 }); }
  box(80.6, 83, 13.2, 15.6, bed, bed + 1.05, '#d8d7d0'); box(66, 67.4, 13, 14.2, bed, bed + .7, '#d8d7d0'); box(73.5, 74.6, 18.6, 19.7, bed, bed + .7, '#cfcec8');
  for (const [u, v, h] of [[70, 16.5, 1], [72.6, 13.4, 1.5], [76.8, 15.8, .9], [78.6, 19.4, 1.2], [68.4, 20.6, .9], [62, 14.4, .8], [86, 8.8, .8]]) { const [x, z] = at(u, v); k.cyl(x, z, .2, .2, bed, bed + h, '#bdbebc', { seg: 7 }); k.cyl(x, z, .38, .3, bed + h, bed + h + .28, '#cfd0ce', { seg: 7 }); }
}

function warren(k) {
  const near = !k.lod, far = k.lod === 2, N = A.side([x0, -.6], [.5, -.6]), s = u => x0 - u, boxes = [[45.9, 51.9], [32.5, 38.5], [18.8, 24.8], [5.1, 11.1]], bays = [[46.9, 50.5], [33.7, 37.2], [20.1, 23.6], [6.7, 10.3]];
  const upper = [[58, .95], [56.1, 1.9], [53.2, 1.9], [45.1, .95], [43.7, .95], [42.3, .95], [39.9, 1.9], [31.75, .95], [29.8, 1.9], [26.5, 1.9], [17.25, 1.9], [14.85, .95], [13.5, .95], [12.15, .95], [4.8, .95], [2.9, 1.9]];
  const second = upper.filter(([u]) => u > 18 || u < 6), list = [
    ...upper.map(([u, w]) => hole(s(u), 11.35, w, 2.15, [w > 1 ? 1 : 0, 1])), ...second.map(([u, w]) => hole(s(u), 7.6, w, 2.15, [w > 1 ? 1 : 0, 1])),
    ...[56.8, 53.45, 43.6, 40.2].map(u => hole(s(u), 0, 3.1, 4.3, [0, 5], { glass: '#1d2124', depth: .9, frame: '#2c3034' })),
    ...[[35.5, 2.1], [31.8, .95], [27, 2.1], [22, 2.1], [8.6, 2.1]].map(([u, w]) => hole(s(u), 2.3, w, 2.2, [w > 1 ? 1 : 0, 1])), ...[17.6, 13.5].map(u => hole(s(u), 2.3, 2.2, 7.4, [1, 3])),
    ...[49.3, 29.5, 3.2].map(u => hole(s(u), 1.05, 1.25, 2.9, [0, 1], { depth: .5, glass: '#22282c' }))];
  openings(k, N, 0, N.L, 0, 14.9, list, { ...face, wall: brick, far: { wall: brick, finish: SURF.BRICK, bay: 2.6, floor: 3.75, win: [.6, .56] } });
  bays.forEach(([a, b]) => steelBay(k, N, s(b), s(a), 5, 14.75, 2, 1, .5));
  if (!far) {
    for (const h of list) if (h.y > 2) { slab(k, N, h.s - h.w / 2 - .08, h.s + h.w / 2 + .08, 0, .07, h.y - .14, h.y, '#8d8a84'); if (near) slab(k, N, h.s - h.w / 2 - .12, h.s + h.w / 2 + .12, 0, .05, h.y + h.h, h.y + h.h + .2, '#8d8a84'); }
    slab(k, N, 0, N.L, -.3, .12, 14.75, 15.05, coping, { bottom: true });
    for (const u of [49.3, 29.5, 3.2]) for (let i = 0; i < 5; i++) slab(k, N, s(u) - .85, s(u) + .85, 0, .75 + (5 - i) * .28, i * .2, i * .2 + .2, '#8b8880');
    for (const [a, b] of [[45.9, 48.3], [30.6, 38.4], [4.3, 28.4]]) { slab(k, N, s(b), s(a), .02, 1.5, 0, .16, '#8b8880'); slab(k, N, s(b) + .15, s(a) - .15, .02, 1.35, .16, .24, '#56693f'); }
  }
  k.cap([[.5, -.6], [x0, -.6], [x0, 1.1], [.5, 1.1]].map(p => at(...p)), 14.9, paver, SURF.CONCRETE);
  const P = A.side([x0, 1.1], [.9, 1.1]), gaps = [[52.1, 58.5], [38.7, 45.7], [25, 32.3], [11.3, 18.6], [1.1, 4.9]];
  k.wall(P.at(0), P.at(P.L), 14.9, 18.8, { wall: metal, blank: true });
  for (const [a, b] of gaps) if (!far) { k.wall(P.at(x0 - b + .3, .03), P.at(x0 - a - .3, .03), 15.1, 18.2, { wall: metal, glass, refl: .4, bay: 1.55, floor: 3.1, win: [.74, .7], recess: .1, bars: [1, 1] }); for (const y of near ? [15.4, 15.7, 16] : [15.6, 16]) beam(k, xyz(N, x0 - b, -.15, y), xyz(N, x0 - a, -.15, y), y > 15.9 ? .07 : .04, steel); }
  for (const [a, b] of boxes) monitor(k, N, s(b), s(a), 7.3, -.35, 15.05, 20.2);
  k.cap([[.9, 1.1], [x0, 1.1], [x0, 11.7], [.9, 11.7]].map(p => at(...p)), 18.8, '#aba595', SURF.GRAVEL);
  const Y = (u, v, y) => { const [x, z] = at(u, v); return [x, y, z]; };
  k.poly([Y(.9, 11.7, 19), Y(x0, 11.7, 19), Y(x0, 14.2, 18.2), Y(.9, 14.2, 18.2)], '#a4a4a8', 0, [A.V[0] * .32, 1, A.V[1] * .32]);
  if (!far) { k.poly([Y(.9, 11.7, 18.8), Y(x0, 11.7, 18.8), Y(x0, 11.7, 19), Y(.9, 11.7, 19)], '#a4a4a8', 0, [-A.V[0], 0, -A.V[1]]); }
  if (near) for (let u = 2; u < 58.5; u += 1.15) beam(k, Y(u, 11.7, 19.02), Y(u, 14.2, 18.22), .06, '#b9b9bd');
  const C = A.side([.9, 14.2], [x0, 14.2]), W = A.side([.5, -.6], [.5, 14.2]);
  k.wall(C.at(0), C.at(C.L), 14.2, 18.2, { wall: pale, glass, refl: .4, bay: 4.2, floor: 4, win: [.7, .66], recess: .15, bars: [3, 0] });
  openings(k, W, 0, W.L, 0, 14.9, [], { ...face, wall: brick });
  k.poly([Y(.9, 1.1, 14.9), Y(.9, 14.2, 14.9), Y(.9, 14.2, 18.2), Y(.9, 11.7, 19), Y(.9, 1.1, 18.8)], pale, 0, [-A.U[0], 0, -A.U[1]]);
  if (!far) { for (const u of [17.6, 13.5]) slab(k, N, s(u) - 1.1, s(u) + 1.1, k.lod ? .02 : -.22, k.lod ? .08 : -.08, 4.7, 7.1, steel); const w = A.side([.9, 1.1], [.9, 14.2]); k.wall(w.at(4.6, .03), w.at(8.8, .03), 15.9, 17.9, { wall: pale, glass, refl: .4, bay: 2.1, floor: 2, win: [.72, .86], recess: .1, bars: [1, 0] }); slab(k, W, 0, W.L, -.4, .06, 14.8, 14.98, coping, { bottom: true }); }
  if (far) return;
  if (!near) return;
  pathway(k);
  for (const [u, v] of [[57, 9.6], [52.6, 8.8], [45, 10.4], [42, 8.8], [38.2, 8.8], [30, 8.8], [27, 10.6], [25.3, 8.8], [21, 9.9], [18.6, 9], [15.8, 10.4], [13.6, 8.7], [12, 8.8], [5, 10], [3.6, 10]]) { const [x, z] = at(u, v); k.cyl(x, z, .22, .22, 18.8, 19.35, '#c3c1ba', { seg: 7 }); k.cyl(x, z, .36, .28, 19.35, 19.6, '#d3d1ca', { seg: 7 }); }
}
function pathway(k) {
  for (const [a, b, c, d] of [[2.6, 52, 8, 8.5], [45.2, 45.7, 8.5, 11], [28.6, 29.1, 8.5, 11], [20.2, 20.7, 8.5, 11], [15.6, 16.1, 8.5, 11], [5.6, 6.1, 8.5, 11]]) k.cap([[a, c], [b, c], [b, d], [a, d]].map(p => at(...p)), 18.83, '#c0b7a4', SURF.CONCRETE);
}

function courtyard(k) {
  const near = !k.lod, far = k.lod === 2, y0 = 14.2, B = A.side([x0, 19.4], [6.6, 19.4]);
  k.cap([[.5, 14.2], [x0, 14.2], [x0, 22.6], [.5, 22.6]].map(p => at(...p)), y0, '#8f8c86', SURF.CONCRETE);
  k.wall(B.at(0), B.at(B.L), y0, 20.4, { wall: metal, glass, refl: .4, bay: 4.27, floor: 3.1, win: [.78, .74], recess: .3, bars: [3, 1] });
  k.cap([[6.6, 19.4], [x0, 19.4], [x0, 22.6], [6.6, 22.6]].map(p => at(...p)), 20.4, '#9b978f', SURF.CONCRETE);
  const w = A.side([6.6, 19.4], [6.6, 22.6]); k.wall(w.at(0), w.at(w.L), y0, 20.4, { wall: metal, blank: true });
  const e = A.side([.5, 14.2], [.5, 22.6]); k.wall(e.at(0), e.at(e.L), 0, 15.1, { wall: pale, blank: true });
  if (far) return;
  slab(k, e, 0, e.L, -.25, .02, 14.2, 15.15, pale);
  for (let i = 1; i < 11; i++) { const u = x0 - i * 4.74; A.box(k, u - .1, u + .1, 14.3, 19.4, y0, y0 + 1.5, '#7d7f80'); if (near) A.box(k, u + .3, u + 3.6, 14.4, 15.1, y0, y0 + .7 + i % 3 * .15, i % 2 ? '#4a6136' : '#5b6f3d', { finish: SURF.SHRUB }); if (near && i % 2) A.box(k, u + 1.4, u + 2.5, 16.6, 17.6, y0 + .55, y0 + .72, '#c9c6bd', { bottom: true }); }
  slab(k, B, 0, B.L, -.25, .08, 20.3, 20.55, '#777c88', { bottom: true });
  for (const [a, b, c] of [[8, 12, '#4b5f37'], [16, 23.6, '#3f5230'], [27, 31, '#55683b'], [34, 38.4, '#465a34'], [46, 50, '#51643a']]) A.box(k, a, b, 19.75, 20.4, 20.4, 21.15, c, { finish: SURF.SHRUB });
  if (near) for (const u of [14.4, 24.8, 32.4, 42.6, 52]) A.box(k, u - .08, u + .08, 19.7, 22.6, 20.4, 22, '#6b4a3e');
}

const rowA = [[2.2, 3.3, 1], [5.7, 2.6], [9, 1.5], [11.4, 1.6], [13.4, .8]], rowB = [[1, 1.1], [3.3, 1.7], [6, 2.8], [10.2, 3, 1], [13.2, 1.9]];
function tremont(k) {
  const near = !k.lod, far = k.lod === 2, S = front(S0, S1), D = front(S1, S2), R = front(S2, at(84.2, z3)), Wf = A.side([1, 22.6], [1, 42.6]), N = A.side([x0, 22.6], [1, 22.6]);
  const tall = [13.6, 17, 20.4, 23.8, 27.2], spec = { ...face, wall: brick, far: { wall: brick, finish: SURF.BRICK, bay: 2.95, floor: 3.4, win: [.68, .62] } };
  const upper = (f, units, hide) => {
    const w = f.L / units, list = [], out = [];
    tall.forEach((y, r) => { for (let i = 0; i < units; i++) for (const [s, b, on] of r % 2 ? rowB : rowA) { const c = i * w + s * w / 14.7, open = on && !(hide && c < 31 && r === 0); list.push(open ? hole(c, y + .12, b, 2.8, [2, 1]) : hole(c, y + .75, b, 2.15, [b > 2.2 ? 2 : b > 1.2 ? 1 : 0, 1])); if (open) out.push([c, b + .35, y + .1]); } });
    openings(k, f, 0, f.L, 13.6, 30.6, list, spec);
    out.forEach(([c, b, y]) => balcony(k, f, c, b, y));
    if (!far) for (const y of tall) pane(k, f, 0, f.L, y - .02, y + .03, '#5c2b27', { d: .012 });
    if (near) for (const h of list) if (h.h < 2.5) slab(k, f, h.s - h.w / 2 - .06, h.s + h.w / 2 + .06, 0, .06, h.y - .12, h.y, '#6f4a42');
  };
  upper(S, 4, true); upper(D, 2, false);
  const low = (f, s0, n, door) => {
    const w = (f.L - s0) / n, c = i => s0 + (i + .5) * w, ids = Array.from({ length: n }, (_, i) => i);
    openings(k, f, s0, f.L, 5.2, 13.6, ids.flatMap(i => [hole(c(i), 5.75, 3.4, 3.15, [3, 2]), hole(c(i), 9.95, 3.4, 3.15, [3, 2])]), { ...spec, far: { ...spec.far, bay: w, floor: 4.2, win: [.7, .75] } });
    openings(k, f, s0, f.L, 0, 5.2, ids.map(i => i === door ? hole(c(i), 0, 3.7, 5.2, [3, 0], { depth: .55, fill: entrance }) : shopHole(c(i), 3.5)), { ...spec, far: { ...spec.far, bay: w, floor: 5.2, win: [.72, .8], glass: '#27343b' } });
    if (far) return;
    ids.forEach(i => { if (i !== door) shop(k, f, c(i), 3.6); });
    for (let i = 0; i <= n; i++) { const a = Math.max(s0, s0 + i * w - (w - 3.5) / 2 + .02), b = Math.min(f.L, s0 + i * w + (w - 3.5) / 2 - .02); slab(k, f, a, b, 0, .06, 0, 1, stone, { finish: SURF.GRANITE }); if (near && i && i < n) slab(k, f, s0 + i * w - .07, s0 + i * w + .07, 0, .13, 1.7, 3.8, '#cfdcd6', { bottom: true }); }
    slab(k, f, s0, f.L, 0, .06, 5.15, 5.32, '#763b2b', { bottom: true });
  };
  const entrance = (k, f, h, z) => {
    const d = k.lod ? .05 : z, a = h.s - h.w / 2, b = h.s + h.w / 2;
    pane(k, f, a, b, 3.5, 5.2, '#8d9298', { d });
    k.wall(f.at(a, d), f.at(b, d), 0, 3.5, { wall: '#8a5a33', glass: '#3b2f26', refl: .25, bay: h.w / 4, floor: 3.5, win: [.62, .84], recess: .06, bars: [0, 4] });
    if (near) for (const y of [3.9, 4.35, 4.8]) pane(k, f, a, b, y - .015, y + .015, '#6d7277', { d: d + .02 });
  };
  low(S, 30.6, 6, -1); low(D, 0, 6, 3);
  openings(k, R, 0, R.L, 0, 30.6, [shopHole(R.L / 2, 1.8), hole(R.L / 2, 5.75, 1.8, 3.1), hole(R.L / 2, 9.95, 1.8, 3.1), ...tall.map(y => hole(R.L / 2, y + .2, 1.8, 2.7))], { ...spec, far: { ...spec.far, floor: 3.8 } });
  if (!far) tall.forEach(y => balcony(k, R, R.L / 2 + .1, 2, y + .15, 1.1));

  const wl = [[1.3, 2], [5.1, 3.1], [8.8, 2], [12, 2.1], [15.7, 3.1], [18.8, 1.9]];
  openings(k, Wf, 0, Wf.L, 13.6, 30.6, tall.flatMap(y => wl.map(([s, w]) => hole(s, y + .7, w, 2.2, [w > 2.5 ? 2 : 1, 1]))), { ...face, wall: pale, finish: SURF.NONE, far: { wall: pale, finish: SURF.NONE, bay: 3.4, floor: 3.4, win: [.7, .64] } });
  k.wall(Wf.at(0), Wf.at(Wf.L), 0, 13.6, { wall: pale, blank: true });
  const nl = [[3.4, 2], [6.7, 2], [9.7, 3, 1], [13.6, 2], [18.5, 2.8], [23.5, 2.9, 1], [27.6, 1.9], [31.1, 1.9], [34.1, 1.9], [38.2, 3, 1], [42.4, 2.7], [46.8, 2], [51.6, 3, 1], [56.6, 2.4]].map(([u, w, on]) => [x0 - u, w, on]);
  openings(k, N, 0, N.L, 20.4, 30.6, [20.4, 23.8, 27.2].flatMap((y, r) => nl.map(([s, w, on]) => on ? hole(s, y + .12, w, 2.8, [2, 1]) : hole(s, y + .75, w, 2.15, [w > 2.2 ? 2 : 1, 1]))), spec);
  k.wall(N.at(N.L - 5.6), N.at(N.L), 14.2, 20.4, { wall: brick, finish: SURF.BRICK, glass, bay: 2.8, floor: 3.1, win: [.64, .64], bars: [1, 1] });
  if (!far) for (const y of [23.95, 27.35]) for (const [s, w, on] of nl) if (on) balcony(k, N, s, w + .3, y, 1.3);
  if (!far) for (const y of [20.55, 23.95, 27.35, 30.75]) { balcony(k, S, 1.7, 3.2, y, 1.3); if (y > 21) balcony(k, N, N.L - 1.75, 3.2, y, 1.3); }

  const ring = [at(1, 22.6), at(x0, 22.6), at(x0, z3), at(84.2, z3), S2, S1, S0];
  k.roof(ring, 30.6, { floor: paver, wall: brick, height: .45, thick: .35, finish: SURF.BRICK, coping: '#6b6f78' });
  const pent = [[5.5, 23.9], [58.6, 23.9], [58.6, 24.7], [79.7, 24.7], [79.7, 27.2], [58.7, 41.2], [5.5, 41.2]].map(p => at(...p)), PS = A.side([5.5, 41.2], [58.7, 41.2]), PD = A.side([58.7, 41.2], [79.7, 27.2]), PN = A.side([58.6, 23.9], [5.5, 23.9]), PW = A.side([5.5, 23.9], [5.5, 41.2]), PE = A.side([79.7, 27.2], [79.7, 24.7]);
  for (const [f, bay] of [[PS, 2.4], [PD, 2.4], [PN, 2.4], [PW, 3.4], [PE, 2.4]]) k.wall(f.at(0), f.at(f.L), 30.6, 33.6, { wall: f === PW ? pale : metal, glass, refl: .4, bay, floor: 3, win: [.7, .58], recess: .12, bars: [1, 1] });
  k.cap(pent, 33.6, membrane, SURF.MEMBRANE);
  const by = 34.35;
  for (const a of [0, 14.7, 29.4, 44]) { monitor(k, PS, a, a + 6.2, 5.8, .95, 30.7, by); monitor(k, PN, PN.L - a - 6.2, PN.L - a, 5.8, .75, 30.7, by); }
  for (const a of [2.4, 17.2]) monitor(k, PD, a, a + 6, 4.6, .95, 30.7, by);
  if (far) return;
  for (const f of [PS, PN]) for (const [a, b] of [[6.2, 14.7], [20.9, 29.4], [35.6, 44]]) { const s0 = f === PS ? a : f.L - b, s1 = f === PS ? b : f.L - a; slab(k, f, s0, s1, -.3, .12, 33.45, 33.72, metal, { bottom: true }); }
  const Wr = A.side([1, 22.6], [1, 42.6]);
  for (const [a, b, c] of [[.5, 8.6, '#4c6137'], [10.4, 14.2, '#5b7040'], [15.2, 19.2, '#48603a']]) slab(k, Wr, a, b, -1, -.42, 30.62, 31.55, c, { finish: SURF.SHRUB });
  A.box(k, 1.5, 5.4, 32.7, 32.9, 30.6, 32.2, '#6b5548');
  for (const [u, v, r, c] of [[4.4, 31.6, .6, '#6c2f33'], [4.6, 38.4, .95, '#6d7a3a'], [4.5, 34.2, .5, '#4c6137']]) { const [x, z] = at(u, v); k.cyl(x, z, .1, .08, 30.6, 31.7, '#5a4636', { seg: 6 }); k.dome(x, z, r, 31.4, r * 1.7, c, { seg: 10, rings: 5, finish: SURF.SHRUB }); }
  const y = 33.6, box = (u0, u1, v0, v1, a, b, c, o) => A.box(k, u0, u1, v0, v1, a, b, c, o);
  for (const [u, v] of [[50.5, 32.4], [28.6, 32.2]]) { box(u - 1.6, u + 1.6, v - 1.1, v + 1.1, y + .5, y + 2.2, '#dddcd6', { bottom: true }); box(u - 1.4, u + 1.4, v - .9, v + .9, y, y + .5, '#55585c'); for (const e of [-.75, .75]) { const [x, z] = at(u + e, v); k.cyl(x, z, .55, .55, y + 2.2, y + 2.26, '#75706a', { seg: 10 }); } }
  for (const [u, v] of [[48.2, 27.6], [44.4, 28.4], [42.6, 28.8], [42.4, 27.4], [39.4, 27.8], [33, 28.6], [29.8, 28.6], [25, 28.6], [22.4, 28.4], [15.6, 28.6], [12.8, 27.6], [56, 35], [40, 36.4], [22.2, 35.8], [64, 30], [70, 28.2]]) { const [x, z] = at(u, v); k.cyl(x, z, .24, .24, y, y + .6, '#c3c1ba', { seg: 7 }); k.cyl(x, z, .4, .3, y + .6, y + .9, '#d3d1ca', { seg: 7 }); }
  const run = (pts, w, c) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]].map(p => { const [x, z] = at(p[0], p[1]); return [x, y + p[2], z]; }); beam(k, a, b, w, c); } };
  run([[17.6, 33.6, .6], [17.6, 35.4, 1.1], [15.2, 36.4, 1.1], [13.2, 35.2, 1.1], [12.4, 32.4, .6]], .7, '#a69c90');
  if (near) { run([[44.6, 33.4, .3], [42.6, 34.8, .3], [40, 33.2, .3], [37.4, 34.2, .3], [33.6, 33.8, .3]], .42, '#5a5d61'); run([[16.2, 31.2, .3], [11, 31.8, .3], [9.6, 33, .3]], .42, '#6b6e72'); run([[60.4, 30.6, .3], [62.8, 32.2, .3], [66, 29.6, .3]], .45, '#8d6a52'); }
  box(7.4, 9.4, 31.4, 33, y, y + .9, '#7f8285'); box(61, 63, 34, 35.6, y, y + 1.1, '#9a9c9d');

  const s = 3.5 * D.L / 6, w = 1.75, out = 4.7, P = (a, d, h) => xyz(D, s + a, d, h), taupe = '#77706a', nn = [D.n[0], 0, D.n[1]];
  k.poly([P(-w, .05, 3.55), P(-w, out, 3.35), P(0, out - 1.1, 4.1), P(0, .05, 4.25)], taupe, SURF.CANVAS, [-D.u[0], 1.6, -D.u[1]]);
  k.poly([P(w, .05, 3.55), P(w, out, 3.35), P(0, out - 1.1, 4.1), P(0, .05, 4.25)], taupe, SURF.CANVAS, [D.u[0], 1.6, D.u[1]]);
  k.poly([P(-w, out, 3.35), P(w, out, 3.35), P(0, out - 1.1, 4.1)], taupe, SURF.CANVAS, [D.n[0], 1.2, D.n[1]]);
  k.poly([P(-w, .05, 3.5), P(w, .05, 3.5), P(w, out, 3.3), P(-w, out, 3.3)], '#3f3b38', 0, [0, -1, 0]);
  for (const e of [-1, 1]) k.poly([P(e * w, .05, 3), P(e * w, out, 2.85), P(e * w, out, 3.35), P(e * w, .05, 3.55)], taupe, SURF.CANVAS, [D.u[0] * e, 0, D.u[1] * e]);
  for (const e of [-1, 1]) k.poly([P(e * (w - .03), .05, 3), P(e * (w - .03), out - .03, 2.85), P(e * (w - .03), out - .03, 3.32), P(e * (w - .03), .05, 3.5)], '#4a4541', 0, [-D.u[0] * e, 0, -D.u[1] * e]);
  k.poly([P(-w, out - .03, 2.85), P(w, out - .03, 2.85), P(w, out - .03, 3.32), P(-w, out - .03, 3.32)], '#4a4541', 0, [-D.n[0], 0, -D.n[1]]);
  k.poly([P(-w, out, 2.85), P(w, out, 2.85), P(w, out, 3.35), P(-w, out, 3.35)], taupe, SURF.CANVAS, nn);
  for (const e of [-1, 1]) for (const d of [.35, out - .15]) { const [x, z] = D.at(s + e * (w - .08), d); k.cyl(x, z, .045, .045, 0, 3.4, '#b9bbbb', { seg: 7, metal: true }); }
  if (near) {
    const draw = letters('ATELIER | 505', '#dcd6cb', { font: '500 # Georgia, serif', size: .7, stretch: 1.3 });
    for (const e of [-1, 1]) { const [x, z] = D.at(s + e * (w + .03), out / 2 + .3); k.sign(x, 3.17, z, 2.5, .3, [D.u[0] * e, D.u[1] * e], draw, { glow: .1, px: 256 }); }
    const [x, z] = D.at(s, out + .03); k.sign(x, 3.1, z, .9, .3, D.n, letters('505', '#dcd6cb', { font: '500 # Georgia, serif', size: .8 }), { glow: .1, px: 128 });
    for (const [a, d] of [[-2.5, out - .3], [2.5, out - .3], [-7.4, .7], [7.2, .7]]) { const [x, z] = D.at(s + a, d); k.cyl(x, z, .28, .4, 0, .85, '#8f9192', { seg: 10 }); k.dome(x, z, .5, .8, .6, '#5c6f3c', { seg: 8, rings: 4, finish: SURF.SHRUB }); }
  }
}

const F = [[75.3, -129.45], [78.7, -132.25], [82.1, -135], [85.6, -139.4], [89.2, -139.6], [91.7, -143.2], [96.3, -144.7], [99.3, -147.9], [102.5, -149], [100, -153], [99.4, -157.8], [97.9, -160.3], [97.8, -163.3]];
const B = [[68.85, -146.9], [70.7, -148.7], [74.2, -148.2], [77.3, -151.3], [82.1, -150.9], [84.2, -153.8], [87.3, -153.5], [88.7, -155.5], [91.4, -156.5], [92.4, -159.2], [93.8, -160.9], [94.7, -161.7], [95.6, -162.5]];
function calderwood(k) {
  const near = !k.lod, far = k.lod === 2, n = F.length, hf = i => i % 2 ? 13.6 : 14.3, hb = i => i % 2 ? 15.3 : 16.1, roof = '#c4c5c3', V = (p, y) => [p[0], y, p[1]];
  const back = (i, d) => { const p = F[i], q = B[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = Math.min(d, l * .8); return [p[0] + (q[0] - p[0]) / l * m, p[1] + (q[1] - p[1]) / l * m]; };
  for (let i = 0; i + 1 < n; i++) {
    k.poly([V(B[i], hb(i)), V(F[i], hf(i)), V(F[i + 1], hf(i + 1))], roof, SURF.MEMBRANE, [0, 1, 0]);
    k.poly([V(B[i], hb(i)), V(F[i + 1], hf(i + 1)), V(B[i + 1], hb(i + 1))], roof, SURF.MEMBRANE, [0, 1, 0]);
    const f = front(F[i], F[i + 1]), g = front(back(i, .45), back(i + 1, .45)), r = front(back(i, 1.5), back(i + 1, 1.5)), N = [f.n[0], 0, f.n[1]], a = Math.min(1.05, f.L * .22), tone = i % 2 ? '#9b9fa4' : '#7b8087', P = (s, d, y) => xyz(f, s, d, y);
    const quad = [[a, 4.9], [f.L - a, 4.9], [f.L, hf(i + 1)], [0, hf(i)]];
    k.poly(quad.map(([s, y]) => P(s, 0, y)), tone, 0, N);
    k.wall(r.at(0), r.at(r.L), 0, 4.9, { wall: '#2a2e31', glass: '#2f3d44', refl: .45, bay: 1.5, floor: 4.9, win: [.92, .93], recess: .06, bars: [0, 1] });
    if (far) continue;
    k.poly([V(g.at(0), 4.9), V(g.at(g.L), 4.9), V(g.at(g.L), hf(i + 1) - .05), V(g.at(0), hf(i) - .05)], '#27323a', 0, [g.n[0], 0, g.n[1]]);
    k.poly([V(r.at(0), 4.9), V(r.at(r.L), 4.9), V(F[i + 1], 4.9), V(F[i], 4.9)], '#8f9295', 0, [0, -1, 0]);
    k.poly([V(g.at(0), 4.92), V(g.at(g.L), 4.92), V(F[i + 1], 4.92), V(F[i], 4.92)], '#55595d', 0, [0, 1, 0]);
    slab(k, f, 0, f.L, -.05, .05, 4.72, 4.92, '#c9cbcd', { bottom: true });
    for (const [s0, s1, y1, e] of [[a, .0, hf(i), -1], [f.L - a, f.L, hf(i + 1), 1]]) k.poly([P(s0, 0, 4.92), P(s0, -.22, 4.92), P(s1, -.22, y1), P(s1, 0, y1)], '#8f9299', 0, [f.u[0] * e, -.1, f.u[1] * e]);
    if (near) for (let t = 1; t < 4; t++) { const lo = a + (f.L - 2 * a) * t / 4, hi = f.L * t / 4; k.poly([P(lo - .02, .012, 4.95), P(lo + .02, .012, 4.95), P(hi + .02, .012, hf(i) + (hf(i + 1) - hf(i)) * t / 4 - .05), P(hi - .02, .012, hf(i) + (hf(i + 1) - hf(i)) * t / 4 - .05)], i % 2 ? '#94989d' : '#73787e', 0, N); }
    const [c, d] = back(i + 1, .4); k.cyl(c, d, .11, .11, 0, 4.9, '#b6b8b9', { seg: 8 });
    beam(k, V(F[i], hf(i) + .02), V(F[i + 1], hf(i + 1) + .02), .2, '#dcdcd8');
    if (near && i % 2 === 0) for (const t of [.25, .5, .75]) { const p = [F[i][0] + (B[i][0] - F[i][0]) * t, F[i][1] + (B[i][1] - F[i][1]) * t]; k.cyl(p[0], p[1], .12, .12, 13.4, hf(i) + (hb(i) - hf(i)) * t + .12, '#7b6a5e', { seg: 6 }); }
  }
  const deck = 13.9, edge = at(.95, 42.6), end = at(31.4, 42.6);
  const side = front(B[0], F[0]); k.poly([V(B[0], 0), V(F[0], 0), V(F[0], hf(0)), V(B[0], hb(0))], pale, 0, [side.n[0], 0, side.n[1]]);
  if (!far) k.poly([V(side.at(0, -.03), 4.9), V(side.at(side.L, -.03), 4.9), V(side.at(side.L, -.03), hf(0) - .05), V(side.at(0, -.03), hb(0) - .05)], '#27323a', 0, [-side.n[0], 0, -side.n[1]]);
  const we = front(edge, B[0]); k.wall(edge, B[0], 0, deck + 1, { wall: pale, blank: true });
  k.cap([edge, end, ...B.slice().reverse()], deck, '#b3aa9c', SURF.CONCRETE);
  for (let i = 0; i + 1 < n; i++) { const f = front(B[i + 1], B[i]); k.poly([V(B[i + 1], deck), V(B[i], deck), V(B[i], hb(i)), V(B[i + 1], hb(i + 1))], '#c2c3c2', 0, [f.n[0], 0, f.n[1]]); }
  if (far) return;
  k.poly([V(we.at(0, -.2), deck), V(we.at(we.L, -.2), deck), V(we.at(we.L, -.2), deck + 1), V(we.at(0, -.2), deck + 1)], pale, 0, [-we.n[0], 0, -we.n[1]]); k.poly([V(we.at(0), deck + 1), V(we.at(we.L), deck + 1), V(we.at(we.L, -.2), deck + 1), V(we.at(0, -.2), deck + 1)], coping, 0, [0, 1, 0]);
  for (const [u, v, r, h, c] of [[8.2, 45.4, .7, 1.2, '#5b7040'], [11.4, 45, 1.25, 2.2, '#5f2b30'], [14.8, 44.6, .8, 1.3, '#566b3c'], [18.8, 45.2, .9, 1.5, '#4c6137'], [23, 44.4, .8, 1.4, '#607643'], [5.4, 47, .6, 1, '#7a8a45']]) { const [x, z] = at(u, v); k.cyl(x, z, r * .5, r * .62, deck, deck + .6, '#8a8178', { seg: 10 }); k.dome(x, z, r, deck + .55, h, c, { seg: 10, rings: 5, finish: SURF.SHRUB }); }
  const m = [[76.1, -128.75], [80.6, -129.5], [83, -131.8], [82.35, -134.3]];
  for (let i = 0; i < 3; i++) { const f = front(m[i], m[i + 1]); k.wall(m[i], m[i + 1], 0, 4.6, { wall: '#2a2e31', glass: '#31424a', refl: .45, bay: 1.3, floor: 4.6, win: [.9, .94], recess: .08, bars: [0, 1] }); slab(k, f, 0, f.L, -.2, .14, 4.6, 6.4, '#d6d7d6', { bottom: true }); }
  k.cap([...m, F[2], F[0]], 6.34, roof, SURF.MEMBRANE);
  if (near) { const f = front(m[0], m[1]), p = f.at(f.L / 2, .17); k.sign(p[0], 5.5, p[1], 4.2, .62, f.n, letters('CALDERWOOD PAVILION', '#3c4247', { font: '700 # Arial, sans-serif', size: .7, stretch: 1.2 }), { glow: .1, px: 512 }); }
}

function atelier(k) { tremont(k); warren(k); courtyard(k); tower(k); calderwood(k); }
const block = [[51.9, -192.1], [66.6, -152.2], [95.6, -162.5], [122.2, -172.4], [139.8, -195.9], [143.8, -199.4], [142.3, -203.7], [135, -223.9], [106, -213.8]];
const pavilion = [[75.3, -128.3], [83.2, -131.6], [82.1, -135], [85.6, -139.4], [89.2, -139.6], [91.7, -143.2], [96.3, -144.7], [99.3, -147.9], [102.5, -149], [100, -153], [99.4, -157.8], [97.9, -160.3], [97.8, -163.3], [95.6, -162.5], [66.6, -152.2], [68.6, -146.9]];
export const atelier505 = [{ name: 'Atelier 505', home: 'southend', outline: [block, pavilion], height: 47.9, wide: true, ghost: true, error: [.12, .7, 3], build: atelier }];
