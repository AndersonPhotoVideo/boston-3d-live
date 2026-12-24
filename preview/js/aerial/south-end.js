import { rect, tidy, SURF, PROFILE, arch, beam, reveal } from './kit.js';
import { pointed } from './stonework.js';
import { front, pane, slab, face, xyz, archBand } from './theatres-parts.js';
import { place, shop, label, masonry } from './avenue.js';

const buff='#d6c3a4', iron='#263131', slate='#44444a', red='#944936';
const cyclo=[[51.8,-192.2],[75.1,-129.4],[36.4,-115.5],[13.4,-178.2]];
const church=[[233.6,272.1],[228,285.5],[242.2,291.4],[235.2,308.1],[221,302.2],[215.5,315.2],[201.3,309.3],[206.8,296.3],[161.9,277.7],[158.2,286.7],[146.9,282],[157.4,256.8],[162,258.8],[166,249.2],[173.4,252.2],[169.6,261.3],[213.7,279.6],[219.3,266.2]];

// OSM 182804474. The Tremont headhouse stands in front of the drum.
function cyclorama(k){
  const f=front(cyclo[2],cyclo[1]), m=f.L/2, c=f.at(m,-42);
  const head=tidy([f.a,f.b,f.at(f.L,-25),f.at(0,-25)]);
  k.prism(head,0,12.4,masonry(red,4.5,6),slate);
  k.sweep(head,12.4,PROFILE.cornice,buff);
  k.cyl(...c,20,20,0,14,red,{finish:SURF.BRICK,seg:36});
  k.cyl(...c,20.4,20.4,13.5,14.5,buff,{seg:36});
  k.dome(...c,20.2,14.5,6.3,'#939696',{seg:36});
  k.cyl(...c,2,2,20.5,21.8,iron);
  k.dome(...c,2.2,21.8,.9,'#718e88');
  for(let i=-3;i<=3;i++){
    const s=m+i*5.5, w=i?3.1:5.1, h=i?6.3:10, [x,z]=f.at(s,.21);
    slab(k,f,s-w/2-.5,s+w/2+.5,0,.17,0,11.6,red,{finish:SURF.BRICK});
    arch(k,x,1,z,w,h,f.n,'#334451');
    archBand(k,f,s,1+h-w/2,w/2,w/2+.34,.2,.46,buff);
    for(const j of [-1,1])slab(k,f,s+j*(w/2+.15)-.15,s+j*(w/2+.15)+.15,.16,.4,0,1+h-w/2,buff);
    for(let j=-1;j<=1;j++)pane(k,f,s+j*w/4-.05,s+j*w/4+.05,1,h,buff,{d:.25});
    for(let y=2;y<h;y+=1.6)pane(k,f,s-w/2,s+w/2,y,y+.09,buff,{d:.26});
  }
  slab(k,f,m-2.6,m+2.6,0,.4,0,3,iron);
  for(const u of [-1.8,-.6,.6,1.8]){
    pane(k,f,m+u-.51,m+u+.51,.27,2.74,'#415563',{d:.42,finish:SURF.WINDOW});
    slab(k,f,m+u-.41,m+u+.41,.42,.5,1.1,1.16,buff);
  }
  face(k,f,m,3.46,.49,6.1,.82,label('BOSTON CENTER FOR THE ARTS',iron,buff));
  for(const s of [m-4,m+4])slab(k,f,s-.49,s+.49,0,.86,0,14,buff);
}

