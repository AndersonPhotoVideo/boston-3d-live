import {platformShell,arriving,coach} from './set-transit.js'
import {sites,mission} from './act-story.js'
Object.assign(sites,{kenmore:['fenway',155.4,-516.2,0],north:['zakim',185,123,0],aquarium:['civic',485,-35,0]})
const stops={south:'South Station',park:'Park Street',copley:'Copley',kenmore:'Kenmore',north:'North Station',aquarium:'Aquarium'}
const color=id=>id==='aquarium'?0x174aa3:['copley','kenmore','north'].includes(id)?0x187745:0xb81e24
const paint=id=>'#'+color(id).toString(16).padStart(6,'0')
const destination={south:'ALEWIFE',park:'ASHMONT',copley:'GOVERNMENT CENTER',kenmore:'BOSTON COLLEGE',north:'HEATH STREET',aquarium:'BOWDOIN'}
function platform(a,id){
  const {shape,sign}=a,green=['copley','kenmore','north'].includes(id),tile=id==='aquarium'?0xa56147:green?0x8b8d84:0xbfa994
  const band=green?0x20755a:0x686858
  for(let i=0;i<27;i++){
    const z=-11.5-i
    shape(-1.92,.011,z,8.97,.021,.99,i%6===0?0x7b6960:tile)
    shape(4.52,.013,z,3.86,.026,1,0x17191b)
    for(let j=0;j<3;j++)shape(4.54,.048,z+j*.333,2.68,.048,.13,0x312c27)
    shape(2.23,.049,z,.65,.073,.991,'+#f3bf20')
    for(let j=0;j<6;j++)shape(2.23,.088,z+j*.159-.41,.55,.015,.026,0xca9616)
    shape(-6.29,1.78,z,.12,3.55,.995,0xd5d4c9)
    for(let j=0;j<5;j++)shape(-6.22,1.8,z+j*.2-.45,.019,3.09,.012,0x838278)
  }
  for(let i=0;i<16;i++)shape(-6.214,.24+i*.2,-24.5,.018,.012,27,0x8c8981)
  shape(-6.18,.31,-24.5,.17,.62,27,0x634738)
  shape(-6.17,2.93,-24.5,.21,.43,27,color(id))
  for(const s of [-1,1]){
    shape(4.53+s*.82,.134,-24.5,.113,.16,27,0x898788)
    shape(4.53+s*.82,.222,-24.5,.15,.031,27,0xbfc6c3)
    shape(.33+s*.23,3.58,-24.5,.185,.11,27,'+#fffce6')
    for(let j=0;j<3;j++)shape(-5.43+j*.19,3.73+s*.09,-24.5,.078,.09,27,0x292b30)
  }
  for(const [i,z] of [-15,-23,-31].entries()){
    shape(-2,3.58,z,.49,1.5,.49,0xece6d8)
    shape(-2,1.39,z,.49,2.79,.49,band)
    shape(-2,.21,z,.64,.42,.64,0x494b46)
    for(const dir of [-1,1])shape(-2+dir*.43,3.59,z,.16,1.47,.21,0xeae6da).rotation.z=-dir*.73
    sign(stops[id].toUpperCase(),-6.04,2.93,z,4.16,.405,paint(id),'#ffffff',Math.PI/2)
    sign(['KEEP  RIGHT','NO  SMOKING','EXIT   →'][i],-2,2.21,z+.26,.458,.16,'#13171a','#ffffff')
    sign(['LOCAL  617','LOST  A  TOOTH?','SULLY’S'][i],-6.02,1.87,z-2.83,1.65,.96,['#173f59','#9a3523','#1b593c'][i],'#f4dca1',Math.PI/2)
    shape(-5.16,.43,z,1.08,.18,4.04,0xb88c50)
    for(const k of [-1,1])shape(-5.15,.22,z+k*1.52,.68,.44,.12,0x22262a)
  }
  for(let j=0;j<3;j++){
    const u=-4.96+j*.96
    shape(u,1.06,-11.88,.89,2.12,.97,0x9fa6a5)
    shape(u,1.38,-11.373,.58,.44,.058,0x212b33)
    shape(u,1.38,-11.335,.48,.34,.046,'+#80cdbc')
    shape(u,.87,-11.329,.48,.06,.06,0x1e2830)
    sign('Tickets',u,1.96,-11.36,.75,.21)
  }
  for(let i=0;i<12;i++)shape(0,1.81-i*.15,-.49-i*.5,3.96,.027,.065,0xf2bf39)
  for(const s of [-1,1])shape(1.93*s,1.95,-3,.059,.06,6.26,0xc9cece).rotation.x=.291
  for(const s of [-1,1]){
    shape(.3,3.03,-11.21,4.78,.58,.08,0x181819)
    sign(s>0?'INBOUND    •    '+destination[id]:'EXIT   ↑   STREET',.3,3.03,-11.21+s*.056,4.65,.49,'#121517','#ffca62',s>0?0:Math.PI)
  }
  a.batch()
}

