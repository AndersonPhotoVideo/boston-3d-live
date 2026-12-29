import { MAPS, out, convert } from './maps.js';
import { FLY } from './flyover-data.js';
import { RAMP, RAMP_AT, at as onRamp, roadY } from '../zakim-ramp.js';

export const LIP = .9, PARAPET = .95, SLAB = .35, GIRDER = 1.25, LID = -1, EDGE = 1.05, JOINT = 1.4, SUNK = -.25;
const CELL = 24, code = (a, b) => (Math.floor(a / CELL) + 4096) * 8192 + Math.floor(b / CELL) + 4096;
const put = (map, x0, z0, x1, z1, pad, v) => {
  for (let a = Math.floor((Math.min(x0, x1) - pad) / CELL); a <= Math.floor((Math.max(x0, x1) + pad) / CELL); a++)
    for (let b = Math.floor((Math.min(z0, z1) - pad) / CELL); b <= Math.floor((Math.max(z0, z1) + pad) / CELL); b++) { const k = (a + 4096) * 8192 + b + 4096, c = map.get(k); if (c) c.push(v); else map.set(k, [v]); }
};

export const STRANDS = FLY.strands.map((s, id) => {
  const p = []; for (let i = 0; i < s.p.length; i += 5) p.push({ e: s.p[i], s: s.p[i + 1], y: s.p[i + 2], l: s.p[i + 3], r: s.p[i + 4], a: 0 });
  p.forEach((q, i) => { if (i) q.a = p[i - 1].a + Math.hypot(q.e - p[i - 1].e, q.s - p[i - 1].s); });
  p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(b.e - a.e, b.s - a.s) || 1; q.u = [(b.e - a.e) / d, (b.s - a.s) / d]; });
  return { id, name: s.n, of: s.f, way: s.way, lanes: s.lanes, median: s.median, kind: s.kind, lit: s.lit || [], p, L: p[p.length - 1].a };
});
const floor = new Map(), guards = new Map();
for (const s of STRANDS) for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i]; put(floor, a.e, a.s, b.e, b.s, Math.max(a.l, a.r, b.l, b.r) + 3, [s, i]); }
const guard = (a, b, lo0, lo1, hi0, hi1) => put(guards, a[0], a[1], b[0], b[1], 3, { a, b, lo0, lo1, hi0, hi1 });
for (const r of FLY.rails) for (let i = 3; i < r.length; i += 3) {
  const a = [r[i - 3], r[i - 2]], b = [r[i], r[i + 1]], y0 = r[i - 1], y1 = r[i + 2], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d * .2, (b[0] - a[0]) / d * .2];
  const fill = Math.min(y0, y1) < 3.4;
  guard([a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], fill ? 0 : y0 - GIRDER, fill ? 0 : y1 - GIRDER, y0 + PARAPET, y1 + PARAPET);
}
for (const r of FLY.fences) for (let i = 3; i < r.length; i += 3) guard([r[i - 3], r[i - 2]], [r[i], r[i + 1]], r[i - 1] - 1, r[i + 2] - 1, r[i - 1] + PARAPET, r[i + 2] + PARAPET);
for (const [e, s, y, u, v, l, r] of FLY.ends) guard([e + v * l, s - u * l], [e - v * r, s + u * r], 0, 0, y - SLAB, y - SLAB);
export const PIERS = FLY.piers.map(([e, s, u, v, y, half, ...cols]) => ({ e, s, u, v, y, half, cols, round: cols.length > 1 }));
for (const p of PIERS) for (const c of p.cols) {
  const x = p.e - p.v * c, z = p.s + p.u * c, a = p.round ? .7 : .6, b = p.round ? .7 : 2, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + p.u * a * i - p.v * b * j, z + p.v * a * i + p.u * b * j]);
  q.forEach((k, i) => guard(k, q[(i + 1) % 4], 0, 0, p.y - SLAB, p.y - SLAB));
}
for (const [k, ...r] of FLY.walls) for (let i = 3; i < r.length; i += 3) guard([r[i - 3], r[i - 2]], [r[i], r[i + 1]], r[i - 1] - 1, r[i + 2] - 1, k ? LID : EDGE, k ? LID : EDGE);
for (const r of FLY.lips) for (let i = 2; i < r.length; i += 2) guard([r[i - 2], r[i - 1]], [r[i], r[i + 1]], LID, LID, EDGE, EDGE);
if (FLY.names.includes('O\'Neill Tunnel')) {
  const { portal, t0, t1, wall, girder } = RAMP, foot = RAMP_AT.abutment, spot = (s, t) => { const [x, , z] = onRamp(s, t); return convert('zakim', 'common', x, z); };
  const run = (s0, s1, t, lo, hi) => { const n = Math.ceil(Math.abs(s1 - s0) / 5); for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n; guard(spot(a, t), spot(b, t), lo(a), lo(b), hi(a), hi(b)); } };
  for (const t of [-22.2, -.6, .6, 22.2]) run(portal, -281, t, s => roadY(s) - 1, s => roadY(s) + PARAPET);
  for (const t of [t0 - wall, t1 + wall]) run(portal - 3.6, foot, t, () => LID, s => Math.max(EDGE, roadY(s) + PARAPET));
  guard(spot(foot, t0 - wall), spot(foot, t1 + wall), 0, 0, roadY(foot) - girder, roadY(foot) - girder);
  guard(spot(portal - 2.5, t0 - wall), spot(portal - 2.5, t1 + wall), LID, LID, EDGE, EDGE);
}
const shapes = (list, step, skip) => {
  const map = new Map();
  for (let i = 0; i < list.length; i += step) { const t = list.slice(i + skip, i + skip + 6); put(map, Math.min(t[0], t[2], t[4]), Math.min(t[1], t[3], t[5]), Math.max(t[0], t[2], t[4]), Math.max(t[1], t[3], t[5]), 0, t); }
  return (e, s) => !!map.get(code(e, s))?.some(t => {
    const q = (a, b) => (t[b] - t[a]) * (s - t[a + 1]) - (t[b + 1] - t[a + 1]) * (e - t[a]), u = q(0, 2), v = q(2, 4), w = q(4, 0);
    return u >= -1e-6 && v >= -1e-6 && w >= -1e-6 || u <= 1e-6 && v <= 1e-6 && w <= 1e-6;
  });
};
export const hole = shapes([...FLY.holes, ...FLY.voids], 6, 0), covered = shapes(FLY.lids, 7, 1);
const medianOn = (s, a) => s.median && a > 11 && a < s.L - 8;
for (const s of STRANDS) if (s.median) for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i]; if (medianOn(s, a.a) && medianOn(s, b.a)) guard([a.e, a.s], [b.e, b.s], a.y, b.y, a.y + .85, b.y + .85); }
export { medianOn };

