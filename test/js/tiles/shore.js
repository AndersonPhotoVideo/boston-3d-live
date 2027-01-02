import * as T from 'three';
import { localGroup } from './houses.js';
import { SURF,applySurface } from '../surfaces.js';
import { createShoreline,createSkirts } from '../shoreline.js';
import { createMirror } from '../mirror.js';

export function waterfront(world,shore,road,blocks,sights,renderer,camera,light,mobile,far) {
  const loader=new T.BufferGeometryLoader(),stone=applySurface(T,new T.MeshStandardMaterial({color:0x898680}),SURF.ASHLAR);
  const iron=new T.MeshStandardMaterial({color:0x314347,roughness:.54,metalness:.47});
  const lining=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
  const homes=new Set(blocks.districts.map(d=>d.group)),spans=world.group.children.filter(o=>o.isGroup&&blocks.keys.includes(o.name)&&!homes.has(o));
  const banks=[];
  for(const {key,shore:meshes,passage} of shore) {
    if(!meshes.length&&!passage) continue;
    const group=localGroup(key);
    for(const [metal,record] of meshes) {
      const mesh=new T.Mesh(loader.parse(record),metal?iron:stone);
      mesh.receiveShadow=true;
      group.add(mesh);
      banks.push(mesh);
    }
    if(passage) {
      const mesh=new T.Mesh(loader.parse(passage),lining);
      mesh.name='passages';
      mesh.castShadow=mesh.receiveShadow=true;
      group.add(mesh);
    }
    world.group.add(group);
    light.wire(group);
    group.updateMatrixWorld(true);
  }
  const edge=createShoreline(renderer,light,mobile);
  edge.contacts(shore.flatMap(s=>s.contacts));
  const skirts=createSkirts(road),measured=new WeakMap(),frustum=new T.Frustum(),view=new T.Matrix4(),ball=new T.Sphere();
  function measure(mesh) {
    const g=mesh.geometry;
    let m=measured.get(g);
    if(m) return m;
    const p=g.attributes.position.array,I=g.index.array;
    let low=Infinity,high=-Infinity,area=0;
    for(let i=1;i<p.length;i+=3) {low=Math.min(low,p[i]);high=Math.max(high,p[i]);}
    for(let i=0;i<I.length;i+=3) {
      const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;
      area+=Math.abs((p[b]-p[a])*(p[c+2]-p[a+2])-(p[b+2]-p[a+2])*(p[c]-p[a]))/2;
    }
    if(!g.boundingBox) g.computeBoundingBox();
    m={level:high-low<.04?Math.round((low+high)*50)/100:null,area,box:g.boundingBox};
    measured.set(g,m);
    return m;
  }
  let bed=null;
  function deepen(sheet) {
    if(!sheet) return;
    if(!bed) {
      bed=new T.Mesh(sheet.geometry,new T.ShaderMaterial({uniforms:{farLimit:far.uniforms.farLimit},colorWrite:false,side:T.DoubleSide,
        vertexShader:'attribute vec2 at; void main(){gl_Position=projectionMatrix*viewMatrix*vec4(at.x,-.62,at.y,1.);}',
        fragmentShader:'uniform float farLimit; void main(){if(1./gl_FragCoord.w>=farLimit*.99) discard; gl_FragColor=vec4(0.);}'}));
      bed.name='far water depth';
      bed.frustumCulled=false;
      bed.renderOrder=-1.5;
      sheet.parent.add(bed);
    }
    bed.visible=sheet.visible;
  }
  let reach=0;
  const sums=new Map();
  function nearWater(now) {
    const e=camera.position;
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    sums.clear();
    reach=e.y>20?0:Infinity;
    for(const tile of road.active.values()) for(const mesh of tile.wet) {
      const m=measure(mesh);
      if(m.level===null||e.y<m.level+.05||!frustum.intersectsBox(m.box)) continue;
      const dx=Math.max(m.box.min.x-e.x,0,e.x-m.box.max.x),dz=Math.max(m.box.min.z-e.z,0,e.z-m.box.max.z);
      reach=Math.min(reach,Math.hypot(dx,dz));
      sums.set(m.level,(sums.get(m.level)||0)+m.area/(dx*dx+dz*dz+200));
    }
    const away=far.toRiver(e.x,e.z);
    if(away<900&&e.y>20) {
      ball.center.set(e.x,-.6,e.z);
      sums.set(-.6,(sums.get(-.6)||0)+4e4/(away*away+2000));
    }
    let best=null,most=0;
    for(const [level,sum] of sums) {
      const k=level===now?sum*1.6:sum;
      if(k>most) {most=k;best=level;}
    }
    return best;
  }
  const list=[],boxes=new WeakMap(),FAR=mobile?[260,800]:[900,2600],SMALL=mobile?.11:.02;
  function away(o) {
    let b=boxes.get(o);
    if(!b) {
      const shape=o.isInstancedMesh?o:o.geometry;
      if(!shape.boundingBox) shape.computeBoundingBox();
      o.updateWorldMatrix(true,false);
      b=shape.boundingBox.clone().applyMatrix4(o.matrixWorld);
      b.size=Math.hypot(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z);
      boxes.set(o,b);
    }
    const e=camera.position;
    const d=Math.hypot(Math.max(b.min.x-e.x,0,e.x-b.max.x),Math.max(b.min.z-e.z,0,e.z-b.max.z),Math.max(0,e.y-b.max.y));
    return b.size<d*SMALL?Infinity:d;
  }
  function close(o) {
    const m=o.instanceMatrix.array,e=camera.position,far=FAR[1]**2;
    for(let i=0;i<o.count;i++) if((m[i*16+12]-e.x)**2+(m[i*16+14]-e.z)**2<far) return true;
    return false;
  }
  const solid=o=>o.isMesh&&!o.material.isShaderMaterial;
  function pieces(level,lively) {
    list.length=0;
    const pond=level> -.5,lit=far.uniforms.uNight.value>.05;
    for(const mesh of banks) if(away(mesh)<(pond?60:FAR[0])) list.push(mesh);
    for(const group of spans) group.traverseVisible(o=>{if(solid(o)&&away(o)<FAR[pond?0:1]) list.push(o);});
    for(const {world} of blocks.districts) for(const m of world.buildingGroup.children) if((m.visible||m.userData.detailed)&&away(m)<Infinity) list.push(m);
    for(const {heroes} of sights.sets) heroes.group.traverseVisible(m=>{
      if(m.isMesh&&!m.isInstancedMesh&&m.geometry.attributes.color) list.push(m);
    });
    for(const m of road.plants.group.children) if(m.isInstancedMesh&&m.visible&&m.count&&(lit||m.name.startsWith('Tree'))) list.push(m);
    if(pond) return list;
    const {bridges,fleet,docks}=far.afloat||{};
    bridges?.traverseVisible(o=>{if(o.isPoints?lit:solid(o)&&o.name!=='Bridge railings'&&(o.isInstancedMesh?lively:away(o)<FAR[1])) list.push(o);});
    if(lively) fleet?.traverseVisible(o=>{if(solid(o)&&(!mobile||o.twin)&&close(o)) list.push(o);});
    docks?.traverseVisible(o=>{if(solid(o)&&!o.isInstancedMesh&&away(o)<FAR[0]) list.push(o);});
    return list;
  }
  const mirror=createMirror({renderer,light,camera,mobile,far,pieces:{root:world.group,list:pieces},nearWater});
  return {
    refresh(near,lively) {
      const {x,z}=camera.position;
      const sheet=far.parts.flats.find(o=>o.name==='Far water');
      edge.surround(sheet);
      deepen(sheet);
      skirts.update(mesh=>measure(mesh).level!==null);
      edge.update(x,z,road.active.values(),road.size,road.version);
      mirror.refresh(near||camera.position.y>=40||!mobile&&reach<450,lively);
    },
    compile:mirror.compile,
    spares:()=>road.skins().filter(m=>m.uniforms?.river).map(skirts.paint),
    get target() {return mirror.target;},
    get level() {return mirror.level;},
    dispose() {bed?.removeFromParent();bed?.material.dispose();skirts.dispose();edge.dispose();mirror.dispose();}
  };
}
