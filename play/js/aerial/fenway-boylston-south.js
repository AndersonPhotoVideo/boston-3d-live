import { SURF, beam, rng, inset } from './kit.js';
import { frame, slab, quad, tone, panels, lattice, shop, cafe, lobby, office, bank, awning, cafeTables, pot, trough } from './cambridge-parts.js';
import { shrub, conifer } from './park-parts.js';
import { north, south, west, east, spaced, rect, openings, lean, rail, roofing, pier, belt, blind, umbrella } from './west-parts.js';

const DARK = '#24282a', four = (x0, x1, z0, z1) => ({ s: south(x0, x1, z0), e: east(x1, z0, z1), w: west(x0, z0, z1), n: north(x0, x1, z1) });
const skin = (k, list, y0, y1, spec) => list.forEach((f, i) => k.wall(f.a, f.b, y0, y1, spec, 0, 3 + i * 4));
const plant = (k, x0, x1, z0, z1, y, seed) => { const R = rng(seed), c = ['#a7acac', '#8d9394', '#bdbfba'], n = k.lod ? 3 : 6; for (let i = 0; i < n; i++) k.box(x0 + 3 + R() * (x1 - x0 - 6), z0 + 3 + R() * (z1 - z0 - 6), 2 + R() * 3.5, 1.6 + R() * 2.4, y, y + 1.2 + R() * 1.6, c[i % 3]); };
const bed = (k, x0, x1, z, colour = '#7a4a34', seed = 1, d = 1.3, h = .6) => { const f = frame([x0, z], [x1, z]), L = x1 - x0; slab(k, f, 0, L, 0, h, -d / 2, d / 2, colour, { rear: true, lo: .8 }); k.box((x0 + x1) / 2, z, L - .2, d - .2, h - .02, h + .01, '#47372b', { finish: SURF.GRAVEL }); for (let t = .45, i = 0; t < L - .2; t += .72, i++) shrub(k, x0 + t, z + (i % 2 ? .2 : -.2), .4, .55 + (i % 3) * .14, ['#5b7a41', '#77904c', '#4d6b3d'][i % 3], { y: h - .03, seed: seed + i, leaves: 11, bloom: i % 4 === 1 ? '#c8527a' : null }); };

function station(F) {
  const { k, s, far } = F, x0 = 484.9, x1 = 508.8, z0 = 20.4, z1 = 30.2, ring = rect(x0, x1, z0, z1), RED = '#c9242b', BLUE = '#1d4c9c', YEL = '#f3c327';
  for (const e of Object.values(four(x0, x1, z0, z1))) { const n = 6; for (let i = 0; i < n; i++) { const c = i < 2 ? RED : i < 4 ? YEL : BLUE; slab(k, e, e.L * i / n, e.L * (i + 1) / n, 5, 6, -.1, .02, c, { left: false, right: false }); } if (!far) { slab(k, e, 0, e.L, 4.94, 5.02, -.1, .07, '#e9e9e6'); slab(k, e, 0, e.L, 5.98, 6.06, -.1, .07, '#e9e9e6'); } }
  k.cap(ring, 6, '#c9cac6'); k.cap(ring, 5, '#eceeea', 0, true); if (far) return;
  const f = south(x0, x1, z0), e = east(x1, z0, z1); s.on(f, 'sunoco', f.L / 2, .05, 5.5, 4.4); s.on(e, 'sunoco', e.L / 2, .05, 5.5, 4.4);
  for (const x of [490, 503.5]) { for (const z of [22.6, 28]) k.cyl(x, z, .2, .2, 0, 5, '#dfe0dc', { seg: 10, cap: false }); k.box(x, 25.3, 1.3, 4.6, 0, .2, '#b6b2a8', { finish: SURF.CONCRETE }); for (const z of [24.3, 26.3]) { k.box(x, z, .62, .95, .2, 1.75, BLUE); k.box(x, z, .66, .99, 1.75, 2.15, YEL); for (const a of [-1, 1]) { k.box(x + a * .31, z, .05, .62, 1.05, 1.5, '#dfe7ea'); k.box(x + a * .33, z - .28, .06, .12, .7, 1.3, '#1c1e20'); } } for (const z of [23.2, 27.4]) k.cyl(x, z, .09, .09, .2, 1.15, '#e0b02d', { seg: 8 }); }
  for (const [x, z] of [[487.6, 23.2], [492.4, 27.4], [496.8, 23.2], [496.8, 27.4], [501.1, 23.2], [505.9, 27.4]]) { s.on({ n: [0, 0], at: (t, o, y) => [x + t, 4.93, z + y] }, 'lamp', 0, 0, 0, 1.3); F.glow?.push([x, 4.85, z, '#fff3d8']); }
  const P = [504.8, 16.1], q = south(503.7, 505.9, 15.95), r = north(503.7, 505.9, 16.25); for (const x of [503.9, 505.7]) k.box(x, 16.1, .2, .2, 0, 4, '#cdcfcc'); slab(k, q, 0, 2.2, 3.6, 8.2, -.3, 0, BLUE, { rear: true }); s.on(q, 'price', 1.1, .02, 5.9, 2.1); s.on(r, 'price', 1.1, .02, 5.9, 2.1);
  rail(k, south(486, 503, 13.4), 0, 17, 0, 1.15, { bars: .18 });
  k.box(487, 33.5, 6, 2.4, 0, 2.6, '#a82a25'); for (let x = 484.2; x < 490; x += .5) k.box(x, 32.28, .08, .06, .1, 2.5, '#8c211d');
  conifer(k, 511.5, 22, 8.5, { seed: 2 }); conifer(k, 514, 27.5, 7, { seed: 5 });
}

