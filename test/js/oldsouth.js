const PI=Math.PI, EX=.9978, EZ=-.066, EAVE=15.5, RIDGE=23, HALF=9.1, SLATE=4;
const at=(a,b)=>[5.53+a*EX-b*EZ,-6.65+a*EZ+b*EX];
const EAST=[EX,EZ], SOUTH=[-EZ,EX], NORTH=[EZ,-EX], WEST=[-EX,-EZ];
const BODY=new Set(['670','671','672','673','674','675','676','677']);
const BASE=new Set(['682','683','684','685','686']);

export function oldSouthPart(p){
  const id=p.id.slice(-3);
  if(p.id==='way/241927144'||id==='667')return null;
  if(BODY.has(id))return {...p,h:EAVE,roof:'flat',roofH:0};
  if(BASE.has(id))return {...p,h:22.4,wall:'#4d5154',roofColour:'#4d5154'};
  if(p.id==='way/815753660')return {...p,h:12,roofH:3.5};
  if(p.h===75)return {...p,roofH:13,roofColour:'#404842'};
  return p;
}

function pointed(u,y,half,rise=1.4,steps=8){
  const R=half*rise,c=R-half,top=Math.acos(c/R),out=[];
  for(let j=0;j<=steps;j++){const t=top*j/steps;out.push([u-c+R*Math.cos(t),y+R*Math.sin(t)]);}
  for(let j=steps-1;j>=0;j--){const t=top*j/steps;out.push([u+c-R*Math.cos(t),y+R*Math.sin(t)]);}
  return out;
}

function order(f,u,y,half,w,d,c,alt,depth=.2,rise=1.4,steps=8){
  const a=pointed(u,y,half,rise,steps),b=pointed(u,y,half+w,rise,steps);
  for(let j=0;j+1<a.length;j++){
    const col=j%2?alt:c;
    f.poly([[...a[j],d],[...b[j],d],[...b[j+1],d],[...a[j+1],d]],col);
    const mx=(a[j][0]+a[j+1][0])/2-u,my=(a[j][1]+a[j+1][1])/2-y,l=Math.hypot(mx,my)||1;
    f.poly([[...a[j],d-depth],[...a[j],d],[...a[j+1],d],[...a[j+1],d-depth]],col,0,f.dir(-mx/l,-my/l));
    f.poly([[...b[j],d-depth],[...b[j],d],[...b[j+1],d],[...b[j+1],d-depth]],col,0,f.dir(mx/l,my/l));
  }
}

function light(f,u,y,spring,w,d,c,rise=1.4){
  f.poly([[u-w/2,y,d],[u+w/2,y,d],...pointed(u,spring,w/2,rise,5).map(p=>[...p,d])],c);
}

function archWall(f,u,w,open,spring,top,c,alt,back=.7){
  const half=open/2,edge=pointed(u,spring,half,1.4,8);
  for(const s of [-1,1])f.block(u+s*(w/2+half)/2,w/2-half,0,spring,0,c,back,3);
  for(let j=0;j+1<edge.length;j++){
    const a=edge[j],b=edge[j+1];
    f.poly([[a[0],a[1],0],[b[0],b[1],0],[b[0],top,0],[a[0],top,0]],c,3);
    const mx=(a[0]+b[0])/2-u,my=(a[1]+b[1])/2-spring,l=Math.hypot(mx,my)||1;
    f.poly([[...a,-back],[...a,0],[...b,0],[...b,-back]],c,3,f.dir(-mx/l,-my/l));
  }
  for(const s of [-1,1])f.poly([[u+s*half,spring,0],[u+s*w/2,spring,0],[u+s*w/2,top,0],[u+s*half,top,0]],c,3);
  order(f,u,spring,half,.5,.14,alt[0],alt[1],.16);
  for(const s of [-1,1])f.block(u+s*(half+.12),.62,spring-.42,.42,.14,alt[1],.8);
}

