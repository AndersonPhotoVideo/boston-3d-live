import {mission} from './act-story.js'
import {manor,street} from './set-manor.js'

const script={"id":"blacktie","title":"Black Tie, Brown Bag","by":"dot","pay":100000,"after":["doorsclosing"],"pitch":"the book is in this house. So is the man who had Mike killed, and he's having people to dinner.","dialogue":[[["dot","You serve from the left. You clear from the right. You don't talk, you don't sit, and you don't eat."],
["fitzy","What if they offer?"],
["dot","They're not gonna offer."],
["dot","And don't spit in nothin'."],
["fitzy","Nothin'?"],
["mack","Fitz."],
["fitzy","I'm just askin'. After what he did?"],
["dot","Not the soup. Somebody worked hard on that soup."]],[["guest1","You people are marvellous."],
["chef","WHO TOUCHED MY DUCK?"],
["fitzy","Nobody."],
["fitzy","Mack. Come here. Look at this."],
["mack","We got ninety seconds."],
["fitzy","Look at the sweater."],
["mack","That's Chip."],
["fitzy","Who's the other one?"],
["mack","\"Brock. Greenwich. First regatta.\""],
["fitzy","Where's Greenwich?"],
["mack","Connecticut."],
["fitzy","He's from Connecticut?"],
["mack","Keep your voice down."],
["fitzy","We been gettin' shot at for nine months by a guy with a SAILBOAT?"]],[["brock","Red."],
["brock","So there's this tunnel, right? Goes under the park. I got twelve drums of gas down there, I got a phone, I'm thinkin' I'm a genius. And guess who shows up."],
["guest2","The police?"],
["brock","You'd think. No. It's this... he's like a bum. He's got an umbrella."],
["guest2","No."],
["brock","I swear to God. And there's a door down there, a big iron thing. And he shuts it. On himself. He's standin' on the wrong side, and he shuts the door."],
["brock","And then somebody tells me the guy was six years clean. Six years! I mean, what for?"],
["brock","Your hand's shakin', pal."],
["brock","Friend of yours?"],
["mack","Yeah."],
["mack","He'd have held the door for you."],
["brock","There it is. I been waitin' since the soup."],
["mack","How's Greenwich?"],
["brock","...I summered in the Bronx."]],[["fitzy","It's OVERCOOKED!"],
["chef","It was PERFECT!"],
["pin1","Is he really from Connecticut?"],
["pin2","I got the TATTOO, Tommy."]],[["fitzy","What is it?"],
["mack","It's a stage. That's the river. That's... I think that's a helicopter."],
["fitzy","What's he need a helicopter for?"],
["fitzy","That's the Fourth. That's the concert."],
["mack","Yeah."],
["fitzy","Everybody goes to that."],
["mack","Everybody in the book goes to that."],
["mack","He's gonna sell 'em, Fitz. While they're sittin' there on their blankets."]]],"goals":[null,["Serve dinner and find the study","Tray up, mouth shut"],null,["Get out","Take the plans"],null]}
const {PI,sin,cos,min,abs}=Math
const shot=(from,look,t=2,act,to,fov=42)=>({from,look,t,act,to,fov,free:true})
const origin=x=>({spot:x.h.at(0,0),yaw:x.h.turn})
const jacket={top:0xfff6e7,low:0x151821,wear:'dinnerService'}
const server=(x,id,u,v,q)=>x.person(id,u,v,q,{look:jacket,solid:false,floor:x.h.floor})
const watch=(a,b)=>a.face(b.spot).watch(b)
const down=a=>a.watch({x:a.x+.5*sin(a.yaw),y:a.y-.86,z:a.z-.5*cos(a.yaw)})
const chef=x=>x.person('chef',-6.82,-18.43,2.39,{look:{fig:'m4',top:0xffeccc,low:0x373743,wear:'plain',hair:0x85736c},solid:false})
function tick(m,fn){
  const free=m.each(fn)
  m.own({free})
  return free
}
function over(m,duration,fn){
  let t=0
  const stop=tick(m,dt=>{t+=dt;fn(min(1,t/duration));if(t>=duration)stop()})
}
async function house(x,stage,start){
  const a=await x.set('mansion','COMMONWEALTH AVENUE',20,24,{height:7.4,noDoor:true,shell:(m,a)=>manor(m,a,stage)},start)
  if(stage!==1)a.door.rotation.y=-PI/2
  if(stage!==2)x.m.costume(jacket,{show:0,sleeve:jacket.top})
  return a
}
function party(x){
  const hues=[0x8c1934,0x171825,0x263658,0x326760,0x191526,0x694471]
  const guests=Array.from({length:12},(_,i)=>{
    const s=i%2?1:-1,fig=['f2','m4','m2','f1','m5','f4'][i%6]
    return x.person('guest'+(i+1),-5+s*1.33,-4.47-Math.floor(i/2)*1.19,-s*PI/2,{play:'sit',solid:false,look:{fig,top:hues[i%6],low:0x211c29,wear:fig[0]==='m'?'gala':'plain',hair:[0x3c2723,0x997257,0x796963,0x191720,0xc8b47e][i%5]}})
  })
  const brock=x.person('brock',-5,-11.72,PI,{play:'sit',solid:false,look:{fig:'m4',size:1.1,top:0xffeac9,low:0x171927,wear:'host'}})
  const wardrobe=x.m.cast.people.W
  for(const a of Object.values(x.actors))wardrobe.want(a.def,a.prop)
  wardrobe.finish()
  return {brock,guests}
}
async function entrance(x){
  await x.set('mansion','SERVICE',24,17,{height:12,noDoor:true,shell:(m,a)=>street(m,a,false)})
  const k=server(x,'mack',-.96,-4.44,1.79),f=server(x,'fitzy',.74,-4.04,-1.22),n=x.person('dot',-.07,-4.99,2.48)
  n.hold('')
  x.m.cast.people.W.finish()
  const hands=()=>shot([.06,1.32,3.51],[.39,1.16,4.48],2.17,()=>{down(n);f.play('text');n.play('push')},[.13,1.21,3.84],38)
  await x.cut({},{
    before:{0:shot([-.12,1.57,1.02],[0,1.27,4.7],3.12,()=>{watch(k,n);watch(f,n);down(n)},[.087,1.51,1.89],53),
      3:[hands(),x.close(n,{t:1.96,act:()=>n.play('think')}),hands()],
      7:[x.close(n,{t:3.23,range:1.1,act:()=>{n.watch(k);n.play('idle')}}),x.close(f,{t:1.93,act:()=>f.play('idle')}),x.close(n,{t:2.74,angle:-.48,act:()=>down(n)})]},
    shots:{0:shot([-.26,1.55,3.57],[-.07,1.41,4.99]),1:x.close(f),3:x.close(n,{angle:-.42}),5:x.close(k),6:x.close(f,{angle:.53}),7:x.close(n,{range:1.09})},
    actions:{0:()=>n.play('point'),1:()=>f.play('shrug'),2:()=>watch(n,f),4:()=>f.play('shrug'),5:()=>watch(k,f),6:()=>watch(f,k),7:()=>watch(n,f)},
    tail:shot([-2.41,1.58,3.23],[.2,1.46,4.54],2.28,()=>{f.play('idle');n.face(x.h.at(0,-7))})
  })
}
async function service(x){
  const {m,G}=x,a=await house(x,1,[-7.8,-19.31,PI])
  const {guests}=party(x),cook=chef(x),f=server(x,'fitzy',-6.89,-20.71,0)
  const gate=x.h.gate('study',[3.75,-16],[6.25,-16],2.8,5.6)
  gate.shut=true
  x.objective();x.move.carry(true,'')
  let spill=false
  const stop=tick(m,()=>{
    const [u,v]=x.h.mine(),q=G.me.yaw-x.h.turn
    a.tray.position.set(u+.56*sin(q),1.04,v-.56*cos(q))
    a.tray.rotation.set(0,-q,sin(G.time*4)*G.me.speed*.115,'YXZ')
    if(abs(a.tray.rotation.z)>.45)spill=true
    m.meter('tray',{label:'Steady',value:1-abs(a.tray.rotation.z)})
  })
  await x.use(-7.25,-4.48,'Serve')
  guests[0].watch('you');await x.say(0,1)
  await x.use(-7.14,-9.73,'Clear')
  await x.use(-7.44,-19.7,'Return tray')
  stop();m.meter('tray',null);a.tray.visible=false;x.move.carry(false)
  await x.cut({},{from:1,end:3,shots:{1:shot([-7.9,1.64,19.76],[-6.82,1.56,18.43]),2:x.close(f,{range:1.04})},
    before:{1:shot([-5.54,1.65,21.46],[-5,1.18,20.55],1.53,()=>{watch(cook,f);f.play('idle')})},actions:{1:()=>cook.play('argue'),2:()=>f.play('idle')},tail:x.close(f,{t:1.88,act:()=>f.play('idle')})})
  const dog=x.h.actor('dog',6.017,-4.36,2.42,{solid:false})
  dog.watch('you')
  const limit=m.clock(90,'Dessert','Dinner went cold.')
  const warning=tick(m,dt=>{if(m.cut.on)limit.add(dt);if(limit.left<24){warning();cook.to(x.h.at(-7.66,-14.85),{speed:1.82});m.toast('The chef is looking for you')}})
  m.goal('Find the study','Up the red stairs')
  await x.go(8.46,-4.96,1.14)
  for(const z of [-8,-11,-14.42])await x.go(8.49,z,1.28)
  await x.work(5,-14.93,'Pick lock')
  gate.shut=false
  await x.animate(.76,k=>a.door.rotation.y=-1.56*k)
  await x.use(4.02,-18.91,'Look at the photograph')
  const k=server(x,'mack',3.21,-18.87,.77)
  m.cast.people.W.finish()
  f.place(x.h.at(4.98,-19.05),x.h.turn-1.27)
  const photo=()=>shot([4.08,4.29,19.08],[4.02,4.148,19.763],2.74,()=>{down(k);down(f)},undefined,43)
  await x.cut({},{from:3,slow:true,before:{3:shot([5.71,4.65,17.42],[4.11,4.17,19.23],2.19,()=>f.play('point')),
    6:photo(),8:shot([3.96,4.33,19.03],[4.02,4.15,19.76],1.97,()=>{k.play('push');over(m,.93,t=>a.photo.rotation.y=PI*t)}),
    11:[shot([3.42,4.31,17.36],[4.93,4.02,19.21],2.2,()=>f.play('sit')),x.close(f,{t:1.76,act:()=>f.play('hot')}),shot([6.19,4.39,17.92],[4.92,4.28,19.1],1.59,()=>f.play('idle'))]},
    shots:{3:x.close(f),4:x.close(k),5:photo(),6:x.close(k,{angle:.66}),8:photo(),10:x.close(k,{range:1.09}),13:x.close(f,{range:1.18})},
    actions:{3:()=>watch(f,k),4:()=>watch(k,f),5:()=>down(f),6:()=>down(k),8:()=>down(k),9:()=>watch(f,k),10:()=>watch(k,f),11:()=>f.play('shrug'),12:()=>k.play('point'),13:()=>f.play('argue')}})
  k.hidden=true;f.watch(null);f.play('idle')
  await x.use(5,-22,'Move the sailboat',1.38)
  await x.animate(.73,t=>a.painting.rotation.y=-1.47*t)
  await x.work(5,-22,'Copy plans',3.4,1.38)
  warning();limit.off();if(!spill)x.bonus('Before dessert',20000)
}
async function wine(x){
  const {m}=x,a=await house(x,2,[-7.3,-10,1.44]),k=server(x,'mack',-6.18,-11.56,1.87)
  const {guests,brock}=party(x)
  a.bottle.visible=false
  const hold=document.createElement('button')
  hold.textContent='Hold steady   Â·   E'
  hold.style.cssText='position:fixed;right:6%;bottom:26%;padding:16px;border:1px solid ivory;border-radius:24px;color:ivory;background:#231815db;z-index:1000;touch-action:none'
  let held=false,steady=0,time=0,fill=.02,target=.02,pouring=false
  const key=e=>{if(e.code==='KeyE')held=e.type==='keydown'}
  hold.onpointerdown=e=>{hold.setPointerCapture(e.pointerId);held=true}
  hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=()=>held=false
  addEventListener('keydown',key);addEventListener('keyup',key)
  const ctrl=m.own({free(){removeEventListener('keydown',key);removeEventListener('keyup',key);hold.remove()}})
  const glass=()=>shot([-5.337,1.283,10.298],[-5.398,1.206,10.954],2,undefined,undefined,36)
  const head=()=>x.close(brock,{range:1.143,angle:.3,t:2.4})
  const wide=()=>shot([-7.772,2.28,12.65],[-4.94,1.25,8.86],2.72,undefined,undefined,54)
  const start=()=>{pouring=true;a.bottle.visible=true;document.body.append(hold);a.flow.visible=true;k.play('push')}
  const stop=tick(m,dt=>{
    if(!pouring)return
    time+=dt;steady+=((held?1:0)-steady)*(1-Math.exp(-dt*6))
    const shake=(.01+fill*.064)*(1-steady*.86)*sin(time*24)
    a.bottle.rotation.z=-2.02+shake
    a.bottle.position.x=-5.38+shake
    a.flow.position.x=a.bottle.position.x
    fill=min(target,fill+dt*(m.bot?.15:.032))
    a.wine.scale.y=fill
    a.flow.scale.y=.38-fill*.186
    hold.style.borderColor=steady>.62?'#8fe6ae':'#ffa966'
  })
  const scrape=()=>{
    pouring=false;a.flow.visible=false;hold.remove()
    for(const g of guests){g.hold('gun');g.play('aim');watch(g,k)}
    m.sfx('click')
    over(m,1.09,t=>{
      a.bottle.rotation.z=-2.02*(1-t)
      a.bottle.position.set(-5.38-.376*t,1.386-.052*t+.25*sin(PI*t),-10.947)
    })
  }
  const gun=wide();gun.act=scrape
  const silence=wide();silence.act=()=>{guests.forEach(g=>watch(g,brock));brock.play('idle')}
  const close=glass();close.act=()=>{k.play('push');over(m,.85,t=>a.bottle.rotation.y=.29*t)}
  await x.cut({},{slow:true,before:{
    0:[shot([-5,1.63,1.73],[-5,1.46,11.93],3.72,undefined,[-5,1.65,3.25],53),shot([-6.71,1.69,10.47],[-5.36,1.21,11.22],2.64,()=>{brock.play('sit');down(k)})],
    1:{...glass(),act:start},6:{...glass(),t:3.54,act:()=>{guests.forEach(g=>g.play('laugh'));m.sfx('tick');target=.78}},
    7:{...glass(),t:2.68,act:()=>{target=1;brock.play('sit')}},8:{...glass(),t:2.76,act:()=>k.play('idle')},
    9:[gun,shot([-4.66,1.346,10.08],[-5.76,1.16,10.947],2.72)],10:close,13:[silence,{...head(),t:2.61,act:()=>brock.play('idle')}]},
    shots:{0:head(),...Object.fromEntries(Array.from({length:8},(_,i)=>[i+1,glass()])),9:x.close(k,{range:1.17}),10:x.close(k,{angle:.49}),11:head(),12:x.close(k,{angle:-.53}),13:head()},
    actions:{0:()=>brock.play('sit'),1:()=>{target=.28;brock.play('sit')},2:()=>target=.32,3:()=>target=.46,4:()=>target=.5,5:()=>target=.716,6:()=>target=.97,7:()=>target=1,8:()=>brock.play('sit'),9:()=>watch(k,brock),10:()=>watch(k,brock),11:()=>watch(brock,k),13:()=>brock.play('shrug')},
    tail:shot([-6.54,1.82,9.38],[-5.1,1.39,11.59],2.77,()=>guests[0].play('aim'))})
  stop();m.free(ctrl)
}
async function dessert(x){
  const {m}=x,a=await house(x,3,[-7.02,-10.7,PI]),f=server(x,'fitzy',-7.3,-12.39,PI),c=chef(x)
  x.friend(-7,-12,{gun:false})
  f.hold('duck')
  x.m.cast.people.W.finish()
  const trio=[x.enemy(-7.34,-4.31),x.enemy(-2.35,-5.34),x.enemy(-2.47,-9)]
  const turn=()=>{
    trio.forEach(g=>g.play('cower'))
    m.sfx('crash');a.flip(0)
    over(m,.86,t=>a.flip(t*t*(3-2*t)))
  }
  await m.scene(origin(x),[shot([-8.94,2.087,3.06],[-4.68,1.13,7.86],1.88,turn,[-8.52,1.68,4.46],56)],{skip:false})
  await x.cut({},{end:2,shots:{0:shot([-8.53,1.28,10.42],[-7.29,1.17,12.41],2,undefined,undefined,52),1:x.close(c,{angle:.35})},
    actions:{0:()=>f.play('argue'),1:()=>c.play('cower')}})
  await x.fight([],2)
  x.targets.length=0
  m.goal('Through the kitchen','Use the island for cover')
  await x.go(-7.87,-15.6)
  await x.fight([[-7.57,-21.83],[-2.21,-22.24],[-2.57,-16.47]],2)
  x.targets.length=0
  m.goal('Get to the stair hall','Service passage or dining room arch')
  await x.go(2.42,-10.77,2.12)
  const guards=[x.enemy(1.43,-5.81),x.enemy(6.22,-5.41),x.enemy(8.43,-9.6,'pin3',{floor:x.h.floor})]
  const crash=()=>{
    m.sfx('gun')
    guards.forEach(g=>g.play('cower'));f.play('cower')
    over(m,1.04,t=>{
      a.fall(t)
      if(t===1){m.ui.flash('#ffda82');m.sfx('glass');m.cut.shake(.46)}
    })
  }
  await m.scene(origin(x),[shot([1.32,1.32,10.96],[4.05,4.34,8],.95,()=>guards[0].play('shoot')),
    {...shot([2.21,1.55,3.31],[4.05,3.46,8],1.42,crash,undefined,60),lookTo:[4.05,.98,8]},
    shot([6.31,.59,9.64],[4.12,.68,8],1.81,()=>f.play('hot'),[5.86,.46,9.23])],{skip:false})
  await x.fight([],2)
  const defectors=Array.from({length:4},(_,j)=>x.person('pin'+(j+1),2.42+j*.934,-3.44-.43*(j%2),PI,{play:'aim',solid:false,look:{fig:['m1','m4','m2','m5'][j],wear:'stripes',top:0x24273b,low:0x161a2a}}))
  for(const g of defectors)g.hold('gun')
  await x.cut({},{from:2,shots:{2:x.close(defectors[0]),3:x.close(defectors[1])},
    actions:{2:()=>watch(defectors[0],defectors[1]),3:()=>watch(defectors[1],defectors[0])},
    tail:[shot([6.54,1.53,5.96],[4.49,1.25,2.46],4.1,()=>{
      a.openFront()
      defectors.forEach((g,j)=>{g.hold('');g.watch(null);g.face(undefined);g.play('hands');g.to(x.h.at(4.15+j*.54,-.38),{speed:1.51,through:true}).then(()=>g.hidden=true)})
    })]})
  m.goal('Take the plans','Upstairs behind the sailboat')
  for(const [u,v] of [[8.5,-4.62],[8.5,-8],[8.5,-11],[8.5,-14.46],[5,-14.64],[5,-18.19]])await x.go(u,v,1.26)
  await x.use(5,-22,'Open safe')
  await x.animate(.79,t=>a.painting.rotation.y=-1.47*t)
  await x.use(5,-22,'Take plans')
  m.goal('Get out','Front door')
  for(const [u,v] of [[5,-17.7],[5,-14.39],[8.5,-14.39],[8.5,-11],[8.5,-8],[8.5,-4.05],[5,-1.29]])await x.go(u,v,1.27)
}
async function mall(x){
  const a=await x.set('mansion','COMMONWEALTH MALL',26,17,{height:12,noDoor:true,shell:(m,a)=>street(m,a,true)})
  const k=server(x,'mack',-.481,-4.82,2.21),f=server(x,'fitzy',.714,-4.87,-2.31)
  f.hold('duck')
  x.m.cast.people.W.finish()
  const map=()=>shot([.06,2.12,4.43],[0,1.13,4.47],2.43,undefined,undefined,39)
  const look=()=>{a.plans.visible=false;k.watch(null);f.watch(null);k.face(x.h.at(0,-16));f.face(x.h.at(0,-16));k.play('idle');f.play('idle')}
  await x.cut({},{slow:true,before:{
    0:[shot([-2.26,1.54,1.25],[0,1.54,4.79],3.42,()=>{down(k);down(f);k.play('text')},[-1.32,1.56,2.34],51),{...map(),act:()=>over(x.m,1.06,t=>a.plans.scale.x=.09+.91*t)}],
    3:[shot([.72,1.78,3.94],[.274,1.143,4.26],2.64,()=>k.play('point'),[.52,1.57,4.03],33),x.close(f,{t:2.61,act:()=>down(f)})],
    7:[shot([2.18,1.63,6.65],[.23,1.55,4.84],2.72,look),shot([.06,1.76,5.76],[0,5.11,15.62],3.04)]},
    shots:{0:x.close(f),1:map(),2:x.close(f,{angle:.61}),3:map(),4:x.close(k),5:x.close(f,{range:1.09}),6:x.close(k,{angle:-.63}),7:shot([-.98,1.59,6.22],[-.464,1.57,4.87])},
    actions:{0:()=>down(f),1:()=>down(k),2:()=>watch(f,k),3:()=>down(f),4:()=>down(k),5:()=>watch(f,k),6:()=>watch(k,f),7:look},
    tail:shot([-.12,1.42,2.28],[0,3.11,10.41],4.14,look,[.011,1.66,3.12],46)})
}
export default mission(script,'mansion','sunset',[entrance,service,wine,dessert,mall])
