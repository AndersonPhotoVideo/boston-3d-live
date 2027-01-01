import { SURF, beam, rng, disc } from './kit.js';
import { frame, slab, quad, tone, pit, rack, seat, bin, post, spike } from './cambridge-parts.js';
import { bench } from './park-parts.js';
import { SIZE } from './common-north-plan.js';
import { block, taper } from './park-fence.js';

const IRON = '#17191b', GREY = '#b4b0a6', ROSE = '#b39a8d', PALE = '#cbc6ba', PAVE = '#a9a69d';
export function local(k, x, z, rot, draw) {
  const sets = [...new Set(Object.values(k.batches))], from = sets.map(b => b.s.length), c = Math.cos(rot), s = Math.sin(rot);
  draw(k);
  sets.forEach((b, j) => { for (let i = from[j] * 3; i < b.p.length; i += 3) { const u = b.p[i], w = b.p[i + 2], a = b.n[i], e = b.n[i + 2]; b.p[i] = x + u * c - w * s; b.p[i + 2] = z + u * s + w * c; b.n[i] = Math.round(a * c - e * s); b.n[i + 2] = Math.round(a * s + e * c); } });
}
const flat = { x: 0, z: 0, s: 1 }, G = { finish: SURF.GRANITE }, I = { finish: SURF.IRON }, B = { finish: SURF.BRASS };

export function gaslight(k) {
  k.cyl(0, 0, .2, .17, 0, .16, IRON, { seg: 8, ...I }); k.cyl(0, 0, .14, .07, .16, .62, IRON, { seg: 8, ...I }); k.cyl(0, 0, .055, .042, .62, 2.85, IRON, { seg: 8, ...I  });
  for (const y of [.62, 1.5, 2.66]) k.cyl(0, 0, .085, .085, y, y + .05, IRON, { seg: 8, ...I });
  beam(k, [-.34, 2.55, 0], [.34, 2.55, 0], .032, IRON, I); taper(k, 0, 0, .05, .13, 2.85, 2.95, IRON, { ...I, rot: Math.PI / 4 });
  taper(k, 0, 0, .135, .22, 2.95, 3.38, '#e9dcb9', { rot: Math.PI / 4, cap: false, finish: SURF.PAINT });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); beam(k, [c * .135, 2.95, s * .135], [c * .225, 3.38, s * .225], .024, IRON, I); }
  taper(k, 0, 0, .26, .1, 3.38, 3.56, IRON, { ...I, rot: Math.PI / 4 }); k.cyl(0, 0, .09, .06, 3.56, 3.66, IRON, { seg: 6, ...I }); spike(k, [0, 3.66, 0], [0, 3.84, 0], .035, IRON);
}
function mailbox(k) {
  const C = '#1f3f78', P = { finish: SURF.PAINT }, n = k.lod ? 4 : 8, at = (i, x, r = .28) => { const a = Math.PI * i / n; return [x, .98 + Math.sin(a) * r, -Math.cos(a) * r]; };
  for (const x of [-.2, .2]) for (const z of [-.2, .2]) block(k, x, z, .05, .05, 0, .16, '#16294e', P);
  k.box(0, 0, .5, .56, .14, .98, C, { ...P, bottom: true });
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI; k.poly([at(i, -.25), at(i + 1, -.25), at(i + 1, .25), at(i, .25)], C, SURF.PAINT, [0, Math.sin(a), -Math.cos(a)]); for (const s of [-1, 1]) k.poly([at(i, s * .25), at(i + 1, s * .25), [s * .25, .98, 0]], C, SURF.PAINT, [s, 0, 0]); }
  if (k.lod) return;
  const f = frame([0, 0], [1, 0]); slab(k, f, -.2, .2, .72, .9, .28, .292, '#e9ebee', { finish: SURF.PAINT }); slab(k, f, -.2, .2, .5, .54, .28, .29, '#b8313a', { finish: SURF.PAINT }); slab(k, f, -.17, .17, 1.06, 1.1, .255, .33, '#8f979e', { finish: SURF.BRASS });
}
function stop(k) {
  beam(k, [0, 0, 0], [0, 2.95, 0], .06, '#8b9093', I);
  for (const s of [1, -1]) { disc(k, 0, 2.7, s * .035, .25, [0, s], '#17191a', { seg: 14 }); disc(k, 0, 2.7, s * .04, .215, [0, s], '#f3f2ee', { seg: 14 }); }
  const f = frame([0, 0], [1, 0]); for (const g of [f, frame([1, 0], [0, 0])]) { const o = g === f ? 0 : 1; slab(k, g, o - .13, o + .13, 2.77, 2.83, .04, .046, '#17191a'); slab(k, g, o - .03, o + .03, 2.55, 2.77, .04, .046, '#17191a'); slab(k, g, o - .2, o + .2, 1.75, 2.35, .03, .04, '#e8c53c', { finish: SURF.PAINT }); slab(k, g, o - .15, o + .15, 1.82, 2.1, .04, .044, '#f6f4ec'); }
}
const DRAW = {
  bed: (k, p, i) => pit(k, 0, 0, 1, 700 + i), rack: (k, p, i) => rack(k, { ...flat, bikes: 1 + i % 2 }, i), bin: k => bin(k, flat), mail: mailbox, gas: gaslight, stop,
  bench: k => bench(k, 0, 0, [0, 1]), seat: k => seat(k, flat), post: (k, p, i) => post(k, { ...flat, s: -1 }, p.more + i * 3 & 3),
};
export function furnish(k, list) {
  list.forEach((p, i) => { if (k.lod && /post|stop/.test(p.kind)) return; local(k, p.x, p.z, p.rot, q => DRAW[p.kind](q, p, i)); });
}

