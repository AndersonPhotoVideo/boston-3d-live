import { GLTFLoader } from '../loaders/GLTFLoader.js';
import { tod } from '../night.js';
import { VERT_PARS, FRAG_PARS, MIRROR, CITY_LIGHT, OCCLUDE, KIT, streetTexture, createDials } from '../car.js';
import { CITY_NIGHT, halo } from './halo.js';

const files = new Map(), coats = new Map(), live = new Map();
let street = null;
const phone = () => !!globalThis.boston?.mobile;
const HOME = new URL('../../assets/vehicles/garage/', import.meta.url);

export function setCoat(id, coat) {
  if (coat) coats.set(id, coat); else coats.delete(id);
  for (const f of live.get(id) || []) f(coat);
}

const PAINT = {
  pars: `
uniform sampler2D uSeams, uLivery;
uniform vec3 uPaint, uFlop;
uniform vec4 uAtlas, uSheet, uSkinBox;
uniform vec3 uBlade[2];
uniform vec4 uTailLine;
uniform vec2 uSpill;
uniform float uFlake, uDressed;
int gView(vec3 n) { return abs(n.z) > .72 ? 2 : abs(n.x) > .62 ? 0 : 1; }
vec2 gSpot(int v) {
  float px = uAtlas.x, ax = abs(vObj.x), s = -vObj.z - uSkinBox.x, y = vObj.y - uSkinBox.y;
  if (v == 0) return vec2(s, y) / px;
  if (v == 1) return vec2(s, ax + .03) / px + vec2(0., uAtlas.y);
  return vec2(ax + .03, y) / px + vec2(vObjN.z > 0. ? 0. : 256., uAtlas.y + uAtlas.z);
}
vec2 gSeamAt(int v, vec2 q) { vec2 t = texture2D(uSeams, q / uSheet.xy).rg; return vec2((t.x - .50196) * .048, t.y); }
vec4 gDress(int v) {
  float s = -vObj.z - uSkinBox.x, y = uSkinBox.w - vObj.y, H = uSkinBox.w - uSkinBox.y, W = uSkinBox.z, L = uSheet.z; vec2 q;
  if (v == 0) q = vec2(s, y + (vObj.x > 0. ? 0. : H));
  else if (v == 1) q = vec2(s, W + vObj.x + 2. * H);
  else q = vec2(vObjN.z > 0. ? W + vObj.x : 3. * W - vObj.x, y + 2. * H + 2. * W);
  float lod = log2(max(length(fwidth(vObj)) * float(textureSize(uLivery, 0).x) / L, 1e-4)) - .6;
  return textureLod(uLivery, q / uSheet.zw, max(lod, 0.));
}
`,
  color: `
  vec3 gBase = vTint.rgb * vTint.rgb; float gPaint = step(.5, vSurf.w);
  if (gPaint > .5) { gBase *= uPaint; if (uDressed > .5) { vec4 l = gDress(gView(vObjN)); gBase = mix(gBase, l.rgb / max(l.a, .004), l.a); } }
  diffuseColor.rgb = gBase;
  `,
  material: 'material.clearcoatF0 = vec3(.065);',
  normal: `
  {
    float nv = saturate(dot(normal, normalize(vViewPosition))), e = 1. - nv;
    diffuseColor.rgb = mix(gBase * 1.06, gBase * uFlop, smoothstep(.30, .95, e) * .85);
    float px = length(fwidth(vObj)), k = (1. - smoothstep(.0003, .0016, px)) * uFlake;
    if (k > 0.) { vec3 f = gHash3(floor(vObj * 1500.)) - .5; normal = normalize(normal + f * .13 * k); diffuseColor.rgb *= 1. + (f.x + f.y) * .16 * k; }
  }
  if (vSurf.z > .03) {
    int v = gView(vObjN); vec2 q = gSpot(v); vec2 s = gSeamAt(v, q);
    if (s.y > .02) {
      vec2 g = vec2(gSeamAt(v, q + vec2(.8, 0.)).x - gSeamAt(v, q - vec2(.8, 0.)).x, gSeamAt(v, q + vec2(0., .8)).x - gSeamAt(v, q - vec2(0., .8)).x) / (1.6 * uAtlas.x);
      float d = abs(s.x), w = .0030 * s.y, wide = max(length(fwidth(vObj)) * .7, 1e-5);
      gSeam = clamp((w - d) / wide + .5, 0., 1.) * min(1., 2. * w / wide) * .97;
      float roll = clamp((w + .0042 - d) / .0042, 0., 1.) * s.y * (1. - smoothstep(.002, .006, wide));
      vec3 n = normalize(vObjN), into = v == 0 ? vec3(0., g.y, -g.x) : v == 1 ? vec3(g.y * sign(vObj.x), 0., -g.x) : vec3(g.x * sign(vObj.x), g.y, 0.); into -= n * dot(n, into);
      vec3 lean = normalMatrix * normalize(into + 1e-6) * (-sign(s.x) * roll * roll * .9);
      normal = normalize(normal + lean); nonPerturbedNormal = normalize(nonPerturbedNormal + lean);
    }
  }
  `,
  glow: `
  if (uNight > 0.) {
    vec3 p = vec3(abs(vObj.x), vObj.yz), e = uBlade[1] - uBlade[0]; float near = length(p - uBlade[0] - e * clamp(dot(p - uBlade[0], e) / max(dot(e, e), 1e-6), 0., 1.));
    vec2 b = vec2(max(0., max(uTailLine.x - p.x, p.x - uTailLine.y)), p.y - uTailLine.z); float bar = max(0., length(b) - .02) + max(0., uTailLine.w + p.z) * .8;
    totalEmissiveRadiance += gBase * uNight * (uSpill.x * vec3(1., .95, .86) * exp(-near * 17.) + uSpill.y * vec3(1.6, .05, .06) * exp(-bar * 22.));
  }
  ` + CITY_NIGHT,
};

