const PROUD = .15, LOW = .02, WIDE = .165, ROUND = .026, SHIFT = .03, CELL = 12, REACH = 1.3, GUTTER = .34;
const cross = (ax, az, bx, bz) => ax * bz - az * bx;
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cellOf = (x, z, size) => Math.floor(x / size) * 65536 + Math.floor(z / size);
function cells(points, size, room, put) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of points) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  for (let x = Math.floor((x0 - room) / size); x <= Math.floor((x1 + room) / size); x++)
    for (let z = Math.floor((z0 - room) / size); z <= Math.floor((z1 + room) / size); z++) put(x * 65536 + z);
}
const drop = (grid, k, v) => { const list = grid.get(k); if (list) list.push(v); else grid.set(k, [v]); };

export function paving() {
  const tris = [], sides = [];
  let group = 0;
  return {
    tris, sides,
    next() { group++; },
    folds(a, b, c) { const t = cross(b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]); return Math.abs(t) < 1e-4 ? 0 : Math.sign(t); },
    tri(a, b, c) {
      const turn = cross(b[0] - a[0], b[1] - a[1], c[0] - a[0], c[1] - a[1]);
      if (Math.abs(turn) < 1e-4) return -1;
      tris.push({ p: turn > 0 ? [a, b, c] : [a, c, b], group });
      return tris.length - 1;
    },
    side(a, b, tri, tip, loose = false) {
      if (tri < 0 || far(a, b) < .01) return;
      const inside = cross(b[0] - a[0], b[1] - a[1], tip[0] - a[0], tip[1] - a[1]) > 0;
      sides.push(inside ? [a, b, tri, loose] : [b, a, tri, loose]);
    },
  };
}

function covered(ax, az, dx, dz, p) {
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) {
    const a = p[i], b = p[(i + 1) % 3], ux = b[0] - a[0], uz = b[1] - a[1];
    const f = cross(ux, uz, ax - a[0], az - a[1]), g = cross(ux, uz, dx, dz);
    if (Math.abs(g) < 1e-9) { if (f < 0) return null; continue; }
    const t = -f / g;
    if (g > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    if (t1 - t0 < 1e-7) return null;
  }
  return [t0, t1];
}

function* openSides({ tris, sides }) {
  const grid = new Map(), seen = new Int32Array(tris.length).fill(-1), out = [];
  tris.forEach((t, i) => cells(t.p, CELL, SHIFT, k => drop(grid, k, i)));
  yield;
  for (let s = 0; s < sides.length; s++) {
    if (s % 150 === 149) yield;
    const [a, b, own, loose] = sides[s], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ox = dz / l * SHIFT, oz = -dx / l * SHIFT, gone = [];
    cells([a, b], CELL, SHIFT, k => {
      for (const q of grid.get(k) || []) {
        if (q === own || seen[q] === s) continue;
        seen[q] = s;
        const hit = covered(a[0] + ox, a[1] + oz, dx, dz, tris[q].p);
        if (hit) gone.push(hit);
        if (q < own) { const twin = covered(a[0] - ox, a[1] - oz, dx, dz, tris[q].p); if (twin) gone.push(twin); }
      }
    });
    if (loose && !gone.length) continue;
    gone.sort((p, q) => p[0] - q[0]);
    let at = 0;
    const keep = (t0, t1) => { if ((t1 - t0) * l > .025) out.push({ a: mix(a, b, t0), b: mix(a, b, t1), d: [dx / l, dz / l] }); };
    for (const [t0, t1] of gone) { if (t0 > at + 1e-5) keep(at, t0); at = Math.max(at, t1); }
    if (at < 1 - 1e-5) keep(at, 1);
  }
  return out;
}

function corner(e, s) {
  const gap = far(e.b, s.a), mid = mix(e.b, s.a, .5);
  if (gap < .04) return [mid];
  const den = cross(e.d[0], e.d[1], s.d[0], s.d[1]);
  if (Math.abs(den) > .05) {
    const t = cross(s.a[0] - e.b[0], s.a[1] - e.b[1], s.d[0], s.d[1]) / den, x = [e.b[0] + e.d[0] * t, e.b[1] + e.d[1] * t];
    if (far(x, e.b) < 1.5 && far(x, s.a) < 1.5 && t > -.3) return [x];
  }
  return [e.b, s.a];
}

