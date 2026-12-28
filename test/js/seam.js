import * as THREE from 'three';
import { MAPS, KEYS, convert, out } from './aerial/maps.js';
import { eyeUniform, standing, forget } from './dissolve.js';
import { borrow, shared } from './looks.js';

const INDEX = Object.fromEntries(KEYS.map((k, i) => [k, i + 1])), SEATS = 2, FAR = 9000;
let pairs = [];
let loading = null;
const json = url => fetch(url).then(r => { if (!r.ok) throw Error(url + ': ' + r.status); return r.json(); });
export const loadSeams = () => loading ??= json('data/city/seams.json').then(list => { pairs = list.map(p => ({ ...p, area: leftOf(p.line) })); }).catch(e => { loading = null; throw e; });
export const matesOf = key => pairs.filter(p => p.pair.includes(key)).map(p => p.pair[0] === key ? p.pair[1] : p.pair[0]);
export const seamOf = (a, b) => pairs.find(p => p.pair.includes(a) && p.pair.includes(b));
const box = key => { const m = MAPS[key], b = m.box; return [b[0] + m.e, b[1] + m.s, b[2] + m.e, b[3] + m.s]; };
const held = (key, e, s) => { const b = box(key); return e > b[0] && e < b[2] && s > b[1] && s < b[3]; };

