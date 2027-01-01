import { SURF, beam } from './kit.js';
import { frame, slab, quad, tone, rack } from './cambridge-parts.js';
import { LANTERN, lanterns, plank } from './summer-street-parts.js';
import { FLOORS } from './atlantic-paving.js';
import { hedge } from './atlantic-towers.js';
import { LAMPS, BENCHES, TRUCKS, TABLES, PLANTERS, PANELS, BINS, RACKS, BOLLARDS, PITS, KIOSK } from './atlantic-plan.js';

const { GRANITE, CONCRETE, PAVING, CANVAS, COURSED } = SURF, IRON = '#17191a', rad = d => d * Math.PI / 180;
const turn = ([x, z, d], w) => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return frame([x - c * w / 2, z - s * w / 2], [x + c * w / 2, z + s * w / 2]); };
const BANDS = [[[254.0, -437.0], [287.6, -425.1]], [[296.8, -421.8], [299.0, -421.0]], [[262.7, -440.8], [300.1, -429.5]], [[276.3, -446.3], [313.9, -436.0]], [[289.0, -452.8], [322.9, -444.8]], [[300.0, -381.0], [287.0, -352.0]], [[316.0, -372.0], [309.0, -360.0]], [[328.0, -426.4], [338.0, -408.0]], [[342.3, -438.6], [351.0, -423.0]]];
function truck(k, S, [x, z, d, i]) {
  const f = turn([x, z, d + 180], 7), g = turn([x, z, d], 7), body = ['#6a3f8f', '#d9482f', '#2f7f74'][i], W = 1.1, seg = k.lod ? 8 : 14; const sides = [[turn([x - Math.sin(rad(d)) * W, z + Math.cos(rad(d)) * W, d], 7), 1], [turn([x + Math.sin(rad(d)) * W, z - Math.cos(rad(d)) * W, d + 180], 7), 0]];
  slab(k, g, 0, 5.4, .55, 2.9, -W, W, body, { rear: true, lo: .8 }); slab(k, g, 5.4, 6.9, .55, 1.45, -W, W, body, { rear: true, lo: .8 }); slab(k, g, 5.4, 6.5, 1.45, 2.5, -W + .05, W - .05, '#23323a', { rear: true, metal: .5 }); slab(k, g, 5.3, 6.4, 2.5, 2.66, -W, W, body, { rear: true }); slab(k, g, .1, 6.9, .35, .55, -W + .12, W - .12, '#1f2223', { rear: true }); slab(k, g, 1, 2.2, 2.9, 3.2, -.5, .5, '#b9bdbc', { rear: true });
  for (const t of [1.3, 5.9]) for (const e of [-1, 1]) { const a = g.at(t, e * (W - .22), .44), b = g.at(t, e * (W + .03), .44), n = seg, u = g.u; for (let j = 0; j < n; j++) { const p = j / n * 6.283, q = (j + 1) / n * 6.283, R = (c, v, r) => [c[0] + u[0] * Math.cos(v) * r, c[1] + Math.sin(v) * r, c[2] + u[1] * Math.cos(v) * r], N = [g.n[0] * e, 0, g.n[1] * e]; k.poly([b, R(b, p, .44), R(b, q, .44)], '#1b1c1d', 0, N); k.poly([R(b, p, .2).map((v, m) => v + N[m] * .01), R(b, q, .2).map((v, m) => v + N[m] * .01), b.map((v, m) => v + N[m] * .01)], '#a9adac', 0, N); } }
  for (const [s, open] of sides) {
    S.on(s, 't' + i, open ? 3.9 : 3.2, .03, open ? 1.05 : 1.85, open ? 2.7 : 4.9, 0); if (!open) continue;
    slab(k, s, .5, 3.4, 1.35, 2.45, .01, .05, '#2a2420'); slab(k, s, .6, 3.3, 1.42, 2.38, .05, .06, '#e8b766'); slab(k, s, .4, 3.5, 1.2, 1.28, .02, .5, '#c9cdca', { rear: true }); if (k.lod < 2) { k.poly([s.at(.4, .04, 2.56), s.at(3.5, .04, 2.56), s.at(3.5, 1.3, 2.9), s.at(.4, 1.3, 2.9)], ['#f2d28a', '#fff3dc', '#fdf3d0'][i], CANVAS, [0, 1, 0]); k.poly([s.at(.4, 1.3, 2.9), s.at(3.5, 1.3, 2.9), s.at(3.5, .04, 2.56), s.at(.4, .04, 2.56)], '#cdb98a', CANVAS, [0, -1, 0]); for (const t of [.5, 3.4]) beam(k, s.at(t, .05, 2), s.at(t, 1.2, 2.84), .045, '#8d9496'); } S.on(s, 'menu', 4.35, .05, 2.2, .9);
  }
}
function table(k, [x, z], i) {
  k.cyl(x, z, .5, .5, .7, .75, '#8f9896', { seg: k.lod ? 8 : 14, metal: true }); k.cyl(x, z, .045, .045, 0, 2.3, '#54595a', { seg: 6 }); k.cyl(x, z, .26, .22, 0, .07, '#54595a', { seg: 8 });
  const c = ['#2f7d5b', '#d8a02c', '#2f5f93', '#c2432b'][i % 4], n = 8, P = (a, r, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; for (let j = 0; j < n; j++) { const a = j / n * 6.283, b = (j + 1) / n * 6.283; k.poly([P(a, 1.35, 2.15), P(b, 1.35, 2.15), P(b, .02, 2.62), P(a, .02, 2.62)], j % 2 ? c : '#efe9da', CANVAS, [Math.cos((a + b) / 2) * .3, .95, Math.sin((a + b) / 2) * .3]); k.poly([P(b, 1.35, 2.14), P(a, 1.35, 2.14), P(a, .02, 2.6), P(b, .02, 2.6)], c, CANVAS, [0, -1, 0]); }
  if (!k.lod) for (let j = 0; j < 3; j++) { const a = j * 2.094 + i, p = P(a, .95, 0); k.box(p[0], p[2], .4, .4, .42, .46, '#3c6b52', { rot: -a }); for (const [u, v] of [[-.16, -.16], [.16, -.16], [.16, .16], [-.16, .16]]) k.box(p[0] + u, p[2] + v, .045, .045, 0, .42, IRON); const q = P(a, 1.14, 0); k.box(q[0], q[2], .05, .4, .46, .84, '#3c6b52', { rot: a }); }
}
function panel(k, S, [x, z, d, i]) {
  const f = turn([x, z, d], 1.36); slab(k, f, 0, 1.36, 0, .22, -.2, .2, '#8d8c86', { rear: true, finish: CONCRETE }); slab(k, f, 0, 1.36, .22, 2.85, -.13, .13, '#1b1e1f', { rear: true }); S.on(f, i === 2 ? 'map' : 'ad' + i, .68, .15, 1.56, 1.2); S.on(turn([x, z, d + 180], 1.36), i ? 'ad0' : 'map', .68, .15, 1.56, 1.2);
}
function kiosk(k, S, [x, z, d]) {
  const g = '#1f4a3b', f = turn([x - Math.sin(rad(d)) * 1.1, z + Math.cos(rad(d)) * 1.1, d], 3.6), b = turn([x, z, d], 3.6); slab(k, b, 0, 3.6, 0, 2.7, -1.1, 1.1, g, { rear: true, lo: .84 }); slab(k, b, -.35, 3.95, 2.7, 2.95, -1.45, 1.45, '#163a2e', { rear: true }); k.pyramid([b.p(-.2, -1.3), b.p(3.8, -1.3), b.p(3.8, 1.3), b.p(-.2, 1.3)], 2.95, 3.7, '#5f8f7c');
  slab(k, f, .25, 3.35, 1.05, 2.25, .01, .05, '#f0cf8d'); slab(k, f, .15, 3.45, .92, 1.04, 0, .5, '#c9b28a', { rear: true }); S.on(f, 'news', 1.8, .06, 2.48, 3.1); if (k.lod) return;
  for (let i = 0; i < 11; i++) for (const y of [1.1, 1.5, 1.88]) slab(k, f, .34 + i * .27, .34 + i * .27 + .21, y, y + .29, .05, .08, ['#b5533c', '#35618a', '#d9a441', '#e9e4d6', '#55724f'][(i + y * 10 | 0) % 5]); for (let i = 0; i < 4; i++) slab(k, f, .3 + i * .8, .9 + i * .8, .1, .8, .02, .3, ['#b82623', '#2b4f86', '#d8641f', '#2f6f4f'][i]);
}
export function square(k, S, glow, south = true) {
  for (const [r, c] of FLOORS) k.cap(r, .024, c, PAVING);
  for (const [a, b] of BANDS) { const f = frame(a, b); quad(k, [f.at(0, -.22, .034), f.at(f.L, -.22, .034), f.at(f.L, .22, .034), f.at(0, .22, .034)], [tone(k, '#5f5a54')], [0, 1, 0], GRANITE); }
  for (const [x, z] of LAMPS) lanterns(k, x, z, glow); if (k.lod > 1) return;
  for (const t of TRUCKS) truck(k, S, t); TABLES.forEach((t, i) => table(k, t, i)); for (const p of PANELS) panel(k, S, p); kiosk(k, S, KIOSK);
  for (const [x, z, d] of PLANTERS) hedge(k, [x, z], 3, 1.1, rad(d), '#77746d');
  for (const [x, z] of PITS) { for (const [a, b, c, e] of [[-.8, .8, -.8, .8]]) { quad(k, [[x + a, .03, z + c], [x + b, .03, z + c], [x + b, .03, z + e], [x + a, .03, z + e]], [tone(k, '#3e3f3d')], [0, 1, 0], GRANITE); quad(k, [[x - .45, .036, z - .45], [x + .45, .036, z - .45], [x + .45, .036, z + .45], [x - .45, .036, z + .45]], [tone(k, '#4a382b')], [0, 1, 0], SURF.GRAVEL); } }
  for (const [x, z, d] of BENCHES) { const f = turn([x, z, d], 2); for (const o of [-.2, -.07, .06, .19]) slab(k, f, 0, 2, .42, .47, o - .05, o + .05, '#7a5a3c', { rear: true }); for (const y of [.58, .72, .86]) slab(k, f, 0, 2, y, y + .09, -.32, -.28, '#7a5a3c', { rear: true }); for (const t of [.2, 1, 1.8]) { slab(k, f, t - .03, t + .03, 0, .42, -.26, .22, IRON, { rear: true, top: false }); slab(k, f, t - .03, t + .03, .42, .95, -.33, -.28, IRON, { rear: true }); } }
  for (const [x, z] of BINS) { k.cyl(x, z, .3, .33, 0, 1, '#23302b', { seg: 10 }); k.cyl(x, z, .36, .2, 1, 1.18, '#1a2420', { seg: 10 }); } RACKS.forEach(([x, z], i) => rack(k, { x, z, s: 1, bikes: 2 - i % 2 }, 40 + i));
  for (const [x, z] of BOLLARDS) { k.cyl(x, z, .15, .13, 0, .84, '#26292a', { seg: k.lod ? 6 : 10 }); if (!k.lod) k.dome(x, z, .15, .84, .12, '#26292a', { seg: 8, rings: 2 }); }
  const [tx, tz] = [275, -339]; beam(k, [tx, 0, tz], [tx, 2.9, tz], .07, '#6a7073'); for (const d of [69, 249]) S.on(turn([tx - Math.sin(rad(d)) * .05, tz + Math.cos(rad(d)) * .05, d], .7), 'taxi', .35, .02, 2.5, .68);
  const h = turn([397, -494.5, -36], 4.4); for (const t of [.5, 3.9]) beam(k, h.at(t, 0, 0), h.at(t, 0, 4.9), .14, '#7f8789'); slab(k, h, 0, 4.4, 3.1, 4.9, -.05, .05, '#14693f', { rear: true }); S.on(h, 'gway', 2.2, .07, 4, 4.3); S.on(turn([397, -494.5, 144], 4.4), 'gway', 2.2, .07, 4, 4.3);
}
