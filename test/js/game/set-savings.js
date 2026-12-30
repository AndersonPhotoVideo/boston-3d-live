import {studio} from './set-surface.js'

const stone=0xd4c4ad,walnut=0x613825,ebony=0x301c18,green=0x203c34,gold=0xe4b04e,ink=0x20262f
const pair=[-1,1]
export function bankingHall(m,a){
  const {part:p,surface,shadows,lights,finish,rand}=studio(m,a)
  const ring=(x,y,z,d,h)=>p(x,y,z,d,h,d,gold,'brass')
  for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
    const x=i*4,z=-2.5-5*j
    p(x,6.23,z,4.03,.14,5.03,0x384437)
    for(const s of pair){
      p(x+1.91*s,6.06,z,.2,.31,5,stone)
      p(x,6.06,z+2.4*s,3.64,.31,.21,stone)
      for(const d of [1.69,1.56]){
        p(x+d*s,6.14,z,.05,.09,d*2+.98,gold)
        p(x,6.14,z+(d+.49)*s,d*2,.09,.05,gold)
      }
    }
    ring(x,6.11,z,.46,.11)
    ring(x,6.04,z,.26,.08)
  }
  for(const s of pair){
    for(const z of [-5,-12,-19]){
      shadows.push([7.7*s,z,.87,.87])
      p(7.7*s,.52,z,1.58,1.04,1.58,green)
      for(const y of [.08,1.04,5.8])p(7.7*s,y,z,1.69,.081,1.69,gold)
      for(const [y,d] of [[1.14,1.56],[1.25,1.45],[5.48,1.47],[5.65,1.59]])p(7.7*s,y,z,d,.15,d,stone,'pipe')
    }
    for(const z of [-4,-11,-18,-23]){
      lights.push([s*9.5,2.2,z,6.2,s<0?[1.5,1.3,.99]:[.44,.51,.62]])
      for(let i=0;i<3;i++)p(9.47*s,3.31,z-1.06+i*1.05,.11,4.03,.04,green)
      p(9.44*s,3.3,z,.14,.11,3.73,green)
    }
    for(let j=0;j<4;j++){
      const x=s*2.55,z=-4-j*2.23
      shadows.push([x,z,.16,.16])
      for(const [y,d,h] of [[.036,.47,.063],[.12,.19,.12],[.57,.087,.83],[.94,.17,.075],[1.13,.11,.05]])ring(x,y,z,d,h)
    }
    for(const z of [-5.4,-11.8]){
      const x=s*4
      lights.push([x,4.2,z,5.1,[.87,.55,.26]])
      for(const [y,d,h] of [[5.99,.58,.12],[5.88,.3,.14],[5.45,.088,.93],[5,.32,.18],[4.46,.95,.08],[4.39,.3,.14]])ring(x,y,z,d,h)
      p(x,4.49,z,1.25,.19,1.25,0xffce7a,'bulb')
      for(let j=0;j<12;j++)ring(x+Math.cos(j*.5236)*.695,4.74,z+Math.sin(j*.5236)*.695,.039,.47)
    }
    const u=4*s
    shadows.push([u,-9,1.33,.61],[5*s,-17,3.54,.61])
    p(u,.52,-8.563,2.51,.89,.07,walnut)
    for(const k of [-1,0,1]){
      p(u+.79*k,.68,-8.511,.73,.34,.062,ebony)
      p(u+.79*k,.68,-8.47,.68,.29,.056,walnut)
      p(u+.79*k,.68,-8.41,.18,.045,.073,gold)
      p(u+.79*k,.29,-8.51,.68,.31,.06,0x46271d)
    }
    for(let j=0;j<8;j++)p(u+.35,1.06+j*.004,-8.89,.37,.004,.44,0xece0bd).rotation.y=.14*rand()
    p(u+.63,1.108,-8.97,.031,.033,.23,ink).rotation.y=-.3
    for(const [y,d,h] of [[1.087,.32,.065],[1.3,.053,.45],[1.55,.48,.067],[1.63,.18,.13]])ring(u-.55,y,-9,d,h)
    p(u-.55,1.54,-9,.44,.24,.44,0xffda87,'bulb')
    p(s*5,4.42,-17,7.36,.95,.81,green)
    for(const y of [3.95,4.89,5.04])p(s*5,y,-17,7.5,.094,.96,y>5?ebony:gold)
    a.sign(s<0?'C H A R L E S T O W N':'S A V I N G S    B A N K',5*s,4.43,-16.57,6.58,.68,'#18362d','#f4cb75')
    for(let j=0;j<3;j++){
      const x=s*(2.61+j*2.38)
      for(const v of pair){
        p(x+v*1.084,2.6,-16.65,.18,2.69,.52,walnut)
        p(x+v*1.084,2.6,-16.37,.053,2.59,.06,0x99683e)
      }
      p(x,.59,-16.372,1.98,.89,.077,ebony)
      p(x,.59,-16.32,1.83,.73,.059,walnut)
      p(x,.59,-16.28,1.59,.55,.043,0x4a291b)
      for(let k=0;k<=12;k++){
        const t=k*Math.PI/12
        p(x+Math.cos(t)*.77,3.06+.77*Math.sin(t),-16.54,.049,.21,.063,gold).rotation.z=t
        if(k%2===0)p(x+Math.cos(t)*.38,3.06+.38*Math.sin(t),-16.55,.76,.032,.045,gold).rotation.z=t
      }
      p(x,3.06,-16.54,2.09,.063,.075,gold)
      p(x,1.26,-16.71,.65,.045,.4,ink)
      ring(x+.63,1.5,-16.61,.045,.59)
      p(x+.63,1.84,-16.61,.39,.26,.39,0xffdb8a,'bulb')
    }
    const chair=u+s*.54
    shadows.push([chair,-8.15,.34,.34])
    for(const k of pair)for(const n of pair)p(chair+k*.263,.228,-8.15+n*.24,.062,.47,.064,walnut)
    p(chair,.474,-8.15,.64,.081,.59,walnut)
    for(let j=-3;j<=3;j++)p(chair+j*.089,.794,-7.87,.033,.63,.034,walnut)
    p(chair,1.12,-7.87,.68,.112,.08,ebony)
    for(const z of [-3.3,-15.6]){
      ring(s*8.3,.385,z,.69,.729)
      for(let i=0;i<15;i++){
        const q=i*2.4,leaf=p(s*8.3+.32*Math.sin(q),1.24+.36*rand(),z+.32*Math.cos(q),.114,1.15,.14,i%2?0x51693a:0x34482d,'globe')
        leaf.rotation.set(.73*Math.cos(q),0,-.73*Math.sin(q))
      }
    }
    for(const y of [.14,1.03,5.79])p(s*9.91,y,-12.5,.18,.113,25,green)
    p(s*1.49,2.02,-19.83,.39,4.04,.55,stone)
    for(const z of [-6.3,-13.97]){
      p(9.8*s,2.53,z,.18,1.6,1.12,ebony)
      p(9.68*s,2.53,z,.08,1.5,1,gold)
      p(9.61*s,2.53,z,.08,1.39,.89,0xe3d5af)
      for(let i=0;i<8;i++)p(9.56*s,2.88-i*.09,z,.046,.022,.59,walnut)
    }
  }
  for(let i=0;i<=20;i++){
    const t=i*Math.PI/20
    p(Math.cos(t)*1.47,4.04+Math.sin(t)*1.47,-19.83,.4,.247,.55,stone).rotation.z=t
  }
  surface('marble',0xa69483,0,0,-12.5,20,25,'floor',6,[.69,.68,.75])
  for(const s of pair){
    surface('tile',stone,s*10,3.1,-12.5,25,6.2,-s*Math.PI/2,7)
    surface('tile',stone,0,3.1,s<0?-25:0,20,6.2,s<0?0:Math.PI,7)
  }
  finish()
  if(!m.game.mobile){
    const lamp=new m.game.T.PointLight(0xffe1b6,62,13,2)
    lamp.position.set(-3,5,-10);a.group.add(lamp)
  }
}

