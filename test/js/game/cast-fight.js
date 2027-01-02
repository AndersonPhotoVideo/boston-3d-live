import { feet } from '../life/people-motion.js';

const { sin, cos, abs, hypot, min, max, atan2, random, PI, exp } = Math;
const near = a => { a = (a + PI) % (PI * 2); return (a < 0 ? a + PI * 2 : a) - PI; };

export function createFight(G, people, beasts, env) {
  const { T, scene, state } = G, minds = new Set(), group = new T.Group(); group.name = 'Cast effects'; group.userData.indoors = true; scene.add(group);
  const sound = (name, spot, o) => G.mods.sound?.play?.(name, { at: spot, ...o });

  const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, r = i % 2 ? .42 : 1; star[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); }
  const stars = new T.InstancedMesh(new T.ExtrudeGeometry(star, { depth: .3, bevelEnabled: false }).translate(0, 0, -.15), new T.MeshBasicMaterial({ color: '#ffd23e' }), 48), M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), E = new T.Euler(), C = new T.Color();
  stars.frustumCulled = false; stars.count = 0; group.add(stars);
  const bits = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), 90), puffs = []; bits.frustumCulled = false; bits.count = 0; bits.setColorAt(0, C); group.add(bits);
  const cloud = new T.InstancedMesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); for (let i = 0; i < 9; i++) { const q = i * 2.4, r = i ? 9 : 0, x = 32 + cos(q) * r, y = 32 + sin(q) * r, w = i ? 15 + i % 3 * 3 : 28, f = g.createRadialGradient(x, y, 0, x, y, w); f.addColorStop(0, 'rgba(255,255,255,.20)'); f.addColorStop(.5, 'rgba(255,255,255,.09)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); } return new T.CanvasTexture(c); })(), transparent: true, opacity: .20, depthWrite: false }), 36), haze = []; cloud.frustumCulled = false; cloud.count = 0; group.add(cloud);
  const bang = new T.Mesh(new T.ShapeGeometry(star), new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); bang.visible = false; bang.frustumCulled = false; group.add(bang); let bangT = 0; const smack = new T.Mesh(bang.geometry, new T.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .92, depthWrite: false, side: T.DoubleSide })); smack.visible = false; smack.frustumCulled = false; smack.renderOrder = 3; group.add(smack); let smackT = 0, smackS = 1, smackR = 0;
  const line = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false }), 10), shots = []; line.frustumCulled = false; line.count = 0; group.add(line);
  function burst(x, y, z, n, ink, { speed = 2.4, size = .03, up = 1, life = .45 } = {}) { for (let i = 0; i < n; i++) { if (puffs.length > 88) puffs.shift(); const a = random() * 6.28, v = speed * (.4 + random() * .6); puffs.push({ x, y, z, vx: cos(a) * v, vy: up * (.4 + random()) * v * .7, vz: sin(a) * v, t: life * (.6 + random() * .6), s: size * (.6 + random() * .8), c: typeof ink === 'number' ? ink : ink[i % ink.length] }); } }
  const pow = (x, y, z, big = 1) => { burst(x, y, z, 5 + 4 * big, [0xffffff, 0xffe27a, 0xffb13d], { speed: 2.8 * big, size: .012 * big, life: .26, up: .8 }); smack.position.set(x, y, z); smack.rotation.set(0, 0, 0); smackT = .13; smackS = .11 * big; smackR = random() * 6; };
  function vape(a) { const d = a.def ? .16 : 0; for (let i = 0; i < 5; i++) { if (haze.length > 34) haze.shift(); const f = a.h - a.look; haze.push({ x: a.x + sin(f) * (.16 + i * .05), y: a.y + a.height * .915, z: a.z - cos(f) * (.16 + i * .05), vx: sin(f) * (.85 - i * .12) + cos(f) * .35 + (random() - .5) * .25, vy: .10 + random() * .14, vz: -cos(f) * (.85 - i * .12) + sin(f) * .35 + (random() - .5) * .25, t: 0, life: 1.5 + random() * .6, s: .03 + random() * .02, big: .09 + random() * .06 }); } }

  const cash = [], bill = new T.InstancedMesh(new T.BoxGeometry(.17, .035, .085), new T.MeshLambertMaterial({ color: '#7fb56f', emissive: '#1f3a18' }), 24); bill.frustumCulled = false; bill.count = 0; group.add(bill);
  function drop(spot, amount) { const h = G.here(spot); for (let i = 0, n = min(5, 1 + Math.ceil(amount / 40)); i < n; i++) { const a = random() * 6.28; if (cash.length > 23) cash.shift(); cash.push({ x: h.x, z: h.z, y: G.ground(h.x, h.z) + .8, vx: cos(a) * 1.3, vz: sin(a) * 1.3, vy: 2.4 + random(), n: Math.floor(amount / n) + (i ? 0 : amount % n), t: 0, r: random() * 6 }); } G.emit('drop', { spot, amount }); }

  const eyeOf = () => ({ x: G.me.x, y: G.me.y + (G.me.car ? .95 : 1.35), z: G.me.z });
  function sight(ax, az, bx, bz) { const w = G.city.world, d = hypot(bx - ax, bz - az), n = Math.ceil(d / .5); for (let i = 1; i < n; i++) if (w.buildingAt(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; }
  function hurt(by, amount, dx, dz) { G.emit('hurt', { by, amount, dx, dz }); if (!G.me.car) G.host.walker?.hero?.struck?.(dx, dz, amount); if (!G.me.car) { const f = near(atan2(-dx, dz) - state.yaw); api.shake = min(1, api.shake + amount * .04); api.shakeSide = sin(f); } }
  function gunshot(a, hit) {
    const g = muzzle(a), e = eyeOf(), miss = hit ? 0 : .55 + random() * .7, s = random() < .5 ? -1 : 1, d = hypot(e.x - g.x, e.z - g.z) || 1, rx = -(e.z - g.z) / d * s * miss, rz = (e.x - g.x) / d * s * miss, far = hit ? 1 : 1.35, to = { x: g.x + (e.x + rx - g.x) * far, y: g.y + (e.y + (hit ? 0 : random() * .5 - .1) - g.y) * far, z: g.z + (e.z + rz - g.z) * far };
    if(state.pinCombat&&!hit){
      const x=to.x-g.x,y=to.y-g.y,z=to.z-g.z,l=hypot(x,y,z)||1
      const r=state.pinCombat.reach(g.x,g.y,g.z,x/l,y/l,z/l,l)
      if(r<l){
        to.x=g.x+x*r/l;to.y=g.y+y*r/l;to.z=g.z+z*r/l
        pow(to.x,to.y,to.z,.6)
        if(hypot(to.x-G.me.x,to.z-G.me.z)<2)sound('tick',G.there(to.x,to.z),{vol:.45})
      }
    }
    shots.push({ a: g, b: to, t: .07 }); if (shots.length > 10) shots.shift(); bang.position.set(g.x, g.y, g.z); bang.scale.setScalar(.13 + random() * .07); bangT = .05; sound('shot', a.spot, { vol: .8 }); G.life?.people?.bang?.(a.x, a.z); if (!hit) burst(to.x, max(G.ground(to.x, to.z) + .05, to.y), to.z, 4, 0xb9ac99, { speed: 1.5 }); G.emit('shot', { by: a, hit, to });
  }
  const muzzle = a => ({ x: a.x + sin(a.h) * .72 * a.size + cos(a.h) * .03, y: a.y + a.height * .805, z: a.z - cos(a.h) * .72 * a.size + sin(a.h) * .03 });

  let tokens = 0;
  class Mind {
    constructor(a, o) { Object.assign(this, { a, gun: !!o.gun, power: o.power ?? (a.def.key === 'boss' ? 14 : 8), brave: o.brave ?? 1, leash: o.leash ?? 60, home: a.spot, state: 'close', t: 0, wait: .3 + random() * .8, side: random() < .5 ? -1 : 1, flip: 1.5 + random() * 2, burst: 0, cash: o.cash ?? (o.drop === false ? 0 : 20 + Math.round(random() * 8) * 5), token: false, miss: 1, onLose: o.onLose, reload: 0, calm: 0 }); a.mind = this; a.hostile = true; a.tough = false; a.stopWay(false); a.gaze = 'you'; a.faceTo = null; a.steer_ = [0, 0, null]; if (this.gun) a.hold('gun'); a.play('guard'); minds.add(this); }
    release() { if (this.token) { this.token = false; tokens--; } }
    end(why = 'end') { this.release(); minds.delete(this); const a = this.a; if (a.mind === this) a.mind = null; a.steer_ = null; a.hostile = false; if (!a.down) a.play('idle'); if (this.gun && a.prop === 'gun') a.hold(a.def.hold || ''); }
    hit(by) { this.calm = 0; this.state = 'reel'; this.t = 0; this.release(); }
    up() { this.state = 'close'; this.t = 0; this.a.play('guard'); }
    hold(secs) { this.state = 'reel'; this.t = .35 - secs; this.dodged = false; this.calm = 0; this.release(); }
    step(dt) {
      const a = this.a, m = G.me, s = a.steer_; this.t += dt; s[0] = s[1] = 0; if (a.down || a.freed) { this.release(); return; } if (a.body) return;
      const dx = m.x - a.x, dz = m.z - a.z, d = hypot(dx, dz) || 1e-3, ux = dx / d, uz = dz / d, facing = atan2(dx, -dz), car = m.car, reach = (car ? 1.9 : 1.02) + a.size * .1; s[2] = facing;
      if (m.inside !== a.indoors || d > this.leash) { this.calm += dt; if (a.base !== 'idle') a.play('idle'); if (this.calm > 6) { this.onLose?.(a); this.calm = 0; } return; } this.calm = 0;
      this.flip -= dt; if (this.flip < 0) { this.flip = 1.2 + random() * 2.4; if (random() < .6) this.side *= -1; }
      const go = (x, z, v) => { s[0] += x * v; s[1] += z * v; }, round = v => go(-uz * this.side, ux * this.side, v);
      for (const o of minds) if (o !== this && !o.a.body) { const ex = a.x - o.a.x, ez = a.z - o.a.z, e = hypot(ex, ez); if (e < 1.5 && e > .01) go(ex / e, ez / e, (1.5 - e) * 1.6); }
      if (this.state === 'reel') { if (!a.act && this.t > .35) { this.state = 'close'; this.t = 0; this.wait = .25 + random() * .5; if (a.base !== 'guard') a.play('guard'); } return; }
      if (this.gun && d > 2.4) return this.shootout(dt, d, ux, uz, go, round, s);
      if (this.state === 'strike') { if (a.act) { if (this.t < .24) go(ux, uz, 1.8); if (!this.landed && this.t > this.at) { this.landed = true; if (this.dodged || api.safe) { sound('whoosh', a.spot, { vol: .6 }); if (this.dodged) { this.hold(1.1); return; } } else if (d < reach + .42 && abs(near(facing - a.h)) < .8) { hurt(a, this.power * (car ? .5 : 1), ux, uz); sound('punch', a.spot); pow(m.x - ux * .25, m.y + 1.4, m.z - uz * .25, .7); } else sound('whoosh', a.spot, { vol: .5 }); } } else { this.state = 'close'; this.wait = .7 + random() * 1.1; this.release(); this.back = .5; } return; }
      if (this.state === 'wind') { go(ux, uz, d > reach ? 1.5 : 0); if (this.t > .46) { this.state = 'strike'; this.t = 0; this.landed = false; this.at = this.blow[1]; a.play(this.blow[0]); a.base = 'guard'; } return; }
      this.wait -= dt; if (this.back > 0) { this.back -= dt; go(-ux, -uz, 1.6); round(.6); return; }
      const ring = this.token ? reach : 2.7 + (a.seed % 1) * 1.2;
      if (a.base !== 'guard' && d < 7) a.play('guard'); else if (d > 9 && a.base === 'guard') a.play('idle');
      if (d > ring + .25) { const v = d > 7 ? 4.3 : d > 3.6 ? 3 : 1.7; let x = ux, z = uz; if (d > 6 && a.v < v * .35 && this.t > 1) { this.dodge = .8; this.t = 0; } if (this.dodge > 0) { this.dodge -= dt; const c = cos(1.2 * this.side), n = sin(1.2 * this.side); x = ux * c - uz * n; z = ux * n + uz * c; } go(x, z, v); if (d > 5) s[2] = null; } else if (d < ring - .35) go(-ux, -uz, 1.4);
      if (d < 5) round(this.token ? .35 : .85);
      if (this.wait <= 0 && !this.token && d < 6 && tokens < 2) { this.token = true; tokens++; }
      if (this.token && this.wait <= 0 && d < reach + .35) { this.state = 'wind'; this.t = 0; a.play('windup'); this.blow = a.prop === 'bat' || a.prop === 'mop' ? ['swing', .42] : random() < .5 ? ['punch', .23] : random() < .5 ? ['jab', .16] : ['hook', .38]; this.dodged = !car && !!api.onWind?.(this, this.blow[0], .46 + this.blow[1]); }
      if (this.token && this.wait < -5) { this.release(); this.wait = 1; }
    }
    shootout(dt, d, ux, uz, go, round, s) {
      const a = this.a, m = G.me; this.wait -= dt; this.look = (this.look || 0) - dt; if (this.look < 0) { this.look = .4; this.see = state.pinCombat?.clear(a,m) ?? (a.indoors || sight(a.x, a.z, m.x, m.z)); }
      if (this.state === 'aim') { if (!this.see) { this.state = 'close'; return; } if (this.t > this.aimFor) { const run = min(1, abs(m.speed) / 6), fair = this.miss-- > 0 ? 0 : max(.10, .62 - d * .018 - run * .30) * this.brave, hit = random() < fair && !state.pinCombat?.protectedFrom(a) && (state.pinCombat?.clear(a,m) ?? true); a.play('shoot'); a.base = 'aim'; gunshot(a, hit); if (hit && !state.pinShell?.stop()) hurt(a, m.car ? 4 : this.power * .8, ux, uz); this.burst--; this.t = 0; this.aimFor = .28 + random() * .14; if (this.burst <= 0) { this.state = 'hide'; this.t = 0; this.hideFor = 1 + random() * 1.4; a.play(random() < .5 ? 'guard' : 'idle'); this.cover = this.findCover(d); } } return; }
      if (this.state === 'hide') { if (this.cover) { const c = G.here(this.cover), x = c.x - a.x, z = c.z - a.z, l = hypot(x, z); if (l > .35) { go(x / l, z / l, min(3.8, l * 3 + .8)); if (l > 1.5) s[2] = null; } } else round(1.7); if (this.t > this.hideFor) { this.state = 'close'; this.t = 0; } return; }
      if (d > 17 || !this.see) { go(ux, uz, d > 24 ? 4.2 : 2.9); if (d > 20) s[2] = null; if (!this.see) round(1.2); if (a.base !== 'idle') a.play('idle'); return; }
      if (d < 6) go(-ux, -uz, 1.9); else round(.8); if (this.wait <= 0) { this.state = 'aim'; this.t = 0; this.burst = 1 + (random() * 3 | 0); this.aimFor = .75; this.wait = 1.2 + random(); a.play('aim'); sound('tick', a.spot, { vol: .3 }); }
    }
    findCover() { const a = this.a, m = G.me, w = G.city.world; let best = null, bd = 9; if (state.pinCombat) { const p=state.pinCombat.find(a,atan2(m.x-a.x,a.z-m.z),5); return p && G.there(p.x,p.z); } if (a.indoors) return null; for (let i = 0; i < 12; i++) { const q = i / 12 * 6.28, r = 2 + (i % 3) * 1.6, x = a.x + cos(q) * r, z = a.z + sin(q) * r; if (w.buildingAt(x, z) || w.collide(x, z, .3).hit || sight(x, z, m.x, m.z) && !behindCar(x, z, m)) continue; if (r < bd && people.clearTo(a, x, z)) { bd = r; best = G.there(x, z); } } return best; }
  }
  const behindCar = (x, z, m) => { const d = hypot(m.x - x, m.z - z) || 1; return !!G.life?.traffic?.hit?.(x + (m.x - x) / d * 1.5, z + (m.z - z) / d * 1.5, .1); };

  G.on('down', ({ actor }) => { const m = actor.mind; if (!m) return; m.release(); const spot = actor.spot; if (m.cash) drop(spot, m.cash); minds.delete(m); actor.hostile = false; actor.mind = null; actor.steer_ = null; if (actor.permanent) return; const go = () => { if (actor.freed) return; actor.def.beaten ? 0 : actor.revive(1); actor.tough = false; actor.beaten = true; actor.hold(''); G.after(3.2, () => { if (actor.freed || actor.mind) return; const a = atan2(actor.x - G.me.x, -(actor.z - G.me.z)); actor.gaze = null; actor.to(G.there(actor.x + sin(a) * 60, actor.z - cos(a) * 60), { speed: 3.6 }); }); }; G.after(9 + random() * 4, go); });
  G.every(2, () => { for (const a of [...people.all]) if (a.beaten && !a.mind && (hypot(a.x - G.me.x, a.z - G.me.z) > 45 || !people.seen(a) && hypot(a.x - G.me.x, a.z - G.me.z) > 14)) a.free(); });

  const cup = new T.Group(), cups = []; { const K = (g, c, y) => { const m = new T.Mesh(g.translate(0, y, 0), new T.MeshLambertMaterial({ color: c })); cup.add(m); }; K(new T.CylinderGeometry(.041, .031, .108, 14), '#f3ede0', 0); K(new T.CylinderGeometry(.0415, .0365, .05, 14), '#e2632a', .004); K(new T.CylinderGeometry(.041, .043, .012, 14), '#26221f', .058); }
  function toss(from, dir, speed = 15) { const o = cup.clone(); group.add(o); cups.push({ o, x: from.x, y: from.y, z: from.z, vx: dir.x * speed, vy: dir.y * speed + 1.7, vz: dir.z * speed, t: 0, spin: 9 + random() * 6 }); sound('whoosh', G.there(from.x, from.z)); }
  const victims = (x, z, r) => people.hit(x, z, r) || beasts?.hit(x, z, r) || G.life?.people?.pedHit?.(x, z, r) || null;
  function wallop(o, n, dx, dz, opts = {}) { if (o.hurtBy) return o.hurtBy(n, dx, dz, opts); const p = G.life?.people; G.emit('struck', { ped: o, amount: n, by: 'you' }); return p?.shot?.(o, dx, dz, opts.push || 3.2); }
  function splash(c, o, floor) { const B = [0x5b3418, 0x7a4a24, 0x3e220f]; burst(c.x, c.y, c.z, 14, B, { speed: 2.8, size: .026, life: .5 }); group.remove(c.o); sound('splash', G.there(c.x, c.z)); if (!o) return; const l = hypot(c.vx, c.vz) || 1; if (o.hurtBy && o.kind === 'person') { o.hurtBy(12, c.vx / l, c.vz / l, { by: 'you' }); if (!o.down && !o.body) o.play('hot'); } else wallop(o, 10, c.vx / l, c.vz / l, { push: 2.6 }); }

  const api = {
    group, minds, burst, pow, vape, drop, toss, wallop, victims, sight, shake: 0, shakeSide: 0, safe: false, onWind: null, hurt, sound,
    brawl(a, o = {}) { a.mind?.end?.(); return a.beast ? a.fight(o) : new Mind(a, o); },
    calm() { for (const m of [...minds]) m.end(); },
    get enemies() { return [...minds].filter(m => !m.a.down).map(m => m.a); },
    update(dt) {
      for (const m of [...minds]) { if (m.a.freed) { m.release(); minds.delete(m); continue; } m.step(dt); }
      let n = 0; const lying = people.all; for (const a of lying) if ((a.down && a.body && a.body.phase >= 1 || a.act === 'dizzy') && a.d2 < 1600 && n < 45) { const o = a.body?.out, hx = a.body ? a.x - sin(a.body.h || 0) * 0 : a.x, y = a.body ? a.y + .42 : a.y + a.height + .12; let px = a.x, pz = a.z; if (a.row >= 0 && people.D) { const q = 16 + 4 * 8 + a.row * 168, D = people.D.data, J = a.F.joints; const x = J[12], jy = J[13] + .1, z = J[14], qx = D[q], qy = D[q + 1], qz = D[q + 2], qw = D[q + 3], tx = 2 * (qy * z - qz * jy), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * jy - qy * x); px = a.x + (x + qw * tx + qy * tz - qz * ty + D[q + 4]) * a.size; pz = a.z + (z + qw * tz + qx * ty - qy * tx + D[q + 6]) * a.size; } for (let i = 0; i < 3; i++) { const w = G.time * 3.4 + i * 2.094 + a.seed; P.set(px + cos(w) * .24, y + .03 * sin(w * 2), pz + sin(w) * .24); Q.setFromEuler(E.set(0, -w * 1.4, 0)); S.setScalar(.048); stars.setMatrixAt(n++, M.compose(P, Q, S)); } }
      for (const b of beasts.all) if (b.down && b.d2 < 1600 && n < 45) for (let i = 0; i < 3; i++) { const w = G.time * 3.4 + i * 2.094, r = .10 + b.spec.r * .35; P.set(b.head.x + cos(w) * r, max(b.head.y, b.y + .1) + .08 + r * .6 + .03 * sin(w * 2), b.head.z + sin(w) * r); Q.setFromEuler(E.set(0, -w * 1.4, 0)); S.setScalar(.03 + b.spec.r * .03); stars.setMatrixAt(n++, M.compose(P, Q, S)); }
      stars.count = n; stars.visible = n > 0; if (n) stars.instanceMatrix.needsUpdate = true;
      n = 0; for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t -= dt; if (p.t <= 0) { puffs.splice(i, 1); continue; } p.vy -= 8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; P.set(p.x, p.y, p.z); S.setScalar(p.s * min(1, p.t * 6)); bits.setMatrixAt(n, M.compose(P, Q.identity(), S)); bits.setColorAt(n++, C.setHex(p.c)); } bits.count = n; bits.visible = n > 0; if (n) { bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true; }
      n = 0; for (let i = haze.length - 1; i >= 0; i--) { const p = haze[i]; p.t += dt; if (p.t > p.life) { haze.splice(i, 1); continue; } const k = exp(-dt * 1.6); p.vx *= k; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const u = p.t / p.life; P.set(p.x, p.y, p.z); S.setScalar((p.s + p.big * (1 - exp(-p.t * 1.8))) * min(1, (1 - u) * 2.2)); cloud.setMatrixAt(n++, M.compose(P, Q.copy(G.camera.quaternion), S)); } cloud.count = n; cloud.visible = n > 0; if (n) cloud.material.color.setScalar(G.host.tod?.mode === 'night' ? .34 : .95); if (n) cloud.instanceMatrix.needsUpdate = true;
      smackT -= dt; smack.visible = smackT > 0; if (smack.visible) { smack.quaternion.copy(G.camera.quaternion); smack.rotateZ(smackR); smack.scale.setScalar(smackS * (.55 + (1 - smackT / .13) * .75)); } bangT -= dt; bang.visible = bangT > 0; if (bang.visible) bang.quaternion.copy(G.camera.quaternion);
      n = 0; for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.t -= dt; if (s.t <= 0) { shots.splice(i, 1); continue; } P.set((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2, (s.a.z + s.b.z) / 2); S.set(s.b.x - s.a.x, s.b.y - s.a.y, s.b.z - s.a.z); const l = S.length(); Q.setFromUnitVectors(new T.Vector3(0, 0, 1), S.normalize()); line.setMatrixAt(n++, M.compose(P, Q, S.set(.014, .014, l))); } line.count = n; line.visible = n > 0; if (n) line.instanceMatrix.needsUpdate = true;
      n = 0; for (let i = cash.length - 1; i >= 0; i--) { const c = cash[i], g = G.ground(c.x, c.z) + .05; c.t += dt; c.vy -= 9 * dt; c.y += c.vy * dt; if (c.y < g) { c.y = g; c.vy = abs(c.vy) > 1 ? -c.vy * .4 : 0; c.vx *= .5; c.vz *= .5; } c.x += c.vx * dt; c.z += c.vz * dt; const d = hypot(c.x - G.me.x, c.z - G.me.z); if (c.t > .7 && d < (G.me.car ? 2.6 : 1.5)) { cash.splice(i, 1); G.pay(c.n, 'pickup'); sound('coin', G.me); G.emit('picked', { amount: c.n }); continue; } if (c.t > 60) { cash.splice(i, 1); continue; } P.set(c.x, c.y + .10 + .04 * sin(G.time * 3 + c.r), c.z); Q.setFromEuler(E.set(.25, G.time * 2 + c.r, 0)); S.setScalar(1.25); bill.setMatrixAt(n++, M.compose(P, Q, S)); } bill.count = n; bill.visible = n > 0; if (n) bill.instanceMatrix.needsUpdate = true;
      for (let i = cups.length - 1; i >= 0; i--) { const c = cups[i], steps = 3; let end = false; c.t += dt; for (let k = 0; k < steps && !end; k++) { const h = dt / steps; c.vy -= 9.8 * h; c.x += c.vx * h; c.y += c.vy * h; c.z += c.vz * h; const g = G.me.inside ? G.me.y : G.ground(c.x, c.z), o = c.y < g + 2.6 ? victims(c.x, c.z, .16) : null; if (o && c.y < g + (o.height || 1.8) + .1) { splash(c, o); end = true; } else if (c.y < g || !G.me.inside && c.t > .1 && G.city.world.buildingAt(c.x, c.z) || G.life?.traffic?.hit?.(c.x, c.z, .05) && c.y < g + 1.4 || c.t > 5) { splash(c, null); end = true; } } if (end) cups.splice(i, 1); else { c.o.position.set(c.x, c.y, c.z); c.o.rotation.set(c.t * c.spin, 0, c.t * 4); } }
      api.shake *= exp(-dt * 7);
    },
  };
  G.on('home', ({ move, turn }) => { const c = cos(turn), s = sin(turn); for (const l of [puffs, haze, cash, cups]) for (const p of l) { [p.x, p.z] = move(p.x, p.z); const x = p.vx; p.vx = x * c - p.vz * s; p.vz = x * s + p.vz * c; } shots.length = 0; });
  return api;
}
