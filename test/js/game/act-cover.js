const {sin,cos,hypot,min,exp} = Math

export function cover(m, targets, boxes = []) {
  const G = m.game, s = G.state, {guns,walker,inside} = G.host, hero = walker.hero?.S
  const prefs = G.keep('pinControls',{assist:true})
  let lock, candidate, scan = 0, peek = 0, t = 0, aiming = false
  const origin=new G.T.Vector3(),dir=new G.T.Vector3()
  function reach(x,y,z,u,v,w,d) {
    origin.set(x,y,z);dir.set(u,v,w)
    for(const b of boxes)if(!b.gone&&b.kind==='car'){
      const r=b.ray(origin,dir)
      if(r>0)d=Math.min(d,r)
    }
    if (inside.on) return inside.world.reach(x,y,z,u,v,w,d)
    const world = G.city.world
    for (let r=.2;r<d;r+=.2) {
      const X=x+u*r,Z=z+w*r
      if (world.buildingAt(X,Z) || y+v*r < G.ground(X,Z)+1.35 && G.life?.traffic?.hit(X,Z,.04)) return r
    }
    return d
  }
  function find(a, heading, far=3) {
    let best, cost=far+1
    for(let i=-6;i<=6;i++) {
      const q=heading+i*.26, dx=sin(q),dz=-cos(q), h=a.y+.72
      const r=reach(a.x,h,a.z,dx,0,dz,far)
      if(r===far || r+Math.abs(i)*.18>=cost) continue
      const step=Math.max(0,r-.48)
      best={x:a.x+dx*step,z:a.z+dz*step,dx,dz,high:reach(a.x,h+.77,a.z,dx,0,dz,far)<=r+.1}
      cost=r+Math.abs(i)*.18
    }
    return best
  }
  function shoulder(p) {
    if(!p.high)return 0
    for(const step of [.48,.76,1.02])for(const sign of [1,-1]){
      const x=-p.dz*sign,z=p.dx*sign,y=G.me.y+1.42
      if(reach(p.x,y,p.z,x,0,z,step+.23)<step+.22)continue
      if(reach(p.x+x*step,y,p.z+z*step,p.dx,0,p.dz,1.3)>1.25)return sign*step
    }
    return 0
  }
  function release() {
    peek=0
    lock=null
    if (hero) hero.crouch=false
    button.label('Cover')
  }
  const button=m.button('pinCover',{label:'Cover',key:'Q',also:true,when:()=>!s.pinCombat?.horse&&!!(lock||candidate),run(){
    if(lock) return release()
    if(!candidate) return
    lock={...candidate,side:shoulder(candidate)}
    button.label('Leave cover')
    m.sfx('whoosh',{vol:.3})
  }})
  const api=s.pinCombat={
    targets,boxes,find,reach,
    get help(){return prefs.assist && (aiming || G.mobile || m.ui?.touch)},
    get blind(){return lock && !hero?.scope && !m.ui?.touch && guns.held},
    protectedFrom(a){return !!lock && peek<.32 && (a.x-s.x)*lock.dx+(a.z-s.z)*lock.dz>.35 && !api.clear(G.me,a,.72)},
    clear(a,b,h=1.32) {
      const x=b.x-a.x,z=b.z-a.z,d=hypot(x,z)||.01
      return reach(a.x,a.y+h,a.z,x/d,0,z/d,d)>=d-.05
    }
  }
  const off=m.each(dt=>{
    if((scan-=dt)<=0){scan=.14;candidate=find(G.me,s.yaw)}
    const want=hero?.scope||guns.held
    if(want&&!aiming) t=.26
    aiming=!!want
    t-=dt
    api.pull=t>0
    if(!lock) return
    const w=s.wish
    if(s.burst||w && (w.x*lock.dx+w.z*lock.dz)<-.65) return release()
    if(w&&peek<.2){
      const along=Math.max(-1.9,min(1.9,w.z*lock.dx-w.x*lock.dz))*dt
      if(Math.abs(along)>.0001){
        const x=lock.x-along*lock.dz,z=lock.z+along*lock.dx
        if(reach(x,G.me.y+.72,z,lock.dx,0,lock.dz,.78)>.76)return release()
        if(hypot(s.x-x,s.z-z)<.56){lock.x=x;lock.z=z}
      }
    }
    const pop=(hero?.scope || (G.mobile||m.ui?.touch) && (guns.held||guns.since<.5))&&!guns.loading
    if(pop&&peek<.01)lock.side=shoulder(lock)
    peek+=((pop&&(!lock.high||lock.side)?1:0)-peek)*(1-exp(-15*dt))
    if(hero) hero.crouch=peek<.45
    const side=peek*lock.side, k=1-exp(-dt*17)
    const dx=(lock.x-side*lock.dz-s.x)*k,dz=(lock.z+side*lock.dx-s.z)*k
    if(inside.on) inside.world.moveWalker(s,dx,dz)
    else G.city.world.moveWalker(s,dx,dz,.29)
  })
  return m.own(Object.assign(api,{free(){if(s.pinCombat!==api)return;release();off();button.off();delete s.pinCombat}}))
}
