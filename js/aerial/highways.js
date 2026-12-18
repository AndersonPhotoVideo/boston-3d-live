// Raised motorways for flight: decks, barriers, lane markings and piers.
// Positions are civic metres; the group is placed like js/aerial/small.js.
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import { MAPS, convert } from './maps.js';
import { rng } from './kit.js';

const DECK = .28;
const ASPHALT = '#4a4b4c', EDGE = '#3a3a3c', MARK = '#d8d4c8', PIER = '#8a8782';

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
    ribbon(line, y0, y1, half, colour) {
      if (line.length < 2) return;
      for (let t = 0; t < line.length - 1; t++) {
        const a = line[t], b = line[t + 1], dx = b[0] - a[0], dz = b[1] - a[1];
        const nx = -dz / (Math.hypot(dx, dz) || 1) * half, nz = dx / (Math.hypot(dx, dz) || 1) * half;
        quad([a[0] - nx, y0, a[1] - nz], [a[0] + nx, y0, a[1] + nz], [b[0] - nx, y1, b[1] - nz], [b[0] + nx, y1, b[1] + nz], -dz, 0, dx, colour);
      }
    },
    barrier(line, y, half, side, colour) {
      if (line.length < 2) return;
      const h = .42;
      for (let t = 0; t < line.length - 1; t++) {
        const a = line[t], b = line[t + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
        const ox = -dz / L * half * side, oz = dx / L * half * side;
        quad([a[0] + ox, y, a[1] + oz], [b[0] + ox, y, b[1] + oz], [b[0] + ox, y + h, b[1] + oz], [a[0] + ox, y + h, a[1] + oz], -dz, 0, dx, colour);
      }
    },
    column(x, z, yTop, colour) {
      const r = .28, y0 = 0, ring = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]];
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

function offsets(line) {
  const o = [];
  for (let i = 0; i < line.length; i++) {
    const prev = line[Math.max(0, i - 1)], next = line[Math.min(line.length - 1, i + 1)];
    const tx = next[0] - prev[0], tz = next[1] - prev[1], L = Math.hypot(tx, tz) || 1;
    o.push([-tz / L, tx / L]);
  }
  return o;
}

function lanes(T, gb, line, y, w, oneway) {
  const off = offsets(line);
  const lanesN = oneway ? Math.max(2, Math.round(w / 3.4)) : Math.max(3, Math.round(w / 3.2));
  const step = w / lanesN, mark = rgb(T, MARK);
  for (let lane = 1; lane < lanesN; lane++) {
    const d = -w / 2 + lane * step;
    const pts = line.map((p, i) => [p[0] + off[i][0] * d, p[1] + off[i][1] * d]);
    gb.ribbon(pts, y + .02, y + .02, .05, mark);
  }
}

export async function createHighways(T, scene, { mobile, wire }) {
  const data = await fetch('data/highways.json').then(r => { if (!r.ok) throw new Error('highways.json'); return r.json(); });
  const root = new T.Group();
  root.name = 'Highways';
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 });
  const deckG = GB(T), markG = GB(T), pierG = GB(T);
  const asphalt = rgb(T, ASPHALT), edge = rgb(T, EDGE), pier = rgb(T, PIER);
  const rand = rng(5291);
  for (const [yDeck, w, , fl, flat] of data.segs) {
    const line = [];
    for (let i = 0; i < flat.length; i += 2) line.push([flat[i], flat[i + 1]]);
    if (line.length < 2) continue;
    const top = yDeck + DECK;
    deckG.ribbon(line, yDeck, top, w / 2, asphalt);
    deckG.barrier(line, top, w / 2, 1, edge);
    deckG.barrier(line, top, w / 2, -1, edge);
    if (!mobile && w > 9) lanes(T, markG, line, top, w, !!(fl & 1));
  }
  for (const [x, z, yTop] of data.cols) {
    if (mobile && rand() < .5) continue;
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