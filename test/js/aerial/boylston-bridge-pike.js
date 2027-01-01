import { SURF, rng } from './kit.js';
import { frame, quad, slab, tone, seat, lamp } from './cambridge-parts.js';
import { hole } from '../crest.js';
import { bar } from './west-parts.js';
import { shrub } from './park-parts.js';
import { NORTH_CUT, SOUTH_CUT, DECKS, KERBS, MEDIANS, PLANTERS, MASS_LAMPS, BEDS, middle } from './boylston-bridge-plan.js';

const UP = [0, 1, 0], DEEP = -6.5, CREAM = '#d9cfb4', NAVY = '#46535c', WALL = '#b4aea2', ASPHALT = '#4d4f52', GIRDER = '#5d6a66', BLACK = '#0d0e0f';
const axis = x => 55 + (x + 853) * .27, L = Math.hypot(1, .27), at = (x, o) => [x - o * .27 / L, axis(x) + o / L];

function ribbon(k, x0, x1, o0, o1, y, colour, { fade = 0, finish = SURF.CONCRETE, step = 14 } = {}) {
  const n = k.lod ? 1 : Math.max(1, Math.round((x1 - x0) / step)), C = tone(k, colour), D = tone(k, BLACK);
  for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, A = fade < 0 ? D : C, B = fade > 0 ? D : C, P = (x, o) => { const p = at(x, o); return [p[0], y, p[1]]; }; quad(k, [P(a, o0), P(b, o0), P(b, o1), P(a, o1)], fade ? [A, B, B, A] : [C], UP, finish); }
}
function floor(k, x0, x1, more) {
  const parts = [[x0 - 20, x0, -1], [x0, x1, 0], [x1, x1 + 20, 1]];
  for (const [a, b, fade] of parts) {
    ribbon(k, a, b, -13.2, 13.2, DEEP, ASPHALT, { fade }); ribbon(k, a, b, -26, -13.2, DEEP + .02, '#6b6156', { fade, finish: SURF.GRAVEL }); ribbon(k, a, b, 13.2, 24, DEEP + .02, '#8b867b', { fade });
  }
  if (k.lod) return;
  for (const o of [-12.6, -1.5, 1.5, 12.6]) ribbon(k, x0, x1, o - .09, o + .09, DEEP + .03, Math.abs(o) < 2 ? '#d9b548' : '#e4e3dd', { step: 200 });
  for (const o of [-8.9, -5.2, 5.2, 8.9]) for (let x = x0 + 1; x < x1 - 3; x += 9) ribbon(k, x, x + 3, o - .08, o + .08, DEEP + .03, '#e4e3dd', { step: 9 });
  const f = frame(at(x0 - 4, 0), at(x1 + 4, 0)); slab(k, f, 0, f.L, DEEP, DEEP + 1.05, -.16, .16, '#c0bbb0', { finish: SURF.CONCRETE, rear: true, lo: .7 }); slab(k, f, 0, f.L, DEEP, DEEP + .3, -.32, .32, '#aaa59a', { finish: SURF.CONCRETE, rear: true, lo: .7 });
  const w = frame(at(x0 - 4, -13.6), at(x1 + 4, -13.6)); slab(k, w, 0, w.L, DEEP, DEEP + 1, -.16, .16, '#b2ada2', { finish: SURF.CONCRETE, rear: true, lo: .7 });
  for (const o of [-16.6, -21]) {
    for (let x = x0; x < x1; x += k.mobile ? 1.25 : .8) { const a = at(x, o - 1.25), b = at(x, o + 1.25), t = frame(a, b); slab(k, t, 0, t.L, DEEP, DEEP + .12, -.11, .11, '#54463a', { rear: false }); }
    for (const e of [-.72, .72]) { const r = frame(at(x0 - 4, o + e), at(x1 + 4, o + e)); slab(k, r, 0, r.L, DEEP + .1, DEEP + .27, -.04, .04, '#a9a49b', { finish: SURF.IRON, rear: true }); }
  }
}
function retaining(k, a, b, top, { colour = WALL, lights = null, finish = SURF.CONCRETE, joint = 5.5 } = {}) {
  const f = frame(a, b), n = [f.n[0], 0, f.n[1]], A = tone(k, colour, .5), B = tone(k, colour, .95); quad(k, [f.at(0, 0, DEEP), f.at(f.L, 0, DEEP), f.at(f.L, 0, top), f.at(0, 0, top)], [A, A, B, B], n, finish); slab(k, f, 0, f.L, top - .14, top, -.5, .1, '#beb9ae', { finish: SURF.CONCRETE }); if (k.lod) return;
  slab(k, f, 0, f.L, -.5, -.28, 0, .08, colour, { finish, lo: .8 });
  for (let t = joint; t < f.L - 1; t += joint) { quad(k, [f.at(t - .03, .006, DEEP), f.at(t + .03, .006, DEEP), f.at(t + .03, .006, top - .6), f.at(t - .03, .006, top - .6)], [tone(k, colour, .42)], n, finish); if (lights && Math.round(t / joint) % 2) { slab(k, f, t + joint / 2 - .3, t + joint / 2 + .3, -2.3, -2.08, 0, .2, '#3d4143', { finish: SURF.IRON }); lights(f, t + joint / 2, -2.2, .21); } }
}
function beamSide(k, a, b) {
  const f = frame(a, b), n = [f.n[0], 0, f.n[1]], D = tone(k, BLACK), E = tone(k, '#24282a');
  quad(k, [f.at(0, -.9, DEEP), f.at(f.L, -.9, DEEP), f.at(f.L, -.9, -1.5), f.at(0, -.9, -1.5)], [E, E, D, D], n);
  slab(k, f, 0, f.L, -.42, .34, -.3, .14, WALL, { finish: SURF.CONCRETE }); slab(k, f, 0, f.L, -1.7, -.42, -.2, 0, GIRDER, { finish: SURF.PAINT, lo: .7 }); if (k.lod) return;
  slab(k, f, 0, f.L, -1.78, -1.66, -.2, .24, GIRDER, { finish: SURF.PAINT }); slab(k, f, 0, f.L, -.5, -.42, -.2, .2, GIRDER, { finish: SURF.PAINT });
  for (let t = 1; t < f.L; t += 2.4) slab(k, f, t - .03, t + .03, -1.66, -.5, 0, .17, GIRDER, { finish: SURF.PAINT, top: false, bottom: false });
  for (let t = 5; t < f.L - 2; t += 11) k.cyl(...f.p(t, -.5), .42, .42, DEEP, -1.7, '#9f998e', { seg: 10, cap: false, finish: SURF.CONCRETE });
}
function parapet(k, a, b, { colour = CREAM, pickets = false, fence = true, curb = .42, way = 1 } = {}) {
  const f = frame(a, b), iron = { finish: SURF.PAINT, rear: true }; slab(k, f, 0, f.L, -.2, curb, -.24, .24, '#c2bcae', { finish: SURF.CONCRETE, rear: true, lo: .8 });
  const n = Math.max(1, Math.round(f.L / 2.4)), box = (t0, t1, y0, y1, w, o = 0, c = colour) => slab(k, f, t0, t1, y0, y1, o - w, o + w, c, iron);
  for (const y of k.lod ? [1.1] : [.62, .86, 1.1]) box(0, f.L, y, y + (y > 1 ? .12 : .075), y > 1 ? .07 : .045); if (k.lod > 1) return;
  for (let i = 0; i <= n; i++) { const t = Math.min(f.L - .07, Math.max(.07, f.L * i / n)); box(t - .065, t + .065, curb, 1.18, .07); }
  if (k.lod) return;
  if (pickets) for (let t = .2; t < f.L; t += k.mobile ? .26 : .14) box(t - .011, t + .011, curb + .1, 1.1, .011);
  if (!fence) return;
  const m = Math.max(1, Math.round(f.L / 3)), g = -.2 * way, steel = '#7d8584', wire = tone(k, '#8b9392'), P = (t, y) => f.at(t, y > 2.1 ? g + way * (y - 2.1) * .75 : g, y), nn = [f.n[0], 0, f.n[1]], back = nn.map(v => -v);
  for (let i = 0; i <= m; i++) { const t = f.L * i / m; bar(k, P(t, 0), P(t, 2.1), .06, steel); bar(k, P(t, 2.1), P(t, 2.62), .055, steel); }
  for (const y of [2.1, 2.62]) bar(k, P(0, y), P(f.L, y), .04, steel);
  const line = (p, q) => { const w = .007; quad(k, [[p[0], p[1] - w, p[2]], [q[0], q[1] - w, q[2]], [q[0], q[1] + w, q[2]], [p[0], p[1] + w, p[2]]], [wire], nn, SURF.IRON); quad(k, [[p[0], p[1] - w, p[2]], [q[0], q[1] - w, q[2]], [q[0], q[1] + w, q[2]], [p[0], p[1] + w, p[2]]], [wire], back, SURF.IRON); };
  const gap = k.mobile ? .54 : .32, h = 1.62; for (let t = -h; t < f.L; t += gap) for (const s of [0, 1]) { const q0 = Math.max(0, -t) / h, q1 = Math.min(1, (f.L - t) / h); if (q1 <= q0) continue; const Y = q => .48 + (s ? 1 - q : q) * h; line(P(t + q0 * h, Y(q0)), P(t + q1 * h, Y(q1))); }
}
function opening(k, ring, name) {
  const v = [], T = k.T; for (const t of T.ShapeUtils.triangulateShape(ring.map(p => new T.Vector2(...p)), [])) for (const i of t) v.push(ring[i][0], .32, ring[i][1]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(v.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.computeBoundingSphere(); return { g, name };
}
function last(k) { const o = new k.T.Object3D(); o.name = 'drawn after the opening'; o.addEventListener('added', () => { for (const m of o.parent.children) if (m.name.startsWith('aerial-')) m.renderOrder = .6; }); o.geometry = new k.T.BufferGeometry(); o.geometry.setAttribute('position', new k.T.Float32BufferAttribute([], 3)); return o; }

export function pike(F) {
  const { k, s, glow } = F, N = NORTH_CUT, S = SOUTH_CUT; if (k.lod > 1) return;
  const lights = k.lod ? null : (f, t, y, o) => s?.on(f, 'lamp', t, o, y, .5);
  floor(k, -854, -748); retaining(k, N[0], N[1], .5, { colour: '#8f9596', finish: SURF.LIMESTONE, lights }); retaining(k, N[1], N[2], .5, { colour: '#8a5b49', finish: SURF.BRICK, lights }); retaining(k, N[2], N[3], .5, { lights }); retaining(k, N[3], N[4], .5); retaining(k, N[4], N[5], .5);
  beamSide(k, N[9], N[0]); for (let i = 5; i < 9; i++) beamSide(k, N[i], N[i + 1]);
  floor(k, -762, -686); beamSide(k, S[0], S[1]); beamSide(k, S[1], [S[1][0] + .2, S[1][1] + .1]); retaining(k, [S[1][0], S[1][1]], S[2], .5, { lights }); beamSide(k, S[2], S[3]); retaining(k, S[3], S[4], .5, { lights }); beamSide(k, S[4], S[0]);
  const shift = (a, b, d) => { const f = frame(a, b); return [f.p(0, d), f.p(f.L, d)]; };
  parapet(k, ...shift(N[9], N[0], -.1), { colour: NAVY, pickets: true, way: -1 }); for (let i = 5; i < 9; i++) parapet(k, ...shift(N[i], N[i + 1], -.1), { way: -1 });
  parapet(k, ...shift(N[2], N[3], -.1), { fence: false }); parapet(k, ...shift(N[3], N[4], -.1), { fence: false }); parapet(k, ...shift(N[4], N[5], -.1), { fence: false });
  parapet(k, ...shift(S[0], S[1], -.1), { way: -1 }); parapet(k, ...shift(S[1], S[2], -.1), { fence: false }); parapet(k, ...shift(S[2], S[3], -.1), { colour: NAVY, pickets: true, fence: false }); parapet(k, ...shift(S[3], S[4], -.1), { fence: false }); parapet(k, ...shift(S[4], S[0], -.1), { fence: false });
  const v = [N, S].map(r => opening(k, r).g), g = new k.T.BufferGeometry(); for (const key of ['position', 'normal']) g.setAttribute(key, new k.T.Float32BufferAttribute(v.flatMap(q => [...q.attributes[key].array]), 3)); g.computeBoundingSphere();
  const h = hole(k.T)(g); h.name = 'Mass Pike opening'; h.renderOrder = .5; h.children[0].renderOrder = .45; k.extras.push(h, last(k));
}
export function decks(F) {
  const { k, glow } = F; if (k.lod > 1) return;
  for (const r of DECKS) k.cap(r, .035, '#b9b4a9', SURF.CONCRETE);
  for (const [a, b] of KERBS) { const f = frame(a, b); slab(k, f, 0, f.L, -.15, .037, -.3, .02, '#bdb8ae', { finish: SURF.GRANITE, rear: true, top: true }); }
  for (const [x0, x1] of MEDIANS) { const f = frame([x0, middle(x0)], [x1, middle(x1)]); slab(k, f, 0, f.L, -.15, .05, -.72, .72, '#c3bdb0', { finish: SURF.CONCRETE, rear: true, lo: .8 }); slab(k, f, 0, .9, .04, .07, -.6, .6, '#d2b13f', { finish: SURF.PAINT, rear: true }); slab(k, f, f.L - .9, f.L, .04, .07, -.6, .6, '#d2b13f', { finish: SURF.PAINT, rear: true }); }
  const R = rng(61);
  for (const [x, w] of PLANTERS) {
    const f = frame([x - w / 2, middle(x - w / 2)], [x + w / 2, middle(x + w / 2)]), c = '#cda995'; slab(k, f, .06, w - .06, .05, .2, -.44, .44, '#8d7668', { finish: SURF.CONCRETE, rear: true }); slab(k, f, 0, w, .18, .82, -.54, .54, c, { finish: SURF.CONCRETE, rear: true, top: false, lo: .78 });
    for (const [o0, o1, t0, t1] of [[-.54, -.42, 0, w], [.42, .54, 0, w], [-.42, .42, 0, .12], [-.42, .42, w - .12, w]]) quad(k, [f.at(t0, o0, .82), f.at(t1, o0, .82), f.at(t1, o1, .82), f.at(t0, o1, .82)], [tone(k, c, 1.05)], UP, SURF.CONCRETE);
    quad(k, [f.at(.1, -.43, .74), f.at(w - .1, -.43, .74), f.at(w - .1, .43, .74), f.at(.1, .43, .74)], [tone(k, '#5a4836')], UP, SURF.GRAVEL); if (k.lod) continue;
    for (let i = 0, n = k.mobile ? 8 : 18; i < n; i++) { const p = f.p(.3 + (w - .6) * (i + R() * .5) / n, (R() - .5) * .6); tuft(k, p[0], p[1], .5 + R() * .34, ['#8e8f4c', '#a39a5a', '#76823f'][i % 3], R, .72); }
  }
  MASS_LAMPS.forEach(([x, z, d]) => lamp(k, x, z, [[-d, 0]], glow));
}
function tuft(k, x, z, h, colour, R, y) {
  const n = k.mobile ? 12 : 26;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R(), c = Math.cos(a), s = Math.sin(a), d = .03 + R() * .09, e = h * (.25 + R() * .4), t = h * (.7 + R() * .4), w = .016, q = .75 + R() * .4, A = tone(k, colour, .42), B = tone(k, colour, q), C = tone(k, colour, q * 1.25), P = (o, v, m) => [x + c * o - s * w * m, y + v, z + s * o + c * w * m];
    quad(k, [P(d, 0, -1), P(d, 0, 1), P(d + e * .45, t * .75, .7), P(d + e * .45, t * .75, -.7)], [A, A, B, B], [c * .5, .85, s * .5]); quad(k, [P(d + e * .45, t * .75, -.7), P(d + e * .45, t * .75, .7), P(d + e, t, 0)], [B, B, C], [c * .5, .85, s * .5]);
  }
}
const silent = k => new Proxy({ T: k.T, lod: 1, mobile: true, batches: { body: new Proxy({}, { get: () => () => 0 }), metal: new Proxy({}, { get: () => () => 0 }) } }, { get: (t, key) => key in t ? t[key] : () => {} });
export const handOver = ({ glow }) => { glow.length = 0; };
export const takeOver = (street, x0) => ({ k, glow }) => { if (k.lod > 1) return; const q = silent(k); for (const p of street.plan.lamps) if (p.x >= x0) lamp(q, p.x, p.z, [[0, -p.s]], glow); MASS_LAMPS.forEach(([x, z, d]) => lamp(q, x, z, [[-d, 0]], glow)); };
export const beds = (x0, x1) => ({ k }) => {
  if (k.lod > 1) return;
  BEDS.forEach(([x, z, w, d, turn = 0, seats = 0], i) => {
    if (x < x0 || x >= x1) return; const c = Math.cos(turn), s = Math.sin(turn), P = (a, b) => [x + a * c - b * s, z + a * s + b * c], ring = [P(-w / 2, -d / 2), P(w / 2, -d / 2), P(w / 2, d / 2), P(-w / 2, d / 2)], R = rng(400 + i), h = .46;
    ring.forEach((p, j) => { const f = frame(ring[(j + 1) % 4], p); slab(k, f, 0, f.L, 0, h, -.3, 0, '#b7b2a7', { finish: SURF.CONCRETE, left: false, right: false }); slab(k, f, -.05, f.L + .05, h, h + .07, -.36, .05, '#cbc6ba', { finish: SURF.LIMESTONE, rear: true }); });
    quad(k, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const q = P(a * (w / 2 - .3), b * (d / 2 - .3)); return [q[0], .42, q[1]]; }), [tone(k, '#4d3c2e')], UP, SURF.GRAVEL);
    const nx = Math.max(2, Math.round(w / (k.mobile ? 1.75 : 1.3))), nz = Math.max(1, Math.round((d - .6) / 1)); for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const q = P((a + .5) / nx * (w - .8) - w / 2 + .4 + (R() - .5) * .25, nz === 1 ? 0 : (b + .5) / nz * (d - .8) - d / 2 + .4), m = (a + b * 2 + i) % 4; if (m === 3 && !k.lod) for (let j = 0; j < 2; j++) tuft(k, q[0] + j * .25, q[1], .55, '#8c9148', R, .42); else if (k.lod) k.dome(q[0], q[1], .6, .4, .7, ['#3f5a31', '#4d6639', '#57703c'][m % 3], { seg: 6, rings: 3, finish: SURF.SHRUB }); else shrub(k, q[0], q[1], k.mobile ? .72 : .58, .6 + R() * .25, ['#4f6f3c', '#5f7d45', '#6d8a4a'][m % 3], { y: .4, seed: i * 20 + a, leaves: 14, bloom: m === 1 ? ['#d8c7e6', '#e9dfe0', '#d9a441'][i % 3] : null }); }
    for (let j = 0; j < seats; j++) { const q = P((j + .5) / seats * w - w / 2, d / 2 + .75); seat(k, { x: q[0], z: q[1], s: -1 }); }
  });
};