function rake(f,half,y0,y1,d,h,c,thick){
  for(const s of [-1,1]){
    const a=[s*half,y0],b=[0,y1],l=Math.hypot(half,y1-y0),n=f.dir(s*(y1-y0)/l,half/l);
    f.poly([[...a,d],[...b,d],[b[0],b[1]+h,d],[a[0],a[1]+h,d]],c);
    f.poly([[a[0],a[1]+h,d],[b[0],b[1]+h,d],[b[0],b[1]+h,d-thick],[a[0],a[1]+h,d-thick]],c,0,n);
    f.poly([[...a,d-thick],[...a,d],[...b,d],[...b,d-thick]],c,0,f.dir(-s*(y1-y0)/l,-half/l));
    f.poly([[...a,d-thick],[...b,d-thick],[b[0],b[1]+h,d-thick],[a[0],a[1]+h,d-thick]],c,0,f.back);
  }
}

function faces(facade){
  return (a,b,n)=>{
    const p=at(a,b),f=facade(p[0],p[1],n[0],n[1]);
    f.dir=(u,y)=>[n[1]*u,y,-n[0]*u];
    f.back=[-n[0],0,-n[1]];
    return f;
  };
}

function gableFront(f,cyl,g,c,half=HALF){
  f.poly([[-half,0,.14],[half,0,.14],[half,EAVE,.14],[0,RIDGE,.14],[-half,EAVE,.14]],c.wall,3);
  rake(f,half+.25,EAVE-.42,RIDGE-.22,.5,.95,c.trim,.75);
  for(const s of [-1,1]){
    const u=s*(half-.35);
    f.block(u,1.5,0,10.9,.6,c.wall,.9,3);
    f.block(u,1.3,10.9,5.2,.5,c.wall,.9,3);
    f.block(u,1.7,10.7,.4,.72,c.pale,1);
    f.block(u,1.05,16.1,2.7,.42,c.trim,1.05);
    f.block(u,1.35,18.5,.34,.56,c.pale,1.32);
    const p=f.P(u,0,-.1);
    cyl(g,p[0],p[2],.66,.04,18.95,22.6,c.trim,4);
  }
  const top=f.P(0,0,.1);
  f.block(0,.62,RIDGE+.6,.5,.42,c.pale,.62);
  cyl(g,top[0],top[2],.17,.17,RIDGE+1.1,RIDGE+1.9,c.trim,6);
  f.block(0,.95,RIDGE+1.75,.62,.32,c.trim,.44);
  f.block(0,2*half,3.1,.36,.36,c.trim,.24);
  f.block(0,2*half,10.55,.36,.34,c.trim,.22);
}

