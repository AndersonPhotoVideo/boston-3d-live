import * as T from 'three';
import { createSmall } from '../aerial/small.js';
import { condense } from '../pack.js';
import { createFar } from '../aerial/far.js';
import { createBridges } from '../aerial/bridges.js';
import { createFlyovers } from '../aerial/flyover-mesh.js';
import { carry,deck,bridged } from '../aerial/decks.js';
import { carried,replaced,surfaces,top } from '../aerial/flyovers.js';
import { planOverpasses,buildOverpasses,across } from '../overpasses.js';
import { mapData } from '../aerial/stitch.js';
import { convert,KEYS } from '../aerial/maps.js';
import { zakim,prepareRamp } from '../river-parks.js';
import { terrain,flat,drape } from '../terrain.js';
import { ownerAt } from '../seam.js';
import { waterfront } from '../waterfront.js';
import { finish } from '../steps.js';
import { localGroup } from './houses.js';
import { SURF,applySurface,wetPaint } from '../surfaces.js';

const materials=()=>{
  const mat=(color,roughness)=>new T.MeshStandardMaterial({color,roughness});
  return {road:applySurface(T,mat(0x4d4c4a,.9),SURF.ASPHALT),kerb:applySurface(T,mat(0x9a978f,.75),SURF.GRANITE),yellow:wetPaint(mat(0xd9a520,.7))};
};

function balustrades([x0,z0,x1,z1],deck) {
  const list=[],n=12,length=Math.hypot(x1-x0,z1-z0),half=2.18,u=(x1-x0)/length,v=(z1-z0)/length;
  const height=t=>deck(x0+(x1-x0)*Math.min(.999,Math.max(.001,t)),z0+(z1-z0)*Math.min(.999,Math.max(.001,t)));
  for(const side of [-half,half]) for(let i=0;i<n;i++) {
    const [[a,p],[b,q]]=[i/n,(i+1)/n].map(t=>[[x0+(x1-x0)*t-v*side,z0+(z1-z0)*t+u*side],height(t)]);
    list.push({a,b,lo0:p-.4,lo1:q-.4,hi0:p+1.1,hi1:q+1.1,half:.06});
  }
  return list;
}

function plate(key,height,a,b) {
  const end=p=>{const [x,z]=convert(key,'common',p.x,p.z);return {x,z,hwL:p.hwL,hwR:p.hwR,h:p.h+height(p.x,p.z)};},[p,q]=[end(a),end(b)];
  return {key,a:p,b:q,ha:p.h,hb:q.h};
}

