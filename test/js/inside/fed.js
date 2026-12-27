import { shell, sign, label, rng } from './statehouse-parts.js';
import { lamp, metal, monitor } from './mit-kit.js';
import { ROOM, LOW, DOOR, MAT, DESK, BEDS, SORTERS, CAGES, COIN, LEVER, CARTS, BELT, VAN, SHUTTERS } from './fed-plan.js';

const { PI, sin, cos } = Math, EAST = PI / 2, WEST = -PI / 2, S = PI;
const ALU = '#c9cccb', DIM = '#9da3a5', GRANITE = '#a8917f', DARK = '#5e5650', BRONZE = '#7d5c36', CREAM = '#e6e1d4', SAGE = '#7f958a', YELLOW = '#f2c230', RED = '#b8322b', INK = '#17191c', BILL = '#7fa46e', BILL2 = '#68905c';
const alu = { kind: 'metal', gloss: .55 }, stone = { kind: 'marble', scale: 2.6, gloss: .5 }, floorStone = { kind: 'terrazzo', scale: 2.2, gloss: .8 }, bronze = { kind: 'metal', gloss: .65 }, flat = { kind: 'plaster' }, epoxy = { kind: 'plaster', gloss: .75 };

export const view = () => false;
export const hide = [];

const hole = (at, w, h, o = {}) => ({ at, w, y0: 0, y1: h, deep: .001, ...o });
const casing = (col = BRONZE, w = .14) => ({ w, d: .06, col, kind: 'metal', gloss: .6 });
const over = (k, x, y, z, rot, w, text, o = {}) => sign(k, x, y, z, rot, w, w * (o.tall || .14), label(text, { back: o.back || '#22262a', ink: o.ink || '#f4efe2', face: 'Arial', edge: o.edge }), o.px || 384, { glow: o.glow || 0 });

