import { SURF, PROFILE, place, edges, strip, repeat, balconies, plant, units, signOn, along, turn, tidy, inset, span } from './westend-parts.js';

const TURN = .27;
const hero = (name, home, rings, height, build, more = {}) => {
  const outline = rings.map(r => place(home, r));
  return { name, home, wide: true, ghost: true, height, outline, error: [.2, 1, 3], build: k => build(k, outline, p => place(home, [p])[0]), ...more };
};
const roof = (k, ring, y, wall, floor = '#cfd0cc', height = 1.1) => k.roof(ring, y, { floor, wall, height, thick: .35 });
const lobbyGlass = { wall: '#4a4d4e', glass: '#46555d', refl: .4, bay: 2.6, floor: 4.2, win: [.9, .86], recess: .5, bars: [1, 0] };

const LONGFELLOW = [
  ['One Longfellow Place', [[250.2, -582.2], [259.4, -614.5], [263.3, -613.4], [264.1, -616.3], [284.2, -610.7], [283.4, -607.8], [287.7, -606.6], [278.7, -574.7], [274, -576], [273, -572.8], [266.9, -574.5], [267.4, -576.3], [260.3, -578.2], [259.8, -576.5], [253.3, -578.3], [254.1, -581.1]], [268.8, -594.5]],
  ['Four Longfellow Place', [[307.2, -518.1], [297.5, -520.4], [298.2, -523.3], [292.4, -524.6], [291.7, -521.7], [282, -524], [282.6, -526.9], [279.7, -527.6], [287.9, -562.3], [290.9, -561.6], [291.5, -564.5], [316.8, -558.6], [316.1, -555.7], [319, -555], [310.8, -520.3], [307.9, -521]], [299.3, -541.5]],
];
const TAN = '#b3a68f', pier = [1.15, { wall: TAN, finish: SURF.NONE, blank: true }, { pier: .5, over: .9 }];
const longfellow = LONGFELLOW.map(([name, ring, mid]) => hero(name, 'zakim', [ring], 106, (k, [r], at) => {
  const floor = 2.92, base = 5.2, top = 97, win = { wall: '#6d6557', glass: '#2c3338', refl: .34, floor, win: [.94, .68], recess: .5, bars: [1, 0] };
  const bal = { ...win, wall: '#a89c88', win: [.95, .8], recess: .9 }, rail = { balcony: { out: .95, slab: '#b5a993', rail: '#3f4040' } };
  k.prism(r, 0, base, (i, a, b) => span(a, b) > 6 ? lobbyGlass : { wall: TAN, finish: SURF.NONE, blank: true }, false);
  for (const e of edges(r)) {
    if (e.l < 5) { strip(k, e.a, e.b, base, top, [[e.l, { ...bal, win: [.8, .78] }]], e.i); continue; }
    const n = Math.max(1, Math.round((e.l - 1.15) / 4.5)), list = [pier];
    for (let i = 0; i < n; i++) { const mid = n > 4 && Math.abs(i - (n - 1) / 2) < 1.1; list.push([3.35, mid || n < 4 && i === 0 ? bal : win, mid || n < 4 && i === 0 ? rail : null], pier); }
    strip(k, e.a, e.b, base, top, list, e.i);
  }
  k.prism(r, top, top + 1.6, { wall: TAN, finish: SURF.NONE, blank: true }, { floor: '#d4d3cc', wall: TAN, height: .5 });
  const [x, z] = at(mid), oct = d => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2 + TURN; return [x + Math.cos(a) * d, z + Math.sin(a) * d]; });
  k.prism(oct(7.2), top + 1.6, top + 6.4, { wall: '#c5b9a3', finish: SURF.NONE, glass: '#4b4943', refl: .1, bay: 2.8, floor: 4.8, win: [.5, .4], recess: .4 }, { floor: '#a7a59d', wall: '#c5b9a3', height: 1 });
  if (k.lod < 2) { k.box(x, z, 5, 4, top + 6.4, top + 8.8, '#9b9c98', { rot: TURN }); k.cyl(x + 2, z - 1, .1, .05, top + 8.8, top + 15, '#8c9093', { seg: 6 }); }
  units(k, r, top + 1.6, 5, TURN);
}));

