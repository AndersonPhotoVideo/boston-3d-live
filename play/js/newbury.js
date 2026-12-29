// Newbury Street at walking height: paved forecourts, shopfronts with signs, awnings and lit interiors,
// raised stoops, planters and cafe patios. Called from buildings.js for facades whose road is 'Newbury Street' only.
//   createNewbury(THREE, helpers) -> { materials, newBuffers(), planModule, shopOps, storefront, flat, fasciaAndAwnings,
//                                      forecourt, burn, dispose }
// The geometry helpers (poly, box, W ...) are closures of createBuildings, so they come in as `h`.
import { SURF, SURF_U, closes, NEVER } from './surfaces.js';
import { share } from './squeeze.js';

const SIGN_NAMES = ['MAISON LAURENT', 'Newbury Books', 'THE GALLERY', 'Cafe Berkeley', 'ATELIER NOIR', 'Fine Jewelers', 'Back Bay Optical',
  'SOLEIL', 'Boutique Sofia', 'Antiques & Estates', 'THE TEA ROOM', 'Garden Flowers', 'HERITAGE', 'Salon & Spa', 'Chocolatier',
  'Copley Home', 'LUMIERE', 'Bistro 1884', 'Cashmere & Co.', 'THE SHOE STUDIO', 'Art & Frame', 'PATISSERIE', 'Vintage Eyewear',
  'Le Petit Bakery', 'FASHION HOUSE', 'Perfumery', 'MODERN LIVING', 'The Wine Shop'];
const GENERIC = SIGN_NAMES.length;
const ROOM_OF = [0, 1, 3, 2, 0, 3, 3, 0, 0, 1, 2, 3, 0, 3, 2, 0, 3, 2, 0, 0, 3, 2, 3, 2, 0, 3, 0, 1];
const KNOWN = [
  { x: -749, s: 1, name: 'TRIDENT', style: 3, room: 1, look: 'flush', awning: -1, blade: 0 },
  { x: -788, s: 1, name: 'NEWBURY COMICS', style: 0, room: 1, look: 'box', awning: -1, blade: -1 },
  { x: -497, s: -1, name: 'JOHNNY CUPCAKES', style: 0, room: 0, look: 'flush', awning: -1, blade: -1 },
  { x: -278, s: 1, name: 'JOHN FLUEVOG', style: 7, room: 0, look: 'bay', awning: -1, blade: 11 },
  { x: -230, s: 1, name: 'ZARA', style: 6, room: 0, look: 'box', awning: -1, blade: -1 },
  { x: -87, s: -1, name: 'J.P. LICKS', style: 8, room: 2, look: 'bay', awning: -1, blade: 12 },
  { x: -24, s: 1, name: 'COPLEY SOCIETY OF ART', style: 9, room: 3, look: 'portal', awning: -1, blade: 4 },
  { x: 258, s: -1, name: 'RALPH LAUREN', style: 9, room: 0, look: 'portal', awning: 0, blade: -1 },
  { x: 61, s: 1, name: 'LUSH', sub: 'FRESH HANDMADE COSMETICS', style: 10, room: 1, look: 'flush', awning: -1, blade: -1 },
  { x: 428, s: -1, name: 'VALENTINO', style: 0, room: 0, look: 'flush', awning: -1, blade: -1 },
];
for (const k of KNOWN) SIGN_NAMES.push(k.name);
const BLADE_NAMES = ['BOOKS', 'CAFE', 'TEA', 'SALON', 'GALLERY', 'WINE', 'FLOWERS', 'OPTICAL', 'JEWELRY', 'DENIM', 'TAILOR', 'SHOES', 'ICE CREAM', 'VINTAGE', 'BAKERY', 'PRINTS'];
const BLADES_FOR = [[3, 9, 10, 11, 13], [0, 5, 6, 15], [1, 2, 14], [4, 7, 8]];
const BLADE_LOOK = [['#14301f', '#e8d28a'], ['#f2efe6', '#1b1b1b'], ['#f2efe6', '#274a2c'], ['#101112', '#ececec'], ['#efeadd', '#3a4a5c'], ['#4a1414', '#f0e2c4'],
  ['#f4f1ea', '#7a2140'], ['#142039', '#f4f0e6'], ['#101112', '#d9b45c'], ['#26406b', '#f4f0e6'], ['#efeadd', '#1c1c1c'], ['#a8221c', '#fbf3e6'],
  ['#3f6ea8', '#ffffff'], ['#c9782c', '#201408'], ['#f4f1ea', '#5a2f14'], ['#26282b', '#ececec']];
const ROOFS = [[.055, .058, .064], [.178, .247, .19], [.03, .032, .035], [.09, .05, .036]];
// sign style: board colour, lettering, shopfront frame colour (linear 0..1 for geometry)
const STYLES = [
  { bg: '#101112', fg: '#d9b45c', frame: [.035, .037, .04] },        // black and gold
  { bg: '#14301f', fg: '#e8d28a', frame: [.05, .11, .07] },          // racing green
  { bg: '#4a1414', fg: '#f0e2c4', frame: [.16, .055, .045] },        // oxblood
  { bg: '#3a2a1a', fg: '#e6c57a', frame: [.2, .17, .12] },           // bronze
  { bg: '#e6e0d0', fg: '#1c1c1c', frame: [.5, .48, .42] },           // cream
  { bg: '#142039', fg: '#f4f0e6', frame: [.026, .041, .088] },          // navy
  { bg: '#26282b', fg: '#ececec', frame: [.09, .09, .1] },           // charcoal
  { bg: '#a3241d', fg: '#fbf3e6', frame: [.03, .03, .033] },
  { bg: '#3f6ea8', fg: '#ffffff', frame: [.045, .05, .055] },
  { bg: '#efece4', fg: '#23272d', frame: [.62, .6, .55] },
  { bg: '#101011', fg: '#f7f6f2', frame: [.024, .024, .026], bare: true },
];
const LOOKS = 10, LUSH = GENERIC + KNOWN.findIndex(k => k.name === 'LUSH');
const FABRICS = [['#16223f'], ['#16382a'], ['#5a1a1f'], ['#2c2e33'], ['#d8cfb8'],
  ['#16223f', '#e9e6dc'], ['#16382a', '#e9e6dc'], ['#5a1a1f', '#e6dcc4']];
const NSIGN = SIGN_NAMES.length;

