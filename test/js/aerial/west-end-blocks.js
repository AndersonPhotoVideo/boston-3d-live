import { SURF, rng, beam, rect, inset, tidy } from './kit.js';
import { TUNING } from '../surfaces.js';
import { frame, slab, quad, tone } from './cambridge-parts.js';
import { place } from './westend-parts.js';

const TURN = .27, LINE = .17, COURSE = .1354 * TUNING.texScale * (TUNING.brickScale || 1);
const { PAINT, IRON, CONCRETE, LIMESTONE, MEMBRANE } = SURF;
const flipped = (L, [a, b], flip) => flip ? [L - b, L - a] : [a, b];
const up = [0, 1, 0], down = [0, -1, 0];
const out = f => [f.n[0], 0, f.n[1]], side = (f, s) => [f.u[0] * s, 0, f.u[1] * s];
const along = (f, t) => f.a[0] * f.u[0] + f.a[1] * f.u[1] + t, sill = base => COURSE * Math.round((base + .36) / COURSE) - base, luck = (...q) => rng(q.reduce((a, v, i) => a + v * [131, 17, 7, 3][i], 5))();

function face(k, f, [t0, t1], [y0, y1], o, cols, [u, v], { cell, win, finish, glass, refl = 0, recess = 0, bars = [0, 0], seed = -1, metal = 0, turn = false }) {
  const g = k.batches.facade, n = out(f), spec = { cell: [...cell, ...win], deep: [recess, bars[0] + 8 * bars[1], seed, metal], glaze: [...glass, refl] };
  const id = [[t0, y0], [t1, y0], [t1, y1], [t0, y1]].map(([t, y], i) => { const [x, z] = f.p(t, o); return g.v([x, y + .15, z], n, ...(turn ? [v + y - y0, u + t - t0] : [u + t - t0, v + y - y0]), cols[i] || cols[0], finish, spec); });
  g.tri(id[0], id[1], id[2], n); g.tri(id[0], id[2], id[3], n);
}
const snap = (S, v) => S.finish === SURF.BRICK ? COURSE * Math.round(v / COURSE) : v;
const level = (k, S) => !k.lod && S.finish === PAINT;
const lined = (k, f, t, y, S, cols) => {
  const turn = level(k, S), gap = S.gap / S.floor;
  face(k, f, t, y, 0, cols, [along(f, t[0]), y[0] + snap(S, S.floor / 2 - S.base)], { turn, cell: turn ? [S.floor, 12] : [12, S.floor], win: turn ? [gap, 1] : [1, gap], finish: S.finish, glass: tone(k, S.wall, .5), bars: turn ? [7, 0] : [0, 7] });
};
function rolled(k, P, cols, n, finish) {
  const g = k.batches.body, id = P.map((p, i) => g.v([p[0], p[1] + .15, p[2]], n, p[1], p[0] * n[2] - p[2] * n[0], cols[i] || cols[0], finish));
  g.tri(id[0], id[1], id[2], n); g.tri(id[0], id[2], id[3], n);
}
function centred(u, w) {
  const m = u > 0 ? Math.floor(u / w - .5) : Math.ceil(u / w - .5), c = u / (m + .5);
  return c > 0 && c < 2 * w ? c : 0;
}
const sheets = (k, f, t, y, o, w, cols, finish, gap = .03) => face(k, f, t, y, o, cols, [w / 2, 20], { cell: [w, 40], win: [gap / w, 1], finish, glass: cols[0].map(v => v * .5), bars: [7, 0] });

function loggia(k, f, t0, t1, y, S, d) {
  const back = d - 1.7, hi = y + S.floor - LINE, P = f.at;
  k.wall(f.p(t0, back), f.p(t1, back), y, hi, { wall: S.inner, finish: PAINT, glass: S.glass, refl: .2, bay: (t1 - t0) / 2, floor: hi - y, win: [.66, .8], recess: .06, bars: [1, 0], seed: -5 });
  quad(k, [P(t0, back, hi - .03), P(t1, back, hi - .03), P(t1, d, hi - .03), P(t0, d, hi - .03)], [tone(k, S.slab, .45), tone(k, S.slab, .45), tone(k, S.slab, .8), tone(k, S.slab, .8)], down, CONCRETE);
  quad(k, [P(t0, back, y), P(t0, d, y), P(t0, d, hi), P(t0, back, hi)], [tone(k, S.inner, .5), tone(k, S.inner, .9), tone(k, S.inner, .9), tone(k, S.inner, .5)], side(f, 1), PAINT);
  quad(k, [P(t1, d, y), P(t1, back, y), P(t1, back, hi), P(t1, d, hi)], [tone(k, S.inner, .9), tone(k, S.inner, .5), tone(k, S.inner, .5), tone(k, S.inner, .9)], side(f, -1), PAINT);
  const front = k.lod ? d : 0;
  if (front > back) quad(k, [P(t0, back, y + .05), P(t1, back, y + .05), P(t1, front, y + .05), P(t0, front, y + .05)], [tone(k, S.slab, .6)], up, CONCRETE);
}

