import { rng } from './kit.js';
import { shop, letters, board, between, poster, cafe, shelf, pendant } from './pru-shops.js';

const { cos, sin, PI, max, min, round, floor, ceil, abs, atan2, hypot } = Math;
const F = 5.5, G0 = .22, TOP = 3.92, GATE = 4.4, S = { seg: 9 };
const STONE = '#c0aa90', PANEL = '#b59a83', FLOOR = '#b9a688', BAND = '#7d7568', DARKS = '#53545e', CREAMS = '#d9cfb4', WHITES = '#e9e8e2', STEEL = '#b9bcbe', INK = '#1d1e20', LAMP = '#fff0d4', OAK = '#a8743f';
const METAL = { kind: 'metal', gloss: .5 };

export const hide = ['Prudential Center mall', 'Boylston arcade', 'Prudential court pyramid', 'Prudential east arcade', 'Prudential round pavilion', 'Huntington arcade', 'Prudential garden arcade', 'Ring Road bridge', '888 Boylston', 'Mandarin Oriental west', 'Mandarin Oriental east'];
export const view = x => x < -266;
export const reach = 95;

function arc(a, b, W, eave, ridge, o = {}) {
  const L = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  return { a, u, L, W, eave, ridge, turn: atan2(-u[0], u[1]), at: (s, d) => [a[0] + u[0] * s + u[1] * d, a[1] + u[1] * s - u[0] * d], inv: (x, z) => [(x - a[0]) * u[0] + (z - a[1]) * u[1], (x - a[0]) * u[1] - (z - a[1]) * u[0]], bay: 8.4, ...o };
}
const COURT = { x: -409.2, z: 247, turn: -.0594, h: 14.1 };
const cw = (x, z) => [COURT.x + x * cos(COURT.turn) - z * sin(COURT.turn), COURT.z + x * sin(COURT.turn) + z * cos(COURT.turn)];
const B = arc([-421, 92], [-411, 238], 5.6, 11.3, 16.4, { steel: DARKS });
const N = arc([-420, 100.3], [-269, 89.8], 4, 10.2, 13.2, { steel: WHITES, white: true });
const R = arc([-269.55, 90.9], [-241.25, 88.75], 3.3, 8.7, 9.9, { steel: WHITES, white: true, bay: 5.2 });
const K = arc([-402, 250], [-310, 244], 4.6, 10.5, 14.4, { steel: WHITES, round: true, bay: 6.6 });
const RC = [-279.4, 274.4], RIN = 12.67, ROUT = RIN / cos(PI / 12), T0 = 11.8 * PI / 180;
const KA = 41.8 * PI / 180, KT = 45.3;
const K2 = arc([RC[0] - cos(KA) * KT, RC[1] - sin(KA) * KT], [RC[0] - cos(KA) * RIN, RC[1] - sin(KA) * RIN], 3.3, 9.9, 12.8, { steel: WHITES, round: true, bay: 6 });
const H = arc([-418.3, 262], [-442.8, 366], 4.9, 10.2, 14.6, { steel: WHITES, white: true });
const Q = arc([-413, 208], [-365, 206], 4.6, 9.9, 9.9, { steel: WHITES, bay: 6 });
const VS = 105.5;
const LOBBY = B.at(VS, -B.W - 4.6);
export const VIEW_LOBBY = [LOBBY[0], F, LOBBY[1], atan2(B.u[1], B.u[0])];

const bar = (k, a, b, r, c, o = {}) => { const l = hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); k.tube(a, b, r, c, l > 1.6 ? { ...o, seg: o.long || max(1.3, l / 3 + .01) } : o); };
const inArc = (k, A, fn) => k.at(A.a[0], 0, A.a[1], A.turn, fn);
const inSide = (k, A, q, s0, s1, y, fn) => between(k, A.at(q > 0 ? s0 : s1, q * A.W), A.at(q > 0 ? s1 : s0, q * A.W), y, fn);

function curtain(k, L, y0, y1, o = {}) {
  const n = max(1, round(L / (o.every || 2.1))), c = o.col || WHITES, t = o.t || .09, rows = o.rows || [];
  k.pane([0, y0, 0], [L, y0, 0], [L, y1, 0], [0, y1, 0], { op: o.op ?? .08 });
  for (let i = 0; i <= n; i++) k.box(L * i / n, y0, -.02, t, y1 - y0, t * 1.5, c, { seg: 2.4, skip: 'nt', gloss: .3 });
  for (const y of [y0, ...rows, y1 - t]) k.box(L / 2, y, -.02, L, t, t * 1.3, c, { seg: 2.4, bottom: true, skip: 'ew', gloss: .3 });
  if (o.solid !== false) k.solid([0, 0], [L, 0], y0, y1);
}
function upper(k, L, y0, y1) {
  const sill = min(y0 + .75, y1 - 1.15);
  k.wall([0, 0], [L, 0], y0, sill, PANEL, { kind: 'ashlar', scale: 1.05, seg: 1.4, solid: false }); k.box(L / 2, sill - .03, .04, L, .08, .16, STONE, { seg: 1.6, bottom: true });
  curtain(k, L, sill + .05, y1 - .1, { every: 2.8, t: .06, solid: false, col: CREAMS }); k.box(L / 2, y1 - .12, .02, L, .26, .3, '#8d8880', { seg: 1.8, bottom: true, skip: 'ew' });
}
function sheet(k, A, C, D, E, n) { k.quad(A, C, D, E, '#e9f1fb', { kind: 'sky', glow: .2, n, seg: 6 }); }
function gate(k, P0, P1, Q0, Q1, h = GATE) {
  const o = { kind: 'ashlar', scale: 1.05, seg: .6 };
  k.ground([P0, P1, Q1, Q0], F, BAND, { kind: 'tiles', scale: .6, gloss: .5 }); k.ceiling([P0, P1, Q1, Q0], F + h, '#efece4'); k.wall(P0, Q0, F, F + h, STONE, o); k.wall(Q1, P1, F, F + h, STONE, o);
}
function endWall(k, A, s, dir, from, o = {}) {
  const p = A.at(s, dir < 0 ? -A.W : A.W), q = A.at(s, dir < 0 ? A.W : -A.W);
  between(k, p, q, 0, L => {
    if (A.eave > from) k.wall([0, 0], [L, 0], from, A.eave, PANEL, { kind: 'ashlar', scale: 1.05, seg: .8, solid: false });
    if (A.ridge <= A.eave + .1) return;
    const y = A.eave, m = L / 2, top = A.ridge;
    if (A.round) { const Z = Array.from({ length: 13 }, (_, i) => [m - cos(i / 12 * PI) * m, y + sin(i / 12 * PI) * (top - y)]); for (let i = 0; i < 12; i++) { k.pane([Z[i][0], y, 0], [Z[i + 1][0], y, 0], [Z[i + 1][0], Z[i + 1][1], 0], [Z[i][0], Z[i][1], 0], { op: .08 }); if (i % 2 === 0) bar(k, [Z[i][0], y, 0], [Z[i][0], Z[i][1], 0], .035, A.steel, { n: 4, ...S }); bar(k, [Z[i][0], Z[i][1], 0], [Z[i + 1][0], Z[i + 1][1], 0], .08, A.steel, { n: 5, ...S }); } }
    else { for (const t of [-1, 1]) { k.pane([m, y, 0], [m + t * m, y, 0], [m, top, 0], [m, top - .01, 0], { op: .08 }); bar(k, [m + t * m, y, 0], [m, top, 0], .1, A.steel, { n: 4, ...S }); for (let i = 1; i < 4; i++) bar(k, [m + t * m * i / 4, y, 0], [m + t * m * i / 4, top - (top - y) * i / 4, 0], .035, CREAMS, { n: 4, ...S }); } }
    k.box(m, y - .1, 0, L, .24, .24, A.steel, { seg: 1.6, bottom: true, skip: 'ew' });
  });
}
function dish(k, x, y, z, hang) {
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .12; k.lathe(x, y, z, [[.18, 0], [.7, .1], [1.08, .3]], '#fff1d2', { from: a, to: a + PI / 2 - .24, n: 6, glow: 1.7, ...S }); k.lathe(x, y, z, [[1.08, .31], [.7, .11], [.18, .01]], '#fff1d2', { from: a, to: a + PI / 2 - .24, n: 6, glow: 1.2, ...S }); bar(k, [x, y + .02, z], [x + cos(a - .12) * 1.1, y + .32, z + sin(a - .12) * 1.1], .025, '#77777c', { n: 4, ...S }); bar(k, [x + cos(a - .12) * .9, y + .26, z + sin(a - .12) * .9], [x + cos(a) * .1, hang, z], .008, '#c9c9c9', { n: 3, ...S }); }
  k.cyl(x, y - .1, z, .12, .16, .2, '#77777c', { n: 10, ...S }); k.light(x, y - .35, z, { power: 130, col: '#ffe2b4', r: .5 });
}
function sconce(k, x, y, z, nx, nz) {
  const a = atan2(nz, nx); k.lathe(x + nx * .26, y, z + nz * .26, [[.05, 0], [.12, .22], [.24, .52]], '#fff0cf', { from: a - PI / 2 - .5, to: a + PI / 2 + .5, n: 8, glow: 3.2, ...S }); k.lathe(x + nx * .26, y, z + nz * .26, [[.23, .52], [.11, .22], [.04, 0]], '#fff0cf', { from: a - PI / 2 - .5, to: a + PI / 2 + .5, n: 8, glow: 3.2, ...S });
  bar(k, [x, y - .15, z], [x + nx * .26, y + .02, z + nz * .26], .03, '#77777c', { n: 5, ...S });
}
function column(k, d, s, q, top, o = {}) {
  const x = d - q * .1; k.lathe(x, F, s, [[.46, 0], [.46, .5], [.4, .54], [.4, 3.7], [.45, 3.76], [.45, 3.94], [.4, 4], [.4, top]], STONE, { n: 10, seg: 2.6, gloss: .15 }); k.post(x, s, .42, F, F + top);
  if (o.lamp !== false) { sconce(k, x - q * .3, F + 2.95, s, -q, 0); k.light(x - q * .75, F + 3.75, s, { power: 18, col: '#ffdca6', r: .12 }); }
}
function roof(k, A, s0, s1) {
  const { W, eave: e, ridge: r, steel } = A, n = max(1, round((s1 - s0) / A.bay)), st = (s1 - s0) / n, o = { n: 4, ...S, gloss: .25 };
  if (A.round) {
    const M = 8, P = (i, s, g = 0) => [-cos(i / M * PI) * (W + g), e + sin(i / M * PI) * (r - e + g), s], hoops = round((s1 - s0) / 2.2);
    for (let i = 0; i < M; i++) { const m = (i + .5) / M * PI; for (let b = 0; b < n; b++) k.pane(P(i, s0 + b * st), P(i, s0 + (b + 1) * st), P(i + 1, s0 + (b + 1) * st), P(i + 1, s0 + b * st), { op: .09 }); sheet(k, P(i, s0, .24), P(i, s1, .24), P(i + 1, s1, .24), P(i + 1, s0, .24), [-cos(m), sin(m), 0]); if (i) bar(k, P(i, s0, .08), P(i, s1, .08), .035, CREAMS, { ...o, glow: .08 }); }
    for (let j = 0; j <= hoops; j++) { const s = s0 + (s1 - s0) * j / hoops, big = j % 3 === 0; for (let i = 0; i < M; i++) bar(k, P(i, s, big ? -.12 : 0), P(i + 1, s, big ? -.12 : 0), big ? .12 : .045, big ? steel : CREAMS, { ...o, n: big ? 6 : 4 }); if (big) { const y = e + (r - e) * .42, x = W * .9; bar(k, [-x, y, s], [x, y, s], .03, STEEL, o); bar(k, [0, y, s], [0, r - .1, s], .02, STEEL, o); } }
    return;
  }
  const L = hypot(W, r - e);
  for (const q of [-1, 1]) {
    const nn = [q * (r - e) / L, W / L, 0], P = (t, s, g = 0) => [q * W * (1 - t) + nn[0] * g, e + (r - e) * t + nn[1] * g, s];
    for (let b = 0; b < n; b++) k.pane(P(0, s0 + b * st), P(0, s0 + (b + 1) * st), P(1, s0 + (b + 1) * st), P(1, s0 + b * st), { op: .09 });
    sheet(k, P(0, s0, .24), P(0, s1, .24), P(1, s1, .24), P(1, s0, .24), nn);
    const m = max(3, round(L / 1.25)); for (let i = 0; i < m; i++) bar(k, P(i / m, s0, .08), P(i / m, s1, .08), i ? .032 : .06, CREAMS, { ...o, n: 3, glow: .08 });
    const nr = round((s1 - s0) / 1.68); for (let i = 0; i <= nr; i++) bar(k, P(0, s0 + (s1 - s0) * i / nr), P(1, s0 + (s1 - s0) * i / nr), .042, CREAMS, { ...o, n: 3, long: 9, glow: .06 });
  }
  bar(k, [0, r - .12, s0], [0, r - .12, s1], .15, steel, o);
  for (let b = 0; b <= n; b++) {
    const s = s0 + b * st;
    if (A.white) { for (const q of [-1, 1]) bar(k, [q * W, e, s], [q * .24, r - .16 - (r - e) / W * .24, s], .17, steel, { ...o, glow: .05 }); k.sphere(0, r - .26, s, .3, steel, { rings: 4, n: 8, glow: .25, ...S }); const t = .5, x = W * (1 - t) * .97, y = e + (r - e) * t; bar(k, [-x, y, s], [x, y, s], .11, steel, o); for (const q of [-1, 1]) if (b < n) bar(k, [q * x, y, s], [q * x, y, s + st], .1, steel, o); }
    else for (const q of [-1, 1]) { const foot = [q * (W - .1), e - 1.3, s], el = [q * (W - .14), e - .1, s]; bar(k, foot, el, .15, steel, o); bar(k, el, [0, r - 1.05, s], .14, steel, o); for (const t of [-1, 1]) if (b + t >= 0 && b + t <= n) bar(k, el, [0, r - .5, s + t * st], .11, steel, o); }
    if (A.white && b < n) { const y = e + (r - e) * .5 - .1, z = s + st / 2; bar(k, [0, y + .3, z], [0, r - .2, z], .012, '#c9c9c9', { n: 3, ...S }); k.sphere(0, y + .12, z, .2, '#fff0d2', { rings: 6, n: 10, glow: 3, ...S }); k.light(0, y - .2, z, { power: 85, col: '#ffe0b0', r: .2 }); }
    if (!A.white) { bar(k, [0, r - 1.25, s], [0, r - .1, s], .1, steel, o); k.cyl(0, r - 1.32, s, .2, .2, .34, steel, { n: 8, ...S }); if (b < n && b % 2 === 0) dish(k, 0, e + 1.1, s + st / 2, r - .2); }
  }
}
function pave(k, A, s0, s1, o = {}) {
  const W = A.W, m = W - 1.55, w = .75, f = { kind: 'tiles', scale: .6, gloss: .55, seg: 1.6 }, P = (d0, a, d1, b, c) => k.poly(k.rect(d0, a, d1, b), F, true, c, f);
  P(-m, s0, m, s1, FLOOR); for (const q of [-1, 1]) { P(q * m, s0, q * (m + w), s1, BAND); P(q * (m + w), s0, q * W, s1, FLOOR); } if (o.walk !== false) k.floor(k.rect(-W, s0, W, s1), F);
}
function flat(k, A, s0, s1, y) {
  const n = round((s1 - s0) / 3), W = A.W; k.ceiling(k.rect(-W, s0, W, s1), F + y, '#eeebe4', { seg: .8 });
  for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * (i + .5) / n; k.box(0, F + y - .3, s, W * 2, .3, .3, '#f4f2ec', { bottom: true, skip: 'tew', seg: 1 }); if (i % 2) for (const q of [-.55, .55]) { k.box(q * W, F + y - .03, s + 1.3, .5, .03, .5, LAMP, { glow: 4, bottom: true, skip: 'nsewt', ...S }); k.light(q * W, F + y - .3, s + 1.3, { power: 42, col: '#ffe6c2', r: .25 }); } }
}
function street(k, A, id, s0, s1, sides, o = {}) {
  const n = max(1, round((s1 - s0) / 33.6)), len = (s1 - s0) / n, posts = []; { const c = max(1, round(len / A.bay)); for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) posts.push(s0 + i * len + j * len / c); posts.push(s1); }
  const opened = (s, q) => (sides[q] || []).some(i => ['open', 'glass', 'fn'].includes(i[2]) && s > i[0] - .55 && s < i[1] + .55);
  const gaps = []; for (const q of [-1, 1]) { const v = [...(sides[q] || [])].sort((a, b) => a[0] - b[0]); for (let i = 1; i < v.length; i++) if (v[i][0] - v[i - 1][1] > .02 && v[i][0] - v[i - 1][1] < 2.6) gaps.push([q, v[i - 1][1], v[i][0]]); }
  for (let i = 0; i < n; i++) {
    const a = s0 + i * len, b = a + len;
    k.room(id + i, () => {
      for (const [q, p0, p1] of gaps) if (p0 >= a && p0 < b) inSide(k, A, q, p0, p1, F, L => k.box(L / 2, 0, -.12, L, o.flat || A.eave - F, .3, STONE, { kind: 'ashlar', scale: .56, seg: 1, solid: true }));
      inArc(k, A, () => {
        pave(k, A, a, b); if (o.flat) flat(k, A, a, b, o.flat); else roof(k, A, a, b);
        if (!o.flat) for (const s of posts) if (s >= a - .01 && (s < b - .01 || i === n - 1)) for (const q of [-1, 1]) if (!opened(s, q)) column(k, q * A.W, min(max(s, s0 + .45), s1 - .45), q, A.white || A.round ? A.eave - F - .1 : A.eave - F - 1.25, { lamp: !A.round });
      });
      for (const q of [-1, 1]) for (const it of sides[q] || []) {
        const [p0, p1, type, x, y] = it, mid = (p0 + p1) / 2; if (mid < a || mid >= b) continue;
        inSide(k, A, q, p0, p1, F, L => {
          const X = s => q > 0 ? s - p0 : p1 - s, cols = o.flat ? [] : posts.map(X).filter(v => v > -.4 && v < L + .4); let top = TOP;
          if (type === 'shop') shop(k, L, x, { posts: cols, ...y });
          else if (type === 'glass') { k.box(L / 2, 0, .02, L, .3, .3, STONE, { seg: 1.2 }); curtain(k, L, .3, A.eave - F, { rows: [2.7, 4.1], every: 2.1, op: .06 }); top = 99; }
          else if (type === 'open') top = GATE;
          else if (type === 'fn') top = x(k, L) ?? TOP;
          else { k.wall([0, 0], [L, 0], 0, TOP, STONE, { kind: 'ashlar', scale: .56, seg: 1, gloss: .1 }); k.box(L / 2, 0, .02, L, .3, .08, '#8f8475', { seg: 1.2 }); x?.(k, L); }
          if (top < 90 && A.eave - F > top + 1.3) upper(k, L, top, A.eave - F); else if (top < 90 && o.flat) k.wall([0, 0], [L, 0], top, o.flat, '#eeebe4', { seg: .8, solid: false });
        });
      }
    });
  }
}
function run(s, names, w) { return names.map(n => { const l = Array.isArray(n) ? n[1] : w, r = [s, s + l - .25, 'shop', Array.isArray(n) ? n[0] : n]; s += l; return r; }); }

