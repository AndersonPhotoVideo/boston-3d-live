import { SURF, PROFILE, beam } from './kit.js';
import { Frame } from './stonework.js';
import { Masonry, word } from './masonry.js';

// The Lenox Hotel, 61 Exeter Street at Boylston (1900): eleven storeys of red brick with white terracotta, a banded stone base, window
// pairs tied two storeys at a time, a pilastered attic under a heavy bracketed cornice, and red letters on the roof.
// Sources: OpenStreetMap footprint, storeys, height (38.9 m) and both entrance awnings; photographs, looked at only and not kept (_review/lenox-rh/SOURCES.txt).
// The Boylston front (five window columns) follows them closely. Guesses: the number of columns on Exeter Street, the west wall, and
// where the two roof signs stand.
const RING = [[-179.9, 96.3], [-181.1, 80.3], [-179.3, 80.2], [-180.3, 66.9], [-182.3, 67.1], [-183.8, 50.8], [-155.3, 49.1], [-151.9, 94.3]];
const brick = '#b5654c', quoin = '#d19a76', stone = '#ddd2ba', base = '#c9bc9f', joint = '#8d826c', black = '#15171a', gold = '#d8b45a', red = '#e0202a', iron = '#33363a', sash = '#e6e0d0';
const BRICK = { wall: brick, finish: SURF.BRICK }, BASE = { wall: base, finish: SURF.ASHLAR }, ASH = { finish: SURF.ASHLAR };
const U = 28.1, N = 45.3, Y = { shop: 5.3, belt: 9.3, third: 12.6, attic: 31.9, eave: 38.1, top: 39.3 }, STEP = (Y.attic - Y.third) / 6, HIGH = (Y.eave - Y.attic) / 2;
// Window columns: middle, width, and whether it holds two pairs or one wide pair.
const front = [-12, -5.35, 0, 5.35, 12].map((d, i) => ({ c: 14.05 + d, w: i % 4 ? 3.5 : 2.5, two: i % 4 > 0 }));
const long = Array.from({ length: 9 }, (_, i) => ({ c: 2.65 + i * 5, w: i % 8 ? 3.1 : 2.4, two: i % 8 > 0 }));
const SIDES = [['N', N, U, front, 2], ['E', U, N, long, 4], ['S', 0, U, front, -1]];      // wall, its line, its length, its columns, the column of its door

