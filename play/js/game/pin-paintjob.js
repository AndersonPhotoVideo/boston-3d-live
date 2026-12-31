import {mission} from './act-story.js'
import {stealth} from './act-stealth.js'
import {museum,bedroom,steps} from './set-museum.js'

const script={"id":"paintjob","title":"Paint Job","by":"prof","pay":150000,"after":["staywithme"],"pitch":"Brock is showing off Nana's trophy at a museum party. The Sox trophy, on a plinth, with a card that says \"On loan\".","dialogue":[[["prof","The trophy is here. And these are the lasers."],
["fitzy","Is that my kidney?"],
["prof","That is the gift shop. Please don't breathe so much."],
["mack","How do I get past the lasers?"],
["prof","They run on electricity. I shall turn it off."],
["mack","At the museum."],
["prof","At the museum, yes."],
["mack","Just at the museum."],
["prof","Mack. I have done the calculations."],
["fitzy","I love your calculations."],
["fitzy","I love your little tie."],
["prof","...Thank you, Fitzy."],
["mack","What have they got him on?"],
["prof","I believe all of it."],
["fitzy","I'm gonna be on the phone with you the whole time, Mack."],
["mack","I know, bud."],
["fitzy","The whole time."]],[["guest1","It's so brave."],
["guest2","That's the radiator, Margaret."],
["pin1","I look like a fuckin' penguin's lawyer."],
["fitzy","What's it like?"],
["mack","It's rich people."],
["fitzy","Is there food?"],
["mack","There's shrimp."],
["fitzy","Get me a shrimp."],
["mack","I can't bring you a shrimp, Fitz."],
["fitzy","How big are they?"]],[["fitzy","Which one's the trophy?","in your ear"],
["mack","The one without a dick.","whispering among the statues"],
["fitzy","That doesn't narrow it down. They broke a lot of 'em off.","long pause"],
["guard2","Fourteen years I've guarded a bowl of fruit. Shoot me or buy me a beer.","alone on a stool"]],[["prof","There. The museum's power is off."],
["mack","Prof."],
["prof","Yes?"],
["mack","How much did you turn off?"],
["prof","The museum is off."],
["mack","I'm lookin' out the window. There's no city."],
["prof","But the museum is also off."],
["fitzy","Mack? Everythin's beepin' here."],
["fitzy","Is it supposed to beep?"],
["prof","They have a generator. I checked. I checked it twice."],
["fitzy","Oh, there it goes. It's all orange now. It's nice."]],[["pin1","I GOT him! I got... that's marble. That's marble.","shooting a statue"],
["guard2","Not the pears!","ducking, to his fruit"]],[["mack","I got your trophy, Dot. And I got the guest list. He's on it. Brock Vanderbronx, plus one."],
["dot","Who'd go anywhere with him?"],
["mack","It doesn't say. It's just a letter."],
["dot","What letter?"],
["mack","...I can't make it out. It's dark."],
["fitzy","Kevin came by today."],
["mack","Yeah?"],
["fitzy","He brought me grapes. He sat there for like an hour. He kept sayin' sorry."],
["mack","For what?"],
["fitzy","That's what I said. I said, for what?"],
["fitzy","He's a good kid. Saturday's gonna be nice."]]],"goals":[null,["Find the trophy","Blend in. Hold a glass."],
["Cross the gallery","Don't touch anything old"],null,["Take the trophy and get out","They can't see either"],null]}

