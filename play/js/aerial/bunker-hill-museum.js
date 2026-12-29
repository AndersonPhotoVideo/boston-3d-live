import { SURF, tidy, beam, disc, inside, rng } from './kit.js';
import { Frame } from './stonework.js';
import { Masonry, word } from './masonry.js';
import { archBand } from './theatres-parts.js';
import { ironRail } from './wall-parts.js';
import { flag, xyz } from './shop-parts.js';
import { spec, line, holes, extrude, elevation, lining, keystone, grain, mottle, clip, steps } from './punched.js';
import { foliage } from './park-parts.js';
import { convert } from './maps.js';
import { lawnCuts } from '../lawns.js';

const F = new Frame([-268.6, -18.4], Math.atan2(-6.9, -14.5) * 180 / Math.PI);
const L = .5, R = 15.6, Z = 1.1, B = 24.3, MID = (L + R) / 2;
const red = '#7a392c', dark = '#613026', stone = '#b0a897', grey = '#969184', granite = '#84827d', door = '#a3202a', white = '#e4e2da', iron = '#222427', roofing = '#4b4c4f', blue = '#2b5f92';
const brick = spec(red), lime = spec(stone, SURF.LIMESTONE), ash = { finish: SURF.LIMESTONE }, under = { ...ash, bottom: true };
const BELT = 3.72, EAVE = 12.25, CORN = 13.05, DECK = 12.9, TOP = 13.95;
const PROFILE = [[0, 0], [.1, 0], [.14, .16], [.14, .34], [.2, .4], [.58, .46], [.58, .56], [.7, .72], [.7, .78], [0, .84]];

function entry(M, c, w, words) {
  const k = M.k, y = 3.02, l = c - w / 2, r = c + w / 2, at = Z;
  if (k.lod === 2) return M.block('S', at, l - .4, r + .4, 0, .14, y, 3.95, stone, ash);
  for (const [a, b] of [[l - .42, l], [r, r + .42]]) M.block('S', at, a, b, -.02, .16, 0, y, stone, ash);
  M.block('S', at, l - .42, r + .42, 0, .16, y, 3.9, stone, under);
  if (!k.lod) for (const [a, b, u, v] of [[l - .3, l - .22, 0, y + .28], [r + .22, r + .3, 0, y + .28], [l - .3, r + .3, y + .2, y + .28]]) M.block('S', at, a, b, .1, .21, u, v, stone, under);
  if (!k.lod) M.letters('S', at, c, 3.62, w + .6, .26, .18, word(words, '600 $px Georgia, serif', '#7d7567', { spacing: .16 }), { px: 512, glow: 0 });
  M.block('S', at, l - .62, r + .62, 0, .5, 3.9, 4.08, grey, under);
  M.block('S', at, l - .3, r + .3, 0, .3, 4.08, 4.26, grey, ash);
  extrude(M, 'S', at, c, [[-.42, 4.24], [.42, 4.24], [.3, 4.62], [-.3, 4.62]], 0, .26, grey, SURF.LIMESTONE);
}
function leaves(M, h, d, open) {
  const k = M.k, at = Z, l = h.c - h.w / 2, r = h.c + h.w / 2, bar = (a, b, y0, y1, out = .1) => M.block('S', at, a, b, -d, -d + out, y0, y1, door, { bottom: true });
  M.pane('S', at, l, r, 0, h.y1, { back: d, frame: '#3a2022', bars: [0, 0] });
  if (k.lod) return bar(open, r, 0, 2.2);
  bar(l, l + .1, 0, h.y1); bar(r - .1, r, 0, h.y1); bar(l + .1, r - .1, h.y1 - .1, h.y1); bar(l + .1, r - .1, 2.2, 2.32); bar(l + .1, open, .78, .92); bar(l + .1, open, 0, .1);
  const third = (h.w - .2) / 3; for (const i of [1, 2]) bar(l + .1 + i * third - .03, l + .1 + i * third + .03, 2.32, h.y1 - .1);
  bar(open - .05, open + .05, 0, 2.2, .13); bar(open + .05, r - .1, 0, 2.2, .07);
  for (const [a, b] of [[.18, .9], [1.02, 2.02]]) { const x0 = open + .2, x1 = r - .24; for (const [p, q, u, v] of [[x0, x1, a, a + .05], [x0, x1, b - .05, b], [x0, x0 + .05, a, b], [x1 - .05, x1, a, b]]) M.block('S', at, p, q, -d + .03, -d + .095, u, v, '#84161f'); }
  M.block('S', at, open + .08, open + .14, -d + .06, -d + .17, .85, 1.25, '#b9bcbd');
}

