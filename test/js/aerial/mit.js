import { BASE, C, CAP, FACE, LIME, P, PROFILE, ROT, SURF, TOP, blank, block, box, flight, front, ionic, lathe, lettering, lime, order, ring, slab, tidy, uw } from './mit-parts.js';
import { lawnCuts } from '../lawns.js';

const B10 = [[-227.2, 277.4], [-221.5, 274.9], [-215.2, 289.0], [-218.5, 290.4], [-217.6, 292.4], [-257.5, 310.1], [-258.4, 308.1], [-261.8, 309.6], [-267.9, 296.1], [-262.4, 293.6], [-277.3, 260.4], [-267.8, 255.8], [-252.1, 249.3], [-241.8, 244.7]];
const B3 = [[-313.9, 309.8], [-291.5, 300.1], [-288.2, 298.5], [-270.4, 290.8], [-262.4, 308.4], [-288.4, 319.8], [-251.8, 401.8], [-250.9, 401.5], [-244.2, 416.3], [-258.8, 422.8], [-267.2, 404.2], [-271.2, 406.0]];
const B4 = [[-216.2, 286.8], [-224.2, 268.9], [-198.4, 257.6], [-198.7, 256.9], [-180.4, 248.7], [-137.0, 345.4], [-141.2, 347.2], [-133.5, 364.3], [-147.3, 370.4], [-153.2, 357.5], [-152.2, 357.0], [-189.1, 274.8]];
const B7 = [[-306.2, 327.1], [-313.9, 309.8], [-331.1, 317.4], [-333.4, 312.0], [-341.5, 315.6], [-355.5, 284.3], [-375.0, 292.9], [-360.9, 324.3], [-361.8, 324.7], [-360.7, 327.2], [-362.7, 328.1], [-352.2, 351.6], [-350.0, 350.6], [-349.0, 352.9], [-320.6, 340.2], [-323.2, 334.6]];
const DOME = P(.4, 34.4), DOME7 = P(108.4, 14.2), F7 = 2.2, FRONT7 = 125.3, MID7 = 13.35;
const WING3 = [[53.9, 3.6], [53.9, -86.1], [68.8, -86.1], [68.8, -82.1], [73.2, -82.1], [73.2, 23], [25.7, 23], [25.7, 3.6]];
const WING4 = [[-55.2, 4.5], [-55.2, -85.5], [-69.5, -85.5], [-69.5, -81.1], [-73.9, -81.1], [-73.9, 24.6], [-25.4, 24.6], [-25.4, 4.5]];
const ENDS3 = [[52.8, 68.8, -102.4, -86.1], [51.7, 67.9, -161, -144.6]], ENDS4 = [[-69.5, -54.3, -99.8, -85.5], [-70.7, -54.6, -160.1, -145.2]];
const ONE = [[68.8, -100.4], [68.8, -82.1], [120.3, -83.7], [120.1, -159.9], [67.9, -160], [67.9, -146.4], [100.8, -146.4], [100.8, -100.4]];
const TWO = [[-69.5, -98.1], [-69.4, -81.1], [-119.7, -81.1], [-123.6, -86], [-123.3, -158.8], [-70.7, -158.8], [-70.7, -146], [-105.2, -146], [-105.2, -98.1]];
const FIVE = [[101.8, -2], [101.5, -83.8], [121.6, -83.8], [121.9, -2]];
const LINK7 = [[73.2, 4.2], [73.2, 23.1], [91.8, 23.1], [91.8, 4.2]], NORTH7 = [[100.9, 29], [100.9, 63.4], [122.2, 63.4], [122.2, 29]];
const RINGS = [[16.55, 36.5], [16.55, 37.1], [15.6, 37.25], [15.6, 37.95], [14.6, 38.1], [14.6, 38.8], [13.55, 38.95], [13.55, 39.6], [12.45, 39.75], [12.45, 40.3], [11.3, 40.45], [11.3, 40.9], [10.2, 41]];
const flat = r => r.flat(), spot = (u, w, r = .5) => box(u - r, u + r, w - r, w + r);
const cap = (r0, y0, r1, y1, bulge, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [r0 + (r1 - r0) * t, y0 + (y1 - y0) * t + bulge * Math.sin(t * Math.PI)]; });

