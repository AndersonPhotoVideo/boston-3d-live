import { convert, MAPS } from '../aerial/maps.js';
import { stand } from '../aerial/decks.js';
import { levels, surfaces } from '../aerial/flyovers.js';
import { lawnCuts } from '../lawns.js';
import { bandstandSolids } from '../aerial/bandstand.js';
import { statueObstacles } from '../aerial/statues-west.js';
import { collectFloods, setFloods } from '../night.js';
import { district } from './world.js';

export function crossings(world,sky,player,bridges,height) {
  const pavement=world.pavementY,wet=world.submerged;
  const garden=sky.local.find(d=>d.world.gardenCentre);
  const foot=(x,z)=>{
    const p=world.gardenCentre;
    if(!p||Math.abs(x-p.x)>80||Math.abs(z-p.z)>80) return null;
    return garden.world.pavementY(...convert('common',garden.key,x,z));
  };
  if(garden) {
    const {x,z}=garden.world.gardenCentre,[a,b]=convert(garden.key,'common',x,z);
    world.gardenCentre={x:a,z:b};
  }
  const localDecks=(x,z)=>{
    const list=[];
    for(const d of sky.local) {
      const m=MAPS[d.key];
      if(Math.abs(x-m.e)>1650||Math.abs(z-m.s)>1650) continue;
      const [a,b]=convert('common',d.key,x,z);
      for(const deck of d.world.deckHeights?.(a,b)||[]) list.push({h:deck.h+d.height(a,b)-height(x,z),clear:deck.clear});
    }
    return list;
  };
  world.deckHeights=localDecks;
  world.submerged=(x,z)=>wet(x,z)&&foot(x,z)===null;
  world.pavementY=(x,z,ref)=>{
    const gardenY=foot(x,z);
    if(gardenY!==null) return gardenY-height(x,z);
    const ground=pavement(x,z,ref);
    if(ref===undefined) return ground;
    let best=ground;
    for(const d of localDecks(x,z)) {
      if(ref-d.h<1.2&&d.clear<1.9&&(d.clear<1.2||d.h-ref<1)) return d.h;
      if(Math.abs(d.h-ref)<Math.abs(best-ref)) best=d.h;
    }
    return best;
  };
  stand(world,'common',player,height);
  for(const ring of bandstandSolids) world.addObstacle(ring);
  for(const k of ['beacon','kendall','backbay','eastcambridge','cambridgeport']) {
    bridges.solid({addObstacle(r){
      const ring=r.map(p=>convert(k,'common',...p));
      if(district(...ring[0])===k) return world.addObstacle(ring);
    }},k,{trees:[],lamps:[]});
  }
  for(const d of sky.local) for(const g of d.world.guards||[]) {
    const [a,b]=[g.a,g.b].map(p=>convert(d.key,'common',...p)),[p,q]=[[g.a,a],[g.b,b]].map(([l,c])=>d.height(...l)-height(...c));
    world.guards.push({...g,a,b,lo0:g.lo0+p,lo1:g.lo1+q,hi0:g.hi0+p,hi1:g.hi1+q});
  }
  levels(world,'common',player,lawnCuts);
  const base=world.pavementY;
  world.pavementY=(x,z,ref)=>{
    const y=base(x,z,ref);
    if(x< -2500&&ref!==undefined) for(const f of surfaces(x,z,.25,1)) if(f.S.name==='bu-bridge'&&Math.abs(f.y-ref)<1.5) return f.y;
    return y;
  };
}

export function lighting(world,info,floodlit) {
  const floods=[];
  for(const data of info) {
    const {key}=data;
    const lights=collectFloods(()=>{
      floodlit(key,data);
      statueObstacles({addObstacle(r){
        const ring=r.map(p=>convert(key,'common',...p));
        if(district(...ring[0])===key) world.addObstacle(ring);
      }},key);
    });
    for(const f of lights) {
      const [x,z]=convert(key,'common',f.x,f.z);
      if(!floods.some(o=>Math.hypot(o.x-x,o.z-z)<5)) floods.push({...f,x,z});
    }
  }
  let a=Infinity,b=Infinity;
  function illuminate(x,z,force) {
    if(!force&&(x-a)**2+(z-b)**2<400) return;
    a=x;b=z;
    const distance=f=>Math.hypot(x-f.x,z-f.z)-f.r;
    floods.sort((u,v)=>distance(u)-distance(v));
    setFloods(floods);
  }
  return {floods,illuminate};
}
