import {bore} from './set-bore.js'
import {mission,site} from './act-story.js'
import {stealth} from './act-stealth.js'
function umbrella(a,b,z){
  const u=a.cluster(b,0,z)
  a.shape(0,.63,0,.11,1.12,.11,0x242d32,'round',u)
  a.shape(0,1.25,0,.036,.25,.036,0x945f36,'round',u)
  a.shape(.05,1.37,0,.14,.04,.04,0x945f36,'box',u)
  return u
}
function tunnel(x,stairs=false,couch=false){return x.set('park','PARK ST.    •    NO SERVICE',8,31,{wall:0x3e3835,floor:0x242324,trim:0x28282b,glow:'+#514036',noDoor:true,shell:(m,a)=>bore(m,a,stairs,couch),build(a){
  if(stairs){
    a.kit.floors.push({ring:[[-3,-11.65],[3,-11.65],[3,-21.45],[-3,-21.45]],y:0,y1:1.68,a:[0,-11.65],b:[0,-21.45]})
    a.kit.floors.push({ring:[[-3,-21.45],[3,-21.45],[3,-29],[-3,-29]],y:1.68})
    return
  }
  if(x.G.city.one)return
  for(let j=0;j<42;j++)a.shape(0,.02,-.6-j*.72,2.44,.065,.22,0x342b28)
  for(const s of [-1,1]){
    for(let j=0;j<9;j++)a.shape(s*(3.52-j*.147),2.14+Math.sin(j*.16)*1.43,-15,.126,.109,30,j===2?0x663f32:0x141416)
    for(let i=0;i<30;i++){
      a.shape(s*3.94,1.21,-.5-i,.066,2.29,.974,i%4?0x807867:0x736d61)
      if(i%5===0)a.shape(s*3.87,1.65,-.5-i,.07,1.6,.16,0x332c28)
    }
    for(let i=0;i<13;i++)a.shape(s*3.88,.13+i*.173,-15,.062,.014,30,0x272725)
    a.shape(s*3.79,.72,-15,.36,.24,30,0x2c251d)
    for(const z of [-6,-19])a.sign(z===-6?'PARK    STREET':'NO   ADMITTANCE',s*3.79,1.53,z,2.4,.58,'#463b32','#c1ac85',-s*1.57)
  }
  for(const s of [-1,1])a.shape(s*.79,.04,-15,.09,.08,30,0x99918a)
  for(let i=0;i<7;i++)for(let j=-5;j<=5;j++){
    const q=j*.255
    a.shape(3.83*Math.sin(q),1.17+3*Math.cos(q),-3-i*4,.99,.34,.51,j%2?0x804233:0x71382f).rotation.z=-q
  }
  a.batch()
}})}
const script={"id":"ratrace","title":"Rat Race","by":"mike","pay":45000,"after":["bingo"],"pitch":"Nana's book is in a tunnel with no trains on it, and one person in Boston has the way in.","dialogue":[[["mike","What time is it, ked?","cheerful"],
["mack","Five past four.","checking"],
["mike","Good. I told her I'd come in early for once.","nods"],
["fitzy","What's down there?","looking at the door"],
["mike","A couch. Little bit of a walk to the fridge.","unlocking it"],
["kevin","Hey, Fitzy. You fellas goin' in now or do I got time to come with?","on the phone, too casual"],
["fitzy","Aw, you missed us by a second. Love you, Kev!","happily"]],
[["mike","Lenny dragged that down here on the Green Line. Had to buy it a ticket.","tour guide"],
["fitzy","What IS that?","sniffing"],
["mike","That's nineteen seventy-four.","fondly"],
["mike","See that rat? That's Kevin. I don't trust him.","pointing the light at a rat"],
["fitzy","Which one?","squinting"],
["mike","The one that's always around when somethin' goes missin'.","not smiling, walking on"],
["mack","You name all of 'em?","after a beat"],
["mike","Just the ones I'm worried about.","easy"]],
[["pin1","What was that?","jumping"],
["pin2","Rat.","bored"],
["pin1","Then how come it knew my name?","listening"]],
[["brock","Look at you. Ten minutes early. I owe somebody twenty bucks.","warm, pleased"],
["mack","Who told you?","very still"],
["brock","You got a big family, pal. Somebody's always broke.","cheerful"],
["mike","That's a lot of drums, ked.","quiet, to Mack"]],
[["mike","Left! Under the pipe! Other left, Fitzy!","calling it"],
["fitzy","I hate the T! I hate the T! I'm gettin' a CAR!","terrified"],
["mike","Up you get. I got you. I got you.","hauling him up"],
["pin3","Don't shoot the guy with the umbrella! That's the coffee guy!","over the noise"]],
[["mack","Come on. Come on, come on.","reaching"],
["mike","There's no wheel on your side, ked.","looking at the wheel"],
["mack","Then we leave it open and we all run.","fast"],
["mike","I slept on those stairs, Mack. I know how far it gets.","gentle"],
["mike","What time is it, ked?","easy, like he's asking for the bus"],
["mack","Quarter to five.","can hardly say it"],
["mike","Huh. I would've made it today.","small, surprised smile"],
["mike","Give that back to Lenny. Tell him it was mine.","kind"]],
[],[["denise","Cuttin' it close, Mike!","brightly, not looking up"],
["denise","I'll give him till quarter past.","after a long time"],
["denise","It still says pending.","reading the screen, very quiet"],
["denise","I don't have to do anythin'. It'll just... It goes back by itself.","hands off the keys"],
["mack","This is his. He gave me this the first day I met him. Could you put it in there?","setting two hundred dollars on the counter"]]],"goals":[null,["Follow Mike","Mind the third step"],
["Get to the cage","They can't see past their own lamps"],null,["Get out","Stay with Mike"],null,null,null],"memorial":true}

