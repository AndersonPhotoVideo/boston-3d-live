import { SURF, PROFILE, beam, inset } from './kit.js';
import { front, pane, slab } from './theatres-parts.js';
import { balcony, loopSides, windowTrim } from './wharves.js';

const red = '#6b4036', glass = '#38454e', stone = '#a49c8e', green = '#6f9188', roofing = '#c9c8c2', white = '#d9d6cd';
const windows = (wall, bay, floor, win, seed, more = {}) => ({ wall, finish: SURF.BRICK, glass, refl: .3, bay, floor, win, recess: .3, bars: [1, 1], seed, ...more });

const T3 = [[465.4, -558.7], [423.9, -568.3], [424.5, -600], [462.4, -590.5]];
const ALL3 = [[461.1, -605.1], [461.5, -595.5], [458.4, -596.3], [457.1, -593.5], [462.3, -591.5], [465.4, -558.7], [423.9, -568.3], [424.5, -597.3], [429.9, -614.6]];
const LOW3 = [[461.1, -605.1], [461.7, -590.3], [424.5, -599.7], [429.9, -614.6]];
function three(k) {
  const near = k.lod === 0, base = 4.2, wall = 27.2, step = 32.4, top = 37.6, A = inset(T3, 2.7), B = inset(T3, 5.7), fl = (wall - base) / 7;
  loopSides(T3).forEach((f, q) => {
    const n = Math.round(f.L / 3.2);
    k.wall(f.a, f.b, 0, base, { wall: '#5b372f', finish: SURF.BRICK, glass, refl: .3, bay: f.L / n * 2, floor: base, win: [.74, .72], recess: .7, bars: [3, 1], seed: 4 });
    k.wall(f.a, f.b, base, wall, windows(red, f.L / n, fl, [.54, .5], -(q + 3)));
    if (k.lod < 2) {
      for (let j = 0; j <= 7; j += 1) pane(k, f, 0, f.L, base + fl * j - .16, base + fl * j + .14, j % 7 ? '#7f4f43' : stone, { d: .06 });
      for (let i = 0; i <= n; i += 2) { const s = Math.min(f.L - .35, Math.max(.35, f.L * i / n)); near ? slab(k, f, s - .35, s + .35, 0, .28, 0, wall + .9, '#613a31', { finish: SURF.BRICK }) : pane(k, f, s - .35, s + .35, 0, wall, '#613a31', { d: .12 }); }
      if (near) windowTrim(k, f, n, base, fl, 7, .54, .5, '#8a6a5c');
    }
  });
  k.roof(T3, wall, { floor: '#8f8a80', wall: red, height: .9, thick: .35, finish: SURF.BRICK, coping: green });
  k.prism(A, wall, step, { wall: '#8c6a5a', glass, refl: .3, bay: 2.8, floor: 3.2, win: [.76, .7], recess: .15, bars: [2, 0], seed: -5 }, { floor: '#8f8a80', wall: green, height: .8 });
  k.prism(B, step, top, { wall: '#8c6a5a', glass, refl: .3, bay: 2.8, floor: 3.2, win: [.76, .7], recess: .15, bars: [2, 0], seed: -6 }, { floor: roofing, wall: '#8a6152', height: .5 });
  loopSides(T3).forEach((f, q) => {
    const n = k.lod === 2 ? 2 : Math.round(f.L / 5), g = loopSides(B)[q];
    for (let i = 0; i <= n; i++) {
      const s = .25 + (f.L - .5) * i / n, p = f.at(s, -.25), r = g.at((g.L - .3) * i / n + .15, .1);
      if (i === n) continue;
      beam(k, [p[0], wall + .3, p[1]], [r[0], top + .4, r[1]], .42, green, {});
      if (k.lod < 2) { const m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2]; const h = f.at(.25 + (f.L - .5) * (i + 1) / n, -.25), w = g.at((g.L - .3) * (i + 1) / n + .15, .1); beam(k, [m[0], (wall + top) / 2 + .35, m[1]], [(h[0] + w[0]) / 2, (wall + top) / 2 + .35, (h[1] + w[1]) / 2], .26, green, {}); if (near) { const c = f.at(s + (f.L - .5) / n / 2, -2.4); k.box(c[0], c[1], 2.6, .7, wall + 2.7, wall + 3, '#c9a45e', { rot: f.rot }); } }
    }
    k.sweep([g.a, g.b], top + .5, PROFILE.band, green, { closed: false });
  });
  const c = [441.8, -583.5];
  k.box(c[0], c[1], 6.4, 10.6, top, 41.4, white, { rot: -.13 });
  k.box(c[0] - 6.2, c[1] - 3.4, 5.6, 7, top, 40.2, '#b2b1ab', { rot: -.13 });
  if (k.lod < 2) k.box(c[0] + 6.6, c[1] + 2.2, 4.6, 3.8, top, 39.8, white, { rot: -.13 });
  const lh = 17.6;
  loopSides(LOW3).forEach((f, q) => {
    if (q === 1) return;
    const n = Math.max(1, Math.round(f.L / 3.2));
    k.wall(f.a, f.b, 0, lh, windows(red, f.L / n, 3.52, [.54, .5], -(q + 7)));
    windowTrim(k, f, n, 0, 3.52, 5, .54, .5, '#8a6a5c');
  });
  k.roof(LOW3, lh, { floor: '#7d5549', wall: red, height: 1, thick: .35, finish: SURF.BRICK, coping: stone });
  k.box(439.6, -602.6, 12, 5.4, lh, lh + 3.4, '#6d6f6e', { rot: -.26 });
  if (k.lod < 2) for (const [x, z] of [[450, -600.6], [455.5, -599.2], [434, -608], [444, -608.4], [453, -604.4]]) k.box(x, z, 3.4, 1.1, lh, lh + 1.1, near ? '#4d6238' : '#5a6b48', { rot: -.28, finish: SURF.SHRUB });
}

