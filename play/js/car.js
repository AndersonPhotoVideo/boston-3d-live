// The Storrow GT: a rear-engined, wide-hipped track car of our own design.
// The mesh is built by _tools/storrow_gt/build.py (its curves are the car; change them there) and loaded from
// assets/vehicles/storrow-gt/. This file hangs it together: materials, reflections of the street, wheels, plate.
// Frame: +Z forward, +X left, +Y up, origin = CG on the ground.
// o = { aCG, bCG, trackF, trackR, Rf, Rr, lite }  ->  { group, body, wheels:[{steer, spin, r}], tailMat, materials, ownSky }
// lite: the phone mesh. ownSky: the paint mirrors the city's live sky itself, so it needs no environment map there.
import { GLTFLoader } from './loaders/GLTFLoader.js';
import { tod } from './night.js';
import { CITY_NIGHT, halo } from './vehicles/halo.js';

const FRONT_AXLE = 1.0;                             // metres from the front bumper to the front axle, as in skin.py
const files = new Map();
function load(lite) {
  const url = new URL(`../assets/vehicles/storrow-gt/${lite ? 'phone' : 'desktop'}.glb`, import.meta.url).href;
  if (!files.has(url)) files.set(url, new GLTFLoader().loadAsync(url).catch(e => { files.delete(url); throw e; }));
  return files.get(url);
}
const SEAMS = new URL('../assets/vehicles/storrow-gt/seams.png', import.meta.url).href;

