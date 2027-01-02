import * as T from 'three';

const SKY = .9995, LEAST = .0015, GAIN = .8, LINGER = 120;
const PASS = `varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}`;

export const RAYS_PARS = `
    uniform sampler2D tRays;
    uniform vec3 uRays;
    float airy(float raw,float far){return raw<${SKY}?1.-exp(-max(0.,far-3.)*.03):.2;}`;
export const raysMix = (rush, mobile) => `
      if(uRays.x>0.){
        float air=airy(texture2D(tDepth,bound(p)).x,depth);${rush ? `
        if(uRushing>0.){
          vec3 r=spot(p,depth);
          bool still=false;
          for(int i=0;i<${mobile ? 2 : 5};i++)if(float(i)<uBoxes-.5&&within(uBox[i],r))still=true;
          if(!still){
            r+=uRush; r.z=min(r.z,-.25);
            vec2 way=(r.xy/-r.z/uView*.5+.5)-p/scale;
            way*=scale*min(1.,.05/max(length(way*vec2(uWide2High,1.)),1e-5));
            float n=1., j=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
            for(int i=0;i<${mobile ? 4 : 6};i++){
              vec2 s=bound(p+way*((float(i)+j)/${mobile ? '4.' : '6.'}-.5));
              float d=z(s);
              if(close(s)&&within(uBox[0],spot(s,d)))continue;
              air+=airy(texture2D(tDepth,s).x,d); n+=1.;
            }
            air/=n;
          }
        }` : ''}
        c+=uRays*(texture2D(tRays,p/scale).r*air);
      }`;

