// Draws the moving cars (js/life/traffic-sim.js says where they are). The bodies come from _tools/traffic_cars (headless
// Blender) as assets/vehicles/traffic/traffic.glb: six bodies and a wheel, three levels of detail each.
// Every vertex carries the kind of surface it is (paint, glass, lamp, tyre ...) and how open it is to the sky, so one
// material draws a whole car and one draw call draws every car of a body at one level of detail.
// No lights and no shadow maps: each car brings a soft shadow on the road, its lamp light on the road and a glow at each
// lamp, all in one further draw call.

import { PARS_V, PARS_F, SOFT, EDGE, AROUND } from '../contact.js';
import { microFinish } from '../surfaces.js';
import { sparse } from '../sight.js';
import { farShell } from './traffic-far.js';

// Half lengths, widths and axles in metres, as modelled (_tools/traffic_cars/cars.py).
// base: wheelbase, nose: bumper to front axle, R/track: wheel radius and half track, H: height.
// cabin: window line, front seats, rear seats (99: none), back wall, as local height and local z.  lamp: height of head lamps, tail lamps, half spacing.
const body = (name, hl, hw, front, rear, R, track, H, cabin, lamp) =>
  ({ name, hl, hw, nose: front, base: rear - front, R, track, H, cabin, lamp });
const SEDAN = body('sedan', 2.41, .92, .93, 3.72, .335, .80, 1.45, [.93, .06, .95, 1.5], [.66, .86, .66]);
export const BODIES = [
  SEDAN,
  body('hatch', 2.14, .895, .86, 3.48, .325, .775, 1.48, [.96, .08, .88, 1.6], [.70, .95, .64]),
  body('suv', 2.32, .932, .90, 3.62, .365, .80, 1.70, [1.08, .05, .9, 1.8], [.84, 1.04, .68]),
  body('van', 2.80, 1.005, .96, 4.36, .345, .86, 2.34, [1.17, -.80, 99, -.45], [.92, 1.05, .78]),
  body('pickup', 2.86, .99, .98, 4.58, .405, .85, 1.91, [1.16, -.2, .66, 1.05], [.95, 1.05, .80]),
  body('bus', 6.10, 1.275, 2.65, 9.55, .48, 1.06, 3.05, [1.08, -4.7, 99, 5.4], [.78, 1.0, 1.0]),
];
const BUS = 5;
// What drives about: the mix of an ordinary American city street. `body` is an index into BODIES.
export const KINDS = [
  { ...BODIES[0], body: 0, share: 29, pace: 1, pull: 2.0 },
  { ...BODIES[1], body: 1, share: 14, pace: 1, pull: 1.9 },
  { ...BODIES[2], body: 2, share: 35, pace: 1, pull: 1.9 },
  { ...BODIES[3], body: 3, share: 6, pace: .94, pull: 1.5 },
  { ...BODIES[4], body: 4, share: 8, pace: .98, pull: 1.7 },
  { ...BODIES[5], body: 5, share: 2, pace: .85, pull: 1.1, wide: 11 },
  { ...SEDAN, name: 'taxi', body: 0, share: 6, pace: 1.02, pull: 2.1 },
];
const TAXI = 6;
// Paint as it leaves American factories: white, black, grey and silver are about three cars in four. [share, colour]
const PAINT = [[25, 0xe4e5e3], [21, 0x141518], [14, 0x46494d], [6, 0x6b6e71], [11, 0xa9adb1], [5, 0x1c2f52], [3, 0x35597f], [5, 0x6e1216], [2, 0x9a1a17], [2, 0x24382e], [2, 0x75685a], [1, 0x8d8a7c]];
const WORK = [[70, 0xe9eae8], [8, 0x9fa3a6], [10, 0x1f2226], [7, 0x23395c], [5, 0x6e1216]];   // vans

const UNIT = .0005, WHEEL_R = .335, STRIDE = 20;
let asked = null;
// name_level -> { position Int16 x4, normal Int8 x4, kind Uint8 x4, index }: views into one buffer, shared by the districts.
function load() {
  return asked ||= (async () => {
    const r = await fetch(new URL('../../assets/vehicles/traffic/traffic.glb', import.meta.url));
    if (!r.ok) throw new Error('traffic cars: ' + r.status);
    const raw = await r.arrayBuffer(), n = new DataView(raw).getUint32(12, true);
    const j = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 20, n))), start = 28 + n, out = {};
    const part = (Kind, a, per) => { const c = j.accessors[a], v = j.bufferViews[c.bufferView]; return new Kind(raw, start + (v.byteOffset || 0), c.count * per); };
    for (const m of j.meshes) {
      const p = m.primitives[0], a = p.attributes;
      out[m.name] = { position: part(Int16Array, a.POSITION, 4), normal: part(Int8Array, a.NORMAL, 4), kind: part(Uint8Array, a.COLOR_0, 4), index: part(Uint16Array, p.indices, 1) };
    }
    return out;
  })().catch(e => { asked = null; throw e; });
}
// A far body with its four wheels standing in it.
function withWheels(shell, wheel, b) {
  const nv = shell.position.length / 4, nw = wheel.position.length / 4, ni = shell.index.length, wi = wheel.index.length;
  const out = { position: new Int16Array((nv + nw * 4) * 4), normal: new Int8Array((nv + nw * 4) * 4), kind: new Uint8Array((nv + nw * 4) * 4), index: new Uint16Array(ni + wi * 4) };
  for (const k of ['position', 'normal', 'kind', 'index']) out[k].set(shell[k]);
  const k = b.R / WHEEL_R;
  for (let w = 0; w < 4; w++) {
    const side = w & 1 ? 1 : -1, z = (w < 2 ? b.nose : b.nose + b.base) - b.hl, at = nv + nw * w, flip = -side;   // the wheel's face looks left
    for (let i = 0; i < nw; i++) {
      const o = (at + i) * 4, q = i * 4;
      out.position[o] = wheel.position[q] * k * flip + side * b.track / UNIT; out.position[o + 1] = wheel.position[q + 1] * k + b.R / UNIT; out.position[o + 2] = wheel.position[q + 2] * k * flip + z / UNIT;
      out.normal[o] = wheel.normal[q] * flip; out.normal[o + 1] = wheel.normal[q + 1]; out.normal[o + 2] = wheel.normal[q + 2] * flip;
      for (let e = 0; e < 4; e++) out.kind[o + e] = wheel.kind[q + e];
    }
    for (let i = 0; i < wi; i++) out.index[ni + wi * w + i] = wheel.index[i] + at;
  }
  return out;
}

