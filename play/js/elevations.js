// Render-only choices. Never change the architectural plan used by placement.
import { front, slab, pane, xyz } from './aerial/theatres-parts.js';
import { SURF } from './surfaces.js';
import { inside, ledge } from './aerial/kit.js';
import { MAPS, out } from './aerial/maps.js';

const CAMPUS = [[-2100,1590],[-1962,1628],[-1880,1645],[-1845,1625],[-1775,1590],[-1735,1640],[-1690,1700],[-1670,1735],[-1760,1830],[-1830,1900],[-1900,2100],[-2240,2110],[-2280,1850],[-2170,1790],[-2110,1740]];

const stone = ['#d7c9ae','#ba9d78','#dfd8c6','#b59c8d','#e3c99e','#a79c8e'];
const paint = ['#243535','#522c2a','#343537','#384438','#233345','#4b3b35'];
const iron = '#232529';

export function elevation(b,P,district) {
  if (P.y0>.31 || P.Hw<3 || P.kind==='glass' || b.brick || P.edges.some(e=>e.fac?.nb || e.wrapNb)) return;
  const seed = (Math.imul(Math.round(b.c[0]*10),73856093)^Math.imul(Math.round(b.c[1]*10),19349663))>>>0;
  const north = district==='northend' || district==='civic' && b.c[1]<-300 && b.c[0]>-85;
  const loft = district==='seaport' || district==='chinatown' && b.c[0]>40 || district==='zakim' && b.c[1]>200;
  const terrace = ['backbay','beacon','southend','northeastern'].includes(district);
  const trim = stone[seed%6], dark = paint[(seed>>>6)%6];
  const campus = MAPS[district] && inside(out(MAPS[district],...b.c),CAMPUS);
  P.detail = {seed,north,loft,terrace,trim,dark,campus,grown:b.before?.h<=25 && b.h<=42};
  if (P.kind!=='row') return;
  const colour = north && !P.wood ? [.245,.064,.037] : P.wallCol;
  const gain = .72+(seed%67)/100;
  P.wallCol = Object.assign(colour.map((c,i)=>Math.min(.94,c*gain*(i===0?1:(.83+(seed>>>9)%34/100)))),{k:north?SURF.BRICK:P.wallCol.k});
  // Give the entrance storey more headroom without moving a single doorstep.
  if (P.fl1<3 && P.floors.length>1 && P.fh>3.05) {
    const lift=.25+(seed%4)*.09;
    P.fh-=lift/P.floors.length;
    P.floors=P.floors.map((y,i)=>P.fl1+i*P.fh+(i?lift:0));
    P.detail.lift=lift;
  }
}

// Iron galleries with alternating stair flights. Use cut strips for the
// balusters and stringers instead of tessellating dozens of little cylinders.
function escape(k,f,levels,seed) {
  const a=.32+(f.L-4.1)*(.16+(seed%5)*.17), b=a+3.35;
  const line=(s,t,y,h,d,w)=>k.poly([xyz(f,s-w,d,y),xyz(f,s+w,d,y),xyz(f,t+w,d,h),xyz(f,t-w,d,h)],iron,0,[f.n[0],0,f.n[1]]);
  levels.forEach((y,j)=>{
    slab(k,f,a,b,y>4.7&&!k.mobile?.17:0,1.13,y-.12,y,iron,{bottom:true});
    pane(k,f,a,b,y+.91,y+1,iron,{d:1.13});
    for(let i=0;i<=12;i+=k.mobile?2:1) line(a+i*3.35/12,a+i*3.35/12,y,y+.96,1.12,.024);
    for(const s of [a,b]) slab(k,f,s-.035,s+.035,0,1.13,y+.93,y+1,iron);
    if (!j) return;
    const lo=levels[j-1], s=j%2?a+.31:b-.31, t=a+b-s;
    for(const d of [.31,.97])line(s,t,lo,y,d,.078);
    for(let i=1;i<11;i+=k.mobile?2:1){
      const u=s+(t-s)*i/11, v=lo+(y-lo)*i/11;
      pane(k,f,u-.14,u+.14,v-.075,v,iron,{d:.95});
      if(!k.mobile) k.poly([xyz(f,u-.14,.31,v),xyz(f,u+.14,.31,v),xyz(f,u+.14,.97,v),xyz(f,u-.14,.97,v)],iron,0,[0,-1,0]);
    }
  });
}

