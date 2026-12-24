import * as T from 'three';
import {zakimRamp,prepareRamp} from './zakim-ramp.js';
export {prepareRamp};
import {onTod} from './night.js';

// Group by primitive for a handful of instanced draws with per-instance colour.
function primitives(group){
  const parts=new Map(),up=new T.Vector3(0,1,0);
  function add(kind,position,rotation,size,color){
    if(!parts.has(kind))parts.set(kind,[]);
    parts.get(kind).push([new T.Matrix4().compose(position,rotation,size),new T.Color(color)]);
  }
  function beam(a,b,w,d,col,round=false){
    const v=b.clone().sub(a),length=v.length();
    add(round?'cylinder':'beam',a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()),new T.Vector3(w,length,d),col);
  }
  function lathe(kind,x,y,z,r,h,color){
    add(kind,new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(r,h,r),color);
  }
  function finish(){
    for(const [kind,list] of parts){
      let geo;
      if(kind==='beam')geo=new T.BoxGeometry();
      else if(kind==='top'||kind==='gold')geo=new T.SphereGeometry(1,32,12,0,2*Math.PI,0,Math.PI/2);
      else if(kind==='cone')geo=new T.ConeGeometry(1,1,8);
      else geo=new T.CylinderGeometry(1,1,1,kind==='disk'?32:10);
      const mat=new T.MeshStandardMaterial({roughness:kind==='gold'?.31:.71,metalness:kind==='gold'?.62:.07});
      const m=new T.InstancedMesh(geo,mat,list.length);
      list.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,col);});
      m.castShadow=m.receiveShadow=true;group.add(m);
    }
  }
  return {add,beam,lathe,finish};
}