function tidy(p, closed, slack) {
  for (let pass = 0; pass < 4; pass++) {
    const n = p.length, kept = [];
    for (let i = 0; i < n; i++) {
      const end = !closed && (i === 0 || i === n - 1), a = kept.at(-1) || (closed ? p[n - 1] : null), q = p[i], b = p[(i + 1) % n];
      if (end || !a) { kept.push(q); continue; }
      const ux = q[0] - a[0], uz = q[1] - a[1], vx = b[0] - q[0], vz = b[1] - q[1], lu = Math.hypot(ux, uz), lv = Math.hypot(vx, vz);
      if (lu < .04) continue;
      const along = (ux * vx + uz * vz) / (lu * lv || 1), side = Math.abs(cross(ux, uz, vx, vz)) / (Math.hypot(ux + vx, uz + vz) || 1);
      if (along < -.96 || along > 0 && side < slack) continue;
      kept.push(q);
    }
    if (kept.length === n) break;
    p = kept;
  }
  return p;
}

function flare(chains, joins, fill) {
  for (const [x, z, dx, dz] of joins) {
    let c = null, at = 0, near = .25;
    for (const q of chains) for (let i = 0, n = q.p.length; i < (q.closed ? n : n - 1); i++) {
      const a = q.p[i], b = q.p[(i + 1) % n], l = far(a, b), t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l || 1))), m = mix(a, b, t), off = Math.hypot(m[0] - x, m[1] - z);
      if (off < near) { near = off; c = q; at = i + t; }
    }
    if (!c) continue;
    const wide = Math.hypot(dx, dz), long = Math.max(5, wide * 5), n = c.p.length, leg = Math.floor(at), get = i => c.closed ? c.p[(i % n + n) % n] : c.p[i], runs = [];
    for (const way of [-1, 1]) {
      const run = [];
      let p = [x, z], s = 0, i = way > 0 ? leg + 1 : leg, dir = null;
      for (let k = 0; k < n && s < long; k++, i += way) {
        const q = get(i), l = q ? far(p, q) : 0;
        if (!q) break;
        if (l < 1e-3) continue;
        const d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
        if (dir && dir[0] * d[0] + dir[1] * d[1] < .8) break;
        dir = d;
        for (let u = Math.min(long / 5, l); ; u = Math.min(u + long / 5, l)) { if (s + u >= long) { run.push([mix(p, q, (long - s) / l), long]); break; } run.push([mix(p, q, u / l), s + u, u === l ? i : undefined]); if (u === l) break; }
        s += l; p = q;
      }
      runs.push([run, s]);
    }
    const row = [];
    runs.forEach(([run, s], w) => { const reach = Math.min(long, s); for (const [p, u, i] of w ? run : run.reverse()) { const t = 1 - u / reach, k = t * t * (3 - 2 * t); row.push({ p, q: [p[0] + dx * k, p[1] + dz * k], i }); } if (!w) row.push({ p: [x, z], q: [x + dx, z + dz] }); });
    for (let i = 1; i < row.length; i++) fill.push([row[i - 1].p, row[i - 1].q, row[i].q], [row[i - 1].p, row[i].q, row[i].p]);
    const gone = new Set(row.filter(r => r.i !== undefined).map(r => (r.i % n + n) % n)), next = [];
    c.p.forEach((p, i) => { if (!gone.has(i)) next.push([i > leg ? i + 1 : i, p]); });
    const put = next.findIndex(([i]) => i > leg);
    const kept = next.map(q => q[1]);
    kept.splice(put < 0 ? kept.length : put, 0, ...row.map(r => r.q));
    c.p = kept;
  }
}

