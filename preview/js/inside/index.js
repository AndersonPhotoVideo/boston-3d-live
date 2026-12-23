import { onTod, tod as clock } from '../night.js';
import { Kit, stamp } from './kit.js';
import { createLook } from './material.js';
import { PLACES } from './places.js';
import { createCrowd } from './crowd.js';
import { ROOM } from '../life/people-draw.js';

const { hypot, max, min, sin, cos, floor, PI } = Math, CELL = 3;
const key = (x, z) => floor(x / CELL) * 65536 + floor(z / CELL);
const within = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

export function buildPlace(module) { const k = new Kit(); module.build(k); return k; }

export function createStage(kit) {
  const floors = new Map(), walls = new Map();
  const put = (map, item, x0, z0, x1, z1) => { for (let x = floor(x0 / CELL); x <= floor(x1 / CELL); x++) for (let z = floor(z0 / CELL); z <= floor(z1 / CELL); z++) { const k = x * 65536 + z; (map.get(k) || map.set(k, []).get(k)).push(item); } };
  for (const f of kit.floors) { const X = f.ring.map(p => p[0]), Z = f.ring.map(p => p[1]); put(floors, f, min(...X), min(...Z), max(...X), max(...Z)); }
  for (const w of kit.walls) put(walls, w, min(w.a[0], w.b[0]) - .5, min(w.a[1], w.b[1]) - .5, max(w.a[0], w.b[0]) + .5, max(w.a[1], w.b[1]) + .5);
  const level = (f, x, z) => { if (f.y1 === undefined) return f.y; const dx = f.b[0] - f.a[0], dz = f.b[1] - f.a[1], t = max(0, min(1, ((x - f.a[0]) * dx + (z - f.a[1]) * dz) / (dx * dx + dz * dz))); return f.y + (f.y1 - f.y) * t; };
  function height(x, z, ref) {
    let best = null;
    for (const f of floors.get(key(x, z)) || []) {
      if (!within(x, z, f.ring) || f.holes?.some(h => within(x, z, h))) continue;
      const y = level(f, x, z);
      if (y <= ref + .55 && (best === null || y > best)) best = y;
    }
    return best;
  }
  function clear(x, z, feet, r) {
    for (let pass = 0; pass < 4; pass++) {
      let hit = false;
      for (const w of walls.get(key(x, z)) || []) {
        if (w.y0 > feet + 1.7 || w.y1 < feet + .3) continue;
        const ux = w.b[0] - w.a[0], uz = w.b[1] - w.a[1], t = max(0, min(1, ((x - w.a[0]) * ux + (z - w.a[1]) * uz) / (ux * ux + uz * uz || 1))), dx = x - w.a[0] - ux * t, dz = z - w.a[1] - uz * t, d = hypot(dx, dz);
        if (d >= r) continue;
        if (d < 1e-5) return null;
        x += dx / d * (r - d + .001); z += dz / d * (r - d + .001); hit = true;
      }
      if (!hit) break;
    }
    return [x, z];
  }
  function move(p, dx, dz, r = .28) {
    const n = max(1, Math.ceil(hypot(dx, dz) / .12));
    for (let i = 0; i < n; i++) {
      const tries = [[dx / n, dz / n], [dx / n, 0], [0, dz / n]]; let ok = false;
      for (const [a, b] of tries) {
        const c = clear(p.x + a, p.z + b, p.y, r); if (!c) continue;
        if (hypot(c[0] - p.x, c[1] - p.z) > .4) continue;
        const y = height(c[0], c[1], p.y);
        if (y === null || y < p.y - .6) continue;
        p.x = c[0]; p.z = c[1]; p.y = y; ok = true; break;
      }
      if (!ok) return;
    }
  }
  function sight(x, y, z, dx, dy, dz, far) {
    for (let s = .1; s < far; s += .1) {
      const px = x + dx * s, py = y + dy * s, pz = z + dz * s;
      for (const w of walls.get(key(px, pz)) || []) {
        if (py < w.y0 || py > w.y1 + .1) continue;
        const ux = w.b[0] - w.a[0], uz = w.b[1] - w.a[1], t = max(0, min(1, ((px - w.a[0]) * ux + (pz - w.a[1]) * uz) / (ux * ux + uz * uz || 1)));
        if (hypot(px - w.a[0] - ux * t, pz - w.a[1] - uz * t) < .2) return max(0, s - .15);
      }
      const y0 = height(px, pz, py + 3), y1 = height(px, pz, py - .56);
      if (y1 === null && y0 !== null && y0 > py - .1 && dy < 0) return max(0, s - .2);
    }
    return far;
  }
  return { height, move, sight, clear };
}

