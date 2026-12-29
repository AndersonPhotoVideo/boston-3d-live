// Back Bay world built from window.BACKBAY (OpenStreetMap, see backbay-data.js / SHAPE_SPEC.md section 1).
// createWorld(THREE, BufferGeometryUtils, BACKBAY, { materials, seed }) -> world (see the return block at the end).
// Frame: metres, +X east along Comm Ave, -Z north, +Y up. Road surface y = 0, sidewalk level y = 0.15.
import { owner, corners, within, margin, storeys, southTerrace, dormitory, MAPS, convert } from './aerial/maps.js';
import { builtOf } from './aerial/northend-data.js';
import { applySurface, wetPaint, SURF, SURF_U } from './surfaces.js';
import { MODE as FACADES, PROTECTED as KEEP, classify as facadeFrom, kept as facadeKept } from './facade-data.js';
import { planOverpasses } from './overpasses.js';
import { carry, bridged, landing } from './aerial/decks.js';
import { carried, replaced } from './aerial/flyovers.js';
import { finish, pace } from './steps.js';
import { paving, outline, leave, placeRamps, drawKerbs, levels, pack } from './kerbs.js';
import { isNarrow, laneStep } from './narrow-rows.js';
import { JOINS } from './kerb-joins.js';
import { blocks, carve, lining, remade } from './passage.js';
import { VERGES } from './road-verges.js';
import { refine, sheet } from './crest.js';
import { share } from './squeeze.js';

