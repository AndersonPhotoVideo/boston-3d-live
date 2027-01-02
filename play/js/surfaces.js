// MeshStandardMaterial extension. Surface UVs are metres, except bark whose
// first coordinate spans a full revolution. All colour work is in linear RGB.
import { bakeSteps, mineralTexture, microTexture } from './materials.js';
import { spare } from './squeeze.js';
import { finish } from './steps.js';
import { stoneTexture, PATH_PARS, path } from './tiles/path-ground.js';
import { roadTexture, ROAD_PARS, road } from './tiles/asphalt.js';
import { UNPACK, UNPACK_PARS } from './pack.js';

export const SURF = {
  NONE: 0, BRICK: 1, BROWNSTONE: 2, ASHLAR: 3, SLATE: 4, PAVING: 5, ASPHALT: 6, GRANITE: 7, BARK: 8, GRASS: 9, GRAVEL: 10,
  WINDOW: 11, SHOP: 12, FLEMISH: 13, CLAPBOARD: 14, RUSTIC: 15, CONCRETE: 16, SHUTTER: 17, OFFICE: 18,
  PAINT: 19, BRASS: 20, IRON: 21, COPPER: 22, SHRUB: 23, MEMBRANE: 24, STORE: 25, LACQUER: 27, LIMESTONE: 31, WORN: 28, CANVAS: 29,
  LEADED: 26, QUARRY: 30, COURSED: 32,
};

// Look tuning, read once from the URL so one build can render A/B with no code change.
// Every default reproduces the shipped look exactly (x1 relief, x1 scale, no gleam).
//   ?relief=<x>       relief depth of brick AND stone/concrete (1 = today)
//   ?reliefBrick=<x>  brick only              ?reliefStone=<x>  ashlar, brownstone, rustic, concrete only
//   ?texScale=<x>     size of bricks and stone/concrete panels (1.15 = 15% larger units)
//   ?gleam=<0..3>     Fresnel sky reflection on glass (0 = today). Desktop only: phones ignore it.
const QUERY = typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search);
const knob = (name, fallback, lo, hi) => {
  const v = parseFloat(QUERY.get(name));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
};
// Same phone test as walk.js, so the lighter path stays in step.
const PHONE = typeof matchMedia === 'undefined' ? false : QUERY.get('q') === 'low' ||
  (QUERY.get('q') !== 'high' && (matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1 && (innerWidth < 1024 || /Mac/.test(navigator.platform))));
const RELIEF = knob('relief', 1, 0, 4);
export const TUNING = {
  reliefBrick: knob('reliefBrick', RELIEF, 0, 4), reliefStone: knob('reliefStone', RELIEF, 0, 4),
  texScale: knob('texScale', 1, 0.5, 2), brickScale: knob('brickScale', 2, 0.5, 3), brickFar: knob('brickFar', 1, 0, 3), gleam: PHONE ? 0 : knob('gleam', 0, 0, 3),
  edge: knob('edge', 1, 0, 3), crevice: knob('crevice', 1, 0, 3), pom: PHONE ? 0 : knob('pom', 1, 0, 3), grime: knob('grime', 1, 0, 3), micro: knob('micro', PHONE ? 0 : 1, 0, 3), grit: knob('grit', 1, 0, 3),
};

const MICRO_ROWS = {
  [SURF.NONE]: [1.6, 1.6, .12, .045, .03, .10], [SURF.BRICK]: [2.6, 2.6, .44, .11, .30, .10], [SURF.FLEMISH]: [2.6, 2.6, .44, .11, .30, .10],
  [SURF.BROWNSTONE]: [1.3, 2.1, .38, .13, .16, .12], [SURF.ASHLAR]: [1.4, 1.7, .30, .11, .12, .12], [SURF.LIMESTONE]: [1.3, 1.9, .26, .09, .10, .12],
  [SURF.RUSTIC]: [.75, .85, .95, .15, .08, .12], [SURF.CONCRETE]: [1.5, 1.5, .12, .07, .42, .16], [SURF.GRANITE]: [2.1, 2.1, .32, .11, .08, .14],
  [SURF.PAVING]: [2.3, 2.3, .30, .08, .26, .08], [SURF.SLATE]: [1.5, 2.4, .36, .12, .10, .12], [SURF.CLAPBOARD]: [.55, 3.4, .15, .07, .10, .10],
  [SURF.SHUTTER]: [.55, 3.4, .12, .06, .08, .10], [SURF.PAINT]: [2.9, .8, .11, .06, .10, .10], [SURF.LACQUER]: [2.3, .9, .07, .04, .05, .07],
  [SURF.WORN]: [2.9, 1.1, .12, .08, .10, .10], [SURF.CANVAS]: [.9, .55, .26, .07, 0, .03], [SURF.BRASS]: [2.1, 2.1, .05, .05, .08, .14],
  [SURF.IRON]: [1.9, 1.9, .09, .06, .14, .16], [SURF.COPPER]: [1.2, 1.2, .10, .09, .10, .16], [SURF.MEMBRANE]: [.9, .9, .34, .12, .22, .12],
};
const microRows = new Float32Array(33 * 8);
for (const [k, row] of Object.entries(MICRO_ROWS)) microRows.set(row, k * 8);
for (const k of [1, 13]) microRows[k * 8 + 2] /= Math.max(1, TUNING.brickScale) ** 1.5;

export const SURF_U = {
  uMicro: { value: null }, uMicroRow: { value: microRows }, uPore: { value: 0 }, uFine: { value: TUNING.micro },
  uProbes: { value: null }, uAO: { value: null }, uAOBox: { value: null }, uIrradiance: { value: null }, uShared: { value: null },
  uMineral: { value: null }, uStones: { value: null }, uRoad: { value: null }, uGrit: { value: TUNING.grit }, uNight: { value: 0 }, uLampGain: { value: 1 }, uLampFlat: { value: 0 }, uShopGain: { value: 1 }, uSkyGlow: { value: 0 }, uLate: { value: 0 }, uBump: { value: 1.12 }, uWetness: { value: 0.5 },
  uReliefBrick: { value: TUNING.reliefBrick }, uReliefStone: { value: TUNING.reliefStone },
  uTexScale: { value: TUNING.texScale }, uBrickScale: { value: TUNING.brickScale }, uBrickFar: { value: TUNING.brickFar }, uGleam: { value: TUNING.gleam },
  uCarve: { value: [TUNING.edge, TUNING.crevice, TUNING.pom, TUNING.grime] },
};

const VARYINGS = /* glsl */`
varying vec2 vMUv;
varying vec3 vSWorld;
`;

