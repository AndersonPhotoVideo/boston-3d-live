import { Kit } from './kit.js';
import { HEROES } from './index.js';
import { nightOnly } from './hub.js';
import { shares, find, uncrate } from './shared.js';
import { lawnCuts } from '../lawns.js';
import { tod } from '../night.js';

const SHAPES = ['poly', 'wall', 'prism', 'cap', 'roof', 'loft', 'pyramid', 'pitched', 'box', 'cyl', 'bush', 'dome', 'sweep', 'fins'], skip = () => {}, none = () => 0;
const sealed = new Proxy({}, { get(t, key) { throw new Error('world: ' + String(key)); } });

function crate(g, move) {
  const attributes = Object.entries(g.attributes).map(([name, a]) => { move.add(a.array.buffer); return [name, a.array, a.itemSize, a.normalized]; }), s = g.boundingSphere;
  if (g.index) move.add(g.index.array.buffer);
  return { attributes, index: g.index?.array, ball: s && [s.center.x, s.center.y, s.center.z, s.radius] };
}

function parcel(m, move) {
  const share = m.isMesh && !Array.isArray(m.material) && shares.get(m.material);
  if (!share || m.children.length || m.customDepthMaterial || m.morphTargetInfluences) return null;
  const grid = m.isInstancedMesh && { count: m.count, matrix: m.instanceMatrix.array, colour: m.instanceColor?.array }, s = grid && m.boundingSphere;
  if (grid) { move.add(grid.matrix.buffer); if (grid.colour) move.add(grid.colour.buffer); }
  return { share, geometry: crate(m.geometry, move), grid, ball: s && [s.center.x, s.center.y, s.center.z, s.radius], name: m.name, cast: m.castShadow, receive: m.receiveShadow, order: m.renderOrder, culled: m.frustumCulled, data: m.userData, at: m.position.toArray(), turn: m.quaternion.toArray(), scale: m.scale.toArray() };
}
function unparcel(T, p, material) {
  const g = uncrate(T, p.geometry), m = p.grid ? new T.InstancedMesh(g, material, 0) : new T.Mesh(g, material);
  if (p.grid) {
    m.count = p.grid.count; m.instanceMatrix = new T.InstancedBufferAttribute(p.grid.matrix, 16);
    if (p.grid.colour) m.instanceColor = new T.InstancedBufferAttribute(p.grid.colour, 3);
    if (p.ball) m.boundingSphere = new T.Sphere(new T.Vector3(p.ball[0], p.ball[1], p.ball[2]), p.ball[3]);
  }
  m.name = p.name; m.castShadow = p.cast; m.receiveShadow = p.receive; m.renderOrder = p.order; m.frustumCulled = p.culled; m.userData = p.data;
  m.position.fromArray(p.at); m.quaternion.fromArray(p.turn); m.scale.fromArray(p.scale);
  return m;
}

export function load(T, { hero, lod, home, mobile }) {
  const h = HEROES[hero], k = new Kit(T, lod, mobile), move = new Set();
  let own = false;
  lawnCuts.clear(); tod.watch = () => { own = true; };
  try { h.build(k, home, h.lay ? null : sealed); } finally { tod.watch = null; }
  if (Object.hasOwn(k, 'build')) own = true;
  const batches = {};
  for (const [name, b] of Object.entries(k.batches)) if (b.i.length) batches[name] = crate(b.geometry(), move);
  const extras = own || lawnCuts.size ? null : k.extras.map(m => parcel(m, move));
  for (const m of k.extras) m.traverse(o => { o.geometry?.dispose(); for (const one of [].concat(o.material || [])) if (!shares.has(one)) one.dispose(); });
  return { cargo: { batches, triangles: k.triangles, casts: k.casts, extras: extras?.includes(null) ? null : extras }, move: [...move] };
}

export function* unload(T, k, h, cargo, home, world) {
  k.ready = cargo;
  const stock = cargo.extras && [];
  for (const p of cargo.extras || []) stock.push(yield* find(T, p.share));
  if (stock && !stock.includes(null)) {
    h.lay?.(world);
    cargo.extras.forEach((p, i) => { k.extras.push(unparcel(T, p, stock[i])); if (p.data.night) nightOnly(k); });
    return;
  }
  for (const name of SHAPES) k[name] = skip;
  for (const b of Object.values(k.batches)) { b.v = none; b.tri = skip; }
  k.later = [];
  h.build(k, home, world);
  for (const job of k.later) { yield; job(); }
  k.later = null;
}
