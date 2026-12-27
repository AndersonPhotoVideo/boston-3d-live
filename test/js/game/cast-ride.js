const { sin, cos, abs, hypot, min, max, atan2, exp, PI } = Math;
const near = a => { a = (a + PI) % (PI * 2); return (a < 0 ? a + PI * 2 : a) - PI; };

export function createRide(G, people, beasts, fight, player) {
  const { T, state, camera } = G, look = new T.Vector3(), eye = new T.Vector3(); let on = null, rider = null, lx = 0, lz = 0, mix = 0, still = 9, lastYaw = 0, far = 5.2, scan = 0, offered = null, turnV = 0, prompted = false, bank = 0;

  function mount(b) {
    if (on || !b || b.freed || b.who !== 'horse' || G.me.car || G.me.inside || state.fly || state.overview) return false;
    if (b.rider) { const a = b.rider; beasts.dismount(b); a.knock?.(cos(b.h), sin(b.h), 3); }
    rider = people.spawn('mack', { spot: b.spot, solid: false }); rider.tough = true; b.mount(rider); on = b; b.stopWay(false); b.roamR = 0; b.steered = steer; b.v = 0; mix = 0; still = 0; lx = state.x = b.x; lz = state.z = b.z; state.pitch = -.08; lastYaw = state.yaw; player.locked = true; G.host.guns.pick(-1); b.play('whinny');
    offered = null; G.mods.ui?.prompt?.('ride', document.documentElement.classList.contains('touch') ? null : { label: 'Get off', key: 'E', run: dismount }); prompted = !!G.mods.ui?.prompt; player.mode?.('Jump', jump, 'Off', dismount); G.emit('mount', { beast: b }); return true;
  }
  function dismount() {
    if (!on) return false; const b = on; on = null; b.steered = null; const p = { x: b.x, z: b.z }; b.solid = false; for (const s of [-1, 1]) { p.x = b.x; p.z = b.z; for (let i = 0; i < 5; i++) G.city.world.moveWalker(p, cos(b.h) * .20 * s, sin(b.h) * .20 * s, .25); if (hypot(p.x - b.x, p.z - b.z) > .75) break; } b.solid = true; state.x = p.x; state.z = p.z; beasts.dismount(b); rider?.free(); rider = null; b.vx *= .3; b.vz *= .3; b.home = b.spot; player.locked = false; player.mode?.(); G.mods.ui?.prompt?.('ride', null); G.emit('dismount', { beast: b }); scan = 1.5; return true;
  }
  function jump() { if (on && !on.act) { on.play(on.v > 2.4 ? 'leap' : 'rear'); if (on.v <= 2.4) fight.sound('neigh', on.spot); } }
  function steer(b, dt) {
    const dx = state.x - lx, dz = state.z - lz, v = hypot(dx, dz) / (dt || 1), going = v > .35; let aim = 0;
    if (going) { const to = atan2(dx, -dz), off = near(to - b.h), rate = b.spec.turn * (b.v > 7 ? .62 : 1), w = max(-rate, min(rate, off * 4)); b.wh += (w - b.wh) * (1 - exp(-dt * 7)); aim = (v < 1.1 ? 1.7 : v < 2.6 ? 4.6 : 11.5) * max(.18, cos(off)); } else b.wh *= exp(-dt * 6);
    if (b.act === 'rear') { aim = 0; b.wh = 0; } b.h = near(b.h + b.wh * dt); const have = hypot(b.vx, b.vz), sp = have + max(-9 * dt, min((have < 5 ? 5.5 : 3.6) * dt, aim - have)); b.vx = sin(b.h) * sp; b.vz = -cos(b.h) * sp;
    const ox = b.x, oz = b.z; if (sp > .02) people.slide(b, b.vx * dt, b.vz * dt, .45); const got = hypot(b.x - ox, b.z - oz) / (dt || 1); if (sp > 6 && got < sp * .35) { fight.shake = .5; fight.sound('thump', b.spot); b.vx *= .2; b.vz *= .2; } b.v = got; b.mx = (b.x - ox) / (dt || 1); b.mz = (b.z - oz) / (dt || 1); lx = state.x = b.x; lz = state.z = b.z;
    if (b.v > 3.2) { const fx = sin(b.h), fz = -cos(b.h), px = b.x + fx * 1.2, pz = b.z + fz * 1.2, o = people.hit(px, pz, .45) || G.life?.people?.pedHit?.(px, pz, .45); if (o && o !== rider && !o.mount_) { const s = (o.x - b.x) * -fz + (o.z - b.z) * fx > 0 ? 1 : -1, ux = fx * .7 - fz * .7 * s, uz = fz * .7 + fx * .7 * s; fight.wallop(o, 14, ux, uz, { push: 2.4 + b.v * .25, floor: true, by: 'horse' }); fight.sound('thump', b.spot); } }
  }
  function offer() {
    if (on || G.me.car || G.me.inside || state.fly || state.overview) { if (offered) { offered = null; G.mods.ui?.prompt?.('ride', null); } return; }
    let best = null, d = 2.6; for (const b of beasts.all) if (b.who === 'horse' && !b.down && b.rideable !== false && !(b.rider && !b.rider.down && b.rider.tough)) { const q = hypot(b.x - G.me.x, b.z - G.me.z); if (q < d) { d = q; best = b; } }
    if (best !== offered) { offered = best; G.mods.ui?.prompt?.('ride', best ? { label: best.rider ? 'Steal the horse' : 'Ride', key: 'E', run: () => mount(offered) } : null); }
  }
  addEventListener('keydown', e => { if (e.repeat || e.metaKey || e.altKey || e.ctrlKey || /INPUT|TEXTAREA/.test(e.target.tagName || '')) return; if (e.code === 'Space' && on) { e.preventDefault(); jump(); } if (e.code === 'KeyE' && !G.mods.ui?.prompt) { if (on) dismount(); else if (offered) mount(offered); } });
  G.on('home', ({ move, turn }) => { if (on) { lx = state.x; lz = state.z; } });

  return {
    get on() { return on; }, get rider() { return rider; }, mount, dismount, jump,
    late(dt) {
      if (!on) { scan -= dt; if (scan < 0) { scan = .2; offer(); } mix = 0; return; }
      if (G.me.car || G.me.inside || state.fly || state.overview || on.freed || hypot(state.x - on.x, state.z - on.z) > 6) { dismount(); return; }
      const b = on; mix = min(1, mix + dt * 2.2); const w = G.scene.getObjectByName('Walker'); if (w) w.visible = false;
      still = abs(near(state.yaw - lastYaw)) > .002 ? 0 : still + dt; if (still > .7 && b.v > 1.5 && matchMedia('(any-pointer:coarse)').matches) { const o = near(b.h - state.yaw); if (abs(o) < 2.2) state.yaw += o * (1 - exp(-dt * .9)); } lastYaw = state.yaw;
      const tall = min(1, camera.aspect), want = (tall < 1 ? 7 : 6) + min(1.4, b.v * .11), p = state.pitch - .10, fx = sin(state.yaw) * cos(p), fy = sin(p), fz = -cos(state.yaw) * cos(p); look.set(b.x, b.y + 2.1 + b.lift * .5, b.z); let d = want; const W = G.city.world; for (let s = .6; s < want + .3; s += .25) { const q = W.buildingAt(look.x - fx * s, look.z - fz * s); if (q && (q.h ?? 99) > 2.6) { d = max(.8, s - .5); break; } } far = d < far ? d : far + (d - far) * (1 - exp(-dt * 4)); if (fy > 0) far = min(far, (look.y - b.y - .4) / fy);
      eye.copy(look); eye.x -= fx * far; eye.y -= fy * far; eye.z -= fz * far; const low = G.ground(eye.x, eye.z) + .35; if (eye.y < low) eye.y = low; const k = mix * mix * (3 - 2 * mix); camera.position.lerp(eye, k); bank += (-b.wh * .02 * min(1, b.v / 6) - bank) * (1 - exp(-dt * 5)); camera.rotation.set(state.pitch, -state.yaw, G.reduced ? 0 : bank, 'YXZ'); camera.updateMatrixWorld();
    },
  };
}
