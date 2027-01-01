import { SURF, beam } from './kit.js';
import { units, plant } from './westend-parts.js';
import { slab, quad, tone, shrubBed } from './stuart-beds.js';
import { axis, west, sides, north, south, bays, windows, band, cornice, piers, ground, opening, rail, column, hero } from './stuart-masonry.js';

const LIME = '#d4cbb7', WHITE = '#dcd9d0', BRICK = '#8f4b3b';
const lid = (k, ring, y, wall, { height = .6, floor = '#8d8b86' } = {}) => k.roof(ring.map(west), y, { wall, floor, height, thick: .35 });
const box = (k, x, z, w, d, y0, y1, c, o = {}) => { const p = west([x, z]); k.box(p[0], p[1], w, d, y0, y1, c, { rot: axis.turn, ...o }); };

const LB = [[385.1, -47.4], [385.1, -17.8], [418.5, -17.8], [418.5, -42.2]], LU = [[388.4, -47.3], [388.4, -26.6], [410.7, -26.6], [410.9, -41.9]];
function liberty(k) {
  for (const f of sides(LB, west)) {
    const street = f.dir === 's' || f.dir === 'w', n = f.dir === 's' ? 7 : 6;
    if (k.lod > 1 || !street) { k.wall(f.a, f.b, 0, 11.7, { wall: LIME, glass: '#3c4b55', bay: 4.9, floor: 3.9, win: [.5, .64], recess: .3 }, 0, f.i); continue; }
    windows(k, f, { y0: 1.1, y1: 11, cols: n, rows: 1, wall: LIME, finish: SURF.LIMESTONE, win: [.5, .86], recess: .5, bars: [1, 3], glass: '#3b505c' });
    piers(k, f, n, 1, .16, 1.1, 11, LIME, { finish: SURF.LIMESTONE, cap: .4 }); band(k, f, 0, 1.1, .24, '#9a948a', { finish: SURF.GRANITE }); cornice(k, f, 11.9, 1, .45, LIME);
  }
  lid(k, LB, 11.7, LIME);
  for (const f of sides(LU, west)) { windows(k, f, { y0: 11.7, y1: 34, cols: Math.max(3, Math.round(f.L / 3.2)), rows: 6, wall: LIME, finish: SURF.LIMESTONE, win: [.44, .58], recess: .3, sill: [.16, .12], seed: f.i }); if (k.lod < 2) cornice(k, f, 35.5, 1.5, .6, LIME, { dentil: 1.1 }); else k.wall(f.a, f.b, 34, 35.5, LIME); }
  lid(k, LU, 35.5, LIME); units(k, LU.map(west), 35.5, 3, axis.turn);
}
const SLAB = [[391.8, -42], [391.8, -77.8], [410.9, -77.6], [410.9, -71.3], [469.9, -70.9], [469.9, -48.5], [410.9, -48.8], [410.9, -41.9]];
function ribbon(k) {
  const H = 38.9;
  for (const f of sides(SLAB, west)) {
    k.wall(f.p(0, k.lod > 1 || f.L < 12 ? 0 : -.25), f.p(f.L, k.lod > 1 || f.L < 12 ? 0 : -.25), 0, H - 1.5, { wall: WHITE, glass: '#47606e', refl: .4, bay: 1.9, floor: 3.74, win: [.9, .5], recess: .22, bars: [0, 0] }, 0, f.i);
    slab(k, f, 0, f.L, H - 1.5, H, -.4, .05, WHITE, { left: false, right: false });
    if (k.lod > 1 || f.L < 12) continue;
    for (let j = 1; j < 10; j++) slab(k, f, 0, f.L, j * 3.74 + 2.95 - 3.74, j * 3.74 + 4.6 - 3.74, -.3, 0, WHITE, { left: false, right: false, lo: .86 });
  }
  lid(k, SLAB, H, WHITE); units(k, SLAB.map(west), H, 9, axis.turn); const p = west([432, -60]); plant(k, p[0], p[1], 20, 11, H, H + 4, axis.turn, { wall: '#c9c7be', fans: 3 });
}
const ANNEX = [[419, -48], [419, -18.6], [477.5, -18.6], [477.5, -48]];
export const annexFront = north(419, 477.5, -18.6), annexOpen = bays(annexFront.L, 11, 1.5, 1.9);
function annex(k) {
  const H = 12.6;
  for (const f of sides(ANNEX, west)) {
    if (f.dir !== 's' || k.lod > 1) { k.wall(f.a, f.b, 0, H, { wall: LIME, glass: '#4b6573', bay: 5.3, floor: 6, win: [.7, .78], recess: .4 }, 0, f.i); continue; }
    k.wall(f.p(0, -1), f.p(f.L, -1), 5.2, 11.4, { wall: '#6e777b', glass: '#4d6c7d', refl: .5, bay: f.L / 22, floor: 3.1, win: [.93, .92], recess: .06, metal: .4 });
    ground(k, f, annexOpen, { y1: 4.6, top: 5.4, colour: LIME, finish: SURF.LIMESTONE, deep: 1.1, foot: .7 });
    piers(k, f, 11, 1.5, .06, 5.4, 11.4, LIME, { back: 1.1, finish: SURF.LIMESTONE }); slab(k, f, 0, f.L, 11.4, H, -1.1, .18, LIME, { finish: SURF.LIMESTONE, left: false, right: false }); band(k, f, 5.1, 5.4, .2, LIME);
  }
  k.roof(ANNEX.map(west), H, { floor: '#6c7d52', wall: LIME, height: .7, thick: .5 });
}
export const bridge = { deck: 7.7, x0: 449.6, x1: 454.4 };
function skybridge(k) {
  const { deck, x0, x1 } = bridge, z0 = -18.5, z1 = 3.3, L = z1 - z0, steel = '#8d9497';
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const f = s > 0 ? sides([[x, z0], [x, z1], [x - 2, z1], [x - 2, z0]], west).find(q => q.dir === 'e') : sides([[x, z0], [x, z1], [x + 2, z1], [x + 2, z0]], west).find(q => q.dir === 'w');
    k.wall(f.a, f.b, deck + .5, deck + 3.5, { wall: '#aab4b8', glass: '#7fa6b6', refl: .5, bay: L / 9, floor: 3, win: [.95, .94], recess: .04, bars: [0, 0], metal: .6 });
    slab(k, f, 0, f.L, deck + 3.5, deck + 3.95, -.1, .14, steel, { left: false, right: false });
    const n = k.lod > 1 ? 1 : 12, drop = i => .25 + 1.25 * (2 * i / n - 1) ** 2;
    for (let i = 0; i < n; i++) { const a = f.L * i / n, b = f.L * (i + 1) / n; quad(k, [f.at(a, .1, deck + .5 - drop(i)), f.at(b, .1, deck + .5 - drop(i + 1)), f.at(b, .1, deck + .5), f.at(a, .1, deck + .5)], [tone(k, steel, .85), tone(k, steel, .85), tone(k, steel), tone(k, steel)], [f.n[0], 0, f.n[1]]); }
    if (k.lod < 2) for (let i = 0; i <= 9; i++) { const t = f.L * i / 9; slab(k, f, Math.max(0, t - .07), Math.min(f.L, t + .07), deck + .5, deck + 3.5, 0, .1, steel, { top: false, bottom: false }); }
  }
  const P = (x, z, y) => { const p = west([x, z]); return [p[0], y, p[1]]; };
  k.poly([P(x0, z0, deck + .4), P(x1, z0, deck + .4), P(x1, z1, deck + .4), P(x0, z1, deck + .4)], '#a4abad', 0, [0, -1, 0]); k.poly([P(x0, z0, deck + 3.95), P(x1, z0, deck + 3.95), P(x1, z1, deck + 3.95), P(x0, z1, deck + 3.95)], '#a5abac', 0, [0, 1, 0]);
  if (k.lod < 2) for (let i = 0; i <= 12; i++) { const z = z0 + .2 + (L - .4) * i / 12, y = deck + .5 - (.25 + 1.25 * (i / 6 - 1) ** 2) + .1; beam(k, P(x0, z, y), P(x1, z, y), .14, steel); }
  k.poly([P(x0, z0, deck + .55), P(x1, z0, deck + .55), P(x1, z1, deck + .55), P(x0, z1, deck + .55)], '#77706a', 0, [0, 1, 0]);
}

