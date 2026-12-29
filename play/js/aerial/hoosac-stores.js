import { SURF, tidy, beam } from './kit.js';
import { Frame } from './stonework.js';
import { Masonry } from './masonry.js';
import { xyz } from './shop-parts.js';
import { spec, line, holes, extrude, elevation, grain, steps, mottle } from './punched.js';

const F = new Frame([2.4, 348.2], Math.atan2(-24.2, 39.8) * 180 / Math.PI);
const L = .05, W = 46.5, S = .05, N = 25.2, UL = -.2, UN = 33.8;
const A = F.xz(W, S), Q = F.xz(UN, N), EL = Math.hypot(Q[0] - A[0], Q[1] - A[1]), side = new Frame(A, Math.atan2(Q[1] - A[1], Q[0] - A[0]) * 180 / Math.PI), eastAt = n => W + (UN - W) * (n - S) / (N - S);
const reds = ['#580f14', '#5d1015', '#520d13', '#611315', '#560e13', '#4f0c12'], water = ['#6c3126', '#703428', '#6d3227', '#733729', '#6f3428', '#692f25'], sill = '#8b8d84', plank = '#4c443f', shutter = '#403c39', roofing = '#45413f', copper = '#6f9c8c', galv = '#a9adac';
const STOREY = 3.78, floors = [0, 1, 2, 3, 4, 5], EAVE = 23.05, NORTH = 23.8, TOP = 24.5, PARAPET = [[0, EL * .325, 23.7], [EL * .325, EL * .655, 24.1], [EL * .655, EL, TOP]];

function leaf(M, s, at, tone = plank) {
  return (h, d) => {
    M.block(s, at, h.c - h.w / 2, h.c + h.w / 2, -d - .06, -d, h.y0, h.y1, tone, { finish: SURF.PAINT });
    if (M.k.lod) return;
    M.block(s, at, h.c - .025, h.c + .025, -d, -d + .03, h.y0, h.y1, '#2a2624');
    for (const e of [-1, 1]) {
      const c = h.c + e * h.w / 4, w = h.w / 4 - .08;
      for (const y of [.12, .46, .84]) M.block(s, at, c - w, c + w, -d, -d + .05, h.y0 + (h.y1 - h.y0) * y, h.y0 + (h.y1 - h.y0) * y + .12, '#463b35', { bottom: true });
      if (h.w > 2) for (const j of [-.45, 0, .45]) M.block(s, at, c + j * w * 1.3 - .022, c + j * w * 1.3 + .022, -d, -d + .025, h.y0 + .1, h.y1 - .1, '#4a3f39');
    }
  };
}
const iron = (M, s, at) => (h, d) => {
  M.block(s, at, h.c - h.w / 2, h.c + h.w / 2, -d - .06, -d, h.y0, h.y1, shutter);
  if (!M.k.lod) for (const y of [.25, .72]) M.block(s, at, h.c - h.w / 2, h.c + h.w / 2, -d, -d + .04, h.y0 + (h.y1 - h.y0) * y, h.y0 + (h.y1 - h.y0) * y + .07, '#322f2d', { bottom: true });
};

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), easy = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function weathered(k, seed) {
  const [deep, mid, warm, soot] = ['#40080f', '#590d13', '#751817', '#300a10'].map(h => new k.T.Color(h).toArray()), a = grain(seed), b = grain(seed + 3), c = grain(seed + 7);
  return (x, y) => {
    const wave = y + 1.2 * a(x / 9, 4.2), broad = a(x / 11, wave / 2.6), fine = b(x / 3.4, wave / .75), blot = c(x / 4.5, y / 5);
    return mix(mix(mix(deep, mid, easy(.1, .75, broad)), warm, .75 * easy(.42, .95, fine * .6 + blot * .4)), soot, .5 * easy(20, 24.5, y + 2 * blot) + .3 * easy(2.4, 0, y));
  };
}

