import * as T from 'three';
import * as BGU from '../../vendor/BufferGeometryUtils.js';
import { SURF, applySurface, wetPaint, groundSteps, useGround } from '../surfaces.js';
import { finish } from '../steps.js';
import { shared } from '../looks.js';
import { createStreetscape } from '../streetscape.js';
import { treeCards } from '../tree-cards.js';
import { crest } from '../crest.js';
import { soften, reach } from '../dissolve.js';
import { layers, decode, geometry } from './pages.js';
import { convert } from '../aerial/maps.js';
import { still,fixed } from '../still.js';
import { bite } from '../sight.js';
import { spare } from '../squeeze.js';
import { terrain } from '../terrain.js';

export async function unpack(file) {
  const r=await fetch('data/tiles/'+file+'.bin.gz');
  if(!r.ok) throw Error(file+' HTTP '+r.status);
  const bytes=new Uint8Array(await r.arrayBuffer());
  if(bytes[0]!==31||bytes[1]!==139) return bytes.buffer;
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

function basin(key,layer) {
  if(key==='zakim'&&layer===1||key==='backbay'&&layer===3) {
    const value=(x,z)=>{
      const [u,v]=convert('common',key,x,z);
      return layer===1?-.01497*u+.00733*v+4.36:-v-400;
    };
    const c=value(0,0);
    return [value(1,0)-c,value(0,1)-c,c];
  }
  return [0,0,layer===1&&['backbay','beacon','kendall','eastcambridge','fenway','cambridgeport'].includes(key)?1:0];
}

function styles(light,mobile,port) {
  const standard=(color,roughness)=>new T.MeshStandardMaterial({color,roughness});
  const surface=(color,roughness,kind)=>applySurface(T,standard(color,roughness),kind);
  const paint=color=>Object.assign(wetPaint(standard(color,.7)),{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8});
  const list=[
    surface(port?0x99958d:0x7a4535,.88,port?SURF.CONCRETE:SURF.PAVING),
    light.water([0,0,1]),
    surface(0x435a2c,1,SURF.GRASS),
    light.water(),
    surface(port?0x555557:0xa68c68,.95,port?SURF.ASPHALT:SURF.GRAVEL),
    new T.ShaderMaterial({colorWrite:false,depthFunc:T.AlwaysDepth,vertexShader:'void main(){gl_Position=(projectionMatrix*modelViewMatrix*vec4(position,1.)).xyww;}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'}),
    surface(0x4d4c4a,.9,SURF.ASPHALT),
    new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor}),
    surface(0x9a978f,.75,SURF.GRANITE),paint(0xe8e6df),paint(0xd9a520)
  ];
  list[8].vertexColors=true;
  list[8].color.multiplyScalar(2);
  list[3].uniforms.strength.value=.48;
  const group=new T.Group();
  const meshes=list.map((mat,i)=>{
    const mesh=new T.Mesh(new T.BufferGeometry(),mat);
    mesh.name=layers[i];
    mesh.renderOrder=[-6,-5,-4,-3,-2,-1.5,-1,-.9,0,0,0][i];
    mesh.receiveShadow=i!==5&&i!==7;
    mesh.castShadow=i===8&&!mobile;
    if(i<5) mat.depthFunc=T.AlwaysDepth;
    group.add(mesh);
    return mesh;
  });
  const far=new T.Mesh(new T.BufferGeometry(),list[0]);
  far.name='ground far';
  group.add(far);
  crest(T,group);
  const shore=group.getObjectByName('ponds in sight').material;
  shore.vertexShader=shore.vertexShader.replaceAll('vec4(position, 1.)','vec4(position.x, max(position.y, .15), position.z, 1.)');
  for (const o of group.children) soften(o.material);
  light.wire(group);
  return meshes.map(m=>group.children.filter(o=>o.geometry===m.geometry));
}

