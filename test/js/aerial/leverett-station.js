import { SURF, beam, disc, inset } from './kit.js';
import { frame, quad, slab, tone } from './cambridge-parts.js';
import { Glasshouse, rgb } from './glasshouse.js';
import { merged } from './seaport-street-parts.js';
import { BARE, PAINTED, face, flatRoof, solid } from './leverett-parts.js';
import { TOTEM } from './leverett-plan.js';

const O = [-398.41, 194.4], U = [.82422, .56628], V = [-.56628, .82422];
const at = (u, v) => [O[0] + U[0] * u + V[0] * v, O[1] + U[1] * u + V[1] * v];
const P = (u, v, y) => { const p = at(u, v); return [p[0], y, p[1]]; };
const block = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
const north = (u0, u1, v) => frame(at(u1, v), at(u0, v)), south = (u0, u1, v) => frame(at(u0, v), at(u1, v));
const GREEN = '#17624a', DEEP = '#0f4535', GREY = '#8b9094', PALE = '#b0aca2', BRICK = '#8a4c3c', INK = '#2b3032';
const S = [V[0], 0, V[1]], N = S.map(v => -v);

export const LIFT = [5.6, 8.6, 7.2, 10.2];
const LOBBY = [[5.2, 10.2], [8.7, 10.2], [8.7, 7.2], [10.6, 7.2], [10.6, 12.2], [8, 14.6], [5.2, 14.6]].map(p => at(...p));
export const HUT = [[-386.4, 216.6], [-382.7, 215.2], [-381.1, 219], [-384.8, 220.5]];
const A = 7.15, B = 8.95, STAIR = [[10.6, 0, 15, 3.3], [15, 3.3, 16.3, 3.3], [16.3, 3.3, 20.7, 6.6], [20.7, 6.6, 22, 6.6], [22, 6.6, 26.4, 9.9], [26.4, 9.9, 28, 9.9]];
const TOWERS = [[13.1, 14.1], [18.3, 19.3], [22.9, 23.9]];
const under = u => { const [a, y, b, z] = STAIR.find(s => u <= s[2]); return y + (z - y) * (u - a) / (b - a) - .46; };
export const southOutline = [inset(HUT, -.25)];
export const southSolids = [block(...LIFT), LOBBY, HUT, block(10.7, 13, A, B), ...TOWERS.map(([a, b]) => block(a, b, A, B))];

