// Draws everybody in a handful of draw calls. The figures (assets/people/) lie in textures, not in geometry: the vertex
// shader looks up each corner by number, so one instanced draw can hold any mix of figures. Each person owns one row of
// the `pose` texture: who they are and where, then the 19 bones people-motion.js worked out this frame.
import { SURF_U } from '../surfaces.js';
import { share } from '../squeeze.js';
import { build, BONES, POSE } from './people-motion.js';

export const HEAD_TEXELS = 4, WIDTH = HEAD_TEXELS + BONES.length * 2, ROW = WIDTH * 4;
export const JAW = { turn: .15, up: .03, back: .01, at: HEAD_TEXELS * 4 + 39 };
export const ROWS = { desktop: [22, 84, 210], phone: [8, 24, 58] };
const DIR = new URL('../../assets/people/', import.meta.url).href;
let shared = null;

async function load(T, mobile) {
  const get = async f => { const r = await fetch(DIR + f); if (!r.ok) throw Error(f + ' ' + r.status); return r; };
  const picture = async (f, w) => createImageBitmap(await (await get(f)).blob(), { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(w ? { resizeWidth: w, resizeQuality: 'high' } : {}) });
  const meta = await (await get('people.json')).json();
  const [bin, colour, mask, normal] = await Promise.all([get('people.bin').then(r => r.arrayBuffer()).then(b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), picture('colour.webp', mobile ? meta.size[0] * 2 / 3 : 0), picture('mask.webp'), picture('normal.webp', mobile ? 1280 : 0)]);
  return { meta, bin: await unpack(bin, meta), colour, mask, normal };
}

// The file keeps differences between neighbours, high and low bytes apart, because that zips to half the size (S/pack.py).
async function unpack(buf, meta) {
  const n = meta.points, m = meta.corners, src = new Uint8Array(buf), out = new Uint16Array(2048 * meta.geoRows * 4 + 2048 * meta.idxRows), breathe = () => new Promise(r => setTimeout(r));
  for (let k = 0; k < 8; k++) { let v = 0; const lo = k * 2 * n, hi = lo + n; for (let i = 0; i < n; i++) { v = v + (src[lo + i] | src[hi + i] << 8) & 65535; out[i * 8 + k] = v; } if (k % 3 === 2) await breathe(); }
  const lo = 16 * n, hi = lo + m, at = 2048 * meta.geoRows * 4; let next = 0;
  for (const f of meta.figures) for (const [first, count] of f.lods) { next = 0; for (let i = first; i < first + count; i++) { const v = next - (src[lo + i] | src[hi + i] << 8); out[at + i] = v; if (v === next) next++; } }
  return out.buffer;
}