const GLSL = /* glsl */`
uniform sampler2D uAO, uIrradiance, uMineral;
#if __VERSION__ >= 300
uniform highp sampler3D uProbes;
#endif
uniform vec4 uAOBox;
uniform mat3 uShared;
uniform float uNight, uLate, uLampGain, uLampFlat, uShopGain, uSkyGlow, uBump, uWetness, uReliefBrick, uReliefStone, uTexScale, uBrickScale, uBrickFar;

uniform float uCarve[4];
#ifdef BOSTON_MICRO
uniform sampler2D uMicro;
uniform vec4 uMicroRow[66];
uniform float uPore, uFine;
#endif
float sSeam = 1.0;
${PHONE ? '' : 'float sSheen = 0.0;\n'}
float sHash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.11369));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}

// Newbury Street boutiques seen through the glass. h = metres across / up inside the shop, type 0 clothes, 1 books and
// bottles, 2 cafe, 3 jewellery. Returns rgb (emissive scale, may exceed 1) and alpha = 1 where a fixture covers the ray.
vec4 shopFix(float type, vec3 h, float seed, vec3 accent, float runH, float plane) {
  float sl = 1.25 + 0.4 * fract(seed * 3.7);
  float slot = floor(h.x / sl);
  float s = sHash(vec2(slot + plane * 7.0, seed * 19.0));
  float fx = (fract(h.x / sl) - 0.5) * sl;
  float y = h.y;
  if (s < 0.28) return vec4(0.0);
  float kind = fract(s * 9.1);
  vec3 pal = 0.5 + 0.5 * cos(6.2831 * (fract(s * 5.0 + seed) + vec3(0.0, 0.33, 0.67)));
  pal = mix(vec3(0.55), pal, 0.75) * vec3(0.9, 0.8, 0.7);
  if (type < 0.5) {
    if (kind < 0.42) {
      float bar = step(abs(y - 1.52), 0.018) * step(abs(fx), 0.46);
      float post = step(abs(abs(fx) - 0.46), 0.014) * step(y, 1.55);
      float g = step(abs(fx), 0.44) * step(0.88, y) * step(y, 1.5) * step(0.22, fract(h.x * 7.0));
      vec3 gc = mix(pal, vec3(0.1, 0.1, 0.12), step(0.7, sHash(vec2(floor(h.x * 7.0), slot))));
      if (g > 0.5) return vec4(gc * (0.65 + 0.35 * fract(y * 2.3)), 1.0);
      if (bar + post > 0.5) return vec4(vec3(0.08), 1.0);
    } else if (kind < 0.78) {
      float w = 0.17 + 0.05 * sin((y - 0.95) * 6.0);
      float torso = step(abs(fx), w) * step(0.98, y) * step(y, 1.55);
      float neck = step(abs(fx), 0.045) * step(1.55, y) * step(y, 1.64);
      float head = step(length(vec2(fx, y - 1.74)), 0.1);
      float pole = step(abs(fx), 0.015) * step(y, 0.98);
      float base = step(abs(fx), 0.2) * step(y, 0.035);
      float legs = step(abs(abs(fx) - 0.07), 0.05) * step(0.5, y) * step(y, 0.98) * step(0.5, fract(s * 3.0));
      if (torso + legs > 0.5) return vec4(mix(pal, vec3(0.88, 0.85, 0.8), step(0.5, fract(s * 2.0))), 1.0);
      if (neck + head > 0.5) return vec4(vec3(0.74, 0.7, 0.64), 1.0);
      if (pole + base > 0.5) return vec4(vec3(0.07), 1.0);
    } else {
      float top = step(abs(fx), 0.42) * step(abs(y - 0.76), 0.025);
      float legs = step(abs(abs(fx) - 0.38), 0.02) * step(y, 0.76);
      float stk = step(abs(fx), 0.4) * step(0.78, y) * step(y, 0.78 + 0.07 * (1.0 + floor(fract(h.x * 5.0) * 4.0))) * step(0.12, fract(h.x * 2.5));
      if (stk > 0.5) return vec4(mix(pal, vec3(0.85, 0.82, 0.78), step(0.5, fract(floor(h.x * 2.5) * 0.37 + s))), 1.0);
      if (top + legs > 0.5) return vec4(vec3(0.12, 0.08, 0.05), 1.0);
    }
  } else if (type < 1.5) {
    float top = step(abs(fx), 0.45) * step(abs(y - 0.8), 0.03);
    float legs = step(abs(abs(fx) - 0.41), 0.022) * step(y, 0.8);
    float bk = step(abs(fx), 0.42) * step(0.83, y) * step(y, 0.83 + 0.06 + 0.2 * fract(floor(h.x * 6.0) * 0.31 + s)) * step(0.2, fract(h.x * 6.0));
    if (bk > 0.5) return vec4(pal * (0.6 + 0.5 * fract(h.x * 6.0)), 1.0);
    if (top + legs > 0.5) return vec4(vec3(0.15, 0.1, 0.06), 1.0);
  } else if (type < 2.5) {
    float tt = step(abs(fx), 0.31) * step(abs(y - 0.74), 0.022);
    float stem = step(abs(fx), 0.018) * step(y, 0.74);
    float foot = step(abs(fx), 0.16) * step(y, 0.025);
    float seat = step(abs(abs(fx) - 0.5), 0.12) * step(abs(y - 0.46), 0.022);
    float back = step(abs(abs(fx) - 0.6), 0.014) * step(0.46, y) * step(y, 0.92);
    float leg = step(abs(abs(fx) - 0.5), 0.012) * step(y, 0.46);
    if (tt > 0.5) return vec4(vec3(0.62, 0.58, 0.5), 1.0);
    if (stem + foot + seat + back + leg > 0.5) return vec4(vec3(0.09, 0.07, 0.05), 1.0);
  } else {
    float body = step(abs(fx), 0.5) * step(y, 0.76);
    float glass = step(abs(fx), 0.48) * step(0.76, y) * step(y, 1.02);
    float frame = step(abs(fx), 0.5) * step(abs(y - 1.03), 0.018) + step(abs(abs(fx) - 0.49), 0.012) * step(0.76, y) * step(y, 1.03);
    if (glass > 0.5) {
      float gl = step(0.985, sHash(floor(h.xy * 44.0) + seed));
      return vec4(vec3(1.25, 1.0, 0.68) + 4.0 * gl, 1.0);
    }
    if (frame > 0.5) return vec4(vec3(0.7, 0.55, 0.28), 1.0);
    if (body > 0.5) return vec4(vec3(0.07, 0.045, 0.03), 1.0);
  }
  return vec4(0.0);
}

// back or side wall of a boutique: lit wall and the wares on it
vec3 shopWall(float type, float along, float y, float seed, vec3 accent, vec3 wallTone, float runH) {
  vec3 w = wallTone;
  if (type < 0.5) {
    float bay = floor(along / 0.9);
    float bs = sHash(vec2(bay, seed * 7.0));
    float row = floor((y - 0.35) / 0.42);
    float inRow = step(0.0, y - 0.35) * step(row, 3.0);
    float fr = fract((y - 0.35) / 0.42);
    float shelf = step(fr, 0.07);
    float stack = step(0.35, bs) * step(0.1, fr) * step(fr, 0.4) * step(0.1, fract(along / 0.9)) * step(fract(along / 0.9), 0.9);
    vec3 pal = 0.5 + 0.5 * cos(6.2831 * (fract(bs * 3.1 + row * 0.17 + seed) + vec3(0.0, 0.33, 0.67)));
    w = mix(w * 1.1, mix(pal * 0.8, vec3(0.88, 0.85, 0.8), step(0.6, fract(bs * 9.0 + row * 0.3))), stack * inRow);
    w = mix(w, vec3(0.12, 0.08, 0.05), shelf * inRow);
  } else if (type < 1.5) {
    float row = floor((y - 0.3) / 0.4);
    float fr = fract((y - 0.3) / 0.4);
    float inRow = step(0.0, y - 0.3) * step(row, 4.0);
    float col = floor(along / 0.05);
    float h = 0.55 + 0.4 * sHash(vec2(col, row + seed * 9.0));
    float item = step(fr, 0.08 + 0.78 * h) * step(0.1, fr) * step(0.15, fract(along / 0.05)) * step(0.15, sHash(vec2(col * 1.7, row)));
    vec3 pal = 0.5 + 0.5 * cos(6.2831 * (fract(sHash(vec2(col, row)) * 2.0 + seed) + vec3(0.0, 0.33, 0.67)));
    vec3 ic = mix(pal * vec3(0.75, 0.6, 0.5), vec3(0.2, 0.55, 0.5) * (0.6 + 0.8 * fract(h * 7.0)), step(0.8, fract(seed * 3.0 + row * 0.4)));
    w = mix(w * 1.15, ic, item * inRow);
    w = mix(w, vec3(0.11, 0.07, 0.04), step(fr, 0.05) * inRow);
  } else if (type < 2.5) {
    float board = step(abs(along - 1.3 - fract(seed * 2.0)), 0.9) * step(1.55, y) * step(y, 2.3);
    float lines = step(0.55, fract(y * 9.0)) * step(0.3, fract(along * 3.1 + seed)) * step(fract(along * 2.0), 0.8);
    w = mix(w, vec3(0.05, 0.06, 0.05) + vec3(0.9, 0.85, 0.7) * lines * 0.8, board);
    float bot = step(0.9, y) * step(y, 1.4) * step(0.3, fract(along / 0.14)) * step(0.3, sHash(vec2(floor(along / 0.14), seed)));
    w = mix(w, vec3(0.25, 0.5, 0.4) * (0.5 + fract(along * 11.0)), bot * (1.0 - board));
  } else {
    w = wallTone * 0.22;
    vec2 pc = vec2(fract(along / 0.95) - 0.5, y - 1.45);
    float pool = smoothstep(0.42, 0.0, length(pc * vec2(1.0, 0.85)));
    w += vec3(1.2, 0.95, 0.6) * pool * 0.55;
    float dt = step(length(pc - vec2(0.0, -0.08)), 0.05);
    w = mix(w, vec3(1.8, 1.5, 1.0), dt * step(0.4, sHash(vec2(floor(along / 0.95), seed))));
  }
  return mix(w, w * 0.3, step(y, 0.14));
}

// Integrate a strip of mortar across the pixel footprint. For Flemish bond
// a stretcher/header pair spans 12 inches. A half-pair shift in the next
// course centres each short header on the stretcher below.
vec4 sBond(vec2 p, vec2 fw, vec2 unit, float joint, float stagger, bool flemish) {
  float row = floor(p.y / unit.y);
  float period = flemish ? 1.5 * unit.x : unit.x;
  float x = p.x / period + stagger * mod(row, 2.0);
  float u = fract(x) * period;
  bool header = flemish && u >= unit.x;
  float cell = floor(x);
  if (flemish) cell = 2.0 * cell + (header ? 1.0 : 0.0);
  if (header) u -= unit.x;
  vec2 extent = vec2(header ? 0.5 * unit.x : unit.x, unit.y);
  vec2 f = vec2(u, mod(p.y, unit.y));
  vec2 d = min(f, extent - f);
  sSeam = min(d.x, d.y);
  vec2 width = fw + 0.0015;
  vec2 cover = clamp((0.5 * (width + joint) - d) / width, vec2(0.0), min(vec2(1.0), joint / width));
  float fade = 1.0 - smoothstep(0.4, 1.2, max(fw.x / unit.x, fw.y / unit.y));
  float id = sHash(vec2(cell, row) + 0.73);
  return vec4(cover.x + cover.y - cover.x * cover.y, header ? id * 0.78 : id, f.y / unit.y, fade);
}

#ifdef BOSTON_CREVICE
vec2 sCrevice(float fade, float joint, float reach, vec2 fw, float mean) {
  float near = fade * (1.0 - smoothstep(reach * 0.7, reach * 3.0, max(fw.x, fw.y)));
  float pit = exp(-max(sSeam - 0.5 * joint, 0.0) / reach);
  return vec2(near * pit * uCarve[1], 1.0 + near * mean * uCarve[1]);
}
#endif

#ifdef BOSTON_EDGE
vec3 sWear(vec3 c, float ridge, float fold, vec4 mineral, float patchy, float footprint) {
  float w = 0.005 + 0.022 * smoothstep(0.35, 0.7, mineral.r);
  float rub = (1.0 - smoothstep(0.0, 1.5 * w + footprint, ridge)) * w / (w + 0.6 * footprint);
  rub *= rub * (0.25 + 0.95 * smoothstep(0.38, 0.6, patchy * 0.6 + mineral.r * 0.4));
  float soil = exp(-fold / 0.04) * (1.0 - smoothstep(0.03, 0.12, footprint));
  float lum = dot(c, vec3(0.25, 0.65, 0.10));
  c = mix(c, vec3(lum) * vec3(1.03, 1.0, 0.95), 0.35 * min(1.0, rub * uCarve[0]));
  c *= 1.0 + uCarve[0] * 0.42 * rub;
  return c * max(0.3, 1.0 - uCarve[0] * soil * (0.2 + 0.34 * mineral.r));
}
float sBevel(float ridge, float footprint) {
  float t = max(0.0, 1.0 - ridge / 0.007);
  return -0.0032 * t * t * (1.0 - smoothstep(0.002, 0.008, footprint)) * min(1.5, uCarve[0]);
}
#endif

#ifdef BOSTON_POM
float sSunk = 0.0;
float sPaver(vec2 q, float soft) {
  float row = floor(q.x / 0.1), x = q.y / 0.2 + 0.5 * mod(row, 2.0);
  vec2 f = vec2(fract(x) * 0.2, q.x - row * 0.1), d = min(f, vec2(0.2, 0.1) - f);
  return mix(1.0, 0.34 * sHash(vec2(floor(x), row) + 0.73), smoothstep(0.003 - soft, 0.008 + soft, min(d.x, d.y)));
}
vec2 sSink(vec2 p, vec3 world, vec3 eye, float footprint) {
  vec3 ray = eye - world, n = cross(dFdx(world), dFdy(world));
  float far = length(ray), size = length(n), fade = 1.0 - smoothstep(4.5, 13.5, far);
  if (fade <= 0.0 || size < 1e-12) return p;
  n *= (n.y < 0.0 ? -1.0 : 1.0) / size;
  if (n.y < 0.8) return p;
  ray /= far;
  sSunk = fade;
  float soft = min(0.012, 1.2 * footprint);
  vec2 whole = -ray.xz * (0.013 * uCarve[2] * fade / max(dot(ray, n), 0.09));
  float last = 0.0, lastGap = sPaver(p, soft), t = 0.0;
  if (lastGap <= 0.0) return p;
  for (int i = 1; i <= 14; i++) {
    t = float(i) / 14.0;
    float gap = sPaver(p + whole * t, soft) - t;
    if (gap <= 0.0) { t = mix(last, t, lastGap / max(lastGap - gap, 1e-5)); break; }
    last = t; lastGap = gap;
  }
  return p + whole * t;
}
#endif

#ifdef BOSTON_GRIME
vec2 sStain(vec2 q) {
  vec2 a = texture2D(uMineral, q * 0.0127 + vec2(0.13, 0.57)).rr;
  #if BOSTON_GRIME > 1
    a.y = texture2D(uMineral, q.yx * vec2(0.0173, -0.0151) + vec2(0.71, 0.29)).r;
    float fine = texture2D(uMineral, q * 0.061 + (a - 0.5) * 0.34).r;
    a.x = 0.55 * a.x + 0.45 * texture2D(uMineral, q * 0.027 + (a - 0.5) * 0.21 + 0.37).r;
    a.y = 0.6 * a.y + 0.4 * fine;
  #endif
  return clamp((a - 0.5) * 5.0, -1.0, 1.0);
}
vec3 sGrime(vec3 c, vec2 p, vec3 world, float footprint, float ledge) {
  vec2 q = vec2(world.x * 0.81 - world.z * 0.59, world.y * 0.9 + dot(world.xz, vec2(0.23, 0.31)));
  vec2 s = sStain(q) * uCarve[3];
  c *= vec3(1.0) + vec3(0.07, 0.0, -0.075) * s.y + 0.13 * s.x;
  #if BOSTON_GRIME > 1
    float near = 1.0 - smoothstep(0.05, 0.2, footprint);
    float line = texture2D(uMineral, vec2(p.x * 0.83 + 0.03 * s.y, p.y * 0.021 + 0.4)).r;
    float run = smoothstep(0.52, 0.72, line) * max(0.55 * smoothstep(-0.2, 0.7, -s.x), ledge);
    c *= 1.0 + near * uCarve[3] * (0.025 - 0.2 * run);
  #endif
  return c;
}
#endif
`;

// Fresnel reflection of the shared analytic sky (js/light.js) on glass. Schlick term with a glass-like
// F0, weighted by the same skyline test the glass already uses: where a building blocks the reflected
// ray the glass shows sunlit masonry across the street instead of sky. Added to indirect specular only.
const GLEAM_FN = /* glsl */`
#ifdef BOSTON_GLEAM
uniform float uGleam;
vec3 sGleamLight(vec3 viewDir, vec3 n, vec3 world, vec2 mapUV, float inside, float strength) {
  float c = clamp(dot(n, viewDir), 0.0, 1.0);
  float fres = 0.14 + 0.86 * pow(1.0 - c, 4.0);
  vec3 ray = inverseTransformDirection(reflect(-viewDir, n), viewMatrix);
  vec2 stepA = ray.xz * 9.0 / uAOBox.zw, stepB = ray.xz * 21.0 / uAOBox.zw;
  #if __VERSION__ >= 300
    float hA = textureLod(uIrradiance, mapUV + stepA, 0.0).a, hB = textureLod(uIrradiance, mapUV + stepB, 0.0).a;
  #else
    float hA = texture2D(uIrradiance, mapUV + stepA).a, hB = texture2D(uIrradiance, mapUV + stepB).a;
  #endif
  float wall = max(hA * 63.75 - ray.y * 9.0, hB * 63.75 - ray.y * 21.0);
  float open = 1.0 - inside * smoothstep(-0.7, 1.4, wall - world.y);
  vec3 env = mix(vec3(0.30, 0.275, 0.25), atmosphere(ray, 0.12), open);
  return env * fres * strength * (1.0 - 0.85 * uNight);
}
#endif
`;

