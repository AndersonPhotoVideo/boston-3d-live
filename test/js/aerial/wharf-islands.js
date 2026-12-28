import { SURF, circle, inside, inset, rng, beam } from './kit.js';
import { bench, shrub, leafOut, path, LAWN, GRANITE } from './park-parts.js';

const PAVE = '#b9b4a8', PALE = '#c9c5ba', STEEL = '#aab2b6', DARK = '#565b5d', BRICKY = '#a8705a';
const SOUTH = [[375, 36.5], [379.5, 36], [383, 34.2], [406, 29.3], [409.9, 30.4], [419.2, 75], [418.4, 76.4], [419.9, 78.2], [420.3, 79.9], [422.9, 92.5], [422.4, 95.4], [424.9, 102.3], [426.1, 109.5], [423.6, 112.5], [394.3, 118.8], [389.6, 109], [384.6, 85], [385.2, 82.8], [383.9, 81.6], [383.1, 78.3], [375.6, 43.5]];
const NORTH = [[338.3, -104.3], [347.6, -99], [363.8, -78.4], [376.6, -58.3], [390.9, -28.7], [401.1, -2.9], [403.9, 6.1], [405.2, 15.3], [395.2, 17.8], [381.3, 20.8], [376.6, 20.6], [372, 22.1], [368.1, 12.7], [361, -8.3], [349.3, -32], [343.1, -42.5], [335.8, -52.9], [314.4, -80.3], [318, -86], [326.6, -96.8], [332.1, -101.1]];
const LAWN_S = [[393.7, 81.4], [415, 76.6], [412.6, 69], [408.8, 60.2], [404, 51.3], [396.4, 40.9], [385.4, 43.4]];
const LAWN_N = [[377.8, 10.6], [371.7, -7.6], [367.6, -18.4], [386.8, -16.6], [389.4, -8.2], [390.7, -1.1], [391.3, 7.9]];
const BEDS_S = [[[404.6, 40.2], [412.4, 38.4], [414.4, 49], [419.6, 74], [417.2, 74.6], [411.6, 57]], [[376.6, 45], [379, 44.4], [380.6, 62.4], [378.2, 63]], [[379, 66], [381.6, 65.4], [384.4, 80], [381.8, 80.6]], [[382.6, 84], [385.2, 83.4], [388.6, 100.6], [386, 101.2]]];
const BEDS_N = [[[382.4, -45.6], [385.2, -45], [394, -26.4], [400.6, -5], [403, 7.6], [397.6, 8.8], [392.4, -13.2]], [[353, -84.6], [355.4, -86], [373.4, -61.8], [371, -60.4]], [[361.2, -4.4], [363.6, -5], [367.4, 9.6], [365.8, 11.4]], [[369.2, -6], [371.6, -6.6], [376.4, 11.6], [374, 12.2]], [[350.4, -34.6], [353, -35.6], [359, -15.4], [357.2, -14.6]]];
const POSTS_S = [[386, 48.4], [387.6, 55.8], [389.2, 63.2], [390.8, 70.6], [392.2, 78], [389.4, 37.2], [396.2, 35.8]];
const RING = [407, 92.9], SUN = [353.4, -60.4];
const SHELLS = [[[354.6, -47.4], [365.3, -53.6], [375, -36.8], [364.2, -30.6]], [[367, -34.6], [379.8, -34.9], [380.1, -21.2], [367, -20.9]]];

