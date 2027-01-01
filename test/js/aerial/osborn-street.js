import { SURF, beam, rng } from './kit.js';
import { globes, leafOut, shrub } from './park-parts.js';
import { frame, quad, slab, tone, lamp } from './cambridge-parts.js';
import { single } from './stuart-masonry.js';
import { utilityLine } from './utility-line.js';
import { around, fence } from './osborn-parts.js';
import { A, O, POLES, LAMPS, SIGNS } from './osborn-plan.js';

const ALONG = [-62 / Math.hypot(62, 38), 38 / Math.hypot(62, 38)], SIDE = [-9 / Math.hypot(9, 87), 87 / Math.hypot(9, 87)];
const SPLIT = [null, p => (p[0] + 528) * SIDE[0] + (p[1] - 33) * SIDE[1] - 80, p => (p[0] + 528) * SIDE[1] - (p[1] - 33) * SIDE[0] - 6.4];
const WALKS = [
  [[-471.37, 94.15], [-471.36, 93.22], [-471.39, 93.07], [-471.46, 92.96], [-471.58, 92.89], [-471.71, 92.88], [-471.86, 92.93], [-525.25, 125.47], [-525.32, 127.27], [-526.6, 128.05], [-528.23, 127.29], [-528.51, 127.46], [-542.88, 136.24], [-543.09, 136.37], [-543.16, 138.17], [-544.44, 138.96], [-546.08, 138.2], [-559.19, 146.19], [-559.26, 147.99], [-560.54, 148.77], [-562.18, 148.01], [-562.39, 148.14], [-560.99, 154.03], [-546.83, 145.35], [-546.05, 146.63], [-506.83, 122.59], [-508.61, 119.69], [-470.41, 96.28]],
  [[-575.33, 140.71], [-573.88, 141.47], [-572.5, 142.01], [-571.17, 142.33], [-569.91, 142.43], [-568.7, 142.32], [-567.55, 141.99], [-566.45, 141.44], [-566.24, 141.32], [-566.17, 139.52], [-564.89, 138.74], [-563.25, 139.5], [-550.16, 131.51], [-550.08, 129.71], [-548.8, 128.93], [-547.17, 129.69], [-546.96, 129.56], [-545.68, 128.69], [-544.58, 127.73], [-543.62, 126.68], [-542.8, 125.53], [-542.13, 124.27], [-541.6, 122.92], [-541.22, 121.46], [-540.97, 119.9], [-540.95, 119.66], [-542.34, 118.51], [-542.18, 117.02], [-540.59, 116.18], [-531.9, 32.81], [-537.2, 33.5], [-545.9, 121.3], [-549, 123], [-567.5, 133.9], [-571, 134.8], [-575, 133]],
  [[-523.74, 33.93], [-532.4, 117.03], [-531.01, 118.18], [-530.96, 118.03], [-529.32, 118.79], [-475.16, 85.76], [-478.72, 84.25], [-492.36, 92.61], [-494.7, 87.2], [-508.1, 85.2], [-507.7, 80.1], [-514.8, 79.6], [-517.5, 107.3], [-530.1, 113.9], [-522.1, 33.6]],
];
const BED = [[-495.02, 116.66], [-481.12, 107.62], [-472.7, 108.03], [-472.53, 108.01], [-472.36, 107.94], [-466.61, 104.18], [-466.46, 104.03], [-466.37, 103.85], [-466.36, 103.65], [-466.43, 103.45], [-470.54, 96.36], [-500.34, 114.62], [-497.33, 119.53]];
const YARD = [[-500.34, 114.62], [-508.52, 119.64], [-497.58, 136.16], [-487.4, 128.7], [-495.07, 116.89], [-497.33, 119.53]];
const JUNIPER = [[80.9, 8.2], [102, 8.2], [102, 13.8], [96.2, 13.8], [96.2, 10.9], [80.9, 10.7]], NORTH = [[24, -9.8], [47.5, -9.8], [47.5, -7.05], [24, -7.05]];
const TREES = [[3.9, 10.1], [11.8, 10.3], [21.1, 9], [29.5, 9.7], [37.1, 8.8], [98.5, 11.2]], clear = (t, d, r) => TREES.every(q => Math.hypot(q[0] - t, q[1] - d) > r);

