import { SURF, tidy, beam, inset } from './kit.js';
import { frame, slab, quad, tone, shop, awning, lattice, office, lobby, bank } from './cambridge-parts.js';
import { shrub } from './park-parts.js';
import { sides, spread, line, cut, crown, fronts, bistro, flats, top, escape, IRON, plain, blank, pairs, floors, sign, blade } from './causeway-parts.js';

const M = SURF.BRICK, STONE = '#cdbb9d', RED = '#8c4436', GLASS = '#3b4b57';
export const RINGS = {
  touchstone: [[35.1, 39.2], [26.7, 39.5], [27.1, 51.9], [15.6, 51.8], [11.2, 45.9], [11.3, 28.2], [25.1, 17.6], [33.3, 17.5]], row: [[34.3, 27.9], [33.3, 17.5], [48.2, 17.3], [49.2, 27.1]], bar: [[61.5, 29.8], [61, 16.9], [76, 16.3], [76.5, 29.2]],
  harp: [[85.1, 16.5], [103.3, 16.2], [105.1, 18.2], [112.2, 89.4], [91.3, 90.9], [90.1, 72.9], [66, 74.5], [65.4, 66.8], [89.5, 65.2], [89, 57.9], [97.8, 57.3], [97.2, 48.9], [86.5, 49.6]],
  n97: [[143, 54], [124.3, 55.1], [121.5, 17], [141.8, 16.6]], n109: [[141.8, 16.6], [163.8, 16.6], [165.9, 52.8], [143, 54]],
  halftime: [[194.3, 40.9], [178.6, 41.9], [176.2, 19.8], [178.6, 17.3], [192.4, 17.2]], n123: [[207, 40], [194.3, 40.9], [192.4, 17.2], [205.6, 17.1]], santander: [[205.6, 17.1], [219.6, 16.8], [221.2, 39.1], [207, 40]],
  avenir: [[278.8, 37], [286.8, 138.9], [288.2, 154.7], [279.2, 155.3], [253.9, 155.9], [248, 83.9], [250.7, 83.7], [249.9, 74.2], [247.5, 74.2], [245.4, 48.6], [253.3, 48], [252.6, 37.8], [244.6, 38.8], [243.1, 16.3], [277.7, 16.8]],
  tavern: [[313.1, 16.3], [315.2, 43.5], [312.2, 43.6], [313.3, 58.5], [323.4, 57.8], [324.7, 76.9], [323, 77.1], [330.4, 146.3], [300.2, 148.3], [298.7, 130.6], [309.7, 129.6], [306.5, 78.5], [294.7, 79], [293.6, 60], [296.3, 59.7], [294.6, 38.4], [291.2, 38.6], [289.7, 16.1]],
  courtyard: [[342.7, 16.7], [376.6, 17], [379.3, 59.4], [370.6, 60.4], [377.1, 147.3], [371.8, 147.8], [371.8, 150.3], [349.3, 151.4], [340.1, 36.1], [343.7, 35.8]],
  n239: [[379.7, 64.8], [376.6, 17], [402.3, 15.5], [405.4, 63.2]], n251: [[416.1, 48.5], [413.3, 15.8], [475, 16.9], [475.5, 18.1], [456.3, 48.8], [439.2, 49]],
  n226: [[390.4, -7.7], [388.7, -40.3], [432.8, -40.4], [432.7, -36.4], [447.2, -36.5], [447.2, -40.9], [491.9, -41], [488.4, -13.8], [487.6, -11.5], [486.3, -9.5], [484.4, -8.1], [482.2, -7.3], [479.8, -7.2]],
};
const look = f => f.n[1] < -.7 ? 'north' : f.n[1] > .7 ? 'south' : f.n[0] > 0 ? 'east' : 'west';
function touchstone(F) {
  const { k } = F, H = 21.3, c = '#8b4337', iron = '#1f302b';
  for (const f of sides(RINGS.touchstone)) {
    if (look(f) !== 'north') { if (look(f) === 'west' && f.L > 10) { const n = Math.round(f.L / 3.2); fronts(k, F, f, { bays: 4, head: 3.4, top: 7.3, colour: iron, themes: [office('#5b4a3a')], solid: [0], seed: 9 }); cut(k, f, { y0: 7.3, y1: H, cols: pairs(f, n, 1.35, .9), rows: [...floors(3, 8.1, 3.45, 2.1), { y: 18.4, h: 1.9, rise: .42, trim: null }], colour: c, trim: STONE, bars: [0, 1] }); crown(k, f, H + .5, c, { dent: .34, every: .8 }); } else blank(k, f, 0, H, c); continue; }
    const n = Math.round(f.L / 2.8);
    fronts(k, F, f, { bays: Math.round(f.L / 4.1), head: 3.4, top: 7.3, colour: iron, panes: 2, themes: [office('#5b4a3a'), lobby('#7a5638', 1)], doors: f.L < 10 ? [0] : [2], seed: 3 });
    cut(k, f, { y0: 7.3, y1: H, cols: pairs(f, n, 1.3, .88), rows: [...floors(3, 8.1, 3.45, 2.1), { y: 18.4, h: 1.9, rise: .42, trim: null }], colour: c, trim: STONE, bars: [0, 1] });
    for (const y of [11, 14.45, 17.9]) line(k, f, y, .22, .07, STONE);
    crown(k, f, H + .5, c, { dent: .34, every: .8 });
    if (k.lod < 2) { awning(k, f, .25, f.L - .25, 3.55, { out: 1.15, drop: .5, valance: .5, colour: '#17191b' }); sign(F, f, f.L < 10 ? 'law' : 'touchstone', f.L / 2, 1.18, 2.8, f.L < 10 ? 2.9 : 5); for (let i = 0, m = Math.round(f.L / 4.1); i <= m; i++) { const t = Math.min(f.L - .16, Math.max(.16, f.L * i / m)); slab(k, f, t - .03, t + .03, 4.6, 6.6, .1, .13, '#d9ccab'); } }
  }
  top(k, RINGS.touchstone, H, { wall: c, seed: 2 });
}