function upper(M, k, side, at, end, cols) {
  const lites = (h, y0, y1) => {
    const o = { frame: sash, bars: [1, 1] }, l = h.c - h.w / 2, r = h.c + h.w / 2;
    if (!h.two) return M.pane(side, at, l, r, y0, y1, o);
    M.pane(side, at, l, h.c - .16, y0, y1, o); M.pane(side, at, h.c + .16, r, y0, y1, o);
    M.block(side, at, h.c - .17, h.c + .17, -.3, 0, y0, y1, stone, ASH);
  };
  const panel = (h, y0, y1, d) => M.block(side, at, h.c - h.w / 2, h.c + h.w / 2, -.3, d, y0, y1, stone, ASH);
  // third storey: brick striped with stone
  const third = cols.map(q => ({ ...q, y0: Y.belt + .85, y1: Y.third - .75 }));
  M.band(side, at, 0, end, Y.belt, Y.third, BRICK, third);
  for (const h of third) { M.frame(side, at, h, stone, { j: .16 }); lites(h, h.y0, h.y1); }
  // three pairs of storeys, each pair of windows in one tall stone frame with a white panel between
  for (let g = 0; g < 3; g++) {
    const y0 = Y.third + g * 2 * STEP, m = y0 + STEP, holes = cols.map(q => ({ ...q, y0: y0 + .62, y1: y0 + 2 * STEP - .55 }));
    M.band(side, at, 0, end, y0, y0 + 2 * STEP, BRICK, holes);
    holes.forEach((h, i) => {
      M.frame(side, at, h, stone, { j: .24, p: .1 }); lites(h, h.y0, m - .42); lites(h, m + .52, h.y1); panel(h, m - .42, m + .52, -.06);
      if (k.lod) return;
      M.block(side, at, h.c - h.w / 2 + .25, h.c + h.w / 2 - .25, -.06, 0, m - .22, m + .32, stone);
      M.block(side, at, h.c - .2, h.c + .2, 0, .26, h.y1 + .02, h.y1 + .5, stone);
      if (g === 2) M.hood(side, at, h.c, h.w + .7, h.y1 + .22, .42, stone, { p: .22 });                                 // curved heads, drawn as low hoods
      else if (g === 0 && i % (cols.length - 1) === 0 || g === 1 && i === cols.length >> 1) M.hood(side, at, h.c, h.w + .9, h.y1 + .24, g ? 1.1 : .6, stone);
    });
  }
  // attic: two storeys between pilasters
  const m = Y.attic + HIGH, holes = cols.map(q => ({ ...q, y0: Y.attic + .75, y1: Y.eave - .75 }));
  M.band(side, at, 0, end, Y.attic, Y.eave, BRICK, holes);
  for (const h of holes) { M.frame(side, at, h, stone, { j: .2 }); lites(h, h.y0, m - .4); lites(h, m + .5, h.y1); panel(h, m - .4, m + .5, -.04); }
  cols.forEach((q, i) => {
    for (const s of [-1, 1]) {
      const next = cols[i + s], room = next ? (Math.abs(next.c - q.c) - q.w / 2 - next.w / 2) / 2 : 1.4;
      M.pilaster(side, at, q.c + s * (q.w / 2 + Math.min(.72, room)), .62, Y.attic + .25, Y.eave - .1, stone, stone, { p: .2, cap: .6, foot: .35, finish: SURF.ASHLAR });
    }
  });
  M.teeth(side, at, .5, end - .5, 1.15, .3, .85, Y.eave + .05, Y.eave + .62, stone); M.teeth(side, at, .3, end - .3, .5, .2, .24, Y.eave - .3, Y.eave - .06, stone);
  if (k.lod) return;
  // striped corners, and the stripes of the third storey
  for (const [a, b] of [[0, 1.05], [end - 1.05, end]]) for (let y = Y.third + .5; y < Y.attic - .4; y += .84) M.block(side, at, a, b, 0, .05, y, y + .36, quoin, { finish: SURF.BROWNSTONE });
  for (let y = Y.belt + .5; y < Y.third - .3; y += .72) runs(third, end, .18, (a, b) => M.block(side, at, a, b, 0, .04, y, y + .14, quoin, { finish: SURF.BROWNSTONE }));
}
// The stretches of wall between openings.
function runs(holes, end, gap, draw) {
  let from = 0;
  for (const h of [...holes, { c: end + gap, w: 0 }]) { const g = h.arch ? .8 : gap, to = h.c - h.w / 2 - g; if (to - from > .15) draw(from, to); from = h.c + h.w / 2 + g; }
}