function bon(F) {
  const { k, s, far } = F, C = ['#62696d', '#585f63', '#6b7276'], V = [[453, 477.8, 17.5, 41, 38.4], [429.5, 453, 18.9, 46, 36.6], [406, 429.5, 17.5, 46, 38.4]], back = [440, 476.3, 41, 49.8, 31.5], FL = 3.33;
  const spec = i => ({ wall: C[i], glass: '#41606a', refl: .55, bay: 2.9, floor: FL, win: [.34, .78], recess: .16, bars: [0, 0] });
  if (far) { for (const [i, v] of V.entries()) k.prism(rect(...v.slice(0, 4)), 0, v[4], spec(i), '#8f918e'); k.prism(rect(...back.slice(0, 4)), 0, back[4], spec(1), '#8f918e'); return; }
  const Y = 8.4; skin(k, [east(back[1], back[2], back[3]), west(back[0], 46, back[3]), north(back[0], back[1], back[3])], 0, back[4], { ...spec(1), win: [.42, .55] }); k.roof(rect(...back.slice(0, 4)), back[4], { floor: '#9b9c98', wall: C[1] });
  for (const [i, [x0, x1, z0, z1, top]] of V.entries()) {
    const f = four(x0, x1, z0, z1), W = i === 0;
    skin(k, [f.n], 0, top, spec(i)); k.wall(f.w.a, f.w.b, i === 2 ? Y : 0, top, spec(i)); roofing(k, rect(x0, x1, z0, z1), top, C[i], { height: .8 }); plant(k, x0, x1, z0, z1, top, 5 + i);
    k.wall(f.s.a, f.s.b, Y, top, { ...spec(i), bay: 2.94 }); k.wall(f.e.a, f.e.b, W ? Y : 0, top, spec(i)); quad(k, [f.s.at(0, 0, Y), f.s.at(f.s.L, 0, Y), f.s.at(f.s.L, -2, Y), f.s.at(0, -2, Y)], [tone(k, '#8a8880')], [0, -1, 0]);
    for (const [g, on] of [[f.s, 1], [f.e, W], [f.w, i === 2]]) {
      if (!on) continue;
      const n = Math.max(1, Math.round(g.L / 2.94)), w = g.L / n, rows = Math.round((top - Y) / FL), h = (top - Y) / rows, R = rng(31 + i);
      if (W && g === f.e || W && g === f.s) {
        const tint = ['#5d8488', '#77836f', '#4a5a60', '#8a7458', '#4f737b'];
        for (let c = 0; c < n * 2; c++) { let y = Y; while (y < top - .1) { const e = Math.min(top, y + h * (1 + Math.floor(R() * 3))), q = R(); if (q < .42) k.wall(g.p(c * w / 2 + .05, .05), g.p((c + 1) * w / 2 - .05, .05), y + .06, e - .06, { wall: '#2b3133', glass: '#4f7f88', refl: .68, bay: w / 2, floor: h, win: [.95, .96], recess: .02, bars: [0, 0] }, 0, c); else if (!k.lod || q < .7) slab(k, g, c * w / 2 + .05, (c + 1) * w / 2 - .05, y + .05, e - .05, 0, .05, tint[Math.floor(R() * 5)], { left: false, right: false, top: false, bottom: false, lo: .9 }); y = e; } }
        continue;
      }
      for (let c = 0; c < n; c++) for (let r = c % 2; r < rows - 1; r += 2) lean(k, g, c * w + .55, c * w + 1.85, Y + r * h + .25, Y + (r + 2) * h - .5, .55, (c + (r >> 1)) % 2 ? 1 : -1, '#83898c', '#4c7480');
    }
    belt(k, f.s, Y, .5, .12, '#3c4245'); if (W) belt(k, f.e, Y, .5, .12, '#3c4245');
  }
  for (const [i, [x0, x1, z0, z1]] of V.entries()) {
    const f = south(x0, x1, z0 + 1.1), n = 3, w = f.L / n, TH = [[cafe, '#d6a23a', '#8d2f25'], [office('#3f6f86'), '#e3e6e4', '#b7cdd1'], [cafe, '#c9b79a', '#7c2622']][i], door = { 0: [f.L - 6 + .2], 1: [453 - 433], 2: [] }[i];
    shop(F, f, .15, f.L - .15, { y1: 4.4, set: -.1, cols: 9, doors: [i === 0 ? 477.8 - 459 : i === 1 ? 20 : 429.5 - 419], plinth: .12, transom: 3, depth: 9, theme: TH[0], wall: TH[1], back: TH[2], floor: '#8d8578', bar: DARK, seed: 101 + i, left: i > 0, right: i < 2 });
    k.wall(f.p(0, 0), f.p(f.L, 0), 4.4, Y, { wall: '#454b4e', glass: '#4a6d78', refl: .55, bay: 2.3, floor: 4, win: [.95, .92], recess: .04, bars: [0, 1] }); slab(k, f, 0, f.L, 4.25, 4.85, -.05, .2, '#2b3033');
    const q = south(x0, x1, z0); for (let j = 0; j <= n; j++) { const t = Math.min(q.L - .7, Math.max(.7, j * w)), d = j % 2 ? .7 : -.7, P = (a, o, y) => q.at(a, o, y), A = [t - .42, t + .42], B = [Math.max(.05, t - .95 + d * .4), Math.min(q.L - .05, t + .95 + d * .4)], L = tone(k, '#cbc7bd'), M = tone(k, '#a29e94'), D = tone(k, '#7d7a72'); quad(k, [P(A[0], .1, 0), P(A[1], .1, 0), P(B[1], .1, Y), P(B[0], .1, Y)], [M, M, L, L], [q.n[0], 0, q.n[1]], SURF.CONCRETE); for (const e of [0, 1]) quad(k, [P(A[e], .1, 0), P(A[e], -.8, 0), P(B[e], -.8, Y), P(B[e], .1, Y)], [M, D, D, L], [q.u[0] * (e ? 1 : -1), 0, q.u[1] * (e ? 1 : -1)], SURF.CONCRETE); }
  }
  const ef = east(477.8, 17.5, 41); shop(F, frame(ef.p(0, -.3), ef.p(ef.L, -.3)), .2, ef.L - .6, { y1: 4.4, set: -.1, cols: 9, plinth: .12, transom: 3, room: false, bar: DARK }); k.wall(ef.p(0, -.3), ef.p(ef.L, -.3), 4.4, Y, { wall: '#454b4e', glass: '#4a6d78', refl: .55, bay: 2.3, floor: 4, win: [.95, .92], recess: .04, bars: [0, 1] }); const wf = west(406, 17.5, 46); k.wall(wf.p(0, -.3), wf.p(wf.L, -.3), 0, Y, { wall: '#4a4f51', glass: '#33454c', refl: .5, bay: 4, floor: 4.2, win: [.7, .6], recess: .1 });
  const f0 = south(453, 477.8, 18.6), f1 = south(429.5, 453, 20), f2 = south(406, 429.5, 18.6);
  s.on(f0, 'chicken', 12.4, .22, 4.56, 5); s.on(f0, 'bon', 20.6, .22, 5.6, 2.2); s.on(f1, 'carbon', 11.75, .22, 4.56, 4.6); s.on(f1, 'bon', 19.6, .22, 5.6, 2.2); s.on(f2, 'halal', 11.75, .22, 4.56, 5.2); s.on(f2, 'pa', 18.5, -.02, 1.7, .6); s.on(f0, 'pb', 14.6, -.02, 1.7, .6); s.on(f1, 'pc', 3, -.02, 1.7, .6);
  slab(k, south(456, 470, 24), 0, 14, 39.2, 42.4, -.3, 0, '#3a3f42', { rear: true }); s.on(south(456, 470, 24), 'bonroof', 7, .05, 40.8, 7.5); s.on(east(470, 24, 32), 'bonroof', 4, .05, 40.8, 6);
  bed(k, 406, 411.4, 13.1, '#9b9890', 3, 1.6, .5); bed(k, 464.2, 475.8, 12.6, '#9b9890', 9, .7, .6); for (const x of [466.5, 470, 473.5]) { umbrella(k, x, 15, '#b3262b'); } cafeTables(k, south(464, 476, 15.5), [2.5, 6, 9.5], { colour: '#3b3f41' });
}

