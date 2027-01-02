import { drawSteps, HEAD_TEXELS, KID, footing } from './life/people-draw.js';
import { feet, step, pose, steer, BONES } from './life/people-motion.js';
import { gear, wear } from './inside/gear.js';
import { createLead } from './life/lead-rig.js';

const TAU = Math.PI * 2, { sin, cos, min, max, hypot, atan2 } = Math;
const near = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };
const arm = () => ({ k: 0, x: .1, y: -.1, z: -.2, out: .5 });
const CHEST = BONES.indexOf('chest'), FIGURE = 'm1', EYE = 1.76, BOX = new URLSearchParams(location.search).get('lead') === 'box';

export function createWalker(T, { scene, state, mobile, getCity, reduced, wire, link }) {
  const button = document.getElementById('viewBtn');
  let third = BOX || (localStorage.getItem('boston.third2') || (/[?&]game=off/.test(location.search) || navigator.webdriver && !/[?&]game=/.test(location.search) ? 'off' : 'on')) === 'on', mix = 0, reach = 0, side = 0, D = null, asked = false, a = null, F = null, home = null, look = null, hat = null, belt = null, box = null, tailor = null, W = null;

  let own = null, forced = false, pilot = null;
  async function load() {
    asked = true;
    try {
      if (BOX) D = box = await (await import('./life/lead-box.js')).createLead(T, { mobile, wire });
      else {
        const g = drawSteps(T, mobile, [1, 0, 0]);
        let r = g.next();
        while (!r.done) r = g.next(await r.value);
        D = r.value;
      }
      const fig = box ? 0 : D.meta.figures.findIndex(f => f.name === FIGURE);
      F = box ? null : D.meta.figures[fig];
      a = { fig, B: box ? null : D.bodies[fig], size: 1.05, x: 0, y: 0, z: 0, h: 0, v: 0, gv: 0, wh: 0, ph: 0, still: 1, held: 1, steps: 0, t: 0, seed: 1.3, lean: 0, crouch: 0, look: 0, nod: 0, chest: 0,
        fx: [0, 0], fz: [0, 0], fh: [0, 0], fy: [0, 0], nx: [0, 0], nz: [0, 0], nh: [0, 0], ny: [0, 0], up: [0, 0],
        swing: 1, bend: .1, wide: .01, stride: 1, foot: 1, toe: .09, sway: .9, fine: !box, sit: 0, seat: .45, hurt: 0, armL: arm(), armR: arm() };
      D.group.name = 'Walker';
      D.group.visible = false;
      scene.add(D.group);
      own = box ? null : await createLead(T, D, 'mack', { mobile, most: 1, fig: FIGURE }).catch(e => (console.warn(e), null)); if (own) { D.group.add(own.group); wire?.(own.group); own.fresh = async list => { for (const m of list) { wire?.(m); await link?.(m); } }; own.torn = () => dress(look); dress(look); }
      home = null; if (look) dress(look);
    } catch (e) { asked = false; console.warn(e); }
  }
  function fit() {
    tailor ||= import('./game/cast-looks.js').then(m => { W = m.dressing(T, D, mobile); D.group.add(W.group); wire?.(W.group); W.want(look || {}); }, e => { tailor = null; console.warn(e); });
    W?.want(look);
  }
  function dress(l) {
    look = l; if (l?.wear && !asked) load(); if (!D || box) return; if (l?.wear) own?.wears(l.wear) ? own.want(l.wear) : fit();
    const fig = max(0, D.meta.figures.findIndex(f => f.name === (l?.fig || FIGURE)));
    F = D.meta.figures[fig]; a.fig = own && F.name === FIGURE && (!l?.wear || l.wear === 'nanamask' || l.wear === 'volunteer' || own.wears(l.wear)) ? D.blank : fig; a.B = D.bodies[fig]; home = null;
    if (hat) { hat.removeFromParent(); hat.geometry.dispose(); hat = null; }
    if (l?.hat) { hat = gear(T, l.hat); hat.frustumCulled = false; D.group.add(hat); }
    if (belt) { belt.removeFromParent(); belt.geometry.dispose(); belt = null; }
    if (l?.belt) { belt = gear(T, l.belt); belt.frustumCulled = false; D.group.add(belt); }
  }
  function set(on) {
    third = on; forced = false;
    localStorage.setItem('boston.third2', on ? 'on' : 'off');
    button.setAttribute('aria-pressed', on);
  }
  button.setAttribute('aria-pressed', third);
  button.onclick = e => { e.currentTarget.blur(); set(!third); };
  addEventListener('keydown', e => {
    if (e.code === 'KeyC' && !e.repeat && !e.metaKey && !e.altKey && !e.ctrlKey && !state.drive && !state.gunner && !state.fly && !state.overview) set(!third);
  });

  let floor = 0;
  const solid = (world, x, y, z) => { const b = world.buildingAt(x, z); return !!b && (b.h ?? 1e9) > y - floor - .2 || !!world.bulk?.(x, z); };
  function clear(world, x, y, z, dx, dy, dz, far, gap) {
    if (world.reach) return max(0, world.reach(x, y, z, dx, dy, dz, far + gap) - gap);
    for (let s = .15; s < far + gap; s += .15) if (solid(world, x + dx * s, y + dy * s, z + dz * s)) return max(0, s - .15 - gap);
    return far;
  }

  function body(dt, y, city) {
    const { x, z } = state, world = city.world;
    const ground = (px, pz) => { const h = city.height(px, pz); return h + world.pavementY(px, pz, y - h); };
    const jump = home !== world || hypot(x - a.x, z - a.z) > 2;
    const vx = jump || !dt ? 0 : (x - a.x) / dt, vz = jump || !dt ? 0 : (z - a.z) / dt, v = hypot(vx, vz);
    a.x = x; a.y = y; a.z = z; a.t += dt;
    if (jump) { home = world; a.h = state.yaw; a.v = 0; if (!box) feet(a, a.B, ground); }
    a.v += (v - a.v) * (1 - Math.exp(-dt * 14));
    const goal = state.going ?? (v > .25 ? atan2(vx, -vz) : a.h);
    if (jump) a.wh = 0; else if (!box) steer(a, goal, dt);
    const going = state.going;
    if (!box) state.face = a.h; state.going = undefined;
    const gaze = near(state.yaw - a.h), lead = near(goal - a.h), away = Math.abs(gaze), to = Math.abs(lead) > .5 ? lead * .7 : gaze * (away > 2.2 ? 0 : away < 1.6 ? 1 : (2.2 - away) / .6);
    a.look += (max(-1, min(1, -to)) - a.look) * (1 - Math.exp(-dt * 6));
    if (box) {
      self.act?.(a, dt);
      box.move(a, dt, vx, vz, { going, aim: state.aim, gaze, floor: ground, look: a.look, first: jump });
      state.face = a.h; state.haul = box.haul;
      return;
    }
    step(a, a.B, dt, vx, vz, ground);
    const d = D.data;
    self.act?.(a, dt);
    pose(a, a.B, d, HEAD_TEXELS * 4); a.ctl = own && self.hero ? self.hero.control(a, vx, vz) : null; a.dye = look; a.hat = !!hat;
    if (own) { if (a.fig === D.blank) own.add(a, d, HEAD_TEXELS * 4, dt); own.flush(); }
    d[0] = a.x; d[1] = a.y; d[2] = a.z; d[3] = a.size; d[4] = a.fig; d[5] = look?.top || 0; d[6] = look?.low || 0; d[7] = look?.hair || 0;
    d[8] = 1; d[9] = d[5] ? F.lum[0] : 0; d[10] = d[6] ? F.lum[1] : 0; d[11] = d[7] ? F.lum[2] : 0; if (hat) wear(hat, a, d, HEAD_TEXELS * 4, F.joints); if (belt) wear(belt, a, d, HEAD_TEXELS * 4, F.joints, CHEST);
    d[12] = F.joints[39]; d[13] = F.joints[41] - .06; d[14] = F.joints[51]; d[15] = 0; d[KID.vest] = look?.wear === 'volunteer' ? F.joints[16] : 0; footing(a, d, 0, F.joints, ground, true, a.fig === D.blank ? .02 : 0, world.lawn);
    D.flush([1, 0, 0]); if (W) { if (look?.wear && !(a.fig === D.blank && own.wears(look.wear))) W.show(look, null, 0); W.flush(); }
  }

  const self = {
    act: null, get hero() { return own && a?.fig === D?.blank ? pilot : null; }, set hero(v) { pilot = v; }, hand() { return own?.bone(a, 'RightHand'); }, bone(n) { return own && a?.fig === D?.blank ? own.bone(a, n) : null; }, get grip() { return own?.head.grip; }, can(n) { return !!own && a?.fig === D?.blank && !!own.moves?.has(n); }, show(v) { forced = v; },
    get third() { return third; }, set, dress, get look() { return look; }, get body() { return a; }, get mix() { return mix; }, get lead() { return box; },
    update(dt, camera, y) {
      const walking = !state.fly && !state.drive && !state.overview && !state.gunner, on = (third || forced) && walking && (!document.body.classList.contains('armed') || !D || !!self.hero);
      if (on && !asked) load();
      const to = on && D ? 1 : 0; state.heft = to;
      mix = !walking ? 0 : reduced ? to : max(0, min(1, mix + (to ? 1 : -1) * dt * 3.2));
      if (!D) return;
      W?.clear(); const coat = a?.fig === D.blank && !!own?.wears(look?.wear), sewn = coat || !!(W && look?.wear && !W.waiting); for (const g of [hat, belt]) if (g) g.visible = !sewn;
      if (!mix) { if (camera.zoom !== 1) { camera.zoom = 1; camera.updateProjectionMatrix(); } D.group.visible = false; home = null; state.haul = undefined; return; }
      const city = getCity(), world = city.world, k = mix * mix * (3 - 2 * mix);
      floor = y; const shot = self.hero?.cam; y += state.hop || 0;
      body(dt, y, city);
      const { x, z, yaw, pitch } = state, tall = min(1, camera.aspect), rx = cos(yaw), rz = sin(yaw);
      const wide = clear(world, x, y + 1.5, z, rx, 0, rz, (shot?.side ?? .46) * (shot && tall < 1 ? .75 : tall), .25);
      side += (wide - side) * (wide < side ? 1 : 1 - Math.exp(-dt * 5));
      const fx = sin(yaw) * cos(pitch), fy = sin(pitch), fz = -cos(yaw) * cos(pitch), px = x + rx * side * k, pz = z + rz * side * k, py = y + EYE + ((shot?.tall || 0) - .12) * k;
      let far = (tall < 1 ? .95 : 1) * (shot?.far ?? 3.9) * k; const zoom = shot ? 1 + (shot.zoom - 1) * k : 1; if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
      far = clear(world, px, py, pz, -fx, -fy, -fz, far, .22);
      if (fy > 0) far = min(far, (py - y - .35) / fy);
      reach = far < reach ? far : reach + (far - reach) * (1 - Math.exp(-dt * 5));
      if (mix < 1) reach = far;
      camera.position.set(px - fx * reach, py - fy * reach + .22 * k * min(1, reach), pz - fz * reach);
      const low = world.reach ? y + .25 : city.height(camera.position.x, camera.position.z) + .3;
      if (camera.position.y < low) camera.position.y = low;
      D.group.visible = reach > .75; self.reach = reach;
    },
  };
  return self;
}
