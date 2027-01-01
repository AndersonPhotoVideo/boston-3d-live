const { sin, cos, atan2, hypot, min, max, exp, random, PI } = Math;

export function chopper(G, merge) {
  const { T } = G;
  const box = new T.BoxGeometry(1, 1, 1), ball = new T.SphereGeometry(1, 18, 12), tube = new T.CylinderGeometry(1, 1, 1, 10), g = new T.Group(); g.name = 'Air One'; g.rotation.order = 'YXZ';
  const dark = '#1d2a44', pale = '#e9edf2', mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .1 });
  const hull = new T.Mesh(merge([
    { g: ball, size: [1.05, 1.05, 2.1], ink: dark }, { g: ball, at: [0, .12, -.75], size: [.92, .84, 1.35], ink: '#0b1118' }, { g: box, at: [0, -.15, .2], size: [2.14, .22, 2.6], ink: pale },
    { g: tube, at: [0, .3, 3.6], turn: [PI / 2, 0, 0], size: [.22, 4.4, .22], ink: dark }, { g: box, at: [0, .95, 5.6], size: [.12, 1.5, .8], ink: pale }, { g: box, at: [0, .35, 5.2], size: [1.9, .08, .5], ink: dark },
    { g: tube, at: [0, 1.25, .1], size: [.16, .7, .16], ink: '#2b2f36' }, { g: box, at: [0, .98, .5], size: [.9, .4, 1.6], ink: dark },
    ...[-1, 1].flatMap(s => [{ g: tube, at: [s * .95, -1.35, -.1], turn: [PI / 2, 0, 0], size: [.07, 3.6, .07], ink: '#8a9098' }, { g: tube, at: [s * .8, -1.05, -.8], turn: [0, 0, s * .4], size: [.05, .8, .05], ink: '#8a9098' }, { g: tube, at: [s * .8, -1.05, .7], turn: [0, 0, s * .4], size: [.05, .8, .05], ink: '#8a9098' }]),
    { g: tube, at: [0, -1.05, -1.3], size: [.3, .4, .3], ink: '#444b55' },
  ]), mat);
  const blade = new T.MeshBasicMaterial({ color: '#15181d', transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false }), top = new T.Group(); for (let i = 0; i < 2; i++) { const b = new T.Mesh(new T.BoxGeometry(9.6, .04, .3), blade); b.rotation.y = i * PI / 2; top.add(b); } top.position.set(0, 1.62, .1);
  const disc = new T.Mesh(new T.CircleGeometry(4.8, 28).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#2b3038', transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false })); disc.position.copy(top.position);
  const tail = new T.Mesh(new T.CircleGeometry(.75, 16).rotateY(PI / 2), disc.material); tail.position.set(.2, .7, 5.7);
  const blink = [-1, 1].map(s => { const m = new T.Mesh(new T.SphereGeometry(.13, 8, 6), new T.MeshBasicMaterial({ color: s < 0 ? '#ff2a1f' : '#2a6bff' })); m.position.set(s * 1.05, -.1, .2); return m; });
  g.add(hull, top, disc, tail, ...blink); g.scale.setScalar(1.15); G.light.wire?.(g);
  return { g, top, tail, blink, mat };
}

