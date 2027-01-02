import { SURF, inset, inside, rng, fence } from './kit.js';
import { shrub, leafOut, IRON } from './park-parts.js';
import { frame, quad, slab, tone } from './cambridge-parts.js';
import { solid } from './leverett-parts.js';
import { KERBS, RAISED } from './leverett-plan.js';

const PAVE = '#b7b2a6', SEAM = '#8d897f', SOIL = '#3d3226', TURF = '#3e5d27', STONE = '#bdb8ac', LEAF = ['#4d6b3a', '#5b7a40', '#6b8848', '#456236', '#748a4c'];
const LAWNS = [
  [[-450.6, 199.6], [-446.4, 200.6], [-439.8, 206.8], [-441.4, 212], [-451.6, 224.2], [-467, 241], [-469.6, 239.4], [-473.2, 233.4], [-466.8, 220.6], [-454, 201.4]],
  [[-451.8, 267.4], [-458.6, 268.4], [-464.2, 275], [-466, 281], [-466, 288.6], [-457.8, 279.4], [-455, 273.4]],
  [[-435.4, 285], [-437, 281.6], [-421.2, 264], [-411.4, 256.8], [-402.4, 253], [-391.2, 250.4], [-384, 249.8], [-378.4, 250.6], [-372, 255.8], [-366.6, 260.6], [-365.4, 264.6], [-399.6, 255.8], [-396.4, 265.4], [-398.2, 275.8], [-414.7, 271.5], [-414.2, 269.6], [-421.9, 267.5], [-422.4, 269.4], [-427, 285.6]],
  [[-388.8, 219.3], [-386, 216.4], [-384.5, 220.3]],
  [[-365, 269.5], [-362, 268.5], [-362.4, 274], [-364.6, 282.4], [-368.4, 288], [-392.6, 281.6], [-391.6, 274.6], [-388.2, 278.6], [-369, 283.6]],
  [[-394.6, 290.4], [-370.5, 296.8], [-369.6, 304], [-393.4, 297.8], [-397, 299]],
];
const MULCH = [[-414.7, 271.5], [-414.2, 269.6], [-421.9, 267.5], [-426.2, 268.6], [-426.2, 269.9], [-422.4, 269.5]];
const BEDS = [
  { ring: [[-426.2, 219.4], [-431.6, 220.2], [-434.4, 221.8], [-444.2, 233.4], [-453.2, 244.2], [-451.8, 247.6], [-452.2, 259], [-448.8, 259.6], [-432.2, 238.6], [-429.2, 234.6], [-428.8, 231.2], [-426, 228], [-425, 223.4]], gap: 2.15, r: [.95, .5], h: [.75, 1.05] },
  { ring: [[-413.6, 231.4], [-410.6, 231.2], [-402.8, 235], [-399.6, 236.3], [-405.8, 237.3], [-413, 239.3], [-420.4, 243], [-417.4, 238]], gap: 1.75, r: [.7, .4], h: [.5, .6] },
  { ring: RAISED[0], gap: 1.8, r: [.8, .45], h: [.7, .8], kerb: .5 },
  { ring: RAISED[1], gap: 1.45, r: [.65, .4], h: [.6, .7], kerb: .55 },
  { ring: [[-426.2, 269.6], [-428.4, 269.4], [-432.2, 275.6], [-435.4, 284.4], [-433.8, 285], [-430.6, 277.4]], gap: 1.25, r: [.55, .3], h: [.35, .3] },
  { ring: [[-383.4, 256.4], [-380.4, 254.4], [-374.6, 259.4], [-369, 262], [-367.6, 262.9]], gap: 1.5, r: [.85, .4], h: [.9, .5] },
];

export function seams(k, ring, turn, gap, y, { colour = SEAM, axes = [0, 1], wide = 0, finish = SURF.CONCRETE } = {}) {
  const c = Math.cos(turn), s = Math.sin(turn), to = ([x, z]) => [x * c + z * s, z * c - x * s], from = (u, v) => [u * c - v * s, y, u * s + v * c], R = ring.map(to), C = [tone(k, colour)];
  for (const i of axes) {
    const t = R.map(p => p[i]), w = wide || (i ? .02 : .016);
    for (let v = Math.ceil(Math.min(...t) / gap) * gap; v < Math.max(...t); v += gap) {
      const hit = [];
      R.forEach((a, j) => { const b = R[(j + 1) % R.length]; if (a[i] > v !== b[i] > v) hit.push(a[1 - i] + (b[1 - i] - a[1 - i]) * (v - a[i]) / (b[i] - a[i])); });
      hit.sort((a, b) => a - b);
      for (let j = 0; j + 1 < hit.length; j += 2) quad(k, (i ? [[hit[j], v - w], [hit[j + 1], v - w], [hit[j + 1], v + w], [hit[j], v + w]] : [[v - w, hit[j]], [v + w, hit[j]], [v + w, hit[j + 1]], [v - w, hit[j + 1]]]).map(p => from(...p)), C, [0, 1, 0], finish);
    }
  }
}

