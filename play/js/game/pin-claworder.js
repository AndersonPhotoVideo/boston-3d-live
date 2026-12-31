import {mission} from './act-story.js'
import {auction,hold,wharf} from './set-fishpier.js'

const script={"id":"claworder","title":"Claw and Order","by":"fitzy","pay":60000,"after":["merge"],"pitch":"blow up the guns before they reach the street.","dialogue":[[["mack","Why am I the lobster?"],
["fitzy","I can't do the suit. I'm claustrophobic."],
["mack","Since when?"],
["fitzy","It's a recent thing."],
["mack","You were in a pile of mannequins."],
["fitzy","That's what started it."],
["gus","You gotta wave at people. He waves."],
["mack","And they just let him walk around out there?"],
["gus","Every Sunday. Nobody looks at him."],
["gus","It's embarrassin' for everybody."],
["mack","What?"],
["fitzy","Nothin'."],
["mack","Fitz."],
["fitzy","No, you look good."]],[["guard2","Why's the lobster wearin' work boots?"],
["mack","Union."],
["guard2","Good for him."],
["guard3","Can I get a picture? It's for my kid."],
["guard2","You don't have a kid."],
["guard3","Take the picture, Dennis."]],[["fitzy","You done? I'm in a barrel. There's another guy in here."]],[["pin1","THE LOBSTER'S GOT A GUN!"]],[["fitzy","You wanna do it, or you want me to do it?"],
["mack","You do it."],
["fitzy","You did all the walkin', though."],
["mack","Fitz. Push the button."],
["fitzy","...Huh."],
["fitzy","What's lobster right now? A pound?"],
["mack","Thirty-eight bucks."],
["fitzy","GET THE FUCKIN' BUCKET!"],
["fitzy","Mike would've loved this."],
["mack","He'd have held the bucket."],
["fitzy","He'd have given half of 'em away."],
["mack","Yeah."],
["gus","Oh, kids. That wasn't New York's boat."]]],"goals":[null,["Get to the boat","You're the mascot. Act like it."],
["Put this on the fuel tank","Claws off for this bit"],null,null],"quiet":12000}

