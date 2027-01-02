import * as T from 'three';
import { AROUND } from './contact.js';

const GLOSS = new T.Vector3(.2126, .7152, .0722);

const pull = (d, h) => { const e = Math.pow(2, h - 136); return d * e; };
export function readHdr(buffer) {
  const b = new Uint8Array(buffer); let at = 0;
  const line = () => { let s = ''; while (at < b.length && b[at] !== 10) s += String.fromCharCode(b[at++]); at++; return s.trim(); };
  if (!/^#\?/.test(line())) throw new Error('Not a Radiance .hdr file');
  let gain = 1;
  for (let s; (s = line()) !== '';) {
    if (at >= b.length) throw new Error('The .hdr header never ends');
    if (/^FORMAT=/.test(s) && !/32-bit_rle_rgbe/.test(s)) throw new Error('Only RGBE .hdr files work');
    if (/^EXPOSURE=/.test(s)) gain /= parseFloat(s.slice(9)) || 1;
  }
  const size = /^-Y (\d+) \+X (\d+)$/.exec(line()); if (!size) throw new Error('This .hdr is stored in an unusual order');
  const h = +size[1], w = +size[2], out = new Uint16Array(w * h * 4), row = new Uint8Array(w * 4), half = T.DataUtils.toHalfFloat;
  for (let y = 0; y < h; y++) {
    if (w > 7 && w < 32768 && b[at] === 2 && b[at + 1] === 2 && (b[at + 2] << 8 | b[at + 3]) === w) {
      at += 4;
      for (let c = 0; c < 4; c++) for (let x = 0; x < w;) {
        let n = b[at++];
        if (n > 128) { n -= 128; const v = b[at++]; while (n-- > 0 && x < w) row[x++ * 4 + c] = v; }
        else { if (!n) throw new Error('The .hdr data is broken'); while (n-- > 0 && x < w) row[x++ * 4 + c] = b[at++]; }
      }
    } else { row.set(b.subarray(at, at + w * 4)); at += w * 4; }
    if (at > b.length) throw new Error('The .hdr file is cut short');
    for (let x = 0, o = (h - 1 - y) * w * 4; x < w; x++, o += 4) {
      const e = row[x * 4 + 3];
      for (let c = 0; c < 3; c++) out[o + c] = e ? half(Math.min(65000, pull(row[x * 4 + c], e) * gain)) : 0;
      out[o + 3] = 15360;
    }
  }
  const t = new T.DataTexture(out, w, h, T.RGBAFormat, T.HalfFloatType);
  t.mapping = T.EquirectangularReflectionMapping; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.needsUpdate = true;
  return t;
}

const SIDES = [[1, 0, 0, 0, 1, 0], [-1, 0, 0, 0, 1, 0], [0, 1, 0, 0, 0, -1], [0, -1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0], [0, 0, -1, 0, 1, 0]];
const WAYS = [(u, v) => [1, -v, -u], (u, v) => [-1, -v, u], (u, v) => [u, 1, v], (u, v) => [u, -1, -v], (u, v) => [u, -v, 1], (u, v) => [-u, -v, -1]];
const SMOOTH = [1 / 4, .47, .47, .47, .7 * 15 / 16, .7 * 15 / 16, .7 * 5 / 64, .7 * 15 / 16, .7 * 15 / 64];
export function gather(sum, f, pixels, n, step = 1) {
  for (let y = step >> 1; y < n; y += step) for (let x = step >> 1; x < n; x += step) {
    const u = (x + .5) / n * 2 - 1, v = (y + .5) / n * 2 - 1, d = WAYS[f](u, v), r = 1 / Math.sqrt(1 + u * u + v * v), w = 4 * step * step / (n * n) * r * r * r, X = d[0] * r, Y = d[1] * r, Z = d[2] * r, i = (y * n + x) * 4;
    const q = [1, Y, Z, X, X * Y, Y * Z, 3 * Z * Z - 1, X * Z, X * X - Y * Y], tame = Math.min(1, 14 / Math.max(.001, pixels[i], pixels[i + 1], pixels[i + 2]));
    for (let k = 0; k < 9; k++) { const s = q[k] * w * tame; sum[k * 3] += pixels[i] * s; sum[k * 3 + 1] += pixels[i + 1] * s; sum[k * 3 + 2] += pixels[i + 2] * s; }
  }
  return sum;
}
export function createSkylight({ scene, renderer, light, mobile, compile, built, spot }) {
  const side = mobile ? 64 : 128, span = mobile ? 60 : 25, every = mobile ? 6 : 2, slice = mobile ? 5 : 6, LACK = 5, MOST = 2.05, LEAST = .8; let gain = 1;
  let cube = null, maker = null, map = null, file = null, on = false, want = false, busy = false, inside = false, flat = false, face = -1, beat = 0, last = null, stale = true;
  const eye = new T.PerspectiveCamera(-90, 1, .3, mobile ? 320 : 600), here = new T.Vector3(), shot = new T.Vector3(), swapped = new Map();
  function raise() {
    if (cube) return;
    cube = new T.WebGLCubeRenderTarget(side, { type: T.HalfFloatType, generateMipmaps: false, minFilter: T.LinearFilter });
    maker = new T.PMREMGenerator(renderer);
  }
  const gl = renderer.getContext(), asked = [], spare = [], texels = new Float32Array(side * side * 4), aim = new Float32Array(27), probe = light.uniforms.uProbe.value; let sum = null, got = 0, fresh = true, known = false, filled = false, target = 1;
  function ask(f) {
    const b = spare.pop() || gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b); gl.bufferData(gl.PIXEL_PACK_BUFFER, texels.byteLength, gl.STREAM_READ);
    gl.readPixels(0, 0, side, side, gl.RGBA, gl.FLOAT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); asked.push({ f, b, fence: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) });
  }
  function hear() {
    const a = asked[0]; if (!a) return; const s = gl.clientWaitSync(a.fence, 0, 0); if (s === gl.TIMEOUT_EXPIRED) return;
    asked.shift(); gl.deleteSync(a.fence); spare.push(a.b); if (a.f === 0) { sum = new Float64Array(27); got = 0; } if (!sum || s === gl.WAIT_FAILED) { sum = null; return; }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, a.b); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, texels); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    gather(sum, a.f, texels, side, mobile ? 2 : 4); if (++got < 6) return;
    for (let k = 0; k < 27; k++) aim[k] = sum[k] * SMOOTH[k / 3 | 0];
    const open = aim[0] * .2126 + aim[1] * .7152 + aim[2] * .0722 + aim[3] * .2126 + aim[4] * .7152 + aim[5] * .0722; target = MOST + (LEAST - MOST) * T.MathUtils.smoothstep(open, .62, 1.15); sum = null; known = true;
  }
  function spread(dt) {
    hear(); if (!known) return;
    const k = fresh ? 1 : 1 - Math.exp(-dt * 1.3); fresh = false; gain += (target - gain) * k;
    for (let i = 0; i < 9; i++) { const v = probe[i], o = i * 3; v.x += (aim[o] - v.x) * k; v.y += (aim[o + 1] - v.y) * k; v.z += (aim[o + 2] - v.z) * k; }
    light.uniforms.uProbeOn.value = flat ? -1 : file ? 0 : gain;
    const up = probe[0].clone().add(probe[1]).addScaledVector(probe[6], -1).sub(probe[8]); AROUND.value = on && !inside && !flat ? Math.max(0, up.dot(GLOSS)) * gain : 0;
  }
  const FINE = /^(Meadow (grass|weeds)|Far grass|kerbs|gutters|road wear|path edges|Stuart Street furniture.*|\w+Props)$/; let fine = [];
  function draw(i, landing = false) {
    const was = renderer.getRenderTarget(), f = renderer.getActiveCubeFace(), m = renderer.getActiveMipmapLevel(), due = renderer.shadowMap.needsUpdate, disc = light.uniforms.discTint.value, kept = disc.clone(), s = SIDES[i], hid = [];
    for (const o of scene.children) if (o.visible && !o.isLight && o !== light.sky && !o.userData.district) { hid.push(o); o.visible = false; }
    if (i === 0) { fine = []; scene.traverse(o => { if (FINE.test(o.name)) fine.push(o); }); }
    for (const o of fine) if (o.visible) { hid.push(o); o.visible = false; }
    for (const g of scene.children) if (g.userData.district) for (const o of g.children) if (o.visible && o.userData.moves) { hid.push(o); o.visible = false; }
    const lit = light.uniforms.uProbeOn, held = lit.value; if (held > 0) lit.value = 1;
    disc.set(0, 0, 0); renderer.shadowMap.needsUpdate = landing && due;
    eye.position.copy(shot); eye.up.set(s[3], s[4], s[5]); eye.lookAt(shot.x + s[0], shot.y + s[1], shot.z + s[2]); eye.updateMatrixWorld(true);
    try { renderer.setRenderTarget(cube, i); renderer.render(scene, eye); ask(i); }
    finally { renderer.setRenderTarget(was, f, m); renderer.shadowMap.needsUpdate = due; lit.value = held; disc.copy(kept); for (const o of hid) o.visible = true; }
  }
  function bake() {
    const from = file || cube.texture;
    map = file ? maker.fromEquirectangular(from, map) : maker.fromCubemap(from, map);
    stale = false; light.uniforms.uShot.value.set(shot.x, shot.y, shot.z, file ? 0 : 20);
  }
  function shoot(all = false) {
    if (file) { if (stale) bake(); return; }
    if (face < 0) { spot(shot); face = 0; }
    do draw(face++); while (all && face < 6);
    if (face > 5) { face = -1; bake(); last = (last || new T.Vector3()).copy(shot); }
  }
  function dress() {
    scene.environment = map.texture;
    scene.traverse(o => { for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m?.isMeshStandardMaterial && m.envMap?.userData?.made && !swapped.has(m)) { swapped.set(m, m.envMap); m.envMap = map.texture; } });
  }
  function strip() { scene.environment = null; for (const [m, t] of swapped) m.envMap = t; swapped.clear(); }
  const frame = () => new Promise(r => requestAnimationFrame(r)), ready = p => { try { return p.isReady(); } catch { return true; } };
  const made = new WeakSet(), done = new WeakMap(), kind = o => `${o.isInstancedMesh ? 1 : 0}${o.instanceColor ? 1 : 0}${o.isSkinnedMesh ? 1 : 0}${o.geometry ? Object.keys(o.geometry.attributes).sort() : ''}`, kinds = new WeakMap();
  const holds = m => { const all = renderer.properties.get(m).programs; if (all) for (const p of all.values()) if (made.has(p)) return true; return false; };
  function double(r, m) {
    const shape = new T.BufferGeometry(); for (const [n, size] of r.parts) shape.setAttribute(n, new T.BufferAttribute(new Float32Array(size), size));
    const o = r.many ? new T.InstancedMesh(shape, null, 1) : new T.Mesh(shape, null); if (r.tint) o.setColorAt(0, new T.Color(1, 1, 1));
    Object.defineProperty(o, 'material', { get: () => r.m.deref(), configurable: true }); return o;
  }
  function gaps() {
    const left = [], asked = new Set(), look = loose => o => {
      if (!o.material) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m?.isMeshStandardMaterial || m.envMap && !swapped.has(m) || loose && !renderer.properties.get(m).programs?.size) continue;
        let k = kinds.get(o); if (!k) kinds.set(o, k = kind(o)); let s = done.get(m);
        if (!s || s.v !== m.version || !asked.has(m) && !holds(m)) done.set(m, s = { v: m.version, k: new Set() });
        asked.add(m); if (!s.k.has(k)) { s.k.add(k); left.push(o); }
      }
    };
    const loosely = look(true); scene.traverse(look(false)); const kept = built();
    for (let i = kept.length; i--;) { const r = kept[i], m = r.m.deref(); if (!m) { kept.splice(i, 1); continue; } const o = r.o.deref(); loosely(o && o.material === m ? o : r.twin ||= double(r, m)); }
    return left;
  }
  function prepare(left, links) {
    const began = performance.now(), was = scene.environment; scene.environment = map.texture;
    try { do { const o = left.pop(); for (const m of compile({ traverse: f => f(o), traverseVisible() {} })) { const p = renderer.properties.get(m).currentProgram; if (p) { made.add(p); links.add(p); } } } while (left.length && performance.now() - began < slice); }
    finally { scene.environment = was; }
  }
  let late = [];
  async function open() {
    if (busy) return; busy = true;
    try {
      raise(); light.lack = LACK; filled = true;
      while (want && (!map || stale || !known && !file)) { if (!map || stale || face >= 0) shoot(); hear(); await frame(); }
      for (let round = 0, calm = 0; want && round < 40 && calm < 2; round++) {
        const left = gaps(); calm = left.length ? 0 : calm + 1;
        const links = new Set(); while (want && left.length) { prepare(left, links); await frame(); }
        for (let n = 0; want && n < 900 && [...links].some(p => p && !ready(p)); n++) await frame();
        if (calm) for (let n = 0; n < 10; n++) await frame();
      }
      if (want) { if (!inside) dress(); on = true; }
    } finally { busy = false; }
  }
  return {
    get on() { return on; }, get map() { return map; }, get cube() { return cube; }, side,
    choose(v) { want = v; if (!v && on) { strip(); on = false; } },
    get flat() { return flat; }, set flat(v) { flat = v; }, get probe() { return probe; }, get gain() { return gain; },
    within(v) { if (v === inside) return; inside = v; if (on) { if (v) scene.environment = null; else dress(); } },
    bare(fn) { const was = scene.environment; scene.environment = null; try { return fn(); } finally { scene.environment = was; } },
    settle(dt) { if (want) spread(dt); else AROUND.value = 0; const to = on && !inside && !flat ? 0 : LACK; if (!want || light.lack === to && !filled) return false; filled = false; light.lack = Math.abs(light.lack - to) < .01 ? to : light.lack + (to - light.lack) * (1 - Math.exp(-dt * 2)); return true; },
    async land() {
      if (!on || !want || inside || file) return;
      for (const a of asked.splice(0)) { gl.deleteSync(a.fence); spare.push(a.b); }
      sum = null; spot(shot); for (let i = 0; i < 6; i++) draw(i, !i);
      face = -1; bake(); last = (last || new T.Vector3()).copy(shot);
      for (let n = 0; asked.length && n < 30; n++) { const left = asked.length; hear(); if (asked.length === left) await frame(); }
      fresh = true;
    },
    async load(url) { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); raise(); const t = readHdr(await r.arrayBuffer()); file?.dispose(); file = t; stale = true; map?.dispose(); map = null; if (on) { shoot(true); dress(); } },
    drop() { file?.dispose(); file = null; stale = true; map?.dispose(); map = null; if (on) { shoot(true); dress(); } },
    update(easing) {
      if (!want || inside) return;
      if (!on) { if (!busy) open().catch(e => { want = false; console.warn(e); }); return; }
      if (++beat % 90 === 0) dress();
      if (beat % 20 === 0 && !late.length) late = gaps();
      if (late.length) prepare(late, new Set());
      if (easing) stale = true;
      if (beat % every) return;
      if (face >= 0 || stale || spot(here).distanceTo(last) > span) shoot(false);
    },
  };
}
