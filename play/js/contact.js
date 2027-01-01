import * as T from 'three';

export const PARS_V = /* glsl */`
#include <common>
#include <lights_pars_begin>
#include <shadowmap_pars_vertex>
uniform float uAround;
float gloss(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
vec3 sunWay() {
  #if NUM_DIR_LIGHTS > 0
    return normalize((vec4(directionalLights[0].direction, 0.) * viewMatrix).xyz);
  #else
    return vec3(0., 1., 0.);
  #endif
}
float sunShare(vec3 way) {
  float sun = 0., fill = .001;
  #if NUM_DIR_LIGHTS > 0
    sun = gloss(directionalLights[0].color) * max(way.y, 0.);
  #endif
  #if NUM_HEMI_LIGHTS > 0
    fill += gloss(hemisphereLights[0].skyColor);
  #endif
  fill += uAround;
  return .95 * sun / (sun + fill);
}
vec4 lay(vec3 at, vec3 up, float lift) {
  vec4 worldPosition = modelMatrix * vec4(at, 1.);
  vec3 transformedNormal = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
  vec4 flatClip = projectionMatrix * viewMatrix * worldPosition;
  vec3 on = worldPosition.xyz;
  worldPosition.xyz += up * .14;
  #include <shadowmap_vertex>
  vec3 toEye = cameraPosition - on;
  float high = max(dot(toEye, up), lift * 1.6);
  vec4 nearClip = projectionMatrix * viewMatrix * vec4(on + toEye * (lift / high), 1.);
  flatClip.z = nearClip.z / nearClip.w * flatClip.w;
  return flatClip;
}`;

export const PARS_F = /* glsl */`
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
float sunSeen(float far) {
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
    vec2 o = abs(vDirectionalShadowCoord[1].xy - .5);
    return mix(cityShadow(), far, smoothstep(.38, .48, max(o.x, o.y)));
  #else
    return far;
  #endif
}
float settleOn(float share, float seen, float thrown, float core, float open) {
  float sun = share * seen, was = sun + 1. - share, now = sun * (1. - thrown) * (1. - core) + (1. - share) * open;
  return clamp(1. - now / max(was, .001), 0., .97);
}
float boxOf(vec2 p, vec2 h, float r) { vec2 d = abs(p) - h + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float wallOf(float d, float tall) { return .5 * (1. - d / sqrt(d * d + tall * tall)); }
vec2 carUnder(vec2 p, vec2 hull, float tall, vec4 axle, float air) {
  vec2 half_ = hull - vec2(.05, .07); float d = boxOf(p, half_, min(.42, half_.x)), near = 1. / (1. + air * 3.5);
  float body = d > 0. ? wallOf(d, tall * .62) * smoothstep(1.35, .5, d) : mix(.5, mix(.94, .74, smoothstep(1.6, 3., tall)), smoothstep(0., .34, -d));
  body = mix(body, .8 * smoothstep(.6 + air, -.7, d), 1. - near) * near;
  body *= mix(.42, 1., smoothstep(.2, .8, hull.x));
  vec2 q = vec2(abs(p.x) - axle.z, min(abs(p.y - axle.x), abs(p.y - axle.y)));
  float t = boxOf(q, vec2(.10, .11), .05), tyre = (.96 * exp(-max(t, 0.) / .055) + .34 * exp(-max(t, 0.) / .20)) * axle.w;
  return vec2(min(tyre, .97) * max(0., 1. - air * 9.), body);
}`;