const VERT = /* glsl */`
precision highp int;
uniform highp usampler2D pGeo, pIdx;
uniform highp sampler2D pPose;
uniform ivec4 pTab[PLACES];
uniform vec4 pMouth[FIGURES];
attribute float row;
varying vec2 vPUv;
varying vec3 vPWorld;
varying float vNeck;
flat varying vec4 vTop, vLow, vHair;
flat varying vec2 vKind;
vec3 pPos, pNor;
vec3 pSpin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 pInk(float c) { return vec4(floor(c / 65536.), mod(floor(c / 256.), 256.), mod(c, 256.), 0.) / 255.; }
void person() {
  int lod = int(row) / 1024, r = int(row) - lod * 1024;
  vec4 h0 = texelFetch(pPose, ivec2(0, r), 0), h1 = texelFetch(pPose, ivec2(1, r), 0), h2 = texelFetch(pPose, ivec2(2, r), 0);
  ivec4 t = pTab[int(h1.x) * 3 + lod];                  // first corner, corners, first point, -
  if (gl_VertexID >= t.y || h0.w <= 0.) { pPos = vec3(0., -1e4, 0.); pNor = vec3(0., 1., 0.); return; }
  int c = t.x + gl_VertexID, v = t.z + int(texelFetch(pIdx, ivec2(c & 2047, c >> 11), 0).r);
  uvec4 a = texelFetch(pGeo, ivec2((v & 1023) * 2, v >> 10), 0), b = texelFetch(pGeo, ivec2((v & 1023) * 2 + 1, v >> 10), 0);
  vec3 p = vec3(a.xyz) / 65535. * 2.4 - vec3(1.2, .2, 1.2); vNeck = p.y - float(t.w) * .001;
  vec2 o = vec2(a.w & 255u, a.w >> 8) / 127.5 - 1.;
  vec3 n = vec3(o, 1. - abs(o.x) - abs(o.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x < 0. ? -1. : 1., n.y < 0. ? -1. : 1.); n = normalize(n);
  vPUv = vec2(b.xy) / 65535.;
  float open = texelFetch(pPose, ivec2(${HEAD_TEXELS + 9}, r), 0).w;
  if (open > .001 && (b.z >> 15) == 1u) {
    vec4 m = pMouth[int(h1.x)]; float u = min(1., abs(p.x - m.x) / m.z), s = max(0., m.y - p.y);
    float k = -${JAW.turn} * open * max(sqrt(1. - u * u), smoothstep(0., .03, s)) * (1. - smoothstep(.055, .10, s)) * (1. - smoothstep(.035, .11, p.z - m.w));
    mat2 q = mat2(cos(k), sin(k), -sin(k), cos(k)); vec2 c = vec2(m.y + ${JAW.up}, ${JAW.back}); p.yz = c + q * (p.yz - c); n.yz = q * n.yz;
  }
  float w0 = float(b.w & 255u) / 255., w1 = float(b.w >> 8) / 255.;
  pPos = vec3(0.); pNor = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float w = i == 0 ? w0 : i == 1 ? w1 : max(0., 1. - w0 - w1); if (w < .004) continue;
    int k = ${HEAD_TEXELS} + int(b.z >> uint(5 * i) & 31u) * 2;
    vec4 q = texelFetch(pPose, ivec2(k, r), 0); vec3 m = texelFetch(pPose, ivec2(k + 1, r), 0).xyz;
    pPos += w * (m + pSpin(q, p)); pNor += w * pSpin(q, n);
  }
  pPos = pPos * h0.w + h0.xyz; pNor = normalize(pNor);
  vPWorld = pPos; vTop = pInk(h1.y); vTop.a = h2.y; vLow = pInk(h1.z); vLow.a = h2.z; vHair = pInk(h1.w); vHair.a = h2.w; vKind = vec2(float(lod), h2.x);
}`;
const FRAG = /* glsl */`
uniform sampler2D pColour, pMask, pNormal;
uniform sampler2D uAO, uIrradiance; uniform vec4 uAOBox; uniform float uNight, uLampGain;
varying vec2 vPUv;
varying vec3 vPWorld;
flat varying vec4 vTop, vLow, vHair;
flat varying vec2 vKind;
varying float vNeck;
vec4 pM;
float pFold(float l, float own) { return clamp(pow(l / max(own, .0005) + .02, mix(.45, .75, smoothstep(.01, .12, own))), .12, 2.2); }`;

// After three's own lights: the light the street throws back, and the pools under the lamps at night. Needs uAO, uIrradiance, uAOBox, uNight, uLampGain, vPWorld.
export const ROOM = { value: 0 };
export const STREET = /* glsl */`#include <lights_fragment_end>
        {
          vec2 at = (vPWorld.xz - uAOBox.xy) / uAOBox.zw, m = min(at, 1. - at) * uAOBox.zw; float in_ = smoothstep(0., 5., min(m.x, m.y));
          vec3 b = texture2D(uIrradiance, at).rgb; b = mix(b, vec3(dot(b, vec3(.21, .72, .07))), .4) * 1.5;
          reflectedLight.indirectDiffuse *= mix(vec3(1.), clamp(b, .55, 1.5), in_) * mix(.72, 1., smoothstep(0., .9, vPWorld.y - .0));
          float lamp = texture2D(uAO, at).g * in_ * uNight;
          vec3 up = inverseTransformDirection(normal, viewMatrix);
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .70, .38) * lamp * uLampGain * (.55 + .75 * max(0., up.y * .8 + .35)); }`;

