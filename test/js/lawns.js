import * as T from '../vendor/three.module.min.js';
import { SURF_U } from './surfaces.js';
import { terrain } from './terrain.js';
import { heroTurf } from './turf.js';
import { TILE,COUNT,POINTS,FIELDS } from './lawn-data.js';

export const lawnCuts=new Map();
const CARPET=[.0561,.1022,.0252],lie={x:0,z:0},bank={x:0,y:0,z:0},LAGOON=[-560,-40,-60,290],RIM=.41;

export function lawnSampler(world,groups) {
  const cells=new Map(), wet=new Map(), key=(x,z)=>Math.floor(x/12)*65536+Math.floor(z/12);
  const layers=[];
  for(const [layer,name] of ['parks','ponds','paths','roads'].entries()){
    const geometries=groups?groups[layer]:[world.group.getObjectByName(name)?.geometry];
    for(const geo of geometries) {
      if(!geo)continue;
      const p=geo.attributes.position.array,ix=groups?geo.index.array:geo.index.array.slice();
      const slot=layers.push({p,ix,layer,firm:!!geo.userData.port})-1;
      for(let i=0;i<ix.length;i+=3){
        const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
        const x=p[a],z=p[a+2],u=p[b]-x,v=p[b+2]-z,s=p[c]-x,t=p[c+2]-z;
        const det=u*t-v*s;
        if(Math.abs(det)<1e-6)continue;
        const x0=Math.floor(Math.min(x,p[b],p[c])/12),x1=Math.floor(Math.max(x,p[b],p[c])/12);
        const z0=Math.floor(Math.min(z,p[b+2],p[c+2])/12),z1=Math.floor(Math.max(z,p[b+2],p[c+2])/12);
        for(let j=x0;j<=x1;j++)for(let k=z0;k<=z1;k++){
          const id=j*65536+k;
          if(layer===1){const w=wet.get(id);if(w)w.push(i,slot);else wet.set(id,[i,slot]);}
          let cell=cells.get(id);
          if(!cell){
            if(layer!==0)continue;
            cells.set(id,cell=[]);
          }
          cell.push(i,slot);
        }
      }
    }
  }
  const pond=(x,z)=>{
    const list=wet.get(key(x,z));
    if(!list)return false;
    for(let i=0;i<list.length;i+=2){
      const j=list[i],{p,ix}=layers[list[i+1]];
      const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
      const u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2];
      const det=u*t-v*s,dx=x-p[a],dz=z-p[a+2],w=(dx*t-dz*s)/det,h=(dz*u-dx*v)/det;
      if(w>=0&&h>=0&&w+h<=1) {bank.y=p[a+1]+(p[b+1]-p[a+1])*w+(p[c+1]-p[a+1])*h;return true;}
    }
    return false;
  };
  const shore=(x,z)=>{
    bank.x=bank.z=0;
    if(!wet.size||!wet.has(key(x,z))&&!wet.has(key(x-7,z-7))&&!wet.has(key(x-7,z+7))&&!wet.has(key(x+7,z-7))&&!wet.has(key(x+7,z+7)))return Infinity;
    let dry=0;
    for(const r of [.4,1,1.8,2.8,4,5.4,7]) {
      let n=0;
      for(let k=0;k<12;k++) {
        const c=Math.cos(k*.5236),s=Math.sin(k*.5236);
        if(pond(x+r*c,z+r*s)) {bank.x+=c;bank.z+=s;n++;}
      }
      if(n) {
        const l=Math.hypot(bank.x,bank.z)||1,c=bank.x/l,s=bank.z/l;
        let a=dry,b=r;
        for(let k=0;k<5;k++) {const m=(a+b)/2;if(pond(x+m*c,z+m*s))b=m;else a=m;}
        return Math.max(.02,b);
      }
      dry=r;
    }
    return Infinity;
  };
  const height=(x,z)=>{
    const cell=cells.get(key(x,z));
    if(!cell)return;
    for(let i=cell.length-2;i>=0;i-=2){
      const j=cell[i],{p,ix,layer}=layers[cell[i+1]];
      const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
      const u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2];
      const det=u*t-v*s,dx=x-p[a],dz=z-p[a+2];
      const w=dx*(t/det)-dz*(s/det),h=dz*(u/det)-dx*(v/det);
      if(w>=0&&h>=0&&w+h<=1){
        if(layer!==0)return;
        const q=p[b+1]-p[a+1],r=p[c+1]-p[a+1];
        lie.x=(q*t-r*v)/det;lie.z=(r*u-q*s)/det;
        return p[a+1]+q*w+r*h;
      }
    }
  };
  const kind=(x,z)=>{
    const cell=cells.get(key(x,z));
    if(cell)for(let i=cell.length-2;i>=0;i-=2){
      const j=cell[i],{p,ix,layer,firm}=layers[cell[i+1]];
      const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
      const u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2];
      const det=u*t-v*s,dx=x-p[a],dz=z-p[a+2],w=(dx*t-dz*s)/det,h=(dz*u-dx*v)/det;
      if(w>=0&&h>=0&&w+h<=1)return layer===2&&firm?3:layer;
    }
    return 3;
  };
  return {height,shore,kind};
}

const random=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