const {PI,sin,abs}=Math
const shot=(from,look,t,act,to,fov=42)=>({free:true,from,look,t,act,to,fov})
const tux=(fig='m2')=>({fig,wear:'plain',top:0x171926,low:0x161620,hair:0x3a2624})
const staff=x=>x.person('guard2',3.11,-24.43,-1.44,{play:'sit',look:{fig:'m4',wear:'plain',top:0x314161,low:0x181b29,hair:0x8b7970}})
const hall=(x,start,dark=false)=>x.set('museum','MUSEUM OF FINE ARTS    /    BOSTON',20,64,{height:12,noDoor:true,shell:(m,a)=>museum(m,a,dark)},start)
function timed(m,run){
  const off=m.each(run)
  m.own({free:off})
  return off
}
function mount(a,T){
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-PI/2),rot=new T.Quaternion(),offset=new T.Vector3()
  a.placement=(buffer,start)=>{
    for(let i=start;i<start+19*8;i+=8){
      rot.fromArray(buffer,i).premultiply(q).toArray(buffer,i)
      offset.fromArray(buffer,i+4).applyQuaternion(q).toArray(buffer,i+4)
    }
  }
}
async function bed(x){
  const a=await x.set('hospital','ROOM 13',8,8,{height:3.6,noDoor:true,shell:bedroom})
  const f=x.person('fitzy',0,-3.21,0,{floor:()=>a.place.y+.952,solid:false}),p=x.person('prof',-1.02,-4.19,1.56),k=x.person('mack',1.09,-4.09,-1.54)
  mount(f,x.G.T)
  const pillow=()=>shot([.642,1.26,5.48],[0,1.029,4.88],2)
  const map=()=>shot([.233,2.086,4.41],[0,1.048,4.29],2)
  const two=()=>shot([-.08,1.97,1.885],[0,1.369,4.11],2,undefined,undefined,46)
  const rest=()=>f.play('idle')
  await x.cut({},{
    before:{0:shot([2.45,1.949,2.06],[-.153,1.164,4.44],3.46,()=>{p.watch(f);k.watch(p)},[1.61,1.75,2.34],49),10:shot([.17,1.17,5.64],[0,1.086,4.96],3.04,rest,[.293,1.154,5.57])},
    shots:{0:map(),1:pillow(),2:x.close(p),4:two(),6:shot([.262,1.46,3.67],[-1.02,1.51,4.19]),8:x.close(p,{range:1.11}),9:pillow(),10:shot([.12,1.294,4.94],[-1.02,1.333,4.19]),12:two(),14:pillow(),16:shot([-.51,1.292,5.61],[0,1.031,4.94])},
    actions:{0:()=>p.play('point'),1:rest,2:()=>p.watch(k),5:()=>k.play('guard'),7:()=>k.play('point'),9:rest,10:rest,11:()=>p.watch(f),13:()=>p.watch(k),14:rest,15:()=>k.watch(f),16:rest},
    tail:shot([-.74,1.202,4.97],[1.09,1.461,4.09],2.56,()=>k.play('idle'))
  })
}
async function party(x){
  const {m}=x,sky=await x.choice('After hours',['Through the kitchen','Down from the skylight'])
  await hall(x,sky?[1.85,-5.92,0]:[0,-1.87,0])
  if(sky)await x.move.climb(x.h.at(3.51,-7.14))
  const guests=[[-6.7,-5.64,-1.36],[-6.19,-4.87,-.49],[-5.68,-9.49,-2.87],[-5.69,-10.58,.21],[5.92,-11.71,-2.87],[5.63,-12.84,.31],[2.52,-3.99,1.87],[-3.97,-14.96,-1.83],[-5.62,-14.68,1.54],[5.93,-6.42,-2.69],[5.46,-7.23,.49],[3.79,-13.55,-1.37]]
  const palette=[0x4e7886,0x91384b,0x291f31,0x2d463e,0x87663e,0x7c4662]
  guests.forEach(([u,v,q],i)=>{
    const id=i===2?'pin1':i===3?'pin2':'guest'+(i+1)
    x.person(id,u,v,q,{play:i===2?'guard':i%3?'talk':'point',solid:false,look:i===2||i===3?{...tux(i===3?'m4':'m2'),wear:'gala'}:{...tux(['f2','f4','m2','m5','f1'][i%5]),top:palette[i%6],hair:[0xa57258,0x362625,0x998575][i%3]}})
  })
  for(let j=0;j<4;j++)x.person('strings'+j,2.03+j*.833,-16.95+.23*(j-1.5)**2,PI,{look:tux(['m1','f2','m4','f4'][j]),play:'sit',solid:false})
  const wardrobe=m.cast.people.W
  for(const actor of Object.values(x.actors))wardrobe.want(actor.def,actor.prop)
  wardrobe.finish()
  x.objective()
  x.move.carry(true,'drink')
  await x.use(-5.68,-5.064,'Listen')
  await x.say(0,2)
  m.toast('First patrol turns at the blue vase')
  await x.use(-4.56,-10.15,'Listen')
  x.actors.pin1.play('shrug')
  await x.say(2,3)
  m.toast('Raised walkway   /   above the sensors')
  x.chat(3,9)
  await x.use(4.74,-12.64,'Listen')
  await m.heard(35)
  m.toast('Second patrol stops at the far arch')
  await x.go(0,-18.74)
  await m.wait(2.84)
  await x.say(9)
  x.move.carry(false)
}
function fragile(x,a){
  const pieces=a.exhibits.map(({x:u,z,break:shatter})=>{
    const proxy=a.shape(u,1.869,z,.84,1.54,.76,0)
    proxy.visible=false
    return x.fx.breakable(proxy,'statue',shatter)
  })
  const armour=a.shape(-2.36,1.12,-36.04,.779,1.964,.59,0)
  armour.visible=false
  const suit=x.fx.breakable(armour,'crate',a.topple)
  const chain=a.shape(0,4.55,-32,2.09,1.2,2.1,0)
  chain.visible=false
  return {pieces,suit,chain:x.fx.breakable(chain,'glass',a.drop)}
}
async function cross(x){
  const {m,G}=x,a=await hall(x,[0,-19.38,0])
  x.objective()
  fragile(x,a)
  const g=staff(x)
  const buy=m.button('beer',{label:'Buy him a beer   $20',when:()=>m.far(g)<2.2,run:()=>{
    if(G.spend(20,'Beer')){
      m.v.beer=true;buy.off();g.play('drink')
      g.watch({x:g.x-1,y:g.y+6,z:g.z})
    }
  }})
  const guards=stealth(x,[[[-2.18,-25.12],[1.47,-31.55]],[[2,-37.33],[-1.41,-43.11]]],{range:7.72,stash:x.h.at(-3.88,-34)})
  const beams=Array.from({length:5},(_,i)=>a.shape(0,.94,-24-i*4,5.28,.024,.024,'+#ff2b18'))
  let hit=false
  const off=timed(m,()=>{
    const [u,v]=x.h.mine()
    beams.forEach((p,i)=>{
      const phase=sin(G.time*1.76+2.134*i)
      p.position.y=1.37+1.19*Math.max(-1,Math.min(1,phase*1.42))
      if(!hit&&(abs(u)<2.68&&p.position.y<1.73&&abs(v-p.position.z)<.208||abs(u)<1.79&&abs(v-p.position.z+.91)<.39)){
        hit=true;guards.alert();m.ui.flash('#a92521');m.sfx('siren');m.toast('Security tripped   /   quiet bonus lost')
      }
    })
  })
  await x.say(0,2)
  await m.wait(3.28)
  await x.say(2,4)
  await x.go(0,-45.35)
  off();buy.off();await guards.finish()
  if(hit)m.v.quiet=false
}


