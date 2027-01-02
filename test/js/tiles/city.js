import * as T from 'three';
import { KEYS,convert } from '../aerial/maps.js';
import { streetSolids } from '../aerial/streets.js';
import { terrain } from '../terrain.js';
import { loadSeams } from '../seam.js';
import { still } from '../still.js';
import { portion } from '../sight.js';
import { prepare } from '../dissolve.js';
import { houses } from './houses.js';
import { landmarks } from './landmarks.js';
import { streets,unpack } from './street.js';
import { treesTo } from '../streetscape.js';
import { elevated } from './horizon.js';
import { streetLife } from './life.js';
import { crossings,lighting } from './levels.js';
import { waterfront } from './shore.js';
import { lawnCuts,lawnSampler,pitchAt,plantLawns } from '../lawns.js';
import { createMeadow } from '../meadow.js';
import { network } from './world.js';
import { createEdges } from './edges.js';
import { animals } from '../life/animals.js';

function gardenBeds(districts) {
  const cells=new Map(),active=new Map(),at=(x,z)=>Math.floor(x/8)*65536+Math.floor(z/8);
  function refresh(grass) {
    for(const [obj,bed] of active) if(!bed.owner.has(obj)) {
      active.delete(obj);
      for(const [id,q] of bed.rows) {
        const cell=cells.get(id);
        cell.delete(q);
        if(!cell.size) cells.delete(id);
      }
      grass.invalidate(bed.x,bed.z,bed.size);
    }
    for(const {key,B} of districts) for(const [obj,patches] of B.yards) {
      if(active.has(obj))continue;
      const bed={owner:B.yards,rows:[],x:Infinity,z:Infinity,size:0};
      let right=-Infinity,bottom=-Infinity;
      for(const [p,gaps] of patches) {
        const [x,z]=convert(key,'common',p[0],p[2]),[x1,z1]=convert(key,'common',p[3],p[5]),[x2,z2]=convert(key,'common',p[9],p[11]);
        const u=x1-x,v=z1-z,s=x2-x,t=z2-z,det=u*t-v*s;
        if(Math.abs(det)<1e-5) continue;
        const q={x,z,p,gaps,u:u/det,v:v/det,s:s/det,t:t/det,edge:.02/Math.hypot(u,v),inset:.04/Math.hypot(s,t)};
        const a=Math.min(x,x1,x2,x1+s),b=Math.min(z,z1,z2,z1+t),c=Math.max(x,x1,x2,x1+s),d=Math.max(z,z1,z2,z1+t);
        bed.x=Math.min(bed.x,a);bed.z=Math.min(bed.z,b);right=Math.max(right,c);bottom=Math.max(bottom,d);
        for(let i=Math.floor(a/8);i<=Math.floor(c/8);i++)for(let j=Math.floor(b/8);j<=Math.floor(d/8);j++) {
          const id=i*65536+j;
          if(!cells.has(id))cells.set(id,new Set());
          cells.get(id).add(q);bed.rows.push([id,q]);
        }
      }
      active.set(obj,bed);
      if(!bed.rows.length)continue;
      bed.size=Math.max(right-bed.x,bottom-bed.z);
      grass.invalidate(bed.x,bed.z,bed.size);
    }
  }
  function height(x,z) {
    const cell=cells.get(at(x,z));
    if(!cell)return;
    beds: for(const q of cell) {
      const dx=x-q.x,dz=z-q.z,a=dx*q.t-dz*q.s,b=dz*q.u-dx*q.v;
      if(a<q.edge||a>1-q.edge||b<q.inset||b>1-q.inset)continue;
      const {p,gaps}=q;
      for(let i=0;i<gaps.length;i+=3) if(a>=gaps[i]&&a<=gaps[i+1]&&b<=gaps[i+2])continue beds;
      return p[1]+(a>b?(p[4]-p[1])*a+(p[7]-p[4])*b:(p[10]-p[1])*b+(p[7]-p[10])*a);
    }
  }
  return {refresh,height};
}

