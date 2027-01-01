import { corner, sides, toS, toN, toE, toW, frame, box4, pad, kerb, billboard, gooseneck, fill, text, slab, tone, quad, beam, rng, SURF } from './corner-parts.js';
import { SHELL, fuelSigns, pumpIsland, flatCanopy, soffitLamps, pylon, cages, airPost, inset, pecten } from './corner-fuel.js';
import { shop } from './cambridge-parts.js';
import { shrub } from './park-parts.js';
import { inside } from './kit.js';

const M = { metal: true };
const mart = q => {
  const { a, b, depth, crate, s, f, o } = q;
  for (let t = a + 1.3; t < b - 1; t += 2.6) s.on(f, 'shelves', t, o + .04, 1.5, 2.5);
  for (const d of [1.3, 2.7]) if (d < depth - 1) for (let t = a + 1.6; t < b - 2.4; t += 2.2) { crate(t, d, 1.85, .5, .03, 1.2, '#d9d6cb'); s.on(f, 'shelves', t, o + depth - d + .27, .64, 1.8); }
  crate(b - 1.1, 1.2, .7, 1.7, .03, 1.05, '#c9242b', '#e9e5da'); crate(b - 1.1, 1, .3, .35, 1.05, 1.4, '#22272a');
};
export function bed(k, ring, seed, { n = 14, colours = ['#5f7f45', '#6f8f4c', '#4f7240'], bloom = [null, '#e2b94a', '#c95a6a', null], size = .5, soil = '#4f3b2c' } = {}) {
  k.cap(ring, .1, soil, SURF.GRAVEL); kerb(k, ring, { high: .17, wide: .14 }); if (k.lod > 1) return;
  const R = rng(seed), xs = ring.map(p => p[0]), zs = ring.map(p => p[1]), q = inset(ring, .5), x0 = Math.min(...xs), z0 = Math.min(...zs), w = Math.max(...xs) - x0, d = Math.max(...zs) - z0;
  for (let i = 0, tries = 0; i < (k.mobile ? n * .65 : n) && tries < 200; tries++) { const p = [x0 + R() * w, z0 + R() * d]; if (!inside(p, q)) continue; i++; const r = size * (.65 + R() * .6); shrub(k, ...p, r, r * (1.1 + R() * .5), colours[i % colours.length], { y: .1, seed: seed + i, bloom: bloom[i % bloom.length], leaves: k.mobile ? 10 : 16 }); }
}