export const plant = (k, ring, { curb = .34, step = 1.35, leaves = 13, tones = ['#5b7a40', '#6b8848', '#4d6b3a', '#7a8b4a'], bloom = ['#e9e4d6', '#b96a8b', '#e0c25a'], seed = 1 } = {}) => {
  k.prism(ring, 0, curb, GRANITE, false);
  k.cap(inset(ring, .16), curb + .02, '#4a4033', SURF.GRASS);
  const R = rng(seed * 97 + Math.round(ring[0][0])), t = inset(ring, .55), xs = t.map(p => p[0]), zs = t.map(p => p[1]), gap = k.lod === 0 ? step : step * 1.7;
  if (k.lod > 1) return k.prism(t, curb, curb + .55, { blank: true, wall: tones[0], finish: SURF.SHRUB }, tones[0]);
  let i = 0;
  for (let x = Math.min(...xs) + gap / 2; x < Math.max(...xs); x += gap) for (let z = Math.min(...zs) + gap / 2; z < Math.max(...zs); z += gap) {
    const p = [x + (R() - .5) * gap * .6, z + (R() - .5) * gap * .6], q = R(), w = R();
    if (!inside(p, t)) continue;
    shrub(k, ...p, (.5 + q * .35) * gap / step, .5 + w * .75, tones[i % tones.length], { y: curb, seed: seed + i, leaves, bloom: i % 3 === 0 && !k.mobile ? bloom[(i / 3 | 0) % bloom.length] : null });
    i++;
  }
};

const column = (k, x, z, rot) => {
  k.cyl(x, z, .75, .75, 0, .12, DARK, { seg: 16 });
  const at = d => [x + Math.cos(rot) * d, z + Math.sin(rot) * d];
  for (const s of [-1, 1]) {
    const [a, b] = at(s * .34);
    k.box(a, b, .09, .95, .12, 11.6, STEEL, { rot, metal: true });
    if (k.lod < 2) for (let y = 1.6; y < 11; y += 2.4) k.box(a, b, .12, 1, y, y + .07, DARK, { rot });
  }
  k.box(x, z, .46, .5, .3, 11.2, '#e6ebe9', { rot });
  if (k.lod < 2) for (let y = .8; y < 11.2; y += 1.2) k.box(x, z, .78, .07, y, y + .06, DARK, { rot });
};

export const umbrella = (k, x, z, tone) => {
  k.cyl(x, z, .035, .035, 0, 2.5, DARK, { seg: 6 });
  k.cyl(x, z, 1.45, .06, 2.25, 2.75, tone, { seg: 8 });
  k.cyl(x, z, .42, .42, .7, .74, STEEL, { seg: 12 });
  if (k.lod) return;
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + x, u = x + Math.cos(a) * .85, v = z + Math.sin(a) * .85;
    k.box(u, v, .42, .42, .42, .46, tone, { rot: a });
    k.box(u + Math.cos(a) * .2, v + Math.sin(a) * .2, .05, .42, .46, .86, tone, { rot: a });
    for (const s of [-1, 1]) k.cyl(u + Math.cos(a + s) * .2, v + Math.sin(a + s) * .2, .015, .015, 0, .42, DARK, { seg: 4, cap: false });
  }
};

