import { SURF, beam } from './kit.js';
import { units, plant } from './westend-parts.js';
import { slab, quad, tone, awning } from './cambridge-parts.js';
import { sides, bays, windows, band, cornice, piers, ground, opening, column, hero } from './stuart-masonry.js';

const STONE = '#d3c9b5', BRICK = '#8c4636';
const lid = (k, ring, y, wall, { height = .6, floor = '#7f7d78' } = {}) => k.roof(ring, y, { wall, floor, height, thick: .35 });
const face = (ring, dir) => sides(ring).filter(f => f.dir === dir).sort((a, b) => b.L - a.L)[0];

const LOUNGE = [[66.8, 457.9], [55.2, 456.1], [54.2, 462.9], [65.7, 464.7]], GABLE = [[72.8, 458.8], [66.8, 457.9], [65.7, 464.7], [71.9, 465.6]], FLOWER = [[75.6, 466.1], [76.5, 459.3], [72.8, 458.8], [71.9, 465.6]], REAR = [[72.8, 458.8], [73.9, 452.2], [56.3, 449.5], [55.2, 456.1]];
export const loungeFront = face(LOUNGE, 's'), loungeWest = face(LOUNGE, 'w'), gableFront = face(GABLE, 's'), flowerFront = face(FLOWER, 's');
export const loungeOpen = [[.8, 4.6], [5.4, 9.2]], gableOpen = [[.5, 5.7]], flowerOpen = [[.3, 3.4]];
function corner(k) {
  const white = '#e4e0d6', veneer = '#a89172';
  for (const f of sides(LOUNGE)) {
    if (k.lod > 1 || f.dir === 'n' || f.dir === 'e') { k.wall(f.a, f.b, 0, 8.5, { wall: white, bay: 3, floor: 4.2, win: [.34, .5], recess: .2 }, 0, f.i); continue; }
    const n = f.dir === 's' ? 4 : 2; windows(k, f, { y0: 4.5, y1: 8, cols: n, rows: 1, wall: white, finish: SURF.PAINT, win: [.36, .56], recess: .2, bars: [1, 1], sill: [.14, .12], lintel: [.18, .08], trim: '#c9c3b5' });
    ground(k, f, f.dir === 's' ? loungeOpen : [], { y1: 3.2, top: 4.5, colour: veneer, finish: SURF.ASHLAR, foot: 0 }); slab(k, f, 0, f.L, 3.3, 4.3, .06, .2, '#2a2523'); cornice(k, f, 8.5, .6, .35, white, { dentil: 1 });
  }
  lid(k, LOUNGE, 8.5, white, { height: .3 });
  for (const f of sides(GABLE)) {
    k.wall(f.a, f.b, k.lod < 2 && f.dir === 's' ? 4 : 0, 7.6, { wall: '#c8b48c', finish: SURF.CLAPBOARD, blank: true });
    if (f.dir !== 's') continue;
    quad(k, [f.at(0, 0, 7.6), f.at(f.L, 0, 7.6), f.at(f.L / 2, 0, 10.4)], [tone(k, '#c8b48c')], [f.n[0], 0, f.n[1]], SURF.CLAPBOARD);
    for (const s of [0, 1]) { const A = s ? f.L + .25 : -.25, N = [f.u[0] * (s ? 2.8 : -2.8), 3, f.u[1] * (s ? 2.8 : -2.8)]; for (const d of [0, .12]) quad(k, [f.at(A, .3, 7.5 - d), f.at(f.L / 2, .3, 10.55 - d), f.at(f.L / 2, -6.9, 10.55 - d), f.at(A, -6.9, 7.5 - d)], [tone(k, '#4b4a4a', d ? .4 : 1)], d ? N.map(v => -v) : N, SURF.SLATE); }
    if (k.lod > 1) continue;
    for (const t of [1.5, 4.55]) windows(k, f, { t0: t - .8, t1: t + .8, y0: 4.6, y1: 7.2, cols: 1, rows: 1, wall: '#c8b48c', back: -.06, win: [.56, .7], bars: [1, 1], sill: [.12, .12], lintel: [.16, .1], jamb: [.12, .06], trim: '#f0ead9' });
    windows(k, f, { t0: f.L / 2 - .7, t1: f.L / 2 + .7, y0: 7.7, y1: 9.3, cols: 1, rows: 1, wall: '#c8b48c', back: -.06, win: [.5, .7], bars: [1, 1] }); ground(k, f, gableOpen, { y1: 3, top: 4, colour: '#2f9a95', foot: .35, footing: '#237672' }); band(k, f, 3.9, 4.1, .2, '#f0ead9');
  }
  for (const f of sides(FLOWER)) k.wall(f.a, f.b, k.lod < 2 && f.dir === 's' ? 3.9 : 0, 5, { wall: '#3a8f8a', blank: true }); k.cap(FLOWER, 5, '#6f6c66'); if (k.lod < 2) ground(k, flowerFront, flowerOpen, { y1: 2.9, top: 3.9, colour: '#2f9a95', foot: .35, footing: '#237672' });
  for (const f of sides(REAR)) k.wall(f.a, f.b, 0, 14, { wall: '#95523f', finish: SURF.BRICK, glass: '#434c50', bay: 4, floor: 3.5, win: [.28, .42], recess: .2, blank: f.dir === 's' }, 0, f.i); lid(k, REAR, 14, '#95523f');
}

