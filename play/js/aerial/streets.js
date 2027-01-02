import { sidney, erie } from './sidney-plan.js';
import { osbornPlan } from './osborn-plan.js';
import { convert } from './maps.js';
import { cambridge } from './cambridge-plan.js';
import { seaportStreet } from './seaport-street-plan.js';
import { summerStreet } from './summer-street-plan.js';
import { atlantic } from './atlantic-plan.js';
import { edge as greenwayEdge } from './greenway-edge-plan.js';
import { boylston } from './fenway-boylston-plan.js';
import { hancockEnd, arlingtonEnd, parkEnd, theatreEnd } from './stuart-plan.js';
import { huntington } from './huntington-plan.js';
import { causeway } from './causeway-plan.js';
import { leverett } from './leverett-plan.js';
import { north, south } from './congress-plan.js';
import { westEnd, squareEnd, canalEnd } from './main-kendall-plan.js';
import { commonNorth } from './common-north-plan.js';
import { bridge } from './boylston-bridge-plan.js';
import { streets as commonEdges } from './common-edge-plan.js';
import { nashua } from './nashua-plan.js';
import { charlesStreet } from './charles-street-plan.js';
import { parkCorner } from './park-corner-plaza-plan.js';

const streets = [
  ['kendall', osbornPlan],
  ['cambridgeport', sidney],
  ['cambridgeport', erie],
  ['beacon', cambridge],
  ['seaport', seaportStreet],
  ['seaport', summerStreet],
  ['chinatown', atlantic],
  ['civic', greenwayEdge],
  ['fenway', boylston],
  ...[hancockEnd, arlingtonEnd, parkEnd, theatreEnd].map(s => ['common', s]),
  ['fenway', huntington],
  ['zakim', causeway],
  ['zakim', leverett],
  ['zakim', nashua],
  ['beacon', charlesStreet],
  ['common', parkCorner],
  ['civic', north],
  ['civic', south],
  ...[westEnd, squareEnd, canalEnd].map(s => ['kendall', s]),
  ['common', commonNorth],
  ['backbay', bridge],
  ...Object.values(commonEdges).map(s => ['common', s]),
];

export const streetTrees = streets.flatMap(([home, s]) => s.trees.map(t => { const [x, z] = convert(home, 'common', t.x, t.z), [a, b] = convert(home, 'common', t.x + 1, t.z); return { ...t, x, z, rot: t.rot - Math.atan2(b - z, a - x) }; }));
export const streetSolids = streets.flatMap(([home, s]) => s.solids.map(r => r.map(p => convert(home, 'common', ...p))));