function stores(M, s, at, c0, c1, { doors, slits, tones, cuts = [], low = [], seed }) {
  const k = M.k, marks = [c0, ...cuts, c1];
  for (let j = 0; j < marks.length - 1; j++) {
    const a = marks[j], b = marks[j + 1], mine = c => c > a && c < b;
    for (const f of k.lod === 2 ? [0] : floors) {
      const rowOf = f => [...holes(doors.filter(mine), 2.7, f * STOREY + .55, f * STOREY + (f === 5 ? 3.35 : 3.3), { far: '#4a413c', back: .34, fill: leaf(M, s, at) }), ...holes(slits.filter(mine), .62, f * STOREY + 1.35, f * STOREY + 2.95, { far: shutter, back: .24, fill: iron(M, s, at) }), ...low.filter(h => h.floor === f && mine(h.c))];
      if (k.lod === 2) { elevation(M, s, at, a, b, 0, EAVE, spec(tones[j % 6]), floors.map(rowOf).filter(r => r.length)); continue; }
      const y0 = f * STOREY, y1 = f === 5 ? EAVE : y0 + STOREY, row = rowOf(f);
      elevation(M, s, at, a, b, y0, y1, spec(tones[(f * 2 + j * 3 + seed) % 6]), row.length ? [row] : []);
      for (const h of row) {
        if (h.w > 2 && h.floor === undefined) { M.block(s, at, h.c - 1.5, h.c + 1.5, -.1, .16, y0 + (f ? -.02 : .1), y0 + .6, sill, { finish: SURF.CONCRETE, bottom: true }); if (f === 5) M.block(s, at, h.c - 1.5, h.c + 1.5, -.05, .06, h.y1 - .05, h.y1 + .22, sill, { finish: SURF.CONCRETE, bottom: true }); }
        else if (h.w < 1 && h.floor === undefined) { M.block(s, at, h.c - .42, h.c + .42, -.05, .1, h.y0 - .16, h.y0 + .04, '#5d4c43', { bottom: true }); if (!k.lod) M.block(s, at, h.c - .4, h.c + .4, -.05, .05, h.y1 - .03, h.y1 + .24, '#55291f', { finish: SURF.BRICK, bottom: true }); }
      }
    }
  }
}

function pipe(M, s, at, c, y0, y1, colour = galv) {
  const k = M.k;
  if (k.lod === 2) return;
  M.block(s, at, c - .075, c + .075, .06, .21, y0, y1, colour, { bottom: true });
  if (k.lod) return;
  M.block(s, at, c - .17, c + .17, .03, .3, y1 - .35, y1, colour, { bottom: true });
  for (let y = y0 + 1.5; y < y1 - 1; y += 3.4) M.block(s, at, c - .13, c + .13, 0, .24, y, y + .08, '#7c807e', { bottom: true });
}

const worn = (seed, cover, paint, wide = .034) => (g, w, h) => {
  paint(g, w, h);
  let a = seed; const rnd = () => (a = a * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < cover; i++) { const bw = w * wide, bh = bw * .3, y = Math.floor(rnd() * h / bh), x = (Math.floor(rnd() * w / bw) + y % 2 * .5) * bw; g.fillStyle = `rgba(104,58,52,${.06 + .3 * rnd() * rnd()})`; g.fillRect(x, y * bh, bw * (.6 + 2 * rnd() * rnd()), bh * .85); }
};
const notice = (g, w, h) => {
  g.fillStyle = '#a19e99'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a6867'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['NEW', 'ENGLAND', 'DISTRIBUTING', '& WAREHOUSE', 'CORP.'].forEach((t, i) => { g.font = `700 ${h * .135}px Arial, sans-serif`; const m = Math.min(1, w * .92 / g.measureText(t).width); g.save(); g.translate(w / 2, h * (.14 + i * .18)); g.scale(m, 1); g.fillText(t, 0, 0); g.restore(); });
};

