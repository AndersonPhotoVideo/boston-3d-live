import { SURF, tidy, beam, inset } from './kit.js';
import { frame, slab, quad, tone, shop, office, lobby, optical } from './cambridge-parts.js';
import { shrub } from './park-parts.js';
import { spread, bistro, top, escape, pairs, floors, sign, blade } from './causeway-parts.js';
import { clad, plain, line, cut, crown, fronts, portal, GLASS, faces, middle, bow, along, courses, pilaster, tall, cloth, banner, teller, showroom, market, sides } from './congress-parts.js';

const CORE = [173.5, 625], HIGH = [[183.6, 593], [206.2, 626.6], [165.6, 659.3], [141.6, 631]], TOWER = [[25.9, 152.6], [29.9, 167.5], [28.6, 169.2], [32.6, 184.5], [35, 186], [59.9, 179.3], [60.7, 177.4], [59.3, 172.2], [85.2, 165.2], [86, 164.2], [84.1, 157.2], [90.8, 155.4], [86.6, 140], [74.4, 143.3], [72.6, 137], [36.6, 144.5], [34, 147], [31.9, 147.2], [30, 151.4]];
export const RINGS = {
  beacon: [[4.9, 147], [-.9, 122.3], [-3.2, 120.4], [-9.4, 121.5], [-7.1, 147.1]], n26: [[9.5, 168.2], [6.7, 155.3], [-6.1, 155.7], [-5.2, 168.8]], n40: [[13.8, 187.4], [9.5, 168.2], [-5.2, 168.8], [-3.8, 188.2]],
  stone: [[21.3, 114.1], [66.8, 102.5], [71.7, 102.5], [73.4, 104], [82.5, 134.3], [72.6, 137], [36.6, 144.5], [34, 147], [29.6, 149.3]], tower: TOWER,
  exchange: [[66, 208.2], [68.2, 216], [80.5, 211.8], [78.8, 205.6], [90.5, 201.6], [92.7, 207.5], [108.3, 202], [100.5, 178.1], [65.5, 190.1], [34.8, 198.2], [41.1, 225.8], [55.4, 221.3], [52.9, 212]],
  twelve: [[79, 230.7], [75.6, 218.3], [41.7, 228.8], [44.3, 241.1]],
  n99: [[95.8, 260.6], [94.7, 255.9], [122.3, 248], [117.2, 231.7], [49.3, 252.6], [60.4, 265.3], [67.1, 267.1], [74.7, 264.9], [73.9, 262], [84.7, 258.9], [86.1, 263.4]],
  n121: [[18.2, 344.3], [21.2, 372.2], [42.1, 370.8], [35, 341.9]], n34: [[42.1, 370.8], [21.2, 372.2], [24.2, 398.8], [47.5, 394.1]], n30: [[24.2, 398.8], [27.3, 420.9], [54.2, 416], [47.5, 394.1]], n145: [[32.5, 447.3], [65.9, 439.7], [54.2, 416], [27.3, 420.9]],
  n159: [[32.5, 447.3], [35.6, 466.9], [73.6, 459], [76.4, 457.4], [77.5, 454.7], [65.9, 439.7]],
  n211: [[132.9, 565.2], [154.1, 590.3], [169.9, 572.8], [152.3, 550.7], [131.5, 563.1]], high: HIGH,
  n230: [[208.3, 547.3], [193.8, 565.9], [193.9, 573.7], [210.5, 596.9], [229.6, 583.5], [224.9, 577], [229.5, 573.8], [236.9, 584.1], [241.1, 581], [230.8, 567.6], [226.1, 571.2], [216.2, 549], [212.2, 552.2]], n234: [[226.8, 617.1], [241.1, 607], [226.1, 586], [210.5, 596.9]],
};
const pier = (k, f, n, t0, t1, w, y0, y1, colour, o) => { for (let i = 0; i <= n; i++) { const c = t0 + (t1 - t0) * i / n; courses(k, f, Math.max(t0, c - w / 2), Math.min(t1, c + w / 2), y0, y1, colour, o); } };
const arch = (w, y, h, o = {}) => ({ y, h, rise: w / 2 * .96, trim: null, bars: [1, 2], ...o });

function beacon(F) {
  const { k } = F, H = 34.7, c = '#cfc5b0', R = RINGS.beacon;
  for (const f of sides(R)) {
    const e = faces(f, 77), n = faces(f, 350, 8), corner = f.L < 4;
    if (corner) {
      cut(k, f, { y0: 0, y1: H, cols: [[f.L / 2, 1.45]], rows: [{ ...arch(1.9, .2, 5.2), cols: [[f.L / 2, 1.9]], hood: '#b9ae97' }, { y: 6.4, h: 1.5 }, ...floors(7, 9.9, 3.4, 2.2)], colour: c, trim: '#bcb19b', bars: [1, 1] });
      for (const y of [8.6, 9.1]) line(k, f, y, .24, .16, '#bcb19b', { ends: true }); crown(k, f, H + .5, '#c3b8a2', { out: .8, h: 1.2 });
    } else if (e || n) {
      const b = e ? 5 : 2;
      fronts(k, F, f, { bays: b, head: 4.1, top: 8.6, colour: c, bar: '#2f3a37', pier: 1.25, panes: 3, doors: e ? [3] : [], themes: e ? [teller('#17566a'), teller('#17566a'), office('#3b5b55')] : [teller('#17566a')], solid: e ? [b - 1] : [0], wall: '#e2dccf', floor: '#a59a88', seed: 103 });
      if (k.lod < 2) pier(k, f, b, 0, f.L, 1.25, .5, 8.3, c, { out: .17, step: .66 });
      cut(k, f, { y0: 8.6, y1: H, cols: spread(f, b, e ? 2.7 : 1.9), rows: [...floors(6, 9.9, 3.4, 2.3), { y: 30.3, h: 2.2 }], colour: c, trim: '#bcb19b', bars: [e ? 2 : 1, 1], lintel: .2, sash: '#2b3436' });
      for (const y of [9.1, 29.5]) line(k, f, y, .24, .16, '#bcb19b'); if (!k.lod) for (let i = 1; i < 6; i++) line(k, f, 9.9 + i * 3.4 - .62, .07, .035, '#a89d87');
      crown(k, f, H + .5, '#c3b8a2', { dent: .32, every: .8, out: .8, h: 1.2 }); sign(F, f, 'beacon', e ? f.L * .7 : f.L / 2, .2, 4.6, e ? 4 : 3.1);
    } else if (faces(f, 179, 8)) { plain(k, f, 0, H, '#a89a84', { bay: 3.1, floor: 3.5, win: [.4, .55] }); if (k.lod < 2) escape(k, f, f.L * .62, [5, 8.5, 12, 15.5, 19, 22.5, 26], 3); }
    else plain(k, f, 0, H, '#a89a84');
  }
  top(k, R, H, { wall: c, seed: 101 });
}

