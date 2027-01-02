import { SURF } from './kit.js';
import { frame, quad, tone } from './cambridge-parts.js';
import { slab, beam, coat } from './nashua-materials.js';
import { cast, BOTH, NEAR } from './nashua-shadows.js';

export const BLACK = '#23272a', GRANITE = '#b3aaa0', BRICK = '#96503f', BARS = '#353b3f';
const G = { finish: SURF.GRANITE }, I = { finish: SURF.IRON };

export function spread(line, gap) {
  const seg = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1])), L = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.round(L / gap));
  return Array.from({ length: n + 1 }, (_, i) => { let s = L * i / n, j = 0; while (j < seg.length - 1 && s > seg[j]) s -= seg[j++]; const f = Math.min(1, s / seg[j]); return [line[j][0] + (line[j + 1][0] - line[j][0]) * f, line[j][1] + (line[j + 1][1] - line[j][1]) * f]; });
}

function bar(k, f, t, y0, y1, w, colour) {
  const P = f.at, h = w / 2, n = [f.n[0], 0, f.n[1]], m = [-n[0], 0, -n[2]], c = [tone(k, colour)];
  if (k.lod || k.mobile) { quad(k, [P(t - h, 0, y0), P(t + h, 0, y0), P(t + h, 0, y1), P(t - h, 0, y1)], c, n, SURF.IRON); quad(k, [P(t - h, 0, y0), P(t + h, 0, y0), P(t + h, 0, y1), P(t - h, 0, y1)], c, m, SURF.IRON); return; }
  const a = [t - h, h * .6], b = [t + h, h * .6], e = [t, -h], u = [f.u[0], 0, f.u[1]], side = (p, q, d) => quad(k, [P(p[0], p[1], y0), P(q[0], q[1], y0), P(q[0], q[1], y1), P(p[0], p[1], y1)], c, d, SURF.IRON);
  side(a, b, n); side(b, e, [u[0] * .85 + m[0] * .5, 0, u[2] * .85 + m[2] * .5]); side(e, a, [-u[0] * .85 + m[0] * .5, 0, -u[2] * .85 + m[2] * .5]);
}

export function pier(k, x, z, rot) {
  const w = .72, top = 2.02, e = .47;
  k.box(x, z, w, w, k.lod > 1 ? 0 : .3, top, BRICK, { rot, finish: SURF.BRICK });
  if (k.lod < 2) { k.box(x, z, w + .16, w + .16, 0, .32, GRANITE, { rot, ...G }); k.box(x, z, w + .2, w + .2, top, top + .13, '#a89f95', { rot, ...G, bottom: !k.lod }); }
  if (!k.lod) k.box(x, z, w + .07, w + .07, top - .24, top - .12, BRICK, { rot, finish: SURF.BRICK, bottom: true });
  const y = top + (k.lod > 1 ? 0 : .13), c = Math.cos(rot), s = Math.sin(rot), r = [[-e, -e], [e, -e], [e, e], [-e, e]].map(([a, b]) => [x + a * c - b * s, y, z + a * s + b * c]);
  r.forEach((p, i) => { const q = r[(i + 1) % 4]; k.poly([p, q, [x, y + .32, z]], '#b9b0a5', SURF.GRANITE, [(p[0] + q[0]) / 2 - x, .7, (p[2] + q[2]) / 2 - z]); });
}

export function brickFence(k, line, gap = 5.2) {
  const at = spread(line, gap), step = k.lod ? .34 : .155;
  cast(k, BOTH);
  at.forEach((p, i) => { const a = at[Math.max(0, i - 1)], b = at[Math.min(at.length - 1, i + 1)]; pier(k, p[0], p[1], Math.atan2(b[1] - a[1], b[0] - a[0])); });
  cast(k, NEAR);
  for (let i = 1; i < at.length; i++) {
    const f = frame(at[i - 1], at[i]), a = .36, b = f.L - .36, S = (...q) => slab(k, f, ...q);
    if (k.lod < 2) S(a, b, 0, .28, -.15, .15, GRANITE, { ...G, rear: true, left: false, right: false });
    for (const y of k.lod > 1 ? [1.3] : [.42, 1.62]) S(a, b, y, y + (k.lod > 1 ? .4 : .06), -.03, .03, BARS, { rear: true, left: false, right: false, top: k.lod < 2, bottom: k.lod < 2 });
    if (k.lod > 1) continue;
    const n = Math.round((b - a) / step);
    for (let j = 1; j < n; j++) bar(k, f, a + (b - a) * j / n, .34, 1.86, k.lod ? .05 : .03, BARS);
    const m = f.L / 2; S(m - .035, m + .035, .28, 1.98, -.035, .035, BARS, { rear: true });
  }
}

export function ironFence(k, line, h = 1.25) {
  const at = spread(line, 2.5);
  for (let i = 1; i < at.length; i++) {
    const f = frame(at[i - 1], at[i]), S = (...q) => slab(k, f, ...q), n = Math.round(f.L / (k.lod ? .32 : .135));
    if (k.lod < 2) S(-.03, .03, 0, h + .12, -.03, .03, BLACK, { rear: true });
    for (const y of k.lod > 1 ? [h - .12] : [.14, h - .12]) S(0, f.L, y, y + .04, -.02, .02, BLACK, { rear: true, left: false, right: false, top: k.lod < 2, bottom: k.lod < 1 });
    if (k.lod < 2) for (let j = 1; j < n; j++) bar(k, f, f.L * j / n, .06, h, k.lod ? .035 : .022, BLACK);
  }
}