function leftOf(line) {
  const far = (p, q) => { const x = p[0] - q[0], z = p[1] - q[1], l = Math.hypot(x, z); return [p[0] + x / l * FAR, p[1] + z / l * FAR]; };
  const n = line.length, head = far(line[0], line[1]), tail = far(line[n - 1], line[n - 2]), mx = (line[0][0] + line[n - 1][0]) / 2, mz = (line[0][1] + line[n - 1][1]) / 2;
  const a = Math.atan2(tail[1] - mz, tail[0] - mx);
  let b = Math.atan2(head[1] - mz, head[0] - mx);
  while (b >= a) b -= 2 * Math.PI;
  return [head, ...line, tail, ...Array.from({ length: 24 }, (_, i) => { const t = a + (b - a) * i / 23; return [mx + FAR * 1.5 * Math.cos(t), mz + FAR * 1.5 * Math.sin(t)]; })];
}
function beats(a, b, e, s) {
  const p = seamOf(a, b), r = p.area;
  let left = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > s !== r[j][1] > s && e < (r[j][0] - r[i][0]) * (s - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) left = !left;
  return left === (p.left === a);
}
export function ownerAt(key, x, z) {
  const [e, s] = out(MAPS[key], x, z), mates = matesOf(key).filter(k => held(k, e, s));
  return mates.find(k => beats(k, key, e, s) && mates.every(o => o === k || !seamOf(o, k) || beats(k, o, e, s))) || key;
}
export function seamGap(a, b, x, z) {
  const [e, s] = out(MAPS[a], x, z), line = seamOf(a, b).line;
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], dx = line[i][0] - ax, dz = line[i][1] - az;
    const t = Math.min(1, Math.max(0, ((e - ax) * dx + (s - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(ax + t * dx - e, az + t * dz - s));
  }
  return best;
}
export function hostOf(lead, x, z, whole, rise) {
  const own = ownerAt(lead, x, z);
  if (own === lead) return null;
  const up = rise(own, x, z), off = Math.abs(rise(lead, x, z) - up) > .5;
  if (whole.includes(own) && (off || seamGap(lead, own, x, z) > 5)) return own;
  return off ? whole.find(k => Math.abs(rise(k, x, z) - up) < .5) || null : null;
}

export const world = {
  uCutOn: { value: 0 }, uCutWorld: { value: new THREE.Vector4(1, 0, 0, 0) }, uCutWide: { value: 1 }, uCutLead: { value: new THREE.Vector4() },
  uCutMix: { value: new Float32Array(17) }, uCutSeat: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uCutWho: { value: new Int32Array(SEATS) },
};
export const mixOf = key => world.uCutMix.value[INDEX[key]];
export const setMix = (key, v) => { world.uCutMix.value[INDEX[key]] = v; };
export function arrange(lead, mates) {
  const m = MAPS[lead.key], mix = world.uCutMix.value;
  world.uCutOn.value = mates.length ? 1 : 0;
  world.uCutWorld.value.set(Math.cos(m.angle), Math.sin(m.angle), m.e, m.s);
  world.uCutWide.value = m.k;
  world.uCutLead.value.set(...box(lead.key));
  for (const k of KEYS) if (k !== lead.key && !mates.some(c => c.key === k)) mix[INDEX[k]] = 0;
  mix[INDEX[lead.key]] = 1;
  for (let i = 0; i < SEATS; i++) {
    world.uCutWho.value[i] = mates[i] ? INDEX[mates[i].key] : 0;
    if (mates[i]) world.uCutSeat.value[i].set(...box(mates[i].key));
  }
  lead.seam?.place(lead.key);
  for (const c of mates) c.seam.place(lead.key);
}

const MAIN = /void\s+main\s*\(\s*(void)?\s*\)\s*\{/;
const HEAD = `uniform mat3 uCutInto, uCutBack; uniform vec4 uCutWorld; uniform float uCutWide; varying vec2 vCut;
vec3 cutInto(vec3 p){ return vec3((uCutInto * vec3(p.xz, 1.)).x, p.y, (uCutInto * vec3(p.xz, 1.)).y); }
vec3 cutBack(vec3 p){ return vec3((uCutBack * vec3(p.xz, 1.)).x, p.y, (uCutBack * vec3(p.xz, 1.)).y); }
vec3 cutTurn(vec3 d){ return vec3((uCutInto * vec3(d.xz, 0.)).x, d.y, (uCutInto * vec3(d.xz, 0.)).y); }
vec3 cutHome(vec3 d){ return vec3((uCutBack * vec3(d.xz, 0.)).x, d.y, (uCutBack * vec3(d.xz, 0.)).y); }
`;
const VERTEX = at => `void main(){
${at ? `  vec2 cutAt = (modelMatrix * vec4(${at}, 1.)).xz;` : `#ifdef USE_INSTANCING
  vec2 cutAt = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xz;
#else
  vec2 cutAt = (modelMatrix * vec4(position, 1.)).xz;
#endif`}
  vCut = vec2((uCutWorld.x * cutAt.x + uCutWorld.y * cutAt.y) * uCutWide + uCutWorld.z, uCutWorld.x * cutAt.y - uCutWorld.y * cutAt.x + uCutWorld.w);
`;
const FRAGMENT = `uniform float uCutOn, uCutLeads, uCutFlat, uCutMix[17]; uniform int uCutMe, uCutWho[2]; uniform vec4 uCutBox, uCutOwn, uCutLead, uCutSeat[2]; uniform sampler2D uCutMap;
bool cutIn(vec4 b){ return all(greaterThan(vCut, b.xy)) && all(lessThan(vCut, b.zw)); }
void main(){
  if (uCutOn > 0.) {
    vec2 cutUv = (vCut - uCutBox.xy) / uCutBox.zw;
    float cutN = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))));
    int cutWho = 0;
    if (all(greaterThan(cutUv, vec2(0.))) && all(lessThan(cutUv, vec2(1.)))) {
      int cutPair = int(texture2D(uCutMap, cutUv).r * 255. + .5);
      cutWho = uCutFlat > .5 ? cutPair & 15 : cutPair >> 4;
    }
    float cutShare = cutWho > 0 ? uCutMix[cutWho] : 0.;
    if (uCutLeads > .5) {
      if (cutWho != uCutMe && cutN < cutShare) discard;
      if (cutWho == 0) for (int i = 0; i < 2; i++) if (uCutWho[i] > 0 && cutIn(uCutSeat[i]) && cutN < uCutMix[uCutWho[i]]) discard;
    } else {
      if (cutWho == 0 || cutN >= uCutMix[uCutMe]) discard;
      if (cutWho != uCutMe && (cutShare > 0. || cutIn(uCutLead) || !cutIn(uCutOwn))) discard;
    }
  }
