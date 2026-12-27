import { SURF, tidy, inset, circle } from './kit.js';
import { glassPyramid, hvac } from './prudential.js';
import { front, xyz, slab, pane, archBand, beam, glazed } from './wall-parts.js';

const RING = [[-534.8, 233.0], [-537.3, 200.3], [-617.5, 206.0], [-646.7, 208.3], [-647.1, 201.4], [-657.5, 202.2], [-661.7, 139.8], [-664.2, 102.6], [-658.2, 102.4], [-658.3, 100.8], [-661.3, 101.0], [-662.1, 89.2], [-536.7, 79.3], [-492.9, 75.9], [-491.7, 90.2], [-490.4, 90.2], [-483.8, 183.6], [-492.0, 184.1], [-487.1, 247.7], [-486.2, 259.2]];
const HALL = [[-611, 135], [-545, 135], [-545, 205], [-611, 205]];
const STREET = front([-492.9, 75.9], [-662.1, 89.2]), LONG = STREET.L, DEEP = 13.2;
const ROOF = 18.5, EAVE = 21.2, PEAK = 25.2;
const STONE = '#a59c92', PINK = '#a28174', PALE = '#b8afa3', BRICK = '#b0764f', STEEL = '#2b3136', GLASS = '#5a717d', METAL = '#8f9288', DARK = '#262b2e';
const A = SURF.ASHLAR;
const BANDS = [1.1, 5.9, 8.4, 11.6, 14.6, 17.6];
const IN0 = 17.2, IN1 = 48.5;

const bow = s => s <= IN0 || s >= IN1 ? 0 : -2.6 * Math.sin(Math.PI * (s - IN0) / (IN1 - IN0));

function bay(k, s0, s1, { pier = 1.5, low = 'shop', arch = false } = {}) {
  const f = front(STREET.at(s0, bow(s0)), STREET.at(s1, bow(s1))), L = f.L, m = L / 2, w = L - pier;
  k.wall(f.a, f.b, 0, EAVE, { wall: STONE, finish: A, blank: true });
  glazed(k, f, m, 12.3, w, 7.3, { frame: STEEL, glass: GLASS, bars: [w > 3.6 ? 4 : 2, 5], d: .06, share: .97 });
  if (low === 'shop') {
    glazed(k, f, m, .25, Math.min(w, 3), 5.1, { frame: STEEL, glass: '#46555c', refl: .12, bars: [1, 2], d: .06 });
    glazed(k, f, m, 7.4, Math.min(w, 2), 3.1, { frame: STEEL, glass: GLASS, bars: [0, 0], d: .06 });
  } else if (low === 'office') for (const y of [2, 6.55, 9.3]) for (const e of w > 3 ? [-1, 1] : [0]) glazed(k, f, m + e * w * .27, y, 1.15, 1.75, { frame: STEEL, glass: GLASS, bars: [0, 0], d: .06 });
  if (k.lod > 1) return;
  slab(k, f, m - w / 2, m + w / 2, 0, .34, 19.6, EAVE - .35, STEEL, { metal: true, bottom: true });
  for (const e of [-1, 1]) {
    slab(k, f, m + e * w / 2 - .06, m + e * w / 2 + .06, 0, .3, 12.3, 19.6, STEEL, { metal: true });
    const c = e < 0 ? pier / 4 : L - pier / 4;
    slab(k, f, c - pier / 4, c + pier / 4, 0, .42, 0, EAVE - .2, STONE, { finish: A });
    for (const y of BANDS) slab(k, f, c - pier / 4 - .01, c + pier / 4 + .01, 0, .46, y - .17, y + .17, PINK, { finish: A });
  }
  for (const y of [5.9, 11.6]) slab(k, f, pier / 2, L - pier / 2, 0, .1, y - .17, y + .17, PINK, { finish: A });
  slab(k, f, m - w / 2, m + w / 2, 0, .4, 12.05, 12.3, PALE, { finish: A, bottom: true });
  if (w > 3.6) slab(k, f, m - .1, m + .1, .05, .3, 12.3, 19.6, STEEL, { metal: true });
  if (k.lod || low !== 'office') return;
  for (const y of [2, 6.55, 9.3]) for (const e of w > 3 ? [-1, 1] : [0]) slab(k, f, m + e * w * .27 - .7, m + e * w * .27 + .7, 0, .16, y - .16, y, PALE, { finish: A, bottom: true });
}

