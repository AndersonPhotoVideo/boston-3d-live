import { beam, SURF } from './kit.js';
import { front, slab, face } from './theatres-parts.js';

const teal = '#176961', rail = '#214c47', concrete = '#aca697';
const south = [-607.8,290.2], north = [-589.2,268.1];
function build(k) {
  const path = [], count = [12,7,3][k.lod];
  function ramp([x,z], dir, y, end) {
    const p = (s,d,h) => [x + .762*s - .648*d*dir, h, z + .648*s + .762*d*dir];
    const run = [p(0,0,y), p(24,0,y-1.54)];
    for (let i=1; i<=count; i++) {
      const a = Math.PI*i/count;
      run.push(p(24+2.55*Math.sin(a),2.55*(1-Math.cos(a)),y-1.54-.49*i/count));
    }
    run.push([...end]);
    return run;
  }
  path.push(...ramp(south,1,5.35,[-629.6,.04,278]).reverse());
  for (let i=1; i<count; i++) {
    const t=i/count;
    path.push([south[0]+18.6*t,5.35+.48*Math.sin(Math.PI*t),south[1]-22.1*t]);
  }
  path.push(...ramp(north,-1,5.35,[-610.7,.04,243.6]));
  const section = path.map(([x,y,z],i) => {
    const a = path[Math.max(0,i-1)], b = path[Math.min(path.length-1,i+1)];
    const normal = (dx,dz) => { const l = Math.hypot(dx,dz) || 1; return [-dz/l,dx/l]; };
    const u = normal(x-a[0],z-a[2]), v = normal(b[0]-x,b[2]-z);
    const scale = 1 / (1 + u[0]*v[0] + u[1]*v[1]);
    return (d,h) => [x+(u[0]+v[0])*d*scale,y+h,z+(u[1]+v[1])*d*scale];
  });
  for (let i=1;i<section.length;i++) {
    const a=section[i-1], b=section[i];
    k.poly([a(-1.45,0),a(1.45,0),b(1.45,0),b(-1.45,0)],'#89867e',0,[0,1,0]);
    k.poly([a(-1.45,-.83),a(1.45,-.83),b(1.45,-.83),b(-1.45,-.83)],'#263835',0,[0,-1,0]);
    for (const side of [-1,1]) {
      const d=1.45*side, p=a(d,0), q=b(d,0), L=Math.hypot(q[0]-p[0],q[2]-p[2]);
      const n=[(p[2]-q[2])*side,0,(q[0]-p[0])*side];
      k.poly([a(d,-.83),b(d,-.83),b(d,.35),a(d,.35)],teal,0,n);
      if (k.lod===2) continue;
      for (const h of k.lod ? [1.16] : [.49,.65,.81,.97,1.16]) beam(k,a(d,h),b(d,h),h===1.16?.077:.041,rail);
      const m=Math.ceil(L/(k.lod?5:2.2));
      for(let j=0;j<m;j++) {
        const [x,y,z]=p.map((v,t)=>v+(q[t]-v)*j/m);
        k.box(x,z,.075,.075,y+.27,y+1.17,rail);
      }
    }
  }
  for (const [x,y,z] of [path[count+2],path[count*2+2],path[1+Math.floor(count/2)],path[path.length-2-Math.floor(count/2)]]) {
    const h = y-.8;
    k.cyl(x,z,.76,.72,0,h-1,concrete,{seg:12,finish:SURF.CONCRETE});
    k.cyl(x,z,.72,1.54,h-1,h+.06,concrete,{seg:12,finish:SURF.CONCRETE});
  }
  for (const i of [1,path.length-2]) {
    const [x,y,z] = path[i], [a,h,b] = path[i===1?0:path.length-1];
    k.cyl((x+a)/2,(z+b)/2,.45,.53,0,(y+h)/2-.79,concrete,{seg:10});
  }
  const f=front([-628.3,268.6],[-615.3,254.2]);
  for(const s of [0,f.L]) k.cyl(...f.at(s),.16,.12,0,6.48,'#e6e2d7',{seg:8});
  slab(k,f,-.12,f.L+.12,-.13,.13,6.09,6.43,'#e6e2d7',{bottom:true});
  const c=f.L/2;
  slab(k,f,c-2,c+2,-.18,.18,5.41,6.93,'#ba4634');
  if (k.lod===2) return;
  for(const s of [c-3.55,c+3.55]) {
    for(const t of [-2.6,2.6]) k.box(...f.at(s+t),.046,.046,4.6,6.1,'#423e35');
    slab(k,f,s-3.1,s+3.1,-.1,.1,4.28,4.76,'#342f2b',{bottom:true});
    if (!k.lod) face(k,f,s,4.52,.14,5.7,.44,(ctx,w,h)=>{
      ctx.fillStyle='#ffcf46'; ctx.font='bold '+h*.86+'px Arial'; ctx.textAlign='center'; ctx.fillText('\u25c6    CARS ONLY    \u25c6',w/2,h*.84,w);
    },{px:256});
  }
  if (!k.lod) for (const side of [f,front(f.b,f.a)]) face(k,side,c,6.17,.23,3.95,1.45,(ctx,w,h)=>{
    ctx.fillStyle='#f1bf43'; ctx.fillRect(0,h*.48,w,h*.52);
    ctx.textAlign='center'; ctx.font='bold '+h*.39+'px Arial'; ctx.fillStyle='white'; ctx.fillText('DANGER',w/2,h*.4);
    ctx.fillStyle='#2f2624'; ctx.font='bold '+h*.27+'px Arial'; ctx.fillText('LOW CLEARANCE',w/2,h*.85);
  });
}
function after(world, streets, to) {
  const f = front(to(...south),to(...north));
  for (const items of [streets.trees, streets.lamps]) for (let i=items.length-1;i>=0;i--) {
    const t=items[i], x=t.x-f.a[0], z=t.z-f.a[1];
    const s=x*f.u[0]+z*f.u[1], d=x*f.n[0]+z*f.n[1], pad=items===streets.trees?4.5:1.8;
    if (s < -6-pad || s > f.L+6+pad) continue;
    if (Math.abs(d)>pad && !(Math.min(s,f.L-s) < pad && d > -27-pad && d < 24+pad)) continue;
    if (t.solid) t.solid.minH=99;
    items.splice(i,1);
  }
}
export const magazineBridge = [{ name: 'Magazine Beach footbridge', home: 'cambridgeport', outline: [[[-632,240],[-564,240],[-564,312],[-632,312]]], open: true, bare: true, height: 7, after, error: [.12,.7,3], build }];
