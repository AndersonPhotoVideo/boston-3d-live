import { worldSteps } from './world.js';
import { NARROW } from './narrow-data.js';

const at = p => p[0].toFixed(1) + ',' + p[1].toFixed(1), LAYERS = ['roads', 'kerbs', 'markings-white', 'markings-yellow'], CELL = 20;
const name = pc => at(pc.line[0]) + '|' + at(pc.line.at(-1)) + '|' + pc.line.length + '|' + pc.name;

function split(roads, rows) {
  const by = new Map();
  for (const [i, ...run] of rows) (by.get(i) || by.set(i, []).get(i)).push(run);
  return roads.flatMap((road, i) => {
    if (!by.has(i)) return [road];
    const [type, wide, label, flags, flat] = road, parts = [], last = flat.length / 2 - 1;
    let from = 0;
    const cut = (a, b, w) => { if (b > a) parts.push([type, w, label, flags, flat.slice(a * 2, b * 2 + 2)]); };
    for (const [a, b, slim] of by.get(i)) { cut(from, a, wide); cut(a, b, slim); from = b; }
    cut(from, last, wide);
    return parts;
  });
}

export function* narrowSteps(T, BGU, world, B, opts) {
  const rows = NARROW[opts.district];
  if (!rows) return null;
  const fresh = yield* worldSteps(T, BGU, { ...B, roads: split(B.roads, rows), parks: [], water: [], river: [] },
    { ...opts, materials: { ...world.materials, building: new T.MeshStandardMaterial() } });
  const layers = new Map(LAYERS.map(n => [n, fresh.group.getObjectByName(n)?.geometry])), pieces = new Map(fresh.pieces.map(p => [name(p), p])), nodes = new Map(fresh.junctions.map(j => [j.k, j]));
  fresh.group.traverse(o => { if (o.geometry && !layers.has(o.name)) o.geometry.dispose(); });
  return streets => {
    const height = opts.elevation || (() => 0), slim = [];
    for (const [n, geometry] of layers) {
      const mesh = world.group.getObjectByName(n);
      if (!mesh || !geometry) continue;
      const p = geometry.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + height(p.getX(i), p.getZ(i)));
      geometry.computeBoundingSphere();
      mesh.geometry.dispose();
      mesh.geometry = geometry;
    }
    for (const pc of world.pieces) {
      const q = pieces.get(name(pc));
      if (!q) continue;
      if (q.w < pc.w) slim.push([pc, pc.w]);
      pc.w = q.w; pc.drawn = q.drawn;
    }
    for (const j of world.junctions) nodes.get(j.k)?.list.forEach((e, i) => { j.list[i].t = e.t; j.list[i].cross = e.cross; });
    const grid = new Map(), was = world.pavementY;
    const lay = (pc, reach, put) => {
      for (let i = 1; i < pc.line.length; i++) {
        const a = pc.line[i - 1], b = pc.line[i];
        for (let x = Math.floor((Math.min(a[0], b[0]) - reach) / CELL); x <= Math.floor((Math.max(a[0], b[0]) + reach) / CELL); x++)
          for (let z = Math.floor((Math.min(a[1], b[1]) - reach) / CELL); z <= Math.floor((Math.max(a[1], b[1]) + reach) / CELL); z++) put(x * 65536 + z, [a, b, pc.w / 2]);
      }
    };
    for (const [pc, wide] of slim) lay(pc, wide / 2 + 8, k => grid.set(k, []));
    for (const pc of world.pieces) lay(pc, pc.w / 2, (k, s) => grid.get(k)?.push(s));
    const paved = (x, z) => {
      const list = grid.get(Math.floor(x / CELL) * 65536 + Math.floor(z / CELL));
      return !!list && !list.some(([a, b, w]) => {
        const u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1)));
        return (x - a[0] - u * t) ** 2 + (z - a[1] - v * t) ** 2 <= w * w;
      });
    };
    world.pavementY = (x, z, ref) => { const y = was(x, z, ref); return y === 0 && paved(x, z) ? .15 : y; };
    for (let i = streets.parked.length - 1; i >= 0; i--) {
      const car = streets.parked[i];
      if (was(car.x, car.z) !== 0 || !paved(car.x, car.z)) continue;
      if (car.solid) { car.solid.minH = 99; car.solid.gone = true; }
      streets.parked.splice(i, 1);
    }
  };
}
