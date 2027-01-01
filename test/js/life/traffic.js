// Moving traffic. The contract is at the top of js/life/index.js. This file puts the parts together:
//   traffic-graph.js  the lanes, read off the street network       traffic-sim.js   how the cars drive
//   traffic-crash.js  boxes touching, and you hitting a car        traffic-cars.js  how they look
import { laneGraph } from './traffic-graph.js';
import { createSim } from './traffic-sim.js';
import { carSteps, KINDS } from './traffic-cars.js';
import { strike, pushOut, gapTo } from './traffic-crash.js';
import { onTod, tod } from '../night.js';
import { MAPS, margin } from '../aerial/maps.js';
import { painted } from '../aerial/decks.js';

// metres: how much main-street lane there is per car. Phones get fewer cars on fewer blocks.
const DESKTOP = { max: 64, reach: 230, metres: 34 }, PHONE = { max: 32, reach: 150, metres: 40 };

export function* trafficSteps(T, ctx) {
  const { key, world, height, props, streets, mobile } = ctx, size = mobile ? PHONE : DESKTOP, map = MAPS[key];
  const graph = ctx.lanes || (yield* laneGraph(world, height, { signals: props.signals, painted: line => painted(key, line), edge: (x, z) => margin(map, x, z), solid: (x, z, r) => world.collide(x, z, r).hit }));
  yield;
  // A house between two places on the street: what is behind it cannot be seen.
  const hides = (ax, az, bx, bz) => {
    const d = Math.hypot(bx - ax, bz - az);
    for (let s = 6; s < d - 3; s += 5) if (world.buildingAt(ax + (bx - ax) * s / d, az + (bz - az) * s / d)) return true;
    return false;
  };
  let clock = 0;
  const sim = createSim(graph, { ...size, spatial: !!ctx.lanes, kinds: KINDS, seed: 7719, collide: world.collide, height, hides, level: () => tod.cur?.cars ?? 1 });
  const lot = ctx.parking, room = size.max + (lot?.room || 0), cars = yield* carSteps(T, { max: size.max, mobile, lot: lot?.room });
  lot?.join(sim, size.max);
  onTod('traffic-' + key, cars.tod);

  // Is a car in the sun or in the shade of a house? Looked up twice a second and eased, car by car.
  const lit = new Float32Array(room), aim = new Float32Array(room), due = new Float64Array(room), born = new Float64Array(room).fill(-1);
  function shaded(x, y, z) {
    const s = cars.sun, flat = Math.hypot(s.x, s.z) || 1, dx = s.x / flat, dz = s.z / flat, rise = s.y / flat;
    for (let d = 3; d < 90 && d * rise < 70; d += 5) { const b = world.buildingAt(x + dx * d, z + dz * d); if (b && b.h > y + d * rise) return true; }
    return false;
  }
  // Where your car comes to the road: in a lane, pointing the way that lane goes, clear of the cars, the lines and the junctions.
  function berth(x, z, yaw) {
    const fx = Math.sin(yaw), fz = -Math.cos(yaw); let best = null, cost = 60;
    for (const l of graph.nearby?.(x, z, cost) || graph.links) {
      if (!l.edge || l.slim || l.halt < 24) continue;
      for (let i = 1; i < l.n - 1; i++) {
        const px = l.x[i], pz = l.z[i], s = i * l.ds, d = Math.hypot(px - x, pz - z); if (d > cost || s < 8 || s > l.halt - 10) continue;
        const ux = l.x[i + 1] - px, uz = l.z[i + 1] - pz, n = Math.hypot(ux, uz) || 1, w = d + (ux * fx + uz * fz < 0 ? 12 : 0); if (w >= cost) continue;
        let free = !world.collide(px, pz, 1.25).hit;
        for (let k = 0; k < sim.list.length && free; k++) { const c = sim.list[k], a = ((c.x - px) * ux + (c.z - pz) * uz) / n, b = ((c.x - px) * uz - (c.z - pz) * ux) / n; if (Math.abs(b) < 2.4 && a < 12 && a > -11 - c.v * 2.5) free = false; }
        if (free) { cost = w; best = { x: px, z: pz, heading: Math.atan2(ux, -uz) }; }
      }
    }
    return best;
  }
  let dt = 0;
  function sun(c) {
    if (c.lot) return lot.lit(c, cars.sun, shaded);
    const i = c.id, fresh = born[i] !== c.born;
    if (fresh || clock > due[i]) { born[i] = c.born; due[i] = clock + .35 + i % 7 * .04; aim[i] = shaded(c.x, c.y, c.z) ? 0 : 1; if (fresh) lit[i] = aim[i]; }
    return lit[i] += (aim[i] - lit[i]) * Math.min(1, dt * 5);
  }

  const frustum = new T.Frustum(), both = new T.Matrix4(), ball = new T.Sphere(new T.Vector3(), 5);
  const look = { x: 0, z: 0, high: false, sees(x, z) { ball.center.set(x, height(x, z) + 1, z); return frustum.intersectsSphere(ball); } };
  function update(step, view) {
    const camera = view.camera; dt = step; clock = view.clock;
    frustum.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    look.x = camera.position.x; look.z = camera.position.z; look.high = view.high;
    sim.step(step, view, look, ctx.others.people?.list);
    lot?.update(step, view);
    cars.draw(sim.list, camera, frustum, clock, sun, lot?.cars);
  }

  // Cars are solid to whoever walks: pushed out to the side, but never into a wall.
  let drawn = () => true;
  const solid = c => c.fade > .3 && (c.mode || drawn(c.x, c.z)), none = [], near = (x, z, far) => { let out = none; for (const k of sim.kin) if (k.on && Math.abs(k.x - x) + Math.abs(k.z - z) < far && k.solid()) out = [...out, k]; for (const k of sim.lot) if (k.on && Math.abs(k.x - x) + Math.abs(k.z - z) < far) out = [...out, k]; return out; };
  const walk = world.moveWalker;
  world.moveWalker = (state, dx, dz, radius = .31) => {
    walk(state, dx, dz, radius);
    for (let i = 0; i < sim.list.length + sim.guests.length; i++) {
      const c = sim.list[i] || sim.guests[i - sim.list.length];
      if (Math.abs(c.x - state.x) + Math.abs(c.z - state.z) < 12 && Math.abs(c.y - height(state.x, state.z)) < 2.5 && (i >= sim.list.length || solid(c)) && pushOut(c, state, radius)) walk(state, 0, 0, radius);
    }
    for (const k of near(state.x, state.z, 12)) if (Math.abs(k.y - height(state.x, state.z)) < 2.5 && pushOut(k, state, radius)) walk(state, 0, 0, radius);
  };

  return {
    group: cars.group, list: sim.list, hit(x, z, r) { const c = sim.hit(x, z, r); return c && solid(c) ? c : near(x, z, 12 + r).find(k => gapTo(k, x, z) < r) || null; }, update, sim, cars,
    // js/drive/session.js: your car against these, after its own step; the speed of a fresh blow, else 0. And where you left it.
    strike(car, me, fromX, fromZ) { const own = strike(car, me, sim.list, fromX, fromZ, solid), next = near(car.x, car.z, 40); if (!next.length) return own; const v = strike(car, me, next, fromX, fromZ, () => true); for (const k of next) k.settle(); return Math.max(own, v); }, setStill: sim.setStill, berth, setDrawn(f) { drawn = f; },
    dispose() { world.moveWalker = walk; sim.dispose(); },
  };
}
