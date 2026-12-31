// Vehicle registry. Each branch adds its own import and one array line.
// The Storrow GT is not in this list: it stays the default when ?car= is absent.
import { southieSmidge } from './southie-smidge.js';
import { brattleMinnow } from './brattle-minnow.js';
import { pikeRally } from './pike-rally.js';
import { commCoupe } from './comm-coupe.js';
import { hubCycle } from './hub-cycle.js';
import { fenwayPutt } from './fenway-putt.js';
import { trustfund } from './trustfund.js';
import { brawler } from './brawler.js';
import { interceptor } from './interceptor.js';
import { compensator } from './compensator.js';
import { quack } from './quack.js';
import { glazed } from './glazed.js';
import { slippery } from './slippery.js';
import { wickedfast } from './wickedfast.js';
import { swandive } from './swandive.js';
import { masstronaut } from './masstronaut.js';
import { bananaSplit } from './banana-split.js';

export const vehicles = [
  southieSmidge,
  brattleMinnow,
  pikeRally,
  commCoupe,
  hubCycle,
  fenwayPutt,
  trustfund,
  masstronaut,
  bananaSplit,
  brawler,
  interceptor,
  compensator,
  quack,
  glazed,
  slippery,
  wickedfast,
  swandive,
];

const SKIP = new Set(['topKmh', 'length', 'width', 'height', 'feel']);

// Copy a vehicle's tuning onto the physics baseline. Unknown keys are ignored by the solver.
export function applyTuning(V, tuning) {
  if (!tuning) return V;
  for (const [k, val] of Object.entries(tuning)) {
    if (val == null || SKIP.has(k)) continue;
    V[k] = Array.isArray(val) ? val.map(row => (Array.isArray(row) ? row.slice() : row)) : val;
  }
  return V;
}

export function findVehicle(id) {
  if (!id || id === 'storrow-gt' || id === 'storrow' || id === 'gt3') return null;
  return vehicles.find(v => v.id === id) || null;
}

// Older name, kept for callers from the fast-car and two-wheeler branches.
export const vehicleById = findVehicle;
