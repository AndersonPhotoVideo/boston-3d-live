// Finish road meshes after placement. Work in plan coordinates (the terrain
// may already be draped), without changing the graph, controls or collisions.
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const point=(p,i)=>[p.getX(i),p.getZ(i)];
const cell=(x,z)=>65536*Math.floor(x/16)+Math.floor(z/16);

// A zebra occupies a rectangle, including the incoming stop bar. Test both
// sets of axes so skew junctions don't lose crossings just because they're close.
function overlaps(a,b) {
  const v=sub(a.c,b.c);
  const extent=(q,n)=>q.w*Math.abs(dot(q.u,n))+q.h*Math.abs(dot(q.v,n));
  return [a.u,a.v,b.u,b.v].every(n=>Math.abs(dot(v,n))<extent(a,n)+extent(b,n));
}

function markings(white,yellow) {
  if(!white?.index) return;
  const {position:p,uv}=white.attributes, ix=white.index.array;
  const boxes=[], omit=new Set();
  // Stripe ribbons have a 45 cm cross-section and a local UV origin.
  // World's stop bar (world UVs) closes each contiguous set of stripes.
  let first=-1;
  for(let j=0;j<ix.length;j+=6){
    const i=Math.min(ix[j],ix[j+1],ix[j+2]);
    if(Math.abs(uv.getX(i+1)-uv.getX(i)-.45)<.001 && Math.abs(uv.getY(i))<.001){if(first<0)first=j;continue;}
    if(first<0)continue;
    const a=ix[first], m=mid(point(p,a),point(p,a+1)), end=mid(point(p,a+2),point(p,a+3));
    const d=sub(end,m), l=Math.hypot(...d), u=[d[0]/l,d[1]/l], v=[-u[1],u[0]];
    const n=(j-first)/6, c=mid(m,mid(point(p,i-4),point(p,i-3)));
    c[0]+=u[0]*2.05;c[1]+=u[1]*2.05;
    const q={c,u,v,w:2.21,h:n/2};
    if(boxes.some(b=>dist(c,b.c)<30 && overlaps(q,b)))
      for(let s=first;s<=j;s+=6)omit.add(s);
    else boxes.push(q);
    first=-1;
  }
  const grid=new Map();
  for(const q of boxes)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const key=cell(...q.c)+i*65536+j;
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push(q);
  }
  for(const g of [white,yellow]) {
    if(!g?.index)continue;
    const {position:p,uv}=g.attributes, ix=g.index.array, keep=[];
    for(let j=0;j<ix.length;j+=6){
      if(g===white && omit.has(j))continue;
      const i=Math.min(ix[j],ix[j+1],ix[j+2]);
      if(Math.abs(Math.abs(uv.getX(i+1)-uv.getX(i))-.12)<.001){
        const a=mid(point(p,i),point(p,i+1)), b=mid(point(p,i+2),point(p,i+3));
        // Clip a ribbon end, never bend it around a stop bar.
        let lo=0,hi=1;
        for(const c of [a,b])for(const q of grid.get(cell(...c))||[]){
          let t0=0,t1=1;
          for(const n of [q.u,q.v]){
            const x=dot(sub(a,q.c),n), dx=dot(sub(b,a),n), r=(n===q.u?q.w:q.h)+.34;
            if(Math.abs(dx)<1e-6){if(Math.abs(x)>r)t1=-1;continue;}
            const s=(-r-x)/dx,t=(r-x)/dx;
            t0=Math.max(t0,Math.min(s,t));t1=Math.min(t1,Math.max(s,t));
          }
          if(t1<=t0)continue;
          if(t0<1-t1)lo=Math.max(lo,t1);else hi=Math.min(hi,t0);
        }
        if(lo || hi<1) {
          if((hi-lo)*dist(a,b)<.48)continue;
          for(let k=i;k<i+2;k++){
            const x=p.getX(k),z=p.getZ(k),dx=p.getX(k+2)-x,dz=p.getZ(k+2)-z;
            if(lo)p.setXYZ(k,x+dx*lo,p.getY(k),z+dz*lo);
            if(hi<1)p.setXYZ(k+2,x+dx*hi,p.getY(k+2),z+dz*hi);
          }
        }
      }
      for(let t=j;t<j+6;t++)keep.push(ix[t]);
    }
    p.needsUpdate=true;g.setIndex(keep);
  }
}

export function finishCrossings(world){
  const mesh=name=>world.group.getObjectByName(name)?.geometry;
  markings(mesh('markings-white'),mesh('markings-yellow'));
}