function stack(k, f, [t0, t1], S, { proud, parts = 2, open = () => false, seed = 1 }) {
  const far = k.lod > 1, near = !k.lod, P = f.at, n = S.floors, base = S.base, top = base + n * S.floor, s = S.sill, d = proud, N = out(f);
  const pane = { wall: far ? tone(k, S.panel).map((v, i) => v * .8 + tone(k, S.slab)[i] * .2) : S.frame, finish: far ? S.panelFinish : IRON, metal: far ? 0 : .35, glass: S.glass, refl: S.refl, floor: S.floor, win: [.975, S.ribbon], recess: .05, bars: [1, 0] };
  const body = (P, c, n) => near && S.panelFinish === PAINT && !n[1] ? rolled(k, P, c, n, PAINT) : quad(k, P, c, n, S.panelFinish), age = (i, j = 0, q = 0) => 1 + (luck(seed, i, j, q) - .5) * S.vary;
  const C = [tone(k, S.panel)], D = tone(k, S.panel, .82);
  for (let i = 0, m = near ? n : 1; i < m; i++) {
    const a = base + (top - base) * i / m, b = base + (top - base) * (i + 1) / m, x = near ? age(i, 8) : 1, E = tone(k, S.panel, x), G = tone(k, S.panel, x * .82);
    body([P(t0, 0, a), P(t0, d, a), P(t0, d, b), P(t0, 0, b)], [G, E, E, G], side(f, -1));
    body([P(t1, d, a), P(t1, 0, a), P(t1, 0, b), P(t1, d, b)], [E, G, G, E], side(f, 1));
  }
  quad(k, [P(t0, 0, base), P(t1, 0, base), P(t1, d, base), P(t0, d, base)], [tone(k, S.slab, .5), tone(k, S.slab, .5), tone(k, S.slab, .75), tone(k, S.slab, .75)], down, CONCRETE);
  quad(k, [P(t0, 0, top + .05), P(t1, 0, top + .05), P(t1, d + .09, top + .05), P(t0, d + .09, top + .05)], [tone(k, S.cap)], up, MEMBRANE);
  if (far) k.wall(f.p(t0), f.p(t1), top, top + s, { wall: S.wall, finish: S.finish, blank: true }); else lined(k, f, [t0, t1], [top, top + s], S, [tone(k, S.wall, .9)]);
  const W = (t1 - t0) / parts, glassAt = far ? d : d - .14, bay = W / Math.max(1, Math.round(W / 1.95));
  for (let j = 0; j < parts; j++) {
    const a = t0 + j * W, b = a + W;
    let from = -1;
    for (let i = 0; i <= n; i++) {
      const shut = i < n && (far || !open(i, j)), y = base + i * S.floor;
      if (shut && from < 0) from = i;
      if (!shut && from >= 0) { k.wall(f.p(a, glassAt), f.p(b, glassAt), base + from * S.floor + s, y + s - (i === n ? s : 0), { ...pane, bay, seed: -(seed + j * 3 + from % 4) }); from = -1; }
      if (i === n) break;
      if (!shut) loggia(k, f, a + (j ? .1 : 0), b - (j < parts - 1 && open(i, j + 1) ? .1 : 0), y, S, d - .1);
      if (!shut && j) quad(k, [P(a - .1, d - .1, y), P(a + .1, d - .1, y), P(a + .1, d - .1, y + S.floor), P(a - .1, d - .1, y + S.floor)], [tone(k, S.slab)], N, LIMESTONE);
      if (near && shut && j && !open(i, j - 1)) slab(k, f, a - .07, a + .07, y + .9, y + S.floor - LINE, d - .14, d - .05, S.sash, { finish: IRON, top: false, bottom: false });
    }
  }
  if (far) return body([P(t0, d + .02, base), P(t1, d + .02, base), P(t1, d + .02, base + s), P(t0, d + .02, base + s)], C, N);
  for (let i = 0; i <= n; i++) {
    const y = base + i * S.floor, old = luck(seed, i, 5);
    slab(k, f, t0 - .05, t1 + .05, y - LINE, y + .05, 0, d + .09, S.slab, { finish: LIMESTONE, top: near && i < n, bottom: i > 0, lo: .84 + old * .1, hi: .95 + old * .07 });
    if (i === n) break;
    const r = y + .95, lip = near ? r - .06 : r;
    for (let j = 0, m = near ? parts : 1, w = (t1 - t0) / m; j < m; j++) {
      const a = t0 + j * w, x = age(i, j), A = tone(k, S.panel, x * .93), B = tone(k, S.panel, x);
      body([P(a, d, y + .05), P(a + w, d, y + .05), P(a + w, d, lip), P(a, d, lip)], [A, tone(k, S.panel, age(i, j, 1) * .93), B, B], N);
    }
    if (!near) continue;
    quad(k, [P(t0, d, lip), P(t1, d, lip), P(t1, d, r), P(t0, d, r)], [tone(k, S.sash)], N, IRON);
    quad(k, [P(t0, d, r), P(t1, d, r), P(t1, d - .14, r), P(t0, d - .14, r)], [tone(k, S.sash, 1.3)], up, IRON);
    for (let j = 0; j < parts; j++) if (open(i, j)) {
      const a = t0 + j * W, b = a + W;
      body([P(b, d - .1, y + .05), P(a, d - .1, y + .05), P(a, d - .1, r), P(b, d - .1, r)], [D], [-N[0], 0, -N[2]]);
      slab(k, f, a + .06, b - .06, r + .1, r + .15, d - .1, d - .04, S.rail, { left: false, right: false, finish: IRON });
    }
  }
}

