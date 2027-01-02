import {copyHead,BOARDS} from './set-dinos.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math
const near=a=>atan2(sin(a),cos(a)),mix=(a,b,k)=>a+(b-a)*k

export const SPAN=1.1
const LIFT=1.13,PIVOT=.55,HORN=new Set([0,1])
const REACH=[[SPAN,1.2,.12],[SPAN,.74,.3],[SPAN,-.6,.22],[SPAN,.05,.56],[SPAN*2,0,.27]]

export function haul(m,x,{at,yaw,walk=1.42,rush=.85}){
  const G=m.game,S=G.state,I=G.host.inside,h=x.h,T=h.turn,C=cos(T),N=sin(T),head=x.art.head,player=m.cast.player,f=x.actors.fitzy,skin=head.children[0].material,plain=skin.emissive.getHex()
  skin.emissive.set(0x24130a)
  const stage=()=>I.on?.stage,floor=(u,v)=>stage()?.height(u,v,0)??0
  const kids=x.art.sleepers.filter(s=>!s.empty).map(s=>({x:s.x,z:s.z,u:-1.28*cos(s.yaw),v:1.28*sin(s.yaw),t:0,rest:0}))
  let a=yaw,w=0,vx=0,vz=0,snag=0,cool=0,jolt=0,phase=0,touched=0,seen=S.yaw,noise=0,shown=-1,creak=0,tick=0,gone=false
  const rig={glued:false,tip:false,onCatch:null,onStep:null,onCreak:null,steps:0,catches:0,worst:0,
    get yaw(){return a},get speed(){return hypot(vx,vz)},get noise(){return noise},set noise(v){noise=v},
    add(v){noise=min(1,noise+v*m.ease);rig.worst=max(rig.worst,noise)},
    get nose(){const [px,pz]=h.mine();return [px+sin(a)*SPAN+cos(a)*1.2,pz-cos(a)*SPAN+sin(a)*1.2]},
    get far(){const [px,pz]=h.mine();return [px+sin(a)*SPAN*2,pz-cos(a)*SPAN*2]},
    free(){if(gone)return;gone=true;off();tip.off();m.meter('wake',null)
      if(S.push===push)S.push=null
      player.hold=null;player.locked=false;skin.emissive.set(plain)
      if(G.lens===lens)G.lens=was
      if(fov){G.camera.fov=fov;G.camera.updateProjectionMatrix()}
      G.host.walker.show(false);if(!f.freed)f.steer_=null}}

  function push(ix,iz,dt){
    if(!stage()||m.cut.on)return [0,0]
    const rx=ix*C+iz*N,rz=iz*C-ix*N,want=rig.glued||snag>0?0:hypot(rx,rz),fx=sin(a),fz=-cos(a)
    let u=vx*fx+vz*fz,l=vx*-fz+vz*fx,goal=0,spin=0,rate=2
    touched=abs(near(S.yaw-seen))>.0015?.9:touched-dt
    if(want>.1){
      const to=atan2(rx,-rz),turn=near(to-a),back=abs(near(to-(S.yaw-T)))>2.3,k=min(1,want/1.82),run=rig.tip?0:max(0,min(1,(want-1.82)/2)),top=rig.tip?.66:walk+rush*run
      if(back){goal=u>.2?0:-.8*k;rate=2.2}
      else{spin=max(-1,min(1,turn*2.4))*1.35*(rig.tip?.7:1);goal=top*k*max(.1,cos(min(1.47,abs(turn))));rate=goal>u?2.1:2.6}
    }
    u+=max(-rate*dt,min(rate*dt,goal-u));w+=(spin-w)*(1-exp(-dt*6));l*=exp(-dt*7);vx=fx*u-fz*l;vz=fz*u+fx*l
    const me=h.mine(),b=a+w*dt
    let mx=me[0]+vx*dt+PIVOT*(sin(a)-sin(b)),mz=me[1]+vz*dt-PIVOT*(cos(a)-cos(b)),n=b,worst=0,who=-1,spot=null
    for(let pass=0;pass<3;pass++){
      let hit=false
      REACH.forEach(([ahead,side,r],i)=>{
        const ox=sin(n)*ahead+cos(n)*side,oz=sin(n)*side-cos(n)*ahead,X=mx+ox,Z=mz+oz,c=stage().clear(X,Z,floor(X,Z),r)
        if(!c)return
        const dx=c[0]-X,dz=c[1]-Z,d=hypot(dx,dz)
        if(d<1e-3)return
        hit=true
        const speed=-((vx-w*oz)*dx+(vz+w*ox)*dz)/d
        if(speed>worst){worst=speed;who=i;spot=[X,Z]}
        n+=max(-.05,min(.05,.55*(ox*dz-oz*dx)/(ox*ox+oz*oz+.5)));mx+=dx*.6;mz+=dz*.6
        if(speed>0){vx+=dx/d*speed*.9;vz+=dz/d*speed*.9;w*=.55}
      })
      if(!hit)break
    }
    if(who>=0&&worst>.34&&cool<=0){
      cool=1.15;jolt=min(1,.35+worst*.5);rig.catches++
      if(HORN.has(who))snag=.32
      m.sfx('crash',{vol:.16+.2*jolt,rate:1.5});navigator.vibrate?.(35)
      rig.add(.1+.11*min(1.4,worst));rig.onCatch?.(HORN.has(who)?'horn':who===4?'fitzy':'frill',spot)
    }
    a=near(n);S.aimed=a+T
    if(touched<=0&&want>.1&&u>-.05)S.yaw+=near(a+T-S.yaw)*(1-exp(-dt*1.9))
    seen=S.yaw;player.body.haste=max(0,min(1,(u-1.5)/1.2))
    const ox=(mx-me[0])/dt,oz=(mz-me[1])/dt
    return [ox*C-oz*N,ox*N+oz*C]
  }
  const inside=(b,u,v)=>{const t=b[4],dx=u-b[0],dz=v-b[1];return abs(dx*cos(t)-dz*sin(t))<b[2]/2+.06&&abs(dx*sin(t)+dz*cos(t))<b[3]/2+.06}
  function tread(u,v,dt,who){
    const speed=hypot(vx,vz)
    if(speed>.16&&BOARDS.some(b=>inside(b,u,v))&&speed>.78){
      rig.add((speed-.45)*.34*dt)
      if((creak-=dt)<=0){creak=.5+.15*random();m.sfx('squeak',{vol:.3+.14*speed,rate:.5+.1*random()});rig.onCreak?.()}
    }
    for(const k of kids){
      const t=max(0,min(1,((u-k.x)*k.u+(v-k.z)*k.v)/(k.u*k.u+k.v*k.v)))
      if(hypot(u-k.x-k.u*t,v-k.z-k.v*t)>.3)continue
      k.t+=dt;rig.add(.36*dt)
      if(k.rest>G.time)continue
      k.rest=G.time+4;rig.steps++;rig.add(.12);m.sfx('thump',{vol:.3,rate:1.3});rig.onStep?.(who,k)
    }
  }
  function draw(dt){
    if(!stage()||gone)return
    const [px,pz]=h.mine(),fx=sin(a),fz=-cos(a),v=hypot(vx,vz),bx=px+fx*2*SPAN,bz=pz+fz*2*SPAN,y0=floor(px,pz),y1=floor(bx,bz)
    snag-=dt;cool-=dt;phase+=v*dt*5.4;jolt*=exp(-dt*5)
    head.rotation.order='YXZ'
    head.position.set(px+fx*SPAN-cos(a)*.1,(y0+y1)/2+LIFT+sin(phase*2)*.014*min(1,v)+jolt*.05*sin(G.time*46),pz+fz*SPAN-sin(a)*.1)
    head.rotation.set(atan2(y1-y0,2*SPAN),-a,sin(phase)*.018*min(1,v)+jolt*.09*sin(G.time*31)-.05)
    if(m.cut.on&&f.steer_&&!f.freed){f.steer_[0]=f.steer_[1]=0;f.steer_[2]=a+PI+T}
    if(!m.cut.on){player.hold='tote';player.locked=true;S.push=push}
    if(!m.cut.on&&!f.freed){
      const g=G.here(h.at(bx,bz)),dx=g.x-f.x,dz=g.z-f.z,d=hypot(dx,dz),wx=vx*C-vz*N,wz=vx*N+vz*C
      if(d>1.1){f.place(h.at(bx,bz),a+PI+T)}
      if(f.base!=='tote')f.play('tote')
      const s=f.steer_||=[0,0,0],k=min(1,2.4/(hypot(dx,dz)*6+1e-3))
      s[0]=wx+dx*6*k;s[1]=wz+dz*6*k;s[2]=a+PI+T
      tread(px,pz,dt,'mack');tread(bx,bz,dt,'fitzy')
      if(v>1.9)rig.add(.09*(v-1.9)*dt)
      noise=max(0,noise-(v<.2?.085:.05)*dt)
    }
    if((tick-=dt)<=0){tick=.1;const q=Math.round(noise*50);if(q!==shown){shown=q;m.meter('wake',{label:'Waking them up',value:noise,tone:noise>.6?'bad':'warn'})}}
  }
  const eye=new G.T.Vector3(),aim=new G.T.Vector3(),was=G.lens,keep=new G.T.Vector3();let fov=0,close=1,fresh=true
  function lens(cam,dt){
    if(m.cut.on||gone||!stage()){fresh=true;was?.(cam,dt);return}
    const [px,pz]=h.mine(),y=floor(px,pz),q=S.yaw-T,fx=sin(a),fz=-cos(a),tall=cam.aspect<1
    const up=max(.3,min(1.05,.56-S.pitch*.75)),far=(tall?5.6:4.9)
    const u=px+fx*SPAN*1.1+sin(q)*.5,v=pz+fz*SPAN*1.1-cos(q)*.5,p=G.here(h.at(u,v)),r=G.here(h.at(u-sin(q)*far*cos(up),v+cos(q)*far*cos(up)))
    aim.set(p.x,h.place.y+y+1.02,p.z)
    const top=h.place.y+(pz<-55.2?2.35:pz>-22.5?3.75:5.4)
    eye.set(r.x,min(top,aim.y+far*sin(up)),r.z)
    const k=h.ray(aim,eye);close+=(min(1,max(.34,k-.04))-close)*(k<close?1-exp(-dt*16):1-exp(-dt*2.4))
    eye.lerpVectors(aim,eye,close)
    if(fresh){keep.copy(eye);fresh=false}else keep.lerp(eye,1-exp(-dt*14))
    cam.position.copy(keep);cam.up.set(0,1,0);cam.lookAt(aim)
    fov||=cam.fov;const lens=tall?66:58;if(cam.fov!==lens){cam.fov=lens;cam.updateProjectionMatrix()}
  }
  const p=h.at(...at);Object.assign(I.feet,{x:at[0],z:at[1],y:floor(...at)});Object.assign(S,{x:p.x,z:p.z,yaw:a+T,pitch:-.1});seen=S.yaw
  f.stopWay?.(false);f.solid=false;f.place(h.at(at[0]+sin(a)*2*SPAN,at[1]-cos(a)*2*SPAN),a+PI+T)
  G.host.walker.show(true);S.push=push;S.aimed=a+T;player.hold='tote';player.locked=true;G.lens=lens
  const tip=m.button('tiptoe',{label:'Tiptoe',run(){rig.tip=!rig.tip;tip.label(rig.tip?'Walk':'Tiptoe')}})
  const off=m.each(draw);draw(0)
  return m.own(rig)
}

