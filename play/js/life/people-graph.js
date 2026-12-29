// Where people may walk: pavements on both sides of every street, park paths and the crossings between them.
// Read from what the world drew (world.pieces, world.junctions, the 'paths' ribbons) and from its solid edges
// (world.edgeHash), so nobody is ever sent through a wall, a tree, a lamp post or a railing.
//
//   edges   { a, b (node ids), kind WALK | CROSS | PATH, o, n (samples o .. o+n-1), len, ds, name, w (how busy), lights, road }
//   samples X, Z (the line), NX, NZ (its left side), LO, HI (how far to each side is clear)
//   near(x, z)  the solid edges within 0.6 m of that 5 m cell: indices into SEG (ax, az, bx, bz)
export const WALK = 0, CROSS = 1, PATH = 2;
export const CELL = 5, BODY = 0.3;
const STEP = 1.5;
const cell = (x, z) => Math.floor(x / CELL) * 65536 + Math.floor(z / CELL);

const perp = d => [-d[1], d[0]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const along = (line, from, to) => {            // the part of a polyline between two lengths
  const out = []; let s = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], l = dist(a, b); if (l < 1e-6) continue;
    const t0 = Math.max(0, (from - s) / l), t1 = Math.min(1, (to - s) / l);
    if (t0 < 1 && t1 > 0 && t1 > t0) {
      if (!out.length) out.push([a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0]);
      out.push([a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1]);
    }
    s += l;
  }
  return out;
};
const length = line => { let s = 0; for (let i = 1; i < line.length; i++) s += dist(line[i - 1], line[i]); return s; };
function beside(line, off) {                   // the line moved `off` to its left, mitred
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const u = i ? [p[0] - a[0], p[1] - a[1]] : [b[0] - p[0], b[1] - p[1]], v = i < line.length - 1 ? [b[0] - p[0], b[1] - p[1]] : u;
    const lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    let mx = -(u[1] / lu + v[1] / lv), mz = u[0] / lu + v[0] / lv; const l = Math.hypot(mx, mz);
    if (l < 1e-3) return [p[0] - u[1] / lu * off, p[1] + u[0] / lu * off];
    mx /= l; mz /= l;
    const k = Math.min(1.6, 1 / Math.max(.4, mx * -u[1] / lu + mz * u[0] / lu));
    return [p[0] + mx * off * k, p[1] + mz * off * k];
  });
}
const inRing = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

const NO_WALK = /^(motorway|trunk)/, NO_NAME = /Storrow|Turnpike|Mugar|Leverett|Fiedler/;
// How busy a street or path is, people per metre of one pavement. Everything else gets the quiet figure.
const BUSY = [
  [/Newbury Street/, .2], [/Boylston Street/, .19], [/Washington Street|Winter Street|Summer Street|Temple Place/, .1], [/Tremont Street/, .085],
  [/Dartmouth Street|Saint James|Exeter|Clarendon|Huntington/, .05], [/Massachusetts Avenue|Copley|Berkeley|Arlington Street|Charles Street|Stuart/, .042],
  [/Commonwealth Avenue|Beacon Street/, .022]];
const QUIET = .009, PARK = .04, PARK_BUSY = .065;
const busy = name => { for (const [re, w] of BUSY) if (re.test(name || '')) return w; return QUIET; };

