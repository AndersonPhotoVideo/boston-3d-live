import { roads, route, pathOf, limit, wrap } from './motors-road.js';
import { chopper } from './law-air.js';
import { merge } from './law-kit.js';
import { createBlasts } from './act-effek.js';

const { sin, cos, atan2, hypot, min, max, abs, floor, random, PI, exp } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = k => k * k * (3 - 2 * k), pick = l => l[floor(random() * l.length)];
const KINDS = { police: { hp: 1, hit: .066 }, statie: { hp: 1, hit: .05 }, wagon: { hp: 1, hit: .028 } };
const PACK = ['police', 'statie', 'police', 'police', 'wagon', 'police', 'statie'];
export const TALK = 560;

function track(path) {
  const { X, Z, n } = path, L = new Float32Array(n);
  for (let i = 1; i < n; i++) L[i] = L[i - 1] + hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]);
  const total = L[n - 1], where = s => { let i = clamp(floor(s / 3), 1, n - 1); while (i < n - 1 && L[i] < s) i++; while (i > 1 && L[i - 1] > s) i--; return i; };
  const spot = (s, out) => { const i = where(s), k = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1), s < 0 ? -40 : 0, 1); out.x = X[i - 1] + (X[i] - X[i - 1]) * k; out.z = Z[i - 1] + (Z[i] - Z[i - 1]) * k; return out; };
  const a = {}, b = {};
  return { path, total, where, at(s, side, out) { spot(s - 2.6, a); spot(s + 2.6, b); spot(s, out); out.h = atan2(b.x - a.x, a.z - b.z); out.x += cos(out.h) * side; out.z += sin(out.h) * side; return out; }, bend(s, far) { const p = this.at(s, 0, {}).h, q = this.at(min(total, s + far), 0, {}).h; return wrap(q - p); } };
}

