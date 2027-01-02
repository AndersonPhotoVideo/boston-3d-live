import {workshop} from './set-workshop.js'
import {dinosaurs,beast} from './set-bones.js'
import {fossil,gel,beams,canvas,sleepers} from './set-stage.js'

const {sin,cos,PI,abs,min,max,hypot,sqrt}=Math,tau=2*PI,sides=[-1,1]
const ink=0x1c1b20,cream=0xcbbd9f,umber=0x4a3526,oak=0x8a6238,steel=0x8d9299,slate=0x3a3c42
const GAL=-22,HALL=-56,DEN=-64,END=-77,LOW=-1.5
export const TRIKE={x:-1.6,z:-40.5,yaw:-.92,len:8.9,wide:4.1,high:.42}
export const REX={x:-8.3,z:-50.4,yaw:-.62}
export const AISLE=[[0,-1],[0,-8],[1.9,-12],[1.9,-19],[.2,-23],[5.2,-27.5],[6.1,-33],[7.4,-38.5],[5.9,-44],[6.3,-49],[1.1,-52.4],[0,-56],[0,-64],[0,-69]]
export const BOARDS=[[1.9,-15.4,2.7,1.5,0],[3.1,-25.4,2.5,1.6,-.86],[6.9,-35.9,2.9,1.5,.2],[6,-46.6,2.9,1.5,0],[3.4,-51.1,2.4,1.7,.58]]

export const ready=dinosaurs
const swing=(x,z,q)=>(u,v)=>[x+u*cos(q)+v*sin(q),z-u*sin(q)+v*cos(q)]
function off(x,z,line=AISLE){
  let best=99
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],l=(c-a)**2+(d-b)**2,t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/l))
    best=min(best,hypot(x-a-(c-a)*t,z-b-(d-b)*t))
  }
  return best
}

function beastLine(p,kind,x,y,s,flip=1){
  const L={
    trike:[[0,-20],[9,-27],[24,-30],[40,-31],[52,-36],[58,-46],[66,-44],[69,-36],[82,-44],[74,-31],[84,-30],[78,-25],[80,-19],[70,-18],[60,-17],[57,-12],[58,0],[50,0],[49,-12],[28,-11],[27,0],[18,0],[18,-13],[6,-15],[-16,-9]],
    duck:[[0,-26],[16,-32],[34,-31],[46,-36],[54,-50],[60,-56],[70,-55],[79,-50],[78,-47],[67,-47],[62,-42],[55,-27],[49,-18],[48,-6],[50,0],[45,0],[44,-12],[34,-18],[30,-9],[32,0],[24,0],[23,-12],[16,-19],[-4,-19],[-34,-12]],
    rex:[[0,-31],[17,-35],[31,-41],[39,-51],[47,-56],[60,-54],[66,-48],[64,-44],[52,-43],[46,-36],[43,-30],[47,-27],[42,-26],[37,-23],[33,-14],[37,-2],[40,0],[29,0],[29,-12],[24,-19],[17,-12],[20,0],[11,0],[10,-14],[6,-23],[-16,-25],[-44,-20]]
  }[kind]
  p.beginPath()
  L.forEach(([u,v],i)=>{
    const [c,d]=L[(i+1)%L.length],X=x+flip*s*(u+c)/2,Y=y+s*(v+d)/2
    i?p.quadraticCurveTo(x+flip*s*u,y+s*v,X,Y):p.moveTo(X,Y)
  })
  p.closePath();p.fill()
}
function mural(w,i){
  const {rand}=w
  return canvas(w,1024,512,(p,W,H)=>{
    const set=[
      [['#27304f','#b5674c','#f3bd74','#f7dca4'],'#8d6a62','#4a5147','#1e2a22'],
      [['#3a6a86','#8fb6b0','#dcd9ac','#f0e2b0'],'#7c9a90','#476650','#1c3324'],
      [['#1d2340','#4c3a62','#a8575a','#eda266'],'#5d4560','#33384a','#141c22'],
      [['#4c7a8a','#a9c3a8','#ead79a','#f5e6bd'],'#96a184','#5f7448','#26361d']
    ][i%4]
    const sky=p.createLinearGradient(0,0,0,H*.68)
    set[0].forEach((c,j)=>sky.addColorStop(j/3,c));p.fillStyle=sky;p.fillRect(0,0,W,H)
    const sx=W*(.22+.19*i),glow=p.createRadialGradient(sx,H*.5,4,sx,H*.5,H*.62)
    glow.addColorStop(0,'#fff3c9e0');glow.addColorStop(.12,'#ffe3a088');glow.addColorStop(1,'#ffd08000');p.fillStyle=glow;p.fillRect(0,0,W,H)
    for(let j=0;j<46;j++){
      const y=H*(.06+.42*rand()),l=60+rand()*220
      p.fillStyle=j%3?'#ffffff1a':'#3a294018';p.beginPath();p.ellipse(rand()*W,y,l,3+rand()*9,0,0,tau);p.fill()
    }
    const ridge=(base,amp,c,f)=>{p.fillStyle=c;p.beginPath();p.moveTo(0,H);for(let x=0;x<=W;x+=8)p.lineTo(x,base+amp*(sin(x*f+i*2)+.5*sin(x*f*2.7+i)+.22*sin(x*f*8)));p.lineTo(W,H);p.fill()}
    ridge(H*.55,18,set[1]+'aa',.006)
    const vx=W*(.72-.13*i)
    p.fillStyle=set[1];p.beginPath();p.moveTo(vx-210,H*.62);p.quadraticCurveTo(vx-60,H*.5,vx-26,H*.27);p.lineTo(vx+22,H*.275);p.quadraticCurveTo(vx+70,H*.5,vx+240,H*.62);p.fill()
    for(let j=0;j<34;j++){
      const t=j/34;p.fillStyle=j%2?'#f6d9b822':'#4b3a4426'
      p.beginPath();p.arc(vx-4-t*150+rand()*36,H*(.27-.22*t)+rand()*16,8+t*50*rand(),0,tau);p.fill()
    }
    ridge(H*.62,9,set[2]+'cc',.013)
    p.fillStyle=set[0][2]+'a8';p.fillRect(0,H*.66,W,H*.13)
    for(let j=0;j<420;j++){p.fillStyle=j%2?'#fff4cf4a':set[2]+'55';p.fillRect(rand()*W,H*(.66+.13*rand()),8+rand()*46,1+rand()*1.6)}
    const conifer=(x,y,h,c)=>{
      p.fillStyle=c;p.fillRect(x-h*.012,y-h,h*.024,h)
      for(let j=0;j<15;j++){
        const t=j/15,r=h*.24*(1-t)**.8+h*.025,v=y-h*(.16+.84*t)
        p.beginPath();p.moveTo(x,v-h*.09);p.quadraticCurveTo(x+r*.5,v,x+r*(.8+.3*rand()),v+h*.03);p.quadraticCurveTo(x,v+h*.012,x-r*(.8+.3*rand()),v+h*.03);p.quadraticCurveTo(x-r*.5,v,x,v-h*.09);p.fill()
      }
    }
    for(let j=0;j<22;j++)conifer(W*rand(),H*(.66+.03*rand()),60+rand()*90,set[2])
    p.fillStyle=set[3]+'d8'
    beastLine(p,['duck','trike','rex','duck'][i%4],W*.3,H*.81,1.5+.2*(i%2));beastLine(p,['duck','trike','duck','trike'][i%4],W*.52,H*.78,1.05,i%2?-1:1)
    ridge(H*.83,10,set[3],.011)
    beastLine(p,['trike','duck','trike','rex'][i%4],W*(.62+.06*i),H*.95,2.5,i%2?1:-1)
    for(let j=0;j<7;j++)conifer(W*(.02+.16*j+.05*rand()),H*.98,230+rand()*230,set[3])
    for(let j=0;j<46;j++){
      const x=W*rand(),y=H*(.93+.09*rand()),r=34+rand()*74
      p.lineWidth=1.7;p.strokeStyle=['#33492a','#1b2a19','#4f6433','#26391f'][j%4]
      for(let k=0;k<9;k++){
        const q=-PI*(.08+.84*k/8),ex=x+r*cos(q),ey=y+r*sin(q)*.9+r*.18
        p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+r*.5*cos(q),y+r*.95*sin(q),ex,ey);p.stroke()
        for(let n=2;n<9;n++){
          const t=n/9,X=(1-t)**2*x+2*t*(1-t)*(x+r*.5*cos(q))+t*t*ex,Y=(1-t)**2*y+2*t*(1-t)*(y+r*.95*sin(q))+t*t*ey,l=r*.15*(1-t*.75)
          p.beginPath();p.moveTo(X-l*sin(q)*.7,Y+l*.8);p.lineTo(X,Y);p.lineTo(X+l*sin(q)*.7,Y+l*.9);p.stroke()
        }
      }
    }
    for(let j=0;j<5200;j++){p.fillStyle=j%3?'#fff2c80d':'#1a0f1812';p.fillRect(rand()*W,rand()*H,2+rand()*12,1+rand()*2)}
  })
}
function panel(w,lines,bg,{wide=512,high=256,rule}={}){
  return canvas(w,wide,high,(p,W,H)=>{
    p.fillStyle=bg;p.fillRect(0,0,W,H)
    if(rule){p.fillStyle=rule;p.fillRect(0,H*.9,W,H*.1)}
    for(const [text,x,y,size,c,font='800',align='left'] of lines){p.fillStyle=c;p.font=`${font} ${size}px Arial, Helvetica, sans-serif`;p.textAlign=align;p.textBaseline='middle';p.fillText(text,W*x,H*y,W*(align==='left'?.94-x:.92))}
  })
}