function south(k) {
  const near = k.lod === 0, mid = k.lod < 2, [cx, cz] = RING;
  k.cap(SOUTH, .03, PAVE, SURF.PAVING);
  k.cap(LAWN_S, .06, LAWN, SURF.GRASS);
  if (mid) path(k, [[401, 40.4], [406.6, 50], [411.6, 60], [415.2, 69], [417.4, 78]], 2.2, .05, PALE, { edge: .1, finish: SURF.CONCRETE });
  BEDS_S.forEach((b, i) => plant(k, b, { seed: i + 1 }));
  for (const [r, y, c, f] of [[10.6, .05, '#8b8983', SURF.PAVING], [10, .07, PALE, SURF.GRANITE], [8.4, .085, BRICKY, SURF.PAVING], [6.2, .1, '#6d6f70', SURF.GRANITE], [4.6, .115, '#8a8c8b', SURF.GRANITE], [3.2, .13, '#5c5f61', SURF.GRANITE], [1.7, .145, '#8a8c8b', SURF.GRANITE]]) k.cap(circle(cx, cz, r, mid ? 40 : 20), y, c, f);
  if (mid) {
    for (const [r, n, h] of [[5.4, 18, 1.5], [3.8, 14, 2.3], [2.3, 9, 3.2], [.01, 1, 4.6]]) for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      k.cyl(x, z, .028, .045, .12, h * .7, '#dcebf0', { seg: 5, cap: false });
      k.cyl(x, z, .045, .075, h * .7, h * .9, '#eef6f8', { seg: 5, cap: false }); k.cyl(x, z, .075, .006, h * .9, h, '#f6fafb', { seg: 5, cap: false });
      k.cyl(x, z, .3, .06, .13, .3, '#dcebf0', { seg: 7, cap: false });
    }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .13; k.box(cx + Math.cos(a) * 9.4, cz + Math.sin(a) * 9.4, .5, 1.5, .07, .5, '#d6d2c6', { rot: a, finish: SURF.GRANITE }); }
    for (let i = 0; i < 7; i++) shrub(k, 420.4 + i * .42, 78.6 + i * 3.6, .5, 1.6, '#3f5c36', { seed: i, leaves: 16 });
  }
  POSTS_S.forEach(([x, z]) => column(k, x, z, -.22));
  for (const [x, z, w, d] of [[401, 108.4, 6.4, .5], [398, 106.2, .5, 4.4], [414.4, 104.6, 7, .5], [417.8, 103.2, .5, 4]]) k.box(x, z, w, d, 0, .5, '#c6c2b6', { rot: -.22, finish: SURF.GRANITE });
  for (const [x, z] of [[402.6, 105.6], [407.4, 108], [411.8, 107], [397, 110.6], [416.4, 106.8]]) umbrella(k, x, z, '#9db53c');
  for (const [x, z] of [[399.4, 107], [415.4, 102.4]]) shrub(k, x, z, .7, 1.1, '#6b8848', { y: 0, seed: 5, bloom: '#e0c25a' });
  for (const [x, z, f] of [[383.6, 48, [1, -.2]], [384.6, 53.4, [1, -.2]], [386, 60.6, [1, -.2]], [387.2, 68, [1, -.2]], [388.6, 75.4, [1, -.2]], [391, 88, [1, -.2]], [392.4, 95, [1, -.2]], [407.2, 47.6, [-.85, .5]], [413.4, 62.4, [-.93, .36]]]) bench(k, x, z, f);
  if (mid) leafOut(k);
}

function north(k) {
  const mid = k.lod < 2, [cx, cz] = SUN;
  k.cap(NORTH, .03, PAVE, SURF.PAVING);
  k.cap(LAWN_N, .06, LAWN, SURF.GRASS);
  if (mid) path(k, [[381, -46], [386.4, -33], [391, -20], [394, -6], [395.6, 9]], 2.4, .05, PALE, { edge: .1, finish: SURF.CONCRETE });
  BEDS_N.forEach((b, i) => plant(k, b, { seed: i + 11, step: 1.6 }));
  const tones = ['#d9a83f', '#c9614f', '#6f9cb8', '#c58ba0'], n = mid ? 24 : 12;
  k.cap(circle(cx, cz, 6.9, n * 2), .05, tones[0], SURF.PAVING);
  k.cap(circle(cx, cz, 6.1, n * 2), .065, '#cfc9b8', SURF.PAVING);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3 + .4, u = cx + Math.cos(a) * 2.9, v = cz + Math.sin(a) * 2.9;
    k.cap(circle(u, v, 2.55, n), .08, tones[i + 1], SURF.PAVING);
    if (mid) { k.cap(circle(u, v, 1.7, n), .095, '#dcd6c6', SURF.PAVING); k.cap(circle(u, v, 1.05, n), .11, tones[(i + 1) % 3 + 1], SURF.PAVING); k.cap(circle(u, v, .45, 10), .125, tones[0], SURF.PAVING); }
  }
  if (mid) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; k.cap([[cx + Math.cos(a - .13) * 6.9, cz + Math.sin(a - .13) * 6.9], [cx + Math.cos(a) * 7.8, cz + Math.sin(a) * 7.8], [cx + Math.cos(a + .13) * 6.9, cz + Math.sin(a + .13) * 6.9]], .05, tones[i % 2], SURF.PAVING); }
  for (const [x, z] of [[345.8, -66], [349, -69.6], [358.4, -70.4], [362.6, -65.6], [346, -54.6], [363.8, -21.6], [361.4, -27.6]]) umbrella(k, x, z, '#9db53c');
  for (const [x, z, f] of [[365.6, -2, [1, -.2]], [367.4, 4.4, [1, -.2]], [360.6, -10, [1, -.3]], [383, -12.6, [-.3, 1]], [389.6, -23.4, [-.93, .36]], [393, -11.4, [-.96, .25]], [366.6, -73, [-.8, .6]], [360.4, -79.8, [-.8, .6]]]) bench(k, x, z, f);
  if (mid) leafOut(k);
}

