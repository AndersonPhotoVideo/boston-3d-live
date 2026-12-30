import {mission} from './act-story.js'
import {station,rail} from './act-subway.js'
import {stealth} from './act-stealth.js'
const script={"id":"tparty","title":"T Party","by":"fitzy","pay":15000,"after":["hattrick","fowlplay"],"pitch":"Nana hasn't said a word in three days. Fitzy's cure is a party on a stolen train.","dialogue":[[["lenny","I'm not givin' you a train. I'd lose my pension.","firm"],
["fitzy","Three days, Len. She don't even call me an asshole when I leave the fridge open.","wounded"],
["lenny","... I had the chowder. If a key falls off that hook while I'm in the can, I can't be everywhere.","sighs"],
["mike","Take the front handle easy. She pulls left.","from a bench, holding six coats"],
["mack","You can drive a train?","surprised"],
["mike","I slept in one for a year. You pick things up.","shrug"]],
[["fitzy","Lift with your knees!","straining"],
["mack","Fitzy. Your end's got a wheel.","straining"],
["fitzy","Yeah, I put it on. You were late.","caught"],
["tcop","What's in the barrel?","suspicious"],
["fitzy","Soup.","instantly"]],
[["fitzy","It's BYOB! Bring your own bucket! There's no bathroom!","on a seat, toasting"],
["kevin","Babe. I saved you a pole.","arm round Tina"],
["tina","He stood there all the way from South Station so I'd have somethin' to hold on to.","loves him"],
["mack","You're not havin' one?","to Mike"],
["mike","Six years, ked. I hold the coats. Best job at any party. Everybody's gotta come say goodnight to you.","easy"],
["drunk","Is this the Ashmont train?","squinting at the dark"]],
[["pin1","The old broad! Get the old broad!","over the music"],
["dot","Who's he callin' old?","first words in three days"],
["fitzy","Not the keg! Shoot anything but the keg!","behind the keg"],
["sully","Heads down, elbows in. Who needs one?","serving"],
["pin2","Why is there a TUBA?","confused"],
["drunk","So is this the Ashmont train?","politely"],
["mack","It's on fire.","pointing at the flames"],
["drunk","So, yeah.","sitting back down"]],
[["mike","Red handle.","calm over the wind"],
["mack","This one?","pulling"],
["mike","Other red.","calm"],
["mike","I had a blanket in there.","watching it go"]],
[["lenny","Did you find the brake? It's more of a suggestion.","over the radio, muffled"],
["fitzy","I'll be good, I'll be good, I'll be so fuckin' good.","praying"]],
[["dot","Forty years I take this line. First time it was ever early.","wiping her eyes"],
["fitzy","Ah, there she is. I been leavin' that fuckin' fridge open all week.","almost crying"],
["dot","I know. You owe me a gallon of milk. Now find my money.","already somewhere else"]]],"goals":[null,["Get the keg on the train","It gets its own seat"],null,["Clear the train","Four cars. Mind the tuba."],
["Drop the back car","Ask Mike"],
["Stop the train","The line ends. The train doesn't."],null]}

function coats(a,u,v){
  for(let j=0;j<6;j++){
    const c=[0x353347,0x733342,0x847463,0x284040,0x545067,0xaa673c][j]
    a.shape(u,.71+j*.095,v,.74,.164,.52,c,'ball').rotation.y=.14*j
    for(const s of [-1,1])a.shape(u+s*.26,.5+j*.09,v+.04,.13,.58,.17,c,'ball').rotation.z=s*.18
  }
}

