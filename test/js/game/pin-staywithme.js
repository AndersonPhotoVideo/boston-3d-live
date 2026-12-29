import {mission,site} from './act-story.js'
import {vehicle} from './act-props.js'
function beef(x){return x.set('muster','ROAST BEEF   /   CLOSED',13,27,{wall:0xb89974,floor:0x76695c,trim:0x672a23,build(a){
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const z=-5-j*4.6
    a.solid(4.9*s,z,2,1.25,.94,0x765040)
    a.shape(5*s,.64,z-.95,2,.95,.48,0x9b3b2d)
  }
}})}
function er(x){return x.set('hospital','MASS GENERAL    /    EMERGENCY',15,21,{wall:0xccd6cd,floor:0x98a6ac,trim:0x326576,glow:'+#efffff',build(a){
  for(const s of [-1,1])for(let i=0;i<7;i++){
    a.shape(s*5.94,.44,-4-i*1.1,1,.17,1,0x25445a)
    a.shape(s*6.36,.84,-4-i*1.1,.16,1,1,0x25445a)
  }
  a.solid(5,-14,1.7,1,2.32,0x2a3839)
  a.sign('COLD DRINKS',5,1.9,-13.44,1.53,.39)
}})}
const script={"id":"staywithme","title":"Stay With Me, Ked","by":"fitzy","pay":40000,"after":["claworder"],"pitch":"the guns belonged to the Saugus Thirteen. They'd like to talk.","dialogue":[[["sal","I like a three-way. Sauce, cheese, mayo. People say you can't taste the beef.","soft"],
["sal","I can taste the beef.","folding the napkin"],
["fitzy","It's a good sandwich.","tiny"],
["sal","Who blew up my boat?","looks at him for a long time"],
["mack","Me.","straight away"],
["fitzy","Me.","at the same time"],
["sal","That's nice. That's nice, you do that for each other.","almost kind"],
["sal","My wife's cousin was asleep on that boat. He's fine. He's deaf now. He was the only one who listened to me.","standing, buttoning his coat"],
["fitzy","Oh.","looking down, puzzled"]],
[["fitzy","Am I heavy?","over your shoulder"],
["mack","Yeah.","gasping"],
["fitzy","You could've said no.","hurt"]],
[["fitzy","Don't tell Nana.","trying"],
["mack","Nana's gonna know, Fitz. You bled on her seat covers.","driving"],
["fitzy","Ow. Don't. Don't be funny.","weak laugh, then regrets it"],
["fitzy","I was the one who broke your window. In fourth grade. I been carryin' that.","slower"],
["mack","I know, ked. Shut up and stay awake.","gripping the wheel"],
["fitzy","You KNEW?","wondering"],
["mack","You left your glove.","voice going"],
["fitzy","Is Mike here?","very quiet"],
["mack","No. No, he's not. Look at me. Fitzy. What's the count?","hard"],
["fitzy","...What?","far away"],
["mack","Bottom of the ninth. Two on. What's the count?","loud"],
["fitzy","...Full.","barely"],
["mack","Who's up?","louder"],
["mack","Fitzy, who's UP?","breaking"]],
[["doctor","How long's he been out?","fast, calm"],
["mack","I don't know. I don't know. A minute.","can't let go of his jacket"],
["doctor","You have to let go now.","gently taking Mack's hand off"]],
[["dot","I lost a husband in this buildin'. I told it that was the only one it was gettin'.","at last, to the floor"],
["doctor","Are you the family?","exhausted"],
["dot","Say it.","standing up"],
["doctor","He'll live.","sitting down on the arm of a chair"],
["doctor","It went in one ass cheek and out the other.","rubbing her face"],
["dot","He was sayin' his GOODBYES? For his ASS?","wiping her eyes, furious"],
["doctor","There was a great deal of blood. It's a very generous ass.","standing by it"]],
[["fitzy","I took a bullet for you.","into the pillow"],
["mack","Yeah. You did.","quiet"],
["fitzy","I didn't think about it. I just went. That's not like me.","into the pillow"],
["mack","It's exactly like you.","quiet"],
["dot","I'm done waitin' for people to come out of doors. Find out who told that man about the tunnel.","not turning round"]]],"goals":[null,null,null,null,null,null]}

