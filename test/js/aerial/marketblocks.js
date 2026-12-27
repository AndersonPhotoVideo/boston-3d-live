import { SURF, beam } from './kit.js';
import { front, xyz } from './theatres-parts.js';
import { Shop, paint, facing, along, rect, rim, CAFE, CASES, SHELVES } from './northend-parts.js';
import { Glasshouse, rgb } from './glasshouse.js';
import './market-letters.js';

const STONE = '#b3aea4', BELT = '#bdb8ad', BLOCK = '#aaa59b', BRICK = '#96553f', SAND = '#8d6650', SLATE = '#63656a', LEAD = '#7d8386', FRAME = '#38322c', GLASS = '#46545e';
const IRON = '#23262a', GOLD = '#d3a945', TERRA = '#7c4a38', GREEN = '#24463a';
const DEEP = .42;
const THEMES = [...CASES, ...SHELVES, ...CAFE];

const SOUTH = {
  name: 'South Market', words: 'SOUTH MARKET', a: [254.9, -16.2], b: [97.9, 3.6],
  ring: [[100, 23], [93, 24], [90.8, 7.4], [98, 3.6], [254.9, -16.2], [257.4, 3.3]],
  depth: () => 19.66, ridge: 9.9, top: 22.1, rise: .745, back: 'granite', backBays: 4, five: 11, count: 22,
  glasshouse: { end: 1, s0: 2.9, s1: 19.2, out: 7.4, low: 4.05, high: 8.7, cloth: 0 },
  units: {
    1: { flag: ["IT'SUGAR", '#c2196f', '#ffffff'], frame: '#6e2a1e', panel: '#6e2a1e' },
    3: { board: ['SAMSONITE', '#1c1d1f', '#f2f0ea'] },
    5: { iron: '#3f5f58', sign: ['URBAN OUTFITTERS', '#e07a2c'], banner: ['URBAN OUTFITTERS', '#141414', '#f4f2ec'] },
    6: { board: ['THE BLACK DOG', '#1d4034', '#efe9d6'], frame: '#1d4034' },
    7: { awning: ['THE BLACK DOG', '#1d4a3a', '#efe9d6'], frame: '#1d4034' },
    8: { door: '4' },
    11: { door: '2', passage: 1 },
    13: { board: ['MARAK SHOES', '#26282b', '#f0ece0'] },
    14: { board: ['WICKED DOG', '#27466b', '#f4f1e6'] },
    15: { door: '1' },
    16: { board: ['NEIGHBORHOODS', '#5b2630', '#f1e7d4'] },
    17: { flag: ['SLOOMOO', '#b3176c', '#ffe25a'] },
    19: { awning: ['COACH', '#17181a', '#f4f2ec'], frame: '#1a1a1b' },
    20: { awning: ['COACH', '#17181a', '#f4f2ec'], banner: ['COACH', '#101112', '#f4f2ec'], frame: '#1a1a1b' },
    21: { awning: ['SUGAR FACTORY', '#b8202c', '#ffffff'], frame: '#2a3036', panel: '#2e3840' },
  },
};
const NORTH = {
  name: 'North Market', words: 'NORTH MARKET', a: [92, -61.3], b: [247, -80.9],
  ring: [[92, -61.3], [81.4, -62.6], [79.8, -75.6], [90, -79.1], [195.9, -92.1], [244.8, -96.6], [247, -80.9]],
  depth: s => s < 106.9 ? 17.9 - .4 * s / 106.9 : 17.5 - 1.64 * (s - 106.9) / 49.1, ridge: 9.1, top: 19.6, rise: .6, back: 'brick', backBays: 3, five: 10, count: 23,
  glasshouse: { end: 0, s0: 2.3, s1: 15.4, out: 6.4, low: 3.75, high: 6.9, cloth: 4 },
  units: {
    0: { awning: ['MARGARITAVILLE', '#1d5f9e', '#ffffff'], frame: '#24557c' },
    2: { board: ['PEPPER PALACE', '#8c2320', '#f6ead0'] },
    4: { door: '6' },
    6: { iron: '#1c1d1f', plain: 1 },
    7: { awning: ['', '#a22228', '#ffffff'], frame: '#1c1d1f' },
    8: { board: ['SUNGLASS HUT', '#1b1c1e', '#f4f2ec'] },
    9: { board: ['BUILD-A-BEAR', '#1f55a5', '#ffdf4d'] },
    10: { passage: 1 },
    12: { flag: ['BEST OF BOSTON', '#b01f2a', '#ffffff'], awning: ['BEST OF BOSTON', '#b01f2a', '#ffffff'] },
    14: { door: '7' },
    15: { board: ['CHRISTMAS IN BOSTON', '#1e4a2f', '#f1dfa8'] },
    16: { awning: ["LUCY'S", '#b3232c', '#ffffff'], frame: '#1b1b1c' },
    17: { board: ['RUSTIC MARLIN', '#245a4e', '#f2eee0'] },
    18: { iron: '#25272a', sign: ['NEWBURY COMICS', '#f2f0ea'], banner: ['NEWBURY COMICS', '#121213', '#f6f5f0'] },
    20: { door: '8' },
    21: { awning: ["BEN & JERRY'S", '#2a7fb8', '#ffffff'], frame: '#2b2a28' },
  },
};