function elevation(k, f, plan, S, seed) {
  const L = f.L, y0 = S.base + S.sill, y1 = y0 + S.floors * S.floor, near = !k.lod, far = k.lod > 1, H = S.window * S.floor + .12;
  const wins = plan.win.map(t => ({ t: flipped(L, t, plan.flip) })), bays = plan.bays.map(b => ({ ...b, bay: true, t: flipped(L, b.t, plan.flip) }));
  const all = [...wins, ...bays].sort((a, b) => a.t[0] - b.t[0]), plain = { wall: S.wall, finish: S.finish, blank: true };
  const worn = (t, y) => tone(k, S.wall, 1 + S.wear * (.035 * Math.sin(t * .31 + seed * 1.7 + y * .11) + .02 * Math.sin(t * .9 - y * .23 + seed)) - .1 * Math.exp((y - y1) / 2.5) - .05 * Math.exp((y0 - y) / 3));
  const cuts = near ? [0, .12, .38, .65, .88, 1].map(v => y0 + v * (y1 - y0)) : [y0, y1];
  const solid = (a, b) => {
    if (b - a < .03) return;
    if (far) return k.wall(f.p(a), f.p(b), y0, y1, plain);
    if (near) { a = Math.max(0, a - .01); b = Math.min(L, b + .01); }
    for (let i = 1; i < cuts.length; i++) { const p = cuts[i - 1], q = cuts[i]; lined(k, f, [a, b], [p, q], S, near ? [worn(a, p), worn(b, p), worn(b, q), worn(a, q)] : [tone(k, S.wall)]); }
  };
  let t = 0;
  all.forEach((c, i) => {
    const [a, b] = c.t, g = c.bay ? 0 : .06;
    solid(t, a - g); t = b + g;
    if (c.bay) {
      const r = rng(seed * 31 + i * 7), holes = new Set();
      for (let q = 0; q < S.floors * (c.parts || 2); q++) if (r() < (c.share ?? S.share)) holes.add(q);
      const open = c.open ? (i, j) => c.open(S.floors - i, j) : (i, j) => holes.has(i * (c.parts || 2) + j);
      stack(k, f, c.t, S, { proud: c.proud, parts: c.parts || 2, open, seed: seed + i });
      return;
    }
    const w = b - a + 2 * g, id = -(seed + i * 2 + 1), bars = [b - a > 1.5 ? 1 : 0, 1];
    const u = along(f, a - g), cell = centred(u + w / 2, w);
    if (!near) return face(k, f, [a - g, b + g], [y0, y1], 0, [tone(k, S.wall)], [u, 0], { cell: [cell, S.floor], win: [(b - a) / cell, S.window], finish: S.finish, glass: tone(k, S.glass), refl: S.refl, recess: .16, bars, seed: id });
    let y = y0;
    for (let j = 0; j <= S.floors; j++) {
      const lo = j < S.floors ? y0 + (j + .5) * S.floor - H / 2 : y1, wet = q => j ? 1 - .11 * S.wear * luck(seed, i, j, q) : 1;
      lined(k, f, [a - g, b + g], [y, lo], S, [worn(a, y), worn(b, y), worn(b, lo).map(v => v * (j < S.floors ? wet(1) : 1)), worn(a, lo).map(v => v * (j < S.floors ? wet(2) : 1))]);
      if (j === S.floors) break;
      face(k, f, [a - g, b + g], [lo, lo + H], 0, [tone(k, S.sash)], [u, j * H], { cell: [cell, H], win: [(b - a) / cell, 1 - .12 / H], finish: IRON, glass: tone(k, S.glass), refl: S.refl, recess: .14, bars, seed: id, metal: .35 });
      if (S.ledge) slab(k, f, a - .07, b + .07, lo - .09, lo + .01, 0, .06, S.ledge, { finish: S.finish, left: false, right: false, lo: .86, hi: 1.04 });
      y = lo + H;
    }
  });
  solid(t, L);
}

function foot(k, f, list, S) {
  const h = S.base + S.sill, near = !k.lod, far = k.lod > 1, A = tone(k, S.stone, .84), B = tone(k, S.stone);
  const KIND = {
    glass: { wall: '#3f4344', finish: IRON, metal: .35, glass: '#46555d', refl: .4, bay: 1.7, win: [.95, .78], recess: .3, bars: [0, 1] },
    strip: { wall: S.stone, finish: CONCRETE, glass: '#39444a', refl: .35, bay: 2.2, win: [.9, .34], recess: .25, bars: [1, 0], seed: -3 },
    louvre: { wall: S.stone, finish: CONCRETE, glass: '#54585a', refl: .05, bay: 2.1, win: [.86, .62], recess: .12, bars: [0, 7], seed: -2 },
  };
  const cast = (a, b, y0, y1) => quad(k, [f.at(a, 0, y0), f.at(b, 0, y0), f.at(b, 0, y1), f.at(a, 0, y1)], y0 ? [B] : [A, A, B, B], out(f), CONCRETE);
  let t = 0;
  for (const [a, b, kind] of [...list, [f.L, f.L]]) {
    if (a - t > .03) cast(t, a, 0, h);
    t = b;
    if (b - a < .1) continue;
    const s = KIND[kind], [w, v] = s.win, lo = h * (.5 - v / 2), hi = h - lo;
    if (kind === 'glass' || far) k.wall(f.p(a), f.p(b), 0, h, { ...s, floor: h });
    else { cast(a, b, 0, lo); cast(a, b, hi, h); k.wall(f.p(a), f.p(b), lo, hi, { ...s, wall: kind === 'strip' ? S.sash : '#6b6f70', finish: IRON, metal: .35, floor: hi - lo, win: [w + .05, .95] }); }
    if (near) for (const c of [a, b]) slab(k, f, c - .22, c + .22, 0, h - .25, 0, .14, S.stone, { bottom: false, finish: CONCRETE, lo: .84 });
  }
  if (!far) slab(k, f, -.07, f.L + .07, h - .25, h, 0, .08, S.slab, { left: false, right: false, finish: LIMESTONE, lo: .9 });
}

