import { worldSteps } from './world.js';
import { borrowed, borrows, isNarrow, narrowed, slimmed } from './narrow-rows.js';
import { ownerAt } from './seam.js';

const at = p => p[0].toFixed(1) + ',' + p[1].toFixed(1), LAYERS = ['street opening', 'roads', 'gutters', 'kerbs', 'markings-white', 'markings-yellow'];
const name = pc => at(pc.line[0]) + '|' + at(pc.line.at(-1)) + '|' + pc.line.length + '|' + pc.name;

function borrow(world, fresh, roads, on, props) {
  const nodes = new Map(fresh.junctions.map(j => [j.k, j]));
  for (const j of world.junctions) if (!nodes.has(j.k)) for (const e of j.list) on.add(e.pc.ri);
  const by = new Map();
  for (const p of fresh.pieces) { p.ri = roads[p.ri].src; if (on.has(p.ri)) (by.get(p.ri) || by.set(p.ri, []).get(p.ri)).push(p); }
  const old = world.pieces.splice(0), seen = new Set();
  for (const pc of old) {
    if (!on.has(pc.ri)) world.pieces.push(pc);
    else if (!seen.has(pc.ri)) { seen.add(pc.ri); world.pieces.push(...by.get(pc.ri) || []); }
  }
  for (const [ri, list] of by) if (!old.some(pc => pc.ri === ri)) world.pieces.push(...list);
  const lights = (props?.signals || []).reduce((m, s) => (m.get(s.J) || m.set(s.J, []).get(s.J)).push(s) && m, new Map());
  const kept = world.junctions.filter(j => nodes.has(j.k));
  world.junctions.splice(0, world.junctions.length, ...kept);
  for (const j of kept) {
    const like = nodes.get(j.k).list, was = j.list;
    j.list = like.map(e => on.has(e.pc.ri) ? e : was.find(o => o.pc.ri === e.pc.ri && o.atStart === e.atStart) || e);
    for (const s of lights.get(j.J) || []) {
      const e = j.list.find(e => e.d[0] * s.d[0] + e.d[1] * s.d[1] > .999 && e.pc.name === s.piece.name);
      if (e) { s.piece = e.pc; s.t = e.t; }
    }
    for (const e of j.list) { const n = like.find(q => q.atStart === e.atStart && (q === e || q.pc.ri === e.pc.ri)); if (n) { e.t = n.t; e.cross = n.cross; } }
  }
  world.mapRoads();
}

function* clearRoad(world, trees, keep = () => true) {
  for (let i = trees.length - 1; i >= 0; i--) {
    if (i % 60 === 0) yield;
    const t = trees[i];
    if (!keep(t) || world.street.level(t.x, t.z) !== 0 || world.nearestRoadPoint(t.x, t.z)?.dist < 2.6) continue;
    if (t.solid) { t.solid.minH = 99; t.solid.gone = true; }
    trees.splice(i, 1);
  }
}

export function* narrowSteps(T, BGU, world, B, opts) {
  const key = opts.district, lent = borrows(key), slim = isNarrow(key);
  if (!slim && !lent) return null;
  const again = { ...opts, narrowed: true, was: world.street.level, materials: { ...world.materials, building: new T.MeshStandardMaterial() } }, on = roads => ({ ...B, roads, parks: [], water: [], river: [] });
  const roads = narrowed(key, B.roads), fresh = yield* worldSteps(T, BGU, on(roads), again);
  const own = !slim ? null : lent ? yield* worldSteps(T, BGU, on(slimmed(key, B.roads)), { ...again, frame: 'surface' }) : fresh;
  const layers = new Map(LAYERS.map(n => [n, fresh.group.getObjectByName(n)?.geometry])), pieces = new Map(own?.pieces.map(p => [name(p), p])), nodes = new Map(own?.junctions.map(j => [j.k, j]));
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
    if (own) {
      for (const pc of world.pieces) {
        const q = pieces.get(name(pc));
        if (!q) continue;
        pc.w = q.w; pc.drawn = q.drawn; pc.lanes = q.lanes;
      }
      for (const j of world.junctions) nodes.get(j.k)?.list.forEach((e, i) => { j.list[i].t = e.t; j.list[i].cross = e.cross; });
      Object.assign(world.street, own.street);
      yield* clearRoad(world, streets.trees);
    }
    if (!lent) return;
    const { settle } = streets;
    streets.settle = props => {
      settle?.();
      world.openUp();
      Object.assign(world.street, fresh.street);
      borrow(world, fresh, roads, borrowed(key, B.roads), props);
      for (const _ of clearRoad(world, streets.trees, t => ownerAt(key, t.x, t.z) !== key));
      streets.settle = settle;
    };
  };
}