function stair(k, g) {
  if (k.lod > 1) {
    const a = 10.6, b = 28, n = [-U[0] * .57, 1, -U[1] * .57], side = (v, lo, hi, c, m) => quad(k, [P(a, v, lo), P(b, v, 9.9 + lo), P(b, v, 9.9 + hi), P(a, v, hi)], [tone(k, c)], m, SURF.PAINT);
    for (const [v, m] of [[A, N], [B, S]]) { side(v, -.4, .3, GREEN, m); side(v, .3, 2.4, '#8fb0aa', m); side(v, 2.4, 2.75, GREY, m); }
    for (const [h, s] of [[-.4, -1], [2.75, 1]]) quad(k, [P(a, A, h), P(b, A, 9.9 + h), P(b, B, 9.9 + h), P(a, B, h)], [tone(k, s > 0 ? GREY : DEEP)], n.map(q => q * s), SURF.PAINT);
    return;
  }
  const ramp = (v, lo, hi, colour, n) => { for (const [a, y, b, z] of STAIR) quad(k, [P(a, v, y + lo), P(b, v, z + lo), P(b, v, z + hi), P(a, v, y + hi)], [tone(k, colour)], n, SURF.PAINT); };
  const deck = (v0, v1, h, colour, up, finish = 0) => { for (const [a, y, b, z] of STAIR) { const t = (z - y) / (b - a); quad(k, [P(a, v0, y + h), P(b, v0, z + h), P(b, v1, z + h), P(a, v1, y + h)], [tone(k, colour)], [-U[0] * t * up, up, -U[1] * t * up], finish); } };
  deck(A, B, -.42, DEEP, -1, SURF.PAINT);
  if (k.lod) deck(A, B, .04, '#7d7c77', 1, SURF.CONCRETE);
  for (const [v, n, m] of [[A - .06, N, S], [B + .06, S, N]]) {
    ramp(v, -.5, .2, GREEN, n); ramp(v - n[0] / V[0] * .07, .0, .2, GREEN, m);
    ramp(v, 2.38, 2.56, GREEN, n);
  }
  deck(A - .3, B + .3, 2.74, GREY, 1, SURF.MEMBRANE); deck(A - .3, B + .3, 2.56, '#6d7375', -1, SURF.PAINT);
  ramp(A - .3, 2.56, 2.74, GREY, N); ramp(B + .3, 2.56, 2.74, GREY, S);
  for (const v of [A - .05, B + .05]) for (const [a, y, b, z] of STAIR) {
    const c = Math.max(1, Math.round((b - a) / (k.lod ? 2.2 : 1.12)));
    g.pane([P(a, v, y + .2), P(b, v, z + .2), P(b, v, z + 2.38), P(a, v, y + 2.38)], 'shop');
    for (let i = 0; i <= c; i++) { const q = i / c, u = a + (b - a) * q, h = y + (z - y) * q; if (i || !a) beam(k, P(u, v, h + .15), P(u, v, h + 2.45), .07, GREEN, PAINTED); }
    if (!k.lod) for (const h of [.95, 1.66]) beam(k, P(a, v, y + h), P(b, v, z + h), h < 1 ? .06 : .045, h < 1 ? '#c6cbca' : GREEN, h < 1 ? BARE : PAINTED);
  }
  if (k.lod) return;
  const n = k.mobile ? 11 : 20, C = [tone(k, '#8b8983')], D = [tone(k, '#5d5c58')];
  for (const [a, y, b, z] of STAIR) {
    if (z === y) { quad(k, [P(a, A, y), P(b, A, y), P(b, B, y), P(a, B, y)], C, [0, 1, 0], SURF.CONCRETE); continue; }
    for (let i = 0; i < n; i++) {
      const u = a + (b - a) * i / n, w = a + (b - a) * (i + 1) / n, h = y + (z - y) * i / n, t = y + (z - y) * (i + 1) / n;
      quad(k, [P(u, A, h), P(u, B, h), P(u, B, t), P(u, A, t)], D, [-U[0], 0, -U[1]], SURF.CONCRETE); quad(k, [P(u, A, t), P(w, A, t), P(w, B, t), P(u, B, t)], C, [0, 1, 0], SURF.CONCRETE);
    }
  }
}

function lattice(k) {
  const o = PAINTED;
  for (const [a, b] of TOWERS) {
    const top = under(a);
    if (k.lod > 1) { k.box(...at((a + b) / 2, (A + B) / 2), .5, 1.2, 0, top, GREEN, { rot: Math.atan2(U[1], U[0]), ...PAINTED }); continue; }
    for (const u of [a, b]) for (const v of [A, B]) beam(k, P(u, v, 0), P(u, v, under(u)), .16, GREEN, o);
    solid(k, inset(block(a, b, A, B), -.16), 0, .3, '#a5a39c', SURF.CONCRETE, '#a5a39c', SURF.CONCRETE);
    const n = Math.max(2, Math.round((top - .3) / (k.lod ? 2.4 : 1.55))), h = (top - .3) / n;
    for (let i = 0; i < n; i++) {
      const y = .3 + i * h, z = y + h;
      for (const v of [B, A]) { if (v === A && (k.mobile || k.lod)) continue; beam(k, P(a, v, y), P(b, v, z), .07, GREEN, o); beam(k, P(b, v, y), P(a, v, z), .07, GREEN, o); beam(k, P(a, v, z), P(b, v, z), .09, GREEN, o); }
      if (!k.lod) for (const u of [a, b]) { beam(k, P(u, A, y), P(u, B, z), .07, GREEN, o); beam(k, P(u, A, z), P(u, B, z), .09, GREEN, o); }
    }
  }
}