function awning(k, s) {
  const f = STREET, w = 1.55, n = [f.n[0], .8, f.n[1]];
  k.poly([xyz(f, s - w, .45, 3.5), xyz(f, s + w, .45, 3.5), xyz(f, s + w, 1.6, 2.75), xyz(f, s - w, 1.6, 2.75)], '#2c4778', 0, n);
  k.poly([xyz(f, s - w, .45, 3.48), xyz(f, s + w, .45, 3.48), xyz(f, s + w, 1.6, 2.73), xyz(f, s - w, 1.6, 2.73)], '#22375c', 0, n.map(v => -v));
  pane(k, f, s - w, s + w, 2.45, 2.75, '#2c4778', { d: 1.6 });
  for (const e of [-1, 1]) k.poly([xyz(f, s + e * w, .45, 3.5), xyz(f, s + e * w, 1.6, 2.75), xyz(f, s + e * w, 1.6, 2.45), xyz(f, s + e * w, .45, 2.45)], '#273f6a', 0, [f.u[0] * e, 0, f.u[1] * e]);
  slab(k, f, s - 1.45, s + 1.45, .4, .85, 3.55, 3.95, '#3b3a34');
  if (!k.lod) for (let i = 0; i < 7; i++) { const [x, z] = f.at(s - 1.2 + i * .4, .64); k.dome(x, z, .25, 3.88, .34 + (i * 7 % 5) * .06, ['#3c5a35', '#4c6b3e', '#34502f'][i % 3], { seg: 7, rings: 3 }); }
}

