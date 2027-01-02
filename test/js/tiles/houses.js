import { fixed } from '../still.js';
import * as T from 'three';
import { decode,packShell } from './pages.js';
import { plainMaterial } from './plain.js';
import { stoneTrim } from './stone-trim.js';
import { createChinatown } from '../chinatown.js';
import { buildingSteps } from '../buildings.js';
import { createHelper, sharedHelper } from './helper.js';
import { town,createMaterials } from '../aerial/index.js';
import { MAPS,convert } from '../aerial/maps.js';
import { settleOn,terrain } from '../terrain.js';
import { veil } from '../horizon.js';
import { borrow } from '../looks.js';
import { pace } from '../steps.js';
import { tick,warmUp,dissolving } from '../dissolve.js';

export function localGroup(key) {
  const g=new T.Group(),m=MAPS[key];
  g.name=key;
  g.matrixAutoUpdate=false;
  g.matrix.makeRotationY(m.angle);
  for(const i of [0,8]) g.matrix.elements[i]*=m.k;
  g.matrix.setPosition(m.e,0,m.s);
  return g;
}

function shell([tk,a,I],material) {
  const g=new T.BufferGeometry(),n=a.length/9,uv=new Float32Array(n*2);
  const p=new Float32Array(n*3),normal=new Int8Array(n*3),color=new Uint8Array(n*3);
  for(let j=0,i=0;j<a.length;j+=9,i+=3) {
    p[i]=a[j]/1000;p[i+1]=a[j+1]/1000;p[i+2]=a[j+2]/1000;
    uv[i/3*2]=a[j+7]/100;uv[i/3*2+1]=a[j+8]/100;
    const angle=a[j+3];
    if(angle>32000) normal[i+1]=127;
    else {normal[i]=Math.round(127*Math.cos(angle/10000));normal[i+2]=Math.round(127*Math.sin(angle/10000));}
    color[i]=a[j+4];color[i+1]=a[j+5];color[i+2]=a[j+6];
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  g.setAttribute('position',new T.BufferAttribute(p,3));
  g.setAttribute('normal',new T.BufferAttribute(normal,3,true));
  g.setAttribute('color',new T.BufferAttribute(color,3,true));
  g.setIndex(new T.BufferAttribute(I,1));
  g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material);
  mesh.name='bld-'+tk;
  mesh.castShadow=mesh.receiveShadow=true;
  return fixed(mesh);
}

async function input(key) {
  const r=await fetch('data/tiles/houses/'+key+'.bin.gz');
  if(!r.ok) throw Error('Missing buildings in '+key);
  const bytes=new Uint8Array(await r.arrayBuffer());
  const stream=new Blob([bytes]).stream();
  return new Response(bytes[0]===31?stream.pipeThrough(new DecompressionStream('gzip')):stream).json();
}

