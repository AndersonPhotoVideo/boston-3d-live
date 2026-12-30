import {workshop} from './set-workshop.js'

const {sin,cos,PI,abs}=Math,tau=2*PI,sides=[-1,1],gold=0xe3a648,stone=0xdabb92,iron=0x27202a,night=0x101e3b,wine=0x75132a,walnut=0x45251d

function picture(w,i){
  const {T,mobile,rand,own}=w,cv=document.createElement('canvas'),p=cv.getContext('2d')
  cv.width=mobile?128:256;cv.height=cv.width
  p.scale(cv.width/256,cv.height/256)
  if(i===0){
    p.fillStyle='#192449';p.fillRect(0,0,256,256)
    p.strokeStyle='#f2be6b';p.lineWidth=2
    for(const r of [74,96,101,115,126]){
      p.beginPath();p.arc(128,128,r,0,tau);p.stroke()
    }
    for(let j=0;j<120;j++){
      const q=j*tau/120
      p.beginPath();p.moveTo(128+cos(q)*100,128+sin(q)*100);p.lineTo(128+cos(q)*(j%5?106:115),128+sin(q)*(j%5?106:115));p.stroke()
    }
    p.fillStyle='#ffc56b'
    for(let j=0;j<48;j++){
      const q=j*PI/24,r=j%2?43:89
      p.lineTo(128+cos(q)*r,128+sin(q)*r)
    }
    p.fill();p.beginPath();p.arc(128,128,36,0,tau);p.fill()
  }else{
    const g=p.createLinearGradient(0,0,0,256)
    g.addColorStop(0,i%2?'#435774':'#473d32');g.addColorStop(.57,i%3?'#efd499':'#ce8958');g.addColorStop(.6,'#897258');g.addColorStop(1,'#172127')
    p.fillStyle=g;p.fillRect(0,0,256,256)
    const sun=45+rand()*165
    p.fillStyle='#ffedbc';p.beginPath();p.arc(sun,107,17,0,tau);p.fill()
    for(let j=0;j<340;j++){
      p.fillStyle=j%2?'#f5d68c22':'#11213c19'
      p.fillRect(rand()*256,rand()*132,rand()*67,2+rand()*8)
    }
    for(let j=0;j<3;j++){
      p.fillStyle=['#89776a','#5e5350','#36302a'][j]
      p.beginPath();p.moveTo(0,161)
      for(let u=0;u<272;u+=8)p.lineTo(u,105+16*j+16*sin(u*.058+i+j)+rand()*12)
      p.lineTo(256,161);p.fill()
    }
    for(let j=0;j<1100;j++){
      const x=rand()*256
      p.fillStyle=abs(x-sun)<12+rand()*26?'#f9c07672':j%2?'#fff9d537':'#151d2867'
      p.fillRect(x,161+rand()*96,rand()*17,rand()*2)
    }
    p.translate(65+rand()*122,185);p.scale(.73+rand()*.33,.76+rand()*.34)
    p.fillStyle='#261c16';p.beginPath();p.moveTo(-69,-13);p.lineTo(66,-11);p.lineTo(36,5);p.lineTo(-47,6);p.fill()
    for(const x of [-35,0,33]){
      const h=x?81:119
      p.fillStyle='#211a16';p.fillRect(x,-h,2,h)
      for(let y=0;y<3;y++){
        p.fillStyle=['#ffdfaa','#e5c690','#baa079'][y]
        const k=-h+5+y*(h-12)/3
        p.beginPath();p.moveTo(x+2,k);p.quadraticCurveTo(x+23,k+9,x+30,k+h*.24);p.lineTo(x+1,k+h*.23);p.fill()
      }
    }
  }
  p.setTransform(cv.width/256,0,0,cv.height/256,0,0)
  for(let j=0;j<8200;j++){
    p.fillStyle=j%2?'#ffe0a321':'#301a121c'
    p.fillRect(rand()*256,rand()*256,rand()*4,1+rand()*2)
  }
  const map=own(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace
  return own(new T.MeshBasicMaterial({map,side:T.DoubleSide}))
}
function rope(w,x,z,length,q=0){
  const {shaft,bud,put,tube}=w
  for(const s of sides){
    const u=x+cos(q)*s*length/2,v=z-sin(q)*s*length/2
    shaft(u,.45,v,.052,.86,.052,gold,'gold')
    shaft(u,.044,v,.42,.083,.42,gold,'gold')
    bud(u,.91,v,.129,.129,.129,gold,'gold')
  }
  put(tube('cord',[[-1,0,0],[0,-.36,0],[1,0,0]],.034),x,.823,z,length/2,1,1,wine).rotation.y=q
}
function drinks(w,x,z,n){
  const {put,turned,rand,shaft}=w
  for(let j=0;j<n;j++){
    const v=z+j*.157
    put(turned('bottle',[[0,0],[.049,0],[.049,.21],[.044,.24],[.019,.28],[.018,.354],[.021,.36]],9),x,1.13,v,1,.84+rand()*.28,1,[0x473722,0x243327,0x764233][j%3])
    shaft(x,1.251,v,.1,.109,.1,0xe2cca3)
  }
}
function bar(w,x,z){
  const {rail,shaft,obstacle}=w
  obstacle(x,z,1.09,4.43,1.14)
  rail(x,.56,z,1,1.12,4.32,iron)
  rail(x,1.106,z,1.18,.09,4.53,0x58372b,'wood')
  for(const s of sides){
    for(let j=-6;j<=6;j++)rail(x+s*.521,.56,z+j*.31,.077,.93,.302,0x826048,'gold')
    for(const y of [.12,1])rail(x+s*.568,y,z,.034,.028,4.23,0xffb354,'glow')
  }
  drinks(w,x,z-1.7,8);drinks(w,x,z+1.08,5)
  shaft(x,1.31,z,.291,.37,.291,gold,'gold')
  for(let i=0;i<29;i++){
    const q=i*2.4,r=.36*w.rand()
    w.bud(x+cos(q)*r,1.7+w.rand()*.51,z+sin(q)*r,.19,.27,.165,i%3?0xae184a:0xf35b68).rotation.z=q
  }
}
function party(w,x,z,i){
  const {shaft,put,grid,obstacle,spill}=w
  const line=grid('velvet'+i%3,w.mobile?30:60,6,(u,v)=>{
    const t=u*tau,f=sin(15*t+i+.37*v),r=.55+(1-v)*(.085+.06*f)
    return [cos(t)*r,.042+v*1.04+.016*f,r*sin(t),.62+.29*f]
  })
  put(line,x,0,z,1,1,1,wine,'cloth')
  shaft(x,1.087,z,1.15,.055,1.15,wine)
  obstacle(x,z,1.03,1.03,1.1)
  for(let j=0;j<3;j++){
    shaft(x+j*.14-.14,1.201,z,.113,.18,.113,0xffcc80,'glow')
    spill(x+j*.14-.14,1.27,z,0xff8822,.71)
  }
}
function rotunda(w){
  const {T,rail,put,shape,shaft,grid,own,surface,lights,obstacle,spill}=w
  const ring=shape('ring',()=>new T.TorusGeometry(1,.017,6,48))
  const oculus=shape('disc',()=>new T.CircleGeometry(1,48))
  const star=picture(w,0)
  const dome=grid('dome',64,18,(u,v)=>{
    const q=u*tau,t=v*PI/2,r=10.69*cos(t)
    return [r*cos(q),5.43+6.47*sin(t),r*sin(q),.8+.15*cos(16*q)]
  })
  put(dome,0,0,-10,1,1,1,0xe3b582,'cloth')
  put(oculus,0,11.43,-10,3.36,3.36,1,0xfff3d7,'glow').rotation.x=PI/2
  for(let j=0;j<16;j++){
    const q=tau*j/16,dx=sin(q),dz=cos(q)
    const rib=w.tube('dome-rib',Array.from({length:15},(_,i)=>[0,5.27+6.53*sin(i*.09),10.51*cos(i*.09)]),.104)
    put(rib,0,0,-10,1,1,1,gold,'gold').rotation.y=q
    if(j%2){
      const disc=put(oculus,dx*8.64,8.68,-10+dz*8.64,1.48,2.19,1,0xffffff,star)
      disc.rotation.set(.73,q+PI,0,'YXZ')
      put(ring,dx*8.64,8.68,-10+dz*8.64,1.51,2.22,1,gold,'gold').rotation.copy(disc.rotation)
    }
  }
  for(let j=0;j<8;j++){
    const q=tau*j/8,c=cos(q),s=sin(q),r=9.74
    const panel=(x,y,z,b,h,d,color,mat)=>{const o=rail(c*x+s*z,y,-10+c*z-s*x,b,h,d,color,mat);o.rotation.y=q;return o}
    if(j!==4){
      panel(0,2.89,r,8.18,5.78,.31,stone)
      w.a.wall([s*r-c*4.07,-10+c*r+s*4.07],[s*r+c*4.07,-10+c*r-s*4.07],6)
    }
    if([0,3,5].includes(j)){
      panel(0,1.7,r-.221,2.18,3.4,.18,0x34251d)
      for(const k of sides){
        panel(k*1.16,1.75,r-.32,.22,3.52,.27,stone)
        panel(k*.51,1.59,r-.33,.95,3.1,.085,0x613620,'wood')
        panel(k*.51,1.76,r-.386,.64,1.08,.045,night)
      }
      panel(0,3.56,r-.32,2.83,.23,.38,stone)
      panel(0,3.81,r-.45,.77,.076,.2,0xffd49a,'glow')
    }
    for(const [y,h,d,co] of [[.18,.36,.39,0x825a40],[.44,.084,.53,stone],[5.12,.23,.64,0xb38a62],[5.32,.14,.76,gold],[5.53,.21,.87,stone],[5.71,.098,.91,0xffc878]]){
      if(j!==4||y>5)panel(0,y,r,8.25,h,d,co,co===gold?'gold':co===0xffc878?'glow':'stone')
    }
    for(const k of sides){
      const x=3.43*k
      panel(x,2.64,r-.35,.66,5.28,.49,0xb68b65)
      for(let f=-3;f<=3;f++)shaft(s*(r-.63)+c*(x+.078*f),2.67,-10+c*(r-.63)-s*(x+.078*f),.083,4.51,.083,stone)
      for(const y of [.34,4.91,5.04])panel(x,y,r-.42,.93,.145,.86,y>4?gold:stone,'gold')
      spill(s*(r-.83)+c*x,5.53,-10+c*(r-.83)-s*x,0xffa94b,2.64)
    }
  }
  for(const y of [.085,.23,.91,1.045])put(ring,0,y,-10,2.32,2.32,1,y===1.045?gold:iron,'gold').rotation.x=PI/2
  shaft(0,.021,-10,4.52,.042,4.52,0xffc579,'glow')
  for(let i=0;i<24;i++){
    const q=i*tau/24,x=2.31*sin(q),z=-10+2.31*cos(q)
    shaft(x,.58,z,.059,1.03,.059,iron)
    w.bud(x,1.114,z,.105,.105,.105,gold,'gold')
    const k=q+PI/24
    put(ring,2.31*sin(k),.564,-10+2.31*cos(k),.246,.253,1,0x403326,'gold').rotation.y=k
    w.a.wall([x,z],[2.31*sin(q+PI/12),-10+2.31*cos(q+PI/12)],1.04)
  }
  for(const r of [2.6,2.79,4.46,6.74])put(ring,0,.016,-10,r,r,.3,0x473526).rotation.x=PI/2
  for(const s of sides){
    bar(w,s*7.66,-10)
    rope(w,s*6.58,-10,3.21,PI/2)
    for(let i=0;i<4;i++)party(w,s*(i%2?4.94:3.39),[-3.86,-6.22,-14.27,-16.11][i],i)
    for(const z of [-4,-10,-16])lights.push([s*5,1.2,z,5.01,[1.87,.91,.29]])
  }
  for(let i=0;i<11;i++)rail(-8.44+i*.131,.56,-5.43,.107,1,.36,0x8f725d)
  for(let j=0;j<12;j++){
    const q=j*tau/12
    put(w.profile('inlay-star',[[0,.837],[.125,0],[0,-.128],[-.125,0]],.009,0),0,.013,-4.87,1,j%3?.77:1,1,0x523724,'wood').rotation.set(-PI/2,0,q)
  }
  put(ring,0,.02,-4.87,1.059,1.059,.143,0x4d3632).rotation.x=PI/2
  for(const s of sides){
    for(const y of [1.49,1.98,2.47,2.96]){
      rail(s*9.27,y,-10,.53,.076,4.95,walnut,'wood')
      rail(s*9.041,y-.044,-10,.061,.045,4.86,0xffbd5b,'glow')
      drinks(w,s*9.23,-12.17,9);drinks(w,s*9.23,-10.71,9);drinks(w,s*9.23,-9.26,9)
    }
    for(let i=0;i<8;i++){
      const z=-8.67-.376*i
      rail(7.67*s,.217,z,.083,.056,.124,gold,'gold')
    }
  }
  const floor=surface('onyx',0xc59e7e,0,0,-10,20,20,'floor',5,[.44,.32,.21])
  return floor
}
function plinth(w,x,z,h,ink=stone){
  w.obstacle(x,z,1.24,1.27,h)
  for(const [y,b,t] of [[.07,1.42,.14],[.183,1.29,.088],[h/2,1.17,h-.18],[h-.11,1.25,.12],[h,1.36,.095]])w.rail(x,y,z,b,t,b,ink)
}
function exhibit(w,x,z,i){
  const {turned,put,tube,shaft,bud,rail,mobile}=w
  plinth(w,x,z,1.02)
  const parts=[],b=1.07
  if(i%3===0){
    const torso=turned('torso',[[.32,0],[.33,.096],[.204,.16],[.246,.39],[.425,.68],[.42,.78],[.15,.87],[.115,1.06]],18)
    parts.push(put(torso,x,b,z,1,1,.62,stone),bud(x,b+1.186,z,.445,.593,.452,0xe5cdb5))
    for(let j=0;j<13;j++)parts.push(bud(x+.158*sin(j*2.4),b+1.371+.048*cos(j),z+.16*cos(j*2.4),.174,.18,.17,0xc0aa8c))
    for(const s of sides)parts.push(bud(x+s*.371,b+.68,z,.215,.35,.299,stone))
    for(const k of [-1,1])parts.push(bud(x+k*.075,b+1.203,z+.206,.098,.028,.037,0x8c7059))
    parts.push(bud(x,b+1.164,z+.214,.052,.102,.083,0xe2c29b))
  }else{
    const g=turned('urn'+i%3,[[.25,0],[.27,.052],[.17,.109],[.106,.21],[.243,.355],[.38,.62],[.407,.89],[.34,1.04],[.178,1.14],[.166,1.32],[.235,1.355],[.232,1.406],[.19,1.406],[.135,1.3],[.131,1.15]],24)
    parts.push(put(g,x,b,z,1,1,1,i%2?0x152b49:0x964f26))
    for(const s of sides)parts.push(put(tube('urn-grip',[[.32,.88,0],[.52,1.17,0],[.43,1.32,0],[.17,1.21,0]],.033),x,b,z,1,1,1,gold,'gold').rotateY(s<0?PI:0))
    for(const [y,d] of [[.081,.46],[.68,.798],[.91,.81],[1.13,.39],[1.375,.48]])parts.push(shaft(x,b+y,z,d,.034,d,gold,'gold'))
  }
  w.a.exhibits.push({x,z,break:()=>parts.forEach(p=>p.removeInstance())})
}
function gallery(w){
  const {T,put,rail,shaft,bud,shape,grid,lights,surface,obstacle}=w
  const frames=Array.from({length:6},(_,i)=>picture(w,i+1))
  const canvas=shape('canvas',()=>new T.PlaneGeometry())
  const arch=grid('barrel',32,1,(u,v)=>[-6*cos(u*PI),5.25+2.81*sin(u*PI),v*24-12,.76+.2*cos(u*PI*18)])
  put(arch,0,0,-32,1,1,1,0xb58a59,'cloth')
  for(let j=0;j<=12;j++){
    const z=-20-2*j
    put(w.tube('rib',Array.from({length:21},(_,k)=>[6*cos(k*PI/20),5.18+2.77*sin(k*PI/20),0]),.115,32),0,0,z,1,1,1,stone)
    for(let k=0;k<9;k++){
      const q=(k+.5)*PI/9,x=5.87*cos(q),y=5.18+2.72*sin(q)
      if(j<12){
        const r=Math.atan2(2.72*cos(q),-5.87*sin(q))
        rail(x,y,z-1,Math.hypot(5.87*sin(q),2.72*cos(q))*.293,.082,1.58,0x745032).rotation.z=r
        bud(x,y-.068,z-1,.33,.141,.33,gold,'gold')
      }
    }
  }
  for(const s of sides){
    const x=s*6
    w.a.wall([x,-20],[x,-44],6)
    surface('eggshell',0x801c29,x,2.71,-32,24,5.42,-s*PI/2,3.1,[.48,.31,.25])
    for(const y of [.095,1.01,1.11,5.04,5.21])rail(s*5.91,y,-32,.31,.106,24,y===1.11?gold:walnut,'wood')
    for(let j=0;j<24;j++){
      const z=-20.5-j
      rail(s*5.92,.52,z,.21,1,.99,walnut,'wood')
      rail(s*5.795,.56,z,.09,.69,.831,0x633620,'wood')
    }
    for(let j=0;j<6;j++){
      const z=-22-4*j,b=j%2?2.58:3.12,h=j%2?2.66:2.17
      put(canvas,s*5.764,2.98,z,b,h,1,0xffffff,frames[s>0?j:5-j]).rotation.y=-s*PI/2
      for(const v of sides)for(const r of [.036,.124,.187]){
        const c=r===.124?0x6d4026:gold
        rail(s*(5.78-r),2.98+v*(h/2+r),z,.118,.09,b+.42,c,'gold')
        rail(s*(5.78-r),2.98,z+v*(b/2+r),.118,h+.432,.088,c,'gold')
      }
      rail(s*5.45,4.63,z,.198,.09,1.24,gold,'gold')
      rail(s*5.431,4.55,z,.16,.056,1.12,0xffdc89,'glow')
      w.spill(s*5.39,4.52,z,0xff952a,.917)
      lights.push([s*5.19,3.51,z,3.1,[2.93,1.57,.88]],[s*4,.46,z,3.7,[1.17,.51,.21]])
      if(j!==3)exhibit(w,s*(j%2?3.41:3.93),z,j+(s>0?1:0))
    }
    for(const z of [-20,-44]){
      w.a.wall([s*3.19,z],[s*10,z],7.9)
      rail(s*6.61,3.55,z,6.81,7.1,.48,stone)
      for(const d of [3.36,3.75])shaft(s*d,2.71,z,.468,5.42,.742,stone)
      for(const h of [.21,4.87,5.12])rail(s*3.56,h,z,1.17,.22,1.18,gold,'gold')
    }
  }
  for(const z of [-20,-44]){
    const curve=Array.from({length:25},(_,i)=>[3.21*cos(PI*i/24),4.021+2.34*sin(PI*i/24)])
    for(const side of sides){
      const edge=curve.slice(0,13).map(([x,y])=>[side*x,y])
      put(w.profile('spandrel'+side,[[0,9.91],[side*3.33,9.91],...edge],.56),0,0,z,1,1,1,stone)
      for(const dx of [-.38,.38])put(w.tube('archivolt',curve.map(([x,y])=>[x,y,0]),.145,36),0,0,z+dx,1,1,1,gold,'gold')
      for(let j=0;j<12;j++){
        const q=(j+.5)*PI/24
        rail(side*3.57*cos(q),4.02+2.71*sin(q),z,.471,.338,.81,j%2?0xb68c56:stone).rotation.z=side*q
      }
    }
    for(const y of [7.11,7.39])rail(0,y,z,8.49,.163,.96,gold,'gold')
  }
  obstacle(-3.88,-34,1.44,2.91,1.12)
  for(const [y,d,c] of [[.16,1.48,stone],[.61,1.32,0xb49d83],[1.07,1.48,stone]])rail(-3.88,y,-34,d,y===.61?.83:.19,2.98,c)
  for(let j=0;j<6;j++)shaft(-3.18,.61,-35.2+j*.48,.106,.682,.106,gold,'gold')
  rail(3.71,.52,-34,1.26,.22,3.29,wine);obstacle(3.71,-34,1.26,3.28,.6)
  for(const s of sides)for(const k of sides)shaft(3.71+s*.51,.24,-34+k*1.48,.076,.48,.076,gold,'gold')
  surface('inlay',0x905c36,0,0,-32,12,24,'floor',4.4,[.67,.42,.23])
  for(const x of [-4.76,-4.61,4.61,4.76])rail(x,.008,-32,.065,.014,24,walnut)
  const fixture=w.a.cluster(0,4.51,-32)
  w.a.fixture=fixture
  shaft(0,1.8,0,.075,3.7,.075,gold,'gold',fixture)
  bud(0,0,0,.68,.96,.68,gold,'gold',fixture)
  for(let i=0;i<12;i++){
    const q=i*PI/6
    put(w.tube('sconce',[[0,0,0],[.67,-.27,0],[1.12,-.29,0],[1.21,.21,0]],.047),0,0,0,1,1,1,gold,'gold',fixture).rotation.y=q
    shaft(1.21*cos(q),.307,-1.21*sin(q),.105,.43,.105,0xffdd96,'glow',fixture)
  }
}

function skyline(w,z){
  const {put,rail,shaft,shape,T,own,rand,a}=w
  const lamps=[]
  const glass=own(new T.MeshBasicMaterial({toneMapped:false,side:T.DoubleSide}))
  glass.userData.cityLights=true
  const pane=shape('sky-window',()=>new T.PlaneGeometry())
  rail(0,5,z-32,150,70,.13,0x0c1530,glass)
  for(let i=0;i<21;i++){
    const x=(i-10)*2.83,b=2.12+rand()*.7,h=i===12?12.44:i===7?9.43:2.28+rand()*5.41,d=z-9-rand()*9
    rail(x,h*.5-1,d,b,h+2,2,0x0d1221,glass)
    if(i===12||i===7){
      rail(x,h+.19,d,b*.69,.42,1.31,night)
      for(const s of sides)shaft(x+s*.58,h+.82,d,.055,1.92,.054,0x7891b6)
    }
    const building=[]
    for(let j=0;j<h/.36;j++)for(let k=0;k<6;k++){
      if(rand()>.61)continue
      building.push(put(pane,x+b*(k-2.5)/6,j*.359,d+1.013,.25,.156,1,[0x7699cc,0xffdca4,0xfff0bf,0x8ba1bb][k%4],glass))
    }
    building.push(rail(x,h-.02,d,b,.087,2.12,i%3?0x699ed5:0xffd180,glass))
    lamps.push(()=>building.forEach(o=>o.removeInstance()))
  }
  for(let i=0;i<420;i++)put(pane,(rand()-.5)*92,rand()*24,z-31,.108,.108,1,0xcde4ff,glass)
  for(const s of sides){
    rail(42*s,6,z,1,59,82,0x0c1530,glass)
    for(let j=0;j<12;j++){
      rail((31+2*j)*s,2,z-7-j,2,5+rand()*7,3,0x080d19,glass)
    }
  }
  const moon=shape('moon',()=>new T.CircleGeometry(1.14,32))
  put(moon,-7.51,14.11,z-16,1,1,1,0xcce8ff,glass)
  w.spill(-7.51,14.11,z-16,0x8fc3ff,8)
  a.lamps=lamps
}
function trophy(w,x,y,z){
  const p=w.a.cluster(x,y,z)
  for(const [h,r,c] of [[.071,.928,iron],[.162,.847,gold],[.244,.693,gold]])w.shaft(0,h,0,r,.125,r,c,'gold',p)
  for(let j=0;j<24;j++){
    const q=j*tau/24,h=1.07+.31*cos(q),u=.326*sin(q),v=.326*cos(q)
    w.shaft(u,.274+h/2,v,.022,h,.022,gold,'gold',p)
    w.bud(u,.28+h,v,.044,.054,.044,gold,'gold',p)
    w.put(w.profile('flag',[[0,0],[.16,-.051],[0,-.102]],.012,0),u,.247+h,v,1,1,1,gold,'gold',p).rotation.y=q
  }
  return p
}
function court(w){
  const {a,rail,shaft,bud,surface,lights,obstacle,put,tube,rand,part,mobile}=w
  skyline(w,-64)
  for(let i=-5;i<=5;i++){
    rail(i*2,5,-63.89,.089,10,.14,iron)
    rail(i*2,10,-54,.161,.16,20,iron)
    rail(0,10,-54+i*2,20,.13,.15,iron)
    rail(0,5+i,-63.85,20,.069,.091,iron)
  }
  rail(0,10.15,-54,20,.16,20,0x224b7d,'glow')
  for(const s of sides)for(const i of [2,6,8]){
    rail(i*s,9.813,-54,.218,.157,20,0x424456)
    for(let j=0;j<9;j++){
      shaft(i*s,9.636,-46-j*2,.197,.32,.197,iron)
      shaft(i*s,9.476,-46-j*2,.159,.065,.159,0xfff4cd,'glow')
      w.spill(i*s,9.44,-46-j*2,0xa0cbff,.93)
    }
  }
  for(const s of sides){
    surface('tile',0x876b77,s*10,5,-54,20,10,-s*PI/2,6,[.3,.31,.85])
    for(const z of [-46,-51,-56,-61]){
      rail(s*9.58,5,z,.81,10,.88,0x4c5466)
      rail(s*9.13,.14,z,.27,.28,1.06,0xf73148,'glow')
      w.spill(s*9.02,.54,z,0xf8124b,2.73)
      lights.push([s*8.91,1.35,z,5.72,[2.43,.063,.28]])
    }
    bar(w,7.63*s,-53)
    party(w,7*s,-48,3);party(w,7*s,-59,2)
    const x=4.52*s
    plinth(w,x,-58,.91,0xa49386)
    for(let i=0;i<7;i++){
      const q=i*2.399,r=1.08+rand()*.63,y=3.69+rand()*1.12
      put(tube('branch'+i,[[0,0,0],[.17,.88,.11],[.53,1.61,-.06],[r,y-1,0]],.078,10),x,.91,-58,1,1,1,0x775537,'wood').rotation.y=q
      for(let j=0;j<(mobile?94:212);j++){
        const k=j*2.4,b=rand()*.91
        part(x+r*cos(q)+b*sin(k),y+rand()*1.17-.42,-58-r*sin(q)+b*cos(k),.231,.395,.167,[0x25412d,0x555931,0x627249,0x8e8043][j%4],'leaf').rotation.set(k,q,k)
      }
    }
    w.spill(x,1,-58,0xffab42,3.12)
    lights.push([x,1.42,-58,4.67,[2.12,1.32,.26]])
    const bench=w.profile('bench',[[-1.47,0],[-1.47,.26],[-1.31,.51],[-.97,.56],[-.5,.42],[.5,.42],[.97,.56],[1.31,.51],[1.47,.26],[1.47,0],[1.32,0],[1.29,.26],[1.08,.37],[.46,.282],[-.46,.282],[-1.08,.37],[-1.29,.26],[-1.32,0]],.9,.054)
    put(bench,x,.056,-50,1,1,1,0x384366,'gold').rotation.y=PI/2
    obstacle(x,-50,.92,2.94,.59)
    rope(w,s*1.55,-57.4,2.11,PI/2)
  }
  rope(w,0,-56.24,3.11)
  plinth(w,0,-57.57,1.29,0x1c202a)
  rail(0,.122,-57.57,1.49,.049,1.48,0xffb750,'glow')
  a.sign('ON LOAN',0,.81,-56.965,.82,.26,'#231f20','#f3c684')
  a.cup=trophy(w,0,1.34,-57.57)
  lights.push([0,1.76,-57.6,5.19,[2.32,1.47,.6]],[0,2,-62,13,[.21,.56,1.29]])
  surface('onyx',0x777794,0,0,-54,20,20,'floor',6.2,[.23,.32,.73])
}
function circuit(w,dark){
  const {a}=w,power={value:dark?0:1},mats=new Set()
  a.group.traverse(o=>{
    const mat=o.material
    if(mat?.isShaderMaterial&&mat.fragmentShader.includes('vec4(tint,v*v)')){
      mat.uniforms.mains=power
      mat.fragmentShader='uniform float mains;\n'+mat.fragmentShader.replace('vec4(tint,v*v)','vec4(tint,v*v*mix(tint.g<.1?1.:.19,1.,mains))')
    }
    if(!mat||mat.isShaderMaterial||mat.userData.cityLights||mats.has(mat))return
    mats.add(mat)
    const old=mat.onBeforeCompile,key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-museum'
    mat.onBeforeCompile=s=>{
      old(s)
      s.uniforms.mains=power
      s.vertexShader='varying vec3 localP;\n'+s.vertexShader.replace('#include <project_vertex>',`
        localP=position;
        #ifdef USE_INSTANCING
          localP=(instanceMatrix*vec4(localP,1.)).xyz;
        #endif
        #include <project_vertex>`)
      s.fragmentShader='varying vec3 localP; uniform float mains;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        float edge=abs(localP.x);
        float bay=abs(mod(localP.z,4.)-2.);
        float spot=exp(-.68*bay*bay)*smoothstep(2.6,6.,edge);
        float moon=1.-smoothstep(1.,12.,edge);
        vec3 shade=vec3(.047,.092,.237)*(.65+moon)+vec3(.84,.014,.034)*spot;
        float vault=smoothstep(3.6,6.,localP.y);
        vec3 warm=vec3(.69,.523,.36)+vec3(.23,.127,.069)*spot;
        outgoingLight*=mix(shade,mix(warm,vec3(.89,.613,.394),vault),mains);
        outgoingLight+=vec3(.033,.046,.09)*(1.-mains)*moon;
        #include <opaque_fragment>`)
    }
  })
  a.power=v=>{power.value=v}
}
export function museum(m,a,dark=false){
  const w=workshop(m,a,{daylight:false})
  a.exhibits=[]
  w.paint('cloth').vertexColors=true
  rotunda(w);gallery(w);court(w);security(w);armour(w)
  const sparks=w.scatter(w.mobile?54:164,[gold,0xdae9fe,0xe7bb74],.19,()=>[0,1,-32,w.rand()*7-3.5,w.rand()*4,w.rand()*7-3.5],true)
  w.finish()
  circuit(w,dark)
  if(dark)a.lamps.forEach(off=>off())
  a.topple=()=>{
    let t=0
    const stop=m.each(dt=>{
      t+=dt
      a.armour.rotation.z=-Math.min(1.54,t*t*2.13)
      a.armour.position.y=.137+Math.sin(-a.armour.rotation.z)*.218
      if(t>.86){stop();m.sfx('crash')}
    })
    m.own({free:stop})
  }
  a.drop=()=>{
    let t=0
    const stop=m.each(dt=>{
      t+=dt
      a.fixture.position.y=Math.max(.42,4.51-5*t*t)
      a.fixture.rotation.z=Math.min(1.25,t*t)
      if(t>.92){stop();m.sfx('crash');sparks();m.ui.flash('#ffae62')}
    })
    m.own({free:stop})
  }
}

export function bedroom(m,a,dawn){
  const w=workshop(m,a,{daylight:false}),{rail,shaft,bud,put,surface,tube,lights}=w
  lights.push([2,2.4,-5,4.2,[.39,.78,1.2]],[-1.5,2.2,-6,4.1,[1.33,.92,.51]])
  surface('tile',0x88999c,0,0,-4,8,8,'floor',3.2)
  surface('eggshell',0xbcbba8,0,1.8,-8,8,3.6)
  surface('eggshell',0x9eb5b1,0,1.8,0,8,3.6,PI)
  for(let i=0;i<19;i++)rail(-3.67+i*.397,1.773,-.29,.44,3.09,.115,0x52797e).rotation.y=i%2?.51:-.51
  rail(0,3.61,-4,8,.16,8,0xd6d9d1)
  for(const s of sides){
    surface('eggshell',0x83a2a6,s*4,1.8,-4,8,3.6,-s*PI/2)
    rail(s*3.91,.88,-4,.131,.214,8,0x365054)
    rail(s*1.63,3.5,-4,1.18,.044,2.24,0xfff2dc,'glow')
    rail(s*2.85,1.5,-7.56,1.91,3,.8,0x885739,'wood')
    for(const k of sides){
      rail(s*2.85+.469*k,1.53,-7.12,.911,2.87,.063,0xb47a54,'wood')
      shaft(s*2.85+.13*k,1.28,-7.01,.036,.42,.036,0xb5bab4)
    }
    for(const z of [-3.08,-5.22]){
      shaft(s*.51,.32,z,.081,.53,.081,iron)
      shaft(s*.51,.12,z,.199,.112,.199,iron).rotation.z=PI/2
    }
    put(tube('bedrail',[[0,0,0],[0,.37,0],[0,.44,-.09],[0,.44,-.89],[0,.37,-1],[0,0,-1]],.027),s*.648,.51,-3,1,1,1,0xbac9cf)
  }
  rail(0,.557,-4.16,1.28,.146,2.57,0x305260)
  rail(0,.693,-4.16,1.23,.202,2.52,0xe7e3d5)
  bud(0,.812,-4.92,1.08,.179,.663,0xf8f6ee)
  w.paint('cloth').vertexColors=true
  put(w.grid('blanket',36,18,(u,v)=>{
    const q=(u-.5)*PI,vary=sin(39*u+v*3)
    return [.635*sin(q),.734+.373*Math.pow(Math.max(0,cos(q)),.54)+.012*vary,-2.831-v*1.195+.03*sin(q*3),.85+.097*vary]
  }),0,0,0,1,1,1,0x507e91,'cloth')
  rail(0,.799,-5.48,1.35,.41,.085,0x749699)
  rail(0,1.76,-7.84,3.73,.51,.156,0x688789)
  for(let j=0;j<10;j++)shaft(-1.48+j*.32,1.76,-7.73,.131,.08,.131,j%3?0xd2cabb:0x8c4539).rotation.x=PI/2
  shaft(.97,1.27,-5.69,.056,2.41,.056,iron)
  rail(.97,1.77,-5.61,.92,.665,.202,0xd7ddda)
  rail(.97,1.793,-5.499,.807,.48,.031,0x091e2a)
  for(let i=0;i<28;i++){
    const h=i%14
    rail(.612+i*.026,1.79+(h===7?.101:h===9?-.05:0),-5.474,.027,h===7?.225:h===9?.131:.012,.012,0x62ffb3,'glow')
  }
  put(tube('iv',[[0,0,0],[.05,-.86,.34],[-.4,-1.22,.5],[-.51,-.7,1.18]],.015),.97,1.58,-5.56,1,1,1,0x4f8877)
  const sheet=a.cluster(0,1.182,-4.326)
  if(dawn){sheet.visible=false;dawn(w)}
  sheet.rotation.y=-.17
  rail(0,0,0,.85,.009,.602,0xe6e5ca,'glow',sheet)
  for(const s of sides)for(let j=0;j<6;j++){
    rail(s*.266,.007,-.213+j*.083,.19,.003,.008,night,'glow',sheet)
    rail(s*(j%2?.35:.17),.007,-.171+j*.083,.007,.004,.084,night,'glow',sheet)
  }
  for(const r of [.158,.179])put(w.shape('map',()=>new w.T.TorusGeometry(1,.037,4,24)),0,.009,0,r,r,r,night,'glow',sheet).rotation.x=PI/2
  for(let j=0;j<5;j++)rail(0,.011,-.061+j*.032,.158,.003,.009,0xbc212c,'glow',sheet)
  w.finish()
}
export function steps(m,a){
  const w=workshop(m,a,{daylight:false}),{rail,shaft,put,turned}=w
  skyline(w,-17)
  for(let i=0;i<12;i++)rail(0,-.12-i*.169,-5.8-i*.512,24,.235,.535,0x6c7181)
  rail(0,-.116,-2.75,24,.232,5.52,0x57617a)
  for(const s of sides){
    for(let j=0;j<3;j++){
      const x=s*(3+j*3.83)
      put(turned('column',[[1,0],[1,.32],[.89,.34],[.87,.59],[.694,.73],[.61,8.9],[.92,9.4]],24),x,0,-2.9,1,1,1,0x575671)
      for(let i=0;i<16;i++)shaft(x+.651*sin(i*PI/8),4.64,-2.9+.651*cos(i*PI/8),.081,7.87,.081,0x717283)
    }
    rail(s*4.25,.42,-5.33,1.16,.84,1.19,0x4f5167)
    shaft(s*4.25,2.03,-5.33,.107,2.43,.107,iron)
    w.bud(s*4.25,3.41,-5.33,.72,.91,.72,0x445067)
  }
  rail(0,4.28,-.12,25,8.86,.37,0x323041)
  for(let i=-3;i<=3;i++){
    rail(i*2.52,2.44,-.42,2.21,4.92,.36,0x211a25,'wood')
    for(const h of [1.12,3.28])rail(i*2.52,h,-.641,1.923,1.94,.141,0x382631,'wood')
  }
  const cup=trophy(w,-.312,.75,-4.303)
  cup.scale.setScalar(.497);cup.rotation.z=.21
  const card=a.sign('Brock Vanderbronx + K.',.305,1.149,-4.558,.425,.158,'#edf4fb','#1b2133',PI)
  const paper=card.material.map.image,pen=paper.getContext('2d')
  paper.width=w.mobile?512:1024;paper.height=paper.width*.37
  pen.scale(paper.width/1024,paper.width/1024)
  pen.fillStyle='#e5ddc4';pen.fillRect(0,0,1024,380)
  pen.lineWidth=5;pen.strokeStyle='#88704b';pen.strokeRect(17,17,990,346)
  pen.textAlign='center';pen.fillStyle='#776444';pen.font='32px Georgia';pen.fillText('M U S E U M     /     G A L A',512,99)
  pen.fillStyle='#161320';pen.font='italic bold 85px Georgia';pen.fillText('Brock Vanderbronx + K.',512,242,920)
  card.rotation.order='YXZ'
  card.rotation.x=-.41
  const lamp=new w.T.PointLight(0xaccdff,1.67,2.55)
  lamp.position.set(.26,1.27,-4.89);a.group.add(lamp)
  w.finish()
  a.lamps.forEach(off=>off())
  const back=a.sign('MUSEUM   /   GALA',.305,1.149,-4.558,.425,.158,'#e3d7be','#8c7557',PI)
  back.rotation.order='YXZ'
  back.rotation.x=-.41
  card.visible=false
  a.card=back
  a.read=()=>{back.visible=false;card.visible=true}
}


function security(w){
  const {a,rail,shaft,bud,put,turned}=w
  const ramp=(z,b,h,k)=>a.kit.floors.push({ring:[[4.58,z],[5.81,z],[5.81,b],[4.58,b]],y:h,y1:k,a:[5.2,z],b:[5.2,b]})
  ramp(-23,-26,0,1.09)
  ramp(-26,-38,1.09,1.09)
  ramp(-38,-41,1.09,0)
  rail(5.19,.547,-32,1.21,1.09,12,walnut,'wood')
  for(const s of sides){
    for(let j=0;j<8;j++){
      const h=(j+1)*1.09/8,z=-32+s*(8.8125-.375*j)
      rail(5.19,h/2,z,1.21,h,.384,walnut,'wood')
      rail(5.19,h,z+.151*s,1.18,.019,.062,gold,'gold')
    }
    rail(4.633,1.54,-32+s*3,.084,.068,6,gold,'gold')
    for(let j=0;j<8;j++)shaft(4.633,1.26,-32+s*(j+.5)*.75,.036,.56,.036,iron)
  }
  a.wall([4.61,-26],[4.61,-38],1.54)
  for(const z of [-24,-28,-32,-36,-40]){
    for(const s of sides){
      rail(s*2.62,.56,z,.09,1.12,.18,iron)
      rail(s*2.62,1.1,z,.149,.096,.194,0xf22c17,'glow')
    }
    for(const k of [-1,0,1]){
      rail(k*1.19,.013,z-.91,1.159,.022,.76,0x643b28,'wood')
      rail(k*1.19,.03,z-.566,1.081,.012,.021,0xffce93,'glow')
    }
  }
  shaft(3.11,.259,-24.43,.086,.53,.086,iron)
  for(const y of [.05,.48])shaft(3.11,y,-24.43,.53,.085,.53,y<.1?iron:wine)
  shaft(3.51,.53,-23.66,.134,1.08,.134,iron)
  shaft(3.51,1.037,-23.66,.86,.084,.86,walnut,'wood')
  put(turned('bowl',[[.1,0],[.16,.017],[.35,.21],[.34,.239],[.139,.062]],20),3.51,1.077,-23.66,1,1,1,0x244464)
  for(let i=0;i<8;i++){
    const x=3.51+.198*cos(i*2.4),z=-23.66+.198*sin(i*2.4)
    put(turned('pear',[[0,0],[.073,.058],[.061,.089],[.031,.145],[0,.168]],9),x,1.24,z,1,1,1,i%2?0xb69d29:0x9baf43)
    shaft(x,1.412,z,.013,.058,.013,walnut)
  }
  for(let j=0;j<4;j++){
    const x=2.03+j*.833,z=-16.95+.23*(j-1.5)**2
    rail(x,.47,z,.431,.085,.424,wine)
    for(const s of sides)for(const k of sides)shaft(x+.187*s,.226,z+.18*k,.035,.451,.035,iron)
    const b=x-.265
    shaft(b,.56,z+.511,.034,1.124,.034,iron)
    rail(b,1.131,z+.511,.419,.26,.019,iron).rotation.x=-.25
    for(const s of sides)bud(x+.091,1.086+s*.104,z+.193,.244,.231,.107,0x934323)
    rail(x+.091,1.37,z+.193,.058,.491,.059,walnut)
    rail(x,1.12,z+.297,.68,.017,.018,stone).rotation.z=.29
  }
}

function armour(w){
  const {rail,shaft,put,turned,bud,a}=w,steel=0x495566
  const suit=a.cluster(-2.36,.137,-36.04)
  rail(-2.36,.073,-36.04,.91,.144,.88,walnut,'wood')
  shaft(0,.81,0,.059,1.62,.059,iron,'stone',suit)
  for(const s of sides){
    shaft(.15*s,.468,0,.196,.899,.25,steel,'stone',suit)
    bud(.15*s,.099,.076,.236,.193,.434,steel,'stone',suit)
    bud(.15*s,.534,.091,.219,.227,.229,0xa69e89,'stone',suit)
    bud(.326*s,1.45,0,.344,.341,.51,steel,'stone',suit)
    shaft(.346*s,1.185,.021,.139,.467,.168,steel,'stone',suit)
    for(let j=0;j<4;j++)shaft(.346*s,1.024+j*.069,.021,.158,.019,.186,0x85837d,'stone',suit)
    bud(.346*s,.925,.069,.16,.221,.164,steel,'stone',suit)
  }
  put(turned('mail',[[.32,.83],[.22,1.079],[.264,1.301],[.369,1.428],[.217,1.535],[.17,1.584]],14),0,0,0,1,1,.707,steel,'stone',suit)
  put(turned('helm',[[.158,1.539],[.184,1.671],[.186,1.824],[.127,1.928],[0,1.983]],14),0,0,0,1,1,1,steel,'stone',suit)
  rail(0,1.784,.166,.245,.039,.049,0x090b14,'stone',suit)
  for(let j=-3;j<=3;j++)rail(.029*j,1.682,.187,.009,.079,.021,iron,'stone',suit)
  a.armour=suit
}

