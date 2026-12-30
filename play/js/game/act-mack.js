export function movement(m) {
  const G=m.game,s=G.state,w=G.host.walker,player=m.cast.player,was=s.heft
  s.heft=true
  w.show(true)
  const previous={haul:s.haul,hold:player.hold}
  function carry(on=true,prop='hamper'){
    player.hold=on?prop:previous.hold
    s.haul=on||previous.haul
  }
  async function climb(to) {
    const hero=w.hero?.S, start=m.mine(),yaw=m.yawTo(start,to)
    if(hero){hero.play='jump';hero.t=0;hero.secs=.78;hero.busy=.65;hero.id++}
    const a=G.here(start),b=G.here(to)
    let t=0
    await m.until(dt=>{
      t=Math.min(1,t+dt/.78)
      const k=t*t*(3-2*t)
      s.yaw=yaw+a.turn;s.x=a.x+(b.x-a.x)*k;s.z=a.z+(b.z-a.z)*k;s.hop=4.8*t*(1-t)
      if(m.room()){const [x,z]=m.room().room(G.there(s.x,s.z));Object.assign(G.host.inside.feet,{x,z})}
      return t===1
    })
  }
  function swing(a,force=6){
    player.punch()
    let t=.19
    const off=m.each(dt=>{if((t-=dt)<=0){off();if(!a.down&&m.far(a)<3){m.strike(a,54,force);m.sfx('punch')}}})
  }
  return m.own({carry,climb,swing,free(){carry(false);s.heft=was;s.hop=0
    if(w.hero?.S)Object.assign(w.hero.S,{crouch:false,scope:false})
    w.show(false);G.host.guns.pick(-1)}})
}
