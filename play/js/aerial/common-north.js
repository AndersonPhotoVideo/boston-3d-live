import { SURF, beam } from './kit.js';
import { lawnCuts } from '../lawns.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { single } from './stuart-masonry.js';
import { STREETS, GATES, FENCES, BEDS, STRIPS, TABLET, MEMORIAL, RAMPS, items, fronts, areas } from './common-north-plan.js';
import { parkFence } from './park-fence.js';
import { local, furnish, bed, pavement, gate, front, area, tuft, bloom, IRON, GREY, ROSE, PALE, G, I, B } from './common-north-parts.js';

const LINES = { beacon: [[-565, -12], [-475, -44], [-382, -73], [-299, -97], [-159, -139], [20, -193], [180, -256]], park: [[180, -256], [205, -219], [281, -123]], arlington: [[-565, -12], [-572, 16], [-515, 172], [-448, 357]], charles: [[-318, -76], [-254, 98], [-181, 278]] };
export function where(x, z) {
  let best = [1e9];
  for (const name of STREETS) { let s = 0; LINES[name].forEach((b, i, l) => { if (!i) return; const a = l[i - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], t = Math.max(0, Math.min(L, (x - a[0]) * u[0] + (z - a[1]) * u[1])), d = Math.hypot(x - a[0] - u[0] * t, z - a[1] - u[1] * t); if (d < best[0]) best = [d, name, s + t]; s += L; }); }
  return best;
}
const spans = STRIPS.map(rows => { const zs = rows.flatMap(r => [r[1], r[3]]); return [Math.min(rows[0][0], rows.at(-1)[0]) - 4, Math.max(rows[0][2], rows.at(-1)[2]) + 4, Math.min(...zs), Math.max(...zs)]; });
const inStrip = (x, z) => STRIPS.some((rows, k) => {
  const [x0, x1, z0, z1] = spans[k];
  if (x < x0 || x > x1 || z < z0 || z > z1) return false;
  for (let i = 1; i < rows.length; i++) { const [a, b, c, d] = rows[i - 1], [e, f, g, h] = rows[i], side = (p, q, r, s) => (r - p) * (z - q) - (s - q) * (x - p) >= 0; if (side(a, b, e, f) && side(e, f, g, h) && side(g, h, c, d) && side(c, d, a, b)) return true; }
  return false;
});

