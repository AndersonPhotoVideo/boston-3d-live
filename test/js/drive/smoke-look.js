import * as THREE from 'three';

const CELLS = 8, flat = (r, g, b, a) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
const open = flat(255, 255, 255, 255);
let look = null;

async function sheet(file, tex) {
  const blob = await (await fetch(file)).blob(), image = await createImageBitmap(blob), W = image.width, n = W / 2;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = W;
  const pen = canvas.getContext('2d', { willReadFrequently: true }); pen.drawImage(image, 0, 0); image.close();
  const from = pen.getImageData(0, 0, W, W).data, to = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = (y * n + x) * 4;
    to[o] = from[(y * W + x) * 4]; to[o + 1] = from[(y * W + x + n) * 4]; to[o + 2] = from[((y + n) * W + x) * 4]; to[o + 3] = from[((y + n) * W + x + n) * 4];
  }
  canvas.width = canvas.height = 0;
  tex.dispose(); tex.image = { data: to, width: n, height: n };
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = 1; tex.needsUpdate = true;
  return tex;
}

export function smokeLook(lite) {
  if (look) return look;
  const map = flat(128, 160, 128, 0);
  const uniforms = {
    uMap: { value: map }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunTint: { value: new THREE.Vector3() }, uSky: { value: new THREE.Vector3() }, uGround: { value: new THREE.Vector3() },
    uShade: { value: open }, uShadeAt: { value: new THREE.Matrix4() }, uShadeOn: { value: 0 },
    uTail: { value: new THREE.Vector4() }, uSide: { value: new THREE.Vector3(1, 0, 0) }, uNose: { value: new THREE.Vector4() }, uAhead: { value: new THREE.Vector3(0, 0, 1) },
  };
  const material = new THREE.ShaderMaterial({
    name: 'Tyre smoke', uniforms, defines: { SLIM: lite ? 1 : 0 }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -12,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */`
      #include <packing>
      attribute vec4 iA, iB, iC, iD;
      uniform vec3 uSun, uSide, uAhead; uniform vec4 uTail, uNose; uniform sampler2D uShade; uniform mat4 uShadeAt; uniform float uShadeOn;
      varying vec2 vUv, vAt; varying vec3 vGlow; flat varying vec4 vTone; flat varying vec3 vSun, vUp; flat varying vec4 vCell; flat varying float vMix, vLit, vDeep, vOld; flat varying int vType;
      float seen(vec3 at) {
        vec4 s = uShadeAt*vec4(at, 1.); s.xyz /= s.w;
        if (uShadeOn < .5 || any(lessThan(s.xy, vec2(.004))) || any(greaterThan(s.xy, vec2(.996))) || s.z > 1.) return 1.;
        vec4 d = texture2D(uShade, s.xy);
        return step(s.z - .0006, SLIM == 1 ? d.r : unpackRGBAToDepth(d));
      }
      vec2 cell(float k) { return vec2(mod(k, 8.), floor(k/8.)); }
      void main() {
        vType = int(iC.z + .5); vTone = iB; vUv = position.xy;
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), eye = cameraPosition - iA.xyz;
        float away = length(eye); eye /= max(away, .01);
        float c = cos(iC.y), s = sin(iC.y), flip = sign(iD.w), lean = clamp((iA.y - iC.w + .1)/max(iA.w, .05), .3, 1.); vec3 at;
        if (vType == 0) at = iA.xyz + (right*position.x + up*(position.y < 0. ? -lean : 1.))*iA.w;
        else if (vType == 3) {
          vec3 run = iD.xyz*.022; float l = length(run); run = l > .001 ? run/l : up; vec3 wide = normalize(cross(run, eye) + 1e-4);
          at = iA.xyz + run*position.y*(iA.w + l*.5) + wide*position.x*iA.w;
        } else { vec2 q = position.xy*iA.w*(vType == 2 ? vec2(.16, 1.) : vec2(1., .8)); q = vec2(q.x*c - q.y*s, q.x*s + q.y*c); at = iA.xyz + right*q.x + up*q.y; }
        gl_Position = projectionMatrix*viewMatrix*vec4(at, 1.);
        float low = iC.w + .03 + away*.0045;
        if (vType == 0 && at.y < low && cameraPosition.y > low + .05) {
          vec3 touch = cameraPosition + (at - cameraPosition)*(cameraPosition.y - low)/(cameraPosition.y - at.y);
          vec4 p = projectionMatrix*viewMatrix*vec4(touch, 1.);
          if (p.w > .05) gl_Position.z = p.z/p.w*gl_Position.w;
        }
        vec2 q = vec2(position.x*c + position.y*s, position.y*c - position.x*s); q.x *= flip; vAt = q*.5 + .5;
        vec3 l = vec3(dot(uSun, right), dot(uSun, up), dot(uSun, eye)), u = vec3(0., up.y, eye.y); u.x = right.y;
        vSun = vec3((l.x*c + l.y*s)*flip, l.y*c - l.x*s, l.z); vUp = vec3((u.x*c + u.y*s)*flip, u.y*c - u.x*s, u.z);
        float f = min(iC.x, 30.999), k = floor(f), side = step(32., iC.x); if (side > .5) { f = min(iC.x - 32., 30.999); k = floor(f); }
        vMix = f - k; vOld = f/31.; vCell = vec4(cell(k + side*32.), cell(k + 1. + side*32.));
        float r = iA.w*.55; vec3 a = normalize(cross(uSun, vec3(.3, .1, .9))), b = cross(uSun, a), m = iA.xyz + vec3(0., .1, 0.);
        vLit = vType == 0 ? (seen(m + a*r) + seen(m - a*r) + seen(m + b*r) + seen(m - b*r))*.25 : seen(m);
        vDeep = vType == 0 ? abs(iD.w) : 1.; vGlow = vec3(0.);
        if (uTail.w > 0.) for (int i = 0; i < 2; i++) { vec3 d = at - uTail.xyz - uSide*(i == 0 ? 1. : -1.); vGlow += vec3(1., .045, .02)*uTail.w/(.35 + dot(d, d)); }
        if (uNose.w > 0.) { vec3 d = at - uNose.xyz; float l2 = dot(d, d); vGlow += vec3(1., .9, .72)*uNose.w*smoothstep(.72, .96, dot(d, uAhead)/sqrt(l2 + .01))/(1. + l2*.12); }
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform vec3 uSunTint, uSky, uGround;
      varying vec2 vUv, vAt; varying vec3 vGlow; flat varying vec4 vTone; flat varying vec3 vSun, vUp; flat varying vec4 vCell; flat varying float vMix, vLit, vDeep, vOld; flat varying int vType;
      float from(vec3 d, vec4 t) {
        float all = (t.r + t.g + t.b)*.3333; vec3 q = d*d;
        return (d.x > 0. ? t.r : t.b)*q.x + (d.y > 0. ? t.g : all*.55)*q.y + (d.z > 0. ? .25 + .75*all : mix(.95, .35*all, t.a))*q.z;
      }
      void main() {
        vec3 c; float a;
        if (vType == 0) {
          vec2 at = clamp(vAt, .012, .988)/8., dx = dFdx(vAt)/8., dy = dFdy(vAt)/8.;
          vec4 t = mix(textureGrad(uMap, at + vCell.xy/8., dx, dy), textureGrad(uMap, at + vCell.zw/8., dx, dy), vMix);
          a = mix(t.a*t.a*(2.1 - 1.1*t.a), t.a*t.a*(1.5 - .5*t.a), smoothstep(.1, .6, vOld))*mix(t.a*t.a, 1., smoothstep(.15, .75, vTone.a))*vTone.a*smoothstep(1., .9, max(abs(vUv.x), abs(vUv.y)));
          if (a < .003) discard;
          a = mix(a, 1. - pow(1. - min(a, 1.), 5.), smoothstep(.04, .55, a));
          float top = smoothstep(.08, .95, from(vUp, t)), key = smoothstep(.06, .95, from(vSun, t));
          c = vTone.rgb*(uSunTint*vLit*vDeep*(.1 + 1.02*key) + mix(uGround, uSky, top)*(.3 + .72*top)*(.42 + .58*vDeep) + vGlow*(.35 + .65*(t.r + t.b)*.5));
        } else {
          float d = length(vUv);
          if (vType == 1) { float w = atan(vUv.y, vUv.x); d += .12*sin(w*3. + vSun.x*9.) + .08*sin(w*5. + vUp.x*7.); a = smoothstep(1., .82, d); }
          else if (vType == 2) a = smoothstep(1., .7, abs(vUv.x)/max(.05, 1. - vUv.y*vUv.y));
          else a = smoothstep(1., .1, abs(vUv.x))*smoothstep(1., .3, abs(vUv.y));
          a *= vTone.a; if (a < .01) discard;
          c = vTone.rgb*(uSunTint*vLit*(.55 + .25*vUv.y) + mix(uGround, uSky, .6 + .3*vUv.y) + vGlow);
        }
        gl_FragColor = vec4(c*.3183*a, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const ready = sheet(`assets/fx/tyre-smoke${lite ? '-small' : ''}.webp`, map).catch(e => console.warn('tyre smoke sheet', e));
  return look = { material, uniforms, map, ready, open };
}

export function smokeMesh(most, lite) {
  const geo = new THREE.InstancedBufferGeometry(), data = new Float32Array(most * 16);
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const buffer = new THREE.InstancedInterleavedBuffer(data, 16, 1).setUsage(THREE.DynamicDrawUsage);
  ['iA', 'iB', 'iC', 'iD'].forEach((k, i) => geo.setAttribute(k, new THREE.InterleavedBufferAttribute(buffer, 4, i * 4)));
  geo.instanceCount = 0; geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const mesh = new THREE.Mesh(geo, smokeLook(lite).material); mesh.name = 'TyreSmoke'; mesh.frustumCulled = false; mesh.renderOrder = 2;
  return { mesh, geo, buffer, data };
}