const MONTIEN = [[93, 450.4], [80.5, 448.7], [78.2, 465.7], [90.7, 467.4]], BROWN = [[90.7, 467.4], [105.3, 469.2], [107.8, 452.6], [93, 450.4]];
export const montienFront = face(MONTIEN, 's'), brownFront = face(BROWN, 's'), montienOpen = [[.6, 3.9], [4.6, 7.9], [8.7, 12]], brownOpen = [[.7, 4.7], [5.4, 9.3], [10, 14]];
function pair(k) {
  for (const [r, c, n, H] of [[MONTIEN, '#8f4636', 6, 12], [BROWN, '#6f4d3f', 3, 12]]) {
    for (const f of sides(r)) {
      if (f.dir !== 's' || k.lod > 1) { k.wall(f.a, f.b, 0, H, { wall: c, finish: SURF.BRICK, bay: 3.2, floor: 4, win: [.34, .5], recess: .2, glass: '#3e484d' }, 0, f.i); continue; }
      const tall = n === 3; windows(k, f, { y0: 4.5, y1: 11, cols: n, rows: 2, wall: c, finish: SURF.BRICK, glass: '#3f4f58', win: tall ? [.76, .66] : [.5, .62], recess: .28, bars: tall ? [2, 1] : [0, 1], sill: [.18, .14], lintel: [.3, .07], trim: tall ? '#b7a78f' : STONE });
      ground(k, f, tall ? brownOpen : montienOpen, { y1: 3.2, top: 4.2, colour: tall ? '#2b2826' : '#7a2e28', foot: .4, footing: '#3c3632' }); band(k, f, 4.2, 4.5, .16, STONE); cornice(k, f, H, 1, .5, tall ? '#8b7a67' : STONE, { dentil: .7 });
      if (!tall) { for (const [a, b] of montienOpen) awning(k, f, a - .1, b + .1, 3.55, { out: 1.2, drop: .7, colour: '#a82a26', base: .08 }); if (!k.lod) for (let i = 0; i < 4; i++) { const t = 1.6 + i * 3.1; beam(k, f.at(t, .1, 5), f.at(t, .9, 5.1), .05, '#26282a'); beam(k, f.at(t, .9, 5.1), f.at(t, 1, 4.8), .05, '#26282a'); slab(k, f, t - .16, t + .16, 4.62, 4.8, .86, 1.16, '#26282a'); } }
      else awning(k, f, .5, f.L - .5, 3.5, { out: 1.3, drop: .6, colour: '#1f2022', base: .08, valance: .3 });
    }
    lid(k, r, H, c, { height: .8 });
  }
  const f = brownFront; if (k.lod < 2) { slab(k, f, 2.6, 12.2, 14.6, 18.8, -5.2, -4.8, '#383c3e', { rear: true }); for (const t of [3.4, 7.4, 11.4]) { slab(k, f, t - .1, t + .1, 12, 14.6, -5.1, -4.9, '#383c3e', { rear: true }); beam(k, f.at(t, -7.6, 12), f.at(t, -5.1, 17), .14, '#383c3e'); } }
}
export const roofBoard = brownFront;

