import { tidy, arch, disc, beam, SURF, PROFILE } from './kit.js';
import { front, pane, slab, xyz, archBand } from './theatres-parts.js';

const ring = tidy([[-249.1,214],[-275.2,204.1],[-274.4,201.5],[-283.5,198.1],[-278.3,184.4],[-270.1,187.5],[-268.2,182.3],[-241.1,193]]);
const f = front([-278.3,184.4],[-283.5,198.1]);
const plan = (l,r,a,b) => tidy([f.at(l,-a),f.at(r,-a),f.at(r,-b),f.at(l,-b)]);
const nave = plan(-5.52,17.35,8.92,37.2), tower = plan(2.92,11.72,2.46,11.26);
const granite = '#696361', light = '#a49c8f', edge = '#837d76', copper = '#83b5a1', slate = '#565960', glass = '#23303a';
const wall = {wall:granite,blank:true,finish:SURF.ASHLAR};

function opening(k,g,s,y,w,h,door=false) {
  const r = w/2, spring = y+h-r, [x,z] = g.at(s,.07);
  arch(k,x,y,z,w,h,g.n,door?'#38281f':glass,{seg:10});
  if (k.lod) return;
  archBand(k,g,s,spring,r,r+.21,.01,.24,edge,{seg:10});
  for (const t of [-1,1]) {
    const a = s+t*(r+.1);
    slab(k,g,a-.1,a+.1,0,.21,y,spring,edge);
    if (door) {
      for (const b of [1.09,2.51]) pane(k,g,s+t*.62-.49,s+t*.62+.49,b,b+1.19,'#563b2b',{d:.11});
      slab(k,g,s+t*.14-.04,s+t*.14+.04,.1,.23,1.8,2.25,'#bc914e');
    }
  }
  for (const t of door?[0]:[-.5,0,.5]) pane(k,g,s+t*r-.045,s+t*r+.045,y,spring+r*Math.sqrt(1-t*t),light,{d:.155});
  for (let b=spring;b>y;b-=.83) {
    pane(k,g,s-r,s+r,b,b+.085,light,{d:.19});
    if (door) break;
  }
  if (!door) slab(k,g,s-r-.26,s+r+.26,0,.36,y-.19,y,light);
  slab(k,g,s-.17,s+.17,0,.29,y+h-.12,y+h+.3,light);
}

