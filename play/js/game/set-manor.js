import {workshop} from './set-workshop.js'

const {sin,cos,PI,abs}=Math,half=PI/2,both=[-1,1],tau=2*PI
const nut=0x532c21,oak=0x894827,ebony=0x27191b,brass=0xc08142,ivory=0xffebc5,red=0x831531,navy=0x212936,cream=0xffce81
function canvas(w,n,draw,lit=false){
  const {T,own}=w,c=document.createElement('canvas')
  c.width=c.height=w.mobile?n/2:n
  const p=c.getContext('2d')
  p.scale(c.width/512,c.width/512)
  draw(p)
  const map=own(new T.CanvasTexture(c))
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=w.mobile?2:4
  return own(lit?new T.MeshBasicMaterial({map,side:T.DoubleSide}):new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.76}))
}
function fabrics(w){
  w.silk=canvas(w,256,p=>{
    p.fillStyle='#927865';p.fillRect(0,0,512,512)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      p.save();p.translate(i*256,j*256);p.strokeStyle='#efdfbd';p.lineWidth=6
      for(let k=0;k<4;k++){
        p.rotate(half);p.beginPath();p.moveTo(0,0);p.bezierCurveTo(-112,-49,3,-106,-38,-119);p.bezierCurveTo(38,-93,31,-41,0,0);p.stroke()
        p.beginPath();p.arc(59,60,18,0,tau);p.stroke()
      }
      p.restore()
    }
    for(let i=0;i<6000;i++){p.fillStyle=i%2?'#37130336':'#fff5ac40';p.fillRect(w.rand()*512,w.rand()*512,3,3)}
  })
  w.rug=canvas(w,512,p=>{
    const dyes=['#3a2026','#dda467','#17263a','#bf7543','#70202a']
    for(const [j,d] of [0,5,8,39,44].entries()){p.fillStyle=dyes[j];p.fillRect(d,d,512-2*d,512-2*d)}
    function flower(x,y,r,n){
      p.save();p.translate(x,y)
      for(let k=0;k<3;k++){
        p.fillStyle=dyes[(n+k)%5];p.beginPath()
        for(let j=0;j<32;j++){const a=tau*j/32,b=r*(j%2?.68:1);p.lineTo(sin(a)*b,cos(a)*b)}
        p.fill();r*=.62
      }
      p.restore()
    }
    for(let i=0;i<16;i++)for(const d of [24,488]){flower(16+i*32,d,14,1);flower(d,16+i*32,14,1)}
    for(let i=0;i<11;i++)for(let j=0;j<11;j++)flower(66+38*i,66+38*j,(i+j)%2?10:21,(i+j)%2?0:2)
    flower(256,256,135,1);flower(256,256,52,4)
    for(let i=0;i<27000;i++){p.fillStyle=i%2?'#110e1b4c':'#ffda9b33';p.fillRect(w.rand()*512,w.rand()*512,1,3)}
  })
  w.view=canvas(w,256,p=>{
    const g=p.createLinearGradient(0,0,0,512)
    g.addColorStop(0,'#09244e');g.addColorStop(.62,'#447fbc');g.addColorStop(1,'#849cc7')
    p.fillStyle=g;p.fillRect(0,0,512,512)
    for(let j=0;j<6;j++){
      const y=123+w.rand()*155
      p.fillStyle='#182944';p.fillRect(j*92,y,91,420)
      p.fillStyle='#314462';p.fillRect(j*92,y,92,8)
      for(let k=0;k<21;k++){p.fillStyle=w.rand()<.19?'#ffbc64':'#305481';p.fillRect(j*92+k%3*26+10,y+25+Math.floor(k/3)*49,13,30)}
    }
    for(let j=0;j<85;j++){p.strokeStyle='#10182b';p.lineWidth=w.rand()*5;p.beginPath();p.moveTo(41,512);p.quadraticCurveTo(62,270,w.rand()*512,w.rand()*402);p.stroke()}
  },true)
  w.metal=w.own(new w.T.MeshStandardMaterial({metalness:.76,roughness:.22}))
  w.metal.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 R=reflect(-normalize(vViewPosition),normal);
      float light=pow(max(0.,dot(R,normalize(vec3(-.45,.25,.86)))),36.)+pow(max(0.,dot(R,normalize(vec3(.78,.57,.2)))),72.);
      float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight=outgoingLight*.5+diffuseColor.rgb*(.12+.48*smoothstep(.15,.7,R.y)+3.8*light+1.34*edge)+vec3(1.,.78,.45)*pow(light,3.);
      #include <opaque_fragment>`)
  }
}
function sheet(w,mat,x,y,z,b,h,q=0,parent=w.a.group,tint=0xffffff){
  const plane=w.put(w.shape('print',()=>new w.T.PlaneGeometry()),x,y,z,b,h,1,tint,mat,parent)
  if(q==='floor')plane.rotation.x=-half
  else plane.rotation.y=q
  return plane
}
function frame(w,x,y,z,b,h,q=0,c=brass,parent=w.a.group){
  for(const s of both){
    w.rail(x+s*b*.5*cos(q),y,z-s*b*.5*sin(q),.074,h+.1,.092,c,w.metal,parent).rotation.y=q
    w.rail(x,y+s*h*.5,z,b,.081,.093,c,w.metal,parent).rotation.y=q
  }
}
function wall(w,x,z,b,h,q,tint,y=0){
  const {rail,surface,mobile}=w,dx=sin(q),dz=cos(q)
  const strip=(u,v,k,l,d,c,mat='wood')=>rail(x+cos(q)*u+dx*d*.39,y+v,z-sin(q)*u+dz*d*.39,k,l,d,c,mat).rotation.y=q
  const finish=tint===navy?'glaze':'eggshell'
  const panel=surface(finish,tint===navy?0xdecbac:0xffebcc,x,y+h/2,z,b,h,q,tint===navy?4.9:.81,[.64,.48,.39])
  if(tint!==navy){
    const newColor=new w.T.Color(tint).toArray()
    const mat=w.silk
    if(!w.paper){
      w.paper=w.own(panel.material.clone())
      w.paper.map=mat.map
      w.paper.onBeforeCompile=panel.material.onBeforeCompile
      w.paper.customProgramCacheKey=()=> 'manor-silk'
    }
    panel.material=w.paper
    const rgb=panel.geometry.attributes.color.array
    for(let i=0;i<rgb.length;i++)rgb[i]*=newColor[i%3]
  }
  if(tint===navy){
    if(!w.tiles)w.tiles=canvas(w,256,p=>{
      p.fillStyle='#77645b';p.fillRect(0,0,512,512)
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        const k=185+Math.floor(w.rand()*41)
        p.fillStyle='rgb('+k+','+(k-7)+','+(k-11)+')'
        p.fillRect(64*i+2,64*j+2,61,61)
        p.fillStyle='#fff9ec';p.fillRect(64*i+2,64*j+2,61,2)
      }
    })
    if(!w.glaze){
      w.glaze=w.own(panel.material.clone());w.glaze.map=w.tiles.map
      w.glaze.normalScale.set(.19,.19);w.glaze.roughness=.39
    }
    panel.material=w.glaze
    const uv=panel.geometry.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*3,uv.getY(i)*3)
  }
  function mould(){
    strip(0,.55,b,1.1,.086,tint===navy?navy:nut)
    for(const [v,l,d,c] of [[.11,.21,.18,ebony],[.26,.04,.17,oak],[1.04,.095,.16,oak],[1.12,.055,.19,ebony],[h-.27,.24,.2,ivory],[h-.42,.055,.14,oak],[h-.095,.19,.39,ivory],[h-.19,.045,.37,brass]])strip(0,v,b,l,d,c,c===brass?w.metal:'wood')
    const count=Math.ceil(b/1.15)
    for(let j=0;j<=count;j++)strip((j/count-.5)*b,.65,.087,.84,.154,tint===navy?navy:oak)
    if(!mobile)for(let j=.12;j<b;j+=.24)strip(j-b/2,h-.285,.124,.124,.25,0xecc18f)
  }
  mould()
}
function portal(w,x,z,b,q,base=0,arch=false){
  const {rail,put,metal}=w
  const beam=(u,y,k,h,d,c)=>rail(x+cos(q)*u,base+y,z-sin(q)*u,k,h,d,c,c===brass?metal:'wood').rotation.y=q
  const height=arch?2.73:2.64
  for(const s of both){
    beam(s*b/2,height/2,.28,height,.46,nut)
    for(const u of [-.09,0,.09])beam(s*b/2+u,height/2,.036,height,.515,u?oak:brass)
    for(const [y,k,r] of [[.14,.28,.48],[.36,.14,.42],[height-.16,.12,.36],[height,.2,.51]])beam(s*b/2,y,r,k,.61,oak)
  }
  if(!arch){beam(0,height+.08,b+.47,.27,.56,nut);beam(0,height+.24,b+.64,.09,.62,brass);return}
  for(const [r,d,c] of [[b/2,.17,nut],[b/2+.16,.054,oak],[b/2-.12,.04,brass]]){
    const g=w.tube('arch'+r,Array.from({length:21},(_,j)=>[r*cos(j*PI/20),r*sin(j*PI/20),0]),d,32)
    put(g,x,base+height,z,1,1,1.55,c,c===brass?metal:'wood').rotation.y=q
  }
}
function windowBay(w,x,y,z,q,velvet=true){
  const {rail,grid,put,lights}=w
  const at=(u,d)=>[x+cos(q)*u+sin(q)*d,z-sin(q)*u+cos(q)*d]
  const bar=(u,v,b,h,d,c)=>{const [a,l]=at(u,.174);rail(a,y+v,l,b,h,d,c,'wood').rotation.y=q}
  const [u,v]=at(0,.08)
  sheet(w,w.view,u,y+2.47,v,2.13,2.77,q)
  for(let i=-2;i<=2;i++)bar(i*.54,2.47,abs(i)===2?.143:.048,2.88,.18,ebony)
  for(let i=-2;i<=2;i++)bar(0,2.47+i*.69,2.32,i%2?.045:.092,.19,ebony)
  bar(0,1.067,2.56,.116,.52,oak)
  lights.push([x+sin(q),y+1.45,z+cos(q),3.32,[.08,.38,1.13]])
  if(!velvet)return
  const pleat=grid('velvet',w.mobile?15:32,8,(a,b)=>[(a-.5)*(.43+.33*abs(b-.42)*3),3.83*b,.092*cos(31*a)+.07*sin(b*6),.55+.4*cos(31*a)])
  const valance=grid('swag',32,9,(a,b)=>[(a-.5)*2.76,-(.68+.094*cos(b*18))*sin(a*PI)*(1-b*.73)+b*.27,.081*cos(b*18),.55+.4*cos(b*18)])
  const mat=w.paint('cloth');mat.vertexColors=true
  for(const s of both){const [a,l]=at(1.09*s,.42);put(pleat,a,y+.05,l,1,1,1,red,mat).rotation.y=q}
  const [a,l]=at(0,.59);put(valance,a,y+3.83,l,1,1,1,red,mat).rotation.y=q
}