function pavilion(k, [u0, u1, w0, w1], inward) {
  const court = inward > 0 ? u1 : u0, pts = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]];
  block(k, pts, { grand: (u, w) => Math.abs(u - court) < 1 || w < (w0 + w1) / 2 - 3, columns: u => Math.abs(u - court) < 1 });
  for (let i = 0; i < 5; i++) { const d = .9 + i * 1.15, y = TOP + .1 + i * .52; k.prism(box(u0 + d, u1 - d, w0 + d, w1 - d), y, y + .52, C.ring, '#a6a99b'); }
}

function plant(k, list) {
  if (k.lod > 1) return;
  for (const [u, w, a, b, h, c = '#9a9b96'] of list) { const [x, z] = P(u, w); k.box(x, z, a, b, TOP - .6, TOP - .6 + h, c, { rot: ROT, finish: LIME }); if (!k.lod) k.box(x, z, a - .5, b - .5, TOP - .6 + h, TOP - .45 + h, '#6f716d', { rot: ROT }); }
}
const skylights = (k, u, w0, w1) => {
  if (k.lod > 1) return;
  for (let w = w0; w < w1 - 4; w += 9) { const A = tidy(box(u - 1.5, u + 1.5, w, w + 5.6)), y = TOP - .6; k.prism(A, y, y + .5, C.copper, false); k.pitched(A, y + .5, y + 1.5, '#5b6b72', { finish: 0, gable: C.copper, gableFinish: 0, eaves: .05 }); }
};

function dome(k) {
  const near = k.lod === 0, mid = k.lod < 2, [x, z] = DOME;
  lathe(k, DOME, [[18.2, 26.4], [18.2, 30.4]], C.stone, { seg: 96 });
  lathe(k, DOME, mid ? [[18.2, 30.4], [18.34, 30.42], [18.34, 30.62], [18.22, 30.66], [18.22, 31.75], [18.45, 31.85], [18.5, 32.05], [19.05, 32.25], [19.1, 32.6], [18.6, 32.75], [18.6, 33.05], [16.9, 33.1]] : [[18.2, 30.4], [18.3, 31.8], [19.05, 32.4], [18.6, 33.05], [16.9, 33.1]], C.trim, { seg: 96 });
  lathe(k, DOME, [[16.9, 33.1], [16.9, 35.5]], C.stone, { seg: 96 });
  lathe(k, DOME, [[16.9, 35.5], [17.15, 35.62], [17.22, 35.85], [17.05, 35.92]], C.trim, { seg: 96 });
  lathe(k, DOME, [[17.05, 35.92], [17, 36.5], [16.55, 36.5]], C.copper, { seg: 96, finish: SURF.COPPER });
  lathe(k, DOME, mid ? RINGS : [RINGS[0], RINGS[4], RINGS[8], RINGS[12]], C.ring, { seg: 96 });
  lathe(k, DOME, cap(10.2, 41, 3.95, 43.95, .42, mid ? 7 : 3), C.dome, { seg: 80, smooth: true });
  lathe(k, DOME, [[3.95, 43.9], [4.05, 43.95], [4.05, 44.3], [3.7, 44.34]], C.copper, { seg: 40, finish: SURF.COPPER });
  lathe(k, DOME, [[3.7, 44.3], [1.8, 44.62], [0, 44.7]], '#6b7b82', { seg: 32, smooth: true, finish: 0 });
  if (!mid) return;
  const n = near ? 72 : 36;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), rot = a + Math.PI / 2, at = (d, t) => [x + c * d - s * t, z + s * d + c * t];
    if (!near) { k.box(...at(18.24, 0), .8, .14, 30.68, 31.74, C.trim, { rot, finish: LIME }); continue; }
    for (const t of [-.24, 0, .24]) k.box(...at(18.25, t), .15, .16, 30.68, 31.62, C.trim, { rot, finish: LIME });
    k.box(...at(18.27, 0), .7, .2, 31.62, 31.76, C.trim, { rot, finish: LIME }); k.box(...at(18.36, 0), .66, .1, 30.28, 30.42, C.trim, { rot, finish: LIME });
  }
  const f = front(P(3, 15.98), P(-2.2, 15.98));
  slab(k, f, 0, f.L, -.4, .1, 27.75, 29.4, C.trim, { finish: LIME, bottom: true }); lettering(k, f, f.L / 2, 28.58, .13, 4.4, 1.2, 'MCMXVI', { spacing: .06 });
}

