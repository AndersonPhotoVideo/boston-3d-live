import * as T from 'three';
import { localGroup } from './houses.js';
import { SURF,applySurface } from '../surfaces.js';
import { contactMap,refine } from '../water.js';
import { reflection } from '../waterfront.js';

export function waterfront(world,shore,road,blocks,sights,renderer,camera,light,mobile,far) {
  const loader=new T.BufferGeometryLoader(),stone=applySurface(T,new T.MeshStandardMaterial({color:0x898680}),SURF.ASHLAR);
  const iron=new T.MeshStandardMaterial({color:0x314347,roughness:.54,metalness:.47});
  const lining=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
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
  const contact=contactMap(shore.flatMap(s=>s.contacts));
  let x0,z0,version;
  const water=new Map();
  function updateWater(eye) {
    const x=eye.y>32?Infinity:Math.round(eye.x/8)*8,z=eye.y>32?Infinity:Math.round(eye.z/8)*8;
    if(x0===x&&z0===z&&version===road.version) return;
    x0=x;z0=z;version=road.version;
    for(const [mesh,base] of water) {
      if(mesh.geometry!==base) mesh.geometry.dispose();
      mesh.geometry=base;
    }
    water.clear();
    for(const tile of road.active.values()) for(const mesh of tile.wet) {
      const u=mesh.material.uniforms;
      u.contact.value=contact.texture;
      u.contactBox.value=contact.box;
      const g=mesh.geometry;
      if(!g.boundingBox) g.computeBoundingBox();
      const {min,max}=g.boundingBox;
      if(x<min.x-16||x>max.x+16||z<min.z-16||z>max.z+16) continue;
      water.set(mesh,g);
      mesh.geometry=refine(g,x,z,mobile);
    }
  }
  const pool=[...sights.choices.values()].find(v=>v.e.h.name==='Christian Science Reflecting Pool');
  function reflectors(draw) {
    for(const mesh of banks) draw(mesh,'shore');
    for(const {world} of blocks.districts) for(const m of world.buildingGroup.children) {
      if(m.visible||m.userData.detailed) draw(m,'building');
    }
    for(const {heroes} of sights.sets) heroes.group.traverseVisible(m=>{
      if(m.isMesh&&!m.isInstancedMesh&&m.geometry.attributes.color) draw(m,'hero');
    });
  }
  const mirror=reflection(renderer,{buildingGroup:{children:[]},shoreMeshes:[],gardenCentre:world.gardenCentre,poolCentre:pool,reflectors,updateWater},camera,light,mobile,'one',far.mirror);
  return {...mirror,dispose(){contact.texture.dispose();mirror.dispose();}};
}
