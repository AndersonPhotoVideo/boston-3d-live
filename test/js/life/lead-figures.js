import { SURF_U } from '../surfaces.js';
import { share } from '../squeeze.js';
import { HEAD_TEXELS, STREET, ROOM, JAW } from './people-draw.js';

const DIR = new URL('../../assets/people/', import.meta.url).href;
export const LEADS = { mack: 0, fitzy: 1 };
let asked = null, picture = null;

async function read(mobile) {
  const get = async f => { const r = await fetch(DIR + f); if (!r.ok) throw Error(f + ' ' + r.status); return r; };
  const [bin, map] = await Promise.all([get('leads.bin').then(r => r.arrayBuffer()).then(b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),
    get('leads.webp').then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(mobile ? { resizeWidth: 1536, resizeQuality: 'high' } : {}) }))]);
  const src = new Uint8Array(bin), size = new DataView(bin).getUint32(0, true), heads = JSON.parse(new TextDecoder().decode(src.subarray(4, 4 + size))); let at = 4 + size;
  const wide = n => { const o = new Uint16Array(n); let v = 0; for (let i = 0; i < n; i++) o[i] = v = v + (src[at + i] | src[at + n + i] << 8) & 65535; at += n * 2; return o; };
  const slim = n => { const o = new Uint8Array(n); let v = 0; for (let i = 0; i < n; i++) o[i] = v = v + src[at + i] & 255; at += n; return o; };
  const weave = (list, n, k) => { const o = new list[0].constructor(n * k); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) o[i * k + j] = list[j][i]; return o; };
  for (const h of heads) {
    const n = h.points, w = [0, 1, 2, 3, 4].map(() => wide(n)), s = [...Array(11)].map(() => slim(n));
    h.position = weave(w.slice(0, 3).concat([new Uint16Array(n)]), n, 4); h.uv = weave(w.slice(3), n, 2); h.oct = weave([s[0], s[1], s[10], s[10]], n, 4); h.bone = weave(s.slice(2, 6), n, 4); h.wt = weave(s.slice(6, 10), n, 4);
    h.index = new Uint16Array(h.corners); let next = 0; for (let i = 0; i < h.corners; i++) { const v = next - (src[at + i] | src[at + h.corners + i] << 8); h.index[i] = v; if (v === next) next++; } at += h.corners * 2;
  }
  return { heads, map };
}

