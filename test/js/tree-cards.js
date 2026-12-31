import { growTree, foliageAtlas } from './canopy.js';

export const SIDE = 6, ROWS = 8;
const KINDS = 3, GAIN = .36;
const uniforms = { treeCards: { value: null }, treeEdges: { value: null }, treeSize: { value: null } };
let baked = null;

const angle = (T, i, j) => {
  const u = i / (SIDE - 1) * 2 - 1, v = j / (SIDE - 1) * 2 - 1, x = (u + v) / 2, z = (u - v) / 2;
  return new T.Vector3(x, 1 - Math.abs(x) - Math.abs(z), z).normalize();
};

export const CARD_V = `
uniform sampler2D treeEdges; uniform vec4 treeSize[${KINDS}];
varying vec4 vCardA, vCardB; varying vec2 vCardC;
vec3 cardFrame(vec2 cell) {
  vec2 u = cell / ${SIDE - 1}. * 2. - 1., p = vec2(u.x + u.y, u.x - u.y) * .5;
  return normalize(vec3(p.x, 1. - abs(p.x) - abs(p.y), p.y));
}
vec3 cardRight(vec3 d) { float l = length(d.xz); return l < .001 ? vec3(1., 0., 0.) : vec3(d.z, 0., -d.x) / l; }
vec2 cardShot(vec3 e, vec3 ray, vec2 cell, float kind, float size) {
  vec3 f = cardFrame(cell), r = cardRight(f), h = e + ray * (-dot(e, f) / dot(ray, f));
  vec2 at = clamp(vec2(dot(h, r), dot(h, cross(f, r))) / size * .5 + .5, .004, .996);
  return vec2((cell.x + at.x) / ${SIDE}., (kind + (cell.y + at.y) / ${SIDE}.) / ${KINDS}.);
}
float cardEdge(vec2 cell, float kind, float row) { return texelFetch(treeEdges, ivec2(int(row + .5), int(cell.x + cell.y * ${SIDE}. + kind * ${SIDE * SIDE}. + .5)), 0).r; }
vec3 treeCard(vec3 eye, vec2 at, float kind, bool cut, out vec3 toEye) {
  vec4 z = treeSize[int(kind + .5)];
  vec3 e = eye - vec3(0., z.y, 0.), d = normalize(e), l = normalize(vec3(d.x, max(d.y, 0.), d.z) + vec3(0., 1e-4, 0.));
  toEye = d;
  vec2 q = l.xz / (abs(l.x) + l.y + abs(l.z)), g = clamp((vec2(q.x + q.y, q.x - q.y) * .5 + .5) * ${SIDE - 1}., 0., ${SIDE - 1}.);
  vec2 a = min(floor(g), ${SIDE - 2}.), f = g - a, b = a + (f.x > f.y ? vec2(1., 0.) : vec2(0., 1.)), c = a + 1.;
  vec3 share = f.x > f.y ? vec3(1. - f.x, f.x - f.y, f.y) : vec3(1. - f.y, f.y - f.x, f.x);
  float wide = z.w / z.x;
  if (cut) {
    float row = at.y * ${ROWS}., edge = max(cardEdge(a, kind, row), max(share.y > .01 ? cardEdge(b, kind, row) : 0., share.z > .01 ? cardEdge(c, kind, row) : 0.));
    wide = mix(edge, wide, smoothstep(.5, .7, d.y));
  }
  vec3 r = cardRight(d), up = cross(d, r), p = r * at.x * wide * z.x + up * (at.y * 2. - 1.) * z.x, ray = p - e;
  vCardA = vec4(cardShot(e, ray, a, kind, z.x), cardShot(e, ray, b, kind, z.x));
  vCardB = vec4(cardShot(e, ray, c, kind, z.x), share.xy);
  float flat_ = length(d.xz);
  vCardC = vec2(flat_ < .35 ? 99. : (z.y + (at.y * 2. - 1.) * z.x / flat_) / z.z, share.z);
  return p + vec3(0., z.y, 0.);
}`;
export const CARD_F = `
uniform sampler2D treeCards;
varying vec4 vCardA, vCardB; varying vec2 vCardC;
float leafTone;
vec4 treePixel() {
  vec3 w = vec3(vCardB.zw, vCardC.y); w *= w; w *= w; w /= w.x + w.y + w.z;
  vec2 t = texture2D(treeCards, vCardA.xy, -.7).rg * w.x + texture2D(treeCards, vCardA.zw, -.7).rg * w.y + texture2D(treeCards, vCardB.xy, -.7).rg * w.z;
  if (t.g < .42) discard;
  float s = leafTone = t.r / t.g, g = s * s * s * ${(GAIN * 1.55).toFixed(3)};
  return vec4(mix(vec3(.4, 1., .12), vec3(.95, .69, .49), 1. - smoothstep(.75, 1.05, vCardC.x)) * g, t.g);
}`;

