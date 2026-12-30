import {mission} from './act-story.js'
import {saddle} from './act-horse.js'
import {stealth} from './act-stealth.js'

import {shell,lawn,shore,helicopter,umbrella,rescue} from './set-hatch.js'

function place(x,p,r,y,z){
  const pt=x.G.here(x.h.at(r,z))
  p.x=pt.x;p.z=pt.z;p.y=x.art.group.position.y+y;p.floor=()=>p.y
}
const script={"id":"overkill","title":"1812 Overkill","by":"none","pay":300000,"after":["loosecannons"],"pitch":"he has the book, a buyer for every name in it, and Nana.","dialogue":[[["mack","What are you doin' here?"],
["sal","I like music."],
["sal","Thirty years she's taken my bets. You know she calls me up when I lose?"],
["sal","Nobody calls you when you lose."],
["fitzy","Look at this."],
["mack","I know."],
["fitzy","He'd have had to carry so many fuckin' coats."]],
[["dolores","Lovely evenin'!"],
["passer","Is that guy asleep?"]],
[["conductor","If we stop playin', the city don't pay us! FROM THE TOP!"],
["cellist","I went to CONSERVATORY!"],
["fitzy","MUSIC!"]],
[["brock","You people are INSANE! It's a BOOK!"],
["dot","You broke my chair."],
["brock","I'll buy you a CHAIR!"],
["dot","I don't want one from you. I liked that one."]],
[["prof","The gunners fire on the beat. You will have the last one. You will have ONE."],
["dot","Is this on? Mack?"],
["mack","Dot! Where are you?"],
["dot","Where do you think I am? I'm in the helicopter."],
["mack","Okay. Okay, hang on, we're gonna figure somethin' out."],
["dot","You got my cannon there?"],
["mack","...No."],
["dot","Mack."],
["mack","You're IN it, Dot!"],
["dot","I'm over the water. I can see it. Take the shot."],
["mack","I can't."],
["mack","I already let somebody shut a door."],
["dot","You didn't let him. Nobody ever let Michael do anythin' in his life."],
["dot","What time is it, ked?"],
["mack","...It's time."]],
[["fitzy","NANA!"],
["dot","What are you all standin' around for? Did somebody turn my sauce off?"],
["fitzy","I got it, Nana. I turned it off."]],
[["fitzy","That's a million bucks, Nana."],
["dot","One point one."],
["dot","Pass me a beer."],
["sal","Good night, Dorothy."],
["dot","...Oh."],
["dot","That was September. The last home stand. He comes in, he's soaked, and he puts two dollars down in front of me. I said, Michael, on the Sox? He says no."],
["mack","What'd he bet on?"],
["fitzy","So we owe him two hundred bucks."],
["dot","I been owin' him since September."]],
[["denise","You need a number, hon?"],
["mack","Yeah. I got time."],
["tv","Beautiful day for it, folks. You just never know."]]],"goals":[null,["Get to the stage","He's got men in the crowd"],null,null,["Get to the cannon",""],null,null,null],"memorial":true}
const {PI,sin,cos,abs,min,max}=Math
const shot=(from,look,t=2,act,to,fov=43,lookTo)=>({from,look,t,act,to,fov,lookTo,free:true})
const stage=(x,build,w,d,label,start)=>x.set('shell',label,w,d,{height:17,noDoor:true,shell:build},start)
const grass=x=>stage(x,lawn,29,34,'THE ESPLANADE',[0,-1.426])
const bank=(x,start)=>stage(x,shore,34,x.m.stage===4?40:24,'THE CHARLES',start)
const sit=p=>{p.sit=p.sitTo=1;p.play('sit');return p}
const settle=m=>m.cast.people.W?.finish()
const origin=x=>({spot:x.h.at(0,0),yaw:x.h.turn})
const cap=(x,i,t)=>({say:[x.lines[i][0],x.lines[i][1],{silent:true,ms:t*1000}],hold:true})
function follow(a,frame,fn){
  return {...frame,aim(out,k){
    fn(k)
    const [u,y,z]=frame.look,[p,h,b]=frame.lookTo||frame.look
    out.set(u+(p-u)*k,y+(h-y)*k,-z-(b-z)*k).applyMatrix4(a.group.matrixWorld)
  }}
}
async function everybody(x){
  const {m}=x
  m.music('tension')
  await m.cast.dressed('horse','dot','fitzy','duggan','sully')
  await grass(x)
  const k=x.person('mack',0,-1.214,0),f=x.person('fitzy',1.046,-2.36,-.541)
  saddle(x,'duggan',-5.432,-8.516,2.4)
  if(m.was==='masstronaut')m.toast('MASSTRONAUT!')
  const patrons=['sully','dolores','rita','barb','tina','denise','gus','inmate1','inmate2','inmate3','prof']
  for(const [i,id] of patrons.entries()){
    const s=i%2?1:-1,z=-3.91-i*.657
    const look=id==='tina'?{fig:'f2',top:0xfff5e1,low:0xf2e9db,hair:0x49261e,wear:'tornBride'}:id.startsWith('inmate')?{fig:['m1','m2','m5'][i%3],top:0xcc6824,low:0xc8692a,wear:'plain'}:undefined
    const p=x.person(id,s*(4.771+i%3),z,2.51*s,{solid:false,look,hold:i%3?'bag':''})
    p.to(x.h.at(s*(2.705+.473*(i%3)),z+.273),{speed:1.341}).then(ok=>{if(ok)p.face(k.spot).watch(k)})
  }
  for(let i=0;i<13;i++){
    const p=sit(x.person(i?'sal'+i:'sal',i?-7.61+1.163*i:-1.469,i?-12.194:-4.323,PI,{solid:false,hold:'roast',look:{fig:['m2','m1','m4','m5'][i%4],wear:'plain',hair:0xada59c,top:[0x34282b,0x593b29,0x2e455c][i%3]}}))
    p.watch(k)
  }
  settle(m)
  const sal=x.actors.sal
  sal.hold('')
  const seated=(t,act)=>shot([-.755,1.324,2.719],[-1.459,1.121,4.324],t,act,[-.861,1.263,2.952],37)
  const walk=()=>{k.to(x.h.at(-.16,-3.442),{speed:1.093}).then(ok=>{if(ok)k.face(sal.spot).watch(sal)})}
  await x.cut({},{before:{
    0:[shot([-9.492,5.846,1.533],[.163,2.549,16.81],4.579,walk,[-4.147,3.313,1.011],61),shot([2.198,1.651,6.197],[4.413,1.494,7.318],2.94,()=>x.actors.dolores.play('wave'),undefined,57,[-4.012,1.993,8.746]),shot([-5.383,1.41,9.617],[.049,1.082,12.321],2.888,undefined,[-2.793,1.162,9.439],64)],
    2:[seated(2.853,()=>{sal.hold('roast');sal.play('drink')}),x.close(k,{t:2.127,act:()=>k.play('idle')})],
    3:seated(2.915,()=>{sal.hold('');sal.play('puff')}),
    4:shot([-2.973,1.46,4.962],[.561,1.449,3.239],3.409,()=>{f.to(x.h.at(.743,-3.272),{speed:1.122});k.watch(f)},undefined,53)
  },shots:{0:x.close(k),1:seated(),2:seated(),3:seated(),4:x.close(f),5:x.close(k),6:x.close(f,{angle:-.43})},
  actions:{1:sit,2:sit,3:sit,4:()=>{f.face(x.h.at(0,-14));f.play('idle')},5:()=>k.watch(f),6:()=>f.watch(null)},
  tail:shot([2.087,1.688,2.242],[-.331,1.61,6.245],4.672,()=>f.play('idle'),[1.92,1.57,2.066],56)})
}
async function overture(x){
  const {m}=x
  m.music('tension')
  await grass(x)
  const s=stealth(x,[[[-2,-6],[3,-6]],[[5,-15],[-3,-13]],[[-4,-20],[4,-23]],[[2,-28],[-4,-30]]],{range:6})
  x.friend(-1,-3,{gun:false});x.objective()
  const d=x.person('dolores',-2,-12,PI,{play:'point'}),p=x.person('passer',4,-18,1.22,{play:'sit'})
  const pal=x.person('rita',-4.891,-21.317,2.187,{play:'point'}),wife=x.person('wife',5.029,-18,-1.318,{play:'sit'})
  d.watch(x.targets[0]);pal.watch(x.targets[2]);p.watch(wife)
  await x.go(-1,-11);d.play('wave');x.chat(0,1)
  await x.go(2,-22);p.play('point');x.chat(1);pal.play('wave')
  await x.go(0,-31);await s.finish()
}
async function allegro(x){
  const {m}=x
  m.music('chase')
  const a=await stage(x,shell,34,32,'HATCH SHELL',[0,-2.322])
  const players=a.seats.map(([u,z,y],i)=>sit(x.person(i?'musician'+i:'cellist',u,z,PI,{solid:false,tough:true,look:{fig:['m1','f3','m2','f2'][i%4],top:0x1c1b23,low:0x13111a,wear:'plain'},floor:()=>a.group.position.y+y})))
  const c=x.person('conductor',0,-15.678,0,{solid:false,play:'argue',floor:()=>a.group.position.y+.238})
  const f=x.person('fitzy',1.44,-3.881,0,{solid:false})
  x.friend()
  const mascot=x.person('larry',-8.33,-13.775,PI,{look:m.cast.looks.mascot,solid:false})
  const bar=x.person('barb',9.4,-18.853,PI,{solid:false,hold:'duck'}),rita=x.person('rita',-9,-19.18,PI,{solid:false,look:{fig:'f2',wear:'nanamask'}})
  const gus=x.person('gus',7.541,-15.022,PI,{solid:false,hold:'larry'})
  for(const friend of [bar,rita,mascot,gus,c,...players])friend.tough=true
  settle(m)
  m.goal('Protect the orchestra')
  let time=0
  const stop=m.each(dt=>{
    const prev=Math.floor(time*2.866)
    time+=dt
    if(Math.floor(time*2.866)!==prev&&prev%4===0)c.play(prev%8?'point':'argue')
  })
  for(const [i,z] of [-8,-14,-21].entries()){
    x.targets.length=0
    if(i===0){
      mascot.play('wave')
      await m.scene(origin(x),[{...shot([-2.13,1.1,13.106],[0,1.496,15.714],4.173,()=>c.play('argue'),[-1.76,1.415,13.492],48),...cap(x,0,4.08)}])
    }
    if(i===1){
      m.toast('B 9');bar.play('throw');rita.play('point');gus.play('throw')
      for(const p of players)p.play('cower')
      x.fx.blast(a.group.localToWorld(new x.G.T.Vector3(-7.443,1,-11.74)),1.5)
      await m.scene(origin(x),[{...shot([1.294,1.364,15.852],[2.493,1.265,16.621],2.65,()=>m.cut.shake(.218),[1.417,1.31,15.927],46),...cap(x,1,2.42)}])
    }
    if(i===2){
      for(const p of players)sit(p)
      f.hold('cymbals');f.play('push')
      await m.scene(origin(x),[{...x.close(f,{range:1.52,t:1.83,act:()=>{m.sfx('tick');m.cut.shake(.127)}}),fov:49,...cap(x,2,1.5)}])
      f.hold('gun')
    }
    await x.fight([[i?-10.107:-8.718,z],[1.29,z],[i===1?12.739:9.457,z-.778],[-2.43,z-1.327]],i?0:1)
  }
  m.goal('Clear the service passage','Use either wing')
  x.targets.length=0
  await x.fight([[-8.62,-29.583],[9.62,-29.751]],1)
  stop();c.play('cheer')
  if(players.every(p=>!p.down))m.toast('The orchestra finished',{tone:'good'})
}
async function lift(x){
  const {m}=x,a=await grass(x)
  const {h}=helicopter(m,a,1.42,5.22,-9.1)
  const b=x.person('brock',1.273,-6.589,PI,{hold:'register'}),d=x.person('dot',.582,-6.63,PI)
  const k=x.person('mack',-.511,-2.194,0),f=x.person('fitzy',-1.624,-2.946,0)
  d.hold('')
  const {p:u}=umbrella(m,a,.253,-.927,-6.512)
  u.scale.set(.153,.919,.153)
  b.watch(k);d.watch(b);k.watch(d);f.watch(b);settle(m)
  const pair=()=>shot([2.434,1.569,4.492],[.922,1.312,6.543],3,undefined,[2.131,1.58,4.679],46)
  await x.cut({},{before:{0:follow(a,shot([-5.427,1.12,2.25],[1.176,2.539,7.414],4.162,()=>b.play('push'),[-4.736,1.66,3.193],57),v=>h.position.y=5.22-3.594*v)},
    shots:{0:x.close(b),1:x.close(d),2:pair(),3:x.close(d,{angle:-.491})},
    actions:{0:()=>b.play('argue'),1:()=>d.watch(b),2:()=>b.watch(d),3:()=>d.play('idle')},
    tail:[pair(),x.close(d,{t:3.11,act:()=>d.watch(k)}),x.close(k,{t:1.876}),shot([.043,.997,5.298],[.383,.917,6.593],2.235,()=>d.play('fetch')),
    follow(a,shot([-4.219,1.279,2.77],[1.143,1.784,8.127],5.617,()=>b.play('push'),[-2.11,1.898,3.101],58,[1.416,9.314,10.834]),v=>{
      const r=min(1,v*3),t=max(0,(v-.333)*1.5),height=t*t*7.48
      h.position.set(1.42,1.626+height,-9.1-t*2.81)
      for(const p of [b,d])place(x,p,p===b?1.273:.582,height+r*.718,-6.634-r*1.192-t*2.81)
      u.position.set(.271,height+r*.718-.927,-6.512-r*1.192-t*2.81)
    })]})
}
async function cannon(x){
  const {m,G}=x,a=await bank(x,[0,-1.984])
  m.dark('night');m.music('chase')
  x.objective()
  const {h}=helicopter(m,a,-9,8.27,-58)
  for(const z of [-9,-19,-28]){
    x.targets.length=0
    await x.fight([[-2.179,z],[z===-19?8.298:2.461,z-1],[0,z-4]],0)
    await x.go(0,z,4)
  }
  const prof=x.person('prof',2.834,-34.877,PI,{play:'cheer'})
  x.person('ranger',-2.04,-35.472,PI)
  await x.use(0,-34,'Take the wheel')
  const k=x.person('mack',-.471,-34.953,.153,{play:'push',solid:false}),d=x.person('dot',-8.803,-56.78,PI,{solid:false,play:'phone'})
  place(x,d,-8.803,7.467,-56.78)
  k.watch(prof);prof.watch(k)
  const nana=(t=3)=>shot([-8.498,8.913,55.247],[-8.813,8.773,56.793],t,undefined,[-8.529,8.862,55.411],31)
  const hand=(t=2)=>shot([-1.576,1.234,35.697],[-.427,1.214,35.231],t,()=>k.play('push'))
  const radio=()=>d.play('phone')
  const face=()=>x.close(k,{angle:-.79,range:1.107})
  await x.cut({},{slow:true,before:{
    1:shot([-1.097,1.46,33.264],[.281,1.733,36.604],2.76,()=>k.watch(null)),
    6:hand(3.561),11:[hand(2.817),x.close(k,{t:2.176,act:()=>k.play('idle')})],
    12:shot([.321,4.921,40.19],[-9.225,8.311,57.821],5.924,undefined,[-1.017,5.567,41.217],44),
    13:nana(4.741),14:shot([1.733,1.087,33.841],[-5.668,1.129,35.868],3.148,()=>k.watch(prof),undefined,51)
  },shots:{0:x.close(prof),1:nana(),2:face(),3:nana(),4:face(),5:nana(),6:face(),7:nana(),8:face(),9:nana(),10:face(),11:face(),12:nana(),13:nana(),14:face()},
  actions:{1:radio,2:()=>k.play('phone'),3:radio,5:radio,7:radio,9:radio,11:()=>k.play('idle'),12:radio,13:radio,14:()=>k.play('push')},
  tail:shot([-.614,1.567,33.846],[-.041,2.021,38.724],1.681,()=>k.watch(null))})
  k.hidden=d.hidden=true
  const beat=120/172
  let t=-beat,last=-1,won=false
  const flash=(i)=>{
    const gun=a.guns[i]
    gun.fire.visible=true
    const x0=gun.p.position.x
    let u=0
    m.sfx('boom');m.cut.shake(.243)
    a.ignite(i%2,x0,1.72,-38.57)
    a.impact.value=1
    const off=m.each(dt=>{
      u+=dt
      gun.p.position.z=-36+sin(min(1,u*2)*PI)*.311
      a.impact.value=Math.exp(-8*u)
      gun.fire.scale.setScalar(max(.012,1.533-4.68*u))
      if(u>.51){gun.fire.visible=false;off()}
    })
  }
  const miss=()=>{prof.play('argue');m.sfx('tick');t=-12*beat;last=-1}
  const fire=()=>{
    if(abs(t-4*beat)<.318){won=true;return}
    if(t>0)miss()
  }
  m.goal('Fire on the fourth beat','Lead the helicopter')
  const old=G.lens,cam=G.camera,oldFov=cam.fov,push=G.state.push,eye=new G.T.Vector3(),target=new G.T.Vector3()
  G.state.push=()=>[0,0]
  G.lens=(c,dt)=>{
    if(m.cut.on)return old(c,dt)
    const v=min(1,max(0,t/(beat*3.4)))
    c.position.copy(a.group.localToWorld(eye.set(1.49-1.172*v,2.39-.471*v,-32.18-1.93*v)))
    c.lookAt(a.group.localToWorld(target.set(-6.65+7.29*v,3.02+4.112*v,-48-7*v)))
    c.fov=(c.aspect<1?73:52)-v*17
    c.updateProjectionMatrix()
  }
  const lens=m.own({free(){G.state.push=push;G.lens=old;cam.fov=oldFov;cam.updateProjectionMatrix()}})
  const trigger=m.button('lastgun',{label:'Fire',key:'E',run:fire})
  await m.until(dt=>{
    t+=dt
    if(t>4*beat+.33)miss()
    const i=Math.floor(t/beat)
    h.position.x=(t-4*beat)*3.4
    a.guns[3].p.rotation.y=-Math.atan2(h.position.x+1.5,22)
    if(i>last&&i>0&&i<4){last=i;flash(i-1)}
    m.meter('fourth',{label:i===4?'FIRE':String(max(0,i))+' / 4',value:max(0,min(1,t/(4*beat)))})
    return won
  },{kind:'press',press:()=>{if(abs(t-4*beat)<.3)fire()}})
  trigger.off();m.meter('fourth',null);m.free(lens)
  await m.scene(origin(x),[shot([2.484,1.339,36.449],[.07,1.84,37.616],1.058,()=>flash(3),[2.123,1.487,36.624],61)])
}
async function lastGun(x){
  const {m}=x,a=await bank(x,[0,-1.81])
  m.dark('night');m.music(null)
  const {h,snap}=helicopter(m,a,-1,11,-17),boat=rescue(m,a),tail=snap()
  const {p:u,canopy}=umbrella(m,a,-.49,10.39,-15.889)
  const f=x.person('fitzy',-3,-9.477,0,{solid:false}),d=x.person('dot',-.553,-15.869,PI,{solid:false}),l=x.person('lenny',7,-14,PI,{solid:false}),b=x.person('brock',9,-14,PI,{solid:false})
  d.hold('');l.hidden=b.hidden=true
  boat.visible=u.visible=false;d.hidden=true
  place(x,f,-3,-1.449,-9.477)
  f.play('push');settle(m)
  const arrive=v=>{
    a.mist(16+v*8,.78*(1-v)**2)
    const r=11.522*(1-v)**2
    boat.position.set(r,.021*sin(v*8),-13)
    for(const [i,p] of [l,d,b].entries())place(x,p,r+(i-1)*.951,.489+boat.position.y,-13.397)
  }
  const fall=v=>{
    const t=v*6.48,leap=max(0,t-1.682),drop=max(0,leap-1.633)
    h.position.set(-1-.46*t,11-.344*t*t,-17)
    h.rotation.set(t*.063,t*.24,t*.384)
    tail.position.set(1.109+2.42*t,11.19+1.26*t-1.38*t*t,-17-1.38*t)
    tail.rotation.set(.53*t,-.68*t,-1.83*t)
    a.impact.value=Math.exp(-2.18*t)
    a.fade.value=min(1,max(0,6.46-t))
    a.mist(t,min(.92,t*.17))
    const y=10.227-leap*.847-drop*drop*1.375
    const u0=-.588+leap*.396
    d.hidden=t<1.681||y<-.818
    place(x,d,u0,y,-15.421)
    u.visible=!d.hidden
    u.position.set(u0+.127,y+.248,-15.228)
    u.scale.x=u.scale.z=min(1,.073+leap*2.763)
    canopy.scale.y=1-2.038*min(1,drop*3.11)
    u.rotation.z=-.116+.232*min(1,drop)
    if(t>5.499)a.splash(1,min(1,(t-5.499)/.98))
    else if(t>5.024)a.splash(0,min(1,(t-5.024)/.474))
  }
  const water=()=>shot([-1.979,.611,11.601],[-3.021,.187,9.461],3.231,()=>f.play('argue'),[-2.143,.524,11.282],35)
  await m.scene(origin(x),[
    follow(a,shot([6.927,8.457,7.732],[.396,11.184,16.681],1.694,()=>{m.cut.shake(.17);a.ignite(0,1.109,11.2,-17)},[4.649,8.712,8.29],52),k=>fall(k*.26)),
    follow(a,shot([.678,7.992,10.483],[-.517,11.391,15.437],1.647,()=>d.play('hands'),[.22,7.194,10.771],46,[.079,9.916,15.371]),k=>fall(.26+.251*k)),
    follow(a,shot([-1.531,1.168,4.674],[-1.416,8.004,16.443],1.719,undefined,[-.876,1.117,5.457],58,[-1.639,3.756,16.321]),k=>fall(.511+.263*k)),
    follow(a,shot([4.894,1.261,7.143],[-2.471,1.918,15.886],1.594,()=>m.sfx('splash'),[3.346,.621,7.559],51,[-.243,.496,15.317]),k=>fall(.774+.226*k)),
    {...water(),...cap(x,0,2.667),act:()=>{a.fade.value=0;a.clearWake();h.visible=u.visible=false;d.hidden=true;f.play('argue')}},
    follow(a,shot([.614,.329,4.682],[-.469,.649,14.37],7.384,()=>{u.visible=h.visible=false;d.hidden=true;f.play('idle')},[-.494,.291,5.937],49),v=>a.mist(8+v*8,.91-.13*v)),
    follow(a,shot([.98,.748,4.777],[.124,1.462,13.341],7.811,()=>{
      boat.visible=true;l.hidden=d.hidden=b.hidden=false
      for(const p of [d,l,b])sit(p)
      d.watch(f);b.watch(d);f.watch(d)
    },[.017,1.362,7.716],49),arrive),
    {...shot([-.623,1.703,11.348],[0,1.526,13.362],6.333,()=>sit(d),[-.47,1.631,11.714],31),...cap(x,1,5.513)},
    {...water(),...cap(x,2,3.122),act:()=>f.play('idle')},
    shot([1.446,1.364,8.569],[-.686,1.442,12.672],4.996,()=>{m.sfx('cheer');l.play('cheer')},[3.056,5.429,1.227],57)
  ],{skip:!m.first})
}
async function ledger(x){
  const {m}=x,a=await bank(x,[0,-1.319])
  m.dark('night');m.music(null)
  const book=a.cluster(0,0,-4)
  a.shape(0,.092,0,1.12,.096,.697,0x482421,'box',book)
  for(const s of [-1,1])for(let j=0;j<5;j++)a.shape(.251*s,.141+.005*j,.006*j,.49-.002*j,.008,.618-j*.005,0xe6cf98,'box',book).rotation.y=.012*j*s
  const ink=Array.from({length:22},(_,i)=>a.shape(i%2?-.258:.258,.176,-.191+Math.floor(i/2)*.046,.314+.083*sin(i),.005,.013,0x584e47,'box',book))
  let time=0
  m.own({free:m.each(dt=>{time+=dt;for(const [i,p] of ink.entries()){p.scale.z=.013+min(.065,.004*time);p.position.z+=dt*.006;p.visible=time<8+i*.568}})})
  const d=x.person('dot',0,-5,PI),f=x.person('fitzy',1.722,-3.81,-1.65),cop=x.person('duggan',-.91,-5.068,2.147)
  const k=x.person('mack',-1.456,-3.379,.57),sal=x.person('sal',2.596,-5.382,-2.18,{look:{fig:'m2',size:.966,wear:'plain',top:0x383134,hair:0xaaaaa4}})
  d.hold('')
  const page=a.sign('',-.051,1.146,-4.598,.631,.293,'#eddbb3','#342c28')
  const paper=page.material.map.image
  paper.width=x.G.mobile?512:768;paper.height=paper.width*.46
  const ctx=paper.getContext('2d')
  ctx.scale(paper.width/768,paper.width/768)
  ctx.fillStyle='#efe0bd';ctx.fillRect(0,0,768,356)
  ctx.fillStyle='#b3a893'
  for(let j=0;j<5;j++)ctx.fillRect(0,55+j*67,768,2)
  ctx.fillStyle='#282c40';ctx.font='italic 49px Georgia'
  ctx.fillText('Doyle, M.     $2.',53,112)
  ctx.fillText('The kids get out all right.',52,187)
  ctx.fillText('100 to 1.',483,256)
  page.rotation.z=.037;page.material.map.needsUpdate=true
  page.visible=false
  for(const p of [d,k,f,sal])p.watch(x.h.at(0,-4))
  settle(m)
  await x.cut({},{slow:true,before:{
    0:shot([.437,.831,3.31],[0,.163,4],5.44,undefined,[.091,.716,3.542],48),
    2:x.close(d,{t:3.638,act:()=>d.play('idle')}),
    3:shot([1.633,1.285,2.481],[1.842,1.189,4.916],3.678,()=>{sal.to(x.h.at(.997,-4.856),{speed:.871});f.hold('beer')},undefined,56),
    4:[shot([-1.359,1.442,2.218],[-.316,1.228,4.841],4.761,()=>{sal.to(x.h.at(5.631,-6.006));cop.play('fetch');d.watch(cop)},undefined,48),x.close(d,{t:2.844,act:()=>{cop.play('push');d.play('puff')}})],
    5:x.close(d,{t:5.631,act:()=>d.play('idle')}),
    7:[shot([.011,1.186,4.061],[-.051,1.146,4.598],7.603,()=>{page.visible=true;d.play('push')},[.009,1.157,4.121],43),
       shot([.571,1.367,1.637],[0,1.242,4.681],4.667,()=>{page.visible=false;k.watch(f);f.play('idle')},undefined,61)]
  },actions:{0:()=>f.watch(d),1:()=>d.watch(f),2:()=>d.play('fetch'),3:()=>sal.watch(d),4:()=>d.play('idle'),5:()=>d.watch(k),6:()=>k.watch(d),8:()=>d.watch(f)},
  tail:shot([-2,1.427,1.729],[0,1.315,5.077],7.5,()=>d.play('idle'),[-4.359,2.173,.694],61)})
}
async function clinic(x){
  const {m}=x
  m.dark('day');m.music(null)
  const a=await x.set('clinic',null,null,null,null,[-2.408,-1.129,0])
  const kev=x.person('kevin',-2.034,-.829,1.47,{play:'push',solid:false})
  const denise=x.person('denise',1.34,-7.59,PI,{look:{fig:'f4',top:0x4f7f8a,wear:'plain'}})
  for(const [i,u,v,yaw] of [[0,-.281,-2.9,PI],[1,.962,-2.90,PI],[2,-.893,-3.55,0],[3,3.69,-4.76,-1.571]]){
    const patient=x.person('waiting'+i,u,v,yaw,{solid:false,look:{fig:['f3','m4','m5','f1'][i],top:[0x7a5a8a,0x3f6f96,0xc9a24a,0xb0605a][i],wear:'plain'}})
    patient.seat=.467;sit(patient)
  }
  settle(m)
  a.sign('6:55',2.905,2.316,-6.803,.774,.28,'#152422','#f69362')
  const cash=a.shape(1.47,1.08,-6.72,.17,.022,.13,0x8ba584)
  cash.visible=false;kev.watch('you');denise.watch('you')
  let paid=false
  const put=()=>paid=true
  const key=m.button('shelf',{label:'Put it on the shelf',key:'E',when:()=>m.far(x.h.at(1.4,-6.17))<1.75,run:put})
  await m.until(()=>paid,{kind:'use',spot:x.h.at(1.4,-6.17),press:put})
  key.off();cash.visible=true
  const bag=a.cluster(1.47,1.219,-6.979)
  for(let j=0;j<5;j++)a.shape(0,-.133+j*.063,0,.221+.007*j,.068,.154+j*.003,0xaa753f,'box',bag)
  a.shape(0,.159,0,.255,.039,.079,0xd29a60,'box',bag).rotation.x=.412
  const machine=a.cluster(.957,1.223,-6.966)
  a.shape(0,0,0,.242,.137,.243,0xbc3124,'round',machine).rotation.x=PI/2
  a.shape(0,-.103,0,.192,.129,.148,0x343344,'box',machine)
  const number=a.shape(.006,-.046,.097,.069,.011,.097,0xffeed1,'box',machine)
  denise.play('push')
  await x.animate(2.8,k=>{bag.position.x=1.47+.58*k;cash.visible=k<.32})
  a.sign('M. DOYLE',2.05,1.223,-6.887,.219,.062,'#c6975e','#372c20')
  const p=x.person('mack',1.42,-5.7,0)
  denise.watch(p)
  await x.cut({},{end:2,slow:true,before:{0:[shot([1.84,1.377,6.445],[2.05,1.243,6.996],4.78,()=>denise.play('idle')),follow(a,shot([1.569,1.416,6.226],[.976,1.21,6.8],2.748,()=>denise.play('push')),v=>machine.position.z=-6.966+.323*v)],
    1:[shot([.443,1.231,6.608],[.978,1.189,6.715],2.426,()=>p.play('fetch')),shot([2.64,1.61,6.484],[.112,1.205,3.256],3.742,()=>{number.visible=false;p.face(x.h.at(.169,-2.736))},undefined,54)]},
    actions:{0:()=>denise.play('push'),1:()=>p.play('idle')},
    tail:[shot([-1.582,1.412,5.303],[.833,1.316,4.58],3.228,()=>{p.to(x.h.at(.334,-3.927),{speed:1.052,through:true,stop:.087})},[-1.333,1.349,5.496],56),
      shot([1.65,1.248,5.373],[.345,1.157,3.543],5.771,()=>{p.halt();p.place(x.h.at(.339,-3.552),x.h.turn-x.G.here(x.h.at(0,0)).turn);p.seat=.467;p.face(denise.spot);p.watch(denise);sit(p)},[1.157,1.194,5.139],43)]})
  const card=document.createElement('div')
  card.style.cssText='position:fixed;inset:0;display:grid;place-items:center;background:#090a0a;color:#e6decd;font:500 clamp(17px,2.4vw,32px) Georgia;z-index:1000'
  card.textContent='Two hundred dollars. Paid.'
  document.body.append(card);m.own({free:()=>card.remove()})
  await m.wait(6);card.remove();await m.scene(origin(x),[{...shot([-1.293,1.288,5.683],[.359,1.151,3.212],4.46,undefined,[-1.879,1.376,6.182],46),...cap(x,2,3.961)}])
}
export default mission(script,'shell','sunset',[everybody,overture,allegro,lift,cannon,lastGun,ledger,clinic])