export function relief(k,P,open,shopAt) {
  if(!P.detail || k.lod>1) return;
  const {seed,north,terrace,loft,trim,dark,campus}=P.detail, top=P.Hw-.15;
  for(const e of P.edges){
    if(e.l<2.45 || (!e.fac && !open(e))) continue;
    const f=e.N[0]*(-e.U[1])+e.N[1]*e.U[0]>0?front(e.p0,e.p1):front(e.p1,e.p0);
    const w=e.l, store=e.fac?.stores || e.ped || P.chinaEdge || [0,w/2,w].some(u=>shopAt(e.f,u));
    const row=P.kind==='row' && e.fac, bay=row && e.fac.mods.some(m=>m.bay);
    // Tower walls are single-sided. A closed box on their reverse shows
    // its underside through a culled wall in flight and on split parcels.
    const project=(a,b,d0,d1,y0,y1,c,options)=>P.kind==='row'
      ? slab(k,f,a,b,d0,d1,y0,y1,c,options)
      : y0>24 ? pane(k,f,a,b,y0,y1,c,{d:d1}) : ledge(k,f.at(a),f.at(b),d1,y0,y1,c);
    const cap=seed%3===1?dark:trim;
    const band=(y,h,d,c)=>k.lod || k.mobile ? pane(k,f,0,w,y,y+h,c,{d:.05}) : project(0,w,-.06,d,y,y+h,c,{bottom:true});
    let belt=-9;
    if(!store && top>5 && !(row && P.fl1<3 && P.floors.length===1)) band(belt=row && P.fl1<3 ? (P.floors[1]||3.5)-.25 : row?3.69:4.28,.25,.26,trim);
    if(top<5 && shopAt(e.f,w/2)) continue;
    band(top-.55,.44,.33,cap);
    if(k.lod) continue;
    project(-.06,w+.06,-.08,.54,top-.12,top+.09,dark,{bottom:true});
    if(!k.mobile) {
      const count=Math.max(2,Math.round(w/(.64+.16*(seed%4))));
      for(let i=0;i<count;i++){
        const u=w*(i+.5)/count;
        project(u-.09,u+.09,0,.47,top-.53,top-.1,trim,{bottom:true});
      }
    }
    const levels=row ? P.floors.map(y=>y-.15).filter(y=>y>2.7 && y<top-1.9) : [];
    if(!row) {
      const ground=top>10.9?4.6:0, n=Math.max(1,Math.round((top-ground)/(loft?4:3.6)));
      for(let j=ground?0:1;j<n;j++) levels.push(ground+j*(top-ground)/n);
      if(!store && e.fac && top>4) {
        const bays=Math.max(1,Math.round(w/(loft?4:5.3))), step=w/bays;
        for(let i=0;i<=bays;i++){
          const x=.18+(w-.36)*i/bays;
          project(x-.17,x+.17,0,.3,0,4.26,trim);
          if(!k.mobile)project(x-.23,x+.23,0,.39,3.8,4.24,cap);
        }
        const u=step*(.5+seed%bays);
        project(u-.97,u+.97,0,.21,.02,3.39,dark);
        pane(k,f,u-.77,u+.77,.16,3.18,'#415460',{d:.23});
        for(const h of [.25,2.52])pane(k,f,u-.78,u+.78,h,h+.12,trim,{d:.25});
        pane(k,f,u-.042,u+.042,.1,2.52,trim,{d:.26});
        project(u-1.19,u+1.19,0,1.2,3.36,3.57,dark,{bottom:true});
      }
    }
    for(const y of levels) if(y>4.7 && (!k.mobile || e.fac && (y-.12>belt+.25 || y+.04<belt)))band(y-.12,.16,.16,seed%2?trim:dark);
    const back=!e.fac?.road;
    const walkup=P.kind==='row' && !P.wood && ['brick','brownstone','limestone'].includes(P.style);
    if(walkup && !campus && !bay && !e.wrapNb && !e.ped && w>4.4 && levels.length && (P.H<=25.2 || P.detail.grown) && (back || north && seed%5!==0 || loft && seed%3!==0 || !terrace && seed%5===1))
      escape(k,f,levels.filter(y=>!store || y>=3.8),seed);
  }
}
