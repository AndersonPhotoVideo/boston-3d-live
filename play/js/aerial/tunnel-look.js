export const LINING = { ROAD: 0, WALL: 1, ROOF: 2, LAMP: 3, WHITE: 4, YELLOW: 5, OLD: 8, DEAD: 128 };
const LOOP = 240;
const gain = { value: 1 }, daylight = { value: [0, 0, 0] };

export function lining(T) {
  const p = [], lay = [], run = [], tag = [], ix = [];
  return {
    add(kind, corners, lanes = 0) {
      const base = Math.floor(Math.min(...corners.map(c => c.a)) / LOOP) * LOOP, n = p.length / 3;
      for (const { at, a, b = 0, u = [1, 0], l = 0, r = 0, ol = 0, or = 0, dm = 120 } of corners) {
        p.push(...at); lay.push(a - base, b); run.push(u[0] * 32767, u[1] * 32767, l * 2047, r * 2047); tag.push(ol * 255, or * 255, Math.min(120, Math.max(0, dm)) * 2.125, kind + lanes * 16);
      }
      for (let i = 2; i < corners.length; i++) ix.push(n, n + i - 1, n + i);
    },
    get triangles() { return ix.length / 3; },
    geometry() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('lay', new T.Float32BufferAttribute(lay, 2));
      g.setAttribute('run', new T.BufferAttribute(new Int16Array(run), 4, true)); g.setAttribute('tag', new T.BufferAttribute(new Uint8Array(tag.map(Math.round)), 4, true));
      g.setIndex(ix); g.computeBoundingSphere();
      return g;
    },
  };
}

