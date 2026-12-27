import { tidy, inset, arc, circle, disc, beam, SURF, PROFILE } from './kit.js';
import { front, slab, pane, xyz } from './theatres-parts.js';

const axis = front([-299.9,33.2],[-268.5,39.7]);
const at = axis.at;
const plan = (l,r,a,b) => tidy([at(l,a),at(r,a),at(r,b),at(l,b)]);
const ring = tidy([at(0,0),at(32,0),...arc([34,17.55],5.74,-Math.PI/2,Math.PI/2,10).map(([x,z])=>at(x,z)),at(35.6,26.9),at(32.6,29.4),at(24.7,29.4),at(24.7,33.5),at(16.6,33.5),at(16.4,38.8),...arc([9.3,38.1],3.14,0,Math.PI,8).map(([x,z])=>at(x,z)),at(1.9,38.8),at(1.9,30.4),at(-.3,30.4)]);
const brick = '#9b4837', red = '#813728', stone = '#d0b99b', slate = '#464953', copper = '#79a899', glass = '#202b37';
const wall = {wall:brick,finish:SURF.BRICK,blank:true};
const tower = plan(.05,7.76,22.46,30.17), nave = plan(.18,34,11.53,23.57), cross = plan(16.68,24.56,5.8,33.42);

function lancet(k,f,s,y,w,h,door=false) {
  const draw = (r,b,t,d,col) => {
    const P = (x,v) => xyz(f,s+x,d,v);
    k.poly([P(-r,b),P(r,b),P(r,t-1.7*r),P(.78*r,t-.9*r),P(0,t),P(-.78*r,t-.9*r),P(-r,t-1.7*r)],col,0,[f.n[0],0,f.n[1]]);
  };
  draw(w/2+.17,y,y+h+.27,.06,stone);
  draw(w/2,y+.07,y+h,.12,door?'#38231d':glass);
  if (k.lod) return;
  const spring = y+h-w*.84;
  slab(k,f,s-w*.5-.12,s+w*.5+.12,-.05,.32,y-.17,y+.04,stone);
  for (const t of [-1,1]) {
    const a = s+t*w*.24;
    pane(k,f,a-w*.19,a+w*.19,y+.17,spring,door?'#673b2a':'#47505c',{d:.17});
    if (door) {
      for (const b of [1.24,2.5]) pane(k,f,a-w*.19,a+w*.19,b,b+.1,glass,{d:.22});
      disc(k,...xyz(f,s+t*.19,.26,1.59),.085,f.n,'#d2a96a',{seg:8});
    }
  }
  pane(k,f,s-.055,s+.055,y+.07,y+h-.2,door?glass:stone,{d:.21});
  if (!door) for (let b=y+1;b<spring;b+=1.12) pane(k,f,s-w/2,s+w/2,b,b+.09,glass,{d:.26});
  disc(k,...xyz(f,s,.25,y+h-w*.45),w*.132,f.n,stone,{seg:10});
  disc(k,...xyz(f,s,.29,y+h-w*.45),w*.083,f.n,glass,{seg:8});
}

function steeple(k) {
  const far = k.lod===2, p = at(3.905,26.315);
  k.prism(tower,0,26.1,wall,red);
  const oct = r => tidy(circle(...p,r,8,r,axis.rot+Math.PI/8));
  let last = oct(4.16), y = 26.1;
  for (const [h,r,col] of far?[[46.8,.1,brick]]:[[26.7,4.11,stone],[33.3,2.83,brick],[33.68,2.75,stone],[39.72,1.54,brick],[40.01,1.48,stone],[46.8,.1,brick]]) {
    const q = oct(r);
    k.loft(last,y,q,h,col,SURF.BRICK);
    last = q;
    y = h;
  }
  k.cyl(...p,.13,.035,46.72,48.05,stone,{seg:6});
  if (far) return;
  for (const [i,a] of tower.entries()) {
    const f = front(a,tower[(i+1)%4]), s = f.L/2;
    for (const t of [-1,1]) {
      lancet(k,f,s+t*1.23,16.63,1.94,7.66);
      if (!k.lod) for (let j=0;j<11;j++) pane(k,f,s+t*1.23-.96,s+t*1.23+.96,16.93+j*.5,17.05+j*.5,'#665c54',{d:.31});
    }
    for (let j=-2;j<=2;j++) lancet(k,f,s+j*1.26,12.81,.73,2.68);
    if (f.n[0]<-.8) lancet(k,f,s,.49,3.65,7.5,true);
    const b = f.at(.46,-.46);
    k.box(...b,1.38,1.38,0,26.64,red,{rot:f.rot,finish:SURF.BRICK});
    k.pyramid(planAt(b,1.27),26.64,30.97,stone);
    if (!k.lod) {
      for (const h of [5,10,16.34,22.64,25.91]) k.box(...b,1.56,1.56,h,h+.25,stone,{rot:f.rot});
      const v = oct(4.19)[i*2];
      k.loft(planAt(v,.31),26.7,planAt(p,.11),46.81,stone);
    }
  }
  for (const h of [12.39,16.23,26.05]) k.sweep(tower,h,PROFILE.band,stone);
  const g = front(at(.05,22.46),at(.05,30.17));
  for (let j=0;j<3;j++) slab(k,g,1.38+j*.14,6.33-j*.14,0,1.06-j*.29,j*.16,(j+1)*.16,stone);
}

