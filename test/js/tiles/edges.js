import * as T from 'three';
import { applySurface, SURF, SURF_U } from '../surfaces.js';
import { eyeUniform } from '../dissolve.js';
import { CHUNK, CELL } from './edges-build.js';
import { LAYERS, SILT } from './road-wear.js';
import { lawnCuts } from '../lawns.js';
import { spare } from '../squeeze.js';

const SIDE=CHUNK/CELL, WEAR=128, OPEN=1;
const linear=hex=>new T.Color(hex);

function ribbonMaterial(far) {
  const mat=applySurface(T,new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),SURF.GRAVEL),base=mat.onBeforeCompile;
  const mine={uFar:{value:far},uEye:eyeUniform,uPath:{value:linear(0xa68c68)},uPort:{value:linear(0x555557)},uTurf:{value:linear(0x435a2c)},uWalk:{value:linear(0x7a4535)}};
  mat.onBeforeCompile=function(sh,r) {
    base.call(this,sh,r);
    Object.assign(sh.uniforms,mine);
    const swap=(a,b)=>{if(!sh.fragmentShader.includes(a)) throw Error('Edge shader lost '+a);sh.fragmentShader=sh.fragmentShader.replace(a,b);};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 edge;varying vec3 vEdge;')
      .replace('#include <project_vertex>',`#include <project_vertex>
        vEdge=edge;
        float sink=edge.y>1.5&&edge.y<2.5||edge.y>3.5?0.:min(.034,.012+.03*abs(edge.x));
        gl_Position.z+=projectionMatrix[3][2]*sink/max(.5,cameraPosition.y-position.y)*-1.;`);
    swap('#include <common>','#include <common>\nvarying vec3 vEdge;uniform float uFar;uniform vec4 uEye;uniform vec3 uPath,uPort,uTurf,uWalk;');
    swap('int k = 10;',`
        float away=length(vec3(vSWorld.x-uEye.x,uEye.y,vSWorld.z-uEye.z));
        if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<smoothstep(uFar*.72,uFar,away)) discard;
        int kind=int(vEdge.y+.5);
        vec2 ew=vSWorld.xz;
        float ea=texture2D(uMineral,ew*.083).r-.5,eb=texture2D(uMineral,ew*.47+.3).r-.5,ec=texture2D(uMineral,ew*2.3+.7).r-.5;
        vec2 ef=texture2D(uMineral,ew*3.1).rg-.5;
        float hold=1.-smoothstep(.2,.42,abs(vEdge.x));
        float eFoot=max(length(vec2(dFdx(vEdge.x),dFdy(vEdge.x))),.0005);
        float eD=vEdge.x+hold*(.13*ea+.13*eb+.09*ec)*(kind==3?.35:1.);
        sLoose=smoothstep(-max(vEdge.z,.3),-.12,vEdge.x+.3*hold*(ea+eb))*(kind==2||kind==4?0.:1.);
        sRut=kind==0?exp(-pow((vEdge.x+.56+.3*ea)/.13,2.))*smoothstep(-.02,.16,ea+.6*eb)*smoothstep(.75,1.08,vEdge.z):0.;
        int k=eD>0.||kind==2||kind==4?9:kind==1?6:kind==3?5:10;`);
    swap('vec3 c = diffuseColor.rgb;','vec3 c = k==9?uTurf:k==6?uPort:k==5?uWalk:uPath;');
    swap('    c *= 1.0 - 0.36 * wet;',`
      if(kind==2) {
        float run=vEdge.z,cut=run/1.83+.5*sin(floor(run/1.83)*7.1)*.16,slot=fract(cut);
        float joint=1.-smoothstep(.006,.012+eFoot,min(slot,1.-slot)*1.83);
        float tone=sHash(vec2(floor(cut),3.7));
        float face=smoothstep(.35,.36,vEdge.x),calm=1.-face*(1.-smoothstep(.37,.40,vEdge.x));
        vec3 rock=vec3(.265,.255,.23)*(.78+.34*tone)*(1.+1.5*grain*(1.-face)+.5*mottle);
        rock*=mix(vec3(.34,.37,.3),vec3(1.),smoothstep(-.02,.05,vEdge.x+.05*eb));
        rock=mix(rock,vec3(.10,.115,.06),.55*smoothstep(.02,.2,ea+.5*eb));
        rock*=1.-.6*joint;
        vec3 dirt=vec3(.088,.062,.038)*(1.+1.2*grain);
        rock*=1.-.45*smoothstep(.358,.37,vEdge.x);
        float back=smoothstep(.37,.395,vEdge.x-.05*max(0.,ec));
        c=mix(rock,mix(dirt,c,smoothstep(.43,.53,vEdge.x+.3*eb)),back);
        sRough=mix(.62,.95,back);wet=.1*(1.-back);sSlope*=calm;sHeight=0.;
      } else if(kind==4) {
        vec3 mud=vec3(.062,.048,.031)*(1.+1.3*grain+.6*mottle);
        float up=smoothstep(.08,.42,vEdge.x+.5*eb+.3*ea);
        c=mix(mud,c,up);
        sRough=mix(.5,sRough,up);
      } else {
        float near=1.-smoothstep(.012,.07,eFoot);
        float worn=smoothstep(-.17,.2,ea*1.3+.35*eb);
        float wide=(kind==3?.05:.045)+(kind==3?.12:.2)*worn*worn;
        float soil=smoothstep(-.10-.07*worn,-.005,eD)*(1.-smoothstep(wide*.55,wide*1.35+eFoot,eD+.11*ef.x+.07*ef.y*near));
        if(kind==3) soil*=step(0.,eD)+.5*smoothstep(-.05,0.,eD);
        vec3 loam=mix(vec3(.082,.056,.034),vec3(.15,.108,.066),smoothstep(-.2,.25,eb+ec*.6))*(1.+1.5*grain+.6*mottle);
        float crumb=smoothstep(.13,.24,ef.x+.55*ef.y)*near;
        loam=mix(loam,c*1.15,(eD<0.?.7:.28)*crumb);
        float scuff=smoothstep(-.42,-.08,eD)*(1.-step(0.,eD));
        c*=1.-scuff*(kind==3?.1:.2)*(.45+ea+eb);
        c=mix(c,loam,soil*(.94-.12*smoothstep(-.1,.2,ec)));
        float lip=exp(-pow((eD-.012)/(.014+eFoot),2.))*(.014/(.014+eFoot));
        c*=1.-.5*lip;
        float thin=(1.-smoothstep(wide,wide+.26,eD))*step(0.,eD);
        c=mix(c,c*vec3(1.32,1.07,.78),.55*thin*(1.-soil));
        sRough=mix(sRough,.97,soil);
        sHeight+=.007*soil*(ec+ef.x*.6)*near;
        sSlope*=1.+.7*soil;
        wet*=1.-.6*soil;
      }
    c *= 1.0 - 0.36 * wet;`);
  };
  mat.customProgramCacheKey=()=>'boston-path-edge';
  return Object.assign(mat,{depthWrite:true,stencilWrite:true,stencilRef:0,stencilFuncMask:OPEN,stencilWriteMask:0,stencilFunc:T.EqualStencilFunc});
}

