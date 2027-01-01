import { SURF } from './kit.js';
import { leafOut } from './park-parts.js';
import { pit, rack, bin, post, swing } from './cambridge-parts.js';
import { merged } from './seaport-street-parts.js';
import { dock } from './seaport-street.js';
import { dresser } from './seaport-street-glow.js';
import { BLOCKS, loft } from './summer-street-lofts.js';
import { SIGNS } from './summer-street-signs.js';
import { PAVING } from './summer-street-paving.js';
import { LANTERN, lanterns, cobra, plank, kerbside, railing, chain } from './summer-street-parts.js';
import { REMEDY, HALLWAY, OMNI, WESTIN, WAREHOUSE, remedy, hallway, omni, westin, warehouse } from './summer-street-towers.js';
import { streets, LOFTS, HARBOUR, HILL, TO_BRIDGE, TO_GAP, ON_BRIDGE, HALL, HOTELS, EAST, RAIL, FENCE, DOCK, LOT } from './summer-street-plan.js';

const dress = dresser('summer', { shape: LANTERN }), centre = r => r.reduce((s, p) => s + p[0], 0) / r.length;
const GROUNDS = [['walk', .024, '#a5a198', SURF.CONCRETE], ['strip', .025, '#b9b4a8', SURF.PAVING], ['path', .025, '#4f5152', SURF.ASPHALT], ['mid', .024, null, null]];
const MIDDLE = { lofts: ['#8a7768', SURF.CONCRETE], harbour: ['#7f7a73', SURF.COURSED], hill: ['#a09c93', SURF.CONCRETE] };
const SPECIAL = {
  lofts: [[RAIL[0][0], k => railing(k, [RAIL[0][0], 12.95], [RAIL[1][0], 12.95])], [FENCE[0][0], k => railing(k, ...FENCE)]],
  harbour: [[DOCK[0], k => dock(k, DOCK)]], hill: [[LOT[0][0], k => chain(k, ...LOT)]],
};
function street(k, part, [x0, x1], glow) {
  const { plan } = streets[part], mine = x => x >= x0 && x < x1, each = (list, f) => list.forEach((p, i) => mine(p.x) && f(p, i)), old = x => part === 'lofts' && x < 290 || part === 'harbour' && x > 170;
  for (const [set, y, c, s] of GROUNDS) for (const r of PAVING[part][set]) if (mine(centre(r))) k.cap(r, y, c ?? MIDDLE[part][0], s ?? MIDDLE[part][1]);
  each(plan.lamps, (p, i) => old(p.x) ? lanterns(k, p.x, p.z, glow) : cobra(k, p.x, p.z, p.s, glow, part === 'hill' ? -1 : i));
  if (k.lod > 1) return;
  each([...plan.trees, ...grove(part)], (p, i) => pit(k, p.x, p.z, p.s, 500 + i)); each(plan.racks, (p, i) => rack(k, p, i)); each(plan.benches, p => plank(k, p)); each(plan.bins, p => bin(k, p)); each(plan.boxes, (p, i) => kerbside(k, p, i)); each(plan.posts, (p, i) => post(k, p, i));
  for (const [x, draw] of SPECIAL[part]) if (mine(x)) draw(k);
}
const grove = part => part === 'lofts' ? GROVE : [];
const GROVE = streets.lofts.grove.map(([x, z]) => ({ x, z, s: -1 }));
const hero = (name, axis, part, span, { rings = null, height = 9, draw = null } = {}) => ({
  name, home: 'seaport', height, error: rings ? [.2, .6, 3] : [.2, .5, .78], ...(rings ? { wide: true, ghost: true } : { bare: true, open: true }),
  outline: (rings || [[[span[0], -18], [span[1], -18], [span[1], 16], [span[0], 16]]]).map(r => r.map(streets[part].place)),
  build(k) {
    const glow = [];
    merged(k, () => { if (span) street(k, part, span, glow); dress(k, SIGNS, (F, S) => draw?.({ ...F, k }, S), glow); });
    leafOut(k); swing(k, axis);
  },
});
const block = n => BLOCKS.filter(o => o.part === n), lofts = n => (F, S) => block(n).forEach(o => loft(F, S, o));
export const summerStreets = [
  hero('Summer Street lofts by the Channel', LOFTS, 'lofts', TO_BRIDGE, { rings: block(0).map(o => o.ring), height: 35, draw: lofts(0) }),
  hero('Summer Street lofts past A Street', LOFTS, 'lofts', TO_GAP, { rings: block(1).map(o => o.ring), height: 35, draw: lofts(1) }),
  hero('Summer Street bridge', LOFTS, 'lofts', ON_BRIDGE),
  hero('400 Summer Street', LOFTS, 'lofts', null, { rings: [REMEDY], height: 82, draw: remedy }),
  hero('Summer Street parking hall', HARBOUR, 'harbour', null, { rings: [HALLWAY], height: 17, draw: F => hallway(F.k) }),
  hero('Summer Street at the Convention Center', HARBOUR, 'harbour', HALL),
  hero('Omni and Westin hotels', HARBOUR, 'harbour', HOTELS, { rings: [...Object.values(OMNI), ...Object.values(WESTIN)], height: 80, draw: (F, S) => { omni(F, S); westin(F, S); } }),
  hero('495 Summer Street', HILL, 'hill', EAST, { rings: [WAREHOUSE], height: 35, draw: warehouse }),
];
