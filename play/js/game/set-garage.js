import {workshop} from './set-workshop.js'
import {gel,canvas} from './set-stage.js'
import {stuntCar} from '../life/traffic-cars.js'

const {sin,cos,PI,min,max}=Math,tau=2*PI,sides=[-1,1]
const ink=0x16181d,steel=0x959ba3,grey=0x8d8b86,yellow=0xe2b02c,hide=0x3a3d45
export const CAB={x:-2.6,z:-11},DROP={x:3.1,z:-20.5}
let lot
export async function ready(m){
  const {T,mobile}=m.game
  const bays=[[0,[[-11.9,-5.4,1,0x1c2f52],[11.9,-8.2,-1,0xa9adb1],[-11.9,-25,1,0x6e1216]]],[1,[[11.9,-5.5,-1,0xe4e5e3],[-11.9,-19.4,1,0x46494d]]],[2,[[-11.9,-8.1,1,0x141518],[11.9,-22.2,-1,0x24382e],[11.9,-27.6,-1,0x6b6e71]]],[4,[[11.9,-16.6,-1,0x9a1a17]]]]
  const parked=await Promise.all(bays.map(([k,list])=>stuntCar(T,mobile,k,list.map(([x,z,s,paint])=>({x,z,yaw:s*PI/2,paint,lamps:0})),0)))
  lot={parked,van:await stuntCar(T,mobile,2,[{paint:0x9db4c4,lamps:1}]),mine:await stuntCar(T,mobile,2,[{paint:0x1d4a34,lamps:0}],0)}
}