function washboard(k, x, z0, z1, side, y0, y1, n) {
  const h = (y1 - y0) / n, d = .2, toward = [0, (y0 + y1) / 2, (z0 + z1) / 2], o = { ...alu, seg: 1.9, toward };
  for (let i = 0; i < n; i++) { const y = y0 + i * h, a = x, b = x - side * d; k.quad([b, y, z0], [b, y, z1], [a, y + h * .82, z1], [a, y + h * .82, z0], i % 2 ? ALU : '#d3d6d4', o); k.quad([a, y + h * .82, z0], [a, y + h * .82, z1], [b, y + h, z1], [b, y + h, z0], '#a9afb0', o); }
}
function shrub(k, x, y, z, r, seed) {
  const q = rng(seed); for (let i = 0; i < 30; i++) {
    const a = i * 2.4 + q() * .5, l = r * (.5 + q() * .55), up = .75 + q() * .75, w = .05 + q() * .045, c = cos(a), v = sin(a), e = [x + c * r * .12, z + v * r * .12], P = (d, h, t) => [e[0] + c * d - v * t, y + h, e[1] + v * d + c * t], ink = ['#3f6238', '#567a45', '#35543a', '#6b8a4e'][i % 4];
    for (const n of [1, -1]) { k.quad(P(0, .02, -w * .5), P(0, .02, w * .5), P(l * .5, up, w), P(l * .5, up, -w), ink, { n: [-c * .5 * n, .8 * n, -v * .5 * n], kind: 'fabric', seg: 1.5 }); k.quad(P(l * .5, up, -w), P(l * .5, up, w), P(l, up * .72, .012), P(l, up * .72, -.012), ink, { n: [c * .3 * n, .9 * n, v * .3 * n], kind: 'fabric', seg: 1.5 }); }
  }
}
function bed(k, x, z, r, seed) { k.lathe(x, 0, z, [[r, 0], [r, .46], [r - .06, .5], [r - .24, .5], [r - .24, .4]], GRANITE, { n: 22, ...stone, seg: .7 }); k.poly(Array.from({ length: 18 }, (_, i) => [x + cos(i / 18 * PI * 2) * (r - .22), z + sin(i / 18 * PI * 2) * (r - .22)]), .4, true, '#4a3a2c', { seg: 1 }); shrub(k, x, .38, z, r - .2, seed); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, b = (i + 1) / 8 * PI * 2; k.solid([x + cos(a) * r, z + sin(a) * r], [x + cos(b) * r, z + sin(b) * r], 0, 1.1); } }
function glassWall(k, a, b, h) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.6)), P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  k.pane([a[0], .1, a[1]], [b[0], .1, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], { op: .16, tint: '#a9c8c6' }); k.solid(a, b, 0, 1.2);
  for (let i = 0; i <= n; i++) { const p = P(i / n); k.box(p[0], 0, p[1], .07, h, .07, BRONZE, { ...bronze, seg: 2, rot: turn }); } const m = P(.5); for (const y of [0, h - .05, 1]) k.box(m[0], y, m[1], L, y ? .06 : .1, .06, BRONZE, { ...bronze, seg: 2, rot: turn, bottom: true });
}
function stack(k, x, y, z, w, h, d, seed) {
  const nx = Math.max(1, Math.round(w / .34)), ny = Math.max(1, Math.round(h / .16)); k.box(x, y, z, w, h, d, BILL, { seg: 1.4 });
  for (let i = 0; i < nx; i++) for (const s of [-1, 1]) k.box(x - w / 2 + (i + .5) * w / nx, y, z + s * (d / 2 + .004), .06, h + .006, .006, ['#7a4fa0', '#d9a52a', '#b8322b'][seed % 3], { seg: 2, skip: 'tew' });
  for (let j = 1; j < ny; j++) k.box(x, y + j * h / ny - .006, z, w + .008, .012, d + .008, '#4f6f47', { seg: 2, skip: 't' });
}
function pallet(k, x, z, rot, h, seed) { k.at(x, 0, z, rot, () => { for (const s of [-.45, 0, .45]) k.box(0, 0, s, 1.2, .1, .1, '#8f6a3e', { seg: 2 }); k.box(0, .1, 0, 1.2, .04, 1.04, '#a87b48', { seg: 1.4, kind: 'planks' }); stack(k, 0, .14, 0, 1.08, h, .92, seed); k.block(-.6, -.52, .6, .52, 0, .14 + h); }); }
export function trolley(k, x, z, rot, fill = 0) {
  k.at(x, 0, z, rot, () => {
    const c = '#e4dcc8', m = { kind: 'fabric', seg: .8 }; for (const a of [-.42, .42]) for (const b of [-.27, .27]) { k.cyl(a, 0, b, .06, .06, .1, INK, { n: 7, seg: 1 }); k.tube([a, .1, b], [a, .26, b], .018, DIM, { n: 4, seg: 2 }); }
    k.box(0, .26, 0, 1, .05, .64, DIM, { ...metal, seg: 1.4, bottom: true }); for (const s of [-1, 1]) { k.box(0, .3, s * .33, 1.06, .62, .03, c, m); k.box(s * .52, .3, 0, .03, .62, .66, c, m); k.tube([-.55, .94, s * .36], [.55, .94, s * .36], .028, '#2f6fb5', { n: 6, seg: 1.2 }); k.tube([s * .55, .94, -.36], [s * .55, .94, .36], .028, '#2f6fb5', { n: 6, seg: 1.2 }); }
    k.quad([-.5, .55, -.32], [.5, .55, -.32], [.5, .55, .32], [-.5, .55, .32], fill ? BILL : '#efe9da', { n: [0, 1, 0], ...m }); for (let i = 0; i < 5; i++) k.box(-.34 + i * .17, .55, (i % 3 - 1) * .16, .3, .2 + (i % 2) * .1, .24, fill ? (i % 2 ? BILL : BILL2) : i % 2 ? '#f6f2e8' : '#cfd9e2', { ...m, rot: i * .8 }); k.block(-.56, -.37, .56, .37, 0, 1.0);
  });
}
function sorter(k, x, z, w, seed) {
  const r = rng(seed), m = { gloss: .45, seg: 1.1 }, n = Math.max(3, Math.round(w / 1.25));
  k.at(x, 0, z, 0, () => {
    k.box(0, 0, 0, w, .16, 1.5, '#3a4147', m); k.box(0, .16, 0, w, .82, 1.7, '#dfe2df', m); k.box(0, .7, 0, w + .02, .1, 1.72, '#3b6f8c', m);
    k.box(0, .98, .52, w - .3, .05, .5, INK, { gloss: .5, seg: 1.4 }); k.box(0, .98, -.52, w - .3, .05, .5, INK, { gloss: .5, seg: 1.4 });
    for (let i = 0; i < n; i++) { const X = -w / 2 + (i + .5) * w / n; k.box(X, .98, 0, w / n - .16, .78, .62, i % 2 ? '#d5d9d6' : '#c4cbc9', m); for (const s of [-1, 1]) { k.quad([X - .3 * s, 1.3, s * .316], [X + .3 * s, 1.3, s * .316], [X + .3 * s, 1.58, s * .316], [X - .3 * s, 1.58, s * .316], '#12303a', { glow: .25, gloss: .8, seg: 1 }); k.box(X + .3, 1.76, s * .2, .07, .05, .07, r() > .3 ? '#4fd06a' : '#ffb52e', { glow: 2.4, seg: 1 }); if (r() > .25) stack(k, X, 1.03, s * .55, .36, .12 + Math.floor(r() * 2) * .1, .3, i); } }
    k.block(-w / 2, -.86, w / 2, .86, 0, 1.78);
  });
}
function cage(k, x, z, w, d, seed) {
  k.at(x, 0, z, 0, () => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * w / 2, 0, b * d / 2, .07, 2.3, .07, '#5c6469', { ...metal, seg: 2 }); for (const y of [0, 1.1, 2.24]) { for (const b of [-1, 1]) k.box(0, y, b * d / 2, w, .06, .05, '#5c6469', { ...metal, seg: 2, bottom: true }); for (const a of [-1, 1]) k.box(a * w / 2, y, 0, .05, .06, d, '#5c6469', { ...metal, seg: 2, bottom: true }); }
    const v = Math.round(w / .24), q = Math.round(d / .24); for (let i = 1; i < v; i++) for (const b of [-1, 1]) k.tube([-w / 2 + i * w / v, 0, b * d / 2], [-w / 2 + i * w / v, 2.24, b * d / 2], .011, '#7a8288', { n: 3, seg: 3 }); for (let i = 1; i < q; i++) for (const a of [-1, 1]) k.tube([a * w / 2, 0, -d / 2 + i * d / q], [a * w / 2, 2.24, -d / 2 + i * d / q], .011, '#7a8288', { n: 3, seg: 3 });
    for (const [a, h] of [[-w * .27, 1.3], [w * .27, .95]]) { k.box(a, 0, 0, 1.2, .12, 1.1, '#a87b48', { seg: 1.4 }); stack(k, a, .12, 0, 1.08, h, .96, seed + (a > 0)); } k.block(-w / 2, -d / 2, w / 2, d / 2, 0, 2.3);
  });
}