const found = [];
export function surfaces(e, s, pad = 0, over = 0) {
  found.length = 0;
  const cell = floor.get(code(e, s));
  if (cell) for (const [S, i] of cell) {
    const a = S.p[i - 1], b = S.p[i], dx = b.e - a.e, dz = b.s - a.s, l = dx * dx + dz * dz, k = ((e - a.e) * dx + (s - a.s) * dz) / l;
    if (k < -(i === 1 ? over / Math.sqrt(l) : .12) || k > 1 + (i === S.p.length - 1 ? over / Math.sqrt(l) : .12)) continue;
    const q = Math.min(1, Math.max(0, k)), t = ((s - a.s) * dx - (e - a.e) * dz) / Math.sqrt(l);
    if (t < -(a.l + (b.l - a.l) * q) - pad || t > a.r + (b.r - a.r) * q + pad) continue;
    const y = a.y + (b.y - a.y) * q, had = found.find(f => f.S === S && Math.abs(f.a - a.a) < 60);
    if (had) { if (Math.abs(t) < Math.abs(had.t)) Object.assign(had, { y, t, u: dx / Math.sqrt(l), v: dz / Math.sqrt(l), a: a.a + (b.a - a.a) * q }); }
    else found.push({ S, y, t, u: dx / Math.sqrt(l), v: dz / Math.sqrt(l), a: a.a + (b.a - a.a) * q });
  }
  return found;
}
export function top(e, s, ref, ground = 0, pad = 0) {
  const gone = hole(e, s);
  let y = !gone && ground <= ref + LIP ? ground : -99, low = 99;
  for (const f of surfaces(e, s, pad, JOINT)) { if (f.y <= ref + LIP && f.y > y) y = f.y; low = Math.min(low, f.y); }
  return y > -99 ? y : gone && low < 99 ? low : ground;
}
export const near = (e, s) => floor.has(code(e, s));
export const built = (e, s, u, v) => surfaces(e, s, u === undefined ? 4 : 5).some(f => f.S.kind !== 'ghost' && (u === undefined || Math.abs(u * f.u + v * f.v) > .8));

