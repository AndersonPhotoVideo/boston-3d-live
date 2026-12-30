import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js'
import {studio} from './set-surface.js'

const black=0x171e26,nickel=0xa29888,ivory=0xc7bba2
const pair=[-1,1]
const randShared=i=>.5+.5*Math.sin(i*184.71)
export function platformShell(m,a){
  const {part:p,lights,surface,finish,shadows,rand}=studio(m,a)
  const red=m.id==='tparty',color=red?0x9d171d:0x17674e
  for(let i=0;i<13;i++){
    const z=-1.5-i*3
    p(0,4.19,z,13,.27,.38,0x4f4942)
    p(.33,3.71,z,.67,.21,2.98,0x43403c)
    p(.33,3.537,z,.51,.06,2.59,i%4?0xfff0cf:0xd2e4e4,'lit')
    p(-5.92,3.5,z,.5,.21,1.42,black)
    p(-5.91,3.38,z,.37,.043,1.25,0xffe3b4,'lit')
    lights.push([.3,.44,z,3.71,[.51,.42,.31]],[-5.94,3.02,z,2.43,[1.37,.91,.43]])
    if(i%2===0)lights.push([4,4,z,4,[.43,.62,.93]])
  }
  for(let i=0;i<5;i++)p(-6.01+i*.21,3.87,-19,.16,.16,38,black,'pipe').rotation.x=Math.PI/2
  for(const z of [-15,-23,-31]){
    shadows.push([-2,z,.36,.36],[-5.23,z,.62,2.06])
    for(const side of pair){
      p(-2+side*.24,1.59,z,.097,2.72,.59,0x3b4339)
      for(let j=0;j<13;j++)p(-2+side*.21,.51+j*.21,z+.31,.063,.066,.064,nickel,'globe')
      p(-2+side*.279,3.51,z,.097,1.14,.57,ivory).rotation.z=-side*.54
      p(-5.39,1.21,z+side*1.72,.16,.13,.087,black)
      p(-5.11,.24,z+side*1.54,.77,.46,.19,black)
    }
    for(let j=0;j<6;j++){
      p(-5.56+j*.174,.543,z,.158,.062,4.02,j%2?0x975735:0x7e4223)
      p(-5.34,.64+j*.114,z,.13,.102,4.02,j%2?0x7d4227:0x9a5f39)
    }
    p(-6.09,1.87,z-2.83,.119,1.12,1.81,black)
    p(-5.99,2.47,z-2.83,.19,.085,1.69,0x51463a)
    p(-5.95,2.419,z-2.83,.108,.029,1.44,0xffcb7e,'lit')
    for(const k of pair)p(-1.12+k*.93,3.83,z-3,.047,1,.055,black)
    p(-1.12,3.26,z-3,2.47,.45,.143,black)
    a.sign(red?'RED LINE   →':'GREEN LINE   →',-1.12,3.26,z-2.919,2.32,.37,'#15191c','#f1e6cd')
  }
  for(const s of pair){
    surface('tile',0xaca595,0,2.18,s<0?-38:0,13,4.36,s<0?0:Math.PI,2.1)
    surface('tile',s<0?0xc8c4bb:0x3c3933,s<0?-6.19:6.49,2.18,-19,38,4.36,-s*Math.PI/2,1.58,[.61,.69,.79])
    p(-6.159,2.93+s*.241,-24.5,.082,.043,27,color)
  }
  for(let j=0;j<140;j++){
    const z=-11.07-j*.192
    for(const side of pair)p(2.23+side*.178,.093,z,.055,.014,.055,0xffc941,'pipe')
  }
  for(let i=0;i<87;i++)p(rand()*7-5.5,.038,-12-rand()*25,.026+rand()*.08,.002,.02,0x625042).rotation.y=rand()*6
  surface('transit',red?0x916040:0x8f9388,-1.96,.032,-19,9.02,38,'floor',1.98,[.48,.52,.68])
  surface('plaster',0x514e4a,0,4.35,-19,13,38,'ceiling',3)
  p(4.46,-.041,-19,4.12,.084,38,0x151518)
  p(4.46,1.95,-37.88,4.09,3.9,.19,0x05080b)
  finish()
  if(!m.game.mobile){
    const light=new m.game.T.PointLight(0xffdc9c,23,9,2)
    light.position.set(-.7,3.19,-17);a.group.add(light)
  }
}

