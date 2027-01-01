// Bridges over Storrow Drive.
//
// OpenStreetMap marks a bridge with a flag and nothing else: no layer, no height. The ground network and
// the river-bridge code in waterfront.js drew every such way flat on the road (a road ribbon, or just two
// rails and a stone beam), so a footbridge or overpass lay on Storrow Drive at street level.
//
// planOverpasses(data) is pure geometry (no three.js, so _tools/overpasses.mjs can run it in node):
//   1. finds the bridge ways that pass over a Storrow Drive carriageway, and joins touching ways into structures;
//   2. gives the deck a height all along it: full clearance over the road, then a ramp down to street level
//      that ends exactly at a free end of the structure (or after `ramp` metres, whichever comes first);
//   3. tells the ground network which stretches of each way stay at street level (groundParts), so that the
//      flat road, path ribbons and river rails are dropped only where the deck now stands above them.
// Sidewalks that run beside a road bridge (parallel footways) are absorbed into its deck.
// buildOverpasses(THREE, world, group) turns the plan into meshes and lets walkers step onto the deck.
import { SURF, applySurface } from './surfaces.js';

const DRIVE = new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary',
  'secondary_link', 'tertiary', 'residential', 'unclassified', 'living_street', 'service']);
const PATHS = new Set(['footway', 'path', 'pedestrian', 'cycleway', 'steps']);
const UNDER = /Storrow/;      // the road the bridges must clear
// top: deck surface above the road below; girder: slab thickness (so the underside clears about 4.6 m);
// ramp: run down to street level; pad: extra metres of level deck beyond the carriageway edge
const SPEC = {
  road: { top: 5.7, girder: 1.1, ramp: 95, pad: 3 },
  path: { top: 5.2, girder: 0.55, ramp: 80, pad: 0.4, minW: 3 },
};
const RAIL = 1.1, PARAPET = 0.95, SOLID = 3, LANDING = .9;
const MAX_GRADE = 0.25, STEP = 2, GROUND = 0.06, ABSORB = 16;
// A footbridge lands on stairs near the carriageway edge unless the map itself shows a long approach on that side:
// STAIR = run of the stair (three flights with landings, read as one slope), STAIR_TIP = mapped approach long enough to be a ramp.
const STAIR = 14, STAIR_TIP = 70, RISE = 0.17, DSEED = { road: 55, path: 36 };

const pts = flat => { const r = []; for (let i = 0; i < flat.length; i += 2) r.push([flat[i], flat[i + 1]]); return r; };
const vkey = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
const smooth = t => t * t * (3 - 2 * t);
// 0 at the foot of the ramp, 1 on the level deck, nearly linear between so the grade is even
const profile = (t, line = 0.4) => 1 - (line * t + (1 - line) * smooth(t));
function segDist(px, pz, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / l2)) : 0;
  return Math.hypot(px - a[0] - dx * t, pz - a[1] - dz * t);
}

