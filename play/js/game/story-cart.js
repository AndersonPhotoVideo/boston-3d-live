const { sin, cos, abs, min, max, hypot, atan2, exp, PI, random } = Math;
const near = a => { a = (a + PI) % (PI * 2); return (a < 0 ? a + PI * 2 : a) - PI; }, mix = (a, b, k) => a + (b - a) * k, FAR = 1.1, PIVOT = .55, WIDE = .47;

export const PILE = 25;

export function cartProps(m) {
  const make = m.props.make; if (make.hamper) return;
  const T = m.game.T, tint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  const box = (w, h, d, x, y, z, c, ry = 0) => tint(new T.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z), c), tube = (r, q, l, x, y, z, c) => tint(new T.CylinderGeometry(r, q, l, 12).rotateZ(PI / 2).translate(x, y, z), c), canvas = '#e9e0cb', rail = '#2f6fb5', steel = '#8f979c';
  make.hamper = () => [box(.7, .04, 1.06, 0, .3, 0, '#b9ac92'), ...[-1, 1].flatMap(s => [box(.03, .6, 1.08, s * .35, .6, 0, canvas), box(.72, .6, .03, 0, .6, s * .54, s < 0 ? '#ddd3bb' : canvas), box(.05, .05, 1.14, s * .36, .91, 0, rail), box(.76, .05, .05, 0, .91, s * .55, rail), box(.034, .34, .034, s * .3, .78, .66, steel, 0), box(.034, .034, .16, s * .3, .93, .6, steel)]), box(.7, .045, .045, 0, 1.0, .68, '#22252a'), ...[-.29, .29].flatMap(x => [-.42, .42].flatMap(z => [tube(.075, .075, .06, x, .075, z, '#22252a'), box(.035, .2, .035, x, .2, z, steel)])), box(.36, .2, .012, 0, .64, -.558, rail), box(.26, .03, .014, 0, .68, -.56, '#ffffff'), box(.26, .03, .014, 0, .61, -.56, '#ffffff')];
  make.bundle = () => brick(box, 0, 0, 0, 0, 0); make.goldbundle = () => brick(box, 0, 0, 0, 1, 0); make.maple = () => [box(.3, .13, .32, 0, .065, 0, '#e9d9ea'), box(.31, .132, .09, 0, .066, 0, '#d8232a'), box(.09, .136, .08, 0, .068, 0, '#ffffff')];
  make.flap = () => [box(1.36, .06, .06, .68, .96, 0, '#c9cccb'), box(1.36, .06, .06, .68, .3, 0, '#c9cccb'), box(1.3, .6, .02, .68, .63, 0, '#8fc3c9'), box(.08, 1.1, .08, 0, .55, 0, '#5c6469'), box(.34, .16, .03, .72, .64, 0, '#b8322b')];
  make.roller = () => Array.from({ length: 9 }, (_, i) => box(i % 2 ? .07 : .06, .31, 4.5, 0, .155 + i * .31, 0, i ? i % 2 ? '#8d959b' : '#7a8288' : '#f2c230'));
  make.bill ||= () => [box(.34, .012, .15, 0, 0, 0, '#7fb069'), box(.1, .014, .1, 0, 0, 0, '#dfe8cf')];
  make.quarter = () => [tint(new T.CylinderGeometry(.045, .045, .012, 10), '#d5dadd')]; make.plank = () => [box(.6, .04, .12, 0, 0, 0, '#a8743a')];
  make.beacon = () => [tint(new T.CylinderGeometry(.13, .15, .2, 12).translate(0, 0, 0), '#ff3b30')];
  make.pile = () => Array.from({ length: PILE }, (_, i) => { const lay = Math.floor(i / 6), q = i % 6; return brick(box, (q % 2 - .5) * .31 + (i * 7 % 5 - 2) * .012, .33 + lay * .135, (Math.floor(q / 2) - 1) * .335 + (i * 3 % 5 - 2) * .008, 0, (i * 5 % 7 - 3) * .05); }).flat();
}
function brick(box, x, y, z, gold, turn) { return [box(.29, .12, .31, x, y + .06, z, gold ? '#8fb86f' : ['#7fa46e', '#74996a', '#88ad74'][Math.round(abs(x * 40 + z * 30)) % 3], turn), box(.3, .124, .07, x, y + .061, z, gold ? '#ffc42e' : '#f4efe0', turn)]; }