function balcony(M, c) {
  const k = M.k, f = line(M, 'S', Z), y = 7;
  M.block('S', Z, c - .82, c + .82, 0, .62, y - .1, y, iron, { bottom: true });
  if (k.lod) return M.block('S', Z, c - .82, c + .82, .58, .62, y + .8, y + .86, iron);
  ironRail(k, f, c - .82, c + .82, .6, y, .86, iron, .14);
  for (const s of [-1, 1]) {
    beam(k, xyz(f, c + s * .8, 0, y + .83), xyz(f, c + s * .8, .6, y + .83), .045, iron);
    for (let i = 1; i < 4; i++) beam(k, xyz(f, c + s * .8, i * .15, y), xyz(f, c + s * .8, i * .15, y + .83), .026, iron);
    beam(k, xyz(f, c + s * .6, .02, y - .55), xyz(f, c + s * .6, .55, y - .1), .06, iron);
  }
}

const ears = (M, side, at, h) => { if (M.k.lod < 2) for (const s of [-1, 1]) M.block(side, at, h.c + s * (h.w / 2 + .1) - .13, h.c + s * (h.w / 2 + .1) + .13, 0, .08, h.y1 - .02, h.y1 + .24, stone, under); };

function front(M) {
  const k = M.k, far = k.lod === 2, bays = [MID - 2.02, MID, MID + 2.02], DL = 2.15, DR = 13.6, SL = 2.15, SR = 13.35;
  const doors = [{ c: DL, w: 1.75, y0: 0, y1: 3.02, back: .42, sill: null, far: door, jamb: stone, jambFinish: SURF.LIMESTONE, fill: (h, d) => leaves(M, h, d, h.c - .3) }, { c: DR, w: 1.5, y0: 0, y1: 3.02, back: .42, sill: null, far: door, jamb: stone, jambFinish: SURF.LIMESTONE, fill: (h, d) => leaves(M, h, d, h.c - .05) }];
  const louvre = (h, d) => { M.block('S', Z, h.c - h.w / 2, h.c + h.w / 2, -d - .06, -d, h.y0, h.y1, '#7d7f7e'); if (!k.lod) for (let y = h.y0 + .08; y < h.y1 - .04; y += .13) M.block('S', Z, h.c - h.w / 2, h.c + h.w / 2, -d, -d + .07, y, y + .05, white, { bottom: true }); };
  const cellar = holes(bays, 1.5, .5, 1.42, { sill: null, far: '#b9b9b2', fill: louvre, jamb: white });
  const tall = holes(bays, 1.46, 2.85, 6.95, { arch: true, sill: null, back: .34, frame: white, jamb: stone, jambFinish: SURF.LIMESTONE, fill: (h, d) => {
    M.pane('S', Z, h.c - .73, h.c + .73, 2.85, 6.05, { back: d, frame: white, bars: [3, 5] });
    M.block('S', Z, h.c - .73, h.c + .73, -d, -d + .06, 3.98, 4.06, white, { bottom: true });
    extrude(M, 'S', Z, h.c, [[-.73, 6.05], [.73, 6.05], [.73, 6.22], ...Array.from({ length: 7 }, (_, i) => [Math.cos((i + 1) / 8 * Math.PI) * .73, 6.22 + Math.sin((i + 1) / 8 * Math.PI) * .73]), [-.73, 6.22]], -d - .02, -d + .12, stone, SURF.LIMESTONE);
  } });
  const slim = (y0, y1) => holes([SL, SR], .92, y0, y1, { frame: white, bars: [1, 3], sill: null, back: .22 });
  const upper = holes(bays, 1.5, 9.05, 11.35, { frame: white, bars: [3, 3], sill: null, back: .3, jamb: stone, jambFinish: SURF.LIMESTONE });
  if (far) elevation(M, 'S', Z, L, R, 0, EAVE, brick, [[...doors, ...cellar], [...tall], [...slim(7.02, 9), ...slim(9.75, 11.2), ...upper]]);
  else {
    elevation(M, 'S', Z, L, 4.35, 0, EAVE, brick, [[doors[0]], [slim(7.02, 9)[0]], [slim(9.75, 11.2)[0]]]);
    elevation(M, 'S', Z, 11.75, R, 0, EAVE, brick, [[doors[1]], [slim(7.02, 9)[1]], [slim(9.75, 11.2)[1]]]);
    elevation(M, 'S', Z, 4.35, 11.75, 0, EAVE, brick, [cellar, tall, upper]);
  }
  entry(M, DL, 1.75, 'FREE TO ALL'); entry(M, DR, 1.5, 'FREE TO ALL');
  if (far) { M.block('S', Z, 4.75, 11.35, 0, .16, 7.55, 9, stone, ash); M.block('S', Z, 4.75, 11.35, 0, .1, 11.35, 11.75, stone, ash); return; }
  for (const c of [SL, SR]) {
    for (const h of [slim(9.75, 11.2)[0]]) ears(M, 'S', Z, { ...h, c });
    M.block('S', Z, c - .46, c + .46, -.1, .05, 9.42, 9.785, stone, under); M.block('S', Z, c - .72, c + .72, 0, .26, 9.24, 9.42, grey, under); M.block('S', Z, c - .6, c + .6, 0, .12, 9, 9.24, stone, under);
    balcony(M, c);
  }
  M.block('S', Z, 4.62, 11.48, 0, .12, 11.35, 11.72, stone, under); M.block('S', Z, 4.52, 11.58, 0, .26, 11.72, 11.86, stone, under);
  for (const c of [4.92, MID - 1.01, MID + 1.01, 11.18]) M.block('S', Z, c - (c > 5 && c < 11 ? .27 : .3), c + (c > 5 && c < 11 ? .27 : .3), 0, .12, 9.05, 11.35, stone, ash);
  M.block('S', Z, 4.5, 11.6, 0, .28, 8.86, 9.05, stone, under); M.block('S', Z, 4.62, 11.48, 0, .16, 7.62, 8.86, stone, under); M.block('S', Z, 4.55, 11.55, 0, .24, 7.48, 7.62, stone, under);
  const f = line(M, 'S', Z);
  M.block('S', Z, MID - 1.14, MID + 1.14, .1, .22, 7.66, 9.1, grey, under);
  disc(k, ...xyz(f, MID, .25, 8.38), .46, f.n, stone, { seg: 20 });
  if (!k.lod) {
    archBand(k, f, MID, 8.38, .42, .55, .2, .32, '#b4ad9e', { seg: 20, a1: Math.PI * 2 }); disc(k, ...xyz(f, MID, .29, 8.38), .26, f.n, grey, { seg: 14 });
    for (const s of [-1, 1]) {
      extrude(M, 'S', Z, MID + s * .78, [[-.13, 7.72], [.13, 7.72], [.17, 8.5], [.08, 8.62], [-.08, 8.62], [-.17, 8.5]], .2, .33, '#b9b2a4'); disc(k, ...xyz(f, MID + s * .78, .32, 8.78), .13, f.n, '#b9b2a4', { seg: 10 });
      beam(k, xyz(f, MID + s * .72, .28, 8.45), xyz(f, MID + s * .45, .28, 8.72), .1, '#b9b2a4'); beam(k, xyz(f, MID + s * .5, .27, 7.8), xyz(f, MID + s * 1.05, .27, 7.95), .09, '#b9b2a4');
      for (const [a, b] of [[4.8, MID - 1.3], [MID + 1.3, 11.3]]) if (s > 0) for (const [p, q, u, v] of [[a, b, 7.82, 7.88], [a, b, 8.6, 8.66], [a, a + .06, 7.88, 8.6], [b - .06, b, 7.88, 8.6]]) M.block('S', Z, p, q, .15, .24, u, v, '#b4ad9e', { bottom: true });
    }
  }
  for (const h of tall) {
    keystone(M, 'S', Z, h, stone, { w: .26, rise: .5, out: .2 });
    if (!k.lod) archBand(k, f, h.c, 6.22, .73, 1.0, 0, .05, dark, { finish: SURF.BRICK, seg: 18 });
  }
  const posts = [MID - 3.02, MID - 1.01, MID + 1.01, MID + 3.02];
  posts.forEach((c, i) => {
    const w = i % 3 ? .23 : .2;
    M.block('S', Z, c - w, c + w, 0, .09, 3.8, 6.1, stone, ash); M.block('S', Z, c - w - .08, c + w + .08, 0, .16, 6.1, 6.26, stone, under);
    M.block('S', Z, c - .27, c + .27, 0, .56, 2.62, 3.7, grey, under); M.block('S', Z, c - .33, c + .33, 0, .62, 3.7, 3.84, grey, under); M.block('S', Z, c - .2, c + .2, 0, .42, 2.2, 2.62, grey, under);
  });
  M.block('S', Z, posts[0] - .3, posts[3] + .3, 0, .6, 2.5, 2.68, grey, under);
  if (!k.lod) for (let i = 0; i < 3; i++) ironRail(k, f, posts[i] + .27, posts[i + 1] - .27, .4, 2.68, .82, iron, .15);
  M.block('S', Z, bays[0] - 1.1, bays[2] + 1.1, 0, .16, 1.42, 1.72, white, under);
  M.block('S', Z, .62, 1.12, 0, .11, 1.35, 2.75, blue, { bottom: true });
  if (k.lod) return;
  M.letters('S', Z, .87, 2.05, .48, 1.36, .135, (g, W, H) => {
    g.fillStyle = blue; g.fillRect(0, 0, W, H); g.fillStyle = '#eef0ea'; g.textAlign = 'center'; g.textBaseline = 'middle';
    ['Bunker', 'Hill', 'Museum'].forEach((t, i) => { g.font = `700 ${W * .23}px Georgia, serif`; g.fillText(t, W / 2, H * (.42 + i * .125)); });
    g.fillRect(W * .12, H * .33, W * .76, H * .008); g.font = `${W * .09}px Georgia, serif`; g.fillText('Boston National', W / 2, H * .82); g.fillText('Historical Park', W / 2, H * .87);
    g.fillStyle = '#7d5a35'; g.beginPath(); g.ellipse(W / 2, H * .18, W * .17, H * .085, 0, 0, 7); g.fill(); g.fillStyle = '#3e6a45'; g.beginPath(); g.moveTo(W * .5, H * .11); g.lineTo(W * .6, H * .23); g.lineTo(W * .4, H * .23); g.fill();
  }, { px: 256, glow: .04 });
  beam(k, xyz(f, SL + .1, .55, 7.3), xyz(f, SL + 1.4, 2.9, 9.1), .06, '#dedbd0'); beam(k, xyz(f, SR + .1, .55, 7.3), xyz(f, SR + 1.4, 2.9, 9.1), .06, '#dedbd0');
  flag(k, f, SL + .85, 1.55, 8.05, 1.15, 1.3);
  for (const g of [-1, 1]) k.poly([[1.55, 6.9], [2.85, 6.65], [2.85, 7.8], [1.55, 8.05]].map(([d, y]) => xyz(f, SR + .85, d, y)), '#27416e', 0, [f.u[0] * g, 0, f.u[1] * g]);
  M.block('S', Z, SL - .3, SL + .3, .3, .34, 4.85, 6.75, blue, { bottom: true }); M.block('S', Z, SL - .34, SL + .34, 0, .37, 6.75, 6.79, iron, { bottom: true }); M.block('S', Z, SL - .34, SL + .34, 0, .37, 4.81, 4.85, iron, { bottom: true });
  M.letters('S', Z, SL, 5.8, .56, 1.84, .355, (g, W, H) => { g.fillStyle = blue; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H * .56); g.rotate(-Math.PI / 2); g.fillStyle = '#eef0ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${W * .42}px Georgia, serif`; g.fillText('MUSEUM', 0, 0); g.restore(); g.fillStyle = '#c9b98a'; g.fillRect(W * .2, H * .08, W * .6, H * .015); }, { px: 128, glow: .04 });
}

function bands(M, side, at, a, b, skip = []) {
  const k = M.k;
  M.block(side, at, a, b, 0, .13, BELT - .2, BELT, stone, { ...ash, bottom: true });
  if (k.lod === 2) return M.block(side, at, a, b, 0, .06, 0, .42, granite, { finish: SURF.GRANITE });
  let from = a; const runs = [];
  for (const [p, q] of [...skip].sort((x, y) => x[0] - y[0])) { runs.push([from, p]); from = q; } runs.push([from, b]);
  for (const [p, q] of runs) {
    if (q - p < .06) continue;
    M.block(side, at, p, q, 0, .09, 0, .42, granite, { finish: SURF.GRANITE });
    if (!k.lod) for (let y = .5; y < 3.3; y += .46) M.block(side, at, p, q, 0, .085, y, y + .36, red, { finish: SURF.BRICK, bottom: true });
  }
  if (!k.lod) M.block(side, at, a, b, 0, .05, 8.72, 8.84, dark, { finish: SURF.BRICK, bottom: true });
}
function diamond(M, side, at, c, y) {
  if (M.k.lod) return;
  const P = (s, d, t) => M.at(side, at, c + s, d, y + t);
  extrude(M, side, at, c, [[-.2, y], [0, y - .2], [.2, y], [0, y + .2]], 0, .06, stone);
  for (const [a, b] of [[[-.62, 0], [0, .62]], [[0, .62], [.62, 0]], [[.62, 0], [0, -.62]], [[0, -.62], [-.62, 0]]]) beam(M.k, P(a[0], .02, a[1]), P(b[0], .02, b[1]), .1, dark, { finish: SURF.BRICK });
}

function flanks(M) {
  const k = M.k, o = { frame: white, bars: [3, 3], sill: stone }, lone = (c, y0, y1, w = 1.42) => holes(c, w, y0, y1), AVE = [4.1, 7.7, 11.3, 14.9, 18.5].map(v => v + 1.4), DRIVE = [5.2, 9.2, 13.2];
  const low = c => holes(c, 1.2, .5, 1.4, { bars: [2, 0] });
  const run = (side, at, a, b, c, base) => {
    const rows = [low(base), lone(c, 4.35, 6.65), lone(c, 9.2, 11.35)];
    if (!base.length) rows.shift();
    elevation(M, side, at, a, b, 0, EAVE, brick, rows, o);
    for (const h of rows.slice(-2).flat()) ears(M, side, at, h);
    bands(M, side, at, a, b, base.map(v => [v - .6, v + .6]));
    if (k.lod < 2) for (const v of base) M.block(side, at, v - .85, v + .85, 0, .14, 1.4, 1.62, white, under);
  };
  run('W', L, Z, B, AVE, AVE.slice(0, 4)); run('E', R, Z, B, DRIVE, []); run('N', B, L, R, [3.1, 5.8, 8.5], []);
  for (let i = 0; i < 4; i++) diamond(M, 'W', L, (AVE[i] + AVE[i + 1]) / 2, 7.75);
  for (const c of [4.45, 7.15]) diamond(M, 'N', B, c, 7.75);
  ivy(M);
}
function ivy(M) {
  const k = M.k, edge = [[2.6, 0], [3.1, .9], [2.8, 1.8], [3.5, 2.7], [4.1, 3.5], [4.4, 4.4], [5, 5.4], [5.3, 6.4], [5, 7.4], [4.6, 8.4], [4.9, 9.4], [4.4, 10.4], [4.5, 11.4], [4, 12.2]], lump = grain(9), leaf = grain(21);
  const reach = y => { const i = Math.max(1, edge.findIndex(p => p[1] >= y)), [a, b] = [edge[i - 1], edge[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); };
  const [shade, green, light] = ['#1c2c13', '#3a5522', '#5c7830'].map(h => new k.T.Color(h).toArray()), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const walls = [['N', B, R, 1], ['E', R, B, 1.1]], far = k.lod === 2, trim = far ? 1 : .88, rows = steps(0, 12.2, [.45, .9, 1.7][k.lod]), across = far ? 3 : k.lod ? 5 : 10;
  for (const [side, at, c, g] of walls) for (let j = 1; j < rows.length; j++) {
    const g0 = k.batches.body, f = M.F.face(side), n = [f[0], 0, f[1]], tone = (u, y) => { const v = lump(u / 1.3 + (side === 'E' ? 40 : 0), y / 1.1); return far ? blend(green, light, v) : blend(shade, green, v * .8); };
    const row = y => Array.from({ length: across + 1 }, (_, i) => { const u = -.16 + (reach(y) * g * trim + .16) * i / across, p = M.at(side, at, c - u, .16, y); return g0.v([p[0], p[1] + .15, p[2]], n, u, y, tone(u, y), SURF.SHRUB); }), a = row(rows[j - 1]), b = row(rows[j]);
    for (let i = 0; i < across; i++) { g0.tri(a[i], a[i + 1], b[i + 1], n); g0.tri(a[i], b[i + 1], b[i], n); }
  }
  if (far) return;
  const R0 = rng(7), list = [], count = k.lod ? 230 : k.mobile ? 480 : 900, put = (side, at, c, u, y, d, out) => {
    const o = M.F.face(side), l = M.along(side, 1), v = lump(u / 1.3 + (side === 'E' ? 40 : 0), y / 1.1), q = R0(), lean = (R0() - .5) * .9;
    list.push({ p: M.at(side, at, c - u, d + .22 * v, y), n: [o[0] + l[0] * lean, out + .35 * R0(), o[1] + l[1] * lean], q, s: .75 + .5 * R0(), hue: .215 + .04 * leaf(u, y), sat: .42 + .1 * v, light: .05 + .16 * v * v });
  };
  for (let i = 0; i < count; i++) { const [side, at, c, g] = walls[i % 2], y = .12 + 12 * ((i + R0()) / count), u = (R0() * 1.04 * reach(Math.min(12.1, y)) - .12) * g; put(side, at, c, u, y, .17, .15); }
  for (let i = 0; i < count * .16; i++) { const [side, at, c] = walls[i % 2], t = R0(); put(side, at, c, 3.6 * t * t - .7, 12.45 + .75 * R0(), .62, .7); }
  foliage(k, list, k.lod ? .95 : .58);
}

function crown(M) {
  const k = M.k, ring = F.ring([[L, Z], [R, Z], [R, B], [L, B]]), pier = (c, w, h) => { M.block('S', Z, c - w, c + w, -.42, .06, CORN, h, stone, ash); M.block('S', Z, c - w - .07, c + w + .07, -.48, .12, h, h + .12, grey, under); };
  k.cap(tidy(ring), DECK, roofing, SURF.MEMBRANE);
  if (k.lod === 2) for (const [s, at, a, b] of [['S', Z, L, R], ['W', L, Z, B], ['E', R, Z, B], ['N', B, L, R]]) M.block(s, at, a - .55, b + .55, -.1, .62, EAVE + .4, CORN, stone, under);
  else {
    k.sweep(ring, EAVE, PROFILE, stone, { finish: SURF.LIMESTONE });
    for (const [s, at, a, b] of [['S', Z, L, R], ['W', L, Z, B], ['E', R, Z, B], ['N', B, L, R]]) M.teeth(s, at, a + .2, b - .2, .78, .26, .5, EAVE + .28, EAVE + .47, stone);
  }
  for (const [s, at, a, b] of [['W', L, Z + .35, B - .35], ['E', R, Z + .35, B - .35], ['N', B, L, R]]) { M.block(s, at, a, b, -.35, 0, EAVE, 13.4, dark, { finish: SURF.BRICK }); M.block(s, at, a, b, -.4, .05, 13.4, 13.52, stone, under); }
  const P1 = MID - 3.6, P2 = MID + 3.6;
  for (const [a, b] of [[L, P1], [P2, R]]) { M.block('S', Z, a, b, -.35, 0, EAVE, 13.62, red, { finish: SURF.BRICK }); M.block('S', Z, a, b, -.4, .05, 13.62, 13.74, stone, under); }
  for (const s of [-1, 1]) {
    extrude(M, 'S', Z, MID, [[0, CORN - .3], [s * 3.6, CORN - .3], [s * 3.6, 13.7], [0, 13.98]], -.35, 0, red, SURF.BRICK);
    extrude(M, 'S', Z, MID, [[0, 13.98], [s * 3.6, 13.7], [s * 3.6, 13.82], [0, 14.1]], -.4, .05, stone, SURF.LIMESTONE, true);
    extrude(M, 'N', Z + .35, MID, [[0, DECK], [s * 3.6, DECK], [s * 3.6, 13.7], [0, 13.98]], -.1, 0, dark, SURF.BRICK);
  }
  pier(MID, .55, 14.25); if (k.lod < 2) { pier(P1, .32, 13.95); pier(P2, .32, 13.95); if (!k.lod) for (const c of [1.9, 3, 13.1, 14.2]) M.block('S', Z, c - .13, c + .13, 0, .06, 13.2, 13.48, stone, under); }
  pier(L + .38, .42, 14.05); pier(R - .38, .42, 14.05);
  F.box(k, 11.3, R - .37, 15.5, B - .37, DECK - .1, 14.15, '#54565a', { finish: SURF.MEMBRANE });
  F.box(k, 7.1, 9.8, 7.3, 13.9, 13.4, 15.5, '#c9ccc8');
  if (k.lod === 2) return;
  for (const [u, n] of [[7.3, 7.6], [9.6, 7.6], [7.3, 13.6], [9.6, 13.6]]) F.box(k, u - .08, u + .08, n - .08, n + .08, DECK, 13.4, '#55585a');
  for (const [u, n] of [[7.8, 8.1], [9.1, 8.1], [7.8, 9.5], [9.1, 9.5]]) { k.cyl(...F.xz(u, n), .52, .52, 15.5, 15.62, '#8d8f8c', { seg: 14 }); k.cyl(...F.xz(u, n), .42, .42, 15.62, 15.64, '#5b4a3e', { seg: 12 }); }
  if (!k.lod) for (const n of [9, 10.6, 12.2]) for (const u of [7.08, 9.82]) F.box(k, u - .03, u + .03, n - .03, n + .03, 13.4, 15.5, '#a9aca8');
  const duct = [[12.8, 1.9], [12.4, 4], [11.9, 6.2], [11.9, 9.5]];
  for (let i = 0; i < 3; i++) beam(k, F.p(...duct[i], 13.55), F.p(...duct[i + 1], 13.55), 1.05, '#3b3d40', { ends: true });
  beam(k, F.p(11.9, 9.5, 13.55), F.p(11.9, 13.4, 13.55), 1.05, '#3b3d40', { ends: true }); beam(k, F.p(9.8, 12.2, 13.7), F.p(12.3, 12.2, 13.7), 1, '#3b3d40', { ends: true });
  F.box(k, 13, 15.05, 6.7, 10.1, DECK, 13.3, '#8fae9f');
  for (const [a, b, c, d] of [[13, 13.5, 13.3, 13.9], [13.5, 14.03, 13.9, 14.1]]) for (const s of [0, 1]) {
    const u = v => s ? 28.05 - v : v, n = F.dir(s ? d - c : c - d, 0);
    k.poly([F.p(u(a), 6.7, c), F.p(u(b), 6.7, d), F.p(u(b), 10.1, d), F.p(u(a), 10.1, c)], '#7f9f98', 0, [n[0], b - a, n[1]]);
  }
  for (const [n, s] of [[6.7, -1], [10.1, 1]]) { const d = F.dir(0, s); k.poly([F.p(13, n, 13.3), F.p(15.05, n, 13.3), F.p(14.55, n, 13.9), F.p(14.03, n, 14.1), F.p(13.5, n, 13.9)], '#8fae9f', 0, [d[0], 0, d[1]]); }
  F.box(k, 14.95, R + .04, 3.1, 4.5, 13.06, 15.1, red, { finish: SURF.BRICK }); F.box(k, 14.85, R + .08, 3, 4.6, 15.1, 15.32, '#d5d3cb', { bottom: true });
  F.box(k, 4.2, 5, 3, 3.8, DECK, 13.5, '#d2d3cf'); k.cyl(...F.xz(12.2, 14.4), .1, .1, DECK, 13.7, '#777a7c', { seg: 6 });
}

const APRON = [
  [[-2.14, .68], [-2.14, -.4], [-2.05, -.95], [-1.8, -1.42], [-1.42, -1.9], [-.95, -2.28], [-.45, -2.6], [.1, -2.72], [1.18, -2.82], [1.18, 1.12], [-1.38, 1.12]],
  [[-1.38, 1.12], [.55, 1.12], [.55, 1.56], [-.62, 1.56]],
  [[1.18, -2.82], [2.1, -1.4], [1.18, -1.4]], [[4.6, -2.84], [4.6, -1.4], [3.62, -1.4]], [[1.18, -1.4], [4.6, -1.4], [4.6, 1.12], [1.18, 1.12]],
  [[4.6, -2.84], [15.9, -2.91], [15.9, 1.12], [4.6, 1.12]], [[15.9, -2.91], [16.8, -2.6], [17.5, -1.95], [17.9, -1.1], [18, 0], [18, 1.08], [15.9, 1.08]]
];
const HEM = [[-1.38, 1.12], [-2.14, .68], ...APRON[0].slice(1, 9), [2.1, -1.4], [3.62, -1.4], [4.6, -2.84], [15.9, -2.91], ...APRON[6].slice(1, 6)];
function walk(k, home, world) {
  const up = [0, 1, 0], tones = ['#99958c', '#938f86', '#9e9a91', '#969289'], lay = (p, y, tone) => p.length > 2 && k.poly(p.map(([u, n]) => F.p(u, n, y)), tone, SURF.CONCRETE, up);
  if (world) { const ring = F.ring([[-2.4, .7], [-2.4, -1.2], [-1, -2.95], [15.9, -3.1], [17.4, -2.4], [18.2, -.8], [18.2, 1.3], [15.75, 1.3], [15.75, 1.8], [.3, 1.8], [-.7, 1.6]]); lawnCuts.set('bunker-hill-museum', { world, inside: home === 'charlestown' ? (x, z) => inside([x, z], ring) : (x, z) => inside(convert(home, 'charlestown', x, z), ring) }); }
  for (const p of APRON) lay(p, k.lod ? .035 : .02, k.lod ? tones[0] : '#6f6c66');
  if (k.lod) return;
  const wide = 1.52, deep = 1.31, gap = .008, shades = tones.map(h => new k.T.Color(h).toArray()), flag = (p, u0, n0, i, j) => {
    if (p.length < 3) return;
    const g = k.batches.body, id = p.map(([u, n]) => { const q = F.p(u, n, .195); return g.v(q, up, i * 1.8 + .14 + u - u0, j * 1.5 + .2 + n - n0, shades[(i * 5 + j * 3 + 20) % 4], SURF.GRANITE); });
    for (let t = 2; t < id.length; t++) g.tri(id[0], id[t - 1], id[t], up);
  };
  for (let i = -2; i < 13; i++) for (let j = 0; j < 4; j++) {
    const u = i * wide - .1, n = 1.12 - (j + 1) * deep, tile = [[u + gap, n + gap], [u + wide - gap, n + gap], [u + wide - gap, n + deep - gap], [u + gap, n + deep - gap]];
    for (const p of APRON) flag(clip(p, tile), u, n, i, j);
  }
  flag(APRON[1], -1.3, 1.12, 0, 4);
  for (let i = 1; i < HEM.length; i++) { const [a, b] = [HEM[i - 1], HEM[i]], out = F.dir(b[1] - a[1], a[0] - b[0]); k.poly([F.p(...a, -.05), F.p(...b, -.05), F.p(...b, .045), F.p(...a, .045)], tones[1], SURF.CONCRETE, [out[0], 0, out[1]]); }
}

function build(k, home, world) {
  const M = new Masonry(F, k);
  walk(k, home, world);
  front(M); bands(M, 'S', Z, L, R, [[.86, 3.44], [4.85, 11.25], [12.42, 14.78]]); flanks(M); crown(M);
}
const ring = F.ring([[L, Z], [R, Z], [R, B], [L, B]]);
export const bunkerHillMuseum = [{ name: 'Battle of Bunker Hill Museum', home: 'charlestown', outline: [ring], height: 15.6, wide: true, ghost: true, error: [.12, .7, 3], build }];
