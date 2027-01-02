import * as T from 'three';
import { KEYS,MAPS,corners,convert } from './aerial/maps.js';

const plots=KEYS.map(key=>{
  const ring=corners(key).map(p=>convert(key,'common',...p));
  return {ring,sides:ring.map(([x,z],i)=>{
    const [a,b]=ring[(i+1)%4],l=Math.hypot(a-x,b-z);
    return {x,z,l,u:(a-x)/l,v:(b-z)/l};
  })};
});
const holds=(plot,x,z)=>plot.sides.every(s=>(x-s.x)*s.v-(z-s.z)*s.u<0);
function clipped(ring,side) {
  const out=[],far=([x,z])=>(x-side.x)*side.v-(z-side.z)*side.u;
  for(let i=0;i<ring.length;i++) {
    const a=ring[i],b=ring[(i+1)%ring.length],p=far(a),q=far(b);
    if(p<=0) out.push(a);
    if(p<0!==q<0&&p!==q) {const t=p/(p-q);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
  }
  return out;
}

const sharedSide=(x,z)=>plots.some(({sides})=>sides.some(s=>{
  const along=(x-s.x)*s.u+(z-s.z)*s.v;
  return Math.abs((x-s.x)*s.v-(z-s.z)*s.u)<.7&&along>-1&&along<s.l+1;
}));

export function createSkirts(road,top=.17,step=12) {
  const found=new WeakMap(),paints=new Map(),shown=[];
  let version=-1;
  function borders(geometry,size) {
    let list=found.get(geometry);
    if(list) return list;
    list=[];
    const p=geometry.attributes.position.array,I=geometry.index.array,edges=new Map();
    const name=i=>Math.round(p[i*3]*50)+'_'+Math.round(p[i*3+2]*50),line=v=>Math.abs(v-Math.round(v/size)*size)<.05;
    for(let t=0;t<I.length;t+=3) for(let k=0;k<3;k++) {
      const a=I[t+k],b=I[t+(k+1)%3],m=name(a),n=name(b);
      if(m===n) continue;
      const id=m<n?m+'|'+n:n+'|'+m;
      if(edges.has(id)) edges.set(id,null);
      else edges.set(id,[a,b,I[t+(k+2)%3]]);
    }
    for(const e of edges.values()) {
      if(!e) continue;
      const [ax,az,bx,bz,cx,cz]=e.flatMap(i=>[p[i*3],p[i*3+2]]);
      if(!(line(ax)&&line(bx)&&Math.abs(ax-bx)<.1||line(az)&&line(bz)&&Math.abs(az-bz)<.1||sharedSide(ax,az)&&sharedSide(bx,bz)&&sharedSide((ax+bx)/2,(az+bz)/2))) continue;
      const l=Math.hypot(bx-ax,bz-az);
      let u=(bz-az)/l,v=(ax-bx)/l;
      if((cx-ax)*u+(cz-az)*v>0) {u=-u;v=-v;}
      const y=p[e[0]*3+1],n=Math.ceil(l/step);
      for(let k=0;k<n;k++) list.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n,ax+(bx-ax)*(k+1)/n,az+(bz-az)*(k+1)/n,u,v,y]);
    }
    found.set(geometry,list);
    return list;
  }
  function paint(from) {
    let mat=paints.get(from);
    if(mat) return mat;
    mat=from.clone();
    mat.uniforms=from.uniforms;
    mat.side=T.DoubleSide;
    mat.stencilWrite=false;
    mat.vertexShader='attribute float rise;\n'+from.vertexShader.replace('vec4(p,1.)','vec4(p+vec3(0.,rise,0.),1.)');
    paints.set(from,mat);
    return mat;
  }
  function clear() {for(const m of shown) {m.removeFromParent();m.geometry.dispose();}shown.length=0;}
  function update(flat) {
    if(road.version===version) return;
    version=road.version;
    clear();
    const size=road.size,sets=new Map();
    for(const tile of road.active.values()) for(const mesh of tile.wet) {
      if(!flat(mesh)) continue;
      for(const e of borders(mesh.geometry,size)) {
        const x=(e[0]+e[2])/2+e[4]*2,z=(e[1]+e[3])/2+e[5]*2;
        if(road.active.has(Math.floor(x/size)+'_'+Math.floor(z/size))&&plots.some(o=>holds(o,x,z))) continue;
        let set=sets.get(mesh.material);
        if(!set) sets.set(mesh.material,set={at:[],rise:[],index:[],like:mesh,parent:tile.group.parent});
        const n=set.at.length/3,r=top-e[6];
        set.at.push(e[0],e[6],e[1],e[2],e[6],e[3],e[2],e[6],e[3],e[0],e[6],e[1]);
        set.rise.push(0,0,r,r);
        set.index.push(n,n+1,n+2,n,n+2,n+3);
      }
    }
    for(const [material,{at,rise,index,like,parent}] of sets) {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(at,3));
      g.setAttribute('rise',new T.Float32BufferAttribute(rise,1));
      g.setIndex(index);
      const mesh=new T.Mesh(g,paint(material));
      mesh.name='water skirt';
      mesh.renderOrder=like.renderOrder+.01;
      parent.add(mesh);
      shown.push(mesh);
    }
  }
  return {update,paint,dispose() {clear();for(const m of paints.values()) m.dispose();}};
}