export function arriving(m,a,train){
  const {part:p,finish,surface,lights,own}=studio(m,{group:train})
  const strips=[]
  train.name='Inbound train'
  for(const z of [-15,-23,-31]){
    for(const s of pair){
      const u=z+s*2.54
      lights.push([-1.69,2.4,u,1.74,[.77,.58,.37]])
      for(const v of [-1.36,1.36])p(-1.661,1.46,u+v,.052,2.18,.045,0x55555a)
      for(const k of pair){
        const center=u+.68*k
        for(const j of pair){
          p(-1.691,1.7,center+j*.56,.055,1.03,.05,black)
          p(-1.69,1.7+j*.51,center,.056,.047,1.17,black)
          p(-1.694,1.32,center+j*.46,.029,.26,.018,0xaf9371)
        }
        p(-1.695,2.073,center,.022,.056,1.06,0xb9ad88,'lit')
        p(-1.696,1.63,center,.023,.022,1.09,0x776c5b)
      }
      for(const [y,h] of [[1.06,.24],[2.38,.29],[.24,.18]])strips.push(surface('plaster',nickel,-1.621,y,u,2.9,h,-Math.PI/2,1.1,[.71,.75,.82]))
      for(let i=0;i<14;i++)p(-1.666,.35+randShared(i)*.52,u+1.38*Math.sin(i*3.4),.014,.039,.015+randShared(i)*.044,0xa5573c)
      for(const y of [.25,.32,.94,1.04,2.35,2.43,2.55])p(-1.641,y,u,.056,.045,2.91,nickel)
      for(const k of pair){
        p(-1.672,2.21,u+.68*k,.036,.04,1.15,0xb5c0c2)
        p(-1.675,1.71,u+.68*k,.025,.94,.046,0x727777)
      }
      p(-1.65,1.38,z+s*1.08,.145,2.51,.087,black)
      p(-1.654,2.65,z+s*.86,.089,.085,.23,0xffa02f,'lit')
      p(-1.54,.217,z+s*.54,.36,.046,1.08,0xab9458)
      for(let j=0;j<4;j++)p(.94,.9,z+s*(.61+.88*j),.81,.17,.85,0x646675)
      p(-.48,1.42,z+s*1.21,.072,2.42,.072,0xadafae,'steel')
    }
    p(-1.635,2.69,z,.039,.138,8,0x6a6964)
    p(-1.624,2.47,z,.054,.11,2.08,0xe4cd9e,'lit')
    p(-.53,2.52,z,.064,.064,7.96,nickel,'pipe').rotation.x=Math.PI/2
  }
  const panels=own(mergeGeometries(strips.map(o=>{
    o.removeFromParent()
    return o.geometry.applyMatrix4(o.matrix)
  })))
  train.add(new m.game.T.Mesh(panels,strips[0].material))
  finish()
}

export function coach(m,a){
  const {part:p,lights,shadows,finish,surface,rand}=studio(m,a)
  const {d}=a
  for(let z=-6;z>-d;z-=12){
    for(const s of pair){
      shadows.push([s*2,z,.42,3.12])
      for(const v of [-4,-1.2,1.2,4])lights.push([s*1.55,2.49,z+v,2.99,[.74,.72,.61]])
      p(s*1.26,2.955,z,.58,.154,11.98,0x9e9f99).rotation.z=s*.18
      p(s*1.47,2.51,z,.073,.073,9.29,0xd6d3bd,'steel').rotation.x=Math.PI/2
      p(s*1.86,2.88,z,.71,.132,11.98,0x535759)
      for(let j=0;j<12;j++)p(s*1.83,2.775,z-5.5+j,.51,.042,.035,0x656254)
      for(let j=0;j<8;j++){
        const v= z-2.63+j*.75
        for(const y of [.78,.96,1.17]){
          for(const k of pair)p(s*2.035,y,v+k*.17,.02,.085,.033,k>0?0x87655b:0x6e6d74).rotation.x=.64
        }
        for(const y of [1.45,2.27])p(s*2.284,y,v,.041,.052,.75,0x979a9b)
        p(s*2.292,2.18,v,.035,.064,.72,0x47525c)
        if(j%2===0)p(s*2.11,1.05,v-.36,.089,.75,.052,black)
        p(s*1.57,.51,v,.054,.12,.704,0x333841)
        p(s*2.13,1.02,v,.09,.75,.67,j%2?0x646974:0x565966).rotation.z=-s*.129
        for(const k of pair)p(s*1.47,2.237,v+k*.082,.033,.27,.033,0xcfbfa3,'pipe').rotation.x=k*.63
        p(s*1.47,2.127,v,.038,.038,.21,0xd3cbb5,'pipe').rotation.x=Math.PI/2
        if(j%2===0){
          p(s*2.29,1.89,v,.068,1.05,.086,ivory)
          p(s*2.26,2.32,v+.74,.05,.053,1.42,0x647883)
        }
      }
      for(const j of [-3,0,3]){
        p(s*1.47,1.48,z+j,.069,2.94,.069,0xc5bcae,'steel')
        for(const y of [.087,2.45,2.84])p(s*1.47,y,z+j,.146,.16,.146,nickel,'pipe')
      }
      for(const k of pair){
        p(s*2.187,.14,z+k*4.43,.48,.07,1.74,0xb6aa68)
        p(s*1.861,1.49,z+k*3.1,.072,1.26,.071,nickel,'steel')
        p(s*2.12,2.25,z+k*4.43,.044,.14,1.44,0x92442b)
      }
    }
    for(let j=0;j<67;j++)p(rand()*3.08-1.54,.004,z+rand()*12-6,.012+rand()*.057,.004,.012,rand()>.6?0xb6a791:0x3b3939).rotation.y=rand()*6
  }
  surface('plaster',0x323335,0,0,-d/2,5,d,'floor',2.2)
  surface('plaster',0x92938c,0,3,-d/2,5,d,'ceiling',2.2)
  for(const s of pair){
    surface('plaster',ivory,2.5*s,1.5,-d/2,d,3,-s*Math.PI/2,3.6)
    surface('plaster',ivory,0,1.5,s<0?-d:0,5,3,s<0?0:Math.PI,3.6)
  }
  finish()
}