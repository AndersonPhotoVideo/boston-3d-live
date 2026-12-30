import {bankingHall,strongroom,vanInterior} from './set-savings.js'
import {mission,site} from './act-story.js'

import {cover} from './act-cover.js'
import {charge,money,rain,vehicle} from './act-props.js'
const mask=id=>({like:id,fig:{mack:'m1',fitzy:'m5',mike:'m2',kevin:'m3'}[id],top:{fitzy:0x118a4d,mack:0x242734,mike:0x486778,kevin:0xd89a2a}[id],low:0x242331,wear:'nanamask',hair:0xb5acae})
const crew=['mack','fitzy','mike','kevin']
function masked(x,a,b){
  return crew.map((id,i)=>x.person(id,a+(i-1.5)*1.12,b+(i===1||i===2?.42:0),Math.PI+(i-1.5)*.18,{look:mask(id),solid:false}))
}
function bank(x){return x.set('bank','CHARLESTOWN FIVE CENTS SAVINGS BANK',20,25,{shell:bankingHall,floor:0xb1aa95,wall:0xddd3bb,trim:0x564339,height:6.2,build(a){
  for(const s of [-1,1]){
    for(const z of [-5,-12,-19]){
      a.solid(7.7*s,z,1.04,1.04,6,0xada48e)
      for(const y of [.24,5.8])a.shape(s*7.7,y,z,1.48,.43,1.48,0x937950)
      a.shape(7.7*s,3,z,1.32,5.3,1.32,0xd8caae,'round')
    }
    a.solid(s*5,-17,7,.94,1.16,0x523624)
    a.shape(s*5,1.17,-17,7.24,.11,1.16,0xeee9da)
    for(let i=0;i<19;i++)a.shape(s*(1.66+i*.37),2.38,-17,.035,2.38,.04,0xc8a458)
    if(!x.G.city.one)a.sign('TELLER   '+(s+3)/2,5*s,3.68,-16.8,3,.52,'#1c3e38')
    a.solid(s*4,-9,2.43,.8,.95,0x67503e)
  }
  const {shape,sign}=a,stone=0xd6c8b2,brass=0xb18a48,rail=0x1c3936
  if(!x.G.city.one)for(let i=0;i<20;i++)for(let j=0;j<25;j++)if((i+j)%2===0)shape(i-9.5,.007,-j-.5,.993,.013,.993,0x8a8e82)
  for(const s of [-1,1]){
    for(const u of [1.9,2.11,6.27])shape(s*u,.019,-12.5,.085,.012,25,rail)
    for(const z of [-4,-11,-18,-23]){
      const u=s*9.71
      shape(u,3.33,z,.24,4.53,3.72,rail)
      for(let i=0;i<4;i++)for(let j=0;j<5;j++)shape(u-s*.15,1.77+j*.813,z-1.33+i*.89,.05,.754,.83,x.G.city.one?['+#78848d','+#a49c91','+#c6cfd2','+#d4dddf','+#e2e5e1'][j]:j<2?'+#c3d6d4':'+#fff1d5')
      shape(u-s*.18,1.21,z,.48,.15,4,stone)
      shape(u-s*.13,5.65,z,.33,.24,4.16,brass)
    }
    for(const z of [-5,-12,-19]){
      for(const y of [.54,.81,5.31,5.52])shape(s*7.7,y,z,1.46,.115,1.46,brass,'round')
      for(let j=0;j<12;j++)shape(s*7.7+.64*Math.cos(j*.524),3.1,z+.64*Math.sin(j*.524),.088,4.4,.088,0xb9ac95,'round')
    }
    for(let j=0;j<3;j++){
      const u=s*(2.61+j*2.38)
      shape(u,.55,-16.49,2.13,.9,.065,brass)
      shape(u,.55,-16.445,2.03,.81,.05,rail)
      shape(u,2.7,-16.91,2.29,.068,.08,brass)
      shape(u,1.26,-16.43,.49,.04,.29,0xf3e9d2)
      shape(u,1.53,-16.6,.29,.41,.09,rail)
      sign(String(1+j+(s===1?3:0)),u,1.53,-16.541,.26,.34,'#153330','#ffda86')
    }
    shape(4*s,.62,-9,2.49,.7,.83,rail)
    shape(4*s,1,-9,2.61,.1,1.03,stone)
    for(let j=0;j<4;j++){
      const u=s*2.55,z=-4-j*2.23
      shape(u,.53,z,.064,1.06,.064,brass,'round')
      shape(u,1.06,z,.16,.16,.16,brass,'ball')
      shape(u,.04,z,.41,.08,.41,brass,'round')
      if(j<3)for(let k=0;k<6;k++)shape(u,.94-.19*Math.sin((k+.5)*Math.PI/6),z-(k+.5)*.372,.043,.047,.392,0x8b2d33).rotation.x=-.28*Math.cos((k+.5)*Math.PI/6)
    }
    for(const v of [-5.4,-11.8]){
      const u=s*4
      shape(u,5.39,v,.045,1.58,.045,brass,'round')
      for(const y of [4.53,4.95])shape(u,y,v,1.49,.084,1.49,brass,'round')
      shape(u,4.74,v,1.37,.39,1.37,'+#ffe5a1','round')
    }
    shape(5*s,3.38,-17,7.22,.13,.76,rail)
    for(const v of [-3.3,-15.6]){
      shape(s*8.3,.36,v,.62,.72,.62,0x935d38,'round')
      for(let j=0;j<8;j++)shape(s*8.3+.24*Math.sin(j*2.4),1.04+j*.037,v+.21*Math.cos(j*2.4),.37,.88,.36,0x30573c,'ball').rotation.z=.6*Math.sin(j)
    }
  }
  if(!x.G.city.one)shape(0,4.55,-17.1,17.8,1.27,.68,rail)
  if(!x.G.city.one)sign('CHARLESTOWN    •    SAVINGS',0,4.49,-16.73,13.4,.93,'#173b36','#f5db95')
  shape(0,2.36,-.15,6.32,4.72,.24,0x163739)
  for(const s of [-1,1]){
    shape(s*1.45,2.14,-.31,2.75,4.18,.19,brass)
    shape(s*1.45,2.21,-.44,2.55,3.87,.12,'+#cfdee3')
    for(const y of [1.09,2.95])shape(s*1.45,y,-.57,2.72,.11,.13,rail)
    shape(s*.31,1.23,-.62,.084,.81,.14,brass)
  }
  sign('THOMPSON SQUARE     •     1854',0,4.33,-.46,5.51,.53,'#10302d','#dfc593',Math.PI)
  a.batch()
}})}

