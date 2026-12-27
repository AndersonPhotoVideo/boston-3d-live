// Draw-call saver for the view from above.
// js/buildings.js streams 100 m tiles, each up to five meshes. From the air hundreds are on screen at once.
// Once a tile settles at its middle version it is joined with its neighbours into one 400 m block per material.
// The tiles stay in memory, hidden, so a block can be split again the moment one of them changes.
import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';
import { rejoin } from '../sight.js';
import { join, seat, lighten } from '../pack.js';

const REST = 1500;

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
        const sets = [new Map(), new Map()], made = [];
        for (const t of b.tiles) for (const m of t.obj.children) {
          const set = sets[m.geometry.userData.pack ? 1 : 0];
          if (!set.has(m.material)) set.set(m.material, []);
          set.get(m.material).push(m);
        }
        for (const [packed, set] of sets.entries()) for (const [material, list] of set) {
          const all = list.map(x => x.geometry), geometry = packed ? join(all) : mergeGeometries(all);
          if (!geometry) { for (const m of made) m.geometry.dispose(); b.stale = false; return true; }
          const m = new T.Mesh(geometry, material);
          if (packed) seat(m); else rejoin(geometry, all);
          m.castShadow = list[0].castShadow; m.receiveShadow = true; m.name = list[0].name; m.customDepthMaterial = list[0].customDepthMaterial;
          made.push(m);
        }
        b.joined = new T.Group(); b.joined.name = 'block';
        for (const m of made) { lighten(m.geometry); b.joined.add(m); }
        for (const t of b.tiles) { t.obj.visible = false; for (const m of t.obj.children) m.geometry.dispose(); }
        group.add(b.joined); b.stale = false;
        return true;
      }
      return false;
    },
    dispose() { for (const b of blocks.values()) { split(b); b.stale = false; } },
  };
}
