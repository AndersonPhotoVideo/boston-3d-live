import {mission,site} from './act-story.js'
import {saddle} from './act-horse.js'
import {stealth} from './act-stealth.js'

function helicopter(x,r,y,z){
  const a=x.art,h=a.cluster(r,y,z),tail=a.cluster(0,0,0),rotor=a.cluster(0,1.5,0)
  h.add(tail,rotor)
  const box=(p,X,Y,Z,w,t,d,c,k)=>a.shape(X,Y,Z,w,t,d,c,k,p)
  box(h,0,0,0,5.3,2.46,2.3,0x263649,'ball')
  box(h,-1.4,.22,0,2.8,1.82,2.22,0x7eabbd,'ball')
  box(h,.34,.01,1.06,1.39,1.84,.12,0x10131a)
  box(tail,4,.25,0,4.6,.52,.59,0x333d50)
  box(tail,6.1,.79,0,.58,2,.19,0x293345).rotation.z=-.4
  box(tail,6.09,1.63,0,.21,.16,.26,'+#ff3311')
  for(const s of [-1,1]){
    box(h,0,-1.59,s*.92,4.7,.11,.14,0x393c43)
    for(const k of [-1,1])box(h,k,-1.12,s*.83,.11,.87,.1,0x232936)
    box(rotor,0,0,0,12,.07,.21,0x181a21).rotation.y=s*.785
  }
  box(h,0,1.32,0,.24,.5,.24,0x2d3138)
  x.m.each(dt=>rotor.rotation.y+=dt*19)
  return {h,tail}
}
function sky(x){
  const a=x.art,stars=Array.from({length:78},(_,i)=>a.shape(0,0,0,.135,.17,.13,['+#ffa751','+#e54936','+#b5e3ff'][i%3],'ball'))
  let t=0
  x.m.each(dt=>{
    t+=dt
    for(const [i,s] of stars.entries()){
      const k=(t*.42+(i%3)/3)%1,phase=i*2.399
      s.position.set((i%3-1)*12+Math.cos(phase)*k*10,13+i%3*5+Math.sin(phase)*k*10-7*k*k,-35+(i%7)*.7)
      s.scale.setScalar(.23*(1-k*k))
    }
  })
}
function place(x,p,r,y,z){
  const pt=x.G.here(x.h.at(r,z))
  p.x=pt.x;p.z=pt.z;p.y=x.art.group.position.y+y;p.floor=()=>p.y
}
function lawn(a){
  for(let i=0;i<24;i++){
    const r=(i%4-1.5)*5,z=-4-Math.floor(i/4)*4.8
    a.shape(r,.018,z,3.62,.026,2.71,[0x9e4344,0x315486,0xe6c587,0x406955][i%4]).rotation.y=Math.sin(i)*.22
    a.shape(r+.67,.21,z,1,.41,.67,0xab7752)
    a.shape(r+.67,.44,z,.96,.06,.7,0xe1bc77)
  }
}
function artillery(a,r,z){
  const p=a.cluster(r,0,z)
  a.shape(0,.58,0,.8,.62,1.97,0x5c3c28,'box',p)
  a.shape(0,1.14,-.6,.62,3.21,.62,0x363d3c,'round',p).rotation.x=1.83
  for(const s of [-1,1])a.shape(s*.69,.68,0,1.4,.2,1.4,0x533825,'round',p).rotation.z=1.57
  return p
}
const script={"id":"overkill","title":"1812 Overkill","by":"none","pay":150000,"after":["loosecannons"],"pitch":"he has the book, a buyer for every name in it, and Nana.","dialogue":[[["mack","What are they doin' here?","stopping"],
["sal","I like music.","from his chair, mild"],
["sal","She took my bets for thirty years. I'd like her back.","after a bite"],
["fitzy","He'd have had to carry so many fuckin' coats.","looking round at all of them, thick"]],
[["dolores","Lovely evenin'!","with a man in a headlock under a blanket, waving"],
["passer","Is that guy asleep?","to his wife"]],
[["conductor","If we stop playin', the city don't pay us! FROM THE TOP!","over the bullets"],
["cellist","I went to CONSERVATORY!","hiding behind the cello"],
["fitzy","MUSIC!","with cymbals, stopping a bullet, astonished"]],
[["brock","You people are INSANE! It's a BOOK!","shrill"],
["dot","It's my kitchen, sweetheart. You broke my chair.","being pulled along, disappointed in him"]],
[["prof","The gunners fire on the beat. You will have the last one. You will have ONE.","radiant"],
["dot","Mack. Take the shot.","on a radio, calm, rotor noise"],
["mack","You're IN it!","hands on the wheel"],
["dot","I'm old, I'm not stupid. I can see the river. Shoot the fuckin' thing.","on the radio"],
["mack","I already let somebody shut a door.","can't"],
["dot","You didn't let him. Nobody ever let Michael do anythin' in his life. Now what time is it, ked?","on the radio, very gentle"],
["mack","...It's time.","looking at the bars go by"]],
[["fitzy","NANA!","out in the dark, screaming"],
["dot","What are you all standin' around for? Somebody turn my sauce off?","across the water"]],
[["fitzy","That's a million bucks, Nana.","watching it go"],
["dot","One point one. Pass me a beer.","wringing out her sleeve"],
["sal","Good night, Dorothy.","looks at his own page dissolving, folds his napkin"],
["dot","April. Openin' night. He comes in out of the rain and he puts two dollars down. I said Michael, on the Sox? He says no.","putting on wet glasses"],
["fitzy","So we owe him two hundred bucks.","when he can"],
["dot","I've been owin' him since April.","looking at the river"]],
[["denise","You need a number, hon?","pushing the number machine across"],
["mack","Yeah. I got time.","taking one, sitting down with everyone else"],
["tv","Beautiful day for it, folks. You just never know.","bright, hopeless"]]],"goals":[null,["Get to the stage","He's got men in the crowd"],null,null,null,null,null,null],"memorial":true}