function planter(k, f, t0, t1, o0, o1, seed, { high = .55, stone = '#a7a296', green = '#4a6136', hedge = .5 } = {}) {
  if (k.lod > 1) return;
  slab(k, f, t0, t1, 0, high, o0, o1, stone, { bottom: false, rear: true, finish: CONCRETE, top: false, lo: .84 });
  const q = (a, b, c, d, y, colour, finish = LIMESTONE) => quad(k, [f.at(a, d, y), f.at(b, d, y), f.at(b, c, y), f.at(a, c, y)], [tone(k, colour)], up, finish);
  if (!k.lod) { q(t0, t1, o1 - .2, o1, high + .01, stone); q(t0, t1, o0, o0 + .2, high + .01, stone); q(t0, t0 + .2, o0 + .2, o1 - .2, high + .01, stone); q(t1 - .2, t1, o0 + .2, o1 - .2, high + .01, stone); }
  q(t0 + .2, t1 - .2, o0 + .2, o1 - .2, high - .08, '#3f3026', SURF.GRAVEL);
  const R = rng(seed), m = Math.max(1, Math.round((t1 - t0) / (k.lod ? 2.8 : 1.7))), mid = (o0 + o1) / 2;
  for (let i = 0; i < m; i++) {
    const [x, z] = f.p(t0 + (i + .5) * (t1 - t0) / m + (R() - .5) * .4, mid + (R() - .5) * .2), r = Math.min((o1 - o0) / 2 - .05, .72 + R() * .3);
    k.dome(x, z, k.lod ? r * 1.25 : r, high - .1, hedge + R() * .5, green, { rz: r, rot: f.rot, seg: 8, rings: 3, finish: SURF.SHRUB });
  }
}

const canopy = (k, f, t0, t1, o0, o1, y, colour, thick = .42) => { if (k.lod < 2) slab(k, f, t0, t1, y, y + thick, o0, o1, colour, { under: .7, finish: PAINT }); };

function vents(k, spots, y, colour = '#dcdcd6') {
  if (k.lod) return;
  for (const [x, z] of spots) { k.cyl(x, z, .16, .16, y, y + .55, colour, { seg: 6, cap: false, finish: PAINT }); k.cyl(x, z, .4, .3, y + .55, y + .85, colour, { seg: 6, finish: PAINT }); }
}

function fanUnit(k, x, z, w, d, y, h) {
  if (k.lod > 1) return;
  k.box(x, z, w, d, y + .4, y + h, '#a9adad', { rot: TURN, bottom: true, finish: IRON });
  const c = Math.cos(TURN), s = Math.sin(TURN), r = Math.min(w / 4, d / 2) * .82;
  for (const e of [-1, 1]) { k.cyl(x + c * e * w / 4, z + s * e * w / 4, r, r, y + h, y + h + .28, '#7d8284', { seg: 12, cap: false, finish: IRON }); k.cyl(x + c * e * w / 4, z + s * e * w / 4, r * .96, r * .96, y + h, y + h + .08, '#33383a', { seg: 12, finish: IRON }); }
}

function rack(k, x, z, w, d, y, h, cols) {
  if (k.lod) return;
  const c = Math.cos(TURN), s = Math.sin(TURN), at = (u, v, h) => [x + c * u - s * v, h, z + s * u + c * v], C = '#c9cbc7';
  for (const v of [-d / 2, 0, d / 2]) beam(k, at(-w / 2, v, y + h), at(w / 2, v, y + h), .14, C, { finish: IRON });
  for (let i = 0; i <= cols; i++) {
    const u = -w / 2 + i * w / cols;
    beam(k, at(u, -d / 2, y + h), at(u, d / 2, y + h), .12, C, { finish: IRON });
    for (const v of [-d / 2, d / 2]) beam(k, at(u, v, y), at(u, v, y + h), .12, C, { finish: IRON });
  }
}

function edge(k, ring, S, top) {
  const y = S.base + S.sill + S.floors * S.floor;
  if (k.lod > 1) { k.prism(ring, y, top, { wall: S.wall, finish: S.finish, blank: true }, false); k.cap(ring, top, S.roof, S.roofFinish); return y; }
  const r = tidy(ring), q = inset(r, .3);
  k.cap(q, y, S.roof, S.roofFinish);
  r.forEach((p, i) => {
    const j = (i + 1) % r.length, o = [r[i][1] - r[j][1], 0, r[j][0] - r[i][0]], V = (p, h) => [p[0], h, p[1]];
    const f = frame(p, r[j]); lined(k, f, [0, f.L], [y, top], S, [tone(k, S.wall, .9), tone(k, S.wall, .9), tone(k, S.wall, .84), tone(k, S.wall, .84)]);
    k.poly([V(q[i], y), V(q[j], y), V(q[j], top), V(q[i], top)], S.wall, S.finish, [-o[0], 0, -o[2]]);
    k.poly([V(r[i], top), V(r[j], top), V(q[j], top), V(q[i], top)], S.coping, LIMESTONE, up);
  });
  return y;
}

const quoin = ([se, sw, nw, ne]) => ({ n: frame(ne, nw), w: frame(nw, sw), s: frame(sw, se), e: frame(se, ne) });
const tower = ({ name, ring, height, build, walls, open = false }) => {
  const outline = [place('zakim', ring)];
  return { name, home: 'zakim', wide: true, ghost: true, open, height, outline, error: [.2, 1, 3], build: k => build(k, outline[0]), ...(walls ? { walls: walls(outline[0]) } : {}) };
};
const room = (k, ring, y, top, wall, bay, win, roof) => { k.prism(ring, y, top, { wall, finish: PAINT, glass: '#565b5d', refl: .05, bay, floor: top - y, win, recess: .1, bars: [0, 7], seed: 3 }, false); k.cap(ring, top, roof, MEMBRANE); };
const plot = (f, t0, t1, o0, o1) => [f.p(t0, o0), f.p(t1, o0), f.p(t1, o1), f.p(t0, o1), f.p(t0, o0)];