function doors(label, o = {}) {
  return (k, L) => {
    const w = min(L - .4, o.w || 3.6), x = L / 2; k.box(x, 0, .05, w + .3, 2.75, .12, '#4a4b4e', { ...METAL, seg: 1 });
    for (let i = 0, n = round(w / .95); i < n; i++) { const a = x - w / 2 + w * (i + .5) / n; k.box(a, .1, .1, w / n - .08, 2.5, .04, o.col || '#5f7078', { gloss: .9, seg: 1 }); bar(k, [a + (i % 2 ? -1 : 1) * w / n * .36, .85, .17], [a + (i % 2 ? -1 : 1) * w / n * .36, 1.35, .17], .016, STEEL, { n: 5, ...METAL, ...S }); }
    letters(k, x, 2.98, .06, .3, label, o.t || '#3a332b', { max: L - .4, glow: 0 });
  };
}
function liftDoor(k, x, z, o = {}) { k.box(x, 0, z, 1.7, 2.55, .1, '#8b8d8f', { ...METAL, seg: 1 }); for (const q of [-1, 1]) k.box(x + q * .34, .04, z + .03, .66, 2.28, .08, '#c3c6c8', { kind: 'metal', gloss: .8, seg: 1 }); k.box(x + 1.1, 1.05, z, .14, .26, .06, STEEL, S); k.box(x + 1.1, 1.17, z + .03, .05, .05, .02, '#ffd98a', { glow: 4, ...S }); }
function posterWall(seed, n = 2) { return (k, L) => { for (let i = 0; i < n; i++) { const x = L * (i + .5) / n, w = min(1.5, L / n - .4); if (w < .6) continue; k.box(x, .75, .03, w + .12, 2.3, .07, '#3a3835', { gloss: .3, seg: 1 }); board(k, x, .81, .07, w, 2.18, 260, poster(seed + i * 3, [['#3f6d86', '#1d3646', '#d8c9a8'], ['#b9704f', '#6a3a2c', '#2b3440'], ['#6f8a5a', '#3a4a30', '#e6dcc6']][(seed + i) % 3], ['THE SHOPS', 'PRUDENTIAL CENTER', 'BACK BAY'][(seed + i) % 3]), { glow: .35 }); } }; }
function bench(k, x, s, rot = 0, L = 1.9) { k.at(x, F, s, rot, () => { for (const q of [-1, 1]) k.box(q * L * .36, 0, 0, .1, .4, .46, '#5a5b5e', { ...METAL, ...S }); for (let i = 0; i < 5; i++) k.box(0, .4, -.2 + i * .1, L, .045, .08, OAK, { kind: 'wood', gloss: .35, bottom: true, seg: 2 }); k.block(-L / 2, -.25, L / 2, .25, 0, .46); }); }
function leaves(k, x, y, z, rx, ry, n, seed, big = .2) {
  const r = rng(seed); k.sphere(x, y, z, rx * .58, '#35592b', { squash: ry / rx, rings: big < .2 ? 3 : 4, n: big < .2 ? 5 : 7, glow: .1, ...S });
  for (let i = 0; i < n; i++) { const a = r() * 6.283, t = Math.acos(1 - 1.85 * r()), m = .58 + r() * .4, d = [sin(t) * cos(a), cos(t), sin(t) * sin(a)], c = [x + d[0] * rx * m, y + d[1] * ry * m, z + d[2] * rx * m], w = big * (.7 + r() * .6), q = r() * 6.283, e = [d[0] + (r() - .5) * .9, d[1] + (r() - .5) * .9, d[2] + (r() - .5) * .9], l = hypot(...e) || 1, u = e.map(v => v / l), ax = [cos(q), sin(q * 1.7) * .6, sin(q)], p = [u[1] * ax[2] - u[2] * ax[1], u[2] * ax[0] - u[0] * ax[2], u[0] * ax[1] - u[1] * ax[0]], pl = hypot(...p) || 1, P = p.map(v => v / pl), V = [u[1] * P[2] - u[2] * P[1], u[2] * P[0] - u[0] * P[2], u[0] * P[1] - u[1] * P[0]], at = (g, h) => c.map((v, j) => v + P[j] * g * w + V[j] * h * w * .5), col = ['#35592b', '#426f33', '#2b4d25', '#5a8640'][floor(r() * 4)];
    k.quad(at(-1, 0), at(0, -1), at(1, 0), at(0, 1), col, { ...S, gloss: .15, glow: .09, n: u }); }
}
function tree(k, x, z, seed, h = 4.6, y = F, o = {}) { const r = rng(seed), m = o.n || 68, b = o.big || .25; bar(k, [x, y, z], [x + .12, y + h * .42, z + .08], .11, '#6b5038', { n: 7, ...S }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), q = (.8 + r() * .6) * h / 4.7; bar(k, [x + .1, y + h * .38, z + .06], [x + cos(a) * q, y + h * .72, z + sin(a) * q], .045, '#6b5038', { n: 4, ...S }); leaves(k, x + cos(a) * q * 1.05, y + h * (.76 + r() * .1), z + sin(a) * q * 1.05, h * .2, h * .145, m, seed * 7 + i, b); } leaves(k, x, y + h * .93, z, h * .25, h * .15, m + 25, seed + 91, b); }
function palm(k, x, z, seed, y = F, h = 1.9) {
  const r = rng(seed); k.lathe(x, y, z, [[.3, 0], [.46, .1], [.5, .5], [.54, .55], [.48, .55], [.46, .46]], '#e7e2d6', { n: 14, gloss: .3, ...S }); k.cyl(x, y + .4, z, .46, .46, .05, '#3a2c20', { n: 12, ...S }); k.post(x, z, .5, y, y + 1);
  for (let i = 0; i < 4; i++) bar(k, [x + (r() - .5) * .3, y + .4, z + (r() - .5) * .3], [x + (r() - .5) * .4, y + h * .8, z + (r() - .5) * .4], .02, '#5c4a30', { n: 4, ...S });
  for (let i = 0; i < 12; i++) { const a = i * 2.4, t = .22 + r() * .42, y0 = y + .75 + h * (i / 12) * .8, c = [x + cos(a) * t, y0 + .25, z + sin(a) * t], col = ['#386a30', '#477c3a', '#2d5425'][i % 3]; for (let j = 0; j < 7; j++) { const b = a + (j - 3) * .4, l = .44 + r() * .1 - abs(j - 4) * .02, w = .042, dip = .02 + abs(j - 4) * .045, e = [c[0] + cos(b) * l, c[1] - dip - .06, c[2] + sin(b) * l], m = [c[0] + cos(b) * l * .55, c[1] + .05 - dip * .4, c[2] + sin(b) * l * .55], p = [-sin(b) * w, 0, cos(b) * w], A = [m[0] - p[0], m[1], m[2] - p[2]], C = [m[0] + p[0], m[1], m[2] + p[2]]; k.quad(A, e, C, c, col, { ...S, gloss: .2, n: [0, 1, 0] }); k.quad(A, e, C, c, col, { ...S, n: [0, -1, 0] }); } bar(k, [x, y0 - .3, z], c, .01, '#4a6a34', { n: 3, ...S }); }
}
function planter(k, x, z, w, d, seed, rot = 0, t = true) {
  k.at(x, F, z, rot, () => {
    for (const [a, b, c, e] of [[0, -d / 2 + .11, w, .22], [0, d / 2 - .11, w, .22], [-w / 2 + .11, 0, .22, d - .44], [w / 2 - .11, 0, .22, d - .44]]) k.box(a, 0, b, c, .42, e, '#cbb99f', { kind: 'ashlar', scale: .5, gloss: .3, seg: .8 });
    k.poly(k.rect(-w / 2 + .2, -d / 2 + .2, w / 2 - .2, d / 2 - .2), .32, true, '#33281d'); k.block(-w / 2, -d / 2, w / 2, d / 2, 0, .9);
    const n = max(3, round(w * d / 1.1)), r = rng(seed); for (let i = 0; i < n; i++) leaves(k, (r() - .5) * (w - 1), .5, (r() - .5) * (d - 1), .48, .32, 26, seed * 3 + i, .15); if (t) tree(k, 0, 0, seed, 4.7, .3);
  });
}
function bin(k, x, z) { k.cyl(x, F, z, .24, .24, .85, '#6a6c70', { n: 14, ...METAL, ...S }); k.cyl(x, F + .85, z, .26, .18, .14, '#3a3b3e', { n: 14, ...S }); k.post(x, z, .25, F, F + 1); }
const PLAN = [['BOYLSTON ARCADE', B], ['NEWBURY ARCADE', N], ['BACK BAY ARCADE', K], ['HUNTINGTON ARCADE', H]];
function directory(k, x, z, rot, y = F) {
  k.at(x, y, z, rot, () => {
    k.box(0, 0, 0, 1.15, 2.25, .24, '#24363f', { gloss: .5, seg: 1, solid: true });
    const draw = (g, w, h) => {
      g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#24363f'; g.fillRect(0, 0, w, h * .13); g.fillStyle = '#fff'; g.font = `700 ${h * .05}px Arial`; g.textAlign = 'center'; g.fillText('DIRECTORY', w / 2, h * .085);
      const X = v => w * (.1 + (v + 455) / 200 * .8), Z = v => h * (.17 + (v - 70) / 320 * .62); g.lineCap = 'round'; g.lineWidth = w * .05;
      const lines = [[B, '#d58a2a', B.at(-15, 0), B.at(150, 0)], [N, '#c8552a', N.at(6, 0), R.at(26, 0)], [K, '#3a86a8', K.at(6, 0), K.at(88, 0)], [K2, '#3a86a8', K2.at(0, 0), RC], [H, '#a54a86', H.at(0, 0), H.at(125, 0)], [Q, '#58a29a', Q.at(6, 0), Q.at(48, 0)]]; for (const [, c, a, b] of lines) { g.strokeStyle = c; g.beginPath(); g.moveTo(X(a[0]), Z(a[1])); g.lineTo(X(b[0]), Z(b[1])); g.stroke(); }
      g.fillStyle = '#c8202f'; g.beginPath(); g.arc(X(COURT.x), Z(COURT.z), w * .04, 0, 7); g.fill(); g.textAlign = 'left'; g.fillStyle = '#24363f'; g.font = `600 ${h * .026}px Arial`; ['BOYLSTON', 'NEWBURY', 'BACK BAY', 'HUNTINGTON'].forEach((t, i) => { g.fillStyle = lines[[0, 1, 2, 4][i]][1]; g.fillRect(w * .1, h * (.83 + i * .038), w * .05, h * .022); g.fillStyle = '#24363f'; g.fillText(t + ' ARCADE', w * .19, h * (.85 + i * .038)); });
    };
    board(k, 0, .5, .125, 1, 1.66, 420, draw, { glow: .5 }); k.at(0, 0, 0, PI, () => board(k, 0, .5, .125, 1, 1.66, 420, draw, { glow: .5 }));
  });
}
function kiosk(k, x, z, name, pal, kind, o = {}) {
  const N8 = 8, R0 = o.r || 2.15, r = rng(name.length * 7 + 3), c = o.col || '#5a3420', half = R0 * Math.tan(PI / N8);
  k.at(x, F, z, o.rot || 0, () => {
    k.lathe(0, 0, 0, [[R0 + .3, 0], [R0 + .3, .16], [R0 + .1, .16]], '#b5a48c', { n: 8, from: PI / 8, to: PI * 2 + PI / 8, seg: 1 }); k.lathe(0, .16, 0, [[R0 - .42, 0], [R0 - .42, 2.4]], c, { n: 8, from: PI / 8, to: PI * 2 + PI / 8, seg: 1.2 });
    k.lathe(0, 2.3, 0, [[R0 - .5, 0], [R0 + .12, 0], [R0 + .12, .42], [R0 - .5, .5], [.4, .5]], c, { n: 8, from: PI / 8, to: PI * 2 + PI / 8, seg: 1, gloss: .3 }); k.post(0, 0, R0 * 1.12, 0, 2.7);
    for (let i = 0; i < N8; i++) k.at(0, 0, 0, i * PI / 4, () => {
      if (o.bar && i % 2 === 0) { k.box(0, .16, R0 - .2, half * 1.9, .9, .4, c, { kind: 'wood', gloss: .4, seg: .9 }); k.box(0, 1.06, R0 - .16, half * 2, .05, .5, '#ded7cb', { gloss: .7, bottom: true, seg: 1 }); for (let j = 0; j < 4; j++) k.cyl(-.45 + j * .3, 1.11, R0 - .15, .04, .05, .13, pal[j % pal.length], { n: 7, ...S }); board(k, 0, 1.45, R0 - .4, half * 1.6, .7, 300, (g, w, h) => { g.fillStyle = '#1b1c1d'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2ead8'; for (let j = 0; j < 5; j++) { g.fillRect(w * .08, h * (.14 + j * .16), w * (.4 + (j * 3 % 4) * .06), h * .05); g.fillRect(w * .8, h * (.14 + j * .16), w * .1, h * .05); } }, { glow: .5 }); }
      else k.at(0, .16, 0, 0, () => shelf(k, 0, R0 - .22, 0, half * 1.86, 2.1, 5, kind, pal, r, { col: c, glow: .12, back: '#8a5a3a', d: .4, gaps: .04 }));
      k.box(0, 2.26, R0 - .1, half * 1.8, .03, .1, LAMP, { glow: 6, bottom: true, skip: 'nsewt', ...S }); if (i % 2 === 0) { k.box(0, 2.34, R0 + .1, half * 1.96, .36, .08, o.sign || '#3c4448', { gloss: .3, seg: 1 }); letters(k, 0, 2.4, R0 + .145, .24, name, '#fff6e0', { max: half * 1.9 }); }
    });
    for (let i = 0; i < 4; i++) k.light(cos(i * PI / 2 + .4) * (R0 + .45), 2.15, sin(i * PI / 2 + .4) * (R0 + .45), { power: 20, col: '#ffe0b0', r: .12 });
  });
}
function cart(k, x, s, name, pal, kind, rot = 0) {
  const r = rng(name.length + 11); k.at(x, F, s, rot, () => {
    k.box(0, 0, 0, 1.3, .95, 2.5, '#6b4229', { kind: 'wood', gloss: .4, seg: .8, solid: true }); for (const t of [PI / 2, -PI / 2]) k.at(0, .95, 0, t, () => shelf(k, 0, .32, 0, 2.3, 1.05, 3, kind, pal, r, { col: '#6b4229', d: .3, back: '#e9dcc0', glow: .2, gaps: .04 }));
    k.box(0, 2.12, 0, 1.4, .3, 2.6, '#33393c', { bottom: true, gloss: .3, seg: 1 }); for (const t of [PI / 2, -PI / 2]) k.at(0, 0, 0, t, () => letters(k, 0, 2.16, .71, .21, name, '#fff6e0', { max: 2.3 })); for (const a of [-1, 1]) for (const b of [-1, 1]) bar(k, [a * .6, .95, b * 1.2], [a * .6, 2.12, b * 1.2], .025, STEEL, { n: 5, ...METAL, ...S }); for (const a of [-1, 1]) k.light(a * .95, 1.95, 0, { power: 14, col: '#ffe0b0', r: .1 });
  });
}
function hangSign(k, x, y, z, text, w = 3.4) { k.box(x, y, z, w, .5, .12, '#26343b', { gloss: .3, bottom: true, seg: 1 }); for (const q of [0, PI]) k.at(x, 0, z, q, () => letters(k, 0, y + .11, .066, .28, text, '#fff', { max: w - .3, glow: .8 })); for (const q of [-1, 1]) bar(k, [x + q * w * .4, y + .5, z], [x + q * w * .4, y + 2.4, z], .012, STEEL, { n: 3, ...S }); }

function drop(k, sT, sF, W, o = {}) {
  const dir = Math.sign(sF - sT), P = 3.05, st = { kind: 'ashlar', scale: .56, seg: .6 };
  k.stairs([0, sF], [0, sT], 2.7, G0, F, '#cfc3ae', { seg: 1.1, gloss: .35, riser: '#a89a84' });
  for (const q of [-1, 1]) {
    const x = q * 2.2; k.stairs([x, sF], [x, sT], .98, G0, F, '#77797c', { seg: 2, kind: 'treads', gloss: .4, riser: '#4a4c4f', side: '#9c9ea1', n: 26 });
    for (const e of [-1, 1]) { const d = x + e * .56, A = [d, G0 + .06, sF + dir * .9], M = [d, G0 + .1, sF], N1 = [d, F + .06, sT], E = [d, F + .06, sT - dir * .9], pt = [A, M, N1, E]; for (let i = 0; i < 3; i++) { const a = pt[i], b = pt[i + 1]; k.pane([a[0], a[1] + .1, a[2]], [b[0], b[1] + .1, b[2]], [b[0], b[1] + .92, b[2]], [a[0], a[1] + .92, a[2]], { op: .12 }); bar(k, [a[0], a[1] + .96, a[2]], [b[0], b[1] + .96, b[2]], .045, '#151516', { n: 6, gloss: .5, seg: 3 }); bar(k, [a[0], a[1] + .02, a[2]], [b[0], b[1] + .02, b[2]], .13, STEEL, { n: 4, ...METAL, seg: 2 }); k.solid([a[0], a[2]], [b[0], b[2]], min(a[1], b[1]) - .1, max(a[1], b[1]) + 1); } for (const e2 of [A, E]) bar(k, [d, e2[1], e2[2]], [d, e2[1] + .96, e2[2]], .045, '#151516', { n: 6, ...S }); }
    const cap = (d0, d1) => k.quad([d0, G0 + .02, sF], [d1, G0 + .02, sF], [d1, F + .02, sT], [d0, F + .02, sT], '#a9abad', { ...METAL, seg: 1.4, toward: [0, 40, (sF + sT) / 2] }); cap(q * 1.35, q * 1.68); cap(q * 2.72, q * P);
    for (const e of [1.28]) { bar(k, [q * e, G0 + .95, sF], [q * e, F + .95, sT], .025, STEEL, { n: 6, ...METAL, seg: 2 }); for (let i = 0; i <= 6; i++) { const t = i / 6; bar(k, [q * e, G0 + (F - G0) * t, sF + (sT - sF) * t], [q * e, G0 + .95 + (F - G0) * t, sF + (sT - sF) * t], .014, STEEL, { n: 4, ...METAL, ...S }); } }
    const a = [q * P, q * dir > 0 ? sT : sF], b = [q * P, q * dir > 0 ? sF : sT]; k.wall(q > 0 ? [q * P, min(sT, sF)] : [q * P, max(sT, sF)], q > 0 ? [q * P, max(sT, sF)] : [q * P, min(sT, sF)], G0, F, STONE, st);
    k.box(q * (P + .06), F - .02, (sT + sF) / 2, .16, .06, abs(sT - sF), '#e2d8c6', { seg: 1.6 });
    k.rail([[q * (P + .06), F, sT], [q * (P + .06), F, sF], [q * W(sF), F, sF]], { style: 'glass', h: 1.08, op: .1, top: STEEL });
    const L = W(sF) - P, fr = dir > 0 ? [[q > 0 ? P : -W(sF), sF], [q > 0 ? W(sF) : -P, sF]].reverse() : [[q > 0 ? P : -W(sF), sF], [q > 0 ? W(sF) : -P, sF]]; if (dir > 0) between(k, [fr[1][0], sF], [fr[0][0], sF], G0, l => front(k, l, q, o)); else between(k, [fr[1][0], sF], [fr[0][0], sF], G0, l => front(k, l, q, o));
  }
}
function front(k, l, q, o) { k.wall([0, 0], [l, 0], 0, F - G0, STONE, { kind: 'ashlar', scale: .56, seg: .6 }); if (q === (o.lift || 1)) liftDoor(k, l / 2, .05); else posterWall(5, 1)(k, l); }

function boylston(k) {
  const sT = -3.4, sF = -13, s0 = -17.5, s1 = 3.6, W = 5.4, Y = 16.6;
  k.room('entrance', () => {
    inArc(k, B, () => {
      const f = { kind: 'tiles', scale: .6, gloss: .55 };
      k.ground(k.rect(-W, s0, W, sF), G0, FLOOR, f); k.box(0, G0, s0 + 1.5, 6.5, .015, 2.4, '#3a3a3c', { kind: 'carpet', skip: 'nsew' });
      for (const q of [-1, 1]) k.ground(k.rect(q * 3.05, sF, q * W, sT), F, FLOOR, f); k.ground(k.rect(-W, sT, W, s1), F, FLOOR, f);
      k.wall([W, s0], [W, sF], G0, F, STONE, { kind: 'ashlar', scale: .56 }); k.wall([-W, sF], [-W, s0], G0, F, STONE, { kind: 'ashlar', scale: .56 });
      between(k, [W, s0], [W, sF], G0, L => { k.box(L / 2, .6, .04, 3.2, 2.5, .08, '#12518f', { gloss: .4 }); letters(k, L / 2, 2.35, .09, .5, 'CHASE', '#fff'); k.box(L / 2, 1.05, .1, .8, .9, .1, '#8fc6e6', { glow: .7, ...S }); }); between(k, [-W, sF], [-W, s0], G0, L => posterWall(8, 2)(k, L));
      drop(k, sT, sF, () => W, {});
      k.at(0, 0, s0, PI, () => 0); between(k, [-W, s0], [W, s0], G0, L => {
        const y1 = Y - G0, m = L / 2; curtain(k, m - 3.4, 0, 3.1, { every: 1.7, col: '#6b7274', op: .08 }); k.at(m + 3.4, 0, 0, 0, () => curtain(k, m - 3.4, 0, 3.1, { every: 1.7, col: '#6b7274', op: .08 })); k.at(0, 0, 0, 0, () => curtain(k, L, 3.1, y1, { every: 1.8, rows: [4.9, 6.7, 8.5, 10.3, 12.1, 13.9], col: '#6b7274', t: .07, op: .1 }));
        k.box(m, 3.02, -.1, L, .24, .5, '#7f8486', { ...METAL, bottom: true }); k.solid([m - 3.4, 0], [m + 3.4, 0], 0, 3);
        for (const c of [-2.15, 2.15]) { k.lathe(m + c, 0, 0, [[1.16, 2.45], [1.16, 2.95]], '#8d9294', { n: 24, ...METAL, ...S }); k.lathe(m + c, 0, 0, [[1.14, 2.95], [1.14, 2.45], [0, 2.45]], '#7d8284', { n: 24, ...S, smooth: false }); for (const a of [0, 1, 2, 3]) { const t = a * PI / 2 + .5, e = [cos(t) * 1.08, sin(t) * 1.08]; k.pane([m + c, .05, 0], [m + c + e[0], .05, e[1]], [m + c + e[0], 2.42, e[1]], [m + c, 2.42, 0], { op: .1 }); bar(k, [m + c + e[0], 0, e[1]], [m + c + e[0], 2.45, e[1]], .03, '#8d9294', { n: 4, ...S }); bar(k, [m + c, .08, 0], [m + c + e[0], .08, e[1]], .05, '#8d9294', { n: 4, ...S }); } for (const [a, b] of [[.35, 1.2], [1.95, 2.8]]) for (let i = 0; i < 4; i++) { const t0 = a + (b - a) * i / 4, t1 = a + (b - a) * (i + 1) / 4, v = t => [m + c + cos(t) * 1.14, sin(t) * 1.14]; k.pane([v(t0)[0], .02, v(t0)[1]], [v(t1)[0], .02, v(t1)[1]], [v(t1)[0], 2.45, v(t1)[1]], [v(t0)[0], 2.45, v(t0)[1]], { op: .1 }); } }
        for (const x of [m - .85, m, m + .85]) bar(k, [x, 0, 0], [x, 3, 0], .04, '#8d9294', { n: 4, ...S }); k.pane([m - .85, 0, 0], [m + .85, 0, 0], [m + .85, 3, 0], [m - .85, 3, 0], { op: .08 }); letters(k, m, 3.5, .06, .6, 'BOYLSTON STREET', '#3c4346', { glow: .1 });
      });
      for (const q of [-1, 1]) between(k, q > 0 ? [W, s0] : [-W, -4], q > 0 ? [W, -4] : [-W, s0], F, L => { k.box(L / 2, 0, .02, L, .3, .24, STONE, { seg: 1.2 }); curtain(k, L, .3, Y - F, { every: 1.9, rows: [2.7, 5, 7.3, 9.4], col: '#6b7274', t: .08, op: .09 }); });
      const rf = { n: 4, ...S }; for (let i = 0; i <= 10; i++) { const s = s0 + (s1 - s0) * i / 10; k.box(0, Y - .1, s, W * 2, .42, .16, WHITES, { bottom: true, seg: 2, skip: 't' }); } for (let i = 0; i <= 6; i++) bar(k, [-W + W * i / 3, Y + .3, s0], [-W + W * i / 3, Y + .3, s1], .05, WHITES, rf); for (let i = 0; i < 3; i++) k.pane([-W, Y + .34, s0 + (s1 - s0) * i / 3], [W, Y + .34, s0 + (s1 - s0) * i / 3], [W, Y + .34, s0 + (s1 - s0) * (i + 1) / 3], [-W, Y + .34, s0 + (s1 - s0) * (i + 1) / 3], { op: .1 });
      sheet(k, [-W, Y + .5, s0], [W, Y + .5, s0], [W, Y + .5, s1], [-W, Y + .5, s1], [0, 1, 0]); sheet(k, [-W, 6, s0 - .25], [W, 6, s0 - .25], [W, Y, s0 - .25], [-W, Y, s0 - .25], [0, 0, -1]);
      for (const s of [-14.5, -8.5, -1]) for (const q of [-1, 1]) { k.light(q * 3.6, 12.5, s, { power: 150, col: '#ffe6c2', r: .4 }); bar(k, [q * 3.6, 12.7, s], [q * 3.6, Y, s], .012, STEEL, { n: 3, ...S }); k.cyl(q * 3.6, 12.6, s, .3, .3, .1, '#fff0d4', { glow: 5, n: 14, ...S }); k.quad([q * 3.6 - .28, 12.59, s + .28], [q * 3.6 + .28, 12.59, s + .28], [q * 3.6 + .28, 12.59, s - .28], [q * 3.6 - .28, 12.59, s - .28], LAMP, { glow: 5, n: [0, -1, 0], ...S }); }
      palm(k, 4.7, sF - .75, 3, G0, 2.1); palm(k, -4.7, sF - .75, 4, G0, 2.1); directory(k, -4.55, -.6, PI / 2);
    });
    for (const [q, p0, name] of [[-1, -3.4, 'lululemon'], [1, -3.4, 'SKIMS']]) between(k, B.at(q > 0 ? p0 : 5.7, q * (q > 0 ? 5.6 : 5.6)), B.at(q > 0 ? 5.7 : p0, q * 5.6), F, L => { shop(k, L, name, { posts: [] }); });
    inArc(k, B, () => { for (const q of [-1, 1]) { between(k, q > 0 ? [5.6, -4] : [-5.6, s1], q > 0 ? [5.6, s1] : [-5.6, -4], F, L => { upper(k, L, TOP, 5.8); curtain(k, L, 5.8, Y - F, { every: 1.9, rows: [8.4], col: '#6b7274', t: .08, solid: false }); }); k.box(q * 5.5, F, -3.75, .3, TOP, .5, STONE, { kind: 'ashlar', scale: .56, solid: true }); k.poly(k.rect(q * W, sT, q * 5.6, s1), F, true, FLOOR, { kind: 'tiles', scale: .6 }); }
      const e = B.eave, r = B.ridge, up = Y + .3; for (const q of [-1, 1]) k.quad([0, r, s1], [q * 5.6, e, s1], [q * 5.6, up, s1], [0, up, s1], '#e4ded2', { kind: 'plaster', n: [0, 0, -1], seg: .8 }); });
  });
}
function lobby(k, L) {
  const D = 7.2, h = 3.75, a = L / 2 - 6.6, b = L / 2 + 6.6, W = { seg: .7 }, bg = '#0f2a3f';
  for (const [x0, x1, s] of [[0, a, 21], [b, L, 27]]) {
    const w = x1 - x0; k.wall([x0, 0], [x1, 0], 0, TOP, bg, W); k.box((x0 + x1) / 2, 0, .02, w, .14, .06, '#0a1a28');
    board(k, (x0 + x1) / 2, .55, .03, w - .9, 2.9, 1100, (g, cw2, ch) => { const r = rng(s), v = g.createLinearGradient(0, 0, 0, ch); v.addColorStop(0, '#20456b'); v.addColorStop(.5, '#e08a5a'); v.addColorStop(.72, '#f4c98a'); v.addColorStop(1, '#2b4a63'); g.fillStyle = v; g.fillRect(0, 0, cw2, ch); g.fillStyle = '#5f86a0'; g.fillRect(0, ch * .74, cw2, ch * .26); for (let i = 0; i < 90; i++) { const x = r() * cw2, w2 = cw2 * (.008 + r() * .018), c = abs(x / cw2 - .5), hh = ch * (.05 + r() * .12 + max(0, .3 - c) * r() * 1.1); g.fillStyle = ['#1b2c3f', '#24394d', '#2f4860', '#3a3340'][floor(r() * 4)]; g.fillRect(x, ch * .8 - hh, w2, hh + ch * .06); g.fillStyle = 'rgba(255,220,150,.75)'; for (let j = 0; j < 12; j++) if (r() > .5) g.fillRect(x + r() * w2 * .8, ch * .8 - r() * hh, 2, 3); } g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 ${ch * .16}px Arial`; g.fillText('VIEW BOSTON', cw2 / 2, ch * .26); g.font = `400 ${ch * .07}px Arial`; g.fillText('360 degrees, 50 floors up', cw2 / 2, ch * .37); }, { glow: .75 });
  }
  k.box((a + b) / 2, 3.1, -.05, b - a, TOP - 3.1, .5, bg, { bottom: true, gloss: .4 }); letters(k, (a + b) / 2, 3.24, .21, .52, 'VIEW BOSTON', '#fff', { space: .12 }); for (const x of [a + .2, b - .2]) k.box(x, 0, 0, .4, 3.1, .4, bg, { gloss: .4, solid: true });
  k.ground([[a, 0], [b, 0], [b, -D], [a, -D]], 0, '#cfd3d4', { kind: 'terrazzo', scale: 1.2, gloss: .6 }); k.ceiling([[a, -.3], [b, -.3], [b, -D], [a, -D]], h, '#1b3347'); k.wall([a, -D], [b, -D], 0, h, '#dfe3e4', { ...W, kind: 'marble', scale: 1.6, gloss: .5 }); k.wall([a, 0], [a, -D], 0, h, '#17405f', W); k.wall([b, -D], [b, 0], 0, h, '#17405f', W);
  const m = (a + b) / 2; for (const x of [m - 1.3, m + 1.3]) liftDoor(k, x, -D + .05); letters(k, m, 2.85, -D + .03, .36, 'ELEVATORS TO FLOOR 52', '#17405f', { glow: 0, max: 5 });
  for (let i = 0; i < 5; i++) k.box(m, h - .05, -.9 - i * 1.4, 9 - i * .4, .04, .1, '#bfe4ff', { glow: 5, bottom: true, skip: 'nsewt', seg: 3 }); for (const x of [-3.4, 0, 3.4]) k.light(m + x, h - .35, -3.6, { power: 85, col: '#f3f1ea', r: .3 });
  k.box(b - 1.7, 0, -3.4, .7, 1.05, 3.2, '#e6eaeb', { gloss: .5, solid: true }); k.box(b - 1.7, 1.05, -3.4, .8, .05, 3.3, '#17405f', { gloss: .6, bottom: true }); for (const z of [-4.2, -2.6]) k.box(b - 1.55, 1.1, z, .05, .3, .42, INK, S); k.at(b - .03, 0, -3.4, -PI / 2, () => letters(k, 0, 2.2, 0, .34, 'TICKETS', '#fff')); board(k, 0, 0, 0, .01, .01, 8, () => 0);
  for (const z of [-2, -4.4]) for (const x of [a + 1.1, a + 3]) { k.cyl(x, 0, z, .16, .16, .03, INK, { n: 10, ...S }); bar(k, [x, 0, z], [x, .95, z], .025, STEEL, { n: 6, ...METAL, ...S }); k.post(x, z, .12, 0, 1); } for (const z of [-2, -4.4]) bar(k, [a + 1.1, .9, z], [a + 3, .86, z], .022, '#17405f', { n: 5, ...S });
}
function court(k) {
  const h = COURT.h, e = 11.7, apex = 20.7, C = 6.2, f = { kind: 'tiles', scale: .6, gloss: .55, seg: .95 };
  const jam = (A, s, d) => { const p = A.at(s, d), dx = p[0] - COURT.x, dz = p[1] - COURT.z, c = cos(COURT.turn), t = sin(COURT.turn); return [dx * c + dz * t, dz * c - dx * t]; };
  const bE = 140.5, kS = 8.6, hS = 1.2;
  k.at(COURT.x, 0, COURT.z, COURT.turn, () => {
    k.floor(k.rect(-h, -h, h, h), F); k.poly(k.rect(-h, -h, h, h), F, true, FLOOR, { ...f, holes: [k.rect(-9, -9, 9, 9)] }); k.poly(k.rect(-9, -9, 9, 9), F, true, BAND, { ...f, holes: [k.rect(-8.2, -8.2, 8.2, 8.2)] }); k.poly(k.rect(-8.2, -8.2, 8.2, 8.2), F, true, FLOOR, { ...f, turn: PI / 4 });
    const walls = { n: [[-h, -h], [h, -h]], e: [[h, -h], [h, h]], s: [[h, h], [-h, h]], w: [[-h, h], [-h, -h]] }, y = F, side = (key, items) => between(k, ...walls[key], y, L => {
      const clear = []; for (const [a, b, type, x, col] of items) k.at(a, 0, 0, 0, () => {
        const l = b - a; if (type === 'open') { clear.push([a, b]); k.wall([0, 0], [l, 0], GATE, 4.75, PANEL, { kind: 'ashlar', scale: 1.05, solid: false }); const n = 14, R1 = l * .5, c = col || '#8e2f24', w = min(l - 1, 7.4); for (let i = 0; i < n; i++) { const u0 = -w / 2 + w * i / n, u1 = -w / 2 + w * (i + 1) / n, v = u => .42 * (1 - (2 * u / w) ** 2); k.quad([R1 + u0, 3.78, .32], [R1 + u1, 3.78, .32], [R1 + u1, 4.4 + v(u1), .32], [R1 + u0, 4.4 + v(u0), .32], c, { seg: 2, gloss: .3 }); k.quad([R1 + u0, 4.4 + v(u0), .32], [R1 + u1, 4.4 + v(u1), .32], [R1 + u1, 4.4 + v(u1), 0], [R1 + u0, 4.4 + v(u0), 0], c, { seg: 2, n: [0, 1, 0] }); } k.quad([R1 - w / 2, 3.78, 0], [R1 + w / 2, 3.78, 0], [R1 + w / 2, 3.78, .32], [R1 - w / 2, 3.78, .32], c, { seg: 2, n: [0, -1, 0] }); letters(k, R1, 3.98, .335, .44, x, '#fbe9c6', { max: w - .5, font: 'Georgia, serif', space: .1 }); }
        else if (type === 'shop') { shop(k, l, x, { posts: [] }); k.wall([0, 0], [l, 0], TOP, 4.75, PANEL, { kind: 'ashlar', scale: 1.05, solid: false }); } else { k.wall([0, 0], [l, 0], 0, 4.75, STONE, { kind: 'ashlar', scale: .56, seg: .6 }); k.box(l / 2, 0, .02, l, .3, .08, '#8f8475', { seg: 1.2 }); x?.(k, l); }
      });
      upper(k, L, 4.75, e - F);
    });
    const P = v => v + h, bw = [jam(B, bE, -B.W)[0], jam(B, bE, B.W)[0]], kz = [jam(K, kS, K.W)[1], jam(K, kS, -K.W)[1]], hx = [-13.75, -5.2];
    side('n', [[0, P(bw[0]), 'wall', posterWall(3, 2)], [P(bw[0]), P(bw[1]), 'open', 'BOYLSTON ARCADE'], [P(bw[1]), 2 * h, 'wall', posterWall(6, 2)]]);
    side('e', [[0, P(kz[0]), 'wall', (k2, l) => { posterWall(11, 3)(k2, l); }], [P(kz[0]), P(kz[1]), 'open', 'BACK BAY ARCADE'], [P(kz[1]), 2 * h, 'wall', posterWall(14, 2)]]);
    side('s', [[0, h + 4.6, 'wall', (k2, l) => { for (const [x, t] of [[l * .3, 'OFFICES 101 HUNTINGTON'], [l * .75, 'GUEST SERVICES']]) k2.at(x - 2.4, 0, 0, 0, () => doors(t, { w: 2.8 })(k2, 4.8)); }], [h + 4.6, h + 5.2, 'wall'], [h - hx[1], h - hx[0], 'open', 'HUNTINGTON ARCADE'], [h - hx[0], 2 * h, 'wall']]);
    side('w', [[.4, 9.4, 'shop', 'BLUE BOTTLE COFFEE'], [0, .4, 'wall'], [9.4, 11.2, 'wall'], [11.2, 18.8, 'wall', doors('HYNES  ·  SHERATON', { w: 5.4 })], [18.8, 2 * h, 'wall', posterWall(18, 3)]]);
    const face4 = fn => { for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * PI / 2, () => fn(i)); }, o = { n: 4, ...S, gloss: .25 }, yy = t => e + (apex - e) * t;
    face4(i => {
      const T = (x, t) => [x * (1 - t), yy(t), -h * (1 - t)], nn = [0, h, -(apex - e)], l = hypot(h, apex - e), n2 = [0, h / l, -(apex - e) / l];
      k.pane(T(-h, 0), T(h, 0), T(h, .5), T(-h, .5), { op: .09 }); k.pane(T(-h, .5), T(h, .5), T(h, .999), T(-h, .999), { op: .09 }); const G = p => [p[0], p[1] + .16, p[2]]; k.quad(G(T(-h, 0)), G(T(h, 0)), G(T(h, .995)), G(T(-h, .995)), '#e9f1fb', { kind: 'sky', glow: .2, n: n2, seg: 6 });
      for (let j = 0; j < 12; j++) bar(k, T(-h, j / 12), T(h, j / 12), j ? .035 : .1, CREAMS, o); for (let j = 1; j < 18; j++) { const x = -h + 2 * h * j / 18, t = 1 - abs(x) / h; bar(k, [x, e, -h], [x, yy(t), -h * (1 - t)], .04, CREAMS, o); }
      bar(k, T(-h, 0), [0, apex - .05, 0], .16, DARKS, o); const b = .42; bar(k, [-h * (1 - b), yy(b) - .25, -h * (1 - b)], [h * (1 - b), yy(b) - .25, -h * (1 - b)], .13, DARKS, o);
      const c0 = [-C, 11.2, -C], y1 = t => yy(t) - .25; for (const to of [[-h * .98, e + .1, -h * .98], [-C, y1(0) + .3, -h], [-h, y1(0) + .3, -C], [0, y1(b), -h * (1 - b)], [-h * (1 - b), y1(b), 0], [-h * (1 - b), y1(b), -h * (1 - b)], [0, apex - .9, 0]]) bar(k, c0, to, .13, DARKS, o);
      k.lathe(-C, F, -C, [[.8, 0], [.8, .5], [.66, .56], [.66, 3.4], [.72, 3.46], [.72, 3.66], [.66, 3.72], [.66, 4.7], [.74, 4.78], [.74, 5.1], [.5, 5.2]], STONE, { n: 20, seg: 1 }); k.post(-C, -C, .7, F, 12); k.cyl(-C, 10.6, -C, .34, .22, .9, DARKS, { n: 8, ...S });
      for (const a of [PI / 4, PI * 3 / 4, PI * 5 / 4, PI * 7 / 4]) { sconce(k, -C + cos(a) * .55, F + 3.2, -C + sin(a) * .55, cos(a), sin(a)); k.light(-C + cos(a) * 1.15, F + 4.1, -C + sin(a) * 1.15, { power: 30, col: '#ffd89c', r: .14 }); }
      for (const x of [-11.5, 0, 11.5]) k.light(x, 11, -11.8, { power: 95, col: '#ffe4ba', r: .3 }); k.cyl(0, apex - 1.1, 0, .3, .3, .5, DARKS, { n: 8, ...S });
    });
    kiosk(k, -C, -C, 'TREE HOUSE BREWING', ['#d99a2a', '#8a4a1a', '#e9c15a'], 'bottle', { bar: true, col: '#6b4a2c', sign: '#2f4a34' }); kiosk(k, C, -C, 'LOVEPOP', ['#e2707c', '#f2c14e', '#5fa8a0', '#7d5ba6', '#f4ead9'], 'card', { col: '#efe6da', sign: '#c23a4e' }); kiosk(k, -C, C, 'BOSTON TOPS', ['#3a5a8a', '#8f3430', '#5f7f55', '#d8d3ca', '#4a4f5a', '#b8788a', '#2a2f3a'], 'shirt', { col: '#5a2f1c', sign: '#4a5257' });
    k.at(C, F, C, 0, () => { k.lathe(0, 0, 0, [[1.9, 0], [1.9, .46], [1.35, .46], [1.35, .7], [.7, .7]], '#a8743f', { n: 20, seg: 1, kind: 'wood', gloss: .4 }); k.post(0, 0, 1.9, 0, .7); });
    for (const [x, z, s] of [[-10.6, -2.2, 31], [10.8, -10.8, 33], [1.2, 12.3, 34]]) palm(k, x, z, s, F, 2.2); directory(k, 0, -1.5, .4); bench(k, 1.6, 2.6, .3); bench(k, -2, 2.6, -.3); bin(k, 11.8, 9.6);
  });
  const c = (x, z) => cw(x, z), kz0 = jam(K, kS, K.W)[1], kz1 = jam(K, kS, -K.W)[1], bx0 = jam(B, bE, -B.W)[0], bx1 = jam(B, bE, B.W)[0];
  gate(k, c(bx0, -h), c(bx1, -h), B.at(bE, -B.W), B.at(bE, B.W)); gate(k, c(h, kz0), c(h, kz1), K.at(kS, K.W), K.at(kS, -K.W)); gate(k, c(-5.2, h), c(-13.75, h), H.at(hS, H.W), H.at(hS, -H.W));
}
function arcades(k) {
  const z = (v, q = 0) => (v - B.a[1] + B.u[0] * q * B.W) / B.u[1], sh = (a, b, n, q) => [z(a, q), z(b, q), 'shop', n], nMid = z(102.1, 1), sMid = z(207.5, 1);
  const west = [sh(98.1, 109.5, 'Bonobos', -1), sh(110.3, 121.7, 'Ray-Ban', -1), [z(121.9, -1), z(128.6, -1), 'wall', doors('888 BOYLSTON', { w: 3.4 })], sh(128.9, 140.3, 'Canada Goose', -1), sh(140.8, 152, 'EATALY', -1), sh(153, 164.2, 'WARBY PARKER', -1), sh(164.9, 176.3, 'Madewell', -1), [z(177, -1), z(216.9, -1), 'fn', lobby], sh(217.5, 225.3, 'FALCONERI', -1), [z(226.1, -1), 140.5, 'shop', 'KENDRA SCOTT']];
  const east = [[5.7, nMid - 4, 'wall'], [nMid - 4, nMid + 4, 'open'], sh(106.9, 130, 'ARITZIA', 1), sh(130.7, 142.1, 'EARLS KITCHEN + BAR', 1), sh(142.9, 156.1, 'SEPHORA', 1), [z(156.9, 1), z(164.5, 1), 'glass'], sh(164.9, 176.3, 'BUCK MASON', 1), sh(177.1, 188.2, 'MACKAGE', 1), sh(189, 202.3, 'vineyard vines', 1), [sMid - 4.6, sMid + 4.6, 'open'], [z(212.7, 1), 140.5, 'shop', 'POLO RALPH LAUREN']];
  street(k, B, 'boylston', 3.6, 140.5, { '-1': west, 1: east });
  k.room('boylston0', () => endWall(k, B, 3.6, -1, 99)); k.room('boylston3', () => endWall(k, B, 140.5, 1, F + GATE));
  k.room('boylston0', () => inArc(k, B, () => { hangSign(k, 3.4, F + 3.95, nMid - 5.2, 'NEWBURY ARCADE'); bench(k, 0, 26, PI / 2); palm(k, 0, 24, 41, F, 2.3); palm(k, 0, 28, 42, F, 2.3); cart(k, 0, 15.5, 'CITY CASES', ['#2b3a4c', '#d9657a', '#f2c14e', '#efe9de'], 'carton'); }));
  k.room('boylston1', () => inArc(k, B, () => { for (const s of [39, 56.5]) { palm(k, 0, s - 1.7, s, F, 2.3); bench(k, 0, s, PI / 2); palm(k, 0, s + 1.7, s + 1, F, 2.3); } bin(k, -1.1, 48); const r = rng(5); for (const [x, s] of [[2.3, 45], [2.2, 47.6], [2.6, 50.4]]) k.at(x, F, s, 0, () => cafe(k, 0, 0, r, '#b5874f')); }));
  k.room('boylston2', () => inArc(k, B, () => { directory(k, 0, 74, 0); for (const s of [80, 92]) { palm(k, 0, s - 1.7, s, F, 2.3); bench(k, 0, s, PI / 2); palm(k, 0, s + 1.7, s + 1, F, 2.3); } }));
  k.room('boylston3', () => inArc(k, B, () => { hangSign(k, 3, F + 3.95, sMid - 5.6, 'SAKS FIFTH AVENUE'); hangSign(k, 0, F + 4.6, 134, 'CENTER COURT'); palm(k, 0, 124, 61, F, 2.3); bench(k, 0, 126, PI / 2); bin(k, 1.2, 122); }));
  const nS = N.inv(...B.at(nMid, B.W))[0] + .9; k.room('newbury0', () => { gate(k, B.at(nMid - 4, B.W), B.at(nMid + 4, B.W), N.at(nS, N.W), N.at(nS, -N.W)); endWall(k, N, nS, -1, F + GATE); });
  const nE = 150.6, st0 = 135, st1 = 144.6;
  street(k, N, 'newbury', nS, nE, { 1: [[nS, 13, 'wall', posterWall(2, 1)], [13, 24, 'shop', ''], [24.3, 35.5, 'shop', 'MiniLuxe'], [35.7, 52, 'wall', posterWall(23, 5)], [52, 60, 'wall', doors('MANDARIN ORIENTAL', { w: 3.8, col: '#4a2f1f' })], [60, 92, 'wall', posterWall(30, 9)], [92.3, 104.3, 'shop', 'CITIZENS PRIVATE BANK'], [104.6, 126, 'glass'], [126, nE, 'fn', stairSide]], '-1': [[nS, 13, 'wall', posterWall(4, 1)], [13, 33, 'shop', 'ARITZIA'], [33.3, 48.5, 'glass'], [48.5, 68.5, 'wall', posterWall(40, 6)], [68.5, 100, 'glass'], [100, 126, 'glass'], [126, nE, 'glass']] });
  function stairSide(k2, L) { const X = s => s - 126; k2.wall([0, 0], [X(133), 0], 0, TOP, STONE, { kind: 'ashlar', scale: .56 }); posterWall(50, 3)(k2, X(133)); k2.wall([X(145.6), 0], [L, 0], 0, TOP, STONE, { kind: 'ashlar', scale: .56 }); k2.at(X(145.6), 0, 0, 0, () => liftDoor(k2, 2, .05)); k2.box(X(139.3), TOP - .5, -.05, 12.6, .5, .3, '#26343b', { bottom: true }); letters(k2, X(139.3), TOP - .4, .11, .3, 'RING ROAD  ·  STREET LEVEL', '#fff'); k2.rail([[X(135), 0, .02], [X(145.6), 0, .02]], { style: 'glass', h: 1.08, top: STEEL }); }
  k.room('ringroad', () => inArc(k, N, () => {
    const W0 = N.W, W1 = 6.3, c = (W0 + W1) / 2, st = { kind: 'ashlar', scale: .56, seg: .6 }, xe = nE - .6;
    k.ground(k.rect(W0 - .02, 133, W1, st0), F, FLOOR, { kind: 'tiles', scale: .6 }); k.stairs([c, st1], [c, st0], W1 - W0 - .1, G0, F, '#cfc3ae', { seg: 1, gloss: .35, riser: '#a89a84' }); k.wall([W1, 133], [W1, xe], G0, F + TOP, STONE, st); k.wall([W0, 133], [W1, 133], F, F + TOP, STONE, st); k.wall([W1, 145.6], [W0, 145.6], F - .5, F + TOP, STONE, { ...st, solid: false }); k.solid([W1, 145.6], [W0, 145.6], F, F + TOP);
    k.ceiling(k.rect(W0 - .1, 133, W1, 145.6), F + TOP, '#eeebe4'); k.wall([W0, st1], [W0, st0], G0, F, STONE, st); k.ground(k.rect(-1, st1, W1, xe), G0, FLOOR, { kind: 'tiles', scale: .6, gloss: .5 }); k.ceiling(k.rect(-1, st1, W1, xe), F - .5, '#eeebe4'); k.wall([-1, xe], [-1, st1], G0, F - .5, STONE, st); between(k, [-1, st1], [W0, st1], G0, L => { k.wall([0, 0], [L, 0], 0, F - .5 - G0, STONE, st); liftDoor(k, 2.4, .05); });
    between(k, [W1, xe], [-1, xe], G0, L => { curtain(k, L, 0, F - .5 - G0, { every: 1.2, rows: [2.5], col: '#6b7274' }); letters(k, L / 2, 2.9, .07, .3, 'RING ROAD', '#3c4346', { glow: .1 }); }); sheet(k, [W1, G0, xe + .3], [-1, G0, xe + .3], [-1, F - .6, xe + .3], [W1, F - .6, xe + .3], [0, 0, 1]);
    bar(k, [W1 - .07, G0 + .95, st1], [W1 - .07, F + .95, st0], .025, STEEL, { n: 6, ...METAL, seg: 2 }); for (const s of [136.5, 141]) { k.box(c, F + TOP - .04, s, .6, .03, .6, LAMP, { glow: 4, bottom: true, skip: 'nsewt', ...S }); k.light(c, F + TOP - .4, s, { power: 60, col: '#ffe6c2', r: .2 }); } for (const x of [.6, 4.6]) { k.box(x, F - .54, 147.3, .6, .03, .6, LAMP, { glow: 4, bottom: true, skip: 'nsewt', ...S }); k.light(x, F - .9, 147.3, { power: 70, col: '#ffe6c2', r: .2 }); }
  }));
  k.room('newbury1', () => inArc(k, N, () => { for (const s of [52, 66]) planter(k, -1.6, s, 1.8, 3.4, round(s), 0, true); bench(k, -1.5, 59, PI / 2); })); k.room('newbury0', () => inArc(k, N, () => { cart(k, -1.3, 40, 'SKY SOCKS', ['#e2707c', '#5fa8a0', '#f2c14e', '#33405a'], 'shirt'); directory(k, 3.4, 11.4, 0); }));
  k.room('newbury2', () => inArc(k, N, () => { planter(k, -1.6, 82, 1.8, 3.4, 82); planter(k, -1.6, 96, 1.8, 3.4, 96); bench(k, -1.5, 89, PI / 2); })); k.room('newbury3', () => inArc(k, N, () => { planter(k, -1.6, 112, 1.8, 3.4, 112); bench(k, -1.5, 119, PI / 2); bin(k, -2.9, 117); }));
  const ends = [N.at(nE, 3.2), N.at(nE, -3.2)]; k.room('bridge', () => { gate(k, ends[0], ends[1], R.at(.9, R.W), R.at(.9, -R.W), 3.1); endWall(k, N, nE, 1, F + 3.1); between(k, N.at(nE, N.W), ends[0], F, L => k.wall([0, 0], [L, 0], 0, 3.1, STONE, { kind: 'ashlar', scale: .56 })); between(k, ends[1], N.at(nE, -N.W), F, L => k.wall([0, 0], [L, 0], 0, 3.1, STONE, { kind: 'ashlar', scale: .56 })); });
  street(k, R, 'bridge', .9, 27, { 1: [[.9, 27, 'glass']], '-1': [[.9, 27, 'glass']] }); k.room('bridge0', () => { between(k, R.at(27, R.W), R.at(27, -R.W), F, L => shop(k, L, "DICK'S HOUSE OF SPORT", { posts: [], depth: 6 })); endWall(k, R, 27, 1, F + 3.15); inArc(k, R, () => { for (const s of [5, 13, 21]) k.light(0, 9.2, s, { power: 60, col: '#ffe6c2', r: .2 }); }); });
  const qS = Q.inv(...B.at(sMid, B.W))[0] + .8; k.room('saks0', () => { gate(k, B.at(sMid - 4.6, B.W), B.at(sMid + 4.6, B.W), Q.at(qS, Q.W), Q.at(qS, -Q.W)); });
  street(k, Q, 'saks', qS, 47, { 1: [[qS, 12.6, 'wall', posterWall(60, 1)], [12.6, 28, 'shop', 'wagamama'], [28.3, 47, 'wall', posterWall(63, 5)]], '-1': [[qS, 12.6, 'wall', posterWall(70, 1)], [12.6, 23.8, 'shop', "ANNA'S TAQUERIA"], [24.1, 35.2, 'shop', 'CAVA'], [35.5, 46.6, 'shop', 'CECARRE PIZZA']] }, { flat: GATE });
  k.room('saks0', () => { between(k, Q.at(47, Q.W), Q.at(47, -Q.W), F, L => { shop(k, L, 'SAKS FIFTH AVENUE', { posts: [], depth: 7 }); k.wall([0, 0], [L, 0], TOP, GATE, '#eeebe4', { solid: false }); }); inArc(k, Q, () => { const r = rng(9); for (const s of [17, 19.8, 30, 32.8, 40]) k.at(1.2, F, s, 0, () => cafe(k, 0, 0, r, '#b5874f')); }); });
}
function backbay(k) {
  const kS = 8.6, hit = (p, u, q, v) => { const d = u[0] * v[1] - u[1] * v[0], t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / d; return [p[0] + u[0] * t, p[1] + u[1] * t]; };
  const NX = hit(K.at(0, K.W), K.u, K2.at(0, K2.W), K2.u), SX = hit(K.at(0, -K.W), K.u, K2.at(0, -K2.W), K2.u), e1 = min(K.inv(...NX)[0], K.inv(...SX)[0]) - 2.2, e2 = max(K2.inv(...NX)[0], K2.inv(...SX)[0]) + 2.2, w = (e1 - kS - 5) / 9;
  let s = kS + .2; const north = run(s, ['SHINOLA', 'COLE HAAN', 'LADERACH', 'MARINE LAYER', 'Sunglass Hut', 'JOHNNY WAS', 'PAPER SOURCE', 'Aesop', 'PANDORA'], w); s += 9 * w; north.push([s, e1, 'wall', doors('SAKS FIFTH AVENUE', { w: 3.2, col: '#2a2a2c' })]);
  s = kS + .2; const south = run(s, ['MADEWELL', 'alo', 'OAK + FORT'], w); s += 3 * w; south.push([s, s + 6, 'wall', doors('RESTROOMS', { w: 3.4 })]); s += 6.2; south.push(...run(s, ['', 'MAC', 'OLIVER PEOPLES', 'SWAROVSKI', 'JANIE AND JACK'], (e1 - s) / 5));
  street(k, K, 'backbay', kS, e1, { 1: north, '-1': south }); k.room('backbay0', () => { endWall(k, K, kS, -1, F + GATE); inArc(k, K, () => { cart(k, 0, 27, 'PRU GIFTS', ['#b3302f', '#2f5a9a', '#efe9de', '#d9a24c'], 'candle'); bench(k, 0, 17, PI / 2); palm(k, 0, 19, 71, F, 2.1); palm(k, 0, 15, 72, F, 2.1); }); }); k.room('backbay1', () => inArc(k, K, () => { for (const t of [46, 66]) { bench(k, 0, t, PI / 2); palm(k, 0, t - 1.7, t + 9, F, 2.1); palm(k, 0, t + 1.7, t + 12, F, 2.1); } bin(k, 0, 56); }));
  k.room('bend', () => {
    const ring = [K.at(e1, K.W), NX, K2.at(e2, K2.W), K2.at(e2, -K2.W), SX, K.at(e1, -K.W)], f = { kind: 'tiles', scale: .6, gloss: .55 }, h = 4.35;
    k.ground(ring, F, FLOOR, f); k.ceiling(ring, F + h, '#efece4'); const wl = (a, b, fn) => between(k, a, b, F, L => { k.wall([0, 0], [L, 0], 0, h, STONE, { kind: 'ashlar', scale: .56, seg: .6 }); fn?.(k, L); }); wl(ring[0], NX); wl(NX, ring[2], posterWall(80, 1)); wl(ring[3], SX, posterWall(82, 1)); wl(SX, ring[5]); endWall(k, K, e1, 1, F + h); endWall(k, K2, e2, -1, F + h);
    const c = ring.reduce((a, p) => [a[0] + p[0] / 6, a[1] + p[1] / 6], [0, 0]); k.lathe(c[0], F + h - .35, c[1], [[1.3, .35], [1.3, 0], [1.24, 0], [1.24, .3]], '#e9e2d2', { n: 28 }); k.lathe(c[0], F + h - .04, c[1], [[1.22, 0], [.02, 0]], LAMP, { n: 24, glow: 3, ...S }); k.light(c[0], F + h - .6, c[1], { power: 140, col: '#ffe6c2', r: .6 });
  });
  const l2 = K2.L - .5; street(k, K2, 'passage', e2, l2, { 1: [[e2 + .2, e2 + 10.4, 'shop', 'NESPRESSO'], [e2 + 10.7, l2 - .1, 'shop', '']], '-1': [[e2 + .2, e2 + 9.4, 'shop', 'LUCA FALONI'], [e2 + 9.6, l2, 'glass']] });
  k.room('passage0', () => { const a = T0 + PI + PI / 6; gate(k, [RC[0] + cos(a - PI / 12) * ROUT, RC[1] + sin(a - PI / 12) * ROUT], [RC[0] + cos(a + PI / 12) * ROUT, RC[1] + sin(a + PI / 12) * ROUT], K2.at(l2, -K2.W), K2.at(l2, K2.W), 4.1); endWall(k, K2, l2, 1, F + 4.1); });
}
function bridgeCourt(k) {
  k.room('bridgecourt', () => {
    const e = 9.8, apex = 17.2, pt = i => { const a = T0 + (i - .5) * PI / 6; return [cos(a) * ROUT, sin(a) * ROUT]; }, ring = Array.from({ length: 12 }, (_, i) => pt(i)), o = { n: 4, ...S, gloss: .25 }, H4 = e - F, f = { kind: 'tiles', scale: .6, gloss: .55 };
    k.at(RC[0], 0, RC[1], 0, () => {
      const inner = q => ring.map(p => [p[0] * q, p[1] * q]); k.floor(ring, F); k.poly(ring, F, true, FLOOR, { ...f, holes: [inner(.72)] }); k.poly(inner(.72), F, true, BAND, { ...f, holes: [inner(.65)] }); k.poly(inner(.65), F, true, FLOOR, { ...f, turn: .2 });
      const names = { 2: 'CVS pharmacy', 3: 'CVS pharmacy', 9: 'CALIFORNIA PIZZA KITCHEN', 10: 'CALIFORNIA PIZZA KITCHEN', 11: "L'OCCITANE" };
      for (let i = 0; i < 12; i++) {
        const p = pt(i), q = pt(i + 1), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        between(k, p, q, F, L => {
          if (names[i]) { k.at(.2, 0, 0, 0, () => shop(k, L - .4, names[i], { posts: [], depth: 3.4 })); k.wall([0, 0], [L, 0], TOP, H4, PANEL, { kind: 'ashlar', scale: 1.05, solid: false }); }
          else if (i === 0) { const a = L / 2 - 2.2, b = L / 2 + 2.2; for (const [x0, x1] of [[0, a], [b, L]]) k.wall([x0, 0], [x1, 0], 0, H4, STONE, { kind: 'ashlar', scale: .56 }); k.wall([a, 0], [b, 0], 3.35, H4, STONE, { kind: 'ashlar', scale: .56, solid: false }); k.box(L / 2, 3.35, .04, 4.9, .62, .16, '#26343b', { bottom: true, gloss: .3 }); letters(k, L / 2, 3.5, .125, .32, 'COPLEY PLACE', '#fff', { max: 4.4 }); for (const x of [a, b]) k.box(x + (x === a ? -.12 : .12), 0, .06, .24, 3.35, .16, '#6a5a4a', { ...METAL, seg: 1 }); }
          else if (i === 7) { k.wall([0, 0], [L, 0], 4.1, H4, STONE, { kind: 'ashlar', scale: .56, solid: false }); }
          else if (i === 6 || i === 8) { k.wall([0, 0], [L, 0], 0, H4, STONE, { kind: 'ashlar', scale: .56 }); posterWall(90 + i, 3)(k, L); }
          else { k.box(L / 2, 0, .02, L, .3, .3, STONE); curtain(k, L, .3, H4, { rows: [2.7], every: 1.7, op: .07 }); }
        });
        k.lathe(p[0] * .985, F, p[1] * .985, [[.38, 0], [.38, .5], [.32, .54], [.32, H4]], STONE, { n: 12, seg: 1 }); k.post(p[0] * .985, p[1] * .985, .34, F, e); const n = [-p[0] / ROUT, -p[1] / ROUT]; sconce(k, p[0] * .97, F + 2.9, p[1] * .97, n[0], n[1]); k.light(p[0] * .92, F + 3.75, p[1] * .92, { power: 28, col: '#ffdca6', r: .12 });
        const V = (a, t) => [a[0] * (1 - t), e + (apex - e) * t, a[1] * (1 - t)], hl = hypot(RIN, apex - e), nn = [m[0] / RIN * (apex - e) / hl, RIN / hl, m[1] / RIN * (apex - e) / hl], g = a => [a[0], a[1] + .16, a[2]];
        k.pane(V(p, 0), V(q, 0), V(q, .99), V(p, .99), { op: .09 }); k.quad(g(V(p, 0)), g(V(q, 0)), g(V(q, .99)), g(V(p, .99)), '#e9f1fb', { kind: 'sky', glow: .2, n: nn, seg: 5 }); bar(k, V(p, 0), V(p, .97), .13, WHITES, { ...o, n: 6 }); for (let j = 0; j < 7; j++) bar(k, V(p, j / 7), V(q, j / 7), j ? .035 : .12, j ? CREAMS : WHITES, o); for (const t of [1 / 3, 2 / 3]) { const a = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; bar(k, V(a, 0), V(a, .72), .035, CREAMS, o); }
      }
      k.cyl(0, apex - .75, 0, .45, .45, .6, WHITES, { n: 12, ...S }); bar(k, [0, apex - .5, 0], [0, 13.6, 0], .02, STEEL, { n: 4, ...S }); dish(k, 0, 12.6, 0, 13.6);
      const u = [cos(T0), sin(T0)], v = [-u[1], u[0]], r0 = 9.9, P = (s, t, y) => [u[0] * s + v[0] * t, y, u[1] * s + v[1] * t], A = [P(r0, 0, 0)[0], P(r0, 0, 0)[2]], Z = [P(RIN, 0, 0)[0], P(RIN, 0, 0)[2]]; k.ramp(A, Z, 4.4, F, F + .25); k.quad(P(r0, 2.2, F + .005), P(RIN, 2.2, F + .25), P(RIN, -2.2, F + .25), P(r0, -2.2, F + .005), FLOOR, { ...f, toward: [0, 60, 0], seg: .6 }); for (const t of [-1, 1]) k.quad(P(r0, t * 2.2, F), P(RIN, t * 2.2, F), P(RIN, t * 2.2, F + .25), P(r0, t * 2.2, F + .005), BAND, { ...f, n: [v[0] * t, 0, v[1] * t] });
    });
    kiosk(k, RC[0], RC[1], 'CITY COLLECTIONS', ['#8f3430', '#3a5a8a', '#5f7f55', '#e9e2d3', '#4a4f5a', '#2a2f3a'], 'shirt', { r: 1.8, col: '#5a2f1c', sign: '#4a5257', rot: .2 }); k.at(RC[0], 0, RC[1], 0, () => { cart(k, -5.6, 4.6, 'WATCH BAR', ['#3a2a1e', '#a85a2a', '#22304c'], 'watch', .7); bench(k, -2, 9.8, .1); bench(k, 7.4, 5.4, -.85); palm(k, 4.7, 9.6, 88, F, 2.2); palm(k, -9.8, .8, 89, F, 2.2); bin(k, 9.8, -1.6); });
  });
}
function huntington(k) {
  const hS = 1.2, end = 113.5, sT = 111, sF = 120.6;
  k.room('huntington0', () => endWall(k, H, hS, -1, F + GATE));
  const frost = (name, seed, w) => (k2, L) => { k2.box(L / 2, .15, .03, L - .5, 3, .06, '#33363a', { gloss: .3 }); const n = max(2, round(L / 2.6)); for (let i = 0; i < n; i++) board(k2, .4 + (L - .8) * (i + .5) / n, .3, .065, (L - .8) / n - .08, 2.2, 240, poster(seed + i, [['#5a6670', '#23282e', '#c9302c'], ['#c9ccce', '#7d858c', '#24272b']][i % 2], ''), { glow: .4 }); letters(k2, L / 2, 2.62, .07, .42, name, '#fff', { max: L - 1 }); };
  street(k, H, 'huntington', hS, end, { 1: [[hS, 4, 'wall'], [4.2, 13.2, 'shop', 'BLANK STREET'], [13.4, 34, 'glass'], [34, 46, 'wall', doors('111 HUNTINGTON AVENUE', { w: 6.4 })], [46, 52, 'wall', (k2, L) => { k2.box(L / 2, 0, .3, 1.1, 2.2, .6, '#c8161d', { gloss: .4, solid: true }); k2.box(L / 2, 1.1, .61, .6, .45, .03, '#9fd0e8', { glow: .8, ...S }); letters(k2, L / 2, 1.75, .61, .22, 'ATM', '#fff'); letters(k2, L / 2, 2.6, .05, .36, 'SANTANDER', '#c8161d', { glow: 0 }); }], [52, 86, 'wall', frost('LIFE TIME', 100)], [86, 100, 'glass'], [100, end, 'wall', posterWall(110, 3)]], '-1': [[hS, 86, 'glass'], [86, end, 'glass']].flatMap(([a, b]) => { const n = round((b - a) / 28), w = (b - a) / n; return Array.from({ length: n }, (_, i) => [a + i * w, a + (i + 1) * w, 'glass']); }) });
  const plants = [[0, 12, 4], [0, 26, 5], [1, 42, 6], [1, 58, 7], [2, 74, 8], [2, 90, 9]]; for (const [r, s, q] of plants) k.room('huntington' + r, () => inArc(k, H, () => { planter(k, -2.75, s, 2.6, 5.2, q * 13); bench(k, -3.9, s + 6.4, PI / 2); }));
  k.room('huntington0', () => inArc(k, H, () => { cart(k, .7, 21, 'SUSHMA', ['#b0457a', '#e0a63f', '#2f6f86', '#f0e4d2'], 'candle'); directory(k, -3.7, 5, 0); })); k.room('huntington1', () => inArc(k, H, () => { cart(k, .7, 49, 'OCEAN TIME', ['#2f5a9a', '#8fc5cf', '#efe9de'], 'watch'); k.box(-2.5, F, 66, .8, 1.08, 2.6, '#6b4229', { kind: 'wood', gloss: .4, solid: true }); k.box(-2.5, F + 1.08, 66, .95, .05, 2.8, '#ded7cb', { gloss: .7, bottom: true }); k.at(-2.09, 0, 66, PI / 2, () => letters(k, 0, F + .5, 0, .26, 'CONCIERGE', '#f4e6c4')); })); k.room('huntington2', () => inArc(k, H, () => { cart(k, .7, 82, 'MOBILE TECH', ['#1b1b1d', '#d9657a', '#5d8fc9', '#efe9de'], 'carton'); hangSign(k, 0, F + 3.9, 105, 'HUNTINGTON AVENUE', 3.8); }));
  k.room('pavilion', () => inArc(k, H, () => {
    const W = H.W, ring = [[W, end], [8.9, 118.9], [8.9, 126.3], [3.7, 131.5], [-3.7, 131.5], [-8.9, 126.3], [-8.9, 118.9], [-W, end]], e = 10.6, apex = 15.6, c = [0, 122.6], f = { kind: 'tiles', scale: .6, gloss: .55 }, o = { n: 4, ...S, gloss: .25 };
    k.floors = k.floors.filter(q => q); const half = q => [[q * 3.05, sT], [q * W, sT], [q * W, end], [q * 8.9, 118.9], [q * 8.9, sF], [q * 3.05, sF]];
    for (const q of [-1, 1]) k.ground(half(q), F, FLOOR, f); k.ground([[-8.9, sF], [8.9, sF], ...ring.slice(2, 6)], G0, FLOOR, f); drop(k, sT, sF, () => 8.9, {});
    ring.forEach((p, i) => { const q = ring[(i + 1) % 8]; if (i === 7) return; const low = i >= 1 && i <= 5, cols = '#6d7478';
      if (i === 1 || i === 5) { const cut = i === 1 ? [8.9, sF] : [-8.9, sF], parts = i === 1 ? [[p, cut, F], [cut, q, G0]] : [[p, cut, G0], [cut, q, F]]; for (const [a, b, y] of parts) between(k, a, b, y, L => { k.box(L / 2, 0, .02, L, .4, .3, STONE); curtain(k, L, .4, e - y, { every: 1.8, rows: y > 1 ? [2.7] : [3.1, 5.3, 7.6], col: cols }); }); }
      else between(k, p, q, low ? G0 : F, L => { const y = low ? G0 : F; if (i === 3) { k.box(L / 2, 2.9, 0, L, .3, .5, '#7f8486', { ...METAL, bottom: true }); for (let j = 0; j < 6; j++) { const x = L * (j + .5) / 6; k.box(x, 0, 0, L / 6 - .04, .1, .05, '#8d9294', S); for (const s of [-1, 1]) k.box(x + s * (L / 12 - .04), 0, 0, .05, 2.9, .05, '#8d9294', S); bar(k, [x + (j % 2 ? -1 : 1) * .42, .9, .08], [x + (j % 2 ? -1 : 1) * .42, 1.4, .08], .016, STEEL, { n: 5, ...METAL, ...S }); } curtain(k, L, 0, e - y, { every: 2.4, rows: [5.3, 7.6], col: cols }); letters(k, L / 2, 3.4, .08, .42, 'HUNTINGTON AVENUE', '#3c4346', { glow: .1, max: 6.6 }); } else { k.box(L / 2, 0, .02, L, .4, .3, STONE); curtain(k, L, .4, e - y, { every: 1.8, rows: low ? [3.1, 5.3, 7.6] : [2.7], col: cols }); } });
    });
    ring.forEach((p, i) => { const q = ring[(i + 1) % 8], V = (a, t) => [a[0] + (c[0] - a[0]) * t, e + (apex - e) * t, a[1] + (c[1] - a[1]) * t], m = [(p[0] + q[0]) / 2 - c[0], (p[1] + q[1]) / 2 - c[1]], l = hypot(...m), n = [m[0] / l * .45, .89, m[1] / l * .45], g = a => [a[0], a[1] + .15, a[2]]; k.pane(V(p, 0), V(q, 0), V(q, .99), V(p, .99), { op: .09 }); k.quad(g(V(p, 0)), g(V(q, 0)), g(V(q, .99)), g(V(p, .99)), '#e9f1fb', { kind: 'sky', glow: .2, n, seg: 5 }); bar(k, V(p, 0), V(p, 1), .13, WHITES, { ...o, n: 6 }); for (let j = 0; j < 6; j++) bar(k, V(p, j / 6), V(q, j / 6), j ? .035 : .13, j ? CREAMS : WHITES, o); });
    for (const [x, s] of [[-5.5, 117], [5.5, 117], [-5, 126], [5, 126], [0, 129]]) k.light(x, 9.9, s, { power: 130, col: '#ffe6c2', r: .4 }); palm(k, 7, 124.5, 95, G0, 2.2); palm(k, -7, 124.5, 96, G0, 2.2);
  })); k.room('huntington2', () => endWall(k, H, end, 1, H.eave));
}
function outside(k) {
  const tower = (ring, y0, y1, wall, glass, every, frac) => ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], L = hypot(q[0] - p[0], q[1] - p[1]), n = max(1, round(L / every)), nn = [(q[1] - p[1]) / L, 0, -(q[0] - p[0]) / L], at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; const face = (a, b, c, d, col, g) => { const A = at(a), Z = at(b); k.quad([A[0] + nn[0] * g, c, A[1] + nn[2] * g], [Z[0] + nn[0] * g, c, Z[1] + nn[2] * g], [Z[0] + nn[0] * g, d, Z[1] + nn[2] * g], [A[0] + nn[0] * g, d, A[1] + nn[2] * g], col, { kind: 'sky', glow: .16, n: nn, seg: 60 }); }; face(0, 1, y0, y1, glass, 0); for (let j = 0; j <= n; j++) face(max(0, (j - frac / 2) / n), min(1, (j + frac / 2) / n), y0, y1, wall, .15); for (let y = y0; y < y1; y += 3.6) face(0, 1, y, y + .9, wall, .16); });
  k.room('towers', () => { tower([[-470, 91.4], [-426.4, 92.9], [-423.6, 133.4], [-470, 136.5]], 17.4, 66, '#b9c6d0', '#4a6478', 1.8, .16); tower([[-417.2, 68.7], [-353, 64.5], [-352.6, 91.3], [-415.8, 95.5]], 17, 54, '#a86a50', '#33383e', 3.2, .55); tower([[-353, 64.5], [-271.5, 58.5], [-270, 85], [-352.6, 91.3]], 14, 54, '#a86a50', '#33383e', 3.2, .55); });
  k.room('garden', () => {
    const y = F - .15, g = { kind: 'carpet', seg: 1.6 }, W = -H.W - .3, P = (s, d) => H.at(s, d), ring = [P(-1, W), P(100, W), P(96, W - 12), P(60, W - 36), P(-6, W - 60)]; k.poly(ring, y, true, '#4c7a35', g); sheet(k, [P(-6, W - .4)[0], 17, P(-6, W - .4)[1]], [P(100, W - .4)[0], 17, P(100, W - .4)[1]], [P(100, W - 50)[0], 17, P(100, W - 50)[1]], [P(-6, W - 60)[0], 17, P(-6, W - 60)[1]], [0, 1, 0]);
    inArc(k, H, () => { k.poly(k.rect(W - 2.6, 0, W, 98), y + .02, true, '#b9ac98', { kind: 'tiles', scale: .8, seg: 1.4 }); k.lathe(W - 16, y, 34, [[4.6, 0], [4.6, .5], [4.1, .5], [4.1, .38]], '#2a2c2f', { n: 40, gloss: .6 }); k.lathe(W - 16, y + .4, 34, [[4.1, 0], [.02, 0]], '#33454d', { n: 40, gloss: .9 }); k.lathe(W - 16, y, 34, [[1.5, 0], [1.5, .75], [0, .75]], '#2a2c2f', { n: 28, gloss: .6 }); for (const [s, d, q] of [[10, 7, 1], [24, 9, 2], [40, 7, 3], [52, 10, 4], [66, 8, 5], [80, 7, 6], [16, 22, 7], [48, 24, 8]]) tree(k, W - d, s, 200 + q, 7.4, y, { n: 38, big: .42 }); for (let s = 6; s < 94; s += 11) { k.box(W - 3.2, y, s, .9, .5, 7, '#33502a', { kind: 'carpet', seg: 1.6 }); } for (const s of [14, 36, 58]) k.at(0, y - F, 0, 0, () => bench(k, W - 1.9, s, PI / 2)); });
  });
}
export function build(k) {
  boylston(k); arcades(k); k.room('court', () => court(k)); backbay(k); bridgeCourt(k); huntington(k); outside(k);
  inArc(k, B, () => { k.door('boylston', 0, G0, -15.6, PI); k.lift('pru-b0', 'pru-b1', 4.2, G0, -13.9, PI + PI, 'Lift up to the shops'); k.lift('pru-b1', 'pru-b0', 4.3, F, -11.6, PI, 'Lift down to Boylston Street'); });
  inArc(k, H, () => { k.door('huntington', 0, G0, 129.9, 0); k.lift('pru-h0', 'pru-h1', 6, G0, 121.6, PI, 'Lift up to the shops'); k.lift('pru-h1', 'pru-h0', 6, F, 119.4, 0, 'Lift down to Huntington Avenue'); });
  inArc(k, N, () => { k.door('newbury', 2.6, G0, 148.7, 0); });
  const loop = (A, s0, s1, d, back = -d, y = F) => { const p = []; for (let s = s0; s < s1; s += 8) p.push(s); p.push(s1); const f = (s, e) => { const q = A.at(s, e); return [q[0], y, q[1]]; }; k.path([...p.map(s => f(s, d)), ...p.reverse().map(s => f(s, back)), f(s0, d)], 3); };
  loop(B, 6, 134, 2.9); loop(N, 16, 130, 2.5, .4); loop(K, 13, 84, 2.4); loop(H, 6, 108, 3.1, -.65); loop(Q, 10, 44, 2.9);
  const c = [[0, -11], [9.2, -9.7], [10.8, -4], [10.8, 4], [9, 9.4], [3.4, 10.7], [-9.2, 9.4], [-9.4, 2], [-9.2, -2.2], [-9.4, -9.6], [0, -11]].map(p => cw(...p)); k.path(c.map(p => [p[0], F, p[1]]), 3);
}
const look = (name, A, s, d, y, t, p) => { const q = A.at(s, d); return [name, q[0], y, q[1], (atan2(A.u[0], -A.u[1]) * 180 / PI + t), p]; };
const spot = (name, x, z, yaw, p) => { const q = cw(x, z); return [name, q[0], F, q[1], yaw, p]; };
export const shots = [
  look('boylston-door', B, -15.8, 0, G0, 0, .2), look('boylston-top', B, -1, 0, F, 180, .05), look('boylston-north', B, 66, -1.8, F, 172, .22), look('boylston-south', B, 30, 1.9, F, 4, .16), look('viewboston', B, VS, 3.6, F, 90, .02), look('newbury', N, 14, 1.2, F, 0, .12), look('newbury-glass', N, 74, 1.6, F, 0, .14), look('ringstairs', N, 131, 1.8, F, -25, -.1), look('ringdoor', N, 145.4, 3.2, G0, 0, .02), look('bridge', R, 3, 0, F, 0, .06), look('saks', Q, 9, .6, F, 0, .04), look('shopfront', Q, 29.6, 3.4, F, 90, .02), look('sephora', B, 57.5, -3.4, F, -90, .02), look('photo03', B, 72, -.6, F, 174, .3),
  spot('court', 11.5, 11.5, -48, .22), spot('court-kiosk', -11.6, 11.8, 38, .1), spot('photo05', 2.6, 11.6, -72, .3), spot('court-west', 9, 1, -92, .08), look('backbay', K, 11, 1.7, F, 0, .12), look('backbay-shop', K, 30, 2.4, F, 78, 0), look('passage', K2, 4, 1, F, 0, .08), ['bridgecourt', -288.5, F, 268, 128, .14], ['skydoor', -277.2, F, 270.6, 116, .02],
  look('huntington', H, 6, 1.6, F, 0, .14), look('huntington-north', H, 74, 1.6, F, 176, .2), look('huntington-down', H, 108.5, 0, F, 0, -.08), look('pavilion', H, 129.8, 0, G0, 180, .16),
];