function row(F) {
  const { k } = F, H = 7.9, c = '#7b3a30';
  for (const f of sides(RINGS.row)) {
    const q = look(f);
    if (q === 'north') {
      const o = { bays: 1, head: 3, upper: false, pier: .3, plinth: .5 };
      fronts(k, F, f, { ...o, t0: 0, t1: 6.1, colour: '#cfc6b4', bar: '#3a3330', panes: 4, doors: [0], themes: [bistro], wall: '#e9dfd0', back: '#d8672b', floor: '#a79a88', seed: 5 }); fronts(k, F, f, { ...o, t0: 6.1, t1: 10.6, colour: '#9d9286', bar: '#4a4d50', panes: 3, themes: [office('#2c4f8f')], wall: '#d9d4c8', seed: 6 });
      fronts(k, F, f, { ...o, t0: 10.6, t1: f.L, colour: '#57301f', bar: '#43261a', panes: 3, doors: [0], themes: [bistro], wall: '#b58455', back: '#7c2f22', seed: 7 });
      cut(k, f, { y0: 3.95, y1: H, cols: [[1.9, 1], [4.6, 1.5], [7.3, 1.1], [9.7, 1.3], [11.9, 1.1], [13.8, 1.1]], rows: [{ y: 4.95, h: 1.75 }], colour: c, trim: '#8e8578', bars: [0, 1], sash: '#202325', lintel: .2 });
      line(k, f, H - .35, .35, .1, '#5f5750'); sign(F, f, 'dunkin', 3, .1, 3.47, 3.3); sign(F, f, 'higs', 8.35, .1, 3.47, 4.1); sign(F, f, 'doner', 12.75, .1, 3.48, 3.6);
      if (!k.lod) { sign(F, f, 'pa', 11.3, -.28, 1.4, .6); sign(F, f, 'pc', 14.3, -.28, 1.4, .6); sign(F, f, 'open', 7, -.28, 2.2, .7); }
    } else if (q === 'east') cut(k, f, { y0: 0, y1: H, cols: [[2.4, 1.1], [6.2, 1.1]], rows: [{ y: 4.9, h: 1.7 }], colour: c, trim: '#8e8578', bars: [0, 1] });
    else blank(k, f, 0, H, c);
  }
  top(k, RINGS.row, H, { wall: c, height: .5, units: 2, seed: 4 });
}

function bar(F) {
  const { k } = F, H = 7.6, c = '#4b4f52';
  for (const f of sides(RINGS.bar)) {
    const q = look(f);
    if (q === 'north') {
      fronts(k, F, f, { bays: 4, head: 3, upper: false, colour: '#a3221d', pier: .5, panes: 3, doors: [1], themes: [bistro], wall: '#6d4a33', back: '#4b2c22', floor: '#5a4131', seed: 11 });
      line(k, f, 2.95, .8, .14, '#cdc8bb', { ends: true });
      cut(k, f, { y0: 3.95, y1: H, cols: spread(f, 4, 2.7), rows: [{ y: 4.5, h: 1.9 }], colour: c, sash: '#17191b', bars: [3, 1], trim: '#2c2f31', lintel: .14, sill: .1 });
      sign(F, f, 'causeway', 4, .19, 3.36, 3.8); sign(F, f, 'restbar', 11, .17, 3.36, 4.4);
    } else if (q === 'west') {
      cut(k, f, { y0: 0, y1: H, cols: [[1.6, 1.6], [6, 1], [10.3, 1]], rows: [{ y: .7, h: 2, cols: [[1.7, 2.2]], sash: '#a3221d' }, { y: 4.6, h: 1.7 }], colour: c, sash: '#a3221d', bars: [1, 1], trim: '#2c2f31' });
      sign(F, f, 'heart', 7.2, .03, 1.9, 3.9);
    } else blank(k, f, 0, H, c);
    if (q === 'north' || q === 'west') line(k, f, H - .3, .36, .12, '#33373a', { ends: true });
  }
  top(k, RINGS.bar, H, { wall: c, height: .45, units: 2, seed: 5 });
  if (k.lod > 1) return;
  for (const [s, z] of [[63.4, 15.7], [71.4, 15.7], [74.8, 15.7]]) { k.cyl(s, z, .26, .32, 0, .45, '#7a5232', { seg: 12, cap: false }); k.cyl(s, z, .32, .26, .45, .9, '#7a5232', { seg: 12 }); for (const y of [.14, .42, .74]) k.cyl(s, z, .33, .33, y, y + .05, '#2c2d2e', { seg: 12, metal: true, cap: false }); shrub(k, s, z, .3, .5, '#55773f', { y: .88, seed: s, leaves: 9 }); }
  for (const s of [65.2, 73.2]) { k.box(s, 15.7, 1.3, .5, 0, .6, '#1d1f21'); for (const d of [-.35, .05, .42]) shrub(k, s + d, 15.7, .28, .5, '#688748', { y: .55, seed: s + d, leaves: 9 }); }
}

function yard(F) {
  const { k } = F; if (k.lod > 1) return;
  const f = frame([84.9, 17.2], [76.4, 17.2]), m = { metal: true };
  slab(k, f, 0, f.L, 0, .35, -.14, .14, '#9b9488', { finish: SURF.GRANITE, rear: true, lo: .75 });
  for (const y of [.5, 1.75]) slab(k, f, 0, f.L, y, y + .05, -.025, .025, IRON, { ...m, rear: true });
  for (let t = .1, i = 0; t < f.L; t += k.lod ? .32 : .17, i++) { const w = i % 12 ? .013 : .035; slab(k, f, t - w, t + w, .35, i % 12 ? 1.95 : 2.1, -w, w, IRON, { ...m, rear: true, bottom: false }); }
  quad(k, [[76.5, .03, 17.4], [84.9, .03, 17.4], [85, .03, 21.5], [76.6, .03, 21.5]], [tone(k, '#4c3a2b')], [0, 1, 0], SURF.GRAVEL);
  for (let i = 0; i < 13; i++) shrub(k, 77.1 + i * .6, 18.2 + (i % 3) * 1.05, .48 + (i % 4) * .07, .6 + (i % 3) * .22, ['#577a42', '#6f8b4b', '#48663a'][i % 3], { y: 0, seed: i, leaves: 11 });
}