function crossing(k) {
  const a = [-256.5, 99.4], b = [-247.3, 95.7], f = frame(a, b), y = -.146, W = [tone(k, '#dad7cd')];
  for (let t = -.5; t < f.L + .6; t += 1.15) quad(k, [f.at(t, -3.4, y + .018), f.at(t + .58, -3.4, y + .018), f.at(t + .58, 3.4, y + .018), f.at(t, 3.4, y + .018)], W, [0, 1, 0], SURF.PAINT);
}
function plaza(k) {
  const f = frame([-250.6, 97.8], [-240.6, 93.7]), A = [tone(k, '#a5a198', .96), tone(k, '#a5a198', 1.05), tone(k, '#a5a198')];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) quad(k, [f.at(i * 1.35, -4 + j * 2, .04), f.at(i * 1.35 + 1.33, -4 + j * 2, .04), f.at(i * 1.35 + 1.33, -2.02 + j * 2, .04), f.at(i * 1.35, -2.02 + j * 2, .04)], [A[(i + j * 2) % 3]], [0, 1, 0], SURF.GRANITE);
  for (const s of [-1, 1]) {
    const o = s * 5.2; slab(k, f, 1.6, 8.8, 0, .42, o - .8, o + .8, GREY, { ...G, rear: true, lo: .8 }); quad(k, [f.at(1.75, o - .65, .43), f.at(8.65, o - .65, .43), f.at(8.65, o + .65, .43), f.at(1.75, o + .65, .43)], [tone(k, '#46352a')], [0, 1, 0], SURF.GRAVEL);
    for (let i = 0; i < (k.lod ? 7 : 26); i++) { const t = 2.1 + (i * .618 % 1) * 6.2, e = o + ((i * .377 % 1) - .5) * .95, p = f.p(t, e); tuft(k, p[0], p[1], .36, .38, .34 + (i % 4) * .05, ['#4e6c3b', '#5f7e45', '#58733d'][i % 3], 7); if (!k.lod) for (const q of [-.2, -.1, 0, .1, .2]) bloom(k, p[0] + q, p[1] + (i * q * 7 % .2), .05, .69 + (i % 4) * .05 - Math.abs(q) * .35, ['#d4446a', '#f0ece0', '#e0714a'][(i + (q > .05)) % 3]); }
  }
  for (let i = -3; i < 4; i += 2) { const p = f.p(.7, i * 1.15); k.cyl(p[0], p[1], .13, .11, 0, .86, GREY, { seg: 10, ...G }); k.dome(p[0], p[1], .11, .86, .09, GREY, { seg: 10, rings: 3, ...G }); }
}
function ramp(k, [a, b], s) {
  const f = s > 0 ? frame(a, b) : frame(b, a); slab(k, f, -.15, f.L + .15, 0, .95, -.22, .22, '#a8a49a', { ...G, rear: true, lo: .8 }); slab(k, f, -.22, f.L + .22, .95, 1.07, -.28, .28, '#bab6ab', { ...G, rear: true });
  for (const y of [1.25, 1.5]) beam(k, f.at(0, 0, y), f.at(f.L, 0, y), .045, IRON, I); for (const t of [.05, f.L / 2, f.L - .05]) beam(k, f.at(t, 0, 1.05), f.at(t, 0, 1.55), .05, IRON, I);
  slab(k, f, .5, f.L - .5, .3, .8, .22, .26, '#1f4f3a', { finish: SURF.PAINT }); slab(k, f, .62, f.L - .62, .38, .72, .26, .265, '#eeece2', { finish: SURF.PAINT });
  for (let i = 0; i < 5; i++) slab(k, f, .8 + i * .48, 1.1 + i * .48, .46, .64, .265, .268, '#1f4f3a', { finish: SURF.PAINT });
}
function memorial(k) {
  const f = frame(MEMORIAL[1], MEMORIAL[0]), f2 = frame(...MEMORIAL);
  for (const [g, face] of [[f2, 1], [f, 0]]) {
    const L = g.L; if (!face) { slab(k, g, 0, L, 0, 1.5, 0, .3, ROSE, G); continue; }
    slab(k, g, -.15, L + .15, 0, .3, -.4, .42, ROSE, { ...G, rear: true, lo: .8 }); slab(k, g, 0, L, .3, 1.5, -.3, .3, ROSE, { ...G, rear: true }); slab(k, g, -.1, L + .1, 1.5, 1.66, -.38, .38, PALE, { ...G, rear: true });
    slab(k, g, L / 2 - 1.5, L / 2 + 1.5, 1.66, 2.2, -.3, .3, ROSE, { ...G, rear: true }); slab(k, g, L / 2 - 1.62, L / 2 + 1.62, 2.2, 2.34, -.38, .38, PALE, { ...G, rear: true });
  }
  for (const g of [f, f2]) { const t = g.L / 2; slab(k, g, t - 1.2, t + 1.2, .62, 1.98, .3, .35, '#6b5333', B); if (k.lod) continue; for (let i = 0; i < 7; i++) slab(k, g, t - 1 + (i % 2) * .15, t + 1 - (i % 2) * .15, 1.76 - i * .15, 1.81 - i * .15, .35, .356, '#c29c58', B); }
}
function tablet(k) {
  const [x, z, rot] = TABLET;
  local(k, x, z, rot, () => {
    const W = '#dcd8cc', L = { finish: SURF.LIMESTONE }; k.box(0, 0, 2.7, .8, 0, .28, W, L); k.box(0, 0, 2.4, .62, .28, .62, W, L);
    for (const s of [-.94, .94]) { k.box(s, 0, .36, .42, .62, .76, W, L); k.cyl(s, 0, .135, .115, .76, 2.3, W, { seg: k.lod ? 8 : 14, ...L }); k.box(s, 0, .36, .42, 2.3, 2.42, W, L); }
    k.box(0, 0, 1.5, .24, .62, 2.3, W, L); k.box(0, 0, 2.36, .52, 2.42, 2.72, W, L); k.box(0, 0, 2.6, .7, 2.72, 2.82, W, L);
    for (const s of [-1, 1]) { k.poly([[-1.3, 2.82, s * .33], [1.3, 2.82, s * .33], [0, 3.36, s * .33]], W, SURF.LIMESTONE, [0, 0, s]); k.poly([[s * 1.34, 2.82, -.37], [s * 1.34, 2.82, .37], [0, 3.42, .37], [0, 3.42, -.37]], W, SURF.LIMESTONE, [s * .4, .9, 0]); }
    for (const g of [frame([-.5, 0], [.5, 0]), frame([.5, 0], [-.5, 0])]) { slab(k, g, -.1, 1.1, .85, 2.15, .12, .15, '#53634f', { finish: SURF.COPPER }); if (!k.lod) for (let i = 0; i < 8; i++) slab(k, g, .03 + (i % 2) * .06, .97 - (i % 2) * .06, 1.98 - i * .14, 2.03 - i * .14, .15, .155, '#b99c5f', B); }
  });
}
function frontWall(k) {
  for (const [, base, line] of FENCES) if (base) for (let i = 1; i < line.length; i++) {
    const f = frame(line[i - 1], line[i]), n = Math.max(1, Math.round(f.L / 3)); for (let j = 0; j < n; j++) { const a = f.L * j / n, b = f.L * (j + 1) / n; slab(k, f, a, b, -.1, base - .1, -.22, .22, PALE, { ...G, rear: true, lo: .82, left: !j, right: j === n - 1 }); slab(k, f, a, b, base - .1, base + .02, -.29, .29, PALE, { ...G, rear: true, left: !j, right: j === n - 1 }); }
  }
}
function statePavement(k) {
  const A = tone(k, '#8f4a3a'), edge = (s, o) => { let q = s; const l = LINES.beacon; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (q <= L || i === l.length - 1) { const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return [a[0] + u[0] * q - u[1] * o, a[1] + u[1] * q + u[0] * o]; } q -= L; } };
  const K = [5.9, 5.9, 6.0, 6.1, 6.4, 6.8, 6.95, 7.1, 7.24, 7.45, 7.68, 7.9], kerb = s => { const t = Math.max(0, Math.min(10.99, (s - 661) / 6.6)), i = Math.floor(t); return -(K[i] + (K[i + 1] - K[i]) * (t - i)) - .06; }; for (let s = 664; s < 732; s += 3) { const [a, b, c, d] = [edge(s, kerb(s)), edge(s + 3, kerb(s + 3)), edge(s + 3, -10.3), edge(s, -10.3)]; quad(k, [a, b, c, d].map(p => [p[0], .035, p[1]]), [A], [0, 1, 0], SURF.PAVING); }
}
export const stateCut = (x, z) => { if (x < 50 || x > 150 || z < -256 || z > -193) return false; const [d, n, s] = where(x, z); return n === 'beacon' && s > 663.5 && s < 732.5 && d < 10.7 && d > 5 && z < -150 && (x - 20) * -63 - (z + 193) * 160 > 0; };