function gable(M) {
  const k = M.k, blind = (c, w, y0, y1, tone, more = {}) => ({ c, w, y0, y1, far: tone, back: .28, fill: (h, d) => M.block('W', UL, h.c - h.w / 2, h.c + h.w / 2, -d - .06, -d, h.y0, h.y1, tone, more) });
  const low = [blind(17.9, 1, .1, 2.3, '#3d3936'), blind(15.7, 1.2, 1.2, 2.2, '#6b3f34', { finish: SURF.BRICK }), blind(13.8, .8, .9, 2.4, '#403a36'), { c: 11.9, w: 2.5, y0: .5, y1: 3, far: plank, back: .34, fill: leaf(M, 'W', UL, '#6a5546') }, blind(9, 1.3, 1.1, 2.2, '#6b3f34', { finish: SURF.BRICK }), blind(2.5, 2.2, .6, 3, '#a9a798', { finish: SURF.CONCRETE })];
  const foot = 4.4, base = new k.T.Color(reds[2]).toArray(), wall = weathered(k, 5), dark = new k.T.Color('#33191a').toArray(), old = [19, 24.6, 14.45, 19.4], grey = new k.T.Color('#6d4a45').toArray();
  const tone = (c, y) => { const t = mix(base, wall(c, y), easy(foot, foot + 2.2, y)); return c > old[0] && c < old[1] && y > old[2] && y < old[3] ? mix(t, dark, .5) : t; };
  elevation(M, 'W', UL, S, N, 0, foot, spec(reds[2]), [low]);
  const rim = [old[0] - .06, old[0] + .06, old[1] - .06, old[1] + .06], tall = [old[2] - .06, old[2] + .06, old[3] - .06, old[3] + .06];
  mottle(M, 'W', UL, steps(S, N, [.9, 2.2, 6][k.lod], k.lod < 2 ? rim : []), steps(foot, TOP, [.55, 1.2, 4][k.lod], k.lod < 2 ? tall : []), 0, tone);
  M.block('W', UL, 4.3, N, -.45, .06, TOP - .03, TOP + .14, '#7e7b74', { finish: SURF.CONCRETE, bottom: true });
  const f = line(M, 'W', UL);
  if (k.lod === 2) return extrude(M, 'W', UL, 21.8, [[-3, 7.1], [3, 7.1], [3, 14.2], [-3, 14.2]], 0, .06, '#a5a198');
  const [x, , z] = M.at('W', UL, 21.85, .05, 0), n = F.face('W');
  k.sign(x, 10.65, z, 6.1, 7.1, n, worn(11, 900, notice), { px: k.lod ? 256 : 768, glow: .02 });
  if (k.lod) return;
  const wear = grain(17), ghost = (c, y) => { const r = Math.floor((old[3] - .5 - y) / 1.05), v = (old[3] - .5 - y) / 1.05 - r, i = Math.floor((old[1] - .5 - c) / .7), h = (old[1] - .5 - c) / .7 - i; return r >= 0 && r < 4 && v < .62 && i >= r % 2 && i < 7 - r % 2 && h < .45 + .12 * ((i * 5 + r * 3) % 3) ? .8 * easy(.25, .6, wear(c * 1.7, y * 3)) : 0; };
  mottle(M, 'W', UL, steps(old[0] + .1, old[1] - .1, .14), steps(old[2] + .1, old[3] - .1, .22), .02, (c, y) => mix(tone(c, y), grey, .55 * ghost(c, y)));
  for (const [a, b, y] of [[1, 16.5, 4.75], [1, 14.5, 4.3]]) { beam(k, xyz(f, -a, .16, y), xyz(f, -b, .16, y), .13, '#7e6c64'); for (let c = a + .6; c < b; c += 3) M.block('W', UL, c - .05, c + .05, 0, .16, y - .12, y + .12, '#5b4e48', { bottom: true }); }
  beam(k, xyz(f, -9.9, .12, .1), xyz(f, -9.9, .12, 4.3), .1, '#7e6c64');
  M.block('W', UL, 10.4, 13.4, 0, .12, 3, 3.3, '#8a7f72', { finish: SURF.CONCRETE, bottom: true });
}