function porch(k) {
  const near = k.lod === 0, mid = k.lod < 2, f = front(P(21.8, 4.6), P(-21.8, 4.6)), L = f.L, bay = 4.355, x0 = L / 2 - 4.5 * bay;
  k.prism(box(-22.4, 22.4, -1.9, 4.6), 0, BASE, C.shade, C.walk);
  if (mid) flight(k, front(P(20.6, -1.9), P(-20.6, -1.9)), 0, 41.2, 0, 7, .2, .36);
  if (mid) for (const s of [-1, 1]) k.prism(box(s * 20.6, s * 22.4, -4.6, -1.9), 0, BASE, C.shade, C.trim);
  k.wall(f.at(0), f.at(x0 + .02), BASE, CAP, blank()); k.wall(f.at(L - x0), f.at(L), BASE, CAP, blank());
  for (let i = 0; i < 9; i++) {
    const s0 = x0 + i * bay, s1 = s0 + bay, a = f.at(s0), b = f.at(s1), glazed = i > 1 && i < 7;
    if (glazed) { k.wall(a, b, BASE, CAP, { wall: C.stone, finish: LIME, glass: '#1f2830', refl: .42, bay, floor: CAP - BASE, win: [.8, .965], recess: .35, bars: [5, 13] }); if (mid) slab(k, f, s0 - .43, s0 + .43, 0, .16, BASE, CAP, C.stone, { finish: LIME }); }
    else { k.wall(a, b, BASE, 10.7, lime({ bay, floor: 9.3, win: [.48, .86], recess: .5, bars: [3, 7] })); k.wall(a, b, 10.7, 11.5, blank()); k.wall(a, b, 11.5, CAP, lime({ bay, floor: 3.4, win: [.46, .62], recess: .4, bars: [3, 2] })); }
    if (mid && i > 2 && i < 6) {
      const c = (s0 + s1) / 2; slab(k, f, c - 1.45, c + 1.45, 0, .34, BASE, BASE + 3.95, C.bronze, { metal: true }); slab(k, f, c - 1.6, c + 1.6, 0, .5, BASE + 3.95, BASE + 4.25, C.bronze, { metal: true, bottom: true });
      for (const e of [-1, 1]) { slab(k, f, c + e * .6 - .56, c + e * .6 + .56, .3, .4, BASE + .05, BASE + 3.5, C.door); if (near) for (const [y0, y1, col] of [[.3, 1.1, '#7d3527'], [1.3, 3.2, '#2a2420']]) slab(k, f, c + e * .6 - .38, c + e * .6 + .38, .36, .44, BASE + y0, BASE + y1, col); }
      if (near) for (let j = -2; j < 3; j++) slab(k, f, c + j * .6 - .07, c + j * .6 + .07, .1, .4, BASE + 4.25, BASE + 4.6 - Math.abs(j) * .08, C.bronze, { metal: true });
    }
  }
  for (let i = 0; i < 10; i++) ionic(k, P(-19.6 + i * bay, .95), BASE, CAP, .8);
  const beam = tidy(box(-20.75, 20.75, -.1, 4.7)), side = s => tidy(box(s * 21.55, s * 21.9, 2.1, 4.7));
  k.prism(beam, CAP, 18.2, blank(), false); k.cap(tidy(box(-21.8, 21.8, -.1, 4.7)), CAP, C.shade, LIME, true); for (const s of [-1, 1]) k.prism(side(s), 0, 18.2, blank(), false);
  if (mid) {
    k.sweep(beam, CAP, [[0, 0], [.1, .02], [.1, .55], [.17, .55], [.17, 1.1], [.32, 1.2], [.32, 1.34], [.08, 1.4], [.08, 2.75], [.3, 2.82], [.3, 3.1], [.42, 3.12], [.42, 3.3], [1.35, 3.4], [1.35, 3.65], [1.5, 4], [1.55, 4.1], [0, 4.15]], C.trim, { finish: LIME });
    const g = front(P(20.75, -.1), P(-20.75, -.1)); lettering(k, g, g.L / 2, CAP + 2.08, .11, 38.6, 1.16, 'MASSACHVSETTS   INSTITVTE   OF   TECHNOLOGY', { wreath: true, spacing: .3 });
    slab(k, g, -1.45, g.L + 1.45, .9, 1.48, 19.03, 19.62, '#8a8377', { finish: LIME });
    if (near) { for (let s = .1; s < g.L; s += .46) slab(k, g, s, s + .24, .2, .42, CAP + 2.86, CAP + 3.1, C.trim, { finish: LIME, bottom: true }); for (let i = 0; i < 10; i++) { const s = g.L / 2 + (i - 4.5) * bay; slab(k, g, s - .17, s + .17, 1.4, 1.72, 19.12, 19.56, C.trim, { finish: LIME, bottom: true }); slab(k, g, s - .09, s + .09, 1.66, 1.8, 19.16, 19.34, C.shade, { finish: LIME, bottom: true }); } }
  }
  k.prism(beam, 18.2, 19.05, blank(), C.walk);
}

