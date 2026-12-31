import {cover} from './act-cover.js'
import {drag} from './act-buddy.js'

export function stealth(x,routes,{range=10,half=.61,freeze=false,bonus=0,stash=null}={}) {
  const {m,G,h}=x,guards=routes.map((path,i)=>{
    const g=h.guard({fig:i%2?'m4':'m1',wear:'stripes',top:0x232c41,low:0x191d28,hp:62},path)
    x.targets.push(g.a)
    g.cone=m.own(m.props.sector(range,half))
    g.cone.mesh.userData.indoors=true
    return g
  })
  let field,body,alarm=0,noise=0,loud=false,shots=G.host.guns.stats.shots,nearest
  const buttons=[
    m.button('lure',{label:'Throw a coin',also:true,key:'Q',cool:3,run(){
      const p=h.ahead(8)
      h.lure(guards,p,{reach:10,time:4})
      m.sfx('coin',{at:h.at(...p)})
      const coin=x.art.shape(p[0],.03,p[1],.09,.02,.09,0xefca54,'round')
      noise=1
      G.after(2,()=>coin.visible=false)
    }}),
    m.button('subdue',{label:'Takedown',when:()=>!!nearest&&!body,run(){
      if(!nearest)return
      nearest.permanent=true
      m.strike(nearest,999,.3)
      m.sfx('punch',{vol:.32})
      nearest=null
    }}),
    m.button('lift',{label:'Drag body',when:()=>!body&&guards.some(g=>g.a.down&&!g.a.hidden&&m.far(g.a)<2),run:()=>{body=guards.find(g=>g.a.down&&!g.a.hidden&&m.far(g.a)<2)?.a}}),
    m.button('hide',{label:stash?'Hide in sarcophagus':'Hide body',when:()=>!!body&&(!stash||m.far(stash)<2.5),run(){body.hidden=true;body=null}})
  ]
  const off=m.each(dt=>{
    if(m.cut.on)return
    if(body)drag(G,body,dt)
    let seen=false
    nearest=null;noise-=dt
    for(const g of guards){
      const a=g.a
      g.cone.mesh.visible=!a.down&&!a.body
      if(a.down||a.body)continue
      const dx=G.me.x-a.x,dz=G.me.z-a.z,d=Math.hypot(dx,dz)||.01
      const dot=(dx*Math.sin(a.h)-dz*Math.cos(a.h))/d
      const eye=(!freeze||Math.abs(G.me.speed)>.25)&&d<range&&dot>Math.cos(half)&&h.seen(a)
      if(d<1.85&&dot<.24&&h.seen(a)&&(!nearest||d<m.far(nearest)))nearest=a
      for(const fallen of guards){
        const b=fallen.a
        if(!b.down||b.hidden||b===body)continue
        const u=b.x-a.x,v=b.z-a.z,l=Math.hypot(u,v)
        if(l<range*.72&&u*Math.sin(a.h)-v*Math.cos(a.h)>l*Math.cos(half)&&h.looks(h.room(a),h.room(b),.69))seen=true
      }
      if(eye || d<4.8&&Math.abs(G.me.speed)>3.2&&noise<=0&&h.seen(a))seen=true
      g.cone.set(a.x,a.y,a.z,a.h,eye?1:0)
    }
    alarm=Math.min(1,Math.max(0,alarm+dt*(seen?.72:-.4)))
    if(shots!==G.host.guns.stats.shots)alarm=1
    m.meter('notice',{label:'Suspicion',value:alarm,tone:alarm>.5?'bad':'warn'})
    if(alarm>=1){
      loud=true;stop();m.sfx('siren')
      for(const g of guards)if(!g.a.down)m.cast.brawl(g.a,{gun:true,drop:false,power:4})
      field=cover(m,x.targets,x.fx.boxes)
      m.places.arm(1,45);G.host.guns.pick(1)
    }
  })
  let stopped=false
  function stop(){
    if(stopped)return
    stopped=true;off()
    for(const g of guards){g.off();g.a.stopWay(false);m.free(g.cone)}
    for(const b of buttons)b.off()
    m.meter('notice',null)
  }
  return {get loud(){return loud},alert(){alarm=1.4},stop,async finish(){
    stop()
    if(loud){m.free(field);await x.fight([],1,{solo:m.id==="paintjob"})}
    else if(bonus)x.bonus('Unseen',bonus)
    m.v.quiet=!loud
  }}
}