function n26(F) {
  const { k } = F, H = 22, c = '#a98b6b', s = '#8b7460', R = RINGS.n26;
  for (const f of sides(R)) {
    const e = faces(f, 77), n = faces(f, 358, 8);
    if (e || n) {
      if (n) { plain(k, f, 0, H, c, { bay: 3.1, floor: 3.4 }, 0, f.L - 4.4); if (k.lod < 2) escape(k, f, 5, [5.2, 8.5, 11.8, 15.1], 2.8); }
      const t0 = n ? f.L - 4.4 : 0;
      fronts(k, F, f, { t0, bays: n ? 1 : 3, head: 3.9, upper: false, colour: s, bar: '#3a2c22', pier: .85, panes: 3, doors: n ? [] : [2], themes: [bistro, office('#7c4a31')], solid: n ? [0] : [], wall: '#d2b893', back: '#7a4f36', floor: '#6f5a45', seed: 111 });
      if (k.lod < 2 && e) for (let i = 0; i <= 3; i++) { const p = f.p(Math.min(f.L - .42, Math.max(.42, f.L * i / 3)), .3); k.cyl(...p, .3, .3, 0, .42, s, { seg: 14 }); k.cyl(...p, .23, .19, .42, 3.5, '#9a826c', { seg: 14, cap: false }); k.cyl(...p, .2, .3, 3.5, 3.78, s, { seg: 14 }); }
      line(k, f, 3.78, .5, .55, s, { t0 }); line(k, f, 4.72, .2, .62, s, { t0 });
      cut(k, f, { t0, y0: 4.85, y1: H, cols: e ? pairs(f, 3, 1.35, 1) : [[t0 + 1.4, 1], [t0 + 3, 1]], rows: [...floors(3, 5.9, 3.35, 2.05), { y: 16, h: 2.2, rise: .5, trim: null, hood: s }, { y: 19, h: 1.45 }], colour: c, trim: s, bars: [0, 1] });
      for (const y of [8.7, 18.5]) line(k, f, y, .2, .1, s, { t0 }); crown(k, f, H + .5, s, { dent: .26, every: .7 }); if (e) sign(F, f, 'n26', f.L / 2, .57, 4.03, 2.4);
    } else plain(k, f, 0, H, '#94785c');
  }
  top(k, R, H, { wall: c, seed: 113 });
}

function n40(F) {
  const { k } = F, H = 34.7, c = '#c9bfa9', green = '#5d7a68', R = RINGS.n40;
  for (const f of sides(R)) {
    const e = faces(f, 77), s = faces(f, 178, 8);
    if (!e && !s) { plain(k, f, 0, H, '#a39782'); continue; }
    const n = e ? 4 : 3, W = f.L / n;
    if (k.lod > 1) plain(k, f, 0, 14.2, c, { bay: W, floor: 14, win: [.7, .84], finish: SURF.NONE });
    else {
      for (let i = 0; i < n; i++) {
        const a = i * W + .6, b = (i + 1) * W - .6, door = e && i === 1;
        if (k.lod) k.wall(f.p(a, -.34), f.p(b, -.34), 0, 3.9, { wall: '#2c3835', glass: GLASS, refl: .3, bay: (b - a) / 3, floor: 3.9, win: [.92, .84], recess: .06, bars: [0, 1], metal: .4 }, 0, i);
        else shop(F, f, a, b, { y1: 3.9, set: -.34, depth: 4.4, cols: 3, doors: door ? [(a + b) / 2] : [], plinth: .7, bar: '#2c3835', theme: i === 2 ? null : lobby('#6c5138', 1), wall: '#ddd5c4', back: '#cfc4ae', seed: 121 + i });
        slab(k, f, a, b, 3.9, 4.7, -.36, -.14, green, { left: false, right: false, finish: SURF.COPPER }); tall(k, f, a, b, 4.7, 12.6, 2, { bar: '#3b5047', spandrel: green, band: 1.1, set: -.3, studs: 5, finish: SURF.COPPER });
        if (e && i === 2 && !k.lod) sign(F, f, 'lease', (a + b) / 2, -.27, 1.9, 1.5);
      }
      for (let i = 0; i <= n; i++) pilaster(k, f, Math.min(f.L - .6, Math.max(.6, i * W)), 1.2, 0, 12.9, .3, c, { flutes: 5, capital: 1.25, base: .9 });
    }
    line(k, f, 12.9, .75, .34, c, { back: -.36 }); line(k, f, 13.65, .55, .2, '#beb39c', { back: -.3 }); line(k, f, 14.1, .3, .7, c, { ends: true });
    cut(k, f, { y0: 14.2, y1: H, cols: pairs(f, n, 1.75, 1.3), rows: [...floors(4, 15.5, 3.5, 2.15), { y: 30, h: 2.5, rise: .6, trim: null, hood: '#b3a890' }], colour: c, trim: '#b3a890', bars: [0, 1], lintel: .2 });
    line(k, f, 29, .3, .2, '#b3a890'); crown(k, f, H + .6, c, { dent: .4, every: 1, out: .95, h: 1.4 }); if (e && k.lod < 2) banner(k, f, f.L * .5, 14.6, 7);
  }
  top(k, R, H, { wall: c, seed: 123 });
}

function stone(F) {
  const { k } = F, H = 45, c = '#c5b08c', t = '#b39d79', R = RINGS.stone;
  for (const f of sides(R)) {
    const w = faces(f, 257, 10), n = faces(f, 346, 9) && f.L > 20, e = faces(f, 73, 10);
    if (!w && !n && !e) { if (f.L > 9) plain(k, f, 0, H, '#a8977a', { bay: 3.5, floor: 3.8 }); else cut(k, f, { y0: 0, y1: H, cols: [[f.L / 2, Math.min(1.2, f.L * .4)]], rows: floors(10, 5.5, 3.8, 2.1), colour: c, trim: t }); continue; }
    const b = w ? 7 : n ? 9 : 6, W = f.L / b;
    if (k.lod > 1) plain(k, f, 0, 9.8, c, { bay: W, floor: 9.8, win: [.55, .7] });
    else {
      for (let i = 0; i < b; i++) {
        const a = i * W + .95, d = (i + 1) * W - .95;
        if (!k.lod && !(w && i === b - 1) && !(n && i === b - 1)) shop(F, f, a, d, { y1: 4.3, set: -.5, depth: 4.2, cols: 2, doors: i === (w ? 3 : 4) ? [(a + d) / 2] : [], bar: '#2b2f31', theme: i % 3 ? lobby('#7b5d41', 1) : office('#6a4b3a'), wall: '#d8cbb4', seed: 131 + i, plinth: .6 }); else k.wall(f.p(a, -.3), f.p(d, -.3), 0, 4.3, { wall: '#2b2f31', glass: GLASS, refl: .35, bay: d - a, floor: 4.3, win: [.92, .88], recess: .05, bars: [1, 1] }, 0, i);
      }
      pier(k, f, b, 0, f.L, 1.9, 0, 4.3, c, { out: .2, step: .7 }); for (let i = 0; i <= b; i++) slab(k, f, Math.max(0, i * W - .95), Math.min(f.L, i * W + .95), 0, 4.3, -.55, .1, t, { top: false, bottom: false });
      cut(k, f, { y0: 4.3, y1: 9.8, cols: spread(f, b, W - 2.1), rows: [arch(W - 2.1, 5, 3.9, { hood: t, bars: [1, 1] })], colour: c });
      line(k, f, 4.3, .3, .3, t); line(k, f, 9.4, .5, .42, t, { ends: true });
    }
    cut(k, f, { y0: 9.8, y1: H, cols: pairs(f, b, 1.8, 1.25), rows: [...floors(7, 11, 3.65, 2.2), { ...arch(1.25, 37, 3.1), hood: t, bars: [0, 2] }, { y: 41.4, h: 1.5 }], colour: c, trim: t, bars: [0, 1], lintel: .22 });
    for (const y of [13.9, 35.9, 40.6]) line(k, f, y, .3, .2, t); crown(k, f, H + .8, t, { dent: .5, every: 1.2, out: 1.25, h: 1.7 });
  }
  top(k, R, H, { wall: c, seed: 133, units: 5 });
}