const PODIUM = [[[481, -41.9], [481.1, -18.6], [500.8, -18.5], [500.8, -41.9]], [[500.7, -36], [500.8, -19.4], [515.3, -19.5], [515.3, -36]], [[515.3, -36], [515.3, -18.5], [525.9, -18.4], [526, -36]], [[525.9, -41.7], [526, -20.7], [536.4, -20.8], [536.4, -41.6]]];
export const jamesWest = north(481.1, 500.8, -18.55), jamesMid = north(500.8, 515.3, -19.45), jamesEast = north(515.3, 525.9, -18.45), jamesOpen = [[8.6, 13.6], [14.5, 19]], jamesDoor = [[2.6, 11.9]], rugOpen = [[1, 9.6]];
function james(k) {
  const H = [15.6, 19.2, 15.6, 19.2], glassy = { wall: '#7c8a91', glass: '#41708d', refl: .55, bay: 1.7, floor: 3.5, win: [.94, .9], recess: .06, metal: .4 };
  PODIUM.forEach((r, i) => {
    for (const f of sides(r, west)) {
      if (f.dir === 'n') continue;
      if (i === 3) { k.wall(f.a, f.b, 0, 19.2, { ...glassy, glass: '#5b8a9c', floor: 3.84 }); continue; }
      if (f.dir !== 's' || k.lod > 1) { k.wall(f.a, f.b, 0, H[i], { wall: LIME, glass: '#456f88', refl: .5, bay: 5, floor: 4, win: [.66, .7], recess: .35 }, 0, f.i); continue; }
      const n = [4, 2, 2][i], B = f.L / n, fl = (H[i] - 5.6) / 4.2;
      k.wall(f.p(0, -.6), f.p(f.L, -.6), 4.8, H[i] - .8, { ...glassy, bay: B / 3, floor: 2.1 }, 0, i); piers(k, f, n, 1.35, .06, 5.4, H[i] - .8, LIME, { back: .65, finish: SURF.LIMESTONE });
      for (let j = 1; j < fl; j++) slab(k, f, 0, f.L, 5.4 + j * 4.2 - .6, 5.4 + j * 4.2 + .25, -.65, -.04, LIME, { left: false, right: false });
      slab(k, f, -.15, f.L + .15, H[i] - 1, H[i], -.65, .15, LIME); band(k, f, 5, 5.45, .16, LIME);
      ground(k, f, i === 0 ? [[.9, 7.4], ...jamesOpen] : i === 1 ? jamesDoor : rugOpen, { y1: 4.3, top: 5.1, colour: LIME, finish: SURF.LIMESTONE, foot: .7 });
    }
    lid(k, r, H[i], LIME, { height: .4 });
  });
  const T = [[[489.6, -85.9], [489.6, -31.4], [526, -31.3], [525.8, -85.9], 62.7], [[492.4, -90.9], [492.6, -26.5], [522.8, -26.6], [522.6, -90.9], 69.5], [[495.7, -78.5], [495.8, -28.1], [519.9, -28.2], [519.8, -78.4], 72.9], [[500.4, -68.9], [500.4, -42.2], [515.2, -42.2], [515.1, -68.9], 76.3]];
  for (const q of T) {
    const r = q.slice(0, 4), h = q[4], y0 = h < 70 ? 11 : 60;
    for (const f of sides(r, west)) { k.wall(f.a, f.b, h < 70 && f.dir !== 'n' ? 0 : y0, h, { wall: LIME, finish: SURF.LIMESTONE, glass: '#3f6c86', refl: .5, bay: 2.1, floor: 3.9, win: [.7, .66], recess: .2 }, 0, f.i); if (h < 70 && k.lod < 2) { const m = f.L / 2, w = Math.min(7, f.L * .28); k.wall(f.p(m - w, .12), f.p(m + w, .12), y0, h + 1, { ...glassy, bay: 1.6, floor: 3.9 }, 0, 3); } }
    lid(k, r, h, '#c9c0ad', { height: .9 });
  }
}