const touches = new Map();
export function reaches(key) {
  if (!touches.has(key)) { const m = MAPS[key]; touches.set(key, !!m && STRANDS.some(S => S.p.some(p => p.e > m.e + m.box[0] - 60 && p.e < m.e + m.box[2] + 60 && p.s > m.s + m.box[1] - 60 && p.s < m.s + m.box[3] + 60))); }
  return touches.get(key);
}

export function replaced(key, held) {
  if (!reaches(key)) return held;
  const m = MAPS[key], high = STRANDS.filter(S => !S.kind && S.p.some(q => q.y > 2)), feet = high.flatMap(S => [S.p[0], S.p[S.p.length - 1]]).filter(q => q.y < .3);
  return (x, z, road) => {
    const y = held ? held(x, z) : null;
    if (y !== null || !road) return y;
    const [e, s] = out(m, x, z); let best = null;
    for (const f of surfaces(e, s, 4)) if (high.includes(f.S) && (!best || Math.abs(f.t) < Math.abs(best.t))) best = { ...f };
    return best ? Math.max(0, best.y) : feet.some(q => Math.hypot(q.e - e, q.s - s) < 30) ? 0 : null;
  };
}

export function carried(B, key, base) {
  if (!reaches(key)) return base;
  const m = MAPS[key], mine = new Map();
  const on = (x, z, dx, dz, ghosts) => {
    const [e, s] = out(m, x, z), [e2, s2] = out(m, x + dx, z + dz), d = Math.hypot(e2 - e, s2 - s) || 1; let best = null;
    for (const f of surfaces(e, s, 1.5)) if ((!f.S.kind || ghosts && f.S.kind === 'ghost') && Math.abs((e2 - e) * f.u + (s2 - s) * f.v) / d > .8 && Math.abs(f.t) < 7 && (!best || Math.abs(f.t) < Math.abs(best.t))) best = { ...f };
    if (best) best.shut = best.y < SUNK && !hole(e, s);
    return best;
  };
  const aside = f => { if (f.S.way !== 2) return f.t; const q = f.S.p[f.S.p.length >> 1]; return Math.abs(f.t) - (q.l + q.r) / 4; };
  const foot = (x, z) => { const [e, s] = out(m, x, z); return near(e, s) && (hole(e, s) || surfaces(e, s, .25).some(f => f.y > -.6 && f.y < 1.2)); };
  const strandsOf = i => {
    if (!mine.has(i)) {
      const r = B.roads[i], f = r?.[4] || [], type = B.meta?.roadTypes?.[r?.[0]] || '', seen = new Map(), ghosts = !base?.lift(i); let all = 0;
      if (r && !/foot|path|cycle|steps|pedestrian/.test(type)) for (let j = 0; j + 3 < f.length; j += 2) {
        const dx = f[j + 2] - f[j], dz = f[j + 3] - f[j + 1], n = Math.max(1, Math.round(Math.hypot(dx, dz) / 4));
        for (let k = 0; k < n; k++) {
          const q = (k + .5) / n, h = on(f[j] + dx * q, f[j + 1] + dz * q, dx, dz, ghosts); all++; if (!h) continue;
          let c = seen.get(h.S); if (!c) seen.set(h.S, c = { n: 0, away: 0, off: 0, wide: 0 });
          if (h.shut) continue;
          c.n++; if (Math.abs(h.y) > 1.2) { c.away++; c.off += Math.abs(aside(h)); if (Math.abs(h.t) > 2.6) c.wide++; }
        }
      }
      const list = new Map();
      for (const [S, c] of seen) {
        const own = c.away > 0 && c.off / c.away < 1.2;
        if ((c.n > 2 || c.n > all * .4) && (!c.away || own || r[3] & 2 && c.wide * 2 <= c.away)) list.set(S, own);
      }
      mine.set(i, list.size ? list : null);
    }
    return mine.get(i);
  };
  const flat = new Map();
  const lift = i => {
    const b = base?.lift(i) || null, S = strandsOf(i);
    if (!S) return b;
    if (!flat.has(i)) flat.set(i, (x, z) => {
      const [e, s] = out(m, x, z), shut = !hole(e, s); let y = 0, t = 9;
      for (const f of surfaces(e, s, 1)) if (S.has(f.S) && (!shut || f.y > SUNK || S.get(f.S)) && Math.abs(f.t) < t) { t = Math.abs(f.t); y = f.y; }
      return y || (b ? b(x, z) : 0);
    });
    return flat.get(i);
  };
  const centre = (i, x, z) => {
    const S = strandsOf(i), p = base?.centre?.(i, x, z); if (!S || p) return p || null;
    const [e, s] = out(m, x, z); let best = null;
    for (const f of surfaces(e, s, 1.5)) if (S.has(f.S) && !f.S.kind && f.S.way !== 2 && Math.abs(f.y) > .3 && Math.abs(f.t) < 5 && (!best || Math.abs(f.t) < Math.abs(best.t))) best = { ...f };
    return best && convert('common', key, e + best.v * best.t, s - best.u * best.t);
  };
  B.roads.forEach((r, i) => { const S = strandsOf(i)?.keys().next().value; if (S && !base?.lift(i)) { const q = S.p[S.p.length >> 1]; r[1] = Math.min(r[1], S.way === 2 ? (q.l + q.r) - 1.4 : Math.min(q.l + q.r - 1.2, S.lanes * 3.6 + .4)); } });
  B.roads.forEach((r, i) => {
    if (r[1] <= 20 || !/_link$/.test(B.meta?.roadTypes?.[r[0]] || '') || strandsOf(i)) return;
    let gap = 1e9; const f = r[4];
    for (let j = 0; j + 3 < f.length; j += 2) {
      const n = Math.max(1, Math.round(Math.hypot(f[j + 2] - f[j], f[j + 3] - f[j + 1]) / 4));
      for (let k = 0; k <= n; k++) { const [e, s] = out(m, f[j] + (f[j + 2] - f[j]) * k / n, f[j + 1] + (f[j + 3] - f[j + 1]) * k / n); for (const q of surfaces(e, s, 12)) if (!q.S.kind && q.y < -1 && hole(e + q.v * q.t, s - q.u * q.t)) gap = Math.min(gap, Math.max(0, -q.t - q.S.p[0].l, q.t - q.S.p[0].r)); }
    }
    if (gap < 12) r[1] = Math.max(3.6, Math.min(5.5, 2 * gap - 1.2));
  });
  const inside = streets => {
    const ends = streets.filter(p => p.oneway && p.ri !== undefined && strandsOf(p.ri)).flatMap(p => [0, 1].flatMap(k => {
      const q = p.line.at(k ? -1 : 0), o = p.line.at(k ? -2 : 1), [e, s] = out(m, ...q), [e2, s2] = out(m, ...o), S = strandsOf(p.ri), d = Math.hypot(e2 - e, s2 - s) || 1; let best = null;
      for (const f of surfaces(e, s, 1.5, 6)) if (S.has(f.S) && !f.S.kind && f.S.lit.length && f.y < -2 && Math.abs((e2 - e) * f.u + (s2 - s) * f.v) / d > .8 && (!best || Math.abs(f.t) < Math.abs(best.t))) best = { ...f };
      if (!best || streets.some(o => o !== p && [0, -1].some(i => Math.hypot(o.line.at(i)[0] - q[0], o.line.at(i)[1] - q[1]) < 1.2)) || !best.S.lit.some(([a, b]) => best.a > a - 60 && best.a < b + 60)) return [];
      const dir = Math.sign((e2 - e) * best.u + (s2 - s) * best.v) * (k ? -1 : 1); if (best.S.way !== 2 && dir < 0) return [];
      return [{ p, q, out: !!k, S: best.S, a: best.a, t: best.t, dir }];
    }));
    const made = [], used = new Set(), over = f => { const lit = f.S.lit; return a => lit.some(([x, y]) => a > x && a < y); };
    const run = (f, a1, t1, last) => {
      const n = Math.max(2, Math.round(Math.abs(a1 - f.a) / 5)), line = [];
      for (let i = 0; i <= n; i++) {
        const k = i / n, a = f.a + (a1 - f.a) * k, t = f.t + (t1 - f.t) * k; let j = 1; while (j < f.S.p.length - 1 && f.S.p[j].a < a) j++;
        const p = f.S.p[j - 1], q = f.S.p[j], w = Math.min(1, Math.max(0, (a - p.a) / (q.a - p.a || 1))), u = p.u[0] + (q.u[0] - p.u[0]) * w, v = p.u[1] + (q.u[1] - p.u[1]) * w;
        line.push(convert('common', key, p.e + (q.e - p.e) * w - v * t, p.s + (q.s - p.s) * w + u * t));
      }
      line[0] = f.q; if (last) line[n] = last;
      return line;
    };
    const lie = S => { let was = 0; return (x, z) => { const [e, s] = out(m, x, z), f = surfaces(e, s, 3, 6).find(f => f.S === S); return was = f ? f.y : was; }; };
    const add = (f, line, more) => made.push({ ...f.p, w: f.S.way === 2 ? Math.min(f.p.w, 7) : f.p.w, ri: undefined, line, inside: lie(f.S), ...more });
    for (const f of ends) if (f.out) {
      const g = ends.filter(g => !g.out && !used.has(g) && g.S === f.S && g.dir === f.dir && (g.a - f.a) * f.dir > 8 && Math.abs(g.t - f.t) < 5).sort((x, y) => Math.abs(x.a - f.a) - Math.abs(y.a - f.a))[0];
      if (g) { used.add(g); add(f, run(f, g.a, g.t, g.q)); continue; }
      const room = f.dir > 0 ? f.S.L - 7 - f.a : f.a - 7, far = Math.min(110, room); if (far > 40 && over(f)(f.a + f.dir * far)) add(f, run(f, f.a + f.dir * far, 0), { exit: true });
    }
    for (const f of ends) if (!f.out && !used.has(f)) { const room = f.dir > 0 ? f.a - 7 : f.S.L - 7 - f.a, far = Math.min(110, room); if (far > 40 && over(f)(f.a - f.dir * far)) add(f, run(f, f.a - f.dir * far, 0).reverse()); }
    return made;
  };
  return { ground: .06, ways: [], groundParts: () => null, ...base, lift, centre, inside,
    road(x, z, y) {
      const p = base?.road?.(x, z, y) ?? null; if (p !== null) return p;
      const [e, s] = out(m, x, z); if (!near(e, s)) return null;
      const shut = !hole(e, s); let best = null;
      for (const f of surfaces(e, s)) if (Math.abs(f.y) > .3 && !(shut && f.y < SUNK) && Math.abs(f.y - y) < 1.2 && (best === null || Math.abs(f.y - y) < Math.abs(best - y))) best = f.y;
      return best;
    },
    foot,
    kerbs(line, normals) {
      const test = line.some(p => near(...out(m, ...p))) || line.length === 2 && Math.hypot(line[1][0] - line[0][0], line[1][1] - line[0][1]) > CELL;
      if (!test) return null;
      const P = [], N = normals ? [] : undefined;
      for (let i = 0; i < line.length; i++) {
        const a = line[i], b = line[i + 1]; P.push(a); if (N) N.push(normals[i]); if (!b || N) continue;
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5); for (let j = 1; j < n; j++) P.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]);
      }
      const gone = P.map(p => foot(...p)); if (!gone.some(Boolean)) return null;
      const runs = []; let run = null;
      P.forEach((p, i) => { if (gone[i]) { run = null; return; } if (!run) runs.push(run = { line: [], normals: N && [] }); run.line.push(p); if (N) run.normals.push(N[i]); });
      return runs;
    },
    aloft: (i, x, z) => { const l = lift(i); return !!l && Math.abs(l(x, z)) > 1; } };
}

