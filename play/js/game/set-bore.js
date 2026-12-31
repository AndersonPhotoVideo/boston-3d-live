import {studio} from './set-surface.js'

export function bore(m,a,stairs,couch){
  const {surface,lights,part:p,finish,rand,shadows}=studio(m,a)
  const pi=Math.PI,iron=0x211f1b,rust=0x623d2a
  const pipe=(x,y,z,d,l,c)=>p(x,y,z,d,l,d,c,'pipe')
  for(const s of [-1,1]){
    const x=s*3.81
    for(const z of [-2.4,-6.4,-10.4,-14.4,-18.4,-22.4,-26.4,-30.4]){
      p(s*3.86,1.17,z,.19,2.34,.21,iron)
      for(const y of [.2,1.24,2.18]){
        p(s*3.761,y,z,.09,.26,.28,0x483128)
        pipe(s*3.693,y,z,.07,.075,0x8d7154).rotation.z=pi/2
      }
      for(let j=0;j<12;j++){
        const t=(j+.5)*pi/24
        const arch=p(s*3.86*Math.sin(t),2.28+2.11*Math.cos(t),z,Math.hypot(3.86*Math.cos(t),2.11*Math.sin(t))*.138,.15,.25,iron)
        arch.rotation.z=-s*Math.atan2(2.11*Math.sin(t),3.86*Math.cos(t))
      }
      if(s>0){
        p(3.33,2.74,z,.93,.066,.087,0x382a23)
        pipe(3.07,2.52,z,.23,.34,0xffd48d)
        p(3.07,2.53,z,.218,.33,.219,0xffce7c,'lit')
        for(const y of [2.34,2.53,2.72])pipe(3.07,y,z,.31,.04,iron)
        p(3.07,2.52,z,2.41,2.41,1,0xd88335,'halo')
        lights.push([3.07,2.49,z,3.98,[2.38,1.24,.41]])
      }
    }
    for(let i=0;i<(s>0?3:10);i++){
      const t=.48+i*.093,u=s*3.56*Math.sin(t),v=2.28+1.81*Math.cos(t)
      pipe(u,v,-15.5,.118,31,i%3===0?0x453b32:0x272528).rotation.x=pi/2
      for(let z=-2.4;z>-31;z-=4)pipe(u,v,z,.149,.111,0x151314).rotation.x=pi/2
    }
    pipe(s*3.59,2.16,-15.5,.139,31,s<0?0x832718:iron).rotation.x=pi/2
    pipe(s*3.69,.182,-15.5,.12,31,iron).rotation.x=pi/2
    for(let z=-1;z>-31;z-=1.5)pipe(s*3.59,2.16,z,.184,.07,iron).rotation.x=pi/2
    for(const z of [-4,-12,-20,-28]){
      p(x,1.28,z,.29,.88,.59,0x393532)
      p(s*3.64,1.28,z,.06,.77,.53,s>0?0x6a665b:0x773727)
      for(let j=0;j<6;j++)p(s*3.599,1.015+j*.039,z,.022,.016,.35,iron)
      for(const t of [-1,1])pipe(s*3.82,1.25,z+t*.137,.057,2.5,iron)
    }
    if(!stairs){
      for(const z of [-6,-19]){
        p(s*3.86,1.62,z,.13,.586,2.68,0x95754c)
        a.sign(z===-6?'PARK    STREET':'NO   ADMITTANCE',s*3.782,1.62,z,2.6,.521,'#362822','#d6b889',-s*pi/2)
      }
      for(let j=0;j<42;j++){
        const z=-.6-j*.72
        if(s<0)p(0,.013,z,2.42,.086,.233,rand()>.48?0x39261d:0x2c211e).rotation.y=(rand()-.5)*.042
        p(s*.79,.069,z,.28,.036,.14,0x503c33)
        for(const t of [-1,1])p(s*.79+.105*t,.1,z,.048,.054,.052,0x684733)
      }
      p(s*.79,.091,-15.5,.079,.104,31,rust)
      p(s*.79,.151,-15.5,.11,.026,31,0x9f8c79)
      for(let i=0;i<(m.game.mobile?192:473);i++){
        const r=rand()*.13+.035
        p(s*(1.22+rand()*2.43),.022,-rand()*31,r*1.35,r*.55,r,rand()>.67?0x514234:0x302929,'leaf').rotation.y=rand()*pi
      }
    }
    for(let i=0;i<54;i++){
      p(s*(1.31+rand()*2.32),.016,-rand()*30,.065+rand()*.18,.011,.152,rand()>.68?0x998469:0x604e39).rotation.y=rand()*pi
    }
    p(s*1.06,1.41,-30.82,2.066,2.82,.24,0x42352e)
    for(const y of [.17,1.35,2.62]){
      p(s*1.05,y,-30.65,2.08,.12,.116,iron)
      for(let k=0;k<6;k++)pipe(s*(.17+k*.349),y,-30.57,.067,.063,rust).rotation.x=pi/2
    }
  }
  p(0,3,-30.64,.18,.18,.18,0xff2211,'bulb')
  p(0,3,-30.61,2.27,2.27,1,0xec2712,'halo')
  lights.push([0,3,-30,3,[1.4,.06,.02]],[-2.8,1.82,-6,4.96,[1.5,.89,.39]],[-3,2.8,-17,6,[.17,.7,.91]])
  if(couch){
    shadows.push([-3,-8,.74,1.5])
    for(let i=-1;i<=1;i++){
      p(-3,.716,-8+i*.873,1.21,.186,.843,0x75603e)
      p(-3.47,1.04,-8+i*.873,.296,.674,.849,0x624c31).rotation.z=.19
      for(const t of [-1,1])p(-3.31,1.12,-8+i*.873+t*.19,.06,.06,.06,0x39261b,'globe')
    }
  }
  if(stairs){
    for(let i=0;i<14;i++){
      const z=-11.68-i*.7
      p(0,.027+i*.12,z,6,.022,.075,0xe2b657)
      if(i%3===0)for(const s of [-1,1])pipe(s*2.58,.49+i*.12,z,.053,.87,iron)
    }
    lights.push([0,2.7,-21,8,[6.5,5.1,3.1]])
  }
  for(const s of [-1,1]){
    surface('glaze',0xb4a888,s*4,1.15,-15.5,31,2.3,-s*pi/2,2.46,[.28,.34,.36])
    surface('plaster',0x4a4442,0,2.25,s>0?-31:0,8,4.5,s>0?0:pi,3,[.3,.4,.48])
  }
  surface('plaster',0x4a4442,0,2.28,-15.5,10,31,'vault',3,[.4,.46,.52])
  surface('ballast',0x3c3029,0,0,-15.5,8,31,'floor',3.9,[.57,.66,.76])
  finish()
}