export function bed(k, [x, z, rot, back, front], i) {
  local(k, x, z, rot, () => {
    const w = .95, R = rng(40 + i), f = frame([0, 0], [1, 0]), S = '#9d998f';
    quad(k, [[-w, .06, -front], [w, .06, -front], [w, .06, back], [-w, .06, back]], [tone(k, '#46352a')], [0, 1, 0], SURF.GRAVEL);
    for (const [a, b, c, d] of [[-w - .1, w + .1, -front - .1, -front], [-w - .1, w + .1, back, back + .1], [-w - .1, -w, -front, back], [w, w + .1, -front, back]]) slab(k, f, a, b, 0, .09, c, d, S, { ...G, rear: true });
    if (k.lod) return;
    for (let j = 0; j < 7; j++) { const a = j * .9 + R(), r = .5 + R() * .2, u = Math.cos(a) * r * 1.2, v = Math.max(-front + .12, Math.min(back - .12, Math.sin(a) * r)); tuft(k, u, v, .16 + R() * .05, .04, .18 + R() * .08, ['#4e6b3a', '#5d7a42'][j % 2], 6); if (j % 2 === 0) bloom(k, u + .05, v, .045, .22, ['#e6c04b', '#d9d6ea', '#c9527a'][i % 3]); }
  });
}

export function pavement(k, rows) {
  const y = .035, A = [tone(k, PAVE, .98), tone(k, PAVE, 1.04), tone(k, PAVE, .93)], E = [tone(k, '#8d8a82')], C = [tone(k, '#bdb9ae')];
  for (let i = 1; i < rows.length; i++) {
    const [a, b, c, d] = rows[i - 1], [e, f, g, h] = rows[i], mix = (p, q, t) => p + (q - p) * t, line = t => [mix(a, c, t), mix(b, d, t), mix(e, g, t), mix(f, h, t)], W = Math.hypot(c - a, d - b), n = k.lod ? 1 : 2;
    const put = (t0, t1, col, up, fin) => { const [x0, z0, x1, z1] = line(t0), [x2, z2, x3, z3] = line(t1); quad(k, [[x0, y + up, z0], [x1, y + up, z1], [x3, y + up, z3], [x2, y + up, z2]], col, [0, 1, 0], fin); };
    put(0, .28 / W, C, .004, SURF.GRANITE);
    if (rows[i][4] || rows[i - 1][4]) quad(k, [[a, -.17, b], [e, -.17, f], [e, y + .004, f], [a, y + .004, b]], C, [a - c, 0, b - d], SURF.GRANITE);
    for (let j = 0; j < n; j++) put(mix(.28 / W, 1, j / n), mix(.28 / W, 1, (j + 1) / n), [A[(i * 2 + j) % 3]], 0, SURF.CONCRETE);
    if (k.lod) continue;
    const t = .012 / Math.hypot(e - a, f - b); quad(k, [[a, y + .003, b], [c, y + .003, d], [mix(c, g, t * 2), y + .003, mix(d, h, t * 2)], [mix(a, e, t * 2), y + .003, mix(b, f, t * 2)]], E, [0, 1, 0]);
    put(.64 - .006 / W, .64 + .006 / W, E, .003, 0);
  }
}