function gather(half, solo) {
  const list = [half, half && 'flip', solo].filter(Boolean), out = { p: [], n: [], t: [], s: [], i: [] };
  let count = 0, index = 0;
  for (const g of list) { const h = g === 'flip' ? half : g; count += h.position.count; index += h.index.count; }
  const P = new Float32Array(count * 3), N = new Int16Array(count * 3), T = new Uint8Array(count * 4), S = new Uint8Array(count * 4), I = count > 65535 ? new Uint32Array(index) : new Uint16Array(index);
  let at = 0, k = 0;
  for (const g of list) {
    const flip = g === 'flip', h = flip ? half : g, n = h.position.count, m = flip ? -1 : 1, { scale, offset } = h;
    for (let i = 0; i < n; i++) {
      const o = (at + i) * 3;
      P[o] = (h.position.getX(i) * scale + offset.x) * m; P[o + 1] = h.position.getY(i) * scale + offset.y; P[o + 2] = h.position.getZ(i) * scale + offset.z;
      let x = h.oct.getX(i), y = h.oct.getY(i); const z = 1 - Math.abs(x) - Math.abs(y);
      if (z < 0) { const k = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(k)) * (y >= 0 ? 1 : -1); }
      const l = 32767 / Math.hypot(x, y, z); N[o] = x * l * m; N[o + 1] = y * l; N[o + 2] = z * l;
      for (const [to, from] of [[T, h.tint], [S, h.surf]]) { const q = (at + i) * 4; to[q] = from.getX(i) * 255 + 0.5; to[q + 1] = from.getY(i) * 255 + 0.5; to[q + 2] = from.getZ(i) * 255 + 0.5; to[q + 3] = from.getW(i) * 255 + 0.5; }
    }
    const ix = h.index;
    for (let i = 0; i < ix.count; i += 3) { I[k++] = at + ix.getX(i); I[k++] = at + ix.getX(i + (flip ? 2 : 1)); I[k++] = at + ix.getX(i + (flip ? 1 : 2)); }
    at += n;
  }
  return { P, N, T, S, I };
}