// held(x, z): height of a deck built elsewhere (aerial/decks.js) or null; a structure that runs on to it stays up and stops there.
export function planOverpasses(B, held = null, rim = null) {
  const T = B.meta.roadTypes, under = [], ways = [], ground = [];
  B.roads.forEach(([t, w, ni, fl, flat], index) => {
    const type = T[t], name = B.names[ni], line = pts(flat);
    if (line.length < 2 || fl & 12) return;
    const drive = DRIVE.has(type), path = PATHS.has(type);
    if (UNDER.test(name)) { if (drive && !(fl & 2)) under.push({ w, line }); return; }
    if (fl & 2 && (drive || path)) ways.push({ index, type, w, name, line, path, oneway: !!(fl & 1) });
    else if (!(fl & 2) && (drive && type !== 'service' || path)) ground.push({ index, type, w, name, line, path, oneway: !!(fl & 1) });
  });
  if (!under.length || !ways.length) return null;

  // --- dense graph: every vertex of every way, with a node at least every STEP metres ---
  const nodes = [], byKey = new Map();
  const node = (x, z, k) => {
    if (k && byKey.has(k)) return byKey.get(k);
    nodes.push({ x, z, adj: [], hw: 0, dz: Infinity, de: Infinity, h: 0, seed: false, zone: false });
    if (k) byKey.set(k, nodes.length - 1);
    return nodes.length - 1;
  };
  function densify(way) {
    const hw = way.path ? Math.max(way.w, SPEC.path.minW) / 2 : way.w / 2;
    way.ids = [];
    for (let i = 0; i < way.line.length - 1; i++) {
      const a = way.line[i], b = way.line[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
      for (let j = 0; j < n; j++) way.ids.push(j ? node(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n) : node(a[0], a[1], vkey(a)));
    }
    way.ids.push(node(...way.line.at(-1), vkey(way.line.at(-1))));
    for (let i = 1; i < way.ids.length; i++) {
      const p = nodes[way.ids[i - 1]], q = nodes[way.ids[i]];
      if (p === q) continue;
      const d = Math.hypot(q.x - p.x, q.z - p.z);
      p.adj.push([way.ids[i], d]); q.adj.push([way.ids[i - 1], d]);
    }
    for (const id of way.ids) { nodes[id].hw = Math.max(nodes[id].hw, hw); if (!way.ext && !way.virtual) nodes[id].orig = true; }
  }
  for (const way of ways) densify(way);
  // structures = the ways that touch, found again whenever a way is added
  let comps;
  function group() {
    const parent = nodes.map((_, i) => i);
    const find = a => { while (parent[a] !== a) a = parent[a] = parent[parent[a]]; return a; };
    nodes.forEach((n, i) => { for (const [j] of n.adj) parent[find(i)] = find(j); });
    comps = new Map();
    for (const way of ways) {
      const c = find(way.ids[0]);
      if (!comps.has(c)) comps.set(c, { ways: [], nodes: new Set(), road: false });
      const comp = comps.get(c);
      comp.ways.push(way); way.comp = comp;
      way.ids.forEach(id => comp.nodes.add(id));
      if (!way.path) comp.road = true;
    }
  }
  function spread(comp, source, key, limit = Infinity, block = null) {   // block(n): reached, but not passed through
    const open = [], from = key + 'Src';      // `from`: the source node each node was reached from
    for (const id of comp.nodes) if (source(nodes[id])) { nodes[id][key] = 0; nodes[id][from] = id; open.push(id); } else { nodes[id][key] = Infinity; nodes[id][from] = -1; }
    while (open.length) {
      let bi = 0;
      for (let i = 1; i < open.length; i++) if (nodes[open[i]][key] < nodes[open[bi]][key]) bi = i;
      const id = open.splice(bi, 1)[0], n = nodes[id];
      if (block && n[key] > 0 && block(n)) continue;
      for (const [j, d] of n.adj) if (n[key] + d < nodes[j][key] && n[key] + d <= limit) { nodes[j][key] = n[key] + d; nodes[j][from] = n[from]; open.push(j); }
    }
  }
  const cross = (a, b, c, d) => {   // do segments a-b and c-d properly cross?
    const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(den) < 1e-9) return false;
    const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
    return t > 0 && t < 1 && u > 0 && u < 1;
  };
  // 1. which structures really pass over a carriageway (a ramp that merely joins Storrow Drive does not), and where
  group();
  for (const comp of comps.values()) {
    for (const id of comp.nodes) {
      const n = nodes[id];
      for (const [j] of n.adj) {
        if (j < id) continue;
        const m = nodes[j];
        for (const u of under) for (let i = 0; i < u.line.length - 1; i++)
          if (cross([n.x, n.z], [m.x, m.z], u.line[i], u.line[i + 1])) { n.seed = m.seed = true; comp.crosses = true; }
      }
    }
    if (comp.crosses) spread(comp, n => n.seed, 'dseed', 150);
  }
  const roadNodes = [];
  for (const comp of comps.values()) if (comp.crosses && comp.road) for (const id of comp.nodes) roadNodes.push(nodes[id]);
  // footways beside a road bridge are its sidewalks: absorbed into the road deck, at the road's height
  for (const comp of comps.values()) {
    if (!comp.crosses || comp.road || !roadNodes.length) continue;
    const ids = [...comp.nodes];
    const near = ids.filter(id => roadNodes.some(r => Math.hypot(r.x - nodes[id].x, r.z - nodes[id].z) < ABSORB)).length;
    if (near >= ids.length * 0.6) comp.ways.forEach(w => { w.absorbed = true; });
  }
  const live = () => [...comps.values()].filter(c => c.crosses && !c.ways[0].absorbed);
  // 2. The flagged way often stops long before the ground can meet the deck (the approach is mapped as an ordinary
  //    street or path). Where a structure ends short of its ramp, carry it on along the straightest road or path;
  //    a footbridge with nothing to join gets a straight run of its own.
  const around = new Map();
  for (const g of ground) g.line.forEach((p, i) => { const k = vkey(p); (around.get(k) || around.set(k, []).get(k)).push({ g, i }); });
  const unit = (ax, az, bx, bz) => { const l = Math.hypot(bx - ax, bz - az) || 1; return [(bx - ax) / l, (bz - az) / l]; };
  // an approach that merely runs alongside Storrow Drive is not a ramp to carry a bridge on
  const alongUnder = line => {
    let near = 0, total = 0, run = 0;
    for (let i = 0; i < line.length && run < 60; i++) {
      if (i) run += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      total++;
      if (under.some(u => u.line.some((q, k) => k && segDist(line[i][0], line[i][1], u.line[k - 1], q) < u.w / 2 + 4))) near++;
    }
    return total > 1 && near >= total * 0.5;
  };
  const laneEdge = n => {       // distance from a node to the nearest carriageway edge (negative: over the lanes)
    let best = Infinity;
    for (const u of under) for (let i = 0; i < u.line.length - 1; i++) best = Math.min(best, segDist(n.x, n.z, u.line[i], u.line[i + 1]) - u.w / 2);
    return best;
  };
  const zoneOf = (comp, n) => {
    const pad = comp.road ? SPEC.road.pad : SPEC.path.pad;
    if (n.dseed > (comp.road ? DSEED.road : DSEED.path) || n.deF < 14) return false;
    // a road deck must clear the lanes with its whole width; a footbridge only needs its centre line over them, so a path
    // that merely runs beside the lanes starts down at once and the stair lands on the sidewalk, not far along the street
    return laneEdge(n) < (comp.road ? n.hw + pad : pad);
  };
  // distances over a structure: from its free ends (deF), to the deck zone (dz), and from anything that must stay on
  // the ground (de): a free end, or a stretch lying along the lanes without crossing them (a ramp peeling off Storrow)
  function corners(comp) {
    const found = [];
    for (const [k, id] of byKey) {
      const n = nodes[id];
      if (!comp.nodes.has(id) || n.zone || !n.adj.length) continue;
      const m = nodes[n.adj[0][0]], along = unit(n.x, n.z, m.x, m.z);
      for (const { g, i } of around.get(k) || []) {
        if (g.path || g.used) continue;
        const q = g.line[i + 1] || g.line[i - 1], d = unit(n.x, n.z, ...q);
        if (Math.abs(d[0] * along[0] + d[1] * along[1]) < 0.7) found.push([n, g.w / 2 + 4]);
      }
    }
    return found;
  }
  function levels(comp) {
    spread(comp, n => n.adj.length === 1, 'deF');
    for (const id of comp.nodes) nodes[id].zone = zoneOf(comp, nodes[id]);
    const flat = comp.road ? corners(comp) : [];
    for (const id of comp.nodes) { const n = nodes[id]; n.corner = !n.zone && flat.some(([c, r]) => Math.hypot(c.x - n.x, c.z - n.z) < r); }
    spread(comp, n => n.zone, 'dz', Infinity, n => n.corner);
    for (const id of comp.nodes) { const n = nodes[id]; n.gnd = n.corner || comp.road && !n.zone && n.dseed > DSEED.road + 40 && laneEdge(n) < n.hw + 2.1; }
    spread(comp, n => n.adj.length === 1 || n.gnd, 'de', Infinity, n => n.zone);   // each side of the deck ramps to its own end
  }
  for (let round = 0; round < 14; round++) {
    let grew = false;
    for (const comp of live()) {
      const spec = comp.road ? SPEC.road : SPEC.path;
      levels(comp);
      // a plain footbridge lands on stairs; a branched, winding structure (Frances Appleton) keeps its mapped ramps
      const branched = [...comp.nodes].filter(id => nodes[id].orig && nodes[id].adj.filter(([j]) => nodes[j].orig).length >= 3).length >= 2;
      const stairEnd = n => { if (comp.road || branched) return false; if (n.stair === undefined) n.stair = !!n.orig && n.dz < STAIR_TIP; return n.stair; };
      for (const e of [...comp.nodes].map(id => nodes[id]).filter(n => n.adj.length === 1 && n.dz < (stairEnd(n) ? STAIR + 4 : spec.ramp + 4))) {
        const nb = nodes[e.adj[0][0]], inc = unit(nb.x, nb.z, e.x, e.z);
        let best = null, score = 0.3;
        for (const { g, i } of around.get(vkey([e.x, e.z])) || []) {
          if (g.used || g.path === comp.road) continue;
          for (const dir of [1, -1]) {
            const line = dir > 0 ? g.line.slice(i) : g.line.slice(0, i + 1).reverse();
            if (line.length < 2 || alongUnder(line)) continue;
            const d = unit(...line[0], ...line[1]), sc = d[0] * inc[0] + d[1] * inc[1];
            if (sc > score) { score = sc; best = { g, i, dir, line }; }
          }
        }
        let way;
        if (best) {
          const { g, i, dir, line } = best;
          g.used = true;
          way = { index: g.index, type: g.type, w: g.w, name: g.name, line, path: g.path, oneway: g.oneway, ext: { full: g.line, i, dir } };
        } else if (!comp.road && !e.virtual) {
          const run = e.stair ? Math.max(6, STAIR + 4 - e.dz) : Math.max(10, spec.ramp - e.dz);
          way = { index: -1, type: 'footway', w: SPEC.path.minW, name: '', line: [[e.x, e.z], [e.x + inc[0] * run, e.z + inc[1] * run]], path: true, oneway: false, virtual: true };
        } else continue;
        ways.push(way);
        densify(way);
        if (e.stair) for (const id of way.ids) nodes[id].stair = true;     // the far end of a stair approach is still a stair end
        grew = true;
      }
    }
    if (!grew) break;
    group();
    for (const comp of comps.values()) {     // a merged structure keeps what its parts were
      comp.crosses = comp.ways.some(w => w.ids.some(id => nodes[id].seed)) ;
      if (comp.crosses && comp.ways.every(w => w.absorbed)) comp.ways.forEach(w => { w.absorbed = true; });
      if (comp.crosses) spread(comp, n => n.seed, 'dseed', 150);
    }
  }
  const rings = (B.buildings || []).map(b => ({ h: b[0], minH: b[1], r: b[8] })).filter(b => b.r && b.minH < 1 && b.h > 3.5).concat((B.stands || []).map(r => ({ h: 9, minH: 0, r })));
  for (const b of rings) { b.x0 = b.z0 = Infinity; b.x1 = b.z1 = -Infinity; for (let i = 0; i < b.r.length; i += 2) { b.x0 = Math.min(b.x0, b.r[i]); b.x1 = Math.max(b.x1, b.r[i]); b.z0 = Math.min(b.z0, b.r[i + 1]); b.z1 = Math.max(b.z1, b.r[i + 1]); } }
  // A point clearly outside a footprint's box is outside the footprint: skip the full test (the answer is the same, much sooner).
  const outBox = (x, z, b) => x < b.x0 - 1e-6 || x > b.x1 + 1e-6 || z < b.z0 - 1e-6 || z > b.z1 + 1e-6;
  const inRing = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; i += 2) { const xi = r[i], zi = r[i + 1], xj = r[j], zj = r[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; j = i; } return c; };
  function overBuilding(comp) {
    for (const id of comp.nodes) {
      const n = nodes[id];
      if (n.h < 1) continue;
      const m = nodes[n.adj[0][0]], l = Math.hypot(m.x - n.x, m.z - n.z) || 1, px = -(m.z - n.z) / l, pz = (m.x - n.x) / l;
      const hw = (comp.road ? n.hw + 0.6 : n.hw) , near = rings;
      for (const o of [-hw, -hw / 2, 0, hw / 2, hw]) {
        const qx = n.x + px * o, qz = n.z + pz * o;
        for (const b of near) if (!outBox(qx, qz, b) && inRing(qx, qz, b.r)) return true;
      }
    }
    return false;
  }
  // 3. heights: Dijkstra from the zone (dz) and from the free ends (de) over each structure
  for (const comp of live()) {
    const spec = comp.road ? SPEC.road : SPEC.path;
    comp.spec = spec;
    levels(comp);
    const setHeights = stairs => {
      for (const id of comp.nodes) {
        const n = nodes[id], R = Math.max(1, Math.min(spec.ramp, n.dz + n.de));
        n.steps = false;
        if (stairs && !comp.road && nodes[n.deSrc]?.stair) { n.h = spec.top * Math.max(0, 1 - n.dz / STAIR); n.R = STAIR; n.steps = true; }
        else { n.h = spec.top * profile(Math.min(1, n.dz / R), comp.road ? 0.85 : 0.4); n.R = R; }
      }
      // steepest edge: a ramp must stay gentle, a stair edge may only follow the stair slope, nothing may be a cliff
      let ramp = 0, stair = 0;
      for (const id of comp.nodes) for (const [j, d] of nodes[id].adj) {
        const g = Math.abs(nodes[id].h - nodes[j].h) / d;
        if (nodes[id].steps || nodes[j].steps) stair = Math.max(stair, g); else ramp = Math.max(ramp, g);
      }
      return { ramp, stair };
    };
    let st = setHeights(true);
    // two stair ends meeting a ramp end on a branched structure can leave a cliff where they meet: ramp it as before
    if (st.stair > spec.top / STAIR * 1.4) st = setHeights(false);
    const steep = st.ramp;
    // a deck must not pass through a mapped building (Charles Circle): that structure stays as it was drawn
    const blocked = overBuilding(comp);
    // A structure that cannot get a real ramp (its ends stop against Storrow Drive itself, with nothing to carry
    // it on) would have to climb like a wall: leave it as it was drawn rather than build something wrong.
    if (steep > MAX_GRADE || blocked) { comp.skipped = true; for (const id of comp.nodes) { nodes[id].h = 0; nodes[id].skipped = true; nodes[id].steps = false; } }
  }
  const crossing = [...comps.values()].filter(c => c.crosses);
  for (const comp of crossing) if (comp.ways[0].absorbed) {
    for (const id of comp.nodes) {
      const n = nodes[id]; let best = null, bd = Infinity;
      for (const r of roadNodes) { if (r.skipped) continue; const d = Math.hypot(r.x - n.x, r.z - n.z); if (d < bd) { bd = d; best = r; } }
      if (!best || bd > ABSORB * 2) { n.h = 0; n.dz = Infinity; continue; }
      n.h = best.h; n.dz = best.dz; n.R = best.R;
    }
  }
  if (held) for (const comp of crossing) for (const id of comp.nodes) { const n = nodes[id], bound = comp.road || !!comp.ways[0].absorbed, h = bound || [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => held(n.x + i, n.z + j) !== null) ? held(n.x, n.z, bound) : null; if (h !== null && !(rim && !comp.road && !comp.ways[0].absorbed && h - n.h > 2.5 && rim(n.x, n.z) !== null)) { n.was = n.h; n.h = h; n.own = true; } }
  if (rim) for (const comp of crossing) {
    const on = n => rim(n.x, n.z) !== null, spur = !!comp.ways[0].absorbed;
    if (![...comp.nodes].some(id => on(nodes[id]))) continue;
    for (const way of comp.ways) for (let i = 1; i < way.ids.length; i++) {
      const p = way.ids[i - 1], q = way.ids[i], a = nodes[p], b = nodes[q];
      if (on(a) === on(b)) continue;
      const [o, n] = on(a) ? [b, a] : [a, b]; if (o.h <= GROUND || !n.own) continue;
      let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const t = (lo + hi) / 2; if (rim(o.x + (n.x - o.x) * t, o.z + (n.z - o.z) * t) !== null) hi = t; else lo = t; }
      const x = o.x + (n.x - o.x) * hi, z = o.z + (n.z - o.z) * hi, id = nodes.length, d = Math.hypot(n.x - o.x, n.z - o.z), was = o.h + ((n.was ?? n.h) - o.h) * hi, h = rim(x, z);
      const link = (from, to, at) => { from.adj = from.adj.filter(([j]) => j !== to); from.adj.push([id, at]); };
      nodes.push({ x, z, adj: [[p, d * (o === a ? hi : 1 - hi)], [q, d * (o === a ? 1 - hi : hi)]], hw: o.hw, dz: o.dz, de: o.de, R: o.R, h, was, own: true, edge: true });
      link(a, q, d * (o === a ? hi : 1 - hi)); link(b, p, d * (o === a ? 1 - hi : hi)); comp.nodes.add(id); way.ids.splice(i, 0, id);
      const step = o === a ? -1 : 1; let run = 0, last = nodes[id];
      if (!spur) for (let k = i + step; k >= 0 && k < way.ids.length; k += step) { const c = nodes[way.ids[k]]; if (c.own) break; run += Math.hypot(c.x - last.x, c.z - last.z); last = c; if (run > 25) break; c.h = Math.max(0, Math.min(Math.max(c.h, h), c.h + (h - was) * (1 - run / 25))); }
      i++;
    }
    if (!spur) continue;
    spread(comp, n => n.edge, 'up', Infinity, n => n.own); spread(comp, n => !n.own && n.adj.length === 1, 'dn', Infinity, n => n.own);
    for (const way of comp.ways) if (way.ids.some(id => !nodes[id].own && nodes[id].up < 200 && nodes[id].dn < 200)) {
      way.absorbed = false;
      for (const id of way.ids) { const n = nodes[id]; if (!n.own) { n.h = nodes[n.upSrc].h * n.dn / (n.up + n.dn); n.dz = n.up; n.R = n.up + n.dn; } }
    }
  }
  const planned = crossing.flatMap(c => c.ways.map(w => (w.pts = w.ids.map(id => nodes[id]), w.absorbed = !!w.absorbed, w)));
  // widths: a road deck reaches out to the sidewalks beside it
  const absorbedNodes = planned.filter(w => w.absorbed).flatMap(w => w.pts).filter(p => !rim || rim(p.x, p.z) === null);
  for (const way of planned) {
    const P = way.pts;
    way.dir = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
      const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return [(b.x - a.x) / l, (b.z - a.z) / l];
    });
    P.forEach((p, i) => {
      const w = way.path ? Math.max(way.w, SPEC.path.minW) : way.w, d = way.dir[i];
      let L = w / 2 + (way.path ? 0 : 0.6), R = L;
      if (!way.path) for (const q of absorbedNodes) {
        const ox = q.x - p.x, oz = q.z - p.z;
        if (Math.abs(ox * d[0] + oz * d[1]) > 3 || Math.hypot(ox, oz) > ABSORB) continue;
        const lat = ox * -d[1] + oz * d[0];
        L = Math.max(L, lat + 1.4); R = Math.max(R, -lat + 1.4);
      }
      p.hwL = Math.max(p.hwL ?? 0, L); p.hwR = Math.max(p.hwR ?? 0, R);
    });
  }
  const bars = (x, z, y) => { const h = held?.(x, z) ?? null; return h !== null && h > y - .5 && (h < y + RAIL || h < SOLID); };
  for (const way of planned) if (way.path && !way.absorbed) way.pts.forEach((p, i) => {
    if (p.own) return;
    for (const [side, hw] of [[1, 'hwL'], [-1, 'hwR']]) {
      const [u, v] = way.dir[i], clear = t => !bars(p.x - v * t * side, p.z + u * t * side, p.h);
      if (clear(p[hw]) || !clear(0)) continue;
      let lo = 0, hi = p[hw]; for (let k = 0; k < 16; k++) { const t = (lo + hi) / 2; if (clear(t)) lo = t; else hi = t; }
      p[hw] = lo;
    }
  });
  const byIndex = new Map(planned.filter(w => w.index >= 0).map(w => [w.index, w]));
  // The stretches of a way that stay at street level (null: the whole way, as it was drawn before).
  function groundParts(index) {
    const way = byIndex.get(index);
    if (!way || !way.pts.some(p => p.h > GROUND)) return null;
    // an extension starts partway along an ordinary way: the rest of that way stays at street level
    let seq = way.pts;
    if (way.ext) {
      const { full, i, dir } = way.ext, flat = p => ({ x: p[0], z: p[1], h: 0 });
      seq = dir > 0 ? [...full.slice(0, i).map(flat), ...way.pts] : [...[...way.pts].reverse(), ...full.slice(i + 1).map(flat)];
    }
    const parts = []; let run = [];
    for (const p of seq) {
      if (p.h <= GROUND) run.push([p.x, p.z]);
      else { if (run.length > 1) parts.push(run); run = []; }
    }
    if (run.length > 1) parts.push(run);
    return parts;
  }
  // Is this way's own surface lifted off the ground at (x, z)? Returns null for a way that was never lifted.
  // The ground network keeps every way (so junctions and trees are exactly as before) and only
  // asks this to leave out the road, kerb and markings where a deck now stands over them.
  const lifts = new Map();
  function lift(index) {
    if (lifts.has(index)) return lifts.get(index);
    const way = byIndex.get(index), raised = way?.pts.filter(p => p.h > GROUND);
    let fn = null;
    if (raised?.length) {
      const C = 8, cells = new Map();
      for (const p of raised) { const k = Math.floor(p.x / C) * 65536 + Math.floor(p.z / C); (cells.get(k) || cells.set(k, []).get(k)).push(p); }
      fn = (x, z) => {
        let best = 0;
        for (let i = Math.floor(x / C) - 1; i <= Math.floor(x / C) + 1; i++)
          for (let j = Math.floor(z / C) - 1; j <= Math.floor(z / C) + 1; j++)
            for (const p of cells.get(i * 65536 + j) || []) if (Math.hypot(p.x - x, p.z - z) <= 1.6) best = Math.max(best, p.h);
        return best;
      };
    }
    lifts.set(index, fn);
    return fn;
  }
  const report = () => crossing.map(c => {
    const ns = [...c.nodes].map(id => nodes[id]);
    const ends = ns.filter(n => n.adj.length === 1);
    let grade = 0;
    for (const n of ns) for (const [j, d] of n.adj) if (!n.steps && !nodes[j].steps) grade = Math.max(grade, Math.abs(n.h - nodes[j].h) / d);
    return { kind: c.road ? 'road' : 'path', absorbed: !!c.ways[0].absorbed, names: [...new Set(c.ways.map(w => w.name || w.type))],
      length: Math.round(c.ways.reduce((s, w) => s + w.pts.reduce((l, p, i) => l + (i ? Math.hypot(p.x - w.pts[i - 1].x, p.z - w.pts[i - 1].z) : 0), 0), 0)),
      top: +(Math.max(...ns.map(n => n.h))).toFixed(2), maxGrade: +grade.toFixed(3), endHeights: ends.map(n => +n.h.toFixed(2)),
      stairs: ns.some(n => n.steps) ? new Set(ns.filter(n => n.steps).map(n => nodes[n.deSrc]?.stair && n.deSrc)).size : 0, carried: c.ways.filter(w => w.ext).length, built: c.ways.filter(w => w.virtual).length,
      shortestRamp: Math.round(Math.min(...ns.map(n => n.R || Infinity))), ways: c.ways.length, at: [Math.round(ns[0].x), Math.round(ns[0].z)] };
  });
  // Lamp posts along road decks: [{x, z, h, rot}], on the sidewalk just inside the parapet, staggered, every ~28 m
  function lamps() {
    const out = [];
    for (const way of planned) {
      if (way.absorbed || way.path || !way.pts.some(p => p.h > 3)) continue;
      const P = way.pts, cw = way.w / 2;
      let run = 0, next = 14, side = 1;
      for (let i = 1; i < P.length - 1; i++) {
        run += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z);
        if (run < next) continue;
        const p = P[i], d = way.dir[i], hw = side > 0 ? p.hwL : p.hwR;
        next = run + 28;
        if (p.h < 3 || p.own) continue;
        if (hw - 0.7 < cw + 0.35) { side = -side; continue; }          // no sidewalk on this side (a link ramp): no lamp
        const o = hw - 0.7;
        out.push({ x: p.x - d[1] * o * side, z: p.z + d[0] * o * side, h: p.h, rot: Math.atan2(-d[1], d[0]) });
        side = -side;
      }
    }
    return out;
  }
  return { ways: planned, bars, under, nodes, rim, groundParts, lift, lamps, report, spec: SPEC, ground: GROUND };
}

