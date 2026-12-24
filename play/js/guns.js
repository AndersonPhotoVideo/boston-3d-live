// Gun mode, on foot only: T (or the Gun button) goes through a MAC-10, a pistol, a pump shotgun and empty hands; 1, 2, 3 pick one, 0 puts it away.
// Hold the mouse button, Space or the Fire button to shoot. Whoever is hit is knocked over by the same falls as a car's blow
// (js/life/people-fall.js) and gets up again; there is no blood. A shot ends at the first person, car, wall or the ground.
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';

const STEEL = '#26282b', DARK = '#15161a', WOOD = '#6b3f22', SKIN = '#b98262', SLEEVE = '#2b3440', BRASS = '#c9a04a';
// rate: shots a second; auto: keeps firing while held; spread in radians; push: how hard people are knocked (m/s); kick: how far the view jumps
export const GUNS = [
  { name: 'MAC-10', rate: 16, auto: true, mag: 32, reload: 1.5, pellets: 1, spread: .028, push: 3.4, kick: .009, range: 70, tip: [0, .035, -.31], low: 190, tail: .09, loud: .34 },
  { name: 'Pistol', rate: 5, auto: false, mag: 15, reload: 1.2, pellets: 1, spread: .007, push: 4, kick: .02, range: 90, tip: [0, .05, -.24], low: 150, tail: .16, loud: .45 },
  { name: 'Shotgun', rate: 1.15, auto: false, mag: 6, reload: 2.2, pellets: 8, spread: .05, push: 6.5, kick: .055, range: 38, tip: [0, .045, -.72], low: 85, tail: .34, loud: .7 },
];