function thicket(k, { ring, gap, r, h, kerb = .2 }, seed) {
  const top = kerb - .03, core = inset(ring, .18);
  if (k.lod > 1) return solid(k, core.filter((_, i) => !(i % 2) || core.length < 7), 0, kerb + h[0] + h[1] * .4, LEAF[0], SURF.SHRUB, LEAF[1], SURF.SHRUB);
  for (const [a, b] of ring.map((p, i) => [p, ring[(i + 1) % ring.length]])) {
    const f = frame(a, b), out = (a[0] + b[0]) / 2 + f.n[0] * .3, side = (a[1] + b[1]) / 2 + f.n[1] * .3, e = inside([out, side], ring) ? frame(b, a) : f;
    slab(k, e, 0, e.L, 0, kerb, -.18, 0, STONE, { finish: SURF.CONCRETE, rear: !k.lod, left: false, right: false, bottom: false });
  }
  k.cap(core, top, SOIL, SURF.GRAVEL);
  const R = rng(seed * 97 + 5), t = inset(ring, .7), xs = t.map(p => p[0]), zs = t.map(p => p[1]), step = k.lod ? gap * 1.9 : gap, grow = k.lod ? 1.6 : 1;
  let i = 0;
  for (let x = Math.min(...xs); x < Math.max(...xs) + step; x += step) for (let z = Math.min(...zs) + (i % 2) * step * .5; z < Math.max(...zs) + step; z += step) {
    const p = [x + (R() - .5) * step * .7, z + (R() - .5) * step * .7], q = R(), w = R();
    if (!inside(p, t)) continue;
    shrub(k, ...p, (r[0] + q * r[1]) * grow, h[0] + w * h[1], LEAF[(i + (w * 3 | 0)) % LEAF.length], { y: top, seed: seed * 50 + i, leaves: 15 });
    i++;
  }
}

const FENCE = [[[-365.2, 264.2], [-366.8, 261.4], [-372.2, 256.8], [-378.2, 251.6], [-383.9, 250.6]], [[-397.2, 212.7], [-393.4, 215.2], [-388.9, 218]]];

function pickets(k, line, h = 1.15) {
  for (let i = 1; i < line.length; i++) {
    const f = frame(line[i - 1], line[i]), n = Math.max(1, Math.round(f.L / 2.4)), o = { rear: true, bottom: false, finish: SURF.IRON };
    for (let j = i > 1 ? 1 : 0; j <= n; j++) slab(k, f, f.L * j / n - .03, f.L * j / n + .03, 0, h + .12, -.03, .03, IRON, o);
    for (const y of [.14, h - .1]) slab(k, f, 0, f.L, y - .02, y + .02, -.018, .018, IRON, { ...o, left: false, right: false });
    if (k.lod) continue;
    const gap = k.mobile ? .24 : .13, C = [tone(k, IRON)];
    for (let t = gap; t < f.L - .05; t += gap) for (const s of [1, -1]) quad(k, [f.at(t - .012, 0, .06), f.at(t + .012, 0, .06), f.at(t + .012, 0, h + .04), f.at(t - .012, 0, h + .04)], C, [f.n[0] * s, 0, f.n[1] * s], SURF.IRON);
  }
}

function build(k) {
  const near = k.lod === 0 && !k.mobile;
  for (const [name, turn] of [['tip', .86], ['wedge', -.5], ['police', .9], ['station', .6], ['clubs', .27], ['lot', .27]]) {
    k.cap(k.lod > 1 ? KERBS[name].filter((_, i) => i % 3) : KERBS[name], .03, PAVE, SURF.CONCRETE);
    if (near) seams(k, KERBS[name], turn, 1.8, .037);
  }
  for (const r of LAWNS) k.cap(r, .06, TURF, SURF.GRASS);
  k.cap(MULCH, .075, SOIL, SURF.GRAVEL);
  BEDS.forEach((b, i) => thicket(k, b, i + 1));
  if (k.lod < 2) { FENCE.forEach(l => pickets(k, l)); leafOut(k); if (k.mobile || k.lod) for (const m of k.extras) if (m.name === 'foliage') m.castShadow = false; }
}

export const leverettIslands = [{
  name: 'Leverett Circle planted islands', home: 'zakim', bare: true, open: true, ghost: true, height: 3, error: [.08, .4, 2.4],
  outline: Object.values(KERBS), walls: FENCE.map(fence), build,
}];
