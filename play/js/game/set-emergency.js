import {workshop} from './set-workshop.js'
import {commCoupe} from '../vehicles/comm-coupe.js'

const {sin,cos,PI}=Math,H=PI/2,both=[-1,1],red=0x851421,night=0x101b29,steel=0x899aa9,cream=0xffeacf,wood=0x803d24
function glass(w,x,y,z,b,h,q){
  const {T,own,mobile,rand}=w
  if(!w.rain){
    const c=document.createElement('canvas')
    c.width=c.height=mobile?256:512
    const p=c.getContext('2d')
    p.scale(c.width/512,c.height/512)
    const g=p.createLinearGradient(0,0,0,512)
    g.addColorStop(0,'#0c1a39');g.addColorStop(.64,'#335483');g.addColorStop(.69,'#182736');g.addColorStop(1,'#0a1627')
    p.fillStyle=g;p.fillRect(0,0,512,512)
    for(let i=0;i<17;i++){
      const x=i*32,y=75+rand()*175
      p.fillStyle='#10203a';p.fillRect(x,y,31,350-y)
      for(let j=y+12;j<332;j+=18)for(let k=0;k<2;k++){
        p.fillStyle=rand()<.23?'#f9bb6c':'#263b56';p.fillRect(x+5+k*13,j,6,8)
      }
      for(let j=0;j<42;j++){
        p.fillStyle=i%3?'#86c7fc74':'#ff835347'
        p.fillRect(x+rand()*22,352+rand()*162,rand()*22,2)
      }
    }
    p.strokeStyle='#99c7e7';p.lineWidth=2
    for(let i=0;i<20;i++){
      p.beginPath();p.moveTo(171,147+i*7);p.lineTo(171+i*9,315);p.stroke()
    }
    p.fillStyle='#a2d9fa';p.fillRect(169,117,6,218);p.fillRect(0,314,512,4)
    for(let j=0;j<2600;j++){
      const u=rand()*512,v=rand()*512
      p.fillStyle=j%2?'#8fc4fc42':'#030d2561';p.fillRect(u,v,rand()*2,rand()**4*118+1)
    }
    const map=own(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
    const timer={value:0}
    w.rain=own(new T.ShaderMaterial({uniforms:{city:{value:map},clock:timer},vertexShader:`varying vec2 pane;
      void main(){pane=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D city; uniform float clock;varying vec2 pane;
      void main(){
        vec2 p=pane*vec2(113.,2.);
        float a=fract(sin(floor(p.x)*15.17)*1341.41);
        float f=fract(p.y+a*19.+clock*(.37+a*.85));
        float wet=(1.-smoothstep(.0,.11,f))*(1.-smoothstep(.0,.16,abs(fract(p.x)-.5)));
        vec3 sky=texture2D(city,pane+.018*wet).rgb;
        gl_FragColor=vec4(sky+wet*.31,1.);
        #include <colorspace_fragment>
      }`}))
    w.m.own({free:w.m.each(dt=>timer.value+=dt)})
  }
  const side=Math.round(Math.abs(z)/3.22)
  const panel=w.shape('pane'+side,()=>{
    const plane=new T.PlaneGeometry(),v=plane.attributes.uv
    for(let i=0;i<v.count;i++)v.setX(i,(v.getX(i)+side-2)*.375+.321)
    return plane
  })
  w.put(panel,x,y,z,b,h,1,cream,w.rain).rotation.y=q
}
function kit(m,a){
  const w=workshop(m,a,{daylight:false})
  w.m=m
  w.chrome=w.own(new w.T.MeshStandardMaterial({roughness:.21,metalness:.71}))
  w.chrome.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=reflect(-normalize(vViewPosition),normal);
      float line=exp(-42.*abs(r.y-.32))+exp(-65.*abs(r.x+.42));
      vec3 tint=mix(vec3(.11,.23,.38),vec3(.76,.45,.27),smoothstep(-.2,.4,r.x));
      outgoingLight+=tint*(.16+.59*max(0.,r.y)+2.6*line);
      #include <opaque_fragment>`)
  }
  return w
}
function booth(w,z,hero){
  const {a,rail,shaft,put,turned,chrome,obstacle}=w
  const x=-2.89
  for(const s of both){
    const v=z+s*.916
    rail(x,.29,v,2.236,.529,.646,wood,'wood')
    rail(x,.542,v,2.254,.181,.713,red)
    rail(x,1.015,v+s*.293,2.273,.99,.186,wood,'wood')
    for(let i=-6;i<=6;i++)shaft(x+i*.166,1.02,v+s*.227,.207,.988,.252,i%3?red:0xb7212c).rotation.x=.064*s
    shaft(x,1.51,v+s*.272,.061,2.248,.061,cream,chrome).rotation.z=H
    obstacle(x,v,2.29,.74,1.51)
  }
  const top=hero?a.cluster(x,0,z):a.group,u=hero?0:x,v=hero?0:z
  for(const s of both){
    shaft(u+.67*s,.44,v,.118,.88,.117,steel,chrome,top)
    shaft(u+.67*s,.049,v,.49,.085,.487,steel,chrome,top)
  }
  for(const [h,b,c,mat] of [[.841,.117,steel,chrome],[.91,.035,0xe7b784,'stone']])rail(u,h,v,2.16,b,1.031,c,mat,top)
  const sauce=turned('ketchup',[[0,0],[.055,0],[.056,.173],[.038,.199],[.036,.221],[.012,.23],[.006,.267],[0,.267]])
  for(const s of both)put(sauce,u-.786,.936,v+.093*s,1,1,1,s===1?red:0xecab38,'stone',top)
  rail(u-.598,1.045,v,.123,.23,.27,steel,chrome,top)
  rail(u-.53,1.032,v,.018,.146,.18,cream,'stone',top)
  if(!hero){obstacle(x,z,2.27,1.16,.91);return}
  obstacle(x,z,2.14,.71,.97)
  a.table=top
  a.sandwich=a.cluster(x+.13,.951,z)
  rail(u+.15,.938,v,.601,.013,.47,cream,'stone',top).rotation.y=.21
  for(const s of both)put(turned('bun',[[0,0],[.161,0],[.176,.024],[.135,.068],[.061,.089],[0,.096]],22),0,.088+s*.053,0,1,s>0?1:.48,1,0xdf8534,'wood',a.sandwich)
  for(let i=0;i<25;i++){
    const q=i*2.4
    w.bud(.123*sin(q),.085+w.rand()*.055,.115*cos(q),.162,.041,.088,i%3?0x853622:0xc76951,'stone',a.sandwich).rotation.set(.47,q,.29)
  }
  a.napkin=a.cluster(x-.192,.96,z+.273)
  rail(0,0,0,.286,.012,.23,cream,'stone',a.napkin)
  const debris=w.scatter(w.mobile?36:84,[cream,red,wood,0xeeb650],.093,()=>[x+.29,.97,z,w.rand()*5-1,w.rand()*3,w.rand()*4-2],true)
  a.litter=()=>debris(true)
  a.tip=t=>{
    top.rotation.x=1.48*t;top.position.z=z-.5*t;top.position.y=.487*t
    if(t>.17)a.napkin.visible=a.sandwich.visible=false
    if(!t)debris()
  }
}
function cookline(w){
  const {rail,shaft,put,turned,chrome,obstacle,lights,rand,a}=w
  const stool=turned('stool',[[0,0],[.26,0],[.29,.034],[.21,.067],[.074,.117],[.055,.622],[.21,.659],[.259,.712],[0,.74]])
  const cushion=turned('pad',[[0,0],[.257,0],[.277,.053],[.257,.114],[.186,.137],[0,.139]])
  for(let i=0;i<9;i++){
    const z=-2.24-i*.968
    put(stool,1.207,0,z,1,1,1,steel,chrome)
    put(cushion,1.207,.709,z,1,1,1,red)
    for(const h of [.677,.711])shaft(1.207,h,z,.532,.026,.532,steel,chrome)
    for(let j=0;j<4;j++)rail(1.76,.51,z+(j-1.5)*.239,.087,1.02,.223,j%2?wood:0x613328,'wood')
  }
  rail(2.21,.53,-6.1,.863,1.06,9.12,wood,'wood')
  rail(2.13,1.112,-6.1,1.14,.122,9.23,steel,chrome)
  shaft(1.568,.186,-6.1,.092,9.28,.092,steel,chrome).rotation.x=H
  obstacle(1.94,-6.1,1.856,9.22,1.16)
  rail(4.11,.51,-6,.853,1.08,10.5,night,'wood')
  rail(4.09,1.09,-6,.961,.104,10.57,steel,chrome)
  for(let j=0;j<4;j++){
    const z=-2.38-j*2.42
    lights.push([2.91,2.06,z,3.9,[2.86,1.54,.57]])
    rail(3.94,2.83,z,1.054,.762,2.41,0xffdb98,'glow')
    rail(3.37,2.83,z,.094,.84,2.41,night,'wood')
    a.sign(['THREE WAY    8','JUNIOR    6','ONION RINGS    4','SUPER BEEF    10'][j],3.31,2.82,z,2.26,.56,'#ffdfa3','#8b2516',-H)
    for(let k=-5;k<=5;k++)rail(3.84,2.191,z+.207*k,.827,.34,.163,steel,chrome).rotation.x=.37
    for(let i=0;i<6;i++)shaft(4.11,1.185+i*.039,z,.427,.04,.41,cream)
  }
  const urn=turned('urn',[[0,0],[.166,0],[.171,.064],[.191,.078],[.19,.539],[.21,.557],[.15,.614],[.043,.642],[.036,.682],[0,.69]],22)
  for(const z of [-4.18,-4.68,-8.43]){
    put(urn,2.17,1.17,z,1,1,1,steel,chrome)
    rail(1.954,1.42,z,.178,.064,.052,night)
    for(let j=0;j<3;j++)shaft(1.946,1.251,z+.36+j*.143,.11,.155,.11,cream)
  }
  for(let j=0;j<9;j++){
    const z=-1.67-j*1.18
    rail(-4.29,2.98,z,.092,.614,.941,wood,'wood')
    rail(-4.225,2.98,z,.042,.52,.857,cream)
    for(let k=0;k<8;k++){
      const h=.07+rand()*.33
      rail(-4.193,2.745+h/2,z-.335+.095*k,.042,h,.081,night)
    }
  }
}
export async function getRide(m,a){
  const g=await m.hold(commCoupe.build(m.game.T))
  g.position.set(.12,0,-24.43);g.rotation.y=H
  for(const l of g.userData.lights||[])l.visible=false
  a.group.add(g)
  const resources=new Set()
  g.traverse(o=>{
    if(o.geometry)resources.add(o.geometry)
    if(o.material)for(const mat of [o.material].flat()){
      resources.add(mat)
      for(const t of Object.values(mat))if(t?.isTexture)resources.add(t)
    }
  })
  m.own({free(){g.removeFromParent();for(const o of resources)o.dispose()}})
}
export function stand(m,a,ruined){
  const w=kit(m,a),{rail,shaft,put,tube,surface,lights,obstacle,chrome,grid,rand}=w
  cookline(w)
  for(const z of [-3.26,-6.56,-9.86]){
    booth(w,z,z===-6.56)
    glass(w,-4.37,1.89,z,3.17,1.66,H)
    rail(-4.315,1.93,z+1.631,.137,1.91,.163,wood,'wood')
    rail(-4.31,1.04,z,.291,.119,3.327,steel,chrome)
    rail(-4.29,2.743,z,.143,.067,3.285,0xff3124,'glow')
    w.spill(-4.25,2.715,z,0xe32016,1.57)
    lights.push([-3.84,1.04,z,3.41,[.24,.57,1.75]],[-3.8,2.74,z,1.91,[2.26,.089,.035]])
    for(const s of both){
      rail(s*1.96,3.69,z,.51,.11,1.92,steel,chrome)
      rail(s*1.96,3.623,z,.398,.054,1.81,0xffe6a7,'glow')
      lights.push([s*1.96,2.76,z,4.1,[2.47,1.39,.71]])
    }
  }
  const cracks=a.cluster(-4.346,1.454,-5.812)
  for(let i=0;i<11;i++){
    const q=2*PI*i/11,r=.338+.256*rand()
    const points=Array.from({length:6},(_,j)=>[0,cos(q)*r*j/5+rand()*.015,sin(q)*r*j/5+rand()*.015])
    put(tube('split'+i,points,.005,6),0,0,0,1,1,1,0xb3e3fe,'glow',cracks)
  }
  cracks.visible=ruined
  const splinters=w.scatter(w.mobile?18:38,[0xc1eaf9,0x91bbfe,cream],.097,()=>[-4.279,1.461,-5.819,rand()*2.23,rand()*2,rand()*2-1],true)
  const curve=u=>[9*(u-.5),3.22+.788*sin(PI*u)]
  const roof=grid('vault',30,12,(u,v)=>[...curve(u),-12.2*v,.62+.21*sin(PI*u)])
  const mat=w.paint('cloth');mat.vertexColors=true
  put(roof,0,0,0,1,1,1,0x745342,mat)
  const rib=tube('rib',Array.from({length:19},(_,i)=>[...curve(i/18),0]),.05,24)
  for(let j=0;j<=10;j++)put(rib,0,-.055,-1.2*j,1,1,1,wood,chrome)
  for(const s of both){
    surface('wood',wood,s*4.46,1.71,-6,12,3.42,-s*H,3)
    const x=s*3.12
    rail(x,1.99,-12,2.79,4,.285,wood,'wood')
    a.wall([x-1.4,-12],[x+1.4,-12],4)
    rail(s*1.73,1.57,-11.93,.148,3.17,.301,steel,chrome)
    surface('glaze',0x9ab1b1,s*4.48,1.7,-16.51,9.1,3.42,-s*H,5.3,[.42,.57,.74])
    rail(s*3.852,.487,-15.38,1.2,.981,5.09,steel,chrome)
    obstacle(s*3.852,-15.38,1.2,5.09,1.02)
    for(let j=0;j<9;j++){
      rail(s*3.864,1.91,-13.25-j*.537,1.09,.08,.531,steel,chrome)
      shaft(s*3.87,2.119,-13.25-j*.536,.373,.371,.38,j%2?steel:cream,chrome)
    }
  }
  surface('wood',wood,0,2,-.032,9,4,PI)
  glass(w,0,1.854,-.135,7.81,1.96,PI)
  for(let j=-3;j<=3;j++)rail(j*1.319,1.92,-.204,.095,2.19,.165,wood,'wood')
  rail(0,3.548,-12,4.12,.94,.39,wood,'wood')
  a.sign('NORTH SHORE    /    HOT BEEF',0,3.491,-11.776,3.92,.62,'#461e17','#ffda84')
  surface('eggshell',0x697578,0,3.458,-16.54,9,9.04,'ceiling',2.72)
  for(let i=0;i<13;i++)rail(i*.69-4.14,3.367,-16.5,.051,.062,9.1,steel,chrome)
  for(const s of both){
    const x=s*3.21
    for(let j=0;j<6;j++){
      const z=-13.297-j*.77
      rail(x,.462,z,.137,.78,.698,0x475260,chrome)
      rail(x-.089*s,.762,z,.073,.058,.39,night)
      const hue=[0xb52423,0xd49326,cream][j%3]
      for(let i=0;i<3;i++){
        shaft(s*3.493,1.241,z+.199*i-.186,.152,.349,.151,hue)
        shaft(s*3.493,1.468,z+.199*i-.186,.053,.126,.051,cream)
      }
    }
    for(let i=0;i<3;i++){
      const z=-13.75-2*i
      rail(s*4.06,2.547,z,.657,.101,1.8,steel,chrome)
      rail(s*3.941,2.484,z,.343,.041,1.57,0x9ee7fb,'glow')
      lights.push([s*3.87,1.8,z,2.29,[.6,1.39,1.87]])
    }
    rail(s*1.437,1.59,-18.221,.093,3.167,.157,steel,chrome)
    for(const h of [.43,2.63])rail(s*.757,h,-18.23,1.291,.144,.145,steel,chrome)
    shaft(s*.936,1.496,-18.131,.088,.548,.087,night)
    rail(s*2.491,3.173,-18.293,1.919,.183,.216,0x98e5ff,'glow')
  }
  for(let i=-2;i<=2;i++)rail(i*.587,1.619,-18.291,.552,3.22,.104,0x466984,'wood')
  for(let i=0;i<13;i++)rail(.415,1.015,-14.546-.094*i,.419,.042,.084,i%3?0x83362b:cream).rotation.y=.131*sin(i)
  for(let i=0;i<6;i++)rail(0,1+i*.046,-15.77,.433,.036,.424,cream)
  for(let j=0;j<9;j++)rail(-.69,1.06,-13.887-j*.259,.057,.14,.15,steel,chrome)
  for(let j=0;j<3;j++){
    const z=-13.46-3*j
    rail(0,3.31,z,2.411,.076,.413,0xbbeaff,'glow')
    lights.push([0,2.14,z,4.64,[.45,1.12,2.16]])
    w.spill(0,3.16,z,0x509fde,1.8)
  }
  for(const s of both)for(const z of [-14,-16])shaft(s*.56,.47,z,.092,.94,.093,steel,chrome)
  for(const h of [.27,.926])rail(0,h,-15,1.436,.09,2.391,steel,chrome)
  obstacle(0,-15,1.43,2.39,1.02)
  for(const [z,b,h,k] of [[-12.91,-14.09,0,.48],[-14.09,-16.21,.48,.48],[-16.21,-17.39,.48,0]]){
    a.kit.floors.push({ring:[[1.16,z],[3.19,z],[3.19,b],[1.16,b]],a:[2,z],b:[2,b],y:h,y1:k})
    const d=Math.hypot(b-z,k-h),q=Math.atan2(k-h,z-b)
    rail(2.175,(h+k)*.5-.047,(z+b)*.5,2.03,.092,d,0x55606a,chrome).rotation.x=q
    for(let j=0;j<13;j++){
      const t=(j+.5)/13
      rail(2.175,h+(k-h)*t+.009,z+(b-z)*t,1.95,.022,.041,j%6?night:0xe39c39).rotation.x=q
    }
  }
  rail(1.176,.23,-15.15,.075,.464,2.12,0x404448,chrome)
  a.wall([1.17,-14.09],[1.17,-16.21],.48)
  const pan=w.turned('sauce pan',[[0,0],[.18,0],[.227,.12],[.239,.265],[.218,.26],[.2,.098],[0,.04]])
  put(pan,0,.986,-15,1,1,1,steel,chrome)
  for(let j=-2;j<=2;j++){
    shaft(j*.45,2.68,-15,.055,.506,.051,steel,chrome)
    put(pan,j*.45,2.39,-15,1,.46,1,steel,chrome).rotation.x=H
  }
  for(const [x,b] of [[-4,.98],[0,2.96],[4,.98]]){
    rail(x,1.66,-18.38,b,3.32,.19,0x688fa4,chrome)
    a.wall([x-b/2,-18.38],[x+b/2,-18.38],3.32)
  }
  for(const s of both){
    for(let k=0;k<3;k++){
      const x=s*3.91
      rail(x,.233+k*.713,-19.68,.946,.081,2.28,steel,chrome)
      for(let j=0;j<4;j++)rail(x,.513+k*.713,-18.841-j*.544,.827,.452,.516,j%2?cream:0x995c38,'wood')
    }
    rail(s*3.11,1.61,-21,2.76,3.25,.34,steel,chrome)
    a.wall([s*1.73,-21],[s*4.5,-21],3.25)
  }
  for(let i=0;i<16;i++)rail(-1.59+i*.21,2.73,-21,.195,.873,.042,0x71a4b4,chrome).rotation.z=rand()*.13
  glass(w,0,3.33,-26.92,9.13,6.79,0)
  for(const s of both){
    shaft(4.12*s,1.92,-25.7,.109,3.87,.108,night,chrome)
    w.bud(4.12*s,3.88,-25.7,.391,.256,.392,0xffcd77,'glow')
    w.spill(4.12*s,3.82,-25.66,0xffb745,1.93)
    lights.push([4.12*s,2.13,-25.7,4.67,[2.47,1.03,.39]])
  }
  for(const s of both)surface('brick',0x523645,4.5*s,3,-24,6,6,-s*H,3)
  surface('road',0x50627a,0,0,-24,9,6,'floor',4,[.34,.52,.78])
  surface('tile',0x898f91,0,0,-16.5,9,9,'floor',2.42,[.45,.68,.96])
  surface('diner',0x6a4935,0,0,-6,9,12,'floor',.864,[.45,.35,.26])
  for(const s of both){
    for(let j=0;j<3;j++){
      const z=-3.26-j*3.3
      for(const q of both)rail(1.96*s+.232*q,3.582,z,.042,.086,1.998,wood,chrome)
      rail(1.96*s,3.567,z,.316,.074,1.838,0xffd48b,'glow')
    }
    for(let j=0;j<3;j++){
      const x=s*(2.192+j*.854)
      rail(x,2.14,-11.789,.748,.973,.144,0x361a12,'wood')
      rail(x,2.14,-11.69,.591,.814,.091,0xbe9c67)
      for(let k=0;k<12;k++){
        const h=.112+rand()*.398
        rail(x-.27+k*.048,1.893+h*.5,-11.633,.052,h,.046,k%2?0x3b2825:0x725543)
      }
    }
  }
  const shade=w.turned('hanging',[[0,.3],[.074,.3],[.092,.219],[.236,.106],[.341,.042],[.343,0],[.32,.016],[.146,.149],[0,.173]],18)
  for(const z of [-3.69,-6.41,-9.06]){
    shaft(2.296,3.062,z,.038,1.013,.038,night)
    put(shade,2.296,2.272,z,1,1,1,wood,chrome)
    w.bud(2.296,2.275,z,.232,.178,.232,0xffc879,'glow')
    w.spill(2.296,2.192,z,0xff9c45,.76)
  }
  for(const j of [1,3,5,7]){
    const z=-2.28-j*.957
    shaft(2.103,1.31,z,.155,.246,.156,cream)
    put(tube('mug handle',[[0,.06,0],[-.068,.073,0],[-.08,-.041,0],[0,-.071,0]],.014,9),2.024,1.307,z,1,1,1,cream)
    for(let k=0;k<3;k++)shaft(2.14,1.181+k*.023,z+.327,.372,.024,.366,cream)
  }
  w.finish()
  const lamp=w.own(new w.T.PointLight(0xffe5ac,0,6,2))
  lamp.position.set(-.48,1.53,-8.925)
  a.group.add(lamp)
  const lightsOut=new Set()
  a.group.traverse(o=>{if(o.isInstancedMesh&&o.material?.color&&o.material.isMeshStandardMaterial)lightsOut.add(o.material)})
  a.bang=t=>{
    if(!cracks.visible){splinters();cracks.visible=true}
    lamp.intensity=37*Math.max(0,1-t*5)
    for(const mat of lightsOut)mat.color.setRGB(1-.59*t,1-.43*t,1-.18*t)
  }
  if(ruined){a.tip(1);a.bang(1);a.litter()}
}
function chair(w,x,z,q){
  const {put,grid,tube,shaft,rail}=w
  const seat=grid('sling',12,16,(a,b)=>{
    const t=Math.max(0,b-.47)/.53
    return [(a-.5)*.684,.459+.597*t*t+.043*cos(a*2*PI),.347-.57*Math.min(1,b*1.873)-t*.127,.78+.17*sin(a*PI)]
  })
  const fabric=w.paint('cloth')
  fabric.vertexColors=true
  put(seat,x,0,z,1,1,1,0x203454,fabric).rotation.y=q
  const arm=tube('arm',[[0,.45,.227],[0,.686,.22],[0,.709,.162],[0,.709,-.201],[0,.64,-.274],[0,.37,-.27]],.024,12)
  for(const s of both){
    const u=x+.349*s*cos(q),v=z-.349*s*sin(q)
    put(arm,u,0,v,1,1,1,steel,w.chrome).rotation.y=q
    shaft(u,.207,v,.056,.404,.056,steel,w.chrome)
    rail(u,.052,v,.077,.065,.629,night).rotation.y=q
  }
  rail(x,.387,z,.74,.082,.411,steel,w.chrome).rotation.y=q
}
export function emergency(m,a,waiting){
  const w=kit(m,a),{rail,shaft,put,turned,chrome,surface,lights,rand,obstacle}=w
  for(const s of both){
    for(let j=0;j<10;j++)chair(w,s*4.63,-2.7-.78*j,-s*H)
    obstacle(4.63*s,-6.21,.841,7.83,1.04)
    for(let j=0;j<4;j++){
      const z=-2.01-j*3.17
      if(s===-1){
        glass(w,-5.81,2.232,z,3.064,2.127,H)
        rail(-5.728,1.153,z,.261,.104,3.16,steel,chrome)
        rail(-5.77,2.31,z+1.54,.134,2.22,.132,night)
        for(let k=0;k<9;k++)rail(-5.76,.24+k*.076,z,.152,.037,2.73,steel)
        lights.push([-5,1.74,z,3.48,[.22,.52,1.04]])
      }else{
        rail(5.82,1.42,z,.227,2.91,2.86,wood,'wood')
        for(const k of both){
          rail(5.69,1.43,z+k*.712,.081,2.721,1.332,0xb78753,'wood')
          shaft(5.571,1.324,z+k*.154,.033,.37,.033,steel,chrome)
        }
      }
    }
    surface('eggshell',0xaebdb0,5.92*s,2.086,-10.5,21,4.172,-s*H,3.3,[.75,.87,.93])
    for(let i=0;i<7;i++){
      const z=-1.52-i*3
      rail(s*2.13,4.061,z,.336,.129,2.91,steel,chrome)
      rail(s*2.13,3.99,z,.243,.053,2.754,0xfffbe9,'glow')
      lights.push([s*2.13,2.08,z,4.29,[.73,.83,1.02]])
    }
  }
  for(let i=0;i<13;i++)rail(i-6,4.147,-10.5,.026,.052,21,steel)
  for(let i=0;i<22;i++)rail(0,4.146,-i,12,.046,.025,steel)
  for(const z of [-4.5,-9.5,-16.5])for(let i=0;i<12;i++)rail(.5,4.087,z-.412+i*.076,.829,.041,.043,night)
  surface('eggshell',0xd6d6c8,0,4.181,-10.5,12,21,'ceiling',2.11)
  surface('eggshell',0x88a0a1,0,2.09,-20.98,12,4.18,0)
  surface('eggshell',0x92a3a2,0,2.09,-.024,12,4.18,PI)
  for(const s of both){
    rail(s*4.47,2.01,-14.04,3.012,4.116,.42,0x93a89e)
    a.wall([s*2.95,-14],[s*6,-14],4.17)
  }
  rail(0,3.568,-14,6.08,1.21,.339,0x91a099)
  a.sign('MASS GENERAL     /     EMERGENCY',0,3.302,-13.817,5.423,.416,'#657772','#faf1d6')
  rail(0,3.826,-13.82,1.29,.461,.14,night)
  const clocks=['3:10','4:25','5:50'].map(t=>a.sign(t,0,3.826,-13.736,1.18,.361,'#1b1117','#ff5137'))
  a.time=i=>clocks.forEach((c,j)=>c.visible=i===j)
  a.time(0)
  const glassMat=w.own(new w.T.MeshStandardMaterial({transparent:true,opacity:.34,depthWrite:false,color:0xb5cdc7,roughness:.42}))
  const doors=both.map(s=>{
    const leaf=a.cluster(s*.744,0,-13.99)
    for(const k of both){
      rail(k*.731,1.49,0,.061,2.98,.108,steel,chrome,leaf)
      rail(0,1.49+k*1.413,0,1.469,.156,.108,steel,chrome,leaf)
    }
    rail(0,1.49,0,1.38,2.81,.027,cream,glassMat,leaf)
    rail(0,1.275,.027,1.433,.163,.058,0x135961,'stone',leaf)
    return leaf
  })
  a.slide=k=>doors.forEach((d,i)=>d.position.x=both[i]*(.744+k*1.489))
  a.slide(waiting?0:1)
  for(const s of both){
    rail(s*2.238,1.51,-14.104,1.46,2.98,.046,cream,glassMat)
    rail(s*2.238,1.275,-14.043,1.46,.159,.054,0x135961)
    rail(s*2.98,1.5,-14,.101,3,.193,steel,chrome)
    rail(s*2.725,1.582,-18.72,.146,2.84,4.19,0x387788)
  }
  const cot=a.stretcher=a.cluster(0,0,-18.03)
  rail(0,.81,0,1.32,.21,2.44,cream,'stone',cot)
  rail(0,.63,0,1.41,.143,2.59,steel,chrome,cot)
  rail(0,.941,-.801,.895,.084,.49,0xdeece7,'stone',cot)
  for(const s of both){
    const arc=w.tube('cot rail',[[0,.69,.83],[0,1.06,.75],[0,1.12,.59],[0,1.12,-.61],[0,1.05,-.78],[0,.69,-.83]],.023,12)
    put(arc,s*.664,0,0,1,1,1,steel,chrome,cot)
    for(const j of both){
      shaft(.54*s,.355,j,.061,.551,.062,steel,chrome,cot)
      shaft(.54*s,.147,j,.261,.086,.261,night,'stone',cot).rotation.z=H
      shaft(.54*s,.147,j,.133,.094,.133,steel,chrome,cot).rotation.z=H
    }
  }
  shaft(0,3.5,-18,.07,1.33,.07,steel,chrome)
  shaft(0,2.84,-18,.81,.172,.81,0xfff9d8,'glow')
  lights.push([0,1.68,-18,5.3,[1.16,1.57,2.44]])
  rail(-4.27,.507,-11.39,3.13,1.014,1.057,0xb27c47,'wood')
  rail(-4.27,1.052,-11.39,3.29,.112,1.19,0xd6d1c7)
  obstacle(-4.27,-11.39,3.24,1.12,1.09)
  for(let j=0;j<4;j++){
    const x=-5.48+j*.697
    rail(x,2.347,-13.417,.679,1.218,.62,0xbc854f,'wood')
    shaft(x+.213,2.216,-13.079,.032,.31,.032,steel,chrome)
    rail(x,1.695,-13.33,.68,.044,.38,0xffc979,'glow')
    lights.push([x,1.77,-12.92,2.14,[1.57,.704,.267]])
  }
  for(let j=0;j<4;j++){
    const u=-5.445+.74*j
    rail(u,.507,-10.828,.701,.917,.055,j%2?0x946039:0xb27c47,'wood')
    shaft(u+.197,.714,-10.746,.036,.263,.035,steel,chrome)
    rail(u,2.347,-13.08,.644,1.152,.051,0x9c6a43,'wood')
    shaft(u+.183,2.21,-13.016,.029,.263,.028,steel,chrome)
  }
  chair(w,-3.353,-10.05,PI)
  for(let j=0;j<8;j++)rail(-3.249,1.139+j*.021,-11.105,.397,.024,.461,j%2?cream:0x4a81ac).rotation.y=.15*sin(j)
  for(const s of both){
    const x=s*3.18
    shaft(x,.479,-12.731,.514,.945,.516,steel,chrome)
    for(const h of [.078,.852,.944])shaft(x,h,-12.731,.553,.048,.551,night)
    shaft(x,.961,-12.731,.446,.039,.446,steel,chrome)
    for(const z of [-3.59,-6.693,-9.884]){
      rail(s*5.614,2.417,z,.143,.576,.239,night)
      shaft(s*5.447,2.417,z,.159,.461,.151,0xffe9b9,'glow')
      w.spill(s*5.412,2.417,z,0xffc078,.911)
      lights.push([s*5.358,2.24,z,2.418,[1.82,.996,.412]])
    }
  }
  rail(-4.46,1.71,-11.48,.956,.745,.186,cream)
  shaft(-4.46,1.34,-11.53,.08,.5,.08,steel,chrome)
  rail(-4.46,1.72,-11.369,.82,.569,.047,night)
  for(let i=0;i<35;i++)rail(-4.817+.021*i,1.67+.026*sin(i)+.14*(i%12===7),-11.337,.023,i%12===7?.248:.022,.016,0x55ff98,'glow')
  a.sign('98',-4.17,1.846,-11.32,.16,.112,'#101b29','#ffca55')
  rail(4.12,1.197,-12.461,1.69,2.41,1.17,0x263f63,'wood')
  rail(3.972,1.45,-11.846,1.193,1.726,.097,night)
  for(let i=0;i<5;i++){
    rail(3.98,.671+i*.331,-11.721,1.236,.045,.361,steel,chrome)
    for(let j=0;j<6;j++)put(turned('pop',[[0,0],[.069,0],[.076,.041],[.072,.149],[.039,.197],[.029,.248],[0,.25]],10),3.489+j*.19,.697+i*.331,-11.689,1,1,1,[0x479edd,red,cream,0xf4ae47][Math.floor(rand()*4)])
  }
  for(const s of both)rail(3.978+.602*s,1.463,-11.626,.039,1.686,.051,0x89d8ff,'glow')
  a.sign('COLD',4.854,1.57,-11.831,.214,.126,'#1f3048','#bce7fa')
  lights.push([3.95,1.36,-11.26,3.36,[.23,.58,1.63]])
  obstacle(4.12,-12.42,1.74,1.42,2.41)
  if(waiting){
    for(const u of [-1.28,-.46,.36,1.18,2])chair(w,u,-7,PI)
    chair(w,.722,-8.906,.56)
    a.bag=a.cluster(-1.28,.68,-7.296)
    for(let j=0;j<8;j++)rail(0,.001+j*.022,0,.54,.04,.323,j===3?cream:0x086a35,'stone',a.bag).rotation.y=.13
    const clear=w.own(new w.T.MeshStandardMaterial({color:0xd1e3ee,roughness:.14,transparent:true,opacity:.17,depthWrite:false}))
    rail(0,.063,0,.642,.247,.421,cream,clear,a.bag)
    rail(0,.17,-.207,.607,.021,.015,0x4e837e,'stone',a.bag)
    for(const i of both)rail(.19*i,.168,0,.03,.006,.286,cream,'stone',a.bag).rotation.y=.13
    put(w.tube('umbrella',[[0,0,0],[0,.953,0],[.056,1.03,0],[.139,1.014,0],[.162,.928,0]],.023),1.14,0,-6.66,1,1,1,wood,'wood')
    put(turned('silk',[[0,0],[.079,.624],[.051,.673],[0,.688]]),1.14,.074,-6.66,1,1,1,night)
  }
  if(!waiting)approach(m,a,w)
  surface('ward',0x697c78,0,0,-10.5,12,21,'floor',3.52,[.53,.63,.67])
  w.finish()
}