function harp(F) {
  const { k } = F, H = 21.3, c = '#7c392f', base = '#2b3034', R = [{ y: 8, h: 1.8 }, { y: 10.9, h: 5.4, rise: .74, trim: null, hood: STONE, bars: [1, 3] }, { y: 18, h: 1.5 }];
  for (const f of sides(RINGS.harp)) {
    const q = look(f), m = (f.a[1] + f.b[1]) / 2;
    if (q === 'north' && m < 20) {
      fronts(k, F, f, { bays: 4, head: 3.5, top: 7.1, colour: base, pier: .6, panes: 3, doors: [1], themes: [bistro], wall: '#8a5f3e', back: '#3d2a20', floor: '#5d4433', seed: 15 });
      cut(k, f, { y0: 7.1, y1: H, cols: spread(f, 7, 1.48), rows: R, colour: c, trim: STONE, bars: [0, 1] });
      for (const y of [7.1, 10.3, 17.2]) line(k, f, y, .28, .09, STONE); crown(k, f, H + .6, '#8b5144', { dent: .3, every: .85 });
      sign(F, f, 'harp', f.L / 2, .11, 3.98, 4.1); blade(F, f, 'pc', 1, 5.2, 1, 1.35, '#1f3b2c');
    } else if (q === 'east' && f.L > 40) {
      const t0 = f.L - 22; plain(k, f, 0, H, c, {}, 0, t0); fronts(k, F, f, { t0, bays: 5, head: 3.5, top: 7.1, colour: base, pier: .7, panes: 3, themes: [bistro, office('#4b3b30')], wall: '#8a5f3e', back: '#3d2a20', solid: [4], seed: 21 });
      cut(k, f, { t0, y0: 7.1, y1: H, cols: spread(f, 7, 1.48, t0), rows: R, colour: c, trim: STONE, bars: [0, 1] }); for (const y of [7.1, 10.3, 17.2]) line(k, f, y, .28, .09, STONE, { t0 }); crown(k, f, H + .6, '#8b5144', {});
    } else if (q === 'east' && f.L < 4) { slab(k, f, 0, f.L, 0, 7.1, -.3, .04, base, { left: false, right: false }); cut(k, f, { y0: 7.1, y1: H, cols: [[f.L / 2, 1.3]], rows: R, colour: c, trim: STONE, bars: [0, 1] }); crown(k, f, H + .6, '#8b5144'); }
    else if (q === 'west' && m < 40) cut(k, f, { y0: 0, y1: H, cols: [[13, 1.1], [18, 1.1], [26, 1.1]], rows: floors(4, 5.6, 3.9, 1.8), colour: '#a9786b', trim: '#9a8b7c', bars: [0, 1] });
    else plain(k, f, 0, H, c);
  }
  top(k, RINGS.harp, H, { wall: c, seed: 7, units: 5 });
}

function n97(F) {
  const { k } = F, H = 26.8, c = '#a5533a', green = '#2c4f3e', st = '#9a6a55', B = 7.7;
  const upper = (f, n, t0) => { const W = (f.L - t0) / n, mid = Array.from({ length: n }, (_, i) => t0 + W * (i + .5)), three = mid.flatMap(m => [[m - 1.62, 1.28], [m, 1.28], [m + 1.62, 1.28]]), b = { glass: '#39505a', sash: green }; cut(k, f, { t0, y0: B, y1: H, cols: three, rows: [...floors(4, 8.7, 3.45, 2.3), { y: 22.3, h: 3.1, rise: 1.5, cols: mid.map(m => [m, 4.9]), bars: [2, 1], hood: '#b8684c' }], colour: c, trim: st, bars: [0, 1], ...b }); for (let i = 0; i <= n; i++) { const t = t0 + i * W; slab(k, f, Math.max(0, t - .45), Math.min(f.L, t + .45), B, H - 1, 0, .16, c, { finish: M, bottom: false }); } line(k, f, 21.7, .2, .2, st, { t0 }); crown(k, f, H + .5, '#8e4632', { dent: .36, every: 1, t0 }); };
  for (const f of sides(RINGS.n97)) {
    const q = look(f), o = { head: 3.7, top: B, colour: green, pier: 1, pierColour: c, pierFinish: M, out: .18, panes: 4, glass: '#39505a' };
    if (q === 'north') {
      fronts(k, F, f, { ...o, bays: 3, doors: [0, 2], themes: [bistro, office('#2c5f8a'), bistro], wall: '#e6ddcc', back: '#b97b46', seed: 31 }); upper(f, 3, 0); line(k, f, B - .1, .35, .24, st);
      const W = f.L / 3; if (k.lod < 2) { awning(k, f, .6, W - .6, 3.5, { out: 1, drop: .5, colour: '#17191b' }); awning(k, f, 2 * W + .6, f.L - .6, 3.5, { out: 1, drop: .5, colour: '#1d6b45' }); }
      sign(F, f, 'chip', W / 2, .22, 4.14, 3.2); sign(F, f, 'seven', 2.5 * W, .22, 4.14, 4.4); blade(F, f, 'sevenb', 2 * W + .1, 5.6, 1.1, 1.1, '#f5f3ec', .3); blade(F, f, 'nails', W, 5.6, .7, 2, '#2557a4', .3);
    } else if (q === 'west') { const t1 = 20.4, W = t1 / 3, g = frame(f.a, f.p(t1)); Object.assign(g, { i: f.i }); fronts(k, F, g, { ...o, bays: 3, themes: [bistro, office('#7a5a3c')], solid: [0], seed: 35 }); upper(g, 3, 0); plain(k, f, 0, H, c, {}, t1); line(k, g, B - .1, .35, .24, st); }
    else blank(k, f, 0, H, c);
  }
  top(k, RINGS.n97, H, { wall: c, seed: 8 });
}

