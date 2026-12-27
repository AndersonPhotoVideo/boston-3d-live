// All measurements are in wall-local metres. The OSM segments anchor both
// returns of each arm. The ashlar, porch and tracery are procedural studies.
export function* detailTrinity({facade,red,rose,glass,pale},{lin,g,cyl,parts,mobile}) {
  const umber=lin('#58392c'),buff=lin('#b49879'),iron=lin('#302a24');
  const gold=lin('#bf914d'),slate=lin('#584941');
  const lights=['#364553','#283239','#413c48','#59544c','#383537','#4e3732'].map(lin);
  const point=(id,i)=>parts.find(p=>p.id.endsWith(id)).ring[i];
  // Positive u runs to the right as seen from outside.
  function edge(a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1];
    return facade((a[0]+b[0])/2,(a[1]+b[1])/2,-dz,dx);
  }
  function band(f,w,y,d=.28){
    f.block(0,w,y-.14,.14,d-.09,umber,d+.03);
    f.block(0,w+.12,y,.21,d,buff,d+.12,3);
    f.block(0,w+.2,y+.21,.087,d+.06,red,d+.18);
  }
  // Parish house, north of the apse. Use the survey vertices rather than
  // a bounding box: the stair pavilion projects beyond the main gable.
  const parish=parts.find(p=>p.id.endsWith('882')).ring;
  yield;
  for(const [i,j,count] of [[8,0,6],[7,8,1],[5,6,4],[4,5,5],[0,4,5],[6,7,1]]){
    yield;
    const a=parish[i],b=parish[j],f=edge(b,a), w=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const bay=w/count;
    f.block(0,w,0,1.03,.16,buff,.25,3);
    for(const y of [.97,4.68,9.36])band(f,w,y);
    for(let k=0;k<count;k++){
      const u=bay*(k+.5)-w/2, width=Math.min(1.86,bay*.62);
      const entrance=i===7 || i===5 && k===0;
      f.portal(u,entrance?.12:1.46,4.36,width,.09,red,pale,.21,entrance);
      if(entrance)for(let h=0;h<2;h++)f.block(u,width+.9-h*.25,0,.09+h*.09,.91-h*.33,buff,1);
      f.portal(u,5.41,8.96,width,.09,red,buff,.22);
      f.block(u,.107,5.4,3.22,.23,pale,.17);
      f.block(u,width+.57,5.22,.19,.39,buff,.42);
      if(!mobile)for(let t=0;t<4;t++)
        f.block(u+(t-1.5)*bay/4,.14,9.11,.29,.36,umber,.4);
    }
    for(const s of [-1,1]){
      f.block(s*(w/2-.22),.46,.13,9.38,.24,rose,.29,15);
      for(let n=0;n<9;n++)f.block(s*(w/2-.23),.53,.22+n*1.06,.28,.3,red,.33);
    }
  }
  // A real void under the walk. Paired column lines face the courtyard
  // and the outer path, with deep voussoirs and a continuous head beam.
  const walk=parts.find(p=>p.id.endsWith('884')).ring;
  yield;
  for(const [i,j,count] of [[0,1,4],[3,4,3],[4,5,4],[10,11,3],[11,0,2]]){
    const a=walk[i],b=walk[j],f=edge(a,b),w=Math.hypot(a[0]-b[0],a[1]-b[1]),bay=w/count;
    f.block(0,w,.02,.22,.28,buff,.62,3);
    f.block(0,w,3.99,.32,.37,umber,.78);
    band(f,w,4.57,.4);
    for(let n=0;n<=count;n++){
      const u=bay*n-w/2;
      f.column(u,.22,2.57,.21,0,buff,pale);
      f.block(u,.77,2.67,.21,.39,red,.79);
      if(n<count)f.ring(u+bay/2,2.81,bay/2-.21,.23,.29,red,false,pale,.59);
    }
  }
  // Recessed glazing, cut into lights with a curved head. The lead lies
  // behind the inner arch. Separate planes let the jambs cast real shadows.
  function glazing(f,u,y,top,w,d,cols=3) {
    if(mobile) return; // The base portals already have glazing and transoms.
    const r=w/2,spring=top-r,step=(spring-y)/Math.max(2,Math.round((spring-y)/1.12));
    const h=t=>spring+Math.sqrt(Math.max(0,r*r-t*t));
    for(let j=0;j<cols;j++){
      const a=-r+j*w/cols+.047,b=-r+(j+1)*w/cols-.047;
      for(let i=0;i<Math.round((spring-y)/step);i++){
        const low=y+i*step+.055;
        const tint=lights[(j*7+i*13+Math.round(Math.abs(u)*3))%lights.length];
        f.block(u+(a+b)/2,b-a,low,step-.076,d,tint,0);
        const v=u+(a+b)/2,mid=low+step*.46,dx=(b-a)*.39,dy=step*.37;
        f.poly([[v-dx,mid,d+.009],[v,mid-dy,d+.009],[v+dx,mid,d+.009],[v,mid+dy,d+.009]],lights[(i+j)%3]);
        f.block(v,b-a,low+step*.45,.025,d+.02,iron,0);
      }
      for(let k=0;k<4;k++){
        const l=a+(b-a)*k/4,t=a+(b-a)*(k+1)/4;
        f.poly([[u+l,spring,d],[u+t,spring,d],[u+t,h(t)-.026,d],[u+l,h(l)-.026,d]],lights[(j+2)%4]);
      }
      if(j)f.block(u+a-.047,.072,y,h(a)-y,d+.083,iron,.11,21);
    }
    f.block(u,w,spring-.055,.068,d+.073,umber,.095);
  }
  function opening(f,u,y,top,w,d=.105,thick=.23){
    f.portal(u,y,top,w,d,red,buff,thick);
    glazing(f,u,y+.07,top-.04,w-.08,d+.08,w>1.6?3:2);
    f.ring(u,top-w/2,w/2+.044,.074,d+thick+.084,umber,false,null,.13);
    f.block(u,w+thick*2+.16,y-.25,.12,d+thick+.04,umber,thick+.16);
  }
  function corbels(f,w,y,count,turn=0){
    if(mobile)count=Math.ceil(count/2);
    for(let i=0;i<count;i++){
      const u=((i+.5)/count-.5)*w;
      f.block(u,.32,y-.38,.4,.33,red,.46);
      f.block(u,.46,y-.24,.24,.47,buff,.59);
    }
    band(f,w+turn,y,.55);
  }
  function apex(f,u,y,d,r){
    const [x,,z]=f.P(u,y,d);
    for(const [base,h,a,b] of [[0,.32,1.24,1.24],[.32,.54,1,.64],[.86,.21,.83,1.12],[1.07,.55,1.12,.08]])
      cyl(g,x,z,r*a,r*b,y+.15+base,y+.15+base+h,red,8,3,false);
  }
  function transept(f){
    const w=16.45;
    f.block(0,w,.01,.94,.34,slate,.43,3);
    band(f,w,.91);band(f,w,5.91,.45);band(f,w,8.51,.38);
    for(const s of [-1,1]){
      // Stepped end piers with carved caps. Alternating long and short quoins.
      const x=s*7.48;
      for(const [i,h] of [2.1,3.8,8.2].entries()){
        const y=[0,2.1,5.9][i];
        f.block(x,1.54-i*.19,y,h,.83-i*.18,rose,1.1,15);
        f.block(x,1.7-i*.13,y+h-.2,.24,.95-i*.17,umber,1.18,3);
      }
      for(let j=0;j<17;j++)f.block(x,1.07+(j%2)*.28,14.15+j*.49,.47,.26,j%2?buff:rose,.42,3);
      f.column(s*7.63,14.18,8.08,.27,.34,red,buff);
      apex(f,s*7.72,22.98,.21,.29);
    }
    for(let i=-2;i<=2;i++){
      const u=i*2.66;
      opening(f,u,1.9,5.24,1.29,.12,.19);
      opening(f,u,9.32,20.95,1.92,.11,.29);
      f.ring(u,19.99,1.28,.125,.56,red,false,null,.25);
      for(let j=0;j<3;j++){
        const v=u+(j-1)*.72;
        f.block(v,.6,6.78,1.07,.12,umber,.21);
        f.block(v,.44,6.88,.85,.17,rose,.18,15);
      }
    }
    for(let i=-3;i<=2;i++){
      const u=(i+.5)*2.66;
      f.column(u,9,10.77,.18,.48,red,buff);
      f.block(u,.72,19.67,.21,.76,red,.61);
      f.block(u,.76,19.89,.13,.81,pale,.86);
    }
    corbels(f,w,22.5,24);
    f.gable(0,16.83,22.96,7.85,.18,rose,red);
    f.roseWindow(0,25.85,1.39,.31);
    f.ring(0,25.85,1.64,.18,.59,umber,true,buff,.31);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)opening(f,s*(2.54+j*1.21),23.48,26.04-j*.74,.68,.21,.124);
      for(let j=1;j<13;j++)f.block(s*(8.2-.62*j),.32,22.93+.579*j,.39,.48,red,.62);
    }
    apex(f,0,30.86,.15,.31);
  }
  yield;
  transept(edge(point('8712',1),point('8712',2)));
  yield;
  transept(edge(point('8713',3),point('8713',4)));

  function aisle(f,w,count,base,top,turn=0,eave=top){
    band(f,w,base+.33);
    band(f,w,top-1.23);
    for(let i=0;i<count;i++){
      const u=w*((i+.5)/count-.5);
      opening(f,u,base+1.02,top-2.05,Math.min(1.55,w/count-.78),.13,.21);
    }
    corbels(f,w,eave-.36,Math.floor(w/.83),turn);
  }
  // Return around each corner, from the porch walls to the crossing.
  yield;
  for(const [id,a,b,w,base,top,n,turn] of [
    ['8721',2,3,6.55,.36,10,2],['8721',2,3,6.55,10.22,21.56,2,1.06],
    ['8723',2,4,6.55,10.22,21.56,2,1.06],['8723',2,4,6.55,.36,10,2],
    ['8721',3,4,6.3,.36,10,1,1.06],['8721',3,4,6.3,10.22,21.56,1,1.06],
    ['8723',1,2,6.3,.36,10,1,1.06],['8723',1,2,6.3,10.22,21.56,1,1.06],
    ['7883',6,7,11.7,.38,9.1,4],['7883',8,9,11.68,.38,9.1,4],
    ['7883',6,7,11.7,9.4,21.7,4],['7883',8,9,11.68,9.4,21.7,4],
    ['8712',0,1,8.92,.56,9.48,3],['8712',0,1,8.92,9.8,22.94,3],
    ['8713',4,5,10.1,9.8,22.94,3],['8713',4,5,10.1,.56,9.48,3],
    ['8712',2,3,8.06,10.5,22.94,3],['8713',1,3,10.1,10.5,22.94,3],
    ['7878',2,5,6.91,.6,9.95,2],['7878',5,6,8.04,.6,9.95,3],
    ['7876',0,3,13.72,.6,9.95,4],['7876',5,7,8.84,.6,9.95,3]
  ])aisle(edge(point(id,a),point(id,b)),w,n,base,top,turn);
  yield;
  const west=facade(158.06,83.46,-1,.1005);
  for(const sign of [-1,1]){
    const [front,back]=[5.25,0].map(d=>{const p=west.P(sign*14.2,0,d);return [p[0],p[2]];});
    aisle(sign>0?edge(front,back):edge(back,front),5.25,2,.46,9.47,.66,11.32);
  }
  function rake(f,x,w,y,h,d,back,lean){
    const o=f.P(0,0),r=f.P(1,0),n=f.P(0,0,1),l=Math.hypot(h,w/2);
    const depth=v=>lean?-(v-25.5)*lean:back;
    for(const s of [-1,1]){
      const a=s*h/l;
      f.poly([[x+s*w/2,y+.31,d],[x,y+h+.31,d],[x,y+h+.31,depth(y+h+.31)],[x+s*w/2,y+.31,depth(y+.31)]],
        red,4,[a*(r[0]-o[0]),w/2/l,a*(r[2]-o[2])]);
    }
  }
  function crest(f,u,w){
    for(let i=0;i<8;i+=mobile?2:1){
      const t=i*.98/8.5;
      f.block(u+w/2*(1-t)-.03,.18,25.45+i*.98,.43,.13-3.2*t,buff,.32);
    }
  }
  function belfry(f,w,free){
    f.block(0,w,21.5,3.9,.2,rose,.3,15);
    if(free){
      f.block(0,w+.82,21.4,.35,.42,red,.5);
      f.block(0,w+.96,21.74,.16,.5,pale,.58);
    }
    for(let j=-1;j<=1;j++){
      const u=j*1.7;
      if(mobile||!free){
        const arch=[];
        for(let k=0;k<=8;k++)arch.push([Math.cos(k*Math.PI/8),Math.sin(k*Math.PI/8)]);
        f.poly([[u-.52,21.95,.22],[u+.52,21.95,.22],...arch.map(([c,s])=>[u+c*.52,24.52+s*.52,.22])],glass);
        for(let k=0;k<8;k++){
          const [a,b]=[arch[k],arch[k+1]],q=([c,s],r)=>[u+c*r,24.52+s*r,.3];
          f.poly([q(a,.52),q(a,.86),q(b,.86),q(b,.52)],k%2?rose:red);
        }
        for(const s of [-1,1])f.block(u+s*.64,.24,21.95,2.57,.4,red,.2);
        f.block(u,1.7,21.83,.16,.42,red,.22);
      }else f.portal(u,21.95,25.04,1.05,.31,red,rose,.24);
      if(!mobile||!j){
        f.gable(u,1.67,25.27,1.49,.55,rose,red);
        rake(f,u,1.67,25.27,1.49,.22,0,.385);
      }
    }
    if(!mobile)f.ring(0,25.83,.175,.076,.81,umber,true);
    f.block(0,w+1.16,25.34,.39,.6,red,.9);
    crest(f,0,w);
  }
  yield;
  for(const [id,a,b,w,free,corner] of [['8721',2,3,6.56,1,-1],['8721',3,4,6.3,1,-1],['8721',4,0,6.56,0,0],
    ['8723',2,4,6.56,1,1],['8723',1,2,6.3,1,1],['8723',0,1,6.56,0,0]]){
    const f=edge(point(id,a),point(id,b));
    belfry(f,w,free);
    for(const s of free?[-1,1]:[]){
      if(s!==corner||w<6.5)f.column(s*(w/2-.33),21.58,4.23,.32,.35,red,pale);
    }
    if(w<6.5)for(const s of [-1,1])apex(f,s*(w/2-.33),25.66,.29,.24);
  }
  // The apse follows each facet of the curved OSM ring with continuous courses.
  yield;
  for(let j=0;j<14;j++){
    const a=point('7877',j+1),b=point('7877',j),f=edge(a,b);
    const w=Math.hypot(b[0]-a[0],b[1]-a[1]);
    f.block(0,w+.19,0,1.11,.28,slate,.42,3);
    band(f,w,1.09);band(f,w,5.85);band(f,w,7.18);
    opening(f,0,1.95,5.27,1.03,.11,.17);
    opening(f,0,7.98,14.78,1.32,.13,.195);
    f.column(-w/2,7.51,7.02,.122,.38,red,buff);
    corbels(f,w,15.48,3);
  }
  yield;
  westPorch(west);
  // Desktop stone carving. Sweep a rounded moulding around an arch and
  // compute the normal for each strip in the actual plane of the west wall.
  function roll(f,u,y,r,d,radius){
    const count=72;
    const pt=(a,t)=>[u+(r+radius*Math.cos(t))*Math.cos(a),
      y+(r+radius*Math.cos(t))*Math.sin(a),d+radius*Math.sin(t)];
    for(let i=0;i<count;i++){
      const a=i*Math.PI/count,b=(i+1)*Math.PI/count,mid=(a+b)/2;
      for(let j=0;j<6;j++){
        const t=j*Math.PI/6,v=(j+1)*Math.PI/6,h=(t+v)/2;
        const nx=Math.cos(mid)*Math.cos(h),ny=Math.sin(mid)*Math.cos(h),nz=Math.sin(h);
        f.poly([pt(a,t),pt(a,v),pt(b,v),pt(b,t)],j===5?umber:buff,0,
          [.1*nx-.995*nz,ny,.995*nx+.1*nz]);
      }
    }
  }
  function rosette(f,u,y,r,d){
    const point=(a,scale,z)=>[u+r*scale*Math.cos(a),y+r*scale*Math.sin(a),d+z*r];
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      const root=point(a,.12,.18),tip=point(a,.93,.06),mid=point(a,.56,.39);
      for(const side of [-1,1]){
        const edge=point(a+side*.35,.55,.02);
        f.poly([root,edge,mid],side>0?buff:rose);
        f.poly([mid,edge,tip],side>0?pale:buff);
      }
    }
  }
  function carve(f,u,r){
    roll(f,u,5.16,r+.085,5.88,.086);
    roll(f,u,5.16,r+.52,6.061,.059);
    roll(f,u,5.16,r+.988,6.26,.054);
    const n=r>2?35:27;
    for(let i=0;i<n;i++){
      const angle=Math.PI*(i+.5)/n;
      rosette(f,u+(r+.823)*Math.cos(angle),5.16+(r+.823)*Math.sin(angle),.136,6.22);
    }
    for(let j=-1;j<=1;j++){
      const x=u+j*r*.5;
      for(let k=0;k<3;k++){
        const y=1.01+k*1.32;
        for(const s of [-1,1]){
          f.block(x+s*r*.148,.036,y,1.19,3.594,umber,.06,19);
          f.block(x+s*r*.134,.019,y+.044,1.11,3.61,rose,.035);
        }
        for(const v of [y,y+1.145])f.block(x,r*.316,.001+v,.042,3.598,umber,.052,19);
        f.block(x,r*.21,y+.08,1.0,3.571,lin('#46291d'),.064,19);
      }
      f.block(x+.14*r,.069,1.98,.42,3.685,lin('#986d37'),.098,20);
    }
  }
  function westPorch(f){
    // The real porch has nested carved archivolts and a recessed fanlight.
    // Model each projecting tooth and the darker secondary moulding separately.
    for(const sign of [-1,0,1]){
      const u=sign*10.84,r=sign?1.845:2.8,spring=5.16;
      if(!mobile)carve(f,u,r);
      for(const [rad,w,d,col] of [[r-.06,.095,5.59,umber],[r+.13,.12,5.93,rose],
        [r+.39,.075,6.09,buff],[r+.61,.08,6.21,umber],[r+.98,.11,6.25,red]])
        f.ring(u,spring,rad,w,d,col,false,null,.26);
      const count=sign?29:39;
      const at=(angle,rad,d)=>[u+Math.cos(angle)*rad,spring+Math.sin(angle)*rad,d];
      for(let i=0;i<count;i++){
        const a=Math.PI*(i+.5)/count,b=Math.PI*.43/count;
        for(const j of [-1,1]){
          f.poly([at(a-b,r+.83,6.164),at(a,r+.83+j*.135,6.164),
            at(a+b,r+.83,6.164),at(a,r+.83,6.263)],j>0?buff:rose);
        }
        const t=Math.PI*(i+.5)/count;
        f.poly([at(t-b*.8,r-.09,3.57),at(t-b*.7,.26,3.57),
          at(t+b*.7,.26,3.57),at(t+b*.8,r-.09,3.57)],lights[(i*7)%lights.length]);
      }
      for(const s of [-1,1]){
        for(let j=0;j<3;j++){
          const x=u+s*(r+.15+j*.39),d=5.58+.18*j;
          // Foliated capitals, shaft collars and round bases.
          const [cx,,cz]=f.P(x,0,d);
          for(const y of [1.13,1.27,4.72,4.81])
            cyl(g,cx,cz,.222,.218,y+.15,y+.206,umber,12,3,false);
          for(let k=-2;k<=2;k++){
            const v=x+.077*k,z=d+.211-.012*k*k;
            f.poly([[v-.045,4.99,z],[v,4.81,z-.04],[v+.045,4.99,z],
              [v,5.048,z+.055]],k%2?buff:rose,3);
          }
        }
      }
      for(let j=-1;j<=1;j++){
        const x=u+j*r*.5;
        for(const y of [1.41,3.11,4.59]){
          f.block(x,r*.36,y,.055,3.591,iron,.055,21);
          for(const s of [-1,1])f.block(x+s*r*.145,.051,y-.006,.068,3.618,gold,.04,20);
        }
        for(const y of [1.99,2.38])f.block(x+r*.154,.096,y,.086,3.66,gold,.11,20);
      }
    }
    rake(f,0,3.04,10.61,.99,5.48,.5);
    for(let i=-2;i<=2;i++)glazing(f,i*2.91,12.02,19.49,2.02,.476,4);
    for(const s of [-1,1]){
      for(const k of [-1,1])glazing(f,s*11+k*1.38,14,19.5,1.63,.51);
      const u=s*11.02;
      if(!mobile){
        for(let j=-2;j<=2;j++){
          const q=6.22*s+j*.61;
          rosette(f,q,5.44,.147,6.354);
          f.block(q,.57,7.41,.28,6.24,umber,.24,3);
          rosette(f,q,7.55,.138,6.246);
        }
        // Carved finials and voussoirs following both pitches of the porch.
        for(const [axis,width,y,h] of [[0,10.6,8.15,3.45],[10.84,7.35,7.35,2.78]]){
          for(const side of axis?[-1,1]:[s]){
            for(let k=1;k<12;k++){
              const x=axis*s+side*width*.5*k/12,v=y+h*(1-k/12);
              f.block(x,.18,v+.23,.23,6.03,umber,.39,3);
              rosette(f,x,v+.34,.108,6.038);
            }
          }
          if(axis||s>0)apex(f,axis*s,y+h+.16,5.86,.136);
        }
        for(let k=0;k<15;k++){
          const x=s*(.46+.92*k);
          for(let j=0;j<2;j++){
            const z=20.18+j*.45;
            f.poly([[x-.216,z,.49],[x,z+.21,.49],[x+.216,z,.49],[x,z-.21,.49]],(k+j)%2?buff:red,3);
          }
        }
      }
      for(const side of [-1,1])apex(f,u+side*2.91,25.66,.29,.24);
      f.ring(u,25.88,.41,.088,.64,red,true,buff);
      // Pitched bell dormers project through the flank spires.
      for(let i=-1;i<=1;i++){
        const x=u+i*1.64;
        f.gable(x,1.67,25.27,1.49,.55,rose,red);
        rake(f,x,1.67,25.27,1.49,.22,0,.385);
        f.ring(x,25.83,.175,.076,.81,umber,true);
        f.block(x,.22,26.46,.66,.69,red,.43);
      }
      crest(f,u,6.3);
      apex(f,u-.14,33.51,-3.29,.19);
    }
  }
}
