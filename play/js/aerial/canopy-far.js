// Tree crowns beyond the mapped districts: parks and tree-lined roads from horizon.bin.
import { foliageAtlas } from '../canopy.js';
import { MAPS, KEYS, within, convert, LAT, LON } from './maps.js';
import { rng } from './kit.js';

const EAST = 111320 * Math.cos(LAT * Math.PI / 180);
const NORTH = 110540;

function parseHorizon(buffer, district) {
  const m = MAPS[district], c = Math.cos(m.angle), s = Math.sin(m.angle);
  const dx = (m.origin[1] - LON) * EAST, dz = (LAT - m.origin[0]) * NORTH;
  const view = new DataView(buffer);
  const count = view.getUint32(0, true);
  let k = 4;
  const parks = [], roads = [];
  for (let i = 0; i < count; ++i) {
    const kind = view.getUint16(k, true), n = view.getUint16(k + 2, true);
    k += 4;
    const ring = [];
    for (let j = 0; j < n; ++j, k += 4) {
      const e = view.getInt16(k, true) - dx, z = view.getInt16(k + 2, true) - dz;
      const x = c * e - s * z, zl = s * e + c * z;
      ring.push([x, zl]);
    }
    if (kind === 2 && n > 2) parks.push(ring);
    else if (kind >= 8 && n > 1) roads.push({ w: kind, line: ring });
  }
  return { parks, roads, k };
}

function ringBbox(ring) {
  const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
  return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
}

function pointInRing(x, z, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

function blocked(x, z) {
  for (const key of KEYS) {
    const p = convert('civic', key, x, z);
    if (within(MAPS[key], ...p, 40)) return true;
  }
  return false;
}

function scatter(T, { parks, roads }, mobile) {
  const list = [];
  const rand = rng(3181);
  const step = mobile ? 20 : 16;
  for (const ring of parks) {
    const [x0, z0, x1, z1] = ringBbox(ring);
    for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
      if (!pointInRing(x, z, ring) || blocked(x, z) || rand() < .55) continue;
      const s = .75 + rand() * .65;
      const g = .28 + rand() * .22;
      list.push([x, z, s, g]);
    }
  }
  for (const { w, line } of roads) {
    if (w < 8) continue;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
      if (L < 1) continue;
      const nx = -dz / L, nz = dx / L;
      let t = 3 + rand() * 4;
      while (t < L) {
        const side = rand() < .5 ? -1 : 1;
        const off = w / 2 + 3.5 + rand() * 2.5;
        const x = a[0] + dx * t / L + nx * off * side;
        const z = a[1] + dz * t / L + nz * off * side;
        if (!blocked(x, z) && rand() > .25) list.push([x, z, .55 + rand() * .35, .26 + rand() * .18]);
        t += 7 + rand() * 6;
      }
    }
  }
  const cap = mobile ? 1400 : 3200;
  return list.slice(0, cap);
}

export async function createCanopyFar(T, scene, { mobile, wire }) {
  const bytes = await fetch('data/horizon.bin').then(r => r.arrayBuffer());
  const { parks, roads } = parseHorizon(bytes, 'civic');
  const pts = scatter(T, { parks, roads }, mobile);
  const root = new T.Group();
  root.name = 'Far canopy';
  const geo = new T.IcosahedronGeometry(1, 0);
  const mat = new T.MeshBasicMaterial({
    map: foliageAtlas(T), transparent: true, alphaTest: .35, depthWrite: false,
    vertexColors: true,
  });
  const mesh = new T.InstancedMesh(geo, mat, pts.length);
  mesh.frustumCulled = false;
  const m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), col = new T.Color();
  pts.forEach(([x, z, s, g], i) => {
    col.setRGB(.32 + g * .55, .48 + g * .42, .22 + g * .2);
    mesh.setColorAt(i, col);
    m.compose(new T.Vector3(x, 2.4 * s, z), q.setFromAxisAngle(up, (i * 17 % 360) * Math.PI / 180), new T.Vector3(s * 2.6, s * 2.1, s * 2.6));
    mesh.setMatrixAt(i, m);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  root.add(mesh);
  wire(mesh);
  scene.add(root);
  let at = null;
  const reach = mobile ? 2400 : 4800;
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
      root.visible = flying && lift > .12 && Math.hypot(x, z) < reach;
      root.scale.y = Math.max(.001, lift);
    },
  };
}