const SQ = [[536.7, -17.9], [557.7, -17.5], [564.4, -25.7], [566.8, -95.3], [561, -101.4], [536.1, -102]], sqSides = sides(SQ, west);
export const sqFront = sqSides.find(f => f.dir === 's'), sqOpen = bays(sqFront.L, 4, 1.3, 1.6), sqCorner = sqSides.find(f => f.L > 9 && f.L < 12), sqEast = sqSides.find(f => f.dir === 'e' && f.L > 40), sqEastOpen = bays(sqEast.L, 13, 1.3, 1.8);
function park(k) {
  const H = 38;
  for (const f of sqSides) {
    const street = f === sqFront || f === sqCorner || f === sqEast, n = f === sqFront ? 4 : f === sqCorner ? 2 : f === sqEast ? 13 : Math.max(1, Math.round(f.L / 5.3)), B = f.L / n;
    if (k.lod > 1 || !street) { k.wall(f.a, f.b, 0, H, { wall: LIME, glass: '#3d4b55', bay: 3, floor: 3.6, win: [.5, .6], recess: .25 }, 0, f.i); continue; }
    windows(k, f, { y0: 9, y1: 34.4, cols: n * 2, rows: 7, wall: LIME, finish: SURF.LIMESTONE, win: [.56, .64], recess: .3, bars: [1, 1], sill: [.18, .14], trim: '#bfb5a0', seed: 9 });
    piers(k, f, n, .9, .2, 9, 34.4, LIME, { finish: SURF.LIMESTONE, cap: .7 }); k.wall(f.p(0, -.6), f.p(f.L, -.6), 5, 8, { wall: '#2f3538', glass: '#3f5865', refl: .45, bay: B / 3, floor: 3, win: [.92, .88], recess: .06, metal: .4 });
    for (let i = 0; i <= n; i++) { const t = f.L * i / n, w = .65; slab(k, f, Math.max(0, t - w), Math.min(f.L, t + w), 4.6, 8, -.65, .06, LIME, { finish: SURF.LIMESTONE, top: false, bottom: false }); }
    ground(k, f, f === sqFront ? sqOpen : f === sqEast ? sqEastOpen : [[1, f.L - 1]], { y1: 4.4, top: 5.1, colour: '#3a3f41', finish: 0, foot: 0 }); for (let i = 0; i <= n; i++) { const t = f.L * i / n; slab(k, f, Math.max(0, t - .66), Math.min(f.L, t + .66), 0, 5.1, -.6, .1, LIME, { finish: SURF.LIMESTONE, top: false, bottom: false, lo: .78 }); }
    slab(k, f, 0, f.L, 8, 9, -.65, .12, LIME, { left: false, right: false }); band(k, f, 8.6, 9, .35, LIME); cornice(k, f, 36.6, 2.1, 1.25, LIME); slab(k, f, 0, f.L, 36.6, H, -.3, 0, LIME, { left: false, right: false });
  }
  lid(k, SQ, H, LIME, { height: .4 }); units(k, SQ.map(west), H, 7, axis.turn); const p = west([549, -60]); k.box(p[0], p[1], 14, 34, H, H + 4.5, '#b5ac99', { rot: axis.turn });
}