const COMMON = /* glsl */`
  float sRough = roughness, sMetal = metalness, sHeight = 0.0;
  vec2 sSlope = vec2(0.0);
  vec3 sEmit = vec3(0.0);
  float sContact = 1.0;
  float sGloss = 1.0, sKeen = 1.0;
  float sRelief = 1.0;
  float sGleam = 0.0;
  vec2 sMapUV = (vSWorld.xz - uAOBox.xy) / uAOBox.zw;
  vec2 sMargin = min(sMapUV, 1.0 - sMapUV) * uAOBox.zw;
  float sInside = smoothstep(0.0, 5.0, min(sMargin.x, sMargin.y));
  vec4 sMap = texture2D(uIrradiance, sMapUV);
  vec3 sLight = sMap.rgb;
  #if __VERSION__ >= 300
    float probeLayer = (clamp(vSWorld.y, 0., 28.) / 4. + .5) / 8.;
    vec3 sampleLight = texture(uProbes,vec3(sMapUV,probeLayer)).rgb;
    sLight = mix(sLight,sampleLight,smoothstep(.3,5.,vSWorld.y));
  #endif
  vec3 sBounce = mix(vec3(1.0), mix(sLight,vec3(dot(sLight,vec3(.21,.72,.07))),.25)*1.5, sInside * (1.-smoothstep(26.,42.,vSWorld.y)));
  vec2 sCity = (uShared * vec3(vSWorld.xz, 1.0)).xy;
  vec3 sGrain = k == 6 ? vec3(sCity.x, vSWorld.y, sCity.y) : vSWorld;
  vec2 sUV = k == 6 ? sCity : (k == 5 || k == 9 || k == 10) ? vSWorld.xz : vMUv;
  {
    vec2 p = sUV;
    // Decouple mineral grain from repeating local UVs and repeated bays.
    vec2 worldGrain = vec2(sGrain.x*.793-sGrain.z*.609,
      sGrain.y + dot(sGrain.xz,vec2(.181,.247)));
    vec2 fw = max(fwidth(p), vec2(0.00001));
    float footprint = max(fw.x, fw.y);
    #ifdef BOSTON_POM
      if (k == 5) p = sSink(p, vSWorld, cameraPosition, footprint);
    #endif
    #if defined(BOSTON_EDGE) && defined(BOSTON_TRIM)
      float ridge = 9.0, fold = 9.0;
      {
        vec3 ex = dFdx(vSWorld), ey = dFdy(vSWorld);
        vec2 sx = dFdx(vWeather.xy), sy = dFdy(vWeather.xy);
        if (abs(vWeather.w - 0.9) < 0.03) {
          float E = dot(ex, ex), F = dot(ex, ey), G = dot(ey, ey);
          vec2 per = sqrt(max((G * sx * sx - 2.0 * F * sx * sy + E * sy * sy) / max(E * G - F * F, 1e-20), vec2(1e-6)));
          vec4 gap = max(vec4(vWeather.xy, 1.0 - vWeather.xy) / per.xyxy, 0.0);
          vec4 code = mod(floor(floor(vWeather.z * 85.0 + 0.5) / vec4(1.0, 9.0, 3.0, 27.0) + 0.001), 3.0);
          vec4 out1 = mix(vec4(9.0), gap, step(abs(code - 1.0), vec4(0.5))), in1 = mix(vec4(9.0), gap, step(1.5, code));
          ridge = min(min(out1.x, out1.y), min(out1.z, out1.w));
          fold = min(min(in1.x, in1.y), min(in1.z, in1.w));
        }
      }
    #endif
    vec3 c = diffuseColor.rgb;
    // Pools fade at the city edge and never light a clamped border texel.
    vec2 occlusion = mix(vec2(1.0, 0.0), texture2D(uAO, sMapUV).rg, sInside);
    float lamp = occlusion.g * uNight;
    vec4 mineral = texture2D(uMineral, p*.68 + worldGrain*.19);
    vec4 fleck = texture2D(uMineral, p*1.93 - worldGrain*.72);
    mineral = mix(mineral, fleck, .29);
    vec2 vein = texture2D(uMineral, mat2(0.21, -0.16, 0.16, 0.21) * p + worldGrain*.064).rg;
    float grain = mineral.g - 0.5;
    float mottle = vein.x - 0.5;
    vec2 slope = mineral.ba - 0.5;
    vec3 flatN = cross(dFdx(vSWorld), dFdy(vSWorld));
    float flatness = smoothstep(0.75, 0.92, abs(flatN.y) / max(length(flatN), 1e-9));
    int mk = k;
`;

const WALL = /* glsl */`
    float veer = 0., rested = 0.;
    if (k == 1 || k == 13) {
      // Weathered clay loses the orange cast, with broad changes in firing
      // and exposure that survive the loss of individual courses.
      float age=texture2D(uMineral,worldGrain*.0073+vec2(.31,.79)).r;
      float grey=dot(c,vec3(.25,.65,.10));
      c=mix(c,vec3(grey),.22+age*.27)*mix(vec3(.73,.79,.87),vec3(1.17,1.23,1.31),age);
      // Fired clay, chipped edges, pale lime mortar with dark recessed beds.
      vec2 warp = 0.003 * (mineral.rg - 0.5) + 0.002 * (vein - 0.5);
      // texScale grows the whole brick pattern (units, joints, repair campaigns) about the origin.
      float grow = uTexScale * uBrickScale, aged = min(uBrickFar, 1.), lime = (.0095 + .0035 * (uBrickScale - 1.)) / uBrickScale;
      vec2 bp = p / grow, bfw = fw / grow;
      vec4 b = sBond(bp + warp / uBrickScale, bfw, vec2(0.2032, 0.0677), lime, 0.5, k == 13);
      float calm = smoothstep(.3, .9, max(bfw.x / .2032, bfw.y / .0677)), keen = 1. - .68 * aged * calm, tone = keen * (1. - .5 * clamp(uBrickScale - 1., 0., 1.) * (1. - smoothstep(4., 14., length(vViewPosition)))), burnt = step(.925, b.y), thin = bfw.y + .0015;
      float bed = clamp((.5 * (thin + lime) - .0677 * min(b.z, 1. - b.z)) / thin, 0., min(1., lime / thin));
      b.x = mix(bed + lime / .2032 * (1. - bed), b.x, keen);
      b.y = mix(.5, b.y, tone);
      vec3 clay = c * mix(vec3(0.64, 0.54, 0.55), vec3(1.27, 1.4, 1.53), b.y);
      clay *= 1.0 - 0.28 * mix(.075, burnt, tone);
      clay *= 0.92 + 0.16 * mineral.r + 0.42 * grain * tone;
      vec3 mortar = vec3(0.275, 0.232, 0.192) * (0.82 + 0.30 * vein.y);
      // Repairs stop on actual courses. Adjacent bricks share a campaign
      // of replacement but retain their own fired colour.
      float row=floor(bp.y/.0677);
      vec2 block=vec2(floor(bp.x/.2032+.5*mod(row,2.)),row);
      float repairZone=sHash(floor((block+vec2(1.,3.))/(vec2(5.,7.)/uBrickScale)));
      float repoint=mix(.13,smoothstep(.77,.97,repairZone+.1*(b.y-.5)),keen);
      clay*=mix(vec3(1.),vec3(1.17,1.33,1.28),repoint);
      mortar=mix(mortar,vec3(.39,.349,.302),repoint);
      vec3 units = mix(clay, mortar, b.x) * (1.0 - 0.16 * b.x);
      c = mix(mix(c*.96,vec3(.268,.25,.238),.17),units,b.w);
      veer = .176 * aged;
      rested = .6 * aged * calm;
      float swell = 0.;
      if (uBrickFar * calm > 0.) {
        float fired = texture2D(uMineral, p * vec2(.0144, .044) + vec2(.0048 * p.y, 0.) + vec2(.1, .16) * (age - .5) + vec2(.012, .024) * mottle).r;
        float kiln = smoothstep(.34, .66, fired) - .5;
        swell = uBrickFar * calm * (1. - smoothstep(.22, .5, min(fw.x, fw.y)));
        c *= max(vec3(.3), 1. + swell * .22 * kiln * vec3(.66, .89, .94));
        swell *= fired - .5;
      }
      sHeight = uTexScale * b.w * keen * (0.0009 * b.y - (0.0042-.0021*repoint)*b.x);
      sSlope = slope * .15;
      sRough = .74 + (.15*b.x + .12*(b.y-.5))*b.w + .2*grain + .15*swell;
      // Deeper relief also deepens the shadowed bed joints, in proportion.
      sRelief = uReliefBrick;
      sContact *= 1.-min(.6,.21*uReliefBrick)*b.x*b.w;
      #ifdef BOSTON_CREVICE
        vec2 pit = sCrevice(b.w, lime, .006 / uBrickScale, bfw, .035 / uBrickScale);
        c *= pit.y * (1. - pit.x * (.07 + .34 * smoothstep(.2 / uBrickScale, .0, b.z)));
        sContact *= 1. - .08 * pit.x;
      #endif
    }
    if (k == 24) {
      // Heat-welded 1.5 m rolls. Use building height to offset the seams,
      // and world space for pooled dirt that crosses them.
      vec2 sheet=p+vSWorld.y*vec2(1.41,.36);
      vec4 seam=sBond(sheet,fw,vec2(9.,1.5),.038,.5,false);
      float pool=texture2D(uMineral,p*.0093+vein*.018).r;
      c*=(.84+.24*pool+.23*mottle+.22*grain)*
         (1.+((seam.y-.5)*.115-.29*seam.x)*seam.w);
      sHeight=seam.x*seam.w*.003;
      sSlope=slope*.12;
      sRough=.8+.12*grain;
    }
    if (k == 2 || k == 3 || k == 15 || k == 16 || k == 31) {
      bool quarry = k == 15;
      bool concrete = k == 16;
      float even = k == 31 ? .26 : 1.;
      vec2 size = concrete ? vec2(2.44, 1.22) : k == 31 ? vec2(1.74, .74) : k == 3 ? vec2(1.05, 0.48) : vec2(.94, .38);
      vec2 sp = p / uTexScale, sfw = fw / uTexScale;
      vec4 b = sBond(sp, sfw, size, quarry ? 0.032 : 0.01, concrete ? 0.0 : 0.5, false);
      b.y = mix(.5, b.y, even);
      float layer = texture2D(uMineral, p * vec2(0.065, 1.1)).r - 0.5;
      float stone = (mineral.r + vein.y - 1.0) * (quarry ? 0.46 : 0.17);
      float strata=texture2D(uMineral,p*vec2(.15,2.4)+.018*mineral.r).r-.5;
      c *= (1.0 + stone + .38 * grain + (k == 2 ? 0.25 : 0.09) * layer + .17*strata);
      c *= mix(vec3(.9,.82,.78),vec3(1.1,1.18,1.19),b.y*b.w+.5*(1.-b.w));
      c *= 1.0 + ((b.y - 0.5) * 0.21 - (quarry ? 0.54 : 0.32) * b.x) * b.w;
      sHeight = uTexScale * b.w * ((quarry ? -0.009 : -0.004) * b.x + (quarry ? 0.004 : 0.002) * stone);
      sSlope = slope * (quarry ? 0.45 : 0.15);
      sRough = .74 + .21*grain + .14*(b.y-.5)*b.w;
      sRelief = uReliefStone;
      sContact *= 1.-min(.8,.32*uReliefStone)*b.x*b.w;
      #ifdef BOSTON_CREVICE
        vec2 pit = sCrevice(b.w, quarry ? .032 : .01, quarry ? .02 : .009, sfw, quarry ? .03 : .012);
        c *= pit.y * (1. - pit.x * (.1 + .14 * smoothstep(.12, .0, b.z)));
        sContact *= 1. - .22 * pit.x;
      #endif
      if (concrete && flatness < .5) {
        // Form ties and board grain on exposed cast surfaces.
        vec2 hole = mod(sp, vec2(1.22, 0.61)) - vec2(0.61, 0.305);
        float tie = (1.0 - smoothstep(0.012, 0.019 + footprint, length(hole))) * (1.0 - smoothstep(0.01, 0.055, footprint));
        c *= 1.0 - 0.58 * tie;
        sHeight -= 0.009 * tie;
      }
    }
    if (k == 4) {
      vec4 b = sBond(p, fw, vec2(0.30, 0.16), 0.012, 0.5, false);
      float edge = smoothstep(0.0, 0.25, b.z);
      c *= mix(0.87, (0.79 + 0.42 * b.y) * mix(0.53, 1.0, edge) * (1.0 - 0.63 * b.x), b.w);
      sRough = 0.54 + 0.19 * b.y;
      sHeight = (0.007 * (1.0 - b.z) - 0.003 * b.x) * b.w;
    }
    if (k == 18) {
      vec2 cell = p/vec2(2.49,3.72);
      vec2 d = abs(fract(cell)-.5);
      vec2 aa = max(fwidth(cell)*.55,vec2(.004));
      vec2 inside = 1.-smoothstep(vec2(.235,.301)-aa,vec2(.235,.301)+aa,d);
      float pane=inside.x*inside.y;
      c = mix(c*(.82+.27*mottle),vec3(.045,.062,.071)*(.7+sHash(floor(cell))*.64),pane);
      sRough=mix(.81,.28,pane);
      sHeight=-.12*pane;
    }
    if (k == 14 || k == 17) {
      float pitch = k == 14 ? 0.124 : 0.049;
      float course = (p.y - 0.15) / pitch;
      float vis = 1.0 - smoothstep(0.19, 0.92, fw.y / pitch);
      float lip = smoothstep(0.0, 0.24, fract(course));
      float wood = texture2D(uMineral, p * vec2(0.14, 2.45)).r - 0.5;
      c *= 0.90 + vis * (0.11 - (k == 14 ? 0.46 : 0.64) * (1.0 - lip)
        + 0.11 * (sHash(vec2(floor(course), 7.4)) - 0.5) + 0.13 * wood);
      sHeight = vis * (k == 14 ? 0.012 : 0.009) * (lip - fract(course));
      sRough = 0.56 + 0.16 * wood;
    }
    if(k==23){
      vec3 faceN = abs(flatN);
      vec2 q = (faceN.y > faceN.x && faceN.y > faceN.z ? vSWorld.xz : faceN.x > faceN.z ? vSWorld.zy : vSWorld.xy) * 23.0;
      float cover = 0.0, hue = 0.5;
      for (int i = 0; i < 3; i++) {
        vec2 cell = floor(q);
        float seed = sHash(cell + 3.1 * float(i)), turn = 6.2832 * sHash(cell + 17.3);
        vec2 p0 = fract(q) - 0.5 - 0.22 * (vec2(seed, fract(seed * 7.3)) - 0.5);
        p0 = vec2(cos(turn) * p0.x + sin(turn) * p0.y, cos(turn) * p0.y - sin(turn) * p0.x);
        float edge = length(p0 * vec2(1.9 + 1.2 * p0.y, 1.0)), leaf = (1.0 - smoothstep(0.30, 0.46, edge)) * (0.35 + 0.65 * seed);
        leaf *= 1.0 - 0.3 * (1.0 - smoothstep(0.0, 0.07, abs(p0.x)));
        if (leaf > cover) { cover = leaf; hue = fract(seed * 13.7); }
        q = mat2(0.72, -0.67, 0.67, 0.72) * q * 1.13 + 5.37;
      }
      float fade = 1.0 - smoothstep(0.008, 0.045, footprint);
      cover = mix(0.5, cover, fade); hue = mix(0.5, hue, fade);
      c *= (vec3(0.27, 0.36, 0.20) + vec3(1.12, 1.02, 0.66) * cover) * mix(vec3(0.84, 0.94, 0.92), vec3(1.16, 1.06, 0.98), hue);
      c *= 1.0 + 0.3 * mottle;
      sHeight = 0.006 * cover * fade;
      sRough = 0.60 + 0.18 * grain;
    }
    if(k==19){
      float grainLine=texture2D(uMineral,p*vec2(2.1,.065)+worldGrain*.019).r-.5;
      c *= 1.+.17*grainLine+.055*grain;
      sHeight=.00046*grainLine;
      sRough=.325+.11*grainLine+.064*grain;
    }
    if(k==28){
      float foot=1.-smoothstep(.04,.62,abs(p.y)-.16*mottle);
      float brush=texture2D(uMineral,p*vec2(3.3,.11)+worldGrain*.021).r-.5, run=texture2D(uMineral,p*vec2(.93,.045)+worldGrain*.013).g-.5;
      float sun=texture2D(uMineral,p*.19+worldGrain*.09).r-.5;
      float lum=dot(c,vec3(.3,.59,.11));
      float flake=fleck.r*.5+mineral.g*.3+vein.y*.2;
      float chip=smoothstep(.70,.73,flake+.19*foot*(.6+.8*vein.x)+.05*sun)*(1.-smoothstep(.012,.05,footprint)), lip=smoothstep(.672,.70,flake+.19*foot*(.6+.8*vein.x)+.05*sun)*(1.-chip)*(1.-smoothstep(.004,.02,footprint));
      c=mix(c,vec3(lum)*vec3(1.1,1.,.84),.14+.3*max(0.,sun))*vec3(1.02,.985,.92);
      c*=1.+.26*brush+.34*run+.4*sun+.07*grain;
      c+=vec3(.016,.0145,.012)*(1.+1.6*sun);
      c=mix(c,mix(vec3(.23,.19,.145),vec3(.085,.06,.042),smoothstep(-.1,.12,mottle)),chip*.62);
      c*=1.+.5*lip;
      c*=mix(vec3(1.),vec3(.52,.47,.41),foot*(.72+.5*mottle));
      sHeight=.0006*brush-.0016*chip+.0004*lip;
      sRough=.56+.2*brush+.16*chip+.14*foot;
    }
    if(k==29){
      float near=1.-smoothstep(.0012,.0052,footprint);
      vec2 th=p*1250.;
      float weave=sin(th.x)*sin(th.y)*near;
      float slub=texture2D(uMineral,p*vec2(3.7,.21)).g+texture2D(uMineral,p*vec2(.27,3.1)+.37).r-1.;
      float sun=texture2D(uMineral,p*.17+worldGrain*.07).r-.5, tide=texture2D(uMineral,p*vec2(.55,.16)+worldGrain*.05).g;
      float ring=smoothstep(.5,.56,tide)*(1.-smoothstep(.56,.68,tide));
      float lum=dot(c,vec3(.3,.59,.11));
      c=mix(c,vec3(lum)*vec3(1.05,1.,.9),.1+.34*max(0.,sun));
      c*=1.+.13*weave+.34*slub+.42*sun+.08*grain;
      c+=vec3(.012,.0105,.0085)*(1.+2.*sun);
      c*=mix(vec3(1.),vec3(.84,.77,.66),ring*.7);
      sHeight=.00035*weave+.0011*slub;
      sRough=.93;
    }
    #ifdef BOSTON_TRIM
      if(k==27){
        float ripple=texture2D(uMineral,p*vec2(1.7,.09)+worldGrain*.017).r-.5;
        float brush=texture2D(uMineral,p*vec2(8.3,.31)+worldGrain*.023).g-.5, cloud=vein.x-.5;c=c*(1.+.3*ripple+.24*brush+.06*grain+.22*cloud)+vec3(.0085,.0085,.0095)*(1.+2.*ripple+1.8*brush+cloud);
        sRough=.26+.17*ripple+.14*brush+.05*grain;
        sGloss=.24; sKeen=.3;
        sHeight=.00042*ripple+.00024*brush;
        #ifdef BOSTON_EDGE
          if(ridge<9.||fold<9.){
            float lip=(1.-smoothstep(.001,.008+footprint*1.4,ridge))*.008/(.008+.5*footprint);
            c=c*(1.+1.5*lip)+(c*.6+vec3(.022,.021,.019))*lip;
            c*=1.-.55*exp(-fold/.03)*(1.-smoothstep(.02,.09,footprint));
            sHeight+=1.6*sBevel(ridge,footprint);
          }
        #endif
      }
    #endif
    if(k>=20 && k<=22){
      sMetal=k==20?.93:k==22?.68:.59;
      sRough=(k==20?.208:k==22?.38:.433)+.12*grain+.15*mottle;
      sSlope=slope*.056;
      c*=.98+.11*mineral.r+.093*grain;
    }
    if (k != 11 && k != 12 && k<19) {
      // Runoff and uneven evaporation near the foundation.
      float runoff = texture2D(uMineral, p * vec2(0.46, 0.033) + vec2(0., veer * p.x)).r;
      float damp = 1.0 - smoothstep(0.07, 0.63 + runoff * 0.92, vSWorld.y - 0.15);
      float streaks = mix(smoothstep(0.55, 0.85, runoff + mottle * 0.3), .37, rested);
      #ifdef BOSTON_TRIM
        if(vWeather.w>.01&&vWeather.w<.8){
          float edge=vWeather.x*2., drop=vWeather.y*4., cornice=vWeather.z*4.;
          float flow=texture2D(uMineral,vec2(p.x*1.24+.045*mottle,p.y*.054)).r;
          float track=1.-smoothstep(.043,.25+fw.x,abs(edge-.063+.054*mottle));
          float rainline=track*smoothstep(.08,.22,drop)*(1.-smoothstep(.23,1.29+flow,drop));
          float soot=.3*exp(-drop*6.)+.28*exp(-cornice*2.7);
          float wash=.14*smoothstep(.47,.73,flow+.16*mottle)*(1.-track);
          float streak=rainline*(.19+.37*smoothstep(.32,.66,flow));
          float visible=1.-smoothstep(.035,.11,footprint);
          c*=1.+visible*(wash-streak-soot*(.72+.65*runoff));
          sRough+=visible*(.12*soot-.1*streak);
        }
      #endif
      #if defined(BOSTON_EDGE) && defined(BOSTON_TRIM)
        if (ridge < 9.0 || fold < 9.0) {
          c = sWear(c, ridge, fold, mineral, vein.x, footprint);
          sHeight += sBevel(ridge, footprint);
        }
      #endif
      #ifdef BOSTON_GRIME
        float ledge = 0.0;
        #ifdef BOSTON_TRIM
          if (vWeather.w > 0.01 && vWeather.w < 0.8) ledge = exp(-1.1 * vWeather.z * 4.0);
        #endif
        c = sGrime(c, p, vSWorld, footprint, ledge);
      #endif
      c *= (0.98 + 0.23 * mottle - 0.13 * streaks) * (1.0 - damp * (0.19 + 0.24 * uWetness));
      sContact *= 0.98 - 0.27 * damp;
      sRough -= 0.22 * uWetness * damp;
      sEmit += c * vec3(1.0, 0.67, 0.32) * lamp * lamp * (0.05 + 0.1 * uLampGain) * (1.0 - smoothstep(0.0, 5.0, vSWorld.y));
    }
`;