const VERT = `
uniform highp sampler2D pPose; uniform vec4 uMouth, uOwn; uniform float uNeck;
attribute float row; attribute vec4 oct, bone, wt;
varying vec2 vPUv; varying vec3 vPWorld; varying vec4 vVest; varying float vNeck, vKind_; flat varying vec4 vTop, vLow, vHair;
vec3 pPos, pNor;
vec3 pSpin(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec4 pInk(float c) { return vec4(floor(c / 65536.), mod(floor(c / 256.), 256.), mod(c, 256.), 0.) / 255.; }
void lead() {
  int r = int(row); vec4 h0 = texelFetch(pPose, ivec2(0, r), 0), h1 = texelFetch(pPose, ivec2(1, r), 0), h2 = texelFetch(pPose, ivec2(2, r), 0);
  vec3 p = position * 2.4 - vec3(1.2, .2, 1.2); vNeck = p.y - uNeck; vec2 o = oct.xy / 127.5 - 1.;
  vec3 n = vec3(o, 1. - abs(o.x) - abs(o.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x < 0. ? -1. : 1., n.y < 0. ? -1. : 1.); n = normalize(n);
  float kind = mod(oct.z, 8.), open = texelFetch(pPose, ivec2(${HEAD_TEXELS + 9}, r), 0).w; vKind_ = kind; bool own = kind < 2.5 || abs(kind - 5.) < .5; vPUv = own ? uv * uOwn.zw + uOwn.xy : uv;
  vVest = vec4(p, texelFetch(pPose, ivec2(${HEAD_TEXELS + 15}, r), 0).w > .5 ? 0. : 9.); for (int i = 0; i < 4; i++) if (bone[i] > 4.5 && bone[i] < 10.5) vVest.w += wt[i];
  if (open > .001 && oct.z > 7.5) {
    float u = min(1., abs(p.x - uMouth.x) / uMouth.z), s = max(0., uMouth.y - p.y);
    float k = -${JAW.turn} * open * max(sqrt(1. - u * u), smoothstep(0., .03, s)) * (1. - smoothstep(.055, .10, s)) * (1. - smoothstep(.035, .11, p.z - uMouth.w));
    mat2 q = mat2(cos(k), sin(k), -sin(k), cos(k)); vec2 c = vec2(uMouth.y + ${JAW.up}, ${JAW.back}); p.yz = c + q * (p.yz - c); n.yz = q * n.yz;
  }
  pPos = vec3(0.); pNor = vec3(0.);
  for (int i = 0; i < 4; i++) { float w = wt[i]; if (w < .003) continue; int k = ${HEAD_TEXELS} + int(bone[i] + .5) * 2; vec4 q = texelFetch(pPose, ivec2(k, r), 0); pPos += w * (texelFetch(pPose, ivec2(k + 1, r), 0).xyz + pSpin(q, p)); pNor += w * pSpin(q, n); }
  pPos = pPos * h0.w + h0.xyz; pNor = normalize(pNor); vPWorld = pPos; vTop = pInk(h1.y); vTop.a = h2.y; vLow = pInk(h1.z); vLow.a = h2.z; vHair = pInk(h1.w); vHair.a = h2.w;
}`;
const FRAG = `
uniform sampler2D pColour, pMask, pNormal, uMap, uAO, uIrradiance; uniform vec4 uAOBox; uniform vec4 uVest; uniform float uNight, uLampGain, uRoom;
varying vec2 vPUv; varying vec3 vPWorld; varying vec4 vVest; varying float vNeck, vKind_; flat varying vec4 vTop, vLow, vHair;
float pCloth, pGloss;
float pFold(float l, float own) { return clamp(pow(l / max(own, .0005) + .02, mix(.45, .75, smoothstep(.01, .12, own))), .12, 2.2); }
vec3 pVest(vec3 c, float l) {
  float up = clamp((vVest.y - uVest.y) / (uVest.z - uVest.y), 0., 1.), gap = vVest.z > .015 ? 1. : abs(vVest.x) - .02 - .05 * up, arm = min((.52 - vVest.w) * .12, uVest.w - abs(vVest.x)), hem = vVest.y - uVest.x - .02, d = min(min(gap, arm), hem);
  float on = smoothstep(0., .003, d), rim = smoothstep(.009, .012, min(gap, arm)) * smoothstep(.028, .031, hem);
  return mix(c, mix(vec3(.075, .006, .009), vec3(.42, .016, .025), rim) * (.72 + 9. * l), on);
}
vec3 pLin(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }`;