export function oldSouthMass({facade},{lin,cyl,g,dome}){
  const face=faces(facade);
  const c={wall:lin('#8a7a6a'),trim:lin('#7d5140'),pale:lin('#cdb593')};
  const slate=lin('#474b51'),band=lin('#8f4a3a'),dark=lin('#1c1a1c'),glass=lin('#2b343d');
  const green=lin('#7fb39b'),deep=lin('#5d917c'),red=lin('#7b3a33'),stone=c.pale;
  const roof=(p,q,u,lo,hi,side)=>{
    const k=(RIDGE-EAVE)/HALF,reach=HALF+.35,l=Math.hypot(1,k);
    const pt=(t,h)=>{const w=side*(1-h)*reach;return u?at(t,w):at(w,t);};
    const v=(t,h)=>{const r=pt(t,h);return [r[0],.15+RIDGE-(1-h)*reach*k,r[1]];};
    const o=u?SOUTH:EAST,n=[side*o[0]*k/l,1/l,side*o[1]*k/l],quad=(a,b,h0,h1,col)=>g.poly([v(a,h0),v(b,h0),v(b,h1),v(a,h1)],col,SLATE,n);
    quad(p,q,0,lo,slate);quad(p,q,lo,lo+.13,band);
    const count=Math.max(1,Math.round((q-p)/1.5)),s=(q-p)/count,a=lo+.13;
    for(let j=0;j<count;j++){
      const x=p+j*s;
      g.poly([v(x,a),v(x+s,a),v(x+s/2,hi)],band,SLATE,n);
      g.poly([v(x,a),v(x+s/2,hi),v(x,hi)],slate,SLATE,n);
      g.poly([v(x+s,a),v(x+s,hi),v(x+s/2,hi)],slate,SLATE,n);
    }
    quad(p,q,hi,1,slate);
  };
  for(const s of [-1,1]){roof(-25,13.9,true,.5,.74,s);roof(-13.4,13.6,false,.5,.74,s);}

  const east=face(13.92,0,EAST),south=face(0,13.68,SOUTH),north=face(0,-13.45,NORTH);
  gableFront(east,cyl,g,c);gableFront(south,cyl,g,c);gableFront(north,cyl,g,c);

  light(east,0,4.7,11.6,6.3,.2,c.wall);
  order(east,0,11.2,3.5,.95,.36,c.trim,c.pale,.24,1.4,10);
  for(let j=-2;j<=2;j++){
    light(east,j*1.16,5.1,10.2,.98,.24,glass,1.2);
    order(east,j*1.16,10.2,.49,.14,.34,c.pale,c.pale,.12,1.2,3);
  }
  for(let j=-3;j<=2;j++)east.block((j+.5)*1.16,.17,5,5.3,.42,c.pale,.22);
  east.block(0,6.4,4.7,.34,.44,c.trim,.32);
  east.roseWindow(0,13.35,1.75,.26);
  for(const s of [-1,1]){
    light(east,s*5.7,5.7,8,.85,.2,glass);
    order(east,s*5.7,8,.43,.4,.36,c.trim,c.pale,.2,1.4,4);
    east.block(s*5.7,1.5,5.4,.3,.36,c.pale,.22);
    east.roseWindow(s*5.4,13.1,.42,.2);
  }

  light(south,0,11.1,11.9,7.4,.2,c.wall);
  order(south,0,11.9,3.85,1,.36,c.trim,c.pale,.24,1.4,10);
  south.roseWindow(0,15,1.55,.26);
  for(let j=-2;j<=2;j++){
    const u=j*1.5;
    light(south,u,7.4,11.1,1.12,.24,glass);
    order(south,u,11.1,.56,.3,.36,c.trim,c.pale,.2,1.4,4);
    south.block(u,1.42,7.1,.3,.42,c.pale,.3);
  }
  for(let j=-3;j<=2;j++)south.block((j+.5)*1.5,.2,7.4,3.7,.4,c.pale,.2);
  south.block(0,18,6.7,.3,.34,c.trim,.22);
  for(const u of [-6.2,-2.5,1.2,4.9]){
    light(south,u,3.6,4.5,1.5,.2,glass);
    order(south,u,4.5,.75,.42,.36,c.trim,c.pale,.2,1.4,5);
    south.block(u,2.1,3.45,.26,.4,c.pale,.26);
  }

  for(const [x,y,h] of [[-4.6,5.2,9.6],[0,5.2,11.2],[4.6,5.2,9.6]]){
    light(north,x,y,h,1.7,.2,glass);
    order(north,x,h,.85,.38,.34,c.trim,c.pale,.18,1.4,4);
  }

  for(const f of [face(11.5,9.12,SOUTH),face(9.27,11.35,EAST)]){
    light(f,0,10.6,12.2,1,.1,glass);
    order(f,0,12.2,.5,.46,.24,c.trim,c.pale,.16,1.4,5);
    f.block(0,1.5,10.4,.28,.26,c.pale,.2);
    f.block(0,4.3,EAVE,.5,.34,dark,.18);
    f.block(0,4.3,EAVE-.4,.4,.24,c.trim,.2);
  }

  const door=face(13.95,13.6,EAST),side=face(11.6,18.2,SOUTH),west=face(9.28,15.95,WEST);
  for(const u of [-2.3,2.3])archWall(door,u,4.6,2.9,3.5,6.5,c.wall,[c.trim,c.pale]);
  archWall(side,0,4.7,3.1,3.6,6.5,c.wall,[c.trim,c.pale]);
  archWall(west,0,4.5,2.9,3.5,6.5,c.wall,[c.trim,c.pale]);
  const cap=(f,u,half,top,len)=>{
    f.poly([[u-half,6.5,0],[u+half,6.5,0],[u,top,0]],c.wall,3);
    for(const s of [-1,1]){
      const l=Math.hypot(half,top-6.5),n=f.dir(s*(top-6.5)/l,half/l);
      f.poly([[u+s*(half+.12),6.5,.3],[u,top+.12,.3],[u,top+.12,-len],[u+s*(half+.12),6.5,-len]],deep,0,n);
      f.poly([[u+s*(half+.12),6.42,.32],[u,top+.04,.32],[u,top+.42,.32],[u+s*(half+.12),6.8,.32]],c.trim);
      f.poly([[u+s*(half+.12),6.8,.32],[u,top+.42,.32],[u,top+.42,-.1],[u+s*(half+.12),6.8,-.1]],c.trim,0,n);
    }
    f.roseWindow(u,7.8,.62,.08);
    const p=f.P(u,0,.1);
    cyl(g,p[0],p[2],.16,.03,top+.5,top+1.4,c.trim,5);
  };
  cap(door,-2.3,2.3,10,4.6);cap(door,2.3,2.3,10,4.6);cap(side,0,2.36,10.4,9);
  const floor=[at(9.2,9),at(14.4,9),at(14.4,18.6),at(9.2,18.6)];
  g.poly(floor.map(p=>[p[0],.21,p[1]]),stone,0,[0,1,0]);
  g.poly(floor.map(p=>[p[0],6.5,p[1]]),dark,0,[0,-1,0]);
  for(const [f,w,d] of [[door,9.6,.45],[side,5.2,.4]])f.block(0,w,0,.07,d,stone,.6);
  const inner=face(9.3,13.6,EAST),end=face(11.6,9.2,SOUTH);
  inner.portal(0,.2,4.6,2.3,.06,c.trim,c.pale,.2,true);
  end.block(0,4.4,.2,1.1,.2,c.trim,.2);

  const [x,z]=at(0,0);
  for(const [nx,nz] of [EAST,SOUTH,NORTH,WEST]){
    const f=facade(x+nx*3.3,z+nz*3.3,nx,nz);
    f.dir=(u,y)=>[nz*u,y,-nx*u];
    f.block(0,6.9,19.5,3.1,.05,slate,.1);
    f.poly([[-3.3,22.4,0],[3.3,22.4,0],[3.3,27.4,0],[-3.3,27.4,0]],red);
    f.block(0,7,22.3,.42,.26,green,.3);
    for(let j=-1;j<=1;j++){
      light(f,j*2.05,23,25,1.42,.06,dark);
      order(f,j*2.05,25,.71,.17,.2,green,green,.16,1.4,5);
      for(const s of [-1,1])f.block(j*2.05+s*.86,.2,22.7,2.5,.22,green,.24);
      f.poly([[j*2.05-1.02,26.4,.12],[j*2.05+1.02,26.4,.12],[j*2.05,28.5,.12]],red);
      for(const s of [-1,1]){
        const n=f.dir(s*.9,.44);
        f.poly([[j*2.05+s*1.02,26.4,.3],[j*2.05,28.5,.3],[j*2.05,28.9,.3],[j*2.05+s*1.02,26.8,.3]],green);
        f.poly([[j*2.05+s*1.02,26.8,.3],[j*2.05,28.9,.3],[j*2.05,28.9,-.6],[j*2.05+s*1.02,26.8,-.6]],green,0,n);
      }
    }
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    const p=at(a*3.4,b*3.4);
    cyl(g,p[0],p[1],.5,.42,19.5,29.2,green,8);
    cyl(g,p[0],p[1],.6,.6,29.2,29.5,deep,8);
    cyl(g,p[0],p[1],.46,.03,29.5,32.8,green,8);
  }
  dome(g,x,z,3.75,3.75,EAST,27.2,5.6,green,0,24,8);
  for(let j=0;j<16;j++){
    const t=j*PI/8+.1;
    for(let k=0;k<6;k++){
      const p0=k*PI/14,p1=(k+1)*PI/14,q=(ph,w)=>[x+Math.cos(t+w)*3.82*Math.cos(ph),27.2+5.68*Math.sin(ph),z+Math.sin(t+w)*3.82*Math.cos(ph)];
      g.poly([q(p0,-.022),q(p0,.022),q(p1,.022),q(p1,-.022)],deep,0,[Math.cos(t)*Math.cos(p0),Math.sin(p0)+.1,Math.sin(t)*Math.cos(p0)]);
    }
  }
  cyl(g,x,z,1.25,1.35,32.2,33.3,deep,12);
  for(let j=0;j<8;j++){const t=j*PI/4;cyl(g,x+Math.cos(t)*1.25,z+Math.sin(t)*1.25,.17,.02,33.2,34.5,green,5);}
  cyl(g,x,z,1.05,.12,33.3,36,green,8);
  cyl(g,x,z,.11,.03,36,38.2,deep,5);
}