const MICRO = (when, dry) => /* glsl */`
    #ifdef BOSTON_MICRO
    if (footprint < 0.06 && (${when})) {
      vec4 row = uMicroRow[mk * 2], more = uMicroRow[mk * 2 + 1];
      float shown = uFine * (1.0 - smoothstep(0.015, 0.058, footprint)) * ${dry};
      vec2 at = p * row.xy + vec2(0.37, 0.61) * float(mk);
      if (mk == 0) {
        float top = max(c.r, max(c.g, c.b)), sat = (top - min(c.r, min(c.g, c.b))) / max(top, 0.001);
        float stoneLike = smoothstep(0.62, 0.34, sat) * smoothstep(0.07, 0.2, top);
        row.zw *= 0.45 + 0.9 * stoneLike + 1.3 * flatness * stoneLike; more.x *= stoneLike * (1.0 + 1.5 * flatness);
      }
      vec4 m = texture2D(uMicro, at);
      vec2 tilt = 2.0 * m.rg - 1.0;
      #if BOSTON_MICRO > 1
        vec4 m2 = texture2D(uMicro, vec2(at.y, -at.x) * 0.37 + 0.21);
        tilt = 0.85 * tilt + 0.6 * vec2(1.0 - 2.0 * m2.g, 2.0 * m2.r - 1.0);
        m.b = mix(m.b, m2.b, 0.4);
      #endif
      float swell = 2.0 * m.b - 1.0;
      if (mk == 16) {
        vec4 drawn = texture2D(uMicro, mix(p * vec2(0.17, 2.7), p.yx * vec2(0.06, 4.3), flatness) + 0.43);
        float lines = 2.0 * drawn.b - 1.0;
        tilt = mix(tilt + vec2(0.0, 0.5 * (2.0 * drawn.g - 1.0)), 1.1 * tilt + vec2(2.4 * (2.0 * drawn.g - 1.0), 0.0), flatness);
        c *= 1.0 + shown * (0.05 + 0.05 * flatness) * lines;
        more.x *= 1.0 - 0.72 * flatness;
        float spots = texture2D(uMicro, p * 0.115 + 0.19).a;
        c *= 1.0 - 0.3 * uFine * flatness * spots * (1.0 - smoothstep(0.02, 0.058, footprint));
      }
      if (mk >= 20 && mk <= 22 || mk == 0) {
        vec4 wave = texture2D(uMicro, p * 0.19 + 0.77);
        sSlope += shown * (mk == 0 ? 0.02 : 0.032) * (2.0 * wave.rg - 1.0);
      }
      sSlope += row.z * shown * tilt / max(sRelief, 1.0);
      c *= max(0.4, 1.0 + shown * (row.w * swell + row.z * 0.55 * dot(tilt, mix(vec2(0.25, -0.9), vec2(0.5, 0.5), flatness)) - more.x * (m.a - uPore)));
      sRough += shown * (more.y * swell + 0.25 * more.x * (m.a - uPore));
    }
    #endif
`;