function turfPatch(blades,radius,mat) {
  const p=[],n=[],colors=[],limb=[],index=[],rand=random(77123);
  p.push(0,.02,0);n.push(0,1,0);colors.push(1,1,1);limb.push(0,0,0,0);
  for(let k=0;k<6;k++) {
    const a=k*Math.PI/3;
    p.push(0,.003+.006*(k%2),0);n.push(.1*Math.cos(a),.99,.1*Math.sin(a));colors.push(1,1,1);limb.push(mat*Math.cos(a),mat*Math.sin(a),0,0);
    index.push(0,1+(k+1)%6,1+k);
  }
  const total=blades.reduce((s,b)=>s+b.count,0);
  let j=0;
  for(const {count,bent,length,width,tilt,light} of blades)for(let q=0;q<count;q++,j++) {
    const ring=(j*7)%total,a=ring*2.39996+.7,r=radius*Math.sqrt((ring+.5)/total),x=r*Math.cos(a),z=r*Math.sin(a);
    const turn=rand()*Math.PI*2,c=Math.cos(turn),s=Math.sin(turn),lean=tilt[0]+(tilt[1]-tilt[0])*rand();
    const L=length*(.74+.52*rand()),h=L*Math.cos(lean),out=L*Math.sin(lean),w=width*(.8+.4*rand())/2;
    const warm=.9+.2*rand(),cool=.75+.45*rand(),tone=light*(.84+.32*rand()),base=p.length/3;
    const profile=bent?[[0,0,.9,.62],[h*.72,out*.36,1,1.3],[h,out,0,1.85]]:[[0,0,1,.62],[h,out,0,1.9]];
    for(const [y,reach,wide,glow] of profile)for(const side of wide?[-1,1]:[0]) {
      p.push(c*reach,y,s*reach);
      limb.push(x,z,-s*w*(side||.001)*(wide||1),c*w*(side||.001)*(wide||1));
      n.push(c*.1+s*side*.12,.98,s*.1-c*side*.12);
      colors.push(glow*tone*warm,glow*tone,glow*tone*cool);
    }
    index.push(base,base+1,base+2);
    if(bent)index.push(base+1,base+3,base+2,base+2,base+3,base+4);
  }
  return pack(p,n,colors,limb,index);
}