function streetBlocks(scene) {
  const cells=new Map(),changed=new Set();
  function attach(id,tile) {
    const key=id.split('_').map(v=>Math.floor(v/3)).join(',');
    if(!cells.has(key)) cells.set(key,{key,tiles:new Set()});
    const cell=tile.cell=cells.get(key);
    cell.tiles.add(tile);
    changed.add(cell);
  }
  function detach(tile) {
    const {cell}=tile;
    if(!cell) return;
    cell.tiles.delete(tile);
    changed.add(cell);
  }
  function flush() {
    for(const cell of changed) {
      if(cell.group) {
        scene.remove(cell.group);
        for(const g of cell.geometries) g.dispose();
      }
      if(!cell.tiles.size) {cells.delete(cell.key);continue;}
      const sets=new Map(),group=cell.group=new T.Group();
      cell.geometries=[];
      for(const tile of cell.tiles) for(const part of tile.parts) {
        const key=part.passes[0].material;
        if(!sets.has(key)) sets.set(key,{passes:part.passes,list:[]});
        sets.get(key).list.push(part.g);
      }
      for(const {passes,list} of sets.values()) {
        const g=new T.BufferGeometry(),n=list.reduce((v,a)=>v+a.attributes.position.count,0);
        for(const [name,a] of Object.entries(list[0].attributes)) {
          if(name==='aReach') continue;
          const data=new a.array.constructor(n*a.itemSize);
          let at=0;
          for(const src of list) {
            const array=src.attributes[name].array;
            data.set(array,at);
            at+=array.length;
          }
          g.setAttribute(name,new T.BufferAttribute(data,a.itemSize,a.normalized));
        }
        const indices=new (n>65535?Uint32Array:Uint16Array)(list.reduce((v,a)=>v+a.index.count,0));
        let base=0,j=0;
        for(const src of list) {
          const I=src.index.array;
          for(let i=0;i<I.length;i++) indices[j++]=base+I[i];
          base+=src.attributes.position.count;
        }
        g.setIndex(new T.BufferAttribute(indices,1));
        g.computeBoundingSphere();
        if(indices.length>=6000&&passes[0].name!=='street opening') {
          bite(g);
          g.userData.flat=true;
          g.userData.singleRange=true;
        }
        reach(g,-1,1,1,0);
        cell.geometries.push(g);
        for(const pass of passes) {
          const m=new T.Mesh(g,pass.material);
          m.name=pass.name;
          m.position.y=pass.position.y;
          m.renderOrder=pass.renderOrder;
          m.receiveShadow=pass.receiveShadow;
          m.castShadow=pass.castShadow;
          group.add(fixed(m));
        }
      }
      scene.add(still(group));
    }
    changed.clear();
  }
  return {attach,detach,flush};
}