export function strongroom(m,a){
  const {part:p,surface,lights,shadows,finish}=studio(m,a)
  for(const s of pair){
    for(const z of [-6,-12,-18,-22]){
      lights.push([s*4,4.37,z,4.6,[1.1,1.55,1.71]])
      p(4*s,4.75,z,2.04,.16,.53,ink)
      for(const k of pair)p(4*s,4.65,z+k*.14,1.88,.068,.073,0xccefff,'lit')
    }
    for(let j=0;j<3;j++)p(s*(5.31+j*.31),4.64,-12,.147,.147,24,j===0?0x8a3c27:0x525957,'pipe').rotation.x=Math.PI/2
    for(let i=0;i<15;i++){
      const z=-3.01-i/3
      p(0,2.4-i*.16,z,12.97,.025,.063,gold)
    }
    for(let j=0;j<10;j++)for(let k=0;k<6;k++){
      const z=-9.22-j*.64,y=.43+.65*k,x=s*6.26
      p(x,y,z,.41,.622,.611,k%2?0x576263:0x60696b)
      p(x-s*.22,y,z,.05,.13,.27,ink)
      p(x-s*.25,y+.043,z,.05,.05,.22,gold)
      p(x-s*.22,y-.16,z+.184,.044,.058,.06,0xb49b61)
    }
    p(s*6.29,4.22,-12.1,.54,.15,6.6,ink)
    shadows.push([6.2*s,-12.15,.4,3.31],[4.39*s,-16.6,2.18,.61])
    for(let j=0;j<6;j++)for(let k=0;k<5;k++){
      const x=s*(2.9+j*.62),y=.32+k*.62
      p(x,y,-19.68,.24,.11,.052,0x272521)
      p(x,y,-19.631,.151,.034,.059,gold)
    }
    for(let j=0;j<11;j++){
      p(s*2.66,.25+j*.4,-16.02,.139,.09,.139,gold,'brass').rotation.x=1.571
      p(s*4.55,.23+j*.4,-16.02,3.49,.048,.109,ink)
    }
    surface('tile',0x9a9e95,s*6.5,2.5,-12,24,5,-s*Math.PI/2,4.5,[.78,.93,1.11])
    surface('tile',0x9a9e95,0,2.5,s<0?-24:0,13,5,s<0?0:Math.PI,4.5)
  }
  lights.push([0,2.89,-15,5,[1.32,.92,.46]])
  surface('tile',0x626765,0,0,-12,13,24,'floor',4.5)
  surface('plaster',0x535955,0,5,-12,13,24,'ceiling')
  finish()
  const beam=new m.game.T.PointLight(0xffd493,26,7,2)
  beam.position.set(0,3.94,-13.54);a.group.add(beam)
}