export const SOFT = { value: .006 }, AROUND = { value: 0 }, EDGE = { value: new T.Vector4(0, .5 / 56, 720, 0) };
export const softSun = (slim, mobile) => /* glsl */`
uniform vec4 uSoft;
float sunDepth(vec2 at) { return ${slim ? 'texture2D(directionalShadowMap[0], at).r' : 'unpackRGBAToDepth(texture2D(directionalShadowMap[0], at))'}; }
float softSun(vec3 c) {
  vec3 dx = dFdx(c), dy = dFdy(c);
  float det = dx.x * dy.y - dx.y * dy.x;
  vec2 tilt = abs(det) < 1e-14 ? vec2(0.) : vec2(dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z) / det;
  float most = 9. / (uSoft.y * uSoft.z), long_ = length(tilt); if (long_ > most) tilt *= most / long_;
  vec2 size = directionalLightShadows[0].shadowMapSize;
  float turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), slack = .05 / uSoft.z, wide = ${mobile ? '.8' : '1.6'};
  float sum = 0., hits = 0.;
  for (int i = 0; i < ${mobile ? 6 : 14}; i++) {
    float t = (float(i) + .35) / ${mobile ? '6.' : '14.'}, a = turn + float(i) * 2.3999632, r = wide * t;
    vec2 at = (floor((c.xy + vec2(cos(a), sin(a)) * r * uSoft.y) * size) + .5) / size;
    float gap = (c.z + dot(at - c.xy, tilt) - slack - sunDepth(at)) * uSoft.z;
    if (gap > 0. && gap * uSoft.x + .06 >= r) { sum += gap; hits += 1.; }
  }
  float grow = hits > 0. ? min(sum / hits * uSoft.x, wide) : 0., reach = max(grow * uSoft.y, 1.25 / size.x), lit = 0.;
  for (int i = 0; i < ${mobile ? 9 : 24}; i++) {
    float r = sqrt((float(i) + .5) / ${mobile ? '9.' : '24.'}) * reach, a = turn + float(i) * 2.3999632;
    vec2 at = (floor((c.xy + vec2(cos(a), sin(a)) * r) * size) + .5) / size;
    lit += step(c.z + dot(at - c.xy, tilt) - slack, sunDepth(at));
  }
  return c.z > 1. ? 1. : lit / ${mobile ? '9.' : '24.'};
}`;
export function settling(uniforms, vertexShader, fragmentShader, more = {}) {
  const m = new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), uSunSoft: SOFT, uSoft: EDGE, uAround: AROUND, ...uniforms }, lights: true, transparent: false, depthWrite: false,
    blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendEquation: T.AddEquation, blendEquationAlpha: T.MaxEquation, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, vertexShader, fragmentShader, ...more,
  });
  return m;
}

let under = null;
const ahead = new T.Vector3(), across = new T.Vector3(), up = new T.Vector3();
export function underCar(group, { length, width, height, wheels, middle = 0 }) {
  under ||= settling({ uHull: { value: new T.Vector3() }, uAxle: { value: new T.Vector4() }, uAir: { value: 0 }, uMid: { value: 0 } }, /* glsl */`
    ${PARS_V}
    uniform vec3 uHull; uniform float uAir, uMid;
    varying vec2 q; flat varying float vShare;
    void main() {
      q = position.xz * (uHull.xy + 1.35 + uAir * .4); vShare = sunShare(sunWay());
      gl_Position = lay(vec3(q.x, 0., q.y + uMid), normalize((modelMatrix * vec4(0., 1., 0., 0.)).xyz), .05);
    }`, /* glsl */`
    ${PARS_F}
    uniform vec3 uHull; uniform vec4 uAxle; uniform float uAir;
    varying vec2 q; flat varying float vShare;
    void main() {
      vec2 a = carUnder(q, uHull.xy, uHull.z, uAxle, uAir); float k = settleOn(vShare, sunSeen(1.), 0., a.x, (1. - a.x) * (1. - a.y)); if (k < .004) discard;
      gl_FragColor = vec4(vec3(1. - k), -(1. - a.x) * (1. - .7 * a.y));
    }`);
  group.updateMatrixWorld(true);
  const at = wheels.map(w => group.worldToLocal(w.spin.getWorldPosition(new T.Vector3()))), zs = at.map(p => p.z), two = at.length < 4;
  const m = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), under), hull = new T.Vector3(width / 2, length / 2, height), axle = new T.Vector4(Math.max(...zs) - middle, Math.min(...zs) - middle, two ? 0 : Math.max(...at.map(p => Math.abs(p.x))), 1);
  m.name = 'Contact shade'; m.renderOrder = 1; m.frustumCulled = false; m.receiveShadow = true; m.userData.keep = true; m.matrixAutoUpdate = false;
  m.onBeforeRender = () => {
    const air = Math.max(0, group.userData.rise || 0), e = group.matrixWorld.elements, u = under.uniforms;
    if (air > .04 || two) {
      ahead.set(e[8], air > .04 ? 0 : e[9], e[10]).normalize(); across.set(ahead.z, 0, -ahead.x).normalize(); up.crossVectors(ahead, across);
      m.matrixWorld.makeBasis(across, up, ahead).setPosition(e[12], e[13] - air, e[14]);
    } else m.matrixWorld.copy(group.matrixWorld);
    u.uHull.value.copy(hull); u.uAxle.value.copy(axle); u.uAir.value = air; u.uMid.value = middle; under.uniformsNeedUpdate = true;
  };
  group.add(m);
  return m;
}
