import { SURF, beam } from './kit.js';
import { slab, quad, tone, frame } from './cambridge-parts.js';
import { bays, piers, ground, opening, rail } from './stuart-masonry.js';
import { place } from './main-kendall-plan.js';
import { vassar, windows, band, cornice, faces, face, looksNorth, looksSouth, lid, box, clutter, engine, landmark, fan, steps, outGate } from './main-kendall-north.js';

const KOCH = [[142.2, 21.3], [238.4, 21.1], [240.8, 26.6], [244.6, 34.7], [237.4, 34.5], [223.4, 61.8], [217.7, 65.6], [153.6, 65.9], [146.4, 59.9], [146.4, 34.6], [139.9, 34.7], [135.6, 26.9], [142.2, 26.9]];
export const kochFront = face(KOCH, 'n'), kochAt = x => 238.4 - x;
const KE = kochAt(199), KW = kochAt(183), KS = kochAt(150.5), cells = (a, b) => { const n = Math.round((b - a) / 7.6), s = steps(n, a, b); return s.slice(0, -1).map((t, i) => [t + .3, s[i + 1] - .3]); };
export const kochOpen = [cells(0, KE), [[KE + .8, KE + 5.4], [KE + 6, KE + 10], [KE + 10.6, KW - .8]], cells(KW, KS)];
const LEDGE = [[183.5, 19.5], [184.1, 19.5], [184.1, 21.2], [183.5, 21.2]];
const STUB = [[170.9, 9.8], [170.9, 11.4], [174.9, 11.4], [174.8, 9.8]];
function koch(k) {
  const H = 28.4, lime = '#cfc8b8', pale = '#cfd5d4', f = kochFront, glass = { wall: '#6b8288', glass: '#3f6e86', refl: .58, bay: 1.5, floor: 3.9, win: [.95, .86], recess: .05, metal: .45 };
  for (const q of faces(KOCH)) if (q !== f) k.wall(q.a, q.b, 0, H, { ...glass, wall: '#b9bdb6', bay: 3, win: [.8, .6] }, 0, q.i);
  if (k.lod > 1) k.wall(f.a, f.b, 0, H, { ...glass, bay: 4 });
  else {
    const e = KE, w = KW, s = KS;
    for (const [a, b] of [[0, e], [w, s]]) {
      k.wall(f.p(a), f.p(b), 5.2, H - .4, glass); const n = Math.round((b - a) / 7.6); fan(k, f, steps(n, a + .1, b - .1), 5.2, H, .42, .22, '#c9d2d4');
      for (let j = 1; j < 6; j++) slab(k, f, a, b, 5.2 + j * 3.87 - .1, 5.2 + j * 3.87 + .1, 0, .16, '#aebcbf', { left: false, right: false });
      ground(k, f, kochOpen[a ? 2 : 0], { t0: a, t1: b, y1: 4.5, top: 5.2, colour: '#aeb6b5', finish: SURF.IRON, foot: 0, deep: .5 });
    }
    windows(k, f, { t0: e, t1: w, y0: 5.2, y1: H - .4, cols: 5, rows: 6, wall: pale, finish: SURF.PAINT, glass: '#47768d', refl: .5, win: [.7, .62], recess: .35, bars: [1, 0], back: .01 }); ground(k, f, kochOpen[1], { t0: e, t1: w, y1: 4.5, top: 5.2, colour: pale, finish: SURF.PAINT, foot: 0 });
    slab(k, f, s, f.L, 0, H + .6, -4, .5, lime, { finish: SURF.LIMESTONE }); slab(k, f, 0, s, H - .4, H + .5, -.5, .35, '#c9d2d4');
    slab(k, f, .6, s + 2, 4.7, 5.05, 0, 2.8, '#e1e3de', { rear: true }); for (const t of steps(11, 2, s)) { const p = f.p(t, 2.45); k.cyl(p[0], p[1], .09, .09, 0, 4.7, '#9aa3a5', { seg: 8, cap: false }); }
  }
  lid(k, KOCH, H + .5, '#b9bdb6', { height: .5, floor: '#dcdcd6' }); const up = [[152, 30], [226, 29.8], [214, 56], [158, 56]]; k.prism(up.map(place), H + .5, H + 5.5, { wall: '#b4bab9', finish: SURF.CONCRETE, blank: true }, '#c9cac5'); clutter(k, up, H + 5.5, 10);
}

const E19 = [[284.9, 12.9], [310.4, 12.9], [310.4, 65.3], [315.8, 65.4], [315.7, 79.2], [285, 79.2]];
function e19(k) {
  const frameC = '#b3b0a6', red = '#8a5140', H = 25.5, T = 3.5;
  for (const f of faces(E19)) {
    const n = Math.max(1, Math.round(f.L / 6.3)), B = f.L / n;
    if (k.lod > 1 || f.dir === 's') { k.wall(f.a, f.b, 0, H, { wall: red, finish: SURF.BRICK, glass: '#465f6d', bay: 6.3, floor: T, win: [.88, .5], recess: .2, bars: [4, 0] }, 0, f.i); continue; }
    windows(k, f, { y0: 7.2, y1: H - 1, cols: n, rows: 5, wall: red, finish: SURF.BRICK, glass: '#4c6675', refl: .42, win: [.9, .52], recess: .18, bars: [4, 0], back: .12, seed: f.i });
    windows(k, f, { y0: 4.2, y1: 7.2, cols: n, rows: 1, wall: red, finish: SURF.BRICK, glass: '#39474f', win: [.9, .34], recess: .18, bars: [5, 0], back: .12 }); k.wall(f.p(0, -.12), f.p(f.L, -.12), 0, 4.2, { wall: red, finish: SURF.BRICK, blank: true });
    for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .42, Math.max(.42, B * i)); slab(k, f, t - .42, t + .42, 0, H, -.3, .16, frameC, { finish: SURF.CONCRETE, top: false }); }
    for (const y of [2.4, 4.1, 7, ...steps(4, 10.5, 21).slice(0, 4), H - 1.1]) slab(k, f, 0, f.L, y, y + (y > 24 ? 1.1 : .34), -.2, .08, frameC, { finish: SURF.CONCRETE, left: false, right: false });
  }
  lid(k, E19, H, frameC, { height: .7 }); clutter(k, E19, H, 12); engine(k, 297, 46, 12, 26, H, 3.6, { wall: '#9d9f9c', fans: 4 });
  if (k.lod > 1) return;
  const f = face(E19, 'n'), t = f.L - 3.4; slab(k, f, t - 1.9, t + 1.9, 0, 3.5, -.1, .1, '#3c4143'); slab(k, f, t - 1.6, t + 1.6, .15, 3.3, .1, .13, '#6d8894'); for (const e of [-1.6, -.8, 0, .8, 1.55]) slab(k, f, t + e - .04, t + e + .04, .15, 3.3, .13, .17, '#d8dad6'); slab(k, f, t - 1.6, t + 1.6, 2.35, 2.43, .13, .17, '#d8dad6');
}

