import { SURF, inset, inside, rng, tidy } from './kit.js';
import { front, letters, slab, xyz } from './shop-parts.js';
import { foliage } from './park-parts.js';

const BRICK = '#bf4c22', DEEP = '#7c3c2a', PATTERN = '#7a4234', BUFF = '#c0935c', PURPLE = '#6d5058', COPING = '#8798a6', GRAVEL = '#bcb6a8', SLATE = '#7b8087', FRAME = '#40464a', GLASS = '#41525b', STEEL = '#8b979b', COPPER = '#6fa08c', RED = '#8f2a2c', STONE = '#a9a294', DARK = '#2b2d2f';
const FIRST = 4.6, STEP = 3.06, BASE = 7.5, BANDS = [1.5, 3.4, 5.4, 7.34], F = i => i ? FIRST + (i - 1) * STEP : 0;
const PANE = { wall: FRAME, glass: GLASS, refl: .34, win: [.94, .94], recess: .05 };
const brick = { finish: SURF.BRICK, bottom: true };

const TALL = [
  [39.7, [[-348.4, -395.1], [-342.9, -391.3], [-335.2, -403.1], [-337.5, -409.6], [-347.1, -406], [-352.3, -403.8], [-361.9, -398.6], [-366.5, -395.7], [-370.7, -392.7], [-377.2, -387.1], [-365.7, -373.9], [-361.3, -377.4], [-354.3, -382.2], [-348.6, -385.7]]],
  [45.4, [[-342.9, -391.3], [-348.4, -395.1], [-352.6, -393.1], [-354.8, -389.8], [-347.1, -384.8]], 'shaft'],
  [30.5, [[-372.7, -367.2], [-369.4, -370.8], [-365.7, -373.9], [-377.2, -387.1], [-385.4, -379.5]]],
  [30, [[-337.6, -375], [-331.7, -359], [-315.2, -364.9], [-322.8, -385.5], [-330.4, -382.6], [-342.9, -391.3], [-347.1, -384.8], [-348.6, -385.7], [-351.1, -384.2]]],
  [21.8, [[-331.7, -359], [-324.4, -339], [-307.9, -345.1], [-315.2, -364.9]]],
  [21.7, [[-385.4, -379.5], [-392.4, -371.7], [-379.3, -359.9], [-372.7, -367.2]]],
  [15.8, [[-307.9, -345.1], [-321.8, -340], [-320.2, -335.5], [-318.4, -336], [-317.6, -333.8], [-305.4, -338.3]]],
  [15.7, [[-392.4, -371.7], [-397.3, -366.2], [-387.8, -357.6], [-385.8, -359.6], [-384.4, -358.5], [-381.3, -361.7]]],
  [12.9, [[-385.8, -359.6], [-387.8, -357.6], [-384.3, -354.5], [-379.3, -359.9], [-381.3, -361.7], [-384.4, -358.5]]],
  [12.8, [[-321.8, -340], [-324.4, -339], [-321.9, -332.2], [-317.6, -333.8], [-318.4, -336], [-320.2, -335.5]]],
  [14.2, [[-398.5, -349.7], [-389.7, -359.3], [-397, -365.9], [-405.6, -356.6], [-406.1, -357], [-413.8, -348.6], [-413.4, -348.2], [-422.1, -338.6], [-420.1, -336.8], [-421.2, -335.6], [-416, -330.9], [-406, -341.8], [-405.5, -341.3], [-398.1, -349.3]], 'row']
];
const DART = [
  [15.4, [[-310.8, -266.6], [-310.2, -266], [-301.3, -275.4], [-301.1, -275.2], [-297.8, -278.6], [-297.1, -278], [-294.5, -280.8], [-295.3, -281.4], [-291.9, -285], [-292.4, -285.5], [-290.1, -287.9], [-289.8, -291.9], [-290.6, -296.3], [-289.2, -296.8], [-290.5, -300.3], [-291.5, -299.9], [-293.2, -304.6], [-293.7, -304.4], [-297.8, -315.6], [-297.2, -315.8], [-301.1, -326.4], [-301.6, -326.2], [-305.9, -338.1], [-315.2, -334.6], [-310.9, -322.8], [-311.4, -322.7], [-307.4, -311.8], [-306.9, -311.9], [-302.9, -300.9], [-303.4, -300.8], [-300.4, -292.3], [-309.4, -282.7], [-308.8, -282.1], [-317.4, -273]], 'row'],
  [15.5, [[-310.8, -266.6], [-318.4, -273.9], [-322.7, -269.5], [-323.3, -270.1], [-333.5, -259.5], [-332.6, -258.7], [-336.8, -254.3], [-329.1, -246.9], [-324.7, -251.4], [-324.4, -251.2], [-314.4, -261.6], [-315, -262.2]], 'row'],
  [17, [[-292, -290.8], [-290.1, -292.7], [-287.5, -292], [-286.9, -289.5], [-288.6, -287.7], [-291, -288.1]], 'turret']
];
const COURTS = [
  [14.5, [[-379.8, -341.7], [-390.2, -330.4], [-384.9, -325.6], [-383.9, -326.8], [-381.7, -324.8], [-376.4, -330.6], [-376.1, -330.3], [-372.5, -334.1], [-370.2, -332], [-372, -330.1], [-362.4, -321.2], [-360.6, -323.1], [-358.1, -320.9], [-361.7, -317], [-361.2, -316.6], [-366.6, -310.9], [-364.5, -309], [-365.6, -307.9], [-360.4, -303.1], [-350, -314.3], [-353.2, -317.2], [-348.9, -321.9], [-354.5, -327.1], [-353.5, -328.1], [-356.3, -330.7], [-357.1, -329.8], [-363.9, -336.1], [-363.1, -336.9], [-365.7, -339.3], [-366.7, -338.2], [-372.6, -343.7], [-376.9, -339]], 'row'],
  [14.3, [[-381.3, -300], [-370.7, -290.2], [-366.1, -295.1], [-367.3, -296.2], [-365.3, -298.3], [-374.8, -307], [-374.3, -307.5], [-384.4, -316.8], [-384.8, -316.3], [-394.3, -325.1], [-396.1, -323.1], [-397.4, -324.3], [-402.1, -319.1], [-391.4, -309.2], [-391.8, -308.7], [-388.2, -305.4], [-388.8, -304.8], [-385.9, -302.1], [-385.3, -302.7], [-381.8, -299.5]], 'row'],
  [14.1, [[-332, -289.7], [-324.6, -297.8], [-325, -298.1], [-319.8, -303.9], [-321.8, -305.7], [-320.6, -307], [-325.8, -311.7], [-346, -289.7], [-340.8, -284.9], [-339.7, -286.2], [-337.7, -284.3], [-332.4, -290.1]], 'row'],
  [14.3, [[-334.3, -270], [-337.9, -273.4], [-337.5, -273.8], [-347.3, -283], [-347.7, -282.6], [-351.5, -286.1], [-358.3, -278.8], [-354.6, -275.3], [-354.8, -275.1], [-351.4, -271.8], [-352.1, -271.1], [-349.2, -268.3], [-348.4, -269.1], [-344.8, -265.7], [-344.3, -266.2], [-340.9, -263]], 'row']
];
const all = [...TALL, ...DART, ...COURTS].map(([top, ring, kind = 'tall'], id) => ({ id, top, ring: tidy(ring), kind }));
const [towers, street, courts] = [all.slice(0, 11), all.slice(11, 14), all.slice(14)];
const ARCHES = [[-344.3, -379.6, 1], [-336.8, -386.8, 0]];
const STRIPS = [[-357.9, -379.7, 28.4], [-371, -369.4, 15.8], [-330.9, -356.9, 21.2], [-324.9, -340.4, 14.6], [-335.8, -402.1, 36.4], [-315.6, -366, 26.6]];
const GABLES = [[-303, -332], [-295, -310.5], [-305, -270.5], [-396.8, -312.7], [-385, -337.2], [-353.9, -309], [-377.4, -295.3], [-341, -296.5], [-332, -306], [-393.7, -353.6], [-412, -335.4], [-369, -340.4], [-342, -264.1], [-328.8, -250.8], [-319.4, -256.4]];