function greatDome(k) {
  const mid = k.lod < 2, sides = lime({ floor: 4.9, win: [.46, .55] });
  porch(k);
  const attic = tidy(box(-25.4, 25.6, 2.2, 17.6)), body = tidy(box(-19.1, 19.8, 17.3, 53.5));
  attic.forEach((a, i) => { const b = attic[(i + 1) % 4], g = front(a, b), south = g.n[1] > .5 && g.L > 40; if (!south) { k.wall(a, b, 0, 18, sides); k.wall(a, b, 18, 23.4, blank()); return; } k.wall(g.at(0), g.at(3.9), 0, 18, blank()); k.wall(g.at(g.L - 3.9), g.at(g.L), 0, 18, blank()); k.wall(a, b, 18, 23.4, blank()); if (mid) for (const s of [0, g.L - 3.9]) { slab(k, g, s + .1, s + 3.8, 0, .3, BASE, CAP, C.stone, { finish: LIME }); slab(k, g, s, s + 3.9, 0, .45, 0, BASE, C.shade, { finish: LIME }); slab(k, g, s, s + 3.9, 0, .46, CAP - .3, CAP + .5, C.trim, { finish: LIME, bottom: true }); } });
  k.roof(attic, 23.4, { floor: C.roof, wall: C.stone, height: .6, thick: .6, finish: LIME, coping: C.trim });
  body.forEach((a, i) => { const b = body[(i + 1) % 4]; k.wall(a, b, 0, 20.4, sides); k.wall(a, b, 20.4, 26.4, blank()); });
  k.cap(body, 26.4, C.roof);
  if (mid) { k.sweep(attic, 23.4, [[0, -.75], [.12, -.7], [.12, -.4], [.34, -.22], [.36, .02], [0, .05]], C.trim, { finish: LIME }); k.sweep(attic, 19.8, PROFILE.band, C.trim, { finish: LIME }); k.sweep(body, 26, PROFILE.band, C.trim, { finish: LIME }); k.sweep(body, 20.4, PROFILE.band, C.trim, { finish: LIME }); }
  dome(k);
}

function wing(k, pts, ends, side) {
  const inner = pts[0][0];
  block(k, pts, { grand: (u, w, f) => Math.abs(u - inner) < 1 && w < 3 || w > 2 && w < 6 && Math.abs(u) < 60 && f.n[1] > .5 });
  pavilion(k, ends[0], -side);
  const f = side > 0 ? front(P(inner, -84), P(inner, 2)) : front(P(inner, 2), P(inner, -84)), names = side > 0 ? ['ARISTOTLE', 'NEWTON', 'FRANKLIN'] : ['ARCHIMEDES', 'COPERNICVS', 'DARWIN'];
  names.forEach((t, i) => lettering(k, f, f.L * (i + .5) / 3, CAP + 1.62, .53, 9.5, .82, t));
  skylights(k, side * 64, -76, -4); skylights(k, side * 64, 2, 20);
  plant(k, [[side * 60, -40, 4, 7, 2.2], [side * 68, -14, 3, 5, 1.7], [side * 42, 13, 9, 4, 2.3], [side * 34, 15, 3, 3, 1.6, '#a7a8a2']]);
}