function ease(c, fill) {
  const taper = (p, sign) => {
    for (let i = 1; i + 2 < p.length; i++) {
      const a = p[i - 1], b = p[i], e = p[i + 1], f = p[i + 2], la = far(a, b), lb = far(e, f), jog = [e[0] - b[0], e[1] - b[1]];
      if (la < 1 || lb < 1) continue;
      const d = [(b[0] - a[0]) / la, (b[1] - a[1]) / la], o = [d[1] * sign, -d[0] * sign], k = jog[0] * o[0] + jog[1] * o[1], on = jog[0] * d[0] + jog[1] * d[1];
      if (k < .05 || k > 6 || Math.abs(on) > Math.max(.3, k * .8) || d[0] * (f[0] - e[0]) + d[1] * (f[1] - e[1]) < .92 * lb) continue;
      const long = Math.max(5, k * 4), row = [[b, 0]];
      let j = i - 1, s = 0;
      for (; j >= 0 && s < long; j--) {
        const q = p[j], r = p[j + 1], l = far(q, r);
        if (l < 1e-3) continue;
        if ((r[0] - q[0]) * d[0] + (r[1] - q[1]) * d[1] < .8 * l) break;
        const m = Math.ceil(Math.min(l, long - s) / (long / 5));
        for (let u = 1; u <= m; u++) { const t = Math.min(l, long - s) * u / m; row.push([mix(r, q, t / l), s + t]); }
        s += Math.min(l, long - s);
        if (s >= long - 1e-6) { if (far(row.at(-1)[0], q) < .02) j--; break; }
      }
      if (s < Math.min(3, k * 1.2)) continue;
      const wide = row.map(([q, u]) => { const t = 1 - u / s, w = k * t * t * (3 - 2 * t); return [q[0] + o[0] * w, q[1] + o[1] * w]; });
      for (let n = 1; n < row.length; n++) fill.push([row[n - 1][0], wide[n - 1], wide[n]], [row[n - 1][0], wide[n], row[n][0]]);
      if (Math.abs(on) > .02) fill.push([b, wide[0], e]);
      return [...p.slice(0, Math.max(0, j + 1)), ...wide.reverse(), ...p.slice(i + 1)];
    }
    return null;
  };
  for (let n = 0; n < 80; n++) {
    if (c.closed) { const h = c.p.length >> 1; c.p = [...c.p.slice(h), ...c.p.slice(0, h)]; }
    const on = taper(c.p, 1), back = !on && taper([...c.p].reverse(), -1);
    if (on) c.p = on; else if (back) c.p = back.reverse(); else if (!c.closed || c.turned) break;
    c.turned = !on && !back;
  }
}

function soften(c, bend, fill) {
  const n = c.p.length, out = [], room = c.p.map((p, i) => far(p, c.p[(i + 1) % n]) * .48);
  c.p.forEach((q, i) => {
    if (!c.closed && (i === 0 || i === n - 1)) { out.push(q); return; }
    const a = c.p[(i + n - 1) % n], b = c.p[(i + 1) % n], la = far(a, q), lb = far(q, b), d = [(q[0] - a[0]) / la, (q[1] - a[1]) / la], e = [(b[0] - q[0]) / lb, (b[1] - q[1]) / lb];
    const turn = Math.atan2(cross(...d, ...e), d[0] * e[0] + d[1] * e[1]);
    if (turn > -.45) { out.push(q); return; }
    const cut = Math.min(.7 * Math.tan(-turn / 2), 5, room[(i + n - 1) % n], room[i]), m = Math.ceil(-turn / bend);
    if (cut < .06) { out.push(q); return; }
    const u = [q[0] - d[0] * cut, q[1] - d[1] * cut], v = [q[0] + e[0] * cut, q[1] + e[1] * cut], r = cut / Math.tan(-turn / 2), x = [u[0] + d[1] * r, u[1] - d[0] * r], from = Math.atan2(u[1] - x[1], u[0] - x[0]), arc = [];
    for (let j = 0; j <= m; j++) { const t = from + turn * j / m; arc.push([x[0] + Math.cos(t) * r, x[1] + Math.sin(t) * r]); }
    const w = far(q, x), tip = [q[0] + (q[0] - x[0]) / w * .06, q[1] + (q[1] - x[1]) / w * .06];
    for (let j = 1; j <= m; j++) fill.push([tip, arc[j - 1], arc[j]]);
    out.push(...arc);
  });
  c.p = out;
}

