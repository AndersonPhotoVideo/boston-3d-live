import { tidy, inset, SURF } from './kit.js';
import { front, pane, slab, xyz } from './theatres-parts.js';

const ring = tidy([[-306.3, 428.5], [-302.8, 428.9], [-303.4, 435.3], [-307.6, 433.8], [-310.5, 455.3], [-309.9, 461.3], [-307.1, 467.6], [-303.5, 473.0], [-298.5, 476.5], [-292.4, 479.2], [-198.4, 515.8], [-179.6, 498.0], [-189.7, 480.6], [-191.5, 481.7], [-287.1, 444.2], [-282.0, 399.9], [-303.4, 397.8]]);
const brick = '#934130', stone = '#eadfcd', steel = '#202d31', glass = '#304754';
function build(k) {
  k.prism(ring,0,20.25,{wall:brick,finish:SURF.BRICK,blank:true},'#716e68');
  const attic = inset(ring,2);
  k.prism(attic,20.25,24.1,{wall:'#cccac1',glass:'#58636a',bay:5.6,floor:3.85,win:[.91,.65],bars:[2,0]},'#918e85');
  for (const [i,a] of ring.entries()) {
    const f=front(a,ring[(i+1)%ring.length]);
    if (f.L<3) continue;
    const n=Math.max(1,Math.round(f.L/7.1)), w=f.L/n;
    for (const [y,h] of [[.05,.48],[5.36,.43],[19.16,.59],[20.03,.23]]) {
      if (y===.05 && (a[0]===-307.1 || a[0]===-292.4)) continue;
      if (k.lod===2) pane(k,f,0,f.L,y,y+h,stone);
      else slab(k,f,-.035,f.L+.035,-.04,.31,y,y+h,stone,{bottom:true});
    }
    if (k.lod===2) {
      for (const y of [1,6.7,11.1,15.5]) pane(k,f,.4,f.L-.4,y,y+2.9,glass);
      continue;
    }
    for (let j=0;j<n;j++) {
      const s=j*w, l=s+.47, r=s+w-.47, door = a[0]===-307.1 || a[0]===-292.4 && j===0;
      slab(k,f,s,s+.39,0,.23,.55,19.1,brick,{finish:SURF.BRICK});
      for (const [floor,y] of [door?0:.72,6.53,10.95,15.37].entries()) {
        const top=floor?y+3.12:4.91;
        pane(k,f,l-.09,r+.09,y,top,steel);
        pane(k,f,l,r,y+.1,top-.1,(i+j+floor)%3?'#3b535e':'#58727b',{d:.1});
        pane(k,f,l-.14,r+.14,top,top+.18,stone,{d:.15});
        if (k.lod) continue;
        if (y) slab(k,f,l-.11,r+.11,0,.21,y-.13,y+.04,stone);
        const m=Math.max(3,Math.round((r-l)/1.39));
        for(let t=1;t<m*2;t++) {
          const u=l+(r-l)*t/(2*m);
          pane(k,f,u-.045,u+.045,t%2?top-.94:y,top,steel,{d:.145});
        }
        for(const v of [top-.96,top-.51]) pane(k,f,l,r,v,v+.078,steel,{d:.18});
        if (!floor) {
          pane(k,f,l,r,1.13,1.21,steel,{d:.18});
          if (door) {
            slab(k,f,l-.19,r+.19,-.02,1.8,4.51,4.91,'#382e29',{bottom:true});
            for(const t of [.45,.55]) slab(k,f,l+(r-l)*t,l+(r-l)*t+.055,.12,.22,.87,1.56,'#c2a47b');
          }
        }
      }
      if (!k.lod) {
        for (const y of [5.02,5.92,18.96]) pane(k,f,s,s+w,y,y+.13,stone,{d:.28});
        slab(k,f,s-.055,s+.45,0,.36,18.17,18.66,stone);
        const P=(t,h)=>xyz(f,s+.2+t*(w-.2),.25,18.41+.44*Math.sin(Math.PI*t)+h);
        for(let m=0;m<6;m++) {
          const t=m/6,u=(m+1)/6;
          k.poly([P(t,0),P(u,0),P(u,.15),P(t,.15)],stone,0,[f.n[0],0,f.n[1]]);
        }
      }
    }
  }
  if (k.lod<2) for (let j=0;j<5;j++) {
    const x=-288+19*j,z=466+7.4*j;
    k.box(x,z,7,5,24.1,25.6,'#686966',{rot:.373});
    if (!k.lod) {
      k.box(x,z,7.3,5.3,25.6,25.78,'#aaa79a',{rot:.373});
      for(const d of [-1.6,1.6]) k.cyl(x+d,z+.39*d,.85,.7,25.78,27.2,'#535451',{seg:10});
    }
  }
}
export const fordAssembly = [{ name: 'Cambridge Ford Assembly', home: 'cambridgeport', outline: [ring], height: 27.2, error: [.12,.7,3], build }];