function lamp(w,x,y,z,shade=true){
  const {put,turned,metal,bud,spill,lights}=w
  put(turned('foot',[[0,0],[.17,0],[.17,.04],[.104,.064],[.04,.14],[.12,.23],[.106,.36],[.046,.41],[.037,.57],[0,.59]]),x,y,z,1,1,1,brass,metal)
  if(shade)put(turned('silk',[[.32,0],[.31,.038],[.185,.34],[.19,.36],[0,.36]],26),x,y+.46,z,1,1,1,0xffca7c,'glow')
  else bud(x,y+.64,z,.25,.31,.25,0xffdc94,'glow')
  spill(x,y+.62,z,0xff9037,1.43)
  lights.push([x,y+.67,z,2.91,[4.17,2.12,.86]])
}
function cabinet(w,x,y,z,b,h=1,c=nut){
  const {rail,shaft,metal}=w
  rail(x,y+h/2,z,b,h,.78,c,'wood')
  for(const d of [0,h])rail(x,y+d,z,b+.093,.08,.88,oak,'wood')
  const n=Math.ceil(b/.91)
  for(let j=0;j<n;j++){
    const u=x+b*((j+.5)/n-.5)
    rail(u,y+h*.51,z+.41,b/n-.045,h-.13,.061,c,'wood')
    rail(u,y+h*.51,z+.441,b/n-.139,h-.233,.031,c===nut?oak:ebony,'wood')
    shaft(u,y+h*.72,z+.495,.078,.087,.078,brass,metal).rotation.x=half
  }
}
function vase(w,x,y,z,r=1){
  const {put,turned,bud,rand,mobile,metal}=w
  put(turned('vase',[[0,0],[.18,0],[.14,.07],[.22,.24],[.13,.39],[.16,.44],[0,.43]]),x,y,z,r,r,r,brass,metal)
  for(let j=0;j<(mobile?19:42);j++){
    const t=j*2.4,d=.39*Math.sqrt(rand()),b=r*(.15+.09*rand())
    const u=x+cos(t)*d*r,v=z+sin(t)*d*r,k=y+r*(.79-d*.62+.08*rand())
    bud(u,k-.08*r,v,b*1.5,b*.85,b,0x344b28).rotation.y=-t
    bud(u,k,v,b,b*.93,b,[0xc8214a,0xf78173,0xffd4be,0xb21432][j%4]).rotation.z=t
    if(!mobile)bud(u,k+b*.36,v,b*.61,b*.42,b*.61,0x951938)
  }
}
function lustre(w,x,y,z,n,drop=false){
  const {a,shaft,put,turned,bud,metal,lights,rand,mobile}=w,p=drop?a.cluster(x,y,z):a.group
  const u=drop?0:x,v=drop?0:y,l=drop?0:z
  const body=turned('urn',[[0,-.58],[.13,-.52],[.14,-.46],[.071,-.4],[.16,-.27],[.09,-.12],[.073,.38],[.13,.44],[.124,.52],[.045,.61],[.04,1.12],[0,1.12]])
  put(body,u,v,l,1,1,1,brass,metal,p)
  shaft(x,y+1.23,z,.034,1.54,.034,brass,metal)
  const arm=w.tube('scrolled',[[.08,.04,0],[.39,-.15,0],[.81,-.09,0],[.85,.11,0],[.76,.17,0]],.032,13)
  for(let i=0;i<n;i++){
    const q=i*tau/n,b=cos(q),d=sin(q)
    put(arm,u,v,l,1,1,1,brass,metal,p).rotation.y=-q
    shaft(u+.76*b,v+.29,l+.76*d,.07,.29,.07,ivory,'stone',p)
    bud(u+.76*b,v+.506,l+.76*d,.092,.186,.092,0xffe4ad,'glow',p)
    for(let j=0;j<(mobile?6:12);j++){
      const f=j/(mobile?6:12),r=.71*(1-f)+.06
      bud(u+b*r,v+.84*f*f+.14,l+d*r,.049,.098,.054,rand()>.34?0xffe6bc:0xd69256,'glow',p)
    }
    for(let j=0;j<3;j++){
      const r=.77-j*.232
      bud(u+r*b,v-.23-.16*j,l+r*d,.077,.27+rand()*.14,.078,ivory,metal,p)
    }
  }
  lights.push([x,y,z,4.85,[2.74,1.4,.51]])
  if(!drop){w.spill(x,y+.19,z,0xff973e,3);return}
  const light=new w.T.PointLight(0xffaf5c,mobile?0:10,7,1.7)
  if(!mobile)p.add(light)
  const burst=w.scatter(mobile?73:185,[0xfff2c3,0xfaf9ef,0xae7038,0xacdaf1],.142,i=>[x+cos(i)*.68,.56,z+sin(i)*.65,cos(i)*rand()*5,rand()*5.1,sin(i)*rand()*5],true)
  a.fall=k=>{
    p.position.y=y-(y-.59)*k*k;p.rotation.set(.24*k,.88*k,-.33*k)
    light.intensity=9+12*k*k
    if(k===1){
      burst();light.intensity=0;a.splinter();a.wreck.visible=true
      p.traverse(o=>{if(o.material===w.paint('glow'))o.visible=false})
      for(const m of a.dim)m.color.setRGB(.29,.38,.64)
    }
  }
}
function art(w,kind){
  return canvas(w,256,p=>{
    const g=p.createLinearGradient(0,0,0,512)
    g.addColorStop(0,'#26344a');g.addColorStop(.56,'#f9b265');g.addColorStop(.6,'#827062');g.addColorStop(1,'#182939')
    p.fillStyle=g;p.fillRect(0,0,512,512)
    p.fillStyle='#fed997';p.beginPath();p.arc(367,213,39,0,tau);p.fill()
    for(let i=0;i<1350;i++){
      const y=w.rand()*512
      p.fillStyle=i%2?'#fff1bb2f':'#20203524';p.fillRect(w.rand()*512,y,54*w.rand(),y<290?11:4)
    }
    for(let j=0;j<4;j++){
      p.fillStyle=['#857369','#6a5141','#403633','#25272a'][j];p.beginPath();p.moveTo(0,334)
      for(let i=0;i<=520;i+=8)p.lineTo(i,260+sin(i/51+j)*25+13*j-w.rand()*16)
      p.lineTo(512,333);p.fill()
    }
    if(kind==='sail'){
      p.fillStyle='#181a24';p.beginPath();p.moveTo(83,370);p.lineTo(444,345);p.lineTo(380,394);p.lineTo(149,410);p.fill()
      p.translate(263,350);p.rotate(.126);p.fillRect(0,-294,6,305)
      for(const s of both){p.fillStyle=s===1?'#ffecd2':'#c9ab83';p.beginPath();p.moveTo(s*9,-271);p.quadraticCurveTo(112*s,-93,156*s,-32);p.lineTo(8*s,-13);p.fill()}
    }else for(let i=0;i<55;i++){
      const u=w.rand()*175
      p.fillStyle=i%2?'#241f20':'#483630';p.fillRect(u,142+u*.75,5,213-u*.62)
      p.beginPath();p.arc(u,108+u*.8,18+w.rand()*49,0,tau);p.fill()
    }
  })
}
function hearth(w,x,z,y=0){
  const {rail,bud,rand,lights}=w
  rail(x,y+.91,z,2.54,1.84,.54,ebony,'wood')
  for(const s of both){
    rail(x+s*1.11,y+.91,z+.27,.32,1.75,.37,oak,'wood')
    for(let j=-1;j<=1;j++)rail(x+s*1.11+.077*j,y+.84,z+.46,.042,1.58,.063,nut,'wood')
  }
  for(const k of [0,1.68,1.86])rail(x,y+k+.076,z+.14,2.89,.15,.93,oak,'wood')
  rail(x,y+.84,z+.29,1.77,1.29,.038,0x140f17)
  for(let j=0;j<34;j++){
    const h=.21+rand()*.65
    bud(x+rand()*1.43-.715,y+.24+h*.45,z+.42+rand()*.13,.22,h,.146,[0xff6a17,0xffc45a,0xff9929][j%3],'glow').rotation.z=rand()-.5
  }
  for(let j=-5;j<=5;j++)rail(x+j*.15,y+.39,z+.64,.027,.43,.048,ebony)
  rail(x,y+.54,z+.64,1.74,.038,.05,brass,w.metal)
  w.spill(x,y+.69,z+.73,0xff6a1c,2.82)
  lights.push([x,y+.74,z+.73,3,[4.74,1.16,.14]])
}
function roast(w,parent,x,y,z){
  const {bud,shaft}=w
  bud(x,y,z,.44,.26,.32,0xc36524,'wood',parent)
  for(const s of both){
    bud(x+.14,y,z+s*.122,.244,.157,.115,0xab4a16,'wood',parent).rotation.z=.43
    shaft(x+.263,y+.06,z+s*.12,.037,.11,.037,ivory,'stone',parent).rotation.z=-1.08
    bud(x+.308,y+.086,z+s*.12,.064,.051,.05,ivory,'stone',parent)
  }
}
function dinner(w,stage){
  const {a,rail,put,turned,shaft,metal,bud,rand,obstacle,lights}=w
  const top=a.cluster(-5,0,-7.45),service=a.cluster(-5,0,-7.45)
  const leg=turned('claw',[[0,0],[.076,0],[.057,.079],[.038,.25],[.064,.37],[.067,.42],[.039,.48],[.084,.63],[.076,.8],[0,.8]],10)
  for(const s of both)for(const j of both)put(leg,.78*s,0,j*3.24,1.42,.96,1.42,nut,'wood',top)
  for(const [y,b,d,c] of [[.68,1.83,7.17,nut],[.757,2.03,7.38,brass],[.8,2.09,7.47,oak]])rail(0,y,0,b,.082,d,c,c===brass?metal:'wood',top)
  rail(0,.848,0,.51,.014,7.32,ivory,'stone',top)
  const plate=turned('china',[[0,0],[.142,0],[.205,.024],[.204,.036],[.17,.033],[.13,.012],[0,.012]],20)
  const glass=turned('crystal',[[0,0],[.064,0],[.063,.009],[.01,.025],[.008,.115],[.066,.15],[.069,.217],[.056,.256],[.049,.25],[.057,.192],[0,.14]],12)
  for(const s of both)for(let i=0;i<6;i++){
    const l=2.98-1.19*i,x=-5+s*1.44,z=l-7.45
    for(const k of both)for(const t of both)put(leg,x+k*.235,0,z+t*.239,.68,.59,.68,nut,'wood')
    rail(x,.478,z,.643,.145,.645,0x9d492d,'wood')
    rail(x+s*.31,.913,z,.103,1.09,.662,oak,'wood').rotation.z=-s*.1
    bud(x+s*.282,1.038,z,.146,.842,.611,0xe0ad72)
    for(const j of both)shaft(x+s*.309,.99,z+j*.321,.052,1.03,.052,brass,metal)
    put(plate,s*.699,.852,l,1,1,1,ivory,'stone',service)
    put(plate,s*.699,.873,l,.81,.78,.81,brass,metal,service)
    rail(s*.697,.914,l,.235,.046,.122,ivory,'stone',service).rotation.y=rand()*.24
    for(const j of both)rail(s*.72,.854,l+j*.267,.29,.012,.029,ivory,metal,service)
    put(glass,s*.424,.852,l-.237,1,1,1,0xdba877,metal,service)
    shaft(s*.424,1.033,l-.237,.136,.072,.136,0x7a0c21,'wood',service)
  }
  for(let i=-2;i<=2;i++){
    const l=i*1.34
    if(i%2===0){
      for(let j=0;j<11;j++)bud((rand()-.5)*.32,.994+rand()*.101,l+rand()*.24,.122,.145,.129,j%3?red:0xdb4531,'stone',service)
      shaft(0,.926,l,.239,.133,.24,brass,metal,service)
    }else{
      for(let j=-1;j<=1;j++){
        const k=1.32-abs(j)*.11
        shaft(.147*j,(k+.86)/2,l,.044,k-.86,.044,brass,metal,service)
        shaft(.147*j,k+.139,l,.041,.284,.04,ivory,'stone',service)
        bud(.147*j,k+.329,l,.055,.114,.055,0xffd579,'glow',service)
      }
      lights.push([-5,1.62,l-7.45,2.82,[2.6,.98,.28]])
    }
  }
  const fragments=w.scatter(w.mobile?65:146,[ivory,red,brass,0x9f1a36],.148,i=>[-5+rand(),1.04,-4.2-rand()*6.5,cos(i)*2.8,rand()*3.3,sin(i)*2.3],true)
  a.flip=k=>{
    top.rotation.z=-half*k;top.position.y=1.05*sin(half*k);top.position.x=-5-.38*k
    service.visible=false
    if(!k)fragments()
  }
  obstacle(stage===3?-4.92:-5,-7.45,stage===3?1.3:2.92,7.5,stage===3?2.08:.84)
  hearth(w,-2.98,-13.52)
  sheet(w,art(w,'park'),-2.98,3,-13.67,2.64,1.49)
  frame(w,-2.98,3,-13.644,2.66,1.52)
  lamp(w,-4.04,2,-13.32,false);lamp(w,-1.98,2,-13.32,false)
  lustre(w,-5,3.15,-7.45,10)
  sheet(w,w.rug,-5,.016,-7.45,5.48,9.15,'floor')
  for(const z of [-3.23,-7.31,-11.32])windowBay(w,-9.88,0,z,half)
  wall(w,-9.9,-7,14,4.94,half,0xb63042)
  wall(w,-5,-.09,10,4.94,PI,0xa22943)
  wall(w,-9.58,-13.86,.84,4.94,0,0xa22943)
  wall(w,-3.23,-13.86,6.46,4.94,0,0xa22943)
  portal(w,-7.82,-14,2.67,0)
  rail(-7.82,3.93,-14,2.68,2.14,.28,nut,'wood')
  obstacle(-2.98,-13.31,2.84,1.16,2.05)
}
function kitchen(w){
  const {a,rail,put,shaft,bud,turned,lights,metal,obstacle,rand}=w
  const copper=0xd27841
  const pot=turned('stockpot',[[0,0],[.19,0],[.223,.035],[.225,.325],[.239,.33],[.239,.355],[.209,.355],[.21,.055],[0,.048]])
  const lid=turned('lid',[[0,0],[.25,0],[.235,.029],[.044,.071],[.039,.118],[0,.118]])
  const hood=turned('enamel',[[0,.31],[.075,.31],[.08,.238],[.31,.041],[.32,0],[.295,0],[0,.16]],24)
  function pan(x,y,z,r,open=false){
    put(pot,x,y,z,r,r,r,copper,metal)
    if(!open)put(lid,x,y+.356*r,z,r,r,r,brass,metal)
    for(const s of both)rail(x+s*.26*r,y+.23*r,z,.132*r,.052,.085,ebony,'wood')
  }
  for(let j=0;j<5;j++){
    const z=-15.51-j*1.75
    for(const s of both){
      if(s===1&&!j)continue
      const x=-5+s*4.25
      rail(x,.52,z,1.099,1,1.75,navy,'wood')
      rail(x,1.052,z,1.23,.113,1.75,ivory)
      for(const k of both){
        rail(x-s*.59,.55,z+.43*k,.062,.84,.77,ebony,'wood')
        rail(x-s*.623,.55,z+.43*k,.042,.76,.65,navy,'wood')
        bud(x-s*.68,.814,z+.43*k,.075,.075,.075,brass,metal)
      }
    }
    pan(-9.21,1.11,z,.63+rand()*.59,j%2)
    if(j%2)windowBay(w,-.16,0,z,-half,false)
    else for(let i=0;i<6;i++)shaft(-.98,1.138+i*.042,z,.47,.038,.47,ivory)
  }
  obstacle(-9.26,-19,1.25,8.81,1.1);obstacle(-.78,-19.94,1.29,7.89,1.1)
  rail(-9,2.61,-19.23,1.68,.24,4.36,navy,'wood')
  for(let i=0;i<11;i++)rail(-9.12,2.77+i*.109,-19.23,1.56-i*.07,.114,4.28-i*.166,navy,'wood')
  for(let j=0;j<3;j++){
    const z=-17.14-j*1.89
    shaft(-5,3.68,z,.026,1.77,.026,ebony)
    put(hood,-5,2.61,z,1,1,1,ivory,metal)
    shaft(-5,2.626,z,.57,.031,.57,0xffe5b9,'glow')
    w.spill(-5,2.55,z,0xffb457,1.46)
    lights.push([-5,2.28,z,4.1,[2.74,1.75,.95]])
  }
  for(const s of both){
    shaft(-5+s*.92,2.99,-19,.052,4.29,.052,brass,metal).rotation.x=half
    for(let j=0;j<5;j++){
      const z=-17.3-j*.85,r=.7+rand()*.47
      const x=-5+s*.92
      shaft(x,2.73,z,.041,.53,.041,brass,metal)
      put(pot,x,2.3,z,r,.4,r,copper,metal).rotation.z=half*s
    }
  }
  for(let i=0;i<3;i++){
    const x=-4.03-i*.19
    rail(x,.749,-21.394,.19,.542,.043,0xffedc7,'stone').rotation.z=.032*i
    for(const h of [.55,.592,.689])rail(x,h,-21.424,.192,.021,.011,red)
  }
  for(let i=0;i<23;i++)bud(-4.14+rand()*.5,1.17+rand()*.171,-20.22+rand()*.42,.147,.31,.082,0x598333).rotation.z=rand()*2-1
  rail(-5,.48,-19,2.08,.936,4.51,navy,'wood')
  cabinet(w,-5,0,-20.86,2.1,.91,navy)
  for(let i=0;i<9;i++)rail(-6.04+.26*i,.99,-19,.262,.138,4.72,i%3?oak:0xb9703d,'wood')
  pan(-5.4,1.064,-18,1.32);pan(-4.31,1.064,-18.59,.84,true)
  for(let j=0;j<32;j++)bud(-5.5+rand()*.75,1.13+rand()*.086,-19-rand()*.44,.124,.132,.123,[0x688136,0xd44b26,0xe6ac36][j%3])
  shaft(-5,1.087,-20.55,.786,.058,.59,ivory)
  roast(w,a.group,-5,1.22,-20.55)
  obstacle(-5,-19,2.33,4.79,1.066)
  cabinet(w,-4.79,0,-14.54,2.57,.91,navy)
  for(let i=0;i<3;i++){
    rail(-4.8,1.32+i*.538,-14.45,2.74,.054,.587,oak,'wood')
    for(let j=0;j<7;j++)shaft(-5.91+j*.367,1.51+i*.538,-14.46,.243,.307,.237,j%3?copper:ivory,metal)
  }
  wall(w,-5,-23.92,10,4.54,0,navy)
  wall(w,-9.92,-19,10,4.54,half,navy)
  wall(w,-.089,-20,8,4.54,-half,navy)
  wall(w,-3.26,-14.11,6.52,4.54,PI,navy)
  wall(w,-9.6,-14.11,.8,4.54,PI,navy)
  obstacle(-4.8,-14.55,2.8,.91,1)
}
function landing(w){
  const {a,rail,shaft,turned,put,bud,obstacle,lights,rand}=w
  const spindle=turned('baluster',[[.08,0],[.08,.09],[.041,.12],[.069,.24],[.033,.42],[.065,.56],[.043,.74],[.08,.81],[.08,.89]],9)
  const lip=2.85
  const stair=(x,z,b,d,y,y1=y)=>a.kit.floors.push({ring:[[x,z],[x+b,z],[x+b,z-d],[x,z-d]],a:[x,z],b:[x,z-d],y,y1})
  stair(7,-5,3,8,0,lip);stair(0,-13,10,11,lip)
  a.kit.floors[0].holes=[[[0,-16],[10,-16],[10,-24],[0,-24]]]
  a.wall([7,-5],[7,-13],3.82)
  a.kit.walls.push({a:[0,-13],b:[7,-13],y0:2.72,y1:3.85},{a:[0,-16],b:[10,-16],y0:0,y1:2.85})
  a.h.nodes.push([8.5,-4],[8.5,-14.5],[5,-14.6],[2,-14.82],[-2.2,-14.82],[-7.8,-15.12],[-7.8,-12.6])
  for(let j=0;j<20;j++){
    const z=-5.2-.4*j,y=lip*(j+1)/20
    rail(8.5,y/2-.035,z,3,y,.409,nut,'wood')
    rail(8.5,y-.036,z,3,.069,.435,oak,'wood')
    rail(8.5,y-.025,z,2.22,.078,.428,0xb51232,'stone')
    rail(8.5,y-.085,z+.205,2.22,.153,.027,0xb51232,'stone')
    shaft(8.5,y+.019,z+.18,.026,2.34,.026,brass,w.metal).rotation.z=half
    put(spindle,7.083,y,z,1,1,1,oak,'wood')
  }
  rail(7.074,2.38,-9,.223,.153,8.65,nut,'wood').rotation.x=Math.atan(lip/8)
  for(let j=0;j<21;j++)put(spindle,.22+j*.33,lip,-13.16,1,1,1,oak,'wood')
  rail(3.55,3.778,-13.16,7.08,.144,.212,oak,'wood')
  rail(5,2.72,-14.5,10,.239,3,nut,'wood')
  rail(3.51,2.67,-13.074,7.02,.327,.22,oak,'wood')
  for(const [x,y,z] of [[7.08,0,-5],[7.08,lip,-13.16],[.47,lip,-13.16]]){
    rail(x,y+.558,z,.362,1.12,.362,nut,'wood')
    for(const h of [.117,.939,1.13])rail(x,y+h,z,.459,.106,.459,oak,'wood')
    bud(x,y+1.313,z,.298,.321,.298,brass,w.metal)
  }
  portal(w,5,-16,2.49,0,lip)
  a.door=a.cluster(3.76,lip,-16)
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)rail(.628+i*1.23,.452+j*.872,0,1.16,.81,.119,oak,'wood',a.door)
  rail(1.24,1.34,0,2.48,2.68,.08,nut,'wood',a.door)
  bud(2.19,1.196,.119,.123,.123,.17,brass,w.metal,a.door)
  rail(5,5.943,-16,2.51,.621,.25,nut,'wood')
  for(const x of [1.87,8.13]){
    wall(w,x,-15.86,3.74,3.49,0,0xe8a350,lip)
    a.wall([x-1.87,-16],[x+1.87,-16],6.48)
    lamp(w,x,3.92,-15.53,false)
  }
  cabinet(w,4.49,0,-15.43,3.53)
  lamp(w,3.49,1.04,-15.35);vase(w,5.38,1.04,-15.49)
  obstacle(4.49,-15.41,3.6,.93,1.05)
  wall(w,5,-15.93,10,2.62,0,0xe3a564)
  for(const z of [-3,-7.5,-11.76]){
    const y=z===-3?2.41:z===-7.5?3.93:4.82
    sheet(w,art(w,z===-7.5?'sail':'park'),9.76,y,z,2.39,1.62,-half)
    frame(w,9.71,y,z,2.43,1.65,-half)
    lights.push([8.86,y+.421,z,2.36,[3.45,1.84,.74]])
  }
  const finish=0xfec981
  wall(w,9.91,-8,16,6.34,-half,finish)
  wall(w,5,-.08,10,6.34,PI,finish)
  cabinet(w,1.006,0,-10.91,1.27)
  lamp(w,1.02,1.04,-10.96)
  frame(w,.203,2.74,-10.89,1.69,2.14,half)
  sheet(w,art(w,'park'),.192,2.74,-10.89,1.68,2.11,half)
  obstacle(1.006,-10.91,1.27,.8,1.08)
  for(const [z,d] of [[-1.96,3.92],[-10.81,6.26]]){
    wall(w,.09,z,d,6.34,half,finish)
    wall(w,-.09,z,d,4.94,-half,0xad293c)
    a.wall([0,z+d/2],[0,z-d/2],6.4)
  }
  wall(w,.09,-14.95,2.12,3.49,half,finish,lip)
  rail(0,5.53,-5.8,.284,1.66,3.89,nut,'wood')
  portal(w,0,-5.8,3.78,half,0,true)
  portal(w,0,-14.94,2.06,half)
  portal(w,5,-.24,2.91,PI)
  const front=a.cluster(0,0,0)
  a.openFront=()=>{front.position.x=3.15}
  rail(5,1.37,-.168,2.89,2.72,.19,ebony,'wood',front)
  rail(5,1.36,-.029,3,2.75,.03,0x142748,'glow')
  for(const s of both){
    rail(5+s*.728,1.37,-.28,1.35,2.49,.087,nut,'wood',front)
    frame(w,5+s*.728,1.36,-.342,1.089,2.16,0,oak,front)
    bud(5+s*.19,1.28,-.41,.143,.143,.19,brass,w.metal,front)
  }
  const table=turned('round table',[[0,0],[.74,0],[.74,.061],[.42,.124],[.11,.27],[.25,.49],[.154,.68],[.31,.77],[1.1,.81],[1.14,.91],[1.099,.971],[0,.971]],32)
  const pedestal=put(table,4.05,0,-8,1,1,1,oak,'wood')
  const bouquet=a.cluster(4.05,.977,-8)
  const flowers={...w,put:(...v)=>put(...v, bouquet),bud:(...v)=>bud(...v,'stone',bouquet)}
  vase(flowers,0,0,0,1.29)
  const debris=w.scatter(w.mobile?41:103,[nut,oak,red,ivory,0xfc8069],.27,i=>[4.05+cos(i),.85,-8+sin(i),cos(i)*rand()*3,rand()*3.73,sin(i)*rand()*4])
  const broken=()=>{pedestal.removeInstance();bouquet.visible=false;debris()}
  a.splinter=broken
  for(let j=0;j<11;j++){
    const q=tau*(j+.31*rand())/11
    const o=rail(4.05+cos(q)*.67,.074+.056*rand(),-8+sin(q)*.67,.23+.26*rand(),.089,.71+.56*rand(),oak,'wood',a.wreck??=a.cluster(0,0,0))
    o.rotation.set(.21*rand(),half-q,.18*rand())
  }
  a.wreck.visible=false
  obstacle(4.05,-8,1.93,1.91,1.02)
  sheet(w,w.rug,4.05,.018,-8,4.79,7.19,'floor')
  lustre(w,4.05,4.46,-8,15,true)
  lights.push([4.09,1.84,-8,5.8,[2.3,1.24,.5]])
}
function study(w){
  const {a,rail,shaft,put,bud,turned,metal,rand,lights,obstacle}=w
  const base=2.85,ink=[0x5e1c22,0x244139,0x784831,0x2b2b3c,0x58402b]
  for(const x of [1.64,8.36]){
    cabinet(w,x,base,-23.43,2.88)
    for(let j=0;j<6;j++){
      const y=base+1.08+j*.477
      rail(x,y,-23.49,2.81,.071,.795,oak,'wood')
      for(let k=0;k<17;k++){
        const u=x-1.22+k*.151,h=.274+rand()*.139
        rail(u,y+.029+h*.5,-23.33,.144,h,.381,ink[Math.floor(rand()*5)],'wood').rotation.z=k%8===0?.14:0
        if(!w.mobile||k%2)rail(u,y+.12,-23.131,.125,.026,.019,brass,metal)
      }
    }
    for(const s of both){
      rail(x+s*1.467,base+2.04,-23.34,.193,4.08,.753,nut,'wood')
      for(const h of [.21,1,3.96])rail(x+s*1.467,base+h,-23.34,.343,.183,.854,brass,metal)
    }
    lamp(w,x,base+1.02,-22.88)
    lights.push([x,6.32,-22.51,3.4,[2.48,1.25,.37]])
  }
  cabinet(w,5,base,-23.43,3.22,.47)
  rail(5,base+1.44,-23.31,1.89,1.86,1.07,navy,'wood')
  frame(w,5,base+1.44,-22.74,1.59,1.61,0,brass)
  for(let j=0;j<4;j++)shaft(5,base+1.44,-22.627,.043,.81,.043,brass,metal).rotation.z=j*PI/4
  shaft(5,base+1.44,-22.65,.19,.159,.19,brass,metal).rotation.x=half
  a.painting=a.cluster(3.59,base+2.38,-22.51)
  sheet(w,art(w,'sail'),1.41,0,0,2.82,1.959,0,a.painting)
  frame(w,1.41,0,.017,2.85,1.98,0,brass,a.painting)
  lights.push([5,base+3.66,-21.98,3.52,[3.94,2.55,1.32]])
  const surround=a.cluster(9.65,base,-20.61)
  surround.rotation.y=-half
  rail(0,1.18,0,2.86,2.39,.38,0xb59374,'stone',surround)
  rail(0,1.04,.23,1.98,1.96,.18,ebony,'wood',surround)
  for(const s of both)rail(1.19*s,1.16,.32,.31,2.23,.39,ivory,'stone',surround)
  for(const y of [.12,2.29])rail(0,y,.32,3.06,.19,.72,ivory,'stone',surround)
  for(let i=0;i<23;i++)bud((rand()-.5)*1.61,.55+rand()*.24,.46,.17,.48+rand()*.6,.14,i%2?0xff8b27:0xffd373,'glow',surround)
  lamp(w,9.07,5.24,-21.69,false);lamp(w,9.07,5.24,-19.54,false)
  lights.push([8.76,3.68,-20.61,3.4,[4.1,1.55,.37]])
  w.spill(9.05,3.59,-20.61,0xff8833,2.33)
  obstacle(9.43,-20.61,1.1,3.06,5.18)
  for(const z of [-18.68,-21.83])windowBay(w,.149,base,z,half)
  wall(w,.1,-20,8,4.44,half,0x713a28,base)
  wall(w,9.89,-20,8,4.44,-half,0x773b24,base)
  wall(w,5,-23.95,10,4.44,0,0x5b3124,base)
  for(const x of [1.87,8.13])wall(w,x,-16.15,3.74,4.44,PI,0x713a28,base)
  rail(5,6.58,-16.1,2.54,1.39,.22,nut,'wood')
  for(const s of both){
    cabinet(w,5+s*1.23,base,-20.15,1.02,.883)
    for(let j=0;j<3;j++){
      rail(5+s*1.23,base+.173+.268*j,-19.668,.927,.236,.083,nut,'wood')
      shaft(5+s*1.23,base+.173+.268*j,-19.57,.087,.12,.087,brass,metal).rotation.x=half
    }
  }
  for(const s of both){
    rail(5+s*1.23,base+.47,-19.593,.98,.82,.043,ebony,'wood')
    for(let j=0;j<3;j++){
      const u=5+s*1.23,y=base+.18+.268*j
      rail(u,y,-19.54,.928,.24,.075,oak,'wood')
      put(w.tube('drawer',[[0,0,0],[.055,-.05,.038],[.173,-.05,.038],[.222,0,0]],.019,8),u-.111,y,-19.482,1,1,1,brass,metal)
    }
  }
  rail(5,base+.963,-20.15,3.84,.129,1.48,oak,'wood')
  rail(5,base+1.039,-20.15,3.63,.028,1.31,0x23453c,'wood')
  for(let j=0;j<8;j++)rail(4.23+rand(),base+1.057+.004*j,-20+rand()*.23,.45,.006,.314,ivory).rotation.y=rand()-.4
  bud(5,base+.896,-21.23,1.122,1.65,.48,0x254135,'wood')
  for(let j=-2;j<=2;j++)for(let i=0;i<3;i++)bud(5+j*.154,base+1.14+i*.173,-21.04,.048,.048,.047,brass,metal)
  put(turned('banker',[[0,0],[.177,0],[.157,.061],[.043,.102],[.029,.42],[.08,.48],[0,.5]]),5.88,3.91,-19.98,1,1,1,brass,metal)
  bud(5.88,4.402,-19.98,.566,.221,.351,0x21943e,'glow')
  w.spill(5.88,4.264,-19.98,0xffc23a,.74)
  lights.push([5.87,4.32,-19.98,3.21,[2.37,1.46,.4]])
  sheet(w,w.rug,5,base+.014,-20.11,6.63,5.3,'floor')
  obstacle(5,-20.15,3.88,1.47,3.92)
  obstacle(5,-23.57,9.64,1.42,6.92)
  a.photo=a.cluster(4.02,4.148,-19.763)
  const portrait=canvas(w,256,p=>{
    p.fillStyle='#97bfd2';p.fillRect(0,0,512,512)
    p.fillStyle='#335677';p.fillRect(0,220,512,292)
    p.fillStyle='#ffefc8';p.beginPath();p.moveTo(178,210);p.lineTo(294,6);p.lineTo(294,210);p.fill()
    for(const [x,y,c] of [[136,214,'#a41f34'],[358,186,'#212842']]){
      p.fillStyle=c;p.fillRect(x-83,y+85,166,245)
      p.fillStyle='#ffedcb';for(let j=0;j<5;j++)p.fillRect(x-83,y+113+j*33,166,13)
      p.fillStyle='#bc7b4c';p.beginPath();p.arc(x,y,85,0,tau);p.fill()
      p.fillStyle='#2a1d26';for(const s of both)p.fillRect(x+s*36-8,y,13,17)
      p.fillRect(x-16,y+46,33,7)
      p.fillStyle='#ffefdb';p.fillRect(x-92,y-92,184,61);p.fillRect(x-105,y-49,210,26)
      p.fillStyle='#153150';p.fillRect(x-92,y-61,185,13)
    }
  },true)
  frame(w,0,0,0,.527,.408,0,0xd2deeb,a.photo)
  sheet(w,portrait,0,0,.008,.512,.392,0,a.photo)
  const back=canvas(w,256,p=>{
    p.fillStyle='#f1e2bf';p.fillRect(0,0,512,512);p.fillStyle='#252631';p.font='italic 64px Georgia'
    ;['Brock.','Greenwich.','First regatta.'].forEach((t,i)=>p.fillText(t,54,159+i*101))
  },true)
  sheet(w,back,0,0,-.008,.512,.392,PI,a.photo)
  a.photo.rotation.x=-.21
}
function seal(w){
  const {a}=w
  w.finish()
  a.dim=[]
  a.group.traverse(o=>{
    if(!o.isMesh||!o.material.vertexColors||!o.material.map)return
    if(!a.dim.includes(o.material))a.dim.push(o.material)
  })
}
export function manor(m,a,stage){
  const w=workshop(m,a,{daylight:false})
  fabrics(w)
  dinner(w,stage);kitchen(w);landing(w);study(w)
  for(const [x,z,b,d,y,h] of [[-5,-7,10,14,0,4.94],[-5,-19,10,10,0,4.54],[5,-8,10,16,0,6.34],[5,-20,10,8,2.85,7.29]]){
    w.surface('inlay',0x985d3c,x,y,z,b,d,'floor',3.78,[.54,.32,.24])
    w.surface('eggshell',0xd8b590,x,h,z,b,d,'ceiling',3.7,[.47,.38,.34])
    for(const s of both){
      w.rail(x+s*(b/2-.64),h-.061,z,.14,.126,d-1.29,ivory,'wood')
      w.rail(x,h-.061,z+s*(d/2-.64),b-1.29,.126,.14,ivory,'wood')
    }
  }
  for(const [p,q] of [[[-10,-14],[-9.16,-14]],[[-6.46,-14],[0,-14]],[[0,-16],[0,-24]]])a.wall(p,q,7.4)
  a.kit.walls.push({a:[0,-13.91],b:[0,-16],y0:2.8,y1:6.42})
  a.h.floor=(x,z)=>{
    const [u,v]=a.h.room({k:a.place.home,x,z})
    return a.place.y+(u>0&&(v<-16||u>=7&&v<-5)?Math.min(2.85,(-v-5)*2.85/8):0)
  }

  if(stage===2)pour(w)
  if(stage===1){
    a.tray=a.cluster(0,0,0)
    w.shaft(0,0,0,.636,.043,.636,ivory,w.metal,a.tray)
    for(const s of both)w.put(w.turned('bowl',[[0,0],[.078,0],[.125,.094],[.124,.12],[.115,.12],[0,.115]]),s*.132,.02,0,1,1,1,ivory,'stone',a.tray)
  }
  seal(w)
}
function pour(w){
  const {a,put,shaft,turned,metal,rail,own,T}=w
  const glass=own(new T.MeshBasicMaterial({transparent:true,opacity:.052,depthWrite:false,color:0xe3edff}))
  const x=-5.38,z=-10.947
  a.bottle=a.cluster(x,1.386,z)
  put(turned('claret',[[0,-.48],[.069,-.48],[.077,-.471],[.077,-.221],[.067,-.18],[.027,-.14],[.021,-.02],[.027,-.02],[.027,0],[.015,0],[.015,-.05]],30),0,0,0,1,1,1,0x193226,'wood',a.bottle)
  shaft(0,-.345,0,.158,.142,.158,ivory,'stone',a.bottle)
  shaft(0,-.054,0,.048,.073,.048,red,'wood',a.bottle)
  rail(.002,-.345,.079,.062,.077,.006,0x892036,'wood',a.bottle)
  shaft(0,-.33,.083,.035,.012,.035,brass,metal,a.bottle).rotation.x=half
  const vessel=turned('bowl glass',[[0,0],[.084,0],[.083,.009],[.012,.018],[.008,.128],[.018,.147],[.104,.191],[.109,.249],[.09,.35],[.086,.35],[.102,.245],[.097,.197],[0,.155]],36)
  put(vessel,x,.854,z,1,1,1,ivory,glass)
  for(const h of [.86,1.203])put(w.shape('rim',()=>new T.TorusGeometry(.089,.003,5,34)),x,h,z,1,1,1,ivory,metal).rotation.x=half
  shaft(x,.937,z,.017,.158,.017,ivory,metal)
  a.wine=a.cluster(x,1.01,z)
  put(turned('wine',[[0,0],[.089,.028],[.098,.074],[.086,.186],[0,.186]],30),0,0,0,1,1,1,0x70001b,'stone',a.wine)
  a.wine.scale.y=.02
  a.flow=a.cluster(x,1.39,z)
  shaft(0,-.5,0,.016,1,.016,0xa90b25,'wood',a.flow)
  a.flow.visible=false
  a.bottle.rotation.z=-2.03
}
function blueprint(w){
  return canvas(w,512,p=>{
    p.fillStyle='#ebd9b0';p.fillRect(0,0,512,512)
    p.fillStyle='#598597';p.fillRect(0,0,512,128)
    p.strokeStyle='#1c3847';p.lineWidth=5
    for(let j=0;j<7;j++){p.beginPath();p.arc(223,182,61+j*29,.24,2.93);p.stroke()}
    p.fillStyle='#193749';p.fillRect(162,137,124,55)
    p.font='bold 26px Arial';p.fillText('CHARLES RIVER',26,66);p.fillText('HATCH SHELL',27,482)
    p.font='bold 47px Arial';p.fillText('JUL 4',354,484)
    p.strokeRect(340,432,159,66)
    p.translate(413,227);p.rotate(-.6);p.beginPath();p.arc(0,0,47,0,tau);p.stroke()
    p.fillRect(-13,-31,26,63);p.fillRect(-4,23,8,66);p.fillRect(-21,81,42,7);p.fillRect(-63,-3,126,6)
  },true)
}
export function street(m,a,last){
  const w=workshop(m,a,{daylight:false}),{rail,put,shaft,turned,rand,bud,surface,lights}=w
  fabrics(w)
  const z=last?-16:-7
  for(let j=-3;j<=3;j++){
    const x=j*4.2
    rail(x,5.6,z,4.22,13,.47,0x513933,'wood')
    for(const y of [0,3.48,6.96]){
      rail(x,y+3.29,z+.23,4.26,.257,.43,0x8d735e)
      if(!j&&y===0){
        portal(w,0,z+.31,2.49,0)
        rail(0,1.35,z+.34,2.41,2.69,.188,navy,'wood')
        for(const s of both)for(const h of [.724,1.998])frame(w,s*.57,h,z+.46,.954,1.071,0,oak)
        bud(.839,1.146,z+.597,.134,.134,.18,brass,w.metal)
      }else{
        const lit=last?j===0&&y===3.48:j===-1&&y===0
        rail(x,y+1.77,z+.264,1.91,2.37,.129,lit?0xffc36d:0x192943,'glow')
        frame(w,x,y+1.77,z+.341,2,2.45,0,oak)
        for(const s of [-1,0,1])rail(x+.509*s,y+1.77,z+.352,.052,2.32,.043,ebony)
        rail(x,y+1.77,z+.352,1.96,.067,.057,ebony)
        rail(x,y+.51,z+.378,2.31,.172,.486,0xa18269)
        if(lit)w.spill(x,y+1.77,z+.51,0xffac54,4.4)
      }
    }
    for(const s of both)rail(x+2.01*s,5,z+.31,.28,11,.31,0x997359)
  }
  const post=turned('post',[[0,0],[.228,0],[.222,.15],[.156,.26],[.12,.94],[.077,1.08],[.052,3.17],[.196,3.24],[.177,3.37],[0,3.37]])
  for(const [x,l] of last?[[1.48,-5.36],[-3,-10],[3,-14]]:[[-1.72,-6.19]]){
    put(post,x,0,l,1,1,1,navy,w.metal)
    bud(x,3.61,l,.44,.61,.44,0xffde99,'glow')
    w.spill(x,3.59,l,0xffab43,2.55)
    lights.push([x,1.2,l,4.6,[3.7,1.8,.54]])
  }
  if(last){
    const leaves=canvas(w,128,p=>{
      for(let j=0;j<310;j++){
        const q=j*2.4,r=215*Math.sqrt(rand())
        p.fillStyle=['#375f44','#477453','#1c4d3c','#82a665'][j%4]
        p.beginPath();p.ellipse(256+r*cos(q),256+r*sin(q),10+rand()*34,6+rand()*16,q,0,tau);p.fill()
      }
    },true)
    leaves.alphaTest=.45
    for(const s of both)for(let j=0;j<6;j++){
      const x=s*(3.79+rand()),v=-1-2.4*j
      shaft(x,2.31,v,.321,4.68,.32,ebony,'wood')
      for(let i=0;i<9;i++){
        const q=i*2.4,u=cos(q),d=sin(q)
        put(w.tube('bough'+i%3,[[0,0,0],[.53,1,0],[1.34,1.64+i%3*.49,.22],[2.66,2.06,.17]],.086,7),x,2.04,v,1,1,1,nut,'wood').rotation.y=-q
        for(let k=0;k<(w.mobile?4:8);k++){
          const leaf=sheet(w,leaves,x+u*2.32+rand()-.5,4.26+rand()*1.32,v+2.38*d+rand()-.5,1.36+rand(),1.24+rand(),rand()*PI,a.group,k%2?0x849982:0x697982)
          leaf.rotation.x=rand()*1.54
        }
      }
    }
    a.plans=a.cluster(0,1.13,-4.47)
    sheet(w,blueprint(w),0,0,0,.856,.592,'floor',a.plans)
    for(const s of both)shaft(.438*s,0,0,.057,.611,.057,ivory,'stone',a.plans).rotation.x=half
    a.plans.scale.x=.09

  }else{
    for(const x of [-2.1,2.14,3.22]){
      shaft(x,3.71,-6.42,.117,7.47,.117,0x49352a,w.metal)
      for(let j=0;j<8;j++)shaft(x,j+.04,-6.42,.17,.116,.17,brass,w.metal)
    }
    surface('brick',0x9e5141,0,4.6,-6.741,24,9.2,0,4,[.56,.32,.24])
  }
  surface('road',0x585461,0,0,-8.5,28,19,'floor',5,[.28,.33,.59])
  for(const s of both){
    for(let j=0;j<7;j++){
      const u=s*(last?10.32:5.67),v=-14.5+3.12*j
      rail(u,4.48,v,.37,10.3,3.18,0x503733,'wood')
      rail(u-s*.26,3.37,v,.243,7,.189,nut,'wood')
      for(const y of [1.87,5.19]){
        for(const k of both){
          rail(u-s*.33,y+k*1.02,v,.271,.131,2.06,oak,'wood')
          rail(u-s*.306,y,v+k*.91,.15,2.03,.116,ebony,'wood')
        }
        rail(u-s*.306,y,v,.17,.077,1.88,ebony,'wood')
      }
      for(const y of [1.87,5.19]){rail(u-s*.216,y,v,.079,1.98,1.75,j%3===0&&!last?0xbf8045:0x21385a,'glow');rail(u-s*.31,y,v,.09,2.07,.053,ebony)}
    }
  }
  rail(0,5,2.74,25,18,.13,0x12233f,'glow')
  rail(0,7,-18,45,22,.18,0x0f2340,'glow')
  for(const s of both)rail(s*13,6,-9,.29,19,25,0x10233c,'glow')
  w.finish()
}
