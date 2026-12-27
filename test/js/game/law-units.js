import { near } from './law-kit.js';
import { FOOT, pick } from './law-words.js';

const { sin, cos, atan2, hypot, abs, min, max, random, PI } = Math;
const CARS = [0, 1, 1, 2, 3, 3], FEET = [0, 1, 2, 2, 4, 4], AGG = [0, 0, .1, .28, .48, .66], EYES = 78, FEET_EYES = 46;
export const LIMIT = { cars: 3, feet: 4 };

export function createUnits(G, kit, law) {
  const cars = [], feet = [], bars = [], litter = [];
  let nextCar = 0, nextSlip = 9, nextBlock = 12, nextDuggan = 0, clock = 0, beat = null, beatAt = 50, wood = null, block = null, shoutAt = 0, turn = 0;
  const cast = () => G.mods.cast, motors = () => G.mods.motors, sound = (n, o) => G.mods.sound?.play?.(n, o);
  const mates = () => feet.filter(f => !f.down).length;

  function shout(f, list, gap = 5) { if (clock < shoutAt || G.busy === 'cut') return; shoutAt = clock + gap; const text = pick(list); law.shout(f, text); }

  function join(car, role) { const u = { car, role, crew: 2, sees: false, near: 1e9, lost: 0, slip: 0, roam: null, born: clock }; car.law = u; cars.push(u); car.onWreck = by => { wrecked(u, by); }; car.onHit = v => { car.struck = true; rammed(u, v); }; return u; }
  function rammed(u, v) { const m = G.me; if (v < 4 || u.role === 'dead' || clock - (u.hitAt || -9) < 2) return; u.hitAt = clock; if (!law.level || abs(m.speed) > u.car.v + 2) law.crime('ram', u.car.spot, { cop: true }); }
  function addCar(lo = 62, hi = 135) {
    const m = motors(); if (!m?.place) return null; const p = m.place(lo, hi, random() < .35) || m.place(lo * .8, hi * 1.5) || m.place(130, 240) || open(); if (!p) return null;
    const kind = law.level >= 5 && !cars.some(u => u.car.kindName === 'wagon') ? 'wagon' : law.level >= 4 && random() < .5 ? 'statie' : 'police', c = m.spawn(kind, { spot: p.spot, yaw: p.yaw, speed: 9 }); if (!c) return null;
    const u = join(c, 'chase'); hunt(u); return u;
  }
  function open() { const p = kit.road(58, 260, (x, z) => !cars.some(u => hypot(u.car.x - x, u.car.z - z) < 14) && !G.life?.traffic?.sim?.list.some(o => hypot(o.x - x, o.z - z) < 10)); return p && { spot: G.there(p.x, p.z), yaw: p.h }; }
  function hunt(u) { const n = max(1, law.level); u.role = 'chase'; u.roam = null; u.car.chase({ aggression: AGG[n], fragile: 2.3, tough: n >= 5 ? .9 : .7, reach: 230 }); if (n === 1) u.car.siren(false), u.car.lights = true; }
  function prowl(u) {
    const last = law.last; if (!last) return; const p = G.here(last), g = kit.graph(); if (!g) return; let best = null;
    for (let i = 0; i < 26 && !best; i++) { const a = random() * PI * 2, r = (.25 + random() * .85) * law.radius, q = G.city.world.nearestRoadPoint(p.x + sin(a) * r, p.z - cos(a) * r); if (q && hypot(q.x - u.car.x, q.z - u.car.z) > 22 && !cars.some(o => o !== u && o.roam && hypot(G.here(o.roam).x - q.x, G.here(o.roam).z - q.z) < 25)) best = q; }
    if (!best) return; u.role = 'search'; u.roam = G.there(best.x, best.z); const mine = u.roam; u.car.siren(false); u.car.lights = true; u.car.follow(mine, { speed: 11 + random() * 3, legal: false, fragile: 2.3 }).then(ok => { if (ok && u.roam === mine) u.roam = null; });
  }
  function dismissCar(u, now) {
    const c = u.car; u.role = 'leave'; u.left = clock; c.onWreck = null; if (c.gone) return; c.siren(false); if (now && !kit.visible(c.x, c.z)) { c.free(); return; }
    if (c.wrecked) return; const a = atan2(c.x - G.me.x, -(c.z - G.me.z)), q = G.city.world.nearestRoadPoint(c.x + sin(a) * 160, c.z - cos(a) * 160); if (q) c.follow(G.there(q.x, q.z), { speed: 12 }); else c.stop();
  }
  function wrecked(u, by) { u.role = 'dead'; nextCar = max(nextCar, clock + 7); G.stats.cruisers = (G.stats.cruisers || 0) + 1; law.radio(by === 'wall' ? 'wall' : 'wreck', 3); if (by === 'you') law.crime('wreck', u.car.spot, { cop: true }); G.emit('copcar', { by, spot: u.car.spot }); }

  function step(u, dt) {
    const c = u.car, m = G.me; if (c.gone || c.driven) return false; if (c.wrecked) { u.sees = false; u.near = hypot(c.x - m.x, c.z - m.z); if (u.role !== 'dead') u.role = 'dead'; u.gone = (u.gone || 0) + dt; return u.gone < 9; }
    u.near = hypot(c.x - m.x, c.z - m.z); u.lost = u.near > 240 && !kit.visible(c.x, c.z) ? u.lost + dt : 0;
    if (u.lost > (u.role === 'chase' ? 14 : 3)) { c.free(); return false; }
    if (u.role === 'leave') { if (u.near > 60 && !kit.visible(c.x, c.z) || clock - u.left > 50) { c.free(); return false; } u.sees = false; return true; }
    u.sees = law.spots(c.x, c.z, c.h, EYES, u.role === 'chase' || u.role === 'block' ? 3.2 : 1.35);
    if (u.role === 'beat') { if (law.level) hunt(u); else if (u.near > 200 || clock - u.born > 75) { u.role = 'leave'; u.left = clock; } return true; }
    if (law.phase === 'search') { if (u.role !== 'search' || !u.roam && c.v < 2) prowl(u); return true; }
    if (u.role === 'search') hunt(u);
    if (u.role === 'block') { if (behind(c) || law.phase !== 'chase' || u.near > 300 || clock - u.born > 40 || c.struck) { hunt(u); } return true; }
    if (law.level === 1) c.cool = 2; if (c.opts) c.opts.aggression = law.easy(AGG[law.level]);
    if (u.slip > 0) { u.slip -= dt; if (u.slip <= 0) hunt(u); }
    if (!m.car && !m.inside && u.near < 17 && c.v < 1.2 && u.crew > 0 && law.level >= 2 && mates() < min(LIMIT.feet, FEET[law.level])) { u.crew--; getOut(u); }
    if (m.car && u.crew < 2 && !feet.some(f => f.home === u)) u.crew = 2;
    return true;
  }
  function behind(c) { const m = G.me, dx = c.x - m.x, dz = c.z - m.z; return dx * sin(m.yaw) - dz * cos(m.yaw) < -12; }

  function slip() {
    if (law.phase !== 'chase' || law.level < 2) return; const u = cars.filter(q => q.role === 'chase' && !(q.slip > 0) && q.car.v > 9 && q.near < 90)[0]; if (!u) return; const c = u.car, k = random();
    if (k < .5) { const s = random() < .5 ? 1 : -1; c.w += s * (2.2 + random()); c.stun = .8; sound('squeal', { at: c.spot, vol: .9 }); law.radio('slide', 2); }
    else if (k < .8 && u.near > 24) { const q = G.city.world.nearestRoadPoint(c.x + sin(c.h + 1.3) * 70, c.z - cos(c.h + 1.3) * 70); if (!q) return; u.slip = 3.6; c.follow(G.there(q.x, q.z), { speed: 17, legal: false, fragile: 2.3 }); law.radio('wrong', 2); }
    else if (cars.filter(q => q.role === 'chase').length > 1 && u.near > 30) { u.slip = 3.4; c.stop(); law.radio('donut', 2); }
  }

  function lumber() {
    if (wood) return wood; const T = G.T, box = new T.BoxGeometry(1, 1, 1), parts = [];
    for (let i = 0; i < 8; i++) parts.push({ g: box, at: [-1.05 + i * .3, .92, 0], size: [.3, .24, .06], ink: i % 2 ? '#f6f3ea' : '#e2571f' });
    for (const x of [-.85, .85]) for (const s of [-1, 1]) parts.push({ g: box, at: [x, .46, s * .2], turn: [s * -.4, 0, 0], size: [.07, 1.02, .07], ink: '#c79a5c' });
    parts.push({ g: box, at: [0, .4, 0], size: [1.7, .1, .05], ink: '#c79a5c' });
    return wood = { geo: kit.merge(parts), mat: new T.MeshStandardMaterial({ vertexColors: true, roughness: .8 }) };
  }
  function saw(x, z, h) { const w = lumber(), g = litter.pop() || new G.T.Mesh(w.geo, w.mat); g.rotation.order = 'YXZ'; if (!g.parent) { g.name = 'Sawhorse'; G.scene.add(g); G.light.wire?.(g); } g.visible = true; const b = { g, x, z, h, y: 0, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, wx: 0, wz: 0, wh: 0, hit: false, still: 0, born: clock }; bars.push(b); seat(b); return b; }
  function seat(b) { b.g.position.set(b.x, G.ground(b.x, b.z) + b.y, b.z); b.g.rotation.set(b.rx, -b.h, b.rz); }
  function smack(b, vx, vz, how) { const v = hypot(vx, vz), first = !b.hit; b.hit = true; b.vx = vx * .75 + (random() - .5) * 3; b.vz = vz * .75 + (random() - .5) * 3; b.vy = min(7, 2 + v * .22); b.wx = (random() - .5) * 13; b.wz = (random() - .5) * 13; b.wh = (random() - .5) * 8; sound('crash', { at: G.there(b.x, b.z), vol: .5, rate: 1.5 }); if (first && how === 'you') { G.emit('smash', { kind: 'sawhorse', speed: v, points: 25, spot: G.there(b.x, b.z) }); if (block && !block.told) { block.told = true; law.radio('through', 3); G.emit('roadblock', { through: true, speed: v }); } } }
  function timber(dt) {
    const s = G.me.car ? G.session : null, c = s?.car;
    for (let i = bars.length - 1; i >= 0; i--) {
      const b = bars[i], hitBy = (x, z, h, hl, hw, vx, vz, how) => { const dx = b.x - x, dz = b.z - z; if (abs(dx) + abs(dz) > 9) return false; const f = dx * sin(h) - dz * cos(h), l = dx * cos(h) + dz * sin(h); if (abs(f) > hl + .9 || abs(l) > hw + .9 || hypot(vx, vz) < 1.5) return false; smack(b, vx, vz, how); return true; };
      if (!b.hit) { if (c) { const vx = sin(c.heading) * c.vx, vz = -cos(c.heading) * c.vx; if (hitBy(c.x, c.z, c.heading, s.outline.hl, s.outline.hw, vx, vz, 'you')) { c.vx *= .965; motors()?.shake?.(.22); } } if (!b.hit) for (const u of cars) if (hitBy(u.car.x, u.car.z, u.car.h, u.car.hl, u.car.hw, u.car.vx, u.car.vz, 'cop')) break; }
      else if (b.still < 1) { b.vy -= 15 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.rx += b.wx * dt; b.rz += b.wz * dt; b.h += b.wh * dt; if (b.y < .05) { b.y = .05; if (b.vy < -2) { b.vy *= -.35; b.wx *= .5; b.wz *= .5; } else { b.vy = 0; b.vx *= .9; b.vz *= .9; b.wx = b.wh = 0; b.wz = 0; b.rx += (Math.round(b.rx / (PI / 2)) * PI / 2 - b.rx) * .2; b.rz += (Math.round(b.rz / (PI / 2)) * PI / 2 - b.rz) * .2; if (hypot(b.vx, b.vz) < .2) b.still += dt * 3; } } seat(b); }
      if (clock - b.born > 12 && hypot(b.x - G.me.x, b.z - G.me.z) > 55 && !kit.visible(b.x, b.z) || clock - b.born > 90) { b.g.visible = false; litter.push(b.g); bars.splice(i, 1); }
    }
  }
  function setBlock() {
    const m = motors(), s = G.session?.car; if (!m || !s || s.vx < 7 || law.phase !== 'chase') return false; const live = cars.filter(u => u.role !== 'dead' && u.role !== 'leave'), limit = min(LIMIT.cars, CARS[law.level]);
    let u = null; if (live.length >= limit) { u = live.filter(q => q.role === 'chase' && q.near > 45 && !kit.visible(q.car.x, q.car.z)).sort((a, b) => b.near - a.near)[0]; if (!u) return false; }
    const busy = (x, z) => G.life?.traffic?.sim?.list.some(o => hypot(o.x - x, o.z - z) < 13) || cars.some(q => q !== u && hypot(q.car.x - x, q.car.z - z) < 14), seat = (x, z, h, w, d) => { const o = min(w / 2 - 2.4, w * .22) * d; return !kit.visible(x + cos(h) * o, z + sin(h) * o) && [-2.2, 0, 2.2].every(q => kit.clear(x + cos(h) * (o + q), z + sin(h) * (o + q), 1.3)); }; let side = random() < .5 ? 1 : -1;
    const p = kit.ahead(110, 270, (x, z, h, w) => { if (!kit.clear(x, z, 2.4) || busy(x, z)) return false; if (seat(x, z, h, w, side)) return true; if (seat(x, z, h, w, -side)) { side = -side; return true; } return false; }); if (!p) return false;
    const rx = cos(p.h), rz = sin(p.h), off = min(p.w / 2 - 2.4, p.w * .22) * side, cx = p.x + rx * off, cz = p.z + rz * off, h = near(p.h + PI / 2 + (random() - .5) * .3);
    if (u) { const c = u.car; Object.assign(c, { x: cx, z: cz, h, vx: 0, vz: 0, w: 0, path: null, stuck: 0, backing: 0 }); c.lift.live = false; } else { const c = m.spawn(random() < .4 && law.level > 3 ? 'statie' : 'police', { spot: G.there(cx, cz), yaw: h }); if (!c) return false; u = join(c, 'block'); }
    u.role = 'block'; u.born = clock; u.car.struck = false; u.car.stop(); u.car.siren(false); u.car.lights = true; block = { told: false, spot: G.there(p.x, p.z) };
    const reach = p.w / 2 - .6; for (let q = reach; q >= -reach; q -= 2.45) { const l = -side * q, d = l - off; if (abs(d) < 3.1) continue; saw(p.x + rx * l - sin(p.h) * 2.2, p.z + rz * l + cos(p.h) * 2.2, p.h + (random() - .5) * .25); }
    if (mates() < min(LIMIT.feet, FEET[law.level]) && cast()) { const f = officer(cx + sin(p.h) * 2.6 + rx * side * 1.2, cz - cos(p.h) * 2.6 + rz * side * 1.2, near(p.h + PI), u); if (f) { f.guard = 12; f.a.play('point'); } }
    law.radio('block', 3, { street: p.name }); G.emit('roadblock', { spot: block.spot }); return true;
  }

  function officer(x, z, h, home = null, who = null) {
    const c = cast(); if (!c?.spawn) return null; const a = c.spawn(who || ['cop', 'cop2', 'cop3'][turn++ % 3], { spot: G.there(x, z), yaw: h, indoors: false, solid: true });
    const f = { a, home, kind: 'officer', sees: false, d: 1e9, breath: 6 + random() * 4, puffed: 0, think: random() * .3, guard: 0, down: 0, lunge: 3 + random() * 4, born: clock, lost: 0, speed: 3.55 + random() * .25 }; a.law = f; feet.push(f); return f;
  }
  function getOut(u) { const c = u.car, s = (c.crewSide = -(c.crewSide || 1)), x = c.x + cos(c.h) * s * (c.hw + .55), z = c.z + sin(c.h) * s * (c.hw + .55); if (G.city.world.buildingAt(x, z)) return; sound('door', { at: c.spot, vol: .5 }); const f = officer(x, z, c.h, u); if (f) shout(f, FOOT.run, 3); }
  function parking() {
    const p = kit.kerb(24, 48) || kit.nook(20, 48) || kit.kerb(40, 80); if (!p) return null; const f = officer(p.x, p.z, p.h, null, { like: 'cop', key: 'parking', name: 'Parking Enforcement', top: 0xd9e23a, low: 0x2b2f38, hold: 'clipboard' }); if (f) { f.kind = 'parking'; f.speed = 2.25; f.breath = 99; } return f;
  }
  function duggan() {
    const c = cast(); if (!c?.spawn || feet.some(f => f.kind === 'duggan')) return; if (mates() >= LIMIT.feet) return; const p = G.me.car ? motors()?.place?.(55, 110, true) : null, k = p ? G.here(p.spot) : kit.kerb(34, 65) || kit.nook(30, 65); if (!k) return;
    const f = officer(k.x, k.z, k.h || 0, null, 'duggan'); if (!f) return; f.kind = 'duggan'; f.speed = 3.75; f.breath = 14; const horse = c.beast?.('horse', { spot: G.there(k.x, k.z), yaw: k.h || 0 }); if (horse) { horse.mount(f.a); f.horse = horse; f.speed = 8.6; f.breath = 99; } law.radio('duggan', 4); sound(horse ? 'neigh' : 'star', { at: f.a.spot, vol: .8 }); return f;
  }
  function dropFoot(f, now) { f.gone = true; const { a, horse } = f; a.law = null; if (a.mind) a.mind.end?.(); if (now || !kit.visible(a.x, a.z)) { horse?.free(); a.free(); return; } const q = kit.kerb(50, 80, { tries: 12 }) || { x: a.x + 40, z: a.z + 40 }, w = horse || a; w.to(G.there(q.x, q.z), { speed: horse ? 4 : 1.6 }); leavers.push({ a, horse, t: 0 }); }
  const leavers = [];
  function wanderers(dt) { for (let i = leavers.length - 1; i >= 0; i--) { const l = leavers[i], p = l.horse || l.a; l.t += dt; if (l.a.freed || l.t > 3 && !kit.visible(p.x, p.z) || l.t > 45) { l.horse?.free(); l.a.free(); leavers.splice(i, 1); } } }

  function walk(f, dt) {
    const a = f.a, m = G.me, body = f.horse && !f.horse.freed && a.mount_ ? f.horse : a; if (a.freed) return false; f.d = hypot(a.x - m.x, a.z - m.z); if (f.horse && !a.mount_ && f.kind === 'duggan' && f.speed > 4) { f.speed = 3.75; f.breath = 10; law.shout(f, 'BISCUIT! Come BACK here!'); }
    if (a.down) { if (!f.down) f.down = clock; f.sees = false; if (clock - f.down > 8) { a.revive(1); dropFoot(f); return false; } return true; }
    if (a.body || a.act === 'hurt') { f.sees = f.sees && f.d < 20; return true; }
    f.sees = law.spots(a.x, a.z, a.h, FEET_EYES, law.phase === 'chase' ? 3.2 : 1.5); f.lost = f.d > (f.guard > 0 ? 300 : 75) && !kit.visible(a.x, a.z) ? f.lost + dt : 0; if (f.lost > 2 || f.kind !== 'duggan' && !(f.guard > 0) && m.car && abs(m.speed) > 6 && f.d > 34 && !kit.visible(a.x, a.z)) { a.free(); f.horse?.free(); f.gone = true; if (f.kind === 'duggan') nextDuggan = clock + 14; return false; }
    if (a.mind) { if (!law.armed && f.d > 5 && !f.angry || m.inside || law.phase !== 'chase') a.mind.end(); return true; }
    if (law.ticketing && !m.car) { a.halt(); a.face('you'); return true; }
    if (f.guard > 0) { f.guard -= dt; if (behind(a) || !m.car) f.guard = 0; if (!a.act) a.play('wave'); a.face('you'); return true; }
    if (f.puffed > 0) { f.puffed -= dt; if (f.puffed <= 0) { f.breath = 7 + random() * 5; a.play('idle'); } return true; }
    f.think -= dt; f.lunge -= dt; const go = (x, z, speed, stop = .6) => { if (f.think > 0) return; f.think = .32 + random() * .14; const w = body.way, o = w?.spot && G.here(w.spot); if (o && hypot(o.x - x, o.z - z) < max(.45, f.d * .14)) { w.speed = speed; w.stop = stop; return; } body.to(G.there(x, z), { speed, stop }); }; const chasing = law.phase === 'chase' && !m.inside && (f.sees || f.d < 9 || clock - law.seenAt < 2.5);
    if (chasing) {
      if (law.armed && f.kind === 'officer' && f.sees && f.d > 5 && f.d < 30 && cast().enemies.filter(e => e.law).length < 2) { a.halt(); cast().brawl(a, { gun: true, power: 5 + law.level * .6, brave: law.easy(.55), cash: 0 }); shout(f, ['Put it down! We are all very tired!', 'Drop the gun! It is not even that kind of neighborhood!'], 6); return true; }
      const lead = min(1, f.d / 9) * .5, px = m.x + sin(m.yaw) * (m.car ? 0 : m.speed) * lead, pz = m.z - cos(m.yaw) * (m.car ? 0 : m.speed) * lead;
      if (f.kind === 'duggan' && f.horse && a.mount_) { const s = m.car ? 4 : 1.6; if (f.d > s + .6) go(px, pz, min(9.4, 3.4 + f.d * .35), s); else { body.halt?.(); } shout(f, FOOT.duggan, 9); return true; }
      if (f.d > 1.25) go(px, pz, f.kind === 'parking' ? (f.d > 9 ? 3.4 : f.speed) : f.d < 3 ? f.speed + .25 : f.speed, m.car ? 2.3 : .75); else { a.halt(); a.face('you'); }
      if (f.d > 2) f.breath -= dt; if (f.breath < 0) { f.puffed = 2.8; a.halt(); a.play('dizzy'); shout(f, FOOT.puff, 2); return true; }
      if (f.kind === 'officer' && law.level >= 2 && !m.car && f.d < 2.9 && f.d > 1.3 && f.lunge < 0 && m.speed > 2.4) { f.lunge = 9; a.halt(); a.knock(m.x - a.x, m.z - a.z, 4.6); sound('whoosh', { at: a.spot }); if (random() < .4) { law.grab(.3); G.emit('hurt', { by: 'tackle', amount: 6 }); sound('punch', { at: a.spot }); } else shout(f, FOOT.miss, 1); return true; }
      if (f.kind === 'parking') shout(f, FOOT.parking, 7); else if (f.d < 26) shout(f, FOOT.run, 7);
    } else if (law.phase === 'chase' && !m.inside && law.last && G.dist(law.last) < 90 && (f.goal = G.here(law.last), hypot(f.goal.x - a.x, f.goal.z - a.z) > 5)) go(f.goal.x, f.goal.z, f.horse && a.mount_ ? 7 : f.kind === 'parking' ? 3.4 : f.speed, 1.5);
    else if (f.think <= 0 && !body.way) { const p = law.last ? G.here(law.last) : m, r = 4 + random() * min(26, law.radius * .5), q = random() * PI * 2; f.think = 1 + random() * 2.5; if (m.inside && law.at && f.d < 25) { const d = G.here(law.at); go(d.x + random() * 3 - 1.5, d.z + random() * 3 - 1.5, 2.2, 1.6); f.think = 3; if (random() < .5) shout(f, FOOT.door, 6); } else if (kit.clear(p.x + sin(q) * r, p.z - cos(q) * r)) { f.think = 0; go(p.x + sin(q) * r, p.z - cos(q) * r, f.horse ? 3 : 1.7); f.think = 2 + random() * 3; } }
    return true;
  }

  function patrol() {
    if (beat && (beat.car.gone || beat.role === 'dead' || !cars.includes(beat))) beat = null; if (law.level || beat || clock < beatAt || law.held || G.busy || !motors()?.place || G.me.inside) return; beatAt = clock + 75 + random() * 60;
    const p = motors().place(70, 140, true), g = kit.graph(); if (!p || !g) return; const c = motors().spawn('police', { spot: p.spot, yaw: p.yaw, speed: 7 }); if (!c) return; beat = join(c, 'beat'); const m = G.me, way = [1.2, 2.4, 3.4].map(k => { const a = p.yaw + (random() - .5) * 1.2, q = G.city.world.nearestRoadPoint(m.x + sin(a) * 60 * k, m.z - cos(a) * 60 * k); return q && G.there(q.x, q.z); }).filter(Boolean); if (way.length) c.follow(way, { speed: 9.5, legal: true, fragile: 2.3 }); else c.stop(); c.lights = false; if (random() < .5) law.radio('patrol', 1);
  }

  function manage(dt) {
    clock += dt; const level = law.level, live = cars.filter(u => u.role !== 'dead' && u.role !== 'leave'), active = level > 0 && !law.held;
    for (let i = cars.length - 1; i >= 0; i--) if (!step(cars[i], dt)) { cars[i].car.law = null; cars.splice(i, 1); }
    for (let i = feet.length - 1; i >= 0; i--) if (!walk(feet[i], dt) || feet[i].gone) { const k = feet.indexOf(feet[i]); if (k >= 0) feet.splice(k, 1); }
    wanderers(dt); patrol(); if (!active) return; const m = G.me;
    if (level === 1 && !m.car) { if (!feet.length && !live.some(u => u.near < 80) && clock > nextCar) { if (!parking()) nextCar = clock + 1; else nextCar = clock + 8; } }
    else if (live.length < min(LIMIT.cars, CARS[level]) && clock > nextCar && law.phase === 'chase' && !m.inside && cars.length < LIMIT.cars + 1) { nextCar = clock + (addCar() ? 4.5 : 1.2); }
    if ((nextSlip -= dt) < 0) { nextSlip = 8 + random() * 8; slip(); }
    if (level >= 3 && m.car && (nextBlock -= dt) < 0) nextBlock = setBlock() ? 24 + random() * 10 : 1.4;
    if (level >= 3 && clock > nextDuggan && law.phase === 'chase' && !m.inside) { nextDuggan = clock + (duggan() ? 40 : 5); }
  }

  function disperse(now = false) { for (const u of [...cars]) if (u.role !== 'leave' && u.role !== 'dead') dismissCar(u, now); for (const f of feet.splice(0)) dropFoot(f); beat = null; beatAt = clock + 60; nextBlock = 12; nextCar = clock; }
  function purge() { for (const u of cars.splice(0)) { u.car.onWreck = null; u.car.law = null; if (!u.car.gone) u.car.free(); } for (const f of feet.splice(0)) { f.horse?.free(); f.a.free(); } for (const l of leavers.splice(0)) { l.horse?.free(); l.a.free(); } for (const b of bars.splice(0)) { b.g.visible = false; litter.push(b.g); } beat = null; }
  function summon(first) { if (law.level > 1 || G.me.car) for (const u of cars) if (u.role === 'leave' && !u.car.gone && !u.car.wrecked && cars.filter(q => q.role !== 'leave' && q.role !== 'dead').length < CARS[law.level]) hunt(u); nextCar = max(nextCar, clock + (first ? 2.2 : 0)); if (law.level >= 3) nextDuggan ||= clock + 8; }

  G.on('home', ({ move, turn: q }) => { for (const b of bars) { [b.x, b.z] = move(b.x, b.z); b.h += q; const c = cos(q), s = sin(q), v = b.vx * c - b.vz * s; b.vz = b.vx * s + b.vz * c; b.vx = v; seat(b); } });
  return { cars, feet, bars, manage, timber, disperse, purge, summon, setBlock, addCar, duggan, parking, officer, slip, near: r => Math.min(...cars.filter(u => u.role !== 'dead' && u.role !== 'leave').map(u => u.near), ...feet.filter(f => !f.down).map(f => f.d), r), beatNow() { beatAt = 0; }, get seen() { return cars.some(u => u.sees) || feet.some(f => f.sees); }, get clock() { return clock; } };
}