export function* graphSteps(world, signals, why = null) {   // why: pass an array to learn where and what blocked a line
  const nodes = [], raw = [], grid = new Map(), EMPTY = [];
  const node = (x, z, tol = .05) => {
    const gx = Math.floor(x / 2), gz = Math.floor(z / 2);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const n of grid.get((gx + i) * 65536 + gz + j) || EMPTY) if (Math.hypot(nodes[n].x - x, nodes[n].z - z) <= tol) return n;
    nodes.push({ x, z, e: [] });
    const k = gx * 65536 + gz; (grid.get(k) || grid.set(k, []).get(k)).push(nodes.length - 1);
    return nodes.length - 1;
  };
  const add = (line, kind, o) => {
    if (line.length < 2 || length(line) < .4) return;
    raw.push({ line, kind, name: '', w: QUIET, uMin: -1, uMax: 1, lights: null, road: 0, ...o });
  };

  // ---------- streets ----------
  const OUT = 1.45;                              // the pavement line runs this far out from the kerb
  const ok = pc => !pc.bridge && pc.drawn?.length > 1 && !NO_WALK.test(pc.type) && !NO_NAME.test(pc.name || '');
  const ends = new Map();                        // piece -> [has a junction at its start, at its end]
  for (const j of world.junctions) for (const e of j.list) (ends.get(e.pc) || ends.set(e.pc, [0, 0]).get(e.pc))[e.atStart ? 0 : 1] = 1;
  for (const pc of world.pieces) {
    yield;
    if (pc.service || !ok(pc)) continue;
    const L = length(pc.drawn), [s, t] = ends.get(pc) || [0, 0], line = along(pc.drawn, s ? 2 : 0, L - (t ? 2 : 0));
    if (L < (s + t) * 2 + .8) continue;
    const w = busy(pc.name), wide = w > .08 ? 3.1 : 2.2;
    for (const side of [1, -1]) {
      const l = beside(line, side * (pc.w / 2 + OUT));
      // u runs to the left of the line: away from the road on the left side, towards it on the right one
      add(l, WALK, { name: pc.name, w, uMin: side > 0 ? -OUT + .42 : -wide, uMax: side > 0 ? wide : OUT - .42, roadSide: -side });
    }
  }
  const landing = (j, e, side) => { const n = perp(e.d), o = side * (e.pc.w / 2 + OUT); return [j.J[0] + e.d[0] * (e.t + 2) + n[0] * o, j.J[1] + e.d[1] * (e.t + 2) + n[1] * o]; };
  for (const j of world.junctions) {
    yield;
    const list = j.list, n = list.length;
    for (let i = 0; i < n; i++) {
      const a = list[i], b = list[(i + 1) % n];
      if (ok(a.pc)) {
        const from = landing(j, a, 1), to = landing(j, a, -1), lights = signals.filter(s => s.J === j.J && s.piece === a.pc);
        add([from, to], CROSS, { name: a.pc.name, w: a.pc.service ? .06 : Math.max(.03, busy(a.pc.name) * .6), uMin: a.pc.service ? -.7 : -1.15, uMax: a.pc.service ? .7 : 1.15,
          lights: lights.length ? lights : null, road: a.pc.w, dir: a.d });
      }
      if (!ok(a.pc) || !ok(b.pc)) continue;
      let gap = Math.atan2(b.d[1], b.d[0]) - Math.atan2(a.d[1], a.d[0]); if (gap <= 0) gap += Math.PI * 2;
      const p = landing(j, a, 1), q = landing(j, b, -1), w = Math.max(busy(a.pc.name), busy(b.pc.name)) * .8;
      let line = [p, q];
      if (gap < Math.PI * .92) {                 // round the corner: the two pavement lines meet at X
        const u = a.d, v = b.d, den = u[0] * v[1] - u[1] * v[0], wx = q[0] - p[0], wz = q[1] - p[1], s = (wx * v[1] - wz * v[0]) / den;
        const X = [p[0] + u[0] * s, p[1] + u[1] * s];
        if (Math.abs(den) > .2 && s < .5 && dist(X, p) < 30) {
          const near = P => { const d = dist(P, X) || 1, k = Math.min(1, 1.5 / d); return [X[0] + (P[0] - X[0]) * k, X[1] + (P[1] - X[1]) * k]; }, A = near(p), B = near(q);
          line = [p, A]; for (let k = 1; k < 4; k++) { const t = k / 4; line.push([0, 1].map(c => (1 - t) ** 2 * A[c] + 2 * t * (1 - t) * X[c] + t * t * B[c])); } line.push(B, q);
        } else if (gap < Math.PI * .4) continue;
      }
      add(line, WALK, { name: a.pc.name || b.pc.name, w, uMin: -.95, uMax: .95 });
    }
  }

  // ---------- park paths: read back from the ribbons the world drew, so they stop where the paths stop ----------
  const ways = world.paths || (yield* ribbons(world));
  const K = p => Math.round(p[0] * 5) + ',' + Math.round(p[1] * 5), uses = new Map(), tips = [];
  for (const w of ways) w.line.forEach((p, i) => uses.set(K(p), (uses.get(K(p)) || 0) + (i > 0) + (i < w.line.length - 1)));
  for (const w of ways) {
    yield;
    let cur = [w.line[0]];
    const half = Math.max(.12, Math.min(2.2, w.w / 2 - .38));
    const put = () => { if (cur.length > 1) add(cur, PATH, { w: w.w > 3.4 ? PARK_BUSY : PARK, uMin: -half, uMax: half }); };
    for (let i = 1; i < w.line.length; i++) { cur.push(w.line[i]); if (i < w.line.length - 1 && uses.get(K(w.line[i])) > 2) { put(); cur = [w.line[i]]; } }
    put();
    for (const [p, q] of [[w.line[0], w.line[1]], [w.line.at(-1), w.line.at(-2)]]) if (uses.get(K(p)) === 1) { const d = dist(p, q) || 1; tips.push({ p, d: [(p[0] - q[0]) / d, (p[1] - q[1]) / d], half }); }
  }
  // A path that stops at a street carries on straight over it when another path starts opposite; otherwise it joins the pavement.
  const crossed = p => { const r = world.nearestRoadPoint(p[0], p[1]); return r && r.dist < r.width / 2 ? r : null; };
  const taken = new Set();
  for (const a of tips) {
    yield;
    let best = null, bd = 26;
    for (const b of tips) {
      if (b === a || taken.has(b) || taken.has(a)) continue;
      const dx = b.p[0] - a.p[0], dz = b.p[1] - a.p[1], d = Math.hypot(dx, dz);
      if (d < 3 || d > bd || (dx * a.d[0] + dz * a.d[1]) / d < .9 || (dx * b.d[0] + dz * b.d[1]) / d > -.9) continue;
      best = b; bd = d;
    }
    if (!best) continue;
    const r = crossed([(a.p[0] + best.p[0]) / 2, (a.p[1] + best.p[1]) / 2]);
    if (!r || NO_WALK.test(r.type) || NO_NAME.test(r.name || '')) continue;
    const lights = signals.filter(s => {          // the signals at either end of the piece of street it crosses
      const l = s.piece.line; if (s.piece.name !== r.name || Math.hypot(s.J[0] - r.x, s.J[1] - r.z) > 45) return false;
      for (let i = 1; i < l.length; i++) { const ux = l[i][0] - l[i - 1][0], uz = l[i][1] - l[i - 1][1], t = ((r.x - l[i - 1][0]) * ux + (r.z - l[i - 1][1]) * uz) / (ux * ux + uz * uz || 1); if (t >= -.01 && t <= 1.01 && Math.hypot(l[i - 1][0] + ux * t - r.x, l[i - 1][1] + uz * t - r.z) < .5) return true; }
      return false;
    });
    taken.add(a); taken.add(best);
    add([a.p, best.p], CROSS, { name: r.name, w: PARK, uMin: -.9, uMax: .9, lights: lights.length ? lights : null, road: r.width, dir: r.dir });
  }

  // ---------- the solid edges near those lines ----------
  const want = new Set();
  for (const e of raw) { yield; for (let i = 1; i < e.line.length; i++) { const a = e.line[i - 1], b = e.line[i], m = Math.ceil(dist(a, b) / 2.5) || 1; for (let k = 0; k <= m; k++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) want.add(cell(a[0] + (b[0] - a[0]) * k / m + x * CELL, a[1] + (b[1] - a[1]) * k / m + z * CELL)); } }
  const seen = new Set(), seg = [], rings = [], cells = new Map();
  let count = 0;
  for (const list of world.edgeHash.values()) {
    for (const [b, e] of list) {
      if (++count % 300 === 0) yield;
      if (b.minH > 1.9 || b.ghost || seen.has(e)) continue;
      seen.add(e);
      const { p0, p1 } = e, id = rings.length; let used = false;
      for (let x = Math.floor((Math.min(p0[0], p1[0]) - .6) / CELL); x <= Math.floor((Math.max(p0[0], p1[0]) + .6) / CELL); x++)
        for (let z = Math.floor((Math.min(p0[1], p1[1]) - .6) / CELL); z <= Math.floor((Math.max(p0[1], p1[1]) + .6) / CELL); z++) {
          const k = x * 65536 + z; if (!want.has(k)) continue;
          (cells.get(k) || cells.set(k, []).get(k)).push(id); used = true;
        }
      if (used) { seg.push(p0[0], p0[1], p1[0], p1[1]); rings.push(b.ring); }
    }
  }
  const SEG = new Float32Array(seg), NONE = [];
  const near = (x, z) => cells.get(cell(x, z)) || NONE;
  const solid = (x, z) => { for (const i of near(x, z)) if (inRing(x, z, rings[i])) return true; const b = world.buildingAt(x, z); return !!b && !(b.minH > 1.9 || b.ghost); };   // also deep inside, with no wall near

  // ---------- clear width along each line ----------
  const X = [], Z = [], NX = [], NZ = [], LO = [], HI = [], edges = [], lost = { wall: 0, road: 0, water: 0, pinch: 0 };
  const block = [], found = new Set();
  function clear(x, z, nx, nz, u0, u1, reach, body = BODY) {  // the best open stretch across the line at this point, or null
    block.length = 0; found.clear();
    const tx = nz, tz = -nx;
    for (let u = u0; ; u = Math.min(u1, u + 2)) { for (const i of near(x + nx * u, z + nz * u)) found.add(i); if (u >= u1) break; }
    for (const i of found) {
      const ax = SEG[i * 4] - x, az = SEG[i * 4 + 1] - z, bx = SEG[i * 4 + 2] - x, bz = SEG[i * 4 + 3] - z;
      let sa = ax * tx + az * tz, sb = bx * tx + bz * tz, ua = ax * nx + az * nz, ub = bx * nx + bz * nz;
      if (Math.max(sa, sb) < -reach || Math.min(sa, sb) > reach) continue;
      const at = s => ua + (ub - ua) * (s - sa) / (sb - sa);
      if (Math.abs(sb - sa) > 1e-4) { const p = at(Math.max(-reach, Math.min(reach, sa))), q = at(Math.max(-reach, Math.min(reach, sb))); ua = p; ub = q; }
      block.push([Math.min(ua, ub) - body, Math.max(ua, ub) + body]);
    }
    block.sort((a, b) => a[0] - b[0]);
    let best = null, score = -1, lo = u0;
    const tryIt = (a, b) => {
      if (b - a < .12) return;
      const m = (a + b) / 2, s = Math.min(b - a, 2.2) - .18 * Math.abs(m);
      if (s > score && !solid(x + nx * m, z + nz * m)) { score = s; best = [a, b]; }
    };
    for (const [a, b] of block) { if (a > lo) tryIt(lo, Math.min(a, u1)); lo = Math.max(lo, b); if (lo >= u1) break; }
    if (lo < u1) tryIt(lo, u1);
    return best;
  }
  for (const e of raw) {
    yield;
    const L = length(e.line), n = Math.max(2, Math.round(L / STEP) + 1), ds = L / (n - 1), o = X.length;
    const at = []; let i = 1, s0 = 0;
    for (let k = 0; k < n; k++) {
      const s = Math.min(L, k * ds);
      while (i < e.line.length - 1 && s0 + dist(e.line[i - 1], e.line[i]) < s) s0 += dist(e.line[i - 1], e.line[i++]);
      const a = e.line[i - 1], b = e.line[i], l = dist(a, b) || 1, t = Math.min(1, (s - s0) / l);
      at.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    const span = [], side = (u, nx, nz, x, z) => world.pavementY(x + nx * u, z + nz * u) > 0;
    for (let k = 0; k < n; k++) {
      const a = at[Math.max(0, k - 1)], b = at[Math.min(n - 1, k + 1)], l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, [x, z] = at[k];
      let got = null, stop = 'wall', tries = 0;
      // the usual width first; where a statue, a planter or a bench fills it, the way round it if there is one
      for (const more of e.kind === CROSS ? [0] : [0, 1.3, 2.8, 0]) {
        const u0 = e.uMin - (e.roadSide === -1 ? 0 : more), u1 = e.uMax + (e.roadSide === 1 ? 0 : more), r = clear(x, z, nx, nz, u0, u1, ds / 2 + .3, ++tries > 3 ? .2 : BODY);
        if (!r) continue;
        if (e.kind !== CROSS) {                  // stay off every carriageway, whichever street it belongs to
          while (r[1] - r[0] > .1 && !side(r[0] - .12, nx, nz, x, z)) r[0] += .2;
          while (r[1] - r[0] > .1 && !side(r[1] + .12, nx, nz, x, z)) r[1] -= .2;
          if (r[1] - r[0] <= .1 || !side((r[0] + r[1]) / 2, nx, nz, x, z)) { stop = 'road'; continue; }
        }
        const m = (r[0] + r[1]) / 2;
        if (world.submerged?.(x + nx * m, z + nz * m)) { stop = 'water'; continue; }
        got = [nx, nz, r[0], r[1]]; break;
      }
      span.push(got || stop);
    }
    const good = k => typeof span[k] !== 'string';
    if (e.kind === CROSS && (!span.every(v => typeof v !== 'string') || !side(0, 0, 0, ...at[0]) || !side(0, 0, 0, ...at[n - 1]))) { lost.wall++; continue; }
    const seg0 = k => Math.max(span[k][2], span[k + 1][2]), seg1 = k => Math.min(span[k][3], span[k + 1][3]);   // clear all the way from sample k to k+1
    if (e.kind === WALK) for (let k = 1; k < n - 1; k++) if (span[k] === 'road') {   // an alley mouth with no junction of its own: straight over, giving way to cars
      let j = k; while (j < n && span[j] === 'road') j++;
      const a = k - 1, r = j < n && good(a) && good(j) && (j - a) * ds < 13 && world.nearestRoadPoint(at[(k + j) >> 1][0], at[(k + j) >> 1][1]);
      if (r && r.type === 'service') {
        const o = X.length, lo = Math.max(-.7, span[a][2], span[j][2]), hi = Math.min(.7, span[a][3], span[j][3]);
        if (hi - lo > .1) { for (let q = a; q <= j; q++) { X.push(at[q][0]); Z.push(at[q][1]); NX.push(span[a][0]); NZ.push(span[a][1]); LO.push(lo); HI.push(hi); }
          edges.push({ id: edges.length, a: -1, b: -1, kind: CROSS, o, n: j - a + 1, len: (j - a) * ds, ds, name: e.name, w: e.w, lights: null, road: r.width, dir: r.dir, alive: true }); }
      }
      k = j;
    }
    for (let k = 0; k < n;) {                    // a blocked spot ends this stretch; the next one starts behind it
      if (!good(k)) { lost[span[k]]++; why?.push([...at[k], span[k]]); k++; continue; }
      let j = k;
      while (j + 1 < n && good(j + 1) && seg1(j) - seg0(j) > .04 && (j === k || Math.min(seg1(j), seg1(j - 1)) - Math.max(seg0(j), seg0(j - 1)) > -.12)) j++;
      if (j > k) {
        const o = X.length;
        for (let q = k; q <= j; q++) { X.push(at[q][0]); Z.push(at[q][1]); NX.push(span[q][0]); NZ.push(span[q][1]); LO.push(span[q][2]); HI.push(span[q][3]); }
        edges.push({ id: edges.length, a: -1, b: -1, kind: e.kind, o, n: j - k + 1, len: (j - k) * ds, ds, name: e.name, w: e.w, lights: e.lights, road: e.road, dir: e.dir, alive: true });
      } else lost.pinch++;
      k = j + 1;
    }
  }
  // Loose ends (a path that stops beside a pavement, a pavement cut short) join the nearest line there is a clear way to:
  // that line is cut at its nearest sample.
  const head = e => [X[e.o], Z[e.o]], tail = e => [X[e.o + e.n - 1], Z[e.o + e.n - 1]];
  const bySample = new Map(), meets = new Map(), NK = p => Math.round(p[0] / .7) + ',' + Math.round(p[1] / .7);
  for (const e of edges) {
    for (const p of [head(e), tail(e)]) meets.set(NK(p), (meets.get(NK(p)) || 0) + 1);
    if (e.kind !== CROSS) for (let k = 0; k < e.n; k++) { const c = cell(X[e.o + k], Z[e.o + k]); (bySample.get(c) || bySample.set(c, []).get(c)).push([e, k]); }
  }
  const cuts = new Map(), links = [], tied = new Set();
  for (const me of edges.slice()) for (const p of me.kind === CROSS ? [] : [head(me), tail(me)]) {
    if (meets.get(NK(p)) > 1) continue;
    yield;
    const opts = [];
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const [e, k] of bySample.get(cell(p[0] + i * CELL, p[1] + j * CELL)) || []) { const d = Math.hypot(X[e.o + k] - p[0], Z[e.o + k] - p[1]); if (e !== me && d < 8) opts.push([d, e, k]); }
    opts.sort((a, b) => a[0] - b[0]);
    const seen = new Set();
    for (const [d, e, k] of opts) {
      if (seen.has(e)) continue; seen.add(e); if (seen.size > 3) break;
      const q = [X[e.o + k], Z[e.o + k]], pair = [me.id, e.id].sort().join();
      if (tied.has(pair + NK(q))) break;
      const r = [];
      if (d > .4) {
        const nx = -(q[1] - p[1]) / d, nz = (q[0] - p[0]) / d, n = Math.max(2, Math.round(d / STEP) + 1);
        for (let i = 0; i < n; i++) { const t = i / (n - 1), x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, c = clear(x, z, nx, nz, -.8, .8, d / (n - 1) / 2 + .3, .25); if (!c || !(world.pavementY(x + nx * (c[0] + c[1]) / 2, z + nz * (c[0] + c[1]) / 2) > 0)) break; r.push([x, z, nx, nz, c]); }
        if (r.length < n || r.some((v, i) => i && Math.min(v[4][1], r[i - 1][4][1]) - Math.max(v[4][0], r[i - 1][4][0]) < .04)) continue;
      }
      if (k > 0 && k < e.n - 1) (cuts.get(e) || cuts.set(e, new Set()).get(e)).add(k);
      if (r.length) links.push(r);
      tied.add(pair + NK(q)); break;
    }
  }
  for (const [e, ks] of cuts) {
    const stops = [0, ...[...ks].sort((a, b) => a - b), e.n - 1];
    for (let i = 1; i < stops.length; i++) { const n = stops[i] - stops[i - 1] + 1; if (n > 1) edges.push({ ...e, id: edges.length, o: e.o + stops[i - 1], n, len: (n - 1) * e.ds }); }
    e.alive = false;
  }
  for (const r of links) {
    const o = X.length, n = r.length, l = Math.hypot(r[n - 1][0] - r[0][0], r[n - 1][1] - r[0][1]);
    for (const [x, z, nx, nz, c] of r) { X.push(x); Z.push(z); NX.push(nx); NZ.push(nz); LO.push(c[0]); HI.push(c[1]); }
    edges.push({ id: edges.length, a: -1, b: -1, kind: PATH, o, n, len: l, ds: l / (n - 1), name: '', w: PARK, lights: null, road: 0, alive: true });
  }

  // ---------- join up, drop what hangs loose ----------
  for (const e of edges) if (e.alive) { e.a = node(...head(e), .75); e.b = node(...tail(e), .75); if (e.a === e.b && e.len < 4) { e.alive = false; continue; } nodes[e.a].e.push(e.id); nodes[e.b].e.push(e.id); }
  for (let again = true; again;) {               // a short stub that leads nowhere is no use to anyone
    again = false;
    for (const e of edges) if (e.alive && e.len < 14 && (nodes[e.a].e.length < 2 || nodes[e.b].e.length < 2)) { e.alive = false; again = true; for (const m of [e.a, e.b]) nodes[m].e = nodes[m].e.filter(id => id !== e.id); }
  }
  yield;
  const group = new Int32Array(nodes.length).fill(-1), size = [];
  for (let s = 0; s < nodes.length; s++) if (group[s] < 0) {
    const g = size.length, stack = [s]; size.push(0); group[s] = g;
    while (stack.length) for (const id of nodes[stack.pop()].e) { const e = edges[id]; size[g] += e.len / 2; for (const m of [e.a, e.b]) if (group[m] < 0) { group[m] = g; stack.push(m); } }
  }
  for (const e of edges) if (e.alive && size[group[e.a]] < 160) e.alive = false;
  for (const n of nodes) n.e = n.e.filter(id => edges[id].alive);
  // A crossing whose signals never all hold the traffic long enough is left out, or people would wait there for ever.
  for (const e of edges) if (e.alive && e.lights) {
    let run = 0, best = 0;
    for (let t = 0; t < 92; t += .5) { if (e.lights.every(l => l.lamp(t) === 0)) best = Math.max(best, run += .5); else run = 0; }
    e.window = best;
    if (best < e.len / 1.25 + 1) { e.alive = false; lost.signal = (lost.signal || 0) + 1; }
  }
  for (const n of nodes) n.e = n.e.filter(id => edges[id].alive);
  const live = edges.filter(e => e.alive), sum = k => Math.round(live.filter(e => e.kind === k).reduce((s, e) => s + e.len, 0));
  return { nodes, edges, live, X: Float32Array.from(X), Z: Float32Array.from(Z), NX: Float32Array.from(NX), NZ: Float32Array.from(NZ), LO: Float32Array.from(LO), HI: Float32Array.from(HI), SEG, near, solid,
    stats: { pavement: sum(WALK), crossings: live.filter(e => e.kind === CROSS).length, signalled: live.filter(e => e.lights).length, paths: sum(PATH), networks: size.filter(s => s >= 160).map(Math.round), segments: SEG.length / 4, lost } };
}

export function* ribbons(world) {
  const ribbon = world.group.getObjectByName('paths')?.geometry, ways = [];
  if (ribbon) {
    const p = ribbon.attributes.position.array, ix = ribbon.index.array, pairs = p.length / 6, linked = new Uint8Array(pairs);
    for (let i = 0; i < ix.length; i += 3) { const a = ix[i] >> 1, b = ix[i + 1] >> 1, c = ix[i + 2] >> 1; linked[Math.min(a, b, c)] = 1; }
    let cur = null;
    for (let k = 0; k < pairs; k++) {
      if (k % 500 === 499) yield;
      const a = k * 6, c = [(p[a] + p[a + 3]) / 2, (p[a + 2] + p[a + 5]) / 2];
      if (!cur) cur = { line: [], w: Math.hypot(p[a] - p[a + 3], p[a + 2] - p[a + 5]) };
      cur.line.push(c);
      if (!linked[k]) { if (cur.line.length > 1) ways.push(cur); cur = null; }
    }
  }
  return ways;
}
