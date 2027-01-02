import { SURF, beam, rng } from './kit.js';
import { shrub, leafOut, globes } from './park-parts.js';
import { tone, quad, slab, frame, grass, pit, spike } from './cambridge-parts.js';
import { pits, fenceLine, lamps, posts, lot, west } from './charles-street-plan.js';
import { lawnCuts } from '../lawns.js';
import { convert } from './maps.js';

const STONE = '#9a978f', LAWN = '#435a2c', WALL = '#aaa69b', ROAD = '#4b4b4d', STEP = .9;
const FOOT = [[-202.953, -572.626, 0], [-206.173, -568.796, .1], [-209.643, -565.196, .21], [-213.393, -561.886, .37], [-217.253, -558.706, .61], [-221.133, -555.536, .89]];
const ARC = FOOT.reduce((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - FOOT[i - 1][0], p[1] - FOOT[i - 1][1]) : 0], []);
const AIM = FOOT.map((p, i) => { const a = FOOT[Math.max(0, i - 1)], b = FOOT[Math.min(FOOT.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; });
function deck(s, q) {
  let i = 1; while (i < ARC.length - 1 && ARC[i] < s) i++;
  const f = (s - ARC[i - 1]) / (ARC[i] - ARC[i - 1]), g = Math.max(0, f), a = FOOT[i - 1], b = FOOT[i], m = j => AIM[i - 1][j] + (AIM[i][j] - AIM[i - 1][j]) * g, d = Math.hypot(m(0), m(1)), u = [m(0) / d, m(1) / d], over = Math.min(0, f) * (ARC[i] - ARC[i - 1]);
  return { x: a[0] + (b[0] - a[0]) * g + u[0] * over - u[1] * q, z: a[1] + (b[1] - a[1]) * g + u[1] * over + u[0] * q, y: a[2] + (b[2] - a[2]) * g - .15 };
}
const between = (line, s) => { let i = 1; while (i < line.length - 1 && line[i][0] < s) i++; const a = line[i - 1], b = line[i], f = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))), e = f * f * (3 - 2 * f); return a[1] + (b[1] - a[1]) * (line.soft ? e : f); };
const soft = line => Object.assign(line, { soft: true });
const SIDES = [
  { way: 1, from: -1.1, to: 12.6, start: -1.1, kerb: soft([[-1.1, 2.755], [-.2, 2.685], [.7, 2.67], [2.5, 2.88], [12.6, 3.58]]), rim: [[-1.1, 4.75], [8, 4.8], [15, 5.5], [20, 5.2]], last: 20 },
  { way: -1, from: -.5, to: 10, start: -.15, kerb: soft([[-.15, 2.78], [1.4, 2.84], [10, 4.47]]), rim: [[-.5, 4.75], [7.6, 4.8], [10, 4.7]], last: 10 },
];
const steps = (a, b, n = Math.ceil((b - a) / STEP)) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

const inside = (ring, x, z) => { let hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };

function side(k, { way, start, to, from, last, kerb, rim }) {
  const at = (s, q, y) => { const p = deck(s, way * q); return [p.x, p.y + y + .036 * Math.min(1, Math.max(0, 1.3 - s)), p.z]; }, up = [0, 1, 0], out = s => { const a = deck(s, 0), b = deck(s, -way); return [b.x - a.x, 0, b.z - a.z]; };
  const top = (s, q) => { const p = deck(s, way * q), a = between(kerb, s) + .18, b = between(rim, s), f = Math.min(1, Math.max(0, (q - a) / Math.max(.05, b - a))), fade = Math.min(1, Math.max(0, (20 - s) / 5)); return [p.x, .022 + Math.max(0, p.y + .13) * (1 - f) * fade, p.z]; };
  const S = steps(start, to, k.lod ? 6 : undefined);
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1], b = S[i], p = between(kerb, a), q = between(kerb, b), n = out((a + b) / 2), g = [tone(k, STONE, .7), tone(k, STONE, .7), tone(k, STONE), tone(k, STONE)];
    quad(k, [at(a, p, -.04), at(b, q, -.04), at(b, q + .012, .124), at(a, p + .012, .124)], g, n, SURF.GRANITE);
    if (!k.lod) quad(k, [at(a, p + .012, .124), at(b, q + .012, .124), at(b, q + .04, .152), at(a, p + .04, .152)], [tone(k, STONE)], [n[0], 1, n[2]], SURF.GRANITE);
    quad(k, [at(a, p + (k.lod ? .012 : .04), .152), at(b, q + (k.lod ? .012 : .04), .152), at(b, q + .18, .152), at(a, p + .18, .152)], [tone(k, STONE)], up, SURF.GRANITE);
  }
  const E = steps(from, last, k.lod ? 8 : undefined), inner = s => s < start ? between(kerb, start) + .16 : s > 15 ? 4.06 : s > to ? 3.9 : between(kerb, s) + .18, green = [tone(k, LAWN)];
  for (let i = 1; i < E.length; i++) {
    const row = s => { const u = inner(s), v = between(rim, s); return [0, .5, 1].map(f => top(s, u + (v - u) * f)); }, A = row(E[i - 1]), B = row(E[i]);
    for (const j of [0, 1]) quad(k, [A[j], B[j], B[j + 1], A[j + 1]], green, up, SURF.GRASS);
  }
}
const PROFILE = [[[0, -.35], [.06, .95], [.3, .95], [.34, .3], [.5, -.02]], [[.05, -.3], [.1, .3], [.28, .3], [.34, .14], [.48, -.02]]];
function snout(k, way, s0, s1, blunt = 0) {
  const ring = (s, f) => PROFILE[0].map(([t, h], i) => { const [v, w] = PROFILE[1][i], p = deck(s, way * (4.1 - (t + (v - t) * f))); return [p.x, p.y + h + (w - h) * f, p.z]; });
  const a = deck(s0, 0), b = deck(s1, 0), d = [b.x - a.x, 0, b.z - a.z], across = deck(s0, way), w = [across.x - a.x, 0, across.z - a.z], A = ring(s0, 0), B = ring(s1, blunt ? .25 : 1), N = [w, [0, 1, 0], [-w[0], .2, -w[2]], [-w[0], .6, -w[2]]];
  for (let i = 0; i < 4; i++) quad(k, [A[i], B[i], B[i + 1], A[i + 1]], [tone(k, WALL, i ? 1 : .9)], i === 1 ? [d[0], blunt ? 1 : Math.hypot(d[0], d[2]) * 2, d[2]] : N[i], SURF.CONCRETE);
  quad(k, B, [tone(k, WALL, .92)], d, SURF.CONCRETE);
}
const WEAR = [[-2.77, '#453d35'], [-2.5, ROAD], [-1.75, '#555557'], [-1.1, '#555557'], [-.2, '#454547'], [.7, '#555557'], [1.4, '#555557'], [2.35, ROAD], [2.72, '#453d35']];
function worn(k) {
  const rows = [[-.03, 1, .004], [.5, .88, .012], [1.2, .7, .012], [2.6, .38, .012], [5, .1, .012], [6.5, 0, .012]], ends = SIDES.map(a => a.kerb), col = (c, f) => tone(k, ROAD).map((v, i) => v + (tone(k, c)[i] - v) * f);
  const at = ([s, , up], i) => { const q = i ? i < WEAR.length - 1 ? WEAR[i][0] : between(ends[0], s) + .01 : -between(ends[1], s) - .01, p = deck(s, q); return [p.x, p.y + up, p.z]; };
  for (let j = 1; j < rows.length; j++) for (let i = 1; i < WEAR.length; i++) { const a = rows[j - 1], b = rows[j], f = a[1], g = b[1]; quad(k, [at(a, i - 1), at(b, i - 1), at(b, i), at(a, i)], [col(WEAR[i - 1][1], f), col(WEAR[i - 1][1], g), col(WEAR[i][1], g), col(WEAR[i][1], f)], [0, 1, 0], SURF.ASPHALT); }
}
function foot(k) {
  for (const s of SIDES) side(k, s);
  if (!k.lod) worn(k);
  snout(k, 1, 15.06, 12.3); snout(k, -1, 14.98, 14.6, 1);
  const S = steps(9.4, 14.7, 5); for (let i = 1; i < S.length; i++) { const a = deck(S[i - 1], -4.1), b = deck(S[i], -4.1), c = deck(S[i], -5); quad(k, [[a.x, -.2, a.z], [b.x, -.2, b.z], [b.x, b.y, b.z], [a.x, a.y, a.z]], [tone(k, ROAD, .8)], [c.x - b.x, 0, c.z - b.z], SURF.ASPHALT); }
  const R = rng(77), W = [[.4, 4.7, .5], [1.6, 5.0, .62], [3, 5.3, .5], [3.6, 6, .66], [4.8, 5.35, .6], [5.8, 6.2, .7], [6.8, 5.5, .55], [7.6, 6.6, .66], [8.6, 5.6, .6], [9.2, 6.9, .5]];
  for (const [s, q, h] of W) { const p = deck(s, -q); tuft(k, p.x, p.z, h * 1.25, R); }
  for (const [s, q, r, h] of [[2.3, 5.4, .42, .55], [5.2, 6.1, .5, .7], [7.4, 5.9, .55, .8]]) { const p = deck(s, -q); shrub(k, p.x, p.z, r, h, GREENS[1], { leaves: 16 }); }
}
const GREENS = ['#5b7440', '#56713c', '#66803f', '#4c6638'], IRON = '#17191b';
const thin = k => Object.create(k, { mobile: { value: true } });
const tuft = (k, x, z, h, R) => grass(k, x, z, h, ['#71803f', '#7f8a4a', '#66783f'][Math.floor(R() * 3)], R, 0);
function sign(k, x, z, out, kind) {
  const f = frame([x - out[1] * .5, z + out[0] * .5], [x + out[1] * .5, z - out[0] * .5]), P = (t, o, y) => f.at(f.L / 2 + t, o, y), rect = (w, y0, y1, o, c) => quad(k, [P(-w / 2, o, y0), P(w / 2, o, y0), P(w / 2, o, y1), P(-w / 2, o, y1)], [tone(k, c)], [f.n[0] * Math.sign(o), 0, f.n[1] * Math.sign(o)], SURF.PAINT);
  const top = kind === 'enter' ? 2.95 : 2.6; slab(k, f, f.L / 2 - .025, f.L / 2 + .025, 0, top, -.025, .025, '#8d9294', { rear: true, bottom: false, finish: SURF.IRON });
  const disc = (r, y, o, c) => quad(k, Array.from({ length: 14 }, (_, i) => P(Math.cos(i * .4488) * r, o, y + Math.sin(i * .4488) * r)), [tone(k, c)], [f.n[0], 0, f.n[1]], SURF.PAINT);
  const plate = (w, y0, y1, c) => { rect(w, y0, y1, .035, c); rect(w, y0, y1, -.035, '#9aa0a2'); };
  if (kind === 'enter') { plate(.76, 2.16, 2.92, '#f1f0ec'); disc(.34, 2.54, .04, '#b8242b'); rect(.48, 2.48, 2.6, .045, '#f1f0ec'); return; }
  if (kind === 'access') { plate(.31, 2.06, 2.52, '#1f5aa8'); disc(.045, 2.42, .04, '#f4f4f2'); rect(.05, 2.24, 2.38, .04, '#f4f4f2'); rect(.15, 2.24, 2.28, .04, '#f4f4f2'); rect(.2, 2.12, 2.16, .04, '#f4f4f2'); return; }
  plate(.31, 2.06, 2.52, '#f3f2ee'); if (kind === 'stop') { disc(.12, 2.36, .04, '#b3282b'); disc(.085, 2.36, .043, '#f3f2ee'); rect(.24, 2.1, 2.16, .04, '#b3282b'); } else for (const y of [2.42, 2.32, 2.22, 2.12]) rect(y > 2.4 ? .24 : .2, y, y + .045, .04, '#2b6e44');
}
function railing(k, line, tall = 1.95) {
  const c = [tone(k, IRON)], iron = { finish: SURF.IRON, bottom: false }, gap = k.lod ? .3 : k.mobile ? .16 : .125, w = k.lod ? .016 : .0095;
  for (let i = 1; i < line.length; i++) {
    const f = frame(line[i - 1], line[i]), n = Math.round(f.L / 2.4), m = Math.round(f.L / gap), d = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]];
    for (let j = i > 1 ? 1 : 0; j <= n; j++) { const t = f.L * j / n; slab(k, f, t - .035, t + .035, 0, tall + .08, -.035, .035, IRON, { ...iron, rear: true }); if (!k.lod) slab(k, f, t - .05, t + .05, tall + .08, tall + .12, -.05, .05, IRON, { ...iron, rear: true }); }
    for (const y of [.16, tall - .2]) slab(k, f, 0, f.L, y, y + .04, -.018, .018, IRON, { ...iron, rear: true, left: false, right: false });
    for (let j = 1; j < m; j++) {
      const t = f.L * j / m, P = (a, o, y) => f.at(t + a, o, y), top = tall + (j % 2 ? .03 : -.03);
      for (const [a, b, N] of k.lod ? [[[-w, 0], [w, 0], d], [[w, 0], [-w, 0], d.map(v => -v)]] : [[[-w, w], [w, w], d], [[w, w], [0, -w], u.map((v, q) => v - d[q])], [[0, -w], [-w, w], u.map((v, q) => -v - d[q])]]) quad(k, [P(...a, .06), P(...b, .06), P(...b, top), P(...a, top)], c, N, SURF.IRON);
      if (!k.lod && !k.mobile) spike(k, P(0, 0, top - .02), P(0, 0, top + .1), .03, IRON);
    }
  }
}
function mast(k, [x, z, dx, dz], glow) {
  const o = { seg: 8, finish: SURF.IRON }, tall = 7.6, P = (d, y) => [x + dx * d, y, z + dz * d];
  k.cyl(x, z, .2, .17, 0, .16, IRON, o); k.cyl(x, z, .15, .1, .16, 1.05, IRON, o); k.cyl(x, z, .12, .12, 1.05, 1.14, IRON, o); k.cyl(x, z, .075, .05, 1.14, tall, IRON, { ...o, cap: false }); k.cyl(x, z, .07, .01, tall, tall + .2, IRON, o);
  let a = P(0, tall - .55); for (const q of [[.35, tall - .12], [.85, tall + .1], [1.45, tall + .08]]) { const b = P(...q); beam(k, a, b, .05, IRON, { finish: SURF.IRON }); a = b; }
  const h = P(1.45, 0); k.cyl(h[0], h[2], .27, .07, tall - .16, tall + .1, IRON, o); k.cyl(h[0], h[2], .13, .2, tall - .3, tall - .16, '#efe6cf', { seg: 8 }); glow.push([h[0], tall - .24, h[2], '#ffe2b4']);
}
function verge(k) {
  const R = rng(901), all = [];
  for (let z = -494.6; z > -533; z -= k.lod ? 2.4 : 1.25) all.push([west(z, .55 + R() * 1.3), R()]);
  for (const [[x, z], q] of all) if (q < .6) tuft(thin(k), x, z, .5 + R() * .4, R); else shrub(k, x, z, .34 + R() * .22, .45 + R() * .4, GREENS[Math.floor(R() * 4)], { leaves: 14 });
}
function understory(k) {
  const R = rng(733), edge = [[-244.4, -527.9], [-247.6, -522.6], [-250.9, -518.4], [-254.6, -514.5], [-258.4, -510.6], [-261, -508], [-250.2, -525.4], [-254.6, -521.8], [-259.4, -517.8], [-264.2, -513.6], [-237.3, -535.2], [-234.2, -538.3], [-231.1, -541.2], [-228.2, -543.8], [-242.3, -532.4], [-246.2, -529.2]];
  for (const [x, z] of edge) for (let i = 0; i < (k.lod ? 1 : 2); i++) { const r = .55 + R() * .45; shrub(k, x + (R() - .5) * 1.3, z + (R() - .5) * 1.1, r, r * (1.1 + R() * .5), GREENS[Math.floor(R() * 4)], { leaves: 18 }); }
}
const edge = {
  name: 'Charles Street edge', home: 'beacon', bare: true, open: true, height: 9, error: [.2, 1, 3], outline: [[[-268, -578], [-166, -578], [-166, -482], [-268, -482]]],
  lay(world, home) {
    if (!world) return;
    const at = home || 'eastcambridge';
    const kerb = [[-1.1, 2.5], [.4, 2.5], [.4, 2.95], [-1.1, 2.95]].map(([a, q]) => { const p = deck(a, q); return [p.x, p.z]; });
    for (const [name, ring] of [['kerb', kerb], ['lot', lot]]) {
      const own = ring.map(p => convert('beacon', at, ...p)), X = own.map(p => p[0]), Z = own.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
      lawnCuts.set('charles-street-' + name, { world, inside: (x, z) => x > x0 && x < x1 && z > z0 && z < z1 && inside(own, x, z) });
    }
  },
  build(k, at, world) {
    if (k.lod > 1) return;
    const glow = []; this.lay(world, at); foot(k);
    pits.forEach(([x, z], i) => pit(k, x, z, 1, 300 + i)); railing(k, fenceLine); for (const p of lamps) mast(k, p, glow); for (const [x, z, out, kind] of posts) sign(k, x, z, out, kind); verge(k); understory(k);
    leafOut(k); globes(k, glow, .16, 5.5);
  },
};
export const charlesStreetEdge = [edge];