function tower(F) {
  const { k } = F, H = 150, B = 9.4, mid = middle(TOWER), skin = { wall: '#3a4953', glass: '#2c4150', refl: .74, bay: 1.6, floor: 3.9, win: [.95, .8], recess: .03, bars: [0, 0], metal: .7 };
  const r = [...bow(TOWER[0], TOWER[1], 1.5, 6, mid), ...bow(TOWER[1], TOWER[2], 0, 1, mid), ...bow(TOWER[2], TOWER[3], 1.5, 6, mid), ...TOWER.slice(3)];
  k.prism(r, B, H, skin, '#6f7678'); k.prism(inset(tidy([[42.7, 149.6], [47.7, 170.9], [72.4, 165], [66.8, 143.3]]), .2), H, 156, { ...skin, glass: '#35444d' }, '#7c8284');
  if (k.lod < 2) { k.cap(r, B, '#4b5459', 0, true); for (const y of [B, H - .5]) { const q = tidy(r); q.forEach((p, i) => { const f = frame(p, q[(i + 1) % q.length]); if (f.L > .1) slab(k, f, 0, f.L, y, y + .5, 0, .14, '#8b979c', { metal: true, left: false, right: false }); }); } }
  for (const f of sides(TOWER)) {
    if (faces(f, 256, 12) && f.L > 9) {
      fronts(k, F, f, { iron: true, bays: 4, head: 4.7, top: B, colour: '#4b585f', pier: .85, panes: 3, doors: f.a[1] < 160 ? [1] : [2], themes: [lobby('#8a6b4c', 2)], wall: '#d9d7d0', back: '#8a6b4c', floor: '#b7b1a6', pierColour: '#a7aeb0', seed: 141, depth: 4 });
      if (k.lod < 2 && f.a[1] < 160) { const a = f.L * .1, b = f.L * .62; slab(k, f, a, b, 4.75, 5.35, .35, .6, '#23292c', { metal: true, rear: true }); for (const t of [a + .15, b - .15]) beam(k, f.at(t, 0, 5.05), f.at(t, .4, 5.05), .12, '#23292c', { metal: true }); sign(F, f, 'state53', (a + b) / 2, .62, 5.05, 3.8); }
    } else plain(k, f, 0, B, '#4b585f', { finish: 0, metal: .6, glass: '#2c4150', refl: .6, bay: 2.9, floor: 4.7, win: [.9, .88], recess: .1, bars: [1, 0] });
  }
  if (k.lod > 1) return;
  const f = sides(TOWER).find(q => faces(q, 256, 12) && q.a[1] > 165 && q.L > 9);
  if (f) for (const t of [2.2, 7.6, 13]) { const p = f.p(t, .95); k.box(...p, 1.7, .6, 0, .62, '#3c4143', { rot: f.rot }); for (const d of [-.5, 0, .5]) { const q = f.p(t + d, .95); shrub(k, q[0], q[1], .3, .55, ['#577a42', '#6c8a49', '#48663a'][Math.round(d * 2) + 1], { y: .58, seed: t + d, leaves: 9 }); } }
}

function exchange(F) {
  const { k } = F, H = 34.7, c = '#b59b78', s = '#cbbfa6', R = RINGS.exchange;
  for (const f of sides(R)) {
    const w = faces(f, 257, 10) && f.a[0] < 42 && f.L > 20, n = faces(f, 343, 8) && f.L > 20, so = faces(f, 163, 8) && f.a[0] < 60 && f.L > 14;
    if (!w && !n && !so) { plain(k, f, 0, H, '#a58c6b', { bay: 3.2, floor: 3.7 }); continue; }
    const b = Math.round(f.L / 4.6), W = f.L / b;
    fronts(k, F, f, { bays: b, head: 3.9, upper: false, colour: s, bar: '#2d3133', pier: 1.3, panes: 2, doors: w ? [2] : [1], themes: [office('#35607f'), lobby('#70543b', 1), teller('#2b5b7f')], solid: [b - 1, ...(w ? [0] : [])], wall: '#d9d1c2', plinth: .7, seed: 151, depth: 4 });
    if (k.lod < 2) { pier(k, f, b, 0, f.L, 1.3, .1, 3.9, s, { out: .18, step: .62 }); cut(k, f, { y0: 4.85, y1: 9.3, cols: spread(f, b, 2.5), rows: [arch(2.5, 5.2, 3.5, { hood: '#b8ab91', bars: [1, 1] })], colour: s }); line(k, f, 9, .42, .34, s, { ends: true }); }
    else plain(k, f, 4.85, 9.3, s, { bay: W, floor: 4.4, win: [.55, .7] });
    cut(k, f, { y0: 9.3, y1: H, cols: pairs(f, b, 1.7, 1.15), rows: [...floors(6, 10.5, 3.5, 2.05), { y: 31.6, h: 1.6 }], colour: c, trim: s, bars: [0, 1], lintel: .24 });
    for (const y of [13.2, 30.9]) line(k, f, y, .3, .16, s); crown(k, f, H + .5, s, { dent: .36, every: .9, out: .85, h: 1.2 });
    if (w && !k.lod) for (const i of [1, 4]) sign(F, f, 'office', (i + .5) * W, -.27, 2.1, 1.25);
  }
  top(k, R, H, { wall: c, seed: 153, units: 5 });
}

function twelve(F) {
  const { k } = F, H = 29, c = '#d2c9b6', brass = '#a98443', R = RINGS.twelve;
  for (const f of sides(R)) {
    const w = faces(f, 257, 10), e = faces(f, 75, 10);
    if (e) { plain(k, f, 0, H, '#ab9f8a'); continue; }
    const b = w ? 3 : 8, W = f.L / b;
    fronts(k, F, f, { bays: b, head: 4.2, top: 8.3, colour: c, bar: brass, pier: .8, panes: 3, doors: w ? [1] : [4], themes: [lobby('#5f4632', 1), office('#8b2d2f')], solid: w ? [0] : faces(f, 163, 10) ? [0] : [b - 1], wall: '#e4ddcf', back: '#8a6a49', floor: '#918572', seed: 161, depth: 3.8 });
    cut(k, f, { y0: 8.3, y1: H, cols: spread(f, b, W * .56), rows: [...floors(5, 9.4, 3.4, 2.25), { y: 26.3, h: 1.5 }], colour: c, trim: '#bdb39e', bars: [2, 1], sash: '#4b4434', lintel: .18 });
    for (const y of [25.6]) line(k, f, y, .28, .2, '#bdb39e'); crown(k, f, H + .5, '#c6bca8', { dent: .3, every: .8, out: .7 });
    if (w) { sign(F, f, 'twelve', f.L / 2, .2, 4.62, 9.6); blade(F, f, 'leaseb', f.L - .7, 12, .8, 3.5, '#b3262b'); }
  }
  top(k, R, H, { wall: c, seed: 163 });
}

