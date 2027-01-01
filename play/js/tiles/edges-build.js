import { solve, COLLAR, SILT } from './road-wear.js';

export const CHUNK=60, CELL=4;
const H=.25, PAD=6, N=(CHUNK+2*PAD)/H, WIDE=2.2, LAGOON=[-560,-40,-60,290];
const SOIL=0, PORT=1, COPING=2, WALK=3;

export const hash=(x,y,s=0)=>{
  let h=Math.imul(x|0,0x27d4eb2d)^Math.imul(y|0,0x165667b1)^Math.imul(s|0,0x9e3779b1);
  h=Math.imul(h^h>>>15,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);
  return ((h^h>>>16)>>>0)/4294967296;
};
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
function drift(x,z,s) {
  const i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j);
  return (hash(i,j,s)*(1-u)+hash(i+1,j,s)*u)*(1-v)+(hash(i,j+1,s)*(1-u)+hash(i+1,j+1,s)*u)*v;
}

function poisson(size,r) {
  const cell=r/Math.SQRT2,n=Math.ceil(size/cell),w=size/n,grid=new Int32Array(n*n).fill(-1),pts=[],live=[];
  let seed=7;
  const rand=()=>hash(seed++,911,3);
  const put=(x,z)=>{const k=pts.length/2;grid[Math.floor(z/w)%n*n+Math.floor(x/w)%n]=k;pts.push(x,z);live.push(k);};
  put(size/2,size/2);
  while(live.length) {
    const at=Math.floor(rand()*live.length),k=live[at];
    let found=false;
    for(let t=0;t<14&&!found;t++) {
      const a=rand()*Math.PI*2,d=r*(1+rand()),x=(pts[2*k]+d*Math.cos(a)+size)%size,z=(pts[2*k+1]+d*Math.sin(a)+size)%size;
      const i=Math.floor(x/w),j=Math.floor(z/w);
      let free=true;
      for(let b=-2;b<=2&&free;b++) for(let c=-2;c<=2;c++) {
        const o=grid[(j+b+n)%n*n+(i+c+n)%n];
        if(o<0) continue;
        const dx=Math.abs(pts[2*o]-x),dz=Math.abs(pts[2*o+1]-z);
        if(Math.hypot(Math.min(dx,size-dx),Math.min(dz,size-dz))<r) {free=false;break;}
      }
      if(free) {put(x,z);found=true;}
    }
    if(!found) {live[at]=live.at(-1);live.pop();}
  }
  return Float32Array.from(pts);
}

class Sink {
  constructor(widths) {this.parts=widths.map(()=>[]);this.index=[];this.count=0;}
  tri(a,b,c) {this.index.push(a,b,c);}
  done(types) {
    return {count:this.count,attributes:this.parts.map((p,i)=>types[i].from(p)),index:Uint32Array.from(this.index)};
  }
}

