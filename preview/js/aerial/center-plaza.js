import { SURF, beam, tidy } from './kit.js';
import { nightOnly } from './hub.js';
import { Shop, paint, facing, along, front, xyz, CAFE, SHELVES, rect, rim } from './northend-parts.js';

const C = [-438.92, 65.5], RO = 186.48, RI = 158.2, A0 = 18.6, A1 = -63.1, BAYS = 22, DEEP = 5.2, BACK = RO - DEEP;
const BASE = 9.2, STOREY = 3.75, TOP = BASE + 7 * STOREY, SOFFIT = 7.2, PORTAL = 14;
const at = (r, j) => { const a = (A0 + (A1 - A0) * j / BAYS) * Math.PI / 180; return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; };
const line = (r, i = 0, j = BAYS) => Array.from({ length: j - i + 1 }, (_, n) => at(r, i + n));
const ring = (o, i, a = 0, b = BAYS) => [...line(o, a, b), ...line(i, a, b).reverse()];
const SHELL = ring(RO, RI);

const brick = '#7d4a40', cast = '#bdb4a6', castDark = '#a59c90', grey = '#5a5860', greyLit = '#6b6972', soffit = '#cbc5b9', black = '#17181a', bronze = '#3a3836';
const WOOD = ['#8a5231', '#9c6440', '#754327', '#a87048', '#83492b'];

