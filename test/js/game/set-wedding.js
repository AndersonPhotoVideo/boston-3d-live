import {workshop} from './set-workshop.js'

const {PI,sin,cos,sqrt,abs}=Math,tau=2*PI,oak=0x5b2e1d,gold=0xe4a247,cream=0xe2bd8c,ivory=0xffedce,sides=[-1,1]
const roses=[0xffe6c4,0xf79a83,0xffc69f,0xfff7db]
function flowers(w,x,y,z,r,items=[],parent){
  const {rand,bud,rail,mobile}=w
  for(let i=0;i<(mobile?13:23);i++){
    const q=i*2.4,d=r*(.44+.72*rand()),h=r*(rand()-.5),b=r*(.19+rand()*.23)
    const a=bud(x+d*cos(q),y+h,z+d*sin(q),b,b*2.3,b*.65,[0x384824,0x718044,0x91a162][i%3],'stone',parent)
    a.rotation.set(sin(q),q,.8+rand())
    items.push(a)
  }
  for(let i=0;i<(mobile?7:12);i++){
    const q=i*2.4,d=r*sqrt(i/12),b=r*(.4+.21*rand()),u=x+d*cos(q),v=z+d*sin(q),h=y+r*(.48-.36*d/r)
    items.push(bud(u,h,v,b,b*.89,b,roses[i%4],'stone',parent))
    if(!mobile)for(let j=0;j<4;j++){
      const k=j*1.57+q
      const petal=bud(u+b*.38*cos(k),h+.13*b,v+b*.38*sin(k),.65*b,.84*b,.28*b,roses[(i+3)%4],'stone',parent)
      petal.rotation.set(.5,PI/2-k,.3)
      items.push(petal)
    }
  }
  return items
}
function floor(w,tent){
  const {a,surface}=w
  const ground=surface('parquet',tent?0xb67c51:0xa3673e,0,0,-a.d/2,a.W*2,a.d,'floor',3.2,[.64,.47,.38])
  const mat=ground.material,old=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>tent?'reception':'nave'
  mat.onBeforeCompile=s=>{
    old(s)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 at=floorPos.xy;
      float strip=at.y+.46*at.x;
      float q=abs(mod(strip+.5,3.)-1.5);
      float sun=(1.-smoothstep(.77,1.04,q))*smoothstep(-5.,3.,at.x);
      float slats=smoothstep(.04,.11,fract(strip*1.65));
      vec3 stain=mix(vec3(1.,.18,.04),vec3(.08,.16,1.),smoothstep(-.2,.3,sin(at.x*5.-at.y*4.)));
      ${tent?`float pole=abs(mod(strip+4.,10.)-5.);
      float leaves=smoothstep(-.2,.3,sin(at.x*4.+sin(strip*9.))+sin(strip*14.));
      outgoingLight+=diffuseColor.rgb*vec3(2.8,1.72,.73)*smoothstep(.08,.2,pole)*smoothstep(-4.,6.,at.x)*(.18+.82*leaves);`:`
      outgoingLight+=sun*slats*(vec3(.62,.3,.08)+stain*.57)*(.4+.6*abs(sin(at.x*3.+strip)));
      if(abs(at.x)<1.29 && at.y<6.6){
        float edge=abs(abs(at.x)-1.15);
        float cord=step(edge,.038)+step(abs(edge-.082),.009);
        float weave=fract(sin(dot(floor(at*490.),vec2(1.342,7.383)))*579.3);
        vec3 rug=mix(vec3(.32,.009,.022),vec3(.98,.52,.12),min(1.,cord));
        outgoingLight=rug*(.5+weave*.35+.27*sin(at.y*2.1)+sun*2.)+.14*outgoingLight;
      }`}
      #include <opaque_fragment>`)
  }
}
function stained(w){
  const {T,own,mobile}=w
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d')
  cv.width=mobile?128:256;cv.height=cv.width*2
  ctx.scale(cv.width/256,cv.width/256)
  ctx.fillStyle='#251320';ctx.fillRect(0,0,256,512)
  ctx.strokeStyle='#28192b';ctx.lineWidth=3
  const palette=['#3159bd','#f08538','#efcd6b','#a4eafa','#d32d32','#fff3b3','#167fb2']
  function cell(p,c){
    ctx.beginPath();p.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath()
    ctx.fillStyle=c;ctx.fill();ctx.stroke()
  }
  for(let i=0;i<10;i++)for(let j=0;j<19;j++){
    const x=i*28,y=j*30
    cell([[x-28,y],[x,y-30],[x+28,y],[x,y+30]],palette[(3*i+j*5)%7])
  }
  for(const x of [8,22,234,248]){ctx.fillStyle='#ffbf48';ctx.fillRect(x,0,5,512)}
  for(const y of [108,267,426]){
    for(let i=0;i<16;i++){
      const p=(j,d)=>[128+cos(j*PI/8)*d,y+sin(j*PI/8)*d]
      cell([p(i,86),p(i+1,86),p(i+1,60),p(i,60)],i%2?'#163eab':'#239ed6')
      cell([p(i,18),p(i+.5,67),p(i+1,18)],[palette[5],palette[4],palette[2],palette[1]][i%4])
    }
    ctx.fillStyle='#fffacd';ctx.beginPath();ctx.arc(128,y,15,0,tau);ctx.fill()
  }
  const map=own(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace
  return own(new T.MeshBasicMaterial({map,toneMapped:false}))
}
function arch(w,x,y,z,r,h,d,c,side=0,parent){
  const {put,profile,mobile}=w,n=mobile?12:24
  const pts=[]
  for(const k of [1.11,1])for(let j=0;j<=n;j++){
    const q=PI*(k===1?1-j/n:j/n)
    pts.push([k*cos(q),k*sin(q)])
  }
  const o=put(profile('arch',pts,1,.009),x,y,z,r,h,d,c,'stone',parent)
  o.rotation.y=side
  return o
}
function chapelWindow(w,mat,x,z,y,b,h,turn){
  const {put,grid,rail}=w
  const g=grid('glass',w.mobile?12:24,1,(u,v)=>[u-.5,v*(.76+.24*sqrt(Math.max(0,1-(2*u-1)**2))),0])
  const pane=put(g,x,y,z,b,h,1,0xffffff,mat)
  pane.rotation.y=turn
  const dx=sin(turn),dz=cos(turn)
  for(const s of sides){
    const px=x+dz*s*b*.54,pz=z-dx*s*b*.54
    rail(px,y+h*.38,pz,.17,h*.76,.37,cream).rotation.y=turn
    rail(px+dx*.2,y+h*.38,pz+dz*.2,.045,h*.76,.04,gold,'gold').rotation.y=turn
  }
  for(let j=0;j<2;j++)arch(w,x+dx*.12*j,y+.76*h,z+dz*.12*j,b*.51+j*.095,h*.24+j*.095,.29-j*.12,j?0x996744:cream,turn)
  rail(x,y-.1,z,b+.58,.21,.64,cream).rotation.y=turn
  for(let j=1;j<=3;j++)rail(x+dx*.04,y+h*j*.23,z+dz*.04,b,.043,.05,0x352525).rotation.y=turn
  return pane
}
function pillar(w,x,z,h,r){
  const {put,turned,shaft,obstacle}=w
  const g=turned('pier',[[.74,0],[.74,.09],[.62,.1],[.59,.14],[.51,.16],[.48,.82],[.54,.84],[.59,.87],[.71,.9],[.76,1]],14)
  for(let i=0;i<6;i++){
    const q=tau*i/6
    put(g,x+cos(q)*r*.69,0,z+sin(q)*r*.69,r*.712,h,r*.712,i%2?cream:0xcbab8d)
  }
  for(const k of [.095,.145,.84,.92,.98])shaft(x,h*k,z,r*2.88,h*.026,r*2.88,gold,'gold')
  obstacle(x,z,r*2,r*2,h)
}
function chandelier(w,z,h,r){
  const {shape,T,put,shaft,bud,spill,tube}=w
  const hoop=shape('hoop',()=>new T.TorusGeometry(1,.042,5,w.mobile?20:40))
  for(const y of [h,h+.22])put(hoop,0,y,z,r,r,r,gold,'gold').rotation.x=PI/2
  shaft(0,h+2,z,.079,4.7,.079,gold,'gold')
  bud(0,h-.33,z,.41,.54,.41,gold,'gold')
  for(let i=0;i<14;i++){
    const q=i*tau/14,x=r*cos(q),v=r*sin(q)
    shaft(x,h+.12,z+v,.06,.35,.06,gold,'gold')
    shaft(x,h+.36,z+v,.084,.29,.084,ivory,'stone')
    bud(x,h+.56,z+v,.102,.21,.102,0xfff6b1,'glow')
    spill(x,h+.56,z+v,0xff9122,.96)
    if(i%3===0)put(tube('tie',[[0,2,0],[.61,.7,0],[1,0,0]],.016,8),0,h,z,r,1,r,gold,'gold').rotation.y=-q
  }
}
function cup(w,x,y,z,parent){
  const g=w.turned('trophy',[[.18,0],[.18,.05],[.08,.09],[.04,.18],[.21,.27],[.29,.47],[.29,.51],[.25,.51],[.21,.36],[0,.27]],24)
  w.put(g,x,y,z,1,1,1,gold,'gold',parent)
  for(const s of sides)w.put(w.tube('handle',[[.19,.28,0],[.38,.37,0],[.39,.49,0],[.273,.45,0]],.024,10),x,y,z,s,1,1,gold,'gold',parent)
}
function pew(w,s,z){
  const {put,rail,profile,obstacle,rand}=w,x=s*3.84
  const first=w.a.kit.walls.length
  obstacle(x,z,4.46,.69,1.01)
  const walls=w.a.kit.walls.slice(first)
  rail(x,.46,z-.1,4.48,.14,.59,0x82442a,'wood')
  rail(x,.55,z-.11,4.32,.071,.48,0x862830)
  rail(x,.36,z+.16,4.44,.46,.13,oak,'wood')
  const pieces=[rail(x,.78,z+.23,4.47,.51,.12,0x69341f,'wood'),rail(x,1.055,z+.23,4.56,.105,.18,0x9d5630,'wood')]
  for(let i=0;i<6;i++){
    const u=x+(i-2.5)*.71
    pieces.push(rail(u,.789,z+.3,.624,.37,.048,0x452319,'wood'),rail(u,.78,z+.327,.54,.29,.03,0x6c3822,'wood'))
  }
  const g=profile('finial',[[-.36,.015],[.36,.015],[.36,.9],[.28,1.05],[.25,1.16],[.14,1.23],[.025,1.18],[-.04,1.03],[-.24,.95],[-.32,.84]],.14,.026)
  for(const k of sides){
    const u=x+k*2.24
    put(g,u,0,z,1,1,1,oak,'wood').rotation.y=-PI/2
    rail(u,.08,z,.23,.14,.87,0x8e5432,'wood')
  }
  for(const k of sides){
    const ribbon=rail(s*1.48,.5,z+k*.064,.04,.66,.09,0xffd6a2)
    ribbon.rotation.x=k*.19
    pieces.push(ribbon)
  }
  flowers(w,s*1.48,.825,z,.26,pieces)
  return {x,z,break(){
    for(const wall of walls)wall.y1=.56
    for(const o of pieces)o.removeInstance()
  }}
}

export function chapel(m,a,ruined=false){
  const w=workshop(m,a),{T,rail,put,shaft,turned,lights,surface,obstacle,spill,mobile,rand,custom,own}=w
  const glass=stained(w),panes=[],pews=[]
  lights.push([0,2,-24,8,[2.2,1.23,.55]],[0,3,-11,10,[.54,.27,.12]])
  for(const s of sides){
    surface('tile',0xc9ac95,s*9,5,-15,30,10,-s*PI/2,4.9,[.54,.42,.33])
    for(const y of [.18,1.04,5.96])rail(s*8.91,y,-15,.27,.15,30,y>1?cream:oak)
    for(let j=0;j<7;j++){
      const z=-3.5-3*j
      if(j<6)pillar(w,s*6.52,z,4.63,.327)
      if(j<6){
        const v=z-1.5
        arch(w,s*6.52,4.58,v,1.42,1.86,.45,cream,PI/2)
        arch(w,s*6.52,4.58,v,1.54,2,.38,0x98592c,PI/2)
        const p=chapelWindow(w,glass,s*8.88,v,1.39,1.92,4.19,-s*PI/2)
        if(s>0)panes.push(p)
        rail(s*8.944,3.46,v,.029,4.16,1.92,s>0?0xffeed3:0x83929b,'glow')
        lights.push([s*7.6,2.42,v,3.67,[1.94,.99,.44]])
        if(j>0)pews.push(pew(w,s,v))
      }
      if(s>0)arch(w,0,4.54,z,6.39,5.39,.37,oak)
      if(s>0)arch(w,0,4.54,z-.22,6.33,5.31,.092,0xa05931)
    }
  }
  for(const s of sides){
    for(let j=0;j<7;j++){
      const q=.17+j*.194
      rail(s*6.57*sin(q),4.56+5.53*cos(q),-15,.12,.13,30,oak,'wood').rotation.z=-s*q
    }
    rail(s*7.77,6.81,-15,2.6,.32,30,0x573123,'wood')
    pillar(w,s*4.29,-22,5.2,.57)
    rail(s*6.8,6.67,-22,4.34,3.77,.62,0xb69776)
    rail(s*6.8,4.82,-22,4.45,.18,.74,gold,'gold')
    arch(w,s*6.68,2.67,-22,1.29,1.58,.53,cream)
    for(const k of sides){
      const x=s*6.68+k*1.72
      obstacle(x,-22,.85,.5,5)
      rail(x,2.43,-22,.86,4.86,.51,0xba9771)
    }
  }
  surface('wood',0x542b1b,0,4.43,-15,24,30,'vault',3.8,[.58,.42,.33])
  for(const z of [-.06,-29.95])surface('tile',0x957159,0,5.3,z,18,10.6,z>-.1?PI:0,4.3)
  for(const k of [-1,0,1])chapelWindow(w,glass,k*2.34,-29.78,3.19,1.84,k?4.28:5.38,0)
  for(let i=-7;i<=7;i++){
    rail(i*.59,1.55,-29.51,.58,3.1,.27,oak,'wood')
    arch(w,i*.59,2.37,-29.29,.24,.42,.09,0xad6339)
    rail(i*.59,1.42,-29.32,.48,1.8,.14,0x794126,'wood')
  }
  for(const k of [0,1,2])arch(w,0,5.14,-22+k*.19,4.09+k*.31,3.75+k*.29,.5,k===1?gold:cream)
  rail(0,2.93,-27,.14,2.32,.17,gold,'gold')
  rail(0,3.47,-27,1.37,.145,.17,gold,'gold')
  obstacle(0,-25.1,3.53,1.23,1.02)
  rail(0,.49,-25.1,3.41,.97,1.14,oak,'wood')
  rail(0,1,-25.1,3.64,.12,1.3,ivory)
  const lace=w.grid('lace',68,5,(u,v)=>[u-.5,(v-1)*(.56+.08*sin(62.83*u)),.043*sin(u*86)*(1-v),.77+.23*cos(u*86)])
  w.paint('cloth').vertexColors=true
  put(lace,0,1.05,-24.43,3.64,1,1,ivory,'cloth')
  a.prize=a.cluster(0,1.06,-25)
  cup(w,0,0,0,a.prize)
  flowers(w,0,.54,0,.55,[],a.prize)
  for(const s of sides)for(let j=0;j<4;j++){
    const x=s*(1.05+j*.18),y=1.35+.081*j
    shaft(x,(1.06+y)*.5,-25,.076,y-1.06,.076,ivory)
    w.bud(x,y,-25,.06,.117,.06,0xffe6a7,'glow')
    spill(x,y,-25,0xffa231,.58)
  }
  for(const z of [-7,-15.9,-24])chandelier(w,z,5.32,1.31)
  for(const s of sides){
    for(let i=0;i<4;i++){
      const x=s*(2.72+i*.51)
      rail(x,1.37,-26.63,.496,2.74,.142,oak,'wood')
      arch(w,x,2.12,-26.48,.217,.43,.09,0x995125)
      rail(x,1.21,-26.53,.398,1.76,.117,0x8d4f2d,'wood')
    }
    obstacle(s*3.49,-26.63,2.04,.16,2.74)
  }
  const font=turned('font',[[.58,0],[.6,.1],[.42,.19],[.27,.25],[.21,.61],[.59,.85],[.65,.99],[.58,.99],[.41,.83],[0,.81]],24)
  put(font,-3.81,0,-5.4,1,1,1,cream)
  shaft(-3.81,.91,-5.4,.98,.018,.98,0x5f9bae,'gold')
  obstacle(-3.81,-5.4,1.12,1.12,1)
  for(const s of sides){
    for(let j=0;j<5;j++){
      const v=-8-3*j
      arch(w,1.51*s,.48,v,.242,.31,.042,0xb16836,PI/2)
      rail(s*1.53,.095,v,.23,.055,.86,gold,'gold')
    }
  }
  for(let j=0;j<14;j++){
    const h=(j+1)*.175
    rail(6.68,h/2,-22.28-j*.373,2.49,h,.397,0xaa8a72)
    rail(6.68,h,-22.12-j*.373,2.51,.05,.088,cream)
  }
  rail(6.68,2.36,-28.59,2.56,.18,2.8,0x95705b)
  for(const s of sides){
    const x=6.68+s*1.26
    a.wall([x,-22],[x,-30],4.5)
    rail(x,2.64,-26,.17,5.28,8,0x967457)
    put(w.tube('rail',[[0,1,0],[0,3.45,-5.22],[0,3.45,-7.5]],.067),x-s*.14,0,-22,1,1,1,oak)
  }
  const baseFloor=a.h.floor
  a.h.floor=(x,z)=>{
    const [u,v]=a.h.room({k:a.place.home,x,z})
    return u>5.4&&u<8&&v< -22?a.place.y+Math.min(2.45,(-v-22)*2.45/5.22):baseFloor(x,z)
  }
  a.kit.floors.push({ring:[[5.4,-22],[8,-22],[8,-27.22],[5.4,-27.22]],y:0,y1:2.45,a:[6.68,-22],b:[6.68,-27.22]},{ring:[[5.4,-27.22],[8,-27.22],[8,-30],[5.4,-30]],y:2.45})
  put(turned('bell',[[.56,0],[.6,.07],[.51,.13],[.36,.43],[.33,.82],[.24,.89],[.1,.93],[.1,1]],24),6.68,4.73,-28,1,1,1,0xa8793c,'gold')
  w.bud(6.68,4.69,-28,.19,.26,.19,gold,'gold')
  obstacle(-4.77,-26,.2,7.9,5)
  rail(-4.77,2.5,-26,.2,5,7.9,0xc7a98c)
  rail(-6.83,3.92,-26,4.2,.22,8,oak)
  for(let i=0;i<10;i++)rail(-4.96,1.23,-22.59-i*.72,.21,2.47,.67,oak,'wood')
  for(let j=0;j<12;j++)shaft(-8.57,1.77,-23-j*.28,.16,2.14+.72*sin(j*.34),.16,0xb99d77,'gold')
  rail(-8.51,.65,-24.7,.71,1.26,3.68,oak,'wood')
  rail(-6.76,.5,-29.06,2.78,1,.88,oak,'wood')
  rail(-6.76,1.03,-29.06,2.86,.078,.97,cream)
  obstacle(-6.76,-29.06,2.78,.88,1.07)
  lights.push([-6.8,1.9,-27,4.3,[2.1,1,.5]])
  for(let j=0;j<5;j++){
    const x=-7.82+j*.55
    rail(x,.49,-28.603,.51,.88,.07,0x96512e,'wood')
    rail(x,.49,-28.554,.41,.73,.04,0x693321,'wood')
    shaft(x,.71,-28.513,.066,.096,.066,gold,'gold').rotation.x=PI/2
  }
  for(const x of [-7.84,-5.66]){
    shaft(x,1.47,-29.08,.071,.76,.071,gold,'gold')
    put(turned('shade',[[.34,0],[.34,.022],[.19,.37],[.18,.38]],18),x,1.61,-29.08,1,1,1,0xffd288,'glow')
    spill(x,1.73,-29.06,0xf39a32,1.49)
  }
  flowers(w,-7.38,1.35,-28.91,.267)
  shaft(-7.38,1.23,-28.91,.189,.31,.189,gold,'gold')
  for(let j=0;j<4;j++)rail(-6.02,1.12+j*.071,-29.12,.5,.068,.33,j%2?0x953129:0x384f42,'wood').rotation.y=rand()*.25
  for(let j=0;j<10;j++){
    const z=-22.59-j*.72
    rail(-5.108,1.31,z,.084,1.92,.583,0x783c23,'wood')
    rail(-5.163,1.31,z,.063,1.76,.471,0x472016,'wood')
    shaft(-5.23,.99,z+.19,.079,.118,.079,gold,'gold').rotation.z=PI/2
  }
  for(const y of [.18,2.48,2.59])rail(-5.16,y,-25.85,.27,.079,7.31,0xaa613d,'wood')
  chapelWindow(w,glass,-6.82,-29.81,1.48,1.05,2.13,0)
  const hinge=a.cluster(-7.93,0,-22)
  for(let j=0;j<9;j++)rail(.14+j*.272,1.46,-.03,.275,2.92,.14,oak,'wood',hinge)
  for(const y of [.42,1.31,2.54])rail(1.22,y,.059,2.47,.12,.05,0x342a25,'stone',hinge)
  w.bud(2.21,1.2,-.14,.14,.14,.14,gold,'gold',hinge)
  hinge.rotation.y=-1.51
  a.hinge=hinge
  const clock=w.turned('dial',[[0,-.05],[.57,-.05],[.6,.02],[.56,.07],[0,.07]],40)
  put(clock,3.01,3.13,-29.03,1,1,1,ivory).rotation.x=PI/2
  for(let j=0;j<12;j++){
    const q=j*PI/6
    rail(3.01+.48*sin(q),3.13+.48*cos(q),-28.94,.045,.1,.03,oak).rotation.z=-q
  }
  rail(2.8,3.13,-28.9,.46,.044,.04,oak)
  rail(3.155,3.16,-28.9,.29,.06,.04,oak).rotation.z=.2
  floor(w,false)
  for(const s of sides)for(let i=0;i<5;i++){
    const x=s*(.61+i*.155)
    rail(x,1.19,-.18,.136,2.38,.1,oak,'wood')
  }
  const debris=w.scatter(mobile?140:460,[0x73c4e4,0x2355c7,0xe65438,0xffb82b,0xfff1c8],.24,i=>[8.7,1.6+rand()*3.8,-5-i%6*3+rand()-.5,-2-rand()*6,rand()*2,rand()*3-1.5],true)
  const splinters=w.scatter(mobile?58:155,[oak,0xbe8d52,0x8d4330,...roses],.36,i=>[1.52+rand()*4.47,1,-11-i%2*6,rand()*4-3,rand()*3,rand()*6-3],true)
  const sun=own(new T.MeshBasicMaterial({color:0xffb86c,transparent:true,opacity:.049,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}))
  const beam=w.grid('shafts',1,1,(u,v)=>[v*10-1,v*4.8,-v*4.6+(u-.5)*(2.7-v)])
  for(let j=0;j<6;j++)custom(beam,sun,0,.04,-.5-3*j)
  w.finish()
  let broken=false
  a.shatter=(settled=false)=>{
    if(broken)return
    broken=true
    for(const p of panes)p.removeInstance()
    pews[6].break();pews[8].break();debris(settled);splinters(settled)
    sun.opacity=.128
    if(settled)return
    m.sfx('glass');m.cut.shake(.49);m.ui?.flash?.('#ffe8ba')
    const lamp=new T.PointLight(0xffddb1,mobile?0:185,17);lamp.position.set(6,3.9,-14)
    if(!mobile)a.group.add(lamp)
    let age=0
    const off=m.each(dt=>{age+=dt;lamp.intensity=185*Math.exp(-age*5);if(age>.84){lamp.removeFromParent();off()}})
  }
  if(ruined){
    a.shatter(true)
    a.pews=pews.filter((_,i)=>i!==6&&i!==8)
  }
}

function tables(w,x,z,n,cake=false){
  const {rail,put,grid,turned,paint,shaft,rand,obstacle,mobile}=w
  const drape=grid('linen'+n,mobile?36:88,7,(u,v)=>{
    const q=u*tau,f=sin(q*16+n+v*.41)+.48*sin(q*23+v),r=1.04+(.084+.054*f)*(1-v)
    return [r*cos(q),.77*v+.035+.028*cos(q*9+n),r*sin(q),.78+.18*f]
  })
  put(drape,x,0,z,1,1,1,ivory,'cloth').rotation.y=rand()
  const top=turned('table',[[0,-.06],[1,-.06],[1.065,-.04],[1.06,0],[1.02,.017],[0,.017]],36)
  put(top,x,.831,z,1,1,1,ivory)
  obstacle(x,z,2.16,2.16,.86)
  if(cake)return
  flowers(w,x,1.09,z,.38)
  put(turned('vase',[[.16,0],[.14,.04],[.09,.12],[.17,.18],[.19,.26]],12),x,.84,z,1,1,1,gold,'gold')
  for(let i=0;i<6;i++){
    const q=i*PI/3+n*.24+.04*rand(),u=sin(q),v=cos(q),r=1.32+rand()*.16
    const place=(d,l)=>[x+d*u+l*v,z+d*v-l*u]
    const [b,c]=place(r,0)
    shaft(b,.477,c,.495,.082,.495,oak,'wood')
    for(const k of sides){
      const [h,j]=place(r+.18,.175*k),[l,o]=place(r-.165,.175*k)
      shaft(h,.506,j,.049,1.01,.049,oak,'wood')
      shaft(l,.23,o,.046,.48,.046,oak,'wood')
    }
    const [h,j]=place(r+.18,0)
    rail(h,.976,j,.48,.115,.064,0x784026,'wood').rotation.y=q
    for(const k of [-1,0,1])shaft(h+.08*k*v,.724,j-.08*k*u,.021,.427,.021,oak,'wood')
    const [px,pz]=place(.76,0),[gx,gz]=place(.644,.215)
    shaft(px,.858,pz,.348,.027,.348,gold,'gold')
    shaft(px,.879,pz,.302,.02,.302,0xfffcf3)
    rail(px,.9,pz,.139,.027,.234,i%2?0x7f8967:0x426258).rotation.y=q
    if(!mobile)put(turned('flute',[[.051,0],[.014,.018],[.01,.087],[.05,.122],[.041,.22],[.037,.22],[.04,.125],[0,.105]],10),gx,.854,gz,1,1,1,0xffdb9e,'gold')
  }
}
function canopy(w,z,i){
  const {a,grid,put,tube,shaft,bud,rand,own,T,mobile,custom}=w
  const section=a.cluster(0,0,z)
  const offset=i===0?-3.57:0
  const lantern=own(new T.MeshBasicMaterial({color:0xffc075,toneMapped:false}))
  lantern.onBeforeCompile=s=>{
    s.fragmentShader='varying float band;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight*=.71+.37*pow(1.-abs(band)*1.91,2.)+.09*sin(band*105.);
      #include <opaque_fragment>`)
    s.vertexShader='varying float band;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nband=position.y;')
  }
  const roof=grid('sail'+i,mobile?40:88,mobile?28:60,(u,v)=>{
    const x=u*2-1,y=v*2-1,r=Math.hypot(x,y),q=Math.atan2(x,y)
    const seam=Math.pow(.5+.5*cos(q*24),8)
    const h=2.96+3.8*(1-Math.min(1,r*.91))**2+.19*cos(x*PI/2)*cos(y*PI/2)
    return [7*x+offset*(1-abs(x))*(1-abs(y)),h+.046*seam-.12*abs(sin(PI*6*y))*x**8,5*y,.87-.14*seam+.08*sin(q*24)+.085*cos(r*6)]
  })
  const fabric=own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,color:0xffce8c,emissive:0x4f3016,roughness:.84}))
  custom(roof,fabric,0,0,0,section)
  const mast=a.cluster(offset,0,z)
  shaft(0,3.46,0,.195,6.92,.195,0x90552f,'wood',mast)
  for(const h of [.19,.94,5.9,6.32])shaft(0,h,0,.246,.189,.246,gold,'gold',mast)
  for(const s of sides){
    for(const j of [-1,0,1]){
      const pts=[]
      for(let k=0;k<=16;k++){
        const f=k/16,x=s*6.93*f+offset*(1-f),y=5.62-2.91*f-1.67*sin(f*PI),b=j*4.94*f
        pts.push([x,y,b])
        if(k>1&&(!mobile||k%2===0))bud(x,y-.065,b,.085,.134,.085,0xffefaf,'glow',section)
      }
      put(tube('festoon'+i+s+j,pts,.014,16),0,0,0,1,1,1,0x35241b,'wood',section)
    }
    for(let j=0;j<3;j++){
      const x=s*(2.56+rand()*1.6),v=j*3-3,r=.48+rand()*.24
      shaft(x,3.22,v,.014,1.22,.014,oak,'wood',section)
      put(w.turned('lantern',Array.from({length:19},(_,i)=>[.5*sin(PI*i/18)*(i%2?.94:1),-.5*cos(PI*i/18)]),16),x,2.76,v,r,r,r,0xffffff,lantern,section)
    }
    for(let j=0;j<3;j++)shaft(s*6.91,1.53,z+5-j*3.33,.143,3.06,.143,oak,'wood')
  }
  const original=roof.attributes.position.array.slice(),geo=roof
  return k=>{
    const p=geo.attributes.position
    for(let j=0;j<p.count;j++){
      const x=original[j*3],y=original[j*3+1],v=original[j*3+2],u=(1-abs(x)/7)
      p.setXYZ(j,x+sin(v*2)*k*.35*u,Math.max(.86,y-k*u*(3.95+.85*cos(v*.62)+.38*sin(8*x))),v)
    }
    p.needsUpdate=true
    geo.computeVertexNormals()
    section.rotation.z=(i%2?1:-1)*k*.081
    section.position.y=-.46*k
    mast.rotation.z=(i%2?1:-1)*k*1.32
    fabric.emissive.setRGB(.085*(1-k),.032*(1-k),.009)
  }
}
function street(w){
  const {a,rail,shaft,bud,rand,mobile,surface}=w
  for(const s of sides){
    surface('brick',0x974b39,s*13,7,-21,63,16,-s*PI/2,6.4,[1.1,.93,.74])
    for(let j=0;j<16;j++){
      const z=2-j*3.2
      for(let k=0;k<3;k++){
        const y=1.65+k*3.31
        rail(s*12.87,y,z,.32,2.31,1.67,0x56382a)
        rail(s*12.66,y,z,.12,2.07,1.39,k%2?0x496571:0x242935)
        for(const h of [-1.08,0,1.12])rail(s*12.55,y+h,z,.44,h?.18:.066,1.88,cream)
        rail(s*12.57,y,z,.09,2.22,.081,cream)
      }
      if(j%2===0){
        shaft(s*10.2,2.35,z,.41,5,.41,0x422822,'wood')
        for(let k=0;k<10;k++){
          const g=w.grid('canopy'+k%3,mobile?8:14,mobile?5:9,(u,v)=>{
            const q=u*tau,t=v*PI,r=1+.11*sin(9*q+k)*sin(t*7)+.13*cos(7*q+t*11)
            return [r*cos(q)*sin(t),-cos(t)*r,r*sin(q)*sin(t),.39+.72*v+.13*sin(q*11)]
          })
          w.put(g,s*(9.7+rand()*2.3),4.21+rand()*3,z+rand()*4,1.49,1.28,1.62,[0x3a4921,0x6c7e35,0x969a47][k%3],'cloth')
        }
      }
    }
    for(let j=0;j<85;j++){
      const z=-j*.48
      const leaf=w.grid('hedge'+j%3,9,6,(u,v)=>{
        const q=u*tau,t=v*PI,r=.86+.16*sin(5*q+j)*cos(4*t)+.11*sin(q*7+t*12)
        return [r*cos(q)*sin(t),-cos(t)*r,r*sin(q)*sin(t),.29+v*.68+.26*sin(q*6)]
      })
      w.put(leaf,s*7.87,.59,z,.97,.74+rand()*.21,.97,0x4a5b29,'cloth')
      for(let k=0;k<(mobile?3:8);k++)w.part(s*(7.17+.45*rand()),.74+rand()*.58,z+rand()*.5,.28,.36,.23,k%2?0x646e36:0x49572b,'leaf').rotation.z=rand()*2-1
    }
    for(const x of [7.45,11.5])rail(s*x,-.04,-22,5.1,.08,51,0x6b723b)
  }
  surface('brick',0x914832,0,6,-46.8,30,13,0,6.8)
  for(let j=-4;j<=4;j++)for(const y of [1.4,4.6,7.8]){
    rail(j*3,y,-46.6,1.47,2.26,.33,0x392c24)
    rail(j*3,y,-46.38,1.31,2,.11,0x3b515b)
    rail(j*3,y-1.04,-46.36,1.62,.17,.48,cream)
  }
  rail(0,14,-20,40,.28,60,0xbed8ec,'glow')
  rail(0,4,.32,22,9,.55,cream)
  for(let i=-3;i<4;i++)rail(i,.014,-35,.64,.02,2.61,0xbfaa92)
  for(const z of [-38,-39.5])rail(0,.02,z,21,.066,.12,0x726455,'gold')
  const tram=a.cluster(0,0,-38.84),doors=[]
  for(const s of sides){
    rail(s*4.25,1.44,0,6.64,2.48,2.41,0x155944,'stone',tram)
    rail(s*4.25,1.93,1.22,6.69,1.38,.09,ivory,'stone',tram)
    for(let j=0;j<5;j++){
      const x=s*(1.65+j*1.29)
      rail(x,1.95,1.31,1.16,1.1,.086,0x2c3641,'stone',tram)
      rail(x,1.96,1.37,1.03,.99,.063,0x577984,'stone',tram)
      rail(x,2.22,1.41,1.04,.04,.025,cream,'stone',tram)
    }
    const door=new w.T.Group()
    tram.add(door);doors.push(door)
    door.position.set(s*1.49,0,1.46)
    rail(0,1.32,0,.985,2.46,.14,0xe3cd95,'stone',door)
    rail(0,1.82,.08,.81,1.23,.052,0x1e3641,'stone',door)
    rail(-s*.47,1.32,.09,.052,2.45,.04,0x211a17,'stone',door)
    for(const x of [3.63,5.32])shaft(s*x,.42,0,.83,2.43,.83,0x282522,'stone',tram).rotation.x=PI/2
  }
  rail(0,2.78,0,15.32,.36,2.65,ivory,'stone',tram)
  rail(0,.32,0,15.35,.23,2.53,0x2c3034,'stone',tram)
  rail(0,1.43,-1.21,3,2.38,.13,0x333a35,'stone',tram)
  rail(0,.14,1.46,2.03,.28,.68,0x62594e,'stone',tram)
  for(const s of sides){
    for(let j=0;j<5;j++)shaft(-4.55+s*1.21,.51,-31.4-j*.66,.07,1.01,.07,0x1c352e)
    rail(-4.55+s*1.21,1,-32.72,.091,.1,2.76,0x17372d)
  }
  shaft(-3.34,1.67,-31.4,.09,3.34,.09,0x18362d)
  shaft(-3.34,3.23,-31.4,.97,.132,.97,0xfaf4dd,'glow').rotation.x=PI/2
  for(const side of sides)a.sign('T',-3.34,3.24,-31.4+.09*side,.59,.61,'#faf4dd','#132b26',side>0?0:PI)
  for(let j=0;j<11;j++){
    rail(-4.55,-.14-j*.184,-33.95+j*.24,2.42,.2,.28,0x776856)
    rail(-4.55,-.036-j*.184,-34.07+j*.24,2.4,.024,.06,0xe2b96b)
  }
  w.obstacle(-4.55,-32.77,2.43,2.72,.99)
  for(const s of sides)rail(-4.55+s*1.23,-1,-32.72,.11,2.05,2.78,0x48443c)
  rail(-4.55,-1.15,-31.39,2.53,2.4,.13,0x282621)
  a.tram=tram
  a.closeDoors=t=>doors.forEach((door,i)=>door.position.x=(i?1:-1)*(1.49-.994*t))
}
export function reception(m,a,after=false){
  const w=workshop(m,a),{rail,shaft,put,turned,rand,lights,mobile}=w
  w.paint('cloth').vertexColors=true
  street(w)
  const sections=[]
  for(let i=0;i<3;i++){
    const z=-5-10*i
    sections.push(canopy(w,z,i))
    lights.push([0,1.9,z,7.8,[1.46,.87,.38]])
    const v=z-3
    rail(0,.41,v,3.54,.82,1.04,ivory)
    const hem=w.grid('banquet',mobile?42:92,6,(u,v)=>{
      const q=u*114+v*.32,d=sin(q)+.47*sin(q*1.81)
      return [(u-.5)*(3.62+.17*(1-v)),.039+v*.786+.022*sin(q),(.058+.038*d)*(1-v),.74+d*.19]
    })
    for(const s of sides)put(hem,0,0,v+s*.59,1,1,1,0xffe5c6,'cloth').rotation.y=s>0?0:PI
    for(let j=-4;j<=4;j++){
      const u=j*.31
      shaft(u,.923,v+.24,.103,.156,.103,0xffc978,'glow')
      w.spill(u,1.045,v+.24,0xff932e,.43)
    }
    rail(0,.76,v,3.68,.16,1.18,0xfff2d5)
    w.obstacle(0,v,3.62,1.1,.85)
    for(const x of [-1.49,0,1.49])flowers(w,x,.89,v,.29)
    for(const s of sides)for(let j=0;j<2;j++)tables(w,s*4.69,z+1.74-4.89*j,(i+j+(s+1))%3)
  }
  const cake=a.cluster(-2.43,0,-5.71)
  tables(w,-2.43,-5.71,1,true)
  const tier=turned('cake',[[0,0],[.5,0],[.51,.021],[.49,.05],[.49,.265],[.472,.29],[0,.29]],32)
  shaft(0,.91,0,1.17,.12,1.17,gold,'gold',cake)
  for(let j=0;j<3;j++){
    const r=1-j*.23,y=.978+.291*j
    put(tier,0,y,0,r,1,r,ivory,'stone',cake)
    for(let i=0;i<24;i++)w.bud(cos(i*PI/12)*r*.49,y+.056,sin(i*PI/12)*r*.49,.053,.051,.053,0xffd6af,'stone',cake)
    flowers(w,r*.39,y+.06,r*.27,.135,[],cake)
  }
  flowers(w,0,1.84,0,.209,[],cake)
  const crumbs=w.scatter(mobile?55:160,[ivory,0xffd296,0xbc574b,0x734125],.39,()=>[-2.43,1+rand(),-5.71,rand()*6-2,rand()*4,rand()*5-2])
  floor(w,true)
  const asphalt=w.surface('road',0x484440,0,.011,-38.36,21,16.71,'floor',5)
  for(const mesh of [asphalt,...a.group.children.filter(o=>o.material?.customProgramCacheKey?.()==='reception')]){
    const mat=mesh.material,old=mat.onBeforeCompile,z=mesh.position.z
    mat.onBeforeCompile=s=>{
      old(s)
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        if(abs(floorPos.x+4.55)<1.21 && abs(floorPos.y-(${(32.77+z).toFixed(3)}))<1.37)discard;
        #include <opaque_fragment>`)
    }
  }
  w.finish()
  a.cake=cake
  a.collapse=(i,k)=>sections[i](k)
  a.smash=settled=>{cake.visible=false;crumbs(settled)}
  const trophy=a.cluster(0,0,0)
  cup(w,0,0,0,trophy);flowers(w,0,.52,0,.24,[],trophy);w.finish()
  a.trophy=trophy
  if(after){
    a.tram.visible=trophy.visible=false
    a.smash(true);sections.forEach(f=>f(1))
  }
}