function lobby(k) {
  const mid = k.lod < 2, near = k.lod === 0, west = u => u > 120;
  block(k, LINK7); block(k, NORTH7, { grand: west });
  const body = [[91.8, -2], [91.8, 29], [120.8, 29], [120.8, -2]];
  tidy(ring(body)).forEach((a, i, r) => { const b = r[(i + 1) % 4], f = front(a, b), [u] = uw(...f.at(f.L / 2)); if (u < 120) k.wall(a, b, 0, TOP, lime()); });
  const f = front(P(120.8, 29), P(120.8, -2)), at = w => 29 - w, s = 4.83;
  for (const [a, b] of [[29, 23], [3.7, -2]]) k.prism(box(120.8, a > 20 && b === 23 || a === 3.7 ? 122.9 : 122.9, b, a), 0, TOP - .6, blank(), false);
  for (const [a, b] of [[23, 26.2], [.5, 3.7]]) { k.prism(box(120.8, FRONT7, a, b), 0, F7, C.shade, false); k.prism(box(120.9, FRONT7 - .1, a + .1, b - .1), F7, F7 + 13.5, blank(), false); if (mid) { k.prism(box(120.8, FRONT7 + .1, a - .1, b + .1), F7, F7 + .6, C.trim); k.prism(box(120.8, FRONT7 + .1, a - .1, b + .1), F7 + 12.8, F7 + 13.5, C.trim); } }
  k.prism(box(118, FRONT7, 3.7, 23), 0, F7, C.shade, C.walk);
  for (let i = 0; i < 3; i++) { const m = MID7 + (1 - i) * s; k.wall(f.at(at(m + s / 2)), f.at(at(m - s / 2)), F7, F7 + 13.5, { wall: C.stone, finish: LIME, glass: '#1b2422', refl: .3, bay: s, floor: 13.5, win: [.74, .96], recess: .4, bars: [6, 14] }); if (!mid) continue; slab(k, f, at(m) - 1.5, at(m) + 1.5, 0, .5, F7, F7 + 3.7, C.bronze, { metal: true }); for (const e of [-1, 1]) slab(k, f, at(m) + e * .62 - .55, at(m) + e * .62 + .55, .46, .56, F7 + .05, F7 + 2.7, '#1d2524'); slab(k, f, at(m) - 1.65, at(m) + 1.65, 0, .65, F7 + 3.7, F7 + 3.95, C.bronze, { metal: true, bottom: true }); if (near) for (const y of [6.4, 9.2]) slab(k, f, at(m) - 1.75, at(m) + 1.75, .02, .2, F7 + y, F7 + y + .16, C.bronze, { metal: true }); }
  for (const w of [4.9, 21.8]) { const c = at(w); k.wall(f.at(c - 1.25), f.at(c + 1.25), F7, F7 + 13.5, blank()); if (!mid) continue; k.wall(f.at(c - 1, .05), f.at(c + 1, .05), F7 + .5, F7 + 8.6, { wall: C.bronze, glass: '#1b2422', refl: .3, bay: 2, floor: 8.1, win: [.86, .97], recess: .1, bars: [3, 7] }); k.wall(f.at(c - .9, .05), f.at(c + .9, .05), F7 + 10.4, F7 + 12.4, { wall: C.bronze, glass: C.glass, refl: .3, bay: 1.8, floor: 2, win: [.88, .9], recess: .08, bars: [3, 2] }); if (near) { slab(k, f, c - .95, c + .95, 0, .14, F7 + 9.1, F7 + 9.8, C.trim, { finish: LIME }); lathe(k, f.at(c, .1), [[.05, F7 + 9.2], [.3, F7 + 9.3], [.32, F7 + 9.6], [.05, F7 + 9.7]], C.shade, { seg: 12 }); } }
  for (let i = 0; i < 4; i++) ionic(k, P(FRONT7 - 1.15, MID7 + (i - 1.5) * s), F7, F7 + 13.5, .82, FACE.west);
  const cap7 = F7 + 13.5, beam = tidy(box(120.8, FRONT7 - .05, .45, 26.25));
  k.prism(beam, cap7, cap7 + 3.3, blank(), C.walk); k.cap(beam, cap7, C.shade, LIME, true);
  k.prism(box(94, FRONT7 - .9, -.4, 27.2), cap7 + 3.2, 22.7, blank(), { floor: C.roof, wall: C.stone, height: .5, thick: .5, finish: LIME, coping: C.trim });
  if (mid) {
    k.sweep(beam, cap7, [[0, 0], [.1, .02], [.1, .45], [.17, .45], [.17, .95], [.32, 1.02], [.08, 1.1], [.08, 2.25], [.3, 2.32], [.42, 2.55], [1.15, 2.7], [1.25, 3.2], [0, 3.32]], C.trim, { finish: LIME });
    const g = front(P(FRONT7 - .05, 26.25), P(FRONT7 - .05, .45)); lettering(k, g, g.L / 2, cap7 + 1.68, .11, 24.6, 1, 'WILLIAM   BARTON   ROGERS   FOVNDER', { wreath: true, spacing: .2 });
    if (near) for (let q = .1; q < g.L; q += .46) slab(k, g, q, q + .24, .2, .42, cap7 + 2.36, cap7 + 2.58, C.trim, { finish: LIME, bottom: true });
    const h = front(P(FRONT7 - .9, 27.2), P(FRONT7 - .9, -.4)); slab(k, h, 1.6, h.L - 1.6, 0, .08, 20.2, 21.9, C.trim, { finish: LIME }); lettering(k, h, h.L / 2, 21.05, .11, 23.4, 1.2, 'MASSACHVSETTS · INSTITVTE · OF · TECHNOLOGY', { spacing: .08 });
    k.sweep(tidy(box(91.8, 122.9, -2, 29)), CAP, [[0, 0], [.3, 0], [.36, .95], [.5, 1.1], [.3, 1.15], [.3, 2.1], [1, 2.56], [1.05, 2.9], [0, 3.05]], C.trim, { finish: LIME });
    const st = front(P(FRONT7 - .02, 23), P(FRONT7 - .02, 3.7)); flight(k, st, 0, st.L, 0, 13, F7 / 13, .34);
    for (const [a, b] of [[23, 24.3], [2.4, 3.7]]) k.prism(box(FRONT7, FRONT7 + 2.4, a, b), 0, F7, C.shade, C.trim);
    for (const c of [.5, st.L / 2, st.L - .5]) for (const e of c === st.L / 2 ? [0] : [0]) { const y = d => F7 * (1 - d / 4.42); for (const d of [.1, 2.2, 4.3]) slab(k, st, c - .03, c + .03, d - .03, d + .03, y(d), y(d) + .95, '#2a2f2e', { metal: true }); const [x0, z0] = st.at(c, .1), [x1, z1] = st.at(c, 4.3); k.poly([[x0, y(.1) + .98, z0], [x1, y(4.3) + .98, z1], [x1, y(4.3) + .9, z1], [x0, y(.1) + .9, z0]], '#2a2f2e', 0, [st.u[0], 0, st.u[1]], true); k.poly([[x0, y(.1) + .98, z0], [x1, y(4.3) + .98, z1], [x1, y(4.3) + .9, z1], [x0, y(.1) + .9, z0]], '#2a2f2e', 0, [-st.u[0], 0, -st.u[1]], true); }
  }
  lathe(k, DOME7, mid ? [[11.9, 22.7], [11.9, 25], [12.15, 25.1], [12.2, 25.35], [11.6, 25.4]] : [[11.9, 22.7], [12.1, 25.35], [11.6, 25.4]], C.stone, { seg: 72 });
  lathe(k, DOME7, [[11.6, 25.4], [11.6, 26], [10.9, 26.1], [10.9, 26.65], [10.15, 26.75], [10.15, 27.25], [9.35, 27.35], [9.35, 27.8], [8.6, 27.9]], '#a9b3a4', { seg: 72 });
  lathe(k, DOME7, cap(8.6, 27.9, 3.1, 31.1, .5, mid ? 6 : 3), C.dome, { seg: 64, smooth: true });
  lathe(k, DOME7, [[3.1, 31.05], [3.2, 31.1], [3.2, 31.45], [0, 31.95]], C.copper, { seg: 32, finish: SURF.COPPER });
}