const slabTower = ({ name, home = 'zakim', ring, top, floor, wall, finish = SURF.BRICK, slab = '#dedbd2', rail = '#a9a9a4', ends = 'windows', axis = [.27, -.963], mid, crown = 5, glass = '#39444b', bay = 7.6, floorTone = '#cfd0cb' }) => hero(name, home, [ring], top + crown, (k, [r], at) => {
  const base = 3.8, plain = { wall, finish, floor }, win = { ...plain, glass, refl: .3, win: [.44, .5], recess: .22, bars: [1, 0] };
  const bal = { wall: slab, glass: '#30383d', refl: .22, floor, win: [.96, .76], recess: 1, bars: [2, 0] }, rails = { balcony: { out: 1.3, slab, rail } };
  k.prism(r, 0, base, (i, a, b) => span(a, b) > 7 ? { ...lobbyGlass, floor: base } : { ...plain, blank: true }, false);
  for (const e of edges(r)) {
    const long = Math.abs(e.n[0] * axis[0] + e.n[1] * axis[1]) < .5;
    if (e.l < 4) strip(k, e.a, e.b, base, top, [[e.l, { ...plain, blank: true }]], e.i);
    else if (long || ends === 'balconies') {
      const n = Math.max(1, Math.round(e.l / bay)), list = [];
      for (let i = 0; i < n; i++) list.push([.32, { ...plain, blank: true }], [.3, { ...win, win: [.62, .52] }], [.38, bal, rails]);
      strip(k, e.a, e.b, base, top, list.map(c => [c[0] * bay, ...c.slice(1)]), e.i);
    } else if (ends === 'blank') strip(k, e.a, e.b, base, top, [[4, { ...plain, blank: true }], [1.6, { ...win, win: [.9, .5] }], [4, { ...plain, blank: true }]], e.i);
    else strip(k, e.a, e.b, base, top, repeat(e.l, [[1.4, { ...plain, blank: true }], [2.6, { ...win, win: [.72, .5] }]], [[1.2, { ...plain, blank: true }]]), e.i);
  }
  if (k.lod < 2) k.sweep(r, base, PROFILE.band, slab);
  roof(k, r, top, wall, floorTone);
  if (mid) { const [x, z] = at(mid); plant(k, x, z, 9, 7, top, top + crown - 1.2, TURN, { wall: '#b3ada2' }); if (k.lod < 2) k.box(x + 1, z + 7, 4, 3.4, top, top + 2.6, '#a29d93', { rot: TURN }); }
  units(k, r, top, 6, TURN, ring.length);
});