export function createInside(T, { scene, state, camera, renderer, light, mobile, getCity, getLook, onEnter, onLeave, setEye }) {
  const look = createLook(T), crowd = createCrowd(T, { scene, mobile }), built = new Map(), veil = document.createElement('div'), hidden = new Set(), rings = new T.Group();
  veil.id = 'veil'; document.body.append(veil);
  rings.name = 'Doorways'; scene.add(rings);
  const ringShape = new T.TorusGeometry(.62, .035, 8, 40).rotateX(PI / 2), beam = new T.CylinderGeometry(.62, .62, 1.1, 40, 1, true).translate(0, .55, 0);
  const gold = new T.MeshBasicMaterial({ color: 0xffc34d, toneMapped: false }), haze = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float h; void main(){h=position.y/1.1; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h; void main(){gl_FragColor=vec4(vec3(1.,.72,.25)*pow(1.-h,2.)*.34,1.);}' });
  const marker = () => { const g = new T.Group(); g.add(new T.Mesh(ringShape, gold), new T.Mesh(beam, haze)); rings.add(g); return g; };
  let on = null, busy = false, armed = false, ringsFor = null, t = 0, sunWas = null, near = '';
  const feet = { x: 0, y: 0, z: 0 };
  const toCity = (p, q) => { const c = cos(p.turn), s = sin(p.turn); return [p.x + q[0] * c - q[2] * s, p.y + q[1], p.z + q[0] * s + q[2] * c]; };
  const toRoom = (p, x, z) => { const c = cos(p.turn), s = sin(p.turn), dx = x - p.x, dz = z - p.z; return [dx * c + dz * s, dz * c - dx * s]; };
  const fade = shut => new Promise(ok => { veil.classList.toggle('shut', shut); setTimeout(ok, shut ? 230 : 60); });

  async function make(place) {
    if (built.has(place.id)) return built.get(place.id);
    const module = await place.load(), kit = buildPlace(module), group = new T.Group(), mark = stamp(kit);
    group.name = place.label; group.position.set(place.x, place.y, place.z); group.rotation.y = -place.turn;
    let baked = null;
    try {
      const r = await fetch(new URL('../../data/inside/' + place.id + '.bin', import.meta.url));
      if (r.ok) { const b = new Uint8Array(await r.arrayBuffer()), n = b[0], name = new TextDecoder().decode(b.subarray(1, 1 + n)); if (name === mark) baked = b.subarray(1 + n); else console.warn('Light for ' + place.id + ' is out of date', name, mark); }
    } catch (e) { console.warn(e); }
    let at = 0;
    const lightAt = new Map();
    for (const r of kit.rooms) {
      const n = r.p.length / 3; if (!n) continue;
      const g = new T.BufferGeometry(), N = new Int8Array(n * 3), C = new Uint8Array(n * 3), L = new Uint8Array(n * 3), D = new Uint8Array(n * 3), M = new Float32Array(r.k);
      for (let i = 0; i < n * 3; i++) { N[i] = Math.round(r.n[i] * 127); C[i] = Math.round(Math.sqrt(min(1, max(0, r.c[i]))) * 255); }
      if (baked) { L.set(baked.subarray(at, at + n * 3)); D.set(baked.subarray(at + n * 3, at + n * 6)); at += n * 6; }
      else for (let i = 0; i < n; i++) { const y = r.n[i * 3 + 1], v = .30 + .06 * y + .03 * r.n[i * 3]; L[i * 3] = v * 255; L[i * 3 + 1] = v * 246; L[i * 3 + 2] = v * 232; }
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(r.p), 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(r.u), 2));
      g.setAttribute('tone', new T.BufferAttribute(C, 3, true)); g.setAttribute('lamp', new T.BufferAttribute(L, 3, true)); g.setAttribute('day', new T.BufferAttribute(D, 3, true)); g.setAttribute('mat', new T.BufferAttribute(M, 4));
      g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(r.i) : new Uint16Array(r.i), 1));
      const m = new T.Mesh(g, look.room); m.name = r.name; m.matrixAutoUpdate = false; g.computeBoundingSphere(); m.userData.room = true; m.renderOrder = .5; group.add(m);
      lightAt.set(r.name, { p: r.p, n: r.n, L, D });
    }
    const probe = (name, p, n, size) => {
      const r = lightAt.get(name), near = []; if (!r) return [[.6, .6, .6], [0, 0, 0]];
      for (let i = 0; i < r.p.length; i += 3) { if (r.n[i] * n[0] + r.n[i + 1] * n[1] + r.n[i + 2] * n[2] < .8) continue; const d = hypot(r.p[i] - p[0], r.p[i + 1] - p[1], r.p[i + 2] - p[2]); if (d < size + .5) near.push([r.L[i] + r.D[i], i]); }
      near.sort((a, b) => b[0] - a[0]); near.length = Math.ceil(near.length / 2);
      const f = a => [0, 1, 2].map(j => near.reduce((s, q) => s + (a[q[1] + j] / 255) ** 2 * 8, 0) / (near.length || 1)); return [f(r.L), f(r.D)];
    };
    for (const s of kit.signs) {
      const cv = document.createElement('canvas'), k = mobile ? .5 : 1; cv.width = Math.max(8, s.px[0] * k); cv.height = Math.max(8, s.px[1] * k);
      const g2 = cv.getContext('2d'); g2.scale(cv.width / s.px[0], cv.height / s.px[1]); s.draw(g2, s.px[0], s.px[1]);
      const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
      const g = new T.BufferGeometry(), e = .006; g.setAttribute('position', new T.BufferAttribute(new Float32Array(s.p.flatMap(p => [p[0] + s.n[0] * e, p[1] + s.n[1] * e, p[2] + s.n[2] * e])), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const m = look.sign(map), mid = [0, 1, 2].map(j => (s.p[0][j] + s.p[2][j]) / 2), [a, b] = probe(s.room, mid, s.n, hypot(s.p[0][0] - s.p[2][0], s.p[0][1] - s.p[2][1], s.p[0][2] - s.p[2][2]) / 2);
      m.uniforms.lit.value.fromArray(s.glow ? [0, 0, 0] : a); m.uniforms.sun.value.fromArray(s.glow ? [0, 0, 0] : b); m.uniforms.glow.value = s.glow; m.transparent = s.clear;
      const mesh = new T.Mesh(g, m); mesh.name = 'Sign'; mesh.renderOrder = 1; group.add(mesh);
    }
    if (kit.panes.length) {
      const g = new T.BufferGeometry(), p = [], n = [], c = [], i = []; for (const q of kit.panes) { const b = p.length / 3; for (const v of q.p) { p.push(...v); n.push(...q.n); c.push(...q.col, q.op); } i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('tint', new T.Float32BufferAttribute(c, 4)); g.setIndex(i);
      const m = new T.Mesh(g, look.pane); m.name = 'Glass'; m.renderOrder = 3; group.add(m);
    }
    const spots = [];
    for (const [id, d] of Object.entries(kit.doors)) spots.push({ kind: 'door', id, ...d });
    for (const l of kit.lifts) spots.push({ kind: 'lift', ...l });
    for (const s of spots) { const g = new T.Group(); g.add(new T.Mesh(ringShape, gold), new T.Mesh(beam, haze)); g.position.set(s.p[0], s.p[1] + .03, s.p[2]); group.add(g); s.ring = g; }
    group.traverse(o => { o.updateMatrix(); });
    const it = { place, kit, group, stage: createStage(kit), spots, baked: !!baked, module };
    built.set(place.id, it);
    return it;
  }
  function let_go(it) {
    scene.remove(it.group);
    it.group.traverse(o => { if (o.geometry && o.geometry !== ringShape && o.geometry !== beam) o.geometry.dispose(); if (o.material?.uniforms?.map) { o.material.uniforms.map.value.dispose(); o.material.dispose(); } });
    built.delete(it.place.id);
  }
  const seen = () => !!on?.module.view?.(feet.x, feet.y, feet.z);
  function curtain() {
    const open = !on || seen(), names = on?.module.hide;
    for (const o of scene.children) {
      if (o.isLight || o === rings || o === on?.group || o.name === 'Walker' || o.isCamera || o.userData.indoors) continue;
      if (!open) { if (o.visible) { hidden.add(o); o.visible = false; } } else if (hidden.has(o)) { o.visible = true; hidden.delete(o); }
    }
    rings.visible = !on;
    if (on && open && names) for (const e of getCity().world.heroes?.list || []) if (names.includes(e.h.name)) { if (e.holder.visible) { e.holder.visible = false; hidden.add(e.holder); } }
    if (!on) { for (const o of hidden) o.visible = true; hidden.clear(); }
  }
  let street = null;
  function shade() {
    if (!on) return;
    const c = clock.cur, night = c?.night || 0, dusk = c?.dusk || 0, u = look.uniforms;
    u.uGain.value = 1 / renderer.toneMappingExposure;
    u.uDay.value = (1 - night) * (1 - .35 * dusk) + .012;
    u.uDayTint.value.set(1, 1 - .16 * dusk, 1 - .34 * dusk);
    u.uSky.value.set(1.9 - 1.85 * night, 2.1 - .35 * dusk - 2.03 * night, 2.4 - .9 * dusk - 2.25 * night);
    u.uLow.value.set(1.25 - 1.17 * night, 1.25 - .15 * dusk - 1.17 * night, 1.2 - .3 * dusk - 1.1 * night);
    ROOM.value = seen() ? night * (on.module.lamps?.(feet.x, feet.y, feet.z) ?? .5) * .6 / renderer.toneMappingExposure : 0;
    if (!seen()) {
      if (light.fill.color.getHex() !== 0xfff1dd) street = { sun: light.sun.intensity, fill: light.fill.intensity, sky: light.fill.color.clone(), ground: light.fill.groundColor.clone() };
      light.fill.color.setHex(0xfff1dd); light.fill.groundColor.setHex(0x9a8c7c); light.sun.intensity = 0; light.fill.intensity = 2.6 / renderer.toneMappingExposure;
    } else if (street) { light.sun.intensity = street.sun; light.fill.intensity = street.fill; light.fill.color.copy(street.sky); light.fill.groundColor.copy(street.ground); street = null; }
  }
  onTod('inside', () => { t = 9; });

  function arrive(it, spot) {
    const back = 1.05;
    feet.x = spot.p[0] + sin(spot.yaw) * back; feet.z = spot.p[2] - cos(spot.yaw) * back; feet.y = it.stage.height(feet.x, feet.z, spot.p[1] + .3) ?? spot.p[1];
    const [x, , z] = toCity(it.place, [feet.x, 0, feet.z]);
    state.x = x; state.z = z; state.yaw = spot.yaw + it.place.turn; state.pitch = 0; armed = false;
    setEye(it.place.y + feet.y);
  }
  async function enter(id, door, quick) {
    if (busy) return false;
    const place = PLACES.find(p => p.id === id); if (!place || getCity()?.key !== place.home) return false;
    busy = true;
    try {
      await fade(true);
      const it = await make(place), from = door || Object.keys(place.doors)[0];
      for (const o of built.values()) if (o !== it && o !== on) let_go(o);
      if (on && on !== it) scene.remove(on.group);
      on = it; state.inside = true; scene.add(it.group); it.group.updateMatrixWorld(true);
      crowd.show(it); arrive(it, it.spots.find(s => s.id === from) || it.spots[0]);
      curtain(); shade(); onEnter?.(place);
    } finally { busy = false; await fade(false); }
    return true;
  }
  function leave(door) {
    if (!on) return;
    const it = on, d = it.place.doors[door || Object.keys(it.place.doors)[0]];
    on = null; state.inside = false; armed = false; street = null; ROOM.value = 0; scene.remove(it.group); crowd.show(null); curtain();
    const yaw = d.yaw * PI / 180;
    state.x = d.x + sin(yaw) * 1.5; state.z = d.z - cos(yaw) * 1.5; state.yaw = yaw; state.pitch = 0;
    onLeave?.(it.place);
  }
  async function use(s) {
    if (busy) return; if (s.place) return enter(s.place, s.to); busy = true;
    try {
      await fade(true);
      if (s.kind === 'door') leave(s.id);
      else { const to = on.spots.find(q => q.kind === 'lift' && q.id === s.to); if (to) arrive(on, to); }
    } finally { busy = false; await fade(false); }
  }
  const world = {
    bounds: { x0: -1e5, x1: 1e5, z0: -1e5, z1: 1e5 }, submerged: () => false, beyond: () => true,
    moveWalker(s, dx, dz) {
      if (busy) return;
      const p = on.place, a = toRoom(p, s.x + dx, s.z + dz), b = toRoom(p, s.x, s.z);
      feet.x = b[0]; feet.z = b[1];
      on.stage.move(feet, a[0] - b[0], a[1] - b[1]);
      const q = toCity(p, [feet.x, 0, feet.z]); s.x = q[0]; s.z = q[2];
    },
    buildingAt: () => null, pavementY: () => on ? on.place.y + feet.y : 0,
    reach(x, y, z, dx, dy, dz, far) { const p = on.place, a = toRoom(p, x, z), c = cos(p.turn), s = sin(p.turn); return on.stage.sight(a[0], y - p.y, a[1], dx * c + dz * s, dy, dz * c - dx * s, far); },
  };
  const stage = { get key() { return getCity()?.key; }, world: { ...world, pavementY: (x, z) => { const a = toRoom(on.place, x, z); return on.place.y + (on.stage.height(a[0], a[1], feet.y) ?? feet.y); } }, height: () => 0 };
  function doorsHere(city) {
    if (ringsFor === city) return;
    ringsFor = city; rings.clear();
    for (const p of PLACES) if (p.home === city.key && !p.dev) for (const [id, d] of Object.entries(p.doors)) { const g = marker(); g.userData = { place: p, id, d }; g.position.set(d.x, city.height(d.x, d.z) + city.world.pavementY(d.x, d.z) + (d.lift || .04), d.z); }
  }
  return {
    PLACES, world, stage, crowd, enter, leave, look, feet,
    get on() { return on; }, get busy() { return busy; }, get y() { return on ? on.place.y + feet.y : 0; }, get place() { return on?.place || null; },
    get near() { return near; }, get aloft() { return !!on && seen(); },
    update(dt, moved) {
      t += dt; const city = getCity(), walking = !state.fly && !state.drive && !state.overview, pulse = 1 + .05 * sin(t * 3);
      near = '';
      if (!on) {
        doorsHere(city);
        for (const g of rings.children) {
          const { place, id, d } = g.userData, r = hypot(state.x - d.x, state.z - d.z); g.visible = walking && r < 45; if (!g.visible) continue;
          g.scale.set(pulse, 1, pulse);
          if (r < 7) near = place.label;
          if (r > 1.3 && r < 12) armed = true;
          if (r < .75 && armed && moved > 0 && !busy) enter(place.id, id);
        }
      } else {
        curtain(); shade();
        const reach = (on.module.reach || 1e9) * (mobile ? .75 : 1), eye = toRoom(on.place, camera.position.x, camera.position.z);
        if (reach < 1e8) for (const o of on.group.children) { const b = o.geometry?.boundingSphere; if (o.userData.room && b) o.visible = hypot(b.center.x - eye[0], b.center.z - eye[1]) - b.radius < reach; }
        let clearOf = true;
        for (const s of on.spots) {
          const r = hypot(feet.x - s.p[0], feet.z - s.p[2]), same = Math.abs(feet.y - s.p[1]) < 1.2; s.ring.visible = r < 40; s.ring.scale.set(pulse, 1, pulse); s.ring.updateMatrix();
          if (same && r < 4) near = s.label || (s.kind === 'door' ? 'Way out' : 'Lift');
          if (same && r < .95) clearOf = false;
          if (same && r < .6 && armed && moved > 0 && !busy) use(s);
        }
        if (clearOf) armed = true;
        crowd.update(dt, feet, camera, toCity, toRoom);
      }
    },
  };
}