function one(k) {
  block(k, ONE, { grand: (u, w) => w < -99 && u < 101 || w < -159 || u > 119 }); pavilion(k, ENDS3[1], -1);
  skylights(k, 110, -152, -92); plant(k, [[84, -92, 12, 5, 2.2], [92, -153, 7, 4, 2], [111, -120, 3, 5, 1.8]]);
}
function two(k) {
  block(k, TWO, { grand: (u, w) => w < -97 && u > -106 || w < -157 || u < -122 }); pavilion(k, ENDS4[1], 1);
  skylights(k, -114, -152, -92); plant(k, [[-86, -90, 12, 5, 2.2], [-92, -152, 7, 4, 2], [-114, -120, 3, 5, 1.8]]);
}
function five(k) { block(k, FIVE, { grand: u => u > 120 }); skylights(k, 112, -76, -10); plant(k, [[108, -30, 4, 6, 2], [116, -56, 3, 4, 1.6]]); }

const HEDGE = '#34492b';
const COURT = [[-49, -4.7], [48.5, -4.7], [48.5, -143], [-49, -143]];
function court(k, home, world) {
  const near = k.lod === 0, mid = k.lod < 2;
  if (world && home === 'kendall') lawnCuts.set('killian-court', { world, inside: (x, z) => { const [u, w] = uw(x, z); return w < 0 && w > -7 && Math.abs(u) < 23; } });
  k.cap(tidy(box(-22.4, 22.4, -6.8, -1.9)), .03, C.walk, SURF.PAVING);
  if (!mid) return;
  const hedge = (u0, u1, w0, w1, h) => { const r = tidy(box(u0, u1, w0, w1)); k.prism(r, 0, h, { wall: HEDGE, finish: SURF.SHRUB, blank: true }, false); k.cap(r, h, HEDGE, SURF.SHRUB); };
  for (const [a, b] of [[51.6, 53.2], [-54.5, -52.9]]) for (let i = 0; i < 17; i++) hedge(a, b, -82 + i * 4.4, -78.6 + i * 4.4, 1.05 + (i * 5 % 4) * .12);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) hedge(s * (28 + i * 4.9), s * (31.6 + i * 4.9), 1.6, 2.9, 1.1 + (i % 2) * .15);
  for (const s of [-1, 1]) for (const w of [-20, -48, -76, -110, -134]) {
    const [x, z] = P(s * 46.8, w); lathe(k, [x, z], [[.16, 0], [.16, .5], [.07, .62], [.055, 3.5], [.12, 3.56]], '#232827', { seg: 10, finish: 0 }); lathe(k, [x, z], [[.13, 3.56], [.24, 4], [.2, 4.2], [0, 4.4]], '#efe6cb', { seg: 10, finish: 0 });
  }
  if (near) for (const s of [-1, 1]) for (const w of [-30, -60, -118]) { const [x, z] = P(s * 45.2, w), o = { rot: ROT }; k.box(x, z, .5, 1.9, .42, .48, '#6b5233', o); for (const e of [-.75, .75]) k.box(...P(s * 45.2, w + e), .44, .08, 0, .42, '#232827', o); k.box(...P(s * 45.45, w), .06, 1.9, .55, .95, '#6b5233', o); }
}

