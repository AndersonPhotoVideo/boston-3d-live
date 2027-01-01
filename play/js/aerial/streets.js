import { convert } from './maps.js';
import { cambridge } from './cambridge-plan.js';
import { seaportStreet } from './seaport-street-plan.js';
import { summerStreet } from './summer-street-plan.js';

const streets = [
  ['beacon', cambridge],
  ['seaport', seaportStreet],
  ['seaport', summerStreet],
];

export const streetTrees = streets.flatMap(([home, s]) => s.trees.map(t => { const [x, z] = convert(home, 'common', t.x, t.z), [a, b] = convert(home, 'common', t.x + 1, t.z); return { ...t, x, z, rot: t.rot - Math.atan2(b - z, a - x) }; }));
export const streetSolids = streets.flatMap(([home, s]) => s.solids.map(r => r.map(p => convert(home, 'common', ...p))));
