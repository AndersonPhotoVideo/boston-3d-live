import { SURF, beam, tidy, inset } from './kit.js';
import { PURCHASE } from './atlantic-plan.js';
import { frame, slab, quad, tone, shop as open, lobby as foyer, cafe as coffee, office as desks } from './cambridge-parts.js';

const { GRANITE, CONCRETE, ASHLAR, SHRUB, LACQUER } = SURF;
const C = Math.cos(PURCHASE.turn), D = Math.sin(PURCHASE.turn), [X, Z] = PURCHASE.at, local = ([x, z]) => [(x - X) * C + (z - Z) * D, (z - Z) * C - (x - X) * D], world = ([x, z]) => [X + x * C - z * D, Z + x * D + z * C];
export const TOWER = [[210.6, -384.1], [186.5, -372.2], [180.6, -354.4], [230, -337.7], [253.3, -347.6], [257.7, -366.9]].map(local);
export const ATRIUM = [[215.7, -385.7], [239.4, -396.2], [245, -399], [259.9, -369.5], [257.2, -368.2], [215.9, -383.1]].map(local);
export const WING = [[176.1, -384.3], [226.5, -401.5], [238.1, -398.7], [239.4, -396.2], [215.7, -385.7], [210.6, -384.1], [186.5, -372.2], [180.6, -354.4], [166.4, -358.9]].map(local);
export const FEDERAL = [[227, -452.8], [194.4, -470.5], [195.1, -483.7], [216.9, -495.9], [243.4, -481.5], [247.9, -468.3]].map(local);
export const HOTEL = [[85.2, 14.2], [151.6, 14.3], [158.8, 79.1], [142.8, 87.3], [131.3, 92.9], [122.4, 99.4], [102.2, 115.6], [84.8, 98.7], [83.5, 87.1], [88.4, 82.7]];

export const edges = (r, least = 1) => tidy(r).map((p, i, a) => frame(p, a[(i + 1) % a.length])).filter(f => f.L > least);
export const snug = theme => q => {
  const lo = q.a + .08, hi = q.b - .08;
  theme({ ...q, crate: (t, d, w, ...rest) => { const a = Math.max(lo, t - w / 2), b = Math.min(hi, t + w / 2); if (b - a > w * .2) q.crate((a + b) / 2, d, b - a, ...rest); }, s: { ...q.s, on: (f, name, t, o, y, w, flip) => { if (t - w / 2 > lo && t + w / 2 < hi) q.s.on(f, name, t, o, y, w, flip); } } });
};
const cafe = snug(coffee), lobby = (...o) => snug(foyer(...o)), office = tint => snug(desks(tint));
const near = (f, at, d) => { const [x, z] = local(at); const m = f.p(f.L / 2); return Math.hypot(m[0] - x, m[1] - z) < d; };
const footing = (k, r, c) => k.prism(r, -.17, 0, c, false);
export const steps = (k, f, a, b, n, colour) => { for (let i = 0; i < n; i++) slab(k, f, a - (n - i) * .1, b + (n - i) * .1, 0, .16 * (i + 1), 0, .36 * (n - i), colour, { finish: GRANITE, lo: .86 }); };