function tuba(x,u,v){
  const a=x.art,g=a.cluster(u,1.04,v),gold=0xc69738
  for(let i=0;i<13;i++){
    const r=.109+.448*(i/12)**3
    a.shape(.13,.22+i*.037,0,r,.054,r,gold,'round',g)
  }
  a.shape(.13,.692,0,.49,.014,.49,0x513723,'round',g)
  for(let i=0;i<3;i++){
    a.shape(i*.085-.16,.02,0,.055,.39,.055,gold,'round',g)
    a.shape(i*.085-.16,.232,0,.071,.047,.071,0xe9ddbd,'round',g)
  }
  for(let j=0;j<16;j++){
    const q=j*.392699
    a.shape(.29*Math.sin(q),.32*Math.cos(q),0,.067,.143,.067,gold,'round',g).rotation.z=-q+1.57
  }
  return g
}

function passengers(x,n,fighting){
  const colors=[0xb04a32,0x422f67,0xc49a43,0x46586d,0x5a8132,0x783955]
  for(let i=0;i<n;i++){
    const side=i%2?1:-1,j=Math.floor(i/2),z=-9.46-j*.82
    if(Math.abs(z%12+12)<.6||Math.abs(z%12)<.6)continue
    const look={fig:['m3','f2','m4','f4','m2'][i%5],top:colors[i%6],wear:'plain'}
    x.person('guest'+i,side*1.16,z,-side*1.57,{solid:false,play:fighting?'cower':i%3?'dance':'cheer',look})
  }
}