const tall = (text, paper, ink) => (c, W, H) => {
  rect(c, 0, 0, W, H, paper);
  c.save();
  c.translate(W / 2, H / 2);
  c.rotate(Math.PI / 2);
  paint(c, 'fjalla', text, 0, 0, W * (text.length > 9 ? .3 : .52), H * .86, ink);
  c.restore();
};
const pennant = (text, paper, ink) => (c, W, H) => {
  rect(c, 0, 0, W, H, paper);
  const words = text.split(' ');
  words.forEach((w, i) => paint(c, 'fira', w, W / 2, H * (.42 + (i - (words.length - 1) / 2) * .16), H * .1, W * .84, ink));
};
const plaque = (name, n) => (c, W, H) => {
  rect(c, 0, 0, W, H, '#c9c8bd');
  rim(c, W, H, '#3f4a50', W * .05, W * .05);
  name.split(' ').concat('BUILDING').forEach((w, i) => paint(c, 'fira', w, W / 2, H * (.13 + i * .1), H * .055, W * .76, '#3a4348'));
  paint(c, 'fjalla', n, W / 2, H * .6, H * .28, W * .6, '#b08a3a');
  paint(c, 'fira', 'SHOPS & OFFICES', W / 2, H * .88, H * .045, W * .76, '#3a4348');
};

function layout(B) {
  const f = front(B.a, B.b), weight = i => i === B.five ? 1.25 : [0, 2, B.count - 1, B.count - 3].includes(i) ? 1.05 : 1;
  const total = Array.from({ length: B.count }, (_, i) => weight(i)).reduce((p, q) => p + q, 0);
  let s = 0;
  const units = Array.from({ length: B.count }, (_, i) => {
    const w = f.L * weight(i) / total, u = { i, s0: s, s1: s + w, n: i === B.five ? 5 : 4, ...(B.units[i] || {}) };
    s += w;
    return u;
  });
  return { f, units };
}