`;
const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
blank.needsUpdate = true;
const owned = new WeakMap();
const plains = new WeakMap(), twins = new WeakSet();
export function plain(m) {
  if (!m || m.isRawShaderMaterial || twins.has(m)) return m;
  if (!plains.has(m)) {
    const [before, name] = owned.get(m)?.first.get(m) || [m.onBeforeCompile, m.customProgramCacheKey()], c = twin(m, before, name);
    c.needsUpdate = true; twins.add(c);
    plains.set(m, c);
    m.addEventListener('dispose', function end() { m.removeEventListener('dispose', end); plains.delete(m); c.dispose(); });
  }
  return plains.get(m);
}
export function unruled(root) {
  root.traverse(o => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(plain) : plain(o.material); });
}
function twin(m, before, name) {
  const c = Object.create(m), fresh = new THREE.Material();
  Object.defineProperty(c, 'id', { value: fresh.id });
  c.uuid = fresh.uuid; c._listeners = undefined; c.version = 0;
  for (const k in m) if (m[k]?.isTexture) Object.defineProperty(c, k, { enumerable: true, configurable: true, get: () => m[k], set: v => { m[k] = v; } });
  if (m.uniforms) c.uniforms = { ...m.uniforms };
  c.onBeforeCompile = before; c.customProgramCacheKey = () => name;
  return c;
}

const named = k => () => k;
const maskFor = async (key, mobile) => {
  const r = await fetch('data/city/owner/' + key + (mobile ? '-m' : '') + '.bin.gz');
  if (!r.ok) throw Error('Could not load the owner map of ' + key);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), [width, height] = new Uint32Array(b, 0, 2);
  return { width, height, data: new Uint8Array(b, 8) };
};
export async function createSide(key, mobile) {
  await loadSeams();
  if (!matesOf(key).length) return null;
  const [image, edge, looks, street] = await Promise.all([maskFor(key, mobile), json('data/city/edge/' + key + '.json'), json('data/city/looks/' + key + '.json'), json('data/city/street/' + key + (mobile ? '-m' : '') + '.json').catch(() => null)]);
  const m = MAPS[key], cell = mobile ? 1 : .5, map = new THREE.DataTexture(image.data, image.width, image.height, THREE.RedFormat);
  map.flipY = false; map.generateMipmaps = false; map.minFilter = map.magFilter = THREE.NearestFilter; map.unpackAlignment = 1; map.needsUpdate = true;
  const u = {
    ...world, uCutInto: { value: new THREE.Matrix3() }, uCutBack: { value: new THREE.Matrix3() }, uCutLeads: { value: 1 }, uCutMe: { value: INDEX[key] }, uCutOwn: { value: new THREE.Vector4(...box(key)) },
    uCutBox: { value: new THREE.Vector4(Math.floor(m.box[0] + m.e) - 60, Math.floor(m.box[1] + m.s) - 60, image.width * cell, image.height * cell) }, uCutMap: { value: map },
  };
  const eye = { value: new THREE.Vector4() }, ground = { uAO: { value: null }, uIrradiance: { value: null }, uProbes: { value: null }, uAOBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uShared: { value: shared(THREE, key) } };
  const copies = new Map(), alphas = new Map(), me = {};
  function patch(m, flat) {
    const before = m.onBeforeCompile, name = m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) {
      before.call(this, sh, r);
      Object.assign(sh.uniforms, u, { uCutFlat: { value: flat ? 1 : 0 } });
      if (sh.uniforms.uEye) sh.uniforms.uEye = eye;
      for (const k in ground) if (sh.uniforms[k]) sh.uniforms[k] = ground[k];
      const wet = sh.vertexShader.includes('viewMatrix*vec4(p,1.)');
      let v = sh.vertexShader, f = sh.fragmentShader;
      v = v.replace('vSWorld = (modelMatrix * surfacePos).xyz;', 'vSWorld = (modelMatrix * surfacePos).xyz; vSWorld = cutInto(vSWorld);');
      if (wet) v = v.replace('viewMatrix*vec4(p,1.)', 'viewMatrix*vec4(cutBack(p),1.)').replaceAll('cameraPosition', 'cutInto(cameraPosition)');
      if (wet || f.includes('vSWorld')) f = f.replace('reflect(normalize(vSWorld - cameraPosition), inverseTransformDirection(normal, viewMatrix))', 'reflect(normalize(vSWorld - cameraPosition), cutTurn(inverseTransformDirection(normal, viewMatrix)))').replaceAll('cameraPosition', 'cutInto(cameraPosition)');
      f = f.replace('normalize(vFaceN)', 'normalize(cutTurn(vFaceN))').replace('dot(sunset, N)', 'dot(cutTurn(sunset), N)').replace('dot(sunset, U)', 'dot(cutTurn(sunset), U)').replace('mat3(viewMatrix) * fBend', 'mat3(viewMatrix) * cutHome(fBend)');
      f = f.replace('stepA = ray.xz', 'stepA = cutTurn(ray).xz').replace('stepB = ray.xz', 'stepB = cutTurn(ray).xz').replace('float turn = atan(rd.z, rd.x) * 15.;', 'vec3 rdIn = cutTurn(rd); float turn = atan(rdIn.z, rdIn.x) * 15.;');
      if (wet) f = f.replace('mirrorVP*vec4(p,1.)', 'mirrorVP*vec4(cutBack(p),1.)').replace('vec3 r=reflect(-v,n);', 'vec3 r=cutHome(reflect(-v,n));').replaceAll('dot(slope,sunset.xz)', 'dot(slope,cutTurn(sunset).xz)').replace('mat3(viewMatrix)*vec3(slope.x,0.,slope.y)', 'mat3(viewMatrix)*cutHome(vec3(slope.x,0.,slope.y))');
      sh.vertexShader = HEAD + v.replace(MAIN, VERTEX(m.userData.cutAt));
      sh.fragmentShader = HEAD + f.replace(MAIN, FRAGMENT);
    };
    m.customProgramCacheKey = () => name + '|seam';
    m.needsUpdate = true;
    owned.set(m, me);
    return m;
  }
  function own(m, flat) {
    if (!m || m.isRawShaderMaterial || owned.get(m) === me) return m;
    if (!owned.has(m)) return patch(m, flat);
    if (!copies.has(m)) {
      const [before, name] = owned.get(m).first.get(m);
      copies.set(m, patch(twin(m, before, name), flat));
    }
    return copies.get(m);
  }
  const held_ = new Set();
  me.first = new WeakMap();
  const solids = [false, true].map(flat => patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), flat));
  function depth(m, flat) {
    if (!(m?.alphaTest > 0 && (m.map || m.alphaMap))) return solids[+flat];
    if (!alphas.has(m)) alphas.set(m, patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaMap: m.alphaMap, alphaTest: m.alphaTest }), flat));
    return alphas.get(m);
  }
  function note(m, flat) { if (!m || standing(m)) return m; if (!owned.has(m)) { me.first.set(m, [m.onBeforeCompile, m.customProgramCacheKey()]); held_.add(m); } return own(m, flat); }
  function wire(root, flat = false) {
    root.traverse(q => {
      if (!q.material || flat && /^(bld|bt)-/.test(q.name)) return;
      const m = q.material;
      if (Array.isArray(m)) q.material = m.map(k => note(k, flat)); else { const n = note(m, flat); if (n !== m) q.material = n; }
      if (q.isMesh && !q.customDepthMaterial) q.customDepthMaterial = depth(Array.isArray(m) ? m[0] : m, flat);
    });
  }
  function light(ao) {
    ground.uAO.value = ao.contact; ground.uIrradiance.value = ao.bounce; ground.uProbes.value = ao.probes; ground.uAOBox.value.set(...ao.box);
  }
  function place(lead) {
    const fill = (mat, from, to) => { const o = convert(from, to, 0, 0), x = convert(from, to, 1, 0), z = convert(from, to, 0, 1); mat.set(x[0] - o[0], z[0] - o[0], o[0], x[1] - o[1], z[1] - o[1], o[1], 0, 0, 1); };
    fill(u.uCutInto.value, lead, key); fill(u.uCutBack.value, key, lead);
    u.uCutLeads.value = lead === key ? 1 : 0;
  }
  place(key);
  const holds = e => {
    const b = u.uCutBox.value, w = image.width, cell = b.z / w;
    for (let i = 0; i < e.length; i += 7) for (let k = 0; k <= 4; k++) for (const d of [.4, 0, -.4]) {
      const [E, N] = out(m, e[i] + (e[i + 2] - e[i]) * k / 4 + e[i + 4] * d, e[i + 1] + (e[i + 3] - e[i + 1]) * k / 4 + e[i + 5] * d);
      if (image.data[Math.floor((N - b.y) / cell) * w + Math.floor((E - b.x) / cell)] >> 4 !== INDEX[key]) return false;
    }
    return true;
  };
  const at = new THREE.Vector3();
  const look = () => { const e = eyeUniform.value, v = at.set(e.x, e.z, 1).applyMatrix3(u.uCutInto.value); eye.value.set(v.x, e.y, v.y, e.w); };
  const dispose = () => { for (const m of held_) { forget(m); const [f, k] = me.first.get(m); m.onBeforeCompile = f; m.customProgramCacheKey = named(k); owned.delete(m); m.dispose(); } held_.clear(); map.dispose(); for (const m of solids) m.dispose(); for (const m of [...alphas.values(), ...copies.values()]) m.dispose(); };
  return Object.assign(me, { key, ...borrow(key, looks), wire, light, place, look, holds, dispose, road: edgeRoads(key, edge), street });
}

function edgeRoads(key, edge) {
  const b = MAPS[key].box, list = edge.roads.map(r => ({ p: [r[0], r[1]], q: [r[2], r[3]], width: r[4], name: edge.names[r[5]] }));
  return (mid, face, inner) => {
    if (mid[0] > b[0] + 25 && mid[0] < b[2] - 25 && mid[1] > b[1] + 25 && mid[1] < b[3] - 25) return null;
    const x = mid[0] + face[0] * 2, z = mid[1] + face[1] * 2;
    let best = null, away = inner ? inner.dist : Infinity;
    for (const r of list) {
      const dx = r.q[0] - r.p[0], dz = r.q[1] - r.p[1], t = Math.max(0, Math.min(1, ((x - r.p[0]) * dx + (z - r.p[1]) * dz) / (dx * dx + dz * dz || 1)));
      const cx = r.p[0] + t * dx, cz = r.p[1] + t * dz, d = Math.hypot(cx - x, cz - z);
      if (d < away) { away = d; best = { x: cx, z: cz, dist: d, name: r.name, width: r.width, type: 'street' }; }
    }
    return best;
  };
}

const OFF = 1 << 29, spot = new THREE.Vector3();
export function trim(c, joined) {
  const from = c.group.matrixWorld;
  const visit = o => {
    if (o.isMesh && !o.isInstancedMesh && o.geometry?.attributes.position) {
      let away = false;
      if (joined.length) {
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        const b = o.geometry.boundingSphere, wide = b.radius * o.scale.x;
        if (wide < 260) {
          spot.copy(b.center).applyMatrix4(o.matrixWorld).applyMatrix4(spare.copy(from).invert());
          const who = ownerAt(c.key, spot.x, spot.z);
          away = who !== c.key && joined.includes(who) && seamGap(c.key, who, spot.x, spot.z) > wide + 110;
        }
      }
      o.layers.mask = away ? OFF : 1;
    }
    for (const k of o.children) visit(k);
  };
  for (const g of [c.world.buildingGroup, c.buildings.group, c.heroes.group]) visit(g);
}
const spare = new THREE.Matrix4();
