const NONE=1, TAR=2, LEFT=4, RIGHT=8, TRENCH=16, PATCH=32, SEAM=64, SPLIT=128, CROSSCUT=256;
const S=0, N=1, W=2, E=3;
const line=(...p)=>p, rect=(a,b,c,d)=>[a,b,c,d];
const LOW=[.3,-.06], HIGH=[.3,1.06];

export const MODULES=[
  {name:'plain',sides:[NONE,NONE,NONE,NONE],weight:9,layers:0},
  {name:'seal run',family:1,sides:[TAR,TAR,NONE,NONE],weight:5,layers:3,tar:[line([.5,-.06],[.5,.1],[.53,.35],[.46,.66],[.5,.9],[.5,1.06])]},
  {name:'seal end',family:1,sides:[TAR,NONE,NONE,NONE],weight:1.1,layers:2,tar:[line([.5,-.06],[.5,.1],[.47,.38],[.52,.62])],crack:[line([.52,.6],[.49,.72],[.53,.83])]},
  {name:'seal tee',family:1,sides:[TAR,TAR,NONE,SEAM],weight:.7,layers:2,tar:[line([.5,-.06],[.5,.1],[.48,.45],[.51,.7],[.5,.9],[.5,1.06]),line([.48,.45],[.62,.52],[.8,.47],[.92,.5],[1.06,.5])]},
  {name:'seal across',family:2,sides:[NONE,NONE,SEAM,SEAM],weight:1.5,layers:2,tar:[line([-.06,.5],[.1,.5],[.34,.55],[.63,.45],[.9,.5],[1.06,.5])]},
  {name:'seal across end',family:2,sides:[NONE,NONE,SEAM,NONE],weight:.8,layers:2,tar:[line([-.06,.5],[.1,.5],[.31,.44],[.56,.53],[.7,.5])],crack:[line([.69,.5],[.77,.54],[.86,.49])]},
  {name:'crack run',family:3,sides:[LEFT,LEFT,NONE,NONE],weight:2.6,layers:3,crack:[line(LOW,[.3,.1],[.37,.3],[.27,.55],[.34,.76],[.3,.9],HIGH)]},
  {name:'crack end',family:3,sides:[LEFT,NONE,NONE,NONE],weight:1.6,layers:2,crack:[line(LOW,[.3,.1],[.25,.3],[.35,.5],[.31,.72])]},
  {name:'crack drift',family:3,sides:[LEFT,RIGHT,NONE,NONE],weight:1.1,layers:2,crack:[line(LOW,[.3,.1],[.38,.34],[.57,.55],[.7,.9],[.7,1.06])]},
  {name:'crack branch',family:3,sides:[LEFT,LEFT,NONE,SPLIT],weight:1,layers:2,crack:[line(LOW,[.3,.1],[.35,.38],[.28,.62],[.3,.9],HIGH),line([.35,.38],[.5,.47],[.66,.43],[.9,.5],[1.06,.5])]},
  {name:'crack across',family:4,sides:[NONE,NONE,SPLIT,SPLIT],weight:.8,layers:2,crack:[line([-.06,.5],[.1,.5],[.29,.43],[.5,.56],[.74,.46],[.9,.5],[1.06,.5])]},
  {name:'crack across end',family:4,sides:[NONE,NONE,SPLIT,NONE],weight:1.2,layers:2,crack:[line([-.06,.5],[.1,.5],[.32,.57],[.52,.47],[.71,.55]),line([.32,.57],[.38,.69],[.35,.8])]},
  {name:'crack meets seal',family:3,sides:[LEFT,TAR,NONE,NONE],weight:.6,layers:1,crack:[line(LOW,[.3,.1],[.34,.28],[.44,.47])],tar:[line([.44,.46],[.49,.66],[.5,.9],[.5,1.06])]},
  {name:'trench run',family:5,sides:[TRENCH,TRENCH,NONE,NONE],weight:2.4,layers:1,box:[rect(.27,-.3,.73,1.3)]},
  {name:'trench end',family:5,sides:[TRENCH,NONE,NONE,NONE],weight:.42,layers:1,box:[rect(.27,-.3,.73,.64)]},
  {name:'trench turn',family:5,sides:[TRENCH,NONE,NONE,CROSSCUT],weight:.14,layers:1,box:[rect(.27,-.3,.73,.72),rect(.27,.28,1.3,.72)]},
  {name:'trench across',family:5,sides:[NONE,NONE,CROSSCUT,CROSSCUT],weight:.34,layers:1,box:[rect(-.3,.28,1.3,.72)]},
  {name:'trench across end',family:5,sides:[NONE,NONE,CROSSCUT,NONE],weight:.16,layers:1,box:[rect(-.3,.28,.58,.72)]},
  {name:'patch start',family:6,sides:[NONE,PATCH,NONE,NONE],weight:.5,layers:1,box:[rect(.1,.34,.9,1.3)]},
  {name:'patch run',family:6,sides:[PATCH,PATCH,NONE,NONE],weight:.5,layers:1,box:[rect(.1,-.3,.9,1.3)]},
  {name:'patch cracked',family:6,sides:[PATCH,PATCH,NONE,NONE],weight:.3,layers:1,box:[rect(.1,-.3,.9,1.3)],crack:[line([.12,.38],[.3,.44],[.52,.37],[.7,.47],[.88,.42])]},
  {name:'patch small',family:7,sides:[NONE,NONE,NONE,NONE],weight:1.1,layers:2,box:[rect(.24,.28,.7,.68)]},
  {name:'pothole fill',family:7,sides:[NONE,NONE,NONE,NONE],weight:.8,layers:2,blob:[.52,.48,.17]},
  {name:'hairline',family:8,sides:[NONE,NONE,NONE,NONE],weight:3.4,layers:3,crack:[line([.2,.3],[.34,.42],[.41,.58],[.6,.66],[.72,.8]),line([.41,.58],[.37,.7],[.27,.78])]},
  {name:'crazing',family:9,sides:[NONE,NONE,NONE,NONE],weight:1,layers:4,net:[.5,.5,.4]}
];
{
  let at=0;
  for(const m of MODULES) {m.first=at;at+=m.layers;}
}
export const COLLAR=MODULES.reduce((n,m)=>n+m.layers,0), LAYERS=COLLAR+2, SILT=LAYERS;
const mirrorU=s=>s===LEFT?RIGHT:s===RIGHT?LEFT:s;
const OPTIONS=[];
for(const [id,m] of MODULES.entries()) for(const fu of [false,true]) for(const fv of [false,true]) {
  let s=m.sides;
  if(fu) s=[mirrorU(s[S]),mirrorU(s[N]),s[E],s[W]];
  if(fv) s=[s[N],s[S],s[W],s[E]];
  OPTIONS.push({id,m,fu,fv,s,weight:m.weight/4});
}

