import * as T from 'three';
import * as BGU from '../../vendor/BufferGeometryUtils.js';
import { lampOf,createProps } from '../props.js';
import { createParking,loadParking } from '../parking.js';
import { lifeSteps } from '../life/index.js';
import { pace } from '../steps.js';
import { unpack } from './street.js';
import { clearWalks } from '../aerial/street-walks.js';
import { streetSolids } from '../aerial/streets.js';

async function read(name) {
  const raw=await unpack(name),n=new DataView(raw).getUint32(0,true),start=(n+7)&~3;
  const info=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,n)));
  return {info,data:new Float32Array(raw,start)};
}

function lanes({info:{lanes:links,routes:edges,controls:gates},data},world,signals) {
  const link=i=>links[i]??null,gate=i=>gates[i];
  for(const e of edges) {
    e.pc=world.pieces[e.pc];
    e.lamp=signals[e.lamp]?.lamp;
    e.links=e.links.map(link);
  }
  for(const g of gates) {
    g.link=link(g.link);
    g.lane=link(g.lane);
    g.tail=link(g.tail);
    g.clash=g.clash.map(gate);
  }
  let at=0;
  for(const l of links) {
    l.cars=[];
    l.from=link(l.from);
    l.to=link(l.to);
    l.out=l.out.map(link);
    l.edge=edges[l.edge]??null;
    l.side=l.side?.map(link);
    l.gate=gate(l.gate);
    l.gates=l.gates?.map(gate);
    for(const k of ['x','y','z','v']) {l[k]=data.subarray(at,at+l.n);at+=l.n;}
  }
  if(at!==data.length) throw Error('Invalid lane samples');
  const cells=new Map(),near=[],seen=new Set();
  for(const l of links) if(l.edge) {
    l.x0=l.z0=Infinity;l.x1=l.z1=-Infinity;
    l.mass=l.edge.weight*Math.max(0,l.halt-8);
    for(let i=0;i<l.n;i++) {
      l.x0=Math.min(l.x0,l.x[i]);l.x1=Math.max(l.x1,l.x[i]);
      l.z0=Math.min(l.z0,l.z[i]);l.z1=Math.max(l.z1,l.z[i]);
    }
    for(let i=Math.floor(l.x0/128);i<=Math.floor(l.x1/128);i++)
      for(let j=Math.floor(l.z0/128);j<=Math.floor(l.z1/128);j++) {
        const k=i*65536+j;
        if(!cells.has(k)) cells.set(k,[]);
        cells.get(k).push(l);
      }
  }
  function nearby(x,z,r) {
    seen.clear();near.length=0;
    for(let i=Math.floor((x-r)/128);i<=Math.floor((x+r)/128);i++)
      for(let j=Math.floor((z-r)/128);j<=Math.floor((z+r)/128);j++) {
        const cell=cells.get(i*65536+j);
        if(cell) for(const l of cell) if(!seen.has(l)) {seen.add(l);near.push(l);}
      }
    return near;
  }
  return {links,edges,gates,nearby};
}

function walks({info:{ways,nodes,stats},data},world,signals) {
  const edges=ways.filter(Boolean),n=data.length/6;
  for(const [i,e] of edges.entries()) {
    e.id=i;
    if(e.lights) e.lights=e.lights.map(j=>signals[j]);
  }
  for(const node of nodes) node.e=node.e.map(i=>ways[i].id);
  const SEG=[],ids=[],seen=new Set();
  const nearby=new Array(64*64);
  function gather(i,j,list) {
    list.length=0;
    seen.clear();
    for(let a=Math.floor((5*i-.6)/20);a<=Math.floor((5*i+5.6)/20);a++)
      for(let b=Math.floor((5*j-.6)/20);b<=Math.floor((5*j+5.6)/20);b++) {
        const cell=world.edgeHash.get(a*65536+b);
        if(!cell) continue;
        for(const pair of cell) {
          const e=pair[1];
          if(seen.has(e)) continue;
          const {p0,p1}=e;
          if(Math.max(p0[0],p1[0])<5*i-.6||Math.min(p0[0],p1[0])>5*i+5.6||Math.max(p0[1],p1[1])<5*j-.6||Math.min(p0[1],p1[1])>5*j+5.6) continue;
          seen.add(e);list.push(pair);
        }
      }
  }
  function near(x,z) {
    const i=Math.floor(x/5),j=Math.floor(z/5),slot=(i&63)*64+(j&63);
    const cell=nearby[slot] ??= {list:[]};
    if(cell.i!==i||cell.j!==j||cell.version!==world.edgeVersion) {
      const version=world.edgeVersion;
      gather(i,j,cell.list);
      cell.i=i;cell.j=j;cell.version=version;
    }
    SEG.length=ids.length=0;
    for(const pair of cell.list) {
      const o=pair[0];
      if(o.minH>1.9||o.ghost||o.broken) continue;
      const {p0,p1}=pair[1];
      ids.push(ids.length);SEG.push(p0[0],p0[1],p1[0],p1[1]);
    }
    return ids;
  }
  const graph={edges,nodes,live:edges,stats,near,SEG};
  ['X','Z','NX','NZ','LO','HI'].forEach((k,i)=>graph[k]=data.subarray(i*n,(i+1)*n));
  clearWalks(graph,streetSolids);
  return graph;
}

export async function streetLife(world,height,mobile,light) {
  const want=new URLSearchParams(location.search).get('life');
  const [{info},furniture,lots,cars,folk]=await Promise.all([read('furniture'),fetch('data/street-furniture.json').then(r=>r.ok?r.json():null).catch(()=>null),loadParking(),(!want||want==='traffic')&&read('lanes'),(!want||want==='people')&&read('walks')]);
  if(lots) furniture.pay=[...furniture.pay,...lots.lots.flatMap(l=>l.pays)];
  const props=createProps(T,BGU,{pieces:[],junctions:[],addObstacle:world.addObstacle,pavementY:(x,z)=>world.pavementY(x,z)},{mobile,street:info,furniture,elevation:height,spatial:true});
  if(info.pits) await pace(props.pits([],null,[],()=>true));
  props.adopt(()=>true);
  props.signals=info.arms.map(([j,i,axis,off])=>{
    const {J,list}=world.junctions[j],{pc,d,t}=list[i];
    return {J,piece:pc,d,t,lamp:clock=>lampOf(axis,clock+off)};
  });
  const parking=lots&&createParking(T,lots,{mobile,height,skin:props.skin,addObstacle:world.addObstacle});
  const ctx={world,parking,key:'common',height,mobile,props,lanes:cars&&lanes(cars,world,props.signals),walks:folk&&walks(folk,world,props.signals)};
  const life=await pace(lifeSteps(T,ctx),()=>18);
  world.group.add(props.group);
  light.wire(props.group);
  if(life) {
    life.group.userData.moves=true;
    world.group.add(life.group);
    light.wire(life.group);
  }
  if(parking) {
    world.group.add(parking.group);
    light.wire(parking.group);
    if(!life?.traffic) {
      const step=props.update;
      props.update=(clock,x,z,...more)=>{step(clock,x,z,...more);parking.scene(x,z);};
    }
  }
  return {life,props,parking};
}
