import { beam, SURF } from './kit.js';
import { front, slab, xyz, pane } from './theatres-parts.js';

// Render-only details. Never change the footprint plan, its obstacles or its RNG.
const iron = '#313332', cream = '#c5b59e';
const sideStreet = /^(Salem|Prince|Parmenter|Fleet|Richmond|North|Endicott|Cooper|Thacher|Charter|Clark|Garden Court) Street$/;

function tenement(k, f, P, seed, corner) {
  const w = f.L, top = P.Hw - .15, trim = [cream, '#694435', iron][seed % 3];
  const lip = P.mansard ? 0 : (seed % 5) * .29;
  slab(k,f,0,w,-.22,.24,top-.48,top+lip,trim);
  slab(k,f,-.08,w+.08,-.32,.48,top+lip,top+lip+.21,iron);
  if (!k.lod && corner && w > 5 && top > 7) {
    const end = Math.min(w-.2,6.4);
    slab(k,f,.2,end,0,.13,.06,3,iron);
    for (const [lo,hi,y] of [[.36,1.57,.28],[1.74,end-.16,.65]]) pane(k,f,lo,hi,y,2.8,'#425358',{d:.16});
    slab(k,f,1.35,1.41,.15,.24,.91,1.45,cream);
    slab(k,f,.15,w-.15,0,1.03,3.25,3.47,['#65322a','#28423b','#343545'][seed%3]);
    slab(k,f,.15,w-.15,.95,1.05,3.03,3.26,trim);
  }
  if (!k.lod) for (let s=.32; s<w-.2; s+=.64) slab(k,f,s,s+.14,0,.4,top-.31,top+.02,trim);
  if (P.detail || P.kind!=='row' || P.H>25.2 || P.wood || w<5 || top<9 || seed%3===0) return;
  const a = Math.min(w-3.8, w*(seed%2 ? .18 : .48)), b = a+3.35;
  const floors = P.floors || [];
  for (let j=0;j<floors.length;j++) {
    const y = floors[j]-.1;
    if (y < 3 || y > top-2) continue;
    slab(k,f,a,b,.02,1.08,y,y+.11,iron);
    slab(k,f,a,b,1.01,1.09,y+1,y+1.08,iron);
    const post = k.mobile ? .48 : .22;
    if (!k.lod) for(let u=a;u<=b;u+=post) beam(k,xyz(f,u,1.04,y),xyz(f,u,1.04,y+1),.036,iron);
    if (!k.lod) for(const s of [a,b]) {
      beam(k,xyz(f,s,0,y+1),xyz(f,s,1.05,y+1),.06,iron);
      beam(k,xyz(f,s,0,y-.82),xyz(f,s,1,y),.07,iron);
    }
    if (j+1<floors.length) {
      const rise = floors[j+1]-floors[j], run = j%2 ? -1 : 1, start = run>0 ? a+.39 : b-.39;
      for (const d of [.31,.93]) beam(k,xyz(f,start,d,y),xyz(f,start+run*2.5,d,y+rise),.09,iron);
      if (!k.mobile && !k.lod) for (let step=1;step<12;step++) {
        const u = start+run*2.5*step/12;
        slab(k,f,u-.11,u+.11,.32,.94,y+rise*step/12,y+rise*step/12+.055,iron);
      }
    }
  }
}

// Limit district treatments to their street-facing edges.
export function districtStyle(district,x,z,road) {
  if (district==='seaport' && x>-520 && x<35 && z>-280 && z<330 && /^(Congress Street|Summer Street|A Street|Sleeper Street|Stillings Street|Thomson Place|Farnsworth Street|Melcher Street|Boston Wharf Road)$/.test(road)) return 'fort';
  if (district==='chinatown' && x>42 && x<365 && z>-422 && z<25 && /^(South Street|Lincoln Street|Beach Street|Kneeland Street|Atlantic Avenue|Essex Street|East Street|Beach Street Extension)$/.test(road)) return 'leather';
  if (district==='zakim' && z>220 && x>25 && x<410 && /^(Canal|Friend|Portland|Causeway|Haverhill|Merrimac) Street$/.test(road)) return 'bulfinch';
  if (district==='common' && x>-405 && x<330 && z>-335 && z<405 &&
      /^(Tremont|Park|Beacon|Boylston) Street$/.test(road)) return 'common';
  if (district==='fenway' && z < -445 && z > -640 && x > -150 && x < 270 &&
      /^(Commonwealth Avenue|Beacon Street|Brookline Avenue|Kenmore Street)$/.test(road)) return 'kenmore';
}