const glow = [];
const collect = () => { if (!glow.length) { for (const p of items) if (p.kind === 'gas') glow.push([p.x, 3.14, p.z, '#ffcf87']); for (const [x, z] of STATION) glow.push([x, 3.05, z, '#ffe2ad']); for (const g of GATES) if (g[0] === 'main') glow.push([g[1], 4.02, g[2], '#ffd592', .31]); for (const f of fronts) if (!f.tower) { const h = frame(f.a, f.b); f.doors.forEach(([u, floor]) => { for (const e of f.i % 4 === 2 ? [1] : [-1, 1]) { const p = h.p(u + e * 1.04, .17); glow.push([p[0], floor - .15 + 2.07, p[1], '#ffcf87', .06]); } }); } } return glow; };
const STATION = [[232.6, -122.9], [241.8, -116.6], [247.2, -109.9], [256.2, -103.3]];
function stationLamps(k) { for (const [x, z] of STATION) local(k, x, z, 0, () => { k.cyl(0, 0, .2, .1, 0, .5, IRON, { seg: 8, ...I }); k.cyl(0, 0, .06, .05, .5, 2.8, IRON, { seg: 8, ...I, cap: false }); k.cyl(0, 0, .05, .14, 2.8, 2.9, IRON, { seg: 8, ...I }); k.dome(0, 0, .2, 2.9, .3, '#efe7d2', { seg: 10, rings: 4, finish: SURF.PAINT }); }); }