export default mission(script,"park","day",[
async x=>{
    const a=await x.set('park')
    a.shape(-1.4,1.42,-3.21,2.33,2.84,.18,0x343638)
    a.shape(-1.4,1.28,-3.04,2.07,2.56,.18,0x666863)
    a.shape(-.68,1.07,-2.91,.24,.053,.15,0x35332e)
    a.sign('MBTA   /   EMPLOYEES ONLY',-1.4,1.93,-2.92,1.33,.28,'#922e28')
    umbrella(a,-1.6,-2)
    const mike=x.person('mike',-1.3,-2,2.1),fit=x.person('fitzy',1,-2,-1.45)
    await x.cut({mike:[-1.3,-2,2.1],mack:[0,-1,-.95],fitzy:[1,-2,-1.45]},{before:{0:x.close(mike,{range:1.13,t:1.8}),5:x.close(fit,{t:1.34,act:()=>fit.play('phone')})},shots:{5:x.close(fit,{range:1.49})},tail:x.close(mike,{t:1.72,act:()=>mike.play('idle')}),actions:{0:a=>a.play('point'),4:a=>a.play('push'),5:()=>x.actors.fitzy.play('phone')}})
  },
  async x=>{
    const a=await tunnel(x,false,true)
    x.objective();x.friend()
    const mike=x.person('mike',0,-5,0)
    a.solid(-3,-8,1.5,3,.7,0x564633)
    a.shape(-3.65,.82,-8,.38,1.13,3.18,0x514233)
    for(const s of [-1,1]){
      a.shape(-3,.59,-8+s*1.44,1.47,.86,.26,0x473c2e)
      const rat=a.cluster(s,.121,-16)
      a.shape(0,0,0,.17,.19,.34,0x463831,'ball',rat)
      a.shape(0,.022,.18,.145,.128,.196,0x68544c,'ball',rat)
      a.shape(0,-.067,-.29,.024,.023,.32,0x986f68,'box',rat)
      for(const k of [-1,1])a.shape(k*.056,.093,.14,.064,.071,.038,0x996c5e,'ball',rat)
      x.m.each(()=>rat.position.x=s*(1+.32*Math.sin(2*x.G.time)))
    }
    for(const [i,z] of [-9,-17,-26].entries()){
      mike.to(x.h.at(0,z),{speed:1.27})
      x.chat([0,3,6][i],[3,6,8][i])
      await x.go(0,z+1.6);await x.m.hold(mike.to(x.h.at(0,z),{speed:1.4}))
      mike.play('point')
    }
  },
  async x=>{
    const a=await tunnel(x)
    x.objective();x.friend()
    const mike=x.person('mike',1,-3,0)
    for(const z of [-8,-17,-24]){
      const pool=a.shape(0,.11,z,4.1,.008,4.88,'+#67472b','round')
      if(x.G.city.one){
        pool.material=pool.material.clone()
        x.m.own({free:()=>pool.material.dispose()})
        pool.material.transparent=true;pool.material.opacity=.18;pool.material.depthWrite=false
        a.shape(1.64,3.31,z,.04,1.69,.04,0x292320)
        a.shape(1.64,2.522,z,.51,.076,.51,0x40352a,'round')
      }
      const lamp=x.fx.breakable(a.shape(1.64,2.31,z,.42,.37,.43,'+#fff1af',x.G.city.one?'round':'box'),'lamp',()=>pool.visible=false)
      x.m.button('wick'+z,{label:'Kill lamp',when:()=>!lamp.gone&&x.m.far(x.h.at(1.64,z))<2,run:()=>lamp.hit()})
    }
    const s=stealth(x,[[[-2,-10],[1,-21]],[[2,-20],[-1,-26]]],{bonus:9000,range:6.2})
    const trick=x.m.button('rat',{label:'Rat noise',run:()=>{trick.off();mike.play('wave');x.m.sfx('tick',{rate:2});for(const g of x.targets)g.to(x.h.at(3,-18));x.chat()}})
    await x.go(-1,-27);await s.finish()
  },
  async x=>{
    const a=await tunnel(x)
    for(const s of [-1,1]){
      for(const k of [-1,1])a.shape(k*.25,.31,-14+s*.22,.04,.62,.04,0x898884)
      for(let i=0;i<24;i++)a.shape(1.94*s,1.68,-12-i*.21,.037,3.37,.037,0x57555a)
      a.shape(3*s,.55,-15,.051,.042,24,0x120f11)
    }
    a.shape(0,.6,-14,.65,.09,.65,0x746750)
    a.shape(0,.68,-14,.16,.035,.28,'+#59e2ed')
    for(const s of [-1,1])for(let i=0;i<12;i++)a.shape(3*s,.7,-5-2*i,.88,1.4,.88,0x99342b,'round')
    await x.cut({mack:[0,-13,0],mike:[1.3,-14,-2.1],fitzy:[-1,-13,1.4]},{
      before:{0:x.m.S.still([.32,1.13,13.79],[0,.68,14],{t:1.8,free:true,act:()=>x.m.sfx('phone')}),3:x.m.S.move([2,1.2,6],[2,1.3,10],[3,.7,18],{t:2,act:()=>x.m.sfx('engine-start')})},actions:{0:a=>a.play('phone')}})
  },
  async x=>{
    const a=await tunnel(x),f=x.friend(),mike=x.person('mike',1,-3,0)
    x.chat(0,2)
    for(let i=0;i<3;i++){
      const z=-8-i*8
      const drum=x.fx.breakable(a.shape(-3,.69,z+4,1,1.38,1,0xa23022,'round'),'drum')
      x.targets.length=0
      mike.to(x.h.at(1,z),{speed:3})
      await x.fight([[-1,z-3],[2,z-4]])
      await x.go(0,z)
      drum.hit()
      if(i===1){f.knock(0,1,1);mike.to(f.spot,{speed:3});x.chat(2);await x.m.wait(2);f.revive()}
    }
    mike.play('hurt')
  },
  async x=>{
    const a=await tunnel(x),{m,G}=x
    m.music(null)
    const door=a.cluster(-4.44,0,-10)
    a.shape(0,2,0,8.14,4,.3,0x343b40,'box',door)
    for(let i=0;i<6;i++)a.shape(-3+i*1.1,2,.2,.09,4,.1,0x1b1d1e,'box',door)
    const wheel=a.cluster(-1,1.4,-9.65)
    for(let i=0;i<6;i++)a.shape(0,0,0,.055,1,.062,0x9d432c,'box',wheel).rotation.z=i*.524
    for(let i=0;i<24;i++){
      const q=i*Math.PI/12
      a.shape(Math.sin(q)*.52,Math.cos(q)*.52,0,.157,.071,.084,0xa45635,'box',wheel).rotation.z=-q
    }
    for(let i=0;i<7;i++)for(const y of [.27,2.86])a.shape(-3.31+i*1.09,y,.184,.092,.092,.067,0x676364,'ball',door)
    const heat=a.shape(0,1.8,-22,8,4,.05,'+#ff7f25')
    const u=umbrella(a,.91,-10.7)
    const mike=x.person('mike',.65,-10.77,Math.PI),mack=x.person('mack',.36,-9.2,.14)
    x.person('fitzy',1.65,-7,0,{play:'cower'})
    const dust=Array.from({length:49},(_,i)=>a.shape((i*5.76)%7-3.5,4.5,-9.67+i%5*.13,.037+i%3*.018,.08,.06,0xb4a585))
    const shut=m.S.move([1.91,1.58,8.12],[.51,1.41,8.78],[.16,1.37,10],{free:true,t:10.4,act:()=>{
      mack.to(x.h.at(-1.56,-8.3),{speed:2.8})
      let t=0,knock=false,hit=false
      const off=m.each(dt=>{
        t+=dt;const k=Math.min(1,t/1.65);door.position.x=-4.44+4.44*k;wheel.position.x=-1+k
        wheel.rotation.z=Math.PI*6*Math.min(1,Math.max(0,(t-1.7)/3.6))
        if(t>5.9&&!knock){knock=true;m.sfx('punch',{vol:.3,rate:.72})}
        if(t>7&&!hit){hit=true;m.sfx('boom',{rate:.54});m.cut.shake(.5);heat.visible=false}
        if(t>7)for(const [i,b] of dust.entries())b.position.y=Math.max(.03,4.5-(t-7)**2*(1.2+i%5))
        if(t>10)off()
      })
    }})
    await x.cut({},{slow:true,skip:!m.first,shots:{
      0:x.close(mack,{angle:.31,range:1.07}),1:x.close(mike,{angle:-.36,range:1.15}),
      4:x.close(mike,{range:1.16,push:.13}),5:x.close(mack,{range:1.12,angle:.47}),6:x.close(mike,{range:1.03,push:0})
    },before:{
      3:x.close(mack,{t:1.93,act:()=>mack.play('idle')}),
      4:x.close(mike,{t:3.8,range:1.47,act:()=>mike.play('lean')}),
      5:x.close(mack,{t:2.43,range:1.14,act:()=>mack.play('idle')}),
      7:m.S.still([1.52,1.4,9.88],[.91,1.28,10.7],{free:true,t:2.43})
    },actions:{
      0:a=>a.play('point'),1:a=>a.play('push'),7:()=>{mike.play('point');let t=0;const off=m.each(dt=>{t+=dt;u.position.z=-10.7+1.94*Math.min(1,t/2.3);if(t>2.3)off()})}
    },tail:shut})
  },
  async x=>{
    const a=await tunnel(x,true),{m,h}=x
    m.music(null)
    for(let i=0;i<14;i++)a.shape(0,.06*i,-12-i*.7,6,.12*i+.04,.7,0x77716a)
    for(const s of [-1,1])a.shape(2.58*s,1.71,-16.55,.067,.078,10.1,0x514e47).rotation.x=.17
    a.shape(0,2.15,-22,6,4.3,.1,'+#fffbea')
    const f=x.person('fitzy',-1,-10,Math.PI)
    const walk=async z=>m.until(()=>h.mine()[1]<z,{kind:'go',spot:h.at(0,z-.5),foot:true})
    await walk(-11);f.play('sit')
    await walk(-15)
    let up=false
    m.button('help',{label:'Help Fitzy up',when:()=>m.far(f)<1.8&&!up,run:()=>{up=true}})
    await m.until(()=>up,{kind:'use',spot:f.spot,press:()=>{up=true}})
    f.play('idle');f.to(h.at(0,-21));await walk(-20)
  },
  async x=>{
    const a=await x.set('clinic',null,null,null,null,[1.35,-5,0]),{m}=x
    m.music(null)
    const time=a.sign('4:59',1.46,2.44,-6.8,.82,.27,'#152422','#f69362')
    const bag=a.shape(2.13,1.27,-7.3,.21,.33,.14,0xb19062)
    a.shape(1.36,2.08,-6.8,2.46,.48,.06,0xaaa792)
    umbrella(a,1.04,-5.56)
    const d=x.person('denise',1.34,-7.59,Math.PI,{look:{fig:'f4',top:0x4f7f8a,wear:'plain'}})
    x.person('mack',1.42,-5.7,0)
    await x.cut({},{slow:true,before:{
      1:x.close(x.actors.mack,{range:1.34,t:6.2,act:()=>{time.visible=false;a.sign('5:00',1.46,2.44,-6.79,.82,.27)}}),
      2:m.S.still([1.55,2.19,5.86],[1.46,2.44,6.8],{free:true,t:5.5,act:()=>{a.sign('5:15',1.46,2.44,-6.77,.82,.27);d.play('sit')}})
    },actions:{0:a=>a.play('wave'),4:()=>a.shape(1.35,1.08,-6.75,.18,.02,.09,0x84976d)},
    tail:m.S.still([1.95,1.48,6.68],[2.13,1.27,7.3],{free:true,t:5.6})})
    const card=document.createElement('div')
    card.style.cssText='position:fixed;inset:0;display:grid;place-items:center;text-align:center;background:#080908;color:#e6decd;font:500 clamp(16px,2.4vw,32px) Georgia;z-index:1000'
    card.textContent='Michael Doyle. Six years, one hundred and four days.'
    document.body.append(card);m.own({free:()=>card.remove()});await m.wait(6.4)
  }
])
