import { rect, PROFILE, SURF } from './kit.js';

// North Station tracks run across the short side of this plan.
const rot=-.622, x=76.8, z=247.5;
const at=(u,v)=>[x+u*Math.cos(rot)-v*Math.sin(rot),z+u*Math.sin(rot)+v*Math.cos(rot)];
const hall=rect(x,z,135,99,rot), lip=rect(x,z,139,102,rot);
const concrete='#adaeac', white='#e5e6e5', steel='#64707d';
export const garden=[{
  name:'TD Garden',home:'zakim',height:50,outline:[hall],
  build(k){
    const ribbon={wall:steel,glass:'#354658',refl:.48,bay:3.5,floor:4.3,win:[.89,.79]};
    k.prism(hall,0,14,{...ribbon,wall:concrete,finish:SURF.CONCRETE,win:[.76,.55]},false);
    k.prism(hall,14,26,concrete,false);
    k.prism(hall,26,37,ribbon,false);
    k.prism(lip,37,44,'#d2d4d5',false);
    // Shallow barrel vault over the long axis, its curved ends filled (Tylers_205513: an arched roof, not a gable).
    const n=[12,6,4][k.lod],arc=i=>{const v=-51+102*i/n;return [v,44+5*(1-(v/51)**2)];},dv=[-Math.sin(rot),Math.cos(rot)],du=[Math.cos(rot),Math.sin(rot)];
    const pt=(u,[v,y])=>{const [X,Z]=at(u,v);return [X,y,Z];};
    for(let i=0;i<n;i++){
      const a=arc(i),b=arc(i+1),s=-(b[1]-a[1])/(b[0]-a[0]);
      k.poly([pt(-69.5,a),pt(69.5,a),pt(69.5,b),pt(-69.5,b)],white,SURF.PAINT,[dv[0]*s,1,dv[1]*s]);
    }
    for(const e of [-1,1])k.poly(Array.from({length:n+1},(_,i)=>pt(e*69.5,arc(i))),'#d1d4d6',SURF.PAINT,[du[0]*e,0,du[1]*e]);
    // The big screen and the name on the east end, over the highway and the Zakim Bridge.
    if(k.lod<2){
      const [sx,sz]=at(68.2,0);
      k.box(sx,sz,.5,46,18,37,'#1c2126',{rot});
      const [gx,gz]=at(68.6,0);
      k.sign(gx,38.6,gz,30,5,du,(c,W,H)=>{c.fillStyle='#39b54a';c.font=`bold ${H*.8}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('TD GARDEN',W/2,H/2);},{glow:.6});
    }
    for(const h of [14,26,37,44])k.sweep(h===44?lip:hall,h,PROFILE.cornice,steel);
    for(let j=-6;j<=6;j++){
      const u=j*11;
      for(const s of [-1,1]){
        k.box(...at(u,s*49.6),1.15,1.6,9,41,concrete,{rot});
        if(k.lod<2){
          const pt=(a,b,h)=>{const [X,Z]=at(a,b);return [X,h,Z]};
          k.poly([pt(u-.21,0,49.12),pt(u+.21,0,49.12),pt(u+.21,s*51,44.12),pt(u-.21,s*51,44.12)],'#afb5bd',0,[0,1,0]);
        }
      }
    }
    for(const u of [-61,61])for(const v of [-46,46])
      k.prism(rect(...at(u,v),12,10,rot),0,39,{...ribbon,wall:'#bebfbd',win:[.24,.55]},steel);
  }
}];