const words = (text, colour = '#e9dfc4', font = 'Georgia, serif') => (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = colour; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 ${h * .74}px ${font}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${h * .1}px`;
  ctx.fillText(text, w / 2, h * .54, w * .96);
};

function canopy(k) {
  const f = STREET, a = 19.5, b = 46.5, n = k.lod ? 5 : 10, reach = 7.4, P = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = Math.sin(t * Math.PI / 2); P.push([-1.8 + (reach + 1.8) * t, 10.6 - 5.8 * (1 - Math.cos(t * Math.PI / 2)) - x * .2]); }
  for (let i = 0; i < n; i++) {
    const [d0, y0] = P[i], [d1, y1] = P[i + 1], out = y0 - y1, up = d1 - d0, N = [f.n[0] * out, up, f.n[1] * out];
    k.poly([xyz(f, a, d0, y0), xyz(f, b, d0, y0), xyz(f, b, d1, y1), xyz(f, a, d1, y1)], i % 2 ? '#8d9a9b' : '#828f91', 0, N);
    k.poly([xyz(f, a, d0, y0 - .06), xyz(f, b, d0, y0 - .06), xyz(f, b, d1, y1 - .06), xyz(f, a, d1, y1 - .06)], '#c0c9c8', 0, N.map(v => -v));
  }
  slab(k, f, a - .2, b + .2, reach - .1, reach + .16, 4.05, 4.85, STEEL, { metal: true, bottom: true });
  if (k.lod > 1) return;
  const ribs = k.lod ? 9 : 18;
  for (let j = 0; j <= ribs; j++) {
    const s = a + (b - a) * j / ribs;
    for (let i = 0; i < n; i++) beam(k, xyz(f, s, P[i][0], P[i][1] + .05), xyz(f, s, P[i + 1][0], P[i + 1][1] + .05), .11, '#394347', { metal: true });
  }
  if (!k.lod) for (let i = 1; i < n; i++) slab(k, f, a, b, P[i][0] - .04, P[i][0] + .04, P[i][1] + .02, P[i][1] + .1, '#4a555a', { metal: true });
  for (const s of [a, b]) {
    const e = s === a ? -1 : 1;
    for (let i = 0; i < n; i++) if (P[i][0] > -1.5) k.poly([xyz(f, s, P[i][0], 4.9), xyz(f, s, P[i + 1][0], 4.9), xyz(f, s, P[i + 1][0], P[i + 1][1]), xyz(f, s, P[i][0], P[i][1])], '#50656e', 0, [f.u[0] * e, 0, f.u[1] * e], true);
    if (!k.lod) for (const y of [6.4, 7.9]) { const i = P.findIndex(p => p[1] < y); beam(k, xyz(f, s + e * .04, -.8, y), xyz(f, s + e * .04, P[Math.max(1, i)][0], y), .08, STEEL, { metal: true }); }
  }
  for (const s of [a + .6, a + 9, b - 9, b - .6]) { const [x, z] = f.at(s, reach - .7); k.cyl(x, z, .2, .2, 0, 4.4, STEEL, { seg: 12, metal: true }); k.cyl(x, z, .34, .34, 0, .5, STONE, { seg: 12 }); }
  k.sign(...xyz(f, a + 6.4, reach + .2, 4.46), 10.6, .56, f.n, words('HYNES CONVENTION CENTER'), { px: 1024, glow: .7 });
  if (!k.mobile || !k.lod) k.bulbs(Array.from({ length: 8 }, (_, i) => [...xyz(f, a + 2 + i * 3.3, 3.2, 4.9 + .9), '#ffe2b0']), .11, 2);
  const g = front(f.at(24, bow(33) + .5), f.at(42, bow(33) + .5)), step = g.L / 6;
  for (let i = 0; i < 6; i++) {
    glazed(k, g, step * (i + .5), 0, step - .2, 4.4, { frame: '#77684c', glass: '#4d5c60', refl: .12, bars: [1, 1], d: .02 });
    slab(k, g, step * i - .14, step * i + .14, 0, .24, 0, 4.6, STONE, { finish: A });
    slab(k, g, step * (i + .5) - .06, step * (i + .5) - .02, .1, .2, .9, 1.6, '#c7a664', { metal: true }); slab(k, g, step * (i + .5) + .02, step * (i + .5) + .06, .1, .2, .9, 1.6, '#c7a664', { metal: true });
  }
  slab(k, g, -.2, g.L + .2, -.6, .3, 4.4, 4.9, STONE, { finish: A, bottom: true });
}

function endWall(k, f) {
  const L = f.L, m = L / 2, w = 5.8, rise = PEAK - EAVE;
  k.wall(f.a, f.b, 0, EAVE, { wall: STONE, finish: A, blank: true });
  k.poly([xyz(f, 0, 0, EAVE), xyz(f, L, 0, EAVE), xyz(f, m, 0, PEAK - .1)], DARK, 0, [f.n[0], 0, f.n[1]]);
  glazed(k, f, m, 12.3, w, 8.3, { frame: STEEL, glass: GLASS, bars: [4, 6], d: .06, share: .97 });
  if (k.lod > 1) return;
  for (const c of [.75, L - .75]) { slab(k, f, c - .75, c + .75, 0, .45, 0, EAVE - .1, STONE, { finish: A }); for (const y of BANDS) slab(k, f, c - .76, c + .76, 0, .5, y - .17, y + .17, PINK, { finish: A }); }
  for (const e of [-1, 1]) slab(k, f, m + e * (w / 2 + .2) - .2, m + e * (w / 2 + .2) + .2, 0, .3, 12.3, 20.6, STEEL, { metal: true });
  slab(k, f, m - 3.4, m + 3.4, 0, .4, 20.6, 21.2, STEEL, { metal: true, bottom: true });
  slab(k, f, 1.5, L - 1.5, 0, .3, 11.5, 11.85, PINK, { finish: A, bottom: true });
  for (const e of [-1, 1]) for (const d of [.15, 1.45]) beam(k, xyz(f, m + e * (m + 1.2), d, EAVE - .1), xyz(f, m, d, PEAK - .05), .34, STEEL, { metal: true });
  for (const s of [m - 3.4, m, m + 3.4]) slab(k, f, s - .1, s + .1, .05, .3, EAVE, PEAK - .3 - rise * Math.abs(s - m) / m, STEEL, { metal: true });
  const r = 2.1, spring = 6.4;
  k.poly([xyz(f, m - r, .05, 0), xyz(f, m + r, .05, 0), ...Array.from({ length: 11 }, (_, i) => xyz(f, m + Math.cos(i / 10 * Math.PI) * r, .05, spring + Math.sin(i / 10 * Math.PI) * r))], DARK, 0, [f.n[0], 0, f.n[1]]);
  glazed(k, f, m, 0, 3.8, 3.1, { frame: '#77684c', glass: '#5c5545', refl: .1, bars: [3, 0], d: .1 });
  glazed(k, f, m, 3.3, 3.8, 3.2, { frame: STEEL, glass: GLASS, bars: [3, 2], d: .1 });
  archBand(k, f, m, spring, r, r + .75, 0, .4, PALE, { finish: A, seg: 14 });
  for (const e of [-1, 1]) slab(k, f, m + e * (r + .37) - .37, m + e * (r + .37) + .37, 0, .4, 0, spring, PALE, { finish: A });
}

function wing(k) {
  const f = STREET, rise = PEAK - EAVE, over = 1.5, far = front(f.at(LONG, -DEEP), f.at(0, -DEEP));
  const cuts = [[0, 4.3, 'shop', 1.7], [4.3, 8.6, 'shop', 1.4], [8.6, 12.9, 'shop', 1.4], [12.9, IN0, 'shop', 1.7]];
  for (let i = 0; i < 6; i++) cuts.push([IN0 + (IN1 - IN0) * i / 6, IN0 + (IN1 - IN0) * (i + 1) / 6, 'none', 1.7]);
  const n = 27, step = (LONG - IN1) / n;
  for (let i = 0; i < n; i++) cuts.push([IN1 + step * i, IN1 + step * (i + 1), i > n - 4 ? 'shop' : 'office', 1.4]);
  for (const [a, b, low, pier] of cuts) bay(k, a, b, { low, pier });
  k.wall(far.a, far.b, ROOF, EAVE, { wall: STONE, finish: A, blank: true });
  for (const [s0, s1] of [[IN0, IN1]]) k.poly([xyz(f, s0, 0, EAVE), xyz(f, s1, 0, EAVE), xyz(f, s1, -2.7, EAVE), xyz(f, s0, -2.7, EAVE)], DARK, 0, [0, -1, 0]);
  const m = -DEEP / 2, half = DEEP / 2 + over, y0 = EAVE - rise * over / (DEEP / 2);
  for (const e of [-1, 1]) {
    const P = (d, y) => [xyz(f, -over, m + e * d, y), xyz(f, LONG + over, m + e * d, y)], N = [f.n[0] * e * rise, DEEP / 2, f.n[1] * e * rise], [a, b] = P(half, y0), [c, d] = P(0, PEAK);
    k.poly([a, b, d, c], METAL, 0, N, true);
    k.poly([a, b, d, c].map(p => [p[0], p[1] - .22, p[2]]), '#4b4a45', 0, N.map(v => -v));
    k.poly([a, b, [b[0], b[1] - .3, b[2]], [a[0], a[1] - .3, a[2]]], '#a7a69a', 0, [f.n[0] * e, 0, f.n[1] * e], true);
    if (k.lod > 1) continue;
    const seams = k.lod ? 40 : 110;
    if (!k.mobile) for (let i = 0; i <= seams; i++) { const s = -over + (LONG + 2 * over) * i / seams; beam(k, xyz(f, s, m + e * half, y0 + .03), xyz(f, s, m, PEAK + .03), .07, '#7e8178', { metal: true }); }
    if (e > 0) for (const [s] of cuts) { slab(k, f, s - .09, s + .09, -.2, 1.35, y0 - .02, y0 + .24, STEEL, { metal: true, bottom: true }); if (!k.lod) beam(k, xyz(f, s, .4, EAVE - 1.6), xyz(f, s, 1.3, y0 + .1), .12, STEEL, { metal: true }); }
  }
  slab(k, f, -over, LONG + over, m - .2, m + .2, PEAK - .02, PEAK + .16, '#a7a69a', { metal: true });
  for (const [s, e] of [[-over, -1], [LONG + over, 1]]) for (const q of [-1, 1]) beam(k, xyz(f, s, m + q * half, y0 - .1), xyz(f, s, m, PEAK - .1), .34, '#a7a69a', { metal: true });
  endWall(k, front(f.at(0, -DEEP), f.at(0, 0))); endWall(k, front(f.at(LONG, 0), f.at(LONG, -DEEP)));
  if (k.lod < 2) {
    for (const s of [2.15, 6.45, 10.75, 15.05]) awning(k, s);
    const [x, z] = f.at(.9, .75); k.box(x, z, .16, .7, 7, 7.2, STEEL, { rot: f.rot });
  }
}

function sideWall(k, f, y1 = ROOF) {
  const L = f.L, n = Math.max(1, Math.round(L / 10.5)), step = L / n;
  if (L < 3) { k.wall(f.a, f.b, 0, y1, { wall: STONE, finish: A, blank: true }); return; }
  k.wall(f.a, f.b, 0, y1, { wall: BRICK, finish: SURF.BRICK, blank: true });
  if (k.lod > 1) { k.wall(f.at(1, .05), f.at(L - 1, .05), 2, y1 - 2, { wall: BRICK, glass: DARK, refl: .15, bay: step, floor: (y1 - 4) / 3, win: [.42, .7], bars: [2, 2] }); return; }
  for (let i = 0; i <= n; i++) { const s = Math.min(L - .8, Math.max(.8, step * i)); slab(k, f, s - .8, s + .8, 0, .3, 0, y1, STONE, { finish: A }); for (const y of BANDS) slab(k, f, s - .81, s + .81, 0, .34, y - .16, y + .16, PINK, { finish: A }); }
  for (const y of [5.9, 11.6]) slab(k, f, 0, L, 0, .16, y - .35, y + .35, STONE, { finish: A });
  slab(k, f, 0, L, 0, .4, y1 - .5, y1, PALE, { finish: A, bottom: true });
  for (let i = 0; i < n; i++) for (const y of [6.7, 12.4]) {
    const s = step * (i + .5), w = Math.min(4.6, step - 3);
    if (w < 1.4) continue;
    glazed(k, f, s, y, w, 3.9, { frame: STEEL, glass: '#2c3539', refl: .2, bars: [4, 4], d: .06, share: .96 });
    slab(k, f, s - w / 2 - .15, s + w / 2 + .15, 0, .2, y - .2, y, PALE, { finish: A, bottom: true }); slab(k, f, s - w / 2 - .15, s + w / 2 + .15, 0, .2, y + 3.9, y + 4.15, PALE, { finish: A, bottom: true });
  }
  for (let i = 0; i < n; i++) {
    const s = step * (i + .5), w = Math.min(5, step - 3);
    if (w < 1.4) continue;
    if (i % 3 === 1) { pane(k, f, s - w / 2, s + w / 2, 0, 4.3, '#4d5355', { d: .1, metal: true }); if (!k.lod) for (let y = .4; y < 4.2; y += .42) slab(k, f, s - w / 2, s + w / 2, .1, .13, y, y + .05, '#3a4042'); slab(k, f, s - w / 2 - .2, s + w / 2 + .2, 0, .3, 4.3, 4.7, PALE, { finish: A, bottom: true }); }
    else { glazed(k, f, s, .5, w, 3.7, { frame: STEEL, glass: '#46555c', refl: .15, bars: [3, 1], d: .06 }); slab(k, f, s - w / 2 - .15, s + w / 2 + .15, 0, .2, .3, .5, PALE, { finish: A, bottom: true }); }
  }
}

export const hynes = [{
  name: 'Hynes Convention Center', home: 'backbay', outline: [RING], height: 30, error: [.3, 1.4, 4.5],
  build(k) {
    const ring = tidy(RING);
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const edge = p[0] < -600 ? 102.5 : 90.1;
      if (p[1] < edge && q[1] < edge) return;
      sideWall(k, front(p, q));
    });
    k.roof(RING, ROOF, { floor: '#5b5d5d', wall: '#b9a287', height: 1.1, thick: .4 });
    k.prism(HALL, ROOF, 25.3, { wall: BRICK, finish: SURF.BRICK, glass: DARK, refl: .2, bay: 9, floor: 6.8, win: [.4, .45], recess: .3, bars: [3, 1] }, { floor: '#656767', wall: '#b9a287', height: 1 });
    wing(k);
    k.cyl(-521, 107, 12, 12, ROOF, 22.4, '#b5a086', { seg: 28 }); k.cyl(-521, 107, 10.8, 10.8, 22.4, 22.9, '#5d5f5e', { seg: 28 }); k.dome(-521, 107, 6.5, 22.9, 3.4, '#5c7078', { seg: 16, rings: 4 });
    glassPyramid(k, circle(-514, 199, 4.6, 8), ROOF, 22);
    for (const [x, z, w, d] of [[-640, 145, 7, 7], [-628, 176, 9, 5], [-575, 120, 9, 9], [-600, 190, 10, 5], [-560, 195, 6, 6], [-530, 150, 5, 8]]) k.box(x, z, w, d, ROOF, 21.5, '#8e8f8b');
    for (const [x, z] of [[-590, 112], [-570, 108], [-545, 120], [-640, 190], [-560, 112]]) hvac(k, x, z, 4, 4, 2, ROOF);
  },
}, {
  name: 'Hynes entrance canopy', home: 'backbay', outline: [[[-538.5, 71.2], [-508.5, 69], [-508, 77], [-538, 79.2]]], height: 11, open: true, wide: true, error: [.3, 1.4, 4.5],
  walls: [20.1, 28.5, 37.5, 45.9].map(s => STREET.at(s, 6.7)).map(([x, z]) => circle(x, z, .3, 6)),
  build: canopy,
}];