function frond(w){
  const {T,own,mobile}=w,p=[],c=[],col=new T.Color(),V=(r,q,t)=>{const d=r*t,y=r*(.95*t-.82*t*t);return [d*cos(q),y,d*sin(q)]}
  const F=mobile?7:11,N=mobile?6:10
  for(let k=0;k<F;k++){
    const q=k*tau/F+.3*sin(k*5),r=.8+.25*sin(k*3.1)
    for(let n=0;n<N;n++){
      const t=(n+.5)/N,a=V(r,q,t),b=V(r,q,min(1,t+.9/N)),l=.17*sin(PI*min(1,t*.85+.17))
      col.setHSL(.27+.05*sin(k),.34,.17+.13*t)
      for(const s of sides){p.push(...a,...b,a[0]+(b[0]-a[0])*1.4-s*l*sin(q),a[1]-.05,a[2]+(b[2]-a[2])*1.4+s*l*cos(q));for(let i=0;i<3;i++)c.push(col.r,col.g,col.b)}
    }
  }
  const g=own(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
  return g
}
function trunk(w,i){
  return w.grid('trunk'+i,w.mobile?14:34,w.mobile?8:20,(u,v)=>{
    const q=u*tau,bark=.5+.5*sin(q*9+2.4*sin(v*7+i)+sin(v*23)*.7),r=(.33+.24*(1-v)**5+.05*sin(q*3+i))*(.9+.13*bark)
    return [r*cos(q)+.16*sin(v*2.2+i),v*7.2,r*sin(q),.4+.62*bark]
  })
}
function planter(w,x,z,rx,rz,n,fern,soil){
  const {shaft,put,rand,bud,mobile}=w
  w.a.wall([x-rx*.8,z],[x+rx*.8,z],.9);w.a.wall([x,z-rz*.8],[x,z+rz*.8],.9)
  w.shadows.push([x,z,rx*.7,rz*.7])
  shaft(x,.13,z,rx*2,.26,rz*2,umber);shaft(x,.265,z,rx*2.03,.05,rz*2.03,oak,'wood');shaft(x,.27,z,rx*1.9,.06,rz*1.9,0x2c221a)
  for(let j=0;j<n;j++){
    const q=j*2.4,r=.82*sqrt((j+.4)/n),o=put(fern,x+rx*r*cos(q),.3,z+rz*r*sin(q),1,1,1,0xffffff,soil)
    o.scale.setScalar(.62+.5*rand());o.rotation.y=q
  }
  for(let j=0;j<(mobile?5:11);j++){const q=j*1.9+.6,r=.9;bud(x+rx*r*cos(q)*.9,.32,z+rz*r*sin(q)*.9,.18+.16*rand(),.15,.2+.1*rand(),j%2?0x6a6258:0x574f48)}
}
function fence(w,P,q,hu,hv,glass){
  const {rail,shaft,put,shape,T,a}=w,pane=shape('pane',()=>new T.PlaneGeometry())
  const c=[[-hu,-hv],[hu,-hv],[hu,hv],[-hu,hv]]
  c.forEach(([u,v],i)=>{
    const [s,t]=c[(i+1)%4],l=hypot(s-u,t-v),n=Math.round(l/1.3),turn=q+(i%2?PI/2:0)
    a.wall(P(u,v),P(s,t),1.06)
    for(let j=0;j<n;j++){
      const k=j/n,m=(j+.5)/n,[x,z]=P(u+(s-u)*k,v+(t-v)*k),[X,Z]=P(u+(s-u)*m,v+(t-v)*m)
      shaft(x,.53,z,.05,1.06,.05,steel,'gold');shaft(x,.012,z,.15,.024,.15,steel,'gold')
      put(pane,X,.55,Z,l/n-.1,.8,1,0xffffff,glass).rotation.y=turn
    }
    const [X,Z]=P((u+s)/2,(v+t)/2),o=rail(X,1.07,Z,l+.05,.05,.075,oak,'wood');o.rotation.y=turn
  })
}
function cabinet(w,x,z,q,i,glass,label){
  const {rail,bud,put,shaft,tube,shape,T}=w,pane=shape('pane',()=>new T.PlaneGeometry())
  w.obstacle(x,z,1.12,1.12,1.9)
  rail(x,.45,z,1.02,.9,1.02,slate).rotation.y=q;rail(x,.05,z,1.1,.1,1.1,ink).rotation.y=q;rail(x,.925,z,1.1,.05,1.1,steel,'gold').rotation.y=q
  rail(x,1.82,z,1.1,.07,1.1,ink).rotation.y=q;shaft(x,1.775,z,.34,.02,.34,0xffe9c4,'glow')
  const P=swing(x,z,q)
  for(const s of sides)for(const t of sides){const [u,v]=P(s*.51,t*.51);rail(u,1.37,v,.035,.88,.035,ink).rotation.y=q}
  for(let k=0;k<4;k++){const [u,v]=P(.5*sin(k*PI/2),.5*cos(k*PI/2));put(pane,u,1.37,v,.98,.86,1,0xffffff,glass).rotation.y=q+k*PI/2}
  shaft(x,.985,z,.62,.07,.62,0x2a2d33)
  if(i%4===0){
    const coil=tube('ammonite',Array.from({length:34},(_,j)=>{const t=j/33,r=.055+.25*t**1.5;return [r*cos(t*tau*2.35),r*sin(t*tau*2.35),0]}),.052,64)
    for(const [r,s] of [[0,1],[.6,.82]])put(coil,x,1.33,z+.0,s,s,1.1,r?0x8d6b48:0xa98458).rotation.set(0,q+r*.05,r)
  }else if(i%4===1){
    for(let j=0;j<7;j++){const k=j*2.4,r=j?.19:0;bud(x+r*cos(k),1.1,z+r*sin(k),.2,.17,.27,j%2?0xb8a284:0xa08c70).rotation.y=k}
    shaft(x,1.04,z,.74,.05,.74,0x6b5a45)
  }else if(i%4===2){
    put(w.turned('tooth',[[0,0],[.1,.02],[.105,.1],[.09,.26],[.055,.42],[0,.53]],12),x,1.02,z,1,1,.62,0xd6c39c).rotation.z=.12
  }else{
    put(tube('claw',[[-.24,.02,0],[-.2,.25,0],[.02,.4,0],[.22,.3,0],[.3,.1,0]],.058,24),x,1.02,z,1,1,.8,0x4d3c31).rotation.y=q
  }
  const [u,v]=P(0,.56),s=w.a.sign(label,u,.79,v,.72,.13,'#1d2026','#e9dcc0',q);s.rotation.order='YXZ'
}
function ptero(w){
  return w.grid('ptero',w.mobile?18:34,w.mobile?4:7,(u,v)=>{
    const s=u*2-1,k=abs(s),chord=.95*(1-k)**.6*(1-.35*k)+.03,lead=.34-.55*k+.35*sin(k*PI)
    return [lead-chord*v,.3*sin(k*2.1)-.42*k*k-.1*sin(v*PI)*(1-k),s*2.55,.62+.28*sin(k*40)*.25+.2*v]
  })
}

function hall(w){
  const {T,a,own,mobile,rail,shaft,put,bud,surface,part,rand}=w,B=13,mid=(GAL+HALL)/2,long=GAL-HALL
  const glass=own(new T.MeshStandardMaterial({color:0xa9c6d8,roughness:.08,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide}))
  a.glass=glass
  const bone=own(fossil(T,{key:'bone',cracks:.5})),hide=own(fossil(T,{key:'hide',rough:.62,bump:.02,cracks:.3,scales:mobile?9:15}))
  const P=swing(TRIKE.x,TRIKE.z,TRIKE.yaw),q=TRIKE.yaw,L=TRIKE.len,D=TRIKE.wide,H=TRIKE.high
  w.shadows.push([TRIKE.x,TRIKE.z,2.9,2.9])
  rail(TRIKE.x,H/2+.04,TRIKE.z,L-.1,H-.08,D-.1,0x24262c).rotation.y=q
  for(const s of sides){
    let [x,z]=P(0,s*D/2);rail(x,H/2+.07,z,L+.12,H-.1,.13,oak,'wood').rotation.y=q;rail(x,.035,z,L-.1,.045,.05,0x3f7dff,'glow').rotation.y=q
    ;[x,z]=P(s*L/2,0);rail(x,H/2+.07,z,.13,H-.1,D+.12,oak,'wood').rotation.y=q;rail(x,.035,z,.05,.045,D-.1,0x3f7dff,'glow').rotation.y=q
  }
  const sand=w.grid('sand',mobile?24:52,mobile?12:26,(u,v)=>{const X=(u-.5)*(L-.2),Z=(v-.5)*(D-.2);return [X,.03+.035*sin(X*2.1+Z*3)+.022*sin(X*7+Z*5),Z,.8+.2*sin(X*9+Z*11)]})
  put(sand,TRIKE.x,H,TRIKE.z,1,1,1,0x6f6a66,'cloth').rotation.y=q
  const frame=new T.Group();frame.position.set(TRIKE.x,H+.04,TRIKE.z);frame.rotation.y=q;a.group.add(frame)
  const body=new T.Mesh(own(beast(T,'body',mobile)),bone),skull=new T.Mesh(own(beast(T,'skull',mobile)),bone)
  skull.position.set(1.97,1.5,0);skull.rotation.z=-.12;frame.add(body,skull);a.skull=skull
  for(const [u,h] of [[1.2,1.28],[.2,1.5],[-.75,1.42],[-1.9,1.05],[2.35,1.32]]){
    const [x,z]=P(u,0);shaft(x,H+h/2,z,.045,h,.045,0x15161a,'gold');shaft(x,H+.05,z,.3,.03,.3,0x15161a)
  }
  fence(w,P,q,L/2+.55,D/2+.55,glass)
  for(const [u,v,t] of [[L/2+.62,0,PI/2],[0,D/2+.62,0]]){
    const [x,z]=P(u,v),o=new T.Mesh(own(new T.PlaneGeometry(1.15,.5)),a.labels[0]);o.position.set(x,.98,z);o.rotation.order='YXZ';o.rotation.set(-.72,q+t,0);a.group.add(o)
    rail(...[x,.95,z],1.22,.03,.56,ink).rotation.set(-.72+PI/2,q+t,0,'YXZ')
  }
  const R=swing(REX.x,REX.z,REX.yaw)
  w.shadows.push([REX.x,REX.z,2,2])
  for(const [y,k,h,c] of [[.13,1,.26,umber],[.285,1.02,.05,oak],[.31,.95,.03,0x4e4638]]){const o=shaft(REX.x,y,REX.z,6.6*k,h,3.1*k,c,c===oak?'wood':'stone');o.rotation.y=REX.yaw}
  for(let i=0;i<14;i++){const t=i*tau/14,o=P=>P,[x,z]=R(3.3*cos(t),1.55*sin(t)),[X,Z]=R(3.3*cos(t+tau/14),1.55*sin(t+tau/14));a.wall([x,z],[X,Z],1);o(0);shaft(x,.58,z,.045,.72,.045,steel,'gold');const l=hypot(X-x,Z-z),b=rail((x+X)/2,.93,(z+Z)/2,l,.045,.05,oak,'wood');b.rotation.y=-Math.atan2(Z-z,X-x)}
  const rex=new T.Mesh(own(beast(T,'rex',mobile)),hide);rex.position.set(REX.x,.32,REX.z);rex.rotation.y=REX.yaw;a.group.add(rex);a.rex=rex
  const fern=frond(w),leaf=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}))
  for(let i=0;i<9;i++){const t=i*2.1,[x,z]=R(2.75*cos(t),1.2*sin(t)),o=put(fern,x,.33,z,1,1,1,0xffffff,leaf);o.scale.setScalar(.5+.4*rand());o.rotation.y=t}
  for(const [x,z,rx,rz,n] of [[11.1,-24.6,1.5,1.6,9],[-11.1,-24.6,1.5,1.6,9],[11.4,-54.2,1.35,1.5,8],[-11.6,-38.2,1.1,2.1,8],[11.7,-41,1,1.9,7]]){
    planter(w,x,z,rx,rz,mobile?Math.ceil(n*.6):n,fern,leaf)
    put(trunk(w,abs(x+z)|0),x+.1,.2,z+.1,1,1,1,0x6d4f3a,'cloth')
  }
  const tags=['AMMONITE','HADROSAUR NEST','REX TOOTH','SICKLE CLAW']
  ;[[-9.8,-28.6,.2],[11.4,-31,-PI/2],[11.4,-35.4,-PI/2],[11.5,-46.2,-PI/2],[11.5,-50,-PI/2],[-11.4,-33.3,PI/2],[-2.9,-53.6,0]].forEach(([x,z,t],i)=>cabinet(w,x,z,t,i,glass,tags[i%4]))
  const wing=ptero(w)
  a.flyers=[[4.6,5.3,-31,.7,1],[-5.4,5.1,-33.4,2.1,.84],[2.2,5.5,-47.5,-.9,.9]].map(([x,y,z,t,k])=>{
    const g=a.cluster(x,y,z);g.rotation.set(0,t,.12);g.scale.setScalar(k)
    put(wing,0,0,0,1,1,1,0x9b6a4c,'cloth',g)
    bud(.02,-.05,0,.95,.3,.34,0x7c523b,'stone',g);bud(.62,.05,0,.5,.17,.17,0x8a5f45,'stone',g).rotation.z=.25
    bud(1,.16,0,.56,.17,.15,0xa9704d,'stone',g);put(w.turned('beak',[[0,0],[.07,.02],[.045,.3],[.012,.62],[0,.66]],8),1.15,.15,0,1,1,.8,0xc98f5e,'stone',g).rotation.z=-PI/2-.08
    put(w.turned('beak',[]),.9,.24,0,.8,.75,.7,0xb34a32,'stone',g).rotation.z=PI/2-.45
    for(const s of sides)shaft(-.75,-.16,s*.1,.05,.62,.05,0x7c523b,'stone',g).rotation.z=-1.2
    for(const s of sides)shaft(0,1.2,s*.9,.008,2.5,.008,0x6d7076,'stone',g)
    return g
  })
  for(const s of sides){
    a.wall([s*B,GAL],[s*B,HALL],8)
    surface('eggshell',cream,s*B,3.6,mid,long,7.2,-s*PI/2,3.4)
    for(const [y,h,d,c] of [[.5,1,.1,0x5b4130],[.06,.12,.17,ink],[1.03,.07,.15,oak],[4.93,.07,.12,oak],[6.9,.16,.2,ink]])rail(s*(B-d/2),y,mid,d,h,long,c,c===oak||c===0x5b4130?'wood':'stone')
    for(let i=0;i<4;i++){
      const z=-26.6-i*8.2,o=new T.Mesh(w.shape('mural',()=>new T.PlaneGeometry(7.1,3.5)),a.murals[(i+(s>0?2:0))%4]);o.position.set(s*(B-.06),3.03,z);o.rotation.y=-s*PI/2;a.group.add(o)
      for(const e of sides){rail(s*(B-.07),3.03,z+e*3.6,.1,3.7,.1,oak,'wood');rail(s*(B-.07),3.03+e*1.8,z,.1,.1,7.3,oak,'wood')}
      rail(s*(B-.7),5.3,z,.1,.09,5.6,ink);rail(s*(B-.66),5.25,z,.05,.03,5.5,0xffd9a0,'glow')
      for(const e of sides)rail(s*(B-.35),5.34,z+e*2.3,.7,.04,.04,ink)
    }
  }
  for(const [z,t,hole] of [[GAL,PI,4.6],[HALL,0,2.6]]){
    const side=B-hole
    for(const s of sides){
      surface('eggshell',cream,s*(hole+side/2),3.6,z,side,7.2,t,3.4)
      a.wall([s*hole,z],[s*B,z],8)
      rail(s*(hole+side/2),.5,z+(t?-.05:.05),side,1,.1,0x5b4130,'wood');rail(s*(hole+side/2),1.03,z+(t?-.08:.08),side,.07,.15,oak,'wood')
      rail(s*(hole+.09),1.75,z,.24,3.5,.55,oak,'wood')
    }
    surface('eggshell',cream,0,5.35,z,hole*2,3.7,t,3.4)
    rail(0,3.58,z,hole*2+.5,.24,.58,oak,'wood')
  }
  const title=(t,x,y,z,b,h,q)=>{const o=new T.Mesh(own(new T.PlaneGeometry(b,h)),t);o.position.set(x,y,z);o.rotation.y=q;a.group.add(o);return o}
  title(a.labels[1],0,4.62,HALL+.09,7.6,1.36,0);title(a.labels[2],-8.7,2.72,HALL+.08,3.7,2.1,0);title(a.labels[3],8.4,2.72,HALL+.08,3.7,2.1,0)
  title(a.labels[1],0,4.62,GAL-.09,7.6,1.36,PI)
  surface('carpet',0x6d625c,0,0,mid,B*2,long,'floor',3.2)
  rail(0,7.3,mid,B*2,.16,long,0x17161c)
  for(let z=GAL-1.5;z>HALL;z-=4)rail(0,6.9,z,B*2,.66,.42,0x3c3835)
  for(const x of [-8.6,0,8.6])rail(x,6.98,mid,.38,.5,long,0x35312f)
  for(const x of [-4.4,4.4])shaft(x,6.5,mid,.07,long,.07,ink).rotation.x=PI/2
  const cans=[]
  for(const [x,z,u,v,y,c,r] of [[4.4,-35,.2,-38.9,1.5,0xffe2b0,1.35],[-4.4,-36.5,-1.3,-40,1.4,0x6a4cff,1.6],[4.4,-45,-.6,-41.6,1,0x2f6bff,1.7],[-4.4,-47,-7.2,-50,1.9,0xffc27a,1.3],[-4.4,-52.8,-8.7,-50.6,1.2,0xb33cff,1.5],[4.4,-28,7.3,-30,0,0x3f58ff,1.9],[4.4,-51,6.2,-49,0,0x7a3cff,1.9],[-4.4,-28.5,-7.6,-31.5,0,0x3f58ff,1.9]]){
    const d=new T.Vector3(u-x,y-6.4,v-z).normalize(),o=shaft(x,6.3,z,.24,.42,.24,ink);o.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d)
    const e=shaft(x+d.x*.22,6.3+d.y*.22,z+d.z*.22,.2,.012,.2,c,'glow');e.quaternion.copy(o.quaternion)
    w.spill(x+d.x*.26,6.3+d.y*.26,z+d.z*.26,c,1.1);cans.push([[x+d.x*.2,6.3+d.y*.2,z+d.z*.2],[u,y-.9,v],r,c])
  }
  a.beams=cans
  part(0,0,0,.001,.001,.001,0)
  for(const [x,z,b,d,t] of BOARDS){
    const Q=swing(x,z,t)
    for(let j=0;j<6;j++){const [u,v]=Q(0,(j-2.5)*d/6),o=rail(u,.016+.006*(j%2),v,b,.032,d/6-.025,[0x80552f,0x6b4426,0x92653b][j%3],'wood');o.rotation.y=t;for(const s of sides){const [X,Z]=Q(s*(b/2-.09),(j-2.5)*d/6);bud(X,.037,Z,.03,.012,.03,0x2b2624)}}
    for(const s of sides){const [u,v]=Q(0,s*(d/2+.03)),o=rail(u,.012,v,b+.1,.028,.05,0xd9a63a);o.rotation.y=t}
  }
}