const TOWER = [[111.7, 428.7], [105.3, 469.2], [121.2, 471.3], [127.7, 431.2]], EAST = [[100.7, 423.3], [96.7, 447.6], [108.3, 449.5], [111.7, 428.7], [114.7, 429.2], [115.3, 425.7]], LOW = [[98.7, 418], [95.2, 438.5], [84.1, 436.6], [82.7, 445.1], [96.7, 447.6], [100.7, 423.3], [112.6, 425.2], [113.4, 420.5]], STEP = [[96.7, 447.6], [96.1, 450.8], [107.8, 452.6], [108.3, 449.5]];
export const lukaFront = face(TOWER, 's');
function luka(k) {
  const grey = '#a3a8a9', glass = { wall: '#9bb0ad', glass: '#3f7d84', refl: .6, bay: 1.35, floor: 3.05, win: [.95, .88], recess: .04, bars: [0, 0], metal: .5 };
  for (const f of sides(TOWER)) {
    const s = f.dir === 's'; k.wall(f.p(0, 0), f.p(f.L, 0), s && k.lod < 2 ? 19 : 0, 103, glass, 0, f.i); if (k.lod > 1) continue;
    for (let i = 1; i < (s ? 4 : 9); i++) { const t = f.L * i / (s ? 4 : 9); slab(k, f, t - .1, t + .1, 19.8, 103, 0, .22 + (i % 2) * .2, '#c6cfcf', { top: false, bottom: false }); }
    if (!s) { k.wall(f.p(0, .04), f.p(f.L, .04), 0, 12, { wall: '#8e9496', blank: true, metal: .6 }); continue; }
    slab(k, f, 0, 1.1, 0, 19.2, -1.6, .5, grey, { metal: true }); slab(k, f, f.L - 1.1, f.L, 0, 19.2, -1.6, .5, grey, { metal: true }); slab(k, f, 1.1, f.L - 1.1, 18, 19.2, -1.6, .5, grey, { metal: true, left: false, right: false }); slab(k, f, 1.1, f.L - 1.1, 4.5, 5.1, -1.6, .5, grey, { metal: true, left: false, right: false });
    const n = 4, W = (f.L - 2.2) / n; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = 1.1 + W * i, b = a + W, y0 = 5.1 + j * 3.225, y1 = y0 + 3.225, o = (i + j) % 2 ? -.15 : -1.15, p = (i + j) % 2 ? -1.15 : -.15, k0 = f.p(a, o), k1 = f.p(b, p); k.wall(k0, k1, y0, y1, { ...glass, bay: W / 2, floor: 3.225, win: [.95, .95] }, 0, i + j); quad(k, [f.at(a, -1.6, y0 + .01), f.at(b, -1.6, y0 + .01), f.at(b, p, y0 + .01), f.at(a, o, y0 + .01)], [tone(k, grey, .5)], [0, -1, 0]); quad(k, [f.at(a, -1.6, y1 - .01), f.at(b, -1.6, y1 - .01), f.at(b, p, y1 - .01), f.at(a, o, y1 - .01)], [tone(k, grey, .8)], [0, 1, 0]); }
  }
  lid(k, TOWER, 103, '#b9c2c2', { height: 1.6 }); k.prism(EAST, 0, 91.7, glass, '#8d9292'); for (const r of [LOW, STEP]) k.prism(r, 0, 17.9, { wall: '#9da1a0', glass: '#4d6d78', bay: 3, floor: 3.5, win: [.7, .6], recess: .1 }, '#7f817f');
}
const WIRTH_EAST = [[135.5, 472.8], [140.3, 473.6], [145.2, 443.3], [140.4, 442.5]], SCHOOL = [[170.8, 451.5], [144.5, 447.4], [140.3, 473.6], [174.5, 478.9], [178.4, 452.3]], ONE = [[175.8, 470.2], [174.5, 478.9], [183.1, 480.5], [184.8, 471.7]], ONEB = [[184.8, 471.7], [183.1, 480.5], [193.5, 482.1], [195.5, 473.6]], YARD = [[178.7, 450.2], [175.8, 470.2], [195.5, 473.6], [199.6, 454]];
export const slimFront = face(WIRTH_EAST, 's'), schoolFront = face(SCHOOL, 's'), schoolOpen = bays(schoolFront.L, 8, 1, 1.4), oneFront = face(ONE, 's'), oneBFront = face(ONEB, 's'), oneEast = face(ONEB, 'e'), yardEast = face(YARD, 'e');
function school(k) {
  for (const f of sides(WIRTH_EAST)) {
    const pink = '#c3a48c'; if (f.dir !== 's' || k.lod > 1) { k.wall(f.a, f.b, 0, 17.9, { wall: pink, bay: 3.4, floor: 3.5, win: [.26, .45], recess: .2, blank: f.dir === 'w' }, 0, f.i); continue; }
    windows(k, f, { y0: 3.8, y1: 17, cols: 4, rows: 4, wall: pink, finish: SURF.PAINT, win: [.58, .6], recess: .2, bars: [0, 1], sill: [.14, .1], lintel: [.2, .06], trim: '#dbc7b2' }); ground(k, f, [], { y1: 3, top: 3.8, colour: '#54443c', foot: .4 }); k.wall(f.p(.5, .08), f.p(2.1, .08), .1, 2.6, { wall: '#2f2724', glass: '#3a464c', bay: 1.6, floor: 2.5, win: [.7, .8], recess: .05 }); k.wall(f.p(2.5, .08), f.p(4.4, .08), .9, 2.7, { wall: '#2f2724', glass: '#4a5a62', bay: 1.9, floor: 1.8, win: [.86, .84], recess: .05 }); cornice(k, f, 17.9, .9, .45, '#dbc7b2');
  }
  k.cap(WIRTH_EAST, 17.9, '#76736d');
  const H = 23.7, iron = '#3b3f43';
  for (const f of sides(SCHOOL)) {
    if (f.dir !== 's' || k.lod > 1) { k.wall(f.a, f.b, 0, H, { wall: BRICK, finish: SURF.BRICK, glass: '#3c474d', bay: 3.3, floor: 3.9, win: [.36, .52], recess: .22, bars: [0, 1] }, 0, f.i); continue; }
    const n = 11, B = f.L / n; windows(k, f, { y0: 8.2, y1: 19.4, cols: n, rows: 3, wall: BRICK, finish: SURF.BRICK, glass: '#3b4951', win: [.56, .64], recess: .32, bars: [0, 1], sill: [.18, .14], lintel: [.28, .06], trim: STONE }); k.wall(f.a, f.b, 19.4, H, { wall: BRICK, finish: SURF.BRICK, blank: true });
    for (let i = 0; i < n; i++) opening(k, f, B * (i + .5), 19.7, 1.7, 2.9, { trim: '#a4604b', rim: .2, out: .12, key: false }); piers(k, f, n, .5, .12, 8.2, 19.2, '#94503e', { finish: SURF.BRICK }); band(k, f, 19.1, 19.5, .18, STONE); cornice(k, f, H, .9, .5, '#6c5a4c');
    for (const t of [B * 1.5, B * 5.5, B * 9.5]) { quad(k, [f.at(t - 2, .1, H), f.at(t + 2, .1, H), f.at(t, .1, H + 1.7)], [tone(k, BRICK)], [f.n[0], 0, f.n[1]], SURF.BRICK); quad(k, [f.at(t + 2, -.3, H), f.at(t - 2, -.3, H), f.at(t, -.3, H + 1.7)], [tone(k, BRICK)], [-f.n[0], 0, -f.n[1]], SURF.BRICK); for (const s of [-1, 1]) quad(k, [f.at(t + s * 2.1, .2, H), f.at(t, .2, H + 1.8), f.at(t, -.4, H + 1.8), f.at(t + s * 2.1, -.4, H)], [tone(k, STONE)], [f.u[0] * s, 1.2, f.u[1] * s]); }
    ground(k, f, schoolOpen, { y1: 3.9, top: 4.5, colour: iron, foot: .5, footing: '#2c2f31' }); k.wall(f.p(0, -.35), f.p(f.L, -.35), 4.5, 7.4, { wall: iron, glass: '#41535d', refl: .4, bay: f.L / 24, floor: 2.9, win: [.84, .84], recess: .08, metal: .4 }); slab(k, f, 0, f.L, 7.4, 7.9, -.4, .2, iron, { left: false, right: false }); cornice(k, f, 8.3, .6, .6, iron, { dentil: .9 });
    for (let i = 0; i <= 8; i++) column(k, f, Math.min(f.L - .35, Math.max(.35, f.L * i / 8)), .2, .24, .5, 7.4, '#4a4f54', { seg: 10, cap: .4 });
  }
  lid(k, SCHOOL, H, BRICK, { height: .5 }); units(k, SCHOOL, H, 5, .15);
}
function one(k) {
  const red = '#7a3830', green = '#3f6b5b';
  for (const [r, H] of [[ONE, 11.2], [ONEB, 11.2]]) {
    for (const f of sides(r)) {
      const street = f.dir === 's' || r === ONEB && f.dir === 'e'; if (!street || k.lod > 1) { k.wall(f.a, f.b, 0, H, { wall: red, finish: SURF.BRICK, bay: 3.3, floor: 3.6, win: [.3, .46], recess: .2, blank: !street }, 0, f.i); continue; }
      const n = Math.round(f.L / 2.9); windows(k, f, { y0: 4.1, y1: 10.5, cols: n, rows: 2, wall: red, finish: SURF.PAINT, glass: '#39454b', win: [.46, .64], recess: .24, bars: [0, 1], sill: [.16, .12], lintel: [.3, .08], trim: '#8d4438' });
      ground(k, f, [], { y1: 3.2, top: 3.7, colour: '#45403d', foot: .3, footing: '#2c2927' }); for (let y = .5; y < 3.1; y += .52) slab(k, f, .1, f.L - .1, y, y + .04, .06, .085, '#2d2a28', { left: false, right: false }); band(k, f, 3.7, 4.1, .25, green); cornice(k, f, H, 1.1, .55, green, { dentil: .6 });
      if (r === ONE) { slab(k, f, 3.6, 5, 0, 2.5, .06, .14, '#e4e1d8'); slab(k, f, 3.72, 4.88, .1, 2.4, .14, .17, '#d3cfc4'); }
    }
    lid(k, r, H, red, { height: .3 });
  }
  for (const f of sides(YARD)) { k.wall(f.a, f.b, k.lod < 2 && f.dir === 'e' ? 3.2 : 0, 4.5, { wall: '#5d534c', blank: true }); if (f.dir === 'e' && k.lod < 2) ground(k, f, [[.8, 6], [6.8, 12]], { y1: 3, top: 3.4, colour: '#2d4f63', foot: .4, footing: '#22343f' }); } k.cap(YARD, 4.5, '#716e68');
}

