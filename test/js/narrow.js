import { worldSteps } from './world.js';
import { isNarrow, narrowed } from './narrow-rows.js';

const at = p => p[0].toFixed(1) + ',' + p[1].toFixed(1), LAYERS = ['street opening', 'roads', 'gutters', 'kerbs', 'markings-white', 'markings-yellow'];
const name = pc => at(pc.line[0]) + '|' + at(pc.line.at(-1)) + '|' + pc.line.length + '|' + pc.name;

export function* narrowSteps(T, BGU, world, B, opts) {
  if (!isNarrow(opts.district)) return null;
  const fresh = yield* worldSteps(T, BGU, { ...B, roads: narrowed(opts.district, B.roads), parks: [], water: [], river: [] },
    { ...opts, narrowed: true, was: world.street.level, materials: { ...world.materials, building: new T.MeshStandardMaterial() } });
  const layers = new Map(LAYERS.map(n => [n, fresh.group.getObjectByName(n)?.geometry])), pieces = new Map(fresh.pieces.map(p => [name(p), p])), nodes = new Map(fresh.junctions.map(j => [j.k, j]));
  fresh.group.traverse(o => { if (o.geometry && !layers.has(o.name)) o.geometry.dispose(); });
  return function* (streets) {
    const height = opts.elevation || (() => 0);
    for (const [n, geometry] of layers) {
      const mesh = world.group.getObjectByName(n);
      if (!mesh || !geometry) continue;
      const p = geometry.attributes.position;
      yield;
      for (let i = 0; i < p.count; i++) { p.setY(i, p.getY(i) + height(p.getX(i), p.getZ(i))); if (i % 4000 === 3999) yield; }
      geometry.computeBoundingSphere();
      mesh.geometry.dispose();
      mesh.geometry = geometry;
    }
    for (const pc of world.pieces) {
      const q = pieces.get(name(pc));
      if (!q) continue;
      pc.w = q.w; pc.drawn = q.drawn; pc.lanes = q.lanes;
    }
    for (const j of world.junctions) nodes.get(j.k)?.list.forEach((e, i) => { j.list[i].t = e.t; j.list[i].cross = e.cross; });
    const was = world.street.level;
    Object.assign(world.street, fresh.street);
    for (let i = streets.trees.length - 1; i >= 0; i--) {
      if (i % 60 === 0) yield;
      const t = streets.trees[i];
      if (world.street.level(t.x, t.z) !== 0 || world.nearestRoadPoint(t.x, t.z)?.dist < 2.6) continue;
      if (t.solid) { t.solid.minH = 99; t.solid.gone = true; }
      streets.trees.splice(i, 1);
    }
  };
}