function leaf(k, a, u, w, tall) {
  const P = t => [a[0] + u[0] * t, a[1] + u[1] * t], at = (t, y) => [P(t)[0], y, P(t)[1]], H = tall ? 1.42 : .98, n = Math.round(w / (k.lod ? .4 : .14));
  for (const y of tall ? [.12, .3, 1.2] : [.12, .8]) beam(k, at(0, y), at(w, y), .04, IRON, I);
  for (const t of [0, w]) beam(k, at(t, .05), at(t, H), .045, IRON, I);
  for (let i = 1; i < n; i++) { beam(k, at(w * i / n, .1), at(w * i / n, H - .1), .021, IRON, I); if (!k.lod) spike(k, at(w * i / n, H - .1), at(w * i / n, H + .06), .03, IRON); }
  if (!k.lod) beam(k, at(.05, .16), at(w - .05, 1.16 * (tall ? 1 : .66)), .022, IRON, I);
}
function urn(k, y, c) { for (const [r0, r1, a, b] of [[.26, .2, 0, .1], [.1, .1, .1, .2], [.14, .36, .2, .42], [.36, .4, .42, .68], [.46, .46, .68, .75], [.3, .06, .75, .95]]) k.cyl(0, 0, r0, r1, y + a, y + b, c, { seg: 12, ...G }); k.dome(0, 0, .09, y + .94, .14, c, { seg: 8, rings: 3, ...G }); }
export function gate(k, [kind, x, z, ux, uz, gx, gz], lamps) {
  const [w, h] = SIZE[kind], C = { rose: ROSE, mall: ROSE, cross: GREY, state: PALE, grand: PALE, main: PALE }[kind] || GREY, rot = Math.atan2(uz, ux);
  local(k, x, z, rot, () => {
    const big = w > 1, box = (s, a, b, c = C) => k.box(0, 0, s, s, a, b, c, { ...G, bottom: true });
    box(w + .16, 0, big ? .34 : .2); if (!k.lod) taper(k, 0, 0, (w + .16) * .707, w * .707, big ? .34 : .2, big ? .42 : .26, C, { ...G  });
    box(w, .2, h - .18);
    if (big && !k.lod) for (const [a, b] of [[[0, 0], [1, 0]], [[1, 0], [0, 0]], [[0, 0], [0, 1]], [[0, 1], [0, 0]]]) { const f = frame(a, b), o = b[0] + b[1] ? 0 : 1, e = w / 2; for (const [p, q, r, s] of [[-e + .14, e - .14, .6, .66], [-e + .14, e - .14, h - .62, h - .56], [-e + .14, -e + .2, .6, h - .56], [e - .2, e - .14, .6, h - .56]]) slab(k, f, o + p, o + q, r, s, e, e + .03, C, G); }
    box(w + .1, h - .2, h - .12); box(w + .2, h - .12, h);
    if (kind === 'grand') urn(k, h, C);
    else if (kind === 'main') { box(w * .6, h, h + .16); local(k, 0, 0, 0, () => { k.cyl(0, 0, .2, .3, h + .24, h + .8, '#efe4c6', { seg: 6, cap: false, finish: SURF.PAINT }); k.cyl(0, 0, .24, .22, h + .16, h + .24, IRON, { seg: 6, ...I }); k.cyl(0, 0, .38, .1, h + .8, h + 1.04, IRON, { seg: 6, ...I }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; beam(k, [Math.cos(a) * .2, h + .24, Math.sin(a) * .2], [Math.cos(a) * .31, h + .8, Math.sin(a) * .31], .03, IRON, I); } spike(k, [0, h + 1.04, 0], [0, h + 1.3, 0], .05, IRON); }); }
    else taper(k, 0, 0, (w + .14) * .707, .02, h, h + w * .34, C, { ...G });
    if (kind === 'cross' && !k.lod) { const f = frame([1, 0], [0, 0]); slab(k, f, .78, 1.22, 1, 1.5, w / 2, w / 2 + .025, '#7a5f38', B); }
  });
  if (kind === 'main') lamps?.push([x, h + .5, z, '#ffd592', .22]);
  const dx = gx - x, dz = gz - z, half = Math.hypot(dx, dz); if (kind === 'mall' || kind === 'cross' || half > 4.6 || half < 1) return;
  const inwardX = -uz, inwardZ = ux, turnIn = kind === 'low' || kind === 'grand' || kind === 'main' || kind === 'drive' ? GARDEN(x, z) : COMMON(x, z), s = inwardX * turnIn[0] + inwardZ * turnIn[1] > 0 ? 1 : -1, l = Math.min(half - .25, 2.6);
  const d = [inwardX * s * .985 + dx / half * .17, inwardZ * s * .985 + dz / half * .17]; leaf(k, [x + dx / half * (w / 2 + .05), z + dz / half * (w / 2 + .05)], d, l, kind !== 'low');
}
const towards = (X, Z) => (x, z) => { const L = Math.hypot(X - x, Z - z); return [(X - x) / L, (Z - z) / L]; }, GARDEN = towards(-380, 130), COMMON = (x, z) => z < -222 && x < 130 && x > 60 && z < -224 ? [.35, -.94] : towards(0, 40)(x, z);