export default mission(script,"muster","night",[
async x=>{
    const a=await beef(x),{m}=x
    const sal=x.person('sal',-.75,-10,1.57,{look:{fig:'m5',top:0x383937,wear:'plain',hair:0xb8b4a7}})
    const f=x.person('fitzy',1,-9.4,-1.15),k=x.person('mack',1,-10.5,-2)
    const men=Array.from({length:13},(_,i)=>x.person('man'+i,i%2?3.5:-3.5,-4-Math.floor(i/2)*2,i%2?-1.57:1.57))
    const tray=a.shape(0,.9,-10,.83,.04,.62,0xa99a85)
    const bun=a.shape(0,1,-10,.31,.13,.29,0xc68544,'ball')
    const table=a.shape(0,.83,-10,1.02,.12,2.26,0x5f4430)
    const rain=m.snd?.loop?.('rain',{vol:.46})
    m.own({free(){rain?.stop()}})
    m.music(null)
    const meal=Array.from({length:5},(_,i)=>i%2?m.S.close(f,{d:1.52,t:6,act:()=>{f.play('idle');sal.play('idle')}}):m.S.close(sal,{h:1.37,d:1.95,t:6,act:()=>{sal.play('drink');bun.scale.x*=.6}}))
    await m.scene(x.h.at(0,-10),meal)
    await x.cut({},{slow:true,before:{8:m.S.still([.16,1.4,7],[1,1.36,10.5],{t:2.3,act:()=>{
      men[0].hold('gun');men[0].face(k.spot);men[0].play('aim')
      f.to(x.h.at(.88,-10.04),{speed:4})
      let age=0
      const off=m.each(dt=>{age+=dt;if(age>.55){men[0].play('shoot');m.sfx('boom');m.cut.shake();f.play('hurt');table.rotation.z=1.54;tray.visible=bun.visible=false;off()}})
    }})},actions:{7:()=>sal.face(x.h.at(-6,-10)),8:()=>f.play('cower')}})
  },
  async x=>{
    const a=await beef(x),{m}=x
    m.goal('Get Fitzy to the car');x.chat()
    const f=x.person('fitzy',.9,-3,Math.PI,{solid:false,play:'cower'})
    await x.use(.9,-3,'Lift Fitzy')
    let resting=false
    const b=m.button('rest',{label:'Put him down',run:()=>{resting=!resting;b.label(resting?'Lift Fitzy':'Put him down')}})
    m.each(()=>{
      if(resting){f.play('cower');return}
      const p=x.G.here(m.behind(.42,-.42))
      f.x=p.x;f.z=p.z;f.h=x.G.me.yaw;f.ducking=true;f.play('lean')
    })
    await x.fight([[-2,-7],[3,-10],[-1,-14],[1,-18]],1,{solo:true})
    vehicle(a,0,-23)
    await x.use(0,-19,'Get him in',2.6)
  },
  async x=>{
    const {m,G}=x
    m.music(null)
    const r=m.road(site(m,'muster')),end=m.road(site(m,'hospital')).spot
    await m.drive(r.spot,r.yaw)
    const start=m.far(end)
    const cars=[-1,1].map(s=>m.car(['suv','sedan'],m.off(r.spot,s*2,-12,r.yaw),r.yaw,{paint:'#191920'}))
    for(const c of cars)c.chase?.({aggression:.5})
    let hand=0,stretch=0
    m.button('hand',{label:'Hold on to him',key:'Q',also:true,run(){hand=5}})
    x.chat(0,3)
    m.each(dt=>{
      hand-=dt
      const c=G.session?.car
      if(hand>0&&c)c.vx*=Math.exp(-.08*dt)
      if(stretch===0&&m.far(end)<start*.69){x.chat(3,7);stretch=1}
      if(stretch===1&&m.far(end)<start*.33){x.chat(7,13);stretch=2;for(const c of cars)c.stop?.()}
    })
    m.onBump=v=>{if(v>3&&hand<=0)m.ui.flash('#951816')}
    await m.go(end,{text:'Mass General',r:19,car:true,leash:0})
    await m.heard(80);await m.wait(3);await x.say(13);m.onBump=null
    m.sfx('crash');await m.walk(end)
  },
  async x=>{
    const a=await er(x),{m}=x
    m.music(null);x.move.carry()
    const f=x.person('fitzy',-.5,-2,0,{solid:false,play:'lean'})
    const doctor=x.person('doctor',1,-16,Math.PI)
    doctor.to(x.h.at(1,-12),{speed:3})
    const off=m.each(()=>{const p=x.G.here(m.behind(.36,-.46));f.x=p.x;f.z=p.z;f.ducking=true})
    await m.until(()=>x.h.mine()[1]<-12,{kind:'go',spot:x.h.at(0,-13),foot:true})
    off();await x.say();x.move.carry(false)
    const doors=[-1,1].map(s=>a.shape(s*3,1.42,-15,2.96,2.84,.13,0x517781))
    f.to(x.h.at(0,-17),{speed:1});doctor.to(x.h.at(1,-17))
    await m.wait(3);await x.animate(1.2,k=>doors.forEach((d,i)=>d.position.x=(i?1:-1)*(3-1.5*k)))
    m.sfx('door')
  },
  async x=>{
    const a=await er(x),{m}=x
    m.music(null)
    const k=x.person('mack',-.9,-7,0,{play:'sit'}),d=x.person('dot',0,-4,0),cop=x.person('duggan',4,-9,1.5)
    const doc=x.person('doctor',0,-11,Math.PI,{look:{fig:'f2',wear:'plain',top:0x388582}})
    doc.hidden=true
    x.person('lenny',2,-7,0,{play:'sit'})
    a.shape(-.9,.72,-7.37,.62,.25,.38,0x128347)
    const times=['3:10','4:25','5:50'].map(t=>a.sign(t,0,2.63,-12,1.54,.46,'#132123','#ff7841'))
    times.forEach(o=>o.visible=false)
    await m.scene(x.h.at(0,0),times.map((p,i)=>m.S.still([i-1,1.7,8],[0,2.63,12],{t:3.7,act:()=>{times.forEach(q=>q.visible=q===p);if(i===1)d.to(x.h.at(.2,-7))}})))
    await x.cut({},{slow:true,before:{1:m.S.still([0,1.45,8],[0,1.56,11],{t:5,act:()=>{doc.hidden=false;doc.play('idle');m.sfx('door')}}),4:m.S.two(k,d,{t:4.5,d:2.5})},actions:{5:()=>{d.play('hot');k.play('cheer');cop.face(x.h.at(6,-9))}}})
  },
  async x=>{
    const a=await er(x);x.m.dark('day')
    a.shape(0,.39,-9,1.21,.78,2.44,0xdce9ee)
    await x.cut({fitzy:[0,-9,Math.PI,{play:'lean'}],mack:[1,-8,-1.3],dot:[-2,-11,0]},{slow:true,actions:{0:a=>a.play('lean'),2:a=>a.play('lean')}})
  }
])