const STONES = ['#cfc8b9', '#b9ad99', '#a79a86', '#ddd8cd', '#948a7b'];
function mosaic(k, f, t0, t1, y0, y1, seed, { bay = 3.05, floor = 3.3 } = {}) {
  const n = Math.max(1, Math.round((t1 - t0) / bay)), w = (t1 - t0) / n, rows = Math.max(1, Math.round((y1 - y0) / floor)), h = (y1 - y0) / rows, R = rng(seed);
  k.wall(f.p(t0), f.p(t1), y0, y1, { wall: STONES[1], finish: SURF.LIMESTONE, glass: '#4a7390', refl: .6, bay: w, floor: h, win: [.44, .97], recess: .12, bars: [0, 1] }, 0, seed % 17);
  if (k.lod > 1) return;
  for (let c = 0; c < n; c++) for (const [a, b] of [[0, .28], [.72, 1]]) { let y = y0; while (y < y1 - .05) { const e = Math.min(y1, y + h * (.5 + Math.floor(R() * 3) * .5)); slab(k, f, t0 + (c + a) * w + .015, t0 + (c + b) * w - .015, y + .015, e - .015, 0, .05, STONES[Math.floor(R() * 5)], { finish: SURF.LIMESTONE, top: false, bottom: false, left: !k.lod && b < 1, right: !k.lod && a > 0, lo: .97 }); y = e; } }
}
function viridian(F) {
  const { k, s, far } = F, x0 = 301.6, x1 = 397.9, z0 = 16.5, z1 = 44.9, f = four(x0, x1, z0, z1), MID = 37.8, UP = 41, top = 54.8, ring = rect(x0, x1, z0, z1), tower = rect(x0 + 1, 374, z0 + 1.4, z1 - 1.4), ZINC = '#8a9297', all = Object.values(f);
  if (far) { k.prism(ring, 0, MID, { wall: STONES[0], glass: '#4a7390', refl: .6, bay: 3.05, floor: 3.3, win: [.44, .97] }, '#a9a9a4'); k.prism(tower, MID, top, { wall: STONES[3], glass: '#4a7390', refl: .6, bay: 3.05, floor: 3.3, win: [.44, .97] }, '#a9a9a4'); return; }
  const G = 5, P = 15.2; for (const [i, g] of all.entries()) mosaic(k, g, 0, g.L, g === f.s ? P : G, MID, 21 + i);
  k.prism(inset(rect(x0, 374, z0, z1), 1.8), MID, UP, { wall: '#2a2e30', glass: '#2f4a58', refl: .6, bay: 2.4, floor: 3.2, win: [.94, .9], recess: .04, bars: [0, 0] }, false); k.cap(ring, MID, '#a9a9a4'); k.roof(rect(374, x1, z0, z1), MID, { floor: '#a9a9a4', wall: STONES[1], height: 1 });
  const T = four(x0, 374, z0, z1); for (const [i, g] of Object.values(T).entries()) { mosaic(k, g, 0, g.L, UP, top, 41 + i); } k.cap(rect(x0, 374, z0, z1), UP, '#5a5d5d', 0, true); roofing(k, rect(x0, 374, z0, z1), top, STONES[0], { height: 1.1, finish: SURF.LIMESTONE }); k.prism(rect(318, 352, 24, 38), top, top + 4, { wall: '#80888b', blank: true }, '#9da1a0'); plant(k, 376, 396, 18, 43, MID, 15);
  const R = rng(8), rows = [18.6, 21.9, 25.2, 28.5, 31.8, 44.4, 47.7, 51]; if (!k.lod || !k.mobile) for (const c of [3.4, 9.5, 24.7, 30.8, 46.1, 52.2, 67.4, 73.5, 88.7]) for (const y of rows) { if (R() < .52 || y > 40 && c < 25) continue; const g = f.s, A = [c, c + 2.4], e = tone(k, '#9dc0b2'), d = tone(k, '#7d9f93'); slab(k, g, ...A, y, y + .16, 0, 1.15, '#d8d5cc'); quad(k, [g.at(A[0], 1.13, y + .16), g.at(A[1], 1.13, y + .16), g.at(A[1], 1.13, y + 1.15), g.at(A[0], 1.13, y + 1.15)], [d, d, e, e], [g.n[0], 0, g.n[1]]); for (const [t, m] of [[A[0], -1], [A[1], 1]]) quad(k, [g.at(t, 0, y + .16), g.at(t, 1.13, y + .16), g.at(t, 1.13, y + 1.15), g.at(t, 0, y + 1.15)], [d, d, e, e], [g.u[0] * m, 0, g.u[1] * m]); }
  skin(k, [f.e, f.w, f.n], 0, G, { wall: '#4a4f52', glass: '#33454d', refl: .5, bay: 4, floor: 5, win: [.8, .7], recess: .12, bars: [1, 1] });
  const at = x => x1 - x, box = (a, b, out, colour, cols, glass) => {
    const u = at(b), v = at(a), g = frame(f.s.p(u, out), f.s.p(v, out)), L = v - u; k.wall(f.s.p(u, 0), f.s.p(u, out), G, P, { wall: colour, blank: true }); k.wall(f.s.p(v, out), f.s.p(v, 0), G, P, { wall: colour, blank: true });
    quad(k, [g.at(0, 0, G), g.at(L, 0, G), g.at(L, -out - 1, G), g.at(0, -out - 1, G)], [tone(k, '#3a3f42')], [0, -1, 0]); quad(k, [g.at(0, 0, P), g.at(L, 0, P), g.at(L, -out, P), g.at(0, -out, P)], [tone(k, colour)], [0, 1, 0]);
    openings(k, g, { y0: G, y1: P, cols, rows: [[6, 7.9], [9.3, 11.2], [12.6, 14.4]], wall: colour, finish: 0, trim: '#2c3134', soot: .95, glass, refl: .6, bay: 2, tall: 2.4, set: .2 }); return g;
  };
  const z = box(343, 396.5, 1, ZINC, spaced(.5, 53, 7, .9), '#5c8294'); if (!k.lod) for (let t = .35; t < z.L; t += .7) for (const [a, b] of [[5, 6], [7.9, 9.3], [11.2, 12.6], [14.4, 15.2]]) slab(k, z, t - .025, t + .025, a, b, 0, .045, '#757d82', { top: false, bottom: false });
  const d = box(303, 334, .7, '#656d72', spaced(.8, 30.2, 6, .8), '#567686'); for (const t of [0, 15.5, 31]) slab(k, d, Math.max(0, t - .3), Math.min(31, t + .3), G, P, 0, .28, '#858e93');
  k.wall(f.s.p(at(343), -2.4), f.s.p(at(334), -2.4), 0, P, { wall: '#3a4043', glass: '#54788a', refl: .6, bay: 2.2, floor: 3.8, win: [.94, .95], recess: .04, bars: [0, 1] }); for (const [a, m] of [[at(343), 1], [at(334), -1]]) { const p = m > 0 ? [f.s.p(a, 0), f.s.p(a, -2.4)] : [f.s.p(a, -2.4), f.s.p(a, 0)]; k.wall(...p, 0, P, { wall: '#8f8878', blank: true, finish: SURF.LIMESTONE }); } quad(k, [f.s.at(at(343), 0, P), f.s.at(at(334), 0, P), f.s.at(at(334), -2.4, P), f.s.at(at(343), -2.4, P)], [tone(k, '#8a6a48')], [0, -1, 0]); slab(k, f.s, at(343), at(334), 3.9, 4.2, -2.4, 1.4, '#3a3f42');
  const GOLD = '#8c7443', o = { y1: 4.6, set: -.35, plinth: .12, transom: 3.2, bar: GOLD, depth: 9 };
  shop(F, f.s, at(397.6), at(385), { ...o, cols: 6, doors: [at(388)], theme: bank, right: true, wall: '#e4dfd5', back: '#d5d0c6', floor: '#8f8a80', seed: 121 }); shop(F, f.s, at(384.4), at(360), { ...o, cols: 11, doors: [at(373)], theme: studio, wall: '#e9e5dc', back: '#c9532c', floor: '#b08a62', seed: 122 }); shop(F, f.s, at(359.4), at(343.4), { ...o, cols: 8, doors: [at(351)], theme: cafe, wall: '#eae7dd', back: '#4f7a45', floor: '#a29a8a', seed: 123 }); shop(F, f.s, at(333.6), at(302), { ...o, cols: 14, doors: [at(326)], theme: lobby('#8f6a45', 2), wall: '#dcd6ca', floor: '#a79f92', seed: 124 });
  for (const x of [397.6, 384.7, 372.3, 359.7, 343.2, 333.8, 318, 301.9]) pier(k, f.s, Math.max(.3, Math.min(f.s.L - .3, at(x))), .6, G, '#4a4f52', { out: .05, deep: .5 }); slab(k, f.s, 0, f.s.L, 4.6, G, -.4, .04, '#4b5255');
  s.on(f.s, 'chase', at(391), 1.06, 5.5, 3.4); s.on(f.s, 'yoga', at(372), 1.06, 5.48, 9.4); s.on(f.s, 'sweetgreen', at(351), 1.06, 5.48, 5); s.on(f.s, 'rainbow', at(318), .08, 4.8, 5.4); s.on(f.s, 'pa', at(380), -.38, 1.8, .7); s.on(f.s, 'pc', at(356), -.38, 1.8, .7);
  for (const [x, c] of [[335.2, '#e0b32e'], [341.9, '#3b79ad'], [335.2, '#4d9a55']].slice(0, 2)) { k.cyl(x, 17.2, .42, .55, 0, .95, c, { seg: 14, cap: false }); k.cyl(x, 17.2, .48, .48, .86, .9, '#47372b', { seg: 10 }); shrub(k, x, 17.2, .55, .9, '#5b7d42', { y: .86, seed: x | 0 }); }
  bed(k, 301.8, 306, 11.8, '#9b9890', 31); bed(k, 308.5, 313, 11.8, '#9b9890', 41);
}
const studio = q => { const { a, b, depth, crate } = q; for (let t = a + 1; t < b - .5; t += 1.9) { crate(t, depth - .1, 1.5, .1, .1, 2.9, '#eef2f2', undefined, 1.1); crate(t, 4.4, .62, 1.8, .03, .07, ['#7b4ea0', '#3c8f97', '#d4682c'][Math.round(t) % 3]); } crate(b - 4, 2, 3, .7, .03, 1.1, '#f0eee6', '#d98b4a'); for (const t of [a + 4, a + 8]) crate(t, .9, 1.1, .4, .03, 1.5, '#a97b4e'); };

