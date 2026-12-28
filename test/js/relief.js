// Architectural details in wall-local metres. The wall origin is its midpoint
// at pavement level. +u runs to the viewer's right, +d faces the plaza.
export function sculpt({g,lin,cyl,THREE,extra,landmarks,replaced}){
  const rose=lin('#a77d6c'), red=lin('#673c31'), pale=lin('#cfb190'), limestone=lin('#c0b1a2');
  const dark=lin('#211b1b'), bronze=lin('#514137'), glass=lin('#293642'), copper=lin('#435954');
  const pi=Math.PI;
  function walls(ring,nx,nz,least=4){
    let area=0;
    ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length];area+=p[0]*q[1]-q[0]*p[1];});
    return ring.flatMap((p,i)=>{
      const q=ring[(i+1)%ring.length],w=Math.hypot(q[0]-p[0],q[1]-p[1]),s=area>0?1:-1;
      if(w<least)return [];
      const mx=(q[1]-p[1])/w*s,mz=(p[0]-q[0])/w*s;
      return mx*nx+mz*nz>.96*Math.hypot(nx,nz) ? [{w,f:facade((p[0]+q[0])/2,(p[1]+q[1])/2,mx,mz)}] : [];
    });
  }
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
        poly([[end,y,d+.17],[u,y+h,d+.17],[u,y+h,d],[end,y,d]],edging,0,[0,-1,0]);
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
  if(landmarks&&!replaced?.has('prudential-tower'))prudential();
  return {facade,walls,red,rose,limestone,glass,dark,copper,pale};
}