export function financial(F, S) {
  const { k } = F, top = 177, rise = 3.85, base = 9.25, alu = '#c2c8ca', low = '#aeb3b2', hand = k.mobile ? 9 : 16;
  const ribbon = { wall: alu, glass: '#3c5160', refl: .55, bay: 1.55, floor: rise, win: [.95, .5], recess: .12, bars: [0, 0], metal: .3 };
  for (const r of [TOWER, ATRIUM, WING]) footing(k, r, '#8b8d8a');
  k.prism(TOWER, 0, base, { wall: low, finish: CONCRETE, glass: '#3d6a66', refl: .6, bay: 5.2, floor: base / 2, win: [.84, .66], recess: .34, bars: [3, 0] }, false);
  k.prism(TOWER, base, top - 7.4, ribbon, false); k.prism(TOWER, top - 7.4, top, { wall: alu, glass: '#4a5458', refl: .2, bay: 1.55, floor: 3.7, win: [.9, .24], recess: .2, bars: [0, 0], metal: .3 }, false);
  k.roof(TOWER, top, { floor: '#90948f', wall: alu, height: 1.3, coping: '#d5d9da' }); k.prism(inset(TOWER, 11), top, top + 6, '#8a9092', '#9da2a1');
  if (k.lod < 2) for (const f of edges(TOWER, 4)) for (let j = 0; j < (k.lod ? 5 : hand); j++) slab(k, f, -.1, f.L + .1, base + (j - .25) * rise, base + (j + .25) * rise, 0, .13, alu, { lo: .9 });
  const eave = 25, tip = 28, pane = { wall: '#dbe2df', glass: '#4c8a74', refl: .5, bay: 4, floor: 3.9, win: [.965, .95], recess: .05, bars: [1, 0], metal: .5 };
  k.prism(ATRIUM, 4.6, eave, pane, false);
  const lid = ATRIUM.map((p, i) => i === 2 ? local([242.6, -396.2]) : i === 3 ? local([257.3, -369.2]) : i === 1 ? local([238.6, -393.6]) : p);
  k.loft(ATRIUM, eave, lid, tip, '#8fb5a4'); k.cap(lid, tip, '#a9bdb8');
  k.prism(WING, 0, 10.4, { wall: low, finish: CONCRETE, glass: '#35595c', refl: .6, bay: 4.4, floor: 5.2, win: [.8, .68], recess: .36, bars: [2, 0] }, '#9a9d99'); k.roof(WING, 10.4, { floor: '#9a9d99', wall: low, height: .9, finish: CONCRETE, coping: '#c9ccca' });
  for (const f of edges(ATRIUM, 2)) {
    const broad = f.L > 30 && near(f, [252.4, -384.2], 3);
    if (!broad) { k.wall(f.a, f.b, 0, 4.6, { wall: low, finish: CONCRETE, blank: true }); continue; }
    const n = 8, W = f.L / n;
    for (let i = 0; i < n; i++) { const a = i * W + .22, b = (i + 1) * W - .22; if (k.lod > 1) slab(k, f, a, b, 0, 4.4, -.7, -.5, '#55706c', { top: false }); else open(F, f, a, b, { y1: 4.3, set: -.5, depth: 7, plinth: .1, transom: 3.1, cols: 3, bar: '#dbe2df', theme: i === 1 || i === 6 ? cafe : lobby('#a9784c', i % 2), seed: 70 + i, wall: '#d8d3c6', back: '#9fb3a6', floor: '#a39f94', doors: i === 3 || i === 4 ? [(a + b) / 2] : [] }); }
    slab(k, f, 0, f.L, 4.3, 4.75, -.6, .2, '#d3d9d6');
    if (k.lod > 1) continue;
    k.fins(f.a, f.b, 4.7, eave, { every: W, w: .16, out: .2, colour: '#e3e8e5' }); for (let y = 8.5; y < eave + .3; y += 3.9) slab(k, f, 0, f.L, y - .07, y + .07, 0, .16, '#e3e8e5');
    for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - .24), Math.min(f.L, i * W + .24), 0, 4.6, -.6, .24, '#b9bebb', { finish: CONCRETE, top: false, lo: .84 });
    slab(k, f, 2.9 * W, 5.1 * W, 3.5, 3.72, .1, 2.6, '#cfd6d3', { rear: true }); S.on(f, 'onefin', 4 * W, 2.64, 3.98, 7.4); steps(k, f, 2.9 * W, 5.1 * W, 1, '#aba79d');
  }
  if (k.lod > 1) return;
  for (const f of edges(TOWER, 4).filter(f => near(f, [255.5, -357.3], 3))) { slab(k, f, 1, f.L - 1, 0, .05, .1, 3.4, '#a5a49c', { finish: GRANITE, lo: .86 }); const south = Math.hypot(f.a[0] - TOWER[4][0], f.a[1] - TOWER[4][1]) < 1, flip = t => south ? t : f.L - t; for (const [t, w] of [[2.2, 2.6], [f.L - 4, 4.4]]) hedge(k, f.p(flip(t), 1.5), w, 1.3, Math.atan2(f.u[1], f.u[0]), '#8f918c', .05); }
}
export function hedge(k, [x, z], w, d, rot, colour = '#8b8f8d', y = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), n = Math.max(2, Math.round(w / (k.lod ? 1.2 : .62))), green = ['#4c6b38', '#567842', '#47663a', '#5f7f45'], R = i => { const v = Math.sin(x * 12.9 + z * 7.3 + i * 41.7) * 4375.5; return v - Math.floor(v); };
  k.box(x, z, w, d, y, y + .6, colour, { rot, finish: CONCRETE }); k.box(x, z, w + .1, d + .1, y + .52, y + .62, colour, { rot, finish: CONCRETE });
  for (let i = 0; i < n; i++) { const W = (w - .16) / n, t = (i + .5) * W - (w - .16) / 2, e = (R(i) - .5) * .05; k.box(x + t * c - e * s, z + t * s + e * c, W + .03, d - .2, y + .6, y + 1 + R(i + 9) * .1, green[R(i + 3) * 4 | 0], { rot, finish: SHRUB }); if (!k.lod) k.dome(x + t * c, z + t * s, W * .56, y + .93 + R(i + 9) * .1, .16, green[R(i + 5) * 4 | 0], { rz: d * .4, rot: -rot, seg: 7, rings: 2, finish: SHRUB }); }
}
export function federal(F, S) {
  const { k } = F, top = 58.2, dark = '#524f4c', seam = '#262422', rim = '#77736d', mid = FEDERAL.reduce((a, p) => [a[0] + p[0] / 6, a[1] + p[1] / 6], [0, 0]), core = FEDERAL.map(p => [mid[0] + (p[0] - mid[0]) * .7, mid[1] + (p[1] - mid[1]) * .7]), skirt = 14.6, first = 19.2;
  footing(k, FEDERAL, '#a39a8a');
  k.prism(core, 0, 8.6, { wall: dark, finish: LACQUER, blank: true }, false); k.loft(core, 8.6, FEDERAL, skirt, '#5d5a56', LACQUER);
  k.prism(FEDERAL, skirt, first, { wall: '#8a867e', finish: CONCRETE, glass: '#a7c0ce', refl: .55, bay: 2.45, floor: first - skirt, win: [.5, .36], recess: .34, bars: [0, 0] }, false);
  k.prism(FEDERAL, first, top, { wall: '#7d7a73', glass: '#7393a5', refl: .84, bay: 1.3, floor: 3.9, win: [.93, .56], recess: .14, bars: [0, 0], metal: .1 }, false);
  k.roof(FEDERAL, top, { floor: '#85847f', wall: dark, height: 1.1, coping: '#403e3a' }); k.prism(inset(FEDERAL, 9), top, top + 5, '#55534f', '#77756f');
  if (k.lod > 1) return;
  for (const f of edges(FEDERAL, 6)) { k.fins(f.a, f.b, first - .3, top + .4, { every: k.lod ? 9.8 : 4.9, w: .2, out: .32, colour: '#262624' }); slab(k, f, -.05, f.L + .05, first - .5, first + .1, 0, .14, dark, { finish: LACQUER }); if (!k.lod) for (let j = 1; j < 7; j++) slab(k, f, 0, f.L, first + j * 3.9 - .86, first + j * 3.9 + .86, 0, .1, '#7d7a73', { lo: .9 }); }
  const faces = edges(core, 5), door = local([237, -460]), gap = f => { const m = f.p(f.L / 2); return Math.hypot(m[0] - door[0], m[1] - door[1]); }, front = faces.reduce((a, f) => gap(f) < gap(a) ? f : a);
  for (const f of faces) for (const t of [.5, f.L - .5]) slab(k, f, t - .5, t + .5, 0, 8.6, 0, .12, rim, { finish: LACQUER, lo: .9 });
  for (const f of faces) { slab(k, f, .9, f.L - .9, 0, .5, 0, .07, rim, { finish: LACQUER }); slab(k, f, 0, f.L, 8.3, 8.6, 0, .09, rim, { finish: LACQUER }); if (k.lod) continue; const n = Math.round((f.L - 2) / 2.1), w = (f.L - 2) / n; for (let i = 1; i < n; i++) slab(k, f, 1 + i * w - .018, 1 + i * w + .018, .5, 8.3, 0, .045, seam); for (let y = 2.1; y < 8; y += 1.56) slab(k, f, 1, f.L - 1, y - .016, y + .016, 0, .045, seam); }
  const L = front.L; slab(k, front, L * .62, L * .62 + 2, 1.4, 6.6, .02, .1, '#1d1d1c'); if (!k.lod) for (let y = 1.6; y < 6.5; y += .36) slab(k, front, L * .62, L * .62 + 2, y, y + .1, .1, .2, '#3a3936');
  const d0 = L * .14, d1 = d0 + 5.4; slab(k, front, d0 - .3, d1 + .3, 0, 4.3, .02, .1, '#2a2b2b'); slab(k, front, d0, d1, .1, 2.9, .1, .14, '#3b5560', { metal: .4 }); for (let i = 0; i <= 4; i++) slab(k, front, d0 + i * 1.35 - .05, d0 + i * 1.35 + .05, 0, 3, .1, .24, '#8f9594'); S.on(front, 'bofa', (d0 + d1) / 2, .2, 3.6, 4.8);
  for (const f of edges(FEDERAL, 20)) { const m = world(f.p(f.L / 2)); if (m[0] + m[1] > -225 || m[1] > -459) for (let i = 0; i < 5; i++) hedge(k, f.p(f.L * (i + 1) / 6, .3), 2.5, 1, Math.atan2(f.u[1], f.u[0])); }
}
export function hotel(F, S) {
  const { k } = F, top = 73.2, pod = 15.6, stone = '#8e9190', glass = { wall: '#8fa3ad', glass: '#4d7f9f', refl: .9, bay: 1.7, floor: 3.4, win: [.93, .84], recess: .05, bars: [0, 0], metal: .6 };
  footing(k, HOTEL, '#8b8a85');
  k.prism(HOTEL, pod, top, glass, false); k.roof(HOTEL, top, { floor: '#8d918f', wall: '#9fb0b8', height: 1.4, coping: '#cdd5d8' }); k.prism(inset(HOTEL, 9), top, top + 4.6, '#8c979c', '#9aa0a0');
  for (const f of edges(HOTEL, 2)) {
    const front = f.n[1] < -.9 && f.L > 50;
    if (!front) { k.wall(f.a, f.b, 0, pod, { wall: stone, finish: ASHLAR, glass: '#2f4048', refl: .6, bay: 5, floor: pod / 3, win: [.6, .5], recess: .3, bars: [1, 0] }, 0, 5); continue; }
    const n = 11, W = f.L / n; k.wall(f.a, f.b, 4.9, pod, { wall: stone, finish: ASHLAR, glass: '#2f4a58', refl: .7, bay: W, floor: (pod - 4.9) / 2, win: [.74, .66], recess: .36, bars: [2, 0] }, 0, 5);
    for (let i = 0; i < n; i++) { const a = i * W + .5, b = (i + 1) * W - .5; if (k.lod > 1) slab(k, f, a, b, 0, 4.4, -.7, -.5, '#4f5a5c', { top: false }); else open(F, f, a, b, { y1: 4.4, set: -.5, depth: 6.4, plinth: .2, transom: 3.1, cols: 3, bar: '#23282a', theme: i > 7 ? cafe : i % 3 ? lobby('#8f6844', i % 2) : office('#35618a'), seed: 120 + i, wall: '#d6c9b2', back: '#8a5a48', floor: '#8d877c', doors: [4, 6, 9].includes(i) ? [(a + b) / 2] : [] }); }
    slab(k, f, 0, f.L, 4.4, 5, -.6, .16, stone, { finish: ASHLAR });
    if (k.lod > 1) continue;
    for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * W - .5), Math.min(f.L, i * W + .5), 0, pod, -.6, .22, stone, { finish: ASHLAR, top: false, lo: .84 });
    slab(k, f, -.1, f.L + .1, pod - .3, pod + .4, -.1, .4, '#b9bdbc', { finish: CONCRETE }); k.fins(f.a, f.b, pod + .4, top + 1, { every: k.lod ? W * 2 : W, w: .22, out: .3, colour: '#c9d3d7' });
    slab(k, f, 3.6 * W, 7.4 * W, 3.7, 4, .1, 3.6, '#3a4246', { rear: true }); for (const t of [3.8, 7.2]) k.cyl(...f.p(t * W, 3.3), .11, .11, 0, 3.7, '#4b5357', { seg: 8 }); S.on(f, 'icon', 5.5 * W, 3.64, 3.85, 7.6);
  }
}
