import { SURF, tidy, inset, circle } from './kit.js';
import { units, plant } from './westend-parts.js';
import { conifer } from './park-parts.js';
import { slab, quad, tone, awning } from './cambridge-parts.js';
import { axis, west, sides, north, south, bays, windows, band, cornice, piers, ground, barrel, opening, rail, blade, hero } from './stuart-masonry.js';

const LIME = '#d2c9b4', BRICK = '#8d4a39', CONCRETE = '#b7af9f';
const lid = (k, ring, y, wall, { height = .6, floor = '#8d8b86', finish = 0 } = {}) => k.roof(ring.map(west), y, { wall, floor, height, thick: .35, finish });
const box = (k, x, z, w, d, y0, y1, c, o = {}) => { const p = west([x, z]); k.box(p[0], p[1], w, d, y0, y1, c, { rot: axis.turn, ...o }); };

const DECO = [[10.6, -28.9], [10.6, -11.2], [83, -11.2], [83, -28.8]], DECO_BACK = [[10.5, -36.5], [10.6, -28.9], [83, -28.8], [82.9, -36.4]];
export const decoFront = north(10.6, 83, -11.2), decoBays = bays(decoFront.L, 11, 1.7, 2.2), decoWest = sides(DECO, west).find(f => f.dir === 'w'), decoEast = sides(DECO, west).find(f => f.dir === 'e'), decoEnds = bays(decoWest.L, 3, 1.7, 2.2);
function deco(k) {
  const H = 38.9, E = 36;
  for (const f of sides(DECO, west)) {
    const n = f.dir === 's' ? 11 : 3, B = f.L / n, glass = '#34424c';
    if (f.dir === 'n') { k.wall(f.a, f.b, 0, H, { wall: '#b9b09c', glass, bay: 3.3, floor: 3.5, win: [.45, .5], recess: .2 }, 0, 4); continue; }
    if (k.lod > 1) { k.wall(f.a, f.b, 0, 5.4, { wall: LIME, glass: '#4b6a6c', bay: B, floor: 5.4, win: [.76, .78], recess: .3 }); k.wall(f.a, f.b, 5.4, H, { wall: LIME, glass, bay: B / 2, floor: 3.4, win: [.52, .6], recess: .3 }, 0, 4); continue; }
    windows(k, f, { y0: 5.4, y1: 12.2, cols: n * 2, rows: 2, wall: '#5d6f7d', glass, win: [.74, .62], recess: .1, bars: [1, 1], back: .5, seed: 4 });
    windows(k, f, { y0: 12.2, y1: E, cols: n * 2, rows: 7, wall: '#c2b8a2', finish: SURF.LIMESTONE, glass, win: [.72, .62], recess: .14, bars: [1, 1], back: .5, seed: 5 });
    piers(k, f, n, 1.9, .14, 5.4, E, LIME, { back: .55, rib: .22, finish: SURF.LIMESTONE });
    for (let i = 0; i < n; i++) { slab(k, f, B * (i + .5) - .17, B * (i + .5) + .17, 5.4, E, -.5, -.16, LIME, { top: false, bottom: false }); for (const y of [8.1, 11.5]) slab(k, f, B * i + .95, B * (i + 1) - .95, y, y + .55, -.5, -.3, '#7d909d', { left: false, right: false }); }
    slab(k, f, -.14, f.L + .14, E, H - .5, -.55, .14, LIME, { finish: SURF.LIMESTONE, top: false, left: false, right: false });
    for (let i = 0; i < n; i++) slab(k, f, B * i + 1.3, B * (i + 1) - 1.3, E + .5, H - 1.1, .14, .2, '#bdb39d');
    band(k, f, H - .5, H, .38, LIME); band(k, f, 4.85, 5.4, .3, LIME); band(k, f, 12.1, 12.45, .05, LIME, { back: .5, t0: 0, t1: f.L });
    ground(k, f, n === 11 ? decoBays : decoEnds, { y1: 4.3, top: 4.85, colour: LIME, finish: SURF.LIMESTONE, foot: .9, footing: '#6d6a66' });
    for (const [a, b] of n === 11 ? decoBays : decoEnds) { slab(k, f, a - .05, b + .05, 3.55, 3.66, -.1, 1.15, '#9fc3c4', { metal: true }); slab(k, f, a, b, 3.66, 4.3, -.28, -.2, '#3e6f72', { top: false }); }
  }
  lid(k, DECO, H, LIME, { height: .5 });
  for (const f of sides(DECO_BACK, west)) if (f.dir !== 's') k.wall(f.a, f.b, 0, 11.7, { wall: '#b9b09c', glass: '#3b474f', bay: 3.4, floor: 3.9, win: [.5, .52], recess: .2 }, 0, 6);
  lid(k, DECO_BACK, 11.7, '#b9b09c'); units(k, DECO.map(west), H, 7, axis.turn); { const p = west([47, -20]); plant(k, p[0], p[1], 22, 7, H, H + 3.4, axis.turn, { wall: '#aaa79d', fans: 3 }); }
}