function gallery(w){
  const {T,a,own,mobile,rail,shaft,put,bud,surface,obstacle,turned,tube,rand}=w,B=7,long=-GAL
  for(const s of sides){
    a.wall([s*B,0],[s*B,GAL],5)
    surface('eggshell',0x8e9aa6,s*B,2.1,GAL/2,long,4.2,-s*PI/2,3.4)
    for(const [y,h,d,c] of [[.07,.14,.14,ink],[.55,.05,.1,steel],[4.05,.14,.16,slate]])rail(s*(B-d/2),y,GAL/2,d,h,long,c)
    a.wall([s*4.6,GAL],[s*B,GAL],5);surface('eggshell',0x8e9aa6,s*5.8,2.1,GAL,2.4,4.2,0,3.4)
  }
  surface('eggshell',0x8e9aa6,0,3.85,GAL,9.2,.7,0,3.4)
  surface('eggshell',0x8e9aa6,0,2.1,0,B*2,4.2,PI,3.4)
  for(const s of sides){rail(s*.98,1.25,-.1,1.86,2.5,.09,0x33373d);rail(s*.98,1.55,-.17,1.5,1.5,.02,0x6c8292);rail(s*.14,1.1,-.2,.05,.9,.06,steel,'gold')}
  rail(0,2.72,-.12,4.1,.3,.12,0x23272c);a.sign('EXIT TO GARAGE',0,2.72,-.2,2.2,.24,'#15321f','#9dffb5',PI)
  surface('tile',0x9b9a94,0,0,GAL/2,B*2,long,'floor',5.2,[.8,.8,.8])
  rail(0,4.28,GAL/2+.12,B*2,.16,long-.24,0x23252b)
  for(let z=-1.1;z>GAL;z-=2.2)rail(0,4.13,z,B*2,.12,.07,slate)
  for(let x=-6;x<=6;x+=2)rail(x,4.13,GAL/2+.12,.07,.12,long-.24,slate)
  for(const x of [-3.5,3.5])for(let z=-2.2;z>GAL;z-=4.4){rail(x,4.07,z,.5,.05,1.9,0xe9f1ff,'glow');w.spill(x,4,z,0x9fb4d8,1.7)}

  const cx=-3.9,cz=-11.4
  w.shadows.push([cx,cz,1.5,1.5])
  for(let i=0;i<12;i++){const q=i*tau/12,r=2.25;a.wall([cx+r*cos(q),cz+r*sin(q)],[cx+r*cos(q+tau/12),cz+r*sin(q+tau/12)],2.2)}
  const hull=canvas(w,1024,512,(p,W,H)=>{
    p.fillStyle='#8f8276';p.fillRect(0,0,W,H)
    for(let j=0;j<2600;j++){p.fillStyle=['#5b463a30','#c4b6a02c','#3c2f2a2c','#a5744a26'][j%4];p.fillRect(rand()*W,rand()*H,2+rand()*46,2+rand()*60)}
    for(let j=0;j<46;j++){const x=rand()*W;const g=p.createLinearGradient(0,H,0,H*.3);g.addColorStop(0,'#2a1c1660');g.addColorStop(1,'#2a1c1600');p.fillStyle=g;p.fillRect(x,H*.2,6+rand()*40,H)}
    p.strokeStyle='#33281fa8';p.lineWidth=2;for(let j=0;j<=16;j++){p.beginPath();p.moveTo(j*W/16,0);p.lineTo(j*W/16,H);p.stroke()}
    for(const y of [.24,.5,.76]){p.beginPath();p.moveTo(0,y*H);p.lineTo(W,y*H);p.stroke()}
    p.fillStyle='#241b16c0';for(let j=0;j<16;j++)for(let k=0;k<26;k++){p.fillRect(j*W/16+5,k*H/26,2.4,2.4);p.fillRect((j+1)*W/16-7,k*H/26,2.4,2.4)}
    p.fillStyle='#17141a';p.strokeStyle='#c9bba2';p.lineWidth=7
    for(const u of [.08,.25,.42]){p.beginPath();p.roundRect(W*u,H*.38,54,74,18);p.fill();p.stroke()}
    p.beginPath();p.roundRect(W*.205,H*.24,150,190,34);p.lineWidth=5;p.stroke()
  })
  hull.roughness=.5
  const pod=new T.Mesh(own(new T.LatheGeometry([[0,-.32],[.9,-.24],[1.62,-.06],[1.95,.16],[1.96,.3],[1.9,.42],[.62,2.62],[.54,2.72],[.5,2.96],[.33,3.04],[0,3.05]].map(p=>new T.Vector2(...p)),mobile?24:48)),hull)
  pod.position.set(cx,.66,cz);pod.rotation.y=.9;a.group.add(pod)
  for(let i=0;i<4;i++){const q=i*PI/2+.5;shaft(cx+1.35*cos(q),.3,cz+1.35*sin(q),.16,.6,.16,slate);rail(cx+1.35*cos(q),.03,cz+1.35*sin(q),.5,.06,.5,ink)}
  shaft(cx,.05,cz,4.4,.1,4.4,0x2a3e63);shaft(cx,.105,cz,4.25,.02,4.25,0x394f78)
  for(let i=0;i<12;i++){const q=i*tau/12;shaft(cx+2.2*cos(q),.5,cz+2.2*sin(q),.045,.9,.045,steel,'gold')}
  put(w.shape('hoop',()=>new T.TorusGeometry(1,.012,6,mobile?28:56)),cx,.95,cz,2.2,2.2,2.2,steel,'gold').rotation.x=PI/2

  const dx=4.7,dz=-5.2
  obstacle(dx,dz,1.1,3.2,.95)
  rail(dx,.74,dz,.95,.05,3.1,0xd8d2c4);rail(dx,.4,dz,.84,.66,2.98,0x3b6a4b,'cloth')
  for(let j=0;j<12;j++)rail(dx-.44,.4,dz-1.38+j*.25,.03,.67,.12,0x315a40)
  const card=new T.Mesh(own(new T.PlaneGeometry(2.7,.52)),a.labels[4]);card.position.set(dx-.47,.45,dz);card.rotation.y=-PI/2;a.group.add(card)
  for(let j=0;j<7;j++){const z=dz-1.3+j*.36;rail(dx+.1,.78,z,.3,.018,.22,[0xf1ede0,0xf4d35e,0xe7e7ef][j%3]).rotation.y=rand()-.5}
  for(let j=0;j<18;j++)shaft(dx-.24+.12*(j%3),.84,dz+1.02+.075*(j/3|0),.02,.16,.02,[0x54ff9a,0xff66c8,0x66d0ff][j%3],'glow').rotation.z=(rand()-.5)*.5
  shaft(dx+.2,.95,dz-1.1,.34,.38,.34,0xd36a2a);shaft(dx+.2,1.16,dz-1.1,.37,.05,.37,0xf3efe2)
  for(const s of sides)shaft(dx+1.1,1.5,dz+s*1.7,.05,3,.05,steel,'gold')
  const flag=new T.Mesh(own(new T.PlaneGeometry(3.3,1)),a.labels[5]);flag.position.set(dx+1.08,2.45,dz);flag.rotation.y=-PI/2;a.group.add(flag)
  for(let i=0;i<(mobile?10:22);i++){
    const x=5.25+.9*rand()*(i%2?1:.6),z=-9.2-2.6*rand(),c=[0x2f5f9d,0x8c3a5b,0x3f7a4c,0xc28a2e,0x5b4a86][i%5]
    const o=shaft(x,.17+.28*(i%3===0?1:0),z,.33,.62,.33,c);o.rotation.set(PI/2,0,rand()*3);for(const s of sides){const r=put(w.shape('strap',()=>new T.TorusGeometry(.168,.012,5,14)),x,o.position.y,z,1,1,1,ink);r.rotation.copy(o.rotation);r.rotateX(PI/2);r.translateZ(s*.17)}
  }
  a.wall([4.9,-9],[4.9,-12],.8)
  for(let i=0;i<4;i++){
    const z=-3.1-i*5.1,s=i%2?1:-1,o=new T.Mesh(w.shape('poster',()=>new T.PlaneGeometry(2.5,1.9)),a.posters[i]);o.position.set(s*(B-.05),2.2,z);o.rotation.y=-s*PI/2;a.group.add(o)
    for(const e of sides){rail(s*(B-.05),2.2,z+e*1.28,.07,2,.06,ink);rail(s*(B-.05),2.2+e*.98,z,.07,.06,2.6,ink)}
  }
  for(const [x,z] of [[5.9,-16.2],[-6,-17.6],[-6,-4.2]]){
    obstacle(x,z,.7,2.1,.5);rail(x,.45,z,.62,.09,2,oak,'wood');for(const s of sides)rail(x,.2,z+s*.75,.5,.4,.1,slate)
  }
  obstacle(5.7,-19.6,1,1,2)
  rail(5.7,1,-19.6,.95,2,.95,0x20324f);rail(5.21,1.25,-19.6,.02,1.15,.72,0x8fc4ff,'glow');for(let j=0;j<12;j++)rail(5.19,.86+.3*(j/4|0),-19.9+.2*(j%4),.02,.19,.12,[0xe34b3b,0xf0c03c,0x5cbf68,0xe8e2d4][(j*3)%4]);a.sign('SNACKS',5.2,1.92,-19.6,.7,.12,'#b5281e','#fff4d8',-PI/2)
}

