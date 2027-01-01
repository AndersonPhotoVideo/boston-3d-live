import { SURF, inset, tidy } from './kit.js';
import { frame, slab, shop, cafe as coffee, office as desks, lobby as foyer } from './cambridge-parts.js';
import { snug, edges } from './atlantic-towers.js';

const { BRICK, CONCRETE, LIMESTONE } = SURF, cafe = snug(coffee), office = snug(desks('#35618a')), lobby = snug(foyer('#8f6844', 1));
const mid = f => f.p(f.L / 2), close = (f, x, z, d = 3) => Math.hypot(mid(f)[0] - x, mid(f)[1] - z) < d, foot = (k, r) => k.prism(r, -.17, 0, '#85817a', false);
const fronts = (F, f, n, { y1 = 4.4, doors = [], bar = '#2a2d2e', seed = 1, themes = [lobby, cafe, office], back = '#a5896a', join = [] }) => { const W = f.L / n, { k } = F; for (let i = 0; i < n; i++) { const a = i * W + .42, b = (i + 1) * W - .42; if (k.lod > 1) { slab(k, f, a, b, 0, y1, -.6, -.5, '#45545a', { top: false }); continue; } shop(F, f, a, b, { y1, set: -.5, depth: 6, plinth: .25, transom: 3.1, cols: Math.max(2, Math.round((b - a) / 1.5)), bar, theme: themes[i % themes.length], seed: seed + i, wall: '#d6cbb6', back, floor: '#8d877c', doors: doors.includes(i) ? [(a + b) / 2] : [], ...(join[0] && !i && { left: false, near: a + .35 }), ...(join[1] && i === n - 1 && { right: false, farther: b - .35 }) }); } return W; };

export const COAST = [[500.8, 475.9], [520.9, 483.5], [519.5, 486.4], [546, 500.8], [532.9, 530.5], [494.8, 509.9], [493.3, 508.3], [492.7, 504.8]];
export function coast(F) {
  const { k } = F, top = 43.3, low = 7.2, red = '#99533e', pale = '#a79f90', r = tidy(COAST), floor = (top - 3.1 - low) / 9; foot(k, r);
  for (const f of edges(r, .1)) {
    const n = Math.round(f.L / 5.8), W = f.L / Math.max(1, n); slab(k, f, -.05, f.L + .05, low - .35, low + .1, 0, .26, pale, { finish: LIMESTONE }); slab(k, f, -.05, f.L + .05, top - 3.2, top - 2.7, 0, .3, pale, { finish: LIMESTONE }); slab(k, f, -.05, f.L + .05, top - .6, top + .1, 0, .42, pale, { finish: LIMESTONE });
    k.wall(f.a, f.b, top - 3.1, top, { wall: red, finish: BRICK, blank: true });
    if (n < 2) { k.wall(f.a, f.b, 0, low, { wall: pale, finish: LIMESTONE, blank: true }); k.wall(f.a, f.b, low, top - 3.1, { wall: red, finish: BRICK, blank: true }); continue; }
    k.wall(f.a, f.b, 0, 2.1, { wall: pale, finish: LIMESTONE, glass: '#20282b', refl: .2, bay: W, floor: 2.1, win: [.5, .4], recess: .2, bars: [3, 0] }, 0, 3); k.wall(f.a, f.b, 2.1, low, { wall: red, finish: BRICK, glass: '#4f6d7c', refl: .6, bay: W, floor: low - 2.1, win: [.62, .56], recess: .36, bars: [3, 1] }, 0, 4);
    k.wall(f.a, f.b, low, top - 3.1, { wall: red, finish: BRICK, glass: '#55788a', refl: .6, bay: W, floor, win: [.62, .62], recess: .42, bars: [3, 1] }, 0, 5); if (k.lod > 1) continue;
    for (let i = 0; i < n; i++) { const c = (i + .5) * W, h = W * .31; for (const e of [-1, 1]) slab(k, f, c + e * h + (e > 0 ? 0 : -.26), c + e * h + (e > 0 ? .26 : 0), low, top - 3.2, -.05, .16, pale, { finish: LIMESTONE, top: false, bottom: false }); if (!k.lod) for (let j = 1; j < 9; j++) slab(k, f, c - h, c + h, low + j * floor - floor * .19, low + j * floor + floor * .19, -.1, .05, '#8b8172', { finish: LIMESTONE, left: false, right: false }); }
    if (close(f, 496.7, 490.3, 4)) { const t = f.L - 3.4; slab(k, f, t - 1.5, t + 1.5, 0, 3.5, 0, .3, '#c2b9a8', { finish: LIMESTONE }); slab(k, f, t - .9, t + .9, 0, 2.7, .3, .36, '#20282b'); }
  }
  k.roof(r, top, { floor: '#8d8a84', wall: red, height: .9, finish: BRICK, coping: pale }); k.prism([[506, 486], [528, 498], [522, 511], [500, 499]], top, top + 4.5, '#8f8a82', '#7d7a73');
}

