import { SURF, tidy, beam } from './kit.js';
import { front, pane, slab, xyz } from './theatres-parts.js';

const ring=tidy([[-125.6, 573.5], [-119.3, 573.7], [-119.0, 568.5], [-88.7, 570.1], [-88.9, 575.6], [-82.9, 576.0], [-83.6, 588.0], [-89.7, 587.7], [-89.9, 591.6], [-120.0, 589.8], [-120.0, 585.9], [-126.0, 585.8]]), f=front([-88.7,570.1],[-119,568.5]);
const green='#40645c', rim='#bec5b6', dark='#283d41';
function build(k) {
  k.prism(ring,0,3.94,'#afa58b','#303b39');
  for (const [i,a] of ring.entries()) {
    const wall=front(a,ring[(i+1)%ring.length]);
    if(wall.L<5) continue;
    pane(k,wall,.19,wall.L-.19,.72,3.62,dark);
    if(k.lod===2) continue;
    slab(k,wall,0,wall.L,0,.51,3.55,3.92,rim,{bottom:true});
    const n=Math.ceil(wall.L/2.6);
    for(let j=0;j<n;j++) {
      const x=wall.L*j/n;
      slab(k,wall,x,x+.16,0,.18,.62,3.55,green);
      if(!k.lod) pane(k,wall,x+.16,x+wall.L/n,2.92,3.02,rim,{d:.13});
    }
  }
  const c=f.L/2, seg=[24,12,8][k.lod], P=(s,d,y)=>xyz(f,c+s,d,y);
  const roof=(t,d,r=1)=>P(9.4*Math.cos(t)*r,d,3.94+6.35*Math.sin(t)*r);
  for(let j=0;j<seg;j++) {
    const a=Math.PI*j/seg,b=Math.PI*(j+1)/seg,m=(a+b)/2;
    const n=[f.u[0]*Math.cos(m),1.48*Math.sin(m),f.u[1]*Math.cos(m)];
    k.poly([roof(a,.36),roof(b,.36),roof(b,-21),roof(a,-21)],green,0,n);
    for(const side of [1,-1]) {
      const d=side>0?.09:-20.86, normal=[side*f.n[0],0,side*f.n[1]];
      k.poly([P(0,d,3.94),roof(a,d),roof(b,d)],'#2b4350',0,normal);
      if(k.lod<2) k.poly([roof(a,d+.07*side),roof(b,d+.07*side),roof(b,d+.07*side,.93),roof(a,d+.07*side,.93)],rim,0,normal);
    }
    if(!k.lod) for(let d=0;d>=-20;d-=2) beam(k,roof(a,d,1.007),roof(b,d,1.007),.058,'#26443e');
  }
  for (const side of [-1,1]) {
    const x=c+12.4*side;
    slab(k,f,x-3.1,x+3.1,-21,.32,3.89,4.05,green,{bottom:true});
    if (k.lod===2) continue;
    const d=side>0?.2:-20.95;
    for(let i=-8;i<=8;i++) {
      const h=3.94+6.35*Math.sqrt(1-(i/9.4)**2);
      beam(k,P(i,d,3.94),P(i,d,h),i%3?.096:.18,rim);
    }
    beam(k,P(-8.3,d+.045*side,6.89),P(8.3,d+.045*side,6.89),.17,rim);
    beam(k,P(-9.5,d,3.94),P(9.5,d,3.94),.24,green);
  }
  if (!k.lod) for (const x of [-13,-9,9,13]) {
    for(const s of [-1,1]) beam(k,P(x,.29,.42),P(x+s*.68,.29,3.61),.12,'#ddd6be');
    slab(k,f,c+x-.28,c+x+.28,0,.55,0,.62,'#918879',{finish:SURF.GRANITE});
  }
}
export const riverBoathouse = [{ name:'Charles River boathouse',home:'cambridgeport',outline:[ring],height:10.5,error:[.12,.7,3],build }];