const INN = [[345.7, 12.8], [357.4, 12.6], [357.4, 30.4], [345.7, 30.4]], INN_REAR = [[340.8, 30.4], [369.7, 30.4], [369.9, 49], [340.9, 49.3]], INN_W = [[342.7, 18.2], [345.7, 18.2], [345.7, 23.3], [342.7, 23.3]], INN_E = [[357.4, 16.5], [360.7, 16.4], [360.8, 22.7], [357.4, 22.7]];
export const innFront = face(INN, 'n'), innOpen = [[.8, 4.7], [6.9, 10.6]];
function inn(k) {
  const red = '#8a3b31', stone = '#d8ccb4', slate = '#5d6672', f = innFront;
  for (const q of faces(INN)) {
    if (k.lod > 1 || q !== f) { k.wall(q.a, q.b, 0, 9.4, { wall: red, finish: SURF.BRICK, bay: 3.4, floor: 4.7, win: [.36, .56], recess: .25, bars: [1, 2] }, 0, q.i); continue; }
    ground(k, q, innOpen, { y1: 3.5, top: 4.3, colour: red, finish: SURF.BRICK, foot: .5 }); k.wall(q.a, q.b, 4.3, 9.4, { wall: red, finish: SURF.BRICK, blank: true });
    for (const t of [1.5, 3.6, 5.85, 8.1, 10.2]) { opening(k, q, t, 5.5, 1.25, 2.9, { trim: stone, rim: .2, out: .12, glass: '#dbd3bd', frame: '#e9e4d6' }); }
    for (const [a, b] of innOpen) { slab(k, q, a - .5, b + .5, 3.45, 3.75, 0, 1.5, stone, { rear: true }); slab(k, q, a - .6, b + .6, 3.75, 4.25, 0, 1.65, '#c9bb9f', { rear: true }); for (const t of [a - .25, b + .25]) slab(k, q, t - .2, t + .2, 2.7, 3.45, 0, 1, stone); }
    band(k, q, 8.95, 9.4, .5, stone); band(k, q, 4.95, 5.12, .1, stone);
  }
  const e = .55, R = [[345.7 - e, 12.7 - e], [357.4 + e, 12.7 - e], [357.4 + e, 30.6], [345.7 - e, 30.6]].map(place), T = [[350.6, 18.6], [352.5, 18.6], [352.5, 30.6], [350.6, 30.6]].map(place), up = (r, y) => r.map(p => [p[0], y, p[1]]), A = up(R, 9.4), B = up(T, 13.2), side = [[0, 1], [1, 2], [3, 0]];
  const N = [[0, -1], [1, 0], [-1, 0]]; side.forEach(([i, j], s) => { const o = place([0, 0]), q = place(N[s]), d = [q[0] - o[0], q[1] - o[1]]; k.poly([A[i], A[j], B[j], B[i]], slate, SURF.SLATE, [d[0], 1.3, d[1]]); }); k.poly(B, slate, SURF.SLATE, [0, 1, 0]);
  const d = looksNorth(349.2, 353.9, 13.5); k.wall(d.p(0), d.p(d.L), 9.4, 11.4, { wall: red, glass: '#dbd3bd', bay: 2.3, floor: 2, win: [.5, .7], recess: .1, bars: [1, 1] }); quad(k, [d.at(-.3, .15, 11.4), d.at(d.L + .3, .15, 11.4), d.at(d.L / 2, .15, 13)], [tone(k, stone)], [d.n[0], 0, d.n[1]]);
  for (const s of [0, 1]) { const a = s ? d.L + .35 : -.35; quad(k, [d.at(a, .35, 11.35), d.at(d.L / 2, .35, 13.15), d.at(d.L / 2, -4.6, 13.15), d.at(a, -4.6, 11.35)], [tone(k, slate)], [d.u[0] * (s ? 1 : -1), 1.3, d.u[1] * (s ? 1 : -1)], SURF.SLATE); }
  const c = [346.6, 25.6]; box(k, ...c, 3.6, 3.6, 0, 14.2, red, { finish: SURF.BRICK }); box(k, ...c, 4.1, 4.1, 14.2, 14.6, stone); const p = place(c); k.cyl(p[0], p[1], 1.35, 1.35, 14.6, 16.5, '#e0d8c4', { seg: 8 }); k.dome(p[0], p[1], 1.65, 16.5, 1.5, '#5f7f76', { seg: 10, rings: 4 }); k.cyl(p[0], p[1], .05, .02, 18, 19.4, '#3b3f40', { seg: 5 });
  for (const r of [INN_W, INN_E]) k.prism(r.map(place), 0, 5.2, { wall: red, finish: SURF.BRICK, bay: 2.6, floor: 5.2, win: [.4, .46], recess: .2, bars: [1, 2] }, slate);
  for (const q of faces(INN_REAR)) { k.wall(q.a, q.b, 0, 22.4, { wall: '#93463a', finish: SURF.BRICK, glass: '#45596a', bay: 3.6, floor: 3.2, win: [.38, .52], recess: .22, bars: [1, 2] }, 0, q.i); if (k.lod < 2) { band(k, q, 22.1, 22.6, .35, stone); band(k, q, 9.5, 9.8, .1, stone); } }
  const I = INN_REAR.map(([x, z]) => [355.3 + (x - 355.3) * .88, 39.8 + (z - 39.8) * .8]); k.loft(INN_REAR.map(place), 22.6, I.map(place), 26.5, slate, SURF.SLATE); k.cap(I.map(place), 26.5, '#6a6d70');
  for (const q of faces(INN_REAR)) if (k.lod < 2) { const n = Math.round(q.L / 7); for (let i = 0; i < n; i++) { const t = q.L * (i + .5) / n; slab(k, q, t - .9, t + .9, 22.6, 24.9, -1.6, -.3, red); slab(k, q, t - .6, t + .6, 23, 24.5, -.3, -.27, '#4f6678'); slab(k, q, t - 1.1, t + 1.1, 24.9, 25.1, -1.7, -.1, stone); } }
  if (k.lod > 1) return;
  const t = looksNorth(362, 369, 14.6); rail(k, t, 0, t.L, 0, 0, 1, { colour: '#3a3f41' });
}