function commercial(k,f,P,style,seed) {
  const w=f.L, top=P.Hw-.15, n=Math.max(1,Math.round(w/(3.2+seed%4*.32)));
  const trim=['#af9881','#b9ad99','#806451'][seed%3];
  const cap=seed%2 ? iron : trim;
  slab(k,f,0,w,0,.32,3.82,4.16,trim);
  slab(k,f,0,w,-.1,.46,top-.55,top-.16,cap);
  slab(k,f,-.09,w+.09,-.1,.62,top-.16,top+.13,trim);
  if (style==='bulfinch') {
    const bays=Math.max(1,Math.round(w/7.4));
    for(let j=0;j<bays;j++) {
      const mid=(j+.5)*w/bays, r=w/bays*.46;
      slab(k,f,mid-r,mid+r,0,.37,top-.95,top-.65,cap);
      if (!k.lod && !f.store) {
        slab(k,f,mid-r,mid+r,0,.72,3.24,3.46,cap);
        for (const s of [mid-r,mid+r]) slab(k,f,s-.12,s+.12,0,.32,0,4.31,trim);
      }
    }
  }
  if (style==='leather') {
    const bay=w/(P.kind==='row' ? Math.max(1,Math.round(w/7.6)) : Math.max(1,Math.round(w/4.2)));
    slab(k,f,0,w,0,.41,4.39,4.69,iron);
    for (let u=0;u<w-.1;u+=bay) {
      slab(k,f,u,u+.29,0,.32,.07,4.39,iron);
      if (!k.lod) {
        slab(k,f,u-.04,u+.34,0,.4,.05,.57,trim);
        slab(k,f,u-.1,u+.39,0,.4,4.06,4.38,trim);
        slab(k,f,u+.13,u+bay-.06,0,.22,top-1.1,top-.86,trim);
      }
    }
  }
  if (style==='fort') {
    const count=Math.max(1,Math.round(w/5.5)), span=w/count;
    slab(k,f,0,w,0,.36,top-1.1,top-.81,'#783f2c');
    for(let i=0;i<count;i++) {
      const c=(i+.5)*span, r=span*.43;
      for(const s of [c-r,c+r]) slab(k,f,s-.12,s+.12,0,.29,0,3.51,'#874932');
      if (k.lod) continue;
      for(let j=0;j<9;j++){
        const pt=(t,h)=>xyz(f,c+Math.cos(t*Math.PI/9)*(r+h),.34,3.45+(.81+h)*Math.sin(t*Math.PI/9));
        k.poly([pt(j,0),pt(j+1,0),pt(j+1,.23),pt(j,.23)],j===4?cream:'#a06141',SURF.BRICK,[f.n[0],0,f.n[1]]);
      }
      for (let j=-2;j<=2;j++) slab(k,f,c+j*.68-.12,c+j*.68+.12,0,.32,top-1.56,top-1.08,trim);
    }
  }
  if (style==='common') {
    slab(k,f,0,w,0,.27,top-1.18,top-.99,trim);
    if (!k.lod && top>13) {
      slab(k,f,0,w,0,.24,7.54,7.82,trim);
      for(let s=.3;s<w-.2;s+=.83) slab(k,f,s,s+.15,0,.45,top-.91,top-.52,cap);
    }
  }
  if (k.lod) return;
  for(let i=0;i<=n;i++){
    const s=.18+(w-.36)*i/n;
    if (!f.store && style!=='leather' && style!=='fort') slab(k,f,s-.18,s+.18,0,.21,.03,3.83,trim);
    if (i%2===0 && P.kind!=='row') slab(k,f,s-.12,s+.12,0,.14,4.16,top-.55,trim);
  }
}

// Narrow Bay Village lots. Keep doors tied to the planned stoops on rows.
// For a taller undivided block, frame individual entries along the base.
function village(k,f,P,e,seed) {
  const top=P.Hw-.15, count=Math.max(1,Math.round(f.L/6.4));
  for(let i=0;i<count;i++) {
    const a=i*f.L/count,b=(i+1)*f.L/count, tone=(seed+i)%4;
    const trim=[cream,'#88614a','#ded1bf',iron][tone];
    slab(k,f,a,b,0,.33,top-.56,top-.3+tone*.12,trim);
    slab(k,f,a,b,0,.25,3.41,3.58,trim);
    if (k.lod) continue;
    const door=e.fac.mods?.[i]?.door;
    if (!door && P.kind==='row') continue;
    const u=door ? (e.p0===f.a ? door.u : f.L-door.u) : a+1.46;
    const y=door ? door.floor-.15 : .08;
    if (!door) {
      slab(k,f,u-.81,u+.81,0,.16,0,3.12,iron);
      pane(k,f,u-.61,u+.61,y,2.41,['#692e25','#234339','#2c3847','#452925'][tone],{d:.18});
      pane(k,f,u-.61,u+.61,2.48,2.93,'#79878c',{d:.18});
    }
    for(const s of [-.83,.83])slab(k,f,u+s-.094,u+s+.094,0,.26,y,y+2.9,trim);
    slab(k,f,u-1.06,u+1.06,0,.42,y+2.9,y+3.09,trim);
  }
}

export function frontages(k, P, district, shopAt) {
  if (k.lod>1 || P.y0>.3 || P.Hw<6 || P.chinaEdge) return;
  for (const e of P.edges) {
    if (!e.fac || e.l<4 || e.fac.nb) continue;
    const road = e.fac.road, seed = P.seed >>> 0;
    const f = e.N[0]*(-e.U[1])+e.N[1]*e.U[0]>0 ? front(e.p0,e.p1) : front(e.p1,e.p0);
    const [x,z] = f.at(f.L/2);
    if ((district==='backbay' || district==='chinatown') && /^(Melrose|Fayette|Piedmont|Isabella|Cortes|Bay|Church) Street$/.test(road)
        && (district==='backbay' ? x>530 && z>175 : x< -430) && !e.fac.stores && !e.fac.shop) village(k,f,P,e,seed);
    const style = districtStyle(district,x,z,road);
    if (style && P.Hw>8) commercial(k,{...f,store:e.fac.stores || e.fac.shop},P,style,seed);
    if ((district==='northend' || district==='civic' && z < -320 && x > -60 && x < 440) && sideStreet.test(road)) {
      if ([.9,e.l/2,e.l-.9].some(u=>shopAt(e.f,u))) continue;
      tenement(k,f,P,seed,!e.fac.stores && !e.fac.shop && !e.fac.mods?.some(m=>m.bay || m.step!==undefined) && P.edges.some(q=>q.fac?.road && q.fac.road!==road));
    }
  }
}