export function* outline(road, slack = .006, bend = .4, joins = [], was = null) {
  const runs = yield* openSides(road), starts = new Map(), pairs = [];
  runs.forEach((s, i) => drop(starts, cellOf(...s.a, 2), i));
  runs.forEach((e, i) => cells([e.b], 2, REACH, k => {
    for (const j of starts.get(k) || []) {
      const s = runs[j], gap = far(e.b, s.a);
      if (gap > REACH || j === i) continue;
      const on = gap < .05 ? 1 : ((s.a[0] - e.b[0]) * e.d[0] + (s.a[1] - e.b[1]) * e.d[1]) / gap;
      pairs.push([gap * (1.6 - .6 * on), i, j]);
    }
  }));
  yield;
  pairs.sort((a, b) => a[0] - b[0]);
  yield;
  for (const [, i, j] of pairs) if (runs[i].next === undefined && runs[j].prev === undefined) { runs[i].next = j; runs[j].prev = i; }
  const chains = [], islands = [], fills = [], grid = new Map();
  runs.forEach((e, i) => cells([e.a, e.b], CELL, .2, k => drop(grid, k, i)));
  const echo = (p, own) => {
    if (p.length > 4 || p.some((q, i) => i && far(q, p[0]) > 6)) return false;
    const m = mix(p[0], p[1], .5);
    return (grid.get(cellOf(...m, CELL)) || []).some(i => { const e = runs[i], t = (m[0] - e.a[0]) * e.d[0] + (m[1] - e.a[1]) * e.d[1]; return !own.has(i) && t > 0 && t < far(e.a, e.b) && Math.abs(cross(m[0] - e.a[0], m[1] - e.a[1], ...e.d)) < .12; });
  };
  const follow = first => {
    const own = new Set();
    let i = first, p = runs[first].prev === undefined ? [runs[first].a] : [];
    for (;;) {
      const e = runs[i];
      e.used = true; own.add(i);
      if (e.next === undefined) { p.push(e.b); return { p, closed: false, stray: echo(p, own) }; }
      p.push(...corner(e, runs[e.next]));
      i = e.next;
      if (i === first) return { p, closed: true };
    }
  };
  const take = c => {
    if (c.stray) return;
    if (!c.closed && c.p.length > 2 && far(c.p[0], c.p.at(-1)) < REACH) c.closed = true;
    c.p = tidy(c.p, c.closed, slack);
    if (c.p.length < (c.closed ? 3 : 2)) return;
    if (c.closed) {
      let area = 0, round = 0;
      c.p.forEach((a, i) => { const b = c.p[(i + 1) % c.p.length]; area += cross(...a, ...b) / 2; round += far(a, b); });
      const m = c.p.reduce((s, q) => [s[0] + q[0] / c.p.length, s[1] + q[1] / c.p.length], [0, 0]);
      if (area < 0 && (-2 * area / round < .42 || was && c.p.every(q => far(q, m) < 6.5) && was(...m) === 0)) { islands.push(c.p); return; }
    }
    chains.push(c);
  };
  yield;
  for (const [i, e] of runs.entries()) if (e.prev === undefined) { take(follow(i)); if (i % 40 === 0) yield; }
  for (const [i, e] of runs.entries()) if (!e.used) { take(follow(i)); yield; }
  for (const [i, c] of chains.entries()) { ease(c, fills); if (i % 10 === 0) yield; }
  for (const j of joins) { flare(chains, [j], fills); yield; }
  for (const [i, c] of chains.entries()) { soften(c, bend, fills); if (i % 10 === 0) yield; }
  return { chains, islands, fills };
}

export function leave(chains, gone) {
  return chains.flatMap(c => {
    const n = c.p.length, p = [];
    for (let i = 0; i < n; i++) {
      const a = c.p[i], b = c.p[(i + 1) % n];
      p.push(a);
      if (i === n - 1 && !c.closed) break;
      const m = Math.ceil(far(a, b) / 1.5);
      for (let k = 1; k < m; k++) p.push(mix(a, b, k / m));
    }
    const out = p.map(q => gone(...q)), first = out.indexOf(true);
    if (first < 0) return [c];
    const runs = [], from = c.closed ? first : 0;
    let run = null;
    for (let k = 0; k < p.length; k++) {
      const i = (from + k) % p.length;
      if (out[i]) { run = null; continue; }
      if (!run) runs.push(run = []);
      run.push(p[i]);
    }
    return runs.filter(r => r.length > 1).map(r => ({ p: tidy(r, false, .006), closed: false }));
  });
}

