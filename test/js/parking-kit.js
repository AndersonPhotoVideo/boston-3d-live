import { Form as Base, CELL, cell } from './street-furniture.js';

class Form extends Base {
  v(p,n,paint,uv,shade) {
    const [x,y,w,h]=CELL.wear,t=(Math.abs(n[0])>Math.abs(n[2])?p[2]:p[0]);
    return super.v(p,n,paint,uv||[x+w*Math.min(.97,Math.max(.03,.5+t*.34)),y+h*Math.min(.97,Math.max(.03,.97-p[1]*(p[1]>1.6?.12:.34)))],shade);
  }
}

const CONCRETE={c:'#a7a59c',r:.93,m:0},BRONZE={c:'#2c2926',r:.5,m:.45},STEEL={c:'#8f9394',r:.42,m:.6},LENS={c:'#d9dcd8',r:.25,m:0},LID={c:'#16181a',r:.55,m:0},SHADOW={c:'#08090a',r:.95,m:0},RUBBER={c:'#121314',r:.8,m:0},YELLOW={c:'#d9a514',r:.5,m:.05},WHITE={c:'#ffffff',r:.5,m:0},BLUE={c:'#1d5fa8',r:.42,m:.1},WOOD={c:'#a98558',r:.9,m:0},GREY={c:'#8b7f70',r:.92,m:0},SLAT={c:'#24472f',r:.6,m:0};
const COATS=[{c:'#2c5a3a',r:.55,m:.15},{c:'#24508a',r:.52,m:.15},{c:'#7d2a20',r:.58,m:.15},{c:'#56584f',r:.6,m:.15}];

