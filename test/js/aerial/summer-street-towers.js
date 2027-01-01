import { SURF, beam, tidy, inset } from './kit.js';
import { frame, slab, quad, tone, awning, shop as open, cafe, office, lobby } from './cambridge-parts.js';
import { bar } from './seaport-street-fronts.js';

const { CONCRETE, GRANITE, BRICK } = SURF;
export const REMEDY = [[456.7, -18.1], [461.7, -18.4], [461.1, -29.8], [455.2, -40.5], [447.2, -52.6], [427.1, -86.9], [423.8, -91.9], [376.8, -72.7], [379.1, -17.4], [410.4, -18.2]];
export const HALLWAY = [[42.8, -70.3], [45.7, -72], [50.6, -63.3], [47.5, -61.6], [48.1, -60.4], [44.4, -58.3], [46.6, -54.4], [-7.8, -22.9], [-9.8, -26.5], [-28.6, -15.7], [-35.4, -27.3], [-37.8, -25.9], [-43.8, -36.4], [-21.9, -49.1], [-23.7, -52.1], [31, -84.1], [33.6, -79.6], [36.4, -81.3]];
export const OMNI = { west: [[230.5, -62.2], [245.5, -62.8], [246.7, -38.4], [193.9, -36.5], [194.8, -17.2], [174, -17.2], [171.3, -56.8]], east: [[311.6, -65], [301.1, -64.3], [295.7, -17.7], [305.8, -17.3]], low: [[194.8, -17.2], [229.1, -17.4], [228.4, -37.8], [193.9, -36.5]], mid: [[228.4, -37.8], [229.1, -17.4], [295.7, -17.7], [297.8, -36.4], [246.6, -40.8], [246.7, -38.4]], back: [[246.6, -40.8], [245.5, -62.8], [300.1, -55.1], [297.8, -36.4]] };
export const WESTIN = { tower: [[264.9, 45.2], [256.3, 136.3], [294.6, 139.7], [293.5, 152.7], [240.5, 148], [243.9, 113.5], [249.7, 43.9]], podium: [[294.6, 139.7], [256.3, 136.3], [264.9, 45.2], [249.7, 43.9], [248.5, 58.1], [244.4, 57.7], [244.9, 48.4], [244.5, 43.3], [242.5, 35.3], [242.2, 32.6], [242.6, 29.3], [244.1, 23.9], [245.8, 21], [248.5, 17.8], [295.1, 17.7], [304.1, 18.3], [297.2, 91.8], [277.7, 90.2], [274.5, 115.9], [297.8, 118]] };
export const WAREHOUSE = [[142, 52.8], [-2.3, 52.5], [-2.1, 14.2], [142.1, 14.5]];

const edges = (r, least = 1) => tidy(r).map((p, i, a) => frame(p, a[(i + 1) % a.length])).filter(f => f.L > least);
const facing = (r, n, z) => edges(r, 4).filter(f => f.n[1] * n > .9 && Math.abs(f.p(0)[1]) < z);
const rooms = (F, f, list, o) => { const { k } = F; for (const [t0, t1, theme, door, more = {}] of list) if (k.lod > 1) slab(k, f, t0, t1, 0, o.y1, -.7, o.set, '#4f5a5c', { top: false, left: false, right: false }); else open(F, f, t0, t1, { depth: 6.2, plinth: .18, transom: 3, cols: Math.max(2, Math.round((t1 - t0) / 1.7)), bar: '#202426', wall: '#d6cfc2', floor: '#8d877c', doors: door ? [door] : [], theme, ...o, ...more }); };
const sheer = (r, skip, k, y0, y1, spec) => edges(r, .02).forEach((f, i) => { if (!skip(f)) k.wall(f.a, f.b, y0, y1, spec, 0, i + 3); });

