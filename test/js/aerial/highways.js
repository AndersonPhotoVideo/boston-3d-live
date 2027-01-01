// Raised motorways for flight: decks, barriers, lane markings and piers.
// Positions are civic metres; the group is placed like js/aerial/small.js.
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import { MAPS, convert } from './maps.js';
import { rng } from './kit.js';
import { RAMP, toST } from '../zakim-ramp.js';
import { roadDeck } from '../surfaces.js';
import { built } from './flyovers.js';
import { deck } from './decks.js';

const DECK = .28;
const ASPHALT = '#4a4b4c', MARK = '#d8d4c8', PIER = '#8a8782', GIRDER = '#86847d';

function rgb(T, hex) {
  const k = new T.Color(hex);
  return [k.r, k.g, k.b];
}

function GB(T) {
  const p = [], n = [], c = [], i = [];
  const add = (pos, norm, colour) => {
    const base = p.length / 3;
    for (let k = 0; k < 3; k++) { p.push(pos[k]); n.push(norm[k]); c.push(colour[k]); }
    return base;
  };
  const quad = (a, b, d, e, nx, ny, nz, colour) => {
    const A = add(a, [nx, ny, nz], colour), B = add(b, [nx, ny, nz], colour), D = add(d, [nx, ny, nz], colour), E = add(e, [nx, ny, nz], colour);
    i.push(A, B, D, A, D, E);
  };
  return {
    stripe(line, ys, lift, half, colour) {
      const off = offsets(line), P = (i, s) => [line[i][0] + off[i][0] * half * s, ys[i] + lift, line[i][1] + off[i][1] * half * s];
      for (let i = 0; i < line.length - 1; i++) quad(P(i, 1), P(i + 1, 1), P(i + 1, -1), P(i, -1), 0, 1, 0, colour);
    },
    // A deck with a real height at every point: road, girder sides, underside and kerb walls, mitred at the bends.
    deck(line, ys, half, colour, side) {
      const off = offsets(line), P = (i, s, y) => [line[i][0] + off[i][0] * half * s, ys[i] + y, line[i][1] + off[i][1] * half * s];
      const face = (a, b, d, e, N, col) => {           // wound so that it faces N
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        const dot = (u[1] * v[2] - u[2] * v[1]) * N[0] + (u[2] * v[0] - u[0] * v[2]) * N[1] + (u[0] * v[1] - u[1] * v[0]) * N[2];
        dot < 0 ? quad(a, e, d, b, ...N, col) : quad(a, b, d, e, ...N, col);
      };
      for (let i = 0; i < line.length - 1; i++) {
        const j = i + 1, low = Math.max(ys[i], ys[j]) > 1.6 ? -1.3 : -.1, n = off[i];
        face(P(i, -1, DECK), P(i, 1, DECK), P(j, 1, DECK), P(j, -1, DECK), [0, 1, 0], colour);
        if (low < -1) face(P(i, -1, low), P(i, 1, low), P(j, 1, low), P(j, -1, low), [0, -1, 0], side);
        for (const s of [-1, 1]) {
          face(P(i, s, low), P(j, s, low), P(j, s, DECK + .8), P(i, s, DECK + .8), [n[0] * s, 0, n[1] * s], side);
          face(P(i, s, DECK), P(j, s, DECK), P(j, s, DECK + .8), P(i, s, DECK + .8), [-n[0] * s, 0, -n[1] * s], side);
        }
      }
    },
    column(x, z, yTop, colour) {
      const r = yTop > 9 ? .28 + (yTop - 9) * .035 : .28, y0 = 0, ring = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
      for (let k = 0; k < 4; k++) {
        const a = ring[k], b = ring[(k + 1) % 4];
        quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yTop, b[1]], [a[0], yTop, a[1]], b[0] - a[0], 0, b[1] - a[1], colour);
      }
    },
    finish() {
      if (!p.length) return null;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      g.setIndex(i);
      return g;
    },
  };
}