async function parts(THREE, name, lite) {
  const key = name + (lite ? '-phone' : '');
  if (files.has(key)) return files.get(key);
  const job = (async () => {
    const [gltf, sheet] = await Promise.all([new GLTFLoader().loadAsync(new URL(key + '.glb', HOME).href), new THREE.TextureLoader().loadAsync(new URL(name + '-seams.png', HOME).href)]);
    sheet.generateMipmaps = false; sheet.minFilter = THREE.LinearFilter; sheet.flipY = false;
    const raw = {}, geo = {}, meta = gltf.scene.userData;
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(n => {
      if (!n.isMesh) return;
      const a = n.geometry.attributes, scale = new THREE.Vector3(), offset = new THREE.Vector3();
      n.matrixWorld.decompose(offset, new THREE.Quaternion(), scale);
      raw[n.name] = { position: a.position, oct: a._oct, tint: a._tint, surf: a._surf, index: n.geometry.index, scale: scale.x, offset };
    });
    const make = d => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(d.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(d.N, 3, true));
      g.setAttribute('aTint', new THREE.BufferAttribute(d.T, 4, true)); g.setAttribute('aSurf', new THREE.BufferAttribute(d.S, 4, true)); g.setIndex(new THREE.BufferAttribute(d.I, 1));
      return g;
    };
    const single = r => make(gather(null, r)), other = r => {
      const d = gather(null, r);
      for (let i = 0; i < d.P.length; i += 3) { d.P[i] *= -1; d.N[i] *= -1; }
      for (let i = 0; i < d.I.length; i += 3) { const t = d.I[i + 1]; d.I[i + 1] = d.I[i + 2]; d.I[i + 2] = t; }
      return make(d);
    };
    const alone = new Set(meta.alone || []);
    for (const [n, r] of Object.entries(raw)) {
      if (n === 'solo') continue;
      if (/^(wheel|caliper)/.test(n)) { geo[n] = single(r); geo[n + '-'] = other(r); }
      else if (n === 'helm' || alone.has(n)) geo[n] = single(r);
      else geo[n] = make(gather(r, n === 'kit' ? raw.solo : null));
    }
    return { geo, meta, sheet };
  })();
  files.set(key, job); job.catch(() => files.delete(key));
  return job;
}

function dress(THREE, meta, draw, lite, sharp = 1) {
  const [, , , , , , s0, y0, len, W, y1] = meta.atlas, k = (lite ? 110 : 200) * sharp, H = y1 - y0, cv = document.createElement('canvas');
  cv.width = Math.round(len * k); cv.height = Math.round((3 * H + 2 * W) * k);
  const g = cv.getContext('2d'), kx = cv.width / len, ky = cv.height / (3 * H + 2 * W);
  const view = (x, y, w, h, f) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x * kx, y * ky, w * kx, h * ky); g.clip(); f(); g.restore(); };
  const write = (flip, cx, cy) => (t, x, y, h, style = {}) => {
    g.save(); const m = g.getTransform(); const X = m.a * x + m.e, Y = m.d * y + m.f;
    g.setTransform((flip ? -1 : 1) * kx / 200 * (style.sx || 1), 0, 0, ky / 200, X, Y); g.font = `${style.weight || 'bold'} ${h * 200}px ${style.font || '"Arial Narrow", Arial, sans-serif'}`; g.textAlign = style.align || 'center'; g.textBaseline = 'middle';
    if (style.skew) g.transform(1, 0, style.skew, 1, 0, 0);
    if (style.stroke) { g.lineWidth = (style.line || 0.02) * 200; g.lineJoin = 'round'; g.strokeStyle = style.stroke; g.strokeText(t, 0, 0); }
    g.fillStyle = style.fill || '#fff'; g.fillText(t, 0, 0); g.restore();
  };
  const api = {
    g,
    side(f) { for (const i of [0, 1]) view(0, i * H, len, H, () => { g.setTransform(kx, 0, 0, -ky, -s0 * kx, (i * H + y1) * ky); f(g, write(i === 1), i === 0 ? 'left' : 'right'); }); },
    top(f) { view(0, 2 * H, len, 2 * W, () => { g.setTransform(kx, 0, 0, ky, -s0 * kx, (2 * H + W) * ky); f(g, write(false)); }); },
    front(f) { view(0, 2 * H + 2 * W, 2 * W, H, () => { g.setTransform(kx, 0, 0, -ky, W * kx, (2 * H + 2 * W + y1) * ky); f(g, write(false)); }); },
    rear(f) { view(2 * W, 2 * H + 2 * W, 2 * W, H, () => { g.setTransform(-kx, 0, 0, -ky, 3 * W * kx, (2 * H + 2 * W + y1) * ky); f(g, write(false)); }); },
    ends(f) { api.front((c, w) => f(c, w, 'front')); api.rear((c, w) => f(c, w, 'rear')); },
  };
  draw(api);
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.premultiplyAlpha = true; t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  return t;
}

