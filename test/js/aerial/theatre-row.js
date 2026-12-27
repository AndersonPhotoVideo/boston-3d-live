import { SURF, PROFILE, rng, disc, arch } from './kit.js';
import { convert } from './maps.js';
import { archWindow, poster, doors, glazing } from './theatres-parts.js';
import { grounded, edges, toward, front, pane, slab, course, face, sideFace, xyz, glazed, words, blade, doorway, shop, balustrade, railing, dentils, quoins } from './stuart-parts.js';

const HOME = 'common';
const C = r => r.map(p => convert('chinatown', HOME, ...p));
const near = (f, x, z) => Math.hypot((f.a[0] + f.b[0]) / 2 - x, (f.a[1] + f.b[1]) / 2 - z);
const pick = (ring, x, z) => edges(ring).filter(f => f.L > 3).sort((p, q) => near(p, x, z) - near(q, x, z))[0];

const MOXY = C([[-438.6, -210.6], [-479.4, -216], [-481.2, -206.1], [-442.5, -200.4]]);
const PANELS = ['#dfe3e4', '#dfe3e4', '#dfe3e4', '#66727e', '#66727e', '#a9c469', '#8996a0'];

function mosaic(k, f, s0, s1, y0, floor, floors, seed, skip = () => false) {
  const r = rng(seed), wide = k.lod > 1 ? 4.6 : k.lod ? 1.9 : 1.15, n = Math.round((s1 - s0) / wide), w = (s1 - s0) / n, y1 = y0 + floor * floors;
  pane(k, f, s0, s1, y0, y1, '#dfe3e4', { d: .02, metal: true });
  for (let i = 0; i < n; i++) {
    let j = 0;
    while (j < floors) {
      const tall = Math.min(floors - j, 1 + Math.floor(r() * 2.4)), c = PANELS[Math.floor(r() * PANELS.length)];
      if (c !== '#dfe3e4' && !skip(i, j)) pane(k, f, s0 + w * i + .03, s0 + w * (i + 1) - .03, y0 + floor * j, y0 + floor * (j + tall) - .05, c, { d: .05, metal: true });
      j += tall;
    }
  }
}

const moxy = {
  name: 'Moxy Boston Downtown', home: HOME, wide: true, clear: true, height: 84, outline: [MOXY], error: [.2, 1, 3.5],
  build(k) {
    const top = 83.8, crown = 3.2, n = 22, y0 = 15.4, H = (top - crown - y0) / n;
    const north = pick(MOXY, ...C([[-459, -213]])[0]), west = pick(MOXY, ...C([[-480, -211]])[0]), south = pick(MOXY, ...C([[-462, -203]])[0]), east = pick(MOXY, ...C([[-440, -205]])[0]);
    const glass = { wall: '#9fb0b6', glass: '#4d6f7d', refl: .78, bay: 1.5, floor: H, win: [.93, .8], recess: .06, bars: [0, 0], metal: .8 };
    k.prism(MOXY, 0, 5.2, { wall: '#4a4643', finish: SURF.BRICK, blank: true }, false);
    k.prism(MOXY, 5.2, 7, '#8f979c', false);
    k.prism(MOXY, 7, y0, { ...glass, wall: '#6f7d84', glass: '#5b6a70', refl: .4, bay: 1.7, floor: 4.2 }, false);
    k.prism(MOXY, y0, top, (i, a, b) => [north, west].some(f => f.a === a || (f.a[0] === a[0] && f.a[1] === a[1])) ? glass : { wall: '#dfe3e4', blank: true, metal: .8 }, { floor: '#8b8f90', wall: '#9aa3a8', height: 1.2 });
    mosaic(k, south, 0, south.L, 15.4, H, n + 1, 41);
    mosaic(k, east, 0, east.L, 7, H, n + 3, 77);
    for (const [f, s, m] of [[south, south.L * .14, n], [south, south.L * .86, n], [south, south.L * .9, n - 2], [east, east.L * .5, 3]]) for (let j = 1; j < m; j++) glazed(k, f, s - .5, s + .5, y0 + H * j + .5, y0 + H * j + 2.5, { d: .07, frame: '#39424a' });
    slab(k, west, west.L * .52, west.L * .95, 0, .5, 7, top + .8, '#d9dedf', { metal: true });
    for (let j = 0; j < n; j++) for (const q of [.62, .8]) glazed(k, west, west.L * q - .45, west.L * q + .45, y0 + H * j + .35, y0 + H * j + 2.6, { d: .53, frame: '#59646b' });
    if (k.lod < 2) {
      for (let s = west.L * .52; s <= west.L * .96; s += west.L * .043) slab(k, west, s - .05, s + .05, .5, .66, 7, top + .6, '#c2c9cc', { metal: true });
      k.fins(north.a, north.b, 7, top, { every: 6.1, w: .16, out: .28, colour: '#c5cdd0', metal: true });
    }
    slab(k, north, 0, north.L, 0, 1.5, 5.3, 6.7, '#8f979c', { metal: true, bottom: true });
    slab(k, west, 0, west.L, 0, 1.5, 5.3, 6.7, '#8f979c', { metal: true, bottom: true });
    const lamps = [];
    for (let s = 1.5; s < north.L - .5; s += 1.7) lamps.push([...xyz(north, s, 1.35, 5.2), '#ffd9a0']);
    k.bulbs(lamps, .06, 1.8);
    const L = north.L;
    for (const q of [.2, .32, .44]) glazed(k, north, L * q, L * q + 1.9, .5, 4.7, { cols: 2, frame: '#2a2c2f', glass: '#5a3346', refl: .25 });
    glazed(k, north, L * .56, L * .78, .3, 4.8, { cols: 5, rows: 2, frame: '#2a2c2f', glass: '#3d4a55' });
    slab(k, north, L * .8, L * .985, 0, .55, 3.7, 5.2, '#e4dfd2', { finish: SURF.CONCRETE });
    slab(k, north, L * .8, L * .815, 0, .55, 0, 3.7, '#e4dfd2', { finish: SURF.CONCRETE });
    slab(k, north, L * .965, L * .985, 0, .55, 0, 3.7, '#e4dfd2', { finish: SURF.CONCRETE });
    doorway(k, north, L * .89, 3.2, 3.1, { leaves: 4, frame: '#c9ccc9', glass: '#6b5a48' });
    words(k, north, L * .89, 4.45, .58, 4.2, 1.15, 'moxy', { fg: '#ff4fb0', font: 'italic 600 {}px "Segoe Script", "Brush Script MT", cursive', glow: 1.1, size: .95 });
    glazed(k, west, .5, west.L * .5, .3, 4.8, { cols: 3, rows: 2, frame: '#2a2c2f', glass: '#4a3a4c' });
    glazed(k, west, west.L * .56, west.L * .92, .3, 4.8, { cols: 2, rows: 2, frame: '#2a2c2f' });
    const board = (ctx, W, H2) => {
      ctx.fillStyle = '#157f8e'; ctx.fillRect(0, 0, W, H2); ctx.fillStyle = '#0f5e4b'; ctx.fillRect(0, 0, W, H2 * .16);
      ctx.fillStyle = '#fff'; ctx.fillRect(W * .16, H2 * .2, W * .68, H2 * .4); ctx.fillStyle = '#15181b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `800 ${H2 * .1}px Arial, sans-serif`; ['BOSTON', 'THEATRE', 'DISTRICT'].forEach((t, i) => ctx.fillText(t, W / 2, H2 * (.27 + i * .13)));
      ctx.fillStyle = '#fff'; ctx.font = `italic 600 ${H2 * .17}px "Segoe Script", cursive`; ctx.fillText('moxy', W / 2, H2 * .8);
    };
    slab(k, north, L * .8, L - .05, 0, .3, 7.6, 14.6, '#1b1f22', { metal: true });
    face(k, north, L * .9 - .02, 11.1, .32, L * .19, 6.7, board, { px: 512, glow: .7 });
    slab(k, west, .05, 5.2, 0, .3, 7.6, 14.6, '#1b1f22', { metal: true });
    face(k, west, 2.65, 11.1, .32, 4.8, 6.7, board, { px: 512, glow: .7 });
  },
};

