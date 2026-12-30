import {mission,site} from './act-story.js'
import {saddle,cavalry} from './act-horse.js'
import {money} from './act-props.js'
const script={"id":"hoof","title":"Hoof and Order","by":"duggan","pay":50000,"after":["blacktie"],"pitch":"Brock's men are cutting the book into pages and selling them in the Garden before the big sale. Duggan can't touch them. She's a cop, and half her station is in it.","dialogue":[[["duggan","Eleven times I locked that man up. It was rainin' every time.","looking at the clinic's candles, brought here, by the bridge"],
["mack","You were gettin' him indoors.","understanding"],
["duggan","He said the coffee was better at Station Four. I drove him to Station Four.","gruff"],
["duggan","So I'm not helpin' you. I'm ridin' the same direction, and I brought a shotgun.","mounting"],
["fitzy","Which end's the steerin'?","from a rented horse, facing backwards"],
["duggan","The horse had nine donuts. Don't light a match back there.","passing him"]],
[["pin1","Come on! COME ON!","at full tilt"],
["scooter","You have entered a slow zone.","polite"],
["pin1","No! No no no!","at walking pace, being overtaken by a goose"],
["duggan","BISCUIT! LEFT!","roaring, happy for the first time in a year"]],
[["paul","THE SCOOTERS ARE COMING!","in the swan, tricorn hat"]],
[["cop","Sarge? Sarge, we're supposed to... Sarge?","on the megaphone, unsure"],
["duggan","Then ARREST me, Dennis!","not stopping"]],
[["duggan","He's in here.","reading"],
["mack","Who?","leaning in"],
["duggan","Doyle, Michael. It's a bet. It's... never mind. Dot should tell you.","holding it so nobody else can see"],
["fitzy","I'm never gonna walk right.","lying on the grass, legs apart"],
["duggan","Good boy. That was a good one. That was for the wet fella.","to the horse, very soft"]]],"goals":[null,["Get the pages back","Eleven couriers. Scooters."],null,null,null]}

