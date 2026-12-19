// Architectural details in wall-local metres. The wall origin is its midpoint
// at pavement level. +u runs to the viewer's right, +d faces the plaza.
export function sculpt({g,lin,cyl,THREE,extra,landmarks,crossing,replaced}){
  const rose=lin('#a77d6c'), red=lin('#673c31'), pale=lin('#cfb190'), limestone=lin('#c0b1a2');
  const dark=lin('#211b1b'), bronze=lin('#514137'), glass=lin('#293642'), copper=lin('#435954');
  const pi=Math.PI;
  function facade(x,z,nx,nz){
    const l=Math.hypot(nx,nz);nx/=l;nz/=l;
    const P=(u,y,d=0)=>[x+nz*u+nx*d,.15+y,z-nx*u+nz*d];
    const N=[nx,0,nz];
    function poly(points,c,k=0,n=N){
      g.poly(points.map(p=>P(...p)),c,k,n);
    }
    function block(u,w,y,h,d,c,depth=.2,k=0){
      const a=u-w/2,b=u+w/2,t=y+h,r=d-depth;
      poly([[a,y,d],[b,y,d],[b,t,d],[a,t,d]],c,k);
      if(depth<=0)return;
      poly([[a,t,r],[b,t,r],[b,t,d],[a,t,d]],c,k,[0,1,0]);
      poly([[a,y,r],[b,y,r],[b,y,d],[a,y,d]],c,k,[0,-1,0]);
      for(const j of [-1,1]){
        const m=u+j*w/2;
        poly([[m,y,d],[m,y,r],[m,t,r],[m,t,d]],c,k,[nz*j,0,-nx*j]);
      }
    }
    function column(u,y,h,r,d,c,trim=c){
      const p=P(u,y,d);
      const lathe=(a,b,r0,r1,col)=>cyl(g,p[0],p[2],r*r0,r*r1,p[1]+a,p[1]+b,col,10);
      lathe(0,r*.5,1.47,1.47,trim);
      lathe(r*.5,r*.85,1.37,1,c);
      lathe(r*.85,h-r*1.25,1,.84,c);
      lathe(h-r*1.25,h-r,.99,.99,trim);
      lathe(h-r,h-r*.33,.91,1.42,c);
      block(u,3*r,y+h-r*.33,r*.33,d+1.49*r,trim,2.98*r);
    }
    function ring(u,y,r,w,d,c,full=false,alt=null,depth=.17){
      const count=full?32:16;
      const q=(a,radius,face)=>[u+Math.cos(a)*radius,y+Math.sin(a)*radius,face];
      for(let j=0;j<count;j++){
        const a=j*pi/16,b=(j+1)*pi/16;
        const color=alt&&j%2?alt:c;
        poly([q(a,r,d),q(a,r+w,d),q(b,r+w,d),q(b,r,d)],color);
        const mid=(a+b)*.5;
        for(const side of [-1,1]){
          const radius=side===1?r+w:r;
          poly([q(a,radius,d-depth),q(a,radius,d),q(b,radius,d),q(b,radius,d-depth)],color,0,
            [side*nz*Math.cos(mid),side*Math.sin(mid),-side*nx*Math.cos(mid)]);
        }
      }
    }
    function portal(u,y,top,w,d,c,trim,thick=.26,entry=false){
      const r=w*.5,spring=top-r;
      block(u,w,y,spring-y,d,dark,0);
      const fan=[[u,spring,d]];
      for(let j=0;j<=16;j++)fan.push([u+r*Math.cos(j*pi/16),spring+r*Math.sin(j*pi/16),d]);
      poly(fan,dark);
      if(!entry){
        const panes=w>2.5?4:2;
        for(let i=0;i<panes;i++){
          const v=(i+.5)/panes-.5,dy=Math.sqrt(1-4*v*v)*r;
          block(u+v*w,w/panes-.075,y+.08,spring-y+dy-.23,d+.025,i%2?glass:lin('#30373a'),0);
        }
        for(let j=y+.9;j<spring;j+=1.03)block(u,w,j,.068,d+.054,bronze,0);
      }else{
        // Deep-panelled oak doors and bronze frame with recessed panels.
        for(let j=-1;j<=1;j++){
          const v=u+j*w*.25;
          block(v,w*.23,y,spring-y-.1,d+.04,lin('#331e17'),0);
          for(let k=0;k<3;k++){
            const h=(spring-y-.27)/3;
            block(v,w*.171,y+.08+k*h,h-.1,d+.081,lin('#190f0c'),.046);
            block(v,w*.144,y+.149+k*h,h-.24,d+.11,lin('#40261b'),.036);
          }
          block(v+w*.077,.066,y+.98,.41,d+.18,pale,.094);
        }
        for(let j=1;j<12;j++){
          const t=j*pi/12;
          poly([[u,spring,d+.07],[u+r*Math.cos(t),spring+r*Math.sin(t),d+.07],[u+r*Math.cos(t+.024),spring+r*Math.sin(t+.024),d+.07]],bronze);
        }
        block(u,w,.14+spring,.13,d+.1,bronze);
      }
      for(const i of [-1,1]){
        const a=u+i*(r+thick*.5);
        block(a,thick,y,spring-y,d+thick,c,thick+.13,3);
        block(a,thick*1.75,spring-thick*.6,thick*.75,d+thick+.13,trim,thick+.25);
      }
      ring(u,spring,r,thick,d+thick,c,false,trim,thick+.08);
      ring(u,spring,r+thick,.09,d+thick+.07,c);
      block(u,w+thick*2+.2,y-.12,.16,d+thick+.05,c,thick+.18);
    }
    function gable(u,w,y,h,d,c,edging){
      const a=u-w/2,b=u+w/2;
      poly([[a,y,d],[b,y,d],[u,y+h,d]],c,15);
      for(const end of [a,b]){
        poly([[end,y,d+.17],[u,y+h,d+.17],[u,y+h+.32,d+.17],[end,y+.32,d+.17]],edging);
        poly([[end,y+.32,d+.17],[u,y+h+.32,d+.17],[u,y+h+.32,d-.34],[end,y+.32,d-.34]],edging,0,[0,1,0]);
      }
    }
    function roseWindow(u,y,r,d){
      const fan=[[u,y,d]];
      for(let j=0;j<=32;j++)fan.push([u+r*Math.cos(j*pi/16),y+r*Math.sin(j*pi/16),d]);
      poly(fan,dark);
      ring(u,y,r,.21,d+.12,red,true,pale);
      ring(u,y,.37*r,.09,d+.15,rose,true);
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        const point=(t,R)=>[u+Math.sin(t)*R,y+Math.cos(t)*R,d+.08];
        poly([point(a-.09,r*.36),point(a-.04,r),point(a+.04,r),point(a+.09,r*.36)],rose);
      }
    }
    function sign(str,u,y,w,h,d,bg,fg){
      const cv=document.createElement('canvas');cv.width=1024;cv.height=128;
      const ctx=cv.getContext('2d');
      ctx.fillStyle=bg;ctx.fillRect(0,0,1024,128);ctx.fillStyle=fg;ctx.font='bold 105px Arial';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,512,69,990);
      const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
      const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
      pane.position.set(...P(u,y,d));pane.rotation.y=Math.atan2(nx,nz);extra.push(pane);
    }
    return {P,poly,block,column,ring,portal,gable,roseWindow,sign};
  }

  // The 1890s west porch sits forward of the nave. Groups of coupled shafts
  // support three nested round arches with lower roofs on the flanks.
  function trinity(){
    const {block,column,portal,ring,gable}=facade(158.06,83.46,-1,.1005);
    for(let i=0;i<6;i++)block(0,29-i*.25,i*.155,.16,8.2-i*.37,rose,4,3);
    // Open the porch through the front plane. The oak doors are set back
    // behind vaulted soffits. Keep solid returns outside the three openings.
    const porch=facade(158.06,83.46,-1,.1005);
    block(0,28.4,.9,9.3,3.39,rose,3.46,15);
    for(const side of [-1,1]){
      block(side*13.4425,1.515,.9,9.3,5.25,rose,1.88,15);
      block(side*5.8975,6.195,.9,9.3,5.25,rose,1.88,15);
    }
    for(const i of [-1,0,1]){
      const u=i*10.84,w=i?3.69:5.6,r=w/2,spring=5.16;
      portal(u,.93,spring+r,w,3.45,red,rose,.27,true);
      const edge=t=>[u+r*Math.cos(t),spring+r*Math.sin(t),5.25];
      for(let j=0;j<24;j++){
        const a=edge(j*pi/24),b=edge((j+1)*pi/24);
        porch.poly([b,a,[a[0],10.2,5.25],[b[0],10.2,5.25]],rose,15);
      }
      ring(u,spring,r,.49,5.56,red,false,rose,2.16);
      for(const side of [-1,1]){
        block(u+side*(r+.16),.32,.93,spring-.93,5.58,red,2.17,3);
        for(let j=0;j<3;j++)column(u+side*(r-.16),.95,4.19,.136,3.94+j*.54,red,pale);
      }
      ring(u,spring,r+.48,.18,6.02,pale);
      ring(u,spring,r+.68,.34,6.15,red,false,rose);
      gable(u,i?7.35:10.6,i?7.35:8.15,i?2.78:3.45,5.81,rose,red);
      for(const side of [-1,1])for(let j=0;j<3;j++){
        column(u+side*(r+.15+j*.39),.95,4.24,.185,5.58+.18*j,j===1?red:rose,pale);
      }
    }
    for(const s of [-1,1]){
      block(6.22*s,3.72,1,6.9,5.9,red,.79,3);
      for(let j=-1;j<=1;j++){
        column(6.22*s+j*.89,.96,4.2,.27,6.06,rose,pale);
        portal(6.22*s+j*.89,5.64,7.21,.55,6,rose,pale,.09);
      }
      block(6.22*s,4.15,7.74,.34,6.36,rose,1.2);
    }
    block(0,28.56,9.78,.43,5.56,red,5.66);
    block(0,28.47,10.2,.57,5.33,rose,5.6,15);
    block(0,28.65,10.74,.19,5.48,pale,5.6);
    // West windows, alternating stone diaper band and bracketed eaves.
    block(0,28.3,10.94,10.46,.28,rose,.58,15);
    for(let j=-2;j<=2;j++)portal(j*2.91,11.92,19.56,2.14,.38,red,rose,.29);
    for(let j=-3;j<=3;j++)column((j+.5)*2.91,11.81,6.84,.22,.74,rose,pale);
    for(const s of [-1,1]){
      for(const j of [-1,1])portal(s*11+j*1.38,13.9,19.58,1.74,.4,red,rose,.34);
      const u=s*11.02;
      block(u,6.52,20.6,4.95,.24,rose,.6,15);
      for(let j=-1;j<=1;j++)portal(u+j*1.7,21.95,25.04,1.05,.31,red,rose,.24);
      block(u,7,25.34,.39,.6,red,.9);
      for(const a of [-1,1])column(u+a*2.94,21.58,4.23,.32,.35,red,pale);
      gable(u,3.3,24.96,1.86,.38,rose,red);
    }
    for(let j=0;j<46;j++){
      const u=(j-22.5)*.608;
      block(u,.38,20.92,.51,.71,red,.48);
      for(let k=0;k<2;k++)block(u,.59,19.9+k*.46,.46,.34,(j+k)%2?rose:red,.1);
    }
    block(0,29,21.36,.39,.93,red,1.16);
    block(0,29.4,21.74,.16,1,pale,1.24);
    // The west wall has a low parapet. The high round opening belongs
    // to the crossing tower well behind it (HABS west elevation).
    gable(0,15.78,21.78,4.36,.23,rose,red);
    for(let k=-5;k<=5;k++){
      const h=3.24-Math.abs(k)*.56;
      block(k*1.06,1,22,h,.32,red,.18);
      block(k*1.06,.74,22.13,h-.23,.38,rose,.16,15);
    }
    gable(0,5.5,21.91,2.65,.76,rose,red);
    // Corbel table, horizontal mouldings and recessed stone roundels.
    for(let i=-13;i<=13;i++){
      const u=i*.98;
      block(u,.72,10.96,.28,5.55,red,.44);
      block(u,.42,10.67,.31,5.59,rose,.35);
      block(u,.64,10.57,.16,5.62,pale,.28);
    }
    for(const s of [-1,1]){
      for(const y of [11.38,13.02,19.69,25.42]){
        block(s*11.02,6.42,y,.14,.56,red,.37);
      }
      for(let j=0;j<7;j++)block(s*14.05,.71,11.52+j*1.38,.61,.49,red,.45,15);
      for(let j=0;j<5;j++)ring(6.22*s+(j-2)*.61,5.44,.14,.095,6.35,rose,true);
    }
    // Four-sided crossing tower with paired Romanesque belfry openings.
    const {c:[cx,cz],u,v,a,b:half}=crossing;
    for(const [axis,distance,width] of [[u,a,half],[v,half,a]])for(const side of [-1,1]){
      const nx=side*axis[0],nz=side*axis[1];
      const b=facade(cx+nx*distance,cz+nz*distance,nx,nz);
      b.block(0,width*2,28,11.2,.02,rose,1.04,15);
      b.block(0,17.4,30,.54,.34,red,.94);
      for(let k=-2;k<=2;k++)b.portal(k*2.73,31.45,37.03,k===0?2.25:1.62,.09,red,rose,.32);
      b.block(0,17.35,37.56,.65,.53,red,1.2);
      for(let k=-9;k<=9;k++)b.block(k*.86,.33,38.22,.45,.38,pale,.65);
      b.block(0,17.2,38.61,.48,.41,rose,1.1);
      b.gable(0,8.4,38.95,7.63,.16,rose,red);
      // Return the dormer cheeks into the steep tile roof.
      for(const s of [-1,1]){
        const R=b.P(0,46.87,.32),E=b.P(4.2*s,39.2,.32);
        const A=b.P(0,46.87,-distance*.53),B=b.P(4.2*s,39.2,-distance*.53);
        g.poly(s>0?[R,A,B,E]:[R,E,B,A],red,4,[s*nz*.86,.51,-s*nx*.86]);
        for(let i=1;i<8;i++)b.block(s*(4.2-i*.525),.24,39.1+i*.95,.31,.43,pale,.34);
      }
      for(let k=-1;k<=1;k++)b.portal(k*1.32,39.24,40.72,.86,.23,red,pale,.13);
      b.roseWindow(0,42.22,.94,.36);
      if(Math.abs(nx)>.9&&nx<0){
        b.block(0,.17,55.07,2.9,-distance+.09,bronze,.18);
        b.block(0,1.75,56.39,.17,-distance+.09,bronze,.18);
      }
    }
    cyl(g,cx,cz,.16,.16,53.7,55.6,bronze,8);
    cyl(g,cx,cz,.32,.28,54.83,55.28,pale,12);
  }

  function library(){
    const {block,column,portal,ring,sign}=facade(15.86,78.97,1,-.067);
    block(0,69.4,0,21.5,.36,limestone,.76,3);
    for(let i=0;i<8;i++)block(0,20.5-i*.18,i*.145,.15,4.74-i*.46,limestone,4,3);
    for(let i=-6;i<=6;i++){
      const u=i*5.15;
      portal(u,9.1,17.12,3.55,.45,limestone,pale,.44);
      ring(u,15.345,2.23,.14,1.04,bronze);
      if(Math.abs(i)<=1){
        portal(u,1.16,7.27,3.81,.41,bronze,limestone,.39,true);
      }else{
        block(u,2.21,2.3,3.9,.43,dark,.02);
        for(let j=-1;j<=1;j++)block(u+j*.68,.6,2.43,3.61,.48,glass,.02);
        block(u,2.79,6.23,.31,.75,limestone,.47);
        block(u,2.65,2.04,.24,.75,limestone,.47);
      }
      if(i!==6){
        const mid=u+2.575;
        column(mid,9,6.4,.27,.87,limestone,pale);
        ring(mid,17.28,.46,.16,.73,bronze,true);
      }
    }
    for(const [y,h,d] of [[.35,.48,.69],[7.55,.56,.78],[8.4,.24,1.12],[18.18,.29,.68],[19.95,.28,.82],[20.63,.44,1.26],[21.12,.32,1.56]]){
      block(0,70.3,y,h,d,limestone,d+.14);
    }
    for(let i=-43;i<=43;i++)block(i*.8,.43,20.22,.42,1.08,limestone,.73);
    sign('BOSTON  PUBLIC  LIBRARY',0,8.01,11.2,.86,1.15,'#b7a18a','#453731');
  }
  function prudential(){
    for(let j=0;j<4;j++){
      const a=j*pi/2-.075, nx=Math.sin(a),nz=Math.cos(a),dist=j%2?25.75:27.47;
      const f=facade(-456.66+nx*dist,217.8+nz*dist,nx,nz);
      const w=j%2?55:51.6;
      for(let k=-15;k<=15;k++) f.block(k*w/31,.39,2,212,.52,lin('#98948e'),1);
      f.block(0,w,214,4,-.07,dark,1);
      f.block(0,w,218,9,0,lin('#9b948b'),.7,16);
      f.block(0,w+1,227,1.44,.38,lin('#c0b9b1'),1.1);
      f.sign('P R U D E N T I A L',0,222.5,w*.87,5.9,.42,'#99938e','#222627');
    }
  }
  if(landmarks){trinity();library();if(!replaced?.has('prudential-tower'))prudential();}
  return {facade,red,rose,limestone,glass,dark,copper,pale};
}