const PT = [[440.7, -361], [448.7, -380.7], [465.6, -375.2], [466.4, -342.6], [451.2, -347.2]], PL = [[467.2, -321.3], [435, -354.2], [440.7, -361], [451.2, -347.2], [466.4, -342.6]];
const PALL = [[467.2, -321.3], [435, -354.2], [440.7, -361], [448.7, -380.7], [465.6, -375.2]];
function prince(k) {
  const base = 6.8, mid = 30.4, top = 37.2, fl = (mid - base) / 7, tan = '#8d8273', br = '#7c4a3c', near = k.lod === 0;
  loopSides(PT).forEach((f, q) => {
    const n = Math.max(2, Math.round(f.L / 2.9)), B = f.L / n;
    k.wall(f.a, f.b, 0, base, windows(br, B * 2, 3.4, [.72, .66], 5, { bars: [2, 0], recess: .45 }));
    k.wall(f.a, f.b, base, mid, { ...windows(tan, B, fl, [.66, .56], -(q + 3)), finish: 0 });
    k.wall(f.a, f.b, mid, top, windows(br, B, (top - mid) / 2, [.58, .56], -(q + 4)));
    if (k.lod === 2) return;
    for (const [a, b] of [[0, B * .3], [f.L - B * .3, f.L]]) near ? slab(k, f, a, b, -.3, .16, base, mid, br, { finish: SURF.BRICK }) : pane(k, f, a, b, base, mid, br, { d: .1, finish: SURF.BRICK });
    for (let i = 1; i < n; i++) near ? slab(k, f, B * i - .2, B * i + .2, 0, .24, base, mid, '#9c9080') : pane(k, f, B * i - .2, B * i + .2, base, mid, '#9c9080', { d: .1 });
    for (let j = 0; j <= 7; j++) pane(k, f, 0, f.L, base + fl * j - .3, base + fl * j + .25, j % 7 ? br : stone, { d: .27 });
    k.sweep([f.a, f.b], top, PROFILE.band, stone, { closed: false });
    if (q === 2) for (let i = 1; i < n; i += 2) for (let j = 1; j < 7; j++) balcony(k, f, B * (i + .5), base + fl * j + .3, 2.4, 1);
  });
  k.roof(PT, top, { floor: roofing, wall: br, height: .9, thick: .35, finish: SURF.BRICK, coping: stone });
  k.box(455.6, -351.6, 4.6, 6, top, 40.8, '#bdbcb6', { rot: -.3 });
  if (k.lod < 2) for (const [x, z] of [[456, -358.4], [452.6, -376.4]]) k.box(x, z, 2.6, 1.8, top, top + 1.5, '#8f908c', { rot: -.1 });
  const h = 11;
  loopSides(PL).forEach((f, q) => {
    if (q === 2 || q === 3) return;
    const n = Math.max(1, Math.round(f.L / 3.2));
    k.wall(f.a, f.b, 0, h, windows(br, f.L / n, h / 3, [.56, .56], -(q + 8)));
    windowTrim(k, f, n, 0, h / 3, 3, .56, .56, stone);
    if (k.lod < 2) k.sweep([f.a, f.b], h, PROFILE.band, stone, { closed: false });
  });
  k.roof(PL, h, { floor: '#b9ab93', wall: br, height: .8, thick: .35, finish: SURF.BRICK, coping: stone });
  if (k.lod < 2) for (const [x, z, w, d] of [[444.6, -347.4, 3, 2.4], [450.9, -341.6, 2, 2], [458.8, -335.6, 3.6, 2.2]]) k.box(x, z, w, d, h, h + 1.7, '#a9a8a2', { rot: .78 });
}

const entry = (name, outline, height, build) => ({ name, home: 'civic', wide: true, ghost: true, outline: [outline], height, error: [.12, .7, 3], build });
export const commercialstreet = [entry('300 Commercial Street', ALL3, 41.6, three), entry('Prince Building', PALL, 41, prince)];