export async function station(x,id='south'){
  const a=await x.set(id,stops[id]+'    T',13,38,{shell:x.m.id==='tparty'&&platformShell,wall:0xd4d4c9,trim:0x393c3a,floor:0x817e77,height:4.35,build(a){
    const {shape,solid,sign}=a
    a.kit.floors.push({ring:[[-2,0],[2,0],[2,-6],[-2,-6]],y:1.8,y1:0,a:[0,0],b:[0,-6]})
    for(let i=0;i<12;i++)shape(0,.9-.075*i,-.25-.5*i,4,1.8-.15*i,.51,0x807e78)
    for(const s of [-1,1])for(let j=0;j<4;j++)solid(s*(.9+j*1.5),-8,.4,1.52,1.06,0x777f81)
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const u=s*(.9+i*1.5)
      shape(u,1.12,-7.6,.36,.12,.39,0x182626)
      shape(u,1.19,-7.6,.23,.024,.16,'+#56d88b')
      shape(u,.71,-7.21,.21,.26,.046,0x303e42)
    }
    solid(-4,-12,3,2,1.05,0x393c3d)
    shape(-4,2.56,-11,3,.56,.081,0x161719)
    sign('T   •   FARES',-4,2.56,-10.94,2.9,.49)
    sign('SOUTHBOUND',-4,2.56,-11.06,2.9,.49,'#152537','#ffffff',Math.PI)
    for(const z of [-15,-23,-31]){
      solid(-2,z,.47,.47,4.3,color(id))
      solid(-5,z,1,4,.49,0x776048)
      shape(-5.43,.84,z,.18,.78,4,0x776048)

    }
    platform(a,id)

  }},[0,-1])
  x.G.host.inside.feet.y=1.5
  const train=a.cluster(4.6,0,-28),doors=[]
  for(const z of [-15,-23,-31]){
    const box=(x,y,v,w,h,d,c)=>a.shape(x,y,z+v,w,h,d,c,'box',train)
    box(0,.14,0,3.2,.18,7.99,0x414642)
    box(0,2.78,0,3.22,.31,7.99,0xb7bdbb)
    box(1.54,1.44,0,.13,2.53,7.99,0xc8c7bf)
    box(.96,.62,0,.82,.47,7.5,0x40515b)
    box(1.39,1.74,0,.09,.95,7.56,0x131c23)
    box(0,2.58,0,.29,.08,7.86,'+#fffce5')
    for(const s of [-1,1]){
      box(-1.52,1.39,s*2.54,.17,2.57,2.92,0xb8b8b2)
      box(-1.617,.62,s*2.54,.047,.51,2.92,color(id))
      for(const k of [-1,1]){
        box(-1.631,1.69,s*2.54+k*.68,.03,1.12,1.24,0x171e23)
        box(-1.655,1.69,s*2.54+k*.68,.026,.99,1.13,0x344551)
      }
      box(-.44,1.39,s*1.62,.057,2.54,.057,0xd1d5cd)
    }
    if(z===-15){
      box(0,1.42,4,3.17,2.66,.12,0x252929)
      box(0,1.91,4.08,2.99,1.31,.09,0x16212c)
      box(0,.93,4.09,3.03,.55,.12,color(id))
      for(const k of [-1,1])box(k*1.15,.8,4.18,.29,.24,.06,'+#ffedc2')
      const led=a.sign(destination[id],0,2.45,z+4.17,1.88,.27,'#111315','#ffba4d')
      train.add(led)
    }
    for(const s of [-1,1]){
      const door=a.cluster(-1.64,1.17,z+s*.54)
      train.add(door);a.shape(0,0,0,.12,2.34,1.08,0x848c8c,'box',door)
      a.shape(-.08,.48,0,.03,.73,.78,0x182632,'box',door)
      doors.push([door,z,s])
    }
  }
  for(let i=0;i<3;i++)x.person('regular'+i,-4.2,-16-i*8,1.57,{solid:false})
  if(x.G.city.one&&x.m.id==='tparty'){
    for(const o of train.children)if(o.material?.map)o.userData.keep=true
    for(const [door] of doors){
      for(const s of [-1,1]){
        a.shape(-.085,.56,s*.46,.055,1.04,.061,0x282b2e,'box',door)
        a.shape(-.092,.51+s*.46,0,.062,.065,.96,0x373839,'box',door)
      }
      a.shape(-.094,-.55,0,.05,.49,1.068,color(id),'box',door)
      a.shape(-.11,.74,0,.035,.05,.73,0x949993,'box',door)
      a.pack(door)
    }
    a.pack(train)
    arriving(x.m,a,train)
  }
  const open=k=>doors.forEach(([door,z,s])=>door.position.z=z+s*(.54+k*.94))
  return {a,train,async arrive(){x.m.sfx('whoosh');await x.animate(2.4,k=>train.position.z=-28*(1-k)**2);x.m.sfx('door');await x.animate(.7,open)},async depart(){await x.animate(.7,k=>open(1-k));x.m.sfx('whoosh');await x.animate(2,k=>train.position.z=-26*k*k)}}
}
export async function rail(x,id='south',cars=1){
  const a=await x.set(id,stops[id]+'   •   INBOUND',5,12*cars,{shell:x.m.id==='tparty'&&coach,height:3,wall:0xa2a7a2,trim:0x434743,ceiling:0xc7c7c1,build(a){
    for(let i=0;i<cars;i++)for(const s of [-1,1]){
      const z=-6-i*12
      a.solid(s*2.02,z,.86,6,.52,color(id))
      a.shape(s*2.34,1,z,.19,1,6,color(id))
      a.shape(s*2.38,1.92,z,.12,1.07,6.9,0x091322)
      for(const j of [-3,0,3])a.shape(s*1.47,1.48,z+j,.062,2.96,.062,0xc9c8b1,'round')
      if(i)a.solid(s*1.64,z+6,1.71,.2,2.94,0x565957)
      for(let j=0;j<6;j++)a.shape(s*1.47,2.57,z-2.5+j,.13,.16,.13,j%2?'+#d22e23':'+#ffc73a','ball')
      for(const k of [-1,1]){
        a.shape(s*2.28,1.2,z+k*4.43,.21,2.4,1.74,0xc5c3b7)
        for(const n of [-1,1])a.shape(s*2.15,1.55,z+k*4.43+n*.424,.065,1.19,.64,0x162029)
        a.shape(s*2.15,1.21,z+k*4.43,.052,2.42,.04,0x4b5154)
        a.shape(s*1.89,.97,z+k*3.1,.97,1,.093,0xa9aaa2)
      }
      a.shape(s*1.48,2.47,z,.054,.054,8.1,0xbec5c4)
      a.shape(s*1.79,2.78,z,.36,.11,11.9,'+#fffde7')
      a.sign(stops[id]+'    •    '+destination[id],s*2.29,2.57,z,5.35,.33,paint(id),'#ffffff',-s*1.57)
      for(let j=0;j<8;j++){
        a.shape(s*2.01,.53,z-2.64+j*.75,.85,.12,.73,0x575969)
        a.shape(s*2.23,.99,z-2.64+j*.75,.14,.96,.73,0x646472)
        a.shape(s*1.48,2.36,z-2.64+j*.75,.05,.22,.04,0x282625)
      }
    }
    a.batch()
  }})
  const lights=[]
  for(let i=0;i<cars;i++)for(const s of [-1,1])lights.push([a.shape(s*2.28,1.95,-6,.04,.82,.31,'+#f7e8b4'),i])
  x.m.each(()=>{for(const [p,i] of lights)p.position.z=-9-i*12+(x.G.time*12)%6})
  return a
}

