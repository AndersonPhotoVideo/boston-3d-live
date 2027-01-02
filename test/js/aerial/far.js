// The far city: everything past the streets around you, to the horizon, in every district, at every height, on phones too.
//   data/far.bin.gz (_tools/far_bake.mjs) holds every building of the mapped districts (outline, height, colours, windows,
//   roof), the heroes and landmarks, the Zakim, plain blocks beyond the maps, the coast, parks, trees and lamps, once, in
//   shared metres (maps.js out()). enter(key) turns the whole layer into the frame of the district on screen.
// It stands behind the real thing: the same walls in the same places, set a little deeper, so the detailed buildings and the
// neighbour shells (stitch.js) always win and nothing jumps when they come or go. What the district on screen draws itself
// is left out near the eye (`show` below).
// Depth: reserve() keeps the last tenth of the depth buffer for things past the camera's far plane, so the far city reaches
// 14 km and the precision near the eye does not change. light.js composite() divides by DEPTH to get the old depth back.
// Haze: only here, from HAZE_FROM metres on, for the far city and (the veil) for ground that far away. Nearer ground is not
// drawn over at all.
import { growTree, foliageAtlas } from '../canopy.js';
import { NEW_CITY } from '../which-city.js';
import { treeCards, CARD_V, CARD_F } from '../tree-cards.js';
import { SURF_U } from '../surfaces.js';
import { atmosphere, DEPTH } from '../light.js';
import { MAPS, KEYS, convert, margin, out } from './maps.js';
import { mixOf } from '../seam.js';
import { farShade, SHADE } from './far-shade.js';

const HAZE_FROM = 450, END = 10400, AWAY = 'gl_Position = vec4(2., 2., 2., 1.)';

// The near scene keeps the first DEPTH of the depth range.
export function reserve(camera) {
  const plain = camera.updateProjectionMatrix;
  camera.updateProjectionMatrix = function () {
    plain.call(this);
    const e = this.projectionMatrix.elements;
    e[10] = DEPTH * e[10] + 1 - DEPTH; e[14] *= DEPTH;
    this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  };
  camera.updateProjectionMatrix();
}