function n109(F) {
  const { k } = F, H = 23.8, c = '#75392d', iron = '#1c1f21', B = 7.6, rows = floors(4, 8.7, 3.75, 2.2);
  for (const f of sides(RINGS.n109)) {
    const q = look(f), o = { head: 3.6, top: B, colour: iron, pier: .5, panes: 3 };
    if (q === 'north') {
      fronts(k, F, f, { ...o, t0: 0, t1: 9.2, bays: 2, doors: [0], themes: [bank], wall: '#e4dfd5', back: '#2f4b85', floor: '#8f8a80', seed: 41 }); fronts(k, F, f, { ...o, t0: 9.2, t1: 17.6, bays: 2, doors: [0], themes: [bistro], wall: '#d8c39a', back: '#6a4a33', seed: 43 }); fronts(k, F, f, { ...o, t0: 17.6, t1: f.L, bays: 1, doors: [0], themes: [bistro], wall: '#e8ead9', back: '#4f8fae', seed: 45 });
      cut(k, f, { y0: B, y1: H, cols: spread(f, 8, 1.25), rows, colour: c, trim: '#a99c88', bars: [0, 1] }); line(k, f, B, .2, .12, '#a99c88'); crown(k, f, H + .5, c, { dent: .3, every: .9 });
      sign(F, f, 'pnc', 5.2, .1, 4.08, 4.4); sign(F, f, 'liquor', 13.4, .1, 4.08, 5.6); sign(F, f, 'boba', 19.8, .1, 4.08, 2.9); blade(F, f, 'liquorb', 9.3, 6, .7, 2, '#b3231f'); blade(F, f, 'pncb', .5, 5.8, 1, 1.3, '#1d3a78');
      if (k.lod < 2) k.cyl(...f.p(.3, -.05), .34, .34, 0, 3.6, '#e0752a', { seg: 12, cap: false });
      if (!k.lod) { sign(F, f, 'pb', 10.2, -.26, 1.5, .8); sign(F, f, 'pa', 16.7, -.26, 1.5, .8); sign(F, f, 'pc', 12.2, -.26, 1.5, .8); }
    } else if (q === 'east') { const t0 = f.L - 18; fronts(k, F, f, { ...o, t0, bays: 4, themes: [bank, office('#2f4b85')], wall: '#e4dfd5', back: '#2f4b85', solid: [3], seed: 47 }); cut(k, f, { t0, y0: B, y1: H, cols: spread(f, 6, 1.25, t0), rows, colour: c, trim: '#a99c88', bars: [0, 1] }); plain(k, f, 0, H, c, {}, 0, t0); crown(k, f, H + .5, c); }
    else blank(k, f, 0, H, c);
  }
  top(k, RINGS.n109, H, { wall: c, seed: 9 });
}

export function west(F) { touchstone(F); row(F); bar(F); yard(F); harp(F); n97(F); n109(F); }

function halftime(F) {
  const { k } = F, H = 22.4, c = '#a4553b', green = '#2c5a44', rows = [...floors(3, 5.9, 4.1, 2.3), { y: 18.1, h: 2, rise: .44, trim: null, hood: '#b7694d' }];
  for (const f of sides(RINGS.halftime)) {
    const q = look(f), m = (f.a[1] + f.b[1]) / 2;
    if (q === 'north' && f.L > 5) {
      fronts(k, F, f, { bays: 3, head: 3.5, upper: false, colour: '#17191a', panes: 3, doors: [1], themes: [bistro], wall: '#d9b98c', back: '#9a2c22', floor: '#8a7460', seed: 51 });
      cut(k, f, { y0: 4.45, y1: H, cols: spread(f, 6, 1.12), rows, colour: c, trim: '#b9a382', bars: [0, 1], sash: green }); for (const y of [9.3, 13.4, 17.5]) line(k, f, y, .2, .07, '#b9a382'); crown(k, f, H + .5, '#8d4631', { dent: .3, every: .75 });
      sign(F, f, 'halftime', f.L / 2, .1, 3.98, 7); if (k.lod < 2) for (const t of [.2, f.L / 3, 2 * f.L / 3, f.L - .2]) F.s.on(f, 'check', t, .17, 1.75, .36);
    } else if (q === 'north' || q === 'west' && f.L < 5) { slab(k, f, 0, f.L, 0, 4.45, -.3, .04, '#17191a', { left: false, right: false }); { const m = f.L / 2; slab(k, f, m - .68, m + .68, 0, 2.62, .04, .1, '#2b2e30'); k.wall(f.p(m - .55, .11), f.p(m + .55, .11), .06, 2.5, { wall: '#7f1f1a', glass: '#33424a', refl: .3, bay: 1.1, floor: 1.22, win: [.58, .68], recess: .05, bars: [0, 0] }, 0, 1); slab(k, f, m - .85, m + .85, 2.72, 2.86, .04, .7, '#2b2e30', { metal: true }); } cut(k, f, { y0: 4.45, y1: H, cols: [[f.L / 2, 1.2]], rows, colour: c, trim: '#b9a382', bars: [0, 1], sash: green }); crown(k, f, H + .5, '#8d4631'); }
    else if (q === 'west') { cut(k, f, { y0: 0, y1: H, cols: spread(f, 7, 1.1), rows: [{ y: 1.2, h: 1.9, cols: [[3, 1.6], [17, 1.4]] }, ...rows], colour: c, trim: '#b9a382', bars: [0, 1], sash: green }); escape(k, f, 11.1, [5.3, 9.4, 13.5, 17.6], 5.2); sign(F, f, 'mural', 8, .04, 2.1, 3.2); crown(k, f, H + .5, '#8d4631'); }
    else blank(k, f, 0, H, c);
  }
  top(k, RINGS.halftime, H, { wall: c, seed: 11 });
}

function n123(F) {
  const { k } = F, H = 14.5, c = '#a8603c', tan = '#c2a580';
  for (const f of sides(RINGS.n123)) {
    if (look(f) !== 'north') { blank(k, f, 0, H, c); continue; }
    const m = f.L / 2;
    cut(k, f, { y0: 4.3, y1: H, cols: [[m, 6.4]], rows: [{ y: 5.3, h: 6, bars: [4, 3] }], colour: c, trim: tan, sash: '#2a3036', lintel: .5, sill: .4 });
    slab(k, f, 0, f.L, 0, 4.3, -.3, .05, tan, { finish: SURF.ASHLAR, left: false, right: false, lo: .82 });
    if (k.lod > 1) continue;
    for (const t of [m - 4.3, m + 4.3]) { slab(k, f, t - .55, t + .55, 4.9, 12.2, 0, .1, tan, { finish: SURF.ASHLAR }); for (let y = 5.3; y < 11.8; y += .9) slab(k, f, t - .32, t + .32, y, y + .55, .1, .15, '#ad8f6c'); }
    for (const [a, b] of [[.7, 4.3], [4.8, 8.4], [8.9, f.L - .7]]) { slab(k, f, a, b, .3, 3.3, .05, .09, '#9c7a52'); for (let t = a + 1.2; t < b - .2; t += 1.2) slab(k, f, t - .012, t + .012, .3, 3.3, .09, .096, '#6d5336'); slab(k, f, a - .1, b + .1, 3.3, 3.5, .05, .14, '#8f7657'); }
    line(k, f, 4.1, .35, .22, tan); line(k, f, 12.9, .3, .16, tan); crown(k, f, H + .3, tan, { h: .7, out: .4 }); sign(F, f, 'sale', m, .12, 2.2, 3.1);
  }
  top(k, RINGS.n123, H, { wall: c, seed: 12 });
}