export default mission(script,"south","night",[
async x=>{
    const {a}=await station(x)
    a.shape(-3.4,1.38,-11.21,.063,.19,.056,0xd8ac48)
    a.shape(-3.4,1.49,-11.21,.13,.13,.07,0xd8ac48,'ball')
    a.sign('STAFF  ONLY',-3.4,1.77,-11.2,.69,.18,'#93211a')
    coats(a,-4.95,-14.22)
    const mike=x.person('mike',-4.23,-15,1.4,{play:'sit'})
    await x.cut({lenny:[-3.53,-10.74,2.45],fitzy:[-2.11,-9.62,-1.04],mack:[-3.94,-9.45,.34]},{
      before:{0:x.m.S.move([1,1.58,18],[.61,1.45,14.7],[-2.79,1.4,10.25],{free:true,t:2.35}),
        2:x.m.S.still([-3.07,1.52,10.6],[-3.4,1.41,11.21],{free:true,t:1.14})},
      shots:{3:x.close(mike,{angle:.38,range:1.74}),5:x.close(mike,{range:1.27,angle:-.34})},
      actions:{2:a=>a.play('point'),3:()=>{mike.play('wave');x.actors.lenny.to(x.h.at(-2.77,-19))}},
      tail:x.m.S.move([-.87,1.4,11.8],[.4,1.6,13.72],[3.8,1.41,22],{free:true,t:1.62,act:()=>x.m.sfx('whoosh')})
    })
  },
  async x=>{
    const t=await station(x)
    x.objective();x.chat(0,3)
    const f=x.person('fitzy',-1.74,-6.98,1.52,{play:'push',solid:false})
    const keg=t.a.shape(.2,.51,-7,.76,1,.76,0x9d9992,'round')
    await x.use(.2,-7,'Lift keg')
    x.move.carry();f.play('push')
    const barrel=t.a.cluster(0,0,0)
    barrel.add(keg);keg.position.set(0,0,0)
    for(const y of [-.43,-.27,.27,.43])t.a.shape(0,y,0,.811,.063,.811,0x393e46,'round',barrel)
    const off=x.m.each(()=>{
      const [u,v]=x.h.mine(),yaw=x.G.me.yaw-x.h.turn
      const dx=Math.sin(yaw),dz=-Math.cos(yaw)
      barrel.position.set(u+dx*.74,.98,v+dz*.74)
      const to=x.h.at(u+dx*1.4,v+dz*1.4)
      if(x.m.gap(f,to)>.34&&!f.way)f.to(to,{speed:3.8,stop:.13,face:x.m.mine()})
      else if(!f.way)f.face('you')
    })
    const sneak=stealth(x,[[[-3,-15],[1,-25]],[[1,-30],[-3,-24]]])
    await t.arrive();await x.use(2,-31,'Give it a seat');off();barrel.position.set(3.4,.74,-31);t.train.add(barrel);x.move.carry(false)
    x.chat(3);await sneak.finish();await t.depart()
  },
  async x=>{
    const a=await rail(x,'south',3)
    passengers(x,46,false)
    tuba(x,-.77,-8.7);coats(a,-1.04,-6.62)
    const pane=a.shape(0,1.6,-34.8,1.56,1.26,.06,0x40526c)
    const glass=x.fx.breakable(pane,'glass')
    const dot=x.person('dot',0,-31.42,Math.PI)
    const mike=x.person('mike',-1,-6,1.62,{hold:'bag'})
    const mack=x.person('mack',.7,-6,-1.56)
    await x.cut({fitzy:[1,-3,-1.5],kevin:[-.6,-4,1.6],tina:[.7,-4,-1.6],mack:[.7,-6,-1.56],drunk:[0,-8,Math.PI]},{
      before:{0:x.m.S.move([0,1.51,21.3],[0,1.69,16],[0,1.26,9],{t:1.76,free:true}),
        3:x.close(dot,{t:2.18}),5:x.close(mack,{t:2.4,range:1.34,act:()=>mack.play('idle')})},
      shots:{4:x.close(mike,{angle:.28,range:1.37,push:.2})},
      tail:x.m.S.still([.27,1.64,32.17],[0,1.6,34.8],{free:true,t:1.4,act:()=>{x.m.sfx('shot');glass.hit();x.m.cut.shake(.3)}})})
  },
  async x=>{
    const a=await rail(x,'south',4)
    x.friend();x.chat(0,5)
    const horn=tuba(x,1.31,-7)
    passengers(x,22,true)
    const lamps=new Map()
    a.group.traverse(b=>{if(b.isMesh&&!lamps.has(b.material))lamps.set(b.material,b.material.color.clone())})
    let dim=false
    const flash=x.m.each(()=>{
      const dark=x.G.time%10>7&&x.G.host.guns.since>.095
      if(dim===dark)return
      dim=dark
      for(const [mat,c] of lamps)mat.color.copy(c).multiplyScalar(dark?.057:1)
    })
    x.m.own({free:flash})
    let clean=true
    x.m.each(()=>{const [r,z]=x.h.mine();if(Math.abs(r)<.65&&z<-6&&z>-9)clean=false;horn.rotation.z=.42+.21*Math.sin(x.G.time*5)})
    for(let i=0;i<4;i++){
      x.targets.length=0
      await x.fight([[-.79,-8-12*i],[.87,-10-12*i]],1)
      await x.go(0,-10-i*12)
    }
    if(clean)x.bonus('Dry shirt')
    const fire=a.group.localToWorld(new x.G.T.Vector3(.67,1.24,-47.25))
    await x.m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[
      x.m.S.move([.35,1.32,39],[0,1.4,42],[.67,1.24,47.25],{free:true,t:2,act:()=>x.fx.blast(fire,2.8)})
    ])
    await x.say(5)
  },
  async x=>{
    const a=await rail(x,'south',2)
    x.objective();x.friend()
    for(const s of [-1,1]){
      const g=x.person('rider'+s,s,-9,Math.PI)
      await x.use(s,-9,'Move forward');g.to(x.h.at(s,-2),{speed:2})
      a.shape(s,.76,-12,.1,.56,.11,0xc92712)
    }
    x.chat(0,2);await x.use(-1,-12,'Pull red');await x.say(2,3);await x.use(1,-12,'Other red',1)
    const rear=a.cluster(0,0,-13.1)
    a.shape(0,1.29,0,3.03,2.71,.32,0x303436,'box',rear)
    a.shape(0,1.63,.18,1.75,.96,.04,0x242126,'box',rear)
    const flames=Array.from({length:12},(_,i)=>a.shape(Math.sin(i*4)*.74,1.37,.213,.24,.47,.043,i%3?'+#ff7423':'+#ffd278','ball',rear))
    for(const y of [.43,2.39])a.shape(0,y,.18,3,.18,.12,0xbe2428,'box',rear)
    for(const s of [-1,1])a.shape(s*.96,.79,.24,.28,.28,.12,'+#ee2612','box',rear)
    await x.m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[
      x.m.S.still([0,1.34,11.46],[0,1.33,21],{free:true,t:2.48,pos:(k,out)=>{
        rear.position.z=-15.13-7*k
        flames.forEach((b,i)=>b.scale.y=.37+.45*Math.abs(Math.sin(k*24+i)))
        out.copy(a.group.localToWorld(new x.G.T.Vector3(0,1.37,-10.6)))
      },act:()=>x.m.sfx('crash')})
    ])
    x.fx.blast(a.group.localToWorld(new x.G.T.Vector3(0,1,-22)),4);await x.say(3)
  },
  async x=>{
    const a=await x.set('south','END OF TRACK',6,35,{open:true,wall:0x191919,trim:0x12151a})
    x.objective();x.chat();x.friend()
    for(const s of [-1,1]){
      a.shape(s*1.59,.13,-18,.21,.26,33,0x878784)
      for(let i=0;i<11;i++)a.shape(s*2.73,2.24,-2-i*3,.22,.24,1.67,'+#edcf94')
    }
    a.shape(0,.68,-33.48,3.87,1.36,1.41,0x3b4546)
    for(const u of [-1,0,1])a.shape(u,1.53,-33.18,.19,.51,.18,0xc62218)
    const end=a.cluster(0,0,-68)
    a.shape(0,2,0,6,4,.35,0x727471,'box',end)
    for(let j=-4;j<=4;j++)a.shape(j*.68,1.48,.2,.38,1.62,.049,j%2?0xf5bf48:0x312d28,'box',end).rotation.z=-.36
    if(x.G.city.one){a.batch();a.pack(end)}
    await x.use(0,-4,'Climb');await x.move.climb(x.h.at(0,-6))
    const chase=[]
    for(const s of [-1,1])for(let j=0;j<8;j++)chase.push(a.shape(s*2.52,2.69,-4*j,.18,.18,.91,'+#fee394'))
    let rate=11
    const travel=x.m.each(dt=>{for(const p of chase){p.position.z+=dt*rate;if(p.position.z>0)p.position.z-=34}})
    for(const z of [-11,-18,-25]){
      a.shape(0,1.59,z,6,.35,.45,0x8f401a)
      await x.go(0,z+2)
      await x.use(0,z+2,'Duck')
      const hero=x.G.host.walker.hero?.S
      if(hero)hero.crouch=true
      await x.go(0,z-1)
      if(hero)hero.crouch=false
    }
    for(let i=0;i<3;i++){await x.work(0,-32,'Hold brake '+(i+1)+'/3',.65);await x.animate(.67,k=>{end.position.z=-68+11*(i+k);rate=11*(1-(i+k)/3)});x.m.sfx('crash');x.m.cut.shake(.4);await x.m.wait(.65)}
    travel()
    await x.m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[x.m.S.move([1.43,1.27,32.53],[1.21,1.32,33.51],[1,1.56,35],{free:true,t:1.34,act:()=>x.m.sfx('crash')})])
  },
  async x=>{
    await rail(x);x.person('mike',-1,-4,1.55);coats(x.art,-1.17,-4.64)
    await x.cut({dot:[0,-5,Math.PI],fitzy:[1,-3.6,-.7],mack:[-.9,-3,.5]},{before:{0:x.m.S.still([0,1.38,8],[0,1.44,5],{t:1.9,free:true})},actions:{0:a=>a.play('cheer'),2:()=>x.actors.mike.play('talk')}})
  }
])