function lobby(k) {
  const [x0, z0, x1, z1] = ROOM.lobby, H = 6.4, gz = DOOR.gate[1];
  k.ground(k.rect(...ROOM.lobby), 0, '#b9ada0', { ...floorStone, seg: .75 }); for (let x = x0 + 3.25; x < x1; x += 3.25) k.poly(k.rect(x - .04, z0, x + .04, z1), .004, true, DARK, { ...floorStone, seg: 1.8 }); for (let z = z0 + 3.4; z < z1; z += 3.4) k.poly(k.rect(x0, z - .04, x1, z + .04), .004, true, DARK, { ...floorStone, seg: 1.8 });
  k.ceiling(k.rect(...ROOM.lobby), H, '#efece3', { ...flat, seg: .9 });
  k.wall([x0, z0], [x1, z0], 0, H, GRANITE, { ...stone, seg: .7, holes: [{ s: DOOR.hall[0] - x0, w: 2.8, y0: 0, y1: 2.7, deep: .001, trim: casing() }] }); k.wall([x1, z0], [x1, z1], 0, H, GRANITE, { ...stone, seg: .8 }); k.wall([x0, z1], [x0, z0], 0, H, GRANITE, { ...stone, seg: .8 });
  washboard(k, x1 - .01, z0 + .1, z1 - .1, 1, 2.9, H, 5); washboard(k, x0 + .01, z0 + .1, z1 - .1, -1, 2.9, H, 5);
  k.wall([x1, z1], [x0, z1], 0, H, '#d9d6cd', { ...flat, seg: .8, holes: [{ s: x1, w: 19, y0: 0, y1: 4.3, deep: .4, shut: true, reveal: BRONZE }] });
  k.quad([9.5, .1, .36], [-9.5, .1, .36], [-9.5, 4.3, .36], [9.5, 4.3, .36], '#dfe9f2', { kind: 'sky', glow: 1.15, n: [0, 0, -1], seg: 1.3 }); for (let i = 0; i <= 12; i++) k.box(-9.5 + i * 19 / 12, 0, .28, .1, 4.3, .12, BRONZE, { ...bronze, seg: 2 }); for (const y of [0, 2.7, 4.2]) k.box(0, y, .28, 19, .12, .12, BRONZE, { ...bronze, seg: 2, bottom: true });
  for (const s of [-1, 1]) { k.box(s * 1.05, 0, .16, .1, 2.7, .16, BRONZE, { ...bronze, seg: 2 }); k.box(s * .22, .95, .16, .05, .5, .06, '#c9a35c', { ...bronze, seg: 2 }); } k.solid([x1, 0], [x0, 0], 0, 4); k.poly(k.rect(-1.5, -2.6, 1.5, -.3), .008, true, '#4b4a48', { kind: 'carpet', seg: 1 });
  for (let i = 0; i < 6; i++) { const z = -2.6 - i * 4.9; k.box(0, H - .34, z, x1 - x0 - 1.4, .34, .5, '#dcd8cd', { bottom: true, skip: 'ewt', ...flat, seg: 1.4 }); for (const x of [-8.6, 0, 8.6]) lamp(k, x, H - .42, z, 4.6, 95, { x: true, col: '#fff0d8' }); }
  for (const [x, z] of [[-10.6, -5], [10.6, -5], [-10.6, -20.5], [10.9, -13]]) { k.box(x, 0, z, 1.1, H, 1.1, GRANITE, { ...stone, seg: 1, skip: 't' }); k.box(x, 0, z, 1.16, .16, 1.16, DARK, { ...stone, seg: 2 }); k.block(x - .55, z - .55, x + .55, z + .55, 0, H); }
  k.at(DESK[0], 0, DESK[1], 0, () => { k.box(0, 0, 0, 5, 1.08, .5, GRANITE, { ...stone, seg: .8 }); k.box(0, 1.08, -.1, 5.1, .06, .9, DARK, { ...stone, seg: 1, bottom: true }); for (const s of [-1, 1]) k.box(s * 2.25, 0, -.8, .5, 1.08, 1.2, GRANITE, { ...stone, seg: .9 }); k.box(0, .3, .26, 4.4, .06, .03, '#c9a35c', { ...bronze, seg: 2 }); for (const x of [-1.2, .2]) monitor(k, x, .84, -.6, 0, (g, w, h) => { g.fillStyle = '#10262e'; g.fillRect(0, 0, w, h); g.fillStyle = '#5fc0d0'; for (let i = 0; i < 4; i++) g.fillRect(w * .08, h * (.16 + i * .2), w * (.3 + (i * 37 % 5) * .1), h * .08); }, .6); k.block(-2.55, -1.4, 2.55, .3, 0, 1.2); });
  BEDS.forEach(([x, z, r], i) => bed(k, x, z, r, 11 + i));
  glassWall(k, [x0, gz], [6.75, gz], 2.3); glassWall(k, [9.65, gz], [x1, gz], 2.3); for (const x of [6.75, 9.65]) { k.box(x, 0, gz + .5, .34, 1.12, 1.5, '#d5d9d6', { ...metal, seg: 1 }); k.box(x, 1.12, gz + .5, .36, .05, 1.52, INK, { gloss: .8, seg: 1.4 }); k.box(x, 1.17, gz + 1.1, .16, .02, .16, '#4fd06a', { glow: 2, seg: 1 }); k.block(x - .17, gz - .25, x + .17, gz + 1.25, 0, 1.2); }
  k.poly(k.rect(MAT[0] - 1.3, MAT[1] - 1.1, MAT[0] + 1.3, MAT[1] + 1.1), .012, true, YELLOW, { ...metal, seg: 1 }); k.poly(k.rect(MAT[0] - 1.12, MAT[1] - .92, MAT[0] + 1.12, MAT[1] + .92), .016, true, '#5c6469', { ...metal, seg: 1 }); k.box(MAT[0] + 1.62, 0, MAT[1], .12, 1.15, .12, '#5c6469', { ...metal, seg: 2 }); over(k, MAT[0] + 1.56, 1.15, MAT[1], WEST, .62, 'SCALE', { back: YELLOW, ink: INK, tall: .5, px: 160 }); k.block(MAT[0] + 1.5, MAT[1] - .1, MAT[0] + 1.75, MAT[1] + .1, 0, 1.6);
  k.at(-4.2, 0, z0 + .02, 0, () => { for (const x of [-4.4, -1.6, 1.2]) { k.box(x, 0, .05, 1.7, 2.6, .1, BRONZE, { ...bronze, seg: 1.4, skip: 'n' }); for (const s of [-1, 1]) k.quad([x + s * .36 - .35, .02, .106], [x + s * .36 + .35, .02, .106], [x + s * .36 + .35, 2.42, .106], [x + s * .36 - .35, 2.42, .106], '#b5b9b8', { ...alu, seg: 1.4 }); k.box(x + 1.15, 1.05, .04, .12, .24, .05, '#c9a35c', { ...bronze, seg: 2 }); } });
  sign(k, -4.2, 3.15, z0 + .03, 0, 7.4, .72, label('THE RESERVE BANK', { back: '#8f7a69', ink: '#f7efdf', face: 'Georgia', size: .7 }), 768); over(k, DOOR.hall[0], 2.95, z0 + .04, 0, 2.6, 'DELIVERIES AND SHEETS', { px: 448 });
  over(k, x1 - .22, 1.5, -9.2, WEST, 2.8, ['WIPE YOUR FEET.', 'IT IS ALL MONEY.'], { tall: .3, px: 448, back: '#2c4a48' });
  k.door('front', 0, 0, -.35, 0);
  k.person('teller', -7.4, 0, -27.4, .5, { fig: 'f2', act: 'talk' }); k.person('visitor', -6.3, 0, -26.8, -2.3, { fig: 'm4', act: 'idle' }); k.person('visitor', -.8, 0, -28.2, 0, { fig: 'f3', act: 'idle' });
}

