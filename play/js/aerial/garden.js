import { PROFILE, SURF, tidy, inset, rect } from './kit.js';
import { AX, AZ, lit, tdGarden } from './hub.js';

// TD Garden (Delaware North, 1995), standing over North Station's tracks.
// Footprint: OpenStreetMap ways 25123637 / 474893799, which the BPDA 3D model (BOS_H_3 "Fleet Center/North Station") matches:
// both give 150 x 93 m on the long axis, with a 12 m annex at the north-west end. The first version of this file was 135 x 99 m.
// Roof height: BPDA reads 46.7 m at the eaves and 52 m along the crest; the roof is a shallow barrel over the long axis.
// Signs: green TD square and yellow GARDEN, Commons "West entrance to North Station, October 2020" and "TD Garden Entrance".
// u runs along the long axis (north-east), v across it, both from the middle of the hall.
const rot=-.622, C0=[76.8,247.5];
const at=(u,v)=>[C0[0]+u*AX[0]+v*AZ[0],C0[1]+u*AX[1]+v*AZ[1]];
const HALL=[[-66,-49],[68,-49],[68,42.5],[-78,42.5],[-78,6],[-66,6]].map(([u,v])=>at(u,v));
const concrete='#8d806d', sand='#b9ae98', white='#e9eaea', steel='#5d6772', lipC='#d6d1c6';
const EAVE=46, RISE=6, VC=-3.25, HALF=45.75;
export const garden=[{
  name:'TD Garden',home:'zakim',height:52,outline:[HALL],
  build(k){
    const ribbon={wall:steel,glass:'#354658',refl:.48,bay:3.5,floor:4.3,win:[.89,.79]};
    const hall=tidy(HALL), lip=inset(hall,-1);
    k.prism(hall,0,14,{...ribbon,wall:concrete,finish:SURF.CONCRETE,win:[.76,.55]},false);
    k.prism(hall,14,26,sand,false);
    k.prism(hall,26,38,ribbon,false);
    k.prism(lip,38,EAVE,lipC,false);
    k.cap(lip,EAVE,white);                                     // flat roof over the annex; the barrel covers the rest
    // Shallow barrel vault over the long axis, its curved ends filled (an arched roof, not a gable).
    const n=[12,6,4][k.lod],arc=i=>{const v=-49+91.5*i/n;return [v,EAVE+RISE*(1-((v-VC)/HALF)**2)];},du=[AX[0],AX[1]],dv=AZ;
    const pt=(u,[v,y])=>{const [X,Z]=at(u,v);return [X,y,Z];};
    for(let i=0;i<n;i++){
      const a=arc(i),b=arc(i+1),s=-(b[1]-a[1])/(b[0]-a[0]);
      k.poly([pt(-66.5,a),pt(68.5,a),pt(68.5,b),pt(-66.5,b)],white,SURF.PAINT,[dv[0]*s,1,dv[1]*s]);
    }
    for(const e of [-1,1])k.poly(Array.from({length:n+1},(_,i)=>pt(e>0?68.5:-66.5,arc(i))),'#d1d4d6',SURF.PAINT,[du[0]*e,0,du[1]*e]);
    if(k.lod<2){
      // The big screen and the name on the north-east end, over the highway and the Zakim Bridge.
      const [sx,sz]=at(68.2,-3);
      k.box(sx,sz,.5,46,16,37,'#1c2126',{rot});
      const [gx,gz]=at(68.7,-3);
      k.sign(gx,39.6,gz,32,5.3,du,tdGarden,{glow:.3,px:1024});
      lit(k,.3,2.4);
      // The entrance on the north-west annex: the name over a pale sign band and the glass doors (Commons "West entrance to North Station").
      const [ax,az]=at(-78.1,24), face=[-AX[0],-AX[1]];
      k.sign(ax,36,az,16,3,face,tdGarden,{glow:.3,px:1024});
      lit(k,.3,2.4);
      k.sign(ax-AX[0]*.02,31.2,az-AX[1]*.02,13,1.7,face,(c,W,H)=>{c.font=`700 ${H*.78}px Arial, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#b9bbbd';c.fillText('NORTH  STATION',W/2,H/2,W*.98);},{glow:.2,px:1024});
      lit(k,.2,1.4);
      const d=-78.12, P=(v,y)=>{const [X,Z]=at(d,v);return [X,y,Z];};
      k.poly([P(17,.4),P(31,.4),P(31,5.4),P(17,5.4)],'#232a30',0,face);
      k.poly([P(15.5,5.4),P(32.5,5.4),P(32.5,7.4),P(15.5,7.4)],'#eeeeea',0,face);
    }
    if(k.lod<2)for(let i=0;i<7;i++){          // chillers and ducts on the south-east slope of the roof (Commons Zakim Bridge Aerial)
      const u=-52+i*17, v=33+(i%2)*3, y=EAVE+RISE*(1-((v-VC)/HALF)**2)-.7, [x,z]=at(u,v);
      k.box(x,z,i%3?5:8,i%3?4:5,y,y+3.4+(i%2)*.8,'#b7bcc0',{rot,metal:true});
    }
    for(const h of [14,26,38])k.sweep(hall,h,PROFILE.cornice,steel);
    k.sweep(lip,EAVE,PROFILE.cornice,steel);
    for(let j=-5;j<=5;j++){
      const u=j*11;
      k.box(...at(u,-49.6),1.15,1.6,9,41,concrete,{rot});
      if(k.lod<2)for(let i=0;i<n;i++){      // a rib along the roof above each pier
        const a=arc(i),b=arc(i+1),[x0,z0]=at(u-.21,a[0]),[x1,z1]=at(u-.21,b[0]),[x2,z2]=at(u+.21,b[0]),[x3,z3]=at(u+.21,a[0]);
        k.poly([[x0,a[1]+.12,z0],[x1,b[1]+.12,z1],[x2,b[1]+.12,z2],[x3,a[1]+.12,z3]],'#afb5bd',0,[0,1,0]);
      }
    }
    for(const u of [-59,61])k.prism(rect(...at(u,-44.25),12,10,rot),0,39,{...ribbon,wall:'#bebfbd',win:[.24,.55]},steel);
  }
}];