const DECKS = [[12.7, 16.9], [158.3, 70.4], [173.5, 75.9], [173.3, 129.8], [15.2, 72.9], [13.6, 72.4]], DRUMS = [[68.5, 26.6], [164.2, 61.4]], R = 10.1;
function garage(k) {
  const H = 28.7, n = 7, T = H / n;
  for (const f of sides(DECKS, west)) {
    if (f.L < 3) continue;
    if (k.lod > 1) { k.wall(f.a, f.b, 0, H, { wall: CONCRETE, glass: '#232322', refl: 0, bay: 9, floor: T, win: [.97, .56], recess: 1.4, bars: [0, 0] }); continue; }
    k.wall(f.p(0, -4), f.p(f.L, -4), T - .4, H, '#35332f'); k.wall(f.p(0, -.7), f.p(f.L, -.7), 0, T - .5, { wall: '#4b4843', glass: '#2c3a42', refl: .35, bay: 4.5, floor: T - .5, win: [.92, .8], recess: .1, bars: [2, 1] });
    for (let j = 1; j <= n; j++) {
      const y = j * T; slab(k, f, 0, f.L, y - .55, y + 1, -.4, 0, CONCRETE, { finish: SURF.CONCRETE, left: false, right: false, lo: .82 });
      quad(k, [f.at(0, -4, y - .55), f.at(f.L, -4, y - .55), f.at(f.L, -.4, y - .55), f.at(0, -.4, y - .55)], [tone(k, CONCRETE, .3), tone(k, CONCRETE, .3), tone(k, CONCRETE, .62), tone(k, CONCRETE, .62)], [0, -1, 0]);
    }
    const c = Math.max(1, Math.round(f.L / 9)); for (let i = 0; i <= c; i++) { const t = Math.min(f.L - .5, Math.max(.5, f.L * i / c)); slab(k, f, t - .35, t + .35, 0, H - .5, -1.3, -.42, '#9c9588', { finish: SURF.CONCRETE, top: false, bottom: false, lo: .7 }); }
    if (!k.lod) for (let j = 1; j < n; j++) for (let i = 0; i < f.L / 2.9 - 1; i++) { const q = Math.sin(i * 12.9 + j * 78.2 + f.i) * 43758.5, r = q - Math.floor(q); if (r < .45) continue; const t = 1.6 + i * 2.9; slab(k, f, t - .82, t + .82, j * T + 1, j * T + 1.38, -3, -1.2, ['#a9adb0', '#3c4248', '#7c2f2c', '#d9dad7', '#2f4a6b'][Math.floor(r * 50) % 5], { left: false, right: false }); }
    if (f.dir === 'n' || f.dir === 'w') for (let i = 0, t = 3; t < f.L - 4; i++, t += 9) slab(k, f, t, t + 2.6, .35, T - .9, -.68, -.5, ['#2f6fb0', '#e0a12f', '#4b8b5a', '#c4502f'][i % 4]);
  }
  k.cap(DECKS.map(west), H, '#9a968d');
  for (const d of DRUMS) {
    const [x, z] = west(d), m = k.lod ? 16 : 30, ring = (r, y) => circle(x, z, r, m).map(p => [p[0], y, p[1]]);
    k.cyl(x, z, R, R, 0, H + 1, CONCRETE, { seg: 44, cap: false });
    const A = ring(R, H + 1), B = ring(R - .35, H + 1), D = ring(R - .35, H), E = ring(3.8, H), F = ring(3.8, H - 9);
    for (let i = 0; i < m; i++) { const j = (i + 1) % m, v = [x - A[i][0], 0, z - A[i][2]]; quad(k, [A[i], A[j], B[j], B[i]], [tone(k, '#c5beb0')], [0, 1, 0]); quad(k, [B[i], B[j], D[j], D[i]], [tone(k, CONCRETE, .8)], v); quad(k, [D[i], D[j], E[j], E[i]], [tone(k, '#87847c')], [0, 1, 0]); quad(k, [E[i], E[j], F[j], F[i]], [tone(k, '#6c6a64', .8), tone(k, '#6c6a64', .8), tone(k, '#2b2a28'), tone(k, '#2b2a28')], v); }
    k.poly(F, '#1f1e1d', 0, [0, 1, 0]);
    if (k.lod < 2) for (const y of [7, 14, 21]) k.cyl(x, z, R + .05, R + .05, y, y + .12, '#8f897c', { seg: 44, cap: false });
  }
  if (k.lod > 1) return;
  const f = south(16, 57, 10.2); slab(k, f, 0, f.L, 0, 2.5, -.35, 0, CONCRETE, { finish: SURF.CONCRETE, rear: true, lo: .78 }); slab(k, f, -.05, f.L + .05, 2.5, 2.62, -.42, .07, '#c8c1b3', { rear: true }); rail(k, f, 0, f.L, -.17, 2.62, .85, { colour: '#3f7a5b' });
}
export const garageFace = sides(DECKS, west).find(f => f.dir === 'n'), garageBlades = [[garageFace, garageFace.L - 3.2], [garageFace, garageFace.L - 14]];

