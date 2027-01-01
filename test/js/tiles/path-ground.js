const SPAN=1.1, DEPTH=.015, TILT=1.6;

export function stoneField(size) {
  let state=40417;
  const rand=()=>{state=state+0x6d2b79f5>>>0;let t=Math.imul(state^state>>>15,1|state);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
  const cells=96,wide=SPAN/cells,grid=Array.from({length:cells*cells},()=>[]),stones=[];
  const wrap=v=>v-SPAN*Math.round(v/SPAN);
  for(const [r0,r1,tries,pack] of [[.0095,.0135,70,1.9],[.0062,.0095,900,1.25],[.004,.0062,7000,.98],[.0024,.004,16000,.92]]) for(let t=0;t<tries;t++) {
    const x=rand()*SPAN,z=rand()*SPAN,r=r0+(r1-r0)*rand()**2,i=Math.floor(x/wide),j=Math.floor(z/wide);
    let free=true;
    for(let b=-3;b<=3&&free;b++) for(let a=-3;a<=3&&free;a++) for(const s of grid[(j+b+cells)%cells*cells+(i+a+cells)%cells]) if(Math.hypot(wrap(x-s.x),wrap(z-s.z))<(r+s.r)*pack*.86) {free=false;break;}
    if(!free) continue;
    const s={x,z,r,turn:rand()*6.283,long:.72+.28*rand(),top:Math.min(1,.3+r*46+.12*rand()),tone:rand(),a:rand()*6.283,b:rand()*6.283,lean:(rand()-.5)*.5};
    stones.push(s);grid[j*cells+i].push(s);
  }
  const high=new Float32Array(size*size),tone=new Uint8Array(size*size).fill(128),texel=SPAN/size;
  for(const s of stones) {
    const c=Math.cos(s.turn),n=Math.sin(s.turn),reach=s.r*1.25;
    for(let j=Math.floor((s.z-reach)/texel);j<=(s.z+reach)/texel;j++) for(let i=Math.floor((s.x-reach)/texel);i<=(s.x+reach)/texel;i++) {
      const dx=(i+.5)*texel-s.x,dz=(j+.5)*texel-s.z,u=(dx*c+dz*n)/s.r,v=(dz*c-dx*n)/(s.r*s.long),w=Math.atan2(v,u);
      const d=Math.hypot(u,v)/(1+.11*Math.sin(2*w+s.a)+.09*Math.sin(3*w+s.b)+.04*Math.sin(5*w+s.a*2));
      if(d>=1) continue;
      const h=s.top*Math.min(1,1.16*Math.sqrt(1-d*d*d))*(1+s.lean*u*.4),k=(j+size)%size*size+(i+size)%size;
      if(h>high[k]) {high[k]=h;tone[k]=255*s.tone;}
    }
  }
  const data=new Uint8Array(size*size*4),pack=v=>Math.max(0,Math.min(255,Math.round((v/(2*TILT)+.5)*255)));
  for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
    const k=j*size+i,l=j*size+(i+size-1)%size,r=j*size+(i+1)%size,u=(j+size-1)%size*size+i,d=(j+1)%size*size+i;
    data[4*k]=Math.min(255,high[k]*255);
    data[4*k+1]=tone[k];
    data[4*k+2]=pack((high[r]-high[l])*DEPTH/(2*texel));
    data[4*k+3]=pack((high[d]-high[u])*DEPTH/(2*texel));
  }
  return data;
}

export function stoneTexture(T,phone) {
  const size=phone?512:1024,t=new T.DataTexture(stoneField(size),size,size,T.RGBAFormat,T.UnsignedByteType);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.generateMipmaps=true;t.anisotropy=phone?4:8;t.needsUpdate=true;
  return t;
}

export const PATH_PARS=`
uniform sampler2D uStones;
float sLoose=0.,sRut=0.,sShift=0.;
vec4 sSpot=vec4(0.);
vec4 sStones(vec2 p,vec2 gx,vec2 gy){
  vec2 u=p/${SPAN.toFixed(2)};
  vec4 a=textureGrad(uStones,u+sSpot.xy,gx,gy),b=textureGrad(uStones,u+sSpot.zw,gx,gy);
  return mix(a,b,smoothstep(.35,.65,sShift+.35*(b.r-a.r)));
}
`;