function build(k) {
  const far = k.lod===2;
  k.prism(nave,0,12.6,far?{wall:granite,bay:5.5,floor:6.3}:wall,false);
  k.pitched(nave,12.6,17.38,slate,{hip:.72,eaves:.38});
  k.prism(tower,0,20.22,wall,false);
  slab(k,f,2.68,11.96,-11.51,-2.21,20.22,20.87,light);
  slab(k,f,2.53,12.11,-11.66,-2.06,20.87,21.22,copper,{bottom:true});
  k.pyramid(plan(2.53,12.11,2.06,11.66),21.22,21.66,copper);
  slab(k,f,.04,14.6,-8.96,-.04,0,.19,edge);
  slab(k,f,.22,14.42,-8.96,-.39,.19,.41,light);
  slab(k,f,.4,14.24,-8.96,-.74,.41,.63,edge);
  slab(k,f,.15,14.49,-9.25,-.09,9.54,10.86,edge,{bottom:true});
  slab(k,f,-.14,14.78,-9.42,.08,10.86,11.23,light,{bottom:true});
  for (const s of [1.14,3.61,6.08,8.56,11.03,13.5]) {
    for (const d of s===1.14 || s===13.5?[1.38,4.4,7.42]:[1.38]) {
      const p = f.at(s,-d);
      if (far) {
        k.box(...p,.92,.92,.63,9.54,edge,{rot:f.rot});
        continue;
      }
      k.box(...p,1.33,1.33,.63,1.04,light,{rot:f.rot});
      k.cyl(...p,.56,.45,1.04,9.06,'#938c82',{seg:k.lod?8:16,cap:false});
      k.box(...p,1.39,1.24,9.06,9.54,light,{rot:f.rot});
      if (!k.lod) {
        for (const [y,r] of [[1.04,.64],[1.25,.61],[8.74,.52],[8.91,.62]]) k.cyl(...p,r,r,y,y+.14,light,{seg:14});
        for (const t of [-1,1]) {
          const u = s+t*.47;
          disc(k,...xyz(f,u,.66-d,9.12),.26,f.n,light,{seg:12});
          disc(k,...xyz(f,u,.7-d,9.12),.16,f.n,granite,{seg:10});
          disc(k,...xyz(f,u,.74-d,9.12),.085,f.n,light,{seg:8});
        }
      }
    }
  }
  if (far) return;
  k.sweep(nave,12.64,PROFILE.cornice,light);
  k.sweep(nave,4.96,PROFILE.band,edge);
  k.sweep(nave,.82,PROFILE.band,edge);
  k.sweep(tower,19.61,PROFILE.band,light);
  slab(k,f,.01,14.63,-9.16,.04,9.5,9.89,light,{bottom:true});
  slab(k,f,.07,14.57,-9.16,-.01,10.16,10.33,granite);
  slab(k,f,2.6,12.04,-11.58,-2.14,20.58,20.76,edge);
  k.sweep(tower,20.19,PROFILE.cornice,edge);
  k.sweep(tower,12.07,PROFILE.band,light);
  for (const [i,a] of nave.entries()) {
    const g = front(a,nave[(i+1)%4]), n = g.L>25?5:4;
    for (let j=0;j<n;j++) {
      const s = (j+.5)*g.L/n;
      if (g.n[0]<-.8 && (j===1 || j===2)) continue;
      opening(k,g,s,5.89,2.41,5.32);
      opening(k,g,s,1.01,2.1,2.88);
    }
  }
  for (const [i,a] of tower.entries()) {
    const g = front(a,tower[(i+1)%4]);
    if (g.n[0]>.8) continue;
    const s = g.L/2;
    opening(k,g,s,14.05,2.33,4.88);
    for (let j=0;j<12;j++) pane(k,g,s-1.14,s+1.14,14.1+j*.3,14.27+j*.3,edge,{d:.28});
    if (g.n[0]<-.8) {
      opening(k,g,s,.63,2.78,4.84,true);
      for (const t of [-1,1]) {
        const a = s+t*1.83;
        slab(k,g,a-.2,a+.2,0,.41,.63,5.83,light);
        beam(k,xyz(g,s+t*2.34,.32,5.94),xyz(g,s+t*.075,.32,6.86),.27,light);
      }
      slab(k,g,s-2.21,s+2.21,-.08,.55,5.64,5.96,light,{bottom:true});
      k.poly([xyz(g,s-2.13,.12,5.96),xyz(g,s+2.13,.12,5.96),xyz(g,s,.12,6.81)],edge,0,[g.n[0],0,g.n[1]]);
    }
    if (!k.lod) for (const t of [-1,1]) {
      const a = s+t*(s-.46);
      for (let j=0;j<10;j++) {
        const b = j%2?.32:.46;
        pane(k,g,a-b,a+b,12.36+j*.707,13.005+j*.707,edge,{d:.07});
      }
    }
  }
  if (!k.lod) {
    for (let j=0;j<23;j++) slab(k,f,.35+j*.62,.61+j*.62,-.24,.05,10.51,10.79,light);
    for (const t of [-1,1]) {
      const s = t<0?-5.9:17.73;
      for (let d=10;d<=37;d+=1.1) {
        const u = Math.max(17.03,Math.min(29.09,d));
        beam(k,xyz(f,s,-d,12.63),xyz(f,5.915+t*.048,-u,17.39),.066,'#777981');
      }
    }
    for (const d of [17.8,21.2,24.6,28]) {
      slab(k,f,4.91,6.93,-d-1,-d+1,15.32,17.68,edge);
      slab(k,f,4.76,7.08,-d-1.14,-d+1.14,17.68,17.91,light);
    }
  }
}

export const kingsChapel = [{ name:"King's Chapel", home:'civic', wide:true, ghost:true, outline:[ring], height:21.66, error:[.12,.7,3], build }];