function measure(c) {
  const n = c.p.length, legs = c.closed ? n : n - 1;
  c.at = [0]; c.d = [];
  for (let i = 0; i < legs; i++) {
    const a = c.p[i], b = c.p[(i + 1) % n], l = far(a, b) || 1e-6;
    c.at.push(c.at[i] + l); c.d.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
  }
  c.long = c.at.at(-1); c.ramps = [];
}
function spot(c, s) {
  if (c.closed) s = (s % c.long + c.long) % c.long;
  if (s < 0 || s > c.long) return null;
  let lo = 0, hi = c.d.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (c.at[m] <= s) lo = m; else hi = m - 1; }
  const a = c.p[lo], d = c.d[lo], t = s - c.at[lo];
  return { p: [a[0] + d[0] * t, a[1] + d[1] * t], d };
}

export function* placeRamps(chains, wants, free) {
  const grid = new Map(), ramps = [];
  for (const c of chains) { measure(c); c.d.forEach((_, i) => cells([c.p[i], c.p[(i + 1) % c.p.length]], CELL, .8, k => drop(grid, k, [c, i]))); }
  let turn = 0;
  yield;
  for (const w of wants) {
    if (++turn % 4 === 0) yield;
    let best = null, near = .8;
    for (const [c, i] of grid.get(cellOf(...w.p, CELL)) || []) {
      const a = c.p[i], d = c.d[i], t = Math.max(0, Math.min(c.at[i + 1] - c.at[i], (w.p[0] - a[0]) * d[0] + (w.p[1] - a[1]) * d[1])), off = Math.hypot(a[0] + d[0] * t - w.p[0], a[1] + d[1] * t - w.p[1]);
      if (off < near) { near = off; best = { c, s: c.at[i] + t }; }
    }
    if (!best) continue;
    const { c, s } = best, m = spot(c, s), d = m.d, o = [d[1], -d[0]];
    for (const [half, flare, deep] of w.sizes) {
      const ends = [spot(c, s - half - flare), spot(c, s + half + flare)];
      if (ends.some(e => !e || Math.abs((e.p[0] - m.p[0]) * o[0] + (e.p[1] - m.p[1]) * o[1]) > .05)) continue;
      const gap = q => { const g = Math.abs(q.s - s); return (c.closed ? Math.min(g, c.long - g) : g) - q.half - q.flare - half - flare; };
      if (c.ramps.some(q => gap(q) < .1)) break;
      const at = (u, v) => [m.p[0] + d[0] * u + o[0] * v, m.p[1] + d[1] * u + o[1] * v];
      const back = WIDE + deep, corners = [at(-half - flare, WIDE), at(half + flare, WIDE), at(half, back + .1), at(-half, back + .1), at(0, back + .1), at(0, back * .6)];
      if (!free(corners)) continue;
      const r = { s, half, flare, deep, at, p: m.p, d, o, pad: w.pad };
      c.ramps.push(r); ramps.push(r);
      break;
    }
  }
  return ramps;
}
const sink = (r, u, v) => LOW + (PROUD - LOW) * (Math.max(0, (Math.abs(u) - r.half) / r.flare) + Math.max(0, (v - WIDE) / r.deep));

