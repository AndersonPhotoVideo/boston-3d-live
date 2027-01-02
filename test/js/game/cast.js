import { createPeople } from './cast-people.js';
import { createFight } from './cast-fight.js';
import { createPlayer } from './cast-player.js';
import { createBeasts } from './cast-beasts.js';
import { createRide } from './cast-ride.js';
import { LOOKS } from './cast-looks.js';
import { createHull } from './cast-hull.js';
import { createGuard } from './cast-guard.js';

const { sin, cos, abs, hypot, min, max } = Math;

export function create(G) {
  const env = { car: { on: false, x: 0, z: 0, fx: 0, fz: 0, v: 0, vy: 0, hl: 2.3, hw: 1, top: 1.35, y: 0, mx: 0, mz: 0, gone: false, lost: 0, thump: 0 }, floor: G.ground, free: false,
    slide(p, dx, dz, r) { if (env.free) { p.x += dx; p.z += dz; return; } const w = G.city.world; if (w.submerged?.(p.x + dx, p.z + dz) && !w.submerged(p.x, p.z)) return; w.moveWalker(p, dx, dz, r); } };
  const people = createPeople(G, { env }), beasts = createBeasts(G, people), fight = createFight(G, people, beasts, env), player = createPlayer(G, people, beasts, fight);
  people.hull = createHull(people); const guard = people.guard = createGuard(G, people, env, people.hull); people.Actor.prototype.touched = function (p, d) { this.struckPart = ''; if (!people.D || !(this.row >= 0) || this.body) return true; const q = people.hull.ray(this, p.x - d.x * .5, p.y - d.y * .5, p.z - d.z * .5, d.x, d.y, d.z, .06); if (!q || q.t > 1.4) return false; this.struckPart = q.part; p.set(q.x, q.y, q.z); return true; };
  const ride = createRide(G, people, beasts, fight, player);
  beasts.fight = fight; let mid = 0, shots = 0, carry = 0;

  G.host.guns?.also?.(() => [...people.all, ...(beasts?.all || []).filter(b => !b.spec.pet)]);
  function hook() {
    const p = G.life?.people; if (!p || p.pedHit) return; const { hit, shot, struck } = p; p.pedHit = hit;
    p.hit = (x, z, r) => people.hit(x, z, r) || beasts?.hit(x, z, r) || hit(x, z, r);
    p.shot = (a, dx, dz, push) => a.hurtBy ? shotAt(a, dx, dz, push) : shot(a, dx, dz, push);
    p.struck = (c, me) => { env.car.hl = me.hl; env.car.hw = me.hw; mid = me.mid || 0; env.car.top = me.top || 1.35; const n = struck(c, me), t = env.car.thump; if (t) { c.vx *= 1 - min(.12, env.car.lost); env.car.thump = env.car.lost = 0; } return max(n, t); };
  }
  const shotAt = (a, dx, dz, push = 3) => { const l = hypot(dx, dz) || 1; return a.hurtBy((18 + push * 5) * (a.struckPart === 'head' ? 1.6 : 1), dx / l, dz / l, { push: push * .8, by: 'gun', floor: push > 4.5, part: a.struckPart === 'head' ? 'head' : 'body' }); };
  function wild() {
    const n = G.host.guns.stats.shots; if (n === shots) return; shots = n; if (G.life?.people) return; const c = G.camera, d = G.host.guns.line;
    for (let t = .6; t < 90; t += .3) { const x = c.position.x + d.x * t, y = c.position.y + d.y * t, z = c.position.z + d.z * t, g = G.ground(x, z); if (y < g || G.city.world.buildingAt(x, z)) return; const a = people.hit(x, z, .02) || beasts?.hit(x, z, .02); if (a && y < g + a.height) { shotAt(a, d.x, d.z); return; } }
  }
  function drive(dt) {
    const C = env.car, c = G.me.car ? G.session.car : null; C.on = !!c; if (c) { C.fx = sin(c.heading); C.fz = -cos(c.heading); C.x = c.x; C.z = c.z; C.mx = c.x + C.fx * mid; C.mz = c.z + C.fz * mid; C.v = c.vx; C.vy = c.vy || 0; C.y = G.me.y; }
    for (const a of [...people.all, ...(beasts?.all || [])]) {
      if (a.body || a.hidden || a.indoors || a.mount_ || !a.solid) continue;
      if (c && abs(a.y - C.y) < 2) { const x = a.x - C.mx, z = a.z - C.mz, f = x * C.fx + z * C.fz, l = -x * C.fz + z * C.fx, out = a.r * .7; if (abs(f) < C.hl + out && abs(l) < C.hw + out) { const v = abs(C.v); if (v > 1.6) { const s = Math.sign(C.v) || 1; C.thump = max(C.thump, min(1, .3 + v / 14)); C.lost += a.mass || .05; a.hurtBy(v > 9 ? 60 : 12 + v * 3, C.fx * s, C.fz * s, { push: min(11, 1.8 + v * .55), by: 'car', floor: true, off: l }); } else { const side = l >= 0 ? 1 : -1, push = (C.hw + out - abs(l) + .02) * side; a.x += -C.fz * push; a.z += C.fx * push; } } }
    }
    carry += dt; if (carry < .1) return; carry = 0; const t = G.life?.traffic; if (!t?.hit) return;
    for (const a of people.all) if (!a.body && !a.indoors && !a.mount_ && a.d2 < 3600) { const k = t.hit(a.x, a.z, .12), v = abs(k?.v || 0); if (v > 2.5) { const h = k.h ?? k.heading ?? 0; a.stopWay?.(false); a.knock(sin(h), -cos(h), min(6, 1.5 + v * .4)); fight.sound('thump', a.spot); } }
  }

  const api = {
    ride, mount: b => ride.mount(b || beasts.all.filter(x => x.who === 'horse').sort((p, q) => p.d2 - q.d2)[0]), dismount: () => ride.dismount(),
    beasts, animals: beasts.all, beast: (who, opts) => beasts.spawn(who, opts),
    looks: LOOKS, people, actors: people.all, fight, player, env, guard, spawn: (who, opts) => people.spawn(who, opts), load: () => people.ready(), async dressed(...who) {
      await people.ready(); const W = people.W, late = new Promise(ok => setTimeout(ok, 9000)), jobs = [];
      for (const w of who) { if (LOOKS[w]) W?.want(LOOKS[w], LOOKS[w].hold); else jobs.push(beasts.load(w)); if (w === 'mack') jobs.push(people.rig('mack')); }
      W?.finish(); await Promise.race([Promise.all(jobs), late]); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    }, async warm() { await people.ready(); const W = people.W; if (!W) return; W.want(LOOKS.goon); while (W.waiting) { W.clear(); await new Promise(requestAnimationFrame); } await beasts.load('goose'); }, brawl: (a, o) => fight.brawl(a, o), calm: () => fight.calm(), get enemies() { return fight.enemies; }, drop: fight.drop, puff: a => fight.vape(a), punch: player.punch, toss: player.toss,
    clear() { for (const a of [...people.all]) a.free(); for (const b of [...beasts.all]) b.free(); },
    update(dt) { hook(); wild(); drive(dt); fight.update(dt); beasts.update(dt); guard.update(dt); people.update(dt); player.update(dt); ride.late(dt); for (const a of people.all) if (a.act === 'puff' && a.actT > .95 && !a.blown) { a.blown = true; fight.vape(a); } else if (a.act !== 'puff') a.blown = false; },
  };
  return api;
}