function thirteenthirty(F) {
  const { k, s, far } = F, z0 = 16, z1 = 48, M = '#9aa9b4', B = '#b2593f', G = '#a9c3cf', A = [197.9, 233.7, 28], C = [233.7, 262, 45], D = [262, 280.9, 48.1];
  const grid = { wall: M, glass: '#4b6675', refl: .55, bay: 4.4, floor: 3.3, win: [.86, .84], recess: .2, bars: [4, 3] }, brick = { wall: B, finish: SURF.BRICK, glass: '#39464d', refl: .45, bay: 4.7, floor: 3.2, win: [.5, .6], recess: .2, bars: [1, 0] }, glass = { wall: G, glass: '#4f86a3', refl: .7, bay: 1.9, floor: 3.2, win: [.93, .93], recess: .03, bars: [0, 1] };
  const mass = [[A, grid, '#9a9c9a'], [C, brick, '#a5a39c'], [D, glass, '#a5a8a7']]; if (far) { for (const [[a, b, h], sp, c] of mass) k.prism(rect(a, b, z0, z1), 0, h, sp, c); return; }
  for (const [[a, b, h], sp, c] of mass) { const f = four(a, b, z0, z1); k.wall(f.n.a, f.n.b, 0, h, sp); k.wall(f.e.a, f.e.b, b > 280 ? 12.6 : 20, h, sp); k.wall(f.w.a, f.w.b, a < 200 ? 20 : 20, h, sp); roofing(k, rect(a, b, z0, z1), h, sp.wall, { height: 1, floor: c, finish: sp.finish || 0 }); plant(k, a, b, z0, z1, h, a | 0); }
  const f = south(197.9, 233.7, z0), y = 5.2, W = f.L / 8; lattice(k, f, { y0: y, y1: A[2], bays: 8, floors: 7, pier: [.55, .32], band: [.5, .2], back: .3, colour: M, spandrel: '#8b9aa5' });
  k.wall(f.p(0, -.22), f.p(f.L, -.22), y, A[2], { ...grid, bay: W, win: [.95, .95], recess: .03 }); k.wall([197.9, 16], [197.9, 48], 0, 20, { ...grid, blank: true });
  for (let i = 0; i <= 8; i++) pier(k, f, Math.min(f.L - .45, Math.max(.45, i * W)), .9, y, '#b5b3ac', { finish: SURF.GRANITE, out: .34 }); slab(k, f, 0, f.L, 4.5, y, -.4, .2, '#5b6a76');
  const o = { y1: 4.5, set: -.35, cols: 3, plinth: .3, transom: 3.1, bar: '#2b3033', depth: 8 }, X = x => 233.7 - x;
  [[0, 2, cafe, '#efe9db', '#2d6f9b', '#b59a78', X(222)], [3, 5, cafe, '#d9c6a4', '#6b4a32', '#8d6a4a', X(214.5)], [6, 7, cafe, '#e8dfcf', '#c8642b', '#7c6a55', X(203.5)]].forEach(([a, b, theme, wall, back, floor, door], j) => { for (let i = a; i <= b; i++) shop(F, f, i * W + .5, (i + 1) * W - .5, { ...o, room: i === a, near: a * W + .4, farther: (b + 1) * W - .4, theme: i === a ? theme : null, doors: door > i * W + .5 && door < (i + 1) * W - .5 ? [Math.min((i + 1) * W - 1.6, Math.max(i * W + 1.6, door))] : [], wall, back, floor, seed: 141 + j }); });
  slab(k, f, 3 * W + .5, 6 * W - .5, 4.0, 4.75, .34, .46, '#7a5334'); if (!k.lod) for (let t = 3 * W + .6; t < 6 * W - .6; t += .32) slab(k, f, t, t + .14, 4.02, 4.73, .46, .5, '#a5764c', { top: false, bottom: false });
  s.on(f, 'saloniki', 1.5 * W, .23, 4.86, 3.3); s.on(f, 'coffee', 4.5 * W, .53, 4.38, 3.4); s.on(f, 'basho', 6.5 * W, .23, 4.86, 2.8); awning(k, f, 6 * W + .5, 8 * W - .5, 4.2, { out: 1.3, drop: .6, colour: '#dba928', base: .05 });
  const b = south(...C.slice(0, 2), z0), cols = spaced(.5, b.L - .5, 6, 1.6), rows = Array.from({ length: 12 }, (_, i) => [6.4 + i * 3.2, 8.5 + i * 3.2]);
  openings(k, b, { y0: 5, y1: C[2], cols, rows, wall: B, trim: '#2b3033', soot: .95, bay: 1.5, tall: 2.2, set: .24, sill: k.lod || k.mobile ? null : '#b9a893' }); for (let i = 0; i <= 6; i += 2) slab(k, b, Math.max(0, .5 + (b.L - 1) * i / 6 - .35), Math.min(b.L, .5 + (b.L - 1) * i / 6 + .35), 5, C[2], 0, .18, B, { finish: SURF.BRICK, top: false, lo: .95 }); for (const q of [14.8, 27.6, 40.4]) belt(k, b, q, .3, .2, '#9c4c36');
  const bx = x => 262 - x, oo = { y1: 4.5, set: -.35, plinth: .25, transom: 3.1, bar: '#23282a', depth: 8 }; blind(k, b, 0, b.L, 4.5, 5, '#3b4043'); shop(F, b, .5, 6.4, { ...oo, cols: 3, theme: office('#7a3f3a'), seed: 151 }); shop(F, b, 7.2, 14.8, { ...oo, cols: 4, doors: [bx(251)], theme: lobby('#a9784c', 1), wall: '#e3ded3', floor: '#b9b2a4', seed: 152 }); shop(F, b, 15.6, 21.4, { ...oo, cols: 3, theme: office('#3f6f86'), seed: 153 }); shop(F, b, 22.2, 27.8, { ...oo, cols: 3, theme: office('#55724f'), seed: 154 });
  for (const t of [.25, 6.8, 15.2, 21.8, 28.05]) pier(k, b, t, t < 1 || t > 28 ? .5 : .8, 4.6, B, { finish: SURF.BRICK, out: .18 }); slab(k, b, 7, 15, 3.75, 3.95, 0, 2.4, '#4f8f7c'); for (const t of [7.1, 11, 14.9]) slab(k, b, t - .06, t + .06, 3.7, 4, 0, 2.45, '#2f4440'); s.on(b, 'n1330', 6.8, .2, 3, .72); s.on(b, 'n1330', 15.2, .2, 3, .72); for (const x of [247.5, 254.3]) pot(k, x, 14.9, x | 0, { r: .5 });
  const d = south(...D.slice(0, 2), z0), e = east(280.9, z0, z1), K = '#1f2224'; k.wall(d.a, d.b, 12.6, D[2], glass); for (const g of [d, e]) { for (let i = 0; i <= Math.round(g.L / 3.8); i++) slab(k, g, Math.max(0, i * 3.8 - .07), Math.min(g.L, i * 3.8 + .07), 12.6, D[2], 0, .14, '#c9dbe2', { top: false }); for (let y = 12.6; y < D[2]; y += k.lod ? 6.4 : 3.2) belt(k, g, y, .14, .1, '#c9dbe2', { deep: 0 }); k.wall(g.a, g.b, 5, 12.6, { wall: '#2a2e30', glass: '#3a4f59', refl: .5, bay: 3.15, floor: 3.8, win: [.84, .7], recess: .12, bars: [1, 0] }); slab(k, g, -.1, g.L + .1, 4.3, 5, -.3, 1.1, K); }
  shop(F, d, .4, d.L - .4, { y1: 4.3, set: -.35, cols: 7, doors: [d.L / 2], plinth: .7, transom: 3, bar: K, depth: 10, theme: cafe, wall: '#7a4b32', back: '#5a4034', floor: '#6b4f3a', seed: 161, left: false }); shop(F, e, .4, 14, { y1: 4.3, set: -.35, cols: 5, plinth: .7, transom: 3, bar: K, room: false }); k.wall(e.p(14), e.p(e.L), 0, 4.3, { wall: '#3a3f42', blank: true }); for (const [g, t] of [[d, .2], [d, d.L - .2], [e, .2], [e, 14.1]]) pier(k, g, t, .4, 4.4, K, { out: .1 });
  s.on(d, 'citizen', d.L / 2, 1.12, 4.66, 6.4); s.on(e, 'citizen', 7, 1.12, 4.66, 6.4); s.on(d, 'banner1330', 3.4, .16, 8.8, 1.5);
  rail(k, south(258, 276.4, 12.35), 0, 18.4, 0, 1.05, { bars: .15 }); cafeTables(k, south(262, 276, 15.1), [1.6, 4.8, 9, 12.2], { colour: '#2f3436' }); for (const x of [259.2, 268.2, 275.8]) pot(k, x, 13.2, x | 0, { r: .42 });
}