const POD = [[374, 14.9], [433.4, 14.5], [433.9, 62.8], [429.7, 63.6], [374.3, 63.3]], TOP314 = [[374.4, 15], [399.6, 19.6], [434, 18], [431.2, 40.3], [433.9, 62.8], [399.7, 59.6], [374.7, 63.4], [377.1, 39]];
export const podFront = face(POD, 'n'), podEast = face(POD, 'e'), podOpen = bays(podFront.L, 9, .35, .6), podEastOpen = bays(podEast.L, 7, .35, .6);
function museum(k) {
  const rust = '#7b3f34', H = 21;
  for (const f of faces(POD)) {
    const street = f === podFront || f === podEast;
    if (k.lod > 1 || !street) { k.wall(f.a, f.b, 0, H, { wall: rust, glass: '#35505f', refl: .5, bay: 1.6, floor: 4, win: [.66, .9], recess: .3 }, 0, f.i); continue; }
    ground(k, f, f === podFront ? podOpen : podEastOpen, { y1: 5, top: 5.5, colour: '#2c3235', finish: SURF.PAINT, foot: .12, deep: .5 });
    k.wall(f.p(0, -.45), f.p(f.L, -.45), 5.5, H - .5, { wall: '#3f5058', glass: '#456f86', refl: .52, bay: 1.6, floor: 3.75, win: [.96, .86], recess: .05, metal: .4 });
    const n = Math.round(f.L / (k.mobile || k.lod ? 1.9 : 1.55)); for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .2, Math.max(.2, f.L * i / n)), w = i % 3 ? .17 : .3; slab(k, f, t - w, t + w, 5.5, H - .5, -.45, i % 2 ? .28 : .12, i % 3 === 1 ? '#8f4b3c' : rust, { finish: SURF.PAINT, top: false, bottom: false }); }
    slab(k, f, 0, f.L, H - .5, H + .6, -.5, .3, rust, { left: false, right: false });
  }
  k.cap(POD.map(place), H, '#6f6d69'); const n = TOP314.length;
  const soffit = tone(k, '#9a4a35'); k.cap(TOP314.map(place), H + .8, '#8a4433', 0, true);
  for (const f of faces(TOP314)) {
    k.wall(f.a, f.b, H + .8, 85.4, { wall: '#51697b', glass: '#2f5f80', refl: .62, bay: 1.5, floor: 4.02, win: [.95, .88], recess: .05, metal: .45, bars: [0, 0] }, 0, f.i);
    if (k.lod > 1) continue;
    const y = [H + .8, 30 + (f.i * 7 % 5) * 3]; quad(k, [f.at(0, .08, y[0]), f.at(f.L, .08, y[0]), f.at(f.i % 2 ? 0 : f.L, .08, y[1])], [soffit], [f.n[0], 0, f.n[1]]);
    fan(k, f, steps(Math.max(2, Math.round(f.L / (k.mobile ? 4.5 : 3))), .1, f.L - .1), H + .8, 85.4, .16, .09, '#9fb2c0');
  }
  lid(k, TOP314, 85.4, '#51697b', { height: 1.3, floor: '#c6c8c6' }); clutter(k, TOP314, 85.4, 8); engine(k, 404, 40, 30, 20, 85.4, 4.4, { wall: '#a9adae', fans: 6 });
}