const park = [
  slabTower({ name: 'Two Hawthorne Place', top: 46, floor: 2.75, wall: '#80604f', mid: [153, -617], axis: [.27, -.963], ring: [[157.8, -580.8], [137, -586.7], [139, -593.5], [136, -594.4], [141.7, -614.5], [144.7, -613.6], [146.4, -619.5], [143.4, -620.4], [149.2, -640.4], [152.2, -639.6], [154.5, -647.3], [175.2, -641.4], [173, -633.6], [175.6, -632.9], [169.8, -612.8], [167.2, -613.6], [165.5, -607.7], [168.1, -606.9], [162.3, -586.8], [159.7, -587.6]] }),
  slabTower({ name: 'Nine Hawthorne Place', top: 44.5, floor: 2.7, wall: '#80604f', mid: [204, -667], ring: [[205.8, -631.2], [185, -637.2], [186.9, -644], [183.9, -644.8], [189.7, -664.9], [192.7, -664.1], [194.4, -670], [191.4, -670.8], [197.2, -690.9], [200.2, -690], [202.4, -697.8], [223.2, -691.8], [221, -684.1], [223.6, -683.4], [217.8, -663.3], [215.2, -664], [213.5, -658.1], [216.1, -657.4], [210.3, -637.3], [207.7, -638]] }),
  slabTower({ name: 'One Emerson Place', top: 46, floor: 2.6, wall: '#8b7a6a', slab: '#cfc9bc', mid: [-54, -695], floorTone: '#8d8880', ring: [[-53, -663], [-66.8, -666.9], [-67.3, -665.3], [-74.7, -667.4], [-72.3, -675.8], [-74.3, -676.3], [-68.2, -697.5], [-65.9, -696.8], [-64.5, -701.5], [-67.1, -702.2], [-61.2, -722.9], [-59.3, -722.4], [-57.6, -728.2], [-36, -722], [-38.8, -712.2], [-37.4, -711.8], [-42, -695.6], [-44.1, -696.1], [-45.9, -690.1], [-43.8, -689.5], [-47.9, -675.2], [-49.4, -675.6]] }),
  slabTower({ name: 'Six Whittier Place', top: 48, floor: 2.9, wall: '#c6c8c7', finish: SURF.NONE, slab: '#e4e2db', rail: '#8f8578', ends: 'blank', mid: [111, -822], floorTone: '#c4c4bf', ring: [[113.9, -789.5], [92.9, -795.4], [96.3, -807.2], [94.5, -807.7], [98.7, -822.7], [101, -822.1], [102.9, -828.9], [100.5, -829.5], [104.7, -844.4], [107.4, -843.7], [110.8, -855.5], [130.9, -849.9], [128.9, -843], [131.3, -842.4], [125.8, -823.1], [123.4, -823.8], [121.3, -816.2], [124, -815.5], [118.6, -796.5], [116.1, -797.2]] }),
  slabTower({ name: 'Eight Whittier Place', top: 64, floor: 2.62, wall: '#96806f', slab: '#ddd8cd', rail: '#b6b1a7', ends: 'balconies', bay: 8.6, mid: [49, -791], crown: 6, ring: [[60.9, -768.7], [29.3, -777.8], [39, -811.5], [70.6, -802.5]] }),
  slabTower({ name: 'Ten Emerson Place', top: 62, floor: 2.55, wall: '#96806f', slab: '#ddd8cd', rail: '#b6b1a7', ends: 'balconies', bay: 8.2, mid: [-66, -761], crown: 5.4, floorTone: '#8d8880', ring: [[-86.5, -751.3], [-77.3, -783.1], [-46.2, -774.2], [-55.4, -742.4]] }),
  slabTower({ name: 'Amy Lowell House', top: 32, floor: 2.8, wall: '#a5988a', slab: '#8d8579', rail: '#4c4a47', bay: 5.4, axis: [.95, .31], mid: [190, -823], ring: [[181.5, -794.3], [174.4, -796.6], [175.3, -799.2], [171, -800.7], [174.5, -811], [178.6, -809.7], [179.3, -812], [167.4, -815.9], [170, -823.9], [167.2, -824.8], [170, -833.2], [172.8, -832.3], [174, -835.9], [227.8, -818.3], [226.6, -814.7], [229.6, -813.8], [226.8, -805.3], [223.9, -806.3], [221.2, -798.3], [184.5, -810.3], [183.7, -808], [190.5, -805.8], [187, -795.2], [182.3, -796.7]] }),
  slabTower({ name: 'The Blackstone', home: 'beacon', top: 30, floor: 2.65, wall: '#8a5b49', bay: 6.4, axis: [0, 1], mid: [134, -471], crown: 4.5, ring: [[126.2, -462.8], [126.1, -462.6], [111.8, -476.2], [110.7, -475], [103.8, -481.6], [119.1, -497.4], [126.4, -490.5], [124.2, -488.1], [132.9, -479.8], [148, -479.9], [148, -483.3], [157.6, -483.4], [157.9, -461.2], [157.3, -461.2], [157.3, -458.9], [147.3, -458.8], [147.2, -460.3], [126.3, -460.1]] }),
];

