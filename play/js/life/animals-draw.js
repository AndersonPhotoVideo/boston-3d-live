import { SURF_U } from '../surfaces.js';
import { share } from '../squeeze.js';
import { STREET } from './people-draw.js';

export const BONES = 24, HEAD = 2, WIDTH = HEAD + BONES * 2, ROW = WIDTH * 4;
export const ROWS = { desktop: [16, 40, 72], phone: [8, 20, 44] };
export const DECALS = { desktop: 128, phone: 72 };
const DIR = new URL('../../assets/animals/', import.meta.url).href;
let shared = null, wait = null;

async function load() {
  const get = async f => { const r = await fetch(DIR + f); if (!r.ok) throw Error(f + ' ' + r.status); return r; };
  const [meta, bin, clips, skin] = await Promise.all([get('shapes.json').then(r => r.json()), get('shapes.bin').then(r => r.arrayBuffer()), get('clips.json').then(r => r.json()),
    get('skins.webp').then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))]);
  return { meta, bin, clips, skin };
}

const VERT = `
precision highp int;
uniform highp usampler2D aGeo, aIdx;
uniform highp sampler2D aPose;
uniform ivec2 aTab[KINDS];
attribute float row;
varying vec2 vAUv;
varying vec3 vPWorld;
flat varying float vADeep;
flat varying vec2 vAKind;
#ifdef TWIN
uniform float uClock;
varying float vTwin;
#endif
vec3 aPos, aNor;
vec3 aSpin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void animal() {
  int r = int(row);
  vec4 h0 = texelFetch(aPose, ivec2(0, r), 0), h1 = texelFetch(aPose, ivec2(1, r), 0);
  #ifdef TWIN
  ivec2 t = aTab[int(h1.x) / 3 * 3 + 1];
  #else
  ivec2 t = aTab[int(h1.x)];
  #endif
  if (gl_VertexID >= t.y || h0.w <= 0.) { aPos = vec3(0., -1e4, 0.); aNor = vec3(0., 1., 0.); return; }
  int c = t.x + gl_VertexID, v = int(texelFetch(aIdx, ivec2(c & 1023, c >> 10), 0).r);
  uvec4 a = texelFetch(aGeo, ivec2((v & 511) * 2, v >> 9), 0), b = texelFetch(aGeo, ivec2((v & 511) * 2 + 1, v >> 9), 0);
  vec3 p = (vec3(a.xyz) / 65535. - .5) * SPAN;
  vec2 o = vec2(a.w & 255u, a.w >> 8) / 127.5 - 1.;
  vec3 n = vec3(o, 1. - abs(o.x) - abs(o.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x < 0. ? -1. : 1., n.y < 0. ? -1. : 1.); n = normalize(n);
  vAUv = vec2(b.xy) / 65535.;
  float w = float(b.w) / 65535.;
  aPos = vec3(0.); aNor = vec3(0.);
  for (int i = 0; i < 2; i++) {
    float k = i == 0 ? w : 1. - w; if (k < .004) continue;
    int j = ${HEAD} + int(i == 0 ? b.z & 255u : b.z >> 8) * 2;
    vec4 q = texelFetch(aPose, ivec2(j, r), 0), m = texelFetch(aPose, ivec2(j + 1, r), 0);
    aPos += k * (m.xyz + aSpin(q, p * m.w)); aNor += k * aSpin(q, n);
  }
  aPos = aPos * h0.w + h0.xyz; aNor = normalize(aNor); vPWorld = aPos; vAKind = h1.yz; vADeep = h1.w - .012;
  #ifdef TWIN
  vADeep = -1e4;
  vec3 E = cameraPosition, F = vec3(aPos.x, 2. * h1.w - max(aPos.y, h1.w), aPos.z); float deep = h1.w - F.y;
  F.xz += sin(vec2(F.y * 31. + uClock * 2.3, F.y * 23. - uClock * 1.9 + F.x * 3.)) * min(.018, deep * .07);
  float far = distance(F, E), tilt = far - distance(h0.xyz, E); vec3 P = E + (F - E) * (E.y - h1.w) / max(.01, E.y - F.y) * (.9965 + .0016 * clamp(tilt, -1., 1.));
  vTwin = (E.y - h1.w) / max(.01, distance(P, E)); aPos = P; aNor.y = -aNor.y;
  #endif
}`;

const FRAG = `
uniform sampler2D aSkin;
uniform sampler2D uAO, uIrradiance; uniform vec4 uAOBox; uniform float uNight, uLampGain;
varying vec2 vAUv;
varying vec3 vPWorld;
flat varying float vADeep;
flat varying vec2 vAKind;
#ifdef TWIN
varying float vTwin;
#endif`;