const N = f => [f.n[0], 0, f.n[1]];
function flat(k, f, s0, s1, y0, y1, d, colour, finish = SURF.BRICK) { if (s1 - s0 > .01 && y1 - y0 > .01) k.poly([xyz(f, s0, d, y0), xyz(f, s1, d, y0), xyz(f, s1, d, y1), xyz(f, s0, d, y1)], colour, finish, N(f)); }
function masonry(k, f, s0, s1, y0, y1, based) {
  if (!based || y0 >= BASE) return flat(k, f, s0, s1, y0, y1, 0, BRICK);
  let y = y0;
  for (const b of k.lod ? [BASE] : BANDS) for (const [e, c] of k.lod ? [[BASE, BUFF]] : [[b, BUFF], [b + .16, PURPLE]]) { const t = Math.min(y1, e); if (t > y) { flat(k, f, s0, s1, y, t, 0, c); y = t; } }
  flat(k, f, s0, s1, y, y1, 0, BRICK);
}
function hole(k, f, s0, s1, y0, y1, { depth = .2, bars = [1, 1], colour = DEEP, fill = PANE, sill = STONE } = {}) {
  const P = (s, d, y) => xyz(f, s, d, y);
  for (const [s, g] of [[s0, 1], [s1, -1]]) k.poly([P(s, -depth, y0), P(s, 0, y0), P(s, 0, y1), P(s, -depth, y1)], colour, SURF.BRICK, [f.u[0] * g, 0, f.u[1] * g]);
  k.poly([P(s0, -depth, y0), P(s1, -depth, y0), P(s1, 0, y0), P(s0, 0, y0)], sill, 0, [0, 1, 0]);
  k.poly([P(s0, -depth, y1), P(s1, -depth, y1), P(s1, 0, y1), P(s0, 0, y1)], colour, SURF.BRICK, [0, -1, 0]);
  const p = P(s0, 0, y0);
  k.wall(f.at(s0, -depth + .01), f.at(s1, -depth + .01), y0, y1, { ...PANE, ...fill, bay: s1 - s0, floor: y1 - y0, bars, seed: Math.round(Math.abs(p[0] * 7 + p[2] * 3 + y0)) % 17 });
}
const SHAPES = { big: [[0, 1.7, .72, 2.62]], pair: [[-.58, .82, .95, 2.42], [.58, .82, .95, 2.42]], thin: [[0, 1.05, .8, 2.55]], shop: [[0, 2.75, .35, 3.5]] };
function column(k, f, a, b, floors, y0, y1, based, shape) {
  const c = (a + b) / 2, wins = SHAPES[shape].filter(([, w]) => w < b - a - .1).map(([d, w, lo, hi]) => [c + d - w / 2, c + d + w / 2, lo, hi]);
  if (!floors.length || !wins.length) return masonry(k, f, a, b, y0, y1, based);
  if (k.lod) {
    masonry(k, f, a, b, y0, y1, based);
    return k.wall(f.at(wins[0][0], .02), f.at(wins.at(-1)[1], .02), F(floors[0]) + wins[0][2] - .6, F(floors.at(-1)) + STEP - .4, { ...PANE, wall: shape === 'big' ? PATTERN : BRICK, finish: SURF.BRICK, bay: (wins.at(-1)[1] - wins[0][0]) / wins.length, floor: STEP, win: [wins.length > 1 ? .74 : .96, .6], bars: [1, 1] });
  }
  let s = a;
  for (const [p, q] of wins) { masonry(k, f, s, p, y0, y1, based); s = q; }
  masonry(k, f, s, b, y0, y1, based);
  for (const [p, q, lo, hi] of wins) {
    let y = y0;
    for (const i of floors) { const up = i ? 0 : 1; masonry(k, f, p, q, y, F(i) + lo + (shape === 'shop' ? 0 : up * .5), based); y = F(i) + hi + (shape === 'shop' ? 0 : up * .7); hole(k, f, p, q, F(i) + lo + (shape === 'shop' ? 0 : up * .5), y, { bars: shape === 'big' ? [1, 1] : shape === 'shop' ? [2, 1] : [0, 1] }); }
    masonry(k, f, p, q, y, y1, based);
  }
}
function tallFace(k, f, s0, s1, y0, y1, corners) {
  const L = s1 - s0, based = y0 < 1, last = Math.floor((y1 - .75 - FIRST) / STEP), low = based ? 0 : Math.ceil((y0 - FIRST - .3) / STEP) + 1, floors = Array.from({ length: Math.max(0, last - low + 1) }, (_, i) => low + i);
  const on = ([x, z]) => { const s = (x - f.a[0]) * f.u[0] + (z - f.a[1]) * f.u[1], d = (x - f.a[0]) * f.n[0] + (z - f.a[1]) * f.n[1]; return Math.abs(d) < .6 && s > s0 && s < s1 ? s : null; };
  const arch = based && ARCHES.map(p => [on(p), p[2]]).find(p => p[0] !== null), top = floors.slice(-2), under = floors.slice(0, -2);
  if (L < 1.7 || !floors.length) return masonry(k, f, s0, s1, y0, y1, based);
  const strip = STRIPS.map(p => [on(p), p[2]]).find(p => p[0] !== null && p[1] > y0);
  const end = L > 10 && L < 18 && y0 > 9, n = end ? 5 : Math.max(1, Math.round((L - .6) / 3.45)), w = L / n;
  for (let i = 0; i < n; i++) {
    const a = s0 + w * i, b = a + w, edge = i === 0 && corners[0] || i === n - 1 && corners[1];
    if (end && i % 2) {
      masonry(k, f, a, b, y0, y1, based);
      if (k.lod < 2) flat(k, f, a + .5, b - .5, F(top[0]) + .75, F(last) + 2.6, .03, PATTERN);
      continue;
    }
    if (end) { column(k, f, a, b, floors, y0, y1, based, i === 2 ? 'thin' : 'big'); continue; }
    const from = arch ? BASE : y0, use = arch ? under.filter(q => q > 1) : under, shop = based && !arch && f.n[1] < -.6 && f.a[1] < -386;
    if (shop) { column(k, f, a, b, [0], y0, F(1), based, 'shop'); column(k, f, a, b, use.filter(q => q), F(1), F(top[0]), based, edge ? 'big' : 'pair'); }
    else column(k, f, a, b, use, from, F(top[0]), based, edge || arch && i > 0 && i < n - 1 ? 'big' : 'pair');
    column(k, f, a, b, top, F(top[0]), y1, based, w < 2.6 ? 'thin' : 'big');
    if (!k.lod && top.length > 1 && w >= 2.6) { const c = (a + b) / 2; flat(k, f, c - .85, c + .85, F(top[0]) + 2.64, F(last) + .7, .02, PATTERN); }
  }
  if (arch) entrance(k, f, s0, s1, arch[0]);
  if (arch && !arch[1]) {
    const c = arch[0], lo = F(2) + .35, hi = F(5) + 2.7;
    slab(k, f, c - 2.7, c + 2.7, 0, .3, lo, hi, STEEL, { bottom: true });
    k.wall(f.at(c - 2.62, .32), f.at(c + 2.62, .32), lo + .08, hi - .08, { wall: '#5d686d', glass: '#53656e', refl: .4, bay: 1.31, floor: (hi - lo - .16) / 8, win: [.86, .82], recess: .06, bars: [0, 0] });
    slab(k, f, c - 2.8, c + 2.8, 0, .4, hi, hi + .14, COPING, { bottom: true });
  }
  if (strip) oriel(k, f, Math.max(s0 + 1.35, Math.min(s1 - 1.35, strip[0])), based ? BASE - .1 : y0, strip[1], 2.5, .95);
  if (k.lod) return;
  slab(k, f, s0, s1, 0, .06, y1 - .62, y1 - .44, DEEP, brick);
  if (based) slab(k, f, s0, arch ? arch[0] - 4 : s1, 0, .07, 0, .55, PURPLE, brick);
  if (based && arch) slab(k, f, arch[0] + 4, s1, 0, .07, 0, .55, PURPLE, brick);
}
function oriel(k, f, c, y0, y1, w, out, step = STEP / 2) {
  const s0 = c - w / 2, s1 = c + w / 2, P = (s, d, y) => xyz(f, s, d, y), n = Math.max(1, Math.round((y1 - y0) / step)), spec = { wall: STEEL, glass: '#5f7580', refl: .42, floor: (y1 - y0) / n, win: [.84, .84], recess: .06, bars: [0, 0] };
  k.wall(f.at(s0, out), f.at(s1, out), y0, y1, { ...spec, bay: w / 2 });
  k.wall(f.at(s0, 0), f.at(s0, out), y0, y1, { ...spec, bay: out }); k.wall(f.at(s1, out), f.at(s1, 0), y0, y1, { ...spec, bay: out });
  k.poly([P(s0, 0, y0), P(s1, 0, y0), P(s1, out, y0), P(s0, out, y0)], STEEL, 0, [0, -1, 0]);
  if (k.lod > 1) return k.poly([P(s0, 0, y1), P(s1, 0, y1), P(s1, out, y1), P(s0, out, y1)], COPPER, SURF.COPPER, [0, 1, 0]);
  slab(k, f, s0 - .08, s1 + .08, 0, out + .08, y1, y1 + .2, COPPER, { finish: SURF.COPPER, bottom: true });
  const o = { finish: SURF.COPPER }, A = P(s0 - .08, 0, y1 + .2), B = P(s0 - .08, out + .08, y1 + .2), C = P(s1 + .08, out + .08, y1 + .2), D = P(s1 + .08, 0, y1 + .2), E = P(s0 + w * .28, 0, y1 + .95), G = P(s1 - w * .28, 0, y1 + .95);
  k.poly([B, C, G, E], COPPER, o.finish, [f.n[0] * .75, out, f.n[1] * .75]); k.poly([A, B, E], COPPER, o.finish, [-f.u[0], .8, -f.u[1]]); k.poly([C, D, G], COPPER, o.finish, [f.u[0], .8, f.u[1]]);
}
function entrance(k, f, s0, s1, c) {
  const P = (s, d, y) => xyz(f, s, d, y), r = 2.6, spring = 4.1, deep = -.8, hw = 3.3, n = k.lod ? 6 : 14, A = Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [c + Math.cos(t) * r, spring + Math.sin(t) * r]; });
  for (const [a, b] of [[s0, c - r], [c + r, s1]]) {
    const L = b - a, m = Math.max(1, Math.round(L / 3.4));
    if (L < 2.2) { masonry(k, f, a, b, 0, BASE, true); continue; }
    for (let i = 0; i < m; i++) column(k, f, a + L * i / m, a + L * (i + 1) / m, [0, 1], 0, BASE, true, 'big');
  }
  const ring = (a, b, d, colour, out, finish = 0) => A.slice(1).forEach((q, i) => { const p = A[i], g = (v, t) => P(c + (v[0] - c) * t, d, spring + (v[1] - spring) * t); k.poly([g(p, a), g(q, a), g(q, b), g(p, b)], colour, finish, N(f)); if (out) k.poly([g(p, b), g(q, b), P(c + (q[0] - c) * b, 0, spring + (q[1] - spring) * b), P(c + (p[0] - c) * b, 0, spring + (p[1] - spring) * b)], colour, finish, [f.u[0] * (q[0] - c), q[1] - spring + .01, f.u[1] * (q[0] - c)]); });
  A.slice(1).forEach((q, i) => {
    const p = A[i], x = (p[0] + q[0]) / 2 - c, y = (p[1] + q[1]) / 2 - spring;
    flatTop(k, f, p, q); k.poly([P(p[0], deep, p[1]), P(q[0], deep, q[1]), P(q[0], 0, q[1]), P(p[0], 0, p[1])], RED, 0, [-f.u[0] * x, -y, -f.u[1] * x]);
  });
  for (const [s, g] of [[c - r, 1], [c + r, -1]]) k.poly([P(s, deep, 0), P(s, 0, 0), P(s, 0, spring), P(s, deep, spring)], BUFF, SURF.BRICK, [f.u[0] * g, 0, f.u[1] * g]);
  ring(.66, 1, deep, RED);
  k.poly(A.map(([s, y]) => P(c + (s - c) * .68, deep - .02, spring + (y - spring) * .68)), '#54707c', 0, N(f));
  k.wall(f.at(c - r, deep), f.at(c + r, deep), 0, 3.4, { wall: RED, glass: '#33434a', refl: .35, bay: r / 2, floor: 3.4, win: [.82, .9], recess: .06, bars: [0, 2] });
  flat(k, f, c - r, c + r, 3.4, spring, deep, RED, 0);
  if (k.lod > 1) return;
  if (!k.lod) for (const t of [.25, .5, .75]) { const a = Math.PI * t, w = .05, q = [Math.cos(a) * r * .68, Math.sin(a) * r * .68], m = [-Math.sin(a) * w, Math.cos(a) * w]; k.poly([P(c - m[0], deep + .02, spring - m[1]), P(c + q[0] - m[0], deep + .02, spring + q[1] - m[1]), P(c + q[0] + m[0], deep + .02, spring + q[1] + m[1]), P(c + m[0], deep + .02, spring + m[1])], RED, 0, N(f)); }
  ring(1.01, 1.13, .1, DEEP, true, SURF.BRICK);
  slab(k, f, c - r - .35, c + r + .35, deep + .1, .5, 3.36, 4.12, RED, { bottom: true });
  slab(k, f, c - r - .45, c + r + .45, deep + .1, .6, 4.06, 4.2, RED, { bottom: true });
  for (const s of [c - 1.25, c + 1.25]) slab(k, f, s - .12, s + .12, .1, .34, 0, 3.4, RED);
  for (const g of [-1, 1]) {
    const s = c + g * hw, q = f.at(s, .55);
    let y = 0;
    for (const b of k.lod ? [4.6] : [.7, 1.75, 1.95, 3.2, 3.4, 4.6]) { const band = !k.lod && [.7, 1.95, 3.4].includes(b); slab(k, f, s - .55, s + .55, 0, 1.1, y, b, band ? PURPLE : BUFF, { finish: SURF.BRICK }); y = b; }
    slab(k, f, s - .62, s + .62, 0, 1.17, 4.6, 4.76, STONE, { bottom: true });
    if (!k.lod) { k.cyl(...q, .06, .06, 4.76, 5.05, DARK, { seg: 6 }); k.cyl(...q, .13, .29, 5.02, 5.24, '#e9e4d6', { seg: 10 }); k.dome(...q, .29, 5.24, .31, '#f2eee2', { seg: 10, rings: 4 }); }
  }
  if (k.lod) return;
  const p = f.at(c, .515);
  k.sign(p[0], 3.74, p[1], 4.2, .5, f.n, letters('TENT  CITY', '#ece6da', { font: '700 # Georgia, serif', size: .72, stretch: 1.3 }), { glow: .15 });
  slab(k, f, c - 3.9, c + 3.9, .02, 2.4, -.02, .05, '#9c8578', { finish: SURF.PAVING });
}
function flatTop(k, f, p, q) {
  const cut = BASE - .16, P = (s, y) => xyz(f, s, 0, y);
  k.poly([P(...p), P(...q), P(q[0], cut), P(p[0], cut)], BUFF, SURF.BRICK, N(f));
  flat(k, f, p[0], q[0], cut, BASE, 0, k.lod ? BUFF : PURPLE);
}
function exposed(v) {
  const out = [], r = v.ring;
  out.shared = [];
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length], f = front(a, b), cut = [0, f.L];
    for (const o of all) if (o !== v) for (const p of o.ring) { const s = (p[0] - a[0]) * f.u[0] + (p[1] - a[1]) * f.u[1], d = (p[0] - a[0]) * f.n[0] + (p[1] - a[1]) * f.n[1]; if (Math.abs(d) < .5 && s > .25 && s < f.L - .25) cut.push(s); }
    cut.sort((p, q) => p - q);
    const list = [];
    for (let j = 1; j < cut.length; j++) {
      if (cut[j] - cut[j - 1] < .05) continue;
      const m = f.at((cut[j] + cut[j - 1]) / 2, .3), y0 = Math.max(0, ...all.filter(o => o !== v && inside(m, o.ring)).map(o => o.top)), l = list.at(-1);
      if (l && Math.abs(l.y0 - y0) < .5) l.s1 = cut[j]; else list.push({ s0: cut[j - 1], s1: cut[j], y0 });
    }
    const turn = (p, q, s) => { const u = [q[0] - p[0], q[1] - p[1]], w = [s[0] - q[0], s[1] - q[1]]; return (u[0] * w[1] - u[1] * w[0]) / Math.hypot(...u) / Math.hypot(...w); };
    const n = r.length, corners = [Math.abs(turn(r[(i - 1 + n) % n], a, b)) > .4, Math.abs(turn(a, b, r[(i + 2) % n])) > .4];
    for (const l of list) if (l.y0 >= v.top - .3) out.shared.push({ f, i, ...l }); else out.push({ f, i, ...l, y0: Math.max(0, l.y0 - .06), corners: [l.s0 > .1 || corners[0], l.s1 < f.L - .1 || corners[1]] });
  });
  return out;
}
const WALLS = new Map(all.map(v => [v, exposed(v)]));