export function copyHead(m,own=o=>o){
  const {T,mobile}=m.game,g=new T.Group(),mat=own(fossil(T,{key:'copy',color:0x9a6a46,rough:.5,cracks:.14}))
  const mesh=new T.Mesh(own(beast(T,'skull',mobile)),mat);g.add(mesh);mesh.castShadow=true
  const gum=own(new T.MeshStandardMaterial({color:0xff7fb0,roughness:.32})),blob=own(new T.IcosahedronGeometry(.5,1))
  const {position:at,normal}=mesh.geometry.attributes,front=new T.Vector3(0,0,1),dir=new T.Vector3(),wads=new T.InstancedMesh(blob,gum,22),o=new T.Object3D(),hues=[0xff7fb0,0x8fe38a,0xff7fb0,0x7cc8ff,0xfff0a0]
  own(wads)
  for(let i=0;i<22;i++){
    const k=Math.floor(at.count*((i*.0831+.041)%1));o.position.fromBufferAttribute(at,k);o.quaternion.setFromUnitVectors(front,dir.fromBufferAttribute(normal,k).normalize());o.scale.set(.1+.03*(i%3),.085+.035*(i%2),.045)
    o.updateMatrix();wads.setMatrixAt(i,o.matrix);wads.setColorAt(i,new T.Color(hues[i%5]))
  }
  gum.color.set(0xffffff);g.add(wads)
  return g
}