function santander(F) {
  const { k } = F, B = 4.7, E = 16.9, H = 21.6, c = '#8f4133', green = '#2f5b4c', slate = '#4a5158', r = tidy(RINGS.santander), q = inset(r, 1.5);
  for (const f of sides(RINGS.santander)) {
    const d = look(f);
    if (d === 'west' || d === 'south') { blank(k, f, 0, E, c); continue; }
    const n = d === 'north' ? 6 : 9, t0 = d === 'north' ? 0 : 0;
    fronts(k, F, f, { bays: d === 'north' ? 3 : 5, head: 3.4, upper: false, colour: '#767a7c', pier: .55, panes: 3, doors: d === 'north' ? [0] : [], solid: d === 'east' ? [4] : [], themes: [bank, office('#a3221d')], wall: '#e4dfd5', back: '#b5251f', floor: '#8f8a80', seed: 61 });
    line(k, f, 3.48, .8, .12, '#c8211c'); line(k, f, 4.3, .45, .16, '#8b8f90'); cut(k, f, { t0, y0: B, y1: E, cols: spread(f, n, 1.15), rows: floors(3, 5.5, 3.95, 2.35), colour: c, trim: green, bars: [0, 1], lintel: .34, sill: .14, sash: '#23292b' });
    sign(F, f, 'santander', d === 'north' ? 7 : f.L - 5, .15, 3.88, 3.4);
    crown(k, f, E + .2, green, { h: 1, out: .75, dent: .22, every: 1.1, drop: .25 });
    if (k.lod < 2) for (const [t] of spread(f, n, 1)) { slab(k, f, t - .75, t + .75, E + .5, E + 3, -1.7, -.35, green, { top: false, bottom: false, lo: .85 }); k.wall(f.p(t - .5, -.32), f.p(t + .5, -.32), E + .8, E + 2.5, { wall: '#d7d2c4', glass: GLASS, bay: 1, floor: 1.7, win: [.86, .9], recess: .05, bars: [0, 1] }); slab(k, f, t - .9, t + .9, E + 3, E + 3.2, -1.9, -.2, green); }
  }
  k.loft(r, E, q, H, slate, SURF.SLATE); k.cap(q, H, '#7c7f80'); if (k.lod < 2) { k.sweep(q, H, [[0, -.1], [.18, -.05], [.18, .18], [0, .2]], green); k.box(211, 30, 2.2, 1.6, H, H + 1.3, '#a3a6a5'); k.box(216, 33, 1.3, 1, H, H + 2.1, c); }
}

function avenir(F) {
  const { k } = F, B = 8.4, H = 39.4, c = '#a25540', dark = '#565b60', silver = '#b9bfc2';
  const skin = (f, t0, t1, n) => { k.wall(f.p(t0, -.25), f.p(t1, -.25), B, H, { wall: dark, glass: '#435663', refl: .45, bay: (t1 - t0) / n / 2, floor: (H - B) / 8, win: [.66, .62], recess: .12, bars: [0, 1], metal: .5 }, 0, 5); if (k.lod > 1) return; lattice(k, f, { t0, t1, y0: B, y1: H, bays: n, floors: 4, pier: [.95, .06], band: [1, .03], back: .28, colour: c, finish: M }); };
  for (const f of sides(RINGS.avenir)) {
    const q = look(f), m = (f.a[1] + f.b[1]) / 2;
    if (q === 'north' && m < 20) {
      k.wall(f.p(0), f.p(7), 4.4, H, { wall: silver, blank: true, metal: 1 }); skin(f, 7, f.L, 5);
      if (k.lod < 2) { for (const t of [2, 4.9]) { k.wall(f.p(t - .8, .03), f.p(t + .8, .03), 6, H - 2, { wall: '#8fa79f', glass: '#5d8f88', refl: .6, bay: 1.6, floor: 1.95, win: [.9, .93], recess: .05, bars: [0, 0], metal: .5 }, 0, 4); } for (let y = 8; y < H; y += 3.1) slab(k, f, 0, 7, y, y + .035, 0, .012, '#7c8386', { left: false, right: false, top: false, bottom: false }); }
      fronts(k, F, f, { t0: 7, bays: 5, head: 4.1, top: B, colour: '#3d4246', pier: .9, panes: 4, doors: [3], themes: [office('#a3221d'), bistro], wall: '#eceae4', back: '#cfd6d8', floor: '#b9b3a8', seed: 71 });
      fronts(k, F, f, { t0: 0, t1: 7, bays: 1, head: 3.5, upper: false, colour: '#8d9497', pier: .8, panes: 3, doors: [0], themes: [lobby('#8d9497', 0)], wall: '#c9cdce', back: '#3f8f57', floor: '#8c8a86', seed: 75 });
      sign(F, f, 'cvs', 19, .12, 4.6, 7); sign(F, f, 'station', 3.5, .12, 3.98, 5.2); sign(F, f, 'avenir', 31.5, .12, 4.6, 3.3); line(k, f, H - .1, .5, .35, '#3d4246', { ends: true });
    } else if (q === 'west' && m < 30 || q === 'east' && m < 40) { plain(k, f, 0, B, '#4a4f53', { finish: 0, metal: .5, bay: 4.2, floor: 4.2, win: [.8, .76], bars: [2, 0] }); skin(f, 0, f.L, Math.max(2, Math.round(f.L / 5.6))); }
    else plain(k, f, 0, m > 60 ? 35.3 : H, c, { bay: 3.4, floor: 3.6, win: [.5, .55] });
  }
  const back = [[278.8, 37], [286.8, 138.9], [288.2, 154.7], [253.9, 155.9], [248, 83.9], [245.4, 48.6], [253.3, 48]];
  top(k, [[278.8, 37], [281.5, 60], [246.5, 60], [245.4, 48.6], [253.3, 48], [252.6, 37.8], [244.6, 38.8], [243.1, 16.3], [277.7, 16.8]], H, { wall: dark, units: 4, seed: 13 }); k.cap(back, 35.3, '#a7a59e'); for (const [p, q] of [[[246.5, 60], [281.5, 60]], [[281.5, 60], [278.8, 37]], [[245.4, 48.6], [246.5, 60]]]) blank(k, Object.assign(frame(p, q), { i: 0 }), 35.2, H, c);
}

