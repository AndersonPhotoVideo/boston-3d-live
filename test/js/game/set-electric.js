import {workshop} from './set-workshop.js'
import {dinosaurs,beast} from './set-bones.js'
import {gel,beams,bolts,canvas,crowd} from './set-stage.js'

const {sin,cos,PI,abs,min,max,hypot,sqrt}=Math,tau=2*PI,sides=[-1,1]
const ink=0x14161c,steel=0x9aa2ab,oak=0x9a6a3c,blue=0x2b55a8,copper=0xb9673a,navy=0x24365f
export const ready=dinosaurs
export const HUB={x:0,z:-31,r:10.4},CAGE={x:6.5,z:-23.9,y:1.32},FOOT={x:-15.1,z:-14.3},GATE={x:16.2,z:-15.5},DECK=5.66
const TOP=9.35,BALL=2.286

function plates(w){
  return canvas(w,1024,512,(p,W,H)=>{
    p.fillStyle='#b9bfc6';p.fillRect(0,0,W,H)
    for(let j=0;j<24;j++)for(let k=0;k<10;k++){p.fillStyle=`rgba(${(j*7+k*5)%2?255:40},${(j*3+k)%2?250:50},${(j+k)%3?245:70},${.03+.07*w.rand()})`;p.fillRect(j*W/24,k*H/10,W/24,H/10)}
    for(let j=0;j<900;j++){p.fillStyle=j%2?'#ffffff12':'#1a222c12';p.fillRect(w.rand()*W,w.rand()*H,20+w.rand()*90,1)}
    p.strokeStyle='#58616b';p.lineWidth=2.4;for(let j=0;j<=24;j++){p.beginPath();p.moveTo(j*W/24,0);p.lineTo(j*W/24,H);p.stroke()}
    for(let k=1;k<10;k++){p.beginPath();p.moveTo(0,k*H/10);p.lineTo(W,k*H/10);p.stroke()}
    p.strokeStyle='#ffffff66';p.lineWidth=1;for(let j=0;j<=24;j++){p.beginPath();p.moveTo(j*W/24+2.4,0);p.lineTo(j*W/24+2.4,H);p.stroke()}
    p.fillStyle='#46505a';for(let j=0;j<24;j++)for(let k=0;k<60;k++){p.fillRect(j*W/24+6,k*H/60,2,2);p.fillRect((j+1)*W/24-8,k*H/60,2,2)}
  })
}
function storm(w){
  return canvas(w,1024,512,(p,W,H)=>{
    const g=p.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d1630');g.addColorStop(.55,'#24407c');g.addColorStop(1,'#16244a');p.fillStyle=g;p.fillRect(0,0,W,H)
    for(let j=0;j<330;j++){
      const t=j/330,x=w.rand()*W,y=H*(.05+.85*w.rand()),r=26+w.rand()*84,q=p.createRadialGradient(x,y-r*.25,2,x,y,r)
      q.addColorStop(0,['#9fb9e638','#6f8ecb34','#35508c44','#0c142c55'][j%4]);q.addColorStop(1,'#00000000');p.fillStyle=q;p.beginPath();p.ellipse(x,y,r*1.5,r*(.5+.4*t),0,0,tau);p.fill()
    }
  })
}
function arcWall(w,from,to,r,n,h,gap){
  const {a}=w,at=i=>{const q=from+(to-from)*i/n;return [HUB.x+r*sin(q),HUB.z+r*cos(q)]}
  for(let i=0;i<n;i++)if(!gap||!gap(i))a.wall(at(i),at(i+1),h)
  return at
}
function machine(w){
  const {T,a,own,mobile,put,shaft,rail,bud,turned,tube,shape,custom}=w,{x:cx,z:cz}=HUB
  const deck=turned('deck',[[0,-.5],[.5,-.5],[.5,.5],[0,.5]],mobile?56:80),ring=(r,t)=>shape('ring'+r+t,()=>new T.TorusGeometry(r,t,mobile?5:8,mobile?40:72))
  put(deck,cx,.24,cz,19.2,.48,19.2,0x2a2d36);put(deck,cx,.49,cz,18.7,.03,18.7,0x3d4350);put(ring(9.6,.045),cx,.48,cz,1,1,1,oak,'wood').rotation.x=PI/2
  put(ring(9.62,.03),cx,.1,cz,1,1,1,0x59a8ff,'glow').rotation.x=PI/2
  const skin=plates(w);skin.roughness=.3;skin.userData.shine=[26,.9]
  const ball=own(new T.SphereGeometry(BALL,mobile?30:52,mobile?20:34)),post=canvas(w,256,512,(p,W,H)=>{
    p.fillStyle='#a9763f';p.fillRect(0,0,W,H);for(let j=0;j<700;j++){p.fillStyle=j%2?'#ffe1a418':'#2a140826';p.fillRect(w.rand()*W,0,1+w.rand()*3,H)}
    for(let k=0;k<7;k++){p.fillStyle='#3d2714';p.fillRect(0,k*H/7,W,4);p.fillStyle='#e8c48855';p.fillRect(0,k*H/7+4,W,2);p.fillStyle='#2b1a0d';for(let j=0;j<32;j++)for(const y of [10,20])p.fillRect(j*8+2,k*H/7+y,3,3)}
  })
  post.roughness=.42;post.userData.shine=[14,.35]
  const col=own(new T.LatheGeometry([[1.16,0],[1.16,.16],[.98,.24],[.94,.5],[.94,6.3],[1.02,6.55],[1.3,6.78],[1.36,7]].map(p=>new T.Vector2(...p)),mobile?24:44))
  for(const s of sides){
    const x=cx+s*BALL
    custom(ball,skin,x,TOP,cz).rotation.y=s*.7;custom(col,post,x,.5,cz)
    put(deck,x,.68,cz,3,.36,3,0x23262e);put(ring(1.5,.05),x,.86,cz,1,1,1,steel,'gold').rotation.x=PI/2
    for(const y of [1.6,2.9,4.2,5.5])put(ring(.965,.035),x,y,cz,1,1,1,steel,'gold').rotation.x=PI/2
    for(let j=0;j<(mobile?8:16);j++){const q=j*tau/(mobile?8:16);bud(x+1.33*cos(q),.9,cz+1.33*sin(q),.1,.09,.1,steel,'gold')}
  }
  put(ring(.72,.11),cx,TOP,cz,1,1,1,steel,'gold').rotation.y=PI/2
  rail(cx,1.15,cz-.2,1.5,1.3,1.7,0x35503f);for(let j=0;j<7;j++)rail(cx,.75+j*.14,cz+.67,1.1,.05,.04,ink);a.sign('DANGER  HIGH VOLTAGE',cx,1.95,cz+.55,1.5,.24,'#e3b023','#161616')
  a.wall([cx-3.6,cz+1.4],[cx+3.6,cz+1.4],3)

  const knob=own(new T.SphereGeometry(.5,mobile?16:28,mobile?10:18))
  const bright=own(new T.MeshStandardMaterial({color:0xc4cad1,roughness:.22}));bright.userData.shine=[40,1.1]
  for(const [x,z,h,r] of [[-5.4,-25.8,3.2,.8],[2.3,-24.4,2.1,.56]]){
    put(turned('stack',[[0,0],[.34,0],[.36,.08],[.2,.14],[.2,.2],...Array.from({length:7},(_,j)=>[[.3,.26+j*.11],[.3,.3+j*.11],[.17,.34+j*.11]]).flat(),[.14,1],[0,1]],mobile?12:20),x,.5,z,1,h,1,0x6b3420)
    put(knob,x,.5+h+r*.4,z,r,r,r,0xffffff,bright)
  }
  a.targets=[[-5.4,4.3,-25.8],[2.3,3,-24.4]]
  for(const [x,z] of [[-7.2,-31.6],[7.4,-32.4]]){
    put(deck,x,.72,z,1.9,.44,1.9,0x54371f,'wood');put(deck,x,.96,z,1.96,.05,1.96,oak,'wood')
    for(let j=0;j<(mobile?4:7);j++)put(ring(.5,.028),x,1.03+j*.07,z,1.3+.05*j,1.3+.05*j,1,copper,'gold').rotation.x=PI/2
    const coil=shape('coil',()=>new T.CylinderGeometry(.24,.24,2.7,mobile?14:24));put(coil,x,2.4,z,1,1,1,0xa4552a,'gold');for(let j=0;j<(mobile?10:24);j++)put(ring(.245,.011),x,1.12+j*2.6/(mobile?10:24),z,1,1,1,0xe09055,'gold').rotation.x=PI/2
    put(shape('donut',()=>new T.TorusGeometry(.6,.19,mobile?10:16,mobile?24:44)),x,3.92,z,1,1,1,0xffffff,bright).rotation.x=PI/2;put(knob,x,4.02,z,.36,.36,.36,0xffffff,bright)
    a.targets.push([x,4,z])
  }
  const dish=own(new T.LatheGeometry([[.2,0],[2.4,.14],[4.4,.52],[5.7,1.1],[5.85,1.12],[5.8,1.3]].map(p=>new T.Vector2(...p)),mobile?32:60)),cup=own(new T.MeshStandardMaterial({color:copper,roughness:.34,side:T.DoubleSide}));cup.userData.shine=[12,.5]
  custom(dish,cup,cx,15.4,cz);for(let j=0;j<6;j++){const q=j*tau/6;shaft(cx+4.6*cos(q),16.9,cz+4.6*sin(q),.05,2,.05,ink)}
  const n=mobile?26:54;for(let j=0;j<n;j++){const q=PI*.5+PI*(j+.5)/n;shaft(cx+11.6*sin(q),8.4,cz+11.6*cos(q),.024,16.8,.024,0x8f98a8,'gold')}
  put(ring(11.6,.06),cx,16.6,cz,1,1,1,steel,'gold').rotation.x=PI/2

  const a0=-1.62,a1=1.62,N=mobile?18:26,at=arcWall(w,a0,a1,HUB.r,N,1.05)
  const line=Array.from({length:N+1},(_,i)=>{const [x,z]=at(i);return [x,1.06,z]})
  put(tube('sweep',line,.055,mobile?40:90),0,0,0,1,1,1,oak,'wood');put(tube('kick',line.map(([x,,z])=>[x,.12,z]),.03,mobile?40:90),0,0,0,1,1,1,steel,'gold')
  for(let i=0;i<=N;i++){const [x,z]=at(i);shaft(x,.53,z,.06,1.06,.06,steel,'gold');shaft(x,.015,z,.18,.03,.18,steel,'gold');if(i<N){const [u,v]=at(i+1);for(let k=1;k<(mobile?3:6);k++){const t=k/(mobile?3:6);shaft(x+(u-x)*t,.58,z+(v-z)*t,.018,.88,.018,steel,'gold')}}}
}
function booth(w){
  const {T,a,mobile,put,shaft,rail,bud,tube,turned,shape}=w,{x,z}=CAGE,R=1.18
  const drum=turned('booth',[[0,0],[1.5,0],[1.5,.1],[1.36,.16],[1.36,.72],[1.42,.8],[0,.82]],mobile?24:40)
  put(drum,x,.5,z,1,1,1,0x7d2630);for(let j=0;j<(mobile?12:20);j++){const q=j*tau/(mobile?12:20);bud(x+1.38*cos(q),.98,z+1.38*sin(q),.07,.07,.07,0xe2b355,'gold')}
  const hoop=(r,y)=>put(shape('hoop'+r,()=>new T.TorusGeometry(r,.024,6,mobile?26:48)),x,y,z,1,1,1,0xd9a441,'gold').rotation.x=PI/2
  for(const [r,y] of [[R,1.36],[R,1.95],[R,2.55],[R,3.1],[.92,3.62],[.5,3.92]])hoop(r,y)
  const bar=tube('cagebar',[[R,0,0],[R,.9,0],[R,1.75,0],[.94,2.28,0],[.5,2.6,0],[.05,2.72,0]],.019,26),n=mobile?14:22
  for(let j=0;j<n;j++)put(bar,x,1.34,z,1,1,1,0xe0ae4c,'gold').rotation.y=j*tau/n
  bud(x,4.1,z,.24,.24,.24,0xe0ae4c,'gold');shaft(x,4.3,z,.05,.4,.05,0xe0ae4c,'gold')
  const q=Math.atan2(-x,-16-z),f=(u,v)=>[x+u*cos(q)+v*sin(q),z-u*sin(q)+v*cos(q)]
  const [u,v]=f(0,.74);rail(u,1.68,v,.9,.72,.34,0x39404b).rotation.y=q;const top=rail(u,2.08,v,.94,.05,.42,steel,'gold');top.rotation.order='YXZ';top.rotation.set(.34,q,0)
  for(let j=0;j<5;j++){const [s,t]=f(-.34+j*.17,.72);put(turned('dial',[[0,0],[.06,0],[.06,.03],[0,.035]],12),s,2.12,t,1,1,1,[0xffe9b0,0x7affc0,0xffe9b0,0xff8060,0x9fd0ff][j],'glow')}
  const [s,t]=f(.2,.9);shaft(s,2.14,t,.17,.05,.17,0xe8c33a);shaft(s,2.19,t,.12,.07,.12,0xff2d20,'glow')
  put(tube('neck',[[0,0,0],[.02,.2,.02],[.0,.36,-.1],[0,.4,-.2]],.011,14),f(-.3,.8)[0],2.1,f(-.3,.8)[1],1,1,1,ink).rotation.y=q;const [g,h]=f(-.3,.6);bud(g,2.5,h,.08,.08,.1,ink)
  a.sign('OPERATOR',x+.0,1.02,z+1.44,.9,.2,'#e2b355','#2a1710',0)
}
function seats(w){
  const {a,rail,shaft,mobile,surface}=w
  for(const s of sides)for(let j=0;j<4;j++){
    const z=-10.3+j*1.34,y=.34*j,x0=s*1.25,x1=s*(s>0?12.6:11.2),c=(x0+x1)/2,l=abs(x1-x0)
    rail(c,y/2+.02,z+.1,l,y+.06,1.36,0x232a3a);rail(c,y+.055,z-.55,l,.03,.05,0xd9a441,'gold')
    const n=Math.floor(l/.62)
    for(let i=0;i<n;i++){
      const x=x0+s*(.36+i*.62)
      rail(x,y+.42,z+.02,.52,.13,.5,blue,'cloth');rail(x,y+.78,z+.3,.52,.62,.11,0x2f5db6,'cloth').rotation.x=.14
      if(!mobile)rail(x-s*.31,y+.5,z+.06,.05,.3,.44,ink);rail(x,y+.2,z+.1,.1,.36,.3,ink)
    }
  }
  for(const s of sides){const x0=s*1.2,x1=s*(s>0?12.7:11.3);a.wall([x0,-11.05],[x1,-11.05],1.1);a.wall([x0,-11.05],[x0,-5.5],1.1);a.wall([x1,-11.05],[x1,-5.5],1.1)}
  for(let j=0;j<4;j++)rail(0,.17*j+.02,-10.3+j*1.34,2.4,.34*j+.05,1.36,0x2b3346)
  a.wall([-1.2,-9.8],[1.2,-9.8],.5)
}
function house(w){
  const {T,a,own,mobile,put,shaft,rail,bud,surface,tube,shape}=w,B=17,D=44,H=18,sky=storm(w);a.sky=sky
  const wall=(x,y,z,b,h,q)=>{const o=new T.Mesh(own(new T.PlaneGeometry(b,h)),sky);o.position.set(x,y,z);o.rotation.y=q;a.group.add(o)}
  for(const s of sides){
    wall(s*B,10.9,-D/2,D,14.2,-s*PI/2);surface('eggshell',navy,s*B,1.9,-D/2,D,3.8,-s*PI/2,3.4)
    rail(s*(B-.08),3.82,-D/2,.16,.12,D,oak,'wood');rail(s*(B-.07),.12,-D/2,.14,.24,D,ink)
    for(let z=-20.4;z>-D;z-=1.5)rail(s*(B-.06),1.9,z,.12,3.5,.1,0x2f4474)
    for(const z of [-22,-31,-40]){rail(s*(B-.22),9.5,z,.44,17,.6,0x1b2746);rail(s*(B-.47),4.6,z,.06,.5,.3,s>0?0xffb060:0xffb060,'glow');w.spill(s*(B-.6),4.6,z,0xff9a4a,1.4)}
  }
  wall(0,10.9,-D,B*2,14.2,0);surface('eggshell',navy,0,1.9,-D,B*2,3.8,0,3.4);wall(0,12.5,0,B*2,11,PI);surface('eggshell',navy,0,3.5,0,B*2,7,PI,3.4)
  surface('carpet',0x3a4a6e,0,0,-9,B*2,18,'floor',3.2);surface('tile',0x4a5162,0,.002,-31,B*2,26,'floor',5.2,[.72,.72,.74])
  for(let j=0;j<2;j++)rail(0,.006,-18-.05*j,B*2,.014,.05,0xd9a441,'gold')
  rail(0,H+.1,-D/2,B*2,.2,D,0x08090d)
  for(let z=-3;z>-D;z-=5.2)rail(0,H-.5,z,B*2,.5,.24,0x14161e);for(const x of [-11,-5.5,0,5.5,11])rail(x,H-.35,-D/2,.2,.34,D,0x14161e)
  for(const z of [-13.5,-20.5]){shaft(0,13.6,z,.09,24,.09,0x22252d).rotation.z=PI/2;for(const s of sides)shaft(s*11,15.8,z,.03,4.4,.03,0x22252d)}

  rail(0,DECK-.17,-1.9,B*2,.34,3.8,0x1d2538);rail(0,DECK-.17,-3.86,B*2,.62,.14,0x7a4f2c,'wood');rail(0,DECK-.5,-3.88,B*2,.06,.18,oak,'wood')
  surface('carpet',0x46557a,0,DECK+.012,-1.9,B*2,3.8,'floor',3.2)
  for(let x=-16;x<=16;x+=2)rail(x,DECK-.17,-3.95,.16,.16,.05,0xffd89a,'glow')
  for(const x of [-8.6,8.6]){shaft(x,DECK/2-.1,-3.3,.5,DECK-.2,.5,0x2c3a5e);shaft(x,.12,-3.3,.72,.24,.72,ink);a.wall([x-.3,-3.3],[x+.3,-3.3],3);a.wall([x,-3.6],[x,-3],3)}
  rail(1.2,DECK+1.06,-3.72,31.4,.06,.1,oak,'wood');rail(1.2,DECK+.12,-3.72,31.4,.04,.05,steel,'gold')
  for(let x=-14.4;x<=17;x+=mobile?.42:.21)shaft(x,DECK+.55,-3.72,.022,1,.022,steel,'gold');for(let x=-14.4;x<=17;x+=2.1)shaft(x,DECK+.53,-3.72,.07,1.08,.07,steel,'gold')
  for(let x=-14;x<=15;x+=4){rail(x,DECK-.37,-1.7,1.3,.04,.3,0xfff0d0,'glow');w.spill(x,DECK-.44,-1.7,0xffc98a,1.1)}
  for(const s of sides){rail(s*4,1.3,-.1,2.5,2.6,.1,0x2c3240);for(const k of sides){rail(s*4+k*.61,1.3,-.17,1.16,2.45,.07,0x5b3a22,'wood');rail(s*4+k*.61,1.65,-.21,.5,.9,.02,0x27354c);rail(s*4+k*.13,1.1,-.25,.05,.5,.06,0xe2b355,'gold')}a.sign('EXIT',s*4,2.85,-.14,.8,.24,'#15321f','#9dffb5',PI)}

  const n=32,top=-3.8,run=.3,x=-15.6,wide=2.5
  for(let j=0;j<n;j++){const y=(j+1)*DECK/n,z=top-(n-j-.5)*run;rail(x,y-.06,z,wide,.12,run+.03,0x6a7594);rail(x,y+.004,z-run/2+.02,wide,.02,.05,0xe2b355,'gold');if(j%2)rail(x,y/2-.06,z,wide-.1,max(.02,y-.12),run*2,0x27324f)}
  const L=hypot(n*run,DECK),tilt=Math.atan2(DECK,n*run)
  for(const e of sides){const o=rail(x+e*(wide/2+.03),DECK/2-.02,top-n*run/2,.09,.34,L,0x7a4f2c,'wood');o.rotation.x=-tilt;const r=shaft(x+e*(wide/2+.02),DECK/2+1.02,top-n*run/2,.075,L,.075,oak,'wood');r.rotation.x=PI/2-tilt;for(let j=0;j<=n;j+=mobile?4:2){const y=j*DECK/n,z=top-(n-j)*run;shaft(x+e*(wide/2+.02),y+.52,z,.03,1.05,.03,steel,'gold')}}
  a.wall([x+wide/2+.1,top],[x+wide/2+.1,top-n*run],4);a.wall([x-wide/2,top-n*run-.05],[x+wide/2+.1,top-n*run-.05],3)
  for(const e of sides)shaft(x+e*1.3,.55,top-n*run-.2,.1,1.1,.1,0xe2b355,'gold')
  const card=new T.Mesh(own(new T.PlaneGeometry(2.3,.62)),canvas(w,740,200,(p,W,h)=>{p.fillStyle='#f0cf6a';p.fillRect(0,0,W,h);p.fillStyle='#1d2c4a';p.font='900 74px Arial';p.textAlign='center';p.fillText('SLEEPING KIDS',W/2,88);p.fillStyle='#a03a28';p.font='800 44px Arial';p.fillText('UP THESE STAIRS',W/2,156)}));card.position.set(x,2.9,top-n*run-.55);card.rotation.y=PI;a.group.add(card)
  for(const e of sides)shaft(x+e*1.05,5.2,top-n*run-.55,.015,4,.015,steel,'gold')

  const gx=B-.1,gz=GATE.z;rail(gx,1.35,gz,.14,2.9,2.9,0x2c3240);for(const k of sides){rail(gx-.09,1.3,gz+k*.64,.08,2.5,1.22,0x8e2f27);rail(gx-.15,1.7,gz+k*.64,.03,.8,.5,0x33465f);rail(gx-.18,1.1,gz+k*.2,.06,.12,.7,steel,'gold')}
  a.sign('LOADING DOCK',gx-.18,3.05,gz,2.1,.3,'#15321f','#9dffb5',-PI/2);rail(gx-.3,3.32,gz,.3,.07,2.2,0xfff0d0,'glow');w.spill(gx-.5,3.2,gz,0xffc98a,1.8)
  const screen=new T.Mesh(own(new T.PlaneGeometry(6.4,3.6)),canvas(w,896,504,(p,W,h)=>{const g=p.createLinearGradient(0,0,0,h);g.addColorStop(0,'#dfe9ff');g.addColorStop(1,'#9db6ea');p.fillStyle=g;p.fillRect(0,0,W,h);p.fillStyle='#1b2c5c';p.font='900 84px Arial';p.textAlign='center';p.fillText('PLEASE STAY',W/2,190);p.fillText('BEHIND THE RAIL',W/2,296);p.fillStyle='#a3342a';p.font='800 46px Arial';p.fillText('2,000,000 VOLTS. ONE OF YOU.',W/2,410)},{lit:true}))
  screen.material.color.setScalar(.62);screen.position.set(B-.5,9.2,-26.4);screen.rotation.y=-PI/2-.18;a.group.add(screen)
  for(let j=0;j<6;j++){const z=-13.1-.32*(j%3),u=13.6+.9*(j/3|0),g=a.cluster(u,0,z);g.rotation.set(0,PI/2+.1*(j%3),0);chair(w,g)}
}
export function chair(w,g){
  const {rail,shaft}=w
  rail(0,.44,0,.42,.035,.4,0x6e7885,'stone',g);rail(0,.74,.2,.42,.2,.03,0x6e7885,'stone',g).rotation.x=.12
  for(const s of sides){shaft(s*.2,.43,.08,.026,.92,.026,steel,'gold',g).rotation.x=.24;shaft(s*.185,.22,-.02,.026,.52,.026,steel,'gold',g).rotation.x=-.5}
}

