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
  const wall='#8c7862', light='#c4bcab', buff='#c8ab78', plum='#7a5648', night='#20262c', roof='#4b4e52';
  const f=front([161.1,247.6],[146.9,282]), m=f.L/2, A=SURF.ASHLAR, near=!k.lod;
  const ring=(s0,s1,d0,d1)=>tidy([f.at(s0,-d0),f.at(s1,-d0),f.at(s1,-d1),f.at(s0,-d1)]);
  const sides=r=>r.map((p,i)=>front(p,r[(i+1)%r.length]));
  const body=(r,y0,y1)=>k.prism(r,y0,y1,{wall,finish:A,blank:true},false);
  const arch2=(g,s,y,w,h,d,c)=>k.poly(pointed(w,h,near&&w>2.2?5:3).map(([u,v])=>xyz(g,s+u,d,y+v)),c,0,[g.n[0],0,g.n[1]]);
  const band=(g,s,y,w,h,t,d)=>{
    const n=w>2.2?5:3,a=pointed(w,h,n),b=pointed(w+2*t,h+t*1.3,n);
    for(let i=1;i<a.length-1;i++){
      const q=a[i],r=a[i+1]; if(q[1]<h*.45||r[1]<h*.45)continue;
      k.poly([xyz(g,s+q[0],d,y+q[1]),xyz(g,s+r[0],d,y+r[1]),xyz(g,s+b[i+1][0],d,y+b[i+1][1]),xyz(g,s+b[i][0],d,y+b[i][1])],i%2?buff:plum,0,[g.n[0],0,g.n[1]]);
    }
  };
  const lancet=(g,s,y,w,h,{mull=false,louvre=false,ring:rg=true}={})=>{
    arch2(g,s,y-.12,w+.5,h+.42,.05,buff); arch2(g,s,y,w,h,.09,night);
    if(!near)return;
    if(rg)band(g,s,y-.12,w+.5,h+.42,.36,.05);
    if(rg)slab(k,g,s-w/2-.4,s+w/2+.4,0,.22,y-.36,y-.12,light);
    if(mull){pane(k,g,s-.07,s+.07,y,y+h*.7,buff,{d:.14});for(const e of [-1,1])arch2(g,s+e*w*.25,y+h*.55,w*.34,h*.2,.11,'#39434b');}
    if(louvre)for(let v=.4;v<h*.62;v+=.62)for(const e of [-1,1])pane(k,g,s+e*w*.25-w*.2,s+e*w*.25+w*.2,y+v,y+v+.3,'#8b8f90',{d:.13});
  };
  const string=(g,y,o=.14)=>near?slab(k,g,.02,g.L-.02,-.05,o,y-.14,y+.14,light,{bottom:true}):pane(k,g,.02,g.L-.02,y-.16,y+.16,light,{d:o});
  const quoins=(g,s,y0,y1,d,dir)=>{
    for(let y=y0,i=0;y<y1-.3;y+=1.2,i++)pane(k,g,dir>0?s:s-(i%2?.38:.68),dir>0?s+(i%2?.38:.68):s,y,Math.min(y1,y+1.2),i%2?light:'#aaa397',{d});
  };
  const buttress=(g,s0,s1,stages,bare=false)=>{
    let y=0;
    for(const [top,o] of stages){
      slab(k,g,s0,s1,-.1,o,y,near?top-.5:top,near?wall:'#a5937b',{finish:A});
      if(near)slab(k,g,s0-.06,s1+.06,-.1,o+.09,top-.5,top,light);
      if(near&&!bare){quoins(g,s0,y,top-.5,o+.015,1);quoins(g,s1,y,top-.5,o+.015,-1);}
      y=top;
    }
  };
  const tower=(s,w,h,cap,big)=>{
    const r=ring(s-w/2,s+w/2,.9,.9+w);
    body(r,0,h);
    const eave=ring(s-w/2-.35,s+w/2+.35,.55,1.25+w);
    k.pitched(eave,h,h+cap,roof,{hip:1,finish:SURF.SLATE});k.cap(eave,h-.02,plum,0,true);
    if(k.lod===2)return;
    const t=big?1.75:1.15;
    for(const g of sides(r)){
      const L=g.L,c=L/2,inner=(g.n[0]*f.u[0]+g.n[1]*f.u[1])*(big?-1:1)>.9;
      for(const [a,b] of [[-.1,t],[L-t,L+.1]])buttress(g,a,b,big?[[h*.49,1.05],[h*.72,.78],[h*.92,.5],[h+1.5,.34]]:[[h*.44,.85],[h*.77,.6],[h-.4,.35]],inner);
      if(big)for(const q of [.7,L-.7]){const p=(u,y,d)=>xyz(g,q+u,d,y);k.poly([p(-.95,h+1.5,.36),p(.95,h+1.5,.36),p(0,h+2.6,.36)],plum,0,[g.n[0],0,g.n[1]]);}
      const marks=big?[.36,.49,.677,.82]:[.24,.5,.78]; for(const y of marks)string(g,h*y,.16);
      const front1=g.n[0]*f.n[0]+g.n[1]*f.n[1]>.9;
      if(big){
        if(!inner)for(const e of [-2.05,0,2.05])lancet(g,c+e,h*.5+.5,1.05,h*.115);
        for(const e of [-1.45,1.45]){if(!inner)lancet(g,c+e,h*.695,.8,h*.07);lancet(g,c+e,h*.832,1.75,h*.142,{mull:true,louvre:true});}
        if(front1)portal(g,c,3.3,6.6,1);else if(!inner)lancet(g,c,h*.2,1.5,5,{mull:true});
      }else{
        lancet(g,c,h*.81,1.5,h*.155,{mull:true});if(inner)continue;lancet(g,c,h*.56,.8,h*.1);lancet(g,c,h*.27,1.7,h*.18,{mull:true});
        if(front1)portal(g,c,2.5,5.2,1);
      }
    }
  };
  function portal(g,s,w,h,doors){
    arch2(g,s,0,w+1.3,h+.95,.07,buff);if(near)band(g,s,0,w+1.3,h+.95,.5,.07);
    arch2(g,s,0,w+.5,h+.4,.12,'#a78a5e');arch2(g,s,0,w,h,.17,'#c9b283');
    const top=h*.52;
    for(let i=0;i<doors;i++){
      const a=s-w/2+.14+i*w/doors,b=a+w/doors-.28;
      pane(k,g,a,b,.02,top,'#3a221b',{d:.21});
      if(near)for(const y of [.35,top*.36,top*.68])for(const [u,v] of [[a+.1,(a+b)/2-.06],[(a+b)/2+.06,b-.1]])pane(k,g,u,v,y,y+top*.26,'#5a382b',{d:.235});
    }
    if(!near)return;
    for(let i=0;i<=doors;i++){const u=s-w/2+i*w/doors;slab(k,g,u-.11,u+.11,.17,.4,0,top,light);}
    slab(k,g,s-w/2,s+w/2,.17,.36,top,top+.24,light,{bottom:true});
    for(const e of doors>1?[-w*.24,w*.24]:[0])arch2(g,s+e,top+.34,doors>1?w*.4:w*.7,h*.27,.2,night);
    for(let i=0;i<3;i++)slab(k,g,s-w/2-.9+i*.3,s+w/2+.9-i*.3,.1,1.6-i*.4,0,.14*(i+1),'#a9a49a');
  }

  const nave=ring(m-8,m+8,.5,85);
  body(nave,0,21);k.pitched(nave,21,35.5,roof,{gable:wall,gableFinish:A,finish:SURF.SLATE,eaves:0});
  const cross=ring(m-24,m+24,59.5,74.5);
  body(cross,0,20);k.pitched(cross,20,33.5,roof,{gable:wall,gableFinish:A,finish:SURF.SLATE,eaves:0});
  const apse=tidy([[m-7,84.9],[m-7,87],[m-3,91.2],[m+3,91.2],[m+7,87],[m+7,84.9]].map(([s,d])=>f.at(s,-d)));
  body(apse,0,19);
  const tip=f.at(m,-84.9);
  for(const g of sides(apse))if(g.n[0]*f.n[0]+g.n[1]*f.n[1]<.9)k.poly([xyz(g,0,.3,19),xyz(g,g.L,.3,19),[tip[0],31,tip[1]]],roof,SURF.SLATE,[g.n[0],.6,g.n[1]]);
  for(const side of [-1,1]){
    const a=side<0?m-13:m+8,b=a+5,aisle=ring(a,b,11.5,59.6),out=side<0?a:b,inn=side<0?b:a;
    body(aisle,0,11);
    const P=(s,d,y)=>{const [x,z]=f.at(s,-d);return [x,y,z];},up=[f.u[0]*side*3,5,f.u[1]*side*3];
    k.poly([P(out+side*.35,11.5,10.9),P(out+side*.35,59.6,10.9),P(inn,59.6,14.6),P(inn,11.5,14.6)],roof,SURF.SLATE,up);
    const w=side>0?front(f.at(b,-11.5),f.at(b,-59.6)):front(f.at(a,-59.6),f.at(a,-11.5)),c=side>0?front(f.at(m+8,-11.5),f.at(m+8,-59.6)):front(f.at(m-8,-59.6),f.at(m-8,-11.5));
    if(k.lod===2){for(const [g,y,h] of [[w,2.4,7],[c,15.4,4]])k.wall(g.at(0,.04),g.at(g.L,.04),y,y+h,{wall,finish:A,glass:night,refl:.2,bay:g.L/8,floor:h,win:[.4,1],recess:.1,bars:[0,0]});continue;}
    for(let i=0;i<8;i++){
      const s=(i+.5)*w.L/8,e=i*w.L/8;
      if(i)buttress(w,e-.5,e+.5,[[5.2,1.2],[10.2,.75]]);
      lancet(w,s,2.4,2,6.9,{mull:true});
      for(const o of near?[-1.35,0,1.35]:[0])lancet(c,s+o,15.5,near?.95:2.6,3.9,{ring:false});
    }
    string(w,1.2);string(w,10.8,.3);string(c,20.8,.3);
  }
  if(k.lod<2){
    for(const g of sides(cross)){
      const along=Math.abs(g.n[0]*f.n[0]+g.n[1]*f.n[1])>.5;
      if(!along){
        for(const e of [-1,1])buttress(g,g.L/2+e*6.9-.7,g.L/2+e*6.9+.7,[[8,1.2],[15,.85],[21,.5]]);
        for(const e of [-3.6,0,3.6])lancet(g,g.L/2+e,8,2.1,9.4+(e?0:1.6),{mull:true});
        portal(g,g.L/2,2.4,4.8,1);lancet(g,g.L/2,23.5,1.5,4);string(g,6.6);string(g,20.4);
      }else for(const e of [-19.5,-15.5,-11.5,11.5,15.5,19.5]){lancet(g,g.L/2+e,14,1.6,4.6,{mull:true});lancet(g,g.L/2+e,3.5,1.5,6);}
    }
    for(const g of sides(apse))if(g.n[0]*f.n[0]+g.n[1]*f.n[1]<.9&&g.L>4)for(const e of g.L>5.9?[-1.5,1.5]:[0])lancet(g,g.L/2+e,7,1.6,9,{mull:true});
  }
  tower(m+13.3,10.8,44.5,5,true);tower(m-13.6,8.2,29.5,4.2,false);
  const t=f.at(m-8.4,-1.5);
  k.cyl(...t,1.85,1.75,0,28.6,wall,{seg:8,finish:A,cap:false});k.cyl(...t,2.15,.04,28.6,34,roof,{seg:8,finish:SURF.SLATE});
  if(k.lod===2)return;
  for(const y of [6.6,16,24.5])k.cyl(...t,2,2,y-.14,y+.16,light,{seg:8});
  const g=front(f.at(m-6.6,-.5),f.at(m+8,-.5)),c=6.6,p=(u,v,d=.1)=>xyz(g,c+u,d,v);
  string(g,10.1,.2);string(g,16,.2);string(g,1,.2);
  portal(g,c,5.2,8.2,2);
  for(const e of [-5,-2.5,0,2.5,5])lancet(g,c+e,11,1.3,4.1,{mull:true});
  arch2(g,c,16.6,9.4,11.2,.05,buff);if(near)band(g,c,16.6,9.4,11.2,.55,.05);
  arch2(g,c,16.8,8.6,10.5,.08,wall);
  const N=[g.n[0],0,g.n[1]],disc=(r,d,q,u=0,v=20.9,n=near?28:14)=>k.poly(Array.from({length:n},(_,i)=>p(u+r*Math.cos(i*2*Math.PI/n),v+r*Math.sin(i*2*Math.PI/n),d)),q,0,N);
  disc(3.75,.1,buff);disc(3.3,.13,night);
  if(near){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);
      disc(.74,.15,buff,x*2.5,20.9+y*2.5,10);disc(.52,.17,'#33414c',x*2.5,20.9+y*2.5,10);
      const b=a+Math.PI/12;disc(.42,.15,buff,Math.cos(b)*1.35,20.9+Math.sin(b)*1.35,8);disc(.28,.17,'#46566a',Math.cos(b)*1.35,20.9+Math.sin(b)*1.35,8);
      beam(k,p(x*.3,20.9+y*.3,.15),p(x*1.9,20.9+y*1.9,.15),.09,buff);
    }
    disc(.55,.17,buff,0,20.9,12);disc(.36,.19,'#6b4a55',0,20.9,12);
    for(const [u,v] of [[0,26],[-2.4,29],[2.4,29]]){disc(.5,.12,buff,u,v,6);disc(.26,.14,plum,u,v,6);}
  }
  lancet(g,c,30,1,2.4,{ring:false});
  const apex=xyz(front(f.at(m-8,-.5),f.at(m+8,-.5)),8,.12,35.8);
  for(const e of [-8.1,8.1]){const q=xyz(front(f.at(m-8,-.5),f.at(m+8,-.5)),8+e,.12,21.1);beam(k,q,apex,.5,light);}
  const cross2=(x,y,z,h,q)=>{k.box(x,z,.2,.2,y,y+h,q,{rot:f.rot});k.box(x,z,h*.6,.2,y+h*.58,y+h*.58+.22,q,{rot:f.rot});};
  cross2(apex[0],35.8,apex[2],1.9,buff);const top=f.at(m+13.3,-6.3);cross2(top[0],49.4,top[1],2.4,'#6f9a8b');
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
  place('Cathedral of the Holy Cross',church,51.8,cathedral,'southend'),park
];
