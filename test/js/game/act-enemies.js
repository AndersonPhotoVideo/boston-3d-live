import {cover} from './act-cover.js'

export async function firefight(m,list,fx,{gun=1,goal,after,lines=[],noQuarter=false}={}) {
  const G=m.game, armed=gun>=0, guns=G.host.guns
  if(goal)m.goal(...goal)
  if(lines.length)m.chat(lines)
  const field=cover(m,list,fx.boxes)
  if(armed){m.places?.arm?.(gun,gun===2?36:90);guns.pick(gun)}
  else guns.pick(-1)
  for(const [i,a] of list.entries()){
    a.permanent=true
    a.role=i%4
    if(a.down||a.yielded)continue
    if(!a.mind)m.cast.brawl(a,{gun:armed,power:(armed?6:7)*m.ease,brave:.74,drop:false})
    a.mind.wait+=i*.32
  }
  let last, elapsed=0
  const off=m.each(dt=>{
    elapsed+=dt
    const live=list.filter(a=>!a.down&&!a.yielded)
    for(const a of list){
      if(a.down){
        if(!a.fallen){
          a.fallen=elapsed
          if(armed)m.pool(a.spot,{colour:'#691e21',r:.23,opacity:.7,y:.014})
        }
        if(elapsed-a.fallen>6 && (a.x-G.me.x)*Math.sin(G.me.yaw)-(a.z-G.me.z)*Math.cos(G.me.yaw)<-1){
          a.fade=Math.max(0,a.fade-dt*2)
          if(!a.fade)a.hidden=true
        }
        continue
      }
      const b=a.mind
      if(!b||!armed)continue
      a.ducking=b.state==='hide' && a.v<.8
      if(a.hp<a.most*.4 && !a.panic){
        a.panic=true
        if(!noQuarter && live.length===1 && list.length>2){
          b.end();a.yielded=true;a.solid=false;a.hold('');a.play('hands');continue
        }
        a.play('hot');b.state='hide';b.cover=b.findCover();b.t=0;b.hideFor=1.6
      }
      if(b.state!=='close'||a.body||!a.steer_)continue
      const x=G.me.x-a.x,z=G.me.z-a.z,d=Math.hypot(x,z)||1
      if(d<3)continue
      const flank=a.role===1?1:a.role===2?-1:0
      if(!field.clear(a,G.me)||a.role===3&&d>7||flank&&elapsed<3){
        const q=Math.atan2(x,-z)+flank*.74
        a.steer_[0]=Math.sin(q)*3.3;a.steer_[1]=-Math.cos(q)*3.3
      }
    }
    const nearest=live.sort((a,b)=>m.far(a)-m.far(b))[0]
    if(nearest!==last){last=nearest;if(last)m.mark(last,{ring:false,route:false,icon:'target',colour:'#ff5540'})}
    after?.(live,elapsed)
  })
  await m.until(()=>list.every(a=>a.down||a.yielded),{kind:'brawl',list,hit:a=>{if(!a.yielded)m.strike(a,999)}})
  off();m.free(field);m.unmark();guns.pick(-1)
}
