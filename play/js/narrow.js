import { worldSteps } from './world.js';
import { isNarrow, narrowed } from './narrow-rows.js';

const at = p => p[0].toFixed(1) + ',' + p[1].toFixed(1), LAYERS = ['street opening', 'roads', 'gutters', 'kerbs', 'markings-white', 'markings-yellow'];
const name = pc => at(pc.line[0]) + '|' + at(pc.line.at(-1)) + '|' + pc.line.length + '|' + pc.name;

export function* narrowSteps(T, BGU, world, B, opts) {
  if (!isNarrow(opts.district)) return null;
  const fresh = yield* worldSteps(T, BGU, { ...B, roads: narrowed(opts.district, B.roads), parks: [], water: [], river: [] },
    { ...opts, narrowed: true, materials: { ...world.materials, building: new T.MeshStandardMaterial() } });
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
      pc.w = q.w; pc.drawn = q.drawn;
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
    for (let i = streets.parked.length - 1; i >= 0; i--) {
      if (i % 30 === 0) yield;
      const car = streets.parked[i];
      if (was(car.x, car.z) !== 0) continue;
      const q = world.nearestRoadPoint(car.x, car.z), out = q.dist ? .9 / q.dist : 0;
      if (world.street.level(car.x, car.z) === 0 && world.street.level(car.x + (car.x - q.x) * out, car.z + (car.z - q.z) * out) === 0) continue;
      const side = Math.sign((car.z - q.z) * q.dir[0] - (car.x - q.x) * q.dir[1]), sides = Math.floor((q.width - (q.oneway ? 3.4 : 6)) / 2.1), off = side * (q.width / 2 - 1.12);
      const x = q.x - q.dir[1] * off, z = q.z + q.dir[0] * off;
      if (q.dist < 13 && (sides > 1 || sides > 0 && side > 0) && world.street.level(x, z) === 0) { streets.moveCar(car, x, z); continue; }
      if (car.solid) { car.solid.minH = 99; car.solid.gone = true; }
      streets.parked.splice(i, 1);
    }
  };
}