export const COPPER = [[379.6, 272.3], [392.7, 247.4], [405.5, 255.4], [413.7, 282.5], [408.9, 286.4], [385.7, 275.4]];
export function copper(F, S) {
  const { k } = F, r = tidy(COPPER), list = edges(r, .1), top = 41.4, low = 8.6, skin = '#9a7c62', stone = '#a89a86', floor = (top - low) / 10; foot(k, r);
  for (const [at, f] of list.entries()) {
    const n = Math.max(1, Math.round(f.L / 3.6)), W = f.L / n, east = close(f, 409.6, 269, 4), broad = f.L > 14;
    k.wall(f.a, f.b, low, top, { wall: skin, glass: '#5b7c8b', refl: .7, bay: W, floor, win: [.74, .74], recess: .34, bars: [2, 0], metal: .25 }, 0, 6);
    if (!broad) k.wall(f.a, f.b, 0, low, { wall: stone, finish: BRICK, glass: '#39484f', refl: .5, bay: W, floor: low / 2, win: [.6, .8], recess: .3, bars: [1, 1] }, 0, 7);
    else {
      const m = Math.round(f.L / 4.7), w = f.L / m; k.wall(f.a, f.b, 4.7, low, { wall: stone, finish: BRICK, glass: '#39484f', refl: .6, bay: w, floor: low - 4.7, win: [.62, .86], recess: .5, bars: [1, 0] }, 0, 8); fronts(F, f, m, { y1: 4.4, doors: [1, m - 2], bar: '#2b2724', seed: 210 + Math.round(f.L), join: [at > 0 && list[at - 1].L > 14, at < list.length - 1 && list[at + 1].L > 14] }); slab(k, f, 0, f.L, 4.4, 4.75, -.6, .1, '#5f4c3c');
      if (k.lod < 2) for (let i = 0; i <= m; i++) slab(k, f, Math.max(0, i * w - .8), Math.min(f.L, i * w + .8), 0, low - .1, -.55, .12, stone, { finish: BRICK, top: false, lo: .88 });
    }
    slab(k, f, -.04, f.L + .04, low - .25, low + .3, -.1, .42, '#7d6550'); if (k.lod > 1) continue;
    for (let j = 1; j <= 10; j++) slab(k, f, 0, f.L, low + j * floor - .16, low + j * floor + .12, 0, .16, '#a98a6e', { lo: .9 }); if (!k.lod) for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - .22), Math.min(f.L, i * W + .22), low, top, 0, .1, '#8f7259', { top: false });
    if (!east) continue;
    const a = f.L * .3, b = f.L * .66, y0 = low + floor * 2; k.wall(f.p(a, .5), f.p(b, .5), y0, top + 1.4, { wall: '#3d4c53', glass: '#6a9aa8', refl: .9, bay: (b - a) / 6, floor, win: [.95, .93], recess: .03, bars: [0, 0] }, 0, 9); for (const t of [a, b]) slab(k, f, t - .06, t + .06, y0, top + 1.4, 0, .54, '#3d4c53'); slab(k, f, a, b, y0 - .2, y0, 0, .56, '#3d4c53'); S.on(f, 'n110', f.L * .5, .2, 5.9, 2.4);
  }
  k.roof(r, top, { floor: '#8d8a84', wall: skin, height: 1.1, coping: '#7d6550' }); k.prism(inset(r, 7), top, top + 4, '#6f6a62', '#7d7a73');
}