function cathedral(k){
  const stone='#765f53', ash='#bcb09c', f=front([161.1,247.6],[146.9,282]),m=f.L/2;
  const block=(s,w,d,l,y,h)=>{
    const r=rect(...f.at(s,-d),w,l,f.rot);
    k.prism(r,y,h,{wall:stone,finish:SURF.ASHLAR,blank:true},slate);
    k.sweep(tidy(r),h,PROFILE.cornice,ash);
    return r;
  };
  const nave=block(m,16,43,85,0,23);
  k.pitched(nave,23,33,slate,{gable:stone,gableFinish:SURF.ASHLAR});
  k.pitched(block(m,48,67,15,0,21),21,30,slate,{gable:stone});
  function lancet(wall,s,y,w,h){
    const p=(u,v)=>xyz(wall,s+u,.14,y+v),t=p(0,h),inner=pointed(w,h),outer=pointed(w+.64,h+.34).map(([u,v])=>[u,v||-.2]);
    k.poly(inner.map(q=>p(...q)),'#242c39',0,[wall.n[0],0,wall.n[1]]);
    if(!k.lod)reveal(k,(u,v,d)=>xyz(wall,s+u,d,y+v),wall.n,outer,inner,0,.42,ash);
    else for(let i=0;i<inner.length;i++)beam(k,p(...inner[i]),p(...inner[(i+1)%inner.length]),.19,ash);
    if(k.lod<2)beam(k,p(0,0),t,.09,ash);
  }
  for(const side of [-1,1]){
    block(m+side*10.1,4.4,43,68,0,13);
    const a=f.at(m+side*12.3,-11),b=f.at(m+side*12.3,-60);
    const w=side>0?front(a,b):front(b,a);
    for(let i=0;i<8;i++){
      const s=i*w.L/8;
      slab(k,w,s-.46,s+.46,0,1.1,0,14,ash);
      lancet(w,s+3,2,2.9,9.8);
    }
    const s=m+side*12.8, h=side>0?46:32;
    block(s,10,6,12,0,h);
    for(const j of [-1,1]){
      slab(k,f,s+4*j-.58,s+4*j+.58,0,1,0,h+1.6,ash);
      lancet(f,s+j*1.45,h-10,2,8.6);
    }
    for(const y of [6,18,h-11])slab(k,f,s-5,s+5,0,.6,y,y+.45,ash);
    lancet(f,s,1,3.4,14);
  }
  const g=front(f.at(m-8,-.5),f.at(m+8,-.5));
  lancet(g,8,0,6,10);
  for(const u of [3,5.5,8,10.5,13])lancet(g,u,10.6,1.7,4.2);
  for(const u of [6.65,9.35]){
    slab(k,g,u-1.24,u+1.24,.14,.32,0,4.3,'#583525');
    for(const y of [.35,2.1])pane(k,g,u-.94,u+.94,y,y+1.45,'#3b221a',{d:.34});
    slab(k,g,u-.05,u+.05,.32,.45,1.1,1.8,buff);
  }
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const s=8+side*(3.15+i*.34),d=.32+i*.21;
    slab(k,g,s-.14,s+.14,0,d,0,5.1,buff);
    beam(k,xyz(g,s,d,5.1),xyz(g,8,d,10.1+i*.42),.27,buff);
  }
  const rose=xyz(g,8,.25,19.05);
  for(let j=0;j<20;j++){
    const p=i=>xyz(g,8+3.5*Math.cos(i*Math.PI/10),.25,19.05+3.5*Math.sin(i*Math.PI/10));
    k.poly([rose,p(j),p(j+1)],'#344453',0,[g.n[0],0,g.n[1]]);
    beam(k,p(j),p(j+1),.34,ash);
    if(j%2===0)beam(k,rose,p(j),.11,ash);
  }
}

// Union Park already has an OSM lawn and two carriageways. Keep both.
const oval=[[75.4,77.2],[76.5,79.8],[76.5,82.4],[75.8,84.6],[74.1,86.6],[72.4,87.7],[69.8,88.2],[67.3,88],[64.6,86.9],[5.2,19.2],[4.6,17.1],[4.8,14],[6.9,11],[10.1,9.3],[12.7,9],[14.8,9.7]];
const axis=front([11.7,16.2],[69.6,81.1]);
const park={name:'Union Park',home:'southend',outline:[oval],bare:true,open:true,height:3,
  trees:[8,19,31,55,68,79].flatMap(s=>[-4.8,4.8].map(d=>axis.at(s,d))),
  build(k){
    k.sweep(tidy(oval),0,[[0,0],[.2,0],[.2,.22],[-.1,.22]],'#a59e91');
    for(const s of [12,75]){
      const c=axis.at(s);
      k.cyl(...c,2.5,2.6,0,.48,'#b9b1a1');
      k.cyl(...c,2.3,2.3,.48,.52,'#557b85');
      k.cyl(...c,.45,.18,.5,1.8,iron);
      k.cyl(...c,.3,1.06,1.4,1.8,iron);
      k.cyl(...c,.13,.08,1.8,2.6,iron);
    }
    if(k.lod===2)return;
    for(const d of [-6.85,6.85]){
      slab(k,axis,1,85,d-.04,d+.04,.9,1,iron);
      for(let i=1;i<=85;i+=k.lod?3:.5)slab(k,axis,i-.035,i+.035,d-.035,d+.035,0,.97,iron);
    }
  }};
export const southEnd=[
  shop("CHARLIE'S SANDWICH SHOPPE",[-170.2,659.4],[-165.2,656.3],'#145043','#fff9dc',{blade:"CHARLIE'S",offset:.28}),
  shop('Anchovies',[-181.6,666.4],[-176.3,663.2],'#732639','#fee2af',{frame:'#e2cba7',font:'norican',offset:.28}),
  shop('COLETTE BAKERY',[268.2,-255.8],[272.8,-260.6],'#23395b','#f6ecd6',{home:'northeastern',font:'baskerville',frame:'#e9e0cf',stripe:'#e9e0cf',blade:'COLETTE',offset:.24}),
  shop('PETIT ROBERT BISTRO',[385.4,-338.2],[381.4,-334],'#7a1f22','#f4e3bd',{home:'northeastern',font:'baskerville',frame:'#2a2422',stripe:'#efe2c4',offset:.24}),
  shop('FIVE HORSES TAVERN',[228.8,-213.2],[233.3,-218],'#22302a','#e2c27a',{home:'northeastern',frame:'#3a2a1d',blade:'5 HORSES',offset:.24}),
  shop('MIDA',[236.2,81.6],[218.5,95.5],'#1f2a33','#f1e6cf',{home:'northeastern',frame:'#2c2b2a',offset:.24}),
  shop("WALLY'S CAFE",[91.3,-94.6],[86.8,-98.8],'#201f1b','#edbf65',{home:'northeastern',blade:'JAZZ',door:'#b31c17',offset:.24}),
  place('Cyclorama',cyclo,23,cyclorama,'southend'),
  place('Cathedral of the Holy Cross',church,48,cathedral,'southend'),park
];