export function createCart(m, h, [x, z], yaw = 0, { load = 0 } = {}) {
  const G = m.game, S = G.state, I = G.host.inside, T = h.turn, C = cos(T), N = sin(T), prop = m.props.put('hamper', h.at(x, z), { yaw: yaw + T }), pile = m.props.put('pile', h.at(x, z), { yaw: yaw + T }), geo = pile.mesh.geometry, each = geo.attributes.position.count / PILE;
  const player = G.mods.cast.player, stage = () => I.on?.stage; let a = yaw, w = 0, vx = 0, vz = 0, held = false, count = 0, idle = 9, touched = 0, seen = S.yaw, bumped = 0, jolt = 0, phase = 0, squeak = 0, gone = false, at = [x, z];
  const cart = {
    get at() { return at; }, get spot() { return h.at(...at); }, get yaw() { return a; }, get held() { return held; }, get speed() { return hypot(vx, vz); }, get still() { return idle; }, get weight() { return count / PILE; }, get noise() { return held ? max(0, min(1, (hypot(vx, vz) - mix(2.25, 1.95, count / PILE)) / .4)) : 0; }, onCrash: null, folk: [], drive: null, glued: false, prop,
    set count(n) { count = max(0, min(PILE, n)); geo.setDrawRange(0, Math.round(count) * each); pile.mesh.visible = count > 0; player.body.load = count / PILE; }, get count() { return count; },
    place(p, turn) { at = p; a = turn; vx = vz = w = 0; draw(0); }, mine: () => [at[0] - sin(a) * FAR, at[1] + cos(a) * FAR],
    stand() { const [px, pz] = cart.mine(), p = h.at(px, pz); Object.assign(I.feet, { x: px, z: pz }); Object.assign(S, { x: p.x, z: p.z, yaw: a + T, pitch: -.12 }); seen = S.yaw; },
    grab() { if (held) return; held = true; const [px, pz] = h.mine(); a = atan2(at[0] - px, -(at[1] - pz)); if (hypot(at[0] - px, at[1] - pz) > FAR + .25 || !free(at[0], at[1])) cart.stand(); vx = vz = w = idle = 0; at = [px + sin(a) * FAR, pz - cos(a) * FAR]; G.host.walker.show(true); S.push = push; S.aimed = a + T; player.hold = 'push'; player.locked = true; seen = S.yaw; m.sfx('door', { vol: .25, rate: 1.7 }); },
    drop() { if (!held) return; held = false; vx = vz = w = 0; release(); }, free() { if (gone) return; gone = true; cart.drop(); G.host.walker.show(false); off(); prop.free(); pile.free(); geo.setDrawRange(0, Infinity); squeakOff(); },
    knock(k) { vx *= k; vz *= k; },
  };
  function release() { if (S.push === push) S.push = null; player.hold = null; player.locked = false; player.body.haste = 0; }
  const free = (px, pz) => { const s = stage(), y = s?.height(px, pz, I.feet.y); return s && y !== null && !!s.clear(px, pz, y, .1); };
  function solid(cx, cz) {
    let [x, z] = stage().clear(cx, cz, I.feet.y, WIDE) || at; let who = null;
    for (const f of cart.folk) { const g = f.a || f; if (g.body || g.down || g.freed) continue; const p = h.room(g), dx = x - p[0], dz = z - p[1], d = hypot(dx, dz) || .01, r = WIDE + .3; if (d < r) { x += dx / d * (r - d); z += dz / d * (r - d); who = f; } }
    return [x, z, who];
  }
  function push(ix, iz, dt) {
    if (!stage()) { cart.drop(); return [0, 0]; }
    if (cart.drive) return cart.drive(ix, iz, dt);
    const load = count / PILE, rx = ix * C + iz * N, rz = iz * C - ix * N, want = cart.glued ? 0 : hypot(rx, rz), fx = sin(a), fz = -cos(a); let u = vx * fx + vz * fz, l = vx * -fz + vz * fx, goal = 0, spin = 0, rate = mix(2.4, .95, load);
    touched = abs(near(S.yaw - seen)) > .0015 ? .9 : touched - dt;
    if (want > .1) {
      const to = atan2(rx, -rz), off = near(to - a), back = abs(near(to - (S.yaw - T))) > 2.3, k = min(1, want / 1.82), rush = max(0, (want - 1.82) / 2.03);
      if (back) { goal = u > .25 ? 0 : -.85 * k; rate = u > .25 ? mix(3.4, 1.5, load) : 2; }
      else { spin = max(-1, min(1, off * 2.6)) * mix(2.1, 1.15, load) * (1 - .3 * min(1, abs(u) / 3)); goal = (1.7 * k + (mix(3.15, 2.35, load) - 1.7) * rush) * max(.12, cos(min(1.45, abs(off)))); rate = goal > u ? mix(2.9, 1.2, load) : mix(2.2, .8, load); }
    } else rate = mix(1.7, .62, load);
    u += max(-rate * dt, min(rate * dt, goal - u)); w += (spin - w) * (1 - exp(-dt * 7)); l *= exp(-dt * mix(7.5, 2.5, load)); vx = fx * u - fz * l; vz = fz * u + fx * l;
    const b = a + w * dt, me = h.mine(); let mx = me[0] + vx * dt + PIVOT * (sin(a) - sin(b)), mz = me[1] + vz * dt - PIVOT * (cos(a) - cos(b)), n = b, c = solid(mx + sin(n) * FAR, mz - cos(n) * FAR), px = c[0] - mx - sin(n) * FAR, pz = c[1] - mz + cos(n) * FAR, d = hypot(px, pz);
    if (d > 1e-4) {
      const nx = px / d, nz = pz / d, hit = -(vx * nx + vz * nz); mx += px; mz += pz; if (hit > 0) { vx += nx * hit * 1.12; vz += nz * hit * 1.12; } n += max(-.035, min(.035, (nx * -fz + nz * fx) * d * 1.6)); w *= .6;
      if (hit > 1.15 && bumped <= 0) { bumped = 1.1; jolt = min(1, hit / 2.4); m.sfx('crash', { vol: .3 + .3 * jolt, rate: 1.25 }); navigator.vibrate?.(30); cart.onCrash?.(hit, c[2]); }
    }
    bumped -= dt; a = near(n); S.aimed = a + T; idle = hypot(vx, vz) < .12 ? idle + dt : 0;
    if (touched <= 0 && want > .1 && u > -.05) { S.yaw += near(a + T - S.yaw) * (1 - exp(-dt * 2.1)); S.pitch += (-.13 - S.pitch) * (1 - exp(-dt * 1.2)); } seen = S.yaw;
    player.body.haste = max(0, min(1, (u - 1.6) / 1.4)); const ox = (mx - me[0]) / dt, oz = (mz - me[1]) / dt; return [ox * C - oz * N, ox * N + oz * C];
  }
  function draw(dt) {
    if (stage() && (held || cart.drive)) { const p = h.mine(); if (cart.drive) { if (dt > 0) { vx = (p[0] - at[0]) / dt; vz = (p[1] - at[1]) / dt; } at = p; } else at = [p[0] + sin(a) * FAR, p[1] - cos(a) * FAR]; } const s = h.at(...at), v = hypot(vx, vz); phase += v * dt * 9; jolt *= exp(-dt * 6);
    for (const o of [prop, pile]) { o.move(s, a + T); o.mesh.position.y += abs(sin(phase * 2.3)) * .006 * min(1, v) + jolt * .05; o.mesh.rotation.z = (cart.tilt || 0) + sin(phase) * .006 * min(1, v) + jolt * .08 * sin(phase * 9); o.mesh.rotation.x = cart.pitch || 0; }
    const q = cart.noise; if (q > .05 && (squeak -= dt * (1 + v * .5)) <= 0) { squeak = .42; m.sfx('squeak', { vol: .12 + .3 * q, rate: 1.05 - .2 * count / PILE + random() * .08 }); }
    roll?.vol?.(held || cart.drive ? min(.5, v * .13) * (1 + count / PILE) : 0);
  }
  const roll = m.snd?.loop?.('trolley', { vol: 0 }), squeakOff = () => roll?.stop?.(); const off = m.each(draw); cart.count = load; prop.mesh.rotation.order = pile.mesh.rotation.order = 'YXZ'; draw(0); return m.own(cart);
}