export const CORE = [[290.3, 4.6], [337.9, -7.2], [344.5, 18.9], [296.9, 30.7]], SLABS = [[[294.3, 3.6], [292.8, -2.3], [331.6, -11.9], [333.1, -6]], [[300.8, 29.7], [339.6, 20.1], [340.9, 25.2], [302.1, 34.8]]];
export const SOUTH = [[290, -24], [288.3, -21.2], [285.8, -18.6], [282.8, -16.2], [279.5, -14.7], [275.7, -13.7], [275.9, -12.4], [273.2, -12.1], [279.1, 35.1], [296.9, 30.7], [290.3, 4.6], [294.3, 3.6], [292.8, -2.3], [331.6, -11.9], [334.9, -6.4], [328.7, -18.8], [325.5, -24.3], [320.3, -32.2], [319.7, -34], [291.4, -27.6]];
export const NORTH = [[262.8, -88.5], [263.6, -82.7], [264.5, -82.8], [264.9, -80.1], [266.6, -80.3], [268.6, -79.5], [270.1, -77.5], [270.7, -72.5], [269.9, -70.5], [267.7, -68.9], [266.3, -68.7], [266.6, -66.2], [265.7, -66], [267.2, -53.8], [270.7, -54.3], [270.8, -53.3], [274.3, -53.3], [278.2, -52.2], [281.3, -50.5], [284.3, -48.4], [286.8, -46.2], [287.9, -44.7], [307.5, -49.1], [297.5, -59.8], [283.4, -72.5], [270.3, -83]];
export const PORCHES = [[[270.1, -77.5], [270.7, -72.5], [262.1, -71.4], [261.4, -76.4]], [[271.5, -47.9], [270.7, -54.3], [264.3, -53.5], [265.1, -47.1]], [[308.3, -45.5], [307.5, -49.1], [287.9, -44.7], [288.7, -41.1]], [[291.4, -27.6], [290.6, -31.2], [311.6, -35.9], [312.4, -32.3]], [[270.1, -11.7], [275.9, -12.4], [275.2, -18.1], [269.4, -17.3]]];
const RED = '#8f4937', PALE = '#c3b8a4';
function wing(F, S, ring, outer, seed) {
  const { k } = F, r = tidy(ring), top = 11.2; foot(k, r); let run = 0;
  for (const f of edges(r, .05)) {
    const long = outer(f), blank = { wall: RED, finish: BRICK, blank: true };
    if (!long) { k.wall(f.a, f.b, 0, top, f.L > 2.4 && f.L < 6 ? { wall: '#3a4145', glass: '#557784', refl: .6, bay: f.L / 2, floor: 3.73, win: [.9, .86], recess: .08, bars: [0, 0] } : f.L > 9 ? { wall: RED, finish: BRICK, glass: '#4f6672', refl: .5, bay: 4, floor: top / 2, win: [.6, .6], recess: .3, bars: [2, 1] } : blank, run, seed); run += f.L; continue; }
    k.wall(f.a, f.b, 0, 7, blank); k.wall(f.a, f.b, 7, 9.6, { wall: RED, finish: BRICK, glass: '#5b7f92', refl: .6, bay: f.L / Math.max(2, Math.round(f.L / 3.1)), floor: 2.6, win: [.5, .62], recess: .24, bars: [1, 0] }, 0, seed); k.wall(f.a, f.b, 9.6, top, blank);
    for (const y of [6.6, 9.7]) slab(k, f, -.03, f.L + .03, y, y + .24, 0, .09, PALE, { finish: LIMESTONE }); slab(k, f, -.05, f.L + .05, top - .35, top + .15, 0, .22, PALE, { finish: LIMESTONE }); slab(k, f, 0, f.L, 0, .7, 0, .1, '#a39a8b', { finish: CONCRETE }); if (k.lod > 1) continue;
    const n = Math.max(1, Math.round(f.L / 6)), W = f.L / n;
    for (let i = 0; i < n; i++) { const c = (i + .5) * W; for (const e of [-1, 1]) slab(k, f, c + e * W / 2 - .3, c + e * W / 2 + .3, 0, top - .3, 0, .14, '#87432f', { finish: BRICK }); slab(k, f, c - 1.5, c + 1.5, 4.7, 5.6, 0, .07, PALE, { finish: LIMESTONE }); slab(k, f, c - 1.45, c + 1.45, 1.2, 3.5, 0, .12, '#1d2122'); if (k.lod) continue; if (i % 3 !== 2) for (const e of [-.7, .7]) S.on(f, ['show0', 'show1', 'show2', 'show3'][(seed + i * 2 + (e > 0 ? 1 : 0)) % 4], c + e, .14, 2.35, 1.3); else for (let y = 1.35; y < 3.4; y += .24) slab(k, f, c - 1.35, c + 1.35, y, y + .12, .12, .18, '#3c4447'); }
  }
  k.roof(r, top, { floor: '#98938a', wall: RED, height: .5, finish: BRICK, coping: PALE });
}
export function marketplace(F, S) {
  const { k } = F, stone = '#a9a7a1', base = 17, core = tidy(CORE);
  wing(F, S, NORTH, f => f.L > 12 && f.n[0] > .3 && f.n[1] < 0, 3); wing(F, S, SOUTH, f => f.L > 3 && f.n[0] > .5 && mid(f)[1] < -8 && mid(f)[0] > 318, 5);
  for (const [r, top] of [[core, 54.8], ...SLABS.map(r => [tidy(r), 44.8])]) {
    foot(k, r); k.prism(r, base, top, { wall: '#b9bcba', glass: '#5d92b4', refl: .9, bay: 3, floor: 3.78, win: [.86, .8], recess: .1, bars: [1, 0], metal: .2 }, false); k.roof(r, top, { floor: '#8d8f8c', wall: stone, height: 1.2, coping: '#cfd1ce' });
    for (const f of edges(r, 1)) {
      const big = f.L > 20; k.wall(f.a, f.b, 0, 5.4, { wall: stone, finish: CONCRETE, glass: '#3f5660', refl: .6, bay: f.L / Math.max(1, Math.round(f.L / 5.2)), floor: 5.4, win: [.7, .66], recess: .4, bars: [3, 1] }, 0, 3); k.wall(f.a, f.b, 5.4, base, { wall: stone, finish: CONCRETE, blank: true });
      for (const y of [5.3, 11, base - .2]) slab(k, f, -.03, f.L + .03, y, y + .34, 0, .2, '#c0beb7', { finish: LIMESTONE }); if (k.lod > 1) continue;
      const n = Math.max(1, Math.round(f.L / 5.2)), W = f.L / n; for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - .42), Math.min(f.L, i * W + .42), 0, base, 0, .18, '#b4b2ab', { finish: CONCRETE, lo: .9 });
      for (let i = 0; i < n; i++) for (const y of [6.3, 12]) { slab(k, f, i * W + .7, (i + 1) * W - .7, y, y + 3.9, 0, .05, '#262b2d'); if (!k.lod) for (let j = 0; j < 9; j++) slab(k, f, i * W + .74, (i + 1) * W - .74, y + .15 + j * .42, y + .36 + j * .42, .05, .12, '#596166', { left: false, right: false }); }
      if (big || k.lod < 1) k.fins(f.a, f.b, base + .3, top + .6, { every: k.lod ? 6 : 3, w: .2, out: .18, colour: '#c6c9c6' });
      if (close(f, 341.2, 5.8, 3)) { slab(k, f, f.L * .5 - 4, f.L * .5 + 4, 4.1, 4.4, .1, 2.6, '#3b4347', { rear: true }); S.on(f, 'n200', f.L * .5, 2.64, 4.85, 5); }
    }
  }
  for (const p of PORCHES) { const r = tidy(p); k.prism(r, 0, 6.4, { wall: '#4a5a52', glass: '#6c96a2', refl: .7, bay: 1.7, floor: 3.2, win: [.9, .9], recess: .05, bars: [0, 0] }, false); k.cap(r, 6.4, '#3f5148'); k.pyramid(r, 6.4, 8.4, '#587a6c'); if (!k.lod) for (const f of edges(r, 3)) slab(k, f, 0, f.L, 6.1, 6.5, 0, .2, '#3f5148'); }
}