// The Zakim's south approach and the O'Neill Tunnel portal are built as one grade in js/zakim-ramp.js. The mapped decks there
// (flat 4.8 m and -3.2 m steps) would float through it, so nothing is drawn inside that box: an above-ground deck that touches
// it is left out whole (its remainder would end in mid-air), a tunnel is cut at the box and runs on underground.
const BOX = RAMP.clip;
const st = (x, z) => toST(...convert('civic', 'zakim', x, z));
const inBox = (s, t) => s > BOX.s0 && s < BOX.s1 && t > BOX.t0 && t < BOX.t1;
function overBox(line) {
  const q = line.map(p => st(p[0], p[1]));
  if (q.some(([s, t]) => inBox(s, t))) return true;
  for (let i = 0; i < q.length - 1; i++) {   // a segment that crosses the box with both ends outside
    let a = 0, b = 1;
    const [s1, t1] = q[i], [s2, t2] = q[i + 1];
    for (const [p, d, lo, hi] of [[s1, s2 - s1, BOX.s0, BOX.s1], [t1, t2 - t1, BOX.t0, BOX.t1]]) {
      if (Math.abs(d) < 1e-9) { if (p <= lo || p >= hi) { a = 1; b = 0; } continue; }
      let u = (lo - p) / d, v = (hi - p) / d;
      if (u > v) [u, v] = [v, u];
      a = Math.max(a, u); b = Math.min(b, v);
    }
    if (a < b) return true;
  }
  return false;
}
// The pieces of a polyline outside the box.
function outside(line) {
  const out = [];
  let run = [];
  const flush = () => { if (run.length > 1) out.push(run); run = []; };
  const lerp = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  for (let i = 0; i < line.length - 1; i++) {
    const p = line[i], q = line[i + 1], [s1, t1] = st(...p), [s2, t2] = st(...q);
    let a = 0, b = 1;
    for (const [o, d, lo, hi] of [[s1, s2 - s1, BOX.s0, BOX.s1], [t1, t2 - t1, BOX.t0, BOX.t1]]) {
      if (Math.abs(d) < 1e-9) { if (o <= lo || o >= hi) { a = 1; b = 0; } continue; }
      let u = (lo - o) / d, v = (hi - o) / d;
      if (u > v) [u, v] = [v, u];
      a = Math.max(a, u); b = Math.min(b, v);
    }
    const inside = a < b;   // the stretch [a, b] of this segment lies in the box
    if (!inside) { if (!run.length) run.push(p); run.push(q); continue; }
    if (a > 0) { if (!run.length) run.push(p); run.push(lerp(p, q, a)); }
    flush();
    if (b < 1) run = [lerp(p, q, b), q];
  }
  flush();
  return out;
}

function unbuilt(line, ys) {
  const runs = [], common = p => convert('civic', 'common', p[0], p[1]);
  let run = null;
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)), at = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    const [e0, s0] = common(a), [e1, s1] = common(b), d = Math.hypot(e1 - e0, s1 - s0) || 1;
    for (let k = 0; k < n; k++) {
      const q = (k + .5) / n;
      if (built(e0 + (e1 - e0) * q, s0 + (s1 - s0) * q, (e1 - e0) / d, (s1 - s0) / d)) { run = null; continue; }
      if (!run) { run = { line: [at(k)], ys: [ys[i] + (ys[i + 1] - ys[i]) * k / n] }; runs.push(run); }
      else if (run.line.length > 1 && k > 0) { run.line.pop(); run.ys.pop(); }
      run.line.push(at(k + 1)); run.ys.push(ys[i] + (ys[i + 1] - ys[i]) * (k + 1) / n);
    }
  }
  return runs.filter(r => {
    const P = r.line, long = P.reduce((sum, p, i) => i ? sum + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0);
    return long > 30 || !P.some((p, i) => i && built(...common([(p[0] + P[i - 1][0]) / 2, (p[1] + P[i - 1][1]) / 2])));
  });
}

function offsets(line) {
  const o = [];
  for (let i = 0; i < line.length; i++) {
    const prev = line[Math.max(0, i - 1)], next = line[Math.min(line.length - 1, i + 1)];
    const tx = next[0] - prev[0], tz = next[1] - prev[1], L = Math.hypot(tx, tz) || 1;
    o.push([-tz / L, tx / L]);
  }
  return o;
}

