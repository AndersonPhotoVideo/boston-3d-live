import { MAPS, convert } from './maps.js';
import { FLY } from './flyover-data.js';
import { STRANDS, PIERS, medianOn, surfaces, covered, PARAPET, SLAB, GIRDER, LID, EDGE } from './flyovers.js';
import { Kit, SURF, createMaterials, spare } from './kit.js';
import { anchor } from './bridges.js';
import { onTod } from '../night.js';
import { hole } from '../crest.js';
import { RAMP, toST } from '../zakim-ramp.js';
import { LINING, lining, tunnelMaterial, setHour } from './tunnel-look.js';

const UP = .15, FILL = 3.4, ROAD = '#4b4b4d', STONE = '#aaa69b', SLABS = '#8f8b82', GREEN = '#728a7c', RUST = '#6a493a', UNDER = '#3b3a38', WALL = '#93877a', PIER = '#a5a196', PAINT = '#c9c7bf', YELLOW = '#c79a35', JOINT = '#2d2d2f', POLE = '#7d8587', FRAME = '#5f8a63', CUT = '#98948a', BALLAST = '#6b645b', RAILS = '#8d8a86';
const FEET = { 'circle-exit': [2.39, 2.31, 14, .04, -.035] };

export function createFlyovers(T, { mobile, light }) {
  const root = new T.Group(), M = createMaterials(T, mobile), cells = new Map(), near = [], glow = { value: 0 }, lamps = [];
  root.name = 'Highway flyovers';
  anchor(T, M.body);
  const cell = (e, s) => { const k = Math.floor(e / 130) + ',' + Math.floor(s / 130); let c = cells.get(k); if (!c) cells.set(k, c = { body: new Kit(T, mobile ? 1 : 0, mobile), trim: new Kit(T, mobile ? 1 : 0, mobile), low: [] }); return c; };
  const quad = (kit, a, b, c, d, n, colour, finish = 0) => kit.poly([a, b, c, d].map(p => [p[0], p[2] - UP, p[1]]), colour, finish, [n[0], n[2], n[1]]);
  const ring = (e, s, u, v, w, d) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [e + u * i * w / 2 - v * j * d / 2, s + v * i * w / 2 + u * j * d / 2]);
  const prism = (kit, r, y0, y1, colour, finish = 0) => kit.prism(r, y0 - UP, y1 - UP, { wall: colour, finish, blank: true }, colour);
  const beam = (kit, a, b, w, h, colour, finish = 0) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / l * w / 2, z = (b[0] - a[0]) / l * w / 2, q = (p, i, j) => [p[0] + x * i, p[1] + z * i, p[2] + h / 2 * j];
    quad(kit, q(a, -1, 1), q(a, 1, 1), q(b, 1, 1), q(b, -1, 1), [0, 0, 1], colour, finish); quad(kit, q(a, -1, -1), q(a, 1, -1), q(b, 1, -1), q(b, -1, -1), [0, 0, -1], colour, finish);
    for (const i of [-1, 1]) quad(kit, q(a, i, -1), q(b, i, -1), q(b, i, 1), q(a, i, 1), [x * i, z * i, 0], colour, finish);
  };
  const inner = new Map(), aged = e => e < -500 ? LINING.OLD : 0, bright = (kind, corners, lanes) => {
    const [e, , s] = corners[0].at, k = Math.floor(e / 130) + ',' + Math.floor(s / 130); let g = inner.get(k); if (!g) inner.set(k, g = lining(T));
    g.add(kind + aged(e), corners, lanes);
  };
  const side = (p, t, y = p.y) => [p.e - p.u[1] * t, p.s + p.u[0] * t, y];
  const alone = (S, p, t) => { const q = side(p, t); return !surfaces(q[0], q[1], -.8).some(f => f.S !== S && Math.abs(f.y - p.y) < 1.1); };
  const mix = (a, b, k) => { const e = a.e + (b.e - a.e) * k, s = a.s + (b.s - a.s) * k, u = [a.u[0] + (b.u[0] - a.u[0]) * k, a.u[1] + (b.u[1] - a.u[1]) * k], d = Math.hypot(...u) || 1; return { e, s, y: a.y + (b.y - a.y) * k, l: a.l + (b.l - a.l) * k, r: a.r + (b.r - a.r) * k, a: a.a + (b.a - a.a) * k, u: [u[0] / d, u[1] / d] }; };
  const spot = (S, d) => { let i = 1; while (i < S.p.length - 1 && S.p[i].a < d) i++; const a = S.p[i - 1], b = S.p[i]; return mix(a, b, Math.min(1, Math.max(0, (d - a.a) / (b.a - a.a || 1)))); };

  const ghosts = STRANDS.filter(S => S.kind === 'ghost').flatMap(S => S.lit.flatMap(d => d.map(k => spot(S, k))));
  const mouths = new Map(STRANDS.map(S => [S, S.lit.flat().flatMap(d => d > .5 && d < S.L - .5 ? [d] : ghosts.some(g => Math.hypot(g.e - spot(S, d).e, g.s - spot(S, d).s) < 5) ? [d ? d + 3.6 : -3.6] : [])]));
  const mouth = (S, d) => Math.min(120, ...mouths.get(S).map(m => Math.abs(d - m)));
  const reckon = (list, e, s) => {
    let best = null, from = 0;
    for (const S of list) {
      for (let i = 1; i < S.p.length; i++) {
        const a = S.p[i - 1], b = S.p[i], dx = b.e - a.e, dz = b.s - a.s, l = dx * dx + dz * dz, k = Math.min(1, Math.max(0, ((e - a.e) * dx + (s - a.s) * dz) / l)), d = Math.hypot(e - a.e - dx * k, s - a.s - dz * k);
        if (!best || d < best.d) best = { d, a: from + a.a + (b.a - a.a) * k, t: ((s - a.s) * dx - (e - a.e) * dz) / Math.sqrt(l) };
      }
      from += S.L;
    }
    return best;
  };
  const named = (...n) => n.map(k => STRANDS.find(S => S.name === k)).filter(Boolean), LINES = [named('storrow-under'), named('us1-north'), named('oneill-south', 'i93-under'), named('huntington'), named('rutherford-out', 'rutherford-in'), named('callahan', 'sumner'), named('memorial-under'), named('i90-west', 'i90-east', 'i93-ramp', 'i93-merge')];
  const spine = (e, s) => reckon(LINES[e < -500 ? s > 1000 ? 3 : e < -1800 ? 6 : 0 : e > 1300 ? 7 : s < -1950 && e < -60 ? 4 : s < -1650 ? 1 : s < -780 && e > 850 ? 5 : 2], e, s);
  const corner = (S, p, t, up, a, b, more) => { const q = side(p, t, p.y + up); return { at: [q[0], q[2], q[1]], a, b, u: p.u, l: p.l, r: p.r, dm: mouth(S, p.a), ...more }; };

  const lie = (S, d, p) => { const a = spot(S, d - 12).y - p.y, b = spot(S, d + 12).y - p.y; return [...p.u, (b - a) / 24, (a + b) / 288]; };
  for (const S of STRANDS) {
    if (S.kind === 'ghost') continue;
    const rise = /^(back|purchase|atlantic|callahan-|sumner-)/.test(S.name) ? 0 : .004, far = p => p.e < -500 ? spine(p.e, p.s).a : p.a;
    const line = (d0, d1, t0, t1, colour, up, test) => {
      const n = Math.max(1, Math.round((d1 - d0) / 6));
      for (let i = 0; i < n; i++) {
        const a = spot(S, d0 + (d1 - d0) * i / n), b = spot(S, d0 + (d1 - d0) * (i + 1) / n), ta = typeof t0 === 'function' ? t0(a) : t0, tb = typeof t0 === 'function' ? t0(b) : t0;
        if (test && !(alone(S, a, ta) && alone(S, b, tb))) continue;
        if (S.lit.some(([x, y]) => (a.a + b.a) / 2 > x && (a.a + b.a) / 2 < y)) { const A = far(a), B = far(b), end = (p, t, d) => corner(S, p, t, up, d, t, { ol: +shut(p, -1), or: +shut(p, 1) }); bright(colour === YELLOW ? LINING.YELLOW : LINING.WHITE, [end(a, ta - t1, A), end(a, ta + t1, A), end(b, tb + t1, B), end(b, tb - t1, B)]); continue; }
        quad(cell(a.e, a.s).trim, side(a, ta - t1, a.y + up), side(a, ta + t1, a.y + up), side(b, tb + t1, b.y + up), side(b, tb - t1, b.y + up), [0, 0, 1], colour);
      }
    };
    const shut = (p, k) => alone(S, p, k * (k < 0 ? p.l : p.r));
    for (let i = 1; i < S.p.length; i++) {
      const a = S.p[i - 1], b = S.p[i], c = cell((a.e + b.e) / 2, (a.s + b.s) / 2), K = c.body, cuts = [0, 1, ...S.lit.flatMap(([x, y]) => [x, y]).map(d => (d - a.a) / (b.a - a.a || 1)).filter(k => k > 0 && k < 1)].sort((x, y) => x - y);
      for (let j = 1; j < cuts.length; j++) {
        let p = cuts.length > 2 ? mix(a, b, cuts[j - 1]) : a, q = cuts.length > 2 ? mix(a, b, cuts[j]) : b, m = (p.a + q.a) / 2;
        if (S.lit.some(([x, y]) => m > x && m < y)) { const over = (o, w) => ({ ...o, e: o.e + o.u[0] * w, s: o.s + o.u[1] * w, a: o.a + w, y: o.y - .01 }); if (p.a < .01) p = over(p, -.4); if (q.a > S.L - .01) q = over(q, .4); const A = far(p), B = far(q), end = (o, k, d) => corner(S, o, k < 0 ? -o.l : o.r, rise, d, k < 0 ? -o.l : o.r, { ol: +shut(o, -1), or: +shut(o, 1) }); bright(LINING.ROAD, [end(p, -1, A), end(p, 1, A), end(q, 1, B), end(q, -1, B)], S.lanes); }
        else quad(K, side(p, -p.l), side(p, p.r), side(q, q.r), side(q, -q.l), [0, 0, 1], S.kind === 'rail' ? BALLAST : ROAD, S.kind === 'rail' ? 0 : SURF.ASPHALT);
      }
      if (Math.min(a.y, b.y) > -.01 && Math.min(a.y, b.y) < .5) for (const p of [side(a, -a.l), side(a, a.r), side(b, b.r), side(a, -a.l), side(b, b.r), side(b, -b.l)]) c.low.push(p[0], p[2], p[1]);
      if (Math.min(a.y, b.y) >= FILL) {
        quad(K, side(a, -a.l + .3, a.y - SLAB), side(a, a.r - .3, a.y - SLAB), side(b, b.r - .3, b.y - SLAB), side(b, -b.l + .3, b.y - SLAB), [0, 0, -1], UNDER);
        const n = mobile ? 0 : Math.max(1, Math.round((a.l + a.r) / 2.3) - 1);
        for (let j = 1; j <= n; j++) {
          const ta = -a.l + (a.l + a.r) * j / (n + 1), tb = -b.l + (b.l + b.r) * j / (n + 1), g = GIRDER - .1;
          for (const k of [-1, 1]) quad(K, side(a, ta + k * .05, a.y - SLAB), side(b, tb + k * .05, b.y - SLAB), side(b, tb + k * .05, b.y - g), side(a, ta + k * .05, a.y - g), [-a.u[1] * k, a.u[0] * k, 0], RUST);
          quad(K, side(a, ta - .2, a.y - g), side(a, ta + .2, a.y - g), side(b, tb + .2, b.y - g), side(b, tb - .2, b.y - g), [0, 0, -1], RUST);
        }
      }
      if (S.median && medianOn(S, a.a) && medianOn(S, b.a)) for (const [w, h0, h1] of [[.34, 0, .3], [.12, .3, .85]]) for (const k of [-1, 1]) {
        quad(K, side(a, k * w, a.y + h0), side(b, k * w, b.y + h0), side(b, k * (h0 ? .1 : .14), b.y + h1), side(a, k * (h0 ? .1 : .14), a.y + h1), [-a.u[1] * k, a.u[0] * k, .3], STONE, SURF.CONCRETE);
        if (h0) quad(K, side(a, -.1, a.y + h1), side(a, .1, a.y + h1), side(b, .1, b.y + h1), side(b, -.1, b.y + h1), [0, 0, 1], STONE, SURF.CONCRETE);
      }
    }
    if (S.kind === 'rail') for (let t = -17.6; t < 18; t += 4.4) for (let d = 0; d < S.L; d += 12) {
      const e = Math.min(S.L, d + 12);
      if (Math.abs(t) < Math.min(spot(S, d).l, spot(S, e).l) - 1.6) for (const k of [-.72, .72]) line(d, e, () => t + k, .05, RAILS, .16);
    }
    if (S.kind) continue;
    for (const [d0, d1] of S.lit) if (S.p[0].e > -500) for (const k of [-.45, .45]) for (let d = d0 + 1; d + 2.4 < d1; d += 3) { const a = spot(S, d), b = spot(S, d + 2.4), end = (p, j) => corner(S, p, k * (j < 0 ? p.l : p.r) + j * .12, LID - .06 - p.y, p.a, 0); bright(LINING.LAMP, [end(a, -1), end(a, 1), end(b, 1), end(b, -1)]); }
    const foot = FEET[S.name], meet = (p, own, k) => { const f = foot ? Math.min(1, Math.max(0, p.a - 1.5) / (foot[2] - 1.5)) : 1; return own + (foot ? (foot[k] + foot[k + 3] * Math.min(1.5, p.a) - own) * (1 - f * f * (3 - 2 * f)) : 0); }, fresh = (to, from, d) => foot && d < foot[2] ? '#' + new T.Color(from).lerp(new T.Color(to), d / foot[2]).getHexString() : to;
    for (const [d0, d1] of foot ? [...[0, 2, 4, 6, 8, 10, 12].map(d => [d, d + 2]), [14, S.L]] : [[0, S.L]]) { line(d0, d1, p => -meet(p, p.l - .95, 0), .07, S.way === 2 ? PAINT : fresh(YELLOW, '#dcae48', d0), .022, true); line(d0, d1, p => meet(p, p.r - .95, 1), .07, fresh(PAINT, '#e6e5df', d0), .022, true); }
    if (S.median) for (const k of [-1, 1]) line(12, S.L - 8, () => k * .75, .06, YELLOW, .022);
    const across = S.way === 2 ? [-1, 1].flatMap(k => Array.from({ length: S.lanes / 2 - 1 }, (_, j) => k * (j + 1) * 2 / S.lanes)) : Array.from({ length: S.lanes - 1 }, (_, j) => (j + 1) * 2 / S.lanes - 1);
    for (const k of across) for (let d = 4; d + 3 < S.L; d += 12) line(d, d + 3, p => k * (k < 0 ? p.l : p.r), .06, PAINT, .022, true);
    for (let d = 16, n = 0; d < S.L - 6; d += 42, n++) { const p = spot(S, d), t = p.r - .2; if (p.y > .4 && S.kind !== 'rail' && alone(S, p, p.r - .9)) lamps.push({ p: side(p, t), on: side(p, t - 4), head: side(p, t - 2.4), y: p.y, lie: FEET[S.name] ? lie(S, d, p) : [0, 0, 0, 0] }); }
  }

  for (const r of FLY.rails) {
    const P = []; for (let i = 0; i < r.length; i += 3) P.push([r[i], r[i + 1], r[i + 2]]);
    const N = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
    const at = (i, t, y) => [P[i][0] + N[i][0] * t, P[i][1] + N[i][1] * t, P[i][2] + y];
    for (let i = 1; i < P.length; i++) {
      const j = i - 1, K = cell((P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2).body, n = N[i], o = [-n[0], -n[1], 0], fill = Math.min(P[i][2], P[j][2]) < FILL;
      quad(K, at(j, 0, -SLAB), at(i, 0, -SLAB), at(i, .06, PARAPET), at(j, .06, PARAPET), o, STONE, SURF.CONCRETE);
      quad(K, at(j, .06, PARAPET), at(i, .06, PARAPET), at(i, .3, PARAPET), at(j, .3, PARAPET), [0, 0, 1], STONE, SURF.CONCRETE);
      quad(K, at(j, .5, 0), at(i, .5, 0), at(i, .34, .3), at(j, .34, .3), [n[0], n[1], .5], SLABS, SURF.CONCRETE); quad(K, at(j, .34, .3), at(i, .34, .3), at(i, .3, PARAPET), at(j, .3, PARAPET), [n[0], n[1], 0], STONE, SURF.CONCRETE);
      if (fill) { const g = k => at(k, .08, P[k][2] < 0 ? -6.5 - P[k][2] : -P[k][2] - .2); quad(K, g(j), g(i), at(i, .08, -SLAB), at(j, .08, -SLAB), o, WALL, SURF.ASHLAR); }
      else {
        quad(K, at(j, 0, -SLAB), at(i, 0, -SLAB), at(i, .4, -SLAB - .03), at(j, .4, -SLAB - .03), [0, 0, -1], SLABS);
        quad(K, at(j, .36, -GIRDER), at(i, .36, -GIRDER), at(i, .36, -SLAB), at(j, .36, -SLAB), o, GREEN); quad(K, at(j, .16, -GIRDER), at(i, .16, -GIRDER), at(i, .6, -GIRDER), at(j, .6, -GIRDER), [0, 0, -1], GREEN);
        quad(K, at(j, .16, -GIRDER), at(i, .16, -GIRDER), at(i, .16, -GIRDER + .06), at(j, .16, -GIRDER + .06), o, GREEN); quad(K, at(j, .16, -GIRDER + .06), at(i, .16, -GIRDER + .06), at(i, .36, -GIRDER + .06), at(j, .36, -GIRDER + .06), [0, 0, 1], GREEN);
      }
    }
    for (const [i, k] of [[0, 1], [P.length - 1, -1]]) quad(cell(P[i][0], P[i][1]).body, at(i, 0, -SLAB), at(i, .5, -SLAB), at(i, .3, PARAPET), at(i, .06, PARAPET), [-N[i][1] * k, N[i][0] * k, 0], STONE, SURF.CONCRETE);
  }
  const linings = FLY.walls.filter(w => w[0] === 2).map(w => ({ head: w.slice(1, 7), tail: w.slice(-3), run: [w.at(-3) - w.at(-6), w.at(-2) - w.at(-5)], long: w.reduce((n, _, i) => i > 1 && i % 3 === 1 ? n + Math.hypot(w[i] - w[i - 3], w[i + 1] - w[i - 2]) : n, 0) }));
  const seams = linings.flatMap(from => linings.flatMap(to => { const gap = Math.hypot(to.head[0] - from.tail[0], to.head[1] - from.tail[1]); return gap > .01 && gap < 2 && from.run[0] * (to.head[3] - to.head[0]) + from.run[1] * (to.head[4] - to.head[1]) > 0 ? [{ from, to, gap }] : []; }));
  const begin = w => { const m = seams.find(m => m.to === w); return m ? begin(m.from) + m.from.long + m.gap : 0; };
  let turn = 0;
  for (const [kind, ...r] of FLY.walls) {
    const P = []; for (let i = 0; i < r.length; i += 3) P.push([r[i], r[i + 1], r[i + 2]]);
    const self = kind === 2 && linings[turn++], next = self && seams.find(m => m.from === self)?.to.head; if (next) P.push(next.slice(0, 3));
    const N = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
    if (next) { const x = next[3] - next[0], z = next[4] - next[1], d = Math.hypot(x, z); N[N.length - 1] = [-z / d, x / d]; }
    const at = (i, t, y) => [P[i][0] + N[i][0] * t, P[i][1] + N[i][1] * t, y];
    if (kind === 2) {
      let a = begin(self); const ends = P.map((p, i) => {
        if (i) a += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
        const [e, s] = at(i, 1), dm = Math.min(120, ...surfaces(e, s, .3).filter(f => Math.abs(f.y - p[2]) < 1.5).map(f => mouth(f.S, f.a))), along = p[0] < -500 ? spine(p[0], p[1]).a : a, H = LID - p[2];
        return [Math.min(H, -.1), H].map(h => { const q = at(i, .02, p[2] + h); return { at: [q[0], q[2], q[1]], a: along, b: h, u: [N[i][1], -N[i][0]], l: H, dm }; });
      });
      for (let i = 1; i < P.length; i++) bright(LINING.WALL, [ends[i - 1][0], ends[i - 1][1], ends[i][1], ends[i][0]]);
      continue;
    }
    for (let i = 1; i < P.length; i++) {
      const j = i - 1, e = P[i][0], s = P[i][1], K = cell(e, s).body, n = [N[i][0], N[i][1], 0], o = [-n[0], -n[1], 0], Y = [P[j][2], P[i][2]];
      const top = kind ? LID : EDGE;
      quad(K, at(j, 0, Math.min(Y[0], 0) - .1), at(i, 0, Math.min(Y[1], 0) - .1), at(i, 0, top), at(j, 0, top), n, CUT, SURF.CONCRETE);
      if (!kind) {
        quad(K, at(j, 0, EDGE), at(i, 0, EDGE), at(i, -.32, EDGE), at(j, -.32, EDGE), [0, 0, 1], STONE, SURF.CONCRETE);
        quad(K, at(j, -.32, 0), at(i, -.32, 0), at(i, -.32, EDGE), at(j, -.32, EDGE), o, STONE, SURF.CONCRETE);
      }
    }
    if (!kind) for (const [i, k] of [[0, 1], [P.length - 1, -1]]) quad(cell(P[i][0], P[i][1]).body, at(i, 0, 0), at(i, -.32, 0), at(i, -.32, EDGE), at(i, 0, EDGE), [-N[i][1] * k, N[i][0] * k, 0], STONE, SURF.CONCRETE);
  }
  const portalBeam = (...ends) => ends.every(p => { const [s, t] = toST(...convert('common', 'zakim', ...p)); return Math.abs(s - RAMP.portal) < 3.2 && t > RAMP.t0 - RAMP.wall - 2 && t < RAMP.t1 + RAMP.wall + 2; });
  for (const r of FLY.lips) for (let i = 2; i < r.length; i += 2) {
    const a = [r[i - 2], r[i - 1]], b = [r[i], r[i + 1]];
    if (portalBeam(a, b)) continue;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d, 0], K = cell(...a).body, q = (p, t, y) => [p[0] + n[0] * t, p[1] + n[1] * t, y];
    quad(K, q(a, 0, LID), q(b, 0, LID), q(b, 0, EDGE), q(a, 0, EDGE), n, STONE, SURF.CONCRETE);
    quad(K, q(a, -.3, 0), q(b, -.3, 0), q(b, -.3, EDGE), q(a, -.3, EDGE), [-n[0], -n[1], 0], STONE, SURF.CONCRETE);
    quad(K, q(a, 0, EDGE), q(b, 0, EDGE), q(b, -.3, EDGE), q(a, -.3, EDGE), [0, 0, 1], STONE, SURF.CONCRETE);
  }
  const roof = (a, b, c) => {
    const d = [[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1])), m = Math.max(...d);
    if (m > (a[0] < -500 ? 12 : 30)) { const [p, q, o] = m === d[0] ? [a, b, c] : m === d[1] ? [b, c, a] : [c, a, b], h = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; roof(p, h, o); roof(h, q, o); return; }
    const over = surfaces((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, 1.5).filter(f => f.y < LID).map(f => f.S);
    bright(LINING.ROOF, [a, b, c].map(p => { const g = spine(p[0], p[1]); return { at: [p[0], LID + (p[2] > 0 ? p[2] : 0), p[1]], a: g.a, b: g.t, dm: Math.min(120, ...over.map(S => mouth(S, reckon([S], p[0], p[1]).a))) }; }));
  };
  for (const m of seams) {
    const far = n => Math.hypot(n.to.head[0] - m.to.head[0], n.to.head[1] - m.to.head[1]), n = seams.filter(n => n !== m).sort((x, y) => far(x) - far(y))[0], [a, b, c, d] = [m.from.tail, m.to.head, n.from.tail, n.to.head].map(p => [p[0], p[1], .01]);
    if (seams.indexOf(m) < seams.indexOf(n)) { roof(a, b, c); roof(a, c, d); }
  }
  for (let i = 0; i < FLY.lids.length; i += 7) {
    const t = FLY.lids.slice(i + 1, i + 7), q = k => [t[k * 2], t[k * 2 + 1], LID];
    if (FLY.lids[i] === 2) roof(q(0), q(1), q(2));
    else cell(t[0], t[1]).body.poly([q(0), q(1), q(2)].map(p => [p[0], p[2] - UP, p[1]]), UNDER, 0, [0, -1, 0]);
  }
  const inHole = (e, s) => { const H = FLY.holes, c = (i, j) => (H[j] - H[i]) * (s - H[i + 1]) - (H[j + 1] - H[i + 1]) * (e - H[i]); for (let i = 0; i < H.length; i += 6) { const a = c(i, i + 2), b = c(i + 2, i + 4), d = c(i + 4, i); if (a >= 0 && b >= 0 && d >= 0 || a <= 0 && b <= 0 && d <= 0) return true; } return false; }, onRamp = (e, s) => { const [d, t] = toST(...convert('common', 'zakim', e, s)); return d > RAMP.portal - 4 && d < -180 && t > RAMP.t0 - 2 && t < RAMP.t1 + 2; }, open = (e, s) => inHole(e, s) || onRoad(e, s) || onRamp(e, s);
  const rims = new Map(), onRoad = (e, s) => STRANDS.some(S => S.p.some((a, i) => { const b = S.p[i + 1]; if (!b) return false; const x = b.e - a.e, z = b.s - a.s, L = x * x + z * z || 1, k = ((e - a.e) * x + (s - a.s) * z) / L, w = .1 / Math.sqrt(L); if (k < (i ? 0 : -w) || k > (i < S.p.length - 2 ? 1 : 1 + w)) return false; const t = ((s - a.s) * x - (e - a.e) * z) / Math.sqrt(L); return t > -(a.l + (b.l - a.l) * k) + .05 && t < a.r + (b.r - a.r) * k - .05; }));
  for (let i = 0; i < FLY.holes.length; i += 6) { const t = FLY.holes.slice(i, i + 6); cell(t[0], t[1]).low.push(t[0], 0, t[1], t[2], 0, t[3], t[4], 0, t[5]); }
  for (let i = 0; i < FLY.holes.length; i += 6) for (const [a, b] of [[0, 2], [2, 4], [4, 0]]) {
    const p = [FLY.holes[i + a], FLY.holes[i + a + 1]], q = [FLY.holes[i + b], FLY.holes[i + b + 1]], id = [p, q].map(v => v.map(n => n.toFixed(2)).join()).sort().join('|'); if (rims.has(id)) rims.set(id, null); else rims.set(id, [p, q]);
  }
  for (const r of rims.values()) if (r) {
    const [p, q] = r, L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(L / 3), u = [(q[1] - p[1]) / L, -(q[0] - p[0]) / L], P = k => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    if (L > .03) for (let i = 0; i < n; i++) { const a = P(i / n), b = P((i + 1) / n), m = P((i + .5) / n); if (!onRoad(...m) && !onRamp(...m) && !([-1, 1].every(k => open(m[0] + u[0] * k * .5, m[1] + u[1] * k * .5)))) for (const k of [-1, 1]) quad(cell(...m).body, [...a, -7], [...b, -7], [...b, UP], [...a, UP], [u[0] * k, u[1] * k, 0], CUT, SURF.CONCRETE); }
  }
  for (const S of STRANDS) for (let d = 0; d < S.L; d += 2) {
    const a = spot(S, d), b = spot(S, Math.min(S.L, d + 2)), q = [side(a, -a.l - .35), side(a, a.r + .35), side(b, b.r + .35), side(b, -b.l - .35)];
    if (Math.max(a.y, b.y) < -.12 && !q.some(p => covered(p[0], p[1])) && !covered((a.e + b.e) / 2, (a.s + b.s) / 2)) {
      const deep = Math.max(a.y, b.y) < -.9, low = cell(a.e, a.s).low;
      for (const y of deep ? [UP, -.55] : [UP]) for (const k of [0, 1, 2, 0, 2, 3]) low.push(q[k][0], y, q[k][1]);
      if (deep) for (const [f, g] of [[side(a, .05 - a.l), side(b, .05 - b.l)], [side(a, a.r - .05), side(b, b.r - .05)]]) low.push(f[0], UP, f[1], g[0], UP, g[1], g[0], -.55, g[1], f[0], UP, f[1], g[0], -.55, g[1], f[0], -.55, f[1]);
      const K = cell(a.e, a.s).body; for (const k of [-1, 1]) {
        const ta = k < 0 ? -a.l : a.r, tb = k < 0 ? -b.l : b.r, w = k * .35;
        quad(K, side(a, ta, a.y - .03), side(a, ta + w, a.y - .03), side(b, tb + w, b.y - .03), side(b, tb, b.y - .03), [0, 0, 1], ROAD, SURF.ASPHALT);
        if (!open(...side(a, ta + w * 2.4)) && !open(...side(b, tb + w * 2.4))) quad(K, side(a, ta + w, a.y - .03), side(b, tb + w, b.y - .03), side(b, tb + w, UP), side(a, ta + w, UP), [a.u[1] * k, -a.u[0] * k, 0], CUT, SURF.CONCRETE);
      }
    }
  }
  for (const [e, s, y, u, v, l, r] of FLY.ends) {
    const K = cell(e, s).body, a = [e + v * l, s - u * l], b = [e - v * r, s + u * r];
    for (const k of [-1, 1]) quad(K, [a[0] + u * k * .3, a[1] + v * k * .3, -.2], [b[0] + u * k * .3, b[1] + v * k * .3, -.2], [b[0] + u * k * .3, b[1] + v * k * .3, y - SLAB], [a[0] + u * k * .3, a[1] + v * k * .3, y - SLAB], [u * k, v * k, 0], WALL, SURF.ASHLAR);
    quad(cell(e, s).trim, [a[0] - u * .2, a[1] - v * .2, y + .015], [b[0] - u * .2, b[1] - v * .2, y + .015], [b[0] + u * .2, b[1] + v * .2, y + .015], [a[0] + u * .2, a[1] + v * .2, y + .015], [0, 0, 1], JOINT);
  }
  for (const p of PIERS) {
    const K = cell(p.e, p.s).body, h = p.half - .5, g = p.y - GIRDER + .1;
    for (const c of p.cols) {
      const x = p.e - p.v * c, z = p.s + p.u * c;
      if (p.round) prism(K, Array.from({ length: mobile ? 10 : 16 }, (_, i) => [x + .72 * Math.cos(i / (mobile ? 5 : 8) * Math.PI), z + .72 * Math.sin(i / (mobile ? 5 : 8) * Math.PI)]), -.6, g, PIER, SURF.CONCRETE);
      else { const r = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = Math.sin(a) * .6, t = Math.cos(a) * .6 + Math.sign(Math.cos(a)) * 1.4; r.push([x + p.u * d - p.v * t, z + p.v * d + p.u * t]); } prism(K, r, -.6, g, PIER, SURF.CONCRETE); }
    }
    beam(K, [p.e + p.v * h, p.s - p.u * h, p.y - (SLAB + GIRDER) / 2 - .06], [p.e - p.v * h, p.s + p.u * h, p.y - (SLAB + GIRDER) / 2 - .06], .55, GIRDER - SLAB - .1, GREEN);
    const lo = Math.min(...p.cols) - .9, hi = Math.max(...p.cols) + .9;
    if (hi - lo > 2 * p.half - 1) beam(K, [p.e - p.v * lo, p.s + p.u * lo, p.y - GIRDER - .7], [p.e - p.v * hi, p.s + p.u * hi, p.y - GIRDER - .7], 1.7, 1.4, PIER, SURF.CONCRETE);
    quad(cell(p.e, p.s).trim, ...[[-.12, 1], [-.12, -1], [.12, -1], [.12, 1]].map(([d, k]) => [p.e + p.u * d + p.v * k * h, p.s + p.v * d - p.u * k * h, p.y + .015]), [0, 0, 1], JOINT);
  }

  const panels = FLY.signs.flatMap(s => s.pan.map(p => ({ s, p }))), COLS = 4, ROWS = Math.max(1, Math.ceil(panels.length / COLS)), CW = mobile ? 256 : 512, CH = CW / 2, art = document.createElement('canvas');
  art.width = CW * COLS; art.height = CH * ROWS;
  const pen = art.getContext('2d'), P = [], Nn = [], U = [], I = [];
  panels.forEach(({ s, p }, i) => {
    const x0 = i % COLS * CW, y0 = Math.floor(i / COLS) * CH, k = CW / 512, ratio = p.w / p.h, h = Math.min(CH, CW / ratio), w = h * ratio, L = Math.hypot(...s.to), u = [s.to[0] / L, s.to[1] / L], v = [-u[1], u[0]], y = s.y + 6.4;
    pen.save(); pen.translate(x0, y0); pen.fillStyle = p.blue ? '#1c4f9c' : '#0c6b45'; pen.fillRect(0, 0, w, h); pen.strokeStyle = pen.fillStyle === '#fff' ? '#fff' : '#f2f4f0'; pen.lineWidth = 5 * k; pen.strokeRect(9 * k, 9 * k, w - 18 * k, h - 18 * k);
    pen.fillStyle = '#f4f6f2'; pen.textBaseline = 'middle';
    const n = p.text.length, step = (h - 34 * k) / n, side0 = p.arrow ? Math.min(h * .42, w * .28) : 0, room = w - 44 * k - side0; let size = step * .82;
    pen.font = `600 ${size}px "Arial Narrow", Arial, sans-serif`; const wide = Math.max(...p.text.map(t => pen.measureText(t).width)); if (wide > room) { size *= room / wide; pen.font = `600 ${size}px "Arial Narrow", Arial, sans-serif`; }
    const left = p.arrow === 'up' || p.arrow === 'left', tx = 22 * k + (left ? side0 : 0); p.text.forEach((t, j) => pen.fillText(t, tx, 17 * k + step * (j + .52)));
    if (p.arrow) { pen.translate(left ? 14 * k + side0 / 2 : w - 14 * k - side0 / 2, h / 2); pen.rotate(p.arrow === 'up' ? 0 : p.arrow === 'left' ? -.8 : p.arrow === 'down' ? Math.PI : .8); const q = side0 * .42; pen.beginPath(); for (const [a, b] of [[0, -q * 1.5], [q, -q * .3], [q * .32, -q * .45], [q * .32, q * 1.4], [-q * .32, q * 1.4], [-q * .32, -q * .45], [-q, -q * .3]]) pen.lineTo(a, b); pen.fill(); }
    pen.restore();
    const b = P.length / 3, at = (t, z) => [s.at[0] + v[0] * t - u[0] * .3, y + z, s.at[1] + v[1] * t - u[1] * .3];
    for (const [t, z, a, c] of [[-p.w / 2, -p.h / 2, 0, h], [p.w / 2, -p.h / 2, w, h], [p.w / 2, p.h / 2, w, 0], [-p.w / 2, p.h / 2, 0, 0]]) { P.push(...at(p.t + t, z)); Nn.push(-u[0], 0, -u[1]); U.push((x0 + a) / art.width, 1 - (y0 + c) / art.height); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    const K = cell(s.at[0], s.at[1]).body; quad(K, ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => [s.at[0] + v[0] * (p.t + a * p.w / 2) - u[0] * .24, s.at[1] + v[1] * (p.t + a * p.w / 2) - u[1] * .24, y + c * p.h / 2]), [u[0], u[1], 0], '#7f8785');
  });
  for (const s of FLY.signs) {
    const K = cell(s.at[0], s.at[1]).body, L = Math.hypot(...s.to), u = [s.to[0] / L, s.to[1] / L], v = [-u[1], u[0]], q = t => [s.at[0] + v[0] * t, s.at[1] + v[1] * t], y = s.y + 6.4;
    beam(K, [...q(s.from), y], [...q(s.till), y], .3, .34, FRAME);
    for (const t of s.legs || [s.till]) prism(K, ring(...q(t), u[0], u[1], .36, .36), s.foot ?? s.y - .3, y + .5, FRAME);
  }
  let signMat = null;
  if (panels.length) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere();
    const map = spare(new T.CanvasTexture(art), mobile); map.colorSpace = T.SRGBColorSpace; map.anisotropy = mobile ? 4 : 8;
    signMat = new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0, roughness: .6, side: T.DoubleSide }); const m = new T.Mesh(g, signMat); m.name = 'Highway signs'; root.add(m);
  }

  for (const l of lamps) { const K = cell(l.p[0], l.p[1]).trim; prism(K, ring(l.p[0], l.p[1], 1, 0, .2, .2), l.y + .5, l.y + 9.3, POLE); beam(K, [l.p[0], l.p[1], l.y + 9.2], [l.head[0], l.head[1], l.y + 9.5], .1, .1, POLE); }
  const punch = hole(T);
  const thinAt = mobile ? 260 : 520, big = [];
  let triangles = 0;
  for (const c of cells.values()) {
    for (const [kit, thin] of [[c.body, false], [c.trim, true]]) for (const [part, batch] of Object.entries(kit.batches)) {
      if (!batch.i.length) continue;
      const m = new T.Mesh(batch.geometry(), M[part]); m.name = thin ? 'Flyover trim' : 'Flyover'; m.receiveShadow = true; m.castShadow = !mobile && !thin; root.add(m); triangles += batch.i.length / 3; (thin ? near : big).push(m);
    }
    if (c.low.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(c.low, 3)); g.computeBoundingSphere(); const m = punch(g); m.name = 'Ramp foot'; root.add(m); big.push(m); }
  }
  cells.clear();
  const litMat = tunnelMaterial(T);
  for (const g of inner.values()) { const m = new T.Mesh(g.geometry(), litMat); m.name = 'Tunnel'; root.add(m); big.push(m); triangles += g.triangles; }
  inner.clear();

  const headMat = new T.MeshBasicMaterial({ color: 0xb9bcb8 }), heads = new T.InstancedMesh(new T.BoxGeometry(.7, .14, .34), headMat, Math.max(1, lamps.length)), M4 = new T.Matrix4();
  lamps.forEach((l, i) => heads.setMatrixAt(i, M4.makeTranslation(l.head[0], l.y + 9.45, l.head[1]))); heads.computeBoundingSphere(); root.add(heads);
  const add = { blending: T.AdditiveBlending, transparent: true, depthWrite: false, uniforms: { glow, pixels: { value: 900 } } };
  const disc = new T.PlaneGeometry(24, 24, 4, 4).rotateX(-Math.PI / 2); disc.setAttribute('lie', new T.InstancedBufferAttribute(new Float32Array(lamps.length ? lamps.flatMap(l => l.lie) : 4), 4));
  const pools = new T.InstancedMesh(disc, new T.ShaderMaterial({ ...add, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: 'attribute vec4 lie; varying vec2 q; void main(){ q = uv * 2. - 1.; float d = dot(position.xz, lie.xy); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position + vec3(0., d * lie.z + d * d * lie.w, 0.), 1.); }',
    fragmentShader: 'varying vec2 q; uniform float glow; void main(){ float r = length(q), k = max(0., 1. - r); gl_FragColor = vec4(vec3(1., .68, .38) * (.2 * glow * k * k * (3. - 2. * k)), 1.); }' }), Math.max(1, lamps.length));
  lamps.forEach((l, i) => pools.setMatrixAt(i, M4.makeTranslation(l.on[0], l.y + .12, l.on[1]))); pools.computeBoundingSphere(); pools.renderOrder = 2;
  const points = new T.BufferGeometry(); points.setAttribute('position', new T.Float32BufferAttribute(lamps.flatMap(l => [l.head[0], l.y + 9.35, l.head[1]]), 3)); points.computeBoundingSphere();
  const halo = new T.Points(points, new T.ShaderMaterial({ ...add,
    vertexShader: 'uniform float pixels; varying float b; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z -= .0002 * gl_Position.w; float s = 1.5 * pixels / gl_Position.w; gl_PointSize = clamp(s * 2., 3., 60.); b = min(1., s * s / 4. + .2); }',
    fragmentShader: 'varying float b; uniform float glow; void main(){ float k = max(0., 1. - length(gl_PointCoord - .5) * 2.); gl_FragColor = vec4(vec3(1., .72, .44) * (glow * b * (.95 * smoothstep(.45, .9, k) + .42 * k * k * k)), 1.); }' }));
  halo.renderOrder = 3; root.add(pools, halo);
  light.wire(root);
  const tone = new T.Color();
  onTod('flyovers', cur => { glow.value = cur.night; setHour(cur); headMat.color.setHex(0xb9bcb8).lerp(tone.setRGB(1.5, 1.2, .8), cur.night); pools.visible = halo.visible = cur.night > .02; if (signMat) signMat.emissiveIntensity = .55 * cur.night; });

  let here = null; const eye = new T.Vector3(), farAt = mobile ? 900 : 2600;
  return {
    root, triangles,
    enter(key) { here = key; const m = MAPS[key], [x, z] = convert('common', key, 0, 0); root.position.set(x, 0, z); root.rotation.y = -m.angle; root.scale.set(1 / m.k, 1, 1); root.updateMatrixWorld(true); },
    update(camera, pixels) {
      root.visible = !!here; if (!here) return;
      add.uniforms.pixels.value = pixels; root.worldToLocal(eye.copy(camera.position));
      for (const m of near) { const c = m.geometry.boundingSphere; m.visible = eye.distanceTo(c.center) - c.radius < thinAt; }
      for (const m of big) { const c = m.geometry.boundingSphere; m.visible = eye.distanceTo(c.center) - c.radius < farAt; }
    },
  };
}