function material(T, A, mobile, room) {
  const m = new T.MeshStandardMaterial({ roughness: .93, metalness: 0 });
  const own = { pGeo: { value: A.geo }, pIdx: { value: A.idx }, pPose: { value: A.pose }, pTab: { value: A.tab }, pMouth: { value: A.mouth }, pColour: { value: A.colour }, pMask: { value: A.mask }, pNormal: { value: A.normal },
    uAO: SURF_U.uAO, uIrradiance: SURF_U.uIrradiance, uAOBox: SURF_U.uAOBox, uNight: SURF_U.uNight, uLampGain: SURF_U.uLampGain, uRoom: room ? ROOM : { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT.replace('PLACES', A.tab.length / 4).replace('FIGURES', A.mouth.length / 4))
      .replace('#include <beginnormal_vertex>', 'person();\nvec3 objectNormal = pNor;').replace('#include <begin_vertex>', 'vec3 transformed = pPos;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRoom;\n' + FRAG)
      .replace('#include <map_fragment>', /* glsl */`
        if (vKind.y < 1.) { float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (g > vKind.y) discard; }   // far people thin out instead of popping
        vec3 pC = texture2D(pColour, vPUv).rgb; pC = mix(pC / 12.92, pow((pC + .055) / 1.055, vec3(2.4)), step(.04045, pC));
        pM = texture2D(pMask, vPUv); if (vHair.a > .0005 && vNeck < 0.) { pM.r = max(pM.r, pM.b); pM.b = 0.; } pM.rg = mix(pM.rg, smoothstep(.45, .75, pM.rg), smoothstep(-.06, -.03, vNeck)) * (1. - smoothstep(.055, .07, vNeck));
        { float l = dot(pC, vec3(.2126, .7152, .0722)); vec3 tint;   // the cloth keeps its own folds; on dark cloth they are softened, or they would turn to blotches
          tint = vTop.rgb * vTop.rgb * pFold(l, vTop.a); pC = mix(pC, tint, pM.r * step(.0005, vTop.a));
          tint = vLow.rgb * vLow.rgb * pFold(l, vLow.a); pC = mix(pC, tint, pM.g * step(.0005, vLow.a));
          tint = vHair.rgb * vHair.rgb * pFold(l, vHair.a); pC = mix(pC, tint, pM.b * step(.0005, vHair.a)); }
        diffuseColor.rgb = pC;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.76, roughness, clamp(pM.r + pM.g + pM.b, 0., 1.));')
      .replace('#include <normal_fragment_maps>', /* glsl */`
        if (vKind.x < .5) {
          vec3 e0 = dFdx(-vViewPosition), e1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vPUv), s1 = dFdy(vPUv);
          vec3 a0 = cross(e1, normal), a1 = cross(normal, e0), tu = a0 * s0.x + a1 * s1.x, tv = a0 * s0.y + a1 * s1.y; float d = max(dot(tu, tu), dot(tv, tv));
          vec3 n = texture2D(pNormal, vec2(vPUv.x, vPUv.y * ${(A.meta.size[1] / A.meta.nearH).toFixed(5)})).xyz * 2. - 1.; n.y = -n.y; n.xy *= .75 * (1. - smoothstep(.6, .95, length(n.xy)));   // the scan's torn edges give wild normals: leave those out
          if (d > 0.) normal = normalize(mat3(tu * inversesqrt(d), tv * inversesqrt(d), normal) * n);
        }`)
      .replace('#include <lights_fragment_end>', STREET + '\ntotalEmissiveRadiance += diffuseColor.rgb * uRoom * (.75 + .25 * inverseTransformDirection(normal, viewMatrix).y);');
  };
  m.userData.cutAt = 'texelFetch(pPose, ivec2(0, int(row) % 1024), 0).xyz';
  m.customProgramCacheKey = () => 'people' + (mobile ? 'm' : '');
  return m;
}

// A soft dark patch under each person, and a tighter one under each foot that is down.
function shade(T, A, rows) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('row', new T.InstancedBufferAttribute(new Float32Array(rows * 3).map((_, i) => i), 1)); g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, uniforms: { pPose: { value: A.pose }, uNight: SURF_U.uNight },
    vertexShader: `uniform highp sampler2D pPose; attribute float row; varying vec2 u; varying float k;
      void main() { int r = int(row) / 3, w = int(row) - r * 3; vec4 h0 = texelFetch(pPose, ivec2(0, r), 0), f = texelFetch(pPose, ivec2(3, r), 0); float fade = texelFetch(pPose, ivec2(2, r), 0).x;
        float air = max(0., f.w - 1.), low = min(1., f.w); u = position.xz; vec3 c = h0.xyz; vec2 s;   // f.w: 0 standing, 1 on the ground, more: so high above it
        if (w == 0) { s = vec2(.42 + .5 * low + .3 * air); k = .34 / (1. + 2.5 * air); } else { int b = ${HEAD_TEXELS} + (w == 1 ? 13 : 17) * 2; vec4 q = texelFetch(pPose, ivec2(b, r), 0); vec3 j = w == 1 ? vec3(f.x, 0., f.y) : vec3(f.z, 0., f.y);
          vec3 p = texelFetch(pPose, ivec2(b + 1, r), 0).xyz + j + 2. * cross(q.xyz, cross(q.xyz, j) + q.w * j); c.xz += p.xz * h0.w; s = vec2(.19); k = .5 * (1. - smoothstep(.03, .2, p.y)) * (1. - low); }
        k *= fade; vec4 p4 = vec4(c + vec3(position.x * s.x, .012, position.z * s.y), 1.); gl_Position = projectionMatrix * modelViewMatrix * p4; if (h0.w <= 0.) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform float uNight; varying vec2 u; varying float k; void main() { float d = 1. - min(1., length(u)); gl_FragColor = vec4(0., 0., 0., k * d * d * (3. - 2. * d) * (1. - .35 * uNight)); }` });
  m.userData.cutAt = 'texelFetch(pPose, ivec2(0, int(row) / 3), 0).xyz';
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; return o;
}

const texture = T => (data, w, h, format, type, internal) => { const t = new T.DataTexture(data, w, h, format, type); t.internalFormat = internal; t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; return t; };

export function* drawSteps(T, mobile, own) {
  if (!shared) {
    const L = yield (load.wait ||= load(T, mobile)), { meta } = L, rows = ROWS[mobile ? 'phone' : 'desktop'], total = rows[0] + rows[1] + rows[2];
    const pic = (b, colour) => { const t = new T.Texture(b); t.flipY = false; t.colorSpace = T.NoColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return share(t); };
    const tex = texture(T), A = { meta, rows, total };
    A.geo = tex(new Uint16Array(L.bin, 0, 2048 * meta.geoRows * 4), 2048, meta.geoRows, T.RGBAIntegerFormat, T.UnsignedShortType, 'RGBA16UI'); yield;
    A.idx = tex(new Uint16Array(L.bin, 2048 * meta.geoRows * 8, 2048 * meta.idxRows), 2048, meta.idxRows, T.RedIntegerFormat, T.UnsignedShortType, 'R16UI'); yield;
    A.colour = pic(L.colour); A.mask = pic(L.mask); A.normal = L.normal && pic(L.normal);
    A.tab = new Int32Array([...meta.figures.flatMap(f => f.lods.flatMap(l => [l[0], l[1], l[2], Math.round(f.joints[10] * 1000)])), ...Array(12).fill(0)]); A.blank = meta.figures.length;
    A.mouth = new Float32Array([...meta.figures.flatMap(f => f.mouth), 0, 0, 1, 0]);
    A.bodies = meta.figures.map(f => build(f.joints, Object.assign(f.feet, { palm: f.palm, hip: f.body[2], name: f.name })));
    shared = A;
    yield;
  }
  const { meta } = shared, rows = own || shared.rows, total = rows[0] + rows[1] + rows[2], tex = texture(T), A = { ...shared, rows, total, data: new Float32Array(ROW * total) }, group = new T.Group();
  A.pose = tex(A.data, WIDTH, total, T.RGBAFormat, T.FloatType, 'RGBA32F');
  A.mat = material(T, A, mobile, !!own);
  A.geos = rows.map((n, l) => {
    const g = new T.InstancedBufferGeometry(), first = rows.slice(0, l).reduce((a, b) => a + b, 0), count = Math.max(...meta.figures.map(f => f.lods[l][1]));
    g.setAttribute('position', new T.BufferAttribute(new Uint8Array(count), 1)); g.setAttribute('row', new T.InstancedBufferAttribute(new Float32Array(Math.max(1, n)).map((_, i) => l * 1024 + first + i), 1)); g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4); return g;
  });
  A.shade = shade(T, A, total);
  A.geos.forEach((g, l) => { if (!A.rows[l]) return; const m = new T.Mesh(g, A.mat); m.frustumCulled = false; m.receiveShadow = true; m.name = 'People ' + l; group.add(m); });
  const s = new T.Mesh(A.shade.geometry, A.shade.material); s.frustumCulled = false; s.renderOrder = 3; s.name = 'People shade'; group.add(s);
  return { group, ...A, first: [0, A.rows[0], A.rows[0] + A.rows[1]],
    // n[l]: how many rows of each level are in use this frame
    flush(n) { for (let l = 0; l < 3; l++) { A.geos[l].instanceCount = n[l]; } A.pose.needsUpdate = true; A.shade.geometry.instanceCount = A.total * 3; },
    dispose() { A.pose.dispose(); } };
}
export { POSE };