function cab(w){
  const {T,a,own,mobile,profile,turned,tube,grid,shape}=w,{x:cx,z:cz}=CAB,den=a.cluster(0,0,0)
  const hung=make=>(x,y,z,b,h,d,c,k='stone',parent=den)=>make(x,y,z,b,h,d,c,k,parent),rail=hung(w.rail),shaft=hung(w.shaft),bud=hung(w.bud),put=(g,x,y,z,b,h,d,c,k='stone',parent=den)=>w.put(g,x,y,z,b,h,d,c,k,parent)
  const nest=(x,y,z)=>{const g=a.cluster(x,y,z);den.add(g);return g}
  const box=(x,y,z,b,h,d,c,k)=>rail(cx+x,y,cz+z,b,h,d,c,k)
  const pad=own(new T.MeshStandardMaterial({color:0xffffff,roughness:.72})),cushion=shape('cushion',()=>{const g=new T.SphereGeometry(.5,mobile?14:24,mobile?10:16),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=v=>Math.sign(v)*(2*Math.abs(v))**.42*.5;p.setXYZ(i,f(p.getX(i)),f(p.getY(i)),f(p.getZ(i)))}g.computeVertexNormals();return g})
  const soft=(x,y,z,b,h,d,c,tilt=0,parent)=>{const o=put(cushion,parent?x:cx+x,y,parent?z:cz+z,b,h,d,c,pad,parent||den);o.rotation.x=tilt;return o}
  box(0,.36,.5,1.72,.12,3.3,0x202228)
  for(const s of sides){
    soft(s*.41,.6,.02,.56,.24,.58,hide,-.1);soft(s*.41,1.02,.33,.54,.74,.2,hide,.2);soft(s*.41,1.49,.43,.3,.2,.12,0x31343b,.16)
    for(const e of sides){soft(s*.41+e*.235,.66,.02,.1,.2,.54,0x2c2f36,-.1);soft(s*.41+e*.23,1.02,.27,.09,.6,.16,0x2c2f36,.2)}
    soft(s*.84,.78,.18,.12,.66,1.5,0x4a4d55);box(s*.79,.86,.1,.1,.07,.62,0x5b5f68);box(s*.775,1,-.22,.03,.03,.16,steel,'gold')
    box(s*.86,1.13,.2,.06,.06,1.9,ink);soft(s*.84,.78,1.55,.12,.66,1.1,0x4a4d55)
    const pillar=tube('pillar'+s,[[s*.84,1.1,-1.02],[s*.79,1.42,-.74],[s*.7,1.74,-.34]],.045,10);put(pillar,cx,0,cz,1,1,1,0x6a6e77)
    box(s*.76,1.44,.56,.06,.66,.12,0x6a6e77).rotation.z=s*.16;box(s*.74,1.44,1.84,.07,.68,.12,0x6a6e77).rotation.z=s*.16
    box(s*.7,1.75,.8,.1,.07,2.3,0x7a7e87)
    soft(s*.38,1.69,-.22,.5,.03,.2,0x8c8f97,.24)
  }
  const roof=grid('roof',12,10,(u,v)=>[(u-.5)*1.48,.1*(1-(2*u-1)**2)*(.6+.4*sin(v*PI)),(v-.5)*2.3]);put(roof,cx,1.72,cz+.8,1,1,1,0x9a9da4,own(new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.95})))
  box(0,1.75,-.32,1.42,.07,.09,0x6a6e77);soft(0,1.72,.06,.24,.05,.3,0x7c8088)
  const dash=profile('dash',[[-.3,-.36],[.34,-.36],[.3,.02],[.17,.15],[-.05,.2],[-.3,.14]],1.64,.02),d=put(dash,cx,.97,cz-.98,1,1,1,0x24262c);d.rotation.y=-PI/2
  const face=box(0,1.03,-.68,.34,.24,.03,0x15171b);face.rotation.x=.2;box(0,1.06,-.662,.27,.14,.02,0x2e6ca0,'glow').rotation.x=.2
  for(let j=0;j<4;j++){const o=shaft(cx-.12+j*.08,.94,cz-.655,.045,.03,.045,steel,'gold');o.rotation.x=PI/2}
  for(const x of [-.7,-.22,.22,.7])box(x,1.06,-.7,.16,.07,.05,ink).rotation.x=.2
  const cowl=turned('cowl',[[.02,0],[.16,0],[.17,.02],[.17,.1],[0,.1]],20);put(cowl,cx-.41,1.13,cz-.86,1,1,.6,0x1b1d22).rotation.x=PI/2-.2
  for(const s of sides){const o=shaft(cx-.41+s*.075,1.14,cz-.75,.12,.012,.12,0xd9e8ff,'glow');o.rotation.x=PI/2+.2}
  const wheel=nest(cx-.41,1.02,cz-.5);wheel.rotation.x=-.42;a.wheel=wheel
  put(shape('helm',()=>new T.TorusGeometry(.19,.019,mobile?8:12,mobile?26:44)),0,0,0,1,1,1,0x1d1f24,pad,wheel)
  soft(0,0,-.02,.15,.12,.06,0x24262b,0,wheel);for(const q of [0,PI,-PI/2]){const o=rail(.1*cos(q),.1*sin(q),-.01,.14,.032,.02,0x2c2f35,'stone',wheel);o.rotation.z=q}
  shaft(cx-.41,.93,cz-.68,.07,.4,.07,ink).rotation.x=PI/2-.42
  soft(0,.62,.12,.2,.22,.9,0x2c2f36);shaft(cx,.84,cz-.28,.028,.28,.028,steel,'gold').rotation.x=.24;bud(cx,.98,cz-.315,.065,.075,.065,ink)
  put(turned('cup',[[0,0],[.033,0],[.045,.15],[.048,.155],[.048,.172],[.02,.178],[0,.178]],18),cx+.01,.73,cz+.02,1,1,1,0xb9b1a0);put(turned('sleeve',[[.0375,0],[.0445,.07]],18),cx+.01,.765,cz+.02,1,1,1,0x9b6a42)
  box(0,1.62,-.42,.26,.075,.03,0x1b1d22);box(0,1.62,-.403,.235,.055,.006,0x90a6b8,'gold');shaft(cx,1.69,cz-.39,.02,.1,.02,ink)
  const pine=w.profile('pine',[[0,.09],[.03,.04],[.016,.04],[.045,-.01],[.022,-.01],[.055,-.06],[.01,-.06],[.01,-.085],[-.01,-.085],[-.01,-.06],[-.055,-.06],[-.022,-.01],[-.045,-.01],[-.016,.04],[-.03,.04]],.006,.001);a.pine=nest(cx+.02,1.585,cz-.44);a.pine.scale.setScalar(.55);shaft(0,-.03,0,.003,.07,.003,ink,'stone',a.pine);put(pine,0,-.145,0,1,1,1,0x1d5c31,'stone',a.pine)
  soft(0,.66,1.32,1.52,.26,.54,hide,-.06);soft(0,1.02,1.66,1.5,.6,.2,hide,.2)
  const quilt=grid('quilt',mobile?20:44,mobile?10:20,(u,v)=>{const x=(u-.5)*1.25,z=(v-.5)*.62,puff=.02*Math.abs(sin(u*34)*sin(v*17)),edge=min(1,7*min(u,1-u,v*1.2,(1-v)*1.2));return [x,.16*edge+puff+.03*sin(x*7+z*4)*edge,z,.72+.5*puff/.02*.5]})
  put(quilt,cx+.02,.78,cz+1.3,1,1,1,0x3a5f9c,own(new T.MeshStandardMaterial({vertexColors:true,roughness:.95})));for(let j=0;j<3;j++)soft(.02,.82+j*.045,1.32,1.18-.06*j,.06,.52-.03*j,[0x34558c,0x3f66a6,0x2f4d80][j])
  box(0,1.44,1.9,1.34,.05,.06,0x6a6e77);box(0,1.12,1.9,1.5,.08,.08,0x6a6e77)
  const shell=own(new T.MeshStandardMaterial({color:0x1d4a34,roughness:.34,metalness:.15}));shell.userData.shine=[22,.5]
  const hood=grid('hood',mobile?14:26,mobile?8:14,(u,v)=>{const x=(u-.5)*1.76,z=-(1.12+v*1.12);return [x,1.1-.12*v**1.6-.1*(2*Math.abs(u-.5))**4-(v>.9?(v-.9)*1.1:0)+.018*Math.exp(-(((Math.abs(x)-.45)/.07)**2)),z]});put(hood,cx,0,cz,1,1,1,0xffffff,shell)
  const body=lot.mine.clone();body.position.set(cx,0,cz+.35);a.group.add(body);a.inside=v=>{den.visible=v;body.visible=!v};a.inside(false)
  for(const s of sides){
    box(s*1.02,1.12,-.84,.22,.15,.09,0x1d4a34);box(s*1.02,1.12,-.79,.18,.11,.01,0x8fa4b4,'gold')}
  a.wall([cx-1,cz-2.4],[cx+1,cz-2.4],1.6);a.wall([cx-1,cz-2.4],[cx-1,cz+2.9],1.6);a.wall([cx+1,cz-2.4],[cx+1,cz+2.9],1.6)
  w.shadows.push([cx,cz+.2,1,2.2])

  a.vest=nest(cx-.36,1.172,cz-.9);const red=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}))
  put(grid('fold',mobile?12:26,mobile?8:16,(u,v)=>{const x=(u-.5)*.46,z=(v-.5)*.3;return [x,.035*min(1,8*min(u,1-u,v,1-v))+.014*sin(x*26+z*9)*min(1,6*min(v,1-v)),z,.78+.3*sin(x*26+z*9)]}),0,0,0,1,1,1,0xc3211d,red,a.vest)
  const badge=canvas(w,160,160,(p,W)=>{p.fillStyle='#fff6df';p.beginPath();p.arc(80,80,78,0,tau);p.fill();p.fillStyle='#1d2c4a';p.textAlign='center';p.font='900 27px Arial';p.fillText('ASK ME',80,58);p.fillText('ABOUT',80,88);p.fillStyle='#b3261d';p.fillText('FOSSILS',80,118,140)},{alpha:true})
  const b=new T.Mesh(own(new T.CircleGeometry(.075,24)),badge);b.position.set(.05,.056,.03);b.rotation.set(-PI/2+.12,0,.16);a.vest.add(b)
}

