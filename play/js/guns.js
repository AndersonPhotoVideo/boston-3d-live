// Gun mode, on foot only: T (or the Gun button) goes through a MAC-10, a pistol, a pump shotgun and empty hands; 1, 2, 3 pick one, 0 puts it away.
// Hold the mouse button, Space or the Fire button to shoot. Whoever is hit is knocked over by the same falls as a car's blow
// (js/life/people-fall.js) and gets up again; there is no blood. A shot ends at the first person, car, wall or the ground.
import { loadHands } from './hands.js';

const BACK = [.012, .030, .085], HOLD = [[0, -.185, -.031], [0, -.098, -.026]];
// rate: shots a second; auto: keeps firing while held; spread in radians; push: how hard people are knocked (m/s); kick: how far the view jumps
export const GUNS = [
  { name: 'MAC-10', rate: 16, auto: true, mag: 32, reload: 1.5, pellets: 1, spread: .028, push: 3.4, kick: .009, range: 70, tip: [0, .036, -.315], low: 190, tail: .09, loud: .34 },
  { name: 'Pistol', rate: 5, auto: false, mag: 15, reload: 1.2, pellets: 1, spread: .007, push: 4, kick: .02, range: 90, tip: [0, .05, -.245], low: 150, tail: .16, loud: .45 },
  { name: 'Shotgun', rate: 1.15, auto: false, mag: 6, reload: 2.2, pellets: 8, spread: .05, push: 6.5, kick: .055, range: 38, tip: [0, .042, -.71], low: 85, tail: .34, loud: .7 },
];