// ---------------------------------------------------------------- meshes
class Acc {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  // quad a,b,c,d ([x,y,z]); `up` is the side it must face; uv is [u,v] per corner
  quad(a, b, c, d, up, uv) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(...n);
    if (l < 1e-9) return;
    n = n.map(v => v / l);
    const flip = n[0] * up[0] + n[1] * up[1] + n[2] * up[2] < 0;
    if (flip) n = n.map(v => -v);
    const k = this.p.length / 3;
    [a, b, c, d].forEach((P, j) => { this.p.push(...P); this.n.push(...n); this.u.push(...uv[j]); });
    this.i.push(...(flip ? [k, k + 2, k + 1, k, k + 3, k + 2] : [k, k + 1, k + 2, k, k + 2, k + 3]));
  }
  // bar from a to b with a rectangular section: wide across, high up
  beam(a, b, wide, high, uvScale = 1) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d);
    if (l < 1e-6) return;
    const f = d.map(v => v / l);
    let lat = Math.abs(f[1]) > .999 ? [1, 0, 0] : [-f[2], 0, f[0]]; const ll = Math.hypot(lat[0], lat[2]) || 1; lat = [lat[0] / ll, 0, lat[2] / ll];
    const up = [f[1] * lat[2] - f[2] * lat[1], f[2] * lat[0] - f[0] * lat[2], f[0] * lat[1] - f[1] * lat[0]];
    const c = (P, s, t) => [P[0] + lat[0] * wide / 2 * s + up[0] * high / 2 * t, P[1] + up[1] * high / 2 * t, P[2] + lat[2] * wide / 2 * s + up[2] * high / 2 * t];
    const A = [c(a, -1, -1), c(a, 1, -1), c(a, 1, 1), c(a, -1, 1)], Bq = [c(b, -1, -1), c(b, 1, -1), c(b, 1, 1), c(b, -1, 1)];
    const uv = [[0, 0], [l * uvScale, 0], [l * uvScale, high], [0, high]];
    this.quad(A[3], A[2], Bq[2], Bq[3], up, uv);
    this.quad(A[0], A[1], Bq[1], Bq[0], up.map(v => -v), uv);
    this.quad(A[1], A[2], Bq[2], Bq[1], lat, uv);
    this.quad(A[0], A[3], Bq[3], Bq[0], lat.map(v => -v), uv);
  }
  // upright block, centre (x,z), from y0 to y1, along-axis u (unit), size along x across
  block(x, z, ux, uz, along, across, y0, y1) {
    const px = -uz, pz = ux, h = [along / 2, across / 2];
    const C = (s, t, y) => [x + ux * h[0] * s + px * h[1] * t, y, z + uz * h[0] * s + pz * h[1] * t];
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const uv = [[0, y0], [along, y0], [along, y1], [0, y1]];
    for (let i = 0; i < 4; i++) {
      const [s0, t0] = corners[i], [s1, t1] = corners[(i + 1) % 4];
      this.quad(C(s0, t0, y0), C(s1, t1, y0), C(s1, t1, y1), C(s0, t0, y1), [(s0 + s1) * ux / 2 + (t0 + t1) * px / 2, 0, (s0 + s1) * uz / 2 + (t0 + t1) * pz / 2], uv);
    }
    this.quad(C(-1, -1, y1), C(1, -1, y1), C(1, 1, y1), C(-1, 1, y1), [0, 1, 0], corners.map(([s, t]) => [x + s, z + t]));
  }
  geometry(THREE) {
    if (!this.i.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingSphere();
    return g;
  }
}