const {PI,sin,cos,min,max,hypot}=Math
const shot=(from,look,t=2,act,to,fov=43)=>({from,look,t,act,to,fov,free:true})
const dock=(x,end)=>x.set('pier','BOSTON FISH PIER',26,34,{height:14,noDoor:true,shell:(m,a)=>wharf(m,a,end)},[0,-6])
const hall=(x,back)=>x.set('pier','FISH AUCTION    /    09',18,32,{height:8.3,noDoor:true,shell:(m,a)=>auction(m,a,back)},back?[1.16,-29.76,PI]:[0,-2.03])
function suit(x,claws=true){
  const {m}=x
  m.costume({...m.cast.looks.mascot,wear:claws?'mascot':'deckhand'},{show:0,sleeve:0xb42216})
  m.own({free(){m.costume(null);m.cast.player.hold=null}})
}
async function opening(x){
  const {m}=x
  await m.cast.load()
  await dock(x,false)
  const v=-10.13,look=m.cast.looks.mascot
  const k=x.person('mack',-.16,v,0,{solid:false,look:{...look,fig:'m1',wear:'unzipped',like:'mack'},hold:'larry'})
  const helmet=x.person('larry',-.16,v,0,{look,solid:false})
  helmet.hidden=true
  const f=x.person('fitzy',-.084,-9.356,0,{solid:false,play:'push'}),g=x.person('gus',-1.65,-9.21,1.01,{solid:false})
  m.cast.people.W?.finish()
  f.watch(k);g.watch(f)
  const two=(t,act)=>shot([2.42,1.72,10.97],[-.16,1.45,9.73],t,act,[2.21,1.708,10.896],51)
  const face=()=>shot([-.752,1.79,11.61],[-.156,1.587,10.15],2)
  const fit=()=>shot([1.19,1.73,10.15],[-.108,1.585,9.336])
  const zipped=()=>{k.hidden=true;helmet.hidden=false;helmet.watch(f);f.watch(helmet);f.play('push')}
  await x.cut({},{before:{
    0:[shot([3.69,1.36,13.297],[-.67,1.55,9.285],3.72,()=>f.play('push'),[2.694,1.462,12.18],54),shot([.514,1.25,11.32],[.24,.919,10.086],1.67)],
    4:[shot([.68,1.551,9.682],[-.152,1.294,9.812],2.43,()=>f.play('fetch')),two(1.93,()=>f.play('push'))],
    6:x.close(g,{t:3.69,act:()=>g.play('puff')}),
    9:shot([-.69,1.42,10.612],[-1.641,1.572,9.23],4.142,()=>g.play('puff')),
    10:[two(1.789,()=>f.play('fetch')),shot([.062,1.971,11.946],[-.164,1.89,10.173],1.716,zipped),two(2.15,()=>{f.to(x.h.at(1.03,-9.058),{speed:1.28});helmet.face(x.h.at(1.03,-9.058))}),x.close(f,{t:2.636,act:()=>f.play('idle')})]
  },shots:{0:face(),1:fit(),2:two(),3:fit(),4:face(),5:fit(),6:x.close(g),7:two(),8:x.close(g),9:x.close(g,{angle:-.63}),10:x.close(helmet,{rise:.19}),11:x.close(f),12:two(),13:x.close(f,{angle:-.43})},
  actions:{1:()=>f.play('push'),2:()=>k.watch(f),3:()=>f.play('push'),7:()=>k.watch(g),10:()=>helmet.face(f.spot),11:()=>f.face(helmet.spot),13:()=>f.watch(null)},
  tail:[shot([2.74,1.634,11.02],[.27,1.414,9.114],2.64,()=>{f.to(x.h.at(1.157,-8.408),{speed:1.271});g.watch(f)}),shot([2.278,1.669,8.198],[1.157,1.479,8.479],4.215,()=>{f.face(x.h.at(1,-7.77));f.play('laugh')})]})
}
function patrol(x,id,u,v,yaw){
  return x.person(id,u,v,yaw,{look:{fig:id==='guard2'?'m5':'m1',wear:'stevedore',top:0xc57114,low:0x23334a}})
}
async function walk(x){
  const {m}=x,a=await hall(x,false)
  suit(x);x.objective()
  const guards=[patrol(x,'guard2',1.346,-9.24,PI),patrol(x,'guard3',-1.57,-17.48,PI)]
  m.cast.people.W?.want(guards[0].def,'phone')
  m.cast.people.W?.finish()
  let wave=0,stare=0,seen=false,active=-1,spoken=0
  const marked=new Set()
  const b=m.button('wave',{label:'Wave',key:'Q',also:true,cool:.62,run(){
    wave+=.612
    m.cast.player.body.t=0;m.cast.player.hold='wave'
    if(active>=0&&wave<=1){marked.add(active);guards[active].play('wave')}
  }})
  const stop=m.each(dt=>{
    const [u,v]=x.h.mine()
    wave=max(0,wave-dt*.278)
    if(wave<.189&&m.cast.player.hold==='wave')m.cast.player.hold=null
    active=a.spots.findIndex(p=>hypot(u-p.position.x,v-p.position.z)<2.57)
    if(active>=0){
      const g=guards[active]
      g.face('you')
      stare=max(0,stare+dt*(marked.has(active)?-2:1))
      if(!seen&&(stare>2.21||wave>1)){
        seen=true;g.play('point');g.to(m.mine(),{speed:1.92,stop:1.44})
        m.toast('They noticed you',{tone:'warn'})
      }
    }else stare=max(0,stare-2*dt)
    m.meter('wave',{label:seen?'Spotted':active<0?'Wave':marked.has(active)?'Keep moving':'Wave now',value:min(1,max(wave,stare/2.21)),tone:seen||active>=0?'warn':'good'})
    if(v<-5.53&&!spoken){x.chat(0,3);spoken=1;guards[0].watch('you')}
    if(v<-15.46&&spoken===1){x.chat(3);spoken=2;guards[1].play('cheer');guards[0].hold('phone');guards[0].watch(guards[1]);guards[0].play('phone')}
  })
  for(const [i,u,v] of [[0,-3.672,-13.536],[1,2.689,-24.154]]){
    await x.work(u,v,'Plant charge',2.83)
    a.packs[i].visible=true
  }
  await x.go(.77,-30.611,1.31)
  b.off();stop();m.meter('wave',null)
  m.v.quiet=!seen
}
async function engine(x){
  const {m}=x
  const a=await x.set('pier','ENGINE ROOM',9,21,{height:4.3,noDoor:true,shell:hold},[0,-1.73])
  suit(x,false);x.objective()
  const sleeper=x.person('sleeper',-1.783,-9.981,PI*.5,{play:'sit',solid:false,look:{fig:'m4',top:0x884728,low:0x22303b,wear:'longshore',hair:0x392817}})
  m.cast.people.W?.finish()
  const deck=sleeper.y
  sleeper.floor=()=>deck+.758;sleeper.sit=1;sleeper.sitTo=1
  await x.go(-.361,-8.669)
  await m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[shot([.394,1.936,8.801],[-1.755,1.649,9.964],2.726,()=>sleeper.play('sit'),[-.381,1.978,8.864]),shot([-1.437,1.571,8.969],[-1.778,1.55,9.819],3.732,undefined,[-1.572,1.569,9.19],32)],{face:x.h.turn})
  x.chat()
  await x.work(-.251,-17.612,'Rig fuel tank',3.21)
  a.pack.visible=true
  if(m.v.quiet)x.bonus('Nobody noticed',script.quiet)
}
async function exit(x){
  const {m,G}=x
  const a=await hall(x,true);suit(x)
  if(m.v.quiet){
    m.goal('Walk off the pier')
    m.cast.player.body.t=0;m.cast.player.hold='wave'
    m.each(()=>{if(m.cast.player.body.t>3.66)m.cast.player.body.t=0})
    for(const [u,v] of [[-1.957,-8.635],[2.23,-17.41]])patrol(x,u<0?'guard2':'guard3',u,v,0).watch('you').play('wave')
  }else{
    for(const [mesh,breakUp] of a.loads)x.fx.breakable(mesh,'crate',()=>breakUp())
    m.goal('Clear the auction')
    x.chat()
    const armor=G.state.pinShell={hits:3,stop(){if(!this.hits)return false;this.hits--;m.sfx('tick');m.meter('shell',{label:'Shell',value:this.hits/3,tone:this.hits?'good':'warn'});return true}}
    m.own({free(){delete G.state.pinShell}})
    await x.fight([[-2.13,-23.97],[1.47,-19.013],[-2.112,-14.389],[7.83,-15.788],[.79,-9.448]],1,{solo:true})
    m.meter('shell',null)
  }
  await x.go(0,-1.66)
}
async function weather(x){
  const {m}=x,a=await dock(x,true)
  m.music(null)
  const f=x.person('fitzy',-.786,-10.029,0,{solid:false,hold:'bait'}),k=x.person('mack',.841,-10.058,0,{solid:false,look:{...m.cast.looks.mascot,fig:'m1',wear:'unzipped',like:'mack'}})
  const g=x.person('gus',-.469,-3.054,0,{solid:false}),sal=x.person('sal',-1.329,-5.69,0,{solid:false,look:{fig:'m2',size:.966,wear:'plain',top:0x383134,low:0x24252a,hair:0xaaaaa4}})
  sal.hidden=g.hidden=true
  m.cast.people.W?.want(sal.def,'band')
  m.cast.people.W?.finish()
  const pair=(t,act)=>shot([-.348,1.53,12.931],[.031,1.302,10.02],t,act,[-.119,1.41,12.621],48)
  const back=(t,act)=>shot([-.754,1.467,7.218],[.138,1.662,15.912],t,act,[-.669,1.384,7.673],58)
  const catchShot=(t,act)=>shot([.376,.336,11.866],[.013,.092,11.094],t,act,[.229,.292,11.717],38)
  const bench=(t,act)=>shot([1.639,1.128,12.241],[-.112,.871,10.013],t,act,[1.266,1.137,12.063],46)
  const breathe=(t,act)=>shot([-.056,.923,7.962],[.071,1.258,16.39],t,act,[-.528,1.036,7.596],55)
  const sit=p=>{p.play('sit');p.watch(null)}
  const circle=()=>{
    f.watch(null);k.watch(null)
    for(const [p,s] of [[f,1],[k,-1]]){
      let i=0
      const step=()=>{
        const q=PI*.25*i++
        if(i<=10&&!p.freed)p.to(x.h.at(-s*2.419*cos(q),-10.224-s*1.571*sin(q)),{speed:4.33,through:true,stop:.17}).then(ok=>{if(ok)step()})
      }
      step()
    }
  }
  const seat=(p,u)=>{p.halt();p.place(x.h.at(u,-10.06),x.h.turn-x.G.here(x.h.at(0,0)).turn);p.face(x.h.at(u,-19));p.seat=.075;p.sit=p.sitTo=1;sit(p)}
  const lights=()=>{
    let t=0
    const stop=m.each(dt=>{a.headlights(t+=dt);if(t>3.59)stop()})
    m.own({free:stop})
  }
  const run=[
    back(4.22,circle),shot([4.847,.811,9.479],[0,.941,10.451],2.104,()=>{f.halt();f.play('fall')},[3.841,.732,9.776],59),
    shot([-1.657,.621,12.161],[.123,.864,10.064],3.177,()=>{seat(f,-.614);seat(k,.607)}),
    breathe(4.27)
  ]
  await x.cut({},{slow:true,before:{
    0:[back(3.61,()=>{k.watch(f);f.watch(k)}),shot([-.193,1.614,10.868],[-.727,1.174,10.174],1.814,()=>f.play('text'))],
    4:[shot([-.216,1.584,10.773],[-.721,1.198,10.129],1.281,()=>{f.play('text');k.watch(null);f.watch(null)}),
       shot([2.827,1.557,7.272],[-.314,4.467,20.807],3.18,()=>{a.detonate();f.hold('');k.play('cower');f.play('cower')},[2.751,1.573,7.772],62),
       pair(2.105,()=>{k.play('idle');f.play('idle');a.rain()}),catchShot(2.16,()=>{f.watch(x.h.at(0,-11.161));k.watch(x.h.at(0,-11.161))})],
    5:[shot([-2.819,.27,11.48],[.71,.653,10.421],2.391,()=>{a.rain(true);f.play('shrug');k.play('hands')},undefined,56),shot([2.207,3.859,12.729],[.13,.09,9.834],2.827)],
    7:pair(2.918,()=>{k.watch(f);f.watch(k)}),
    8:run,9:bench(4.562,()=>k.watch(f)),12:[breathe(5.131),shot([.09,1.531,15.748],[0,1.129,6.13],4.22,lights,undefined,86),
       shot([-3.39,1.17,8.77],[-1.31,1.197,5.751],2.814,()=>{sal.hidden=false;sal.to(x.h.at(-1.802,-7.083),{speed:.947,stop:.104})}),
       shot([-1.268,.255,8.143],[-1.841,.14,7.39],2.137,()=>sal.play('fetch')),
       x.close(sal,{t:2.889,act:()=>{a.band.visible=false;sal.hold('band');sal.play('text')}}),
       shot([-.509,1.217,9.165],[-1.792,1.284,7.133],2.539,()=>{sal.play('idle');sal.hold('');g.hidden=false;a.open()})]
  },shots:{0:pair(),1:x.close(k),2:x.close(f),3:x.close(k,{angle:-.47}),4:x.close(f),5:pair(),6:x.close(k),7:x.close(f,{range:1.67}),8:bench(),9:shot([.156,.839,11.514],[.596,.812,10.069],3,undefined,[.176,.823,11.31],33),10:shot([-.203,.947,11.641],[-.614,.903,10.048],3,undefined,[-.21,.923,11.46],32),11:bench(),12:shot([-.417,1.56,4.754],[-.462,1.55,3.05],3,undefined,[-.454,1.539,4.371],32)},
  actions:{0:()=>f.play('text'),2:()=>f.play('text'),4:()=>f.play('idle'),6:()=>k.play('idle'),7:()=>f.play('cheer'),8:sit,9:sit,10:sit,11:sit,12:()=>g.play('idle')},
  tail:shot([-.429,1.592,4.153],[-.473,1.538,3.05],4.272,()=>g.watch(sal),[-.529,1.562,3.988],31)})
}
export default mission(script,'pier','night',[opening,walk,engine,exit,weather])
