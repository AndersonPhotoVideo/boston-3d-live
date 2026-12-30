import {showroom} from './set-showroom.js'
import {mission,site} from './act-story.js'
import {vehicle} from './act-props.js'
import {stealth} from './act-stealth.js'
function dummy(a,b,z,y){
  a.shape(b,y+1.56,z,.32,.4,.33,0xf4eadf,'ball')
  for(const s of [-1,1])a.shape(b+s*.305,y+1,z,.15,.73,.18,0xeee7dd,'ball').rotation.z=s*.14
  a.shape(b,y+1.1,z,.48,.81,.3,0xeee7dd,'ball')
  for(const s of [-1,1])a.shape(b+s*.12,y+.48,z,.16,.95,.2,0xeee7dd)
  a.shape(b,y+1.69,z,.37,.07,.45,0xf04217)
}
function display(a,u,v,c){
  const g=a.cluster(u,1.01,v)
  a.shape(0,0,0,.27,.084,.48,0xf3ede4,'ball',g)
  a.shape(0,.076,-.032,.236,.16,.392,c,'ball',g)
  a.shape(0,.146,-.145,.22,.183,.175,c,'ball',g)
  a.shape(0,.216,-.145,.16,.048,.129,0x191919,'ball',g)
  for(let i=0;i<4;i++)a.shape(0,.154,.044*i-.045,.154,.014,.017,0xf5f3eb,'box',g)
  return g
}
function store(x,level=1){return x.set('nike',['NEWBURY    /    01    RUN','02    /    COURT','03    /    ARCHIVE'][level-1],16,27,{noDoor:true,shell:(m,a)=>showroom(x,a,level),wall:0xa2a3a0,floor:0x5f5f5f,trim:0x161616,build(a){
  if(x.G.city.one)return
  const theme=[0xcb4221,0x26475c,0x73412f][level-1]
  a.shape(0,4.16,-13.5,2.5,.08,26,theme)
  for(const s of [-1,1]){
    a.shape(1.1*s,.012,-13,.053,.019,25,'+#ef7540')
    a.shape(s*7.69,2.74,-13,.31,4.73,25,0x202225)
    for(let j=0;j<4;j++){
      a.sign(['RUN   01','AIR   02','COURT   03','ARCHIVE   04'][j],s*7.48,3.33,-5-5*j,4,.53,'#161619','#f5ecdd',-s*Math.PI/2)
      for(let r=-1;r<=1;r++)display(a,s*(5.03+.12*r),-5-5*j+r*.63,r?theme:0x26273a)
    }
    for(const z of [-9,-19]){
      a.solid(s*2.4,z,1.35,1.9,.78,0xd1cfcb)
      a.shape(s*2.4,.86,z,1.49,.19,2.07,theme)
      display(a,s*2.4,z,0xf5ece2)
    }
  }
  a.sign('LIFT    ↑    01  /  02  /  03',0,2.41,-26.61,3.44,.34,'#141316')
  a.batch()
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const z=-5-i*5
    a.solid(s*5.7,z,1.62,2.96,.84,0xf1eee9)
    dummy(a,s*5.7,z,.84)
    for(let j=0;j<4;j++){
      a.shape(7.59*s,1+j*.47,z,.72,.04,4,0x242427)
      for(let p=0;p<3;p++)x.fx.breakable(a.shape(7.58*s,1.15+j*.47,z+p-1,.5,.26,.72,j%2?0xdc4b18:0xe2dad0),'crate')
    }
  }
}})}
const script={"id":"justdocrime","title":"Just Do Crime","by":"prof","pay":20000,"after":["tparty","finalexam"],"pitch":"the Pinstripes turn dirty money into sneakers and back again. Tag their cash boxes and they'll lead you to the rest.","dialogue":[[["prof","Gentlemen. I got you both jobs on Newbury Street. You start at closing.","pleased"],
["fitzy","How much an hour?","interested"],
["prof","You're the mannequins.","gently"],
["mack","And these go in the cash boxes.","holding a tiny disc"],
["prof","Five trackers. Fitzy, spit it out.","pleased"],
["fitzy","Why's it come in a little tin if it ain't a mint?","defensive"]],
[["shopper","This one looks sad.","to a friend"],
["shopper2","I think this one's got a pulse.","poking Fitzy"],
["guard2","Four hundred bucks for a sneaker. My first car was two hundred, and it came with a guy's wallet.","locking up"]],
[["fitzy","My calf. Mack. My CALF.","whispering, frozen on one leg"],
["mack","Don't.","not moving lips"],
["fitzy","It's doin' the thing where it tries to get off my leg.","whispering"],
["guard2","Whoever did you up was drunk. There. Visor. Now you look incredible.","dressing Mack"],
["mack","I do look incredible.","after he leaves, touched"],
["guard3","No, Ma, I love it. It's quiet. It's just me and the dummies.","on the phone"]],
[["pin1","Five boxes and the dummies. Boss wants 'em for his pool house.","reading"],
["pin2","Jesus. What do they put in these?","picking up Fitzy"],
["pin1","Sand.","not looking up"],
["mack","Oh, no.","whisper"]],
[["fitzy","I'm bein' very brave!","muffled, under four dummies"],
["pin2","That one TALKED! That one's TALKIN'!","backing away"],
["fitzy","I was in there with a guy who had no HEAD, Mack!","free, furious"]],
[],[["prof","All five are moving. Charlestown. A very large brick building with no windows.","on the phone"],
["fitzy","I never had a guy tell me I look incredible before.","still in the visor"],
["mack","He was talkin' to me, you prick. ... You do, though.","also still in the visor"]]],"goals":[null,["Be a mannequin","Pick a pose before the lights go"],
["Tag five cash boxes","Freeze when the light hits you"],null,["Get Fitzy off the van","He's in the pile somewhere"],
["Leave","The door's locked. The window's huge."],null]}

