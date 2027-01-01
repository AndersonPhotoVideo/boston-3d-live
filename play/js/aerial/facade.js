// One wall quad carries a whole elevation: bays, storeys, recessed glass, mullions and
// rooms. Silhouettes stay geometry; everything finer than a pixel is resolved here, with an
// exact box filter, so a tower neither shimmers nor turns into a grid of dots from the air.
import { applySurface } from '../surfaces.js';

const VARY = `
flat varying vec4 vCell;   // bay, storey (m), window width and height (0..1 of the cell)
flat varying vec4 vDeep;   // recess (m), mullions x + 8 * y, seed, wall metalness
flat varying vec4 vGlaze;  // glass tint, reflectivity
varying vec3 vFaceN;
`;

const FACADE = `
  float fGlass = 0., fShade = 1.;
  vec3 fBend = vec3(0.);
  {
    vec3 N = normalize(vFaceN), U = normalize(vec3(N.z, 0., -N.x));
    vec2 size = vCell.xy, q = vMUv / size, px = max(fwidth(q), vec2(1e-5));
    vec2 hw = vCell.zw * .5, hm = hw * size;
    vec2 id = floor(q), p0 = (fract(q) - .5) * size;
    float recess = vDeep.x, seed = vDeep.z;
    // Exact average of the window pattern over this pixel.
    vec2 a = q - px * .5, b = q + px * .5;
    vec2 A = floor(a) * 2. * hw + clamp(fract(a) - .5 + hw, vec2(0.), 2. * hw);
    vec2 B = floor(b) * 2. * hw + clamp(fract(b) - .5 + hw, vec2(0.), 2. * hw);
    vec2 cover = clamp((B - A) / px, 0., 1.);
    float opening = cover.x * cover.y;
    float near = 1. - smoothstep(.10, .42, max(px.x, px.y));
    // Follow the eye through the opening to the recessed glass, and the sun back out of it.
    vec3 E = inverseTransformDirection(-vViewPosition, viewMatrix);
    vec2 eye = vec2(dot(E, U), E.y) / max(.12, -dot(E, N)) * recess;
    vec2 p1 = p0 + eye;
    vec2 seen = clamp(1. - abs(eye) / (2. * hm), 0., 1.);
    float sunN = dot(sunset, N);
    vec2 ray = vec2(dot(sunset, U), sunset.y) / max(.1, sunN) * recess;
    vec2 litPart = clamp(1. - abs(ray) / (2. * hm), 0., 1.);
    vec2 soft = px * size * .7 + .004;
    vec2 in1 = 1. - smoothstep(hm - soft, hm + soft, abs(p1));
    vec2 in2 = 1. - smoothstep(hm - soft - .02, hm + soft + .02, abs(p1 + ray));
    float pane = opening * mix(seen.x * seen.y, in1.x * in1.y, near);
    float sunOnGlass = mix(litPart.x * litPart.y, in2.x * in2.y, near);
    float h1 = sHash(id + seed * 7.31), h2 = sHash(id.yx + seed * 3.7 + 11.);
    float calm = mix(.5, h1, near);
    // Frame and mullions on the glass plane.
    vec2 bars = vec2(mod(vDeep.y, 8.), floor(vDeep.y / 8.));
    vec2 gap = 2. * hm / (bars + 1.), g = abs(mod(p1 + hm + gap * .5, gap) - gap * .5);
    vec2 line = (1. - smoothstep(vec2(.028), vec2(.028) + soft * 1.6, g)) * near;
    float frame = max(line.x, line.y);
    vec3 wallC = diffuseColor.rgb;
    // A shallow room behind clear glass: back wall, ceiling, blinds drawn to random heights.
    vec3 glass = vGlaze.rgb * mix(1., .72 + .56 * h1, near);
    #ifndef PHONE
    if (near > .02 && vGlaze.a < .75) {
      vec2 deep = p1 + vec2(dot(E, U), E.y) / max(.2, -dot(E, N)) * 3.4;
      float ceiling = smoothstep(hm.y, hm.y + .5, deep.y), under = smoothstep(-hm.y - .2, -hm.y - 1.4, deep.y);
      vec3 room = mix(vec3(.052, .046, .040), vec3(.075, .083, .092), h2) * (1. - .55 * under) + vec3(.10, .094, .08) * ceiling * step(.35, h1);
      float blind = step(hm.y * (1. - 1.7 * h2 * h2), p1.y);
      room = mix(room, vec3(.27, .25, .22) * (.7 + .5 * h1), blind * step(.3, h1));
      glass = mix(glass, room + glass * .45, near * (1. - vGlaze.a));
    }
    #endif
    glass = mix(glass, sqrt(glass), vGlaze.a * .75);   // mirror glass: the tint is what it reflects
    glass = mix(glass, wallC * .42 + .02, frame * .85);
    float reveal = clamp(opening - pane, 0., 1.);
    diffuseColor.rgb = wallC * (1. - opening) + wallC * .46 * reveal + glass * pane;
    float wallShare = 1. - pane;
    fGlass = pane * (1. - frame);
    #ifdef BOSTON_GLEAM
      // Mirror and curtain-wall glass (high refl) catches the sky; clear office glazing less so.
      sGleam = fGlass * (.45 + .55 * smoothstep(.1, .6, vGlaze.a));
    #endif
    sMetal = mix(vDeep.w, vGlaze.a * .92, fGlass);
    sRough = mix(mix(sRough, .34, vDeep.w), .07 + .05 * calm, fGlass);
    sGloss *= mix(1., 1.15, fGlass);
    sHeight *= wallShare; sSlope *= wallShare;
    fShade = wallShare * mix(1., .42, reveal / max(.001, wallShare)) + pane * mix(.16, 1., sunOnGlass);
    fBend = (U * (h1 - .5) + vec3(0., 1., 0.) * (h2 - .5)) * .016 * near * fGlass;
    if (uNight > 0. && seed < 0.) {
      vec2 flatId = vec2(floor(id.x / 3.), id.y);
      float k1 = sHash(flatId * 1.31 + seed * 2.17), k2 = sHash(id * 2.71 + seed * 5.3), k3 = sHash(id.yx * 1.93 + seed * 1.1 + 4.);
      float share = .13 + .55 * k1 * k1 * k1 + .1 * step(.8, k1);
      float up = clamp((p1.y + hm.y) / (2. * hm.y), 0., 1.), side = clamp((p1.x + hm.x) / (2. * hm.x), 0., 1.);
      vec2 back = p1 + vec2(dot(E, U), E.y) / max(.2, -dot(E, N)) * 2.6;
      float overhead = smoothstep(hm.y - .05, hm.y + .12, back.y);
      vec2 lampAt = (p1 - vec2((k3 - .5) * hm.x * 1.3, hm.y * (.1 + .5 * k2))) / vec2(.55, .7);
      float body = mix(.1, .42, smoothstep(.05, .75, up)) + .85 * exp(-dot(lampAt, lampAt)) + .3 * overhead;
      float drop = 1. - (.12 + .75 * k3), shade = smoothstep(drop - .015, drop + .015, up) * step(.45, k2);
      float slat = .82 + .18 * smoothstep(.2, .5, abs(fract(p1.y * 9.) - .5) * 2.);
      body = mix(body, (.42 + .2 * up) * mix(1., slat, near), shade);
      float cloth = step(.62, k1) * (1. - smoothstep(.2, .24, k3 > .5 ? side : 1. - side));
      body = mix(body, .3 + .1 * sin(p1.x * 42.), cloth * (1. - shade));
      vec3 homeC = mix(vec3(1., .44, .14), vec3(1., .68, .38), k2);
      homeC = mix(homeC, vec3(.62, .76, 1.), step(.93, k3) * .7);
      float glow = (.35 + .9 * k3 * k3) * body;
      sEmit += homeC * uNight * (.52+.18*uNight) * mix(share * .2, step(1. - share, k2 * .6 + h2 * .4) * glow, near) * fGlass;
    } else if (uNight > 0.) {
      float bs = sHash(vec2(seed, .37)), shopRow = 1. - smoothstep(3.2, 6., vSWorld.y);
      float office = clamp(smoothstep(.12, .5, vGlaze.a) * .7 + smoothstep(22., 60., vSWorld.y) * .6 + (bs - .5) * .4, 0., 1.);
      float occ = (mix(.32, .66, bs) + .16 * (sHash(vec2(id.y, seed * 1.7)) - .5)) * (1. - .45 * smoothstep(.45, .9, vGlaze.a));
      occ = mix(occ, .9, shopRow);
      float shut = .3 + .75 * sHash(vec2(seed, 8.3)), closing = 1. - .82 * shopRow * smoothstep(shut, shut + .04, uLate);
      vec3 mean = mix(vec3(1., .6, .29), vec3(1., .8, .56), office) * (occ * mix(.42, .85, shopRow));
      vec3 lit = mean;
      if (near > .01) {
        vec2 wide = 2. * hm, cuts = max(vec2(1.), floor(wide / vec2(3.1, 2.9))), at = clamp(p1 / wide + .5, 0., .999) * cuts, half1 = hm / cuts;
        vec2 sub = floor(at), p = (fract(at) - .5) * 2. * half1;
        float span = size.x < 2.3 && vCell.z > .78 ? 3. : 1.;
        vec2 room = vec2(floor(id.x / span), id.y) * 7. + sub;
        float k1 = sHash(room * 1.31 + seed * 2.17 + .5), k2 = sHash(room * 2.71 + seed * 5.3 + 3.), k3 = sHash(room.yx * 1.93 + seed * 1.1 + 4.), k4 = fract(k3 * 57.3 + k2 * 11.7);
        vec2 sl = vec2(dot(E, U), E.y) / max(.2, -dot(E, N)), blur = soft + .02;
        float depth = mix(2.9, 5.2, office), rise = half1.y + .28 - p.y, zc = rise / max(sl.y, .001);
        float over = smoothstep(depth, depth - .35, zc), up = clamp(p.y / (2. * half1.y) + .5, 0., 1.), side = clamp(p.x / (2. * half1.x) + .5, 0., 1.);
        vec2 w = p + sl * depth, c = vec2(p.x + sl.x * zc + k4 * 3., zc);
        vec2 tray = abs(fract(c / vec2(1.9, 1.7)) - .5) * vec2(1.9, 1.7), edge = blur * (1. + abs(vec2(sl.x, sl.y)) * .6) + .03;
        vec2 inTray = 1. - smoothstep(vec2(.5, .14) - edge, vec2(.5, .14) + edge, tray);
        float desk = .13 + .24 * up + over * (.04 + 2.1 * inTray.x * inTray.y / (1. + .06 * zc * zc));
        vec2 bulb = (p - vec2((k4 - .5) * half1.x * 1.2, half1.y * (.05 + .55 * k2))) / vec2(.5, .62);
        float home = mix(.1, .34, smoothstep(.05, .8, up)) + .8 * exp(-dot(bulb, bulb)) + .22 * over * (1. - smoothstep(0., 3., zc));
        float body = mix(home, desk, step(k1 * .6 + .2, office));
        float tall = -half1.y + (.15 + .95 * sHash(vec2(floor(w.x / .66), k3 * 91.)));
        body *= 1. - .62 * (1. - over) * (1. - smoothstep(tall - .05, tall + .05 + blur.y, w.y));
        float drop = 1. - (.1 + .8 * k4), cover1 = smoothstep(drop - .02, drop + .02, up) * step(.5, k2) * (1. - shopRow);
        float slat = mix(1., .8 + .2 * smoothstep(.2, .5, abs(fract(p1.y * 9.) - .5) * 2.), 1. - smoothstep(.02, .06, px.y * size.y));
        body = mix(body, (.2 + .16 * up) * slat, cover1);
        float cloth = step(.66, k1) * (1. - office) * (1. - smoothstep(.17, .22, min(side, 1. - side)));
        body = mix(body, .17 + .05 * sin(p1.x * 42.), cloth * (1. - cover1));
        if (cuts.y > 1.) body *= smoothstep(.06, .11, min(fract(at.y), 1. - fract(at.y)) * 2. * half1.y);
        vec3 tone = mix(vec3(1., .42, .13), vec3(1., .68, .36), k3);
        tone = mix(tone, mix(vec3(1., .69, .37), vec3(.93, .96, 1.), smoothstep(.45, 1., k4)), office * .85);
        tone = mix(tone, vec3(.5, .66, 1.), step(.955, k4) * (1. - office) * .8);
        tone = mix(tone, vec3(1., .82, .58), shopRow);
        float level = mix(.42 + .95 * k3 * k3, 1., shopRow * .7);
        lit = mix(mean, tone * (step(1. - occ, mix(k2, h2, .25)) * level * mix(body * 1.7, .62 + .9 * body, shopRow)), near);
      }
      sEmit += lit * uNight * (.4 + .5 * shopRow) * closing * fGlass;
    }
  }
`;

