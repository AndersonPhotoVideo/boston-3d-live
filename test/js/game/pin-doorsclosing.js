import {mission,site} from './act-story.js'
import {station,rail} from './act-subway.js'
import {cover} from './act-cover.js'
function trolley(a,r,z){
  const t=a.cluster(r,0,z)
  for(const [y,h,c] of [[.71,1.23,0x236c47],[1.88,1.17,0x273136],[2.81,.69,0xe9e1cc]])a.shape(0,y,0,2.61,h,11,c,'box',t)
  for(let i=0;i<8;i++)a.shape(0,1.87,-5+i*1.41,2.64,1.28,.11,0xc7c8bc,'box',t)
  return t
}
const script={"id":"doorsclosing","title":"Doors Are Closing","by":"dot","pay":45000,"after":["shotgunwedding"],"pitch":"Kevin, the trophy, and thirty Pinstripes on one trolley. You take the next one.","dialogue":[[["mack","Follow that train!","jumping in"],
["driver","I'm on break.","stirring"],
["mack","The train's movin'.","pointing out of the window"],
["driver","Not my problem till quarter past.","looks; it is"],
["fitzy","I didn't touch nothin'. My ass did.","standing very straight"]],
[["passenger1","Finally. Express.","reading, not looking up"],
["driver","You'll want to lean. LEAN.","soup steady"],
["fitzy","There's a BELL!","at the controls, thrilled"]],
[],
[["driver","Quarter past.","checks his watch"]],
[["kevin","He knew. He looked right at me, that mornin'. And he still said see you later, ked.","looking up, quite calm"],
["mack","Give me the other hand.","straining"],
["kevin","I can't look at her. I can't look at any of you.","shaking his head"],
["mack","You don't get to. He held a door for me. You think he did that so I could drop somebody?","through teeth"]],
[["kevin","Are you gonna kill me?","barely"],
["dot","I thought about it. I made a list.","considering it honestly"],
["dot","They open at seven. They shut at five. You hold that door for every one of 'em. Tomorrow. And the day after that. And when you're old, and I'm dead, you're gonna be standin' here holdin' it.","level"],
["yellow","Oh. Thank you, ked.","going in, pleased"]]],"goals":[null,["Catch them","It isn't supposed to go this fast"],null,null,null,null]}

export default mission(script,"copley","day",[
async x=>{
    const t=await station(x,'copley')
    await t.arrive()
    await x.cut({driver:[1.8,-17,-2.3],mack:[.1,-16,1.28],fitzy:[1,-15,.26]},{actions:{1:a=>a.play('drink'),4:()=>x.m.sfx('door')}})
    await t.depart()
  },
  async x=>{
    const a=await rail(x,'copley',2)
    x.objective();x.chat();x.friend()
    const field=cover(x.m,[],x.fx.boxes)
    x.m.places.arm(0,120);x.G.host.guns.pick(0)
    for(const [i,s] of [-1,1,-1].entries()){
      const z=-7-i*6
      const lever=a.shape(.96*s,1.21,z,.44,1.12,.31,'+#ee3511')
      const target=x.fx.breakable(lever,'glass')
      x.m.mark(x.h.at(.96*s,z),{ring:false,route:false})
      await x.m.until(()=>target.gone,{kind:'press',press:()=>target.hit()})
      x.m.sfx('tick');await x.go(0,z)
    }
    x.m.free(field);x.m.sfx('door')
  },
  async x=>{
    const a=await x.set('kenmore','WESTBOUND',6,30,{wall:0x1e2124,trim:0x171718,open:true})
    x.m.goal('Jump the gap');x.friend()
    await x.use(0,-4,'Climb up');await x.move.climb(x.h.at(0,-6))
    for(let j=0;j<3;j++){
      const z=-9-j*7
      a.shape(0,1.85,z,6,.17,.39,0x514b4c)
      x.targets.length=0;await x.fight([[1,z-3],[-1,z-4]])
      await x.go(0,z+1);await x.move.climb(x.h.at(0,z-2))
    }
  },
  async x=>{
    const a=await x.set('kenmore'),{m,G}=x
    const cars=[-1,1].map(s=>trolley(a,s*2.3,-13))
    const props=['cup','shoe','horn'].map((v,i)=>a.shape(i-1,1,-5,.32,.47,.3,i===2?0xc59a49:0xe8e2d7,'ball'))
    await m.scene(x.h.at(0,0),[m.S.move([6,1,-3],[7,3,-2],[0,2.7,6],{t:5,act:()=>{
      let t=0
      const off=m.each(dt=>{const k=Math.min(1,(t+=dt)/(m.bot?1:4.8))
        for(const p of cars){p.position.z=-15+k*11;p.position.y=4.5*Math.sin(k*Math.PI);p.rotation.z=k*k*1.57}
        props.forEach((p,i)=>{p.position.y=.2+Math.sin(k*Math.PI)*(5+i);p.rotation.x=k*7})
        if(k===1){m.sfx('crash');m.cut.shake();off()}
      })
    }})])
    await x.cut({driver:[0,-2,Math.PI]})
  },
  async x=>{
    const a=await x.set('kenmore'),{m}=x
    const car=trolley(a,-2,-6);car.rotation.z=.84
    const kev=x.person('kevin',0,-5,Math.PI,{play:'hands'}),mack=x.person('mack',0,-3.92,0,{play:'push'})
    const cup=a.shape(.4,1.21,-4.6,.32,.49,.32,0xc99b42,'round')
    await x.cut({},{slow:true,actions:{0:a=>a.play('hands'),1:a=>a.play('push'),2:a=>a.play('point'),3:a=>a.play('push')},
      tail:m.S.two(kev,mack,{t:6,d:1.79,h:1.14,act:()=>{
        let time=0;const off=m.each(dt=>{time+=dt;cup.position.y=Math.max(.16,1.2-time*time*3);cup.rotation.z=Math.min(1.57,time*3);if(time>.63){m.sfx('coin');kev.play('hands');off()}})
      }})})
  },
  async x=>{
    const a=await x.set({...site(x.m,'clinic')})
    const k=x.person('kevin',.8,-1,-1.6)
    x.person('fitzy',2,.9,-1.25)
    x.person('mack',-1,.3,1.35)
    await x.cut({dot:[-.4,-1,1.54],tina:[-.45,1,0],yellow:[0,3,0]},{slow:true,actions:{2:()=>{k.play('push');k.face(x.h.at(0,-2))},3:a=>a.to(x.h.at(0,-2))},tail:x.m.S.close(k,{t:6.4,act:()=>k.play('push')})})
  }
])
