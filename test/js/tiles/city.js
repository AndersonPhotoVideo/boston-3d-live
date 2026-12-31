import * as T from 'three';
import { KEYS,convert } from '../aerial/maps.js';
import { terrain } from '../terrain.js';
import { loadSeams } from '../seam.js';
import { still } from '../still.js';
import { prepare } from '../dissolve.js';
import { houses } from './houses.js';
import { landmarks } from './landmarks.js';
import { streets,unpack } from './street.js';
import { treesTo } from '../streetscape.js';
import { elevated } from './horizon.js';
import { streetLife } from './life.js';
import { crossings,lighting } from './levels.js';
import { waterfront } from './shore.js';
import { lawnCuts,lawnSampler,plantLawns } from '../lawns.js';
import { network } from './world.js';

function lawns(world,road,blocks,mobile,light) {
  const homes=new Map(blocks.districts.map(d=>[d.world,d.key]));
  const nearby=new Set(),size=road.size;
  let field,version=-1,left,top,right,bottom;
  const grass=plantLawns(world,mobile,{
    time:light.time,wire:light.wire,
    height:(x,z)=>field?.height(x,z),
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
  road.plants.grass=grass.grass;
  return (x,z,high,driving)=>{
    if(high||driving) {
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
    grass(x,z,false,false);
  };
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
  const [sights,sky]=await Promise.all([landmarks(blocks,light,mobile,post,renderer),elevated(group,light,mobile,true)]);
  crossings(world,sky,player,bridges,height);
  const {floods,illuminate}=lighting(world,shore,floodlit);
  const {props,life}=await streetLife(world,height,mobile,light);
  world.heroes={list:Array.from(sights.choices.values(),v=>v.e)};
  const grass=lawns(world,road,blocks,mobile,light);
  const mirror=waterfront(world,shore,road,blocks,sights,renderer,camera,light,mobile,far);
  for(const child of group.children) if(!child.userData.moves) still(child);
  const mask=blocks.keys.reduce((m,k)=>m|1<<KEYS.indexOf(k),0);
  const orders=new Map();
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
    const eye=new T.PerspectiveCamera(58,1,.11,2250);
    eye.position.set(x,height(x,z)+2,z);
    eye.rotation.set(0,-yaw,0,'YXZ');
    eye.updateMatrixWorld();
    await Promise.all([road.fill(x,z,yaw,0),blocks.fill({x,z,yaw,speed:0}),sights.fill(eye)]);
    road.update(eye,1);
    for(const {B,world} of blocks.districts) prepare(B.group,world.buildingGroup);
    for(const {heroes} of sights.sets) prepare(heroes.group);
  }
  function update(camera,dt,x,z,yaw,speed) {
    illuminate(x,z,false);
    road.plan(x,z,yaw,speed);
    const changed=road.update(camera,dt),built=blocks.update({x,z,yaw,speed},dt),landmark=sights.update(camera);
    far.update(camera,camera.position.y,false,true,treesTo(mobile,road.plants.reach,Math.max(0,camera.position.y-height(camera.position.x,camera.position.z)-1.7))*.8);
    far.uniforms.sea.value=0;
    far.uniforms.ownFrom.value=mobile?250:805;
    return changed||!!built||landmark;
  }
  return {one:true,key,leave,ao:road.ground,buildings:blocks,heroes:sights,mirror,streets:road.plants,group,world,height,rotation:0,road,blocks,sights,sky,enter,fill,update,floods,props,life,grass};
}