export function vanInterior(m,cabin){
  const {part:p,finish,surface,lights}=studio(m,{group:cabin})
  cabin.name='Getaway cabin'
  for(const s of pair){
    p(s*1.25,.43,.92,.52,.19,2.47,0x473023)
    p(s*1.45,.73,.92,.132,.56,2.44,0x4c3425)
    for(let j=0;j<8;j++){
      const z=-2.56+j*.73
      p(s*1.49,1.1,z,.108,2.19,.069,0xa09a8d)
      p(s*.74,2.21,z,1.48,.076,.089,0xa09a8d)
      p(s*1.38,2.07,z,.069,.37,.089,0xb8b1a1).rotation.z=-s*.77
      for(const y of [.38,.89,2])p(s*1.42,y,z,.034,.048,.048,ink)
      if(j>=4)p(s*1.22,.25,z,.1,.43,.07,ink)
    }
    for(let j=0;j<5;j++){
      const z=-2.02+j*1.04
      p(s*1.525,1.58,z,.035,.84,.99,0x172331)
      p(s*1.496,1.58,z,.026,.73,.88,0x688598,'lit')
      p(s*1.474,1.73,z,.018,.046,.88,0xb9cbce,'lit')
    }
    p(s*.811,1.14,2.82,1.6,2.27,.106,0x5b605f)
    p(s*.811,1.57,2.74,1.24,.82,.088,ink)
    p(s*.811,1.57,2.69,1.13,.72,.059,0x647883,'lit')
    p(s*.17,.88,2.71,.23,.063,.135,0xbab29b)
    p(s*.85,1.53,-1.96,.55,.34,.2,ink)
    p(s*.84,2.02,-2.78,1.58,.49,.11,0x526674,'lit')
    p(s*1.48,2.04,-2.72,.14,.53,.19,ink)
    p(s*.8,1.05,-2.52,1.41,.25,.39,0x23292d)
    p(s*1.18,.99,-2.278,.33,.11,.05,ink)
    for(let i=0;i<5;i++)p(s*(1.04+.064*i),.99,-2.239,.027,.09,.036,0x787778)
  }
  for(const z of [-1.13,1.04]){
    p(0,2.14,z,.74,.106,.39,ink)
    p(0,2.08,z,.64,.071,.29,0xffe4af,'lit')
    lights.push([0,2,z,2.6,[1.3,.93,.45]])
  }
  p(0,2.01,-2.65,.1,.54,.15,ink)
  p(0,1.93,-2.51,.52,.16,.088,ink)
  p(0,1.93,-2.46,.45,.121,.04,0x7d8d91)
  surface('tile',0x393d3e,0,.084,0,3.11,5.6,'floor',2.43)
  finish()
  const light=new m.game.T.PointLight(0xffdb9f,3.1,3.8,2)
  light.position.set(0,2,.19);cabin.add(light)
}