export async function passenger(G,from,to){
  const origin=stops[from.id]?from:to
  if(!stops[origin.id])return
  const kit=G.mods.story.kit,m=Object.assign(Object.create(kit),{id:'subway',v:{}})
  const trip=mission({id:'subway',title:'The T',pay:0,dialogue:[[],[]],goals:[]},origin.id,null,[
    async x=>{
      const train=await station(x,origin.id)
      m.goal('Board for '+to.name,'Down the stairs and through the gates')
      await x.go(.15,-11,2.5)
      await train.arrive()
      await x.use(1.95,-15,'Board',2.3)
      await train.depart()
    },
    async x=>{
      await rail(x,origin.id)
      for(let i=0;i<6;i++)x.person('commuter'+i,i%2?1.88:-1.88,-4-Math.floor(i/2)*1.48,i%2?-1.57:1.57,{solid:false,play:'sit'})
      m.goal('Next stop • '+to.name,'Stand clear of the doors')
      await m.wait(3.4)
      m.sfx('door')
      await x.use(1.41,-1.56,'Step off',2.7)
    }
  ])
  try{
    for(const step of trip.stages){
      kit.begin()
      await step(m)
      kit.quit()
    }
  }finally{
    kit.quit();kit.scrub()
    G.mods.story.refresh()
  }
}
