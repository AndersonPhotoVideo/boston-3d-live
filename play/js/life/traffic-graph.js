// The lanes cars drive on, read off the street network (world.pieces, world.junctions). Plain data, no three.js. A link is one lane of one street between two junctions, or one path through a
// junction; every link is sampled at even spacing, so a place on it is an array index away.
// Link { id, n, ds, L, x, z, y (Float32Array), v (speed limit at each sample), turn (-1 left, 0, 1 right), out: [links], cars: [] }
//   street lane: { edge, lane (0 = kerb side), side: [link to the right, link to the left], exit (leaves the map here) }
//   junction path: { node, from, to, gate }
// Edge { pc, name, limit, weight, stop (metres before the end where noses halt), lamp(clock) or null, links }
import { laneStep } from '../narrow-rows.js';

const NO_CARS = /Turnpike|Foot Bridge/;
const NO_PARK = new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link']);
const NO_PARK_NAME = /Storrow|Turnpike|Charlesgate|Mugar|Leverett|Fiedler/;
const BUSY = /^(Boylston Street|Beacon Street|Commonwealth Avenue|Massachusetts Avenue|Tremont Street|Charles Street|Arlington Street|Stuart Street|Cambridge Street|Huntington Avenue|Washington Street|Charles Street South)$/;
const STEP = 1.5, KERB = .4, BAY = 2.15;   // BAY: kerb to the inner line of the parking lane
const STORE = 7;   // metres of street a car needs to wait between two junctions

const key = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

function measure(line) { const L = [0]; for (let i = 1; i < line.length; i++) L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return L; }
function cut(line, a, b) {
  const L = measure(line), at = s => {
    let i = 1; while (i < L.length - 1 && L[i] < s) i++;
    const t = Math.min(1, Math.max(0, (s - L[i - 1]) / (L[i] - L[i - 1] || 1)));
    return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t];
  };
  return [at(a), ...line.filter((p, i) => L[i] > a + .05 && L[i] < b - .05), at(b)];
}
function settle(line, centre) {
  if (!line.some((p, i) => centre(...p) || i && centre((p[0] + line[i - 1][0]) / 2, (p[1] + line[i - 1][1]) / 2))) return line;
  const { x, z, n } = even(line, 0), d = Array.from(x, (e, i) => { const c = centre(e, z[i]); return c ? [c[0] - e, c[1] - z[i]] : [0, 0]; });
  for (let r = 0; r < 12; r++) for (let i = 1; i < n - 1; i++) for (const k of [0, 1]) d[i][k] = (d[i - 1][k] + 2 * d[i][k] + d[i + 1][k]) / 4;
  return Array.from(x, (e, i) => [e + d[i][0], z[i] + d[i][1]]);
}
function level(line, a, b, lift) {
  let best = [a, a], from = a, was = null;
  for (let s = a; s <= b; s += STEP) {
    const y = lift(...cut(line, s, s + .01)[0]);
    if (was !== null && Math.abs(y - was) > .9) { if (s - 3 - from > best[1] - best[0]) best = [from, s - 3]; from = s + 1.5; }
    was = y;
  }
  return b - from > best[1] - best[0] ? [from, b] : best;
}
// The line moved `o` metres to the right of its direction.
function shift(line, o) {
  const n = line.length;
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[i], c = line[Math.min(n - 1, i + 1)];
    let ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1];
    const ul = Math.hypot(ux, uz), vl = Math.hypot(vx, vz);
    if (ul < 1e-6) { ux = vx / vl; uz = vz / vl; } else { ux /= ul; uz /= ul; }
    if (vl < 1e-6) { vx = ux; vz = uz; } else { vx /= vl; vz /= vl; }
    let mx = -uz - vz, mz = ux + vx; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = o / Math.max(.6, -uz * mx + ux * mz);
    return [p[0] + mx * k, p[1] + mz * k];
  });
}
function even(line, rounds) {   // even spacing, corners eased
  const L = measure(line), total = L.at(-1), n = Math.max(2, Math.round(total / STEP) + 1);
  const x = new Float32Array(n), z = new Float32Array(n);
  for (let i = 0, k = 1; i < n; i++) {
    const s = total * i / (n - 1);
    while (k < L.length - 1 && L[k] < s) k++;
    const t = Math.min(1, Math.max(0, (s - L[k - 1]) / (L[k] - L[k - 1] || 1)));
    x[i] = line[k - 1][0] + (line[k][0] - line[k - 1][0]) * t; z[i] = line[k - 1][1] + (line[k][1] - line[k - 1][1]) * t;
  }
  for (let r = 0; r < rounds; r++) {
    let px = x[0], pz = z[0];
    for (let i = 1; i < n - 1; i++) {
      const cx = x[i], cz = z[i];
      x[i] = (px + 2 * cx + x[i + 1]) / 4; z[i] = (pz + 2 * cz + z[i + 1]) / 4; px = cx; pz = cz;
    }
  }
  return { x, z, n };
}