export function lamp(k, [x, z, dx, dz, arms = 1], glow) {
  const H = 6.1, near = !k.lod, seg = near ? 10 : 6;
  if (k.lod > 1) { k.box(x, z, .14, .14, 0, H, BLACK, I); return; }
  k.cyl(x, z, .25, .17, 0, .5, BLACK, { ...I, seg }); k.cyl(x, z, .17, .1, .5, 1.15, BLACK, { ...I, seg, cap: false }); k.cyl(x, z, .085, .055, 1.15, H, BLACK, { ...I, seg: near ? 8 : 6, cap: false });
  if (near) { k.cyl(x, z, .14, .14, 1.12, 1.2, BLACK, { ...I, seg }); k.cyl(x, z, .09, .09, 5.2, 5.3, BLACK, { ...I, seg: 8 }); k.dome(x, z, .09, H, .2, BLACK, { ...I, seg: 8, rings: 3 }); }
  for (const s of arms > 1 ? [1, -1] : [1]) {
    const P = (o, y) => [x + dx * s * o, y, z + dz * s * o], path = near ? [[0, 5.25], [.22, 5.85], [.55, 6.18], [.86, 6.12], [.98, 5.9]] : [[0, 5.3], [.5, 6.15], [.98, 5.95]];
    for (let i = 1; i < path.length; i++) beam(k, P(...path[i - 1]), P(...path[i]), .055, BLACK);
    const [hx, , hz] = P(.98, 0);
    k.cyl(hx, hz, .13, .06, 5.74, 5.96, BLACK, { ...I, seg }); k.cyl(hx, hz, .33, .13, 5.5, 5.74, BLACK, { ...I, seg, cap: false });
    k.cap(Array.from({ length: near ? 10 : 6 }, (_, i) => { const a = i / (near ? 10 : 6) * 6.2832; return [hx + Math.cos(a) * .3, hz + Math.sin(a) * .3]; }), 5.52, '#f0e6cf', 0, true);
    glow.push([hx, 5.42, hz, '#ffd59a']);
  }
}

export function flagpole(k, x, z, h, kind) {
  k.cyl(x, z, .2, .15, 0, .3, '#8f9496', { ...G, seg: 10 }); k.cyl(x, z, .075, .04, .3, h, '#dfe1e0', { seg: 8, cap: false, finish: SURF.PAINT });
  if (k.lod > 1) return;
  k.dome(x, z, .1, h, .12, '#c8a94f', { seg: 8, rings: 3, finish: SURF.BRASS });
  const w = 2.5, H = 1.45, y = h - .25, n = k.lod ? 3 : 6, rows = kind || k.lod ? 1 : 7, P = (u, v) => [x + .05 + u * w * .93, y - v * H - u * .28, z + Math.sin(u * 5) * .14];
  for (let i = 0; i < n; i++) for (let r = 0; r < rows; r++) {
    const c = kind ? ['', '#eceae4', '#22252a'][kind] : k.lod ? i ? '#c98a86' : '#26375f' : r < 4 && i < 3 ? '#26375f' : r % 2 ? '#e9e6de' : '#a92f35', p = [P(i / n, r / rows), P((i + 1) / n, r / rows), P((i + 1) / n, (r + 1) / rows), P(i / n, (r + 1) / rows)];
    for (const s of [1, -1]) quad(k, p, [tone(k, c, s > 0 ? 1 : .8)], [0, 0, s], SURF.CANVAS);
  }
  if (kind && !k.lod) for (const s of [1, -1]) k.poly(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832, q = P(.5 + Math.cos(a) * .14, .5 + Math.sin(a) * .24); return [q[0], q[1], q[2] + s * .03]; }), kind === 1 ? '#3c5a8c' : '#d9d9d4', SURF.CANVAS, [0, 0, s]);
}

export function table(k, x, z, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (a, b) => [x + a * c - b * s, z + a * s + b * c], wood = '#8a7357', B = (a, b, w, d, y0, y1, colour) => k.box(...at(a, b), w, d, y0, y1, colour, { rot, finish: coat(colour) || SURF.WORN });
  B(0, 0, 1.9, .76, .7, .76, wood); for (const e of [-.68, .68]) B(0, e, 1.9, .28, .42, .47, wood);
  if (k.lod < 2) for (const e of [-.65, .65]) { B(e, 0, .08, 1.5, .34, .42, BLACK); B(e, 0, .08, .1, 0, .7, BLACK); }
}

export function hydrant(k, x, z) {
  k.cyl(x, z, .16, .14, 0, .09, BLACK, { ...I, seg: 8 }); k.cyl(x, z, .11, .1, .09, .58, BLACK, { ...I, seg: 8 }); if (k.lod > 1) return;
  k.cyl(x, z, .14, .14, .56, .62, '#d9b23a', { seg: 8, finish: SURF.PAINT }); k.dome(x, z, .12, .62, .16, '#d9b23a', { seg: 8, rings: 3, finish: SURF.PAINT }); k.box(x, z, .36, .11, .36, .47, '#d9b23a', { finish: SURF.PAINT });
}