const LAMPS=[
  [0,3.1,-27,8.5,[2.9,.85,.24],.3],[0,13.2,-24.5,10.5,[1.5,1.65,2.1],.3],[-11.5,9,-34,13,[.24,.5,1.7],.4],[11.5,9,-34,13,[.5,.32,1.7],.4],
  [0,14.2,-31,7,[1,.5,.2],.3],[0,5.6,-15,12.5,[1.15,1.05,1.1],.16],[-13.6,4.2,-14.4,8,[1.5,1.1,.7],.3],[13.8,3.6,-15.5,7.5,[1.45,1.1,.72],.3],
  [0,9,-3.2,15,[.85,.78,1.05],.2],[6.4,3.1,-22.4,4.4,[.8,1.5,1.15],.6]
]
export function lightningTheater(m,a){
  const w=workshop(m,a,{daylight:false});w.m=m
  w.paint('cloth').vertexColors=false
  machine(w);booth(w);seats(w);house(w)
  const spots=[];for(let j=0;j<(m.game.mobile?34:62);j++){const row=j%2;spots.push([-13.6+(j>>1)*(30/(m.game.mobile?17:31))+row*.4,DECK+1.16+row*.2,-2.55+row*.95,(w.rand()-.5)*.4])}
  a.kids=crowd(w,beast,spots,[0x6fbf62,0x4fb0c0,0xf09a48,0xa983d6,0xe9d36a,0x74c9a0])
  w.finish()
  const shine=beams(w,[[[-5,13.4,-20.5],[-2.2,2,-30],1.5,0xff5a2c],[[5,13.4,-20.5],[2.2,2,-30],1.5,0xff8a3c],[[-9,13.4,-20.5],[-2.3,9.4,-31],1.7,0x4f7dff],[[9,13.4,-20.5],[2.3,9.4,-31],1.7,0xa54dff]])
  gel(w,LAMPS,{ambient:[.17,.18,.27],night:[.06,.075,.17],base:.3})
  const fire=bolts(w),power=a.power
  a.power=v=>{power(v);shine(.15+.85*v)};a.power(1)
  a.house=v=>{a.gel.gelAmb.value.set(.17+.55*v,.18+.5*v,.27+.4*v)}
  a.strike=(to,t=.7)=>{
    const s=to[0]<0?-1:1,from=[s*BALL+s*1.1,TOP-1.5,HUB.z+1.7]
    fire([[from,to,.075,15],[[-s*BALL-s*1.6,TOP-1,HUB.z+1.2],a.targets[s>0?0:1],.05,11],[[s*BALL+s*2,TOP+.3,HUB.z-.3],a.targets[s>0?3:2],.04,9],[from,[CAGE.x,4.1,CAGE.z],.035,9]],t)
  }
}