// A street to mirror: 96 m of house fronts, 32 m tall. R = wall, G = how bright the stone is, B = lit windows.
// The shader slides it past as the car drives, tints it with the sky's colours and lights the windows at night.
export function streetTexture(THREE, lite) {
  const W = lite ? 512 : 1024, H = W / 4, k = W / 96, cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  let seed = 617;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const box = (x, y, w, h, r, gr, b) => { g.fillStyle = `rgb(${r | 0},${gr | 0},${b | 0})`; g.fillRect(x * k, H - (y + h) * k, w * k, h * k); };
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < 96;) {
    let w = 5 + rnd() * 9; if (96 - x - w < 5) w = 96 - x;
    const gap = rnd() < 0.18, h = 9 + rnd() * 15, tone = 70 + rnd() * 110;
    if (gap) { for (let i = 0; i < 26; i++) box(x + rnd() * w - 1, rnd() * 7, 2.2, 2, 235, 34 + rnd() * 26, 0); x += w; continue; }   // a side street with trees
    box(x, 0, w, h, 255, tone, 0); box(x, h - 0.7, w, 0.7, 255, tone * 1.3, 0); box(x, 3.6, w, 0.35, 255, tone * 1.25, 0);
    for (let c = x + 0.5; c < x + w - 1.6; c += 1.9) box(c, 0.7, 1.4, 2.2, 255, 26, rnd() < 0.5 ? 50 + rnd() * 110 : 6);      // shop fronts
    for (let y = 4.6; y < h - 2; y += 3.1) for (let c = x + 0.9; c < x + w - 1.2; c += 2.1) box(c, y, 1.05, 1.8, 255, 20, rnd() < 0.42 ? 90 + rnd() * 165 : 0);
    x += w;
  }
  // Out of focus on purpose, and blurred here at full size: a small mip stretched over a door shows its pixels as ripples in the paint.
  const img = g.getImageData(0, 0, W, H), px = img.data, reach = W / 256, sum = new Float32Array(Math.max(W, H));
  for (let pass = 0; pass < 6; pass++) {
    const across = pass < 3, n = across ? W : H, lines = across ? H : W, step = across ? 4 : W * 4, next = across ? W * 4 : 4;
    const pick = i => across ? (i + n) % n : Math.min(n - 1, Math.max(0, i));
    for (let l = 0; l < lines; l++) for (let c = 0; c < 3; c++) {
      const o = l * next + c; let s = 0;
      for (let i = -reach; i <= reach; i++) s += px[o + pick(i) * step];
      for (let i = 0; i < n; i++) { sum[i] = s / (2 * reach + 1); s += px[o + pick(i + reach + 1) * step] - px[o + pick(i - reach) * step]; }
      for (let i = 0; i < n; i++) px[o + i * step] = sum[i] + 0.5;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

export const VERT_PARS = `
attribute vec4 aTint, aSurf;
varying vec4 vTint, vSurf;
varying vec3 vObj, vObjN, vCar;
uniform mat4 uCarInv;
`;
export const FRAG_PARS = `
varying vec4 vTint, vSurf;
varying vec3 vObj, vObjN, vCar;
uniform mat3 normalMatrix;
uniform float uNight, uMost;
float gSeam = 0.;                                                  // how much of this pixel is shut line
float gHash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 gHash3(vec3 p) { return vec3(gHash(p), gHash(p + 17.13), gHash(p + 41.7)); }
// the two axes a flat pattern is laid on: whichever way the surface faces most
// The city's night glow copies whatever is brighter than its threshold to a ring of fixed offsets, which shows as ghost
// outlines on a lamp this close. So at night the car's light eases off just under that threshold (uMost), colour kept.
vec3 gEase(vec3 c) { float m = max(c.r, max(c.g, c.b)), k = uMost * .6; return m > k ? c * (uMost - (uMost - k) * (uMost - k) / (m + uMost - 2. * k)) / m : c; }
vec2 gFlat(vec3 p, vec3 n) { n = abs(n); return n.y > n.x && n.y > n.z ? p.xz : n.x > n.z ? p.zy : p.xy; }
`;
// What the car sees when it looks around: the live sky, the street's walls sliding by, the road, and street lamps at night.
export const MIRROR = `
uniform mat4 uCarInv;
uniform float uAlong;
uniform sampler2D uStreet;
vec3 gMirror(vec3 rw, float rough) {
  vec3 sky = atmosphere(rw, rough);
  vec3 r = mat3(uCarInv) * rw;
  float lum = dot(skyHorizon, vec3(.2126, .7152, .0722)), night = 1. - smoothstep(.04, .42, lum);
  vec3 amb = skyHorizon * .34 + skyGround * 1.1 + skyHaze * .05;
  float ax = max(abs(r.x), .02), t = (13. - vCar.x * sign(r.x)) / ax, y = vCar.y + t * r.y, z = vCar.z + t * r.z + uAlong;
  vec4 w = texture2D(uStreet, vec2(z / 96., clamp(y / 32., .002, .998)), (3.5 + rough * 5.5) * smoothstep(.04, .25, rough));
  w = mix(w, vec4(.8, .3, .05, 1.), .8 * smoothstep(.45, .9, abs(vObjN.x)));      // the flared sides bend the house fronts into swirls: there, just their tone
  vec3 wall = mat3(uCarInv) * sunset; float sun = max(0., -wall.x * sign(r.x));
  vec3 stone = mix(vec3(1., .78, .64), vec3(.86, .92, 1.), w.g) * w.g * (amb * 1.15 + skyHaze * sun * .55) + vec3(1., .62, .28) * w.b * w.b * night * 1.25;
  float far = exp(-t / 90.);
  vec3 c = mix(sky, stone, w.r * step(.0, y) * mix(.55, 1., far) * smoothstep(-.02, .02 + rough * .4, r.y + .06));
  float tg = vCar.y / max(-r.y, .001), gx = length(max(abs((vCar + r * tg).xz) - vec2(.9, 2.2), 0.));
  vec3 road = (amb * .30 + skyHaze * .03) * mix(.16, 1., smoothstep(0., 2.6, gx));
  c = mix(c, road, smoothstep(.02 + rough * .3, -.04 - rough * .3, r.y));
  if (night > .01) {
    float tl = (7.5 - vCar.x * sign(r.x)) / ax; vec2 d = vec2(vCar.y + tl * r.y - 6.5, mod(vCar.z + tl * r.z + uAlong, 24.) - 12.);
    float s = .35 + rough * 9. + tl * .02, row = fwidth(vCar.z + tl * r.z);      // lamps closer together than a few pixels blur into nothing, not into stripes
    c += (1. - smoothstep(1.5, 6., row)) * exp(-tl / 70.) * 1.15 * night * vec3(1., .70, .40) * 5.5 * exp(-dot(d, d) / (s * s)) / (1. + rough * rough * 60.) * step(0., r.y);
  }
  return c;
}
`;
// Replaces three's reflection step in the city (light.js has installed its sky there); elsewhere the page's environment map is used.
export const CITY_LIGHT = `
#if defined(RE_IndirectSpecular) && !defined(USE_ENVMAP)
  radiance += gMirror(inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix), material.roughness);
  #ifdef USE_CLEARCOAT
    clearcoatRadiance += gMirror(inverseTransformDirection(reflect(-geometryViewDir, geometryClearcoatNormal), viewMatrix), material.clearcoatRoughness);
  #endif
#endif
#if defined(RE_IndirectDiffuse)
  if (floodOn > 0.) irradiance += floodLight(cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz, inverseTransformDirection(geometryNormal, viewMatrix));
#endif
`;
// Baked occlusion: full on sky light, partly on the sun (the car keeps out of its own shadow map), and on reflections by angle.
export const OCCLUDE = `
{
  float ao = vTint.a, gk = floor(vSurf.z * 255. + .5); if (gk == 2. || gk == 4.) ao = max(ao, .30); if (gk == 7.) ao = max(ao, .42);   // grilles, discs and the cabin stay readable
  float nv = saturate(dot(geometryNormal, geometryViewDir)), so = saturate(pow(nv + ao, exp2(-16. * material.roughness - 1.)) - 1. + ao);
  float sunAo = smoothstep(.05, .55, ao);
  so *= mix(.2, 1., smoothstep(.10, .34, vCar.y));                // down by the road there is little sky left to mirror
  reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= so;
  reflectedLight.directDiffuse *= sunAo; reflectedLight.directSpecular *= sunAo * sunAo;
  // The car's own beams start a hand's breadth from its lamps: hold their glints to what an eye would see.
  float gCap = gk == 8. ? .5 : 1.8, low = mix(.18, 1., smoothstep(.12, .24, vCar.y)); if (gk == 1.) { reflectedLight.directSpecular *= low; reflectedLight.indirectSpecular *= low; }
  float open = 1. - gSeam; reflectedLight.indirectDiffuse *= open; reflectedLight.indirectSpecular *= open; reflectedLight.directDiffuse *= open; reflectedLight.directSpecular *= open;
  reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(gCap)); reflectedLight.directDiffuse = min(reflectedLight.directDiffuse, vec3(gCap));
  #ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect *= so * so * open; clearcoatSpecularDirect = min(clearcoatSpecularDirect * sunAo, vec3(gk == 8. ? 1. : 4.)) * open;
  #endif
}
`;
// Colour flop and flake: the base coat deepens as it turns away, and each flake leans its own way under a still, clear top coat.
// The shut lines are drawn, not modelled: seams.png (_tools/storrow_gt/seams.py) says how far the skin is from the nearest one.
// A dark slot 5.6 mm wide between two rolled edges; far away it thins to a faint stroke instead of breaking into dots.
const PAINT = {
  pars: `
uniform sampler2D uSeams;
uniform vec3 uBlade[2];
uniform vec2 uSpill;
vec2 gSeamAt(vec2 q) { vec2 t = texture2D(uSeams, q / vec2(4.608, 1.52)).rg; return vec2((t.x - .50196) * .048, t.y); }
`,
  color: `
  diffuseColor.rgb = vTint.rgb * vTint.rgb;
  vec3 gBase = diffuseColor.rgb;
  `,
  material: 'material.clearcoatF0 = vec3(.065);',
  normal: `
  {
    float nv = saturate(dot(normal, normalize(vViewPosition))), e = 1. - nv;
    diffuseColor.rgb = mix(gBase * 1.06, gBase * vec3(.30, .50, .92), smoothstep(.30, .95, e) * .85);
    float px = length(fwidth(vObj)), k = 1. - smoothstep(.0003, .0016, px);
    if (k > 0.) { vec3 f = gHash3(floor(vObj * 1500.)) - .5; normal = normalize(normal + f * .13 * k); diffuseColor.rgb *= 1. + (f.x + f.y) * .16 * k; }
  }
  if (vSurf.z > .03) {
    float ax = abs(vObj.x); bool side = ax > .63;
    vec2 q = vec2(-vObj.z, side ? vObj.y - .20 : ax + .82), qx = dFdx(q), qy = dFdy(q), s = gSeamAt(q);
    if (s.y > .02 && (side || vObj.y > .5)) {
      vec2 g = vec2(gSeamAt(q + vec2(.004, 0.)).x - gSeamAt(q - vec2(.004, 0.)).x, gSeamAt(q + vec2(0., .004)).x - gSeamAt(q - vec2(0., .004)).x) / .008;
      float d = abs(s.x), w = .0028 * s.y, wide = max(abs(dot(g, qx)) + abs(dot(g, qy)), 1e-5);      // wide: metres of skin this pixel spans across the line
      gSeam = clamp((w - d) / wide + .5, 0., 1.) * min(1., 2. * w / wide) * .97;
      float roll = clamp((w + .0042 - d) / .0042, 0., 1.) * s.y * (1. - smoothstep(.002, .006, wide));
      vec3 n = normalize(vObjN), into = side ? vec3(0., g.y, -g.x) : vec3(g.y * sign(vObj.x), 0., -g.x); into -= n * dot(n, into);
      vec3 lean = normalMatrix * normalize(into + 1e-6) * (-sign(s.x) * roll * roll * .9);
      normal = normalize(normal + lean); nonPerturbedNormal = normalize(nonPerturbedNormal + lean);
    }
  }
  `,
  // at night the lamps wash over the paint beside them
  glow: `
  if (uNight > 0.) {
    vec3 p = vec3(abs(vObj.x), vObj.yz), e = uBlade[1] - uBlade[0]; float near = length(p - uBlade[0] - e * clamp(dot(p - uBlade[0], e) / dot(e, e), 0., 1.));
    float bar = max(0., abs(p.y - .750) - .034) + max(0., 4.14 + p.z) * .8;
    totalEmissiveRadiance += gBase * uNight * (uSpill.x * vec3(1., .95, .86) * exp(-near * 17.) + uSpill.y * vec3(1.6, .05, .06) * exp(-bar * 24.));
  }
  ` + CITY_NIGHT,
};
// Everything that is not paint, glass or lamp shares one material; each vertex says what it is made of.
// kinds: 1 carbon twill, 2 honeycomb grille, 3 tyre tread, 4 brake disc, 5 tyre wall, 7 woven cloth, 8 inside a headlamp
export const KIT = {
  color: `
  diffuseColor.rgb = vTint.rgb * vTint.rgb;
  int gKind = int(vSurf.z * 255. + .5);
  vec3 gTilt = vec3(0.); float gRough = vSurf.x, gMetal = vSurf.y, gCoat = 0.;
  {
    vec2 q = gFlat(vObj, vObjN); float px = length(fwidth(q));
    if (gKind == 1) {
      float s = .0056, k = 1. - smoothstep(s * .22, s * .8, px); vec2 u = q / s, c = floor(u), f = fract(u) - .5;
      bool warp = mod(c.x + c.y, 4.) < 2.; float a = warp ? f.x : f.y, b = warp ? mod(u.y - c.x, 4.) : mod(u.x - c.y, 4.);
      diffuseColor.rgb *= mix(1., (warp ? 1.4 : .68) * (1. - 1.2 * a * a), k);
      vec3 t = vec3(0.); float d = a * .34 * k; vec3 n = abs(vObjN);
      if (n.y > n.x && n.y > n.z) t = warp ? vec3(d, 0., 0.) : vec3(0., 0., d); else if (n.x > n.z) t = warp ? vec3(0., 0., d) : vec3(0., d, 0.); else t = warp ? vec3(d, 0., 0.) : vec3(0., d, 0.);
      gTilt = t; gCoat = .55;
    } else if (gKind == 2) {
      float s = .017; vec2 h = vec2(1., 1.7320508), u = q / s, a = mod(u, h) - h * .5, b = mod(u - h * .5, h) - h * .5, g = dot(a, a) < dot(b, b) ? a : b;
      vec2 ag = abs(g); float e = .5 - max(ag.x, dot(ag, h * .5)), w = fwidth(e), rim = 1. - smoothstep(.07 - w, .07 + w, e), k = 1. - smoothstep(s * .3, s * .9, px);
      float m = mix(.28, rim, k); diffuseColor.rgb *= mix(.06, 1., m); gRough = mix(.95, gRough, m); gMetal *= m;
    } else if (gKind == 3) {
      float a = atan(vObj.y, vObj.z) * 34., x = vObj.x * 60., v = abs(fract(a / 6.2831853 * 2. + abs(x) * .16) - .5), w = fwidth(v), k = 1. - smoothstep(.15, .5, w);
      diffuseColor.rgb *= mix(1., mix(.35, 1., smoothstep(.07, .07 + max(w, .03), v)), k);
    } else if (gKind == 4) {
      float r = length(vObj.yz), a = atan(vObj.y, vObj.z), ring = (r - .105) / .0175, sect = a / 6.2831853 * 26. + floor(ring) * .5;
      vec2 d = vec2(fract(ring) - .5, (fract(sect) - .5) * r * .2417 / .0175); float l = length(d), w = fwidth(l), k = 1. - smoothstep(.15, .6, w);
      diffuseColor.rgb *= mix(.9, mix(.10, 1., smoothstep(.20, .20 + max(w, .04), l)), k * step(.0, ring) * step(ring, 5.)); gRough += .10 * sin(r * 2600.) * (1. - smoothstep(.0004, .002, px));
    } else if (gKind == 5) {
      float r = length(vObj.yz); gRough += .06 * sin(r * 900.) * (1. - smoothstep(.001, .004, px));
    } else if (gKind == 7) {
      float s = .006, k = 1. - smoothstep(s * .4, s * 1.4, px); vec2 u = q / s; diffuseColor.rgb *= mix(1., .75 + .5 * abs(sin(u.x * 3.14159) * sin(u.y * 3.14159)), k);
    }
  }
  `,
  normal: `
  if (dot(gTilt, gTilt) > 0.) normal = normalize(normal + normalMatrix * gTilt);
  `,
  material: `
  material.clearcoat *= gCoat;
  `,
};

// The instrument screen behind the wheel: a rev counter and a speedometer with needles, the gear and the speed between them.
// session.js hands the car's numbers to tick(); the picture is redrawn only while someone is close enough to read it.
export function createDials(THREE, name = 'STORROW', most = 320) {
  const W = 640, H = 288, R = 116, cy = 150, A0 = Math.PI * 0.78, SWEEP = Math.PI * 1.44, MAXKMH = most;
  const canvas = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const face = canvas(), cv = canvas(), f = face.getContext('2d'), g = cv.getContext('2d'), sans = '"Arial Narrow", Arial, sans-serif';
  const dial = (cx, top, step, mark, small, red) => {
    f.strokeStyle = '#26313d'; f.lineWidth = 3; f.beginPath(); f.arc(cx, cy, R, A0, A0 + SWEEP); f.stroke();
    if (red) { f.strokeStyle = '#e3261c'; f.lineWidth = 9; f.beginPath(); f.arc(cx, cy, R - 6, A0 + SWEEP * red / top, A0 + SWEEP); f.stroke(); }
    for (let v = 0; v <= top + 1e-6; v += step / small) {
      const a = A0 + SWEEP * v / top, big = Math.abs(v / step - Math.round(v / step)) < 1e-6, r = R - (big ? 20 : 11);
      f.strokeStyle = red && v >= red ? '#ff6a58' : big ? '#f2f6fa' : '#7f8d9b'; f.lineWidth = big ? 4 : 2;
      f.beginPath(); f.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); f.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); f.stroke();
      if (big && Math.round(v / step) % mark === 0) { f.fillStyle = red && v >= red ? '#ff6a58' : '#f2f6fa'; f.fillText(String(Math.round(v)), cx + Math.cos(a) * (R - 40), cy + Math.sin(a) * (R - 38)); }
    }
  };
  f.fillStyle = '#05080c'; f.fillRect(0, 0, W, H);
  f.textAlign = g.textAlign = 'center'; f.textBaseline = g.textBaseline = 'middle';
  f.font = `bold 30px ${sans}`; dial(136, 10, 1, 1, 2, 9); f.font = `bold 25px ${sans}`; dial(504, MAXKMH, 20, 2, 2, 0);
  f.fillStyle = '#8fa1b3'; f.font = `bold 17px ${sans}`; f.fillText('RPM x1000', 136, cy + 72); f.fillText('KM/H', 504, cy + 72); f.fillText('KM/H', 320, 262);
  f.fillStyle = '#5fc2ff'; f.fillText(name, 320, 34);
  const needle = (cx, t) => {
    g.save(); g.translate(cx, cy); g.rotate(A0 + SWEEP * Math.min(1.02, Math.max(0, t)));
    g.fillStyle = '#ff4a2a'; g.beginPath(); g.moveTo(-22, -5); g.lineTo(R - 14, -1.6); g.lineTo(R - 14, 1.6); g.lineTo(-22, 5); g.fill(); g.restore();
    g.fillStyle = '#1b222a'; g.beginPath(); g.arc(cx, cy, 15, 0, 7); g.fill(); g.strokeStyle = '#4b5865'; g.lineWidth = 2; g.stroke();
  };
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const now = { rpm: 950, kmh: 0, gear: 'N' };
  let drawn = '', at = 0;
  const draw = () => {
    const line = Math.round(now.rpm / 25) + '|' + now.kmh.toFixed(0) + '|' + now.gear; if (line === drawn) return; drawn = line;
    g.drawImage(face, 0, 0); needle(136, now.rpm / 10000); needle(504, now.kmh / MAXKMH);
    g.fillStyle = now.rpm > 8600 ? '#ff5a44' : '#ffffff'; g.font = `bold 118px ${sans}`; g.fillText(now.gear, 320, 116);
    g.fillStyle = '#ffffff'; g.font = `bold 58px ${sans}`; g.fillText(now.kmh.toFixed(0), 320, 218);
    tex.needsUpdate = true;
  };
  draw();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.270, 0.1215).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: tex }));
  const p = new THREE.Vector3();
  mesh.onBeforeRender = (r, s, cam) => {
    mesh.material.color.setScalar(1 - 0.45 * (tod.cur ? tod.cur.night : 0));
    const t = performance.now(); if (t - at < 40 || p.setFromMatrixPosition(mesh.matrixWorld).distanceToSquared(cam.position) > 4) return;
    at = t; draw();
  };
  return { mesh, read: car => {
    if (isFinite(car.rpm)) now.rpm = Math.max(0, car.rpm); if (isFinite(car.speedMs)) now.kmh = Math.abs(car.speedMs) * 3.6;
    if (isFinite(car.gear)) now.gear = car.gear > 0 ? String(car.gear) : car.gear < 0 ? 'R' : 'N';
  } };
}