function wearMaterial(far,phone) {
  return new T.ShaderMaterial({
    uniforms:{uAtlas:{value:null},uFar:{value:far},uEye:eyeUniform,uMineral:SURF_U.uMineral,uShared:SURF_U.uShared,uWetness:SURF_U.uWetness,uSun:{value:new T.Vector3(0,1,0)},uTexel:{value:phone?3/128:3/256}},
    vertexShader:`attribute vec2 cell,wear;attribute vec3 lane;varying vec2 vCell,vWear;varying vec3 vAt,vLane;
      void main(){vCell=cell;vLane=lane;vWear=wear;vAt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`precision highp sampler2DArray;
      uniform sampler2DArray uAtlas;uniform sampler2D uMineral;uniform mat3 uShared;uniform vec4 uEye;uniform float uFar,uWetness,uTexel;uniform vec3 uSun;
      varying vec2 vCell,vWear;varying vec3 vAt,vLane;
      float cover(float d,float w,float f){return clamp((w-d)/f+.5,0.,1.)*min(1.,2.*w/f);}
      void main(){
        float away=length(vec3(vAt.x-uEye.x,uEye.y,vAt.z-uEye.z)),shown=1.-smoothstep(uFar*.5,uFar,away);
        if(shown<=0.) discard;
        vec2 p=(uShared*vec3(vAt.xz,1.)).xy;
        vec2 foot=vec2(length(vec2(dFdx(vAt.x),dFdx(vAt.z))),length(vec2(dFdy(vAt.x),dFdy(vAt.z))));
        float f=max(.0015,sqrt(foot.x*foot.y)),layer=floor(vWear.x+.5);
        vec3 a=texture2D(uMineral,vAt.xz*.61).rgb-.5,b=texture2D(uMineral,vAt.xz*2.7+.37).rgb-.5;
        float close=1.-smoothstep(.01,.06,f);
        vec3 m=vec3(1.);
        vec3 look=normalize(cameraPosition-vAt);
        float graze=pow(1.-clamp(look.y,0.,1.),5.),shine=max(0.,normalize(look+uSun).y)*step(.02,uSun.y);
        float swing=texture2D(uMineral,vAt.xz*.047+.13).r-.5,blot=texture2D(uMineral,vAt.xz*.19+.71).r-.5;
        float side=(fract(vLane.x)-.5)*vLane.y+.3*swing;
        float track=exp(-pow((abs(side)-.78)/.27,2.))*(.75+1.1*blot),oil=exp(-pow(side/.25,2.))*(.7+1.5*blot+.8*a.x);
        m*=1.+vLane.z*(.36*track-.3*max(0.,oil));
        m*=1.+vLane.z*track*.5*pow(shine,60.);
        if(layer>${SILT-1}.5){
          float d=vCell.x*.9,s=texture2D(uMineral,vec2(vCell.y*.037+vWear.y,.5)).r-.5;
          float bank=(1.-smoothstep(.14,.34+.9*max(0.,s+.08),d+.28*a.x+.1*b.r))*(.45+.55*smoothstep(-.12,.12,a.x+.6*s));
          float spec=smoothstep(.1,.24,b.g)*close;
          m*=mix(vec3(1.),vec3(2.15,1.8,1.34)*(1.+.5*b.r+.6*a.x),bank);
          m*=1.+bank*(.8*spec-.4*smoothstep(.1,.24,-b.g)*close);
          m*=1.-.3*(1.-smoothstep(.14,.2,d))*(1.-.4*spec);
        } else if(layer>-.5) {
          vec4 t=texture(uAtlas,vec3(vCell,layer));
          vec2 rub=vec2(a.x,b.x);
          float crack=t.r*.25,seal=t.g*.25+rub.x*.035+rub.y*.014,cut=(t.b-.5)*.5+rub.x*.018+rub.y*.008;
          vec2 X=dFdx(vAt.xz),Y=dFdy(vAt.xz);
          float det=X.x*Y.y-X.y*Y.x,cx=dFdx(crack),cy=dFdy(crack);
          vec2 up=abs(det)<1e-9?vec2(0.):vec2(cx*Y.y-cy*X.y,cy*X.x-cx*Y.x)/det;
          up/=max(1.,length(up));
          float live=step(t.r,.92)*smoothstep(.01,.1,t.a);
          float w=mix(.0016,.0085,t.a)*(1.+1.5*a.x),we=max(w,max(.5*uTexel,.85*f)),frayed=crack+(.0045*b.x+.003*b.g)*close;
          float split=(1.-smoothstep(we*.45,we*1.35,frayed))*min(1.,1.25*w/we)*live;
          float lip=exp(-pow((crack-we-.011)/.011,2.))*live*t.a*close;
          float dust=(1.-smoothstep(we,.055+.05*a.x,crack))*live*t.a;
          float tar=(1.-smoothstep(.043-.5*f,.054+.6*f,seal))*step(t.g,.9);
          float inner=1.-smoothstep(-.5*f,.5*f+.004,cut);
          float seam=cover(abs(cut+.012),.017+.014*a.y,f);
          float tone=vWear.y<.68?mix(.56,.74,vWear.y/.68):mix(1.18,1.34,(vWear.y-.68)/.32);
          vec3 fill=vec3(tone)*(1.+.34*b.g*close+.22*a.x)*mix(vec3(1.02,1.,.96),vec3(.97,1.,1.04),vWear.y);
          fill*=1.+(vWear.y<.68?.55*pow(shine,90.)+.16*graze:.15*pow(shine,30.));
          m=mix(m,fill*mix(vec3(1.),m,.5),inner);
          m*=1.-seam*mix(.5,.3,vWear.y)*(t.b<.02||t.b>.98?0.:1.);
          m*=mix(vec3(1.),vec3(.84,.80,.74),.75*dust);
          m*=1.+lip*(.2+.55*dot(up,uSun.xz));
          m*=1.-.76*split;
          m*=mix(vec3(1.),vec3(.40,.40,.43)*(1.+.22*b.g*close)*(1.+2.4*pow(shine,140.))+graze*.3,tar*.92);
          ${phone?'':`float bead=clamp((.046-seal)/.05,0.,1.)*tar;m*=1.+.35*(dFdx(bead)-dFdy(bead))*close;`}
        }
        vec3 grain=vec3(p.x,vAt.y,p.y);
        vec2 world=vec2(grain.x*.793-grain.z*.609,grain.y+dot(grain.xz,vec2(.181,.247)));
        float mottle=texture2D(uMineral,mat2(.21,-.16,.16,.21)*p+world*.064).r-.5;
        float drift=texture2D(uMineral,mat2(.0043,.0031,-.0031,.0043)*p).r-.5;
        float rain=smoothstep(.52,.75,texture2D(uMineral,p*.036+.34+drift*vec2(.15,.09)).r+mottle*.45);
        float pool=smoothstep(.10,.58,clamp(uWetness*(.23+1.61*rain),0.,1.));
        m=mix(vec3(1.),m,shown*(1.-.35*pool));
        if(max(abs(m.r-1.),abs(m.b-1.))<.012) discard;
        gl_FragColor=vec4(m,1.);
      }`,
    toneMapped:false,fog:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3,
    blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,
    stencilWrite:true,stencilRef:WEAR,stencilFuncMask:WEAR,stencilWriteMask:WEAR,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp
  });
}

function pool(material,verts,corners,layout,order,name) {
  const g=new T.BufferGeometry();
  for(const [key,size,Type,norm] of layout) g.setAttribute(key,new T.BufferAttribute(new Type(verts*size),size,norm).setUsage(T.DynamicDrawUsage));
  g.setIndex(new T.BufferAttribute(new Uint32Array(corners),1).setUsage(T.DynamicDrawUsage));
  g.boundingSphere=new T.Sphere(new T.Vector3(),1e6);
  g.setDrawRange(0,0);
  const mesh=new T.Mesh(g,material),arrays=layout.map(([key])=>g.attributes[key]);
  mesh.name=name;mesh.renderOrder=order;mesh.frustumCulled=false;mesh.visible=false;
  mesh.matrixAutoUpdate=false;
  function pack(list,part) {
    let v=0,n=0,lost=0;
    for(const c of list) {
      const src=c[part];
      if(!src.index.length) continue;
      if(v+src.count>verts||n+src.index.length>corners) {lost++;continue;}
      for(let i=0;i<arrays.length;i++) arrays[i].array.set(src.attributes[i],v*arrays[i].itemSize);
      const I=g.index.array,J=src.index;
      for(let i=0;i<J.length;i++) I[n+i]=J[i]+v;
      v+=src.count;n+=J.length;
    }
    for(const a of arrays) {a.clearUpdateRanges();a.addUpdateRange(0,v*a.itemSize);a.needsUpdate=v>0;}
    g.index.clearUpdateRanges();g.index.addUpdateRange(0,n);g.index.needsUpdate=n>0;
    g.setDrawRange(0,n);
    mesh.visible=n>0;
    return lost;
  }
  return {mesh,pack};
}

const pebble=()=>{
  const pos=[],nor=[],col=[],ring=[[1,.05],[.86,.55]],at=(k,i)=>{
    if(k===2) return [.04,.86,-.05];
    const a=(i%6)/6*Math.PI*2+k*.5,r=ring[k][0]*(1+.13*Math.sin(2*a+.6)+.07*Math.cos(3*a));
    return [r*Math.cos(a),ring[k][1]+.05*Math.sin(a*2),r*Math.sin(a)];
  };
  const put=(k,i)=>{
    const p=at(k,i),l=Math.hypot(p[0],p[1]*1.35+.1,p[2]),s=k===0?.5:1;
    pos.push(...p);nor.push(p[0]/l,(p[1]*1.35+.1)/l,p[2]/l);col.push(s,s,s);
  };
  for(let i=0;i<6;i++) {
    put(0,i);put(1,i);put(0,i+1);
    put(1,i);put(1,i+1);put(0,i+1);
    put(1,i);put(2,0);put(1,i+1);
  }
  return [pos,nor,col];
};
const leafShape=()=>{
  const q=[[0,0,0],[.3,.1,.34],[-.3,.1,.34],[.2,.1,.72],[-.2,.1,.72],[0,.05,1],[0,.02,.42]],f=[[0,6,1],[0,2,6],[1,6,3],[2,4,6],[3,6,5],[4,5,6]],pos=[],nor=[],col=[];
  for(const t of f) for(const i of t) {const v=q[i];pos.push(...v);nor.push(-v[0]*.9,.92,0);const s=i===6||i===0?.72:1;col.push(s,s,s);}
  return [pos,nor,col];
};

function scatter(shape,most,name,leafy) {
  const g=new T.InstancedBufferGeometry(),[pos,nor,col]=shape();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const attrs=[['place',4],['form',4],['tint',3]].map(([key,size])=>{const a=new T.InstancedBufferAttribute(new Float32Array(most*size),size).setUsage(T.DynamicDrawUsage);g.setAttribute(key,a);return a;});
  g.instanceCount=0;
  g.boundingSphere=new T.Sphere(new T.Vector3(),1e6);
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:leafy?.86:1,side:leafy?T.DoubleSide:T.FrontSide});
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uEye=eyeUniform;sh.uniforms.uSkyGlow=SURF_U.uSkyGlow;
    sh.vertexShader='attribute vec4 place,form;attribute vec3 tint;uniform vec4 uEye;\n'+sh.vertexShader
      .replace('#include <beginnormal_vertex>',`float cy=cos(form.x),sy=sin(form.x);${leafy?'float cp=cos(form.y),sp=sin(form.y);':''}
        vec3 objectNormal=normal;
        ${leafy?'objectNormal.yz=vec2(objectNormal.y*cp-objectNormal.z*sp,objectNormal.y*sp+objectNormal.z*cp);':'objectNormal=normalize(objectNormal/form.yzw);'}
        objectNormal.xz=vec2(objectNormal.x*cy+objectNormal.z*sy,objectNormal.z*cy-objectNormal.x*sy);`)
      .replace('#include <begin_vertex>',`float away=length(vec3(place.x-uEye.x,uEye.y*.7,place.z-uEye.z));
        float grown=1.-smoothstep(place.w*.7,place.w,away);
        vec3 transformed=position*${leafy?'vec3(form.z*form.w*1.6,form.z,form.z)':'form.yzw'}*grown;
        ${leafy?'transformed.yz=vec2(transformed.y*cp+transformed.z*sp,transformed.z*cp-transformed.y*sp);':''}
        transformed.xz=vec2(transformed.x*cy+transformed.z*sy,transformed.z*cy-transformed.x*sy);
        transformed+=place.xyz;
        transformed.y-=.01*(1.-grown);`)
      .replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb*=tint;');
    sh.fragmentShader='uniform float uSkyGlow;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.46,.54,.78)*uSkyGlow;');
    if(leafy) sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;');
  };
  mat.customProgramCacheKey=()=>'boston-litter-'+name;
  const mesh=new T.Mesh(g,mat);
  mesh.name=name;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.visible=false;mesh.matrixAutoUpdate=false;
  function gather(list,part,x,z,radius) {
    let n=0;
    const paved=[...lawnCuts.values()].filter(c=>c.paved);
    for(const c of list) {
      if(x+radius<c.x0||z+radius<c.z0||x-radius>c.x0+CHUNK||z-radius>c.z0+CHUNK) continue;
      const src=c[part],i0=Math.max(0,Math.floor((x-radius-c.x0)/CELL)),i1=Math.min(SIDE-1,Math.floor((x+radius-c.x0)/CELL));
      const j0=Math.max(0,Math.floor((z-radius-c.z0)/CELL)),j1=Math.min(SIDE-1,Math.floor((z+radius-c.z0)/CELL));
      for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) {
        const k=j*SIDE+i;
        for(let s=src.start[k];s<src.start[k+1]&&n<most;s++) {
          const dx=src.place[4*s]-x,dz=src.place[4*s+2]-z,r=src.place[4*s+3]+3;
          if(dx*dx+dz*dz>r*r||paved.some(c=>c.inside(src.place[4*s],src.place[4*s+2]))) continue;
          for(let m=0;m<4;m++) {attrs[0].array[4*n+m]=src.place[4*s+m];attrs[1].array[4*n+m]=src.form[4*s+m];}
          for(let m=0;m<3;m++) attrs[2].array[3*n+m]=src.tint[3*s+m];
          n++;
        }
      }
    }
    for(const a of attrs) {a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=n>0;}
    g.instanceCount=n;
    mesh.visible=n>0;
  }
  return {mesh,gather,get full(){return g.instanceCount>=most;}};
}

export function createEdges(group,world,road,mobile,light,furniture) {
  const far=mobile?90:165,ahead=far+50,reach=mobile?13:20,chunks=new Map(),sent=new Map(),asked=new Set();
  const ribbon=pool(ribbonMaterial(far),mobile?26000:90000,mobile?90000:330000,[['position',3,Float32Array,false],['normal',4,Int8Array,true],['edge',3,Float32Array,false]],-1.8,'path edges');
  const wear=pool(wearMaterial(mobile?75:120,mobile),mobile?60000:150000,mobile?96000:240000,[['position',3,Float32Array,false],['cell',2,Float32Array,false],['wear',2,Float32Array,false],['lane',3,Float32Array,false]],-.95,'road wear');
  const stones=scatter(pebble,mobile?1300:5200,'grit and twigs',false),leaves=scatter(leafShape,mobile?1500:5000,'leaves and weeds',true);
  ribbon.mesh.receiveShadow=true;
  wear.mesh.material.uniforms.uSun.value=light.dir;
  const meshes=[ribbon.mesh,wear.mesh,stones.mesh,leaves.mesh];
  for(const m of meshes) {light.wire(m);group.add(m);}
  const junction=new Map(world.pieces.map(p=>[p,[.5,.5]]));
  for(const j of world.junctions) for(const e of j.list) {const t=junction.get(e.pc);if(t) t[e.atStart?0:1]=Math.max(.5,e.t);}
  const pieces=world.pieces.map(p=>({line:p.line,w:p.w,type:p.type,oneway:!!p.oneway,lanes:p.lanes||0,service:!!p.service,bridge:!!p.bridge,t0:junction.get(p)[0],t1:junction.get(p)[1]}));
  const spots=list=>(list||[]).map(h=>[h.x,h.z,h.rot||0]);
  const stats={chunks:0,asked:0,worst:0,total:0,packs:0,packWorst:0,lost:0,ready:false,failed:null};
  let worker=null,fresh=false,stale=true,turn=0,lastX=Infinity,lastZ=Infinity,version=-1,planX=Infinity,planZ=Infinity,soon=Infinity,onReady=()=>{};
  const shown=[],queue=[];
  function fail(e) {stats.failed=String(e?.message||e);console.warn('Path edges stopped',stats.failed);worker?.terminate();worker=null;}
  try {
    worker=new Worker(new URL('./edges-worker.js',import.meta.url),{type:'module'});
    worker.onerror=e=>{e.preventDefault();fail(e);};
    worker.onmessage=({data})=>{
      if(data.atlas) {
        const size=mobile?128:256,t=new T.DataArrayTexture(data.atlas,size,size,LAYERS);
        t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=mobile?2:8;t.needsUpdate=true;
        wear.mesh.material.uniforms.uAtlas.value=spare(t,mobile);
        stats.ready=true;
        return;
      }
      asked.delete(data.key);
      stats.total+=data.ms;stats.worst=Math.max(stats.worst,data.ms);stats.asked++;
      chunks.set(data.key,data);
      stats.chunks=chunks.size;
      stale=true;
      onReady(data.x0,data.z0,CHUNK);
    };
    worker.postMessage({init:{mobile,texels:mobile?128:256,pieces,holes:spots(furniture?.holes),drains:spots(furniture?.drains)}});
  } catch(e) {fail(e);}

  const copy=g=>({p:g.attributes.position.array.slice(),I:g.index.array.slice(),port:!!g.userData.port});
  const gone=(box,x,z)=>Math.hypot(Math.max(box.x0-x,0,x-box.x0-CHUNK),Math.max(box.z0-z,0,z-box.z0-CHUNK));
  function send(id) {
    const t=road.active.get(id);
    if(!t) return !road.files[id];
    if(t.fade<1) {soon=performance.now()+250;return false;}
    if(sent.get(id)===t) return true;
    const turf=t.turf.map(list=>list.map(copy)),trees=[],move=[];
    for(const p of t.items) if(p.tint) trees.push(p.x,p.z);
    for(const list of turf) for(const g of list) move.push(g.p.buffer,g.I.buffer);
    worker.postMessage({add:id,turf,trees:Float32Array.from(trees)},move);
    sent.set(id,t);
    return 2;
  }
  function plan(x,z) {
    planX=x;planZ=z;version=road.version;soon=Infinity;
    for(const id of sent.keys()) if(!road.active.has(id)) {sent.delete(id);worker.postMessage({drop:id});}
    for(const [key,c] of chunks) if(gone(c,x,z)>ahead+40) {chunks.delete(key);stale=true;}
    queue.length=0;
    const r=Math.ceil(ahead/CHUNK),cx=Math.floor(x/CHUNK),cz=Math.floor(z/CHUNK);
    for(let i=cx-r;i<=cx+r;i++) for(let j=cz-r;j<=cz+r;j++) {
      const key=i+'_'+j;
      if(chunks.has(key)||asked.has(key)) continue;
      const d=gone({x0:i*CHUNK,z0:j*CHUNK},x,z);
      if(d<ahead) queue.push([d,i,j,key]);
    }
    queue.sort((a,b)=>b[0]-a[0]);
  }
  function ask() {
    let room=asked.size<4?2:0;
    while(room>0&&queue.length&&asked.size<4) {
      const [,i,j,key]=queue[queue.length-1];
      let whole=true,copied=false;
      for(let a=Math.floor((i*CHUNK-6)/road.size);a<=Math.floor((i*CHUNK+CHUNK+6)/road.size)&&!copied;a++) for(let b=Math.floor((j*CHUNK-6)/road.size);b<=Math.floor((j*CHUNK+CHUNK+6)/road.size);b++) {
        const got=send(a+'_'+b);
        if(!got) whole=false;
        if(got===2) {copied=true;break;}
      }
      if(copied) return;
      queue.pop();
      if(!whole) continue;
      asked.add(key);
      worker.postMessage({chunk:[i,j]});
      room--;
    }
  }
  function update(camera,above) {
    if(!worker||!stats.ready) return;
    const {x,z}=camera.position;
    if(version!==road.version||(x-planX)**2+(z-planZ)**2>144||performance.now()>soon) plan(x,z);
    ask();
    if(stale||(x-lastX)**2+(z-lastZ)**2>100) {
      if(!fresh) {
        lastX=x;lastZ=z;stale=false;
        let same=0,n=0;
        for(const c of chunks.values()) if(gone(c,x,z)<far+12) {n++;if(shown.includes(c)) same++;}
        if(n!==same||n!==shown.length) {
          shown.length=0;
          for(const c of chunks.values()) if(gone(c,x,z)<far+12) shown.push(c);
          shown.sort((a,b)=>gone(a,x,z)-gone(b,x,z));
          fresh=true;turn=0;
        }
      }
    }
    if(fresh) {
      const from=performance.now();
      stats.lost=(turn?stats.lost:0)+(turn?wear:ribbon).pack(shown,turn?'wear':'ribbon');
      if(++turn===2) {fresh=false;stats.packs++;gx=Infinity;}
      stats.packWorst=Math.max(stats.packWorst,performance.now()-from);
    } else {
      const high=above>reach*1.3,ax=Math.floor(x/1.5),az=Math.floor(z/1.5);
      if(high) {if(gx!==Infinity||stones.mesh.visible) {stones.mesh.visible=leaves.mesh.visible=false;gx=Infinity;}}
      else if(ax!==gx||az!==gz) {
        gx=ax;gz=az;
        stones.gather(shown,'solids',x,z,reach+2);
        leaves.gather(shown,'leaves',x,z,reach+2);
      }
    }
  }
  let gx=Infinity,gz=Infinity;
  const spot={d:0,y:0};
  function measure(x,z) {
    const c=chunks.get(Math.floor(x/CHUNK)+'_'+Math.floor(z/CHUNK));
    if(!c) return null;
    const {seg,start,list}=c.near,k=Math.min(SIDE-1,Math.floor((z-c.z0)/CELL))*SIDE+Math.min(SIDE-1,Math.floor((x-c.x0)/CELL));
    let best=Infinity,hit=null;
    for(let i=start[k];i<start[k+1];i++) {
      const o=8*list[i],ax=seg[o],az=seg[o+1],ux=seg[o+2]-ax,uz=seg[o+3]-az,L=ux*ux+uz*uz||1;
      const t=Math.max(0,Math.min(1,((x-ax)*ux+(z-az)*uz)/L)),dx=x-ax-ux*t,dz=z-az-uz*t,q=dx*dx+dz*dz;
      if(q>=best) continue;
      const d=(dx*uz-dz*ux)/Math.sqrt(L);
      if(d>0?q>seg[o+6]**2:q>seg[o+7]**2) continue;
      best=q;hit=spot;
      spot.d=d<0?-Math.sqrt(q):Math.sqrt(q);
      spot.y=seg[o+4]+(seg[o+5]-seg[o+4])*t;
    }
    return hit;
  }
  const bare=(x,z)=>{const s=measure(x,z);return !!s&&s.d<.05+.07*Math.sin(x*3.1+Math.cos(z*2.3))**2;};
  const turf=(x,z)=>{const s=measure(x,z);return s&&s.d>.1?s.y:undefined;};
  return {update,measure,bare,turf,stats,meshes,chunks,set onReady(f){onReady=f;},get settled(){return !worker||stats.ready&&!queue.length&&!asked.size&&!fresh&&!stale&&soon===Infinity;}};
}