function material(T, A, twin) {
  const m = new T.MeshStandardMaterial({ roughness: .96, metalness: 0, side: T.DoubleSide, transparent: twin });
  if (twin) m.defines = { ...m.defines, TWIN: 1 };
  const own = { aGeo: { value: A.geo }, aIdx: { value: A.idx }, aPose: { value: A.pose }, aTab: { value: A.tab }, aSkin: { value: A.skin }, uClock: A.clock,
    uAO: SURF_U.uAO, uIrradiance: SURF_U.uIrradiance, uAOBox: SURF_U.uAOBox, uNight: SURF_U.uNight, uLampGain: SURF_U.uLampGain };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT.replace('KINDS', A.tab.length / 2).replace('SPAN', A.meta.span.toFixed(4)))
      .replace('#include <beginnormal_vertex>', 'animal();\nvec3 objectNormal = aNor;').replace('#include <begin_vertex>', 'vec3 transformed = aPos;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG + `\nconst vec4 FUR = vec4(${A.meta.fur.map(v => v.toFixed(5)).join()});`)
      .replace('#include <map_fragment>', `
        if (vAKind.x < 1.) { float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (g > vAKind.x) discard; }
        if (vPWorld.y < vADeep) discard;
        vec4 aC = texture2D(aSkin, vAUv); if (aC.a < .42) discard;
        vec2 aF = (vAUv - FUR.xy) / (FUR.zw - FUR.xy); if (aF.x > 0. && aF.x < 1. && aF.y > 0. && aF.y < 1. && abs(aF.y - .5) > .29 && abs(dot(normalize(cross(dFdx(vPWorld), dFdy(vPWorld))), normalize(cameraPosition - vPWorld))) < .25 + .45 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;
        diffuseColor.rgb = mix(aC.rgb / 12.92, pow((aC.rgb + .055) / 1.055, vec3(2.4)), step(.04045, aC.rgb)) * vAKind.y;`)
      .replace('#include <lights_fragment_end>', STREET)
      .replace('#include <opaque_fragment>', twin ? 'diffuseColor.a = .16 + .62 * pow(1. - clamp(vTwin, 0., 1.), 2.);\noutgoingLight *= .82;\n#include <opaque_fragment>' : '#include <opaque_fragment>');
  };
  m.userData.cutAt = 'texelFetch(aPose, ivec2(0, int(row)), 0).xyz';
  m.customProgramCacheKey = () => twin ? 'animals twin' : 'animals';
  return m;
}

function decals(T, n) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), as = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
  for (const a of [at, as]) a.setUsage(T.DynamicDrawUsage);
  g.setAttribute('spot', at); g.setAttribute('look', as); g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uNight: SURF_U.uNight },
    vertexShader: `attribute vec4 spot, look; varying vec2 u; varying vec3 k;
      void main() { float a = spot.w, c = cos(a), s = sin(a); vec2 e = look.w > 1.5 ? vec2(1.) : vec2(1., 1.7), o = look.w > .5 && look.w < 1.5 ? vec2(0., .72) : vec2(0.);
        vec2 p = (position.xz + o) * look.x * e; u = position.xz; k = look.yzw;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(spot.x + c * p.x - s * p.y, spot.y, spot.z + s * p.x + c * p.y, 1.);
        if (look.w < .5) { vec3 at = vec3(spot.x + c * p.x - s * p.y, spot.y, spot.z + s * p.x + c * p.y), eye = cameraPosition - at; vec4 near = projectionMatrix * modelViewMatrix * vec4(at + eye * min(.4, .035 / max(eye.y, .05)), 1.); gl_Position.z = near.z / near.w * gl_Position.w; } }`,
    fragmentShader: `uniform float uNight; varying vec2 u; varying vec3 k;
      void main() { float d = length(u), a; vec3 c = vec3(0.);
        if (k.z < .5) { a = min(.9, k.x * (1.5 / (1. + d * d * 9.) + .25) * smoothstep(1., .45, d)); }
        else if (k.z < 1.5) { float y = (u.y + 1.) * .5, x = abs(u.x), arm = .07 + y * .80, w = .05 + .15 * y;
          float side = exp(-pow((x - arm + w * .5) / w, 2.)), crest = sin(x * 21. + y * 30. - k.y * 2.2), mid = sin(y * 40. - k.y * 5.) * smoothstep(arm * .8, 0., x) * (1. - y) * .5;
          a = (side * (.28 + .72 * crest) + mid) * k.x * smoothstep(1., .25, y) * smoothstep(0., .08, y); c = vec3(a > 0. ? 1. : 0.); a = abs(a); }
        else { float t = k.y, r = d - t, e = exp(-r * r * 220.) - .7 * exp(-(r + .09) * (r + .09) * 260.) + .45 * exp(-(r + .2) * (r + .2) * 300.);
          a = e * k.x * (1. - t) * smoothstep(1., .9, d); c = vec3(a > 0. ? 1. : 0.); a = abs(a); }
        gl_FragColor = vec4(c * mix(vec3(.82, .9, 1.), vec3(.10, .13, .18), uNight), a); }` });
  m.userData.cutAt = 'spot.xyz';
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; o.name = 'Animal shade and wakes'; return o;
}

