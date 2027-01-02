import { overlap, touch, ram, aim } from '../life/traffic-crash.js';
import { wrap } from './motors-road.js';
import { fitHitstop } from './hitstop.js';

const { sin, cos, hypot, abs, max, min, exp, sign, random, PI } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

export function createRide(G, { floor, fx, cars, prey, hot }) {
  const { T, camera } = G, L = floor.make(), touchy = matchMedia('(pointer:coarse)').matches;
  const me = { damage: 0, tank: 1, boosting: false, wrecked: false, countdown: 0, thrust: 13, drain: .3, refill: .045, toughness: 1, assist: 1, invincible: false };
  const pre = { vx: 0, vy: 0, yaw: 0, wx: 0, wz: 0 }, hook = { fov: 0 }, stop = G.params.get('hitstop') === '0' ? null : fitHitstop(G); G.hitstop = stop; let struck = 0;
  let shake = 0, wish = false, clock = 0, crashAt = -9, puff = 0, flame = 0, stuck = 0, roadAt = 0, road = null, roadH = 0, hits = [], flip = 0, shakeT = 0, kick = 0, lastBlow = 0, plowAt = 0;
  const trick = { drift: null, near: new Map(), wrong: null, combo: 0 };
  const S = () => G.session, sound = () => G.mods.sound;

  hook.floor = floor.at; hook.steady = () => G.busy === 'race';
  hook.contact = hit => {
    const c = S().car; if (hit.kind === 'ground' && hit.dv > 2.4) { const s = sin(c.heading), k = -cos(c.heading), f = -hit.z * .6; fx.sparks(c.x + s * f - k * hit.x * .7, L.y + .1, c.z + k * f + s * hit.x * .7, min(12, 3 + hit.dv * 1.5 | 0)); sound()?.play?.('crash', { vol: min(.4, hit.dv * .05), rate: .7 }); }
    if (hit.kind !== 'ground') struck = max(struck, hit.dv); hit.car = hot.proxy() || hit.car; G.emit('impact', hit);
  };
  let pill = false, grind = 0;
  function follow(B, dt) {
    const c = S().car, o = B.out; L.live = true; L.y = B.level; L.vy = B.vy; L.air = B.air; L.pitch = -o.pitch; L.roll = o.roll; L.squash = L.sv = 0; L.bump = 0; L.landed = null; pose.y = L.y;
    if (dt && B.wild && B.up < .4 && !B.flip && !B.air) { const v = hypot(B.vx, B.vz); if (v > 1.5) { grind += dt * min(40, v * 5); while (grind > 1) { grind--; fx.sparks(B.x + (random() - .5) * 1.4, B.gy + .06, B.z + (random() - .5) * 1.4, 1, -B.vx * .1, -B.vz * .1); } } }
    if (B.landed) { L.landed = B.landed; B.landed = null; if (dt && !B.wild) landed(L.landed); }
    const over = B.wild && B.up < .5 && B.over > .5 && !B.flip && S().active; if (over !== pill) { pill = over; G.mods.ui?.prompt?.('flipped', over ? { label: 'Get out', key: 'E', icon: 'car', near: 0, run: () => G.host.setDrive(false) } : null); }
    return pose;
  }
  const bodied = () => { const s = S(); return s?.vehicle.body || null; };
  hook.pose = dt => {
    const B = bodied(); if (B) return follow(B, dt);
    const c = S().car; floor.ride(L, dt, c.x, c.z, c.heading, c.vx, (S().size?.length || 4.4) * .3);
    c.air = L.air; pose.y = L.y; pose.pitch = -L.pitch; pose.roll = L.roll;
    if (dt) c.pose.heave = clamp(c.pose.heave - L.squash * .5, -.12, .12);
    if (L.landed) landed(L.landed);
    if (L.bump) { shake = max(shake, .12 * L.bump); }
    return pose;
  };
  const pose = { y: 0, pitch: 0, roll: 0 };
  function landed(l) {
    if (l.hop) return;
    shake = max(shake, clamp(l.speed * .075, .1, .8)); const c = S().car;
    for (let i = 0; i < 6; i++) fx.dust(c.x, L.y, c.z, 1.5);
    if (l.speed > 3) sound()?.play?.('crash', { vol: clamp(l.speed / 16, .15, .6), rate: .7 });
    if (l.t > .45) G.emit('jump', { seconds: +l.t.toFixed(2), height: +l.height.toFixed(1), metres: +l.metres.toFixed(1), points: Math.round(l.t * 120 + l.metres * 4) });
    if (l.t > .45) me.tank = min(1, me.tank + l.t * .18);
  }

  hook.seat = () => { L.live = false; crashAt = -9; stuck = 0; trick.drift = trick.wrong = null; trick.near.clear(); if (me.wrecked) repair(); pre.vx = pre.vy = pre.wx = pre.wz = 0; struck = 0; hot.seated?.(); };
  hook.impact = force => { lastBlow = max(lastBlow, force); };

  function crash(force) {
    const c = S().car, dvx = c.vx - pre.vx, dvy = c.vy - pre.vy, n = hypot(dvx, dvy) || 1, f = -dvx / n, l = -dvy / n; crashAt = clock;
    const s = sin(c.heading), k = -cos(c.heading), o = S().outline, x = c.x + s * f * o.hl + k * l * o.hw, z = c.z + k * f * o.hl - s * l * o.hw, y = L.y + .6;
    shake = max(shake, clamp(force / 22, .08, .9));
    fx.sparks(x, y, z, min(14, 3 + force | 0), -(s * f + k * l), -(k * f - s * l)); if (force > 7) { fx.glass(x, y + .3, z, min(14, force | 0), L.y); sound()?.play?.('glass', { vol: min(.7, force / 22) }); }
    sound()?.play?.('crash', { vol: clamp(force / 16, .15, 1) });
    if (force > 6 && !me.invincible) { hurt((force - 5) * .0072, f, l, force); G.emit('hurt', { by: 'crash', amount: Math.round((force - 6) * .5) }); }
    G.emit('crash', { force: +force.toFixed(1), damage: me.damage, kind: hot.kind?.() });
    trick.drift = null; trick.near.clear();
  }
  function hurt(n, f = 1, l = 0, force = 8) {
    if (me.wrecked) return; me.damage = clamp(me.damage + n / (me.toughness * hot.tough()), 0, 1); hot.dent(f, l, force, me.damage);
    if (me.damage >= 1 && !me.countdown) { me.countdown = 3.4; G.emit('burning', { seconds: 3.4 }); G.mods.ui?.toast?.('Get out. GET OUT.', { icon: 'fire', tone: 'bad', ms: 2600 }); }
  }
  function repair() { me.damage = 0; me.countdown = 0; me.wrecked = false; hot.mend(); }
  function clear() {
    const c = S().car, st = G.state, dx = st.x - c.x, dz = st.z - c.z, d = hypot(dx, dz) || 1, W = G.city.world, p = { x: st.x, z: st.z }; for (let i = 0; i < 14; i++) W.moveWalker(p, dx / d * .3, dz / d * .3, .31); st.x = p.x; st.z = p.z; st.yaw = Math.atan2(c.x - p.x, -(c.z - p.z)); st.pitch = 0;
  }
  function wreck() {
    if (me.wrecked) return; const s = S(); me.countdown = 0; me.wrecked = true; me.damage = 1; boost(false);
    const spot = s?.active ? { x: s.car.x, z: s.car.z } : s?.parked; if (!spot) return; const inside = !!s.active;
    hot.dent(0, 0, 0, 2); cars.boom(spot.x, spot.z, floor.at(spot.x, spot.z), hot.proxy(), 'wreck');
    if (inside) { s.car.vx *= .2; s.car.vy = 0; G.emit('hurt', { by: 'boom', amount: 70 }); G.after(.7, () => { if (S()?.active && me.wrecked) { G.host.setDrive(false); S().disown(); clear(); } G.after(.9, hot.junk); }); } else hot.junk();
    G.emit('wreck', { inside, kind: hot.kind?.() });
  }
  function blast(x, z, R, power) {
    const s = S(), at = s?.active ? s.car : G.me, dx = at.x - x, dz = at.z - z, d = hypot(dx, dz); if (d > R) return; const k = 1 - d / R;
    if (s?.active) { const h = s.car.heading, w = 9 * k * power, nx = dx / (d || 1), nz = dz / (d || 1); s.car.vx += (nx * sin(h) - nz * cos(h)) * w; s.car.vy += (-nx * cos(h) - nz * sin(h)) * w; s.car.yawRate += (random() - .5) * 3 * k; const B = bodied(); if (B) { const jf = (nx * sin(h) - nz * cos(h)) * w * B.M, jl = (-nx * cos(h) - nz * sin(h)) * w * B.M; B.kick(jf, jl, 4.5 * k * power * B.M, 0, 0); B.wr += (random() - .5) * 2 * k; } else if (!L.air) { L.air = true; L.hop = false; L.vy = 5 * k; L.t = L.top = 0; L.x0 = s.car.x; L.z0 = s.car.z; } if (d > .5) hurt(k * .4); }
    else if (!G.state.gunner) G.emit('hurt', { by: 'boom', amount: Math.round(80 * k) });
  }
  function boost(on) { wish = !!on; if (!on) me.dry = false; if (!on) me.boosting = false; }

  const box = { x: 0, z: 0, h: 0, hl: 2.3, hw: .95 };
  function meet(c, o, px, pz) {
    if (o.driven || abs(o.x - c.x) + abs(o.z - c.z) > 18 || abs(o.lift.y - L.y) > 1.2) return 0;
    const O = S().outline, s = sin(c.heading), k = -cos(c.heading), gone = hypot(c.x - px, c.z - pz), steps = gone < 14 ? min(6, Math.ceil(gone / .8) || 1) : 1; box.hl = O.hl; box.hw = O.hw; box.h = c.heading;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, x = px + (c.x - px) * t, z = pz + (c.z - pz) * t; box.x = x + s * O.mid; box.z = z + k * O.mid;
      if (!overlap(box, o, .02)) continue;
      if (S().spec?.climbs) { cars.damage(o, .035, 'you'); return 0; }
      if (O.body) {
        const nx = touch.nx, nz = touch.nz, deep = touch.depth, v = c.vx; aim(c, O, box.x, box.z); const closing = ram(c, O, o, nx, nz, deep, x, z, s, k, k, -s, o.job === 'chase' ? .85 : 1);
        if (closing > 2.5) { cars.damage(o, (closing - 2) * .021 * (O.m / 1500), 'you'); if (o.job === 'chase') { o.cool = (2 + random() * 3) * (1.5 - o.opts.aggression * .7); o.mood = 'tail'; o.moodT = 1; } o.onHit?.(closing); }
        return closing;
      }
      const nx = touch.nx, nz = touch.nz, M = S().rig.dyn.M || 1450, share = o.mass / (M + o.mass), deep = touch.depth;
      c.x = x + nx * deep * share; c.z = z + nz * deep * share; o.x -= nx * deep * (1 - share); o.z -= nz * deep * (1 - share);
      const wx = s * c.vx + k * c.vy, wz = k * c.vx - s * c.vy, vn = (wx - o.vx) * nx + (wz - o.vz) * nz;
      if (vn >= 0) return 0;
      const J = -vn * 1.2, mine = J * share, fair = mine * (o.job === 'chase' ? .8 : 1), hx = box.x - nx * O.hw * .9, hz = box.z - nz * O.hw * .9;
      c.vx += (nx * s + nz * k) * fair; c.vy += (nx * k - nz * s) * fair;
      c.yawRate -= clamp(((hx - c.x) * nz - (hz - c.z) * nx) * fair * .13, -1.3, 1.3);
      const bite = o.hp < 99 ? J * (1 - share) * (hypot(wx, wz) > hypot(o.vx, o.vz) ? 1.15 : 1) : 0; cars.shove(o, -nx * bite, -nz * bite, hx, hz);
      if (-vn > 2.5) { cars.damage(o, (-vn - 2) * .021 * (M / 1500), 'you'); if (o.job === 'chase') { o.cool = (2 + random() * 3) * (1.5 - o.opts.aggression * .7); o.mood = 'tail'; o.moodT = 1; } o.onHit?.(-vn); }
      return -vn;
    }
    return 0;
  }

  hook.step = (dt, px, pz) => {
    const s = S(), c = s.car, inp = s.input; clock += dt; if (!dt) return;
    let blow = 0; for (let i = cars.list.length - 1; i >= 0; i--) blow = max(blow, meet(c, cars.list[i], px, pz));
    if (blow > 1.5) lastBlow = max(lastBlow, blow * .75);
    const b = floor.blocks(c.x, c.z, c.heading, s.outline.hl, L.y);
    if (b) { c.x += b.nx * b.depth; c.z += b.nz * b.depth; const h = c.heading, v = (c.vx * sin(h) - c.vy * cos(h)) * b.nx + (-c.vx * cos(h) - c.vy * sin(h)) * b.nz; if (v < 0) { const j = -1.3 * v; c.vx += (b.nx * sin(h) - b.nz * cos(h)) * j; c.vy += (-b.nx * cos(h) - b.nz * sin(h)) * j; lastBlow = max(lastBlow, -v); } }
    const jolt = lastBlow; lastBlow = 0; if (jolt > 2.5 && clock - crashAt > .3) crash(jolt); else if (jolt > 1.2) shake = max(shake, .1);
    if (stop && max(jolt, struck) > 2.5 && G.busy !== 'cut') slam(c); struck = 0;

    if (G.busy !== 'cut') {
      nitro(dt, c); help(dt, c, inp); tricks(dt, c, inp);
    }
    if (me.damage > .4 && !me.wrecked) { puff += dt * (me.damage > .8 ? 11 : 5); while (puff > 1) { puff--; engineAt(c); fx.smoke(P.x, P.y, P.z, me.damage > .8 ? .9 : .25, .9, c.vx * sin(c.heading) * .5, -c.vx * cos(c.heading) * .5); } }
    if (me.damage > .84 && !me.wrecked && random() < dt * 22 * me.damage) { engineAt(c); fx.fire(P.x, P.y, P.z, .9); }
    pre.vx = c.vx; pre.vy = c.vy; pre.yaw = c.yawRate; const s0 = sin(c.heading), k0 = cos(c.heading); pre.wx = s0 * c.vx - k0 * c.vy; pre.wz = -k0 * c.vx - s0 * c.vy;
  };
  function slam(c) {
    const s = sin(c.heading), k = cos(c.heading), dx = s * c.vx - k * c.vy - pre.wx, dz = -k * c.vx - s * c.vy - pre.wz, n = hypot(dx, dz);
    if (n > 2.5) stop.hit(n, clock, (k * dz - s * dx) / n, (k * dx + s * dz) / n);
  }
  const P = new T.Vector3();
  function engineAt(c) { const o = S().outline, q = o.hl - .5; P.set(c.x + sin(c.heading) * q, L.y + min(1.3, (o.top || 1.3) * .62), c.z - cos(c.heading) * q); }

  function nitro(dt, c) {
    const was = me.boosting; me.boosting = wish && !me.dry && me.tank > (was ? 0 : .06) && !me.wrecked;
    if (me.boosting) {
      me.tank = max(0, me.tank - me.drain * dt); if (!me.tank) me.dry = true; if (!L.air) c.vx += me.thrust * max(.15, 1 - (max(0, c.vx) / 92) ** 2) * dt; else c.vx += 4 * dt; shake = max(shake, .085);
      if (!was) { sound()?.play?.('boost', { vol: .9 }); kick = 1; G.emit('boost', { on: true, tank: me.tank }); }
      const o = S().outline, h = c.heading, s = sin(h), k = -cos(h), q = -o.hl + o.mid - .12; flame += dt;
      for (const e of [-.42, .42]) {
        const x = c.x + s * q - k * e * o.hw * 1.1, z = c.z + k * q + s * e * o.hw * 1.1, y = L.y + .42, f = .85 + random() * .3;
        fx.put(x - s * .1, y, z - k * .1, .17, 1.5, 1.9, 3, 1, 1); fx.put(x - s * .35 * f, y, z - k * .35 * f, .3 * f, .25, .75, 2.8, .8, 1); fx.put(x - s * .75 * f, y + .02, z - k * .75 * f, .3 * f, .5, .35, 1.8, .55, 1); if (random() < dt * 40) fx.emit(2, x - s * .5, y, z - k * .5, s * c.vx * .72, .5, k * c.vx * .72, .16 + random() * .1, .3, .08, 1.6, .55, .25, .8, { drag: 0, tall: 1 });
      }
      fx.put(c.x + s * (q - 1.5), L.y, c.z + k * (q - 1.5), 2.2, .35, .55, 1.6, .05 + .3 * fx.night, 4);
    } else {
      me.tank = min(1, me.tank + me.refill * dt); if (was) G.emit('boost', { on: false, tank: me.tank });
    }
  }

  function help(dt, c, inp) {
    const B = bodied(); if (B?.wild) { stuck = 0; return; }
    const v = c.vx, still = clock - crashAt;
    if (still < .7) { c.yawRate *= exp(-dt * (B?.dazed ? .8 : 3.5)); if (abs(c.vy) > 3) c.vy *= exp(-dt * (B?.dazed ? .6 : 2.5)); }
    const W = G.city.world, gas = inp.throttle > .4 && c.gear >= 0;
    if (gas && c.speedMs < 3 && !L.air && !me.wrecked) {
      stuck += dt;
      if (stuck > .28) {
        const o = S().outline, h = c.heading, s = sin(h), k = -cos(h), r = o.hw + .35, a = W.collide(c.x + s * (o.hl - o.hw + .2), c.z + k * (o.hl - o.hw + .2), r); let nx = a.hit ? a.nx : 0, nz = a.hit ? a.nz : 0;
        if (!a.hit && cars.sim) { box.x = c.x + s * .4; box.z = c.z + k * .4; box.h = h; for (const q of [...cars.sim.list, ...cars.next(c.x, c.z, 14), ...cars.list]) if (!q.driven && abs(q.x - c.x) + abs(q.z - c.z) < 14 && overlap(box, q, .15)) { nx = touch.nx; nz = touch.nz; if (clock > plowAt) { plowAt = clock + .3; const heft = min(1.4, (S().rig.dyn.M || 1450) / (q.mass || (q.hl > 4 ? 9000 : 1500))) * 3.4; q.knock((s * .8 - nx * .4) * heft, (k * .8 - nz * .4) * heft, c.x + s * o.hl, c.z + k * o.hl); } break; } }
        if (nx || nz) {
          const steer = abs(inp.steerCmd) > .2 ? -sign(inp.steerCmd) : 0, side = steer || (-nx * k + nz * s >= 0 ? 1 : -1), rate = min(1, (stuck - .2) * 4);
          c.heading += side * 2.1 * dt * rate; c.x += (nx * 1.5 + -k * side * .6) * dt * rate; c.z += (nz * 1.5 + s * side * .6) * dt * rate;
        }
      }
      if (stuck > 3.2) { stuck = 0; flip = .5; const r = W.nearestRoadPoint(c.x, c.z); if (r && r.dist < 14) S().resetRoad(); }
    } else stuck = max(0, stuck - dt * 3);
    if (!me.assist || abs(v) < 8 || L.air || inp.handbrake) return;
    if (clock > roadAt) { roadAt = clock + .12; road = W.nearestRoadPoint(c.x, c.z); if (road && road.dist > (road.width || 8) / 2 + 2) road = null; if (road) { roadH = road.heading; if (abs(wrap(roadH - c.heading)) > PI / 2) roadH = wrap(roadH + PI); } }
    const free = 1 - min(1, abs(inp.steerCmd) * 2.2), off = road ? wrap(roadH - c.heading) : 9, slip = abs(Math.atan2(c.vy, abs(v)));
    if (free > 0 && abs(off) < .42 && slip < .16) c.heading += clamp(off * 1.25, -.3, .3) * dt * free * me.assist * (touchy ? 1 : .55);
    if (still > .5 && slip > .3 && inp.steerCmd === 0 && !(inp.throttle > .85 && c.gear < 3)) c.yawRate *= exp(-dt * 1.6);
  }

  function tricks(dt, c, inp) {
    const v = hypot(c.vx, c.vy), slip = Math.atan2(c.vy, max(.1, abs(c.vx))), d = trick.drift;
    if (v > 7 && abs(slip) > .2 && abs(slip) < 1.7 && !L.air && c.vx > 0) {
      const t = d || (trick.drift = { seconds: 0, metres: 0, angle: 0, points: 0, hold: 0 }); t.hold = 0; t.seconds += dt; t.metres += v * dt; t.angle = max(t.angle, abs(slip)); t.points += abs(slip) * v * dt * 5; me.tank = min(1, me.tank + dt * .06);
    } else if (d) { d.hold += dt; if (d.hold > .45) { if (d.seconds > .5) G.emit('drift', { seconds: +d.seconds.toFixed(2), metres: Math.round(d.metres), angle: Math.round(d.angle * 57.3), points: Math.round(d.points) }); trick.drift = null; } }
    const O = S().outline, s = sin(c.heading), k = -cos(c.heading), wx = s * c.vx + k * c.vy, wz = k * c.vx - s * c.vy;
    if (v > 11) { if (cars.sim) for (const o of cars.sim.list) pass(o); for (const o of cars.list) if (!o.driven && !o.left && !o.wrecked) pass(o); }
    function pass(o) {
      const dx = o.x - c.x, dz = o.z - c.z; if (abs(dx) + abs(dz) > 10) return; const f = dx * s + dz * k, l = -dx * k + dz * s, across = abs(sin(o.h) * -k - cos(o.h) * s), wide = o.hw + (o.hl - o.hw) * across, gap = abs(l) - O.hw - wide, rel = hypot(wx - o.vx, wz - o.vz);
      if (abs(f) > O.hl + 1.5 || gap > 1.15 || gap < -.1 || rel < 8.5) return; const t = trick.near.get(o); if (t) t.gap = min(t.gap, gap); else trick.near.set(o, { gap, at: clock, speed: rel });
    }
    for (const [o, t] of trick.near) if (!t.done && clock - t.at > .38) { t.done = true; if (clock - crashAt > .5) { me.tank = min(1, me.tank + .07); G.emit('nearmiss', { gap: +max(0, t.gap).toFixed(2), speed: +t.speed.toFixed(1), points: Math.round((1.3 - max(0, t.gap)) * t.speed * 4) }); sound()?.play?.('whoosh', { vol: .7 }); } } else if (t.done && clock - t.at > 3) trick.near.delete(o);
    let wrong = false;
    if (road && v > 9 && c.vx > 0) {
      const h = road.heading, face = cos(wrap(h - c.heading)), side = (-(c.x - road.x) * -cos(h) + (c.z - road.z) * sin(h)) * sign(face);
      wrong = road.oneway ? face < -.75 : abs(face) > .8 && road.width > 7 && side < -1.7;
    }
    const w = trick.wrong; if (wrong) { const t = w || (trick.wrong = { seconds: 0, metres: 0, hold: 0, told: false }); t.hold = 0; t.seconds += dt; t.metres += v * dt; if (!t.told && t.seconds > 1.2) { t.told = true; G.emit('wrongway', { on: true, seconds: t.seconds, metres: Math.round(t.metres), points: 0 }); } }
    else if (w) { w.hold += dt; if (w.hold > .7) { if (w.told) G.emit('wrongway', { on: false, seconds: +w.seconds.toFixed(1), metres: Math.round(w.metres), points: Math.round(w.metres * 1.5) }); trick.wrong = null; } }
  }

  let rise = 0;
  hook.view = dt => {
    const c = S().car, calm = G.reduced ? .15 : 1; shakeT += dt * 31; kick = max(0, kick - dt * 1.8);
    const chase = S().camMode === 0, up = cars.over(chase ? camera.position : null, rise); rise += (up - rise) * (1 - exp(-dt * (up > rise ? 7 : 2))); if (!chase) rise = 0; if (rise > .01) { camera.position.y += rise; camera.rotateX(-Math.atan(rise / 10)); }
    const aim = me.boosting ? 13 : 0; hook.fov += ((aim + kick * 5) * calm - hook.fov) * (1 - exp(-dt * (me.boosting ? 7 : 3)));
    if (shake > .004) { const k = shake * shake * calm * .55 + shake * .06 * calm, t = shakeT; camera.position.x += sin(t * 1.3) * k * .5; camera.position.y += sin(t * 1.9 + 1) * k * .6; camera.position.z += sin(t * 1.6 + 2) * k * .5; camera.rotateZ(sin(t * 1.1 + .5) * k * .1); }
    shake = max(0, shake - dt * (me.boosting ? 1.2 : 1.7));
    if (S().camMode === 0 && !G.reduced && abs(c.vx) > 4) camera.rotateZ(clamp(c.yawRate * c.vx * .0016, -.045, .045));
    stop?.view(S().camMode === 0);
  };

  function idle(dt) {
    if (me.countdown > 0) { me.countdown -= dt; if (me.countdown <= 0) wreck(); }
    const p = S()?.parked;
    if (!S()?.active) {
      if (p && p.key === G.key && (me.countdown > 0 || me.wrecked)) { const x = p.x + (random() - .5) * 1.6, z = p.z + (random() - .5) * 1.6, y = floor.at(p.x, p.z); if (random() < dt * 14) fx.fire(x, y + 1.35, z, .85); if (random() < dt * 5) fx.smoke(x, y + 1.6, z, 1, 1.3); }
      me.tank = min(1, me.tank + me.refill * dt); shake = 0;
    } else if (me.countdown > 0 || me.wrecked) { const c = S().car; if (random() < dt * 26) { engineAt(c); fx.fire(P.x, P.y, P.z, 1.2); } }
    if (me.damage > .94 && me.damage < 1 && !me.wrecked && S()?.active) { me.damage = min(1, me.damage + dt * .003); if (me.damage >= 1) hurt(.001); }
  }
  return { me, hook, lift: L, hurt, repair, wreck, blast, boost, idle, shake(k) { shake = max(shake, k); }, get trick() { return trick; }, get stuck() { return stuck; }, home() { L.live = false; road = null; roadAt = 0; } };
}