// Lane middles across a street, metres right of its centreline, kerb lane first; the same rule the markings and the
// parking lanes are drawn by (world.js, streetscape.js), so no lane runs along the bays or along a painted line.
function lanesOf(pc) {
  if (pc.lanes) {
    const step = laneStep(pc), sides = pc.service || NO_PARK.has(pc.type) || NO_PARK_NAME.test(pc.name) ? 0 : Math.max(0, Math.min(2, Math.floor((pc.w - pc.lanes * step) / 2.2))), edge = pc.lanes * step / 2;
    return { on: Array.from({ length: pc.lanes }, (_, k) => edge - (k + .5) * step), back: [], right: edge, left: edge, sides };
  }
  const half = pc.w / 2, room = pc.w - (pc.oneway ? 3.4 : 6.4);
  const sides = pc.service || pc.bridge || !pc.name || NO_PARK.has(pc.type) || NO_PARK_NAME.test(pc.name) ? 0 : Math.max(0, Math.min(2, Math.floor(room / 2.2)));
  const right = half - (sides > 0 ? BAY : KERB), left = half - (sides > 1 ? BAY : KERB);
  if (!pc.oneway) {
    const one = H => H - pc.w / 4 > 2.8 && pc.w >= 14 ? [(pc.w / 4 + Math.min(H, pc.w / 4 + 3.6)) / 2, pc.w / 8 + .1] : [(.2 + Math.min(H, 3.9)) / 2];
    return { on: one(right), back: one(left), right, left, sides };
  }
  if (pc.w < 10) return { on: [(right - left) / 2], back: [], right, left, sides };
  const R = right > 6.8 ? [5.2, 1.75] : [Math.min(right, 3.6) / 2], Lf = left > 6.8 ? [-1.75, -5.2] : [-Math.min(left, 3.6) / 2];
  return { on: [...R, ...Lf], back: [], right, left, sides };
}
function limitOf(pc) {
  if (/Storrow/.test(pc.name)) return 17;
  if (/motorway|trunk/.test(pc.type)) return 13;
  return BUSY.test(pc.name) ? 11.5 : pc.type === 'primary' || pc.type === 'secondary' ? 10.5 : pc.w < 6 ? 7 : 8.6;
}