const AGE={motorway:.25,motorway_link:.3,trunk:.4,trunk_link:.45,primary:.85,secondary:1,tertiary:1.05,residential:1.1};

export function solve({rows,cols,seed,type,service}) {
  let state=seed>>>0||1;
  const rand=()=>{state=state+0x6d2b79f5>>>0;let t=Math.imul(state^state>>>15,1|state);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
  rand();
  const age=(AGE[type]??1)*(service?1.25:1)*(.75+.6*rand()),n=rows*cols;
  const cells=new Array(n).fill(null),BLOCK=16;
  const highway=/motorway|trunk/.test(type);
  function block(from,to) {
    const size=(to-from)*cols,open=[],done=new Array(size).fill(null);
    const legal=(o,r,c)=>{
      if(highway&&o.m.family>=5) return false;
      if(c===0&&!(o.s[W]&(NONE|CROSSCUT))) return false;
      if(c===cols-1&&!(o.s[E]&(NONE|CROSSCUT))) return false;
      const below=r===0?NONE:r===from?cells[(r-1)*cols+c].s[N]:0;
      if(below&&o.s[S]!==below) return false;
      return r!==rows-1||o.s[N]===NONE;
    };
    for(let i=0;i<size;i++) {
      const r=from+Math.floor(i/cols),c=i%cols;
      open.push(OPTIONS.filter(o=>legal(o,r,c)));
      if(!open[i].length) return null;
    }
    const sides=(list,k)=>{let m=0;for(const o of list) m|=o.s[k];return m;};
    function spread(start) {
      const todo=start;
      while(todo.length) {
        const i=todo.pop(),r=Math.floor(i/cols),c=i%cols;
        for(const [dr,dc,mine,theirs] of [[1,0,N,S],[-1,0,S,N],[0,1,E,W],[0,-1,W,E]]) {
          const a=r+dr,b=c+dc;
          if(a<0||b<0||a>=to-from||b>=cols) continue;
          const j=a*cols+b,mask=sides(open[i],mine),kept=open[j].filter(o=>o.s[theirs]&mask);
          if(!kept.length) return false;
          if(kept.length<open[j].length) {open[j]=kept;todo.push(j);}
        }
      }
      return true;
    }
    if(!spread(Array.from({length:size},(_,i)=>i))) return null;
    for(let turn=0;turn<size;turn++) {
      let pick=-1,low=Infinity;
      for(let i=0;i<size;i++) if(!done[i]) {
        let sum=0,log=0;
        for(const o of open[i]) {sum+=o.weight;log+=o.weight*Math.log(o.weight);}
        const entropy=Math.log(sum)-log/sum+rand()*1e-3;
        if(entropy<low) {low=entropy;pick=i;}
      }
      const r=from+Math.floor(pick/cols),c=pick%cols;
      const crowd=new Map();
      let busy=0;
      for(let a=Math.max(0,r-5);a<=Math.min(rows-1,r+5);a++) for(let b=0;b<cols;b++) {
        const o=a<from?cells[a*cols+b]:a<to?done[(a-from)*cols+b]:null;
        if(!o||!o.m.family) continue;
        crowd.set(o.m.family,(crowd.get(o.m.family)||0)+1);
        if(Math.abs(a-r)<3) busy++;
      }
      let sum=0;
      const weights=open[pick].map(o=>{
        let w=o.m.net?o.weight*(c===0||c===cols-1?2.4:.3):o.weight;
        if(o.m.family) {
          w*=age;
          const starts=(o.s[S]===NONE)+(o.s[N]===NONE)+(o.s[W]===NONE)+(o.s[E]===NONE);
          const same=crowd.get(o.m.family)||0;
          if(starts===4) w*=.78**busy*.55**same;
          else if(starts===3) w*=same>2?2.2:.75;
          else w*=.8**Math.max(0,same-2)*.9**busy;
        }
        sum+=w;
        return w;
      });
      let roll=rand()*sum,k=0;
      while(k<weights.length-1&&(roll-=weights[k])>0) k++;
      done[pick]=open[pick][k];
      open[pick]=[done[pick]];
      if(!spread([pick])) return null;
    }
    return done;
  }
  for(let from=0;from<rows;from+=BLOCK) {
    const to=Math.min(rows,from+BLOCK);
    let got=null;
    for(let t=0;t<40&&!got;t++) got=block(from,to);
    if(!got) {
      const blank=OPTIONS[0];
      got=Array.from({length:(to-from)*cols},(_,i)=>{
        const below=i<cols&&from?cells[(from-1)*cols+i].s[N]:NONE;
        return below===NONE?blank:OPTIONS.find(o=>o.s[S]===below&&o.s[N]===NONE&&o.s[W]===NONE&&o.s[E]===NONE)||blank;
      });
    }
    got.forEach((o,i)=>cells[from*cols+i]=o);
  }
  const tone=new Float32Array(n).fill(-1),out=new Array(n).fill(null),joined=TRENCH|PATCH|CROSSCUT;
  for(let i=0;i<n;i++) {
    const o=cells[i];
    if(!o.m.layers) continue;
    if(tone[i]<0) {
      const value=rand(),todo=[i];
      tone[i]=value;
      while(todo.length) {
        const j=todo.pop(),r=Math.floor(j/cols),c=j%cols;
        for(const [dr,dc,k] of [[1,0,N],[-1,0,S],[0,1,E],[0,-1,W]]) {
          const a=r+dr,b=c+dc;
          if(a<0||b<0||a>=rows||b>=cols||!(cells[j].s[k]&joined)||tone[a*cols+b]>=0) continue;
          tone[a*cols+b]=value;todo.push(a*cols+b);
        }
      }
    }
    out[i]={name:o.m.name,layer:o.m.first+Math.floor(rand()*o.m.layers),fu:o.fu,fv:o.fv,tone:tone[i],s:o.s};
  }
  return out;
}

export function paint(size) {
  const data=new Uint8Array(size*size*4*LAYERS);
  let state=90125;
  const rand=()=>{state=state+0x6d2b79f5>>>0;let t=Math.imul(state^state>>>15,1|state);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
  const inside=(x,z)=>Math.max(0,Math.min(1,(Math.min(x,z,1-x,1-z)-.012)/.05));
  const curve=points=>{
    const out=[points[0]];
    for(let i=1;i<points.length;i++) {
      const a=points[Math.max(0,i-2)],b=points[i-1],c=points[i],d=points[Math.min(points.length-1,i+1)];
      for(const t of [.5,1]) out.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));
    }
    return out;
  };
  const rough=(points,amount,deep)=>{
    let q=points;
    for(let k=0;k<deep;k++) {
      const r=[q[0]];
      for(let i=1;i<q.length;i++) {
        const a=q[i-1],b=q[i],dx=b[0]-a[0],dz=b[1]-a[1],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=inside(x,z)*(rand()-.5)*amount;
        r.push([x-dz*d,z+dx*d],b);
      }
      q=r;
    }
    return q;
  };
  const jitter=(p,by)=>p.map(([x,z])=>x<.11||x>.89||z<.11||z>.89?[x,z]:[x+(rand()-.5)*by,z+(rand()-.5)*by]);
  function strokes(list,amount,by,free) {
    const out=[];
    for(const points of list||[]) {
      const start=points[0],end=points.at(-1),q=rough(curve(jitter(points,by)),amount,4),total=q.length-1;
      const open=p=>p[0]>.02&&p[0]<.98&&p[1]>.02&&p[1]<.98;
      let swell=rand();
      for(let i=1;i<q.length;i++) {
        const t=(i-.5)/total;
        swell=Math.max(0,Math.min(1,swell+(rand()-.5)*.3));
        let s=free?.5+.5*swell:1;
        if(free&&open(end)) s*=Math.min(1,(1-t)*2.4+.08);
        if(free&&open(start)&&points===list[0]) s*=Math.min(1,t*2.4+.08);
        const calm=inside(q[i][0],q[i][1]);
        if(free) s=s*calm+.75*(1-calm);
        out.push([q[i-1][0],q[i-1][1],q[i][0],q[i][1],s]);
      }
      if(!free) continue;
      for(let n=2+Math.floor(rand()*3);n>0;n--) {
        const i=1+Math.floor((.12+.76*rand())*(total-1)),a=q[i],b=q[Math.max(0,i-4)],long=.05+.15*rand(),steps=12;
        let turn=Math.atan2(a[1]-b[1],a[0]-b[0])+(rand()<.5?-1:1)*(.55+.7*rand()),x=a[0],z=a[1];
        for(let k=0;k<steps;k++) {
          turn+=(rand()-.5)*.95;
          const u=x+Math.cos(turn)*long/steps,w=z+Math.sin(turn)*long/steps;
          if(Math.min(u,w,1-u,1-w)<.07) break;
          out.push([x,z,u,w,.55*(1-k/steps)]);
          x=u;z=w;
        }
      }
    }
    return out;
  }
  const REACH=.25/3,D=new Float32Array(size*size),K=new Float32Array(size*size);
  function splat(list) {
    D.fill(9);K.fill(0);
    for(const [ax,az,bx,bz,k] of list) {
      const ux=bx-ax,uz=bz-az,L=ux*ux+uz*uz||1;
      const i0=Math.max(0,Math.floor((Math.min(ax,bx)-REACH)*size)),i1=Math.min(size-1,Math.ceil((Math.max(ax,bx)+REACH)*size));
      const j0=Math.max(0,Math.floor((Math.min(az,bz)-REACH)*size)),j1=Math.min(size-1,Math.ceil((Math.max(az,bz)+REACH)*size));
      for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) {
        const x=(i+.5)/size-ax,z=(j+.5)/size-az,t=Math.max(0,Math.min(1,(x*ux+z*uz)/L)),e=Math.hypot(x-ux*t,z-uz*t),o=j*size+i;
        if(e<D[o]) {D[o]=e;K[o]=k;}
      }
    }
  }
  function layer(at,{crack=[],tar=[],field,net}) {
    const base=4*at*size*size;
    splat(crack);
    for(let o=0;o<size*size;o++) {
      const x=(o%size+.5)/size,z=(Math.floor(o/size)+.5)/size;
      let d=D[o],s=K[o];
      if(net) {
        const e=net(x,z);
        if(e[1]>0&&e[0]<d) {d=e[0];s=Math.max(e[1],d>.03?0:s);}
      }
      data[base+4*o]=Math.min(255,d*3/.25*255);
      data[base+4*o+3]=s*255;
      data[base+4*o+2]=Math.max(0,Math.min(255,(field?field(x,z)*3+.25:.5)/.5*255));
    }
    splat(tar);
    for(let o=0;o<size*size;o++) data[base+4*o+1]=Math.min(255,D[o]*3/.25*255);
  }
  function shards(amount) {
    const n=16,pts=Array.from({length:n*n},(_,i)=>[(i%n+.5+(rand()-.5)*.85)/n,(Math.floor(i/n)+.5+(rand()-.5)*.85)/n]),out=[0,0];
    return (x,z)=>{
      const s=amount(x,z);
      out[1]=s;
      if(s<=0) return out;
      let a=9,b=9;
      const i=Math.floor(x*n),j=Math.floor(z*n);
      for(let v=Math.max(0,j-2);v<=Math.min(n-1,j+2);v++) for(let u=Math.max(0,i-2);u<=Math.min(n-1,i+2);u++) {
        const p=pts[v*n+u],e=Math.hypot(p[0]-x,p[1]-z);
        if(e<a) {b=a;a=e;} else if(e<b) b=e;
      }
      out[0]=(b-a)*.55;
      return out;
    };
  }
  const box=list=>(x,z)=>{
    let d=9;
    for(const [a,b,c,e] of list) {
      const u=Math.abs(x-(a+c)/2)-(c-a)/2,v=Math.abs(z-(b+e)/2)-(e-b)/2;
      d=Math.min(d,Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(0,Math.max(u,v)));
    }
    return d;
  };
  for(const m of MODULES) for(let v=0;v<m.layers;v++) {
    const crack=strokes(m.crack,.5,.07,true),tar=strokes(m.tar,.2,.05,false);
    let field=null;
    if(m.box) {
      const shift=m.family===7?m.box.map(b=>{const u=(rand()-.5)*.2,w=(rand()-.5)*.2,s=rand()*.12;return [b[0]+u-s,b[1]+w,b[2]+u,b[3]+w+s];}):m.box;
      field=box(shift);
    }
    if(m.blob) {
      const [x,z,r]=m.blob,a=rand()*6,b=rand()*6;
      field=(u,w)=>{const t=Math.atan2(w-z,u-x);return Math.hypot(u-x,w-z)-r*(1+.16*Math.sin(2*t+a)+.1*Math.sin(3*t+b));};
    }
    let net=null;
    if(m.net) {
      const [x,z,r]=m.net,e=rand()*6,g=rand()*6,wide=.62+.38*rand();
      net=shards((u,w)=>{
        const t=Math.atan2(w-z,u-x),edge=r*(1+.2*Math.sin(2*t+e)+.13*Math.sin(3*t+g))*wide;
        return Math.max(0,Math.min(.7,(1-Math.hypot(u-x,w-z)/edge)*1.5))*inside(u,w);
      });
    }
    layer(m.first+v,{crack,tar,field,net});
  }
  const spokes=[];
  for(let i=0;i<5;i++) {
    const a=i*1.257+rand()*.7,q=rough([[.5+.2*Math.cos(a),.5+.2*Math.sin(a)],[.5+(.34+.08*rand())*Math.cos(a+.2),.5+(.34+.08*rand())*Math.sin(a+.2)]],.9,2);
    for(let k=1;k<q.length;k++) spokes.push([...q[k-1],...q[k],.8-.2*k/q.length]);
  }
  const ring=shards((x,z)=>{const r=Math.hypot(x-.5,z-.5),t=Math.atan2(z-.5,x-.5);return r<.33?0:Math.max(0,Math.min(.6,(.40+.07*Math.sin(2*t+1)-r)*9))*inside(x,z);});
  layer(COLLAR,{crack:spokes,net:ring,field:(x,z)=>(Math.hypot(x-.5,z-.5)-.33)*.72});
  layer(COLLAR+1,{field:(x,z)=>box([rect(.14,.27,.86,.73)])(x,z)*.58});
  return data;
}