export async function streets(scene,light,mobile,manifest,renderer) {
  const data=new Uint8Array(await unpack('shade')),{w,h}=manifest.shade;
  if(data.length!==w*h) throw Error('Invalid street shading');
  const ground=finish(groundSteps(T,{bounds:manifest.shade,size:128,sun:light.still})),ao=ground.contact;
  ground.shared=shared(T,'common');
  ao.format=T.RedFormat;
  ao.image={data,width:w,height:h};
  ao.needsUpdate=true;
  spare(ao,mobile);
  const hill=terrain('common'),water=new Map();
  useGround(ground);
  const normal=styles(light,mobile,false), port=styles(light,mobile,true);
  const plants=createStreetscape(T,BGU,{pieces:[],group:new T.Group()},{},{mobile,district:'tiles',sunDir:light.dir,cards:treeCards(T,renderer,mobile)});
  for(const m of plants.group.children) if(m.isInstancedMesh&&!m.name.startsWith('Tree')&&!m.onBeforeShadow.length) {
    m.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(4096*16),16).setUsage(T.DynamicDrawUsage);
    if(m.instanceColor) m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(4096*3),3).setUsage(T.DynamicDrawUsage);
  }
  light.wire(plants.group);
  scene.add(plants.group);
  const floor=new T.Mesh(new T.PlaneGeometry(18000,18000).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x977f70,depthWrite:false}));
  floor.position.y=-.8;
  floor.renderOrder=-9;
  scene.add(floor);
  const blocks=streetBlocks(scene),active=new Map(), pending=new Map(), failures=new Map();
  const radius=mobile?300:510, size=manifest.size;
  let dirty=true, freed=0, wanted=new Set(), loaded=0;
  const stats=()=>({active:active.size,pending:pending.size,loaded,freed,trees:plants.trees.length,lamps:plants.lamps.length,failures:failures.size,
    bytes:[...active.values()].reduce((n,t)=>n+t.bytes,0)});
  const cell=(x,z)=>Math.floor(x/12)*65536+Math.floor(z/12);
  function indexRoad(g,roads) {
    const p=g.attributes.position.array,I=g.index.array;
    for(let i=0;i<I.length;i+=3) {
      const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
      const x0=Math.floor(Math.min(p[a],p[b],p[c])/12),x1=Math.floor(Math.max(p[a],p[b],p[c])/12);
      const z0=Math.floor(Math.min(p[a+2],p[b+2],p[c+2])/12),z1=Math.floor(Math.max(p[a+2],p[b+2],p[c+2])/12);
      for(let x=x0;x<=x1;x++) for(let z=z0;z<=z1;z++) {
        const k=x*65536+z;
        if(!roads.has(k)) roads.set(k,[]);
        roads.get(k).push(p,a,b,c);
      }
    }
  }
  async function fetchTile(id) {
    const raw=await unpack(id);
    if(!wanted.has(id)) return;
    const group=new T.Group(),items=[],geos=[],roads=new Map(),wet=[],parts=[],turf=[[],[],[],[]];
    let total=0;
    decode(raw,(district,layer,a,I)=>{
      const g=geometry(T,layer,a,I);
      if(!I.length) return;
      geos.push(g);
      if(layer===6) indexRoad(g,roads);
      if(layer===2||layer===3||layer===4||layer===6) turf[layer===6?3:layer-2].push(g);
      total+=I.byteLength+Object.values(g.attributes).reduce((n,v)=>n+v.array.byteLength,0);
      reach(g,-1,0,1,0);
      const key=manifest.keys[district],set=key==='cambridgeport'?port:normal;
      g.userData.port=set===port;
      const passes=[];
      if(layer!==1&&layer!==3) parts.push({g,passes});
      for(const o of set[layer]) {
        const mesh=new T.Mesh(g,o.material);
        if(o.name==='river'||o.name==='ponds') {
          const v=basin(key,layer),id=layer+'/'+v;
          if(!water.has(id)) {
            const mat=o.material.clone();
            mat.uniforms={...o.material.uniforms,river:{value:new T.Vector3(...v)}};
            water.set(id,soften(mat));
          }
          mesh.material=water.get(id);
          wet.push(mesh);
        }
        mesh.name=o.name;
        mesh.position.y=o.position.y;
        mesh.receiveShadow=o.receiveShadow;
        mesh.castShadow=o.castShadow;
        mesh.renderOrder=o.renderOrder;
        passes.push(mesh);
        group.add(mesh);
      }
    },(_,p)=>items.push(p));
    group.updateMatrixWorld(true);
    for(const m of group.children) m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;
    scene.add(group);
    active.set(id,{id,group,parts,turf,items,geos,roads,wet,bytes:total,fade:0});
    loaded++;
    dirty=true;
  }
  let lastX=Infinity,lastZ=Infinity,lastYaw,lastSpeed,queued;
  function plan(x,z,yaw,speed) {
    if(!queued&&!failures.size&&(x-lastX)**2+(z-lastZ)**2<25&&Math.abs(yaw-lastYaw)<.1&&Math.abs(speed-lastSpeed)<2) return 0;
    lastX=x;lastZ=z;lastYaw=yaw;lastSpeed=speed;
    const lead=Math.min(165,Math.max(50,speed*7)), dx=Math.sin(yaw), dz=-Math.cos(yaw);
    const q=[],keep=new Set(), range=Math.ceil((radius+lead+size)/size);
    for(let i=Math.floor(x/size)-range;i<=Math.floor(x/size)+range;i++) for(let j=Math.floor(z/size)-range;j<=Math.floor(z/size)+range;j++) {
      const id=i+'_'+j;
      if(!manifest.files[id]) continue;
      const a=(i+.5)*size-x,b=(j+.5)*size-z,t=Math.max(0,Math.min(lead,a*dx+b*dz));
      const d=Math.hypot(Math.max(0,Math.abs(a-t*dx)-size/2),Math.max(0,Math.abs(b-t*dz)-size/2));
      if(d<radius+(active.has(id)?65:0)) {
        keep.add(id);
        if(!active.has(id)&&!pending.has(id)&&!(failures.get(id)>performance.now())) q.push([id,d+t*.25]);
      }
    }
    wanted=keep;
    for(const [id,tile] of active) if(!keep.has(id)) {
      blocks.detach(tile);
      scene.remove(tile.group);
      for(const g of tile.geos) g.dispose();
      active.delete(id);freed++;dirty=true;
    }
    q.sort((a,b)=>a[1]-b[1]);
    for(const [id] of q.slice(0,Math.max(0,5-pending.size))) {
      pending.set(id,fetchTile(id).then(()=>failures.delete(id)).catch(e=>{failures.set(id,performance.now()+2000);console.error(e);}).finally(()=>pending.delete(id)));
    }
    queued=q.length;
    return queued;
  }
  async function fill(...args) {
    do { plan(...args);await Promise.all(pending.values()); } while(plan(...args)||pending.size);
    if(failures.size) throw Error('Could not load '+[...failures.keys()]);
  }
  function update(camera,dt) {
    const {x,y,z}=camera.position;
    if(dirty) {
      plants.trees.length=plants.lamps.length=0;
      for(const t of active.values()) for(const p of t.items) (p.tint?plants.trees:plants.lamps).push(p);
    }
    for(const t of active.values()) if(t.fade<1) {
      t.fade=Math.min(1,t.fade+dt*2);
      for(const g of t.geos) reach(g,-1,t.fade,1,0);
      if(t.fade===1) {
        for(const {g,passes} of t.parts) {
          t.group.remove(...passes);
          g.dispose();
        }
        blocks.attach(t.id,t);
      }
    }
    blocks.flush();
    plants.update(x,z,dirty,false,camera,Math.max(0,y-hill(x,z)-1.7));
    const changed=dirty;
    dirty=false;
    return changed;
  }
  function level(x,z) {
    const tile=active.get(Math.floor(x/size)+'_'+Math.floor(z/size));
    if(!tile) return hill(x,z);
    const list=tile.roads.get(cell(x,z));
    if(list) {
      for(let i=0;i<list.length;i+=4) {
        const p=list[i],a=list[i+1],b=list[i+2],c=list[i+3];
        const ax=p[a],az=p[a+2],bx=p[b],bz=p[b+2],cx=p[c],cz=p[c+2];
        if(x<Math.min(ax,bx,cx)||x>Math.max(ax,bx,cx)||z<Math.min(az,bz,cz)||z>Math.max(az,bz,cz)) continue;
        const u=(bx-ax)*(z-az)-(bz-az)*(x-ax),v=(cx-bx)*(z-bz)-(cz-bz)*(x-bx),w=(ax-cx)*(z-cz)-(az-cz)*(x-cx);
        if((Math.min(u,v,w)>=0||Math.max(u,v,w)<=0)&&u+v+w!==0) return (p[a+1]*v+p[b+1]*w+p[c+1]*u)/(u+v+w);
      }
    }
    return hill(x,z)+.15;
  }
  function nearWater(x,z) {
    for(const tile of active.values()) for(const mesh of tile.wet) {
      const s=mesh.geometry.boundingSphere;
      if((s.center.x-x)**2+(s.center.z-z)**2<(s.radius+110)**2) return true;
    }
    return false;
  }
  return {ground,skins:()=>[...normal,...port].flat().map(o=>o.material),plan,fill,update,stats,active,size,level,plants,files:manifest.files,nearWater,get pending(){return !!(queued||pending.size);},get version(){return loaded+freed;}};
}
