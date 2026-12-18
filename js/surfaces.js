// MeshStandardMaterial extension. Surface UVs are metres, except bark whose
// first coordinate spans a full revolution. All colour work is in linear RGB.
import { bakeDistrict, mineralTexture } from './materials.js';

export const SURF = {
  NONE: 0, BRICK: 1, BROWNSTONE: 2, ASHLAR: 3, SLATE: 4, PAVING: 5, ASPHALT: 6, GRANITE: 7, BARK: 8, GRASS: 9, GRAVEL: 10,
  WINDOW: 11, SHOP: 12, FLEMISH: 13, CLAPBOARD: 14, RUSTIC: 15, CONCRETE: 16, SHUTTER: 17, OFFICE: 18,
  PAINT: 19, BRASS: 20, IRON: 21, COPPER: 22, SHRUB: 23, MEMBRANE: 24,
};

export const SURF_U = {
  uProbes: { value: null }, uAO: { value: null }, uAOBox: { value: null }, uIrradiance: { value: null },
  uMineral: { value: null }, uNight: { value: 0 }, uBump: { value: 1.12 }, uWetness: { value: 0.5 },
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
uniform float uNight, uBump, uWetness;

float sHash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.11369));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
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
  vec2 width = fw + 0.0015;
  vec2 cover = clamp((0.5 * (width + joint) - d) / width, vec2(0.0), min(vec2(1.0), joint / width));
  float fade = 1.0 - smoothstep(0.4, 1.2, max(fw.x / unit.x, fw.y / unit.y));
  float id = sHash(vec2(cell, row) + 0.73);
  return vec4(cover.x + cover.y - cover.x * cover.y, header ? id * 0.78 : id, f.y / unit.y, fade);
}
`;

const COMMON = /* glsl */`
  float sRough = roughness, sMetal = metalness, sHeight = 0.0;
  vec2 sSlope = vec2(0.0);
  vec3 sEmit = vec3(0.0);
  float sContact = 1.0;
  float sGloss = 1.0;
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
  vec2 sUV = (k == 5 || k == 6 || k == 9 || k == 10) ? vSWorld.xz : vMUv;
  {
    vec2 p = sUV;
    // Decouple mineral grain from repeating local UVs and repeated bays.
    vec2 worldGrain = vec2(vSWorld.x*.793-vSWorld.z*.609,
      vSWorld.y + dot(vSWorld.xz,vec2(.181,.247)));
    vec2 fw = max(fwidth(p), vec2(0.00001));
    float footprint = max(fw.x, fw.y);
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
`;

const WALL = /* glsl */`
    if (k == 1 || k == 13) {
      // Weathered clay loses the orange cast, with broad changes in firing
      // and exposure that survive the loss of individual courses.
      float age=texture2D(uMineral,worldGrain*.0073+vec2(.31,.79)).r;
      float grey=dot(c,vec3(.25,.65,.10));
      c=mix(c,vec3(grey),.22+age*.27)*mix(vec3(.73,.79,.87),vec3(1.17,1.23,1.31),age);
      // Fired clay, chipped edges, pale lime mortar with dark recessed beds.
      vec2 warp = 0.003 * (mineral.rg - 0.5) + 0.002 * (vein - 0.5);
      vec4 b = sBond(p + warp, fw, vec2(0.2032, 0.0677), 0.0095, 0.5, k == 13);
      vec3 clay = c * mix(vec3(0.64, 0.54, 0.55), vec3(1.27, 1.4, 1.53), b.y);
      clay *= 1.0 - 0.28 * step(0.925, b.y);
      clay *= 0.92 + 0.16 * mineral.r + 0.42 * grain;
      vec3 mortar = vec3(0.275, 0.232, 0.192) * (0.82 + 0.30 * vein.y);
      // Repairs stop on actual courses. Adjacent bricks share a campaign
      // of replacement but retain their own fired colour.
      float row=floor(p.y/.0677);
      vec2 block=vec2(floor(p.x/.2032+.5*mod(row,2.)),row);
      float repairZone=sHash(floor((block+vec2(1.,3.))/vec2(5.,7.)));
      float repoint=smoothstep(.77,.97,repairZone+.1*(b.y-.5));
      clay*=mix(vec3(1.),vec3(1.17,1.33,1.28),repoint);
      mortar=mix(mortar,vec3(.39,.349,.302),repoint);
      vec3 units = mix(clay, mortar, b.x) * (1.0 - 0.16 * b.x);
      c = mix(mix(c*.96,vec3(.268,.25,.238),.17),units,b.w);
      sHeight = b.w * (0.0009 * b.y - (0.0042-.0021*repoint)*b.x);
      sSlope = slope * .15;
      sRough = .74 + (.15*b.x + .12*(b.y-.5))*b.w + .2*grain;
      sContact *= 1.-.21*b.x*b.w;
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
    if (k == 2 || k == 3 || k == 15 || k == 16) {
      bool quarry = k == 15;
      bool concrete = k == 16;
      vec2 size = concrete ? vec2(2.44, 1.22) : k == 3 ? vec2(1.05, 0.48) : vec2(.94, .38);
      vec4 b = sBond(p, fw, size, quarry ? 0.032 : 0.01, concrete ? 0.0 : 0.5, false);
      float layer = texture2D(uMineral, p * vec2(0.065, 1.1)).r - 0.5;
      float stone = (mineral.r + vein.y - 1.0) * (quarry ? 0.46 : 0.17);
      float strata=texture2D(uMineral,p*vec2(.15,2.4)+.018*mineral.r).r-.5;
      c *= (1.0 + stone + .38 * grain + (k == 2 ? 0.25 : 0.09) * layer + .17*strata);
      c *= mix(vec3(.9,.82,.78),vec3(1.1,1.18,1.19),b.y*b.w+.5*(1.-b.w));
      c *= 1.0 + ((b.y - 0.5) * 0.21 - (quarry ? 0.54 : 0.32) * b.x) * b.w;
      sHeight = b.w * ((quarry ? -0.009 : -0.004) * b.x + (quarry ? 0.004 : 0.002) * stone);
      sSlope = slope * (quarry ? 0.45 : 0.15);
      sRough = .74 + .21*grain + .14*(b.y-.5)*b.w;
      sContact *= 1.-.32*b.x*b.w;
      if (concrete) {
        // Form ties and board grain on exposed cast surfaces.
        vec2 hole = mod(p, vec2(1.22, 0.61)) - vec2(0.61, 0.305);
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
      // Overlapping leaf clusters projected in world space. Use the same
      // position on each side of a silhouette triangle.
      vec2 q=vec2(vSWorld.x+.72*vSWorld.z,vSWorld.y-.58*vSWorld.z)*vec2(26.,31.);
      float cover=0.;
      for(int i=0;i<3;i++){
        float seed=sHash(floor(q));
        vec2 p0=fract(q)-.5;
        p0.x+=(seed-.5)*p0.y;
        float leaf=1.-smoothstep(.28,.43,length(p0*vec2(1.32,.91)));
        cover=max(cover,leaf*(.5+.5*seed));
        q=mat2(.72,-.67,.67,.72)*q+5.37;
      }
      float fade=1.-smoothstep(.15,1.,length(fwidth(q)));
      cover=mix(.5,cover,fade);
      c*=vec3(.23,.35,.16)+vec3(1.14,1.02,.61)*cover;
      sHeight=.0024*cover;
      sRough=.57+.21*grain;
    }
    if(k==19){
      float grainLine=texture2D(uMineral,p*vec2(2.1,.065)+worldGrain*.019).r-.5;
      c *= 1.+.17*grainLine+.055*grain;
      sHeight=.00046*grainLine;
      sRough=.325+.11*grainLine+.064*grain;
    }
    if(k>=20 && k<=22){
      sMetal=k==20?.93:k==22?.68:.59;
      sRough=(k==20?.208:k==22?.38:.433)+.12*grain+.15*mottle;
      sSlope=slope*.056;
      c*=.98+.11*mineral.r+.093*grain;
    }
    if (k != 11 && k != 12 && k<19) {
      // Runoff and uneven evaporation near the foundation.
      float runoff = texture2D(uMineral, p * vec2(0.46, 0.033)).r;
      float damp = 1.0 - smoothstep(0.07, 0.63 + runoff * 0.92, vSWorld.y - 0.15);
      float streaks = smoothstep(0.55, 0.85, runoff + mottle * 0.3);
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
      c *= (0.98 + 0.23 * mottle - 0.13 * streaks) * (1.0 - damp * (0.19 + 0.24 * uWetness));
      sContact *= 0.98 - 0.27 * damp;
      sRough -= 0.22 * uWetness * damp;
      sEmit += c * vec3(1.0, 0.67, 0.32) * lamp * (1.0 - smoothstep(0.0, 5.0, vSWorld.y));
    }
`;

const GROUND = /* glsl */`
    vec2 drift=texture2D(uMineral,mat2(.0043,.0031,-.0031,.0043)*p).rg-.5;
    vec2 wide = texture2D(uMineral, p*.036+.34+drift*.15).rg;
    float rain = smoothstep(0.52, 0.75, wide.r + mottle * 0.45 + grain * 0.05);
    float wet = clamp(uWetness * (0.23 + 1.61 * rain), 0.0, 1.0);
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
    }
    if (k == 6) {
      // Use continuous world coordinates on ribbons and intersection fans.
      // A narrow level set forms branching tar repairs without tile seams.
      float ridge = wide.g - 0.5 + mottle * 0.09 + (mineral.r - 0.5) * 0.03;
      float width = max(0.002, fwidth(ridge));
      float tar = (1.0 - smoothstep(0.003, 0.012 + width, abs(ridge)))
        * smoothstep(0.47, 0.58, wide.r) * (1.0 - smoothstep(0.008, 0.055, footprint));
      float repair = smoothstep(0.56, 0.60, wide.r + 0.09 * mottle);
      float chip = smoothstep(0.15, 0.37, grain);
      c *= vec3(.91,.99,1.08)*(1.+.46*drift.x)*(0.97 + 0.62 * grain + 0.76 * chip + 0.23 * mottle) * (1.0 - 0.24 * repair) * (1.0 - 0.53 * tar);
      sRough = 0.84 + 0.24 * grain - 0.11 * repair - 0.31 * tar;
      sHeight = 0.0024 * tar + 0.0014 * mottle;
      sSlope = slope * 0.28;
    }
    if (k == 7) {
      vec4 b = sBond(p + vec2(0.0, 1.0), fw, vec2(1.8, 10.0), 0.008, 0.0, false);
      c *= (0.94 + 0.73 * grain + 0.18 * mottle + 0.55 * smoothstep(0.23, 0.4, grain))
        * (1.0 - 0.51 * b.x * b.w) * smoothstep(-0.13, 0.11, vSWorld.y);
      sHeight = -0.006 * b.x * b.w;
      sSlope = 0.36 * slope;
      #ifdef BOSTON_TRIM
        if(vWeather.w>.8){
          float path=1.-smoothstep(.08,.45,abs(vWeather.x-.5+.085*mottle));
          float polish=path*smoothstep(.05,.73,vWeather.y+.18*grain);
          c*=.80+.37*polish+.19*mineral.r-.18*(1.-smoothstep(.0,.28,vWeather.y));
          sRough=mix(sRough,.32+.1*grain,polish);
          sSlope*=1.-polish*.65;
          sHeight-=.0038*polish;
        }
      #endif
    }
    if (k == 9 || k == 10) {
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
    c *= 1.0 - 0.36 * wet;
    sRough = mix(sRough, k==7?.17:.225, wet);
    sSlope *= 1.0 - 0.89 * wet;
    sContact = mix(0.36, 1.0, occlusion.r);
    sEmit += c * vec3(1.0, 0.68, 0.34) * lamp * 1.55;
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
      vec3 lit = vec3(1.0, 0.63, 0.32) * (0.54 + 0.46 * vein.r);
      if (k == 12) {
        vec3 interior = mix(vec3(0.22, 0.16, 0.09), vec3(0.09, 0.12, 0.16), id);
        c = interior * (0.52 + 0.75 * vein.r) * (0.81 + 0.34 * mineral.r);
        sEmit = c * (0.46 + 2.6 * uNight);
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
        sEmit = lit * uNight * 1.55 * step(0.42, id2);
      }
      sMetal = 0.08;
      sRough = 0.075 + 0.048 * id + 0.059 * mottle;
      sHeight = 0.00085 * mottle;
    }
`;

// Approximate the skyline occluding the sky probe. Sample the real footprint
// heights at two points along the reflected ray, with a soft rooftop horizon.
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
    normal = normalize(normal - gradient * uBump);
  }
`;

const INDIRECT = /* glsl */`
#include <aomap_fragment>
  reflectedLight.indirectDiffuse *= sBounce * sContact;
  reflectedLight.indirectSpecular *= sGloss * mix(0.4, 1.0, sContact);
  reflectedLight.directDiffuse *= mix(0.37, 1.0, sContact);
`;

// Compile only the relevant family per material. In particular the large
// ground plane and every street ribbon never evaluate facade or window code.
function pattern(kind) {
  if (kind === 'attr'||kind==='masonry') return `
    if (k == 8) { ${BARK} }
    else if (k >= 5 && k <= 10) { ${GROUND} }
    else if (k == 11 || k == 12) { ${GLASS} }
    else { ${WALL} }
  `;
  if (kind === 'glass' || kind === SURF.WINDOW || kind === SURF.SHOP) return GLASS;
  if (kind === SURF.BARK) return BARK;
  if (kind >= SURF.PAVING && kind <= SURF.GRAVEL) return GROUND;
  return WALL;
}

function init(THREE) {
  if (!SURF_U.uMineral.value) SURF_U.uMineral.value = mineralTexture(THREE);
  if (!SURF_U.uAOBox.value) SURF_U.uAOBox.value = new THREE.Vector4(0, 0, 1, 1);
}

// 'attr' accepts arbitrary per-vertex SURF values. For specialized batches
// 'glass' accepts NONE/WINDOW/SHOP and 'facade' accepts wall finishes.
export function applySurface(THREE, mat, kind) {
  init(THREE);
  const attr = typeof kind === 'string';
  const masonry=kind==='masonry';
  const varyings = VARYINGS + (attr ? 'varying float vSurf;\n' : '')
    +(masonry?'#define BOSTON_TRIM\nvarying vec4 vWeather;\n':'');
  const shading = pattern(kind);
  const k = attr ? 'int(vSurf + 0.5)' : kind;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, SURF_U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + varyings + (attr ? 'attribute float surf;\n' : '')+(masonry?'attribute vec4 weather;\n':''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${attr ? 'vSurf = surf;' : ''}
        ${masonry ? 'vWeather = weather;' : ''}
        vMUv = uv;
        vec4 surfacePos = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          surfacePos = instanceMatrix * surfacePos;
        #endif
        vSWorld = (modelMatrix * surfacePos).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + varyings + GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
        int k = ${k};
        ${COMMON}
        ${shading}
        diffuseColor.rgb = c;
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + sRough - roughness, 0.045, 1.0);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = clamp(metalnessFactor + sMetal - metalness, 0.0, 1.0);')
      .replace('#include <normal_fragment_maps>', NORMAL + (shading === GLASS ? GLASS_VISIBILITY : ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += sEmit;')
      .replace('#include <aomap_fragment>', INDIRECT);
  };
  mat.customProgramCacheKey = () => 'boston-surface-3-' + kind;
  mat.needsUpdate = true;
  return mat;
}

export function createGroundAO(THREE, options) {
  init(THREE);
  const { x0, x1, z0, z1 } = options.bounds;
  if (!(x1 > x0 && z1 > z0)) throw new Error('Expected non-empty district bounds');
  const { contact, bounce, probes } = bakeDistrict(THREE, options);
  for (const map of [contact,bounce,SURF_U.uMineral.value])map.anisotropy=options.anisotropy||1;
  SURF_U.uProbes.value?.dispose();
  SURF_U.uProbes.value=probes;
  SURF_U.uAO.value?.dispose();
  SURF_U.uIrradiance.value?.dispose();
  SURF_U.uAO.value = contact;
  SURF_U.uIrradiance.value = bounce;
  SURF_U.uAOBox.value.set(x0, z0, x1 - x0, z1 - z0);
  return contact;
}

export function disposeSurfaces() {
  for (const u of [SURF_U.uProbes, SURF_U.uAO, SURF_U.uIrradiance, SURF_U.uMineral]) {
    u.value?.dispose();
    u.value = null;
  }
  SURF_U.uAOBox.value = null;
}