const SHED = [[435.2, 15.4], [450.3, 15.4], [450.3, 48], [435.2, 48]];
export const portal = looksNorth(445.2, 449.3, 15.5), portalSide = [frame(place([445.2, 15.5]), place([445.2, 22])), frame(place([449.3, 22]), place([449.3, 15.5]))];
function shed(k) {
  const edge = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [450.6 - 1.4 * u - 3.2 * u * u, 16 + 31 * u, 6.9 - 1.7 * u]; }), inner = edge.map(([x, z, y], i) => [x - 11.8 + i * .55 + (i > 5 ? (i - 5) * 1.3 : 0), z + 1.4 - i * .2, y - 1.5 + i * .1]);
  const P = ([x, z, y]) => { const q = place([x, z]); return [q[0], y, q[1]]; };
  for (let i = 0; i < 8; i++) { quad(k, [P(edge[i]), P(edge[i + 1]), P(inner[i + 1]), P(inner[i])], [tone(k, '#8fa9b0')], [0, 1, 0]); quad(k, [P(edge[i]), P(edge[i + 1]), P(inner[i + 1]), P(inner[i])].map(p => [p[0], p[1] - .12, p[2]]), [tone(k, '#66797f')], [0, -1, 0]); if (k.lod < 2) { beam(k, P(edge[i]), P(edge[i + 1]), .2, '#4f575a'); beam(k, P(inner[i]), P(inner[i + 1]), .2, '#4f575a'); beam(k, P(edge[i]), P(inner[i]), .14, '#5d676a'); } }
  if (k.lod > 1) return;
  for (let i = 0; i < 9; i += 2) for (const r of [edge, inner]) { const [x, z, y] = r[i]; beam(k, P([x - .6, z, 0]), P([x, z, y]), .13, '#8f989a'); beam(k, P([x + .6, z, 0]), P([x, z, y]), .13, '#8f989a'); }
  const s = looksNorth(439, 443.5, 27); k.wall(s.a, s.b, 0, 4.2, { wall: '#3f484b', glass: '#5d8795', refl: .4, bay: 1.5, floor: 4.2, win: [.92, .92], recess: .05 }); const q = looksSouth(439, 443.5, 40); k.wall(q.a, q.b, 0, 4.2, { wall: '#3f484b', glass: '#5d8795', refl: .4, bay: 1.5, floor: 4.2, win: [.92, .92], recess: .05 }); for (const x of [439, 443.5]) { const w = x < 440 ? frame(place([x, 27]), place([x, 40])) : frame(place([x, 40]), place([x, 27])); k.wall(w.a, w.b, 0, 4.2, { wall: '#3f484b', glass: '#5d8795', refl: .4, bay: 2.6, floor: 4.2, win: [.94, .92], recess: .05 }); } k.cap([[439, 27], [443.5, 27], [443.5, 40], [439, 40]].map(place), 4.2, '#4d5659');
  const f = portal; for (const t of [.18, f.L - .18]) slab(k, f, t - .18, t + .18, 0, 3.4, -6.5, 0, '#33409a', { rear: true }); slab(k, f, 0, f.L, 2.6, 3.4, -6.5, .02, '#33409a', { rear: true }); k.wall(f.p(0, -6.2), f.p(f.L, -6.2), 0, 2.6, '#26282b');
  for (let i = 0; i < 9; i++) slab(k, f, .36, f.L - .36, .012, .03 + i * .004, -.7 - i * .55, -.2 - i * .55, i % 2 ? '#77736d' : '#8f8b84', { left: false, right: false }); slab(k, f, .36, f.L - .36, .02, .07, -6.2, -5.2, '#17181a');
}

const LOFT = [[452.7, 15.9], [486.6, 15.6], [486.9, 42.6], [452.8, 42.8]];
export const loftFront = face(LOFT, 'n'), loftWest = face(LOFT, 'w'), loftOpen = bays(loftFront.L, 6, .8, 1.1), loftWestOpen = bays(loftWest.L, 5, .8, 1.1);
function loft(k) {
  const paint = '#cfccc2', H = 25;
  for (const f of faces(LOFT)) {
    const street = f === loftFront || f === loftWest, n = f.L > 30 ? 6 : 5;
    if (k.lod > 1 || !street) { k.wall(f.a, f.b, 0, H, { wall: paint, glass: '#45616f', refl: .4, bay: f.L / n, floor: 3.9, win: [.84, .66], recess: .25, bars: [5, 3] }, 0, f.i); continue; }
    windows(k, f, { y0: 5.4, y1: H - 1, cols: n, rows: 5, wall: paint, finish: SURF.PAINT, glass: '#45616f', refl: .42, win: [.84, .66], recess: .3, bars: [5, 3], sill: [.14, .12], trim: '#dedbd1', back: .01 });
    piers(k, f, n, .85, .14, 5.4, H - 1, paint, { finish: SURF.PAINT }); ground(k, f, f === loftFront ? loftOpen : loftWestOpen, { y1: 4.4, top: 5.1, colour: paint, finish: SURF.PAINT, foot: .4, footing: '#a7a49b' }); band(k, f, 5.1, 5.45, .28, '#dedbd1'); cornice(k, f, H, 1, .5, paint, { dentil: 1.6 });
  }
  lid(k, LOFT, H, paint, { height: .7 }); clutter(k, LOFT, H, 7); engine(k, 470, 31, 16, 9, H, 3.4, { wall: '#9da09d', fans: 3 });
}