function pavilion(k) {
  SHELLS.forEach((r, s) => {
    const h = i => 4.4 + (i % 2 ? 1.5 : .2) + s * .5, m = [r.reduce((a, p) => a + p[0] / 4, 0), r.reduce((a, p) => a + p[1] / 4, 0)], n = k.lod === 0 ? 8 : k.lod === 1 ? 4 : 1;
    const at = (u, v) => { const x = (1 - u) * (1 - v) * r[0][0] + u * (1 - v) * r[1][0] + u * v * r[2][0] + (1 - u) * v * r[3][0], z = (1 - u) * (1 - v) * r[0][1] + u * (1 - v) * r[1][1] + u * v * r[2][1] + (1 - u) * v * r[3][1], e = (1 - u) * (1 - v) * h(0) + u * (1 - v) * h(1) + u * v * h(2) + (1 - u) * v * h(3); return [x, e - Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * .55, z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => at(a / n, b / n));
      k.poly(q.map(p => [p[0], p[1] + .24, p[2]]), '#c9c7c0', SURF.CONCRETE, [0, 1, 0]);
      k.poly(q, '#b5b3ac', SURF.CONCRETE, [0, -1, 0]);
    }
    for (let e = 0; e < 4; e++) for (let i = 0; i < n; i++) {
      const f = t => e === 0 ? at(t, 0) : e === 1 ? at(1, t) : e === 2 ? at(1 - t, 1) : at(0, 1 - t), a = f(i / n), b = f((i + 1) / n);
      k.poly([a, b, [b[0], b[1] + .24, b[2]], [a[0], a[1] + .24, a[2]]], '#bdbbb4', SURF.CONCRETE, [(a[0] + b[0]) / 2 - m[0], 0, (a[2] + b[2]) / 2 - m[1]]);
    }
    const c = k.lod === 0 ? 7 : k.lod === 1 ? 4 : 1;
    for (let i = 0; i < c; i++) for (let j = 0; j < c; j++) {
      if (c > 1 && Math.abs(i - (c - 1) / 2) + Math.abs(j - (c - 1) / 2) < c * .22) continue;
      const g = .06, q = [[i + g, j + g], [i + 1 - g, j + g], [i + 1 - g, j + 1 - g], [i + g, j + 1 - g]].map(([a, b]) => at(.03 + a / c * .94, .03 + b / c * .94)).map(p => [p[0], p[1] + .42, p[2]]);
      k.poly(q, '#1c2740', 0, [0, 1, 0]);
    }
    for (const [u, v] of [[.16, .16], [.84, .16], [.84, .84], [.16, .84]]) { const p = at(u, v); k.cyl(p[0], p[2], .11, .11, 0, p[1], '#8b9194', { seg: 8, metal: true }); }
    if (k.lod < 2) for (const [u, v] of [[.3, .3], [.7, .7]]) { const p = at(u, v); k.box(p[0], p[2], 2.6, 1.1, 0, 1.05, '#d9d5c8', { rot: .52 * (1 - s), finish: SURF.GRANITE }); k.box(p[0], p[2], 2.7, 1.2, 1.05, 1.12, DARK, { rot: .52 * (1 - s) }); }
  });
}