const LOOK = `
float h1(vec2 p){ p = fract(p * vec2(.1031, .11369)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p, float w){
  vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f);
  float a = mod(i.x, w), b = mod(i.x + 1., w);
  return mix(mix(h1(vec2(a, i.y)), h1(vec2(b, i.y)), f.x), mix(h1(vec2(a, i.y + 1.)), h1(vec2(b, i.y + 1.)), f.x), f.y);
}
float ns(vec2 p, vec2 k, vec2 px){
  float q = max(px.x * k.x, px.y * k.y);
  return q > 1.1 ? .5 : mix(vn(p * k, floor(${LOOP}. * k.x + .5)), .5, smoothstep(.08, 1.1, q));
}
float bar(float x, float w, float f){
  f = max(f, 1e-4); float a = x + .5 * f, b = x - .5 * f;
  return clamp((floor(a) + min(fract(a) / w, 1.) - floor(b) - min(fract(b) / w, 1.)) * w / f, 0., 1.);
}
float up(float e, float x, float f){ return clamp((x - e) / f + .5, 0., 1.); }
float slab(float a, float b, float x, float f){ return clamp((min(x + .5 * f, b) - max(x - .5 * f, a)) / f, 0., 1.); }
float bell(float x){ return exp(-x * x); }
vec3 tiles(vec2 q, vec2 px, float H, inout float gloss){
  float h = q.y, cloud = ns(q, vec2(.15, .5), px), blot = ns(q, vec2(1.1, 1.6), px), fine = ns(q, vec2(9., 11.), px);
  float drip = ns(q, vec2(3.5, .22), px) * ns(q, vec2(.45, .3), px);
  float row = floor((h - .95) / .3), seen = 1. - smoothstep(.12, .3, max(px.x * .5, px.y));
  float joint = max(bar((h - .95) / .3 + .035, .07, px.y / .3), bar(q.x / .6 + .015, .03, px.x / .6)), panel = bar(q.x / 4.8 + .004, .008, px.x / 4.8);
  float red = slab(.95, 1.25, h, px.y) + slab(1.55, 1.85, h, px.y);
  vec3 c = mix(vec3(.6, .585, .53), vec3(.19, .056, .04), red);
  c *= 1. + (h1(vec2(mod(floor(q.x / .6), 400.), row)) - .5) * .13 * seen;
  c *= 1. - joint * .55 - panel * .4;
  c *= .8 + .32 * cloud + .14 * (blot - .5);
  c *= 1. - .5 * smoothstep(.22, .5, drip) * smoothstep(1.2, max(H, 1.3), h);
  c = mix(c, vec3(.07, .065, .058), smoothstep(H - 1.3, H, h + (blot - .5) * .7) * .62);
  c = mix(c, vec3(.13, .115, .095), smoothstep(1.9, .95, h + (blot - .5) * .5) * .4);
  vec3 k = vec3(.33, .315, .285) * (.68 + .4 * cloud + .3 * blot + .16 * (fine - .5));
  float scuff = ns(q, vec2(.35, 16.), px);
  k *= 1. - .5 * smoothstep(.62, .85, scuff) * slab(.35, .8, h, .15);
  k *= 1. - .35 * smoothstep(.3, .5, drip);
  k *= mix(1.12, .82, up(.24, h, .06)) + .5 * slab(.88, .95, h, px.y);
  k *= 1. - .6 * bar(q.x / 4.8 + .003, .006, px.x / 4.8);
  k = mix(k, vec3(.02), bar(q.x / 2.4 + .06, .12, px.x / 2.4) * slab(.24, .46, h, px.y));
  float low = up(.95, h, px.y);
  gloss = low * (1. - joint) * .5;
  return mix(k, c, low);
}
float shade(float kind, vec2 q, float H, float l, float r, vec2 open){
  if (kind == 1.) return (1. - .62 * exp(-q.y / .4)) * (1. - .6 * exp(-(H - q.y) / .6));
  if (kind == 0. || kind > 3.) return (1. - .72 * open.x * exp(-max(0., q.y + l) / .8)) * (1. - .72 * open.y * exp(-max(0., r - q.y) / .8));
  return 1.;
}
vec3 concrete(vec2 q, vec2 px, float H, inout float gloss){
  float h = q.y, cloud = ns(q, vec2(.2, .45), px), blot = ns(q, vec2(1.3, 1.1), px), fine = ns(q, vec2(10., 9.), px);
  float run1 = ns(q, vec2(2., .16), px), run2 = ns(q, vec2(7., .3), px), run3 = ns(q, vec2(17., .4), px);
  vec3 c = vec3(.41, .385, .33) * (.55 + .5 * cloud + .28 * blot + .14 * (fine - .5));
  c *= 1. - .34 * smoothstep(.45, .85, run1) * smoothstep(.1, 1.6, h) - .3 * smoothstep(.45, .9, run2) - .2 * smoothstep(.4, .9, run3);
  c = mix(c, vec3(.62, .61, .57), .38 * smoothstep(.72, .92, ns(q + 57., vec2(5., .35), px)) * smoothstep(.35, .7, blot));
  c = mix(c, vec3(.24, .12, .06), .35 * smoothstep(.74, .95, ns(q + 113., vec2(6., .25), px)) * smoothstep(.55, .8, cloud));
  c *= 1. - .62 * bar(q.x / 4.8 + .003, .006, px.x / 4.8);
  c *= 1. - .55 * smoothstep(.7, 0., h + (blot - .5) * .6);
  vec3 kerb = vec3(.36, .33, .28) * (.6 + .7 * blot) * (1. - .5 * bar(q.x / 2.4 + .004, .008, px.x / 2.4));
  c = mix(kerb, c, up(.26, h, px.y)) * (1. - .55 * slab(.24, .3, h, px.y));
  float lip = up(H - .3, h, px.y);
  c = mix(c * (1. - .6 * slab(H - .36, H - .3, h, px.y)), vec3(.34, .325, .29) * (.55 + .6 * blot), lip);
  return c;
}
float beamed(float a, float d, float o){ float s = a * a + d * d + o * o; return o / (s * sqrt(s)); }
float pools(float kind, vec2 q, vec2 px, float H, float l, float r, vec2 open, float old){
  float soft = 1. - smoothstep(.8, 2.4, px.x), a = (fract(q.x / 6.) - .5) * 6., b = 6. - abs(a);
  if (kind == 1.) {
    float d = H - .42 - q.y;
    if (old > .5) { float e = max(d, 0.), n = beamed(a, e, .5) + beamed(b, e, .5); return .34 + mix(.75, min(2.6, 1.9 * n + .5 * exp(-abs(a) * 1.4) * exp(-e * .5)) * smoothstep(-.12, .1, d), soft); }
    float t = H - q.y; return .25 + 9.5 / (9. + t * t) + .13 * soft * (1. - smoothstep(.4, 1.2, px.x)) * cos(q.x * 2.0943951) * exp(-t / 1.2);
  }
  if (kind == 2.) return .75;
  if (old > .5) { float x = q.y + l, y = r - q.y; vec2 n = 5.2 * vec2(beamed(a, x - .3, 2.7) + beamed(b, x - .3, 2.7), beamed(a, y - .3, 2.7) + beamed(b, y - .3, 2.7)); n = mix(vec2(.14), n, open); return .5 + mix(.4, n.x + n.y, soft); }
  float x = q.y + .45 * l, y = q.y - .45 * r; return .75 + 4. / (18. + x * x) + 4. / (18. + y * y);
}
vec3 asphalt(vec2 q, vec2 px, vec2 g, vec2 pg, float l, float r, float lanes, vec2 open, inout float gloss){
  float cloud = ns(g, vec2(.07), pg), blot = ns(g, vec2(.6), pg), grain = ns(g, vec2(7.), pg), grit = ns(g, vec2(31.), pg);
  float eL = q.y + l, eR = r - q.y, lane = eL / max(1., l + r) * lanes, x = fract(lane), keep = smoothstep(0., .9, eL) * smoothstep(0., .9, eR);
  float worn = (bell((x - .26) / .1) + bell((x - .74) / .1)) * keep, oil = bell((x - .5) / .085) * keep * (.35 + .9 * ns(q, vec2(.4, 3.), px));
  vec3 c = vec3(.118, .114, .106) * (.86 + .2 * (cloud - .5) + .1 * (blot - .5) + .22 * (ns(g, vec2(2.3), pg) - .5) + .42 * (grain - .5) + .45 * (grit - .5));
  c *= 1. - .3 * worn - .34 * oil;
  float vein = ns(g + 71., vec2(.35), pg) - .5 + (blot - .5) * .3 + (grain - .5) * .05, near = max(pg.x, pg.y), steep = max(fwidth(vein), 1e-5);
  c *= 1. - .5 * smoothstep(1.3, .4, abs(vein) / steep * near / max(.014, near)) * smoothstep(.12, .24, steep / near) * smoothstep(.55, .7, cloud) * (1. - smoothstep(.012, .04, near));
  c *= 1. - .45 * bar(q.x / 12. + .0015, .003, px.x / 12.);
  float dust = max(open.x * smoothstep(1.1, .1, eL + blot * .5), open.y * smoothstep(1.1, .1, eR + blot * .5));
  c = mix(c, vec3(.15, .135, .11), dust * .5);
  gloss = (.45 + .55 * worn + .5 * oil) * (.5 + blot) * (1. - dust);
  return c;
}
vec3 sheen(vec2 q, vec2 g, vec2 pg, vec2 u, vec3 eye, float H, float l, float r, vec2 open, float gloss, float old){
  vec3 v = normalize(eye); float up = max(v.y, .012); vec2 far = -v.xz / up * H;
  float y = q.y + dot(far, vec2(-u.y, u.x)), glare = pow(1. - v.y, 7.), wide = 1. + .022 * length(far), a = old > .5 ? l : .45 * l, b = old > .5 ? r : .45 * r;
  open = mix(vec2(1.), open, old); float s = (open.x * bell((y + a) / wide) + open.y * bell((y - b) / wide)) / wide;
  return vec3(1., .96, .87) * (.012 + .62 * glare) * (s + .1) * (.2 + .8 * gloss) * (.35 + 1.3 * smoothstep(.25, .75, .6 * ns(g + 31., vec2(.9), pg) + .4 * ns(g, vec2(3.7), pg)));
}
vec3 soffit(vec2 q, vec2 px, vec2 g, vec2 pg, float old){
  float cloud = ns(g, vec2(.23), pg), blot = ns(g, vec2(1.1), pg), fine = ns(g, vec2(4.7), pg), grit = ns(g, vec2(13.), pg);
  float peel = smoothstep(.4, .62, cloud * .36 + blot * .26 + fine * .22 + grit * .16), beam = bar(q.x / 6. + .035, .07, px.x / 6.), edge = bar(q.x / 6. + .045, .01, px.x / 6.) + bar(q.x / 6. - .035, .01, px.x / 6.);
  vec3 a = vec3(.092, .09, .085) * (.7 + .5 * cloud + .2 * blot) * (1. + .35 * beam) * (1. - .55 * edge);
  vec3 b = mix(vec3(.034, .031, .028), vec3(.118, .108, .09), min(1., peel * .85 + beam * .35)) * (.7 + .35 * fine + .25 * grit) * (1. - .5 * edge);
  return mix(a, b, old);
}
vec3 fixture(vec2 q, vec2 px, float H, vec3 c){
  float a = (fract(q.x / 6.) - .5) * 6., d = H - .42 - q.y;
  c = mix(c, vec3(.03), slab(-.24, .24, a, px.x) * slab(-.24, 0., d, px.y));
  return mix(c, vec3(2.6, 2.35, 1.85), slab(-.19, .19, a, px.x) * slab(-.02, .05, d, px.y));
}
uniform vec3 daylight;
vec3 dawn(float kind, float dm){ return daylight * (kind == 2. ? .35 : 1.) * (2.4 * exp(-dm / 5.) + .8 * exp(-dm / 22.)); }
`;