const script={"id":"savings","title":"Savings and Groan","by":"fitzy","pay":120000,"after":["smokeshow","molasses"],"pitch":"Nana's money is in Brock's vault. You can't ask for it back, so you bring four rubber masks.","dialogue":[[["mack","How the fuck did you get her to sit for this?","muffled"],
["fitzy","Guy does 'em off a picture. I sent the one on her license.","muffled"],
["mike","I just forgave my father.","muffled, serene"],
["kevin","You said two minutes, right? From now or from when you go in?","gripping the wheel"],
["mack","When we go in. Nobody gets hurt. Nobody does the voice.","muffled"],
["fitzy","You eat yet, sweetheart?","in Nana's voice"],
["mack","Fitzy.","muffled"]],
[["fitzy","Nobody move or I'll feed you!","Nana voice, delighted"],
["teller2","Which one of you's in charge?","hands up"],
["mack","Me.","pointing at self"],
["customer","Is that Dot? Hi, Dot!","on the floor"],
["mike","Hiya, ked.","waving"],
["guard2","Dot, please. I just got dental.","kneeling"]],
[["dot","I got a coupon for a toaster.","very slow"],
["teller2","Which one's robbin' us?","pointing helplessly"],
["dot","Turn sideways for me, sweetheart. ... That's not my chin.","walking up to Fitzy, studying the mask"],
["fitzy","You gotta take that up with the Registry.","tiny, own voice"],
["dot","Well, go on. I put a quarter in the meter.","sits down, crosses her ankles"]],
[["fitzy","That's a Screamin' Eagle. That's a Widow's Regret. That one's just called Dale.","proud"],
["mike","This door's older than all of us. Be nice to it.","reading the wall"],
["mack","How many did you use?","backing up"],
["fitzy","What comes after all of 'em?","thinking"]],
[["cop","You need help with your bags, ma'am?","kindly, too loud"],
["cop","...Ma'am?","sees the street, takes off the headphones"]],
[["fitzy","I'm out! No! It's upside down!","reloading backwards"],
["pin1","Which one's the grandmother?","confused"],
["mike","Behind you, ked.","hands full of coats and money"],
["mack","Where the fuck is Kevin?","firing"],
["kevin","There's two banks. I'm at the one you're not at.","on the phone, small"],
["dot","Scuse me. Scuse me, sweetheart. Duck.","walking through the middle of it with her purse"],
["mike","Aw. Denise just did that cuff.","looking at his sleeve"],
["mack","Mike.","seeing the blood"],
["mike","Don't tell her. She'll do the other one to match.","buttoning it closed"]],
[["mack","Six hundred. Six hundred GRAND.","counting"],
["dot","Where's my book?","from the front seat"],
["dot","Money's money. The book's got their names in it. You want him knockin' on those doors?","looking out the window"],
["mike","Cops got there quick.","looking at Kevin in the mirror"],
["kevin","I know. I was watchin' the time.","too fast"],
["mack","Where's Fitzy?","looking round"],
["fitzy","Oh, aren't you lovely. He's single, you know. My grandson.","Nana voice"]]],"goals":[null,["Take the bank","Be polite. Be fast."],null,["Open the vault","Fitzy brought fireworks"],null,["Hold until the van gets here","Back to back"],null]}