function den(w){
  const {T,a,rail,shaft,put,bud,surface,tube,rand,mobile}=w,B=8,mid=(DEN+END)/2,long=DEN-END,y=LOW,top=2.7
  a.kit.floors[0].ring=[[-13,0],[-13,HALL],[13,HALL],[13,0]]
  a.kit.floors.push({ring:[[-2.6,HALL],[-2.6,DEN],[2.6,DEN],[2.6,HALL]],y:0,y1:LOW,a:[0,HALL],b:[0,DEN]},{ring:[[-B,DEN],[-B,END],[B,END],[B,DEN]],y:LOW})
  const deep=(p,q,y1=4)=>a.kit.walls.push({a:p,b:q,y0:-3,y1})
  for(const s of sides){
    deep([s*2.6,HALL],[s*2.6,DEN]);deep([s*2.6,DEN],[s*B,DEN]);deep([s*B,DEN],[s*B,END])
    surface('eggshell',0xd0a25a,s*2.6,.9,(HALL+DEN)/2,8,5.2,-s*PI/2,3.4)
    surface('eggshell',0x4f8f92,s*B,.6,mid,long,4.3,-s*PI/2,3.4)
    surface('eggshell',0xd0a25a,s*5.3,.6,DEN,5.4,4.3,PI,3.4)
    const o=rail(s*2.48,.35,(HALL+DEN)/2,.07,.09,hypot(8,1.5),oak,'wood');o.rotation.x=-Math.atan2(1.5,8)
    for(let j=0;j<6;j++)shaft(s*2.53,.3-.25*j-.18,HALL-.7-j*1.32,.04,.34,.04,steel,'gold').rotation.z=s*.9
    rail(s*(B-.06),y+.1,mid,.12,.2,long,ink)
  }
  deep([-B,END],[B,END])
  surface('eggshell',0x4f8f92,0,.6,END,B*2,4.3,0,3.4)
  const ramp=surface('carpet',0x735f52,0,LOW/2,(HALL+DEN)/2,5.2,hypot(8,1.5),'floor',3.2);ramp.rotation.x=-PI/2-Math.atan2(1.5,8)
  surface('carpet',0x3f5f74,0,LOW,mid,B*2,long,'floor',3.2)
  rail(0,top+.06,(HALL+DEN)/2-.2,5.3,.12,HALL-DEN-.2,0x2a2c33);rail(0,top+.06,mid,B*2,.12,long,0x2a2c33)
  for(let j=0;j<4;j++){const z=DEN-1.7-j*3.1;rail(0,top-.05,z,B*2,.2,.14,slate);for(const s of sides){rail(s*3.6,top-.04,z-1.5,1.7,.05,.4,0xfff0d2,'glow');w.spill(s*3.6,top-.1,z-1.5,0xffcf8a,1.6)}}
  for(const z of [HALL-2.2,HALL-5.6]){rail(0,top-.04,z,1.5,.05,.36,0xfff0d2,'glow');w.spill(0,top-.1,z,0xffcf8a,1.4)}

  const hx=0,hz=-71.6
  a.spot={x:hx,z:hz,y:LOW+.52}
  const drum=w.turned('drum',[[0,-.5],[.48,-.5],[.5,-.44],[.5,.4],[.485,.47],[.46,.5],[0,.5]],44),puff=w.shape('puff',()=>new T.SphereGeometry(.5,mobile?14:26,mobile?9:16))
  for(const [r,h,at,c] of [[3.5,.2,.1,0xc8503c],[3.1,.16,.28,0xe2a23a],[2.5,.16,.44,0x3c8a74]])put(drum,hx,LOW+at,hz,r,h,r*.72,c)
  for(let i=0;i<8;i++){const q=i*tau/8;a.kit.walls.push({a:[hx+1.5*cos(q),hz+1.1*sin(q)],b:[hx+1.5*cos(q+tau/8),hz+1.1*sin(q+tau/8)],y0:-3,y1:LOW+1.1})}
  w.shadows.push([hx,hz,1.2,.8])
  const head=copyHead(w.m,w.own);head.position.set(hx-.55,LOW+1.02,hz);head.rotation.set(0,-.55,-.06);a.group.add(head);a.head=head
  const sign=(t,x,Y,z,b,h,q)=>{const o=new T.Mesh(w.own(new T.PlaneGeometry(b,h)),t);o.position.set(x,Y,z);o.rotation.y=q;a.group.add(o)}
  sign(a.labels[6],0,1.55,END+.07,5.6,1.5,0)
  sign(a.labels[7],hx+2.35,LOW+1.16,hz+1.15,.78,.5,.4);shaft(hx+2.35,LOW+.48,hz+1.1,.05,.95,.05,steel,'gold');shaft(hx+2.35,LOW+.02,hz+1.1,.42,.04,.42,steel,'gold')
  for(const s of sides){
    const x=s*5.3,z=-68.2
    a.kit.walls.push({a:[x-.95,z],b:[x+.95,z],y0:-3,y1:LOW+.7},{a:[x,z-.6],b:[x,z+.6],y0:-3,y1:LOW+.7})
    put(drum,x,LOW+.56,z,1.9,.07,1.3,0xe8dfca);shaft(x,LOW+.28,z,.3,.52,.3,slate);shaft(x,LOW+.03,z,.95,.06,.95,slate)
    for(let j=0;j<7;j++){
      const q=j*2.4,r=.5+.15*rand(),o=put(tube('knuckle',[[-.16,0,0],[-.13,.025,0],[0,.008,0],[.13,.025,0],[.16,0,0]],.027,12),x+r*cos(q)*1.1,LOW+.625,z+r*sin(q)*.75,1,1,1,0xcdb78f);o.rotation.y=q*1.7;o.scale.setScalar(.7+.5*rand())
    }
    const ring=put(w.shape('lens',()=>new T.TorusGeometry(.085,.012,6,20)),x+.15*s,LOW+.625,z+.1,1,1,1,ink);ring.rotation.x=PI/2;shaft(x+.15*s,LOW+.61,z+.27,.025,.17,.025,0xb5281e).rotation.x=PI/2
    for(let j=0;j<4;j++){const q=j*PI/2+.6,u=x+1.45*cos(q),v=z+1.1*sin(q),c=[0xd2543f,0xe0a63c,0x3e8f78,0x4a6fae][j];put(drum,u,LOW+.17,v,.36,.34,.36,c)}
    for(let j=0;j<3;j++)put(puff,s*6.7,LOW+.27,-71.4-j*1.25,1.05,.62,.98,[0x8c4fa0,0xd98a33,0x3c78a8][j])
    sign(a.labels[s>0?8:9],s*(B-.07),1,-70.6,4.6,1.9,-s*PI/2)
  }
  for(let i=0;i<9;i++){const x=-6.9+.62*(i%3),z=-66+.5*(i/3|0);rail(x,LOW+.16+.3*(i%2?0:0),z,.42,.32,.42,[0xd2543f,0xe0a63c,0x3e8f78,0x4a6fae][i%4]).rotation.y=rand()}
}