const EDGE = [[488, 15.7], [518.7, 15.4], [519.1, 46.1], [488.2, 46.1]], LINK = [[486.6, 19.7], [492, 19.7], [492.1, 46.1], [486.9, 46.2]], BASE = [[485.2, 46.1], [519, 46.1], [519.3, 75], [485.6, 75.5]], DARK = [[495, 29], [513, 29], [517.6, 51], [515.8, 85.1], [506.2, 84.2], [497, 85], [491.6, 52.4]];
export const edgeFront = face(EDGE, 'n'), edgeEast = face(EDGE, 'e'), edgeOpen = bays(edgeFront.L, 8, 1.15, 1.3);
function edge(k) {
  const red = '#995440', H = 12.5;
  for (const f of faces(EDGE)) {
    const n = 8, B = f.L / n, street = f === edgeFront || f === edgeEast;
    if (k.lod > 1 || !street) { k.wall(f.a, f.b, 0, H, { wall: red, finish: SURF.BRICK, glass: '#3e525e', bay: B, floor: 4.1, win: [.72, .68], recess: .25, bars: [3, 3] }, 0, f.i); continue; }
    k.wall(f.p(0, -.3), f.p(f.L, -.3), 4.3, H, { wall: '#2c3235', glass: '#425d6b', refl: .4, bay: B, floor: 4.1, win: [.95, .9], recess: .03, bars: [4, 3] });
    for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .55, Math.max(.55, B * i)); slab(k, f, t - .55, t + .55, 4.3, H, -.35, .08, red, { finish: SURF.BRICK, top: false, bottom: false }); }
    for (const y of [4.3, 8.2]) slab(k, f, 0, f.L, y, y + (y > 8 ? .95 : .9), -.35, 0, red, { finish: SURF.BRICK, left: false, right: false }); slab(k, f, 0, f.L, 11.7, H + .5, -.35, .03, red, { finish: SURF.BRICK });
    for (let i = 0; i < n; i++) for (const y of [8.2, 11.7]) { const a = B * i + .55, b = B * (i + 1) - .55, r = 5; for (let j = 0; j < (k.lod ? 2 : 5); j++) { const m = k.lod ? 2 : 5, u = s => { const t = a + (b - a) * s; return [t, y - .42 * Math.pow(Math.abs(2 * s - 1), 2)]; }, [t0, q0] = u(j / m), [t1, q1] = u((j + 1) / m); quad(k, [f.at(t0, -.02, q0), f.at(t1, -.02, q1), f.at(t1, -.02, y + .02), f.at(t0, -.02, y + .02)], [tone(k, red, .97)], [f.n[0], 0, f.n[1]], SURF.BRICK); } slab(k, f, a, b, y - 3.05, y - 2.9, -.3, .08, '#b78a74'); }
    ground(k, f, edgeOpen.length && f === edgeFront ? edgeOpen : bays(f.L, 8, 1.15, 1.3), { y1: 3.85, top: 4.3, colour: red, finish: SURF.BRICK, foot: .2 });
    if (f !== edgeFront) { k.wall(f.p(0, -.5), f.p(f.L, -.5), 0, 3.9, { wall: '#2c3235', glass: '#425d6b', refl: .4, bay: B, floor: 3.9, win: [.95, .9], recess: .04, bars: [3, 2] }); continue; }
    const m = B * 4.5; for (const t of [m - B / 2, m + B / 2]) { slab(k, f, t - .55, t + .55, 0, H + 1.4, 0, .22, red, { finish: SURF.BRICK }); slab(k, f, t - .65, t + .65, H + 1.4, H + 1.6, -.05, .32, '#cbb9a5'); } slab(k, f, m - B / 2, m + B / 2, H + .5, H + 1.1, -.3, .1, red, { finish: SURF.BRICK });
  }
  lid(k, EDGE, H, red, { height: .5, finish: SURF.BRICK }); k.prism(LINK.map(place), 0, 25, { wall: '#22282c', glass: '#26323a', refl: .3, bay: 2, floor: 4.1, win: [.5, .8], recess: .1, metal: .4 }, '#3a3f42');
  k.prism(BASE.map(place), 0, H, { wall: '#3a4145', glass: '#47626f', refl: .4, bay: 3, floor: 4.1, win: [.84, .76], recess: .2, metal: .3 }, '#8b8a85');
  const skin = { wall: '#25292c', glass: '#425f70', refl: .5, bay: 1.9, floor: 3.35, win: [.5, .8], recess: .3, metal: .25 };
  for (const [y0, y1, s] of [[H, 42, 1], [42, 72, .965], [72, 102.1, 1]]) { const c = [504.8, 57], r = DARK.map(([x, z]) => [c[0] + (x - c[0]) * s, c[1] + (z - c[1]) * s]); k.cap(r.map(place), y0, '#1b1e20', 0, true); k.prism(r.map(place), y0, y1, () => skin, '#55585a'); if (k.lod < 2) for (const f of faces(r)) for (let j = 0, y = y0; y < y1 - 2; j++, y += 10.05) slab(k, f, 0, f.L, y, y + .35, -.05, .22 + (j % 2) * .16, '#383d41', { left: false, right: false }); }
  engine(k, 505, 60, 11, 24, 102.1, 4, { wall: '#33383b', fans: 3 });
}