const TOWER = [[99, 8.7], [126.8, 7.4], [128.7, 27.1], [126.8, 46.9], [98.6, 47.3], [97.6, 28]];
export const rafflesFront = sides(TOWER, west).find(f => f.dir === 'n');
function raffles(k) {
  const H = 136, skin = { wall: '#8fa6b3', glass: '#3f6d8f', refl: .62, bay: 1.5, floor: 3.62, win: [.94, .86], recess: .05, bars: [0, 0], metal: .4 }, slot = { wall: '#c3cdd1', glass: '#1d262c', refl: .12, bay: 2.5, floor: 3.62, win: [.94, .66], recess: 1.1, bars: [0, 0], metal: .2 }, frameC = '#8d8c88';
  const tier = d => tidy([[99, 8.7], [112.6, 8 - d], [126.8, 7.4], [128.7 + d * .6, 27.1], [126.8, 46.9], [112.4, 47.1 + d], [98.6, 47.3], [97.6 - d * .6, 28]]);
  for (const f of sides(TOWER, west)) {
    if (k.lod > 1 || f.dir === 's') { k.wall(f.a, f.b, 0, 14.5, { wall: frameC, glass: '#4a6b7c', refl: .5, bay: 3.9, floor: 4.8, win: [.84, .82], recess: .4 }, 0, f.i); continue; }
    const n = Math.round(f.L / 4); k.wall(f.p(0, -.7), f.p(f.L, -.7), f.dir === 'n' ? 4.7 : 0, 14.5, { wall: '#4f5357', glass: '#4a6b7c', refl: .5, bay: f.L / n / 2, floor: 4.85, win: [.94, .9], recess: .08, metal: .5 }, 0, f.i);
    piers(k, f, n, .7, .1, 0, 14.5, frameC, { back: .75, finish: SURF.GRANITE, foot: .4 }); for (const y of [4.7, 9.4, 14]) slab(k, f, 0, f.L, y, y + .6, -.75, .1, frameC, { finish: SURF.GRANITE, left: false, right: false });
  }
  k.cap(TOWER.map(west), 14.5, '#77766f');
  const cut = k.lod > 1 ? [[14.5, H, .4]] : [[14.5, 54, 1.3], [54, 97, -.5], [97, H, 1.5]];
  for (const [y0, y1, d] of cut) {
    const r = tier(d); k.cap(r.map(west), y0, '#6e7b82', 0, true); k.cap(r.map(west), y1, '#9aa0a2');
    for (const f of sides(r, west)) { k.wall(f.a, f.b, y0, y1, skin, 0, f.i + 2); if (k.lod < 2 && f.L > 9) { const c = f.L * (f.i % 2 ? .3 : .72); k.wall(f.p(c - 1.3, .05), f.p(c + 1.3, .05), y0, y1, slot, 0, f.i); for (const s of [-1.3, 1.3]) slab(k, f, c + s - .09, c + s + .09, y0, y1, 0, .22, '#d6dde0', { top: false, bottom: false }); } }
  }
  box(k, 113, 27, 15, 20, H, H + 5, '#7f8d95'); units(k, TOWER.map(west), H, 5, axis.turn);
  if (k.lod > 1) return;
  const f = rafflesFront, m = f.L / 2; slab(k, f, m - 4.2, m + 4.2, 4.15, 4.35, -.2, 3.1, '#a9c6d0', { metal: true }); for (const t of [m - 4, m, m + 4]) slab(k, f, t - .06, t + .06, 4.35, 4.62, -.2, 3, '#4c5154', { metal: true });
  for (const t of [m - 6.6, m + 6.6, m + 9.6]) { const c = ['#f0efe9', '#b42c33', '#274b85'][Math.round(t) % 3]; slab(k, f, t - .03, t + .03, 6.6, 6.7, 0, 1.9, '#c7cacb'); slab(k, f, t - .02, t + .02, 5, 6.6, .6, 1.85, c); }
}