export async function elevated(scene,light,mobile,connected=false) {
  const local=[],plates=[],mats=materials();
  const districts=['backbay','beacon','zakim','eastcambridge'];
  for(const key of districts) {
    const data=await mapData(key),group=localGroup(key),height=terrain(key);
    const world={group,materials:mats,addObstacle(){},pavementY:()=>null};
    if(key==='backbay') {
      const i=data.roads.findIndex(r=>data.names[r[2]]==='Public Garden Foot Bridge'&&(r[3]&2));
      if(i>=0) {
        const gardenBridge=data.roads.splice(i,1)[0][4];
        finish(waterfront(world,{gardenBridge,lamps:[],roads:[],river:[],water:[],parks:[],meta:{}},group));
        world.guards=balustrades(gardenBridge,world.pavementY);
      }
    }
    if(key==='zakim') {
      prepareRamp(data);
      zakim(group,world);
      if(!connected) group.getObjectByName("O'Neill Tunnel portal interior")?.removeFromParent();
    }
    if(connected) for(const mesh of world.shoreMeshes||[]) {mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();}
    const plan=carried(data,key,carry(data,key,h=>planOverpasses(data,replaced(key,h),h)));
    plan.ways=plan.ways.filter(w=>{
      const a=w.pts[0],b=w.pts.at(-1),owner=ownerAt(key,(a.x+b.x)/2,(a.z+b.z)/2);
      return owner===key||!districts.includes(owner);
    });
    world.overpass=plan;
    plates.push(...plan.ways.filter(w=>!w.absorbed).flatMap(w=>w.pts.slice(1).map((b,i)=>[w.pts[i],b])).filter(([a,b])=>a.h>.06||b.h>.06).map(s=>plate(key,height,...s)));
    local.push({key,world,height,group});
  }
  for(const {key,world,height,group} of local) {
    const beyond=(x,z,inset)=>{
      const [e,s]=convert(key,'common',x,z),found=[];
      for(const p of plates) if(p.key!==key&&Math.abs(p.a.x-e)<9&&Math.abs(p.a.z-s)<9) {
        const h=across(p,e,s,inset);
        if(h!==null) found.push(h-height(x,z));
      }
      return found;
    };
    const over=buildOverpasses(T,world,group,{mobile,beyond});
    if(over&&height!==flat) drape(over.group,height);
    light.wire(group);
    scene.add(group);
  }
  function level(x,z,ground,ref,yaw) {
    const river=deck(x,z);
    if(river!==null&&(bridged(x,z)||Math.abs(river-ref)<1||Math.abs(Math.cos(yaw))>.8&&x< -1960)) return river;
    for(const {key,world,height} of local) {
      const [a,b]=convert('common',key,x,z);
      if(key==='backbay'&&world.gardenCentre) {
        const h=world.pavementY(a,b);
        if(h!==null) return h;
      }
      for(const d of world.deckHeights?.(a,b)||[]) {
        const y=d.h+height(a,b);
        if(d.clear<1.2||d.clear<1.9&&y-ref<1||Math.abs(y-ref)<Math.abs(ground-ref)) return y;
      }
    }
    for(const f of surfaces(x,z,.25,1)) if(f.S.name==='bu-bridge') return f.y;
    return top(x,z,ref,ground,.3);
  }
  return {local,level};
}

export async function horizon(scene,city,light,mobile,post,renderer) {
  const far=createFar(T,scene,{mobile,light,post,renderer});
  far.enter('common');
  const ready=far.load();
  const bridges=createBridges(T,{mobile,light}),flyovers=createFlyovers(T,{mobile,light});
  for(const item of [bridges,flyovers]) {
    item.enter('common');
    scene.add(item.root);
    for(const mesh of [...item.root.children]) if(['Tunnel','Red Line train'].includes(mesh.name)) mesh.removeFromParent();
  }
  const {local,level}=await elevated(scene,light,mobile);
  const docks=await createSmall(T,scene,{mobile,materials:city.aerial,wire:g=>light.wire(g)});
  docks.enter('common');
  for(const tile of docks.root.children) {
    for(const fleet of [...tile.children]) if(fleet.isGroup&&fleet.children.every(m=>m.isInstancedMesh)) fleet.removeFromParent();
    condense(tile);
  }
  await ready;
  if(!far.ready) throw Error('Skyline unavailable');
  const mask=city.keys.reduce((v,k)=>v|1<<KEYS.indexOf(k),0);
  const u=far.uniforms;
  far.head.slots.forEach(([owners,kind],i)=>{
    const live=owners&mask||kind===2&&owners&(1<<KEYS.indexOf('zakim'));
    u.show.value[i>>2].setComponent(i&3,live?1:0);
  });
  u.ownRange.value.set(0,1e7);
  u.cutBox.value.set(0,0,0,0);
  for(const mesh of far.parts.flats) if(mesh.renderOrder< -5) mesh.renderOrder-=2;
  function update(camera) {
    const {x,y,z}=camera.position;
    far.update(camera,y,false,true,mobile?270:470);
    u.sea.value=0;
    u.ownFrom.value=mobile?250:805;
    docks.update(camera,true);
    bridges.update(camera,0,far.toRiver(x,z),u.pixels.value);
    flyovers.update(camera,u.pixels.value);
  }
  return {far,bridges,flyovers,local,update,level};
}