function block(B) {
  return k => {
    const near = k.lod === 0 && !k.mobile, close = k.lod === 0, mid = k.lod < 2, { f, units } = layout(B);
    const eave = B.top - B.rise * B.ridge, rear = s => B.depth(s), rearEave = s => B.top - B.rise * (rear(s) - B.ridge);
    const q = eave / 14.72, Y = y => y * q, up = [0, 1, 0], n3 = [f.n[0], 0, f.n[1]], u3 = [f.u[0], 0, f.u[1]], neg = v => v.map(c => -c);
    const P = (s, d, y) => xyz(f, s, d, y), roofY = (s, d) => d <= B.ridge ? eave + B.rise * d : B.top - B.rise * (d - B.ridge);
    const LEVEL = { shop: 3.38, belt: 3.98, arch: 4.42, spring: 6.4, floor3: 8.02, head3: 10.12, floor4: 10.98, head4: 13.02 };
    for (const key of Object.keys(LEVEL)) LEVEL[key] = Y(LEVEL[key]);

    if (!mid) {
      k.wall(B.a, B.b, 0, LEVEL.belt, { wall: STONE, finish: SURF.ASHLAR, glass: '#28333a', bay: 1.77, floor: LEVEL.belt, win: [.76, .8], recess: .35 });
      k.wall(B.a, B.b, LEVEL.belt, eave, { wall: STONE, finish: SURF.ASHLAR, glass: GLASS, bay: 1.77, floor: (eave - LEVEL.belt) / 3, win: [.76, .68], recess: .35 });
    }
    const S = mid ? new Shop(k, [B.a, B.b], DEEP) : null, D = S ? S.D : 0, F = S ? S.f : f;
    if (S) {
      S.near = close;
      S.mid = near;
      S.signs.near = near;
      const face = (pts, d, col, fin) => k.poly(pts.map(([s, y]) => xyz(F, s, d, y)), col, fin, n3);
      const band = (y0, y1, out, col = BELT) => S.box(0, F.L, -.02, out, y0, y1, col, { finish: SURF.ASHLAR });
      for (const [s, v] of [[0, neg(u3)], [F.L, u3]]) k.poly([xyz(F, s, .02, 0), xyz(F, s, -D - .05, 0), xyz(F, s, -D - .05, eave), xyz(F, s, .02, eave)], STONE, SURF.ASHLAR, v);
      const seg = near ? 10 : close ? 6 : 4;
      for (const u of units) {
        const w = (u.s1 - u.s0) / u.n, open = Math.min(1.36, w * .765), mids = Array.from({ length: u.n }, (_, i) => u.s0 + (i + .5) * w), holes = [];
        const bays = mids.map((m, i) => ({ m, a: m - open / 2, b: m + open / 2, i }));
        const iron = u.iron, base = close ? .42 : 0, doorAt = u.door ? -1 : u.passage ? u.n - 2 : (u.i * 3 + 1) % u.n;
        const pass = b => u.passage && b.i === 2;
        if (!iron) for (const b of bays) holes.push([b.a, b.b, b.i === doorAt || u.door || pass(b) ? 0 : base, LEVEL.shop]);
        else holes.push([u.s0 + .42, u.s1 - .42, 0, LEVEL.floor3 - Y(.55)]);
        const upper = bays.flatMap(b => [[b.a, b.b, LEVEL.floor3, LEVEL.head3], [b.a, b.b, LEVEL.floor4, LEVEL.head4]]);
        S.skin(0, 0, LEVEL.belt, holes.map(h => iron ? [h[0], h[1], 0, LEVEL.belt] : h), STONE, { finish: SURF.ASHLAR, s0: u.s0, s1: u.s1, ends: false });
        S.skin(0, LEVEL.floor3 - Y(.3), eave, upper, STONE, { finish: SURF.ASHLAR, s0: u.s0, s1: u.s1, ends: false });
        const glassD = -D + .02, wallA = F.at(u.s0, glassD), wallB = F.at(u.s1, glassD), pane = { wall: FRAME, glass: GLASS, refl: .42, bay: w, recess: .03, win: [(open - .16) / w, .9], bars: [0, 0], seed: u.i % 13 };
        const top2 = LEVEL.floor3 - Y(.3);
        k.wall(wallA, wallB, LEVEL.floor3 - .05, LEVEL.head3 + .05, { ...pane, floor: LEVEL.head3 - LEVEL.floor3 }, 0, u.i + 3);
        k.wall(wallA, wallB, LEVEL.floor4 - .05, LEVEL.head4 + .05, { ...pane, floor: LEVEL.head4 - LEVEL.floor4, seed: u.i % 7 + 3 }, 0, u.i + 9);
        if (!iron) {
          const r = open / 2;
          k.wall(wallA, wallB, LEVEL.arch - .05, LEVEL.spring + r + .05, { ...pane, floor: LEVEL.spring + r - LEVEL.arch, win: [(open - .16) / w, .95], seed: u.i % 11 + 1 }, 0, u.i + 5);
          for (const b of bays) {
            const l = b.i ? (bays[b.i - 1].b + b.a) / 2 : u.s0, e = b.i < u.n - 1 ? (b.b + bays[b.i + 1].a) / 2 : u.s1;
            face([[l, LEVEL.belt], [b.a, LEVEL.belt], [b.a, top2], [l, top2]], 0, BLOCK, SURF.ASHLAR);
            face([[b.b, LEVEL.belt], [e, LEVEL.belt], [e, top2], [b.b, top2]], 0, BLOCK, SURF.ASHLAR);
            face([[b.a, LEVEL.belt], [b.b, LEVEL.belt], [b.b, LEVEL.arch], [b.a, LEVEL.arch]], 0, BLOCK, SURF.ASHLAR);
            const arcs = Array.from({ length: seg + 1 }, (_, i) => { const t = Math.PI - i / seg * Math.PI; return [b.m + Math.cos(t) * r, LEVEL.spring + Math.sin(t) * r]; });
            for (let i = 0; i < seg; i++) {
              const [p, z] = [arcs[i], arcs[i + 1]], t = Math.PI - (i + .5) / seg * Math.PI, inward = [-Math.cos(t) * f.u[0], -Math.sin(t), -Math.cos(t) * f.u[1]];
              face([p, z, [z[0], top2], [p[0], top2]], 0, BLOCK, SURF.ASHLAR);
              if (close) k.poly([xyz(F, p[0], 0, p[1]), xyz(F, z[0], 0, z[1]), xyz(F, z[0], -D, z[1]), xyz(F, p[0], -D, p[1])], BLOCK, SURF.ASHLAR, inward);
              if (near) {
                const g = 1 + .17 / r, o = v => [b.m + (v[0] - b.m) * g, LEVEL.spring + (v[1] - LEVEL.spring) * g], h = 1 - .085 / r, c = v => [b.m + (v[0] - b.m) * h, LEVEL.spring + (v[1] - LEVEL.spring) * h];
                face([p, z, o(z), o(p)], .012, BELT, SURF.ASHLAR);
                face([c(p), c(z), z, p], -D + .08, FRAME, 0);
              }
            }
            if (close) {
              for (const [s, v] of [[b.a, u3], [b.b, neg(u3)]]) k.poly([xyz(F, s, 0, LEVEL.arch), xyz(F, s, -D, LEVEL.arch), xyz(F, s, -D, LEVEL.spring), xyz(F, s, 0, LEVEL.spring)], BLOCK, SURF.ASHLAR, v);
              k.poly([xyz(F, b.a, 0, LEVEL.arch), xyz(F, b.b, 0, LEVEL.arch), xyz(F, b.b, -D, LEVEL.arch), xyz(F, b.a, -D, LEVEL.arch)], BELT, SURF.ASHLAR, up);
            }
            if (near) S.box(b.i ? bays[b.i - 1].b : u.s0, b.a, -.01, .035, LEVEL.spring - .16, LEVEL.spring + .02, BELT, { finish: SURF.ASHLAR });
          }
          if (near) S.box(bays[u.n - 1].b, u.s1, -.01, .035, LEVEL.spring - .16, LEVEL.spring + .02, BELT, { finish: SURF.ASHLAR });
          bays.forEach(b => {
            const theme = THEMES[(u.i * 5 + b.i) % THEMES.length], frame = u.frame || FRAME, spot = [b.a, b.b, b.i === doorAt || u.door ? 0 : base, LEVEL.shop];
            if (pass(b)) return passage(b);
            if (b.i === doorAt || u.door && (b.i === 1 || b.i === 2)) S.door(0, spot, { frame, theme, h: 2.35 });
            else if (u.door) S.window(0, spot, { frame, theme, w: .07 });
            else {
              S.window(0, spot, { frame, theme, bar: 2.55, w: .07 });
              if (close && u.panel) S.box(b.a, b.b, -D, -D + .12, base, base + .55, u.panel);
            }
          });
        } else {
          const a = u.s0 + .42, b = u.s1 - .42, n = 4, top = LEVEL.floor3 - Y(.55), split = LEVEL.shop + .1, wide = (b - a) / n;
          S.skin(0, LEVEL.belt, top2, [[a, b, LEVEL.belt, top]], BLOCK, { finish: SURF.ASHLAR, s0: u.s0, s1: u.s1, ends: false });
          for (let i = 0; i < n; i++) {
            const lo = [a + i * wide, a + (i + 1) * wide, 0, split], hi = [a + i * wide, a + (i + 1) * wide, split + .5, top], theme = THEMES[(u.i + i * 2) % THEMES.length];
            if (i === 1) S.door(0, lo, { frame: iron, theme, h: 2.45 }); else S.window(0, [lo[0], lo[1], .3, split], { frame: iron, theme, w: .08 });
            S.window(0, hi, { frame: iron, theme: THEMES[(u.i + i + 5) % THEMES.length], w: .08 });
          }
          S.box(a, b, -D + .02, -.04, split, split + .5, iron, { metal: true });
          S.box(a, b, -D + .02, .04, top - .28, top, iron, { metal: true });
          for (let i = 0; i <= n; i++) S.box(a + i * wide - .07, a + i * wide + .07, -D + .02, .03, 0, top, iron, { metal: true });
          S.box(a, b, -D, -D + .1, 0, .3, iron);
          if (u.sign) S.signs.words(facing(F, (a + b) / 2, split + .25, .0), 'fira', u.sign[0], { h: .3, w: (b - a) * .86, depth: .06, col: u.sign[1], lit: .9 });
        }
        dress(u, bays);
        if (close) {
          S.box(u.s0 - .15, u.s0 + .15, -.05, .4, eave - .62, eave - .06, TERRA, { finish: SURF.BRICK });
          S.box(u.s0 - .05 + .02, u.s0 + .07, .06, .18, .1, eave - .6, LEAD);
        }
      }
      band(LEVEL.shop + .02, LEVEL.shop + .5, .05);
      band(LEVEL.belt - .02, LEVEL.belt + .24, .11);
      band(LEVEL.floor3 - Y(.3), LEVEL.floor3 - .02, .09);
      band(LEVEL.floor4 - Y(.52), LEVEL.floor4 - Y(.28), .035);
      band(LEVEL.floor4 - Y(.24), LEVEL.floor4 - .02, .09);
      band(LEVEL.head4 + .1, LEVEL.head4 + .6, .04);
      band(eave - .55, eave - .3, .16);
      band(eave - .3, eave - .08, .3);
      S.box(0, F.L, .28, .44, eave - .16, eave + .02, LEAD);
    }

    function passage(b) {
      const dp = 5, y = LEVEL.shop, A = (s, d, h) => xyz(F, s, d, h);
      k.poly([A(b.a, -.4, 0), A(b.a, -dp, 0), A(b.a, -dp, y), A(b.a, -.4, y)], BRICK, SURF.BRICK, u3);
      k.poly([A(b.b, -.4, 0), A(b.b, -dp, 0), A(b.b, -dp, y), A(b.b, -.4, y)], BRICK, SURF.BRICK, neg(u3));
      k.poly([A(b.a, -dp, 0), A(b.b, -dp, 0), A(b.b, -dp, y), A(b.a, -dp, y)], '#3a241d', SURF.BRICK, n3);
      k.poly([A(b.a, -.4, y), A(b.b, -.4, y), A(b.b, -dp, y), A(b.a, -dp, y)], '#8d8980', 0, [0, -1, 0]);
      if (near) {
        const c = b.m, r = (b.b - b.a) * .4, pts = [[c - r, 0], [c + r, 0], ...Array.from({ length: 9 }, (_, i) => [c + Math.cos(i / 8 * Math.PI) * r, 2.1 + Math.sin(i / 8 * Math.PI) * r])];
        S.signs.shape(facing(F, 0, 0, -dp + .02), pts, '#b9b3a4', .5);
        S.signs.bulb(...A(c, -2.4, y - .16), .1);
      }
    }

    function dress(u, bays) {
      const c = (u.s0 + u.s1) / 2, w = u.s1 - u.s0, G = S.signs;
      if (u.awning) {
        const [text, col, ink] = u.awning, n = 4, step = (w - .5) / n;
        if (mid) for (let i = 0; i < (close ? n : 1); i++) {
          const a = u.s0 + .25 + (close ? i * step + .03 : 0), b = close ? a + step - .06 : u.s1 - .25;
          const [v] = S.awning(0, 0, LEVEL.shop - .62, LEVEL.shop + .62, 1.15, { col, s0: a, s1: b, v: .24 });
          if (text && close && (i === 1 || i === 2 || text.length > 9)) G.board(facing(v, v.L / 2, LEVEL.shop - .5, .012), v.L * .94, .2, (x, W, H) => { rect(x, 0, 0, W, H, col); paint(x, 'fira', text, W / 2, H / 2, H * .62, W * .92, ink); }, { lit: .25 });
        }
      }
      if (u.board) {
        const [text, col, ink] = u.board;
        S.box(u.s0 + .3, u.s1 - .3, .05, .14, LEVEL.shop + .03, LEVEL.shop + .5, col);
        if (close) G.words(facing(F, c, LEVEL.shop + .265, .14), 'fira', text, { h: .24, w: w * .8, depth: .03, col: ink, lit: .7 });
      }
      if (u.door) {
        const text = B.words + ' BUILDING', a = bays[1].a - .3, b = bays[2].b + .3;
        S.box(a - 1.1, b + 1.1, .05, .2, LEVEL.shop + .02, LEVEL.shop + .52, '#5f7683');
        if (close) G.words(facing(F, (a + b) / 2, LEVEL.shop + .27, .2), 'fira', text, { h: .27, w: b - a + 1.6, depth: .04, col: GOLD, lit: .55 });
        if (close) blade(u.s0 + .03, .25, 1.25, LEVEL.belt + .5, LEVEL.belt + 2.2, plaque(B.words, u.door), '#3f4a50');
        for (const s of [a - .2, b + .2]) if (near) S.globe(F, s, 2.7, .11, { d: .03 });
      }
      if (u.banner && close) for (let i = 0; i < 3; i++) blade(bays[i].b + .2, .3, 1.2, LEVEL.floor3 - 1.2 + (B === SOUTH ? 1 : 0), LEVEL.floor3 + 2.1 + (B === SOUTH ? 1 : 0), tall(...u.banner), u.banner[1]);
      if (u.flag && close) for (let i = 0; i < 3; i++) {
        const s = bays[i].b + .2, y = LEVEL.floor3 - .4, foot = xyz(F, s, 0, y), tip = xyz(F, s, 1.7, y + 1.5), [text, col, ink] = u.flag;
        beam(k, foot, tip, .05, '#a9a59b', { metal: true });
        for (const dir of [1, -1]) G.board(along(F, s + dir * .02, y - .05, .88, dir), 1.2, 1.75, pennant(text, col, ink), { lit: .1 });
      }
    }
    function blade(s, d0, d1, y0, y1, draw, col) {
      S.box(s - .02, s + .02, d0, d1, y0, y1, col);
      for (const y of [y0 - .05, y1 + .05]) S.box(s - .03, s + .03, 0, d1 + .05, y - .03, y + .03, IRON, { metal: true });
      for (const dir of [1, -1]) S.signs.board(along(F, s + dir * .026, (y0 + y1) / 2, (d0 + d1) / 2, dir), d1 - d0 - .02, y1 - y0 - .02, draw, { lit: .15 });
    }

    const slope = [f.n[0] * B.rise, 1, f.n[1] * B.rise], fall = [-f.n[0] * B.rise, 1, -f.n[1] * B.rise], knots = B === SOUTH ? [0, f.L] : [0, 106.9, f.L];
    k.poly([P(0, .32, eave - .1), P(f.L, .32, eave - .1), P(f.L, -B.ridge, B.top), P(0, -B.ridge, B.top)], SLATE, SURF.SLATE, slope);
    for (let i = 0; i < knots.length - 1; i++) {
      const [a, b] = [knots[i], knots[i + 1]];
      k.poly([P(a, -B.ridge, B.top), P(b, -B.ridge, B.top), P(b, -rear(b) - .25, rearEave(b) - .15), P(a, -rear(a) - .25, rearEave(a) - .15)], SLATE, SURF.SLATE, fall);
    }

    const parapet = (s, w = .34, lift = .32) => {
      const R = rear(Math.min(f.L, Math.max(0, s))), line = [[.3, eave - .05], [-B.ridge, B.top], [-R - .2, rearEave(s) - .1]];
      for (let i = 0; i < 2; i++) {
        const [[d0, y0], [d1, y1]] = [line[i], line[i + 1]], m = i ? fall : slope;
        k.poly([P(s - w / 2, d0, y0 + lift), P(s + w / 2, d0, y0 + lift), P(s + w / 2, d1, y1 + lift), P(s - w / 2, d1, y1 + lift)], SAND, SURF.NONE, m);
        for (const e of [-1, 1]) k.poly([P(s + e * w / 2, d0, y0 - .1), P(s + e * w / 2, d1, y1 - .1), P(s + e * w / 2, d1, y1 + lift), P(s + e * w / 2, d0, y0 + lift)], BRICK, SURF.BRICK, e > 0 ? u3 : neg(u3));
      }
      for (const [e, m] of [[0, n3], [2, neg(n3)]]) k.poly([P(s - w / 2, line[e][0], line[e][1] - .2), P(s + w / 2, line[e][0], line[e][1] - .2), P(s + w / 2, line[e][0], line[e][1] + lift), P(s - w / 2, line[e][0], line[e][1] + lift)], BRICK, SURF.BRICK, m);
    };
    const chimney = s => {
      const c = f.at(s, -B.ridge);
      k.box(c[0], c[1], .62, 1.7, B.top - .5, B.top + 1.55, BRICK, { rot: f.rot, finish: SURF.BRICK });
      if (mid) k.box(c[0], c[1], .78, 1.86, B.top + 1.55, B.top + 1.72, SAND, { rot: f.rot });
    };
    const dormer = (s, side) => {
      const d0 = side > 0 ? -1.75 : -(rear(s) - 1.75), y0 = roofY(s, -d0), w = .78, h = 1.35, back = d0 - side * h / B.rise, dir = side > 0 ? n3 : neg(n3);
      const top = y0 + h, A = (ds, d, y) => P(s + ds, d, y);
      k.poly([A(-w, d0, y0 - .1), A(w, d0, y0 - .1), A(w, d0, top), A(-w, d0, top)], '#55585c', SURF.SLATE, dir);
      const quad = (x, y1, y2, off, col, metal) => k.poly([A(-x, d0 + side * off, y1), A(x, d0 + side * off, y1), A(x, d0 + side * off, y2), A(-x, d0 + side * off, y2)], col, 0, dir, metal);
      quad(.62, y0 + .12, top - .12, .02, FRAME);
      quad(.5, y0 + .24, top - .22, .03, '#5a6e7c', true);
      for (const e of [-1, 1]) k.poly([A(e * w, d0, y0 - .1), A(e * w, d0, top), A(e * w, back, top)], '#5b5e63', SURF.SLATE, e > 0 ? u3 : neg(u3));
      const o = w + .12, e0 = d0 + side * .14, apex = d0 - side * .75, peak = top + .5, far = d0 - side * (h + .5) / B.rise;
      k.poly([A(-o, e0, top), A(o, e0, top), A(0, apex, peak)], SLATE, SURF.SLATE, [dir[0], 1, dir[2]]);
      for (const e of [-1, 1]) k.poly([A(e * o, e0, top), A(0, apex, peak), A(0, far, peak), A(e * o, back, top)], SLATE, SURF.SLATE, [u3[0] * e, 1.5, u3[2] * e]);
    };
    const lights = s => {
      for (const [d, m] of [[-B.ridge + 1.6, slope], [-B.ridge - 1.6, fall]]) for (const [g, col, lift] of [[.12, '#8f9294', .07], [0, '#33434f', .1]]) {
        const a = Math.abs(d) - .55 - g, b = Math.abs(d) + .55 + g;
        k.poly([P(s - .36 - g, -a, roofY(s, a) + lift), P(s + .36 + g, -a, roofY(s, a) + lift), P(s + .36 + g, -b, roofY(s, b) + lift), P(s - .36 - g, -b, roofY(s, b) + lift)], col, 0, m, !g);
      }
    };
    for (const u of units) {
      const c = (u.s0 + u.s1) / 2;
      if (u.i) { if (mid) parapet(u.s0); chimney(u.s0 + .3); }
      if (mid) for (const side of [1, -1]) dormer(c, side);
      if (close) for (const s of [u.s0 + 1.6, u.s1 - 1.6]) lights(s);
    }

    for (const u of units) {
      const a = P(u.s1, -rear(u.s1), 0), b = P(u.s0, -rear(u.s0), 0), A = [a[0], a[2]], Z = [b[0], b[2]], g = front(A, Z), n = B === NORTH ? u.i === B.five ? 4 : 3 : u.n, w = g.L / n, ground = Y(3.95), e0 = Math.min(rearEave(u.s0), rearEave(u.s1)), floor = (e0 - .35 - ground) / 3;
      const brick = { wall: BRICK, finish: SURF.BRICK, glass: '#3b4750', refl: .35, bay: w, floor, win: [1.12 / w, .56], recess: .16, bars: [0, 0], seed: u.i % 13 };
      k.wall(A, Z, ground, ground + floor * 3, brick, 0, u.i + 1);
      k.poly([a, b, b, a].map((p, i) => [p[0], i < 2 ? ground + floor * 3 : i === 2 ? rearEave(u.s0) : rearEave(u.s1), p[2]]), BRICK, SURF.BRICK, neg(n3));
      const slab = (s0, s1, d0, d1, y0, y1, col, fin = 0) => { const c = g.at((s0 + s1) / 2, (d0 + d1) / 2); k.box(c[0], c[1], s1 - s0, d1 - d0, y0, y1, col, { rot: g.rot, finish: fin }); };
      if (mid) slab(0, g.L, -.05, .14, e0 - .32, e0 - .1, '#874a37', SURF.BRICK);
      if (B === NORTH) {
        k.wall(A, Z, 0, ground, { ...brick, floor: ground, win: [1.35 / w, .62], glass: '#28333a' }, 0, u.i + 7);
        if (close) for (let i = 0; i < n; i++) slab((i + .5) * w - .85, (i + .5) * w + .85, 0, .06, ground * .82, ground * .82 + .32, SAND);
      } else {
        k.poly([[...g.at(0), 0], [...g.at(g.L), 0], [...g.at(g.L), 1], [...g.at(0), 1]].map(([x, z, t]) => [x, t * ground, z]), '#4a4540', 0, neg(n3));
        for (let i = 0; i < n; i++) {
          const kind = (u.i * 7 + i * (u.i % 3)) % 5, s0 = i * w + .28, s1 = (i + 1) * w - .28, p = g.at(s0, .03), r = g.at(s1, .03);
          if (kind < 2) k.wall(p, r, .35, 3.25, { wall: FRAME, glass: '#2b363d', refl: .3, bay: s1 - s0, floor: 2.9, win: [.88, .92], recess: .04 });
          else k.poly([[p[0], 0, p[1]], [r[0], 0, r[1]], [r[0], 3.3, r[1]], [p[0], 3.3, p[1]]], kind === 4 ? BRICK : GREEN, kind === 4 ? SURF.BRICK : SURF.PAINT, neg(n3));
          if (mid) slab(i * w - (i ? .28 : .3), i * w + .28, 0, .2, 0, 3.32, STONE, SURF.ASHLAR);
        }
        if (mid) slab(0, g.L, 0, .24, 3.3, ground, BELT, SURF.ASHLAR);
      }
      if (near) {
        for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) {
          const y = ground + floor * (r + .5), m = (i + .5) * w, h = floor * .28;
          slab(m - .66, m + .66, 0, .1, y - h - .16, y - h, SAND);
          slab(m - .72, m + .72, 0, .05, y + h, y + h + .24, SAND);
        }
      }
      if (close) for (let r = 1; r < 3; r++) for (const s of [.32, g.L - .32]) slab(s - .11, s + .11, 0, .05, ground + floor * r - .11, ground + floor * r + .11, '#2b2624');
      if (close) slab(-.07, .07, .06, .24, .1, e0 - .1, LEAD);
    }

    [0, 1].forEach(end => {
      const s = end ? f.L : 0, out = end ? 1 : -1, R = rear(s), c0 = P(s, 0, 0), c1 = P(s, -R, 0), g = end ? front([c0[0], c0[2]], [c1[0], c1[2]]) : front([c1[0], c1[2]], [c0[0], c0[2]]);
      const T = d => end ? d : R - d, Q = (d, y, o = 0) => xyz(g, T(d), o, y), m = [g.n[0], 0, g.n[1]], ground = Y(3.95), re = rearEave(s);
      k.poly([Q(0, ground), Q(R, ground), Q(R, re), Q(B.ridge, B.top), Q(0, eave)], BRICK, SURF.BRICK, m);
      parapet(s - out * .17, .34, .3);
      chimney(s - out * .32);
      const slab = (a, b, o, y0, y1, col, fin = 0) => { const c = g.at((T(a) + T(b)) / 2, o / 2); k.box(c[0], c[1], Math.abs(b - a), o, y0, y1, col, { rot: g.rot, finish: fin }); };
      const house = B.glasshouse, hasHouse = house.end === end, covered = d => hasHouse && T(d) > house.s0 && T(d) < house.s1;
      const win = (d, y, w, h) => {
        const lo = Math.min(T(d - w / 2), T(d + w / 2)), a = g.at(lo, .02), b = g.at(lo + w, .02);
        k.wall(a, b, y, y + h, { wall: FRAME, glass: GLASS, refl: .4, bay: w, floor: h, win: [.86, .9], recess: .14, bars: [0, 0], seed: Math.round(d + y) % 13 });
        if (mid) { slab(d - w / 2 - .12, d + w / 2 + .12, .12, y - .18, y, SAND); slab(d - w / 2 - .16, d + w / 2 + .16, .06, y + h, y + h + .26, SAND); }
      };
      const cols = [.105, .285, .4, .6, .715, .895].map(t => t * R);
      [4.75, 7.95, 11.05].forEach(y => cols.forEach(d => { if (!(hasHouse && covered(d) && Y(y) < house.high - 1.2)) win(d, Y(y), 1.15, Y(1.85)); }));
      for (const t of [.285, .4, .6, .715]) { const y = Y(15.1) + (B === SOUTH ? .9 : .35); if (roofY(s, t * R) > y + 1.9) win(t * R, y, 1.05, 1.5); }
      if (mid) {
        const y = B.top - 3.75, r = 1.0;
        for (const e of [-1, 1]) {
          const pts = [[0, 0], ...Array.from({ length: 6 }, (_, i) => { const t = i / 5 * Math.PI / 2; return [Math.cos(t) * r, Math.sin(t) * r]; })].map(([a, b]) => Q(B.ridge + e * (.55 + a), y + b, .03));
          k.poly(pts, '#44535d', 0, m, true);
        }
        for (let i = 0; i < 24; i++) {
          const y0 = Y(3.95) + i * .44, w = i % 2 ? .75 : .45;
          if (y0 + .42 < eave) slab(0, w, .05, y0, y0 + .42, STONE, SURF.ASHLAR);
        }
      }
      if (close) for (const y of [7.45, 10.55]) for (const t of [.03, .19, .345, .5, .655, .81, .97]) slab(t * R - .1, t * R + .1, .05, Y(y) - .1, Y(y) + .1, '#2b2624');
      if (S) {
        const y = Y(14.05) + (B === SOUTH ? .35 : 0), wide = R * .66;
        S.signs.words(facing(g, g.L / 2, y, .03), 'market', B.words, { h: .92, w: wide, depth: .12, track: .06, col: GOLD, side: '#8d6a25', lit: .5 });
      }
      const posts = [0, .1, .2, .3, .4, .6, .7, .8, .9, 1].map(t => t * R);
      k.poly([Q(0, 0), Q(R, 0), Q(R, ground), Q(0, ground)], STONE, SURF.ASHLAR, m);
      for (let i = 0; i < posts.length - 1; i++) {
        if (i === 4 || covered((posts[i] + posts[i + 1]) / 2)) continue;
        const lo = Math.min(T(posts[i] + .3), T(posts[i + 1] - .3)), a = g.at(lo, .02), w = posts[i + 1] - posts[i] - .6, b = g.at(lo + w, .02);
        k.wall(a, b, i % 3 ? .15 : .9, 3.3, { wall: B === SOUTH ? '#5b2c20' : FRAME, glass: '#2c373e', refl: .3, bay: w, floor: 3.1, win: [.84, .9], recess: .2 });
      }
      if (mid) { slab(-.02, R, .1, Y(3.42), ground, BELT, SURF.ASHLAR); if (!hasHouse) posts.forEach(d => slab(Math.max(0, d - .28), Math.min(R, d + .28), .08, 0, Y(3.42), STONE, SURF.ASHLAR)); }
      if (hasHouse) greenhouse(g, house);
    });

    function greenhouse(g, h) {
      const G = new Glasshouse(k, 1.1), A = (s, d, y) => xyz(g, s, d, y), m = [g.n[0], 0, g.n[1]], along3 = [g.u[0], 0, g.u[1]], bays = Math.round((h.s1 - h.s0) / 1.45), step = (h.s1 - h.s0) / bays;
      const bar = (a, b, w = .1) => beam(k, a, b, w, IRON, { metal: true });
      G.pane([A(h.s0, h.out, .3), A(h.s1, h.out, .3), A(h.s1, h.out, h.low), A(h.s0, h.out, h.low)], 'clear');
      G.pane([A(h.s0, h.out, h.low), A(h.s1, h.out, h.low), A(h.s1, 0, h.high), A(h.s0, 0, h.high)], 'roof');
      for (const s of [h.s0, h.s1]) G.pane([A(s, 0, .3), A(s, h.out, .3), A(s, h.out, h.low), A(s, 0, h.high)], 'clear');
      const box = (s0, s1, d0, d1, y0, y1, col = IRON) => { const c = g.at((s0 + s1) / 2, (d0 + d1) / 2); k.box(c[0], c[1], s1 - s0, d1 - d0, y0, y1, col, { rot: g.rot, metal: true, bottom: true }); };
      box(h.s0 - .1, h.s1 + .1, h.out - .1, h.out + .08, 0, .34);
      box(h.s0 - .1, h.s1 + .1, h.out - .1, h.out + .1, 2.55, 2.8);
      box(h.s0 - .15, h.s1 + .15, h.out - .12, h.out + .16, h.low - .1, h.low + .16);
      for (const s of [h.s0, h.s1]) {
        box(s - .08, s + .08, 0, h.out, 0, .34);
        if (mid) box(s - .06, s + .06, 0, h.out, 2.55, 2.75);
        bar(A(s, h.out, h.low + .05), A(s, 0, h.high + .05), .26);
      }
      if (mid) for (let i = 0; i <= bays; i++) {
        const s = h.s0 + i * step;
        bar(A(s, h.out, 0), A(s, h.out, h.low), .11);
        bar(A(s, h.out, h.low + .06), A(s, 0, h.high + .06), .09);
        if (near && i < bays) bar(A(s + step / 2, h.out, .3), A(s + step / 2, h.out, 2.6), .05);
      }
      if (close) {
        for (let d = 1.6; d < h.out; d += 1.6) bar(A(h.s0, d, h.high + (h.low - h.high) * d / h.out + .06), A(h.s1, d, h.high + (h.low - h.high) * d / h.out + .06), .05);
        for (const s of [h.s0, h.s1]) for (let d = 1.7; d < h.out; d += 1.7) bar(A(s, d, .3), A(s, d, h.high + (h.low - h.high) * d / h.out), .07);
      }
      const wood = rgb(k.T, '#7a5236'), dark = rgb(k.T, '#2c2622'), warm = rgb(k.T, '#d9a45e'), rot = g.rot;
      G.room([A(h.s0, h.out - .1, .06), A(h.s1, h.out - .1, .06), A(h.s1, .1, .06), A(h.s0, .1, .06)], rgb(k.T, '#6d5a49'));
      if (close) for (let i = 0; i < Math.floor((h.s1 - h.s0) / 2.3); i++) for (const d of h.out > 7 ? [1.7, 3.9, 6] : [1.7, 4.5]) {
        const c = g.at(h.s0 + 1.4 + i * 2.3, d);
        G.crate(c[0], c[1], 1.1, .8, .72, .78, wood, { rot });
        G.crate(c[0], c[1], .12, .12, .06, .72, dark, { rot });
        if (near) for (const e of [-1, 1]) { const q2 = g.at(h.s0 + 1.4 + i * 2.3 + e * .85, d); G.crate(q2[0], q2[1], .42, .44, .06, .5, dark, { rot }); G.crate(...g.at(h.s0 + 1.4 + i * 2.3 + e * 1.05, d), .05, .44, .5, .95, dark, { rot }); }
      }
      if (near) { const c = g.at((h.s0 + h.s1) / 2, .7); G.crate(c[0], c[1], 7, .7, .06, 1.1, wood, { rot, top: warm }); }
      if (near) k.bulbs(Array.from({ length: 24 }, (_, i) => { const p = g.at(h.s0 + .8 + (i % 8) * (h.s1 - h.s0 - 1.6) / 7, 1.3 + Math.floor(i / 8) * 2.1); return [p[0], 3.2 + (i % 3) * .2, p[1], '#ffce85']; }), .07, 1.7);
      if (h.cloth) {
        const d1 = h.out + h.cloth, n = 4, w = (h.s1 - h.s0) / n;
        for (let i = 0; i < n; i++) {
          const a = h.s0 + i * w + .05, b = a + w - .1, col = '#1f4f94';
          for (const flip of [1, -1]) k.poly([A(a, h.out + .15, h.low - .15), A(b, h.out + .15, h.low - .15), A(b, d1, 2.85), A(a, d1, 2.85)], flip > 0 ? col : '#193f78', 0, [m[0] * flip, 3 * flip, m[2] * flip]);
          for (const flip of [1, -1]) k.poly([A(a, d1, 2.5), A(b, d1, 2.5), A(b, d1, 2.86), A(a, d1, 2.86)], col, 0, m.map(v => v * flip));
          if (close) for (const s of [a + .1, b - .1]) bar(A(s, d1 - .1, 0), A(s, d1 - .1, 2.6), .07);
          if (close && i % 3 === 0) S.signs.board(facing(g, (a + b) / 2, 2.68, d1 + .012), w * .8, .27, (c, W, H) => { rect(c, 0, 0, W, H, col); paint(c, 'fira', 'MARGARITAVILLE', W / 2, H / 2, H * .6, W * .92, '#ffffff'); }, { lit: .3 });
        }
        if (close) for (let i = 0; i < 6; i++) {
          const p = g.at(h.s0 + 1.2 + i * 2.1, h.out + 2.1);
          k.cyl(p[0], p[1], .4, .4, .72, .76, '#4d3a2a', { seg: 10 });
          k.cyl(p[0], p[1], .04, .04, 0, .72, IRON, { seg: 5 });
        }
      }
      G.finish();
    }
    if (S) S.done();
  };
}

const heroes = [NORTH, SOUTH].map(B => ({ name: B.name, home: 'civic', outline: [B.ring], height: B.top + 1, error: [.13, .62, 3], build: block(B) }));
export const marketBlocks = heroes;