export function dawn(w){
  const {rail,shaft,bud,lights,rand,own,T}=w
  chair(w,1.348,-4.121,-H)
  const c=document.createElement('canvas')
  c.width=w.mobile?512:1024;c.height=c.width/2
  const p=c.getContext('2d')
  p.scale(c.width/1024,c.width/1024)
  const grad=p.createLinearGradient(0,0,0,512)
  for(const [i,col] of [[0,'#6d86b5'],[.36,'#f1a17d'],[.555,'#ffe4a8'],[.56,'#e3926d'],[.99,'#4a7393']])grad.addColorStop(i,col)
  p.fillStyle=grad;p.fillRect(0,0,1024,512)
  p.fillStyle='#fff6cb';p.beginPath();p.arc(748,208,56,0,2*PI);p.fill()
  for(let j=0;j<70;j++){
    const h=rand()**4*112+17
    p.fillStyle=j%3?'#434358':'#69607b';p.fillRect(j*15,286-h,16,h)
    for(let k=0;k<h/10;k++)if(rand()>.54){p.fillStyle='#f6c684';p.fillRect(j*15+4,291-h+k*9,4,3)}
  }
  for(let j=0;j<2100;j++){
    const u=rand()*1024,v=rand()*224
    p.fillStyle=Math.abs(u-748)<rand()*(v*.31+38)?'#fff098ac':j%2?'#352c5440':'#ffe8cb3f'
    p.fillRect(u,288+v,rand()*36+3,rand()*3+.5)
  }
  p.strokeStyle='#322b40';p.lineWidth=9
  p.beginPath();p.moveTo(0,309);p.lineTo(1024,309);p.stroke()
  for(let j=0;j<9;j++){
    p.beginPath();p.arc(j*138,386,73,PI,PI*2);p.stroke()
    p.fillStyle='#312837';p.fillRect(j*138+66,312,12,55)
  }
  const map=own(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace
  const plane=new T.Mesh(own(new T.PlaneGeometry(4.738,2.32)),own(new T.MeshBasicMaterial({map})))
  plane.position.set(-3.861,2.035,-4.489);plane.rotation.y=H;w.a.group.add(plane)
  for(const v of [-2.12,-3.71,-5.29,-6.86])rail(-3.804,2.013,v,.147,2.341,.064,night)
  for(const v of [.856,3.23])rail(-3.766,v,-4.49,.317,.095,4.93,cream)
  for(let j=0;j<9;j++)rail(-3.707,3.18-j*.056,-4.491,.128,.022,4.776,cream).rotation.z=.27
  lights.push([-3.71,2.24,-4.45,6.73,[2.62,1.13,.56]])
  for(let i=0;i<7;i++){
    const u=-3.741+rand()*.08
    shaft(u,1.06,-2.412,.083,.33,.085,0x557960)
    bud(u,1.139+rand()*.23,-2.456+rand()*.24,.136,.139,.114,0xe9c55e)
  }
}


function approach(m,a,w){
  const {T,rail,shaft,rand,put,chrome,own}=w,rig=m.game.session?.rig
  if(!rig?.carGroup)return
  const scene=a.cluster(0,0,0),ride=a.cluster(0,0,0),board=a.cluster(1.73,0,4.28)
  scene.add(ride,board)
  const src=rig.carGroup
  src.updateWorldMatrix(true,true)
  const inv=src.matrixWorld.clone().invert()
  src.traverse(o=>{
    if(!o.isMesh||!o.visible||o.isInstancedMesh)return
    for(let p=o.parent;p&&p!==src;p=p.parent)if(!p.visible)return
    const copy=new T.Mesh(o.geometry,o.material)
    copy.matrix.multiplyMatrices(inv,o.matrixWorld)
    copy.matrixAutoUpdate=false
    ride.add(copy)
  })
  ride.rotation.y=H
  const nose=rig.nose||2.22
  const name=a.sign('MASS GENERAL',0,1.67,.094,2.93,.51,'#133f4d','#fcf0cc')
  const cross=a.sign('EMERGENCY    +',0,1.231,.094,2.94,.38,'#981921','#fffaf3')
  board.add(name,cross)
  rail(0,1.45,0,3.071,1.049,.143,steel,chrome,board)
  for(const s of both)shaft(s*1.256,.485,0,.132,1.028,.135,steel,chrome,board)
  for(let j=0;j<13;j++){
    const x=(j-6)*1.773
    rail(x,2.4,.124,1.77,4.88,.151,0x162839,'wood',scene)
    rail(x,1.839,.242,1.661,2.747,.129,j%4===0?0xffe7c1:0x344b62,'glow',scene)
    rail(x,1.39,.342,1.747,.21,.073,0x1b6066,'stone',scene)
    rail(x+.841,1.635,.341,.089,3.27,.069,steel,chrome,scene)
    rail(x,.071,3.82,1.773,.129,1.793,0x767b88,'stone',scene)
    rail(x,.088,4.694,1.77,.143,.173,0xd3ae58,'stone',scene)
    rail(x,3.598,2.367,1.774,.27,4.88,0x243448,'stone',scene)
    rail(x,3.452,3.277,.195,.047,1.96,0xd2ecff,'glow',scene)
  }
  rail(0,-.071,5.1,49,.138,13.2,0x263c51,'stone',scene)
  rail(-11.32,3.17,4.2,.44,7,14,0x1e3548,'wood',scene)
  rail(0,6.2,.124,29,5.31,.56,0x213042,'wood',scene)
  for(let j=0;j<11;j++){
    const v=j*1.1-.74
    rail(-11.063,1.84,v,.128,2.87,1.051,j%3===2?0xd59b61:0x38516a,'glow',scene)
    rail(-10.932,1.77,v,.124,3.38,.064,night,chrome,scene)
    rail(-11.013,3.291,v,.32,.174,1.134,steel,chrome,scene)
    rail(-10.891,.52,v,.53,1.04,1.21,0x3e525f,'stone',scene)
  }
  for(let j=-5;j<=5;j++){
    rail(j*1.72,4.92,.511,1.441,1.579,.109,j%3===1?0xdea663:0x334659,'glow',scene)
    rail(j*1.72,4.92,.61,.062,1.603,.094,night,chrome,scene)
  }
  const pos=[]
  for(let j=0;j<(w.mobile?210:610);j++){
    const x=rand()*12-6,y=rand()*5,z=rand()*6.7+3
    pos.push(x,y,z,x+.045,y-.206,z)
  }
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const drops=new T.LineSegments(geo,own(new T.LineBasicMaterial({transparent:true,color:0xadc7dc,opacity:.29})))
  scene.add(drops)
  const burst=w.scatter(w.mobile?38:79,[0xf2f5fd,0x85c7ef,0xbbeeff],.098,()=>[.44,.849,4.46,rand()*3.34,rand()*4+1,rand()*3],true)
  const light=own(new T.PointLight(0xd5eaff,6,5))
  scene.add(light)
  let hit=false
  a.arrive=t=>{
    scene.visible=t<2
    drops.position.y=-(t*8%1)
    const r=Math.min(1,t/.618),after=Math.max(0,t-.618)
    ride.position.set(.654-nose-5.24*(1-r),.075*r+.081*sin(PI*r)+.05*sin(25*after)*Math.exp(-8*after),5.07+.852*(1-r))
    ride.rotation.x=.034*sin(13*r)-.051*sin(after*22)*Math.exp(-6*after)
    light.position.set(ride.position.x+nose,.89,4.57)
    if(after>0&&!hit){hit=true;burst();m.cut.shake();m.sfx('crash')}
    board.rotation.z=-.82*Math.min(1,after*3.7)-.086*sin(31*after)*Math.exp(-5*after)
    board.position.x=.474+1.256*cos(board.rotation.z)
    board.position.y=.143+1.256*sin(board.rotation.z)
  }
  a.arrive(0)
}