function dado(k, r, H, open, o = {}) {
  shell(k, r, 0, H, CREAM, { ...flat, seg: .75 }, open); const [x0, z0, x1, z1] = r, runs = [['n', x0, x1, z0, 0], ['s', x0, x1, z1, S], ['w', z0, z1, x0, WEST], ['e', z0, z1, x1, EAST]];
  for (const [n, a, b, c, rot] of runs) { if (open[n] === null) continue; const cuts = (open[n] || []).map(h => [h.at - h.w / 2 - .15, h.at + h.w / 2 + .15]).sort((p, q) => p[0] - q[0]); let s = a; for (const [p, q] of [...cuts, [b, b]]) { const l = p - s, m = (p + s) / 2; if (l > .15) { const flatWall = rot === 0 || rot === S, i = rot === 0 || rot === WEST ? 1 : -1, w = [flatWall ? m : c + i * .012, flatWall ? c + i * .012 : m]; for (const [y, h, d, col] of [[0, .2, .05, '#4a4f50'], [.2, 1, .024, o.col || SAGE], [1.2, .07, .06, o.rail || '#5c6469']]) k.box(w[0], y, w[1], flatWall ? l : d, h, flatWall ? d : l, col, { gloss: .3, seg: 1.3 }); } s = q; } }
}
function hall(k) {
  const H = 3.2, A = ROOM.hall, B = ROOM.bend; for (const r of [A, B]) { k.ground(k.rect(...r), 0, '#a7a196', { ...epoxy, seg: .8 }); k.ceiling(k.rect(...r), H, '#dedace', { ...flat, seg: 1 }); }
  dado(k, A, H, { n: null, s: [hole(DOOR.hall[0], 2.8, 2.7)] }); dado(k, B, H, { s: [hole(8.2, 4.38, H)], n: [hole(DOOR.floor[0], 2.8, 2.7, { trim: casing('#3b6f8c') })] });
  for (const z of [-32.4, -36, -39.6]) lamp(k, 8.2, H - .12, z, 2.2, 46, { x: true }); for (const x of [6.6, 2, -1.8]) lamp(k, x, H - .12, -44.2, 2.4, 46, {});
  for (const x of [6.4, 6.7]) k.tube([x, 2.96, A[1]], [x, 2.96, A[3]], .06, x > 6.5 ? '#c0603a' : DIM, { n: 6, seg: 2 }); k.tube([B[0], 2.96, -46], [B[2], 2.96, -46], .07, DIM, { n: 6, seg: 2 });
  over(k, A[0] + .05, 1.55, -34.6, EAST, 1.9, ['LAUNDRY DAY', 'THURSDAY', 'NOT WEDNESDAY'], { tall: .56, px: 320, back: '#2f6fb5' }); over(k, B[2] - .05, 1.6, -44.2, WEST, 1.7, ['SLOW DOWN', 'THIS IS A BANK'], { tall: .34, px: 320, back: YELLOW, ink: INK });
  for (const [x0, z0, x1, z1] of [[8.17, -41.2, 8.23, -30.4]]) k.poly(k.rect(x0, z0, x1, z1), .005, true, YELLOW, { seg: 2 }); over(k, DOOR.floor[0], 2.82, -46.4 + .03, S, 2.4, 'COUNTING FLOOR', { px: 384, back: '#3b6f8c' });
  trolley(k, 4.6, -45.95, 0, 0);
}

