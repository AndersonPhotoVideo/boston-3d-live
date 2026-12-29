import {mission,site} from './act-story.js'
function manor(x){return x.set('mansion','COMMONWEALTH AVENUE',16,28,{wall:0x62323b,trim:0x3c2518,floor:0x795336,glow:'+#ffe2a3',height:5.4,build(a){
  a.solid(0,-9.5,2.12,7.38,.88,0x573420)
  a.shape(0,.89,-9.5,2.23,.034,7.49,0xe6d6ba)
  for(let i=0;i<6;i++){
    for(const s of [-1,1])a.shape(s*.74,.932,-6.4-i*1.19,.42,.035,.42,0xfffcf2,'round')
    a.shape(0,1.14,-6.4-i*1.19,.07,.44,.07,0xf6e1c4,'round')
    a.shape(0,1.39,-6.4-i*1.19,.048,.14,.05,'+#ffcd56','ball')
  }
  for(const s of [-1,1]){
    a.solid(4.54*s,-19,6,1,4.8,0x443029)
    a.solid(6.69*s,-10,1,9,1.14,0x6f3e21)
  }
}})}
const script={"id":"blacktie","title":"Black Tie, Brown Bag","by":"dot","pay":50000,"after":["doorsclosing"],"pitch":"the book is in this house. So is the man who had Mike killed, and he's having people to dinner.","dialogue":[[["dot","Serve from the left. Clear from the right. Don't spit in nothin'.","firm"],
["fitzy","Nothin'?","disappointed"],
["dot","Not the soup. Soup's innocent.","thinks"]],
[["guest1","You people are marvellous.","to Mack, taking a shrimp"],
["chef","WHO TOUCHED MY DUCK?","screaming"],
["fitzy","Nobody.","mouth full"],
["fitzy","Mack. MACK. Look at the sweater.","in the study, staring at a framed photo"],
["fitzy","He's from CONNECTICUT? We been gettin' shot at by a guy who owns a SAILBOAT?","outraged"]],
[["brock","Red.","holding up his glass"],
["brock","So there's this tunnel. Under the park. And I got twelve drums of gas in it and a phone. And who comes runnin' down the tracks? Not a cop. Not a soldier. A junkie with an umbrella.","to the table, enjoying himself"],
["guest2","No.","laughing politely"],
["brock","I swear to God. He shuts the door on HIMSELF. Who does that? Six years clean, I heard. Six years, for what? To die in a sewer for a couple of...","laughing"],
["brock","Your hand's shakin', sweetheart. Was he a friend of yours?","softly, still facing the table"],
["mack","He was better than everybody in this room.","sets the bottle down, very gently"],
["brock","There it is.","delighted"],
["mack","You're from Greenwich.","level"],
["brock","I summered in the Bronx.","the accent slips"]],
[["fitzy","It's OVERCOOKED!","swinging it by the legs"],
["chef","It was PERFECT!","weeping"],
["pin1","Is he really from Connecticut?","from cover, shaken"],
["pin2","I got the TATTOO, Tommy.","from cover, shaken"]],
[["fitzy","July fourth. That's the Hatch Shell. That's the CONCERT.","reading"],
["mack","He's sellin' the book. In front of everybody.","looking back at the lit window"]]],"goals":[null,["Serve dinner and find the study","Tray up, mouth shut"],null,["Get out","Take the plans"],null]}

