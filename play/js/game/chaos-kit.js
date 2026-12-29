import { roads, nearest, pathOf, wrap } from './motors-road.js';
import { overlap, touch } from '../life/traffic-crash.js';
import { createBubbles } from './talk-bubble.js';
import { createProps } from './chaos-props.js';

const { sin, cos, atan2, hypot, abs, min, max, exp, random, sign, PI } = Math, STEP = 3;
export const near = wrap, pick = a => a[random() * a.length | 0], clamp = (x, a, b) => x < a ? a : x > b ? b : x, smooth = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));

export function createKit(G) {
  const { T, scene } = G, props = createProps(G), things = [], lingering = [], says = [], guests = new Set(), mineBox = { x: 0, z: 0, h: 0, hl: 2.3, hw: 1 };
  const V = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ');
  let now = null, bubbles = null, sim = null, prompted = false, visT = 0;
  const M = () => G.mods.motors, C = () => G.mods.cast, S = () => G.mods.sound, U = () => G.mods.ui;
  const fx = () => M()?.debug?.fx || null;

  const world = () => G.city.world, inMe = () => { const c = G.me.car && G.session?.car; return c ? { x: c.x, z: c.z, h: c.heading, v: c.vx } : { x: G.me.x, z: G.me.z, h: G.state.yaw, v: G.me.speed }; };
  const clearSight = (ax, az, bx, bz) => { const w = world(), d = hypot(bx - ax, bz - az), n = Math.ceil(d / 2.5); for (let i = 1; i < n; i++) if (w.buildingAt(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; };
  const inView = (x, z, pad = 1) => { const c = G.camera, e = c.matrixWorld.elements, dx = x - e[12], dz = z - e[14], d = hypot(dx, dz) || 1, f = -(dx * e[8] + dz * e[10]) / (hypot(e[8], e[10]) || 1) / d, half = Math.atan(Math.tan(c.fov * PI / 360) * c.aspect); return f > cos(min(1.5, half * pad + 2 / d)); };
  const visible = (x, z) => inView(x, z, 1.05) && clearSight(G.camera.position.x, G.camera.position.z, x, z);
  const free = (x, z, r = .5) => { const w = world(); return !w.buildingAt(x, z) && !w.submerged?.(x, z) && !w.collide(x, z, r).hit; };

  function reachOut(e, metres, legs) {
    let far = 0; const been = new Set([e, e.back]);
    while (far < metres) {
      const a = e.pts.at(-2), b = e.pts.at(-1), h = atan2(b[0] - a[0], -(b[1] - a[1])); let best = null, top = .72;
      for (const o of e.b.out) { if (been.has(o)) continue; const p = o.pts[1], off = abs(wrap(atan2(p[0] - o.a.x, -(p[1] - o.a.z)) - h)) + (o.w < 6 ? .15 : 0) - (o.name === e.name ? .1 : 0); if (off < top) { top = off; best = o; } }
      if (!best) break; been.add(best); been.add(best.back); legs.push(best); far += best.len; e = best;
    }
    return far;
  }
  function lane({ back = 60, fore = 170, wide = 6, from = null } = {}) {
    const g = roads(world()), m = from || inMe(), car = !from && G.me.car; let at = null, score = -1e9;
    for (const d of car ? [0, 10] : [0, 7, 14, 24]) for (const a of car || !d ? [0] : [0, .45, -.45]) { const x = m.x + sin(m.h + a) * d, z = m.z - cos(m.h + a) * d, n = nearest(g, x, z); if (!n || n.e.w < wide || n.d > (car ? 9 : 24)) continue; if (!clearSight(m.x, m.z, n.x, n.z)) continue; const s = min(14, n.e.w) - n.d * .5 - hypot(n.x - m.x, n.z - m.z) * .25 - abs(a) * 3; if (s > score) { score = s; at = n; } }
    if (!at) return null; const dot = at.ux * sin(m.h) - at.uz * cos(m.h), e = dot >= 0 ? at.e : at.e.back, on = [e], rear = []; reachOut(e, fore, on); reachOut(e.back, back, rear);
    const legs = [...rear.map(o => o.back).reverse(), ...on].map(q => ({ e: { ...q, one: true } })), p = pathOf(legs); if (!p || p.n < 8) return null;
    const L = { X: p.X, Z: p.Z, n: p.n, len: (p.n - 2) * STEP, w: min(16, at.e.w), name: at.e.name, dot, one: at.e.one, home: true };
    L.at = (s, side = 0) => { const q = clamp(s / STEP, 0, L.n - 1.001), i = q | 0, t = q - i, dx = L.X[i + 1] - L.X[i], dz = L.Z[i + 1] - L.Z[i], h = atan2(dx, -dz); return { x: L.X[i] + dx * t + cos(h) * side, z: L.Z[i] + dz * t + sin(h) * side, h }; };
    L.near = (x, z) => { let b = 0, d = 1e9; for (let i = 0; i < L.n - 1; i++) { const q = hypot(L.X[i] - x, L.Z[i] - z); if (q < d) { d = q; b = i; } } const h = L.at(b * STEP).h; return max(0, b * STEP + (x - L.X[b]) * sin(h) - (z - L.Z[b]) * cos(h)); };
    L.me = L.near(m.x, m.z); { const p = L.at(L.me); L.mine = (m.x - p.x) * cos(p.h) + (m.z - p.z) * sin(p.h); }
    L.see = (want, { lo = want * .55, hi = want * 1.7, side = 0, r = 1 } = {}) => { let best = null, off = 1e9; for (let s = max(3, L.me - hi); s < min(L.len - 3, L.me + hi); s += STEP) { const p = L.at(s, side), d = hypot(p.x - m.x, p.z - m.z); if (d < lo || d > hi) continue; const a = abs(wrap(atan2(p.x - m.x, -(p.z - m.z)) - m.h)); if (a > (car ? .5 : .62)) continue; const k = abs(d - want) + a * want * .5; if (k < off && clearSight(m.x, m.z, p.x, p.z) && (!r || free(p.x, p.z, r))) { off = k; best = s; } } return best; };
    L.hide = (dir, lo, hi, side = 0) => { for (let d = lo; d <= hi; d += STEP) { const s = L.me + dir * d; if (s < 4 || s > L.len - 4) return d - lo > 9 ? L.me + dir * (d - STEP) : null; const p = L.at(s, side); if (!visible(p.x, p.z)) return s; } return L.me + dir * hi; };
    L.set = (t, s, side = t.side || 0, dir = t.dir || 1) => { const p = L.at(s, side); t.s = s; t.side = side; t.dir = dir; t.x = p.x; t.z = p.z; t.h = dir > 0 ? p.h : wrap(p.h + PI); if (!t.loose) t.y = G.ground(p.x, p.z); return t; };
    L.roll = (t, dt) => { L.set(t, t.s + t.v * t.dir * dt); t.vx = sin(t.h) * t.v; t.vz = -cos(t.h) * t.v; return t; };
    return L;
  }
  function spotAhead(want, r = 1, wide = .5) {
    const m = inMe(); for (const k of [1, .8, 1.25, .6, 1.5]) for (const a of [0, .18, -.18, .36, -.36, wide, -wide]) { const x = m.x + sin(m.h + a) * want * k, z = m.z - cos(m.h + a) * want * k; if (free(x, z, r) && clearSight(m.x, m.z, x, z)) return { x, z, h: wrap(m.h + a) }; }
    return null;
  }

  function own(o) { now?.own.push(o); return o; }
  function thing(name, x, z, o = {}) {
    const mesh = typeof name === 'string' ? props.mesh(name) : name, t = { mesh, name, x, z, y: G.ground(x, z), h: 0, rx: 0, rz: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, r: .4, mid: .3, up: 0, loose: false, solid: false, size: 1, age: 0, hitAt: -9, ...o };
    scene.add(mesh); things.push(t);
    t.free = () => { if (t.gone) return; t.gone = true; const i = things.indexOf(t); if (i >= 0) things.splice(i, 1); block(t, false); for (const s of t.with || []) s.userData.kind ? props.give(s) : s.removeFromParent(); typeof name === 'string' ? props.give(mesh) : (mesh.removeFromParent(), t.onFree?.()); };
    t.toss = (vx, vy, vz, spin = 5) => { t.loose = true; t.vx = vx; t.vy = vy; t.vz = vz; t.wx = (random() - .5) * spin; t.wy = (random() - .5) * spin; t.wz = (random() - .5) * spin; return t; };
    if (t.solid) block(t, true); seat(t); return own(t);
  }
  function seat(t) { const m = t.mesh; E.set(t.rx, -t.h, t.rz); Q.setFromEuler(E); if (t.mid) { V.set(0, t.mid * t.size, 0).applyQuaternion(Q); m.position.set(t.x - V.x, t.y + t.up + t.mid * t.size - V.y, t.z - V.z); } else m.position.set(t.x, t.y + t.up, t.z); m.quaternion.copy(Q); if (m.scale.x !== t.size && !t.stretch) m.scale.setScalar(t.size); }
  function block(t, on) {
    if (on) { Object.assign(t, { id: -1, v: 0, mode: 2, passTill: -1, still: 99, front: null, hl: t.hl || t.r, hw: t.hw || t.r, knock() {} }); guests.add(t); if (sim && !sim.guests.includes(t)) sim.guests.push(t); }
    else { guests.delete(t); const i = sim?.guests.indexOf(t) ?? -1; if (i >= 0) sim.guests.splice(i, 1); }
  }
  function guest(o) { const t = { x: 0, z: 0, y: 0, h: 0, vx: 0, vz: 0, hl: 1, hw: 1, ...o }; block(t, true); t.free = () => block(t, false); t.quiet = true; return own(t); }

  function physics(t, dt) {
    const w = world(), g = G.ground(t.x, t.z), sp = hypot(t.vx, t.vz); t.vy -= 14 * dt; t.y += t.vy * dt; const down = t.y <= g + .02;
    if (down) { if (t.vy < -2.4) { if (t.vy < -4 && t.clang) S()?.play?.(t.clang, { at: G.there(t.x, t.z), vol: .35, rate: .8 + random() * .5 }); t.vy *= -.32; t.wx *= .7; t.wz *= .7; } else t.vy = 0; t.y = g; const k = exp(-dt * (t.drag || 2.6)); t.vx *= k; t.vz *= k; t.wy *= k; const c = exp(-dt * 7); t.wx *= c; t.wz *= c; if (abs(t.vy) < 1) { t.rx -= wrap(t.rx - (t.lay || 0)) * (1 - exp(-dt * 6)); t.rz -= wrap(t.rz) * (1 - exp(-dt * 6)); } }
    t.x += t.vx * dt; t.z += t.vz * dt; t.h += t.wy * dt; t.rx += t.wx * dt; t.rz += t.wz * dt;
    if (sp > .6) { const c = w.collide(t.x, t.z, t.r * .8); if (c.hit && hypot(c.x - t.x, c.z - t.z) < 3) { t.x = c.x; t.z = c.z; const n = t.vx * c.nx + t.vz * c.nz; if (n < 0) { t.vx -= 1.4 * n * c.nx; t.vz -= 1.4 * n * c.nz; } } }
    if (down && sp < .15) { t.vx = t.vz = 0; }
  }
  function meet(t) {
    const car = G.me.car && G.session?.car; if (G.me.inside) return;
    if (car) {
      const o = G.session.outline, s = sin(car.heading), k = -cos(car.heading); mineBox.x = car.x + s * (o.mid || 0); mineBox.z = car.z + k * (o.mid || 0); mineBox.h = car.heading; mineBox.hl = o.hl; mineBox.hw = o.hw; if (abs(t.y - G.me.y) > 2.2) return;
      if (t.solid) { if (overlap(mineBox, t, .02)) { const nx = touch.nx, nz = touch.nz, vx = s * car.vx + k * car.vy - t.vx, vz = k * car.vx - s * car.vy - t.vz, n = vx * nx + vz * nz; car.x += nx * touch.depth; car.z += nz * touch.depth; if (n < 0) { const j = -1.25 * n; car.vx += (nx * s + nz * k) * j; car.vy += (nx * k - nz * s) * j; if (-n > 2 && G.time - t.hitAt > .5) { t.hitAt = G.time; M()?.debug?.ride?.hook?.impact?.(-n); t.onTouch?.('car', -n, t); } } } return; }
      const dx = t.x - mineBox.x, dz = t.z - mineBox.z, f = dx * s + dz * k, l = -dx * k + dz * s; if (abs(f) > o.hl + t.r || abs(l) > o.hw + t.r) return;
      const v = hypot(car.vx, car.vy); if (t.loose && v > 2 && G.time - t.hitAt > .4) { t.hitAt = G.time; const q = sign(car.vx || 1); t.toss(s * q * v * 1.15 + -k * sign(l) * 2, 2.5 + v * .22, k * q * v * 1.15 + s * sign(l) * 2, 9); S()?.play?.(t.clang || 'punch', { vol: min(.8, .25 + v / 30) }); M()?.shake?.(.12); }
      t.onTouch?.('car', v, t); return;
    }
    const dx = t.x - G.me.x, dz = t.z - G.me.z, d = hypot(dx, dz); if (d > (t.solid ? max(t.hl, t.hw) : t.r) + (t.near || .75)) return;
    if (t.solid && !sim) { const s = sin(t.h), k = -cos(t.h), f = -dx * s - dz * k, l = dx * k - dz * s, a = t.hl + .35 - abs(f), b = t.hw + .35 - abs(l); if (a > 0 && b > 0) { if (a < b) { G.state.x += s * a * sign(f); G.state.z += k * a * sign(f); } else { G.state.x += -k * b * sign(l); G.state.z += s * b * sign(l); } } }
    t.onTouch?.('foot', G.me.speed, t);
  }

  const person = (who, x, z, h = 0, o = {}) => { const a = C()?.spawn?.(who, { spot: G.there(x, z), yaw: h, ...o }); if (a) { a.chaos = true; own(a); } return a; };
  const beast = (who, x, z, h = 0, o = {}) => { const b = C()?.beast?.(who, { spot: G.there(x, z), yaw: h, ...o }); if (b) own(b); return b; };
  const car = (kind, x, z, h, o = {}) => { const c = M()?.spawn?.(kind, { spot: G.there(x, z), yaw: h, ...o }); if (c) own(c); return c; };
  const rigs = new Map();
  function fetch(kind) {
    const was = rigs.get(kind); if (was) return was.group && !was.group.parent ? was : null; const rig = { group: null, spec: null }; rigs.set(kind, rig);
    (async () => {
      const spec = (await import('../vehicles/index.js')).findVehicle(kind), group = await spec.build(T); for (const l of group.userData.lights || []) l.visible = false; G.light.wire?.(group);
      const mats = [...(G.host.post?.compile?.(group) || [])], P = G.renderer?.properties, linked = () => mats.every(m => P.get(m).currentProgram?.isReady?.() !== false); for (let i = 0; i < 80 && !linked(); i++) await new Promise(ok => setTimeout(ok, 50));
      rig.spec = { ...spec, build: async () => group }; rig.group = group;
    })().catch(e => { rigs.delete(kind); console.error('chaos ' + kind, e); }); return null;
  }
  let lit = '';
  function warm() {
    const k = !!G.me.car + ' ' + G.host.tod?.mode; if (k === lit) return props.warm(); lit = k; props.heat(); const q = fetch('quack'); if (q) G.host.post?.compile?.(q.group); return true;
  }
  function steer(a, x, z, h, vx = 0, vz = 0, k = 2.2, cap = 7) { let wx = vx + (x - a.x) * k, wz = vz + (z - a.z) * k; const v = hypot(wx, wz); if (v > cap) { wx *= cap / v; wz *= cap / v; } (a.steer_ ||= [0, 0, null])[0] = wx; a.steer_[1] = wz; a.steer_[2] = v < .35 ? h : null; }

  function voiced(q, text, who, clip) {
    const V = G.mods.talk?.voice, far = hypot(q.o.x - G.me.x, q.o.z - G.me.z); if (V?.allowed?.() === false || far > 45) return 0;
    if (clip && !S()?.tapes?.find?.(who, text) && (q.h = V.play(clip, { loud: 1.25 }))) { hear(q); return clip[3] / 100; } return S()?.speak?.(text, { who }) || 0;
  }
  function hear(q) { const e = G.camera.matrixWorld.elements, dx = q.o.x - G.me.x, dz = q.o.z - G.me.z, d = hypot(dx, dz); q.h?.place(min(1, 8 / (8 + max(0, d - 3))) * max(0, 1 - d / 60), clamp(((q.o.x - e[12]) * e[0] + (q.o.z - e[14]) * e[2]) / max(1, d), -.85, .85)); }
  function say(o, text, { who = '', kind = 'loud', s = 0, up = 0, clip = null, must = false } = {}) {
    if (!o || o.gone || o.freed) return null; for (const q of [...says]) if (q.o === o || says.length > 1) quiet(q); G.mods.talk?.hush?.(); bubbles ||= createBubbles(G, G.keep('talk', { on: true, voices: true, bubbles: true }));
    const q = { o, up, pin: !!G.mods.chaos?.kit?.scene, t: s || 1.3 + text.split(' ').length * .3, b: must || U()?.chatty ? bubbles.show(text, kind) : null }; says.push(q); q.t = max(q.t, voiced(q, text, who, clip) + .2, q.b?.secs || 0); if (o.play && !o.body && !o.act && o.base === 'idle' && !o.steer_) { o.play('talk'); q.idle = true; } follow(q); return q;
  }
  const quiet = q => { const i = says.indexOf(q); if (i >= 0) says.splice(i, 1); q.out = true; if (q.t > 0) q.h?.stop(.12); bubbles?.hide(q.b); if (q.idle && !q.o.freed) q.o.play('idle'); };
  function follow(q) { const o = q.o, y = (o.lift?.y ?? o.y ?? G.ground(o.x, o.z)) + (q.up || (o.height || (o.H ? o.H + .1 : 1.8)) * (o.body ? .4 : 1) + .2); bubbles?.move(q.b, o.x, y, o.z, q.pin); if (q.h) hear(q); }
  const toast = (text, icon = 'star', tone = 'info', ms = 3000, soft = true) => U()?.toast?.(text, { icon, tone, ms, soft }), warn = (text, icon, ms) => toast(text, icon, 'bad', ms, false);
  const win = (n, why, points = 0) => { if (n) G.pay(n, why); if (points) G.mods.hustle?.meter?.add?.('chaos', points, why); if (now) now.won = (now.won || 0) + n; };
  const prompt = o => { if (o) { prompted = true; U()?.prompt?.('chaos', { key: 'E', icon: 'action', near: .15, ...o }); } else if (prompted) { prompted = false; U()?.prompt?.('chaos', null); } };
  const offer = (o, r, label, icon, run) => { const on = o && !G.me.car && !G.me.inside && hypot(o.x - G.me.x, o.z - G.me.z) < r; prompt(on ? { label, icon, run } : null); return on; };
  const sound = (n, at, o = {}) => S()?.play?.(n, { ...(at ? { at: G.there(at.x, at.z) } : {}), ...o });
  const loop = (n, at, vol = .6) => { const l = S()?.loop?.(n, { at: at && G.there(at.x, at.z), vol }); const o = { x: at?.x || 0, z: at?.z || 0, move(x, z) { o.x = x; o.z = z; l?.move(G.there(x, z)); }, vol: v => l?.vol(v), free() { l?.stop(); }, quiet: true, sound: true }; return own(o); };
  const confetti = (x, y, z, n = 26, inks = [0xff2f86, 0xffd23c, 0x4bb7f0, 0x7be07f, 0xffffff], o = {}) => C()?.fight?.burst?.(x, y, z, n, inks, { speed: 4.5, size: .07, up: 2.2, life: 1.5, ...o });
  const cash = (x, z, n) => C()?.fight?.drop?.(G.there(x, z), n);
  const folk = (x, z, r, fn) => { const p = G.life?.people; if (!p) return; for (const a of p.list) if (!a.body && a.on !== false && abs(a.x - x) < r && abs(a.z - z) < r && hypot(a.x - x, a.z - z) < r) fn(a, p); };
  const topple = (a, dx, dz, push = 4) => { const p = G.life?.people; if (p?.shot?.(a, dx, dz, push) && p.stats) p.stats.hits--; };
  const traffic = fn => { if (sim) for (const c of sim.list) fn(c); };
  const listen = (name, fn) => { const off = G.on(name, fn); own({ free: off, quiet: true, sound: true }); };

  function begin(e) { now = e; e.own = []; e.t = 0; }
  function end(hard = false) {
    if (!now) return; prompt(null); const e = now; now = null;
    for (const o of e.own) { if (o.gone || o.freed) continue; if (hard || o.quiet) o.free(); else { if (o.steer_ && !o.angry) o.steer_ = null; if (o.kind === 'person' && !o.down) { o.mind?.end?.(); } lingering.push({ o, t: 0, last: o.last || 11 }); } }
    e.own = []; if (hard) { sweep(true); for (const q of [...says]) quiet(q); }
  }
  function sweep(all) { for (let i = lingering.length - 1; i >= 0; i--) { const l = lingering[i], o = l.o; if (o.gone || o.freed || o.driven) { lingering.splice(i, 1); continue; } const d = hypot(o.x - G.me.x, o.z - G.me.z); if (all || d > 130 || l.t > 1 && !visible(o.x, o.z) && d > 9 || l.t > l.last + 1) { o.free(); lingering.splice(i, 1); } } }

  function update(dt) {
    const t = G.life?.traffic?.sim || null; if (t !== sim) { sim = t; if (sim) for (const g of guests) sim.guests.push(g); }
    for (const t of [...things]) { t.age += dt; if (t.grow && t.size < 1) t.size = min(1, t.size + dt * t.grow); if (t.loose) physics(t, dt); if (!t.dead && abs(t.x - G.me.x) + abs(t.z - G.me.z) < 26) meet(t); if (!t.gone) seat(t); }
    for (const l of lingering) { l.t += dt; if (l.t > l.last) { const o = l.o; if (o.mesh && o.name) o.size = max(.01, o.size - dt * 3); } }
    if ((visT -= dt) < 0) { visT = .25; sweep(false); }
    for (const q of [...says]) { q.t -= dt; if (q.t < 0 || q.o.gone || q.o.freed || hypot(q.o.x - G.me.x, q.o.z - G.me.z) > 75) quiet(q); else follow(q); }
  }
  G.on('home', ({ move, turn }) => {
    for (const t of [...things, ...guests]) { if (t.moved === G.time) continue; t.moved = G.time; [t.x, t.z] = move(t.x, t.z); t.h += turn; const c = cos(turn), s = sin(turn), x = t.vx; t.vx = x * c - t.vz * s; t.vz = x * s + t.vz * c; }
    const L = now?.L; if (L) for (let i = 0; i < L.n; i++) [L.X[i], L.Z[i]] = move(L.X[i], L.Z[i]); now?.move?.(move, turn);
  });
  return { G, T, props, warm, things, fx, lane, spotAhead, free, visible, inView, clearSight, inMe, thing, guest, person, beast, car, fetch, steer, say, toast, warn, win, prompt, offer, sound, loop, confetti, cash, folk, topple, traffic, listen, own, begin, end, sweep, update, get lingering() { return lingering.length; }, get now() { return now; }, get says() { return says.length; }, get speaker() { return says.at(-1)?.o || null; }, get guests() { return guests.size; }, shake: k => M()?.shake?.(G.me.car ? k : k), get sim() { return sim; } };
}