const frameTower = (name, home, rings, levels, wall, glass, mid) => hero(name, home, rings, Math.max(...levels) + 4, (k, outs, at) => {
  outs.forEach((r, i) => {
    const top = levels[i], spec = { wall, finish: SURF.NONE, glass, refl: .42, bay: 3.5, floor: 3.05, win: [.72, .78], recess: .35, bars: [1, 0] };
    k.prism(r, 0, 4.4, { ...lobbyGlass, floor: 4.4 }, false);
    for (const e of edges(r)) {
      if (e.l < 6) { k.wall(e.a, e.b, 4.4, top, spec, 0, e.i); continue; }
      const list = repeat(e.l, [[7, spec], [3.4, { ...spec, bay: 3.4, win: [.92, .82], recess: .8 }, { balcony: { out: 1.2, slab: '#d9d8d2', rail: '#7e9499' } }]], [[3.5, spec]]);
      strip(k, e.a, e.b, 4.4, top, list, e.i);
    }
    if (k.lod < 2) k.sweep(r, 4.4, PROFILE.band, wall);
    roof(k, r, top, wall, '#d6d7d3');
    units(k, r, top, 5, TURN, i + 2);
  });
  const [x, z] = at(mid); plant(k, x, z, 9, 5, Math.max(...levels), Math.max(...levels) + 3.4, TURN);
});
const asteria = frameTower('Asteria at West End', 'zakim', [[[-27.6, -659.6], [-20.2, -685], [-1, -679.5], [-1.6, -676.3], [-5.9, -652.8]], [[-20.2, -685], [-15, -703], [4.4, -697.6], [-1, -679.5]], [[-1.6, -676.3], [36.6, -673.8], [36.2, -664.8], [38.6, -664.7], [38.3, -655], [-5.7, -656.4]]], [41, 28, 37], '#dfe0d8', '#6f8784', [-12, -668]);
const vesta = frameTower('Vesta at West End', 'zakim', [[[-118.6, -680], [-115.1, -690.9], [-114.4, -690.7], [-107.1, -713.7], [-105.3, -713.1], [-104, -717.5], [-85.4, -711.7], [-97.6, -673.4]]], [48], '#d3cec2', '#5d7078', [-101, -696]);

const ALCOTT = [[241.7, -814.3], [233.1, -792.7], [252, -783.5], [269.3, -758.6], [287.2, -772.4], [263.6, -803.4]];
const alcott = hero('The Alcott', 'zakim', [ALCOTT], 152, (k, [r], at) => {
  const glass = { wall: '#40525b', glass: '#6d8b98', refl: .72, bay: 1.6, floor: 3.2, win: [.96, .86], recess: .08, bars: [0, 0] }, line = '#e6ebec';
  const T = ([242.5, -813.5, 254, -784.5, 269.3, -758.6, 287.2, -772.4, 263.6, -803.4]).reduce((a, v, i, l) => i % 2 ? a : [...a, at([v, l[i + 1]])], []);
  k.prism(r, 0, 9, { ...lobbyGlass, wall: '#6b7377', floor: 9, bay: 3.4 }, '#9aa1a3');
  k.prism(T, 9, 145, glass, { floor: '#c8ccca', wall: '#7f979f', height: 6.4, thick: .3 });
  if (k.lod < 2) for (const e of edges(T)) {
    for (let y = 9; y <= 146; y += 12.8) { const c = along(e.a, e.b, e.l / 2, .16); k.box(c[0], c[1], e.l + .3, .34, y, y + .55, line, { rot: turn(e.a, e.b) }); }
    k.fins(e.a, e.b, 9, 138, { every: 4.1, w: .32, out: .3, colour: line });
    if (e.l > 24) { const p = along(e.a, e.b, .5), q = along(e.a, e.b, 4.1); balconies(k, p, q, 21.8, 125, 12.8, { out: 1.8, slab: '#dfe4e4', rail: '#8fa7ad' }); }
  } else for (const e of edges(T)) for (let y = 9; y <= 146; y += 12.8) k.wall(along(e.a, e.b, 0, .7), along(e.a, e.b, e.l, .7), y, y + .9, line);
  const [x, z] = at([264, -782]); plant(k, x, z, 14, 9, 145, 149.5, .92, { wall: '#d2d5d2' });
});

