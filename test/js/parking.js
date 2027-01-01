import { parkingKit, HEADS } from './parking-kit.js';
import { KINDS } from './life/traffic-cars.js';
import { onTod } from './night.js';
import { sparse } from './sight.js';
import { applySurface, SURF } from './surfaces.js';

export const loadParking=()=>fetch('data/parking.json').then(r=>r.ok?r.json():null).catch(()=>null);
const TILE=40,dir=r=>[Math.sin(r),Math.cos(r)];

function lineSkin(T) {
  const m=new T.MeshStandardMaterial({color:'#c9c8c0',roughness:.86,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-10});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vGround;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGround=(instanceMatrix*vec4(position,1.)).xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec2 vGround;
      float chipH(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float chipN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(chipH(i),chipH(i+vec2(1.,0.)),f.x),mix(chipH(i+vec2(0.,1.)),chipH(i+vec2(1.)),f.x),f.y);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      float far=clamp(length(fwidth(vGround))*14.,0.,1.),worn=mix(chipN(vGround*22.)*.6+chipN(vGround*61.)*.4,.5,far),age=chipN(vGround*.33);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.056,.058),smoothstep(.50,.66,worn*.72+age*.34)*.85);`);
  };
  return m;
}
function glowSkin(T,gain) {
  return new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-14,uniforms:{uGain:gain},
    vertexShader:`varying vec2 vUv;varying float vHalo;void main(){vHalo=position.y;vUv=position.xz;vec4 at=instanceMatrix*vec4(0.,0.,0.,1.),p;
      if(vHalo<.5)p=modelViewMatrix*(at+vec4(position.x*11.,.03,position.z*11.,0.));
      else{p=modelViewMatrix*(at+vec4(0.,7.28,0.,0.));p.xy+=position.xz*1.5;p.z+=.3;}
      gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform float uGain;varying vec2 vUv;varying float vHalo;void main(){float d=length(vUv),e=clamp(1.-d,0.,1.);float g=vHalo<.5?.15*e*e*(3.-2.*e)*(1./(1.+d*d*3.)):exp(-d*d*16.)*.9+exp(-d*d*4.)*.10*e;gl_FragColor=vec4(vec3(1.,.90,.74)*g*uGain,1.);
      #include <colorspace_fragment>
    }`});
}

export function createParking(T,data,{mobile,height,skin,addObstacle}) {
  const group=new T.Group(),build=parkingKit(T),room=mobile?480:960,far=mobile?230:380,seen=mobile?250:440;
  group.name='Parking lots';
  const lots=[],grid=new Map(),strokes=[],lights=[];
  const cell=(x,z)=>Math.floor(x/TILE)*65536+Math.floor(z/TILE);
  const solid=(x,z,r,w,d,h,dz=0)=>{const [s,c]=dir(r),ring=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+a*c+(b+dz)*s,z-a*s+(b+dz)*c]),o=addObstacle?.(ring);if(o)o.minH=0;return o;};
  for(const q of data.lots) {
    const up=q.up?.15:0,floor=(x,z)=>height(x,z)+up,parts=[],put=(name,x,z,rot)=>parts.push({name,x:x/100,z:z/100,y:floor(x/100,z/100),rot:rot/1000});
    for(let i=0;i<q.stops.length;i+=3)put('stop',...q.stops.slice(i,i+3));
    for(let i=0;i<q.lamps.length;i+=4) {
      const [x,z,r,n]=q.lamps.slice(i,i+4);put('lamp'+n,x,z,r);solid(x/100,z/100,r/1000,.24,.24);
      const [s,c]=dir(r/1000);for(const [d] of HEADS[n])lights.push({x:x/100+s*d,z:z/100+c*d,y:floor(x/100,z/100)});
    }
    for(let i=0;i<q.dumps.length;i+=5) {
      const [x,z,r,tone,wall]=q.dumps.slice(i,i+5);put('dump'+tone,x,z,r);solid(x/100,z/100,r/1000,1.0,.62);
      if(wall) {put('fence',x,z,r);solid(x/100,z/100,r/1000,1.24,.05,0,-1.02);solid(x/100-Math.cos(r/1000)*1.24,z/100+Math.sin(r/1000)*1.24,r/1000,.05,1.02);solid(x/100+Math.cos(r/1000)*1.24,z/100-Math.sin(r/1000)*1.24,r/1000,.05,1.02);}
    }
    for(let i=0;i<q.pallets.length;i+=3) {const p=q.pallets.slice(i,i+3);put('pallets',...p);solid(p[0]/100,p[1]/100,p[2]/1000,.5,.5);}
    for(let i=0;i<q.pays.length;i+=3) {
      const [x,z,r]=q.pays.slice(i,i+3),[s,c]=dir(r/1000);put('island',x,z,r);
      for(const e of [-.86,.86])solid(x/100+e*c+1.05*s,z/100-e*s+1.05*c,r/1000,.08,.08);
      solid(x/100-.72*c-.55*s,z/100+.72*s-.55*c,r/1000,.05,.05);
    }
    const drawn=new Set(),yellow=q.bays[0]*7+q.bays[1]&3?0:1;
    for(let i=0;i<q.bays.length;i+=3) {
      const x=q.bays[i]/100,z=q.bays[i+1]/100,h=q.bays[i+2]/1000,c=Math.cos(h),s=Math.sin(h);
      for(const e of [-1.325,1.325]) {
        const a=x+c*e,b=z+s*e,k=Math.round(a*1.6)+','+Math.round(b*1.6);
        if([k,Math.round(a*1.6+.4)+','+Math.round(b*1.6),Math.round(a*1.6)+','+Math.round(b*1.6+.4)].some(w=>drawn.has(w)))continue;
        drawn.add(k);strokes.push({x:a,z:b,h,yellow,up});
      }
    }
    for(let i=0;i<q.cars.length;i+=5) {
      const [x,z,h,kind,tint]=q.cars.slice(i,i+5),k=KINDS[kind],X=x/100,Z=z/100,H=h/1000,fx=Math.sin(H),fz=-Math.cos(H),pitch=(height(X+fx*1.4,Z+fz*1.4)-height(X-fx*1.4,Z-fz*1.4))/2.8;
      const c={lot:true,id:-1,on:false,gone:false,kind,hl:k.hl,hw:k.hw,nose:k.nose,home:[X,Z,H],x:X,z:Z,h:H,pitch,y:floor(X,Z)+pitch*(k.hl-k.nose),v:0,vx:0,vz:0,w:0,a:0,mode:2,still:99,fade:0,fadeTo:1,born:0,tint:tint/256,temper:1,spin:tint*.1,steer:tint%5===0?(tint%2?.3:-.25):0,roll:0,dive:0,blink:0,brake:false,hazard:false,d:0,lit:-1,sunny:1};
      c.leave=()=>{c.on=false;c.gone=true;const i=near.indexOf(c);if(i>=0)near.splice(i,1);};
      c.solid=()=>c.on;c.settle=()=>{};
      c.knock=(...blow)=>{if(!c.on)return;const live=sim?.wake(c);if(!live)return;c.leave();live.knock(...blow);};
      const g=cell(X,Z);(grid.get(g)||grid.set(g,[]).get(g)).push(c);
    }
    const g={parts,x:0,z:0,r:0,mesh:null};
    for(const p of parts){g.x+=p.x/parts.length;g.z+=p.z/parts.length;}
    for(const p of parts)g.r=Math.max(g.r,Math.hypot(p.x-g.x,p.z-g.z));
    if(parts.length)lots.push(g);
  }
  if(data.patches.length) {
    const P=[],N=[],U=[],I=[];
    for(const flat of data.patches) {
      const ring=[];for(let i=0;i<flat.length;i+=2)ring.push(new T.Vector2(flat[i]/100,flat[i+1]/100));
      const base=P.length/3;for(const o of ring){P.push(o.x,height(o.x,o.y)+.157,o.y);N.push(0,1,0);U.push(o.x,o.y);}
      for(const t of T.ShapeUtils.triangulateShape(ring,[])){const [i,j,k]=t,up=(ring[j].x-ring[i].x)*(ring[k].y-ring[i].y)-(ring[j].y-ring[i].y)*(ring[k].x-ring[i].x)<0;I.push(base+i,base+(up?j:k),base+(up?k:j));}
    }
    const g=new T.BufferGeometry();for(const [k,a,n] of [['position',P,3],['normal',N,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(I);
    const floor=new T.Mesh(g,applySurface(T,new T.MeshStandardMaterial({color:0x4d4c4a,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}),SURF.ASPHALT));
    floor.name='Parking asphalt';floor.receiveShadow=true;floor.matrixAutoUpdate=false;group.add(floor);
  }
  const inst=(g,m,n,name)=>{const q=new T.InstancedMesh(g,m,n);q.name=name;q.count=0;q.castShadow=false;sparse(q);group.add(q);return q;};
  const ribbon=new T.PlaneGeometry(.1,5).rotateX(-Math.PI/2),paint=inst(ribbon,lineSkin(T),mobile?700:1600,'Parking bays');paint.receiveShadow=true;
  const white=new T.Color('#cfcec6'),gold=new T.Color('#cf9a2c');paint.setColorAt(0,white);
  const gain={value:0},disc=new T.BufferGeometry();
  disc.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1,-1,1,-1,1,1,-1,1,1,1,-1,1,1]),3));disc.setIndex([0,2,1,0,3,2,4,5,6,4,6,7]);
  const glow=inst(disc,glowSkin(T,gain),mobile?40:90,'Parking lot lamps');glow.renderOrder=3;
  onTod('parking',cur=>{gain.value=cur.night;});

  const cars=[],near=[],free=[],list=[],mtx=new T.Matrix4(),q=new T.Quaternion(),UP=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),at=new T.Vector3();
  let sim=null,first=0,born=1,px=Infinity,pz=Infinity,cx=Infinity,cz=Infinity,rim=far,rimTo=far,budget=0;
  function pick(list,x,z,reach,most) {const out=[];for(const p of list){const d=(p.x-x)**2+(p.z-z)**2;if(d<reach*reach)out.push([d,p]);}if(out.length>most){out.sort((a,b)=>a[0]-b[0]);out.length=most;}return out.map(o=>o[1]);}
  function scene(x,z) {
    let made=false;
    for(const g of lots) {
      const d=Math.hypot(g.x-x,g.z-z)-g.r;
      if(g.mesh){if(d>seen*1.3){group.remove(g.mesh);g.mesh.geometry.dispose();g.mesh=null;}}
      else if(d<seen&&!made){made=true;const m=g.mesh=new T.Mesh(build(g.parts),skin);m.name='Parking lot';m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;group.add(m);}
      if(g.mesh)g.mesh.visible=d<seen*1.15;
    }
    if(Math.hypot(x-px,z-pz)<8)return;
    px=x;pz=z;
    const show=pick(strokes,x,z,mobile?120:190,paint.instanceMatrix.count);
    show.forEach((p,i)=>{mtx.compose(at.set(p.x,height(p.x,p.z)+p.up+.012,p.z),q.setFromAxisAngle(UP,-p.h),one);paint.setMatrixAt(i,mtx);paint.setColorAt(i,p.yellow?gold:white);});
    paint.count=show.length;paint.visible=show.length>0;paint.instanceMatrix.needsUpdate=true;if(paint.instanceColor)paint.instanceColor.needsUpdate=true;
    const lit=pick(lights,x,z,seen,glow.instanceMatrix.count);
    lit.forEach((p,i)=>glow.setMatrixAt(i,mtx.makeTranslation(p.x,p.y,p.z)));glow.count=lit.length;glow.instanceMatrix.needsUpdate=true;
  }
  function choose(x,z) {
    list.length=0;near.length=0;
    const n=Math.ceil(far/TILE),i0=Math.floor(x/TILE),j0=Math.floor(z/TILE);
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const c of grid.get((i0+i)*65536+j0+j)||[]){c.d=Math.hypot(c.x-x,c.z-z);if(c.d<far&&!c.gone)list.push(c);}
    list.sort((a,b)=>a.d-b.d);
    rimTo=list.length>room?list[room-1].d:far;if(list.length>room)list.length=room;
    const stay=new Set(list);
    for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(stay.has(c))continue;free.push(c.id);c.id=-1;c.on=false;cars.splice(i,1);if(c.d>far||c.gone)[c.x,c.z,c.h]=c.home;}
    for(const c of list){if(c.id<0){if(!free.length)break;c.id=free.pop();c.born=-(born++);c.lit=-1;cars.push(c);}c.on=true;if(c.d<48)near.push(c);}
    for(const c of waiting)if(Math.hypot(c.home[0]-x,c.home[1]-z)>far+40){waiting.delete(c);c.gone=false;}
  }
  const waiting=new Set();
  function update(dt,view) {
    const e=view.camera.position,p=view.player;
    scene(e.x,e.z);glow.visible=glow.count>0&&gain.value>.02;budget=mobile?3:6;
    for(const c of near)if(c.gone)waiting.add(c);
    if(Math.hypot(e.x-cx,e.z-cz)>5){cx=e.x;cz=e.z;for(const c of cars)if(c.gone)waiting.add(c);choose(e.x,e.z);}
    for(let i=cars.length-1;i>=0;i--)if(cars[i].gone){waiting.add(cars[i]);free.push(cars[i].id);cars[i].id=-1;cars.splice(i,1);}
    rim+=(rimTo-rim)*Math.min(1,dt*2);if(rim>rimTo)rim=Math.max(rimTo,rim-dt*40);
    for(const c of cars)c.fade=Math.max(0,Math.min(1,(rim-Math.hypot(c.x-e.x,c.z-e.z))/22));
    sim.lot.length=0;for(const c of near)if(c.on&&!sim.guests.some(g=>Math.abs(g.x-c.x)+Math.abs(g.z-c.z)<2))sim.lot.push(c);
  }
  function lit(c,sun,shaded) {
    const way=Math.round(Math.atan2(sun.x,sun.z)*16)+Math.round(sun.y*24)*200;
    if(c.lit!==way&&budget>0){budget--;c.sunny=shaded(c.x,c.y,c.z)?0:1;c.lit=way;}
    return c.sunny;
  }
  return {group,room,cars,lots,scene,update,lit,join(s,start){sim=s;first=start;for(let i=0;i<room;i++)free.push(first+i);}};
}