export function createWorld(THREE, BGU, B, opts = {}) { return finish(worldSteps(THREE, BGU, B, opts)); }
// The same, a piece at a time (js/steps.js): walk.js builds the next district this way while you walk towards it.
export function* worldSteps(THREE, BGU, B, opts = {}) {
  const SIDEWALK_Y = 0.15;
  const port = opts.district === 'cambridgeport';
  const memorial = pc => port && pc.name === 'Memorial Drive';
  const DRIVE = new Set(['motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary',
    'secondary_link', 'tertiary', 'residential', 'unclassified', 'living_street', 'service']);
  const PATHS = new Set(['footway', 'path', 'pedestrian', 'cycleway']);
  const TYPES = B.meta.roadTypes;
  const rand = (() => { let a = opts.seed ?? 911; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();

  // ---------- materials (the game passes its textured ones; UVs are in metres) ----------
  const M = Object.assign({
    ground: applySurface(THREE, new THREE.MeshStandardMaterial({ color: port ? 0x99958d : 0x7a4535, roughness: 0.88 }), port ? SURF.CONCRETE : SURF.PAVING),
    road: applySurface(THREE, new THREE.MeshStandardMaterial({ color: 0x4d4c4a, roughness: 0.9 }), SURF.ASPHALT),
    kerb: applySurface(THREE, new THREE.MeshStandardMaterial({ color: 0x9a978f, roughness: 0.75 }), SURF.GRANITE),
    park: applySurface(THREE, new THREE.MeshStandardMaterial({ color: 0x435a2c, roughness: 1 }), SURF.GRASS),
    path: applySurface(THREE, new THREE.MeshStandardMaterial({ color: port ? 0x555557 : 0xa68c68, roughness: 0.95 }), port ? SURF.ASPHALT : SURF.GRAVEL),
    river: new THREE.MeshStandardMaterial({ color: 0x2c4152, roughness: 0.15, metalness: 0.1 }),
    water: new THREE.MeshStandardMaterial({ color: 0x33484f, roughness: 0.1, metalness: 0.1 }),
    white: wetPaint(new THREE.MeshStandardMaterial({ color: 0xe8e6df, roughness: 0.7 })),
    yellow: wetPaint(new THREE.MeshStandardMaterial({ color: 0xd9a520, roughness: 0.7 })),
    building: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }),
  }, opts.materials || {});
  // Low-detail tiles retain a floor rhythm, weathered roof seams and glazed
  // openings. Use the metre UVs already stored for extrusion walls.
  if (opts.district) M.building.onBeforeCompile = shader => {
    shader.uniforms.uNight = SURF_U.uNight;
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMass;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvMass=vec3(uv,normal.y);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMass;\nuniform float uNight;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 cell=vMass.xy/vec2(2.42,3.51);
      vec2 cellWidth=max(fwidth(cell),vec2(.001));
      vec2 margin=abs(fract(cell)-.5);
      vec2 windowMask=1.-smoothstep(vec2(.254,.30)-cellWidth*.55,vec2(.254,.30)+cellWidth*.55,margin);
      float variation=fract(sin(dot(floor(cell),vec2(19.62,21.91)))*652.3);
      float filterWeight=1.-smoothstep(.25,.82,max(cellWidth.x,cellWidth.y));
      float opening=mix(.32,windowMask.x*windowMask.y,filterWeight);
      vec3 base=diffuseColor.rgb;
      vec3 glass=vec3(.039,.065,.09)*(.72+variation*.57);
      vec3 facade=mix(base*.66,glass,opening);
      float roof=step(.5,vMass.z);
      float seam=smoothstep(.4,.5,margin.x)*filterWeight;
      diffuseColor.rgb=mix(facade,vec3(.099,.095,.09)+base*.134-seam*.032,roof);
      if(uNight>0.){
        // Lit windows by night: each building lights its own third to two thirds (by its colour), leaning by storey.
        float bs=fract(sin(dot(base,vec3(127.1,311.7,74.7)))*43758.5);
        float occ=mix(.3,.64,bs)+.16*(fract(sin(dot(vec2(floor(cell.y),bs*37.),vec2(12.99,78.23)))*43758.5)-.5);
        float on=mix(occ*.85,step(1.-occ,variation),filterWeight);
        float tall=smoothstep(22.,60.,vMass.y)*step(.4,fract(bs*9.7));
        vec3 lampC=mix(mix(vec3(1.,.58,.27),vec3(1.,.77,.5),fract(bs*5.3)),vec3(.86,.94,1.),tall);
        totalEmissiveRadiance+=lampC*uNight*.45*opening*on*(1.-roof)*step(.3,1.-roof);
      }`);
  };
  const cloneMat = m => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
  const layerMat = (m, order) => { const c = cloneMat(m); c.depthWrite = !!opts.district; if (opts.district) c.depthFunc = THREE.AlwaysDepth; c.userData.order = order; return c; };
  const kerbMat = m => { const c = cloneMat(m); c.vertexColors = true; c.color.multiplyScalar(2); c.polygonOffset = true; c.polygonOffsetFactor = -1; c.polygonOffsetUnits = -8; return c; };
  const decalMat = m => { const c = cloneMat(m); c.polygonOffset = true; c.polygonOffsetFactor = -2; c.polygonOffsetUnits = -8; return c; };

  // ---------- small geometry builder ----------
  class GB {
    constructor(colors = false, lit = true) { this.p = []; this.n = lit ? [] : null; this.u = lit ? [] : null; this.i = []; this.c = colors ? [] : null; }
    v(x, y, z, nx, ny, nz, u, v, col) {
      this.p.push(x, y, z); this.n?.push(nx, ny, nz); this.u?.push(u, v);
      if (this.c) this.c.push(col[0], col[1], col[2]);
      return this.p.length / 3 - 1;
    }
    tri(a, b, c, nx, ny, nz) { // wind so the face normal agrees with (nx, ny, nz)
      const P = this.p, ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
      const e1x = P[b * 3] - ax, e1y = P[b * 3 + 1] - ay, e1z = P[b * 3 + 2] - az;
      const e2x = P[c * 3] - ax, e2y = P[c * 3 + 1] - ay, e2z = P[c * 3 + 2] - az;
      const cx = e1y * e2z - e1z * e2y, cy = e1z * e2x - e1x * e2z, cz = e1x * e2y - e1y * e2x;
      if (cx * nx + cy * ny + cz * nz >= 0) this.i.push(a, b, c); else this.i.push(a, c, b);
    }
    quad(a, b, c, d, nx, ny, nz) { this.tri(a, b, c, nx, ny, nz); this.tri(a, c, d, nx, ny, nz); }
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      if (this.n) g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      if (this.u) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
      if (this.c) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
      this.p = this.n = this.u = this.c = this.i = null;
      g.computeBoundingSphere();
      return g;
    }
    get empty() { return this.i.length === 0; }
  }

  // ---------- 2D helpers (points are [x, z]) ----------
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, s) => [a[0] * s, a[1] * s];
  const len = a => Math.hypot(a[0], a[1]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const perp = d => [-d[1], d[0]]; // +90deg in the x-z math plane; the "left" side of a polyline
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const key = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
  const pts = flat => { const r = []; for (let i = 0; i < flat.length; i += 2) r.push([flat[i], flat[i + 1]]); return r; };
  function lengths(line) { const L = [0]; for (let i = 1; i < line.length; i++) L.push(L[i - 1] + len(sub(line[i], line[i - 1]))); return L; }
  function cut(line, s0, s1) { // sub-polyline between arc lengths s0..s1
    const L = lengths(line), out = [], at = s => {
      let i = 1; while (i < L.length - 1 && L[i] < s) i++;
      const t = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
      return add(line[i - 1], mul(sub(line[i], line[i - 1]), Math.min(1, Math.max(0, t))));
    };
    out.push(at(s0));
    for (let i = 1; i < line.length - 1; i++) if (L[i] > s0 && L[i] < s1) out.push(line[i]);
    out.push(at(s1));
    return out;
  }
  function offsets(line, prevDir, nextDir) { // per-vertex miter direction and length factor
    const n = line.length, res = [];
    for (let i = 0; i < n; i++) {
      const dIn = i > 0 ? norm(sub(line[i], line[i - 1])) : (prevDir || norm(sub(line[1], line[0])));
      const dOut = i < n - 1 ? norm(sub(line[i + 1], line[i])) : (nextDir || dIn);
      const n1 = perp(dIn), n2 = perp(dOut);
      let m = norm(add(n1, n2));
      if (len(add(n1, n2)) < 1e-6) m = n1;
      res.push({ m, k: 1 / Math.max(dot(m, n1), 0.5) });
    }
    return res;
  }
  function ribbon(gb, line, o0, o1, y, opt = {}) { // band between lateral offsets o0 < o1
    if (line.length < 2) return;
    const off = offsets(line, opt.prevDir, opt.nextDir), L = lengths(line);
    let prev = null;
    for (let i = 0; i < line.length; i++) {
      const { m, k } = off[i];
      const a = add(line[i], mul(m, o0 * k)), b = add(line[i], mul(m, o1 * k));
      const ia = gb.v(a[0], y, a[1], 0, 1, 0, opt.worldUV ? a[0] : o0, opt.worldUV ? a[1] : L[i]);
      const ib = gb.v(b[0], y, b[1], 0, 1, 0, opt.worldUV ? b[0] : o1, opt.worldUV ? b[1] : L[i]);
      if (prev) gb.quad(prev[0], prev[1], ib, ia, 0, 1, 0);
      prev = [ia, ib];
    }
  }
  function polygon(gb, ring, y) { // ring [[x,z]...], open or closed; world UVs
    const r = ring.length > 2 && key(ring[0]) === key(ring[ring.length - 1]) ? ring.slice(0, -1) : ring;
    if (r.length < 3) return;
    const v2 = r.map(p => new THREE.Vector2(p[0], p[1]));
    const tris = THREE.ShapeUtils.triangulateShape(v2, []);
    const base = r.map(p => gb.v(p[0], y, p[1], 0, 1, 0, p[0], p[1]));
    for (const t of tris) gb.tri(base[t[0]], base[t[1]], base[t[2]], 0, 1, 0);
  }
  function* drapedPolygon(gb, ring, y, step) {
    const r = ring.length > 2 && key(ring[0]) === key(ring[ring.length - 1]) ? ring.slice(0, -1) : ring;
    if (r.length < 3) return;
    const points = r.map(p => [p[0], p[1]]), at = points.map(p => gb.v(p[0], y, p[1], 0, 1, 0, p[0], p[1])), halves = new Map();
    const half = (a, b) => {
      if (Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1]) <= step) return -1;
      const id = a < b ? a + ',' + b : b + ',' + a;
      if (!halves.has(id)) {
        const p = [(points[a][0] + points[b][0]) / 2, (points[a][1] + points[b][1]) / 2];
        halves.set(id, points.push(p) - 1); at.push(gb.v(p[0], y, p[1], 0, 1, 0, p[0], p[1]));
      }
      return halves.get(id);
    };
    const todo = THREE.ShapeUtils.triangulateShape(r.map(p => new THREE.Vector2(p[0], p[1])), []);
    let turn = 0;
    while (todo.length) {
      if (++turn % 400 === 0) yield;
      let [a, b, c] = todo.pop();
      const d = half(a, b), e = half(b, c), f = half(c, a), cuts = (d >= 0) + (e >= 0) + (f >= 0);
      if (!cuts) gb.tri(at[a], at[b], at[c], 0, 1, 0);
      else if (cuts === 3) todo.push([a, d, f], [d, b, e], [f, e, c], [d, e, f]);
      else if (cuts === 1) todo.push(...(d >= 0 ? [[a, d, c], [d, b, c]] : e >= 0 ? [[b, e, a], [e, c, a]] : [[c, f, b], [f, a, b]]));
      else todo.push(...(d < 0 ? [[c, f, e], [f, a, e], [a, b, e]] : e < 0 ? [[a, d, f], [d, b, f], [b, c, f]] : [[b, e, d], [e, c, d], [c, a, d]]));
    }
  }
  // ---------- road network ----------
  const ways = [];
  // Bridges over Storrow Drive stand on their own decks (overpasses.js). Every way stays in this network, so
  // junctions, parking and trees come out exactly as before; only the road surface under a deck is left out.
  // The bridges over the Charles (aerial/decks.js) count as decks too.
  const overpass = carried(B, opts.district, carry(B, opts.district, held => planOverpasses(B, replaced(opts.district, held), held)));
  yield;
  B.roads.forEach(([t, w, ni, fl, flat, lanes, turns, zebra, cont], ri) => {
    if (fl & 12) return;
    const type = TYPES[t];
    const line = pts(flat);
    if (line.length < 2) return;
    if (DRIVE.has(type)) ways.push({ type, w, name: B.names[ni], oneway: !!(fl & 1), bridge: opts.district === 'backbay' && !!(fl & 2), line, service: type === 'service', ri, lanes, turns, zebra, cont });
    else if (PATHS.has(type)) ways.push({ type, w, name: B.names[ni], path: true, line, ri });
  });
  const drive = ways.filter(w => !w.path);
  // OSM often ends a side street on the middle of another street's segment, or lets two streets cross, with no shared node.
  // Without a node there is no junction: no trim, no fan, no kerb returns, so the side street's kerbs run on across the
  // carriageway. Give such touches and crossings a node on both ways so the junction code below builds a real junction.
  // Services (alley mouths) and bridges (they pass over) are left alone.
  if (opts.district === 'backbay') {
    const eligible = drive.filter(w => !w.service && !w.bridge), adds = new Map();
    const note = (w, i, t, p) => (adds.get(w) || adds.set(w, []).get(w)).push({ i, t, p });
    const near = (a, b, r) => Math.hypot(a[0] - b[0], a[1] - b[1]) < r;
    const box = w => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of w.line) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } return [x0 - 2, z0 - 2, x1 + 2, z1 + 2]; };
    const boxes = new Map(eligible.map(w => [w, box(w)]));
    for (let ai = 0; ai < eligible.length; ai++, yield) for (let bi = 0; bi < eligible.length; bi++) {
      if (ai === bi) continue;
      const A = eligible[ai], Bw = eligible[bi], ba = boxes.get(A), bb = boxes.get(Bw);
      if (ba[0] > bb[2] || bb[0] > ba[2] || ba[1] > bb[3] || bb[1] > ba[3]) continue;
      // A's end resting on the inside of B's segment
      for (const [e, d] of [[A.line[0], norm(sub(A.line[1], A.line[0]))], [A.line.at(-1), norm(sub(A.line.at(-2), A.line.at(-1)))]]) {
        if (Bw.line.some(q => near(q, e, 0.6))) continue; // already at one of B's nodes
        for (let i = 0; i < Bw.line.length - 1; i++) {
          const p = Bw.line[i], q = Bw.line[i + 1], pq = sub(q, p), L2 = dot(pq, pq) || 1;
          const t = Math.max(0, Math.min(1, dot(sub(e, p), pq) / L2));
          if (len(sub(e, add(p, mul(pq, t)))) < 0.5 && Math.abs(d[0] * pq[1] - d[1] * pq[0]) / Math.sqrt(L2) > 0.34) { note(Bw, i, t, e); break; }
        }
      }
      // proper crossings (counted once, from the lower index)
      if (ai < bi) for (let i = 0; i < A.line.length - 1; i++) for (let j = 0; j < Bw.line.length - 1; j++) {
        const a0 = A.line[i], a1 = A.line[i + 1], b0 = Bw.line[j], b1 = Bw.line[j + 1], r = sub(a1, a0), s = sub(b1, b0);
        const den = r[0] * s[1] - r[1] * s[0];
        if (Math.abs(den) < 1e-9) continue;
        const q = sub(b0, a0), t = (q[0] * s[1] - q[1] * s[0]) / den, u = (q[0] * r[1] - q[1] * r[0]) / den;
        if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
        const X = add(a0, mul(r, t));
        if ([a0, a1, b0, b1].some(v => near(v, X, 0.6))) continue; // a touch near a node, not a crossing
        note(A, i, t, X); note(Bw, j, u, X);
      }
    }
    for (const [w, list] of adds) {
      list.sort((a, b) => a.i - b.i || a.t - b.t);
      const out = [];
      w.line.forEach((p, i) => { out.push(p); for (const a of list) if (a.i === i && !near(out.at(-1), a.p, 0.3)) out.push(a.p); });
      w.line = out;
    }
  }
  const arms = new Map(); // node key -> arm count
  for (const w of drive) w.line.forEach((p, i) => arms.set(key(p), (arms.get(key(p)) || 0) + (i > 0) + (i < w.line.length - 1)));
  const isJunction = k => (arms.get(k) || 0) >= 3;

  // split into pieces between junctions
  const pieces = [];
  for (const w of drive) {
    let cur = [w.line[0]];
    for (let i = 1; i < w.line.length; i++) {
      cur.push(w.line[i]);
      if (i < w.line.length - 1 && isJunction(key(w.line[i]))) { pieces.push({ ...w, line: cur }); cur = [w.line[i]]; w.cont = false; }
    }
    pieces.push({ ...w, line: cur });
  }
  pieces.forEach((pc, i) => { if (pc.cont) { pc.back = pieces[i - 1]; pc.back.on = pc; } });
  const stretch = (pc, of) => { let sum = of(pc); for (let q = pc.back; q; q = q.back) sum += of(q); for (let q = pc.on; q; q = q.on) sum += of(q); return sum; };
  const ends = new Map(); // node key -> [{piece, atStart, dirAway}]
  const dirAway = (line, atStart) => {
    const l = atStart ? line : [...line].reverse();
    const target = cut(l, 0, Math.min(8, lengths(l).at(-1)));
    return norm(sub(target.at(-1), l[0]));
  };
  for (const pc of pieces) pc.L = lengths(pc.line).at(-1);
  for (const pc of pieces) {
    for (const atStart of [true, false]) {
      const k = key(atStart ? pc.line[0] : pc.line.at(-1));
      if (!ends.has(k)) ends.set(k, []);
      ends.get(k).push({ pc, atStart, d: dirAway(pc.line, atStart) });
    }
  }

  // junction trims, patches, fillets
  const junctions = [];
  for (const [k, list] of ends) {
    if (!isJunction(k) || list.length < 2) continue;
    const J = k.split(',').map(Number);
    list.sort((a, b) => Math.atan2(a.d[1], a.d[0]) - Math.atan2(b.d[1], b.d[0]));
    const major = list.filter(e => !e.pc.service).length;
    for (const e of list) {
      let t = 0;
      for (const o of list) {
        if (o === e) continue;
        const s = Math.abs(e.d[0] * o.d[1] - e.d[1] * o.d[0]);
        const R = o.pc.service || e.pc.service ? 1.5 : 3.5;
        if (s > 0.25) t = Math.max(t, o.pc.w / 2 / s + R);
      }
      e.t = Math.min(t || e.pc.w / 2, stretch(e.pc, p => p.L) * 0.45);
      e.cross = !e.pc.service && (e.pc.w >= 7 || e.pc.lanes > 1 || e.pc.zebra) && major >= 3 && !(e.pc.lanes && /motorway/.test(e.pc.type));
    }
    junctions.push({ J, list, k });
  }
  const trimAt = new Map(); // piece -> {t0, t1}
  for (const { list } of junctions) for (const e of list) {
    const tr = trimAt.get(e.pc) || { t0: 0, t1: 0 };
    if (e.atStart) tr.t0 = e.t; else tr.t1 = e.t;
    trimAt.set(e.pc, tr);
  }

  const gRoad = new GB(), gKerb = new GB(true), gCut = new GB(false, false), gGutter = new GB(true, false), road = paving(), wants = [], gWhite = new GB(), gYellow = new GB(), gPath = new GB();
  const later = !opts.narrowed && isNarrow(opts.district);
  const fine = line => { if (!opts.elevation) return line; const r = [line[0]]; for (let i = 1; i < line.length; i++) for (let n = Math.ceil(len(sub(line[i], line[i - 1])) / 4) || 1, k = 1; k <= n; k++) r.push(add(line[i - 1], mul(sub(line[i], line[i - 1]), k / n))); return r; };
  const trimmed = pc => {
    const tr = trimAt.get(pc) || { t0: 0, t1: 0 };
    let { t0, t1 } = tr;
    if (t0 + t1 > pc.L - 0.5) { const s = (pc.L - 0.5) / (t0 + t1 || 1); t0 *= s; t1 *= s; }
    return { t0, t1, line: t0 || t1 ? cut(pc.line, t0, pc.L - t1) : pc.line };
  };
  if (opts.frame === 'lines') { for (const pc of pieces) pc.drawn = trimmed(pc).line; return { pieces, junctions, overpass }; }
  const KC = 24, laneGrid = new Map();
  // Index drawn geometry only. Splitting the routing graph here would move
  // the parking and planting samples. Grade-separated decks never clip paint.
  // Back Bay already has intersections split at map import, including
  // bridges projected onto the ground. Retain its existing kerb sampling.
  const splitNetwork = opts.district === 'backbay';
  const deck = pc => !splitNetwork && !!(B.roads[pc.ri][3] & 2);
  for (const pc of pieces) {
    if (pc.service || deck(pc)) continue;
    const line = trimmed(pc).line, h = pc.w / 2;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1], seg = [pc, a, b, h];
      for (let x = Math.floor((Math.min(a[0], b[0]) - h) / KC); x <= Math.floor((Math.max(a[0], b[0]) + h) / KC); x++)
        for (let z = Math.floor((Math.min(a[1], b[1]) - h) / KC); z <= Math.floor((Math.max(a[1], b[1]) + h) / KC); z++) {
          const k = x * 65536 + z; (laneGrid.get(k) || laneGrid.set(k, []).get(k)).push(seg);
        }
    }
  }
  const joined = new Map(); // street pieces that meet end to end (no junction): their edges are one kerb
  for (const [k, list] of ends) if (!isJunction(k)) for (const e of list) for (const f of list) if (e !== f) (joined.get(e.pc) || joined.set(e.pc, new Set()).get(e.pc)).add(f.pc);
  const inOtherRoad = (p, pc) => (laneGrid.get(Math.floor(p[0] / KC) * 65536 + Math.floor(p[1] / KC)) || []).some(([o, a, b, h]) => {
    if (o === pc || deck(pc) || joined.get(pc)?.has(o)) return false;
    const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1)));
    return len(sub(p, add(a, mul(ab, t)))) < h - 0.3;
  });
  function outsideRuns(pc, line) {
    if (splitNetwork || !laneGrid.size || deck(pc)) return [line];
    const dense = [];
    for (let i = 0; i < line.length - 1; i++) {
      const n = Math.max(1, Math.ceil(len(sub(line[i + 1], line[i])) / 1));
      for (let j = 0; j < n; j++) dense.push(add(line[i], mul(sub(line[i + 1], line[i]), j / n)));
    }
    dense.push(line.at(-1));
    const inside = dense.map(p => inOtherRoad(p, pc));
    if (!inside.some(Boolean)) return [line];
    const runs = [];
    let run = inside[0] ? [] : [dense[0]];
    for (let i=1;i<dense.length;i++) {
      if (inside[i] !== inside[i-1]) {
        let a = dense[i-1], b = dense[i];
        for(let j=0;j<7;j++) {
          const mid = mul(add(a,b),.5);
          if (inOtherRoad(mid,pc) === inside[i]) b=mid; else a=mid;
        }
        run.push(mul(add(a,b),.5));
        if (inside[i]) { runs.push(run); run=[]; }
      }
      if (!inside[i]) run.push(dense[i]);
    }
    if (run.length>1) runs.push(run);
    return runs;
  }
  function lane(pc, line, ro, shut) {
    if (line.length < 2) return;
    const h = pc.w / 2, off = offsets(line, ro.prevDir, ro.nextDir), at = (i, o) => add(line[i], mul(off[i].m, o * off[i].k));
    road.next();
    for (let i = 1; i < line.length; i++) {
      const a = at(i - 1, -h), b = at(i - 1, h), c = at(i, h), d = at(i, -h), one = road.tri(a, b, c), two = road.tri(a, c, d);
      road.side(b, c, one, a); road.side(a, d, two, c); if (road.folds(a, b, c) !== road.folds(a, c, d)) { road.side(a, c, one, b); road.side(a, c, two, d); }
      if (i === 1) road.side(a, b, one, c, !shut[0]);
      if (i === line.length - 1) road.side(c, d, two, a, !shut[1]);
    }
    ribbon(gRoad, fine(line), -h, h, 0, ro);
  }
  function tip(pc, atStart) {
    const p = atStart ? pc.line[0] : pc.line.at(-1), n = (ends.get(key(p)) || []).length;
    if (n > 1) return 1;
    return !pc.service && !/motorway|trunk|_link/.test(pc.type) && !!MAPS[opts.district] && margin(MAPS[opts.district], p[0], p[1]) > 30 ? 1 : 0;
  }
  for (const pc of pieces) {
    yield;
    const { t0, t1, line } = trimmed(pc);
    // joint continuation directions (two ways meeting end to end)
    const jointDir = (atStart) => {
      const k = key(atStart ? pc.line[0] : pc.line.at(-1));
      if (isJunction(k)) return null;
      const other = (ends.get(k) || []).find(e => e.pc !== pc);
      if (!other) return null;
      const l = other.pc.line, d = norm(other.atStart ? sub(l[1], l[0]) : sub(l.at(-2), l.at(-1)));
      return atStart ? mul(d, -1) : d;
    };
    const ro = { prevDir: t0 ? null : jointDir(true), nextDir: t1 ? null : jointDir(false) };
    pc.drawn = line;
    const lay = (line, ro, t0, t1, shut) => {
      lane(pc, line, ro, shut);
      if (!pc.service) {
        // markings stop short of crosswalks
        const ms = t0 ? 5.5 : 0, me = t1 ? 5.5 : 0, Lm = lengths(line).at(-1);
        if (Lm - ms - me > 2 && (pc.w >= 7 || pc.lanes)) {
          const paint = cut(line, ms, Lm - me);
          for (const ml of outsideRuns(pc,paint)) {
            const past = pc.back && !t0 && len(sub(ml[0], paint[0])) < .01 ? pc.back.paint || 0 : 0, long = past + lengths(ml).at(-1), on = !!pc.on && !t1 && len(sub(ml.at(-1), paint.at(-1))) < .01;
            if (on) pc.paint = long;
            if (lengths(ml).at(-1) < (landing(opts.district, ...ml[0]) ? 4 : 2)) continue;
            if (memorial(pc)) {
              for (const side of [-1, 1]) {
                const edge = side * (pc.w / 2 - .32);
                ribbon(gWhite, fine(ml), edge - .065, edge + .065, .005, ro);
              }
            }
            if (!pc.oneway || memorial(pc) && pc.w >= 13 && pc.line[0][0] < 0) {
              ribbon(gYellow, fine(ml), 0.06, 0.18, 0.005, ro);
              ribbon(gYellow, fine(ml), -0.18, -0.06, 0.005, ro);
              if (pc.w >= (memorial(pc) ? 13 : 14)) for (const o of [-pc.w / 4, pc.w / 4]) dashes(gWhite, ml, o, past, on);
            } else if (pc.lanes) {
              const step = laneStep(pc);
              for (let k = 1; k < pc.lanes; k++) dashes(gWhite, ml, (k - pc.lanes / 2) * step, past, on);
              if (pc.turns && t1 && long > 14) pc.turns.split('|').forEach((q, k) => arrow(ml, (k + .5 - pc.lanes / 2) * step, q));
              if (!memorial(pc) && /motorway|trunk|_link/.test(pc.type)) for (const [g, o] of [[gYellow, .4 - pc.w / 2], [gWhite, pc.w / 2 - .4]]) ribbon(g, fine(ml), o - .06, o + .06, .005, ro);
            } else if (pc.w >= (memorial(pc) ? 7 : 10)) dashes(gWhite, ml, 0, past, on);
          }
        }
      }
    };
    const lifted = overpass && pc.ri !== undefined ? overpass.lift(pc.ri) : null;
    const spans = lifted && groundSpans(line, lifted);
    const shut = [t0 ? 1 : tip(pc, true), t1 ? 1 : tip(pc, false)];
    if (!spans) lay(line, ro, t0, t1, shut);
    else {
      const total = lengths(line).at(-1);
      const tuck = overpass.foot ? 1.4 : 0;
      for (const [on, off] of spans) {
        const a = on <= 1e-6 ? on : Math.max(.01, on - tuck), b = off >= total - 1e-6 ? off : Math.min(total - .01, off + tuck);
        const first = a <= 1e-6, last = b >= total - 1e-6;
        lay(cut(line, a, b), { prevDir: first ? ro.prevDir : null, nextDir: last ? ro.nextDir : null }, first ? t0 : 0, last ? t1 : 0, [first ? shut[0] : 0, last ? shut[1] : 0]);
        for (const [p, q] of [[a - 6, a], [b, b + 6]]) if (q > .1 && p < total - .1) ribbon(gCut, cut(line, Math.max(0, p), Math.min(total, q)), -pc.w / 2, pc.w / 2, SIDEWALK_Y, {});
      }
    }
  }
  // The stretches [from, to] (metres along the line) not under a bridge deck; null when none of it is.
  function groundSpans(line, lifted) {
    const L = lengths(line), total = L.at(-1), spans = [];
    let from = null, any = false;
    for (let s = 0; ; s = Math.min(total, s + 1)) {
      let i = 1; while (i < L.length - 1 && L[i] < s) i++;
      const t = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), p = add(line[i - 1], mul(sub(line[i], line[i - 1]), Math.min(1, Math.max(0, t))));
      const up = Math.abs(lifted(p[0], p[1])) > overpass.ground;
      if (up) { any = true; if (from !== null && s - 1 - from > 1.5) spans.push([from, s - 1]); from = null; }
      else if (from === null) from = s === 0 ? 0 : Math.max(0, s - 1);
      if (s >= total) break;
    }
    if (from !== null && total - from > 1.5) spans.push([from, total]);
    return any ? spans : null;
  }
  function arrow(line, o, turns) {
    const L = lengths(line).at(-1), [p, q] = cut(line, L - 8, L - 6), d = norm(sub(q, p)), n = perp(d), base = add(p, mul(n, o));
    const face = (...ring) => { const v = ring.map(([r, f]) => { const c = add(base, add(mul(n, r), mul(d, f))); return gWhite.v(c[0], .005, c[1], 0, 1, 0, c[0], c[1]); }); for (let i = 2; i < v.length; i++) gWhite.tri(v[0], v[i - 1], v[i], 0, 1, 0); };
    if (!turns) return;
    const on = turns.includes('t');
    face([-.08, 0], [.08, 0], [.08, on ? 2.6 : 2], [-.08, on ? 2.6 : 2]);
    if (on) face([-.34, 2.5], [.34, 2.5], [0, 3.7]);
    for (const [k, s] of [['l', -1], ['r', 1]]) if (turns.includes(k)) { face([0, 1.7], [s * .6, 1.7], [s * .6, 2], [0, 2]); face([s * .55, 1.35], [s * .55, 2.35], [s * 1.2, 1.85]); }
  }
  function dashes(gb, line, o, past = 0, on = false) {
    const L = lengths(line).at(-1);
    for (let s = 1.5 - past % 12; on ? s < L : s + 3 < L; s += 12) if (Math.min(L, s + 3) - Math.max(0, s) > .05) ribbon(gb, cut(line, Math.max(0, s), Math.min(L, s + 3)), o - 0.06, o + 0.06, 0.005);
  }
  // A zebra and its stop bar occupy the first five metres beyond the mouth.
  // Reserve both ends on short links so opposite sets never overlap.
  const placed = [], placedArms = new Set(), major = list => list.some(e => !e.pc.service);
  for (const { J, list } of junctions) {
    yield;
    if (overpass?.aloft && list.every(e => overpass.aloft(e.pc.ri, J[0], J[1]))) continue;
    const ring = [];
    const corner = e => { // C (clockwise side) and A (counter-clockwise side) of the arm mouth
      const path = e.pc.drawn, i = e.atStart ? 0 : path.length-1, h = e.pc.w / 2;
      const P = path[i], d = norm(sub(path[i+(e.atStart?1:-1)],path[i])), n = perp(d);
      return { P, d, C: add(P, mul(n, -h)), A: add(P, mul(n, h)) };
    };
    const cs = list.map(corner);
    for (let i = 0; i < list.length; i++) {
      const a = list[i], b = list[(i + 1) % list.length], ca = cs[i], cb = cs[(i + 1) % list.length];
      ring.push(ca.C, ca.A);
      let gap = Math.atan2(b.d[1], b.d[0]) - Math.atan2(a.d[1], a.d[0]);
      if (gap <= 0) gap += Math.PI * 2;
      // fillet: quadratic Bezier through the intersection of the two kerb lines
      const p0 = ca.A, p2 = cb.C, u = mul(ca.d, -1), v = mul(cb.d, -1);
      const den = u[0] * v[1] - u[1] * v[0];
      let curve = [p0, p2];
      // Two arms at a small angle overlap near the junction: the corner of `a` lies past the corner of `b`, so the chord
      // runs across both carriageways. There is no pavement corner there, so no fillet and no kerb (the road edges beyond carry their own).
      const overlap = dot(sub(p2, p0), perp(a.d)) < 0.3 && gap < Math.PI * 0.5;
      if (gap < Math.PI * 0.9 && Math.abs(den) > 1e-3 && !overlap) {
        const w = sub(p2, p0), s = (w[0] * v[1] - w[1] * v[0]) / den;
        const X = add(p0, mul(u, s));
        if (s > 0 && len(sub(X, J)) < 40) {
          curve = [];
          for (let j = 0; j <= 8; j++) { const t = j / 8; curve.push(add(add(mul(p0, (1 - t) ** 2), mul(X, 2 * t * (1 - t))), mul(p2, t * t))); }
        }
      }
      ring.push(...curve.slice(1, -1));
      // where two arms overlap, the narrower one's crossing would sit on top of the wider one's: draw only the wider
      const shadowed = laneGrid.size && (laneGrid.get(Math.floor(ca.P[0] / KC) * 65536 + Math.floor(ca.P[1] / KC)) || [])
        .some(([o, p0_, p1_, h]) => { if (o === a.pc || o.w < a.pc.w) return false; const ab = sub(p1_, p0_), t = Math.max(0, Math.min(1, dot(sub(ca.P, p0_), ab) / (dot(ab, ab) || 1))); return len(sub(ca.P, add(p0_, mul(ab, t)))) < h - 0.3; });
      // mouths that nearly coincide (arms at a narrow gap, or two junctions on a very short block) would stack their crossings: keep the first
      const stacked = placed.some(q => Math.hypot(q[0] - ca.P[0], q[1] - ca.P[1]) < 4.5);
      if (a.cross && (splitNetwork || stretch(a.pc, p => lengths(p.drawn).at(-1)) >= (placedArms.has(a.pc) ? 10 : 5)) && !shadowed && !stacked) { crosswalk(a, ca); placed.push(ca.P); placedArms.add(a.pc); for (const o of [-1, 1]) wants.push({ p: add(ca.P, add(mul(ca.d, 2), mul(perp(ca.d), o * a.pc.w / 2))), sizes: [[.75, 1, 1.5], [.7, .7, 1.1]], pad: true }); }
      if (a.pc.service && major(list)) for (const o of [-1, 1]) wants.push({ p: add(ca.P, add(mul(ca.d, 1.5), mul(perp(ca.d), o * a.pc.w / 2))), sizes: [[.6, .8, 1.2], [.5, .5, .9]] });
    }
    const c = gRoad.v(J[0], 0, J[1], 0, 1, 0, J[0], J[1]);
    const idx = ring.map(p => gRoad.v(p[0], 0, p[1], 0, 1, 0, p[0], p[1]));
    road.next();
    for (let i = 0; i < idx.length; i++) {
      gRoad.tri(c, idx[i], idx[(i + 1) % idx.length], 0, 1, 0);
      const p = ring[i], q = ring[(i + 1) % ring.length];
      const t = road.tri(J, p, q);
      const f = road.folds(J, p, q);
      road.side(p, q, t, J);
      if (f !== road.folds(J, ring.at(i - 1), p)) road.side(J, p, t, q);
      if (f !== road.folds(J, q, ring[(i + 2) % ring.length])) road.side(J, q, t, p);
    }
  }
  function crosswalk(e, c) {
    const d = c.d, n = perp(d), h = e.pc.w / 2;
    for (let o = -h + 0.5; o + 0.45 <= h - 0.3; o += 1.0) {
      const a = add(c.P, add(mul(d, 0.6), mul(n, o))), b = add(c.P, add(mul(d, 3.4), mul(n, o)));
      ribbon(gWhite, [a, b], 0, 0.45, 0.006);
    }
    const s0 = add(c.P, mul(d, 4.3)), s1 = add(c.P, mul(d, 4.7));
    const from = -h + 0.3, to = e.pc.oneway ? h - 0.3 : -0.25; // stop bar on the inbound half
    const q = [add(s0, mul(n, from)), add(s0, mul(n, to)), add(s1, mul(n, to)), add(s1, mul(n, from))]
      .map(p => gWhite.v(p[0], 0.006, p[1], 0, 1, 0, p[0], p[1]));
    gWhite.quad(q[0], q[1], q[2], q[3], 0, 1, 0);
  }
  // footways are drawn at sidewalk height, so the stretches that cross a carriageway (OSM crossings) are dropped
  const PRC = 20, pathRoads = new Map();
  for (const pc of pieces) for (let i = 0; i < pc.line.length - 1; i++) {
    const a = pc.line[i], b = pc.line[i + 1], h = pc.w / 2 + 0.3;
    for (let x = Math.floor((Math.min(a[0], b[0]) - h) / PRC); x <= Math.floor((Math.max(a[0], b[0]) + h) / PRC); x++)
      for (let z = Math.floor((Math.min(a[1], b[1]) - h) / PRC); z <= Math.floor((Math.max(a[1], b[1]) + h) / PRC); z++) {
        const k = x * 65536 + z; (pathRoads.get(k) || pathRoads.set(k, []).get(k)).push([a, b, h]);
      }
  }
  const onRoad = p => (pathRoads.get(Math.floor(p[0] / PRC) * 65536 + Math.floor(p[1] / PRC)) || []).some(([a, b, h]) => {
    const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1)));
    return len(sub(p, add(a, mul(ab, t)))) < h;
  });
  const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const lawns = B.parks.map(p => pts(p[2]));
  for (const w of ways) if (w.path) {
    yield;
    const riverPath = port && (w.type === 'cycleway' || w.name?.includes('Dudley White'));
    if (!riverPath && opts.district && !lawns.some(r => inside(w.line[Math.floor(w.line.length / 2)], r))) continue;
    const total = lengths(w.line).at(-1), lift = overpass && w.ri !== undefined ? overpass.lift(w.ri) : null; let s0 = null;
    for (let s = 0; ; s = Math.min(total, s + 0.75)) {
      const p = cut(w.line, s, Math.min(total, s + 0.01))[0], road = onRoad(p) || !!(lift && lift(p[0], p[1]) > overpass.ground);
      if (!road && s0 === null) s0 = s;
      if ((road || s >= total) && s0 !== null) { if (s - s0 > 0.5) ribbon(gPath, cut(w.line, s0, s), -w.w / 2, w.w / 2, SIDEWALK_Y + 0.005, { worldUV: true }); s0 = null; }
      if (s >= total) break;
    }
  }

  const strips = [], shut = (pc, atStart) => (ends.get(key(atStart ? pc.line[0] : pc.line.at(-1))) || []).length < 2;
  for (const pc of pieces) if (later || overpass && pc.ri !== undefined && overpass.lift(pc.ri)) for (let i = 1; i < pc.line.length; i++) strips.push({ up: !later, a: pc.line[i - 1], b: pc.line[i], h: pc.w / 2, stopA: i === 1 && shut(pc, true), stopB: i === pc.line.length - 1 && shut(pc, false) });
  let ramps = [];
  if (!later) {
    const { chains: whole, islands, fills } = yield* outline(road, opts.mobile ? .025 : .006, opts.mobile ? .8 : .5, JOINS[opts.district], opts.was);
    const chains = overpass?.foot ? leave(whole, overpass.foot) : whole;
    for (const ring of islands) for (const t of THREE.ShapeUtils.triangulateShape(ring.map(p => new THREE.Vector2(p[0], p[1])), [])) fills.push(t.map(i => ring[i]));
    for (const t of fills) { gRoad.tri(...t.map(p => gRoad.v(p[0], 0, p[1], 0, 1, 0, p[0], p[1])), 0, 1, 0); road.tri(...t); }
    yield;
    const boxes = B.buildings.filter(b => b[1] < 2.5).map(b => { const r = pts(b[8]), xs = r.map(p => p[0]), zs = r.map(p => p[1]); return { r, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; });
    const stuff = [...pts(B.trees || []), ...pts(B.lamps || [])], paved = levels(strips, road.tris.map(t => t.p), []);
    const free = q => {
      if (q.some(p => !paved(p[0], p[1]))) return false;
      const plate = q.slice(0, 4);
      const x0 = Math.min(...q.map(p => p[0])), x1 = Math.max(...q.map(p => p[0])), z0 = Math.min(...q.map(p => p[1])), z1 = Math.max(...q.map(p => p[1]));
      return !boxes.some(b => b.x1 > x0 && b.x0 < x1 && b.z1 > z0 && b.z0 < z1 && q.some(p => inside(p, b.r))) && !stuff.some(p => inside(p, plate));
    };
    ramps = yield* placeRamps(chains, wants, free);
    if (!opts.frame) yield* drawKerbs(chains, { kerb: gKerb, cut: gCut, gutter: gGutter, mobile: !!opts.mobile, step: opts.elevation ? 4 : 0 });
  }
  const street = { level: levels(strips, later ? [] : road.tris.map(t => t.p), ramps), ramps };
  if (opts.frame) return { pieces, junctions, overpass, street };

  // ---------- ground layers ----------
  const group = new THREE.Group();
  group.name = 'BackBayWorld';
  const allx = [], allz = [];
  for (const b of B.buildings) for (let i = 0; i < b[8].length; i += 2) { allx.push(b[8][i]); allz.push(b[8][i + 1]); }
  const bounds = { x0: Math.min(...allx), x1: Math.max(...allx), z0: Math.min(...allz), z1: Math.max(...allz) };
  const cells = opts.mobile ? 75 : 150;
  const groundGeo = (opts.elevation ? new THREE.PlaneGeometry(1040, 1040, 84, 84) : new THREE.PlaneGeometry(9000, 9000, cells, cells)).rotateX(-Math.PI / 2).translate(0, SIDEWALK_Y, 0);
  { const p = groundGeo.attributes.position, uv = groundGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); }
  const add3 = (geo, mat, name, order) => {
    const m = new THREE.Mesh(geo, mat); m.name = name; m.receiveShadow = true;
    if (order !== undefined) m.renderOrder = order;
    group.add(m); return m;
  };
  const ground = add3(groundGeo, layerMat(M.ground), 'ground', -6);
  // The draped hill ground ends just past the map (the hill is flat by then). A flat sheet under it carries the pavement on to the horizon.
  if (opts.elevation) add3(yield* sheet(THREE, 9000, cells, SIDEWALK_Y, opts.elevation), ground.material, 'ground far', -7);
  const horizon = opts.district ? flightContext(THREE, B, opts, group, ground) : null;
  const gRiver = new GB(), gPark = new GB(), gWater = new GB();
  if (port) {
    for (const pc of pieces) if (memorial(pc) && pc.drawn && !(B.roads[pc.ri][3] & 2)) {
      const h = pc.w / 2;
      for (const side of [-1, 1]) {
        const mid = side * (h + 1.6);
        ribbon(gPark, pc.drawn, mid - 1.5, mid + 1.5, SIDEWALK_Y, { worldUV: true });
      }
    }
    for (const [x, z, turn] of B.lots || []) {
      if (z < -65 || z < 425 && x > -400) continue;
      const a = turn * Math.PI / 180, dx = Math.sin(a) * 4.2, dz = -Math.cos(a) * 4.2;
      ribbon(gPath, [[x - dx, z - dz], [x + dx, z + dz]], -1.4, 1.4, SIDEWALK_Y, { worldUV: true });
    }
    polygon(gPath, [[-726, 76], [-610, 35], [-569, 160], [-593, 176], [-628, 109], [-690, 126], [-705, 148]], SIDEWALK_Y);
  }
  for (const r of B.river) polygon(gRiver, pts(r), -0.6);
  if (!opts.narrowed) for (const r of VERGES[opts.district] || []) polygon(gPark, pts(r), SIDEWALK_Y);
  for (const [, , r] of B.parks) { yield; if (opts.elevation) yield* drapedPolygon(gPark, pts(r), SIDEWALK_Y, 9); else polygon(gPark, pts(r), SIDEWALK_Y); }
  // The Copley Square Fountain (js/aerial/copley-square.js) is a raised basin: its water stands just over the lawn. Sunk like the
  // other ponds, the lawn in front of the fountain wall hid the nearest metres of it.
  const copley = r => B.meta?.rotationDeg && r[0] > 120 && r[0] < 147 && r[1] > 38 && r[1] < 56;
  for (const r of B.water) polygon(gWater, pts(r), copley(r) ? SIDEWALK_Y + 0.03 : -0.3);
  yield;
  if (!gRiver.empty) add3(gRiver.geo(), layerMat(M.river), 'river', -5);
  yield;
  if (!gPark.empty) add3(gPark.geo(), layerMat(M.park), 'parks', -4);
  if (!gWater.empty) add3(gWater.geo(), layerMat(M.water), 'ponds', -3);
  if (!gPath.empty) add3(gPath.geo(), layerMat(M.path), 'paths', -2);
  yield;
  const opening = new THREE.BufferGeometry();
  {
    const n = gCut.p.length / 3, p = new Float32Array(gCut.p.length + gRoad.p.length);
    const Index = p.length / 3 > 65535 ? Uint32Array : Uint16Array;
    const i = new Index(gCut.i.length + gRoad.i.length);
    p.set(gCut.p);
    p.set(gRoad.p, gCut.p.length);
    for (let k = gCut.p.length + 1; k < p.length; k += 3) p[k] = SIDEWALK_Y;
    i.set(gCut.i);
    for (let k = 0; k < gRoad.i.length; k++) i[gCut.i.length + k] = gRoad.i[k] + n;
    gCut.p = gCut.i = null;
    opening.setAttribute('position', new THREE.BufferAttribute(p, 3));
    opening.setIndex(new THREE.BufferAttribute(i, 1));
    opening.computeBoundingSphere();
  }
  const cutter = add3(opening, new THREE.ShaderMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth,
    vertexShader: 'void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=(projectionMatrix*mvPosition).xyww; }', fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }' }), 'street opening', -1.5);
  cutter.receiveShadow = false;
  yield;
  add3(gRoad.geo(), M.road, 'roads', -1);
  yield;
  add3(pack(THREE, gGutter.geo(), ['position', 'color']), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
    blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor }), 'gutters', -.9).receiveShadow = false;
  yield;
  add3(pack(THREE, gKerb.geo(), ['position', 'normal', 'uv', 'color']), kerbMat(M.kerb), 'kerbs').castShadow = !opts.mobile;
  yield;
  if (!gWhite.empty) add3(gWhite.geo(), decalMat(M.white), 'markings-white');
  if (!gYellow.empty) add3(gYellow.geo(), decalMat(M.yellow), 'markings-yellow');

  if (opts.elevation) for (const m of group.children) if (['ground', 'river', 'ponds', 'paths', 'street opening', 'roads', 'gutters', 'markings-white', 'markings-yellow'].includes(m.name)) (yield* refine(THREE, m.geometry, opts.elevation)).translate(0, /gutters|markings/.test(m.name) ? .016 : 0, 0);

  // ---------- buildings (plain extrusions; S2/S3 replace the walls and roofs) ----------
  const area = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return a / 2; };

  const centroid = r => { let x = 0, z = 0; const n = r.length - 1 || 1; for (let i = 0; i < n; i++) { x += r[i][0]; z += r[i][1]; } return [x / n, z / n]; };
  const blds = (opts.narrowed ? [] : B.buildings).map(([h, minH, roof, roofH, levels, colour, material, isPart, flat, sealed, was, through], id) => {
    const ring = pts(flat);
    const roll = (h === 0 && minH === 15 && !levels || was && was[0] === 15 && !was[1]) && rand();   // hero placeholder: the draw its building would have made
    let lv = levels, H = h;
    if (!levels && h === 15) { lv = rand() < 0.55 ? 4 : 5; if (MAPS[opts.district]) lv = storeys(opts.district, flat); H = lv * 3.6 + 1.2; }   // the same in every map that holds it
    const old = was && (was[0] === 15 && !was[1] ? MAPS[opts.district] ? storeys(opts.district, flat) : roll < 0.55 ? 4 : 5 : 0);
    const before = was && { h: old ? old * 3.6 + 1.2 : was[0], levels: old || was[1], roof: was[2], roofH: was[3] };
    return { id, ring, before, h: H, minH, roof, roofH, levels: lv, colour, material, isPart: !!isPart, sealed, through, c: centroid(ring) };
  });
  const partGrid = new Map();
  for (const b of blds) if (b.isPart) { const k = Math.floor(b.c[0] / 50) + ',' + Math.floor(b.c[1] / 50); (partGrid.get(k) || partGrid.set(k, []).get(k)).push(b); }
  for (const b of blds) if (!b.isPart) {
    const cx = Math.floor(b.c[0] / 50), cz = Math.floor(b.c[1] / 50);
    outer: for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const p of partGrid.get((cx + i) + ',' + (cz + j)) || [])
      if (inside(p.c, b.ring)) { b.skip = true; break outer; }
  }
  const PALETTE = { brick: [0.42, 0.2, 0.15], brownstone: [0.33, 0.22, 0.17], limestone: [0.62, 0.58, 0.5], glass: [0.33, 0.4, 0.48], stone: [0.55, 0.53, 0.5],
    concrete: [0.5, 0.49, 0.46], metal: [0.5, 0.54, 0.57], clapboard: [0.62, 0.6, 0.53], plaster: [0.64, 0.58, 0.48] };
  const tiles = new Map(), kept = [], vacant = [];
  const known = MAPS[opts.district] ? builtOf(opts.district, convert) : [];
  for (const b of blds) {
    yield;
    if (b.h === 0) { if (!b.skip) { rand(); rand(); vacant.push({ id: b.id, c: b.c }); } continue; }   // a hero stands here (aerial/index.js claim): keep the random sequence
    if (b.skip || b.ring.length < 4 || b.h <= 0.5) continue;
    const pick = rand();
    const styled = h => h > 60 ? 'glass' : h > 25 ? 'stone' : pick < 0.5 ? 'brick' : pick < 0.85 ? 'brownstone' : 'limestone';
    b.style = styled(b.before && b.h <= 42 ? b.before.h : b.h);
    if (b.before) b.before.style = styled(b.before.h);
    for (const [p, style, brick] of known) if (inside(p, b.ring)) Object.assign(b, { style, brick });      // North End shops whose brick or stone is known from photographs
    if (FACADES && facadeKept(opts.district || 'backbay', b.id)) {   // ?facades=data, or a kept cluster: the wall from the map's material and colour tags (js/facade-data.js). The two draws above and below stay, so nothing else moves.
      const key = opts.district || 'backbay', want = facadeFrom(b, key, Math.abs(area(b.ring)), b.style);
      b.styleDice = b.style;
      if (!KEEP.has(key)) b.facadeVary = true;   // every mid-rise block here gets lit, reflective glass (js/aerial/fabric.js vary)
      if (want) {
        const keep = KEEP.has(key) && !(FACADES === 'data-all' && want.strong);   // Back Bay and Beacon Hill stay as drawn unless data-all and the tag says so
        if (keep) b.facadeWould = want;
        else { Object.assign(b, { style: want.style, kit: want.kit, fam: want.fam, wood: want.wood, tint: want.tint, facadeTag: want.tag, facadeWhy: want.why }); }
      }
    }
    Object.assign(b, dormitory(opts.district, b));
    if (southTerrace(opts.district,b,Math.abs(area(b.ring))) && !b.wood && !b.kit) {
      b.terrace=true; b.style='brick'; b.roof=3;
    }
    const base = PALETTE[b.style], j = 0.9 + rand() * 0.2;
    const col = base.map(c => Math.min(1, c * j));
    const tk = Math.floor(b.c[0] / 100) + ',' + Math.floor(b.c[1] / 100);
    if (!b.sealed && !tiles.has(tk)) tiles.set(tk, new GB(true));
    b.look = opts.looks?.get(b.id);
    if (b.through) b.now = remade(b);
    const gb = b.sealed || b.look || b.now ? new GB(true) : tiles.get(tk), ring = b.ring, ccw = area(ring) > 0;
    const y0 = SIDEWALK_Y + b.minH, y1 = SIDEWALK_Y + b.h;
    b.edges = [];
    let u = 0;
    for (let i = 0; i < ring.length - 1; i++) {
      const p0 = ring[i], p1 = ring[i + 1], d = sub(p1, p0), l = len(d);
      if (l < 0.05) continue;
      const out = norm(ccw ? [d[1], -d[0]] : [-d[1], d[0]]);
      const a = gb.v(p0[0], y0, p0[1], out[0], 0, out[1], u, y0, col), bb = gb.v(p1[0], y0, p1[1], out[0], 0, out[1], u + l, y0, col);
      const c2 = gb.v(p1[0], y1, p1[1], out[0], 0, out[1], u + l, y1, col), d2 = gb.v(p0[0], y1, p0[1], out[0], 0, out[1], u, y1, col);
      gb.quad(a, bb, c2, d2, out[0], 0, out[1]);
      b.edges.push({ p0, p1, out, l });
      u += l;
    }
    const open = ring.slice(0, -1), v2 = open.map(p => new THREE.Vector2(p[0], p[1]));
    const roofCol = col.map(c => c * 0.75);
    const idx = open.map(p => gb.v(p[0], y1, p[1], 0, 1, 0, p[0], p[1], roofCol));
    for (const t of THREE.ShapeUtils.triangulateShape(v2, [])) gb.tri(idx[t[0]], idx[t[1]], idx[t[2]], 0, 1, 0);
    if (b.now || b.look && !b.look.gone && !b.sealed) {
      const L = b.now ? { ...b.now, here: b.now.ring, tone: col } : b.look, to = tiles.get(tk), way = area(L.here) > 0, tint = L.tone, dark = tint.map(c => c * .75), a0 = SIDEWALK_Y + L.minH, a1 = SIDEWALK_Y + L.h;
      let s = 0;
      for (let i = 0; i < L.here.length - 1; i++) {
        const p = L.here[i], q = L.here[i + 1], d = sub(q, p), l = len(d);
        if (l < .05) continue;
        const o = norm(way ? [d[1], -d[0]] : [-d[1], d[0]]), at = (r, y, w) => to.v(r[0], y, r[1], o[0], 0, o[1], w, y, tint);
        to.quad(at(p, a0, s), at(q, a0, s + l), at(q, a1, s + l), at(p, a1, s), o[0], 0, o[1]);
        s += l;
      }
      const flat = L.here.slice(0, -1), top = flat.map(p => to.v(p[0], a1, p[1], 0, 1, 0, p[0], p[1], dark));
      for (const t of THREE.ShapeUtils.triangulateShape(flat.map(p => new THREE.Vector2(...p)), [])) to.tri(top[t[0]], top[t[1]], top[t[2]], 0, 1, 0);
    }
    b.tone = col;
    kept.push(b);
  }
  const buildingGroup = new THREE.Group(); buildingGroup.name = 'buildings';
  const open = new Map(), under = new GB(true);
  for (const b of kept) if (b.through) {
    const tk = Math.floor(b.c[0] / 100) + ',' + Math.floor(b.c[1] / 100);
    (open.get(tk) || open.set(tk, []).get(tk)).push(b.through);
    lining(under, b, SIDEWALK_Y);
  }
  if (!under.empty) { const m = new THREE.Mesh(under.geo(), M.building); m.name = 'passages'; m.castShadow = m.receiveShadow = true; group.add(m); }
  for (const [tk, gb] of tiles) {
    const m = new THREE.Mesh(carve(THREE, gb.geo(), open.get(tk) || [], SIDEWALK_Y), M.building); m.name = 'bld-' + tk; m.castShadow = m.receiveShadow = true;
    buildingGroup.add(m);
    yield;
  }
  group.add(buildingGroup);

  // ---------- spatial hashes: road centrelines and building edges ----------
  const { footprints, shutNow, nearestRoadPoint, mapRoads, collide, moveWalker, ejectWalker, buildingAt, pavementY, addObstacle, edgeHash, junctionOf } = yield* streetQueries(pieces, junctions, kept, street);

  // street-facing walls, for the facade pass (S3)
  const facades = [];
  for (const b of kept) for (const e of b.edges) {
    yield;
    if (e.l < 3) continue;
    const mid = mul(add(e.p0, e.p1), 0.5);
    const inner = nearestRoadPoint(mid[0] + e.out[0] * 2, mid[1] + e.out[1] * 2);
    const r = opts.edgeRoad?.(mid, e.out, inner) || inner;
    if (!r || r.type === 'service' || r.dist > 18 + r.width / 2) continue;
    const toRoad = norm(sub([r.x, r.z], mid));
    if (dot(toRoad, e.out) < 0.6) continue;
    facades.push({ building: b.id, sealed: b.sealed, p0: e.p0, p1: e.p1, out: e.out, length: e.l, height: b.h, levels: b.levels, style: b.style, road: r.name, roadDist: r.dist, width: r.width });
  }

  // ---------- minimap ----------
  function minimap(mPerPx = 2) {
    const x0 = bounds.x0, z0 = bounds.z0, W = Math.ceil((bounds.x1 - x0) / mPerPx), H = Math.ceil((bounds.z1 - z0) / mPerPx);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), P = (x, z) => [(x - x0) / mPerPx, (z - z0) / mPerPx];
    g.fillStyle = '#1b1d22'; g.fillRect(0, 0, W, H);
    const fillRing = (flat, col) => { g.beginPath(); for (let i = 0; i < flat.length; i += 2) g[i ? 'lineTo' : 'moveTo'](...P(flat[i], flat[i + 1])); g.fillStyle = col; g.fill(); };
    B.river.forEach(r => fillRing(r, '#21405a'));
    B.parks.forEach(([, , r]) => fillRing(r, '#2c4a2a'));
    B.water.forEach(r => fillRing(r, '#21405a'));
    kept.forEach(b => fillRing(b.ring.flat(), '#30333a'));
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const pc of pieces) {
      g.beginPath(); pc.line.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(p[0], p[1])));
      g.strokeStyle = pc.service ? '#4a4d55' : '#8a8f9a'; g.lineWidth = Math.max(1, pc.w / mPerPx); g.stroke();
    }
    return { canvas: cv, x0, z0, mPerPx };
  }

  // ---------- helpers for spawn and route ----------
  function streetPoint(name, along) { // point on the named street nearest the line x = along (N-S street) or z = along (E-W)
    let best = null;
    for (const pc of pieces) if (pc.name === name) for (let i = 0; i < pc.line.length - 1; i++) {
      const a = pc.line[i], b = pc.line[i + 1], ew = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
      const c0 = ew ? a[0] : a[1], c1 = ew ? b[0] : b[1];
      if ((along - c0) * (along - c1) > 0) continue;
      const t = (along - c0) / ((c1 - c0) || 1), q = add(a, mul(sub(b, a), t));
      if (!best || pc.w > best.width) best = { x: q[0], z: q[1], dir: norm(sub(b, a)), width: pc.w, oneway: pc.oneway };
    }
    return best;
  }
  function routeLoop(corners, step = 8) { // corners: [[streetA, streetB], ...] in driving order
    const P = corners.map(([a, b]) => junctionOf(a, b)).filter(Boolean);
    const out = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b.x - a.x, b.z - a.z), name = corners[(i + 1) % corners.length][0];
      for (let s = 0; s < L; s += step) {
        const x = a.x + (b.x - a.x) * s / L, z = a.z + (b.z - a.z) * s / L;
        const r = nearestRoadPoint(x, z, corners[i][1] === name ? name : undefined) || nearestRoadPoint(x, z);
        out.push({ x: r.x, z: r.z });
      }
    }
    return out;
  }

  return {
    group, buildingGroup, bounds, materials: M, footprints, openUp(more) { if (more) shutNow.push(more); else for (const o of shutNow) o.minH = 99; },
    pieces, junctions, buildings: kept, vacant, facades,
    nearestRoadPoint, mapRoads, collide, moveWalker, ejectWalker, buildingAt, pavementY, street, addObstacle, minimap, streetPoint, junctionOf, routeLoop, overpass, horizon, edgeHash,
    stats: { pieces: pieces.length, junctions: junctions.length, buildings: kept.length, facades: facades.length, tiles: tiles.size },
  };
}

// Flight-only context. Share one compact vector extract across districts. Walking
// loads no additional data and none of these shapes enter the collision grid.
let horizonData;
function flightContext(T, B, opts, group, ground) {
  const [lat, lon] = B.meta.origin;
  const dx = (lon + 71.0654) * 111320 * Math.cos(42.3554 * Math.PI / 180);
  const dz = (42.3554 - lat) * 110540;
  const angle = B.meta.rotationDeg * Math.PI / 180, c = Math.cos(angle), s = Math.sin(angle);
  const context = new T.Group();
  context.name = 'Distant Boston';
  group.add(context);
  let requested = false, released = false;
  const lift = {value:0}, sea = {value:0}, street = {value:0}, outer = new Map();
  context.userData.outer = outer;   // horizon boxes by district, so js/aerial/stitch.js can swap them for real buildings
  const brick = ground.material.color.clone(), worn = new T.Color('#79756c');
  ground.geometry.addEventListener('dispose', () => { released = true; });
  ground.onBeforeRender = (renderer, scene, camera) => {
    const at = ground.matrixWorld.elements, p = { x: camera.position.x - at[12], z: camera.position.z - at[14] }, y = camera.position.y - (opts.elevation?.(p.x,p.z) || 0);
    // Low over the harbour or past the edge there is no brick to stand on: show the real coast there too.
    const away = MAPS[opts.district] ? 1 - T.MathUtils.smoothstep(margin(MAPS[opts.district], p.x, p.z), 0, 80) : 0;
    // Beyond the district's own map the far water is the only water there is, so it shows at any flying height.
    sea.value = T.MathUtils.smoothstep(y, 2.6, 5);
    lift.value = Math.max(T.MathUtils.smoothstep(y, 5, 36), away * T.MathUtils.smoothstep(y, 2.6, 5));
    // From the air, brick sidewalks between the mapped roads average out to worn concrete.
    ground.material.color.lerpColors(brick, worn, lift.value);
    // Near the edge of the map, the blocks no district maps (the corners between the boxes) stand up from the street too.
    const reach = opts.mobile ? 420 : 700;
    street.value = MAPS[opts.district] ? 1 - T.MathUtils.smoothstep(margin(MAPS[opts.district], p.x, p.z), reach - 250, reach) : 0;
    context.visible = !context.userData.shut && (sea.value > 0 || street.value > 0);
    for (const o of context.children) if (o.name !== 'Outer coast and roads') o.visible = lift.value > 0 || street.value > 0 && o.userData.open;
    if (!context.visible || requested) return;
    horizon(() => 6);
  };
  // The roads, coast and far blocks are drawn a few milliseconds a frame (js/steps.js), so the frame that first needs
  // them does not stall. walk.js starts this ahead, with its own budget, for a district it builds near the edge.
  // moving(): is there a view on screen to keep smooth? Behind the loading screen the drawing goes to the card in one go,
  // which is several times quicker.
  let job;
  function horizon(budget, moving = () => true) {
    requested = true;
    return job ??= pace((function* () {
      horizonData ??= fetch(new URL('../data/horizon.bin', import.meta.url)).then(r => {
        if (!r.ok) throw Error('Flight context: ' + r.status);
        return r.arrayBuffer();
      });
      const bytes = yield horizonData;
      if (!released) yield* build(bytes, moving);
    })(), budget).catch(error => {
      horizonData = undefined;
      console.warn(error);
    });
  }
  return horizon;   // build() below is hoisted

  function* build(bytes, moving) {
    // Rasterise the roads and coast once. X/Z are rotated into the district's
    // own metre frame, including the Commonwealth Avenue grid in Back Bay.
    const canvas = document.createElement('canvas');
    const size = canvas.width = canvas.height = opts.mobile ? 1024 : 4096;
    const pen = canvas.getContext('2d'), span = opts.mobile ? 7800 : 21600;
    // Copying a pixel of the canvas out makes the browser draw what is queued so far, and wait for it: the hundreds of
    // thousands of shapes below then reach the graphics card a piece at a time, not in one stall that holds up the screen.
    // The picture is the same to the last pixel (checked against a canvas drawn in one go).
    const tap = document.createElement('canvas').getContext('2d'), flush = () => { if (!moving()) return; tap.drawImage(canvas, 0, 0, 1, 1, 0, 0, 1, 1); tap.getImageData(0, 0, 1, 1); };
    tap.canvas.width = tap.canvas.height = 1;
    const extent=span*.5, boxReach=opts.mobile?3200:9800;
    pen.translate(size/2,size/2);
    pen.scale(size/span,size/span);
    pen.fillStyle = '#858684';
    pen.fillRect(-span/2,-span/2,span,span);
    const view = new DataView(bytes), count = view.getUint32(0,true);
    const layers = new Map();
    let k = 4;
    for (let i=0; i<count; ++i) {
      const kind = view.getUint16(k,true), n = view.getUint16(k+2,true);
      k += 4;
      if (!layers.has(kind)) layers.set(kind,[]);
      const runs = layers.get(kind);
      if (!runs.length || kind >= 3 && runs.at(-1).points > 1500) runs.push({ path: new Path2D(), points: 0 });
      const { path } = runs.at(-1);
      runs.at(-1).points += n;
      for (let j=0,u,v; j<n; ++j,k+=4) {
        const E = view.getInt16(k,true), S = view.getInt16(k+2,true), e = E-dx, z = S-dz;
        // The bridges stand as bridges (aerial/bridges.js): no road on the water under them.
        if (j && kind >= 3) for (let m=Math.ceil(Math.hypot(E-u,S-v)/10), i=1, up=false; i<=m; i++) {
          const a=u+(E-u)*i/m, b=v+(S-v)*i/m, on=bridged(a,b);
          if (on || up) path.moveTo(c*(a-dx)-s*(b-dz),s*(a-dx)+c*(b-dz));
          else if (i<m && bridged(u+(E-u)*(i+1)/m,v+(S-v)*(i+1)/m)) path.lineTo(c*(a-dx)-s*(b-dz),s*(a-dx)+c*(b-dz));
          up=on;
        }
        u=E; v=S;
        path[j?'lineTo':'moveTo'](c*e-s*z,s*e+c*z);
      }
      if (kind < 3) path.closePath();
      if (i % 100 === 99) yield;
    }
    yield;
    // Open the atlas over the whole mapped district, feathered at the edge, so its own lit and
    // shadowed ground shows from the air.
    // Parks, then water over the parks that reach into it, then the islands in that water.
    for (const [kind,colour] of [[2,'#4b622e'],[0,'#175676'],[1,'#4b622e']]) {
      pen.fillStyle=colour;
      if (layers.has(kind)) pen.fill(layers.get(kind)[0].path);
      flush(); yield;
    }
    const area=(gap,path=new Path2D())=>{corners(opts.district,gap).forEach((p,i)=>path[i?'lineTo':'moveTo'](...p));path.closePath();return path;};
    pen.globalCompositeOperation = 'destination-out';
    for (let i=0;i<12;i++) {
      pen.globalAlpha=i===11?1:.2;
      pen.fill(area(70-i*6));
      flush(); yield;
    }
    pen.globalAlpha=1;
    pen.globalCompositeOperation='source-over';
    const outside=new Path2D();
    outside.rect(-span/2,-span/2,span,span); area(30,outside);
    pen.save(); pen.clip(outside,'evenodd');
    for (const [width,lines] of layers) if (width >= 3) {
      for (const { path } of lines) { pen.lineWidth = width+4; pen.strokeStyle = '#918d80'; pen.stroke(path); flush(); yield; }
      for (const { path } of lines) { pen.lineWidth = width; pen.strokeStyle = '#4a4b4c'; pen.stroke(path); flush(); yield; }
    }
    pen.restore();
    yield;
    const boxes=new Map(), matrix=new T.Matrix4();
    // A building across the map's edge is built in full here, so its far block must not stand around it.
    const edge=MAPS[opts.district], across=edge?B.buildings.map(b=>b[8]).filter(f=>{
      for(let i=0;i<f.length;i+=2)if(!within(edge,f[i],f[i+1]))return true;return false;}):[];
    const built=(x,z,long)=>across.some(f=>{
      let hit=false,u=0,v=0;const n=f.length/2-1;
      for(let i=0,j=f.length-2;i<f.length;j=i,i+=2){
        if(i<2*n){u+=f[i]/n;v+=f[i+1]/n;}
        if(f[i+1]>z!==f[j+1]>z&&x<(f[j]-f[i])*(z-f[i+1])/(f[j+1]-f[i+1])+f[i])hit=!hit;
      }
      return hit||Math.hypot(u-x,v-z)<Math.max(8,long*.12);
    });
    for (let n=0; k<bytes.byteLength; k+=8) {
      if (++n % 25 === 0) { if (n % 1500 === 0) flush(); yield; }
      if (released) return;
      const e=view.getInt16(k,true)-dx, south=view.getInt16(k+2,true)-dz;
      const x=c*e-s*south,z=s*e+c*south;
      if (within(MAPS[opts.district],x,z,-6)) continue;
      if (opts.cleared?.(x,z)) continue;
      const r2=x*x+z*z;
      if (r2>extent*extent) continue;
      const w=view.getUint8(k+4),d=view.getUint8(k+5),h=view.getUint8(k+6);
      if (!w || !d || !h || (r2<2200**2 && built(x,z,Math.max(w,d)))) continue;
      const a=angle+view.getUint8(k+7)*Math.PI/255;
      pen.save(); pen.translate(x,z); pen.rotate(a);
      // Keep a footprint and a low-sun shadow even when the house is subpixel.
      const shade=Math.min(h*1.3,35);
      pen.fillStyle='#50545a';
      pen.fillRect(-w*.56+shade*Math.cos(a+.34),-d*.56-shade*Math.sin(a+.34),w*1.12,d*1.12);
      pen.fillStyle=h>19?'#b5b6b6':(k&8)?'#979a9e':'#75777c';
      pen.fillRect(-w*.5,-d*.5,w,d);
      pen.restore();
      if (r2>boxReach*boxReach || opts.far?.()) continue;   // the far city (js/aerial/far.js) stands there instead
      if (opts.mobile ? w*d<125 && r2>1350**2 : r2>3600**2 && h<24 && w*d<.034*Math.sqrt(r2)) continue;
      const home=owner(opts.district,x,z);
      (boxes.get(home)||boxes.set(home,[]).get(home)).push([x,z,w,d,h,a]);
    }
    flush(); yield;
    const map = new T.CanvasTexture(canvas);
    map.flipY = false;
    map.anisotropy=opts.mobile?1:4;share(map);
    // Both sides of the district cut use the same water program and clock.
    const river=opts.materials.river;
    // The district's ground sheet runs on under the far water, 0.75 m too high. Lay the real water level
    // over it, or hulls and docks sink. Hills keep their own ground.
    const level=!opts.elevation;
    const plane = new T.Mesh(new T.PlaneGeometry(96000,96000).rotateX(-Math.PI/2),
      new T.ShaderMaterial({
        uniforms:{...river.uniforms,atlas:{value:map},atlasSpan:{value:span},lift,sea,uNight:SURF_U.uNight},depthWrite:level,depthFunc:level?T.AlwaysDepth:T.LessEqualDepth,
        ...(level?{}:{stencilWrite:true,stencilRef:8,stencilWriteMask:8,stencilZPass:T.ReplaceStencilOp}),
        defines:level?{LEVEL:1}:{},
        blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
        vertexShader:`varying vec3 p; varying vec2 far, inSight;
          void main(){p=position-vec3(0.,.6,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);far=gl_Position.zw;gl_Position=gl_Position.xyww;
            float over=max(1.,cameraPosition.y+.6);inSight=vec2(-projectionMatrix[2][2],projectionMatrix[3][2]*over/((over-.85)*.5));}`,
        fragmentShader:`#define main distantWater
          ${river.fragmentShader}
          #undef main
          uniform sampler2D atlas; uniform float atlasSpan; uniform float lift; uniform float sea; uniform float uNight; varying vec2 far, inSight;
          void main(){
            vec2 xz=p.xz;
            // No radial warp: roads and shorelines stay aligned with the
            // instances right to the edge of the surveyed map.
            float radius=length(xz)/atlasSpan;
            vec4 tile=texture2D(atlas,xz/atlasSpan+.5);
            float rim=smoothstep(.435,.499,radius);
            vec3 ground=tile.rgb*tile.rgb*.83;
            vec3 edge=vec3(.167,.209,.258);
            // The picture holds daylight colours; by night only the moon and the sky light it.
            gl_FragColor=vec4(mix(ground,edge,rim)*mix(vec3(1.),vec3(.085,.11,.19),uNight),1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            bool wet=tile.b-tile.r>.10;
            #ifdef WET
              if(!wet)discard;
            #endif
            if(wet){
              vec3 base=gl_FragColor.rgb;
              distantWater();
              gl_FragColor.rgb=mix(gl_FragColor.rgb,base,rim);
            }
            gl_FragColor.a=(wet?max(lift,sea):lift)*max(tile.a,rim);
            #ifdef LEVEL
              if(gl_FragColor.a<.01)discard;
              gl_FragDepth=clamp(far.x/far.y*.5+.5,0.,1.);
            #else
              gl_FragDepth=min(.99999,(inSight.x+inSight.y*gl_FragCoord.w)*.5+.5);
            #endif
          }`
      }));
    plane.name='Outer coast and roads';
    plane.material.contextMap=map; // included in district disposal
    plane.renderOrder=-5.5;
    plane.frustumCulled=false;
    context.add(plane);
    if (!level) {
      // Over hills the land part must not touch depth, so the water gets a pass of its own.
      const wet = plane.clone();
      wet.material = plane.material.clone();
      wet.material.uniforms = plane.material.uniforms;
      Object.assign(wet.material, {defines:{LEVEL:1,WET:1},depthWrite:true,depthFunc:T.AlwaysDepth,stencilRef:8,stencilFuncMask:8,stencilWriteMask:0,stencilFunc:T.EqualStencilFunc});
      wet.renderOrder = -5.4;
      context.add(wet);
    }

    // One instanced draw. Sub-pixel windows resolve to a continuous midtone.
    const block=new T.BoxGeometry(), blocks=new T.ShaderMaterial({
      uniforms:{lift,street,reach:{value:opts.mobile?new T.Vector2(1940,2240):new T.Vector2(8800,10400)}},
      vertexShader:`uniform float lift; uniform float street; uniform vec2 reach; varying vec3 facade; varying vec3 tint;
        void main(){
          vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
          vec3 n=normalize(mat3(instanceMatrix)*normal);
          float d=length(p.xz-cameraPosition.xz);
          p.y*=lift*(1.-smoothstep(reach.x,reach.y,d));
          #ifdef OPEN
            p.y=max(p.y,(instanceMatrix*vec4(position,1.)).y*street*(1.-smoothstep(reach.x*.24,reach.x*.32,d)));
          #endif
          float seed=fract(dot(instanceMatrix[3].xz,vec2(.285,.721)));
          tint=mix(vec3(.179,.118,.103),vec3(.42,.401,.39),seed);
          float lit=max(0.,dot(n,normalize(vec3(-.942,.384,.336))));
          tint*=vec3(.43,.5,.61)+lit*vec3(1.12,.95,.78);
          if(n.y>.5)tint=mix(vec3(.071,.078,.09),vec3(.49,.5,.51),seed);
          tint=mix(tint,vec3(.21,.24,.285),.105*smoothstep(1800.,9200.,d));
          facade=vec3(dot(p.xz,vec2(n.z,-n.x))/2.8,p.y/3.5,n.y);
          // Compress only depth beyond the detailed tiles. Scaling all
          // three eye coordinates together preserves screen size and bearing.
          vec4 eye=viewMatrix*vec4(p,1.);
          float excess=max(0.,-eye.z-3200.);
          eye.xyz*=(3200.+excess/(1.+excess/1320.))/(3200.+excess);
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader:`varying vec3 facade; varying vec3 tint;
        void main(){
          vec2 px=fwidth(facade.xy);
          vec2 pane=1.-smoothstep(vec2(.3)-px*.5,vec2(.3)+px*.5+.001,abs(fract(facade.xy)-.5));
          float windowArea=mix(pane.x*pane.y,.36,smoothstep(.25,.95,max(px.x,px.y)));
          gl_FragColor=vec4(mix(tint,vec3(.032,.054,.068),windowArea*(1.-abs(facade.z))),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const open=blocks.clone();
    Object.assign(open.uniforms,{lift,street,reach:blocks.uniforms.reach});
    open.defines={OPEN:1};
    for (const [home,list] of boxes) {
      const mesh=new T.InstancedMesh(block,home?blocks:open,list.length);
      mesh.userData.open=!home;
      mesh.name='Outer blocks'; mesh.frustumCulled=false;
      list.forEach(([x,z,w,d,h,a],i) => {
        const u=Math.cos(a),v=Math.sin(a);
        matrix.set(u*w,0,-v*d,x, 0,h,0,h/2, v*w,0,u*d,z, 0,0,0,1);
        mesh.setMatrixAt(i,matrix);
      });
      outer.set(home,mesh);
      context.add(mesh);
    }
  }
}

export function* streetQueries(pieces, junctions, kept, street) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, s) => [a[0] * s, a[1] * s];
  const len = a => Math.hypot(a[0], a[1]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const key = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
  const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
  const area = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return a / 2; };
  const RC = 25, roadHash = new Map();
  const mapRoads = () => { roadHash.clear(); pieces.forEach((pc, pi) => {
    for (let i = 0; i < pc.line.length - 1; i++) {
      const a = pc.line[i], b = pc.line[i + 1];
      for (let x = Math.floor(Math.min(a[0], b[0]) / RC); x <= Math.floor(Math.max(a[0], b[0]) / RC); x++)
        for (let z = Math.floor(Math.min(a[1], b[1]) / RC); z <= Math.floor(Math.max(a[1], b[1]) / RC); z++) {
          const k = x * 65536 + z; (roadHash.get(k) || roadHash.set(k, []).get(k)).push([pi, i]);
        }
    }
  }); };
  mapRoads();
  function nearestRoadPoint(x, z, nameFilter) {
    let best = -1, side = 0, along = 0, bd = Infinity;
    for (let r = 0; r <= 8 && (best < 0 || bd > (r - 1) * RC); r++) {
      const cx = Math.floor(x / RC), cz = Math.floor(z / RC);
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
        const cell = roadHash.get((cx + i) * 65536 + cz + j);
        if (cell) for (let n = 0; n < cell.length; n++) {
          const pi = cell[n][0], si = cell[n][1], pc = pieces[pi];
          if (nameFilter && pc.name !== nameFilter) continue;
          const a = pc.line[si], b = pc.line[si + 1], ux = b[0] - a[0], uz = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / ((ux * ux + uz * uz) || 1)));
          const d = Math.hypot(x - (a[0] + ux * t), z - (a[1] + uz * t));
          if (d < bd) { bd = d; best = pi; side = si; along = t; }
        }
      }
    }
    if (best < 0) return null;
    const pc = pieces[best], a = pc.line[side], ab = sub(pc.line[side + 1], a), q = add(a, mul(ab, along)), dir = norm(ab);
    return { x: q[0], z: q[1], dist: bd, dir, name: pc.name, width: pc.w, oneway: pc.oneway, type: pc.type, heading: Math.atan2(dir[0], -dir[1]) };
  }
  yield;
  const EC = 20, edgeHash = new Map(), frameOf = ring => { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x0, x1, z0, z1 }; }, frames = new Map();
  const outward = ring => { const ccw = area(ring) > 0; return ring.slice(1).flatMap((p1, i) => { const p0 = ring[i], d = sub(p1, p0), l = len(d); return l < .05 ? [] : [{ p0, p1, out: norm(ccw ? [d[1], -d[0]] : [-d[1], d[0]]), l }]; }); };
  const solids = kept.slice(), footprints = [], shutNow = [];
  for (const b of kept) if (b.through) { const old = Object.create(b, { minH: { value: b.minH, writable: true } }), now = blocks(b, outward); solids[solids.indexOf(b)] = old; solids.push(...now); shutNow.push(old); footprints.push(...now); } else footprints.push(b);
  for (const b of solids) b.edges ??= outward(b.ring);
  solids.forEach(b => b.edges.forEach(e => {
    for (let x = Math.floor(Math.min(e.p0[0], e.p1[0]) / EC); x <= Math.floor(Math.max(e.p0[0], e.p1[0]) / EC); x++)
      for (let z = Math.floor(Math.min(e.p0[1], e.p1[1]) / EC); z <= Math.floor(Math.max(e.p0[1], e.p1[1]) / EC); z++) {
        const k = x * 65536 + z; (edgeHash.get(k) || edgeHash.set(k, []).get(k)).push([b, e, frames.get(b) || frames.set(b, frameOf(b.ring)).get(b)]);
      }
  }));
  // Footprints by cell. The walker starts outside every solid and moveWalker keeps it there, but a spawn,
  // a district crossing or a teleport can set it down inside one. Wall faces point outward and are culled from
  // inside, so the view from there is windows, lintels and jambs hanging in the air with no wall behind them.
  yield;
  const bldHash = new Map();
  for (const b of solids) {
    if (b.minH > 1.9) continue;   // overhangs and bridges: the walker passes under them
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of b.ring) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
    for (let x = Math.floor(x0 / EC); x <= Math.floor(x1 / EC); x++)
      for (let z = Math.floor(z0 / EC); z <= Math.floor(z1 / EC); z++) { const k = x * 65536 + z; (bldHash.get(k) || bldHash.set(k, []).get(k)).push(b); }
  }
  function buildingAt(x, z) {
    for (const b of bldHash.get(Math.floor(x / EC) * 65536 + Math.floor(z / EC)) || []) if (b.minH < 9 && inside([x, z], b.ring)) return b;
    return null;
  }
  // Put a walker that stands inside a building on the nearest open ground: for every wall near (its own and its
  // neighbours', since row houses share walls) take the closest spot just outside it, and keep the nearest one that
  // is outside every footprint. A walker who is outside every footprint is never touched. Returns true if it moved.
  function ejectWalker(state, radius = .31) {
    let x = state.x, z = state.z, moved = false;
    if (buildingAt(x, z)) {
      const near = new Set(), cx = Math.floor(x / EC), cz = Math.floor(z / EC);
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) for (const b of bldHash.get((cx + i) * 65536 + cz + j) || []) near.add(b);
      const cands = [];
      for (const b of near) for (const e of b.edges) {
        const ab = sub(e.p1, e.p0), t = Math.max(0, Math.min(1, dot(sub([x, z], e.p0), ab) / (dot(ab, ab) || 1))), q = add(e.p0, mul(ab, t));
        cands.push([len(sub([x, z], q)), q[0] + e.out[0] * (radius + .05), q[1] + e.out[1] * (radius + .05)]);
      }
      cands.sort((p, q) => p[0] - q[0]);
      for (const c of cands) if (!buildingAt(c[1], c[2])) { x = c[1]; z = c[2]; moved = true; break; }
    }
    if (moved) {   // then clear of the stoops, fences and bays in front of that wall
      const c = collide(x, z, radius);
      if (c.hit && !buildingAt(c.x, c.z)) { x = c.x; z = c.z; }
    }
    if (moved) { state.x = x; state.z = z; }
    return moved;
  }
  // push a circle (x, z, r) out of building walls; returns {x, z, hit, nx, nz}
  function holds(x, z, ring) {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i], b = ring[j];
      if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function collide(x, z, r, smash) {
    let px = x, pz = z, sx = 0, sz = 0, hit = false, last = null, within = false;
    for (let iter = 0; iter < 3; iter++) {
      const cx = Math.floor(px / EC), cz = Math.floor(pz / EC);
      let moved = false;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const cell = edgeHash.get((cx + i) * 65536 + cz + j);
        if (!cell) continue;
        for (let k = 0, n = cell.length; k < n; k++) {
          const b = cell[k][0], e = cell[k][1], f0 = cell[k][2];
          if (b.minH > 2.5 || b.broken || b.ghost && smash) continue;
          const ax = e.p0[0], az = e.p0[1], ux = e.p1[0] - ax, uz = e.p1[1] - az;
          const t = Math.max(0, Math.min(1, ((px - ax) * ux + (pz - az) * uz) / ((ux * ux + uz * uz) || 1)));
          const dx = px - (ax + ux * t), dz = pz - (az + uz * t), far = dx * dx + dz * dz;
          if (b !== last) { last = b; within = px >= f0.x0 && px <= f0.x1 && pz >= f0.z0 && pz <= f0.z1 && holds(px, pz, b.ring); }
          const inBld = within;
          if (!inBld && far > (r + .01) * (r + .01)) continue;
          const d = Math.hypot(dx, dz);
          if (!inBld && !(d < r)) continue;
          if (b.breakable && smash) { b.broken = true; smash(b); continue; }
          const wall = inBld || !(d > 1e-6), f = 1 / d, nx = wall ? e.out[0] : dx * f, nz = wall ? e.out[1] : dz * f;
          const push = inBld ? d + r : r - d;
          if (inBld && d > 6) continue;
          px += nx * push; pz += nz * push; sx += nx; sz += nz; hit = moved = true; last = null;
        }
      }
      if (!moved) break;
    }
    const l = Math.hypot(sx, sz) || 1;
    return { x: px, z: pz, hit, nx: sx / l, nz: sz / l };
  }

  // A short walking step starts outside solids. Resolve against nearby segments,
  // never teleport across a concave polygon or allocate vectors in the input loop.
  function moveWalker(state, dx, dz, radius = .31) {
    let x = state.x + dx, z = state.z + dz;
    for (let pass = 0; pass < 3; ++pass) {
      let hit = false;
      const cx = Math.floor(x/EC), cz = Math.floor(z/EC);
      for (let i = -1; i <= 1; ++i) for (let j = -1; j <= 1; ++j) {
        const cell = edgeHash.get((cx+i)*65536+cz+j);
        if (!cell) continue;
        for (let k = 0; k < cell.length; ++k) {
          if (cell[k][0].minH > 1.9 || cell[k][0].ghost || cell[k][0].broken) continue;   // ghost: ?facades=data keeps the old kit's footprint for placing street furniture only
          const e = cell[k][1], ax = e.p0[0], az = e.p0[1], ux = e.p1[0]-ax, uz = e.p1[1]-az;
          const t = Math.max(0, Math.min(1, ((x-ax)*ux + (z-az)*uz) / (ux*ux+uz*uz)));
          const vx = x-ax-ux*t, vz = z-az-uz*t, d2 = vx*vx + vz*vz;
          if (d2 >= radius*radius) continue;
          if (d2 < 1e-10) return;
          const push = radius / Math.sqrt(d2) - 1;
          x += vx*push; z += vz*push; hit = true;
        }
      }
      if (!hit) break;
    }
    if ((x-state.x)**2 + (z-state.z)**2 < .25) { state.x = x; state.z = z; }
  }
  function pavementY(x,z,ref) {
    return street.level(x, z, ref !== undefined);
  }

  // extra solid footprints (bays, stoops, fences); ring [[x,z],...] open or closed
  function addObstacle(ring) {
    const r = key(ring[0]) === key(ring[ring.length - 1]) ? ring : [...ring, ring[0]];
    const ccw = area(r) > 0, o = { minH: 0, ring: r, edges: [] }, frame = frameOf(r);
    for (let i = 0; i < r.length - 1; i++) {
      const p0 = r[i], p1 = r[i + 1], d = sub(p1, p0), l = len(d);
      if (l < 0.02) continue;
      o.edges.push({ p0, p1, out: norm(ccw ? [d[1], -d[0]] : [-d[1], d[0]]), l });
    }
    o.edges.forEach(e => {
      for (let x = Math.floor(Math.min(e.p0[0], e.p1[0]) / EC); x <= Math.floor(Math.max(e.p0[0], e.p1[0]) / EC); x++)
        for (let z = Math.floor(Math.min(e.p0[1], e.p1[1]) / EC); z <= Math.floor(Math.max(e.p0[1], e.p1[1]) / EC); z++) {
          const k = x * 65536 + z; (edgeHash.get(k) || edgeHash.set(k, []).get(k)).push([o, e, frame]);
        }
    });
    return o;
  }

  function junctionOf(nameA, nameB) {
    let best = null;
    for (const j of junctions) {
      const names = new Set(j.list.map(e => e.pc.name));
      if (names.has(nameA) && names.has(nameB)) {
        if (!best || j.list.length > best.n) best = { x: j.J[0], z: j.J[1], n: j.list.length };
      }
    }
    return best;
  }
  return { footprints, shutNow, nearestRoadPoint, mapRoads, collide, moveWalker, ejectWalker, buildingAt, pavementY, addObstacle, edgeHash, junctionOf };
}
