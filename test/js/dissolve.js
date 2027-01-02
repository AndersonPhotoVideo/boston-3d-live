// Nothing appears or vanishes in one frame: it dissolves, pixel by pixel (a fixed speckle, no transparency, so no sorting).
//   By distance: soften(material) + reach(geometry, from, fromBand, to, toBand) for instanced things. Each one works out its own
//     share from how far it is from `watch(x, above, z)`: it comes in across the last `fromBand` metres before `from` and is
//     gone at `to`. A near model ending where a far one starts uses the same numbers, and the two share the pixels exactly.
//   By time: crossfade(out, in, done) swaps two models of one thing over SWAP seconds. Materials are only changed while it runs.
import * as THREE from '../vendor/three.module.min.js';

const SWAP = .6, PATIENCE = 2.5, eye = { value: new THREE.Vector4(0, 0, 0, 0) };   // x, metres above the ground, z, 1 once a viewer is known
const MAIN = /void\s+main\s*\(\s*(void)?\s*\)\s*\{/;
// aReach: (from, fromBand, to, toBand), or (-1, share, 1, 0) coming in and (-2, share, 1, 0) going out. A geometry without it
// reads WebGL's default (0, 0, 0, 1): always whole.
export const REACH_V = `attribute vec4 aReach; uniform vec4 uEye;
vec2 reachOf(vec2 at){
  if (aReach.z <= 0.) return vec2(1., 0.);
  if (aReach.x < -1.5) return vec2(1., aReach.y);
  if (aReach.x < -.5) return vec2(aReach.y, 0.);
  if (uEye.w < .5) return vec2(1., 0.);
  float d = length(vec3(at.x - uEye.x, uEye.y, at.y - uEye.z));
  return vec2(aReach.x > 0. ? clamp((d - aReach.x + aReach.y) / aReach.y, 0., 1.) : 1., clamp((d - aReach.z + aReach.w) / aReach.w, 0., 1.));
}
`;
export const eyeUniform = eye;

function patch(mat, before, key) {
  mat.onBeforeCompile = function (sh, r) {
    before?.call(this, sh, r);
    sh.uniforms.uEye = eye;
    sh.vertexShader = sh.vertexShader.replace(MAIN, REACH_V + `varying vec2 vReach;
void main(){
#ifdef USE_INSTANCING
  vReach = reachOf(instanceMatrix[3].xz);
#else
  vReach = reachOf(vec2(0.));
#endif
`);
    sh.fragmentShader = sh.fragmentShader.replace(MAIN, `varying vec2 vReach;
void main(){
  { float n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))); if (n >= vReach.x || n < vReach.y) discard; }
`);
  };
  mat.customProgramCacheKey = () => key + '|dissolve';
  return mat;
}
const keyOf = m => (m.customProgramCacheKey ? m.customProgramCacheKey() : '') || String(m.onBeforeCompile);

const softened = new WeakSet();
export function soften(mat) {
  if (softened.has(mat)) return mat;
  softened.add(mat);
  return patch(mat, mat.onBeforeCompile, keyOf(mat));
}
export function reach(geometry, from, fromBand, to, toBand) {
  let a = geometry.attributes.aReach;
  if (!a) geometry.setAttribute('aReach', a = new THREE.InstancedBufferAttribute(new Float32Array(4), 4, false, 1e6));   // one value for all
  a.setXYZW(0, from, fromBand, to, toBand);
  a.needsUpdate = true;
}
export const watch = (x, above, z) => eye.value.set(x, above, z, 1);

// A stand-in for a material while it dissolves. It reads every setting from the original, so night light and wetness stay right.
const stand = new WeakMap(), stood = new WeakSet(), warm = [new WeakSet(), new WeakSet()];   // warm: its program is ready, for plain and for instanced meshes
export function standIn(mat) {
  let s = stand.get(mat);
  if (!s) {
    s = Object.create(mat);
    const own = new THREE.Material();
    Object.defineProperty(s, 'id', { value: own.id });
    s.uuid = own.uuid; s._listeners = undefined;
    patch(s, mat.onBeforeCompile, keyOf(mat));
    stand.set(mat, s); stood.add(s);
    s.userData = { ...mat.userData, end: () => forget(mat) };
    mat.addEventListener('dispose', s.userData.end);
  }
  return s;
}
export function forget(mat) {
  const s = stand.get(mat);
  if (!s) return;
  mat.removeEventListener('dispose', s.userData.end);
  s.dispose(); stand.delete(mat);
  for (const w of [...warm, ...asked]) w.delete(mat);
}
// Stand-ins are compiled a few a frame after you arrive (warmUp below). Until one is ready, the old version stays; after PATIENCE seconds it swaps at once.
export const standing = m => stood.has(m);
const asked = [new WeakSet(), new WeakSet()], queue = [], linking = [];
const kind = m => m.isInstancedMesh ? 1 : 0, mats = m => [m.material].flat();
function ask(m) {
  let ok = true;
  for (const mat of mats(m)) if (mat && !stood.has(mat) && !warm[kind(m)].has(mat)) {
    ok = false;
    if (!asked[kind(m)].has(mat)) { asked[kind(m)].add(mat); queue.push([m, mat]); }
  }
  return ok;
}
export function prepare(...roots) { for (const r of roots) r.traverse(m => { if (m.isMesh && m.material) ask(m); }); }
// Once a frame. compile(object) is the renderer's own compile for this scene; programs is its list.
export function warmUp(compile, programs) {
  const [m, mat] = queue.shift() || [];
  if (mat) {
    const inst = kind(m), known = new Set(programs), both = [standIn(mat), mat], one = inst ? new THREE.InstancedMesh(m.geometry, both, 1) : new THREE.Mesh(m.geometry, both);
    if (inst && m.instanceColor) one.instanceColor = m.instanceColor;
    one.castShadow = m.castShadow; one.customDepthMaterial = m.customDepthMaterial;
    compile(one);
    linking.push([mat, inst, programs.filter(p => !known.has(p))]);
  }
  const first = linking[0];
  if (!first) return;
  const p = first[2][0];
  if (p && programs.includes(p)) { if (p.isReady() === false) return; p.getUniforms(); }
  first[2].shift();
  if (!first[2].length) { warm[first[1]].add(first[0]); linking.shift(); }
}

const fades = new Set();
function side(root, code) {
  const a = new THREE.InstancedBufferAttribute(new Float32Array([code, 0, 1, 0]), 4, false, 1e6), kept = [];
  root.traverse(m => {
    if (!m.isMesh || !m.material || m.geometry.attributes.aReach) return;
    kept.push([m, m.material]);
    m.geometry.setAttribute('aReach', a);
    m.material = Array.isArray(m.material) ? m.material.map(standIn) : standIn(m.material);
  });
  return { set(v) { a.setY(0, v); a.needsUpdate = true; },
    end() { for (const [m, mat] of kept) { m.material = mat; m.geometry.deleteAttribute('aReach'); } } };
}
// Returns a function that ends it at once.
export function crossfade(out, into, done) {
  const known = () => { let ok = true; for (const r of [out, into]) r.traverse(m => { if (m.isMesh && m.material && !ask(m)) ok = false; }); return ok; };
  if (known()) return begin(out, into, done);
  const need = new Set();
  for (const r of [out, into]) r.traverse(m => { if (m.isMesh && m.material) for (const mat of mats(m)) need.add(mat); });
  queue.sort((p, q) => need.has(q[1]) - need.has(p[1]));
  into.visible = false;
  let stop = null;
  const w = { t: 0, tick(dt) {
    w.t += dt;
    const ok = known();
    if (!ok && w.t < PATIENCE) return;
    waiting.delete(w); into.visible = true;
    if (ok) stop = begin(out, into, done); else done();
  } };
  waiting.add(w);
  return () => { if (waiting.delete(w)) { into.visible = true; done(); } else stop?.(); };
}
const waiting = new Set();
function begin(out, into, done) {
  const a = side(out, -2), b = side(into, -1), f = { t: 0, step(v) { a.set(v); b.set(v); }, end() { if (!fades.delete(f)) return; a.end(); b.end(); done(); } };
  fades.add(f); f.step(0);
  return f.end;
}
export function tick(dt) { for (const w of [...waiting]) w.tick(dt); for (const f of [...fades]) { f.t += dt / SWAP; if (f.t >= 1) f.end(); else f.step(f.t); } }
export const dissolving = () => fades.size + waiting.size;
export const warming = () => queue.length + linking.length;