function ansin(F) {
  const { k, s, far } = F, x0 = 170.9, x1 = 197.8, z0 = 16.2, z1 = 48, top = 38.1, f = four(x0, x1, z0, z1), ring = rect(x0, x1, z0, z1), BAR = '#cdd9dc', YEL = '#e0b53a', STONE = '#a7a59d';
  const g = { wall: BAR, glass: '#5b92ad', refl: .62, bay: 1.5, floor: 3.6, win: [.95, .95], recess: .02, bars: [0, 2] }; if (far) return k.prism(ring, 0, top, g, '#a6a9a7');
  k.wall(f.n.a, f.n.b, 0, top, { ...g, wall: '#9a9b96', win: [.6, .5] }); k.wall(f.e.a, f.e.b, 28, top, g); k.wall(f.w.a, f.w.b, 0, top, { wall: STONE, finish: SURF.LIMESTONE, glass: '#5b92ad', refl: .6, bay: 3.2, floor: 3.6, win: [.6, .6], recess: .15, bars: [1, 0] }); roofing(k, ring, top, BAR, { height: 1.2 }); k.prism(rect(176, 193, 24, 42), top, top + 4.2, { wall: '#8c9698', blank: true }, '#a2a6a4'); plant(k, 177, 192, 25, 41, top + 4.2, 77);
  const s0 = 0, s1 = 22.9, y = 5.4, rows = 9, h = (top - y) / rows, W = (s1 - s0) / 8; k.wall(f.s.p(s0), f.s.p(s1), y, top, { ...g, bay: W / 2, floor: h }); for (let j = 0; j <= rows; j++) slab(k, f.s, s0, s1, Math.min(top - .25, y + j * h), Math.min(top, y + j * h + .28), 0, .14, BAR, { lo: .9 }); for (let i = 0; i <= 8; i++) slab(k, f.s, Math.max(0, i * W - .06), i * W + .06, y, top, 0, .2, BAR, { top: false }); for (let i = 1; i < 8; i += 2) for (let j = 0; j < rows; j++) slab(k, f.s, i * W - .34, i * W - .1, y + j * h + .3, y + (j + 1) * h - .02, 0, .03, YEL, { left: false, right: false, top: false, bottom: false });
  slab(k, f.s, s1, f.s.L, 0, top + .8, -.6, .5, STONE, { finish: SURF.GRANITE, lo: .9 }); if (!k.lod) for (let q = 1.8; q < top; q += 1.8) slab(k, f.s, s1, f.s.L, q, q + .04, .5, .505, '#8b8981', { left: false, right: false });
  const X = x => x1 - x, o = { y1: 4.6, set: -.35, plinth: .5, transom: 3.2, bar: '#8f9c9f', depth: 8, wall: '#e6e3da', floor: '#b3ada0' }; shop(F, f.s, .5, 11, { ...o, cols: 5, doors: [X(190)], theme: optical2, back: '#3c7c6a', seed: 171 }); shop(F, f.s, 11.7, 22.5, { ...o, cols: 5, doors: [X(178.5)], theme: lobby('#b08a5c', 2), seed: 172 }); for (const t of [.25, 11.35, 22.7]) pier(k, f.s, t, .7, y, STONE, { finish: SURF.GRANITE, out: .12 }); slab(k, f.s, 0, s1, 4.6, y, -.4, .1, STONE, { finish: SURF.GRANITE });
  slab(k, f.s, 8, s1 + .4, 3.85, 3.98, .1, 2.5, '#6fb39a'); for (let t = 8.1; t < s1 + .4; t += 2.5) { slab(k, f.s, t - .04, t + .04, 3.74, 4.06, .1, 2.55, '#7c8a8c'); beam(k, f.s.at(t, .1, 5.2), f.s.at(t, 2.3, 4.05), .035, '#9aa5a7'); }
  s.on(f.s, 'fenwayhealth', 5.3, .13, 5, 5); s.on(f.s, 'ansin', (s1 + f.s.L) / 2, .53, 6, 3.4); s.on(f.s, 'pb', 3, -.38, 1.9, .8); s.on(f.s, 'pc', 13.4, -.38, 1.9, .8);
}
const optical2 = q => { const { a, b, depth, crate, R } = q; for (let t = a + .7; t < b - .5; t += 1.2) { crate(t, depth - .2, 1.1, .35, .03, 2.3, '#f0eee6'); for (let j = 0; j < 4; j++) for (let c = 0; c < 3; c++) crate(t - .33 + c * .33, depth - .42, .2, .1, .5 + j * .45, .72 + j * .45, ['#e8ece8', '#3c8f7a', '#d08a2c', '#4a6f9b'][Math.floor(R() * 4)], undefined, 1.2); } crate((a + b) / 2, depth - 2.2, 4, .7, .03, 1.1, '#3c7c6a', '#e8e4da'); };

export const SOUTH_EAST = [station, bon, viridian], SOUTH_WEST = [thirteenthirty, ansin];