const P330 = [[383.3, 2.7], [444.9, 3.6], [444.8, 6.1], [433.9, 6.9], [390.7, 28.9], [387.6, 31.3], [384.5, 34.9]], sides330 = sides(P330, west);
export const front330 = sides330.find(f => f.dir === 'n'), west330 = sides330.find(f => f.dir === 'w');
const CURVE = [[390.7, 28.9], [387.6, 31.3], [384.5, 34.9], [385.4, 60.7], [387.4, 64.5], [389.9, 66.6], [392.2, 67.5], [394.5, 67.6], [402.1, 64.5], [449.6, 38.7], [454.7, 33.3], [456.9, 27.8], [456.7, 24.1], [454.7, 17.2], [450.5, 10.4], [446, 8.1], [440.5, 6.4], [433.9, 6.9]];
function insurance(k) {
  const stone = '#d6cdb9', H = 35.5;
  for (const f of sides330) {
    const n = f === front330 ? 12 : 6, B = f.L / n;
    if (f !== front330 && f !== west330) { if (f.L < 3) k.wall(f.a, f.b, 0, H, '#c4b99f'); continue; }
    if (k.lod > 1) { k.wall(f.a, f.b, 0, 9.4, { wall: stone, glass: '#37464e', bay: B, floor: 9.4, win: [.62, .8], recess: .4 }); k.wall(f.a, f.b, 9.4, H, { wall: '#cbb999', glass: '#41637a', bay: B, floor: 3.5, win: [.56, .55] }); continue; }
    k.wall(f.p(0, -.6), f.p(f.L, -.6), .9, 8.6, { wall: '#3b4246', glass: '#3f5661', refl: .4, bay: B / 2, floor: 3.85, win: [.84, .8], recess: .08, bars: [1, 1], metal: .3 });
    for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .7, Math.max(.7, B * i)); slab(k, f, t - .7, t + .7, .9, 8.6, -.65, 0, stone, { finish: SURF.LIMESTONE, top: false, bottom: false, lo: .84 }); if (!k.lod || i % 2 === 0) column(k, f, t, .18, .42, .9, 8.6, stone, { seg: 12 }); }
    for (let i = 0; i < n; i++) { const a = B * i + .7, b = B * (i + 1) - .7; slab(k, f, a, b, 4.35, 5.25, -.6, -.38, '#7d8587', { left: false, right: false }); if (!k.lod) for (let j = 0; j < 4; j++) { const t = a + (b - a) * (j + .5) / 4; slab(k, f, t - .24, t + .24, 4.55, 5.05, -.38, -.33, '#99a0a1'); } }
    slab(k, f, 0, f.L, 0, .9, -.7, .35, '#a8a196', { finish: SURF.GRANITE, left: false, right: false, lo: .7 }); slab(k, f, 0, f.L, 8.6, 9.5, -.65, .3, stone, { finish: SURF.LIMESTONE, left: false, right: false }); cornice(k, f, 10.4, .9, .75, stone);
    windows(k, f, { y0: 10.4, y1: 33.6, cols: n * 2, rows: 7, wall: '#cfc0a2', finish: SURF.LIMESTONE, glass: '#3e6079', refl: .45, win: [.5, .56], recess: .28, bars: [0, 1], sill: [.14, .1], trim: '#bcae90', seed: 5 }); cornice(k, f, H, 1.9, 1, stone, { dentil: .8 });
    if (f !== front330) continue;
    for (const c of [B * 6.5]) { slab(k, f, c - 1.5, c + 1.5, .05, 4.1, -.62, .1, '#1f2224'); slab(k, f, c - 1.85, c + 1.85, 4.1, 4.5, -.6, .55, stone); quad(k, [f.at(c - 1.9, .5, 4.5), f.at(c + 1.9, .5, 4.5), f.at(c, .5, 5.5)], [tone(k, stone)], [f.n[0], 0, f.n[1]]); for (const s of [-1, 1]) { quad(k, [f.at(c + s * 1.9, .5, 4.5), f.at(c, .5, 5.5), f.at(c, -.5, 5.5), f.at(c + s * 1.9, -.5, 4.5)], [tone(k, stone, .8)], [f.u[0] * s, 2, f.u[1] * s]); slab(k, f, c + s * .75 - .6, c + s * .75 + .6, .3, 3.8, .1, .16, '#2b3033'); slab(k, f, c + s * 1.68 - .14, c + s * 1.68 + .14, 0, 4.1, -.5, .4, stone); } }
    for (let i = 0; i < n; i++) if (i !== 6) shrubBed(k, f, B * i + .9, B * (i + 1) - .9, .62, .42, .9, i);
  }
  k.cap(P330.map(west), H, '#8d8a83');
  const body = { wall: '#cdbfa4', finish: SURF.LIMESTONE, glass: '#3f6a86', refl: .5, bay: 3, floor: 3.84, win: [.62, .56], recess: .2, bars: [1, 0], fit: false }, band_ = { ...body, wall: '#8ea0a9', win: [.94, .86], bay: 1.5, metal: .4 };
  k.prism(CURVE.map(west), 0, 80, body, false); k.prism(CURVE.map(west), 80, 96, band_, { floor: '#8a8a86', wall: '#c6b99e', height: 1.4 }); if (k.lod < 2) for (let j = 4; j < 25; j += 4) k.sweep(CURVE.map(west), j * 3.84, [[0, -.25], [.3, -.25], [.3, .1], [0, .1]], '#dccfb5');
  box(k, 420, 38, 26, 16, 96, 102, '#a89e8b');
}

