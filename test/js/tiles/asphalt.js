const SPAN=1.28, DEEP=.0034, LEAN=1.5, LIGHT=2;

export function roadLevels(size) {
  let state=72931;
  const rand=()=>{state=state+0x6d2b79f5>>>0;let t=Math.imul(state^state>>>15,1|state);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
  const cells=128,wide=SPAN/cells,grid=Array.from({length:cells*cells},()=>[]),stones=[],texel=SPAN/size;
  const wrap=v=>v-SPAN*Math.round(v/SPAN);
  for(const [r0,r1,tries] of [[.0062,.0088,1500],[.0042,.0062,7000],[.0026,.0042,20000]]) for(let t=0;t<tries;t++) {
    const x=rand()*SPAN,z=rand()*SPAN,r=r0+(r1-r0)*rand(),i=Math.floor(x/wide),j=Math.floor(z/wide);
    let free=true;
    for(let b=-2;b<=2&&free;b++) for(let a=-2;a<=2&&free;a++) for(const s of grid[(j+b+cells)%cells*cells+(i+a+cells)%cells]) {
      const dx=wrap(x-s.x),dz=wrap(z-s.z),gap=(r+s.r)*.9;
      if(dx*dx+dz*dz<gap*gap) {free=false;break;}
    }
    if(!free) continue;
    const polished=rand()<.2,turn=rand()*6.283,sides=[];
    for(let k=0;k<6;k++) {const w=turn+(k+.55*(rand()-.5))*1.0472;sides.push(Math.cos(w),Math.sin(w),1/(.72+.3*rand()));}
    const s={x,z,r,sides,top:.62+.38*rand(),u:(rand()-.5)*.62,v:(rand()-.5)*.62,
      light:polished?1.25+.75*rand():.62+.75*rand()**1.4,rough:polished?.34+.16*rand():.66+.26*rand()};
    stones.push(s);grid[j*cells+i].push(s);
  }
  const count=size*size,high=new Float32Array(count),light=new Float32Array(count),rough=new Float32Array(count);
  for(let k=0;k<count;k++) {high[k]=.16*rand();light[k]=.5+.16*rand();rough[k]=.86+.1*rand();}
  for(const s of stones) {
    const reach=s.r*1.06;
    for(let j=Math.floor((s.z-reach)/texel);j<=(s.z+reach)/texel;j++) for(let i=Math.floor((s.x-reach)/texel);i<=(s.x+reach)/texel;i++) {
      const u=((i+.5)*texel-s.x)/s.r,v=((j+.5)*texel-s.z)/s.r;
      let d=0;
      for(let k=0;k<18;k+=3) d=Math.max(d,(u*s.sides[k]+v*s.sides[k+1])*s.sides[k+2]);
      if(d>=1) continue;
      const rim=Math.min(1,(1-d)*3.4),shape=rim*(2-rim),h=s.top*shape+(s.u*u+s.v*v)*s.r/DEEP*shape,k=(j+size)%size*size+(i+size)%size;
      if(h>high[k]) {high[k]=h;light[k]=s.light*(.72+.28*shape);rough[k]=.93+(s.rough-.93)*shape;}
    }
  }
  let sum=0;
  for(let k=0;k<count;k++) sum+=light[k];
  let level=new Float32Array(count*5);
  for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
    const k=j*size+i,l=j*size+(i+size-1)%size,r=j*size+(i+1)%size,u=(j+size-1)%size*size+i,d=(j+1)%size*size+i;
    const gx=(high[r]-high[l])*DEEP/(2*texel),gz=(high[d]-high[u])*DEEP/(2*texel);
    level.set([gx,gz,light[k]*count/sum,rough[k]**4,gx*gx+gz*gz],k*5);
  }
  const levels=[];
  for(let n=size;;n>>=1) {
    const data=new Uint8Array(n*n*4),byte=v=>Math.max(0,Math.min(255,Math.round(v*255)));
    for(let k=0;k<n*n;k++) {
      const a=level[k*5],b=level[k*5+1],spread=Math.max(0,level[k*5+4]-a*a-b*b);
      data[k*4]=byte(a/(2*LEAN)+.5);data[k*4+1]=byte(b/(2*LEAN)+.5);data[k*4+2]=byte(level[k*5+2]/LIGHT);
      data[k*4+3]=byte(Math.min(.62,level[k*5+3]+.45*spread)**.25);
    }
    levels.push({data,width:n,height:n});
    if(n===1) return levels;
    const half=n>>1,next=new Float32Array(half*half*5);
    for(let j=0;j<half;j++) for(let i=0;i<half;i++) for(let c=0;c<5;c++) {
      const k=(2*j*n+2*i)*5+c;
      next[(j*half+i)*5+c]=(level[k]+level[k+5]+level[k+n*5]+level[k+n*5+5])/4;
    }
    level=next;
  }
}

export function roadTexture(T,phone) {
  const levels=roadLevels(phone?512:1024),t=new T.DataTexture(levels[0].data,levels[0].width,levels[0].height,T.RGBAFormat,T.UnsignedByteType);
  t.mipmaps=levels;t.generateMipmaps=false;
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.anisotropy=phone?4:8;t.needsUpdate=true;
  return t;
}

export const ROAD_PARS=`
uniform sampler2D uRoad;
uniform float uGrit;
vec4 sRoad(vec2 p,vec2 gx,vec2 gy,vec4 spot,float turn){
  vec2 u=p/${SPAN.toFixed(2)};gx/=${SPAN.toFixed(2)};gy/=${SPAN.toFixed(2)};
  vec4 a=textureGrad(uRoad,u+spot.xy,gx,gy),b=textureGrad(uRoad,u+spot.zw,gx,gy);
  return mix(a,b,smoothstep(.4,.6,turn));
}
`;

export const road=phone=>`
        float long2=max(length(roadX),length(roadY)),thin=abs(roadX.x*roadY.y-roadX.y*roadY.x)/max(long2,1e-9);
        float seen=max(thin,long2/${phone?'4.':'8.'});
        float stony=(1.-smoothstep(.0035,.017,seen))*min(uGrit,1.),clumpy=(1.-smoothstep(.014,.05,seen))*min(uGrit,1.);
        float dry=1.-smoothstep(0.,.5,puddle);
        if(clumpy>0.) {
          float choose=textureGrad(uMineral,p*.061+.23,roadX*.061,roadY*.061).r*9.,turn=floor(choose);
          vec4 spot=vec4(fract(sin(vec2(5.3,9.1)*turn)*37.7),fract(sin(vec2(5.3,9.1)*(turn+1.))*37.7));
          vec4 far=textureGrad(uRoad,p.yx*.27+.31,roadX.yx*.27,roadY.yx*.27),near=vec4(.5,.5,.5,.85);
          if(stony>0.) near=sRoad(p,roadX,roadY,spot,choose-turn);
          float lit=mix(1.,near.b*${LIGHT.toFixed(1)},stony)*mix(1.,far.b*${LIGHT.toFixed(1)},clumpy*(.42-.2*stony));
          c*=mix(1.,lit,1.-.8*puddle);
          vec2 lean=(near.rg-.5)*${(2*LEAN).toFixed(1)}*stony+(far.gr-.5)*${(2*LEAN).toFixed(1)}*.55*clumpy*(1.-.6*stony);
          sSlope+=lean*uGrit*dry;
          float rough=mix(mix(.86,far.a,.8*clumpy),near.a,stony);
          sRough=mix(sRough,rough+.10*mottle-.05*repair,clumpy*dry);
        }
`;