const NASHUA = [[[436.3, -847.5], [408.3, -886.8], [413, -890.4], [409.7, -894.8], [394.2, -884.1], [354.1, -855.3], [383.9, -813.8], [408.3, -831.1], [412.4, -825.4], [429.1, -837.2], [427.9, -839.2]], [[381.3, -817.6], [354.1, -855.3], [370.8, -867.1], [398, -829.4]], [[389.9, -840.6], [383.1, -850], [405.9, -865.9], [412.7, -856.8]]];
const avalon = hero('Avalon North Station', 'zakim', NASHUA, 142, (k, [pod, A, B], at) => {
  const white = { wall: '#e2e4e3', glass: '#4d6472', refl: .45, bay: 3.1, floor: 3.35, win: [.6, .7], recess: .3, bars: [1, 0] }, blue = { wall: '#4c5e69', glass: '#5f7d8e', refl: .66, bay: 1.55, floor: 3.35, win: [.95, .82], recess: .1 };
  k.prism(pod, 0, 14, { ...lobbyGlass, floor: 7, bay: 3.2 }, '#a5a9a9');
  k.prism(A, 14, 137, white, false); roof(k, A, 137, '#e2e4e3');
  k.prism(B, 14, 118.5, blue, false); roof(k, B, 118.5, '#5f717c');
  for (const e of edges(A)) k.fins(e.a, e.b, 14, 138, { every: 6.2, w: .5, out: .35, colour: '#eef0ef' });
  if (k.lod < 2) for (let y = 14; y < 118; y += 13.4) k.sweep(B, y, [[0, -.25], [.25, -.25], [.25, .25], [0, .25]], '#dfe3e4');
  const [x, z] = at([376, -842]); plant(k, x, z, 16, 6, 137, 141, .97, { wall: '#cfd3d3' });
});

const staniford = hero('50 Staniford Street', 'beacon', [[[250.5, -467.8], [257.5, -496.9], [323.5, -478.1], [314.7, -447.9], [248.7, -466.8]], [[301.7, -484.3], [308.2, -508.8], [328.4, -503], [323.5, -478.1]]], 50, (k, outs, at) => {
  const r = [[248.7, -466.8], [257.5, -496.9], [323.5, -478.1], [314.7, -447.9]], W = '#e3e4e1';
  k.prism(inset(r, 1.6), 0, 5, { ...lobbyGlass, bay: 3, floor: 5 }, false);
  k.cap(r, 5, W, 0, true);
  k.prism(r, 5, 40.6, { wall: W, glass: '#2f3b43', refl: .4, bay: 3.05, floor: 4.45, win: [.8, .56], recess: .5, bars: [1, 0] }, false);
  k.prism(r, 40.6, 44.6, { wall: W, blank: true }, { floor: '#d9dad6', wall: W, height: .8 });
  for (const e of edges(r)) { k.fins(e.a, e.b, 5, 44.6, { every: 3.05, w: .42, out: .34, colour: W }); if (k.lod < 2) for (let i = 0; i <= Math.round(e.l / 9.15); i++) { const c = along(e.a, e.b, Math.min(e.l - .6, .6 + i * 9.15), -.7); k.box(c[0], c[1], .9, .9, 0, 5, W, { rot: turn(e.a, e.b) }); } }
  plant(k, 285, -473, 34, 9, 44.6, 49, .28, { wall: '#cfd0cc', fans: 5 });
  k.prism(outs[1], 0, 11.5, { wall: '#c9c8c1', glass: '#3b4a52', refl: .3, bay: 4.4, floor: 3.8, win: [.76, .5], recess: .5 }, { floor: '#b9b8b2', wall: '#c9c8c1', height: 1 });
  units(k, outs[1], 11.5, 4, .28);
});

const WESTENDPLACE = [[337.1, -636.6], [330.9, -636.4], [325.1, -637.6], [323.7, -636], [287.5, -645.7], [288.4, -647.6], [284.8, -648.9], [288.4, -662.9], [292.3, -661.4], [293, -663.5], [331.7, -652.8], [334.6, -652.6], [337.1, -653.3], [339.8, -654.9], [341.2, -656.7], [342.3, -659], [342.5, -661.2], [342.2, -664], [312.5, -706.8], [305.6, -709.3], [312.6, -733], [356.3, -672.1], [357.9, -667.4], [358.6, -664.1], [358.3, -657.1], [354, -646], [344.6, -638.8]];
const westEndPlace = hero('West End Place', 'zakim', [WESTENDPLACE, [[326.6, -661], [329.4, -661], [329.4, -657.6], [326.6, -657.6]]], 38, (k, [r]) => {
  const brick = { wall: '#875141', finish: SURF.BRICK, glass: '#3b464d', refl: .3, bay: 3.3, floor: 3.05, win: [.5, .56], recess: .3, bars: [1, 1], fit: true }, stone = '#cbb9a0';
  k.prism(r, 0, 4.4, { wall: stone, finish: SURF.NONE, glass: '#35434b', refl: .35, bay: 4, floor: 4.4, win: [.72, .72], recess: .4 }, false);
  k.prism(r, 4.4, 28.8, brick, false);
  k.prism(r, 28.8, 34.6, { ...brick, wall: '#9b6a55', win: [.6, .6] }, { floor: '#5c5d60', wall: stone, height: .9 });
  for (const y of [4.4, 10.5, 28.8]) k.sweep(r, y, PROFILE.band, stone);
  k.sweep(r, 34.6, PROFILE.cornice, stone);
  units(k, r, 34.6, 7, .3);
});

