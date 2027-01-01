import { gapTo } from '../life/traffic-crash.js';
import { createFloor } from './motors-floor.js';
import { createFx, createBars } from './motors-fx.js';
import { createWreckage } from './wreckage.js';
import { createCars } from './motors-cars.js';
import { createRide } from './motors-ride.js';
import { describe, streetSpec, known, catalogue, nameOf, paintOf, LOOKS } from './motors-bodies.js';
import { findVehicle } from '../vehicles/index.js';
import { createDents } from '../drive/dents.js';
import { KINDS } from '../life/traffic-cars.js';

const { sin, cos, tan, abs, hypot, min, max, random } = Math;
const GRIPES = ['Hey! I JUST got that inspected!', 'My coffee is in there, ya animal!', 'I had four payments left!', 'Take it! The transmission\'s shot! You\'ll SEE!', 'There\'s a CHILD SEAT in there! No child! But still!', 'Good luck PARKING it, pal!', 'I\'m calling my cousin! He\'s bigger than me!', 'The heat only works on FULL! You\'ll be SORRY!', 'Not the lease! NOT THE LEASE!', 'Joke\'s on you! That\'s got eleven tickets on it!', 'My sandwich is on the dash!', 'I moved here for the CULTURE!'];

export function create(G) {
  const floor = createFloor(G), fx = createFx(G), bars = createBars(G, fx), T = G.T;
  const wreckage = fx.wreckage = G.params.has('nobits') ? null : createWreckage(G, { fx, floor });
  const prey = { x: 0, z: 0, h: 0, hl: .4, hw: .4, vx: 0, vz: 0, speed: 0, car: false, box: null, shake() {}, blast() {} };
  const parkedBox = { x: 0, z: 0, h: 0, hl: 2.3, hw: .95, vx: 0, vz: 0 };
  const cars = createCars(G, { floor, fx, bars, prey });
  const dents = createDents(G, { fx, kinds: KINDS, floor: (x, z) => floor.at(x, z), visible: (x, z) => cars.visible(x, z), sims: { mine: () => cars.art, traffic: () => G.life?.traffic?.cars } }); if (G.params.has('nodents')) dents.on = false;
  let told = false; G.on('impact', e => { told = true; dents.hit(e); });
  const shelf = new Map(); let mine = null, took = null, lent = null, loan = false, taking = false, target = null, lookAt = 0, shownNear = 0, arrow = null, shown = '', gripes = [], smashes = 0, wrapped = null;

  const hot = {
    kind: () => { const s = G.session?.spec; return s?.look || s?.id || 'storrow-gt'; },
    tough: () => (G.session?.spec?.street?.mass || 1450) > 5000 ? 3 : (G.session?.spec?.street?.mass || 1450) / 1450,
    proxy: () => mine,
    dent(f, l, force, damage) {
      if (dents.on && !told && force > 0 && damage < 2) { const s = G.session, o = s?.outline; if (o) dents.hit({ car: s.car, group: s.rig.carGroup, x: -l * o.hw, y: .55, z: -(f * o.hl + (mine ? 0 : o.mid)), nx: l, ny: 0, nz: f, dv: force, kind: 'wall' }); }
      if (mine) { const p = mine.fresh; if (damage >= 2) { mine.paint = [-1, 0, 0]; mine.tilt = .06; } else { if (p) mine.paint = p.map(v => v * (1 - damage * .45)); mine.tilt = max(-.045, min(.045, mine.tilt + l * force * .0012)); } cars.dress(mine); return; }
      crumple(G.session?.rig, f, l, force, damage);
    },
    async junk() {
      const s = G.session; if (!s || s.active || !ride.me.wrecked) return;
      if (!s.spec?.street) { s.disown(); return; }
      const was = await s.swap(takeOff('storrow-gt') || null); if (!was) return; leave(was); s.unpark(); s.rig.carGroup.visible = false; ride.repair();
    },
    mend() { if (mine) dents.clean(mine); if (G.session) dents.clean(G.session.rig?.carGroup); if (mine) { mine.paint = mine.fresh; mine.tilt = 0; mine.hp = 1; cars.dress(mine); } const r = G.session?.rig; if (r?.dents) { for (const d of r.dents) { d.at.array.set(d.old); d.at.needsUpdate = true; } } if (r?.burnt) { for (const [o, was] of r.burnt) o.material = was; r.burnt = null; } if (r?.looks) for (const [m, c] of r.looks) m.color.copy(c); },
  };
  const ride = createRide(G, { floor, fx, cars, prey, hot });
  prey.shake = ride.shake; prey.blast = ride.blast;

  let soot = null; const char = was => { if (!was.isMeshStandardMaterial) return was; if (!soot) { soot = new T.MeshStandardMaterial({ color: 0x15110e, roughness: .96, metalness: 0, envMapIntensity: .15, side: T.DoubleSide }); G.light.wire?.(new T.Mesh(new T.BufferGeometry(), soot)); } return soot; };
  function crumple(rig, f, l, force, damage) {
    if (!rig || rig.spec?.street) return;
    if (!rig.looks) { rig.looks = new Map(); rig.carGroup.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.color) rig.looks.set(m, m.color.clone()); }); }
    if (damage >= 2) { if (!rig.burnt) { rig.burnt = []; rig.carGroup.traverse(o => { if (o.isMesh) { rig.burnt.push([o, o.material]); o.material = Array.isArray(o.material) ? o.material.map(char) : char(o.material); } }); } return; }
    const paint = rig.mats?.paint, was = paint && rig.looks.get(paint); if (was) paint.color.copy(was).multiplyScalar(1 - damage * .35);
    if (force < 2.5 || dents.on) return;
    if (!rig.dents) {
      rig.dents = []; rig.carGroup.updateWorldMatrix(true, true); const back = rig.carGroup.matrixWorld.clone().invert(); let left = G.mobile ? 60000 : 260000;
      rig.body.traverse(o => {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return; const p = o.geometry.attributes.position; if (!p || p.count > left || p.count < 24) return; left -= p.count;
        const g = o.geometry.clone(), arr = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { arr[i * 3] = p.getX(i); arr[i * 3 + 1] = p.getY(i); arr[i * 3 + 2] = p.getZ(i); }
        const at = new T.BufferAttribute(arr, 3); g.setAttribute('position', at); o.geometry = g; const m = back.clone().multiply(o.matrixWorld);
        rig.dents.push({ at, old: arr.slice(), m, inv: m.clone().invert() });
      });
    }
    const o = rig.outline, hit = new T.Vector3(l * o.hw, .35 + random() * .35, f * o.hl + o.mid), push = new T.Vector3(-l, -.12, -f).normalize().multiplyScalar(min(.42, .1 + force * .024)), v = new T.Vector3(), d = new T.Vector3(), reach = .7 + min(.6, force * .05);
    for (const q of rig.dents) {
      const c = hit.clone().applyMatrix4(q.inv); d.copy(push).transformDirection(q.inv).multiplyScalar(push.length() * q.inv.getMaxScaleOnAxis()); const r = reach * q.inv.getMaxScaleOnAxis(), a = q.at.array; let any = false;
      for (let i = 0; i < a.length; i += 3) {
        const x = a[i] - c.x, y = a[i + 1] - c.y, z = a[i + 2] - c.z, n = x * x + y * y + z * z; if (n > r * r) continue; if (hypot(a[i] - q.old[i], a[i + 1] - q.old[i + 1], a[i + 2] - q.old[i + 2]) > .45 * q.inv.getMaxScaleOnAxis()) continue;
        const k = (1 - Math.sqrt(n) / r) ** 1.5 * (.75 + .5 * abs(sin(x * 23 + y * 17 + z * 29))); a[i] += d.x * k; a[i + 1] += d.y * k; a[i + 2] += d.z * k; any = true;
      }
      if (any) q.at.needsUpdate = true;
    }
  }

  const here = o => { const p = o.spot ? G.here(o.spot) : null; return p ? { x: p.x, z: p.z, h: (o.yaw || 0) + p.turn } : somewhere(o.from ?? 45, o.to ?? 110, o.ahead); };
  const somewhere = (lo, hi, ahead) => cars.place(lo, hi, null, ahead) || cars.place(lo, hi * 1.7, null, ahead) || cars.place(hi, hi * 2.6 + 60, null, ahead);
  function spawn(kind = 'sedan', o = {}) {
    if (!known(kind)) kind = 'sedan'; const p = here(o); if (!p) return null;
    const { spot, yaw, from, to, ahead, ...more } = o, c = cars.make(kind, p.x, p.z, p.h, more); if (c && o.speed) { c.vx = sin(p.h) * o.speed; c.vz = -cos(p.h) * o.speed; } return c;
  }

  const specOf = id => id && typeof id === 'object' ? id : LOOKS[id] ? streetSpec(id) : findVehicle(id);
  const shelfKey = spec => spec?.id || 'storrow-gt';
  function put(rig) {
    if (!rig || rig.spec?.street) { if (rig) G.session.drop(rig); return; }
    dents.clean(rig.carGroup); rig.carGroup.visible = false; shelf.set(shelfKey(rig.spec), rig);
    for (const [id, r] of shelf) if (shelf.size > (G.mobile ? 2 : 4) && id !== 'storrow-gt' && r !== rig) { shelf.delete(id); G.session.drop(r); }
  }
  function takeOff(id) { const r = shelf.get(id); shelf.delete(id); return r; }
  function leave(was) {
    if (!was) return null; const { rig, at } = was, body = mine; mine = null; const dmg = ride.me.damage, toast = ride.me.wrecked;
    if (rig.spec?.street) {
      if (body && at) { body.driven = false; body.left = true; body.x = at.x; body.z = at.z; body.h = at.heading; body.vx = body.vz = body.w = 0; body.hp = max(.05, 1 - dmg); body.lift.live = false; body.brake = false; body.settled = false; if (toast) { body.wrecked = true; body.wreckT = 15; } cars.seen(body, true); }
      else if (body) cars.free(body);
      G.session.drop(rig); return body;
    }
    if (!at || toast) { hot.mend(); put(rig); return null; }
    const c = cars.make(shelfKey(rig.spec), at.x, at.z, at.heading, { rig, hp: max(.05, 1 - dmg), left: true, keep: true, onDrop(c) { put(c.rig); } }); if (!c) put(rig); return c;
  }
  function wear(spec, paint, tint) {
    const s = G.session; if (mine && (!spec?.street || mine.kindName !== spec.look)) { cars.free(mine); mine = null; }
    if (spec?.street && !mine) { const at = s?.active ? s.car : s?.parked || G.me; mine = cars.make(spec.look, at.x, at.z, at.heading ?? 0, { driven: true, ...(paint ? { paint } : {}), ...(tint != null ? { tint } : {}) }); if (mine) cars.seen(mine, false); }
  }
  async function swap(id, o = {}) {
    const spec = specOf(id), key = shelfKey(spec), s = G.session;
    if (!s) { G.state.seat = { spec }; if (o.at) { const p = G.here(o.at); G.state.seat = { spec, x: p.x, z: p.z, heading: (o.yaw || 0) + p.turn }; await G.host.enterDrive(); G.host.setDrive(false); took = G.session?.rig || null; } return true; }
    if (!o.force && shelfKey(s.spec) === key && !(spec && s.spec !== spec && typeof id === 'object')) { ride.repair(); if (!s.active && o.at) { const p = G.here(o.at); s.stand({ x: p.x, z: p.z, heading: (o.yaw || 0) + p.turn }); } keep(s); return true; }
    const was = await s.swap(takeOff(key) || spec); if (!was) return false;
    const stay = was.at, body = mine; mine = null; if (body) cars.free(body); hot.mend();
    if (was.rig.spec?.street) s.drop(was.rig); else put(was.rig);
    wear(s.spec, o.paint, o.tint); ride.repair();
    if (!s.active) { const p = o.at && G.here(o.at); if (p) s.stand({ x: p.x, z: p.z, heading: (o.yaw || 0) + p.turn }); else if (stay) s.stand({ x: stay.x, z: stay.z, heading: stay.heading }); }
    keep(s); G.emit('swap', { kind: hot.kind() }); return true;
  }
  function keep(s) { if (s.rig !== lent) took = s.rig; }

  const YOURS = 1.3;
  function reach(x, z, r, yaw = null) {
    let best = null, d = r; const away = o => { const dx = o.x - x, dz = o.z - z; return (1 - (dx * sin(yaw) - dz * cos(yaw)) / (hypot(dx, dz) || 1)) * .9; };
    const look = (from, o, gap) => { if (gap >= r) return; let rank = gap; if (yaw != null) { const turned = away(o); if (gap > 1.6 && turned > .99) return; rank += turned; if (o.left && !o.valet) rank -= YOURS; if (target && target.o === o) rank -= .5; } if (rank < d + (yaw != null ? 1.8 : 0) && (!best || rank < best.rank)) best = { from, o, gap, rank }; };
    const s = G.session, p = s?.parked, own = p && p.key === G.key && !ride.me.wrecked && !ride.me.countdown; if (own) { parkedBox.x = p.x; parkedBox.z = p.z; parkedBox.h = p.heading; parkedBox.hl = s.outline.hl; parkedBox.hw = s.outline.hw; if (!G.mods.ui) look('mine', p, gapTo(parkedBox, x, z) - .3); }
    if (own && G.city.one && G.mods.ui && yaw != null && s.nearParked(x, z, 5) && gapTo(parkedBox, x, z) < 1.4) return null;
    for (const c of cars.list) if (!c.driven && !c.wrecked && !(c.burn > 0) && !c.locked) look('actor', c, gapTo(c, x, z));
    if (cars.sim) { for (const c of cars.sim.list) if (c.v < 10) look('traffic', c, gapTo(c, x, z)); for (const c of cars.sim.lot || []) if (c.on) look('traffic', c, gapTo(c, x, z)); }
    if (best && own && G.mods.ui && yaw != null && s.nearParked(x, z, 5) && gapTo(parkedBox, x, z) + away(p) - YOURS < best.rank + (target ? 0 : .3)) return null;
    return best;
  }
  function nameFor(t) { if (t.from === 'mine') return 'your ride'; return t.o.name || describe(nameOf(t.o)).name; }

  async function steal(t, o = {}) {
    if (taking) return false; if (t && !t.from) t = cars.list.includes(t) ? { from: 'actor', o: t } : { from: 'traffic', o: t };
    t ||= reach(G.me.x, G.me.z, 4); if (!t) return false; taking = true; prompt(null);
    try {
      if (G.me.car) G.host.setDrive(false);
      if (t.from === 'mine') { await G.host.enterDrive(); return true; }
      const c = t.o, moving = hypot(c.vx || 0, c.vz || 0), occupied = t.from === 'traffic' && !c.lot && !c.empty || t.from === 'actor' && !c.left && c.job; let body = null, spec, rig = null;
      const x = c.x, z = c.z, h = c.h, id = t.from === 'actor' ? c.kindName : nameOf(c), hp = c.hp ?? 1;
      if (t.from === 'traffic') { const more = { tint: c.tint, spin: c.spin }; if (!cars.sim.take(c)) return false; body = cars.make(id, x, z, h, { ...more, driven: true }); dents.move(c, body); }
      else { c.siren?.(false); c.lights = false; c.job = ''; c.left = c.valet = false; c.driven = true; if (c.model) { rig = c.rig; } else body = c; }
      if (body) cars.seen(body, false); spec = LOOKS[id] ? streetSpec(id) : findVehicle(id);
      G.mods.sound?.play?.('engine-start', { at: G.there(x, z), vol: .8 }); if (occupied && !o.quiet) evict(x, z, h, moving);
      const seat = { spec, x, z, heading: h, glide: G.reduced ? .2 : .95 };
      if (!G.session) { G.state.seat = seat; mine = body; await G.host.enterDrive(); if (G.session) { G.session.hook = ride.hook; ride.hook.seat(); } }
      else {
        const was = await G.session.swap(rig || takeOff(shelfKey(spec)) || spec); leave(was); mine = body; ride.me.damage = 0; ride.me.wrecked = false; ride.me.countdown = 0; G.state.seat = seat; await G.host.enterDrive();
      }
      loan = false; lent = null; took = G.session?.rig || null; if (t.from === 'actor' && c.model) { if (!rig && c.group && took) { Object.assign(took.carGroup.userData, { body: took.body, materials: took.mats, wheels: took.wheels }); dents.move(c.group, took.carGroup); } c.rig = null; c.onDrop = () => {}; if (rig) c.group = null; cars.free(c); }
      ride.me.damage = max(0, min(.8, 1 - hp)); if (moving > 1 && G.session) { G.session.car.vx = moving * .6; }
      G.emit('steal', { kind: id, name: describe(id).name, from: t.from, occupied: !!occupied, spot: G.there(x, z) }); return true;
    } catch (e) { console.error('game motors steal', e); return false; } finally { taking = false; }
  }
  async function evict(x, z, h, moving) {
    const lx = -cos(h), lz = -sin(h), at = { x: x + lx * 1.9 - sin(h) * 1.2, z: z + lz * 1.9 + cos(h) * 1.2 }, far = { x: x + lx * 4.5 - sin(h) * 9, z: z + lz * 4.5 + cos(h) * 9 };
    if (!gripes.length) gripes = GRIPES.slice().sort(() => random() - .5); const line = gripes.pop();
    const secs = G.mods.sound?.speak?.(line, { who: 'driver' }) || 0; G.mods.ui?.toast?.(line, { icon: 'angry', soft: true, ms: Math.max(2600, secs * 1000 + 400) });
    const who = await G.mods.cast?.spawn?.('jogger', { spot: G.there(at.x, at.z), yaw: h + 1.4 }); if (!who) return;
    who.play?.(moving > 3 ? 'fall' : 'wave'); G.after(1.8, () => { who.play?.('point'); who.face?.(G.there(G.me.x, G.me.z)); }); G.after(4, () => who.to?.(G.there(far.x, far.z), { speed: 2.4 })); G.after(14, () => who.free?.());
  }

  function prompt(t) {
    const label = t ? (t.from === 'mine' ? 'Get in' : t.from === 'actor' && t.o.left ? 'Get in: ' + nameFor(t) : 'Take the ' + nameFor(t)) : ''; const near = t ? .25 + (t.gap || 0) * .4 : 0; if (label === shown && abs(near - shownNear) < .15) return; shown = label; shownNear = near;
    G.mods.ui?.prompt?.('steal', t ? { label, key: 'E', icon: 'car', near, run: () => steal(target) } : null);
  }
  function point() {
    if (!target) { if (arrow) arrow.visible = false; return; }
    if (!arrow) { const g = new T.ConeGeometry(.19, .34, 4); g.rotateX(Math.PI); arrow = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xffb400, toneMapped: false, fog: false })); arrow.name = 'motors-arrow'; G.scene.add(arrow); }
    const o = target.o; arrow.visible = !G.paused; arrow.position.set(o.x, floor.at(o.x, o.z) + (o.hl > 4 ? 3.9 : 2.35) + sin(clock * 5) * .1, o.z); arrow.rotation.y = clock * 2.4;
  }
  function onKey(e) {
    if (e.target?.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { if (G.me.car) ride.boost(e.type === 'keydown'); }
    if (e.type === 'keydown' && !e.repeat && e.code === 'KeyE' && !G.mods.ui && target && !G.me.car) steal(target);
  }
  addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('blur', () => ride.boost(false));

  function watchProps() {
    const p = G.city.props; if (!p?.knock || p === wrapped) return; wrapped = p; if (p.knock.motors) return;
    const was = p.knock; p.knock = (o, vx = 0, vz = 0) => { const k = o.breakable, fresh = k && !k.item.knocked; const r = was(o, vx, vz); if (fresh && G.me.car && hypot(vx, vz) > 3) { smashes++; G.emit('smash', { kind: k.kind || k.type || 'street', speed: +hypot(vx, vz).toFixed(1), total: smashes, points: 25, spot: { k: G.key, x: k.item.x ?? G.me.x, z: k.item.z ?? G.me.z } }); ride.shake(.16); } return r; };
    p.knock.motors = true;
  }

  function sync(dt) {
    const s = G.session; if (!s) { prey.car = false; prey.box = null; }
    else {
      if (!s.hook) { s.hook = ride.hook; ride.hook.seat(); }
      if (s.spec?.street && !mine) wear(s.spec); if (mine && !s.spec?.street) { cars.free(mine); mine = null; }
      if (loan) { loan = false; lent = s.rig; took = null; }
      const ui = G.mods.ui, real = s.rig === took || s.rig === lent; if (!real && (!ui || ui.screen === 'play')) { if (s.active) took = s.rig; else if (s.parked) s.unpark(); }
      const p = s.parked, away = !s.active && !p?.here;
      if (mine) {
        mine.hidden = away; if (!away) {
          const c = s.car, L = ride.lift, at = s.active ? c : { x: p.x, z: p.z, heading: p.heading }; if (!s.active && !L.live) floor.ride(L, 0, at.x, at.z, at.heading, 0);
          mine.x = at.x; mine.z = at.z; mine.h = at.heading; mine.lift.y = L.y; mine.pitch = tan(max(-1, min(1, L.pitch))); mine.y = L.y + mine.pitch * (mine.hl - mine.nose) - c.pose.heave; mine.roll = -(c.pose.roll + L.roll) + mine.tilt; mine.dive = c.pose.pitch; mine.steer = -c.steer; const B = s.vehicle.body, o = B?.out; if (B?.wild) { mine.h = Math.PI - o.yaw; mine.pitch = tan(max(-1.45, min(1.45, -o.pitch))); mine.ox = o.x - mine.x; mine.oz = o.z - mine.z; mine.floorY = B.gy; mine.y = o.y + mine.pitch * (mine.hl - mine.nose); mine.tip = -o.roll; mine.high = max(0, B.cy - B.gy - B.h); mine.roll = mine.dive = 0; } else { mine.ox = mine.oz = mine.tip = 0; mine.high = B?.air ? max(0, B.y - B.gy) : 0; if (B) mine.floorY = B.gy; }
          mine.spin += (c.wRL + c.wRR) * .5 * mine.R * dt * (s.active ? 1 : 0); mine.brake = s.active && (s.input.brake > .08 || s.input.handbrake); mine.v = abs(c.vx); mine.vx = s.active ? sin(at.heading) * c.vx : 0; mine.vz = s.active ? -cos(at.heading) * c.vx : 0;
        }
      }
      prey.box = !s.active && p?.here ? Object.assign(parkedBox, { x: p.x, z: p.z, h: p.heading, hl: s.outline.hl, hw: s.outline.hw }) : null;
    }
    const m = G.me, c = s?.active ? s.car : null; prey.car = !!c; prey.x = c ? c.x : m.x; prey.z = c ? c.z : m.z; prey.h = c ? c.heading : m.yaw; prey.hl = c ? s.outline.hl : .4; prey.hw = c ? s.outline.hw : .4;
    if (c) { const f = sin(c.heading), k = -cos(c.heading); prey.vx = f * c.vx + k * c.vy; prey.vz = k * c.vx - f * c.vy; prey.speed = hypot(c.vx, c.vy); } else { prey.vx = prey.vz = 0; prey.speed = 0; }
  }
  const pad = { get value() { return ride.me.tank; }, run: ride.boost }; let clock = 0, padAt = 0, padOn = false;
  function update(dt) {
    clock += dt; watchProps(); sync(dt); cars.step(dt);
    if (cars.sim) for (const r of floor.ramps) if (!cars.sim.guests.includes(r)) cars.sim.guests.push(r);
    ride.idle(dt);
    if (clock > lookAt) { lookAt = clock + .15; const m = G.me; target = !m.car && !G.state.gunner && !m.inside && m.free && !taking && G.busy !== 'cut' ? reach(m.x, m.z, 3.6, m.yaw) : null; prompt(target); }
    point(dt);
    if (clock > padAt && G.mods.ui?.boost) { padAt = clock + .1; if (G.me.car !== padOn || G.me.car) { padOn = G.me.car; G.mods.ui.boost(padOn ? pad : null); } }
    dents.update(dt); cars.draw(dt); wreckage?.update(dt); fx.update(dt);
  }
  G.on('home', ({ move, turn }) => { cars.home(move, turn); fx.home(move); wreckage?.home(move); dents.home(move); floor.home(); ride.home(); target = null; lookAt = 0; });

  return {
    dents, wreckage, update, spawn, steal, swap, cars: cars.list, ramp: floor.ramp, kinds: catalogue, describe,
    near: (r = 1.9) => reach(G.me.x, G.me.z, r), place: (lo, hi, ahead) => { const p = cars.place(lo, hi, null, ahead); return p && { spot: G.there(p.x, p.z), yaw: p.h }; },
    wreck: ride.wreck, repair: ride.repair, hurt: (n, by) => ride.hurt(n), boost: ride.boost, shake: ride.shake,
    boom: (spot, power = 1, by) => { const p = G.here(spot); cars.boom(p.x, p.z, floor.at(p.x, p.z), null, by, power); },
    tune(o) { Object.assign(ride.me, o); }, paint(colour) { if (mine) { mine.fresh = mine.paint = paintOf(colour); cars.dress(mine); return true; } return false; },
    async lend() {
      const s = G.session, shop = G.mods.garage, race = G.busy === 'race', here = s ? shelfKey(s.spec) : 'storrow-gt'; if (G.state.seat || G.busy && !race || shop?.has?.(here) || here !== 'storrow-gt' && !(race && here === 'southie-smidge')) return;
      if (s && !ride.me.wrecked && (s.rig === took || !race && s.nearParked(G.state.x, G.state.z))) return;
      const id = shop?.owned?.().includes(shop.current) ? shop.current : race ? 'pike-rally' : 'southie-smidge'; await swap(id); loan = true;
    },
    async none() { const s = G.session; if (!s || s.active) return; await swap('storrow-gt'); s.unpark(); s.rig.carGroup.visible = false; took = lent = null; },
    get damage() { return ride.me.damage; }, get tank() { return ride.me.tank; }, set tank(v) { ride.me.tank = max(0, min(1, v)); }, get boosting() { return ride.me.boosting; }, get air() { return ride.lift.air; }, get drifting() { return ride.trick.drift; }, get wrongway() { return ride.trick.wrong?.told || false; }, get wrecked() { return ride.me.wrecked; }, get current() { const s = G.session; return s && (s.active || s.rig === took || s.rig === lent) ? hot.kind() : null; }, get vehicle() { return hot.kind(); },
    valet: cars.valet, clear() { for (const c of [...cars.list]) if (!c.driven && !c.keep) cars.free(c); }, ready: cars.loading, debug: { cars, ride, fx, floor, prey, get mine() { return mine; }, crumple },
  };
}