function far(M) {
  const k = M.k, E = new Masonry(side, k), wall = weathered(k, 12), [lime, paint] = ['#9a8c8e', '#a89c9f'].map(h => new k.T.Color(h).toArray()), streak = grain(31), fleck = grain(44), patch = [12.3, 18.5, 3.7, 10.3];
  const inside = (c, y) => c > patch[0] && c < patch[1] && y > patch[2] && y < patch[3], crest = c => 17.6 + .045 * c + .9 * (streak(c / 6, 1) - .5);
  const salt = (c, y) => easy(1.7, .1, Math.abs(y - crest(c))) * (.35 + .65 * streak(c / 5, 9));
  const tone = (c, y) => k.lod !== 1 && inside(c, y) ? mix(wall(c, y), paint, .42) : mix(wall(c, y), lime, .2 * salt(c, y));
  const cut = [0, ...PARAPET.map(p => p[1])], low = Math.min(...PARAPET.map(p => p[2])), wide = [.9, 2.3, 7][k.lod], edge = (a, b) => [a - .05, a + .05, b - .05, b + .05], full = steps(0, EL, wide, k.lod ? cut : [...cut, ...edge(patch[0], patch[1])]);
  mottle(E, 'S', 0, full, steps(0, low, [.55, 1.2, 5][k.lod], k.lod ? [] : edge(patch[2], patch[3])), 0, tone);
  for (const [a, b, top] of PARAPET) {
    if (top > low) mottle(E, 'S', 0, full.filter(c => c > a - .01 && c < b + .01), [low, top], 0, tone);
    E.block('S', 0, a, b, -.45, .06, top - .03, top + .14, '#7e7b74', { finish: SURF.CONCRETE, bottom: true });
  }
  if (k.lod === 2) return;
  if (!k.lod) mottle(E, 'S', 0, steps(.1, EL - .1, .45), steps(16.1, 20.4, .2), .02, (c, y) => mix(wall(c, y), lime, .62 * salt(c, y) * easy(.46, .8, fleck(c / .45, y / .2) * .8 + streak(c / 1.6, y / .5) * .2)));
  mottle(E, 'S', 0, steps(patch[0] - .3, patch[1] + .3, k.lod ? .62 : .24), steps(patch[2] - .3, patch[3] + .3, k.lod ? .5 : .12), k.lod ? .08 : .02, (c, y) => {
    const rag = .22 * (fleck(c / .7, y / .12) - .5), rim = Math.min(c - patch[0], patch[1] - c, y - patch[2], patch[3] - y) + rag, gone = streak(c / 2.6, y / 1.5) * .45 + fleck(c / .55, y / .1) * .55 + .12 * easy(6.5, 10.3, y);
    return mix(wall(c, y), paint, easy(-.08, .12, rim) * (.14 + .56 * easy(.74, .3, gone)));
  });
}

function roofs(M) {
  const k = M.k, y = n => EAVE + (NORTH - EAVE) * (n - S) / (N - S), up = F.dir(0, -(NORTH - EAVE));
  k.poly([[UL, S], [W, S], [UN, N], [UL, N]].map(([u, n]) => F.p(u, n, y(n))), roofing, SURF.MEMBRANE, [up[0], N - S, up[1]]);
  for (const [s, at, a, b] of [['N', N, UL, UN]]) { M.block(s, at, a, b, -.4, 0, EAVE, TOP, reds[4], { finish: SURF.BRICK }); M.block(s, at, a, b, -.45, .06, TOP - .03, TOP + .14, '#7e7b74', { finish: SURF.CONCRETE, bottom: true }); }
  const E = new Masonry(side, k), wide = { finish: SURF.BRICK };
  M.block('E', UL + .4, S, N, -.05, 0, EAVE, TOP, '#5d5550', wide);
  for (const [a, b, top] of PARAPET) E.block('N', .4, a, b, -.05, 0, EAVE - .1, top, '#5d5550', wide);
  M.block('S', S, 5.1, 19.7, -.1, .2, EAVE - .08, EAVE + .14, copper, { finish: SURF.COPPER, bottom: true }); M.block('S', S, 23.1, W, -.1, .2, EAVE - .08, EAVE + .14, copper, { finish: SURF.COPPER, bottom: true });
  k.poly([[19.35, 7.7], [19.9, 7.7], [19.9, N - .4], [19.35, N - .4]].map(([u, n]) => F.p(u, n, y(n) + .55)), '#7b7a72', SURF.CONCRETE, [up[0], N - S, up[1]]);
  for (const [u, g] of [[19.35, -1], [19.9, 1]]) { const d = F.dir(g, 0); k.poly([F.p(u, 7.7, y(7.7)), F.p(u, N - .4, y(N)), F.p(u, N - .4, y(N) + .55), F.p(u, 7.7, y(7.7) + .55)], '#5d5550', SURF.BRICK, [d[0], 0, d[1]]); }
  if (!k.lod) for (let i = 0; i < 9; i++) if (i % 3 !== 1) F.box(k, 19.3, 19.95, 8.3 + i * 1.8, 9.2 + i * 1.8, y(9 + i * 1.8) + .5, y(9 + i * 1.8) + .62, i % 2 ? '#8dbcae' : '#a8a48c', { finish: SURF.COPPER });
  corner(M); hoist(M);
  if (k.lod === 2) return;
  for (const [u, n, h] of [[8, 14, .5], [12.5, 9, .4], [15.4, 17, .5], [27, 12, .5], [31, 6, .4], [36, 9, .5]]) k.cyl(...F.xz(u, n), .1, .1, y(n) - .1, y(n) + h, '#8c8e8d', { seg: 6 });
}