export function createRays(renderer, camera, u, mobile) {
  const N = mobile ? 12 : 16, Q = .045 ** (1 / N), stage = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const make = () => new T.WebGLRenderTarget(4, 4, { format: T.RedFormat, type: T.HalfFloatType, depthBuffer: false });
  const gaps = make(), near = make(), far = make(), beams = [make(), make()];
  Object.assign(u, { tRays: { value: beams[0].texture }, uRays: { value: new T.Vector3() } });
  const own = { uSun: { value: new T.Vector2() }, uSunward: { value: new T.Vector3() }, uLens: { value: new T.Vector4(1, 1, 0, 0) }, uCell: { value: new T.Vector2() }, uAspect: { value: 1 } };
  const shader = (body, more) => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, vertexShader: PASS, fragmentShader: body, uniforms: { ...own, ...more } });
  const open = shader(`
    uniform sampler2D tDepth;
    uniform vec2 scale, texel, uCell;
    uniform vec3 uSunward;
    uniform vec4 uLens;
    varying vec2 p;
    void main(){
      float s=1.-dot(normalize(vec3((p*2.-1.+uLens.zw)*uLens.xy,-1.)),uSunward);
      float glow=.65*exp(-s*220.)+.35*exp(-s*18.), sky=0.;
      if(glow>.003)for(int y=0;y<4;y++)for(int x=0;x<4;x++)sky+=step(${SKY},texture2D(tDepth,clamp((p+uCell*(vec2(float(x),float(y))-1.5)*.25)*scale,.5*texel,scale-.5*texel)).x);
      gl_FragColor=vec4(sky*glow*.0625,0.,0.,1.);
    }`, { tDepth: u.tDepth, scale: u.scale, texel: u.texel });
  const march = (from, step, weight, whole) => shader(`
    uniform sampler2D tFrom;
    uniform vec2 uSun;
    uniform float uAspect;
    varying vec2 p;
    void main(){
      vec2 go=uSun-p; float most=1., sum=0.;
      if(go.x>0.)most=min(most,(1.-p.x)/go.x);else if(go.x<0.)most=min(most,-p.x/go.x);
      if(go.y>0.)most=min(most,(1.-p.y)/go.y);else if(go.y<0.)most=min(most,-p.y/go.y);
      for(int i=0;i<${N};i++){float n=float(i); sum+=texture2D(tFrom,p+go*(most*(${step}))).r*${weight};}
      float r=length(go*vec2(uAspect,1.));
      gl_FragColor=vec4(sum*${whole.toFixed(5)}${from === gaps ? '' : '*most*r/(r+.16)'},0.,0.,1.);
    }`, { tFrom: { value: from.texture } });
  const short = march(gaps, `(n+.5)*${((1 - Q) / N).toFixed(6)}`, '1.', 1 / N), long = march(near, `1.-pow(${Q.toFixed(5)},n)`, `pow(${Q.toFixed(5)},n)`, 1 - Q);
  const carve = shader(`
    uniform sampler2D tFrom, tPast;
    uniform vec2 uSun, uSlide;
    uniform float uAspect, uKeep;
    varying vec2 p;
    void main(){
      vec2 o=(p-uSun)*vec2(uAspect,1.);
      float here=0.; vec2 side=vec2(0.);
      for(int i=-6;i<=6;i++){
        float n=float(i), a=n*(.02+.006*abs(n)), c=cos(a), s=sin(a), v=texture2D(tFrom,uSun+vec2(c*o.x-s*o.y,s*o.x+c*o.y)/vec2(uAspect,1.)).r;
        side+=v*(.0538+.0323*abs(n))*vec2(i<0,i>0); here+=v*max(0.,2.-abs(n))*.25;
      }
      float mid=.5*(side.x+side.y), lean=side.x-side.y, g=max(0.,here-mid-.3*sqrt(lean*lean+1e-5));
      vec2 q=p-uSlide;
      float now=g/(g+.024+mid*.08)*(1.-smoothstep(.5,1.9,length(o))), past=q.x<0.||q.y<0.||q.x>1.||q.y>1.?now:texture2D(tPast,q).r;
      gl_FragColor=vec4(mix(now,past,uKeep),0.,0.,1.);
    }`, { tFrom: { value: far.texture }, tPast: { value: null }, uSlide: { value: new T.Vector2() }, uKeep: { value: 0 } });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), open); quad.frustumCulled = false; stage.add(quad);
  const was = renderer.getRenderTarget(); renderer.setRenderTarget(gaps);
  for (const m of [open, short, long, carve]) { quad.material = m; renderer.compile(stage, eye); }
  renderer.setRenderTarget(was);
  const pass = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(stage, eye); };
  const ease = T.MathUtils.smoothstep, sunward = own.uSunward.value, tint = new T.Vector3(), sunWas = new T.Vector2(), stood = new T.Vector3(), lit = new T.Vector3(), hold = carve.uniforms;
  let light = null, want = 0, shown = 0, last = 0, drawn = -1e6, turn = 0;
  function hour() {
    const { sunset, discTint, cloudAmt } = light.uniforms, disc = discTint.value, high = Math.asin(sunset.value.y) * 180 / Math.PI, top = Math.max(disc.x, disc.y, disc.z);
    const low = (1 - ease(high, 12, 20)) * ease(high, .8, 3.5) * ease(top, 6, 28) * (1 - ease(cloudAmt.value, .7, .95));
    if (low) tint.copy(disc).divideScalar(top);
    return low;
  }
  function inFrame() {
    sunward.copy(lit).transformDirection(camera.matrixWorldInverse);
    if (sunward.z > -.05) return 0;
    const e = camera.projectionMatrix.elements, x = -e[0] * sunward.x / sunward.z - e[8], y = -e[5] * sunward.y / sunward.z - e[9];
    own.uLens.value.set(1 / e[0], 1 / e[5], e[8], e[9]); own.uSun.value.set(x * .5 + .5, y * .5 + .5); own.uAspect.value = e[5] / e[0];
    return 1 - ease(Math.max(Math.abs(x), Math.abs(y)), 1, 1.55);
  }
  const api = {
    gain: 1, now: () => performance.now(), get strength() { return u.uRays.value.x; },
    aim(from, much) { light = from; want = much; },
    size(w, h) { const x = Math.max(2, Math.round(w / 4)), y = Math.max(2, Math.round(h / 4)); for (const t of [gaps, near, far, ...beams]) t.setSize(x, y); own.uCell.value.set(1 / x, 1 / y); },
    draw() {
      if (!light) return;
      const now = api.now(), sun = light.uniforms.sunset.value, cut = lit.dot(sun) < .9 || stood.distanceToSquared(camera.position) > 100;
      lit.copy(sun); stood.copy(camera.position);
      const goal = want * hour() * inFrame();
      shown += (goal - shown) * (1 - Math.exp(-Math.min(now - last, 100) / 220)); last = now; if (cut || Math.abs(goal - shown) < .004) shown = goal;
      const k = shown * ease(-sunward.z, .05, .5) * api.gain; if (k < LEAST) { u.uRays.value.setScalar(0); return; }
      u.uRays.value.set(1, .28 + .72 * tint.y, .1 + .8 * tint.z).multiplyScalar(k * GAIN);
      pass(open, gaps); pass(short, near); pass(long, far);
      hold.uKeep.value = cut ? 0 : Math.exp((drawn - now) / LINGER); drawn = now;
      hold.uSlide.value.copy(own.uSun.value).sub(sunWas); sunWas.copy(own.uSun.value);
      hold.tPast.value = beams[turn].texture; turn = 1 - turn; pass(carve, beams[turn]); u.tRays.value = beams[turn].texture;
    },
  };
  return api;
}