function n99(F) {
  const { k } = F, H = 47, c = '#c6bba4', s = '#d0c6b1', R = RINGS.n99;
  for (const f of sides(R)) {
    const big = faces(f, 229, 10) || faces(f, 343, 8) && f.L > 50 || faces(f, 195, 8);
    if (f.L < 3.4) { slab(k, f, 0, f.L, 0, H, -.2, 0, c, { left: false, right: false }); continue; }
    const b = Math.max(1, Math.round(f.L / 5)), W = f.L / b, street = !faces(f, 75, 10) && !faces(f, 253, 8);
    if (!street) { plain(k, f, 0, H, '#a99e88'); continue; }
    if (big && !k.lod) fronts(k, F, f, { bays: b, head: 4, top: 8.4, colour: s, bar: '#2c3032', pier: 1.3, panes: 2, doors: faces(f, 229, 10) ? [1] : [3], themes: [office('#4d2b82'), market, office('#35607f')], solid: [0, b - 1], wall: '#e2dccd', plinth: .8, seed: 171, depth: 4 });
    else if (k.lod > 1) plain(k, f, 0, 8.4, s, { bay: W, floor: 4.2, win: [.66, .74] });
    else { k.wall(f.a, f.b, 0, 8.4, { wall: s, glass: GLASS, refl: .35, bay: W, floor: 4.2, win: [.68, .76], recess: .22, bars: [1, 1] }, 0, 4); }
    cut(k, f, { y0: 8.4, y1: H, cols: f.L > 4.5 ? pairs(f, b, 1.75, 1.25) : [[f.L / 2, 1.3]], rows: [{ y: 9.1, h: 2 }, ...floors(7, 13.3, 3.6, 2.1), { y: 39, h: 2.1 }, { y: 42.7, h: 1.9 }], colour: c, trim: s, bars: [0, 1], lintel: .2 });
    for (const y of [12, 38.1]) line(k, f, y, .5, .3, s, { ends: true }); crown(k, f, H + .6, s, { dent: .4, every: 1.1, out: .9, h: 1.3 });
    if (faces(f, 229, 10)) { sign(F, f, 'fedex', W * .5, .12, 4.45, 3.4); sign(F, f, 'fedex', W * 2.5, .12, 4.45, 3.4); if (!k.lod) for (let i = 0; i < b; i++) for (let j = 0; j < 4; j++) { const p = f.p(i * W + 1 + j * (W - 2) / 3, .25); shrub(k, p[0], p[1], .24, .34, ['#577a42', '#8c4a5a'][j % 2], { y: .78, seed: i * 5 + j, leaves: 8 }); } }
  }
  top(k, R, H, { wall: c, seed: 173, units: 6 });
}

function n121(F) {
  const { k } = F, H = 38.1, c = '#a58a6c', s = '#cdc4b2', R = RINGS.n121;
  for (const f of sides(R)) {
    const e = faces(f, 76, 10), n = faces(f, 352, 10);
    if (!e && !n) { plain(k, f, 0, H, '#97805f'); continue; }
    const b = e ? 6 : 3, W = f.L / b;
    fronts(k, F, f, { bays: b, head: 3.8, top: 8.2, colour: s, bar: '#2c3134', pier: .8, panes: 2, doors: e ? [3] : [1], themes: [teller('#1473d2')], solid: e ? [b - 1] : [0], wall: '#e7e5df', back: '#dfe7ee', floor: '#8f8a82', plinth: .55, seed: 181 });
    cut(k, f, { y0: 8.2, y1: H, cols: pairs(f, b, 1.75, 1.2), rows: [...floors(7, 9.3, 3.45, 2), { y: 33.9, h: 2 }], colour: c, trim: s, bars: [0, 1], lintel: .22 });
    for (const y of [32.9]) line(k, f, y, .3, .18, s); crown(k, f, H + .5, s, { dent: .34, every: .9, out: .8, h: 1.1 });
    if (k.lod < 2) for (let i = 0; i < b; i++) { cloth(k, f, i * W + .34, (i + 1) * W - .34, 4.15, { colour: '#1473d2', drop: .8 }); if (i % 2) sign(F, f, 'chase', (i + .5) * W, 1.17, 3.2, 1.05); }
  }
  top(k, R, H, { wall: c, seed: 183 });
}

function n34(F) {
  const { k } = F, H = 41.4, c = '#cabfa9', s = '#b9ad96', R = RINGS.n34;
  for (const f of sides(R)) {
    if (!faces(f, 77, 10)) { plain(k, f, 0, H, '#aa9f8a'); continue; }
    const b = 5, W = f.L / b;
    for (let i = 0; i < b && k.lod < 2; i++) {
      const m = (i + .5) * W, a = m - 1.6, d = m + 1.6, door = i === 1;
      if (door) { portal(k, f, m, { w: 2, h: 3.35, deep: .5, leaf: '#b08a45', frame: '#8a6a34', surround: s, metal: .75, glass: '#4c4a3b' }); for (const [u, v, y] of [[a - .05, m - 1.3, 0], [m + 1.3, d + .05, 0], [m - 1.34, m + 1.34, 3.65]]) slab(k, f, u, v, y, 4.5, -.3, 0, c, { finish: SURF.LIMESTONE, top: false }); if (!k.lod) for (const e of [-1.52, 1.52]) { slab(k, f, m + e - .09, m + e + .09, 2.3, 3.3, .05, .22, '#f0e5c9', { lo: 1.2, hi: 1.2 }); for (const y of [2.22, 3.3]) slab(k, f, m + e - .12, m + e + .12, y, y + .1, .02, .25, '#8a6a34', { metal: true }); } sign(F, f, 'n34', m, .04, 4.22, 3); }
      else if (!k.lod) shop(F, f, a, d, { y1: 4.3, set: -.32, depth: 4, cols: 2, plinth: 1, doors: [], bar: '#2f3436', theme: i === 3 ? null : office('#54666b'), wall: '#ddd7ca', seed: 191 + i });
      else k.wall(f.p(a, -.3), f.p(d, -.3), 0, 4.3, { wall: '#2f3436', glass: GLASS, refl: .35, bay: 1.6, floor: 4.3, win: [.9, .74], recess: .05, bars: [0, 1] }, 0, i);
      slab(k, f, a, d, door ? 4.5 : 4.3, 5, -.34, -.06, '#3a4042', { left: false, right: false }); tall(k, f, a, d, 5, 7.3, 1, { bar: '#2f3436', panes: 4, set: -.3 });
      if (!k.lod) for (const e of [-.9, 0, .9]) { const p = f.p(m + e, .03); for (const [r, o] of [[.3, .05], [.17, .1]]) { const n = 12, P = Array.from({ length: n }, (_, j) => f.at(m + e + Math.cos(j / n * 6.283) * r, o, 8.35 + Math.sin(j / n * 6.283) * r)); quad(k, P, [tone(k, r > .2 ? '#a2957d' : '#ded4bf')], [f.n[0], 0, f.n[1]]); } }
    }
    if (k.lod > 1) plain(k, f, 0, 9.2, c, { bay: W, floor: 4.6, win: [.66, .7] });
    else { for (let i = 0; i <= b; i++) { const a = i ? (i - .5) * W + 1.6 : 0, d = i < b ? (i + .5) * W - 1.6 : f.L; slab(k, f, a, d, 0, 7.3, -.4, 0, c, { top: false, bottom: false }); } k.wall(f.a, f.b, 7.3, 9.2, { wall: c, blank: true }); line(k, f, 0, 1, .1, '#8d8578', { back: 0 }); line(k, f, 9, .3, .22, s); }
    cut(k, f, { y0: 9.2, y1: H, cols: pairs(f, b, 2, 1.45), rows: [{ y: 10, h: 2.2 }, ...floors(7, 13.6, 3.5, 2.15), { y: 38.3, h: 1.7 }], colour: c, trim: s, bars: [0, 1], lintel: .16 });
    for (const y of [12.8, 37.4]) line(k, f, y, .26, .2, s); crown(k, f, H + .6, s, { dent: .36, every: 1, out: .9, h: 1.3 });
    if (k.lod < 2) { const a = W * 3.05, d = W * 4.95; slab(k, f, a, d, 4.95, 5.07, 0, 1, '#1d2022', { metal: true }); for (const y of [5.5, 5.95]) { beam(k, f.at(a, 1, y), f.at(d, 1, y), .05, '#1d2022', { metal: true }); for (const t of [a, d]) beam(k, f.at(t, 0, y), f.at(t, 1, y), .05, '#1d2022', { metal: true }); } if (!k.lod) for (let t = a; t < d; t += .26) beam(k, f.at(t, 1, 5.05), f.at(t, 1, 5.95), .03, '#1d2022', { metal: true }); for (const t of [a + .3, d - .3]) beam(k, f.at(t, 0, 4.1), f.at(t, .9, 4.95), .09, '#1d2022', { metal: true }); }
    sign(F, f, 'n121', W * 4.5, -.24, 3.9, .9);
  }
  top(k, R, H, { wall: c, seed: 193 });
}