const GROUND = /* glsl */`
    float crevice = 1.0;
    vec2 q = k == 5 ? sCity : p, roadX = dFdx(p), roadY = dFdy(p);
    vec2 drift=texture2D(uMineral,mat2(.0043,.0031,-.0031,.0043)*q).rg-.5;
    vec2 wide = texture2D(uMineral, q*.036+.34+(k == 6 ? drift.xx * vec2(1.0, 0.6) : drift)*.15).rg;
    // ROOT CAUSE of the grainy white glare on wet roads: drift is built from the mineral texture's R and G channels, and
    // G is white noise. Warping the wetness lookup by drift.g threw it by up to 2 m between neighbouring texels, so the
    // wet/dry mask (and with it roughness) flipped texel to texel and the sun lit the glossy texels as salt-and-pepper.
    // Asphalt warps by the smooth R channel only, and leaves the grain term out of the mask.
    float rain = smoothstep(0.52, 0.75, wide.r + mottle * 0.45 + (k == 6 ? 0.0 : grain * 0.05));
    float paved = 1.0;
    #ifndef BOSTON_KERB
      if (k == 7) paved = mix(1.0, flatness, uNight);
    #endif
    float wet = clamp(uWetness * (0.23 + 1.61 * rain), 0.0, 1.0) * paved;
    if (k == 5) {
      // Irregular paver lips and recessed joints with moss in darker crevices.
      vec4 b = sBond(p.yx + 0.002 * (mineral.rg - 0.5), fw.yx, vec2(0.2, 0.1), 0.007, 0.5, false);
      float grime = smoothstep(0.48, 0.76, wide.g + mottle * 0.8);
      vec3 unit = c * mix(vec3(0.72, 0.63, 0.6), vec3(1.29, 1.38, 1.4), b.y);
      vec3 joint = mix(vec3(0.155, 0.129, 0.103), vec3(0.032, 0.043, 0.019), grime);
      c = mix(c, mix(unit, joint * 0.83, b.x), b.w) * (1.0 + 0.42 * grain + 0.35 * mottle);
      float verge=(1.-smoothstep(.35,.96,occlusion.r))*smoothstep(.18,.73,wide.r+mottle);
      c*=mix(vec3(1.),vec3(.55,.60,.51),verge);
      wet=min(1.,wet+.18*verge);
      wet *= 0.73 - 0.35 * b.x * b.w;
      sRough = .75 + .23*grain + .13*(b.y-.5);
      sHeight = (0.003 * b.y - 0.007 * b.x) * b.w;
      sSlope = 0.26 * slope;
      #ifdef BOSTON_POM
        sHeight *= 1. - .4 * sSunk;
        c *= 1. + sSunk * b.w * (.045 - .3 * b.x);
        sRough += .2 * sSunk * b.x * b.w;
        crevice = 1. - .2 * sSunk * b.x * b.w;
      #endif
      #ifdef BOSTON_CREVICE
        vec2 pit = sCrevice(b.w, .007, .0055, fw, .08);
        c *= pit.y * (1. - .24 * pit.x);
        crevice *= 1. - .3 * pit.x;
      #endif
    }
    if (k == 6) {
      // Use continuous world coordinates on ribbons and intersection fans.
      float repair = smoothstep(0.56, 0.60, wide.r + 0.09 * mottle);
      float chip = smoothstep(0.15, 0.37, grain);
      // Wet patches read as smooth glossy puddles with soft edges: the per-texel aggregate (grain, chips, slopes) only
      // shows where the road is dry. Roughness carries smooth terms only (0.84 +- 0.12 of texel grain changed the GGX
      // peak about 3x from texel to texel in a glare).
      float puddle = smoothstep(0.10, 0.58, wet);
      wet = puddle * 0.92;
      chip *= 1.0 - puddle;
      c *= vec3(.91,.99,1.08)*(1.+.46*drift.x)*(0.97 + 0.62 * grain * (1.0 - 0.8 * puddle) + 0.76 * chip + 0.23 * mottle) * (1.0 - 0.24 * repair);
      sRough = 0.84 + 0.16 * mottle - 0.11 * repair;
      sHeight = 0.0014 * mottle;
      sSlope = slope * 0.28 * (1.0 - smoothstep(0.0, 0.5, puddle));
      #ifdef BOSTON_ROAD
${road(PHONE)}      #endif
    }
    #if defined(BOSTON_KERB) && defined(USE_COLOR)
    if (k == 7) {
      if (p.y < 0.9) {
        vec4 b = sBond(p + vec2(0.0, 1.0), fw, vec2(1.95, 10.0), 0.011, 0.0, false);
        float speck = 1.0 - smoothstep(0.004, 0.02, footprint), face = 1.0 - smoothstep(0.13, 0.155, p.y);
        vec2 blot = texture2D(uMineral, p * 0.37 + b.y * 0.7).gr - 0.5;
        c *= (0.84 + 0.24 * b.y) * (1.0 + 1.5 * grain + 0.9 * blot.x + 0.3 * mottle + speck * (0.5 * smoothstep(0.16, 0.32, grain) - 0.5 * smoothstep(0.13, 0.22, -grain - 0.4 * blot.x)));
        c *= mix(vec3(1.0), vec3(1.1, 1.0, 0.78), 0.75 * smoothstep(-0.02, 0.2, blot.y + 0.6 * mottle));
        c *= (1.0 - 0.62 * b.x * b.w) * mix(1.0, mix(0.5, 0.9, smoothstep(0.0, 0.085, p.y + 0.03 * mottle)), face);
        sHeight = -0.007 * b.x * b.w;
        sSlope = 0.42 * slope;
      } else if (p.y < 10.0) {
        c *= 0.98 + 0.4 * grain + 0.24 * mottle;
        sSlope = 0.3 * slope;
      } else {
        vec2 cell = abs(fract(p / 0.0605) - 0.5) * 0.0605;
        float d = length(cell), shown = 1.0 - smoothstep(0.012, 0.03, footprint), dome = (1.0 - smoothstep(0.009, 0.016 + footprint, d)) * shown;
        c *= (0.9 + 0.3 * mottle + 0.25 * grain) * (1.0 + 0.2 * dome - 0.24 * shown * smoothstep(0.014, 0.018, d) * (1.0 - smoothstep(0.019, 0.024, d)));
        sHeight = 0.004 * dome;
        sSlope = 0.16 * slope;
      }
    }
    #else
    if (k == 7) {
      vec4 b = sBond(p + vec2(0.0, 1.0), fw, vec2(1.8, 10.0), 0.008, 0.0, false);
      c *= (0.94 + 0.73 * grain + 0.18 * mottle + 0.55 * smoothstep(0.23, 0.4, grain))
        * (1.0 - 0.51 * b.x * b.w) * smoothstep(-0.13, 0.11, vSWorld.y);
      sHeight = -0.006 * b.x * b.w;
      #ifdef BOSTON_CREVICE
        vec2 pit = sCrevice(b.w, .008, .014, fw, .01);
        c *= pit.y * (1. - .26 * pit.x);
        crevice = 1. - .3 * pit.x;
      #endif
      sSlope = 0.36 * slope;
      #ifdef BOSTON_TRIM
        if(vWeather.w>.95){
          float path=1.-smoothstep(.08,.45,abs(vWeather.x-.5+.085*mottle));
          float polish=path*smoothstep(.05,.73,vWeather.y+.18*grain);
          c*=.80+.37*polish+.19*mineral.r-.18*(1.-smoothstep(.0,.28,vWeather.y));
          sRough=mix(sRough,.32+.1*grain,polish);
          sSlope*=1.-polish*.65;
          sHeight-=.0038*polish;
        }
      #endif
    }
    #endif
    #ifdef BOSTON_PATH
    vec2 pathX = dFdx(p), pathY = dFdy(p);
    if (k == 10) {${path(PHONE)}      wet *= 0.20;
    }
    if (k == 9) {
    #else
    if (k == 9 || k == 10) {
    #endif
      if (k == 9) {
        float dry = smoothstep(0.56, 0.81, wide.r + 0.21 * mottle);
        c = mix(c, c * vec3(1.68, 1.2, 0.76), dry) * (1.0 + 0.82 * mottle + 0.61 * grain);
      } else {
        c *= (0.98 + 0.68 * grain + 0.34 * mottle) * (0.83 + 0.31 * wide.r);
      }
      sHeight = 0.004 * (vein.y - 0.5);
      sSlope = 0.54 * slope;
      wet *= 0.20;
    }
    #if defined(BOSTON_EDGE) && defined(BOSTON_KERB)
      if (k == 7 && vMUv.y < 0.9) {
        c = sWear(c, max(0.0, abs(vMUv.y - 0.155) - 0.008), max(0.0, vMUv.y), mineral, vein.x, footprint);
      }
    #endif
    #ifdef BOSTON_GRIME
      if (k == 5 || k == 7) {
        vec2 s = sStain(vSWorld.xz + 31.0) * uCarve[3];
        c *= vec3(1.0) + vec3(0.065, 0.0, -0.06) * s.y + (k == 5 ? 0.13 : 0.1) * s.x;
      }
    #endif
${PHONE ? '' : '    if (k == 5 || k == 6 || k == 7) sSheen = clamp(0.7 * uWetness + 0.62 * wet, 0.0, 1.0);\n'}    c *= 1.0 - 0.36 * wet;
    sRough = mix(sRough, k==7?.17:.225, wet);
    sSlope *= 1.0 - 0.89 * wet;
    sContact = mix(0.36, 1.0, occlusion.r) * crevice;
    sEmit += c * vec3(1.0, 0.68, 0.34) * lamp * 1.55 * uLampGain + vec3(1.0, 0.66, 0.32) * lamp * uLampFlat
      + c * vec3(0.55, 0.62, 0.9) * uSkyGlow * (0.25 + 0.75 * paved);   // night: the glow of the city sky keeps streets and lawns readable
`;

const BARK = /* glsl */`
    float warp = texture2D(uMineral, p * vec2(1.9, 0.57)).r;
    float rind = texture2D(uMineral, vec2(p.x * 3.0 + 0.38 * warp, p.y * 0.58)).r;
    float barkGrain=texture2D(uMineral,p*vec2(7.5,1.1)+.25*warp).g;
    float fissure = 1.0 - smoothstep(0.22, 0.46, rind);
    c *= (0.84 + 0.42 * mottle + 0.34 * grain + .52*barkGrain) * (1.0 - 0.43 * fissure);
    c = mix(c,c*vec3(.94,1.31,.91),smoothstep(.64,.87,barkGrain+.22*warp)*.63);
    sHeight = 0.008 * (rind - fissure);
    sSlope = slope * 0.30;
    sContact = 0.70 + 0.30 * smoothstep(0.15, 0.72, vSWorld.y);
`;