export function plateTexture(THREE, text, style = {}) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d'), ink = style.ink || '#9a1b22';
  g.fillStyle = style.back || '#f3f2ec'; g.beginPath(); g.roundRect(0, 0, 512, 256, 18); g.fill();
  g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.roundRect(9, 9, 494, 238, 14); g.stroke(); g.fillStyle = ink; g.textAlign = 'center';
  g.font = 'italic bold 40px Georgia, serif'; g.fillText(style.top || 'Massachusetts', 256, 56);
  g.font = 'bold 118px "Arial Narrow", Arial, sans-serif'; g.fillText(text, 256, 187, 470);
  g.font = 'italic 24px Georgia, serif'; g.fillText(style.foot || 'The Spirit of Road Rage', 256, 233);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function pool(THREE, w, l) {
  const N = 48, px = new Uint8Array(N * N * 4), sm = v => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = Math.abs((i + 0.5) / N * 2 - 1) * (w / 2 + 0.4), z = Math.abs((j + 0.5) / N * 2 - 1) * (l / 2 + 0.4), d = Math.hypot(Math.max(0, x - w / 2 + 0.28), Math.max(0, z - l / 2 + 0.2));
    px[(j * N + i) * 4 + 3] = 230 * (1 - sm(d / 0.6));
  }
  const t = new THREE.DataTexture(px, N, N); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return new THREE.Mesh(new THREE.PlaneGeometry(w + 0.8, l + 0.8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: 0 }));
}