export function createBuilder({mobile,pieces,holes,drains}) {
  const tiles=new Map(),streets=new Map(),roads=new Map();
  const P=new Uint8Array(N*N),G=new Uint8Array(N*N),W=new Uint8Array(N*N),R=new Uint8Array(N*N),PV=new Uint8Array(N*N);
  const HG=new Float32Array(N*N),HR=new Float32Array(N*N),A=new Float32Array(N*N),B=new Float32Array(N*N),C=new Float32Array(N*N),F=new Float32Array(N*N);
  const dots=poisson(12,.13),dotCells=new Map();
  for(let i=0;i<dots.length;i+=2) {
    const k=Math.floor(dots[i]*2)*24+Math.floor(dots[i+1]*2);
    if(!dotCells.has(k)) dotCells.set(k,[]);
    dotCells.get(k).push(i);
  }
  const into=(map,x,z,v)=>{const k=Math.floor(x/CHUNK)+'_'+Math.floor(z/CHUNK);if(!map.has(k)) map.set(k,new Set());map.get(k).add(v);};
  pieces.forEach((p,k)=>{
    p.seed=Math.round(p.line[0][0]*10)*31+Math.round(p.line[0][1]*10)*17+Math.round(p.line.at(-1)[0]*10);
    for(let i=1;i<p.line.length;i++) {
      const [a,b]=p.line[i-1],[c,d]=p.line[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/10));
      for(let j=0;j<=n;j++) for(const u of [-8,8]) for(const v of [-8,8]) into(streets,a+(c-a)*j/n+u,b+(d-b)*j/n+v,k);
    }
  });
  const pits=new Map();
  for(const [list,kind] of [[holes,0],[drains,1]]) for(const h of list) into(pits,h[0],h[1],[...h,kind]);

  let X0=0,Z0=0;
  const at=(x,z)=>Math.floor((z-Z0)/H)*N+Math.floor((x-X0)/H);
  const inside=(x,z)=>x>=X0&&z>=Z0&&x<X0+N*H&&z<Z0+N*H;
  const is=(mask,x,z)=>inside(x,z)&&mask[at(x,z)]===1;

  function fill(p,I,mask,height,flag) {
    const X1=X0+N*H,Z1=Z0+N*H;
    for(let i=0;i<I.length;i+=3) {
      const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
      const ax=p[a],az=p[a+2],bx=p[b],bz=p[b+2],cx=p[c],cz=p[c+2];
      const x0=Math.min(ax,bx,cx),x1=Math.max(ax,bx,cx),z0=Math.min(az,bz,cz),z1=Math.max(az,bz,cz);
      if(x1<X0||z1<Z0||x0>X1||z0>Z1) continue;
      const det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
      if(Math.abs(det)<1e-7) continue;
      const j0=Math.max(0,Math.ceil((z0-Z0)/H-.5)),j1=Math.min(N-1,Math.floor((z1-Z0)/H-.5));
      for(let j=j0;j<=j1;j++) {
        const z=Z0+(j+.5)*H;
        let l=Infinity,r=-Infinity;
        for(let e=0;e<3;e++) {
          const ux=e===0?ax:e===1?bx:cx,uz=e===0?az:e===1?bz:cz,vx=e===0?bx:e===1?cx:ax,vz=e===0?bz:e===1?cz:az;
          if(uz<=z&&vz>z||vz<=z&&uz>z) {const x=ux+(vx-ux)*(z-uz)/(vz-uz);l=Math.min(l,x);r=Math.max(r,x);}
        }
        const i0=Math.max(0,Math.ceil((l-X0)/H-.5)),i1=Math.min(N-1,Math.ceil((r-X0)/H-.5)-1);
        for(let m=i0;m<=i1;m++) {
          const k=j*N+m;
          mask[k]=1;
          if(flag) PV[k]=flag===2?1:0;
          if(height) {
            const dx=X0+(m+.5)*H-ax,dz=z-az,u=(dx*(cz-az)-dz*(cx-ax))/det,v=(dz*(bx-ax)-dx*(bz-az))/det;
            height[k]=p[a+1]+(p[b+1]-p[a+1])*u+(p[c+1]-p[a+1])*v;
          }
        }
      }
    }
  }
  function level(field,x,z) {
    const u=(x-X0)/H-.5,v=(z-Z0)/H-.5,i=Math.floor(u),j=Math.floor(v);
    let s=0,w=0;
    for(let b=0;b<2;b++) for(let a=0;a<2;a++) {
      const m=i+a,n=j+b;
      if(m<0||n<0||m>=N||n>=N) continue;
      const h=field[n*N+m];
      if(h<-1e8) continue;
      const q=(a?u-i:1-u+i)*(b?v-j:1-v+j)+1e-6;
      s+=q*h;w+=q;
    }
    if(w>1e-5) return s/w;
    for(let r=1;r<10;r++) for(let b=-r;b<=r;b++) for(let a=-r;a<=r;a++) {
      const m=i+a,n=j+b;
      if(Math.max(Math.abs(a),Math.abs(b))===r&&m>=0&&n>=0&&m<N&&n<N&&field[n*N+m]>-1e8) return field[n*N+m];
    }
  }
  function blur(a,radii) {
    for(const r of radii) {
      const n=2*r+1;
      for(let pass=0;pass<2;pass++) {
        const step=pass?N:1,row=pass?1:N;
        for(let j=0;j<N;j++) {
          const o=j*row;
          let s=0;
          for(let i=-r;i<=r;i++) s+=a[o+Math.max(0,i)*step];
          for(let i=0;i<N;i++) {
            C[o+i*step]=s/n;
            s+=a[o+Math.min(N-1,i+r+1)*step]-a[o+Math.max(0,i-r)*step];
          }
        }
        a.set(C);
      }
    }
  }
  function contours(ok,radii) {
    blur(A,radii);blur(B,radii);
    for(let i=0;i<F.length;i++) F[i]=B[i]>.02?A[i]/B[i]:0;
    const next=new Map(),starts=new Set(),spot=new Map();
    const X=(i,j)=>{const a=F[j*N+i],b=F[j*N+i+1],id=j*N+i;spot.set(id,[X0+(i+.5+(.5-a)/(b-a))*H,Z0+(j+.5)*H]);return id;};
    const Z=(i,j)=>{const a=F[j*N+i],b=F[(j+1)*N+i],id=N*N+j*N+i;spot.set(id,[X0+(i+.5)*H,Z0+(j+.5+(.5-a)/(b-a))*H]);return id;};
    const link=(a,b)=>{next.set(a,b);starts.add(a);};
    for(let j=0;j<N-1;j++) for(let i=0;i<N-1;i++) {
      const k=j*N+i,c=(F[k]>.5?1:0)|(F[k+1]>.5?2:0)|(F[k+N+1]>.5?4:0)|(F[k+N]>.5?8:0);
      if(c===0||c===15) continue;
      const s=()=>X(i,j),e=()=>Z(i+1,j),n=()=>X(i,j+1),w=()=>Z(i,j);
      if(c===1) link(s(),w());else if(c===2) link(e(),s());else if(c===3) link(e(),w());
      else if(c===4) link(n(),e());else if(c===6) link(n(),s());else if(c===7) link(n(),w());
      else if(c===8) link(w(),n());else if(c===9) link(s(),n());else if(c===11) link(e(),n());
      else if(c===12) link(w(),e());else if(c===13) link(s(),e());else if(c===14) link(w(),s());
      else if(c===5) {link(s(),w());link(n(),e());}
      else {link(e(),s());link(w(),n());}
    }
    for(const b of next.values()) starts.delete(b);
    const chains=[];
    const trace=a=>{const line=[];while(a!==undefined&&spot.has(a)) {line.push(spot.get(a));const b=next.get(a);next.delete(a);if(b!==undefined&&!next.has(b)) {line.push(spot.get(b));break;}a=b;}return line;};
    for(const a of starts) {const line=trace(a);if(line.length>3) chains.push({line,ring:false});}
    while(next.size) {const line=trace(next.keys().next().value);if(line.length>8) {line.pop();chains.push({line,ring:true});}}
    return chains.flatMap(c=>runs(c,ok));
  }
  function runs({line,ring},ok) {
    const x0=X0+PAD,z0=Z0+PAD,x1=x0+CHUNK,z1=z0+CHUNK,n=line.length,out=[];
    const pt=i=>ring?line[((i%n)+n)%n]:line[Math.max(0,Math.min(n-1,i))];
    const box=p=>p[0]>=x0&&p[0]<x1&&p[1]>=z0&&p[1]<z1;
    const good=i=>box(pt(i))&&ok(...pt(i));
    let first=0;
    if(ring) {while(first<n&&good(first)) first++;if(first===n) first=0;}
    let cur=null;
    const cross=(p,q)=>{
      let t=1;
      for(const [a,b,lo,hi] of [[p[0],q[0],x0,x1],[p[1],q[1],z0,z1]]) {
        if(b<lo) t=Math.min(t,(lo-a)/(b-a));
        if(b>=hi) t=Math.min(t,(hi-a)/(b-a));
      }
      return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    };
    const total=ring?n+1:n;
    for(let s=0;s<total;s++) {
      const i=first+s,g=good(i);
      if(g) {
        if(!cur) {
          cur={at:[],pts:[]};
          if(s&&!box(pt(i-1))) {cur.pts.push(cross(pt(i),pt(i-1)));cur.at.push(i-.5);}
        }
        cur.pts.push(pt(i));cur.at.push(i);
      }
      if(cur&&(!g||s===total-1)) {
        if(!g&&!box(pt(i))) {cur.pts.push(cross(pt(i-1),pt(i)));cur.at.push(i-.5);}
        if(cur.pts.length>3) {
          const {at}=cur;
          cur.tangent=k=>{
            const c=at[k],a=pt(Math.floor(c)-3),b=pt(Math.ceil(c)+3),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
            return [(b[0]-a[0])/l,(b[1]-a[1])/l];
          };
          out.push(cur);
        }
        cur=null;
      }
    }
    return out;
  }
  function spline(run,slack) {
    const q=run.pts,keep=new Uint8Array(q.length);
    keep[0]=keep[q.length-1]=1;
    const todo=[[0,q.length-1]];
    while(todo.length) {
      const [a,b]=todo.pop();
      if(b-a<2) continue;
      const dx=q[b][0]-q[a][0],dz=q[b][1]-q[a][1],l=Math.hypot(dx,dz);
      let worst=slack,pick=-1;
      for(let i=a+1;i<b;i++) {
        const u=q[i][0]-q[a][0],v=q[i][1]-q[a][1],d=l>.01?Math.abs(u*dz-v*dx)/l:Math.hypot(u,v);
        if(d>worst) {worst=d;pick=i;}
      }
      if(pick<0&&b-a>56) pick=a+b>>1;
      if(pick>0) {keep[pick]=1;todo.push([a,pick],[pick,b]);}
    }
    const knots=[];
    for(let i=0;i<q.length;i++) if(keep[i]) knots.push(i);
    const out=[];
    for(let s=0;s<knots.length-1;s++) {
      const a=knots[s],b=knots[s+1],p=q[a],r=q[b],L=Math.hypot(r[0]-p[0],r[1]-p[1]),t0=run.tangent(a),t1=run.tangent(b);
      const cx=(r[0]-p[0])/(L||1),cz=(r[1]-p[1])/(L||1);
      const bend=Math.acos(Math.max(-1,Math.min(1,t0[0]*cx+t0[1]*cz)))+Math.acos(Math.max(-1,Math.min(1,t1[0]*cx+t1[1]*cz)));
      const n=Math.max(1,Math.ceil(L/5),Math.min(8,Math.ceil(bend/(mobile?.3:.17))));
      for(let i=0;i<n+(s===knots.length-2?1:0);i++) {
        const t=i/n,t2=t*t,t3=t2*t,h0=2*t3-3*t2+1,h1=t3-2*t2+t,h2=3*t2-2*t3,h3=t3-t2;
        const d0=(6*t2-6*t),d1=3*t2-4*t+1,d3=3*t2-2*t;
        const dx=d0*(p[0]-r[0])+(d1*t0[0]+d3*t1[0])*L,dz=d0*(p[1]-r[1])+(d1*t0[1]+d3*t1[1])*L,dl=Math.hypot(dx,dz)||1;
        out.push({x:h0*p[0]+h1*L*t0[0]+h2*r[0]+h3*L*t1[0],z:h0*p[1]+h1*L*t0[1]+h2*r[1]+h3*L*t1[1],nx:dz/dl,nz:-dx/dl,i:a+(b-a)*t});
      }
    }
    return out;
  }
  const away=(run,i)=>{const t=run.tangent(i);return [t[1],-t[0]];};
  function spread(run,line,inner,outer,most) {
    const q=run.pts,far=new Float32Array(q.length),near=new Float32Array(q.length);
    for(let i=0;i<q.length;i++) {
      const [nx,nz]=away(run,i),[x,z]=q[i];
      for(let o=.06;o<=most;o+=.12) {if(!outer(x+nx*o,z+nz*o)) break;far[i]=o;}
      for(let o=.06;o<=most;o+=.12) {if(!inner(x-nx*o,z-nz*o)) break;near[i]=o;}
    }
    line.forEach((s,k)=>{
      const a=Math.max(0,Math.floor(k?line[k-1].i:s.i)),b=Math.min(q.length-1,Math.ceil(k<line.length-1?line[k+1].i:s.i));
      s.far=s.near=0;
      for(let i=a;i<=b;i++) {s.far=Math.max(s.far,far[i]);s.near=Math.max(s.near,near[i]);}
    });
  }
  function ribbon(sink,line,kind,profile) {
    const [pos,nor,edge]=sink.parts;
    let along=0,last=null,base=0,width=0;
    for(const [k,s] of line.entries()) {
      if(k) along+=Math.hypot(s.x-line[k-1].x,s.z-line[k-1].z);
      const rows=profile(s);
      width=rows.length;
      base=sink.count;
      for(const [d,y,tilt] of rows) {
        pos.push(s.x+s.nx*d,y,s.z+s.nz*d);
        const l=Math.hypot(tilt,1);
        nor.push(Math.round(s.nx*tilt/l*127),Math.round(127/l),Math.round(s.nz*tilt/l*127),0);
        edge.push(d,kind,kind===COPING?along:s.near??0);
        sink.count++;
      }
      if(last!==null) for(let i=0;i<width-1;i++) {
        sink.tri(last+i,base+i,last+i+1);
        sink.tri(last+i+1,base+i,base+i+1);
      }
      last=base;
    }
  }
  function index(lines,x0,z0) {
    const seg=[],cells=Array.from({length:225},()=>[]);
    for(const line of lines) for(let i=1;i<line.length;i++) {
      const a=line[i-1],b=line[i],k=seg.length/8;
      seg.push(a.x,a.z,b.x,b.z,a.y,b.y,Math.max(a.far,b.far),Math.max(a.near,b.near));
      const g=v=>Math.max(0,Math.min(14,Math.floor(v/CELL)));
      for(let u=g(Math.min(a.x,b.x)-x0-WIDE);u<=g(Math.max(a.x,b.x)-x0+WIDE);u++) for(let v=g(Math.min(a.z,b.z)-z0-WIDE);v<=g(Math.max(a.z,b.z)-z0+WIDE);v++) cells[v*15+u].push(k);
    }
    const start=new Uint32Array(226),list=[];
    cells.forEach((c,i)=>{list.push(...c);start[i+1]=list.length;});
    return {seg:Float32Array.from(seg),start,list:Uint32Array.from(list)};
  }

  function station(p) {
    if(p.path) return p.path;
    const pts=[],q=p.line;
    for(let i=0;i<q.length;i++) {
      if(!i||i===q.length-1) {pts.push(q[i]);continue;}
      const [x,z]=q[i],u=[q[i-1][0]-x,q[i-1][1]-z],v=[q[i+1][0]-x,q[i+1][1]-z],a=Math.hypot(...u),b=Math.hypot(...v),c=Math.min(2.5,a*.45,b*.45);
      if(a<.01||b<.01) continue;
      const s=[x+u[0]/a*c,z+u[1]/a*c],e=[x+v[0]/b*c,z+v[1]/b*c];
      for(let k=0;k<=4;k++) {const t=k/4;pts.push([(1-t)**2*s[0]+2*t*(1-t)*x+t*t*e[0],(1-t)**2*s[1]+2*t*(1-t)*z+t*t*e[1]]);}
    }
    const len=[0];
    for(let i=1;i<pts.length;i++) len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    const dir=pts.map((_,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l];});
    const L=len.at(-1);
    return p.path={L,at(s) {
      let i=1;
      while(i<len.length-1&&len[i]<s) i++;
      const t=Math.max(0,Math.min(1,(s-len[i-1])/(len[i]-len[i-1]||1))),d=dir[i-1].map((v,k)=>v+(dir[i][k]-v)*t),l=Math.hypot(...d)||1;
      return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t,d[0]/l,d[1]/l];
    }};
  }
  function course(p) {
    if(p.grid) return p.grid;
    const {L}=station(p),from=p.t0,to=L-p.t1,usable=p.w-.9;
    const cols=Math.max(1,Math.min(6,Math.round(usable/3))),rows=Math.floor((to-from)/3);
    if(rows<2||usable<1.8) return p.grid={rows:0};
    const n=p.service?Math.max(1,Math.round(p.w/5)):p.lanes||(p.oneway?Math.max(1,Math.round((p.w-1.5)/3.3)):2*Math.max(1,Math.round(p.w/7.4)));
    return p.grid={rows,cols,lanes:n,lane:p.w/n,use:p.service?.5:1,from,step:(to-from)/rows,left:-usable/2,wide:usable/cols,cells:solve({rows,cols,seed:p.seed,type:p.type,service:p.service})};
  }
  const poly=new Float64Array(64),next=new Float64Array(64);
  function clip(sink,quad,uv,layer,tone,tris,lane=[0,0,0,0],wide=1,use=[0,0,0,0]) {
    for(const [a,b,c] of [[0,1,2],[0,2,3]]) {
      const ax=quad[2*a],az=quad[2*a+1],ux=quad[2*b]-ax,uz=quad[2*b+1]-az,vx=quad[2*c]-ax,vz=quad[2*c+1]-az,det=ux*vz-uz*vx;
      if(Math.abs(det)<1e-4) continue;
      const x0=Math.min(ax,ax+ux,ax+vx),x1=Math.max(ax,ax+ux,ax+vx),z0=Math.min(az,az+uz,az+vz),z1=Math.max(az,az+uz,az+vz);
      for(let t=0;t<tris.length;t+=9) {
        if(Math.max(tris[t],tris[t+3],tris[t+6])<=x0||Math.min(tris[t],tris[t+3],tris[t+6])>=x1||Math.max(tris[t+2],tris[t+5],tris[t+8])<=z0||Math.min(tris[t+2],tris[t+5],tris[t+8])>=z1) continue;
        let n=3;
        poly[0]=ax;poly[1]=az;poly[2]=ax+ux;poly[3]=az+uz;poly[4]=ax+vx;poly[5]=az+vz;
        const dx1=tris[t+3]-tris[t],dz1=tris[t+5]-tris[t+2],dx2=tris[t+6]-tris[t],dz2=tris[t+8]-tris[t+2],area=dx1*dz2-dz1*dx2;
        if(Math.abs(area)<1e-5) continue;
        const sign=area>0?1:-1;
        for(let e=0;e<3&&n;e++) {
          const px=tris[t+3*e],pz=tris[t+3*e+2],f=(e+1)%3,ex=tris[t+3*f]-px,ez=tris[t+3*f+2]-pz;
          const side=i=>sign*(ex*(poly[2*i+1]-pz)-ez*(poly[2*i]-px));
          let m=0;
          for(let i=0;i<n;i++) {
            const j=(i+1)%n,s=side(i),r=side(j);
            if(s>=0) {next[2*m]=poly[2*i];next[2*m+1]=poly[2*i+1];m++;}
            if(s>=0!==r>=0) {const k=s/(s-r);next[2*m]=poly[2*i]+(poly[2*j]-poly[2*i])*k;next[2*m+1]=poly[2*i+1]+(poly[2*j+1]-poly[2*i+1])*k;m++;}
          }
          for(let i=0;i<2*m;i++) poly[i]=next[i];
          n=m;
        }
        if(n<3) continue;
        let size=0;
        for(let i=1;i<n-1;i++) size+=Math.abs((poly[2*i]-poly[0])*(poly[2*i+3]-poly[1])-(poly[2*i+1]-poly[1])*(poly[2*i+2]-poly[0]));
        if(size<1e-4) continue;
        const [pos,tex,mod,way]=sink.parts,base=sink.count;
        for(let i=0;i<n;i++) {
          const x=poly[2*i],z=poly[2*i+1],dx=x-tris[t],dz=z-tris[t+2];
          const g=(dx*dz2-dz*dx2)/area,h=(dz*dx1-dx*dz1)/area;
          pos.push(x,tris[t+1]+(tris[t+4]-tris[t+1])*g+(tris[t+7]-tris[t+1])*h,z);
          const q=((x-ax)*vz-(z-az)*vx)/det,r=((z-az)*ux-(x-ax)*uz)/det;
          tex.push(uv[2*a]+(uv[2*b]-uv[2*a])*q+(uv[2*c]-uv[2*a])*r,uv[2*a+1]+(uv[2*b+1]-uv[2*a+1])*q+(uv[2*c+1]-uv[2*a+1])*r);
          mod.push(layer,tone);
          way.push(lane[a]+(lane[b]-lane[a])*q+(lane[c]-lane[a])*r,wide,use[a]+(use[b]-use[a])*q+(use[c]-use[a])*r);
          sink.count++;
        }
        const up=(poly[2]-poly[0])*(poly[5]-poly[1])-(poly[3]-poly[1])*(poly[4]-poly[0])<0;
        for(let i=1;i<n-1;i++) up?sink.tri(base,base+i,base+i+1):sink.tri(base,base+i+1,base+i);
      }
    }
  }
  function wear(key,x0,z0,sets) {
    const sink=new Sink([3,2,2,3]),kerbs=[],tris=[];
    for(const {p,I} of sets) for(let i=0;i<I.length;i+=3) {
      const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
      if(Math.max(p[a],p[b],p[c])<x0-4||Math.min(p[a],p[b],p[c])>x0+CHUNK+4||Math.max(p[a+2],p[b+2],p[c+2])<z0-4||Math.min(p[a+2],p[b+2],p[c+2])>z0+CHUNK+4) continue;
      tris.push(p[a],p[a+1],p[a+2],p[b],p[b+1],p[b+2],p[c],p[c+1],p[c+2]);
    }
    if(!tris.length) return {sink,kerbs};
    const mine=(x,z)=>x>=x0&&x<x0+CHUNK&&z>=z0&&z<z0+CHUNK;
    const nearby=[...streets.get(key)||[]].sort((a,b)=>a-b);
    const ease=(p,grid,s)=>{const {L}=station(p);return grid.use*Math.min(p.t0>.5?smooth(0,6,s-p.t0):1,p.t1>.5?smooth(0,6,L-p.t1-s):1);};
    const where=(x,z)=>{
      let best=null,low=Infinity;
      for(const k of nearby) {
        const p=pieces[k],grid=p.bridge?{rows:0}:course(p);
        if(!grid.rows) continue;
        const path=station(p);
        for(let s=0;s<path.L;s+=1.5) {const e=path.at(s),d=Math.hypot(e[0]-x,e[1]-z);if(d<low&&d<p.w/2+1) {low=d;best=[p,grid,e,s];}}
      }
      return best;
    };
    const over=(q,x,z)=>{
      const hit=where(x,z);
      if(!hit) return [];
      const [p,grid,e,s]=hit,lane=[],use=[];
      for(let i=0;i<4;i++) {const u=-(q[2*i]-e[0])*e[3]+(q[2*i+1]-e[1])*e[2];lane.push(u/grid.lane+grid.lanes/2);use.push(ease(p,grid,s));}
      return [lane,grid.lane,use];
    };
    for(const [x,z,rot,kind] of pits.get(key)||[]) {
      const c=Math.cos(rot),s=Math.sin(rot),r=kind?.85:1.1,q=[];
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) q.push(x+(u*c+v*s)*r,z+(v*c-u*s)*r);
      clip(sink,q,[0,0,1,0,1,1,0,1],COLLAR+kind,.66+.5*hash(Math.round(x*10),Math.round(z*10),5),tris,...over(q,x,z));
    }
    for(const k of nearby) {
      const p=pieces[k];
      if(p.bridge) continue;
      const line=station(p),grid=course(p);
      const n=Math.max(1,Math.round((line.L-p.t0-p.t1)/4)),step=(line.L-p.t0-p.t1)/n;
      if(step>.5) for(let i=0;i<n;i++) {
        const s=p.t0+i*step,a=line.at(s),b=line.at(s+step);
        for(const side of [-1,1]) {
          const q=[];
          for(const [e,u] of [[a,p.w/2+.02],[a,p.w/2-.88],[b,p.w/2-.88],[b,p.w/2+.02]]) q.push(e[0]-e[3]*u*side,e[1]+e[2]*u*side);
          if(!mine((q[0]+q[4])/2,(q[1]+q[5])/2)) continue;
          if(!is(R,(q[2]+q[4])/2,(q[3]+q[5])/2)) continue;
          clip(sink,q,[0,s,1,s,1,s+step,0,s+step],SILT,hash(p.seed,i,side+3),tris);
          kerbs.push([q[0],q[1],q[6],q[7],side>0?1:-1,a[2],a[3]]);
        }
      }
      for(let r=0;r<grid.rows;r++) {
        const s0=grid.from+r*grid.step,a=line.at(s0),b=line.at(s0+grid.step);
        if(Math.min(Math.abs(a[0]-x0-30),Math.abs(b[0]-x0-30))>48||Math.min(Math.abs(a[1]-z0-30),Math.abs(b[1]-z0-30))>48) continue;
        const e0=ease(p,grid,s0),e1=ease(p,grid,s0+grid.step);
        for(let c=0;c<grid.cols;c++) {
          const m=grid.cells[r*grid.cols+c];
          const u0=grid.left+c*grid.wide,u1=u0+grid.wide,q=[];
          for(const [e,u] of [[a,u0],[a,u1],[b,u1],[b,u0]]) q.push(e[0]-e[3]*u,e[1]+e[2]*u);
          if(!mine((q[0]+q[4])/2,(q[1]+q[5])/2)) continue;
          const l=m?.fu?1:0,t=m?.fv?1:0,v0=u0/grid.lane+grid.lanes/2,v1=u1/grid.lane+grid.lanes/2;
          clip(sink,q,[l,t,1-l,t,1-l,1-t,l,1-t],m?m.layer:-1,m?m.tone:0,tris,[v0,v1,v1,v0],grid.lane,[e0,e0,e1,e1]);
        }
      }
    }
    return {sink,kerbs};
  }

  function nearDots(x,z,r,visit) {
    for(let i=Math.floor((x-r)*2);i<=Math.floor((x+r)*2);i++) for(let j=Math.floor((z-r)*2);j<=Math.floor((z+r)*2);j++) {
      const a=Math.floor(i/24),b=Math.floor(j/24),list=dotCells.get((i-a*24)*24+j-b*24);
      if(list) for(const k of list) visit(a*12+dots[k],b*12+dots[k+1],i*4096+j);
    }
  }
  function litter(job,trees) {
    const {x0,z0,lines,kerbs}=job,solids=[],leaves=[],seen=new Set();
    const shade=(x,z)=>{
      let s=0;
      for(let i=0;i<trees.length;i+=2) {const d=(trees[i]-x)**2+(trees[i+1]-z)**2;if(d<64) s+=1-Math.sqrt(d)/8;}
      return Math.min(1,s);
    };
    const mine=(x,z)=>x>=x0&&x<x0+CHUNK&&z>=z0&&z<z0+CHUNK;
    const thin=mobile?.62:1;
    const stone=(x,y,z,s,q,reach,tone)=>{
      const warm=.85+.3*q;
      solids.push(x,y,z,reach,q*6.283,s*(.8+.5*hash(x*99|0,z*99|0,8)),s*(.5+.3*q),s,tone*(1.12+.1*q)*warm,tone*.84*warm,tone*(.67+.08*q)*warm);
    };
    const twig=(x,y,z,q,reach)=>solids.push(x,y+.004,z,reach,q*40,.006+.004*q,.006,.035+.06*hash(x*77|0,z*77|0,9),.085+.05*q,.056+.03*q,.034);
    const leaf=(x,y,z,q,w,reach)=>{
      const fresh=hash(x*50|0,z*50|0,12),s=.035+.04*w;
      const c=fresh<.3?[.2,.15,.045]:fresh<.62?[.17,.085,.035]:fresh<.84?[.1,.058,.03]:[.11,.13,.035];
      leaves.push(x,y+.006,z,reach,q*50,.05+.34*w*w,s,.62+.3*fresh,c[0]*(.7+.6*w),c[1]*(.7+.6*w),c[2]*(.7+.6*w));
    };
    const weed=(x,y,z,q,reach)=>{
      const n=mobile?4:6,s=.055+.06*q,g=.8+.5*hash(x*30|0,z*30|0,4);
      for(let i=0;i<n;i++) leaves.push(x,y,z,reach,q*9+i*2.4,.45+.55*hash(i,x*60|0,z*60|0),s*(.7+.5*hash(i,z*60|0,1)),.34,.07*g,.125*g,.028*g);
    };
    const reachOf=(s,q)=>(mobile?13:20)*Math.min(1,.45+s*9+.18*q);
    for(const line of lines) for(let i=1;i<line.length;i++) {
      const a=line[i-1],b=line[i],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
      if(L<.02) continue;
      const nx=dz/L,nz=-dx/L,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,cover=shade(mx,mz);
      const steps=Math.max(1,Math.ceil(L/.5));
      for(let s=0;s<steps;s++) {
        const cx=a.x+dx*(s+.5)/steps,cz=a.z+dz*(s+.5)/steps;
        nearDots(cx,cz,.9,(x,z,id)=>{
          const key=Math.round(x*1e3)*1e7+Math.round(z*1e3);
          if(seen.has(key)||!mine(x,z)) return;
          const t=((x-a.x)*dx+(z-a.z)*dz)/L/L,d=(x-a.x)*nx+(z-a.z)*nz;
          if(t<0||t>1||Math.abs(d)>.95) return;
          seen.add(key);
          const q=hash(Math.round(x*1e3),Math.round(z*1e3),1),w=hash(Math.round(x*1e3),Math.round(z*1e3),2),pick=hash(Math.round(x*1e3),Math.round(z*1e3),6)/thin;
          const worn=drift(x*.45,z*.45,21),heap=drift(x*.8+40,z*.8,33);
          const y=level(HG,x,z)+.022*smooth(-.03,.12,d)*(1-smooth(.13,.42,d));
          if(!Number.isFinite(y)) return;
          const grit=Math.exp(-(((d+.06)/.16)**2))*(.35+.75*worn);
          if(pick<grit*.62) {const size=.005+.014*w**4+.006*q;stone(x,y-size*.18,z,size,q,reachOf(size,w),.13+.15*hash(x*61|0,z*61|0,14));return;}
          const fall=smooth(.42,.8,heap)*(.14+.5*cover)*(d>0?1-smooth(.3,.9,d):1-smooth(.15,.75,-d));
          const p2=hash(Math.round(x*1e3),Math.round(z*1e3),7)/thin;
          if(p2<fall) {leaf(x,y,z,q,w,reachOf(.05,q));return;}
          if(p2<fall+.014*(.3+cover)) {twig(x,y,z,q,reachOf(.03,q));return;}
          if(d>-.06&&d<.14&&p2<fall+.03+.07*smooth(.55,.8,worn)) weed(x,y,z,w,reachOf(.06,q));
        });
      }
    }
    for(const [ax,az,bx,bz,side,tx,tz] of kerbs) {
      const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,nx=uz*side,nz=-ux*side,cover=shade((ax+bx)/2,(az+bz)/2);
      const steps=Math.max(1,Math.ceil(L/.5));
      for(let s=0;s<steps;s++) nearDots(ax+ux*L*(s+.5)/steps+nx*.4,az+uz*L*(s+.5)/steps+nz*.4,.6,(x,z)=>{
        const key=Math.round(x*1e3)*1e7+Math.round(z*1e3);
        if(seen.has(key)||!mine(x,z)) return;
        const t=(x-ax)*ux+(z-az)*uz,d=(x-ax)*nx+(z-az)*nz;
        if(t<0||t>L||d<.1||d>.9||!is(R,x,z)) return;
        seen.add(key);
        const q=hash(Math.round(x*1e3),Math.round(z*1e3),1),w=hash(Math.round(x*1e3),Math.round(z*1e3),2),pick=hash(Math.round(x*1e3),Math.round(z*1e3),6)/thin;
        const heap=drift(x*.5+9,z*.5,45),y=level(HR,x,z);
        if(!Number.isFinite(y)) return;
        if(pick<.95*Math.exp(-Math.max(0,d-.2)/.16)*(.25+.75*smooth(.2,.65,heap))) {const size=.007+.015*w**2.5;stone(x,y,z,size,q,reachOf(size*1.6,w),.15+.17*hash(x*61|0,z*61|0,14));return;}
        const fall=(.15+.85*smooth(.3,.7,heap))*(.48+.4*cover)*Math.exp(-Math.max(0,d-.2)/.2),p2=hash(Math.round(x*1e3),Math.round(z*1e3),7)/thin;
        if(p2<fall) {leaf(x,y,z,q,w,reachOf(.05,q));return;}
        if(p2<fall+.008*(.2+cover)) {twig(x,y,z,q,reachOf(.03,q));return;}
        if(d<.24&&p2<fall+.05*smooth(.6,.8,heap)) weed(x,y,z,w*.6,reachOf(.06,q));
      });
    }
    const sort=(list)=>{
      const n=list.length/11,order=Array.from({length:n},(_,i)=>i),cell=i=>Math.max(0,Math.min(224,Math.floor((list[11*i+2]-z0)/CELL)*15+Math.floor((list[11*i]-x0)/CELL)));
      order.sort((a,b)=>cell(a)-cell(b));
      const place=new Float32Array(4*n),form=new Float32Array(4*n),tint=new Float32Array(3*n),start=new Uint32Array(226);
      order.forEach((i,k)=>{
        for(let c=0;c<4;c++) {place[4*k+c]=list[11*i+c];form[4*k+c]=list[11*i+4+c];}
        for(let c=0;c<3;c++) tint[3*k+c]=list[11*i+8+c];
        start[cell(i)+1]++;
      });
      for(let i=0;i<225;i++) start[i+1]+=start[i];
      return {place,form,tint,start};
    };
    return {solids:sort(solids),leaves:sort(leaves)};
  }

  function chunk(cx,cz) {
    const from=performance.now(),x0=cx*CHUNK,z0=cz*CHUNK,key=cx+'_'+cz;
    X0=x0-PAD;Z0=z0-PAD;
    for(const m of [P,G,W,R,PV]) m.fill(0);
    HG.fill(-1e9);HR.fill(-1e9);
    const sets=[[],[],[],[]],trees=[];
    for(let i=Math.floor(X0/180);i<=Math.floor((X0+N*H)/180);i++) for(let j=Math.floor(Z0/180);j<=Math.floor((Z0+N*H)/180);j++) {
      const t=tiles.get(i+'_'+j);
      if(!t) continue;
      t.turf.forEach((list,k)=>sets[k].push(...list));
      for(let k=0;k<t.trees.length;k+=2) if(t.trees[k]>x0-8&&t.trees[k]<x0+CHUNK+8&&t.trees[k+1]>z0-8&&t.trees[k+1]<z0+CHUNK+8) trees.push(t.trees[k],t.trees[k+1]);
    }
    for(const g of sets[0]) fill(g.p,g.I,G,HG,0);
    for(const g of sets[2]) fill(g.p,g.I,P,HG,g.port?2:1);
    let pond=-1e9;
    for(const g of sets[1]) {fill(g.p,g.I,W,null,0);pond=Math.max(pond,g.p[1]);}
    for(const g of sets[3]) fill(g.p,g.I,R,HR,0);
    let paths=0,water=0,green=0;
    for(let i=0;i<P.length;i++) {
      if(R[i]) P[i]=G[i]=W[i]=0;
      if(P[i]) W[i]=0;
      if(P[i]||W[i]) G[i]=0;
      paths+=P[i];water+=W[i];green+=G[i];
    }
    const sink=new Sink([3,4,3]),lines=[];
    const grass=(x,z)=>is(G,x,z),path=(x,z)=>is(P,x,z);
    if(paths&&green) {
      for(let i=0;i<P.length;i++) {A[i]=P[i];B[i]=P[i]||G[i]?1:0;}
      for(const run of contours((x,z)=>grass(x,z)||path(x,z),[3,3,3])) {
        const line=spline(run,.05);
        spread(run,line,grass,path,1.7);
        let port=0;
        for(const s of line) {
          s.y=level(HG,s.x,s.z);
          s.far=Math.min(WIDE,Math.max(.5,s.far+.3));
          let across=.1;
          while(across<2.4&&path(s.x-s.nx*across,s.z-s.nz*across)) across+=.1;
          s.near=Math.min(WIDE,Math.max(.45,s.near+.3,Math.min(1.1,across/2)));
          const open=(sign,w)=>{let o=.1;while(o<w&&(grass(s.x+sign*s.nx*o,s.z+sign*s.nz*o)||path(s.x+sign*s.nx*o,s.z+sign*s.nz*o))) o+=.1;return Math.max(.1,Math.min(w,o));};
          s.far=open(1,s.far);s.near=open(-1,s.near);
          const k=at(s.x-s.nx*.3,s.z-s.nz*.3);
          if(PV[k]) port++;
        }
        if(line.some(s=>!Number.isFinite(s.y))) continue;
        ribbon(sink,line,port*2>line.length?PORT:SOIL,s=>{
          const h=d=>level(HG,s.x+s.nx*d,s.z+s.nz*d)??s.y,a=Math.min(.14,s.near*.6),b=Math.min(.13,s.far*.5);
          return [[-s.near,h(-s.near),0],[-a,h(-a)+.001,-.04],[.02,s.y+.008,-.34],[b,h(b)+.024,-.08],[s.far,h(s.far),.03]];
        });
        line.soil=true;
        lines.push(line);
      }
    }
    if(water&&pond<2) {
      for(let i=0;i<P.length;i++) {A[i]=W[i];B[i]=1;}
      const stone=x0>LAGOON[0]&&z0>LAGOON[1]&&x0<LAGOON[2]&&z0<LAGOON[3];
      for(const run of contours((x,z)=>is(W,x,z)||grass(x,z)||path(x,z),[1,1])) {
        const line=spline(run,.035);
        for(const s of line) s.y=Math.max(pond,level(HG,s.x+s.nx*.45,s.z+s.nz*.45)??pond);
        ribbon(sink,line,stone?COPING:COPING+2,s=>stone?[[-.03,pond-.02,-3],[0,s.y+.035,-.5],[.36,s.y+.04,0],[.37,s.y+.005,.6],[.55,s.y+.005,0]]:[[-.3,pond+.005,-.3],[0,(pond+s.y)/2,-.6],[.3,s.y+.004,-.2],[.55,s.y+.004,0]]);
      }
    }
    if(green) {
      for(let i=0;i<P.length;i++) {A[i]=G[i]||P[i]||W[i]?0:1;B[i]=1;}
      for(const run of contours((x,z)=>{
        let g=0,o=0;
        for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]) {const v=x+a,w=z+b;if(grass(v,w)) g++;if(path(v,w)||is(W,v,w)||is(R,v,w)) o++;}
        return g>0&&o===0;
      },[1,1])) {
        const line=spline(run,.06);
        let length=0;
        for(let i=1;i<line.length;i++) length+=Math.hypot(line[i].x-line[i-1].x,line[i].z-line[i-1].z);
        const last=line.at(-1),closed=Math.hypot(last.x-line[0].x,last.z-line[0].z)<1;
        const ends=s=>s.x-x0<.02||s.z-z0<.02||x0+CHUNK-s.x<.02||z0+CHUNK-s.z<.02;
        if(length<9&&!ends(line[0])&&!ends(last)||closed&&length<14) continue;
        for(const s of line) {s.y=level(HG,s.x+s.nx*.3,s.z+s.nz*.3);s.near=.07;s.far=.42;}
        if(line.some(s=>!Number.isFinite(s.y))) continue;
        ribbon(sink,line,WALK,s=>[[-s.near,s.y,0],[.015,s.y+.004,-.25],[.1,s.y+.016,-.06],[s.far,s.y,.03]]);
        line.soil=true;
        lines.push(line);
      }
    }
    const {sink:road,kerbs}=wear(key,x0,z0,sets[3]);
    const debris=litter({x0,z0,lines,kerbs},trees);
    return {key,x0,z0,ribbon:sink.done([Float32Array,Int8Array,Float32Array]),wear:road.done([Float32Array,Float32Array,Float32Array,Float32Array]),near:index(lines,x0,z0),...debris,ms:performance.now()-from};
  }
  return {
    add(id,turf,trees) {tiles.set(id,{turf,trees});},
    drop(id) {tiles.delete(id);},
    chunk
  };
}