export const path=phone=>`
      vec2 gx=pathX/${SPAN.toFixed(2)},gy=pathY/${SPAN.toFixed(2)};
      float choose=textureGrad(uMineral,p*.043+.19,pathX*.043,pathY*.043).r*11.,turn=floor(choose);
      sSpot=vec4(fract(sin(vec2(3.1,7.7)*turn)*41.3),fract(sin(vec2(3.1,7.7)*(turn+1.))*41.3));
      sShift=choose-turn;
      float swell=textureGrad(uMineral,p*.17+.43,pathX*.17,pathY*.17).r-.5;
      float patchy=textureGrad(uMineral,p*.071+vec2(.61,.27),pathX*.071,pathY*.071).r-.5;
      float hollow=smoothstep(.03,.24,-swell-.45*patchy+.22*mottle+.1*(mineral.r-.5));
      float loose=clamp(sLoose*(.8+1.6*swell)+.55*smoothstep(.02,.24,patchy+.4*swell)*(1.-hollow),0.,1.);
      float bed=.3+.16*hollow,bury=mix(.47,.05,loose);
      float sharp=1.-smoothstep(.0035,.016,footprint);
      vec2 spot=p;
      vec3 look=cameraPosition-vSWorld;
      float reach=length(look);
      look/=reach;
      ${phone?`float deep=1.-smoothstep(3.,6.,reach);
      if(deep>0.) spot-=look.xz*((1.-max(bed,sStones(p,gx,gy).r-bury))*${DEPTH.toFixed(3)}*.8*deep/max(look.y,.34));`
      :`float deep=(1.-smoothstep(5.,13.,reach))*min(1.,uCarve[2]);
      if(deep>0.&&look.y>.03) {
        vec2 whole=-look.xz*(${DEPTH.toFixed(3)}*uCarve[2]*deep/max(look.y,.11));
        float last=0.,gap=1.-max(bed,sStones(p,gx,gy).r-bury),t=0.;
        for(int i=1;i<=12;i++) {
          t=float(i)/12.;
          float now=1.-max(bed,sStones(p+whole*t,gx,gy).r-bury)-t;
          if(now<=0.) {t=mix(last,t,gap/max(gap-now,1e-5));break;}
          last=t;gap=now;
        }
        spot+=whole*t;
      }`}
      vec4 stone=sStones(spot,gx,gy);
      float rise=stone.r-bury-bed+.1*mottle;
      float shown=smoothstep(-.035-12.*footprint,.035+12.*footprint,rise);
      shown=mix(mix(.07,.66,loose),shown,sharp);
      vec3 packed=c*vec3(.90,.80,.94)*(1.04+.5*mottle+.62*grain*sharp+.35*patchy+.3*(mineral.r-.5));
      vec3 fines=c*vec3(.60,.52,.55)*(1.+.3*mottle+.55*grain*sharp);
      vec3 earth=vec3(.135,.096,.063)*(1.+.5*mottle+.5*grain*sharp);
      vec3 floorTone=mix(packed,fines,smoothstep(.12,.62,loose+.3*mottle));
      floorTone=mix(floorTone,earth,smoothstep(.55,1.,loose+.7*patchy)*.6);
      vec3 rock=mix(vec3(.20,.128,.092),vec3(.315,.225,.17),smoothstep(0.,.62,stone.g));
      rock=mix(rock,vec3(.385,.335,.28),smoothstep(.82,.94,stone.g));
      rock*=1.+.35*grain*sharp;
      float shade=mix(1.,.5+.5*smoothstep(-.02,.3,rise),shown)*(1.-.34*(1.-shown)*smoothstep(-.3,-.02,rise));
      c=mix(floorTone,rock,shown)*mix(.9,shade,sharp);
      c*=(.88+.24*wide.r)*(1.-.27*hollow*(1.-.5*shown));
      c*=1.-.22*sRut;
      vec2 tilt=(stone.ba-.5)*${(2*TILT).toFixed(1)};
      sRough=mix(.98,.94,shown)-.25*hollow*(1.-shown);
      sHeight=.022*swell+.007*mottle-.009*sRut;
      sSlope=(tilt*shown*.8+.3*slope*(1.-shown))*mix(.25,1.,sharp);
`;