export default mission(script,"shell","sunset",[
async x=>{
    const a=await x.set('shell'),{m}=x
    m.music('tension')
    lawn(a);saddle(x,'duggan',-4,-7)
    const mack=x.person('mack',0,-1,0),f=x.person('fitzy',1,-3,-.65)
    if(m.was==='masstronaut')m.toast('MASSTRONAUT!')
    for(const [i,id] of ['barb','tina','sully','dolores','rita','denise','gus','prof','inmate1','inmate2','inmate3'].entries()){
      const s=i%2?-1:1
      x.person(id,s*(3+i%4),-3-i,0,{hold:'bag'}).to(x.h.at(s*2,-3-i*.88))
    }
    for(let i=0;i<13;i++){
      const r=i===0?-1.46:-7+i*1.18,z=i===0?-4:-12
      a.shape(r,.51,z,.61,.076,.65,0x77553d)
      for(const q of [-.26,.26])a.shape(r+q,.25,z,.05,.5,.5,0x5b5b5c)
      x.person(i?'sal'+i:'sal',r,z,Math.PI,{hold:'cup',play:'sit'})
    }
    await x.cut({},{before:{0:m.S.move([-7,4.7,6],[-2,2,1],[0,1.4,5],{t:5,act:()=>mack.to(x.h.at(0,-3))})},
      shots:{1:m.S.close(x.actors.sal,{h:1.17}),2:m.S.two(x.actors.sal,mack,{h:1.22,d:2.9}),3:m.S.close(f,{d:1.26})},actions:{1:s=>s.play('sit'),2:s=>s.play('sit')},tail:m.S.close(f,{t:3.5,d:1.23,act:()=>f.play('idle')})})
  },
  async x=>{
    x.m.music('tension')
    await x.set('shell','ESPLANADE   •   JULY 4',24,34,{open:true,height:1.12,wall:0x393c32,trim:0x464733,floor:0x526345,build:lawn})
    const s=stealth(x,[[[-2,-6],[3,-6]],[[5,-15],[-3,-13]],[[-4,-20],[4,-23]],[[2,-28],[-4,-30]]],{range:6})
    x.friend(-1,-3,{gun:false});x.objective()
    x.person('dolores',-2,-12,Math.PI,{play:'wave'})
    x.person('passer',4,-18,1.22,{play:'sit'})
    await x.go(-1,-11);x.chat();await x.go(2,-22);await x.go(0,-31);await s.finish()
  },
  async x=>{
    const {m}=x
    m.music('chase')
    const a=await x.set('shell','BOSTON   •   THE FOURTH',32,32,{wall:0x8e5b39,trim:0x543420,height:13,floor:0xa76e3e,ceiling:0x6a4229,build(a){
      for(let i=0;i<6;i++){
        const rib=a.cluster(0,0,-5-i*5)
        for(let j=0;j<21;j++){
          const u=(j-10)*.148
          a.shape(14.8*Math.sin(u),11.6*Math.cos(u),0,2.4,.38,.4,0xe3b775,'box',rib).rotation.z=-u
        }
      }
      for(const s of [-1,1])for(const z of [-6,-15,-23]){
        a.solid(4*s,z,3,1.4,1.13,0x242329)
        a.solid(12*s,z,1.2,1.2,9,0x292b31)
        for(let j=0;j<3;j++)a.shape(s*12,6+j,z+.56,.8,.43,.44,'+#ffefbd')
      }
    }})
    const players=Array.from({length:14},(_,i)=>{
      const r=(i%7-3)*1.42,z=-25-Math.floor(i/7)*2.1
      const p=x.person(i?'musician'+i:'cellist',r,z,Math.PI,{play:'sit',solid:false})
      a.shape(r,.42,z+.62,.66,.86,.43,0x9f4c17,'ball')
      a.shape(r,.98,z+.62,.1,1.24,.12,0x492211)
      return p
    })
    const c=x.person('conductor',0,-22,0,{play:'argue',solid:false})
    m.goal('Protect the orchestra');x.friend();x.chat()
    x.h.actor('lobster',1,-6);x.h.actor('goose',-2,-12)
    for(const [i,z] of [-8,-16,-22].entries()){
      x.targets.length=0
      c.play('argue')
      if(i===1){m.toast('B 9');x.fx.breakable(a.shape(9,.6,-16,.7,1.2,.7,0x862d27,'round'),'drum').hit()}
      if(i===2)for(const s of [-1,1])a.shape(2*s,1.22,-21,1,.12,1,0xd4a444,'round').rotation.x=1.5
      await x.fight([[-9,z],[1,z],[8,z-1],[-2,z-2]],i?0:1)
    }
    if(players.every(p=>!p.down))x.bonus('The orchestra finished',5000)
  },
  async x=>{
    await x.set('shell')
    const {h}=helicopter(x,1,2,-8),{m}=x
    const b=x.person('brock',1,-5,Math.PI,{hold:'bag'}),d=x.person('dot',0,-5,Math.PI)
    const u=x.art.shape(-.23,.88,-4.74,.12,1.12,.12,0x161d2f,'round')
    await x.cut({mack:[0,-1,0],fitzy:[1,-2,0]},{
      before:{0:m.S.move([-3,3.4,1],[1,1.35,2],[.5,1.6,5],{t:3})},
      shots:{0:m.S.two(b,d,{d:2.8}),1:m.S.close(d,{d:1.32})},
      tail:m.S.move([1,1.2,3],[2,1.8,1],[0,1.55,5],{lookTo:[0,6,9],t:5,act:()=>{
        d.play('point');let t=0
        m.each(dt=>{t+=dt;const k=Math.max(0,t-1.6);h.position.y=2+k*k*.52;h.position.z=-8-k
          for(const p of [b,d])place(x,p,p===d?0:1,h.position.y-2,-5-Math.min(2,k*2)-k)
          u.position.set(-.23,h.position.y-1.12,-4.74-Math.min(2,k*2)-k)})
      }})})
  },
  async x=>{
    const a=await x.set('shell'),{m}=x
    m.dark('night');m.music('chase');sky(x)
    m.goal('Get to the cannon')
    for(const z of [-9,-19,-28]){
      x.targets.length=0
      await x.fight([[-3,z],[3,z-1],[0,z-4]],0)
      await x.go(0,z,4)
    }
    const gunners=Array.from({length:4},(_,i)=>artillery(a,(i-3)*3.5,-36))
    const prof=x.person('prof',1.6,-36,Math.PI,{play:'cheer'})
    x.person('ranger',-2,-36,Math.PI)
    const {h}=helicopter(x,-10,7.9,-58)
    await x.use(0,-34,'Take the wheel')
    await x.say(0,5);await m.wait(3.5);await x.say(5)
    const beat=60/172*2
    let t=0,last=-1,won=false
    const fire=()=>{
      if(Math.abs(t-4*beat)<.31){won=true;return}
      prof.play('argue');m.sfx('tick');t=-4*beat;last=-1
    }
    m.goal('Fire on the fourth beat','Lead the helicopter')
    m.button('lastgun',{label:'Fire',key:'E',run:fire})
    await m.until(dt=>{
      t+=dt
      if(t>4*beat+.33){prof.play('argue');t=-4*beat;last=-1}
      const k=Math.floor(t/beat)
      h.position.x=(t-4*beat)*3.4
      gunners[3].rotation.y=-Math.atan2(h.position.x+1.5,22)
      if(k>last&&k>0&&k<4){last=k;x.fx.blast(a.group.localToWorld(new x.G.T.Vector3((k-4)*3.5,1,-38)),2)}
      m.meter('fourth',{label:k===4?'FIRE':String(Math.max(0,k))+' / 4',value:Math.max(0,Math.min(1,t/(4*beat)))})
      return won
    },{kind:'press',press:()=>{if(Math.abs(t-4*beat)<.3)fire()}})
    x.fx.blast(a.group.localToWorld(new x.G.T.Vector3(0,1,-38)),2);m.cut.shake()
  },
  async x=>{
    const a=await x.set('shell'),{m}=x
    m.dark('night');m.music(null)
    const {h,tail}=helicopter(x,-1,11,-17)
    sky(x)
    const f=x.person('fitzy',-3,-5,0),d=x.person('dot',0,-17,Math.PI,{solid:false}),l=x.person('lenny',7,-14,Math.PI,{solid:false}),b=x.person('brock',9,-14,Math.PI,{solid:false})
    const boat=a.cluster(13,0,-13),u=a.cluster(0,11,-16)
    a.shape(0,1.6,0,.045,1.6,.045,0x83643b,'round',u)
    const canopy=a.shape(0,2.28,0,2.35,.44,2.35,0xb7462d,'ball',u)
    for(let i=0;i<8;i++){
      const rib=a.shape(0,2.23,0,2.37,.024,.023,0xe7bb81,'box',u);rib.rotation.y=i*Math.PI/8
    }
    a.shape(0,.37,0,6.6,.83,3,0xe3e3df,'ball',boat)
    a.shape(-2.69,1.39,0,.54,2.2,.52,0xebebec,'round',boat)
    a.shape(-2.88,2.54,0,1.11,.74,.82,0xf1f2f2,'ball',boat)
    a.shape(-3.53,2.43,0,.63,.14,.41,0xe0a22f,'box',boat)
    a.shape(0,1.26,.6,.36,.54,.36,0xc4a247,'round',boat)
    a.shape(0,1.59,.6,.59,.29,.59,0xeac15e,'ball',boat)
    const water=a.shape(0,-.19,-20,65,.28,39,0x133142)
    const ripples=[0,1].map(()=>a.shape(0,.1,-15,1,.08,1,'+#a7cfd3','round'))
    let t=0,rescue=false,arrive=0
    l.hidden=b.hidden=true
    f.play('push')
    m.each(dt=>{
      t+=dt
      const leap=Math.max(0,t-1.5),drop=Math.max(0,leap-1.6)
      h.position.y=11-.25*t*t;h.position.x=-1-.43*t;h.rotation.z=t*.32;h.rotation.y=t*.48
      tail.rotation.z=-t*1.65;tail.position.y=-t*t*.64
      const y=10.3-leap*.87-drop*drop*1.4
      if(!rescue){
        place(x,d,-1+leap*.5,y,-15)
        u.position.set(-.72+leap*.5,y,-15)
        u.scale.x=u.scale.z=Math.min(1,.05+leap*2.4)
        canopy.position.y=2.28-Math.min(1,drop*4)*.28
        canopy.scale.y=.44*Math.abs(1-2*Math.min(1,drop*4))
        d.hidden=y<-.8
        u.visible=y>-2.2
      }
      for(const [i,p] of ripples.entries()){
        const v=t-(i?6.5:5.4)
        p.visible=v>0&&v<2
        p.position.x=i?-4:1
        p.scale.set(.2+v*3,.09,.2+v*2.5)
      }
      place(x,f,-3,-1.09,-5-Math.min(5,t*.46))
      if(rescue){
        arrive=Math.min(1,arrive+dt/5)
        const r=12-12*arrive*(2-arrive)
        boat.position.set(r,.06*Math.sin(t*2),-13)
        for(const [i,p] of [l,d,b].entries())place(x,p,r+(i-1)*1.18,.43+boat.position.y,-13)
      }
    })
    const rescueShot=m.S.move([1,.72,3],[.5,1.68,8],[.2,1.34,13],{t:7.4,free:true,act:()=>{
      rescue=true;u.visible=false;d.hidden=l.hidden=b.hidden=false
      for(const p of [d,l,b])p.play('sit')
    }})
    await m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[
      m.S.move([5,8,7],[3,6.8,10],[0,11,16],{t:3,lookTo:[0,9.6,15],free:true}),
      m.S.move([1,5,9],[-1,1,5],[0,9,15],{t:4.2,lookTo:[0,.3,15],free:true,act:()=>d.play('hands')}),
      m.S.still([-2,.62,12],[-3,.43,9],{t:3.9,free:true,say:['fitzy',x.lines[0][1],{silent:true,ms:2500}],hold:true,act:()=>f.play('argue')}),
      m.S.still([0,.26,4],[0,1,14],{t:7.5,free:true}),rescueShot,
      m.S.still([.2,1.49,10],[0,1.55,13],{t:6,hold:true,free:true,say:['dot',x.lines[1][1],{silent:true,ms:5100}],act:()=>d.play('sit')}),
      m.S.move([0,1.4,10],[0,3,2],[0,1.3,13],{t:4.4,free:true,act:()=>{m.sfx('cheer');f.play('cheer')}})
    ],{skip:!m.first})
  },
  async x=>{
    const a=await x.set('shell'),{m}=x
    m.dark('night');m.music(null)
    a.shape(0,.025,-4,3.8,.05,2.68,0x7c4846)
    a.shape(0,.09,-4,.97,.08,.61,0x412b21)
    for(const s of [-1,1])a.shape(.22*s,.14,-4,.43,.03,.56,0xc3b18c)
    const ink=Array.from({length:12},(_,i)=>a.shape(i%2?-.22:.22,.16,-4.2+Math.floor(i/2)*.07,.35,.008,.015,0x564b47))
    let time=0
    m.each(dt=>{time+=dt;for(const [i,p] of ink.entries()){p.scale.z=.015+Math.min(.05,.004*time);p.position.z+=dt*.006;p.visible=time<10+i}})
    const d=x.person('dot',0,-5,Math.PI),f=x.person('fitzy',1.65,-4,-1.65),cop=x.person('duggan',-.91,-5.1,2.14)
    const page=a.sign('Doyle, M. $2. The kids get out all right. 100 to 1.',0,1.26,-4.58,.62,.16,'#eddbb3','#342c28')
    page.visible=false
    await x.cut({mack:[-1.41,-3.38,.57],sal:[2.21,-5,-2.18]},{
      slow:true,before:{0:m.S.move([.57,.78,3.41],[.12,.63,3.52],[0,.13,4],{t:5.1}),
        3:m.S.two(cop,d,{t:5.4,d:2.25,act:()=>{cop.play('push');d.face(cop.spot)}}),
        4:m.S.still([0,1.27,3.83],[0,1.26,4.58],{fov:37,t:8,free:true,act:()=>{page.visible=true;d.play('idle')}}),
        5:m.S.close(f,{t:4.7,d:1.22,act:()=>f.play('idle')})},
      actions:{1:a=>a.hold('beer'),3:a=>a.face(x.h.at(0,-3)),4:()=>page.visible=false,5:a=>a.face(x.h.at(1,-13))},
      tail:m.S.move([-2,1.45,4],[-5,2,3],[0,1.32,5],{t:7.5,act:()=>d.play('idle')})})
  },
  async x=>{
    const {m}=x
    m.dark('day');m.music(null)
    const a=await x.set('clinic',null,null,null,null,[.17,-1.1,0])
    x.person('kevin',-.68,-.86,1.47,{play:'push',solid:false})
    const denise=x.person('denise',1.34,-7.59,Math.PI,{look:{fig:'f4',top:0x4f7f8a,wear:'plain'}})
    a.sign('6:55',1.46,2.44,-6.8,.82,.27,'#152422','#f69362')
    const cash=a.shape(1.47,1.08,-6.72,.17,.022,.13,0x8ba584)
    cash.visible=false
    let paid=false
    const put=()=>paid=true
    const key=m.button('shelf',{label:'Put it on the shelf',key:'E',when:()=>m.far(x.h.at(1.4,-6.17))<1.75,run:put})
    await m.until(()=>paid,{kind:'use',spot:x.h.at(1.4,-6.17),press:put})
    key.off();cash.visible=true
    const bag=a.shape(1.47,1.27,-7.3,.21,.33,.14,0xb19062)
    denise.play('push')
    await x.animate(2.8,k=>{bag.position.x=1.47+.66*k;cash.visible=k<.32})
    a.sign('M. DOYLE',2.13,1.29,-7.22,.19,.055,'#b19062','#372c20')
    const p=x.person('mack',1.42,-5.7,0)
    await x.cut({},{end:2,slow:true,before:{0:m.S.still([1.6,1.4,6.3],[2.13,1.27,7.3],{t:5.6})},actions:{1:a=>a.play('push')},
      tail:m.S.move([.1,1.49,4],[.1,1.24,2],[1.34,1.16,5.7],{t:6,act:()=>p.play('sit')})})
    const card=document.createElement('div')
    card.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#090a0a;color:#e6decd;font:500 clamp(17px,2.4vw,32px) Georgia;z-index:1000'
    card.textContent='Two hundred dollars. Paid.'
    document.body.append(card);m.own({free:()=>card.remove()})
    await m.wait(6);card.remove();await x.say(2)
  }
])
