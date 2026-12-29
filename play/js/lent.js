import { landmarkSteps } from './landmarks.js';
import { LANDMARKS } from './landmarks-data.js';
import { MAPS, convert } from './aerial/maps.js';
import { condenseSteps } from './pack.js';

const HOME = 'backbay';
export const LENT = { common: ['arlington-street-church'] };
export const lentAway = [...new Set(Object.values(LENT).flat())];
export const TWINS = [{ slug: 'citgo-sign', hero: 'Citgo sign', home: 'fenway' }];
export const twinned = TWINS.map(t => t.slug);
export const twinHeroes = new Set(TWINS.map(t => t.hero));

const inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const rings = key => LANDMARKS.filter(l => LENT[key]?.includes(l.slug)).flatMap(l => l.outline).map(r => r.map(p => convert(HOME, key, ...p)));

export function clearLent(data, key) {
  if (!LENT[key]) return;
  const outlines = rings(key);
  data.buildings = data.buildings.map(b => {
    const f = b[8], n = f.length / 2 - 1;
    let x = 0, z = 0;
    for (let i = 0; i < n; i++) { x += f[2 * i] / n; z += f[2 * i + 1] / n; }
    return b[0] && outlines.some(r => inside([x, z], r)) ? [0, b[0], 0, 0, ...b.slice(4)] : b;
  });
}

export function* lentSteps(T, key, world, opts) {
  if (!LENT[key]) return null;
  const turned = { addObstacle: r => world?.addObstacle(r.map(p => convert(HOME, key, ...p))) };
  const { group } = yield* landmarkSteps(T, turned, { ...opts, only: LENT[key] });
  yield* condenseSteps(group, m => m.material.unpacks);
  const [x, z] = convert(HOME, key, 0, 0);
  group.position.set(x, 0, z);
  group.rotation.y = MAPS[HOME].angle - MAPS[key].angle;
  return { group, rings: rings(key) };
}