const CLUB = [[126.8, 7.4], [146.6, 5.8], [146.4, 47], [126.8, 46.9]];
export const clubFront = sides(CLUB, west).find(f => f.dir === 'n');
function club(k) {
  const brick = '#77503f', stone = '#d5cbb6';
  for (const f of sides(CLUB, west)) {
    if (f.dir !== 'n') { k.wall(f.a, f.b, 0, 12.4, { wall: brick, finish: SURF.BRICK, glass: '#3c474e', bay: 4, floor: 4, win: [.3, .5], recess: .2, bars: [1, 2] }, 0, f.i); continue; }
    if (k.lod > 1) { k.wall(f.a, f.b, 0, 4.6, { wall: stone, bay: 4, floor: 4.6, win: [.4, .6] }); k.wall(f.a, f.b, 4.6, 12.4, { wall: brick, finish: SURF.BRICK, bay: 4, floor: 3.9, win: [.36, .6] }); continue; }
    const B = f.L / 5; windows(k, f, { y0: 0, y1: 4.3, cols: 5, rows: 1, wall: stone, finish: SURF.LIMESTONE, win: [.42, .6], recess: .35, bars: [1, 2], sill: [.2, .18], lintel: [.3, .12], trim: '#c6bba4' });
    windows(k, f, { y0: 4.9, y1: 11.7, cols: 5, rows: 2, wall: brick, finish: SURF.FLEMISH, win: [.36, .62], recess: .3, bars: [1, 2], sill: [.2, .2], lintel: [.34, .14], jamb: [.24, .08], trim: stone });
    band(k, f, 4.3, 4.9, .16, stone); cornice(k, f, 12.6, .95, .5, stone);
    for (let i = 0; i < 5; i++) if (i !== 1) { const c = B * (i + .5); slab(k, f, c - .95, c + .95, .1, .8, 0, .14, '#c9bfa9'); for (let j = -2; j <= 2; j++) slab(k, f, c + j * .36 - .08, c + j * .36 + .08, .16, .7, .14, .22, stone); }
    const c = B * 2.5; quad(k, [f.at(c - 1.25, .22, 8.15), f.at(c + 1.25, .22, 8.15), f.at(c, .22, 8.85)], [tone(k, stone)], [f.n[0], 0, f.n[1]]); slab(k, f, c - 1.3, c + 1.3, 8, 8.16, 0, .26, stone);
    barrel(k, f, B * 1.5 - 1.25, B * 1.5 + 1.25, 2.85, { out: 2.6, rise: .85, colour: '#274f8d', legs: true });
    slab(k, f, B * 1.5 - 1, B * 1.5 + 1, 0, 2.9, -.3, .1, stone); slab(k, f, B * 1.5 - .7, B * 1.5 + .7, .05, 2.55, .1, .14, '#2c2420'); slab(k, f, B * 1.5 - .5, B * 1.5 + .5, 1, 2.3, .14, .16, '#4a5a60');
    for (const t of [B * 1.5 - 1.7, B * 1.5 + 1.7]) slab(k, f, t - .12, t + .12, 2.3, 2.8, .1, .36, '#ffe3a8');
  }
  k.cap(CLUB.map(west), 12.4, '#77756f'); const up = [[128.6, 10], [145, 8.6], [144.8, 45], [128.6, 45]].map(west);
  k.prism(up, 12.4, 15.6, { wall: '#3b3e41', glass: '#58707c', refl: .5, bay: 2.1, floor: 3.2, win: [.8, .7], recess: .1, metal: .5 }, { floor: '#6b6b69', wall: '#3b3e41', height: .3 });
}