const HN = [[132.9, 526.7], [134.3, 550.1], [134.7, 553.3], [154.2, 557], [164.8, 534.6], [163.5, 508.2], [143.9, 504]], hnSides = sides(HN);
export const hnFront = hnSides.find(f => f.dir === 'n'), hnEast = hnSides.find(f => f.dir === 'e' && f.L > 24);
function nutrition(k) {
  const brown = '#6a5548', H = 62, top = 7.2, n = 14, T = (H - 2 - top) / n;
  for (const f of hnSides) {
    if (k.lod > 1) { k.wall(f.a, f.b, 0, H, { wall: brown, glass: '#2f4250', bay: 9, floor: 4, win: [.96, .42], recess: .6, bars: [3, 0] }, 0, f.i); continue; }
    k.wall(f.p(0, -.9), f.p(f.L, -.9), top, H - 2, { wall: '#3c322c', glass: '#34506a', refl: .4, bay: 2.3, floor: T, win: [.97, .8], recess: .05, bars: [0, 0] }, 0, f.i);
    for (let j = 0; j <= n; j++) { const y = top + j * T; slab(k, f, 0, f.L, y - (j ? 1.05 : .6), Math.min(H - 2, y + 1.15), -.95, 0, brown, { finish: SURF.CONCRETE, left: false, right: false, lo: .86 }); }
    if (f.L > 12) for (const t of [f.L * .18, f.L * .82]) slab(k, f, t - 1.4, t + 1.4, top, H - 2, -.9, .12, '#604c40', { finish: SURF.CONCRETE, top: false });
    slab(k, f, 0, f.L, H - 2, H, -.9, .15, '#5a473c', { finish: SURF.CONCRETE, left: false, right: false });
    k.wall(f.p(0, -3), f.p(f.L, -3), 0, top, { wall: '#3d3733', glass: '#33454d', refl: .4, bay: 2, floor: 3.5, win: [.93, .92], recess: .06, metal: .4 }, 0, f.i); quad(k, [f.at(0, -3.2, top - .6), f.at(f.L, -3.2, top - .6), f.at(f.L, 0, top - .6), f.at(0, 0, top - .6)], [tone(k, brown, .4), tone(k, brown, .4), tone(k, brown, .8), tone(k, brown, .8)], [0, -1, 0]);
    const c = Math.max(1, Math.round(f.L / 8)); for (let i = 0; i <= c; i++) { const t = Math.min(f.L - .6, Math.max(.6, f.L * i / c)); slab(k, f, t - .6, t + .6, 0, top - .5, -1.3, -.1, '#604c40', { finish: SURF.CONCRETE, top: false, rear: true, lo: .76 }); }
  }
  lid(k, HN, H, '#5a473c', { height: .4 }); plant(k, 149, 531, 14, 20, H, H + 5, .1, { wall: '#77675b', fans: 4 });
}
const TUFTS = [[231.1, 526.8], [228.1, 525], [230.6, 513.5], [202.1, 509.1], [188, 573.1], [192.6, 574.4], [192.4, 576.1], [213.2, 581.6], [213.4, 579], [217.6, 580.1], [224.2, 547.1], [221.1, 545.5]], tuftsSides = sides(TUFTS);
export const tuftsFront = tuftsSides.find(f => f.dir === 'n' && f.L > 20), tuftsWest = tuftsSides.find(f => f.dir === 'w' && f.L > 40), tuftsOpen = [[1, 7], [7.8, 13.8], [14.6, 20.6], [21.4, 27.6]];
function dental(k) {
  const tan = '#bba98f', white = '#e3e2dc', H = 40, TOP = 51.5;
  for (const f of tuftsSides) {
    const street = f === tuftsFront || f === tuftsWest, strip = { wall: tan, finish: SURF.CONCRETE, glass: '#3e5b6b', refl: .4, bay: 3.2, floor: 3.9, win: [.94, .44], recess: .35, bars: [1, 0] };
    if (k.lod > 1 || !street) { k.wall(f.a, f.b, 0, H, strip, 0, f.i); continue; }
    k.wall(f.p(0, -.4), f.p(f.L, -.4), 5, H, { ...strip, recess: .05, win: [.95, .52] }, 0, f.i); for (let j = 0; j <= 9; j++) slab(k, f, 0, f.L, Math.max(4.6, 5 + j * 3.889 - .95), Math.min(H, 5 + j * 3.889 + .9), -.45, 0, tan, { finish: SURF.CONCRETE, left: false, right: false });
    const t0 = f === tuftsFront ? f.L - 9 : 0, t1 = f === tuftsFront ? f.L : 7; slab(k, f, t0, t1, 5, TOP + 1, -.4, .25, white, { lo: .92 }); k.wall(f.p(f === tuftsFront ? t0 + .6 : t1 - 2.4, .3), f.p(f === tuftsFront ? t0 + 2.4 : t1 - .6, .3), 5, TOP, { wall: '#9fb3bb', glass: '#3f7ba3', refl: .6, bay: 1.8, floor: 3.9, win: [.94, .95], recess: .03 });
    if (f === tuftsFront) ground(k, f, tuftsOpen, { y1: 4.3, top: 5, colour: tan, finish: SURF.CONCRETE, foot: .3 }); else { k.wall(f.p(0, -.6), f.p(f.L, -.6), 0, 4.6, { wall: '#5d6468', glass: '#4d6d7b', refl: .45, bay: 2.1, floor: 4.6, win: [.94, .9], recess: .05, metal: .4 }); for (let i = 0; i <= 8; i++) { const t = Math.min(f.L - .5, Math.max(.5, f.L * i / 8)); slab(k, f, t - .5, t + .5, 0, 5, -.7, .05, tan, { finish: SURF.CONCRETE, top: false }); } slab(k, f, 0, f.L, 4.3, 5, -.7, .05, tan, { left: false, right: false }); }
  }
  k.prism([[229.2, 514.4], [203, 510.3], [189.2, 572.6], [212, 578.4], [216.8, 578.9], [223.2, 547.6]], H, TOP, { wall: '#aebcc2', glass: '#4b86a8', refl: .6, bay: 1.7, floor: 3.83, win: [.95, .9], recess: .04, metal: .4 }, { floor: '#8e908e', wall: '#c9ced0', height: 1 });
  k.prism([[232.4, 512.8], [214, 509.9], [213, 516], [231.4, 519]], 43.9, TOP + .6, { wall: '#c3ced3', glass: '#5b97b8', refl: .6, bay: 1.9, floor: 3.83, win: [.95, .93], recess: .03, metal: .4 }, '#9da1a2'); units(k, TUFTS, TOP, 6, .15); plant(k, 207, 548, 14, 20, TOP, TOP + 4, .22, { wall: '#c5c2b9', fans: 3 });
}
const PENT = [[257.2, 484.3], [254.6, 493], [242.9, 488.9], [209.1, 481.7], [213.3, 461.4], [218.5, 462.7], [233, 469.9], [257.2, 480], [255.7, 483.8]], pentSides = sides(PENT);
export const pentFront = pentSides.find(f => f.dir === 's' && f.L > 20), pentWest = pentSides.find(f => f.dir === 'w' && f.L > 15), pentOpen = bays(pentFront.L, 7, 1, 1.4);
function pent(k) {
  const red = '#94503f', terra = '#c0a587', H = 22;
  for (const f of pentSides) {
    const street = f === pentFront || f === pentWest || f.dir === 's', n = Math.max(1, Math.round(f.L / 4.9));
    if (!street || k.lod > 1) { k.wall(f.a, f.b, 0, H, { wall: red, finish: SURF.BRICK, bay: 3.2, floor: 3.6, win: [.4, .52], recess: .2 }, 0, f.i); continue; }
    windows(k, f, { y0: 4.9, y1: 20.6, cols: n * 2, rows: 5, wall: red, finish: SURF.BRICK, glass: '#3d4b53', win: [.6, .62], recess: .28, bars: [0, 1], sill: [.16, .12], lintel: [.24, .06], trim: terra }); piers(k, f, n, .7, .16, 4.9, 20.6, terra, { finish: SURF.LIMESTONE, cap: .5 });
    if (f === pentFront) ground(k, f, pentOpen, { y1: 3.6, top: 4.5, colour: '#2c2a29', foot: .4, footing: '#1f1d1c' }); else k.wall(f.a, f.b, 0, 4.5, { wall: '#2c2a29', glass: '#45575f', refl: .4, bay: f.L / n, floor: 4.5, win: [.84, .7], recess: .25, bars: [2, 1] }); band(k, f, 4.5, 4.9, .2, terra); cornice(k, f, H, 1.4, .8, terra);
    if (f === pentFront) for (const i of [0, 1, 2]) awning(k, f, pentOpen[i][0], pentOpen[i][1], 3.7, { out: 1.2, drop: .7, colour: '#a52d27', base: .08 });
  }
  lid(k, PENT, H, red, { height: .5 }); units(k, PENT, H, 3, .2);
}
export const theatreSide = [
  hero('Stuart Street, Tremont to Washington, north', [LOUNGE, GABLE, FLOWER, REAR, MONTIEN, BROWN, TOWER, EAST, LOW, STEP, WIRTH_EAST, SCHOOL, ONE, ONEB, YARD], 104, k => { corner(k); pair(k); luka(k); school(k); one(k); }),
  hero('Stuart Street at Washington Street', [HN, TUFTS, PENT], 67, k => { nutrition(k); dental(k); pent(k); }),
];
