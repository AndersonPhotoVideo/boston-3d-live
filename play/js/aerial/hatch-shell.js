import { tidy, SURF } from './kit.js';
import { front, slab, pane, xyz } from './theatres-parts.js';

const f = front([-464.55,110.45],[-440.85,116.35]);
const at = (s,d) => f.at(s,d);
const rear = (r,depth,n) => Array.from({length:n+1},(_,i)=>at(r*Math.cos(i*Math.PI/n),-depth*Math.sin(i*Math.PI/n)));
const apron = [[-23.1,0],[-23.1,3.76],[-13,3.76],[-9,4.36],[-5,5.9],[-2.5,6.6],[0,6.8],[2.5,6.6],[5,5.9],[9,4.36],[13,3.76],[23.1,3.76],[23.1,0]].map(p=>at(...p));
const ring = tidy([...rear(16.6,17.1,22),...apron]);
const stone = '#c8b7a4', pale = '#e1cfb9', pink = '#d4b2a9', brass = '#ad8557', dark = '#473329';
const stage = 1.46;

function build(k) {
  const n = [48,24,10][k.lod], far = k.lod===2;
  const point = (i,r,d) => xyz(f,r*Math.cos(i*Math.PI/n),d,stage+r*Math.sin(i*Math.PI/n));
  const strip = (r,d,R,D,col,finish=0) => {
    for (let i=0;i<n;i++) {
      const a = (i+.5)*Math.PI/n, x = (D-d)*Math.cos(a), z = r-R;
      const normal = [x*f.u[0]+z*f.n[0],(D-d)*Math.sin(a),x*f.u[1]+z*f.n[1]];
      const p = [point(i,r,d),point(i+1,r,d),point(i+1,R,D)];
      if (R) p.push(point(i,R,D));
      if (!r) p.shift();
      k.poly(p,col,finish,normal);
    }
  };
  const base = far?tidy([...rear(16.6,17.1,8),...apron]):ring;
  k.prism(base,0,stage,{wall:stone,blank:true,finish:SURF.ASHLAR},'#ab8e73');
  const m = [18,10,4][k.lod];
  for (let j=0;j<m;j++) {
    const a = j*Math.PI/(2*m), b = (j+1)*Math.PI/(2*m);
    strip(12.26*Math.sin(a),-14*Math.cos(a),12.26*Math.sin(b),-14*Math.cos(b),pink,SURF.GRANITE);
  }
  strip(12.26,0,12.26,.45,stone);
  strip(12.26,.45,11.58,.45,pale);
  if (far) {
    strip(11.58,.45,10,-3,brass);
    strip(10,-3,6,-8,'#895535');
    strip(6,-8,0,-8,dark);
  } else {
    let r = 11.58, d = .45;
    for (let j=0;j<8;j++) {
      strip(r,d,r-.17,d-1.08,j%2?'#764528':'#895133');
      strip(r-.17,d-1.08,r-.25,d-1.08,dark);
      strip(r-.25,d-1.08,r-.63,d-1.08,j?'#cb8750':brass);
      if (!k.lod) strip(r-.63,d-1.08,r-.63,d-1.17,'#53301f');
      r -= .63;
      d -= k.lod?1.08:1.17;
    }
    strip(r,d,r-1.4,d-1.64,'#663c27');
    strip(r-1.4,d-1.64,0,d-1.64,dark);
    if (!k.lod) {
      for (let i=-4;i<=4;i++) {
        const h = Math.sqrt((r-1.4)**2-i*i);
        pane(k,f,i-.04,i+.04,stage,stage+h,'#986448',{d:d-1.58});
      }
      slab(k,f,-1.8,1.8,d-1.64,d-1.47,stage,stage+2.74,'#271f1e');
      slab(k,f,-.04,.04,d-1.47,d-1.4,stage,stage+2.74,brass);
    }
  }
  const steps = far?8:n;
  const wings = tidy([...rear(16.44,16.95,steps),...rear(11.94,13.68,steps).reverse()]);
  k.prism(wings,stage,3.68,{wall:'#b2a18e',blank:true,finish:SURF.ASHLAR},pale);
  if (far) return;
  const rim = tidy([...rear(16.5,17,steps),...rear(16.04,16.54,steps).reverse()]);
  k.prism(rim,3.68,4.08,stone,pale);
  k.sweep(ring,1.34,[[0,-.16],[.13,-.16],[.13,.09],[0,.09]],pale);
  for (const t of [-1,1]) {
    const s = 15*t;
    slab(k,f,s-1.45,s+1.45,-1.74,.49,stage,4.32,stone,{finish:SURF.ASHLAR});
    slab(k,f,s-1.55,s+1.55,-1.86,.61,4.32,4.55,pale);
    pane(k,f,s-.93,s+.93,stage,3.85,'#4a4541',{d:.56});
    if (k.lod) continue;
    for (let j=0;j<8;j++) {
      slab(k,f,s-1.42,s+1.42,3.76,5.68-j*.24,j*stage/8,(j+1)*stage/8,stone);
    }
    for (let j=0;j<9;j++) pane(k,f,s-.89,s+.89,1.65+.23*j,1.74+.23*j,'#76685a',{d:.61});
  }
}

export const hatchShell = [{ name:'Hatch Shell', home:'beacon', wide:true, ghost:true, outline:[ring], height:13.72, error:[.12,.7,3], build }];
