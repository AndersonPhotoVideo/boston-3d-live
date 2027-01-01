import { carSteps, KINDS } from '../life/traffic-cars.js';
import { overlap, touch, gapTo, collideCars, result, scrape, blowOn, createTosser } from '../life/traffic-crash.js';
import { real } from '../drive/body.js';
import { pace } from '../steps.js';
import { onTod } from '../night.js';
import { describe, paintOf, streetSpec, nameOf } from './motors-bodies.js';
import { roads, nearest, route, escape, pathOf, along, limit, wrap } from './motors-road.js';

const { sin, cos, tan, atan2, hypot, abs, max, min, exp, sign, random, PI } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const MAX = 26, G0 = 9.8;

export function createCars(G, { floor, fx, bars, prey }) {
  const { T, scene, camera } = G, list = [], ids = Array.from({ length: MAX }, (_, i) => MAX - 1 - i);
  const sounds = () => G.mods.sound;
  let art = null, clock = 0, sim = null, births = 1;
  const drawn = [], frustum = new T.Frustum(), both = new T.Matrix4(), ball = new T.Sphere(new T.Vector3(), 6);
  const loading = pace(carSteps(T, { max: MAX, mobile: G.mobile })).then(a => {
    art = a; a.group.name = 'Motors: cars'; scene.add(a.group); G.light.wire?.(a.group); onTod('game-cars', a.tod);
  }, e => console.error('game motors', e));

  const tell = hit => { if (hypot(hit.car.x - G.me.x, hit.car.z - G.me.z) < 90) G.emit('impact', hit); };
  const tosser = real.on ? createTosser({ floor: floor.at, walls: (x, z, r) => G.city.world.collide(x, z, r, o => { G.city.props?.knock?.(o, 4, 4); }), max: G.mobile ? 2 : 4, tell }) : null;
  function strike(c, dx, dz, px, pz, dw, by) {
    const dv = hypot(dx, dz); c.vx += dx; c.vz += dz; c.w = clamp(c.w + dw, -6, 6); if (dv < .05) return;
    if (dv > 1.2) c.stun = max(c.stun, min(1.1, .16 + dv * .06)); if (c.left || c.wrecked) c.mode = 1; if (dv > 1) tell(blowOn(c, px, pz, dx / dv, dz / dv, dv, 'car', by || null));
    c.rockV = clamp((c.rockV || 0) + (dx * cos(c.h) + dz * sin(c.h)) * .32, -1.6, 1.6);
    if (c.toss) { c.toss.vx = c.vx; c.toss.vz = c.vz; c.toss.wy = -c.w; tosser.toss(c, c.H, dx, dz); } else if (dv > 5 && !c.driven && !c.lift.air && (c.kind != null || c.group) && far(c) < 40) { c.pitch = tan(clamp(c.lift.pitch, -1, 1)); tosser.toss(c, c.H, dx, dz); }
  }
  function make(kind, x, z, h, o = {}) {
    if (!ids.length) { const old = list.filter(c => c.left && !c.driven && !c.keep).sort((a, b) => far(b) - far(a))[0] || list.filter(c => c.wrecked)[0]; if (!old) return null; free(old); }
    const d = describe(kind), c = {
      ...d, kindName: kind, id: ids.pop(), born: births++, x, z, h: wrap(h), y: 0, v: 0, vx: 0, vz: 0, w: 0, vf: 0, vr: 0, a: 0, mode: 0, passTill: -1, still: 0, front: null, link: null,
      pitch: 0, roll: 0, dive: 0, steer: 0, turn: 0, spin: random() * 6, brake: false, blink: 0, hazard: false, fade: 1, tint: random(), tilt: 0, hp: 1, stun: 0, lights: false, dirt: 0,
      job: '', path: null, planAt: 0, stuck: 0, backing: 0, backs: 0, avoid: 0, feel: 0, feelAt: random() * .12, los: false, losAt: 0, mood: 'tail', moodT: 0, cool: 1.5, slot: 0, away: 0, lit: 1, aim: 1, due: 0,
      lift: floor.make(), opts: {}, wreckT: 0, burn: 0, puff: 0, smashed: 0, driven: false, left: false, group: null, onWreck: null, ...o,
    };
    if (o.paint !== undefined) c.paint = paintOf(o.paint);
    c.fresh = c.paint; c.y = c.lift.y = floor.at(x, z); c.I = c.mass * (c.hl * c.hl + c.hw * c.hw) / 3;
    if (d.model && !c.rig) model(c);
    if (c.rig) { c.group = c.rig.carGroup; c.group.visible = true; }
    c.knock = (ix, iz, px, pz, dw, by) => dw === undefined ? shove(c, ix, iz, px, pz) : strike(c, ix, iz, px, pz, dw, by);
    api(c); list.push(c); seen(c, true);
    return c;
  }
  const far = c => hypot(c.x - G.me.x, c.z - G.me.z);
  async function gt() {
    const [{ createCar }, BGU] = await Promise.all([import('../car.js'), import('../../vendor/BufferGeometryUtils.js')]), k = await createCar(T, BGU, { aCG: 1.4, bCG: 1.05, trackF: 1.58, trackR: 1.56, Rf: .34, Rr: .355, lite: G.mobile }), lights = [];
    k.group.traverse(o => { if (o.isLight) lights.push(o); }); Object.assign(k.group.userData, { wheels: k.wheels, body: k.body, materials: k.materials, lights }); return k.group;
  }
  async function model(c) {
    try {
      const g = await (c.spec ? c.spec.build(T) : gt()); if (c.gone) return;
      const u = g.userData; c.group = g; c.wheels = u.wheels; c.shell = u.body; c.mats = u.materials; g.rotation.order = 'YXZ'; scene.add(g); G.light.wire?.(g);
      for (const l of u.lights || []) l.visible = false;
    } catch (e) { console.error('game motors', e); }
  }
  const next = (x, z, far) => sim ? sim.kin.filter(k => k.on && abs(k.x - x) + abs(k.z - z) < far && k.solid()) : [];
  function seen(c, on) { if (!sim) return; const i = sim.guests.indexOf(c); if (on && i < 0) sim.guests.push(c); if (!on && i >= 0) sim.guests.splice(i, 1); }
  function follow() {
    const now = G.life?.traffic?.sim || null; if (now === sim) return;
    if (sim) { sim.onHit = null; for (const c of [...list, ...floor.ramps]) seen(c, false); }
    sim = now; if (sim) sim.onHit = tell; for (const c of list) if (!c.driven) seen(c, true);
  }
  function free(c) {
    if (c.gone) return; c.gone = true; if (c.toss || c.over) tosser?.drop(c); hush(c); seen(c, false); const i = list.indexOf(c); if (i >= 0) list.splice(i, 1); ids.push(c.id);
    if (c.rig) c.onDrop ? c.onDrop(c) : G.session?.drop(c.rig); else if (c.group) { c.group.removeFromParent(); }
  }
  function hush(c) { c.noise?.stop?.(); c.noise = null; }
  function dress(c) { c.born = births++; }

  function api(c) {
    Object.defineProperties(c, { spot: { get: () => G.there(c.x, c.z) }, yaw: { get: () => c.h }, speed: { get: () => c.vf }, alive: { get: () => !c.gone && !c.wrecked }, dist: { get: () => far(c) } });
    c.follow = (where, o = {}) => { c.opts = { speed: 11, ...o }; c.legal = o.legal ?? c.opts.speed <= 18; c.way = [].concat(where); c.wayAt = 0; c.path = null; c.job = 'follow'; c.brakeAll = false; return new Promise(ok => { c.done = ok; }); };
    c.chase = (o = {}) => { c.opts = { aggression: .5, ...o }; c.job = 'chase'; c.path = null; c.retry = 0; c.cool = 1 + random() * 2; c.lights = !!c.bar; if (c.bar === 'police') c.siren(true); return c; };
    c.flee = (o = {}) => { c.opts = { speed: 0, ...o }; c.job = 'flee'; c.path = null; return c; };
    c.park = () => { c.job = 'park'; c.path = null; c.parkT = 0; return c; };
    c.stop = () => { c.job = 'stop'; return c; };
    c.honk = () => { sounds()?.play?.('horn', { at: c.spot, vol: .8 }); return c; };
    c.siren = on => { c.lights = !!on && !!c.bar; if (on && !c.noise && !c.wrecked) c.noise = sounds()?.loop?.('siren', { at: c.spot, vol: .55 }) || null; if (!on) hush(c); return c; };
    c.hurt = (n, by) => damage(c, n, by);
    c.wreck = () => wreck(c);
    c.free = () => free(c);
  }

  function shove(c, ix, iz, px, pz, gentle) {
    c.vx += ix; c.vz += iz; const lever = (px - c.x) * iz - (pz - c.z) * ix;
    c.w += clamp(lever * c.mass / c.I * .8, -2.6, 2.6);
    const p = hypot(ix, iz); if (p > 1.2 && !gentle) c.stun = max(c.stun, min(.9, .16 + p * .05)); if (c.left || c.wrecked) c.mode = 1;
  }
  function damage(c, n, by) {
    if (c.wrecked || c.gone || c.opts.tough === true) return;
    c.hp -= n / (c.opts.tough || 1); c.dirt = clamp(1 - c.hp, 0, 1);
    if (c.kind != null) { const p = c.fresh || (c.fresh = null); if (p) { const k = 1 - c.dirt * .45; c.paint = p.map(v => v * k); dress(c); } }
    if (c.hp <= 0 && !c.burn) { c.burn = 2.4 + random() * 1.2; c.by = by; c.hazard = true; if (c.job) c.job = 'coast'; }
  }
  function wreck(c) {
    if (c.wrecked || c.gone) return;
    c.wrecked = true; c.hp = 0; c.job = ''; c.lights = false; hush(c); c.wreckT = 0; c.brake = c.hazard = false; c.blink = 0; c.mode = 2;
    c.paint = [-1, 0, 0]; dress(c); if (c.mats) for (const m of Object.values(c.mats)) if (m?.color) m.color.multiplyScalar(.08);
    c.tilt = (random() < .5 ? -1 : 1) * .07; boom(c.x, c.z, c.y, c, c.by === 'you' ? 'you' : c.by); c.vx *= .4; c.vz *= .4; c.w += (random() - .5) * 3; c.lift.air = true; c.lift.vy = 4.4; c.lift.t = c.lift.top = 0; c.lift.hop = true;
    G.emit('carwreck', { car: c, by: c.by, kind: c.kindName }); try { c.onWreck?.(c.by); } catch (e) { console.error('game motors', e); }
  }
  function boom(x, z, y, except, by, power = 1) {
    fx.boom(x, y, z, power); sounds()?.play?.('boom', { at: G.there(x, z), vol: 1 }); prey.shake(clamp(1.3 - hypot(x - G.me.x, z - G.me.z) / 55, 0, 1));
    const R = 9 * power;
    for (const o of list) if (o !== except && !o.driven) blast(o, 'shove');
    if (sim) for (const o of [...sim.list, ...sim.lot, ...next(x, z, R * 1.5)]) blast(o, 'knock');
    function blast(o, how) {
      const dx = o.x - x, dz = o.z - z, d = hypot(dx, dz); if (d > R || d < .01) return; const k = (1 - d / R) * 11 * power / max(1, (o.mass || (o.hl > 4 ? 7000 : 1500)) / 1500);
      if (how === 'knock') o.knock(dx / d * k, dz / d * k, x, z); else { shove(o, dx / d * k, dz / d * k, x, z); damage(o, (1 - d / R) * .75, by); }
    }
    const folk = G.life?.people; if (folk) { for (const a of [...folk.list]) { const dx = a.x - x, dz = a.z - z, d = hypot(dx, dz); if (d < R * .8) folk.shot?.(a, dx, dz, 3 + (1 - d / R) * 7); } folk.bang?.(x, z); }
    const c = G.city; c.world.collide(x, z, 5 * power, o => { const p = o.ring?.[0] || [x + 1, z], dx = p[0] - x, dz = p[1] - z, d = hypot(dx, dz) || 1; c.props?.knock?.(o, dx / d * 9, dz / d * 9); });
    prey.blast(x, z, R, power);
    G.emit('boom', { spot: G.there(x, z), by, power });
  }

  function walls(c, dt) {
    const W = G.city.world; let worst = 0;
    if (hypot(c.vx, c.vz) < .02 && abs(c.w) < .02) return 0;
    const reach = c.hl - c.hw, fxn = sin(c.h), fzn = -cos(c.h);
    for (let e = 1; e > -2; e -= 2) {
      const ox = fxn * reach * e, oz = fzn * reach * e, f = W.collide(c.x + ox, c.z + oz, c.hw + .05, o => { G.city.props?.knock?.(o, c.vx, c.vz); });
      if (!f.hit) continue;
      if (real.on) {
        const l = hypot(f.nx, f.nz) || 1, nx = f.nx / l, nz = f.nz / l; c.x = f.x - ox; c.z = f.z - oz; const qx = c.x + ox - nx * c.hw, qz = c.z + oz - nz * c.hw, v = scrape(c, nx, nz, qx, qz);
        if (v > 1.5) tell(blowOn(c, qx, qz, nx, nz, v, 'wall', null)); worst = max(worst, v); continue;
      }
      c.x = f.x - ox; c.z = f.z - oz; const vn = (c.vx - oz * c.w) * f.nx + (c.vz + ox * c.w) * f.nz;
      if (vn < 0) { c.vx -= 1.2 * vn * f.nx; c.vz -= 1.2 * vn * f.nz; const l = (ox * f.nz - oz * f.nx) * -vn * .55 * c.mass / c.I; c.w = c.w * .7 + clamp(l, -1.6, 1.6); worst = max(worst, -vn); }
    }
    if (W.submerged?.(c.x, c.z)) { const r = W.nearestRoadPoint(c.x, c.z); if (!r || r.dist > (r.width || 6) / 2 + .6) { c.x = c.px; c.z = c.pz; c.vx *= -.3; c.vz *= -.3; } }
    const b = floor.blocks(c.x, c.z, c.h, c.hl, c.lift.y);
    if (b) { c.x += b.nx * b.depth; c.z += b.nz * b.depth; const vn = c.vx * b.nx + c.vz * b.nz; if (vn < 0) { c.vx -= 1.3 * vn * b.nx; c.vz -= 1.3 * vn * b.nz; worst = max(worst, -vn); } }
    return worst;
  }
  function heal(c) {
    if (abs(c.x) + abs(c.z) + abs(c.vx) + abs(c.vz) + abs(c.h) + abs(c.w) + abs(c.avoid) < 1e5) { c.okX = c.x; c.okZ = c.z; c.okH = c.h; return; }
    if (c.okX === undefined) { c.okX = G.me.x + 60; c.okZ = G.me.z + 60; c.okH = 0; }
    console.warn('game car numbers lost', c.kindName, c.job, 'x', c.x, 'z', c.z, 'vx', c.vx, 'h', c.h, 'w', c.w, 'avoid', c.avoid, 'pitch', c.lift.pitch, 'y', c.lift.y, 'toss', !!c.toss);
    if (c.toss) tosser?.drop(c); c.x = c.px = c.okX; c.z = c.pz = c.okZ; c.h = c.okH;
    c.vx = c.vz = c.w = c.v = c.vf = c.vr = c.a = c.steer = c.pitch = c.roll = c.dive = c.stun = c.tilt = c.avoid = c.err = 0; c.rock = c.rockV = 0; c.path = null; c.lift = floor.make(); c.y = c.lift.y = floor.at(c.x, c.z);
  }
  function body(c, dt, gas, turn, hand) {
    c.px = c.x; c.pz = c.z;
    if (c.toss) {
      if (tosser.step(c, dt, !c.wrecked && !c.left)) { const B = c.toss, v = hypot(c.vx, c.vz); if (B.up < .4 && !B.air && !B.flip && v > 1.5 && random() < dt * min(30, v * 4)) fx.sparks(c.x + random() - .5, B.gy + .06, c.z + random() - .5, 1, -c.vx * .1, -c.vz * .1); const L = c.lift; L.y = c.toss.out.y; L.pitch = -c.toss.out.pitch; L.roll = c.toss.out.roll; L.vy = c.toss.vy; L.air = false; c.vf = c.vx * sin(c.h) - c.vz * cos(c.h); c.v = c.toss.still ? 0 : abs(c.vf); c.a = 0; c.stun = .3; c.still = 0; return; }
      c.lift.live = false; c.lift.pitch = c.lift.roll = 0;
    }
    const s = sin(c.h), k = -cos(c.h); let vf = c.vx * s + c.vz * k, vr = -c.vx * k + c.vz * s; const was = vf, L = c.lift;
    c.stun = max(0, c.stun - dt);
    if (!L.air) {
      const grip = (c.wrecked ? 7 : c.stun > 0 ? 3.2 : hand ? 5 : 12.5) * dt;
      vr -= clamp(vr, -grip, grip);
      if (gas > .02) vf += vf < -.4 ? 10 * dt : c.power * gas * max(0, 1 - (max(0, vf) / c.limit) ** 3) * dt;
      else if (gas < -.02) { if (vf > .5) vf = max(0, vf + 11.5 * gas * dt); else vf = max(-6.5, vf + 5 * gas * dt); }
      else vf -= clamp(vf, -(c.wrecked || c.left ? 7 : 1.3) * dt, (c.wrecked || c.left ? 7 : 1.3) * dt);
      if (vf > c.limit) vf -= min(vf - c.limit, 7 * dt);
      const lock = .62 / (1 + abs(vf) * .045), want = clamp(vf * tan(turn * lock) / c.base, -11.5 / max(2, abs(vf)), 11.5 / max(2, abs(vf))) * (hand ? 1.6 : 1);
      if (c.stun > 0 || c.wrecked || c.left) c.w *= exp(-dt * 2.4); else c.w += (want - c.w) * min(1, dt * 7);
      c.steer += (turn * lock - c.steer) * min(1, dt * 9);
    }
    c.vx = s * vf - k * vr; c.vz = k * vf + s * vr; c.h = wrap(c.h + c.w * dt); c.x += c.vx * dt; c.z += c.vz * dt;
    c.vf = vf; c.vr = vr; c.v = abs(vf); c.a += ((vf - was) / dt - c.a) * min(1, dt * 8); c.brake = gas < -.05 && vf > .3 || c.job === 'stop' && !c.left;
    const hit = walls(c, dt);
    if (hit > 4) { damage(c, (hit - 4) * .008 * (c.opts.fragile || 1), 'wall'); knockFx(c, hit); if (hit > 7) c.stun = max(c.stun, .3); }
    floor.ride(L, dt, c.x, c.z, c.h, vf, c.hl * .6);
    if (L.landed && !L.landed.hop) { fx.dust(c.x, L.y, c.z, 1.3); if (L.landed.speed > 4) sounds()?.play?.('crash', { at: c.spot, vol: .3 }); }
    c.pitch = clamp(tan(clamp(L.pitch, -1, 1)), -1.5, 1.5); c.y = L.y + c.pitch * (c.hl - c.nose) + L.squash * .4;
    const e = min(1, dt * 6); if (c.rockV || c.rock) { c.rockV += (-(c.rock || 0) * 90 - c.rockV * 5) * dt; c.rock = clamp((c.rock || 0) + c.rockV * dt, -.13, .13); if (abs(c.rock) + abs(c.rockV) < .003) c.rock = c.rockV = 0; } c.roll += (clamp(-c.w * vf * .0085, -.09, .09) * -1 + c.tilt + (c.rock || 0) - L.roll * .6 - c.roll) * (c.rock ? min(1, dt * 20) : e); c.dive += (clamp(-c.a * .0062, -.04, .05) - c.dive) * e; c.spin += vf * dt; c.still = c.v < .12 ? c.still + dt : 0;
    if (!c.wrecked && (abs(vr) > 4.5 || hand && c.v > 6) && !L.air) { c.puff += dt * 14; while (c.puff > 1) { c.puff--; const q = c.hl * .6; fx.dust(c.x - s * q, L.y, c.z - k * q, 1.1); } }
  }
  function knockFx(c, hit) { if (clock - c.smashed < .35 || far(c) > 90) return; c.smashed = clock; const s = sin(c.h), k = -cos(c.h); fx.sparks(c.x + s * c.hl, c.lift.y + .6, c.z + k * c.hl, min(9, hit | 0)); sounds()?.play?.('crash', { at: c.spot, vol: min(.8, hit / 14) }); }

  function near(c, look, ax, az, skip, out) {
    let best = null, bf = look, bl = 0, bv = 0; const v = max(c.v, 3);
    const test = (o, ovx, ovz) => {
      const dx = o.x - c.x, dz = o.z - c.z; if (abs(dx) + abs(dz) > look * 1.5 + 8) return;
      const oh = o.h ?? 0, across = abs(sin(oh) * -az + -cos(oh) * ax), ow = o.hw + (o.hl - o.hw) * across, ol = o.hl - (o.hl - o.hw) * across, f = dx * ax + dz * az - ol, l = -dx * az + dz * ax, vo = ovx * ax + ovz * az, lo = -ovx * az + ovz * ax, t = clamp(f / max(2, v - vo), 0, 1.6), at = l + lo * t;
      if (f < c.hl * .2 || f > bf || v - vo < .8 && f > c.hl + 3 || abs(at) > c.hw + ow + .45) return;
      best = o; bf = f; bl = at; bv = vo; out.wide = ow;
    };
    if (sim) for (const o of [...sim.list, ...sim.lot]) test(o, o.vx, o.vz);
    for (const o of next(c.x, c.z, look * 1.5 + 8)) test(o, o.vx, o.vz);
    for (const o of list) if (o !== c && !o.driven && o !== skip) test(o, o.vx, o.vz);
    if (!skip || skip !== prey) { if (prey.car || c.job === 'follow' || c.job === 'park') test(prey, prey.vx, prey.vz); }
    if (prey.box) test(prey.box, 0, 0);
    if (c.legal || c.job === 'follow') { const folk = G.life?.people?.list; if (folk) for (const o of folk) { const dx = o.x - c.x, dz = o.z - c.z; if (dx * dx + dz * dz > 400) continue; const f = dx * ax + dz * az, l = -dx * az + dz * ax; if (f > c.hl * .8 && f < bf && abs(l) < c.hw + .5) { best = o; bf = f - .5; bl = l; bv = 0; out.wide = .4; } } }
    out.o = best; out.f = bf; out.l = bl; out.v = bv; return best;
  }
  const ahead = { o: null, f: 0, l: 0, v: 0, wide: 1 };
  function clearRun(c, h, d) { const W = G.city.world, s = sin(h), k = -cos(h); for (let q = c.hl + 1; q < d; q += 3.2) if (blocked(W, c.x + s * q, c.z + k * q, c.hw + .25)) return q; return d; }
  function blocked(W, x, z, r) { const b = W.collide(x, z, r); return b.hit && hypot(b.x - x, b.z - z) > .12; }
  function sight(ax, az, bx, bz) { const W = G.city.world, d = hypot(bx - ax, bz - az); for (let q = 5; q < d - 3; q += 5) if (W.buildingAt(ax + (bx - ax) * q / d, az + (bz - az) * q / d)) return false; return true; }
  const visible = (x, z) => { const y = floor.at(x, z); ball.center.set(x, y + 1, z); return frustum.intersectsSphere(ball) && sight(camera.position.x, camera.position.z, x, z); };

  function steerAt(c, tx, tz) {
    const dx = tx - c.x, dz = tz - c.z, d = max(3, hypot(dx, dz)), err = wrap(atan2(dx, -dz) - c.h), lock = .62 / (1 + c.v * .045);
    c.err = err; return clamp(Math.atan(2 * c.base * sin(clamp(err, -1.5, 1.5)) / d) / lock * (abs(err) > .5 ? 1.6 : 1.15), -1, 1);
  }
  const span = legs => legs.reduce((sum, l) => sum + abs(l.to - l.from), 0);
  function plan(c, tx, tz) {
    const g = roads(G.city.world), legal = c.legal && c.job !== 'chase' && route(g, c.x, c.z, c.h, tx, tz, true), free = legal && span(legal) < 500 ? null : route(g, c.x, c.z, c.h, tx, tz), legs = legal && (!free || span(legal) < span(free) * 1.8 + 150) ? legal : free;
    c.path = legs && pathOf(legs, c.job === 'chase' ? .12 + c.slot * .05 : .25); c.pathX = tx; c.pathZ = tz; if (c.path) along(c.path, c.x, c.z);
    return c.path;
  }
  function ride(c, dt, speed, lat, onto = 0) {
    const p = c.path; along(p, c.x, c.z);
    const cap = min(speed, limit(p, lat, lat > 5 ? 8 : 3.6)), look = 5 + c.v * (lat > 5 ? .5 : .62), i = min(p.n - 1, p.i + Math.ceil(look / p.step)), a = max(0, i - 1);
    let tx = p.X[i], tz = p.Z[i]; const l = hypot(p.X[i] - p.X[a], p.Z[i] - p.Z[a]) || 1, ux = (p.X[i] - p.X[a]) / l, uz = (p.Z[i] - p.Z[a]) / l;
    let go = cap; const calm = lat <= 5, ax = tx - c.x, az = tz - c.z, al = hypot(ax, az) || 1;
    if (near(c, min(60, 9 + c.v * (calm ? 2.2 : 1.7)), ax / al, az / al, c.job === 'chase' ? prey : null, ahead)) {
      const need = c.hw + ahead.wide + (calm ? .7 : .55), left = ahead.l - need, right = ahead.l + need, W = G.city.world;
      const canL = !blocked(W, c.x + ax / al * ahead.f - -az / al * -left, c.z + az / al * ahead.f + ax / al * left, c.hw + .1), canR = !blocked(W, c.x + ax / al * ahead.f + -az / al * right, c.z + az / al * ahead.f + ax / al * right, c.hw + .1);
      const pick = canL && canR ? (abs(left + c.avoid * -.4) < abs(right - c.avoid * .4) ? left : right) : canL ? left : canR ? right : null;
      const wait = calm && (ahead.v > 1.5 || c.wait < 2.2 || pick == null) ; c.wait = calm && c.v < 1 ? (c.wait || 0) + dt : max(0, (c.wait || 0) - dt * .4);
      if (wait || pick == null) go = min(go, max(0, ahead.v + (ahead.f - c.hl - 3) * (calm ? .7 : 1.4)));
      else { c.avoid += (pick - c.avoid) * min(1, dt * 6); if (abs(pick) > 2.5) go = min(go, max(7, ahead.v + ahead.f * .9)); }
    } else c.avoid *= exp(-dt * 2.2);
    tx += -uz * c.avoid; tz += ux * c.avoid;
    const steer = steerAt(c, tx, tz);
    if (abs(c.err) > 1.1) go = min(go, 6);
    return drive(c, dt, go, steer, p.i);
  }
  const cmd = { gas: 0, turn: 0, hand: false };
  function drive(c, dt, go, turn) {
    cmd.hand = false; cmd.turn = turn;
    cmd.gas = go > c.vf + .4 ? min(1, .35 + (go - c.vf) * .28) : go < c.vf - .8 ? -min(1, (c.vf - go) * .16 + .08) : go < .3 ? -.4 : .12;
    if (go < .3 && c.v < .3) cmd.gas = 0;
    if (abs(c.err) > 2 && c.v < 9 && go > 2) { cmd.gas = c.vf > 2 ? -.7 : -.8; cmd.turn = -sign(c.err); if (c.vf > 1) cmd.turn = sign(c.err); }
    else if (abs(c.err) > 1.15 && c.v > 9) cmd.hand = true;
    if (c.backing > 0) { c.backing -= dt; cmd.gas = -.9; cmd.turn = -c.backTurn; cmd.hand = false; }
    else if (go > 2 && c.v < .9 && !c.lift.air) { c.stuck += dt; if (c.stuck > .9) { c.stuck = 0; c.backs++; c.backAt = clock; c.backing = .8 + random() * .7; c.backTurn = abs(c.err) > .25 ? sign(c.err) : random() < .5 ? 1 : -1; } }
    else c.stuck = max(0, c.stuck - dt * 2);
    if (c.backs && clock - c.backAt > 9) c.backs = 0;
    return cmd;
  }
  const HALT = { gas: -1, turn: 0, hand: false }, COAST = { gas: 0, turn: 0, hand: false };

  function think(c, dt) {
    if (c.left || c.wrecked || c.burn > 0 || !c.job) return COAST;
    if (c.job === 'coast') return COAST;
    if (c.job === 'stop') { if (c.vf < -.2) return { ...COAST }; return c.v < .1 ? COAST : HALT; }
    c.power = c.pull; c.limit = c.top;
    if (c.job === 'follow') {
      const goal = c.way[c.wayAt], g = goal && G.here(goal);
      if (!g) { c.job = 'stop'; c.done?.(true); c.done = null; return HALT; }
      if (!c.path || clock > c.planAt && c.path.off > 14) { c.planAt = clock + 2; if (!plan(c, g.x, g.z)) { c.err = 0; return drive(c, dt, min(8, c.opts.speed), steerAt(c, g.x, g.z)); } }
      if (c.backs > 3 && (c.backs > 7 || !visible(c.x, c.z)) && !(c.jumpAt > clock)) { const p = c.path, i = min(p.n - 2, p.i + 3); if (!blocked(G.city.world, p.X[i], p.Z[i], c.hw + .1)) { c.x = p.X[i]; c.z = p.Z[i]; c.h = atan2(p.X[i + 1] - p.X[i], -(p.Z[i + 1] - p.Z[i])); c.vx = c.vz = c.w = 0; c.lift.live = false; } c.backs = 0; c.jumpAt = clock + 6; c.backing = 0; }
      const d = hypot(g.x - c.x, g.z - c.z), last = c.wayAt === c.way.length - 1 && !c.opts.loop, end = (c.path.n - 1 - c.path.i) * c.path.step;
      if (d < (last ? 5 : 11) || end < (last ? 4 : 9)) {
        c.wayAt++; c.path = null; c.opts.onSpot?.(c.wayAt - 1, c); if (c.wayAt >= c.way.length) { if (c.opts.loop) c.wayAt = 0; else { c.job = 'stop'; c.done?.(true); c.done = null; return HALT; } }
        return COAST;
      }
      let sp = c.opts.speed; if (typeof sp === 'function') sp = sp(c); c.limit = max(c.top, sp + 2); c.power = max(c.pull, sp > 24 ? 10 : 0);
      if (last) sp = min(sp, 2.5 + end * .55);
      return ride(c, dt, sp, c.opts.lat || (sp > 18 ? 9 : 4));
    }
    if (c.job === 'park') {
      const r = c.parkAt || (c.parkAt = nearest(roads(G.city.world), c.x + sin(c.h) * 14, c.z - cos(c.h) * 14)); c.parkT += dt;
      if (!r) return HALT; const same = r.ux * sin(c.h) - r.uz * cos(c.h) >= 0 ? 1 : -1, off = max(1.2, r.e.w / 2 - c.hw - .5), tx = r.x - r.uz * off * same + r.ux * same * 5, tz = r.z + r.ux * off * same + r.uz * same * 5, d = hypot(tx - c.x, tz - c.z);
      if (d < 4 || c.parkT > 7) { c.job = 'stop'; c.parkAt = null; c.hazard = false; return HALT; }
      return drive(c, dt, min(7, 1.5 + d * .5), steerAt(c, tx, tz));
    }
    if (c.job === 'flee') return flee(c, dt);
    return chase(c, dt);
  }

  function flee(c, dt) {
    const d = hypot(prey.x - c.x, prey.z - c.z), pv = prey.speed, g = roads(G.city.world);
    if (!c.path || c.path.n - c.path.i < 16 || clock > c.planAt && c.path.off > 15) {
      c.planAt = clock + 1.5; const at = nearest(g, c.x, c.z); if (!at) return HALT;
      const dir = at.ux * sin(c.h) - at.uz * cos(c.h) >= 0 ? at.e : at.e.back, s = dir === at.e ? at.s : dir.len - at.s;
      c.path = pathOf([{ e: dir, from: min(s, dir.len - .5), to: dir.len }, ...escape(g, dir, prey.x, prey.z)], .1); if (!c.path) return HALT; along(c.path, c.x, c.z);
    }
    let sp = c.opts.speed || 21 + pv * .12; if (d < 22) sp += (22 - d) * .35; if (d > 55) sp = min(sp, max(9, pv * .85)); if (d > 110) sp = 7;
    c.limit = max(c.top, sp + 3); c.power = c.pull * (d < 25 ? 1.25 : 1);
    return ride(c, dt, sp, 8.5);
  }

  function chase(c, dt) {
    const o = c.opts, agg = o.aggression, dx = prey.x - c.x, dz = prey.z - c.z, d = hypot(dx, dz), pv = prey.speed, W = G.city.world;
    if (clock > c.losAt) { c.losAt = clock + .22 + random() * .1; c.los = d < 95 && sight(c.x, c.z, prey.x, prey.z); c.lost = c.los || d < 25 ? 0 : (c.lost || 0) + .27; }
    c.cool = max(0, c.cool - dt); c.moodT -= dt;
    const base = 20 + agg * 9; let top = d > 45 ? max(base + 6, pv * 1.22 + 5) : d > 16 ? max(base * .8, pv * 1.14 + 5) : pv + 2.5; top = min(top, 64); c.power = c.pull * (d > 40 ? 1.55 : 1.15); c.limit = max(top, 14);
    if (!prey.car) {
      if (d < 11 && c.los) { if (!c.there) { c.there = true; G.emit('caught up', { car: c }); } return c.v < .1 ? COAST : HALT; }
      top = min(top, d < 35 ? 5 + d * .42 : 26);
    }
    c.there = false;
    if (c.los && d < 75) {
      c.path = null; const fxn = sin(prey.h), fzn = -cos(prey.h), rx = -fzn, rz = fxn, f = -(dx * fxn + dz * fzn), l = -(dx * rx + dz * rz);
      if (c.moodT <= 0) {
        const roll = random(); c.moodT = 1.6 + random() * 2.2;
        c.mood = c.cool > 0 ? pv > 5 && (c.slot % 2 === 1 || roll < .4) ? 'flank' : 'tail' : roll < .46 ? pv > 5 ? 'flank' : 'ram' : roll < .5 + agg * .38 ? 'ram' : 'tail'; c.shoves = random() < agg + .1;
        c.sideOf = l > .8 ? 1 : l < -.8 ? -1 : c.slot & 1 ? 1 : -1;
      }
      let tx, tz, go; const lead = clamp(d / max(14, c.v), 0, 1.1);
      if (pv < 3) {
        const a = [PI, -PI / 2, PI / 2, 0, PI * .75, -PI * .75][c.slot % 6], h = prey.h + a, gap = prey.hl + c.hl * .8 + 1.4; tx = prey.x + sin(h) * gap; tz = prey.z - cos(h) * gap;
        const q = hypot(tx - c.x, tz - c.z); go = c.cool > 0 || c.mood !== 'ram' ? min(top + 5, q < 2.2 ? 0 : 2 + q * .75) : (tx = prey.x, tz = prey.z, 5.5 + agg * 3.5);
      } else if (c.mood === 'ram' && c.cool <= 0) { tx = prey.x + prey.vx * lead * .8 - fxn * prey.hl * .5; tz = prey.z + prey.vz * lead * .8 - fzn * prey.hl * .5; go = min(top + 9, pv + 5 + agg * 5); c.limit = go + 1; }
      else if (c.mood === 'flank') {
        const beside = abs(f) < prey.hl + 1.2 && abs(l) < 4.2; const push = beside && c.shoves && c.cool <= 0; tx = prey.x + rx * c.sideOf * (push ? .2 : prey.hw + c.hw + .9) + fxn * (6 + pv * .22); tz = prey.z + rz * c.sideOf * (push ? .2 : prey.hw + c.hw + .9) + fzn * (6 + pv * .22);
        go = clamp(pv - f * .9 + 1.5, 6, top + 8); c.limit = go + 1;
      } else { const back = prey.hl + c.hl + 1 + c.slot * 1.6, wide = pv > 5 ? c.sideOf * 2.7 : 0; tx = prey.x + prey.vx * lead * .6 - fxn * back * .4 + rx * wide; tz = prey.z + prey.vz * lead * .6 - fzn * back * .4 + rz * wide; const gap = d - back; go = clamp(pv + gap * .75, 0, top + 3); c.limit = max(go, 6) + 1; }
      const ax = tx - c.x, az = tz - c.z, al = hypot(ax, az) || 1; let h = atan2(ax, -az);
      if (clock > c.feelAt) {
        c.feelAt = clock + .11; const reach = clamp(6 + c.v * .75, 8, min(26, d + 2)); let best = 0, long = -1;
        for (const t of [0, .28, -.28, .6, -.6, 1, -1, 1.5, -1.5]) { const q = clearRun(c, h + t, reach) - abs(t) * 2.2 - (sign(t) && sign(t) !== sign(c.feel) ? .8 : 0); if (q > long + .3) { long = q; best = t; } if (!t && q >= reach - .1) break; }
        c.feel = best; c.room = long;
      }
      h += c.feel;
      if (near(c, 8 + c.v * 1.1, sin(h), -cos(h), prey, ahead)) { const need = c.hw + ahead.wide + .5, side = abs(ahead.l - need) < abs(ahead.l + need) ? ahead.l - need : ahead.l + need; if (ahead.f < d - 3) { h += clamp(atan2(side, max(4, ahead.f)), -.7, .7); if (c.v > pv * .7 && ahead.f < 9) go = min(go, max(6, ahead.v + ahead.f)); } }
      if (c.feel && c.room < 9) go = min(go, 9); 
      const steer = steerAt(c, c.x + sin(h) * max(5, min(al, 7 + c.v * .5)), c.z - cos(h) * max(5, min(al, 7 + c.v * .5))); if (abs(c.err) > .9 && d > 6) go = min(go, 11);
      return drive(c, dt, go, steer);
    }
    if (d > (o.reach || 170) && !o.stay || c.lost > 4.5 && d > 60 && !o.stay || c.backs > 2 && d > 28) { c.away += dt; if (c.away > .8 && !visible(c.x, c.z)) { c.away = 0; if (relocate(c)) return COAST; } } else c.away = 0;
    const tx = prey.x + prey.vx * 1.2, tz = prey.z + prey.vz * 1.2;
    const reroute = c.path ? clock > c.planAt && (hypot(tx - c.pathX, tz - c.pathZ) > 22 || c.path.off > 12 || c.path.n - c.path.i < 5) : !G.city.one || !(c.retry > clock);
    if (reroute) { c.planAt = clock + .7 + random() * .5; plan(c, tx, tz); }
    if (!c.path) {
      if (!G.city.one) return drive(c, dt, 14, steerAt(c, tx, tz));
      if (!(c.retry > clock)) c.retry = clock + .45;
      const h = atan2(tx - c.x, c.z - tz), look = min(d, 7 + c.v * .55);
      const steer = steerAt(c, c.x + sin(h) * look, c.z - cos(h) * look);
      if (clock >= c.feelAt) {
        c.feelAt = clock + .12;
        c.room = clearRun(c, h, min(d, 65));
      }
      return drive(c, dt, min(top, abs(c.err) > .65 ? 12 : Math.sqrt(18 * max(2, c.room - 3))), steer);
    }
    c.retry = 0;
    return ride(c, dt, max(top, base), 9.5);
  }
  function relocate(c, lo = 55, hi = 115) {
    const p = place(lo, hi, c, random() < .6) || place(lo, hi * 1.5, c); if (!p) return false;
    c.x = p.x; c.z = p.z; c.h = p.h; c.vx = sin(p.h) * p.v; c.vz = -cos(p.h) * p.v; c.w = 0; c.path = null; c.backs = 0; c.lost = 0; c.stuck = c.backing = 0; c.lift.live = false; c.avoid = 0; return true;
  }
  function place(lo, hi, c, ahead = false) {
    const g = roads(G.city.world), found = []; const v = max(6, prey.speed * .8);
    const occupied = (x, z) => visible(x, z) || blocked(G.city.world, x, z, 1.6) || list.some(o => o !== c && hypot(o.x - x, o.z - z) < 11) || sim?.list.some(o => hypot(o.x - x, o.z - z) < 9);
    if (G.city.one && prey.car) {
      const road = nearest(g, prey.x, prey.z);
      if (road && road.d < road.e.w * .5 + 2) {
        const sign = (road.ux * sin(prey.h) - road.uz * cos(prey.h) < 0 ? -1 : 1) * (ahead ? 1 : -1);
        const end = road.e.pts[sign > 0 ? road.i : road.i - 1];
        const length = min(hi, hypot(end[0] - road.x, end[1] - road.z));
        for (let s = lo + 2; s < length; s += 12) {
          const x = road.x + road.ux * sign * s, z = road.z + road.uz * sign * s;
          if (hypot(x - prey.x, z - prey.z) >= hi) break;
          if (occupied(x, z)) continue;
          return { x, z, h: atan2(-sign * road.ux, sign * road.uz), v };
        }
      }
    }
    for (const e of g.edges) {
      const a = e.pts[0]; if (abs(a[0] - prey.x) > hi + 200 || abs(a[1] - prey.z) > hi + 200) continue;
      for (let i = 1; i < e.pts.length; i++) { const p = e.pts[i - 1], q = e.pts[i], x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, d = hypot(x - prey.x, z - prey.z); if (d > lo && d < hi) found.push([x, z, atan2(q[0] - p[0], -(q[1] - p[1])), d, ((x - prey.x) * prey.vx + (z - prey.z) * prey.vz) / d / (prey.speed || 1)]); }
    }
    found.sort((a, b) => (ahead ? b[4] - a[4] : a[4] - b[4]) * 30 + (a[3] - b[3]) * .2 + random() * 16 - 8);
    for (const [x, z, h] of found.slice(0, 24)) {
      if (occupied(x, z)) continue;
      const t = atan2(prey.x - x, -(prey.z - z)); return { x, z, h: abs(wrap(t - h)) > PI / 2 ? wrap(h + PI) : h, v };
    }
    return null;
  }

  const RANK = ['sedan', 'suv', 'hatch', 'taxi', 'pickup', 'van', 'sedan', 'suv', 'tow', 'hatch', 'icecream', 'pickup', 'ambulance', 'van'];
  let rank = Math.floor(random() * RANK.length), valetAt = 2, want = G.mobile ? 4 : 6;
  function valet() {
    valetAt = clock + .6; let near = 0;
    for (const c of [...list]) if (c.valet && !c.driven) { const d = far(c); if (d > 190 && !visible(c.x, c.z)) free(c); else if (d < 190) near++; }
    if (near >= want || list.length > MAX - 8 || G.me.inside || G.host.state?.fly) return;
    const g = roads(G.city.world), m = G.me, pool = [];
    for (let r = 0; r < 60 && pool.length < 6; r++) { const q = g.edges[Math.floor(random() * g.edges.length)], p = q.pts[0]; if (q.w >= 8.5 && q.len > 26 && abs(p[0] - m.x) + abs(p[1] - m.z) < 170) pool.push(q); }
    for (const q of pool) {
      const i = 1 + Math.floor(random() * (q.pts.length - 1)), a = q.pts[i - 1], b = q.pts[i], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 22) continue;
      const t = 11 + random() * (l - 22), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, kind = RANK[rank % RANK.length], d = describe(kind), side = q.one && random() < .5 ? -1 : 1, off = (q.w / 2 - d.hw - .35) * side, x = a[0] + ux * t - uz * off, z = a[1] + uz * t + ux * off, D = hypot(x - m.x, z - m.z);
      if (D < 24 || D > 150 || D < 110 && visible(x, z)) continue;
      const h = atan2(ux, -uz) + (q.one || side > 0 ? 0 : PI), s = sin(h), k = -cos(h), W = G.city.world; let ok = !W.submerged?.(x, z) && !list.some(o => hypot(o.x - x, o.z - z) < 12) && !sim?.list.some(o => hypot(o.x - x, o.z - z) < 9);
      for (let n = -1; ok && n < 2; n++) if (blocked(W, x + s * d.hl * .8 * n, z + k * d.hl * .8 * n, d.hw + .1)) ok = false;
      if (ok) { rank++; make(kind, x, z, h, { left: true, valet: true }); return; }
    }
  }

  function bump(a, b, sink) {
    if (abs(a.x - b.x) + abs(a.z - b.z) > a.hl + b.hl + 4 || abs((a.lift?.y ?? a.y) - (b.lift?.y ?? b.y)) > 1.5 || !overlap(a, b, .02)) return 0;
    const nx = touch.nx, nz = touch.nz, deep = touch.depth, mb = b.mass || (b.hl > 4 ? 9000 : 1500), k = b.mode === undefined ? 1 : mb / (a.mass + mb);
    if (sink) { a.x += nx * deep * k; a.z += nz * deep * k; b.x -= nx * deep * (1 - k); b.z -= nz * deep * (1 - k); } else { a.x += nx * deep; a.z += nz * deep; }
    const vn = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (vn >= 0) return 0;
    if (real.on) {
      if (collideCars(a, b, nx, nz) < .05) return 0; const p = result.a, q = result.b, ax = p.dx, az = p.dz, aw = p.dw, px = result.x, pz = result.z;
      b.knock(q.dx, q.dz, px, pz, -q.dw, a); strike(a, ax, az, px, pz, -aw, b); return -vn;
    }
    const J = -vn * 1.22, px = (a.x - nx * a.hw * .8 + b.x + nx * b.hw * .8) / 2, pz = (a.z - nz * a.hw * .8 + b.z + nz * b.hw * .8) / 2;
    shove(a, nx * J * k, nz * J * k, px, pz); b.knock(-nx * J * (1 - k), -nz * J * (1 - k), px, pz);
    return -vn;
  }

  function step(dt) {
    follow(); clock += dt; both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(both);
    let slot = 0; if (clock > valetAt) valet();
    for (const c of list) if (!c.driven) heal(c);
    for (let i = list.length - 1; i >= 0; i--) {
      const c = list[i]; if (c?.driven && (c.toss || c.over)) tosser?.drop(c); if (!c || c.driven) continue;
      if (c.job === 'chase') c.slot = slot++;
      const d = far(c); c.power ??= c.pull; c.limit ??= c.top;
      if ((c.left || c.wrecked) && c.v < .05 && hypot(c.vx, c.vz) < .05 && abs(c.w) < .02 && !c.lift.air && !c.toss) { c.mode = 2; c.vx = c.vz = c.w = c.vf = 0; if (!c.settled) { c.settled = true; body(c, dt, 0, 0, false); } c.dive *= .9; }
      else {
        c.settled = false; const q = think(c, dt), n = min(4, Math.ceil(hypot(c.vx, c.vz) * dt / .7) || 1), on = { gas: q.gas, turn: q.turn, hand: q.hand };
        for (let s = 0; s < n && !c.gone; s++) body(c, dt / n, on.gas, on.turn, on.hand);
        heal(c);
        c.mode = c.wrecked || c.v < .4 ? 2 : 0;
        if (sim && hypot(c.vx, c.vz) + 1 > .3) for (const o of [...sim.list, ...sim.lot, ...next(c.x, c.z, 24)]) { const hit = bump(c, o, false); if (hit > 3) { damage(c, (hit - 3) * .006, 'traffic'); knockFx(c, hit); } }
        if (c.v > 3.5 && d < 120 && !c.soft) { const folk = G.life?.people; if (folk) for (const a of folk.list) if (abs(a.x - c.x) + abs(a.z - c.z) < 6) { const dx = a.x - c.x, dz = a.z - c.z, s = sin(c.h), k = -cos(c.h); if (abs(dx * s + dz * k) < c.hl + .1 && abs(-dx * k + dz * s) < c.hw + .15) folk.shot?.(a, c.vx + dx * .5, c.vz + dz * .5, min(9, c.v * .7)); } }
      }
      for (let j = i - 1; j >= 0; j--) { const o = list[j]; if (o.driven) continue; const hit = bump(c, o, true); if (hit > 3) { damage(c, (hit - 3) * .007, o); damage(o, (hit - 3) * .007, c); knockFx(c, hit); } }
      if (c.hp < .5 && !c.wrecked && d < 140) { c.puff += dt * (c.hp < .25 ? 9 : 5); while (c.puff > 1) { c.puff--; const s = sin(c.h) * (c.hl - .7), k = -cos(c.h) * (c.hl - .7); fx.smoke(c.x + s, c.lift.y + 1, c.z + k, c.hp < .25 ? .9 : .3, 1, c.vx, c.vz); } }
      if (c.burn > 0) { c.burn -= dt; if (random() < dt * 26) { const s = sin(c.h) * (c.hl - .8), k = -cos(c.h) * (c.hl - .8); fx.fire(c.x + s, c.lift.y + 1, c.z + k, 1.1); } if (c.burn <= 0) wreck(c); }
      if (c.wrecked) {
        c.wreckT += dt; if (c.wreckT < 14 && d < 160) { if (random() < dt * 16) fx.fire(c.x + sin(c.h) * (random() * 2.4 - 1.2), c.lift.y + .9, c.z - cos(c.h) * (random() * 2.4 - 1.2), 1.2 * (1 - c.wreckT / 16)); if (random() < dt * 6) fx.smoke(c.x, c.lift.y + 1.6, c.z, 1, 1.5); }
        if (c.wreckT > 26 && !visible(c.x, c.z) || c.wreckT > 70) { free(c); continue; }
      }
      if (c.left && !c.keep && d > 260 && !visible(c.x, c.z)) { free(c); continue; }
      if (c.noise) { c.noise.move?.(c.spot); }
    }
  }

  const at = new T.Vector3(), R = new T.Vector3(), U = new T.Vector3(), Fv = new T.Vector3();
  function shade(c) { const s = art.sun, flat = hypot(s.x, s.z) || 1, dx = s.x / flat, dz = s.z / flat, up = s.y / flat; for (let d = 3; d < 60 && d * up < 60; d += 6) { const b = G.city.world.buildingAt(c.x + dx * d, c.z + dz * d); if (b && b.h > c.y + d * up) return 0; } return 1; }
  function over(eye, rise) {
    let up = 0;
    for (const c of list) {
      c.cover = false; if (!eye || !prey.car || c.driven || c.hidden) continue; const ax = prey.x - c.x, az = prey.z - c.z, bx = eye.x - prey.x, bz = eye.z - prey.z, D = hypot(bx, bz); if (D < 1 || abs(ax) + abs(az) > 24) continue;
      const s = sin(c.h), k = -cos(c.h), roof = c.lift.y + c.H; let t0 = 0, t1 = 1;
      for (const [o, d, r] of [[ax * s + az * k, bx * s + bz * k, c.hl + .2], [-ax * k + az * s, -bx * k + bz * s, c.hw + .1]]) { if (abs(d) < 1e-6) { if (abs(o) > r) t0 = 2; continue; } const m = (-r - o) / d, n = (r - o) / d; t0 = max(t0, min(m, n)); t1 = min(t1, max(m, n)); }
      if (t0 >= t1) continue;
      const low = c.lift.y + .6, sight = low + (roof + .1 - low) * D / max(t0 * D + .9, prey.hl + .5), need = max(sight, t1 >= 1 ? roof + .75 : 0) - eye.y;
      up = max(up, need); c.cover = need - rise > .3;
    }
    return min(up, 2.2);
  }
  const reach = c => gapTo(c, prey.x, prey.z) - prey.hl < 3 + max(0, hypot(c.vx - prey.vx, c.vz - prey.vz)) * .6;
  let frameDt = 0;
  const sun = c => { if (clock > c.due) { c.due = clock + .45 + c.id * .02; c.aim = shade(c); } return c.lit += (c.aim - c.lit) * min(1, frameDt * 5); };
  function draw(dt) {
    frameDt = dt; drawn.length = 0;
    for (const c of list) {
      if (!c.driven) c.fade += ((c.cover && prey.car && !reach(c) ? .62 : 1) - c.fade) * min(1, dt * 9);
      if (c.hidden) { if (c.group && !c.rig) c.group.visible = false; continue; }
      if (c.group) {
        const g = c.group; if (!c.driven) {
          g.visible = true; g.userData.rise = c.lift.air || c.toss ? max(0, c.lift.y - floor.at(c.x, c.z)) : 0; g.position.set(c.x + (c.ox || 0), c.lift.y, c.z + (c.oz || 0)); g.rotation.set(-c.lift.pitch, PI - c.h, c.lift.roll + (c.toss ? 0 : c.tilt)); if (c.shell) { c.shell.rotation.z = -c.roll; c.shell.rotation.x = c.dive; }
          if (c.wheels) c.wheels.forEach((w, i) => { w.spin.rotation.x = c.spin / (w.r || .33); if (i < (c.wheels.length > 2 ? 2 : 1)) w.steer.rotation.y = -c.steer; });
          c.group.userData.tick?.(dt, { vx: c.vf, steer: -c.steer, pose: { roll: 0 }, speedMs: c.v, wRL: c.vf / .33 });
        }
        continue;
      }
      if (c.kind == null) continue; drawn.push(c);
      if (c.bar && far(c) < 260 && c.fade > .6) {
        const run = 1 / hypot(1, c.pitch), s = sin(c.h), w = cos(c.h); Fv.set(s * run, c.pitch * run, -w * run); R.set(w, 0, s); U.crossVectors(R, Fv); at.set(c.x, c.y - c.pitch * (c.hl - c.nose), c.z);
        bars.draw(c, R, U, Fv, at);
      }
    }
    if (art) { art.group.visible = drawn.length > 0; if (drawn.length) { frustum.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); art.draw(drawn, camera, frustum, clock, sun); } }
    bars.flush();
  }
  function home(move, turn) { for (const c of list) { [c.x, c.z] = move(c.x, c.z); if (c.okX !== undefined) { [c.okX, c.okZ] = move(c.okX, c.okZ); c.okH = wrap(c.okH + turn); } c.h = wrap(c.h + turn); const s = sin(turn), k = cos(turn), vx = c.vx * k - c.vz * s; c.vz = c.vx * s + c.vz * k; c.vx = vx; c.path = null; c.parkAt = null; c.lift.live = false; } }
  return { valet(n) { want = n; }, list, make, free, step, draw, over, home, wreck, boom, damage, shove, bump, next, place, visible, dress, seen, loading, roads: () => roads(G.city.world), get sim() { return sim; }, get art() { return art; }, get clock() { return clock; } };
}
export { streetSpec, nameOf, KINDS };
