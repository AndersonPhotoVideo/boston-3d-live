const { hypot, abs, max, min, sqrt, atan2, PI } = Math;
const maps = new WeakMap(), CELL = 48;
export const wrap = a => a - 2 * PI * Math.round(a / (2 * PI));

export function roads(world) {
  let g = maps.get(world); if (g) return g;
  const nodes = new Map(), edges = [], hash = new Map();
  const node = p => { const k = Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10); let n = nodes.get(k); if (!n) nodes.set(k, n = { x: p[0], z: p[1], out: [], cost: 0, from: null, seen: 0, id: nodes.size }); return n; };
  for (const pc of world.pieces || []) {
    if (pc.service || pc.w < 4.5 || !pc.line || pc.line.length < 2 || /footway|path|cycleway|steps|pedestrian/.test(pc.type || '')) continue;
    const pts = pc.line, a = node(pts[0]), b = node(pts[pts.length - 1]); if (a === b) continue;
    let len = 0; for (let i = 1; i < pts.length; i++) len += hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (len < .5) continue;
    const go = { a, b, len, pts, w: pc.w, one: !!pc.oneway, wrong: false, name: pc.name, back: null }, come = { a: b, b: a, len, pts: pts.slice().reverse(), w: pc.w, one: !!pc.oneway, wrong: !!pc.oneway, name: pc.name, back: go };
    go.back = come; a.out.push(go); b.out.push(come); edges.push(go);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], n = Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 24) || 1;
      for (let k = 0; k <= n; k++) { const key = Math.floor((p[0] + (q[0] - p[0]) * k / n) / CELL) * 65536 + Math.floor((p[1] + (q[1] - p[1]) * k / n) / CELL), c = hash.get(key) || hash.set(key, []).get(key); if (c[c.length - 1] !== go) c.push(go); }
    }
  }
  g = { nodes: [...nodes.values()], edges, hash, run: 0 };
  for (const n of g.nodes) n.dead = n.out.length < 2;
  maps.set(world, g); return g;
}

const near = { e: null, x: 0, z: 0, d: Infinity, s: 0, i: 0, ux: 0, uz: 0 };
export function nearest(g, x, z) {
  near.e = null; near.d = Infinity;
  const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
  for (let r = 0; r < 7 && near.d > (r - 1) * CELL; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
    if (max(abs(i), abs(j)) !== r) continue;
    const list = g.hash.get((cx + i) * 65536 + cz + j); if (!list) continue;
    for (const e of list) {
      let s = 0;
      for (let k = 1; k < e.pts.length; k++) {
        const a = e.pts[k - 1], b = e.pts[k], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz) || 1, t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l / l)), px = a[0] + dx * t, pz = a[1] + dz * t, d = hypot(px - x, pz - z);
        if (d < near.d) { near.d = d; near.e = e; near.x = px; near.z = pz; near.s = s + l * t; near.i = k; near.ux = dx / l; near.uz = dz / l; }
        s += l;
      }
    }
  }
  return near.e ? { ...near } : null;
}

const heap = [];
function push(n) { heap.push(n); let i = heap.length - 1; while (i) { const p = i - 1 >> 1; if (heap[p].rank <= heap[i].rank) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }
function pop() { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].rank < heap[c].rank) c++; if (heap[i].rank <= heap[c].rank) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top; }

export function route(g, x, z, h, tx, tz, legal = false) {
  const A = nearest(g, x, z), B = nearest(g, tx, tz); if (!A || !B) return null;
  const run = ++g.run, fx = Math.sin(h), fz = -Math.cos(h), out = [];
  const aim = A.ux * fx + A.uz * fz, fee = legal ? 90 : 22;
  if (A.e === B.e) { const same = B.s >= A.s ? A.e : A.e.back; return [{ e: same, from: same === A.e ? A.s : A.e.len - A.s, to: same === A.e ? B.s : B.e.len - B.s }]; }
  heap.length = 0;
  const reach = (n, cost, from) => { if (n.seen === run && n.cost <= cost) return; n.seen = run; n.cost = cost; n.from = from; n.rank = cost + hypot(n.x - tx, n.z - tz); push(n); };
  if (!(legal && A.e.back.wrong)) reach(A.e.a, A.s + (aim > 0 ? fee : 0), { e: A.e.back, from: A.e.len - A.s, prev: null });
  reach(A.e.b, A.e.len - A.s + (aim < 0 ? fee : 0), { e: A.e, from: A.s, prev: null });
  let best = null, cost = Infinity, n;
  while (heap.length) {
    n = pop(); if (n.rank > cost) break;
    if (n.rank > n.cost + hypot(n.x - tx, n.z - tz) + .01) continue;
    for (const e of [B.e, B.e.back]) if (e.a === n && !(legal && e.wrong)) { const to = e === B.e ? B.s : B.e.len - B.s; if (n.cost + to < cost) { cost = n.cost + to; best = { e, from: 0, to, prev: n }; } }
    for (const e of n.out) {
      if (legal && e.wrong) continue;
      if (n.from && e === n.from.e.back) continue;
      reach(e.b, n.cost + e.len * (e.wrong ? 1.25 : 1) * (e.w < 7 ? 1.2 : 1) + 4, { e, from: 0, prev: n });
    }
  }
  if (!best) return null;
  out.push({ e: best.e, from: best.from, to: best.to });
  for (n = best.prev; n; n = n.from.prev) out.unshift({ e: n.from.e, from: n.from.from, to: n.from.e.len });
  return out;
}