function lawns(world,road,blocks,mobile,light,edges) {
  const homes=new Map(blocks.districts.map(d=>[d.world,d.key]));
  const nearby=new Set(),size=road.size;
  const beds=gardenBeds(blocks.districts);
  let field,version=-1,left,top,right,bottom,meadow;
  const grass=plantLawns(world,mobile,{
    time:light.time,wire:light.wire,reach:mobile?95:135,changed:(...a)=>meadow?.stale(...a),
    height:(x,z)=>field?.height(x,z)??beds.height(x,z)??edges.turf(x,z),
    shore:(x,z)=>field.shore(x,z),
    cut(x,z) {
      for(const c of lawnCuts.values()) {
        if(c.world===world&&c.inside(x,z)) return true;
        const key=homes.get(c.world);
        if(key&&c.inside(...convert('common',key,x,z))) return true;
      }
      return false;
    }
  });
  road.plants.grass=grass.grass;world.lawn=(x,z)=>grass.ground(x,z);
  world.footing=(x,z)=>{
    if(pitchAt(x,z)===2) return 1;
    if(grass.ground(x,z)) return 2;
    const kind=field?field.kind(x,z):3;
    return kind===0||kind===2?1:0;
  };
  lawnCuts.set('path edges',{world,inside:edges.bare});
  edges.onReady=(x,z,size)=>grass.invalidate(x,z,size);
  meadow=createMeadow(world,road,grass,mobile,light);
  return Object.assign((x,z,high,driving)=>{
    if(high) {
      grass(x,z,high,driving);
      field=null;nearby.clear();version=-1;
      return;
    }
    const a=Math.floor((x-48)/size),b=Math.floor((z-48)/size),c=Math.floor((x+48)/size),d=Math.floor((z+48)/size);
    if(version!==road.version||a!==left||b!==top||c!==right||d!==bottom) {
      left=a;top=b;right=c;bottom=d;version=road.version;
      const tiles=[];
      for(let i=a;i<=c;i++) for(let j=b;j<=d;j++) {
        const tile=road.active.get(i+'_'+j);
        if(tile) tiles.push(tile);
      }
      if(!field||tiles.length!==nearby.size||tiles.some(t=>!nearby.has(t))) {
        const groups=[[],[],[],[]];
        for(const t of tiles) if(!nearby.has(t)) {
          const [i,j]=t.id.split('_').map(Number);
          grass.invalidate(i*size,j*size,size);
        }
        nearby.clear();
        for(const t of tiles) {
          nearby.add(t);
          t.turf.forEach((list,i)=>groups[i].push(...list));
        }
        field=lawnSampler(world,groups);
      }
    }
    beds.refresh(grass);
    grass(x,z,false,driving);
  },{meadow,near:grass});
}

