import { SURF, rng, beam, inset, tidy } from './kit.js';
import { shrub } from './park-parts.js';
import { frame, quad, slab, tone } from './cambridge-parts.js';

export const IRON = '#191c1e', STONE = '#b3afa5', SOIL = '#3b2c21';
const BANNERS = [['#c03a2e', '#f1ede2'], ['#f1ede2', '#1f5d86'], ['#e3ad2e', '#23282b'], ['#1f5d86', '#f1ede2']];

export const merged = (k, draw) => {
  const keep = k.batches.metal;
  if (k.mobile || k.lod) k.batches.metal = k.batches.body;
  draw();
  k.batches.metal = keep;
};
function globe(k, x, z, y, glow) {
  const seg = k.lod ? 6 : 10;
  k.cyl(x, z, .05, .1, y - .1, y, IRON, { seg: 6 });
  if (k.lod > 1) { k.cyl(x, z, .11, .21, y, y + .32, '#efe6cf', { seg, cap: false }); k.dome(x, z, .215, y + .32, .25, '#efe6cf', { seg, rings: 2 }); }
  if (!k.lod) k.cyl(x, z, .05, .01, y + .55, y + .74, IRON, { seg: 6 });
  glow.push([x, y, z]);
}
export function mast(k, x, z, glow, { twin = false, banner = -1, side = 1, h = 4.35 } = {}) {
  const seg = k.lod ? 5 : 10;
  k.cyl(x, z, .24, .15, 0, .78, IRON, { seg }); k.cyl(x, z, .075, .055, .78, h, IRON, { seg: k.lod ? 4 : 8, cap: false });
  if (!k.lod) for (const y of [.8, 2.4, h - .5]) k.cyl(x, z, .115, .115, y, y + .09, IRON, { seg: 8 });
  if (twin) {
    beam(k, [x, h - .16, z - .72], [x, h - .16, z + .72], .06, IRON);
    if (!k.lod) for (const e of [-1, 1]) beam(k, [x, h - .75, z], [x, h - .18, z + e * .55], .04, IRON);
    for (const e of [-1, 1]) globe(k, x, z + e * .72, h - .06, glow);
  } else globe(k, x, z, h + .06, glow);
  if (banner < 0) return;
  const f = frame([x, z], [x + side, z]), [a, b] = BANNERS[banner % 4];
  for (const y of [2.42, 3.98]) beam(k, f.at(.05, 0, y), f.at(.74, 0, y), .035, IRON);
  slab(k, f, .12, .7, 2.46, 3.96, -.012, .012, a, { rear: true, finish: SURF.CANVAS });
  if (!k.lod) for (const e of [1, -1]) { const g = e > 0 ? f : frame([x + side, z], [x, z]), at = t => e > 0 ? t : 1 - t, [p, q] = [at(.12), at(.7)].sort((m, n) => m - n); slab(k, g, p, q, 2.46, 2.86, .012, .016, b, { left: false, right: false }); slab(k, g, p + .1, q - .1, 3.1, 3.75, .012, .016, b, { left: false, right: false }); slab(k, g, p + .17, q - .17, 3.2, 3.64, .016, .02, a, { left: false, right: false }); }
}
export function tuft(k, x, z, h, colour, R, y = 0) {
  const g = k.batches.body, near = !k.lod, n = near ? (k.mobile ? 17 : 28) : 7, put = (p, m, c) => g.v([p[0], p[1] + .15, p[2]], m, p[0], p[1], c, 0);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * .8, c = Math.cos(a), s = Math.sin(a), out = h * (.16 + .5 * Math.sqrt((i + .5) / n)) * (.75 + R() * .5), tall = h * (.74 + R() * .42), w = (near ? .012 : .045) * (.8 + R() * .5), r = .02 + R() * .07;
    const at = (u, e) => { const d = r + out * u * u; return [x + c * d - s * w * e, y + tall * Math.sin(u * 1.75), z + s * d + c * w * e]; }, m = [c * .4, .86, s * .4], q = .8 + R() * .34, f = i % 2 ? 1 : -1, face = [-c * f, .001, -s * f];
    const A = tone(k, colour, .42), B = tone(k, colour, q), D = tone(k, colour, 1.22 * q), id = [put(at(0, -1), m, A), put(at(0, 1), m, A), put(at(.55, .9), m, B), put(at(.55, -.9), m, B), put(at(1, 0), m, D)];
    g.tri(id[0], id[1], id[2], face); g.tri(id[0], id[2], id[3], face); g.tri(id[3], id[2], id[4], face);
  }
}
export function kerbed(k, ring, { high = .2, soil = .14, w = .26, stone = STONE, earth = SOIL } = {}) {
  const out = tidy(ring), inner = inset(out, w), n = out.length;
  const A = tone(k, stone, .74), B = tone(k, stone, 1.02);
  for (let j = 0; j < n; j++) {
    const p = out[j], q = out[(j + 1) % n], a = inner[j], b = inner[(j + 1) % n];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, N = [-(q[1] - p[1]) / l, 0, (q[0] - p[0]) / l];
    quad(k, [[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], high, q[1]], [p[0], high, p[1]]], [A, A, B, B], N, SURF.GRANITE);
    quad(k, [[p[0], high, p[1]], [q[0], high, q[1]], [b[0], high, b[1]], [a[0], high, a[1]]], [B], [0, 1, 0], SURF.GRANITE);
    if (!k.lod) quad(k, [[a[0], soil, a[1]], [b[0], soil, b[1]], [b[0], high, b[1]], [a[0], high, a[1]]], [A], [-N[0], 0, -N[2]], SURF.GRANITE);
  }
  k.cap(inner, soil, earth, SURF.GRAVEL);
}
const bush = (k, x, z, r, h, c, o) => k.lod ? k.dome(x, z, r, o.y, h * .9, c, { seg: 6, rings: 2, finish: SURF.SHRUB }) : shrub(k, x, z, r, h, c, o);
export function median(k, b, i, rows, poles) {
  kerbed(k, b.ring);
  const R = rng(700 + i), step = k.lod > 1 ? 1.5 : k.lod ? 1 : k.mobile ? .44 : .36;
  for (let x = b.x0 + .1, j = 0; x < b.x1; x += step * (.8 + R() * .4), j++) for (const e of [-1, 1]) {
    const h = b.half(x) - .5, z = b.mid(x) + e * h * (.15 + R() * .85), drift = Math.floor((x - b.x0 + e * 2.4) / 6.5 + i) % 4;
    if (h < .12 || poles.some(p => Math.hypot(p.x - x, p.z - z) < .42) || rows.some(t => Math.hypot(t.x - x, t.z - z) < .5)) continue;
    if (drift === 0) tuft(k, x, z, .5 + R() * .2, ['#7f9c93', '#8ba69a', '#6f8c80'][j % 3], R, .12);
    else if (drift === 1) tuft(k, x, z, .66 + R() * .26, ['#a99a58', '#b8a566', '#8d8f4e'][j % 3], R, .12);
    else if (drift === 2) { if (j % 2) bush(k, x, z, .42 + R() * .14, .46 + R() * .16, ['#54713f', '#64804a', '#486539'][j % 3], { y: .12, seed: j, leaves: 9 }); }
    else tuft(k, x, z, .3 + R() * .14, ['#5f7d3c', '#6f8c49'][j % 2], R, .12);
  }
}
export function bed(k, x, z, i) {
  const R = rng(900 + i), w = 1.75, d = .68;
  kerbed(k, [[x - w, z - d], [x + w, z - d], [x + w, z + d], [x - w, z + d]], { high: .07, soil: .05, w: .07, stone: '#4b4e4f' });
  if (k.lod > 1) return;
  for (let j = 0; j < (k.lod ? 5 : 9); j++) {
    const u = -w + .3 + (2 * w - .6) * (j + .5) / (k.lod ? 5 : 9), v = (R() - .5) * (d * 2 - .5);
    if (Math.hypot(u, v) < .28) continue;
    if (i % 3) tuft(k, x + u, z + v, .32 + R() * .16, ['#5c7a3d', '#6d8a47', '#4f6c38'][j % 3], R, .04); else bush(k, x + u, z + v, .3 + R() * .08, .34 + R() * .1, '#56733f', { y: .03, seed: j, leaves: 8 });
  }
}
export function steelBins(k, x, z) {
  for (const [e, c] of [[-.36, '#aeb3b4'], [.36, '#8f9698']]) {
    k.cyl(x + e, z, .28, .28, .04, .92, c, { seg: k.lod ? 8 : 14, metal: true, cap: false }); k.cyl(x + e, z, .3, .3, .92, .98, '#5b6164', { seg: k.lod ? 8 : 14 });
    if (!k.lod) { k.cyl(x + e, z, .15, .15, .98, .99, '#17191a', { seg: 10 }); for (const y of [.2, .55]) k.cyl(x + e, z, .286, .286, y, y + .03, '#6d7477', { seg: 14, cap: false }); }
  }
}
export function cone(k, x, z) {
  const seg = k.lod ? 6 : 12; k.cyl(x, z, .25, .17, 0, .86, '#a9a59b', { seg, finish: SURF.CONCRETE, cap: false }); k.dome(x, z, .17, .86, .08, '#b5b1a7', { seg, rings: 2 });
}
export function flexPost(k, x, z, colour = '#e6b422') {
  k.cyl(x, z, .09, .08, 0, .05, '#26282a', { seg: 6 }); k.cyl(x, z, .038, .038, .05, .95, colour, { seg: 6 }); if (!k.lod) for (const y of [.66, .82]) k.cyl(x, z, .041, .041, y, y + .07, '#f4f2ea', { seg: 6, cap: false });
}
export function blades(k, x, z) {
  const list = [['#2d6fb0', -1.2, 3.2, .22], ['#3a9a5b', -.72, 4.5, -.12], ['#e2792b', -.18, 5.6, .1], ['#e9b92f', .35, 4.1, -.2], ['#2b87a5', .82, 5, .16], ['#c9412f', 1.3, 3.4, -.1]];
  for (const [c, u, h, lean] of list) {
    const P = (a, y, d) => [x + u + a + lean * y * .22, y, z + .4 + d], m = h * .34;
    for (const s of [-1, 1]) k.poly([P(0, 0, s * .05), P(.34, m, s * .05), P(0, h, 0), P(-.2, m, s * .05)], c, 0, [0, 0, s]);
    for (const s of [-1, 1]) k.poly([P(0, 0, -.05), P(0, 0, .05), P(s > 0 ? .34 : -.2, m, .05), P(s > 0 ? .34 : -.2, m, -.05)], new k.T.Color(c).multiplyScalar(.7), 0, [s, -.2, 0]);
  }
}