const tint=(T,g,hex)=>{g=g.index?g.toNonIndexed():g;const c=new T.Color(hex),n=g.attributes.position.count,b=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(b,i*3);g.setAttribute('color',new T.BufferAttribute(b,3));g.deleteAttribute('uv');return g}
export function props(m){
  const {T}=m.game,make=m.props.make;if(make.plaster)return
  const lump=(r,x,y,z,c,sx=1,sy=1,sz=1)=>{const g=new T.IcosahedronGeometry(r,0);g.scale(sx,sy,sz).rotateZ(x*3).translate(x,y,z);return tint(T,g,c)}
  make.plaster=()=>[lump(.11,0,0,0,'#e6dfcf',1.3,.7,1),lump(.07,.08,.03,.02,'#8a5a3a',1,.5,1.2)]
  make.horn=()=>[tint(T,new T.CylinderGeometry(.03,.085,.6,9).rotateZ(.3),'#8f5f40'),tint(T,new T.CylinderGeometry(.084,.09,.05,9).translate(.09,-.3,0),'#ece6d8')]
  make.mirror=()=>[tint(T,new T.BoxGeometry(.24,.17,.12),'#23272c'),tint(T,new T.BoxGeometry(.2,.13,.012).translate(0,0,.065),'#cfe3ee'),tint(T,new T.BoxGeometry(.16,.05,.05).translate(.17,-.05,0),'#23272c')]
}