const VIGA = [[146.6, 5.8], [174.1, 2.6], [174.2, 46.9], [146.5, 48.3]];
const vigaSides = sides(VIGA, west);
export const vigaFront = vigaSides.find(f => f.dir === 'n'), vigaEast = vigaSides.find(f => f.dir === 'e'), vigaOpen = bays(vigaFront.L, 7, 1.5, 2).filter((_, i) => i !== 3), vigaEastOpen = bays(vigaEast.L, 11, 1.6, 2);
function viga(k) {
  const E = 45.3, H = 47.5, stone = '#d8cfbd', pane = { finish: SURF.BRICK, wall: BRICK, glass: '#465660', refl: .3 };
  for (const f of vigaSides) {
    const front = f === vigaFront || f === vigaEast, n = f === vigaFront ? 7 : 11, B = f.L / n;
    if (!front) { k.wall(f.a, f.b, 0, H, { ...pane, bay: 3.9, floor: 3.64, win: [.34, .5], recess: .2, bars: [1, 2] }, 0, f.i); continue; }
    if (k.lod > 1) { k.wall(f.a, f.b, 0, 5.6, { wall: '#a89f91', bay: B, floor: 5.6, win: [.6, .72] }); k.wall(f.a, f.b, 5.6, H, { ...pane, bay: B / 2, floor: 3.6, win: [.5, .56], bars: [1, 2] }, 0, 7); continue; }
    windows(k, f, { ...pane, y0: 5.9, y1: E, cols: n * 2, rows: 11, win: [.5, .58], recess: .24, bars: [1, 2], sill: [.16, .12], lintel: [.26, .03], trim: stone, seed: 7 });
    ground(k, f, f === vigaFront ? vigaOpen : vigaEastOpen, { y1: 4.5, top: 5.1, colour: BRICK, finish: SURF.BRICK, foot: 1.15, footing: '#8f8a83' });
    for (const [a, b] of f === vigaFront ? vigaOpen : vigaEastOpen) slab(k, f, a - .25, b + .25, 4.5, 4.95, 0, .14, stone);
    band(k, f, 5.1, 5.9, .2, stone); band(k, f, 5.9 + 3.58 * 3 - .25, 5.9 + 3.58 * 3 + .2, .16, stone); band(k, f, E - 3.7, E - 3.45, .12, stone); cornice(k, f, H, 2.1, .95, stone);
    if (f !== vigaFront) continue;
    const m = f.L / 2; slab(k, f, m - 1.95, m + 1.95, 0, 5.1, -.4, .12, stone, { finish: SURF.LIMESTONE }); opening(k, f, m, .05, 2.1, 4.1, { proud: .16, trim: '#e2dac9', glass: '#2d3437' });
    slab(k, f, m - 2, m + 2, 5.9, 6.1, 0, .95, '#3a3d3e'); rail(k, f, m - 2, m + 2, .9, 6.1, .9);
  }
  lid(k, VIGA, H, '#b9b09f', { height: .5 }); units(k, VIGA.map(west), H, 6, axis.turn); box(k, 160, 30, 9, 8, H, H + 4.2, '#8f5a49', { finish: SURF.BRICK });
}