const EIGHT = {
  base: 3.37, floor: 2.62, floors: 23, sill: sill(3.37), wear: 1, wall: '#c08653', finish: SURF.BRICK, gap: .045, vary: .1, sash: '#2e2e2f', panel: '#c08653', panelFinish: SURF.BRICK, slab: '#d3cec2', rail: '#4a4744', inner: '#a39484', frame: '#57524d',
  glass: '#56626a', refl: .34, window: .53, ribbon: .575, share: .2, stone: '#b3ab9d', cap: '#77746e', roof: '#d3d4cf', roofFinish: MEMBRANE, coping: '#cfcabf',
};
const EIGHT_OPEN = { 3: [1], 7: [0, 1], 9: [1], 10: [0, 1], 15: [0], 17: [1], 18: [1], 21: [0, 1] };
const EIGHT_BEDS = [[1.2, 7.4], [23.4, 31.6]];
const eight = tower({
  name: 'Eight Whittier Place', height: 70, ring: [[60.9, -768.7], [29.3, -777.8], [39, -811.5], [70.6, -802.5]],
  walls: r => { const F = quoin(r); return EIGHT_BEDS.map(([a, b]) => plot(F.n, a, b, .5, 2.3)); },
  build(k, r) {
    const S = EIGHT, F = quoin(r), proud = 1.1;
    const end = { win: [[3.5, 5.6], [8.5, 10.5], [23.7, 25.7], [28.5, 30.5]], bays: [{ t: [12, 21.5], proud }] }, long = { win: [[9, 11.9], [13.5, 16.8], [28.1, 30.2]], bays: [{ t: [4, 7.8], proud, parts: 1 }, { t: [18.2, 27.1], proud }] };
    elevation(k, F.n, { ...end, bays: [{ ...end.bays[0], open: (i, j) => !!EIGHT_OPEN[i]?.includes(j) }] }, S, 1);
    elevation(k, F.w, long, S, 2);
    elevation(k, F.s, end, S, 3);
    elevation(k, F.e, { ...long, flip: true }, S, 4);
    foot(k, F.n, [[8.2, 11.4, 'strip'], [12.4, 21.1, 'glass'], [23.4, 27.8, 'strip']], S);
    foot(k, F.w, [[4, 7.8, 'louvre'], [10, 15.6, 'strip'], [18.6, 26.7, 'glass']], S);
    foot(k, F.s, [[4, 9.8, 'louvre'], [12.4, 21.1, 'glass'], [24, 28.4, 'strip']], S);
    foot(k, F.e, [[8.4, 16.5, 'glass'], [19.5, 25.1, 'strip'], [27.3, 31.1, 'louvre']], S);
    canopy(k, F.n, 14.2, 19.3, 0, 3.1, 2.66, '#33363a');
    EIGHT_BEDS.forEach(([a, b], i) => planter(k, F.n, a, b, .5, 2.3, 11 + i));
    const y = edge(k, r, S, 65), plant = rect(-359.6, 346.2, 9.2, 8.6, TURN);
    room(k, plant, y, 68.5, '#9a948a', 3, [.6, .5], '#85847f');
    k.cyl(-358.6, 350.4, 2.3, 2.3, y, 69.7, '#b9a68c', { seg: 18, finish: PAINT });
    if (k.lod > 1) return;
    fanUnit(k, -355.3, 338.2, 5.4, 3.4, y, 2.9);
    for (let i = 0; i < 17; i++) { if (i === 8) continue; const [x, z] = F.n.p(2.2 + i * 1.78, -1.9); k.box(x, z, 1, .16, y + .5, y + 3, '#e3e4df', { rot: F.n.rot, bottom: !k.lod, finish: PAINT }); }
    rack(k, -357.6, 337.6, 25, 7.6, y, 2, 6);
    vents(k, [[-368.4, 347.5], [-366.2, 356.2], [-350.6, 349.6], [-353.5, 357.8], [-362.3, 360.4], [-371.6, 353.8]], y);
    if (!k.lod) for (const t of [4.1, 6.6, 7.5]) { const [x, z] = F.n.p(F.n.L - t, -.9); k.cyl(x, z, .05, .04, 64.9, 67.6, '#d5d6d2', { seg: 5, finish: IRON }); }
  },
});