const WILBUR = C([[-450.7, -176.5], [-454.2, -168], [-462.6, -169.5], [-460.7, -178.1], [-486.2, -182.1], [-482.2, -203.9], [-443.6, -197.8]]);
const marble = '#d6cfc0', wine = '#7b4438';
const wilbur = {
  name: 'Wilbur Theatre', home: HOME, wide: true, clear: true, height: 16.5, outline: [WILBUR], error: [.1, .6, 2.6],
  build(k) {
    const f = pick(WILBUR, ...C([[-484, -193]])[0]), c = [6.45, 11, 15.55], A = { finish: SURF.ASHLAR };
    k.prism(WILBUR, 0, 14.7, { wall: wine, finish: SURF.BRICK, blank: true }, { floor: '#5f5c57', wall: wine, height: .6, finish: SURF.BRICK });
    for (const [a, b] of [[0, 4.6], [8, 9.35], [12.65, 13.8], [17.4, f.L]]) slab(k, f, a, b, 0, .22, 0, .75, marble, A);
    slab(k, f, 0, f.L, 0, .16, 5, 5.45, marble, A);
    slab(k, f, 0, f.L, 0, .2, 13.15, 13.5, marble, A);
    course(k, f, 14.2, PROFILE.grand, '#b9ad96', A);
    dentils(k, f, .3, f.L - .3, 13.5, .28, .1, .75, '#b9ad96', .62);
    balustrade(k, f, .3, f.L - .3, 14.75, 1.55, -.1, .22, marble, { posts: 4 });
    slab(k, f, 5.25, 16.75, 0, .14, 11.95, 12.75, marble, A);
    words(k, f, 11, 12.35, .16, 9.6, .62, 'WILBUR · THEATRE', { fg: '#4f493e', font: '500 {}px Georgia, "Times New Roman", serif', glow: 0, size: .8 });
    for (const s of [1.55, f.L - 1.55]) {
      slab(k, f, s - .85, s + .85, 0, .12, 11.95, 12.7, marble, A);
      disc(k, ...xyz(f, s, .15, 12.32), .25, f.n, '#bdb4a2', { seg: 10 });
      slab(k, f, s - .75, s + .75, 0, .15, .8, 3.75, marble, A);
      slab(k, f, s - 1, s + 1, 0, .3, 3.75, 4.05, marble, A);
      poster(k, { ...f, at: (q, d) => f.at(q, d + .1) }, s, 1, 1.05, 2.6, s > 5 ? 1 : 2);
    }
    for (const s of c) {
      archWindow(k, f, s, 5.95, 1.75, 4.75, { glass: '#2b3540', stone: marble, ring: .42, depth: .2, sill: false, bars: false });
      slab(k, f, s - .88, s + .88, .05, .13, 9.2, 9.4, marble, A);
      arch(k, ...xyz(f, s, .08, 9.35).slice(0, 1), 9.38, xyz(f, s, .08, 0)[2], 1.7, 1.3, f.n, '#cfc7b6', { finish: SURF.ASHLAR });
      disc(k, ...xyz(f, s, .16, 9.92), .3, f.n, '#b3aa97', { seg: 10 });
      slab(k, f, s - .22, s + .22, 0, .34, 10.95, 11.6, marble, A);
      if (k.lod < 2) {
        for (const q of [-.29, .29, 0]) slab(k, f, s + q - (q ? .02 : .05), s + q + (q ? .02 : .05), .05, .12, 5.95, 9.2, '#e6e1d5');
        for (let y = 6.5; y < 9.1; y += .55) slab(k, f, s - .86, s + .86, .05, .11, y, y + .04, '#e6e1d5');
      }
      slab(k, f, s - 1.75, s + 1.75, 0, .5, 3.45, 3.85, marble, A);
      const T = y => xyz(f, s, .5, y);
      k.poly([xyz(f, s - 1.95, .55, 3.85), xyz(f, s + 1.95, .55, 3.85), T(4.55)], marble, SURF.ASHLAR, [f.n[0], 0, f.n[1]]);
      for (const e of [-1, 1]) {
        k.poly([xyz(f, s + e * 1.95, 0, 3.85), xyz(f, s + e * 1.95, .55, 3.85), T(4.55), xyz(f, s, 0, 4.55)], marble, SURF.ASHLAR, [f.u[0] * e * .3, 1, f.u[1] * e * .3]);
        slab(k, f, s + e * 1.5 - .25, s + e * 1.5 + .25, 0, .3, 0, 3.45, marble, A);
        const [x, z] = f.at(s + e * 1.42, .36);
        k.cyl(x, z, .16, .14, .3, 3.2, marble, { seg: 10 });
        slab(k, f, s + e * 1.42 - .2, s + e * 1.42 + .2, .15, .56, 3.2, 3.45, marble, A);
      }
      pane(k, f, s - 1.2, s + 1.2, 0, 3.45, '#20252b', { d: .03 });
      doors(k, f, s, 1.7, 2.55, { frame: '#1d2a30' });
    }
    poster(k, f, 8.72, .95, 1, 1.9, 0); poster(k, f, 13.28, .95, 1, 1.9, 1);
    slab(k, f, 3.7, 18.3, 0, 1.05, 5.42, 5.58, '#1b1d1f', { metal: true, bottom: true });
    railing(k, f, 3.7, 18.3, 5.58, 1.05, 1.02);
    if (k.lod < 2) for (const s of [3.9, 8.6, 13.4, 18.1]) slab(k, f, s - .07, s + .07, 0, .8, 4.95, 5.42, '#1b1d1f', { metal: true });
    slab(k, f, .5, .95, .35, 2.75, 5.2, 9.9, '#16181b', { metal: true });
    slab(k, f, .5, .95, .35, 2.75, 9.9, 10.7, '#16181b', { metal: true });
    for (const y of [5.6, 9.5]) slab(k, f, .65, .8, 0, .4, y, y + .14, '#16181b', { metal: true });
    for (const dir of [1, -1]) sideFace(k, { ...f, at: (q, d) => f.at(q + dir * .25, d) }, .725, 7.95, 1.55, 2.25, 5.3, dir, (ctx, W, H) => {
      ctx.fillStyle = '#16181b'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#f0c26a'; ctx.fillRect(W * .06, H * .18, W * .88, H * .79);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `700 ${H * .062}px Arial`; ctx.fillText('THE WILBUR', W / 2, H * .11, W * .9);
      ctx.fillStyle = '#7c2430'; ctx.font = `800 ${H * .11}px Arial`; ctx.fillText('LIVE', W / 2, H * .5, W * .8); ctx.fillText('TONIGHT', W / 2, H * .66, W * .8);
    }, { px: 256, glow: .6 });
  },
};

