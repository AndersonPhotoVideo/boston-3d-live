const BODY = .3, CROSS = 1;

function spans(rings, x, z, nx, nz, lo, hi, reach) {
  const tx = nz, tz = -nx, block = [];
  for (const ring of rings) {
    let a = Infinity, b = -Infinity;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const px = ring[j][0] - x, pz = ring[j][1] - z, qx = ring[i][0] - x, qz = ring[i][1] - z;
      let s = px * tx + pz * tz, t = qx * tx + qz * tz, u = px * nx + pz * nz, v = qx * nx + qz * nz;
      if (Math.max(s, t) < -reach || Math.min(s, t) > reach) continue;
      if (Math.abs(t - s) > 1e-4) {
        const at = w => u + (v - u) * (Math.max(-reach, Math.min(reach, w)) - s) / (t - s), m = at(s), n = at(t);
        u = m; v = n;
      }
      a = Math.min(a, u, v); b = Math.max(b, u, v);
    }
    if (a < b) block.push([a - BODY, b + BODY]);
  }
  block.sort((p, q) => p[0] - q[0]);
  const open = [];
  let from = lo;
  for (const [a, b] of [...block, [hi, hi]]) {
    const to = Math.min(a, hi);
    if (to - from > .12) open.push([from, to]);
    from = Math.max(from, b);
  }
  return open;
}

function thread(layers) {
  let last = layers[0].map(v => ({ v, score: Math.min(v[1] - v[0], 1.5), back: null }));
  for (const layer of layers.slice(1)) {
    last = layer.map(v => {
      let best = null;
      for (const p of last) {
        if (Math.min(p.v[1], v[1]) - Math.max(p.v[0], v[0]) < .1) continue;
        const score = p.score + Math.min(v[1] - v[0], 1.5) - .2 * Math.abs(v[0] + v[1]) / 2;
        if (!best || score > best.score) best = { v, score, back: p };
      }
      return best;
    }).filter(Boolean);
  }
  let at = last.sort((p, q) => q.score - p.score)[0];
  const way = [];
  for (; at; at = at.back) way.unshift(at.v);
  return way;
}

export function clearWalks(graph, solids) {
  const { edges, nodes, X, Z, NX, NZ, LO, HI } = graph, size = 16, cells = new Map(), shut = new Set(), key = (i, j) => i * 65536 + j;
  for (const ring of solids) {
    const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
    for (let i = Math.floor((Math.min(...xs) - 4) / size); i <= Math.floor((Math.max(...xs) + 4) / size); i++)
      for (let j = Math.floor((Math.min(...zs) - 4) / size); j <= Math.floor((Math.max(...zs) + 4) / size); j++) {
        const k = key(i, j);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push(ring);
      }
  }
  for (const e of edges) {
    const near = [], ids = Array.from({ length: e.n }, (_, i) => e.o + i);
    for (const k of ids) near.push(cells.get(key(Math.floor(X[k] / size), Math.floor(Z[k] / size))) || []);
    if (!near.some(r => r.length)) continue;
    let way = [];
    for (const more of e.kind === CROSS ? [0, 1.2] : [0]) {
      way = thread(ids.map((k, i) => spans(near[i], X[k], Z[k], NX[k], NZ[k], LO[k] - more, HI[k] + more, e.ds / 2 + BODY)));
      if (way.length === e.n) break;
    }
    if (way.length === e.n) ids.forEach((k, i) => { [LO[k], HI[k]] = way[i]; }); else shut.add(e);
  }
  const spare = [...shut].filter(e => e.kind !== CROSS && e.n > 3), ends = [], tied = new Set();
  const open = id => !shut.has(edges[id]), place = (e, m) => m === e.a ? e.o : e.o + e.n - 1;
  for (const e of edges) if (e.kind === CROSS && !shut.has(e)) for (const m of [e.a, e.b]) if (nodes[m].e.some(id => !open(id))) ends.push([e, m, place(e, m)]);
  for (const [e, m, k] of ends) for (const [f, n, j] of ends) {
    const len = Math.hypot(X[j] - X[k], Z[j] - Z[k]), pair = Math.min(m, n) + ',' + Math.max(m, n);
    if (m === n || e === f || len < .1 || len > 4 || tied.has(pair) || !spare.length) continue;
    const nx = -(Z[j] - Z[k]) / len, nz = (X[j] - X[k]) / len, x = (X[k] + X[j]) / 2, z = (Z[k] + Z[j]) / 2;
    const gap = spans(cells.get(key(Math.floor(x / size), Math.floor(z / size))) || [], x, z, nx, nz, -.7, .7, len / 2)[0];
    if (!gap) continue;
    const g = spare.pop();
    for (const q of [g.a, g.b]) nodes[q].e = nodes[q].e.filter(id => id !== g.id);
    Object.assign(g, { a: m, b: n, o: g.o + 1, n: 2, len, ds: len, lights: null, road: 0 });
    for (const [i, from] of [[g.o, k], [g.o + 1, j]]) [X[i], Z[i], NX[i], NZ[i], LO[i], HI[i]] = [X[from], Z[from], nx, nz, ...gap];
    nodes[m].e.push(g.id); nodes[n].e.push(g.id);
    shut.delete(g); tied.add(pair);
  }
  const queue = [...shut];
  while (queue.length) {
    const e = queue.pop();
    for (const m of [e.a, e.b]) {
      nodes[m].e = nodes[m].e.filter(id => id !== e.id);
      if (nodes[m].e.length !== 1) continue;
      const next = edges[nodes[m].e[0]];
      if (next.len < 14 && !shut.has(next)) { shut.add(next); queue.push(next); }
    }
  }
  graph.live = edges.filter(e => !shut.has(e));
  return { links: tied.size, paths: [...shut].filter(e => e.kind !== CROSS).length, crossings: [...shut].filter(e => e.kind === CROSS).length, shut };
}
