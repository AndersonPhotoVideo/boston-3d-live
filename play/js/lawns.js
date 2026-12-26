import * as T from '../vendor/three.module.min.js';
// Patches of paving laid over the lawn (statues-east.js pad()): no blades stand inside them. The blades are dropped as they are drawn,
// after patch() has rolled them, so the random sequence, and every tree, lamp and car, stays exactly as it was.
export const lawnCuts=new Map();   // key -> {world, inside(x,z)}

// Keep the walker's patch small. Index the triangles we actually render, so
// the blade roots follow Beacon Hill and the exact sides of paths and ponds.
function lawnSampler(world) {
  const cells=new Map(), key=(x,z)=>Math.floor(x/12)*65536+Math.floor(z/12);
  const layers=[];
  for(const [layer,name] of ['parks','ponds','paths','roads'].entries()){
    const geo=world.group.getObjectByName(name)?.geometry;
    if(!geo)continue;
    const p=geo.attributes.position.array,ix=geo.index.array;
    layers[layer]={p,ix};
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
      const x=p[a],z=p[a+2],u=p[b]-x,v=p[b+2]-z,s=p[c]-x,t=p[c+2]-z;
      const det=u*t-v*s;
      if(Math.abs(det)<1e-6)continue;
      const x0=Math.floor(Math.min(x,p[b],p[c])/12),x1=Math.floor(Math.max(x,p[b],p[c])/12);
      const z0=Math.floor(Math.min(z,p[b+2],p[c+2])/12),z1=Math.floor(Math.max(z,p[b+2],p[c+2])/12);
      for(let j=x0;j<=x1;j++)for(let k=z0;k<=z1;k++){
        const id=j*65536+k;
        let cell=cells.get(id);
        if(!cell){
          if(layer!==0)continue;
          cells.set(id,cell=[]);
        }
        cell.push(i*4+layer);
      }
    }
  }
  return (x,z)=>{
    const cell=cells.get(key(x,z));
    if(!cell)return;
    for(let i=cell.length-1;i>=0;i--){
      const ref=cell[i],layer=ref&3,j=ref>>>2,{p,ix}=layers[layer];
      const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3;
      const u=p[b]-p[a],v=p[b+2]-p[a+2],s=p[c]-p[a],t=p[c+2]-p[a+2];
      const det=u*t-v*s,dx=x-p[a],dz=z-p[a+2];
      const w=dx*(t/det)-dz*(s/det),h=dz*(u/det)-dx*(v/det);
      if(w>=0&&h>=0&&w+h<=1)return layer===0?p[a+1]+(p[b+1]-p[a+1])*w+(p[c+1]-p[a+1])*h:undefined;
    }
  };
}

// Indexed, tapered blades. Each clump shares one transform and a local tint.
function tuft(mobile) {
  const p=[],n=[],colors=[],index=[];
  for(let j=0;j<(mobile?5:9);j++){
    const a=j*2.4,s=Math.sin(a),c=Math.cos(a),r=.026+.013*(j%4);
    const x=c*r,z=s*r,h=.052+.009*((j*3)%7),w=.006+.0013*(j%3);
    const base=p.length/3;
    for(const [y,reach,width,light] of [[-.005,0,1,.32],[.57*h,.013,.76,.86],[h,.048,0,1.42]]){
      for(const side of (width?[-1,1]:[0])){
        p.push(x+c*reach+s*w*side*width,y,z+s*reach-c*w*side*width);
        n.push(c*.38,.925,s*.38);
        colors.push(light,light,light*(.73+j*.047));
      }
    }
    index.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4);
  }
  const geo=new T.BufferGeometry();
  for(const [name,data] of [['position',p],['color',colors],['normal',n]])
    geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geo.setIndex(index);
  return geo;
}

export function plantLawns(world,mobile) {
  if(!world.group.getObjectByName('parks'))return;
  const sample=lawnSampler(world),cache=new Map(),cut=(px,pz)=>{for(const c of lawnCuts.values())if(c.world===world&&c.inside(px,pz))return true;return false;};
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide});
  const far=mobile?6.5:10;
  material.onBeforeCompile=shader=>{
    shader.uniforms.breeze=world.materials.river.uniforms.time;
    shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float d=distance(cameraPosition,instanceMatrix[3].xyz);
      float keep=1.-smoothstep(${(far-4).toFixed(1)},${far.toFixed(1)},d);
      transformed*=keep;
      transformed.x+=transformed.y*transformed.y*1.42*sin(dot(instanceMatrix[3].xz,vec2(.83,1.5))-breeze*2.17);
      transformed.y-=.006*(1.-keep);
    `);
    // Both sides receive the upward canopy lighting; the root stays dark.
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal *= faceDirection;');
  };
  material.customProgramCacheKey=()=> 'lawn-'+far;
  const mesh=new T.InstancedMesh(tuft(mobile),material,mobile?5200:13400);
  mesh.name='Meadow grass';mesh.receiveShadow=true;mesh.count=0;
  world.group.add(mesh);
  const matrix=new T.Matrix4(),color=new T.Color();
  function patch(i,j){
    let seed=Math.imul(i,2654435761)^Math.imul(j,139531);
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const clumps=[],grid=mobile?9:11;
    for(let u=0;u<grid;u++)for(let v=0;v<grid;v++){
      const x=2*(i+(u+rand())/grid),z=2*(j+(v+rand())/grid),y=sample(x,z);
      if(y===undefined)continue;
      const a=rand()*Math.PI*2,q=rand(),variation=Math.sin(x*1.7+Math.cos(z))*.17+Math.sin(z*.78-x*.4)*.11;
      const h=.68+q*.58+variation;
      const tint=.75+rand()*.68+variation;
      clumps.push({x,z,y,h,a,tint,dry:rand()>.963});
    }
    return clumps;
  }
  let lastX=Infinity,lastZ=Infinity,cutSeen=0;
  return (x,z,high)=>{
    if(high){mesh.visible=false;lastX=Infinity;return;}
    const cx=Math.floor(x/2),cz=Math.floor(z/2);
    if(cx===lastX&&cz===lastZ&&cutSeen===lawnCuts.size)return;
    lastX=cx;lastZ=cz;cutSeen=lawnCuts.size;
    const r=Math.ceil((far+2)/2);
    mesh.count=0;
    for(const [id,tile] of cache)if(Math.abs(tile.i-cx)>r||Math.abs(tile.j-cz)>r)cache.delete(id);
    for(let i=cx-r;i<=cx+r;i++)for(let j=cz-r;j<=cz+r;j++){
      const id=i*65536+j;
      if(!cache.has(id))cache.set(id,{i,j,data:patch(i,j)});
      for(const b of cache.get(id).data){
        if((b.x-x)**2+(b.z-z)**2>(far+1.5)**2)continue;if(lawnCuts.size&&cut(b.x,b.z))continue;
        if(mesh.count>=mesh.instanceMatrix.count)break;
        const c=Math.cos(b.a),s=Math.sin(b.a);
        matrix.set(c,0,s,b.x,0,b.h,0,b.y,-s,0,c,b.z,0,0,0,1);
        mesh.setMatrixAt(mesh.count,matrix);
        color.setHex(b.dry?0x978448:0x567329).multiplyScalar(b.tint);
        mesh.setColorAt(mesh.count++,color);
      }
    }
    mesh.visible=mesh.count>0;
    if(mesh.visible){
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
      mesh.computeBoundingSphere();
    }
  };
}
