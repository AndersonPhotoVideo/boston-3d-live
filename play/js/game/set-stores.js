import {studio} from './set-surface.js'

const pi=Math.PI
export function warehouse(m,a,n){
  const {part:p,surface,finish,lights,shadows,rand}=studio(m,a),{mobile,T}=m.game
  const violet=[0xc273ef,0x9276eb,0xe577c1,0xda6ffc][n-1]
  const iron=0x392936
  const line=(x,y,z,w,h,d,c)=>p(x,y,z,w,h,d,c,'pipe')
  for(const side of [-1,1]){
    for(const z of [-8,-14,-20]){
      const x=side*4
      shadows.push([x,z,1.15,1.8],[side*6.4,z,.39,.4])
      lights.push([x,1.7,z,5.9,[2.7,.31,4.8]],[side*8,2,z,4.3,[1.3,.44,2.4]])
      p(x,.71,z,2.36,.36,3.61,0x56384a)
      p(x,.88,z,2.22,.065,3.47,0x241924)
      p(x,2.63,z,2.14,.14,3.48,0x42344c)
      p(x,2.29,z,5.3,2.55,1,0x8f439e,'halo')
      p(x,2.556,z,2.06,.02,3.4,violet,'lit')
      for(let k=-4;k<=4;k++)p(x+k*.219,2.536,z,.043,.027,3.34,0xffc2ff,'lit')
      for(const s of [-1,1]){
        for(const y of [.56,.89]){
          p(x+s*1.17,y,z,.063,.052,3.67,0x986779)
          p(x,y,z+s*1.81,2.37,.052,.06,0x8d6176)
        }
        for(const t of [-1,1]){
          p(x+s*1.13,.45,z+t*1.78,.123,.9,.125,iron)
          p(x+s*.89,.36,z+t*1.78,.067,.67,.07,0x533745).rotation.z=-s*.82
          line(x+s*.93,3.41,z+t*1.51,.025,1.48,.025,iron)
        }
      }
      for(let i=0;i<15;i++){
        const u=x+(i%3-1)*.68,v=z+((i/3|0)-2)*.68,h=1.59+rand()*.26
        p(u,1.27,v,.029,.82,.029,0x72623d)
        for(let j=0;j<(mobile?13:22);j++){
          const f=j/(mobile?13:22),t=j*2.4+i*3.1,r=.34-f*.21
          const leaf=p(u+r*.59*Math.cos(t),.99+f*(h-.99),v+r*.59*Math.sin(t),r*2.2,.084,r*.62,f>.79?0xa2a347:rand()>.5?0x698030:0x324725,'leaf')
          leaf.rotation.order='YXZ';leaf.rotation.y=-t;leaf.rotation.z=f*.82-.18
        }
        p(u,h-.036,v,.14,.23,.13,0xad976b,'leaf')
      }
    }
    for(let j=0;j<4;j++){
      const z=-4.4-j*5.6
      for(const t of [-1,1])p(8.41*side,2.65,z+t*1.1,.08,2.66,1.42,0x554761,'lit')
      for(let i=0;i<14;i++){
        const t=2*pi*i/14
        p(7.8*side,2.5+.755*Math.cos(t),z+.755*Math.sin(t),.31,.087,.36,iron).rotation.x=t
      }
      p(7.7*side,2.5,z,.22,.14,.22,0xb68678,'steel').rotation.z=pi/2
      p(8.14*side,2.23,z+2.65,.7,4.46,.44,0x583034)
      line(7.72*side,2.21,z+2.65,.12,4.42,.12,iron)
    }
    const x=side*2.13
    for(let i=0;i<96;i++){
      p(x,.005,-.13-i*.257,.104,.009,.254,rand()>.16?0xc58a36:0x865536)
    }
    line(side*2.22,3.73,-12.5,.12,25,.12,0x733b36).rotation.x=pi/2
    p(side*1.57,1.52,-24.83,.18,3.05,.21,iron)
    p(side*.752,1.42,-24.86,1.47,2.83,.17,0x674338)
    for(const y of [.31,1.38,2.51]){
      p(side*.76,y,-24.739,1.45,.074,.09,0x382526)
      for(let k=0;k<6;k++)line(side*(.16+k*.24),y,-24.68,.044,.04,.044,0xb88b59).rotation.x=pi/2
    }
    line(side*.15,1.25,-24.61,.053,.44,.053,0xd19761)
    p(side*2.33,1.58,-24.84,.53,.73,.32,0x594958)
    line(side*2.32,3.18,-24.83,.085,2.5,.085,0x412931)
  }
  p(0,2.94,-24.83,3.32,.18,.23,iron)
  a.sign('FREIGHT    /    0'+n,0,3.31,-24.82,2.37,.36,'#39232b','#fcd389')
  lights.push([0,3.54,-24.4,3.5,[5,2.2,.6]])
  for(let x=-8;x<8;x+=.68)p(x,4.39,-12.5,.165,.23,25,0x472b2c)
  for(const z of [-1.4,-6.9,-12.5,-18.1,-23.7]){
    p(0,4.09,z,17,.39,.13,iron)
    p(0,3.9,z,17,.055,.39,0x643937)
    line(0,3.69,z,.038,.54,.038,iron)
    line(0,3.52,z,.31,.21,.31,iron)
    line(0,3.41,z,.64,.08,.64,iron)
    p(0,3.37,z,.57,.05,.57,0xffbf71,'bulb')
    p(0,3.27,z,2.82,2.82,1,0xe2934b,'halo')
    p(0,3.3,z,.21,.21,.21,0xffedc7,'bulb')
    lights.push([0,1.41,z,4.5,[2.05,.83,.23]])
  }
  p(2.85,3.55,-12.5,.52,25,.52,0x936e99,'steel').rotation.x=pi/2
  for(let z=-.2;z>-25;z-=.57)line(2.85,3.55,z,.555,.043,.555,iron).rotation.x=pi/2
  p(0,.007,-5.6,13,.013,.18,0x211924)
  for(let i=-65;i<=65;i++)p(i*.1,.015,-5.6,.039,.01,.18,0x896455)
  p(0,.006,-12.5,.24,.01,25,0x19121a)
  for(let i=0;i<250;i++)p(0,.013,-i*.1,.216,.011,.037,0x835851)
  for(const s of [-1,1]){
    surface('brick',0xa45441,s*8.5,2.25,-12.5,25,4.5,-s*pi/2,2.52,[.45,.38,.55])
    surface('brick',0xa45441,0,2.25,s===1?-25:0,17,4.5,s===1?0:pi,2.52,[.45,.38,.55])
  }
  surface('wood',0x623c31,0,4.5,-12.5,17,25,'ceiling',3.4,[.48,.38,.58])
  surface('grow',0x484047,0,0,-12.5,17,25,'floor',5.35,[.45,.36,.64])
  if(!mobile){
    const lamp=new T.PointLight(violet,16,7)
    lamp.position.set(0,2.5,-8);a.group.add(lamp)
  }
  finish()
}