const TEN = {
  base: 4.1, floor: 2.55, floors: 23, sill: .368, wear: .4, ledge: '#cbced1', wall: '#c2c5c9', finish: PAINT, gap: .045, vary: .03, sash: '#3a4145', panel: '#8cb9d0', panelFinish: PAINT, slab: '#d2d9d9', rail: '#8d9799', inner: '#8fa0a5', frame: '#5f6a6e',
  glass: '#4f5d67', refl: .4, window: .54, ribbon: .575, share: 0, stone: '#a3a39f', cap: '#86898a', roof: '#857c71', roofFinish: SURF.GRAVEL, coping: '#c3c7c6',
};
const TEN_WALL = [0, 33.5], BAND = '#b3b6b3';
const ten = tower({
  name: 'Ten Emerson Place', height: 68.3, ring: [[-55.4, -742.4], [-86.5, -751.3], [-77.3, -783.1], [-46.2, -774.2]],
  walls: r => { const F = quoin(r); return [plot(F.n, ...TEN_WALL, 2.1, 2.4)]; },
  build(k, r) {
    const S = TEN, F = quoin(r), proud = 1.2;
    const end = { win: [[.6, 2.6], [3.3, 4.2], [7.7, 9.7], [22.6, 24.7], [28.1, 29.2], [29.8, 31.8]], bays: [{ t: [10.9, 21.7], proud }] };
    const long = { win: [[5, 7], [18.5, 20.2], [21.2, 22.3], [23, 24.1], [24.6, 26.5]], bays: [{ t: [7.7, 17.8], proud }, { t: [28.2, 32.2], proud, parts: 1 }] };
    elevation(k, F.n, end, S, 5); elevation(k, F.w, long, S, 6); elevation(k, F.s, end, S, 7); elevation(k, F.e, { ...long, flip: true }, S, 8);
    foot(k, F.n, [[1.2, 8.6, 'strip'], [11.3, 21.3, 'glass'], [23, 30.8, 'louvre']], S);
    foot(k, F.w, [[1, 6.4, 'louvre'], [8.1, 17.4, 'glass'], [19, 26.6, 'strip']], S);
    foot(k, F.s, [[3, 8.4, 'strip'], [11.3, 21.3, 'glass'], [24, 29.4, 'strip']], S);
    foot(k, F.e, [[1, 4.8, 'louvre'], [6.6, 14.2, 'strip'], [15.7, 25, 'glass']], S);
    canopy(k, F.s, 13.6, 19.4, 0, 3.2, 3, '#4b5356');
    const y = edge(k, r, S, 63.8), lo = 64.5, hi = 68.3, skin = tidy(r), core = inset(skin, .32);
    if (k.lod > 1) k.prism(skin, lo, hi, { wall: BAND, finish: PAINT, blank: true }, false);
    skin.forEach((p, i) => {
      const j = (i + 1) % skin.length, n = [skin[j][1] - p[1], 0, p[0] - skin[j][0]], V = (p, h) => [p[0], h, p[1]];
      k.poly([V(core[i], lo), V(core[j], lo), V(core[j], hi), V(core[i], hi)], BAND, PAINT, n);
      if (k.lod > 1) return;
      k.poly([V(p, hi), V(skin[j], hi), V(core[j], hi), V(core[i], hi)], '#c6c9c6', IRON, up);
      k.poly([V(p, lo), V(skin[j], lo), V(core[j], lo), V(core[i], lo)], '#7b7f7e', PAINT, down);
      const f = frame(p, skin[j]), m = k.lod ? 5 : 8, w = f.L / 24, c = k.lod ? 1 : 24;
      for (let q = 0; q < m; q++) { const t = .5 + q * (f.L - 1) / (m - 1); beam(k, f.at(t, -.16, 63.8), f.at(t, -.16, lo), .16, '#4c5254', { finish: IRON }); }
      for (let q = 0; q < c; q++) { const x = k.lod ? 1 : .95 + .08 * luck(i, q), y = k.lod ? 1 : .9 + .1 * luck(i, q, 3); sheets(k, f, [q * f.L / c, (q + 1) * f.L / c], [lo, hi], 0, w, [tone(k, BAND, x * y), tone(k, BAND, x), tone(k, BAND, x), tone(k, BAND, x * .97)], PAINT); }
    });
    room(k, rect(-476.5, 375.4, 9, 8, TURN), y, 67.4, '#8f9190', 3, [.6, .5], '#7b7d7c');
    if (k.lod > 1) return;
    for (const [x, z] of [[-476.4, 368.2], [-480.9, 370.7], [-472.6, 369.5]]) { k.cyl(x, z, 1.8, 1.8, y, y + 2.9, '#8b8f90', { seg: 14, finish: IRON }); k.cyl(x, z, .5, .4, y + 2.9, y + 3.3, '#d9dad6', { seg: 6, finish: PAINT }); }
    fanUnit(k, -477.9, 385, 5.2, 3.8, y, 2.9);
    rack(k, -487.8, 378.6, 9.6, 7.4, y, 2, 4); rack(k, -470.2, 385, 7.4, 7, y, 2, 3);
    vents(k, [[-481, 358.4], [-484.7, 361], [-478.5, 362.2], [-463.8, 363.1], [-467.9, 365.1], [-462, 367.1], [-469, 372.8], [-470, 377.7], [-483.2, 374]], y);
    slab(k, F.n, ...TEN_WALL, 0, .95, 2.1, 2.4, '#b9b6ae', { bottom: false, rear: true, finish: CONCRETE });
    if (!k.lod) slab(k, F.n, TEN_WALL[0] - .05, TEN_WALL[1] + .05, .95, 1.05, 2.05, 2.45, '#cfccc4', { rear: true, finish: LIMESTONE });
    const R = rng(9), m = k.lod ? 7 : 13;
    for (let i = 0; i < m; i++) { const [x, z] = F.n.p(.8 + (i + .5) * 31 / m, 1.1 + (R() - .5) * .3), q = .7 + R() * .25; k.dome(x, z, k.lod ? q * 1.5 : q, 0, .9 + R() * .6, '#46603a', { rz: q, rot: F.n.rot, seg: 8, rings: 3, finish: SURF.SHRUB }); }
  },
});

