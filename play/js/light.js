import * as T from 'three';
import { rest, through } from './sight.js';
import { createWet, WET_MIX, WET_PARS } from './wet.js';
import { createBloom, BLOOM_PARS, BLOOM_MIX } from './bloom.js';

// The share of the depth range the near scene keeps; the rest is for the far city (js/aerial/far.js reserve()).
export const DEPTH = .9;

// An analytic sky probe shared by the sky, wet surfaces and glass. Sampling the
// blurred horizon directly avoids allocating a separate packed CubeUV texture.
export const atmosphere = `
uniform vec3 sunset;
// Time of day (js/tod.js). The defaults are the golden-hour constants this probe always had.
uniform vec3 skyZenith, skyHorizon, skyHaze, skyGround, skyTint, skyBand;
vec3 atmosphere(vec3 d, float rough) {
  float h = clamp(d.y,0.,1.);
  float s = max(0.,dot(d, sunset));
  vec3 haze = mix(skyHorizon, skyHaze, pow(s,6.0));
  vec3 sky = mix(haze, skyZenith, 1.0-exp(-h*4.6));
  sky += skyTint*(vec3(1.6,.94,.35)*pow(s,16.) + vec3(5.,3.4,1.9)*pow(s,175.) + vec3(16.,11.,6.)*pow(s,1400.)*(1.-rough));
  sky += skyBand*(exp(-h*9.)*(.3+.7*pow(s,3.)));
  return mix(skyGround,sky,smoothstep(-.12-rough*.45, .035+rough*.65,d.y));
}
// Cheap floodlighting for landmarks: a few soft radial lights, no shadows, nothing per light in the scene.
#ifndef FLOOD_N
#define FLOOD_N 6
#endif
uniform vec4 floodA[FLOOD_N];   // xyz centre, w radius (0 = unused)
uniform vec4 floodB[FLOOD_N];   // rgb colour x intensity
uniform float floodOn;
vec3 floodLight(vec3 w, vec3 n) {
  vec3 sum = vec3(0.);
  for (int i = 0; i < FLOOD_N; i++) {
    float r = floodA[i].w;
    if (r <= 0.) continue;
    vec3 d = w - floodA[i].xyz;
    float dist = length(d);
    if (dist >= r) continue;
    float fall = 1. - smoothstep(0., r, dist);
    float face = .3 + .7 * clamp(dot(n, d / max(dist, .01)), 0., 1.);
    sum += floodB[i].rgb * (fall * fall * face);
  }
  return sum;
}
`;
const noise = `
float hash21(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float field(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
}
`;

