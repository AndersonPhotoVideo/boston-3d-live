import {salute,riverMist} from './set-salute.js'
import {workshop} from './set-workshop.js'

const {PI,sin,cos,abs,hypot,max,min,atan2}=Math,H=PI/2,sides=[-1,1]
const black=0x16151a,steel=0x858581,gold=0xb07a39,red=0xa62f27,cream=0xffeaca,blue=0x1b3359
function theatre(m,a){
  const w=workshop(m,a,{daylight:false}),{T,own,rail,shaft,put,shape,mobile}=w
  w.hardware=own(new T.MeshStandardMaterial({metalness:.44,roughness:.34}))
  w.hardware.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 R=reflect(-normalize(vViewPosition),normal);
      float edge=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),4.);
      outgoingLight+=vec3(.64,.37,.18)*(.16*edge+.47*exp(-48.*abs(R.y-.37))+.28*exp(-66.*abs(R.x+.52)));
      #include <opaque_fragment>`)
  }
  w.link=(x,y,z,u,v,b,d,c=steel,p=a.group)=>{
    const mesh=shaft((x+u)*.5,(y+v)*.5,(z+b)*.5,d,hypot(u-x,v-y,b-z),d,c,w.hardware,p)
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(u-x,v-y,b-z).normalize())
  }
  w.wheel=(x,y,z,r,c=black,p=a.group)=>put(shape('wheel',()=>new T.TorusGeometry(.411,.089,mobile?4:7,mobile?10:20)),x,y,z,r,r,r,c,w.hardware,p)
  w.wire=(name,x,y,z,points,d,c=black,p=a.group)=>put(w.tube(name,points,d),x,y,z,1,1,1,c,'stone',p)
  w.turn=(id,x,y,z,pts,c,kind=w.hardware,p=a.group,n=18)=>put(w.turned(id,pts,n),x,y,z,1,1,1,c,kind,p)
  return w
}
function hardwood(w,distant=false){
  const {T,own,custom,surface,rand,rail,link,lights,spill}=w
  const shell=surface('wood',0xc67d41,0,0,0,1,1,0,3)
  const mat=shell.material
  mat.side=T.DoubleSide
  mat.customProgramCacheKey=()=>'hatch-oak'
  const before=mat.onBeforeCompile
  mat.onBeforeCompile=s=>{
    before(s)
    s.vertexShader='varying vec3 oak;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\noak=position;')
    s.fragmentShader='varying vec3 oak;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float depth=-oak.z-7.1;
      float scallop=mod(depth+1.82,3.624)-1.812;
      float cone=exp(-scallop*scallop*3.9/(.14+.31*max(0.,oak.y-2.7)))*exp(-abs(oak.y-4.1)*.47);
      outgoingLight+=diffuseColor.rgb*vec3(4.9,2.5,.74)*cone;
      outgoingLight+=diffuseColor.rgb*vec3(.54,.34,.16)*smoothstep(15.,16.5,abs(oak.x));
      #include <opaque_fragment>`)
  }
  const pos=[],rgb=[],uv=[],indices=[]
  const rim=(i,j)=>{
    const q=i*PI/22-H,t=j/11,r=16.65-1.1*t-6.29*t*t
    return [r*sin(q),3.26+cos(q)*(r*.734),-7.1-19.93*t]
  }
  const emit=(i,j,s,t,c)=>{
    const [x,y,z]=rim(i,j)
    const light=.88+.75*Math.exp(-((y-4)**2)*.23)*(1+.65*cos(z*1.884))+.124*cos(i*1.113+j)
    const oc=.74+.26*min(1,abs(j-11))
    pos.push(x,y,z);rgb.push(c*oc*light*1.36,c*oc*light*1.11,c*oc*light*.827);uv.push(s,t)
  }
  for(let i=0;i<22;i++)for(let j=0;j<11;j++){
    const c=.81+rand()*.36,h=rand(),v=rand(),k=pos.length/3,d=(i+j)%2?1:-1
    for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
      emit(i+x,j+y,h+(x+y*d)*.243,v+(x*d-y)*.292,c)
    }
    indices.push(k,k+1,k+2,k,k+2,k+3)
    if(!j&&!distant){
      const u=rim(i,0),b=rim(i+1,0)
      link(...u,...b,.413,0x9c8977)
      link(u[0],u[1]-.214,u[2],b[0],b[1]-.214,b[2],.101,black)
    }
  }
  const geo=own(new T.BufferGeometry())
  for(const [name,v,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(v,n))
  geo.setIndex(indices);geo.computeVertexNormals();shell.geometry=geo
  const back=surface('wood',0x9c542c,0,5.149,-27.098,20.09,10.42,0,3.34,[1.04,.748,.623])
  const panel=back.geometry.attributes
  for(let i=0;i<panel.uv.count;i++){
    const x=panel.position.getX(i),y=panel.position.getY(i)+5.149
    panel.uv.setXY(i,(abs(x)+y)*.13,(y-abs(x)*.47)*.138)
  }
  if(distant){
    shell.position.z-=34
    back.position.z-=34
    return
  }
  for(const s of sides){
    for(let j=0;j<11;j++){
      const [x,y,z]=rim(s===1?22:0,j),[b,,l]=rim(s===1?22:0,j+1)
      const q=-atan2(b-x,l-z),d=hypot(b-x,l-z)
      if(j>1&&j<7){
        rail((x+b)*.5,1.637,(z+l)*.5,.174,3.32,d+.061,0x763a21,'wood').rotation.y=-q
        for(const h of [.284,2.913])rail((x+b)*.5-s*.103,h,(z+l)*.5,.13,.174,d+.063,0x4d2d1d,'wood').rotation.y=-q
      }
      if(j%2===0){
        const u=x-s*.891
        lights.push([u,.427,z,3.34,[3.78,1.76,.51]])
        spill(u,.461,z,0xffa025,1.218)
        w.turn('wash',u,.153,z,[[0,0],[.178,0],[.223,.213],[.193,.284],[0,.284]],black)
        w.shaft(u,.447,z,.342,.028,.342,0xffc358,'glow')
      }
    }
  }
}
function casework(w,x,z,b,h,d,c=black,solid=true){
  const {rail,shaft,hardware,wheel,obstacle,rand}=w
  rail(x,.128+h*.5,z,b,h,d,c)
  for(const s of sides){
    for(const j of sides){
      rail(x+s*b*.49,.119+h*.5,z+j*d*.484,.067,h+.044,.069,steel,hardware)
      wheel(x+s*b*.401,.086,z+j*d*.394,.163).rotation.y=H
      rail(x+s*b*.401,.162,z+j*d*.394,.101,.117,.167,steel,hardware)
    }
    for(const y of [.136,h-.112,h+.118]){
      rail(x,y,z+s*d*.5,b,.046,.055,steel,hardware)
      rail(x+s*b*.5,y,z,.044,.046,d,steel,hardware)
    }
    for(const k of sides){
      rail(x+k*b*.32,h-.106,z+s*d*.533,.114,.153,.029,steel,hardware)
      rail(x+k*b*.32,h-.077,z+s*d*.554,.062,.093,.018,black,hardware)
    }
    rail(x,h*.52,z+s*d*.516,.29,.16,.027,steel,hardware)
    rail(x,h*.52,z+s*d*.535,.226,.116,.035,black,hardware)
    rail(x,h*.52,z+s*d*.573,.198,.026,.038,steel,hardware)
    if(!w.mobile)for(let j=0;j<8;j++)rail(x+rand()*b*.8-b*.4,.16+rand()*h*.8,z+s*d*.51,.019+rand()*.116,.007,.011,0x6f675d,hardware).rotation.z=rand()*.4
  }
  if(solid)obstacle(x,z,b+.057,d+.046,h+.145)
}
function folding(w,x,z,y=0,c=black){
  const {link,rail,hardware}=w
  for(const s of sides){
    const u=x+s*.216
    link(u,y+.018,z+.239,u,y+.913,z-.209,.031,steel)
    link(u,y+.018,z-.222,u,y+.481,z+.22,.032,steel)
  }
  rail(x,y+.454,z,.492,.084,.462,c)
  rail(x,y+.824,z-.203,.496,.309,.069,c).rotation.x=-.102
  link(x-.224,y+.724,z-.19,x+.224,y+.724,z-.19,.031,steel)
  w.shadows.push([x,z,.21,.22])
}
function musicDesk(w,x,z,y){
  const {rail,hardware,shaft,link,rand}=w
  const h=y+.914+.067*rand()
  shaft(x,(y+h)/2,z,.032,h-y,.032,black,hardware)
  for(let j=0;j<3;j++)link(x,y+.144,z,x+.222*sin(j*2.094),y+.015,z+.222*cos(j*2.094),.022,black)
  rail(x,h,z,.549,.38,.03,black,hardware).rotation.x=-.436
  rail(x,h-.158,z+.125,.552,.024,.121,black,hardware)
  if(rand()<.78)for(const s of sides){
    rail(x+s*.121,h,z+.028,.232,.336,.009,cream).rotation.x=-.436
    if(!w.mobile)for(let i=-2;i<=2;i++)rail(x+s*.121,h+i*.051,z+.037-i*.024,.18,.006,.008,0x5b4636).rotation.x=-.436
  }
}
function bass(w,x,y,z,t=1){
  const {rail,put,profile,hardware,shaft,link,rand}=w
  const curves=[[0,.518],[.109,.487],[.217,.396],[.221,.324],[.156,.25],[.132,.176],[.179,.103],[.253,.046],[.273,-.097],[.233,-.187],[.114,-.245],[0,-.255]]
  const body=profile('bass',[...curves,...curves.slice(1,-1).reverse().map(([u,v])=>[-u,v])],.139,.029)
  const c=rand()>.54?0xb34d19:0x752910
  put(body,x,y+.562*t,z,t,t,t,c,'wood')
  rail(x,y+1.174*t,z+.064*t,.071*t,.941*t,.069*t,0x271c18,'wood')
  shaft(x,y+.19*t,z,.021,.364*t,.021,steel,hardware)
  rail(x,y+.556*t,z+.138*t,.186*t,.047,.094,0xe1b679,'wood')
  for(const s of sides){
    rail(x+.116*t*s,y+.659*t,z+.106*t,.021,.179*t,.011,black).rotation.z=-s*.187
    link(x+s*.026*t,y+.417*t,z+.154*t,x+s*.019*t,y+1.569*t,z+.103*t,.008,cream)
    for(const h of [1.528,1.592])shaft(x+s*.061*t,y+h*t,z+.063,.043,.083,.043,black).rotation.z=H
  }
  w.bud(x,y+1.687*t,z+.061,.142,.153,.109,c,'wood')
}
function parcans(w,z,h,count){
  const {rail,link,spill,turn,shaft}=w
  const half=count*.699
  for(const s of sides){
    link(-half,h+s*.138,z,half,h+s*.138,z,.083,black)
    link(s*half*.86,h,z,s*half*.86,h+5,z,.036,black)
  }
  for(let j=0;j<count*2;j++){
    const x=-half+j*.699
    link(x,h+(j%2?-.132:.132),z,x+.699,h+(j%2?.132:-.132),z,.052,black)
    if(j%2)continue
    const u=x+.689
    rail(u,h-.279,z,.513,.398,.327,black,w.hardware)
    turn('fresnel',u,h-.573,z,[[0,0],[.188,0],[.211,.04],[.197,.112],[.214,.156],[.177,.196],[.157,.419],[0,.469]],black).rotation.x=-.53
    shaft(u,h-.575,z+.03,.296,.034,.296,cream,'glow').rotation.x=-.53
    spill(u,h-.67,z+.126,0xffbf6e,.83)
  }
}
function drape(w,x,z,b,h){
  const g=w.grid('velvet',w.mobile?42:98,12,(u,v)=>{
    const f=sin(PI*28*u+.8*v)
    return [(u-.5)*b,v*h,.121*f+.033*cos(11*u),.57+.23*f+.191*v]
  })
  const fabric=w.paint('cloth');fabric.vertexColors=true
  w.put(g,x,0,z,1,1,1,0x151624,fabric)
}
function bunting(w,z){
  for(let j=0;j<5;j++){
    const g=w.grid('stripes'+j,w.mobile?27:64,4,(u,v)=>{
      const a=PI*u,b=(j+v)/5,r=b*(1+.044*cos(51*a))
      return [r*1.503*cos(a),-r*.747*sin(a),.083*sin(39*a)*b,.731+.253*sin(39*a)]
    })
    for(let k=-5;k<=5;k++)w.put(g,k*3.02,-.032,z,1,1,1,[blue,cream,red,cream,blue][j],'cloth')
  }
}
function hill(w,night=false){
  const {T,own,custom,rail,rand,put,shape,shaft,mobile}=w
  const sky=own(new T.ShaderMaterial({depthWrite:false,side:T.BackSide,
    vertexShader:`varying vec3 ray;
      void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        float c=sin(29.*d.x+2.*cos(d.z*33.)+d.y*57.)*.016;
        vec3 col=mix(${night?'vec3(.054,.062,.131),vec3(.002,.003,.019)':'vec3(1.,.52,.214),vec3(.132,.21,.469)'},smoothstep(-.03,.51,d.y+c));
        ${night?'':'col+=vec3(.74,.338,.168)*pow(max(0.,dot(d,normalize(vec3(.52,.16,-1.)))),13.);'}
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`}))
  custom(own(new T.SphereGeometry(131,34,19)),sky,0,0,-16)
  for(let j=0;j<87;j++){
    const a=j*PI*2/87,x=72*sin(a),z=72*cos(a)-16,h=3+rand()**3*17
    rail(x,h*.5-1,z,6.421,h,6.057,night?0x151829:0x4a4a5d,'glow')
    for(let i=0;i<(mobile?3:7);i++)rail(x-Math.sign(x)*3.26,rand()*(h-1),z+(rand()-.5)*4,.083,.343,.531,i%3?0xeeb576:0x82aac2,'glow')
  }
  const foliage=own(new T.MeshStandardMaterial({roughness:.87}))
  foliage.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 leaf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nleaf=(instanceMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader='varying vec3 leaf;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 f=floor(leaf*vec3(6.,10.,6.));
      float v=fract(sin(dot(f,vec3(7.13,13.26,31.7)))*4357.);
      if(v<.23)discard;
      outgoingLight*=(.46+v*.97)*(.56+smoothstep(4.,13.,leaf.y));
      #include <opaque_fragment>`)
  }
  const canopy=shape('elm',()=>new T.IcosahedronGeometry(.5,mobile?0:1))
  for(let j=0;j<48;j++){
    const q=PI*2*j/48,x=41*sin(q),z=41*cos(q)-13
    if(night&&z<-23||!night&&z<-30&&abs(x)<23)continue
    const h=4+rand()*6
    shaft(x,h*.36,z,.553,h*.72,.561,0x49332b,'wood')
    for(let k=0;k<(mobile?6:15);k++){
      const u=x+rand()*7-3.5,v=z+rand()*7-3.5
      put(canopy,u,h+rand()*3-2,v,3+rand()*2,3+rand()*3,4.85,night?0x111224:[0x415037,0x243129,0x4f5132,0x7e733b][k%4],foliage).rotation.y=k
    }
  }
}
function section(w,x,z,y,width,depth){
  const {a,rail,hardware}=w
  const u=width/2,v=depth/2
  rail(x,y*.5,z,width,y,depth,0x302b29,'wood')
  for(const s of sides)rail(x,y-.021,z+s*v,width,.061,.072,steel,hardware)
  a.kit.floors.push({ring:[[x-u,z+v],[x+u,z+v],[x+u,z-v],[x-u,z-v]],y})
}
function ramp(w,x,z,b,h,k,d=1.989){
  const y=(h+k)*.5
  w.rail(x,y-.081,(z+b)*.5,d,.161,hypot(b-z,h-k),0x363239,'wood').rotation.x=atan2(k-h,z-b)
  for(let j=0;j<14;j++){
    const f=(j+.5)/14
    w.rail(x,h+(k-h)*f+.007,z+(b-z)*f,d,.024,.059,steel,w.hardware)
  }
  w.a.kit.floors.push({ring:[[x-d/2,z],[x+d/2,z],[x+d/2,b],[x-d/2,b]],a:[x,z],b:[x,b],y:h,y1:k})
}
function backstage(w){
  const {surface,rail,link,wire,shaft,hardware,lights,spill}=w
  for(let j=-4;j<=4;j++){
    const x=j*3.47
    rail(x,3.46,-29.61,.162,.24,4.73,0x252932,hardware)
    rail(x,3.331,-29.61,.241,.048,4.73,steel,hardware)
    rail(x,3.227,-29.6,.327,.14,1.571,black,hardware)
    for(const s of sides){
      shaft(x+s*.08,3.154,-29.6,.084,1.498,.084,0xbadfff,'glow').rotation.x=H
      spill(x+s*.09,3.091,-29.6+s*.495,0x65bcff,.9)
    }
    lights.push([x,1.39,-30.288,3.89,[.642,1.164,1.758]])
    rail(x,1.533,-27.292,.213,3.17,.163,0x392d29,hardware)
    link(x,2.439,-27.29,x,3.438,-27.987,.194,0x362b25)
    if(j%2===0){
      const u=x-.783
      rail(u,1.582,-31.703,.912,1.314,.357,0x63666b,hardware)
      rail(u,1.582,-31.495,.822,1.209,.083,0x8a8480,hardware)
      link(u+.219,1.412,-31.427,u+.219,1.663,-31.29,.068,red)
      for(let i=0;i<3;i++){
        const v=u-.24+i*.169
        shaft(v,2.769,-31.691,.051,1.16,.051,steel,hardware)
        wire('feeder',v,.938,-31.681,[[0,0,0],[0,-.47,0],[.159,-.631,0],[1.33,-.631,0]],.033,steel)
      }
    }else{
      casework(w,x+.18,-31.147,1.39,.931,1.006,black)
      rail(x+.18,.826,-30.624,1.316,.094,.017,0x2958a1)
    }
    if(abs(j)>2)continue
    const c=x+1.471
    for(let k=0;k<4;k++)wire('reel',c,1.829,-27.282-k*.047,Array.from({length:24},(_,i)=>[.31*cos(i*PI*2/23),.401*sin(i*PI*2/23),0]),.033,black)
    wire('plug',c+.27,1.79,-27.477,[[0,0,0],[.012,-.41,0],[.112,-.726,-.07]],.027,black)
    shaft(c+.383,1.008,-27.55,.113,.173,.11,red,hardware)
    rail(x+.307,.289,-27.742,.386,.352,.123,black,hardware).rotation.x=.31
    rail(x+.307,.299,-27.814,.312,.251,.025,0xffca70,'glow').rotation.x=.31
    spill(x+.307,.331,-27.943,0xff942d,1.65)
    lights.push([x+.307,.313,-27.8,1.863,[5.63,1.962,.461]])
  }
  for(const z of [-31.313,-31.829])rail(0,2.938,z,34,.124,.079,steel,hardware)
  for(let i=-29;i<=29;i++)rail(i*.568,2.893,-31.571,.047,.061,.537,steel,hardware)
  surface('brick',0x435268,0,1.969,-31.954,34,4.01,0,4.323,[.604,.656,.728])
  const lining=surface('wood',0xb16a37,0,1.923,-27.176,20.09,3.889,PI,3.42,[1.23,.973,.817])
  const {position,uv}=lining.geometry.attributes
  for(let i=0;i<uv.count;i++){
    const x=position.getX(i),y=position.getY(i)
    uv.setXY(i,(x+y)*.173,(y-abs(x%3.47-1.735))*.204)
  }
  for(const h of [.22,1.35,2.37])rail(0,h,-27.243,19.98,.107,.102,0x382922,hardware)
  for(const s of sides){
    rail(16.764*s,1.93,-29.593,.123,3.77,4.641,0x38445b,hardware)
    for(let j=0;j<4;j++){
      rail(16.653*s,1.939,-31.23+j*1.078,.127,3.572,.129,0x4c4135,hardware)
      rail(16.715*s,1.668,-30.706+j*.751,.075,2.689,.681,0x6a4431,'wood')
    }
    shaft(16.542*s,2.419,-29.595,.276,.461,.276,0xffc071,'glow')
    spill(16.231*s,2.419,-29.595,0xff9c31,2.07)
    lights.push([15.373*s,1.339,-29.585,4.439,[3.9,1.326,.213]])
  }
  surface('road',0x615e5e,0,.011,-29.545,33.997,4.875,'floor',3.917,[.55,.526,.57])
}
export function shell(m,a){
  const w=theatre(m,a),{rail,hardware,shaft,link,lights,spill,obstacle,surface,rand,wire,turn,mobile}=w
  hill(w);hardwood(w)
  const seats=a.seats=[]
  for(let j=0;j<3;j++){
    const z=-19.039-j*2.276,y=.183*(j+1),b=8.3-j*.78
    section(w,0,z,y,b*2,2.276)
    for(let i=-6+j;i<=6-j;i++){
      const x=i*1.244
      folding(w,x,z,y)
      musicDesk(w,x-.235,z+.693,y)
      if((i+j)%2===0)seats.push([x,z,y])
      if(j===0&&abs(i)===4||j===1&&i===1)bass(w,x+.134,y,z+.378,.908)
    }
  }
  for(const s of sides){
    for(let j=0;j<4;j++){
      const x=s*(2.492+j*1.386),z=-16.698+j*.51
      folding(w,x,z);musicDesk(w,x-s*.311,z+.588,0)
      if(j%2===0)bass(w,x+s*.226,0,z+.416)
      if(j===0)seats.unshift([x,z,0])
    }
    for(const z of [-6.846,-12.348]){
      casework(w,s*(z<-10?6.974:5.401),z,2.007,1.032,1.342)
      casework(w,s*(z<-10?8.774:7.091),z-.323,1.334,.737,1.276,0x382a2e)
    }
    const x=s*12.743
    ramp(w,x,-8.387,-12.796,0,1.22)
    section(w,x,-16.347,1.22,1.989,7.102)
    ramp(w,x,-19.898,-24.32,1.22,0)
    for(let i=0;i<6;i++)shaft(x-s*.967,1.043,-12.817-i*1.41,.054,2.086,.054,black,hardware)
    link(x-s*.967,2.086,-12.821,x-s*.967,2.086,-19.889,.079,steel)
    a.wall([x-s*.967,-12.82],[x-s*.967,-19.893],2.068)
    for(const z of [-7.69,-15.94]){
      const u=s*11.04
      for(const j of sides)link(u+j*.307,0,z,u+j*.307,7.45,z,.087,black)
      for(let j=0;j<12;j++)link(u+(j%2?.31:-.31),j*.617,z,u+(j%2?-.31:.31),(j+1)*.617,z,.049,steel)
      obstacle(u,z,.687,.345,7.46)
      for(let j=0;j<3;j++){
        const y=4.68+j*.741
        shaft(u,y,z+.204,.482,.434,.482,black,hardware).rotation.x=H
        shaft(u,y,z+.437,.371,.046,.371,0xffca83,'glow').rotation.x=H
        spill(u,y,z+.489,0xff9747,.935)
      }
    }
    drape(w,s*14.879,-10.546,2.43,5.848)
    a.wall([s*13.715,-10.546],[s*16.064,-10.546],5.849)
    for(const v of [-26.46,-28.7]){
      casework(w,s*14.973,v,1.362,1.341,1.319,blue)
      if(v===-28.7)casework(w,s*6.198,-27.941,1.81,1.159,1.109)
    }
    for(let i=0;i<5;i++){
      const v=-23.254-i*1.883
      rail(s*15.502,3.31,v,1.137,.076,.124,0x92e6ff,'glow')
      lights.push([s*14.81,1.94,v,4.139,[.119,1.07,3.36]])
      spill(s*15.502,3.186,v,0x22b7ff,1.014)
    }
    for(let j=0;j<4;j++)wire('stage-loop',s*8.92+j*.02,.037+j*.027,-8.471,Array.from({length:24},(_,i)=>[.502*cos(i*PI*2/23),0,.407*sin(i*PI*2/23)]),.026)
    for(let j=0;j<3;j++){
      const x=s*(8.023+j*.764),z=-18.677+j*.394
      turn('kettle',x,.226,z,[[0,0],[.14,.042],[.312,.186],[.392,.469],[.406,.517],[.381,.557],[0,.56]],0xb76831,'gold')
      shaft(x,.803,z,.788,.029,.788,cream)
      for(const k of sides)link(x+k*.276,.561,z,x+k*.334,0,z,.049,steel)
    }
    lights.push([s*4,.399,-14.72,4.908,[1.142,.622,.259]])
    lights.push([s*9,.722,-19.51,5.602,[2.92,1.152,.379]])
    rail(s*16.967,2.13,-19.5,.246,4.266,24.91,0x26272c)
    rail(s*13.53,3.574,-27.518,6.822,.187,9.118,0x25262b)
    for(const j of [-1,1]){
      const u=s*(13.51+j*3.129)
      rail(u,1.74,-23.154,.242,3.46,.254,0x252631,hardware)
      link(u,2.736,-23.154,u-s*j*.762,3.464,-23.154,.126,steel)
    }
    rail(13.51*s,3.341,-23.154,6.686,.309,.33,0x292730,hardware)
    rail(13.51*s,3.081,-23.154,1.636,.071,.136,0xb8e5ff,'glow')
    drape(w,s*15.619,-23.214,1.864,3.42)
  }
  a.wall([-9.902,-27.07],[9.902,-27.07],10.1)
  backstage(w)
  rail(0,3.79,-29.608,33.974,.237,4.74,0x27252c)
  parcans(w,-11.537,9.315,5);parcans(w,-17.945,8.009,4);parcans(w,-22.15,7.34,3)
  rail(0,.119,-15.581,1.893,.238,1.629,0x31282a,'wood')
  for(const s of sides)link(s*.826,.191,-14.93,s*.826,1.273,-14.93,.05,gold)
  link(-.826,1.273,-14.93,.826,1.273,-14.93,.05,gold)
  surface('eggshell',0x736461,0,.026,-9.276,1.73,10.786,'floor',1.411,[.78,.77,.78])
  for(const s of sides)rail(s*.835,.024,-9.276,.035,.014,10.767,cream)
  lights.push([0,.477,-15.459,5.418,[1.474,.837,.393]])
  surface('parquet',0x9d6943,0,0,-16,34,32,'floor',3.736,[.69,.59,.509])
  bunting(w,-.044)
  rail(0,-.55,-.076,34,1.08,.137,black)
  audience(w,2.171,1,12)
  w.finish()
}
function audience(w,z,dir,n,edge=0,seated=false){
  const {rand,rail,put,shape,mobile,turned}=w
  const melon=shape('crowd',()=>new w.T.IcosahedronGeometry(.5,0))
  const body=turned('crowd-shirt',[[0,0],[.22,.03],[.264,.561],[.186,.683],[0,.708]],8)
  const colors=[0x792728,0x212c44,0xc4ad8d,0x945145,0x5f6e6a,0x41374c,0xb4b1bd]
  for(let i=0;i<n;i++){
    const count=mobile?24:42
    for(let j=0;j<count;j++){
      const x=(j/count-.5)*43+rand()*.47,v=z+dir*(i*.989+rand()*.42)
      if(abs(x)<edge||rand()<.114)continue
      const h=.814+rand()*.237,y=(edge?.583:seated?.041:-.46)+.004*i
      put(body,x,y,v,h,h,h,colors[(i*4+j)%7])
      if(edge)put(melon,x,y-.299,v,.424,.855,.357,0x222333)
      if(edge&&(i+j)%4===0)put(melon,x+.231,y+.771,v,.128,.844,.141,0xc78b69).rotation.z=-.49
      put(melon,x,y+.811*h,v,.279*h,.364*h,.303*h,[0x94492c,0xc78b69,0xebb58d,0x673c30][(j*7+i)%4])
      put(melon,x,y+.932*h,v+.035*dir,.308*h,.227*h,.318*h,j%6?0x29232a:red)
      if((i+j)%11===0)rail(x+.169,y+1.126,v,.074,.133,.055,0xffffbc,'glow')
    }
  }
}
function blanket(w,x,z,b,d,c){
  const {put,grid,paint}=w
  const fabric=paint('cloth');fabric.vertexColors=true
  const shape=grid('woven',16,14,(u,v)=>[u-.5,.022+.011*sin(9*u+5*v)+.017*cos(v*17+u)*abs(2*u-1),v-.5,.79+.142*sin(u*PI*16)*sin(v*PI*14)])
  put(shape,x,0,z,b,1,d,c,fabric)
  for(const s of sides)w.rail(x+s*b*.441,.062,z,.041,.012,d,cream)
}
function thermos(w,x,z,c){
  w.turn('cooler',x,.053,z,[[0,0],[.119,0],[.141,.027],[.141,.33],[.112,.377],[.097,.379],[0,.393]],c)
  w.shaft(x,.446,z,.208,.081,.208,steel,w.hardware)
}
export function lawn(m,a){
  const w=theatre(m,a),{rail,rand,shaft,link}=w
  hill(w)
  const start=m.stage===0,after=m.stage===3
  for(let j=0;j<7;j++)for(let i=0;i<6;i++){
    const x=(i-2.5)*4.074+.373*sin(j*2.4+i),z=-4.1-j*4.435+.51*cos(i*2+j)
    if(start&&j<3&&abs(x)<9||after&&j<4&&abs(x)<10)continue
    blanket(w,x,z,3.413,2.449,[0xad4440,0x242e56,0xe0bf88,0x3b644f][(i+j*3)%4])
    thermos(w,x+.953,z+.603,i%2?red:blue)
    rail(x+1.207,.311,z-.697,.729,.493,.597,0xd59a54,'wood')
    rail(x+1.207,.59,z-.697,.782,.074,.654,cream,'wood')
    w.wheel(x+1.207,.662,z-.697,.452,0x7b5029)
    w.obstacle(x+1.207,z-.697,.743,.599,.624)
  }
  if(start){
    for(let i=0;i<13;i++)folding(w,i?-7.61+1.163*i:-1.469,i?-12.194:-4.323)
    for(let j=0;j<40;j++){
      const x=4.211+j%8*.558,z=-7.52-Math.floor(j/8)*.443
      w.bud(x,.215,z,.46,.398,.257,j%2?0x6d3528:0x353348)
      w.wheel(x,.368,z,.178,gold)
    }
  }
  audience(w,-33.98,-1,5,0,true)
  audience(w,-3,-1,31,12.41)
  for(const s of sides){
    for(let j=0;j<8;j++){
      const z=-1.217-j*4.234,x=12.71*s
      shaft(x,1.716,z,.073,3.482,.075,steel,w.hardware)
      link(x,3.427,z,x,3.427,z-4.239,.039,black)
      for(let k=0;k<10;k++){
        const v=z-.421*k
        w.put(w.profile('pennant',[[-.188,0],[.183,0],[0,-.454]],.012,.002),x,3.431,v,1,1,1,[red,cream,blue][k%3]).rotation.y=H
      }
    }
  }
  hardwood(w,true)
  rail(0,2.241,-58.456,27.869,4.482,1.82,0x483229,'wood')
  rail(0,.77,-48.5,33.41,1.54,20.25,0x43342e,'wood')
  for(let j=-10;j<=9;j++){
    const x=1.62*j,y=3.26+12.27*Math.sqrt(1-(x/16.65)**2)
    w.link(x,y,-41,x+1.62,3.26+12.27*Math.sqrt(1-((x+1.62)/16.65)**2),-41,.51,0x877960)
    if(j%2===0)w.spill(x,y-.398,-40.967,0xffc675,1.84)
    folding(w,x,-44,1.54)
    musicDesk(w,x-.22,-43.56,1.54)
  }
  for(const s of sides){
    rail(s*15.45,2.339,-49.751,3.34,3.641,19.03,0x392c29)
    for(let i=0;i<4;i++)rail(s*12.6,2.18+i*1.071,-40.037,1.48,.951,.949,black)
  }
  parcans(w,-45,9,5)
  parcans(w,-50,7.7,4)
  for(let j=0;j<460;j++){
    const x=rand()*29-14.5,z=-rand()*34
    if(abs(x)>10)w.bud(x,.052,z,.294,.192,.264,0x425320)
  }
  const ground=w.surface('eggshell',0x667446,0,0,-17,85,85,'floor',3.326,[1.21,1.04,.679])
  const coat=ground.material.onBeforeCompile
  ground.material.customProgramCacheKey=()=>'esplanade'
  ground.material.onBeforeCompile=s=>{
    coat(s)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 v=floor(vMapUv*vec2(313.,166.));
      float strand=fract(sin(dot(v,vec2(33.36,71.81)))*6593.51);
      outgoingLight*=.72+strand*.51;
      #include <opaque_fragment>`)
  }
  const grass=ground.geometry.attributes.color,pos=ground.geometry.attributes.position
  for(let i=0;i<grass.count;i++){
    const x=pos.getX(i),z=pos.getY(i)
    const v=.69+.22*rand()+.104*sin(.72*x+z*.32)+.17*sin(z*.91+.15*x)
    grass.setXYZ(i,grass.getX(i)*v,grass.getY(i)*v,grass.getZ(i)*v)
  }
  w.finish()
}
function gun(w,x,z){
  const {a,rail,shaft,hardware,link,wheel,turn}=w,p=a.cluster(x,0,z)
  for(const s of sides){
    wheel(s*.681,.681,0,1.35,0x5e3921,p).rotation.y=H
    wheel(s*.681,.681,0,1.413,black,p).rotation.y=H
    shaft(s*.668,.681,0,.271,.275,.271,0xb17c43,hardware,p).rotation.z=H
    for(let i=0;i<12;i++)link(s*.685,.681,0,s*.685,.681+.602*cos(i*PI/6),.602*sin(i*PI/6),.062,0x75451f,p)
    rail(s*.361,.539,.615,.213,.337,2.577,0x59422b,'wood',p).rotation.x=.378
    rail(s*.331,.812,-.209,.156,.437,1.422,0x754726,'wood',p)
  }
  shaft(0,.681,0,.158,1.536,.152,steel,hardware,p).rotation.z=H
  turn('barrel',0,1.237,-.55,[[0,-1.343],[.109,-1.319],[.098,-1.172],[.293,-1.062],[.343,-.912],[.356,-.866],[.341,-.794],[.329,-.764],[.278,.269],[.313,.298],[.312,.341],[.256,.361],[.213,1.216],[.277,1.361],[.269,1.468],[.155,1.472],[.154,.927],[0,.922]],0x433c31,hardware,p,28).rotation.x=-1.268
  const fire=a.cluster(x,1.676,z-1.941)
  for(let j=0;j<9;j++)w.bud(sin(j*2.4)*j*.087,.041*j,-j*.141,.66,.531,.931,j%2?0xffe394:0xffaf29,'glow',fire)
  fire.visible=false
  return {p,fire}
}
function charles(w){
  const {T,own,custom}=w
  const water=own(new T.ShaderMaterial({uniforms:{clock:w.a.clock,glare:w.a.glare,impact:w.a.impact},vertexShader:`varying vec2 ripple;
    void main(){ripple=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 ripple;uniform float clock,glare,impact;
    void main(){
      vec2 p=ripple;
      float wave=sin(p.y*17.+sin(p.x*2.4+clock)*1.77+clock*1.69)+sin(p.y*6.456-clock+sin(p.x*2.717));
      wave+=.38*sin(p.y*67.+sin(p.x*16.+clock)*3.+clock*3.);
      float v=pow(max(0.,wave*.46),3.);
      vec3 col=vec3(.009,.019,.049)*(1.+wave*.21+glare*.473);
      float u=abs(mod(p.x+.718*wave+p.y*.159+7.5,15.)-7.5);
      col+=mix(vec3(1.,.288,.058),vec3(.164,.447,1.),.5+.5*sin(.32*p.x))*(.027+v)*exp(-u*.49)*(1.+glare*2.);
      float reflection=exp(-abs(p.x+wave*.7-1.3)*.72);
      col+=vec3(2.9,.71,.091)*impact*reflection*(.08+v);
      col+=vec3(.32,.43,.59)*smoothstep(.71,1.21,wave*.5)*.24;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`}))
  custom(own(new T.PlaneGeometry(168,142).rotateX(-H)),water,0,-.089,-51)
}
export function shore(m,a){
  const w=theatre(m,a),{rail,shaft,link,rand}=w
  const run=m.stage===4,book=m.stage===6,z=run?-38.685:book?-9.113:-2.94
  hill(w,true);salute(w,m);charles(w)
  if(m.stage===5)riverMist(w)
  w.surface('road',book?0x465330:0x635c55,0,0,z*.5,51,-z,'floor',4.82,[.48,.428,.52])
  rail(0,-.311,z,51,.613,.37,0x574134,'wood')
  for(let j=-9;j<=9;j++){
    const x=j*2.39
    if(abs(x)<1.01)continue
    shaft(x,.32,z,.214,.971,.216,0x604633,'wood')
    shaft(x,.811,z,.241,.09,.244,steel,w.hardware)
    if(j!==-1)w.wire('rope',x,.741,z,[[0,0,0],[1.18,-.392,0],[2.39,0,0]],.038,0xbc976e)
  }
  if(run){
    a.guns=Array.from({length:4},(_,i)=>gun(w,(i-3)*3.497,-36))
    for(const s of sides)for(let j=0;j<5;j++){
      const b=-5.867-j*5.759
      casework(w,s*(3.816+(j%2)*2.751),b,2.614,1.071,1.718,0x2d332b)
      const u=s*10.617
      shaft(u,2.447,b,.113,4.895,.116,black,w.hardware)
      w.turn('post-cap',u,4.83,b,[[0,0],[.287,.058],[.301,.107],[.106,.319],[0,.324]],black)
      w.spill(u,4.738,b,0xffb845,1.752)
    }
    ramp(w,8.32,-7.328,-11.931,0,1.163)
    section(w,8.32,-17.891,1.163,2,11.92)
    ramp(w,8.32,-23.851,-28.426,1.163,0)
    audience(w,-1.6,-1,34,11.991)
  }else if(book){
    blanket(w,0,-4,3.863,2.589,0x973939)
    thermos(w,1.319,-4.281,blue)
    for(let i=0;i<4;i++)folding(w,-5+i*3.44,-7.051)
    audience(w,-.51,-1,7,6.51)
  }
  w.finish()
}
export function helicopter(m,a,x,y,z){
  const w=theatre(m,a),{shaft,rail,bud,grid,put,link,turn,wheel,hardware}=w
  const h=a.cluster(x,y,z),tail=a.cluster(0,0,0),rotor=a.cluster(0,1.576,0)
  h.add(tail,rotor)
  const fuselage=grid('airframe',32,18,(u,v)=>{
    const q=PI*2*u,f=sin(v*PI)**.52*(1.1-.41*v)
    return [v*5.32-2.71,f*1.423*sin(q)+v*.34-.244,f*1.374*cos(q)]
  })
  const paint=w.own(new w.T.MeshStandardMaterial({roughness:.317,metalness:.53,side:w.T.DoubleSide}))
  put(fuselage,0,0,0,1,1,1,0x293342,paint,h)
  for(const s of sides){
    const glass=grid('windshield'+s,16,12,(u,v)=>{
      const q=.076+v*1.294,t=.037+.313*u,f=sin(t*PI)**.52*(1.1-.41*t)
      return [t*5.32-2.764,f*1.467*sin(q)+t*.34-.239,s*f*1.41*cos(q)]
    })
    put(glass,0,0,0,1,1,1,0x7197a9,paint,h)
    rail(.294,.017,1.199*s,1.423,1.825,.144,0x12161c,hardware,h)
    rail(.341,-.911,1.263*s,1.692,.104,.418,steel,hardware,h)
    rail(1.256,.241,s*1.107,.568,.748,.067,0x506470,hardware,h)
    link(-2,-1.601,.998*s,1.961,-1.601,.998*s,.109,black,h)
    link(-2,-1.601,.998*s,-2.359,-1.381,.998*s,.107,black,h)
    for(const k of sides)link(k,-1.028,s*.579,k,-1.601,s*.998,.136,black,h)
    rail(0,0,0,11.52,.052,.149,black,hardware,rotor).rotation.y=s*.783
    bud(.476,.928,.449*s,2.77,.781,.861,0x333639,hardware,h)
  }
  shaft(0,1.417,0,.237,.716,.237,steel,hardware,h)
  turn('boom',2.076,.174,0,[[0,-.289],[.422,-.177],[.469,0],[.161,4.714],[0,4.743]],0x373e43,hardware,tail).rotation.z=-1.408
  rail(6.528,1.342,0,.482,1.942,.167,black,hardware,tail).rotation.z=-.342
  wheel(6.406,1.276,.133,1.063,steel,tail)
  for(const q of sides)rail(6.406,1.276,.134,.948,.058,.072,black,hardware,tail).rotation.z=q*.782
  bud(6.85,2.276,0,.131,.166,.131,0xff3321,'glow',tail)
  shaft(-2.174,-.787,0,.423,.34,.423,0xfff3bd,'glow',h).rotation.x=-.75
  m.own({free:m.each(dt=>rotor.rotation.y+=dt*18.7)})
  w.finish()
  const snap=()=>{
    a.group.attach(tail)
    const pivot=a.cluster(x+2.109,y+.19,z)
    pivot.attach(tail)
    return pivot
  }
  return {h,snap}
}
export function umbrella(m,a,x,y,z){
  const w=theatre(m,a),p=a.cluster(x,y,z)
  w.wire('handle',0,0,0,[[.097,1.117,0],[.068,1.036,0],[0,1.097,0],[0,1.471,0],[0,2.362,0]],.018,0x5e3821,p)
  const g=w.grid('canopy',48,8,(u,v)=>{
    const q=u*PI*2,r=.02+v*1.08
    return [r*sin(q),-.494*v*v+.079*v*cos(q*8),r*cos(q),.76+.135*cos(q*8)]
  })
  const canopy=a.cluster(0,2.343,0);p.add(canopy)
  const silk=w.paint('cloth');silk.vertexColors=true
  w.put(g,0,0,0,1,1,1,0xbe3035,silk,canopy)
  for(let i=0;i<8;i++){
    const q=PI*i/4
    w.wire('rib'+i,0,0,0,[[0,0,0],[.52*sin(q),-.101,.52*cos(q)],[1.12*sin(q),-.427,1.12*cos(q)]],.013,gold,canopy)
  }
  w.finish()
  return {p,canopy}
}
export function rescue(m,a){
  const w=theatre(m,a),{rail,bud,link,wire,shaft,put,grid,turn,hardware,own,T,rand}=w
  const boat=a.cluster(13,0,-13)
  for(const s of sides){
    const g=grid('swan'+s,33,7,(u,v)=>[(u-.5)*(5.83+.94*v),-.26+.996*v,s*(.681+.75*v)*sin(PI*u)**.47])
    put(g,0,0,0,1,1,1,cream,w.paint('cloth'),boat)
    const rim=Array.from({length:25},(_,i)=>[(i/24-.5)*6.77,.747,s*1.451*sin(PI*i/24)**.47])
    wire('rim'+s,0,0,0,rim,.068,red,boat)
    for(let j=-2;j<=2;j++)link(j,.702,s*1.252,j,1.114,s*1.252,.043,steel,boat)
    link(-2,1.099,s*1.252,2,1.099,s*1.252,.049,steel,boat)
    for(let i=0;i<6;i++)bud(-2.293+.148*i,.758+.079*i,s*.702,.941,.221,.427,cream,'stone',boat).rotation.z=.249
    bud(-3.118,2.583,s*.239,.107,.083,.036,black,'stone',boat)
    for(let i=0;i<6;i++)rail(0,.83,s*(.292+i*.114),4.041,.108,.103,0xa26031,'wood',boat)
  }
  rail(0,.391,0,5.642,.115,2.086,0xb98057,'wood',boat)
  wire('neck',0,0,0,[[-2.56,.551,0],[-2.379,1.496,0],[-2.529,2.277,0],[-3.032,2.586,0]],.247,cream,boat)
  bud(-3.014,2.541,0,.828,.568,.537,cream,'stone',boat)
  bud(-3.494,2.446,0,.603,.217,.347,0xf4a535,'stone',boat)
  const cup=a.cluster(.243,.978,.019)
  boat.add(cup);cup.scale.setScalar(.663)
  rail(0,0,0,.311,.114,.282,0x422a19,'wood',cup)
  turn('trophy',0,.056,0,[[0,0],[.166,0],[.064,.131],[.056,.191],[.173,.261],[.237,.51],[.219,.523],[.197,.461],[.12,.293],[0,.298]],0xe5a93a,hardware,cup)
  for(const s of sides)w.wheel(.216*s,.407,0,.236,0xc78831,cup)
  const spray=own(new T.InstancedMesh(own(new T.IcosahedronGeometry(1,0)),own(new T.MeshBasicMaterial({color:0xabdcf7})),w.mobile?96:252))
  a.group.add(spray);spray.visible=false;spray.frustumCulled=false
  const o=new T.Object3D(),cloud=Array.from({length:spray.count},()=>[rand()*6.28,rand(),rand()])
  const ripples=[0,1].map(i=>{
    const g=a.cluster(i?1:-4,-.027,i?-15:-16)
    for(let j=0;j<3;j++)put(w.shape('foam',()=>new T.TorusGeometry(.48,.005,4,56)),0,-.021*j,0,1-.129*j,1-.129*j,1,0x9cc4dc,'glow',g).rotation.x=H
    g.visible=false
    return g
  })
  a.clearWake=()=>{spray.visible=false;for(const g of ripples)g.visible=false}
  a.splash=(i,v)=>{
    const g=ripples[i]
    g.visible=true;g.scale.set(v*7+.215,.187,v*7+.215)
    spray.visible=true
    cloud.forEach(([q,u,b],j)=>{
      const x=4*v*u*(i?.643:1.56)
      o.position.set(g.position.x+x*sin(q),sin(v*PI)*(i?1.94:4.934)*b-.06,g.position.z+x*cos(q))
      o.scale.set(.052,.238,.065).multiplyScalar((1-v)*1.681*(i?.72:1.43))
      o.rotation.z=q*.761;o.updateMatrix();spray.setMatrixAt(j,o.matrix)
    })
    spray.instanceMatrix.needsUpdate=true
  }
  w.finish()
  return boat
}