const FLAT='uniform vec4 box; vec4 down(vec2 at){return vec4((at-box.xy)*box.zw*2.-1.,0.,1.);}';

export function createShoreline(renderer,light,mobile) {
  const u=light.reflection,box={value:new T.Vector4()};
  const WIDE=1200,NEAR=mobile?112:144,wideSize=mobile?512:1024,nearSize=mobile?512:768;
  const scene=new T.Scene(),screen=new T.Scene(),eye=new T.Camera();
  const plain=(color,vertex='void main(){gl_Position=down((modelMatrix*vec4(position,1.)).xz);}')=>new T.ShaderMaterial({uniforms:{box},side:T.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:FLAT+vertex,fragmentShader:`void main(){gl_FragColor=vec4(${color}.);}`});
  const wet=plain('1'),dry=plain('0'),sea=plain('1','attribute vec2 at; void main(){gl_Position=down((modelMatrix*vec4(at.x,0.,at.y,1.)).xz);}');
  const target=(side,format=T.RGFormat)=>new T.WebGLRenderTarget(side,side,{depthBuffer:false,format});
  const raw=target(wideSize),half=target(wideSize),wide=target(wideSize),rawNear=target(nearSize),near=target(nearSize);
  const blur=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{from:{value:null},step_:{value:new T.Vector2()},far:{value:new T.Vector2()}},
    vertexShader:'varying vec2 q; void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 q; uniform sampler2D from; uniform vec2 step_,far;
    void main(){
      vec2 sum=vec2(0.);float all=0.;
      for(int i=-8;i<=8;i++){float k=float(i)/8.,w=exp(-3.2*k*k);sum+=w*vec2(texture2D(from,q+step_*k).r,texture2D(from,q+far*k).g);all+=w;}
      gl_FragColor=vec4(sum/all,0.,1.);
    }`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),blur);
  quad.frustumCulled=false;
  screen.add(quad);
  const pads=new T.Mesh(new T.BufferGeometry(),dry),walls=new T.Mesh(new T.BufferGeometry(),dry);
  pads.renderOrder=1;walls.renderOrder=3;
  pads.frustumCulled=walls.frustumCulled=false;
  scene.add(pads,walls);
  const proxies=new Map();
  let beyond=null,version=-1;
  function rects(mesh,list) {
    const at=new Float32Array(list.length*12),index=new Uint32Array(list.length*6);
    list.forEach((r,i)=>{
      for(let k=0;k<4;k++) at.set([r[k][0],0,r[k][1]],i*12+k*3);
      index.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);
    });
    mesh.geometry.dispose();
    mesh.geometry=new T.BufferGeometry();
    mesh.geometry.setAttribute('position',new T.BufferAttribute(at,3));
    mesh.geometry.setIndex(new T.BufferAttribute(index,1));
  }
  function contacts(lines) {
    rects(walls,lines.map(([x,z,a,b,w])=>{
      const dx=a-x,dz=b-z,l=Math.hypot(dx,dz)||1,u=dx/l*w/2,v=dz/l*w/2;
      return [[x-u-v,z-v+u],[x-u+v,z-v-u],[a+u+v,b+v-u],[a+u-v,b+v+u]];
    }));
  }
  function surround(mesh) {
    if(beyond||!mesh) return;
    beyond=new T.Mesh(mesh.geometry,sea);
    beyond.frustumCulled=false;
    beyond.matrixAutoUpdate=false;
    beyond.matrixWorldAutoUpdate=false;
    beyond.matrixWorld=mesh.matrixWorld;
    scene.add(beyond);
  }
  function gather(tiles,size) {
    for(const q of proxies.values()) q.visible=false;
    const squares=[];
    for(const tile of tiles) {
      const [i,j]=tile.id.split('_').map(Number);
      for(const plot of plots) {
        let ring=[[i*size,j*size],[i*size+size,j*size],[i*size+size,j*size+size],[i*size,j*size+size]];
        for(const side of plot.sides) ring=clipped(ring,side);
        for(let k=2;k<ring.length;k++) squares.push([ring[0],ring[k-1],ring[k],ring[k]]);
      }
      for(const mesh of tile.wet) {
        let q=proxies.get(mesh);
        if(!q) {
          q=new T.Mesh(mesh.geometry,wet);
          q.frustumCulled=false;
          q.renderOrder=2;
          proxies.set(mesh,q);
          scene.add(q);
        }
        q.visible=true;
      }
    }
    for(const [mesh,q] of proxies) if(!q.visible) {scene.remove(q);proxies.delete(mesh);}
    rects(pads,squares);
  }
  function pass(from,to,a,b,c,d) {
    blur.uniforms.from.value=from.texture;
    blur.uniforms.step_.value.set(a,b);
    blur.uniforms.far.value.set(c,d);
    renderer.setRenderTarget(to);
    renderer.render(screen,eye);
  }
  function draw(x,z,side,pixels,into) {
    const unit=side/pixels;
    x=Math.round(x/unit)*unit;z=Math.round(z/unit)*unit;
    box.value.set(x-side/2,z-side/2,1/side,1/side);
    renderer.setRenderTarget(into);
    renderer.render(scene,eye);
    return box.value;
  }
  const wideAt=new T.Vector2(Infinity,0),nearAt=new T.Vector2(Infinity,0);
  function update(x,z,tiles,size,now) {
    const changed=now!==version;
    const a=changed||Math.hypot(x-wideAt.x,z-wideAt.y)>90,b=changed||Math.hypot(x-nearAt.x,z-nearAt.y)>6;
    if(!a&&!b) return;
    if(changed) {version=now;gather(tiles,size);}
    const was=renderer.getRenderTarget(),shadows=renderer.shadowMap.needsUpdate,clear=renderer.getClearAlpha();
    renderer.shadowMap.needsUpdate=false;
    renderer.setClearColor(0,1);
    if(a) {
      wideAt.set(x,z);
      u.shoreWideBox.value.copy(draw(x,z,WIDE,wideSize,raw));
      pass(raw,half,7.5/WIDE,0,34/WIDE,0);
      pass(half,wide,0,7.5/WIDE,0,34/WIDE);
      u.shoreWide.value=wide.texture;
    }
    if(b) {
      nearAt.set(x,z);
      u.shoreNearBox.value.copy(draw(x,z,NEAR,nearSize,rawNear));
      const k=.5/NEAR;
      pass(rawNear,near,k,k,k,k);
      pass(near,rawNear,k,-k,k,-k);
      u.shoreNear.value=rawNear.texture;
    }
    u.shoreOn.value=1;
    renderer.setRenderTarget(was);
    renderer.setClearColor(0,clear);
    renderer.shadowMap.needsUpdate=shadows;
  }
  function dispose() {
    u.shoreOn.value=0;u.shoreWide.value=u.shoreNear.value=null;
    for(const o of [raw,half,wide,rawNear,near,wet,dry,sea,blur,quad.geometry,pads.geometry,walls.geometry]) o.dispose();
    scene.clear();
  }
  return {update,contacts,surround,dispose};
}