const CORNER = [[197.6, 1.6], [216.1, 1.5], [216.2, 23.1], [196.9, 22.8]], HALL = [[216.1, 1.5], [235.2, 1.7], [235.1, 22.7], [216.2, 23.1]], DOVER = [[235.2, 1.7], [253.3, 2.3], [253.7, 45.4], [235.2, 45]], BACK = [[196.9, 22.8], [216.2, 23.1], [216.5, 45.1], [197, 45.3]], HIGH = [[216.2, 23.1], [235.1, 22.7], [235.2, 45], [216.5, 45.1]];
export const banksFront = south(197.6, 216.1, 1.55), banksWest = sides(CORNER, west).find(f => f.dir === 'w'), hallFront = south(216.1, 235.2, 1.6), doverFront = sides(DOVER, west).find(f => f.dir === 'n'), doverOpen = bays(doverFront.L, 3, .9, 1.2);
function clarendon(k) {
  const stone = '#d6cdb9', bronze = '#4f4238', red = '#97513f', white = { glass: '#50626e', refl: .4, bars: [1, 1] }, far = k.lod > 1;
  for (const f of sides(CORNER, west)) {
    const street = f.dir === 'n' || f.dir === 'w', n = 4;
    if (far) k.wall(f.a, f.b, 0, 22.4, { wall: stone, ...white, bay: 4.6, floor: 3.7, win: [.7, .6] });
    else if (street) {
      windows(k, f, { y0: 9, y1: 19.2, cols: n, rows: 3, wall: stone, finish: SURF.LIMESTONE, ...white, win: [.66, .66], recess: .34, bars: [2, 0], sill: [.18, .12], trim: '#c5bba5' });
      slab(k, f, 0, f.L, 7.6, 8.9, -.6, .12, bronze, { metal: true, left: false, right: false }); band(k, f, 8.9, 9.2, .22, stone); band(k, f, 19.2, 19.7, .25, stone);
      for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .3, Math.max(.3, f.L * i / n)); slab(k, f, t - .3, t + .3, 0, 7.6, -.6, .1, bronze, { metal: true, top: false }); }
      k.wall(f.p(0, -.3), f.p(f.L, -.3), 19.7, 22.4, { wall: '#5d6468', glass: '#4a7088', refl: .55, bay: 1.5, floor: 2.7, win: [.94, .94], recess: .05 });
    } else k.wall(f.a, f.b, 0, 22.4, { wall: stone, ...white, bay: 4.6, floor: 3.7, win: [.6, .6] });
    k.wall(f.a, f.b, 22.4, 55.9, { wall: red, finish: SURF.BRICK, ...white, bay: 3.1, floor: 3.35, win: [.58, .62], recess: .22 }, 0, f.i);
    if (!far) { for (let j = 1; j < 10; j++) slab(k, f, 0, f.L, 22.4 + j * 3.35 - .12, 22.4 + j * 3.35 + .12, 0, .06, '#c9bfae', { left: false, right: false }); const c = f.dir === 'n' ? f.L - 2.6 : 2.6; if (street) k.wall(f.p(c - 2.5, .1), f.p(c + 2.5, .1), 22.4, 55.9, { wall: '#dfe3e2', glass: '#4f7f9c', refl: .55, bay: 1.67, floor: 3.35, win: [.93, .9], recess: .04 }); }
  }
  lid(k, CORNER, 55.9, '#c9bfae');
  for (const [r, h] of [[BACK, 96.7], [HIGH, 113.7]]) { for (const f of sides(r, west)) { k.wall(f.a, f.b, 0, h, { wall: red, finish: SURF.BRICK, ...white, bay: 3.2, floor: 3.35, win: [.58, .62], recess: .22 }, 0, f.i + 3); const c = f.L * (f.i % 2 ? .28 : .7); k.wall(f.p(c - 3, .08), f.p(c + 3, .08), 8, h + 2.2, { wall: '#dfe3e2', glass: '#4f7f9c', refl: .55, bay: 1.5, floor: 3.35, win: [.94, .9], recess: .04 }); } lid(k, r, h, '#c9bfae', { height: 1.6 }); units(k, r.map(west), h, 3, axis.turn); }
  for (const f of sides(HALL, west)) if (f.dir === 'n') {
    if (far) { k.wall(f.a, f.b, 0, 5.4, stone); continue; }
    ground(k, f, [[2, f.L - 2]], { y1: 3.7, top: 5.4, colour: stone, finish: SURF.LIMESTONE }); slab(k, f, 3, f.L - 3, 3.55, 3.85, -.2, 2.3, '#3d4244', { metal: true }); band(k, f, 5.4, 5.65, .16, stone);
  }
  k.cap(HALL.map(west), 5.4, '#6f7d55', SURF.GRASS);
  for (const f of sides(DOVER, west)) {
    const front = f.dir === 'n', n = front ? 3 : 8;
    if (far || !front) { k.wall(f.a, f.b, 0, 18.5, { wall: stone, ...white, bay: f.L / n, floor: 3.7, win: [.6, .58] }, 0, f.i); if (!far) cornice(k, f, 18.7, .8, .4, stone, { dentil: 1.4 }); continue; }
    windows(k, f, { y0: 5.5, y1: 17.9, cols: 3, rows: 4, wall: stone, finish: SURF.LIMESTONE, ...white, win: [.68, .64], recess: .34, bars: [2, 0], sill: [.18, .14], lintel: [.2, .06], trim: '#c5bba5' });
    ground(k, f, doverOpen, { y1: 4.2, top: 5.5, colour: bronze, foot: .4 }); band(k, f, 5.2, 5.5, .2, stone); cornice(k, f, 18.7, .9, .5, stone);
  }
  lid(k, DOVER, 18.5, stone); units(k, DOVER.map(west), 18.5, 4, axis.turn);
}