const planAt = ([x,z],w) => [[x-w/2,z-w/2],[x-w/2,z+w/2],[x+w/2,z+w/2],[x+w/2,z-w/2]];

function build(k) {
  const far = k.lod===2;
  const gable = (q,h,top) => {
    k.prism(q,0,h,wall,false);
    k.pitched(q,h,top,slate,{gable:brick,eaves:0});
  };
  gable(nave,16.2,24.62);
  gable(cross,13.75,20.8);
  const aisle = plan(7.47,33,21.6,29.26);
  gable(aisle,7.85,12.23);
  const annex = plan(2,16.27,29.13,38.65);
  k.prism(annex,0,7.12,wall,false);
  k.pitched(annex,7.12,11.46,slate,{hip:.9});
  k.prism(plan(.32,31.9,.3,11.72),0,10.13,{...wall,blank:false,bay:3.6,floor:3.38,glass},slate);
  for (const [x,z,r,h,top] of [[33.77,17.55,5.92,16.14,24.62],[9.33,38,3.07,7.07,10.34],[32.52,26.13,3.14,7.78,11.39]]) {
    const q = tidy(circle(...at(x,z),r,far?8:16));
    k.prism(q,0,h,wall,false);
    k.pyramid(q,h,top,slate,SURF.SLATE);
    if (!far) for (const [i,a] of q.entries()) {
      const f = front(a,q[(i+1)%q.length]);
      if (r>5?f.n[0]>.36:f.n[1]>.44) lancet(k,f,f.L/2,h-(r>5?6.2:3.8),r>5?1.28:.73,r>5?5.16:3);
    }
  }
  steeple(k);
  const p = at(20.62,17.55);
  k.cyl(...p,1.46,1.26,22.14,26.05,copper,{seg:8});
  k.cyl(...p,1.56,.05,26.05,32.65,copper,{seg:8});
  if (far) return;
  for (const g of [front(at(.18,11.53),at(.18,23.57)),front(at(16.68,33.42),at(24.56,33.42))]) {
    const s = g.L/2;
    for (const t of [-1,0,1]) lancet(k,g,s+t*2.09,7.7,1.53,t?5.85:8.12);
    lancet(k,g,s,.38,3.24,5.58,true);
    for (let j=0;j<3;j++) slab(k,g,s-2.22,s+2.22,0,1.1-j*.33,j*.13,(j+1)*.13,stone);
    for (const a of [.37,g.L-.37]) {
      slab(k,g,a-.39,a+.39,-.15,.6,0,12.76,red,{finish:SURF.BRICK});
      for (const h of [1.17,7.21,12.76]) slab(k,g,a-.46,a+.46,-.21,.69,h,h+.23,stone);
    }
    const west = g.n[0]<-.8, eave = west?16.2:13.75, peak = west?24.62:20.8;
    for (const t of [-1,1]) {
      beam(k,xyz(g,s+t*(s+.12),.08,eave-.09),xyz(g,s+t*.12,.08,peak-.05),.26,stone);
      if (!k.lod) {
        const a = s+t*1.98;
        slab(k,g,a-.19,a+.19,0,.46,.42,3.03,stone);
        beam(k,xyz(g,a,.23,3.03),xyz(g,s+t*.145,.23,6.18),.32,stone);
      }
    }
    const y = west?19.38:17.34, radius = west?1.39:.83;
    for (const [r,d,col] of [[radius,.08,stone],[radius-.18,.13,glass],[.23,.29,stone]]) disc(k,...xyz(g,s,d,y),r,g.n,col);
    if (!k.lod) for (let j=0;j<8;j++) {
      const a = j*Math.PI/4;
      beam(k,xyz(g,s+.18*Math.cos(a),.195,y+.18*Math.sin(a)),xyz(g,s+radius*Math.cos(a),.195,y+radius*Math.sin(a)),.075,stone);
    }
  }
  const side = front(at(.18,23.57),at(34,23.57));
  for (const s of [9.46,13.93,26.87,31.2]) lancet(k,side,s,11.32,1.78,4.08);
  const flank = front(at(2,29.13),at(2,38.65));
  for (const s of [2.66,5.11,7.56]) lancet(k,flank,s,1.79,1.38,4.16);
  for (const s of [1.36,8.93]) {
    slab(k,flank,s-.31,s+.31,-.06,.42,0,6.74,red,{finish:SURF.BRICK});
    slab(k,flank,s-.37,s+.37,0,.48,6.74,6.98,stone);
  }
  k.sweep(annex,7.03,PROFILE.band,stone);
  const low = front(at(2,38.65),at(16.27,38.65));
  for (const s of [1.84,3.55,11.15,12.94]) lancet(k,low,s,1.83,1.09,4.01);
  if (!k.lod) {
    k.sweep(nave,1.18,PROFILE.band,stone);
    k.sweep(cross,1.07,PROFILE.band,stone);
    k.cyl(...p,1.6,1.6,25.78,26.08,'#59847b',{seg:8});
    k.cyl(...p,.08,.08,32.55,33.51,stone,{seg:6});
  }
}

export const churchAdvent = [{ name:'Church of the Advent', home:'beacon', wide:true, ghost:true, outline:[ring], height:48.05, error:[.12,.7,3], build }];
