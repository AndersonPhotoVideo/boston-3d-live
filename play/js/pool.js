import * as T from 'three';

const TILE=256;

export function rippleTile(renderer) {
  const target=new T.WebGLRenderTarget(TILE,TILE,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:Math.min(4,renderer.capabilities.getMaxAnisotropy())});
  target.texture.name='Pool ripples';
  const scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 q; void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
    varying vec2 q;
    float die(float n){return fract(sin(n*12.9898)*43758.5453);}
    vec2 spot(vec2 c){c=mod(c,7.);float n=c.x+c.y*7.;return vec2(die(n+1.),die(n+71.));}
    float web(vec2 x){
      x=x*7.+.22*sin(6.2831853*(x.yx*vec2(2.,3.)+vec2(.1,.6)));
      vec2 i=floor(x),f=fract(x);
      float a=9.,b=9.;
      for(int u=-1;u<=1;u++)for(int v=-1;v<=1;v++){
        vec2 o=vec2(float(u),float(v));
        float d=length(o+spot(i+o)-f);
        if(d<a){b=a;a=d;}else b=min(b,d);
      }
      return pow(1.-smoothstep(0.,.42,b-a),2.2);
    }
    void main(){
      vec2 slope=vec2(0.);
      float sum=0.;
      for(int i=0;i<44;i++){
        float n=float(i),turn=6.2831853*die(n+3.),size=mix(2.,19.,pow(die(n+19.),1.35));
        vec2 k=floor(size*vec2(cos(turn),sin(turn))+.5);
        float l=max(1.,length(k)),a=pow(l,-1.45);
        slope+=k*a*cos(6.2831853*(dot(k,q)+die(n+37.)));
        sum+=a*a*l*l*.5;
      }
      slope/=sqrt(sum);
      gl_FragColor=vec4(.5+.19*slope,web(q),1.);
    }`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.frustumCulled=false;
  scene.add(quad);
  const was=renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene,eye);
  renderer.setRenderTarget(was);
  quad.geometry.dispose();
  material.dispose();
  return target.texture;
}

export function poolUniforms() {
  return {
    mirrorMap:{value:null},mirrorDepth:{value:null},mirrorVP:{value:new T.Matrix4()},mirrorBack:{value:new T.Matrix4()},
    mirrorLevel:{value:0},mirrorShare:{value:1},mirrorSky:{value:0},mirrorSize:{value:new T.Vector2(512,512)},hasMirror:{value:false},
    shoreWide:{value:null},shoreNear:{value:null},shoreWideBox:{value:new T.Vector4()},shoreNearBox:{value:new T.Vector4()},shoreOn:{value:0}
  };
}

export const POOL_V=`varying vec3 p;
void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