const P380 = [[281.7, 2.35], [309.8, 2.35], [309.9, 47.3], [281.4, 46.9]];
export const front380 = south(281.7, 309.8, 2.35), open380 = bays(front380.L, 6, 1.1, 1.6).slice(0, 5);
function buff(k) {
  const stone = '#cdbb9a', H = 32.1;
  for (const f of sides(P380, west)) {
    const front = f.dir === 'n', n = front ? 6 : 9, B = f.L / n;
    if (k.lod > 1 || f.dir === 's') { k.wall(f.a, f.b, 0, H, { wall: stone, glass: '#3a464d', bay: B, floor: 3.6, win: [.6, .6] }, 0, f.i); continue; }
    windows(k, f, { y0: 9.4, y1: 30, cols: n * 2, rows: 6, wall: stone, finish: SURF.LIMESTONE, glass: '#3a4852', win: [.56, .62], recess: .3, bars: [0, 1], sill: [.16, .14], trim: '#bda986' });
    piers(k, f, n, .8, .16, 9.4, 30, stone, { finish: SURF.LIMESTONE, cap: .6 });
    if (front) { k.wall(f.p(0, -.55), f.p(f.L, -.55), 4.6, 8.3, { wall: '#3a3f42', glass: '#45606e', refl: .45, bay: B / 3, floor: 3.7, win: [.92, .9], recess: .06, metal: .4 }); for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .8, Math.max(.8, f.L * i / n)); slab(k, f, t - (i && i < n ? .55 : .8), t + (i && i < n ? .55 : .8), 4.5, 8.3, -.6, .08, stone, { finish: SURF.RUSTIC, top: false, bottom: false }); } ground(k, f, [...open380, [f.L * 5 / 6 + .6, f.L - 1.6]], { y1: 4.1, top: 4.7, colour: stone, finish: SURF.RUSTIC, foot: .8 }); }
    else windows(k, f, { y0: 0, y1: 8.3, cols: n, rows: 2, wall: stone, finish: SURF.RUSTIC, glass: '#3a4852', win: [.6, .6], recess: .35, bars: [2, 1] });
    slab(k, f, 0, f.L, 8.3, 9.4, -.6, .1, stone, { left: false, right: false }); band(k, f, 9, 9.4, .4, stone); cornice(k, f, H, 1.9, .9, stone);
    if (front) { const t = f.L * 11 / 12 - .5; barrel(k, f, t - 1.35, t + 1.35, 2.9, { out: 2.4, rise: 1, colour: '#2d5c41', legs: true }); k.wall(f.p(t - 1.9, -.4), f.p(t + 1.9, -.4), 0, 4.1, { wall: '#3a3f42', glass: '#31393c', bay: 1.25, floor: 4.1, win: [.8, .86], recess: .05 }); for (const s of [-1.9, 1.9]) slab(k, f, t + s - .12, t + s + .12, 2.4, 2.95, .1, .36, '#ffe3a8'); }
  }
  lid(k, P380, H, stone, { height: .5 }); units(k, P380.map(west), H, 5, axis.turn); box(k, 296, 26, 10, 9, H, H + 4, '#b5a586');
}