export function breakable(m){
  const {T}=m.game,bag=[],g=copyHead(m,o=>{bag.push(o);return o}),[skull,wads]=g.children,mat=skull.material,was=mat.onBeforeCompile,gone={value:0}
  mat.side=T.DoubleSide;mat.customProgramCacheKey=()=>'fossil-copy-breaks'
  mat.onBeforeCompile=(s,r)=>{
    was(s,r);s.uniforms.gone=gone
    s.fragmentShader='uniform float gone;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.3;').replace('#include <color_fragment>',`#include <color_fragment>
      float jag=.045*sin(rockP.y*15.+rockP.x*9.+rockP.z*4.)+.018*sin(rockP.y*33.-rockP.z*21.+1.3);
      if(gone>.5&&(rockP.x>.3&&rockP.z<0.&&rockP.y+jag>.48||rockP.x<.22&&rockP.z-jag*2.<-.38&&rockP.y+jag>-.1))discard;
      if(gone>1.5&&(rockP.x>.3&&rockP.z>=0.&&rockP.y+jag>.48||rockP.x<.22&&rockP.z+jag*2.>.4&&rockP.y-jag>.12))discard;
      if(gone>2.5&&(rockP.x+jag>.88||rockP.x<.22&&rockP.y+jag*2.>.52))discard;
      if(gone>3.5&&rockP.x<.25&&rockP.z+jag<-.3)discard;
      if(!gl_FrontFacing)diffuseColor.rgb=vec3(.84,.81,.73);`)
  }
  const lost=[(u,v,z)=>u>.3&&z<0&&v>.44||u<.26&&z<-.3&&v>-.2,(u,v,z)=>u>.3&&z>=0&&v>.44||u<.26&&z>.32&&v>0,(u,v)=>u>.84||u<.26&&v>.44,(u,v,z)=>u<.25&&z<-.26],M=new T.Matrix4(),P=new T.Vector3()
  g.break=n=>{
    gone.value=n
    for(let i=0;i<wads.count;i++){wads.getMatrixAt(i,M);P.setFromMatrixPosition(M);if(lost.slice(0,n).some(t=>t(P.x,P.y,P.z))){M.makeScale(0,0,0).setPosition(P);wads.setMatrixAt(i,M)}}
    wads.instanceMatrix.needsUpdate=true
  }
  g.dispose=()=>bag.forEach(o=>o.dispose?.())
  return g
}