const texture = T => (data, w, h, format, type, internal) => { const t = new T.DataTexture(data, w, h, format, type); t.internalFormat = internal; t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; return t; };

export function* drawSteps(T, mobile) {
  const tex = texture(T);
  if (!shared) {
    const L = yield (wait ||= load()), { meta } = L, rowsG = Math.ceil(meta.verts / 512), rowsI = Math.ceil(meta.indices / 1024), A = { meta, clips: L.clips };
    const g = new Uint16Array(512 * 8 * rowsG); g.set(new Uint16Array(L.bin, 0, meta.verts * 8));
    const i = new Uint16Array(1024 * rowsI); i.set(new Uint16Array(L.bin, meta.verts * 16, meta.indices));
    A.geo = tex(g, 1024, rowsG, T.RGBAIntegerFormat, T.UnsignedShortType, 'RGBA16UI'); A.idx = tex(i, 1024, rowsI, T.RedIntegerFormat, T.UnsignedShortType, 'R16UI'); yield;
    const t = new T.Texture(L.skin); t.flipY = false; t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; A.skin = share(t);
    A.tab = new Int32Array(meta.kinds.flatMap(k => [k.first, k.count]));
    A.kind = {}; meta.kinds.forEach((k, n) => { ((A.kind[k.name] ||= [[], []])[k.fly ? 1 : 0]).push(n); });
    for (const k of Object.values(A.kind)) if (!k[1].length) k[1] = k[0];
    shared = A; yield;
  }
  const rows = ROWS[mobile ? 'phone' : 'desktop'], spots = DECALS[mobile ? 'phone' : 'desktop'], total = rows[0] + rows[1] + rows[2], A = { ...shared, rows, spots }, group = new T.Group();
  A.data = new Float32Array(ROW * total); A.pose = tex(A.data, WIDTH, total, T.RGBAFormat, T.FloatType, 'RGBA32F'); A.clock = { value: 0 }; A.mat = material(T, A, false);
  A.meshes = rows.map((n, l) => {
    const g = new T.InstancedBufferGeometry(), first = rows.slice(0, l).reduce((a, b) => a + b, 0), count = Math.max(...A.meta.kinds.filter((_, i) => i % 3 === l).map(k => k.count));
    g.setAttribute('position', new T.BufferAttribute(new Uint8Array(count), 1)); g.setAttribute('row', new T.InstancedBufferAttribute(new Float32Array(n).map((_, i) => first + i), 1)); g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
    const m = new T.Mesh(g, A.mat); m.frustumCulled = false; m.receiveShadow = true; m.visible = false; m.name = 'Animals ' + l; group.add(m); return m;
  });
  {
    const g = new T.InstancedBufferGeometry(), count = Math.max(...A.meta.kinds.filter((_, i) => i % 3 === 1).map(k => k.count));
    A.twins = new T.InstancedBufferAttribute(new Float32Array(mobile ? 22 : 44), 1).setUsage(T.DynamicDrawUsage); g.setAttribute('position', new T.BufferAttribute(new Uint8Array(count), 1)); g.setAttribute('row', A.twins); g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
    A.twin = new T.Mesh(g, material(T, A, true)); A.twin.frustumCulled = false; A.twin.visible = false; A.twin.renderOrder = 2; A.twin.name = 'Animal reflections'; group.add(A.twin);
  }
  A.decal = decals(T, spots); A.decal.visible = false; group.add(A.decal);
  return { group, ...A, first: [0, rows[0], rows[0] + rows[1]],
    flush(n, d, m = 0) {
      A.clock.value = performance.now() / 1000 % 1000; A.twin.geometry.instanceCount = m; A.twin.visible = m > 0; if (m) A.twins.needsUpdate = true;
      A.meshes.forEach((m, l) => { m.geometry.instanceCount = n[l]; m.visible = n[l] > 0; });
      if (n[0] + n[1] + n[2]) A.pose.needsUpdate = true;
      const g = A.decal.geometry; g.instanceCount = d; A.decal.visible = d > 0;
      if (d) for (const k of ['spot', 'look']) { const a = g.attributes[k]; a.clearUpdateRanges?.(); a.addUpdateRange?.(0, d * 4); a.needsUpdate = true; }
    },
    dispose() { A.pose.dispose(); A.mat.dispose(); A.twin.material.dispose(); A.twin.geometry.dispose(); A.meshes.forEach(m => m.geometry.dispose()); A.decal.geometry.dispose(); A.decal.material.dispose(); } };
}
