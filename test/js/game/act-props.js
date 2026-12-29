export function vehicle(a,x,z,color=0x242932,long=5.6) {
  const van=a.cluster(x,0,z)
  const box=(x,y,z,w,h,d,c)=>a.shape(x,y,z,w,h,d,c,'box',van)
  box(0,.86,0,2.32,1,long,color)
  box(0,1.77,.53,2.3,1.18,long-1.06,color)
  box(0,1.76,-long/2+1.03,2.19,.8,.05,0x284459)
  for(const s of [-1,1]){
    box(1.16*s,1.78,-long/2+1.81,.04,.7,1.42,0x243849)
    box(.87*s,.82,-long/2-.05,.49,.27,.11,'+#fff3c7')
    box(.99*s,1,long/2+.05,.22,.49,.09,'+#f13824')
    box(.56*s,1.56,long/2+.04,1.04,1.47,.07,0x343739)
    box(.56*s,1.82,long/2+.09,.87,.65,.04,0x151a20)
    for(const k of [-1,1]){
      const q=(long/2-1.06)*k
      a.shape(s*1.05,.48,q,.96,.4,.96,0x141518,'round',van).rotation.z=1.571
      a.shape(s*1.27,.48,q,.52,.055,.52,0x88898a,'round',van).rotation.z=1.571
    }
  }
  box(0,.39,-long/2-.07,2.4,.22,.23,0x999a97)
  box(0,.85,-long/2-.05,1.18,.44,.04,0x0b1013)
  return van
}
export function rain(x,c=0x779854,n=48) {
  const a=x.art
  const bills=Array.from({length:n},(_,i)=>a.shape(Math.sin(i*78)*6,i%5,-2-i%17,.21,.01,.1,c))
  return x.m.each(dt=>bills.forEach((b,i)=>{
    b.rotation.x+=dt*2;b.rotation.z+=dt*Math.cos(i)*3
    b.position.y-=dt*(.5+Math.abs(Math.sin(i)))
    b.position.x+=Math.sin(i+x.G.time)*dt
    if(b.position.y<.04)b.position.y=4.8
  }))
}
export function charge(x,a,b,z,y=1.2) {
  const p=x.art.shape(a,y,z,.23,.36,.14,0xae2220)
  x.art.shape(a,y+.06,z+.08,.12,.08,.04,'+#ffea77')
  x.m.sfx('tick')
  return x.fx.breakable(p,b)
}
export function money(a,x,z) {
  const bag=a.cluster(x,0,z)
  a.shape(0,.25,0,.86,.48,.47,0x1d3326,'ball',bag)
  for(const q of [-.18,.18])a.shape(q,.31,0,.06,.39,.42,0x131615,'box',bag)
  for(let i=0;i<5;i++)a.shape(i*.085-.17,.48,.04,.073,.065,.16,0x8ca682,'box',bag)
  return bag
}