export default mission(script,"bank","day",[
async x=>{
    const {m}=x,road=m.road(site(m,'bank'))
    const a=await x.set({...road.spot,yaw:road.yaw})
    const van=vehicle(a,0,-6.1,0xc9c5ae)
    van.rotation.y=Math.PI
    const [mack,fit,mike,kev]=masked(x,0,-2.08)
    await m.wait(.6)
    await x.cut({},{
      before:{0:m.S.move([-2,1.61,-.91],[1.87,1.64,-.87],[0,1.49,2],{lookTo:[.28,1.49,2],free:true,t:3.1,fov:39}),5:x.close(fit,{t:1.65,act:()=>fit.play('idle')})},
      shots:{0:x.close(mack,{angle:-.2}),1:x.close(fit,{range:1.05,angle:.2}),2:x.close(mike,{angle:-.22}),3:x.close(kev,{angle:.18}),5:x.close(fit,{range:1,angle:.11,push:.16}),6:x.close(mack,{range:1.1})},
      actions:{1:()=>mack.face(fit.spot),3:()=>kev.play('point'),4:()=>fit.face(mack.spot),5:()=>fit.play('wave')},
      tail:m.S.move([0,1,-3],[0,1.1,-2],[0,1.36,2],{t:1.1,free:true,act:()=>[mack,fit,mike].forEach((b,i)=>b.to(x.h.at(i-1,-.1),{speed:2.8}))})
    })
  },
  async x=>{
    const {m,G}=x,a=await bank(x)
    x.objective()
    const crowd=[[-2,-6],[3,-8],[-4,-11],[1,-12]].map(([b,z],i)=>x.person('customer'+i,b,z,Math.PI,{solid:false}))
    for(const u of [-6,-3,3,6])x.person('teller'+u,u,-17.86,Math.PI,{play:'hands',solid:false})
    const guards=[x.person('cop',-6,-8,Math.PI,{hold:'gun'}),x.person('guard2',6,-13,Math.PI,{look:m.cast.looks.cop,hold:'gun'})]
    m.costume(mask('mack'),{show:0})
    x.person('fitzy',-1,-3,0,{look:mask('fitzy')})
    const f=x.friend(-1,-3,{gun:false}),mike=x.person('mike',1.4,-3,0,{look:mask('mike')})
    const field=cover(m,[],[])
    m.places.arm(1,30);G.host.guns.pick(1)
    const n=G.host.guns.stats.shots
    m.toast('Fire into the ceiling')
    await m.until(()=>G.host.guns.stats.shots>n&&G.state.pitch>.14,{kind:'press',press:()=>{G.state.pitch=.68;G.host.guns.fire(true);G.after(.4,()=>G.host.guns.fire(false))}})
    G.host.guns.fire(false);G.state.pitch=0
    x.chat()
    for(const b of [...crowd,...guards])b.play('hands')
    for(const b of [f,mike])b.play('point')
    let panic=.08,index=0,t=0,cried=false
    m.free(field)
    const calm=m.button('calm',{key:'Q',also:true,cool:.38,label:'Easy now',run:()=>{
      const c=crowd[index]
      if(Math.cos(m.yawTo(m.mine(),c)+G.here(c.spot).turn-G.me.yaw)<.84){m.toast('Face the customer');return}
      panic=Math.max(0,panic-.31);c.play('cower');m.sfx('tick')
    }})
    const off=m.each(dt=>{
      if((t-=dt)<=0){index=(index+1)%crowd.length;t=4;crowd[index].play('hands');m.mark(crowd[index],{ring:false,route:false,icon:'star'})}
      const b=crowd[index],diff=m.yawTo(m.mine(),b)+G.here(b.spot).turn-G.me.yaw
      panic=Math.max(0,panic+dt*(Math.cos(diff)>.915?-.23:.035))
      if(panic>1){cried=true;panic=.48;b.play('cower');m.sfx('boo')}
      m.meter('panic',{label:'Panic',value:panic,tone:panic>.65?'bad':'warn'})
    })
    for(const [i,g] of guards.entries()){await x.use(i?6:-6,i?-12:-7,'Disarm');g.play('cower');g.hold('')}
    off();calm.off();m.meter('panic',null);if(!cried)x.bonus('Nobody cried',2000)
  },
  async x=>{
    await bank(x)
    const four=masked(x,0,-7)
    const d=x.person('dot',.3,-1,0)
    await x.cut({teller2:[-3,-8,2.4]},{
      before:{0:x.m.S.move([1.1,1.56,5.45],[.92,1.43,5.5],[.3,1.28,1],{free:true,lookTo:[.3,1.33,3.6],t:2.2,act:()=>{x.m.sfx('door');d.to(x.h.at(.34,-3.69))}}),
        1:x.m.S.still([-.47,1.53,2.73],[0,1.47,6.92],{free:true,t:2.55,fov:38,act:()=>four.forEach(b=>b.face(d.spot))})},
      shots:{0:x.close(d,{angle:.2}),3:x.close(four[1],{range:1.15,angle:-.24})},
      actions:{1:()=>d.to(x.h.at(-.48,-5.34),{face:four[1].spot}),2:()=>d.play('point'),4:()=>d.play('shrug')}
    })
  },
  async x=>{
    const {m,G}=x,a=await x.set('bank','SAFE DEPOSIT   •   1854',13,24,{shell:strongroom,wall:0x878b87,trim:0x373832,height:5,build(a){
      a.kit.floors.length=0
      const floor=(from,to,y,y1)=>a.kit.floors.push({ring:[[-6.5,from],[6.5,from],[6.5,to],[-6.5,to]],y,y1,a:[0,from],b:[0,to]})
      floor(0,-3,2.4,2.4);floor(-3,-8,2.4,0);floor(-8,-24,0,0)
      a.shape(0,1.19,-1.5,13,2.38,3,0x87867e)
      for(let i=0;i<15;i++)a.shape(0,1.2-i*.08,-3.17-i/3,13,2.4-i*.16,.34,0xadaba1)
      for(const s of [-1,1])for(let i=0;i<6;i++)for(let j=0;j<5;j++)a.shape(s*(2.9+i*.62),.32+j*.62,-20,.59,.59,.6,0x8a8171)
      if(x.G.city.one)a.batch()
    }})
    G.host.inside.feet.y=2.4
    const descend=async()=>{
      await x.go(0,-8.5)
      x.objective()
      m.costume(mask('mack'),{show:0})
      x.person('fitzy',1,-9,0,{look:mask('fitzy')})
      x.friend(1,-9,{gun:false})
    }
    if(!G.city.one)await descend()
    const fixed=a.group.children.length
    const door=a.cluster(0,2.01,-16.4)
    const slab=(x,y,z,w,h,d,c)=>a.shape(x,y,z,w,h,d,c,'box',door)
    const wheel=(x,y,z,d,h,c)=>{a.shape(x,y,z,d,h,d,c,'round',door).rotation.x=Math.PI/2}
    for(const side of [-1,1]){
      a.solid(side*4.44,-16.61,4.12,1.11,5,0x3d4547)
      a.shape(side*2.31,2.09,-16.24,.38,4.18,.86,0x878c85)
      for(const y of [.54,2.02,3.5])a.shape(side*2.19,y,-15.72,.32,.62,.32,0xb5a273,'round')
      for(let i=0;i<7;i++)for(let j=0;j<5;j++){
        const u=side*(.43+i*.77)
        a.shape(u,.44+j*.76,-23.5,.74,.74,.65,0x8c9296)
        a.shape(u,.41+j*.76,-23.13,.21,.08,.09,0x252e39)
      }
    }
    a.shape(0,4.62,-16.52,5.2,.92,1.13,0x353a3a)
    a.sign('SAFE  DEPOSIT     •     PRIVATE',0,4.57,-15.93,4.4,.48,'#152e29')
    slab(0,0,0,4.29,4.02,.79,0x262829)
    slab(0,0,.39,4.02,3.85,.21,0x99978a)
    slab(0,0,.52,3.84,3.64,.09,0x294c43)
    for(const y of [-1.26,0,1.26]){
      slab(0,y,.65,3.86,.135,.13,0xb7b7a6)
      for(const k of [-1,1])slab(k*1.53,y,.69,.33,.39,.21,0x93835b)
    }
    wheel(0,0,.74,1.52,.13,0xc9af79)
    wheel(0,0,.84,1.34,.12,0x1e282a)
    for(let i=0;i<4;i++)slab(0,0,.93,1.42,.063,.08,0xac9f85).rotation.z=i*Math.PI/4
    wheel(0,0,1.02,.42,.19,0xc5bc98)
    wheel(-1.08,.63,.67,.49,.24,0x171919)
    wheel(-1.08,.63,.82,.32,.12,0xb9b49d)
    if(G.city.one){
      a.batch(fixed)
      for(let i=0;i<36;i++){
        const q=i*Math.PI/18
        slab(-1.08+Math.sin(q)*.195,.63+Math.cos(q)*.195,.893,.012,i%3?.029:.064,.019,0xffdda2)
          .rotation.z=-q
      }
      for(const s of [-1,1])for(let i=0;i<7;i++)wheel(1.79*s,1.56-i*.52,.76,.106,.11,0xe6cc8b)
      a.pack(door)
      await descend()
    }
    x.chat(0,2)
    for(let i=0;i<6;i++){
      const b=(i%2?1:-1)*1.54,y=.75+Math.floor(i/2)*1.26
      const dot=a.shape(b,y,-15.47,.25,.25,.14,'+#ffcf22','ball')
      await x.use(b,-15,'Place charge '+(i+1)+'/6');dot.visible=false;charge(x,b,'charge',-15.42,y)
    }
    await x.go(0,-9,2);await x.say(2)
    const blast=x.fx.boxes[0]
    await m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[
      m.S.move([1.04,1.56,13.56],[1.18,1.41,14.01],[1.53,1.89,15.33],{free:true,t:.96,act:()=>m.sfx('tick')}),
      m.S.still([-2.18,1.28,9.22],[0,1.86,16],{t:.69,free:true,must:true,act:()=>blast.hit()})
    ])
    for(const c of [0xffcd48,0xfd452e,0x4e82ff,0xfff6de])rain(x,c,15)
    rain(x)
    await x.animate(1.6,k=>{door.position.y=2.01+Math.sin(k*Math.PI)*.63-1.61*k*k;door.position.z=-16.4+3.31*k;door.position.x=-3.61*k;door.rotation.y=-.4*k;door.rotation.x=k*1.57})
    door.position.y=.6
    const clock=m.clock(52,'Alarm','Time to change banks.'),alarm=m.snd?.loop?.('siren',{vol:.24})
    m.own({free(){alarm?.stop()}})
    for(const b of [-4,-2,2,4]){
      const bag=money(a,b,-18)
      await x.use(b,-18,'Fill bag')
      bag.visible=false;x.move.carry();m.sfx('coin')
    }
    const greed=m.button('greed',{label:'One more stack',when:()=>m.far(x.h.at(0,-20))<3,run(){x.bonus('Greed',3500);greed.off();G.state.haul=true;G.state.pinLoot=true;m.own({free(){delete G.state.pinLoot}})}})
    await x.go(0,-10,2);clock.off();alarm?.stop()
  },
  async x=>{
    const a=await bank(x)
    const {m,h}=x
    const mack=x.person('mack',.04,-5.85,Math.PI,{look:mask('mack')})
    const cop=x.person('cop',-1.21,-5.68,1.65)
    const bags=[money(a,-.5,-5.05),money(a,.6,-5.03)]
    const fit=x.person('fitzy',2.6,-7.3,-1.9,{look:mask('fitzy'),hold:'bag'})
    a.shape(-2.36,1,-6.8,1.48,2,.85,0x253339)
    a.shape(-2.36,1.34,-6.35,.83,.49,.04,'+#8bcace')
    a.sign('ATM',-2.36,1.85,-6.35,1,.23)
    a.shape(-2.36,.91,-6.21,1,.085,.38,0x909599)
    await x.cut({},{
      before:{0:m.S.move([-2.3,1.4,3.42],[-1.98,1.58,4.16],[0,1.46,5.65],{t:1.7,free:true,act:()=>cop.to(h.at(-.91,-5.56),{face:mack.spot,stop:.04})}),
        1:x.close(mack,{range:1.43,push:.3,t:10,act:()=>{
          m.music(null);mack.play('idle')
          const beat=(t,fn)=>x.G.after(t,()=>{if(!cop.freed&&m.cut.on)fn()})
          beat(3.9,()=>fit.play('cower'))
          beat(6.45,()=>mack.play('point'))
          beat(7.6,()=>{cop.hold('bag');bags.forEach(b=>b.visible=false);cop.to(h.at(-.66,-1.64),{speed:1.87})})
        }})},
      shots:{0:x.close(cop,{range:1.36,angle:.95}),1:x.close(cop,{angle:-.16,range:1.13})},
      actions:{0:()=>cop.play('point'),1:()=>cop.play('shrug')}
    })
  },
  async x=>{
    const {m,G}=x,a=await x.set('bank')
    const road=m.road(site(m,'bank'))
    await m.walk(road.spot,road.yaw)
    const p=G.here(road.spot)
    a.group.position.set(p.x,G.ground(p.x,p.z),p.z);a.group.rotation.y=-road.yaw-p.turn
    x.h.turn=road.yaw;x.h.at=(r,z)=>m.off(road.spot,r,-z,road.yaw)
    const truck=vehicle(a,0,-31,0x3e4849,7),van=vehicle(a,2,37,0xc9c5ae)
    for(const s of [-1,1]){
      const car=vehicle(a,s*2,-6*s,0x36383e)
      x.fx.breakable(car,'car')
      x.fx.breakable(a.shape(4*s,.6,-9*s,.48,1.2,.48,0xcc3322,'round'),'drum')
    }
    m.costume(mask('mack'),{show:0})
    x.person('fitzy',1,1,Math.PI,{look:mask('fitzy')})
    const f=x.friend(1,1);f.face(x.h.at(0,14))
    const dot=x.person('dot',-4,-3,1.57,{solid:false,tough:true})
    const mike=x.person('mike',3,4,0,{hold:'bag',solid:false,look:mask('mike')})
    const teller=x.person('teller2',3.1,6.1,0,{solid:false,play:'cower'})
    a.shape(4,1.89,-8,.16,3.78,.16,0x243839,'round')
    a.shape(4,3.79,-8,1.59,.28,1.59,0x292c34,'round').rotation.x=1.57
    const dial=a.shape(4,3.79,-7.84,1.41,.06,1.41,'+#f5eddd','round')
    dial.rotation.x=1.57
    const hands=[a.shape(4,4.05,-7.79,.056,.56,.05,0x213338),a.shape(4.19,3.79,-7.79,.39,.06,.04,0x22322f)]
    x.fx.breakable(dial,'glass',()=>hands.forEach(p=>p.visible=false))
    for(const s of [-1,1]){
      const z=7*s,u=3.81*s
      const base=a.shape(u,.44,z,.36,.88,.36,0xc42e20,'round')
      const cap=a.shape(u,.95,z,.42,.29,.42,0xb72a24,'ball')
      a.shape(u,.56,z,.56,.21,.22,0x8d3030)
      x.fx.breakable(base,'pipe',()=>{
        cap.visible=false
        const drops=Array.from({length:16},()=>a.shape(u,.45,z,.12,.39,.12,'+#ade3fc','ball'))
        const off=m.each(()=>drops.forEach((b,i)=>{
          const k=(G.time*.88+i/16)%1
          b.position.set(u+k*s*.57,.4+13*k*(1-k),z+Math.sin(i)*k)
        }))
        m.own({free:off})
      })
    }
    x.chat(0,6);rain(x)
    let rolled=false
    const ram=t=>{
      if(t<4)truck.position.z=-31+t*5
      if(t>=4&&!rolled){rolled=true;dot.to(x.h.at(4,-3));m.sfx('crash');x.fx.blast(a.group.localToWorld(new G.T.Vector3(0,.7,-11)),4)}
      if(rolled){
        const k=Math.min(1,(t-4)/3)
        truck.rotation.z=Math.PI*k
        truck.position.set(4.3*k,5*Math.sin(k*Math.PI)+2.35*k,-11+10*k)
      }
    }
    let elapsed=0
    await x.fight([[-2,-14],[2,-19],[0,-24],[-2,11],[1,14],[3,18],[-1,-26],[3,25]],0,{after:(l,t)=>{
      elapsed=t;ram(t)
    }})
    if(elapsed<7)await m.until(dt=>{ram(elapsed+=dt);return elapsed>=7})
    const street={spot:road.spot,yaw:road.yaw}
    const at=(u,v)=>x.h.at(u,v)
    await m.scene(street,[
      m.S.move([.42,2.43,-3.27],[.87,1.75,-4.32],[2.98,1.23,-5.66],{free:true,t:1.58,act:()=>{
        mike.hold('');money(a,3,4);mike.to(at(2.4,5.86),{speed:2.66,face:teller.spot,stop:.06})
      }}),
      x.close(mike,{range:1.58,angle:.72,t:1.3,act:()=>{
        m.sfx('shot');mike.play('hurt');m.cut.shake(.16)
        const blood=a.shape(0,0,0,.13,.21,.14,0x701d20,'ball')
        const off=m.each(()=>{
          const p=a.group.worldToLocal(new G.T.Vector3(mike.x,mike.y+1.19,mike.z))
          blood.position.copy(p);blood.position.x+=Math.cos(mike.h)*.24;blood.position.z+=Math.sin(mike.h)*.24
        })
        m.own({free:off})
      }}),
      m.S.move([-.1,1.54,-2],[-.4,1.45,-3],[2.74,1.24,-6.23],{free:true,t:1.87,act:()=>{
        mike.to(at(1.31,7.86),{speed:1.51});teller.to(at(2.52,8.55),{speed:1.76})
      }})
    ])
    const mack=x.person('mack',.34,6.02,2.49,{solid:false,look:mask('mack'),exact:true})
    mike.face(mack.spot)
    mack.face(mike.spot)
    await m.wait(.38)
    await x.cut({},{from:6,slow:true,shots:{6:x.close(mike,{angle:-.58}),7:x.close(mack,{range:1.3,angle:-.27}),8:x.close(mike,{range:1.11})},actions:{6:b=>b.play('hurt'),8:b=>b.play('shrug')}})
    mack.hidden=true
    await x.animate(2.4,k=>van.position.z=37-32*k)
    await x.use(2,5,'Get in',4)
  },
  async x=>{
    x.m.costume(null)
    const road=x.m.road(site(x.m,'bank'))
    const {m,G}=x,spot={...road.spot,yaw:road.yaw}
    let a=G.city.one?await x.set(spot,'GETAWAY',3.24,5.9,{height:2.4,noDoor:true,shell:()=>{}}):await x.set(spot)
    const cabin=a.cluster(0,0,-3)
    const box=(u,y,v,w,h,d,c)=>a.shape(u,y,v,w,h,d,c,'box',cabin)
    box(0,.03,0,3.24,.1,5.8,0x39383d)
    box(0,2.32,0,3.24,.12,5.8,0x746e62)
    box(0,.93,-2.76,3.22,1.82,.13,0x5c635e)
    for(const q of [-1,1]){
      box(q*1.59,.56,0,.11,1.11,5.65,0x706959)
      box(q*1.59,2.14,0,.12,.31,5.65,0x776d65)
      for(let j=0;j<5;j++)box(q*1.59,1.59,j*1.36-2.71,.11,1,.11,0x4c4746)
      box(q*.85,.21,-1.29,1.01,.42,.88,0x292e35)
      box(q*.85,.82,-1.91,1.02,1.19,.17,0x252631)
    }
    for(const q of [-1,1]){
      box(q*1.62,1.56,0,.06,1.28,5.7,0x445360)
      for(let i=0;i<7;i++)box(q*1.51,1.55,i*.89-2.6,.12,1.18,.09,0x222832)
      box(q*1.54,.99,0,.09,.08,5.7,0xb99c68)
      box(q*.75,2.21,0,.16,.04,4.5,'+#ffe9b1')
    }
    if(G.city.one){a.pack(cabin);vanInterior(m,cabin)}
    const dot=x.person('dot',.83,-4.37,-2.91,{play:'sit'})
    const kev=x.person('kevin',-.85,-4.37,2.94,{play:'steer'})
    const mack=x.person('mack',-.78,-2.25,1.04)
    const mike=x.person('mike',.83,-2.18,-.83)
    money(a,.11,-2.73)
    money(a,-.11,-1.72)
    const stripes=Array.from({length:12},(_,i)=>box(i%2?1.91:-1.91,1.59,i-6,.19,1.22,.39,0x5a5651))
    const ride=m.each(dt=>stripes.forEach(b=>{b.position.z+=dt*10;if(b.position.z>6)b.position.z-=12}))
    await x.cut({},{end:6,shots:{0:x.close(mack,{range:1.61}),1:x.close(dot,{angle:.31,range:1.18}),2:x.close(dot,{angle:-.31,range:1.05})},before:{2:x.close(dot,{angle:.1,range:1.12,t:2.4})},actions:{0:()=>mack.play('cheer'),1:()=>dot.play('sit'),2:()=>dot.play('sit'),3:()=>mike.face(kev.spot),4:()=>kev.play('steer'),5:()=>mack.play('shrug')}})
    ride()
    for(const b of [mack,dot,kev,mike])b.hidden=true
    for(const obj of a.group.children)obj.visible=false
    if(G.city.one){x.reset();a=await x.set(spot)}
    const f=x.person('fitzy',0,-1,Math.PI,{look:mask('fitzy'),solid:false})
    a.shape(0,.43,-1.1,2.3,.16,.58,0x715232)
    for(const s of [-1,1])a.shape(.87*s,.22,-1.1,.12,.44,.51,0x202631)
    f.play('sit')
    const couple=[x.person('couple0',-1.53,-.76,1.45,{solid:false}),x.person('couple1',1.58,-.96,-1.55,{solid:false})]
    couple.forEach(c=>{c.face(f.spot);c.play('wave')})
    const cops=Array.from({length:11},(_,i)=>x.person('cop'+i,(i-5)*.68,-6-i%2,Math.PI,{look:m.cast.looks.cop,solid:false}))
    await x.cut({},{from:6,shots:{6:x.close(f,{range:1.26,angle:.08})},actions:{6:()=>{
      f.play('sit');cops.forEach((c,i)=>c.to(x.h.at((i-5)*.67,-2.43-i%2),{speed:1.46,face:f.spot}))
    }},tail:m.S.move([0,1.18,-.93],[0,1.62,-5.36],[0,1.24,1.65],{free:true,t:3.55,act:()=>cops.forEach(b=>b.play('guard'))})})
  }
])
