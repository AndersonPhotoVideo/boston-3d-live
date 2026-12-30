import { ROOM } from '../life/people-draw.js';
const { sin, cos, min, max, hypot, PI } = Math;
const smooth = k => k * k * (3 - 2 * k), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function createCut(G, kit) {
  const { T, camera } = G, eye = new T.Vector3(), aim = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  let live = null, held = 0, skip = null, shake = 0, base = 0, lit = 0;
  const LAMP = { night: [1.7, .2], sunset: [1.5, .22] }, fill = G.scene.children.find(o => o.isHemisphereLight); let room = 0;
  function glow(on) {
    if (!on) { if (lit && fill?.intensity === lit) fill.intensity = base; if (lit) ROOM.value = room; lit = 0; return; }
    const [gain, own] = LAMP[G.host.tod?.mode] || [1.25, .14]; if (!lit) room = ROOM.value; ROOM.value = max(room, own);
    if (fill && fill.intensity !== lit) { base = fill.intensity; fill.intensity = lit = base * gain; }
  }
  function calm(first) {
    const s = G.life?.traffic?.sim, f = live?.frame; if (!s?.list || !f) return;
    for (let i = s.list.length - 1; i >= 0; i--) { const c = s.list[i], d = hypot(c.x - f.x, c.z - f.z); if (first && d < 17) s.take?.(c); else if (d < 60) c.v = c.a = 0; }
  }

  const frameOf = (spot, yaw = 0) => { const h = G.here(spot); return { x: h.x, z: h.z, y: kit.floor(h.x, h.z), yaw: yaw + h.turn }; };
  const local = (f, r, u, d, out) => out.set(f.x + cos(f.yaw) * r + sin(f.yaw) * d, f.y + u, f.z + sin(f.yaw) * r - cos(f.yaw) * d);
  function spotOf(p, out) {
    if (p.on) { const t = p.on, tall = t.kind === 'person' && t.height ? t.height / 1.75 : 1, f = frameOf(t.spot, p.flat ? 0 : t.yaw || 0); if (t.y != null && t.high) f.y += t.y; return local(f, p.r || 0, (p.u ?? 1.5) * tall, p.f || 0, out); }
    return local(live.frame, p[0], p[1], p[2], out);
  }
  const mix = (p, q, k, out) => { spotOf(p, out); if (q) out.lerp(spotOf(q, b), k); return out; };

  const crowd = () => G.mods.cast?.actors || G.mods.cast?.all || [];
  function path(ex, ey, ez) {
    const w = G.city.world, dx = ex - aim.x, dy = ey - aim.y, dz = ez - aim.z, far = hypot(dx, dz), n = Math.ceil(far / .4) || 1, floor = live.frame.y; let good = 0;
    for (let i = 1; i <= n; i++) {
      const k = i / n, x = aim.x + dx * k, z = aim.z + dz * k, y = aim.y + dy * k, h = w.buildingAt(x, z);
      if (h && (h.minH || 0) < y - floor + .3 && (h.h ?? 99) > y - floor - .4) return good * .5;
      if (y < floor + 1.9 && k * far > .75 && w.collide(x, z, .22).hit) return good * .6;
      if (y < floor + 2.1 && k * far > .75) for (const p of crowd()) { if (p.freed || p.hidden || p.x === undefined) continue; if ((p.x - x) ** 2 + (p.z - z) ** 2 < .3 && (p.x - aim.x) ** 2 + (p.z - aim.z) ** 2 > .4) return good * .7; }
      good = k;
    }
    return 1;
  }
  function aimAt(s, e) { if (s.pos) s.pos(e, eye, live.frame, e * (s.t || 3)); else mix(s.from, s.to, e, eye); if (s.aim) s.aim(aim, e); else mix(s.look, s.lookTo, e, aim); }
  const probe = new T.Vector3();
  function indoorPath(x, y, z) {
    const factor = kit.room().ray(aim, probe.set(x,y,z));
    const dx=x-aim.x,dz=z-aim.z,len=dx*dx+dz*dz;
    if(len<.01)return factor;
    let score=factor;
    for(const actor of crowd()){
      if(actor.hidden || actor.freed || !actor.indoors || actor.body)continue;
      const u=actor.x-aim.x,v=actor.z-aim.z;
      if(u*u+v*v<.13)continue;
      const k=clamp((dx*u+dz*v)/len,0,1);
      if(k<.05 || aim.y+(y-aim.y)*k>actor.y+(actor.height||1.8)+.08)continue;
      const r=hypot(u-k*dx,v-k*dz);
      if(r<.48)score=min(score,.15+r*1.4);
    }
    return score;
  }
  function scout(s) {
    s.swing = 0; if (s.free || s.pan || kit.room() && !G.state.pinRoom) return; let top = -1;
    const probePath = kit.room() ? indoorPath : path;
    for (const q of [0, .4, -.4, .8, -.8, 1.25, -1.25, 1.8, -1.8, 2.5, -2.5, PI]) {
      let v = 1; for (const e of [0, .5, 1]) { aimAt(s, e); const dx = eye.x - aim.x, dz = eye.z - aim.z, c = cos(q), n = sin(q); v = min(v, probePath(aim.x + dx * c - dz * n, eye.y, aim.z + dx * n + dz * c)); if (v <= top) break; }
      if (v > top + .02) { top = v; s.swing = q; } if (v === 1) break;
    }
  }

  function clear() {
    if (kit.room()) { const k = kit.room().ray(aim, eye); if (k < 1) eye.lerpVectors(aim, eye, max(.15, k - .08)); return; }
    const w = G.city.world, dx = eye.x - aim.x, dy = eye.y - aim.y, dz = eye.z - aim.z, far = hypot(dx, dz), n = Math.ceil(far / .5);
    let last = 1, free = true;
    for (let i = 1; i <= n; i++) {
      const k = i / n, x = aim.x + dx * k, z = aim.z + dz * k, y = aim.y + dy * k, h = w.buildingAt(x, z);
      if (h && (h.minH || 0) < y - G.ground(x, z) + .3 && (h.h ?? 99) > y - G.ground(x, z) - .4) { free = false; break; }
      last = k;
    }
    if (!free) { const k = max(.12, last - .6 / max(far, 1)); eye.set(aim.x + dx * k, aim.y + dy * k + (1 - k) * .4, aim.z + dz * k); }
    const low = G.ground(eye.x, eye.z) + .35; if (eye.y < low && low < live.frame.y + 2) eye.y = low;
  }

  function lens(cam, dt) {
    if (!live) return;
    const s = live.shot;
    if (s) {
      live.t += dt; const k = clamp(live.t / s.t, 0, 1), e = s.linear ? k : smooth(k), drift = max(0, live.t - s.t) * .012;
      if (s.swing === undefined) scout(s);
      if (s.pos) s.pos(e, eye, live.frame, live.t); else mix(s.from, s.to, e, eye);
      if (s.aim) s.aim(aim, e); else mix(s.look, s.lookTo, e, aim);
      if (s.swing) { const dx = eye.x - aim.x, dz = eye.z - aim.z, c = cos(s.swing), n = sin(s.swing); eye.x = aim.x + dx * c - dz * n; eye.z = aim.z + dx * n + dz * c; }
      if (drift && !G.reduced) { eye.x += (aim.x - eye.x) * min(.25, drift); eye.z += (aim.z - eye.z) * min(.25, drift); }
      if (!s.free) clear();
      if (shake > 0 && !G.reduced) { shake = max(0, shake - dt * 1.6); const q = shake * shake * .5; eye.x += sin(live.t * 71) * q; eye.y += sin(live.t * 93) * q; }
      let fov = s.fov || 42; if (s.fovTo) fov += (s.fovTo - fov) * e;
      const tall = cam.aspect < 1; if (tall) fov = min(84, fov * (s.wide ? 1.75 : 1.5)); else if (cam.aspect > 1.9) fov *= .9;
      if (Math.abs(cam.fov - fov) > .02) { cam.fov = fov; cam.updateProjectionMatrix(); }
    }
    cam.position.copy(eye); cam.up.set(0, 1, 0); cam.lookAt(aim); if (s?.roll) cam.rotateZ(s.roll);
  }
  G.lens = lens;
  G.on('home', ({ move, turn }) => {
    if (!live) return;
    [live.frame.x, live.frame.z] = move(live.frame.x, live.frame.z); live.frame.yaw += turn; [eye.x, eye.z] = move(eye.x, eye.z); [aim.x, aim.z] = move(aim.x, aim.z);
  });

  const press = new Set();
  const down = e => { if (live?.canSkip && !e.repeat && (e.type !== 'keydown' || ['Space', 'Enter', 'Escape'].includes(e.code))) press.add(e.code || e.pointerId); };
  const up = e => { press.delete(e.code || e.pointerId); };
  for (const [t, f] of [['pointerdown', down], ['keydown', down], ['pointerup', up], ['pointercancel', up], ['keyup', up]]) addEventListener(t, f, true);
  addEventListener('blur', () => press.clear());
  function ring(v) {
    if (!skip && v <= 0) return;
    if (!skip) {
      skip = document.createElement('div'); skip.id = 'cutSkip'; skip.innerHTML = '<svg viewBox="0 0 40 40" width="26" height="26"><circle cx="20" cy="20" r="16" fill="none" stroke="#fff4" stroke-width="5"/><circle cx="20" cy="20" r="16" fill="none" stroke="#ffd24a" stroke-width="5" stroke-dasharray="101" stroke-dashoffset="101" transform="rotate(-90 20 20)"/></svg><span>Hold to skip</span>';
      skip.style.cssText = 'position:fixed;z-index:60;right:calc(18px + env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));display:flex;gap:8px;align-items:center;color:#fff;font:600 14px/1 system-ui,sans-serif;pointer-events:none;text-shadow:0 1px 3px #000;transition:opacity .15s';
      document.body.append(skip);
    }
    skip.style.opacity = v > 0 ? 1 : 0; skip.querySelectorAll('circle')[1].setAttribute('stroke-dashoffset', 101 * (1 - min(1, v)));
  }

  let me = null; function hide() { const w = me ||= G.scene.getObjectByName('Walker'); if (w && live && !live.showMe) w.visible = false; }

  async function run(where, shots, opts = {}) {
    if (live) return;
    const s = G.state, was = { yaw: s.yaw, pitch: s.pitch, fov: camera.fov, near: camera.near };
    live = { frame: frameOf(where.at || where.spot || where, where.yaw || 0), shot: null, t: 0, canSkip: opts.skip !== false, cut: false, showMe: opts.showMe, need: opts.firm ? 3 : .8 };
    G.held = true; kit.mute?.(); kit.veil?.(true); calm(true); press.clear(); held = 0; shake = 0;
    if (!opts.keepRadio) kit.ui?.bars?.(true);
    G.emit('cut', { on: true, firm: !!opts.firm });
    try {
      for (const shot of shots) {
        if (!shot || live.cut) { if (shot?.must) shot.act?.(); continue; }
        shot.t ||= 3; live.shot = shot; live.t = 0;
        shot.act?.();
        if (shot.music !== undefined) kit.music(shot.music);
        let spoken = !shot.say;
        if (shot.say) kit.line(...shot.say).then(() => spoken = true);
        await kit.until(() => live.cut || (live.t >= shot.t && spoken) || (shot.say && spoken && live.t > .5 && !shot.hold));
      }
    } finally {
      const skipped = live.cut; live = null; kit.veil?.(false); glow(false); G.held = false; ring(0); kit.hush();
      if (!opts.keepRadio) kit.ui?.bars?.(false);
      Object.assign(s, { yaw: opts.face ?? was.yaw, pitch: opts.face != null ? 0 : was.pitch });
      camera.fov = was.fov; camera.near = was.near; camera.updateProjectionMatrix();
      G.emit('cut', { on: false, skipped });
    }
  }

  const S = {
    still: (from, look, o) => ({ from, look, ...o }),
    move: (from, to, look, o) => ({ from, to, look, ...o }),
    orbit: (c, { r = 5, h = 1.6, a = 0, b = 60, ...o } = {}) => ({ look: c, pos(k, out, f) { spotOf(c, out); const base = c.on ? (c.on.yaw || 0) + G.here(c.on.spot).turn : f.yaw, q = base + (a + (b - a) * k) * PI / 180; out.x += sin(q) * r; out.z -= cos(q) * r; out.y += h - (c.u ?? c[1] ?? 1.5); }, ...o }),
    close: (who, { side = 1, d = 1.7, h = 1.62, ...o } = {}) => ({ from: { on: who, r: side * d * .42, u: h, f: d }, to: { on: who, r: side * d * .3, u: h, f: d * .86 }, look: { on: who, u: h - .08 }, fov: 34, t: 2.4, ...o }),
    over: (who, at, { side = 1, h = 1.78, back = 1.5, ...o } = {}) => ({ from: { on: who, r: side * .62, u: h, f: -back }, look: { on: at, u: 1.45 }, fov: 38, t: 2.6, ...o }),
    two: (p, q, { d = 4.2, side = 1, h = 1.5, ...o } = {}) => ({ fov: 36, t: 3, wide: true,
      aim(out) { spotOf({ on: p, u: 1.2 }, out); out.lerp(spotOf({ on: q, u: 1.2 }, b), .5); },
      pos(k, out) { spotOf({ on: p, u: h }, out); spotOf({ on: q, u: h }, a); const dx = a.x - out.x, dz = a.z - out.z, l = hypot(dx, dz) || 1, tall = G.camera.aspect < 1, lean = tall ? .95 : 0, c = cos(lean), n = sin(lean), reach = tall ? max(d * .8, (l / 2 * c + .75) / (Math.tan(min(84, (o.fov || 36) * 1.75) * PI / 360) * G.camera.aspect)) : d + l * .55, s2 = side * reach * (1 - .1 * k); out.set((out.x + a.x) / 2 + (dx / l * n - dz / l * c) * s2, out.y + .1, (out.z + a.z) / 2 + (dz / l * n + dx / l * c) * s2); }, ...o }),
  };

  return {
    run, S, get on() { return !!live; }, stop() { if (live) live.cut = true; }, shake(v = 1) { shake = max(shake, v); G.emit('shake', { size: v }); },
    update(dt) {
      if (!live) return; hide(); glow(true); calm(false);
      held = press.size && live.canSkip ? held + dt : 0; ring(held > .18 ? (held - .18) / (live.need - .18) : 0);
      if (held > live.need) { live.cut = true; press.clear(); }
    },
  };
}