const LINK = [[444.8, 3.1], [461.4, 3.3], [473.7, 27.2], [462.8, 33.3], [449.6, 38.7], [454.7, 33.3], [456.9, 27.8], [454.7, 17.2], [450.5, 10.4], [446, 8.1]], VEG = [[461.4, 3.3], [477.8, 3.3], [486.4, 20], [473.7, 27.2]], N310 = [[477.8, 3.3], [493.3, 3.3], [500, 15.4], [487.1, 21.7]], MOON = [[493.3, 3.3], [516.7, 3.2], [518.3, 6.5], [500, 15.4]];
export const linkFront = south(444.8, 461.4, 3.2), vegFront = south(461.4, 477.8, 3.3), front310 = south(477.8, 493.3, 3.3), moonFront = south(493.3, 516.7, 3.25);
export const vegOpen = [[.7, 5.2], [5.9, 10.4], [11.1, 15.7]], open310 = [[.6, 5.9], [9.6, 14.9]], moonOpen = [[4.6, 8.8], [9.6, 13.8], [14.6, 18.8]];
function wedge(k) {
  const stone = '#d5ccb8', red = BRICK, brown = '#77493a';
  for (const f of sides(LINK, west)) {
    if (f.L < 1) continue;
    if (k.lod > 1 || f.dir !== 'n' || f.L < 10) { k.wall(f.a, f.b, k.lod < 2 && f.dir === 'e' ? 4.2 : 0, 18.5, { wall: stone, glass: '#39464d', bay: 2.9, floor: 3.7, win: [.34, .6], recess: .25 }, 0, f.i); continue; }
    windows(k, f, { y0: 5.2, y1: 17.9, cols: 6, rows: 4, wall: stone, finish: SURF.LIMESTONE, win: [.34, .66], recess: .3, bars: [0, 1], sill: [.16, .12], trim: '#bfb5a0' });
    ground(k, f, [[6, 12.6]], { y1: 4.4, top: 5.2, colour: stone, finish: SURF.LIMESTONE }); slab(k, f, 6, 12.6, 3.3, 4.4, -.6, -.3, '#a6aaab', { left: false, right: false }); if (!k.lod) for (let i = 0; i < 4; i++) slab(k, f, 6, 12.6, 3.4 + i * .25, 3.5 + i * .25, -.3, -.26, '#83888a', { left: false, right: false }); k.wall(f.p(6, -6), f.p(12.6, -6), 0, 4.4, '#242424'); band(k, f, 4.9, 5.2, .15, stone); cornice(k, f, 18.5, .8, .35, stone, { dentil: 1.2 });
  }
  lid(k, LINK, 18.5, stone);
  const face = (r, H, colour, build) => { for (const f of sides(r, west)) { if (f.L < 1) continue; if (f.dir === 'n' && k.lod < 2) build(f); else k.wall(f.a, f.b, k.lod < 2 && f.dir !== 's' ? 4.2 : 0, H, { wall: colour, finish: SURF.BRICK, glass: '#3b474e', bay: 3.1, floor: 3.7, win: [.46, .6], recess: .22, bars: [1, 1] }, 0, f.i); } lid(k, r, H, '#b9ae9c', { height: .5 }); };
  const green = '#21463a';
  face(VEG, 15.1, red, f => {
    windows(k, f, { y0: 4.9, y1: 11, cols: 4, rows: 2, wall: red, finish: SURF.BRICK, glass: '#3d4f5a', win: [.74, .72], recess: .3, bars: [2, 1], sill: [.2, .14], lintel: [.3, .06], trim: stone });
    k.wall(f.a, f.b, 11, 14.2, { wall: red, finish: SURF.BRICK, blank: true }); for (let i = 0; i < 4; i++) opening(k, f, f.L * (i + .5) / 4, 11.3, 2.7, 2.2, { trim: red, rim: .2, key: false, out: .08 }); for (let i = 0; i < 4; i++) slab(k, f, f.L * (i + .5) / 4 - .18, f.L * (i + .5) / 4 + .18, 13.3, 13.95, 0, .24, stone);
    slab(k, f, 0, f.L, 4.25, 4.95, -.3, .02, green, { left: false, right: false }); ground(k, f, vegOpen, { y1: 3.5, top: 4.3, colour: green, foot: .5, footing: '#1d332c' }); cornice(k, f, 4.9, .7, .4, green, { dentil: 1 }); cornice(k, f, 15.1, .9, .4, stone);
  });
  face(N310, 18.5, '#934f3d', f => {
    windows(k, f, { y0: 4.9, y1: 17.6, cols: 3, rows: 4, wall: '#934f3d', finish: SURF.FLEMISH, glass: '#36454e', win: [.72, .66], recess: .3, bars: [2, 1], sill: [.18, .14], lintel: [.26, .06], trim: stone });
    slab(k, f, 0, f.L, 4.15, 4.95, -.3, .02, green, { left: false, right: false }); ground(k, f, open310, { y1: 3.4, top: 4.2, colour: green, foot: .4, footing: '#1d332c' }); cornice(k, f, 4.6, .6, .35, green, { dentil: 1 }); cornice(k, f, 18.5, .9, .45, stone);
    for (const t of [f.L / 6, f.L / 2, f.L * 5 / 6]) for (const y of [5.15]) quad(k, [f.at(t - .4, .07, y), f.at(t, .07, y - .4), f.at(t + .4, .07, y), f.at(t, .07, y + .4)], [tone(k, stone)], [f.n[0], 0, f.n[1]]);
    slab(k, f, 6.5, 9, 0, 3.4, -.5, -.2, '#2c5444'); slab(k, f, 7, 8.5, .1, 2.6, -.2, -.14, '#4a6a72');
  });
  for (const f of sides(MOON, west)) {
    if (f.L < 1) continue;
    if (k.lod > 1) { k.wall(f.a, f.b, 0, 11.7, { wall: brown, finish: SURF.BRICK, bay: 3.3, floor: 3.9, win: [.5, .6] }, 0, f.i); continue; }
    const n = Math.max(1, Math.round(f.L / 3.5)), B = f.L / n;
    windows(k, f, { y0: 4.7, y1: 8, cols: n, rows: 1, wall: brown, finish: SURF.BRICK, win: [.56, .7], recess: .28, bars: [1, 1], sill: [.2, .14], lintel: [.3, .08], trim: stone }); k.wall(f.a, f.b, 8, 11.7, { wall: brown, finish: SURF.BRICK, blank: true });
    if (f.L > 5) for (let i = 0; i < n; i++) opening(k, f, B * (i + .5), 8.4, Math.min(2, B * .6), 2.2, { trim: stone, rim: .22, out: .12 });
    if (f.dir === 'n') ground(k, f, moonOpen, { y1: 3.4, top: 4.2, colour: brown, finish: SURF.BRICK, foot: .5 }); else if (f.dir !== 'w') k.wall(f.a, f.b, 0, 4.2, { wall: brown, finish: SURF.BRICK, glass: '#37474f', bay: 3.6, floor: 4.2, win: [.7, .6], recess: .25 });
    band(k, f, 4.2, 4.7, .18, stone); cornice(k, f, 11.9, .9, .45, stone);
    if (f.dir === 'n') { slab(k, f, .1, 3.9, 0, 4.7, -.3, .24, stone, { finish: SURF.LIMESTONE }); slab(k, f, 1, 3, .05, 2.8, .24, .3, '#26302d'); slab(k, f, .8, 3.2, 2.9, 3.2, .24, .6, stone); }
  }
  lid(k, MOON, 11.7, '#b9ae9c', { height: .4 });
  const a = west([506, 7.4]), t = axis.turn - .12; if (k.lod < 2) { k.box(a[0], a[1], 9.4, .4, 13.2, 17.4, '#3c4144', { rot: t, bottom: true }); for (const d of [-3.6, 0, 3.6]) k.box(a[0] + Math.cos(t) * d, a[1] + Math.sin(t) * d, .2, .5, 11.7, 13.2, '#3c4144', { rot: t }); }
}
export const billboard = (() => { const p = west([506, 7.4]), t = axis.turn - .12, u = [Math.cos(t), Math.sin(t)], n = [u[1], -u[0]]; return [[p[0] + u[0] * 4.6 + n[0] * .22, p[1] + u[1] * 4.6 + n[1] * .22], [p[0] - u[0] * 4.6 + n[0] * .22, p[1] - u[1] * 4.6 + n[1] * .22]]; })();