export default mission(script,"prof","night",[
async x=>{
    const a=await x.set('prof')
    for(const s of [-1,1])dummy(a,2.23+s*.48,-5,0)
    const fit=x.person('fitzy',1.32,-3.87,-.66)
    const tin=a.shape(.15,1.04,-4.74,.218,.045,.165,0xde4124)
    for(let j=0;j<5;j++)a.shape(.074+j*.039,1.07,-4.74,.029,.011,.029,'+#7cff85','round')
    await x.cut({prof:[0,-6,3.1],mack:[-1.32,-3.87,.66]},{
      before:{2:x.m.S.move([2.47,1.36,3.53],[2.25,1.52,3.13],[2.23,1.33,5],{t:1.42,free:true})},
      actions:{4:()=>fit.play('cower'),5:()=>fit.play('shrug')},
      tail:x.m.S.still([.17,1.33,4.52],[.15,1.05,4.74],{free:true,t:1.24,act:()=>x.m.sfx('tick')})})
  },
  async x=>{
    const a=await store(x);x.objective()
    x.person('fitzy',1,-6,Math.PI,{play:'hands'})
    const side=await x.choice('Pick a display',['Window','Running aisle'])
    const u=side?-3.11:-1
    for(const v of [-3.11,-1,1])a.shape(v,.038,-6,.97,.076,.97,0xc4c2b8,'round')
    await x.use(u,-6,'Take the plinth',.68)
    const poses=['guard','hands','lean'],i=await x.m.choose('mack','Pick a pose',['Boxer','Surrender','Casual'])
    x.m.cast.player.hold=poses[i]
    x.chat()
    const shopper=x.person('shopper',0,-2,0)
    shopper.to(x.h.at(0,-11))
    const guard=x.person('guard2',-2,-13,Math.PI,{look:x.m.cast.looks.cop,solid:false})
    guard.to(x.h.at(-2,-3.3),{speed:1.28})
    let breath=0
    x.m.button('breathe',{label:'Exhale',when:()=>x.m.far(shopper)>2,run:()=>breath=0})
    await x.animate(8,(k,dt)=>{
      breath+=dt*.166
      if(breath>1){x.m.v.moved=true;breath=.18;x.m.sfx('whoosh');guard.face('you')}
      x.m.meter('breath',{label:'Breath',value:breath})
      if(x.m.far(shopper)<2&&x.G.me.speed>.3)x.m.v.moved=true
    })
    x.m.cast.player.hold=null
  },
  async x=>{
    let a=await store(x);x.objective();x.friend();x.chat(0,3)
    const p=a.shape(0,.21,-14,.94,.42,.94,0xa75819,'round')
    x.m.own({free:x.m.each(()=>{p.position.x=Math.sin(x.G.time)*5})})
    for(let level=1;level<=3;level++){
      if(level>1){
        await x.use(0,-25,'Lift to '+level)
        await x.m.ui.fade(true,.2)
        x.reset();x.objective()
        a=await store(x,level)
        x.m.ui.fade(false,.22)
        x.person('fitzy',1,-3,0,{play:'hands',solid:false})
      }
      const guard=stealth(x,[[[-1,-10],[2,-22]],[[4,-18],[-2,-6]]],{freeze:true,bonus:0})
      if(level===2){
        const scout=x.person('guard2',.78,-5.06,-2.87,{look:x.m.cast.looks.cop})
        const mack=x.person('mack',-.31,-3.73,.71,{look:{like:'mack',fig:'m1',wear:'visor'}})
        const beam=a.shape(-.23,1.52,-3.95,.81,.73,.01,'+#fff0ce','ball')
        beam.material.transparent=true;beam.material.opacity=.045
        await x.cut({},{from:3,end:5,before:{3:x.close(mack,{range:1.04,t:2.48})},actions:{3:()=>scout.play('point'),4:()=>{beam.visible=false;scout.to(x.h.at(4,-5))}}})
        mack.hidden=true;scout.hidden=true;beam.visible=false
      }
      if(level===3)x.chat(5)
      for(let j=0;j<(level===3?1:2);j++){
        const b=j?4:-4,z=j?-19:-7
        a.solid(b,z,.92,.76,.59,0x3c3d42)
        a.shape(b,.75,z,.54,.32,.42,0x303539)
        await x.work(b,z,'Tag '+(level*2-1+j)+'/5',1.1)
        a.shape(b,.93,z,.09,.06,.07,'+#45ff61')
      }
      await guard.finish()
      if(guard.loud)x.m.v.moved=true
    }
  },
  async x=>{
    await store(x)
    vehicle(x.art,0,-21)
    const fit=x.person('fitzy',-1,-14,.2)
    const loader=x.person('pin2',-1,-16,2.36,{look:{fig:'m4',wear:'stripes',hair:0x612915,top:0x1d2640}})
    await x.cut({pin1:[1,-16,-2.5],pin2:[-1,-16,2.36],mack:[1,-14,-.45],fitzy:[-1,-14,.2]},{before:{1:x.m.S.move([1,1.11,14.47],[1.5,1.72,13.16],[-1,1.21,14.76],{t:1.46,free:true,act:()=>loader.to(x.h.at(-1.34,-15.15),{speed:1.2,stop:.07})})},actions:{1:()=>{fit.play('hands');loader.play('push')}},tail:x.close(fit,{range:1,t:1.58})})
  },
  async x=>{
    const a=await store(x);x.objective()
    vehicle(a,0,-22)
    const f=x.person('fitzy',.4,-18,Math.PI,{play:'cower'})
    const rack=a.cluster(0,.14,-17)
    a.shape(0,.08,0,3.9,.16,1.24,0x494849,'box',rack)
    for(let i=0;i<4;i++){
      const start=a.group.children.length
      dummy(a,i-1.5,-17,.3)
      for(const part of a.group.children.slice(start)){part.position.z+=17;part.position.y-=.14;rack.add(part)}
    }
    x.chat(0,2)
    const guards=stealth(x,[[[2,-10],[1,-17]],[[-2,-16],[-2,-8]]],{bonus:x.m.v.moved?0:4000})
    await x.work(0,-16,'Tip the ramp');await guards.finish()
    x.m.sfx('whoosh')
    await x.animate(.81,k=>{rack.rotation.x=k*k*1.52;rack.position.z=-17+k*1.44})
    f.play('hot')
    await x.say(2)
  },
  async x=>{
    const a=await store(x);x.objective();x.friend()
    const glass=x.fx.breakable(a.shape(0,1.75,-24,5,3.5,.08,0x81a6b2))
    await x.go(0,-21)
    const stunt=x.person('mack',0,-21,0,{look:{like:'mack',fig:'m1',wear:'visor'}})
    await x.m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[
      x.m.S.move([2.74,1.24,23.5],[2.25,1,24],[0,1.33,21],{lookTo:[0,1.25,24],free:true,t:1.12,act:()=>stunt.to(x.h.at(0,-24.86),{speed:3.31})}),
      x.m.S.still([.71,1.14,26],[0,1.36,24],{free:true,t:1.26,act:()=>{glass.hit();x.m.cut.shake(.2)}})
    ])
  },
  async x=>{
    const a=await x.set('nike')
    for(const [i,id] of ['fitzy','mack'].entries())x.person(id,i?-.76:.76,-1,i?1.57:-1.57,{look:{like:id,fig:i?'m1':'m5',wear:'visor'}})
    a.shape(0,.87,-1,.46,.042,.31,0x172438)
    const dots=Array.from({length:5},(_,i)=>a.shape(i*.064-.13,.903,-1,.024,.012,.024,'+#46ff7a','ball'))
    x.m.each(()=>dots.forEach((b,i)=>b.position.z=-.9-(x.G.time*.075+i*.02)%.22))
    await x.cut({mack:[0,-1,1.6],fitzy:[1,-1,-1.6]},{before:{0:x.m.S.still([.02,1.66,.87],[0,.89,.998],{free:true,t:1.46})},actions:{0:a=>a.play('phone')}})
  }
])
