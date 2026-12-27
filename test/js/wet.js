import * as T from 'three';

const FAR = 160, LEVELS = [0, 26, 52], SLOW = 1000 / 38;
const PASS = `varying vec2 p; void main(){p=uv; gl_Position=vec4(position.xy,0.,1.);}`;

export const WET_PARS = `
    uniform sampler2D tWet;
    uniform float uWet;
    uniform vec2 uTan, uWetTexel;
    uniform vec3 uUp;`;
export const WET_MIX = `
      if(uWet>0.&&depth<${FAR}.){
        float sheen=clamp(-texture2D(tColor,bound(p)).a,0.,1.)*uWet*(1.-smoothstep(${(FAR * .6).toFixed(1)},${FAR}.,depth));
        if(sheen>.01){
          vec2 s=p/scale;
          vec4 back=vec4(0.);
          for(int i=0;i<8;i++)back+=.125*texture2D(tWet,s+uWetTexel*vec2((float(i>>1)*2.-3.)*mix(1.2,.6,sheen),float(i&1)*2.-1.));
          float low=1.-abs(dot(normalize(vec3((s*2.-1.)*uTan,-1.)),uUp));
          float gain=sheen*mix(.2,1.5,low*low*low);
          c=c*(1.-.5*sheen)*(1.-min(.6,.5*gain)*back.a)+back.rgb*gain;
        }
      }`;