export function tunnelMaterial(T, shift = [0, 0, 1]) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { shift: { value: shift }, gain, daylight },
    vertexShader: `attribute vec2 lay; attribute vec4 run, tag; uniform vec3 shift; varying vec2 vLay, vGround; varying vec4 vRun, vTag; varying vec3 vEye;
void main(){
  vec4 at = modelMatrix * vec4(position, 1.);
  vLay = lay; vRun = run; vTag = tag; vGround = position.xz * vec2(shift.z, 1.) + shift.xy;
  vEye = transpose(mat3(modelMatrix)) * (cameraPosition - at.xyz);
  gl_Position = projectionMatrix * viewMatrix * at;
}`,
    fragmentShader: `uniform float gain; varying vec2 vLay, vGround; varying vec4 vRun, vTag; varying vec3 vEye;
${LOOK}
void main(){
  float code = floor(vTag.w * 255. + .5), dead = step(128., code); code -= 128. * dead;
  float lanes = floor(code / 16.); code -= lanes * 16.;
  float old = step(8., code), kind = code - 8. * old, dm = vTag.z * 120., l = vRun.z * 16.007, r = vRun.w * 16.007, gloss = 0.;
  vec2 q = vLay, px = max(fwidth(q), 1e-4), pg = max(fwidth(vGround), 1e-4); vec3 c;
  if (kind == 3.) c = vec3(2.4, 2.25, 1.85);
  else {
    float H = kind == 1. ? l : old > .5 ? 3.3 : 4.6;
    vec3 lit = vec3(pools(kind, q, px, H, l, r, vTag.xy, old));
    if (kind == 0.) c = asphalt(q, px, vGround, pg, l, r, lanes, vTag.xy, gloss);
    else if (kind == 1.) c = old > .5 ? concrete(q, px, H, gloss) : tiles(q, px, H, gloss);
    else if (kind == 2.) c = soffit(q, px, vGround, pg, old);
    else { float wear = ns(vGround, vec2(3.), pg) * .5 + ns(vGround, vec2(14.), pg) * .5; c = (kind == 5. ? vec3(.5, .33, .07) : vec3(.5, .49, .45)) * (.5 + .75 * smoothstep(.2, .6, wear)); gloss = .5; }
    lit += dawn(kind, dm);
    c *= lit;
    c *= shade(kind, q, H, l, r, vTag.xy);
    if (kind == 1. && old > .5) c = fixture(q, px, H, c);
    if (kind == 0. || kind > 3.) c += sheen(q, vGround, pg, vRun.xy, vEye, H, l, r, vTag.xy, gloss, old);
  }
  c *= gain;
  c *= mix(1., pow(max(0., 1. - dm / 52.), 1.6), dead);
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
}

export const setHour = cur => { gain.value = Math.min(1, (100 / cur.exposure) ** .7); const k = (1 - cur.night) * .8; daylight.value = [0, 1, 2].map(i => k * (.55 * cur.fillSky[i] + .45 * cur.sunHi[i])); };