export async function forge(THREE, def, o = {}) {
  const lite = o.lite ?? phone(), { geo, meta, sheet } = await parts(THREE, def.file || def.id, lite), t = def.tuning, shift = (t.a0 ?? 0) + meta.sf;
  const city = THREE.ShaderChunk.envmap_physical_pars_fragment.includes('vec3 atmosphere(');
  street ||= streetTexture(THREE, lite);
  const [px, sw, HS, HT, , sh, s0, y0, len, W, y1] = meta.atlas, blade = meta.blade || [[0.6, 0.6, 0], [0.7, 0.6, 0]], line = meta.tailLine || [0.4, 0.8, 0.7, meta.tail - 0.1];
  const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
  const shared = {
    uCarInv: { value: new THREE.Matrix4() }, uAlong: { value: 0 }, uStreet: { value: street }, uNight: { value: 0 }, uMost: { value: 1e3 }, uSpill: { value: new THREE.Vector2() },
    uSeams: { value: sheet }, uLivery: { value: blank }, uDressed: { value: 0 }, uPaint: { value: new THREE.Color() }, uFlop: { value: new THREE.Vector3() }, uFlake: { value: 1 },
    uAtlas: { value: new THREE.Vector4(px, HS, HT, 0) }, uSheet: { value: new THREE.Vector4(sw, sh, len, 3 * (y1 - y0) + 2 * W) }, uSkinBox: { value: new THREE.Vector4(s0, y0, W, y1) },
    uBlade: { value: blade.map(p => new THREE.Vector3(...p)) }, uTailLine: { value: new THREE.Vector4(...line) },
  };
  const wired = (mat, name, code) => {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, shared);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTint = aTint; vSurf = aSurf; vObj = position; vObjN = normal; vCar = (uCarInv * modelMatrix * vec4(position, 1.)).xyz;');
      let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_PARS + (code.pars || ''))
        .replace('#include <color_fragment>', code.color || 'diffuseColor.rgb *= vTint.rgb * vTint.rgb;').replace('#include <aomap_fragment>', OCCLUDE);
      if (code.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + code.normal);
      if (code.rough) f = f.replace('#include <roughnessmap_fragment>', code.rough).replace('#include <metalnessmap_fragment>', code.metal);
      if (code.material) f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + code.material);
      if (code.glow) f = f.replace('#include <emissivemap_fragment>', code.glow);
      f = f.replace('#include <opaque_fragment>', (code.out || '') + '\n  outgoingLight = gEase(outgoingLight);\n#include <opaque_fragment>');
      if (city) f = f.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + MIRROR).replace('#include <lights_fragment_maps>', CITY_LIGHT);
      s.fragmentShader = f;
    };
    mat.customProgramCacheKey = () => 'forge-' + name + (city ? '-city' : '');
    return mat;
  };
  const surf = { rough: 'float roughnessFactor = vSurf.x;', metal: 'float metalnessFactor = vSurf.y;' };
  const lampGlow = 'totalEmissiveRadiance *= vSurf.w; totalEmissiveRadiance = min(totalEmissiveRadiance, vec3(mix(2.3, 7., uNight)));';
  const flash = color => wired(new THREE.MeshStandardMaterial({ emissive: color, emissiveIntensity: 0.1 }), 'flash', { ...surf, glow: 'totalEmissiveRadiance *= vSurf.w;' });
  const M = {
    paint: wired(new THREE.MeshPhysicalMaterial({ roughness: 0.32, metalness: 0.42, clearcoat: 1, clearcoatRoughness: 0.02 }), 'paint', PAINT),
    kit: wired(new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.05 }), 'kit', { ...KIT, rough: 'float roughnessFactor = clamp(gRough, .04, 1.);', metal: 'float metalnessFactor = gMetal;' }),
    glass: wired(new THREE.MeshPhysicalMaterial({ roughness: 0.03, metalness: 0, transparent: true, depthWrite: false }), 'glass', {
      color: 'diffuseColor.rgb = vTint.rgb * vTint.rgb * .25;',
      out: `{ vec3 sp = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float a = clamp(vSurf.w + max(sp.r, max(sp.g, sp.b)) * .9, 0., 1.);
    outgoingLight = ((reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * vSurf.w + sp) / max(a, .02); diffuseColor.a = a; }`,
    }),
    head: wired(new THREE.MeshStandardMaterial({ emissive: 0xfff4e0, emissiveIntensity: 0.25 }), 'head', { ...surf, glow: lampGlow }),
    tail: wired(new THREE.MeshStandardMaterial({ emissive: 0xff0a04, emissiveIntensity: 0.9 }), 'tail', { ...surf, glow: 'totalEmissiveRadiance *= vSurf.w * mix(1., .32, uNight); totalEmissiveRadiance += vec3(.0, .035, .012) * max(0., totalEmissiveRadiance.r - 1.2);' }),
  };
  const coat = c => {
    c = { color: def.paint.color, metal: def.paint.metal, flop: def.paint.flop, livery: def.paint.livery, ...c };
    const own = typeof c.color === 'string' ? new THREE.Color(c.color) : new THREE.Color().setHex(c.color);
    shared.uPaint.value.copy(own); shared.uFlop.value.set(...(c.flop || [0.46, 0.5, 0.6])); shared.uFlake.value = c.metal ?? 1;
    M.paint.metalness = 0.06 + 0.36 * (c.metal ?? 1); M.paint.roughness = c.matt ? 0.55 : 0.32; M.paint.clearcoat = c.matt ? 0.12 : 1; M.paint.clearcoatRoughness = c.matt ? 0.4 : 0.02;
    const draw = c.livery === false ? null : typeof c.livery === 'function' ? c.livery : def.livery;
    if (shared.uLivery.value !== blank) shared.uLivery.value.dispose();
    shared.uLivery.value = draw ? dress(THREE, meta, a => draw(a, c), lite, def.sharp) : blank; shared.uDressed.value = draw ? 1 : 0;
  };
  coat(coats.get(def.id));

  const group = new THREE.Group(), body = new THREE.Group(), shell = new THREE.Group(); group.add(body); body.add(shell); shell.position.z = shift; shell.position.y = def.lift || 0;
  const put = (g, mat, parent) => { const m = new THREE.Mesh(g, mat); m.castShadow = mat !== M.glass; mat.shadowSide = THREE.DoubleSide; parent.add(m); return m; };
  const nodes = {}, known = { paint: M.paint, kit: M.kit, head: M.head, tail: M.tail, glass: M.glass };
  let paint = null;
  for (const [n, g] of Object.entries(geo)) {
    if (/^(wheel|caliper|helm)/.test(n)) continue;
    const glow = def.glows?.[n], mat = known[n] || (n === 'colours' ? M.paint : 0) || (glow ? M[n] = flash(glow) : M.kit), pivot = meta.pivots?.[n];
    let parent = shell;
    if (pivot) { parent = new THREE.Group(); parent.position.set(pivot[0], pivot[1], -pivot[2]); shell.add(parent); }
    nodes[n] = pivot ? parent : null; const m = put(g, mat, parent); nodes[n] ||= m;
    if (n === 'glass') m.renderOrder = 3;
    const move = meta.move?.[n]; if (move) m.position.set(move[0], move[1], -move[2]);
    if (n === 'paint') paint = m;
  }
  const folk = [nodes.rider, nodes.colours].filter(Boolean), face = new THREE.Vector3(); let driven = 0, seat = group;
  const where = new THREE.Vector3(), last = new THREE.Vector3(), ahead = new THREE.Vector3();
  let seen = false, glow = null;
  (paint || nodes.kit).onBeforeRender = () => {
    shared.uCarInv.value.copy(group.matrixWorld).invert(); where.setFromMatrixPosition(group.matrixWorld);
    const step = seen ? ahead.setFromMatrixColumn(group.matrixWorld, 2).dot(last.sub(where).negate()) : 0;
    if (Math.abs(step) < 20) shared.uAlong.value = (shared.uAlong.value + step) % 9600;
    last.copy(where); seen = true;
    if (folk.length) { const eye = globalThis.boston?.camera, on = performance.now() - driven < 500 && !(eye && eye.position.distanceToSquared(face.setFromMatrixPosition(seat.matrixWorld)) < 0.3); for (const f of folk) f.visible = on; }
    const cur = tod.cur, night = shared.uNight.value = cur ? cur.night : 0;
    shared.uMost.value = cur ? cur.wideAt * 0.97 + 8 * (1 - Math.min(1, cur.wide / 0.16)) ** 2 : 1e3;
    shared.uSpill.value.set(0.05 * Math.min(8, M.head.emissiveIntensity), 0.022 * Math.min(14, M.tail.emissiveIntensity)).multiplyScalar(night);
    glow?.userData.read(M.head.emissiveIntensity, M.tail.emissiveIntensity);
  };

  const wheels = [], hubs = meta.hubs;
  if (meta.two) for (const a of ['F', 'R']) {
    const [, hy, hs] = hubs[a], fork = a === 'F' ? nodes.fork : null, spin = new THREE.Group(), steer = fork || new THREE.Group();
    put(geo['wheel' + a], M.kit, spin); steer.add(spin); if (fork) spin.position.set(0, hy - meta.fork[1], meta.fork[2] - hs); else { steer.position.set(0, hy, -hs); shell.add(steer); }
    wheels.push({ steer, spin, r: hy });
  }
  else for (const a of ['F', 'R']) for (const side of [1, -1]) {
    const [hx, hy, hs] = hubs[a], steer = new THREE.Group(), spin = new THREE.Group(), n = side > 0 ? '' : '-', r = a === 'F' ? t.Rf : t.Rr;
    steer.add(spin); put(geo['wheel' + a + n] || geo['wheel' + n], M.kit, spin); if (geo['caliper' + a + n]) put(geo['caliper' + a + n], M.kit, steer);
    steer.position.set(hx * side, hy + (def.lift || 0), shift - hs); group.add(steer); wheels.push({ steer, spin, r });
  }
  const at = (p, parent = shell) => { const n = new THREE.Object3D(); n.position.set(p[0], p[1], -p[2]); parent.add(n); return n; };
  let rim = null, dials = null;
  if (geo.helm) { const h = at(meta.helm); h.rotation.x = meta.rake; rim = put(geo.helm, M.kit, h); rim.castShadow = false; }
  seat = at(meta.eye); seat.name = 'cockpitEye';
  if (meta.dials) { dials = createDials(THREE, def.badge || def.name.split(' ')[0].toUpperCase(), def.dial || 320); dials.mesh.position.set(meta.dials[0], meta.dials[1], -meta.dials[2]); if (meta.dials[3]) dials.mesh.scale.setScalar(meta.dials[3]); shell.add(dials.mesh); M.dials = dials.mesh.material; }
  if (def.plate) {
    M.plate = new THREE.MeshStandardMaterial({ map: plateTexture(THREE, def.plate, def.plateStyle), roughness: 0.42, metalness: 0.1, transparent: true, alphaTest: 0.3 });
    for (const [k, turn] of [['plate', Math.PI], ['plateF', 0]]) {
      const p = meta[k]; if (!p) continue;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.305, 0.1525), M.plate); m.rotation.order = 'YXZ'; m.rotation.set(-p[3], turn, 0); m.position.set(p[0], p[1], -p[2]); m.renderOrder = 1; shell.add(m);
    }
  }
  const long = meta.tail - meta.nose, shadow = pool(THREE, meta.half * 2, long); shadow.position.set(0, 0.012, shift - (meta.nose + meta.tail) / 2); group.add(shadow);

  const pair = (x, y, s, tail, size) => (x < 0.06 ? [0] : [x, -x]).map(v => ({ x: v, y, z: -s, tail, size }));
  glow = halo(THREE, [...(meta.lamps || [[(blade[0][0] + blade[1][0]) / 2, (blade[0][1] + blade[1][1]) / 2, -blade[0][2]]]).flatMap(([x, y, s]) => pair(x, y, s, false, 0.4)), ...pair(line[0] < 0.06 && line[1] > 0.3 ? line[1] * 0.68 : (line[0] + line[1]) / 2, line[2], line[3], true, 0.44)], shared.uNight); shell.add(glow);

  let time = 0;
  const u = group.userData, extra = def.live?.({ THREE, group, body, shell, nodes, materials: M, wheels, meta, shared, shadow }) || {};
  Object.assign(u, {
    body, wheels, materials: M, tailMat: M.tail, ownSky: city, nodes, coat, id: def.id, meta, shadow,
    lamps: (meta.lamps || [[blade[0][0], blade[0][1], blade[0][2]]]).flatMap(([x, y, s]) => [1, -1].map(k => ({ x: x * k, y: y + (def.lift || 0), z: shift - Math.abs(s) + 0.15 }))),
    hood: meta.hood ? { x: meta.hood[0], y: meta.hood[1] + (def.lift || 0), z: shift - meta.hood[2] } : { x: 0, y: meta.height * 0.92, z: shift - 1.1 },
    tick(dt, car) { time += dt; driven = performance.now(); if (car) { if (rim && isFinite(car.steer)) rim.rotation.z = car.steer * (def.turns || 5); dials?.read(car); } extra.tick?.(dt, car, time); },
  });
  if (extra.data) Object.defineProperties(u, Object.getOwnPropertyDescriptors(extra.data));
  if (!live.has(def.id)) live.set(def.id, new Set());
  live.get(def.id).add(coat); u.release = () => live.get(def.id).delete(coat);
  M.paint.addEventListener('dispose', () => { u.release(); if (shared.uLivery.value !== blank) shared.uLivery.value.dispose(); });
  let tris = 0; group.traverse(m => { if (m.isMesh) tris += (m.geometry.index || m.geometry.attributes.position).count / 3; }); u.tris = tris;
  return group;
}
