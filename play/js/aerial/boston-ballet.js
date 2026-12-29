import { SURF, beam, reveal } from './kit.js';
import { front, xyz, pane, slab } from './shop-parts.js';
import { archBand } from './theatres-parts.js';
import { archway } from './arch-parts.js';

export function openings(k, f, s0, s1, y0, y1, holes, { wall, finish = SURF.BRICK, depth = .26, frame = '#23272a', glass = '#3a5358', refl = .34, bars = [2, 1], soffit = wall, far = null } = {}) {
  const N = [f.n[0], 0, f.n[1]], P = (s, d, y) => xyz(f, s, d, y);
  if (k.lod === 2 && far) return k.wall(f.at(s0), f.at(s1), y0, y1, { wall, finish, glass, refl, bars: [0, 0], recess: .2, ...far });
  const cut = holes.filter(h => h.panel || k.lod === 0), ys = [...new Set([y0, y1, ...cut.flatMap(h => [h.y, h.y + h.h])].map(v => +Math.min(y1, Math.max(y0, v)).toFixed(3)))].sort((a, b) => a - b);
  const quad = (a, b, c, d) => { if (b - a > .005) k.poly([P(a, 0, c), P(b, 0, c), P(b, 0, d), P(a, 0, d)], wall, finish, N); };
  for (let i = 1; i < ys.length; i++) {
    const c = ys[i - 1], d = ys[i], m = (c + d) / 2;
    let s = s0;
    for (const h of cut.filter(h => h.y < m && h.y + h.h > m).sort((p, q) => p.s - q.s)) { quad(s, h.s - h.w / 2, c, Math.min(y1, d + .003)); s = h.s + h.w / 2; }
    quad(s, s1, c, Math.min(y1, d + .003));
  }
  for (const h of holes) {
    if (h.panel) continue;
    const a = h.s - h.w / 2, b = h.s + h.w / 2, c = h.y, d = h.y + h.h, z = -(h.depth || depth);
    const tint = h.glass || glass, edge = h.frame || frame, div = h.bars || bars;
    if (k.lod === 2) { pane(k, f, a, b, c, d, h.flat || '#39474d', { d: .06 }); continue; }
    if (!k.lod) for (const [q, n] of [[[[a, c], [a, d]], [f.u[0], 0, f.u[1]]], [[[b, c], [b, d]], [-f.u[0], 0, -f.u[1]]], [[[a, c], [b, c]], [0, 1, 0]], [[[a, d], [b, d]], [0, -1, 0]]])
      k.poly([P(q[0][0], 0, q[0][1]), P(q[1][0], 0, q[1][1]), P(q[1][0], z, q[1][1]), P(q[0][0], z, q[0][1])], h.soffit || soffit, finish, n);
    if (h.fill) { h.fill(k, f, h, z); continue; }
    const g = k.lod ? .05 : z;
    k.wall(f.at(a, g), f.at(b, g), c, d, { wall: edge, glass: tint, refl, bay: h.w, floor: h.h, win: [1 - .12 / h.w, 1 - .12 / h.h], recess: .06, bars: div, seed: Math.abs(Math.round(h.s * 7 + h.y * 13)) % 83 + 1 });
  }
}

const L = 30.26, T = 38.2, H = 24.8, E = 20.4, C = L / 2;
const F = front([-22.6, -165.2], [-11.9, -136.9]), at = (s, t) => F.at(s, -t);
const brick = '#983c32', white = '#e4dfd4', stone = '#d9d2c4', roof = '#4c4f56', glass = '#3b4a52', dark = '#23282d', unit = '#cfccc2';
const half = [[0, 20.65], [.9, 20.75], [1.8, 21.15], [2.6, 21.9], [3.2, 22.9], [3.6, 24], [3.8, 25.3], [7.3, 25.5], [7.36, 26.1], [9.2, 26.35], [11, 26.95], [12.6, 27.7], [13.7, 28.15], [14.2, 28.3], [C, 28.6]];

