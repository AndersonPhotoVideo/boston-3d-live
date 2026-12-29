import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {SURF, applySurface} from './surfaces.js';
import {onTod} from './night.js';
import {connectWater} from './water.js';

function inside(x,z,r){
  let hit=false;
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    const a=r[i+1],b=r[j+1];
    if((a>z)!==(b>z)&&x<r[i]+(r[j]-r[i])*(z-a)/(b-a))hit=!hit;
  }
  return hit;
}
function regions(records){
  return records.map(r=>{
    let l=Infinity,t=l,h=-l,b=h;
    for(let i=0;i<r.length;i+=2){
      l=Math.min(l,r[i]);h=Math.max(h,r[i]);t=Math.min(t,r[i+1]);b=Math.max(b,r[i+1]);
    }
    return {l,t,h,b,r};
  });
}
function covers(list,x,z){
  for(let i=0;i<list.length;i++){
    const a=list[i];
    if(x>=a.l&&x<=a.h&&z>=a.t&&z<=a.b&&inside(x,z,a.r))return true;
  }
  return false;
}

export function* waterfront(world,data,group){
  const granite=applySurface(T,new T.MeshStandardMaterial({color:0x898680}),SURF.ASHLAR);
  const iron=new T.MeshStandardMaterial({color:0x314347,roughness:.54,metalness:.47});
  const stone=[],rails=[],bridge=[],contacts=[];
  // Dimensions in local tangent, height and depth. Merge all lengths by finish.
  function beam(list,x,z,dx,dz,w,y,h,depth){
    const g=new T.BoxGeometry(w,h,depth);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(i<8?depth:w),uv.getY(i)*(i>=8&&i<16?depth:h));
    list.push(g.rotateY(-Math.atan2(dz,dx)).translate(x,y,z));
  }
  const over=world.overpass?.held;
  const spans=[];
  for(const [type,w,,flags,f] of data.roads)if(flags&2&&!(flags&12)&&type<12)for(let i=2;i<f.length;i+=2)spans.push([f[i-2],f[i-1],f[i]-f[i-2],f[i+1]-f[i-1],w/2+1.7]);
  const crossed=(x,z)=>spans.some(([a,b,dx,dz,h])=>{const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a-dx*t,z-b-dz*t)<h;});
  function open(line,gap){
    const runs=[];let run=[line[0],line[1]],cut=false;
    for(let i=2;i<line.length;i+=2){
      const x=line[i-2],z=line[i-1],dx=line[i]-x,dz=line[i+1]-z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25));
      let was=gap(x,z);
      for(let j=1;j<=n;j++){
        const px=x+dx*j/n,pz=z+dz*j/n,now=gap(px,pz);
        if(now!==was){cut=true;if(now){run.push(px-dx/n,pz-dz/n);runs.push(run);run=[]}else run=[px,pz]}
        was=now;
      }
      if(!was)run.push(line[i],line[i+1]);
    }
    if(run.length>2)runs.push(run);
    return cut?runs:[line];
  }
  function* seawall(line,port){
    for(const r of port?open(line,crossed):over?open(line,(x,z)=>over(x,z)!==null):[line])for(let i=2;i<r.length;i+=2){
      if(i%40===0)yield;
      const x=(r[i]+r[i-2])/2,z=(r[i+1]+r[i-1])/2;
      const dx=r[i]-r[i-2],dz=r[i+1]-r[i-1],length=Math.hypot(dx,dz);
      if(length<.2||(!port&&(Math.abs(x)>690||z< -755||z> -450)))continue;
      contacts.push([r[i-2],r[i-1],r[i],r[i+1],.52]);
      beam(stone,x,z,dx,dz,length+.1,-.25,.96,.52);
      beam(stone,x,z,dx,dz,length+.08,.24,.15,.64);
      if(port&&length>5){
        for(let j=0;j<length;j+=5.5){
          const t=j/length-.5;
          beam(rails,x+dx*t,z+dz*t,dx,dz,.21,.58,.57,.21);
          beam(rails,x+dx*t,z+dz*t,dx,dz,.32,.9,.09,.27);
        }
      }
    }
  }
  if(data.gardenBridge){
    // A crowned walkway, granite piers and cast iron lattice follow the
    // mapped footbridge centre line. The walking surface uses the same curve.
    const [x0,z0,x1,z1]=data.gardenBridge;
    const L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L;
    const x=(x0+x1)/2,z=(z0+z1)/2,hw=2.18;
    world.gardenCentre={x,z};
    // The mapped lamps on the span are already built into the four stone
    // towers below. Ground-level duplicates would hang beneath the deck.
    for(let i=data.lamps.length-2;i>=0;i-=2){
      const dx=data.lamps[i]-x,dz=data.lamps[i+1]-z;
      if(Math.abs(dx*ux+dz*uz)<L*.4&&Math.abs(dz*ux-dx*uz)<hw+.55)data.lamps.splice(i,2);
    }
    const P=(s,t)=>[x+s*ux-t*uz,z+s*uz+t*ux];
    const deck=s=>.16+1.82*Math.max(0,1-(2*s/L)**2);
    const base=world.pavementY;
    world.pavementY=(px,pz)=>{
      const dx=px-x,dz=pz-z,s=dx*ux+dz*uz;
      return Math.abs(s)<=L/2&&Math.abs(dz*ux-dx*uz)<hw?deck(s):base(px,pz);
    };
    bridge.push({x,z,L,hw,ux,uz});
    function piece(list,s,t,y,w,h,d,angle=0){
      const [px,pz]=P(s,t),g=new T.BoxGeometry(w,h,d);
      list.push(g.rotateZ(angle).rotateY(-Math.atan2(uz,ux)).translate(px,y,pz));
    }
    const count=40,step=L/count;
    for(let i=0;i<count;i++){
      if(i%8===0)yield;
      const s=(i+.5)*step-L/2,h=deck(s);
      const diff=deck(s+step/2)-deck(s-step/2),a=Math.atan2(diff,step);
      const w=Math.hypot(diff,step)+.025;
      piece(stone,s,0,h-.21,w,.42,hw*2,a);
      for(const t of [-hw,hw]){
        piece(rails,s,t,h+.56,.063,1.16,.065);
        for(const y of [-.32,.09,1.08])piece(rails,s,t,h+y,w,y<0?.32:.075,.14,a);
        for(const dy of [-.92,.92])piece(rails,s,t,h+.58,Math.hypot(step,diff+dy),.047,.055,Math.atan2(diff+dy,step));
      }
    }
    for(const t of [-hw,hw]){
      yield;
      world.addObstacle([P(-L/2,t-.07),P(L/2,t-.07),P(L/2,t+.07),P(-L/2,t+.07)]);
      for(const s of [-L*.24,L*.24]){
        const h=deck(s);
        piece(stone,s,t*.78,h/2-.6,1.97,h+1.2,2.13);
        contacts.push([...P(s-.5,t*.78),...P(s+.5,t*.78),2.13]);
        piece(stone,s,t,h+1.48,.79,3,.87);
        for(const k of [.21,2.7,3])piece(stone,s,t,h+k,1.19,.2,1.13);
        piece(rails,s,t,h+3.58,.12,1,.12);
        const [px,pz]=P(s,t);
        stone.push(new T.SphereGeometry(.32,10,8).translate(px,h+4.26,pz));
      }
      const cable=s=>deck(s)+1.17+1.57*(s/(L*.24))**2;
      for(let j=-12;j<12;j++){
        const s=j*L*.02,y=cable(s),dy=cable(s+L*.02)-y;
        piece(rails,s+L*.01,t,y+dy*.5,Math.hypot(L*.02,dy)+.02,.095,.095,Math.atan2(dy,L*.02));
        piece(rails,s,t,(y+deck(s)+1)/2,.041,y-deck(s)-1,.047);
      }
    }
  }
  yield;
  if(data.shore)for(const r of data.shore)yield* seawall(r,true);
  yield;
  const parks=data.river.length?regions(data.parks.map(p=>p[2])):[];
  if(data.meta.rotationDeg){
    // The two Copley fountain polygons share their long inner edge. Keep
    // that spillway open and return a jointed granite coping around the rest.
    for(const r of data.water){
      if(r[0]<120||r[0]>147||r[1]<38||r[1]>56)continue;
      for(let i=2;i<r.length;i+=2){
        const dx=r[i]-r[i-2],dz=r[i+1]-r[i-1],L=Math.hypot(dx,dz);
        if(L<.1||(L>17&&r[i+1]<43))continue;
        const x=(r[i-2]+r[i])/2,z=(r[i-1]+r[i+1])/2;
        contacts.push([r[i-2],r[i-1],r[i],r[i+1],.61]);
        beam(stone,x,z,dx,dz,L+.13,.015,.76,.62);
        const count=Math.ceil(L/1.28);
        for(let j=0;j<count;j++){
          const t=(j+.5)/count-.5;
          beam(stone,x+t*dx,z+t*dz,dx,dz,L/count-.014,.46,.16,.81);
        }
        beam(stone,x,z,dx,dz,L,.183,.09,.97);
      }
    }
    for(const [kind,name,r] of data.parks)if(name==='Charles River Esplanade'&&r.length>30)yield* seawall(r,false);
    // Granite piers and continuous pedestrian railings follow mapped bridge
    // centre lines. Keep the crossing deck at the existing network elevation.
    // Stretches that overpasses.js lifted onto a deck over Storrow Drive are not at the water: only the parts left
    // at street level get piers and rails here.
    for(const [index,[type,w,ni,flags,whole]] of data.roads.entries()){
      if(!(flags&2)||flags&12||whole[1]>-425)continue;
      yield;
      const parts=world.overpass?.groundParts(index);
      for(const line of parts?parts.map(p=>p.flatMap(q=>q)):[whole])
      for(let i=2;i<line.length;i+=2){
        const x=(line[i]+line[i-2])/2,z=(line[i+1]+line[i-1])/2;
        const dx=line[i]-line[i-2],dz=line[i+1]-line[i-1],L=Math.hypot(dx,dz);
        if(L<.5||over&&L<4&&(over(line[i-2],line[i-1])!==null||over(line[i],line[i+1])!==null))continue;
        const ux=dx/L,uz=dz/L,hw=w/2+(type<12?1.7:.16);
        bridge.push({x,z,ux,uz,hw,L});
        beam(stone,x,z,dx,dz,L+.05,-.19,.36,hw*2);
        for(const sign of [-1,1]){
          const px=x-sign*uz*hw,pz=z+sign*ux*hw;
          beam(stone,px,pz,dx,dz,L,.08,.29,.29);
          for(const h of [.54,1.09])beam(rails,px,pz,dx,dz,L+.05,h,.072,.088);
          for(let j=0;j<L;j+=3)beam(rails,px+ux*(j-L/2),pz+uz*(j-L/2),dx,dz,.097,.58,1.06,.097);
        }
        for(let j=12;j<L;j+=23){
          const px=x+ux*(j-L/2),pz=z+uz*(j-L/2),half=hw*.96;
          beam(stone,px,pz,dx,dz,2.1,-.67,1.2,half*2);
          contacts.push([px-uz*half,pz+ux*half,px+uz*half,pz-ux*half,2.1]);
        }
      }
    }
  }
  yield;
  world.shoreMeshes=[];
  for(const [list,m] of [[stone,granite],[rails,iron]]){
    if(!list.length){m.dispose();continue;}
    const mesh=new T.Mesh(mergeGeometries(list),m);
    for(const part of list)part.dispose();
    mesh.receiveShadow=true;group.add(mesh);world.shoreMeshes.push(mesh);
    yield;
  }
  world.recordShore?.(contacts,bridge);
  world.updateWater=connectWater(world,contacts);
  return waterTest(data,bridge,parks);
}