function straps(T,skull,g,mat,roof){
  const at=skull.geometry.attributes.position,made=[]
  for(const [u,cap] of [[.1,9],[.78,.3]]){
    const row=[[-.66,roof],[.66,roof]]
    for(let i=0;i<at.count;i++)if(abs(at.getX(i)-u)<.06&&at.getY(i)<cap)row.push([at.getZ(i),at.getY(i)])
    row.sort((p,q)=>p[0]-q[0]||q[1]-p[1])
    const hull=[];for(const p of row){while(hull.length>1){const [b,c]=hull.slice(-2);if((c[0]-b[0])*(p[1]-b[1])-(c[1]-b[1])*(p[0]-b[0])<0)break;hull.pop()}hull.push(p)}
    const line=hull.filter((p,i)=>!i||p[0]-hull[i-1][0]>.03).map(([z,y])=>new T.Vector3(u,y+.012,z)),k=line.length-1,pos=[],idx=[]
    line.forEach((p,i)=>{const b=line[max(0,i-1)],c=line[min(k,i+1)],l=hypot(c.z-b.z,c.y-b.y)||1,nz=-(c.y-b.y)/l,ny=(c.z-b.z)/l;for(const [s,o] of [[-.028,.006],[.028,.006]])pos.push(p.x+s,p.y+ny*o,p.z+nz*o);if(i<k){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}})
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();made.push(geo);g.add(new T.Mesh(geo,mat))
  }
  return made
}

