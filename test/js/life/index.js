// Street life: moving cars (traffic.js) and people (people.js) in the districts listed in LIVE.
// One per district, made with it and let go with it (walk.js), so two districts never share state.
// ?life=off leaves it out, ?life=traffic or ?life=people keeps one half.
//
// Each half is a generator (js/steps.js): function* xxxSteps(T, ctx) returning
//   { group, update(dt, view), list, hit(x, z, r), setReach?(k), dispose?() }
// ctx   { key, world, height(x,z), props, streets, mobile, others: { traffic, people } }   others is filled in once both exist
//         props.signals: [{ J:[x,z], piece, d:[dx,dz] (out of the junction), t (metres to the mouth), lamp(clock) -> 0 red 1 amber 2 green }]
//         world.pieces: street pieces { line|drawn, w, oneway, name, type, service, bridge }; world.junctions: { J, list:[{ pc, d, t }] }
// view  { clock, x, z, camera, high, player: { x, z, yaw, speed, car (true at the wheel), hl, hw (half length and width, metres) } }
//         high: seen from above the rooftops or the overview. x/z: the walker, the car, or the point under the flying camera.
// list  what is live now, reused every frame, no allocation:
//         traffic: { x, z, h (heading as the car's: 0 = -z, clockwise), v (m/s), hl, hw }     people: { x, z, h, v, r }
// hit   null, or the thing of `list` whose outline is within r of (x, z): the player's car and the walker ask this.
import { trafficSteps } from './traffic.js';
import { peopleSteps } from './people.js';

const LIVE = new Set(['backbay', 'cambridgeport', 'common', 'beacon', 'charlestown', 'chinatown', 'civic', 'dorchester', 'eastcambridge', 'fenway', 'kendall', 'northeastern', 'northend', 'seaport', 'southend', 'zakim']);
const want = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('life');

export function* lifeSteps(T, ctx) {
  if (!LIVE.has(ctx.key) || want === 'off') return null;
  const group = new T.Group(), others = ctx.others = {};
  group.name = 'Street life';
  const halves = [];
  for (const [name, steps] of [['traffic', trafficSteps], ['people', peopleSteps]]) {
    if (want && want !== name) continue;
    const half = others[name] = yield* steps(T, ctx);
    half.group.name = 'Street life: ' + name;
    group.add(half.group);
    halves.push(half);
  }
  return {
    group, ...others,
    update(dt, view) { for (const h of halves) h.update(dt, view); },
    hit(x, z, r) { for (const h of halves) { const o = h.hit(x, z, r); if (o) return o; } return null; },
    dispose() { for (const h of halves) h.dispose?.(); },
  };
}
