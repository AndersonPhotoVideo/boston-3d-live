import { streetQueries } from '../world.js';
import { waterTest } from '../waterfront.js';
import { finish } from '../steps.js';
import { MAPS,KEYS,convert } from '../aerial/maps.js';
import { ownerAt } from '../seam.js';

const boxes=KEYS.filter(k=>k!=='dorchester').map(k=>{
  const {box:[a,b,c,d],e,s}=MAPS[k];
  return [k,a+e,b+s,c+e,d+s];
});
const SEAWALL=.52,WALK=/footway|path|cycleway|steps|pedestrian/;
export function district(x,z) {
  let first;
  for(const [k,a,b,c,d] of boxes) if(x>a&&x<c&&z>b&&z<d) {
    first??=k;
    if(ownerAt(k,...convert('common',k,x,z))===k) return k;
  }
  return first;
}
function junctions(pieces) {
  const nodes=new Map();
  for(const pc of pieces) {
    pc.L=0;
    for(let i=1;i<pc.line.length;i++) pc.L+=Math.hypot(pc.line[i][0]-pc.line[i-1][0],pc.line[i][1]-pc.line[i-1][1]);
    for(const atStart of [true,false]) {
      const J=pc.line.at(atStart?0:-1),q=pc.line.at(atStart?1:-2),k=J.map(v=>v.toFixed(1)).join(',');
      const dx=q[0]-J[0],dz=q[1]-J[1],len=Math.hypot(dx,dz)||1;
      if(!nodes.has(k)) nodes.set(k,{k,J,list:[]});
      nodes.get(k).list.push({pc,atStart,d:[dx/len,dz/len]});
    }
  }
  const result=[];
  for(const j of nodes.values()) {
    const {list}=j;
    if(list.length<3) continue;
    result.push(j);
    list.sort((a,b)=>Math.atan2(a.d[1],a.d[0])-Math.atan2(b.d[1],b.d[0]));
    const major=list.filter(e=>!e.pc.service).length;
    for(const e of list) {
      let t=0;
      for(const o of list) {
        const s=Math.abs(e.d[0]*o.d[1]-e.d[1]*o.d[0]);
        if(s>.25) t=Math.max(t,o.pc.w/2/s+(o.pc.service||e.pc.service?1.5:3.5));
      }
      e.t=Math.min(t||e.pc.w/2,e.pc.L*.45);
      e.cross=!e.pc.service&&(e.pc.w>=7||e.pc.lanes>1||e.pc.zebra)&&major>=3&&!(e.pc.lanes&&/motorway/.test(e.pc.type));
    }
  }
  return result;
}
function ring(row) {
  const r=[];
  for(let i=2;i<row.length;i+=2) r.push([row[i]/1000,row[i+1]/1000]);
  return r;
}
function seawalls(shore,road) {
  const list=[];
  for(const {key,contacts=[]} of shore) for(const [x,z,a,b,w] of contacts) {
    if(w!==SEAWALL||district((x+a)/2,(z+b)/2)!==key) continue;
    const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z))),spot=t=>[x+(a-x)*t/n,z+(b-z)*t/n];
    let from=null;
    for(let i=0;i<=n;i++) {
      const r=i<n&&road(...spot(i+.5)),open=i===n||r&&r.dist<(r.width||6)/2+1&&!WALK.test(r.type||'');
      if(!open) from??=i;
      else if(from!==null) {
        list.push({a:spot(from),b:spot(i),lo0:-.3,lo1:-.3,hi0:1,hi1:1,half:SEAWALL/2,kerb:true});
        from=null;
      }
    }
  }
  return list;
}
export function network({pieces,cells,water},group,level,shore=[]) {
  const buildings=[],extras=new Map(),wet={};
  for(const [key,data] of Object.entries(water)) wet[key]=waterTest(data,shore.find(s=>s.key===key)?.bridge);
  for(const [id,rows] of Object.entries(cells)) {
    const [x,z]=id.split('_').map(Number),list=[];
    for(const row of rows) {
      if(row[0]) buildings.push({h:row[0],minH:row[1],ring:ring(row)});
      else list.push(row);
    }
    extras.set(x*65536+z,list);
  }
  const joins=junctions(pieces);
  const queries=finish(streetQueries(pieces,joins,buildings,{level}));
  const {edgeHash,addObstacle}=queries;
  let edgeVersion=0;
  function load(i,j,most=Infinity) {
    const k=i*65536+j,rows=extras.get(k);
    if(!rows) return;
    const some=rows.length>most?rows.splice(0,most):rows;
    if(some===rows) extras.delete(k);
    edgeVersion++;
    for(const row of some) addObstacle(ring(row)).minH=row[1];
  }
  let last,loading=false;
  edgeHash.get=function(k) {
    const x=Math.round(k/65536),z=k-x*65536,i=Math.floor(x/9),j=Math.floor(z/9),id=i*65536+j;
    if(!loading&&last!==id&&extras.size) {
      loading=true;
      last=id;
      for(let a=i-1;a<=i+1;a++) for(let b=j-1;b<=j+1;b++) load(a,b);
      loading=false;
    }
    return Map.prototype.get.call(this,k);
  };
  function ahead(x,z,r) {
    if(!extras.size) return;
    const u=Math.floor((x+r)/180),v=Math.floor((z+r)/180);
    for(let i=Math.floor((x-r)/180);i<=u;i++) for(let j=Math.floor((z-r)/180);j<=v;j++)
      if(extras.has(i*65536+j)) {
        loading=true;
        load(i,j,120);
        loading=false;
        return;
      }
  }
  function touches(x,z,r) {
    const close=(ax,az,bx,bz)=>{
      const ux=bx-ax,uz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz||1))),dx=x-ax-ux*t,dz=z-az-uz*t;
      return dx*dx+dz*dz<r*r;
    };
    for(let a=Math.floor((x-r)/20);a<=Math.floor((x+r)/20);a++) for(let b=Math.floor((z-r)/20);b<=Math.floor((z+r)/20);b++)
      for(const [o,{p0,p1}] of Map.prototype.get.call(edgeHash,a*65536+b)||[])
        if(o.minH<=1.9&&!o.ghost&&!o.broken&&close(...p0,...p1)) return true;
    const i=Math.floor(x/180),j=Math.floor(z/180);
    for(let a=i-1;a<=i+1;a++) for(let b=j-1;b<=j+1;b++)
      for(const row of extras.get(a*65536+b)||[]) {
        if(row[1]>1.9) continue;
        const n=row.length,shut=(row[2]/1000).toFixed(1)===(row[n-2]/1000).toFixed(1)&&(row[3]/1000).toFixed(1)===(row[n-1]/1000).toFixed(1);
        for(let p=2;p<n;p+=2) {
          const q=p+2<n?p+2:2;
          if(q===2&&shut) break;
          if(close(row[p]/1000,row[p+1]/1000,row[q]/1000,row[q+1]/1000)) return true;
        }
      }
    return false;
  }
  const bounds={x0:Math.min(...boxes.map(b=>b[1])),z0:Math.min(...boxes.map(b=>b[2])),x1:Math.max(...boxes.map(b=>b[3])),z1:Math.max(...boxes.map(b=>b[4]))};
  const guards=seawalls(shore,queries.nearestRoadPoint);
  function loadAll(){ for(const k of extras.keys()){const i=Math.round(k/65536);load(i,k-i*65536);} }
  return {...queries,guards,get edgeVersion(){return edgeVersion;},addObstacle(r){loading=true;edgeVersion++;try{return addObstacle(r);}finally{loading=false;}},loadAll,ahead,touches,pieces,junctions:joins,buildings,group,bounds,district,
    submerged(x,z) {
      const k=district(x,z);
      return !!k&&wet[k](...convert('common',k,x,z));
    }};
}