const SIX = {
  base: 5.07, floor: 2.707, floors: 15, sill: .346, wear: .4, ledge: '#c4c3ba', wall: '#b9b8ae', finish: PAINT, gap: .06, vary: .03, sash: '#2c2d2e', panel: '#a48772', panelFinish: PAINT, slab: '#d8d4c8', rail: '#4d4a46', inner: '#b9b2a4', frame: '#5b5650',
  glass: '#56636b', refl: .34, window: .5, ribbon: .56, share: .12, stone: '#b1ab9e', cap: '#7e7d78', roof: '#b7b8b3', roofFinish: MEMBRANE, coping: '#dcd9d0',
};
const SIX_RING = [[113.9, -789.5], [92.9, -795.4], [96.3, -807.2], [94.5, -807.7], [98.7, -822.7], [101, -822.1], [102.9, -828.9], [100.5, -829.5], [104.7, -844.4], [107.4, -843.7], [110.8, -855.5], [130.9, -849.9], [128.9, -843], [131.3, -842.4], [125.8, -823.1], [123.4, -823.8], [121.3, -816.2], [124, -815.5], [118.6, -796.5], [116.1, -797.2]];
const SIX_CORE = r => [r[0], r[1], r[10], r[11]], SIX_BEDS = [[3, 10.4], [28.6, 34], [52.4, 60]], SIX_POSTS = [13.9, 17.6, 21.3, 25, 36.6, 40.6, 44.6, 48.6];
const six = tower({
  name: 'Six Whittier Place', height: 49.4, ring: SIX_RING,
  open: true,
  walls: r => { const core = SIX_CORE(r), F = quoin(core); return [[...core, core[0]], ...SIX_BEDS.map(([a, b]) => plot(F.w, a, b, .6, 2.3)), ...SIX_POSTS.map(t => plot(F.w, t - .25, t + .25, 1.65, 2.15))]; },
  build(k, r) {
    const S = SIX, core = SIX_CORE(r), F = quoin(core);
    const end = { win: [[4.7, 6.5], [13.9, 14.8]], bays: [{ t: [7.1, 13.7], proud: 1.3, share: .08 }] };
    elevation(k, F.n, end, S, 9);
    elevation(k, F.w, { win: [[3.6, 5.5], [10.2, 12], [28.6, 30.6], [32.2, 34.1], [50.7, 52.5], [57.3, 59.3]], bays: [{ t: [12.3, 27.7], proud: 2.3, parts: 3 }, { t: [34.8, 50.4], proud: 2.2, parts: 3 }] }, S, 10);
    elevation(k, F.s, end, S, 11);
    elevation(k, F.e, { flip: true, win: [[3.6, 5.5], [28.7, 30.5], [32, 33.8], [57.3, 59.3]], bays: [{ t: [7.2, 27.2], proud: 2.4, parts: 4 }, { t: [35.1, 54.8], proud: 2.6, parts: 4 }] }, S, 12);
    foot(k, F.n, [[2.2, 6.6, 'louvre'], [7.4, 13.4, 'strip'], [15, 19.4, 'louvre']], S);
    foot(k, F.w, [[2.4, 10.8, 'strip'], [12.6, 27.4, 'glass'], [29, 33.6, 'strip'], [35.1, 50.1, 'louvre'], [52, 60.4, 'strip']], S);
    foot(k, F.s, [[2.2, 6.6, 'strip'], [7.4, 13.4, 'glass'], [15, 19.4, 'strip']], S);
    foot(k, F.e, [[2.4, 6.6, 'strip'], [8.2, 27.3, 'louvre'], [29, 34.4, 'strip'], [35.8, 55.2, 'strip'], [56.8, 60.6, 'louvre']], S);
    canopy(k, F.w, 18.6, 26.4, .1, 4.3, 3.2, '#2e3033', .55);
    if (!k.lod) for (const t of SIX_POSTS) { const [x, z] = F.w.p(t, 1.9); k.box(x, z, .5, .5, 0, S.base - LINE, S.stone, { rot: F.w.rot, finish: CONCRETE }); }
    SIX_BEDS.forEach(([a, b], i) => planter(k, F.w, a, b, .6, 2.3, 21 + i, { high: .7, stone: '#b0a490' }));
    const y = edge(k, core, S, 46.2);
    room(k, rect(-297.5, 315.5, 7, 7, TURN), y, 49.3, '#b9bbb4', 2.3, [.5, .5], '#9a9b97');
    k.box(-304.5, 333.7, 3.8, 4.6, y, 48.6, '#b4b6af', { rot: TURN, finish: PAINT });
    if (k.lod > 1) return;
    for (const f of Object.values(F)) {
      for (const h of k.lod ? [47] : [46.6, 47]) beam(k, f.at(.15, -.15, h), f.at(f.L - .15, -.15, h), k.lod ? .12 : .08, '#dcdcd6', { finish: PAINT });
      const m = Math.round(f.L / (k.lod ? 7 : 2.4));
      for (let i = 0; i < m; i++) beam(k, f.at(.15 + i * f.L / m, -.15, 46.2), f.at(.15 + i * f.L / m, -.15, 47), k.lod ? .12 : .08, '#dcdcd6', { finish: PAINT });
    }
    vents(k, [[-298, 288.6], [-296.2, 290.3], [-300.3, 290.9], [-288.7, 292.4], [-283.5, 293.8], [-296, 295.3], [-294.2, 296.7], [-290.5, 300.3], [-294.7, 301], [-296.6, 304.3], [-292, 305.7], [-300.6, 322.3], [-297.9, 322.9], [-302.5, 325.4], [-297.8, 326.5], [-303, 329.2], [-312.2, 334.2], [-309.3, 338.4], [-302.1, 339.2], [-296.3, 340.2]], y);
  },
});