export function createGuns(T, { scene, camera, state, wire, getCity, reduced }) {
  const $ = id => document.getElementById(id), root = new T.Group(); root.name = 'Gun'; root.userData.indoors=true; root.visible = false; scene.add(root);
  const plain = new T.MeshStandardMaterial({ color: 0x2a2c30, roughness: .5, metalness: .4 }), KEYS = ['smg', 'pistol', 'shotgun'];
  const models = KEYS.map(() => { const m = new T.Group(); m.visible = false; root.add(m); return m; }); let kit = null, asked = null, tries = 0;
  const box = (w, h, l, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, l), plain); m.position.set(x, y, z); m.frustumCulled = false; return m; };
  const spare = i => { const l = [.24, .20, .68][i]; models[i].add(box(.034, .046, l, 0, .04, -l / 2 - .02), box(.03, .11, .046, 0, -.03, -.035)); wire(models[i]); };
  function dress(k) {
    kit = k;
    KEYS.forEach((key, i) => {
      const m = models[i], p = k.parts, off = i === 2 ? k.pack('hand_pump', 'hand_pump_arm') : k.pack('fist_r', 'fist_r_arm'); m.clear();
      const u = { slide: p[key + '_slide'], trigger: p[key + '_trigger'], mag: p[key + '_mag'], hand: p['hand_' + key], off };
      m.add(p[key + '_body'], u.slide, u.trigger, u.mag, u.hand, p['hand_' + key + '_arm']); m.add(off); if (i === 2) u.mag.visible = false; else { off.visible = false; off.scale.x = -1; off.rotation.set(-.12, 0, .58); u.hold = new T.Vector3(...HOLD[i]).sub(new T.Vector3(.030, -.016, -.078).applyEuler(off.rotation)); } u.arms = [u.hand, p['hand_' + key + '_arm']]; m.userData = u;
    });
  }
  function hands() { return asked ||= loadHands(T, wire).catch(e => { asked = null; tries++; throw e; }); }
  function need() { if (kit || tries > 2) return; hands().then(k => { if (!kit) dress(k); }, () => { if (tries === 1) KEYS.forEach((_, i) => spare(i)); }); }

  // Muzzle flash: a star that faces you. Puffs: sparks, dust and chips where a shot ends.
  const star = new T.Shape(); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = i % 2 ? .022 : .07; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const flash = new T.Mesh(new T.ShapeGeometry(star), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); flash.visible = false; flash.frustumCulled = false; root.add(flash);
  const bit = new T.IcosahedronGeometry(1, 0), looks = { wall: '#b9ac99', ground: '#8b857b', car: '#ffc85a', person: '#e9e4da' }, inks = Object.fromEntries(Object.entries(looks).map(([k, c]) => [k, new T.MeshBasicMaterial({ color: c })]));
  const puffs = Array.from({ length: 48 }, () => { const m = new T.Mesh(bit, inks.wall); m.visible = false; m.userData = { t: 0, v: new T.Vector3() }; scene.add(m); return m; }); let nextPuff = 0;
  function puff(p, kind) {
    for (let i = 0; i < (kind === 'car' ? 5 : 4); i++) { const m = puffs[nextPuff++ % puffs.length]; m.material = inks[kind]; m.position.copy(p); m.userData.t = .34 + Math.random() * .16; m.userData.s = kind === 'car' ? .014 : .03; m.userData.v.set(Math.random() - .5, Math.random() * .9 + .3, Math.random() - .5).multiplyScalar(kind === 'car' ? 4 : 2); m.visible = true; }
  }

  // The sound of a shot: a crack of noise over a short falling thump.
  let ctx = null, noise = null;
  function wake() {
    if (ctx) return ctx.state !== 'running' && ctx.resume().catch(() => {});
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); noise = ctx.createBuffer(1, ctx.sampleRate * .6, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function play(dur, from, to, gain, low = 0) {
    if (!ctx) return; const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.playbackRate.value = .9 + Math.random() * .2; f.type = 'lowpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f).connect(g).connect(ctx.destination); s.start(t, Math.random() * .2); s.stop(t + dur);
    if (!low) return; const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.setValueAtTime(low, t); o.frequency.exponentialRampToValueAtTime(low * .35, t + dur); h.gain.setValueAtTime(gain * .9, t); h.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(h).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }

  let since = 9, stride = 0, sway = 0, lastX = 0, lastZ = 0, rule = null, now = -1, held = false, again = true, wait = 0, loading = 0, recoil = 0, glow = 0, swing = 0, scare = 0;
  const ammo = GUNS.map(g => g.mag), dir = new T.Vector3(), at = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3(), stats = { shots: 0, people: 0, cars: 0, walls: 0, ground: 0 };
  const PLACE = [[.150, -.132, -.390, .066, -.155, -.760], [.150, -.134, -.365, .066, -.165, -.720], [.140, -.150, -.300, .066, -.145, -.580]], KICK = [.016, .034, .060], LIFT = [.055, .055, -.015];
  const ease = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  function act(busy) {
    const u = models[now].userData; if (!u.hand) return; const gun = now === 2, pulled = loading > 0 ? 0 : held ? .75 + .25 * recoil : recoil; if (u.hand.morphTargetInfluences) u.hand.morphTargetInfluences[0] = pulled; u.trigger.position.z = pulled * .004;
    const back = gun ? ease(.16, .32, since) * (1 - ease(.42, .62, since)) : since < .12 ? ease(0, .018, since) * (1 - ease(.045, .11, since)) : 0, open = !gun && loading > 0 && busy < .82 ? 1 : 0; u.slide.position.z = Math.max(back, open) * BACK[gun ? 2 : now === 1 ? 1 : 0] * (now === 0 ? 2.2 : 1);
    if (gun) {
      const n = 3, t = busy * n % 1, reach = busy > 0 ? ease(0, .12, busy) * (1 - ease(.88, 1, busy)) : 0, push = Math.sin(Math.PI * t); u.off.position.set(reach * .012, reach * (-.055 + push * .022), u.slide.position.z + reach * (.235 - push * .03)); u.mag.visible = reach > .6; u.mag.position.set(.002, -.044 + push * .024, -.105 - push * .02);
    } else {
      const out = ease(.16, .36, busy), home = ease(.44, .72, busy), far = busy > 0 ? out - home : 0, gone = busy > 0 ? 1 - ease(0, .15, busy) + ease(.76, .95, busy) : 1; u.mag.position.set(-far * .05, -far * .21, far * .07); u.off.visible = busy > 0; u.off.position.copy(u.hold).add(u.mag.position); u.off.position.x -= gone * .10; u.off.position.y -= gone * .20;
    }
    state.gunner?.dress?.(u, models[now], busy, ease);
  }
  const walking = () => (!state.inside || state.pinCombat) && !state.fly && !state.drive && !state.overview;
  const magOf = () => state.gunner?.mag || GUNS[now].mag, reachOf = () => state.gunner?.range || GUNS[now].range;
  function hud() {
    const on = now >= 0; document.body.classList.toggle('armed', on); $('gunHud').hidden = $('aim').hidden = !on; if (!on) { mark = null; state.steady = 1; $('aim').classList.remove('on', 'foe'); }
    $('gunBtn').setAttribute('aria-pressed', on); if (on) $('gunHud').textContent = `${state.gunner?.name || GUNS[now].name}  ${loading > 0 ? state.pinRescue?.carrying ? 'Put Fitzy down to reload' : 'reloading' : ammo[now] + (state.gunner ? '' : ' / ' + (rule ? rule.spare(now) : GUNS[now].mag))}`;
  }
  function pick(i) { if (state.pinRescue && i !== state.pinRescue.gun && i !== -1) return; if (i >= 0 && !walking()) return; if (state.gunner) i = i < 0 ? -1 : 0; else if (rule && i >= 0) { while (i < GUNS.length && !rule.has(i)) i++; if (i >= GUNS.length && now < 0) { rule.none?.(); return; } } now = i >= GUNS.length ? -1 : i; held = false; loading = now >= 0 && !ammo[now] ? GUNS[now].reload : 0; wait = .25; swing = 1; models.forEach((m, k) => { m.visible = k === now; }); since = 9; if (now >= 0) { wake(); need(); } hud(); }
  // Where a shot ends, and at what.
  function trace(o, d, range, skip = .6, live = false) {
    if (state.gunner) return state.gunner.trace(o, d, range, live, at);
    const fight = state.pinCombat;
    if (fight) {
      let near = fight.reach(o.x,o.y,o.z,d.x,d.y,d.z,range), hit = near < range ? {kind:"wall"} : null;
      for (const box of fight.boxes) {
        if (box.gone) continue;
        const t = box.ray(o,d);
        if (t >= .05 && t <= near+.08) { near=t; hit={kind:"wall",box}; }
      }
      for (const a of fight.targets) {
        if (a.down || a.hidden || a.freed || a.body) continue;
        const t=(a.x-o.x)*d.x+(a.z-o.z)*d.z;
        if (t<.1 || t>near+.15) continue;
        at.copy(o).addScaledVector(d,t);
        if (Math.hypot(at.x-a.x,at.z-a.z)>.38 || at.y<a.y || at.y>a.y+(a.ducking?1.05:a.height||1.8)) continue;
        near=t; hit={kind:"person",a}; a.struckPart=at.y>a.y+1.46?"head":"body";
      }
      at.copy(o).addScaledVector(d,near);
      if(live) hit?.box?.hit(at);
      return hit;
    }
    const city = getCity(), w = city.world, life = city.life; let floor = 0;
    for (let t = skip, i = 0; t < range; t += .3, i++) {
      at.copy(o).addScaledVector(d, t); if (i % 4 === 0) floor = city.height(at.x, at.z) + w.pavementY(at.x, at.z);
      const h = at.y - floor; if (h <= 0) return { kind: 'ground' };
      if (h < 1.85) { const a = life?.people?.hit(at.x, at.z, .02); if (a && h < 1.8 * (a.size || 1) && (!a.touched || a.touched(at, d))) return { kind: 'person', a }; }
      if (h < 1.45 && life?.traffic?.hit(at.x, at.z, .02)) return { kind: 'car' };
      if (w.buildingAt(at.x, at.z)) return { kind: 'wall' };
    }
    return null;
  }
  const marks = [], eye = new T.Vector3(), to = new T.Vector3(), line = new T.Vector3(); let mark = null, seek = 0, more = null, help = null;
  const touch = () => help ?? document.documentElement.classList.contains('touch');
  const chest = (a, out) => out.set(a.x, (a.y || 0) + (a.height || 1.75 * (a.size || 1)) * .64, a.z);
  const swingTo = a => { chest(a, to).sub(camera.position); const far = to.length(); camera.getWorldDirection(eye); let dx = Math.atan2(to.x, -to.z) - Math.atan2(eye.x, -eye.z); dx -= Math.round(dx / 6.28318) * 6.28318; return { far, dx, dy: Math.asin(to.y / far) - Math.asin(eye.y) }; };
  const wide = a => a.hostile ? .3 : .085;
  function find(range) {
    marks.length = 0; const crowd = state.gunner ? null : getCity().life?.people?.all; if (state.gunner) marks.push(...state.gunner.targets); else if(state.pinCombat) marks.push(...state.pinCombat.targets); else if (more) for (const a of more()) marks.push(a); if (!state.pinCombat && crowd) for (const a of crowd) marks.push(a);
    let best = null, score = 1;
    for (const a of marks) {
      if (a.down || a.body || a.hidden || a.indoors && !state.pinCombat || a.freed || a.solid === false || a.does === 4 || !a.hostile && (a.friend || a.tough)) continue;
      const x = a.x - camera.position.x, z = a.z - camera.position.z; if (x * x + z * z > range * range) continue;
      const s = swingTo(a); if (s.far < 1 || s.far > range) continue;
      const room = wide(a) + .5 / s.far, k = Math.hypot(s.dx, s.dy * .7) / room * (a === mark ? .75 : 1) + s.far / range * .15; if (k < score) {
        if(state.pinCombat){
          chest(a,to).sub(camera.position);
          const far=to.length();
          if(state.pinCombat.reach(camera.position.x,camera.position.y,camera.position.z,...to.normalize().toArray(),far)<far-.05)continue;
        }
        score = k; best = a;
      }
    }
    if (!best) return null; chest(best, to).sub(camera.position); const far = to.length(), end = trace(camera.position, to.normalize(), far, start()); return end && (end.kind === 'wall' || end.kind === 'ground') ? null : best;
  }
  function assist(dt) {
    if (state.pinCombat ? !state.pinCombat.help || state.pinCombat.blind : !touch()) { if(mark) $('aim').classList.remove('on','foe'); mark = null; state.steady = 1; return; }
    seek -= dt; if (seek <= 0 || mark && (mark.down || mark.body || mark.hidden)) { seek = .12; const was = mark; mark = loading > 0 ? null : find(reachOf()); if (mark !== was) { $('aim').classList.toggle('on', !!mark); $('aim').classList.toggle('foe', !!mark?.hostile); } }
    state.steady = mark ? .5 : 1; if (!mark) return;
    const s = swingTo(mark), off = Math.hypot(s.dx, s.dy), pull = 1 - Math.exp(-dt * (state.pinCombat ? (touch()?1:.4)*(state.pinCombat.pull?10:2) : held ? 9 : 3.2) * (mark.hostile ? 1 : .5)); if (off > wide(mark) * 1.6 + .5 / s.far) { seek = 0; return; }
    state.yaw += s.dx * pull; state.pitch = Math.max(-1.27, Math.min(1.5, state.pitch + s.dy * pull));
  }
  function aimed() {
    camera.getWorldDirection(line); if (!mark || !touch()) return line;
    const s = swingTo(mark); if (Math.hypot(s.dx, s.dy) < (mark.hostile ? .13 : .06) + .35 / s.far) { chest(mark, line).sub(camera.position).normalize(); } return line;
  }
  let hero = null, walker = null; const third = () => !state.gunner && !!hero && walker.mix > .6 && !!walker.hero, start = () => third() ? (walker.reach || 0) + .55 : .6;
  const muzzle = new T.Vector3(), beams = Array.from({ length: 10 }, () => { const m = new T.Mesh(new T.CylinderGeometry(.006, .012, 1, 5, 1, true).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); m.visible = false; m.frustumCulled = false; m.userData.t = 0; scene.add(m); return m; }); let beam = 0;
  function tracer(end) { const m = beams[beam++ % beams.length], far = muzzle.distanceTo(end), l = Math.min(far * .7, 7); if (far < 1.5) return; m.userData.t = .07; m.userData.far = far; m.userData.l = l; m.lookAt(end.x - muzzle.x + m.position.x, end.y - muzzle.y + m.position.y, end.z - muzzle.z + m.position.z); m.userData.from = muzzle.clone(); m.userData.to = end.clone(); m.visible = true; }
  let tick = 0; function struck(big) { tick = big ? .22 : .14; $('aim').classList.add('hit'); $('aim').classList.toggle('big', !!big); navigator.vibrate?.(big ? 24 : 10); }
  const grip = new T.Matrix4(), palm = new T.Matrix4(), one = new T.Vector3(1, 1, 1);
  function carry() {
    const h = walker.hand(), g = walker.grip; if (!h || !g) return false; h.updateWorldMatrix(true, false); palm.copy(h.matrixWorld); grip.compose(new T.Vector3(...g.at), new T.Quaternion(...g.q), one); palm.multiply(grip); palm.decompose(root.position, root.quaternion, root.scale); root.scale.setScalar(1.08); return true;
  }
  function shoot() {
    const g = GUNS[now], people = getCity().life?.people; ammo[now]--; since = 0; stats.shots++; wait = 1 / g.rate; recoil = 1; glow = .045; play(g.tail + .05, 6500, 260, g.loud, g.low);
    flash.rotation.z = Math.random() * 6; const size = now === 2 ? 1.9 : 1; flash.scale.setScalar(size * (.8 + Math.random() * .5));
    aimed(); const loose = state.pinCombat?.blind ? 5 : mark && touch() ? .45 : 1;
    for (let i = 0; i < g.pellets; i++) {
      dir.copy(line); side.set(1, 0, 0).applyQuaternion(camera.quaternion); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      const r = g.spread * loose * Math.sqrt(Math.random()), a = Math.random() * 6.283; dir.addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r).normalize();
      const end = trace(camera.position, dir, reachOf(), start(), true); if ((third() || state.gunner && stats.shots % 2) && i < 3) { if (state.gunner) muzzle.set(...(state.gunner?.tip || g.tip)).applyQuaternion(root.quaternion).add(root.position); tracer(end ? at : at.copy(camera.position).addScaledVector(dir, reachOf())); } if (!end) continue;
      puff(at, end.kind); if (end.struck) { stats.cars++; struck(end.big); } else if (end.kind === 'person') { if (state.pinCombat ? (end.a.hurtBy((18+5*g.push)*(end.a.struckPart==="head"?1.65:1),dir.x,dir.z,{push:g.push,by:"gun"}),true) : people.shot(end.a, dir.x, dir.z, g.push)) { stats.people++; struck(end.a.down || end.a.body); } } else stats[end.kind === 'car' ? 'cars' : end.kind === 'wall' ? 'walls' : 'ground']++;
    }
    if (scare <= 0) { people?.bang(state.x, state.z); scare = .6; }
    state.pitch = Math.min(1.5, state.pitch + (state.gunner ? state.gunner.kick : g.kick) * (loose < 1 ? .5 : 1) * (.7 + Math.random() * .6)); state.yaw += (Math.random() - .5) * (state.gunner ? state.gunner.kick : g.kick) * .7;
    if (!ammo[now]) { loading = g.reload; play(.09, 2600, 900, .12); } hud();
  }
  const fire = on => { held = on; if (on) { again = true; wake(); } }, canvas = document.querySelector('#viewport canvas') || document.querySelector('canvas');
  canvas.addEventListener('mousedown', e => { if (now >= 0 && e.button === 0 && !matchMedia('(pointer:coarse)').matches) fire(true); });
  for (const t of ['mouseup', 'blur']) addEventListener(t, e => { if (t === 'blur' || e.button === 0) held = false; });
  addEventListener('keydown', e => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.target.tagName === 'INPUT') return;
    if (now >= 0 && e.code === 'Space' && !third()) { e.preventDefault(); if (!e.repeat) fire(true); return; }
    if (e.repeat || !walking()) return;
    if (e.code === 'KeyT') pick(now + 1); else if (/^Digit[0-3]$/.test(e.code)) pick(+e.code[5] - 1);
  });
  addEventListener('keyup', e => { if (e.code === 'Space') held = false; });
  $('gunBtn').onclick = () => pick(now + 1);
  const b = $('fireBtn'); b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); fire(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { held = false; };

  return {
    guns: GUNS, hands, stats, line, pick, fire, hud, hero(h, w) { hero = h; walker = w; }, get held() { return held; }, get since() { return since; }, get loading() { return Math.max(0, loading); }, get muzzle() { return muzzle; }, also(f) { more = f; }, assist(v) { help = v; }, get mark() { return mark; }, rule(r) { rule = r; if (r) ammo.forEach((_, i) => { ammo[i] = r.clip(i); }); if (now >= 0 && r && !r.has(now)) pick(-1); hud(); }, reload() { if (now < 0 || loading > 0 || ammo[now] === magOf() || rule && !state.gunner && !rule.spare(now)) return; loading = GUNS[now].reload; play(.09, 2600, 900, .12); hud(); }, get now() { return now; }, get ammo() { return ammo; },
    update(dt) {
      for (const m of puffs) if (m.visible) { const u = m.userData; u.t -= dt; u.v.y -= 9 * dt; m.position.addScaledVector(u.v, dt); m.scale.setScalar(u.s * Math.min(1, u.t * 4)); if (u.t <= 0) m.visible = false; }
      for (const m of beams) if (m.visible) { const u = m.userData; u.t -= dt; if (u.t <= 0) { m.visible = false; continue; } const k = 1 - u.t / .07, a = Math.min(u.far - u.l, k * u.far); m.position.copy(u.from).lerp(u.to, (a + u.l / 2) / u.far); m.scale.set(1, 1, u.l); m.lookAt(u.to); m.material.opacity = .75 * (1 - k * k); }
      if (tick > 0 && (tick -= dt) <= 0) $('aim').classList.remove('hit', 'big');
      if (now >= 0 && !walking()) pick(-1);
      root.visible = now >= 0; if (now < 0) return;
      const g = GUNS[now]; wait -= dt; scare -= dt; assist(dt);
      if (loading > 0) { if (!state.pinRescue?.carrying) loading -= dt; if (loading <= 0) { ammo[now] = rule && !state.gunner ? rule.draw(now, g.mag) : magOf(); if (!ammo[now]) { rule.empty?.(now); pick(-1); return; } play(.07, 3800, 1200, .16); hud(); } }
      else if (held && wait <= 0 && (g.auto || again) && (!third() || hero.ready || state.pinCombat?.horse?.rider)) { again = false; shoot(); }
      glow -= dt; recoil = Math.max(0, recoil - dt * (now === 2 ? 3.2 : 9)); swing = Math.max(0, swing - dt * 4);
      flash.visible = glow > 0 && !state.gunner; flash.position.set(...(state.gunner?.tip || g.tip));
      const dip = loading > 0 ? Math.sin(Math.PI * Math.min(1, loading / g.reload)) : 0, k = reduced ? 0 : 1, tall = Math.min(1, camera.aspect);      // a narrow phone screen: nearer the middle
      const busy = loading > 0 ? 1 - loading / g.reload : 0, moved = Math.min(.3, Math.hypot(camera.position.x - lastX, camera.position.z - lastZ)); lastX = camera.position.x; lastZ = camera.position.z; since += dt;
      const pace = Math.min(1, moved / Math.max(dt, .001) / 3); sway += (pace - sway) * (1 - Math.exp(-dt * 6)); stride += dt * (5 + pace * 4.5); act(busy);
      const w = sway * k, low = Math.min(1, (1 - tall) / .54), bx = Math.sin(stride) * .006 * w, by = -Math.abs(Math.cos(stride)) * .007 * w, P = PLACE[now];
      root.quaternion.copy(camera.quaternion); root.position.set(P[0] + (P[3] - P[0]) * low + bx, P[1] + (P[4] - P[1]) * low + by + dip * LIFT[now] * tall - swing * swing * .26, P[2] + (P[5] - P[2]) * low + recoil * KICK[now] * k).applyQuaternion(camera.quaternion).add(camera.position);
      if (state.pinCombat?.horse?.rider) { const a = state.pinCombat.horse.rider; root.visible = false; muzzle.set(a.x + .74 * Math.sin(state.yaw), a.y + 1.4, a.z - .74 * Math.cos(state.yaw)); return; }
      const back = third(), u = models[now].userData; if (u.arms) { for (const m of u.arms) m.visible = !back; if (back) u.off.visible = false; else if (now === 2) u.off.visible = true; } if (back && carry()) { muzzle.set(...(state.gunner?.tip || g.tip)).applyQuaternion(root.quaternion).add(root.position); return; } root.scale.setScalar(1);
      root.rotateY(.05 + dip * .30 * k - bx * 1.5); root.rotateX(recoil * recoil * [.03, .13, .15][now] * k + dip * .26 * k - swing * .8); root.rotateZ(-dip * .42 * k + bx * 2);
    },
  };
}