function pack(p,n,colors,limb,index) {
  const geo=new T.BufferGeometry();
  for(const [name,data,size] of [['position',p,3],['color',colors,3],['normal',n,3],['limb',limb,4]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
  geo.setIndex(index);
  return geo;
}

let felt;
function feltMap() {
  if(felt)return felt;
  const size=512,canvas=document.createElement('canvas'),rand=random(90817);
  canvas.width=canvas.height=size;
  const ink=canvas.getContext('2d',{willReadFrequently:true});
  ink.fillStyle='rgb(52,56,46)';ink.fillRect(0,0,size,size);
  const many=6200;
  for(let i=0;i<many;i++) {
    const x=rand()*size,y=rand()*size,turn=rand()*Math.PI*2,l=14+24*rand(),w=1.5+1.5*rand(),c=Math.cos(turn),s=Math.sin(turn),bow=(rand()-.5)*.5;
    const light=(72+92*i/many)*(.8+.4*rand()),warm=.9+.2*rand(),cool=.78+.36*rand();
    ink.fillStyle=`rgb(${light*warm|0},${light|0},${light*cool|0})`;
    for(const u of [0,size,-size])for(const v of [0,size,-size]) {
      const a=x+u,b=y+v;
      if(a<-40||b<-40||a>size+40||b>size+40)continue;
      ink.beginPath();
      ink.moveTo(a-s*w,b+c*w);ink.quadraticCurveTo(a+c*l*.5-s*bow*l,b+s*l*.5+c*bow*l,a+c*l,b+s*l);
      ink.quadraticCurveTo(a+c*l*.5-s*(bow*l-w),b+s*l*.5+c*(bow*l-w),a+s*w,b-c*w);ink.fill();
    }
  }
  const data=ink.getImageData(0,0,size,size).data,sum=[0,0,0];
  for(let i=0;i<data.length;i+=4)for(let k=0;k<3;k++)sum[k]+=data[i+k];
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.colorSpace=T.NoColorSpace;
  return felt={map:{value:map},gain:{value:new T.Vector3(...sum.map(v=>255*size*size/v))}};
}

function weedPatch() {
  const p=[],n=[],colors=[],limb=[],index=[],rand=random(4201);
  const tri=(kind,tint,...points)=>{
    for(const [x,y,z,glow=1] of points) {
      index.push(p.length/3);
      p.push(x,y,z);n.push(x*.6,.95,z*.6);limb.push(kind,0,0,0);
      colors.push(tint[0]*glow,tint[1]*glow,tint[2]*glow);
    }
  };
  for(let k=0;k<7;k++) {
    const a=k*2.4,r=.018+.115*Math.sqrt((k+.3)/7),x=r*Math.cos(a),z=r*Math.sin(a),y=.026+.016*rand(),turn=rand()*6.28;
    for(let m=0;m<3;m++) {
      const q=turn+m*2.094,c=Math.cos(q),s=Math.sin(q),w=.0105,f=.9+.3*rand();
      tri(1,[.078,.165,.052],[x,y,z,.7],[x+c*.014-s*w,y+.003,z+s*.014+c*w,f],[x+c*.014+s*w,y+.003,z+s*.014-c*w,f*1.12]);
      tri(1,[.078,.165,.052],[x+c*.014-s*w,y+.003,z+s*.014+c*w,f],[x+c*.027,y,z+s*.027,f],[x+c*.014+s*w,y+.003,z+s*.014-c*w,f*1.12]);
    }
  }
  const puff=(kind,x,z,y,r,tint,under)=>{
    for(let k=0;k<5;k++) {
      const a=k*1.2566,b=a+1.2566;
      tri(kind,tint,[x,y+r*.8,z,1.1],[x+r*Math.cos(b),y,z+r*Math.sin(b),under],[x+r*Math.cos(a),y,z+r*Math.sin(a),under]);
    }
  };
  for(const [x,z,y] of [[.05,-.035,.062],[-.065,.03,.054]]) {
    puff(1,x,z,y,.0095,[.56,.55,.45],.62);
    tri(1,[.07,.12,.04],[x-.0016,0,z],[x+.0016,0,z],[x,y,z]);
  }
  for(let k=0;k<7;k++) {
    const a=k*.8976+.2*rand(),c=Math.cos(a),s=Math.sin(a),l=.075+.035*rand();
    tri(2,[.07,.15,.032],[0,.006,0,.6],[c*l*.6-s*.011,.02,s*l*.6+c*.011],[c*l,.008,s*l,1.25]);
    tri(2,[.07,.15,.032],[0,.006,0,.6],[c*l,.008,s*l,1.25],[c*l*.6+s*.011,.02,s*l*.6-c*.011]);
  }
  puff(2,.012,.008,.074,.0165,[.66,.47,.012],.8);
  tri(2,[.1,.13,.05],[.0095,0,.008],[.0145,0,.008],[.012,.076,.008]);
  for(let k=0;k<5;k++) {
    const a=k*1.35,c=Math.cos(a),s=Math.sin(a),h=.13+.07*rand(),o=.02+.045*rand(),x=c*.012,z=s*.012,q=[x+c*o,h,z+s*o];
    tri(3,[.27,.22,.095],[x-s*.0017,0,z+c*.0017,.55],[x+s*.0017,0,z-c*.0017,.55],q);
    tri(3,[.3,.235,.11],[q[0]-c*.008-s*.0042,h-.022,q[2]-s*.008+c*.0042],[q[0]-c*.008+s*.0042,h-.022,q[2]-s*.008-c*.0042],[q[0]+c*.006,h+.016,q[2]+s*.006,1.15]);
  }
  return pack(p,n,colors,limb,index);
}

const lattice=(i,j)=>{const h=Math.imul(i,374761393)+Math.imul(j,668265263),k=Math.imul(h^h>>>13,1274126177);return((k^k>>>16)>>>0)/4294967296;};
function noise(x,z) {
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
  return (lattice(i,j)*(1-a)+lattice(i+1,j)*a)*(1-b)+(lattice(i,j+1)*(1-a)+lattice(i+1,j+1)*a)*b;
}

const WIDE=TILE/2,RANKS=COUNT/TILE**2;
let classes;
function sortPoints() {
  if(classes)return classes;
  const bytes=Uint8Array.from(atob(POINTS),c=>c.charCodeAt(0)),lists=Array.from({length:WIDE*WIDE},()=>({rank:[],x:[],z:[]}));
  for(let k=0;k<COUNT;k++) {
    const a=bytes[k*3],b=bytes[k*3+1],c=bytes[k*3+2],x=(a|(b&15)<<8)*TILE/4096,z=(b>>4|c<<4)*TILE/4096,i=Math.floor(x/2),j=Math.floor(z/2);
    const list=lists[i*WIDE+j];
    list.rank.push(k);list.x.push(x-i*2);list.z.push(z-j*2);
  }
  return classes=lists;
}
const below=(list,count,limit)=>{let a=0,b=count;while(a<b){const m=a+b>>1;if(list[m]<limit)a=m+1;else b=m;}return a;};

let pitches;
export function pitchAt(x,z) {
  if(!pitches) {
    pitches=new Map();
    for(const field of FIELDS) {
      const r=field[1];
      let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;
      for(let i=0;i<r.length;i+=2) {a=Math.min(a,r[i]);c=Math.max(c,r[i]);b=Math.min(b,r[i+1]);d=Math.max(d,r[i+1]);}
      for(let i=Math.floor(a/32);i<=Math.floor(c/32);i++)for(let j=Math.floor(b/32);j<=Math.floor(d/32);j++) {
        const id=i*65536+j;
        if(!pitches.has(id))pitches.set(id,[]);
        pitches.get(id).push(field);
      }
    }
  }
  const list=pitches.get(Math.floor(x/32)*65536+Math.floor(z/32));
  if(list)for(const [turf,r] of list) {
    let inside=false;
    for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if(r[i+1]>z!==r[j+1]>z&&x<(r[j]-r[i])*(z-r[i+1])/(r[j+1]-r[i+1])+r[i])inside=!inside;
    if(inside)return turf?1:2;
  }
  return 0;
}

export const lawnUniforms=()=>({lawnSky:SURF_U.uSkyGlow,lawnMineral:SURF_U.uMineral,lawnAO:SURF_U.uAO,lawnBounce:SURF_U.uIrradiance,
  lawnBox:SURF_U.uAOBox,lawnNight:SURF_U.uNight,lawnGain:SURF_U.uLampGain,lawnFlat:SURF_U.uLampFlat});

export const lawnPaint=shift=>`vec2 city=root.xz${shift?'+'+shift:''},drift=textureLod(lawnMineral,mat2(.0043,.0031,-.0031,.0043)*city,0.).rg-.5;
      float broad=textureLod(lawnMineral,city*.036+.34+drift*.15,0.).r;
      vec2 mineralAt=vec2(city.x*.793-city.y*.609,root.y+dot(city,vec2(.181,.247)));
      float mottle=textureLod(lawnMineral,mat2(.21,-.16,.16,.21)*city+mineralAt*.064,0.).r-.5;
      float dry=smoothstep(.56,.81,broad+.21*mottle);
      vColor.rgb=mix(vColor.rgb,vColor.rgb*vec3(1.68,1.2,.76),dry)*(1.+.82*mottle);
      vec2 mapAt=(city-lawnBox.xy)/lawnBox.zw,margin=min(mapAt,1.-mapAt)*lawnBox.zw;
      float within=smoothstep(0.,5.,min(margin.x,margin.y));
      vec2 occlusion=mix(vec2(1.,0.),textureLod(lawnAO,mapAt,0.).rg,within);
      vec3 bounce=textureLod(lawnBounce,mapAt,0.).rgb;
      vLawn=vec4(mix(vec3(1.),mix(bounce,vec3(dot(bounce,vec3(.21,.72,.07))),.25)*1.5,within),mix(.36,1.,occlusion.r));
      vLawnLamp=occlusion.g;
    `;

export const lawnShade=(source,colour)=>'uniform float lawnSky,lawnNight,lawnGain,lawnFlat;varying vec4 vLawn;varying float vLawnLamp;\n'+source
      .replace('#include <color_fragment>',`#include <color_fragment>
        ${colour}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float lamp=vLawnLamp*lawnNight;
        totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.55,.62,.9)*lawnSky+vec3(1.,.68,.34)*lamp*1.55*lawnGain)+vec3(1.,.66,.32)*lamp*lawnFlat;`)
      .replace('#include <aomap_fragment>',`#include <aomap_fragment>
        #ifdef USE_ENVMAP
          reflectedLight.indirectDiffuse*=mix(vec3(1.),vLawn.rgb,.45)*vLawn.a;
        #else
        reflectedLight.indirectDiffuse*=vLawn.rgb*vLawn.a;
        #endif
        reflectedLight.indirectSpecular*=mix(.4,1.,vLawn.a);
        reflectedLight.directDiffuse*=mix(.37,1.,vLawn.a);`);

const FULL=.84;
const SIZES={matrix:16,color:3,turf:4,bank:4};
function grower(near,breeze,weeds,room) {
  const walker={value:new T.Vector2()},grown={value:0},spread={value:1},rim={value:200};
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{breeze,walker,grown,spread,rim,...lawnUniforms(),lawnFelt:feltMap().map,lawnFeltGain:feltMap().gain});
    shader.vertexShader=`uniform float breeze,grown,spread,rim;uniform vec2 walker;uniform sampler2D lawnMineral,lawnAO,lawnBounce;uniform vec4 lawnBox;
      attribute vec4 turf,limb;attribute vec4 bank;varying vec4 vLawn;varying float vLawnLamp;varying vec3 vFelt;
      `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec4 root=modelMatrix*vec4(instanceMatrix[3].xyz,1.);
      float d=distance(walker,instanceMatrix[3].xz);
      float last=min(turf.x,rim*(.62+.38*fract(sin(dot(root.xz,vec2(12.9,78.2)))*437.5)));
      float keep=grown*(1.-smoothstep(last*.68,last,d/spread));
      ${weeds?'keep*=step(abs(limb.x-bank.x),.5);':`
      float pool=length(bank.xy),eye=max(.3,cameraPosition.y-root.y),past=pool>0.?dot((root.xz-cameraPosition.xz)*mat2(modelMatrix[0].xz,modelMatrix[2].xz),bank.xy)/eye:0.;
      keep*=step(past,1.)*step(abs(limb.z)+abs(limb.w),1e-7)+(1.-step(abs(limb.z)+abs(limb.w),1e-7))*(1.-smoothstep(.86,1.,past));`}
      float wide=clamp(d/(spread*${(near*FULL).toFixed(2)}),1.,${room.toFixed(2)});
      ${weeds?'transformed.xz=position.xz*keep;transformed.y*=keep;':`
      float flat_=step(abs(limb.z)+abs(limb.w),1e-7),hold=mix(keep,grown*smoothstep(0.,.14,keep),flat_),way=length(turf.zw);
      vec2 out_=way>0.?turf.zw/way:vec2(0.),q=limb.xy*wide;
      float fray=flat_*.028*fract(sin(dot(limb.xy,vec2(91.7,47.3))+dot(root.xz,vec2(12.9,78.2)))*437.5);
      q-=out_*max(0.,dot(q,out_)-abs(turf.y)-fray);
      if(turf.y<0.)q*=min(1.,-turf.y/max(length(q),1e-4));
      q*=mix(1.,hold,flat_);
      if(pool>0.) {
        vec2 wet=bank.xy/pool,pull=vec2(dot(instanceMatrix[0].xz,wet),dot(instanceMatrix[2].xz,wet));
        float drop=fract(bank.w),grade=1.+drop/eye;
        q-=pull*max(0.,(past-1.)*drop/pool+dot(q,pull)*grade)/grade;
      }
      transformed.xz=position.xz*keep+q+limb.zw*(wide*keep)+out_*(max(0.,way-1.)*position.y*keep);
      transformed.y*=hold*mix(1.+d*.012,min(wide,2.4)*mix(.22,1.,smoothstep(.1,.9,keep)),flat_);
      vec2 shift=(modelMatrix*instanceMatrix*vec4(q.x,0.,q.y,0.)).xz;
      vFelt=vec3(fract(root.xz*1.25)+shift*1.25,flat_);
      vColor.rgb*=mix(vec3(1.02,.985,.935),vec3(1.12,1.075,1.03),smoothstep(7.,20.,d));
      vColor.rgb=mix(vColor.rgb*mix(vec3(1.),vec3(1.75,1.12,1.5),floor(bank.w))*bank.z,vColor.rgb,flat_);`}
      float gust=sin(dot(root.xz,vec2(.83,1.5))-breeze*2.17)+.45*sin(dot(root.xz,vec2(-2.9,2.1))-breeze*3.6);
      ${weeds?'':'if(flat_<.5)'}transformed.xz+=vec2(1.,.45)*(transformed.y*transformed.y*1.35*gust);
      ${lawnPaint(weeds?'':'shift')}
    `);
    shader.fragmentShader='varying vec3 vFelt;uniform sampler2D lawnFelt;uniform vec3 lawnFeltGain;\n'+lawnShade(shader.fragmentShader,weeds?'':'if(vFelt.z>.5)diffuseColor.rgb*=texture2D(lawnFelt,vFelt.xy).rgb*lawnFeltGain;')
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;');
  };
  material.customProgramCacheKey=()=>'lawn-turf-'+near+(weeds?'-weeds':'');
  return {material,walker,grown,spread,rim};
}

function field(geometry,material,most,name,radius) {
  const mesh=new T.InstancedMesh(geometry,material,most);
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(most*3),3);
  const turf=new T.InstancedBufferAttribute(new Float32Array(most*4),4),bank=new T.InstancedBufferAttribute(new Float32Array(most*4),4);
  geometry.setAttribute('turf',turf);geometry.setAttribute('bank',bank);
  const parts={matrix:mesh.instanceMatrix,color:mesh.instanceColor,turf,bank};
  for(const b of Object.values(parts))b.setUsage(T.DynamicDrawUsage);
  mesh.name=name;mesh.receiveShadow=true;mesh.count=0;mesh.visible=false;
  mesh.boundingSphere=new T.Sphere(new T.Vector3(),radius);
  return {mesh,parts,send(n) {
    mesh.count=n;
    for(const k in parts) {const b=parts[k];b.clearUpdateRanges();b.addUpdateRange(0,n*b.itemSize);b.needsUpdate=true;}
  }};
}

function store(room) {
  const s={count:0,room,rank:new Uint16Array(room)};
  for(const k in SIZES)s[k]=new Float32Array(room*SIZES[k]);
  return s;
}
function stretch(s) {
  s.room*=2;
  const rank=new Uint16Array(s.room);
  rank.set(s.rank);s.rank=rank;
  for(const k in SIZES) {const a=new Float32Array(s.room*SIZES[k]);a.set(s[k]);s[k]=a;}
}
const copy=(s,parts,n,m)=>{
  for(const k in SIZES)parts[k].array.set(m===s.room?s[k]:s[k].subarray(0,m*SIZES[k]),n*SIZES[k]);
};

export function plantLawns(world,mobile,stream) {
  if(!stream&&!world.group.getObjectByName('parks'))return;
  const {height:sample,shore}=stream||lawnSampler(world),cache=new Map(),spare=[],points=sortPoints();
  const cut=stream?.cut||((px,pz)=>{for(const c of lawnCuts.values())if(c.world===world&&c.inside(px,pz))return true;return false;});
  const near=mobile?6:8,dense=mobile?54:82,rich=mobile?74:96,far=mobile?28:38,most=mobile?17000:42000,weedFar=mobile?11:17,weedMost=mobile?260:900;
  const R=near*Math.sqrt(dense),inner=dense*TILE**2,outer=Math.min(COUNT,rich*TILE**2),EDGE=.58,LUSH=1.3,MAT=.9/.866/Math.sqrt(dense),PATCH=MAT*.92,ROOM=EDGE/MAT;
  const breeze=stream?.time||world.materials.river.uniforms.time;
  const blades=mobile?
    [{count:1,bent:true,length:.082,width:.0118,tilt:[.3,.8],light:1},{count:10,length:.078,width:.0112,tilt:[.25,1],light:1.08},{count:4,length:.064,width:.015,tilt:[.9,1.25],light:.84}]:
    [{count:4,bent:true,length:.08,width:.0084,tilt:[.3,.95],light:1},{count:9,length:.074,width:.0088,tilt:[.25,1.05],light:1.08},{count:4,length:.06,width:.0135,tilt:[.9,1.25],light:.84}];
  const grassy=grower(near,breeze,false,ROOM),weedy=grower(near,breeze,true,ROOM);
  Object.assign(weedy.walker,grassy.walker);
  const turf=field(turfPatch(blades,PATCH,MAT),grassy.material,most,'Meadow grass',far+14),weeds=field(weedPatch(),weedy.material,weedMost,'Meadow weeds',weedFar+6);
  const {mesh}=turf,{walker,grown,spread,rim}=grassy;
  for(const f of [turf,weeds]) {world.group.add(f.mesh);stream?.wire(f.mesh);}
  let eye=null;
  mesh.onBeforeRender=(renderer,scene,camera)=>{if(camera.isPerspectiveCamera)eye=camera;};

  const stale=(x,z,size)=>{
    for(const t of cache.values())if(!(t.i*2+9<x||t.j*2+9<z||t.i*2-7>x+size||t.j*2-7>z+size))t.stale=true;
    lastX=Infinity;
    stream?.changed?.(x,z,size);
  };
  const heroes=stream?heroTurf(world,terrain('common'),stale):null;
  const spot={y:0,mown:false,tint:null};
  function ground(x,z,quick) {
    lie.x=lie.z=0;
    spot.mown=false;spot.tint=null;
    const kind=heroes?heroes.top(x,z):0;
    if(kind===2)return false;
    if(kind===1) {spot.y=heroes.hit.y;spot.mown=heroes.hit.mown;spot.tint=heroes.hit;return true;}
    const y=sample(x,z);
    if(y===undefined||!quick&&lawnCuts.size&&cut(x,z))return false;
    spot.y=y;
    if(stream) {
      const pitch=pitchAt(x,z);
      if(pitch===2)return false;
      spot.mown=pitch===1;
    }
    return true;
  }
  const side={x:0,z:0,tight:false};
  function edge(x,z) {
    let best=Infinity,hits=0;
    side.x=side.z=0;
    for(let k=0;k<8;k++) {
      const c=Math.cos(k*.7854),s=Math.sin(k*.7854);
      let a=0,b=EDGE*.5;
      if(ground(x+c*b,z+s*b)) {a=b;b=EDGE;if(ground(x+c*b,z+s*b))continue;}
      for(let n=0;n<4;n++) {const m=(a+b)/2;if(ground(x+c*m,z+s*m))a=m;else b=m;}
      best=Math.min(best,a);hits+=1/(a+.03);
      side.x+=c/(a+.03);side.z+=s/(a+.03);
    }
    const l=Math.hypot(side.x,side.z)||1;
    side.x/=l;side.z/=l;side.tight=l<hits*.62;
    return best;
  }
  function open(tile) {
    for(let a=0;a<8;a++)for(let b=0;b<8;b++)if(!ground(tile.i*2-.6+a*.4571,tile.j*2-.6+b*.4571))return false;
    return true;
  }
  function put(s,rank,x,y,z,c,sn,h,r,g,b,reach,room,lx,lz,bx,bz,shine,straw) {
    if(s.count===s.room)stretch(s);
    const n=s.count++,m=s.matrix,o=n*16;
    s.rank[n]=rank;
    m[o]=c;m[o+1]=c*lie.x-sn*lie.z;m[o+2]=-sn;m[o+3]=0;
    m[o+4]=0;m[o+5]=h;m[o+6]=0;m[o+7]=0;
    m[o+8]=sn;m[o+9]=sn*lie.x+c*lie.z;m[o+10]=c;m[o+11]=0;
    m[o+12]=x;m[o+13]=y;m[o+14]=z;m[o+15]=1;
    s.color[n*3]=r;s.color[n*3+1]=g;s.color[n*3+2]=b;
    s.turf[n*4]=reach;s.turf[n*4+1]=room;s.turf[n*4+2]=lx;s.turf[n*4+3]=lz;
    s.bank[n*4]=bx;s.bank[n*4+1]=bz;s.bank[n*4+2]=shine;s.bank[n*4+3]=straw;
  }
  const spend={cost:0};
  function grow(tile,need) {
    const {i,j}=tile,list=points[(i&WIDE-1)*WIDE+(j&WIDE-1)];
    if(tile.plain===undefined&&need>12) {
      tile.plain=open(tile);
      tile.wet=shore(i*2+1,j*2+1)<Infinity;
      spend.cost+=12;
    }
    for(;tile.tried<need;tile.tried++) {
      const rank=list.rank[tile.tried],x=i*2+list.x[tile.tried],z=j*2+list.z[tile.tried];
      spend.cost++;
      if(rank>=inner&&tile.plain||!ground(x,z,tile.plain))continue;
      const {y,mown,tint}=spot,tr=tint?tint.r:1,tg=tint?tint.g:1,tb=tint?tint.b:1,gx=lie.x,gz=lie.z;
      const rand=random(Math.imul(i>>2,2654435761|0)^Math.imul(j>>2,139531)^Math.imul(rank+1,40503077));
      rand();
      let gap=Infinity;
      if(!tile.plain) {gap=edge(x,z);spend.cost+=5;}
      let water=Infinity;
      if(tile.wet!==false) {water=shore(x,z);if(water<Infinity)spend.cost+=3;}
      if(stream&&water<Infinity&&x>LAGOON[0]&&z>LAGOON[1]&&x<LAGOON[2]&&z<LAGOON[3]) {
        const room=water-RIM,l=Math.hypot(bank.x,bank.z)||1;
        water=Infinity;
        if(room<.01)continue;
        if(room<gap) {
          const u=bank.x/l,v=bank.z/l;
          side.tight=gap<EDGE&&side.x*u+side.z*v<.5;
          side.x=u;side.z=v;gap=room;
        }
      }
      const close=gap<.3?1-gap/.3:0;
      if(rank>=inner&&!close)continue;
      const ways=close?.68*noise(x*.37+19,z*.37-7)+.32*noise(x*1.9-3,z*1.9+41):.5,worn=close&&!mown&&ways<.34,lush=close&&!mown&&!worn;
      const drift=noise(x*.21,z*.21),fine=noise(x*.9+31,z*.9+17),angle=rand()*Math.PI*2,c=Math.cos(angle),s=Math.sin(angle);
      let h=(.78+.46*rand())*(.8+.42*noise(x*.55-9,z*.55+23)),glow=(.8+.42*rand())*(.86+.28*fine);
      const hue=(drift-.5)*1.5+.5;
      let r=CARPET[0]*(.84+.32*hue),g=CARPET[1]*(.93+.14*hue),b=CARPET[2]*(1.08-.16*hue),straw=rand()<(worn?.42:mown?0:.035)?1:0;
      if(straw)h*=.85;
      if(mown) {h*=.45;glow=.92+.14*rand();}
      r*=tr;g*=tg;b*=tb;
      let reach=R/Math.sqrt((rank+.5)/TILE**2),lean=0,lx=0,lz=0,bx=0,bz=0,sunk=0;
      if(worn) {h*=.62;r*=1+.5*close;g*=1+.16*close;}
      if(lush) {
        h*=1+.95*close*(ways-.05);
        reach*=LUSH;
        lean=close*(.7+1.3*rand());
      }
      if(water<Infinity) {
        const l=Math.hypot(bank.x,bank.z)||1;
        sunk=Math.min(.95,y-bank.y);
        if(sunk>.02) {bx=bank.x/l*sunk/water;bz=bank.z/l*sunk/water;}
        else sunk=0;
        if(water<.5)h*=1.25;
      }
      if(gap<Infinity) {lx=(c*side.x-s*side.z)*(1+lean);lz=(s*side.x+c*side.z)*(1+lean);}
      lie.x=gx;lie.z=gz;
      put(tile.grass,rank,x,y,z,c,s,h,r,g,b,Math.min(reach,far*(.6+.4*rand())),gap<Infinity?(side.tight?-1:1)*Math.max(.001,gap*.94):9,lx,lz,bx,bz,glow,straw+sunk);
    }
  }
  function sow(tile) {
    const list=points[(tile.i&WIDE-1)*WIDE+(tile.j&WIDE-1)],s=tile.weeds=spare.pop()||store(16);
    s.count=0;
    for(let k=below(list.rank,list.rank.length,5600);k<list.rank.length;k++) {
      const x=tile.i*2+list.x[k],z=tile.j*2+list.z[k],rand=random(Math.imul(tile.i>>2,73856093)^Math.imul(tile.j>>2,19349663)^Math.imul(list.rank[k],83492791));
      rand();
      const lot=rand(),clover=noise(x*.27+71,z*.27-33)>.66&&lot<.8,kind=clover?1:lot>.985?2:lot>.968?3:0;
      if(!kind||tile.wet||!ground(x,z)||spot.mown||!tile.plain&&kind<3&&edge(x,z)<.13)continue;
      if(!ground(x,z))continue;
      const a=rand()*Math.PI*2,q=.8+.45*rand(),t=.85+.35*rand(),tone=spot.tint,r=tone?tone.r*t:t,g=tone?tone.g*t:t,b=tone?tone.b*t:t;
      put(s,0,x,spot.y,z,Math.cos(a)*q,Math.sin(a)*q,q,r,g,b,weedFar*(.6+.4*rand()),1,0,0,kind,0,1,0);
      spend.cost++;
    }
  }

  const need=(tile,gap)=>{
    const list=points[(tile.i&WIDE-1)*WIDE+(tile.j&WIDE-1)].rank,boost=tile.plain?1:LUSH;
    return gap<=.1?below(list,list.length,outer):below(list,list.length,Math.min(tile.plain?inner:outer,(R*boost/gap)**2*TILE**2));
  };
  const around=[];
  for(let i=-Math.ceil(far/2)-2;i<=far/2+2;i++)for(let j=-Math.ceil(far/2)-2;j<=far/2+2;j++) {
    const gap=Math.hypot(Math.max(0,Math.abs(i)-1),Math.max(0,Math.abs(j)-1))*2;
    if(gap<far)around.push({i,j,gap});
  }
  around.sort((a,b)=>a.gap-b.gap);

  const sight=()=>({full:true,x:0,y:0,z:0,fx:0,fy:0,fz:0,rx:0,rz:0,ux:0,uy:0,uz:0,wide:0,tall:0});
  const view=sight(),look=sight(),SLACK=.14,slope={sx:0,cx:0,sy:0,cy:0};
  function aim() {
    look.full=!eye||world.group.matrixWorld.elements[2]!==0;
    if(look.full)return;
    const m=eye.matrixWorld.elements,up=Math.tan(eye.fov*Math.PI/360)/(eye.zoom||1);
    look.x=m[12];look.y=m[13];look.z=m[14];
    look.fx=-m[8];look.fy=-m[9];look.fz=-m[10];look.rx=m[0];look.rz=m[2];look.ux=m[4];look.uy=m[5];look.uz=m[6];
    look.wide=Math.atan(up*eye.aspect);look.tall=Math.atan(up);
  }
  const turned=()=>look.full!==view.full||!look.full&&(look.fx*view.fx+look.fy*view.fy+look.fz*view.fz<.9925||(look.x-view.x)**2+(look.z-view.z)**2+(look.y-view.y)**2>1||Math.abs(look.wide-view.wide)>.03||Math.abs(look.tall-view.tall)>.03);
  const seen=(i,j)=>{
    if(view.full)return true;
    const x=i*2+1-view.x,y=floor-view.y,z=j*2+1-view.z,ahead=x*view.fx+y*view.fy+z*view.fz;
    if(Math.abs(x*view.rx+z*view.rz)*slope.cx-ahead*slope.sx>2.6)return false;
    return Math.abs(x*view.ux+y*view.uy+z*view.uz)*slope.cy-ahead*slope.sy<2.6+.07*Math.abs(ahead);
  };

  let floor=0,brink=far*1.7,lastX=Infinity,lastZ=Infinity,cutSeen=0,busy=false,beat=false,rear=0,whole=false;
  function tend(a,cx,cz,gap) {
    const i=cx+a.i,j=cz+a.j,id=i*65536+j;
    let tile=cache.get(id);
    if(!tile) {
      tile={i,j,tried:0,plain:undefined,wet:undefined,stale:false,grass:spare.pop()||store(16),weeds:null};
      tile.grass.count=0;
      cache.set(id,tile);
    }
    const n=need(tile,gap);
    if(!tile.stale&&tile.tried>=n&&(tile.weeds||gap>weedFar))return tile;
    if(spend.cost>=spend.room) {spend.short=true;return tile;}
    if(tile.stale) {
      tile.stale=false;tile.tried=tile.grass.count=0;tile.plain=tile.wet=undefined;
      if(tile.weeds) {spare.push(tile.weeds);tile.weeds=null;}
    }
    grow(tile,n);
    if(!tile.weeds&&gap<=weedFar)sow(tile);
    return tile;
  }
  function gather(cx,cz) {
    const radius=spread.value;
    spend.cost=0;spend.room=whole?Infinity:(radius<.6?700:mobile?1100:1500)*(grown.value>0?1:3);spend.short=false;
    Object.assign(view,look);
    slope.sx=Math.sin(view.wide+SLACK);slope.cx=Math.cos(view.wide+SLACK);slope.sy=Math.sin(view.tall+SLACK);slope.cy=Math.cos(view.tall+SLACK);
    let n=0,w=0,height=0,tiles=0;
    brink=far*1.7;
    for(const a of around) {
      const gap=a.gap/radius;
      if(gap>=far)break;
      if(!seen(cx+a.i,cz+a.j))continue;
      const tile=tend(a,cx,cz,gap),s=tile.grass;
      if(s.count) {
        const limit=gap<=.1?COUNT:(R*(tile.plain?1:LUSH)/gap)**2*TILE**2,wish=below(s.rank,s.count,limit),m=Math.min(most-n,wish);
        if(m<wish)brink=Math.min(brink,Math.max(4,gap-1));
        if(m>0) {copy(s,turf.parts,n,m);height+=s.matrix[13];tiles++;n+=m;}
      }
      if(tile.weeds?.count&&gap<weedFar) {
        const m=Math.min(weedMost-w,tile.weeds.count);
        if(m>0) {copy(tile.weeds,weeds.parts,w,m);w+=m;}
      }
    }
    busy=spend.short;rear=0;
    turf.send(n);weeds.send(w);
    if(n)mesh.boundingSphere.center.set(cx*2+1,height/tiles,cz*2+1);
    weeds.mesh.boundingSphere.center.copy(mesh.boundingSphere.center);
    const r=far/2+5;
    for(const [id,tile] of cache)if(Math.abs(tile.i-cx)>r||Math.abs(tile.j-cz)>r) {
      spare.push(tile.grass);
      if(tile.weeds)spare.push(tile.weeds);
      cache.delete(id);
    }
  }
  function stock(cx,cz) {
    spend.cost=0;spend.room=mobile?400:900;spend.short=false;
    for(;rear<around.length&&!spend.short;rear++) {
      const a=around[rear],gap=a.gap/spread.value;
      if(gap>=far) {rear=around.length;break;}
      tend(a,cx,cz,gap);
      if(spend.short)break;
    }
  }
  return Object.assign((x,z,high,driving)=>{
    if(high) {
      mesh.visible=weeds.mesh.visible=false;grown.value=0;
      if(lastX!==Infinity) {
        lastX=Infinity;
        for(const t of cache.values()) {spare.push(t.grass);if(t.weeds)spare.push(t.weeds);}
        cache.clear();
      }
      return;
    }
    walker.value.set(x,z);
    floor=sample(x,z)??floor;
    heroes?.update(x,z,stream.reach||far);
    const cx=Math.floor(x/2),cz=Math.floor(z/2);
    if(cutSeen!==lawnCuts.size) {
      cutSeen=lawnCuts.size;lastX=Infinity;
      for(const t of cache.values())t.stale=true;
    }
    const speed=driving?Math.abs(driving.car?.vx??18):0;
    const target=speed>9?.48:speed>3?.72:1;
    const prev=spread.value;
    spread.value+=Math.max(-.035,Math.min(.035,target-prev));
    rim.value+=Math.max(-.5,Math.min(.25,brink-rim.value));
    aim();
    if(busy&&(grown.value===0||(beat=!beat))||cx!==lastX||cz!==lastZ||spread.value>prev||prev!==target&&spread.value===target||turned()) {
      lastX=cx;lastZ=cz;gather(cx,cz);
    } else if(rear<around.length)stock(cx,cz);
    if(grown.value>0||!busy)grown.value=Math.min(1,grown.value+.04);
    weedy.walker.value.copy(walker.value);weedy.grown.value=grown.value;weedy.spread.value=spread.value;
    mesh.visible=mesh.count>0&&grown.value>0;
    weeds.mesh.visible=weeds.mesh.count>0&&grown.value>0;
  },{
    grass:(x,z)=>sample(x,z)!==undefined,
    invalidate:stale,
    ground,heroes,cache,cut,
    hurry(v){whole=v;}
  });
}