const sheets = new Map();
const SHOW = `
vec3 bloomTone(float s, float seed) {
  vec3 a = mix(vec3(.86, .16, .2), vec3(.95, .5, .16), step(.5, fract(seed * 3.3))), b = mix(vec3(.93, .72, .74), vec3(.95, .9, .78), step(.5, fract(seed * 7.1)));
  return s < .38 ? a : s < .7 ? b : s < .82 ? vec3(.62, .3, .66) : vec3(.12, .27, .09);
}
vec3 clothTone(float u) {
  return u < .16 ? vec3(.055, .07, .15) : u < .32 ? vec3(.62, .42, .24) : u < .48 ? vec3(.88, .84, .75) : u < .62 ? vec3(.38, .06, .085) : u < .76 ? vec3(.05, .05, .055) : u < .88 ? vec3(.09, .2, .13) : vec3(.8, .55, .52);
}
vec4 petals(vec2 h, float seed, float size) {
  vec2 g = h / size; g.x += .5 * mod(floor(g.y), 2.0) + .23 * sin(floor(g.y) * 2.4 + seed * 9.0);
  vec2 cell = floor(g); float s = sHash(cell + seed * 31.0), t = sHash(cell * 1.7 + seed * 11.0);
  vec2 q = fract(g) - .5 - (vec2(s, t) - .5) * .42; float r = length(q) / (.27 + .15 * t), a = atan(q.y, q.x);
  float edge = (1.0 - smoothstep(.84, 1.04, r + .13 * sin(a * 5.0 + s * 6.0))) * step(.2, fract(s * 9.0));
  vec3 tone = bloomTone(fract(t * 3.7), seed) * (.48 + .62 * r) * (1.0 + .2 * sin(r * 11.0 + a)) * (.8 + .35 * s);
  return vec4(tone, edge);
}
vec4 bloom(vec2 h, float seed, float reach) {
  float leafy = sHash(floor(h * mat2(.8, .6, -.6, .8) / .032) + seed);
  vec3 c = mix(vec3(.018, .045, .018), vec3(.075, .17, .055), leafy);
  vec4 back = petals(h + .037, seed + .4, .085), front = petals(h, seed, .118);
  c = mix(c, back.rgb * .62, back.a); c = mix(c, front.rgb, front.a);
  return vec4(c, step(.35 + .5 * leafy * (1.0 - front.a), reach + .3 * front.a * smoothstep(.12, .4, reach)));
}
vec4 windowShow(float type, vec2 h, float seed, float W, float H, float foot) {
  seed = floor(seed * 255.0 + .5) / 255.0;
  float soft = max(.004, foot * 1.4), ends = min(h.x, W - h.x);
  vec4 o = vec4(0.0);
  if (h.y < .2) return vec4(vec3(.72, .66, .56) * (.55 + .45 * smoothstep(.0, .2, h.y)) * (1.0 - .5 * step(.185, h.y)), 1.0);
  float y = h.y - .2;
  float sl = type < .5 ? 1.05 : .56, n = max(1.0, floor((W - .5) / sl + .5)), w = (W - .5) / n, x = h.x - .25, slot = clamp(floor(x / w), 0.0, n - 1.0);
  float fx = x - (slot + .5) * w, s = sHash(vec2(slot + 2.0, seed * 23.0)), u = fract(s * 7.3);
  vec3 pal = .5 + .5 * cos(6.2831 * (u + vec3(0.0, .33, .67))); pal = mix(vec3(dot(pal, vec3(.33))), pal, .62) * vec3(.95, .82, .72);
  if (type < .5) {
    float skirt = step(.36, fract(slot * .5 + seed * 5.0 + .1)), waist = y < .78 ? (skirt > .5 ? mix(.29, .115, smoothstep(.22, .78, y)) : .135) : mix(.115, .185, smoothstep(.78, 1.16, y)) * (1.0 - .55 * smoothstep(1.2, 1.31, y));
    float hem = skirt > .5 ? .22 : .0, body = (1.0 - smoothstep(waist - soft, waist + soft, abs(fx))) * step(hem, y) * step(y, 1.31);
    float round1 = sqrt(max(0.0, 1.0 - fx * fx / (waist * waist)));
    float legs = (1.0 - smoothstep(.028, .028 + soft, abs(abs(fx) - .065))) * step(y, .3);
    float arm = (1.0 - smoothstep(.03, .03 + soft, abs(abs(fx) - (.2 + .035 * sin(y * 5.0))))) * step(.62, y) * step(y, 1.24);
    float neck = (1.0 - smoothstep(.035, .035 + soft, abs(fx))) * step(1.29, y) * step(y, 1.4);
    float head = 1.0 - smoothstep(1.0 - soft * 8.0, 1.0 + soft * 8.0, length(vec2(fx / .072, (y - 1.485) / .105)));
    vec3 skin = vec3(.86, .8, .72) * (.72 + .35 * sqrt(max(0.0, 1.0 - fx * fx / .0052)));
    vec3 cloth = clothTone(fract(slot * .37 + seed * 17.0)); if (skirt < .5) cloth = y < .74 ? clothTone(fract(slot * .37 + seed * 17.0 + .42)) : cloth;
    cloth *= (.42 + .62 * round1) * (1.0 + .12 * sin(fx * 95.0 * (1.0 - .5 * smoothstep(.2, 1.0, y))) * skirt * step(y, .8));
    cloth = mix(cloth, cloth * .35, step(abs(y - .78), .018));
    float a = max(max(legs, arm), max(neck, head));
    o = vec4(mix(skin, cloth, body), max(a, body));
  } else {
    float tall = .16 + .5 * fract(s * 5.0), pl = (1.0 - smoothstep(.2, .2 + soft, abs(fx))) * step(y, tall), z = y - tall;
    bool bombs = type < 1.5 && floor(seed * 7.3) > 5.5;
    vec3 stand = (bombs ? vec3(.46, .28, .15) * (.8 + .4 * sHash(vec2(floor(y * 13.0), slot))) : vec3(.8, .75, .67)) * (.66 + .4 * smoothstep(-.2, .2, fx)) * (1.0 - .35 * step(tall - .02, y));
    vec4 item = vec4(0.0);
    if (bombs) {
      float row = floor(z / .078), gx = fx / .078 + .5 * mod(row, 2.0), c = floor(gx + .5), k = sHash(vec2(c * 3.1 + slot * 7.0, row + seed * 40.0)); vec2 q = vec2(gx - c, z / .078 - row - .5);
      vec3 tone = k < .2 ? vec3(.95, .22, .5) : k < .38 ? vec3(.98, .78, .16) : k < .55 ? vec3(.12, .66, .7) : k < .7 ? vec3(.96, .45, .12) : k < .85 ? vec3(.5, .24, .72) : vec3(.55, .8, .22);
      item = vec4(tone * (.62 + .5 * (q.y - q.x) + .22 * sHash(floor(h / .012))), (1.0 - smoothstep(.45, .45 + soft * 9.0, length(q))) * step(abs(c - .5 * mod(row, 2.0)), 2.2 - .5 * row) * step(row, 3.5));
    } else if (type < 1.5) {
      float b = floor((fx + .17) / .042), hb = .17 + .1 * sHash(vec2(b, s * 9.0)); vec3 bc = .5 + .5 * cos(6.2831 * (sHash(vec2(b, s)) + vec3(0.0, .3, .6)));
      item = vec4(mix(bc * vec3(.75, .62, .5), vec3(.85, .7, .36), step(abs(z - hb * .72), .008)) * (.6 + .5 * fract((fx + .17) / .042)), step(abs(fx), .168) * step(z, hb));
    } else if (type < 2.5) {
      float plate = step(abs(fx), .15) * step(abs(z - .1), .009) + step(abs(fx), .014) * step(z, .1), cake = step(abs(fx), .115) * step(.109, z) * step(z, .215), top = step(length(vec2(mod(fx + .115, .046) - .023, z - .222)), .02) * step(abs(fx), .115);
      vec3 ck = mix(mix(vec3(.4, .2, .1), vec3(.95, .8, .78), step(.5, u)), vec3(.97, .93, .85), step(.165 + .012 * sin(fx * 60.0), z)) * (.7 + .35 * sqrt(max(0.0, 1.0 - fx * fx / .0135)));
      item = vec4(top > .5 ? vec3(.8, .08, .1) : cake > .5 ? ck : vec3(.9, .88, .84), min(1.0, plate + cake + top));
    } else if (floor(seed * 7.3) < 5.5) {
      float kind2 = floor(u * 3.0), wide = kind2 < .5 ? .062 : kind2 < 1.5 ? .044 : .085, high = kind2 < .5 ? .19 : kind2 < 1.5 ? .27 : .12, ex = abs(fx);
      float shoulder = kind2 > 1.5 ? wide * sqrt(max(0.0, 1.0 - pow((z - high * .5) / (high * .5), 2.0))) : wide;
      float jar = step(z, high) * (1.0 - smoothstep(shoulder - soft * .5, shoulder + soft * .5, ex)), cap = step(high, z) * step(z, high + .05) * step(ex, .022);
      vec3 liquid = mix(vec3(.93, .62, .28), mix(vec3(.88, .55, .56), vec3(.5, .68, .6), step(.6, fract(s * 17.0))), step(.4, fract(s * 11.0)));
      vec3 gl = liquid * (.55 + .5 * smoothstep(-wide, wide, fx)) + .5 * smoothstep(.012, .0, abs(fx + wide * .55)) * step(.02, z) * step(z, high - .02);
      item = vec4(cap > .5 ? vec3(.8, .58, .22) : gl, max(jar, cap));
    } else {
      float lens = abs(length(vec2(abs(fx) - .068, z - .095)) - .047), rim2 = 1.0 - smoothstep(.007, .007 + soft, lens), bridge = step(abs(fx), .022) * step(abs(z - .105), .006 + soft * .5), glass2 = step(length(vec2(abs(fx) - .068, z - .095)), .047), post = step(abs(fx), .008) * step(z, .07);
      vec3 wire = mix(vec3(.05, .045, .04), mix(vec3(.45, .2, .07), vec3(.85, .62, .24), step(.5, u)), step(.35, u));
      item = vec4(rim2 + bridge > .5 ? wire : glass2 > .5 ? mix(vec3(.2, .26, .24), vec3(.95, .9, .8), smoothstep(.0, .06, z - .08 + fx * .5)) : vec3(.55, .42, .2), min(1.0, rim2 + bridge + glass2 * .8 + post));
    }
    o = pl > .5 ? vec4(stand, 1.0) : vec4(item.rgb, item.a * step(0.0, z));
  }
  float spot = .62 + .75 * exp(-fx * fx * 5.0) * smoothstep(H, .3, h.y); o.rgb *= spot;
  float swell = .07 + .05 * sin(h.x * 4.1 + seed * 20.0) + .035 * sin(h.x * 11.0) + smoothstep(.62, .0, ends) * (.34 + .3 * fract(seed * 13.0) + .3 * step(h.x, W * .5) * fract(seed * 29.0));
  float reach = smoothstep(swell + .09, swell - .1, y);
  if (reach > .02) { vec4 f = bloom(h, seed, reach); o = mix(o, vec4(f.rgb * 1.15, 1.0), f.a); }
  return o;
}
`;
const FACE_PARS = `
uniform float uNightSign;
uniform sampler2D uMineral;
varying vec3 vSignW, vSignN;
float faceGild = 0.0, faceRough = 0.0, faceRise = 0.0, faceGlow = 0.0;
`;
const FACE = (AW, AH, CW, CH, FY, BY, S) => `
#include <map_fragment>
{
  vec2 px = vec2(vMapUv.x * ${AW.toFixed(1)}, (1.0 - vMapUv.y) * ${AH.toFixed(1)});
  vec3 n = normalize(vSignN), t = normalize(vec3(-n.z, 0.0, n.x) + vec3(1e-5, 0.0, 0.0)), up = cross(n, t);
  vec2 m = vec2(dot(vSignW, t), dot(vSignW, up));
  float foot = max(length(fwidth(m)), 1e-5);
  vec4 grit = texture2D(uMineral, m * 0.83);
  if (px.y >= ${FY.toFixed(1)} && px.y < ${BY.toFixed(1)}) {
    vec2 th = m * 210.0;
    float weave = sin(th.x) * sin(th.y) * (1.0 - smoothstep(0.0015, 0.006, foot));
    float bay = abs(fract(m.x / 0.92) - 0.5) * 0.92, seam = 0.46 - bay;
    float fold = cos(m.x * 6.8296) * 0.5 + 0.5, slack = texture2D(uMineral, m * vec2(0.21, 0.07)).r - 0.5;
    float stitch = 1.0 - smoothstep(0.004 + foot * 0.5, 0.009 + foot * 1.5, abs(seam - 0.016));
    bool slope = abs(n.y) > 0.3;
    float slub = texture2D(uMineral, m * vec2(3.1, 0.17)).g + texture2D(uMineral, m * vec2(0.21, 2.7) + 0.37).r - 1.0;
    float sun = texture2D(uMineral, m * 0.13 + 0.61).r - 0.5;
    diffuseColor.rgb *= 1.0 + 0.10 * weave + 0.30 * slack + 0.18 * (grit.g - 0.5) + 0.42 * slub + 0.30 * sun;
    diffuseColor.rgb += vec3(0.012, 0.011, 0.010) * (1.0 + 2.0 * slub + 1.5 * sun);
    if (slope) diffuseColor.rgb *= (0.80 + 0.26 * fold) * (1.0 - 0.42 * stitch);
    else {
      float hang = (px.y - ${FY.toFixed(1)}) / ${(128 * S * .5).toFixed(1)};
      float pleat = sin(m.x * 13.66 + 4.0 * slack);
      diffuseColor.rgb *= (0.93 + 0.10 * pleat) * (0.80 + 0.24 * smoothstep(0.0, 0.22, hang));
      float cord = 1.0 - smoothstep(0.035, 0.06, abs(hang - 0.90));
      if (hang > 0.2) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.58, 0.49), cord * 0.85);
      faceRise = 0.004 * pleat * hang;
    }
    faceRise += 0.0009 * weave + 0.0022 * slub + (slope ? 0.012 * fold - 0.004 * stitch : 0.0);
    faceRough = 0.34;
    faceGlow = n.y < -0.5 ? 0.42 : 0.05;
  } else {
    vec2 cell = px.y < ${FY.toFixed(1)} ? vec2(${CW.toFixed(1)}, ${CH.toFixed(1)}) : vec2(${(256 * S).toFixed(1)}, ${(192 * S).toFixed(1)});
    float top = px.y < ${FY.toFixed(1)} ? 0.0 : ${BY.toFixed(1)};
    vec2 at = vec2(floor(px.x / cell.x) * cell.x + 3.0, top + floor((px.y - top) / cell.y) * cell.y + cell.y * 0.5);
    vec2 corner = vec2(floor(px.x / cell.x) * cell.x, top + floor((px.y - top) / cell.y) * cell.y), sheet = vec2(${AW.toFixed(1)}, ${AH.toFixed(1)});
    vec2 cellLow = vec2(corner.x + 1.5, sheet.y - corner.y - cell.y + 1.5) / sheet, cellHigh = vec2(corner.x + cell.x - 1.5, sheet.y - corner.y - 1.5) / sheet;
    vec3 ground = textureLod(map, vec2(at.x / ${AW.toFixed(1)}, 1.0 - at.y / ${AH.toFixed(1)}), 0.0).rgb;
    float ink = smoothstep(0.05, 0.42, distance(diffuseColor.rgb, ground));
    float gold = ink * smoothstep(0.10, 0.30, diffuseColor.r - diffuseColor.b);
    vec2 lean = vec2(${(2.2*1).toFixed(1)} / ${AW.toFixed(1)}, ${(2.2*1).toFixed(1)} / ${AH.toFixed(1)});
    float inkUp = smoothstep(0.05, 0.42, distance(texture2D(map, clamp(vMapUv + vec2(-lean.x, lean.y), cellLow, cellHigh)).rgb, ground));
    float inkLow = smoothstep(0.05, 0.42, distance(texture2D(map, clamp(vMapUv + vec2(lean.x, -lean.y), cellLow, cellHigh)).rgb, ground));
    float ripple = texture2D(uMineral, m * vec2(0.12, 1.4)).r - 0.5;
    diffuseColor.rgb *= 1.0 + (1.0 - ink) * (0.34 * ripple + 0.22 * (grit.g - 0.5));
    diffuseColor.rgb += (1.0 - ink) * vec3(0.007, 0.007, 0.008) * (1.0 + 2.4 * ripple);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(1.42, 1.02, 0.5), gold);
    diffuseColor.rgb *= 1.0 + ink * (0.55 * (1.0 - inkUp) - 0.42 * (1.0 - inkLow));
    diffuseColor.rgb *= 1.0 - 0.5 * inkUp * (1.0 - ink);
    faceRough = -0.27 + 0.05 * grit.g; faceGlow = 0.30 * gold;
  }
}
`;
const FACE_BUMP = `
#include <normal_fragment_maps>
if (faceRough != 0.0) {
  vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx);
  float det = dot(dx, r1), near = 1.0 - smoothstep(0.012, 0.05, max(length(dx), length(dy)));
  normal = normalize(normal - (dFdx(faceRise) * r1 + dFdy(faceRise) * r2) * near * sign(det) / max(1e-10, abs(det)));
}
`;
export function* createNewbury(THREE, h) {
  const { poly, rect, box, ironPoly, turned, W, vN, vU, neg, UP, K, mobile, rng, SY, GB } = h;
  const S = mobile ? .5 : 1;
  const AW = 2048 * S, AH = 2048 * S, CW = 512 * S, CH = 120 * S, COLS = 4;
  const NATURAL = CW / CH * .56;            // board width at natural scale for a 0.56 m tall board

  // ---------- sign atlas: boards, awning fabrics, blade signs ----------
  const drawn = sheets.get(mobile), canvas = drawn || document.createElement('canvas');
  if (!drawn) { canvas.width = AW; canvas.height = AH; }
  const g = canvas.getContext('2d');
  if (!drawn) { g.fillStyle = '#222'; g.fillRect(0, 0, AW, AH); }
  const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Segoe UI", Arial, sans-serif';
  const fit = (txt, font, maxW, size) => { for (; size > 8; size -= 2) { g.font = font.replace('#', size); if (g.measureText(txt).width <= maxW) break; } return size; };
  const styleOf = i => i >= GENERIC ? KNOWN[i - GENERIC].style : i % 7;
  if (!drawn) for (let i = 0; i < NSIGN; i++) {
    if (i % 3 === 0) yield;
    const st = STYLES[styleOf(i)], x0 = (i % COLS) * CW, y0 = Math.floor(i / COLS) * CH;
    g.fillStyle = st.bg; g.fillRect(x0, y0, CW, CH);
    const txt = SIGN_NAMES[i], under = KNOWN[i - GENERIC]?.sub, serif = i % 3 !== 1, font = under ? '900 #px "Arial Black", Impact, Arial, sans-serif' : (serif ? 'bold #px ' : '600 #px ') + (serif ? SERIF : SANS);
    const px = fit(txt, font, CW * .86, (under ? 84 : 74) * S);
    g.font = font.replace('#', px); g.fillStyle = st.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = (i % 3 === 0 ? 4 : 1) * S + 'px';
    g.fillText(txt, x0 + CW / 2, y0 + (under ? CH * .4 : CH / 2 + 3 * S));
    if (under) { g.font = `800 ${17 * S}px Arial, sans-serif`; g.fillText(under, x0 + CW / 2, y0 + CH * .85); }
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  }
  yield;
  const FY = Math.ceil(NSIGN / COLS) * CH, FWd = 256 * S, FHt = 128 * S;
  if (!drawn) FABRICS.forEach(([a, b], i) => {
    const x0 = i * FWd, y0 = FY;
    g.fillStyle = a; g.fillRect(x0, y0, FWd, FHt);
    if (b) { g.fillStyle = b; for (let x = 0; x < FWd; x += 32 * S) g.fillRect(x0 + x, y0, 16 * S, FHt); }
  });
  const BY = FY + FHt, BWd = 256 * S, BHt = 192 * S;
  if (!drawn) BLADE_NAMES.forEach((txt, i) => {
    const [bg, fg] = BLADE_LOOK[i], x0 = (i % 8) * BWd, y0 = BY + Math.floor(i / 8) * BHt, serif = i % 3 !== 1 ? SERIF : SANS;
    g.fillStyle = bg; g.fillRect(x0, y0, BWd, BHt);
    g.strokeStyle = fg; g.lineWidth = 5 * S; if (i % 2 === 0) g.strokeRect(x0 + 9 * S, y0 + 9 * S, BWd - 18 * S, BHt - 18 * S);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold ' + fit(txt, 'bold #px ' + serif, BWd - 44 * S, 56 * S) + 'px ' + serif;
    g.fillText(txt, x0 + BWd / 2, y0 + BHt * .52);
    g.fillRect(x0 + BWd * .3, y0 + BHt * .76, BWd * .4, 4 * S);
    g.beginPath(); g.arc(x0 + BWd / 2, y0 + BHt * .24, 13 * S, 0, 7); g.fill();
  });
  yield;
  const LY = BY + 2 * BHt;
  if (!drawn) ['#d9a45c', '#1d2a24', '#e9e4d6'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 256 * S, LY, 256 * S, 96 * S); });
  const chalk = (x, colour, rows) => {
    g.save(); g.translate(x * S, LY); g.scale(4.2 * S, S); g.fillStyle = colour;
    for (const [txt, y, px] of rows) { g.font = 'bold ' + px + 'px ' + SERIF; g.fillText(txt, 0, y); }
    g.restore();
  };
  if (!drawn) chalk(384, '#f2efe4', [['OPEN', 26, 19], ['please', 52, 14], ['come in', 72, 14]]);
  if (!drawn) chalk(640, '#5a1a1f', [['SALE', 32, 21], ['inside', 60, 15]]);
  sheets.set(mobile, canvas);
  const atlas = new THREE.CanvasTexture(canvas);
  atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 8; atlas.wrapS = atlas.wrapT = THREE.ClampToEdgeWrapping; share(atlas);
  const uvAt = (x, y) => [x / AW + shut * 2, 1 - y / AH];
  const night = SURF_U.uNight;
  const signMat = new THREE.MeshStandardMaterial({ map: atlas, roughness: .55, metalness: .05, side: THREE.DoubleSide });
  signMat.onBeforeCompile = sh => {
    sh.uniforms.uNightSign = night; sh.uniforms.uMineral = SURF_U.uMineral;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSignW, vSignN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vSignW = (modelMatrix * vec4(transformed, 1.0)).xyz; vSignN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FACE_PARS)
      .replace('#include <map_fragment>', FACE(AW, AH, CW, CH, FY, BY, S))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + faceRough, 0.06, 1.0);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = max(metalnessFactor, faceGild);')
      .replace('#include <normal_fragment_maps>', FACE_BUMP)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * (uNightSign * .55 + (1.0 - uNightSign) * faceGlow);');
  };
  const paintSign = signMat.onBeforeCompile;
  signMat.onBeforeCompile = sh => { paintSign(sh); closes(sh, .22); };
  signMat.customProgramCacheKey = () => 'newbury-sign-3';
  // shop glass: the interior-mapped k == 25 branch of the glass shader; weakly metallic so the room behind shows
  const shopMat = h.applySurface(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .02, envMapIntensity: 1 }), 'glass');
  const drawGlass = shopMat.onBeforeCompile, glassKey = shopMat.customProgramCacheKey;
  shopMat.onBeforeCompile = (sh, r) => {
    drawGlass(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('vec3 nW = normalize(cross(dFdx(vSWorld), dFdy(vSWorld)) + vec3(1e-7));', 'vec3 nW = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);')
      .replace('if (k == 28) room = mix(', 'if (k == 25) room *= mix(vec3(1.), vec3(.82, .68, .5), uNight);\n      if (prime) { room = mix(vec3(dot(room, vec3(.3, .59, .11))), room, .45) * vec3(1.5, 1.24, .98) * (1. + .55 * (texture2D(uMineral, hit.xy * .43 + hit.z * .31).r - .5) + .3 * (texture2D(uMineral, hit.zy * 1.9 + hit.x * 1.3).g - .5)); float ts = .42 / dir.z; if (!leaf && runH > 1.2 && ts < tHit) { vec3 hs = org + dir * ts; if (hs.x > .0 && hs.x < runW && hs.y > .0 && hs.y < runH) { vec4 sh = windowShow(type, hs.xy, theme, runW, runH, footprint); room = mix(room * .8, sh.rgb * vec3(1.42, 1.2, .95), sh.a); } } if (leaf && runH < 1.2) room = vec3(.34, .27, .2) * (.5 + .5 * smoothstep(.0, .3, abs(fract(p.x * 7.0) - .5))) * (.35 + .65 * p.y / runH); }\n      if (k == 28) room = mix(')
      .replace('sEmit = room * (0.38 + 2.2 * uNight)', 'if (prime) { fres = .05 + .6 * pow(1.0 - clamp(-dot(eye, nW), 0.0, 1.0), 4.0); refl = mix(refl, vec3(.42, .44, .47), .45); }\n      sEmit = room * (prime ? .56 + .6 * uNight : 0.38 + .9 * uNight)')
      .replace('float theme = c.r, runW = max(c.g * 16.0, 0.3), runH = max(c.b * 8.0, 0.3);\n      vec3 eye = normalize(vSWorld - cameraPosition);\n      vec3 nW = normalize((vec4', 'bool prime = k == 25, leaf = prime && c.g > .5;\n      float theme = c.r, runW = max((leaf ? c.g - .5 : c.g) * 16.0, 0.3), runH = max(c.b * 8.0, 0.3);\n      vec3 eye = normalize(vSWorld - cameraPosition);\n      vec3 nW = normalize((vec4')
      .replace('vec4 shopFix(float type', SHOW + '\nvec4 shopFix(float type');
  };
  shopMat.customProgramCacheKey = () => glassKey.call(shopMat) + '-newbury';
  const materials = { shop: shopMat, sign: signMat };

  let shut = NEVER;
  const hours = (sign, theme = 0) => { const room = sign >= GENERIC ? KNOWN[sign - GENERIC]?.room : ROOM_OF[sign], h = Math.abs(Math.sin((sign + 1) * 12.9898 + theme * 78.233)) * 43.7 % 1; return room === 2 ? 9 + Math.floor(h * 5) : 2 + Math.floor(h * 8); };
  const shopHours = nb => nb.sign >= 0 ? hours(nb.sign) : nb.street ? (nb.kind === 'cafe' ? 9 : 3) + Math.floor(nb.theme / .39 * 6.99) : NEVER;
  // ---------- small geometry ----------
  const nrm = (a, b, c) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  };
  // textured quad (bl, br, tr, tl), uv rectangle in atlas pixels; n is the outward normal
  const quad = (gb, p, n, ux0, uy0, ux1, uy1) => {
    const a = uvAt(ux0, uy1), b = uvAt(ux1, uy1), c = uvAt(ux1, uy0), d = uvAt(ux0, uy0), col = [1, 1, 1];
    const i = [gb.v(...p[0], ...n, ...a, col), gb.v(...p[1], ...n, ...b, col), gb.v(...p[2], ...n, ...c, col), gb.v(...p[3], ...n, ...d, col)];
    gb.tri(i[0], i[1], i[2], ...n); gb.tri(i[0], i[2], i[3], ...n);
  };
  const stock = (theme, sign) => { const t = theme * 7.3, n = Math.floor(t); return sign === 6 || sign === 22 || sign === LUSH ? (6 + t - n) / 7.3 : n % 7 === 6 ? (n - 1 + t - n) / 7.3 : theme; };
  const themed = (theme, type) => { const t = theme * 7.3, n = Math.floor(t); return (n % 7 + (type + .08 + .84 * (t - n)) / 4) / 7.3; };
  // interior-mapped pane: local uv in metres from the run's lower-left, colour = [theme, width/16, height/8]
  const pane = (gb, f, ua, ub, ya, yb, d, runU0, runY0, runW, runH, theme, sgn, room, leaf = false) => {
    const own = room === undefined || room >= 10, col = [room >= 10 ? themed(theme, room - 10) : theme, Math.min(runW / 16, .49) + (leaf ? .5 : 0), runH / 8]; col.k = own ? 25 : 27 + room;
    const lx = u => sgn > 0 ? u - runU0 : runU0 - u;           // runU0 is the u edge where local x == 0
    const pts = [[ua, ya], [ub, ya], [ub, yb], [ua, yb]];
    const n = vN(f), idx = pts.map(([u, y]) => { const p = W(f, u, d, y); return gb.v(p[0], p[1], p[2], n[0], n[1], n[2], lx(u), y - runY0 + shut * 64, col); });
    gb.tri(idx[0], idx[1], idx[2], ...n); gb.tri(idx[0], idx[2], idx[3], ...n);
  };
  const GRANITE = K([.36, .35, .33], SURF.GRANITE), DARK_GRANITE = K([.17, .17, .18], SURF.GRANITE);
  const BRASS = K([.75, .43, .135], SURF.BRASS), IRON = K([.017, .019, .021], SURF.IRON);
  const PAVER = K([.34, .24, .19], SURF.PAVING), EDGE = K([.36, .35, .33], SURF.GRANITE);
  const SOIL = [.08, .06, .045], PLANTER = K([.07, .075, .08], SURF.PAINT);
  const frameOf = i => { const c = STYLES[i].frame.slice(); return K(c, SURF.PAINT); };
  const roofs = ROOFS.map((c, i) => K(c, i === 1 ? SURF.COPPER : SURF.PAINT));
  const frames = STYLES.map((_, i) => frameOf(i)), lacquer = STYLES.map(st => K(st.frame.slice(), SURF.LACQUER));
  const frameAt = (f, i) => lacquer[i];
  const gloss = (f, c) => K(c, SURF.LACQUER), GILT = K([.78, .47, .1], SURF.LACQUER);
  function rim(T, f, u0, u1, y0, y1, d, w, out, col) {
    box(T.body, f, u0, u1, y0, y0 + w, d, d + out, col, true); box(T.body, f, u0, u1, y1 - w, y1, d, d + out, col, true);
    box(T.body, f, u0, u0 + w, y0 + w, y1 - w, d, d + out, col); box(T.body, f, u1 - w, u1, y0 + w, y1 - w, d, d + out, col);
  }
  function panels(T, f, a, b, y0, y1, d, col, each = 1.1) {
    const n = Math.max(1, Math.round((b - a) / each)), w = (b - a) / n;
    if (y1 - y0 > .26) for (let k = 0; k < n; k++) if (w > .34) rim(T, f, a + w * k + .07, a + w * (k + 1) - .07, y0 + .07, y1 - .07, d, .035, .024, col);
  }

  // ---------- planning (deterministic per building and module; never draws from the building's own stream) ----------
  // Chooses what each module of a Newbury Street frontage is. Sets M.nb, and M.door for raised shops (their stoop).
  function planModule(P, e, F, M, mi) {
    const mw = M.m1 - M.m0, rr = rng(P.seed * 7919 + mi * 104729 + 11), t = rr();
    const nb = { kind: 'grade', parts: [], style: Math.floor(rr() * LOOKS), sign: Math.floor(rr() * GENERIC), awning: -1, blade: -1,
      theme: rr(), side: rr() < .5 ? -1 : 1, planter: rr() < .3, y0: P.y0, rise: 0 };
    if (mw >= 5.4 && t < .38) nb.kind = 'stoop';
    else if (mw >= 5 && t >= .38 && t < .46) nb.kind = 'cafe';
    nb.awning = rr() < (nb.kind === 'cafe' ? .95 : .38) ? Math.floor(rr() * FABRICS.length) : -1;
    nb.blade = rr() < .34 ? Math.floor(rr() * BLADE_NAMES.length) : -1;
    const m0 = M.m0 + .35, m1 = M.m1 - .35;
    if (nb.kind === 'stoop') {
      const rise = 5 + (rr() < .4 ? 1 : 0), landing = .92, end = landing + (rise - 1) * .28;
      const u = nb.side < 0 ? m0 + 1.05 : m1 - 1.05;
      M.door = { u, rise, porch: false, landing, end, floor: P.y0 + rise * .17, nb: true };
      nb.rise = rise; nb.floor = P.y0 + rise * .17;
      const a = nb.side < 0 ? u + .95 + .12 : m0, b = nb.side < 0 ? m1 : u - .95 - .12;
      if (b - a >= 2) nb.parts.push({ u0: a, u1: b, v0: nb.floor, v1: P.y0 + 3.05 });
      nb.doorU = u;
      // garden-level shop: an areaway under the window side, with steps down to a door
      if (nb.parts.length && b - a >= 3.3 && rr() < .78) nb.pit = { u0: a, u1: b, D: 1.5 };
    } else {
      const n = mw > 9.5 ? 2 : 1, wid = (m1 - m0 - (n - 1) * .5) / n;
      for (let k = 0; k < n; k++) {
        const a = m0 + k * (wid + .5), p = { u0: a, u1: a + wid, v0: P.y0 + .02, v1: P.y0 + 3.1 };
        if (nb.kind === 'grade') { p.doorU = rr() < .5 ? a + 1.0 + rr() * (wid * .25) : a + wid - 1.0 - rr() * (wid * .25); p.doorW = 1.2; }
        nb.parts.push(p);
      }
    }
    M.nb = nb; dressPlan(P, e, M, mi, nb);
  }

  const street = new Map(); let ranked = false;
  const middle = (f, u) => [f.P0[0] + f.U[0] * u, f.P0[1] + f.U[1] * u];
  const sideOf = f => f.N[1] < 0 ? 1 : -1;
  function knownAt(f, u0, u1) {
    if (h.district !== 'backbay') return -1;
    const a = middle(f, u0)[0], b = middle(f, u1)[0], lo = Math.min(a, b) - .4, hi = Math.max(a, b) + .4;
    return KNOWN.findIndex(k => k.s === sideOf(f) && k.x >= lo && k.x < hi);
  }
  function dressPlan(P, e, M, mi, nb) {
    const r = rng(P.seed * 6151 + mi * 7907 + 5), f = e.f, y0 = P.y0, fronts = nb.fronts = [];
    const got = knownAt(f, M.m0, M.m1), known = KNOWN[got];
    if (known && nb.kind === 'cafe') { nb.kind = 'grade'; nb.parts[0].doorU = (nb.parts[0].u0 + nb.parts[0].u1) / 2; nb.parts[0].doorW = 1.7; }
    nb.known = got; nb.roof = Math.floor(r() * ROOFS.length); nb.lit = r();
    const looks = r();
    nb.parts.forEach((p, k) => {
      const front = { ...p, part: p, k, sign: 0 }, w = p.u1 - p.u0;
      let look = nb.kind === 'cafe' ? (r() < .5 ? 'portal' : 'flush') : looks < .5 ? 'bay' : looks < .68 ? 'box' : looks < .84 ? 'portal' : 'flush';
      if (known && k === 0) look = known.look;
      if (look === 'bay' && nb.kind === 'cafe') look = 'flush';
      if (look === 'bay' && nb.kind === 'grade') {
        if (w < 4.4) look = 'portal';
        else {
          const dw = 1.55, left = r() < .5;
          p.doorU = left ? p.u0 + dw / 2 : p.u1 - dw / 2; p.doorW = 1.16; p.bay = .85;
          fronts.push({ k, part: p, look: 'door', sign: -1, u0: left ? p.u0 : p.u1 - dw, u1: left ? p.u0 + dw : p.u1, v0: p.v0, v1: p.v1, doorU: p.doorU, doorW: p.doorW });
          front.u0 = left ? p.u0 + dw + .12 : p.u0; front.u1 = left ? p.u1 : p.u1 - dw - .12;
          delete front.doorU;
        }
      }
      if (look === 'bay' && front.u1 - front.u0 < 2.3) look = 'flush';
      front.look = look; front.p = look === 'bay' ? .72 + r() * .2 : look === 'box' ? .3 + r() * .18 : 0;
      if (look === 'box') p.bay = front.p;
      if (nb.pit && look === 'bay') front.p = .62;
      fronts.push(front);
      const c = middle(f, (p.u0 + p.u1) / 2);
      front.key = sideOf(f) + ':' + Math.round(c[0] * 4) + ':' + Math.round(c[1] * 4);
      street.set(front.key, { x: c[0], s: sideOf(f), known: known && k === 0 ? GENERIC + got : -1, old: P.newFront === e ? -1 : (nb.sign + k * 5) % GENERIC, i: -1 }); ranked = false;
    });
    nb.blade = known ? known.blade : r() < .72 ? 0 : -1; nb.bladePick = r();
    if (known) nb.awning = known.awning; else if (nb.awning < 0 && r() < .22) nb.awning = Math.floor(r() * FABRICS.length);
    nb.board = r() < .3; nb.pots = r() < .45;
  }
  function named(nb, front) {
    if (front.sign < 0 || front.named) return front;
    if (!ranked) {
      const all = [...street.values()].sort((a, b) => a.x - b.x || a.s - b.s);
      const taken = new Map(), give = (v, i) => { v.i = i; if (i >= 0) (taken.get(i) || taken.set(i, []).get(i)).push(v); };
      const room = (v, i) => { let m = 1e9; const list = taken.get(i); if (list) for (const o of list) { const d = Math.abs(o.x - v.x) + (o.s === v.s ? 0 : 45); if (d < m) m = d; } return m; };
      for (const v of all) give(v, v.known);
      for (const v of all) if (v.i < 0 && v.old >= 0 && room(v, v.old) >= 45) give(v, v.old);
      for (const v of all) if (v.i < 0) { let best = -1, pick = -1; for (let i = 0; i < GENERIC; i++) { const d = room(v, i); if (d > best) { best = d; pick = i; } } give(v, pick); }
      ranked = true;
    }
    front.sign = nb.known >= 0 && front.k === 0 ? GENERIC + nb.known : street.get(front.key)?.i ?? 0;
    front.room = front.sign >= GENERIC ? KNOWN[front.sign - GENERIC].room : ROOM_OF[front.sign];
    front.style = styleOf(front.sign);
    front.named = true;
    if (front.k === 0) {
      nb.style = front.style;
      if (nb.blade >= 0 && nb.known < 0) { const list = BLADES_FOR[front.room]; nb.blade = list[Math.floor(nb.bladePick * list.length)]; }
    }
    return front;
  }

  // openings handed to wall(): shop windows ('sf'), the stoop entrance and the basement lights under a raised shop
  function shopOps(P, M, ops, winCol, r) {
    const nb = M.nb, y0 = P.y0;
    for (const q of nb.fronts) if (q.look !== 'door') named(nb, q);
    for (const q of nb.fronts) {
      const lead = nb.fronts.find(o => o.k === q.k && o.look !== 'door');
      ops.push({ u0: q.u0, u1: q.u1, v0: q.v0, v1: q.v1, depth: .3, kind: 'sf', part: q, base: y0, nb: { kind: nb.kind, side: nb.side, theme: nb.theme, sign: lead.sign, pit: nb.pit, roof: nb.roof, style: lead.style, type: lead.room } });
    }
    if (nb.kind === 'stoop') {
      const u = M.door.u, bottom = M.door.floor;
      ops.push({ u0: u - .64, u1: u + .64, v0: bottom, v1: Math.min(bottom + 2.88, P.fl1 - .12), depth: .41, kind: 'door', arch: false, col: P.door });
      const wp = nb.parts[0];
      if (wp) {
        const n = Math.max(1, Math.round((wp.u1 - wp.u0) / 2.2)), w = (wp.u1 - wp.u0) / n, v0 = nb.pit ? y0 + .02 : y0 + .3;
        for (let k = 0; k < n; k++) {
          const c = wp.u0 + w * (k + .5), v1 = nb.floor - .2;
          if (v1 - v0 > .35) ops.push({ u0: c - .42, u1: c + .42, v0, v1, depth: .18, kind: 'base', col: winCol(r) });
        }
      }
    }
  }

  // ---------- the shopfront inside its opening ----------
  function storefront(T, f, o, wallCol) {
    shut = shopHours(o.nb);
    try { openFront(T, f, o, wallCol); } finally { shut = NEVER; }
  }
  function openFront(T, f, o, wallCol) {
    if (o.part.look === 'bay') return bayFront(T, f, o);
    if (o.part.look === 'box') return boxFront(T, f, o, wallCol);
    glazed(T, f, o, wallCol);
    if (o.part.look === 'portal') portal(T, f, o);
  }
  function glazed(T, f, o, wallCol) {
    const nb = o.nb, p = o.part, st = nb.style, fine = nb.room === undefined, fr = (fine ? lacquer : frames)[st], dg = -.26, trim = T.trim, room = nb.room ?? nb.type + 10;
    const { u0, u1, v0, v1 } = o, sgn = (vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0]) > 0 ? 1 : -1, e = o.shallow === undefined ? 0 : .01, s0 = u0 + e, s1 = u1 - e, top = v1 - e;
    // reveal
    poly(T.body, [W(f, s0, 0, v0), W(f, s0, dg, v0), W(f, s0, dg, v1), W(f, s0, 0, v1)], vU(f), trim);
    poly(T.body, [W(f, s1, 0, v0), W(f, s1, dg, v0), W(f, s1, dg, v1), W(f, s1, 0, v1)], neg(vU(f)), trim);
    poly(T.body, [W(f, u0, 0, top), W(f, u1, 0, top), W(f, u1, dg, top), W(f, u0, dg, top)], [0, -1, 0], trim);
    poly(T.body, [W(f, u0, 0, v0 + e), W(f, u1, 0, v0 + e), W(f, u1, dg, v0 + e), W(f, u0, dg, v0 + e)], UP, GRANITE);
    const riser = nb.kind === 'cafe' ? .38 : .62, vg = v0 + riser, vt = Math.min(v1 - .42, v0 + 2.5), theme = fine ? stock(nb.theme, nb.sign) : nb.theme;
    const runs = p.doorU === undefined ? [[u0, u1]] : [[u0, p.doorU - p.doorW / 2], [p.doorU + p.doorW / 2, u1]];
    const ref = sgn > 0 ? 0 : 1;
    for (const [a, b] of runs) {
      if (b - a < .25) continue;
      // stall riser and its cap
      rect(T.body, f, a, b, v0, vg, dg + .02, nb.kind === 'cafe' || fine ? fr : DARK_GRANITE);
      if (fine) panels(T, f, a, b, v0 + .06, vg - .05, dg + .02, fr);
      box(T.body, f, a, b, vg - .05, vg, dg - .02, dg + .1, fr, true);
      // glass: one room behind the whole run
      const rw = b - a, left = sgn > 0 ? a : b;
      pane(T.shop, f, a, b, vg, vt, dg, left, vg, rw, vt - vg, theme + (a === u0 || fine ? 0 : .31), sgn, room);
      pane(T.shop, f, a, b, vt + .08, v1 - .06, dg, left, vt + .08, rw, v1 - .06 - vt - .08, theme + .15, sgn, room);
      // mullions
      const n = Math.max(1, Math.round(rw / 1.65));
      for (let k = 0; k <= n; k++) {
        if ((k === 0 && a === u0) || (k === n && b === u1)) continue;     // the opening's own jambs are drawn below
        const um = a + rw * k / n;
        box(T.body, f, um - .04, um + .04, vg, v1 - .06, dg, dg + .07, fr);
      }
      if (!mobile) for (let k = 1; k < n * 2; k++) { const um = a + rw * k / (n * 2); if (k % 2) box(T.body, f, um - .02, um + .02, vt + .08, v1 - .06, dg, dg + .05, fr); }
    }
    // rails across the top of the glass, and the head frame
    box(T.body, f, u0, u1, vt, vt + .08, dg - .02, dg + .09, fr, true);
    box(T.body, f, u0, u1, v1 - .08, v1, dg - .02, dg + .09, fr, true);
    for (const x of [u0, u1]) box(T.body, f, x - (x === u0 ? 0 : .07), x + (x === u0 ? .07 : 0), v0, v1, dg - .02, dg + .09, fr);
    if (p.doorU !== undefined) {
      const dc = p.doorU, hw = p.doorW / 2, dd = dg - (o.shallow ?? .72), top = vt;
      // recessed entry: side returns, threshold, glazed door, transom above
      for (const s of [-1, 1]) {
        const x = dc + s * hw;
        poly(T.body, [W(f, x, dg, v0), W(f, x, dd, v0), W(f, x, dd, top), W(f, x, dg, top)], s < 0 ? vU(f) : neg(vU(f)), fr);
      }
      poly(T.body, [W(f, dc - hw, dg, v0), W(f, dc + hw, dg, v0), W(f, dc + hw, dd, v0), W(f, dc - hw, dd, v0)], UP, GRANITE);
      poly(T.body, [W(f, dc - hw, dg, top), W(f, dc + hw, dg, top), W(f, dc + hw, dd, top), W(f, dc - hw, dd, top)], [0, -1, 0], fr);
      const dw = hw - .02;
      pane(T.shop, f, dc - dw, dc + dw, v0 + .3, top - .14, dd, sgn > 0 ? dc - dw : dc + dw, v0 + .3, dw * 2, top - .14 - v0 - .3, theme + .6, sgn, room, fine);
      for (const s of [-1, 1]) box(T.body, f, dc + s * dw - (s > 0 ? .05 : 0), dc + s * dw + (s < 0 ? .05 : 0), v0, top, dd, dd + .06, fr);
      box(T.body, f, dc - dw, dc + dw, v0, v0 + .3, dd, dd + .05, fr, true);
      box(T.body, f, dc - dw, dc + dw, top - .14, top, dd, dd + .06, fr, true);
      if (fine) box(T.body, f, dc - dw + .07, dc + dw - .07, v0 + .04, v0 + .24, dd + .05, dd + .058, BRASS);
      pane(T.shop, f, dc - hw, dc + hw, top + .08, v1 - .06, dg, sgn > 0 ? dc - hw : dc + hw, top + .08, hw * 2, v1 - .06 - top - .08, theme + .2, sgn, room);
      const hx = dc + (nb.side < 0 ? -1 : 1) * (dw - .12);
      box(T.body, f, hx - .015, hx + .015, v0 + .85, v0 + 1.3, dd + .06, dd + .1, BRASS, true);
    }
  }

  function turn(f, a, b) {
    const du = b[0] - a[0], dd = b[1] - a[1], L = Math.hypot(du, dd), cu = du / L, cd = dd / L;
    return { P0: [f.P0[0] + f.U[0] * a[0] + f.N[0] * a[1], f.P0[1] + f.U[1] * a[0] + f.N[1] * a[1]],
      U: [f.U[0] * cu + f.N[0] * cd, f.U[1] * cu + f.N[1] * cd], N: [f.N[0] * cu - f.U[0] * cd, f.N[1] * cu - f.U[1] * cd], L };
  }
  function bayShape(f, q) {
    const c = Math.min(.68, (q.u1 - q.u0) * .2), pts = [[q.u0, 0], [q.u0 + c, q.p], [q.u1 - c, q.p], [q.u1, 0]];
    return { pts, faces: [0, 1, 2].map(i => turn(f, pts[i], pts[i + 1])) };
  }
  const handed = f => (vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0]) > 0 ? 1 : -1;
  function hip(T, f, q, y, top, col, over) {
    const c = Math.min(.68, (q.u1 - q.u0) * .2), a = [[q.u0 - over, 0], [q.u0 + c - over * .5, q.p + over], [q.u1 - c + over * .5, q.p + over], [q.u1 + over, 0]];
    const b = [[q.u0 + .12, 0], [q.u0 + c, .06], [q.u1 - c, .06], [q.u1 - .12, 0]], th = .11;
    for (let i = 0; i < 3; i++) {
      const g0 = turn(f, a[i], a[i + 1]), P = (p, yy) => W(f, p[0], p[1], yy);
      rect(T.body, g0, 0, g0.L, y, y + th, 0, frameAt(f, q.st));
      const v = [P(a[i], y + th), P(a[i + 1], y + th), P(b[i + 1], top), P(b[i], top)];
      let n = nrm(v[0], v[1], v[2]); if (n[1] < 0) n = neg(n);
      poly(T.body, v, n, col);
    }
    poly(T.body, a.map(p => W(f, p[0], p[1], y)), [0, -1, 0], frameAt(f, q.st));
  }
  function levels(o) {
    const q = o.part, y0 = o.base, raised = q.v0 > y0 + .3;
    return { y0, raised, low: o.nb.pit ? y0 + .5 : SY + .02, vg: raised ? q.v0 + .16 : y0 + .52, vf: y0 + 3.02, vc: y0 + 3.52, top: y0 + 3.9 };
  }
  function bayFront(T, f, o) {
    const q = o.part, nb = { ...o.nb, theme: stock(o.nb.theme, o.nb.sign) }, { y0, raised, low, vg, vf, vc, top } = levels(o), { pts, faces } = bayShape(f, q);
    q.st = nb.style;
    const fr = frameAt(f, nb.style), stone = raised ? T.base : fr, vt = vf - .5, sgn = handed(f), foot = mobile ? 0 : .05;
    faces.forEach((F, i) => {
      const L = F.L, n = i === 1 ? Math.max(1, Math.round(L / 1.7)) : 1;
      rect(T.body, F, 0, L, low, vg - .1, 0, stone);
      if (raised && !nb.pit) for (let k = 0; k < n; k++) { const m = L * (k + .5) / n, hw = Math.min(.42, L / n * .32); pane(T.shop, F, m - hw, m + hw, y0 + .14, vg - .3, .012, sgn > 0 ? m - hw : m + hw, y0 + .14, hw * 2, vg - .44 - y0, nb.theme + .53, sgn, nb.type + 10, true); }
      box(T.body, F, -foot, L + foot, vg - .1, vg, -.02, .07, fr, true);
      if (!raised) panels(T, F, 0, L, low + .16, vg - .1, 0, fr);
      pane(T.shop, F, 0, L, vg, vt, -.02, sgn > 0 ? 0 : L, vg, L, vt - vg, nb.theme, sgn, nb.type + 10);
      pane(T.shop, F, 0, L, vt + .07, vf, -.02, sgn > 0 ? 0 : L, vt + .07, L, vf - vt - .07, nb.theme + .15, sgn, nb.type + 10);
      box(T.body, F, 0, L, vt, vt + .07, -.02, .05, fr, true);
      for (let k = 0; k <= n; k++) { const m = L * k / n, e = k === 0 || k === n ? .06 : .03; box(T.body, F, Math.max(0, m - e), Math.min(L, m + e), vg, vf, -.02, .04, fr); }
      if (!mobile) for (let k = 1; k < n * 4; k++) if (k % 4) { const m = L * k / (n * 4); if (i === 1) box(T.body, F, m - .012, m + .012, vt + .07, vf, -.02, .025, fr); }
      rect(T.body, F, 0, L, vf, vc, .02, fr);
    });
    if (nb.pit) poly(T.body, pts.map(([u, d]) => W(f, u, d, low)), [0, -1, 0], stone);
    else for (const F of faces) box(T.body, F, -foot, F.L + foot, low, low + .16, 0, .05, GRANITE);
    hip(T, f, q, vc, top, roofs[nb.roof], .13);
  }
  function bayFar(T, f, o) {
    const q = o.part, nb = { ...o.nb, theme: stock(o.nb.theme, o.nb.sign) }, { low, vg, vf, vc, top } = levels(o), { faces } = bayShape(f, q), sgn = handed(f);
    q.st = nb.style;
    for (const F of faces) {
      rect(T.body, F, 0, F.L, low, vg, 0, DARK_GRANITE);
      pane(T.shop, F, 0, F.L, vg, vf, 0, sgn > 0 ? 0 : F.L, vg, F.L, vf - vg, nb.theme, sgn, nb.type + 10);
      rect(T.body, F, 0, F.L, vf, vc, .02, frameAt(f, nb.style));
    }
    hip(T, f, q, vc, top, roofs[nb.roof], .13);
  }
  const shifted = (f, D) => ({ ...f, P0: [f.P0[0] + f.N[0] * D, f.P0[1] + f.N[1] * D] });
  function boxFront(T, f, o, wallCol) {
    const q = o.part, D = q.p, { y0 } = levels(o), fr = frameAt(f, o.nb.style), a = o.u0 - .16, b = o.u1 + .16, bottom = o.nb.pit ? o.v0 - .12 : y0;
    const F = shifted(f, D);
    glazed(T, F, { ...o, v1: o.v1 - .02 }, fr);
    box(T.body, f, a, o.u0, bottom, y0 + 3.86, 0, D + .04, fr, true); box(T.body, f, o.u1, b, bottom, y0 + 3.86, 0, D + .04, fr, true);
    box(T.body, f, o.u0, o.u1, o.v1 - .02, y0 + 3.86, 0, D, fr, true);
    if (o.v0 > y0 + .1) box(T.body, f, o.u0, o.u1, bottom, o.v0, 0, D, fr, true);
    box(T.body, f, a - .06, b + .06, y0 + 3.8, y0 + 3.9, 0, D + .12, fr, true);
    const w = o.u1 - o.u0, n = Math.round(w / .3), ya = o.v1 - .5;
    if (!mobile) for (let k = 1; k < n; k++) { const u = o.u0 + w * k / n; box(T.body, F, u - .028, u + .028, ya, o.v1 - .04, -.24, -.15, fr); }
  }
  function portal(T, f, o) {
    const { y0 } = levels(o), fr = frameAt(f, o.nb.style), lo = o.nb.pit || o.v0 > y0 + .3 ? o.v0 - .1 : y0;
    for (const x of [o.u0 - .15, o.u1 + .15]) {
      box(T.body, f, x - .15, x + .15, lo, y0 + 3.16, 0, .15, fr, true);
      box(T.body, f, x - .19, x + .19, lo, lo + .32, 0, .2, fr, true);
      box(T.body, f, x - .19, x + .19, y0 + 3.02, y0 + 3.16, 0, .21, fr, true);
      if (!mobile) for (const s of [-.07, 0, .07]) box(T.body, f, x + s - .014, x + s + .014, lo + .4, y0 + 2.94, .15, .17, fr);
    }
    const a = o.u0 - .36, b = o.u1 + .36;
    box(T.body, f, a, b, y0 + 3.74, y0 + 3.86, 0, .34, fr, true);
    if (!mobile) for (let u = a + .1; u < b - .1; u += .24) box(T.body, f, u, u + .11, y0 + 3.65, y0 + 3.74, .1, .26, fr, true);
  }

  // distant version: one pane and a frame colour
  function flat(T, f, o) {
    shut = shopHours(o.nb);
    try { farFront(T, f, o); } finally { shut = NEVER; }
  }
  function farFront(T, f, o) {
    const nb = o.nb.room === undefined ? { ...o.nb, theme: stock(o.nb.theme, o.nb.sign) } : o.nb, sgn = (vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0]) > 0 ? 1 : -1, fr = frameAt(f, nb.style);
    const vg = o.v0 + .55, left = sgn > 0 ? o.u0 : o.u1;
    const room = nb.room ?? nb.type + 10;
    if (o.part?.look === 'bay') return bayFar(T, f, o);
    if (nb.room !== undefined) {
      // Single quad in the existing glass batch, just in front of the uncut middle-distance wall.
      pane(T.glass, f, o.u0, o.u1, o.v0, o.v1, .03, left, o.v0, o.u1 - o.u0, o.v1 - o.v0, nb.theme, sgn, room);
      return;
    }
    rect(T.body, f, o.u0, o.u1, o.v0, vg, .02, DARK_GRANITE);
    pane(T.shop, f, o.u0, o.u1, vg, o.v1, -.1, left, vg, o.u1 - o.u0, o.v1 - vg, nb.theme, sgn, room);
    box(T.body, f, o.u0, o.u1, o.v1 - .08, o.v1, -.1, .02, fr);
  }

  // ---------- fascia boards with lettering, awnings, blade signs ----------
  // true when u grows to the right as seen from the street (atlas x then grows with u)
  const rightIsU = f => (vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0]) < 0;
  function sign(T, f, u0, u1, yb, yt, d, idx, plain = false) {
    const st = STYLES[styleOf(idx)], w = u1 - u0, cx = (idx % COLS) * CW, cy = Math.floor(idx / COLS) * CH, n = vN(f), r = rightIsU(f);
    const hb = Math.min(yt - yb, w * CH / CW), wn = hb * CW / CH, m = (u0 + u1) / 2, ym = (yb + yt) / 2;
    if (plain === 'board') { box(T.body, f, u0, u1, yb, yt, .02, d, gloss(f, st.frame.map(c => c * .9)), true); if (!st.bare) rim(T, f, u0 + .025, u1 - .025, yb + .025, yt - .025, d, .02, .018, GILT); }
    if (!plain) box(T.body, f, u0, u1, yb, yt, 0, d, gloss(f, st.frame.map(c => c * .9)), true);
    const face = (a, b, ya, yy, dd, x0, x1, ta, tb) => {
      const p = [W(f, a, dd, ya), W(f, b, dd, ya), W(f, b, dd, yy), W(f, a, dd, yy)];
      quad(T.sign, r ? p : [p[1], p[0], p[3], p[2]], n, cx + x0, cy + ta, cx + x1, cy + tb);
    };
    const l = m - wn / 2, q = m + wn / 2, lo = ym - hb / 2, hi = ym + hb / 2, D = d + .006, blank = (a, b, c, e) => face(a, b, c, e, D, 8 * S, 9 * S, CH * .5, CH * .5 + 2);
    face(l, q, lo, hi, D, 3 * S, CW - 3 * S, 2 * S, CH - 2 * S);
    if (l - u0 > .01) { blank(u0, l, yb, yt); blank(q, u1, yb, yt); }
    if (lo - yb > .01) { blank(l, q, yb, lo); blank(l, q, hi, yt); }
    if (plain) return;
    // cap moulding
    box(T.body, f, u0 - .05, u1 + .05, yt, yt + .09, 0, d + .07, gloss(f, st.frame.map(c => c * .9 + .02)), true);
    if (!st.bare) rim(T, f, u0 + .03, u1 - .03, yb + .03, yt - .03, d, .02, .018, GILT);
  }

  function awning(T, f, u0, u1, y, fab, lod, out = 1.3) {
    const w = u1 - u0, drop = .62 * out / 1.3, n = vN(f), fx = FWd * (fab % FABRICS.length), fy = FY;
    const span = FWd * Math.min(1, Math.max(1, Math.round(w / .36)) / 8);
    const top = [W(f, u0, 0, y), W(f, u1, 0, y)], front = [W(f, u0, out, y - drop), W(f, u1, out, y - drop)];
    const slope = nrm(top[0], front[0], top[1]);
    const nn = [n[0] * drop, out, n[2] * drop], l = Math.hypot(...nn), nrmU = nn.map(x => x / l);
    quad(T.sign, [front[0], front[1], top[1], top[0]], nrmU, fx, fy, fx + span, fy + FHt);
    // valance
    const vy = y - drop - .22;
    quad(T.sign, [W(f, u0, out, vy), W(f, u1, out, vy), W(f, u1, out + .004, y - drop + .008), W(f, u0, out + .004, y - drop + .008)], n, fx, fy, fx + span, fy + FHt * .5);
    for (const [uu, s] of [[u0, -1], [u1, 1]]) {
      const sn = [vU(f)[0] * s, 0, vU(f)[2] * s];
      quad(T.sign, [W(f, uu, 0, y), W(f, uu, out, y - drop), W(f, uu, out, vy), W(f, uu, 0, y - .22 - 0)], sn, fx, fy, fx + 8, fy + 8);
    }
    // underside
    quad(T.sign, [W(f, u0, 0, y - .03), W(f, u1, 0, y - .03), W(f, u1, out - .02, y - drop - .03), W(f, u0, out - .02, y - drop - .03)], [0, -1, 0], fx, fy, fx + 8, fy + 8);
    void slope; void w; void lod;
  }

  function canopy(T, f, q, y, fab, out = .62, drop = .3) {
    const { pts } = bayShape(f, q), k = out * Math.tan(Math.atan2(q.p, pts[1][0] - pts[0][0]) / 2);
    cloth(T, f, pts, [[q.u0 - .04, .05], [pts[1][0] - k, q.p + out], [pts[2][0] + k, q.p + out], [q.u1 + .04, .05]], y, drop, fab);
  }
  function shade(T, f, u0, u1, y, fab, out = 1.3) {
    cloth(T, f, [[u0, 0], [u0, 0], [u1, 0], [u1, 0]], [[u0, .03], [u0, out], [u1, out], [u1, .03]], y, .62 * out / 1.3, fab);
  }
  function cloth(T, f, pts, hem, y, drop, fab) {
    const plain = !FABRICS[fab % FABRICS.length][1], low = y - drop, half = plain ? .46 : .18, step = 16 * S;
    const sides = [0, 1, 2].map(i => turn(f, hem[i], hem[i + 1])), mid = sides[1].L / 2, start = [-sides[0].L - mid, -mid, mid];
    const fx = FWd * (fab % FABRICS.length), at = (x, yy) => uvAt(fx + x, FY + yy), white = [1, 1, 1];
    const put = (P, n, uv) => { const i = P.map((p, j) => T.sign.v(...p, ...n, ...uv[j], white)); for (let j = 2; j < P.length; j++) T.sign.tri(i[0], i[j - 1], i[j], ...n); };
    sides.forEach((g, i) => {
      const L = g.L, dir = [(hem[i + 1][0] - hem[i][0]) / L, (hem[i + 1][1] - hem[i][1]) / L];
      const [A, B] = [pts[i], pts[i + 1]].map(p => { const u = p[0] - hem[i][0], d = p[1] - hem[i][1]; return [u * dir[0] + d * dir[1], d * dir[0] - u * dir[1]]; });
      const crest = s => {
        if (s <= 0 && A[0] <= .06) return [A[0], A[1], y]; if (s >= L && B[0] >= L - .06) return [B[0], B[1], y];
        if (s < A[0]) { const t = s / A[0]; return [s, A[1] * t, low + drop * t]; }
        if (s > B[0]) { const t = (L - s) / (L - B[0]); return [s, B[1] * t, low + drop * t]; }
        const t = (s - A[0]) / (B[0] - A[0]); return [s, A[1] + (B[1] - A[1]) * t, y];
      };
      const cuts = new Set([0, L]); for (const s of [A[0], B[0]]) if (s > .06 && s < L - .06) cuts.add(s);
      for (let m = Math.ceil((start[i] + half / 2) / half); m * half - half / 2 < start[i] + L; m++) { const s = m * half - half / 2 - start[i]; if (s > .004 && s < L - .004) cuts.add(s); }
      const row = [...cuts].sort((a, b) => a - b), n = vN(g), bends = plain ? 1 : mobile ? 2 : 4;
      for (let j = 0; j + 1 < row.length; j++) {
        const a = row[j], b = row[j + 1], w = (start[i] + (a + b) / 2 + half / 2) / half, m = Math.floor(w), band = ((m % 16) + 16) % 16 * step, x = s => band + step * Math.min(.94, Math.max(.06, (start[i] + s + half / 2) / half - m));
        const ca = crest(a), cb = crest(b), P = [W(g, a, 0, low), W(g, b, 0, low), W(g, cb[0], cb[1], cb[2]), W(g, ca[0], ca[1], ca[2])];
        const e = [0, 1, 2].map(v => P[1][v] - P[0][v]), h = [0, 1, 2].map(v => (P[2][v] + P[3][v] - P[0][v] - P[1][v]) / 2), up = [e[1] * h[2] - e[2] * h[1], e[2] * h[0] - e[0] * h[2], e[0] * h[1] - e[1] * h[0]], l = Math.hypot(...up) * Math.sign(up[1] || 1), wing = Math.abs(up[1] / l) < .12;
        put(P, wing ? n : up.map(v => v / l), [at(x(a), 118 * S), at(x(b), 118 * S), at(x(b), 74 * S), at(x(a), 74 * S)]);
        const deep = s => plain ? .2 : .15 + .06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (start[i] + s + half / 2) / half - m)));
        for (let v = 0; v < bends; v++) { const p = a + (b - a) * v / bends, r = a + (b - a) * (v + 1) / bends; put([W(g, p, 0, low - deep(p)), W(g, r, 0, low - deep(r)), W(g, r, .004, low + .008), W(g, p, .004, low + .008)], n, [at(x(p), 62 * S), at(x(r), 62 * S), at(x(r), 2), at(x(p), 2)]); }
        put([W(g, a, -.012, low - .02), W(g, b, -.012, low - .02), W(g, cb[0], cb[1], cb[2] - .03), W(g, ca[0], ca[1], ca[2] - .03)], wing ? neg(n) : [0, -1, 0], [0, 1, 2, 3].map(() => at((x(a) + x(b)) / 2, 8)));
      }
    });
  }

  function blade(T, f, u, y, idx) {
    const bx = BWd * (idx % 8), by = BY + BHt * Math.floor(idx / 8);
    box(T.iron === undefined ? T.body : T.body, f, u - .02, u + .02, y + .6, y + .65, 0, .85, IRON, true);
    for (const s of [-1, 1]) {
      const d = .55, p = [W(f, u + s * .02, d, y), W(f, u + s * .02, d + .65, y), W(f, u + s * .02, d + .65, y + .5), W(f, u + s * .02, d, y + .5)];
      const nn = [vU(f)[0] * s, 0, vU(f)[2] * s];
      const D = [p[1][0] - p[0][0], p[1][2] - p[0][2]], right = [nn[2], -nn[0]];      // Y x nn
      quad(T.sign, D[0] * right[0] + D[1] * right[1] > 0 ? p : [p[1], p[0], p[3], p[2]], nn, bx, by, bx + BWd, by + BHt);
    }
    box(T.body, f, u - .017, u + .017, y - .018, y + .518, .532, 1.218, GILT, true);
    for (const d of [.66, 1.09]) box(T.body, f, u - .008, u + .008, y + .5, y + .6, d - .008, d + .008, IRON);
  }

  function fasciaAndAwnings(P, e, T, lod) {
    const f = e.f, y0 = P.y0;
    for (const M of e.fac.mods) {
      const nb = M.nb; if (!nb) continue;
      for (const q of nb.fronts) {
        if (q.look === 'door') { box(T.body, f, q.u0 - .04, q.u1 + .04, y0 + 3.1, y0 + 3.26, 0, .16, frameAt(f, nb.style), true); continue; }
        named(nb, q); shut = hours(q.sign);
        const own = STYLES[q.style], fab = nb.awning, yes = lod < 2 && fab >= 0 && (nb.kind === 'cafe' || q.k === 0);
        if (q.look === 'bay') {
          const F = bayShape(f, q).faces;
          sign(T, F[1], .15, F[1].L - .15, y0 + 3.11, y0 + 3.47, .085, q.sign, 'board');
          if (yes && lod === 0) canopy(T, f, q, y0 + 3.05, fab); else if (yes) for (const G of F) awning(T, G, G === F[1] ? 0 : .05, G === F[1] ? G.L : G.L - .05, y0 + 3.04, fab, lod, .6);
        } else {
          sign(T, f, q.u0 - .1, q.u1 + .1, y0 + 3.18, y0 + 3.74, .13 + (q.look === 'box' ? q.p : 0), q.sign);
          if (yes) (lod ? awning : shade)(T, q.look === 'box' ? shifted(f, q.p) : f, q.u0 + .1, q.u1 - .1, y0 + 3.05, fab, lod ? lod : 1.3);
        }
        if (lod === 0 && !mobile && nb.lit < .6 && q.look !== 'bay') {
          const D = .13 + (q.look === 'box' ? q.p : 0), n = Math.max(2, Math.round((q.u1 - q.u0) / 1.5));
          for (let i = 0; i < n; i++) spot(T, f, q.u0 + (q.u1 - q.u0) * (i + .5) / n, y0 + 3.86, D);
        }
        void own;
      }
      shut = NEVER;
      if (lod === 0 && nb.kind === 'stoop') entrance(T, f, M, nb, y0);
      if (lod === 0 && nb.blade >= 0 && nb.parts.length) {
        const p = nb.parts[0], u = nb.kind === 'stoop' ? (nb.side < 0 ? p.u1 + .02 : p.u0 - .02) : (nb.side < 0 ? p.u0 - .17 : p.u1 + .17);
        const first = nb.fronts.find(q => q.sign >= 0); if (first) shut = hours(first.sign);
        blade(T, f, u, y0 + 2.55, nb.blade); shut = NEVER;
      }
    }
  }
  const glow = (gb, p, n) => quad(gb, p, n, 8 * S, LY + 8 * S, 24 * S, LY + 24 * S);
  function spot(T, f, u, y, D) {
    box(T.body, f, u - .012, u + .012, y, y + .024, D, D + .42, IRON, true);
    box(T.body, f, u - .06, u + .06, y - .08, y + .03, D + .36, D + .5, IRON);
    glow(T.sign, [W(f, u - .055, D + .365, y - .081), W(f, u + .055, D + .365, y - .081), W(f, u + .055, D + .495, y - .081), W(f, u - .055, D + .495, y - .081)], [0, -1, 0]);
  }
  function lantern(T, f, u, y) {
    box(T.body, f, u - .015, u + .015, y + .3, y + .33, 0, .16, IRON, true);
    box(T.body, f, u - .1, u + .1, y + .27, y + .33, .04, .24, IRON, true);
    box(T.body, f, u - .07, u + .07, y - .05, y, .07, .21, IRON, true);
    const F = shifted(f, .22), l = turn(f, [u - .08, .06], [u - .08, .22]), k = turn(f, [u + .08, .22], [u + .08, .06]);
    const face = (g0, a, b, n) => glow(T.sign, [W(g0, a, 0, y), W(g0, b, 0, y), W(g0, b, 0, y + .27), W(g0, a, 0, y + .27)], n);
    face(F, u - .07, u + .07, vN(f)); face(l, 0, l.L, vN(l)); face(k, 0, k.L, vN(k));
  }
  function entrance(T, f, M, nb, y0) {
    const u = M.door.u, y = M.door.floor;
    if (!mobile) lantern(T, f, u + nb.side * 1.06, y + 1.75);
  }

  // ---------- the strip between wall and kerb: pavement, granite edging, planters, patios ----------
  function planter(T, f, u, d, len, seed) {
    const hgt = .55, wd = .5;
    box(T.body, f, u - len / 2, u + len / 2, SY + .03, SY + .03 + hgt, d - wd / 2, d + wd / 2, PLANTER, true);
    box(T.body, f, u - len / 2 - .03, u + len / 2 + .03, SY + .03 + hgt - .05, SY + .03 + hgt + .02, d - wd / 2 - .03, d + wd / 2 + .03, DARK_GRANITE, true);
    rect(T.body, f, u - len / 2 + .02, u + len / 2 - .02, SY + .03 + hgt + .015, SY + .03 + hgt + .016, d, SOIL);
    const rr = rng(seed), n = Math.max(2, Math.round(len / .55));
    for (let i = 0; i < n; i++) {
      const uu = u - len / 2 + len * (i + .5) / n, r = .2 + rr() * .1, y = SY + .03 + hgt;
      if (rr() < .3) cone(T.body, f, uu, d, y, r * .8, 1.2 + rr() * .5, rr);
      else ball(T.body, f, uu, d, y, r, rr);
    }
  }
  function ball(gb, f, u, d, y, r, rr, tint) {
    const nr = mobile ? 6 : 9, nl = mobile ? 3 : 5, col = tint || K([.07 + rr() * .03, .2 + rr() * .06, .07], SURF.SHRUB);
    const ring = k => { const a = Math.PI * (k / nl) * .5, rad = r * Math.cos(a), yy = y + r * .75 + r * Math.sin(a) * .95 - (k === 0 ? r * .3 : 0);
      return Array.from({ length: nr }, (_, i) => { const t = i * 2 * Math.PI / nr, nx = Math.cos(t) * Math.cos(a), nz = Math.sin(t) * Math.cos(a), p = W(f, u + rad * Math.cos(t), d + rad * Math.sin(t), yy);
        const nv = [f.U[0] * nx + f.N[0] * nz, Math.sin(a), f.U[1] * nx + f.N[1] * nz];
        return gb.v(p[0], p[1], p[2], ...nv, p[0], p[1], col); }); };
    let prev = ring(0);
    for (let k = 1; k <= nl; k++) {
      const cur = ring(k);
      for (let i = 0; i < nr; i++) { const j = (i + 1) % nr, nn = [gb.n[cur[i] * 3] , gb.n[cur[i] * 3 + 1], gb.n[cur[i] * 3 + 2]];
        gb.tri(prev[i], prev[j], cur[j], ...nn); gb.tri(prev[i], cur[j], cur[i], ...nn); }
      prev = cur;
    }
  }
  function cone(gb, f, u, d, y, r, hgt, rr) {
    const n = mobile ? 6 : 8, col = K([.05, .15 + rr() * .05, .06], SURF.SHRUB), base = [], tip = W(f, u, d, y + hgt);
    for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n, p = W(f, u + r * Math.cos(t), d + r * Math.sin(t), y + .1); base.push(gb.v(p[0], p[1], p[2], f.U[0] * Math.cos(t) + f.N[0] * Math.sin(t), .5, f.U[1] * Math.cos(t) + f.N[1] * Math.sin(t), p[0], p[1], col)); }
    const tp = gb.v(tip[0], tip[1], tip[2], 0, 1, 0, tip[0], tip[1], col);
    for (let i = 0; i < n; i++) { const nn = [gb.n[base[i] * 3], gb.n[base[i] * 3 + 1], gb.n[base[i] * 3 + 2]]; gb.tri(base[i], base[(i + 1) % n], tp, ...nn); }
  }

  function forecourt(P, e, T, gdepth) {
    const F = e.fac, f = e.f, y = SY + .03, g = gdepth;
    if (g < .5) return;
    poly(T.body, [W(f, 0, 0, y), W(f, e.l, 0, y), W(f, e.l, g, y), W(f, 0, g, y)], UP, PAVER);
    // granite apron along the wall and a granite band where the forecourt meets the kerbside brick
    poly(T.body, [W(f, 0, 0, y + .004), W(f, e.l, 0, y + .004), W(f, e.l, .42, y + .004), W(f, 0, .42, y + .004)], UP, EDGE);
    if (g > 1.4) poly(T.body, [W(f, 0, g - .38, y + .004), W(f, e.l, g - .38, y + .004), W(f, e.l, g, y + .004), W(f, 0, g, y + .004)], UP, EDGE);
    for (const M of F.mods) {
      const nb = M.nb; if (!nb) continue;
      const m0 = M.m0, m1 = M.m1;
      const beds = g >= 2.6 && nb.kind !== 'cafe' ? bedSpans(M, nb) : [], reach = nb.parts[0]?.bay || 0;
      if (beds.length && !nb.pit) for (const [ua, ub] of beds) bed(T, f, ua, ub, g, P.seed * 31 + (m0 * 10 | 0) + (ua * 7 | 0), reach);
      else if (nb.planter && nb.kind !== 'cafe' && g > 1.5) {
        const u = nb.kind === 'stoop' ? (nb.side < 0 ? m1 - .8 : m0 + .8) : (nb.side < 0 ? m1 - .9 : m0 + .9);
        if (nb.kind === 'stoop') { /* the window side of a raised shop only */ }
        planter(T, f, u, reach + .62, 1.1 + (nb.theme * 4 | 0) * .1, P.seed * 13 + (m0 | 0));
      }
      if (!mobile && g > 2.4) props(T, f, M, nb, P, g);
      if (nb.kind === 'cafe' && g > 3.2 && !mobile) patio(T, f, M, nb, P);
      if (nb.pit) areaway(T, f, nb.pit, nb.theme);
    }
  }

  function props(T, f, M, nb, P, g) {
    const y = SY + .03, p = nb.parts[0]; if (!p) return;
    if (nb.kind === 'grade' && nb.pots && p.doorU !== undefined) for (const s of [-1, 1]) {
      const u = p.doorU + s * .98, d = p.bay ? p.bay + .35 : .42, rr = rng(P.seed * 17 + (M.m0 | 0));
      if (u < M.m0 + .2 || u > M.m1 - .2) continue;
      if (p.bay && u > p.u0 + 1.6 && u < p.u1 - 1.6) continue;
      turned(T.body, f, u, d, y, [[0, .15], [.38, .21], [.42, .23]], PLANTER, 10);
      if (nb.lit < .5) { box(T.body, f, u - .015, u + .015, y + .4, y + .8, d - .015, d + .015, IRON); ball(T.body, f, u, d, y + .68, .24, rr); }
      else cone(T.body, f, u, d, y + .34, .2, 1, rr);
    }
    if (nb.board && g > 3 && p.doorU !== undefined) {
      const u = p.doorU + (nb.side > 0 ? 1.45 : -1.45), d = Math.min(g - .7, 2.5), q = nb.lit < .5 ? 256 : 512, a = turn(f, [u, d - .32], [u, d + .32]);
      const c = [f.U[0], f.U[1]];
      for (const s of [-1, 1]) {
        const foot = s * .24, n = [c[0] * s * .97, .24, c[1] * s * .97], P4 = [W(f, u + foot, d - .3, y), W(f, u + foot, d + .3, y), W(f, u, d + .3, y + .95), W(f, u, d - .3, y + .95)];
        const flip = (s > 0) === (rightIsU(f));
        quad(T.sign, flip ? [P4[1], P4[0], P4[3], P4[2]] : P4, n, q * S, LY, (q + 256) * S, LY + 96 * S);
      }
      void a;
    }
  }

  // About a third of the shop modules get a planted bed behind a low iron fence instead of plain paving. A bed never
  // covers the stretch in front of an entrance door (or the stoop), so every door keeps a paved way to the kerb.
  function bedSpans(M, nb) {
    if (rng(Math.floor(nb.theme * 1e6) + 7)() > .36) return [];
    const out = [], add = (a, b) => { a += .2; b -= .2; if (b - a >= 1.3) out.push([a, b]); };
    for (const p of nb.parts) {
      if (p.doorU === undefined) add(p.u0, p.u1);
      else { add(p.u0, p.doorU - 1.15); add(p.doorU + 1.15, p.u1); }
    }
    return out;
  }
  const IVY = K([.05, .17, .05], SURF.SHRUB), BOX = K([.05, .16, .07], SURF.SHRUB);
  const BLOOM = [[.82, .35, .5], [.9, .88, .85], [.55, .3, .7], [.85, .18, .2], [.92, .75, .2], [.95, .55, .6]];
  function bed(T, f0, ua, ub, g0, seed, reach) {
    const f = reach ? shifted(f0, reach - .3) : f0, g = reach ? g0 - reach + .3 : g0;
    const rr = rng(seed), d1 = Math.min(g - .9, 1.5 + rr() * .6), y = SY + .03, v = Math.floor(rr() * 3), len = ub - ua;
    const fh = .7, curb = .12;
    // soil, a low granite kerb and the iron fence on the street side and at both ends
    poly(T.body, [W(f, ua, .42, y + .05), W(f, ub, .42, y + .05), W(f, ub, d1, y + .05), W(f, ua, d1, y + .05)], UP, K(SOIL.slice(), SURF.PAINT));
    box(T.body, f, ua - .06, ub + .06, y, y + curb, d1 - .06, d1 + .06, GRANITE, true);
    for (const [a, b] of [[ua - .06, ua + .06], [ub - .06, ub + .06]]) box(T.body, f, a, b, y, y + curb, .42, d1 + .06, GRANITE, true);
    ironPoly(T.iron, [W(f, ua, d1, y + curb), W(f, ub, d1, y + curb), W(f, ub, d1, y + curb + fh), W(f, ua, d1, y + curb + fh)], vN(f), [0, 0, 1, 1]);
    for (const x of [ua, ub]) ironPoly(T.iron, [W(f, x, .42, y + curb), W(f, x, d1, y + curb), W(f, x, d1, y + curb + fh), W(f, x, .42, y + curb + fh)], vU(f), [0, 0, 1, 1]);
    const top = y + .05;
    if (v === 0) {            // clipped hedge along the back, ivy carpet in front
      box(T.body, f, ua + .1, ub - .1, top, top + .62, .55, 1.05, BOX, true);
      poly(T.body, [W(f, ua + .05, 1.05, top + .03), W(f, ub - .05, 1.05, top + .03), W(f, ub - .05, d1 - .05, top + .03), W(f, ua + .05, d1 - .05, top + .03)], UP, IVY);
    } else if (v === 1) {     // flowering bed: green carpet and clusters of blooms
      poly(T.body, [W(f, ua + .05, .5, top + .04), W(f, ub - .05, .5, top + .04), W(f, ub - .05, d1 - .05, top + .04), W(f, ua + .05, d1 - .05, top + .04)], UP, IVY);
      const n = Math.max(3, Math.round(len / (mobile ? .8 : .5)));
      for (let i = 0; i < n; i++) {
        const u = ua + .2 + (len - .4) * (i + (i & 1 ? .6 : .3)) / n, d = (i & 1 ? .6 : .6 + (d1 - .6) * .55) + rr() * .15;
        ball(T.body, f, u, Math.min(d, d1 - .2), top, .13 + rr() * .08, rr, K(BLOOM[Math.floor(rr() * BLOOM.length)].slice(), SURF.SHRUB));
      }
    } else {                  // low hedge on the fence line, shrubs and an arborvitae at each end
      box(T.body, f, ua + .1, ub - .1, top, top + .42, d1 - .5, d1 - .2, BOX, true);
      poly(T.body, [W(f, ua + .05, .5, top + .03), W(f, ub - .05, .5, top + .03), W(f, ub - .05, d1 - .5, top + .03), W(f, ua + .05, d1 - .5, top + .03)], UP, IVY);
      cone(T.body, f, ua + .35, .85, top, .22, 1.3 + rr() * .4, rr); cone(T.body, f, ub - .35, .85, top, .22, 1.3 + rr() * .4, rr);
      const n = Math.max(1, Math.floor((len - 1.2) / .8));
      for (let i = 0; i < n; i++) ball(T.body, f, ua + .6 + (len - 1.2) * (i + .5) / n, .9 + rr() * .2, top, .22 + rr() * .1, rr);
    }
  }

  // Tall and stone-block buildings are drawn by js/aerial/fabric.js with a generic glass ground floor. On Newbury Street a
  // proud granite surround is laid over it: piers, plinths and lintels around large display windows, an entrance bay with
  // a canopy and a fascia sign, and a cornice. The ground floor is only covered; nothing above it changes.
  function blockBase(P, e, T, lod) { slabShops(P, e, T, lod, 0, e.l, { D: .45, top: P.y0 + 4.3, v1: P.y0 + 3.6, v0: P.y0 + .35, canopy: true, door: 'random', signAll: false, sy: [P.y0 + 3.7, P.y0 + 4.26] }); }
  // a side wall at a Newbury corner: the shopfronts wrap round for the part of it clear of doors and bays
  function cornerWrap(P, e, T, lod, w) {
    slabShops(P, e, T, lod, w.u0, w.u1, { D: .32, top: P.y0 + 3.6, v1: P.y0 + 2.95, v0: P.y0 + .1, canopy: false, door: w.atStart ? 'low' : 'high', signAll: true, sy: [P.y0 + 3.05, P.y0 + 3.52] });
  }
  // the free stretch of a cross-street wall next to a Newbury corner, or null when a door or bay is in the way
  function wrapSpan(F, L, atStart) {
    let lim = Math.min(L * .75, 14);
    const hits = []; for (const M of F.mods) { if (M.door) hits.push([M.door.u - 1.3, M.door.u + 1.3]); if (M.bay) hits.push([M.bay.u0 - .3, M.bay.u1 + .3]); }
    for (const [a, b] of hits) {
      if (atStart) { if (a < lim && b > 0) lim = Math.min(lim, Math.max(0, a)); }
      else if (b > L - lim && a < L) lim = Math.min(lim, Math.max(0, L - b));
    }
    if (lim < 4.6) return null;
    return atStart ? { u0: 0, u1: lim, atStart } : { u0: L - lim, u1: L, atStart };
  }
  function wrapGround(P, e, T, g, w) {
    if (g < .5) return; const f = e.f, y = SY + .037;
    poly(T.body, [W(f, w.u0, 0, y), W(f, w.u1, 0, y), W(f, w.u1, g, y), W(f, w.u0, g, y)], UP, PAVER);
    poly(T.body, [W(f, w.u0, 0, y + .004), W(f, w.u1, 0, y + .004), W(f, w.u1, .42, y + .004), W(f, w.u0, .42, y + .004)], UP, EDGE);
  }
  const LIME = K([.5, .47, .4], SURF.ASHLAR), SLATS = K([.03, .032, .036], SURF.PAINT);
  function slabShops(P, e, T, lod, a, b, o) {
    const f0 = e.f, L = b - a, y0 = P.y0, D = o.D, top = o.top, r = rng(P.seed * 977 + Math.round(e.l * 10) + Math.round(a * 7)), look = rng(P.seed * 1451 + Math.round(a * 7) + 3);
    if (L < 4.6) return;
    const f = { ...f0, P0: [f0.P0[0] + f0.N[0] * D, f0.P0[1] + f0.N[1] * D] };
    const style = Math.floor(r() * LOOKS), signIdx = Math.floor(r() * GENERIC), side = r() < .5 ? -1 : 1;
    const end = 1.0, gap = .8;
    let n = Math.max(1, Math.floor((L - 2 * end + gap) / (4.6 + gap)));
    let bw = (L - 2 * end - (n - 1) * gap) / n;
    while (bw < 2.4 && n > 1) { n--; bw = (L - 2 * end - (n - 1) * gap) / n; }
    if (bw < 2.4) return;
    const known = Array.from({ length: n }, (_, i) => knownAt(f0, a + end + i * (bw + gap), a + end + i * (bw + gap) + bw)).find(k => k >= 0);
    const face = known >= 0 ? (KNOWN[known].look === 'portal' ? 1 : 2) : o.canopy ? Math.floor(look() * 3) : 0;
    const PIER = face === 1 ? LIME : face === 2 ? SLATS : GRANITE, PLINTH = face === 1 ? GRANITE : DARK_GRANITE, fabric = Math.floor(look() * 4);
    const drawn = o.door === 'low' ? 0 : o.door === 'high' ? n - 1 : Math.floor(r() * n), named = o.canopy ? Array.from({ length: n }, (_, i) => i).find(i => knownAt(f0, a + end + i * (bw + gap), a + end + i * (bw + gap) + bw) >= 0) : undefined, door = named ?? drawn, v0 = o.v0, v1 = o.v1;
    box(T.body, f0, a, a + end, y0, top, 0, D, PIER, true);
    box(T.body, f0, b - end, b, y0, top, 0, D, PIER, true);
    box(T.body, f0, a - .05, b + .05, top, top + .2, 0, D + .15, PIER, true);
    for (let i = 0; i < n; i++) {
      const u0 = a + end + i * (bw + gap), u1 = u0 + bw;
      if (i < n - 1) box(T.body, f0, u1, u1 + gap, y0, top, 0, D, PIER, true);
      box(T.body, f0, u0, u1, y0, v0, 0, D, PLINTH, true);
      box(T.body, f0, u0, u1, v1, top, 0, D, PIER, true);
      const part = { u0, u1, v0, v1 }, nb = { kind: 'grade', sign: 0, style: Math.floor(r() * LOOKS), theme: r(), side, parts: [part] };
      nb.style = i === 0 ? style : nb.style;
      const got = knownAt(f0, u0, u1), tag = got >= 0 ? GENERIC + got : (signIdx + i * 5) % GENERIC;
      nb.type = got >= 0 ? KNOWN[got].room : ROOM_OF[tag];
      nb.sign = tag; if (got >= 0) nb.style = KNOWN[got].style;
      const o2 = { u0, u1, v0, v1, nb, part, shallow: Math.max(.02, D - .29) }, hood = o.canopy && i === door && got < 0;
      if (i === door) { part.doorU = (u0 + u1) / 2 + side * Math.min(.5, bw * .12); part.doorW = 1.9; }
      if (lod === 0) storefront(T, f, o2, P.wallCol); else flat(T, f, o2); shut = hours(tag);
      if (face === 1 && lod < 2 && !hood) (lod ? awning : shade)(T, f, u0 + .05, u1 - .05, v1 + .04, got >= 0 ? Math.max(0, KNOWN[got].awning) : fabric, ...(lod ? [lod, 1.1] : [1.1]));
      if (face === 2 && lod === 0 && !mobile) for (let k = 1, c = Math.round(bw / .34); k < c; k++) box(T.body, f, u0 + bw * k / c - .03, u0 + bw * k / c + .03, v1 - .52, v1 - .05, -.24, -.14, SLATS);
      if (hood && lod === 0) {
        const cu0 = Math.max(u0, part.doorU - 1.5), cu1 = Math.min(u1, part.doorU + 1.5), out = 1.6;
        box(T.body, f0, cu0, cu1, v1 + .05, v1 + .17, D, D + out, PLINTH, true);
        sign(T, shifted(f0, D + out - .1), cu0, cu1, v1 - .1, v1 + .4, .1, tag, 'board');
        if (!mobile) for (const x of [cu0 + .08, cu1 - .08]) box(T.body, f0, x - .03, x + .03, y0 + .1, v1 + .05, D + out - .1, D + out - .04, PLINTH, true);
      }
      if (!hood && (o.signAll || (i + door) % 2 === 0 || got >= 0)) sign(T, f0, u0, u1, o.sy[0], o.sy[1], D + .1, tag);
      shut = NEVER;
    }
  }

  // the well, its coping and railings
  function areaway(T, f, pit, theme) {
    const { u0, u1, D } = pit, y = SY + .042, sgn = vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0] > 0 ? 1 : -1, n = vN(f);
    const ang = (Math.atan2(n[2], n[0]) + Math.PI) / (2 * Math.PI), col = [ang, (u1 - u0) / 8, theme % 1]; col.k = 26;
    const lx = u => sgn > 0 ? u - u0 : u1 - u;
    const idx = [[u0, 0], [u1, 0], [u1, D], [u0, D]].map(([u, d]) => { const p = W(f, u, d, y); return T.shop.v(p[0], p[1], p[2], 0, 1, 0, lx(u), d, col); });
    T.shop.tri(idx[0], idx[1], idx[2], 0, 1, 0); T.shop.tri(idx[0], idx[2], idx[3], 0, 1, 0);
    // granite coping on three sides and an iron railing on top of it
    const cw = .2, ch = .16, h = .92, top = SY + .03 + ch;
    box(T.body, f, u0 - cw, u1 + cw, SY + .03, top, D, D + cw, GRANITE, true);
    for (const [a, b] of [[u0 - cw, u0], [u1, u1 + cw]]) box(T.body, f, a, b, SY + .03, top, 0, D + cw, GRANITE, true);
    ironPoly(T.iron, [W(f, u0 - cw / 2, D + cw / 2, top), W(f, u1 + cw / 2, D + cw / 2, top), W(f, u1 + cw / 2, D + cw / 2, top + h), W(f, u0 - cw / 2, D + cw / 2, top + h)], vN(f), [0, 0, 1, 1]);
    for (const x of [u0 - cw / 2, u1 + cw / 2]) ironPoly(T.iron, [W(f, x, 0, top), W(f, x, D + cw / 2, top), W(f, x, D + cw / 2, top + h), W(f, x, 0, top + h)], vU(f), [0, 0, 1, 1]);
  }

  function patio(T, f, M, nb, P) {
    const u0 = M.m0 + .5, u1 = M.m1 - .5, y = SY + .03;
    const d = 2.15, h = .95, gate = nb.side < 0 ? [u0 + .2, u0 + 1.5] : [u1 - 1.5, u1 - .2];
    const rail = (ua, ub, dd, n) => { if (ub - ua < .1) return; ironPoly(T.iron, [W(f, ua, dd, y), W(f, ub, dd, y), W(f, ub, dd, y + h), W(f, ua, dd, y + h)], n, [0, 0, 1, 1]); };
    if (gate[0] - u0 > .1) rail(u0, gate[0], d, vN(f));
    if (u1 - gate[1] > .1) rail(gate[1], u1, d, vN(f));
    for (const x of [u0, u1]) ironPoly(T.iron, [W(f, x, .05, y), W(f, x, d, y), W(f, x, d, y + h), W(f, x, .05, y + h)], vU(f), [0, 0, 1, 1]);
    const rr = rng(P.seed * 31 + (M.m0 | 0)), nt = Math.max(2, Math.floor((u1 - u0 - 1.2) / 1.6));
    for (let i = 0; i < nt; i++) {
      const u = u0 + .9 + i * (u1 - u0 - 1.8) / Math.max(1, nt - 1) , dd = 1.1 + rr() * .3;
      table(T, f, u, dd, y);
      if (i % 2 === 0 && nb.awning < 0) umbrella(T, f, u, dd, y, Math.floor(nb.theme * 8));
    }
  }
  function table(T, f, u, d, y) {
    const wood = K([.12, .08, .05], SURF.PAINT);
    box(T.body, f, u - .3, u + .3, y + .72, y + .76, d - .3, d + .3, DARK_GRANITE, true);
    box(T.body, f, u - .03, u + .03, y, y + .72, d - .03, d + .03, IRON);
    for (const [du, dd] of [[-.55, 0], [.55, 0]]) {
      box(T.body, f, u + du - .2, u + du + .2, y + .44, y + .48, d + dd - .2, d + dd + .2, wood, true);
      box(T.body, f, u + du - .2, u + du + .2, y + .48, y + .92, d + dd + (du < 0 ? -.2 : .2) - .02, d + dd + (du < 0 ? -.2 : .2) + .02, wood);
      for (const [a, b] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) box(T.body, f, u + du + a - .015, u + du + a + .015, y, y + .44, d + dd + b - .015, d + dd + b + .015, IRON);
    }
  }
  function umbrella(T, f, u, d, y, fab) {
    box(T.body, f, u - .02, u + .02, y, y + 2.3, d - .02, d + .02, IRON);
    const R = 1.25, a = fab % FABRICS.length, fx = FWd * a, n = 8;
    const apex = W(f, u, d, y + 2.65);
    const rimPt = i => { const t = i * 2 * Math.PI / n; return W(f, u + R * Math.cos(t), d + R * Math.sin(t), y + 2.28); };
    for (let i = 0; i < n; i++) {
      const p0 = rimPt(i), p1 = rimPt(i + 1), nn = nrm(apex, p0, p1);
      const flipn = nn[1] < 0 ? nn.map(x => -x) : nn;
      const A = [fx + (i % 2) * 16 * S, FY];
      const ia = T.sign.v(apex[0], apex[1], apex[2], ...flipn, ...uvAt(A[0] + 8, A[1] + 8), [1, 1, 1]);
      const ib = T.sign.v(p0[0], p0[1], p0[2], ...flipn, ...uvAt(A[0] + 2, A[1] + 8), [1, 1, 1]);
      const ic = T.sign.v(p1[0], p1[1], p1[2], ...flipn, ...uvAt(A[0] + 14, A[1] + 8), [1, 1, 1]);
      T.sign.tri(ia, ib, ic, ...flipn);
    }
  }

  // The original shop path draws from the building's random stream (shop glass colours, sign band, garden, shrubs).
  // Later parts of the building (dormers, chimneys) read the same stream, so Newbury takes the same number of draws.
  // Newbury shopfronts are drawn from their own seeded streams, but the shared per-building stream `r` must be used up
  // exactly as the generic shop path and garden used it, or the dormers and chimneys drawn after it would change.
  function burnShop(r, parts) { for (let i = 0; i < parts; i++) { r(); r(); r(); } }
  function burnGarden(r, F, e, g) {
    if (g < 1.2) return;
    r();
    // shop streets have no doors or bays in the generic path, so no shrub is ever skipped
    for (let k = 0; k < Math.floor(e.l / 3.5); k++) { r(); r(); r(); r(); r(); }
  }
  function dispose() { atlas.dispose(); signMat.dispose(); shopMat.dispose(); }
  void GB; void turned; void P_UNUSED;
  function bays(e) {
    const out = [];
    for (const M of e.fac?.mods || []) for (const q of M.nb?.fronts || []) if (q.p) out.push((q.look === 'bay' ? bayShape(e.f, q).pts : [[q.u0 - .16, 0], [q.u0 - .16, q.p], [q.u1 + .16, q.p], [q.u1 + .16, 0]]).map(([u, d]) => { const w = W(e.f, u, d, 0); return [w[0], w[2]]; }));
    return out;
  }
  function nameAll(P) { for (const e of P.edges) for (const M of e.fac?.mods || []) for (const front of M.nb?.fronts || []) named(M.nb, front); }
  return { materials, nameAll, bays, planModule, shopOps, storefront, flat, fasciaAndAwnings, forecourt, blockBase, cornerWrap, wrapSpan, wrapGround, burnShop, burnGarden, dispose };
}
const P_UNUSED = 0;