export function createGuns(T, { scene, camera, state, wire, getCity, reduced }) {
  const $ = id => document.getElementById(id), root = new T.Group(); root.name = 'Gun'; root.visible = false; scene.add(root);
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .25 });
  const tint = (g, hex) => { const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  // Parts in metres, the barrel along -z. box: width, height, length at a middle; tube: radius, length.
  const box = (w, h, l, x, y, z, c, rx = 0) => tint(new T.BoxGeometry(w, h, l).rotateX(rx).translate(x, y, z), c);
  const tube = (r, l, x, y, z, c, r2 = r) => tint(new T.CylinderGeometry(r, r2, l, 14).rotateX(Math.PI / 2).translate(x, y, z), c);
  const limb = (r, l, x, y, z, rx, ry, c) => tint(new T.CapsuleGeometry(r, l, 4, 10).rotateX(rx).rotateY(ry).translate(x, y, z), c);
  const fist = (x, y, z, ry) => [limb(.036, .05, x, y, z, 0, ry, SKIN), ...[0, 1, 2, 3].map(i => limb(.011, .05, x - .012, y + .034 - i * .022, z - .034, Math.PI / 2, Math.PI / 2, SKIN)), limb(.042, .5, x + Math.sin(ry) * .3, y - .135, z + .3, 1.99, ry, SLEEVE)];
  const models = [
    [box(.052, .07, .25, 0, .035, -.06, STEEL), box(.044, .012, .2, 0, .075, -.06, DARK), tube(.014, .1, 0, .035, -.235, DARK), tube(.019, .03, 0, .035, -.285, STEEL), tube(.011, .03, 0, .092, -.06, STEEL),
      box(.036, .13, .052, 0, -.06, -.04, DARK), box(.028, .13, .036, 0, -.185, -.04, STEEL), box(.008, .008, .07, 0, -.022, -.11, DARK), box(.008, .03, .008, 0, -.01, -.143, DARK), box(.006, .02, .012, 0, .09, -.175, DARK),
      box(.05, .008, .008, 0, .03, .075, STEEL), box(.008, .008, .2, -.021, .012, .15, STEEL), box(.008, .008, .2, .021, .012, .15, STEEL), box(.05, .05, .01, 0, -.004, .25, STEEL), ...fist(0, -.065, -.02, .25)],
    [box(.03, .034, .2, 0, .05, -.13, STEEL), box(.027, .022, .16, 0, .022, -.125, DARK), tube(.008, .016, 0, .05, -.236, DARK), box(.03, .115, .05, 0, -.035, -.045, DARK, .2), box(.007, .007, .05, 0, -.02, -.1, DARK), box(.007, .028, .007, 0, -.006, -.124, DARK),
      box(.005, .01, .008, 0, .072, -.222, BRASS), box(.018, .01, .008, 0, .072, -.04, DARK), ...[0, 1, 2, 3].map(i => box(.032, .026, .004, 0, .05, -.044 - i * .009, DARK)), ...fist(0, -.04, -.025, .22)],
    [box(.044, .06, .2, 0, .02, -.1, STEEL), tube(.013, .5, 0, .045, -.45, DARK), tube(.014, .4, 0, .012, -.4, STEEL), tube(.026, .16, 0, .012, -.39, WOOD), ...[-.05, 0, .05].map(z => tube(.0275, .008, 0, .012, -.39 + z, DARK)),
      box(.038, .06, .1, 0, -.016, .03, WOOD, -.45), box(.038, .085, .2, 0, -.05, .16, WOOD, -.14), box(.007, .007, .06, 0, -.03, -.06, DARK), tube(.004, .006, 0, .062, -.69, BRASS), ...fist(0, -.03, .02, .25), ...fist(-.004, -.02, -.385, -.5)],
  ].map(parts => { const m = new T.Mesh(mergeGeometries(parts.map(g => g.index ? g.toNonIndexed() : g), false), mat); m.visible = false; m.frustumCulled = false; root.add(m); return m; });
  wire(root);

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
    if (ctx) return ctx.state === 'suspended' && ctx.resume();
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); noise = ctx.createBuffer(1, ctx.sampleRate * .6, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function play(dur, from, to, gain, low = 0) {
    if (!ctx) return; const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.playbackRate.value = .9 + Math.random() * .2; f.type = 'lowpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f).connect(g).connect(ctx.destination); s.start(t, Math.random() * .2); s.stop(t + dur);
    if (!low) return; const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.setValueAtTime(low, t); o.frequency.exponentialRampToValueAtTime(low * .35, t + dur); h.gain.setValueAtTime(gain * .9, t); h.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(h).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }

  let rule = null, now = -1, held = false, again = true, wait = 0, loading = 0, recoil = 0, glow = 0, swing = 0, scare = 0;
  const ammo = GUNS.map(g => g.mag), dir = new T.Vector3(), at = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3(), stats = { shots: 0, people: 0, cars: 0, walls: 0, ground: 0 };
  const walking = () => !state.inside && !state.fly && !state.drive && !state.overview;
  function hud() {
    const on = now >= 0; document.body.classList.toggle('armed', on); $('gunHud').hidden = $('aim').hidden = !on; if (!on) { mark = null; state.steady = 1; $('aim').classList.remove('on', 'foe'); }
    $('gunBtn').setAttribute('aria-pressed', on); if (on) $('gunHud').textContent = `${GUNS[now].name}  ${loading > 0 ? 'reloading' : ammo[now] + ' / ' + (rule ? rule.spare(now) : GUNS[now].mag)}`;
  }
  function pick(i) { if (i >= 0 && !walking()) return; if (rule && i >= 0) { while (i < GUNS.length && !rule.has(i)) i++; if (i >= GUNS.length && now < 0) { rule.none?.(); return; } } now = i >= GUNS.length ? -1 : i; held = false; loading = now >= 0 && !ammo[now] ? GUNS[now].reload : 0; wait = .25; swing = 1; models.forEach((m, k) => { m.visible = k === now; }); if (now >= 0) wake(); hud(); }
  // Where a shot ends, and at what.
  function trace(o, d, range) {
    const city = getCity(), w = city.world, life = city.life; let floor = 0;
    for (let t = .6, i = 0; t < range; t += .3, i++) {
      at.copy(o).addScaledVector(d, t); if (i % 4 === 0) floor = city.height(at.x, at.z) + w.pavementY(at.x, at.z);
      const h = at.y - floor; if (h <= 0) return { kind: 'ground' };
      if (h < 1.85) { const a = life?.people?.hit(at.x, at.z, .02); if (a && h < 1.8 * (a.size || 1)) return { kind: 'person', a }; }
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
    marks.length = 0; const crowd = getCity().life?.people?.all; if (more) for (const a of more()) marks.push(a); if (crowd) for (const a of crowd) marks.push(a);
    let best = null, score = 1;
    for (const a of marks) {
      if (a.down || a.body || a.hidden || a.indoors || a.freed || a.solid === false || a.does === 4 || !a.hostile && (a.friend || a.tough)) continue;
      const x = a.x - camera.position.x, z = a.z - camera.position.z; if (x * x + z * z > range * range) continue;
      const s = swingTo(a); if (s.far < 1 || s.far > range) continue;
      const room = wide(a) + .5 / s.far, k = Math.hypot(s.dx, s.dy * .7) / room * (a === mark ? .75 : 1) + s.far / range * .15; if (k < score) { score = k; best = a; }
    }
    if (!best) return null; chest(best, to).sub(camera.position); const far = to.length(), end = trace(camera.position, to.normalize(), far); return end && (end.kind === 'wall' || end.kind === 'ground') ? null : best;
  }
  function assist(dt) {
    if (!touch()) { mark = null; state.steady = 1; return; }
    seek -= dt; if (seek <= 0 || mark && (mark.down || mark.body || mark.hidden)) { seek = .12; const was = mark; mark = loading > 0 ? null : find(GUNS[now].range); if (mark !== was) { $('aim').classList.toggle('on', !!mark); $('aim').classList.toggle('foe', !!mark?.hostile); } }
    state.steady = mark ? .5 : 1; if (!mark) return;
    const s = swingTo(mark), off = Math.hypot(s.dx, s.dy), pull = 1 - Math.exp(-dt * (held ? 9 : 3.2) * (mark.hostile ? 1 : .5)); if (off > wide(mark) * 1.6 + .5 / s.far) { seek = 0; return; }
    state.yaw += s.dx * pull; state.pitch = Math.max(-1.27, Math.min(1.5, state.pitch + s.dy * pull));
  }
  function aimed() {
    camera.getWorldDirection(line); if (!mark || !touch()) return line;
    const s = swingTo(mark); if (Math.hypot(s.dx, s.dy) < (mark.hostile ? .13 : .06) + .35 / s.far) { chest(mark, line).sub(camera.position).normalize(); } return line;
  }
  function shoot() {
    const g = GUNS[now], people = getCity().life?.people; ammo[now]--; stats.shots++; wait = 1 / g.rate; recoil = 1; glow = .045; play(g.tail + .05, 6500, 260, g.loud, g.low);
    flash.rotation.z = Math.random() * 6; const size = now === 2 ? 1.9 : 1; flash.scale.setScalar(size * (.8 + Math.random() * .5));
    aimed(); const loose = mark && touch() ? .45 : 1;
    for (let i = 0; i < g.pellets; i++) {
      dir.copy(line); side.set(1, 0, 0).applyQuaternion(camera.quaternion); up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      const r = g.spread * loose * Math.sqrt(Math.random()), a = Math.random() * 6.283; dir.addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r).normalize();
      const end = trace(camera.position, dir, g.range); if (!end) continue;
      puff(at, end.kind); if (end.kind === 'person') { if (people.shot(end.a, dir.x, dir.z, g.push)) stats.people++; } else stats[end.kind === 'car' ? 'cars' : end.kind === 'wall' ? 'walls' : 'ground']++;
    }
    if (scare <= 0) { people?.bang(state.x, state.z); scare = .6; }
    state.pitch = Math.min(1.5, state.pitch + g.kick * (loose < 1 ? .5 : 1) * (.7 + Math.random() * .6)); state.yaw += (Math.random() - .5) * g.kick * .7;
    if (!ammo[now]) { loading = g.reload; play(.09, 2600, 900, .12); } hud();
  }
  const fire = on => { held = on; if (on) { again = true; wake(); } }, canvas = document.querySelector('#viewport canvas') || document.querySelector('canvas');
  canvas.addEventListener('pointerdown', e => { if (now >= 0 && e.pointerType === 'mouse' && e.button === 0) fire(true); });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, e => { if (t === 'blur' || e.pointerType === 'mouse') held = false; });
  addEventListener('keydown', e => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.target.tagName === 'INPUT') return;
    if (now >= 0 && e.code === 'Space') { e.preventDefault(); if (!e.repeat) fire(true); return; }
    if (e.repeat || !walking()) return;
    if (e.code === 'KeyT') pick(now + 1); else if (/^Digit[0-3]$/.test(e.code)) pick(+e.code[5] - 1);
  });
  addEventListener('keyup', e => { if (e.code === 'Space') held = false; });
  $('gunBtn').onclick = () => pick(now + 1);
  const b = $('fireBtn'); b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture(e.pointerId); fire(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { held = false; };

  return {
    guns: GUNS, stats, line, pick, fire, hud, also(f) { more = f; }, assist(v) { help = v; }, get mark() { return mark; }, rule(r) { rule = r; if (r) ammo.forEach((_, i) => { ammo[i] = r.clip(i); }); if (now >= 0 && r && !r.has(now)) pick(-1); hud(); }, reload() { if (now < 0 || loading > 0 || ammo[now] === GUNS[now].mag || rule && !rule.spare(now)) return; loading = GUNS[now].reload; play(.09, 2600, 900, .12); hud(); }, get now() { return now; }, get ammo() { return ammo; },
    update(dt) {
      for (const m of puffs) if (m.visible) { const u = m.userData; u.t -= dt; u.v.y -= 9 * dt; m.position.addScaledVector(u.v, dt); m.scale.setScalar(u.s * Math.min(1, u.t * 4)); if (u.t <= 0) m.visible = false; }
      if (now >= 0 && !walking()) pick(-1);
      root.visible = now >= 0; if (now < 0) return;
      const g = GUNS[now]; wait -= dt; scare -= dt; assist(dt);
      if (loading > 0) { loading -= dt; if (loading <= 0) { ammo[now] = rule ? rule.draw(now, g.mag) : g.mag; if (!ammo[now]) { rule.empty?.(now); pick(-1); return; } play(.07, 3800, 1200, .16); hud(); } }
      else if (held && wait <= 0 && (g.auto || again)) { again = false; shoot(); }
      glow -= dt; recoil = Math.max(0, recoil - dt * (now === 2 ? 3.2 : 9)); swing = Math.max(0, swing - dt * 4);
      flash.visible = glow > 0; flash.position.set(...g.tip);
      const dip = loading > 0 ? Math.sin(Math.PI * Math.min(1, loading / g.reload)) : 0, k = reduced ? 0 : 1, tall = Math.min(1, camera.aspect);      // a narrow phone screen: nearer the middle
      root.quaternion.copy(camera.quaternion); root.position.set(.06 + .13 * tall, -.17 - dip * .16 - swing * .25, -.42 + recoil * .05 * k).applyQuaternion(camera.quaternion).add(camera.position);
      root.rotateX(recoil * .1 * k - dip * .6 - swing * .7); root.rotateY(.05);
    },
  };
}
