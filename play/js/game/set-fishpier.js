import {workshop} from './set-workshop.js'

const {sin,cos,PI,abs,min,max,atan2,hypot}=Math,H=PI/2,sides=[-1,1]
const iron=0x41535c,steel=0xa7b2ae,tar=0x131f29,cream=0xded9bb,rust=0x9e422a,blue=0x215583,orange=0xd86020,teal=0x246466,amber=0xffb247,ice=0xbdedfe

function dockKit(m,a){
  const w=workshop(m,a,{daylight:false}),{T,own,rail,shaft,mobile}=w
  const enamel=w.metal=own(new T.MeshStandardMaterial({roughness:.42,metalness:.29,side:T.DoubleSide}))
  enamel.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 dock;varying vec3 partUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndock=(instanceMatrix*vec4(position,1.)).xyz;partUV=position;')
    s.fragmentShader='varying vec3 dock;varying vec3 partUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=reflect(-normalize(vViewPosition),normal);
      vec3 p=dock;
      float pits=fract(sin(dot(floor(p*91.),vec3(4.21,5.67,11.19)))*481.32);
      float bloom=sin(p.z*6.+sin(p.x*9.))*sin(p.y*12.+p.z*11.+sin(p.z*3.));
      float flake=smoothstep(1.31,1.72,pits+.63*bloom+.33*cos(p.y*39.));
      float glint=exp(-abs(r.y-.41)*41.)+exp(-abs(r.x+.57)*49.);
      float ao=.32+.52*smoothstep(0.,1.65,p.y);
      vec3 rim=mix(vec3(.07,.24,.33),vec3(.71,.34,.11),smoothstep(-.71,.41,r.x));
      outgoingLight=mix(outgoingLight*ao*(.74+.21*pits+.09*bloom)+rim*(.048+.42*glint+.08*max(r.y,0.)),vec3(.15,.048,.018)*pits,flake);
      #include <opaque_fragment>`)
  }
  w.beam=(x,y,z,u,v,b,c=steel,p=a.group)=>{
    const d=hypot(u-x,v-y)
    return rail((x+u)*.5,(y+v)*.5,z,d,b,b,c,enamel,p).rotation.z=atan2(v-y,u-x)
  }
  w.cable=(id,pts,r,c,parent=a.group,n=16)=>w.put(w.tube(id,pts,r,n),0,0,0,1,1,1,c,enamel,parent)
  const tyre=w.shape('ring',()=>new T.TorusGeometry(.445,.055,mobile?4:7,mobile?12:26))
  w.ring=(x,y,z,b,c,parent)=>w.put(tyre,x,y,z,b,b,b,c,enamel,parent)
  w.pipe=(x,y,z,r,d,c=iron)=>shaft(x,y,z,r,d,r,c,enamel).rotation.x=H
  return w
}
function pavement(w,hold){
  const {surface,T,own,rand,mobile,a}=w
  const mat=surface('road',hold?0x393837:0x676d70,0,0,-a.d/2,2*a.W,a.d,'floor',3.1,[.45,.58,.7]).material
  const prev=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>hold?'hold-deck':'auction-slab'
  mat.onBeforeCompile=s=>{
    prev(s)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 d=floorPos.xy;
      float fleck=fract(sin(dot(floor(d*141.),vec2(12.98,7.17)))*8359.);
      vec2 wash=d+ray.xy*2.4/max(.22,-ray.z)+grain*.38+.043*(fleck-.5);
      float pools=.73+.17*sin(6.*d.y+sin(4.*d.x))+.1*sin(18.*d.x+sin(d.y*17.));
      vec2 seam=abs(fract(d*vec2(.3333,.25))-.5);
      float cut=smoothstep(.493,.499,max(seam.x,seam.y));
      outgoingLight=outgoingLight*(.36+.073*fleck)*(1.-cut*.72);
      float lampX=${hold?'abs(wash.x-.6)':'abs(abs(wash.x)-4.62)'};
      float lampY=abs(mod(wash.y+1.8,4.)-2.);
      vec3 wet=vec3(2.85,1.12,.22)*exp(-lampX*lampX*3.2-lampY*lampY*.79);
      wet+=vec3(.28,1.12,1.36)*exp(-abs(wash.x+${hold?'1.62':'1.95'})*1.87);
      wet+=vec3(.16,.37,.61)*exp(-abs(wash.x+6.4)*.93);
      outgoingLight+=wet*(.11+rim)*pools*(.43+.32*fleck);
      ${hold?`vec2 grid=abs(fract(d*vec2(16.,8.))-.5);
      float wire=smoothstep(.334,.435,max(grid.x,grid.y));
      outgoingLight*=mix(.19+.79*wire,1.,smoothstep(3.,10.,length(d-eyeLocal.xy)));
      outgoingLight+=wire*.017;`:`float line=(1.-smoothstep(.052,.068,abs(abs(d.x)-2.42)))*smoothstep(.08,.29,fleck);
      outgoingLight=mix(outgoingLight,vec3(.73,.38,.041)*pools,line*.83);`}
      #include <opaque_fragment>`)
  }
}
function lamp(w,x,y,z,caged=false){
  const {shaft,turned,put,bud,spill,metal,lights,ring}=w
  shaft(x,y+.68,z,.036,1.36,.036,tar,metal)
  const cap=turned('cap',[[0,.43],[.071,.43],[.101,.38],[.105,.29],[.229,.22],[.371,.088],[.392,.023],[.393,0],[.36,.008],[.153,.174],[0,.174]],20)
  put(cap,x,y,z,caged?.58:1,caged?.49:1,caged?.58:1,rust,metal)
  shaft(x,y-.012,z,caged?.31:.687,.027,caged?.31:.687,amber,'glow')
  bud(x,y-.087,z,.182,caged?.36:.203,.182,0xffec99,'glow')
  if(caged){
    for(const j of sides)for(const k of sides)shaft(x+j*.093,y-.14,z+k*.093,.015,.314,.015,tar,metal)
    for(let i=0;i<3;i++)ring(x,y-.023-.136*i,z,.289,iron).rotation.x=H
  }
  spill(x,y-.161,z,0xff9628,caged?1.12:1.72)
  lights.push([x,y-.77,z,caged?3.38:4.82,[3.4,1.37,.33]])
}
function tote(w,x,y,z,c,b=1.04,count=1){
  const {rail,metal,rand,mobile}=w
  const pitch=b*.44
  for(let i=0;i<count;i++){
    const v=y+pitch*i,u=x+b*(rand()-.5)*.043,k=z+b*(rand()-.5)*.046
    const tint=new w.T.Color(c).multiplyScalar(.73+rand()*.43)
    rail(u,v+.039*b,k,b,.071*b,b*.74,tint,metal)
    for(const j of sides){
      rail(u,v+.234*b,k+j*.343*b,b,.355*b,.05*b,tint,metal)
      rail(u+j*.471*b,v+.234*b,k,.054*b,.369*b,.72*b,tint,metal)
      for(const h of [.076,.394]){
        rail(u,v+h*b,k+.371*b*j,1.027*b,.06*b,.047*b,tint,metal)
        rail(u+.489*b*j,v+h*b,k,.052*b,.06*b,.743*b,tint,metal)
      }
      for(let t=-2;t<=2;t++)rail(u+t*.231*b,v+.231*b,k+.368*b*j,.031*b,.351*b,.049*b,tint,metal)
      rail(u+j*.506*b,v+.308*b,k,.009*b,.075*b,.283*b,tar)
      if(!mobile)for(let t=-5;t<=5;t++)rail(u+t*.082*b,v+.24*b,k+.369*b*j,.036*b,.149*b,.009*b,tar)
    }
  }
}
function pallet(w,x,y,z,b=1.48){
  const {rail}=w
  for(let j=-1;j<=1;j++)rail(x+j*b*.402,y+.089,z,.113,.151,b*.86,0x855337,'wood')
  for(let i=-3;i<=3;i++)rail(x,y+.196,z+i*b*.116,b,.067,b*.103,i%2?0xb57d4b:0x906338,'wood')
}
function fish(w,x,y,z,n){
  const {bud,rand,mobile,metal,put,profile}=w
  const fin=profile('tail',[[-.24,0],[.24,.19],[.12,0],[.24,-.19]],.043,.009)
  for(let i=0;i<n;i++){
    const u=x+(rand()-.5)*.49,v=z+(i-(n-1)/2)*.352,q=(rand()-.5)*.44,c=[0x567580,0x426368,0x94a4a9][i%3]
    bud(u,y,v,.849,.18,.232,c,metal).rotation.y=q
    bud(u,y+.014,v,.774,.118,.241,0xc1c1a3,metal).rotation.y=q
    bud(u,y+.063,v,.726,.132,.197,c,metal).rotation.y=q
    put(fin,u+.433*cos(q),y,v-.433*sin(q),.55,.63,.91,iron,metal).rotation.y=q
    bud(u-.296*cos(q),y+.067,v+.298*sin(q)+.066,.043,.043,.043,tar)
    for(let j=0;j<(mobile?4:12);j++)bud(x+(rand()-.5)*1.39,y-.06+rand()*.079,v+(rand()-.5)*.33,.08+rand()*.135,.167,.119,j%2?ice:0xe9ece6).rotation.z=rand()*PI
  }
}
function harbor(w,m){
  const {own,T,custom,rail,shaft,rand,mobile,beam,a}=w
  const clock={value:0},flash=w.flash={value:0}
  m.own({free:m.each(dt=>clock.value+=dt)})
  const sky=own(new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`varying float h;
    void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float h;
    void main(){
      gl_FragColor=vec4(mix(vec3(.042,.093,.173),vec3(.001,.004,.021),smoothstep(-.085,.46,h)),1.);
      #include <colorspace_fragment>
    }`}))
  custom(own(new T.SphereGeometry(104,24,15)),sky,0,0,-11)
  const sea=own(new T.ShaderMaterial({uniforms:{clock,flash},vertexShader:`varying vec3 sea;
    void main(){sea=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock;uniform float flash;varying vec3 sea;
    void main(){
      vec2 p=sea.xz;
      float a=sin(p.y*12.+clock*2.+sin(p.x*3.6+p.y*7.))+sin(p.x*6.-p.y*17.-clock);
      a*=1.-smoothstep(.083,.41,fwidth(p.y));
      a+=.22*sin(p.x*2.7+sin(p.y*6.78+p.x*4.)+p.y*4.38+clock);
      vec3 col=mix(vec3(.008,.023,.041),vec3(.16,.29,.42),.24+.11*a);
      float glint=pow(max(0.,a*.5),6.)*exp(-abs(mod(p.x+a*.4,7.)-3.5));
      col+=vec3(1.8,.62,.13)*glint;
      col+=vec3(1.,.264,.021)*flash*(.77+.31*a)*exp(-abs(p.x+a*2.)*.31-abs(p.y+8.)*.087);
      gl_FragColor=vec4(mix(col,vec3(.042,.093,.173),smoothstep(18.,68.,length(p))),1.);
      #include <colorspace_fragment>
    }`}))
  custom(own(new T.PlaneGeometry(175,175).rotateX(-H)),sea,0,-1.13,-10)
  for(let i=0;i<49;i++){
    const q=i*2*PI/49,u=62*sin(q),v=62*cos(q)-11,h=3+rand()**3*12
    rail(u,h*.5-1,v,9.4,h,8.6,i%3?0x283e58:0x30465d,'glow')
    for(let j=0;j<(mobile?3:8);j++)rail(u+rand()*7-3.5,rand()*(h-2),v-Math.sign(cos(q))*4.35,.41,.47,.14,j%2?0x536a89:0xffce87,'glow')
  }
  for(let i=0;i<6;i++){
    const x=-17-i%2*8-rand()*3,z=-33+i*9+rand(),c=i%2?0x182a3f:0x22374c
    rail(x,.05,z,4.4,1.81,7.9,c,'glow')
    rail(x,1.42,z,3.24,1.35,3.17,0x425774,'glow')
    for(let j=-1;j<=1;j++)rail(x+1.638,1.62,z+.851*j,.08,.551,.704,j?0x273952:0xffc16a,'glow')
    rail(x,.614,z,4.653,.162,7.952,0xac7e4e,'glow')
    for(const j of sides){
      rail(x,.477,z+3.96*j,3.974,.82,.471,c,'glow').rotation.x=-j*.45
      w.ring(x+2.197,.198,z+j*2.37,.884,tar).rotation.y=H
      shaft(x+1.592*j,3.486,z,.05,6.471,.051,c,'glow').rotation.z=j*.45
    }
    shaft(x,3.954,z,.176,6.6,.178,c,'glow')
    shaft(x,7.23,z,.108,.22,.11,0xff9461,'glow')
    rail(x,5.282,z,2.93,.06,.07,c,'glow')
    w.pipe(x,2.387,z,.063,4.187,c)
    for(const j of sides)shaft(x,3.31,z+j*1.543,.042,6.793,.04,c,'glow').rotation.x=-j*.467
    beam(x,2.1,z,x+3.1,6.4,.117,c)
    beam(x,6.7,z,x+3.1,6.4,.032,c)
    w.spill(x+1.8,1.64,z,amber,1.21)
  }
}
function forklift(w,x,z){
  const {rail,shaft,metal,ring,obstacle,beam}=w
  const yellow=0xe29619
  rail(x,.47,z,2.7,.61,1.38,yellow,metal)
  rail(x+.85,.98,z,.894,.629,1.416,yellow,metal)
  rail(x+.28,.843,z,.803,.142,.8,tar)
  rail(x+.59,1.172,z,.155,.701,.82,tar).rotation.z=.12
  for(const s of sides){
    for(const u of [-.83,.91]){
      shaft(x+u,.414,z+s*.689,.82,.295,.82,tar,metal).rotation.x=H
      shaft(x+u,.414,z+s*.694,.496,.32,.496,iron,metal).rotation.x=H
      ring(x+u,.414,z+s*.863,.436,yellow)
      beam(x+u,.743,z+s*.642,x+.76*u,2.46,.097,tar)
    }
    rail(x-1.368,1.92,z+s*.47,.135,3.87,.146,iron,metal)
    rail(x-1.479,1.91,z+s*.469,.09,3.614,.068,tar,metal)
    rail(x-1.562,2.305,z+s*.479,.124,.841,.146,tar,metal)
    rail(x-2.19,1.95,z+s*.479,1.396,.082,.169,tar,metal)
  }
  for(let j=-3;j<=3;j++)rail(x,2.478,z+j*.213,1.66,.08,.127,tar,metal)
  for(const y of [1,2.58,3.81])rail(x-1.349,y,z,.101,.131,1.084,steel,metal)
  ring(x-.469,1.36,z,.47,tar).rotation.x=1.26
  shaft(x-.589,1.014,z,.091,.74,.091,iron,metal).rotation.z=-.36
  obstacle(x-.06,z,2.918,1.81,1.45)
}
function slickers(w,x,z,c){
  const {put,grid,shaft,paint,rail}=w
  rail(x,2.49,z,2.24,.093,.164,iron,w.metal)
  const mat=paint('cloth')
  mat.vertexColors=true
  for(let i=-1;i<=1;i++){
    const u=x+i*.676
    w.ring(u,2.486,z,.154,steel)
    w.cable('noose',[[-.206,2.132,.12],[0,2.504,0],[.205,2.132,.12]],.018,tar).position.set(u,0,z)
    const coat=grid('oilskin'+i,w.mobile?10:24,9,(a,b)=>{
      const h=sin(a*24+i+2*b)+.41*cos(a*41-b*3)
      return [(a-.5)*(.68-.31*b),.57+1.576*b+.062*h*(1-b),.153+.05*h+.22*(1-b)**3,.67+.136*h]
    })
    put(coat,u,0,z,1,1,1,c,mat)
    for(const s of sides)shaft(u+.129*s,2.31,z+.092,.046,.425,.053,c).rotation.z=-s*.27
  }
}
function chill(w){
  const {rail,metal,shaft,ring,lights,surface,obstacle,spill,a,put,rand}=w
  surface('eggshell',0x84c8ca,0,2.21,-31.94,18,4.42,0,4)
  surface('eggshell',0x527575,0,4.45,-26.98,18,10,'ceiling',3)
  const pvc=w.own(new w.T.MeshStandardMaterial({transparent:true,opacity:.19,depthWrite:false,color:0x76ebff,roughness:.19,side:w.T.DoubleSide}))
  for(const s of sides){
    surface('eggshell',0xa7c4bc,s*8.952,2.23,-27,10,4.46,-s*H,5)
    for(let j=0;j<13;j++)rail(s*(.52+j*.688),2.31,-31.882,.031,4.581,.054,0x356d79,metal)
    for(let j=0;j<4;j++)w.pipe(s*8.76,2.79+j*.244,-26.93,.173,9.859,steel)
    for(const z of [-24.46,-26.648,-28.868,-31.27])rail(8.66*s,3.156,z,.123,1.126,.106,tar,metal)
    rail(s*6.72,3.32,-22,4.51,6.64,.25,0x66767a,metal)
    a.wall([s*4.52,-22],[s*9,-22],6.6)
    slickers(w,s*5.98,-21.789,blue)
    for(let i=0;i<9;i++)rail(s*(4.31-i*.244),1.898,-21.941,.259,3.74,.034,ice,pvc).rotation.x=.028*sin(i)
    for(let i=0;i<3;i++){
      const z=-23.6-i*3.47
      rail(s*2.65,4.17,z,3.541,.102,.226,0x72faff,'glow')
      lights.push([s*2.65,2.07,z,5.42,[.24,2.39,3.11]])
      spill(s*2.65,4,z,0x3cffff,1.62)
    }
    for(let j=0;j<3;j++){
      const u=s*(1.36+j*.942)
      shaft(u,3.09,-31.74,.864,.287,.864,tar,metal).rotation.x=H
      ring(u,3.09,-31.55,.883,steel)
      for(let i=0;i<4;i++)rail(u,3.09,-31.527,.74,.096,.042,iron,metal).rotation.z=i*PI/4
    }
    for(const u of [s*4.23,s*6.56]){
      const z=abs(u)<5?-25.14:-28.42
      for(const j of sides)for(const k of sides){
        shaft(u+.67*j,1.179,z+.49*k,.063,2.107,.061,steel,metal)
        shaft(u+.67*j,.121,z+.49*k,.221,.139,.221,tar,metal).rotation.z=H
      }
      for(let j=0;j<6;j++)rail(u,.299+j*.367,z,1.464,.132,1.11,j%3?steel:cream,metal)
      obstacle(u,z,1.61,1.19,2.33)
    }
    rail(s*4.47,1.96,-21.89,.144,3.93,.245,steel,metal)
  }
  w.put(w.profile('gable',[[-8.99,0],[0,2.88],[8.99,0]],.129),0,5.302,-22.088,1,1,1,0x445663,metal)
  rail(0,5.27,-22,9.32,2.76,.31,iron,metal)
  rail(0,1.971,-22,.393,3.942,.44,steel,metal)
  a.wall([-.21,-22],[.21,-22],4)
  for(let i=0;i<37;i++)rail(-8.92+i*.495,5.28,-21.766,.056,2.65,.086,steel,metal)
  for(const y of [3.92,5.32,6.51])rail(0,y,-21.712,18,.13,.123,steel,metal)
  rail(0,1.722,-31.69,2.821,3.45,.27,0x294655,metal)
  a.sign('TO VESSELS',0,2.55,-31.53,2.289,.364,'#164546','#e8f7da')
  for(const j of sides)shaft(.16*j,1.291,-31.483,.047,.62,.047,steel,metal)
}
function stillage(w,x,z){
  const {rail,metal,obstacle,shaft,lights,spill}=w
  rail(x,.68,z,1.29,1.327,.81,teal,metal)
  rail(x,1.39,z,1.387,.114,.933,steel,metal)
  for(const s of sides)shaft(x+s*.513,.89,z+.472,.051,.879,.049,iron,metal)
  for(let j=0;j<5;j++)rail(x,.377+j*.073,z+.427,.743,.039,.041,tar,metal)
  shaft(x-.391,1.176,z+.426,.204,.077,.204,amber,'glow').rotation.x=H
  spill(x-.391,1.176,z+.518,amber,.54)
  obstacle(x,z,1.37,.94,1.398)
  lights.push([x,.79,z+.74,2,[1.06,.51,.17]])
}
function packageAt(w,x,y,z){
  const {a,metal,rail,shaft,put,tube}=w,p=a.cluster(x,y,z)
  for(let i=-1;i<=1;i++)shaft(i*.097,0,0,.091,.342,.098,rust,metal,p)
  for(const s of sides)rail(0,s*.107,.017,.316,.048,.111,tar,metal,p)
  rail(0,0,.077,.159,.131,.064,iron,metal,p)
  rail(.043,0,.112,.039,.034,.012,amber,'glow',p)
  put(tube('cord',[[0,.032,.09],[.105,.251,.08],[-.065,.24,0],[-.093,.159,.01]],.008),0,0,0,1,1,1,orange,metal,p)
  p.visible=false
  return p
}
function conveyor(w){
  const {rail,shaft,obstacle,metal,put,rand,mobile}=w
  const x=-3.68,z=-8.18
  for(const s of sides){
    rail(x+s*.787,.833,z,.092,.432,9.891,steel,metal)
    for(let j=-3;j<=3;j++)shaft(x+.645*s,.378,z+j*1.536,.104,.756,.103,iron,metal)
  }
  for(let j=-6;j<=6;j++){
    for(const s of sides){
      rail(x+s*.841,.837,z+j*.778,.045,.412,.047,iron,metal)
      shaft(x+s*.844,.951,z+j*.778,.059,.043,.059,tar,metal).rotation.z=H
    }
  }
  rail(x,.683,z,1.54,.136,9.793,tar,metal)
  for(let j=-24;j<=24;j++)shaft(x,.791,z+j*.195,.184,1.47,.184,steel,metal).rotation.z=H
  for(let j=-2;j<=2;j++){
    fish(w,x,.994,z+1.824*j,5)
    if(!mobile)for(let i=0;i<13;i++)w.bud(x+.78+rand()*.54,.042,z+1.83*j+rand()*.61,.137,.118,.182,ice).rotation.x=rand()
  }
  obstacle(x,z,1.64,9.848,1.038)
  for(let i=-1;i<=1;i++)tote(w,x,0,z+i*2.37,blue)
}
function roof(w){
  const {rail,shaft,metal,beam,lights,spill,put,grid,mobile,surface}=w
  const pitch=x=>8.14-abs(x)*.317
  const lower=x=>5.31+1.23*(1-x*x/81)
  const panel=grid('ribbed roof',mobile?60:184,2,(u,v)=>[(u-.5)*18,pitch((u-.5)*18)+.043*cos(u*PI*60),-22*v])
  put(panel,0,0,0,1,1,1,0x35424a,metal)
  for(let j=0;j<=5;j++){
    const z=-.594-j*4.18
    for(let k=-6;k<6;k++){
      const u=k*1.481,v=u+1.481
      beam(u,lower(u),z,v,lower(v),.139,steel)
      beam(u,k%2?pitch(u):lower(u),z,v,k%2?lower(v):pitch(v),.099,steel)
      if(!mobile)shaft(u,lower(u),z,.087,.192,.087,tar,metal).rotation.x=H
    }
    for(const s of sides){
      beam(0,8.039,z,9*s,5.22,.189,steel)
      rail(s*8.787,2.689,z,.223,5.378,.262,steel,metal)
      rail(s*8.784,.39,z,.381,.779,.374,iron,metal)
      beam(6.883*s,5.89,z,8.83*s,3.78,.161,steel)
      if(j<5)lamp(w,s*4.63,4.14,z-1.85)
    }
    rail(0,5.909,z,.44,.158,2.389,tar,metal)
    for(const s of sides)shaft(s*.109,5.802,z,.087,2.18,.087,0xc9f9ff,'glow').rotation.x=H
    spill(0,5.729,z,0x84dbff,1.71)
    lights.push([0,2.47,z,5.32,[.37,.72,.91]])
  }
  for(const s of sides){
    rail(s*8.921,4.648,-11,.114,1.229,22,0x335781,'glow')
    for(let i=0;i<41;i++)rail(s*8.83,4.592,-.55*i,.071,1.21,.061,iron,metal)
    for(const y of [4.02,4.61,5.21])rail(s*8.822,y,-11,.161,.093,22,tar,metal)
    for(let j=0;j<5;j++)rail((.65+j*1.87)*s,pitch(.65+j*1.87)-.104,-11,.108,.13,22,iron,metal)
  }
  surface('eggshell',0x766e64,8.97,2,-11,22,4,-H,3,[.43,.52,.61])
  for(let j=0;j<=64;j++)rail(8.894,2,-.34*j,.061,4,.045,steel,metal)
  for(const y of [.3,2.8,3.83])w.pipe(8.746,y,-11,.106,22)
  for(let i=0;i<6;i++){
    const z=-1.98-i*3.4
    shaft(-9.33,.28,z,.334,2.9,.35,iron,metal)
    for(const h of [1.35,1.59])shaft(-9.33,h,z,.368,.072,.369,steel,metal)
    lights.push([-7.8,1.43,z,5,[.31,.78,1.74]])
  }
  rail(-8.945,.213,-11,.159,.426,22,steel,metal)
  rail(0,3.95,-.056,18,7.91,.11,iron,metal)
  for(let j=-3;j<=3;j++){
    rail(j*2.49,2.01,-.164,2.45,4.05,.13,j%2?teal:iron,metal)
    for(let i=0;i<12;i++)rail(j*2.49,.231+i*.317,-.238,2.46,.05,.051,steel,metal)
  }
}
export function auction(m,a,returning){
  const w=dockKit(m,a),{rail,shaft,obstacle,metal,lights,rand,ring,put,turned,mobile}=w
  harbor(w,m);roof(w);chill(w);conveyor(w);forklift(w,5.813,-10.287)
  for(const [x,z,n,c] of [[-4.07,-1.97,2,orange],[4.036,-3.38,3,blue],[4.68,-7.768,2,orange],[5.88,-7.768,3,blue],[-5.004,-14.17,3,blue],[-4.32,-16.66,2,orange],[4.23,-13.97,2,blue],[5.41,-13.85,4,orange],[5.54,-15.379,2,blue],[7.77,-6.61,3,cream],[-7.69,-10,3,cream],[-1.29,-27.68,3,blue]]){
    pallet(w,x,0,z,1.237)
    tote(w,x,.231,z,c,1.088,n)
    obstacle(x,z,1.16,1.04,.236+n*.479)
  }
  for(const x of [-7.044,6.79])for(let j=0;j<4;j++)pallet(w,x,j*.226,-4.82)
  for(const x of [-7.044,6.79])obstacle(x,-4.82,1.47,1.27,.91)
  const stations=[[-3.72,-14.57],[2.69,-25.486]]
  a.packs=stations.map(([x,z])=>{
    stillage(w,x,z)
    const pack=packageAt(w,x+.17,1.034,z+.489)
    pack.visible=returning
    return pack
  })
  for(const z of [-4.78,-13.13,-17.32]){
    for(let i=0;i<5;i++)ring(-8.552+i*.046,1.258,z,.738+.036*rand(),teal).rotation.y=H
    rail(-8.618,1.593,z,.614,.087,.095,tar,metal)
  }
  a.loads=[]
  for(const [x,z] of [[3.72,-12.64],[-6.01,-18.36]]){
    const load=a.cluster(x,0,z)
    a.loads.push([load,w.scatter(mobile?16:39,[cream,steel,0x8e542d,0xce995b],.217,()=>[x+rand()-.5,3.28,z+rand()-.5,rand()*4-2,rand()*3,rand()*4-2],true)])
    for(const s of sides){
      for(const y of [2.861,3.614])rail(0,y,s*.645,1.51,.122,.069,0x65442f,'wood',load)
      for(const j of sides)rail(s*.856,3.239,j*.561,.081,1.037,.083,0x6a4c36,'wood',load)
      for(const y of [2.86,3.61])rail(s*.853,y,0,.062,.119,1.275,0x64452e,'wood',load)
      rail(s*.851,3.243,0,.06,.123,1.27,0x694731,'wood',load).rotation.x=.615*s
      rail(0,3.23,s*.647,1.292,.116,.071,0x754a33,'wood',load).rotation.z=s*.594
      shaft(s*.64,4.21,0,.058,1.421,.059,tar,metal,load).rotation.z=s*.617
    }
    shaft(0,5.296,0,.53,.244,.532,orange,metal,load).rotation.x=H
    for(let i=0;i<6;i++)rail(-.69+i*.276,3.24,0,.269,.978,1.26,0xa57645,'wood',load)
    for(const s of sides){
      rail(.604*s,3.25,0,.113,1.046,1.32,iron,metal,load)
      for(const j of sides)shaft(s*.324,4.167,j*.319,.04,1.399,.04,steel,metal,load).rotation.set(-j*.531,0,s*.559)
    }
    shaft(0,5.491,0,.064,1.716,.064,iron,metal,load)
    ring(0,4.921,0,.395,orange,load)
  }
  const track=(z,b,h,k)=>{
    a.kit.floors.push({ring:[[6.885,z],[8.724,z],[8.724,b],[6.885,b]],a:[7.7,z],b:[7.7,b],y:h,y1:k})
    const d=hypot(z-b,h-k),q=atan2(k-h,z-b)
    rail(7.807,(h+k)*.5-.061,(z+b)*.5,1.839,.12,d,iron,metal).rotation.x=q
    for(let j=0;j<14;j++){
      const f=(j+.5)/14
      rail(7.799,h+(k-h)*f+.008,z+(b-z)*f,1.783,.019,.072,steel,metal).rotation.x=q
    }
  }
  track(-10.92,-13.86,0,1.18);track(-13.86,-17.44,1.18,1.18);track(-17.44,-20.38,1.18,0)
  for(let j=0;j<5;j++)shaft(6.889,1.024,-13.877-j*.882,.063,2.055,.063,orange,metal)
  w.pipe(6.883,2.064,-15.644,.072,3.61,orange)
  a.wall([6.879,-13.86],[6.879,-17.44],2.09)
  for(const s of sides)rail(.17*s,.011,-11,.047,.032,22,steel,metal)
  rail(0,.006,-11,.31,.008,22,tar)
  for(let j=0;j<(mobile?104:207);j++)rail(0,.013,-j*(mobile?.211:.106),.32,.018,.032,iron,metal)
  const beams=[]
  for(const [x,z] of [[-1.57,-8.91],[2.51,-17.67]]){
    const cone=w.own(new w.T.ConeGeometry(1.839,4.98,16,1,true))
    const mat=w.own(new w.T.MeshBasicMaterial({color:0xffd084,transparent:true,opacity:.085,depthWrite:false,blending:w.T.AdditiveBlending}))
    mat.onBeforeCompile=s=>{
      s.vertexShader='varying float soft;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsoft=abs(dot(normalMatrix*normal,normalize((modelViewMatrix*vec4(position,1.)).xyz)))*smoothstep(0.,.26,uv.y);')
      s.fragmentShader='varying float soft;\n'+s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=soft*soft;\n#include <opaque_fragment>')
    }
    const light=w.custom(cone,mat,x,2.52,z)
    beams.push(light)
    lights.push([x,.75,z,2.39,[3.6,2.59,.79]])
  }
  a.spots=beams
  pavement(w,false)
  w.finish()
}
function valve(w,x,y,z,r,parent){
  const {ring,shaft,beam,metal}=w
  ring(x,y,z,r,rust,parent)
  shaft(x,y,z,r*.287,r*.56,r*.287,steel,metal,parent).rotation.x=H
  for(let i=0;i<3;i++){
    const q=i*PI/3,dx=.439*r*cos(q),dy=.439*r*sin(q)
    beam(x-dx,y-dy,z,x+dx,y+dy,.069*r,rust,parent)
  }
}
function crustaceans(w,spots,flight=false){
  const {T,own,rand,mobile,a}=w
  const pieces=[],ink=[]
  const color=new T.Color(),o=new T.Object3D()
  const shell=own(new T.IcosahedronGeometry(.5,mobile?0:1)),tip=own(new T.CylinderGeometry(.21,.47,1,5))
  function piece(x,y,z,b,h,d,q,c,shape=shell){
    o.position.set(x,y,z);o.rotation.set(0,q,0);o.scale.set(b,h,d)
    if(shape===tip)o.rotation.x=H
    o.updateMatrix()
    const p=shape.attributes.position,v=new T.Vector3()
    color.set(c)
    for(let i=0;i<(shape.index?.count||p.count);i++){
      v.fromBufferAttribute(p,shape.index?shape.index.getX(i):i).applyMatrix4(o.matrix)
      pieces.push(v.x,v.y,v.z);ink.push(color.r,color.g,color.b)
    }
  }
  const red=flight?0xcd3517:0x6e3325
  piece(0,0,0,.134,.114,.231,0,red)
  for(let j=0;j<4;j++)piece(0,-.008,.109+j*.043,.124-.012*j,.084-.006*j,.073,0,j%2?red:0x8a2616)
  for(const s of sides){
    piece(s*.041,-.018,.274,.082,.038,.105,s*.5,red)
    piece(.044*s,.029,-.099,.029,.029,.03,0,0x121619)
    piece(.077*s,.003,-.105,.054,.055,.145,-s*.61,red)
    piece(.125*s,.011,-.195,.107,.078,.153,s*.18,red)
    piece(.157*s,.01,-.271,.046,.048,.118,s*.17,red,tip)
    piece(.094*s,.01,-.269,.036,.038,.092,-s*.25,red,tip)
    piece(.129*s,.01,-.231,.112,.084,.029,s*.18,0xffcf42)
    piece(.07*s,.044,-.205,.008,.008,.247,-s*.342,orange,tip)
    for(let i=0;i<4;i++)piece(.092*s,-.025,.079-i*.043,.024,.016,.112,s*(.81+i*.406),red,tip)
  }
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(pieces,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(ink,3));geo.computeVertexNormals()
  const group=own(new T.InstancedMesh(geo,own(new T.MeshStandardMaterial({vertexColors:true,roughness:.26})),spots.length))
  group.frustumCulled=false;a.group.add(group)
  const params=spots.map(([x,y,z],i)=>{
    group.setColorAt(i,new T.Color(1,.73+rand()*.39,.72+rand()*.42).multiplyScalar(.71+.46*rand()))
    return [x,y,z,rand()*6.28,.78+rand()*.46,i===0?0:i===1?1.574:2.34+rand()*1.827]
  })
  function draw(t){
    params.forEach(([x,y,z,q,b,delay],i)=>{
      const age=t-delay,fall=flight?max(0,1.29-age):0,bounce=flight?max(0,age-1.29):0
      const u=flight?min(1,max(0,age/1.29)):1
      o.position.set(x*u,y+fall*(9.37-3.21*fall)+.314*abs(sin(bounce*12))*Math.exp(-4*bounce),z-(1-u)*6.81)
      o.rotation.set(4*fall,q+fall*7,fall*3+.088*sin(q))
      o.scale.setScalar(age<0&&flight?0:b)
      o.updateMatrix();group.setMatrixAt(i,o.matrix)
    })
    group.instanceMatrix.needsUpdate=true
  }
  draw(0)
  return draw
}
export function hold(m,a){
  const w=dockKit(m,a),{metal,rail,put,shaft,grid,ring,turned,lights,spill,obstacle,pipe,rand,mobile,surface,beam}=w
  const catchList=[]
  const cube=w.shape('ice',()=>new w.T.DodecahedronGeometry(.55))
  const frost=w.own(new w.T.MeshStandardMaterial({roughness:.12,metalness:.12,emissive:0x16333e,flatShading:true}))
  for(const s of sides){
    const side=grid('plate'+s,18,4,(u,v)=>[s*(3.751+.658*sin(u*PI)),4.32*u,-21*v])
    put(side,0,0,0,1,1,1,0x455960,metal)
    for(let j=0;j<=8;j++){
      const z=-.34-2.49*j
      const brace=w.tube('hull'+s,Array.from({length:13},(_,i)=>[s*(3.69+.603*sin(i*PI/12)),.353*i,0]),.116,18)
      put(brace,0,0,z,1,1,1,steel,metal)
      rail(s*1.854,2.074,z,.135,4.148,.138,iron,metal)
      rail(s*1.854,.331,z,.204,.664,.191,steel,metal)
      beam(s*1.85,3.34,z,s*.974,4.13,.112,steel)
      rail(s*1.934,4.091,z,3.97,.143,.156,steel,metal)
      if(j%2===0&&s===-1){
        shaft(-4.146,2.42,z-1.21,1.137,.386,1.137,iron,metal).rotation.z=H
        shaft(-3.942,2.42,z-1.21,.917,.035,.917,0x9eddf9,'glow').rotation.z=H
        ring(-3.921,2.42,z-1.21,1.112,steel).rotation.y=H
        lights.push([-3.23,2.46,z-1.21,4.3,[.16,1.07,2.21]])
        spill(-3.73,2.42,z-1.21,0x82d5fd,2.01)
      }
    }
  }
  surface('eggshell',0x6e6661,0,4.239,-10.5,8.97,21,'ceiling',2.1)
  for(const z of [-20.93,-.05])rail(0,2.113,z,8.8,4.31,.103,iron,metal)
  for(const [x,d] of [[-2.78,.13],[-1.126,.25],[-.67,.139],[1.439,.085]]){
    pipe(x,3.733,-10.483,d,20.93,rust)
    for(let i=0;i<13;i++)pipe(x,3.733,-.69-1.61*i,d*1.39,.124,steel)
  }
  for(let j=0;j<6;j++)lamp(w,.491,3.347,-1.75-3.431*j,true)
  for(let j=0;j<3;j++){
    const z=-4.32-j*5.4
    shaft(-1.124,3.515,z,.111,.37,.112,rust,metal)
    valve(w,-1.124,3.347,z,.53)
  }
  slickers(w,2.961,-5.256,0xd79b23)
  for(let j=0;j<6;j++){
    const z=-2.422-2.51*j
    for(let k=0;k<4;k++){
      const y=.191+k*.284
      for(const b of sides)shaft(1.792,y,z+b*.978,.041,.043,.041,iron,metal).rotation.z=H
      if(!mobile)for(let i=0;i<6;i++)rail(1.796,y+(rand()-.5)*.235,z+(rand()-.5)*2.086,.013,.005+rand()*.016,rand()*.212,0x694731,'wood').rotation.x=rand()*.129
    }
    for(let k=0;k<4;k++)rail(1.856,.191+k*.284,z,.116,.272,2.376,k%2?cream:0xbcb49d,'wood')
    rail(2.819,.853,z,1.963,.106,2.452,steel,metal)
    if(j<2){
      for(let i=0;i<(mobile?42:144);i++)put(cube,2.02+rand()*1.57,.94+rand()*.189,z+rand()*2.27-1.11,.241,.293,.287,i%2?ice:0xe8ece8,frost).rotation.set(rand(),rand()*6,rand()*3)
    }else for(let i=0;i<2;i++)tote(w,2.612,.92,z+(i-.5)*1.095,teal,1.24,3)
    if(j===3){
      for(let k=0;k<5;k++){
        rail(-2.48,.16+k*.25,z,1.87,.231,1.567,0x91613c,'wood')
        rail(-1.751,.16+k*.25,z,.13,.191,1.61,0x5c402c,'wood')
      }
      for(let k=0;k<3;k++){
        const x=-2.682+k*.414
        rail(x,1.34,z,.131,.133,1.326,tar,metal)
        rail(x,1.39,z+.408,.152,.186,.547,0x563528,'wood')
        pipe(x,1.393,z-.633,.058,.888,tar)
        rail(x,1.477,z,.113,.184,.234,iron,metal)
      }
      continue
    }
    if(j===1){
      for(let k=0;k<6;k++){
        const rope=Array.from({length:25},(_,i)=>[.548*sin(i*PI/12),.015*cos(i*PI/6),.656*cos(i*PI/12)])
        w.cable('coil',rope,.043,0x9f7143,a.group,24).position.set(-2.354+rand()*.12,.058+.073*k,z-.51)
      }
      shaft(-2.956,1.025,z,1.104,2.038,1.104,teal,metal).rotation.x=H
      for(let i=-7;i<=7;i++)ring(-2.953,1.029,z+i*.098,1.241+.054*rand(),0xba8853)
      for(const s of sides)shaft(-2.957,1.03,z+.847*s,1.512,.133,1.513,teal,metal).rotation.x=H
      continue
    }
    for(let i=0;i<4;i++)rail(-2.781,.138+i*.229,z,1.923,.216,1.938,0x986441,'wood')
    for(const u of sides)rail(-1.802,.495,z+u*.802,.094,.941,.13,0x4c3426,'wood')
    tote(w,-2.683,.935,z,j?blue:cream,1.839,1)
    if(!j)fish(w,-2.69,1.725,z,4)
    else for(let k=0;k<12;k++)catchList.push([-3.29+k%4*.393,1.722+rand()*.076,z+(Math.floor(k/4)-1)*.472])
  }
  crustaceans(w,catchList)
  obstacle(2.968,-8.45,2.37,14.87,1.17)
  obstacle(-2.789,-8.45,1.987,14.87,1.51)
  const tank=turned('diesel',[[0,-3.11],[.584,-3.02],[.85,-2.811],[.971,-2.51],[.989,-2.31],[.994,2.31],[.966,2.52],[.853,2.79],[.553,3.031],[0,3.109]],32)
  put(tank,0,2.012,-19.251,1,1,1,0xad3820,metal).rotation.z=H
  for(const x of [-2.37,-1.651,1.651,2.37]){
    shaft(x,2.012,-19.25,2.046,.108,2.046,iron,metal).rotation.z=H
    rail(x,.842,-19.25,.189,.446,1.867,iron,metal)
  }
  for(let i=0;i<4;i++){
    const y=.173*(i+1),z=-16.392-i*.384
    rail(0,y*.5,z,3.11,y,.389,iron,metal)
    rail(0,y-.046,z+.186,3.08,.054,.048,0xea9e32,metal)
  }
  rail(0,.346,-19.37,8.898,.692,3.26,iron,metal)
  a.kit.floors.push({ring:[[-1.56,-16.201],[1.56,-16.201],[1.56,-17.74],[-1.56,-17.74]],a:[0,-16.201],b:[0,-17.74],y:0,y1:.692},{ring:[[-4.5,-17.74],[4.5,-17.74],[4.5,-21],[-4.5,-21]],y:.692})
  obstacle(0,-19.36,6.31,2.287,3.04)
  w.cable('fuel',[[.128,1.101,-18.046],[.758,1.228,-18.086],[.89,2.881,-18.191],[.803,3.23,-19.351],[.714,3.51,-20.79]],.076,rust)
  valve(w,.817,1.576,-17.94,.654)
  a.pack=packageAt(w,-.39,1.946,-18.204)
  lights.push([0,1.41,-16.97,4.83,[2.34,1.16,.41]])
  pavement(w,true)
  w.finish()
}
function vessel(w,m){
  const {T,own,rail,shaft,grid,put,metal,beam,rand,ring,a,mobile}=w
  const hull=a.cluster(0,0,-21),cabin=a.cluster(0,0,0)
  hull.add(cabin)
  for(const s of sides){
    const plate=grid('bow'+s,26,9,(u,v)=>{
      const x=13.8*(u-.5),b=max(.016,1-abs(u*2-1)**4)
      return [x*(.85+.15*v),-1.26+v*(2.57+.68*u**5),s*(1.07+v*1.41)*b**.48]
    })
    put(plate,0,0,0,1,1,1,s<0?iron:teal,metal,hull)
    for(const h of [0,1.26,1.91]){
      const pts=Array.from({length:23},(_,i)=>{
        const u=i/22
        return [13.79*(u-.5),h+.61*u**5,s*2.47*max(.016,1-abs(u*2-1)**4)**.48]
      })
      w.cable('lip'+s+h,pts,h===0?.128:.052,h===0?rust:cream,hull,32)
    }
    for(let i=-5;i<=5;i++)shaft(i,1.584+.27*(i/5)**5,.056+s*2.465*Math.sqrt(1-(i/6.9)**4),.052,.694,.052,steel,metal,hull)
  }
  rail(0,1.224,0,10.176,.139,4.007,iron,metal,hull)
  rail(1.63,2.123,0,4.12,1.81,3.48,cream,metal,cabin)
  rail(1.908,3.497,0,3.062,1.04,3.516,steel,metal,cabin)
  for(const s of sides){
    for(let i=0;i<4;i++){
      const u=.801+i*.734
      rail(u,3.498,s*1.762,.663,.74,.074,i%2?0xffb15d:0xffd18b,'glow',cabin)
      rail(u,2.094,s*1.762,.46,.58,.088,tar,metal,cabin)
    }
    rail(1.682,3.044,s*1.763,4.561,.136,.246,rust,metal,cabin)
    for(const u of [-4.674,-1.51,3.87])ring(u,.639,s*2.41,1.048,tar,hull)
  }
  rail(1.905,4.071,0,3.642,.165,3.969,cream,metal,cabin)
  shaft(.991,5.633,0,.149,3.157,.147,steel,metal,cabin)
  rail(.991,5.74,0,2.42,.092,.092,steel,metal,cabin)
  shaft(-2.081,4.541,.41,.144,6.389,.146,iron,metal,hull)
  beam(-2.15,1.649,.41,-5.946,5.731,.133,orange,hull)
  beam(-2.081,7.61,.41,-5.946,5.731,.037,steel,hull)
  shaft(-5.941,4.066,.411,.035,3.24,.035,steel,metal,hull)
  for(let j=0;j<6;j++)rail(-3.21+j*.36,1.836,1.12,.338,1.071,1.34,blue,metal,hull)
  const core=own(new T.PointLight(0xff9624,0,26,1.44));core.position.set(0,2.68,-17);a.group.add(core)
  const chunks=w.scatter(mobile?47:111,[0xe59842,steel,0x372622,0xffc969],.264,()=>[rand()*9-4.5,2,-20,rand()*9-4.5,6+rand()*9,rand()*9-4],true)
  const spray=own(new T.InstancedMesh(w.shape('spark',()=>new T.OctahedronGeometry(1)),own(new T.MeshBasicMaterial({color:0xffbb52,toneMapped:false})),mobile?74:236))
  spray.frustumCulled=false;spray.visible=false;a.group.add(spray)
  const flecks=Array.from({length:spray.count},()=>[rand()*11-5.5,rand()*15-7.5,rand()*15,rand()*8-4,rand()*.325])
  const cloud=own(new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 swirl;varying vec3 heat;
      void main(){
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        eye.xy+=position.xy*length(instanceMatrix[0].xyz);
        swirl=mat2(instanceMatrix[0].x,instanceMatrix[0].y,-instanceMatrix[0].y,instanceMatrix[0].x)*position.xy/max(.0001,length(instanceMatrix[0].xy));
        heat=instanceColor;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying vec2 swirl;varying vec3 heat;
      float grain(vec2 p){
        vec2 q=p+sin(p.yx*1.41+sin(p*2.89))*.56;
        return .5+.25*sin(q.x+q.y*.65)+.25*cos(q.y*1.13-q.x*.41);
      }
      void main(){
        float n=.53*grain(swirl*6.9)+.32*grain(swirl*14.1)+.15*grain(swirl*33.);
        float r=length(swirl)+.69*(.5-n);
        float hot=smoothstep(.16,.87,heat.r);
        vec3 ash=heat*(.32+n*.96+.23*swirl.y);
        vec3 flare=mix(vec3(.78,.037,.002),vec3(1.,.97,.63),smoothstep(.37,1.12,n+heat.g-.68*r));
        gl_FragColor=vec4(mix(ash,flare,hot),(.65+hot*.19)*(1.-smoothstep(.24,1.,r))*(1.-smoothstep(.83,1.14,length(swirl))));
        #include <colorspace_fragment>
      }`
  }))
  const smoke=own(new T.InstancedMesh(own(new T.PlaneGeometry(2.36,2.36)),cloud,mobile?25:58))
  smoke.frustumCulled=false;smoke.visible=false;a.group.add(smoke)
  const plumes=Array.from({length:smoke.count},(_,i)=>[rand()*PI*2,rand(),rand(),rand(),i%4===0])
  const o=new T.Object3D(),color=new T.Color(),fire=new T.Color()
  a.detonate=()=>{
    chunks();m.cut.shake();m.sfx('boom')
    let t=0
    smoke.visible=true
    const off=m.each(dt=>{
      t+=dt
      const k=min(2.411,t)
      hull.position.y=10.82*k-5.06*k*k
      hull.rotation.set(.54*k,.143*k,-.316*k)
      cabin.position.set(k*1.945,4.72*k-2.034*k*k,k*1.452)
      cabin.rotation.z=k*1.6
      spray.visible=t<2.53
      if(spray.visible){
        flecks.forEach(([x,u,v,b,d],i)=>{
          const q=max(0,t-d)
          o.position.set(x+u*q,1.1+v*q-5.32*q*q,-21+b*q)
          o.rotation.set(0,0,atan2(-u,v-10.64*q))
          o.scale.set(.019,.06+abs(v-10.64*q)*.016,.02).multiplyScalar(q===0?0:max(0,1-q*.437))
          o.updateMatrix();spray.setMatrixAt(i,o.matrix)
        })
        spray.instanceMatrix.needsUpdate=true
      }
      w.flash.value=3.4*Math.exp(-2.7*t)
      core.intensity=376*Math.exp(-3.33*t)*(1+.24*sin(41*t))
      plumes.forEach(([angle,u,v,b,ember],i)=>{
        const r=min(t*3,1),x=cos(angle)*(1+u*4.4),z=sin(angle)*(1+u*3.1)
        const life=max(0,t-v*.521),hot=max(0,1-life*(ember?1.78:.81))
        const y=(.49+v*2.33)+life*(.85+2.49*b)
        o.position.set(x*r+life*.59+.44*sin(life*2+angle),y,-21+z*r)
        o.rotation.set(0,0,angle+life*.58)
        o.scale.setScalar(max(.001,r*(1.18+.962*b+min(2,life*.55))*max(0,1-(life-4)*.157)))
        color.setRGB(.022+.059*v,.026+.054*v,.035+.073*v).lerp(fire.setRGB(1,.12+.73*hot**3,.017+.42*hot**5),hot)
        o.updateMatrix();smoke.setMatrixAt(i,o.matrix);smoke.setColorAt(i,color)
      })
      smoke.instanceMatrix.needsUpdate=smoke.instanceColor.needsUpdate=true
      if(t>11){off();smoke.visible=false}
    })
    m.own({free:off})
  }
}
export function wharf(m,a,finale){
  const w=dockKit(m,a),{T,own,rail,shaft,metal,rand,lights,surface,spill,put,turned,ring}=w
  harbor(w,m)
  for(let i=0;i<48;i++){
    const z=-.153-i*.29
    rail(0,-.101,z,26,.197,.288,[0x65503c,0x735c49,0x716457][i%3],'wood')
  }
  for(let j=-6;j<=6;j++){
    const x=j*2.091
    shaft(x,-.42,-13.784,.364,2.073,.357,0x4a3c32,'wood')
    for(const h of [.22,.391,.534])shaft(x,h,-13.784,.394,.044,.396,steel,metal)
    if(j%2===0)ring(x,-.058,-13.984,.852,tar)
  }
  for(const x of [-5.44,6.951]){
    shaft(x,2.85,-11.55,.155,5.79,.151,iron,metal)
    lamp(w,x,5.21,-11.55)
    shaft(x,.447,-11.55,.349,.894,.341,iron,metal)
  }
  const z=finale?-3.34:-7.788
  for(const s of sides){
    const u=s*5.741
    rail(u,2.747,z,9.884,5.496,.311,iron,metal)
    for(let i=0;i<31;i++)rail(s*(.92+i*.319),2.747,z-.161,.051,5.523,.057,steel,metal)
    rail(u,4.25,z-.21,9.892,1.103,.124,0x39516c,'glow')
    for(let i=0;i<14;i++)rail(s*(.863+i*.737),4.258,z-.297,.049,1.141,.059,tar,metal)
    for(const h of [3.684,4.81])rail(u,h,z-.321,9.93,.084,.116,iron,metal)
    rail(.796*s,1.648,z-.228,.174,3.36,.269,steel,metal)
    rail(u,2.76,z+.19,9.948,5.54,.148,0x34495e,metal)
  }
  rail(0,4.398,z,1.62,2.201,.286,iron,metal)
  const door=a.cluster(.043,0,z-.054)
  rail(0,1.652,0,1.461,3.301,.113,teal,metal,door)
  for(const s of sides)rail(.68*s,1.656,-.064,.076,3.291,.047,steel,metal,door)
  for(const y of [.132,2.181,3.16])rail(0,y,-.07,1.42,.114,.051,iron,metal,door)
  a.open=()=>{door.position.x=.388}
  rail(0,1.671,z+.876,2.173,3.431,.062,0x482c20,'glow')
  for(const s of sides)rail(.817*s,1.653,z+.33,.124,3.311,1.086,0x5b3720,metal)
  shaft(-.469,1.1,-.092,.069,.4,.071,steel,metal,door)
  rail(0,5.51,z,23,.248,3.997,iron,metal)
  lamp(w,-1.821,3.251,z-.698)
  a.sign('PIER   09',-1.814,2.257,z-.394,1.514,.57,'#142634','#f6d18f',PI)
  for(const [x,v,c] of [[-3.89,z-1.1,blue],[-5.09,z-1.14,orange],[4.11,z-1.29,teal],[5.36,z-1.25,blue]]){
    pallet(w,x,0,v,1.274);tote(w,x,.231,v,c,1.139,2+Math.floor(rand()*2))
  }
  if(finale){
    vessel(w,m)
    const spots=[[.011,.081,-11.16],[.412,.079,-10.801]]
    while(spots.length<32){
      const x=rand()*8.96-4.48,v=rand()*6.41-13.1
      if(spots.every(([u,,b])=>hypot(x-u,v-b)>.427))spots.push([x,.073,v])
    }
    const fall=crustaceans(w,spots,true)
    a.rain=(many=false)=>{
      let t=many?1.573:0
      const off=m.each(dt=>{fall(t+=dt);if(t>(many?6.32:1.572))off()})
      m.own({free:off})
    }
    const mist=own(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec2 disc;
      void main(){disc=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 disc;
      void main(){float d=length(disc);gl_FragColor=vec4(1.,.779,.491,exp(-d*11.)+.36*exp(-length(disc*vec2(2.,19.))*3.));}`}))
    const flares=own(new T.InstancedMesh(own(new T.PlaneGeometry(1,1).rotateY(PI)),mist,26))
    flares.count=0;flares.frustumCulled=false;a.group.add(flares)
    const lamps=own(new T.InstancedMesh(w.shape('glass',()=>new T.SphereGeometry(.139,10,6)),own(new T.MeshBasicMaterial({color:0xfff4ce})),26))
    lamps.count=0;lamps.frustumCulled=false;a.group.add(lamps)
    for(let i=0;i<13;i++)for(const s of sides){
      const x=(i%2?1:-1)*(1.61+Math.floor(i/2)*1.644)+s*.468
      const n=i*2+(s===1?1:0)
      lamps.setMatrixAt(n,new T.Matrix4().makeScale(1.121,.692,.84).setPosition(x,.794,-5.23+i*.034))
      flares.setMatrixAt(n,new T.Matrix4().makeScale(2.71,2.11,1).setPosition(x,.794,-5.39+i*.034))
    }
    const light=own(new T.PointLight(0xffe2ac,0,13));light.position.set(0,1.21,-6);a.group.add(light)
    a.headlights=t=>{flares.count=lamps.count=t<=0?0:min(26,2+2*Math.floor(max(0,t-.44)*19.15));light.intensity=lamps.count*.138}
    a.band=a.cluster(-1.842,.014,-7.428)
    ring(0,0,0,.086,0xffb323,a.band).rotation.x=H
  }
  w.finish()
}
