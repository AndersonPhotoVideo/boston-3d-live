import * as T from '../vendor/three.module.min.js';
import { SURF_U } from './surfaces.js';
// Patches of paving laid over the lawn (statues-east.js pad()): no blades stand inside them. The blades are dropped as they are drawn,
// after patch() has rolled them, so the random sequence, and every tree, lamp and car, stays exactly as it was.
export const lawnCuts=new Map();   // key -> {world, inside(x,z)}

// Keep the walker's patch small. Index the triangles we actually render, so
// the blade roots follow Beacon Hill and the exact sides of paths and ponds.
export function lawnSampler(world,groups) {
  const cells=new Map(), wet=new Map(), key=(x,z)=>Math.floor(x/12)*65536+Math.floor(z/12);
  const layers=[];
  for(const [layer,name] of ['parks','ponds','paths','roads'].entries()){
    const geometries=groups?groups[layer]:[world.group.getObjectByName(name)?.geometry];
    for(const geo of geometries) {
      if(!geo)continue;
      const p=geo.attributes.position.array,ix=geo.index.array;
      const slot=layers.push({p,ix,layer})-1;
      for(let i=0;i<ix.length;i+=3){
        const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
        const x=p[a],z=p[a+2],u=p[b]-x,v=p[b+2]-z,s=p[c]-x,t=p[c+2]-z;
        const det=u*t-v*s;
        if(Math.abs(det)<1e-6)continue;
        const x0=Math.floor(Math.min(x,p[b],p[c])/12),x1=Math.floor(Math.max(x,p[b],p[c])/12);
        const z0=Math.floor(Math.min(z,p[b+2],p[c+2])/12),z1=Math.floor(Math.max(z,p[b+2],p[c+2])/12);
        for(let j=x0;j<=x1;j++)for(let k=z0;k<=z1;k++){
          const id=j*65536+k;
          if(layer===1){const w=wet.get(id);if(w)w.push(i,slot);else wet.set(id,[i,slot]);}
          let cell=cells.get(id);
          if(!cell){
            if(layer!==0)continue;
            cells.set(id,cell=[]);
          }
          cell.push(i,slot);
        }
      }
    }
  }
  const pond=(x,z)=>{
    const list=wet.get(key(x,z));
    if(!list)return false;
    for(let i=0;i<list.length;i+=2){
      const j=list[i],{p,ix}=layers[list[i+1]];
      const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
      const u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2];
      const det=u*t-v*s,dx=x-p[a],dz=z-p[a+2],w=(dx*t-dz*s)/det,h=(dz*u-dx*v)/det;
      if(w>=0&&h>=0&&w+h<=1)return true;
    }
    return false;
  };
  const shore=(x,z)=>{
    if(!wet.size||!wet.has(key(x,z))&&!wet.has(key(x-7,z-7))&&!wet.has(key(x-7,z+7))&&!wet.has(key(x+7,z-7))&&!wet.has(key(x+7,z+7)))return Infinity;
    for(const r of [.4,1,1.8,2.8,4,5.4,7])for(let k=0;k<12;k++)if(pond(x+r*Math.cos(k*.5236),z+r*Math.sin(k*.5236)))return r;
    return Infinity;
  };
  const height=(x,z)=>{
    const cell=cells.get(key(x,z));
    if(!cell)return;
    for(let i=cell.length-2;i>=0;i-=2){
      const j=cell[i],{p,ix,layer}=layers[cell[i+1]];
      const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
      const u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2];
      const det=u*t-v*s,dx=x-p[a],dz=z-p[a+2];
      const w=dx*(t/det)-dz*(s/det),h=dz*(u/det)-dx*(v/det);
      if(w>=0&&h>=0&&w+h<=1)return layer===0?p[a+1]+(p[b+1]-p[a+1])*w+(p[c+1]-p[a+1])*h:undefined;
    }
  };
  return {height,shore};
}