const KX = [-422.2, -411.8], KZ = [388.8, 395.5], ISL = [[-434.8, -427], [-423.2, -415.4]], ROWS = [400, 407.3];
function citySquareShell(F) {
  const { k, s, far } = F, C = [-437, -413, 398.5, 409.2], roof = '#565b5e';
  flatCanopy(F, C, 4.75, 5.8, SHELL, { signs: [['s', 20.5, 1.5], ['e', 5.35, 1.3], ['w', 5.35, 1.3], ['n', 21, 1.3]], posts: ISL.flatMap(([a, b]) => ROWS.map(z => [(a + b) / 2, z, .17])), lamps: [-433.5, -428.5, -421.5, -416.5].flatMap(x => [401.4, 405.9].map(z => [x, z])) });
  const E = sides(...KX, ...KZ), ring = box4(...KX, ...KZ), WALL = { wall: '#a8765f', finish: SURF.BRICK, blank: true };
  k.pitched(ring, 3.3, 5.1, roof, { hip: 1, eaves: .7 });
  for (const f of [E.n, E.e, E.w]) k.wall(f.a, f.b, 0, 3.35, WALL);
  if (far) { k.wall(E.s.a, E.s.b, 0, 3.35, WALL); pylon(F, -411.6, 415.3, { way: 'z', high: 6.6 }); return; }
  const f = E.s; for (const g of Object.values(E)) { slab(k, g, -.7, g.L + .7, 3.14, 3.34, .55, .7, '#f0eee6'); quad(k, [g.at(-.7, 0, 3.14), g.at(g.L + .7, 0, 3.14), g.at(g.L + .7, .7, 3.14), g.at(-.7, .7, 3.14)], [tone(k, '#dad7cd')], [0, -1, 0]); }
  shop(F, f, .5, f.L - .5, { y1: 2.9, set: -.12, cols: 6, doors: [6.2], plinth: .5, transom: 2.5, depth: 4.6, theme: mart, wall: '#ece8dc', back: '#e5dfd0', floor: '#b9b5aa', bar: '#dfe1de', seed: 41 }); for (const t of [[0, .5], [f.L - .5, f.L]]) slab(k, f, ...t, 0, 3.15, -.3, 0, '#a8765f', { finish: SURF.BRICK }); slab(k, f, .5, f.L - .5, 2.88, 3.16, -.14, .03, SHELL.accent); s.on(f, 'mart', f.L * .32, .05, 3.02, 1.66); s.on(f, 'poster', 1.9, -.05, 1.5, .62); s.on(f, 'poster', 8.9, -.05, 1.5, .62);
  cages(F, E.w, 1.1); slab(k, E.e, 2, 3, 0, 2.15, 0, .05, '#6a7072', M); k.box(-413.9, 392, 1.5, 1, 4.1, 4.9, '#a8acab', M);
  for (const [a, b] of ISL) for (const z of ROWS) pumpIsland(F, a, b, z, { at: [a + 2, b - 2], posts: [(a + b) / 2] });
  pad(k, box4(-439.5, -405, 395.6, 401.25), '#a19d94', { joints: 3.4 }); pad(k, box4(-437.5, -408.8, 405.75, 411.2), '#a19d94', { joints: 3.4 });
  bed(k, [[-423.5, 412.2], [-409.4, 412.2], [-409.4, 420]], 5, { n: 16 }); pylon(F, -411.6, 415.3, { way: 'z', high: 6.6 }); airPost(F, -424.8, 394.9);
  k.cyl(-416.6, 413.6, .11, .06, 0, 11, '#d9dbd8', { seg: 10, metal: true }); k.dome(-416.6, 413.6, .13, 11, .13, '#d2ad52', { seg: 8, metal: true });
  const R = rng(3); if (!k.lod) for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = -416.5 + i * .3, h = a => 9.1 + j * .26 + Math.sin(a * 1.5) * .05, o = a => 413.6 + Math.sin(a * 1.9) * .16; if (i < 4 && j > 2) { quad(k, [[x, h(i), o(i)], [x + .3, h(i + 1), o(i + 1)], [x + .3, h(i + 1) + .26, o(i + 1)], [x, h(i) + .26, o(i)]], [tone(k, '#24366e')], [0, 0, 1], SURF.CANVAS); quad(k, [[x, h(i), o(i)], [x + .3, h(i + 1), o(i + 1)], [x + .3, h(i + 1) + .26, o(i + 1)], [x, h(i) + .26, o(i)]], [tone(k, '#24366e')], [0, 0, -1], SURF.CANVAS); continue; } for (const n of [1, -1]) quad(k, [[x, h(i), o(i)], [x + .3, h(i + 1), o(i + 1)], [x + .3, h(i + 1) + .26, o(i + 1)], [x, h(i) + .26, o(i)]], [tone(k, j % 2 ? '#f2f0ea' : '#b3262f')], [0, 0, n], SURF.CANVAS); }
  bed(k, box4(-440.5, -425.8, 390.6, 393.4), 41, { n: 15, size: .62, bloom: [null, null, '#e2b94a'] });
}