const HALL = [[530.1, 15.7], [579.4, 15.4], [595.8, 16], [596.2, 40.6], [530.2, 41]];
const NFACES = faces(HALL).filter(f => f.dir === 'n');
export const hallMain = NFACES.sort((a, b) => b.L - a.L)[0], hallEastN = NFACES[1], hallWest = face(HALL, 'w'), hallEast = face(HALL, 'e');
export const hallAt = x => 579.4 - x, doorAt = hallAt(560.8);
export const hallOpen = [[1, 5.4], [6.6, 11.6], [12.4, 15.2], [21.8, 25], [26, 31.2], [32.2, 37.2], [38.2, 42.6], [43.6, 48.2]], hallCorner = [[.8, 4.6], [5.6, 10], [11, 15.4]];
function hall(k) {
  const red = '#7f4636', stone = '#d3c6ae', H = 20;
  for (const f of faces(HALL)) {
    const n = f.dir === 'n' ? Math.round(f.L / 5.4) : 5;
    if (k.lod > 1 || f.dir === 's') { k.wall(f.a, f.b, 0, H, { wall: red, finish: SURF.BRICK, glass: '#3e525f', bay: 1.9, floor: 3.9, win: [.56, .56], recess: .25, bars: [1, 1] }, 0, f.i); continue; }
    windows(k, f, { y0: 4.9, y1: 15.9, cols: n * 3, rows: 3, wall: red, finish: SURF.BRICK, glass: '#46606e', refl: .4, win: [.6, .6], recess: .3, bars: [1, 1], sill: [.14, .1], trim: '#bda892', back: .01, seed: f.i });
    windows(k, f, { y0: 16.4, y1: 19.3, cols: n * 3, rows: 1, wall: red, finish: SURF.BRICK, glass: '#46606e', refl: .4, win: [.6, .68], recess: .3, bars: [1, 1], back: .01, seed: 5 });
    piers(k, f, n, .95, .16, 4.9, 15.9, red, { finish: SURF.BRICK }); band(k, f, 15.9, 16.4, .32, stone); cornice(k, f, H, .8, .5, stone, { dentil: 1.2 });
    ground(k, f, f === hallMain ? [...hallOpen, [doorAt - 1.4, doorAt + 1.4]] : f === hallEastN ? hallCorner : bays(f.L, 5, 1, 1.2), { y1: 3.8, top: 4.6, colour: red, finish: SURF.BRICK, foot: .5, footing: '#a69a87' }); band(k, f, 4.6, 4.95, .2, stone);
    if (f.dir !== 'n') k.wall(f.p(0, -.5), f.p(f.L, -.5), 0, 3.9, { wall: '#303638', glass: '#46606c', refl: .4, bay: 2.3, floor: 3.9, win: [.94, .86], recess: .05 });
  }
  lid(k, HALL, H, red, { height: .9, finish: SURF.BRICK }); clutter(k, HALL, H, 9); engine(k, 582, 30, 14, 9, H, 3, { wall: '#a8aaa6', fans: 2 });
  const f = hallMain, m = doorAt, w = 3.2; box(k, 560.8, 18.9, w * 2, 6.6, k.lod > 1 ? 0 : H, 31, red, { finish: SURF.BRICK });
  for (const q of [looksNorth(560.8 - w, 560.8 + w, 15.35)]) {
    if (k.lod < 2) { for (const s of [0, w * 2 - 1]) slab(k, q, s, s + 1, 4.6, 31, -.3, .32, red, { finish: SURF.BRICK }); slab(k, q, 1, w * 2 - 1, 20, 31, -.3, .12, red, { finish: SURF.BRICK }); slab(k, q, 1.2, w * 2 - 1.2, 21.1, 21.5, .12, .5, stone); }
    slab(k, q, -.4, w * 2 + .4, 31, 31.5, -6.8, .6, stone, { rear: true }); slab(k, q, 0, w * 2, 31.5, 32.6, -6.2, .1, red, { finish: SURF.BRICK, rear: true }); slab(k, q, -.1, w * 2 + .1, 32.6, 32.85, -6.3, .2, stone, { rear: true });
    if (k.lod > 1) continue;
    slab(k, q, w - 4.6, w + 4.6, 7.6, 8.6, 0, .75, stone); for (const s of [-4.2, 4.2]) slab(k, q, w + s - .25, w + s + .25, 6.7, 7.6, 0, .6, stone);
    for (const s of [-1.9, 1.9]) slab(k, q, w + s - .5, w + s + .5, 0, 7.4, -.3, .4, stone, { finish: SURF.LIMESTONE }); slab(k, q, w - 2.4, w + 2.4, 4.1, 5, -.3, .45, stone, { finish: SURF.LIMESTONE }); slab(k, q, w - 1.4, w + 1.4, 5, 7.3, -.3, .12, '#46606e'); for (const s of [-.5, .5]) slab(k, q, w + s - .07, w + s + .07, 5, 7.3, .12, .2, stone); slab(k, q, w - 1.4, w + 1.4, 6.1, 6.2, .12, .2, stone);
    slab(k, q, w - 1.5, w + 1.5, 3.8, 4.1, -1.6, -.3, stone); slab(k, q, w - 2.6, w + 2.6, 7.3, 7.65, -.3, .55, stone); slab(k, q, w - 2.4, w - 1.4, 0, 4.1, -.3, .1, stone); slab(k, q, w - 1.4, w + 1.4, 0, 4.1, -1.6, -1.5, '#2b3133'); slab(k, q, w - 1.25, w - .05, .1, 2.6, -1.5, -1.46, '#6b8794'); slab(k, q, w + .05, w + 1.25, .1, 2.6, -1.5, -1.46, '#6b8794'); slab(k, q, w - 1.25, w + 1.25, 2.8, 3.9, -1.5, -1.46, '#6b8794'); slab(k, q, w + 1.4, w + 1.5, 0, 4.1, -1.6, -.3, stone); slab(k, q, w - 1.5, w - 1.4, 0, 4.1, -1.6, -.3, stone);
  }
}
export const clockFaces = [looksNorth(557.6, 564, 15.1)];

const TWO = [[531.1, 48.5], [592.1, 48.3], [592.2, 86.4], [531.1, 86.5]], BLUE = [[555.7, 41.7], [592.6, 41.5], [592.7, 96.7], [555.8, 96.8]];
function blue(k) {
  const skin = { wall: '#8fb0c6', glass: '#3a78a8', refl: .62, bay: 1.5, floor: 4.1, win: [.95, .9], recess: .05, metal: .4, bars: [0, 0] };
  k.prism(TWO.map(place), 0, 24, () => ({ ...skin, glass: '#4f7f95', bay: 2, win: [.9, .7] }), '#b9bab5'); k.prism(BLUE.map(place), 0, 76, () => skin, '#c9cac5');
  for (const f of faces(BLUE)) if (k.lod < 2) { const n = Math.round(f.L / (k.mobile ? 3.7 : 2.4)); for (let i = 1; i < n; i++) { const t = f.L * i / n, y = 24 + (i * 37 % 41); slab(k, f, t - .07, t + .07, y, Math.min(76, y + 18 + i * 13 % 17), 0, .2, '#cfe2ee', { top: false, bottom: false }); } slab(k, f, -.1, f.L + .1, 75.4, 77, -.4, .1, '#a9c0d0'); }
  clutter(k, BLUE, 76, 8); engine(k, 574, 72, 20, 30, 76, 4.2, { wall: '#c5c8c8', fans: 6 });
}

