import {cover} from './act-cover.js'

export function saddle(x,rider,side,z,yaw=0) {
  const b=x.m.actor('horse',x.h.at(side,z),x.h.turn+yaw,{exact:true,tough:true})
  b.safe=true
  if(rider)b.mount(x.actors[rider]||x.person(rider,side,z,yaw))
  return b
}

export function cavalry(x,armed=true) {
  const {m,G}=x,ride=m.cast.ride,guns=G.host.guns
  const b=saddle(x,null,0,0)
  b.rideable=true
  m.cast.mount(b)
  const crew=[saddle(x,'duggan',-3,0),saddle(x,'fitzy',3,1)]
  if(armed){
    const field=cover(m,x.targets,x.fx.boxes)
    field.horse=b
    m.places.arm(1,100)
    guns.pick(1)
    ride.rider?.hold('gun')
  }
  for(const [i,c] of crew.entries()){
    c.steered=(_,dt)=>{
      const side=i?2.2:-2.2,lag=i?3:-1.7
      const dx=G.me.x+Math.cos(b.h)*side-Math.sin(b.h)*lag-c.x,dz=G.me.z+Math.sin(b.h)*side+Math.cos(b.h)*lag-c.z
      const gap=Math.hypot(dx,dz)
      c.v=Math.min(13,gap*2.6)
      if(gap>.15)c.h=Math.atan2(dx,-dz)
      c.mx=c.vx=Math.sin(c.h)*c.v;c.mz=c.vz=-Math.cos(c.h)*c.v
      G.city.world.moveWalker(c,c.vx*dt,c.vz*dt,.45)
      if(b.act==='leap'&&!c.act)c.play('leap')
    }
  }
  m.each(()=>{
    if(ride.on===b&&ride.rider){
      ride.rider.sidearm=armed&&guns.now>=0
      ride.rider.shotKick=Math.max(0,1-guns.since*6)
      ride.rider.aimTurn=Math.max(-1,Math.min(1,Math.sin(G.me.yaw-b.h)))
    }
  })
  m.own({free(){if(ride.on===b)ride.dismount();guns.pick(-1)}})
  return b
}