export function createWet(renderer, camera, u, depthShare) {
  const gl = renderer.getContext(), plain = gl.blendFunc.bind(gl);
  gl.blendFunc = (a, b) => b === gl.ONE ? gl.blendFuncSeparate(a, b, gl.ZERO, gl.ONE) : plain(a, b);
  const make = filter => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: filter, magFilter: filter, depthBuffer: false });
  const hits = make(T.NearestFilter), smear = make(T.LinearFilter), stage = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  Object.assign(u, { tWet: { value: smear.texture }, uWet: { value: 0 }, uTan: { value: new T.Vector2(1, 1) }, uUp: { value: new T.Vector3(0, 1, 0) }, uWetTexel: { value: new T.Vector2() } });
  const own = { tHits: { value: hits.texture }, uSteps: { value: LEVELS[2] } };
  const shader = body => new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, vertexShader: PASS, fragmentShader: body,
    uniforms: { tColor: u.tColor, tDepth: u.tDepth, scale: u.scale, texel: u.texel, clip: u.clip, uTan: u.uTan, uUp: u.uUp, uWetTexel: u.uWetTexel, ...own } });
  const trace = shader(`
    uniform sampler2D tColor, tDepth;
    uniform vec2 scale, texel, clip, uTan;
    uniform vec3 uUp;
    uniform float uSteps;
    varying vec2 p;
    float z(vec2 q){
      float d=min(1.,texture2D(tDepth,clamp(q*scale,.5*texel,scale-.5*texel)).x/${depthShare});
      return clip.x*clip.y/(clip.y-d*(clip.y-clip.x));
    }
    vec3 at(vec2 q,float d){return vec3((q*2.-1.)*uTan*d,-d);}
    vec3 bright(vec2 q){return min(texture2D(tColor,clamp(q*scale,.5*texel,scale-.5*texel)).rgb,vec3(7.));}
    void main(){
      gl_FragColor=vec4(0.);
      float d=z(p);
      if(d>${FAR}.||texture2D(tColor,p*scale).a>-.02)return;
      vec2 e=texel/scale;
      vec3 P=at(p,d);
      float r=z(p+vec2(e.x,0.)),l=z(p-vec2(e.x,0.)),t=z(p+vec2(0.,e.y)),b=z(p-vec2(0.,e.y));
      vec3 dx=abs(r-d)<abs(l-d)?at(p+vec2(e.x,0.),r)-P:P-at(p-vec2(e.x,0.),l);
      vec3 dy=abs(t-d)<abs(b-d)?at(p+vec2(0.,e.y),t)-P:P-at(p-vec2(0.,e.y),b);
      vec3 n=normalize(cross(dx,dy));
      if(!(dot(n,uUp)>.94))n=uUp;
      vec3 R=reflect(normalize(P),n);
      float len=${FAR}.;
      if(R.z>0.)len=min(len,(-clip.x*2.-P.z)/R.z);
      vec3 E=P+R*len;
      vec2 a=p,c=E.xy/(-E.z*uTan)*.5+.5,go=c-a;
      float ka=1./d,kc=-1./E.z,most=1.;
      if(go.x>0.)most=min(most,(1.-a.x)/go.x);else if(go.x<0.)most=min(most,-a.x/go.x);
      if(go.y>0.)most=min(most,(1.-a.y)/go.y);else if(go.y<0.)most=min(most,-a.y/go.y);
      float jit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838)))),was=d,lo=0.,hi=-1.;
      for(int i=0;i<${LEVELS[2]};i++){
        if(float(i)>=uSteps)break;
        float s=(float(i)+.35+.65*jit)/uSteps*most,ray=1./mix(ka,kc,s),gap=ray-z(a+go*s);
        if(gap>.02&&gap<max(.5,1.6*abs(ray-was)+.02*ray)){hi=s;break;}
        lo=s;was=ray;
      }
      vec2 q;
      if(hi>0.){
        for(int i=0;i<6;i++){float m=.5*(lo+hi);if(1./mix(ka,kc,m)>z(a+go*m))hi=m;else lo=m;}
        q=a+go*hi;
      }else{
        if(R.z>-.05)return;
        q=R.xy/(-R.z*uTan)*.5+.5;
        if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||z(q)<clip.y*.9)return;
      }
      vec2 rim=min(q,1.-q);
      float sure=smoothstep(0.,.07,rim.x)*smoothstep(0.,.09,1.-q.y);
      float far=clamp(abs(q.y-p.y)*2.,0.,1.);
      gl_FragColor=vec4(bright(q)*sure,floor(far*31.)+sure*.5);
    }`);
  const blur = shader(`
    uniform sampler2D tColor, tHits;
    uniform vec2 scale, uWetTexel;
    varying vec2 p;
    void main(){
      float sheen=clamp(-texture2D(tColor,p*scale).a,0.,1.);
      if(sheen<.01){gl_FragColor=vec4(0.);return;}
      float rough=1.-sheen,jit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5,sum=0.;
      vec4 all=vec4(0.);
      for(int i=-11;i<=11;i++){
        float o=(float(i)+jit)*.0095;
        vec4 h=texture2D(tHits,p+vec2(0.,o));
        float far=floor(h.a)/31.,sure=fract(h.a)*2.,wide=.004+far*(.03+.15*rough),w=exp(-o*o/(wide*wide));
        if(sure<=0.)w=exp(-o*o*2500.);
        all+=vec4(h.rgb,sure)*w;sum+=w;
      }
      gl_FragColor=all/sum;
    }`);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), trace); quad.frustumCulled = false; stage.add(quad);
  let level = 2, auto = true, want = 0, last = 0, gaps = 0, count = 0, bad = 0, wide = 0, tall = 0;
  function watch(gap) {
    if (!auto || !level || u.uWet.value < .5 || gap > 250) { gaps = count = 0; return; }
    gaps += gap; count++;
    if (gaps < 2000) return;
    bad = gaps / count > SLOW ? bad + 1 : 0; gaps = count = 0;
    if (bad >= 3) { level--; bad = 0; }
  }
  return {
    get level() { return level; }, get strength() { return u.uWet.value; },
    choose(mode) { auto = mode !== 'on'; level = mode === 'off' ? 0 : auto ? Math.min(level || 2, 2) : 2; bad = 0; },
    aim(v) { want = v; },
    size(w, h) { wide = Math.max(1, w >> 1); tall = Math.max(1, h >> 1); hits.setSize(wide, tall); smear.setSize(wide, tall); u.uWetTexel.value.set(1 / wide, 1 / tall); },
    draw(now) {
      const goal = level ? want : 0, gap = now - last; last = now; u.uWet.value += (goal - u.uWet.value) * (1 - Math.exp(-Math.min(gap, 100) / 280)); if (Math.abs(goal - u.uWet.value) < .004) u.uWet.value = goal;
      watch(gap);
      if (u.uWet.value <= 0) return;
      own.uSteps.value = LEVELS[Math.max(1, level)];
      const y = Math.tan(camera.fov * Math.PI / 360) / camera.zoom; u.uTan.value.set(y * camera.aspect, y);
      u.uUp.value.set(0, 1, 0).transformDirection(camera.matrixWorldInverse);
      quad.material = trace; renderer.setRenderTarget(hits); renderer.render(stage, eye);
      quad.material = blur; renderer.setRenderTarget(smear); renderer.render(stage, eye);
    },
    dispose() { hits.dispose(); smear.dispose(); trace.dispose(); blur.dispose(); quad.geometry.dispose(); },
  };
}