function n30(F) {
  const { k } = F, H = 24.6, c = '#d0c6b2', s = '#bbb099', R = RINGS.n30;
  for (const f of sides(R)) {
    if (!faces(f, 73, 10)) { plain(k, f, 0, H, '#aca18c'); continue; }
    const g = f.L - 5.2;
    fronts(k, F, f, { t0: .9, t1: g - .9, bays: 3, head: 7.1, upper: false, colour: '#b9c1c4', bar: '#aab3b7', pier: .35, panes: 2, doors: [1], themes: [office('#2f6f95')], wall: '#eef0f0', back: '#3f7fa8', floor: '#b5b2aa', plinth: .25, seed: 201 });
    if (k.lod < 2) {
      for (const t of [.45, g - .45]) pilaster(k, f, t, .9, 0, 8.1, .28, c, { flutes: 3, capital: 1, base: .9 });
      k.wall(f.p(g), f.p(g + 1.5), 0, 8.05, { wall: c, blank: true }); k.wall(f.p(f.L - 1.5), f.b, 0, 8.05, { wall: c, blank: true }); k.wall(f.p(g + 1.5), f.p(f.L - 1.5), 4, 8.05, { wall: c, blank: true });
      k.wall(f.p(g + 1.5, -.7), f.p(f.L - 1.5, -.7), 0, 3.2, { wall: '#2a2c2e', glass: '#4b5652', refl: .35, bay: 1.1, floor: 3.2, win: [.84, .86], recess: .04, bars: [0, 1], metal: .6 }, 0, 2); slab(k, f, g + 1.5, f.L - 1.5, 3.2, 4, -.7, .05, '#2a2c2e'); for (const t of [g + 1.5, f.L - 1.5]) { const q = frame(f.p(t, -.7), f.p(t, 0)); k.wall(q.a, q.b, 0, 3.2, s); k.wall(q.b, q.a, 0, 3.2, s); }
      sign(F, f, 'n30', f.L - 2.6, .18, 3.6, 2.1); for (const t of [g + .8, f.L - .8]) { if (!k.lod) slab(k, f, t - .09, t + .09, 2, 3.6, .04, .16, '#33383b', { metal: true }); sign(F, f, 'n127', t, .17, 1.55, .5); } blade(F, f, 'schwab', g - 1.4, 5.5, .8, 3.7, '#17191b');
    } else plain(k, f, 0, 8.05, c, { bay: 5, floor: 8, win: [.7, .8] });
    line(k, f, 8.05, .5, .3, s); line(k, f, 8.5, .22, .5, c, { ends: true });
    cut(k, f, { y0: 8.5, y1: H, cols: spread(f, 6, 1.9), rows: floors(4, 9.8, 3.55, 2.2), colour: c, trim: s, bars: [1, 1], lintel: .2 }); crown(k, f, H + .5, s, { dent: .32, every: .85, out: .7 });
  }
  top(k, R, H, { wall: c, seed: 203 });
}

function n145(F) {
  const { k } = F, H = 34.7, c = '#dddbd3', s = '#c9c6bc', green = '#55695c', R = RINGS.n145;
  for (const f of sides(R)) {
    if (!faces(f, 64, 10)) { plain(k, f, 0, H, '#b7b4aa'); continue; }
    const x = 1.8, w = 9.4, rest = x + w + 1.6;
    if (k.lod > 1) plain(k, f, 0, H, c, { bay: 3.2, floor: 3.6, win: [.45, .6], finish: 0 });
    else {
      courses(k, f, 0, f.L, 0, .9, '#a9a79e', { step: .9, out: .14 });
      for (const [t0, t1, cols] of [[0, rest + .5, [0, 1, 2].map(i => [x + w * (i + .5) / 3, 2])], [rest + 2.3, f.L, [0, 1, 2].map(i => [rest + 4.7 + i * 2.9, 1.8])]]) { cut(k, f, { t0, t1, y0: 0, y1: 5, cols, rows: [{ y: 1.3, h: 2.5 }], colour: c, trim: s, bars: [1, 2], set: .42, sash: '#23282a' }); if (!k.lod) for (const [q, v] of cols) { for (let t = q - v / 2 + .15; t < q + v / 2; t += .19) slab(k, f, t - .014, t + .014, 1.3, 3.8, -.13, -.1, '#1f2325', { metal: true, top: false, bottom: false }); for (const y of [1.65, 2.55, 3.45]) slab(k, f, q - v / 2, q + v / 2, y, y + .045, -.14, -.09, '#1f2325', { metal: true, left: false, right: false }); } } slab(k, f, rest + .45, rest + 2.35, 3.5, 5, -.3, 0, c, { finish: SURF.LIMESTONE, top: false });
      if (!k.lod) for (const [a, b] of [[0, x + .4], [x + w - .3, rest + .1], [rest + 2.7, rest + 3.6], [f.L - 1, f.L]]) courses(k, f, a, b, .9, 4.6, c, { step: .74, out: .1 });
      portal(k, f, rest + 1.4, { w: 1.6, h: 3.1, leaf: '#4a3b2a', surround: s }); sign(F, f, 'n145', rest + 3.15, .13, 2.6, .55);
      line(k, f, 4.6, .4, .3, s, { ends: true });
      const cols = [0, 1, 2].map(i => [rest + 1.4 + i * 4, 1.4]).flatMap(([t]) => [[t - .9, 1.25], [t + 1, 1.25]]);
      cut(k, f, { t0: x + w, y0: 5, y1: 20.6, cols, rows: floors(4, 5.9, 3.7, 2.3), colour: c, trim: s, bars: [2, 2], sash: '#2f3a35', lintel: .2 }); k.wall(f.a, f.p(x), 5, 20.6, { wall: c, blank: true });
      tall(k, f, x, x + w, 5, 20, 4, { bar: '#3c4d44', spandrel: green, band: 1.05, set: -.3, panes: 3, studs: 9, finish: SURF.COPPER }); slab(k, f, x, x + w, 20, 20.6, -.3, 0, green, { left: false, right: false, finish: SURF.COPPER }); for (const t of [x, x + w]) { const q = frame(f.p(t, -.3), f.p(t, 0)); k.wall(q.a, q.b, 5, 20, s); k.wall(q.b, q.a, 5, 20, s); }
      line(k, f, 20.6, .4, .45, s, { ends: true });
      cut(k, f, { y0: 20.9, y1: H, cols: pairs(f, 6, 1.9, 1.25), rows: floors(4, 21.8, 3.3, 1.95), colour: c, trim: s, bars: [2, 2], sash: '#2f3a35', lintel: .18 }); crown(k, f, H + .5, s, { dent: .36, every: .95, out: .85, h: 1.2 });
      for (const t of [rest - .2, rest + 3]) banner(k, f, t, 5.5, 6.4); sign(F, f, 'avail', .95, .03, 7.4, 1.15);
    }
  }
  top(k, R, H, { wall: c, seed: 213 });
}