export function rooftop(m,a){
  const {part:p,surface,finish,lights,rand}=studio(m,a)
  p(0,14,-12,120,.1,120,0x1f2139,'lit')
  for(const side of [-1,1]){
    p(side*47,1,-12,.1,27,96,0x1f2139,'lit')
    p(0,1,-12+47*side,96,27,.1,0x1f2139,'lit')
    for(let i=0;i<3;i++){
      const x=side*(11+i*4),z=-11-i*10
      p(x,2,z,3.9,6,3.9,0x201d2a)
      p(x,6,z,2.54,2.2,2.54,0x392b39,'pipe')
      for(const y of [5.25,6,6.86])p(x,y,z,2.64,.08,2.64,0x171420,'pipe')
      p(x,7.2,z,2.81,.23,2.81,0x161629,'pipe')
      p(x,7.42,z,.18,.22,.18,0xff4829,'bulb')
      p(x,7.42,z,1.82,1.82,1,0xc53b18,'halo')
    }
  }
  for(const s of [-1,1]){
    surface('brick',0x883f37,s*7,.49,-13,26,.98,-s*pi/2,2.6)
    p(7*s,.98,-13,.44,.14,26,0x676070)
    for(let z=-2;z>-26;z-=6){
      p(s*6.7,1.13,z,.25,.25,.25,0x3c3540)
      p(s*6.7,1.31,z,.15,.19,.15,0xff7048,'bulb')
      p(s*6.7,1.34,z,1.83,1.83,1,0xc54f29,'halo')
      lights.push([s*6.7,.7,z,3.8,[3,.36,.14]])
      p(s*5.65,.4,z,1.4,.8,2.31,0x35313d)
      for(let j=0;j<7;j++)p(s*4.93,.17+.08*j,z,.05,.04,2.22,0x201d24)
      p(s*5.65,.89,z,1.08,.23,1.08,0x75686e,'steel')
    }
    for(let j=0;j<24;j++){
      const h=1+rand()*10,x=j<12?s*(13+rand()*8):s*(j-12)*3.5,z=j<12?-j*4+9:-36-rand()*6
      p(x,h/2-3,z,4.9,h+6,5,0x1b1b30,'lit')
      for(let k=0;k<h-1;k++)for(let t=-2;t<=2;t++)if(rand()>.62)p(x+(j<12?-s*2.46:t*.86),k,z+(j<12?t*.86:2.52),j<12?.04:.49,.38,j<12?.55:.04,rand()>.5?0xaa7561:0x545b77,'lit')
    }
    p(s*3.55,1.48,-22.26,.15,2.96,.17,0x27212c)
    p(s*3.55,1.37,-23.32,.13,3.54,.15,0x36303b).rotation.x=.68
    p(0,.43,s===1?0:-26,14,.86,.26,0x583739)
    p(0,.88,s===1?0:-26,14,.12,.42,0x84707a)
  }
  for(let x=-6;x<=6;x+=1.2)p(x,.008,-13,.039,.02,26,0x272332)
  surface('plaster',0x524d5d,0,0,-13,14,26,'floor',4,[.6,.62,.94])
  finish()
}