export function createAir(G, kit, law) {
  const { T, scene } = G; let rig = null, on = false, leaving = false, x = 0, z = 0, y = 60, vx = 0, vz = 0, bx = 0, bz = 0, fuel = 0, rest = 0, looked = 0, sees = false, noise = null, t = 0, wander = null, head = 0;

  function build() {
    const { g, top, tail, blink } = chopper(G, kit.merge);
    const fade = document.createElement('canvas'); fade.width = 4; fade.height = 64; { const p = fade.getContext('2d'), f = p.createLinearGradient(0, 0, 0, 64); f.addColorStop(0, '#fff'); f.addColorStop(.4, '#555'); f.addColorStop(1, '#0a0a0a'); p.fillStyle = f; p.fillRect(0, 0, 4, 64); }
    const glow = document.createElement('canvas'); glow.width = glow.height = 128; { const p = glow.getContext('2d'), f = p.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, '#fff'); f.addColorStop(.62, '#c9c9c9'); f.addColorStop(.8, '#4a4a4a'); f.addColorStop(1, '#000'); p.fillStyle = f; p.fillRect(0, 0, 128, 128); }
    const beam = new T.Mesh(new T.CylinderGeometry(.09, 1, 1, 28, 1, true).translate(0, -.5, 0), new T.MeshBasicMaterial({ color: '#dfeaff', alphaMap: new T.CanvasTexture(fade), transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }));
    const pool = new T.Mesh(new T.CircleGeometry(1, 32).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#eaf1ff', alphaMap: new T.CanvasTexture(glow), transparent: true, opacity: .4, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }));
    beam.frustumCulled = pool.frustumCulled = false; beam.name = 'Air One: beam'; pool.name = 'Air One: pool'; beam.renderOrder = 5; pool.renderOrder = 3; scene.add(g, beam, pool); return { g, top, tail, blink, beam, pool };
  }
  const show = v => { if (rig) rig.g.visible = rig.beam.visible = rig.pool.visible = v; };
  function start() { if (on || rest > 0) return; rig ||= build(); on = true; leaving = false; fuel = 48 + random() * 10; const a = random() * PI * 2; x = G.me.x + sin(a) * 210; z = G.me.z - cos(a) * 210; y = 78; vx = vz = 0; bx = x; bz = z; sees = false; show(true); noise = G.mods.sound?.loop?.('chopper', { at: G.there(x, z), vol: .9 }) || null; law.radio('chopper', 3); }
  function gone() { on = false; leaving = false; sees = false; show(false); noise?.stop?.(); noise = null; }
  function stop(now) { if (!on) return; if (now) gone(); else leaving = true; }
  const up = new T.Vector3(0, -1, 0), dir = new T.Vector3();

  function update(dt) {
    rest = max(0, rest - dt); if (!on) return; t += dt; fuel -= dt; const m = G.me; let tx, tz;
    if (!leaving && hypot(x - m.x, z - m.z) > 420) { const a = random() * PI * 2; bx = x = m.x + sin(a) * 210; bz = z = m.z - cos(a) * 210; vx = vz = 0; }
    if (fuel < 0 && !leaving) { leaving = true; rest = 40; law.radio('fuel', 2); }
    if (leaving) { const a = atan2(x - m.x, -(z - m.z)); tx = x + sin(a) * 90; tz = z - cos(a) * 90; if (hypot(x - m.x, z - m.z) > 260) { gone(); return; } }
    else {
      const c = law.phase === 'search' && law.last ? G.here(law.last) : m, a = t * .16; if (law.phase === 'search') { if (!wander || (wander.t -= dt) < 0) { const q = random() * PI * 2, r = random() * law.radius * .8; wander = { t: 2.5 + random() * 2, x: sin(q) * r, z: cos(q) * r }; } } else wander = null;
      tx = c.x + sin(a) * 34 + (law.phase === 'chase' ? sin(m.yaw) * m.speed * 1.2 : 0); tz = c.z - cos(a) * 34 - (law.phase === 'chase' ? cos(m.yaw) * m.speed * 1.2 : 0);
      const gx = sees || law.phase === 'chase' ? m.x + sin(t * 1.9) * 2.4 : c.x + (wander?.x || 0), gz = sees || law.phase === 'chase' ? m.z + cos(t * 1.4) * 2.4 : c.z + (wander?.z || 0), dx = gx - bx, dz = gz - bz, d = hypot(dx, dz), v = min(d * 2.6, sees ? 34 : 20) * dt; if (d > .01) { bx += dx / d * min(d, v); bz += dz / d * min(d, v); }
    }
    const ax = max(-14, min(14, (tx - x) * .5 - vx * .9)), az = max(-14, min(14, (tz - z) * .5 - vz * .9)); vx += ax * dt; vz += az * dt; const v = hypot(vx, vz), top = leaving ? 34 : 30; if (v > top) { vx *= top / v; vz *= top / v; } x += vx * dt; z += vz * dt;
    if (leaving) { bx += (x - bx) * min(1, dt * 2); bz += (z - bz) * min(1, dt * 2); }
    const floor = G.ground(x, z), roof = G.city.world.buildingAt(x, z)?.h || 0; y += (max(floor + 46, roof + 22) + sin(t * .7) * 2 + (leaving ? 30 : 0) - y) * (1 - exp(-dt * .9));
    if ((looked -= dt) < 0) { looked = .2; const was = sees; sees = !leaving && !m.inside && hypot(bx - m.x, bz - m.z) < 8 && open(); if (sees && !was && law.phase === 'search') law.radio('chopseen', 4); }
    head += Math.atan2(sin((v > 3 ? atan2(vx, -vz) : head) - head), cos((v > 3 ? atan2(vx, -vz) : head) - head)) * min(1, dt * 1.6);
    const c = cos(head), s = sin(head); rig.g.position.set(x, y, z); rig.g.rotation.set(-(ax * s - az * c) * .022, -head, -(ax * c + az * s) * .02); rig.top.rotation.y = t * 31; rig.tail.rotation.x = t * 40; rig.blink[0].visible = t % 1 < .5; rig.blink[1].visible = t % 1 >= .5;
    const gy = G.ground(bx, bz), night = G.host.tod?.mode === 'night' ? 1 : G.host.tod?.mode === 'golden' ? .7 : .42, sy = y - 1.3; dir.set(bx - x, gy - sy, bz - z); const l = dir.length(); rig.beam.position.set(x, sy, z); rig.beam.quaternion.setFromUnitVectors(up, dir.normalize()); rig.beam.scale.set(6.4, l, 6.4); rig.beam.material.opacity = .13 * night; rig.pool.position.set(bx, gy + .12, bz); rig.pool.scale.setScalar(7); rig.pool.material.opacity = .55 * night;
    noise?.move?.(G.there(x, z));
  }
  function open() { const m = G.me, w = G.city.world, d = hypot(x - m.x, z - m.z), rise = (y - m.y) / (d || 1); for (let q = 3; q < d; q += 4) { const b = w.buildingAt(m.x + (x - m.x) * q / d, m.z + (z - m.z) * q / d); if (b && b.h > m.y + 1 + rise * q) return false; } return true; }
  G.on('home', ({ move, turn }) => { if (!on) return; [x, z] = move(x, z); [bx, bz] = move(bx, bz); const c = cos(turn), s = sin(turn), q = vx * c - vz * s; vz = vx * s + vz * c; vx = q; head += turn; });
  return { start, stop, update, reset() { rest = 0; }, get on() { return on; }, get sees() { return on && sees; }, get spot() { return on ? G.there(x, z) : null; }, get beam() { return on ? G.there(bx, bz) : null; }, get y() { return y; } };
}
