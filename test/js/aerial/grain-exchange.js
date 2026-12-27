import { tidy, arc, rect, arch, disc, SURF, PROFILE } from './kit.js';
import { front, pane, slab, xyz, archBand } from './theatres-parts.js';

const c = [346.85,155.95], r = 12.72;
const drum = arc(c,r,4.51,4.51-2*Math.PI,18).slice(0,-1);
const ring = tidy([...drum.slice(0,8),[368,180.5],[371,180.4],[373.9,178.1],[374.3,175.5],[366.5,139.2]]);
const stone = '#796e65', trim = '#a49787', shade = '#514a46', slate = '#343744', glass = '#25303a';
const granite = {wall:stone,finish:SURF.ASHLAR,blank:true};

function bay(k,f,s,w,door) {
  const panel = (x,b,y,t,col,d) => pane(k,f,s+x-b/2,s+x+b/2,y,t,col,{d});
  const round = (x,b,y,t,col,d) => {
    const [u,v] = f.at(s+x,d);
    arch(k,u,y,v,b,t-y,f.n,col,{seg:k.lod?4:8});
  };
  const a = w*.32;
  if (door) {
    round(0,3.2,.15,5.55,shade,.08);
    round(0,2.55,.25,5.18,'#321f19',.13);
    archBand(k,f,s,3.91,1.3,1.7,.02,.42,trim,{seg:10});
    for (const t of [-1,1]) {
      slab(k,f,s+t*1.5-.2,s+t*1.5+.2,0,.42,0,3.91,trim);
      panel(t*.56,.89,1.6,3.65,glass,.17);
    }
    slab(k,f,s-1.4,s+1.4,-.06,.72,0,.16,stone);
    slab(k,f,s-1.35,s+1.35,-.06,.4,.16,.32,trim);
  } else panel(0,a*2,.65,4.98,glass,.07);
  panel(0,a*2,6,8.27,glass,.07);
  round(0,w*.85,9.55,18.92,trim,.04);
  round(0,w*.78,9.62,18.69,stone,.08);
  for (const t of [-1,1]) round(t*w*.16,w*.272,9.91,17.55,glass,.13);
  for (const t of [-1,0,1]) round(t*w*.26,w*.19,19.97,22.32,glass,.08);
  if (k.lod) return;
  disc(k,...xyz(f,s,.135,17.99),.38,f.n,glass,{seg:10});
  for (const t of [-1,1]) {
    for (const y of [10.2,12.33,14.46]) panel(t*w*.16,w*.21,y,y+1.88,'#52606a',.17);
    for (const y of [12.13,14.26,16.39]) panel(t*w*.16,w*.276,y,y+.14,shade,.21);
    slab(k,f,s+t*w*.37-.09,s+t*w*.37+.09,0,.23,9.5,16.96,trim);
    panel(t*w*.145,.1,6,8.27,shade,.135);
    if (!door) panel(t*w*.14,.12,.65,4.98,shade,.135);
  }
  if (!door) {
    panel(0,a*2,3.95,4.15,shade,.18);
    slab(k,f,s-a-.12,s+a+.12,0,.22,.49,.66,trim);
  }
  slab(k,f,s-a-.15,s+a+.15,0,.24,5.82,6,trim);
}

function build(k) {
  const far = k.lod===2;
  k.prism(ring,0,23.3,far?{wall:stone,bay:4.4,floor:4.5}:granite,'#655f59');
  k.prism(drum,23.3,26.5,granite,false);
  k.pyramid(drum,26.5,42.4,slate,SURF.SLATE,c);
  for (const [x,z,w] of [[363.6,143.7,7.3],[369.3,175.6,7.85]]) {
    const q = rect(x,z,w,w,-.21);
    k.prism(q,23.3,24.78,granite,false);
    k.pyramid(q,24.78,32,slate,SURF.SLATE);
  }
  k.box(368.9,157.6,2.26,2.35,23.3,33.5,stone,{rot:-.21,finish:SURF.ASHLAR});
  k.box(368.9,157.6,2.6,2.7,33.5,34,trim,{rot:-.21});
  for (const [i,p] of drum.entries()) {
    const f = front(p,drum[(i+1)%18]), s = f.L/2;
    const peak = (d,w,y,h,col) => k.poly([xyz(f,s-w,d,y),xyz(f,s+w,d,y),xyz(f,s,d,h)],col,0,[f.n[0],0,f.n[1]]);
    peak(.09,2.13,26.35,30.1,trim);
    if (far) continue;
    peak(.14,1.87,26.3,29.68,stone);
    for (const t of [-1,1]) {
      const [x,z] = f.at(s+t*.59,.19);
      arch(k,x,23.76,z,.92,2.75,f.n,glass,{seg:5});
      if (!k.lod) {
        pane(k,f,s+t*.59-.46,s+t*.59+.46,25.43,25.55,trim,{d:.23});
        const a = xyz(f,s+t*2.13,.09,26.35), b = xyz(f,s,.09,30.1);
        k.poly([a,b,xyz(f,s,-3,26.35)],slate,SURF.SLATE,[t*f.u[0],.57,t*f.u[1]]);
      }
    }
    if (!k.lod) disc(k,...xyz(f,s,.2,27.54),.22,f.n,shade);
  }
  if (far) return;
  for (const [i,p] of ring.entries()) {
    const f = front(p,ring[(i+1)%ring.length]);
    if (f.L<3.8) continue;
    const n = Math.round(f.L/4.45), w = f.L/n;
    for (let j=0;j<n;j++) bay(k,f,(j+.5)*w,w,i===3 || i===7 && j===2);
  }
  for (const y of [5.5,9.04,19.49,23.15]) k.sweep(ring,y,y===23.15?PROFILE.cornice:PROFILE.band,trim);
  if (!k.lod) {
    k.sweep(drum,26.23,PROFILE.band,trim);
    k.sweep(ring,8.7,PROFILE.band,shade);
  }
}

export const grainExchange = [{ name:'Grain Exchange', home:'civic', wide:true, ghost:true, outline:[ring], height:42.4, error:[.12,.7,3], build }];