export function treeCards(T, renderer, mobile) {
  if (baked) return baked;
  const px = mobile ? 96 : 160, map = foliageAtlas(T), made = [map], sizes = [], stage = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 1, 200);
  const plain = { depthBuffer: false, stencilBuffer: false };
  const shot = new T.WebGLRenderTarget(px * 2, px * 2), atlas = new T.WebGLRenderTarget(px * SIDE, px * SIDE * KINDS, { ...plain, format: T.RGFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: 1 });
  const small = 32, proof = new T.WebGLRenderTarget(small * SIDE, small * SIDE * KINDS, plain);
  atlas.texture.name = 'tree cards';
  const paint = leaf => new T.ShaderMaterial({ side: T.DoubleSide, vertexColors: true, uniforms: { map: { value: map } },
    vertexShader: 'varying vec2 vAt; varying vec3 vTone; void main(){ vAt = uv; vTone = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; varying vec2 vAt; varying vec3 vTone; void main(){ float g = vTone.g; ${leaf ? 'vec4 t = texture2D(map, vAt); if (t.a < .3) discard; g *= t.g;' : ''} gl_FragColor = vec4(sqrt(min(1., g / ${GAIN})), 1., 0., 1.); }` });
  const leaf = paint(true), bark = paint(false), sheet = new T.PlaneGeometry(2, 2), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const copy = new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { from: { value: shot.texture } }, vertexShader: 'varying vec2 vAt; void main(){ vAt = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D from; varying vec2 vAt; void main(){ gl_FragColor = texture2D(from, vAt); }' });
  const desk = new T.Mesh(sheet, copy); desk.frustumCulled = false; made.push(leaf, bark, sheet, copy);
  const was = renderer.getRenderTarget(), clear = renderer.getClearColor(new T.Color()), alpha = renderer.getClearAlpha(), auto = renderer.autoClear, shadows = renderer.shadowMap.needsUpdate;
  renderer.autoClear = true; renderer.shadowMap.needsUpdate = false; renderer.setClearColor(0, 0);
  for (let kind = 0; kind < KINDS; kind++) {
    const tree = growTree(T, kind, false, mobile), box = new T.Box3(), p = new T.Vector3();
    made.push(tree.wood, tree.leaves);
    for (const g of [tree.wood, tree.leaves]) box.union(new T.Box3().setFromBufferAttribute(g.attributes.position));
    const mid = (Math.max(0, box.min.y) + box.max.y) / 2; let size = 0, crown = 0;
    for (const g of [tree.wood, tree.leaves]) for (let i = 0; i < g.attributes.position.count; i++) { p.fromBufferAttribute(g.attributes.position, i); if (p.y < 0) continue; crown = Math.max(crown, Math.hypot(p.x, p.z)); size = Math.max(size, Math.hypot(p.x, p.y - mid, p.z)); }
    sizes.push(new T.Vector4(size, mid, [3.2, 2.55, 2.32][kind], crown));
    stage.clear(); stage.add(new T.Mesh(tree.leaves, leaf), new T.Mesh(tree.wood, bark));
    eye.left = eye.bottom = -size; eye.right = eye.top = size; eye.updateProjectionMatrix(); eye.matrixAutoUpdate = false;
    for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) {
      const d = angle(T, i, j), r = new T.Vector3(d.z, 0, -d.x).normalize();
      eye.matrix.makeBasis(r, d.clone().cross(r), d).setPosition(d.clone().multiplyScalar(100).add(new T.Vector3(0, mid, 0))); eye.updateMatrixWorld(true);
      renderer.setRenderTarget(shot); renderer.render(stage, eye);
      atlas.viewport.set(i * px, (kind * SIDE + j) * px, px, px); atlas.scissor.copy(atlas.viewport); atlas.scissorTest = true;
      renderer.setRenderTarget(atlas); renderer.render(desk, flat);
    }
  }
  atlas.scissorTest = false; atlas.viewport.set(0, 0, atlas.width, atlas.height);
  copy.uniforms.from.value = atlas.texture; renderer.setRenderTarget(proof); renderer.render(desk, flat);
  const seen = new Uint8Array(proof.width * proof.height * 4); renderer.readRenderTargetPixels(proof, 0, 0, proof.width, proof.height, seen);
  const edges = new Uint8Array((ROWS + 1) * SIDE * SIDE * KINDS), deep = small / ROWS;
  for (let n = 0; n < SIDE * SIDE * KINDS; n++) {
    const kind = Math.floor(n / SIDE / SIDE), x0 = n % SIDE * small, y0 = (kind * SIDE + Math.floor(n / SIDE) % SIDE) * small, reach = new Array(ROWS).fill(0);
    for (let y = 0; y < small; y++) for (let x = 0; x < small; x++) if (seen[((y0 + y) * proof.width + x0 + x) * 4 + 1] > 24) { const w = Math.min(1, (Math.abs(x + .5 - small / 2) + 1.2) / (small / 2)), b = Math.floor(y / deep); reach[b] = Math.max(reach[b], w); }
    for (let b = 0; b <= ROWS; b++) edges[n * (ROWS + 1) + b] = Math.ceil(255 * Math.max(reach[b - 1] || 0, reach[b] || 0));
  }
  const table = new T.DataTexture(edges, ROWS + 1, SIDE * SIDE * KINDS, T.RedFormat, T.UnsignedByteType); table.unpackAlignment = 1; table.needsUpdate = true;
  renderer.setRenderTarget(was); renderer.setClearColor(clear, alpha); renderer.autoClear = auto; renderer.shadowMap.needsUpdate = shadows;
  shot.dispose(); proof.dispose(); for (const g of made) g.dispose();
  uniforms.treeCards.value = atlas.texture; uniforms.treeEdges.value = table; uniforms.treeSize.value = sizes;
  return baked = { uniforms, atlas, edges, sizes };
}