// ---------- the one material ----------
// Surface kinds, as in _tools/traffic_cars/carkit.py.
const KIND = `
#define PAINT 0
#define GLASS 1
#define TRIM 2
#define HEAD 3
#define TAIL 4
#define AMBER 5
#define CHROME 6
#define PLATE 7
#define GAP 8
#define BEZEL 9
#define WHITE 10
#define UNDER 11
#define SIGN 12
#define BAND 13
#define DEST 14
#define TYRE 15
#define RIM 16
#define DRL 17
`;
function carMaterial(T, shared, cabin, privacy) {
  const m = new T.MeshStandardMaterial({ roughness: .5, metalness: 0, side: T.DoubleSide }), inside = !!cabin;
  const own = { uCabin: { value: new T.Vector4(...(cabin || [1, 0, 1, 1])) }, uPrivacy: { value: privacy || 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      ${KIND}
      attribute vec4 aKind, iCol, iState;
      attribute vec3 iR, iU, iB, iP;
      flat varying int vKind;
      varying float vOpen, vHurt, vTall;
      varying vec3 vLocal;
      flat varying vec3 vEye;
      flat varying vec4 vPaint, vState;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = iR*normal.x + iU*normal.y + iB*normal.z;')
      .replace('#include <begin_vertex>', `
      vKind = int(aKind.x*255. + .5); vOpen = aKind.y; vHurt = aKind.z; vTall = aKind.w; vPaint = iCol; if (vPaint.w > 1.5) vPaint.w -= 2.; vState = iState;
      vLocal = position*${UNIT};
      if (vKind == SIGN && iState.w < .5) vLocal = vec3(0., .5, 0.);   // the roof sign: only on taxis
      vec3 away = (inverse(modelMatrix)*vec4(cameraPosition, 1.)).xyz - iP;
      vEye = vec3(dot(away, iR), dot(away, iU), dot(away, iB));
      vec3 transformed = iP + iR*vLocal.x + iU*vLocal.y + iB*vLocal.z;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${KIND}
      flat varying int vKind;
      varying float vOpen, vHurt, vTall;
      varying vec3 vLocal;
      flat varying vec3 vEye;
      flat varying vec4 vPaint, vState;
      uniform float uNight;
      uniform vec4 uCabin;
      uniform float uPrivacy;
      vec3 carGlow; float gone;
      float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      float soft2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x), mix(hash2(i + vec2(0., 1.)), hash2(i + vec2(1., 1.)), f.x), f.y); }
      const int GLYPH[16] = int[16](31599, 11415, 29671, 29647, 23497, 31183, 31215, 29257, 31727, 31695, 31725, 31015, 23533, 18727, 24573, 23213);
      vec3 plateInk(vec2 p, vec3 seed) {
        float d = max(fwidth(p.x)*24., fwidth(p.y)*9.), far = smoothstep(.45, 1.1, d); vec3 ink = vec3(.46, .02, .03), back = vec3(.70, .71, .70);
        float rim = step(.965, abs(p.x)) + step(.94, abs(p.y*2. - 1.)), top = step(abs(p.y - .84), .045)*step(abs(p.x), .52)*step(.3, fract(p.x*13.));
        vec2 q = vec2((p.x + .84)/1.68*7., (p.y - .14)/.54); float on = 0.; int slot = int(floor(q.x));
        if (q.x > 0. && q.x < 7. && q.y > 0. && q.y < 1. && slot != 3) {
          int k = int(fract(sin(dot(seed, vec3(127.1, 311.7, 74.7)) + float(slot)*19.19)*43758.5453)*(slot < 3 ? 10. : 15.99)), x = int(floor(fract(q.x)*3.9)), y = int(floor((1. - q.y)*5.));
          if (x < 3) on = float((GLYPH[k] >> (14 - y*3 - x)) & 1);
        }
        return mix(mix(back, ink, clamp(max(on, max(rim*.7, top*.7)), 0., 1.)), mix(back, ink, step(abs(p.y - .41), .27)*step(abs(p.x), .84)*.42), far);
      }
      vec2 shard(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)), o = g + vec2(hash2(i + g), hash2(i + g + 7.3)) - f; float d = dot(o, o); if (d < a) { b = a; a = d; id = hash2(i + g + 3.1); } else if (d < b) b = d; } return vec2(sqrt(b) - sqrt(a), id); }
      float boxAt(vec3 p, vec3 d, vec3 c, vec3 h) {
        vec3 a = (c - p)/d, b = abs(h/d), n = a - b, f = a + b;
        float t0 = max(n.x, max(n.y, n.z)), t1 = min(f.x, min(f.y, f.z));
        return t0 > t1 || t1 < 0. ? 1e6 : max(t0, 0.);
      }
      // What is seen through a window: seats, the driver, and daylight through the windows on the other side.
      vec3 behindGlass(vec3 p, vec3 d, float horizon) {
        d += vec3(equal(d, vec3(0.)))*1e-4;
        float belt = uCabin.x, wide = vState.w > 1.5 ? 1.2 : .70, roof = belt + (vState.w > 1.5 ? 1.5 : uPrivacy > 1.5 ? .95 : .44);
        float tx = ((d.x > 0. ? wide : -wide) - p.x)/d.x, tz = ((d.z > 0. ? uCabin.w : uCabin.y - 1.25) - p.z)/d.z, ty = ((d.y > 0. ? roof : belt - .55) - p.y)/d.y;
        float t = max(0., min(tx, min(ty, tz)));
        vec3 q = p + d*t, c = vec3(.012);
        bool window = q.y > belt + .03 && q.y < roof - .03 && (tz < tx || q.z > uCabin.y - .95);
        if (ty > min(tx, tz) && window && !(uPrivacy > 1.5 && tz < tx && d.z > 0.)) c = vec3(.17, .185, .20)*horizon;
        if (vState.w > 1.5) {   // the bus: rows of seats, poles, light inside at night
          float tw = (sign(d.x)*.75 - p.x)/d.x; vec3 w = p + d*tw;
          if (tw > 0. && tw < t && w.y < belt + .34 && fract(w.z/.82) > .22 && w.z > uCabin.y + 1.) c = vec3(.02, .035, .07);
          c += vec3(1., .86, .62)*uNight*(.16 + .30*smoothstep(belt + .2, roof, q.y));
        } else {
          float near = t, hit = 1e6; vec3 seat = vec3(.030, .029, .028)*(.4 + horizon);
          for (int i = 0; i < 2; i++) {
            float z = i == 0 ? uCabin.y : uCabin.z; if (z > 50.) continue;
            for (int k = 0; k < 2; k++) {
              float x = k == 0 ? -.37 : .37;
              hit = min(hit, boxAt(p, d, vec3(x, belt - .12, z + .04), vec3(.24, .24, .07)));
              hit = min(hit, boxAt(p, d, vec3(x, belt + .20, z + .09), vec3(.12, .085, .045)));
            }
          }
          hit = min(hit, boxAt(p, d, vec3(0., belt - .10, uCabin.y - .98), vec3(.70, .12, .16)));   // dashboard
          if (hit < near) { near = hit; c = seat; }
          // The driver: head and shoulders behind the wheel.
          if (vState.w < .01 || vState.w > .05) {
          vec3 o = (p - vec3(-.37, belt + .20, uCabin.y - .10))/vec3(.085, .125, .10), e = d/vec3(.085, .125, .10);
          float a = dot(e, e), b = dot(o, e), disc = b*b - a*(dot(o, o) - 1.);
          if (disc > 0.) { float h = (-b - sqrt(disc))/a; if (h > 0. && h < near) { near = h; vec3 n = o + e*h; c = (n.y > .35 || n.z > .25 ? vec3(.018, .013, .010) : vec3(.15, .095, .07))*(.35 + horizon)*(.6 + .4*n.y); } }
          o = (p - vec3(-.37, belt - .12, uCabin.y - .08))/vec3(.23, .22, .13); e = d/vec3(.23, .22, .13);
          a = dot(e, e); b = dot(o, e); disc = b*b - a*(dot(o, o) - 1.);
          if (disc > 0.) { float h = (-b - sqrt(disc))/a; if (h > 0. && h < near) c = vec3(.045, .052, .065)*(.35 + horizon)*(1. + .5*(o + e*h).y); } }
        }
        float tint = uPrivacy > .5 && p.z > uCabin.y + .25 ? .28 : .62;
        return c*tint;
      }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if (vPaint.w < .996 && vPaint.w <= fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard;`)
      .replace('#include <color_fragment>', `
      bool left = vLocal.x < 0.;
      float turning = left ? vState.y : vState.z, rough = .5, metal = 0.;
      vec3 c = vec3(.02); carGlow = vec3(0.);
      if (vKind == PAINT) { c = vPaint.rgb; rough = .17; metal = .12; float low = smoothstep(.66, .3, vLocal.y)*(.35 + .65*soft2(vec2((vLocal.x + vLocal.z)*3.1, vLocal.y*9.))); c = mix(c, vec3(.11, .1, .088), .16*low); rough += .2*low; }
      else if (vKind == GLASS) { c = vec3(.004); rough = .04; }
      else if (vKind == TRIM) { c = vec3(.016); rough = .55; }
      else if (vKind == HEAD) { c = vec3(.62, .65, .68); rough = .07; metal = .25; carGlow = vec3(1., .93, .80)*(.10 + 2.4*uNight);
        #ifndef NEAR
        carGlow = mix(carGlow, vec3(3., 1.0, .06), turning*.75);
        #endif
      }
      else if (vKind == DRL) { c = vec3(.8); rough = .15; carGlow = vec3(.95, .98, 1.)*(1. + .35*uNight); }
      else if (vKind == TAIL) { c = vec3(.30, .006, .008); rough = .10; carGlow = vec3(1., .022, .012)*(.03 + .85*uNight + 2.1*vState.x);
        #ifndef NEAR
        carGlow = mix(carGlow, vec3(3.6, .22, .04), turning);
        #endif
      }
      else if (vKind == AMBER) { c = vec3(.55, .19, .012); rough = .12; carGlow = vec3(1., .36, .02)*(.02 + .25*uNight + 5.*turning); }
      else if (vKind == CHROME) { c = vec3(.72); rough = .14; metal = 1.; }
      else if (vKind == PLATE) { rough = .35; c = plateInk(vec2(vLocal.x/.155*(vLocal.z < 0. ? -1. : 1.), vTall), vPaint.rgb); carGlow = c*.10*uNight; }
      else if (vKind == GAP) { float thin = smoothstep(.006, .026, length(fwidth(vLocal))); c = mix(vec3(.004), vPaint.rgb, thin); rough = mix(.9, .17, thin); metal = .12*thin; }
      else if (vKind == BEZEL) { c = vec3(.014); rough = .12; }
      else if (vKind == WHITE) { c = vec3(.62); rough = .10; }
      else if (vKind == UNDER) { c = vec3(.008); rough = .95; }
      else if (vKind == SIGN) { c = vec3(.80, .74, .52); rough = .35; carGlow = vec3(1., .82, .42)*(.05 + 1.2*uNight); }
      else if (vKind == BAND) { c = vec3(.78, .42, .012); rough = .22; }
      else if (vKind == DEST) { c = vec3(.006); rough = .06; vec2 g = vec2(vLocal.x/.026, vLocal.y/.026); float line = step(abs(fract(vLocal.y/.30 + .07) - .5), .24);
        float lit = step(.45, fract(sin(dot(floor(vec2(g.x/3.4, g.y/2.4)), vec2(12.99, 78.23)))*43758.5))*step(.2, fract(g.x/3.4))*line*step(abs(vLocal.x), .62);
        carGlow = vec3(1., .46, .05)*lit*(.9 + .6*uNight); }
      else if (vKind == TYRE) { c = vec3(.014); rough = .82; }
      else if (vKind == RIM) { c = vec3(.50, .51, .52); rough = .26; metal = .85; }
      if (vState.w > .01 && vState.w < .05 && (vKind == HEAD || vKind == TAIL || vKind == DRL || vKind == AMBER)) carGlow *= .04;
      if (vKind == PAINT && vState.w > .05 && vState.w < .5) {
        float y = vLocal.y, z = vLocal.z, look = vState.w, body = smoothstep(1.35, 1.33, abs(z)), check = step(.5, fract(floor(z/.13)*.5 + floor((y - .70)/.09)*.5));
        if (look < .15) { if (y > .70 && y < .88) c = mix(vec3(.75), vec3(.010, .030, .16), body < .5 ? 1. : check); if (y > .60 && y < .635) c = vec3(.80, .46, .03); if (y < .56) c = vec3(.012, .022, .07); }
        else if (look < .25) { if (y > .74 && y < .82) c = vec3(.85, .50, .04); if (y > .66 && y < .70) c = vec3(.75); if (y < .60) c = vec3(.30, .33, .36); }
        else if (look < .35) { if (y > 1.02 && y < 1.16) c = mix(vec3(.75), vec3(.80, .46, .03), step(.5, fract((z + y)/.36))); }
        else { if (y > .98 && y < 1.26) c = vec3(.62, .015, .012); if (y > .86 && y < .91) c = vec3(.62, .015, .012); }
      }
      gone = 0.;
      if (vHurt > .012) {
        vec2 flat2 = vec2(vLocal.x + vLocal.z*.93, vLocal.y);
        if (vKind == PAINT || vKind == BAND || vKind == WHITE) {
          float along = vLocal.x*.9 + vLocal.z, wave = vLocal.y + .012*sin(along*5.), streak = soft2(vec2(along*2.1, wave*46.)), fine = soft2(vec2(along*3.7 + 9., wave*170.)), chip = soft2(vec2(along*31., wave*37.)), wear = vHurt*.58 + streak*.22 + fine*.30 + chip*.10, k = smoothstep(.76, .86, wear), bare = smoothstep(.88, .96, wear);
          c = mix(c*(1. - .30*vHurt), mix(vec3(.075, .072, .07), vec3(.27, .275, .28), bare), k*.9); rough = mix(rough + .16*vHurt, .52, k); metal = mix(metal, .55*bare, k);
        } else if (vKind == GLASS) {
          vec2 a = shard(flat2*4.2), b = shard(flat2*17.); float web = max((1. - smoothstep(.004, .022, a.x))*.8, (1. - smoothstep(.01, .07, b.x))*(.18 + .5*step(.6, a.y)))*smoothstep(.05, .35, vHurt);
          gone = step(.60, vHurt + (a.y - .5)*.22); c = mix(c, vec3(.42, .45, .46), web*(1. - gone)); rough = mix(rough, .6, web); carGlow += vec3(.05, .055, .06)*web*(1. - gone);
        } else if (vKind == HEAD || vKind == TAIL || vKind == AMBER || vKind == DRL) {
          vec2 b = shard(flat2*26.); float dead = step(.30, vHurt); carGlow *= 1. - dead; c = mix(c, b.y > .72 ? vec3(.07) : vec3(.012), dead); rough = mix(rough, .75, dead); metal *= 1. - dead;
        } else if (vKind == UNDER && vHurt > .9) {
          vec3 q = vLocal*vec3(4.6, 5., 5.2); vec2 a = shard(q.xz + q.y*.3), i = floor(q.xz*2.); float rib = step(.72, fract(vLocal.x*17.))*step(.55, a.y), seam = smoothstep(.02, .09, a.x);
          c = mix(vec3(.012), vec3(.017, .017, .019) + vec3(.036, .037, .040)*step(.68, a.y), seam)*(.75 + .5*rib); rough = .55; metal = .35*step(.62, a.y);
        } else c *= 1. - .35*vHurt;
      }
      bool burnt = vPaint.r < 0.;
      if (burnt) { float n = fract(sin(dot(floor(vLocal*9.), vec3(12.99, 78.23, 37.7)))*43758.5); c = vKind == GLASS ? vec3(.002) : mix(vec3(.010, .009, .008), vec3(.075, .040, .022), smoothstep(.55, 1., n)*.8); rough = .97; metal = 0.; carGlow = vec3(0.); }
      if (!burnt && vKind != HEAD && vKind != TAIL) carGlow += min(c, vec3(.5))*(1. - .75*metal)*vec3(1., .80, .58)*.075*uNight*(.4 + .6*vOpen);   // the lit city round it
      diffuseColor.rgb = c;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 face = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); if (vHurt > .05 && vKind != GLASS) { face *= dot(face, normal) < 0. ? -1. : 1.; normal = normalize(mix(normal, face, (vKind == UNDER ? .12 : .30)*smoothstep(.05, .4, vHurt))); } }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal;')
      .replace('#include <emissivemap_fragment>', `
      totalEmissiveRadiance = carGlow;
      ${inside ? `if (vKind == GLASS && !burnt) totalEmissiveRadiance = carGlow*step(.012, vHurt) + (1. + .5*gone)*behindGlass(vLocal, normalize(vLocal - vEye), min(1.1, dot(skyHorizon, vec3(.33)))*.62)*.62;` : 'if (vKind == GLASS && !burnt) totalEmissiveRadiance = vec3(.010, .011, .013)*min(1.1, skyHorizon.g) + (vState.w > 1.5 ? vec3(1., .86, .62)*uNight*.22 : vec3(0.));'}`)
      // Down a street the sky is only seen above the roofs: low reflections are of darker house fronts, then of asphalt.
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      #if defined(STANDARD) && defined(RE_IndirectSpecular) && !defined(USE_ENVMAP)
        { float up = probe.y, facing = clamp(dot(geometryNormal, geometryViewDir), 0., 1.), coat = vKind == PAINT || vKind == BAND ? mix(1.3, 5., facing) : vKind == GLASS ? mix(1.2, 2.6, facing) : 1.; if (burnt) coat = .22;
          coat *= 1. - .97*gone; radiance *= coat*(up < 0. ? mix(.50, .22, smoothstep(0., -.12, up)) : mix(.46, 1., smoothstep(.12, .42, up)));
          radiance = mix(radiance, vec3(dot(radiance, vec3(.333)))*vec3(1.08, .98, .88), smoothstep(.30, .10, up)*.6);
          radiance += uNight*coat*vec3(1., .78, .52)*.055*smoothstep(-.02, .10, up)*smoothstep(.75, .25, up); }   // lit windows and lamps along the street
      #elif defined(STANDARD) && defined(RE_IndirectSpecular)
        { float facing = clamp(dot(geometryNormal, geometryViewDir), 0., 1.); radiance *= (vKind == PAINT || vKind == BAND ? mix(1.2, 2.2, facing) : vKind == GLASS ? mix(1., 1.5, facing) : 1.)*(1. - .97*gone)*(burnt ? .22 : 1.); }
      #endif`)
      .replace('#include <aomap_fragment>', `
      reflectedLight.indirectDiffuse *= vOpen; reflectedLight.indirectSpecular *= .25 + .75*vOpen; reflectedLight.directSpecular *= smoothstep(.2, .7, vOpen); reflectedLight.directDiffuse *= .35 + .65*smoothstep(.1, .6, vOpen);`);
    if (inside) s.fragmentShader = '#define NEAR\n' + s.fragmentShader;
  };
  m.userData.cutAt = 'iP*step(iCol.w, 1.5)';
  m.customProgramCacheKey = () => 'traffic-car' + (inside ? '-near' : '');
  return microFinish(T, m, { scale: 2.2, slope: .012, tone: 0, rough: .05, pits: 0, wave: .012, unit: UNIT, where: 'vKind == PAINT' });
}

// ---------- shadow, light on the road and lamp glow: seven quads a car ----------
function groundMaterial(T, shared) {
  return new T.ShaderMaterial({
    uniforms: Object.assign(T.UniformsUtils.clone(T.UniformsLib.lights), shared, { uSunSoft: SOFT, uSoft: EDGE, uAround: AROUND }), lights: true, transparent: true, depthWrite: false, premultipliedAlpha: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
    vertexShader: `
    ${PARS_V}
    attribute vec4 iA, iF, iC, iD, iE;   // place + fade; forward + sunlit share; half length, half width, height, brake; lamp heights, half spacing
    uniform float uNight; uniform vec3 uSun;
    varying vec2 q; varying vec3 box; flat varying int what; flat varying vec4 amount, tread; flat varying vec3 slip;
    bool out1(float bit) { return mod(floor(iD.w/bit + .01), 2.) > .5; }
    void main() {
      what = int(position.z + .5); vec3 f = iF.xyz, r = normalize(vec3(-f.z, 0., f.x)), u = cross(r, f), at = iA.xyz;
      vec2 c = position.xy; box = iC.xyz; amount = vec4(iA.w > 1.5 ? iA.w - 2. : iA.w, iF.w, iC.w, 0.); bool off = false;
      vec3 sun = transpose(mat3(modelMatrix))*uSun, seen = (inverse(modelMatrix)*vec4(cameraPosition, 1.)).xyz;
      float low = max(sun.y, .05), run = min(iC.z*length(sun.xz)/low, 6.5); vec2 away = -normalize(sun.xz)*run;
      slip = vec3(dot(away, r.xz), dot(away, normalize(f.xz)), sunShare(sunWay())); tread = iE;
      if (what == 0) {   // shadow, also long enough for a low sun
        if (slip.z*iF.w < .02) slip.xy = vec2(0.);
        vec2 m = iC.yx + 1.3, lo = -m + min(slip.xy, 0.), hi = m + max(slip.xy, 0.);
        q = mix(lo, hi, c*.5 + .5); gl_Position = lay(at + r*q.x + f*q.y, normalize((modelMatrix*vec4(u, 0.)).xyz), .05); return;
      } else if (what == 1) { q = vec2(c.x*5., (c.y*.5 + .5)*19.); at += r*q.x + f*(iC.x - .2 + q.y) + u*.05; off = uNight < .02; amount.w = (out1(1.) ? 1. : 0.) + (out1(2.) ? 2. : 0.); }
      else if (what == 2) { q = vec2(c.x*2., (c.y*.5 + .5)*4.); at += r*q.x - f*(iC.x - .2 + q.y) + u*.05; off = uNight < .02 || iD.w > 14.5; }
      else {
        bool head = what < 5; float side = what == 3 || what == 5 ? -1. : 1., size = head ? .62 : .42;
        at += r*side*iD.z + u*(head ? iD.x : iD.y) + f*(iC.x - .12)*(head ? 1. : -1.);
        vec3 eye = normalize(seen - at); float see = dot(eye, f)*(head ? 1. : -1.);
        amount.w = smoothstep(.05, .9, see); off = uNight < .02 || see < .05 || out1(what == 3 ? 1. : what == 4 ? 2. : what == 5 ? 4. : 8.); q = c;
        vec3 right = normalize(cross(vec3(0., 1., 0.), eye)), up = cross(eye, right);
        at += eye*.45 + (right*c.x + up*c.y)*size*(1. + min(1.6, distance(seen, at)*.012));
      }
      gl_Position = off ? vec4(2., 2., 2., 1.) : projectionMatrix*modelViewMatrix*vec4(at, 1.);
    }`,
    fragmentShader: `
    ${PARS_F}
    varying vec2 q; varying vec3 box; flat varying int what; flat varying vec4 amount, tread; flat varying vec3 slip;
    uniform float uNight, uSunSoft;
    float rect(vec2 p, vec2 h, float r) { vec2 d = abs(p) - h + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
    void main() {
      vec3 light = vec3(0.); float dark = 0.;
      if (what == 0) {
        vec2 a = carUnder(q, box.yx, box.z, vec4(tread.xyz, 1.), tread.w); float thrown = 0., seen = slip.z > .02 ? sunSeen(amount.y) : 0.;
        if (slip.z > .02 && seen > .01) {
          float s = 1e3; bool tall = box.z > 2.2;
          for (int i = 0; i < 4; i++) s = min(s, rect(q - slip.xy*(.12 + (tall ? .88 : .46)*float(i)/3.), box.yx - .06, .35));
          if (!tall) for (int i = 0; i < 4; i++) s = min(s, rect(q - slip.xy*(.62 + .38*float(i)/3.) + vec2(0., .12*box.x), vec2(box.y*.74, box.x*(.60 - .06*float(i))), .3));
          thrown = 1. - smoothstep(-.05, .09 + length(slip.xy)*(.006 + uSunSoft), s);
        }
        dark = settleOn(slip.z, seen, thrown, a.x, (1. - a.x)*(1. - a.y));
      } else if (what == 1) {
        float y = q.y, w = .55 + y*.16, a = exp(-pow((q.x - .5)/w, 2.))*(amount.w > 1.5 ? 0. : 1.) + exp(-pow((q.x + .5)/w, 2.))*(mod(amount.w, 2.) > .5 ? 0. : 1.);
        light = vec3(1., .90, .72)*a*.19*smoothstep(0., 2.6, y)*exp(-y*.13)*(1. - smoothstep(13., 19., y))*(1. - smoothstep(3.6, 5., abs(q.x)))*uNight;
        dark = min(.6, light.r*1.7);   // the pools of a whole queue must not add up to white
      } else if (what == 2) {
        light = vec3(1., .05, .03)*(.05 + .13*amount.z)*exp(-q.x*q.x*1.1)*smoothstep(0., .7, q.y)*pow(1. - q.y/4., 2.)*smoothstep(2., 1.4, abs(q.x))*uNight;
      } else {
        float r = length(q); if (r > 1.) discard;
        float g = pow(1. - r, 3.);
        light = (what < 5 ? vec3(1., .90, .74)*.62 : vec3(1., .06, .03)*(.28 + .6*amount.z))*g*amount.w*uNight;
      }
      gl_FragColor = vec4(light*amount.x, dark*amount.x);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
}

const lin = h => { const f = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return [f((h >> 16 & 255) / 255), f((h >> 8 & 255) / 255), f((h & 255) / 255)]; };
const table = list => { let sum = 0; for (const e of list) sum += e[0]; let t = 0; return list.map(e => [(t += e[0]) / sum, lin(e[1])]); };

// { group, draw(cars, camera, frustum, clock, sun(car) -> 0..1), tod(cur), reach } for at most `max` cars.
export const stuntSUV=(T,mobile)=>stuntCar(T,mobile)
export async function stuntCar(T,mobile,kind=2,cars=[{}],night=1) {
  const models=await load(),level=mobile?1:0,b=BODIES[kind]
  const raw=withWheels(models[b.name+'_'+level],models['wheel_'+level],b)
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(raw.position,4))
  g.setAttribute('normal',new T.BufferAttribute(raw.normal,4,true))
  g.setAttribute('aKind',new T.BufferAttribute(raw.kind,4,true))
  const rows=cars.map(({x=0,z=0,yaw=0,paint,lamps=.2})=>({iR:[Math.cos(yaw),0,-Math.sin(yaw)],iU:[0,1,0],iB:[Math.sin(yaw),0,Math.cos(yaw)],iP:[x,0,z],iCol:paint?[...lin(paint),1]:[.009,.012,.022,1],iState:[lamps,0,0,0]}))
  for(const name of Object.keys(rows[0]))g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(rows.flatMap(r=>r[name])),rows[0][name].length))
  g.setIndex(new T.BufferAttribute(raw.index,1))
  g.instanceCount=cars.length
  const wide=cars.length>1?Math.max(...cars.map(c=>Math.hypot(c.x,c.z)))+b.hl:0
  g.boundingBox=new T.Box3(new T.Vector3(-b.hw-wide,0,-b.hl-wide),new T.Vector3(b.hw+wide,b.H,b.hl+wide))
  g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
  return new T.Mesh(g,carMaterial(T,{uNight:{value:night}},mobile?null:b.cabin,1))
}

export function* carSteps(T, { max: most, mobile, lot = 0 }) {
  const max = most + lot;
  const meshes = yield load();
  yield;
  const group = new T.Group(), shared = { uNight: { value: 0 }, uSun: { value: new T.Vector3(-.6, .6, .3) } };
  const everywhere = new T.Sphere(new T.Vector3(), 1e6), sets = [];
  const paints = table(PAINT), work = table(WORK), taxi = lin(0xe9a90c), bus = lin(0xdfe1e1);
  function add(data, count, material, name) {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(data.position, 4));
    g.setAttribute('normal', new T.BufferAttribute(data.normal, 4, true));
    g.setAttribute('aKind', new T.BufferAttribute(data.kind, 4, true));
    g.setIndex(new T.BufferAttribute(data.index, 1));
    const buffer = new T.InstancedInterleavedBuffer(new Float32Array(count * STRIDE), STRIDE, 1).setUsage(T.DynamicDrawUsage);
    let at = 0; for (const [key, n] of [['iR', 3], ['iU', 3], ['iB', 3], ['iP', 3], ['iCol', 4], ['iState', 4]]) { g.setAttribute(key, new T.InterleavedBufferAttribute(buffer, n, at)); at += n; }
    g.boundingSphere = everywhere; g.instanceCount = 0;
    const mesh = new T.Mesh(g, material); mesh.name = 'Traffic: ' + name; sparse(mesh); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false;
    group.add(mesh);
    const set = { g, buffer, a: buffer.array, n: 0, max: count }; sets.push(set);
    return set;
  }
  // Level 0 near, 1 middle, 2 far. Phones never use the near bodies. There are few buses, so theirs stay at middle.
  const plain = carMaterial(T, shared), shells = [[], [], [], []], wheels = [], coats = [[], []];
  for (let b = 0; b < BODIES.length; b++) {
    const name = BODIES[b].name, inside = carMaterial(T, shared, BODIES[b].cabin, name === 'van' ? 2 : name === 'suv' || name === 'pickup' ? 1 : 0);
    if (!mobile) { shells[0][b] = add(meshes[name + '_0'], max, inside, name + ' near'); yield; }
    shells[1][b] = add(meshes[name + '_1'], max, mobile ? plain : inside, name + ' middle'); coats[0][b] = inside; coats[1][b] = mobile ? plain : inside;
    yield;
    shells[2][b] = b === BUS && !mobile ? shells[1][b] : add(withWheels(meshes[name + '_2'], meshes.wheel_2, BODIES[b]), max, plain, name + ' far');
    yield;
    if (lot && b !== BUS) { shells[3][b] = add(farShell(BODIES[b]), lot, plain, name + ' farthest'); yield; }
  }
  if (!mobile) wheels[0] = add(meshes.wheel_0, max * 4, plain, 'wheels near');
  wheels[1] = add(meshes.wheel_1, max * 4, plain, 'wheels middle');
  yield;
  // Shadow and light quads.
  const quad = new T.InstancedBufferGeometry(), pool = new T.InstancedBufferGeometry(), corners = [], order = [], spill = [];
  for (let k = 0; k < 7; k++) { corners.push(-1, -1, k, 1, -1, k, 1, 1, k, -1, 1, k); (k === 1 || k === 2 ? spill : order).push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); }
  quad.setAttribute('position', new T.BufferAttribute(new Float32Array(corners), 3)); quad.setIndex(order); pool.setAttribute('position', quad.attributes.position); pool.setIndex(spill);
  const below = new T.InstancedInterleavedBuffer(new Float32Array(max * 20), 20, 1).setUsage(T.DynamicDrawUsage), under = below.array;
  ['iA', 'iF', 'iC', 'iD', 'iE'].forEach((key, i) => { quad.setAttribute(key, new T.InterleavedBufferAttribute(below, 4, i * 4)); pool.setAttribute(key, quad.attributes[key]); });
  pool.boundingSphere = quad.boundingSphere = everywhere; pool.instanceCount = quad.instanceCount = 0;
  const flat = groundMaterial(T, shared); flat.side = T.DoubleSide; flat.userData.cutAt = 'iA.xyz*step(iA.w, 1.5)';
  const ground = new T.Mesh(quad, flat); ground.name = 'Traffic: shadows and lamps'; ground.frustumCulled = false; ground.renderOrder = 2; ground.receiveShadow = true; ground.matrixAutoUpdate = false;
  const spread = groundMaterial(T, shared); spread.side = T.DoubleSide; spread.transparent = false; spread.userData.cutAt = flat.userData.cutAt;
  const pools = new T.Mesh(pool, spread); pools.name = 'Traffic: light on the road'; pools.frustumCulled = false; pools.renderOrder = .9; pools.receiveShadow = true; pools.matrixAutoUpdate = false; pools.visible = false;
  group.add(pools); group.add(ground);

  const none = [], level = new Int8Array(max).fill(-1), since = new Float64Array(max).fill(-1), colour = new Float32Array(max * 3), ball = new T.Sphere();
  const steps = mobile ? [0, 30] : [25, 72], stand = mobile ? [0, 9, 26] : [10, 30, 95];
  function coat(c) {
    const list = KINDS[c.kind].body === 3 ? work : paints; if (c.paint || c.kind === TAXI || c.kind === BUS) return c.paint || (c.kind === TAXI ? taxi : bus);
    let i = 0; while (i < list.length - 1 && list[i][0] < c.tint) i++; return list[i][1];
  }
  // Into set s at its next place: axes r, u, b, place p, then paint and state.
  function put(s, rx, ry, rz, ux, uy, uz, bx, by, bz, x, y, z, i, fade, stop, l, r, type) {
    const a = s.a, o = s.n++ * STRIDE;
    a[o] = rx; a[o + 1] = ry; a[o + 2] = rz; a[o + 3] = ux; a[o + 4] = uy; a[o + 5] = uz; a[o + 6] = bx; a[o + 7] = by; a[o + 8] = bz; a[o + 9] = x; a[o + 10] = y; a[o + 11] = z;
    a[o + 12] = colour[i]; a[o + 13] = colour[i + 1]; a[o + 14] = colour[i + 2]; a[o + 15] = fade; a[o + 16] = stop; a[o + 17] = l; a[o + 18] = r; a[o + 19] = type;
  }
  function dress(c) {
    since[c.id] = c.born; level[c.id] = -1;
    const k = KINDS[c.kind], p = coat(c);
    const shade = c.paint ? 1 : .92 + (c.tint * 97 % 1) * .16;
    for (let i = 0; i < 3; i++) colour[c.id * 3 + i] = p[i] * shade;
  }
  function draw(cars, camera, frustum, clock, sun, parked = none) {
    for (let i = 0; i < sets.length; i++) sets[i].n = 0;
    let shadows = 0; const eye = camera.position;
    for (let i = 0; i < cars.length + parked.length; i++) {
      const c = cars[i] || parked[i - cars.length], id = c.id, k = KINDS[c.kind], b = BODIES[k.body];
      if (since[id] !== c.born) dress(c);
      // Ground frame: forward f (up or down the hill), right r, up u. c.y is the road under the front axle.
      const s = Math.sin(c.h), w = Math.cos(c.h), run = 1 / Math.hypot(1, c.pitch), fx = s * run, fy = c.pitch * run, fz = -w * run;
      const x = c.x + (c.ox || 0), y = c.y - c.pitch * (k.hl - k.nose), z = c.z + (c.oz || 0), tip = c.tip || 0, high = c.high || 0;
      ball.center.set(x, y + 1, z); ball.radius = k.hl + 4;
      if (!frustum.intersectsSphere(ball)) continue;
      let rx = w, ry = 0, rz = s, ux = -s * fy, uy = run, uz = w * fy;   // r x f, with r = (w, 0, s)
      if (tip) { const ct = Math.cos(tip), st = Math.sin(tip), a = ux, b = uy, d = uz; ux = a * ct - w * st; uy = b * ct; uz = d * ct - s * st; rx = w * ct + a * st; ry = b * st; rz = s * ct + d * st; }
      const d = Math.hypot(x - eye.x, y + 1 - eye.y, z - eye.z); let l = level[id];
      l = level[id] = c.lot ? d < stand[0] + (l === 0) ? 0 : d < stand[1] + (l === 1 ? 2 : 0) ? 1 : d < stand[2] + (l === 2 ? 5 : 0) ? 2 : 3 : d < steps[0] - (l === 0 ? -2 : 0) ? 0 : d < steps[1] + (l === 1 || l === 0 ? 5 : 0) || c.torn && d < 110 ? 1 : 2;
      const on = (clock * 1.45 + id * .37) % 1 < .52, left = on && (c.hazard || c.blink < 0) ? 1 : 0, right = on && (c.hazard || c.blink > 0) ? 1 : 0;
      const stop = c.brake ? 1 : 0, type = c.lot ? .02 : c.kind === TAXI ? 1 : c.kind === BUS ? 2 : c.livery || 0, tint = id * 3, fade = c.mode ? c.fade + 2 : c.fade;
      // The body leans and dips on its springs; the wheels stay on the road.
      const p = -c.dive, cp = Math.cos(p), sp = Math.sin(p), cq = Math.cos(c.roll), sq = Math.sin(c.roll);
      const Fx = fx * cp + ux * sp, Fy = fy * cp + uy * sp, Fz = fz * cp + uz * sp, Ux = ux * cp - fx * sp, Uy = uy * cp - fy * sp, Uz = uz * cp - fz * sp;
      const own = c.torn && l < 2 ? c.torn.shell(l) : null;
      put(own || shells[l][k.body], rx * cq + Ux * sq, ry * cq + Uy * sq, rz * cq + Uz * sq, Ux * cq - rx * sq, Uy * cq - ry * sq, Uz * cq - rz * sq, -Fx, -Fy, -Fz, x, y, z, tint, fade, stop, left, right, type);
      if (own) c.torn.hang(put, own.a, tint, fade, type);
      const set = l === 0 ? wheels[0] : l === 1 || k.body === BUS && !mobile ? wheels[1] : null;
      if (set) {
        const size = b.R / WHEEL_R, roll = c.spin / b.R, cr = Math.cos(roll) * size, sr = Math.sin(roll) * size;
        for (let q = 0; q < 4; q++) {
          const side = q & 1 ? 1 : -1, turn = q < 2 ? c.steer : 0, ct = Math.cos(turn), st = Math.sin(turn), ahead = b.hl - (q < 2 ? b.nose : b.nose + b.base);
          const gx = fx * ct + rx * st, gy = fy * ct + ry * st, gz = fz * ct + rz * st, ox = (rx * ct - fx * st) * size * -side, oy = (ry * ct - fy * st) * size * -side, oz = (rz * ct - fz * st) * size * -side;
          put(set, ox, oy, oz, ux * cr + gx * sr, uy * cr + gy * sr, uz * cr + gz * sr, (gx * cr - ux * sr) * side, (gy * cr - uy * sr) * side, (gz * cr - uz * sr) * side,
            x + fx * ahead + rx * side * b.track + ux * b.R, y + fy * ahead + ry * side * b.track + uy * b.R, z + fz * ahead + rz * side * b.track + uz * b.R, tint, fade, stop, 0, 0, type);
        }
      }
      const o = shadows++ * 20;
      under[o] = c.x; under[o + 1] = tip || high ? c.floorY ?? y - high : y; under[o + 2] = z; under[o + 3] = fade; under[o + 4] = fx; under[o + 5] = fy; under[o + 6] = fz; under[o + 7] = sun(c);
      under[o + 8] = k.hl; under[o + 9] = k.hw; under[o + 10] = k.H; under[o + 11] = stop; under[o + 12] = k.lamp[0]; under[o + 13] = k.lamp[1]; under[o + 14] = k.lamp[2]; under[o + 15] = c.lot ? 15 : c.torn ? c.torn.lamps : 0;
      under[o + 16] = b.hl - b.nose; under[o + 17] = b.hl - b.nose - b.base; under[o + 18] = b.track; under[o + 19] = Math.max(0, high) + Math.abs(Math.sin(tip)) * k.hw;
    }
    for (let i = 0; i < sets.length; i++) { const s = sets[i]; s.g.instanceCount = s.n; if (s.n) send(s.buffer, s.n * STRIDE); }
    pool.instanceCount = quad.instanceCount = shadows; pools.visible = shadows > 0 && shared.uNight.value >= .02; if (shadows) send(below, shadows * 20);
  }
  function send(buffer, count) {   // only the part in use goes to the graphics card (three empties the list when it has sent it)
    const part = buffer.part ||= { start: 0, count: 0 }; part.count = count;
    if (!buffer.updateRanges.length) buffer.updateRanges.push(part);
    buffer.needsUpdate = true;
  }
  // Time of day (js/tod.js): lamps, the direction of the shadows and how much darker they are than the sunlit road.
  function tod(cur) {
    const angle = cur.angle * Math.PI / 180;
    shared.uNight.value = cur.car ?? cur.night;
    shared.uSun.value.set(cur.hx, Math.tan(angle), cur.hz).normalize();
  }
  const own = { mobile, raw: (l, b) => meshes[BODIES[b].name + '_' + l], add: (data, l, b, name) => { const s = add(data, 1, coats[l][b], name); s.mesh = group.children[group.children.length - 1]; s.g.name = 'dented'; return s; }, put,
    drop(s) { const i = sets.indexOf(s); if (i >= 0) sets.splice(i, 1); s.mesh.removeFromParent(); s.g.dispose(); }, coat: (l, b) => coats[l][b], colour, UNIT, STRIDE };
  return { group, draw, tod, sets, own, coat, sun: shared.uSun.value };
}