const AKA = [[323.4, 1.75], [353.8, 1.9], [353.8, 43.2], [343.9, 43.1], [343.9, 46.7], [323.2, 46.6], [323.2, 31.5], [335.1, 31.6], [335.1, 23.8], [323.4, 23.7]];
export const akaFront = south(323.4, 353.8, 1.82), akaOpen = bays(akaFront.L, 5, 2, 2.6);
function aka(k) {
  const stone = '#d5ccb9', H = 32.1;
  for (const f of sides(AKA, west)) {
    const front = f.dir === 'n' && f.L > 20, east = f.dir === 'e' && f.L > 20, n = Math.max(1, Math.round(f.L / 5.9)), B = f.L / n;
    if (k.lod > 1 || !(front || east)) { k.wall(f.a, f.b, 0, H, { wall: '#c4b9a3', glass: '#3d4a52', bay: 3.2, floor: 3.55, win: [.4, .55], recess: .22 }, 0, f.i); continue; }
    windows(k, f, { y0: 11.9, y1: 29.6, cols: n * 2, rows: 5, wall: stone, finish: SURF.LIMESTONE, win: [.42, .62], recess: .3, bars: [1, 1], sill: [.18, .16], lintel: [.3, .1], jamb: [.16, .06], trim: '#e2dac9' });
    k.wall(f.a, f.b, 5.2, 11.2, { wall: stone, finish: SURF.LIMESTONE, blank: true }); for (let i = 0; i < n; i++) { opening(k, f, B * (i + .5), 5.9, 3, 4.5, { trim: '#e2dac9', proud: .03 }); if (!k.lod && i < n - 1) { slab(k, f, B * (i + 1) - .42, B * (i + 1) + .42, 9, 9.84, 0, .16, '#e2dac9'); slab(k, f, B * (i + 1) - .26, B * (i + 1) + .26, 9.16, 9.68, .16, .24, '#b9ae97'); } }
    ground(k, f, front ? akaOpen : bays(f.L, n, 2, 2.6), { y1: 3.9, top: 5.2, colour: stone, finish: SURF.RUSTIC, foot: .9, footing: '#9c968b' });
    if (!front) k.wall(f.p(0, -.5), f.p(f.L, -.5), 0, 3.9, { wall: '#3c4144', glass: '#4a6470', refl: .4, bay: 1.9, floor: 3.9, win: [.92, .8], recess: .06 });
    band(k, f, 4.9, 5.4, .22, stone); band(k, f, 11.2, 11.9, .3, stone); cornice(k, f, H, 2.5, 1.3, stone);
    for (const t of [B * .5, f.L - B * .5]) { slab(k, f, t - 2.1, t + 2.1, 15.1, 15.4, 0, 1.15, stone); for (const s of [-1.5, 1.5]) slab(k, f, t + s - .18, t + s + .18, 14.3, 15.1, 0, .8, stone); slab(k, f, t - 2.1, t + 2.1, 16.15, 16.3, .95, 1.15, stone, { rear: true }); for (let i = 0; i < 9; i++) slab(k, f, t - 2 + i * .5 - .09, t - 2 + i * .5 + .09, 15.4, 16.15, .98, 1.12, stone, { top: false, bottom: false, rear: true }); }
  }
  lid(k, AKA, H, stone, { height: .5 }); units(k, AKA.map(west), H, 4, axis.turn);
  if (k.lod > 1) return;
  const f = akaFront, m = f.L / 2; slab(k, f, m - 2.1, m + 2.1, 3.15, 3.75, 0, 2.7, '#1d1f20'); for (const t of [m - 2, m + 2]) slab(k, f, t - .05, t + .05, 0, 3.15, 2.5, 2.6, '#8d7a4a', { metal: true, rear: true });
}
const far = k => Object.create(k, { lod: { value: 1 } });
const gardens = k => {
  if (k.lod > 1) return;
  for (const [a, b] of [[254.2, 281], [310.4, 322.8]]) {
    const f = south(a, b, 3), n = Math.max(2, Math.round(f.L / 6.7));
    for (let i = 0; i <= n; i++) { const t = .35 + (f.L - .7) * i / n; slab(k, f, t - .35, t + .35, 0, 2.3, -.35, .35, BRICK, { finish: SURF.BRICK, rear: true }); slab(k, f, t - .42, t + .42, 2.3, 2.45, -.42, .42, LIME, { rear: true }); }
    rail(k, f, .7, f.L - .7, 0, .1, 1.9); slab(k, f, .7, f.L - .7, .15, 1.7, -.14, -.1, '#3d5a41', { rear: true });
    for (let i = 0; i < f.L / 2.3; i++) { const p = f.p(1.4 + i * 2.3, -2 - (i % 3) * 1.1), h = 4.4 + (i * 7 % 5) * .7; conifer(far(k), p[0], p[1], h, { r: h * .27, seed: i }); } }
};
const W = (...rings) => rings.map(r => r.map(west));
export const hancockSide = [
  hero('Stuart Street, Dartmouth to Clarendon', W(DECO, DECO_BACK, [[134.2, 61.4], [68.2, 37.3], [68.6, 36.5], [76.2, 33.3], [78.8, 26], [75.9, 19.3], [66.5, 16.5], [59.9, 21.4], [58.8, 28.5], [63.1, 34.8], [63, 35.3], [12.7, 16.9], [13.9, 66.4], [13.6, 72.4], [15.2, 72.9], [83.2, 97.8], [109.4, 106.4], [173.3, 129.8], [173.5, 75.9], [167.4, 73.8], [167.2, 71.1], [169, 70.3], [174.2, 62.1], [170.9, 54], [163.1, 51.4], [156.2, 55.1], [154, 61.9], [158.4, 69.8], [158.3, 70.4]], TOWER, CLUB, VIGA), 136, k => { deco(k); garage(k); raffles(k); club(k); viga(k); }),
  hero('Stuart Street, Clarendon to Berkeley', W(CORNER, HALL, DOVER, BACK, HIGH, P380, AKA), 114, k => { clarendon(k); buff(k); aka(k); gardens(k); }),
  hero('Stuart Street cleared plots', [[115, 48.6], [637.5, 24]].map(([x, z]) => [[x, z], [x + 2.6, z], [x + 2.6, z + 2.6], [x, z + 2.6]].map(west)), 1, () => {}, { open: true }),
];