function lift(k) {
  const [a, b, c, d] = LIFT, R = block(...LIFT), glass = { wall: '#9aa09f', finish: SURF.PAINT, glass: '#8fb0ae', refl: .5, bay: 1.5, floor: 3.4, win: [.9, .9], recess: .08, bars: [0, 1] };
  solid(k, R, 0, .8, PALE, SURF.CONCRETE); k.prism(R, .8, 14.2, glass, false); solid(k, R, 14.2, 17, '#b9bdbe', SURF.PAINT, '#3e4244');
  if (k.lod > 1) return;
  k.prism(block(a + .6, b - .6, 6.85, 7.4), 9.2, 13, { ...glass, bay: 1.8, floor: 3.8 }, false); k.cap(block(a + .6, b - .6, 6.85, 7.4), 13, GREY, SURF.MEMBRANE);
  const faces = [south(a, b, d), north(a, b, c), frame(at(a, c), at(a, d)), frame(at(b, d), at(b, c))];
  for (const f of faces) {
    for (const y of [.8, 4.2, 7.55, 10.9, 14.15]) slab(k, f, -.06, f.L + .06, y - .09, y + .09, 0, .07, '#c3c7c7', BARE);
    for (const t of [0, f.L]) slab(k, f, t - .1, t + .1, .8, 14.2, 0, .06, '#c3c7c7', { ...BARE, top: false, bottom: false });
    const [x, , z] = f.at(f.L / 2, .03, 0), q = f.at(f.L / 2, .05, 0), w = f.at(f.L / 2, .07, 0), n = f.n;
    disc(k, x, 15.6, z, .92, n, INK, PAINTED); disc(k, q[0], 15.6, q[2], .8, n, '#e9ebeb', PAINTED);
    slab(k, f, f.L / 2 - .48, f.L / 2 + .48, 15.82, 16.04, .05, .08, INK, PAINTED); slab(k, f, f.L / 2 - .12, f.L / 2 + .12, 15.06, 15.84, .05, .08, INK, PAINTED);
    if (!k.lod) for (let i = 0; i < 3; i++) for (const s of [0, 1]) slab(k, f, s ? f.L - .5 : .18, s ? f.L - .18 : .5, 14.6 + i * .7, 15.1 + i * .7, 0, .04, '#70777a', BARE);
  }
}

function lobby(k, g) {
  const ring = LOBBY, fs = [[[10.6, 7.2], [8.7, 7.2]], [[10.6, 12.2], [10.6, 9.05]], [[8, 14.6], [10.6, 12.2]], [[5.2, 14.6], [8, 14.6]], [[5.2, 10.2], [5.2, 14.6]]].map(([a, b]) => frame(at(...a), at(...b)));
  if (k.lod > 1) return solid(k, ring, 0, 3.9, '#87928f', SURF.PAINT, '#7f8588');
  solid(k, inset(ring, -.45), 3.45, 3.95, '#a9aeb0', SURF.PAINT, '#7f8588');
  k.cap(inset(ring, .1), .05, '#8d8a82', SURF.CONCRETE); k.cap(inset(ring, -.44), 3.44, '#d5d6d2', SURF.PAINT, true);
  for (const f of fs) {
    const n = Math.max(1, Math.round(f.L / 1.3)), w = f.L / n;
    slab(k, f, 0, f.L, 0, .45, -.12, .04, PALE, { rear: true, finish: SURF.CONCRETE });
    g.pane([f.at(0, 0, .45), f.at(f.L, 0, .45), f.at(f.L, 0, 3.45), f.at(0, 0, 3.45)], 'shop');
    for (let i = 0; i <= n; i++) slab(k, f, Math.max(0, i * w - .05), Math.min(f.L, i * w + .05), .45, 3.45, -.06, .06, GREEN, { ...PAINTED, rear: true, top: false, bottom: false });
    if (!k.lod) for (const y of [2.45, 3.36]) slab(k, f, 0, f.L, y - .04, y + .04, -.05, .05, GREEN, { ...PAINTED, rear: true, left: false, right: false });
  }
  if (!k.lod) {
    const f = frame(at(5.6, 10.34), at(8.6, 10.34)), s = f.n[0] * V[0] + f.n[1] * V[1] > 0 ? f : frame(f.b, f.a), o = { ...BARE, bottom: false };
    slab(k, s, .82, 2.18, .06, 2.32, 0, .05, '#8d9395', o); for (const a of [.92, 1.51]) slab(k, s, a, a + .57, .06, 2.2, .05, .07, '#b9bfc0', o); slab(k, s, 2.36, 2.52, 1, 1.42, 0, .04, '#8d9395', o);
  }
  g.room([P(8.9, 7.3, .06), P(10.4, 7.3, .06), P(10.4, 12, .06), P(8.9, 12, .06)], rgb(k.T, '#8f8b80'));
  g.room([P(5.5, 10.32, .1), P(8.6, 10.32, .1), P(8.6, 10.32, 3.4), P(5.5, 10.32, 3.4)], rgb(k.T, '#a9a392'));
}