function tuft(k, x, z, r, y, h, c, n = 5) {
  const g = k.batches.body, A = tone(k, c, .72), B = tone(k, c), C = tone(k, c, 1.12), put = (u, v, e, q) => g.v([x + u * r * e, y + .15 + h * q, z + v * r * e], [u * .75, .25 + q * .6, v * .75].map((w, i, l) => w / Math.hypot(...l)), u, q, q < .1 ? A : q < .9 ? B : C, SURF.SHRUB);
  const low = [], mid = [], top = put(0, 0, 0, 1); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + x * 7, u = Math.cos(a), v = Math.sin(a); low.push(put(u, v, .8, 0)); mid.push(put(u, v, .92, .62)); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = (i + .5) / n * 6.283 + x * 7, N = [Math.cos(a), .4, Math.sin(a)]; g.tri(low[i], low[j], mid[j], N); g.tri(low[i], mid[j], mid[i], N); g.tri(mid[i], mid[j], top, N); }
}
function bloom(k, x, z, r, y, c) {
  const C = tone(k, c), D = tone(k, c, .7), t = [x, y + r * .7, z], n = 5, P = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + x * 9; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; });
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; quad(k, [a, b, t], [D, D, C], [a[0] + b[0] - 2 * x, r * 2.4, a[2] + b[2] - 2 * z]); }
}
function flowers(k, f, a, b, o, y, seed) {
  const R = rng(seed), n = Math.round((b - a) / .24), tint = [['#d9476b', '#f0ebdc'], ['#e06a3c', '#f2d25a'], ['#8e5fb0', '#efe6f2'], ['#c63a44', '#f4f0e6']][seed % 4];
  for (let i = 0; i < n; i++) { const p = f.p(a + (b - a) * (i + .5) / n, o + (R() - .5) * .08); tuft(k, p[0], p[1], .14 + R() * .04, y - .03, .14 + R() * .09, ['#4c6a39', '#5f7d44'][i % 2], 4); for (const e of R() < .6 ? [-.06, .07] : [.02]) bloom(k, p[0] + f.u[0] * e + f.n[0] * .05, p[1] + f.u[1] * e + f.n[1] * .05, .045, y + .11 + R() * .06, tint[i % 2]); }
}
export function front(k, f0, glow) {
  const { a, b, first, storey, doors, cols, tower, i, L, garden } = f0; if (tower || k.lod) return;
  const f = frame(a, b), R = rng(300 + i), base = -.15, sill = first + .45 + base, style = i % 4;
  if (style !== 3) for (const u of cols) {
    if (garden > 1 && R() < .5) continue;
    slab(k, f, u - .52, u + .52, sill - .25, sill - .03, .03, .25, ['#23282a', '#2c4433', '#6d675c'][style], { finish: SURF.PAINT, lo: .8 }); slab(k, f, u - .55, u + .55, sill - .05, sill - .02, .02, .28, ['#23282a', '#2c4433', '#6d675c'][style], { finish: SURF.PAINT });
    for (const e of [-.36, .36]) beam(k, f.at(u + e, .03, sill - .42), f.at(u + e, .22, sill - .25), .025, IRON, I);
    flowers(k, f, u - .48, u + .48, .14, sill - .03, i * 3 + 1);
  }
  for (const [u, floor] of doors) {
    const y = floor + base;
    for (const e of style === 2 ? [1] : [-1, 1]) {
      const t = u + e * 1.04, h = y + 1.95, q = (d, v) => f.at(t, d, v);
      beam(k, q(.02, h + .3), q(.17, h + .36), .025, IRON, I); slab(k, f, t - .05, t + .05, h + .12, h + .36, 0, .025, IRON, I);
      const p = f.p(t, .17); taper(k, p[0], p[1], .05, .088, h, h + .24, '#eadcb6', { rot: f.rot, finish: SURF.PAINT }); taper(k, p[0], p[1], .11, .03, h + .24, h + .35, IRON, { ...I, rot: f.rot }); taper(k, p[0], p[1], .03, .06, h - .04, h, IRON, { ...I, rot: f.rot });
      glow?.push([p[0], h + .12, p[1], '#ffcf87', .05]);
    }
    slab(k, f, u + .92, u + 1.14, y + 1.2, y + 1.5, 0, .022, '#b08a45', B); for (const v of [1.28, 1.36, 1.43]) slab(k, f, u + .95, u + 1.11, y + v, y + v + .02, .022, .025, '#5c4724');
    if (garden < 1 && i % 3 !== 1 && f0.at < 390) for (const e of [-1, 1]) for (const o of [f0.at > 105 && f0.at < 210 ? .55 : .36]) { const p = f.p(u + e * .98, o); k.box(p[0], p[1], .4, .4, 0, .44, '#3a3f40', { rot: f.rot, finish: SURF.PAINT }); k.cyl(p[0], p[1], .03, .03, .4, .7, '#5a4632', { seg: 5 }); tuft(k, p[0], p[1], .25, .5, .36, '#47663a', 7); tuft(k, p[0], p[1], .17, .82, .28, '#4f6f3e', 6); }
  }
}
export function area(k, { f: f0, a, b, out }) {
  const f = frame(f0.a, f0.b), H = 1, w = b - a, rails = k.lod ? [.94] : [.1, .82, .94];
  slab(k, f, a - .06, b + .06, 0, .1, out - .09, out + .09, '#a39f95', { ...G, rear: true });
  if (!k.lod) for (const e of [a, b]) slab(k, f, e - .07, e + .07, 0, .1, .02, out - .09, '#a39f95', G);
  for (const y of rails) { beam(k, f.at(a, out, y), f.at(b, out, y), .03, IRON, I); for (const e of [a, b]) beam(k, f.at(e, .03, y), f.at(e, out, y), .03, IRON, I); }
  for (const e of [a, b]) { beam(k, f.at(e, out, .1), f.at(e, out, 1.1), .05, IRON, I); k.dome(...f.p(e, out), .05, 1.1, .09, IRON, { seg: 6, rings: 3, ...I }); }
  const row = (n, at) => { for (let i = 1; i < n; i++) { const p = at(i / n); spike(k, [p[0], .05, p[1]], [p[0], H + .05, p[1]], .024, IRON); } };
  if (!k.lod) { row(Math.round(w / .17), t => f.p(a + w * t, out)); for (const e of [a, b]) row(Math.round(out / .19), t => f.p(e, out * t)); }
  const c = ['#486638', '#55743f', '#3f5b33'][f0.i % 3]; if (f0.i % 5 === 4) return;
  const n = k.lod ? 1 : Math.max(2, Math.round(w / .5)); if (k.lod) slab(k, f, a + .1, b - .1, 0, .6, .1, out - .16, c, { finish: SURF.SHRUB });
  else { const R = rng(90 + f0.i); quad(k, [f.at(a + .05, .03, .05), f.at(b - .05, .03, .05), f.at(b - .05, out - .1, .05), f.at(a + .05, out - .1, .05)], [tone(k, '#43342a')], [0, 1, 0], SURF.GRAVEL); for (let i = 0; i < n; i++) { const p = f.p(a + w * (i + .5) / n, out * .5); tuft(k, p[0], p[1], Math.min(.4, out * .5), .02, .5 + R() * .22, c, 6); } flowers(k, f, a + .15, b - .15, out - .24, .12, f0.i); }
}
export { tuft, bloom, IRON, GREY, ROSE, PALE, G, I, B };