export default mission(script,"mansion","sunset",[
async x=>{
    await x.set('mansion')
    for(const [id,b] of [['fitzy',1],['mack',-1]])x.person(id,b,-2,b*-1.2,{look:{fig:id==='mack'?'m1':'m5',wear:'plain',top:0xffffff,low:0x1b1d21}})
    await x.cut({dot:[0,-3,Math.PI]})
  },
  async x=>{
    const a=await manor(x);x.friend();x.objective()
    x.move.carry()
    const tray=a.shape(0,.91,-2,.73,.035,.73,0xd4c6b4,'round')
    let spill=false
    const off=x.m.each(dt=>{
      const [b,z]=x.h.mine();tray.position.set(b,1,z-.58);tray.rotation.z=Math.sin(x.G.time*4)*x.G.me.speed*.115
      if(Math.abs(tray.rotation.z)>.45)spill=true
      x.m.meter('tray',{label:'Steady',value:1-Math.abs(tray.rotation.z)})
    })
    for(const [i,z] of [-7,-10,-13].entries()){await x.use(-2,z,'Serve');await x.say(i,i+1)}
    off();tray.visible=false;x.move.carry(false)
    const limit=x.m.clock(90,'Dessert','Dinner went cold.')
    x.h.actor('dog',3,-18)
    await x.work(0,-19,'Pick lock')
    const painting=a.sign('⛵',0,1.65,-25,3,2,'#24455e')
    await x.use(0,-24,'Turn it over')
    painting.visible=false
    a.sign('Brock, Greenwich, first regatta.',0,1.6,-25,3.6,.58,'#eddebc','#322118')
    await x.say(3)
    await x.work(0,-24,'Copy plans',3.4)
    limit.off();if(!spill)x.bonus('Before dessert',10000)
  },
  async x=>{
    const a=await manor(x),{m}=x
    const brock=x.person('brock',0,-14,Math.PI),mack=x.person('mack',-1.59,-13,1.53)
    const guests=Array.from({length:12},(_,i)=>x.person('guest'+(i+1),i%2?1.63:-1.63,-6-Math.floor(i/2)*1.21,i%2?-1.57:1.57,{play:'sit'}))
    const bottle=a.shape(-.39,1.49,-12.86,.11,.46,.11,0x22321e,'round')
    const wine=a.shape(-.15,1.04,-12.9,.106,.01,.106,0x771227,'round')
    a.shape(-.15,.984,-12.9,.018,.145,.018,0xdad4c2,'round')
    const label=document.createElement('button')
    label.textContent='Hold steady   ·   E'
    label.style.cssText='position:fixed;right:6%;bottom:26%;padding:16px;border:1px solid ivory;border-radius:24px;color:ivory;background:#231815db;z-index:1000;touch-action:none'
    let held=false,time=0,stability=0
    const key=e=>{if(e.code==='KeyE')held=e.type==='keydown'}
    label.onpointerdown=e=>{label.setPointerCapture(e.pointerId);held=true}
    label.onpointerup=label.onlostpointercapture=()=>held=false
    addEventListener('keydown',key);addEventListener('keyup',key)
    const control=m.own({free(){removeEventListener('keydown',key);removeEventListener('keyup',key);label.remove()}})
    await x.cut({},{end:1,slow:true})
    document.body.append(label)
    const off=m.each(dt=>{
      time+=dt;stability+=((held?1:0)-stability)*(1-Math.exp(-dt*6))
      const shake=(.014+time*.003)*(1-stability*.83)*Math.sin(time*26)
      bottle.rotation.z=-1.14+shake;bottle.position.x=-.39+shake
      wine.scale.y=Math.min(.16,.01+time*.005);wine.position.y=1.045+wine.scale.y/2
    })
    const shot=m.S.still([-.4,1.27,12.19],[-.15,1.19,12.9],{fov:34,free:true})
    await x.cut({},{slow:true,from:1,end:5,shots:{1:shot,2:shot,3:shot,4:shot},tail:{...shot,t:2.6}})
    off();m.free(control);bottle.rotation.z=0;bottle.position.y=1.16
    for(const a of guests){a.hold('gun');a.play('aim')}
    await x.cut({},{from:5,slow:true,actions:{7:()=>guests.forEach(a=>a.face(brock.spot))}})
  },
  async x=>{
    const a=await manor(x)
    x.chat();x.friend(-2,-3,{gun:false})
    for(let i=0;i<3;i++){
      x.targets.length=0
      if(i===2){const light=a.shape(0,4,-17,2,.42,2,0xd7b462,'round');await x.animate(.83,k=>light.position.y=4-3.8*k*k);x.fx.breakable(light,'glass').hit()}
      await x.fight([[-3,-7-6*i],[3,-8-6*i],[0,-17-3*i]],2)
      await x.go(2,-9-i*6)
    }
    for(let i=0;i<4;i++){const g=x.person('pin'+(20+i),i-2,-22,Math.PI);g.play('hands');g.to(x.h.at(i-2,-26))}
    await x.use(0,-24,'Take plans')
  },
  async x=>{
    const a=await x.set('mansion')
    a.sign('JULY 4    /    HATCH SHELL',0,1.14,-2,.74,.34,'#ebe0c6','#18242a')
    await x.cut({fitzy:[1,-2,-1.5],mack:[-1,-2,1.5]})
  }
])