function tavern(F) {
  const { k } = F, B = 9, H = 42.9, tan = '#bfa27d', steel = '#55606a';
  for (const f of sides(RINGS.tavern)) {
    const q = look(f), m = (f.a[1] + f.b[1]) / 2, near = m < 31 && f.L > 15;
    const tower = m > 76 && m < 131 ? 38.9 : H, y0 = near ? B : 0;
    k.wall(f.a, f.b, y0 + (near ? .5 : 0), tower, { wall: '#8f9a9e', glass: '#5f929f', refl: .62, bay: 1.7, floor: 3.72, win: [.92, .74], recess: .1, bars: [0, 0], metal: .5 }, 0, f.i);
    if (!near) continue;
    if (k.lod < 2) for (let i = 1; i < 10; i++) line(k, f, B + i * 3.39, .12, .08, '#a9b2b5', { left: false, right: false });
    fronts(k, F, f, { bays: Math.round(f.L / 5.7), head: 4.3, top: B + .5, colour: steel, pier: 1.1, pierColour: tan, pierFinish: M, panes: 3, doors: q === 'north' ? [1] : [], themes: [bistro], wall: '#9c6b45', back: '#5b3a2a', floor: '#6b4d38', solid: q === 'west' ? [0] : q === 'east' ? [Math.round(f.L / 5.7) - 1] : [], seed: 81 + f.i, out: .22 });
    line(k, f, B + .35, .4, .3, tan, { finish: M });
    if (k.lod > 1) continue;
    for (const y of [B + 1, B + 1.9]) slab(k, f, 1, f.L - 1, y, y + .07, .5, .57, '#30353a', { metal: true, rear: true }); for (let t = 1.4; t < f.L - 1; t += 3) beam(k, f.at(t, .2, B + .7), f.at(t, .53, B + 1.95), .06, '#30353a', { metal: true });
    F.s.on(f, 'tavern', f.L / 2, .62, B + 1.47, 11.5); F.s.on(f, 'rbp', f.L / 2, .27, 4.8, 7);
    if (!k.lod) { const n = Math.round(f.L / 5.7), W = f.L / n; for (let i = 0; i < n; i++) F.s.on(f, ['lunch', 'dinner', 'game', 'brunch'][i % 4], W * (i + .5) + 1.2, -.27, 3.3, 1.5); }
  }
  top(k, RINGS.tavern, H, { wall: '#8f9a9e', units: 0, height: 1.2 }); if (k.lod < 2) { k.box(302, 28, 12, 9, H, H + 3.4, '#7d868a', { metal: true }); k.box(313, 66, 9, 7, H, H + 3, '#7d868a', { metal: true }); }
}

function courtyard(F) {
  const { k } = F, B = 5.3, H = 48.1, g = '#9da2a7', dark = '#2c2f33';
  const metal = (f, t0, t1, y0, y1, o = {}) => k.wall(f.p(t0), f.p(t1), y0, y1, { wall: g, glass: '#43606c', refl: .5, bay: 3.1, floor: 3.36, win: [.3, .74], recess: .1, bars: [0, 0], metal: .7, ...o }, 0, 7);
  for (const f of sides(RINGS.courtyard)) {
    const q = look(f), m = (f.a[1] + f.b[1]) / 2, main = m < 31 && f.L > 15;
    if (!main) { metal(f, 0, f.L, 0, H); continue; }
    const glassy = q === 'north' ? [3.2, f.L - 4.6] : [f.L * .1, f.L * .9], east = q === 'east';
    if (east) { metal(f, 0, f.L, 0, H); continue; }
    metal(f, 0, f.L, B + 1, 14.4, { bay: 2.6, floor: 8, win: [.4, .86], glass: '#54595d', refl: .08, bars: [4, 0] });
    metal(f, 0, glassy[0], 14.4, H, { bay: glassy[0] }); metal(f, glassy[1], f.L, 14.4, H);
    k.wall(f.p(glassy[0], .2), f.p(glassy[1], .2), 14.4, H - 1.2, { wall: '#a9b0b3', glass: '#4f8a8f', refl: .6, bay: 1.72, floor: 3.36, win: [.9, .88], recess: .07, bars: [0, 1], metal: .6 }, 0, 9);
    if (k.lod < 2) { slab(k, f, ...glassy, 14.1, 14.4, 0, .4, '#b9bfc1', { metal: true }); slab(k, f, ...glassy, H - 1.2, H - .9, 0, .45, '#b9bfc1', { metal: true }); for (const t of glassy) slab(k, f, t - .1, t + .1, 14.4, H - 1.2, 0, .4, '#b9bfc1', { metal: true, top: false, bottom: false }); }
    fronts(k, F, f, { bays: q === 'north' ? 6 : 4, head: 4.3, upper: false, colour: dark, pier: .8, panes: 3, doors: q === 'north' ? [3] : [], themes: [bistro, lobby('#8a5c3a', 2)], wall: '#8a6a4e', back: '#40352e', floor: '#6a5a4b', solid: q === 'west' ? [0] : [], seed: 91 });
    slab(k, f, 0, f.L, 5.2, B + 1, -.3, .1, '#85898d', { metal: true, left: false, right: false }); sign(F, f, 'ab', q === 'north' ? f.L - 5.4 : 5.4, .13, 4.78, 5.2); if (q === 'north') blade(F, f, 'court', f.L - .4, 11, 1.5, 6.4, '#1d2b3b', .2);
  }
  top(k, RINGS.courtyard, H, { wall: g, units: 0 }); if (k.lod < 2) k.box(360, 40, 14, 16, H, H + 3.6, '#8b9094', { metal: true });
  if (k.lod > 1) return;
  const p = frame([365, 14.6], [343.5, 14.6]);
  for (const [a, b] of [[0, 9.4], [12.2, p.L]]) { slab(k, p, a, b, 0, .85, -.45, 0, dark, { finish: SURF.GRANITE, rear: true, lo: .8 }); for (let t = a + .4; t < b - .2; t += .62) shrub(k, ...p.p(t, -.22), .3, .42, ['#64823f', '#4f6e3c', '#8a9a4c'][Math.round(t * 5) % 3], { y: .8, seed: Math.round(t * 9), leaves: 9 }); slab(k, p, a, b, 1.5, 1.55, -.5, -.45, '#b9bfc1', { metal: true, rear: true }); }
  slab(k, frame([343.5, 14.6], [343.5, 16.6]), 0, 2, 0, .85, -.4, 0, dark, { finish: SURF.GRANITE, rear: true, lo: .8 });
}