const SITE = [[610, 24.2], [649.4, 24], [667.7, 26.6], [668.3, 81.7], [656, 88.9], [610.3, 88.3]];
export const hoardings = [looksNorth(610, 649.4, 21.9), frame(place([667.9, 24.4]), place([649.4, 21.9])), frame(place([610, 21.9]), place([610, 86]))];
function site(k) {
  const grey = '#a9a69d', X = [614, 626, 638, 650, 662], Z = [29, 41, 53, 65, 77];
  for (const [j, y] of [4.6, 8.9, 13.2].entries()) { const r = [[612, 27], [j > 1 ? 652 : 664, 27.6], [j > 1 ? 652 : 664, 79], [612, 79]]; k.prism(r.map(place), y - .32, y, grey, '#b4b1a8'); k.cap(r.map(place), y - .32, '#6d6a64', 0, true); if (k.lod < 2) for (const f of faces(r)) rail(Object.create(k, { lod: { value: 1 } }), f, 0, f.L, -.2, y, 1.05, { colour: '#d9792c', gap: 1.5, w: .06 }); }
  for (const x of X) for (const z of Z) { const top = x > 651 ? 8.9 : 13.2; box(k, x, z, .6, .6, 0, top, grey, { finish: SURF.CONCRETE }); if (top > 13 && k.lod < 2) for (const [a, b] of [[-.16, -.16], [.16, .16], [-.16, .16], [.16, -.16]]) { const p = place([x + a, z + b]); beam(k, [p[0], 13.2, p[1]], [p[0], 14.5, p[1]], .05, '#7a4a33'); } }
  box(k, 632, 66, 9, 9, 0, 17.6, '#b0ada4', { finish: SURF.CONCRETE }); k.cap(SITE.map(place), .05, '#8d8273', SURF.GRAVEL);
  for (const f of hoardings) { slab(k, f, 0, f.L, 0, 2.5, -.12, 0, '#2c5e93', { rear: true }); if (k.lod < 2) for (let t = 2.4; t < f.L - 3; t += 7.2) slab(k, f, t, t + 2.4, 0, 2.5, 0, .03, '#e9b93b', { rear: true }); }
  if (k.lod > 1) return;
  box(k, 616, 24.6, 6, 2.4, 0, 2.6, '#d8d6cd'); box(k, 660, 30, 5.6, 2.4, 0, 2.5, '#9c3f33'); for (let i = 0; i < 5; i++) box(k, 645 + i * .2, 24.2, 3.8, 1.1, i * .22, i * .22 + .18, '#b98e5c');
}

const SLOAN = [[745.3, 29.1], [757.9, 28.9], [769.8, 28.4], [771.4, 60.1], [769.3, 79.4], [745, 76]], CRYSTAL = [[743.1, 26.2], [757.8, 28.2], [757.9, 35.5], [752.9, 35.6], [743.4, 33.4]];
export const sloanFront = face(SLOAN, 'n');
function sloan(k) {
  const lime = '#ddd8ca', H = 23.4;
  for (const f of faces(SLOAN)) {
    if (k.lod > 1 || f.L < 6) { k.wall(f.a, f.b, 0, H, { wall: lime, glass: '#4b7180', refl: .45, bay: 3.2, floor: 3.9, win: [.6, .5], recess: .2 }, 0, f.i); continue; }
    windows(k, f, { y0: 0, y1: H - .6, cols: Math.round(f.L / 3.1), rows: 6, wall: lime, finish: SURF.LIMESTONE, glass: '#4b7180', refl: .48, win: [.7, .52], recess: .28, bars: [1, 0], seed: f.i }); band(k, f, H - .6, H, .15, lime); for (let j = 1; j < 6; j++) slab(k, f, 0, f.L, j * 3.8 - .08, j * 3.8 + .08, 0, .05, '#c6bfae', { left: false, right: false });
  }
  lid(k, SLOAN, H, lime, { height: .7, floor: '#dcdcd6' }); clutter(k, SLOAN, H, 6); k.prism([[747, 50], [770, 49], [771, 60], [747, 57]].map(place), H, 27, { wall: '#9db8b9', glass: '#4f8792', refl: .5, bay: 1.8, floor: 3.6, win: [.92, .86], recess: .05 }, '#d5d6d0');
  const A = CRYSTAL.map(([x, z]) => place([x + .9, z + .7])), B = CRYSTAL.map(([x, z]) => place([x, z - .5])), n = A.length; k.cap(A, 7.6, '#8ea8ab', 0, true);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, L = Math.hypot(A[j][0] - A[i][0], A[j][1] - A[i][1]); k.wall(B[i], B[j], 7.6, 29, { wall: '#9fbcbc', glass: '#46808c', refl: .58, bay: 1.5, floor: 3.55, win: [.94, .9], recess: .05, metal: .3 }, 0, i); if (!k.lod && L > 5) for (let q = 0; q < 6; q++) { const y = 9 + q * 3.55, a = [B[i][0], y, B[i][1]], b = [B[j][0], y + .8, B[j][1]]; beam(k, a, b, .14, '#cfdede'); } }
  k.cap(B, 29, '#c9d1ce');
  if (k.lod > 1) return;
  const p = [place([744.6, 28.2]), place([751, 29.2])]; for (const q of p) k.cyl(q[0], q[1], .28, .28, 0, 7.6, '#d5d0c2', { seg: 12, cap: false });
}

