import * as T from '../vendor/three.module.min.js';
import { SURF } from './surfaces.js';

const CELL=4,STEP=5,CARPET=[.0561,.1022,.0252];
const key=(x,z)=>Math.floor(x/CELL)*65536+Math.floor(z/CELL);

export function harvest(root,open) {
  const out=[],own=new T.Matrix4(),v=new T.Vector3();
  let green=false;
  root.traverse(m=>{
    const g=m.geometry,a=g?.attributes;
    if(!a?.surf||!a.color||!a.normal||m.isInstancedMesh)return;
    own.identity();
    for(let n=m;n&&n!==root;n=n.parent) {n.updateMatrix();own.premultiply(n.matrix);}
    const I=g.index?.array,total=I?I.length:a.position.count;
    for(let i=0;i<total;i+=3) {
      const j=I?I[i]:i;
      if(a.normal.getY(j)<.93)continue;
      const kind=Math.round(a.surf.getX(j)),r=a.color.getX(j),c=a.color.getY(j),b=a.color.getZ(j);
      const turf=kind===SURF.GRASS&&c>r*1.005&&c>b*1.3;
      green||=turf;
      for(let k=0;k<3;k++) {v.fromBufferAttribute(a.position,I?I[i+k]:i+k).applyMatrix4(own);out.push(v.x,v.y,v.z);}
      out.push(turf?1:0,r,c,b);
    }
  });
  return green||open?new Float32Array(out):null;
}

export function heroTurf(world,hill,changed) {
  const records=new Map(),live=[],v=new T.Vector3(),hit={y:0,r:1,g:1,b:1,mown:false};
  let job=null,cursor=0;

  function* scan(e,record) {
    const corner=new Float64Array(9),tris=[],cells=record.cells,from=e.turf,own=e.holder.matrixWorld;
    e.holder.updateWorldMatrix(true,false);
    for(let i=0,steps=0;i<from.length;i+=13) {
      if(++steps%1200===0)yield;
      let near=true,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
      for(let k=0;k<3&&near;k++) {
        v.set(from[i+k*3],from[i+k*3+1],from[i+k*3+2]).applyMatrix4(own);
        const rise=v.y-hill(v.x,v.z);
        near=rise<.8&&rise>-.6;
        corner[k*3]=v.x;corner[k*3+1]=v.y;corner[k*3+2]=v.z;
        x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);
      }
      if(!near)continue;
      const [x,y,z,bx,by,bz,cx,cy,cz]=corner;
      if(Math.abs((bx-x)*(cz-z)-(bz-z)*(cx-x))<1e-4)continue;
      const at=tris.length;
      tris.push(x,y,z,bx,by,bz,cx,cy,cz,from[i+9],from[i+10],from[i+11],from[i+12]);
      for(let p=Math.floor(x0/CELL);p<=Math.floor(x1/CELL);p++)for(let q=Math.floor(z0/CELL);q<=Math.floor(z1/CELL);q++) {
        const id=p*65536+q,list=cells.get(id);
        if(list)list.push(at);else cells.set(id,[at]);
      }
      record.x0=Math.min(record.x0,x0);record.x1=Math.max(record.x1,x1);record.z0=Math.min(record.z0,z0);record.z1=Math.max(record.z1,z1);
    }
    record.tris=tris;
    record.used=tris.length>0;
  }

  function centre(e) {
    const at=e.holder.parent.matrixWorld.elements;
    return [at[0]*e.x+at[8]*e.z+at[12],at[2]*e.x+at[10]*e.z+at[14]];
  }

  function update(x,z,far) {
    const list=world.heroes?.list;
    if(!list?.length)return;
    if(job) {
      if(job.steps.next().done) {
        const r=job.record;
        if(r.used) {live.push(r);changed(r.x0,r.z0,Math.max(r.x1-r.x0,r.z1-r.z0));}
        else {r.cells.clear();r.tris=null;}
        job=null;
      }
      return;
    }
    for(let n=0;n<STEP;n++) {
      const e=list[cursor++%list.length],old=records.get(e);
      if(old) {
        const gap=Math.hypot(old.at[0]-x,old.at[1]-z)-e.half;
        if(gap>far+90) {
          const i=live.indexOf(old);
          if(i>=0)live.splice(i,1);
          records.delete(e);
        }
        continue;
      }
      if(!e.turf||!e.holder.parent)continue;
      const at=centre(e);
      if(Math.hypot(at[0]-x,at[1]-z)-e.half>far+12)continue;
      const record={at,cells:new Map(),tris:null,used:false,x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity,mown:/fenway park|puopolo|little league|ball ?field/i.test(e.h.name)};
      records.set(e,record);
      job={record,steps:scan(e,record)};
      return;
    }
  }

  function top(x,z) {
    let found=0;
    for(const r of live) {
      if(x<r.x0||x>r.x1||z<r.z0||z>r.z1)continue;
      const list=r.cells.get(key(x,z));
      if(!list)continue;
      const t=r.tris;
      for(const i of list) {
        const u=t[i+3]-t[i],v=t[i+5]-t[i+2],s=t[i+6]-t[i],w=t[i+8]-t[i+2],det=u*w-v*s,dx=x-t[i],dz=z-t[i+2];
        const a=(dx*w-dz*s)/det,b=(dz*u-dx*v)/det;
        if(a<0||b<0||a+b>1)continue;
        const y=t[i+1]+(t[i+4]-t[i+1])*a+(t[i+7]-t[i+1])*b;
        if(found&&y<=hit.y)continue;
        found=t[i+9]?1:2;
        hit.y=y;hit.mown=r.mown;
        hit.r=t[i+10]/CARPET[0];hit.g=t[i+11]/CARPET[1];hit.b=t[i+12]/CARPET[2];
      }
    }
    return found;
  }
  return {update,top,hit,records,live};
}