function hut(k) {
  if (k.lod > 1) return solid(k, HUT, 0, 3.4, BRICK, SURF.BRICK, '#5f5f5c');
  k.prism(HUT, 0, .4, face(PALE, SURF.CONCRETE), false);
  k.prism(HUT, .4, 3.15, face(BRICK, SURF.BRICK), false);
  flatRoof(k, HUT, 3.15, { floor: '#5f5f5c', wall: BRICK, height: .25, thick: .22, finish: SURF.BRICK, coping: PALE, copingFinish: SURF.CONCRETE });
  const w = frame(HUT[3], HUT[0]), n = frame(HUT[0], HUT[1]), e = frame(HUT[1], HUT[2]), o = { bottom: false };
  const out = f => f.at(f.L / 2, .5, 0), mid = HUT.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]), good = f => { const q = out(f), m = f.at(f.L / 2, 0, 0); return Math.hypot(q[0] - mid[0], q[2] - mid[1]) > Math.hypot(m[0] - mid[0], m[2] - mid[1]) ? f : frame(f.b, f.a); };
  const [W, M, E, B2] = [w, n, e, frame(HUT[2], HUT[3])].map(good);
  slab(k, W, 1.1, 2.3, .05, 2.3, 0, .05, '#8f9590', { ...o, ...PAINTED }); slab(k, W, 1.2, 2.2, .05, 2.2, .05, .08, '#1c5a45', { ...o, ...PAINTED }); slab(k, W, .9, 2.5, 2.3, 2.55, 0, .06, PALE, { finish: SURF.CONCRETE });
  slab(k, M, 1.2, 2.3, 1.3, 2.3, 0, .05, '#1c5a45', PAINTED); slab(k, M, 1, 2.5, 2.3, 2.55, 0, .06, PALE, { finish: SURF.CONCRETE }); slab(k, M, 1.05, 2.45, 1.18, 1.3, 0, .09, PALE, { finish: SURF.CONCRETE });
  if (k.lod) return;
  for (let i = 0; i < 7; i++) slab(k, M, 1.26, 2.24, 1.36 + i * .135, 1.42 + i * .135, .05, .08, '#2c7a60', PAINTED);
  for (const f of [E, B2]) { slab(k, f, 2.1, 3, 1.95, 2.5, 0, .05, '#6d7371', BARE); for (let i = 0; i < 4; i++) slab(k, f, 2.16, 2.94, 2.01 + i * .12, 2.07 + i * .12, .05, .08, '#8b918f', BARE); }
  slab(k, W, 2.1, 2.14, 1, 1.2, .08, .13, '#c9cdcc', BARE); slab(k, E, .8, 1.25, 1.1, 1.75, 0, .2, '#9aa0a1', BARE); slab(k, E, .99, 1.05, 0, 1.1, .05, .11, '#9aa0a1', BARE);
}

export const southSide = k => merged(k, () => draw(k));

function draw(k) {
  const g = new Glasshouse(k, 1.1);
  stair(k, g); lattice(k); lift(k); lobby(k, g); hut(k);
  if (k.lod > 1) return;
  const r = Math.atan2(U[1], U[0]);
  k.box(...at(22, 9.75), .9, .55, .1, 1.55, '#9ca3a4', { rot: r, ...PAINTED }); k.box(...at(22, 9.75), 1.05, .7, 0, .1, PALE, { rot: r, finish: SURF.CONCRETE });
  const [x, z] = TOTEM;
  k.cyl(x, z, .09, .07, 0, 4.3, INK, { seg: k.lod ? 6 : 10, ...PAINTED });
  for (const s of [1, -1]) {
    const n = [-.66 * s, -.75 * s], f = frame([x - n[1] * .5 + n[0] * .06, z + n[0] * .5 + n[1] * .06], [x + n[1] * .5 + n[0] * .06, z - n[0] * .5 + n[1] * .06]), h = f.n[0] * n[0] + f.n[1] * n[1] > 0 ? f : frame(f.b, f.a);
    const q = o => h.at(.5, o, 0);
    disc(k, q(0)[0], 4.2, q(0)[2], .62, n, INK, PAINTED); disc(k, q(.02)[0], 4.2, q(.02)[2], .55, n, '#e9ebeb', PAINTED);
    slab(k, h, .16, .84, 4.34, 4.5, .02, .05, INK, PAINTED); slab(k, h, .42, .58, 3.82, 4.36, .02, .05, INK, PAINTED);
  }
  g.finish();
}