const GREEN = '#4f8f78', SEAM = '#3f7763';
function seamed(k, [x0, x1, z0, z1], y0, d, y1, colour = GREEN) {
  const A = box4(x0, x1, z0, z1), B = box4(x0 + d, x1 - d, z0 + d, z1 - d); k.loft(A, y0, B, y1, colour, SURF.NONE, true); if (k.lod) return B;
  for (const f of Object.values(sides(x0, x1, z0, z1))) for (let t = .45; t < f.L; t += .45) { const r = Math.min(d, t, f.L - t) / d; if (r > .08) beam(k, f.at(t, 0, y0 + .02), f.at(t, -d * r, y0 + (y1 - y0) * r + .02), .035, SEAM, M); }
  return B;
}
function columbusShell(F) {
  const { k, s, far } = F, C = [3.9, 14.7, 5.4, 17.4], Y = 4.5;
  seamed(k, C, Y + .3, 2.3, Y + 1.35); seamed(k, [6.2, 12.4, 7.7, 15.1], Y + 1.9, 2.1, Y + 3.1); k.cap(box4(8.3, 10.3, 9.8, 13), Y + 3.1, GREEN); k.prism(box4(6.5, 12.1, 8, 14.8), Y + 1.3, Y + 1.95, '#e9e4d2', false); k.prism(box4(8.6, 10, 10.1, 12.7), Y + 3.05, Y + 3.7, '#e9e4d2', false); k.pyramid(box4(8.3, 10.3, 9.8, 13), Y + 3.7, Y + 4.6, GREEN);
  const all = sides(...C); for (const f of Object.values(all)) { slab(k, f, 0, f.L, Y - .28, Y + .3, -.25, 0, '#ece6d4'); if (!far) { slab(k, f, 0, f.L, Y - .1, Y + .04, 0, .02, '#fbce07'); slab(k, f, 0, f.L, Y - .2, Y - .1, 0, .02, '#d8241f'); slab(k, f, -.06, f.L + .06, Y + .28, Y + .36, -.1, .08, SEAM, M); } }
  k.cap(box4(...C), Y - .28, '#eee9da', 0, true); const S = [5.2, 14, 18.9, 22.7], K = sides(...S), BR = { wall: '#8a5340', finish: SURF.BRICK, blank: true };
  for (const f of [K.s, K.e, K.w]) k.wall(f.a, f.b, 0, 3.5, BR); for (const x of [6.6, 12.1]) for (const z of [8.2, 14.6]) k.box(x, z, .34, .34, 0, Y - .28, '#e6dfcc');
  billboard(F, toN(2.9, 11.4, 24.7), 0, 8.5, 18.4, 22, 'ad', { depth: 2.3, legs: true, feet: 16.9, lamps: 3 });
  if (far) { k.wall(K.n.a, K.n.b, 0, 3.5, BR); k.cap(box4(...S), 3.5, '#8b8d89'); pylon(F, 3.9, 3.4, { high: 7, wide: 1.9 }); return; }
  k.roof(box4(...S), 3.5, { floor: '#8b8d89', wall: '#8a5340', height: .45, finish: SURF.BRICK, coping: '#d9d2c0' }); k.box(8, 21.4, 1.3, 1, 3.5, 4.4, '#a5aaa9', M);
  const f = K.n; shop(F, f, .45, f.L - .45, { y1: 2.95, set: -.1, cols: 5, doors: [5.1], plinth: .5, transom: 2.5, depth: 3.4, theme: mart, wall: '#ece8dc', back: '#e5dfd0', floor: '#b9b5aa', bar: '#3d6f5f', seed: 51 }); for (const t of [[0, .45], [f.L - .45, f.L]]) slab(k, f, ...t, 0, 3.5, -.3, 0, '#8a5340', { finish: SURF.BRICK }); slab(k, f, .45, f.L - .45, 2.93, 3.5, -.12, .03, '#3d7a66'); s.on(f, 'mart', f.L * .5, .05, 3.22, 2.4); s.on(f, 'poster', 1.3, -.03, 1.5, .6); for (const t of [2.2, 6.6]) gooseneck(k, f, t, 3.7, F.glow, { out: .7 });
  cages(F, K.e, .5, { ice: false }); airPost(F, 3.9, 20.4);
  for (const x of [6.6, 12.1]) pumpIsland(F, 7.3, 15.5, x, { way: 'z', at: [9.9, 12.9], posts: [11.4] });
  soffitLamps(F, [[9.35, 8], [9.35, 11.4], [9.35, 14.8], [4.9, 11.4], [13.7, 11.4]], Y - .28, .95);
  for (const [e, t] of [['n', 5.4], ['w', 6]]) { const q = all[e]; s.on(q, 'shell', t, .05, Y + .62, 1.3); slab(k, q, t - .08, t + .08, Y + .1, Y + .6, -.1, .02, '#d8d6cf'); }
  pad(k, [[3, 3], [17.6, 3], [16.2, 17.4], [14.6, 18.8], [3, 18.8]], '#a19d94', { joints: 3 }); pad(k, box4(8.4, 14.6, .5, 3), '#aeaaa0'); pad(k, box4(.5, 3, 9, 15.2), '#aeaaa0');
  bed(k, box4(5.3, 7.9, 3.1, 4.3), 11, { n: 5, size: .42 }); bed(k, box4(3, 4, 15.6, 18.6), 21, { n: 5, size: .38 }); bed(k, [[15, 3.2], [18.6, 3.4], [18.2, 5], [15, 4.6]], 31, { n: 6, size: .42 }); pylon(F, 3.9, 3.4, { high: 7, wide: 1.9 });
}
const AD = ['ad', 640, 262, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#173f63'); g.addColorStop(1, '#3f93a8'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f5c84c'; c.beginPath(); c.arc(520, 92, 52, 0, 7); c.fill(); c.fillStyle = '#0f2b45'; c.beginPath(); c.moveTo(360, h); for (let x = 360; x <= w; x += 20) c.lineTo(x, 188 + Math.sin(x / 34) * 9); c.lineTo(w, h); c.fill(); c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(505, 90); c.lineTo(505, 184); c.lineTo(436, 184); c.fill(); c.beginPath(); c.moveTo(514, 104); c.lineTo(514, 184); c.lineTo(570, 184); c.fill(); fill(c, '#b0402f', 444, 189, 122, 13); text(c, 'SAIL THE', 190, 84, 56, '#f4efe2', { weight: 800, max: 330 }); text(c, 'CHARLES', 190, 146, 78, '#f5c84c', { weight: 900, max: 340 }); text(c, 'lessons all summer', 190, 210, 30, '#dcecf0', { weight: 400, max: 320 }); }];
const LOT = { at: [129.8, -67.4], turn: .7217 };
export const cornerStations = [
  corner({ name: 'Shell, City Square', home: 'charlestown', key: 'shell-city-square', signs: fuelSigns(['3.15', '3.95', '3.79']), outline: [box4(-437, -413, 398.5, 409.2), box4(KX[0] - .2, KX[1] + .2, ...KZ)], solid: [box4(...KX, ...KZ), ...ISL.flatMap(([a, b]) => ROWS.map(z => box4(a, b, z - .6, z + .6))), box4(-411.9, -411.3, 414.2, 416.4)], clear: true, height: 6.6, draw: citySquareShell, bulb: .05, pool: 4.5 }),
  corner({ name: 'Shell, Columbus Avenue', home: 'northeastern', key: 'shell-columbus', signs: [...fuelSigns(['3.19', '3.99', '3.85']), AD], ...LOT, outline: [box4(2.5, 15, 3, 25)], solid: [box4(5.2, 14, 18.9, 22.7), box4(6, 7.2, 7.3, 15.5), box4(11.5, 12.7, 7.3, 15.5), box4(2.9, 4.9, 3.1, 3.7)], height: 22, draw: columbusShell, bulb: .05, pool: 4.5 }),
];