export function* clearUnder(streets, key) {
  if (!reaches(key)) return;
  const m = MAPS[key];
  for (const [list, pad] of [[streets.lamps, .8], [streets.trees, 2.2]]) for (let i = list.length - 1; i >= 0; i--) {
    if (i % 40 === 0) yield;
    const o = list[i], [e, s] = out(m, o.x, o.z), hit = hole(e, s) || surfaces(e, s, .4).some(f => Math.abs(f.y) < .1) || surfaces(e, s, pad).some(f => f.y > .1);
    if (!hit) continue;
    if (o.solid) { o.solid.minH = 99; o.solid.gone = true; }
    list.splice(i, 1);
  }
}

function push(e, s, r, y, tall, res) {
  let hit = false, nx = 0, nz = 0;
  for (let pass = 0; pass < 3; pass++) {
    const cell = guards.get(code(e, s)); let moved = false;
    if (cell) for (const g of cell) {
      const dx = g.b[0] - g.a[0], dz = g.b[1] - g.a[1], k = Math.max(0, Math.min(1, ((e - g.a[0]) * dx + (s - g.a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const lo = g.lo0 + (g.lo1 - g.lo0) * k, hi = g.hi0 + (g.hi1 - g.hi0) * k;
      if (y + tall < lo || y + .3 > hi) continue;
      let vx = e - g.a[0] - dx * k, vz = s - g.a[1] - dz * k, d = Math.hypot(vx, vz);
      if (d >= r) continue;
      if (d < 1e-6) { const l = Math.hypot(dx, dz) || 1; vx = -dz / l; vz = dx / l; d = 1; e += vx * r; s += vz * r; } else { e += vx / d * (r - d); s += vz / d * (r - d); }
      nx += vx / d; nz += vz / d; hit = moved = true;
    }
    if (!moved) break;
  }
  const l = Math.hypot(nx, nz) || 1; res.e = e; res.s = s; res.nx = nx / l; res.nz = nz / l; res.hit = hit; return hit;
}

export function levels(world, key, spot, lawns) {
  if (!reaches(key)) return;
  const m = MAPS[key]; lawns?.set('flyovers-' + key, { world, inside: (x, z) => { const [e, s] = out(m, x, z); return near(e, s) && (hole(e, s) || surfaces(e, s, .3).some(f => f.y > -.6 && f.y < 1.2)); } });
  const res = {}, pavement = world.pavementY, wet = world.submerged, decks = world.deckHeights, collide = world.collide, walk = world.moveWalker;
  const back = (e, s) => convert('common', key, e, s), turn = (x, z, nx, nz) => { const a = back(0, 0), b = back(nx, nz); return [b[0] - a[0], b[1] - a[1]]; };
  let level = null;
  const mine = (x, z, r) => { const p = spot(); return Math.abs(p.x - x) + Math.abs(p.z - z) < r; };
  world.pavementY = (x, z, ref) => {
    const g = pavement(x, z, ref);
    if (ref === undefined) return g;
    const [e, s] = out(m, x, z);
    if (!near(e, s)) { if (mine(x, z, 1.5)) level = null; return g; }
    const y = top(e, s, ref, g, .3);
    if (mine(x, z, 1.5)) level = y;
    return y;
  };
  const aloft = (x, z) => level !== null && Math.abs(level - pavement(x, z, 0)) > 1.4;
  world.submerged = (x, z) => {
    if (level !== null && mine(x, z, 5)) { const [e, s] = out(m, x, z); if (surfaces(e, s, .6).some(f => Math.abs(f.y - level) < 1.2)) return false; }
    return wet ? wet(x, z) : false;
  };
  world.deckHeights = (x, z) => { const r = decks ? decks(x, z) : [], [e, s] = out(m, x, z); if (near(e, s)) for (const f of surfaces(e, s)) if (Math.abs(f.y) > .2) r.push({ h: f.y, clear: f.y < 3.4 ? 0 : f.y - GIRDER }); return r; };
  world.collide = (x, z, r, smash) => {
    const [e, s] = out(m, x, z);
    if (!near(e, s) && !guards.has(code(e, s))) return collide(x, z, r, smash);
    const me = mine(x, z, 4), high = me && aloft(x, z), c = high ? { x, z, hit: false, nx: 0, nz: 0 } : collide(x, z, r, smash), [e2, s2] = out(m, c.x, c.z);
    if (!push(e2, s2, r, me && level !== null ? level : 0, 1.3, res)) return c;
    const [px, pz] = back(res.e, res.s), n = turn(px, pz, res.nx, res.nz), nx = n[0] + (c.hit ? c.nx : 0), nz = n[1] + (c.hit ? c.nz : 0), l = Math.hypot(nx, nz) || 1;
    return { x: px, z: pz, hit: true, nx: nx / l, nz: nz / l };
  };
  world.moveWalker = (state, dx, dz, radius = .31) => {
    const [e, s] = out(m, state.x, state.z);
    if (!near(e, s) && !guards.has(code(e, s))) return walk(state, dx, dz, radius);
    const me = mine(state.x, state.z, .6);
    if (me && aloft(state.x, state.z)) { state.x += dx; state.z += dz; } else walk(state, dx, dz, radius);
    if (push(...out(m, state.x, state.z), radius, me && level !== null ? level : 0, 1.6, res)) [state.x, state.z] = back(res.e, res.s);
  };
  world.levelOf = () => level;
  world.buried = (x, z) => level !== null && level < -1 && surfaces(...out(m, x, z), .3).some(f => f.y < -1);
}