const steps10 = (u, w) => Math.abs(u) < 22.4 && w > -4.45 && w < 4.6 ? w > -1.9 ? BASE : Math.abs(u) < 20.6 ? BASE * Math.min(1, (w + 4.42) / 2.52) : 0 : 0;
const steps7 = (u, w) => w > 3.7 && w < 23 && u > 118 && u < FRONT7 + 4.42 ? u < FRONT7 ? F7 : F7 * (1 - (u - FRONT7) / 4.42) : 0;
function carry(high, test) {
  return (world, streets, to) => {
    const o = to(0, 0); if (o[0] || o[1]) return;
    const base = world.pavementY;
    world.pavementY = (x, z, ref) => { if (test(x, z)) { const h = high(...uw(x, z)); if (h > 0) return .15 + h; } return base(x, z, ref); };
  };
}
const nearBy = ([x0, z0], r) => (x, z) => Math.abs(x - x0) < r && Math.abs(z - z0) < r;
const pillars = list => list.map(([u, w]) => spot(u, w, .78));
const extra = { home: 'kendall', wide: true, ghost: true, open: true };

export const mit = [{
  name: 'MIT Great Dome', home: 'kendall', anchor: DOME, height: 44.7, outline: [B10], open: true, ghost: true, error: [.12, .7, 3],
  walls: [box(-25.4, 25.6, 4.5, 17.5), box(-19.1, 19.8, 17.3, 53.5), box(21.8, 25.6, -1.9, 4.6), box(-25.4, -21.8, -1.9, 4.6), box(20.6, 22.4, -4.6, -1.9), box(-22.4, -20.6, -4.6, -1.9), ...pillars(Array.from({ length: 10 }, (_, i) => [-19.6 + i * 4.355, .95]))],
  after: carry(steps10, nearBy(P(0, 0), 26)), build: greatDome,
}, {
  name: 'MIT Killian Court wings', home: 'kendall', height: 24, outline: [B3, B4], open: true, ghost: true, error: [.2, 1, 3.5], walls: [...[WING3, WING4].map(ring), box(...ENDS3[0]), box(...ENDS4[0])],
  build(k) { wing(k, WING3, ENDS3, 1); wing(k, WING4, ENDS4, -1); },
}, {
  name: 'MIT Building 7', home: 'kendall', anchor: DOME7, height: 32, outline: [B7], open: true, ghost: true, error: [.12, .7, 3],
  walls: [LINK7, NORTH7].map(ring).concat([box(91.8, 120.8, -2, 29), box(120.8, FRONT7, 23, 26.2), box(120.8, FRONT7, .5, 3.7), box(120.8, 122.9, 26.2, 29), box(120.8, 122.9, -2, .5), box(FRONT7, FRONT7 + 2.4, 23, 24.3), box(FRONT7, FRONT7 + 2.4, 2.4, 3.7), ...pillars(Array.from({ length: 4 }, (_, i) => [FRONT7 - 1.15, MID7 + (i - 1.5) * 4.83]))]),
  after: carry(steps7, nearBy(P(122, MID7), 16)), build: lobby,
}, {
  ...extra, name: 'MIT Building 1', height: 24, outline: [...[ONE].map(ring), box(...ENDS3[1])], walls: [ring(ONE), box(...ENDS3[1])], error: [.2, 1, 3.5], build: one,
}, {
  ...extra, name: 'MIT Building 2', height: 24, outline: [ring(TWO), box(...ENDS4[1])], walls: [ring(TWO), box(...ENDS4[1])], error: [.2, 1, 3.5], build: two,
}, {
  ...extra, name: 'MIT Building 5', height: 22, outline: [ring(FIVE)], walls: [ring(FIVE)], error: [.2, 1, 3.5], ghostObstacles: [B10, B3, B4, B7].map(flat), build: five,
}, {
  ...extra, name: 'MIT cleared plots', clear: true, height: .1, footing: [], build() {}, outline: [B10, B3, B4, B7, box(50, 58, -50, -10), box(-58, -50, -50, -10), box(82, 100, -126, -104), box(-108, -90, -130, -110)],
}, {
  name: 'MIT Killian Court', home: 'kendall', bare: true, open: true, height: 5, outline: [ring(COURT)], footing: [], trees: [[-27.2, -88.7], [-39.4, -99.2], [-27.4, -98.9], [-39.3, -110.4], [-39.1, -122.3], [-28.2, -121.6], [25.4, -88.9], [37, -88.6], [25.3, -121.9], [37.6, -122.4], [-27.6, -23.6], [-39, -23.9], [25.7, -25], [36.7, -24.6]].map(p => P(...p)), error: [.15, .6, 2],
  after(world, streets, to) {
    const [x0, z0] = to(0, 0), [x1, z1] = to(1, 0), c = x1 - x0, s = z1 - z0;
    for (const t of streets.trees) { const x = t.x - x0, z = t.z - z0, [u, w] = uw(c * x + s * z, c * z - s * x); if (w < -20 && w > -142 && Math.abs(u) > 20 && Math.abs(u) < 47) t.s *= 1.62; else if (w < -5 && w >= -20 && Math.abs(u) < 47) t.s *= .8; }
  },
  build: court,
}];
