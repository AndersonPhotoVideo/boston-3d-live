// Survey exceptions for elevated building parts. Never close an opening just
// because min_height is positive: most short spans are genuine passageways.
// Positive = missing podium, negative = detached cap/trim, not another storey.
const repairs = {
  civic: [552, 1869], beacon: [230], common: [465], northend: [747], zakim: [793],
  kendall: [1248, 1423, 1498, 1511, 1482, -1593, -1594, -1574],
  chinatown: [287, 289, 300, -413, -416, -417], charlestown: [-788],
  fenway: [608, 609, 610],
};

// Run once after placement, before fabric indexes the district. Reuse the
// original footprint and wall family at all distances, including far tiles.
export function groundParts(tiles, district) {
  const ids = repairs[district];
  if (!ids) return;
  for (const { list, plain } of tiles.values()) {
    if (!list.some(b => ids.includes(b.id) || ids.includes(-b.id))) continue;
    const geo = plain?.geometry, pos = geo?.attributes.position;
    let first = 0;
    for (const b of list) {
      // World massing stores four independent vertices per edge, then the lid.
      const end = first + 4*b.edges.length + b.ring.length - 1;
      if (b.isPart && b.minH > 2 && (ids.includes(b.id) || ids.includes(-b.id))) {
        const remove = ids.includes(-b.id);
        // For a stepped tower retain the tiers, carrying the inset shaft
        // down to the last complete podium under it.
        const floor = district === 'fenway' ? Math.min(b.minH, 21.2) : 0;
        if (pos) for (let i = first; i < end; i++) {
          if (remove) pos.setXYZ(i, b.c[0], 0, b.c[1]);
          else if (Math.abs(pos.getY(i)-b.minH-.15) < .001) pos.setY(i, floor+.15);
        }
        if (remove) b.detached = true;
        else { b.minH = floor; b.kit = 'block'; }
      }
      first = end;
    }
    if (pos) { pos.needsUpdate = true; geo.computeBoundingSphere(); }
  }
}