export default mission(script,"garden","sunset",[
async x=>{
    const a=await x.set('garden'),{m}=x
    const b=saddle(x,null,1,-4),f=saddle(x,'fitzy',-2.8,-5,Math.PI)
    const d=x.person('duggan',0,-4,Math.PI)
    const badge=a.shape(-.15,1.27,-3.78,.11,.14,.04,0xeaca5b,'round')
    badge.rotation.x=1.57
    for(let i=0;i<7;i++)a.shape(-2+i*.16,.12,-2.6,.09,.22,.09,'+#ffd78f','round')
    await x.cut({mack:[-1,-2.7,.6]},{
      before:{0:m.S.move([-3,.35,1],[-2,.65,2],[0,1.4,4],{t:3}),3:m.S.still([-.32,1.6,3],[.4,1.3,4],{t:2.3,act:()=>{badge.visible=false;d.play('push');m.sfx('tick')}})},
      actions:{3:()=>b.mount(d),4:()=>f.play('rear'),5:()=>b.to(x.h.at(1,-15))}})
  },
  async x=>{
    const lawn=site(x.m,'garden')
    lawn.yaw+=Math.PI*.54
    const a=await x.set(lawn),{m}=x
    const b=cavalry(x),birds=Array.from({length:5},(_,i)=>m.actor('goose',x.h.at(-3+i,-12-i),x.h.turn))
    const riders=Array.from({length:11},(_,i)=>{
      const r=(i%3-1)*3,z=-7-i*3.1,man=x.enemy(r,z,'pin'+(i+1)),bike=a.cluster(r,0,z)
      man.h=x.h.turn;man.hold('bag')
      a.shape(0,.16,0,.28,.13,1.22,0x32bf80,'box',bike)
      a.shape(0,.67,-.44,.07,1.08,.07,0x242827,'box',bike)
      a.shape(0,1.17,-.44,.59,.06,.06,0x292831,'box',bike)
      for(const s of [-.53,.53])a.shape(0,.15,s,.29,.09,.29,0x20262b,'round',bike).rotation.z=1.57
      return {man,bike,r,z,i,bag:money(a,r,z)}
    })
    let t=0,n=0,tag
    x.objective();x.chat()
    m.each(dt=>{
      t+=dt
      let nearest=Infinity,next
      for(const p of riders){
        if(p.got)continue
        const {man,bike,bag,i}=p
        if(!man.down&&!man.body){
          const phase=t*.32+i*.63,spot=x.G.here(m.open(x.h.at(p.r+Math.sin(phase)*2.1,p.z-Math.min(11,t*2.8)+Math.sin(t*.6)*2),.6))
          man.h=Math.atan2(spot.x-man.x,man.z-spot.z)
          man.x=spot.x;man.z=spot.z
        }
        bike.position.copy(a.group.worldToLocal(new x.G.T.Vector3(man.x,man.y,man.z)))
        bike.rotation.y=x.h.turn-man.h
        if(man.down)bike.rotation.z=1.42
        bag.position.copy(bike.position);bag.position.y+=man.down?0:.7
        const d=m.far(man)
        if(d<2.5){
          p.got=true;bag.visible=false;man.hold('');man.play('hands');man.solid=false
          m.sfx('tick');m.meter('pages',{label:++n+' / 11',value:n/11})
        }else if(d<nearest){nearest=d;next=man}
      }
      if(next&&tag!==next){tag=next;m.mark(tag,{ring:false,route:false})}
    })
    for(const p of riders)await m.until(()=>p.got,{kind:'go',thing:p.man,spot:p.man.spot})
    m.meter('pages',null)
    if(birds.every(g=>!g.down&&g.hp===g.most))x.bonus('No ducks harmed')
  },
  async x=>{
    const a=await x.set('garden'),paul=x.person('paul',-6,-10,1.57,{play:'sit',solid:false})
    const boat=a.cluster(-6,0,-10)
    a.shape(0,.34,0,4,.62,1.9,0xffffff,'ball',boat)
    a.shape(1.62,1.05,0,.42,1.6,.42,0xfaf6e9,'round',boat)
    a.shape(1.76,1.85,0,.75,.5,.55,0xffffff,'ball',boat)
    a.shape(2.2,1.81,0,.42,.15,.25,0xe58c22,'box',boat)
    x.m.each(()=>{boat.position.x=Math.sin(x.G.time*.42)*6;const p=x.G.here(x.h.at(boat.position.x,-10));paul.x=p.x;paul.z=p.z})
    x.chat();x.m.goal('Clear the lagoon')
    await x.fight([[2,-6],[-5,-7],[4,-15],[-2,-16],[0,-21]],1)
  },
  async x=>{
    await x.set('park')
    const b=cavalry(x,false)
    const line=Array.from({length:9},(_,i)=>x.person('cop'+i,(i-4)*1.3,-15,Math.PI,{hold:'gun'}))
    x.m.goal('Ride through them');x.chat()
    await x.go(0,-10,4)
    line.forEach((a,i)=>{a.hold('');a.to(x.h.at((i<4?-1:1)*(3+Math.abs(i-4)),-15),{speed:3})})
    line[4].play('wave')
    await x.go(0,-24,4)
  },
  async x=>{
    const a=await x.set('park')
    saddle(x,null,2,-5)
    a.shape(0,.51,-4,4,.12,.77,0x765539)
    for(const r of [-1.65,1.65])a.shape(r,.26,-4,.15,.52,.68,0x303635)
    for(let i=0;i<11;i++){const bag=money(a,-1.67+i*.33,-4);bag.scale.setScalar(.38);bag.position.y=.57}
    const page=a.shape(.78,1.15,-4,.23,.32,.02,0xfff5db)
    await x.cut({duggan:[.81,-4.37,Math.PI],mack:[-.62,-3.29,.83],fitzy:[-2,-2,.7,{play:'sit'}]},{
      slow:true,before:{2:x.m.S.still([0,1.34,3.16],[.77,1.18,4],{t:3})},actions:{3:()=>page.visible=false,4:d=>d.face(x.h.at(2,-5))}})
  }
])