// Street walls and towers opposite, seen in the glass. No second render of the city needed.
const REFLECT = `
  if (fGlass > .01) {
    vec3 rd = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
    float turn = atan(rd.z, rd.x) * 15.;
    float edge = .015 + .15 * sHash(vec2(floor(turn), 4.7)) * sHash(vec2(floor(turn * .37), 9.1));
    float blocked = 1. - smoothstep(edge - .012, edge + .012, rd.y);
    vec2 w = fract(vec2(turn * 6., rd.y * 58.));
    float panes = step(.42, w.x) * step(.4, w.y);
    float cloud = sin(rd.z * 23. + rd.y * 31.) * .05 + sin(rd.x * 41. - rd.y * 67.) * .025;
    float alias = smoothstep(.25,1.,max(fwidth(turn)*6.,fwidth(rd.y)*58.));
    outgoingLight *= mix(1., mix(1. + cloud, .56 + .14 * mix(panes,.35,alias), blocked), fGlass * .9);
    float sheen = pow(clamp(dot(rd,sunset),0.,1.),260.);
    outgoingLight += vec3(1.,.83,.61)*sheen*fGlass*vGlaze.a*(1.-blocked)*1.65;
  }
  #include <opaque_fragment>
`;

export function facadeMaterial(T, mobile) {
  const m = applySurface(T, new T.MeshStandardMaterial({ vertexColors: true, roughness: .84 }), 'facade');
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    base(sh, r);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + VARY + 'attribute vec4 cell; attribute vec4 deep; attribute vec4 glaze;\n')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vCell = cell; vDeep = deep; vGlaze = glaze; vFaceN = mat3(modelMatrix) * normal;')
      .replace('#include <project_vertex>', `#include <project_vertex>
 float facing = min(dot(normalize(normalMatrix * normal), mvPosition.xyz), -.001); gl_Position.z += projectionMatrix[3][2] * .012 / (facing - .012);`);
    const fs = sh.fragmentShader, mark = /diffuseColor\.rgb = c;\s*\}/.exec(fs);
    if (!mark) throw new Error('facade.js: the colour block in surfaces.js moved');
    const end = mark.index + mark[0].length;
    // Walk mode's sky (js/light.js) supplies the sun direction. The simulator has its own sun lamp, so read that.
    const sky = T.ShaderChunk.envmap_physical_pars_fragment.includes('uniform vec3 sunset');
    const sun = sky ? '' : '#define sunset inverseTransformDirection(directionalLights[0].direction, viewMatrix)\n';
    sh.fragmentShader = (fs.slice(0, end) + '\n' + sun + FACADE + fs.slice(end))
      .replace('#include <common>', '#include <common>\n' + (mobile ? '#define PHONE\n' : '') + VARY)
      .replace('#include <emissivemap_fragment>', 'normal = normalize(normal + mat3(viewMatrix) * fBend);\n#include <emissivemap_fragment>')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.directDiffuse *= fShade; reflectedLight.directSpecular *= fShade;')
      .replace('#include <opaque_fragment>', REFLECT);
  };
  m.customProgramCacheKey = () => 'boston-facade-2' + (mobile ? 'p' : '');
  return m;
}