export function roofHead(m,{roof=1.72,stand=null,light=false,broken=0}={}){
  const G=m.game,{T}=G,root=new T.Group(),g=breakable(m),web=new T.MeshStandardMaterial({color:0xf08a1c,roughness:.8,side:T.DoubleSide})
  const low=-.67,bands=straps(T,g.children[0],g,web,low-.02);g.rotation.z=0;g.position.y=roof-low;root.add(g);root.name='Roof head'
  const lamp=signal(m);lamp.g.scale.setScalar(.95);lamp.g.position.set(-.12,.62,1.06);const cord=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[1.0,.9,.29],[.72,.72,.5],[.2,.83,.86],[-.12,.66,1.06]].map(p=>new T.Vector3(...p))),18,.016,6),new T.MeshStandardMaterial({color:0x15171a,roughness:.7}));cord.visible=light;g.add(cord);lamp.g.visible=light;g.add(lamp.g)
  G.scene.add(root);G.light?.wire?.(root);root.traverse(o=>{if(o.isMesh)o.castShadow=!G.mobile})
  let swing=0,was=0,knock=0
  const api={g,root,get light(){return lamp.g.visible},set light(v){lamp.g.visible=cord.visible=v},kick(v){knock=v},break(n){g.break(n);if(n>1)lamp.g.visible=cord.visible=false},hide(v){root.visible=!v},
    free(){off();root.removeFromParent();g.dispose();web.dispose();bands.forEach(b=>b.dispose());cord.geometry.dispose();cord.material.dispose();lamp.free()}}
  const set=(x,y,z,yaw)=>{root.position.set(x,y,z);root.rotation.y=PI/2-yaw}
  const off=m.each(dt=>{
    if(stand){const p=G.here(stand.spot);set(p.x,G.ground(p.x,p.z),p.z,(stand.yaw||0)+p.turn)}
    else{
      root.visible=!!G.me.car
      const c=G.session?.car,turn=(c?.yawRate||0)*min(1,abs(G.me.speed)/9);swing+=((turn*.5)-swing)*(1-exp(-dt*5))
      set(G.me.x,G.ground(G.me.x,G.me.z),G.me.z,G.me.yaw);knock*=exp(-dt*6)
      g.rotation.x=-swing*.09;g.rotation.z=-.02+knock*.12*sin(G.time*34)+.006*sin(G.time*21)*min(1,abs(G.me.speed)/10)
    }
    lamp.g.rotation.x=swing*.9+.16*sin(G.time*2.7)+knock*.6;lamp.g.rotation.z=-g.rotation.z+.1*sin(G.time*1.9)
    if(G.time-was>.9){was=G.time;lamp.next()}
  })
  return m.own(api)
}

export function signal(m){
  const {T}=m.game,g=new T.Group(),bag=[],add=(geo,mat,x,y,z)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);g.add(o);bag.push(geo);return o}
  const body=new T.MeshStandardMaterial({color:0x2b2f26,roughness:.55}),lips=new T.MeshStandardMaterial({color:0x14160f,roughness:.7,side:T.DoubleSide}),lit=[['#ff3524','#3a0d0a'],['#ffb31f','#3d2c0a'],['#2fe07a','#0a3018']],glass=[]
  const shell=new T.BoxGeometry(.34,1.02,.24);add(shell,body,0,-.56,0);add(new T.CylinderGeometry(.03,.03,.16,8),body,0,.02,0)
  for(let i=0;i<3;i++){
    const mat=new T.MeshBasicMaterial({color:lit[i][1]});glass.push(mat);bag.push(mat)
    for(const s of [1,-1]){const q=add(new T.CircleGeometry(.105,18),mat,0,-.24-i*.32,s*.122);if(s<0)q.rotation.y=PI;const v=add(new T.CylinderGeometry(.125,.125,.17,16,1,true,-PI*.62,PI*1.24),lips,0,-.24-i*.32,s*.2);v.rotation.x=s*PI/2;if(s>0)v.rotation.y=PI}
  }
  bag.push(body,lips);let at=0
  const next=()=>{at=(at+1)%3;glass.forEach((q,i)=>q.color.set(lit[i][i===at?0:1]))};next()
  return {g,next,free(){bag.forEach(o=>o.dispose())}}
}