function material(T, D, h, cast) {
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }), f = D.meta.figures.findIndex(q => q.name === h.fig), F = D.meta.figures[f];
  const own = { pPose: { value: D.pose }, pColour: { value: D.colour }, pMask: { value: D.mask }, pNormal: { value: D.normal }, uMap: { value: picture }, uMouth: { value: new T.Vector4(...F.mouth) }, uNeck: { value: F.joints[10] }, uVest: { value: new T.Vector4(F.joints[34], F.joints[4], F.joints[16], Math.abs(F.joints[15]) + .012) }, uOwn: { value: new T.Vector4(h.atlas[0], 0, h.atlas[1], 1) }, uRoom: ROOM };
  for (const k of ['uAO', 'uIrradiance', 'uAOBox', 'uNight', 'uLampGain']) own[k] = SURF_U[k];
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <beginnormal_vertex>', 'lead(); vec3 objectNormal = pNor;').replace('#include <begin_vertex>', 'vec3 transformed = pPos;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG)
      .replace('#include <map_fragment>', `
        float kind = floor(vKind_ + .5); bool pOwn = kind < 2.5 || kind == 5.; vec2 e0 = dFdx(vPUv), e1 = dFdy(vPUv); vec3 pC; pCloth = pOwn && kind != 2. ? 1. : 0.; pGloss = kind == 3. ? .55 : 1.;
        if (pOwn) { pC = pLin(textureGrad(uMap, vPUv, e0, e1).rgb); float l = dot(pC, vec3(.2126, .7152, .0722)); if (kind == 0. && vTop.a > .0005) pC = vTop.rgb * vTop.rgb * pFold(l, vTop.a); if (kind != 1. && kind != 2. && vVest.w < 1.5) pC = pVest(pC, min(l, .03)); if (kind == 1. && vLow.a > .0005) pC = vLow.rgb * vLow.rgb * pFold(l, vLow.a); }
        else { pC = pLin(textureGrad(pColour, vPUv, e0, e1).rgb); vec4 pM = textureGrad(pMask, vPUv, e0, e1); if (vHair.a > .0005 && vNeck < 0.) { pM.r = max(pM.r, pM.b); pM.b = 0.; } pM.rg *= 1. - smoothstep(.055, .07, vNeck); float l = dot(pC, vec3(.2126, .7152, .0722));
          if (kind == 3.) pC = mix(pC, vLow.rgb * vLow.rgb * pFold(l, vLow.a), pM.g * step(.0005, vLow.a)); if (kind == 4.) pC = mix(pC, vHair.rgb * vHair.rgb * pFold(l, vHair.a), pM.b * step(.0005, vHair.a)); pCloth = max(pM.g * step(kind, 3.5), pM.b); }
        diffuseColor.rgb = pC;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.76, 1., pCloth);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= mix(pGloss, .22, pCloth);')
      .replace('#include <normal_fragment_maps>', `
        if (!pOwn) {
          vec3 g0 = dFdx(-vViewPosition), g1 = dFdy(-vViewPosition), a0 = cross(g1, normal), a1 = cross(normal, g0), tu = a0 * e0.x + a1 * e1.x, tv = a0 * e0.y + a1 * e1.y; float d = max(dot(tu, tu), dot(tv, tv));
          vec3 n = textureGrad(pNormal, vec2(vPUv.x, vPUv.y * ${(D.meta.size[1] / D.meta.nearH).toFixed(5)}), e0, e1).xyz * 2. - 1.; n.y = -n.y; n.xy *= .75 * (1. - smoothstep(.6, .95, length(n.xy)));
          if (d > 0.) normal = normalize(mat3(tu * inversesqrt(d), tv * inversesqrt(d), normal) * n);
        }`)
      .replace('#include <lights_fragment_end>', STREET + '\ntotalEmissiveRadiance += diffuseColor.rgb * uRoom * (.75 + .25 * inverseTransformDirection(normal, viewMatrix).y);');
  };
  m.userData.cutAt = 'texelFetch(pPose, ivec2(0, int(row)), 0).xyz';
  m.customProgramCacheKey = () => 'lead';
  return m;
}

export async function leadFigures(T, D, { mobile, most = 2, only } = {}) {
  const L = await (asked ||= read(mobile).catch(e => { asked = null; throw e; })), group = new T.Group(), made = [];
  if (!picture) { picture = new T.Texture(L.map); picture.flipY = false; picture.colorSpace = T.NoColorSpace; picture.minFilter = T.LinearMipmapLinearFilter; picture.anisotropy = 4; picture.needsUpdate = true; share(picture); }
  L.heads.forEach((h, i) => {
    if (only !== undefined && only !== i) return;
    const g = new T.InstancedBufferGeometry(), a = h.attributes ||= { position: new T.BufferAttribute(h.position, 4, true), uv: new T.BufferAttribute(h.uv, 2, true), oct: new T.BufferAttribute(h.oct, 4), bone: new T.BufferAttribute(h.bone, 4), wt: new T.BufferAttribute(h.wt, 4, true), index: new T.BufferAttribute(h.index, 1) };
    for (const k of ['position', 'uv', 'oct', 'bone', 'wt']) g.setAttribute(k, a[k]); g.setAttribute('normal', a.position); g.setIndex(a.index);
    const row = new T.InstancedBufferAttribute(new Float32Array(most), 1); row.setUsage(T.DynamicDrawUsage); g.setAttribute('row', row); g.instanceCount = 0; g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
    const m = new T.Mesh(g, material(T, D, h)); m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 2; m.visible = false; m.name = 'Lead ' + h.name; group.add(m); made[i] = { g, m, row, n: 0 };
  });
  group.name = 'Leads';
  return {
    group, heads: L.heads,
    add(i, r) { const q = made[i]; if (!q || q.n >= most) return false; q.row.array[q.n++] = r; return true; },
    flush() { for (const q of made) if (q) { q.g.instanceCount = q.n; q.m.visible = q.n > 0; if (q.n) q.row.needsUpdate = true; q.n = 0; } },
  };
}
