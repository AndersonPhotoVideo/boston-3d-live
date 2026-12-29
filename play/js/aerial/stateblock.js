import { SURF, PROFILE, beam } from './kit.js';
import { front, pane, slab, xyz, archBand, face } from './theatres-parts.js';
import { arched, balcony, glazed, loopSides, stack, windowTrim } from './wharves.js';

const stone = '#75706a', band = '#8d877d', dark = '#5f5b56', glass = '#28323a', slate = '#45464a', copper = '#6f9f8e', red = '#7c3f33', white = '#dedacf';
export const granite = (k, f, { base, fl, floors, bay, piers, lintel = band, face = stone, arches = true, pier = 3 }) => {
  const m = Math.max(1, Math.round(f.L / bay / pier)), n = m * pier, B = f.L / n, top = base + fl * floors, w = .44, h = .6;
  k.wall(f.a, f.b, 0, base, { wall: dark, finish: SURF.LIMESTONE, blank: true });
  k.wall(f.a, f.b, base, top, { wall: face, finish: SURF.LIMESTONE, glass, refl: .28, bay: B, floor: fl, win: [w, h], recess: .32, bars: [1, 1], seed: -4 });
  for (let i = 0; i < n; i++) {
    const s = B * (i + .5);
    if (k.lod === 2) continue;
    arched(k, f, s, .35, B * .68, base - 1.25, lintel);
  }
  if (k.lod === 2) pane(k, f, .8, f.L - .8, .5, base - 1.1, '#2f363b', { d: .05 });
  for (let j = 0; j <= floors - 1; j++) pane(k, f, 0, f.L, base + fl * j - .22, base + fl * j + .3, band, { d: .09 });
  if (k.lod === 2) return top;
  for (let j = 0; j < floors; j++) for (let i = 0; i < n; i++) {
    const s = B * (i + .5), y = base + fl * (j + .5 + h / 2), q = B * w / 2;
    if (arches && !k.lod) k.poly([xyz(f, s - q - .3, .06, y - .28), xyz(f, s - q, .06, y - .28), xyz(f, s - q * .55, .06, y - .02), xyz(f, s + q * .55, .06, y - .02), xyz(f, s + q, .06, y - .28), xyz(f, s + q + .3, .06, y - .28), xyz(f, s + q + .2, .06, y + .2), xyz(f, s, .06, y + .5), xyz(f, s - q - .2, .06, y + .2)].slice(0, 9), lintel, 0, [f.n[0], 0, f.n[1]]);
    else pane(k, f, s - q - .2, s + q + .2, y, y + .34, lintel, { d: .06 });
    if (!k.lod) slab(k, f, s - q - .16, s + q + .16, 0, .14, base + fl * (j + .5 - h / 2) - .16, base + fl * (j + .5 - h / 2), lintel);
  }
  if (piers) for (let i = 0; i <= m; i++) { const s = Math.min(f.L - .42, Math.max(.42, f.L * i / m)); k.lod ? pane(k, f, s - .42, s + .42, 0, top - .6, band, { d: .12 }) : slab(k, f, s - .42, s + .42, 0, .13, 0, top - .6, band, { finish: SURF.LIMESTONE }); }
  return top;
};
export function brackets(k, f, y, every, colour, o = .8) {
  if (k.lod === 2) { slab(k, f, -.4, f.L + .4, 0, o, y - .3, y + .25, colour, { bottom: true }); return; }
  slab(k, f, -o, f.L + o, 0, o, y - .28, y + .22, colour, { bottom: true });
  pane(k, f, 0, f.L, y - 1.15, y - .95, colour, { d: .15 });
  if (k.lod) return;
  const n = Math.round(f.L / every);
  for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .2, Math.max(.2, f.L * i / n)); slab(k, f, s - .17, s + .17, 0, o - .15, y - .95, y - .28, colour, { bottom: true }); }
}