async function power(x){
  const {m}=x,a=await hall(x,[0,-46.13,0]),k=x.person('mack',1.31,-58.87,0)
  const patrons=[[-5.79,-54.9],[5.68,-54.91],[6.32,-54.16],[-5.81,-53.98],[-3.26,-52.81],[3.21,-53.17]].map(([u,v],i)=>x.person('guest'+i,u,v,i%2?.52:-2.61,{play:'talk',solid:false,look:{...tux(['m1','m4','f2','f4','m2','m3'][i]),top:[0x43384a,0x26232e,0x923441,0x376257,0x222136,0x412328][i]}}))
  const outage=()=>{
    k.play('idle');a.power(0);m.sfx('switch')
    for(const actor of patrons)actor.play('cower')
    let t=0,n=0
    const stop=timed(m,dt=>{
      t+=dt
      while(n<patrons.length&&t>1+n*.343){
        const dest=(n%2?1:-1)*(1.424+n*.12)
        patrons[n++].to(x.h.at(dest,-43.52),{speed:3.24})
      }
      if(n===patrons.length)stop()
    })
  }
  const night=()=>shot([-.836,1.344,59.73],[.1,4.63,76],2.91,undefined,undefined,39)
  const kill=(l,r)=>()=>{
    let t=0,i=l
    m.sfx('click')
    const stop=timed(m,dt=>{
      t+=dt
      while(i<r&&i-l<t*(m.bot?10:3.35))a.lamps[i++]()
      if(i>=r)stop()
    })
  }
  const think=()=>k.play('idle'),ear=()=>k.play('phone')
  await x.cut({},{
    slow:true,
    before:{
      0:shot([-2.66,1.72,51.56],[0,1.98,57.63],2.63,ear,[-1.91,1.73,52.82]),
      1:[
        shot([-.72,1.58,47.35],[0,2.21,60],2.2,outage,undefined,60),
        x.close(k,{t:2.53,range:1.34,angle:.55}),
        shot([3.51,1.59,58.79],[1.2,1.49,61.52],3.48,()=>k.to(x.h.at(.49,-62.21),{speed:1.23,through:true,face:x.h.turn}),[2.48,1.61,60.31]),
        shot([-.7,1.81,61.08],[-15,4.4,77],2.86,kill(0,7)),
        shot([1.08,1.91,60.3],[1.74,5.232,77],2.57,kill(7,13),[1.36,2.16,61.45],54),
        shot([1.46,1.58,60.21],[9,3.72,76],3.63,kill(13,21),[1.67,1.58,61.13],51)
      ],
      6:shot([3.87,1.51,62.86],[.532,1.48,62.02],3.32,think),
      8:x.close(k,{t:2.3,range:1.03,act:think}),
      10:[night(),x.close(k,{t:3.17,angle:-.57,range:1.05,act:think})]
    },
    shots:{0:shot([-1.74,1.366,55.87],[.44,1.734,58.42]),1:x.close(k,{angle:.67}),2:night(),4:shot([-1.17,1.5,61.84],[.53,1.45,62.12]),5:night(),7:x.close(k,{angle:.59}),9:night(),10:x.close(k,{angle:-.52})},
    actions:{0:ear,1:ear,2:think,3:ear,4:think,5:ear,6:think,7:ear,8:think,9:ear,10:think},
    tail:shot([-.31,1.76,60.58],[.55,1.81,63.45],2.9,think)
  })
}
async function escape(x){
  const {m}=x,a=await hall(x,[.52,-61.75,PI],true),clean=m.v.quiet
  const g=staff(x),{pieces,suit,chain}=fragile(x,a)
  if(m.v.beer)g.watch({x:g.x-1,y:g.y+6,z:g.z})
  x.objective()
  const guards=stealth(x,[[[1.78,-41],[1,-35]],[[-1,-32],[-1,-24]],[[2.42,-14],[4.78,-10]]],{range:4,half:.53})
  await x.use(0,-58.84,'Take trophy')
  if(!clean)guards.alert()
  a.cup.visible=false
  let broken=false
  const off=timed(m,()=>{
    if(!broken&&(!clean||guards.loud)&&x.h.mine()[1]>-46){
      broken=true
      g.watch(null).play('cower')
      const shooter=x.targets[0]
      if(!shooter.down){shooter.face(x.h.at(3.41,-42));shooter.play('shoot')}
      m.sfx('gun');pieces[9].hit();m.ui.flash('#f38b43')
      x.chat()
      let t=0,hit=0
      const stop=timed(m,dt=>{
        t+=dt
        if(t>1.08&&hit===0){hit++;suit.hit();pieces[3].hit();m.sfx('gun')}
        if(t>2.27){chain.hit();stop()}
      })
    }
  })
  await x.go(0,-2.32)
  off()
  await guards.finish()
  if(clean&&m.v.quiet)x.bonus('On loan',30000)
}
async function list(x){
  const a=await x.set('museum','HUNTINGTON AVENUE',24,17,{height:14,noDoor:true,shell:steps},[1,-1.47])
  const k=x.person('mack',0,-4.29,0)
  const card=()=>shot([.33,1.36,5.126],[.304,1.146,4.552],3.21,()=>{a.read();k.play('text')},[.302,1.334,5.074],31)
  const wide=()=>shot([-1.63,1.26,6.89],[-.16,1.23,4.24],3)
  const still=()=>k.play('idle'),read=()=>k.play('text'),phone=()=>k.play('phone')
  const fan=()=>{
    let t=0
    read()
    const stop=timed(x.m,dt=>{
      t+=dt;a.card.rotation.x=-.41+.48*sin(t*9.2)
      if(t>1.71){a.card.rotation.x=-.41;stop()}
    })
  }
  await x.cut({},{
    slow:true,
    before:{
      0:[shot([1.261,1.58,1.24],[0,3.21,11],3.77,fan,[.869,1.56,1.75],57),wide()],
      4:shot([-.42,1.29,4.88],[.18,1.323,4.26],2.76,read),
      5:x.close(k,{angle:.55,range:1.25,t:2.62,act:still}),
      6:shot([-.093,1.63,5.37],[.019,1.557,4.26],2.75,still),
      10:shot([.716,1.31,3.18],[-.08,1.92,6.25],3,still)
    },
    shots:{0:wide(),2:x.close(k,{angle:-.55}),3:shot([1.33,1.28,5.631],[.17,1.423,4.24]),4:x.close(k,{range:1.13}),5:wide(),7:shot([.73,1.31,3.32],[0,2.39,8.25]),9:wide()},
    actions:{0:read,1:phone,2:read,3:phone,4:read,5:still,6:still,7:still,8:still,9:still,10:still},
    tail:[shot([-.71,1.45,6.69],[-.084,1.196,4.24],4.29,read,[-.524,1.35,6.34]),card()]
  })
}
export default mission(script,'museum','night',[bed,party,cross,power,escape,list])