export const GARAGE = [[138.2, -100.6], [112.1, -121], [132.3, -152.3], [135.4, -156.3], [138, -158.9], [143.6, -163], [148.6, -165.5], [152.8, -166.8], [224.1, -111.5]];
const shine = (F, f, a, b, y0, y1, o, c) => F.g.rooms.poly([f.at(a, o, y0), f.at(b, o, y0), f.at(b, o, y1), f.at(a, o, y1)], c, [f.n[0], 0, f.n[1]]);
function decks(F, r, low, open, floor, top) {
  for (const f of edges(r, .05)) {
    F.k.wall(f.a, f.b, low, top, { wall: '#2b2a29', finish: CONCRETE, blank: true }); if (F.k.lod > 1) continue;
    const n = Math.round(f.L / 4.2);
    for (let j = 0; j < open; j++) {
      const y = low + j * floor; shine(F, f, 0, f.L, y + 1.4, y + 2.2, .05, [.085, .07, .05]); shine(F, f, 0, f.L, y + 2.2, y + 2.95, .05, [.17, .142, .1]);
      if (!F.k.lod && f.L > 16) for (let i = 0; i < n; i++) shine(F, f, (i + .5) * f.L / n - .75, (i + .5) * f.L / n + .75, y + 2.66, y + 2.76, .7, [2.1, 1.95, 1.6]);
    }
  }
}
function mouth(F, f, t) {
  shine(F, f, t - 3.3, t + 3.3, .15, 1.6, .115, [.01, .009, .008]); shine(F, f, t - 3.3, t + 3.3, 1.6, 3.2, .115, [.032, .027, .02]);
  for (const e of [-1.7, 1.7]) shine(F, f, t + e - .9, t + e + .9, 2.86, 3, .13, [2.1, 1.95, 1.6]);
}
export function garage(F, S) {
  const { k } = F, r = tidy(GARAGE), top = 21.3, red = '#8a4636', floor = 2.9, low = 3.9, open = 6; foot(k, r); decks(F, inset(r, 2.6), low, open, floor, top);
  for (const f of edges(r, .05)) {
    const n = Math.max(1, Math.round(f.L / 8.4)), W = f.L / n; k.wall(f.a, f.b, 0, low, { wall: red, finish: BRICK, blank: true });
    for (let j = 0; j < open; j++) { const y = low + j * floor; slab(k, f, 0, f.L, y, y + 1.55, -.5, 0, red, { finish: BRICK }); }
    slab(k, f, 0, f.L, top - .55, top + .2, -.4, .12, red, { finish: BRICK }); if (k.lod > 1) continue;
    for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - (i % 2 ? .45 : .9)), Math.min(f.L, i * W + (i % 2 ? .45 : .9)), 0, top + .2, -.5, .16, '#82402f', { finish: BRICK, lo: .9 });
    for (let j = 0; j < open; j++) { slab(k, f, 0, f.L, low + j * floor + 1.5, low + j * floor + 1.62, -.5, .06, PALE, { finish: LIMESTONE }); }
    if (f.L < 20) continue;
    const street = close(f, 188.5, -139.2, 6), clinton = close(f, 181.2, -106, 6);
    if (street || clinton) { const t = street ? f.L * .86 : f.L * .5; slab(k, f, t - 3.4, t + 3.4, 0, 3.3, .02, .1, '#1b1d1e'); slab(k, f, t - 3.9, t + 3.9, 3.3, 3.8, 0, .7, '#2b4f8f'); S.on(f, 'docksq', t, .72, 3.55, 7); mouth(F, f, t); if (!k.lod) for (const e of [-3.2, 0, 3.2]) k.cyl(...f.p(t + e, .5), .09, .09, 0, 1, '#e0b52c', { seg: 8 }); }
    const m = Math.round(f.L / 6.2), w = f.L / m; for (let i = 0; i < m; i++) { const c = (i + .5) * w; if ((street || clinton) && Math.abs(c - (street ? f.L * .86 : f.L * .5)) < 6) continue; slab(k, f, c - 1.7, c + 1.7, .9, 3.1, 0, .06, '#211f1e'); for (let y = 1; y < 3; y += .3) slab(k, f, c - 1.6, c + 1.6, y, y + .15, .06, .12, '#4a4643'); slab(k, f, c - 1.9, c + 1.9, .66, .9, 0, .12, PALE, { finish: LIMESTONE }); }
    if (street) { S.on(f, 'dockbig', f.L * .24, .2, 15.4, 7); }
  }
  const nose = edges(r, 2).filter(f => f.L < 8 && f.n[1] < -.4)[0]; if (nose && k.lod < 2) { const t = nose.L / 2; slab(k, nose, t - .1, t + .1, 4.4, 9.4, .1, 1.5, '#22468c', { rear: true }); S.on(frame(nose.p(t + .11, .1), nose.p(t + .11, 1.5)), 'pblade', .7, .01, 6.9, 1.3); S.on(frame(nose.p(t - .11, 1.5), nose.p(t - .11, .1)), 'pblade', .7, .01, 6.9, 1.3); }
  k.cap(r, top - .4, '#8c8a85', CONCRETE); k.prism([[150, -148], [159, -155], [164, -148], [155, -141]], top - .4, top + 4, { wall: red, finish: BRICK, blank: true }, '#77736c');
}