const serif = (c, text, x, y, h, w, col, weight = 700) => {
  c.font = `${weight} ${h}px Georgia, "Times New Roman", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
  const m = c.measureText(text).width; c.save(); c.translate(x, y); if (m > w) c.scale(w / m, 1); c.fillText(text, 0, 0); c.restore();
};
const harp = (c, x, y, s, col) => {
  c.save(); c.translate(x, y); c.strokeStyle = col; c.lineWidth = s * .07; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-s * .3, s * .42); c.quadraticCurveTo(-s * .46, -s * .1, -s * .3, -s * .46); c.quadraticCurveTo(0, -s * .22, s * .32, -s * .4); c.quadraticCurveTo(s * .3, s * .15, -s * .3, s * .42); c.stroke();
  c.lineWidth = s * .025; for (let i = 1; i < 7; i++) { const t = i / 7; c.beginPath(); c.moveTo(s * (-.3 + .6 * t), -s * (.36 - .08 * Math.sin(t * 3))); c.lineTo(s * (-.3 + .5 * t), s * (.36 - .55 * t * t)); c.stroke(); }
  c.restore();
};
const badge = (c, W, H) => {
  const oval = (k, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(W / 2, H / 2, W / 2 * k, H / 2 * k, 0, 0, 7); c.fill(); };
  oval(1, '#2a1a12'); oval(.95, '#d9782f'); oval(.9, '#2a1a12'); oval(.875, '#d9782f'); harp(c, W / 2, H * .25, H * .2, '#2a1a12');
  serif(c, 'THE', W / 2, H * .45, H * .09, W * .5, '#2a1a12'); serif(c, 'DUBLINER', W / 2, H * .58, H * .13, W * .78, '#2a1a12'); serif(c, 'IRISH PUB', W / 2, H * .73, H * .065, W * .5, '#2a1a12');
};

function planks(S, i, s0, s1, y0, y1, d) {
  if (!S.near) return S.box(s0, s1, -S.D, d, y0, y1, WOOD[0], { f: S.F[i] });
  S.box(s0, s1, -S.D, d - .02, y0, y1, '#5d341f', { f: S.F[i] });
  const n = Math.round((y1 - y0) / (S.k.mobile ? .5 : .24)), h = (y1 - y0) / n;
  for (let r = 0; r < n; r++) for (let s = s0, q = 0; s < s1 - .01; q++) {
    const e = Math.min(s1, s + 1.3 + ((r * 7 + q * 5) % 6) * .38), P = (a, y) => xyz(S.F[i], a, d, y), n3 = [S.F[i].n[0], 0, S.F[i].n[1]];
    S.k.poly([P(s, y0 + r * h), P(e - .012, y0 + r * h), P(e - .012, y0 + (r + 1) * h - .012), P(s, y0 + (r + 1) * h - .012)], WOOD[(r * 3 + q * 2 + i) % 5], 0, n3); s = e;
  }
}
function glazed(S, i, { s0 = .5, s1 = S.F[i].L - .5, frame = bronze, theme = CAFE[0], door = true, cols = 5, col = greyLit } = {}) {
  const m = (s0 + s1) / 2, ops = door ? [[s0, m - 1.05, .25, 4.6], [m - .95, m + .95, 0, 4.6], [m + 1.05, s1, .25, 4.6]] : [[s0, s1, .25, 4.6]];
  S.skin(i, 0, SOFFIT, ops, col, { ends: false });
  ops.forEach(o => o[2] ? S.window(i, o, { frame, theme, cols: door ? Math.ceil(cols / 2) : cols, bar: 3.2, metal: true }) : S.door(i, o, { frame, theme, leaves: 2, h: 2.4, metal: true, handle: '#b9bcbc' }));
}

function pub(k, S) {
  const G = S.signs, gold = '#d8b063', panel = '#121415', trim = '#24272a';
  [11, 12, 13].forEach(i => {
    const f = S.F[i], L = f.L, mid = L / 2, door = i === 12;
    const ops = door ? [[.75, mid - 1.35, .12, 3.15], [mid - .95, mid + .95, 0, 3.15], [mid + 1.35, L - .75, .12, 3.15]] : [[.75, mid - .3, .12, 3.15], [mid + .3, L - .75, .12, 3.15]];
    S.skin(i, 0, 4.75, ops, panel, { finish: SURF.PAINT, ends: false });
    ops.forEach((o, q) => o[2] ? S.window(i, o, { frame: '#1d1f21', theme: CAFE[(i + q) % 5], cols: 4, bar: 2.5, w: .11, t: .11 }) : S.door(i, o, { frame: '#1d1f21', theme: CAFE[1], leaves: 2, h: 2.4, handle: gold }));
    for (const s of [.38, ...ops.slice(1).map((o, q) => (ops[q][1] + o[0]) / 2), L - .38]) {
      S.box(s - .19, s + .19, 0, .1, 0, 3.3, trim, { f }); S.box(s - .24, s + .24, 0, .15, 0, .32, trim, { f }); S.box(s - .25, s + .25, 0, .17, 3.18, 3.36, gold, { f });
      if (S.near) S.box(s - .1, s + .1, .1, .115, .5, 3, '#33383b', { f });
    }
    S.box(0, L, 0, .16, 3.4, 4.5, panel, { f }); S.box(0, L, 0, .3, 4.5, 4.62, gold, { f }); S.box(0, L, 0, .24, 4.62, 4.78, trim, { f });
    if (S.mid) S.box(0, L, .16, .18, 3.46, 3.5, gold, { f });
    S.skin(i, 4.78, SOFFIT, [[.75, L - .75, 5.05, 6.85]], greyLit, { ends: false }); S.window(i, [.75, L - .75, 5.05, 6.85], { frame: '#1d1f21', theme: CAFE[2], cols: 9, bar: 5.95, w: .08 });
    G.board(facing(f, mid, 3.95, .175), i === 12 ? 7.6 : 6.4, .86, (c, W, H) => serif(c, i === 12 ? 'THE DUBLINER' : i === 11 ? 'IRISH PUB' : 'RESTAURANT & BAR', W / 2, H * .54, H * (i === 12 ? .98 : .7), W * .98, '#efd391'), { lit: .95 });
    for (const s of [mid - 4.6, mid + 4.6, ...(door ? [] : [mid])]) S.goose(f, s, 4.86, { d0: .16, reach: .7, halo: false });
    if (door) for (const s of [mid - 1.15, mid + 1.15]) S.globe(f, s, 2.75, .13, { d: .1, ring: gold });
    G.pool(f, mid, 1.6, 10, 3.6, '#ffc987', .5);
    for (const o of ops) if (o[2] && !k.mobile) G.board(facing(f, o[0] + (o[1] - o[0]) * .375, 1.72, S.glass + .02), .8, 1.02, badge, { lit: .5 });
  });
  const f = S.F[12], p = f.L / 2 + 3.6;
  S.box(p - .02, p + .02, 0, 1.55, 6.2, 6.26, black, { f, metal: true });
  for (const d of [1, -1]) G.board(along(f, p + d * .05, 5.4, .88, d), 1.15, 1.5, badge, { lit: .9 });
  if (S.near) for (const d of [.5, 1.26]) beam(k, xyz(f, p, d, 6.2), xyz(f, p, d, 6.05), .025, black, { metal: true });
  if (!S.mid) return;
  const g = front(at(RO - .75, 11), at(RO - .75, 14)), rail = (i) => {
    const q = front(at(RO - .55, i), at(RO - .55, i + 1)), a = 1.1, b = q.L - 1.1, gap = i === 12 ? [q.L / 2 - 1.1, q.L / 2 + 1.1] : null;
    for (const [s0, s1] of gap ? [[a, gap[0]], [gap[1], b]] : [[a, b]]) {
      beam(k, xyz(q, s0, 0, 1.02), xyz(q, s1, 0, 1.02), .06, black, { metal: true }); beam(k, xyz(q, s0, 0, .14), xyz(q, s1, 0, .14), .04, black, { metal: true });
      const n = Math.round((s1 - s0) / (S.near && !k.mobile ? .16 : 1.4)); for (let j = 0; j <= n; j++) { const s = s0 + (s1 - s0) * j / n, big = j % 9 === 0; beam(k, xyz(q, s, 0, 0), xyz(q, s, 0, 1.02), big ? .06 : .022, black, { metal: true }); }
      if (S.near) for (let s = s0 + .8; s < s1 - .6; s += 2.7) { const c = q.at(s, .02); k.box(...c, 1.1, .3, .62, .95, '#2a2f2c', { rot: q.rot }); for (let j = 0; j < 4; j++) { const e = q.at(s - .4 + j * .27, .02); k.dome(e[0], e[1], .2, .92, .26, ['#4d6b36', '#5f7f41', '#a8323a', '#6d8a45'][j], { seg: 7, rings: 3, finish: SURF.SHRUB }); } }
    }
  };
  [11, 12, 13].forEach(rail);
  if (S.near) [11, 12, 13].forEach(i => { const q = front(at(RO - 2.5, i), at(RO - 2.5, i + 1)); for (let s = 1.6; s < q.L - 1; s += 2.35) { if (i === 12 && Math.abs(s - q.L / 2) < 1.5) continue;
    const c = q.at(s); k.cyl(...c, .4, .4, .72, .76, '#4a3223', { seg: 12 }); k.cyl(...c, .035, .035, .03, .72, black, { seg: 6, metal: true }); k.cyl(...c, .24, .24, 0, .03, black, { seg: 10, metal: true });
    for (const d of [-1, 1]) { const e = q.at(s + d * .68), b = q.at(s + d * .87); k.box(...e, .4, .4, .42, .46, '#2b2d2f', { rot: q.rot }); k.box(...b, .05, .4, .46, .88, '#2b2d2f', { rot: q.rot }); if (!k.mobile) for (const [u, v] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) { const l = q.at(s + d * .68 + u, v); beam(k, [l[0], 0, l[1]], [l[0], .42, l[1]], .025, black, { metal: true }); } }
  } });
}

function portal(k, S) {
  const f = front(at(BACK, PORTAL), at(BACK, PORTAL + 2)), F = front(at(RO, PORTAL), at(RO, PORTAL + 2)), L = f.L, sl = (s0, s1, d0, d1, y0, y1, c, o = {}) => S.box(s0, s1, d0, d1, y0, y1, c, { f, ...o });
  const flat = (P, c, n, fin = 0) => k.poly(P.map(([s, d, y]) => xyz(f, s, d, y)), c, fin, n), n3 = [f.n[0], 0, f.n[1]], u3 = [f.u[0], 0, f.u[1]], neg = v => v.map(q => -q), END = -17;
  flat([[0, 0, 8.4], [L, 0, 8.4], [L, END, 8.4], [0, END, 8.4]], soffit, [0, -1, 0]);
  flat([[0, 0, 0], [0, END, 0], [0, END, 8.4], [0, 0, 8.4]], cast, u3, SURF.CONCRETE); flat([[L, 0, 0], [L, END, 0], [L, END, 8.4], [L, 0, 8.4]], cast, neg(u3), SURF.CONCRETE);
  k.wall(f.at(0, END), f.at(L, END), 3.6, 8.4, { wall: '#8d959a', glass: '#c3d3da', refl: .25, bay: 2, floor: 2.4, win: [.92, .9], recess: .06, bars: [0, 0] });
  const n = k.lod === 0 ? 22 : k.lod === 1 ? 7 : 1, rise = 3.6 / n, run = 7 / n;
  for (let i = 0; i < n; i++) { const d = -8 - i * run, y = i * rise; flat([[2, d, y], [L - 7.2, d, y], [L - 7.2, d, y + rise], [2, d, y + rise]], '#a9a59c', n3, SURF.GRANITE); flat([[2, d, y + rise], [L - 7.2, d, y + rise], [L - 7.2, d - run, y + rise], [2, d - run, y + rise]], '#b9b5ac', [0, 1, 0], SURF.GRANITE); }
  flat([[0, -15, 3.6], [L, -15, 3.6], [L, END, 3.6], [0, END, 3.6]], '#a9a59c', [0, 1, 0], SURF.GRANITE);
  sl(0, 2, END, -8, 0, 3.6, castDark, { finish: SURF.CONCRETE });
  sl(L - 7.2, L - 6.8, END, -8, 0, 4.5, castDark, { finish: SURF.CONCRETE });
  k.wall(f.at(L - 6.8, -8.4), f.at(L, -8.4), 0, 3.5, { wall: '#4a4d50', glass: '#8fa3a8', refl: .2, bay: 1.7, floor: 3.4, win: [.94, .94], recess: .08, bars: [0, 0] });
  sl(L - 7, L, -8.6, -8.2, 3.5, 4.3, cast);
  if (S.mid) {
    k.wall(f.at(0, -4.4), f.at(L - 4.6, -4.4), 5.5, 8.4, { wall: castDark, finish: SURF.CONCRETE, glass: '#9fb0b0', refl: .15, bay: 2.1, floor: 2.9, win: [.84, .56], recess: .12, bars: [0, 0] }); flat([[0, -4.4, 5.5], [L - 4.6, -4.4, 5.5], [L - 4.6, -8, 5.5], [0, -8, 5.5]], soffit, [0, -1, 0]);
    for (const s of [2.2, 5.6, 9, 12.4, 15.6]) beam(k, xyz(f, s, -8.1, .95), xyz(f, s, -15, 4.55), .06, '#c9ccca', { metal: true });
    for (const s of [6.8, 13]) sl(s - .4, s + .4, -5.2, -4.4, 0, 5.5, castDark, { finish: SURF.CONCRETE });
  }
  sl(L - 4.2, L, -4.6, -.02, 0, 8.4, greyLit);
  const w = { ...S, F: [f], near: S.near, k, D: 0, box: (...a) => S.box(...a) };
  planks(w, 0, L - 4.2, L, .3, 5.6, .03);
  if (S.near) S.signs.words(facing(f, L - 3.2, 1.9, .05), 'fjalla', '3', { h: 1, depth: .06, col: '#fff3dc', lit: 1 });
  for (const s of [-.35, F.L + .35]) S.box(s - 1.25, s + 1.25, -1.5, .5, 0, 12.95, grey, { f: F });
  S.box(-.35, F.L + .35, -1.5, .5, 8.4, 12.95, grey, { f: F, bottom: true });
  if (S.mid) { S.box(-1.6, F.L + 1.6, .5, .58, 12.6, 12.95, greyLit, { f: F }); S.box(1, F.L - 1, .5, .55, 8.4, 8.62, greyLit, { f: F }); }
  S.signs.words(facing(F, F.L / 2, 10.7, .62), 'fjalla', 'CENTER PLAZA', { h: 1.35, w: 13.5, track: .16, depth: .14, col: '#f7efe0', side: '#8f8778', lit: 1 });
}

function windows(k, r, out, flip) {
  const rich = k.lod === 0;
  for (let j = 0; j < BAYS; j++) {
    const lift = flip ? .04 : out, f = flip ? front(at(r, j + 1), at(r, j)) : front(at(r, j), at(r, j + 1)), n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], m = u.map(q => -q), hidden = !flip && (j === PORTAL || j === PORTAL + 1) ? 1 : 0;
    k.wall(f.a, f.b, BASE, TOP, { wall: brick, finish: SURF.BRICK, glass: '#33424c', refl: .42, bay: f.L / 3, floor: STOREY, win: [.5, .7], recess: .3, bars: [0, 0], seed: j % 13 + (flip ? 3 : 0) });
    if (!rich) continue;
    const w = f.L / 3 * .25, W = w + .27, h = STOREY * .35, H = h + .27;
    for (let i = 0; i < 3; i++) for (let y = hidden; y < 7; y++) {
      const s = f.L * (i + .5) / 3, c = BASE + STOREY * (y + .5), P = (a, b, d) => xyz(f, s + a, d, c + b);
      for (const [a, b, A, B, q, e] of [[-w, -h, -W, -H, w, -h], [w, -h, W, -H, w, h], [w, h, W, H, -w, h], [-w, h, -W, H, -w, -h]]) {
        const Q = q > 0 ? W : -W, E = e > 0 ? H : -H, side = Math.abs(a - q) < .01;
        k.poly([P(A, B, lift), P(Q, E, lift), P(q, e, lift), P(a, b, lift)], cast, SURF.CONCRETE, n);
        if (flip) continue;
        k.poly([P(a, b, out), P(q, e, out), P(q, e, -.04), P(a, b, -.04)], castDark, SURF.CONCRETE, side ? (a > 0 ? m : u) : [0, b > 0 ? -1 : 1, 0]);
        if (!k.mobile) k.poly([P(A, B, 0), P(Q, E, 0), P(Q, E, out), P(A, B, out)], cast, SURF.CONCRETE, side ? (a > 0 ? u : m) : [0, b > 0 ? 1 : -1, 0]);
      }
    }
  }
}

const WORDS = { 9: 'FedEx Office', 18: 'CAFFÈ NERO' };
export const centerPlaza = [{
  name: 'Center Plaza', home: 'civic', wide: true, ghost: true, open: true, height: 39, outline: [SHELL, [[-294, 6], [-286, 6], [-286, 14], [-294, 14]]], error: [.12, .7, 3], anchor: at(RO, 13),
  walls: [[...line(BACK, 0, PORTAL), ...line(RO - 13, PORTAL, PORTAL + 2), ...line(BACK, PORTAL + 2, BAYS), ...line(RI).reverse()], ...Array.from({ length: BAYS + 1 }, (_, j) => j).filter(j => j !== PORTAL + 1).map(j => { const a = at(RO, j), b = at(RO - 1.4, j), t = [(a[1] - b[1]) / 1.4 * .8, -(a[0] - b[0]) / 1.4 * .8]; return [[a[0] + t[0], a[1] + t[1]], [a[0] - t[0], a[1] - t[1]], [b[0] - t[0], b[1] - t[1]], [b[0] + t[0], b[1] + t[1]]]; })],
  build(k) {
    const mid = k.lod < 2, S = new Shop(k, line(BACK), .3), G = S.signs;
    windows(k, RO, .16, false); windows(k, RI, .1, true);
    for (const [j, d] of [[0, 1], [BAYS, -1]]) { const a = at(d > 0 ? RI : RO, j), b = at(d > 0 ? RO : RI, j); k.wall(a, b, 0, TOP, { wall: brick, finish: SURF.BRICK, glass: '#33424c', refl: .42, bay: 4.04, floor: STOREY, win: [.5, .7], recess: .3, bars: [0, 0] }); }
    k.cap(ring(BACK, RI), .02, castDark, SURF.CONCRETE);
    k.cap(ring(RO, BACK, 0, PORTAL), SOFFIT + .03, soffit, 0, true); k.cap(ring(RO, BACK, PORTAL + 2, BAYS), SOFFIT + .03, soffit, 0, true); k.cap(ring(RO, BACK, PORTAL, PORTAL + 2), 8.43, soffit, 0, true);
    for (let j = 0; j < BAYS; j++) if (j !== PORTAL && j !== PORTAL + 1) { const f = front(at(RO, j), at(RO, j + 1)); S.box(0, f.L, -.9, .12, SOFFIT, BASE, grey, { f, bottom: true }); if (mid) { S.box(.8, f.L - .8, .12, .2, SOFFIT + .12, SOFFIT + .95, '#3f3e45', { f }); S.box(0, f.L, .12, .2, BASE - .22, BASE, greyLit, { f }); } }
    for (let j = 0; j <= BAYS; j++) if (j !== PORTAL + 1) { const a = at(RO - .55, j), t = (A0 + (A1 - A0) * j / BAYS) * Math.PI / 180; k.box(a[0], a[1], 1.35, 1.5, 0, BASE, grey, { rot: t }); if (mid) k.box(...at(RO - .55, j), 1.5, 1.62, 0, .35, '#47464d', { rot: t }); }
    for (let j = 0; j < BAYS; j++) { const f = front(at(RI, j + 1), at(RI, j)), door = j % 5 === 2; k.wall(f.a, f.b, 0, BASE, { wall: cast, finish: SURF.CONCRETE, glass: '#2c363c', refl: .3, bay: f.L / 3, floor: BASE / 2, win: door ? [.72, .8] : [.55, .6], recess: .3, bars: [1, 1] }); }
    if (mid) {
      for (let y = 0; y <= 7; y++) for (const [r, rev] of [[RO, 0], [RI, 1]]) { const l = line(r); k.sweep(rev ? l.reverse() : l, BASE + y * STOREY, [[0, -.13], [.11, -.13], [.11, .13], [0, .13]], cast, { finish: SURF.CONCRETE, closed: false }); }
      for (let j = 1; j < BAYS; j++) { const f = front(at(RO, j), at(RO, j + 1)); S.box(-.07, .07, .02, .125, j === PORTAL || j === PORTAL + 1 || j === PORTAL + 2 ? 12.95 : BASE, TOP, '#3c2a28', { f }); }
      for (const [r, rev] of [[RO, 0], [RI, 1]]) { const l = line(r); k.sweep(rev ? l.reverse() : l, TOP, [[0, 0], [.2, 0], [.2, .95], [.28, .95], [.28, 1.15], [-.35, 1.15], [-.35, 0]], cast, { finish: SURF.CONCRETE, closed: false }); }
    } else for (const [r, rev] of [[RO, 0], [RI, 1]]) { const l = line(r); if (rev) l.reverse(); for (let j = 0; j < BAYS; j++) k.wall(l[j], l[j + 1], TOP, TOP + 1.15, cast); }
    k.cap(SHELL, TOP, '#77756f');
    const attic = ring(RO - 4.6, RI + 2.7, .35, BAYS - .35);
    k.prism(attic, TOP, TOP + 4.2, { wall: '#8b8780', finish: SURF.CONCRETE, glass: '#3a4650', refl: .35, bay: 4, floor: 4.2, win: [.7, .4], recess: .15, bars: [1, 0] }, { floor: '#6f6e69', wall: '#8b8780', height: .5, thick: .3 });
    if (mid) for (const [j, d, w, l, h] of [[2.4, 14, 7, 5, 3], [4.6, 13, 4, 4, 2], [8.5, 14, 8, 6, 3.2], [11, 12, 4, 6, 2], [12.7, 15, 7, 5, 3], [15.4, 14, 6, 4, 2.4], [17, 12, 8, 6, 3], [19.6, 14, 4, 4, 2]]) { const c = at(RO - d, j), t = (A0 + (A1 - A0) * j / BAYS) * Math.PI / 180; k.box(c[0], c[1], w, l, TOP + 4.2, TOP + 4.2 + h, '#a3a19a', { rot: t }); if (k.lod === 0) k.cyl(c[0], c[1], 1.3, 1.3, TOP + 4.2 + h, TOP + 4.35 + h, '#3c3f40', { seg: 12 }); }

    for (const j of [0, 1, 3, 4, 5, 6, 7, 10, 19, 20, 21]) glazed(S, j, { theme: [CAFE[0], CAFE[2], CAFE[3]][j % 3], door: j % 2 === 1 });
    for (const j of [9, 18]) glazed(S, j, { theme: j === 9 ? SHELVES[0] : CAFE[2], col: j === 9 ? greyLit : '#1c1b1b' });
    for (const [j, name] of [[2, 'CP1'], [8, 'CP2'], [16, ''], [17, 'CP3']]) {
      const f = S.F[j], w = j === 16 ? f.L - .5 : 6.6, s0 = j === 16 ? .25 : f.L - .3 - w;
      S.skin(j, 0, SOFFIT, j === 16 ? [] : [[.4, s0 - .3, .1, 6.4]], greyLit, { ends: false });
      if (j !== 16) { S.window(j, [.4, s0 - .3, .1, 6.4], { frame: '#8c9092', theme: CAFE[4], cols: 3, bar: 2.7, metal: true }); if (mid) { const c = f.at(2.6, .3); k.cyl(c[0], c[1], 1.2, 1.2, 2.45, 2.75, '#33373a', { seg: 18, metal: true }); k.cyl(c[0], c[1], 1.2, 1.2, .02, .07, '#33373a', { seg: 18, metal: true }); for (let q = 0; q < 8; q++) { const a = q * .785 + .3; k.cyl(c[0] + Math.cos(a) * 1.14, c[1] + Math.sin(a) * 1.14, .035, .035, 0, 2.5, '#6d7376', { seg: 5, metal: true }); } } }
      planks(S, j, s0, s0 + w, .3, 6.6, .12);
      if (name) G.words(facing(f, s0 + w / 2, 2.1, .16), 'fjalla', name, { h: 1.15, depth: .07, col: '#fff0d6', side: '#caa876', lit: 1, track: .06 });
      else if (S.near) for (let s = 1.6; s < f.L - 1; s += 2.1) { const c = f.at(s, .8); k.box(c[0], c[1], 1.5, .6, 0, .55, '#3b3a38', { rot: f.rot }); for (let q = 0; q < 4; q++) { const e = f.at(s - .5 + q * .33, .8); k.dome(e[0], e[1], .3, .5, .42, ['#4d6b36', '#5f7f41', '#7c914f', '#3f5a30'][q], { seg: 7, rings: 3, finish: SURF.SHRUB }); } }
      G.pool(f, f.L / 2, 1.5, 9, 3.4, '#ffd9a0', .45);
    }
    G.board(facing(S.F[9], S.F[9].L / 2, 5.4, .05), 4.6, .95, (c, W, H) => { rect(c, 0, 0, W, H, '#f3f2ee'); paint(c, 'fira', 'FedEx', W * .34, H * .52, H * .46, W * .5, '#4b2a80'); paint(c, 'fira', 'Office', W * .76, H * .53, H * .34, W * .32, '#4a4a4c'); }, { lit: .85 });
    G.board(facing(S.F[18], S.F[18].L / 2, 5.4, .05), 5.4, .85, (c, W, H) => serif(c, WORDS[18], W / 2, H * .54, H * .84, W * .96, '#f2ead9', 400), { lit: .95 });
    pub(k, S); portal(k, S); S.done();
    if (mid) {
      const pts = []; for (let j = 0; j < BAYS; j++) for (const q of [.2, .5, .8]) for (const r of [1.9, 3.9]) pts.push([...((p) => [p[0], (j === PORTAL || j === PORTAL + 1 ? 8.4 : SOFFIT) - .03, p[1]])(at(RO - r, j + q)), '#ffe2b4']);
      k.bulbs(pts, .1, 2.2); nightOnly(k);
    }
  },
}];