function stop(T) {
  const f=new Form(T),w=.915,a=[[.085,0],[.085,.045],[.055,.125],[-.055,.125],[-.085,.045],[-.085,0]];
  for(let i=0;i<5;i++) {const [z0,y0]=a[i],[z1,y1]=a[i+1];f.quad([[-w,y0,z0],[w,y0,z0],[w,y1,z1],[-w,y1,z1]],CONCRETE,{shade:i===0||i===4?[.55,.55,.9,.9]:[1,1,1,1]});}
  for(const e of [-1,1]) for(const [p,q] of [[a[0],a[1]],[a[1],a[2]]]) {
    const P=[[e*w,p[1],p[0]],[e*w,p[1],-p[0]],[e*w,q[1],-q[0]],[e*w,q[1],q[0]]];f.quad(e>0?P:P.reverse(),CONCRETE,{shade:[.8,.8,.95,.95]});
  }
  for(const x of [-.6,.6]) f.quad([[x-.022,.1265,.022],[x+.022,.1265,.022],[x+.022,.1265,-.022],[x-.022,.1265,-.022]],SHADOW);
  return f.geometry();
}
function lamp(T,two) {
  const f=new Form(T);
  f.lathe([[.31,0],[.30,.72],[.27,.76],[0,.765]],14,CONCRETE);
  f.box(.27,.02,.27,0,.775,0,STEEL);
  f.box(.19,.16,.19,0,.86,0,BRONZE,{skip:'d'});
  f.lathe([[.085,.78],[.062,7.5],[0,7.52]],8,BRONZE,{flat:true,turn:Math.PI/8});
  for(const e of two?[1,-1]:[1]) {
    f.box(.05,.06,.62,0,7.36,e*.34,BRONZE);
    f.box(.38,.10,.64,0,7.37,e*.92,BRONZE,{skip:'d'});
    f.quad([[-.19,7.319,e*.92-.32],[.19,7.319,e*.92-.32],[.19,7.319,e*.92+.32],[-.19,7.319,e*.92+.32]],BRONZE);
    f.quad([[-.14,7.314,e*.92-.25],[.14,7.314,e*.92-.25],[.14,7.314,e*.92+.25],[-.14,7.314,e*.92+.25]],LENS);
  }
  return f.geometry();
}
function dumpster(T,coat) {
  const f=new Form(T),W=.915,dark={...coat,c:coat.c};
  const front=(y)=>.50+.11*(y-.14)/1.0,body=[[.14,.5,-.58],[1.14,.61,-.61]];
  const P=(x,y)=>[x,y,front(y)];
  f.quad([P(-W,.14),P(W,.14),P(W,1.14),P(-W,1.14)],coat,{shade:[.62,.62,1,1]});
  f.quad([[W,.14,-.60],[-W,.14,-.60],[-W,1.38,-.60],[W,1.38,-.60]],coat,{shade:[.55,.55,.9,.9]});
  for(const e of [-1,1]) {
    const S=[[e*W,.14,front(.14)],[e*W,.14,-.60],[e*W,1.38,-.60],[e*W,1.14,front(1.14)]];f.quad(e>0?S:S.reverse(),coat,{shade:e>0?[.62,.62,1,1]:[1,1,.62,.62]});
    f.box(.10,.17,.86,e*(W+.05),.80,0,coat);f.box(.012,.10,.80,e*(W+.102),.80,0,SHADOW);
    for(const z of [-.36,.33]) f.box(.045,1.0,.06,e*(W+.02),.66,z,dark);
  }
  for(const x of [-.60,-.2,.2,.60]) for(const [y0,y1] of [[.2,1.08]]) f.quad([[x-.035,y0,front(y0)+.032],[x+.035,y0,front(y0)+.032],[x+.035,y1,front(y1)+.032],[x-.035,y1,front(y1)+.032]],coat),f.quad([[x+.035,y0,front(y0)+.032],[x+.035,y0,front(y0)],[x+.035,y1,front(y1)],[x+.035,y1,front(y1)+.032]],coat,{shade:[.6,.6,.8,.8]}),f.quad([[x-.035,y0,front(y0)],[x-.035,y0,front(y0)+.032],[x-.035,y1,front(y1)+.032],[x-.035,y1,front(y1)]],coat,{shade:[.6,.6,.8,.8]});
  f.box(W*2+.07,.07,.07,0,1.14,front(1.14)+.005,coat);f.box(W*2+.06,.06,.07,0,1.38,-.60,coat);
  for(const e of [-1,1]) {
    const x0=e<0?-W+.01:.012,x1=e<0?-.012:W-.01,a=[x0,1.185,.69],b=[x1,1.185,.69],c=[x1,1.425,-.60],d=[x0,1.425,-.60],low=q=>[q[0],q[1]-.035,q[2]];
    f.quad([a,b,c,d],LID);f.quad([low(a),low(b),b,a],LID);f.quad([low(b),low(c),c,b],LID);f.quad([low(d),low(a),a,d],LID);
    for(const t of [.25,.5,.75]) {const x=x0+(x1-x0)*t;f.quad([[x-.03,1.20,.66],[x+.03,1.20,.66],[x+.03,1.443,-.56],[x-.03,1.443,-.56]],LID);}
    f.box(.14,.02,.05,(x0+x1)/2,1.175,.705,LID);
  }
  f.quad([[-W,.14,-.6],[W,.14,-.6],[W,.14,.5],[-W,.14,.5]],SHADOW);
  for(const x of [-.74,.74]) for(const z of [-.44,.38]) {f.lathe([[0,-.03],[.07,-.03],[.07,.03],[0,.03]],8,RUBBER,{at:[x,.07,z],axis:'x'});f.box(.07,.08,.11,x,.12,z,STEEL);}
  f.quad([[-.30,.62,front(.62)+.036],[.30,.62,front(.62)+.036],[.30,.80,front(.80)+.036],[-.30,.80,front(.80)+.036]],{...WHITE,c:'#d8d8d0'});
  return f.geometry();
}
function fence(T) {
  const f=new Form(T),w=1.24,d=1.02,h=1.85,post=(x,z)=>f.lathe([[.032,0],[.032,h+.06],[0,h+.085]],7,STEEL,{at:[x,0,z]});
  for(const x of [-w,w]) for(const z of [-d,d]) post(x,z);
  post(0,-d);
  const run=(a,b)=>{
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=Math.round(L/.105),at=(s,y)=>[a[0]+u[0]*s,y,a[1]+u[1]*s];
    for(let i=0;i<n;i++) {const s=L*(i+.06)/n,e=L*(i+.94)/n,t=.82+.36*((i*7)%5)/5,q=[at(s,.09),at(e,.09),at(e,h-.04),at(s,h-.04)];f.quad(q,SLAT,{shade:[t*.6,t*.6,t,t]});f.quad([...q].reverse(),SLAT,{shade:[t,t,t*.6,t*.6]});}
    const m=at(L/2,0),x=Math.abs(u[0])>.5;
    for(const y of [.07,h]) f.box(x?L:.03,.035,x?.03:L,m[0],y,m[2],STEEL);
  };
  run([-w,-d],[w,-d]);run([-w,d],[-w,-d]);run([w,-d],[w,d]);
  return f.geometry();
}
function pallets(T) {
  const f=new Form(T);
  for(let k=0;k<5;k++) {
    const y=k*.145,x=((k*37)%7-3)*.012,z=((k*53)%5-2)*.014,c=k%2?WOOD:GREY;
    for(const e of [-.45,0,.45]) f.box(.09,.10,1.0,x+e,y+.055,z,c,{skip:'d'});
    for(let i=0;i<(k===4?6:3);i++) {const q=k===4?-.43+i*.172:-.43+i*.43;f.box(1.0,.02,.105,x,y+.115,z+q,c);}
  }
  return f.geometry();
}
function island(T) {
  const f=new Form(T),w=1.1,d=1.35,r=.16,h=.15,ring=(q,y)=>{const o=[];for(const [x,z,a] of [[w-r,d-r,0],[-w+r,d-r,1],[-w+r,-d+r,2],[w-r,-d+r,3]])for(let i=0;i<4;i++){const t=(a+i/3)*Math.PI/2;o.push([x+Math.cos(t)*(r-q),y,z+Math.sin(t)*(r-q)]);}return o;};
  const A=ring(0,0),B=ring(.02,h-.02),C=ring(.045,h),n=A.length;
  for(let i=0;i<n;i++){const e=(i+1)%n;f.quad([A[e],A[i],B[i],B[e]],CONCRETE,{shade:[.6,.6,.9,.9]});f.quad([B[e],B[i],C[i],C[e]],CONCRETE);}
  const mid=f.v([0,h,0],[0,1,0],CONCRETE);C.forEach((p,i)=>f.tri(mid,f.v(C[(i+1)%n],[0,1,0],CONCRETE),f.v(p,[0,1,0],CONCRETE)));
  for(const x of [-.86,.86]) f.lathe([[.085,h],[.085,1.06],[.06,1.11],[0,1.125]],12,YELLOW,{at:[x,0,1.05]});
  const X=-.72,Z=-.55;
  f.box(.06,2.75,.06,X,1.37,Z,STEEL);
  f.box(.66,1.0,.025,X,2.28,Z+.045,BLUE);
  f.quad([[X-.27,2.2,Z+.0595],[X+.27,2.2,Z+.0595],[X+.27,2.74,Z+.0595],[X-.27,2.74,Z+.0595]],WHITE,{uv:cell('park',.05,.05,.95,.95)});
  f.quad([[X-.31,2.05,Z+.0595],[X+.31,2.05,Z+.0595],[X+.31,2.147,Z+.0595],[X-.31,2.147,Z+.0595]],WHITE,{uv:cell('lot')});
  f.quad([[X-.31,1.84,Z+.0595],[X+.31,1.84,Z+.0595],[X+.31,1.937,Z+.0595],[X-.31,1.937,Z+.0595]],WHITE,{uv:cell('fee')});
  return f.geometry();
}
export const HEADS={1:[[.92,7.3]],2:[[.92,7.3],[-.92,7.3]]};
export function parkingKit(T) {
  const made={};
  const make={stop:()=>stop(T),lamp1:()=>lamp(T,false),lamp2:()=>lamp(T,true),fence:()=>fence(T),pallets:()=>pallets(T),island:()=>island(T),...Object.fromEntries(COATS.map((c,i)=>['dump'+i,()=>dumpster(T,c)]))};
  const part=name=>made[name]??=make[name]();
  const size={position:3,normal:3,uv:2,color:3,aFinish:2,aPart:2};
  return function build(list) {
    let n=0,m=0;
    for(const p of list){const g=part(p.name);n+=g.attributes.position.count;m+=g.index.count;}
    const out=new T.BufferGeometry(),a={},index=new Uint32Array(m);
    for(const k in size)a[k]=new Float32Array(n*size[k]);
    let v=0,i=0;
    for(const {name,x,y,z,rot} of list) {
      const g=part(name),s=Math.sin(rot),c=Math.cos(rot),P=g.attributes.position.array,N=g.attributes.normal.array,count=P.length/3;
      for(const k of ['uv','color','aFinish','aPart'])a[k].set(g.attributes[k].array,v*size[k]);
      for(let j=0;j<count;j++) {
        const q=j*3,o=(v+j)*3;
        a.position[o]=P[q]*c+P[q+2]*s+x;a.position[o+1]=P[q+1]+y;a.position[o+2]=P[q+2]*c-P[q]*s+z;
        a.normal[o]=N[q]*c+N[q+2]*s;a.normal[o+1]=N[q+1];a.normal[o+2]=N[q+2]*c-N[q]*s;
      }
      const I=g.index.array;for(let j=0;j<I.length;j++)index[i+j]=I[j]+v;
      v+=count;i+=I.length;
    }
    for(const k in size)out.setAttribute(k,new T.BufferAttribute(a[k],size[k]));
    out.setIndex(new T.BufferAttribute(index,1));out.computeBoundingSphere();
    return out;
  };
}