const GLASS = /* glsl */`
    if (k == 11 || k == 12) {
      // A constant per-opening colour seed avoids flicker as the camera moves.
      float id = sHash(floor(c.rg * 128.0 + 0.5) + 0.33);
      float id2 = fract(id * 91.7 + 0.13);
      // js/buildings.js winCol puts a per-building number in blue: it picks how many windows are lit,
      // their colour, and a lean per floor. Nothing here shows by day (every use is times uNight).
      float bld = clamp((c.b - 0.2) / 0.3, 0.0, 1.0);
      float floorN = floor(vSWorld.y / 3.2);
      float occ = mix(0.30, 0.66, bld) + 0.18 * (sHash(vec2(floorN, bld * 91.0 + 2.3)) - 0.5);
      float warmth = sHash(vec2(bld * 53.1, 7.7));
      float tall = smoothstep(18.0, 46.0, vSWorld.y) * step(0.45, warmth);
      vec3 lampCol = mix(mix(vec3(1.0, 0.58, 0.26), vec3(1.0, 0.76, 0.48), warmth), vec3(0.88, 0.95, 1.0), tall);
      lampCol = mix(lampCol, vec3(0.5, 0.68, 1.0), step(0.955, sHash(vec2(id * 37.0, bld))));   // a television
      // Sample behind the pane along the viewing ray. Shift the recessed
      // blinds more than the sheer curtains, keeping the glass fixed.
      vec3 eyeRay = normalize(vSWorld-cameraPosition);
      vec3 planeN = normalize(cross(dFdx(vSWorld),dFdy(vSWorld))+vec3(1e-7));
      vec3 offset = eyeRay*(id<.26?.145:.31)/max(.24,abs(dot(eyeRay,planeN)));
      p += vec2(dot(offset.xz,vec2(planeN.z,-planeN.x)), offset.y);
      float slat = mix(0.51, smoothstep(0.23, 0.49, abs(fract(p.y * 16.0 + id) - 0.5)),
        1.0 - smoothstep(0.012, 0.05, fw.y));
      float drape = mix(0.5, 0.5 + 0.5 * sin(p.x * 38.0 + 1.9 * vein.r),
        1.0 - smoothstep(0.024, 0.094, fw.x));
      vec3 lit = lampCol * (0.54 + 0.46 * vein.r);
      if (k == 12) {
        vec3 interior = mix(vec3(0.22, 0.16, 0.09), vec3(0.09, 0.12, 0.16), id);
        c = interior * (0.52 + 0.75 * vein.r) * (0.81 + 0.34 * mineral.r);
        float shut = 0.15 + 0.95 * fract(id * 53.7 + 0.41);
        sEmit = (c * (0.46 + 0.7 * uNight)
          + uNight * uShopGain * vec3(1.0, 0.66, 0.34) * (0.17 + 0.13 * vein.r) * step(0.16, id2)) * (1.0 - 0.86 * smoothstep(shut, shut + 0.04, uLate));
      } else {
        if (id < 0.26) {
          c = vec3(0.23, 0.201, 0.171) * (0.54 + 0.46 * slat);
          lit *= 0.42 + 0.32 * slat;
        } else if (id < 0.62) {
          vec3 cloth = id < 0.33 ? vec3(0.23, 0.13, 0.073) : vec3(0.25, 0.24, 0.216);
          c = cloth * (0.43 + 0.57 * drape);
          lit *= c * 2.5;
        } else {
          float recess = smoothstep(.0,.18,abs(fract(p.x*.41+id)-.5));
          c = mix(vec3(.042,.030,.021),vec3(.009,.015,.023),recess)*(.57+.94*vein.r);
        }
        sEmit = lit * uNight * 0.62 * step(1.0 - occ, id2);
      }
      sMetal = 0.08;
      sRough = 0.075 + 0.048 * id + 0.059 * mottle;
      sHeight = 0.00085 * mottle;
      #ifdef BOSTON_GLEAM
        // Old sash glass is wavy and half hidden behind curtains: about half a plate-glass shopfront.
        sGleam = k == 12 ? 0.9 : 0.5 * (0.6 + 0.8 * vein.x);
      #endif
    }
    if (k == 25 || (k >= 27 && k <= 30)) {
      // Shop window (Newbury Street): a boutique behind the pane. Vertex uv is the metres from the lower-left of the
      // glazed run, colour is [theme, width / 16, height / 8]. The eye ray is traced into a box of that width and height.
      float theme = c.r, runW = max(c.g * 16.0, 0.3), runH = max(c.b * 8.0, 0.3);
      vec3 eye = normalize(vSWorld - cameraPosition);
      vec3 nW = normalize(cross(dFdx(vSWorld), dFdy(vSWorld)) + vec3(1e-7));
      if (dot(nW, eye) > 0.0) nW = -nW;
      vec3 tW = normalize(vec3(-nW.z, 0.0, nW.x));
      vec3 dir = vec3(dot(eye, tW), eye.y, max(-dot(eye, nW), 0.02));
      float depth = 3.4 + 2.6 * fract(theme * 13.7);
      float type = k == 25 ? floor(fract(theme * 7.3) * 4.0) : float(k - 27);
      vec3 org = vec3(p.x, p.y, 0.0);
      float tx = dir.x > 1e-4 ? (runW - org.x) / dir.x : dir.x < -1e-4 ? -org.x / dir.x : 1e9;
      float ty = dir.y > 1e-4 ? (runH - org.y) / dir.y : dir.y < -1e-4 ? -org.y / dir.y : 1e9;
      float tz = depth / dir.z;
      float tHit = min(tz, min(tx, ty));
      vec3 hit = org + dir * tHit;
      vec3 accent = mix(vec3(0.5), 0.5 + 0.5 * cos(6.2831 * (theme * 3.7 + vec3(0.0, 0.33, 0.67))), 0.6) * vec3(0.8, 0.72, 0.66);
      vec3 wallTone = mix(vec3(0.62, 0.5, 0.38), vec3(0.5, 0.5, 0.52), step(0.7, fract(theme * 5.1))) * mix(vec3(1.0), accent * 1.6, 0.25);
      vec3 room = vec3(0.0);
      bool done = false;
      for (int pl = 0; pl < 2; pl++) {
        float zf = depth * (pl == 0 ? 0.22 + 0.1 * fract(theme * 3.3) : 0.5 + 0.08 * fract(theme * 5.9));
        float tf = zf / dir.z;
        if (!done && tf < tHit && (pl == 0 || type != 3.0 || fract(theme * 11.0) > 0.4)) {
          vec3 hf = org + dir * tf;
          if (hf.x > 0.0 && hf.x < runW && hf.y > 0.0 && hf.y < runH) {
            vec4 fxv = shopFix(type, hf, theme, accent, runH, float(pl));
            if (fxv.a > 0.5) { room = fxv.rgb * (pl == 0 ? 0.85 : 0.55); done = true; }
          }
        }
      }
      if (!done && (type == 2.0 || fract(theme * 17.0) > 0.6)) {
        float zl = depth * 0.38, tl = zl / dir.z;
        if (tl < tHit) {
          vec3 hl = org + dir * tl;
          float slot = floor(hl.x / 1.4);
          float lx = hl.x - (slot + 0.5) * 1.4, ly = hl.y - (runH - 0.75);
          float bulb = step(length(vec2(lx, ly)), 0.1);
          float cord = step(abs(lx), 0.008) * step(0.0, ly) * step(ly, 0.75);
          if (bulb > 0.5) { room = vec3(2.6, 2.1, 1.4); done = true; }
          else if (cord > 0.5) { room = vec3(0.05); done = true; }
        }
      }
      if (!done) {
        if (tHit == tz) {
          room = shopWall(type, hit.x, hit.y, theme, accent, wallTone, runH) * 1.7;
          room *= 0.7 + 0.5 * smoothstep(runH, 0.3, hit.y);
        } else if (tHit == tx) {
          room = shopWall(type, hit.z, hit.y, theme + 0.37, accent, wallTone, runH) * 0.55;
          room *= mix(1.0, 0.35, smoothstep(0.0, depth, hit.z));
        } else if (tHit == ty && dir.y > 0.0) {
          room = vec3(0.1, 0.085, 0.07);
          vec2 sp = vec2(fract(hit.x / 1.3 + theme) - 0.5, fract(hit.z / 1.5) - 0.5);
          room = mix(room, vec3(3.0, 2.4, 1.6), step(length(sp * vec2(1.3, 1.5)), 0.09));
          room *= mix(1.0, 0.5, smoothstep(0.0, depth, hit.z));
        } else {
          float board = 0.85 + 0.15 * step(0.5, fract(hit.x * 5.0 + floor(hit.z * 2.0) * 0.37));
          room = vec3(0.16, 0.1, 0.06) * board;
          room += vec3(0.5, 0.38, 0.24) * 0.35 * smoothstep(0.9, 0.0, abs(fract(hit.z / 1.5) - 0.5) * 1.5) * smoothstep(depth, 0.5, hit.z);
        }
      }
      // Ordinary bookshops only: subdued cloth bindings, leaving Newbury (25) alone.
      if (k == 28) room = mix(room, vec3(dot(room, vec3(.3, .59, .11))) * vec3(1.04, .92, .8), .64);
      #ifdef BOSTON_HOURS
        room *= 1.0 - 0.9 * smoothstep(0.0, 0.04, uLate - vShut / 15.0);
      #endif
      // sky and the buildings opposite, reflected in the glass over the room
      vec3 R = reflect(eye, nW);
      float az = atan(R.x, R.z);
      vec3 skyc = mix(vec3(0.78, 0.82, 0.86), vec3(0.3, 0.5, 0.95), clamp(R.y * 1.6, 0.0, 1.0));
      float bld = smoothstep(0.0, 0.05, R.y + 0.03) * (1.0 - smoothstep(0.35, 0.55, R.y));
      float win = step(0.45, sHash(floor(vec2(az * 9.0, R.y * 11.0)))) * step(0.3, fract(R.y * 11.0)) * step(0.25, fract(az * 9.0));
      vec3 brick = mix(vec3(0.34, 0.2, 0.15), vec3(0.08, 0.1, 0.14), win);
      vec3 refl = R.y < -0.03 ? vec3(0.22, 0.2, 0.19) : mix(skyc, brick, bld);
      float fres = 0.18 + 0.6 * pow(1.0 - clamp(-dot(eye, nW), 0.0, 1.0), 3.0);
      float streak = 0.82 + 0.18 * smoothstep(0.0, 0.25, abs(fract((p.x + p.y * 0.7) * 0.37) - 0.5));
      float dayK = 0.95 - 0.8 * uNight;
      c = vec3(0.02);
      sEmit = room * (0.38 + 2.2 * uNight) * (1.0 - fres) + refl * fres * streak * dayK;
      sMetal = 0.02;
      sRough = 0.05 + 0.05 * mottle;
      sHeight = 0.0006 * mottle;
    }
    if (k == 26) {
      // Areaway (Newbury Street): a stone well below the pavement with steps down to a garden-level door and window.
      // The quad lies at pavement level; uv is [metres along the facade from the lower end, metres out from the wall],
      // colour is [facade normal angle, width / 8, theme]. The eye ray is marched through the well.
      float ang = c.r * 6.2831853 - 3.1415927;
      vec3 nF = vec3(cos(ang), 0.0, sin(ang));
      vec3 tF = vec3(-nF.z, 0.0, nF.x);
      float wellW = max(c.g * 8.0, 1.0), theme = c.b;
      const float wellD = 1.5, wellH = 1.35;
      vec3 eye = normalize(vSWorld - cameraPosition);
      vec3 dir = vec3(dot(eye, tF), eye.y, dot(eye, nF));
      vec3 org = vec3(p.x, 0.0, p.y);
      bool flipSteps = fract(theme * 3.1) > 0.5;
      float t0 = 0.0, t1 = 0.0;
      int what = 0;
      for (int i = 0; i < 64; i++) {
        t1 = t0 + 0.05;
        vec3 q = org + dir * t1;
        float xs = flipSteps ? wellW - q.x : q.x;
        float fy = -min(wellH, 0.225 * (floor(max(xs, 0.0) / 0.21) + 1.0));
        if (q.z < 0.0) { what = 1; break; }
        if (q.x < 0.0 || q.x > wellW || q.z > wellD) { what = 2; break; }
        if (q.y < fy) { what = 3; break; }
        t0 = t1;
      }
      for (int j = 0; j < 4; j++) {
        float tm = 0.5 * (t0 + t1);
        vec3 q = org + dir * tm;
        float xs = flipSteps ? wellW - q.x : q.x;
        float fy = -min(wellH, 0.225 * (floor(max(xs, 0.0) / 0.21) + 1.0));
        if (q.z < 0.0 || q.x < 0.0 || q.x > wellW || q.z > wellD || q.y < fy) t1 = tm; else t0 = tm;
      }
      vec3 hp = org + dir * t1;
      float depthShade = mix(1.0, 0.3, clamp(-hp.y / wellH, 0.0, 1.0));
      vec3 stone = mix(vec3(0.34, 0.28, 0.23), vec3(0.3, 0.3, 0.3), step(0.5, fract(theme * 7.7)));
      vec3 col = stone;
      vec3 glow = vec3(0.0);
      if (what == 1) {
        // facade below grade: one window per 2.2 m of well, and a door at the foot of the steps
        float n = max(1.0, floor(wellW / 2.2 + 0.5)), cw = wellW / n;
        float cx = mod(hp.x, cw) - cw * 0.5;
        float win = step(abs(cx), 0.42) * step(-wellH + 0.34, hp.y) * step(hp.y, 0.02);
        float xs = flipSteps ? wellW - hp.x : hp.x;
        float door = step(1.5, xs) * step(xs, 2.55) * step(-wellH, hp.y) * step(hp.y, 0.05);
        if (n * cw > 3.2 && xs < 2.7) win = 0.0;
        vec2 mc = vec2(floor(hp.x / 0.7), floor(hp.y / 0.22));
        col = stone * (0.82 + 0.3 * sHash(mc + 4.0)) * mix(0.7, 1.0, step(0.04, fract(hp.y / 0.22)) * step(0.04, fract(hp.x / 0.7 + 0.5 * mod(mc.y, 2.0))));
        col = mix(col, vec3(0.03, 0.035, 0.04), win * 0.9);
        glow = vec3(1.0, 0.72, 0.4) * (0.42 + 0.3 * sHash(mc * 0.37 + theme)) * win;
        col = mix(col, mix(vec3(0.05, 0.09, 0.07), vec3(0.05), step(0.5, fract(theme * 5.3))), door);
        glow += vec3(0.75, 0.55, 0.32) * 0.18 * door * step(0.35, fract(hp.y * 2.3 + 0.3));
      } else if (what == 2) {
        vec2 mc = vec2(floor((hp.x + hp.z) / 0.7), floor(hp.y / 0.22));
        col = stone * (0.82 + 0.3 * sHash(mc)) * 0.9;
      } else {
        vec2 sc = floor(vec2(hp.x, hp.z) / 0.35);
        col = vec3(0.3, 0.29, 0.28) * (0.85 + 0.25 * sHash(sc));
        depthShade *= 0.8;
      }
      float shade = depthShade * (0.55 - 0.35 * uNight);
      c = col * shade;
      sEmit = glow * depthShade * (0.45 + 1.8 * uNight);
      sMetal = 0.0;
      sRough = 0.85;
      sHeight = 0.0;
    }
`;

// Curtain-wall glass (no wall finish on the vertex): modern, already tinted and metallic, so a lighter top-up.
const GLASS_WALL = /* glsl */`
    #ifdef BOSTON_GLEAM
      if (k != 11 && k != 12) sGleam = 0.7;
    #endif
    if (k != 11 && k != 12 && uNight > 0.0 && c.g > 0.15) {
      // Office floors at night: whole floors lit or dark, most bays of a lit floor on, cool white with an odd warm lamp.
      vec3 pn = normalize(cross(dFdx(vSWorld), dFdy(vSWorld)) + vec3(1e-7));
      float along = dot(vSWorld.xz, vec2(pn.z, -pn.x));
      float tower = sHash(vec2(floor(c.r * 4096.0), 3.1));
      float fl = floor(vSWorld.y / 3.9);
      float floorOn = step(1.0 - mix(0.4, 0.78, tower), sHash(vec2(fl, tower * 77.0)));
      float bayOn = step(0.2, sHash(vec2(floor(along / 1.5), fl + tower * 13.0)));
      vec3 cool = mix(vec3(0.84, 0.93, 1.0), vec3(1.0, 0.86, 0.62), step(0.8, sHash(vec2(fl * 3.0, floor(along / 6.0)))));
      float vis = 1.0 - smoothstep(0.4, 1.5, max(fw.x, fw.y));   // far away the pattern would shimmer: show its average
      sEmit = cool * uNight * 0.3 * mix(mix(0.4, 0.78, tower) * 0.8, floorOn * bayOn, vis);
    }
`;

// Approximate the skyline occluding the sky probe. Sample the real footprint
// heights at two points along the reflected ray, with a soft rooftop horizon.
const PANE = /* glsl */`
    if (vPane.z > 0.0) {
      vec2 q = vPane.xy * 16.0 - 1.0, size = vPane.zw * 16.0, aa = max(fwidth(q), vec2(0.0005));
      float code = floor(vEdge.a * 255.0 + 0.5), sash = floor(code / 32.0), deep = (code - sash * 32.0) / 40.0;
      bool band = q.y < 0.0 || q.y > size.y, beside = q.x < 0.0 || q.x > size.x;
      if (beside && !band && vFlank.a < 0.75) discard;
      if (band && (q.x < -0.121 || q.x > size.x + 0.121)) discard;
      if (band) {
        c = vEdge.rgb * (q.y < 0.0 ? 1.0 : 0.94) * (0.94 + 0.12 * mineral.r);
        sEmit = vec3(0.0); sMetal = 0.0; sRough = 0.85;
      } else if (beside) {
        float slat = mix(0.78, 0.6 + 0.4 * step(0.35, fract(q.y * 14.0)), 1.0 - smoothstep(0.02, 0.06, aa.y));
        c = vec3(0.018, 0.024, 0.023) * slat; sEmit = vec3(0.0); sMetal = 0.0; sRough = 0.6;
      } else {
        vec3 away = normalize(vSWorld - cameraPosition), face = normalize(cross(dFdx(vSWorld), dFdy(vSWorld)) + vec3(1e-7));
        vec3 along = normalize(vec3(-face.z, 0.0, face.x) + vec3(1e-7));
        along *= sign(dot(dFdx(vSWorld), along) * dFdx(q.x) + dot(dFdy(vSWorld), along) * dFdy(q.x) + 1e-9);
        vec2 hit = q + vec2(dot(away, along), away.y) * deep / max(abs(dot(away, face)), 0.12);
        vec2 past = max(-hit, hit - size);
        float reveal = clamp(0.5 + max(past.x / aa.x, past.y / aa.y), 0.0, 1.0), bars = 0.0;
        if (vFlank.a > 0.25) {
          vec2 half2 = vec2(0.021, 0.035), mid = abs(hit - size * vec2(0.5, 0.52));
          vec2 cross2 = clamp((half2 + 0.5 * aa - mid) / aa, vec2(0.0), min(vec2(1.0), 2.0 * half2 / aa));
          vec2 rim = clamp((vec2(0.057, 0.065) + 0.5 * aa - min(hit, size - hit)) / aa, vec2(0.0), min(vec2(1.0), vec2(0.057, 0.065) / aa));
          bars = max(max(cross2.x, cross2.y), max(rim.x, rim.y));
        }
        vec3 paint = sash < 1.5 ? vec3(0.82, 0.80, 0.75) : sash < 2.5 ? vec3(0.06) : sash < 3.5 ? vec3(0.10, 0.15, 0.11) : vec3(0.30, 0.20, 0.12);
        float shade = mix(0.42, 1.0, smoothstep(0.0, 2.2 * deep + 0.02, size.y - hit.y)) * mix(0.72, 1.0, smoothstep(0.0, deep + 0.01, min(hit.x, size.x - hit.x)));
        c = mix(c, paint, bars) * shade;
        c = mix(c, vFlank.rgb * (past.y > past.x ? (hit.y > size.y ? 0.34 : 0.95) : 0.6), reveal);
        float solid = max(bars, reveal);
        sEmit *= 1.0 - solid; sMetal *= 1.0 - solid; sRough = mix(sRough, 0.82, solid);
      }
    }
`;