function sleepover(w,dark,keep){
  const {a,rand,mobile}=w,list=[],P=swing(TRIKE.x,TRIKE.z,-TRIKE.yaw),blocks=[[-9.8,-28.6],[11.4,-31],[11.4,-35.4],[11.5,-46.2],[11.5,-50],[-11.4,-33.3],[-2.9,-53.6]].map(([x,z])=>[x,z,1.05]).concat([[11.1,-24.6,1.9],[-11.1,-24.6,1.9],[11.4,-54.2,1.8],[-11.6,-38.2,1.9],[11.7,-41,1.8],[REX.x,REX.z,3.1]],keep)
  const clear=(x,z)=>{
    if(abs(x)>12.3||z>GAL-.7||z<HALL+.7)return false
    const dx=x-TRIKE.x,dz=z-TRIKE.z,c=cos(TRIKE.yaw),s=sin(TRIKE.yaw),u=dx*c-dz*s,v=dx*s+dz*c
    if(abs(u)<TRIKE.len/2+.85&&abs(v)<TRIKE.wide/2+.85)return false
    return blocks.every(([X,Z,r])=>hypot(x-X,z-Z)>r)
  }
  void P
  const add=(x,z,yaw,id,y=0)=>{
    const s={x,z,yaw,id,y,size:.94+.12*rand(),kind:'abc'[id%3],cx:x-.62*cos(yaw),cz:z+.62*sin(yaw)}
    list.push(s);return s
  }
  let id=0
  for(let z=GAL-1.5;z>HALL+1;z-=1.12)for(let x=-11.6;x<12;x+=1.94){
    const X=x+(rand()-.5)*.5+(id%2)*.3,Z=z+(rand()-.5)*.34,yaw=(floorish(z)%2?0:PI)+(rand()-.5)*.62
    const pts=[0,.45,.9,1.3].map(t=>[X-t*cos(yaw),Z+t*sin(yaw)])
    id++
    if(!pts.every(([u,v])=>clear(u,v)&&off(u,v)>1.02))continue
    if(list.some(s=>hypot(s.cx-X+.62*cos(yaw),s.cz-Z-.62*sin(yaw))<.94))continue
    if(rand()<.1)continue
    add(X,Z,yaw,id)
  }
  const cap=mobile?64:104
  while(list.length>cap)list.splice(Math.floor(rand()*list.length),1)
  if(!dark)list.forEach((s,i)=>{s.empty=i%5<3})
  for(const [x,z,yaw] of [[-5.9,-15.6,.2],[-5.8,-19.5,-.2],[-4.4,-20.2,.1],[5.2,-13.9,PI-.2],[4.4,-21,PI]])add(x,z,yaw,++id)
  a.sleepers=list
  const kit=[0x2f5f9d,0x8c3a5b,0x3f7a4c,0xc28a2e,0x5b4a86]
  for(const s of list){
    if(rand()<.45)continue
    const u=s.x+.42*cos(s.yaw)+.3*(rand()-.5),v=s.z-.42*sin(s.yaw)+.3*(rand()-.5)
    if(off(u,v)<1||!clear(u,v)&&s.z<GAL)continue
    const t=rand()
    if(t<.45){w.bud(u,.16,v,.3,.36,.22,kit[s.id%5]).rotation.y=s.yaw;w.bud(u+.1*cos(s.yaw),.12,v-.1*sin(s.yaw),.1,.2,.2,ink)}
    else if(t<.7){w.shaft(u,.1,v,.075,.2,.075,kit[(s.id+2)%5]);w.shaft(u,.215,v,.05,.035,.05,0xf0ead8)}
    else for(const e of sides)w.bud(u+e*.07,.045,v,.1,.09,.24,kit[(s.id+1)%5]).rotation.y=s.yaw
  }
  return sleepers(w,beast,list,{kid:[0x6fbf62,0x4fb0c0,0xf09a48,0xa983d6,0xe9d36a,0x74c9a0],bag:[0x3c6cae,0xa8455f,0x4d8c58,0xc98c33,0x6b57a0,0x2f8f9a,0xc4573b]})
}
const floorish=z=>Math.floor(-z/3.4)

