import * as T from 'three';
import { createHeroes,replaced,HEROES } from '../aerial/index.js';
import { announce } from '../aerial/cambridge-parts.js';
import { sharedHelper } from './helper.js';
import { mapData } from '../aerial/stitch.js';
import { convert } from '../aerial/maps.js';
import { landmarkSteps } from '../landmarks.js';
import { twinned } from '../lent.js';
import { terrain,settleOn,drapeSteps,flat } from '../terrain.js';
import { condenseSteps } from '../pack.js';
import { parkland,preparePark } from '../river-parks.js';
import { loadSeams,ownerAt } from '../seam.js';
import { pace } from '../steps.js';
import { discard } from '../squeeze.js';

function release(group,renderer,privateMaterials=false) {
  const materials=new Set();
  group.removeFromParent();
  for(const p of renderer.info.programs) if(!p.kept) {p.kept=true;p.usedTimes++;}
  group.traverse(o=>{
    o.geometry?.dispose();
    if(o.isInstancedMesh) o.dispose();
    if(privateMaterials&&o.material) materials.add(o.material);
    discard(o);
  });
  for(const m of materials) {m.map?.dispose();m.dispose();}
}

function drop(e) {
  if(e.job) {e.job.dead=true;e.job=null;}
}

function trim(e,all,renderer) {
  if(all) {e.settle?.();drop(e);}
  if(e.settle) return;
  e.made.forEach((g,i)=>{
    if(g&&(all||i!==e.lod)) {
      release(g,renderer);
      delete e.made[i];
    }
  });
  if(all) {e.lod=-1;e.holder.removeFromParent();}
}

export async function landmarks(city,light,mobile,post,renderer) {
  await loadSeams();
  const sets=[],classic=[],choices=new Map(),linking=new Map();
  const seen=new WeakSet(),ids=new Map(HEROES.map((h,i)=>[h,i])),helper=sharedHelper(mobile,true);
  let away=0;
  announce.mobile=mobile;
  const crew={up:helper.ready,room:()=>away<3,send(h,lod,home,done) {away++;helper.hero(ids.get(h),lod,home,cargo=>{away--;done(cargo);});}};
  function stage(group,holder=group) {
    const programs=new Set();
    for(const m of post.compile(group)) {
      const p=renderer.properties.get(m).currentProgram;
      if(p&&p.isReady()===false) programs.add(p);
    }
    if(programs.size) {
      holder.visible=false;
      linking.set(holder,programs);
    }
  }
  for(const {key,group,world} of city.districts) {
    const settle=settleOn(key);
    const heroes=createHeroes(T,world,key,{mobile,streamed:true,crew,materials:city.aerial,wire(g){settle(g);light.wire(g);}});
    group.add(heroes.group);
    group.updateMatrixWorld(true);
    const entries=[];
    for(const e of heroes.list) {
      const [x,z]=convert(key,'common',e.x,e.z);
      const owner=ownerAt(key,e.x,e.z);
      const rank=2*(key===owner)+(key===e.h.home);
      const item={key,e,x,z,rank,entries};
      if(!choices.has(e.h)||choices.get(e.h).rank<rank) choices.set(e.h,item);
    }
    sets.push({key,heroes,entries});
    if(key==='common') {
      const data=await mapData(key),park=new T.Group();
      preparePark(data);
      parkland(park,world,data,terrain(key));
      light.wire(park);
      group.add(park);
    }
    if(key==='backbay'||key==='civic') {
      const monuments=key==='civic'?(await mapData(key)).monuments:null;
      const height=terrain(key);
      function* build() {
        const result=yield* landmarkSteps(T,world,{mobile,monuments,replaced,skip:twinned});
        if(height!==flat) yield* drapeSteps(result.group,height);
        yield* condenseSteps(result.group,m=>m.material.unpacks);
        light.wire(result.group);
        stage(result.group);
        group.add(result.group);
        return result;
      }
      classic.push({key,build});
    }
  }
  for(const item of choices.values()) item.entries.push(item);
  const radius=mobile?285:850;
  let cursor=0;
  function update(camera,loading=false) {
    const {x,z}=camera.position;
    let changed=false;
    for(const [holder,programs] of linking) {
      for(const p of programs) if(!p.program||p.isReady()!==false) programs.delete(p);
      if(!programs.size) {
        linking.delete(holder);
        holder.visible=true;
        changed=true;
      }
    }
    for(const c of classic) {
      const [u,v]=convert('common',c.key,x,z);
      const d=c.key==='backbay'?Math.hypot(Math.max(0,Math.abs(u)-790),Math.max(0,Math.abs(v-180)-410)):Math.hypot(u-95,v+32);
      if(d<radius+120&&!c.job&&!c.active) {
        c.job=pace(c.build(),()=>loading?10:3).then(a=>{c.active=a;c.job=null;});
      }
      if(d>radius+240&&c.active) {release(c.active.group,renderer,true);c.active=null;}
      changed||=!!c.job;
    }
    const start=performance.now();
    for(let i=0;i<sets.length;i++) {
      const {heroes,entries}=sets[cursor++%sets.length];
      heroes.list.length=0;
      for(const {e,x:a,z:b} of entries) {
        const range=radius+e.half+(e.lod<0?0:mobile?45:90);
        if((a-x)**2+(b-z)**2<range*range) {
          trim(e,false,renderer);
          heroes.list.push(e);
        } else if(e.lod>=0) trim(e,true,renderer);
        else drop(e);
      }
      const done=heroes.work(loading?0:start+3);
      if(heroes.list.length&&heroes.update(camera,post.lines,false,!loading)||done) {
        changed=true;
        for(const e of heroes.list) {
          const g=e.made[e.lod];
          if(!g||seen.has(g)) continue;
          seen.add(g);
          if(!e.settle) stage(g,e.holder);
        }
      }
      if(!loading&&performance.now()-start>3) break;
    }
    return changed||linking.size>0;
  }
  async function fill(camera) {
    while(update(camera,true)) await new Promise(done=>setTimeout(done,1));
  }
  return {sets,classic,choices,fill,update};
}