const STONE = [.5, .5, .5], SLAB = [.51, .49, .45], PAD = [.87, .61, .11];
const turns = (c, i) => { const d = c.d[i], e = c.d[i + 1]; return !e || d[0] * e[0] + d[1] * e[1] <= .8; };
export function pack(T, geo, keep) {
  for (const k of Object.keys(geo.attributes)) if (!keep.includes(k)) geo.deleteAttribute(k);
  for (const [k, Kind, top] of [['normal', Int8Array, 127], ['color', Uint8Array, 255]]) {
    const a = geo.attributes[k];
    if (!a) continue;
    const to = new Kind(a.count * 4).fill(top);
    for (let i = 0; i < a.count; i++) for (let j = 0; j < 3; j++) to[i * 4 + j] = Math.round(a.array[i * 3 + j] * top);
    geo.setAttribute(k, new T.BufferAttribute(to, 4, true));
  }
  return geo;
}
export function* drawKerbs(chains, { kerb, cut, gutter, mobile, step }) {
  for (const c of chains) {
    yield;
    const n = c.p.length, legs = c.d.length;
    let last = null;
    const high = s => { let y = PROUD; for (const r of c.ramps) { let u = Math.abs(s - r.s); if (c.closed) u = Math.min(u, c.long - u); if (u < r.half + r.flare) y = Math.min(y, sink(r, u, 0)); } return y; };
    const breaks = c.ramps.flatMap(r => [-r.half - r.flare, -r.half, r.half, r.half + r.flare].map(u => c.closed ? ((r.s + u) % c.long + c.long) % c.long : r.s + u));
    for (let i = 0; i < legs; i++) {
      const a = c.at[i], b = c.at[i + 1], d = c.d[i], o = [d[1], -d[0]], stops = breaks.filter(s => s > a + .02 && s < b - .02);
      if (step) for (let k = 1, m = Math.ceil((b - a) / step); k < m; k++) stops.push(a + (b - a) * k / m);
      stops.sort((p, q) => p - q);
      const joint = j => {
        const e = c.closed ? c.d[(j + legs) % legs] : c.d[j];
        if (!e) return { m: o, n: o };
        const q = [e[1], -e[0]], x = o[0] + q[0], z = o[1] + q[1], l = Math.hypot(x, z), cos = o[0] * q[0] + o[1] * q[1];
        if (l < .3) return { m: o, n: o };
        const k = 1 / Math.max(l / 2, .45);
        return { m: [x / l * k, z / l * k], n: cos > .8 ? [x / l, z / l] : o };
      };
      const row = (s, p, j) => {
        const y = high(s), v = [], { m, n: f } = j, u = s, lip = mobile ? 0 : Math.min(ROUND, y * .6);
        v.push(kerb.v(p[0], -.02, p[1], -f[0], 0, -f[1], u, 0, STONE), kerb.v(p[0], y - lip, p[1], -f[0], 0, -f[1], u, .15 - lip, STONE));
        v.push(kerb.v(p[0] + m[0] * lip, y, p[1] + m[1] * lip, 0, 1, 0, u, .15 + lip, STONE), kerb.v(p[0] + m[0] * WIDE, y, p[1] + m[1] * WIDE, 0, 1, 0, u, .15 + WIDE, STONE));
        const w = [cut.v(p[0] - m[0] * .04, PROUD, p[1] - m[1] * .04, 0, 1, 0, 0, 0), cut.v(p[0] + m[0] * (WIDE - .01), PROUD, p[1] + m[1] * (WIDE - .01), 0, 1, 0, 0, 0)];
        const g = [gutter.v(p[0], .003, p[1], 0, 1, 0, 0, 0, [.46, .46, .46]), gutter.v(p[0] - m[0] * GUTTER, .003, p[1] - m[1] * GUTTER, 0, 1, 0, 0, 0, [1, 1, 1])];
        return { v, w, g };
      };
      const p = c.p[i], q = c.p[(i + 1) % n], line = [last || row(a, p, joint(i - 1)), ...stops.map(s => row(s, mix(p, q, (s - a) / (b - a)), { m: o, n: o })), row(b - 1e-4, q, joint(i + 1))];
      last = turns(c, i) ? null : line.at(-1);
      for (let k = 1; k < line.length; k++) {
        const f = line[k - 1], t = line[k];
        kerb.quad(f.v[0], t.v[0], t.v[1], f.v[1], -o[0], 0, -o[1]);
        if (!mobile) kerb.quad(f.v[1], t.v[1], t.v[2], f.v[2], -o[0], 1, -o[1]);
        kerb.quad(f.v[2], t.v[2], t.v[3], f.v[3], 0, 1, 0);
        cut.quad(f.w[0], t.w[0], t.w[1], f.w[1], 0, 1, 0);
        gutter.quad(f.g[0], t.g[0], t.g[1], f.g[1], 0, 1, 0);
      }
    }
    for (const r of c.ramps) {
      const e = r.half + r.flare, b = WIDE + r.deep, tuck = WIDE - .07, rise = (PROUD - LOW) / r.deep, up = 1 / Math.hypot(1, rise);
      const put = (u, v, y = sink(r, u, v), col = SLAB, tag = 1) => { const p = r.at(u, v); return kerb.v(p[0], y, p[1], -r.o[0] * rise * up, up, -r.o[1] * rise * up, .5 + u * .3, tag + v, col); };
      const k = [[-e, .012], [-r.half, .008], [r.half, .008], [e, .012]].map(([u, y]) => put(u, tuck, sink(r, u, WIDE) - y)).concat([put(r.half, b), put(-r.half, b)]);
      kerb.quad(k[1], k[2], k[4], k[5], 0, 1, 0); kerb.tri(k[0], k[1], k[5], 0, 1, 0); kerb.tri(k[2], k[3], k[4], 0, 1, 0);
      const h = [[-e, tuck], [e, tuck], [r.half - .01, b - .01], [.01 - r.half, b - .01]].map(([u, v]) => { const p = r.at(u, v); return cut.v(p[0], v > tuck ? sink(r, u, v) : sink(r, u, WIDE) - .012, p[1], 0, 1, 0, 0, 0); });
      cut.quad(h[0], h[1], h[2], h[3], 0, 1, 0);
      if (!r.pad) continue;
      const w = r.half - .06, f = WIDE + .1, g = f + .61;
      const t = [[-w, f], [w, f], [w, g], [-w, g]].map(([u, v]) => { const p = r.at(u, v); return kerb.v(p[0], sink(r, 0, v) + .006, p[1], -r.o[0] * rise * up, up, -r.o[1] * rise * up, u, 20 + v, PAD); });
      kerb.quad(t[0], t[1], t[2], t[3], 0, 1, 0);
    }
  }
}