const QUARRY = /* glsl */`
    if (k == 30 || k == 32) {
      float even = k == 32 ? 1.0 : 0.0;
      vec2 q = p + (0.03 * (vein - 0.5) + 0.018 * (mineral.rg - 0.5)) * (1.0 - 0.75 * even);
      float y = q.y / 0.54, j = floor(y), e0 = mix(sJog(j, 3.7), j, 0.7 * even), e1 = mix(sJog(j + 1.0, 3.7), j + 1.0, 0.7 * even);
      if (y < e0) { j -= 1.0; e1 = e0; e0 = mix(sJog(j, 3.7), j, 0.7 * even); } else if (y >= e1) { j += 1.0; e0 = e1; e1 = mix(sJog(j + 1.0, 3.7), j + 1.0, 0.7 * even); }
      float wide = 0.72 + 0.62 * sHash(vec2(j * 1.7, 2.3)) + 0.4 * even, slide = 17.0 * sHash(vec2(j, 9.1));
      float x = q.x / wide + slide, i = floor(x), row = j * 3.1 + 11.7, f0 = sJog(i, row), f1 = sJog(i + 1.0, row);
      if (x < f0) { i -= 1.0; f1 = f0; f0 = sJog(i, row); } else if (x >= f1) { i += 1.0; f0 = f1; f1 = sJog(i + 1.0, row); }
      vec2 lo = vec2((f0 - slide) * wide, e0 * 0.54), hi = vec2((f1 - slide) * wide, e1 * 0.54), cell = vec2(i, j);
      float cut = sHash(cell + vec2(0.31, 5.2));
      if (cut > 0.52 + 0.4 * even) {
        float m = mix(lo.y, hi.y, cut > 0.76 ? 0.38 : 0.6);
        if (q.y > m) { lo.y = m; cell += 0.37; } else hi.y = m;
        float half2 = sHash(cell + 7.7);
        if (half2 > 0.4 && hi.x - lo.x > 0.62) {
          float n = mix(lo.x, hi.x, 0.24 + 0.52 * half2);
          if (q.x > n) { lo.x = n; cell += 0.19; } else hi.x = n;
        }
      }
      float id = sHash(cell + 0.73), id2 = fract(id * 57.3 + 0.21), id3 = fract(id * 131.9 + 0.47);
      vec2 a = max(q - lo, 0.0), b = max(hi - q, 0.0), w2 = fw + 0.0015;
      float gap = min(min(a.x, b.x), min(a.y, b.y)), wv = max(w2.x, w2.y), see = 1.0 - smoothstep(0.16, 0.62, max(fw.x / 0.7, fw.y / 0.36));
      float joint = clamp((mix(0.013, 0.007, even) + 0.5 * wv - gap) / wv, 0.0, min(1.0, mix(0.026, 0.014, even) / wv));
      float bev = (0.045 + 0.06 * id2) * (1.0 - 0.45 * even), rough = texture2D(uMineral, q * 0.31 + id * 7.0).r - 0.5;
      vec2 rim = (1.0 - smoothstep(0.0, bev, a)) - (1.0 - smoothstep(0.0, bev, b));
      vec2 crag = texture2D(uMineral, q * 0.42 + vec2(id, id2) * 5.0).ba - 0.5, crag2 = texture2D(uMineral, q * vec2(0.83, 1.31) + vec2(id2, id) * 3.0).ba - 0.5;
      vec3 tint = id < 0.4 ? vec3(1.03, 1.0, 0.92) : id < 0.76 ? vec3(0.97, 1.0, 1.04) : vec3(1.04, 0.96, 0.9);
      tint = mix(tint, vec3(0.99, 1.0, 1.01), 0.8 * even);
      vec3 stone = c * tint * mix(0.82 + 0.38 * id3, 0.91 + 0.18 * id3, even) * (1.0 + 0.95 * rough + 0.55 * grain + 0.5 * (crag2.x + crag2.y));
      stone *= 1.0 + 0.16 * (1.0 - smoothstep(0.0, 0.05, b.y)) - mix(0.42, 0.26, even) * (1.0 - smoothstep(0.0, 0.1, a.y + 0.05 * rough));
      stone = mix(stone, c * vec3(0.5, 0.47, 0.44), 0.8 * joint);
      c = mix(c * 0.9, stone, see);
      vec2 broad = texture2D(uMineral, worldGrain * 0.023 + 0.17).rg;
      float soot = smoothstep(0.42, 0.72, texture2D(uMineral, p * vec2(0.31, 0.027) + 0.41).r + 0.35 * (broad.g - 0.5));
      c *= mix(vec3(0.8, 0.775, 0.745), vec3(1.16, 1.16, 1.15), smoothstep(0.3, 0.7, broad.r)) * (1.0 - 0.24 * soot);
      sSlope = see * (0.8 * rim + 0.42 * (vec2(id2, id3) - 0.5) + 1.7 * crag + 1.5 * crag2) + 0.6 * slope;
      sHeight = 0.006 * see * rough;
      sRough = 0.87 + 0.1 * grain;
      sRelief = uReliefStone;
      sContact *= 1.0 - see * (0.5 * joint + 0.2 * (1.0 - smoothstep(0.0, 0.07, a.y)));
      k = 0;
    }
`;
const LEADED = /* glsl */`
    if (leaded) {
      vec2 q = sUV, fine = vec2(0.125, 0.165), e = q / fine, cell = floor(e), d = min(fract(e), 1.0 - fract(e)) * fine;
      vec2 g = abs(fract(q / vec2(0.5, 0.66) + 0.5) - 0.5) * vec2(0.5, 0.66), w = fw + 0.001;
      vec2 cames = clamp((0.0065 + 0.5 * w - d) / w, vec2(0.0), min(vec2(1.0), 0.013 / w)), irons = clamp((0.016 + 0.5 * w - g) / w, vec2(0.0), min(vec2(1.0), 0.032 / w));
      float lead = max(max(cames.x, cames.y), max(irons.x, irons.y)), near = 1.0 - smoothstep(0.35, 1.1, max(fw.x / fine.x, fw.y / fine.y));
      float id = sHash(cell + 0.61), hue = fract(id * 43.7 + 0.19), seed = sHash(floor(q / vec2(0.5, 0.66) + 0.5) + 3.1);
      vec3 pot = hue < 0.62 ? vec3(0.105, 0.128, 0.116) : hue < 0.8 ? vec3(0.088, 0.116, 0.13) : hue < 0.91 ? vec3(0.128, 0.114, 0.083) : hue < 0.96 ? vec3(0.112, 0.074, 0.066) : vec3(0.155, 0.17, 0.155);
      vec3 mean = vec3(0.106, 0.122, 0.115), day = mix(mean, pot * (0.78 + 0.44 * id), near) * (0.8 + 0.4 * seed);
      float edge2 = 1.0 - abs(dot(normalize(vSWorld - cameraPosition), normalize(cross(dFdx(vSWorld), dFdy(vSWorld)) + vec3(1e-7))));
      day += vec3(0.1, 0.125, 0.125) * (0.35 + 0.65 * vein.r) * (0.35 + 1.3 * edge2 * edge2) * mix(1.0, 0.7 + 0.6 * id, near);
      c = mix(day, vec3(0.017, 0.018, 0.019), 0.93 * lead);
      sEmit *= mix(vec3(1.0), 0.35 + pot * 6.5, 0.75 * near) * (1.0 - 0.95 * lead);
      sMetal = 0.0;
      sRough = 0.24 + 0.1 * hue + 0.4 * lead;
      sSlope = near * 0.13 * (vec2(id, hue) - 0.5);
      sHeight = 0.0;
    }
`;
const JOG = 'float sJog(float n, float salt) { return n + 0.42 * (sHash(vec2(n, salt)) - 0.5); }\n';

const GLASS_VISIBILITY = /* glsl */`
  {
    vec3 ray = reflect(normalize(vSWorld - cameraPosition), inverseTransformDirection(normal, viewMatrix));
    vec4 nearBlock = texture2D(uIrradiance, sMapUV + ray.xz * 9.0 / uAOBox.zw);
    vec4 farBlock = texture2D(uIrradiance, sMapUV + ray.xz * 21.0 / uAOBox.zw);
    float wall = max(nearBlock.a * 63.75 - ray.y * 9.0, farBlock.a * 63.75 - ray.y * 21.0);
    sGloss *= mix(1.0, 0.32, sInside * smoothstep(-0.7, 1.4, wall - vSWorld.y));
  }
`;

const NORMAL = /* glsl */`
#include <normal_fragment_maps>
  {
    // Mikkelsen derivative frame. Add the packed micro-normal slopes to the
    // metre-scale bevels. Normalization is conditioned for close-up glances.
    vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
    vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
    float det = dot(dx, r1);
    float hx = dFdx(sHeight) + dot(sSlope, dFdx(sUV));
    float hy = dFdy(sHeight) + dot(sSlope, dFdy(sUV));
    float resolve=1.-smoothstep(.06,.64,max(length(dx),length(dy)));
    vec3 gradient = (hx * r1 + hy * r2) * (resolve*sign(det) / max(1e-10, abs(det)));
    normal = normalize(normal - gradient * uBump * sRelief);
  }
`;

const INDIRECT = /* glsl */`
#include <aomap_fragment>
  #ifdef USE_ENVMAP
    reflectedLight.indirectDiffuse *= mix(vec3(1.), vec3(sBounce), .45) * sContact;
  #else
  reflectedLight.indirectDiffuse *= sBounce * sContact;
  #endif
  reflectedLight.indirectSpecular *= sGloss * mix(0.4, 1.0, sContact);
  reflectedLight.directDiffuse *= mix(0.37, 1.0, sContact);
  reflectedLight.directSpecular *= sKeen;
  #ifdef BOSTON_GLEAM
    if (sGleam > 0.0) reflectedLight.indirectSpecular += sGleamLight(geometryViewDir, geometryNormal, vSWorld, sMapUV, sInside, sGleam * uGleam);
  #endif
`;

const UPWARD = `smoothstep(.8, .94, dot(nonPerturbedNormal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz))`;
const SHEEN = `
#include <opaque_fragment>
  if (sSheen > 0.) gl_FragColor.a = mix(1., -sSheen, ${UPWARD});
`;
export function wetPaint(mat) {
  if (PHONE) return mat;
  mat.onBeforeCompile = sh => {
    sh.uniforms.uWetness = SURF_U.uWetness;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uWetness;')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n  gl_FragColor.a = mix(1., -clamp(.85 * uWetness, 0., 1.), ${UPWARD});`);
  };
  mat.customProgramCacheKey = () => 'boston-wet-paint';
  return mat;
}

export const NEVER = 15;
export function closes(sh, left = .15) {
  sh.uniforms.uLate = SURF_U.uLate;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vShut;')
    .replace('#include <uv_vertex>', '#include <uv_vertex>\n  vShut = floor(uv.x * .5 + .01);\n  #ifdef USE_MAP\n    vMapUv.x -= vShut * 2.;\n  #endif\n  #ifdef USE_EMISSIVEMAP\n    vEmissiveMapUv.x -= vShut * 2.;\n  #endif');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vShut; uniform float uLate;')
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  totalEmissiveRadiance *= 1. - ${(1 - left).toFixed(2)} * smoothstep(0., .04, uLate - vShut / 15.);`)
    .replace('#include <opaque_fragment>', sh.fragmentShader.includes('totalEmissiveRadiance') ? '#include <opaque_fragment>' : `outgoingLight *= 1. - smoothstep(0., .04, uLate - vShut / 15.);\n#include <opaque_fragment>`);
}

