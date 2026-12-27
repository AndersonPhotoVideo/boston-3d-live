const vertex = `
attribute vec3 tone, lamp, day; attribute vec4 mat;
varying vec3 vTone, vLamp, vDay, vN, vW; varying vec4 vMat; varying vec2 vU;
void main(){
  vTone=tone*tone; vLamp=lamp*lamp*8.; vDay=day*day*8.; vMat=mat; vU=uv; vN=mat3(modelMatrix)*normal;
  vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
}`;
const fragment = `
uniform float uLamp, uDay, uGain; uniform vec3 uDayTint, uSky, uLow, uWarm;
varying vec3 vTone, vLamp, vDay, vN, vW; varying vec4 vMat; varying vec2 vU;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){return nz(p)*.55+nz(p*2.13+7.)*.28+nz(p*4.37+3.)*.17;}
float line(float x,float w,float a){float d=abs(fract(x+.5)-.5);return (1.-smoothstep(w,w+a,d))*clamp(w*2./max(a,1e-4)+.15,0.,1.);}
void main(){
  vec3 base=vTone; float gloss=vMat.z, bump=0.; int kind=int(vMat.x+.5); float s=max(vMat.y,.02); vec2 u=vU;
  float px=length(fwidth(u)); float fine=1.-smoothstep(.02,.12,px), mid=1.-smoothstep(.1,.5,px);
  if(kind==1){ float g=fbm(vec2(u.x*3.,u.y*38.)); float r=fbm(vec2(u.x*1.1,u.y*7.)+4.); base*=mix(1.,.72+.5*g,.7*fine)*(.82+.36*r); }
  else if(kind==2){ float row=floor(u.y/s), off=h1(row)*7.; vec2 c=vec2((u.x+off)/2.4,u.y/s); float id=h2(vec2(floor(c.x),row)); float g=fbm(vec2(u.x*2.6+id*30.,u.y*46.));
    base*=(.8+.4*id*mid+.2*(1.-mid))*mix(1.,.78+.42*g,fine); base*=1.-.55*line(c.y,.012,px/s)*mid-.4*line(c.x,.0012,px/2.4)*mid; gloss*=.8+.3*g; }
  else if(kind==3){ vec2 c=u/s; vec2 id=floor(c); float q=h2(id); vec2 p=u*1.3+q*19.; float v=abs(fbm(p+fbm(p*1.7)*1.6)-.5); float vein=1.-smoothstep(.0,.07,v); base*=(.93+.12*q)*(1.-.22*vein*mid)*(.94+.12*fbm(p*2.)); base*=1.-.3*max(line(c.x,.004,px/s),line(c.y,.004,px/s))*mid; }
  else if(kind==4){ vec2 c=u/s; float q=h2(floor(c)); base*=mix(1.,.9+.2*q,mid); base*=1.-.35*max(line(c.x,.012,px/s),line(c.y,.012,px/s))*mid; }
  else if(kind==5){ vec2 c=vec2(u.x/.21,u.y/.075); c.x+=.5*mod(floor(c.y),2.); float q=h2(floor(c)); float m=max(line(c.x,.03,px/.21),line(c.y,.075,px/.075)); base*=mix(1.,.78+.42*q,fine); base=mix(base,base*.55+vec3(.09),m*fine*.7); }
  else if(kind==6){ float q=nz(u*140.); base*=mix(1.,.76+.48*q,fine)*(.94+.12*nz(u*3.)); }
  else if(kind==7){ float shelf=u.y/s, row=floor(shelf), y=fract(shelf); float cell=u.x/.042; float id=floor(cell+h1(row)*9.), q=h2(vec2(id,row)), t=h2(vec2(row,id+3.)); float tall=.62+.3*q; float gap=smoothstep(.0,.12,fract(cell+h1(row)*9.))*smoothstep(1.,.88,fract(cell+h1(row)*9.));
    vec3 c=q<.3?vec3(.16,.05,.035):q<.5?vec3(.045,.075,.06):q<.66?vec3(.05,.06,.11):q<.84?vec3(.2,.13,.07):vec3(.27,.22,.15); c*=.7+.7*t; c+=vec3(.25,.17,.05)*step(.5,t)*(line((y-.5)*1.,.02,.02));
    vec3 far=vec3(.13,.09,.06); vec3 b=mix(far,c*mix(.35,1.,gap),fine); float on=step(.05,y)*step(y,tall); base=mix(base*mix(.22,.55,step(y,.05)),b,on*mid+(1.-mid)*.6); if(y<=.05)base=vTone; gloss*=on*.6; }
  else if(kind==8){ float a=h2(floor(u*90.)),b=h2(floor(u*55.+9.)); base*=mix(1.,.86+.3*a,fine)*mix(1.,b>.86?.62:1.,fine); vec2 c=u/s; base*=1.-.35*max(line(c.x,.003,px/s),line(c.y,.003,px/s))*mid*step(.3,s); }
  else if(kind==9){ base*=.9+.2*nz(vec2(u.x*3.,u.y*160.))*fine; }
  else if(kind==10){ base*=.965+.07*fbm(u*1.6); }
  else if(kind==11){ base*=.55+.45*step(.5,fract(u.x/.012))*fine+.22*(1.-fine); }
  else if(kind==12){ vec2 c=vec2(u.x/(s*2.),u.y/s); c.x+=.5*mod(floor(c.y),2.); float q=h2(floor(c)); base*=(.9+.2*q)*(.9+.2*fbm(u*5.)); base*=1.-.38*max(line(c.x,.006,px/(s*2.)),line(c.y,.012,px/s))*mid; }
  else if(kind==13){ base*=.85+.3*nz(vec2(u.x*22.,u.y*2.))*mid+.15*(1.-mid); }
  vec3 n=normalize(vN), v=normalize(cameraPosition-vW); if(dot(n,v)<0.)n=-n;
  vec3 light=vLamp*uLamp*uWarm+vDay*uDay*uDayTint;
  vec3 c=base*light;
  if(kind==15) c=vMat.w*mix(uLow,uSky,smoothstep(.35,.85,v.y*-.5+.5))*(.35+.65*vTone);
  else {
    c+=vTone*vMat.w;
    if(gloss>.01){ float nv=clamp(dot(n,v),0.,1.); float f=.04+.96*pow(1.-nv,5.); vec3 r=reflect(-v,n); float wave=.8+.4*nz(vW.xz*.7+r.xz*3.); vec3 env=light*mix(.55,1.15,smoothstep(-.3,.7,r.y))*wave; if(kind==9) c=mix(c,env*base*1.5,gloss*.7)+env*f*gloss; else c=c*(1.-f*gloss)+env*f*gloss*1.1; }
  }
  gl_FragColor=vec4(c*uGain,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createLook(T) {
  const uniforms = { uLamp: { value: 1.7 }, uWarm: { value: new T.Vector3(.86, 1, 1.24) }, uDay: { value: 1 }, uGain: { value: 1 }, uDayTint: { value: new T.Vector3(1, 1, 1) }, uSky: { value: new T.Vector3(1.6, 1.9, 2.3) }, uLow: { value: new T.Vector3(1.1, 1.1, 1.05) } };
  const room = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment });
  const sign = (map, fade) => new T.ShaderMaterial({ transparent: true, depthWrite: true, defines: fade ? { FADE: 1 } : {}, uniforms: { ...uniforms, map: { value: map }, lit: { value: new T.Vector3(1, 1, 1) }, sun: { value: new T.Vector3() }, glow: { value: 0 } },
    vertexShader: `varying vec2 q;
      #ifdef FADE
      attribute vec3 lamp, day; varying vec3 lit, sun;
      #endif
      void main(){q=uv;
      #ifdef FADE
      lit=lamp; sun=day;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uDayTint, uWarm; uniform float glow, uLamp, uDay, uGain; varying vec2 q;
      #ifdef FADE
      varying vec3 lit, sun;
      #else
      uniform vec3 lit, sun;
      #endif
      void main(){ vec4 t=texture2D(map,q); if(t.a<.02)discard; gl_FragColor=vec4(t.rgb*(lit*uLamp*uWarm+sun*uDay*uDayTint+glow)*uGain,t.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const pane = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...uniforms }, vertexShader: 'attribute vec4 tint; varying vec4 c; varying vec3 n,w; void main(){c=tint; n=mat3(modelMatrix)*normal; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `uniform float uGain, uLamp; varying vec4 c; varying vec3 n,w; void main(){ vec3 v=normalize(cameraPosition-w); float f=.04+.8*pow(1.-abs(dot(normalize(n),v)),4.); gl_FragColor=vec4(mix(c.rgb*.8,vec3(.9,.93,.95),f)*uGain,clamp(c.a+f*.45,0.,.7));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  return { room, sign, pane, uniforms };
}