function lid(k, v, deck, t) {
  const r = v.ring, q = inset(r, t), P = (p, y) => [p[0], y, p[1]];
  k.cap(q, deck, GRAVEL, SURF.GRAVEL);
  r.forEach((p, i) => {
    const j = (i + 1) % r.length, n = [p[1] - r[j][1], 0, r[j][0] - p[0]];
    k.poly([P(q[i], deck), P(q[j], deck), P(q[j], v.top), P(q[i], v.top)], COPING, 0, n.map(e => -e));
    k.poly([P(p, v.top), P(r[j], v.top), P(q[j], v.top), P(q[i], v.top)], COPING, 0, [0, 1, 0]);
  });
}
function vents(k, v, deck, dice, count) {
  const xs = v.ring.map(p => p[0]), zs = v.ring.map(p => p[1]), safe = inset(v.ring, 1.5), x0 = Math.min(...xs), z0 = Math.min(...zs), w = Math.max(...xs) - x0, d = Math.max(...zs) - z0;
  for (let i = 0, made = 0; i < count * 6 && made < count; i++) {
    const p = [x0 + dice() * w, z0 + dice() * d];
    if (!inside(p, safe) || all.some(o => o.top > v.top && inside(p, inset(o.ring, -1.2)))) continue;
    made++;
    if (made % 5 === 0) k.box(...p, 1.5, .95, deck, deck + .55, '#cfd2d0', { rot: .6 }); else if (made % 5 === 3) k.box(...p, .8, .7, deck, deck + .4, '#93493a', { rot: .6 });
    else { k.cyl(...p, .16, .16, deck, deck + .4, '#aeb1af', { seg: 6 }); k.cyl(...p, .3, .22, deck + .4, deck + .62, '#c6c9c7', { seg: 6 }); }
  }
}
function tall(k, v, dice) {
  for (const { f, s0, s1, y0, corners } of WALLS.get(v)) {
    if (k.lod > 1) { k.wall(f.at(s0), f.at(s1), y0, v.top, s1 - s0 < 2 || v.kind === 'shaft' ? { wall: BRICK, finish: SURF.BRICK, blank: true } : { wall: BRICK, finish: SURF.BRICK, glass: GLASS, bay: 3.45, floor: STEP, win: [.5, .55], recess: .2, bars: [1, 0] }); continue; }
    if (v.kind === 'shaft') {
      flat(k, f, s0, s1, y0, v.top, 0, BRICK);
      if (f.L > 5 && !k.lod) { flat(k, f, f.L / 2 - 1.1, f.L / 2 + 1.1, v.top - 4.4, v.top - 1, .03, PATTERN); slab(k, f, s0, s1, 0, .06, v.top - .62, v.top - .44, DEEP, brick); }
      continue;
    }
    tallFace(k, f, s0, s1, y0, v.top, corners);
  }
  lid(k, v, v.top - .9, .32);
  if (!k.lod) vents(k, v, v.top - .9, dice, v.top > 20 ? 9 : 3);
}
function hedge(k, f, s0, s1, leaves) {
  const p = f.at(s0, 0), R = rng(Math.round(Math.abs(p[0] * 31 + p[1] * 17))), h = .58 + R() * .16, colour = ['#26381f', '#2b3f23', '#304627'][Math.floor(R() * 3)];
  const cuts = [0, .5, 1].map(t => { const e = t === .5 ? 1 : .84, j = .94 + R() * .14; return [[.1, 0], [.16, h * .86], [.48, h], [.8, h * .74], [.86, 0]].map(([d, y]) => [s0 + (s1 - s0) * t, .48 + (d - .48) * e * j, y * e * j]); });
  const W = f.n, U = f.u, P = q => xyz(f, ...q);
  for (let i = 0; i < 2; i++) for (let j = 1; j < 4; j++) {
    const [a, b, c, d] = [cuts[i][j], cuts[i + 1][j], cuts[i + 1][j + 1], cuts[i][j + 1]], y = a[1] - d[1], o = a[2] - d[2];
    k.poly([a, b, c, d].map(P), colour, SURF.SHRUB, [W[0] * o, -y, W[1] * o]);
  }
  for (const [c, g] of [[cuts[0], -1], [cuts[2], 1]]) k.poly(c.map(P), colour, SURF.SHRUB, [U[0] * g, 0, U[1] * g]);
  const n = Math.round((s1 - s0) * (k.mobile ? 5 : 15));
  for (let i = 0; i < n; i++) {
    const t = (i + R()) / n, top = i % 5 < 3, e = 1 - .15 * Math.abs(2 * t - 1), s = s0 - .03 + (s1 - s0 + .06) * t, even = i * .618 % 1, d = top ? .14 + even * .68 : .82 + R() * .09, y = top ? h * e * (1.1 + R() * .1 - Math.max(0, d - .48) * .55 - Math.max(0, .34 - d) * .3) : h * (.14 + even * .62), a = R() - .5;
    leaves.push({ p: xyz(f, s, d, y), n: [W[0] * (top ? a * .8 : 1) + U[0] * a, top ? 1 : .55, W[1] * (top ? a * .8 : 1) + U[1] * a], q: R() });
  }
  for (const [s, g] of [[s0 - .02, -1], [s1 + .02, 1]]) for (let i = k.mobile ? 2 : 0; i < 6; i++) leaves.push({ p: xyz(f, s, .22 + (i % 3) * .24 + R() * .08, h * (.2 + .42 * (i >> 1) / 2 + R() * .2)), n: [U[0] * g, .55, U[1] * g], q: R() });
}
function row(k, v, dice, leaves) {
  const M = v.top - 3.85, H = (M - .7) / 3, q = inset(v.ring, .6), n = v.ring.length, G = i => .7 + i * H, dark = { ...PANE };
  const P = (f, s, d, y) => xyz(f, s, d, y), P2 = (p, y) => [p[0], y, p[1]];
  for (const { f, i, s0, s1, y0, corners } of WALLS.get(v)) {
    const L = s1 - s0, inn = (s, y) => s < .02 ? P2(q[i], y) : s > f.L - .02 ? P2(q[(i + 1) % n], y) : P(f, s, -.6, y);
    if (k.lod > 1) { k.wall(f.at(s0), f.at(s1), y0, v.top, L < 2 ? { wall: BRICK, finish: SURF.BRICK, blank: true } : { wall: BRICK, finish: SURF.BRICK, glass: GLASS, bay: 3.3, floor: H, win: [.48, .5], recess: .2, bars: [1, 0] }); continue; }
    const top = (a, b) => { flat(k, f, a, b, Math.max(y0, M), v.top, 0, BRICK); k.poly([P(f, a, 0, v.top), P(f, b, 0, v.top), inn(b, v.top), inn(a, v.top)], COPING, 0, [0, 1, 0]); };
    if (L < 2.2 || y0 > 1) { flat(k, f, s0, s1, y0, Math.max(y0, M), 0, BRICK); top(s0, s1); continue; }
    const m = Math.max(1, Math.round(L / 3.25)), w = L / m;
    const gable = GABLES.map(([x, z]) => [(x - f.a[0]) * f.u[0] + (z - f.a[1]) * f.u[1], (x - f.a[0]) * f.n[0] + (z - f.a[1]) * f.n[1]]).find(([s, d]) => Math.abs(d) < 3 && s > s0 && s < s1), g = gable && m > 2 ? Math.max(1, Math.min(m - 2, Math.floor((gable[0] - s0) / w))) : -1;
    const slate = j => m > 2 && j > 0 && j < m - 1 && j !== g && (g >= 0 ? (j - g) % 4 !== 3 : j % 4 !== 3);
    for (let j = 0; j < m; j++) {
      const a = s0 + w * j, b = a + w, c = (a + b) / 2, door = j === g, sl = slate(j), bay = j === g + 1 && g >= 0 && g + 1 < m - 1 || g < 0 && m > 5 && j === (m >> 1), wins = w > 2.5 ? [[c - .98, c - .16], [c + .16, c + .98]] : [[c - .5, c + .5]];
      rowBay(k, f, a, b, wins, G, H, M, door ? 1 : 0, bay);
      if (!k.lod && !door && L > 8) hedge(k, f, a + .25, b - .25, leaves);
      if (!sl && !door) {
        if (k.lod || w < 2) top(a, b);
        else { let s = a; for (const [p, r] of wins) { flat(k, f, s, p, M, v.top, 0, BRICK); flat(k, f, p, r, M, M + .7, 0, BRICK); hole(k, f, p, r, M + .7, M + 2.25, { bars: [0, 1] }); flat(k, f, p, r, M + 2.25, v.top, 0, BRICK); s = r; } flat(k, f, s, b, M, v.top, 0, BRICK); k.poly([P(f, a, 0, v.top), P(f, b, 0, v.top), inn(b, v.top), inn(a, v.top)], COPING, 0, [0, 1, 0]); }
        continue;
      }
      k.poly([P(f, a, 0, M), P(f, b, 0, M), P(f, b, -.6, v.top), P(f, a, -.6, v.top)], SLATE, SURF.SLATE, [f.n[0] * 3.85, .6, f.n[1] * 3.85]);
      for (const [o, s, e] of [[j - 1, a, 1], [j + 1, b, -1]]) if (!slate(o) && o !== g) k.poly([P(f, s, 0, M), P(f, s, 0, v.top), P(f, s, -.6, v.top)], BRICK, SURF.BRICK, [f.u[0] * e, 0, f.u[1] * e]);
      if (sl) {
        const e = Math.min(1.2, w / 2 - .25), y = M + .75, t = M + 2.5;
        k.wall(f.at(c - e, .02), f.at(c + e, .02), y, t, { ...dark, wall: '#aeb8bd', bay: e, floor: t - y, win: [.74, .78], bars: [0, 1] });
        for (const [s, x] of [[c - e, -1], [c + e, 1]]) k.poly([P(f, s, .02, y), P(f, s, .02, t), P(f, s, -.42, t), P(f, s, -.14, y)], '#98a3a9', 0, [f.u[0] * x, 0, f.u[1] * x]);
        slab(k, f, c - e - .1, c + e + .1, -.45, .12, t, t + .12, COPING, { bottom: true }); slab(k, f, c - e - .06, c + e + .06, -.15, .08, y - .1, y, COPING, { bottom: true });
      } else {
        const e = w / 2 - .1, E = M + 1.75, T = M + 3.75, O = .22, back = y => (M - y) * .6 / 3.85;
        const face = k.lod ? [] : [[c - .82, c - .14], [c + .14, c + .82]];
        k.poly([P(f, c - e, O, M), P(f, c + e, O, M), P(f, c + e, O, E), P(f, c, O, T), P(f, c - e, O, E)], BRICK, SURF.BRICK, N(f));
        for (const [p, r] of face) { k.wall(f.at(p, O + .02), f.at(r, O + .02), M + .35, M + 1.75, { ...dark, bay: r - p, floor: 1.4, bars: [0, 1] }); slab(k, f, p - .06, r + .06, O, O + .08, M + .25, M + .35, STONE, { bottom: true }); }
        for (const x of [-1, 1]) {
          k.poly([P(f, c + x * e, -.35, M), P(f, c + x * e, O, M), P(f, c + x * e, O, E), P(f, c + x * e, -.35, E)], BRICK, SURF.BRICK, [f.u[0] * x, 0, f.u[1] * x]);
          k.poly([P(f, c + x * (e + .12), O + .12, E - .12), P(f, c, O + .12, T + .06), P(f, c, back(T + .06), T + .06), P(f, c + x * (e + .12), back(E - .12), E - .12)], SLATE, SURF.SLATE, [f.u[0] * x * 2, e, f.u[1] * x * 2]);
          k.poly([P(f, c + x * (e + .12), O + .125, E - .3), P(f, c, O + .125, T - .12), P(f, c, O + .125, T + .06), P(f, c + x * (e + .12), O + .125, E - .12)], COPING, 0, N(f));
        }
        if (!k.lod) { slab(k, f, c - e, c + e, 0, O, M - .25, M, DEEP, brick); }
      }
    }
    if (k.lod) continue;
    slab(k, f, s0, s1, 0, .05, M - .16, M, DEEP, brick); slab(k, f, s0, s1, 0, .05, G(1) - .1, G(1) + .08, DEEP, brick);
  }
  if (k.lod < 2) for (const { f, i, s0, s1 } of WALLS.get(v).shared) {
    const inn = s => s < .02 ? P2(q[i], v.top) : s > f.L - .02 ? P2(q[(i + 1) % n], v.top) : P(f, s, -.6, v.top);
    k.poly([P(f, s0, 0, v.top), P(f, s1, 0, v.top), inn(s1), inn(s0)], COPING, 0, [0, 1, 0]);
  }
  k.cap(q, v.top - .45, GRAVEL, SURF.GRAVEL);
  q.forEach((p, i) => { const b = q[(i + 1) % n], N3 = [b[1] - p[1], 0, p[0] - b[0]]; k.poly([P2(p, v.top - .45), P2(b, v.top - .45), P2(b, v.top), P2(p, v.top)], COPING, 0, N3); });
  if (k.lod > 1) { const r = v.ring; r.forEach((p, i) => { const j = (i + 1) % n; k.poly([P2(p, v.top), P2(r[j], v.top), P2(q[j], v.top), P2(q[i], v.top)], COPING, 0, [0, 1, 0]); }); }
  if (!k.lod) vents(k, v, v.top - .45, dice, 9);
}
function rowBay(k, f, a, b, wins, G, H, M, door, bay) {
  const c = (a + b) / 2;
  if (k.lod) { flat(k, f, a, b, 0, M, 0, BRICK); k.wall(f.at(wins[0][0], .02), f.at(wins.at(-1)[1], .02), .7, M, { ...PANE, wall: BRICK, finish: SURF.BRICK, bay: (wins.at(-1)[1] - wins[0][0]) / wins.length, floor: H, win: [.78, .5], bars: [0, 1] }); }
  else {
    let s = a;
    for (const [p, q] of wins) {
      flat(k, f, s, p, door ? G(1) : 0, M, 0, BRICK);
      let y = door ? G(1) : 0;
      for (let i = door; i < 3; i++) { flat(k, f, p, q, y, G(i) + .8, 0, BRICK); y = G(i) + 2.35; hole(k, f, p, q, G(i) + .8, y, { bars: [0, 1] }); }
      flat(k, f, p, q, y, M, 0, BRICK); s = q;
    }
    flat(k, f, s, b, door ? G(1) : 0, M, 0, BRICK);
    if (door) {
      const p = c - .95, q = c + .95;
      flat(k, f, a, p, 0, G(1), 0, BRICK); flat(k, f, q, b, 0, G(1), 0, BRICK); flat(k, f, p, q, 3.25, G(1), 0, BRICK); flat(k, f, p, q, 0, .5, 0, STONE, 0);
      hole(k, f, p, q, .5, 3.25, { depth: .55, bars: [0, 0], fill: { wall: '#2f5a4b', glass: '#6f8a8c', win: [.62, .5] } });
      slab(k, f, p - .3, q + .3, 0, 1, 0, .5, STONE, { finish: SURF.CONCRETE }); slab(k, f, p - .3, q + .3, 1, 1.32, 0, .33, STONE, { finish: SURF.CONCRETE }); slab(k, f, p - .3, q + .3, 1.32, 1.64, 0, .17, STONE, { finish: SURF.CONCRETE });
      slab(k, f, p - .12, q + .12, 0, .7, 3.3, 3.5, '#3d6b5c', { bottom: true });
    }
  }
  if (bay) oriel(k, f, c, G(1) - .35, G(2) + 2.5, 2.1, .75, H / 2);
}
function turret(k, v) {
  const r = v.ring, c = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]), e = inset(r, -.32), low = v.top;
  r.forEach((p, i) => {
    const f = front(p, r[(i + 1) % r.length]);
    if (k.lod) return k.wall(f.at(0), f.at(f.L), 0, low, { wall: BRICK, finish: SURF.BRICK, glass: GLASS, bay: f.L, floor: 3.7, win: [.5, .5], recess: .1, bars: [1, 1] });
    const a = f.L / 2 - .68, b = f.L / 2 + .68;
    flat(k, f, 0, a, 0, low, 0, BRICK); flat(k, f, b, f.L, 0, low, 0, BRICK);
    let y = 0;
    for (const s of [1.5, 5.1, 8.7, 13.4]) { flat(k, f, a, b, y, s, 0, BRICK); hole(k, f, a, b, s, s + 1.9); y = s + 1.9; }
    flat(k, f, a, b, y, low, 0, BRICK);
    for (const s of [4.3, 7.9, 11.4]) slab(k, f, -.02, f.L + .02, 0, .07, s, s + .22, s > 11 ? COPPER : DEEP, brick);
    slab(k, f, -.02, f.L + .02, 0, .1, 0, .7, STONE, { finish: SURF.CONCRETE }); slab(k, f, -.1, f.L + .1, 0, .16, low - .5, low, COPPER, { finish: SURF.COPPER, bottom: true });
  });
  k.cap(e, low, COPPER, SURF.COPPER, true);
  e.forEach((p, i) => { const q = e[(i + 1) % e.length], f = front(p, q); k.poly([[p[0], low, p[1]], [q[0], low, q[1]], [c[0], low + 4, c[1]]], COPPER, SURF.COPPER, [f.n[0] * 4, 2.6, f.n[1] * 4]); });
  if (!k.lod) { k.cyl(...c, .1, .03, low + 3.8, low + 4.7, COPPER, { seg: 6 }); k.dome(...c, .16, low + 4.1, .2, COPPER, { seg: 8, rings: 3 }); }
}
function bump(k, a, b, y1) {
  const f = front(a, b), d = .9, g = front(f.at(0, d), f.at(f.L, d)), P = (s, e, y) => xyz(f, s, e, y), n = 2;
  for (let i = 0; i < n; i++) column(k, g, f.L * i / n, f.L * (i + 1) / n, [1, 2, 3], F(1), y1, false, 'big');
  for (const [s, x] of [[0, -1], [f.L, 1]]) k.poly([P(s, 0, F(1)), P(s, d, F(1)), P(s, d, y1), P(s, 0, y1 + .9)], BRICK, SURF.BRICK, [f.u[0] * x, 0, f.u[1] * x]);
  k.poly([P(0, 0, F(1)), P(f.L, 0, F(1)), P(f.L, d, F(1)), P(0, d, F(1))], BUFF, SURF.BRICK, [0, -1, 0]);
  k.poly([P(-.1, d + .15, y1 - .05), P(f.L + .1, d + .15, y1 - .05), P(f.L + .1, 0, y1 + .95), P(-.1, 0, y1 + .95)], COPING, 0, [f.n[0], 1, f.n[1]]);
}
function plant(k) {
  const y = 38.8, u = [.835, -.55], at = (s, d) => [-362.5 + u[0] * s - u[1] * d, -387.4 + u[1] * s + u[0] * d], rot = Math.atan2(u[1], u[0]);
  k.box(...at(0, 0), 9.4, 2.3, y + .5, y + 2.4, '#a9adad', { rot, bottom: true });
  if (k.lod) return;
  for (let i = 0; i < 12; i++) { const p = at(-3.9 + (i % 6) * 1.55, i < 6 ? -.55 : .55); k.cyl(...p, .5, .5, y + 2.4, y + 2.6, '#4c5051', { seg: 10 }); }
  for (const s of [-4, 0, 4]) k.box(...at(s, 0), .3, 2, y, y + .5, '#6d7172', { rot });
  k.box(...at(7, 1.4), 1.8, 1.4, y, y + 1.9, '#8e8a80', { rot }); k.box(...at(6.4, -2.4), 3, 1.6, y, y + 1.2, '#d5d7d4', { rot });
}
const LAWNS = [
  [[-346.6, -376], [-351, -379.4], [-355, -378.6], [-364, -371.6], [-367.4, -367.6], [-366.6, -359], [-361.8, -356.6], [-352.4, -368.4]],
  [[-341.6, -374.6], [-339, -371.6], [-334.6, -358.9], [-327.6, -340], [-329.6, -334.8], [-337.2, -335.4], [-357.8, -352.8], [-349, -365.8]]
];
const TREES = [[-362.5, -367.5], [-356, -373.6], [-363, -360.6], [-357.6, -366.4], [-342.6, -367.6], [-347.6, -360.6], [-340.4, -359.4], [-352, -353.6], [-344.6, -352], [-336.4, -350.4], [-339.6, -343.4], [-332.4, -341.6]];
function court(k) {
  for (const r of LAWNS) {
    const q = tidy(r);
    k.cap(q, .1, '#4f7038', SURF.GRASS);
    if (!k.lod) q.forEach((p, i) => { const f = front(p, q[(i + 1) % q.length]); slab(k, f, -.08, f.L + .08, -.02, .16, 0, .16, STONE, { finish: SURF.CONCRETE }); });
  }
  if (k.lod) return;
  for (const p of [[-344.6, -371.6], [-350.7, -366.9]]) { k.cyl(...p, .16, .07, 0, .5, DARK, { seg: 8 }); k.cyl(...p, .06, .05, .5, 3.4, DARK, { seg: 6 }); k.cyl(...p, .1, .25, 3.4, 3.6, '#e9e4d6', { seg: 10 }); k.dome(...p, .25, 3.6, .27, '#f2eee2', { seg: 10, rings: 4 }); }
}
const SHADE = [[-371.6, -320.4], [-368.7, -322.6], [-375.8, -324.2], [-367.4, -316.6], [-374.4, -318.8], [-371.4, -315.6]], BED = Array.from({ length: 14 }, (_, i) => [Math.cos(i * Math.PI / 7) * 7.4, Math.sin(i * Math.PI / 7) * 4.8]).map(([s, d]) => [-371.4 + s * .733 - d * .68, -320.4 + s * .68 + d * .733]);
function planted(k) {
  k.cap(BED, .1, '#55753a', SURF.GRASS);
  if (!k.lod) BED.forEach((p, i) => { const f = front(p, BED[(i + 1) % BED.length]); slab(k, f, -.04, f.L + .04, -.02, .16, 0, .16, STONE, { finish: SURF.CONCRETE }); });
}
const DRAW = { tall, shaft: tall, row, turret };
const make = (list, seed, more) => k => { const dice = rng(seed), leaves = []; for (const v of list) DRAW[v.kind](k, v, dice, leaves); if (leaves.length) foliage({ T: k.T, lod: 2, extras: k.extras }, leaves, .2, { hue: .27, sat: .42, light: .085 }); more?.(k); };
const near = (p, r) => { let best = 1e9; r.forEach((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t)); }); return best; };
const clear = list => (world, streets, to) => {
  const o = to(0, 0), a = to(1, 0), c = a[0] - o[0], s = a[1] - o[1];
  const sweep = () => { for (const items of [streets.trees, streets.lamps]) for (let i = items.length - 1; i >= 0; i--) {
    const t = items[i], x = t.x - o[0], z = t.z - o[1], p = [c * x + s * z, c * z - s * x], gap = items === streets.trees ? 1.7 : .5;
    if (!list.some(({ ring }) => inside(p, ring) || near(p, ring) < gap)) continue;
    if (t.solid) t.solid.minH = 99;
    items.splice(i, 1);
  } }, { adopt } = streets;
  sweep();
  streets.adopt = mine => { adopt(mine); sweep(); };
};
const grove = (spots, seed, look) => (world, streets, to) => {
  const { adopt } = streets, list = spots.map((p, i) => {
    const [x, z] = to(...p), r = rng(seed + i), t = { x, z, y: world.pavementY(x, z), generated: true, own: false, rot: r() * 6.28, ...look(i, r) };
    t.solid = world.addObstacle(Array.from({ length: 6 }, (_, j) => [x + Math.cos(j * Math.PI / 3) * .34, z + Math.sin(j * Math.PI / 3) * .34]));
    return t;
  }), ours = (x, z) => list.some(t => Math.hypot(t.x - x, t.z - z) < .05);
  streets.trees.push(...list);
  streets.adopt = mine => {
    adopt((x, z) => ours(x, z) || mine(x, z));
    for (let i = streets.trees.length - 1; i >= 0; i--) { const t = streets.trees[i]; if (!list.includes(t) && list.some(o => Math.hypot(o.x - t.x, o.z - t.z) < 2)) streets.trees.splice(i, 1); }
  };
};
const YARD = new Map([['-372,-330.1', [-372.7, -329.3]], ['-362.4,-321.2', [-363.1, -320.4]]]);
const entry = (name, list, height, build, more = {}) => ({ name, home: 'southend', wide: true, ghost: true, outline: list.map(v => v.ring.map(p => YARD.get(p.join()) || p)), height, error: [.12, .7, 3], after: clear(list), build, ...more });
export const tentCity = [
  entry('Tent City', towers, 45.6, make(towers, 134, k => { if (k.lod > 1) return; bump(k, [-339.6, -408.8], [-345.8, -406.5], F(4) - .3); bump(k, [-353.6, -403.1], [-359.8, -399.7], F(4) - .3); plant(k); court(k); }), { after(...a) { clear(towers)(...a); grove(TREES, 700, (i, r) => ({ v: i % 3 ? 0 : 1, s: 1 + r() * .22, tint: [.8 + r() * .4, .9 + r() * .2, .8 + r() * .2] }))(...a); } }),
  entry('Tent City Dartmouth row', street, 21.8, make(street, 57)),
  entry('Tent City courts', courts, 14.8, make(courts, 231, planted), { after(...a) { clear(courts)(...a); grove(SHADE, 760, (i, r) => ({ v: i ? 1 + i % 2 : 0, s: i ? .92 + r() * .12 : .84, tint: [1.29 + r() * .12, .97 + r() * .07, .33] }))(...a); } })
];
