export function drag(G,a,dt) {
  const p=a.body?.p
  if(!p)return
  const k=1-Math.exp(-dt*10)
  p[0]+=(G.me.x-Math.sin(G.me.yaw)*.92-p[0])*k
  p[2]+=(G.me.z+Math.cos(G.me.yaw)*.92-p[2])*k
}
export function buddy(m,a,{carry='',gun=true}={}) {
  const G=m.game
  let next=0,quiet=0,dragging=false,shots=G.host.guns.stats.shots
  a.friend=true;a.tough=false;a.solid=false
  a.hold(carry)
  const hurt=G.on('hurt',({by})=>{
    if(!by?.mind||a.down||m.far(a)>4)return
    a.play('cower')
    if(Math.random()<.3)a.hurtBy(36,Math.sin(by.h),-Math.cos(by.h),{by:'crossfire'})
  })
  let flinch=0
  const miss=G.on('shot',({by,hit,to})=>{
    if(!by?.mind||hit||!to||a.down||G.time<flinch)return
    const u=to.x-by.x,v=to.z-by.z
    const k=Math.max(0,Math.min(1,((a.x-by.x)*u+(a.z-by.z)*v)/(u*u+v*v||1)))
    if(Math.hypot(by.x+k*u-a.x,by.z+k*v-a.z)>1.25)return
    flinch=G.time+1.6
    a.play('cower');a.ducking=true;quiet=0;next=.86
  })
  const down=G.on('down',({actor})=>{
    if(actor.permanent&&!a.down){quiet=0;a.play('cheer');a.watch(actor)}
  })
  const lift=m.button('pinLift',{label:'Drag Fitzy',when:()=>dragging||a.down&&m.far(a)<2.4,run(){
    if(dragging){m.cast.player.punch();a.revive();a.play('dizzy');m.sfx('punch');dragging=false;lift.label('Drag Fitzy')}
    else {dragging=true;lift.label('Slap awake')}
  }})
  const off=m.each(dt=>{
    if(a.freed||m.cut.on)return
    if(dragging){drag(G,a,dt);return}
    if(a.down)return
    if(G.me.car||a.away){a.hidden=true;return}
    if(a.hidden){a.hidden=false;a.place(m.behind(1.4,1))}
    quiet+=dt
    if((next-=dt)>0)return
    next=.45
    const field=G.state.pinCombat,foe=field?.targets.find(b=>!b.down&&!b.yielded)
    const d=m.far(a)
    if(d>3.1){
      const p=field?.find(G.me,G.me.yaw,3.4)
      const to=p?G.there(p.x-p.dz,p.z+p.dx):m.behind(1.3,1.15)
      a.ducking=false
      a.to(to,{speed:Math.min(5,d),stop:.6})
    } else if(foe){
      a.face(foe.spot)
      a.ducking=true
      if(gun && Math.random()<.24){
        a.hold('gun');a.play('shoot');a.ducking=false
        m.sfx('tick',{at:a.spot})
      } else if(!gun)a.play('punch')
      if(shots!==G.host.guns.stats.shots){shots=G.host.guns.stats.shots;a.play('cower');quiet=0}
    } else if(quiet>10){a.face('you');a.play('shrug');quiet=0}
  })
  return m.own({free(){off();miss();down();hurt();lift.off();a.ducking=false}})
}
