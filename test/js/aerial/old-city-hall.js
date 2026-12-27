import { tidy, rect, inset, arch, disc, PROFILE, SURF } from './kit.js';
import { front, pane, slab, xyz, archBand } from './theatres-parts.js';

const ring = tidy([[-189.9,209.5],[-202.9,203.1],[-205.9,209.3],[-219.7,202.5],[-217.2,197.6],[-229.2,191.6],[-216.8,166.1],[-177.8,185.2]]);
const stone = '#c6beaf', white = '#e0d9c9', base = '#958c81', slate = '#393844', glass = '#283441';
const pavilion = tidy(rect(-209.45,199.1,15.38,15.1,.458));
const wall = {wall:stone,finish:SURF.ASHLAR,bay:3.9,floor:5.8,win:[.52,.63],glass,bars:[1,2]};

function elevation(k,f,centre) {
  const n = centre?3:4, w = f.L/n;
  for (const [row,y] of [0,6.2,12.4].entries()) {
    slab(k,f,-.12,f.L+.12,0,centre?1.35:.77,y+5.64,y+6.17,white,{bottom:true});
    for (let i=0;i<=n;i++) {
      const s = .55+i*(f.L-1.1)/n;
      for (const t of centre?[-.38,.38]:[0]) {
        const p = f.at(s+t,centre?.77:.27);
        k.cyl(...p,.39,.33,y+.49,y+5.15,stone,{seg:k.lod?6:12,cap:false});
        for (const b of [0,5.15]) k.box(...p,centre?.75:.87,.87,y+b,y+b+.49,white,{rot:f.rot});
        if (!k.lod) for (const b of [.49,4.96]) k.cyl(...p,centre?.395:.46,centre?.395:.46,y+b,y+b+.17,white,{seg:8});
      }
    }
    for (let i=0;i<n;i++) {
      const s = (i+.5)*w, door = centre && !row, r = centre?1.38:.92;
      const low = y+(door?.85:1.02), spring = y+5.23-r;
      const [x,z] = f.at(s,.08);
      arch(k,x,low,z,2*r,spring+r-low,f.n,glass,{seg:k.lod?5:10});
      if (k.lod) continue;
      archBand(k,f,s,spring,r,r+.21,.01,.25,white,{seg:9});
      for (const t of [-1,1]) {
        slab(k,f,s+t*(r+.09)-.095,s+t*(r+.09)+.095,0,.23,low,spring,white);
        if (door) pane(k,f,s+t*.6-.51,s+t*.6+.51,low,3.35,'#54392c',{d:.14});
      }
      pane(k,f,s-.06,s+.06,low,spring+r,base,{d:.2});
      for (const h of [spring,spring-1.24]) pane(k,f,s-r,s+r,h,h+.1,base,{d:.29});
      if (!door) slab(k,f,s-r-.17,s+r+.17,0,.35,low-.2,low,white);
      slab(k,f,s-.18,s+.18,0,.34,y+5.04,y+5.59,white);
    }
  }
  if (centre) for (let j=0;j<6;j++) slab(k,f,.25+j*.08,f.L-.25-j*.08,-.09,3.22-j*.35,j*.15,(j+1)*.15,j%2?stone:base);
}

function build(k) {
  const far = k.lod===2;
  k.prism(ring,0,18.6,(i,a,b)=>!far && front(a,b).n[1]>.8?{...wall,blank:true}:wall,false);
  const top = inset(ring,1.05);
  k.loft(ring,18.6,top,22.46,slate,SURF.SLATE);
  k.cap(top,22.46,'#b4afa4');
  k.prism(pavilion,18.6,24.1,{...wall,bay:4.8},false);
  const crown = [[24.1,-.27],[25.1,-.24],[27.55,.12],[29.8,.84],[31.8,2.12],[33.65,4.11]];
  for (let i=1;i<crown.length;i++) {
    const [y,a] = crown[i-1], [h,b] = crown[i];
    k.loft(inset(pavilion,a),y,inset(pavilion,b),h,slate,SURF.SLATE);
  }
  k.prism(inset(pavilion,3.9),33.65,34.05,'#514f51','#827e75');
  if (far) return;
  for (const [i,a] of ring.entries()) {
    const f = front(a,ring[(i+1)%ring.length]);
    if (f.n[1]>.8) elevation(k,f,f.L>15);
  }
  k.sweep(ring,18.9,PROFILE.cornice,white);
  k.sweep(pavilion,24.15,PROFILE.cornice,white);
  for (const [i,a] of pavilion.entries()) {
    const f = front(a,pavilion[(i+1)%4]);
    for (const t of [-1.5,-.5,.5,1.5]) {
      const s = f.L/2+t*4.65;
      slab(k,f,s-.36,s+.36,0,.34,18.96,23.51,white);
      if (!k.lod) slab(k,f,s-.48,s+.48,-.08,.49,22.98,23.36,stone);
    }
    for (const t of [-1,0,1]) {
      const s = f.L/2+3.15*t;
      slab(k,f,s-.97,s+.97,-.55,.5,24.99,27.04,base);
      const [x,z] = f.at(s,.56);
      arch(k,x,25.12,z,1.46,2.08,f.n,glass,{seg:6});
      if (!k.lod) {
        archBand(k,f,s,26.47,.73,1.03,-.21,.67,white,{seg:8});
        pane(k,f,s-.06,s+.06,25.12,27.18,stone,{d:.61});
        slab(k,f,s-1.13,s+1.13,-.28,.69,24.86,25.05,white);
        k.cyl(...f.at(s,-.54),.28,.11,29.23,29.91,base,{seg:8});
        disc(k,...xyz(f,s,-.26,29.5),.16,f.n,glass,{seg:8});
      }
    }
    if (!k.lod) for (let j=0;j<18;j++) {
      const s = (j+.5)*f.L/18;
      if ([-1.5,-.5,.5,1.5].some(t=>Math.abs(s-f.L/2-4.65*t)<.63)) continue;
      slab(k,f,s-.14,s+.14,-.15,.4,23.25,23.65,white);
    }
  }
  if (!k.lod) {
    k.box(-201,181,6,3.5,22.46,24.1,'#787974',{rot:.458});
    k.box(-201,181,6.25,3.75,24.1,24.37,'#aaa79e',{rot:.458});
  }
}

export const oldCityHall = [{ name:'Old City Hall', home:'civic', wide:true, ghost:true, outline:[ring], height:34.05, trees:[[-232,202],[-229,213],[-200,219],[-197,211]], error:[.12,.7,3], build }];
