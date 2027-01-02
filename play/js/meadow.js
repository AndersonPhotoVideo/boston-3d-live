import * as T from '../vendor/three.module.min.js';
import { lawnPaint,lawnShade,lawnUniforms,lawnCuts,lawnSampler,pitchAt } from './lawns.js';

const SLICE=8;
const YOUNG=.6,BIN=12,KINDS=8,WIDE=64,DEEP=32;
const CARPET=[.0561,.1022,.0252];
const random=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

let picture;
function tufts() {
  if(picture)return picture;
  const canvas=document.createElement('canvas'),rand=random(41177);
  canvas.width=WIDE*KINDS;canvas.height=DEEP;
  const ink=canvas.getContext('2d',{willReadFrequently:true});
  for(let k=0;k<KINDS;k++) {
    const many=4+Math.floor(3*rand());
    for(let n=0;n<many;n++) {
      const t=(n+.5)/many*2-1,x=WIDE*(k+.5+t*.36+(rand()-.5)*.08),h=DEEP*(.98-.42*t*t)*(.62+.38*rand()),lean=(t*.5+(rand()-.5)*.6)*h*.55,w=6+4*rand();
      const tone=.78+.44*rand(),warm=1+.14*rand(),cool=.78+.3*rand(),paint=v=>`rgb(${Math.min(255,v*tone*warm)|0},${Math.min(255,v*tone)|0},${Math.min(255,v*tone*cool)|0})`;
      const g=ink.createLinearGradient(0,DEEP,0,DEEP-h);
      g.addColorStop(0,paint(74));g.addColorStop(.5,paint(118));g.addColorStop(1,paint(215));
      ink.fillStyle=g;
      ink.beginPath();ink.moveTo(x-w/2,DEEP);ink.quadraticCurveTo(x+lean*.3-w/2,DEEP-h*.6,x+lean,DEEP-h);ink.quadraticCurveTo(x+lean*.3+w/2,DEEP-h*.6,x+w/2,DEEP);ink.fill();
    }
  }
  const px=ink.getImageData(0,0,canvas.width,DEEP).data;
  let sum=0,many=0;
  for(let i=0;i<px.length;i+=4)if(px[i+3]>128) {sum+=px[i+1];many++;}
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=4;map.colorSpace=T.NoColorSpace;map.premultiplyAlpha=true;
  return picture={map:{value:map},gain:{value:255*many/sum}};
}