export function cardShape(T, kind) {
  const at = [], index = [];
  for (let r = 0; r <= ROWS; r++) { at.push(-1, r / ROWS, kind, 1, r / ROWS, kind); if (r) { const k = r * 2; index.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setIndex(index);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 8, 0), 12);
  return g;
}

export function cardMaterial(T, sunDir) {
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .75 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms, { uSunDir: { value: sunDir } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunDir;' + CARD_V)
      .replace('#include <beginnormal_vertex>', `mat3 turn = mat3(instanceMatrix); vec3 toEye;
  vec3 onCard = treeCard((cameraPosition - instanceMatrix[3].xyz) * turn / dot(turn[0], turn[0]), position.xy, position.z, true, toEye);
  vec4 tree = treeSize[int(position.z + .5)];
  vec3 objectNormal = (onCard - vec3(0., tree.y, 0.)) / tree.w + toEye * .55 + vec3(0., .5, 0.);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = onCard;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n#if defined(USE_SHADOWMAP)\n  worldPosition.xyz += (uSunDir * .12 + normalize(cameraPosition - worldPosition.xyz) * .45) * tree.w * length(turn[0]);\n#endif');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunDir;' + CARD_F)
      .replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
float cardShadow() {
  vec3 b = vDirectionalShadowCoord[1].xyz; vec2 o = abs(b.xy - .5); float rim = max(o.x, o.y);
  if (rim > .499 || b.z > 1.) return 1.;
  vec2 t = 1. / directionalLightShadows[1].shadowMapSize, uv = b.xy + (vec2(fract(leafTone * 5.3), fract(leafTone * 9.1)) - .5) * .009;
  float z = b.z + directionalLightShadows[1].shadowBias;
  float lit = texture2DCompare(directionalShadowMap[1], uv + t * vec2(1.5, .5), z) + texture2DCompare(directionalShadowMap[1], uv + t * vec2(-.5, 1.5), z)
    + texture2DCompare(directionalShadowMap[1], uv + t * vec2(-1.5, -.5), z) + texture2DCompare(directionalShadowMap[1], uv + t * vec2(.5, -1.5), z);
  return mix(lit * .25, 1., smoothstep(.38, .49, rim));
}
#define cityShadow cardShadow
#endif`)
      .replace('#include <map_fragment>', 'vec4 leafy = treePixel(); diffuseColor.rgb *= leafy.rgb;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal *= faceDirection;')
      .replace('#include <opaque_fragment>', `{ vec3 out_ = -(vec4(vViewPosition, 0.) * viewMatrix).xyz; float tr = pow(max(dot(normalize(out_), uSunDir), 0.), 5.) * smoothstep(.75, 1.05, vCardC.x) * smoothstep(.3, .5, leafTone);
    outgoingLight += diffuseColor.rgb * vec3(1., .82, .5) * tr * 2.4; }
  #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'tree-card';
  return m;
}