const WEST1 = [[801.8, 30.5], [837.9, 30.1], [838, 36.4], [827.7, 42.3], [827.8, 61.3], [824.9, 63.3], [834.1, 80], [826.6, 84.9], [802.3, 43.7]], EAST1 = [[870.1, 29.7], [894.8, 29.4], [895.4, 44.7], [895.8, 46.9], [869.6, 62.7], [867.5, 59.6], [870.8, 57.6]], TALL = [[837.9, 30.1], [870.1, 29.7], [870.8, 57.6], [867.5, 59.6], [872.3, 66.9], [837.8, 86.6], [824.9, 63.3], [827.8, 61.3], [827.7, 42.3], [838, 36.4]];
export const tallFront = face(TALL, 'n');
function memorial(k) {
  const pink = '#b08a7c', teal = '#3f7f83', T = 3.64, strip = { wall: pink, finish: SURF.GRANITE, glass: teal, refl: .5, bay: 3.1, floor: T, win: [.62, .52], recess: .22, bars: [1, 0] };
  for (const r of [WEST1, EAST1]) { for (const f of faces(r)) { if (k.lod > 1 || f.dir !== 'n') { k.wall(f.a, f.b, 0, 11.2, { ...strip, bay: 4, floor: 5, win: [.7, .66] }, 0, f.i); continue; } windows(k, f, { y0: 0, y1: 10.4, cols: Math.round(f.L / 4), rows: 2, wall: pink, finish: SURF.GRANITE, glass: teal, refl: .5, win: [.76, .7], recess: .4, bars: [2, 1] }); piers(k, f, Math.round(f.L / 4), .8, .2, 0, 10.4, '#a57e70', { finish: SURF.GRANITE }); band(k, f, 10.4, 11.3, .3, pink); } lid(k, r, 11.2, pink, { height: .6 }); }
  for (const f of faces(TALL)) {
    const front = f === tallFront; k.wall(f.a, f.b, 0, 58.2, strip, 0, f.i); if (k.lod > 1) continue;
    for (let j = 3; j < 16; j += 4) slab(k, f, 0, f.L, j * T - .15, j * T + .15, 0, .12, '#c9a698', { left: false, right: false });
    if (f.L < 20) continue; const m = f.L / 2, w = f.L * .2; k.wall(f.p(m - w, 1.3), f.p(m + w, 1.3), front ? 8 : 12, 55, { wall: '#5d8b8c', glass: teal, refl: .6, bay: 1.5, floor: T, win: [.94, .88], recess: .05, metal: .4 }); for (const s of [-1, 1]) slab(k, f, m + s * w - .2, m + s * w + .2, front ? 8 : 12, 55.5, 0, 1.45, '#a57e70', { finish: SURF.GRANITE }); slab(k, f, m - w, m + w, 55, 55.5, 0, 1.4, pink); slab(k, f, m - w, m + w, front ? 7.6 : 11.6, front ? 8 : 12, 0, 1.4, pink);
  }
  lid(k, TALL, 58.2, pink, { height: 1.2 }); engine(k, 851, 52, 18, 16, 58.2, 5, { wall: '#9c786b', fans: 4 });
  const c = place([851, 52]); if (k.lod < 2) k.cyl(c[0], c[1], .12, .03, 63, 74, '#8d9294', { seg: 6 });
}
const PERCH = [[715.7, 29.4, 1], [722.3, 29.3, 1], [729.1, 29.2, 1], [735.7, 29.2, 1]].map(([x, z]) => [[x, z], [x + 2, z + 3.4], [x + 4.7, z + 3.9], [x + 2.9, z + .7]]);
function perch(k) {
  for (const r of PERCH) { const c = [(r[0][0] + r[2][0]) / 2, (r[0][1] + r[2][1]) / 2], s = r.map(([x, z]) => [c[0] + (x - c[0]) * .82, c[1] + (z - c[1]) * .82]); k.loft(r.map(place), 0, s.map(place), .5, '#b9b4a8', SURF.GRANITE); k.cap(s.map(place), .5, '#a98a63'); }
}
function parapet(k) {
  const g = '#8f7f6f', f = looksNorth(797, 925, 25.5); if (k.lod > 1) return slab(k, f, 0, f.L, 0, 1.2, -.5, 0, g, { rear: true });
  slab(k, f, 0, f.L, 0, 1.05, -.45, 0, g, { finish: SURF.GRANITE, rear: true, lo: .8 }); slab(k, f, -.1, f.L + .1, 1.05, 1.28, -.6, .14, '#a39383', { finish: SURF.GRANITE, rear: true });
  for (const t of steps(10, .6, f.L - .6)) { slab(k, f, t - .7, t + .7, 0, 1.5, -.72, .24, g, { finish: SURF.GRANITE, rear: true }); slab(k, f, t - .82, t + .82, 1.5, 1.72, -.85, .36, '#a39383', { finish: SURF.GRANITE, rear: true }); }
  for (let i = 0; i < 44; i++) { const t = 2 + i * 2.85; if (i % 5 === 3) continue; const p = f.p(t, -1.5 - i % 3 * .3); k.dome(p[0], p[1], .9 + i % 4 * .15, .02, .9 + i % 3 * .25, ['#55703e', '#64803f', '#4b6639'][i % 3], { seg: 7, rings: 3, finish: SURF.SHRUB }); }
  const r = looksNorth(772, 787.5, 25.5); rail(k, r, 0, r.L, 0, .05, 1.05, { colour: '#8fb5a2' });
}
export const inGate = k => outGate.draw(k, 545.4, 555.6, 12.95, 15.15, true);
export const kendallSouth = [
  landmark('Main Street in Kendall, Vassar Street to Ames Street', [...vassar[0], KOCH, E19, STUB, LEDGE], 44, k => { vassar[1](k); koch(k); e19(k); }),
  landmark('Main Street in Kendall, hotel and museum tower', [INN, INN_REAR, INN_W, INN_E, POD, SHED], 90, k => { inn(k); museum(k); shed(k); }),
  landmark('Main Street in Kendall, old mills and their towers', [LOFT, EDGE, LINK, BASE, DARK, HALL, TWO, BLUE], 106, k => { loft(k); edge(k); hall(k); blue(k); }),
  landmark('Main Street in Kendall, Wadsworth Street to Memorial Drive', [SITE, SLOAN, CRYSTAL, WEST1, TALL, EAST1, ...PERCH], 74, k => { site(k); sloan(k); perch(k); memorial(k); parapet(k); }),
];