const METRO = C([[-473.2, -127.5], [-494.5, -137.9], [-485.7, -178.9], [-461.6, -174], [-465.1, -158.4], [-468.3, -159], [-469.3, -154.1], [-472.2, -154.7], [-472.6, -153], [-474.8, -153.4], [-476, -147.4], [-466.5, -143.2]]);
const HOUSE = C([[-430.5, -129.4], [-468.5, -147.3], [-467.5, -150], [-463.7, -148.1], [-459, -159.2], [-453.6, -168.3], [-447.2, -176.6], [-444.1, -180], [-439.7, -184.2], [-413.3, -171.4], [-414.1, -169.5], [-411.4, -168.4]]);
const STAGE = C([[-439.7, -184.2], [-445.2, -186.2], [-439.3, -204.7], [-440.7, -205.1], [-438.6, -210.6], [-405, -207], [-405.8, -202], [-394.5, -200.2], [-393.6, -180.8], [-401, -164], [-411.4, -168.4], [-414.1, -169.5], [-413.3, -171.4]]);
const BACK = C([[-469.7, -144.6], [-468.5, -147.3], [-430.5, -129.4], [-439.4, -111.3], [-473.2, -127.5], [-466.5, -143.2]]);
const lime = '#cbc3b1';
const wang = {
  name: 'Wang Theatre', home: HOME, wide: true, clear: true, height: 49, outline: [METRO, C([[-474.6, -156], [-470.4, -155.4], [-470.6, -150.4], [-474.8, -151]]), HOUSE, STAGE, BACK], error: [.12, .7, 3],
  trees: C([[-430, -213.9], [-422, -212.7], [-414, -211.6], [-406, -210.4], [-398, -209.2]]),
  build(k) {
    const west = pick(METRO, ...C([[-490, -158]])[0]), A = { finish: SURF.ASHLAR }, n = 11, L = west.L, e0 = 5.2, W = (L - 2 * e0) / (n - 2);
    const cx = i => i === 0 ? e0 / 2 : i === n - 1 ? L - e0 / 2 : e0 + W * (i - .5);
    const isWest = a => Math.hypot(a[0] - west.a[0], a[1] - west.a[1]) < .1;
    const punched = { wall: lime, finish: SURF.ASHLAR, glass: '#2f3b40', refl: .35, bay: 3.8, floor: 3.35, win: [.42, .6], recess: .3, bars: [1, 1] };
    k.prism(METRO, 0, 46.5, (i, a) => isWest(a) ? { wall: lime, finish: SURF.ASHLAR, blank: true } : { ...punched, wall: '#b9ad97' }, { floor: '#8f8b82', wall: lime, height: 1.4, finish: SURF.ASHLAR });
    slab(k, west, 0, L, 0, .35, 5.1, 5.75, lime, A);
    course(k, west, 13.9, PROFILE.cornice, lime, A);
    dentils(k, west, .2, L - .2, 13.05, .22, .12, .35, lime, .5);
    slab(k, west, 0, L, 0, .25, 17.35, 17.7, lime, A);
    slab(k, west, 0, L, 0, .3, 40.1, 40.5, lime, A);
    course(k, west, 46.6, PROFILE.grand, lime, A);
    dentils(k, west, .2, L - .2, 45.2, .4, .15, .9, lime, .8);
    const green = '#2f4a44';
    for (let i = 0; i < n; i++) {
      const s = cx(i), end = i === 0 || i === n - 1, w = end ? 1.9 : 2.5;
      glazed(k, west, s - w / 2, s + w / 2, 6.3, 9.1, { cols: 2, rows: 2, frame: green, glass: '#333f45' });
      pane(k, west, s - w / 2, s + w / 2, 9.1, 10.05, '#3a463f', { d: .05, metal: true });
      glazed(k, west, s - w / 2, s + w / 2, 10.05, 12.7, { cols: 2, rows: 2, frame: green, glass: '#333f45' });
      if (end && k.lod < 2) for (const y of [6.3, 10.05]) { slab(k, west, s - 1.2, s + 1.2, 0, .3, y - .25, y, lime, A); slab(k, west, s - 1.25, s + 1.25, 0, .32, y + 2.75, y + 3.05, lime, A); }
      for (const q of end ? [0] : [-.75, .75]) glazed(k, west, s + q - (end ? .75 : .5), s + q + (end ? .75 : .5), 14.9, 16.6, { cols: 1, rows: 2, frame: green, glass: '#333f45' });
      for (let j = 0; j < 9; j++) {
        const y = 18.4 + j * 3.08 + (j > 6 ? .75 : 0);
        glazed(k, west, s - .95, s + .95, y, y + 1.95, { cols: 2, rows: 2, frame: green, glass: '#333f45', recess: .1 });
        if (k.lod < 2) { slab(k, west, s - 1.15, s + 1.15, 0, .2, y - .2, y, lime, A); if (j === 0) { slab(k, west, s - 1.3, s + 1.3, 0, .35, y + 2.15, y + 2.4, lime, A); for (const e of [-1, 1]) slab(k, west, s + e * 1.1 - .13, s + e * 1.1 + .13, 0, .18, y, y + 2.15, lime, A); } }
      }
      if (k.lod < 2) for (const e of end ? [] : [0]) slab(k, west, s - W / 2 - .3 + e, s - W / 2 + .3 + e, 0, .2, 14.9, 16.7, '#b8ae9a', A);
    }
    for (let i = 1; i < n; i++) {
      const s = e0 + W * (i - 1);
      if (i > 1 && i < n - 1 + 1) {
        const [x, z] = west.at(s, .2);
        slab(k, west, s - .55, s + .55, 0, .85, 5.75, 6.25, lime, A);
        k.cyl(x, z, .46, .4, 6.25, 12.35, lime, { seg: 14, finish: SURF.ASHLAR });
        slab(k, west, s - .62, s + .62, 0, .72, 12.35, 12.6, lime, A);
        if (!k.lod) for (const e of [-1, 1]) disc(k, ...xyz(west, s + e * .45, .74, 12.35), .2, west.n, '#b8ae9a', { seg: 10 });
        slab(k, west, s - .5, s + .5, 0, .62, 12.6, 13, lime, A);
      }
      if (i < n - 1 && k.lod < 2) balustrade(k, west, s + .5, s + W - .5, 5.75, .85, .2, .48, lime, { posts: 1 });
    }
    for (const [a, b] of [[0, 1.4], [3.8, 5.6], [L - 1.4, L]]) slab(k, west, a, b, 0, .22, 5.75, 13, lime, A);
    const bays = [[.9, 4.4], [5.4, 9.2], [9.9, 14.8], [15.6, 20.2], [21, 25.6], [26.4, 31], [31.8, 36], [37, 41]];
    bays.forEach(([a, b], i) => {
      if (b > L - .4) b = L - .4;
      if (i > 2 && i < 6) { pane(k, west, a, b, 0, 4.6, '#241f1a', { d: .04 }); for (const q of [.27, .73]) doors(k, west, a + (b - a) * q, 1.8, 2.7, { d: .16 }); glazing(k, west, a + .15, b - .15, 3.1, 4.4, { d: .12 }); }
      else { slab(k, west, a, b, 0, .14, 0, .55, '#55524c', { finish: SURF.GRANITE }); glazed(k, west, a, b, .55, 4.5, { cols: Math.round((b - a) / 1.5), rows: 1, frame: '#3b4042', glass: i === 2 ? '#26406a' : '#35424a', d: .06 }); }
    });
    for (let i = 0; i < bays.length - 1; i++) slab(k, west, bays[i][1] + .05, bays[i + 1][0] - .05, 0, .28, .7, 5.1, lime, A);
    const m0 = 13.4, m1 = L - .5, gold = '#c9b27a', teal = '#4f7a70';
    slab(k, west, m0, m1, .2, 3.7, 4.55, 5.55, gold, { metal: true, bottom: true });
    slab(k, west, m0 - .1, m1 + .1, .2, 3.82, 5.55, 5.68, teal, { metal: true });
    slab(k, west, m0 - .1, m1 + .1, .2, 3.82, 4.42, 4.55, teal, { metal: true });
    for (let s = m0 + 14; s < m1 - 1; s += 2.6) pane(k, west, s, s + 1.9, 4.75, 5.4, '#a9c6c8', { d: 3.72 });
    if (k.lod < 2) {
      const crest = [], c0 = m0 + 6.2, r = 6;
      for (let i = 0; i <= 12; i++) { const u = -1 + i / 6; crest.push([c0 + u * r, 5.6 + 1.35 * Math.sqrt(Math.max(0, 1 - u * u * .92)) - .3]); }
      k.poly([xyz(west, c0 - r, 3.9, 4.5), xyz(west, c0 + r, 3.9, 4.5), ...crest.reverse().map(([s, y]) => xyz(west, s, 3.9, y))], gold, 0, [west.n[0], 0, west.n[1]]);
      k.poly([xyz(west, c0 - r, 3.7, 4.5), xyz(west, c0 + r, 3.7, 4.5), ...crest.map(([s, y]) => xyz(west, s, 3.7, y))], gold, 0, [-west.n[0], 0, -west.n[1]]);
      words(k, west, c0, 5.45, 3.93, 8.4, 1.25, 'WANG THEATRE', { fg: '#fff6da', font: '700 {}px Georgia, "Times New Roman", serif', glow: .8 });
      const b = [];
      for (let s = m0 + .4; s < m1; s += .55) b.push([...xyz(west, s, 3.86, 4.48), '#ffe2a8']);
      for (let s = m0 + .8; s < m1; s += 1.1) for (const d of [1.2, 2.4]) b.push([...xyz(west, s, d, 4.5), '#ffe2a8']);
      k.bulbs(b, .06, 2);
    }
    const q = L * .7;
    slab(k, west, q - .28, q + .28, .5, 5.1, 6.6, 12.6, '#1a1c1f', { metal: true });
    slab(k, west, q - .3, q + .3, .45, 5.15, 11.35, 12.7, '#a3161f', { metal: true });
    slab(k, west, q - .1, q + .1, 0, .6, 7.2, 7.4, '#1a1c1f', { metal: true }); slab(k, west, q - .1, q + .1, 0, .6, 11.6, 11.8, '#1a1c1f', { metal: true });
    for (const dir of [1, -1]) sideFace(k, { ...west, at: (s, d) => west.at(s + dir * .32, d) }, q, 9.65, 2.8, 4.5, 6, dir, (ctx, W2, H) => {
      ctx.fillStyle = '#a3161f'; ctx.fillRect(0, 0, W2, H * .21); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 ${H * .1}px Georgia, serif`; ctx.fillText('BOCH CENTER', W2 / 2, H * .11, W2 * .92);
      const g = ctx.createLinearGradient(0, H * .2, W2, H); g.addColorStop(0, '#12265e'); g.addColorStop(1, '#2f6fc0'); ctx.fillStyle = g; ctx.fillRect(W2 * .03, H * .23, W2 * .94, H * .74);
      ctx.fillStyle = '#f5e3a2'; ctx.font = `700 ${H * .13}px Georgia, serif`; ctx.fillText('THE WANG', W2 / 2, H * .48, W2 * .8); ctx.font = `600 ${H * .07}px Georgia, serif`; ctx.fillText('TREMONT STREET', W2 / 2, H * .66, W2 * .8);
    }, { px: 512, glow: .7 });

    const red = '#a4604d', cream = '#d9d6c8';
    k.prism(STAGE, 0, 13.6, { wall: red, finish: SURF.BRICK, blank: true }, { floor: '#77706a', wall: red, height: 1, finish: SURF.BRICK, coping: '#b9b2a4' });
    k.prism(BACK, 0, 10.5, { wall: red, finish: SURF.BRICK, blank: true }, { floor: '#8d877d', wall: red, height: .8, finish: SURF.BRICK });
    k.prism(HOUSE, 0, 28, { wall: cream, metal: .3, blank: true }, { floor: '#c9c7bf', wall: cream, height: .9 });
    if (k.lod < 2) for (const f of edges(HOUSE)) if (f.L > 3) for (let s = .5; s < f.L; s += k.lod ? 1.8 : .9) pane(k, f, s, s + .1, 0, 28.6, '#b7b4a6', { d: .05 });
    for (const f of edges(STAGE)) {
      if (f.L < 5 || (f.n[1] > -.6 && f.n[0] < .6)) continue;
      slab(k, f, 0, f.L, 0, .1, 0, .9, '#6e655c', { finish: SURF.GRANITE });
      slab(k, f, 0, f.L, 0, .08, 12.6, 13, '#a6614f', { finish: SURF.BRICK });
      if (k.lod < 2) for (let s = 6; s < f.L - 3; s += 6.6) slab(k, f, s - .02, s + .02, 0, .03, .9, 12.6, '#5d352c');
      if (k.lod < 2) for (let s = 3.2; s < f.L - 2; s += 6.6) { slab(k, f, s - .12, s + .12, 0, .3, 4.4, 4.75, '#26282b', { metal: true }); }
    }
    const roof = C([[-428, -196], [-420, -198], [-412, -192], [-432, -190]]);
    for (const [x, z] of roof) { k.box(x, z, 5.5, 1.6, 13.6, 14.7, '#8b5b4c', { rot: -1.1, finish: SURF.METAL || 0 }); }
    for (let i = 0; i < 6; i++) k.cyl(...C([[-402 + (i % 3) * 2.2, -184 + Math.floor(i / 3) * 2.4]])[0], .7, .7, 13.6, 15.2, '#c3c0b8', { seg: 10, metal: true });
    k.box(...C([[-452, -152]])[0], 4, 2.4, 28, 30.2, '#b9b6ad', { rot: .45 });
  },
};

const LOW1 = C([[-394.5, -200.2], [-384.8, -198.7], [-393.6, -180.8]]), LOW2 = C([[-393.6, -180.8], [-391.8, -154.2], [-404.2, -156.2]]);
const nutrition = {
  name: 'Human Nutrition Research Center low wing', home: HOME, wide: true, clear: true, height: 14.6, outline: [LOW1, LOW2], error: [.2, 1, 4],
  build(k) {
    for (const r of [LOW1, LOW2]) k.prism(r, 0, 14.6, { wall: '#4b3a33', finish: SURF.GRANITE, glass: '#2a3036', refl: .3, bay: 4.6, floor: 4.85, win: [.72, .45], recess: .45, bars: [2, 0] }, { floor: '#a9a59c', wall: '#4b3a33', height: 1 });
  },
};

const PODIUM = C([[-430.3, -447.6], [-424.2, -475.5], [-405.1, -468.1], [-390.6, -465.4], [-347.1, -463.1], [-309, -461.5], [-300.5, -452.1], [-303.6, -385], [-306.5, -385.4], [-306.7, -382.1], [-322.1, -379.5], [-354.8, -374.8], [-356.1, -398.6], [-370.5, -409.3], [-385.2, -410], [-387.3, -374.4], [-400.5, -375.1], [-398.2, -420.9], [-396.3, -445]]);
const TILES = [
  [[-430.3, -447.6], [-424.2, -475.5], [-405.1, -468.1], [-390.6, -465.4], [-347.1, -463.1], [-309, -461.5], [-300.5, -452.1], [-300.9, -443], [-343, -445.5], [-396.3, -445]],
  [[-309, -443.4], [-300.9, -443], [-303.6, -385], [-306.5, -385.4], [-306.7, -382.1], [-309, -381.8]],
  [[-309, -381.8], [-322.1, -379.5], [-354.8, -374.8], [-356.1, -388.5], [-309, -388.5]],
  [[-396.3, -445], [-350, -444], [-350.5, -398], [-356.1, -398.6], [-370.5, -409.3], [-385.2, -410], [-387.3, -374.4], [-400.5, -375.1], [-398.2, -420.9]],
].map(C);
const [[EAST, NORTH], [, SOUTH]] = C([[-324, -455], [-324, -381]]);
const pale = '#c4c5c1', steel = '#6d757a';
const RED = '#e0202c', trim = '#c9ccca', fin = '#aeb4b5';
function amcLogo(k, f, s, y, d, w, h) {
  if (k.lod > 1) return pane(k, f, s - w / 2, s + w / 2, y - h * .4, y + h * .4, RED, { d });
  face(k, f, s, y, d, w, h, (ctx, W, H) => {
    ctx.strokeStyle = RED; ctx.lineWidth = H * .2; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    const r = H * .33, m = H * .52, u = W / 6.4;
    ctx.beginPath(); ctx.arc(u, m, r, 0, Math.PI * 2); ctx.moveTo(u + r, H * .1); ctx.lineTo(u + r, H * .94); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(u * 2.35, H * .94); ctx.lineTo(u * 2.35, m); ctx.arc(u * 2.35 + r * .85, m, r * .85, Math.PI, 0); ctx.lineTo(u * 2.35 + r * 1.7, H * .94);
    ctx.moveTo(u * 2.35 + r * 1.7, m); ctx.arc(u * 2.35 + r * 2.55, m, r * .85, Math.PI, 0); ctx.lineTo(u * 2.35 + r * 3.4, H * .94); ctx.stroke();
    ctx.beginPath(); ctx.arc(u * 5.5, m, r, Math.PI * .27, Math.PI * 1.73); ctx.stroke();
  }, { px: 512, glow: .9 });
}
function amc(k, west, nw, T) {
  const near = k.lod < 2, L = west.L, G0 = .9, G1 = 17.6, joint = '#8e918e';
  const panels = (f, s0, s1, y0, y1) => {
    if (k.lod) return;
    for (let y = y0; y < y1; y += 1.55) slab(k, f, s0, s1, 0, .02, y, y + .035, joint);
    for (let i = 0, y = y0; y < y1; y += 1.55, i++) for (let s = s0 + (i % 2 ? 1.25 : 2.5); s < s1 - .4; s += 2.5) slab(k, f, s - .017, s + .017, 0, .02, y, Math.min(y1, y + 1.55), joint);
  };
  const roofline = (f, s0, s1, out, corner) => {
    const P = (s, d, y) => xyz(f, s, d, y), e0 = corner < 0 ? s0 - out : s0, e1 = corner > 0 ? s1 + out : s1, b0 = corner < 0 ? s0 + 2 : s0, b1 = corner > 0 ? s1 - 2 : s1;
    k.poly([P(s0, 0, T - .9), P(s1, 0, T - .9), P(e1, out, T + .9), P(e0, out, T + .9)], '#8b918f', 0, [f.n[0], -1.6, f.n[1]], true);
    k.poly([P(e0, out, T + .9), P(e1, out, T + .9), P(e1, out, T + 1.35), P(e0, out, T + 1.35)], trim, 0, [f.n[0], 0, f.n[1]], true);
    k.poly([P(b0, -2, T + 1.35), P(b1, -2, T + 1.35), P(e1, out, T + 1.35), P(e0, out, T + 1.35)], '#b7bbb8', 0, [0, 1, 0], true);
    k.poly([P(b0, -2, T), P(b1, -2, T), P(b1, -2, T + 1.35), P(b0, -2, T + 1.35)], '#9da3a1', 0, [-f.n[0], 0, -f.n[1]], true);
    const s = corner < 0 ? s1 : s0;
    k.poly([P(s, 0, T - .9), P(s, out, T + .9), P(s, out, T + 1.35), P(s, -2, T + 1.35), P(s, -2, T - .9)], '#9da3a1', 0, [-f.u[0] * corner, 0, -f.u[1] * corner], true);
  };
  const curtain = (f, s0, s1, y0, y1, cols, out) => {
    glazed(k, f, s0, s1, y0, y1, { cols, rows: 5, frame: '#6d797d', glass: '#5b7f8c', refl: .6, d: .08, win: [.95, .95], recess: .05 });
    if (near) for (let i = 0; i <= cols; i++) { const s = s0 + (s1 - s0) * i / cols; slab(k, f, s - .055, s + .055, .08, out, y0, y1 + (i % 2 ? .25 : .7), fin, { metal: true }); }
    slab(k, f, s0 - .15, s1 + .15, 0, .22, y1, y1 + .4, trim, { metal: true });
  };
  curtain(west, G0, G1, 5.9, 18.6, 12, .5);
  glazed(k, west, G0, G1, 19.7, 22.7, { cols: 10, rows: 1, frame: '#8b9391', glass: '#5a6e74', refl: .5, d: .08, win: [.94, .9] });
  roofline(west, 0, G1 + 2, 2.6, -1);
  for (const [a, b] of [[2.2, 5.6], [7.4, 10.8], [12.6, 16]]) {
    curtain(nw, a, b, 5.9, 18.6, 3, .42);
    glazed(k, nw, a - .4, b + .4, 19.7, 22.7, { cols: 3, rows: 1, frame: '#8b9391', glass: '#5a6e74', refl: .5, d: .08, win: [.92, .9] });
  }
  roofline(nw, Math.max(0, nw.L - 9), nw.L, 2.6, 1);
  panels(nw, 0, nw.L, 6.6, T - 1); panels(west, G1 + 1.9, L, .9, T - 1);
  for (const f of [west, nw]) slab(k, f, 0, f.L, 0, .12, 0, .7, '#3a3d40', { finish: SURF.GRANITE });
  slab(k, west, G1 + 1.8, L, 0, .3, T - .25, T + .25, '#dadbd6'); slab(k, nw, 0, nw.L - 9, 0, .3, T - .25, T + .25, '#dadbd6');

  const C1 = 22.2, R = 6.4, out = 3.4;
  const tray = (f, s0, s1) => {
    slab(k, f, s0, s1, 0, out, 5.1, 5.75, trim, { metal: true, bottom: true });
    slab(k, f, s0 + .15, s1 - .15, 0, out - .2, 3.75, 4.05, '#dfe1de', { metal: true, bottom: true });
    slab(k, f, s0 + .1, s1 - .1, 0, out - .45, 4.05, 5.1, '#2b2f32');
    if (near) for (const y of [4.25, 4.53, 4.81]) slab(k, f, s0 + .08, s1 - .08, out - .5, out - .1, y, y + .11, '#d7dad8', { metal: true });
  };
  tray(west, -out, C1); tray(nw, nw.L - R, nw.L);
  words(k, west, 9.6, 4.6, out - .02, 8.4, .8, '', { fg: '#ffd27a', bg: '#14161a', glow: 1, lines: ['AMC BOSTON COMMON 19'], size: .62 });
  amcLogo(k, west, 7.6, 6.85, out - .35, 5.6, 1.75);
  words(k, west, 13.2, 6.6, out - .3, 4.2, 1.25, 'IMAX', { fg: '#2f7de0', glow: .9, font: '800 {}px Arial, sans-serif', size: .95 });
  slab(k, west, 4.8, 15.4, out - .55, out - .4, 5.75, 5.95, '#4a4f52', { metal: true });
  amcLogo(k, nw, nw.L - R / 2, 6.65, out - .3, 3.6, 1.15);
  const lamps = [];
  if (near) for (let s = -2.6; s < C1 - .4; s += 1.15) for (const d of [.9, 1.9, 2.9]) { const [x, z] = west.at(s, d); lamps.push([x, 3.66, z, d > 1 && d < 2 ? '#ffe2a8' : '#ffcf80']); }
  k.bulbs(lamps, .075, 2.2);

  glazed(k, west, 1, 21, .25, 3.7, { cols: 14, rows: 1, frame: '#3a3e40', glass: '#a5854f', refl: .25, d: .14, win: [.93, .95] });
  for (const s of [5.2, 8.4, 11.6, 14.8]) {
    doorway(k, west, s, 2.1, 2.7, { frame: '#d9dad6', glass: '#b39461', d: .22 });
    if (near) slab(k, west, s - 1.15, s + 1.15, .14, .3, 2.7, 2.86, '#d9dad6', { metal: true });
  }
  if (near) {
    poster(k, west, 2.4, .8, 1.25, 1.9, 1); poster(k, west, 18.2, .8, 1.25, 1.9, 2);
    for (const [i, s] of [[0, 3.6], [1, 7.2], [2, 10.8]].entries()) poster(k, nw, s[1] + .4, 1, 1.5, 2.2, i);
  }
  glazed(k, nw, nw.L - R + .4, nw.L - .5, .4, 3.7, { cols: 4, rows: 1, frame: '#3a3e40', glass: '#a5854f', refl: .25, d: .14, win: [.93, .95] });

  const B = 19.2;
  slab(k, west, B - .5, B + .5, .15, 1.75, 7.2, 20.4, '#b9bebd', { metal: true });
  slab(k, west, B - .35, B + .35, 0, .15, 8, 19.6, '#4c5255', { metal: true });
  if (near) {
    for (let y = 7.6; y < 20; y += .4) slab(k, west, B - .53, B + .53, 1.45, 1.79, y, y + .06, '#8a9091', { metal: true });
    const disc = (f, s, y, d, w) => face(k, f, s, y, d, w, w, (ctx, W, H) => { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(W / 2, H / 2, W * .49, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `800 ${W * .34}px Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('amc', W / 2, H * .5); }, { px: 256, glow: .9 });
    for (const dir of [1, -1]) {
      const g = { ...west, at: (q, d) => west.at(q + dir * .53, d) };
      sideFace(k, g, B, 13, .82, 1.15, 10.4, dir, (ctx, W, H) => { ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = 'THEATRES', q = H / w.length; ctx.font = `800 ${Math.min(W * .95, q * .9)}px Arial, sans-serif`; [...w].forEach((c, i) => ctx.fillText(c, W / 2, q * (i + .5))); }, { px: 160, glow: .9 });
      disc(front(west.at(B + dir * .56, dir > 0 ? 2.1 : -.1), west.at(B + dir * .56, dir > 0 ? -.1 : 2.1)), 1.1, 20.9, 0, 2.3);
    }
    k.box(...west.at(B, 1), .9, 2.1, 19.9, 21.9, '#a9161f', { rot: west.rot });
  }

  glazed(k, west, 23.6, 25.6, 6.4, 12.6, { cols: 1, rows: 3, frame: '#767e80', glass: '#4d6872', refl: .5, d: .06, win: [.92, .94] });
  if (near) { pane(k, west, 23.1, 26.1, .7, 3.3, '#8f9391', { d: .06 }); for (const s of [23.9, 25.3]) pane(k, west, s - .62, s + .62, .12, 2.9, '#6f7b78', { d: .14, metal: true }); }
}