const GN = [[583.9, 6.2], [615.9, 10.1], [614.3, 24], [582.3, 20.3]], GS = [[580.8, 32.3], [613, 35.6], [611.2, 49.9], [579.2, 46.1]], GM = [[594.6, 21.6], [609.3, 23.2], [608, 35.2], [593.9, 33.7]], GB = [[579.2, 46.1], [611.2, 49.9], [615.9, 10.1], [583.9, 6.2]];
export const gasFront = sides(GN, west).find(f => f.dir === 'n');
function gas(k) {
  const stone = '#d8cfbb', H = 45.7, trim = '#e4dcca';
  for (const f of sides(GB, west)) {
    const n = f.dir === 'n' ? 6 : 7, B = f.L / n;
    if (k.lod > 1) { k.wall(f.a, f.b, 0, 12, { wall: stone, glass: '#333f46', bay: B, floor: 12, win: [.56, .7], recess: .4 }); continue; }
    k.wall(f.a, f.b, 0, 11.9, { wall: stone, finish: SURF.LIMESTONE, blank: true }); slab(k, f, -.15, f.L + .15, 0, 1, -.1, .15, '#948e84', { finish: SURF.GRANITE, lo: .7 });
    for (let i = 0; i < n; i++) opening(k, f, B * (i + .5), i === 2 && f.dir === 'n' ? .1 : 1.1, B * .56, i === 2 && f.dir === 'n' ? 9 : 8, { trim, proud: .04, glass: '#34434c', rim: .45 });
    for (let i = 1; i < n; i++) slab(k, f, B * i - .5, B * i + .5, 1, 10.2, 0, .18, stone, { finish: SURF.LIMESTONE }); band(k, f, 10.2, 10.6, .26, trim); cornice(k, f, 12.3, .55, .5, trim, { dentil: 1 });
  }
  k.cap(GB.map(west), 12, '#7d7b74');
  for (const [r, main] of [[GN, 1], [GS, 1], [GM, 0]]) {
    for (const f of sides(r, west)) {
      const n = Math.max(2, Math.round(f.L / 2.65));
      if (k.lod > 1 || !main) { k.wall(f.a, f.b, 12, H, { wall: stone, glass: '#3a4750', bay: 2.7, floor: 3.4, win: [.44, .56], recess: .25 }, 0, f.i); continue; }
      windows(k, f, { y0: 12.3, y1: 39.6, cols: n, rows: 8, wall: stone, finish: SURF.LIMESTONE, win: [.46, .6], recess: .28, bars: [1, 1], sill: [.16, .12], trim, seed: f.i });
      band(k, f, 39.5, 39.9, .2, trim); k.wall(f.a, f.b, 39.9, H, { wall: stone, finish: SURF.LIMESTONE, blank: true }); if (f.L > 20) for (let i = 0; i < n; i += 1) opening(k, f, f.L * (i + .5) / n, 40.3, 1.3, 2.9, { trim, rim: .18, out: .1, key: false, bars: false }); cornice(k, f, H, 1.9, 1.05, trim);
    }
    lid(k, r, H, stone, { height: .5 });
  }
  for (const [x, z] of [[588, 13.4], [611, 16.2]]) { const p = west([x, z]), rot = axis.turn + .121; k.box(p[0], p[1], 7, 8, H, 50.4, stone, { rot, finish: SURF.LIMESTONE }); k.box(p[0], p[1], 7.8, 8.8, 50.4, 50.9, trim, { rot }); k.box(p[0], p[1], 5, 6, 50.9, 53, stone, { rot }); k.box(p[0], p[1], 5.6, 6.6, 53, 53.35, trim, { rot }); }
  if (k.lod > 1) return;
  const f = gasFront, c = f.L * 2.5 / 6; slab(k, f, c - 1.7, c + 1.7, 3.3, 3.65, .1, 2.6, '#2c3133'); for (const s of [-1.5, 1.5]) beam(k, f.at(c + s, 2.4, 3.65), f.at(c + s, .1, 5.4), .06, '#2c3133');
}