const footing = (k, r, c) => k.prism(r, -.17, 0, c, false);
export function remedy(F, S) {
  const { k } = F, base = 10.4, top = 76, c = '#86705f', own = f => f.n[1] > .9 && f.L > 20 && f.p(0)[1] > -19, tower = inset(REMEDY, 2.4);
  const spec = { wall: '#1d2124', glass: '#557d98', refl: .86, bay: 1.65, floor: 4.1, win: [.9, .82], recess: .06, bars: [0, 0], metal: .6 };
  footing(k, REMEDY, '#77716a');
  for (const f of edges(REMEDY, 20).filter(own)) slab(k, f, -.4, f.L + .4, -.17, .03, -.7, 1.1, '#b3aea3', { finish: GRANITE });
  sheer(REMEDY, own, k, 0, base, { wall: c, finish: BRICK, glass: '#2c363b', refl: .6, bay: 6, floor: 5.2, win: [.78, .74], recess: .4, bars: [3, 1] });
  for (const f of edges(REMEDY, 20).filter(own)) {
    const n = Math.max(3, Math.round(f.L / 6.2)), W = f.L / n, list = [];
    for (let i = 0; i < n; i++) list.push([i * W + .45, (i + 1) * W - .45, f.p(0)[0] < 400 ? i % 3 === 2 ? office('#35618a') : bar('#ffb870', '#31484f') : i % 2 ? lobby('#8f6844', 1) : cafe, i % 2 ? (i + .5) * W : 0, { seed: 40 + i, back: ['#8a5a48', '#5d6b70'][i % 2] }]);
    rooms(F, f, list, { y1: 4.5, set: -.5 }); k.wall(f.p(0), f.p(f.L), 4.5, base, { wall: c, finish: BRICK, glass: '#2c363b', refl: .6, bay: W, floor: base - 4.5, win: [.82, .76], recess: .4, bars: [3, 1] }, 0, 4);
    if (k.lod > 1) continue;
    for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - .45), Math.min(f.L, i * W + .45), 0, base, -.62, .22, c, { finish: BRICK, top: false, lo: .84 });
    slab(k, f, 0, f.L, 4.5, 5.1, -.62, .12, c, { finish: BRICK }); slab(k, f, -.1, f.L + .1, base - .3, base + .5, -.1, .4, '#6c594b'); for (let i = 0; i < n; i++) if (i % 2 === 0) awning(k, f, i * W + .7, (i + 1) * W - .7, 4.2, { out: 1.7, drop: .5, colour: '#1c1f21', base: .1 });
    if (f.p(0)[0] < 400) { S.on(f, 'remedy', W * 1.5, .17, 4.82, 3); S.on(f, 'menu', W * .5 - 1.6, -.6, 1.8, 1.1); } else S.on(f, 'n400', W * (Math.floor(n / 2) + .5), .17, 4.82, 2.5);
  }
  k.cap(REMEDY, base, '#9c9a93'); k.prism(tower, base, top, spec, false); k.roof(tower, top, { floor: '#8f9290', wall: '#1d2124', height: 1.1, coping: '#2f3437' });
  k.prism(inset(tower, 5), top, top + 5.4, k.lod ? '#4c5459' : { wall: '#4c5459', glass: '#3a4448', refl: .2, bay: 1.4, floor: .9, win: [1, .5], recess: .1, bars: [0, 0], metal: .5 }, '#8d9291');
  if (k.lod > 1) return;
  for (const f of edges(tower, 8)) { k.fins(f.a, f.b, base, top + .6, { every: k.lod ? 13 : 6.6, w: .42, out: .34, colour: '#15181a' }); for (let j = 1; j < 4; j++) slab(k, f, 0, f.L, base + j * 16.4 - .35, base + j * 16.4 + .35, 0, .3, '#15181a'); }
}
export function hallway(k) {
  const top = 15.5, c = '#a77b50'; footing(k, HALLWAY, '#77756f'); k.prism(HALLWAY, 0, 4.2, { wall: '#8f8f8a', finish: CONCRETE, glass: '#2d3437', refl: .3, bay: 7, floor: 4.2, win: [.8, .7], recess: .5, bars: [1, 0] }, false);
  k.prism(HALLWAY, 4.2, top, { wall: c, glass: '#3f3328', refl: .05, bay: 1.1, floor: 3.77, win: [.34, .84], recess: .16, bars: [0, 0] }, false); k.roof(HALLWAY, top, { floor: '#a9a8a2', wall: c, height: 1, coping: '#7c5b3c' });
  if (k.lod < 2) for (const [x, z, w, d, h] of [[-18, -34, 9, 6, 3.2], [20, -60, 11, 7, 3.2], [6, -38, 3, 2.4, 1.6], [0, -50, 3, 2.4, 1.6], [32, -70, 3, 2.4, 1.6]]) k.box(x, z, w, d, top, top + h, h > 2 ? '#8a7a66' : '#b4b7b5', { metal: false });
  if (k.lod < 2) for (const f of edges(HALLWAY, 9)) for (let j = 0; j <= 3; j++) slab(k, f, 0, f.L, 4.1 + j * 3.77, 4.45 + j * 3.77, 0, .24, '#8a6340');
}
export function omni(F, S) {
  const { k } = F, blue = { wall: '#8fa0a8', glass: '#5d8fb0', refl: .9, bay: 1.7, floor: 3.35, win: [.92, .82], recess: .05, bars: [0, 0], metal: .7 }, grey = { wall: '#b4b8b8', glass: '#4d6678', refl: .75, bay: 3.4, floor: 3.35, win: [.62, .8], recess: .24, bars: [1, 0], metal: .2 }, top = 74.9, pod = 13.4, stone = '#a9aaa5';
  const street = f => f.n[1] > .9 && f.p(0)[1] > -19, black = { wall: '#1b1f21', glass: '#4a606b', refl: .7, bay: 1.9, floor: 4.3, win: [.93, .9], recess: .08, bars: [0, 0], metal: .5 };
  for (const r of Object.values(OMNI)) footing(k, r, '#77756f');
  for (const [ring, a, b] of [[OMNI.west, blue, grey], [OMNI.east, grey, blue]]) {
    sheer(ring, street, k, 0, 5, { ...black, floor: 5 }); for (const [i, f] of edges(ring, .02).entries()) k.wall(f.a, f.b, 5, top, f.L > 14 && Math.abs(f.n[0]) > .7 === (ring === OMNI.west) ? a : b, 0, i + 2);
    k.roof(ring, top, { floor: '#9da19f', wall: '#8fa0a8', height: 1.4, coping: '#c6cccd' }); k.prism(inset(ring, ring === OMNI.east ? 2.2 : 4.4), top, top + 4.5, '#7f8a8f', '#9da19f');
    if (k.lod < 2) for (const f of edges(ring, 9)) k.fins(f.a, f.b, 5, top + 1.4, { every: k.lod ? 10.2 : 5.1, w: .3, out: .34, colour: '#c3c8c8' });
  }
  for (const [ring, h] of [[OMNI.low, pod], [OMNI.mid, pod]]) { sheer(ring, street, k, 0, h, black); k.roof(ring, h, { floor: '#8f958f', wall: '#1b1f21', height: 1, coping: '#2c3133' }); }
  k.prism(OMNI.back, 0, 28, grey, '#9da19f');
  for (const r of [OMNI.west, OMNI.low, OMNI.mid, OMNI.east]) for (const f of edges(r, 4).filter(street)) {
    const hard = r === OMNI.west || r === OMNI.east, n = Math.max(2, Math.round(f.L / 6.8)), W = f.L / n, list = [];
    for (let i = 0; i < n; i++) list.push([i * W + .3, (i + 1) * W - .3, hard ? i % 2 ? cafe : bar('#ffc98a', '#31484f') : i % 3 === 1 ? lobby('#7a5a42', 2) : lobby('#a9784c', 1), i % 2 || n < 3 ? (i + .5) * W : 0, { seed: 60 + i, cols: 4 }]);
    rooms(F, f, list, { y1: 4.4, set: -.45 });
    if (!hard) k.wall(f.a, f.b, 4.4, pod, { ...black, floor: 4.5 }, 0, 5);
    if (k.lod > 1) { slab(k, f, 0, f.L, 4.4, 5, -.5, 0, stone); continue; }
    slab(k, f, 0, f.L, 4.4, 5, -.6, .2, hard ? stone : '#1b1f21', { finish: hard ? GRANITE : 0 });
    if (hard) { for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - .5), Math.min(f.L, i * W + .5), 0, 11.6, -.6, .5, stone, { finish: GRANITE, lo: .86 }); slab(k, f, 0, f.L, 10.7, 11.7, 0, .52, stone, { finish: GRANITE }); S.on(f, 'menu', W * .5, -.56, 1.8, 1.2); } else { for (let t = .1; t < f.L; t += k.lod ? 3.4 : 1.7) slab(k, f, t, t + .14, 4.9, pod + .5, 0, .55, '#15181a'); for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - .22), Math.min(f.L, i * W + .22), 0, 4.5, -.6, .1, '#1b1f21', { top: false }); }
  }
  if (k.lod > 1) return;
  const g = frame([226, -12.6], [265, -12.6]); slab(k, g, 0, 39, 4.9, 5.7, -4.9, 0, '#1b1f21', { rear: true }); quad(k, [g.at(.3, -4.7, 4.88), g.at(38.7, -4.7, 4.88), g.at(38.7, -.2, 4.88), g.at(.3, -.2, 4.88)], [tone(k, '#a5744a')], [0, -1, 0]);
  for (const t of [2, 13.6, 25.4, 37]) slab(k, g, t - .3, t + .3, 0, 4.9, -1, -.4, stone, { rear: true, finish: GRANITE, top: false }); S.on(g, 'omni', 19.5, .03, 5.32, 7.2);
}
export function westin(F, S) {
  const { k } = F, stone = '#a7a59d', rough = { wall: stone, finish: GRANITE, glass: '#3f7d80', refl: .75, bay: 6, floor: 5.6, win: [.7, .78], recess: .3, bars: [3, 2] }, high = 11.2, street = f => f.n[1] < -.9 && f.p(0)[1] < 19 && f.L > 20;
  for (const r of Object.values(WESTIN)) footing(k, r, '#77756f');
  k.prism(WESTIN.tower, 0, 51.5, (i, p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 50 ? { wall: '#a3a49f', glass: '#47757c', refl: .7, bay: 3.5, floor: 3.4, win: [.62, .56], recess: .2, bars: [1, 0], metal: .1 } : { wall: '#8fa3a5', glass: '#4b848c', refl: .88, bay: 1.8, floor: 3.4, win: [.92, .8], recess: .08, bars: [0, 0], metal: .5 }, false);
  k.roof(WESTIN.tower, 51.5, { floor: '#9da19f', wall: '#a3a49f', height: 1.3, coping: '#c9cac5' }); k.prism(inset(WESTIN.tower, 4), 51.5, 55.5, '#84908f', '#9da19f');
  let along = 0; for (const f of edges(WESTIN.podium, .02)) { if (street(f)) continue; k.wall(f.a, f.b, 0, high, f.L < 9 ? { ...rough, glass: '#3f8488', bay: 2.1, win: [.9, .88], recess: .1, bars: [0, 1], fit: false } : rough, along, 4); along += f.L; }
  k.cap(WESTIN.podium, high, '#a9aaa4');
  for (const f of edges(WESTIN.podium, .5)) if (k.lod < 2 && f.p(0)[1] < 62) { slab(k, f, -.06, f.L + .06, high - .6, high + .9, -.1, .4, '#bdbab0', { finish: GRANITE, rear: true }); slab(k, f, -.06, f.L + .06, 5.2, 5.6, 0, .22, '#bdbab0', { finish: GRANITE }); }
  for (const f of edges(WESTIN.podium, 20).filter(street)) {
    const n = 7, W = f.L / n, list = []; for (let i = 0; i < n; i++) list.push([i * W + .55, (i + 1) * W - .55, i === 3 ? lobby('#8f6844', 2) : i > 4 ? bar('#ff9a5a', '#7b2f2a') : cafe, i === 3 || i === 5 ? (i + .5) * W : 0, { seed: 80 + i, cols: 4 }]);
    rooms(F, f, list, { y1: 4.6, set: -.5, bar: '#41575a' }); k.wall(f.a, f.b, 4.6, high, { ...rough, bay: W, floor: high - 4.6, win: [.72, .72] }, 0, 6);
    if (k.lod > 1) continue;
    slab(k, f, 0, f.L, 4.6, 5.3, -.62, .1, stone, { finish: GRANITE }); for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - .62), Math.min(f.L, i * W + .62), 0, high - .3, -.62, .3, stone, { finish: GRANITE, lo: .84, top: false });
    for (let i = 0; i < 3; i++) slab(k, f, 3 * W - .6 - i * .1, 4 * W + .6 + i * .1, 0, .42 - i * .14, .3, 1 + i * .38, '#b6b3aa', { finish: GRANITE });
    slab(k, f, 3 * W - .5, 4 * W + .5, 4.1, 4.4, 0, 2.6, '#3f5658', { rear: true }); S.on(f, 'westin', 3.5 * W, .36, 5.95, 3.4); S.on(f, 'laugh', 5.5 * W, .36, 6.3, 2.5); S.on(f, 'menu', 1.4 * W, -.6, 1.9, 1.3);
  }
  if (k.lod < 2) { const f = edges(WESTIN.tower, 12).find(f => f.n[1] < -.9); if (f) S.on(f, 'westin', f.L / 2, .12, 48.6, 9); }
}
export function warehouse(F, S) {
  const { k } = F, top = 31.4, floors = 8, H = top / floors, c = '#c9c6bb', ink = '#2f5f9e', front = f => f.n[1] < -.9;
  const big = { wall: c, finish: CONCRETE, glass: '#3f5159', refl: .6, floor: H, win: [.82, .5], recess: .22, bars: [2, 0] }, small = { ...big, win: [.46, .5], bars: [0, 0] };
  footing(k, WAREHOUSE, '#85827a');
  for (const [e, f] of edges(WAREHOUSE).entries()) {
    const n = Math.round(f.L / 6), W = f.L / n, street = front(f), mid = Math.round(n / 2), deep = i => street && (i === mid - 4 || i === mid + 4 || i === 3 || i === n - 4);
    for (let i = 0; i < n; i++) {
      const a = i * W, m = a + W * .68, b = a + W, y0 = street && i === mid ? H : 0; 
      if (deep(i)) { k.wall(f.p(a), f.p(b), 0, top, { ...big, bay: W, win: [.84, .84], recess: .7, glass: '#33454f', bars: [1, 1] }, 0, i + 2); if (k.lod < 2) for (let j = 1; j < floors; j++) { slab(k, f, a + W * .08, a + W * .13, j * H + .3, (j + 1) * H - .3, 0, .05, ink, { left: false, right: false }); slab(k, f, a + W * .08, b - W * .08, (j + 1) * H - .48, (j + 1) * H - .3, 0, .05, ink, { left: false, right: false }); } continue; }
      k.wall(f.p(a), f.p(m), y0, top, { ...big, bay: m - a }, 0, i % 9 + 2); k.wall(f.p(m), f.p(b), y0, top, { ...small, bay: b - m }, 0, i % 7 + 3);
      if (!k.lod && street && (!k.mobile || i % 1 === 0)) for (let j = y0 ? 1 : 0; j < (k.mobile ? 4 : floors); j++) for (const [u, v, s] of [[a, m, .82], [m, b, .46]]) { const q = (u + v) / 2, r = (v - u) * s / 2, y = (j + .5) * H, h = H * .25, d = .34; for (const x of [-1, 1]) for (const z of [-1, 1]) quad(k, [f.at(q + x * r, .012, y + z * h), f.at(q + x * (r - d), .012, y + z * h), f.at(q + x * (r - d * .3), .012, y + z * (h - d * .3)), f.at(q + x * r, .012, y + z * (h - d))], [tone(k, c)], [f.n[0], 0, f.n[1]], CONCRETE); }
    }
    if (k.lod < 2) { for (let j = 1; j < floors; j++) if (!k.lod || j % 2) slab(k, f, 0, f.L, j * H - .07, j * H + .07, 0, .06, '#aeaba0', { left: false, right: false }); slab(k, f, -.1, f.L + .1, top - .2, top + .9, -.2, .16, '#b9b6ab', { finish: CONCRETE, rear: true }); }
    if (!street) continue;
    const a = mid * W; rooms(F, f, [[a + .3, a + W - .3, lobby('#8d9aa5', 1), a + W / 2, { seed: 91 }]], { y1: H - .5, set: -.5, transom: 2.7 }); slab(k, f, a, a + W, H - .5, H, -.6, 0, c, { finish: CONCRETE }); for (const t of [a, a + W - .3]) slab(k, f, t, t + .3, 0, H - .5, -.6, .02, c, { finish: CONCRETE });
    if (k.lod > 1) continue;
    const x0 = a + W / 2 - 4.2, x1 = x0 + 8.4; slab(k, f, x0, x1, 3.05, 3.75, 0, 3.5, ink, { rear: true }); S.on(f, 'n495', a + W / 2, 3.53, 3.4, 5.2); for (const t of [x0 + .2, x1 - .2]) slab(k, f, t - .09, t + .09, 0, 3.05, 3.1, 3.3, '#17191a', { rear: true });
    for (let i = 0; i < 3; i++) slab(k, f, a - .4 - i * .32, a + W + .4 + i * .32, 0, .45 - i * .15, 0, 1.3 + i * .36, '#bab7ad', { finish: CONCRETE }); for (const t of [a - .2, a + W + .2]) { beam(k, f.at(t, .1, 1.4), f.at(t, 1.2, 1.4), .055, '#17191a'); beam(k, f.at(t, 1.2, 1.4), f.at(t, 2.1, .95), .055, '#17191a'); for (const [o, y] of [[1.2, 1.4], [2.1, .95]]) beam(k, f.at(t, o, 0), f.at(t, o, y), .05, '#17191a'); }
  }
  k.cap(WAREHOUSE, top, '#a9a8a1'); const f = frame([WAREHOUSE[1][0], 34], [WAREHOUSE[0][0], 34]); if (k.lod < 2) for (const t of [22, 70, 118]) k.box(...f.p(t, 0), 9, 6, top, top + 3.4, '#9b998f', { finish: CONCRETE });
}
