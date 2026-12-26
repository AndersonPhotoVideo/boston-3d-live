import * as T from '../vendor/three.module.min.js';
import { convert } from './aerial/maps.js';
import { finish } from './steps.js';

export const flat=()=>0;
export function terrain(key){
  if(!['beacon','common','civic'].includes(key))return flat;
  const SIZE=4096, atX=new Float64Array(SIZE).fill(NaN), atZ=new Float64Array(SIZE), found=new Float64Array(SIZE);
  return (x,z)=>{
    const i=Math.imul(Math.round(x*64),73856093)^Math.imul(Math.round(z*64),19349663), k=(i^i>>>12)&SIZE-1;
    if(atX[k]===x&&atZ[k]===z)return found[k];
    atX[k]=x;atZ[k]=z;
    return found[k]=hillAt(key,x,z);
  };
}
function hillAt(key,x,z){
    const [east,south]=convert(key,'beacon',x,z);
    const [bx,bz]=convert(key,'backbay',x,z), toe=Math.max(24*T.MathUtils.smoothstep(-bz,585,606),.5*Math.max(0,-640-bz)), rise=T.MathUtils.smoothstep(bx-toe,718,795);
    if(!rise)return 0;
    const r=((east-164)/283)**2+((south-18)/238)**2;
    if(r>=4)return 0;
    const t=Math.min(1,(4-r)/3);
    const hill=21*Math.exp(-r)*t*t*(3-2*t);
    const d=Math.hypot(Math.max(0,Math.abs(east-358)-76),Math.max(0,Math.abs(south+37)-84));
    const u=Math.min(1,d/145);
    return rise*(12+(hill-12)*u*u*(3-2*u));
}
export function drape(obj,height){finish(drapeSteps(obj,height));}
export function* drapeSteps(obj,height){
  const own=new T.Matrix4(), at=new T.Matrix4(), v=new T.Vector3();
  const all=[];
  obj.traverse(o=>{if(o.geometry)all.push(o);});
  for(const o of all){
    yield;
    own.identity();
    for(let q=o;q&&q!==obj;q=q.parent){q.updateMatrix();own.premultiply(q.matrix);}
    if(o.isInstancedMesh){
      for(let i=0;i<o.count;i++){
        o.getMatrixAt(i,at);
        v.setFromMatrixPosition(at).applyMatrix4(own);
        at.elements[13]+=height(v.x,v.z)/(own.elements[5]||1);
        o.setMatrixAt(i,at);
      }
      o.instanceMatrix.needsUpdate=true;
      o.computeBoundingSphere();
      continue;
    }
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      v.set(p.getX(i),0,p.getZ(i)).applyMatrix4(own);
      p.setY(i,p.getY(i)+height(v.x,v.z)/(own.elements[5]||1));
      if(i%4000===3999)yield;
    }
    o.geometry.computeBoundingSphere();
  }
}
export function perch(g){
  const hill=terrain('beacon'), at=(x,z)=>convert('backbay','beacon',x,z), on=([e,s])=>e>-365&&e<-197&&s>8&&s<296;
  const box=new T.Box3().setFromObject(g);
  const [e,s]=at((box.min.x+box.max.x)/2,(box.min.z+box.max.z)/2), r=Math.hypot(box.max.x-box.min.x,box.max.z-box.min.z)/2;
  if(!(e+r>-365&&e-r<-197&&s+r>8&&s-r<296))return;
  drape(g,(x,z)=>on(at(x,z))?hill(...at(x,z)):0);
}
export function settleOn(key){
  const height=terrain(key);
  return height!==flat?g=>drape(g,height):key==='backbay'?perch:()=>{};
}