const podium = {
  name: 'Ritz-Carlton Towers podium', home: HOME, wide: true, clear: true, height: 26, outline: TILES, error: [.15, .8, 3],
  build(k) {
    const T = 24.6, east = pick(PODIUM, ...C([[-302, -418]])[0]), south = pick(PODIUM, ...C([[-338, -377]])[0]), corner = pick(PODIUM, ...C([[-314, -381]])[0]), north = pick(PODIUM, ...C([[-328, -462]])[0]), north2 = pick(PODIUM, ...C([[-369, -464]])[0]), west = pick(PODIUM, ...C([[-427, -461]])[0]), nw = pick(PODIUM, ...C([[-415, -472]])[0]);
    const skin = { wall: pale, glass: '#3e4d55', refl: .4, bay: 5.2, floor: 4.6, win: [.62, .5], recess: .3, bars: [3, 0] };
    const cinema = (a, b) => [west, nw].some(f => f && [a, b].every(p => [f.a, f.b].some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < .1)));
    k.prism(PODIUM, 0, 5.8, (i, a, b) => cinema(a, b) ? { wall: pale, finish: SURF.ASHLAR, blank: true } : { wall: '#4c5154', finish: SURF.GRANITE, blank: true }, false);
    k.prism(PODIUM, 5.8, T, (i, a, b) => a[0] > EAST || a[1] < NORTH || a[1] > SOUTH ? { wall: pale, blank: true } : skin, { floor: '#a8a49a', wall: pale, height: 1.1, finish: SURF.ASHLAR });
    const joints = (f, y0, y1, step = 1.55) => { if (!k.lod) for (let y = y0 + step; y < y1; y += step) slab(k, f, 0, f.L, 0, .02, y, y + .03, '#8f918d'); };
    const strips = (f, s0, s1, every, w = 1.5) => { const n = Math.max(1, Math.round((s1 - s0) / every)); for (let i = 0; i < n; i++) { const s = s0 + (s1 - s0) * (i + .5) / n; glazed(k, f, s - w / 2, s + w / 2, 7, 22.6, { cols: 1, rows: 5, frame: '#5b6468', glass: '#3d5058', refl: .5, recess: .05, win: [.9, .86] }); if (k.lod < 2) for (const e of [-1, 1]) slab(k, f, s + e * (w / 2 + .08) - .08, s + e * (w / 2 + .08) + .08, 0, .32, 7, 22.6, '#9aa0a1', { metal: true }); } };
    for (const f of [east, south, corner, north, north2]) {
      slab(k, f, 0, f.L, 0, .35, 5.5, 6.15, '#8c9294', { metal: true });
      slab(k, f, 0, f.L, 0, .3, T - .25, T + .25, '#dadbd6');
      joints(f, 6.2, T);
    }
    const bay = (f, s0, s1, out, tint) => {
      const F = front(f.at(s0, out), f.at(s1, out));
      slab(k, f, s0, s1, 0, out, 6.4, 23.4, '#59676b', { metal: true, bottom: true });
      glazed(k, F, 0, F.L, 6.6, 23.2, { cols: Math.round(F.L / 1.6), rows: 9, frame: '#7f9092', glass: tint, refl: .6, recess: .04, win: [.94, .93] });
      for (const s of [s0, s1]) slab(k, f, s - .12, s + .12, 0, out + .12, 6.2, 23.8, '#c9cfcd', { metal: true });
      slab(k, f, s0 - .1, s1 + .1, 0, out + .25, 23.3, 23.8, '#c9cfcd', { metal: true });
    };
    bay(east, 36, 53, 1.1, '#5f8c88');
    strips(east, 1, 35, 6.8);
    strips(south, 2, south.L - 2, 6.6); strips(corner, 1.5, corner.L - 1.5, 6);
    strips(north, 14, north.L - 1, 6.5); bay(north2, 6, north2.L - 5, .8, '#55707c');
    const street = (f, list, h = 5.4) => { for (const [a, b, o] of list) shop(k, f, a, b, h, { pier: '#4c5154', bg: '#2b3033', frame: '#2a2e31', fascia: 1, ...o }); };
    const E = east.L;
    street(east, [[.6, 12, { name: 'CVS pharmacy', fg: '#d3121c', bg: '#eceae4', door: .25, font: '800 {}px Arial, sans-serif' }], [12.8, 19, {}], [19.8, 31, { name: 'CATHAY BANK', bg: '#8f1722', door: .3 }], [31.8, 38, {}], [38.8, 45, {}], [45.8, E - 13, {}]]);
    street(corner, [[.6, corner.L - .6, { name: 'CVS pharmacy', fg: '#d3121c', bg: '#eceae4', door: .3, font: '800 {}px Arial, sans-serif' }]]);
    const S = south.L, m = Math.round(S / 6.5);
    for (let i = 0; i < m; i++) shop(k, south, S * i / m + .4, S * (i + 1) / m - .4, 5.4, { pier: '#4c5154', bg: '#2b3033', door: i % 2 ? .5 : null });
    const N = north.L;
    glazed(k, north, 13.5, N - 1.5, .5, 5.2, { cols: 14, rows: 2, frame: '#2a2e31', glass: '#46525a' });
    slab(k, north2, 8, 24, .1, 3.6, 4.3, 4.85, '#33383b', { metal: true, bottom: true });
    glazed(k, north2, 1.5, north2.L - 1.5, .4, 5.2, { cols: 24, rows: 2, frame: '#2a2e31', glass: '#5b5346' });
    for (const q of [12, 16, 20]) doorway(k, north2, q, 2.2, 2.9, { d: .14, frame: '#9a7d45', glass: '#5b4b35' });
    words(k, north2, 16, 4.6, 3.64, 9, .42, 'THE RITZ-CARLTON', { fg: '#e7d3a0', font: '500 {}px Georgia, serif', size: .9 });
    for (const q of [8.4, 23.6]) { const [x, z] = north2.at(q, 3.3); k.cyl(x, z, .14, .14, 0, 4.3, '#9a7d45', { seg: 8, metal: true }); }
    if (west && nw) amc(k, west, nw, T);
    const link = nw && edges(PODIUM).find(f => Math.hypot(f.b[0] - nw.a[0], f.b[1] - nw.a[1]) < .5);
    if (link) { joints(link, 6.2, T); slab(k, link, 0, link.L, 0, .3, T - .25, T + .25, '#dadbd6'); slab(k, link, 0, link.L, 0, .35, 5.5, 6.15, '#8c9294', { metal: true }); }

    const Q = C([[-311.9, -449.9]])[0], a0 = -Math.PI * .56, a1 = .06, seg = k.lod > 1 ? 6 : k.lod ? 10 : 18, R0 = 12.4, R1 = 14.6;
    const P = (r, a, y) => [Q[0] + Math.cos(a) * r, y, Q[1] + Math.sin(a) * r], rad = y => R0 + (R1 - R0) * Math.max(0, (y - 5) / 20.5);
    const levels = k.lod > 1 ? [5, 25.5] : [5, 9.1, 13.2, 17.3, 21.4, 25.5];
    for (let i = 0; i < seg; i++) {
      const a = a0 + (a1 - a0) * i / seg, b = a0 + (a1 - a0) * (i + 1) / seg, c = (a + b) / 2, nrm = [Math.cos(c), -.13, Math.sin(c)];
      for (let j = 0; j < levels.length - 1; j++) {
        const y0 = levels[j], y1 = levels[j + 1], shade = j > levels.length - 3 ? '#5c8480' : ['#3a4440', '#443c30', '#32403f'][(i + j) % 3];
        k.poly([P(rad(y0), a, y0), P(rad(y0), b, y0), P(rad(y1), b, y1), P(rad(y1), a, y1)], shade, 0, nrm, true);
        if (k.lod < 2) k.poly([P(rad(y1) + .09, a, y1 - .09), P(rad(y1) + .09, b, y1 - .09), P(rad(y1) + .09, b, y1 + .09), P(rad(y1) + .09, a, y1 + .09)], '#9fb3b0', 0, nrm, true);
      }
      if (k.lod < 2) {
        const w = .06 / R1, y0 = 5, y1 = 25.5;
        k.poly([P(rad(y0) + .1, a - w, y0), P(rad(y0) + .1, a + w, y0), P(rad(y1) + .1, a + w, y1), P(rad(y1) + .1, a - w, y1)], '#9fb3b0', 0, [Math.cos(a), -.13, Math.sin(a)], true);
        if (!k.lod) for (let y = 6.4; y < 25; y += 1.37) k.poly([P(rad(y) + .05, a, y), P(rad(y) + .05, b, y), P(rad(y) + .05, b, y + .05), P(rad(y) + .05, a, y + .05)], '#7d908d', 0, nrm, true);
      }
      k.poly([P(0, 0, 25.4), P(rad(25.5), a, 25.5), P(rad(25.5), b, 25.5)], '#8d9a98', 0, [0, 1, 0]);
      k.poly([P(11, a, 5), P(R0, a, 5), P(R0, b, 5), P(11, b, 5)], '#3b4042', 0, [0, -1, 0]);
      const p = P(R0 - .2, a, 0), q = P(R0 - .2, b, 0);
      k.wall([q[0], q[2]], [p[0], p[2]], 0, 5, { wall: '#25292b', glass: '#58503f', refl: .3, bay: .9, fit: true, floor: 5, win: [.9, .9], recess: .05, bars: [0, 0], metal: .6 });
    }
    k.poly([P(R1, a1, 25.5), P(0, 0, 25.4), P(0, 0, 5), P(R0, a1, 5)], '#59676b', 0, [-Math.sin(a1), 0, Math.cos(a1)]);
    k.poly([P(R1, a0, 25.5), P(0, 0, 25.4), P(0, 0, 5), P(R0, a0, 5)], '#59676b', 0, [Math.sin(a0), 0, -Math.cos(a0)]);
  },
};