function n159(F) {
  const { k } = F, H = 24.6, B = 5.4, c = '#a79d8d', glass = '#33322e', R = RINGS.n159, n = 5, h = (H - B) / n;
  for (const f of sides(R)) {
    if (faces(f, 261, 9) || faces(f, 347, 9)) { plain(k, f, 0, H, '#948b7d', { finish: SURF.CONCRETE }); continue; }
    const b = Math.max(1, Math.round(f.L / 4.2)), W = f.L / b;
    if (k.lod > 1) { plain(k, f, 0, H, c, { finish: SURF.CONCRETE, glass, bay: W, floor: h, win: [.84, .74] }); continue; }
    for (let i = 0; i < b; i++) {
      const a = i * W + .25, d = (i + 1) * W - .25;
      if (!k.lod && f.L > 9 && !(faces(f, 52, 8) ? i === 0 : i === b - 1)) shop(F, f, a, d, { y1: 4.6, set: -.9, depth: 4, cols: 2, doors: faces(f, 52, 8) && i === 1 || i === 4 ? [(a + d) / 2] : [], bar: '#3a3733', theme: teller('#3c7a3a'), wall: '#e5e2d8', back: '#dfe5dc', seed: 221 + i, plinth: .2, transom: 2.8 }); else k.wall(f.p(a, -.9), f.p(d, -.9), 0, 4.6, { wall: '#3a3733', glass, refl: .45, bay: W / 2, floor: 4.6, win: [.93, .92], recess: .04, bars: [0, 1], metal: .6 }, 0, i);
      tall(k, f, a, d, B, H - .8, n, { bar: '#3a3733', spandrel: '#4a463f', band: .95, set: -.5, panes: 3, glass });
    }
    slab(k, f, 0, f.L, 4.6, B, -.95, .12, c, { finish: SURF.CONCRETE, left: false, right: false });
    for (let j = 1; j < n; j++) slab(k, f, 0, f.L, B + j * h - .22, B + j * h + .22, -.5, .1, c, { finish: SURF.CONCRETE, left: false, right: false });
    for (let i = 0; i <= b; i++) slab(k, f, Math.max(0, i * W - .28), Math.min(f.L, i * W + .28), 0, H, -.9, .3, c, { finish: SURF.CONCRETE, top: false, bottom: false, lo: .86 });
    slab(k, f, 0, f.L, H - .8, H + .5, -.5, .35, c, { finish: SURF.CONCRETE, left: true, right: true });
    if (faces(f, 52, 8)) { sign(F, f, 'fidelity', f.L - W * .5 - .1, .32, 5, 3); const g = frame(f.p(f.L - .5, .35), f.p(f.L - .5, 1.6)); slab(k, g, 0, 1.25, 0, 8.8, -.28, .28, '#1b1e21', { rear: true, metal: true }); if (k.lod < 2) { F.s.on(g, 'square', .62, .3, 5.4, 1); F.s.on(g, 'square', .62, -.3, 5.4, 1, true); } }
  }
  top(k, R, H, { wall: c, seed: 223 });
}

function n211(F) {
  const { k } = F, H = 38.1, c = '#d8d1c0', s = '#c6bda9', dark = '#3b322b', R = RINGS.n211;
  for (const f of sides(R)) {
    const e = faces(f, 51, 8), so = faces(f, 132, 8), no = faces(f, 329, 8);
    if (!e && !so && !no) { plain(k, f, 0, H, '#aea590'); continue; }
    const b = e ? 5 : 4, W = f.L / b;
    if (k.lod > 1) plain(k, f, 0, 9.4, c, { bay: W, floor: 4.7, win: [.74, .8], finish: 0 });
    else {
      for (let i = 0; i < b; i++) {
        const a = i * W + .72, d = (i + 1) * W - .72, gate = e && i === 1, tail = so && i === b - 1 || no && i === 0 || so && i === 0;
        if (gate) { const m = (a + d) / 2; portal(k, f, m, { w: 1.8, h: 3.3, deep: .55, leaf: '#5d4a33', surround: c, out: .14, band: .4 }); for (const [u, v, y] of [[a, m - 1.28, 0], [m + 1.28, d, 0], [m - 1.3, m + 1.3, 3.68]]) slab(k, f, u, v, y, 5.3, -.3, -.02, s, { finish: SURF.LIMESTONE, top: false }); if (!k.lod) for (const q of [-1.62, 1.62]) { slab(k, f, m + q - .05, m + q + .05, 2.2, 2.5, 0, .2, '#2b2e30', { metal: true }); slab(k, f, m + q - .12, m + q + .12, 2.5, 3.1, .06, .28, '#efe3c6', { lo: 1.1, hi: 1.1 }); slab(k, f, m + q - .15, m + q + .15, 3.1, 3.2, .03, .31, '#2b2e30', { metal: true }); } sign(F, f, 'n211', m + 1.66, .02, 2.9, .5); sign(F, f, 'cbuild', m, .02, 4.75, 3.6); }
        else if (!k.lod && !tail) shop(F, f, a, d, { y1: 4.2, set: -.32, depth: 4.2, cols: 3, doors: e && i === 2 || so && i === 1 ? [(a + d) / 2] : [], bar: dark, theme: i === 0 || so ? bistro : lobby('#6f543c', 1), wall: '#e6dfd0', back: '#c9b998', seed: 231 + i, plinth: .55 });
        else k.wall(f.p(a, -.2), f.p(d, -.2), 0, 4.2, { wall: dark, glass: '#3c4f4a', refl: .35, bay: (d - a) / 3, floor: 4.2, win: [.93, .86], recess: .05, bars: [0, 1], metal: .5 }, 0, i);
        if (!gate) { slab(k, f, a, d, 4.2, 5.3, -.34, .02, dark, { left: false, right: false }); if (!k.lod) { slab(k, f, a + .25, d - .25, 4.42, 5.08, .02, .06, '#54483e'); for (let t = a + .1; t < d - .1; t += .3) slab(k, f, t, t + .17, 5.14, 5.26, .02, .05, '#6c5d4f'); } }
        tall(k, f, a, d, 5.3, 8.1, 1, { bar: dark, panes: 3, set: -.28 });
      }
      for (let i = 0; i <= b; i++) { const t = Math.min(f.L - .72, Math.max(.72, i * W)); pilaster(k, f, t, 1.44, 0, 8.4, .22, c, { capital: 1.15, base: 1 }); if (!k.lod) courses(k, f, t - .72, t + .72, 1, 7.1, c, { step: .6, out: .27 }); }
    }
    line(k, f, 8.3, .6, .32, s, { back: -.34 }); line(k, f, 8.9, .5, .62, c, { ends: true });
    if (!k.lod) for (let t = .3; t < f.L; t += .55) slab(k, f, t, t + .3, 8.55, 8.85, .32, .42, c);
    cut(k, f, { y0: 9.4, y1: H, cols: pairs(f, b, 2.35, 1.75), rows: [{ y: 10.1, h: 2.3 }, ...floors(6, 13.8, 3.5, 2.3), { y: 35, h: 1.5 }], colour: c, trim: s, bars: [1, 1], lintel: .16, sash: '#3a3a36' });
    for (const y of [12.9, 34.2]) line(k, f, y, .36, .26, s);
    if (!k.lod) for (let i = 0; i <= b; i++) { const t = Math.min(f.L - .5, Math.max(.5, i * W)); slab(k, f, t - .28, t + .28, 10.6, 12.6, 0, .18, s, { lo: .7 }); slab(k, f, t - .17, t + .17, 9.9, 10.6, 0, .12, s, { lo: .7 }); }
    crown(k, f, H + .7, c, { dent: .42, every: 1, out: 1.1, h: 1.6 });
    if (e || so) sign(F, f, 'bagels', e ? W * .5 : f.L - W * .5, e ? -.28 : -.17, 2.7, 1.6);
  }
  top(k, R, H, { wall: c, seed: 233 });
}