export async function houses(scene,light,mobile,post,renderer) {
  const keys=await (await fetch('data/tiles/houses/index.json')).json();
  const helpers=Array.from({length:mobile?1:2},(_,i)=>i?createHelper(mobile,true):sharedHelper(mobile,true));
  const trimTile=stoneTrim(T,mobile,light);
  const plain=plainMaterial(T),aerial=createMaterials(T,mobile);
  const districts=[];
  async function load(key,i) {
    const [{buildings,facades,roads,vacant,keep,shells,plots},looks]=await Promise.all([input(key),fetch('data/city/looks/'+key+'.json').then(r=>r.json()).then(l=>borrow(key,l))]);
    const group=localGroup(key),buildingGroup=new T.Group(),ids=new Set(keep);
    town(key,buildings);
    for(const [name,list] of looks.towns) town(name,list);
    for(const b of buildings) {
      b.look=looks.looks.get(b.id);
      b.edges={length:b.ring.length-1};
      if(b.open) b.open=new Set(b.open.map(i=>b.ring[i]));
    }
    const world={buildings,facades,vacant,buildingGroup,group,southPlots:new Map(plots),addObstacle(){},nearestRoadPoint(x,z,name){
      const a=roads[[x,z,name]];
      if(a) return {dist:a[0],width:a[1]};
    }};
    const settle=settleOn(key),wire=g=>light.wire(g);
    const B=await pace(buildingSteps(T,{...world,addObstacle:null},{mobile,district:key,aerial,mid:mobile?210:700,helper:helpers[i%helpers.length],budgetMs:2,wire,veil(b,P){b.veil=veil(P,terrain(key));},instancedTrim:true,trimTile,onTile(g){settle(g);wire(g);}}));
    B.update(1e6,1e6,true);
    B.setReach(mobile?1.3:1.6);
    const byKey=new Map(B.tiles.map(t=>[t.tk,t]));
    for(const row of shells) {
      const t=byKey.get(row[0]);
      t.shell=packShell(row[1],row[2]);
    }
    for(const t of B.tiles) {
      t.list=t.list.filter(b=>ids.has(b.id));
      if(t.list.length&&!t.shell) throw Error('Missing shell '+key+' '+t.tk);
    }
    B.tiles.splice(0,B.tiles.length,...B.tiles.filter(t=>t.list.length));
    for(const t of B.tiles) t.reach=Math.min(mobile?235:2200,12*Math.max(...t.list.map(b=>b.look?.h??b.h)));
    group.add(buildingGroup,B.group);
    if(key==='chinatown') {
      const shops=createChinatown(T,{facades:facades.filter(f=>ids.has(f.building))},{mobile});
      light.wire(shops.group);
      group.add(shops.group);
    }
    scene.add(group);
    districts.push({key,group,B,world});
  }
  await Promise.all(keys.map(load));
  let lastX=Infinity,lastZ=Infinity,lastYaw,lastLead;
  function update({x,z,yaw,speed},dt) {
    const lead=Math.min(140,Math.max(0,speed)*(mobile?2.5:4));
    let pending=0;
    const landed=!(Math.hypot(x-lastX,z-lastZ)<40);
    const moved=(x-lastX)**2+(z-lastZ)**2>9||Math.abs(lead-lastLead)>3||lead*Math.abs(yaw-lastYaw)>3;
    if(moved) {lastX=x;lastZ=z;lastYaw=yaw;lastLead=lead;}
    for(const d of districts) {
      const {key,B,world}=d;
      if(!moved&&!d.pending) {B.settle();continue;}
      const [u,v]=convert('common',key,x,z),[a,b]=convert('common',key,x+lead*Math.sin(yaw),z-lead*Math.cos(yaw));
      if(moved) for(const t of B.tiles) {
        const d=Math.hypot(u-(t.i+.5)*100,v-(t.j+.5)*100);
        if(!t.plain&&d<(mobile?435:970)) {
          decode(t.shell.buffer,(_,layer,a,I)=>{t.plain=shell([t.tk,a,I],plain);});
          t.plain.visible=t.lod===2;
          light.wire(t.plain);
          world.buildingGroup.add(t.plain);
        } else if(t.plain&&d>(mobile?505:1040)&&!t.settle&&t.lod===2) {
          t.plain.removeFromParent();
          t.plain.geometry.dispose();
          t.plain=null;
        }
      }
      d.pending=B.update(a,b,false,false,0,true,speed,u,v,landed);
      pending+=d.pending;
    }
    warmUp(post.compile,renderer.info.programs);
    tick(dt);
    return pending+dissolving();
  }
  async function fill(state,all=false) {
    const end=performance.now()+30000;
    lastX=Infinity;
    while(update(state,1)) {
      if(!all&&districts.every(({B})=>B.tiles.every(t=>t.dist>95||t.lod===t.want))) break;
      if(performance.now()>end) throw Error('Building warmup timed out');
      await new Promise(done=>setTimeout(done,1));
    }
  }
  return {keys,districts,update,fill,aerial};
}