export function createRide(m, end) {
  const G = m.game, { T, state } = G, world = G.city.world, graph = roads(world), guns = G.host.guns, session = G.session, rig = session.rig, group = rig.carGroup, u = group.userData;
  const donutTruck = session.spec?.id === 'glazed', meta = u.meta || {}, home = G.here(end), fx = G.mods.motors.debug.fx, sfx = (n, o) => m.sfx(n, o);
  const pose = { x: session.car.x, z: session.car.z, h: session.car.heading, y: session.y || G.ground(session.car.x, session.car.z), pitch: 0, roll: 0, lean: 0, dive: 0 };
  const v1 = new T.Vector3(), v2 = new T.Vector3(), probe = {};
  let legs = null, line = null, s = 0, v = 0, want = 9, mode = 'roll', time = 0, shake = 0, health = 1, kills = 0, gun = null, owned = true, steer = 0, lastH = pose.h, bump = 0, bends = 4, done = false;
  const cops = [], birds = [], cast = {}, kit = new T.Group(); kit.name = 'Getaway'; G.scene.add(kit);
  const blasts = createBlasts(G);

  function plan(x, z, h, tx, tz) { return route(graph, x, z, h, tx, tz, true) || route(graph, x, z, h, tx, tz, false); }
  const long = l => l.reduce((n, q) => n + (q.to ?? q.e.len) - (q.from || 0), 0);
  function chart() {
    legs = plan(pose.x, pose.z, pose.h, home.x, home.z);
    for (let tries = 0; legs && long(legs) < 2400 && tries < 7; tries++) {
      const a = tries * 1.05 + .4, via = { x: home.x + sin(a) * 620, z: home.z - cos(a) * 620 }, one = plan(pose.x, pose.z, pose.h, via.x, via.z), last = one?.at(-1), e = last?.e; if (!e) continue;
      const two = route(graph, e.b.x, e.b.z, atan2(e.b.x - e.a.x, e.a.z - e.b.z), home.x, home.z, true); if (!two) continue; last.to = e.len; const all = [...one, ...two]; if (long(all) > 2200 && long(all) < 4600) legs = all;
    }
    if (!legs) return false; line = track(pathOf(legs, .24, pose)); s = 0; return true;
  }
  const remain = () => line.total - s;

  const seat = (x, y, z, out) => out.set(x, y, z).applyMatrix4((u.body || group).matrixWorld);
  const ground = (x, z, near) => { const h = G.city.height(x, z); return h + world.pavementY(x, z, near === undefined ? undefined : near - h); };
  function roadway(dt) {
    const sim = G.life?.traffic?.sim; if (!sim?.list) return;
    for (const d of [0, 14, 28, 44, 62]) { line.at(s + d, 0, probe); for (let i = sim.list.length - 1; i >= 0; i--) { const c = sim.list[i]; if (hypot(c.x - probe.x, c.z - probe.z) < (d > 50 ? 11 : 9)) sim.take?.(c); } }
    for (const d of [-16, -34, -54, -76]) { line.at(s + d, 0, probe); for (let i = sim.list.length - 1; i >= 0; i--) { const c = sim.list[i]; if (hypot(c.x - probe.x, c.z - probe.z) < 9 && !inView(c.x, c.z)) sim.take?.(c); } }
  }
  const inView = (x, z) => { const e = G.camera.matrixWorld.elements, dx = x - G.camera.position.x, dz = z - G.camera.position.z, d = hypot(dx, dz) || 1; return d < 160 && (dx * -e[8] + dz * -e[10]) / d > .45; };

  function drive(dt) {
    const left = remain(); line.path.i = line.where(s); let top = min(want, limit(line.path, mode === 'gun' ? 4.6 : 3.2, 4.2), Math.sqrt(max(0, 2 * 2.6 * left)) + .2);
    v += clamp(top - v, -6.5 * dt, 3.6 * dt); if (left < .6) v = 0; s = min(line.total, s + v * dt); line.at(s, 0, probe);
    const k = min(1, dt * 5); pose.x = probe.x; pose.z = probe.z; pose.h = wrap(pose.h + wrap(probe.h - pose.h) * min(1, dt * 9));
    const rate = clamp(wrap(pose.h - lastH) / (dt || .016), -1.6, 1.6); lastH = pose.h; steer += (clamp(-rate * 3 / max(3, v), -.5, .5) - steer) * k;
    const sn = sin(pose.h), c = cos(pose.h), at = (f, r) => ground(pose.x + sn * f + c * r, pose.z - c * f + sn * r, pose.y), f = at(1.5, 0), b = at(-1.5, 0), y = (f + b) / 2;
    pose.y += (y - pose.y) * min(1, dt * 14); const tilt = abs(f - b) < 1 ? atan2(b - f, 3) : pose.pitch; pose.pitch += (tilt - pose.pitch) * min(1, dt * 8);
    pose.lean += (clamp(rate * v * .012, -.10, .10) - pose.lean) * min(1, dt * 4); pose.dive += (clamp((top - v) * -.004, -.03, .03) - pose.dive) * k;
    Object.assign(session.car, { x: pose.x, z: pose.z, heading: pose.h, vx: v, vy: 0, yawRate: rate, steer, speedMs: v, rpm: 900 + v * 130, gLat: clamp(rate * v / 9.8, -1, 1), gear: v > 11 ? 3 : 2 });
    state.x = pose.x; state.z = pose.z; return rate;
  }
  function place(dt) {
    group.visible = true; const jig = sin(time * 31) * .004 * min(1, v / 8) + (bump ? sin(time * 60) * .03 * bump : 0); bump = max(0, bump - dt * 2.6);
    group.position.set(pose.x, pose.y + jig, pose.z); group.rotation.set(pose.pitch, PI - pose.h, 0);
    if (u.body) { u.body.rotation.z = pose.lean; u.body.rotation.x = pose.dive; u.body.position.y = jig * 2; }
    (u.wheels || []).forEach((w, i) => { w.spin.rotation.x += v / (w.r || .36) * dt; if (i < 2) w.steer.rotation.y = steer; });
    u.tick?.(dt, session.car); swap.turn(); group.updateMatrixWorld(true);
  }

  const swap = (() => {
    const shell = u.nodes?.paint?.parent, hub = meta.helm && shell?.children.find(o => !o.isMesh && o.children.length === 1 && abs(o.position.x - meta.helm[0]) < .01 && abs(o.position.y - meta.helm[1]) < .01), rim = hub?.children[0];
    if (!rim) return { turn() {}, set() {}, free() {}, knob: null };
    const was = hub.position.clone(), other = new T.Object3D(), copy = new T.Mesh(rim.geometry, rim.material), bar = new T.MeshStandardMaterial({ color: '#2b2d31', roughness: .5, metalness: .5 }), arms = [1, -1].map(x => { const a = new T.Mesh(new T.CylinderGeometry(.022, .022, .34, 8).rotateX(PI / 2), bar); a.position.set(was.x * x, was.y - .12, was.z - .16); a.rotation.x = meta.rake - PI / 2 + .9; shell.add(a); return a; });
    other.rotation.copy(hub.rotation); other.add(copy); other.position.set(-was.x, was.y, was.z); shell.add(other); G.light.wire?.(arms[0]); G.light.wire?.(arms[1]);
    const red = new T.MeshStandardMaterial({ color: '#e01b1b', roughness: .35, emissive: '#ff2200', emissiveIntensity: .5 }), base = new T.Mesh(new T.CylinderGeometry(.075, .085, .03, 20), bar), knob = new T.Mesh(new T.CylinderGeometry(.05, .055, .035, 20), red), dash = new T.Group();
    base.rotation.x = knob.rotation.x = .5; knob.position.set(0, .025, .012); dash.add(base, knob); dash.position.set(-.05, was.y + .02, was.z + .02); shell.add(dash); G.light.wire?.(dash);
    let mine = 0, his = 0;
    const put = (o, arm, x, k) => { const q = clamp(k, 0, 1.12); o.visible = arm.visible = q > .02; o.position.set(x, was.y - .30 * (1 - q), was.z - .34 * (1 - q)); o.scale.setScalar(max(.01, .35 + .65 * q)); arm.position.set(x, was.y - .12 - .30 * (1 - q), was.z - .16 - .34 * (1 - q)); };
    const api = { knob, at: was, dash, set(a, b) { mine = a; his = b; put(hub, arms[0], was.x, 1 - a); put(other, arms[1], -was.x, b); }, turn() { copy.rotation.z = rim.rotation.z; }, get on() { return his > .5; }, free() { hub.position.copy(was); hub.scale.setScalar(1); hub.visible = true; other.removeFromParent(); dash.removeFromParent(); arms.forEach(a => { a.removeFromParent(); a.geometry.dispose(); }); } };
    api.set(0, 0); arms[0].visible = false; return api;
  })();
  let flip = -1; function flipping(dt) { if (flip < 0) return; flip += dt; const a = clamp(flip / .55, 0, 1), b = clamp((flip - .75) / .5, 0, 1); swap.set(ease(a), b < 1 ? ease(b) * (1 + .12 * sin(b * PI)) : 1); if (flip > 1.4) { flip = -1; swap.set(1, 1); } }

  function person(name) { const a = m.actor(name, m.mine(), 0, { exact: true }); a.solid = false; a.safe = true; a.rim = 1; a.mount_ = { k: { mesh: true }, rider: a }; a.play('steer'); cast[name] = a; return a; }
  const chairs = { mack: [.46, 0], fitzy: [-.46, 0] };
  function people() {
    for (const [n, a] of Object.entries(cast)) { if (a.freed) continue; const [x, turn] = chairs[n]; seat(x, .60, .26, v1); a.x = v1.x; a.z = v1.z; a.y = v1.y; a.h = pose.h + turn; a.v = a.gv = a.vx = a.vz = 0; a.mount_ ||= { k: { mesh: true }, rider: a }; }
  }

  const flashes = [], flashGeo = new T.CircleGeometry(1, 10), flashMat = new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }), trail = new T.CylinderGeometry(.012, .022, 1, 5, 1, true).rotateX(PI / 2), trailMat = new T.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, opacity: .75, blending: T.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 12; i++) { const f = new T.Mesh(flashGeo, flashMat), t = new T.Mesh(trail, trailMat); f.visible = t.visible = false; f.frustumCulled = t.frustumCulled = false; kit.add(f, t); flashes.push({ f, t, life: 0, a: new T.Vector3(), b: new T.Vector3(), from: null }); }
  let nextFlash = 0;
  function muzzle(from, to) { const q = flashes[nextFlash++ % flashes.length]; q.life = .07; q.a.copy(from); q.b.copy(to); q.size = .16 + random() * .14; }
  function glints(dt) { for (const q of flashes) { if (q.life <= 0) { q.f.visible = q.t.visible = false; continue; } q.life -= dt; const k = 1 - max(0, q.life) / .07; q.f.visible = k < .6; q.f.position.copy(q.a); q.f.quaternion.copy(G.camera.quaternion); q.f.scale.setScalar(q.size); v1.copy(q.b).sub(q.a); const d = v1.length(), l = min(5, d * .4); q.t.visible = true; q.t.position.copy(q.a).addScaledVector(v1.normalize(), k * (d - l) + l / 2); q.t.scale.set(1, 1, l); q.t.lookAt(q.b); } }

  const doors = (() => {
    if (!donutTruck) return { free() {}, show() {}, hole() {}, tick() {} };
    const pink = new T.MeshStandardMaterial({ color: '#f087a8', roughness: .36 }), cream = new T.MeshStandardMaterial({ color: '#fff4dc', roughness: .4 }), steel = new T.MeshStandardMaterial({ color: '#c8ccd0', roughness: .3, metalness: .7 }), seal = new T.MeshStandardMaterial({ color: '#1b1b1e', roughness: .9 }), box = (w, h, d, mat, x, y, z = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); return b; };
    const sides = [1, -1].map(k => { const hinge = new T.Group(), W = .98; hinge.add(box(W, .74, .05, pink, k * -W / 2, .98), box(W, .34, .052, cream, k * -W / 2, .46), box(W, .17, .05, pink, k * -W / 2, 2.13), box(.13, .72, .05, pink, k * -.065, 1.69), box(.13, .72, .05, pink, k * -(W - .065), 1.69), box(W - .22, .03, .06, seal, k * -W / 2, 1.34), box(W - .22, .03, .06, seal, k * -W / 2, 2.05), box(.03, .34, .05, steel, k * -(W - .09), 1.15, .05)); hinge.position.set(k * 1.0, 0, -2.90); hinge.visible = false; (u.body || group).add(hinge); G.light.wire?.(hinge); return { hinge, k }; });
    const hole = new T.CircleGeometry(.022, 8), ring = new T.CircleGeometry(.04, 10), dark = new T.MeshBasicMaterial({ color: '#0b0b0c' }), bare = new T.MeshBasicMaterial({ color: '#b9a3a8' }), holes = [];
    const kitMesh = (() => { let q = null; u.nodes?.kit?.traverse?.(o => { if (o.isMesh && !q) q = o; }); return q; })(); let plain = null, cut = null;
    function strip() {
      if (!kitMesh) return; plain ||= kitMesh.geometry; if (!cut) { const P = plain.attributes.position, I = plain.index, n = I ? I.count : P.count, keep = [], id = i => I ? I.getX(i) : i; for (let i = 0; i < n; i += 3) { const a = id(i), b = id(i + 1), c = id(i + 2), z = min(P.getZ(a), P.getZ(b), P.getZ(c)), x = max(abs(P.getX(a)), abs(P.getX(b)), abs(P.getX(c))), y = (P.getY(a) + P.getY(b) + P.getY(c)) / 3; if (z < -5.3 && x < .3 && y > .75 && y < 2.1) continue; keep.push(a, b, c); } cut = new T.BufferGeometry(); for (const k of Object.keys(plain.attributes)) cut.setAttribute(k, plain.attributes[k]); cut.setIndex(keep); cut.boundingSphere = plain.boundingSphere; cut.boundingBox = plain.boundingBox; }
      kitMesh.geometry = cut;
    }
    return {
      show(on) { for (const d of sides) d.hinge.visible = on; if (on) strip(); else if (plain) kitMesh.geometry = plain; },
      tick() { for (const d of sides) d.hinge.rotation.y = d.k * (1.98 + .05 * sin(time * 9 + d.k) * min(1, v / 10) + pose.lean * d.k * 1.5); },
      hole() { if (holes.length > 34) return; const d = pick(sides), g = new T.Group(); g.add(new T.Mesh(ring, bare), new T.Mesh(hole, dark)); g.children[1].position.z = .002; const y = .5 + random() * .8; g.position.set(-d.k * (.12 + random() * .74), y, d.k > 0 ? .032 : .032); d.hinge.add(g); const back = g.clone(); back.rotation.y = PI; back.position.z = -.032; d.hinge.add(back); holes.push(g, back); },
      free() { if (plain) kitMesh.geometry = plain; cut = null; for (const d of sides) { d.hinge.removeFromParent(); d.hinge.traverse(o => o.isMesh && o.geometry.dispose()); } },
    };
  })();

  function junctions(from, to) {
    const out = []; let d = -s, used = new Set(legs.flatMap(l => [l.e, l.e.back]));
    legs.forEach((l, i) => { d += (l.to ?? l.e.len) - (l.from || 0); if (i === legs.length - 1 || d < from || d > to) return; for (const e of l.e.b.out) if (!used.has(e) && e.len > 22 && e.w >= 5) out.push({ d, e, i }); });
    return out;
  }
  function band(tr, q) {
    tr.bands ||= []; const i = floor(q / 9); if (tr.bands[i]) return tr.bands[i]; const p = tr.at(i * 9 + 4, 0, {}), r = world.nearestRoadPoint(p.x, p.z); let lo = -1.5, hi = 1.5;
    if (r && r.dist < 9) { const c = (r.x - p.x) * cos(p.h) + (r.z - p.z) * sin(p.h), w = (r.width || 8) / 2 - 1.15; lo = min(0, c - w); hi = max(0, c + w); }
    const base = G.city.height(p.x, p.z), flat = (k, x = p.x + cos(p.h) * k, z = p.z + sin(p.h) * k) => abs(world.pavementY(x, z, pose.y - base) - world.pavementY(p.x, p.z, pose.y - base)) < .05;
    for (const k of [-1, 1]) for (let q = 1; q < 8; q += .6) if (!flat(k * q)) { if (k < 0) lo = max(lo, min(0, 1.25 - q)); else hi = min(hi, max(0, q - 1.25)); break; }
    return tr.bands[i] = [max(-6.5, lo), min(3.4, hi)];
  }
  function cop(kind, { side = null, gap = 120, back = 42, speed = 15, role = 'pack' } = {}) {
    let tr = line, at = s - gap;
    if (side) { const rest = legs.slice(side.i + 1), p = pathOf([{ e: side.e.back, from: max(0, side.e.len - back), to: side.e.len }, ...rest], .24); if (!p) return null; tr = track(p); at = 0; }
    if (!side && at < 2) at = 2 + random() * 3;
    tr.at(at, 0, probe); const c = G.mods.motors.spawn(kind, { spot: G.there(probe.x, probe.z), yaw: probe.h - G.here(m.mine()).turn, tough: true }); if (!c) return null;
    c.opts = { tough: true }; c.soft = true; c.job = ''; c.siren?.(cops.filter(q => q.c.noise).length < 2); c.lights = true;
    const o = { c, tr, s: at, v: speed, side: 0, lane: 0, laneT: 0, role, kind, hp: 1, ...KINDS[kind], down: false, hostile: true, height: 1.5, x: 0, y: 0, z: 0, fire: 1.5 + random() * 2, burst: 0, slot: 0, hit_: 0, wait: false }; o.hp = 1; o.hit = KINDS[kind].hit; cops.push(o); return o;
  }
  const gapOf = o => (o.tr.total - o.s) - remain();
  function rank() {
    const live = cops.filter(o => !o.down).sort((a, b) => gapOf(a) - gapOf(b)), front = G.mobile ? 3 : 4; live.forEach((o, i) => { o.slot = i; o.hunt = i < front; o.goal = i < front ? [15, 22, 30, 38][i] + (o.dare ? -4 : 0) : 48 + (i - front) * 11; });
  }
  function chase(o, dt) {
    const c = o.c; if (c.gone) { o.down = true; o.dead = true; return; }
    if (o.down) { o.t += dt; if (!o.blown) { if (!o.boomAt || o.t > o.boomAt || c.v < 3) { o.blown = true; c.opts.tough = false; c.by = 'you'; c.wreck(); blasts.car(c.x, c.lift.y, c.z); } else if (random() < dt * 30) fx.fire(c.x + sin(c.h) * 1.5, c.lift.y + .9, c.z - cos(c.h) * 1.5, 1); } return; }
    if (o.wait) { if (remain() > o.tr.total - o.wait + (o.lead || 6)) return stay(o); o.wait = false; o.v = 13; }
    const gap = gapOf(o); let to = mode === 'gun' || mode === 'hunt' ? v + clamp((gap - o.goal) * .6, -7, 12) : v + clamp((gap - (o.follow || 26)) * .6, -5, 9);
    if (gap < (o.goal < 7 ? 5 : 9.5)) to = min(to, v - 5); o.v += clamp(to - o.v, -14 * dt, 8.5 * dt); o.v = clamp(o.v, 0, 31); o.s += o.v * dt;
    if ((o.laneT -= dt) < 0) { o.laneT = 1.4 + random() * 2.2; const [lo, hi] = band(o.tr, o.s + 10); o.lane = lo + (hi - lo) * (o.slot % 2 ? .1 + random() * .35 : .6 + random() * .4); o.dare = o.hunt && random() < .3; }
    const [lo, hi] = band(o.tr, o.s), push = clamp(clamp(o.lane, lo, hi) - o.side, -2.4 * dt, 2.4 * dt) * clamp(o.v / 10, 0, 1); let near = push;
    for (const q of cops) if (q !== o && !q.down && abs(gapOf(q) - gap) < 5.4 && abs(q.side - o.side) < 2.3) near += (o.side >= q.side ? 1 : -1) * 2.2 * dt;
    o.side = clamp(o.side + near, lo - .3, hi + .3); stay(o, near / (dt || .016));
  }
  function stay(o, drift = 0) {
    const c = o.c; o.tr.at(o.s, o.side, probe); const lean = clamp(drift / max(6, o.v), -.25, .25), h = probe.h + lean; Object.assign(c, { x: probe.x, z: probe.z, h, v: o.v, vf: o.v, vr: 0, vx: sin(h) * o.v, vz: -cos(h) * o.v, w: 0, stun: 0, job: '', path: null, steer: lean }); o.x = probe.x; o.z = probe.z; o.y = c.lift.y; c.spin += o.v * .016 / .33;
  }
  function kill(o) {
    if (o.down) return; o.down = true; o.t = 0; o.boomAt = random() < .5 ? .01 : .35 + random() * .45; kills++; const c = o.c, k = random() < .5 ? -1 : 1; c.soft = false; c.siren?.(false); c.opts.tough = false; c.job = ''; c.vx = sin(c.h) * o.v * .85 + cos(c.h) * 3.4 * k; c.vz = -cos(c.h) * o.v * .85 + sin(c.h) * 3.4 * k; c.w = k * (2.2 + random() * 2); c.stun = 1.1;
    health = min(1, health + .035); lines.kill(); m.kills?.(kills);
  }

  function bird(gap = 95) {
    const r = chopper(G, parts => merge(T, parts)); G.scene.add(r.g); const o = { ...r, bird: true, hp: 1, hit: G.mobile ? .024 : .02, gap, goal: 92, side: 10, y: 0, lift: 34, x: 0, z: 0, head: pose.h, t: random() * 9, down: false, hostile: true, height: 1.6, fire: 4, burst: 0, fall: null, noise: null }; line.at(s - gap, 8, probe); o.px = probe.x; o.pz = probe.z; o.py = ground(probe.x, probe.z) + 36; birds.push(o); o.noise = G.mods.sound?.loop?.('chopper', { at: G.there(o.px, o.pz), vol: .8 }); return o;
  }
  function hover(o, dt) {
    o.t += dt; o.top.rotation.y = o.t * 31; o.tail.rotation.x = o.t * 40; o.blink[0].visible = o.t % 1 < .5; o.blink[1].visible = !o.blink[0].visible;
    if (o.fall) {
      const f = o.fall; f.t += dt; f.vy -= 7.5 * dt; o.px += f.vx * dt; o.pz += f.vz * dt; o.py += f.vy * dt; o.head += 5.2 * dt; f.vx *= exp(-dt * .5); f.vz *= exp(-dt * .5); if (random() < dt * 40) fx.smoke(o.px, o.py + .5, o.pz, 1, 1.4); if (random() < dt * 30) fx.fire(o.px, o.py + .4, o.pz, 1.5); blasts.trail(o);
      const g = ground(o.px, o.pz); if (o.py < g + 1.3) { o.dead = true; o.noise?.stop?.(); G.mods.motors.boom(G.there(o.px, o.pz), 1.5, 'you'); blasts.big(o.px, g, o.pz); o.g.removeFromParent(); m.cut.shake(.9); return; }
    } else {
      o.gap += clamp(o.goal - o.gap, -15 * dt, 15 * dt); const sway = o.close ? sin(o.t * .55) * 9 : 9 + sin(o.t * .4) * 5; line.at(s - o.gap, sway, probe); o.px += (probe.x - o.px) * min(1, dt * 2.6); o.pz += (probe.z - o.pz) * min(1, dt * 2.6);
      let roof = 0; for (const [a, b] of [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]]) { const q = world.buildingAt(o.px + a, o.pz + b); if (q) roof = max(roof, q.h || 0); }
      const g = ground(o.px, o.pz), to = max(g + (o.close ? 13 + sin(o.t * .8) * 2.5 : 32), roof ? G.city.height(o.px, o.pz) + roof + 5 : 0); o.py += (to - o.py) * min(1, dt * (to > o.py ? 2.2 : .9)); o.head += wrap(atan2(pose.x - o.px, o.pz - pose.z) - o.head) * min(1, dt * 2.5);
    }
    o.g.position.set(o.px, o.py, o.pz); o.g.rotation.set(o.fall ? .35 : -.10, -o.head, o.fall ? .5 * sin(o.t * 5) : sin(o.t * .55) * .10); o.x = o.px; o.z = o.pz; o.y = o.py - .95; o.noise?.move?.(G.there(o.px, o.pz));
    if (!o.fall && o.hp < .45 && random() < dt * 9) fx.smoke(o.px, o.py + 1, o.pz, .8, 1.1);
  }

  function aimAtUs(o, dt) {
    if (mode !== 'gun' || o.down || o.fall) return; const gap = o.bird ? o.gap : gapOf(o); if (o.bird ? !o.close : !o.hunt || gap > 46 || gap < 4) return;
    if ((o.fire -= dt) < 0 && o.burst <= 0) { o.burst = o.bird ? 9 : 4 + floor(random() * 3); o.fire = (o.bird ? 2.2 : 1.7) + random() * 1.7; o.tick = 0; }
    if (o.burst > 0 && (o.tick -= dt) < 0) {
      o.tick = .13; o.burst--; const c = cos(o.bird ? o.head : o.c.h), sn = sin(o.bird ? o.head : o.c.h), k = o.burst % 2 ? 1 : -1; if (o.bird) v1.set(o.px + c * 1.3 * k + sn * 1.4, o.py - .5, o.pz + sn * 1.3 * k - c * 1.4); else v1.set(o.x + c * 1.02 + sn * .5, o.y + 1.16, o.z + sn * 1.02 - c * .5);
      seat((random() - .5) * 2.6, .6 + random() * 2, -2.9, v2); muzzle(v1, v2); sfx('shot', { at: G.there(o.x, o.z), vol: o.bird ? .55 : .42 });
      if (random() < .55) { hurt((o.bird ? .0058 : .0066) * m.ease); if (random() < .5) doors.hole(); if (random() < .4) { seat((random() < .5 ? -1 : 1) * (1 + random() * .3), .8 + random() * 1.2, -2.9, v2); fx.sparks(v2.x, v2.y, v2.z, 2); } }
    }
  }
  function hurt(n) { health = max(0, health - (m.bot ? 0 : n)); if (health < .35) lines.low(); }
  function ram(dt) { for (const o of cops) if (!o.down && mode === 'gun') { const g = gapOf(o); o.ramT = (o.ramT || 5 + random() * 5) - dt; if (o.ramT < 0 && o.slot === 0) { o.goal = 5; if (g < 7) { o.ramT = 7 + random() * 6; o.v = v - 5; bump = 1; shake = max(shake, .8); hurt(.05 * m.ease); sfx('crash', { at: G.there(o.x, o.z), vol: .8 }); lines.ram(); } } } }

  const ray = { o: new T.Vector3(), d: new T.Vector3() };
  function trace(o, d, range, live, at) {
    let near = range, got = null; const fat = G.mobile ? .42 : .24;
    for (const q of cops) { if (q.down || q.wait) continue; const c = cos(q.c.h), n = sin(q.c.h), x = o.x - q.x, z = o.z - q.z, L = [x * c + z * n, o.y - q.y - .78, x * n - z * c], D = [d.x * c + d.z * n, d.y, d.x * n - d.z * c], H = [q.c.hw + fat, .74 + fat * .6 + (q.kind === 'wagon' ? .5 : 0), q.c.hl + fat]; let a = 0, b = near; for (let i = 0; i < 3 && a <= b; i++) { if (abs(D[i]) < 1e-6) { if (abs(L[i]) > H[i]) b = -1; continue; } const p = (-H[i] - L[i]) / D[i], r = (H[i] - L[i]) / D[i]; a = max(a, min(p, r)); b = min(b, max(p, r)); } if (a <= b && a < near && a > .5) { near = a; got = q; } }
    for (const q of birds) { if (q.fall || q.dead) continue; v1.set(q.px, q.py, q.pz).sub(o); const t = v1.dot(d); if (t < 1 || t > near) continue; const off = Math.sqrt(max(0, v1.lengthSq() - t * t)); if (off < 2.1 + fat * 1.4 + t * .006) { near = t; got = q; } }
    let kind = got ? 'car' : null; const last = min(near, range);
    for (let t = 3; t < last; t += 1.1) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, g = G.city.height(x, z); if (y < g - .1 || y < g + 2.5 && y < ground(x, z, y) - .02) { near = t; kind = 'ground'; got = null; break; } const b = world.buildingAt(x, z); if (b && y < g + (b.h || 9) && y > g + (b.minH || 0)) { near = t; kind = 'wall'; got = null; break; } }
    at.copy(o).addScaledVector(d, near); if (!kind) return null; if (!got) return { kind }; if (!live) return { kind: 'car' };
    const was = got.hp; got.hp -= got.hit * (got.bird || at.y - got.y < 1 ? 1 : 1.5); blasts.hit(at); if (got.bird) { if (got.hp <= 0 && !got.fall) { got.fall = { t: 0, vx: sin(pose.h) * v * .8, vz: -cos(pose.h) * v * .8, vy: 1 }; got.down = true; kills++; sfx('boom', { at: G.there(got.px, got.pz), vol: .6 }); blasts.car(got.px, got.py, got.pz); lines.bird(); } }
    else { got.c.dirt = clamp(1 - got.hp, 0, 1); if (was > .5 && got.hp <= .5) { sfx('glass', { at: G.there(got.x, got.z), vol: .6 }); got.c.hp = .4; } if (got.hp <= 0) kill(got); }
    return { kind: 'car', struck: true, big: got.hp <= 0 };
  }

  const tommy = (() => {
    const g = new T.Group(), dark = new T.MeshStandardMaterial({ color: '#1f2126', roughness: .38, metalness: .55 }), wood = new T.MeshStandardMaterial({ color: '#6e3a1c', roughness: .55 }), ice = new T.MeshStandardMaterial({ color: '#ff86b6', roughness: .22 }), put = (geo, mat, x, y, z, o = g) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); q.frustumCulled = false; o.add(q); return q; }, bar = (r, l, n = 18) => new T.CylinderGeometry(r, r, l, n).rotateX(PI / 2);
    put(new T.BoxGeometry(.036, .046, .25), dark, 0, .034, -.09); put(new T.BoxGeometry(.026, .012, .22), dark, 0, .060, -.09); put(bar(.0115, .25), dark, 0, .036, -.33); for (let i = 0; i < 9; i++) put(bar(.0175, .006), dark, 0, .036, -.23 - i * .0135); put(bar(.018, .05), dark, 0, .036, -.465); put(new T.BoxGeometry(.004, .024, .012), dark, 0, .062, -.462); put(new T.BoxGeometry(.022, .018, .012), dark, 0, .074, .012); put(bar(.008, .016), dark, 0, .072, -.12);
    put(new T.BoxGeometry(.030, .030, .13), wood, 0, .012, -.285); const fore = put(new T.BoxGeometry(.027, .085, .034), wood, 0, -.035, -.30); fore.rotation.x = .22; const grip = put(new T.BoxGeometry(.027, .10, .040), wood, 0, -.045, -.030); grip.rotation.x = .2;
    const drum = new T.Group(); put(bar(.074, .046, 32), dark, 0, 0, 0, drum); for (const k of [1, -1]) { const d = put(new T.TorusGeometry(.046, .024, 12, 30), ice, 0, 0, .020 * k, drum); d.scale.z = .55; } const tones = ['#ffffff', '#ffd23f', '#48d0ff', '#8a4dff', '#7be04b'].map(c => new T.MeshStandardMaterial({ color: c, roughness: .5 })), seed = new T.BoxGeometry(.0035, .0035, .012);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .034 + (i * 7 % 10) * .0026, q = put(seed, tones[i % 5], sin(a) * r, cos(a) * r, .0335 - abs(r - .046) * .35, drum); q.rotation.set(PI / 2, i * 1.3, 0); q.rotation.order = 'ZXY'; q.rotation.z = i * 1.7; } drum.position.set(0, -.052, -.150); g.add(drum); G.light.wire?.(g);
    const home_ = new T.Vector3(.0, .135, -.269), load = new T.Vector3(0, .07, -.119), hid = []; let on = null, seen = 9;
    const fire = new T.MeshBasicMaterial({ map: new T.TextureLoader().load(new URL('../../assets/fx/blaze.png', import.meta.url).href), color: '#ffc66b', transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }); const spit = [put(new T.PlaneGeometry(1, 1), fire, 0, .036, -.55), put(new T.PlaneGeometry(1, 1), fire, 0, .036, -.60)]; spit.forEach(q => { q.renderOrder = 7; q.visible = false; });
    const blink = () => { const t = guns.since, lit = t < .05; if (lit && t <= seen) spit.forEach((q, i) => { q.rotation.z = random() * 6.28; q.scale.setScalar((i ? .20 : .30) * (.75 + random() * .5)); }); seen = t; for (const q of spit) q.visible = lit; };
    return { g, dress(w, model, busy, step) { if (!w.hand) return; blink(); if (on !== model) { on = model; model.add(g); for (const q of [model.children[0], w.slide, w.mag]) { hid.push(q); q.visible = false; } } drum.position.set(w.mag.position.x, -.052 + w.mag.position.y, -.150 + w.mag.position.z); const k = busy > 0 ? step(0, .15, busy) * (1 - step(.85, 1, busy)) : 0; w.off.visible = true; v2.copy(home_).lerp(load, k); w.off.position.copy(w.hold).add(v2).addScaledVector(w.mag.position, k); }, free() { g.removeFromParent(); for (const q of hid) q.visible = true; if (on?.userData.off) on.userData.off.visible = false; on = null; fire.map?.dispose(); g.traverse(o => o.isMesh && o.geometry.dispose()); } };
  })();

  const lines = { kill() {}, low() {}, ram() {}, bird() {}, bend() {}, air() {} };
  const order = ['police', 'police', 'statie', 'police', 'wagon', 'police', 'statie', 'police']; let sent = 0, sendT = 3, firstBird = null, secondBird = null, went = 0;
  function feed(dt) {
    went += v * dt; const live = cops.filter(o => !o.down).length, far = remain() - TALK, cap = G.mobile ? 5 : 8;
    if (far > 260 && live < cap && (sendT -= dt) < 0) { const list = junctions(38, 130); const j = list.length ? pick(list) : null, o = j && cop(order[sent % order.length], { side: j, back: 30 + random() * 18 }); if (o) { o.wait = o.tr.total - (remain() - j.d) ; sent++; } else if (live < 4) { const q = cop(order[sent++ % order.length], { gap: 105 + random() * 25, speed: 27 }); if (q) q.v = 27; } sendT = live < 4 ? 1 : 2.4; }
    if (firstBird && !firstBird.close && went > 420) { firstBird.close = true; firstBird.goal = 30; lines.air(); }
    if (firstBird?.down && !secondBird && far > 320 && went > 1050) { secondBird = bird(150); secondBird.close = true; secondBird.goal = 27; lines.air(true); }
  }

  const eye = new T.Vector3(), down = new T.Vector3();
  function view(cam, dt) {
    const rel = wrap(state.yaw - pose.h - PI), lim = .74; if (abs(rel) > lim) state.yaw = pose.h + PI + clamp(rel, -lim, lim); state.pitch = clamp(state.pitch, -.55, .95);
    seat(sin(clamp(rel, -lim, lim)) * .52, 1.86, -1.90, eye); shake = max(0, shake - dt * 1.8); const j = G.reduced ? 0 : shake * shake * .09, hum = G.reduced ? 0 : .004 * min(1, v / 10);
    cam.position.set(eye.x + sin(time * 71) * j, eye.y + sin(time * 93) * j + sin(time * 23) * hum, eye.z + sin(time * 59) * j); cam.rotation.set(state.pitch, -state.yaw, (G.reduced ? 0 : -pose.lean * .55) + sin(time * 47) * j * .5, 'YXZ');
    const tall = cam.aspect < 1, fov = tall ? 78 : 64; if (abs(cam.fov - fov) > .05 || cam.near !== .06) { cam.fov = fov; cam.near = .06; cam.updateProjectionMatrix(); }
  }

  const old = G.lens; let lensOn = false;
  function frame(cam, dt) {
    if (owned && line && !done) {
      time += dt; const turned = pose.h; drive(dt); if (mode === 'gun') state.yaw += wrap(pose.h - turned); flipping(dt); place(dt); people(); doors.tick();
      rank(); for (const o of cops) chase(o, dt); for (const o of birds) if (!o.dead) hover(o, dt); glints(dt); blasts.update(dt); roadway(dt);
      if (gun) { gun.heading = pose.h; gun.v = v; }
      if (mode === 'gun') { feed(dt); ram(dt); for (const o of cops) aimAtUs(o, dt); for (const o of birds) aimAtUs(o, dt); const b = line.bend(s + 12, 16); if ((bends -= dt) < 0 && abs(b) > .7) { bends = 7; lines.bend(b); } if (m.bot && random() < dt * 1.1) { const q = birds.find(o => o.close && !o.fall) || cops.find(o => !o.down && !o.wait); if (q?.bird) { q.hp = 0; q.fall = { t: 0, vx: 0, vz: 0, vy: 0 }; q.down = true; } else if (q) kill(q); } }
    }
    if (m.cut.on) old(cam, dt); else if (mode === 'gun' && owned) view(cam, dt); else if (owned && !done) idleCam(cam);
  }
  function idleCam(cam) { seat(0, 3.6, -9, eye); seat(0, 1.8, 4, down); cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(down); }
  const stopTick = m.each(() => { if (!owned || done) return; for (const o of cops) if (!o.down && !o.dead) stay(o); });

  const api = {
    lines, cast, pose, cops, birds, seat, swap, get left() { return remain(); }, get health() { return health; }, get kills() { return kills; }, get v() { return v; }, get mode() { return mode; }, get total() { return line?.total || 0; }, group, glass: u.nodes?.glass,
    start() {
      if (!chart()) return false; v = clamp(session.car.vx || 0, 0, 12); G.host.exitDrive(); G.host.modes?.(); session.unpark(); state.x = pose.x; state.z = pose.z; state.gunner = gun = { ride: api, heading: pose.h, v, mag: 60, range: 120, kick: .0035, targets: [], trace, name: 'Tommy gun', tip: [0, .036, -.50], dress: tommy.dress }; G.lens = frame; lensOn = true; state.yaw = pose.h; document.documentElement.classList.add('gunner'); return true;
    },
    cabin() { person('mack'); person('fitzy').rim = -1; return cast; },
    speed(n) { want = n; }, press() { flip = 0; },
    flood(ahead = 30) {
      let list = junctions(ahead, ahead + 90); if (list.length < 3) list = junctions(12, 190); const spot = list[0]?.d ?? ahead, out = []; list = list.slice(0, 5);
      for (const [i, j] of list.entries()) for (let k = 0; k < (i < 2 ? 2 : 1) && out.length < (G.mobile ? 4 : 6); k++) { const o = cop(PACK[out.length], { side: j, back: 30 + k * 11 + i * 3, speed: 13 }); if (!o) continue; o.wait = o.tr.total - (remain() - j.d); o.lead = 21 - k * 2; o.follow = 20 + out.length * 8; out.push(o); }
      for (let k = 0, n = max(G.mobile ? 2 : 4, 5 - out.length); k < n; k++) { const o = cop(PACK[(k + 3) % PACK.length], { gap: 40 + k * 9 }); if (o) { o.follow = 30 + out.length * 8; out.push(o); } } return { d: spot, cops: out };
    },
    bird() { return firstBird = bird(70); },
    track: () => line, get s() { return s; }, at: (d, side, out = {}) => line.at(s + d, side, out),
    gun() {
      mode = 'gun'; want = 19.5; swap.set(1, 1); flip = -1; gun.targets = { *[Symbol.iterator]() { for (const o of cops) if (!o.down && !o.wait) yield o; for (const o of birds) if (!o.fall && !o.dead) yield o; } }; doors.show(true); state.yaw = pose.h + PI; state.pitch = -.06;
      if (cops.filter(o => !o.down).length < 3) { api.flood(30); for (let i = 0; i < 2; i++) cop(pick(['police', 'statie']), { gap: 60 + i * 14 }); }
      for (const o of cops) { if (o.wait && o.tr.total - o.wait > remain() + 130) { o.c.free(); o.down = o.dead = true; } else if (!o.wait && gapOf(o) < 16) o.s -= 16 - gapOf(o) + random() * 12; } firstBird ||= bird(95); firstBird.goal = 88;
      if (cast.mack) cast.mack.hidden = true; guns.pick(0); guns.ammo[0] = gun.mag; guns.hud(); m.mute?.();
    },
    calm() { mode = 'roll'; want = 12.5; guns.fire(false); guns.pick(-1); doors.show(false); for (const o of cops) if (!o.down) { o.c.siren?.(false); } if (cast.mack) { cast.mack.hidden = false; } },
    shed() { for (const o of cops.splice(0)) if (!o.blown) o.c.free(); for (const o of birds.splice(0)) { o.noise?.stop?.(); o.g.removeFromParent(); } },
    clear: () => !cops.some(o => !o.down && !o.wait && gapOf(o) < 60) && !birds.some(o => o.close && !o.dead && !o.fall),
    get foes() { return cops.filter(o => !o.down && !o.wait).length + birds.filter(o => !o.fall).length; },
    again() { const a = pick([0, 1, 2, 3]) * PI / 2, back = plan(pose.x, pose.z, pose.h, home.x + sin(a) * 380, home.z - cos(a) * 380), e = back?.at(-1)?.e; if (!e) return false; back.at(-1).to = e.len; const two = route(graph, e.b.x, e.b.z, atan2(e.b.x - e.a.x, e.a.z - e.b.z), home.x, home.z, true); if (!two) return false; const before = remain(); legs = [...back, ...two]; line = track(pathOf(legs, .24, pose)); s = 0; const d = remain() - before; for (const o of cops) if (!o.down) { const g = o.tr.total - o.s - before; o.tr = line; o.s = max(1, s - clamp(g, 8, 90)); } void d; return true; },
    skip(n) { if (n <= 0) return; s += n; for (const o of cops) if (o.tr === line) o.s += n; },
    jump(left = .5) { s = max(s, line.total - left); if (left < 1) v = 0; },
    async finish() {
      if (done) return; const spot = G.there(pose.x, pose.z), yaw = pose.h - G.here(m.mine()).turn; api.free(true); await m.hold(m.drive(spot, yaw));
    },
    free(keep) {
      if (done) return; done = true; owned = false; if (G.lens === frame) G.lens = old; stopTick(); guns.fire(false); guns.pick(-1); delete state.gunner; document.documentElement.classList.remove('gunner'); state.steady = 1; tommy.free(); doors.free(); swap.free(); for (const n of Object.values(cast)) { n.mount_ = null; m.free(n); } for (const o of cops) if (!o.c.gone && !(o.down && o.blown && hypot(o.x - pose.x, o.z - pose.z) < 250 && keep)) o.c.free(); for (const o of birds) { o.noise?.stop?.(); o.g.removeFromParent(); } kit.removeFromParent(); blasts.free(); session.car.vx = session.car.vy = 0; if (u.body) { u.body.rotation.set(0, 0, 0); u.body.position.y = 0; } if (api.glass) api.glass.visible = true; G.camera.near = .11; G.camera.updateProjectionMatrix();
      if (!keep && !state.drive) { state.x = pose.x; state.z = pose.z; }
    },
  };
  return m.own(api);
}