export function across(s, x, z, inset) {
  const dx = s.b.x - s.a.x, dz = s.b.z - s.a.z, l = Math.hypot(dx, dz) || 1, t = ((x - s.a.x) * dx + (z - s.a.z) * dz) / (l * l), lat = ((z - s.a.z) * dx - (x - s.a.x) * dz) / l;
  if (t < 0 || t > 1 || lat > s.a.hwL + (s.b.hwL - s.a.hwL) * t - inset || -lat > s.a.hwR + (s.b.hwR - s.a.hwR) * t - inset) return null;
  return s.ha + (s.hb - s.ha) * t;
}
export function buildOverpasses(THREE, world, group, opts = {}) {
  const plan = world.overpass;
  if (!plan?.ways.length) return null;
  const M = world.materials;
  const concrete = applySurface(THREE, new THREE.MeshStandardMaterial({ color: 0x9a978f, roughness: 0.92 }), SURF.CONCRETE);
  const iron = new THREE.MeshStandardMaterial({ color: 0x314347, roughness: 0.54, metalness: 0.47 });
  const yellow = M.yellow.clone(); yellow.polygonOffset = true; yellow.polygonOffsetFactor = -2; yellow.polygonOffsetUnits = -8;
  const drip = applySurface(THREE, new THREE.MeshStandardMaterial({ color: 0x6b6962, roughness: 0.96 }), SURF.CONCRETE);
  const A = { asphalt: new Acc(), concrete: new Acc(), granite: new Acc(), iron: new Acc(), yellow: new Acc(), drip: new Acc() };
  const UP = [0, 1, 0], DOWN = [0, -1, 0];
  const decks = new Map(), CELL = 16;       // spatial index for walking on the deck
  const hash = (x, z) => Math.floor(x / CELL) * 65536 + Math.floor(z / CELL);
  const addDeck = s => {
    const r = Math.max(s.a.hwL, s.a.hwR, s.b.hwL, s.b.hwR) + 1;
    for (let x = Math.floor((Math.min(s.a.x, s.b.x) - r) / CELL); x <= Math.floor((Math.max(s.a.x, s.b.x) + r) / CELL); x++)
      for (let z = Math.floor((Math.min(s.a.z, s.b.z) - r) / CELL); z <= Math.floor((Math.max(s.a.z, s.b.z) + r) / CELL); z++) {
        const k = x * 65536 + z; (decks.get(k) || decks.set(k, []).get(k)).push(s);
      }
  };
  const edges = [], guards = world.guards = world.guards || [];
  const block = (x, z, u, v, along, across, top) => {
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [x + u * s * along / 2 - v * t * across / 2, z + v * s * along / 2 + u * t * across / 2]);
    c.forEach((a, i) => guards.push({ a, b: c[(i + 1) % 4], lo0: -1.2, lo1: -1.2, hi0: top, hi1: top }));
  };
  let piers = 0, spans = 0;
  for (const way of plan.ways) {
    if (way.absorbed) continue;   // a sidewalk beside a road bridge: the road deck is built wide enough to carry it
    const spec = way.path ? plan.spec.path : plan.spec.road;
    const P = way.pts, n = P.length;
    // hang a few things off each node: miter offset, underside, arc length
    const arc = [0];
    for (let i = 1; i < n; i++) arc.push(arc[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z));
    const info = P.map((p, i) => {
      const b = P[Math.min(n - 1, i + 1)];
      const din = i ? [p.x - P[i - 1].x, p.z - P[i - 1].z] : [b.x - p.x, b.z - p.z];
      const dout = i < n - 1 ? [P[i + 1].x - p.x, P[i + 1].z - p.z] : din;
      const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
      const n1 = nrm(din), n2 = nrm(dout), l1 = [-n1[1], n1[0]], l2 = [-n2[1], n2[0]];
      let m = nrm([l1[0] + l2[0], l1[1] + l2[1]]);
      if (Math.hypot(l1[0] + l2[0], l1[1] + l2[1]) < 1e-6) m = l1;
      const k = 1 / Math.max(m[0] * l1[0] + m[1] * l1[1], 0.5);
      const hP = p.h, T = spec.girder;
      const yb = Math.max(0, (hP - T) * smooth(Math.min(1, Math.max(0, (hP - T - 0.2) / 2.2))));
      return { m, k, yb };
    });
    const at = (i, side, o) => {
      const p = [P[i].x + info[i].m[0] * info[i].k * o * side, P[i].z + info[i].m[1] * info[i].k * o * side], q = P[i].edge && [P[i - 1], P[i + 1]].find(n => n && !n.own);
      if (!q) return p;
      const l = Math.hypot(P[i].x - q.x, P[i].z - q.z) || 1, u = [(P[i].x - q.x) / l, (P[i].z - q.z) / l], on = t => plan.rim(p[0] + u[0] * t, p[1] + u[1] * t) !== null;
      let hi = -8; while (hi < 8 && !on(hi)) hi += .25;
      let lo = hi - .25; for (let k = 0; k < 16; k++) { const t = (lo + hi) / 2; if (on(t)) hi = t; else lo = t; }
      return [p[0] + u[0] * hi, p[1] + u[1] * hi];
    };
    let lastPier = -1e9;
    for (let i = 0; i < n - 1; i++) {
      const a = P[i], b = P[i + 1];
      if (a.h <= plan.ground && b.h <= plan.ground || a.own && b.own) continue;
      // keep the deck level under the first and last metres where it meets the ground road
      const ya = Math.max(a.h, 0.03), yb2 = Math.max(b.h, 0.03);
      const cw = way.w / 2;
      const L0 = at(i, 1, a.hwL), R0 = at(i, -1, a.hwR), L1 = at(i + 1, 1, b.hwL), R1 = at(i + 1, -1, b.hwR);
      const s0 = arc[i], s1 = arc[i + 1];
      const V = (p, y) => [p[0], y, p[1]];
      const top = [V(L0, ya), V(R0, ya), V(R1, yb2), V(L1, yb2)];
      const wuv = top.map(v => [v[0], v[2]]);
      const segLen = s1 - s0 || 1, stair = way.path && Math.abs(ya - yb2) / segLen > 0.12;
      if (stair) {
        // treads and risers: n equal steps, the tread heights centred on the slope so neighbouring segments join
        const dy = yb2 - ya, n = Math.max(1, Math.round(Math.abs(dy) / RISE)), lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        const along = [b.x - a.x, 0, b.z - a.z], face = dy < 0 ? along : along.map(v => -v);      // a riser faces the lower tread
        for (let k = 0; k < n; k++) {
          const t0 = k / n, t1 = (k + 1) / n, yk = ya + dy * (k + 0.5) / n, yp = ya + dy * (k - 0.5) / n;
          const l0 = lerp(L0, L1, t0), r0 = lerp(R0, R1, t0), l1 = lerp(L0, L1, t1), r1 = lerp(R0, R1, t1);
          const tread = [V(l0, yk), V(r0, yk), V(r1, yk), V(l1, yk)];
          A.concrete.quad(...tread, UP, tread.map(v => [v[0], v[2]]));
          const riser = [V(l0, yp), V(r0, yp), V(r0, yk), V(l0, yk)];
          A.concrete.quad(...riser, face, riser.map(v => [v[0], v[1] * 2]));
        }
      } else if (way.path) A.concrete.quad(...top, UP, wuv);
      else {
        const Lc0 = at(i, 1, cw), Rc0 = at(i, -1, cw), Lc1 = at(i + 1, 1, cw), Rc1 = at(i + 1, -1, cw);
        const asph = [V(Lc0, ya), V(Rc0, ya), V(Rc1, yb2), V(Lc1, yb2)];
        A.asphalt.quad(...asph, UP, asph.map(v => [v[0], v[2]]));
        const sl = [V(L0, ya), V(Lc0, ya), V(Lc1, yb2), V(L1, yb2)], sr = [V(Rc0, ya), V(R0, ya), V(R1, yb2), V(Rc1, yb2)];
        if (a.hwL > cw + 0.05 || b.hwL > cw + 0.05) A.concrete.quad(...sl, UP, sl.map(v => [v[0], v[2]]));
        if (a.hwR > cw + 0.05 || b.hwR > cw + 0.05) A.concrete.quad(...sr, UP, sr.map(v => [v[0], v[2]]));
        if (!way.oneway) for (const o of [0.12]) for (const sg of [-1, 1]) {
          const c0 = at(i, 1, sg * o + 0.06), c1 = at(i, 1, sg * o - 0.06), d0 = at(i + 1, 1, sg * o + 0.06), d1 = at(i + 1, 1, sg * o - 0.06);
          const ln = [V(c0, ya + 0.012), V(c1, ya + 0.012), V(d1, yb2 + 0.012), V(d0, yb2 + 0.012)];
          A.yellow.quad(...ln, UP, ln.map(v => [v[0], v[2]]));
        }
      }
      // fascia and soffit
      const ba = Math.max(info[i].yb, 0) , bb = Math.max(info[i + 1].yb, 0);
      const fl = [V(L0, ya), V(L1, yb2), V(L1, bb > 0.2 ? bb : -0.3), V(L0, ba > 0.2 ? ba : -0.3)];
      const fr = [V(R0, ya), V(R1, yb2), V(R1, bb > 0.2 ? bb : -0.3), V(R0, ba > 0.2 ? ba : -0.3)];
      const left = [-(L1[1] - L0[1]), 0, L1[0] - L0[0]], right = [-left[0], 0, -left[2]];
      A.concrete.quad(...fl, left, [[s0, ya], [s1, yb2], [s1, bb], [s0, ba]]);
      A.concrete.quad(...fr, right, [[s0, ya], [s1, yb2], [s1, bb], [s0, ba]]);
      if (ba > 0.2 || bb > 0.2) {
        const so = [V(L0, ba), V(R0, ba), V(R1, bb), V(L1, bb)];
        A.concrete.quad(...so, DOWN, so.map(v => [v[0], v[2]]));
      }
      // parapet (roads) or railing (footways), both edges
      for (const side of [1, -1]) {
        const e0 = side > 0 ? L0 : R0, e1 = side > 0 ? L1 : R1;
        edges.push({ way, stair, e0, e1, out: side > 0 ? left : right, ya, yb: yb2, s0, s1, lo0: ba > 0.2 ? ba : -0.3, lo1: bb > 0.2 ? bb : -0.3 });
      }
      addDeck({ way, a: { x: a.x, z: a.z, hwL: a.hwL, hwR: a.hwR }, b: { x: b.x, z: b.z, hwL: b.hwL, hwR: b.hwR }, ha: a.h, hb: b.h, ya: info[i].yb, yb: info[i + 1].yb });
      // piers: wall piers under road decks, columns under footbridges, clear of the carriageway
      if (info[i].yb >= 2 && !a.own && a.dz >= 5 && arc[i] - lastPier >= 20) {
        lastPier = arc[i];
        const d = way.dir[i], bot = -1.2;
        const along = way.path ? 1 : 1.2, across = way.path ? 1 : Math.max(1, a.hwL + a.hwR - 1.4);
        A.concrete.block(a.x, a.z, d[0], d[1], along, across, bot, info[i].yb + 0.02);
        block(a.x, a.z, d[0], d[1], along, across, info[i].yb);
        piers++;
      }
      spans++;
    }
  }
  const barred = (way, x, z, y) => {
    const meets = h => h !== null && h > y - LANDING && h < y + RAIL;
    for (const s of decks.get(hash(x, z)) || []) if (s.way !== way && meets(across(s, x, z, .2))) return true;
    if (opts.beyond?.(x, z, .2).some(meets)) return true;
    return !!plan.bars && [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].some(([i, j]) => plan.bars(x + i, z + j, y));
  };
  const lerp = (p, q, t) => p + (q - p) * t;
  for (const o of edges) {
    const long = o.s1 - o.s0 || 1, n = Math.max(1, Math.ceil(long / .25)), free = [];
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; free.push(!barred(o.way, lerp(o.e0[0], o.e1[0], t), lerp(o.e0[1], o.e1[1], t), lerp(o.ya, o.yb, t))); }
    for (let i = 0; i < n; i++) {
      if (!free[i]) continue;
      let j = i; while (j < n && free[j]) j++;
      const t0 = i / n, t1 = j / n, spot = t => [lerp(o.e0[0], o.e1[0], t), lerp(o.e0[1], o.e1[1], t)], e0 = spot(t0), e1 = spot(t1), ya = lerp(o.ya, o.yb, t0), yb = lerp(o.ya, o.yb, t1), tall = o.way.path ? RAIL : PARAPET;
      if (!o.stair) A.drip.beam([e0[0], ya - .1, e0[1]], [e1[0], yb - .1, e1[1]], .34, .13);
      (o.way.path ? railing : parapet)(e0, e1, o.out, ya, yb, lerp(o.s0, o.s1, t0), lerp(o.s0, o.s1, t1));
      const in2 = o.way.path ? 0 : .17 / (Math.hypot(o.out[0], o.out[2]) || 1), inner = p => [p[0] - o.out[0] * in2, p[1] - o.out[2] * in2];
      guards.push({ a: inner(e0), b: inner(e1), lo0: lerp(o.lo0, o.lo1, t0), lo1: lerp(o.lo0, o.lo1, t1), hi0: ya + tall, hi1: yb + tall, half: o.way.path ? .05 : .17 });
      i = j;
    }
  }
  function railing(e0, e1, out, ya, yb2, s0, s1) {
    const segLen = s1 - s0 || 1, left = out, right = out.map(v => -v);
    const r0 = [e0[0], 0, e0[1]], r1 = [e1[0], 0, e1[1]];
    for (const [yy, ww, hh] of [[1.1, 0.09, 0.06], [0.62, 0.04, 0.04], [0.08, 0.05, 0.12]]) A.iron.beam([r0[0], ya + yy, r0[2]], [r1[0], yb2 + yy, r1[2]], ww, hh);
    const at2 = t => [e0[0] + (e1[0] - e0[0]) * t, ya + (yb2 - ya) * t, e0[1] + (e1[1] - e0[1]) * t];
    const nb = Math.max(1, Math.round(segLen / (opts.mobile ? 0.4 : 0.2))), thick = opts.mobile ? 0.03 : 0.018, ux = (e1[0] - e0[0]) / segLen * thick, uz = (e1[1] - e0[1]) / segLen * thick;
    for (let q = 0; q < nb; q++) { const P0 = at2((q + 0.5) / nb); for (const f of [left, right]) A.iron.quad([P0[0] - ux, P0[1] + 0.12, P0[2] - uz], [P0[0] + ux, P0[1] + 0.12, P0[2] + uz], [P0[0] + ux, P0[1] + 1.07, P0[2] + uz], [P0[0] - ux, P0[1] + 1.07, P0[2] - uz], f, [[0, 0], [0, 0], [0, 1], [0, 1]]); }
    const first = Math.ceil(s0 / 2.4) * 2.4;
    for (let s = first; s < s1 + 1e-6; s += 2.4) {
      const P0 = at2(Math.min(1, Math.max(0, (s - s0) / segLen)));
      A.iron.beam([P0[0], P0[1] - 0.05, P0[2]], [P0[0], P0[1] + 1.14, P0[2]], 0.08, 0.08);
      A.iron.beam([P0[0], P0[1] + 1.14, P0[2]], [P0[0], P0[1] + 1.18, P0[2]], 0.12, 0.12);
    }
  }
  function parapet(e0, e1, out, ya, yb2, s0, s1) {
    const V = (p, y) => [p[0], y, p[1]];
    const inx = [-out[0], 0, -out[2]], il = Math.hypot(inx[0], inx[2]) || 1;
    const in0 = [e0[0] + inx[0] / il * 0.34, e0[1] + inx[2] / il * 0.34], in1 = [e1[0] + inx[0] / il * 0.34, e1[1] + inx[2] / il * 0.34];
    const hp = PARAPET;
    const outer = [V(e0, ya), V(e1, yb2), V(e1, yb2 + hp), V(e0, ya + hp)];
    A.granite.quad(...outer, out, [[s0, 0], [s1, 0], [s1, hp], [s0, hp]]);
    const inner = [V(in0, ya), V(in1, yb2), V(in1, yb2 + hp), V(in0, ya + hp)];
    A.granite.quad(...inner, inx, [[s0, 0], [s1, 0], [s1, hp], [s0, hp]]);
    const cap = [V(e0, ya + hp), V(e1, yb2 + hp), V(in1, yb2 + hp), V(in0, ya + hp)];
    A.granite.quad(...cap, UP, cap.map(v => [v[0], v[2]]));
  }
  const out = new THREE.Group();
  out.name = 'Storrow overpasses';
  const mats = { asphalt: M.road, concrete, granite: M.kerb, iron, yellow, drip };
  for (const [name, acc] of Object.entries(A)) {
    const g = acc.geometry(THREE);
    if (!g) continue;
    const mesh = new THREE.Mesh(g, mats[name]);
    mesh.name = 'Overpass ' + name; mesh.castShadow = !opts.mobile; mesh.receiveShadow = true;
    out.add(mesh);
  }
  group.add(out);

  // walking and driving on the deck: ask pavementY with the height you stand at (the 3rd argument)
  const base = world.pavementY;
  function deckHeights(x, z, out2) {
    const list = decks.get(hash(x, z));
    if (!list) return;
    for (const s of list) {
      const dx = s.b.x - s.a.x, dz = s.b.z - s.a.z, l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - s.a.x) * dx + (z - s.a.z) * dz) / l2));
      const px = s.a.x + dx * t, pz = s.a.z + dz * t;
      const lat = (x - px) * -dz + (z - pz) * dx;      // sign: which side of the segment (left is positive)
      const hw = lat >= 0 ? s.a.hwL + (s.b.hwL - s.a.hwL) * t : s.a.hwR + (s.b.hwR - s.a.hwR) * t;
      if (Math.hypot(x - px, z - pz) > hw) continue;
      out2.push({ h: s.ha + (s.hb - s.ha) * t, clear: s.ya + (s.yb - s.ya) * t });
    }
  }
  const found = [];
  world.pavementY = (x, z, ref) => {
    const g = base(x, z, ref);
    if (ref === undefined) return g;
    found.length = 0;
    deckHeights(x, z, found);
    let best = g, bd = Math.abs(g - ref);
    for (const c of found) {
      if (ref - c.h < 1.2 && c.clear < 1.9 && (c.clear < 1.2 || c.h - ref < 1)) return c.h;
      const d = Math.abs(c.h - ref);
      if (d < bd) { best = c.h; bd = d; }
    }
    return best;
  };
  world.deckHeights = (x, z) => { const r = []; deckHeights(x, z, r); return r; };
  return { group: out, stats: { spans, piers, meshes: out.children.length } };
}
