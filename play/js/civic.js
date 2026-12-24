// Market and City Hall are separate from the rotated Back Bay map. Keep
// their original outlines for collision and replace only the enclosed masses.
function contains(x,z,ring){
  let inRing=false;
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
    const a=ring[i+1],b=ring[j+1];
    if((a>z)!==(b>z)&&x<ring[i]+(ring[j]-ring[i])*(z-a)/(b-a))inRing=!inRing;
  }
  return inRing;
}
export function prepareCivic(data){
  const rings=Object.values(data.monuments);
  data.buildings=data.buildings.filter(b=>{
    const p=b[8];let x=0,z=0;
    for(let i=0;i<p.length-2;i+=2){x+=p[i];z+=p[i+1];}
    const n=p.length/2-1;
    return !rings.some(r=>contains(x/n,z/n,r));
  });
}
export function buildCivic({facade,limestone,dark,glass,red,pale,copper}, {world,g,lin,cyl,dome,monuments}){
  for(const r of Object.values(monuments)){
    const ring=[];
    for(let i=0;i<r.length;i+=2)ring.push([r[i],r[i+1]]);
    world.addObstacle(ring);
  }
  const granite=lin('#98958d'), stone=lin('#b4aea1'),concrete=lin('#9b9184');
  // Glazed sashes and oak doors for the market. A flat dark slab reads as a hole in the wall, so each opening gets
  // a lighter pane that catches the sky, white muntins and a stone surround, as on the real Greek Revival fronts.
  const sky=lin('#5d7384'),sash=lin('#d6d1c3'),oak=lin('#5a3823'),oakDeep=lin('#2b1b12');
  function glazing(f,u,w,y,h,d,cols,rows){
    f.block(u,w,y,h,d,sash,.2);                                      // frame, set into the wall
    const gw=w-.3,gh=h-.3;
    f.block(u,gw,y+.15,gh,d+.04,sky,0);                              // the pane
    for(let k=1;k<cols;k++)f.block(u-gw/2+gw*k/cols,.06,y+.15,gh,d+.07,sash,.03);
    for(let k=1;k<rows;k++)f.block(u,gw,y+.15+gh*k/rows-.03,.06,d+.07,sash,.03);
  }
  function door(f,u,w,y,h,d){
    f.block(u,w,y,h,d,oakDeep,.2);                                   // the opening
    for(const s of [-1,1]){                                          // two leaves, two panels each
      const v=u+s*w*.25;
      f.block(v,w*.46,y,h*.68,d+.05,oak,0);
      for(const k of [0,1])f.block(v,w*.32,y+.2+k*h*.32,h*.26,d+.08,oakDeep,.03);
    }
    f.block(u,w-.2,y+h*.7,h*.28,d+.05,sky,0);                        // transom light over the leaves
    f.block(u,w-.2,y+h*.7+h*.14-.03,.06,d+.08,sash,.03);
    for(const s of [-1,0,1])f.block(u+s*w*.25,.06,y+h*.7,h*.28,d+.08,sash,.03);
  }
  // The market's long axis connects the centres of its two short end walls.
  const m=monuments['Quincy Market'];
  const x=(m[0]+m[2])*.5,z=(m[1]+m[3])*.5;
  const dx=(m[4]+m[6])*.5-x,dz=(m[5]+m[7])*.5-z,L=Math.hypot(dx,dz);
  const ux=dx/L,uz=dz/L;
  for(const side of [-1,1]){
    const f=facade(x+(side>0?dx:0),z+(side>0?dz:0),side*ux,side*uz);
    f.block(0,16.28,0,11.2,-3.9,stone,L*.5,3);
    f.block(0,16.3,0,10.6,-3.77,granite,.28,3);
    for(let i=-1;i<=1;i++){
      door(f,i*4.47,3.01,.62,4.23,-3.69);
      glazing(f,i*4.47,2.67,6.1,3.25,-3.69,3,4);
      f.block(i*4.47,.11,.62,4.23,-3.56,lin('#635c51'),.21);
    }
    for(let i=0;i<5;i++)f.block(0,17.5-.4*i,.155*i,.16,1.9-.31*i,granite,6,3);
    for(const i of [-1.5,-.5,.5,1.5]){
      f.column(i*4.67,.775,9.43,.686,0,stone,limestone);
      for(let j=-3;j<=3;j++){
        const a=j*.39;
        f.block(i*4.67+Math.sin(a)*.607,.048,1.42,7.86,.65*Math.cos(a),granite,.065);
      }
    }
    f.block(0,16.75,10.2,1.38,1.08,limestone,5.36,3);
    f.sign('Q U I N C Y   M A R K E T',0,10.92,11.2,1.01,1.13,'#bfb9ad','#282924');
    f.block(0,17.22,11.52,.37,1.42,stone,5.6);
    f.gable(0,17.35,11.83,3.16,1.23,stone,limestone);
    f.gable(0,14,12.15,2.46,1.41,granite,stone);
    const a=facade(x+dx*.5-uz*8.16*side,z+dz*.5+ux*8.16*side,-uz*side,ux*side);
    a.block(0,L-7.6,0,11.8,.05,stone,.36,3);
    for(let i=-17;i<=17;i++){
      glazing(a,i*4.38,3,.4,4.69,.16,3,5);
      glazing(a,i*4.38,2.15,6.37,3.46,.16,2,4);
      a.block(i*4.38,2.55,9.81,.38,.35,limestone,.42);
    }
    a.block(0,L-6,11.44,.49,.5,limestone,.8);
    a.poly([[-L/2,11.96,.35],[L/2,11.96,.35],[L/2,15.24,-8.2],[-L/2,15.24,-8.2]],copper,4,[0,1,0]);
  }
  const cx=x+dx*.5,cz=z+dz*.5;
  cyl(g,cx,cz,8.5,8.5,11.3,18,stone,24,3);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    const f=facade(cx+Math.cos(a)*8.55,cz+Math.sin(a)*8.55,Math.cos(a),Math.sin(a));
    f.portal(0,14,17.57,1.53,.15,granite,limestone,.18);
  }
  cyl(g,cx,cz,8.98,8.98,17.97,18.61,limestone,32);
  dome(g,cx,cz,8.94,8.94,[1,0],18.61,5.8,copper,0,32,10);
  cyl(g,cx,cz,.9,.9,24.22,25.59,limestone,12);

  // City Hall's brick plaza, recessed ribbon windows, cantilevered chambers
  // and precast fins use one shared batch of stone, concrete and glazing.
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2+.122,nx=Math.sin(a),nz=Math.cos(a);
    // Measured on the 2025 aerial photo: 77 m by 98 m, around an open court set north of the middle.
    const d=j%2?38.5:49,w=j%2?98:77,n=j%2?4:3,wing=[43,21,23,21][j];
    const f=facade(-92.5+nx*d,-57+nz*d,nx,nz);
    f.block(0,w-9,0,9.8,-4,red,d-3,1);
    f.block(0,w-6,6.4,12.3,-2.98,glass,d-2);
    for(let i=-n;i<=n;i++){
      const u=i*(w-8)/(2*n+1);
      f.block(u,2.4,0,17.72,-1.32,concrete,4.3,16);
      f.block(u,2.4,12.4,5.6,1.19,concrete,3,16);
      if(i%3===0)f.block(u,8.4,9,8.6,2.83,stone,6.21,16);
      f.block(u,6.9,1.3,4.89,-3.85,dark,.34);
    }
    f.block(0,w,17.8,15.35,-.7,glass,wing);
    for(let k=0;k<5;k++){
      const y=17.8+k*3.68;
      f.block(0,w+1,y,1.03,.73,concrete,2,16);
      if(k===4)break;
      const count=Math.round(w/2.07);
      for(let i=0;i<count;i++){
        const u=(i+.5-count/2)*w/count;
        f.block(u,.5,y+.98,2.84,.72,stone,1.66,16);
        f.block(u,1.22,y+1,.33,.67,concrete,1.4);
      }
    }
    f.block(0,w+1,33.52,.65,.75,granite,wing+1);
    f.block(0,w-2*21,17.8,15.8,-wing+.1,concrete,.5,16);                       // the court's own walls
    for(let k=0;k<4;k++)f.block(0,w-2*21-1,19.3+k*3.68,1.9,-wing-.42,dark,.1);
    if(!j){
      f.block(-2,34,18.4,.5,-43,stone,32,16);                                 // and its floor
      f.block(1,19,34.1,4.5,-10,concrete,27,16);f.block(1,17,38.6,1,-20,dark,16);
      for(const u of [-13.5,19])f.block(u,5.4,34.1,3.4,-14,concrete,18,16);
    }
    if(j===2){
      f.block(-3.5,22.5,34.1,4.5,-6,concrete,11.5,16);
      // Brick terraces step down the slope to Congress Street.
      for(const [u,t,h] of [[-19,24,4.5],[-19,15.5,7.9],[-19,9.5,11.2],[24,9,11.2]]){
        f.block(u,21.5,0,h,t,red,t+4,1);f.block(u,21.9,h,.35,t+.2,stone,t+4,16);
      }
    }
    if(j===0)f.sign('B O S T O N   C I T Y   H A L L',0,12.3,8,1.3,2.94,'#b4aea1','#362c28');
  }
}