function corner(M) {
  const k = M.k, U = 5, D = 4.25, Y = 27.3, b = spec(reds[1]), pane = { frame: '#8d9695', glass: '#77858a', bars: [2, 3], refl: .3 }, sash = c => holes(c, .92, 25.05, 26.8, { frame: '#8d9695', back: .16, bars: [2, 3] });
  elevation(M, 'S', S, L, U, EAVE, Y, b, [sash([1.1, 2.5, 3.9])], pane);
  elevation(M, 'W', UL, S, D, TOP, Y, b, [sash([1.4, 2.9])], pane);
  elevation(M, 'E', U, S, D, EAVE, Y, spec('#55585b', SURF.MEMBRANE), []);
  elevation(M, 'N', D, UL, U, EAVE, Y, spec('#55585b', SURF.MEMBRANE), [holes([1.2], .95, 23.4, 25.5, { fill: (h, d) => M.block('N', D, .72, 1.68, -d - .06, -d, 23.4, 25.5, '#3a3c3e'), far: '#3a3c3e' })]);
  M.plain('S', S, UL, L, EAVE, Y, b);
  F.box(k, UL - .1, U + .12, S - .12, D + .12, Y, Y + .2, '#6f6d66', { bottom: true });
  if (k.lod) return;
  F.box(k, .5, 2.3, .5, 3.4, Y + .2, Y + .24, '#a5946d');
  for (let i = 0; i < 7; i++) F.box(k, 5.05 + i * .28, 5.33 + i * .28, 2.2, 3.4, EAVE, 24.9 - i * .25, '#4d5052');
}
function hoist(M) {
  const k = M.k, a = 19.75, b = 23.05, D = 7.75, Y = 27, metal = spec('#5b6066', SURF.MEMBRANE);
  M.plain('S', S, a, b, EAVE, Y, spec(water[1])); M.plain('W', a, S, .7, EAVE, Y, spec(water[0])); M.plain('E', b, S, .7, EAVE, Y, spec(water[0]));
  M.plain('W', a, .7, D, EAVE, Y - .15, metal); M.plain('E', b, .7, D, EAVE, Y - .15, metal); M.plain('N', D, a, b, EAVE, Y - .15, metal);
  F.box(k, a - .08, b + .08, S - .08, .75, Y, Y + .16, '#7c7a72', { bottom: true });
  F.box(k, a - .1, b + .1, .75, D + .1, Y - .15, Y - .02, '#646a71', { bottom: true });
  if (k.lod) return;
  for (const n of [3.2, 5.6]) F.box(k, 20.9, 21.9, n - .45, n + .45, Y - .02, Y + .18, '#4e5359');
  M.block('E', b, 4.6, 5.6, 0, .07, 23.6, 25.6, '#474b50', { bottom: true });
}

function build(k) {
  const M = new Masonry(F, k);
  stores(M, 'S', S, L, W, { doors: [7.8, 27.3], slits: [3.1, 13.5, 18.2, 20.7, 32.7, 37.6, 42.4], tones: water, cuts: [5.2, 15.6, 24, 39.8], seed: 1, low: [{ c: 22.4, w: 1.6, y0: .5, y1: 2.8, floor: 0, far: '#b5b19f', back: .2, fill: (h, d) => M.block('S', S, h.c - .8, h.c + .8, -d - .06, -d, .5, 2.8, '#b5b19f', { finish: SURF.PAINT }) }] });
  M.plain('S', S, UL, L, 0, EAVE, spec(water[2]));
  stores(M, 'N', N, UL, UN, { doors: [6.6, 25.8], slits: [2, 12.7, 20.1, 30.2], tones: reds, cuts: [10, 16.6], seed: 0, low: [{ c: 3.5, w: 1.05, y0: .1, y1: 2.3, floor: 0, far: '#3c3532', back: .3, fill: (h, d) => M.block('N', N, h.c - .53, h.c + .53, -d - .06, -d, .1, 2.3, '#3c3532') }] });
  for (const c of [5.2, 15.6, 24]) pipe(M, 'S', S, c, .15, EAVE);
  pipe(M, 'S', S, 39.8, .15, EAVE, '#6a5148');
  gable(M); far(M); roofs(M);
}
const ring = tidy(F.ring([[UL, S], [W, S], [UN, N], [UL, N]]));
export const hoosacStores = [{ name: 'Hoosac Stores', home: 'charlestown', outline: [ring], height: 27.5, wide: true, ghost: true, error: [.12, .7, 3], build }];