function look(breeze) {
  const near={value:20},far={value:100},grown={value:0};
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,depthWrite:false});
  const {map,gain}=tufts();
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,lawnUniforms(),{breeze,meadowNear:near,meadowFar:far,grown,clumpMap:map,clumpGain:gain});
    shader.vertexShader=`uniform float breeze,meadowNear,meadowFar,grown;uniform sampler2D lawnMineral,lawnAO,lawnBounce;uniform vec4 lawnBox;
      attribute vec4 seat,lay;varying vec4 vLawn;varying float vLawnLamp;varying vec3 vClump;
      `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec2 away=seat.xz-(vec4(cameraPosition,1.)*modelMatrix).xz;
      float d=length(away),roll=fract(lay.w),last=min(lay.z,meadowFar*(.8+.2*roll));
      vec2 side=vec2(-away.y,away.x)/max(d,.01);
      float keep=grown*smoothstep(meadowNear*(.72+.3*roll),meadowNear*(1.05+.3*roll),d)*(1.-smoothstep(last*.7,last,d));
      float grow=1.+.010*d,tall=seat.w*.62*floor(lay.w)*.01*grow*keep;
      vec2 shift=side*(position.x*seat.w*grow);
      vec3 transformed=vec3(seat.x+shift.x,seat.y+dot(shift,lay.xy)+position.y*tall-.012,seat.z+shift.y);
      if(keep<=0.)transformed=vec3(0.,-1e4,0.);
      vClump=vec3((floor(roll*${KINDS}.)+.5+position.x*.94)/${KINDS}.,position.y,smoothstep(30.,80.,d));
      vec4 root=modelMatrix*vec4(seat.xyz,1.);
      ${lawnPaint('(modelMatrix*vec4(shift.x,0.,shift.y,0.)).xz')}
      `);
    shader.fragmentShader='varying vec3 vClump;uniform sampler2D clumpMap;uniform float clumpGain;\n'+lawnShade(shader.fragmentShader,`
      vec4 clump=texture2D(clumpMap,vClump.xy);
      if(clump.a<.4)discard;
      diffuseColor.rgb*=mix(clump.rgb/clump.a*clumpGain,vec3(1.04),.6*vClump.z);`);
  };
  material.customProgramCacheKey=()=>'lawn-meadow';
  return {material,near,far,grown};
}

export function createMeadow(world,road,lawns,mobile,light) {
  const FAR=mobile?95:135,DENSE=mobile?6.4:7.4,START=mobile?15:21,SOFT=1/1.9,MOST=mobile?9000:18000,size=road.size;
  const {material,near,far,grown}=look(light.time);
  far.value=FAR;
  const card=new T.BufferGeometry();
  card.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));
  card.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));
  card.setAttribute('color',new T.Float32BufferAttribute(new Array(12).fill(1),3));
  card.setIndex([0,1,2,0,2,3]);
  const mesh=new T.InstancedMesh(card,material,MOST);
  const unit=new T.Matrix4();
  for(let i=0;i<MOST;i++)mesh.setMatrixAt(i,unit);
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(MOST*3),3);
  const parts={seat:new T.InstancedBufferAttribute(new Float32Array(MOST*4),4),lay:new T.InstancedBufferAttribute(new Float32Array(MOST*4),4),color:mesh.instanceColor};
  card.setAttribute('seat',parts.seat);card.setAttribute('lay',parts.lay);
  for(const a of Object.values(parts))a.setUsage(T.DynamicDrawUsage);
  mesh.name='Far grass';mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;
  world.group.add(mesh);light.wire(mesh);

  const fields=new WeakMap(),bins=new Map(),hit={y:0,sx:0,sz:0,r:1,g:1,b:1,mown:false};
  const tileAt=(x,z)=>road.active.get(Math.floor(x/size)+'_'+Math.floor(z/size));
  function sampler(tile) {
    let f=fields.get(tile);
    if(!f) {
      const groups=[[],[],[],[]];
      tile.turf.forEach((list,i)=>groups[i].push(...list));
      fields.set(tile,f=lawnSampler({},groups));
    }
    return f;
  }
  let spent=0;
  function ground(x,z) {
    spent++;
    const top=lawns.heroes?.top(x,z)||0;
    if(top===2)return false;
    if(top===1) {const h=lawns.heroes.hit;hit.y=h.y;hit.r=h.r;hit.g=h.g;hit.b=h.b;hit.mown=h.mown;return true;}
    const tile=tileAt(x,z);
    if(!tile)return false;
    const y=sampler(tile).height(x,z);
    if(y===undefined||lawnCuts.size&&lawns.cut(x,z))return false;
    const pitch=pitchAt(x,z);
    if(pitch===2)return false;
    hit.y=y;hit.r=hit.g=hit.b=1;hit.mown=pitch===1;
    return true;
  }
  const roomy=(x,z)=>ground(x+.24,z)&&ground(x-.24,z)&&ground(x,z+.24)&&ground(x,z-.24);
  const reachOf=n=>START*Math.pow((n+.5)/(DENSE*BIN*BIN),-SOFT);
  const wish=gap=>gap<START?Math.ceil(DENSE*BIN*BIN):Math.ceil(DENSE*BIN*BIN*Math.pow(gap/START,-1/SOFT));
  function open(bin) {
    for(let a=0;a<6;a++)for(let b=0;b<6;b++)if(!ground(bin.x-.4+a*2.56,bin.z-.4+b*2.56))return false;
    return true;
  }
  function grow(bin,need) {
    if(bin.plain===undefined)bin.plain=open(bin);
    for(;bin.tried<need&&spent<budget&&performance.now()<until;bin.tried++) {
      const n=bin.tried,rand=random(Math.imul(bin.i,73856093)^Math.imul(bin.j,19349663)^Math.imul(n+1,83492791));
      rand();
      const x=bin.x+BIN*((bin.a+(n+1)*.7548776662)%1),z=bin.z+BIN*((bin.b+(n+1)*.5698402910)%1);
      if(!ground(x,z))continue;
      const {y,r,g,b,mown}=hit;
      if(!bin.plain&&!roomy(x,z))continue;
      let sx=0,sz=0;
      if(ground(x+.15,z))sx=(hit.y-y)/.15;
      if(ground(x,z+.15))sz=(hit.y-y)/.15;
      if(Math.abs(sx)>.8||Math.abs(sz)>.8)continue;
      const tone=(.8+.34*rand())*(rand()<.1?1.34:1);
      bin.seat.push(x,y,z,.13+.1*rand());
      bin.lay.push(sx,sz,Math.min(reachOf(n),FAR*1.3),Math.floor((mown?52:84)+(mown?10:46)*rand())+rand()*.999);
      bin.color.push(CARPET[0]*r*tone*(.94+.12*rand()),CARPET[1]*g*tone,CARPET[2]*b*tone*(.9+.2*rand()));
      bin.rank.push(n);bin.born.push(clock);
    }
  }
  const ring=[],wide=Math.ceil(FAR/BIN)+1;
  for(let i=-wide;i<=wide;i++)for(let j=-wide;j<=wide;j++) {
    const gap=Math.hypot(Math.max(0,Math.abs(i)-1),Math.max(0,Math.abs(j)-1))*BIN;
    if(gap<FAR)ring.push({i,j,gap});
  }
  ring.sort((a,b)=>a.gap-b.gap);
  const last={x:Infinity,z:Infinity,fx:0,fz:0,version:-1,near:0};
  let budget=0,until=0,busy=true,edge=FAR,clock=0,whole=false;
  function gather(x,z,fx,fz,cos) {
    const ci=Math.floor(x/BIN),cj=Math.floor(z/BIN);
    const inside=Math.max(0,near.value*.72-2.2)**2;
    let n=0;
    spent=0;budget=whole?Infinity:mobile?900:1100;until=whole?Infinity:performance.now()+SLICE;busy=false;edge=FAR;
    for(const q of ring) {
      const i=ci+q.i,j=cj+q.j,id=i*65536+j;
      let bin=bins.get(id);
      const bx=i*BIN,bz=j*BIN,tile=tileAt(bx+BIN/2,bz+BIN/2);
      if(bin&&bin.tile!==tile) {bins.delete(id);bin=null;}
      if(!tile)continue;
      if(!bin) {
        const rand=random(Math.imul(i,374761393)^Math.imul(j,668265263));
        rand();
        bins.set(id,bin={i,j,x:bx,z:bz,a:rand(),b:rand(),tile,plain:undefined,tried:0,seat:[],lay:[],color:[],rank:[],born:[]});
      }
      const dx=bx+BIN/2-x,dz=bz+BIN/2-z,gap=Math.max(0,Math.hypot(dx,dz)-BIN*.72),need=wish(gap);
      if(bin.tried<need) {if(spent<budget&&performance.now()<until)grow(bin,need);if(bin.tried<need)busy=true;}
      if(gap>FAR||dx*fx+dz*fz<(gap+BIN*.72)*cos-BIN*1.1)continue;
      let m=0;
      while(m<bin.rank.length&&bin.rank[m]<need)m++;
      if(!m)continue;
      const S=parts.seat.array,L=parts.lay.array,C=parts.color.array,{seat,lay,color,born}=bin;
      for(let k=0;k<m;k++) {
        const ax=seat[k*4]-x,az=seat[k*4+2]-z,d=ax*ax+az*az,to=lay[k*4+2]+4;
        if(d<inside||d>to*to)continue;
        if(n===MOST) {edge=Math.min(edge,gap);break;}
        for(let c=0;c<4;c++) {S[n*4+c]=seat[k*4+c];L[n*4+c]=lay[k*4+c];}
        for(let c=0;c<3;c++)C[n*3+c]=color[k*3+c];
        const age=clock-born[k];
        if(age<YOUNG) {const t=age/YOUNG;S[n*4+3]*=t*t*(3-2*t);busy=true;}
        n++;
      }
    }
    for(const a of Object.values(parts)) {a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true;}
    mesh.count=n;
    if(bins.size>ring.length*1.6)for(const [id,bin] of bins)if(Math.abs(bin.i-ci)>wide+2||Math.abs(bin.j-cj)>wide+2)bins.delete(id);
  }
  function stale(x,z,span) {
    for(const [id,bin] of bins)if(bin.x<x+span+2&&bin.x+BIN>x-2&&bin.z<z+span+2&&bin.z+BIN>z-2)bins.delete(id);
    last.x=Infinity;
  }
  function update(camera,above,reach) {
    if(above>26) {
      if(mesh.visible) {mesh.visible=false;mesh.count=0;grown.value=0;last.x=Infinity;}
      return;
    }
    clock=performance.now()/1000;
    const m=camera.matrixWorld.elements,x=m[12],z=m[14],l=Math.hypot(m[8],m[10])||1,fx=-m[8]/l,fz=-m[10]/l;
    near.value+=Math.max(-.5,Math.min(.5,reach-near.value));
    if(busy||last.version!==road.version||(x-last.x)**2+(z-last.z)**2>4||fx*last.fx+fz*last.fz<.992) {
      last.x=x;last.z=z;last.fx=fx;last.fz=fz;last.version=road.version;
      gather(x,z,fx,fz,Math.cos(Math.min(1.5,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+.2)));
    }
    far.value+=Math.max(-2,Math.min(.5,edge-far.value));
    grown.value=Math.min(1,grown.value+.03)*Math.min(1,Math.max(0,(26-above)/10));
    mesh.visible=mesh.count>0;
  }
  return {update,stale,mesh,bins,near,far,hurry(v){whole=v;}};
}