// Compile only the relevant family per material. In particular the large
// ground plane and every street ribbon never evaluate facade or window code.
function pattern(kind) {
  if (kind === 'attr') return `
    bool leaded = k == 26;
    if (leaded) k = 11;
    if (k == 8) { ${BARK} }
    else if (k >= 5 && k <= 10) { ${GROUND} ${MICRO('mk == 5 || mk == 7', '(1.0 - 0.9 * wet)')} }
    else if (k == 11 || k == 12) { ${GLASS} ${LEADED} }
    else { ${QUARRY} ${WALL} ${MICRO('mk < 23 && mk != 18 || mk == 24 || mk > 26 && mk < 30 || mk == 31', '1.0')} }
  `;
  if (kind==='masonry') return `
    if (k == 8) { ${BARK} }
    else if (k >= 5 && k <= 10) { ${GROUND} ${MICRO('mk == 5 || mk == 7', '(1.0 - 0.9 * wet)')} }
    else if (k == 11 || k == 12) { ${GLASS} }
    else { ${WALL} ${MICRO('mk < 23 && mk != 18 || mk == 24 || mk > 26 && mk < 30 || mk == 31', '1.0')} }
  `;
  if (kind === 'glass') return GLASS + GLASS_WALL + PANE;
  if (kind === SURF.WINDOW || kind === SURF.SHOP) return GLASS + GLASS_WALL;
  if (kind === SURF.BARK) return BARK;
  if (kind === SURF.PAVING || kind === SURF.GRANITE) return GROUND + MICRO('true', '(1.0 - 0.9 * wet)');
  if (kind >= SURF.PAVING && kind <= SURF.GRAVEL) return GROUND;
  return WALL + MICRO('mk < 23 && mk != 18 || mk == 24 || mk > 26 && mk < 30 || mk == 31', '1.0');
}

function init(THREE) {
  if (!SURF_U.uMineral.value) SURF_U.uMineral.value = spare(mineralTexture(THREE), PHONE);
  if (!SURF_U.uMicro.value) { const t = SURF_U.uMicro.value = microTexture(THREE); t.anisotropy = PHONE ? 2 : 8; SURF_U.uPore.value = t.userData.pore; }
  if (!SURF_U.uStones.value) SURF_U.uStones.value = stoneTexture(THREE, PHONE);
  if (!SURF_U.uRoad.value) SURF_U.uRoad.value = roadTexture(THREE, PHONE);
  if (!SURF_U.uAOBox.value) SURF_U.uAOBox.value = new THREE.Vector4(0, 0, 1, 1);
  if (!SURF_U.uShared.value) SURF_U.uShared.value = new THREE.Matrix3();
}

// 'attr' accepts arbitrary per-vertex SURF values. For specialized batches
// 'glass' accepts NONE/WINDOW/SHOP and 'facade' accepts wall finishes.
export function applySurface(THREE, mat, kind) {
  init(THREE);
  const attr = typeof kind === 'string';
  const masonry=kind==='masonry', panes=kind==='glass';
  const varyings = VARYINGS + (attr ? 'varying float vSurf;\n' : '')
    +(masonry?'#define BOSTON_TRIM\nvarying vec4 vWeather;\n':'')+(panes?'#define BOSTON_HOURS\nvarying vec4 vPane, vEdge, vFlank;\nvarying float vShut;\n':'');
  const shading = pattern(kind);
  const k = attr ? 'int(vSurf + 0.5)' : kind;
  // Gleam needs the sky probe from light.js. Compile it out entirely when off (the default) or on phones.
  const gleamOn = () => TUNING.gleam > 0 && THREE.ShaderChunk.envmap_physical_pars_fragment.includes('uniform vec3 sunset');
  const carve = (TUNING.edge > 0 ? '#define BOSTON_EDGE\n' : '') + (TUNING.crevice > 0 ? '#define BOSTON_CREVICE\n' : '')
    + (TUNING.pom > 0 && (attr || kind === SURF.PAVING) ? '#define BOSTON_POM\n' : '')
    + (TUNING.grime > 0 ? '#define BOSTON_GRIME ' + (PHONE ? 1 : 2) + '\n' : '')
    + (TUNING.micro > 0 ? '#define BOSTON_MICRO ' + (PHONE ? 1 : 2) + '\n' : '')
    + (kind === SURF.GRANITE ? '#define BOSTON_KERB\n' : '') + (kind === SURF.GRAVEL ? '#define BOSTON_PATH\n' + PATH_PARS : '') + (kind === SURF.ASPHALT || kind === 'attr' ? '#define BOSTON_ROAD\n' + ROAD_PARS : '');
  mat.onBeforeCompile = sh => {
    const gleam = (gleamOn() ? '#define BOSTON_GLEAM\n' : '') + carve;
    Object.assign(sh.uniforms, SURF_U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + varyings + (attr ? 'attribute float surf;\n' + UNPACK_PARS : '')+(masonry?'attribute vec4 weather;\n':'')+(panes?'attribute vec4 pane, edge, flank;\n':''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${attr ? 'vSurf = surf;' : ''}
        ${masonry ? 'vWeather = weather;' : ''}
        ${panes ? 'vPane = pane; vEdge = edge; vFlank = flank;' : ''}
        vMUv = uv;
        ${attr ? UNPACK : ''}
        ${panes ? 'vShut = 15.; if (vSurf > 24.5) { vShut = floor((vMUv.y + 8.) / 64.); vMUv.y -= vShut * 64.; }' : ''}
        vec4 surfacePos = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          surfacePos = instanceMatrix * surfacePos;
        #endif
        vSWorld = (modelMatrix * surfacePos).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + gleam + varyings + GLSL + (kind === 'attr' ? JOG : ''))
      .replace('#include <envmap_physical_pars_fragment>', '#include <envmap_physical_pars_fragment>\n' + GLEAM_FN)
      .replace('#include <color_fragment>', `#include <color_fragment>
        int k = ${k};
        ${COMMON}
        ${shading}${kind === SURF.CONCRETE && !PHONE ? '\n        sSheen = clamp(0.8 * uWetness, 0.0, 1.0);' : ''}
        diffuseColor.rgb = c;
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + sRough - roughness, 0.045, 1.0);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = clamp(metalnessFactor + sMetal - metalness, 0.0, 1.0);')
      .replace('#include <normal_fragment_maps>', NORMAL + (shading.startsWith(GLASS) ? GLASS_VISIBILITY : ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += sEmit;')
      .replace('#include <aomap_fragment>', INDIRECT)
      .replace('#include <opaque_fragment>', PHONE ? '#include <opaque_fragment>' : SHEEN);
  };
  mat.customProgramCacheKey = () => 'boston-surface-7-' + kind + (gleamOn() ? '-g' : '');
  mat.needsUpdate = true;
  mat.unpacks = attr;
  return mat;
}

const FINISH_V = `varying vec3 vMicroP, vMicroN;
void main(){
  vMicroP = position; vMicroN = normal;
  #ifdef USE_INSTANCING
    vMicroP = vMicroP * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)) + vec3(0.0, 0.0, fract(dot(instanceMatrix[3].xz, vec2(0.137, 0.271))) * 3.0);
  #endif
`;
const FINISH_F = `varying vec3 vMicroP, vMicroN;
uniform sampler2D uMicro;
uniform float uPore, uFine;
uniform vec4 uFinishA, uFinishB;
void main(){
  vec2 finishX = vec2(0.0), finishY = vec2(0.0), finishTilt = vec2(0.0); float finishRough = 0.0;
`;
const FINISH_COLOR = where => `
  {
    vec3 px = dFdx(vMicroP), py = dFdy(vMicroP), a = abs(vMicroN);
    float foot = max(length(px), length(py)) * uFinishB.w;
    if (foot < 0.06 && (${where})) {
      bool top = a.y > a.x && a.y > a.z, side = a.x > a.z;
      vec2 at = top ? vMicroP.xz : side ? vMicroP.zy : vMicroP.xy;
      finishX = top ? px.xz : side ? px.zy : px.xy; finishY = top ? py.xz : side ? py.zy : py.xy;
      at *= uFinishB.w; finishX *= uFinishB.w; finishY *= uFinishB.w;
      vec2 fine = uFinishA.x * vec2(1.0, uFinishB.z), broad = vec2(0.31, 0.11);
      float shown = uFine * (1.0 - smoothstep(0.015, 0.058, foot));
      vec4 m = textureGrad(uMicro, at * fine, finishX * fine, finishY * fine), w = textureGrad(uMicro, at * broad + 0.37, finishX * broad, finishY * broad);
      finishTilt = shown * (uFinishA.y * (2.0 * m.rg - 1.0) + uFinishB.y * (2.0 * w.rg - 1.0));
      float swell = 2.0 * m.b - 1.0, cloud = 2.0 * w.b - 1.0;
      diffuseColor.rgb *= max(0.4, 1.0 + shown * (uFinishA.z * (0.6 * swell + cloud) - uFinishB.x * (m.a - uPore)));
      finishRough = shown * uFinishA.w * (0.55 * swell + cloud);
    }
  }
  #include <alphamap_fragment>`;
const FINISH_N = `#include <normal_fragment_maps>
  {
    vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px);
    float det = dot(px, r1) * faceDirection;
    vec3 lean = sign(det) * (dot(finishTilt, finishX) * r1 + dot(finishTilt, finishY) * r2);
    normal = normalize(abs(det) * normal - lean + normal * 1e-12);
  }`;
export function microFinish(THREE, mat, { scale = 2, slope = .1, tone = .06, rough = .12, pits = .1, wave = .03, squash = 1, unit = 1, where = 'true' } = {}) {
  if (!(TUNING.micro > 0)) return mat;
  init(THREE);
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey(), main = /void\s+main\s*\(\s*(void)?\s*\)\s*\{/;
  const a = { value: new THREE.Vector4(scale, slope, tone, rough) }, b = { value: new THREE.Vector4(pits, wave, squash, unit) };
  mat.onBeforeCompile = function (sh, r) {
    before.call(this, sh, r);
    Object.assign(sh.uniforms, { uMicro: SURF_U.uMicro, uPore: SURF_U.uPore, uFine: SURF_U.uFine, uFinishA: a, uFinishB: b });
    sh.vertexShader = sh.vertexShader.replace(main, FINISH_V);
    sh.fragmentShader = sh.fragmentShader.replace(main, FINISH_F).replace('#include <alphamap_fragment>', FINISH_COLOR(where))
      .replace('#include <normal_fragment_begin>', 'roughnessFactor = clamp(roughnessFactor + finishRough, 0.045, 1.0);\n  #include <normal_fragment_begin>')
      .replace('#include <normal_fragment_maps>', FINISH_N);
  };
  mat.customProgramCacheKey = () => key + '|micro|' + where;
  return mat;
}

export function roadDeck(THREE, mat, color) {
  init(THREE);
  const tone = { value: new THREE.Color(color) };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uRoad: SURF_U.uRoad, uGrit: SURF_U.uGrit, uMineral: SURF_U.uMineral, uDeckTone: tone });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDeck;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vDeck = vec3(position.x, normal.y, position.z);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDeck;\nuniform sampler2D uMineral;\nuniform vec3 uDeckTone;\n' + ROAD_PARS)
      .replace('#include <color_fragment>', `vec2 p = vDeck.xz, roadX = dFdx(p), roadY = dFdy(p), sSlope = vec2(0.0);
      float sRough = roughness;
      #include <color_fragment>
      #ifdef USE_COLOR
        vec3 apart = abs(vColor.rgb - uDeckTone);
      #else
        vec3 apart = vec3(0.0);
      #endif
      if (vDeck.y > 0.7 && max(apart.r, max(apart.g, apart.b)) < 0.012) {
        vec3 c = diffuseColor.rgb;
        float puddle = 0.0, repair = 0.0, mottle = 0.0;
        ${road(PHONE)}
        diffuseColor.rgb = c;
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + sRough - roughness, 0.045, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px);
        float det = dot(px, r1);
        vec3 lean = sign(det) * (dot(sSlope, roadX) * r1 + dot(sSlope, roadY) * r2);
        normal = normalize(abs(det) * normal - lean + normal * 1e-12);
      }`);
  };
  mat.customProgramCacheKey = () => 'boston-road-deck';
  return mat;
}

export function createGroundAO(THREE, options) {
  const ao = finish(groundSteps(THREE, options));
  SURF_U.uProbes.value?.dispose();
  SURF_U.uAO.value?.dispose();
  SURF_U.uIrradiance.value?.dispose();
  useGround(ao);
  return ao.contact;
}
// The ground bake of a district, a piece at a time (js/steps.js), kept off screen until useGround(ao) puts it on.
// The district that owns it disposes it (walk.js), so two districts can each hold their own.
export function* groundSteps(THREE, options) {
  init(THREE);
  const { x0, x1, z0, z1 } = options.bounds;
  if (!(x1 > x0 && z1 > z0)) throw new Error('Expected non-empty district bounds');
  const { contact, bounce, probes } = yield* bakeSteps(THREE, options);
  for (const map of [contact,bounce])map.anisotropy=options.anisotropy||1;
  return { contact, bounce, probes, box: [x0, z0, x1 - x0, z1 - z0], anisotropy: options.anisotropy || 1 };
}
export function useGround(ao) {
  SURF_U.uMineral.value.anisotropy = ao.anisotropy;
  SURF_U.uProbes.value = ao.probes;
  SURF_U.uAO.value = ao.contact;
  SURF_U.uIrradiance.value = ao.bounce;
  SURF_U.uAOBox.value.set(...ao.box);
  if (ao.shared) SURF_U.uShared.value.copy(ao.shared); else SURF_U.uShared.value.identity();
}

export function disposeSurfaces() {
  for (const u of [SURF_U.uProbes, SURF_U.uAO, SURF_U.uIrradiance, SURF_U.uMineral, SURF_U.uMicro]) {
    u.value?.dispose();
    u.value = null;
  }
  SURF_U.uAOBox.value = null;
}