function prints(w){
  const big='#f4ecd8',gold='#f5c04c'
  w.a.labels=[
    panel(w,[['CLIFF',.06,.24,64,gold],['Triceratops · real bone, not a copy',.06,.5,26,big,'700'],['65 million years old. Please don\'t climb.',.06,.72,22,'#b9c4d4','600']],'#1b2029'),
    canvas(w,1024,184,(p,W,H)=>{p.fillStyle='#2f6b46';p.fillRect(0,0,W,H);p.fillStyle='#24543a';for(let j=0;j<9;j++)beastLine(p,['duck','rex','trike'][j%3],40+j*118,H*.99,.92,j%2?1:-1);p.fillStyle=big;p.textBaseline='middle';p.font='900 92px Arial';p.fillText('Dinosaurs',34,H*.38);p.fillStyle=gold;p.font='700 40px Arial';p.fillText('Modeling the Mesozoic',38,H*.78);p.fillStyle='#ffffff18';p.fillRect(0,0,W,4)}),
    panel(w,[['FOSSILS',.07,.2,78,big,'900'],['ARE RARE',.07,.44,78,gold,'900'],['Most things that die leave',.07,.68,26,big,'600'],['nothing behind at all.',.07,.8,26,big,'600']],'#7d3626',{wide:640,high:364}),
    panel(w,[['ONE BONE',.07,.2,72,big,'900'],['AT A TIME',.07,.43,72,'#8fd0c4','900'],['It took a crew two summers',.07,.68,26,big,'600'],['to dig Cliff out.',.07,.8,26,big,'600']],'#24425c',{wide:640,high:364}),
    panel(w,[['SLEEPOVER CHECK-IN',.5,.42,58,big,'900','center'],['Find your pack number. Find your grown-up.',.5,.76,25,gold,'700','center']],'#2b5a3c',{wide:768,high:150}),
    panel(w,[['WELCOME CUB SCOUTS!',.5,.4,74,'#1d2c4a','900','center'],['Lights out 9:30. No roaring after lights out.',.5,.76,32,'#a03a28','800','center']],'#f0cf6a',{wide:900,high:270}),
    panel(w,[['PLEASE TOUCH',.5,.4,128,big,'900','center'],['Everything in this room is a copy. Go nuts.',.5,.8,40,gold,'800','center']],'#c8503c',{wide:1024,high:274}),
    panel(w,[['COPY',.5,.34,92,'#c8503c','900','center'],['Same size. Same shape.',.5,.66,34,'#2b2b33','700','center'],['Please remove gum.',.5,.84,30,'#2b2b33','700','center']],'#f4ecd8',{wide:400,high:256}),
    panel(w,[['WHAT BONES',.06,.22,96,big,'900'],['ARE THESE?',.06,.5,96,gold,'900'],['Match them to your own.',.06,.8,40,big,'700']],'#3c6f8f',{wide:900,high:372}),
    canvas(w,900,372,(p,W,H)=>{p.fillStyle='#e7dcc0';p.fillRect(0,0,W,H);p.fillStyle='#7c8f5c';beastLine(p,'trike',170,H*.86,3.6);p.fillStyle='#34463a';p.font='900 44px Arial';p.fillText('YOU',W*.78,H*.2);p.fillStyle='#c8503c';p.fillRect(W*.82,H*.42,26,H*.3);p.beginPath();p.arc(W*.82+13,H*.37,19,0,tau);p.fill();p.fillRect(W*.82-4,H*.7,12,H*.16);p.fillRect(W*.82+18,H*.7,12,H*.16);p.font='700 30px Arial';p.fillStyle='#34463a';p.fillText('12 tons',210,H*.18)})
  ]
  w.a.murals=[0,1,2,3].map(i=>mural(w,i))
  const {rand}=w
  w.a.posters=[
    canvas(w,640,486,(p,W,H)=>{p.fillStyle='#0c1228';p.fillRect(0,0,W,H);for(let j=0;j<260;j++){p.fillStyle=j%5?'#ffffff90':'#ffd9a0';p.fillRect(rand()*W,rand()*H,1+rand()*2,1+rand()*2)}const g=p.createRadialGradient(W*.34,H*.5,10,W*.42,H*.56,190);g.addColorStop(0,'#f6e6c8');g.addColorStop(.6,'#a89a86');g.addColorStop(1,'#2c2a30');p.fillStyle=g;p.beginPath();p.arc(W*.42,H*.56,170,0,tau);p.fill();for(let j=0;j<60;j++){const q=rand()*tau,r=160*sqrt(rand());p.fillStyle='#6b615a50';p.beginPath();p.arc(W*.42+r*cos(q),H*.56+r*sin(q),3+rand()*17,0,tau);p.fill()}p.fillStyle='#fff';p.font='900 54px Arial';p.fillText('THE MOON',34,64)}),
    canvas(w,640,486,(p,W,H)=>{p.fillStyle='#e9e2cf';p.fillRect(0,0,W,H);p.fillStyle='#1f3f6e';p.fillRect(0,0,W,86);p.fillStyle='#fff';p.font='900 44px Arial';p.fillText('YOU ARE HERE',28,58);const c=['#c8503c','#3c8a74','#e2a23a','#3c6f8f','#8c4fa0'];[[40,130,230,130,'Blue Wing'],[290,130,310,130,'Theater of Electricity'],[40,280,170,160,'Garage'],[230,280,200,160,'Dinosaurs'],[450,280,150,160,'Food']].forEach(([x,y,b,h,t],i)=>{p.fillStyle=c[i];p.fillRect(x,y,b,h);p.fillStyle='#fff';p.font='800 21px Arial';p.fillText(t,x+12,y+34,b-20)});p.fillStyle='#111';p.beginPath();p.arc(110,210,11,0,tau);p.fill()}),
    canvas(w,640,486,(p,W,H)=>{p.fillStyle='#7d1f2c';p.fillRect(0,0,W,H);p.strokeStyle='#bfe3ff';p.shadowColor='#8fc8ff';p.shadowBlur=18;for(let j=0;j<9;j++){p.lineWidth=j%3?2:5;p.beginPath();let x=W*.5,y=60;p.moveTo(x,y);while(y<H-90){x+=(rand()-.5)*70;y+=14+rand()*26;p.lineTo(x,y)}p.stroke()}p.shadowBlur=0;p.fillStyle='#fff4d8';p.font='900 46px Arial';p.fillText('THEATER OF',26,H-74);p.fillText('ELECTRICITY',26,H-26)}),
    canvas(w,640,486,(p,W,H)=>{p.fillStyle='#20455a';p.fillRect(0,0,W,H);p.fillStyle='#f5c04c';p.font='900 120px Arial';p.fillText('SHH.',W*.3,H*.46);p.fillStyle='#fff';p.font='800 34px Arial';p.fillText('Two hundred kids are asleep.',W*.14,H*.68);p.font='700 26px Arial';p.fillText('(Some of them are pretending.)',W*.2,H*.79)})
  ]
}