function ground(M, k, side, at, end, cols, door) {
  const near = !k.lod;
  // second storey: banded stone, black awnings; the Exeter Street entrance has its big arch here
  const two = cols.map(q => ({ ...q, y0: Y.shop + 1.1, y1: Y.belt - .85 }));
  if (side === 'E') Object.assign(two[door], { w: 3, two: false, arch: true, y0: Y.shop + .35, y1: Y.belt - .35 });
  M.band(side, at, 0, end, Y.shop, Y.belt, BASE, two);
  two.forEach((h, i) => {
    if (h.arch) {
      M.arch(side, at, h, stone, { j: .75, p: .22 }); M.pane(side, at, h.c - h.w / 2, h.c + h.w / 2, h.y0, h.y1, { frame: sash, bars: [2, 1] });
      if (!near) return;
      M.block(side, at, h.c - .5, h.c + .5, 0, .5, h.y1 + .4, h.y1 + 1.1, stone, { bottom: true }); M.block(side, at, h.c - 1.5, h.c + 1.5, .05, .6, h.y0, h.y0 + .08, black, { bottom: true });
      for (let t = -1.5; t <= 1.51; t += .25) M.block(side, at, h.c + t - .03, h.c + t + .03, .52, .58, h.y0, h.y0 + .9, black);
      return M.block(side, at, h.c - 1.5, h.c + 1.5, .52, .6, h.y0 + .9, h.y0 + .96, black);
    }
    M.frame(side, at, h, stone, { j: .14 }); M.pane(side, at, h.c - h.w / 2, h.c + h.w / 2, h.y0, h.y1, { frame: sash, bars: [h.two ? 3 : 1, 1] });
    if (i !== door) awning(M, side, at, h.c, h.w + .5, h.y1 + .3, 1.35, .95);
  });
  // ground storey: shop windows between stone piers
  const holes = cols.map(q => ({ ...q, w: q.two ? 3.8 : 3, y0: .55, y1: 4.35 }));
  if (door >= 0) Object.assign(holes[door], { w: 3.6, y0: .06, y1: 3.4 });
  M.band(side, at, 0, end, 0, Y.shop, BASE, holes);
  holes.forEach((h, i) => {
    M.frame(side, at, h, i === door ? black : stone, { j: .12, p: .05, sill: i === door ? 0 : .14 });
    M.pane(side, at, h.c - h.w / 2, h.c + h.w / 2, h.y0, h.y1, { frame: black, bars: i === door ? [3, 1] : [2, 1], refl: .25, glass: '#4a4437' });
  });
  if (near) for (const [y0, y1, list] of [[.6, Y.shop, holes], [Y.shop, Y.belt, two]]) for (let y = y0 + .3; y < y1 - .35; y += .62)
    runs(list.filter(h => y > h.y0 - .2 && y < h.y1 + .2), end, .16, (a, b) => M.block(side, at, a, b, 0, .012, y, y + .05, joint));
  if (door < 0) return;
  // the black awning over the door, its gold name and the box hedge on top
  const c = cols[door].c, w = side === 'N' ? 7 : 5.8, d = side === 'N' ? 3.1 : 3.6;
  M.block(side, at, c - w / 2, c + w / 2, 0, d, 3.45, 5.05, black, { bottom: true });
  M.letters(side, at, c, 4.25, 2.9, .95, d + .06, word('LENOX', '600 $px Georgia, serif', gold, { back: black, spacing: .08 }), { glow: .8 });
  if (!near) return;
  for (const y of [3.5, 4.95]) M.block(side, at, c - w / 2 - .04, c + w / 2 + .04, 0, d + .04, y, y + .06, gold, { metal: true });
  for (const s of [-1, 1]) {
    const p = c + s * (w / 2 - .25), q = c + s * (w / 2 - .5);
    M.block(side, at, p - .06, p + .06, d - .3, d - .18, 0, 3.45, iron, { metal: true });
    M.block(side, at, q - .35, q + .35, d - 1, d - .3, 5.05, 5.6, '#3a3d40'); M.block(side, at, q - .28, q + .28, d - .93, d - .37, 5.6, 6.7, '#2f5a2b', { finish: SURF.SHRUB });
    flag(M, k, side, at, c + s * 1.9, Y.belt + .3, s < 0);
  }
  M.block(side, at, c - w / 2 + 1, c + w / 2 - 1, d - .9, d - .4, 5.05, 5.65, '#35642f', { finish: SURF.SHRUB });
}
function awning(M, side, at, c, w, y, h, d) {
  const P = (t, o, yy) => M.at(side, at, c + t, o, yy), f = M.F.face(side), a = w / 2, lip = y - h + .3, low = y - h;
  M.k.poly([P(-a, .05, y), P(a, .05, y), P(a, d, lip), P(-a, d, lip)], black, 0, [f[0] * h, d, f[1] * h]);
  M.k.poly([P(-a, d, lip), P(a, d, lip), P(a, d, low), P(-a, d, low)], black, 0, [f[0], 0, f[1]]);
  for (const s of [-1, 1]) { const n = M.along(side, s); M.k.poly([P(s * a, .05, y), P(s * a, d, lip), P(s * a, d, low), P(s * a, .05, low)], black, 0, [n[0], 0, n[1]]); }
  M.k.poly([P(-a, .05, low), P(a, .05, low), P(a, d, low), P(-a, d, low)], black, 0, [0, -1, 0]);
}
// A flag hanging from a slanted pole: the Stars and Stripes, or a plain dark house flag.
function flag(M, k, side, at, c, y, usa) {
  const P = (o, yy, t = 0) => M.at(side, at, c + t, o, yy), f = M.along(side);
  beam(k, P(0, y), P(2.2, y + 3), .06, '#d9d4c6');
  const bar = (a0, a1, b0, b1, col, lift = 0) => { for (const s of [1, -1]) k.poly([[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => P(1 + a * 1.1, y + 1.4 + a * 1.5 - b * 1.9, s * (.012 + lift))), col, 0, [f[0] * s, 0, f[1] * s]); };
  if (!usa) return bar(0, 1, 0, 1, '#1b1d22');
  for (let i = 0; i < 7; i++) bar(i / 7, (i + 1) / 7, 0, 1, i % 2 ? '#e8e4da' : '#b3262f');
  bar(.5, 1, 0, .42, '#27335e', .006);
}
// The red letters on their open steel frame, facing `side` along the line `at`.
function roofSign(M, k, side, at, c, w) {
  const y = 41.2, h = 3.4;
  M.letters(side, at, c, y + h / 2, w, h, .1, word('The Lenox', '700 $px Arial, sans-serif', red, { spacing: .02 }), { glow: 1.5, px: 1024 });
  if (k.lod) return;
  for (const t of [y, y + h * .55]) M.block(side, at, c - w / 2, c + w / 2, -.12, 0, t, t + .1, iron, { bottom: true });
  for (let i = 0; i <= 6; i++) {
    const s = c - w / 2 + w * i / 6;
    M.block(side, at, s - .05, s + .05, -.14, -.02, 38.7, y + h * .9, iron); M.block(side, at, s - .05, s + .05, -1.7, -1.6, 38.7, y + .6, iron);
    beam(k, M.at(side, at, s, -.1, y + h * .55), M.at(side, at, s, -1.65, 39.2), .08, iron);
  }
}
function build(k) {
  const F = new Frame([-179.9, 96.3], -4.1), M = new Masonry(F, k);
  if (k.lod > 1) {
    k.prism(RING, 0, Y.belt, { ...BASE, bay: 5.2, floor: 4.6, win: [.6, .6], glass: '#3b4148' }, false);
    k.prism(RING, Y.belt, Y.top + .2, { wall: '#bb7a66', finish: SURF.BRICK, bay: 5.2, floor: 3.2, win: [.6, .62], bars: [1, 0] }, '#8f8a80');
    return roofSign(M, k, 'E', 26.2, 33.5, 15);
  }
  for (const [side, at, end, cols, door] of SIDES) { upper(M, k, side, at, end, cols); ground(M, k, side, at, end, cols, door); M.plain(side, at, 0, end, Y.eave, Y.top, { wall: stone, finish: SURF.ASHLAR }); }
  // west wall: brick with plain windows, and the notch of the light well
  const west = F.ring([[-.2, N], [-.2, 29.3], [1.7, 29.3], [1.7, 16.1], [0, 16], [0, 0]]);
  for (let i = 0; i < west.length - 1; i++) {
    k.wall(west[i], west[i + 1], 0, Y.belt, { ...BRICK, blank: true }); k.wall(west[i], west[i + 1], Y.eave, Y.top, { ...BRICK, blank: true });
    k.wall(west[i], west[i + 1], Y.belt, Y.eave, { ...BRICK, bay: 4, floor: 3.2, win: [.34, .55], recess: .22, bars: [0, 1], seed: i + 3 });
  }
  k.wall(F.xz(0, N), F.xz(-.2, N), 0, Y.top, stone);
  // belts and cornice round the three fronts, then the roof
  const box = F.ring([[0, 0], [U, 0], [U, N], [0, N]]), path = [...box].reverse(), open = { finish: SURF.ASHLAR, closed: false };
  for (const [y, p] of [[Y.shop, PROFILE.cornice], [Y.belt, PROFILE.cornice], [Y.third, PROFILE.band], [Y.attic, PROFILE.cornice]]) k.sweep(path, y, p, stone, open);
  k.sweep(path, Y.top - .12, [[0, -1.1], [.25, -1.1], [.3, -.7], [.95, -.55], [1.05, -.2], [1.3, 0], [1.3, .16], [0, .16]], stone, open);
  k.roof(box, Y.top - .6, { floor: '#7f7b74', wall: brick, finish: SURF.BRICK, height: .85, coping: stone });
  F.box(k, 8, 14, 15, 24, Y.top - .6, Y.top + 2.4, brick, { finish: SURF.BRICK }); F.box(k, .6, 2.6, 2, 4.4, Y.top - .6, Y.top + 2.8, brick, { finish: SURF.BRICK }); F.box(k, 16, 20, 5, 8, Y.top - .6, Y.top + .9, '#8d9092');
  const pole = F.xz(U - 2.2, N - 2.2); k.cyl(...pole, .07, .04, Y.top - .6, Y.top + 8, '#d9d7d0', { seg: 8 });
  roofSign(M, k, 'E', 26.2, 33.5, 15); roofSign(M, k, 'W', 2.2, 33.5, 13);
  // bar and pub signs
  const plate = (text, font) => word(text, font, '#f3f0e8', { back: black, spacing: .05 });
  M.letters('E', U, long[3].c, 4.6, 2.1, .95, .5, plate('CITY BAR', '700 $px Arial, sans-serif'), { glow: .5 }); M.letters('E', U, long[5].c, 4.6, 2.4, .95, .5, plate('City Table', '400 $px Georgia, serif'), { glow: .5 });
  M.letters('N', N, front[1].c, 4.62, 3.6, .8, .3, word('SOLAS', '700 $px Georgia, serif', gold, { back: '#7d1c1c', spacing: .12, line: gold }), { glow: .6 });
}
export const lenox = [{ name: 'The Lenox Hotel', home: 'backbay', wide: true, ghost: true, height: 43, outline: [RING], error: [.15, .9, 3], build }];