export function waterTest(data,bridge=[],parks=regions(data.parks.map(p=>p[2]))){
  const river=regions(data.river),ponds=regions(data.water);
  return (x,z)=>{
    if(!covers(ponds,x,z)&&(!covers(river,x,z)||covers(parks,x,z)))return false;
    for(let i=0;i<bridge.length;i++){
      const a=bridge[i],dx=x-a.x,dz=z-a.z;
      if(Math.abs(dx*a.ux+dz*a.uz)<=a.L*.5+.5&&Math.abs(dx*a.uz-dz*a.ux)<a.hw-.14)return false;
    }
    return true;
  };
}

// Project a cached mirror of the real skyline onto the ripples. The proxy
// shares immutable footprint buffers with the district and owns only its
// unlit material. No second full-detail city or recursive water rendering.
export function reflection(renderer,world,camera,light,mobile,key='',beyond=null){
  const scene=new T.Scene(),mirror=new T.PerspectiveCamera();
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:0xa6b6c9});
  // By night the skyline in the water is dark with lit windows (the same cell pattern as the low-detail tiles in world.js).
  const dark={value:0};
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uNight=dark;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMass;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvMass=vec3(uv,normal.y);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMass;\nuniform float uNight;')
      .replace('#include <color_fragment>',`#include <color_fragment>
      if(uNight>0.){
        vec2 cell=vMass.xy/vec2(2.42,3.51);
        vec2 cw=max(fwidth(cell),vec2(.001));
        vec2 m=abs(fract(cell)-.5);
        vec2 wm=1.-smoothstep(vec2(.254,.30)-cw*.55,vec2(.254,.30)+cw*.55,m);
        float fade=1.-smoothstep(.25,.82,max(cw.x,cw.y));
        float opening=mix(.32,wm.x*wm.y,fade);
        float v=fract(sin(dot(floor(cell),vec2(19.62,21.91)))*652.3);
        float bs=fract(sin(dot(vColor.rgb,vec3(127.1,311.7,74.7)))*43758.5);
        float occ=mix(.3,.64,bs);
        float on=mix(occ*.85,step(1.-occ,v),fade);
        vec3 lamp=mix(vec3(1.,.58,.27),vec3(1.,.77,.5),fract(bs*5.3));
        vec3 night=vec3(.01,.014,.03)+lamp*opening*on*(1.-step(.5,vMass.z))*2.2;
        diffuseColor.rgb=mix(diffuseColor.rgb,night,uNight);
      }`);
  };
  mat.customProgramCacheKey=()=>'boston-mirror-night';
  onTod('mirror'+(key&&':'+key),cur=>{dark.value=cur.night;});   // one hook per district: a district held aside keeps its own
  const blocks=world.buildingGroup.children.map(mesh=>{
    const proxy=new T.Mesh(mesh.geometry,mat);
    scene.add(proxy);
    return {mesh,proxy};
  });
  const shore=new T.MeshBasicMaterial({color:0x635f57,side:T.DoubleSide});
  for(const mesh of world.shoreMeshes)scene.add(new T.Mesh(mesh.geometry,shore));
  const dir=new T.Vector3(),last=new T.Vector3(),from=new T.Vector3(Infinity,0,0),look=new T.Vector3();
  let target,lastBuilt=0;
  const u=light.reflection;
  // Hero buildings (the Christian Science Center around its Reflecting Pool) are not in buildingGroup: mirror them too.
  // Round the Reflecting Pool only: a cheap sky in the mirror, so the pool shows the sky and not just a dark bank.
  const skyGeo=new T.SphereGeometry(1,16,8),skyColours=[],skyTop=new T.Color('#86a6cf'),skyLow=new T.Color('#d4dce2'),tmp=new T.Color();
  for(let i=0;i<skyGeo.attributes.position.count;i++){const y=Math.max(0,skyGeo.attributes.position.getY(i));tmp.lerpColors(skyLow,skyTop,Math.pow(y,.6));skyColours.push(tmp.r,tmp.g,tmp.b);}
  skyGeo.setAttribute('color',new T.Float32BufferAttribute(skyColours,3));
  const skyMat=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,depthWrite:false,fog:false}),skyDome=new T.Mesh(skyGeo,skyMat);
  skyDome.scale.setScalar(1500);skyDome.frustumCulled=false;skyDome.renderOrder=-10;skyDome.visible=false;scene.add(skyDome);
  const heroProxies=new Map(),heroMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:0xa6b6c9});
  function mirrorHeroes(){
    if(world.reflectors){
      for(const proxy of heroProxies.values())proxy.visible=false;
      world.reflectors((mesh,kind)=>{
        let proxy=heroProxies.get(mesh);
        if(!proxy){
          proxy=new T.Mesh(mesh.geometry,kind==='building'?mat:kind==='shore'?shore:heroMat);
          proxy.matrixAutoUpdate=false;
          heroProxies.set(mesh,proxy);
          scene.add(proxy);
        }
        proxy.visible=true;
        proxy.geometry=mesh.geometry;
        proxy.matrix.copy(mesh.matrixWorld);
        proxy.matrixWorldNeedsUpdate=true;
      });
      for(const [mesh,proxy] of heroProxies)if(!proxy.visible){scene.remove(proxy);heroProxies.delete(mesh);}
      return;
    }
    const heroes=world.heroes;
    if(!heroes)return;
    heroes.group.updateMatrixWorld(true);
    heroes.group.traverse(m=>{
      if(!m.isMesh||!m.geometry.attributes.color)return;
      let proxy=heroProxies.get(m);
      if(!proxy){proxy=new T.Mesh(m.geometry,heroMat);proxy.matrixAutoUpdate=false;scene.add(proxy);heroProxies.set(m,proxy);}
      let seen=true;
      for(let o=m;o&&o!==heroes.group.parent;o=o.parent)if(!o.visible){seen=false;break;}
      proxy.visible=seen;
      proxy.matrix.copy(m.matrixWorld);proxy.matrixWorldNeedsUpdate=true;
    });
  }
  const size=mobile?256:512;
  // The shader programs the mirror draws with, so they can be linked before the frame that first needs them (walk.js).
  function compile(){
    mirrorHeroes();
    if(beyond)scene.add(beyond);   // the far shores (js/aerial/far.js), one group handed from district to district
    target??=new T.WebGLRenderTarget(size,size);
    const was=renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    try{return renderer.compile(scene,mirror);}finally{renderer.setRenderTarget(was);}
  }
  // lively: things move in the reflection, so draw it again every few frames even if you stand still.
  let since=0, turn=false;
  function refresh(active,lively=false){
    world.updateWater(camera.position,mobile);
    const centre=world.gardenCentre;
    const garden=centre && Math.hypot(camera.position.x-centre.x,camera.position.z-centre.z)<130;
    const pc=world.poolCentre,pool=!!pc && Math.hypot(camera.position.x-pc.x,camera.position.z-pc.z)<260;
    if(!active && !garden && !pool && camera.position.y<40){u.hasMirror.value=false;return;}
    u.hasMirror.value=true;
    camera.getWorldDirection(dir);
    const built=world.heroes?world.heroes.triangles:0,fresh=built!==lastBuilt;lastBuilt=built;
    if(!fresh&&target&&u.mirrorMap.value===target.texture&&light.rest&&(turn=!turn))return;
    if(!fresh&&!(lively&&++since>=(mobile?6+6*(light.rest||0):3))&&from.distanceToSquared(camera.position)<4&&last.dot(dir)>.996&&mirror.aspect===camera.aspect)return;
    target??=new T.WebGLRenderTarget(size,size);
    since=0;
    if(beyond&&beyond.parent!==scene)scene.add(beyond);
    u.mirrorMap.value=target.texture;   // a district kept aside and shown again takes the water back from the one it replaced
    last.copy(dir);from.copy(camera.position);
    mirror.copy(camera);
    mirror.position.y=(garden||pool ? -.6 : -1.2)-camera.position.y;
    dir.y*=-1;
    for(const {mesh,proxy} of blocks)proxy.visible=mesh.visible||!!mesh.userData.detailed;
    mirrorHeroes();
    skyDome.visible=pool&&!garden&&!active;
    if(skyDome.visible){skyDome.position.copy(mirror.position);skyMat.color.setScalar(.7+.3*T.MathUtils.smoothstep(light.dir.y,.1,.55));}
    mirror.lookAt(look.copy(mirror.position).add(dir));
    mirror.updateMatrixWorld();
    u.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    renderer.setClearColor(0,0);
    const shadows=renderer.shadowMap.needsUpdate;
    renderer.shadowMap.needsUpdate=false;
    renderer.setRenderTarget(target);
    renderer.render(scene,mirror);
    renderer.setRenderTarget(null);
    renderer.setClearColor(0,1);
    renderer.shadowMap.needsUpdate=shadows;
  }
  // A district is let go after the next one is on screen (walk.js): only take the mirror off the water if it is still this one's.
  return {refresh,compile,dispose(){if(target&&u.mirrorMap.value===target.texture){u.mirrorMap.value=null;u.hasMirror.value=false;}target?.dispose();mat.dispose();heroMat.dispose();skyGeo.dispose();skyMat.dispose();shore.dispose();scene.clear();}};
}