function shade(k, casts) {
  if (k.ready) casts = k.ready.casts; else k.casts = casts;
  const build = k.build;
  k.build = (...a) => {
    const g = build.apply(k, a);
    g.traverse(m => { if (m.name !== 'aerial-body') return; if (k.lod || !casts) { m.castShadow = false; return; } let all; m.onBeforeShadow = () => { const r = m.geometry.drawRange; all = r.count; r.count = Math.min(casts, all); }; m.onAfterShadow = () => { m.geometry.drawRange.count = all; }; });
    return g;
  };
}
const stone = single((k, world) => {
  if (world) lawnCuts.set('common north edge', { world, inside: (x, z) => inStrip(x, z) || stateCut(x, z) });
  GATES.forEach(g => gate(k, g)); memorial(k); frontWall(k); tablet(k); stationLamps(k); RAMPS.forEach((r, i) => ramp(k, r, i ? -1 : 1));
  shade(k, k.mobile ? 0 : k.batches.body.i.length);
  plaza(k); crossing(k); statePavement(k); STRIPS.forEach(r => pavement(k, r));
});
const near = (name, test) => ([x, z]) => { const [, n, s] = where(x, z); return n === name && test(s); };
function part(name, ring, street, test, far = .2) {
  const ok = near(street, test), list = items.filter(p => p.street === street && ok([p.x, p.z])), beds = BEDS.filter(ok), walls = fronts.filter(f => f.street === street && test(f.at)), yards = areas.filter(a => a.f.street === street && test(a.f.at));
  const fill = single(k => { furnish(k, list); shade(k, k.batches.body.i.length); beds.forEach((b, i) => bed(k, b, i)); walls.forEach(f => front(k, f)); yards.forEach(a => area(k, a)); });
  return { name, home: 'common', bare: true, open: true, drape: true, height: 8, error: [.03, .08, far], outline: [ring], build(k) { if (k.lod < 2) fill(k); } };
}
export const commonNorthHeroes = [
  parkFence('Common and Garden iron fences', 'common', FENCES, { glow: collect, more: stone, outline: [[[-565, -250], [265, -250], [265, 300], [-565, 300]]] }),
  part('Beacon Street at the Garden', [[-565, -40], [-330, -115], [-318, -60], [-560, 8]], 'beacon', s => s < 262),
  part('Beacon Street at Spruce Street', [[-330, -115], [-180, -160], [-165, -115], [-300, -70]], 'beacon', s => s >= 262 && s < 405),
  part('Beacon Street at the State House', [[-180, -160], [180, -270], [185, -230], [-165, -115]], 'beacon', s => s >= 405),
  part('Park Street edge', [[175, -262], [285, -125], [262, -105], [168, -238]], 'park', () => true),
  part('Arlington Street edge', [[-585, 0], [-545, 0], [-440, 300], [-470, 320]], 'arlington', () => true),
  part('Charles Street edge', [[-345, -70], [-300, -70], [-180, 250], [-215, 250]], 'charles', () => true),
];