export function museumGarage(m,a){
  const w=workshop(m,a,{daylight:false}),{T,own,mobile,rail,shaft,put,bud,surface,turned,rand}=w,B=15,D=36,H=3.25
  w.m=m;w.paint('cloth').vertexColors=false
  cab(w)
  for(const mesh of lot.parked){const o=mesh.clone();a.group.add(o)}
  a.van=a.cluster(DROP.x,0,-3);a.van.add(lot.van.clone());a.van.rotation.y=0
  surface('road',0x62615e,0,0,-D/2,B*2,D,'floor',4.2)
  for(const s of sides){surface('eggshell',0xa9a8a2,s*B,H/2,-D/2,D,H,-s*PI/2,2.4);rail(s*(B-.03),1.16,-D/2,.05,.34,D,0x2f6aa8);rail(s*(B-.035),1.36,-D/2,.05,.05,D,yellow)
    for(const z of [-5.4,-8.2,-16.6,-19.4,-22.2,-25,-27.6]){rail(s*13.9,.07,z,.18,.14,1.7,0xb9b6ac);rail(s*13.9,.115,z,.19,.03,.5,yellow)}
    for(let z=-4;z>-30;z-=2.77)if(!(z<-10.5&&z>-14.5))rail(s*11.9,.008,z,4.9,.014,.1,0xe8e6df)
  }
  for(const [z,q] of [[0,PI],[-D,0]])surface('eggshell',0xa9a8a2,0,H/2,z,B*2,H,q,2.4)
  surface('plaster',0x8a8984,0,H,-D/2,B*2,D,'ceiling',4)
  for(let z=-1.5;z>-D;z-=3)rail(0,H-.2,z,B*2,.42,.34,grey);for(const s of sides)rail(s*7.4,H-.3,-D/2,.5,.62,D,0x96948f)
  for(const s of sides)for(let j=0;j<4;j++){
    const x=s*7.4,z=-4.5-j*9;w.obstacle(x,z,.62,.62,3);rail(x,H/2,z,.58,H,.58,0x9d9b95);rail(x,.62,z,.6,1.2,.6,yellow);for(let k=0;k<3;k++)rail(x,.24+k*.38,z,.606,.13,.606,ink)
    a.sign('B'+(j+1+(s>0?4:0)),x-s*.31,2,z,.42,.42,'#1d4674','#c9d4de',-s*PI/2);a.sign('B'+(j+1+(s>0?4:0)),x,2,z+.31,.42,.42,'#1d4674','#c9d4de',0)
  }
  for(const [x,c,r] of [[-5.9,0xa82a20,.09],[5.8,0xa82a20,.09],[6.15,0x777c83,.13]]){const o=shaft(x,H-.52,-D/2,r,D,r,c);o.rotation.x=PI/2;for(let z=-2;z>-D;z-=4)shaft(x,H-.3,z,.02,.4,.02,ink)}
  for(const x of [-10.8,0,10.8])for(let z=-3;z>-D;z-=6){if(x===0&&z<-32)continue;rail(x,H-.48,z,.2,.07,1.5,0xd8dbe0);rail(x,H-.53,z,.13,.03,1.42,0xeaf3ff,'glow');w.spill(x,H-.58,z,0xa9c2e6,1.3)}
  for(let j=0;j<3;j++){const z=-7-j*8.5;rail(0,.008,z,.16,.014,1.9,0xeceae2);for(const s of sides)rail(s*.24,.008,z-.78,.16,.014,.8,0xeceae2).rotation.y=s*.62}
  for(let j=0;j<(mobile?10:26);j++){const o=shaft((rand()-.5)*24,.005,-2-rand()*31,.3+rand()*1.1,.006,.3+rand()*.8,0x55534f);o.rotation.y=rand()*6}

  const z=-D+.1;rail(0,1.55,z,7.4,3.1,.16,0x2a3240);for(const s of sides){rail(s*2.62,1.45,z+.1,1.5,2.6,.05,0xffe6b8,'glow');for(const k of sides)rail(s*2.62+k*.76,1.45,z+.16,.07,2.7,.08,steel,'gold')
    rail(s*.86,1.35,z+.1,1.5,2.5,.05,0xffeccb,'glow');for(const y of [.12,1.1,2.58])rail(s*.86,y,z+.16,1.56,.08,.08,steel,'gold');for(const k of sides)rail(s*.86+k*.76,1.35,z+.16,.07,2.5,.08,steel,'gold');rail(s*.17,1.15,z+.25,.05,.6,.06,steel,'gold');w.spill(s*1.7,1.5,z+.5,0xffd59a,4.4)}
  rail(0,2.92,z+.2,7.5,.5,.16,0x1b4f8f);a.sign('MUSEUM OF SCIENCE  ENTRANCE',0,2.92,z+.3,5.6,.34,'#1b4f8f','#ffffff',0)
  const easel=a.cluster(4.9,0,-D+2.2);easel.rotation.y=-.3;rail(0,1.2,0,1.1,.82,.04,0xf0cf6a,'stone',easel);for(const s of sides)shaft(s*.42,.62,-.06,.05,1.3,.05,oak(0x8a6238),'wood',easel)
  const card=new T.Mesh(own(new T.PlaneGeometry(1.04,.76)),canvas(w,416,304,(p,W,h)=>{p.fillStyle='#f0cf6a';p.fillRect(0,0,W,h);p.textAlign='center';p.fillStyle='#1d2c4a';p.font='900 52px Arial';p.fillText('CUB SCOUT',W/2,82);p.fillText('SLEEPOVER',W/2,140);p.fillStyle='#a03a28';p.font='800 31px Arial';p.fillText('Saturday 8:30 PM',W/2,196);p.fillText('This way!',W/2,246)}));card.position.set(0,1.2,.025);easel.add(card)
  for(let i=0;i<9;i++){const o=shaft(-4.4+.38*(i%4),.2+.3*(i/5|0),-D+1.6+.3*(i%3),.3,.58,.3,[0x2f5f9d,0x8c3a5b,0x3f7a4c,0xc28a2e][i%4]);o.rotation.set(PI/2,0,i)}
  w.finish()
  gel(w,[[0,3,-5,9,[.85,.95,1.1],.2],[0,3,-14,9.5,[.95,1.05,1.2],.2],[0,3,-24,10,[.95,1.05,1.2],.2],[-11,3,-9,9,[.6,.68,.8],.2],[11,3,-9,9,[.6,.68,.8],.2],[-11,3,-23,10,[.6,.68,.8],.2],[11,3,-23,10,[.6,.68,.8],.2],[0,1.9,-34,9,[1.9,1.4,.75],.4],[CAB.x,1.6,CAB.z-1.9,2.9,[.42,.4,.36],.4]],{ambient:[.2,.21,.24],night:[.1,.1,.12],base:.32})
}
const oak=c=>c
