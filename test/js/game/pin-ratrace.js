import {mission,site} from './act-story.js'
import {stealth} from './act-stealth.js'
function umbrella(a,b,z){
  const u=a.cluster(b,0,z)
  a.shape(0,.63,0,.11,1.12,.11,0x242d32,'round',u)
  a.shape(0,1.25,0,.036,.25,.036,0x945f36,'round',u)
  a.shape(.05,1.37,0,.14,.04,.04,0x945f36,'box',u)
  return u
}
function tunnel(x){return x.set('park','PARK ST.    •    NO SERVICE',8,31,{wall:0x61342c,floor:0x282522,trim:0x28282b,glow:'+#ad7349',build(a){
  for(const s of [-1,1])a.shape(s*.79,.04,-15,.09,.08,30,0x99918a)
  for(let i=0;i<7;i++)for(let j=-5;j<=5;j++){
    const q=j*.255
    a.shape(3.83*Math.sin(q),1.17+3*Math.cos(q),-3-i*4,.99,.34,.51,j%2?0x804233:0x71382f).rotation.z=-q
  }
}})}
const script={"id":"ratrace","title":"Rat Race","by":"mike","pay":30000,"after":["bingo"],"pitch":"Nana's book is in a tunnel with no trains on it, and one person in Boston has the way in.","dialogue":[[["mike","What time is it, ked?","cheerful"],
["mack","Five past four.","checking"],
["mike","Window shuts at five. We're good.","nods"],
["fitzy","What's down there?","looking at the door"],
["mike","Eighty years of nobody. And a couch.","unlocking it"],
["kevin","Hey! What time are you guys goin' in? No reason!","on the phone, too casual"],
["fitzy","Now! Love you, buddy!","happily"]],
[["mike","On your left, a couch. That's Lenny's. Don't sit on it, it's load-bearin'.","tour guide"],
["fitzy","What IS that?","sniffing"],
["mike","That's nineteen seventy-four.","fondly"],
["mike","See that rat? That's Kevin. I don't trust him.","pointing the light at a rat"],
["fitzy","Which one?","squinting"],
["mike","The one that's always around when somethin' goes missin'.","not smiling, walking on"],
["mack","You name all of 'em?","after a beat"],
["mike","Just the ones I'm worried about.","easy"]],
[["pin1","What was that?","jumping"],
["pin2","Rat.","bored"],
["pin1","It said \"hiya.\"","listening"]],
[["brock","You're early. I had you down for quarter past.","warm, pleased"],
["mack","Who told you?","very still"],
["brock","You got a big family, pal. Somebody's always broke.","cheerful"],
["mike","That's a lot of drums, ked.","quiet, to Mack"]],
[["mike","Left! Under the pipe! Other left, Fitzy!","calling it"],
["fitzy","I hate the T! I hate the T! I'm gettin' a CAR!","terrified"],
["mike","Up you get. I got you. I got you.","hauling him up"],
["pin3","Don't shoot the guy with the umbrella! That's the coffee guy!","over the noise"]],
[["mack","Come on. Come on, come on.","reaching"],
["mike","It only locks from this side. Forty years, nobody fixed it.","looking at the wheel"],
["mack","Then we leave it open and we all run.","fast"],
["mike","It don't reach the stairs if it's shut. It does if it's open. I used to sleep down here. I know what it does.","gentle"],
["mike","What time is it, ked?","easy, like he's asking for the bus"],
["mack","Quarter to five.","can hardly say it"],
["mike","Huh. I would've made it today.","small, surprised smile"],
["mike","Give that back to Lenny. Tell him it was mine.","kind"]],
[],
[["denise","Cuttin' it close, Mike!","brightly, not looking up"],
["denise","I'll give him till quarter past.","after a long time"],
["denise","It still says pending.","reading the screen, very quiet"],
["denise","I don't have to do anythin'. It'll just... It goes back by itself.","hands off the keys"],
["mack","He paid me this to get that bag for him. The first time. I want him to have it back.","setting two hundred dollars on the counter"]]],"goals":[null,["Follow Mike","Mind the third step"],
["Get to the cage","They can't see past their own lamps"],null,["Get out","Stay with Mike"],null,null,null],"memorial":true}