export function oldSouthTrim({facade},{lin}){
  const face=faces(facade),trim=lin('#7d5140'),pale=lin('#cdb593'),dark=lin('#2a2320'),wall=lin('#8a7a6a');
  for(const f of [face(13.92,0,EAST),face(0,13.68,SOUTH)]){
    const n=16,h=RIDGE-EAVE;
    for(const s of [-1,1])for(let j=1;j<n;j++){
      const t=j/n,u=s*(HALF+.1)*(1-t),y=EAVE+h*t;
      f.block(u,.26,y+.17,.26,.52,dark,.03);
    }
    const teeth=(u0,u1)=>{
      const m=Math.round((u1-u0)/.72),w=(u1-u0)/m;
      f.poly([[u0,9.1,.17],[u1,9.1,.17],[u1,10.5,.17],[u0,10.5,.17]],pale);
      for(let j=0;j<m;j++)f.poly([[u0+j*w,9.1,.2],[u0+(j+1)*w,9.1,.2],[u0+(j+.5)*w,10.5,.2]],trim);
      f.block((u0+u1)/2,u1-u0,8.85,.25,.28,trim,.14);
    };
    teeth(-8.2,-4.5);teeth(4.5,8.2);
    for(const s of [-1,1]){
      for(const y of [2.2,5.4,8.2,13,15.2])f.block(s*(HALF-.35),1.62,y,.24,.68,pale,.86);
      for(let j=0;j<22;j++)f.block(s*(HALF-.35),j%2?1.56:1.62,.3+j*.48,.2,.635,trim,.8);
    }
    for(let j=-9;j<9;j++)f.block((j+.5)*.98,.3,10.2,.35,.42,j%2?pale:trim,.26);
    f.block(0,2*HALF,0,.7,.55,wall,.42,3);
  }
  for(const [f,us] of [[face(13.95,13.6,EAST),[-4.35,0,4.35]],[face(11.6,18.2,SOUTH),[-2.1,2.1]]])for(const u of us){
    for(const y of [.5,1.3,2.1,2.9])f.block(u,.9,y,.26,.12,y>1&&y<2?trim:pale,.16);
    f.block(u,1.1,0,.45,.24,pale,.3);
  }
}

export const OLD_SOUTH_PORCH='way/815753667';

export function oldSouthPiers(){
  return [[13.55,17.8,.45],[13.55,13.6,.85],[13.55,9.45,.45],[9.65,17.8,.45]].map(([a,b,h])=>
    [[-.4,-h],[.4,-h],[.4,h],[-.4,h]].map(([p,q])=>at(a+p,b+q)));
}