export const poolFragment=(atmosphere,taps)=>atmosphere+`
varying vec3 p;
uniform float time,mirrorLevel,mirrorShare,mirrorSky,shoreOn,pondCalm;
uniform vec3 glintTint,waterLit;
uniform sampler2D ripples,mirrorMap,mirrorDepth,shoreWide,shoreNear;
uniform vec4 shoreWideBox,shoreNearBox;
uniform vec2 mirrorSize;
uniform mat4 mirrorVP,mirrorBack;
uniform bool hasMirror;
vec2 lean(vec2 x){return (texture2D(ripples,x).xy-.5)*2.6;}
float web(vec2 x){return texture2D(ripples,x).z;}
float within(vec2 q){vec2 e=abs(q-.5);return shoreOn*(1.-smoothstep(.4,.49,max(e.x,e.y)));}
void main(){
  vec3 eye=cameraPosition-p;
  float off=length(eye);
  vec3 v=eye/off;
  vec2 x=p.xz;
  vec2 footprint=fwidth(x);
  float pixel=length(footprint);
  vec2 wq=(x-shoreWideBox.xy)*shoreWideBox.zw,nq=(x-shoreNearBox.xy)*shoreNearBox.zw;
  vec2 cover=mix(vec2(1.),texture2D(shoreWide,wq).rg,within(wq));
  float touch=mix(1.,texture2D(shoreNear,nq).r,within(nq));
  float shallow=1.-smoothstep(.5,.97,cover.r),open=smoothstep(.55,1.,cover.g);

  vec2 slope=lean(x*.071+time*vec2(.011,.017))*.42+lean(x.yx*vec2(.173,-.173)+time*vec2(-.021,.016))*.34
    +lean(x*.0137+time*vec2(.0031,-.0022))*.3;
  slope*=mix(.026,.044,open);
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  float facing=clamp(dot(n,v),0.,1.);

  vec3 body=mix(vec3(.011,.088,.145),vec3(.008,.062,.148),open);
  body=mix(body,vec3(.026,.17,.215),shallow*.8);
  vec2 bed=x-v.xz/max(.35,v.y)*mix(1.5,.35,shallow)+slope*9.;
  float light=min(web(bed*.19+time*vec2(.013,.009)),web(bed.yx*.163-time*vec2(.011,.014)));
  light*=1.-smoothstep(.12,.75,pixel);
  body*=1.+slope.x*1.6+slope.y*1.2;
  body+=body*light*mix(.16,.5,shallow)*(.4+.6*sunset.y);
  body*=waterLit;

  vec3 r=reflect(-v,n);
  r.y=max(r.y,.012);
  vec3 sky=atmosphere(normalize(r),.05);
  sky=mix(sky,vec3(dot(sky,vec3(.2126,.7152,.0722)))*vec3(.8,1.,1.22),.25);
  sky*=mix(.62,1.,smoothstep(.02,.22,r.y));
  float clear=smoothstep(.02,.2,r.y);
  if(hasMirror){
    vec3 spot=p;
    vec4 clip=mirrorVP*vec4(spot,1.);
    vec2 q=clip.xy/max(.00001,clip.w)*.5+.5;
    float deep=texture2D(mirrorDepth,clamp(q,0.,1.)).r;
    vec4 behind=mirrorBack*vec4(q*2.-1.,deep*2.-1.,1.);
    float reach=deep>=1.||deep<=0.?350.:clamp(distance(behind.xyz/behind.w,spot),.05,350.);
    float smear=mix(.012,.05,smoothstep(6.,120.,off))*reach/(reach+18.);
    vec4 low=clip+mirrorVP*vec4(normalize(vec3(r.x,max(.004,r.y-smear),r.z))*reach,0.);
    vec4 high=clip+mirrorVP*vec4(normalize(vec3(r.x,r.y+smear,r.z))*reach,0.);
    vec2 from=low.xy/max(.00001,low.w)*.5+.5,till=high.xy/max(.00001,high.w)*.5+.5;
    float blur=clamp(log2(length((till-from)*mirrorSize)/${taps}.)+.4,0.,4.);
    vec4 seen=vec4(0.);
    float kept=0.;
    for(int i=0;i<${taps};i++){
      float k=(float(i)+.5)/${taps}.;
      vec2 s=mix(from,till,k),e=abs(s-.5);
      float w=(low.w>0.&&high.w>0.?1.-smoothstep(.47,.5,max(e.x,e.y)):0.)*(1.-.6*abs(k*2.-1.));
      vec4 c=textureLod(mirrorMap,clamp(s,0.,1.),blur);
      seen+=vec4(min(c.rgb,vec3(4.)),c.a)*w;
      kept+=w;
    }
    float share=mirrorShare*min(1.,kept/${taps}.*1.43)*(1.-smoothstep(.08,.2,abs(p.y-mirrorLevel)));
    seen/=max(.001,kept);
    if(pondCalm>0.){float lum=dot(seen.rgb,vec3(.2126,.7152,.0722)),leaf=smoothstep(.04,.3,(seen.g-max(seen.r,seen.b))/max(seen.g,.001))*pondCalm;seen.rgb=mix(seen.rgb,min(lum,.28)*vec3(.3,.62,1.02),leaf*.92);}
    sky=mix(sky,seen.rgb+sky*(1.-clamp(seen.a,0.,1.))*(1.-mirrorSky),share);
    clear=mix(clear,1.-clamp(seen.a,0.,1.),share);
  }
  sky=max(vec3(0.),mix(vec3(dot(sky,vec3(.2126,.7152,.0722))),sky,1.16))*vec3(.84,.97,1.06);
  float f=.065+.82*pow(1.-facing,2.55);
  vec3 c=mix(body,sky,f);

  float glint=max(0.,dot(normalize(r),sunset)),tight=mix(900.,160.,smoothstep(.02,.6,pixel));
  c+=vec3(1.,.9,.74)*glintTint*clear*min(1.3,2.1*pow(glint,tight)*tight/900.+.09*pow(glint,60.));

  float rim=(1.-smoothstep(.52,.68,touch+slope.x*.9+slope.y*.7))*(1.-smoothstep(.1,.5,pixel));
  c=mix(c,vec3(.42,.66,.74)*waterLit,rim*mix(.14,.3,smoothstep(.05,.45,sunset.y)));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