export async function createCity({light,mobile,post,renderer,far,bridges,player,floodlit,camera}) {
  const key='common',group=new T.Group(),height=terrain(key);
  group.userData.district=true;
  const [road,blocks,records,shore]=await Promise.all([
    fetch('data/tiles/index.json').then(r=>r.json()).then(m=>streets(group,light,mobile,m,renderer)),
    houses(group,light,mobile,post,renderer),
    unpack('world').then(b=>JSON.parse(new TextDecoder().decode(b))),
    unpack('shore').then(b=>JSON.parse(new TextDecoder().decode(b))),
    loadSeams()
  ]);
  const world=network(records,group,(x,z)=>road.level(x,z)-height(x,z),shore);
  for(const r of streetSolids) world.addObstacle(r);
  const [sights,sky]=await Promise.all([landmarks(blocks,light,mobile,post,renderer),elevated(group,light,mobile,true)]);
  crossings(world,sky,player,bridges,height);
  const {floods,illuminate}=lighting(world,shore,floodlit);
  const {props,life}=await streetLife(world,height,mobile,light);
  const wild=await animals(T,{world,height,mobile,trees:()=>road.plants.trees}).catch(console.warn);
  world.heroes={list:Array.from(sights.choices.values(),v=>v.e)};
  const edges=createEdges(group,world,road,mobile,light,props.furniture);
  const grass=lawns(world,road,blocks,mobile,light,edges);
  const mirror=waterfront(world,shore,road,blocks,sights,renderer,camera,light,mobile,far);
  if(wild&&life) {
    const step=life.update;
    group.add(wild.group);
    light.wire(wild.group);
    wild.follow(life);
    life.update=(dt,sight)=>{step(dt,sight);wild.update(dt,sight);};
  }
  for(const child of group.children) if(!child.userData.moves) {portion(child);still(child);}
  const mask=blocks.keys.reduce((m,k)=>m|1<<KEYS.indexOf(k),0);
  const orders=new Map();
  function spares() {
    const g=new T.Group(),bare=new T.BufferGeometry();
    for(const m of new Set([...blocks.districts.flatMap(d=>d.B.spares()),...road.skins(),...mirror.spares()])) g.add(new T.Mesh(bare,m));
    return g;
  }
  function leave() {
    for(const [mesh,order] of orders) mesh.renderOrder=order;
    orders.clear();
  }
  function enter() {
    for(const mesh of far.parts.flats) if(mesh.renderOrder< -5&&!orders.has(mesh)) {
      orders.set(mesh,mesh.renderOrder);
      mesh.renderOrder-=2;
    }
    const u=far.uniforms;
    far.head.slots.forEach(([owners,kind],i)=>{
      const live=owners&mask||kind===2&&owners&(1<<KEYS.indexOf('zakim'));
      u.show.value[i>>2].setComponent(i&3,live?1:0);
    });
    u.ownRange.value.set(0,1e7);
    u.cutBox.value.set(0,0,0,0);
  }
  async function fill({x,z,yaw}) {
    window.blackbox?.doing('jump',true);
    const eye=new T.PerspectiveCamera(58,1,.11,2250);
    eye.position.set(x,height(x,z)+2,z);
    eye.rotation.set(0,-yaw,0,'YXZ');
    eye.updateMatrixWorld();
    await Promise.all([road.fill(x,z,yaw,0),blocks.fill({x,z,yaw,speed:0}),sights.fill(eye)]);
    road.update(eye,1);
    for(const {B,world} of blocks.districts) prepare(B.group,world.buildingGroup);
    for(const {heroes} of sights.sets) prepare(heroes.group);
    window.blackbox?.doing('jump');
  }
  function update(camera,dt,x,z,yaw,speed) {
    illuminate(x,z,false);
    const box=window.blackbox,laid=world.edgeVersion;
    world.ahead(x,z,mobile?300:400);
    if(world.edgeVersion!==laid) box?.doing('outlines');
    road.plan(x,z,yaw,speed);
    const changed=road.update(camera,dt),built=blocks.update({x,z,yaw,speed},dt),landmark=sights.update(camera);
    if(changed) box?.doing('street tiles');
    if(built) box?.doing('buildings');
    if(landmark) box?.doing('landmarks');
    far.update(camera,camera.position.y,false,true,treesTo(mobile,road.plants.reach,Math.max(0,camera.position.y-height(camera.position.x,camera.position.z)-1.7))*.8);
    far.uniforms.sea.value=0;
    far.uniforms.ownFrom.value=mobile?250:805;
    const above=Math.max(0,camera.position.y-height(camera.position.x,camera.position.z));
    edges.update(camera,above);
    grass.meadow.update(camera,above,(mobile?15:21)*(speed>9?.55:speed>3?.75:1));
    return changed||!!built||landmark;
  }
  return {one:true,key,spares,rooms:blocks.districts.map(({key,group,B})=>({key,group,buildings:B})),leave,ao:road.ground,buildings:blocks,heroes:sights,mirror,streets:road.plants,group,world,height,rotation:0,road,wild,blocks,sights,sky,enter,fill,update,floods,props,life,grass,edges};
}