const WBASE = [[-48.9, 486], [21.6, 494.6], [15.3, 524.5], [-16.7, 518.3], [-17.3, 520.2], [-27.8, 520.9], [-29.6, 521.9], [-46, 523.2]];
const WTOWER = [[-48.1, 496.5], [.4, 492], [21.6, 494.6], [15.3, 524.5], [-16.7, 518.3], [-17.3, 520.2], [-27.8, 520.9], [-29.6, 521.9], [-46, 523.2], [-46.7, 514.5], [-45.1, 505.1]];
const wBoston = {
  name: 'W Boston', home: 'common', wide: true, clear: true, height: 92, outline: [WBASE], error: [.2, 1, 3.5],
  build(k) {
    const T = 90, y0 = 8, n = 25, F = (T - y0) / n;
    const white = { wall: '#c3ced1', glass: '#86a3ab', refl: .85, bay: 1.5, floor: F, win: [.95, .74], recess: .04, bars: [0, 0], metal: .7 };
    const green = { ...white, wall: '#6d868b', glass: '#4a6d74', refl: .7, bay: 2.4 };
    k.prism(WBASE, 0, y0, { wall: '#aab5b7', glass: '#5b7378', refl: .5, bay: 1.9, floor: 4, win: [.92, .92], recess: .06, bars: [0, 0], metal: .7 }, { floor: '#a7aaa8', wall: '#aab5b7', height: .8 });
    k.prism(WTOWER, y0, T, (i, a) => a[0] < -40 && a[1] < 510 ? white : a[1] > 500 && a[0] < 0 ? green : white, { floor: '#a4a29b', wall: '#c3ced1', height: 1.7 });
    if (!k.lod) for (const f of edges(WTOWER)) if (f.L > 3) for (let j = 1; j <= n; j++) slab(k, f, 0, f.L, 0, .09, y0 + F * j - .12, y0 + F * j + .12, '#d6dedf', { metal: true });
    const st = pick(WBASE, -14, 490);
    slab(k, st, 18, 53, 0, 4.2, 5.4, 6.1, '#c9d0d1', { metal: true, bottom: true });
    for (const s of [30, 34, 38]) doorway(k, st, s, 2.4, 3, { d: .12 });
    words(k, st, 35.5, 5.75, 4.24, 1.6, .6, 'W', { fg: '#c9a8ff', font: '700 {}px Arial, sans-serif', glow: 1.2, size: .95 });
    k.box(-3, 508, 20, 12, T, T + 3.6, '#9aa5a7', { rot: .07 });
  },
};

export const theatreRow = grounded([moxy, wilbur, wang, nutrition, podium, wBoston]);