// Dimensions from MassDOT's Big Dig bridge summary and FHWA-HRT-21-058.
// The OSM I-93 axis runs northwest, transverse values positive to the east.
export function zakim(group,world){
  const before=new Set(group.children);
  const {add,beam,finish}=primitives(group);
  const P=(s,t,y)=>new T.Vector3(-.647*s+.7625*t,y,-.7625*s-.647*t);
  const span=745*.3048, half=span/2, south=-half-267*.3048,north=half+420*.3048;
  const deck=14.5,granite=0xd7d6d0,iron=0x414b50,steel=0x77838a,cable=0xd8d6cb;
  const run=(a,b,width,thickness,color)=>beam(P(...a),P(...b),width,thickness,color);
  // Deck frames need a fixed local up, unlike inclined round stays.
  const strip=(u,v,t,y,w,h,col)=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,v-u),new T.MeshStandardMaterial({color:col,roughness:.77}));
    m.position.copy(P((u+v)*.5,t,y));m.rotation.y=.704;m.castShadow=m.receiveShadow=true;group.add(m);
  };
  strip(south,north,5,deck-1.06,183*.3048,2.12,steel);
  strip(south,north,5,deck+.06,55.1,.14,0x44474a);
  const turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.704);
  const mark = (s,t,length,c) => add('beam',P(s,t,deck+.15),turn,new T.Vector3(.17,.025,length),c);
  for(const t of [-20,-2,2,20,24,31.4])mark((north+south)/2,t,north-south,Math.abs(t)===2?0xe6bd68:0xe1ddd0);
  for(const t of [-16.4,-12.8,-9.2,-5.6,5.6,9.2,12.8,16.4,27.7])
    for(let s=south+4;s<north-2;s+=12)mark(s,t,3.3,0xe8e7dd);
  for(let s=south+18;s<north;s+=35)for(const t of [-22.65,32.7]){
    const tip=t-Math.sign(t)*2.2;
    run([s,t,deck+1],[s,t,deck+9],.19,.19,iron);
    run([s,t,deck+9],[s,tip,deck+9.7],.17,.17,iron);
    add('beam',P(s,tip,deck+9.7),turn,new T.Vector3(1.45,.23,.5),steel);
  }
  for(const t of [-22.65,0,22.65,32.7]){
    strip(south,north,t,deck+.56,.47,1.21,granite);
    strip(south,north,t,deck-2.17,.55,1.06,iron);
  }
  for(let s=south;s<north;s+=6.5)run([s,-22.7,deck-2.33],[s,32.74,deck-2.33],.74,.74,iron);
  for(const sign of [-1,1]){
    const s=half*sign,H=sign>0?104.4:94.5,back=sign>0?north:south;
    for(const side of [-1,1]){
      const t=side*20.83;
      const foot=P(s,t,0);
      world.addObstacle([[foot.x-3,foot.z-3],[foot.x+3,foot.z-3],[foot.x+3,foot.z+3],[foot.x-3,foot.z+3]]);
      run([s,t,-1.1],[s,t,deck+3.3],6,6,granite);
      run([s,t,deck+1.35],[s,0,H-37],4.73,4.73,granite);
      for(let j=0;j<16;j++){
        const y=H-37.4+j*1.73;
        beam(P(s,side*1.32,y),P(s-sign*(13+j*6.49),side*21.78,deck+.5),.139,.139,cable,true);
        beam(P(s,side*.66,y),P(s+(back-s)*(.23+j*.048),side*.87,deck+.45),.124,.124,cable,true);
      }
    }
    run([s,0,H-39],[s,0,H-5.2],5.25,5.25,granite);
    const cap=new T.Mesh(new T.ConeGeometry(3.72,5.36,4),new T.MeshStandardMaterial({color:0xe0dacf}));
    cap.position.copy(P(s,0,H-2.59));cap.rotation.y=.704+Math.PI/4;group.add(cap);
    for(let j=0;j<3;j++){
      const u=back+(s-back)*j*.27;
      run([u,-15,-1],[u,-15,deck-2],4,4,granite);
      run([u,15,-1],[u,15,deck-2],4,4,granite);
      run([u,-19,deck-3.8],[u,19,deck-3.8],3,3,granite);
    }
  }
  finish();
  // The cables are lit blue at night (js/night.js): the instanced round parts of this bridge are the stays.
  let uid=(zakim.uid=(zakim.uid||0)+1);
  for(const m of group.children)if(!before.has(m)&&m.isInstancedMesh&&m.geometry.type==='CylinderGeometry'){
    m.material.emissive.setRGB(.01,.22,1);
    onTod('zakim-cables-'+uid,cur=>{m.material.emissiveIntensity=5*cur.night;});
  }
  zakimRamp(group,world);
}
export function preparePark(data){
  if(!data.monuments['Massachusetts State House'])return;
  const dome=data.buildings.find(r=>r[7]&&r[0]===32&&r[2]===5);
  if(!dome)return;
  const [x,z]=dome[8];
  data.stateDome=dome;
  data.buildings=data.buildings.filter(r=>r!==dome&&!(r[7]&&r[0]===40&&r[2]===4&&
    Math.hypot(r[8][0]-x,r[8][1]-z)<10));
}
export function stateFront(group,x,y,z,solid){
  const {add,beam,lathe,finish}=primitives(group);
  const stone=0xd1bea0,trim=0xf0e2c4;
  const P=(along,h,front)=>new T.Vector3(x+.981*along+.192*front,y+h,z-.192*along+.981*front);
  lathe('disk',x,y+23.71,z,8.41,8.12,stone);
  lathe('disk',x,y+27.88,z,8.87,.7,trim);
  lathe('gold',x,y+28.13,z,8.48,7.55,0xf0ae31);
  lathe('disk',x,y+36.77,z,1.43,3.85,trim);
  lathe('gold',x,y+38.65,z,1.79,1.88,0xecac2d);
  lathe('cylinder',x,y+40.74,z,.16,1.2,0xcf9936);
  for(let j=0;j<18;j++){
    const a=j*Math.PI/9,px=x+8.32*Math.cos(a),pz=z+8.32*Math.sin(a);
    lathe('cylinder',px,y+24.65,pz,.3,5.87,trim);
  }
  const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(.192,.981));
  function slab(u,h,d,w,height,depth,color){
    add('beam',P(u,h,d),rot,new T.Vector3(w,height,depth),color);
  }
  const window=(u,h,d,w,H)=>{
    slab(u,h,d,w+.33,H+.31,.21,trim);
    slab(u,h,d+.13,w,H,.09,0x283440);
    slab(u,h,d+.2,.064,H,.08,stone);
    for(const k of [-1,0,1])slab(u,h+H*k/4,d+.2,w,.064,.08,stone);
    slab(u,h-H/2-.15,d+.21,w+.61,.21,.48,trim);
    slab(u,h+H/2+.19,d+.14,w+.48,.26,.35,stone);
  };
  // Beacon Street elevation. Build the raised terrace down past grade so
  // it also intersects the sloped ground in the adjoining Beacon Hill tile.
  slab(0,1.53,14,53,6,8,stone);
  slab(0,4.52,14,53.7,.48,8.7,trim);
  slab(0,2.04,19,21,4.87,5.4,stone);
  slab(0,4.47,19,21.4,.46,5.82,trim);
  for(let j=0;j<25;j++)slab(0,4.55-j*.18,22+j*.34,17,.37,.5,j%2?stone:0xd7c6aa);
  solid([[-10.5,10],[10.5,10],[10.5,22],[8.5,30.6],[-8.5,30.6],[-10.5,22]].map(([u,d])=>{
    const q=P(u,0,d);return [q.x,q.z];
  }));
  slab(0,12.05,10,52.45,14.65,1.65,0xa35f4c);
  slab(-.72,11.88,15.18,30.72,14.77,.94,0x974e3f);
  for(const h of [5,12,18.25,19.35])slab(0,h,10.81,53,.4,1.41,trim);
  for(let i=-7;i<=7;i++){
    const u=i*3.44;
    const d=Math.abs(i)<=4?15.69:11;
    window(u,15.13,d,1.54,2.56);
    if(Math.abs(i)>1)window(u,8.65,d,1.64,3.76);
    else{
      slab(u,7.37,d,2.36,5.3,.63,trim);
      slab(u,7.24,d+.32,1.98,5.03,.17,0x392721);
    }
    if(Math.abs(i)>3)window(u,2.25,18.12,1.55,1.88);
  }
  for(let i=0;i<6;i++){
    const u=(i-2.5)*3.39;
    beam(P(u,4.5,19.84),P(u,18.85,19.84),.63,.63,trim,true);
    for(const h of [4.94,18.38])slab(u,h,19.84,1.67,.5,1.67,trim);
    for(const h of [5.28,18.02])beam(P(u,h-.15,19.84),P(u,h+.15,19.84),.81,.81,stone,true);
  }
  slab(0,19,15.53,20.2,1.4,10.9,trim);
  slab(0,19.75,15.53,21.26,.34,11.28,stone);
  const face=new T.BufferGeometry().setFromPoints([P(-10.52,19.7,20.82),P(10.52,19.7,20.82),P(0,24.77,20.82)]);
  face.computeVertexNormals();
  const pediment=new T.Mesh(face,new T.MeshStandardMaterial({color:stone,side:T.DoubleSide}));
  pediment.receiveShadow=pediment.castShadow=true;group.add(pediment);
  for(const sign of [-1,1]){
    beam(P(sign*10.7,19.66,21.08),P(0,24.94,21.08),.61,.61,trim);
    const u=sign*39.4;
    slab(u,7.44,8,26.2,15.2,4.2,0xddd4c5);
    for(const h of [1.3,5.5,10.2,14.9])slab(u,h,10,26.6,.41,1.26,trim);
    for(let i=-3;i<=3;i++)for(const h of [3,7.8,12.43])window(u+i*3.4,h,10.18,1.5,2.41);
  }
  finish();
}
export function parkland(group,world,data,elevation){
  const {add,beam,lathe,finish}=primitives(group);
  const stone=0xd1bea0,trim=0xf0e2c4,copper=0x4f7469;
  const band=data.monuments['Parkman Bandstand'];
  if(band){
    const x=band[0]+.21,z=band[1]-3.96,y=elevation(x,z);
    lathe('disk',x,y+.39,z,4.55,.79,stone);
    lathe('disk',x,y+.91,z,4.28,.3,trim);
    lathe('disk',x,y+5.71,z,5,.55,trim);
    lathe('cone',x,y+6.88,z,5.34,1.94,copper);
    lathe('disk',x,y+7.88,z,1.19,.49,stone);
    lathe('top',x,y+8.1,z,1.22,.83,copper);
    const ring=[];
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,px=x+3.94*Math.sin(a),pz=z+3.94*Math.cos(a);
      ring.push([px,pz]);
      lathe('cylinder',px,y+3.27,pz,.19,4.5,trim);
      for(const h of [1.17,5.25])lathe('cylinder',px,y+h,pz,.29,.26,stone);
    }
    world.addObstacle(ring);
  }
  finish();
  const dome=data.stateDome;
  if(dome){
    const x=dome[8][0]+4.15,z=dome[8][1]+6.19;
    stateFront(group,x,elevation(x,z),z,ring=>world.addObstacle(ring));
  }
}