const SHUL = [[-258.3, 373.8], [-280.1, 367.4], [-271.5, 337.9], [-259.5, 341.4], [-260, 342.9], [-255, 344.3], [-253.2, 338.1], [-249.3, 339.2], [-248.5, 340.6]];
const HALL = [[-265.3, 350.5], [-257.9, 352.6], [-256.7, 355.2], [-256.9, 358.4], [-258.9, 365.8], [-268.7, 363.5]];
export const synagogue = {
  name: 'The Boston Synagogue', home: 'zakim', wide: true, ghost: true, height: 9.8, outline: [SHUL], error: [.2, 1, 3],
  build(k) {
    const block = '#7c6a5d', finish = SURF.BROWNSTONE, low = 4.7, tall = 9.8, eave = k.lod > 1 ? low : low - .5, edges = tidy(SHUL).map((p, i, r) => frame(p, r[(i + 1) % r.length])), plain = { wall: block, finish, blank: true };
    const opening = { wall: block, finish, glass: '#3b454a', refl: .32, floor: eave, recess: .2 };
    for (const f of edges) {
      const north = f.n[1] < -.8, entry = north && Math.abs(f.L - 5.2) < .3, wide = north && f.L > 10;
      if (entry) k.wall(f.a, f.b, 0, eave, { ...opening, wall: '#4a4641', finish: IRON, metal: .35, bay: 1.7, win: [.94, .62], bars: [1, 0], recess: .4 });
      else if (wide || f.L < 8) k.wall(f.a, f.b, 0, eave, plain);
      else for (const [a, b, w] of [[0, .28, 0], [.28, .4, 1], [.4, .68, 0], [.68, .8, 1], [.8, 1, 0]]) {
        const A = f.p(a * f.L), B = f.p(b * f.L);
        if (!w) { k.wall(A, B, 0, eave, plain); continue; }
        k.wall(A, B, 0, 1.64, plain); k.wall(A, B, 3.06, eave, plain);
        k.wall(A, B, 1.64, 3.06, { ...opening, wall: '#3a3632', finish: IRON, metal: .35, floor: 1.42, bay: (b - a) * f.L, win: [.95, .92], bars: [2, 0], seed: -2 });
      }
      if (wide && k.lod < 2) for (const [y0, y1, c] of [[2.9, 4, '#2d4f8f'], [1.1, 2.9, '#a8413a']]) quad(k, [f.at(4.2, .07, y0), f.at(5.3, .07, y0), f.at(5.3, .07, y1), f.at(4.2, .07, y1)], [tone(k, c)], out(f), SURF.CANVAS);
    }
    if (k.lod > 1) k.cap(SHUL, low, '#c9cac5', MEMBRANE); else { k.cap(inset(SHUL, .3), low - .45, '#c9cac5', MEMBRANE); k.roof(SHUL, low - .5, { floor: '#c9cac5', wall: block, height: .5, thick: .3, finish, coping: '#a59a8c' }); }
    k.prism(HALL, low - .45, tall, plain, false); k.cap(HALL, tall, '#dedfda', MEMBRANE);
    if (k.lod < 2) k.sweep(HALL, tall, [[0, -.2], [.1, -.2], [.1, .06], [-.25, .06]], '#a39a8d', { finish: LIMESTONE });
    const ring = tidy(HALL), face = ring.map((p, i) => frame(p, ring[(i + 1) % ring.length])).reduce((a, b) => b.n[1] < a.n[1] ? b : a), L = face.L, run = 8.4, deep = -2.6;
    const A = [face.at(L, 0, low - .4), face.at(L + run, 0, low - .4), face.at(L, 0, tall)], B = [face.at(L, deep, low - .4), face.at(L + run, deep, low - .4), face.at(L, deep, tall)], N = out(face), C = [tone(k, block)];
    quad(k, A, C, N, finish); quad(k, B, C, N.map(v => -v), finish);
    quad(k, [A[2], A[1], B[1], B[2]], [tone(k, '#a39a8d')], [face.u[0] * (tall - low), run, face.u[1] * (tall - low)], MEMBRANE);
    if (k.lod > 1) return;
    const sash = (t0, t1, y0, y1) => { slab(k, face, t0 - .12, t1 + .12, y0 - .12, y1 + .12, 0, .07, '#d9dad5', { bottom: !k.lod, top: !k.lod, left: !k.lod, right: !k.lod, finish: PAINT }); k.wall(face.p(t0, .1), face.p(t1, .1), y0, y1, { wall: '#d9dad5', finish: PAINT, glass: '#3b454a', refl: .3, bay: (t1 - t0) / 2, floor: y1 - y0, win: [.88, .9], recess: .05, bars: [0, 1], seed: -4 }); };
    sash(L * .52, L * .86, 5.1, 6.9);
    const m = L * .32, iron = '#3a322c', at = (u, y) => face.at(m + u, .12, y);
    beam(k, at(0, 7.1), at(0, 9.1), .12, iron, { finish: IRON }); beam(k, at(-.5, 7.1), at(.5, 7.1), .12, iron, { finish: IRON });
    for (const q of [.4, .75, 1.1]) for (const s of [-1, 1]) { beam(k, at(0, 8.7 - q), at(s * q * .75, 8.9 - q * .55), .1, iron, { finish: IRON }); beam(k, at(s * q * .75, 8.9 - q * .55), at(s * q, 9.05), .1, iron, { finish: IRON }); }
    if (!k.lod) for (const [x, z] of [[-268, 344], [-272.5, 352], [-252.6, 350]]) k.box(x, z, 1.6, 1.3, low - .45, low + .5, '#a9adab', { rot: TURN, finish: IRON });
  },
};

export const westEndBlocks = [six, eight, ten];