function counting(k) {
  for (const [x, z, fig] of [[-12.6, -52.3, 'f1'], [5.2, -59.3, 'm2'], [-10.2, -66.3, 'f3']]) { k.person('teller', x, 0, z, 0, { fig, act: 'idle' }); k.post(x, z, .3, 0, 1.8); }
  const r = ROOM.floor, [x0, z0, x1, z1] = r, H = 4.8; k.ground(k.rect(...r), 0, '#7f8f86', { ...epoxy, seg: .95 }); k.ceiling(k.rect(...r), H, '#b7bab2', { ...flat, seg: 1.4 });
  shell(k, r, 0, H, '#dcdcd2', { ...flat, seg: .95 }, { s: [hole(DOOR.floor[0], 2.8, 2.7, { trim: casing('#3b6f8c') })], n: [hole(DOOR.shred[0], 2.8, 2.7, { trim: casing(RED) })] });
  for (const [a, b, c, d] of [[x0, z0, DOOR.shred[0] - 1.6, .04], [DOOR.shred[0] + 1.6, z0, x1, .04], [x0, z1, DOOR.floor[0] - 1.6, -.04], [DOOR.floor[0] + 1.6, z1, x1, -.04]]) k.box((a + c) / 2, 1.2, b + d, c - a, .5, .03, '#3b6f8c', { seg: 1.6 }); for (const s of [-1, 1]) k.box(s < 0 ? x0 + .03 : x1 - .03, 1.2, (z0 + z1) / 2, .03, .5, z1 - z0, '#3b6f8c', { seg: 1.6 });
  for (const [a, b, c, d] of [[-1.9, -72, .7, -47], [-19, -58.3, 11, -55.6], [-19, -65.2, 11, -62.6], [-15.8, -80, -13, -72]]) for (const e of c - a > d - b ? [b, d] : [a, c]) k.poly(c - a > d - b ? k.rect(a, e - .04, c, e + .04) : k.rect(e - .04, b, e + .04, d), .005, true, YELLOW, { seg: 2.4 });
  for (const z of [-50, -56.9, -63.9, -70.8, -77]) for (const x of [-15.6, -8.6, 0, 7.4]) lamp(k, x, H - .5, z, 3.4, 78, { x: true, col: '#f6fbf4', drop: .4 }); for (const z of [-53.4, -67.4]) k.box((x0 + x1) / 2, H - .4, z, x1 - x0, .4, .3, '#9da3a5', { bottom: true, skip: 'ewt', seg: 2 });
  SORTERS.forEach(([x, z, w], i) => sorter(k, x, z, w, 31 + i)); CAGES.forEach(([x, z, w, d], i) => cage(k, x, z, w, d, i));
  for (const [x, z, h, t] of [[-18.6, -48.4, 1.4, 0], [-16.6, -48.2, 1, .06], [10.4, -48.4, 1.5, 0], [8.6, -48.2, .9, -.05], [-18.8, -74.6, 1.5, 0], [-18.8, -76.6, 1.1, .04]]) pallet(k, x, z, t, h, Math.round(h * 10));
  CARTS.forEach(([x, z, s], i) => trolley(k, x, z, s ? EAST : EAST, i % 2)); for (const [x, z, w, d] of [[10.7, -57.65, 2.2, 4.4], [-18.7, -60.85, 2.2, 4.4], [-1.75, -79.3, 4.4, 1.9]]) { for (const s of [-1, 1]) k.poly(w > d ? k.rect(x + s * w / 2 - .05, z - d / 2, x + s * w / 2 + .05, z + d / 2) : k.rect(x - w / 2, z + s * d / 2 - .05, x + w / 2, z + s * d / 2 + .05), .006, true, '#e8ece4', { seg: 2.4 }); }
  over(k, x1 - .05, 1.95, -57.65, WEST, 2, 'CART PARKING', { px: 320, back: '#2f6fb5' }); over(k, x0 + .05, 1.95, -60.85, EAST, 2, 'CART PARKING', { px: 320, back: '#2f6fb5' }); over(k, -1.75, 1.95, z0 + .05, 0, 2, 'CART PARKING', { px: 320, back: '#2f6fb5' });
  const [cx, cz] = COIN; k.lathe(cx, 1.5, cz, [[.35, 0], [1.35, 1.2], [1.35, 1.9], [1.25, 1.9]], '#b9793a', { n: 18, ...bronze, seg: .8 }); k.poly(Array.from({ length: 16 }, (_, i) => [cx + cos(i / 16 * PI * 2) * 1.28, cz + sin(i / 16 * PI * 2) * 1.28]), 3.3, true, '#cfd3d2', { ...metal, seg: .8 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(cx + a, 0, cz + b, .12, 2.6, .12, '#5c6469', { ...metal, seg: 2 }); k.box(cx, .5, cz, 1.5, 1, 1.5, '#7d5c36', { ...metal, seg: 1 }); k.quad([cx - 1.6, .25, cz - .4], [cx - 1.6, .25, cz + .4], [cx - .6, 1, cz + .4], [cx - .6, 1, cz - .4], '#c9cccb', { n: [-.6, .8, 0], ...metal }); k.block(cx - 1.15, cz - 1.15, cx + 1.15, cz + 1.15, 0, 3); sign(k, cx - 1.1, 2.72, cz + .72, WEST + .6, 1.5, .4, label('QUARTERS', { back: RED, ink: '#fff', face: 'Arial' }), 256);
  k.box(LEVER[0], 0, LEVER[1], .3, .85, .3, '#5c6469', { ...metal, seg: 2 }); k.tube([LEVER[0], .85, LEVER[1]], [LEVER[0] - .2, 1.35, LEVER[1]], .03, INK, { n: 6 }); k.sphere(LEVER[0] - .2, 1.38, LEVER[1], .08, RED, { gloss: .6, rings: 5 }); k.block(LEVER[0] - .15, LEVER[1] - .15, LEVER[0] + .15, LEVER[1] + .15, 0, 1.1);
  over(k, DOOR.shred[0], 2.86, z0 + .06, 0, 2.5, 'SHREDDER', { px: 320, back: RED }); sign(k, -7, 2.6, z0 + .04, 0, 4.4, .74, label(['DAYS SINCE SOMEBODY', 'POCKETED A QUARTER: 0'], { back: '#22262a', ink: '#ffd96a', face: 'Arial' }), 640); over(k, 5, 2.4, z1 - .04, S, 3.6, 'COUNT IT. THEN COUNT IT AGAIN.', { px: 512, tall: .16 });
}

function shredder(k) {
  const r = ROOM.shred, [x0, z0, x1, z1] = r, H = 4.6, { x0: b0, x1: b1, z, y } = BELT, L = b0 - b1, m = (b0 + b1) / 2; k.ground(k.rect(...r), 0, '#8d8f8b', { ...epoxy, seg: .9 }); k.ceiling(k.rect(...r), H, '#b9bab3', { ...flat, seg: 1.4 });
  shell(k, r, 0, H, '#d8cfc4', { ...flat, seg: .85 }, { s: [hole(DOOR.shred[0], 2.8, 2.7, { trim: casing(RED) })], n: [hole(DOOR.run[0], 2.8, 2.7, { trim: casing(YELLOW) })] });
  for (const Z of [-83, -87.4, -94.6]) for (const X of [-16, -9]) lamp(k, X, H - .4, Z, 3, 74, { x: true, col: '#fff3df', drop: .3 }); k.light(m, 3.4, z + .6, { power: 70, col: '#fff0d6', r: .3 }); lamp(k, m, 3.5, z + .4, 5, 0, { x: true, drop: 1 });
  k.box(m, 0, z, L, .3, .9, '#3a4147', { seg: 1.2 }); for (const s of [-1, 1]) k.box(m, .3, z + s * .5, L, y - .16, .08, '#3b6f8c', { gloss: .4, seg: 1.2 }); k.box(m, y - .12, z, L, .1, .92, '#26292c', { gloss: .35, seg: 1 }); for (const s of [-1, 1]) k.box(m, y, z + s * .52, L, .07, .07, ALU, { ...alu, seg: 1.6 }); k.block(b1, z - .55, b0, z + .55, 0, 1.0);
  k.poly(k.rect(STANDX - .55, z - .44, STANDX + .55, z + .44), y - .012, true, YELLOW, { seg: 1 }); for (const s of [-1, 1]) k.box(STANDX + s * .6, y, z + .53, .08, .09, .09, YELLOW, { glow: .6, seg: 2 });
  const sx = b1 - 1.15; k.box(sx, 0, z, 2.3, .84, 2.1, '#8f2a25', { gloss: .5, seg: .9 }); for (const s of [-1, 1]) k.box(sx, .84, z + s * .82, 2.3, 1.5, .46, RED, { gloss: .5, seg: .9 }); k.box(sx, 2.34, z, 2.3, .5, 2.1, RED, { gloss: .5, seg: .9, bottom: true }); k.box(sx - .8, .84, z, .6, 1.5, 1.2, '#17191c', { seg: 1 }); for (let i = 0; i < 9; i++) for (const Y of [1.1, 1.62]) k.box(sx + .1 + (i % 2) * .1, Y, z - .54 + i * .135, .5, .3, .07, i % 2 ? '#c9cccb' : '#8d959b', { ...metal, seg: 1, bottom: true }); for (let i = 0; i < 6; i++) k.box(sx + 1.16, 2.4, z - .85 + i * .34, .02, .38, .17, i % 2 ? INK : YELLOW, { seg: 2 }); k.block(sx - 1.15, z - 1.05, sx + 1.15, z + 1.05, 0, 2.8); k.box(sx + .5, 2.84, z, .22, .2, .22, '#ffb52e', { glow: 2.6, seg: 1 });
  sign(k, sx + 1.18, 2.9, z, EAST, 1.7, .3, label('GOODBYE, MONEY', { back: INK, ink: '#ffd96a', face: 'Arial' }), 384); k.box(b0 + .5, 0, z, 1, 1.9, 1.2, '#dfe2df', { gloss: .4, seg: 1 }); k.box(b0 - .02, .96, z, .06, .5, .9, INK, { seg: 1 }); k.block(b0, z - .6, b0 + 1, z + .6, 0, 1.9);
  for (const [x, Z, t] of [[-18.6, -94.8, .1], [-17.2, -95.4, -.1], [-15.6, -95.2, .06], [-18.4, -83.2, 0], [-18.5, -84.7, .08]]) k.at(x, 0, Z, t, () => { k.box(0, 0, 0, 1.2, 1, 1, '#8aa67c', { kind: 'fabric', seg: .7 }); for (const s of [-.3, .3]) k.box(s, -.002, 0, .05, 1.01, 1.01, '#dcd6c4', { seg: 2 }); k.block(-.6, -.5, .6, .5, 0, 1); }); k.at(-16.8, 1, -95.2, .4, () => k.box(0, 0, 0, 1.2, .9, 1, '#9db58e', { kind: 'fabric', seg: .7 }));
  over(k, DOOR.run[0], 2.86, z0 + .05, 0, 2.4, 'LOADING DOCK', { px: 320, back: YELLOW, ink: INK }); over(k, -13, 2.2, z0 + .05, 0, 3.6, ['OLD BILLS GO IN.', 'INSULATION COMES OUT.'], { tall: .24, px: 512 });
}
const STANDX = -14;

function run(k) {
  const H = 3.2, [A, B, C] = [ROOM.run1, ROOM.run2, ROOM.run3], col = '#a86a58'; for (const r of [A, B, C]) { k.ground(k.rect(...r), 0, '#8f8a80', { ...epoxy, seg: .9 }); k.ceiling(k.rect(...r), H, '#c9c4b8', { ...flat, seg: 1.2 }); }
  dado(k, A, H, { s: [hole(DOOR.run[0], 2.8, 2.7)], n: null }, { col }); dado(k, B, H, { s: [hole(-8.3, 4.58, H)], n: [hole(13.7, 4.58, H)] }, { col }); dado(k, C, H, { s: null, n: null }, { col });
  for (const [x, z, X] of [[-8.3, -99.4, 1], [-8.3, -106.4, 1], [-3, -110.3, 0], [6, -110.3, 0], [13.7, -110.6, 1], [13.7, -115, 1], [13.7, -119.4, 1]]) lamp(k, x, H - .12, z, 2.2, 44, { x: !!X });
  for (const [x, z, across] of SHUTTERS) { k.box(x, H - .42, z, across ? .5 : 4.56, .42, across ? 4.56 : .5, '#5c6469', { ...metal, bottom: true, seg: 1.6 }); for (const s of [-1, 1]) k.box(across ? x : x + s * 2.22, 0, across ? z + s * 2.22 : z, across ? .3 : .12, H - .42, across ? .12 : .3, YELLOW, { seg: 1.6 }); }
  over(k, 1, 1.75, B[1] + .05, 0, 2.4, 'DOCK THIS WAY  \u2192', { px: 384, back: YELLOW, ink: INK }); over(k, -6 - .05, 1.75, -101, WEST, 1.8, ['IN CASE OF ALARM', 'STAY VERY CALM'], { tall: .34, px: 320, back: RED });
  k.tube([-10.2, 2.96, A[1]], [-10.2, 2.96, A[3]], .06, RED, { n: 6, seg: 2 }); k.tube([B[0], 2.96, -112.2], [B[2], 2.96, -112.2], .06, RED, { n: 6, seg: 2 });
}

function dock(k) {
  const H = 5, D = ROOM.dock, R = ROOM.ramp, B = ROOM.bay, mz = (R[1] + R[3]) / 2, w = R[3] - R[1], conc = { kind: 'plaster', gloss: .35 };
  k.ground(k.rect(...D), 0, '#9a978e', { ...conc, seg: 1 }); k.ceiling(k.rect(...D), H, '#a9aaa4', { ...flat, seg: 1.6 }); shell(k, D, 0, H, '#c2bfb4', { ...flat, seg: 1 }, { s: [hole(13.7, 4.58, 3.2, { trim: casing(YELLOW) })], w: [hole(mz, w - .02, H)] });
  k.quad([R[2], 0, R[3]], [R[2], 0, R[1]], [R[0], LOW, R[1]], [R[0], LOW, R[3]], '#8f8c84', { ...conc, n: [0, 1, 0], seg: 1.1 }); k.ramp([R[2], mz], [R[0], mz], w, 0, LOW); k.quad([R[2], H, R[1]], [R[2], H, R[3]], [R[0], LOW + 5.4, R[3]], [R[0], LOW + 5.4, R[1]], '#a9aaa4', { ...flat, n: [0, -1, 0], seg: 1.8 });
  for (const [z, n] of [[R[1], 1], [R[3], -1]]) { k.quad([R[0], LOW, z], [R[2], 0, z], [R[2], H, z], [R[0], LOW + 5.4, z], '#b9b6ab', { ...flat, n: [0, 0, n], seg: 1.2 }); k.quad([R[0], LOW + .02, z + n * .03], [R[2], .02, z + n * .03], [R[2], .5, z + n * .03], [R[0], LOW + .5, z + n * .03], YELLOW, { n: [0, 0, n], seg: 1.6 }); k.solid([R[0], z], [R[2], z], LOW - .2, 6); }
  for (let i = 0; i < 9; i++) { const x = R[2] - 2 - i * 4.4, y = (x - R[2]) / (R[2] - R[0]) * -LOW; for (const s of [-1, 1]) k.quad([x, y + .012, mz], [x + 1.5, y + .15 + .012, mz + s * 1.6], [x + 1.1, y + .11 + .012, mz + s * 1.6], [x - .5, y - .05 + .012, mz], '#e8e4d4', { n: [0, 1, 0], seg: 2 }); }
  for (const x of [-4, -13, -22, -31]) lamp(k, x, (x - R[2]) / (R[2] - R[0]) * -LOW + 4.6, mz, 3.4, 76, { col: '#fff2dc' }); for (const x of [6, 12]) lamp(k, x, H - .3, -126, 5, 90, {});
  k.at(0, LOW, 0, 0, () => { k.ground(k.rect(...B), 0, '#8b8982', { ...conc, seg: 1.1 }); k.ceiling(k.rect(...B), 5.4, '#a9aaa4', { ...flat, seg: 1.6 }); shell(k, B, 0, 5.4, '#c2bfb4', { ...flat, seg: 1 }, { e: [hole(mz, w - .02, 5.4)], w: [{ at: DOOR.bay[1], w: 6.4, y0: 0, y1: 4.4, deep: .3, shut: true, reveal: YELLOW }] }); k.quad([B[0] - .26, 0, DOOR.bay[1] + 3.2], [B[0] - .26, 0, DOOR.bay[1] - 3.2], [B[0] - .26, 4.4, DOOR.bay[1] - 3.2], [B[0] - .26, 4.4, DOOR.bay[1] + 3.2], '#e6eef4', { kind: 'sky', glow: 1.2, n: [1, 0, 0], seg: 1.2 }); for (const z of [-124, -130]) lamp(k, -46, 4.9, z, 4, 90, { x: true }); });
  k.at(VAN[0], LOW, VAN[1], 0, () => {
    const c = '#f1eee6', m = { gloss: .5, seg: 1 }, L = 5, W = 2.1, h = 2.35; for (const s of [-1, 1]) { k.box(0, .3, s * W / 2, L, h - .3, .06, c, m); k.at(2.5, .3, s * (W / 2 + .04), s * -1.25, () => k.box(.5, 0, 0, 1, h - .4, .05, c, m)); for (const x of [-1.6, 1.5]) k.at(x, .34, s * (W / 2 + .02), 0, () => { for (let i = 0; i < 12; i++) { const p = i / 12 * PI * 2, q = (i + 1) / 12 * PI * 2; k.quad([0, 0, s * .06], [0, 0, s * .06], [cos(q) * .34, sin(q) * .34, s * .06], [cos(p) * .34, sin(p) * .34, s * .06], INK, { n: [0, 0, s], seg: 2 }); } }); }
    k.box(0, h, 0, L, .06, W + .06, c, { ...m, bottom: true }); k.box(-.1, .1, 0, L - .2, .06, W - .06, '#6f6a60', { seg: 1.2 }); k.box(-2.46, .3, 0, .06, h - .3, W, '#8d959b', m); k.quad([2.5, .16, -1], [2.5, .16, 1], [3.5, .02, 1], [3.5, .02, -1], '#8d959b', { ...metal, n: [0, 1, 0] }); for (const s of [-1, 1]) k.box(2.52, .5, s * .98, .04, .3, .12, '#ff3b30', { glow: 1.2, seg: 2 }); k.box(1, h - .06, 0, .6, .04, .3, '#fff3d0', { glow: 3, bottom: true, seg: 1 });
    k.solid([-2.5, -1.08], [2.5, -1.08], 0, 2.3); k.solid([-2.5, 1.08], [2.5, 1.08], 0, 2.3); k.solid([-2.5, -1.08], [-2.5, 1.08], 0, 2.3);
  });
  for (const [x, z, h] of [[4, -129.6, 1.2], [5.6, -129.7, .8], [4, -122.2, 1]]) pallet(k, x, z, 0, h, 3); sign(k, 2.04, 3.3, mz, EAST, 3.6, .5, label('NO RIDING ON CARTS', { back: RED, ink: '#fff', face: 'Arial' }), 512); over(k, 9, 2.6, D[1] + .04, 0, 3, ['HONK IF YOU', 'LOVE PAPERWORK'], { tall: .3, px: 448 });
  k.door('dock', -52.4, LOW, DOOR.bay[1], EAST);
}

export function build(k) {
  k.room('main'); k.seg = .6;
  k.room('lobby', () => lobby(k)); k.room('hall', () => hall(k)); k.room('floor', () => counting(k)); k.room('shred', () => shredder(k)); k.room('run', () => run(k)); k.room('dock', () => dock(k));
}
export const shots = [['lobby', 0, 0, -1.4, 0, .03], ['lobbyback', 3, 0, -22, 180, .06], ['gate', 8.2, 0, -17, 0, -.05], ['desk', -1, 0, -10, -110, -.03], ['hall', 8.2, 0, -31, 0, -.03], ['floor', -.6, 0, -47.4, 0, -.02], ['floorwest', -18, 0, -56.9, 90, -.03], ['aisle', 10, 0, -70.8, -90, -.02], ['coin', 3, 0, -74, 110, .05], ['shred', -14.4, 0, -81.4, 0, -.04], ['belt', -14, 0, -88.4, 0, -.35], ['run', -8.3, 0, -97.8, 0, -.03], ['run2', -5, 0, -110.3, 90, -.03], ['dock', 13.7, 0, -122, -35, -.03], ['ramp', 3, 0, -127, -90, -.12], ['bay', -39, -4, -126.8, -90, -.02]];