const ONEILL = [[[399.8, -738], [385.5, -758.9], [387.4, -770.7], [417.6, -791.4], [423.7, -829.2], [422.5, -830.2], [389, -806.3], [340.2, -771], [384.3, -709.5], [391.9, -699], [393.7, -699.3]], [[384.3, -709.5], [378.3, -711], [342.7, -761.2], [345.7, -763.4]], [[399.8, -738], [385.5, -758.9], [387.4, -770.7], [417.6, -791.4], [422.2, -819.9], [431.2, -818.6], [475.3, -757.9], [404, -707.5], [395.3, -708.6]], [[397.2, -765], [398.8, -765], [398.8, -759.5], [397.2, -759.5]]];
const oneill = hero("O'Neill Federal Building", 'zakim', ONEILL, 55, (k, [v, slip, low], at) => {
  const band = { wall: '#cbc4b4', finish: SURF.NONE, glass: '#46555d', refl: .4, bay: 9, floor: 4.5, win: [.98, .48], recess: .5, bars: [5, 0] };
  k.prism(v, 0, 45, band, false); roof(k, v, 45, '#cbc4b4', '#dcdcd7');
  k.prism(slip, 0, 20, band, '#cbc4b4');
  k.prism(low, 0, 20, { ...band, floor: 5, bay: 6, win: [.8, .56], bars: [2, 0] }, { floor: '#c9c8c2', wall: '#cbc4b4', height: 1.2 });
  for (const y of [9, 18, 27, 36]) k.sweep(v, y, PROFILE.band, '#ddd7c8');
  const c = at([410, -765]), oct = Array.from({ length: 12 }, (_, i) => [c[0] + Math.cos(i * Math.PI / 6) * 17, c[1] + Math.sin(i * Math.PI / 6) * 17]);
  k.loft(tidy(oct), 20, tidy(oct).map(p => [c[0] + (p[0] - c[0]) * .5, c[1] + (p[1] - c[1]) * .5]), 23.4, '#7d959c', 0, true); k.cap(oct.map(p => [c[0] + (p[0] - c[0]) * .5, c[1] + (p[1] - c[1]) * .5]), 23.4, '#8fa5ab');
  const [x, z] = at([371, -767]); plant(k, x, z, 20, 9, 45, 50, -.9, { wall: '#c4beaf', fans: 3 }); const [e, f] = at([398, -800]); plant(k, e, f, 34, 8, 45, 49, .63, { wall: '#c4beaf', fans: 4 });
});

const GREENS = [
  [[165, -757], [205, -752], [218, -765], [214, -780], [196, -788], [178, -776]],
  [[196, -743], [220, -737], [230, -722], [226, -711], [205, -713], [168, -722], [158, -737]],
  [[249, -719], [262, -733], [272, -722], [270, -702], [262, -704]],
  [[22, -711], [48, -705], [50, -689], [40, -683], [23, -690]],
];
const PLANTED = [[172, -757], [186, -758], [207, -760], [211, -776], [196, -782], [182, -773], [165, -735], [176, -726], [196, -737], [214, -731], [224, -719], [208, -717], [256, -722], [266, -709], [28, -706], [44, -692]];
const greens = {
  name: 'West End lawns', home: 'zakim', bare: true, open: true, height: 5, error: [.2, 1, 4], outline: GREENS.map(r => place('zakim', r)), trees: place('zakim', PLANTED),
  build(k) { for (const r of this.outline) { k.cap(r, .03, '#4c6a30', SURF.GRASS); if (k.lod < 2) k.sweep(r, .03, [[0, -.03], [.16, -.03], [.16, .09], [0, .09]], '#a5a199'); } },
};

export const westendTowers = [...longfellow, ...park, asteria, vesta, alcott, avalon, staniford, westEndPlace, oneill, greens];