// For near things spread over the whole map (highways.js): stop at the camera's far plane, as everything did before reserve().
export function stopAtFar(root) {
  root.traverse(o => {
    const m = o.material; if (!m || m.userData.stops) return;
    const compile = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.userData.stops = true;
    m.onBeforeCompile = function (sh, r) { compile.call(this, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n if (gl_Position.z > ${(2 * DEPTH - 1).toFixed(2)} * gl_Position.w) gl_Position.z = 1.2 * gl_Position.w;`); };
    m.customProgramCacheKey = () => key + '-stop';
  });
}
// Depth as the near scene has it (a little deeper by `push`), and past its far plane a range of its own, in even steps.
const DEEP = `
float farDepth(float w){ return ${(DEPTH + .0005).toFixed(4)} + ${(1 - DEPTH - .0015).toFixed(4)} * min(1., (w - farLimit) / 14000.); }
`;
export const VERT = `
uniform float farLimit;
${DEEP}
void setDepth(inout vec4 p, float push){
  float w = p.w, b = w + push * (.5 + w * w * 1.5e-6);
  if (w < .5) return;
  p.z = b < farLimit ? (projectionMatrix[3][2] - projectionMatrix[2][2] * b) / b * w : (2. * farDepth(b) - 1.) * w;
}
`;
export const COMMON = atmosphere + (NEW_CITY ? SHADE : '') + `
uniform vec3 sunCol, hemiSky, hemiGround, uHazeCol;
uniform float uHaze, uHazeSlow, uNight, uLate, uSkyGlow, farLimit, farHaze;
uniform vec4 farFlood[8]; uniform vec3 farFloodCol[8];
float hash1(vec2 p){ vec3 a = fract(p.xyx * .1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
// How much of what is r metres away the air hides, and what it puts there: the sky just over the horizon.
float hazeAt(float r){ return max(1. - exp(-max(0., r - ${HAZE_FROM}.) * farHaze), smoothstep(${END - 3200}., ${END}., r)); }
vec3 hazeSky(vec3 d){ return atmosphere(normalize(vec3(d.x, 0., d.z)), 0.); }
vec3 hazed(vec3 c, vec3 w){
  vec3 d = w - cameraPosition; float r = length(d), z = 1. / gl_FragCoord.w;
  // Past the far plane composite() cannot see the distance: the evening and night air it adds goes on here.
  if (z > farLimit) c = mix(c, uHazeCol, 1. - exp(-(450. + (z - 450.) * uHazeSlow) * uHaze));
  return mix(c, hazeSky(d), hazeAt(r));
}
vec3 lightOn(vec3 n, vec3 w){
  ${NEW_CITY ? 'vec2 shade = farLight(n, w);' : 'const vec2 shade = vec2(1.);'}
  vec3 e = sunCol * max(dot(n, sunset), 0.) * shade.x + mix(hemiGround, hemiSky, n.y * .5 + .5) * shade.y;
  if (uNight > 0.) for (int i = 0; i < 8; i++) {
    float r = farFlood[i].w; vec3 d = w - farFlood[i].xyz; float l = length(d);
    if (l < r) { float k = 1. - smoothstep(0., r, l); e += farFloodCol[i] * (uNight * k * k * (.3 + .7 * clamp(dot(n, d / max(l, .01)), 0., 1.))); }
  }
  return e / 3.14159265;
}
`;
// Windows as facade.js lays them out (an exact average over the pixel), without the rooms behind them. At night single
// windows give way to groups of windows as they shrink below a pixel, so a tower a mile off still sparkles.
const FACE_VARY = `
flat varying vec4 vCell, vGlaze; flat varying vec3 vMisc, vColour, vNormal0; flat varying vec2 vMake;
varying vec2 vAt; varying vec3 vWorld;
`;
const FACE = COMMON + FACE_VARY + `
uniform sampler2D uMineral; varying vec2 vGrain;
vec3 finish(int k){
  vec3 c = vColour;
  if (k == 1) {
    float age = texture2D(uMineral, vGrain * .0073 + vec2(.31, .79)).r;
    c = mix(c, vec3(dot(c, vec3(.25, .65, .10))), .3 + age * .27) * mix(vec3(.73, .79, .87), vec3(1.17, 1.23, 1.31), age);
    vec2 b = vAt / (${SURF_U.uBrickScale.value.toFixed(4)} * vec2(.2032, .0677)); float row = floor(b.y); b.x += .5 * mod(row, 2.);
    vec2 w = fwidth(vAt / (${SURF_U.uBrickScale.value.toFixed(4)} * vec2(.2032, .0677))), j = smoothstep(.5 - vec2(.03, .08) / ${SURF_U.uBrickScale.value.toFixed(4)} - w * .5, .5 - vec2(.03, .08) / ${SURF_U.uBrickScale.value.toFixed(4)} + w * .5, abs(fract(b) - .5));
    float show = 1. - smoothstep(.35, .9, max(w.x, w.y)), tone = hash1(vec2(floor(b.x), row));
    c = mix(mix(c * .96, vec3(.268, .25, .238), .17), mix(c * mix(vec3(.64, .54, .55), vec3(1.27, 1.4, 1.53), tone), vec3(.26, .22, .18), max(j.x, j.y)), show);
  } else if (k == 2) {
    vec2 b = vAt / vec2(1., .43); float row = floor(b.y); b.x += .5 * mod(row, 2.);
    vec2 w = fwidth(vAt / vec2(1., .43)), j = smoothstep(vec2(.49, .475) - w * .5, vec2(.49, .475) + w * .5, abs(fract(b) - .5));
    float show = 1. - smoothstep(.35, .9, max(w.x, w.y));
    c = mix(c, vec3(dot(c, vec3(.25, .65, .10))), .3) * (.62 + .3 * texture2D(uMineral, vGrain * .021).r);
    c *= mix(1., (.86 + .26 * hash1(vec2(floor(b.x), row))) * (1. - .4 * max(j.x, j.y)), show);
  } else if (k == 3) c *= .9;
  return c;
}
vec3 shopAt(float fine, vec3 trim, out float lit){
  lit = 0.;
  float w = max(3.6, vCell.x * 2.), x = vAt.x / w, id = floor(x), h = hash1(vec2(id, vMisc.x + 3.1)), side = abs(fract(x) - .5) * w;
  vec3 paint = mix(mix(vec3(.05, .09, .07), vec3(.12, .03, .03), step(.4, h)), vec3(.03, .045, .09), step(.7, h));
  if (vAt.y > 3.1) return mix(trim, paint, smoothstep(3.1, 3.1 + fine, vAt.y) * (1. - smoothstep(3.7 - fine, 3.7, vAt.y)));
  float bar = smoothstep(.04 + fine, .04, abs(fract(side / 1.15) - .5) * 1.15) + smoothstep(.05 + fine, .05, abs(vAt.y - 2.45));
  vec3 room = mix(vec3(.07, .075, .075), vec3(.2, .17, .12), hash1(vec2(id, 7.7))) * mix(.5, 1.25, smoothstep(.4, 2.6, vAt.y)) * (.88 + .24 * hash1(floor(vAt * vec2(2.1, 2.6))));
  float frame = min(1., bar) * (1. - smoothstep(.1, .5, fine));
  room = mix(room, paint * 1.3, frame);
  float pier = smoothstep(w * .5 - .32 - fine, w * .5 - .32 + fine, side), base = 1. - smoothstep(.45 - fine, .45 + fine, vAt.y);
  lit = (1. - frame) * (1. - max(pier, base));
  float shut = .15 + .95 * fract(h * 53.7 + .41);
  lit *= 1. - .86 * smoothstep(shut, shut + .04, uLate);
  return mix(room, paint, max(pier, base));
}
vec3 litWindows(vec2 q, vec2 px){
  float seed = vMisc.x, bs = hash1(vec2(seed, .37)), tall = smoothstep(22., 60., vWorld.y);
  float l = max(0., log2(max(px.x, px.y) * 2.2)), f = fract(l); l -= f;
  vec2 a = floor(q * exp2(-l)), b = floor(q * exp2(-l - 1.));
  float glass = vGlaze.a, shop = 1. - smoothstep(3.2, 6., vWorld.y);
  float occ = mix(.32, .66, bs) * (1. - .45 * smoothstep(.45, .9, glass)); occ = mix(occ, .9, shop);
  float ha = hash1(a + seed * 3.7 + l * 5.), hb = hash1(b + seed * 3.7 + (l + 1.) * 5.);
  // One window is on or off; a group of them is brighter or dimmer.
  float on = mix(mix(step(1. - occ, ha), occ * (.15 + 2.6 * ha * ha), min(1., l + f)), occ * (.15 + 2.6 * hb * hb), f);
  float office = clamp(smoothstep(.12, .5, glass) * .7 + tall * .6 + (bs - .5) * .4, 0., 1.);
  vec3 lamp = mix(mix(vec3(1., .58, .27), vec3(1., .77, .5), hash1(vec2(seed, 5.1))), vec3(.86, .94, 1.), office);
  lamp = mix(lamp, vec3(1., .82, .58), shop);
  lamp = mix(lamp, vec3(1., .76, .45), .6 * smoothstep(500., 1800., distance(vWorld, cameraPosition)));      // a skyline glows warmer than a window close by
  float shut = .3 + .75 * hash1(vec2(seed, 8.3));
  float close = (1. - shop) * (1. - smoothstep(350., 1100., distance(vWorld, cameraPosition)));
  lamp = mix(lamp, mix(vec3(1., .6, .29), vec3(1., .8, .56), office), close * .8);
  return lamp * (.62 - .25 * office) * (1. - .45 * close) * (1. + .9 * shop) * on * (1. - .82 * shop * smoothstep(shut, shut + .04, uLate));
}
vec3 face(){
  vec3 n = normalize(vNormal0), v = normalize(cameraPosition - vWorld), e = lightOn(n, vWorld);
  int make = int(vMake.x + .5), fin = make & 3; bool shop = (make & 4) > 0 && vAt.y < 3.8; float street = make > 0 ? mix(.56, .94, smoothstep(0., 20., vWorld.y)) : mix(.74, 1., smoothstep(0., 14., vWorld.y));
  float much = ${NEW_CITY ? 'farness(vWorld)' : '0.'};
  vec3 own = finish(fin) * mix(1., .8 + .4 * hash1(vec2(vMisc.x, 2.9)), much), trim = vec3(1., .95, .84) * (.2 + .16 * float(make >> 4 & 3));
  float fine = max(fwidth(vAt.x), fwidth(vAt.y)), close = 1. - smoothstep(.12, .5, fine);
  if ((make & 8) > 0) { float down = vMake.y - vAt.y; own = mix(own, trim * mix(.45, 1., smoothstep(.62, .5, down)), 1. - smoothstep(.62 - fine, .62 + fine, down)); }
  vec3 c = own * e * street;
  if (shop) { float lit; vec3 s = shopAt(fine, trim, lit); c = s * e * street + s * vec3(1.5, 1.27, .95) * uNight * lit; }
  else if (min(vCell.x, vCell.y) > .01) {
    vec2 q = (vAt - vec2(0., float(make >> 6) * .4)) / vCell.xy, px = max(fwidth(q), vec2(1e-5)), hw = vCell.zw * .5, a = q - px * .5, b = q + px * .5;
    vec2 A = floor(a) * 2. * hw + clamp(fract(a) - .5 + hw, vec2(0.), 2. * hw), B = floor(b) * 2. * hw + clamp(fract(b) - .5 + hw, vec2(0.), 2. * hw);
    vec2 cover = clamp((B - A) / px, 0., 1.); float pane = cover.x * cover.y, near = 1. - smoothstep(.1, .42, max(px.x, px.y));
    float refl = vGlaze.a, h = hash1(floor(q) + vMisc.x * 7.31);
    vec3 r = reflect(-v, n), tint = mix(vGlaze.rgb, sqrt(vGlaze.rgb), refl * .75) * mix(1., .78 + .44 * h, near);
    float fres = .04 + .96 * pow(1. - clamp(dot(n, v), 0., 1.), 5.), edge = .02 + .13 * hash1(vec2(floor(atan(r.z, r.x) * 15.), 4.7));
    vec3 sky = atmosphere(r, .12) * mix(1., mix(.6, 1., smoothstep(edge - .02, edge + .05, r.y)), .9);
    if (much > 0.) {
      vec2 g = vec2(dot(vWorld.xz, vec2(-n.z, n.x)), vWorld.y);
      float cloud = texture2D(uMineral, g * vec2(.0019, .0031)).r * .65 + texture2D(uMineral, g * vec2(.0067, .0093)).r * .35;
      float lot = floor(g.x / 27.), top = mix(14., 62., hash1(vec2(lot, 4.3)));
      vec3 held = sky * mix(.68, 1.5, smoothstep(.3, .7, cloud));
      held = mix(held, sky * mix(vec3(.3, .31, .34), vec3(.62, .58, .52), hash1(vec2(lot, 8.1))), .6 * (1. - smoothstep(top - 3., top + 3., g.y)));
      sky = mix(sky, held, much * .85);
    }
    vec3 glass = tint * (1. - .92 * refl) * e * .8 + sky * mix(vec3(fres), mix(tint, vec3(1.), fres), .92 * refl);
    glass += vec3(1., .83, .61) * pow(clamp(dot(r, sunset), 0., 1.), 260.) * refl * 1.4 * (1. - uNight);
    if (make > 3) {
      vec2 l = (fract(q) - .5) * vCell.xy, o = abs(l) - hw * vCell.xy;
      float over = step(o.x, .1) * step(0., o.y) * (l.y > 0. ? step(o.y, .21) : step(o.y, .12));
      c = mix(c, trim * e * street, over * close * (1. - pane));
      glass = mix(glass, trim * e * .8, close * (1. - smoothstep(.03, .03 + fine, abs(l.y))) * .7);
    }
    c = mix(c, glass, pane);
    if (uNight > 0.) c += litWindows(q, px) * uNight * pane * (1. + .35 * much);
    float high = ${NEW_CITY ? 'smoothstep(farOwn * 1.7, farOwn * 2.6, distance(vWorld.xz, farFrom.xz))' : '0.'};
    if (high > 0. && vMake.y > 55.) {
      float from = vMake.y - vAt.y, middle = abs(vAt.y - vMake.y * mix(.42, .6, hash1(vec2(vMisc.x, 6.1)))), soft = max(fine, .3);
      float crown = smoothstep(1. - soft, 1. + soft, from) * (1. - smoothstep(6. - soft, 6. + soft, from)), plant = 1. - smoothstep(2. - soft, 2. + soft, middle);
      float pick = hash1(vec2(vMisc.x, 9.7));
      c = mix(c, own * e * .34, high * max(crown * .75, plant * .55));
      c += mix(vec3(1., .72, .42), vec3(.55, .75, 1.), step(.82, pick)) * (uNight * high * crown * step(.55, pick) * .22);
    }
  }
  return c;
}
void main(){ gl_FragColor = vec4(hazed(face(), vWorld), 1.); }
`;

const WALL = VERT + FACE_VARY + `varying vec2 vGrain;
attribute vec4 span; attribute vec2 rise; attribute vec4 look, cell, glaze, deep;
uniform vec4 show[32]; uniform float ownFrom;
void main(){
  vec2 a = span.xy * .125, b = span.zw * .125; float y0 = rise.x * .01, y1 = rise.y * .01, L = distance(a, b);
  int s = int(look.a * 255. + .5); float mode = show[s / 4][s % 4];
  vec3 mid = (modelMatrix * vec4((a.x + b.x) * .5, y1, (a.y + b.y) * .5, 1.)).xyz;
  float d = distance(mid.xz, cameraPosition.xz);
  if (mode > 1.5 || mode > .5 && d < ownFrom || max(L, y1 - y0) < d * .0007 || d > ${END}.) { ${AWAY}; return; }
  vec4 w = modelMatrix * vec4(mix(a.x, b.x, position.x), mix(y0, y1, position.y), mix(a.y, b.y, position.x), 1.);
  vWorld = w.xyz; vNormal0 = mat3(modelMatrix) * vec3(a.y - b.y, 0., b.x - a.x);
  vAt = vec2(position.x * L, position.y * (y1 - y0)); vMake = vec2(deep.w * 255., y1 - y0); vGrain = vec2(mix(a.x + a.y, b.x + b.y, position.x), vWorld.y);
  vCell = vec4(cell.xy * 255. / 20., cell.zw); vGlaze = glaze; vMisc = vec3(deep.y * 255., deep.x * 255., deep.z); vColour = look.rgb;
  gl_Position = projectionMatrix * viewMatrix * w; setDepth(gl_Position, 1.);
}`;
// Past the maps: plain blocks with the same windows. The corner of a unit box, turned and stretched.
const BLOCK = VERT + FACE_VARY + `varying vec2 vGrain;
attribute vec2 at; attribute vec4 size;
void main(){
  vec3 m = (modelMatrix * vec4(at.x, 0., at.y, 1.)).xyz; float d = distance(m.xz, cameraPosition.xz), h = size.z * 255.;
  if (h < d * .0012 || d > ${END}.) { ${AWAY}; return; }
  float t = size.w * 3.14159265, c = cos(t), s = sin(t), seed = fract(dot(at, vec2(.285, .721)));
  vec2 p = position.xz * size.xy * 255., n = normal.xz;
  vec4 w = modelMatrix * vec4(at.x + c * p.x - s * p.y, position.y * h, at.y + s * p.x + c * p.y, 1.);
  vWorld = w.xyz; vNormal0 = mat3(modelMatrix) * vec3(c * n.x - s * n.y, normal.y, s * n.x + c * n.y);
  float big = step(26., h), pick = floor(seed * 6.);
  vColour = normal.y > .5 ? mix(vec3(.09, .085, .08), vec3(.3, .29, .28), fract(seed * 9.1)) : pick < 1. ? vec3(.167, .108, .1) : pick < 2. ? vec3(.366, .332, .279)
    : pick < 3. ? vec3(.19, .128, .116) : pick < 4. ? vec3(.456, .418, .352) : pick < 5. ? vec3(.275, .254, .223) : vec3(.139, .088, .081);
  vAt = vec2(dot(p, vec2(abs(n.y), abs(n.x))), vWorld.y); vMake = vec2(0.); vGrain = vAt;
  vCell = normal.y > .5 ? vec4(0.) : mix(vec4(2.6, 3.4, .42, .55), vec4(3., 3.6, .6, .55), big);
  vGlaze = vec4(.027, .039, .051, .25); vMisc = vec3(floor(seed * 97.), 0., 0.);
  gl_Position = projectionMatrix * viewMatrix * w; setDepth(gl_Position, 1.);
}`;
const SOLID_V = VERT + `
attribute vec4 at, turn, look;
uniform vec4 show[32]; uniform float ownFrom;
varying vec3 vWorld, vNormal0, vColour; varying float vKind, vOwn;
void main(){
  int s = int(at.w + .5); float mode = show[s / 4][s % 4];
  vec4 w = modelMatrix * vec4(at.x * .125, at.y / 64., at.z * .125, 1.);
  if (mode > 1.5) { ${AWAY}; return; }
  vOwn = mode > .5 ? ownFrom : 0.;
  vWorld = w.xyz; vNormal0 = mat3(modelMatrix) * turn.xyz; vColour = look.rgb; vKind = look.a;
  gl_Position = projectionMatrix * viewMatrix * w; setDepth(gl_Position, 1.);
}`;
const SOLID_F = COMMON + `
varying vec3 vWorld, vNormal0, vColour; varying float vKind, vOwn;
void main(){
  if (distance(vWorld.xz, cameraPosition.xz) < vOwn) discard;      // by the pixel: long pieces reach across the line
  if (vKind > .05 && vKind < .2 && dot(vNormal0, cameraPosition - vWorld) < 0.) discard;
  vec3 n = normalize(vNormal0), c = vColour * lightOn(n, vWorld);
  if (vKind > .9) c = c * .35 + vColour * atmosphere(reflect(normalize(vWorld - cameraPosition), n), .35) * .75;      // metal
  else if (vKind > .3) c += vec3(.03, .10, .30) * uNight;                                                             // the Zakim's stays
  gl_FragColor = vec4(hazed(c, vWorld), 1.);
}`;
const AMONG = `uniform vec4 cutBox, cutMate[2];
bool among(vec2 q){
  bool a = all(greaterThan(q, cutBox.xy)) && all(lessThan(q, cutBox.zw));
  for (int i = 0; i < 2; i++) a = a || all(greaterThan(q, cutMate[i].xy)) && all(lessThan(q, cutMate[i].zw));
  return a;
}`;
// Trees: one upright card each, turned to the eye, with the street tree's own crown on it and a round crown's light.
const TREE_V = VERT + `
attribute vec2 at; attribute vec4 look; attribute float up, number;
uniform float ownFrom2; uniform vec2 ownRange;
${AMONG}
varying vec2 vAt; varying vec3 vWorld, vSide, vTint; varying float vSlot, vShare;
void main(){
  vec3 o = (modelMatrix * vec4(at.x / 6., up * 25.5, at.y / 6., 1.)).xyz; vec2 f = o.xz - cameraPosition.xz; float d = length(f), id = number;
  vec2 q = at / 6.;                                                        // a neighbour's tree on this district's ground counts as its own
  bool own = id >= ownRange.x && id < ownRange.y || among(q);
  if (own && d < ownFrom2 || d > 3600.) { ${AWAY}; return; }
  float size = look.x * 2.55; vSide = vec3(-f.y, 0., f.x) / max(d, .01);
  vShare = own ? clamp((d - ownFrom2) / (ownFrom2 * .25), 0., 1.) : 1.;
  vWorld = o + vSide * position.x * 8.5 * size + vec3(0., (position.y * 17. - .2) * size, 0.);
  vAt = vec2(position.x * .5 + .5, position.y); vSlot = look.y * 255.; vTint = vec3(look.z, look.w, look.z) * 255. / 180.;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.); setDepth(gl_Position, 1.);
}`;
const TREE_F = COMMON + `
uniform sampler2D crowns;
varying vec2 vAt; varying vec3 vWorld, vSide, vTint; varying float vSlot, vShare;
void main(){
  if (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) >= vShare) discard;
  vec4 t = texture2D(crowns, vec2((vSlot + clamp(vAt.x, .01, .99)) / 4., vAt.y));
  if (t.a < .42) discard;
  vec2 p = vec2((vAt.x * 2. - 1.) * 1.3077, (vAt.y * 1.3077 - .62) * 2.4);
  vec3 back = normalize(vec3(vSide.z, 0., -vSide.x)), n = normalize(vSide * p.x + vec3(0., p.y + .45, 0.) + back * .55);
  gl_FragColor = vec4(hazed(t.rgb / max(t.a, .05) * vTint * lightOn(n, vWorld) * (1.05 - .6 * uNight), vWorld), 1.);
}`;
const CARDS_V = VERT + CARD_V + `
attribute vec2 at; attribute vec4 look; attribute float up, number;
uniform float ownFrom2; uniform vec2 ownRange;
${AMONG}
varying vec3 vWorld, vNormal0, vTint; varying float vShare;
void main(){
  vec3 o = (modelMatrix * vec4(at.x / 6., up * 25.5, at.y / 6., 1.)).xyz; float d = distance(o.xz, cameraPosition.xz), id = number;
  bool own = id >= ownRange.x && id < ownRange.y || among(at / 6.);
  if (own && d < ownFrom2 || d > 3600.) { ${AWAY}; return; }
  float size = look.x * 2.55, a = fract(id * .618034) * 6.2831853, s = sin(a), c = cos(a), kind = floor(look.y * 255. + .5);
  mat3 turn = mat3(c, 0., -s, 0., 1., 0., s, 0., c); vec3 toEye, p = treeCard((cameraPosition - o) * turn / size, position.xy, kind, false, toEye);
  vec4 tree = treeSize[int(kind)];
  vShare = own ? clamp((d - ownFrom2) / (ownFrom2 * .25), 0., 1.) : 1.;
  vNormal0 = turn * ((p - vec3(0., tree.y, 0.)) / tree.w + toEye * .55 + vec3(0., .45, 0.));
  vWorld = o + turn * p * size; vTint = vec3(look.z, look.w, look.z) * 255. / 180.;
  gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.); setDepth(gl_Position, 1.);
}`;
const CARDS_F = COMMON + CARD_F + `
varying vec3 vWorld, vNormal0, vTint; varying float vShare;
void main(){
  if (fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) >= vShare) discard;
  vec4 t = treePixel();
  gl_FragColor = vec4(hazed(t.rgb * vTint * lightOn(normalize(vNormal0), vWorld) * (1.05 - .6 * uNight), vWorld), 1.);
}`;
const LAMP_V = VERT + `
attribute vec2 at; attribute float up; uniform float lampFrom, pixels; uniform vec2 ownRange; varying float vGlow; varying vec3 vWorld;
${AMONG}
void main(){
  vec4 w = modelMatrix * vec4(at.x / 6., 4.3 + up * 25.5, at.y / 6., 1.); float d = distance(w.xyz, cameraPosition), id = float(gl_VertexID);
  gl_PointSize = 1.; ${AWAY}; vGlow = 0.; vWorld = w.xyz;
  bool own = id >= ownRange.x && id < ownRange.y || among(at / 6.);     // a neighbour's list reaches in here too
  if (own && d < lampFrom || d > 5200.) return;
  gl_Position = projectionMatrix * viewMatrix * w; setDepth(gl_Position, .2);
  float s = 1.7 * pixels / gl_Position.w; gl_PointSize = clamp(s, 2., 24.); vGlow = min(1., s * s / 4. + .16);
}`;
const LAMP_F = COMMON + `
varying float vGlow; varying vec3 vWorld;
void main(){
  float k = max(0., 1. - length(gl_PointCoord - .5) * 2.);
  gl_FragColor = vec4(vec3(1., .66, .34) * (3.4 * uNight * vGlow * k * k * (1. - hazeAt(distance(vWorld, cameraPosition)) * .7)), 1.);
}`;
// Flat ground outside the district on screen: the last of the land, parks, water and islands.
const FLAT_V = VERT + `
uniform float level; attribute vec2 at; varying vec3 vWorld; varying vec2 vShared, vInSight;
void main(){ vShared = at; vWorld = (modelMatrix * vec4(at.x, 0., at.y, 1.)).xyz; vWorld.y = level; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.); setDepth(gl_Position, 0.);
  float over = max(.85, cameraPosition.y - level); vInSight = vec2(-projectionMatrix[2][2], projectionMatrix[3][2] * over / ((over - .75) * .5)); }`;
const CUT = `
uniform vec4 cutBox; uniform float picture, sea, lift;
varying vec2 vShared, vInSight;
void inSight(){ gl_FragDepth = min(.99999, (vInSight.x + vInSight.y * gl_FragCoord.w) * .5 + .5); }
bool mine(){ return all(greaterThan(vShared, cutBox.xy)) && all(lessThan(vShared, cutBox.zw)); }
// The drawn picture of roads and coast (world.js) covers the middle once you are up in the air.
float rim(vec3 w){ return smoothstep(.40, .435, length(w.xz) / picture); }
`;
// Its inner edge lies HAZE_FROM from the eye, not from the spot below it, or from high up the haze starts with a step.
const VEIL_V = 'varying vec3 vWorld; void main(){ vec2 q = position.xz; if (dot(q, q) < ' + (HAZE_FROM + 1) ** 2 + '.) q *= sqrt(max(1., ' + HAZE_FROM ** 2 + '. - cameraPosition.y * cameraPosition.y)) / ' + HAZE_FROM + '.; vWorld = vec3(cameraPosition.x + q.x, .3, cameraPosition.z + q.y); gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.); }';
const QUAD = [0, 1, 2, 0, 2, 3];

export function createFar(T, scene, { mobile, light, post, renderer }) {
  const root = new T.Group();
  root.name = 'Far city';
  scene.add(root);
  const url = new URL('../../data/far.bin.gz', import.meta.url);
  let state = 'idle', job, head, current = null;
  const flood = Array.from({ length: 8 }, () => new T.Vector4()), floodCol = Array.from({ length: 8 }, () => new T.Vector3());
  // Floodlit by night wherever you see them from (walk.js floodlit() lights them in their own district).
  const FLOODS = [['backbay', 184, 20, 76, 62, [1, .8, .5], 20], ['backbay', 183, 205, 171, 105, [.5, .68, 1], 10], ['backbay', -462, 196, 213, 105, [1, .84, .58], 10], ['backbay', 331, 130, 156, 80, [.5, .65, 1], 7],
    ['zakim', -73, 70, -86, 130, [.12, .4, 1], 22], ['zakim', 73, 64, 86, 130, [.12, .4, 1], 22],
    ['common', 136.9, 26, -312.4, 95, [1, .78, .42], 24], ['common', 285.3, 46, -147.4, 30, [1, .88, .68], 6]];
  const u = { ...light.uniforms, uMineral: SURF_U.uMineral, uNight: SURF_U.uNight, uLate: SURF_U.uLate, uSkyGlow: SURF_U.uSkyGlow, uHaze: post.uniforms.uHaze, uHazeCol: post.uniforms.uHazeCol, uHazeSlow: post.uniforms.uHazeSlow,
    sunCol: { value: new T.Vector3() }, hemiSky: { value: new T.Vector3() }, hemiGround: { value: new T.Vector3() }, farLimit: { value: 2250 }, farHaze: { value: 1 / 9000 },
    farFlood: { value: flood }, farFloodCol: { value: floodCol }, show: { value: Array.from({ length: 32 }, () => new T.Vector4()) }, ownFrom: { value: 400 }, ownFrom2: { value: 450 }, lampFrom: { value: 120 },
    ownRange: { value: new T.Vector2() }, pixels: { value: 900 }, crowns: { value: null }, cutBox: { value: new T.Vector4() }, cutMate: { value: [new T.Vector4(), new T.Vector4()] }, picture: { value: mobile ? 7800 : 21600 }, sea: { value: 0 }, lift: { value: 0 }, level: { value: 0 } };
  const shade = NEW_CITY ? farShade(T) : null;
  if (shade) Object.assign(u, shade.uniforms);
  const lampU = { ...u, ownRange: { value: new T.Vector2() } };
  const shader = (vertexShader, fragmentShader, more = {}, uniforms = u) => new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...more });
  const mirror = new T.Group();     // the same far shore for the reflection in the river (waterfront.js)
  const parts = { walls: [], solids: [], blocks: [], flats: [], trees: [], lamps: null };

  // A phone gives its own copy of the numbers back once the graphics card has them.
  const freed = g => { if (mobile) for (const a of [...Object.values(g.attributes), g.index]) (a?.isInterleavedBufferAttribute ? a.data : a)?.onUpload(function () { this.array = null; }); return g; };
  const bounded = (g, [a0, b0, c0, d0, h, slide = 0]) => { const a = a0 + slide, b = b0 - slide, c = c0 + slide, d = d0 - slide; g.boundingSphere = new T.Sphere(new T.Vector3((a + c) / 2, h / 2, (b + d) / 2), Math.hypot(c - a, d - b, h) / 2 + 2); g.boundingBox = new T.Box3(new T.Vector3(a, 0, b), new T.Vector3(c, h, d)); return g; };
  const inst = (a, size, unit = false) => new T.InstancedBufferAttribute(a, size, unit);
  const pick = (a, size, list) => { const o = new a.constructor(list.length * size); for (let i = 0; i < list.length; i++) for (let j = 0, k = list[i] * size; j < size; j++) o[i * size + j] = a[k + j]; return o; };
  function clumps(boxes, most) {
    const done = [], n = boxes.length / 6, left = [Float64Array.from({ length: n }, (_, i) => i)];
    while (left.length) {
      const list = left.pop(), b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
      for (const i of list) for (let j = 0; j < 3; j++) { b[j] = Math.min(b[j], boxes[i * 6 + j]); b[j + 3] = Math.max(b[j + 3], boxes[i * 6 + j + 3]); }
      if (list.length <= most) { done.push({ list: Uint32Array.from(list).sort(), box: b }); continue; }
      const axis = b[3] - b[0] > b[5] - b[2] ? 0 : 2, keys = list.map(i => Math.round((boxes[i * 6 + axis] + boxes[i * 6 + axis + 3]) * 8 + 262144) * 1048576 + i).sort(), half = keys.length >> 1;
      for (let i = 0; i < keys.length; i++) keys[i] %= 1048576;
      left.push(keys.slice(half), keys.slice(0, half));
    }
    return done;
  }
  const within = (g, [a, b, c, d, e, f]) => { g.boundingBox = new T.Box3(new T.Vector3(a, b, c), new T.Vector3(d, e, f)); g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere()); return g; };
  function add(list, g, m, order = 0) { g.boundingSphere ??= new T.Sphere(new T.Vector3(), 6e4); const o = new T.Mesh(freed(g), m); o.renderOrder = order; list?.push(o); root.add(o); return o; }
  const rest = () => new Promise(requestAnimationFrame);

  async function build() {
    const r = await fetch(url);
    if (!r.ok) throw new Error('Could not load data/far.bin.gz');
    const bytes = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(bytes).getUint32(0, true);
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, n)));
    const part = (name, Kind) => { const [at, size] = head.parts[name]; return new Kind(bytes, 4 + n + at, size / Kind.BYTES_PER_ELEMENT); };
    const pos = part('wallPos', Int16Array), ys = part('wallY', Uint16Array), look = part('wallLook', Uint8Array);
    const wallM = shader(WALL, FACE);
    shade?.place(head.walls.map(w => w.slice(2)));
    if (shade) for (const [from, count, , , , , , slide = 0] of head.walls) for (let i = from; i < from + count; i++) shade.line(pos[i * 4] / 8 - slide, pos[i * 4 + 1] / 8 + slide, pos[i * 4 + 2] / 8 - slide, pos[i * 4 + 3] / 8 + slide, ys[i * 2 + 1] / 100);
    for (const [from, count, ...box] of head.walls) {
      const to = from + count, P = pos.subarray(from * 4, to * 4), Y = ys.subarray(from * 2, to * 2), K = look.subarray(from * 16, to * 16), boxes = new Float32Array(count * 6);
      for (let i = 0; i < count; i++) boxes.set([Math.min(P[i * 4], P[i * 4 + 2]) / 8, Y[i * 2] / 100, Math.min(P[i * 4 + 1], P[i * 4 + 3]) / 8, Math.max(P[i * 4], P[i * 4 + 2]) / 8, Y[i * 2 + 1] / 100, Math.max(P[i * 4 + 1], P[i * 4 + 3]) / 8], i * 6);
      for (const { list, box: b } of clumps(boxes, 3000)) {
        const g = new T.InstancedBufferGeometry(), mix = new T.InstancedInterleavedBuffer(pick(K, 16, list), 16);
        g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3)); g.setIndex(QUAD); g.instanceCount = list.length;
        g.setAttribute('span', inst(pick(P, 4, list), 4)); g.setAttribute('rise', inst(pick(Y, 2, list), 2));
        ['look', 'cell', 'glaze', 'deep'].forEach((name, i) => g.setAttribute(name, new T.InterleavedBufferAttribute(mix, 4, i * 4, true)));
        add(parts.walls, within(g, b), wallM).position.set(-(box[5] || 0), 0, box[5] || 0);
      }
    }
    await rest();
    const tp = part('triPos', Int16Array), tl = part('triLook', Uint8Array), ti = part('triIndex', Uint16Array), solidM = shader(SOLID_V, SOLID_F, { side: T.DoubleSide });
    for (const [from, count, base, verts, ...box] of head.tris) {
      const to = base + verts, g = new T.BufferGeometry(), raw = tl.slice(base * 8, to * 8), look = new Uint8Array(verts * 4), turn = new Int8Array(raw.buffer), side = new Int8Array(verts * 4);
      for (let i = 0; i < verts; i++) for (let j = 0; j < 4; j++) { side[i * 4 + j] = turn[i * 8 + j]; look[i * 4 + j] = raw[i * 8 + 4 + j]; }
      const at = new T.BufferAttribute(tp.slice(base * 4, to * 4), 4);
      g.setAttribute('at', at); g.setAttribute('position', at); g.setAttribute('turn', new T.BufferAttribute(side, 4, true)); g.setAttribute('look', new T.BufferAttribute(look, 4, true));
      const I = ti.subarray(from, from + count), boxes = new Float32Array(count * 2), P = at.array;
      for (let i = 0; i < count; i += 3) {
        const a = I[i] * 4, b = I[i + 1] * 4, c = I[i + 2] * 4;
        boxes.set([Math.min(P[a], P[b], P[c]) / 8, Math.min(P[a + 1], P[b + 1], P[c + 1]) / 64, Math.min(P[a + 2], P[b + 2], P[c + 2]) / 8, Math.max(P[a], P[b], P[c]) / 8, Math.max(P[a + 1], P[b + 1], P[c + 1]) / 64, Math.max(P[a + 2], P[b + 2], P[c + 2]) / 8], i * 2);
      }
      const clump = clumps(boxes, 700), order = new Uint16Array(count), ends = new Uint32Array(clump.length + 1), bits = new Float32Array(clump.length * 6);
      clump.forEach(({ list, box: b }, k) => { order.set(pick(I, 3, list), ends[k]); ends[k + 1] = ends[k] + list.length * 3; bits.set(b, k * 6); });
      g.userData.bites = { n: clump.length, box: bits, at: ends, wide: false, most: 4, gap: 3000 };
      g.setIndex(new T.BufferAttribute(order, 1));
      add(parts.solids, bounded(g, box), solidM).position.set(-(box[5] || 0), 0, box[5] || 0);
    }
    await rest();
    const op = part('outerPos', Int16Array), os = part('outerSize', Uint8Array), unit = new T.BoxGeometry().translate(0, .5, 0), blockM = shader(BLOCK, FACE);
    const faces = Array.from(unit.index.array).filter((v, i) => Math.floor(i / 6) !== 3);     // no floor
    for (const [from, count, ...box] of head.outer) {
      const P = op.subarray(from * 2, (from + count) * 2), Z = os.subarray(from * 4, (from + count) * 4), boxes = new Float32Array(count * 6);
      for (let i = 0; i < count; i++) { const r = Math.hypot(Z[i * 4], Z[i * 4 + 1]) / 2, x = P[i * 2], z = P[i * 2 + 1]; boxes.set([x - r, 0, z - r, x + r, Z[i * 4 + 2], z + r], i * 6); }
      for (const { list, box: b } of clumps(boxes, 1200)) {
        const g = new T.InstancedBufferGeometry(); g.setIndex(faces); g.instanceCount = list.length;
        g.setAttribute('position', unit.attributes.position.clone()); g.setAttribute('normal', unit.attributes.normal.clone());
        g.setAttribute('at', inst(pick(P, 2, list), 2)); g.setAttribute('size', inst(pick(Z, 4, list), 4, true));
        add(parts.blocks, within(g, b), blockM);
      }
    }
    if (shade) {
      for (const [, , base, verts, , , , , , slide = 0] of head.tris) for (let i = base; i < base + verts; i++) shade.spot(tp[i * 4] / 8 - slide, tp[i * 4 + 2] / 8 + slide, tp[i * 4 + 1] / 64);
      shade.settle();
    }
    await rest();
    near = part('reach', Uint8Array).slice(); open = { f: head.open, data: part('open', Uint8Array).slice() };
    ground(part);
    plants(part);
    for (const o of [...parts.walls, ...parts.solids, ...parts.trees]) { const c = new T.Mesh(o.geometry, o.material); c.frustumCulled = o.frustumCulled; c.position.copy(o.position); mirror.add(c); }
    const l = new T.Points(parts.lamps.geometry, parts.lamps.material); l.frustumCulled = false; mirror.add(l);
    state = 'ready';
    if (current) enter(current);
  }

  function ground(part) {
    const at = new T.BufferAttribute(part('flatPos', Int16Array).slice(), 2), all = part('flatIndex', Uint32Array);
    const sheet = (kind, m, order) => {
      const [from, count] = head.flats[kind], g = new T.BufferGeometry();
      g.setAttribute('at', at); g.setAttribute('position', at); g.setIndex(new T.BufferAttribute(all.slice(from, from + count), 1));
      const o = add(parts.flats, g, m, order); o.frustumCulled = false; return o;
    };
    const blend = { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false, side: T.DoubleSide };
    const land = (alpha, colour) => shader(FLAT_V, COMMON + CUT + `varying vec3 vWorld;
      void main(){ float r = distance(vWorld.xz, cameraPosition.xz), a = max((1. - lift) * ${alpha}, rim(vWorld)); if (a < .004 || mine()) discard;
        inSight(); vec3 c; ${colour} gl_FragColor = vec4(c * lightOn(vec3(0., 1., 0.), vWorld), a); }`, blend);
    const grass = land('1.', 'c = vec3(.058, .1, .027) * (.86 + .28 * hash1(floor(vShared / 23.)));');
    // Beyond the sheet and the picture a district brings, all the way out.
    const last = new T.BufferGeometry(); last.setAttribute('at', new T.BufferAttribute(new Float32Array([-6e4, -6e4, 6e4, -6e4, 6e4, 6e4, -6e4, 6e4]), 2)); last.setAttribute('position', last.attributes.at); last.setIndex(QUAD);
    add(parts.flats, last, land('smoothstep(1500., 2600., r)', `vec2 g = floor(vShared / 90.); float k = hash1(g);
      c = k > .72 ? vec3(.085, .11, .05) : mix(vec3(.17, .165, .16), vec3(.27, .25, .235), hash1(g + 7.)); c = mix(c, vec3(.19, .185, .165), smoothstep(2500., 6000., r));`), -5.39).frustumCulled = false;
    sheet(2, grass, -5.36);
    // The same water as the district's own river and harbour (light.js), so one runs into the other.
    const river = light.water(), water = { ...river.uniforms, river: basin, level: { value: -.6 } };
    for (const k of ['cutBox', 'picture', 'sea', 'lift', 'farLimit']) water[k] = u[k];
    sheet(0, shader(FLAT_V.replace('varying vec3 vWorld;', 'varying vec3 vWorld, p;').replace('gl_Position =', 'p = vWorld; gl_Position ='),
      '#define main farWater\n' + river.fragmentShader + '\n#undef main\n' + CUT + 'void main(){ float a = max(1. - sea, rim(p)); if (a < .004 || mine()) discard; inSight(); farWater(); gl_FragColor.a = a; }', blend, water), -5.35).name = 'Far water';
    sheet(1, grass, -5.34);
    // The veil: the haze over ground that far away, and its depth, which the sheets above do not keep past the far plane.
    const ring = (past, main, state, order) => {
      const o = add(null, new T.RingGeometry(past ? 900 : HAZE_FROM, past ? 3e5 : 12000, 64, 1).rotateX(-Math.PI / 2), shader(VEIL_V, COMMON + DEEP + `varying vec3 vWorld; uniform mat4 projectionMatrix;
        void main(){ float z = 1. / gl_FragCoord.w; if (z ${past ? '<' : '>='} farLimit) discard; ${main} }`, { ...blend, ...state }), order);
      o.frustumCulled = false; parts.flats.push(o);
    };
    const haze = 'vec3 d = vWorld - cameraPosition; gl_FragColor = vec4(hazeSky(d), hazeAt(length(d)));', open = { stencilWrite: true, stencilRef: 32, stencilFuncMask: 32, stencilWriteMask: 32 };
    ring(false, haze, {}, -.6);
    ring(true, 'gl_FragColor = vec4(0.); gl_FragDepth = (projectionMatrix[3][2] / (farLimit * .9) - projectionMatrix[2][2]) * .5 + .5;', { ...open, colorWrite: false, stencilZPass: T.ReplaceStencilOp }, -.595);
    ring(true, haze + ' gl_FragDepth = farDepth(z + 12.);', { ...open, stencilFunc: T.EqualStencilFunc, depthFunc: T.AlwaysDepth, depthWrite: true }, -.59);
  }

  function sidePicture() {
    // The three street trees, seen level from the side, on one small picture.
    const W = 4 * (mobile ? 84 : 168), H = mobile ? 168 : 336, target = new T.WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
    const stage = new T.Scene(), eye = new T.OrthographicCamera(0, 4 * 17, 16.8, -.2, -20, 20), map = foliageAtlas(T), made = [map];
    const leaf = new T.MeshBasicMaterial({ map, vertexColors: true, alphaTest: .4, side: T.DoubleSide }), bark = new T.MeshBasicMaterial({ vertexColors: true }); made.push(leaf, bark);
    for (let i = 0; i < 3; i++) { const t = growTree(T, i, true, mobile); for (const [g, m] of [[t.leaves, leaf], [t.wood, bark]]) { const o = new T.Mesh(g, m); o.position.x = 17 * (i + .5); stage.add(o); made.push(g); } }
    const was = renderer.getRenderTarget(), clear = renderer.getClearColor(new T.Color()), alpha = renderer.getClearAlpha();
    renderer.setRenderTarget(target); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(stage, eye); renderer.setRenderTarget(was); renderer.setClearColor(clear, alpha);
    for (const g of made) g.dispose();
    u.crowns.value = target.texture;
  }
  function plants(part) {
    if (!NEW_CITY) sidePicture();
    const p = part('treePos', Int16Array), look = part('treeLook', Uint8Array), up = part('treeUp', Uint8Array), n = p.length / 2, boxes = new Float32Array(n * 6);
    for (let i = 0; i < n; i++) { const x = p[i * 2] / 6, z = p[i * 2 + 1] / 6, y = up[i] / 10, k = look[i * 4] * .01; boxes.set([x - 12 * k, y, z - 12 * k, x + 12 * k, y + 20 * k, z + 12 * k], i * 6); }
    const m = NEW_CITY ? shader(CARDS_V, CARDS_F, { side: T.DoubleSide }, { ...u, ...treeCards(T, renderer, mobile).uniforms }) : shader(TREE_V, TREE_F, { side: T.DoubleSide });
    for (const { list, box } of clumps(boxes, 4000)) {
      const g = new T.InstancedBufferGeometry(); g.setIndex(QUAD); g.instanceCount = list.length;
      g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3));
      g.setAttribute('at', inst(pick(p, 2, list), 2)); g.setAttribute('look', inst(pick(look, 4, list), 4, true)); g.setAttribute('up', inst(pick(up, 1, list), 1, true)); g.setAttribute('number', inst(Float32Array.from(list), 1));
      add(parts.trees, within(g, box), m);
    }
    const q = new T.BufferGeometry(), spots = new T.BufferAttribute(part('lampPos', Int16Array).slice(), 2); q.setAttribute('at', spots); q.setAttribute('position', spots); q.setAttribute('up', new T.BufferAttribute(part('lampUp', Uint8Array).slice(), 1, true)); q.boundingSphere = new T.Sphere(new T.Vector3(), 6e4);
    parts.lamps = new T.Points(q, shader(LAMP_V, LAMP_F, { blending: T.AdditiveBlending, transparent: true, depthWrite: false }, lampU)); parts.lamps.frustumCulled = false; root.add(parts.lamps);
  }

  // Metres from a spot on the current map to the water of the Charles.
  let near, open = null;
  const basin = { value: new T.Vector3() };
  function toRiver(x, z) {
    if (!head) return 1e4;
    const [e, s] = out(MAPS[current], x, z), g = head.reach, u = (e - g.e0) / g.d, v = (s - g.s0) / g.d, i = Math.min(g.n - 1, Math.max(0, Math.round(u))), j = Math.min(g.m - 1, Math.max(0, Math.round(v)));
    return near[j * g.n + i] * 4 + Math.max(0, Math.hypot(u - i, v - j) - 1) * g.d;
  }
  const sun = scene.children.find(o => o.isDirectionalLight && o.castShadow), fill = scene.children.find(o => o.isHemisphereLight);
  const vec = (v, c, k) => v.value.set(c.r * k, c.g * k, c.b * k);

  function enter(key) {
    current = key;
    const m = MAPS[key], [x, z] = convert('common', key, 0, 0);
    for (const g of [root, mirror]) { g.position.set(x, 0, z); g.rotation.y = -m.angle; g.scale.set(1 / m.k, 1, 1); g.updateMatrixWorld(true); }
    const [p] = out(m, 0, 0), [px] = out(m, 1, 0), [pz] = out(m, 0, 1);
    basin.value.set(p - px, p - pz, 700 - p).multiplyScalar(1 / 200);                                // the Charles as far as the locks, then the harbour
    const [a, b, c, d] = m.box; u.cutBox.value.set(a + m.e, b + m.s, c + m.e, d + m.s);
    if (!head) return;
    FLOODS.forEach(([k, px, y, pz, r, rgb, i], n) => { const p = k === key ? [px, pz] : convert(k, key, px, pz); flood[n].set(p[0], y, p[1], r); floodCol[n].fromArray(rgb).multiplyScalar(i); });
    const me = KEYS.indexOf(key);
    drawn = 0; hide();
    const [tree, trees] = head.trees[me] || [0, 0], [lamp, lamps] = head.lamps[me] || [0, 0];
    u.ownRange.value.set(tree, tree + trees); lampU.ownRange.value.set(lamp, lamp + lamps);
  }
  let drawn = 0;
  function hide() {
    const here = KEYS.reduce((m, k, i) => k === current || mixOf(k) >= 1 ? m | 1 << i : m, 0);
    if (here === drawn) return;
    drawn = here;
    const mates = KEYS.filter((k, i) => k !== current && here >> i & 1);
    u.cutMate.value.forEach((v, i) => { const m = MAPS[mates[i]]; if (m) v.set(m.box[0] + m.e, m.box[1] + m.s, m.box[2] + m.e, m.box[3] + m.s); else v.set(0, 0, 0, 0); });
    const lead = 1 << KEYS.indexOf(current), offMap = here & ~(1 << KEYS.indexOf('backbay')) | lead;
    head.slots.forEach(([mask, kind], i) => u.show.value[i >> 2].setComponent(i & 3, mask & (kind === 3 ? offMap : here) ? kind ? 2 : 1 : 0));
  }
  // Once a frame. y: height above the ground; high: the district is drawn whole, however far (walk.js).
  function update(camera, y, high, driving, trees) {
    if (state !== 'ready' || !current) return;
    hide();
    const n = u.uNight.value, smooth = T.MathUtils.smoothstep, p = camera.position;
    vec(u.sunCol, sun.color, sun.intensity); vec(u.hemiSky, fill.color, fill.intensity); vec(u.hemiGround, fill.groundColor, fill.intensity);
    u.farHaze.value = n > .5 ? 1 / 16000 : n > 0 ? 1 / 12000 : 1 / 9000;
    u.farLimit.value = camera.far;
    u.pixels.value = post.tall * camera.projectionMatrix.elements[5] / 2;
    const away = 1 - smooth(margin(MAPS[current], p.x, p.z), 0, 80);
    u.sea.value = smooth(y, 2.6, 5); u.lift.value = Math.max(smooth(y, 5, 36), away * u.sea.value);    // as world.js flightContext()
    // Near the eye the district draws its own low buildings (walk.js hides its far tiles past about the same distance).
    u.ownFrom.value = high ? 1e6 : mobile ? driving ? 330 : 230 : driving ? 600 : 400;
    u.ownFrom2.value = trees ?? (high ? (mobile ? 500 : 880) : (mobile ? 255 : 460) * (driving ? 1.7 : 1));   // where the district's own trees start to dissolve
    parts.lamps.visible = n > .05;
    for (const o of parts.flats) o.visible = p.y > 0;
    shade?.turn(root, u.sunset.value, p, mobile ? 250 : 805);
  }
  return {
    root, mirror, uniforms: u, parts, enter, update, toRiver,
    get ready() { return state === 'ready'; }, get failed() { return state === 'failed'; }, get head() { return head; }, get open() { return open; },        // open: metres of free water, for the boats
    load() { if (state === 'idle' || state === 'failed') { state = 'loading'; job = build().catch(e => { state = 'failed'; console.error(e); }); } return job; },
  };
}