function n239(F) {
  const { k } = F, B = 7.6, H = 26.2, c = '#6b352b', rows = floors(5, 8.4, 3.55, 2.3, { ear: .3 });
  for (const f of sides(RINGS.n239)) {
    const q = look(f);
    if (q === 'north') {
      fronts(k, F, f, { bays: 5, head: 3.5, top: B, colour: '#1b1e20', panes: 3, pier: .5, doors: [2], themes: [office('#4b5f70'), lobby('#7a5638', 1)], wall: '#d6d0c3', back: '#b8b3a8', floor: '#77736c', seed: 101, glass: '#4a5f6b' });
      cut(k, f, { y0: B, y1: H, cols: spread(f, 10, .95), rows, colour: c, trim: '#b79c78', bars: [0, 1] }); crown(k, f, H + .5, '#5c2d25', { dent: .28, every: .8 });
      if (k.lod < 2) { slab(k, f, f.L / 2 - 2, f.L / 2 + 2, 3.6, 3.85, .05, 1.7, '#eceae4', { metal: true }); sign(F, f, 'n239', f.L / 2, 1.74, 4.2, 1.5); }
    } else if (q === 'east') { const t0 = f.L - 24; cut(k, f, { t0, y0: 0, y1: H, cols: spread(f, 8, .95, t0), rows: [{ y: 1.1, h: 2.2 }, { y: 4.7, h: 2.1 }, ...rows], colour: c, trim: '#b79c78', bars: [0, 1] }); plain(k, f, 0, H, c, {}, 0, t0); crown(k, f, H + .5, '#5c2d25'); }
    else if (q === 'west') blank(k, f, 0, H, c); else plain(k, f, 0, H, c);
  }
  top(k, RINGS.n239, H, { wall: c, seed: 15, units: 4 });
}

function n251(F) {
  const { k } = F, B = 5.4, H = 32.4, c = '#a4523c', st = '#d2c5a9', rows = floors(8, 6.3, 3.28, 1.95);
  for (const f of sides(RINGS.n251)) {
    const q = look(f), main = q === 'north', ends = q === 'west' || q === 'east' && f.L > 20;
    if (!main && !ends) { if (f.L < 3) cut(k, f, { y0: 0, y1: H, cols: [], rows: [], colour: c }); else plain(k, f, 0, H, c, { trim: st, bay: 3.5, floor: 3.3 }); continue; }
    const n = main ? 11 : Math.round(f.L / 5.6), C = pairs(f, n, 2.05, 1.2), m = f.L / 2;
    cut(k, f, { y0: B, y1: H, cols: C, rows, colour: c, trim: st, bars: [0, 1], lintel: .34, sill: .2 });
    cut(k, f, { y0: 0, y1: B, cols: main ? C.filter(([t]) => Math.abs(t - m) > 5) : C, rows: [{ y: 1.15, h: 2.7, ...(k.lod ? {} : {}) }], colour: c, trim: st, bars: [1, 1], lintel: .4, sill: .24 });
    line(k, f, 0, .8, .14, '#a79f91', { finish: SURF.GRANITE }); line(k, f, B - .25, .5, .18, st); line(k, f, 28.55, .24, .1, st); crown(k, f, H + .6, '#b9a98a', { h: 1.3, out: .85, dent: .3, every: 1.4 });
    if (!main || k.lod > 1) continue;
    slab(k, f, m - 5.2, m + 5.2, 0, 5.5, 0, .35, st, { finish: SURF.ASHLAR, lo: .86 }); for (const t of [-3.15, 0, 3.15]) { k.wall(f.p(m + t - 1.25, .37), f.p(m + t + 1.25, .37), .05, 4.1, { wall: '#22262a', glass: '#33434d', refl: .4, bay: 2.5, floor: 4.05, win: [.95, .96], recess: .05, bars: [1, 1], metal: .5 }, 0, 3); for (const e of [-1.42, 1.42]) slab(k, f, m + t + e - .15, m + t + e + .15, 0, 4.4, .35, .5, st); } slab(k, f, m - 5.5, m + 5.5, 5.5, 5.9, 0, .7, st);
    for (const t of [-4.5, 4.5]) { F.s.on(f, 'n251', m + t, .4, 4.9, 1.3); k.cyl(...f.p(m + t * .965, .62), .13, .17, 3, 3.5, '#f3e5c2', { seg: 8 }); beam(k, f.at(m + t * 1.35, .1, 8.6), f.at(m + t * 1.35, 2.3, 11.2), .08, '#d9dada', { metal: true }); }
    flag(k, f, m - 6.07, 0); flag(k, f, m + 6.07, 1);
  }
  top(k, RINGS.n251, H, { wall: c, seed: 16, units: 6 });
}
function flag(k, f, t, kind) {
  const P = (u, v) => f.at(t + Math.sin(u * 4) * .1, 2.25 - u * 1.05, 11.1 - u * 1.25 - v * 1.35), n = kind ? 1 : 7;
  for (let r = 0; r < n; r++) { const c = kind ? '#eceae2' : r % 2 ? '#e9e6de' : '#a92f35', p = [P(0, r / n), P(1, r / n), P(1, (r + 1) / n), P(0, (r + 1) / n)]; for (const s of [1, -1]) quad(k, p, [tone(k, c, s > 0 ? 1 : .8)], [f.u[0] * s, 0, f.u[1] * s]); }
  const u = kind ? [.3, .7, .25, .75, '#274a86'] : [0, .45, 0, 4 / 7, '#26375f']; const Q = (a, v) => { const p = P(0, v), q = P(1, v); return p.map((c, i) => c + (q[i] - c) * a); };
  for (const s of [1, -1]) quad(k, [Q(u[0], u[2]), Q(u[1], u[2]), Q(u[1], u[3]), Q(u[0], u[3])].map(p => [p[0] + f.u[0] * s * .05, p[1], p[2] + f.u[1] * s * .05]), [tone(k, u[4])], [f.u[0] * s, 0, f.u[1] * s]);
}