function ballet(k) {
  const near = !k.lod, far = k.lod === 2, gable = far ? half.filter((_, i) => [0, 2, 4, 6, 7, 8, 11, 14].includes(i)) : half;
  const top = [...gable, ...gable.slice(0, -1).reverse().map(([s, y]) => [L - s, y])];
  const grid = (f, s, y, w, h, cols, rows, d) => {
    if (!near) return;
    for (let i = 1; i < cols; i++) { const x = s - w / 2 + w * i / cols; pane(k, f, x - .035, x + .035, y, y + h, white, { d: d + .04 }); }
    for (let j = 1; j < rows; j++) { const v = y + h * j / rows; pane(k, f, s - w / 2, s + w / 2, v - .035, v + .035, white, { d: d + .045 }); }
  };
  const win = (s, y, w, h, cols, rows, ring = false) => ({ s, y, w, h, bars: k.lod ? [cols - 1, rows - 1] : [0, 0], frame: white, glass, cols, rows, ring });
  const side = (f, s0, s1, y0, y1, list) => {
    openings(k, f, s0, s1, y0, y1, list, { wall: brick, glass, frame: white, refl: .3, depth: .22 });
    if (far) return;
    for (const h of list) {
      if (h.panel) continue;
      grid(f, h.s, h.y, h.w, h.h, h.cols, h.rows, -.22);
      const e = h.ring ? .22 : 0;
      if (h.ring) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * h.w / 2, b * h.h / 2]), o = q.map(([a, b]) => [a + Math.sign(a) * e, b + Math.sign(b) * e]); reveal(k, (u, v, d) => xyz(f, h.s + u, d, h.y + h.h / 2 + v), f.n, o, q, near ? 0 : .05, .07, white); }
      else slab(k, f, h.s - h.w / 2 - .06, h.s + h.w / 2 + .06, 0, .09, h.y - .16, h.y, white);
    }
  };
  const round = (f, s, y, r) => {
    const n = far ? 8 : near ? 24 : 12, N = [f.n[0], 0, f.n[1]], P = (q, d) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return xyz(f, s + Math.cos(a) * q, d, y + Math.sin(a) * q); });
    k.poly(P(r + (far ? .15 : 0), .05), far ? '#66706f' : '#46565e', 0, N);
    if (far) return;
    archBand(k, f, s, y, r, r + .26, 0, .15, white, { seg: near ? 24 : 20, a1: Math.PI * 2 });
    pane(k, f, s - .05, s + .05, y - r, y + r, white, { d: .09 }); pane(k, f, s - r, s + r, y - .05, y + .05, white, { d: .1 });
  };
  const diamond = (s, y, r) => {
    const q = [[0, -r], [r, 0], [0, r], [-r, 0]], N = [F.n[0], 0, F.n[1]];
    k.poly(q.map(([a, b]) => xyz(F, s + a, .05, y + b)), dark, 0, N);
    if (far) return;
    reveal(k, (u, v, d) => xyz(F, s + u, d, y + v), F.n, q.map(p => p.map(v => v * 1.24)), q, 0, .14, white);
    pane(k, F, s - .05, s + .05, y - r, y + r, white, { d: .09 }); pane(k, F, s - r, s + r, y - .05, y + .05, white, { d: .1 });
  };
  const lunette = (f, s, y, r, trim) => {
    archway(k, f, s - r - .5, s + r + .5, y - .5, y + r + .6, { w: 2 * r, spring: y, rise: r, sill: y, depth: .25, colour: brick, finish: SURF.BRICK, seg: 12, rim: trim ? { w: .22, colour: white, out: .08 } : null, soffit: white, fill: { wall: white, glass, refl: .3, bay: 2 * r + .2, floor: r, win: [.97, .96], recess: .05, bars: near ? [0, 0] : [6, 2] } });
    if (near) {
      for (let i = 1; i < 7; i++) { const x = -r + 2 * r * i / 7; pane(k, f, s + x - .035, s + x + .035, y, y + Math.sqrt(r * r - x * x), white, { d: -.2 }); }
      for (const v of [r * .36, r * .7]) { const x = Math.sqrt(r * r - v * v); pane(k, f, s - x, s + x, y + v - .035, y + v + .035, white, { d: -.195 }); }
    }
    if (!far) slab(k, f, s - r - .1, s + r + .1, 0, .1, y - .18, y, white);
  };
  const hole = (s, y, r) => ({ s, y: y - .5, w: 2 * r + 1, h: r + 1.1, panel: true });

  const m = s => L - s, both = (s, ...r) => [win(s, ...r), win(m(s), ...r)];
  side(F, 0, L, 0, 19.7, [
    ...both(7.8, 15.1, 1.75, 2, 2, 2, true), ...both(13.4, 15.2, 1.4, 1.85, 2, 2),
    ...both(2.75, 9.6, 1.45, 3.4, 2, 4), ...both(7.85, 9.6, 3.1, 3.4, 4, 4), ...both(13.35, 10.1, 1.75, 1.95, 2, 2, true),
    ...both(2.75, 6.1, 1.8, 1.9, 2, 2, true), ...both(7.85, 6.1, 1.8, 1.9, 2, 2, true),
    ...both(1.95, 1.7, 1.2, 2.6, 2, 3), ...both(3.7, 1.7, 1.2, 2.6, 2, 3), ...both(6.95, 1.7, 1.2, 2.6, 2, 3), ...both(8.75, 1.7, 1.2, 2.6, 2, 3),
    { s: C, y: 0, w: 5.3, h: 8.1, panel: true }
  ]);
  for (const s of [2.8, m(2.8)]) round(F, s, 16.1, 1);
  const N = [F.n[0], 0, F.n[1]], up = (a, b, y) => { const p = [...top], hit = s => { for (let i = 1; i < p.length; i++) if (s <= p[i][0] + 1e-6) { const [a, b] = [p[i - 1], p[i]]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0] || 1); } return p[p.length - 1][1]; }; const q = [[a, hit(a)], ...p.filter(v => v[0] > a + .01 && v[0] < b - .01), [b, hit(b)]]; for (let i = 1; i < q.length; i++) k.poly([xyz(F, q[i - 1][0], 0, y), xyz(F, q[i][0], 0, y), xyz(F, q[i][0], 0, q[i][1]), xyz(F, q[i - 1][0], 0, q[i - 1][1])], brick, SURF.BRICK, N); };
  up(0, C - 3.9, 19.7); up(C + 3.9, L, 19.7); up(C - 3.9, C + 3.9, 24.4);
  archway(k, F, C - 3.9, C + 3.9, 19.7, 24.4, { w: 6, spring: 20.4, rise: 3, sill: 19.95, depth: 1, colour: brick, finish: SURF.BRICK, seg: 16, soffit: white, rim: { w: .5, colour: white, out: .16 }, fill: { wall: white, glass, refl: .3, bay: 3.1, floor: 3.45, win: [.9, .92], recess: .05, bars: near ? [0, 0] : [4, 3] } });
  if (!far) {
    for (const e of [-1, 1]) slab(k, F, e < 0 ? C - 3.5 : C + 3, e < 0 ? C - 3 : C + 3.5, 0, .16, 19.95, 20.4, white);
    k.box(...F.at(C, -.75), .42, .42, 19.95, 23.3, white, { rot: F.rot });
    if (near) for (const e of [-1, 1]) { for (const x of [.55, 1.05, 1.65, 2.25]) pane(k, F, C + e * x - .04, C + e * x + .04, 19.95, 20.4 + Math.sqrt(9 - x * x), white, { d: -.94 }); for (const v of [20.75, 21.6, 22.45]) pane(k, F, C + Math.min(0, e * 2.95), C + Math.max(0, e * 2.95), v - .04, v + .04, white, { d: -.93 }); }
    const n = near ? 10 : 5, bow = i => { const x = -3.15 + 6.3 * i / n; return [C + x, .35 + 1.15 * (1 - (x / 3.15) ** 2)]; }, P = (i, y, o = 0) => { const [s, d] = bow(i); return xyz(F, s, d + o, y); };
    k.poly([xyz(F, C - 3.15, 0, 19.95), ...Array.from({ length: n + 1 }, (_, i) => P(i, 19.95)), xyz(F, C + 3.15, 0, 19.95)], stone, 0, [0, 1, 0]);
    k.poly([xyz(F, C - 3.15, 0, 19.6), ...Array.from({ length: n + 1 }, (_, i) => P(i, 19.6)), xyz(F, C + 3.15, 0, 19.6)], white, 0, [0, -1, 0]);
    for (let i = 0; i < n; i++) {
      const a = P(i, 19.6), b = P(i + 1, 19.6), o = [-(b[2] - a[2]), 0, b[0] - a[0]];
      k.poly([a, b, P(i + 1, 19.95), P(i, 19.95)], white, 0, o);
      beam(k, P(i, 21), P(i + 1, 21), .1, white); beam(k, P(i, 20.12), P(i + 1, 20.12), .07, white);
      if (near) { beam(k, P(i, 20.12), P(i + 1, 21), .045, white); beam(k, P(i, 21), P(i + 1, 20.12), .045, white); beam(k, P(i, 19.95), P(i, 21), .06, white); }
    }
    for (const s of [C - 3.15, C + 3.15]) for (const y of [20.12, 21]) beam(k, xyz(F, s, 0, y), xyz(F, s, .35, y), .08, white);
  }
  for (const s of [7.6, m(7.6)]) diamond(s, 21.6, 1.3);
  if (!far) {
    for (const s of [C - 3.45, C, C + 3.45]) k.poly(Array.from({ length: near ? 14 : 8 }, (_, i) => { const a = i / (near ? 14 : 8) * Math.PI * 2; return xyz(F, s + Math.cos(a) * .36, .05, 14 + Math.sin(a) * .36); }), white, 0, N);
    for (const e of [-1, 1]) {
      for (const [x, y] of [[10.2, 23.1], [10.8, 21.2], [12.1, 19.6], [14, 18.7]]) k.poly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return xyz(F, C + e * x + Math.cos(a) * .24, .05, y + Math.sin(a) * .24); }), white, 0, N);
      for (const [x, y] of [[.7, 24.5], [2.2, 24.05], [3.3, 23.15], [4.25, 22]]) k.poly([[0, -.22], [.22, 0], [0, .22], [-.22, 0]].map(([a, b]) => xyz(F, C + e * x + a, .05, y + b)), white, 0, N);
      const a = e < 0 ? 0 : L - 5.1;
      slab(k, F, a, a + 5.1, 0, .12, 13.85, 14.1, white, { bottom: true });
      for (const [p, q] of [[4.4, 6.2], [9.5, C - 3.4]]) slab(k, F, e < 0 ? p : m(q), e < 0 ? q : m(p), 0, .1, 4.5, 4.66, white);
    }
  }
  for (let i = 1; i < top.length; i++) {
    const [a, b] = [top[i - 1], top[i]], low = (a[0] + b[0]) / 2 < 3.8 || (a[0] + b[0]) / 2 > L - 3.8 ? E : H, d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l], P = (p, t, v) => xyz(F, p[0] + n[0] * v, t, p[1] + n[1] * v), U = [F.u[0] * n[0], n[1], F.u[1] * n[0]];
    k.poly([xyz(F, a[0], -.45, low), xyz(F, b[0], -.45, low), xyz(F, b[0], -.45, b[1]), xyz(F, a[0], -.45, a[1])], brick, SURF.BRICK, N.map(v => -v));
    k.poly([P(a, .14, .1), P(b, .14, .1), P(b, -.55, .1), P(a, -.55, .1)], stone, 0, U);
    if (far) continue;
    k.poly([P(a, .14, -.22), P(b, .14, -.22), P(b, .14, .1), P(a, .14, .1)], stone, 0, N);
    k.poly([P(a, -.55, -.22), P(b, -.55, -.22), P(b, -.55, .1), P(a, -.55, .1)], stone, 0, N.map(v => -v));
    if (near) k.poly([P(a, 0, -.22), P(b, 0, -.22), P(b, .14, -.22), P(a, .14, -.22)], stone, 0, U.map(v => -v));
  }
  if (!far) {
    const cap = [[.45, 28.12], [.74, 28.36], [.74, 28.9], [.48, 29.3], [-.48, 29.3], [-.74, 28.9], [-.74, 28.36], [-.45, 28.12]], P = ([a, v], d) => xyz(F, C + a, d, v);
    k.poly(cap.map(p => P(p, .2)), stone, 0, N); k.poly(cap.map(p => P(p, -.62)), stone, 0, N.map(v => -v));
    cap.forEach((p, i) => { const q = cap[(i + 1) % cap.length], x = q[1] - p[1], v = p[0] - q[0]; k.poly([P(p, .2), P(q, .2), P(q, -.62), P(p, -.62)], stone, 0, [F.u[0] * x, v, F.u[1] * x]); });
  }

  const inner = 1.35;
  k.wall(F.at(C - 2.65, -inner), F.at(C + 2.65, -inner), 0, 4.7, { wall: '#39423f', glass: '#2c3a41', refl: .25, bay: 1.325, floor: 4.7, win: [.86, .92], recess: .06, bars: [0, 1] });
  k.wall(F.at(C - 2.65, -.4), F.at(C + 2.65, -.4), 5.7, 8.1, { wall: white, glass, refl: .3, bay: 2.65, floor: 2.4, win: [.88, .86], recess: .06, bars: [3, 1] });
  const Pf = (s, d, y) => xyz(F, s, d, y);
  k.poly([Pf(C - 2.65, -.4, 4.7), Pf(C + 2.65, -.4, 4.7), Pf(C + 2.65, -.4, 5.7), Pf(C - 2.65, -.4, 5.7)], stone, 0, N);
  if (!far) {
    for (const e of [-1, 1]) k.poly([Pf(C + e * 2.65, -inner, 0), Pf(C + e * 2.65, 0, 0), Pf(C + e * 2.65, 0, 8.1), Pf(C + e * 2.65, -inner, 8.1)], stone, SURF.LIMESTONE, [-e * F.u[0], 0, -e * F.u[1]]);
    k.poly([Pf(C - 2.65, -inner, 4.7), Pf(C + 2.65, -inner, 4.7), Pf(C + 2.65, 0, 4.7), Pf(C - 2.65, 0, 4.7)], stone, 0, [0, -1, 0]);
    k.poly([Pf(C - 2.65, -.4, 8.1), Pf(C + 2.65, -.4, 8.1), Pf(C + 2.65, 0, 8.1), Pf(C - 2.65, 0, 8.1)], stone, 0, [0, -1, 0]);
    k.poly([Pf(C - 2.65, -.4, 5.7), Pf(C + 2.65, -.4, 5.7), Pf(C + 2.65, 0, 5.7), Pf(C - 2.65, 0, 5.7)], stone, 0, [0, 1, 0]);
    k.box(...F.at(C, -.12), .4, .4, 5.7, 8.1, white, { rot: F.rot });
    slab(k, F, C - 3.4, C + 3.4, 0, .16, 8.1, 8.85, stone, { finish: SURF.LIMESTONE, bottom: true });
    for (const e of [-1, 1]) for (let i = 0; i < 9; i++) { const w = i % 2 ? .62 : .9, a = C + e * 2.65; slab(k, F, e < 0 ? a - w : a, e < 0 ? a : a + w, 0, .16, i * .9, i * .9 + .9, stone, { finish: SURF.LIMESTONE }); }
    const n = near ? 12 : 6, m2 = near ? 4 : 2, Q = (i, j) => { const a = Math.PI * i / n, r = Math.cos(j / m2 * Math.PI / 2), v = Math.sin(j / m2 * Math.PI / 2); return Pf(C - Math.cos(a) * 2.6 * r, .02 + Math.sin(a) * 2.1 * r, 4.35 + v * 1.3); };
    for (let i = 0; i < n; i++) for (let j = 0; j < m2; j++) { const a = Math.PI * (i + .5) / n, x = -Math.cos(a), z = Math.sin(a), o = [F.u[0] * x + F.n[0] * z, .6 + j * .8, F.u[1] * x + F.n[1] * z], q = [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)]; k.poly(j === m2 - 1 ? q.slice(0, 3) : q, dark, SURF.CANVAS, o); }
    k.poly(Array.from({ length: n + 1 }, (_, i) => Q(i, 0)), '#1b1e21', 0, [0, -1, 0]);
    for (const e of [-1, 1]) k.cyl(...F.at(C + e * 2.05, .95), .06, .06, 0, 4.4, '#8d8f8c', { seg: 6 });
    slab(k, F, C - 2.65, C + 2.65, -inner, .5, 0, .14, '#a9a49b');
  }

  const S = front(at(L, 0), at(L, T)), B = front(at(L, T), at(0, T)), A = front(at(0, T), at(0, 0)), n = t => T - t;
  const back = 13.2, lun = [19.2, 26.85, 34.4], sl = [26.3, 33.7], bl = [4.2, 11.5, 18.8, 26.06];
  side(A, 0, n(back), 19.4, H, lun.map(t => hole(n(t), 19.95, 2.55)));
  side(A, 0, T, 0, 19.4, [
    win(n(17.5), 14.7, 1.5, 3.6, 2, 4), win(n(20.9), 14.7, 1.5, 3.6, 2, 4), win(n(26.85), 14.7, 3.1, 3.6, 4, 4), win(n(34.3), 14.7, 3.1, 3.6, 4, 4), win(n(14.4), 17.2, .95, .95, 1, 1, true), win(n(10.7), 15.1, 1.75, 2, 2, 2, true), win(n(6.75), 15.1, 1.75, 2, 2, 2, true),
    win(n(19.2), 9.6, 3.1, 3.4, 4, 4), win(n(25.4), 9.6, 1.45, 3.4, 2, 4), win(n(28.4), 9.6, 1.45, 3.4, 2, 4), win(n(32.8), 9.6, 1.45, 3.4, 2, 4), win(n(35.8), 9.6, 1.45, 3.4, 2, 4), win(n(10.8), 9.6, 1.45, 3.4, 2, 4), win(n(6.75), 9.6, 1.45, 3.4, 2, 4), win(n(2.9), 9.6, 1.45, 3.4, 2, 4),
    win(n(17.6), 4.2, 1.45, 3.3, 2, 4), win(n(20.8), 4.2, 1.45, 3.3, 2, 4), win(n(26.85), 4.2, 3.1, 3.3, 4, 4), win(n(34.3), 4.2, 3.1, 3.3, 4, 4), win(n(10.8), 6.1, 1.8, 1.9, 2, 2, true), win(n(6.75), 6.1, 1.8, 1.9, 2, 2, true), win(n(2.9), 6.1, 1.8, 1.9, 2, 2, true),
    win(n(19.2), .9, 4.2, 1.7, 6, 2), win(n(26.85), .9, 4.2, 1.7, 6, 2), win(n(34.3), .9, 4.2, 1.7, 6, 2)]);
  side(A, n(back), T, 19.4, E, []);
  side(S, back, T, 19.4, H, [win(17.3, 20.1, 1.6, 2.1, 2, 2), win(20.6, 20.1, 1.6, 2.1, 2, 2), ...sl.map(t => hole(t, 19.95, 2.55))]);
  side(S, 0, back, 19.4, E, []);
  side(S, 0, T, 0, 19.4, [
    win(17.3, 14.6, 1.5, 3.7, 2, 4), win(20.6, 14.6, 1.5, 3.7, 2, 4), win(6.3, 15.1, 1.75, 2, 2, 2, true),
    win(18.95, 9.5, 3.1, 3.5, 4, 4), win(24.5, 9.5, 1.45, 3.5, 2, 4), win(27.5, 9.5, 1.45, 3.5, 2, 4), win(33.7, 9.5, 3.1, 3.5, 4, 4), win(3.1, 9.6, 1.45, 3.4, 2, 4), win(6.5, 9.6, 1.45, 3.4, 2, 4),
    win(17.4, 4.2, 1.45, 3.3, 2, 4), win(20.4, 4.2, 1.45, 3.3, 2, 4), win(25.8, 4.2, 2.9, 3.3, 4, 4), win(33.7, 4.2, 2.9, 3.3, 4, 4), win(6.4, 6.1, 1.8, 1.9, 2, 2, true), win(2.9, 6.1, 1.8, 1.9, 2, 2, true),
    win(18.95, 1, 4.3, 1.6, 6, 2), win(25.8, 1, 4.3, 1.6, 6, 2), win(33.7, 1, 4.3, 1.6, 6, 2)]);
  side(B, 0, L, 0, 19.4, []); side(B, 0, L, 19.4, H, bl.map(s => hole(s, 20.2, 2.4)));
  lun.forEach(t => lunette(A, n(t), 19.95, 2.55, true)); sl.forEach(t => lunette(S, t, 19.95, 2.55, false)); bl.forEach(s => lunette(B, s, 20.2, 2.4, false));
  round(A, n(2.85), 16.1, 1); round(S, 2.9, 16.1, 1);
  if (!far) { slab(k, A, n(5.3), n(0), 0, .12, 13.85, 14.1, white, { bottom: true }); slab(k, S, 0, 5.3, 0, .12, 13.85, 14.1, white, { bottom: true }); for (const t of [15.9, 21.95]) slab(k, S, t - .55, t + .55, .1, .6, 4.5, 5.5, '#d4d2ca', { bottom: true }); }

  const seg = far ? 2 : near ? 8 : 4, curve = (s0, s1, t0, t1) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * Math.PI / 2; return [s1 - Math.cos(a) * (s1 - s0), t0 - Math.sin(a) * (t0 - t1)]; });
  const wrap = (s0, s1, t0, t1) => { const l = curve(s0, s1, t0, t1); return [[s0, back], ...l, ...[...l].reverse().map(([s, t]) => [L - s, t]), [L - s0, back]]; };
  k.cap([[0, .44], [L, .44], [L, back], [0, back]].map(p => at(...p)), E, '#a8a294', SURF.CONCRETE);
  const core = wrap(.3, 4.1, 7.2, .5);
  for (let i = 1; i < core.length; i++) {
    const a = core[i - 1], b = core[i]; if (a[1] < .6 && b[1] < .6 && b[0] - a[0] > 5) continue;
    const p = at(...b), q = at(...a), [x, y] = (i <= core.length / 2) ? [q, p] : [q, p];
    k.wall(x, y, E, 21.55, brick && { wall: brick, finish: SURF.BRICK, blank: true });
    k.wall(x, y, 21.55, 24.35, { wall: white, glass, refl: .3, bay: 1.3, floor: 2.8, win: [.84, .84], recess: .1, bars: [1, 2] });
  }
  k.wall(at(0, back), at(L, back), E, H, { wall: brick, finish: SURF.BRICK, blank: true });
  const over = [[-.12, T + .1], [-.12, back], ...wrap(-1.15, 3.95, 6.6, .46), [L + .12, back], [L + .12, T + .1]].map(p => at(...p));
  k.prism(over, 24.35, H + .1, white, false); k.cap(over, H + .1, roof, SURF.MEMBRANE); k.cap(over, 24.35, '#c9c5bb', 0, true);
  if (!far) for (const f of [front(at(.12, 6.9), at(.12, .5)), front(at(L - .12, .5), at(L - .12, 6.9))]) {
    slab(k, f, 0, f.L, -.12, .16, E - .15, E + .2, white, { bottom: true });
    beam(k, xyz(f, 0, 0, 21.4), xyz(f, f.L, 0, 21.4), .08, white); beam(k, xyz(f, 0, 0, 20.75), xyz(f, f.L, 0, 20.75), .06, white);
    const c = near ? 8 : 3;
    for (let i = 0; i < c; i++) { const a = f.L * i / c, b = f.L * (i + 1) / c; beam(k, xyz(f, b, 0, E), xyz(f, b, 0, 21.4), .06, white); if (near) { beam(k, xyz(f, a, 0, 20.75), xyz(f, b, 0, 21.4), .04, white); beam(k, xyz(f, a, 0, 21.4), xyz(f, b, 0, 20.75), .04, white); } }
  }

  const y = H + .1, box = (s0, s1, t0, t1, y0, y1, c) => k.box(...at((s0 + s1) / 2, (t0 + t1) / 2), s1 - s0, t1 - t0, y0, y1, c, { rot: F.rot, bottom: near && y0 > y });
  const lift = far ? y : y + .35;
  box(12.1, 22.9, 9.9, 12.4, lift, 28.3, unit); box(22.9, 26.6, 10.1, 12.2, lift, 26.9, '#80675b'); box(12.3, 15.3, 13.9, 15.9, lift, 27.5, '#c3b6a6'); box(19.7, 28.1, 20.3, 22.8, lift, 27.9, unit);
  if (far) return;
  box(19.7, 21.4, 17.8, 20, y, 26.6, '#b9b8b3'); box(24.4, 26.3, 24, 25.4, y, 26.2, '#a9a9a4');
  for (const [a, b, c, d] of [[12.4, 26.3, 10.2, 12.1], [12.6, 15, 14.1, 15.7], [20, 27.8, 20.6, 22.5]]) box(a, b, c, d, y, lift, '#5b5d5e');
  for (const s of [11.3, 14.4, 17.5, 20.6]) { box(s - .7, s + .7, 1.4, 4, y, y + .35, '#c9c3b8'); k.poly([[-.62, 1.5], [.62, 1.5], [.62, 3.9], [-.62, 3.9]].map(([a, t]) => { const p = at(s + a, t); return [p[0], y + .37, p[1]]; }), '#93715c', 0, [0, 1, 0]); }
  for (const [s, t, r] of [[8.6, 9.6, .7], [9.8, 10.2, .5], [26.8, 8.4, .6], [27.6, 15.4, .7], [16.8, 21, .45], [22, 5.6, .4]]) box(s - r, s + r, t - r, t + r, y, y + .5, '#d2d0c9');
  for (const [s, t, top] of [[13.2, 10.9, 28.3], [15, 10.9, 28.3], [23.4, 21.5, 0], [25.2, 21.5, 27.9], [27, 21.5, 27.9]]) if (top) { const c = at(s, t); k.cyl(...c, .8, .8, top, top + .12, '#6f6a64', { seg: 12 }); }
  if (near) {
    for (const o of [0, .35]) { const p = at(7.6 + o, 22), q = at(7.6 + o, 14.8 + o), r = at(12.3, 14.8 + o); beam(k, [p[0], y + .3, p[1]], [q[0], y + .3, q[1]], .14, '#c4c3be'); beam(k, [q[0], y + .3, q[1]], [r[0], y + .3, r[1]], .14, '#c4c3be'); }
    const v = at(7.7, 22.3); k.cyl(...v, .3, .3, y, y + 2, '#b9bab8', { seg: 8 }); k.cyl(...v, .5, .5, y + 2, y + 2.3, '#cbccca', { seg: 8 });
    for (let t = 16; t < T; t += 3.1) { const p = at(.4, t), q = at(L - .4, t), n = [F.n[0] * .05, F.n[1] * .05]; k.poly([[p[0] - n[0], y + .015, p[1] - n[1]], [q[0] - n[0], y + .015, q[1] - n[1]], [q[0] + n[0], y + .015, q[1] + n[1]], [p[0] + n[0], y + .015, p[1] + n[1]]], '#62656b', 0, [0, 1, 0]); }
  }
}
const ring = [[24.1, -150], [-11.9, -136.9], [-22.6, -165.2], [13.4, -178.2]];
export const bostonBallet = [{ name: 'Boston Ballet', home: 'southend', outline: [ring], height: 29.4, wide: true, ghost: true, error: [.12, .7, 3], build: ballet }];