const BLUE=[.22,.34,1.5],VIOLET=[.78,.24,1.55],WARM=[1.9,1.42,.86]
const LAMPS=[
  [1.6,5,-36.6,8.2,[1.75,1.4,.95],.05],[-4.4,4.8,-43.4,8,VIOLET,.13],[2.6,1,-44.2,6,BLUE,.5],
  [-7.2,4.3,-48.6,7,WARM,.05],[-11.5,2.2,-52,7,VIOLET,.2],[11,3.8,-30,9.5,[.95,.78,.86],.05],[11,3.8,-46,10.5,[1,.66,.96],.05],
  [-11,3.8,-33,10.5,[1.04,.8,.8],.05],[6,1.1,-26,7,BLUE,.42],[0,3.4,-52.6,8,[.9,.9,1.3],.16],
  [0,3.4,-5,11,[1.25,1.22,1.16],.07],[0,3.4,-16,11,[1.1,1.1,1.14],.07],[0,1.6,-60,7,[1.3,1,.66],.26],[0,1.5,-71,11,[1.9,1.5,1.05],.34]
]
export function museumNight(m,a,{dark=false,clear=[]}={}){
  const w=workshop(m,a,{daylight:false});w.m=m
  w.paint('cloth').vertexColors=true
  prints(w);den(w);hall(w);gallery(w)
  a.kids=sleepover(w,dark,clear)
  w.finish()
  const shine=beams(w,a.beams)
  gel(w,LAMPS,{dark,ambient:[.3,.29,.35],night:[.055,.075,.19]})
  const power=a.power
  a.power=v=>{power(v);shine(.12+.88*v)}
  a.power(dark?0:1)
  const fly=m.each(()=>a.flyers.forEach((g,i)=>{g.rotation.z=.12+.05*sin(m.game.time*.5+i*2)}))
  m.own({free:fly})
}