// Indexed, tapered blades. Each clump shares one transform and a local tint.
function tuft(mobile) {
  const p=[],n=[],colors=[],index=[];
  for(let j=0;j<(mobile?9:15);j++){
    const a=j*2.4,s=Math.sin(a),c=Math.cos(a),r=.026+.013*(j%4);
    const x=c*r,z=s*r,h=.06+.009*((j*3)%7),w=.0065+.0014*(j%3);
    const base=p.length/3;
    const bend=j<(mobile?2:4);
    const profile=bend?[[-.007,0,1,.43],[.57*h,.013,.76,.88],[h,.048,0,1.44]]:[[-.007,0,1,.48],[h,.018+.007*(j%5),0,1.46]];
    for(const [y,reach,width,light] of profile){
      for(const side of (width?[-1,1]:[0])){
        p.push(x+c*reach+s*w*side*width,y,z+s*reach-c*w*side*width);
        n.push(c*.38,.925,s*.38);
        colors.push(light*(.9+.04*(j%5)),light,light*(.74+(j%8)*.047));
      }
    }
    index.push(base,base+1,base+2);
    if(bend)index.push(base+1,base+3,base+2,base+2,base+3,base+4);
  }
  const geo=new T.BufferGeometry();
  for(const [name,data] of [['position',p],['color',colors],['normal',n]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geo.setIndex(index);
  return geo;
}

export function plantLawns(world,mobile,stream) {
  if(!stream&&!world.group.getObjectByName('parks'))return;
  const {height:sample,shore}=stream||lawnSampler(world),cache=new Map(),cut=stream?.cut||((px,pz)=>{for(const c of lawnCuts.values())if(c.world===world&&c.inside(px,pz))return true;return false;});
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide});
  const far=mobile?26:32,thick=mobile?6:6.5,grid=mobile?9:10,all=grid*grid,most=mobile?17000:27000;
  const walker={value:new T.Vector2()},grown={value:0},spread={value:1};
  material.onBeforeCompile=shader=>{
    shader.uniforms.breeze=stream?.time||world.materials.river.uniforms.time;
    shader.uniforms.walker=walker;
    shader.uniforms.grown=grown;
    shader.uniforms.spread=spread;
    shader.uniforms.lawnSky=SURF_U.uSkyGlow;
    shader.vertexShader='uniform float breeze,grown,spread;uniform vec2 walker;attribute float reach;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float d=distance(walker,instanceMatrix[3].xz);
      float keep=grown*(1.-smoothstep(reach*.72,reach,d/spread));
      transformed.xz*=keep*(1.+max(0.,d-4.)*.1);
      transformed.y*=keep*(1.+d*.012);
      transformed.x+=transformed.y*transformed.y*1.42*sin(dot(instanceMatrix[3].xz,vec2(.83,1.5))-breeze*2.17);
      transformed.y-=.006*(1.-keep);
    `);
    shader.fragmentShader='uniform float lawnSky;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(.46,.54,.78)*lawnSky;').replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal *= faceDirection;');
  };
  material.customProgramCacheKey=()=> 'lawn-spread';
  const mesh=new T.InstancedMesh(tuft(mobile),material,most);
  mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(most*3),3);
  const reaches=new T.InstancedBufferAttribute(new Float32Array(most),1);
  mesh.geometry.setAttribute('reach',reaches);
  mesh.name='Meadow grass';mesh.receiveShadow=true;mesh.count=0;mesh.visible=false;
  mesh.boundingSphere=new T.Sphere(new T.Vector3(),far+14);
  world.group.add(mesh);
  stream?.wire(mesh);
  const buffers=[mesh.instanceMatrix,mesh.instanceColor,reaches],color=new T.Color();
  for(const buffer of buffers)buffer.setUsage(T.DynamicDrawUsage);
  const order=Array.from({length:all},(_,k)=>k).sort((a,b)=>(a*37+11)%(all+2)-(b*37+11)%(all+2));
  const reachOf=k=>Math.min(far,thick*((k+.5)/all)**(-1/1.5));
  const wanted=gap=>{let n=0;while(n<all&&reachOf(n)>gap)n++;return n;};
  const around=[];
  for(let i=-Math.ceil(far/2)-2;i<=far/2+2;i++)for(let j=-Math.ceil(far/2)-2;j<=far/2+2;j++){
    const gap=Math.hypot(i,j)*2-3.2,need=wanted(gap);
    if(need&&gap<far)around.push({i,j,gap,need});
  }
  around.sort((a,b)=>a.gap-b.gap);
  function grow(tile,need){
    const {i,j}=tile,turn=(Math.imul(i,73856093)^Math.imul(j,19349663))>>>0;
    for(;tile.tried<need;tile.tried++){
      const k=tile.tried,spot=(order[k]+turn)%all;
      let seed=Math.imul(i,2654435761)^Math.imul(j,139531)^Math.imul(k+1,40503077);
      const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      rand();
      const x=2*(i+(Math.floor(spot/grid)+rand())/grid),z=2*(j+(spot%grid+rand())/grid),y=sample(x,z);
      if(y===undefined||lawnCuts.size&&cut(x,z))continue;
      const a=rand()*Math.PI*2,q=rand(),variation=Math.sin(x*1.7+Math.cos(z))*.17+Math.sin(z*.78-x*.4)*.11;
      const h=.68+q*.58+variation,tint=.75+rand()*.68+variation,c=Math.cos(a),s=Math.sin(a);
      color.setHex(rand()>.963?0x978448:0x567329).multiplyScalar(tint);
      tile.matrix.push(c,0,-s,0,0,h,0,0,s,0,c,0,x,y,z,1);
      tile.color.push(color.r,color.g,color.b);
      tile.reach.push(Math.min(reachOf(k),shore(x,z)*3));
    }
  }
  let lastX=Infinity,lastZ=Infinity,cutSeen=0,busy=false;
  function gather(cx,cz){
    const radius=spread.value;
    let room=radius<.6?540:mobile?1400:3000,n=0,height=0;
    busy=false;
    for(const a of around){
      const gap=a.gap/radius;
      if(gap>=far)break;
      const need=radius===1?a.need:Math.min(a.need,Math.ceil(all*(thick/Math.max(thick,gap))**1.5));
      const i=cx+a.i,j=cz+a.j,id=i*65536+j;
      let tile=cache.get(id);
      if(!tile)cache.set(id,tile={i,j,tried:0,matrix:[],color:[],reach:[]});
      if(tile.tried<need){
        if(room<=0){busy=true;continue;}
        room-=need-tile.tried;
        grow(tile,need);
      }
      for(let k=0;k<tile.reach.length&&n<most;k++){
        if(tile.reach[k]<=gap)continue;
        for(let m=0;m<16;m++)mesh.instanceMatrix.array[n*16+m]=tile.matrix[k*16+m];
        for(let m=0;m<3;m++)mesh.instanceColor.array[n*3+m]=tile.color[k*3+m];
        reaches.array[n]=tile.reach[k];
        height+=tile.matrix[k*16+13];n++;
      }
    }
    mesh.count=n;
    if(n)mesh.boundingSphere.center.set(cx*2+1,height/n,cz*2+1);
    for(const b of buffers){b.clearUpdateRanges();b.addUpdateRange(0,n*b.itemSize);b.needsUpdate=true;}
    const r=far/2+4;
    for(const [id,tile] of cache)if(Math.abs(tile.i-cx)>r||Math.abs(tile.j-cz)>r)cache.delete(id);
  }
  return Object.assign((x,z,high,driving)=>{
    if(high){
      mesh.visible=false;grown.value=0;
      if(lastX!==Infinity){lastX=Infinity;cache.clear();}
      return;
    }
    walker.value.set(x,z);
    const cx=Math.floor(x/2),cz=Math.floor(z/2);
    if(cutSeen!==lawnCuts.size){cutSeen=lawnCuts.size;cache.clear();lastX=Infinity;}
    const speed=driving?Math.abs(driving.car?.vx??18):0;
    const target=speed>9?.48:speed>3?.72:1;
    const prev=spread.value;
    spread.value+=Math.max(-.035,Math.min(.035,target-prev));
    if(busy||cx!==lastX||cz!==lastZ||spread.value>prev||prev!==target&&spread.value===target){
      lastX=cx;lastZ=cz;gather(cx,cz);
    }
    if(grown.value>0||!busy)grown.value=Math.min(1,grown.value+.04);
    mesh.visible=mesh.count>0&&grown.value>0;
  },{
    grass:(x,z)=>sample(x,z)!==undefined,
    invalidate(x,z,size) {
      for(const [id,t] of cache) {
        if(t.i*2+9<x||t.j*2+9<z||t.i*2-7>x+size||t.j*2-7>z+size) continue;
        cache.delete(id);
        lastX=Infinity;
      }
    }
  });
}
