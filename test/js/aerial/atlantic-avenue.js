import { leafOut } from './park-parts.js';
import { pit, rack, bin, post, swing } from './cambridge-parts.js';
import { merged } from './seaport-street-parts.js';
import { dresser } from './seaport-street-glow.js';
import { LANTERN, lanterns, plank, kerbside } from './summer-street-parts.js';
import { AVENUE, PURCHASE, NORTH, streets } from './atlantic-plan.js';
import { SIGNS } from './atlantic-signs.js';
import { TOWER, ATRIUM, WING, FEDERAL, HOTEL, financial, federal, hotel } from './atlantic-towers.js';
import { RINGS, WALLS, terminal, vent, decks } from './atlantic-terminal.js';
import { AVENUE_BLOCKS, PURCHASE_BLOCKS, JETTY, RUSSIA, avenue, purchase, russia } from './atlantic-blocks.js';
import { square } from './atlantic-square.js';

const dress = dresser('atlantic', { shape: LANTERN, size: 2048 });
function lane(k, plan, [x0, x1], glow) {
  const each = (list, f) => list.forEach((p, i) => p.x >= x0 && p.x < x1 && f(p, i));
  each(plan.lamps, p => lanterns(k, p.x, p.z, glow)); if (k.lod > 1) return;
  each(plan.trees, (p, i) => pit(k, p.x, p.z, p.s, 700 + i)); each(plan.racks, (p, i) => rack(k, p, i)); each(plan.benches, p => plank(k, p)); each(plan.bins, p => bin(k, p)); each(plan.boxes, (p, i) => kerbside(k, p, i)); each(plan.posts, (p, i) => post(k, p, i));
}
const spin = axis => { const c = Math.cos(axis.turn), s = Math.sin(axis.turn), [X, Z] = axis.at; return ([x, z]) => [X + x * c - z * s, Z + x * s + z * c]; };
const hero = (name, axis, { rings = null, walls = null, span = null, height = 9, draw = null, plan = null, area = null }) => ({
  name, home: 'chinatown', height, error: rings ? [.2, .5, 1.6] : [.2, .5, .78], ...(rings ? { wide: true, ghost: true } : { bare: true, open: true }),
  outline: (rings || [area || [[span[0], -12], [span[1], -12], [span[1], 12], [span[0], 12]]]).map(r => axis ? r.map(spin(axis)) : r),
  ...(walls && { open: true, walls: walls.map(r => [...r, r[0]].map(spin(axis))) }),
  build(k) { const glow = []; merged(k, () => { if (plan) lane(k, plan, span, glow); dress(k, SIGNS, (F, S) => draw?.({ ...F, k }, S, glow), glow); }); leafOut(k); if (axis) swing(k, axis); },
});
const ring = o => o.ring;
export const atlanticAvenue = [
  hero('Financial Center and Purchase Street', PURCHASE, { rings: [TOWER, ATRIUM, WING, FEDERAL, ...PURCHASE_BLOCKS.map(ring), JETTY], height: 177, span: [45, 155], plan: streets.kerb.plan, draw: (F, S) => { financial(F, S); federal(F, S); purchase(F, S); } }),
  hero('Atlantic Avenue and the bus terminal', AVENUE, { rings: [...AVENUE_BLOCKS.map(ring), ...RINGS], walls: [...AVENUE_BLOCKS.map(ring), ...WALLS], height: 48, span: [-4, 250], plan: streets.avenue.plan, draw: (F, S) => { avenue(F, S); terminal(F, S); vent(F.k); decks(F.k); } }),
  hero('Russia Building and InterContinental', NORTH, { rings: [RUSSIA.ring, HOTEL], height: 73, draw: (F, S) => { russia(F, S); hotel(F, S); } }),
  hero('Dewey Square and the station forecourt', null, { area: [[240, -465], [372, -465], [372, -330], [240, -330]], draw: ({ k }, S, glow) => square(k, S, glow) }),
];