function walk(k, ring, split) {
  k.cap(ring, .03, '#b2aea4', SURF.NONE); for (const f of around(ring)) quad(k, [f.at(0, 0, -.06), f.at(f.L, 0, -.06), f.at(f.L, 0, .03), f.at(0, 0, .03)], [tone(k, '#aaa69c')], [f.n[0], .4, f.n[1]], SURF.NONE);
  if (k.lod) return;
  const up = [0, 1, 0], dark = [tone(k, '#7b7870')], w = k.mobile ? .022 : .012;
  for (const [u, o, keep] of split ? [[ALONG, [-470, 87], split], [SIDE, [-528, 33], p => -split(p)]] : [[ALONG, [-470, 87], () => 1]]) {
    const wall = ring.map(([x, z]) => [(x - o[0]) * u[0] + (z - o[1]) * u[1], (x - o[0]) * u[1] - (z - o[1]) * u[0]]), at = (t, d) => [o[0] + u[0] * t + u[1] * d, o[1] + u[1] * t - u[0] * d];
    for (const [s, step, from] of [[0, 1.52, .9], [1, 1.9, 1.75]]) {
      const all = wall.map(p => p[s]), put = s ? (v, e) => at(e, v) : (v, e) => at(v, e);
      for (let v = Math.min(...all) + from; v < Math.max(...all); v += step) {
        const hit = []; wall.forEach((a, j) => { const b = wall[(j + 1) % wall.length]; if (a[s] > v !== b[s] > v) hit.push(a[1 - s] + (b[1 - s] - a[1 - s]) * (v - a[s]) / (b[s] - a[s])); }); hit.sort((a, b) => a - b);
        for (let j = 0; j + 1 < hit.length; j += 2) {
          let [e, f] = [hit[j], hit[j + 1]]; const m = keep(put(v, e)), n = keep(put(v, f)); if (m <= 0 && n <= 0) continue;
          const c = e + (f - e) * m / (m - n); if (m <= 0) e = c; else if (n <= 0) f = c;
          quad(k, [put(v - w, e), put(v + w, e), put(v + w, f), put(v - w, f)].map(([x, z]) => [x, .037, z]), dark, up);
        }
      }
    }
  }
}
function bed(k, ring, high, colour) {
  const r = high ? ring.map(([t, d]) => A(t, d)) : ring; k.cap(r, high ? high - .06 : .06, '#4c3a2d', SURF.GRAVEL);
  if (high) r.forEach((a, i) => { for (const f of [frame(a, r[(i + 1) % r.length]), frame(r[(i + 1) % r.length], a)]) slab(k, f, 0, f.L, 0, high, -.08, .08, colour, { finish: SURF.GRANITE, bottom: false }); });
}
function hedge(k, t0, t1, d, h) {
  const R = rng(Math.round(t0 * 9 + d)); for (let t = t0; t < t1; t += .95) if (clear(t, d, 1)) { const [x, z] = A(t, d + (R() - .5) * .12); shrub(k, x, z, .56 + R() * .1, h * (.9 + R() * .2), ['#55723e', '#4c6a39', '#5f7b43'][Math.floor(R() * 3)], { seed: Math.round(t * 13), leaves: 12 }); }
}
function junipers(k, t0, t1, d0, d1, step, y) {
  const R = rng(Math.round(t0)); for (let t = t0; t < t1; t += step) for (let d = d0; d < d1; d += step) if (clear(t, d, 1.3) && R() < .86) { const [x, z] = A(t + (R() - .5) * .5, d + (R() - .5) * .4); shrub(k, x, z, .6 + R() * .25, .36 + R() * .2, ['#5d7a55', '#678260', '#547049'][Math.floor(R() * 3)], { y, seed: Math.round(t * 17 + d * 5), leaves: 10 }); }
}
function poles(k) { const a = A(0, 0), b = A(0, 1), c = A(1, 0); utilityLine(k, POLES.map(p => A(...p)), [b[0] - a[0], b[1] - a[1]], { out: [c[0] - a[0], c[1] - a[1]] }); }
function sign(k, [at, t, d], i) {
  const [x, z] = at(t, d); k.cyl(x, z, .03, .03, 0, 2.5, '#8f9596', { seg: 6, cap: false });
  const a = at(t, d - .16), b = at(t, d + .16); for (const f of [frame(a, b), frame(b, a)]) { slab(k, f, 0, f.L, 2, 2.46, .032, .045, i === 3 ? '#f0f0ec' : '#2a63a8', { finish: SURF.PAINT }); slab(k, f, .07, f.L - .07, 2.14, 2.34, .045, .05, i === 3 ? '#1d1f21' : '#f0f0ec', { finish: SURF.PAINT }); }
}

const draw = single(k => {
  const glow = [];
  WALKS.forEach((r, i) => walk(k, r, SPLIT[i])); k.cap(YARD, .03, '#565654', SURF.ASPHALT);
  bed(k, BED, 0); bed(k, JUNIPER, .28, '#aaa69c'); bed(k, NORTH, .2, '#a7a49c');
  hedge(k, 7.4, 39.6, 8.3, .8); hedge(k, 20, 39.6, 12.4, 1); junipers(k, 81.6, 95.6, 8.9, 10.5, 1.15, .22); junipers(k, 96.6, 101.6, 8.9, 13.4, 1.15, .22); junipers(k, 24.8, 47, -9.1, -7.5, 1.3, .14);
  fence(k, [A(40.4, 26.5), A(40.4, 7.8), A(49.8, 7.8)], 2.1, { colour: '#8d9493', wire: '#9aa09f', mesh: .22 });
  poles(k); SIGNS.forEach((s, i) => sign(k, s, i));
  for (const [at, t, d, s] of LAMPS) { const p = at(t, d), q = at(t, d - s), L = Math.hypot(q[0] - p[0], q[1] - p[1]); lamp(k, ...p, [[(q[0] - p[0]) / L, (q[1] - p[1]) / L]], glow); }
  const mill = frame([-522.6, 33.5], [-530.7, 114.5]); for (let i = 2; i < 27; i += 4) glow.push([...mill.at(mill.L / 27 * i, .3, 3.7), '#ffe2b4']);
  leafOut(k); globes(k, glow, .2, 6);
});

export const osbornStreet = [{ name: 'Albany Street at Osborn Street furniture', home: 'kendall', bare: true, open: true, height: 11, error: [.2, 1, 3], outline: [[A(4, -10), A(114, -14), A(114, 14), A(4, 28)]], build(k) { if (k.lod < 2) draw(k); } }];