export function lightCity(scene, renderer, mobile) {
  const tiled = new URLSearchParams(location.search).get('city') === 'one';
  const slim = mobile && new URLSearchParams(location.search).get('tex') !== 'plain';
  if (slim) T.ShaderChunk.shadowmap_pars_fragment = T.ShaderChunk.shadowmap_pars_fragment.replace('step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) )', 'step( compare, texture2D( depths, uv ).r )');
  const sun = new T.DirectionalLight(0xffdbaf, 3.65);
  sun.castShadow = true;
  const size = 2048;
  sun.shadow.mapSize.set(size,size);
  sun.shadow.bias = -.00016;
  sun.shadow.normalBias = .021;
  sun.shadow.camera.far = 650;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const fill = new T.HemisphereLight(0xc4ddff,0xa8a6ad,2.1);
  // The sharp map covers only the street around you. This second, wider one is for the rest of the view: a light that adds no
  // light of its own and lends its shadow map to the sun (cityShadow below). It is redrawn now and then, not every few metres.
  const wide = new T.DirectionalLight(0xffffff,0), WIDE = mobile ? 280 : 420, wideSize = mobile ? 1024 : 2048;
  wide.name = 'Distant shadows';
  wide.castShadow = true;
  wide.shadow.mapSize.set(wideSize,wideSize);
  wide.shadow.autoUpdate = false;
  wide.shadow.camera.userData.wide = true;   // far trees cast only here (js/streetscape.js)
  wide.shadow.bias = -.0004;
  wide.shadow.normalBias = mobile ? .7 : .5;
  scene.add(sun,sun.target,fill,wide,wide.target);
  const dir = new T.Vector3(), shade = new T.Vector3(), time = {value:0};
  const FLOOD = mobile ? 3 : 8;
  const flood = {a:Array.from({length:FLOOD},()=>new T.Vector4()), b:Array.from({length:FLOOD},()=>new T.Vector4())};
  // Every default below is the golden-hour value the shaders used to hard-code, so nothing moves until js/tod.js changes it.
  const uniforms = { sunset:{value:dir}, skySpin:{value:new T.Vector2(1,0)}, time,
    skyZenith:{value:new T.Vector3(.075,.235,.61)}, skyHorizon:{value:new T.Vector3(.53,.77,1.16)},
    skyHaze:{value:new T.Vector3(1.52,1.13,.86)}, skyGround:{value:new T.Vector3(.115,.145,.184)},
    skyTint:{value:new T.Vector3(1,1,1)}, skyBand:{value:new T.Vector3(0,0,0)},
    cloudTint:{value:new T.Vector3(1.65,1.47,1.32)}, cloudAmt:{value:.38}, discTint:{value:new T.Vector3(26,19,10)},
    starAmt:{value:0}, glintTint:{value:new T.Vector3(1,1,1)}, waterDark:{value:1}, mirrorGain:{value:.54},
    floodA:{value:flood.a}, floodB:{value:flood.b}, floodOn:{value:0} };
  // Three r160 includes this chunk after direct lights, before the BRDF.
  T.ShaderChunk.lights_fragment_maps += `
    #if defined(STANDARD) && defined(RE_IndirectSpecular) && !defined(USE_ENVMAP)
      vec3 probe = inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix);
      radiance += atmosphere(probe,material.roughness) * (1.0-.65*material.roughness);
    #endif
    #if defined(STANDARD) && defined(RE_IndirectDiffuse)
      if (floodOn > 0.) irradiance += floodLight(cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz, inverseTransformDirection(geometryNormal, viewMatrix));
    #endif`;
  T.ShaderChunk.shadowmap_pars_fragment += `
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 1
      // The sun's shadow: the sharp map near you, easing into the wide one, easing into plain light where that ends.
      float cityShadow() {
        vec3 a = vDirectionalShadowCoord[0].xyz, b = vDirectionalShadowCoord[1].xyz;
        vec2 e = abs(a.xy - .5), o = abs(b.xy - .5);
        float near = 1. - smoothstep(.41, .49, max(e.x, e.y)), lit = 1.;
        if (near < 1. && max(o.x, o.y) < .499 && b.z < 1.) {
          vec2 size = directionalLightShadows[1].shadowMapSize, t = 1. / size, uv = b.xy * size - .5, f = fract(uv);
          uv = (floor(uv) + .5) * t;
          float z = b.z + directionalLightShadows[1].shadowBias;
          lit = mix(mix(texture2DCompare(directionalShadowMap[1], uv, z), texture2DCompare(directionalShadowMap[1], uv + vec2(t.x, 0.), z), f.x),
            mix(texture2DCompare(directionalShadowMap[1], uv + vec2(0., t.y), z), texture2DCompare(directionalShadowMap[1], uv + t, z), f.x), f.y);
          lit = mix(lit, 1., smoothstep(.38, .49, max(o.x, o.y)));
        }
        if (near <= 0.) return lit;
        return mix(lit, getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]), near);
      }
    #endif`;
  const begin = T.ShaderChunk.lights_fragment_begin, from = begin.indexOf('directionalLightShadow = directionalLightShadows[ i ];');
  const until = begin.indexOf('#endif', from), direct = begin.indexOf('RE_Direct(', until), after = begin.indexOf(';', direct) + 1;
  T.ShaderChunk.lights_fragment_begin = begin.slice(0, from) + `
      #if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
        directLight.color *= ( directLight.visible && receiveShadow ) ? cityShadow() : 1.0;
      #else
        ` + begin.slice(from, until) + `
      #endif
    ` + begin.slice(until, direct) + `
    #if UNROLLED_LOOP_INDEX == 0 || NUM_DIR_LIGHT_SHADOWS < 2
      ` + begin.slice(direct, after) + `
    #endif` + begin.slice(after);
  T.ShaderChunk.envmap_physical_pars_fragment += '\n#define FLOOD_N '+FLOOD+'\n'+atmosphere;
  const installed = new WeakSet();
  function wire(object) {
    object.traverse(o=>{
      const m = o.material;
      if (!m?.isMeshStandardMaterial || installed.has(m)) return;
      installed.add(m);
      for(const key of ['map','normalMap','roughnessMap','metalnessMap','aoMap']){
        if(m[key])m[key].anisotropy=renderer.capabilities.getMaxAnisotropy();
      }
      const compile = m.onBeforeCompile, key = m.customProgramCacheKey();
      m.onBeforeCompile = function(shader,r) {
        compile.call(this,shader,r);
        Object.assign(shader.uniforms, uniforms);
      };
      m.customProgramCacheKey = () => key + '-sky';
    });
  }
  const sky = new T.Mesh(new T.SphereGeometry(1,32,16), new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, depthTest:false, uniforms,
    vertexShader:`
    varying vec3 direction;
    void main(){ direction=position; gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww; }`,
    fragmentShader:atmosphere+noise+`
    varying vec3 direction;
    uniform vec3 cloudTint, discTint;
    uniform float cloudAmt, starAmt; uniform vec2 skySpin;
    void main(){
      vec3 d=normalize(direction);
      vec3 c=atmosphere(d,0.);
      vec3 f=vec3(skySpin.x*d.x-skySpin.y*d.z,d.y,skySpin.y*d.x+skySpin.x*d.z);
      vec2 p=f.xz*vec2(2.9,4.)/(max(d.y,0.)+.08);
      float cloud=field(p)*.55+field(p*2.2)*.26+field(p*5.)*.13+field(p*11.)*.06;
      c=mix(c,cloudTint,smoothstep(.46,.86,cloud)*cloudAmt*smoothstep(.02,.24,d.y));
      c+=discTint*smoothstep(.99992,.99998,dot(d,sunset));
      if(starAmt>0.){
        // Stars: one per ~.45 degree cell of the sphere, round and a little wider than a pixel so they hold still.
        vec3 sp=f*130.,ip=floor(sp),fp=fract(sp)-.5;
        float h1=hash21(ip.xy+ip.z*17.3),h2=hash21(ip.yz*1.7+ip.x*3.1),h3=hash21(ip.zx*2.3+ip.y*5.9);
        vec3 off=(vec3(h1,h2,h3)-.5)*.5;
        float px=max(fwidth(sp.x),fwidth(sp.y))+.001;
        float star=(1.-smoothstep(.11,.11+px*.8,length(fp-off)))*step(.93,h1*.5+h3*.5+.06)*(.3+.9*h2);
        c+=vec3(.78,.86,1.)*star*starAmt*smoothstep(.05,.3,d.y)*(1.-smoothstep(.2,.9,cloud));
      }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  }));
  sky.frustumCulled=false;
  sky.renderOrder=-100;
  scene.add(sky);
  const reflection={mirrorMap:{value:null},mirrorVP:{value:new T.Matrix4()},hasMirror:{value:false}};
  // river: where this water is the Charles, whose wide water shows the sky in its ripples: river[0]*x+river[1]*z+river[2],
  // from 0 to 1. Nothing given leaves ponds and the harbour as they are.
  function water(river=[0,0,0]) {
    // Heights in metres. Gravity disperses the longer waves more slowly in
    // time, while short ripples vanish once a pixel spans most of a cycle.
    const waves=`
      uniform float time,strength;
      vec3 wave(vec2 x,vec2 k,float amplitude,float phase,vec2 pixel){
        float t=dot(x,k)-sqrt(9.81*length(k))*time+phase;
        float weight=1.-smoothstep(1.25,3.85,dot(abs(k),pixel));
        return amplitude*weight*vec3(sin(t),k*cos(t));
      }
      vec3 swell(vec2 x,vec2 pixel){
        vec2 drift=x*.092-time*vec2(.022,.057);
        x+=1.7*(vec2(field(drift),field(drift.yx+6.))-.5);
        return strength*(wave(x,vec2(.57,1.23),.014,1.7,pixel)
          +wave(x,vec2(-1.13,1.72),.009,.3,pixel)
          +wave(x,vec2(1.94,2.39),.006,3.4,pixel)
          +wave(x,vec2(-.41,3.41),.005,5.2,pixel));
      }`;
    return new T.ShaderMaterial({
      uniforms:{...uniforms,...reflection,strength:{value:1},river:{value:new T.Vector3(...river)},contact:{value:null},contactBox:{value:new T.Vector4()}},
      vertexShader:noise+waves+`varying vec3 p;
      void main(){
        p=position;
        float weight=1.-smoothstep(6.,11.,distance(cameraPosition,p));
        p.y+=swell(p.xz,vec2(0.)).x*weight;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
      fragmentShader:atmosphere+noise+waves+`
      varying vec3 p;
      uniform float waterDark, mirrorGain;
      uniform vec3 river;
      uniform vec3 glintTint;
      uniform sampler2D contact;
      uniform vec4 contactBox;
      uniform sampler2D mirrorMap;
      uniform mat4 mirrorVP;
      uniform bool hasMirror;
      void main(){
        vec3 v=normalize(cameraPosition-p);
        float basin=clamp(dot(river.xy,p.xz)+river.z,0.,1.);
        vec2 footprint=fwidth(p.xz);
        vec3 longWaves=swell(p.xz,footprint);
        vec2 wind=vec2(.09,.24)*time;
        float gust=field(p.xz*.075-wind*.13);
        vec2 uv=p.xz+longWaves.yz*.64;
        float turn=field(uv*.62-wind)*3.;
        vec2 chop=wave(uv,vec2(3.74,6.83),.0044,turn,footprint).yz
          +wave(uv,vec2(-6.1,8.8),.0028,turn*.65,footprint).yz
          +wave(uv,vec2(-4.3,16.1),.0017,turn*1.3,footprint).yz
          +wave(uv,vec2(12.9,22.3),.0012,turn*.8,footprint).yz;
        float fine=1.-smoothstep(.025,.18,length(footprint));
        vec2 flecks=vec2(field(uv*7.-wind*2.),field(uv.yx*10.+wind*1.6))-.5;
        vec2 distantWind=vec2(field(uv*.21-wind*.39),field(uv.yx*.15+wind*.27))-.5;
        vec2 slope=longWaves.yz+strength*(.48+gust)*(chop+fine*flecks*.12)
          +strength*distantWind*.054*(1.-smoothstep(2.,27.,length(footprint)));
        vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
        vec3 r=reflect(-v,n);
        float f=.028+.93*pow(1.-clamp(dot(n,v),0.,1.),4.6);
        vec3 depths=mix(vec3(.012,.022,.031),vec3(.012,.019,.039),strength);
        depths*=.84+.25*gust+3.4*longWaves.x-.86*dot(slope,sunset.xz);
        depths*=waterDark;
        // The broad river reflects a dark bank below the grazing sky band.
        vec3 sky=atmosphere(r,.09)*mix(.135,.42,smoothstep(.58,.94,r.y));
        // Toward the sun the warm haze turned the far river into a flat brown sheet. Keep its brightness, cool its colour.
        sky=mix(vec3(.34,.52,.86)*dot(sky,vec3(.2126,.7152,.0722)),sky,smoothstep(.58,.94,r.y));
        if(basin>0.){
          // Ripples too small to see still lean toward the sky, so far water shows it from well above the horizon: blue by
          // day, warm at sunset. Gusts draw long darker and lighter lanes across it.
          float off=length(cameraPosition-p), spread=smoothstep(6.,160.,off);
          float lane=.62*field(p.xz*vec2(.0065,.021)-time*vec2(.004,.011))+.38*field(p.xz*vec2(.03,.085)-time*vec2(.012,.04));
          vec3 up=normalize(vec3(r.x,max(r.y,0.)+mix(.07,.23,spread)+.1*(lane-.5),r.z));
          vec3 open=atmosphere(up,.1)*mix(.47,.83,lane);
          sky=mix(sky,open,basin);
          depths=mix(depths,vec3(.010,.036,.056)*(.7+.6*gust+3.4*longWaves.x-.9*dot(slope,sunset.xz))*waterDark,basin);
          f=mix(f,min(f,.78),basin);
        }
        if(hasMirror){
          vec4 clip=mirrorVP*vec4(p,1.);
          vec3 ripple=mat3(viewMatrix)*vec3(slope.x,0.,slope.y);
          vec2 q=clip.xy/max(.00001,clip.w)*.5+.5+vec2(ripple.x*.082,ripple.z*.31);
          vec4 city=texture2D(mirrorMap,clamp(q,0.,1.));
          if(basin>0.){
            // Broken water draws every light out into a tall streak.
            for(int i=1;i<5;i++){float k=float(i)*.016;city+=texture2D(mirrorMap,clamp(q+vec2(ripple.x*.03,k),0.,1.))+texture2D(mirrorMap,clamp(q-vec2(ripple.x*.03,k),0.,1.));}
            city/=9.;
          }
          float edge=1.-smoothstep(.488,.5,max(abs(q.x-.5),abs(q.y-.5)));
          if(clip.w>0.)sky=mix(sky,city.rgb*mirrorGain,edge*city.a*.91);
        }
        vec3 c=mix(depths,sky,f);
        float glint=clamp(dot(r,sunset),0.,1.);
        c+=vec3(1.,.73,.47)*glintTint*(5.8*pow(glint,650.)+.44*pow(glint,97.));
        vec2 st=(p.xz-contactBox.xy)*contactBox.zw;
        float shore=texture2D(contact,st).r;
        float froth=field(uv*4.1-wind)+.46*field(uv*15.+wind);
        float foam=shore*smoothstep(.65,1.18,froth+longWaves.x*7.)*(1.-smoothstep(.12,.54,length(footprint)));
        c=mix(c,vec3(.58,.68,.69),foam*.73);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
    });
  }
  let lastX=Infinity, lastZ=Infinity, large=false;
  const wideAt = new T.Vector3(Infinity,0,0), wideDir = new T.Vector3();
  let wideTime = 0, wideYaw = 0, stale = true;
  // Centre a light's shadow map on a point, in whole shadow-map pixels, or every shadow edge jumps each time it follows the viewer.
  function aim(light,x,y,z,radius,reach,size) {
    const texel=2*radius/size, head=light.shadow.camera.up, side=head.clone().cross(shade);
    if(side.lengthSq()<.04)side.set(0,1,0).cross(shade);
    const rise=shade.clone().cross(side.normalize());head.copy(rise);
    const at=new T.Vector3(x,y,z), pin=light.userData.pin||=at.clone(), way=at.clone().sub(pin), a=way.dot(side), b=way.dot(rise);
    at.addScaledVector(side,Math.round(a/texel)*texel-a).addScaledVector(rise,Math.round(b/texel)*texel-b);
    pin.copy(at);
    light.target.position.copy(at);
    light.position.copy(at).addScaledVector(shade,reach);
  }
  function widen(x,y,z,yaw) {
    const now=performance.now(), since=now-wideTime, moved=Math.hypot(x-wideAt.x,z-wideAt.z), slip=wideDir.dot(shade), lit=slip<.9999, turned=Math.cos(yaw-wideYaw)<.86;   // trees are only drawn the way you look
    const ease=1+(api.rest||0);
    if (!(moved>(ease>1?80:60) || lit&&since>120 || slip<.9999999&&since>4000 || !mobile&&since>500&&swept(wideDir)>.8 || turned&&since>400*ease || stale&&since>2500*ease)) return;
    wideAt.set(x,y,z); wideDir.copy(shade); wideTime=now; wideYaw=yaw; stale=false;
    const c=wide.shadow.camera, reach=WIDE+360;
    c.left=c.bottom=-WIDE; c.right=c.top=WIDE; c.far=reach*2; c.updateProjectionMatrix();
    aim(wide,x,y,z,WIDE,reach,wideSize);
    wide.shadow.needsUpdate=true;
    renderer.shadowMap.needsUpdate=true;
  }
  function depthOnly(side) {
    const gl = renderer.getContext(), was = renderer.getRenderTarget(), depthTexture = new T.DepthTexture(side, side, T.UnsignedShortType);
    const map = new T.WebGLRenderTarget(side, side, { format: T.RedFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture });
    renderer.setRenderTarget(map);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0);
    gl.drawBuffers([gl.NONE]);
    gl.deleteTexture(renderer.properties.get(map.texture).__webglTexture);
    map.texture = depthTexture;
    renderer.setRenderTarget(was);
    return map;
  }
  if (slim) for (const l of [sun, wide]) { l.shadow.map = depthOnly(l.shadow.mapSize.x); l.shadow.camera.updateProjectionMatrix(); }
  const cast = renderer.shadowMap.render;
  let kept = null, split = false, due = true, keptAt = 0;
  const frameOf = t => renderer.properties.get(t).__webglFramebuffer;
  function copy(from, to) {
    const gl = renderer.getContext();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, frameOf(from));
    gl.blitFramebuffer(0,0,size,size,0,0,size,size,slim ? gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, frameOf(to));
  }
  function without(hidden, draw) {
    const shown = hidden.filter(o => o.visible);
    for (const o of shown) o.visible = false;
    try { draw(); } finally { for (const o of shown) o.visible = true; }
  }
  renderer.shadowMap.render = function (lights, root, camera) {
    rest();
    if (!split || !this.needsUpdate || root !== scene || !lights.includes(sun)) return cast.call(this, lights, root, camera);
    const still = [], moving = [];
    for (const o of scene.children) {
      if (!o.userData.district) { if (!o.isLight) moving.push(o); continue; }
      for (const q of o.children) (q.userData.moves ? moving : still).push(q);
    }
    if (due || !kept) {
      without(moving, () => cast.call(this, lights, root, camera));
      const was = renderer.getRenderTarget();
      kept ??= slim ? depthOnly(size) : new T.WebGLRenderTarget(size, size, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
      renderer.setRenderTarget(kept);
      copy(sun.shadow.map, kept);
      renderer.setRenderTarget(was);
      due = false; keptAt = performance.now();
    }
    const clear = renderer.clear;
    renderer.clear = () => copy(kept, sun.shadow.map);
    this.needsUpdate = true;
    try { without(still, () => cast.call(this, [sun], root, camera)); } finally { renderer.clear = clear; }
  };
  function position(x,y,z,overview,force,yaw=0,live=false) {
    if (force) stale=due=true;
    follow(force || split && Math.abs(x-lastX)+Math.abs(z-lastZ)>=9);
    const apart = (mobile || tiled) && live && !overview;
    if (apart !== split) { split = apart; due = true; lastX = Infinity; if (!split) { kept?.dispose(); kept = null; } }
    if (!overview) widen(x,y,z,yaw);   // from the air the first map covers the whole district
    if (split && kept) {
      const moved = Math.abs(x-lastX)+Math.abs(z-lastZ);
      if (!due && moved<9 || performance.now()-keptAt<200 && (moved<30 || moved===Infinity)) { renderer.shadowMap.needsUpdate=true; return; }
      due=true;
    }
    if (!force && !(live && !overview) && large===overview && Math.abs(x-lastX)+Math.abs(z-lastZ)<(overview?45:9)) return;
    large=overview; lastX=x; lastZ=z;
    // Cover the foreground and the blocks beyond it even above tower height.
    const radius = overview ? (mobile ? 430 : 805) : 56;
    const reach = overview ? radius + 360 : 360;
    sun.shadow.normalBias = overview ? .27 : .035;
    sun.shadow.bias = overview ? -.00011 : -.000045;
    const c = sun.shadow.camera;
    c.far=reach*2;
    c.left=c.bottom=-radius; c.right=c.top=radius; c.updateProjectionMatrix();
    aim(sun,x,y,z,radius,reach,size);
    renderer.shadowMap.needsUpdate=true;
  }
  const still = new T.Vector3(), up = new T.Vector3(0,1,0);
  let twist = 0, shadeAt = 0, leanAt = -Infinity;
  const swept = from => Math.acos(Math.min(1,from.dot(dir)))*60/Math.max(.004,dir.y*dir.y);
  function point(a) { twist = a; dir.copy(still).applyAxisAngle(up, a); uniforms.skySpin.value.set(Math.cos(a),Math.sin(a)); }
  function turn(a) { for (const l of [sun,wide]) l.shadow.camera.up.applyAxisAngle(up, a-twist); point(a); shade.copy(dir); lastX = Infinity; }
  function lean(a) { if (Math.abs(a-twist) < 1e-4) return; point(a); leanAt = performance.now(); }
  function follow(now) {
    const slip = shade.dot(dir), t = performance.now();
    if (slip > 1-1e-14 || !now && (mobile ? slip > .99999999 || slip > .99995 && t-shadeAt < (t-leanAt < 500 ? 120 : 1000) : swept(shade) < (large ? .4 : .027))) return;
    shade.copy(dir); shadeAt = t; lastX = Infinity;
  }
  function carry(to) { for (const l of [sun,wide]) { const p = l.userData.pin; if (p) [p.x,p.z] = to(p.x,p.z); } }
  function sweep(hx,angle,hz) { still.set(hx, Math.tan(angle*Math.PI/180), hz).normalize();point(twist); }
  function setAngle(angle) {
    still.set(-.942,Math.tan(angle*Math.PI/180),.336).normalize();turn(twist);
    sun.color.set(0xffd7ab).lerp(new T.Color(0xfff6e8),angle/65);
    sun.intensity=4.25+angle*.017;
    fill.intensity=1.92+angle*.012;
    lastX=Infinity;
  }
  // Everything a time of day changes, in one call (js/tod.js owns the numbers and the easing). `p.angle` is the
  // sun or moon elevation in degrees; the colour and intensity ramps follow it exactly as setAngle always did.
  const hi = new T.Color(), v3 = (u, a) => uniforms[u].value.fromArray(a);
  function look(p) {
    sweep(p.hx, p.angle, p.hz);
    sun.color.setRGB(...p.sunLo).lerp(hi.setRGB(...p.sunHi), p.angle/65);
    sun.intensity = p.sunI0 + p.angle*p.sunIk;
    fill.color.setRGB(...p.fillSky); fill.groundColor.setRGB(...p.fillGround);
    fill.intensity = p.fillI0 + p.angle*p.fillIk;
    for (const k of ['skyZenith','skyHorizon','skyHaze','skyGround','skyTint','skyBand','cloudTint','discTint','glintTint']) v3(k, p[k]);
    for (const k of ['cloudAmt','starAmt','waterDark','mirrorGain']) uniforms[k].value = p[k];
    uniforms.floodOn.value = p.flood > 0 ? 1 : 0;
  }
  // Up to FLOOD landmark floodlights: [{x,y,z,r,rgb:[r,g,b],i}]. Strength is scaled by the mode's flood amount.
  function setFloods(list, amount) {
    for (let i = 0; i < FLOOD; i++) {
      const f = list[i];
      flood.a[i].set(f ? f.x : 0, f ? f.y : 0, f ? f.z : 0, f ? f.r : 0);
      flood.b[i].set(f ? f.rgb[0]*f.i*amount : 0, f ? f.rgb[1]*f.i*amount : 0, f ? f.rgb[2]*f.i*amount : 0, 0);
    }
  }
  const api={wire,position,turn,lean,carry,sweep,still,get twist(){return twist;},water,setAngle,look,setFloods,dir,time,reflection,uniforms,flood:FLOOD,rest:0};
  return api;
}

// One depth-aware composite. Color and depth are POT. The viewport occupies
// the lower left of the texture so portrait and landscape share one shader.
export function surface(mobile) {
  if(!mobile)return undefined;
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{alpha:true,depth:false,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:false});
  return gl?.getExtension('EXT_color_buffer_float')?canvas:undefined;
}
const FINE=2048, MOST=1.5;
export function composite(renderer,scene,camera,mobile,sharp) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float'), scales=mobile&&hdr&&sharp!=='off';
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const u={ tColor:{value:null}, tDepth:{value:null}, scale:{value:new T.Vector2()}, texel:{value:new T.Vector2()},
            clip:{value:new T.Vector2(camera.near,camera.far)},
            // Time of day (js/tod.js). Defaults reproduce the golden-hour grade exactly.
            uHaze:{value:0}, uHazeSlow:{value:1}, uHazeCol:{value:new T.Vector3(.6,.7,.85)}, uSat:{value:.935},
            uGlowAt:{value:2.35}, uGlowGain:{value:.023}, uWide:{value:0}, uWideAt:{value:1}, uSpan:{value:1}, uTaps:{value:4},
            ...(scales?{toneMappingExposure:{value:1}}:{}) };   // kept in step with the camera in render()
  const wet=!mobile&&hdr&&new URLSearchParams(location.search).get('wet')!=='off'?createWet(renderer,camera,u,DEPTH):null;
  const bloom=hdr?createBloom(renderer,u,mobile):null;
  const screen = new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 p; uniform vec2 scale;
    void main(){p=uv*scale; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    ${scales?'#include <tonemapping_pars_fragment>':''}
    uniform sampler2D tColor, tDepth;
    uniform vec2 scale, texel, clip;
    uniform float uHaze, uHazeSlow, uSat, uGlowAt, uGlowGain, uWide, uWideAt, uSpan, uTaps;
    uniform vec3 uHazeCol;${wet?WET_PARS:''}${bloom?BLOOM_PARS:''}
    varying vec2 p;
    vec2 bound(vec2 q){return clamp(q,.5*texel,scale-.5*texel);}
    float z(vec2 q) {
      float d=min(1.,texture2D(tDepth,bound(q)).x/${DEPTH});
      return clip.x*clip.y / (clip.y - d*(clip.y-clip.x));
    }
    vec3 rgb(vec2 q){return texture2D(tColor,bound(q)).rgb;}
    float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
    void main(){
      float depth=z(p), ao=0.;
      if(depth<85.){
        vec2 r=texel*uSpan*clamp(72./depth,1.6,10.);
        for(int i=0;i<4;i++){
          float part=clamp(uTaps-float(i&1)*2.-float(i>>1),0.,1.);
          if(part<=0.)continue;
          float a=float(i)*.785398;
          vec2 v=vec2(cos(a),sin(a))*r;
          float a1=depth-z(p+v), a2=depth-z(p-v);
          float fall=max(.4,.055*depth);
          ao+=part*smoothstep(.012,.20,a1+a2)*(1.-smoothstep(fall,fall*3.,max(abs(a1),abs(a2))));
        }
        ao*=4./uTaps;
      }
      vec3 c=rgb(p);
      vec3 a=rgb(p+texel*vec2(1.,0.)), b=rgb(p-texel*vec2(1.,0.));
      vec3 d=rgb(p+texel*vec2(0.,1.)), e=rgb(p-texel*vec2(0.,1.));
      // Resolve high-contrast diagonals along their tangent. Preserve the
      // original samples on brick courses, mullions and thin horizontal rails.
      vec2 grad=vec2(l(a-b),l(d-e));
      float edge=smoothstep(.11,.49,length(grad));
      if(edge>0.){
        vec2 tangent=vec2(-grad.y,grad.x)/max(.0001,length(grad));
        vec2 span=tangent*texel*.82;
        vec3 aa=.5*(rgb(p-span)+rgb(p+span));
        float diagonal=abs(tangent.x*tangent.y)*2.;
        c=mix(c,aa,edge*diagonal*.41);
      }
      ${wet?WET_MIX:''}
      c+=max(vec3(0.),(a+b+d+e)*.25-vec3(uGlowAt))*uGlowGain;
${bloom?BLOOM_MIX.slice(1):''}
      c*=1.-ao*.112;
      if(uHaze>0.&&depth<clip.y*.99)c=mix(c,uHazeCol,1.-exp(-(depth<450.?depth:450.+(depth-450.)*uHazeSlow)*uHaze));   // thinner far off in the evening and at night, or the skyline drowns
      vec2 v=p/scale-.5;
      // Print-like shoulder above diffuse white. Preserve sky hue at the horizon.
      c*=1.09-.27*dot(v,v);
      float peak=max(c.r,max(c.g,c.b));
      c*=1./(1.+.085*max(0.,peak-1.));
      c=mix(vec3(l(c)),c,uSat);
      gl_FragColor=vec4(c,1.);
      ${scales?'gl_FragColor=sRGBTransferOETF(vec4(ACESFilmicToneMapping(c),1.));':'#include <tonemapping_fragment>\n      #include <colorspace_fragment>'}
      gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5)/255.;
      ${scales?'gl_FragColor.a=l(gl_FragColor.rgb);':''}
    }`
  }));
  screen.add(quad);
  const eased={tShown:{value:null},seen:{value:new T.Vector2()},crisp:{value:.4}};
  const last=scales?new T.Mesh(quad.geometry,new T.ShaderMaterial({
    uniforms:eased,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    uniform sampler2D tShown;
    uniform vec2 seen;
    uniform float crisp;
    varying vec2 p;
    ivec2 o;
    vec2 f, dir, squash;
    float lobe, cut, sum, near;
    vec3 col, soft;
    vec4 at(int x,int y){return texelFetch(tShown,clamp(o+ivec2(x,y),ivec2(0),ivec2(seen)-1),0);}
    void slope(inout vec2 g,inout float n,float w,float up,float left,float mid,float right,float down){
      vec2 a=vec2(right-left,down-up), m=max(abs(vec2(right,down)-mid),abs(mid-vec2(left,up)));
      vec2 r=clamp(abs(a)/max(m,vec2(1e-4)),0.,1.);
      g+=a*w; n+=dot(r*r,vec2(w));
    }
    void tap(vec3 c,float x,float y){
      vec2 d=vec2(x,y)-f, v=vec2(dot(d,dir),dot(d,vec2(-dir.y,dir.x)))*squash;
      float q=min(dot(v,v),cut), b=.4*q-1., a=lobe*q-1., w=(1.5625*b*b-.5625)*a*a, g=exp(-1.15*dot(d,d));
      col+=c*w; sum+=w; soft+=c*g; near+=g;
    }
    void main(){
      vec2 q=p*seen-.5; f=fract(q); o=ivec2(floor(q));
      vec4 b=at(0,-1),c=at(1,-1),e=at(-1,0),m=at(0,0),g=at(1,0),h=at(2,0),i=at(-1,1),j=at(0,1),k=at(1,1),l=at(2,1),n=at(0,2),u=at(1,2);
      vec2 lean=vec2(0.); float len=0.;
      slope(lean,len,(1.-f.x)*(1.-f.y),b.a,e.a,m.a,g.a,j.a);
      slope(lean,len,f.x*(1.-f.y),c.a,m.a,g.a,h.a,k.a);
      slope(lean,len,(1.-f.x)*f.y,m.a,i.a,j.a,k.a,n.a);
      slope(lean,len,f.x*f.y,g.a,j.a,k.a,l.a,u.a);
      float r=dot(lean,lean);
      dir=r<3e-5?vec2(1.,0.):lean/sqrt(r);
      len*=.5; len*=len;
      squash=vec2(1.+(1./max(abs(dir.x),abs(dir.y))-1.)*len,1.-.5*len);
      lobe=.5-.29*len; cut=1./lobe;
      col=soft=vec3(0.); sum=near=0.;
      tap(b.rgb,0.,-1.);tap(c.rgb,1.,-1.);tap(e.rgb,-1.,0.);tap(m.rgb,0.,0.);tap(g.rgb,1.,0.);tap(h.rgb,2.,0.);
      tap(i.rgb,-1.,1.);tap(j.rgb,0.,1.);tap(k.rgb,1.,1.);tap(l.rgb,2.,1.);tap(n.rgb,0.,2.);tap(u.rgb,1.,2.);
      vec3 low=min(min(m.rgb,g.rgb),min(j.rgb,k.rgb)), high=max(max(m.rgb,g.rgb),max(j.rgb,k.rgb));
      col=clamp(col/sum,low,high); soft/=near;
      vec3 room=sqrt(clamp(min(low,1.-high)/max(high,vec3(1e-3)),0.,1.)), spare=.07*(high-low);
      col=clamp(col+(col-soft)*crisp*(.35+.65*room),low-spare,high+spare);
      gl_FragColor=vec4(col+(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5)/255.,1.);
    }`
  })):null, finish=new T.Scene();
  if(last)finish.add(last);
  let baseX=0, baseY=0, now=1, shown;
  function size(s) {
    now=s;
    if(!target)return;
    const x=Math.min(target.width,Math.round(baseX*s)), y=Math.min(target.height,Math.round(baseY*s));
    target.viewport.set(0,0,x,y); shown?.viewport.set(0,0,x,y);
    u.scale.value.set(x/target.width,y/target.height);u.texel.value.set(1/target.width,1/target.height);u.uSpan.value=scales?s:1;
    eased.seen.value.set(x,y);eased.crisp.value=.3*s-.05;
  }
  let target;
  function resize() {
    const w=innerWidth, h=innerHeight;
    const limit=mobile?1024:2048;
    const ratio=Math.min(window.devicePixelRatio,2,limit/Math.max(w,h));
    renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.fov=w<h?Math.min(83,58+(h/w-1)*28):58;
    camera.updateProjectionMatrix();
    const x=renderer.domElement.width,y=renderer.domElement.height;
    baseX=x;baseY=y;
    if(!hdr) return;
    const room=n=>scales?Math.ceil(n*MOST/32)*32:T.MathUtils.ceilPowerOfTwo(n), W=room(x),H=room(y);
    if(scales){
      const full=Math.max(ratio,Math.min(window.devicePixelRatio,FINE/Math.max(w,h))), X=Math.floor(w*full), Y=Math.floor(h*full);
      renderer.domElement.width=X;renderer.domElement.height=Y;
      renderer.setViewport(0,0,(X+.01)/ratio,(Y+.01)/ratio);
    }
    if(target?.width!==W||target.height!==H){
      target?.dispose();
      target=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,stencilBuffer:true,depthTexture:new T.DepthTexture(W,H,T.UnsignedInt248Type,undefined,undefined,undefined,undefined,undefined,undefined,T.DepthStencilFormat)});
      if(!mobile&&renderer.capabilities.isWebGL2)target.samples=Math.min(2,renderer.capabilities.maxSamples);
      if(target.samples){renderer.setRenderTarget(target);renderer.setRenderTarget(null);target.stencilBuffer=false;}
      u.tDepth.value=target.depthTexture; u.tColor.value=target.texture;
      if(scales){
        shown?.dispose();
        shown=new T.WebGLRenderTarget(W,H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false});
        shown.texture.name='Shown';eased.tShown.value=shown.texture;
      }
    }
    size(scales?now:1);
    wet?.size(x,y); bloom?.size(x,y);
  }
  function render() {
    u.clip.value.set(camera.near,camera.far);
    if(scales)u.toneMappingExposure.value=renderer.toneMappingExposure;
    if(target) renderer.setRenderTarget(target);
    through(()=>renderer.render(scene,camera));
    if(target){
      wet?.draw(performance.now()); bloom.draw();
      renderer.setRenderTarget(shown||null);
      renderer.render(screen,ortho);
      if(shown){renderer.setRenderTarget(null);renderer.render(finish,ortho);}
    }
    api.after?.();
  }
  // The shader programs `object` needs, made the way render() will use them: drawn into the HDR target when there is one,
  // lit by the scene's lights. Returns the materials (renderer.compile); their programs finish linking in the background.
  function compile(object) {
    const was=renderer.getRenderTarget();
    if(target) renderer.setRenderTarget(target);
    try { return renderer.compile(object,camera,scene); } finally { renderer.setRenderTarget(was); }
  }
  // Draws the scene once from `view` into a tiny target of the same kind, shadows left as they are: the buffers and textures
  // of whatever is visible go up to the graphics card now, not on the frame that first shows them (walk.js hides the rest).
  let probe;
  function upload(view) {
    if(!target) return false;
    probe??=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType});
    const was=renderer.getRenderTarget(), shadows=renderer.shadowMap.needsUpdate;
    renderer.shadowMap.needsUpdate=false;
    renderer.setRenderTarget(probe);
    renderer.render(scene,view);
    renderer.setRenderTarget(was);
    renderer.shadowMap.needsUpdate=shadows;
    return true;
  }
  const api={after:null,wet,resize,render,compile,upload,hdr,uniforms:u,scales,size,crisp:eased.crisp,taps(n){u.uTaps.value=n;},get lines(){return baseY;},get tall(){return target?target.viewport.w:baseY;},
    dispose(){wet?.dispose();target?.dispose();shown?.dispose();probe?.dispose();quad.geometry.dispose();quad.material.dispose();last?.material.dispose();}};
  return api;
}