function lanes(T, gb, line, ys, w, oneway) {
  const off = offsets(line);
  const lanesN = oneway ? Math.max(2, Math.round(w / 3.4)) : Math.max(3, Math.round(w / 3.2));
  const step = w / lanesN, mark = rgb(T, MARK);
  for (let lane = 1; lane < lanesN; lane++) {
    const d = -w / 2 + lane * step;
    const pts = line.map((p, i) => [p[0] + off[i][0] * d, p[1] + off[i][1] * d]);
    gb.stripe(pts, ys, DECK + .03, .09, mark);
  }
}

export async function createHighways(T, scene, { mobile, wire }) {
  const data = await fetch('data/highways.json').then(r => { if (!r.ok) throw new Error('highways.json'); return r.json(); });
  const root = new T.Group();
  root.name = 'Highways';
  const mat = roadDeck(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 }), ASPHALT);
  const deckG = GB(T), markG = GB(T), pierG = GB(T);
  const asphalt = rgb(T, ASPHALT), girder = rgb(T, GIRDER), pier = rgb(T, PIER);
  const rand = rng(5291);
  const dropped = [];   // above-ground decks left out around the Zakim approach, with their half widths
  for (const [yDeck, w, , fl, flat] of data.segs) {
    const whole = [];
    for (let i = 0; i < flat.length; i += 2) whole.push([flat[i], flat[i + 1]]);
    if (whole.length < 2 || [whole[0], whole.at(-1)].some(p => deck(...convert('civic', 'common', ...p)) !== null)) continue;
    let pieces = [whole];
    if (overBox(whole)) {
      if (!(fl & 4)) { dropped.push([whole, w / 2 + 3]); continue; }
      pieces = outside(whole);
    }
    for (const line of pieces) {
      // one height, or a real profile with a height at every point (_tools/highway_profiles.py); only tunnels are ever cut
      const heights = Array.isArray(yDeck) ? yDeck : line.map(() => yDeck);
      for (const { line: part, ys } of unbuilt(line, heights)) {
        deckG.deck(part, ys, w / 2, asphalt, girder);
        if (!mobile && w > 9) lanes(T, markG, part, ys, w, !!(fl & 1));
      }
    }
  }
  const nearDropped = (x, z) => dropped.some(([line, r]) => line.some((p, i) => {
    const q = line[i + 1];
    if (!q) return false;
    const dx = q[0] - p[0], dz = q[1] - p[1], L2 = dx * dx + dz * dz || 1;
    const u = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / L2));
    return Math.hypot(x - p[0] - dx * u, z - p[1] - dz * u) < r;
  }));
  for (const [x, z, yTop] of data.cols) {
    if (mobile && rand() < .5) continue;
    const [s, t] = st(x, z);
    if (inBox(s, t) || nearDropped(x, z) || built(...convert('civic', 'common', x, z))) continue;
    pierG.column(x, z, yTop - .1, pier);
  }
  const parts = [deckG.finish(), markG.finish(), pierG.finish()].filter(Boolean);
  if (parts.length) {
    const mesh = new T.Mesh(mergeGeometries(parts, false), mat);
    mesh.castShadow = !mobile;
    mesh.receiveShadow = true;
    root.add(mesh);
    wire(mesh);
  }
  scene.add(root);
  let at = null;
  const reach = mobile ? 2100 : 4200;
  return {
    root,
    enter(key) {
      at = key;
      const [x, z] = convert('civic', key, 0, 0);
      root.position.set(x, 0, z);
      root.rotation.y = MAPS.civic.angle - MAPS[key].angle;
      root.updateMatrixWorld(true);
    },
    update(camera, flying, lift) {
      if (!at) return;
      const [x, z] = convert(at, 'civic', camera.position.x, camera.position.z);
      root.visible = flying && lift > .08 && Math.hypot(x, z) < reach;
      root.scale.y = Math.max(.001, lift);
    },
  };
}