export async function createCar(THREE, BGU, o) {
  const gltf = await load(!!o.lite), shift = o.aCG + FRONT_AXLE;
  const city = THREE.ShaderChunk.envmap_physical_pars_fragment.includes('vec3 atmosphere(');
  const shared = { uCarInv: { value: new THREE.Matrix4() }, uAlong: { value: 0 }, uStreet: { value: streetTexture(THREE, o.lite) },
    uNight: { value: 0 }, uMost: { value: 1e3 }, uSpill: { value: new THREE.Vector2() },
    uSeams: { value: new THREE.TextureLoader().load(SEAMS) }, uBlade: { value: gltf.scene.userData.blade.map(p => new THREE.Vector3(...p)) } };
  const seams = shared.uSeams.value; seams.generateMipmaps = false; seams.minFilter = THREE.LinearFilter; seams.flipY = false;

  function wired(mat, name, code) {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, shared);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\n' + VERT_PARS)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  vTint = aTint; vSurf = aSurf; vObj = position; vObjN = normal; vCar = (uCarInv * modelMatrix * vec4(position, 1.)).xyz;`);
      let f = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n' + FRAG_PARS + (code.pars || ''))
        .replace('#include <color_fragment>', code.color || 'diffuseColor.rgb *= vTint.rgb * vTint.rgb;')
        .replace('#include <aomap_fragment>', OCCLUDE);
      if (code.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + code.normal);
      if (code.rough) f = f.replace('#include <roughnessmap_fragment>', code.rough).replace('#include <metalnessmap_fragment>', code.metal);
      if (code.material) f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + code.material);
      if (code.glow) f = f.replace('#include <emissivemap_fragment>', code.glow);
      f = f.replace('#include <opaque_fragment>', (code.out || '') + '\n  outgoingLight = gEase(outgoingLight);\n#include <opaque_fragment>');
      if (city) f = f.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + MIRROR).replace('#include <lights_fragment_maps>', CITY_LIGHT);
      sh.fragmentShader = f;
    };
    mat.customProgramCacheKey = () => 'storrow-' + name + (city ? '-city' : '');
    return mat;
  }
  const surf = { rough: 'float roughnessFactor = vSurf.x;', metal: 'float metalnessFactor = vSurf.y;' };
  const M = {
    paint: wired(new THREE.MeshPhysicalMaterial({ roughness: 0.32, metalness: 0.42, clearcoat: 1, clearcoatRoughness: 0.02 }), 'paint', PAINT),
    kit: wired(new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.05 }), 'kit',
      { ...KIT, rough: 'float roughnessFactor = clamp(gRough, .04, 1.);', metal: 'float metalnessFactor = gMetal;' }),
    // Clear parts: see-through where you look straight in, mirror at a slant. Tint and density come from the vertex.
    glass: wired(new THREE.MeshPhysicalMaterial({ roughness: 0.03, metalness: 0, transparent: true, depthWrite: false }), 'glass', {
      color: 'diffuseColor.rgb = vTint.rgb * vTint.rgb * .25;',
      out: `{ vec3 sp = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float a = clamp(vSurf.w + max(sp.r, max(sp.g, sp.b)) * .9, 0., 1.);
    outgoingLight = ((reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * vSurf.w + sp) / max(a, .02); diffuseColor.a = a; }`,
    }),
    head: wired(new THREE.MeshStandardMaterial({ emissive: 0xfff4e0, emissiveIntensity: 0.25 }), 'head', { ...surf, glow: 'totalEmissiveRadiance *= vSurf.w * (vSurf.w < .2 ? vTint.rgb * vTint.rgb * 3. : vec3(1.)); totalEmissiveRadiance = min(totalEmissiveRadiance, vec3(mix(2.3, 7., uNight)));' }),
    // held back at night, or the running lights would already sit at the limit (gEase) and braking would not show
    tail: wired(new THREE.MeshStandardMaterial({ emissive: 0xff0a04, emissiveIntensity: 0.9 }), 'tail', { ...surf, glow: 'totalEmissiveRadiance *= vSurf.w * mix(1., .32, uNight); totalEmissiveRadiance += vec3(.0, .035, .012) * max(0., totalEmissiveRadiance.r - 1.2);' }),
  };

  // Geometry into the car's own frame, in metres (the file stores it packed).
  const parts = {};
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(n => {
    if (!n.isMesh) return;
    const src = n.geometry, g = new THREE.BufferGeometry(), p = src.attributes.position, out = new Float32Array(p.count * 3), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(n.matrixWorld).toArray(out, i * 3);
    g.setAttribute('position', new THREE.BufferAttribute(out, 3));
    g.setAttribute('normal', src.attributes.normal);
    g.setAttribute('aTint', src.attributes._tint); g.setAttribute('aSurf', src.attributes._surf);
    g.setIndex(src.index);
    parts[n.name] = g;
  });
  function mirrored(g) {
    const m = g.clone(), p = m.attributes.position, old = g.attributes.normal, n = new Float32Array(old.count * 3), ix = m.index.array;
    for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n[i * 3] = -old.getX(i); n[i * 3 + 1] = old.getY(i); n[i * 3 + 2] = old.getZ(i); }
    m.setAttribute('normal', new THREE.BufferAttribute(n, 3));
    for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; }
    return m;
  }

  const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
  const put = (geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); m.castShadow = mat !== M.glass; mat.shadowSide = THREE.DoubleSide; parent.add(m); return m; };
  const shell = new THREE.Group(); shell.position.z = shift; body.add(shell);      // the file's origin is the front bumper
  const paint = put(parts.paint, M.paint, shell);
  put(parts.kit, M.kit, shell); put(parts.head, M.head, shell); put(parts.tail, M.tail, shell);
  put(parts.glass, M.glass, shell).renderOrder = 3;
  const [near, far] = shared.uBlade.value, glow = halo(THREE, [1, -1].flatMap(k => [{ x: k * (near.x + far.x) / 2, y: (near.y + far.y) / 2, z: Math.max(near.z, far.z), size: 0.4 }, { x: k * 0.62, y: 0.75, z: -4.18, tail: true, size: 0.44 }]), shared.uNight); shell.add(glow);
  const where = new THREE.Vector3(), last = new THREE.Vector3(), ahead = new THREE.Vector3();
  let seen = false;
  paint.onBeforeRender = () => {
    shared.uCarInv.value.copy(group.matrixWorld).invert();
    where.setFromMatrixPosition(group.matrixWorld);
    const step = seen ? ahead.setFromMatrixColumn(group.matrixWorld, 2).dot(where.clone().sub(last)) : 0;
    if (Math.abs(step) < 20) shared.uAlong.value = (shared.uAlong.value + step) % 9600;
    last.copy(where); seen = true;
    const cur = tod.cur, night = shared.uNight.value = cur ? cur.night : Math.min(1, Math.max(0, (M.head.emissiveIntensity - 0.4) / 2.5));
    shared.uMost.value = cur ? cur.wideAt * 0.97 + 8 * (1 - Math.min(1, cur.wide / 0.16)) ** 2 : 1e3;
    shared.uSpill.value.set(0.05 * Math.min(8, M.head.emissiveIntensity), 0.022 * Math.min(14, M.tail.emissiveIntensity)).multiplyScalar(night);
    glow.userData.read(M.head.emissiveIntensity, M.tail.emissiveIntensity);
  };

  // ---------------- wheels (steer group -> spin group) ----------------
  const defs = [
    { x: o.trackF / 2, z: o.aCG, r: o.Rf, n: 'F', side: 1 }, { x: -o.trackF / 2, z: o.aCG, r: o.Rf, n: 'F', side: -1 },
    { x: o.trackR / 2, z: -o.bCG, r: o.Rr, n: 'R', side: 1 }, { x: -o.trackR / 2, z: -o.bCG, r: o.Rr, n: 'R', side: -1 },
  ];
  const flip = {};
  const sided = (name, side) => side > 0 ? parts[name] : flip[name] ||= mirrored(parts[name]);
  const wheels = defs.map(d => {
    const steer = new THREE.Group(), spin = new THREE.Group(); steer.add(spin);
    put(sided('wheel' + d.n, d.side), M.kit, spin); put(sided('caliper' + d.n, d.side), M.kit, steer);
    steer.position.set(d.x, d.r, d.z); group.add(steer);
    return { steer, spin, r: d.r };
  });

  // ---------------- cockpit: the steering wheel turns with the road wheels; the eye is the driver's ----------------
  const X = gltf.scene.userData, at = (p, parent = shell) => { const n = new THREE.Object3D(); n.position.set(p[0], p[1], -p[2]); parent.add(n); return n; };
  const helm = at(X.helm); helm.rotation.x = X.rake;
  const rim = put(parts.helm, M.kit, helm); rim.castShadow = false;
  at(X.eye).name = 'cockpitEye';
  const dials = createDials(THREE);
  dials.mesh.position.set(X.dials[0], X.dials[1], -X.dials[2]); shell.add(dials.mesh); M.dials = dials.mesh.material;
  group.userData.tick = (dt, car) => { if (!car) return; if (isFinite(car.steer)) rim.rotation.z = car.steer * 5; dials.read(car); };

  // ---------------- plate and name, one picture ----------------
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384;
  { const g = cv.getContext('2d');
    g.fillStyle = '#f3f2ec'; g.beginPath(); g.roundRect(0, 0, 512, 256, 18); g.fill();
    g.strokeStyle = '#9a1b22'; g.lineWidth = 5; g.beginPath(); g.roundRect(9, 9, 494, 238, 14); g.stroke();
    g.fillStyle = '#9a1b22'; g.textAlign = 'center';
    g.font = 'italic bold 40px Georgia, serif'; g.fillText('Massachusetts', 256, 56);
    g.font = 'bold 122px "Arial Narrow", Arial, sans-serif'; g.fillText('STRW 28', 256, 188);
    g.font = 'italic 24px Georgia, serif'; g.fillText('The Spirit of America', 256, 233);
    for (const [x, y] of [[70, 34], [442, 34], [70, 226], [442, 226]]) { g.fillStyle = '#8b8d90'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
    g.fillStyle = '#d9dde1'; g.font = 'bold 60px "Arial Narrow", Arial, sans-serif';
    let x = 22; g.textAlign = 'left'; for (const c of 'STORROW') { g.fillText(c, x, 340); x += g.measureText(c).width + 13; }
    g.fillStyle = '#e0492f'; g.font = 'italic bold 60px "Arial Narrow", Arial, sans-serif'; g.fillText('GT', x + 12, 340); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const label = (w, h, u0, v0, u1, v1, p, tilt, turn = 0, off = 0) => {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
    for (let i = 0; i < 4; i++) uv.setXY(i, u0 + (u1 - u0) * uv.getX(i), v0 + (v1 - v0) * uv.getY(i));
    return g.translate(0, 0, off).rotateY(Math.PI).rotateX(tilt).rotateY(turn).translate(p[0], p[1], -p[2]);
  };
  M.plate = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.1, transparent: true, alphaTest: 0.3 });
  // two small lamps in the top edge of the recess light the plate after dark
  M.plate.onBeforeCompile = sh => {
    sh.uniforms.uNight = shared.uNight;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;').replace('#include <emissivemap_fragment>', `
  if (vMapUv.y > 1. / 3.) { vec2 q = vec2(vMapUv.x * 2., (1. - vMapUv.y) * 1.5 + .12), a = q - vec2(.56, 0.), b = q - vec2(1.44, 0.);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .93, .80) * uNight * (.05 + .05 / (dot(a, a) + .16) + .05 / (dot(b, b) + .16)); }`);
  };
  M.plate.customProgramCacheKey = () => 'storrow-plate';
  const plates = new THREE.Mesh(BGU.mergeGeometries([
    label(0.305, 0.1525, 0, 1 / 3, 1, 1, X.plate, X.plateTilt), label(0.21, 0.0473, 0, 0, 1, 0.3, X.badge, X.badgeTilt, X.badgeTurn, 0.004)]), M.plate);
  plates.renderOrder = 1; shell.add(plates);

  // ---------------- contact shadow: darkest between the wheels, soft past the sills ----------------
  const N = 64, px = new Uint8Array(N * N * 4), sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = Math.abs((i + 0.5) / N * 2 - 1) * 1.35, z = Math.abs((j + 0.5) / N * 2 - 1) * 2.75;
    const d = Math.hypot(Math.max(0, x - 0.70), Math.max(0, z - 2.12)); px[(j * N + i) * 4 + 3] = 255 * 0.9 * (1 - sm(0, 0.58, d));
  }
  const st = new THREE.DataTexture(px, N, N); st.magFilter = st.minFilter = THREE.LinearFilter; st.needsUpdate = true;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.5).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, color: 0x000000 }));
  shadow.position.set(0, 0.012, shift - 2.28); group.add(shadow);

  let tris = 0; group.traverse(m => { if (m.isMesh) tris += (m.geometry.index || m.geometry.attributes.position).count / 3; });
  group.userData.tris = tris;
  return { group, body, wheels, tailMat: M.tail, materials: M, ownSky: city };
}