export default mission(script,"park","day",[
async x=>{
    const a=await x.set('park')
    umbrella(a,-1.6,-2)
    await x.cut({mike:[-1.3,-2,2.1],mack:[0,-1,-.95],fitzy:[1,-2,-1.45]},{actions:{0:a=>a.play('point'),4:a=>a.play('push'),5:()=>x.actors.fitzy.play('phone')}})
  },
  async x=>{
    const a=await tunnel(x)
    x.objective();x.friend()
    const mike=x.person('mike',0,-5,0)
    a.solid(-3,-8,1.5,3,.7,0x564633)
    for(const s of [-1,1])x.h.actor('rat',s,-16)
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
    const s=stealth(x,[[[-2,-10],[1,-21]],[[2,-20],[-1,-26]]],{bonus:5000})
    const trick=x.m.button('rat',{label:'Rat noise',run:()=>{trick.off();mike.play('wave');x.m.sfx('tick',{rate:2});for(const g of x.targets)g.to(x.h.at(3,-18));x.chat()}})
    await x.go(-1,-27);await s.finish()
  },
  async x=>{
    const a=await tunnel(x)
    a.shape(0,.6,-14,.65,.09,.65,0x746750)
    a.shape(0,.68,-14,.16,.035,.28,'+#59e2ed')
    for(const s of [-1,1])for(let i=0;i<12;i++)a.shape(3*s,.7,-5-2*i,.88,1.4,.88,0x99342b,'round')
    await x.cut({mack:[0,-13,0],mike:[1.3,-14,-2.1],fitzy:[-1,-13,1.4]},{
      before:{0:x.m.S.still([.55,.94,13],[0,.68,14],{t:1.4,act:()=>x.m.sfx('phone')}),3:x.m.S.move([2,1.2,6],[2,1.3,10],[3,.7,18],{t:2,act:()=>x.m.sfx('engine-start')})},actions:{0:a=>a.play('phone')}})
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
    const door=a.cluster(-3.76,0,-10)
    a.shape(0,2,0,6.8,4,.3,0x343b40,'box',door)
    for(let i=0;i<6;i++)a.shape(-3+i*1.1,2,.2,.09,4,.1,0x1b1d1e,'box',door)
    const wheel=a.cluster(-1,1.4,-9.65)
    for(let i=0;i<6;i++)a.shape(0,0,0,.055,1,.062,0x9d432c,'box',wheel).rotation.z=i*.524
    const heat=a.shape(0,1.8,-22,8,4,.05,'+#ff7f25')
    const u=umbrella(a,.91,-10.7)
    const mike=x.person('mike',.65,-10.77,Math.PI),mack=x.person('mack',.36,-9.2,.14)
    x.person('fitzy',1.65,-7,0,{play:'cower'})
    const shut=m.S.still([.82,1.47,7.9],[.42,1.47,10],{t:9,act:()=>{
      let t=0,knock=false,hit=false
      const off=m.each(dt=>{
        t+=dt;const k=Math.min(1,t/1.65);door.position.x=-3.76+3.76*k;wheel.position.x=-1+k
        wheel.rotation.z=Math.PI*6*Math.min(1,Math.max(0,(t-1.7)/3.6))
        if(t>5.9&&!knock){knock=true;m.sfx('punch',{vol:.3,rate:.72})}
        if(t>7&&!hit){hit=true;m.sfx('boom',{rate:.54});m.cut.shake(.5);heat.visible=false;off()}
      })
    }})
    await x.cut({},{slow:true,skip:!m.first,shots:{
      0:m.S.over(mike,mack,{side:-1,back:.6}),1:m.S.close(mike,{d:1.33,side:-1}),
      4:m.S.close(mike,{d:1.17}),5:m.S.close(mack,{d:1.24,side:-1}),6:m.S.close(mike,{d:1.22})
    },before:{4:m.S.close(mike,{t:3.7,d:1.55,h:1.31,act:()=>mike.play('lean')})},actions:{
      0:a=>a.play('point'),1:a=>a.play('push'),7:()=>{mike.play('point');let t=0;const off=m.each(dt=>{t+=dt;u.position.z=-10.7+1.94*Math.min(1,t/2.3);if(t>2.3)off()})}
    },tail:shut})
  },
  async x=>{
    const a=await tunnel(x),{m,h}=x
    m.music(null)
    for(let i=0;i<14;i++)a.shape(0,.06*i,-12-i*.7,6,.12*i+.04,.7,0x77716a)
    a.kit.floors[0].y=0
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
    await x.cut({mack:[1.42,-5.7,0]},{slow:true,before:{
      1:m.S.still([1.6,1.5,7],[1.42,1.57,5.7],{t:6.2,act:()=>{time.visible=false;a.sign('5:00',1.46,2.44,-6.79,.82,.27)}}),
      2:m.S.still([1.4,1.4,5.7],[1.46,2.44,6.8],{t:5.5,act:()=>{a.sign('5:15',1.46,2.44,-6.77,.82,.27);d.play('sit')}})
    },actions:{0:a=>a.play('wave'),4:()=>a.shape(1.35,1.08,-6.75,.18,.02,.09,0x84976d)},
    tail:m.S.still([1.6,1.4,6.3],[2.13,1.27,7.3],{t:5.6})})
    const card=document.createElement('div')
    card.style.cssText='position:fixed;inset:0;display:grid;place-items:center;text-align:center;background:#080908;color:#e6decd;font:500 clamp(16px,2.4vw,32px) Georgia;z-index:1000'
    card.textContent='Michael Doyle. Six years, one hundred and four days.'
    document.body.append(card);m.own({free:()=>card.remove()});await m.wait(6.4)
  }
])