const SB = [[304, 60.7], [357.2, 49.6], [365.4, 88.7], [312.3, 99.8]];
function greenwayEnd(k, S, E, lid, D) {
  const near = k.lod === 0, far = k.lod === 2, brick = '#94523f', peak = 26.4, run = 11, L = E.L, fl = 3.55, tan = '#857f6e';
  k.wall(E.a, E.b, 0, lid, { wall: brick, finish: SURF.BRICK, blank: true });
  k.poly([xyz(E, 0, 0, lid), xyz(E, L, 0, lid), xyz(E, L - run, 0, peak), xyz(E, run, 0, peak)], brick, SURF.BRICK, [E.n[0], 0, E.n[1]]);
  const V = (s, d, y) => { const p = S.at(s, d); return [p[0], y, p[1]]; };
  k.poly([V(46, 0, lid), V(S.L, 0, lid), V(S.L, -run, peak), V(46, -run, peak)], tan, SURF.SLATE, [S.n[0], 1.8, S.n[1]]);
  k.poly([V(S.L, D, lid), V(46, D, lid), V(46, D + run, peak), V(S.L, D + run, peak)], tan, SURF.SLATE, [-S.n[0], 1.8, -S.n[1]]);
  k.poly([V(46, -run, peak), V(S.L, -run, peak), V(S.L, D + run, peak), V(46, D + run, peak)], '#5d5e5f', 0, [0, 1, 0]);
  k.box(...S.at(50.2, -19), 7, 13, peak, 28.4, '#a7abb3', { rot: S.rot });
  if (near) for (const [d, e] of [[-3.2, 1], [-6.8, 1], [D + 3.2, -1], [D + 6.8, -1]]) for (const s of [48, 51.6]) {
    const y = q => lid + .06 + (peak - lid) * (e > 0 ? -q : q - D) / run;
    k.poly([V(s, d - .7, y(d - .7)), V(s + 1.2, d - .7, y(d - .7)), V(s + 1.2, d + .7, y(d + .7)), V(s, d + .7, y(d + .7))], '#39464e', 0, [S.n[0] * e, 1.8, S.n[1] * e]);
  }
  if (!far) for (const [a, b] of [[[0, lid], [run, peak]], [[run, peak], [L - run, peak]], [[L - run, peak], [L, lid]]]) beam(k, xyz(E, a[0], .1, a[1]), xyz(E, b[0], .1, b[1]), .42, '#7d8f84', {});
  for (const [s, side] of [[11, -1], [28.4, -1]]) {
    if (far) { pane(k, E, s - 1.7, s + 1.7, 1, 23, '#39434a', { d: .06 }); continue; }
    pane(k, E, s - 1.75, s + 1.75, .5, 23.6, '#2c3033', { d: .06 });
    for (let j = 0; j < 6; j++) {
      const y = 1 + fl * j + (j ? .45 : 0);
      pane(k, E, s - 1.55, s - .08, y + .2, y + (j ? 2.6 : 2.9), '#6f8790', { d: .1 });
      pane(k, E, s + .08, s + 1.55, y + .2, y + (j ? 2.6 : 2.9), '#5f757e', { d: .1 });
      if (j) balcony(k, E, s + side * 1.5, y - .1, 3, 1.5);
    }
  }
  if (far) return;
  for (const [s, from, to] of [[4.2, 0, 5], [15.6, 1, 6], [18.6, 1, 6], [22, 1, 6], [33.4, 0, 6], [36.6, 0, 5]]) for (let j = from; j < to; j++) {
    const y = 2.1 + fl * j + (s === 18.6 ? .5 : 0);
    if (y + 1.5 > lid + (peak - lid) * Math.min(1, Math.min(s, L - s) / run) - .5) continue;
    pane(k, E, s - .45, s + .45, y, y + 1.5, glass, { d: .05 });
    if (near) { slab(k, E, s - .56, s + .56, 0, .14, y - .14, y, '#b0a595'); pane(k, E, s - .52, s + .52, y + 1.5, y + 1.72, '#7a4133', { d: .06 }); pane(k, E, s - .45, s + .45, y + .72, y + .79, white, { d: .08 }); }
  }
  for (let j = 1; j < 6; j++) for (const [a, b] of [[.4, 7.6], [14.4, 23.6], [31.6, L - .4]]) pane(k, E, a, b, 1.1 + fl * j, 1.24 + fl * j, '#b9ab9c', { d: .04 });
  pane(k, E, 16, 22.4, .1, 2.9, '#2d3234', { d: .06 });
  k.poly([xyz(E, 15.6, .05, 3.7), xyz(E, 22.8, .05, 3.7), xyz(E, 22.8, 1.5, 3.05), xyz(E, 15.6, 1.5, 3.05)], '#a9b8ab', 0, [E.n[0], 2, E.n[1]], true);
}
function block(k) {
  const near = k.lod === 0, N = front(SB[1], SB[0]), E = front(SB[2], SB[1]), S = front(SB[3], SB[2]), W = front(SB[0], SB[3]);
  let top = 0;
  for (const f of [N, S, W]) { top = granite(k, f, { base: 4.6, fl: 3.95, floors: 4, bay: 2.75, piers: true }); brackets(k, f, top, 1.15, band); }
  const lid = top + .22, up = 27.8;
  const box = (s0, s1, d0, d1) => [S.at(s0, d0), S.at(s1, d0), S.at(s1, d1), S.at(s0, d1)], D = -40;
  k.cap(SB, lid - .04, band);
  greenwayEnd(k, S, E, lid, D);
  const M = [[0, 13.4, 1], [13.4, 21.8, 0], [21.8, 30, 2], [30, 38, 0], [38, 46, 3]];
  for (const [a, b, kind] of M) {
    const wall = kind === 1 ? red : kind === 2 ? '#6b4238' : kind ? '#85868b' : slate, h = kind === 1 ? up : up - (kind ? .9 : .2);
    const nf = front(S.at(b, D), S.at(a, D)), sf = front(S.at(a), S.at(b)), fin = kind === 1 ? SURF.SLATE : kind ? SURF.BRICK : 0;
    const r = box(a, b, -.5, D + .5), t = [S.at(a, kind === 1 ? -1.5 : -.8), S.at(b, kind === 1 ? -1.5 : -.8), S.at(b, D + (kind === 1 ? 1.5 : .8)), S.at(a, D + (kind === 1 ? 1.5 : .8))];
    if (kind === 1) { r[0] = S.at(.5, -.5); r[3] = S.at(.5, D + .5); t[0] = S.at(1.5, -1.5); t[3] = S.at(1.5, D + 1.5); }
    k.loft(r, lid, t, h, wall, k.lod === 2 ? 0 : fin);
    k.cap(t, h, kind === 1 ? '#9b9484' : '#5a5b5d');
    const list = [[sf, b - a], [nf, b - a]];
    if (kind === 1) list.push([W, W.L]);
    for (const [f, L] of list) {
      const e = kind === 1 ? 1.1 : 0, n = Math.round((L - 2 * e) / 2.75), B = (L - 2 * e) / n, trim = kind === 1 ? copper : band;
      if (k.lod < 2 || kind === 1) pane(k, f, .5, L - .5, h - .55, h - .05, trim, { d: kind === 1 ? -1.3 : -.62 });
      for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) {
        const s = e + B * (i + .5), y = lid + .75 + j * 3.35, d = -.42 - (kind === 1 ? .05 : 0);
        if (k.lod === 2) { if (!i) pane(k, f, 1, L - 1, y + .2, y + 1.7, '#454b4f', { d: d + .03 }); continue; }
        if (near) slab(k, f, s - .78, s + .78, d - 1.2, d, y - .1, y + 2.3, trim);
        else pane(k, f, s - .78, s + .78, y - .1, y + 2.3, trim, { d });
        pane(k, f, s - .5, s + .5, y + .12, y + 1.95, glass, { d: d + .04 });
        if (near) { pane(k, f, s - .5, s + .5, y + 1, y + 1.08, white, { d: d + .07 }); if (kind === 1) k.poly([xyz(f, s - .95, d + .06, y + 2.25), xyz(f, s + .95, d + .06, y + 2.25), xyz(f, s + .5, d + .06, y + 2.6), xyz(f, s - .5, d + .06, y + 2.6)], copper, 0, [f.n[0], 0, f.n[1]]); }
      }
    }
    if (k.lod < 2) { const p = b < 46 ? .3 : .7; slab(k, S, b - p, b, D + .3, -.3, lid, h + .7, '#70443a', { finish: SURF.BRICK }); }
  }
  for (const [s, d, w, l, h, c] of [[17.5, -12, 4, 7, 29.6, '#8f9290'], [25.5, -20, 5, 13, 30.2, '#a8aaa5'], [34, -14, 4.5, 6, 29.3, '#b9bbb6'], [34, -29, 5, 5, 29.8, '#9b9e9b'], [42, -27, 4, 8, 29, '#aeb0ab']]) k.box(...S.at(s, d), w, l, up - 1, h, c, { rot: S.rot });
  if (near) for (const d of [-7.5, -13, -18, -23, -28, -33]) for (const s of [6.4, 10.4]) k.box(...S.at(s, d), 2.4, 2.6, up, up + .5, '#55575a', { rot: S.rot });
  const c = W.L / 2, r = 5.4, y = 18.4;
  for (const [s0, s1] of [[c - 6.3, c - 6.1], [c + 6.1, c + 6.3]]) slab(k, W, s0, s1, 0, .55, 4.6, y, stone, { finish: SURF.LIMESTONE });
  const G = front(W.at(c - 6.3, .56), W.at(c + 6.3, .56)), spec = { wall: stone, finish: SURF.LIMESTONE, glass, refl: .28, bay: 2.52, recess: .3, bars: [1, 1], seed: -4 };
  k.wall(G.a, G.b, 4.6, 16.45, { ...spec, floor: 3.95, win: [.44, .6] });
  k.wall(G.a, G.b, 16.45, y, { ...spec, floor: y - 16.45, win: [.44, .72] });
  windowTrim(k, G, 5, 4.6, 3.95, 3, .44, .6, band);
  for (let j = 0; j < 4; j++) pane(k, G, 0, G.L, 4.38 + 3.95 * j, 4.9 + 3.95 * j, band, { d: .09 });
  if (k.lod < 2) for (const s0 of [0, G.L - .7]) pane(k, G, s0, s0 + .7, 4.6, y, band, { d: .12 });
  face(k, G, G.L / 2, 12.52, .15, 6.4, .44, (ctx, w, h) => {
    ctx.fillStyle = '#35322e'; ctx.font = `600 ${h * .8}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('STATE STREET BLOCK', w / 2, h * .54, w * .97);
  });
  const arcP = [];
  for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; arcP.push(xyz(W, c + Math.cos(a) * r, .58, y + Math.sin(a) * r)); }
  k.poly(arcP, dark, 0, [W.n[0], 0, W.n[1]]);
  archBand(k, W, c, y, r, r + 1, .1, 1.25, band, { seg: 14 });
  slab(k, W, c - 6.9, c + 6.9, 0, 1.1, y - .5, y + .05, band, { bottom: true });
  slab(k, W, c - r, c + r, -1.6, .5, y, y + 3.6, dark);
  const g = xyz(W, c, 1, 0);
  if (k.lod < 2) k.dome(g[0], g[2], 1.55, y + 1.75, 1.6, '#a39d90', { seg: near ? 14 : 8, rings: near ? 6 : 3 });
  if (k.lod < 2) { k.cyl(g[0], g[2], .9, 1.55, y + .5, y + 1.75, '#a39d90', { seg: near ? 14 : 8 }); k.cyl(g[0], g[2], 1.2, .9, y + .05, y + .5, band, { seg: 8 }); }
}

const CR = [[297.4, 122.9], [363.9, 109.2], [367.3, 125.2], [300.8, 138.9]];
const UNITS = [[0, 14.5, 4, 0], [14.5, 22.05, 5, 1], [22.05, 28.5, 3, 2], [28.5, 35.3, 3, 3], [35.3, 42.2, 3, 4], [42.2, 48.6, 3, 5], [48.6, 55.8, 3, 6], [55.8, 62.7, 5, 7], [62.7, 67.9, 3, 8]];
function central(k) {
  const S = front(CR[3], CR[2]), D = -16.35, near = k.lod === 0;
  const bricks = ['#9a5743', '#8d5040', '#9f5c45', '#874b3d', '#925240', '#9a5642', '#874a3b', '#7f4537', '#955443'];
  for (const [a, b, floors, q] of UNITS) {
    const wall = bricks[q], tall = floors === 5, eave = tall ? 17 : 11.6, n = q ? 3 : 6, P = [S.at(a), S.at(b), S.at(b, D), S.at(a, D)];
    const list = [front(P[0], P[1]), front(P[2], P[3])];
    if (!q) list.push(front(P[3], P[0]));
    if (q === 8) list.push(front(P[1], P[2]));
    list.forEach((f, i) => {
      const m = i > 1 ? 5 : n, base = q ? 3.4 : 0, rows = tall ? 4 : q ? 3 : 4, fl = (eave - base) / rows;
      if (q === 8 && i === 2) {
        k.wall(f.a, f.b, 0, eave, { wall, finish: SURF.BRICK, blank: true });
        for (const [s, y] of [[f.L * .24, 10.6], [f.L * .5, 13.2], [f.L * .76, 10.6]]) glazed(k, f, s - .8, s + .8, 3.6, y, .06, 1, '#2f3234');
        glazed(k, f, .8, f.L - .8, .4, 2.6, .06, 6, '#33302b');
        if (k.lod < 2) k.poly([xyz(f, .5, .05, 3.5), xyz(f, f.L - .5, .05, 3.5), xyz(f, f.L - .5, 1.9, 2.75), xyz(f, .5, 1.9, 2.75)], '#dcd8cd', 0, [f.n[0], 2, f.n[1]], true);
        return;
      }
      k.wall(f.a, f.b, base, eave, { wall, finish: SURF.BRICK, glass, refl: .28, bay: f.L / m, floor: fl, win: [q ? .44 : .42, .56], recess: .2, bars: [2, 2], seed: -(q + 2) });
      windowTrim(k, f, m, base, fl, rows, q ? .44 : .42, .56, tall ? '#b0a493' : '#87594a');
      if (q) {
        k.wall(f.a, f.b, 0, base, { wall, finish: SURF.BRICK, blank: true });
        const shop = ['#2c2f31', '#e2ddd0', '#2f4438', '#22262b', '#6b2b28', '#2b3444', '#33302b', '#d9d3c4', '#30463c'][q];
        glazed(k, f, .6, f.L - .6, .45, 2.65, .06, 4, shop);
        if (k.lod < 2) near ? slab(k, f, .4, f.L - .4, 0, .3, 2.7, 3.25, shop, { bottom: true }) : pane(k, f, .4, f.L - .4, 2.7, 3.25, shop, { d: .2 });
        if (near) { pane(k, f, f.L / 2 - .5, f.L / 2 + .5, .1, 2.45, shop, { d: .12 }); pane(k, f, f.L / 2 - .36, f.L / 2 + .36, .9, 2.3, glass, { d: .15 }); }
      }
      if (k.lod < 2) k.sweep([f.a, f.b], eave, PROFILE.band, tall ? wall : '#5c6a62', { closed: false });
      if (near && tall) for (let s = .3; s < f.L; s += .62) slab(k, f, s - .12, s + .12, 0, .2, eave - .75, eave - .25, wall, { bottom: true });
      if (near && q) for (const s of [.08]) pane(k, f, s, s + .12, .2, eave - .2, '#4a5650', { d: .12 });
    });
    if (tall) { for (const f of [front(P[1], P[2]), front(P[3], P[0])]) k.wall(f.a, f.b, 11, eave, { wall, finish: SURF.BRICK, blank: true }); k.roof(P, eave, { floor: '#55565a', wall, height: .9, thick: .35, finish: SURF.BRICK, coping: '#6f7a74' }); }
    else if (!q) {
      const w0 = 8.2, R = [S.at(w0, D / 2), S.at(b, D / 2)], y = 15.4, V = (p, h) => [p[0], h, p[1]], o = .35, A = S.at(a - o, o), B = S.at(b, o), C = S.at(b, D - o), E = S.at(a - o, D - o), roof = '#58635f';
      k.poly([V(A, eave), V(B, eave), V(R[1], y), V(R[0], y)], roof, SURF.SLATE, [S.n[0], 2, S.n[1]]);
      k.poly([V(C, eave), V(E, eave), V(R[0], y), V(R[1], y)], roof, SURF.SLATE, [-S.n[0], 2, -S.n[1]]);
      k.poly([V(E, eave), V(A, eave), V(R[0], y)], roof, SURF.SLATE, [-S.u[0], 2, -S.u[1]]);
    } else {
      const roof = ['#54605c', '#4e5153', '#59625f'][q % 3], V = (s, d, h) => { const p = S.at(s, d); return [p[0], h, p[1]]; };
      k.poly([V(a, .3, eave), V(b, .3, eave), V(b, D / 2, 15.2), V(a, D / 2, 15.2)], roof, SURF.SLATE, [S.n[0], 2, S.n[1]]);
      k.poly([V(b, D - .3, eave), V(a, D - .3, eave), V(a, D / 2, 15.2), V(b, D / 2, 15.2)], roof, SURF.SLATE, [-S.n[0], 2, -S.n[1]]);
      if (q === 8) k.poly([V(b, .3, eave), V(b, D - .3, eave), V(b, D / 2, 15.2)], wall, SURF.BRICK, [S.u[0], 0, S.u[1]]);
    }
    if (k.lod < 2 && !tall) for (const d of [-3.4, D + 3.4]) for (const t of [.33, .7]) { const s = a + (b - a) * t, yy = eave + (15.2 - eave) * 3.4 / 8.17; near ? slab(k, S, s - .55, s + .55, d - .6, d + .6, yy - .5, yy + .55, '#3d4c50') : 0; }
    for (const d of [-4.6, D + 4.6]) if (q !== 8 && (k.lod < 2 || d === -4.6)) stack(k, S.at(b - .5, d), S.rot, .95, 2.4, eave, tall ? 20 : 17.2, wall);
  }
}

const entry = (name, outline, height, build) => ({ name, home: 'civic', wide: true, ghost: true, outline: [outline], height, error: [.12, .7, 3], build });
export const stateblock = [entry('State Street Block', SB, 30.5, block), entry('Central Wharf row', CR, 20.5, central)];