export function levels(strips, tris, ramps) {
  const S = 20, grid = new Map(), slopes = new Map();
  for (const s of strips) cells([s.a, s.b], S, s.h, k => drop(grid, k, s));
  for (const t of tris) cells(t, S, 0, k => drop(grid, k, t));
  for (const r of ramps) { const e = r.half + r.flare; cells([r.at(-e, 0), r.at(e, 0), r.at(-e, WIDE + r.deep), r.at(e, WIDE + r.deep)], S, 0, k => drop(slopes, k, r)); }
  return (x, z, below) => {
    const k = cellOf(x, z, S), near = slopes.get(k), list = grid.get(k);
    if (near) for (let i = 0; i < near.length; i++) {
      const r = near[i], dx = x - r.p[0], dz = z - r.p[1], v = dx * r.o[0] + dz * r.o[1];
      if (v < 0 || v > WIDE + r.deep) continue;
      const y = sink(r, dx * r.d[0] + dz * r.d[1], v);
      if (y < PROUD) return y;
    }
    if (list) for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (s.a) {
        if (below && s.up) continue;
        const ux = s.b[0] - s.a[0], uz = s.b[1] - s.a[1], dx = x - s.a[0], dz = z - s.a[1];
        let t = (dx * ux + dz * uz) / (ux * ux + uz * uz || 1);
        if (t < 0) { if (s.stopA) continue; t = 0; } else if (t > 1) { if (s.stopB) continue; t = 1; }
        if ((dx - ux * t) ** 2 + (dz - uz * t) ** 2 <= s.h * s.h) return 0;
      } else {
        const [a, b, c] = s;
        if (cross(b[0] - a[0], b[1] - a[1], x - a[0], z - a[1]) >= 0 && cross(c[0] - b[0], c[1] - b[1], x - b[0], z - b[1]) >= 0 && cross(a[0] - c[0], a[1] - c[1], x - c[0], z - c[1]) >= 0) return 0;
      }
    }
    return PROUD;
  };
}