const curved = (() => { const out = [], n = [5, 6, 5, 6]; HIGH.forEach((p, i) => { const q = HIGH[(i + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], a = [p[0] + u[0] * 2.4, p[1] + u[1] * 2.4], b = [q[0] - u[0] * 2.4, q[1] - u[1] * 2.4], r = along(a, b, n[i]); for (let j = 0; j < n[i]; j++) out.push(...bow(r[j], r[j + 1], 1.05, 4, CORE)); out.push(b); }); return out; })();
function high(F) {
  const { k } = F, H = 120, B = 10.6, c = '#cdc8bd', skin = { wall: c, finish: SURF.LIMESTONE, glass: '#293946', refl: .5, bay: 1.9, floor: 3.9, win: [.78, .56], recess: .34, bars: [1, 0] };
  k.prism(k.lod > 1 ? HIGH : curved, B, H, k.lod > 1 ? { ...skin, bay: 3.6 } : skin, '#8d8a83'); k.prism(inset(tidy(HIGH), 7), H, H + 5, { wall: '#8c8f8f', blank: true }, '#7b7e7e');
  const base = inset(tidy(HIGH), 1.5);
  if (k.lod > 1) return k.prism(base, 0, B, { wall: '#24292c', glass: '#1f2b32', refl: .6, bay: 3, floor: 5.3, win: [.94, .9], metal: .6 }, false);
  k.cap(curved, B, '#8e8a80', 0, true);
  const q = tidy(curved); q.forEach((p, i) => { const f = frame(p, q[(i + 1) % q.length]); slab(k, f, 0, f.L, B, B + .7, -.02, .14, '#bab4a7', { left: false, right: false }); });
  for (const f of sides(base)) {
    const e = faces(f, 54, 14), s = faces(f, 141, 14), n = faces(f, 309, 14), b = Math.round(f.L / 5.4), W = f.L / b;
    fronts(k, F, f, { iron: true, bays: b, head: 5, top: B - .1, colour: '#23282b', bar: '#23282b', pier: .5, panes: 3, doors: e ? [Math.floor(b / 2)] : [2], themes: s ? [teller('#1c7a4c')] : [lobby('#9a7350', 2), office('#3f5a68')], solid: [0, b - 1], wall: '#e3e1da', back: '#b98f63', floor: '#c5c0b5', glass: '#26343c', plinth: .2, seed: 241, depth: 4.4 });
    const gap = (f.L + 3) / Math.round((f.L + 3) / 7.6), mid = j => gap * (j + .5) - 1.5, last = Math.round((f.L + 3) / 7.6) - 1;
    if (e || n) { const t = mid(e ? last : 0); slab(k, f, t - 3, t + 3, 5.25, 5.45, 0, 1.3, '#2b3033', { metal: true }); sign(F, f, 'high', t, 1.32, 6.1, 4.6); }
    if (s || e) { const t = mid(s ? last : 0); slab(k, f, t - 3, t + 3, 5.05, 5.8, .05, .2, '#1f6b45', { metal: true }); sign(F, f, 'citizens', t, .22, 6.5, 4.6); }
  }
  for (const f of sides(HIGH)) { const n = Math.round(f.L / 7.6); for (let i = 0; i <= n; i++) { const p = f.p(Math.min(f.L - 2.2, Math.max(2.2, f.L * i / n)), -.75); k.cyl(...p, .62, .62, 0, .5, '#9b978d', { seg: 18 }); k.cyl(...p, .52, .52, .5, B, c, { seg: 18, cap: false, finish: SURF.LIMESTONE }); if (!k.lod) for (const y of [.5, B - .5]) k.cyl(...p, .6, .6, y, y + .22, '#a9a59a', { seg: 18, finish: SURF.LIMESTONE }); } }
}

function n230(F) {
  const { k } = F, H = 45, c = '#a0523c', s = '#7d3e2e', base = '#1f2224', gold = '#b8913f', R = RINGS.n230;
  for (const f of sides(R)) {
    const w = faces(f, 234, 8) && f.a[0] < 200, corner = faces(f, 269, 8), n = faces(f, 308, 8) && f.a[0] > 205;
    if (!w && !corner && !n) { plain(k, f, 0, H, '#8f4c39', { bay: 3.2, floor: 3.3, win: [.42, .52] }); continue; }
    const b = corner ? 1 : w ? 6 : 5, W = f.L / b, gate = w ? 4 : -1;
    for (let i = 0; i < b; i++) {
      if (k.lod > 1) break;
      const a = i * W + .5, d = (i + 1) * W - .5;
      if (i === gate) { k.wall(f.p(a, -.6), f.p(d, -.6), 0, 3.4, { wall: base, glass: '#37413f', refl: .4, bay: (d - a) / 3, floor: 3.4, win: [.86, .88], recess: .05, bars: [0, 1], metal: .7 }, 0, 2); slab(k, f, a, d, 3.4, 4.1, -.6, .05, base); }
      else if (!k.lod && !corner && !(w && i === 0) && !(n && i === b - 1)) shop(F, f, a, d, { y1: 3.5, set: -.28, depth: 4.2, cols: 2, doors: i === 2 ? [(a + d) / 2] : [], bar: '#8c8f8d', theme: w ? [null, office('#4b7a3c'), office('#4b7a3c'), market, null, showroom('#7a3f34')][i] : optical, wall: '#e4dfd4', back: '#d5cbb8', seed: 251 + i, plinth: .55 });
      else k.wall(f.p(a, -.2), f.p(d, -.2), 0, 3.5, { wall: base, glass: GLASS, refl: .35, bay: (d - a) / 2, floor: 3.5, win: [.9, .8], recess: .05, bars: [0, 1], metal: .5 }, 0, i);
      if (i !== gate) slab(k, f, a, d, 3.5, 4.1, -.3, .03, base, { left: false, right: false });
    }
    if (k.lod > 1) plain(k, f, 0, 4.4, base, { bay: W, floor: 4.4, win: [.8, .74], finish: 0 });
    else { for (let i = 0; i <= b; i++) slab(k, f, Math.max(0, i * W - .5), Math.min(f.L, i * W + .5), 0, 4.1, -.62, .06, base, { top: false, bottom: false }); line(k, f, 4.05, .35, .1, base, { back: -.3 }); if (!k.lod) for (let i = 0; i <= b; i++) { const t = Math.min(f.L - .4, Math.max(.4, i * W)); slab(k, f, t - .26, t + .26, 3.1, 4.15, .06, .28, gold, { metal: true, lo: .7 }); } }
    cut(k, f, { y0: 4.4, y1: H, cols: corner ? pairs(f, 1, 2.6, 1.35) : pairs(f, b, 2, 1.35).filter((_, i) => !(w && i >> 1 === gate)).concat(w ? [[(gate + .5) * W, 1.6]] : []).sort((p, q) => p[0] - q[0]), rows: floors(12, 5.5, 3.25, 1.95), colour: c, trim: null, bars: [0, 1], sash: '#d5d0c4' });
    if (k.lod < 2) {
      if (!k.lod) for (let j = 0; j < 12; j++) for (const [t, x] of corner ? pairs(f, 1, 2.6, 1.35) : pairs(f, b, 2, 1.35)) if (!(w && Math.floor(t / W) === gate)) slab(k, f, t - x / 2, t + x / 2, 5.5 + j * 3.25 - .16, 5.5 + j * 3.25, 0, .07, '#b9a98f');
      for (let i = 1; i < b; i++) slab(k, f, i * W - .32, i * W + .32, 4.4, H, 0, .14, s, { top: true, bottom: true, finish: SURF.BRICK });
      for (const t of corner ? [f.L / 2] : w ? [(gate + .5) * W - 1.45, (gate + .5) * W + 1.45] : []) { slab(k, f, t - .3, t + .3, 4.5, 13.2, 0, .42, gold, { metal: true, lo: .8 }); slab(k, f, t - .2, t + .2, 4.7, 12.8, .42, .5, '#8fb0a8', { metal: true }); if (!k.lod) for (let y = 5.4; y < 12.6; y += .8) slab(k, f, t - .21, t + .21, y, y + .07, .5, .53, gold, { metal: true }); }
    }
    line(k, f, 41.4, .5, .22, s, { finish: SURF.BRICK }); line(k, f, H - .2, .9, .2, '#b9a98f', { ends: true });
    if (w) { const m = (gate + .5) * W; if (k.lod < 2) { slab(k, f, m - 2.6, m + 2.6, 3.95, 4.5, 0, 1.5, '#23282a', { metal: true }); slab(k, f, m - 2.62, m + 2.62, 3.7, 3.98, 0, 1.52, '#7fa39b', { metal: true }); } sign(F, f, 'n230', m, 1.54, 4.24, 3.6); sign(F, f, 'ego', 3.5 * W, .08, 3.8, 3.2); sign(F, f, 'bwench', 1.5 * W, .08, 3.8, 2.4); }
    if (corner) sign(F, f, 'lunette', f.L / 2, .08, 3.8, 3.5); if (n) { sign(F, f, 'lunette', f.L - W * 1.5, .08, 3.8, 3.3); if (!k.lod) sign(F, f, 'open', W * 2.9, -.25, 2, .7); }
  }
  top(k, R, H, { wall: c, seed: 253, units: 5 });
}

function n234(F) {
  const { k } = F, H = 24.6, c = '#8c6b57', s = '#75584a', R = RINGS.n234;
  for (const f of sides(R)) {
    const w = faces(f, 231, 8), e = faces(f, 145, 8);
    if (!w && !e) { plain(k, f, 0, H, '#7c5f4e'); continue; }
    const b = w ? 6 : 4, W = f.L / b;
    fronts(k, F, f, { bays: b, head: 4.3, upper: false, colour: s, bar: '#2d4a45', pier: .8, panes: 3, doors: w ? [4] : [1], themes: [showroom('#a5482f'), showroom('#48707c')], solid: w ? [b - 1] : [0], wall: '#e9e3d6', back: '#d9cdb6', floor: '#a08e76', pierColour: c, pierFinish: SURF.BRICK, seed: 261, depth: 4.6 });
    cut(k, f, { y0: 5.2, y1: H, cols: pairs(f, b, 1.75, 1.35), rows: [...floors(3, 6.2, 3.75, 2.35), { y: 17.6, h: 2.9, rise: 1.35, trim: null, cols: spread(f, b, 3.1), bars: [2, 1], hood: s }, { y: 21.9, h: 1.5, trim: s }], colour: c, trim: s, bars: [0, 1], sash: '#cfc9bb', lintel: .24 });
    for (const y of [5.2, 16.7, 21.1]) line(k, f, y, .3, .16, s); if (!k.lod) for (let t = .2; t < f.L; t += .45) slab(k, f, t, t + .24, 16.45, 16.7, 0, .12, s);
    crown(k, f, H + .5, s, { dent: .3, every: .8, out: .75, h: 1.1 }); sign(F, f, 'peabody', f.L / 2, .18, 4.72, w ? 8.4 : 7.4);
    if (w) { blade(F, f, 'peab', W, 10.5, .8, 2.8, '#3a2f2a'); blade(F, f, 'sale', W * 3, 10.5, .8, 2.8, '#c79a3b'); }
  }
  top(k, R, H, { wall: c, seed: 263 });
}

const L = SURF.LIMESTONE, A = SURF.ASHLAR, B = SURF.BRICK, S = SURF.BROWNSTONE;
const NORTH = [clad(L, L, beacon), clad(B, S, n26), clad(L, L, n40), clad(A, L, stone), clad(L, 0, tower), clad(B, L, exchange), clad(L, L, twelve), clad(L, L, n99), clad(B, L, n121), clad(L, L, n34), clad(L, L, n30), clad(L, L, n145), clad(SURF.CONCRETE, SURF.CONCRETE, n159)], SOUTH = [clad(L, L, n211), clad(L, 0, high), clad(B, L, n230), clad(B, S, n234)];
export const northSide = F => NORTH.forEach(d => d(F));
export const southSide = F => SOUTH.forEach(d => d(F));