const APT = [[651.5, 37.5], [653.6, 23.4], [655, 23.6], [655.6, 19.8], [619.7, 19.9], [619.7, 17.6], [617.4, 17.5], [617.4, 11.7], [615.9, 11.7], [615.9, 2.7], [671.1, 1.6], [674.1, 4.7], [665.2, 56.4], [631.7, 52], [632.3, 47.2], [629.7, 47], [631.1, 34.9]];
const aptSides = sides(APT, west);
export const aptFront = aptSides.find(f => f.dir === 'n' && f.L > 40), aptOpen = bays(aptFront.L, 9, .9, 1.4);
function apartments(k) {
  const H = 25, red = '#96503e', conc = '#bdb4a5';
  for (const f of aptSides) {
    const big = f === aptFront || f.dir === 'e' && f.L > 40, n = f === aptFront ? 9 : 8, B = f.L / n;
    if (k.lod > 1 || !big) { k.wall(f.a, f.b, 0, H, { wall: red, finish: SURF.BRICK, glass: '#465a66', bay: 3.6, floor: 2.95, win: [.5, .55], recess: .25 }, 0, f.i); continue; }
    ground(k, f, f === aptFront ? aptOpen : bays(f.L, 8, .9, 1.4), { y1: 3.7, top: 4.6, colour: conc, finish: SURF.CONCRETE, foot: 0 }); if (f !== aptFront) k.wall(f.p(0, -.5), f.p(f.L, -.5), 0, 3.7, { wall: '#4a4e50', glass: '#4a6470', refl: .4, bay: 2, floor: 3.7, win: [.92, .82], recess: .06 });
    for (let i = 0; i < n; i++) {
      const a = B * i, balcony = i % 2 === 0, y0 = 4.6, y1 = 22.3, rows = 6, h = (y1 - y0) / rows;
      if (!balcony) { windows(k, f, { t0: a, t1: a + B, y0, y1, cols: 2, rows, wall: red, finish: SURF.BRICK, glass: '#465a66', win: [.62, .56], recess: .22, bars: [1, 0], sill: [.14, .08], trim: conc, seed: i }); continue; }
      k.wall(f.p(a + .5, -1.5), f.p(a + B - .5, -1.5), y0, y1, { wall: '#7d4434', glass: '#4d6673', refl: .4, bay: (B - 1) / 2, floor: h, win: [.86, .8], recess: .08 });
      for (const [p, q] of [[a, a + .5], [a + B - .5, a + B]]) slab(k, f, p, q, y0, y1, -1.5, 0, red, { finish: SURF.BRICK, top: false, bottom: false });
      for (let j = 0; j < rows; j++) { slab(k, f, a + .5, a + B - .5, y0 + j * h - .14, y0 + j * h + .06, -1.5, .45, conc, { finish: SURF.CONCRETE }); slab(k, f, a + .5, a + B - .5, y0 + j * h + .06, y0 + j * h + 1, .3, .45, conc, { finish: SURF.CONCRETE, rear: true }); }
    }
    for (let j = 0; j < 6; j++) slab(k, f, 0, f.L, 4.6 + j * 2.95 - .1, 4.6 + j * 2.95 + .08, 0, .06, conc, { left: false, right: false });
    slab(k, f, 0, f.L, 22.3, 22.9, -1.5, .1, conc, { left: false, right: false }); k.wall(f.p(0, -.7), f.p(f.L, -.7), 22.9, H, { wall: '#5d676c', glass: '#5b7f92', refl: .5, bay: 1.5, floor: 2.1, win: [.93, .9], recess: .04, metal: .4 }); slab(k, f, 0, f.L, H - .25, H, -1, -.3, conc, { left: false, right: false });
  }
  lid(k, APT, H, '#8d8f8f', { height: .3 }); units(k, APT.map(west), H, 8, axis.turn);
}
const garden = k => {
  if (k.lod > 1) return;
  const f = north(419, 477.5, -16.2); for (const [a, b] of [[2, 25], [37, 49]]) { slab(k, f, a, b, 0, .42, -1.3, 0, '#aaa499', { finish: SURF.GRANITE, rear: true, lo: .7 }); shrubBed(k, f, a + .2, b - .2, -.65, .42, 1, a, .9); }
  for (const t of [1, 26.2, 35.6, 50.4]) { slab(k, f, t - .5, t + .5, 0, 2.4, -1.1, -.1, LIME, { finish: SURF.LIMESTONE, rear: true, lo: .76 }); slab(k, f, t - .6, t + .6, 2.4, 2.6, -1.2, 0, LIME, { rear: true }); const p = f.p(t, -.6); k.dome(p[0], p[1], .3, 2.95, .3, '#fff1cf', { seg: 10, rings: 4 }); k.cyl(p[0], p[1], .09, .3, 2.6, 2.95, '#efe2bf', { seg: 10, cap: false }); }
};
const W = (...rings) => rings.map(r => r.map(west));
const ROOMS = [[[388.3, -47.3], [385.1, -47.4], [385.1, -17.8], [418.5, -17.8], [418.5, -42.2], [410.9, -41.9], [410.7, -26.6], [388.4, -26.6]], LU, SLAB, ANNEX, ...PODIUM, [[489, -91], [489, -26.6], [526.1, -26.6], [526.1, -91]]];
export const arlingtonSide = [
  hero('Stuart Street, Berkeley to Arlington, north', W(...ROOMS, SQ), 77, k => { liberty(k); ribbon(k); annex(k); james(k); park(k); garden(k); }),
  hero('Stuart Street, Berkeley to Church, south', W(P330, CURVE, LINK, VEG, N310, MOON, GB, APT), 102, k => { insurance(k); wedge(k); skybridge(k); gas(k); apartments(k); }),
];