// opts: { signals, edge(x, z) -> metres to the edge of the map, solid(x, z, r) -> true where a car would touch something }
export function* laneGraph(world, height, opts) {
  const links = [], edges = [], nodes = new Map(), note = { blocked: 0, pruned: 0, unlit: 0 };
  const trims = new Map();
  for (const j of world.junctions) for (const e of j.list) { let t = trims.get(e.pc); if (!t) trims.set(e.pc, t = [0, 0, false, false]); t[e.atStart ? 0 : 1] = e.t; t[e.atStart ? 2 : 3] = !!e.cross; }
  const lampOf = new Map();
  for (const s of opts.signals || []) { const k = key(s.J); if (!lampOf.has(s.piece)) lampOf.set(s.piece, {}); lampOf.get(s.piece)[k] = s.lamp; }
  const streets = world.pieces.filter(p => !p.service && p.w >= 4.5 && p.line.length > 1 && !NO_CARS.test(p.name) && measure(p.line).at(-1) > .6);
  streets.push(...world.overpass?.inside?.(streets) || []);
  const nodeAt = k => { let n = nodes.get(k); if (!n) nodes.set(k, n = { k, ins: [], outs: [], links: [], arms: 0, x: +k.split(',')[0], z: +k.split(',')[1] }); return n; };
  for (const pc of streets) { nodeAt(key(pc.line[0])).arms++; nodeAt(key(pc.line.at(-1))).arms++; }
  const add = l => { l.id = links.length; l.out = []; l.cars = []; l.inbound = 0; links.push(l); return l; };

  for (const pc of streets) {
    yield;
    const ka = key(pc.line[0]), kb = key(pc.line.at(-1)), t = trims.get(pc) || [0, 0, false, false], L = measure(pc.line).at(-1);
    // Two pieces that simply meet end to end: leave a few metres between them for the path that joins them smoothly.
    const gap = Math.min(6, L * .3);
    let t0 = Math.max(t[0], nodes.get(ka).arms === 2 ? gap : 0), t1 = Math.max(t[1], nodes.get(kb).arms === 2 ? gap : 0);
    if (t0 + t1 > L - .6) { const k = (L - .6) / (t0 + t1); t0 *= k; t1 *= k; }
    const lanes = opts.painted?.(pc.line) || lanesOf(pc), lift = pc.inside || (pc.ri !== undefined ? world.overpass?.lift(pc.ri) : null);
    let na = nodes.get(ka), nb = nodes.get(kb), crossA = t[2], crossB = t[3];
    if (lift) {
      const [d0, d1] = level(pc.line, t0, L - t1, lift);
      if (d0 > t0 || d1 < L - t1) {
        if (d1 - d0 < STORE) continue;
        if (d0 > t0) { t0 = d0; crossA = false; na = nodeAt(ka + ',' + pc.ri); na.arms = 1; }
        if (d1 < L - t1) { t1 = L - d1; crossB = false; nb = nodeAt(kb + ',' + pc.ri); nb.arms = 1; }
      }
    }
    const line = lift && !pc.inside && world.overpass.centre ? settle(cut(pc.line, t0, L - t1), (x, z) => world.overpass.centre(pc.ri, x, z)) : cut(pc.line, t0, L - t1);
    for (const dir of pc.oneway ? [1] : [1, -1]) {
      const way = dir > 0 ? line : [...line].reverse(), offs = dir > 0 ? lanes.on : lanes.back;
      const a = dir > 0 ? na : nb, b = dir > 0 ? nb : na, long = L - t0 - t1;
      const crossing = dir > 0 ? crossB : crossA;
      const e = { pc, dir, name: pc.name, limit: limitOf(pc), a, b, long, w: pc.w, cross: crossing, crossIn: dir > 0 ? crossA : crossB,
        busy: BUSY.test(pc.name), lamp: lampOf.get(pc)?.[b.k] || null, right: dir > 0 ? lanes.right : lanes.left, left: dir > 0 ? lanes.left : lanes.right,
        parkR: lanes.sides > (dir > 0 ? 0 : 1), parkL: lanes.sides > (dir > 0 ? 1 : 0), links: [] };   // park: there is a parking lane on that side
      // Behind the painted bar where there is room for it; on a very short block as far up as a car fits.
      e.stop = Math.min(crossing ? 5.1 : 1.2, Math.max(.5, long - STORE));
      e.weight = /Storrow/.test(pc.name) ? .8 : /Memorial/.test(pc.name) ? .4 : e.busy ? 1 : pc.type === 'primary' || pc.type === 'secondary' ? .6 : .22;
      offs.forEach((o, lane) => {
        const l = add({ ...even(shift(way, o), 3), edge: e, node: null, lane, off: o, turn: 0, exit: false });
        e.links.push(l); l.lift = lift;
      });
      e.links.forEach((l, i) => { l.side = [e.links[i - 1] || null, e.links[i + 1] || null]; });
      edges.push(e); a.outs.push(e); b.ins.push(e);
    }
  }
  // Height of the bridge deck under sample i, read on the street's centreline (overpasses.js knows it there).
  const deck = (l, i) => {
    const a = Math.max(0, i - 1), b = Math.min(l.n - 1, i + 1), dx = l.x[b] - l.x[a], dz = l.z[b] - l.z[a], d = Math.hypot(dx, dz) || 1;
    return l.lift(l.x[i] + dz / d * l.off, l.z[i] - dx / d * l.off);
  };
  const bed = ({ x, z, n }, y0, y1) => {
    const road = world.overpass?.road; if (!road) return null;
    let any = false, on = false, was = y0; const y = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const flat = y0 + (y1 - y0) * i / (n - 1), h = road(x[i], z[i], was);
      y[i] = h ?? flat;
      if ((h !== null || on) && Math.abs(y[i] - was) > (on === (h !== null) ? .4 : .22)) return false;
      on = h !== null; any ||= on; was = y[i];
    }
    return any ? y : null;
  };
  const finishLink = (l, y0, y1) => {
    const { x, z, n } = l;
    let L = 0; for (let i = 1; i < n; i++) L += Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1]);
    l.L = L; l.ds = L / (n - 1) || 1e-3;
    l.y = new Float32Array(n); l.v = new Float32Array(n);
    const top = l.edge ? l.edge.limit : Math.max(l.from.edge.limit, l.to.edge.limit);
    for (let i = 0; i < n; i++) {
      l.y[i] = height(x[i], z[i]) + (l.lift ? deck(l, i) : l.lie ? l.lie[i] : y0 !== undefined ? y0 + (y1 - y0) * i / (n - 1) : 0);
      // Speed the bend allows: about 0.25 g, measured over a few metres either side.
      const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2); let turn = 0;
      for (let k = a + 1; k < b; k++) turn += Math.abs(wrap(Math.atan2(x[k + 1] - x[k], z[k] - z[k + 1]) - Math.atan2(x[k] - x[k - 1], z[k - 1] - z[k])));
      const bend = turn / Math.max(1, (b - a) * l.ds);
      l.v[i] = Math.min(top, Math.max(2.6, Math.sqrt(2.5 / Math.max(bend, 1e-4))));
    }
    if (l.lift) for (let r = 0; r < 4; r++) for (let i = 1; i < n - 1; i++) l.y[i] = (l.y[i - 1] + 2 * l.y[i] + l.y[i + 1]) / 4;
  };
  for (const l of links) { finishLink(l); if (l.id % 40 === 0) yield; }

  // The two halves of a wide avenue can be drawn over each other for a stretch: give up the inner lanes there.
  {
    const C = 6, grid = new Map(), shared = new Map();
    for (const l of links) {
      for (let i = 0; i < l.n; i++) {
        const gx = Math.floor(l.x[i] / C), gz = Math.floor(l.z[i] / C), met = new Set();
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (const [o, k] of grid.get((gx + dx) * 65536 + gz + dz) || [])
          if (o !== l && o.edge !== l.edge && !met.has(o) && Math.hypot(o.x[k] - l.x[i], o.z[k] - l.z[i]) < 2.2 && Math.abs(o.y[k] - l.y[i]) < 2.5) met.add(o);
        for (const o of met) { const k = o.id < l.id ? o.id * 65536 + l.id : l.id * 65536 + o.id; let s = shared.get(k); if (!s) shared.set(k, s = [o, l, 0]); s[2] += l.ds; }
      }
      for (let i = 0; i < l.n; i++) { const k = Math.floor(l.x[i] / C) * 65536 + Math.floor(l.z[i] / C); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push([l, i]); }
      if (l.id % 8 === 0) yield;
    }
    const gone = new Set();
    for (const [a, b, m] of [...shared.values()].filter(s => s[2] > 16).sort((p, q) => q[2] - p[2])) {
      if (gone.has(a) || gone.has(b)) continue;
      const spare = l => l.edge.links.filter(q => !gone.has(q)).length;
      const l = spare(a) > spare(b) ? a : spare(b) > 1 ? b : a.edge.weight * a.edge.long < b.edge.weight * b.edge.long ? a : b;
      gone.add(l);
    }
    note.doubled = gone.size;
    for (const e of edges) { e.links = e.links.filter(l => !gone.has(l)); e.links.forEach((l, i) => { l.lane = i; l.side = [e.links[i - 1] || null, e.links[i + 1] || null]; }); }
    for (const n of nodes.values()) { n.ins = n.ins.filter(e => e.links.length); n.outs = n.outs.filter(e => e.links.length); }
    for (let i = links.length; i--;) if (gone.has(links[i])) links.splice(i, 1);
    links.forEach((l, i) => { l.id = i; });
  }

  // ---------- paths through the junctions ----------
  for (const node of nodes.values()) {
    yield;
    for (const ein of node.ins) {
      const li = ein.links, h0 = heading(li[0], 1), options = [];
      for (const out of node.outs) {
        if (out.pc === ein.pc) continue;
        const a = wrap(heading(out.links[0], 0) - h0);
        if (Math.abs(a) < 2.5) options.push({ out, a, kind: Math.abs(a) < .62 ? 0 : Math.sign(a) });
      }
      if (!options.length) continue;
      const want = [];
      const ahead = options.filter(o => !o.kind).sort((p, q) => Math.abs(p.a) - Math.abs(q.a));
      for (const o of options) {
        const n = li.length, m = o.out.links.length;
        if (!o.kind) { for (let i = 0; i < n; i++) want.push([i, o, facing(li[i], o.out.links)]); }
        else if (o.kind > 0) want.push([0, o, 0]); else want.push([n - 1, o, m - 1]);
      }
      for (let i = 0; i < li.length; i++) if (!want.some(w => w[0] === i)) {   // a middle lane at a T: follow whichever street is nearer
        const o = [...options].sort((p, q) => Math.abs(p.a) - Math.abs(q.a))[0]; want.push([i, o, o.kind ? Math.min(i, o.out.links.length - 1) : facing(li[i], o.out.links)]);
      }
      for (const [i, o, k] of want) {
        const from = li[i], to = o.out.links[k];
        const l = { ...curve(from, to), edge: null, node, from, to, turn: node.arms > 2 ? o.kind : 0, ahead: o === ahead[0] };
        const y0 = from.y.at(-1) - height(from.x.at(-1), from.z.at(-1)), y1 = to.y[0] - height(to.x[0], to.z[0]);
        if (l.n < 2 || Math.abs(y1 - y0) > Math.max(1, l.n * STEP * .25)) continue;
        l.lie = bed(l, y0, y1); if (l.lie === false) continue;
        add(l); finishLink(l, y0, y1);
        from.out.push(l); l.out.push(to); node.links.push(l);
      }
    }
  }

  // ---------- what cannot be driven: something solid in the way, or it leads nowhere ----------
  const dead = new Set();
  let probes = 0;
  for (const l of links) {
    if (l.edge && !l.lift && world.overpass?.road) for (let i = 0; i < l.n && !dead.has(l); i++) { const h = world.overpass.road(l.x[i], l.z[i], l.y[i] - height(l.x[i], l.z[i])); if (h !== null && h > .35 && h < 1.6) { dead.add(l); note.under = (note.under || 0) + 1; } }
    if (opts.solid) for (let i = 0; i < l.n && !dead.has(l); i += 2) {
      const up = l.y[i] - height(l.x[i], l.z[i]);
      if (up < 1 && up > -1.6 && opts.solid(l.x[i], l.z[i], l.edge ? 1.05 : 1.2)) { dead.add(l); note.blocked++; (note.where ||= []).push([l.edge ? l.edge.name : 'turn', l.x[i] | 0, l.z[i] | 0]); }
      if (!l.slim && (l.edge ? l.edge.w >= 10 : l.from.edge.w >= 10 && l.to.edge.w >= 10) && opts.solid(l.x[i], l.z[i], 1.7)) l.slim = true;   // too close to something for a bus
      if (++probes % 60 === 0) yield;
    }
    if (opts.solid && l.node && !dead.has(l)) {   // the tail cuts the corner: pull a back axle along the path and on into the next street
      let rx = l.from.x.at(-1) - Math.sin(heading(l.from, 1)) * 2.9, rz = l.from.z.at(-1) + Math.cos(heading(l.from, 1)) * 2.9;
      const pull = (x, z) => {
        const d = Math.hypot(x - rx, z - rz) || 1, ux = (x - rx) / d, uz = (z - rz) / d; rx = x - ux * 2.9; rz = z - uz * 2.9;
        return Math.abs(l.y[0] - height(l.x[0], l.z[0])) < 1 && opts.solid(rx - ux * .5, rz - uz * .5, 1);
      };
      let hit = false; for (let i = 1; i < l.n && !hit; i++) hit = pull(l.x[i], l.z[i]);
      for (let i = 1; i < Math.min(l.to.n, 6) && !hit; i++) hit = pull(l.to.x[i], l.to.z[i]);
      if (hit) { dead.add(l); note.blocked++; (note.where ||= []).push(['tail', l.x[0] | 0, l.z[0] | 0]); }
      probes += l.n; if (probes % 60 < l.n) yield;
    }
    if (l.edge && (l.edge.pc.exit || l.edge.b.arms === 1 && opts.edge(l.x[l.n - 1], l.z[l.n - 1]) < 75)) l.exit = true;
  }
  // Signals so close together that no car fits between them have to be passed in one go. Where no way on from a path is ever
  // green for long enough, nobody can use it.
  const along = (l, lamps, d, len = 5.4) => {
    const to = l.to, on = d + l.L + to.L;
    if (to.exit || !to.out.length || lamps.length > 8 || to.L - to.edge.stop >= len) {
      let ok = 0; for (let t = 0; t < 46; t += .5) { let go = true; for (let i = 0; i < lamps.length && go; i += 2) go = lamps[i](t + lamps[i + 1] / 5 + (i ? 1.5 : 0)) === 2; if (go) ok += .5; }
      return ok;
    }
    let best = 0;
    for (const o of to.out) if (!dead.has(o)) { best = Math.max(best, along(o, to.edge.lamp ? [...lamps, to.edge.lamp, on] : lamps, on, len)); if (best > 4) break; }
    return best;
  };
  for (const l of links) if (l.node && l.from.edge.lamp && !dead.has(l)) { const open = along(l, [l.from.edge.lamp, 0], 0); if (open < 7) (note.brief ||= []).push([open, l.from.edge.name, l.to.edge.name, l.x[0] | 0, l.z[0] | 0]); if (open < 3) { dead.add(l); note.unlit++; } else l.long = along(l, [l.from.edge.lamp, 0], 0, 12.6) >= 4; if (l.id % 60 === 0) yield; }   // long: a bus gets through too
  let live, gates;
  for (let pass = 0; pass < 3; pass++) {
  for (let again = true; again;) {
    again = false; yield;
    for (const l of links) if (!dead.has(l)) {
      if (l.out.some(o => dead.has(o))) l.out = l.out.filter(o => !dead.has(o));
      if (!l.out.length && !l.exit || l.node && dead.has(l.from)) { dead.add(l); note.pruned++; again = true; }
    }
  }
  live = links.filter(l => !dead.has(l));
  live.forEach((l, i) => { l.id = i; l.entry = false; });
  for (const e of edges) e.links = e.links.filter(l => !dead.has(l));
  for (const l of live) if (l.side) l.side = l.side.map(s => s && !dead.has(s) ? s : null);
  for (const n of nodes.values()) n.links = n.links.filter(l => !dead.has(l));

  // ---------- gates: stretches only one stream of cars may be on at a time ----------
  // Every path through a junction has one; so has any stretch of street the map lays over another street with no junction.
  // Gate { link, at (where noses wait: on the lane before a junction path, or on `link` itself), end, tail (the lane `end` is
  // measured on), clash: [gates], cars (that hold it), lane (the lane it is met from), rank }
  const C = 6, grid = new Map(), pairs = [];
  for (const l of live) {
    for (let i = 0; i < l.n; i++) {
      const gx = Math.floor(l.x[i] / C), gz = Math.floor(l.z[i] / C);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const cell = grid.get((gx + dx) * 65536 + gz + dz); if (cell) for (let q = 0; q < cell.length; q += 2) {
        const o = cell[q], k = cell[q + 1];
        if (Math.hypot(o.x[k] - l.x[i], o.z[k] - l.z[i]) > 2.35 || Math.abs(o.y[k] - l.y[i]) > 2.5) continue;
        if (o === l || o.edge && o.edge === l.edge || o.out.includes(l) || l.out.includes(o) || o.node && l.node && o.from === l.from) continue;
        pairs.push(l, i, o, k);
      } }
    }
    for (let i = 0; i < l.n; i++) { const k = Math.floor(l.x[i] / C) * 65536 + Math.floor(l.z[i] / C); let c = grid.get(k); if (!c) grid.set(k, c = []); c.push(l, i); }
    if (l.id % 8 === 0) yield;
  }
  gates = []; const gate = g => { g.id = gates.length; g.clash = []; g.cars = []; g.waitCar = null; g.waitSince = 0; g.waitSeen = -1; gates.push(g); return g; };
  for (const l of live) if (l.edge) { l.halt = Math.max(0, l.L - l.edge.stop); l.gates = []; l.cover = new Map(); }
  for (const l of live) if (l.node) {
    const from = l.from;
    l.gate = gate({ link: l, lane: from, at: 0, end: 0, tail: l.to, lit: !!from.edge.lamp, rank: 0 });
    l.cover = new Map();
    for (let i = 0; i < l.n; i++) l.cover.set(i, [l.gate]);
  }
  const marks = new Map();
  for (let q = 0; q < pairs.length; q += 4) for (const [l, i] of [[pairs[q], pairs[q + 1]], [pairs[q + 2], pairs[q + 3]]]) if (l.edge) { let m = marks.get(l); if (!m) marks.set(l, m = new Set()); m.add(i); }
  for (const [l, set] of marks) {
    const runs = [];
    for (const i of [...set].sort((a, b) => a - b)) { const r = runs.at(-1); if (r && (i - r[1]) * l.ds < 9) r[1] = i; else runs.push([i, i]); }
    for (const [i0, i1] of runs) {
      const s0 = i0 * l.ds, s1 = i1 * l.ds, gs = [];
      note.longest = Math.max(note.longest || 0, s1 - s0);
      const ins = live.length && l.edge.a.links.filter(c => c.to === l);
      if (s0 < 9 && ins.length) for (const c of ins) { c.gate.end = Math.max(c.gate.end, s1 + 1); gs.push(c.gate); }
      else if (s1 > l.halt - 2 && l.out.length) { l.halt = Math.max(0, Math.min(l.halt, s0 - 1.5)); for (const c of l.out) gs.push(c.gate); }
      else { const g = gate({ link: l, lane: l, at: Math.max(0, s0 - 2), end: s1 + 1, tail: l, lit: false, rank: 0 }); l.gates.push(g); gs.push(g); }
      for (let i = i0; i <= i1; i++) l.cover.set(i, gs);
    }
    l.gates.sort((a, b) => a.at - b.at);
  }
  yield;
  for (let q = 0; q < pairs.length; q += 4) {
    const A = pairs[q].cover.get(pairs[q + 1]) || [], B = pairs[q + 2].cover.get(pairs[q + 3]) || [];
    for (const a of A) for (const b of B) if (a !== b && a.lane !== b.lane && !a.clash.includes(b)) { a.clash.push(b); b.clash.push(a); }
    if (q % 4000 === 0) yield;
  }
  for (const l of live) l.cover = null;
  // A path that slips, with no signal of its own, across several signalled lanes and at once to the next red light never finds its
  // gap: give it up and read the rest again.
  const slips = gates.filter(g => !g.lit && g.link.node && g.tail.edge.lamp && g.tail.halt - g.end < 5.4 && g.clash.filter(c => c.lit).length > 3);
  if (!slips.length) break;
  for (const g of slips) { dead.add(g.link); note.unlit++; }
  }
  // Who gives way where there is no signal: the smaller street, and whoever turns.
  for (const g of gates) {
    const e = g.lane.edge, size = e.weight * 100 + e.w;
    let most = 0; for (const c of g.clash) most = Math.max(most, c.lane.edge.weight * 100 + c.lane.edge.w);
    g.minor = !g.lit && g.clash.length > 0 && size < most + 4;
    g.free = !g.clash.length && !g.lit;
  }
  note.gates = gates.length; note.mid = gates.filter(g => g.link.edge).length;
  return { links: live, gates, edges: edges.filter(e => e.links.length), nodes: [...nodes.values()].filter(n => n.links.length), note };
}
export function heading(l, end) {
  const i = end ? l.n - 1 : 0, j = end ? Math.max(0, l.n - 3) : Math.min(l.n - 1, 2);
  return end ? Math.atan2(l.x[i] - l.x[j], l.z[j] - l.z[i]) : Math.atan2(l.x[j] - l.x[i], l.z[i] - l.z[j]);
}
// Which of these lanes starts most nearly straight in front of the end of lane l.
function facing(l, lanes) {
  const h = heading(l, 1), x = l.x[l.n - 1], z = l.z[l.n - 1]; let best = 0, off = Infinity;
  lanes.forEach((o, i) => { const d = Math.abs((o.x[0] - x) * Math.cos(h) + (o.z[0] - z) * Math.sin(h)); if (d < off) { off = d; best = i; } });
  return best;
}
function curve(from, to) {
  const ax = from.x.at(-1), az = from.z.at(-1), bx = to.x[0], bz = to.z[0], h0 = heading(from, 1), h1 = heading(to, 0);
  const d = Math.hypot(bx - ax, bz - az), k = d * (Math.abs(wrap(h1 - h0)) > .6 ? .39 : .34);
  const cx = ax + Math.sin(h0) * k, cz = az - Math.cos(h0) * k, ex = bx - Math.sin(h1) * k, ez = bz + Math.cos(h1) * k, line = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
    line.push([p * ax + q * cx + r * ex + s * bx, p * az + q * cz + r * ez + s * bz]);
  }
  return d < .05 ? { n: 0 } : even(line, 0);
}