export function escape(g, start, tx, tz, metres = 260, dice = Math.random) {
  const list = []; let e = start, far = 0;
  while (far < metres) {
    const last = e.pts[e.pts.length - 1], prev = e.pts[e.pts.length - 2], h = atan2(last[0] - prev[0], -(last[1] - prev[1])); let best = null, top = -Infinity;
    for (const o of e.b.out) {
      if (o === e.back && e.b.out.length > 1 || list.some(q => q.e === o)) continue;
      const p = o.pts[1], ho = atan2(p[0] - o.a.x, -(p[1] - o.a.z)), away = hypot(o.b.x - tx, o.b.z - tz) - hypot(o.a.x - tx, o.a.z - tz);
      const s = away / o.len * 1.6 - abs(wrap(ho - h)) * .55 + min(o.w, 14) * .05 - (o.b.dead ? 3 : 0) + dice() * 1.1;
      if (s > top) { top = s; best = o; }
    }
    if (!best) break;
    list.push({ e: best, from: 0, to: best.len }); far += best.len; e = best;
  }
  return list;
}

export function pathOf(legs, side = .24, lead = null) {
  const raw = [];
  if (lead) raw.push([lead.x, lead.z]);
  for (const { e, from = 0, to = e.len } of legs) {
    const off = e.one ? 0 : min(3.4, e.w * side); let s = 0;
    for (let i = 1; i < e.pts.length; i++) {
      const a = e.pts[i - 1], b = e.pts[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1e-3, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, s0 = max(from, s), s1 = min(to, s + l);
      if (s1 > s0 + .01) for (const t of [s0 + min(4, (s1 - s0) * .3), s1 - min(4, (s1 - s0) * .3)]) raw.push([a[0] + ux * (t - s) - uz * off, a[1] + uz * (t - s) + ux * off]);
      s += l;
    }
  }
  if (raw.length < 2) return null;
  let line = raw;
  for (let n = 0; n < 2; n++) { const next = [line[0]]; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i]; next.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } next.push(line[line.length - 1]); line = next; }
  const X = [line[0][0]], Z = [line[0][1]], STEP = 3; let left = STEP;
  for (let i = 1; i < line.length; i++) {
    let ax = line[i - 1][0], az = line[i - 1][1]; const bx = line[i][0], bz = line[i][1]; let l = hypot(bx - ax, bz - az);
    while (l >= left) { ax += (bx - ax) * left / l; az += (bz - az) * left / l; X.push(ax); Z.push(az); l = hypot(bx - ax, bz - az); left = STEP; }
    left -= l;
  }
  const end = line[line.length - 1]; X.push(end[0]); Z.push(end[1]);
  const n = X.length, K = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = max(0, i - 2), b = min(n - 1, i + 2); if (b - a < 2) continue;
    const m = i === a ? a + 1 : i === b ? b - 1 : i, h0 = atan2(X[m] - X[a], -(Z[m] - Z[a])), h1 = atan2(X[b] - X[m], -(Z[b] - Z[m]));
    K[i] = abs(wrap(h1 - h0)) / (STEP * (b - a) / 2);
  }
  return { X, Z, K, n, i: 0, step: STEP };
}
export function along(p, x, z) {
  let best = p.i, d = Infinity;
  for (let i = max(0, p.i - 3); i < min(p.n, p.i + 14); i++) { const q = hypot(p.X[i] - x, p.Z[i] - z); if (q < d) { d = q; best = i; } }
  p.i = best; p.off = d; return best;
}
export function limit(p, lat, brake) {
  let v = 99;
  for (let i = p.i; i < min(p.n, p.i + 26); i++) { const d = max(0, (i - p.i - 1) * p.step); v = min(v, sqrt(lat / max(.004, p.K[i]) + 2 * brake * d)); }
  return v;
}