function n226(F) {
  const { k } = F, B = 5.5, E = 31.2, H = 40.6, c = '#a9563b', green = '#2d5644', st = '#c9baa0', r = tidy(RINGS.n226), set = [[393.5, -10.9], [392, -37.5], [488, -37.9], [485.4, -14.5], [482.5, -11.4], [479.5, -10.5]];
  for (const f of sides(RINGS.n226)) {
    const q = look(f), m = (f.a[1] + f.b[1]) / 2;
    if (q === 'south' && f.L > 50) {
      const n = 16, W = f.L / n, mid = 8, cols = spread(f, n, 3.7).filter((_, i) => i !== mid), rows = [...floors(5, 6.4, 4.1, 2.75), { y: 26.9, h: 2.6, rise: .55, trim: null, hood: '#b9674a' }], a = mid * W, b = a + W;
      cut(k, f, { t1: a, y0: B, y1: E, cols: cols.filter(t => t[0] < a), rows, colour: c, trim: st, bars: [4, 2], sash: '#8fa79a', lintel: 0 }); cut(k, f, { t0: b, y0: B, y1: E, cols: cols.filter(t => t[0] > b), rows, colour: c, trim: st, bars: [4, 2], sash: '#8fa79a', lintel: 0 });
      cut(k, f, { t0: a, t1: b, y0: B, y1: E, cols: [[a + .95, .9], [b - .95, .9]], rows: floors(6, 6.4, 4.1, 2.6, { rise: .36 }), colour: c, trim: st, lintel: 0, bars: [0, 1], sash: '#8fa79a' });
      k.wall(f.p(a + 1.75, .05), f.p(b - 1.75, .05), 3.6, E - .6, { wall: green, glass: '#4b6d70', refl: .45, bay: 1.05, floor: 2.05, win: [.8, .6], recess: .1, bars: [0, 0], metal: .3 }, 0, 3);
      if (k.lod < 2) { for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .35, Math.max(.35, i * W)); slab(k, f, t - .35, t + .35, B, E - .7, 0, .2, c, { finish: M, bottom: false }); } for (const t of [a + 1.5, b - 1.5]) slab(k, f, t - .2, t + .2, 0, E + 1.6, 0, .3, c, { finish: M }); for (const t of [a + .9, b - .9]) { slab(k, f, t - .8, t + .8, E, E + 2.2, -.4, .1, c, { finish: M, rear: true }); k.wall(f.p(t - .45, .12), f.p(t + .45, .12), E + .4, E + 1.8, { wall: '#8fa79a', glass: GLASS, bay: .9, floor: 1.4, win: [.85, .9], recess: .04, bars: [0, 1] }); } }
      for (const [t0, t1, bays, doors, seed] of [[0, a, mid, [2], 111], [b, f.L, n - mid - 1, [5], 121]]) {
        fronts(k, F, f, { t0, t1, bays, head: 3.9, upper: false, colour: green, pier: 1.2, pierColour: c, pierFinish: M, out: .2, panes: 4, doors, themes: [office('#56707a'), lobby('#6d4a33', 1), office('#8a5a34')], wall: '#d6d0c3', back: '#a9a294', floor: '#77736c', seed });
        if (k.lod < 2) for (let i = 0; i < bays; i++) slab(k, f, t0 + (t1 - t0) * i / bays + .75, t0 + (t1 - t0) * (i + 1) / bays - .75, 3.95, 4.12, .05, 1.25, '#e6e4dd', { metal: true });
      }
      fronts(k, F, f, { t0: a, t1: b, bays: 1, head: 3.6, upper: false, colour: green, pier: 1.2, pierColour: c, pierFinish: M, out: .3, panes: 2, doors: [0], themes: [lobby('#7a5638', 1)], seed: 131 });
      line(k, f, 4.85, .65, .1, c, { finish: M }); line(k, f, B - .1, .22, .24, st); line(k, f, 26.1, .24, .24, st); crown(k, f, E + .4, '#96492f', { dent: .4, every: 1.2, h: 1.1, out: .55 });
      sign(F, f, 'n226', a - 1.6, .24, 5.05, .95); sign(F, f, 'gym', f.L - 9, .24, 4.6, 5);
    } else if (f.L < 4 && m > -14) { cut(k, f, { y0: 0, y1: E, cols: [[f.L / 2, f.L * .62]], rows: [{ y: .7, h: 3.1 }, ...floors(6, 6.4, 4.1, 2.75)], colour: c, trim: st, lintel: 0, bars: [1, 2], sash: '#8fa79a' }); crown(k, f, E + .4, '#96492f', { h: 1.1, out: .55 }); line(k, f, B - .1, .22, .24, st); }
    else if (q === 'east' && f.L > 20) { cut(k, f, { y0: 0, y1: E, cols: spread(f, 5, 3.3), rows: [{ y: .8, h: 3 }, ...floors(6, 6.4, 4.1, 2.75)], colour: c, trim: st, lintel: 0, bars: [4, 2], sash: '#8fa79a' }); crown(k, f, E + .4, '#96492f', { h: 1.1, out: .55 }); }
    else if (q === 'west' && f.L > 20) { cut(k, f, { y0: 0, y1: E, cols: spread(f, 6, 2.6), rows: floors(6, 6.4, 4.1, 2.75), colour: c, trim: st, lintel: 0, bars: [3, 2], sash: '#8fa79a' }); crown(k, f, E + .4, '#96492f', { h: 1.1, out: .55 }); }
    else plain(k, f, 0, E, c, { bay: 5.2, floor: 4.3, win: [.6, .6], bars: [3, 1] });
  }
  k.roof(r, E, { floor: '#9a978f', wall: c, height: .9 });
  k.prism(set, E, H, { wall: '#a9614a', finish: M, glass: '#4d6c79', refl: .5, bay: 4.6, floor: 4.7, win: [.82, .8], recess: .2, bars: [3, 1] }, false); k.cap(set, H, '#a5a39b'); if (k.lod < 2) { k.sweep(set, H, [[0, -.35], [.9, -.3], [.9, .1], [0, .15]], '#d9d4c6'); k.box(430, -26, 22, 8, H, H + 2.6, '#8f9496', { metal: true }); }
}
export function east(F) { halftime(F); n123(F); santander(F); avenir(F); tavern(F); courtyard(F); n239(F); n251(F); n226(F); }