const TOWNS = ['GENOA', 'TOSCANA', 'ROMA', 'CAPRI', 'ABRUZZO', 'NAPOLI', 'SICILIA', 'SORRENTO', 'SARDEGNA'], SPOT = [171.5, -398.4];
function italy(k) {
  const [x, z] = SPOT, red = '#b3211c', iron = '#24211f';
  k.cyl(x, z, .3, .3, 0, .14, red, { seg: 12 });
  k.box(x, z, .36, .32, .14, 1.05, red); k.box(x, z, .46, .4, 1.05, 1.62, red);
  k.cyl(x, z, .3, .05, 1.62, 1.86, red, { seg: 4 });
  k.box(x, z, .2, .42, 1.18, 1.46, '#e9e4da');
  k.cyl(x, z, .07, .06, 1.7, 4.05, '#d9d6cd', { seg: 8 });
  k.cyl(x, z, .1, .2, 4.05, 4.32, iron, { seg: 10 });
  k.dome(x, z, .27, 4.55, .27, '#d8261f', { seg: 14, rings: 6 }); k.dome(x, z, .27, 4.55, -.25, '#d8261f', { seg: 14, rings: 6 });
  if (k.lod > 1) return;
  TOWNS.forEach((name, i) => {
    const a = [.2, .75, -.35, .5, -.1, .95, .3, -.55, .05][i] + (i % 2 ? Math.PI : 0), n = [Math.sin(a), Math.cos(a)], y = 3.86 - i * .23, w = .5 + name.length * .052, draw = flip => (c, W, H) => {
      c.fillStyle = '#efeee8'; c.fillRect(0, 0, W, H); c.fillStyle = '#26252a'; c.font = `700 ${H * .66}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, W * (flip ? .54 : .46), H * .54, W * .82);
    };
    const u = [n[1], -n[0]], s = i % 2 ? -1 : 1, mx = x + u[0] * s * w * .22, mz = z + u[1] * s * w * .22;
    k.box(mx, mz, w, .06, y - .1, y + .1, '#e6e4dc', { rot: Math.atan2(u[1], u[0]) });
    if (k.lod === 0) for (const d of [1, -1]) k.sign(mx + n[0] * d * .036, y, mz + n[1] * d * .036, w, .2, [n[0] * d, n[1] * d], draw(d > 0), { px: 128 });
    const tip = [mx + u[0] * s * (w / 2 + .13), y, mz + u[1] * s * (w / 2 + .13)], e = [mx + u[0] * s * w / 2, mz + u[1] * s * w / 2];
    for (const d of [1, -1]) k.poly([[e[0], y - .1, e[1]], tip, [e[0], y + .1, e[1]]], '#e6e4dc', 0, [n[0] * d, 0, n[1] * d]);
  });
}

const island = (name, outline, trees, build, extra = {}) => ({ name, home: 'civic', bare: true, open: true, ghost: true, height: 12, outline: [outline], trees, build, error: [.08, .4, 2.4], ...extra });
const block = ([x, z], h) => [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h], [x - h, z - h]];
export const wharfIslands = [
  island('Greenway: Rings Fountain', SOUTH, [[380, 49], [381.4, 57], [383, 70.4], [384.4, 77], [387, 89], [388.4, 97], [409.6, 43], [412.4, 50.4], [414.6, 58.6], [416.8, 66.6]], south, { walls: POSTS_S.map(p => block(p, .5)) }),
  island('Greenway: wharf garden', NORTH, [[384, -40], [388, -32], [391.6, -24], [394.4, -15], [396.8, -6], [399, 3], [356.6, -80], [361.6, -73.4], [367, -66.2], [363.4, 1.6], [366.6, 8], [371.4, -1], [374.2, 6], [352.6, -29.6], [355.6, -21], [380, -9.6], [385.6, -4], [382.4, 2.6], [387, 5], [373.4, -12.4]], north),
  { name: 'Boston Harbor Islands Pavilion', home: 'civic', wide: true, open: true, ghost: true, height: 7, outline: [[[353.9, -47.2], [365.1, -53.7], [375, -36.7], [379.8, -34.9], [380.1, -21.2], [367, -20.9], [366.8, -32.4], [363.6, -30.5]]], walls: SHELLS.flatMap(r => { const m = [r.reduce((a, p) => a + p[0] / 4, 0), r.reduce((a, p) => a + p[1] / 4, 0)]; return r.map(p => block([m[0] + (p[0] - m[0]) * .68, m[1] + (p[1] - m[1]) * .68], .14)); }), build: pavilion, error: [.08, .4, 2.4] },
  { name: 'Hanover Street Italian signpost', home: 'civic', bare: true, open: true, ghost: true, wide: false, height: 5, outline: [block(SPOT, .35).slice(0, 4)], walls: [block(SPOT, .26)], build: italy, error: [.02, .15, 1] },
];
