// Draw-call saver for the view from above.
// js/buildings.js streams 100 m tiles, each up to five meshes. From the air hundreds are on screen at once.
// Once a tile settles at its middle version it is joined with its neighbours into one 400 m block per material.
// The tiles stay in memory, hidden, so a block can be split again the moment one of them changes.
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';

const REST = 1500;
function drop() { this.array = null; }
export function lighten(geometry) {
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  for (const a of [geometry.index, ...Object.values(geometry.attributes)]) if (a && !a.isInstancedBufferAttribute && !a.isInterleavedBufferAttribute) a.onUpload(drop);
}

export function createBlocks(T, group, SIZE = 4) {
  const blocks = new Map();
  const at = t => Math.floor(t.i / SIZE) + ',' + Math.floor(t.j / SIZE);
  const block = t => {
    const key = at(t);
    if (!blocks.has(key)) blocks.set(key, { tiles: new Set(), joined: null, stale: false, since: 0 });
    return blocks.get(key);
  };
  function split(b) {
    b.stale = b.tiles.size > 1;
    if (!b.joined) return;
    group.remove(b.joined);
    for (const m of b.joined.children) m.geometry.dispose();
    b.joined = null;
    for (const t of b.tiles) t.obj.visible = true;
  }
  return {
    // Call before a tile's meshes are thrown away, and again once new ones are in place.
    leave(t) { const b = block(t); if (b.tiles.has(t)) { split(b); b.tiles.delete(t); b.stale = b.tiles.size > 1; } },
    enter(t) { const b = block(t); split(b); b.tiles.add(t); b.stale = b.tiles.size > 1; b.since = performance.now(); },
    // Joins one waiting block. Call when no tile is being built, so the two never share a frame.
    join() {
      const now = performance.now();
      for (const b of blocks.values()) if (b.stale && now - b.since > REST) {
        const sets = new Map();
        for (const t of b.tiles) for (const m of t.obj.children) {
          if (!sets.has(m.material)) sets.set(m.material, []);
          sets.get(m.material).push(m);
        }
        b.joined = new T.Group(); b.joined.name = 'block';
        for (const [material, list] of sets) {
          const m = new T.Mesh(mergeGeometries(list.map(x => x.geometry)), material);
          m.castShadow = list[0].castShadow; m.receiveShadow = true; m.name = list[0].name; m.customDepthMaterial = list[0].customDepthMaterial;
          lighten(m.geometry); b.joined.add(m);
        }
        for (const t of b.tiles) { t.obj.visible = false; for (const m of t.obj.children) m.geometry.dispose(); }
        group.add(b.joined); b.stale = false;
        return true;
      }
      return false;
    },
    dispose() { for (const b of blocks.values()) { split(b); b.stale = false; } },
  };
}