export function gauntlet(m,rig,list,{onHit}={}){
  const G=m.game,{T}=G,bag=[],live=[],own=o=>{bag.push(o);return o},steel=own(new T.MeshStandardMaterial({color:0x8d959b,roughness:.45,metalness:.6})),dark=own(new T.MeshStandardMaterial({color:0x2a2e33,roughness:.7})),pole=own(new T.CylinderGeometry(.5,.5,1,12)),cube=own(new T.BoxGeometry())
  const board=(text,w,hgt,bg,ink,edge)=>{
    const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*hgt/w);const p=c.getContext('2d'),W=c.width,H=c.height
    p.fillStyle=edge;p.fillRect(0,0,W,H);p.fillStyle=bg;p.fillRect(W*.02,W*.02,W*.96,H-W*.04);p.fillStyle=ink;p.textAlign='center';p.textBaseline='middle'
    const rows=text.split('|'),size=min(H/rows.length*.78,W/max(...rows.map(r=>r.length))*1.5);p.font='900 '+Math.round(size)+'px Arial';rows.forEach((r,i)=>p.fillText(r,W/2,H*(i+.54)/rows.length,W*.9))
    const map=own(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace
    return own(new T.MeshStandardMaterial({map,roughness:.5,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.16,side:T.DoubleSide}))
  }
  const put=(g,geo,mat,x,y,z,w,h,d)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o}
  for(const q of list){
    const g=new T.Group(),loose=new T.Group(),p=G.here(q.spot),yaw=(q.yaw||0)+p.turn,W=q.w/2,y=G.ground(p.x,p.z);let lamp=null
    if(q.kind==='post'){
      put(loose,pole,steel,0,1.15,0,.06,2.3,.06);const s=put(loose,own(new T.PlaneGeometry(1,1)),board(q.text,q.wide||.9,q.tall||.9,q.bg||'#ff8a1f',q.ink||'#15110c',q.edge||'#15110c'),0,1.95,.04,q.wide||.9,q.tall||.9,1);if(q.diamond)s.rotation.z=0
      put(loose,cube,dark,0,.05,0,.7,.1,.5)
    }else{
      const high=q.kind==='bar'?3.5:5.7,sag=q.kind==='bar'?3.42:5.05
      for(const s of [-1,1]){put(g,pole,q.kind==='bar'?steel:dark,s*W,high/2,0,.16,high,.16);put(g,cube,dark,s*W,.06,0,.5,.12,.5);const len=hypot(W,high-.12-sag),o=put(g,pole,dark,s*W/2,(high-.12+sag)/2,0,.03,len,.03);o.rotation.z=-s*(PI/2-atan2(high-.12-sag,W))}
      if(q.kind==='bar'){
        loose.position.y=2.66;const stripe=document.createElement('canvas');stripe.width=512;stripe.height=32;const c=stripe.getContext('2d');c.fillStyle='#f4c21f';c.fillRect(0,0,512,32);c.fillStyle='#16130d';for(let i=0;i<9;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+30,0);c.lineTo(i*64+14,32);c.lineTo(i*64-16,32);c.fill()}
        const map=own(new T.CanvasTexture(stripe));map.colorSpace=T.SRGBColorSpace;const mat=own(new T.MeshStandardMaterial({map,roughness:.5}));put(loose,own(new T.CylinderGeometry(.5,.5,1,14).rotateZ(PI/2).rotateX(0)),mat,0,0,0,W*1.5,.17,.17)
        put(loose,own(new T.PlaneGeometry(1,1)),board(q.text,2.5,.5,'#f4c21f','#16130d','#16130d'),0,.02,.1,2.5,.5,1)
        for(const s of [-1,1])put(loose,pole,dark,s*W*.62,.39,0,.025,.72,.025)
      }else{lamp=signal(m);loose.add(lamp.g);loose.position.y=5;lamp.g.scale.setScalar(1.25)}
    }
    g.add(loose);g.position.set(p.x,y,p.z);g.rotation.y=-yaw;G.scene.add(g);G.light?.wire?.(g)
    live.push({q,g,loose,lamp,x:p.x,z:p.z,yaw,W,hit:false,v:null,spin:null,t:0})
  }
  let clipped=new WeakSet(),cool=0,blink=0;const P=new T.Vector3()
  const off=m.each(dt=>{
    const me=G.me,c=cos,s=sin;cool-=dt;if((blink-=dt)<0){blink=2.2;live.forEach(o=>o.lamp?.next())}
    for(const o of live){
      if(o.v){
        o.t+=dt;if(o.t>7){o.loose.visible=false;continue}
        if(o.rest)continue
        o.v.y-=9.8*dt;o.loose.getWorldPosition(P);P.addScaledVector(o.v,dt);const low=G.ground(P.x,P.z)+.12
        if(P.y<low){P.y=low;o.v.y*=-.28;o.v.x*=.55;o.v.z*=.55;o.spin.multiplyScalar(.5);if(hypot(o.v.x,o.v.y,o.v.z)<.8)o.rest=true;else m.sfx('crash',{vol:.2,rate:1.5,at:G.there(P.x,P.z)})}
        o.g.worldToLocal(P);o.loose.position.copy(P);o.loose.rotation.x+=o.spin.x*dt;o.loose.rotation.y+=o.spin.y*dt;o.loose.rotation.z+=o.spin.z*dt;continue
      }
      if(o.hit||!me.car||m.cut.on)continue
      const fx=s(me.yaw),fz=-c(me.yaw),dx=me.x+fx*1.25-o.x,dz=me.z+fz*1.25-o.z,f=dx*s(o.yaw)-dz*c(o.yaw),r=dx*c(o.yaw)+dz*s(o.yaw),post=o.q.kind==='post'
      if(abs(f)>(post?1.5:.9)||abs(r)>(post?1.35:o.W-.4)||abs(me.speed)<1)continue
      o.hit=true;rig.kick(1);m.cut.shake(.35);m.sfx('crash',{vol:.7,rate:1.15});navigator.vibrate?.(50)
      if(o.lamp){o.loose.visible=false;rig.light=true}
      else{const k=min(14,abs(me.speed))*.75;o.v=new T.Vector3(fx*k+(random()-.5)*2,2.6+random()*2,fz*k+(random()-.5)*2);o.spin=new T.Vector3(random()*6-3,random()*6-3,random()*8-4)}
      onHit?.(o.q.kind,o)
    }
    const sim=G.life?.traffic?.sim?.list
    if(sim)for(const o of live)if(o.q.kind==='post'&&!o.hit)for(const q of sim){
      if(abs(q.x-o.x)+abs(q.z-o.z)>3.2||hypot(q.x-o.x,q.z-o.z)>1.9)continue
      o.hit=true;const k=max(3,abs(q.v||4))*.7;o.v=new T.Vector3(s(q.h||0)*k,2.4,-c(q.h||0)*k);o.spin=new T.Vector3(random()*5-2.5,random()*5-2.5,random()*6-3);m.sfx('crash',{vol:.3,rate:1.3,at:G.there(o.x,o.z)});break
    }
    if(sim&&me.car&&cool<=0&&abs(me.speed)>3&&!m.cut.on)for(const q of sim){
      const dx=q.x-me.x,dz=q.z-me.z;if(abs(dx)+abs(dz)>7||clipped.has(q))continue
      const f=dx*s(me.yaw)-dz*c(me.yaw),r=dx*c(me.yaw)+dz*s(me.yaw);if(abs(f)>2.2||abs(r)<1.3||abs(r)>2.9)continue
      clipped.add(q);cool=.8;rig.kick(.6);m.sfx('glass',{vol:.5});m.sfx('honk',{vol:.5});const k=r>0?1:-1
      m.props.toss('mirror',1,{x:me.x+c(me.yaw)*k*1.3,y:G.ground(me.x,me.z)+1.3,z:me.z+s(me.yaw)*k*1.3},{v:4,up:4,life:5,dir:[s(me.yaw)*.8,-c(me.yaw)*.8]});onHit?.('mirror',q);break
    }
  })
  return m.own({get hits(){return live.filter(o=>o.hit).length},live,free(){off();for(const o of live){o.g.removeFromParent();o.lamp?.free()}bag.forEach(o=>o.dispose())}})
}
