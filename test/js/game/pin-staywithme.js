import {bedroom} from './set-museum.js'
import {mission,site} from './act-story.js'
import {stand,getRide,emergency,dawn} from './set-emergency.js'

const script={"id":"staywithme","title":"Stay With Me, Ked","by":"fitzy","pay":50000,"after":["claworder"],"pitch":"the guns belonged to the Saugus Thirteen. They'd like to talk.","dialogue":[[["sal","You know what a three-way is?"],
["fitzy","...Sauce, cheese, mayo?"],
["sal","Sauce, cheese, mayo."],
["sal","People tell me you can't taste the beef."],
["sal","Somebody blew up my boat."],
["mack","That was me."],
["fitzy","It was me."],
["mack","Fitz."],
["fitzy","I pushed the button."],
["sal","That's nice. You do that for each other."],
["sal","My wife's cousin was asleep on that boat."],
["fitzy","Is he okay?"],
["sal","He's deaf."],
["sal","He was the only one in that family who ever listened to me."],
["fitzy","...Oh."]],[["fitzy","Am I heavy?"],
["mack","Yeah."],
["fitzy","You could've said no."]],[["fitzy","Don't tell Nana."],
["mack","Nana's gonna know, Fitz. You bled on her seat covers."],
["fitzy","Ow. Don't. Don't be funny."],
["fitzy","I was the one who broke your window. In fourth grade. I been carryin' that."],
["mack","I know, ked. Shut up and stay awake."],
["fitzy","You KNEW?"],
["mack","You left your glove."],
["fitzy","Is Mike here?"],
["mack","No. No, he's not. Look at me. Fitzy. What's the count?"],
["fitzy","...What?"],
["mack","Bottom of the ninth. Two on. What's the count?"],
["fitzy","...Full."],
["mack","Who's up?"],
["mack","Fitzy, who's UP?"]],[["doctor","How long's he been out?"],
["mack","I don't know. I don't know. A minute."],
["doctor","You have to let go now."]],[["dot","These are the same chairs."],
["mack","What?"],
["dot","When my husband was in. They had these chairs."],
["dot","I told this place that was the only one it was gettin'."],
["doctor","Is there any family for..."],
["dot","Go ahead."],
["doctor","He'd lost a lot of blood by the time you got him here. A lot. There was a point where we..."],
["doctor","He's gonna be fine."],
["mack","Fine?"],
["doctor","It missed everythin'. It went in one side and came out the other."],
["dot","One side of what?"],
["doctor","Of his buttocks."],
["dot","You called me at three in the mornin' and told me he was dyin'."],
["mack","He was! He was sayin' goodbye! He told me about a window!"],
["dot","For his ASS?"],
["doctor","In fairness, there's a lot of it."]],[["fitzy","Mack?"],
["mack","Yeah."],
["fitzy","I took a bullet for you."],
["mack","Yeah. You did."],
["fitzy","I keep goin' over it. The guy put his arm up, and I just went. I didn't think anythin'."],
["fitzy","That's not like me."],
["mack","It's exactly like you."],
["dot","That fella in the tunnel. How'd he know what day you were comin'?"],
["mack","Somebody told him."],
["dot","So somebody knew what day."],
["dot","Find out who."]]],"goals":[null,null,null,null,null,null]}

const {PI,sin}=Math
const shot=(from,look,t=2,act,to,fov=42)=>({from,look,t,act,to,fov,free:true})
const beef=(x,ruined=false)=>x.set('muster','NORTH SHORE    /    CLOSED',9,27,{height:4.1,noDoor:true,shell:(m,a)=>stand(m,a,ruined)},[0,ruined?-5:-1.3])
function outside(m){
  const car=m.game.session?.rig?.carGroup,parent=car?.parent
  if(!parent)return
  car.removeFromParent()
  m.own({free(){if(!car.parent&&m.game.session?.rig?.carGroup===car)parent.add(car)}})
}
const er=(x,waiting=false)=>x.set('hospital','MASS GENERAL    /    EMERGENCY',12,21,{height:4.2,noDoor:true,shell:(m,a)=>emergency(m,a,waiting)},[0,-1.56])
function weather(m){
  m.music(null)
  const loop=m.snd?.loop?.('rain',{vol:.39})
  m.own({free(){loop?.stop()}})
}
function run(m,secs,fn){
  let t=0
  const stop=m.each(dt=>{t=Math.min(1,t+dt/secs);fn(t);if(t===1)stop()})
}
function place(x,a,u,v,yaw){
  const p=x.G.here(x.h.at(u,v))
  a.halt();a.faceTo=null;a.warm=false;a.vx=a.vz=0;a.x=p.x;a.z=p.z;a.h=x.h.turn+yaw
}
async function supper(x){
  const {m}=x,a=await beef(x)
  weather(m)
  const sal=x.person('sal',-2.722,-7.42,PI,{solid:false,look:{fig:'m5',wear:'plain',top:0x342e2a,low:0x201d21,hair:0xbdbdb6,like:'sal'}}),k=x.person('mack',-3.387,-5.681,.3,{play:'sit',solid:false}),f=x.person('fitzy',-2.313,-5.68,-.21,{play:'sit',solid:false})
  const men=[[-.48,-8.925],[.52,-9.93],[-1.14,-10.46],[.21,-11.5],[.58,-7.43],[.52,-6.13],[.52,-4.72],[-1.13,-3.74],[-1.54,-4.947],[.412,-4.056],[3.11,-4.51],[3.14,-6.36],[3.17,-8.37]].map(([u,v],i)=>{
    const p=x.person('saugus'+i,u,v,Math.atan2(-2.5-u,6.56+v),{solid:false,look:{fig:['m4','m3','m5','m1','m2','f3'][i%6],hair:[0x4a3222,0x262121,0xc38b42,0x52210d][i%4],wear:'plain',top:[0x322e36,0x213c51,0x482124,0x393733,0x26342d][i%5],low:0x25232a}})
    p.watch(k);return p
  })
  const gun=men[0],booth=(t,act)=>shot([-.806,1.59,6.43],[-2.853,1.184,6.561],t,act,[-1.09,1.42,6.46],53)
  const boys=(t,act)=>shot([-2.733,1.467,7.038],[-2.909,1.248,5.687],t,act,undefined,61)
  const old=(t,act)=>shot([-2.376,1.361,6.106],[-2.72,1.243,7.42],t,act,[-2.42,1.354,6.281],37)
  const fold=(t,n)=>shot([-2.793,1.373,6.015],[-3.08,.962,6.3],t,()=>run(m,.78,r=>{a.napkin.scale[n]=1-r*.51;a.napkin.position.y=.96+.082*sin(r*PI)}))
  const table=(t,act)=>shot([-2.031,1.474,6.12],[-2.831,1.031,6.576],t,act,[-2.147,1.42,6.23],35)
  const coat=(t,act)=>shot([-.096,1.331,6.423],[-1.348,1.281,7.463],t,act)
  const bite=()=>{sal.hold('roast');sal.play('drink');a.sandwich.visible=false}
  const down=n=>()=>{sal.hold('');sal.play('sit');a.sandwich.visible=!!n;a.sandwich.scale.x=n}
  const meal=[
    shot([-.28,1.94,1.19],[-1.1,1.38,7.44],3.4,()=>{sal.watch(f);k.watch(sal);f.watch(sal)},[-.21,1.842,2.763],62),
    booth(2.3,()=>sal.play('sit')),fold(1.9,'x'),
    old(2.75,bite),table(3.25,down(.72)),boys(4),
    booth(2.75,bite),table(3.25,down(.39)),shot([-.784,1.295,7.04],[.35,1.529,9.79],4),
    old(2.75,bite),table(3.25,down(0)),booth(4),
    old(3.2,()=>{sal.watch(null);sal.play('sit');run(m,3,r=>{a.napkin.position.x=-3.082+.34*r;a.napkin.position.y=.953+.006*Math.abs(sin(PI*r*5));a.napkin.rotation.y=.35*sin(10*PI*r)})})
  ]
  const split=()=>{sal.play('idle');place(x,sal,-1.35,-7.463,2.54);sal.watch(k);sal.play('guard')}
  const hit=()=>{
    place(x,f,-1.47,-6.589,.43);gun.play('shoot');m.sfx('boom');m.cut.shake();f.play('hurt');k.play('cower')
    men.slice(1).forEach((p,i)=>p.play(i%2?'cower':'hands'))
    a.tip(0);run(m,.68,r=>{a.tip(1-(1-r)**3);a.bang(r)})
  }
  const seated=action=>actor=>{actor.play('sit');action?.()}
  await x.cut({},{before:{
    0:meal,1:boys(3.8),3:fold(2.24,'x'),4:fold(2.18,'z'),
    5:shot([-2.936,1.639,6.447],[-4.32,1.94,6.651],3.84),
    9:[old(1.95,()=>sal.watch(k)),old(2.22,()=>sal.watch(f))],
    10:[boys(2,()=>sal.play('idle')),coat(3.5,split)],
    13:coat(2.1,()=>sal.play('talk')),
    14:[shot([-.731,1.633,6.049],[-1.363,1.588,7.484],2.13,()=>{sal.watch(gun);sal.play('idle');sal.face(gun.spot)}),
      shot([.03,1.786,7.65],[-.583,1.462,8.947],1.6,()=>{sal.watch(null);place(x,sal,-1.04,-8.197,-1.57);gun.hold('gun');gun.face(k.spot);gun.play('aim')}),
      shot([-.33,1.72,7.815],[-2.721,1.318,5.866],.86,()=>{f.watch(null);f.play('idle');f.to(x.h.at(-1.47,-6.589),{speed:4.2,stop:.035,through:true})},undefined,53),
      shot([.178,1.068,5.237],[-2.124,1.124,6.626],1.12,hit,[-.322,1.09,5.562],54),
      shot([-1.838,.373,6.549],[-3.186,.409,6.626],2.74,()=>{f.play('cower');f.face(x.h.at(-.317,-7.113));gun.hold('');gun.play('idle')})]
  },shots:{0:old(),1:boys(),2:old(),3:booth(),4:old(),5:boys(),6:shot([-2.952,1.36,6.791],[-2.324,1.415,5.673]),7:shot([-2.838,1.192,6.651],[-3.36,1.069,5.69]),8:boys(),9:old(),10:coat(),11:boys(),12:x.close(sal),13:coat(),14:x.close(f,{range:1.255,rise:-.39,angle:.32})},
  actions:{0:seated(()=>sal.watch(k)),1:seated(()=>f.watch(sal)),2:seated(),3:seated(),4:seated(),5:seated(()=>k.watch(sal)),6:seated(()=>k.watch(f)),7:seated(()=>f.watch(k)),8:seated(()=>f.watch(sal)),9:seated(),11:seated(),14:()=>f.play('cower')},
  tail:shot([.143,1.99,4.733],[-2.024,1.147,6.482],3.95,()=>k.watch(f),undefined,55)})
}


function support(x,f,gun){
  const {m,G}=x,s=G.state,rule={gun,carrying:false,pace:0}
  s.pinRescue=rule
  const floor=f.floor
  const stop=m.each(()=>{
    if(!rule.carrying)return
    const p=G.here(m.behind(.85,-.31))
    f.warm=false;f.x=p.x;f.z=p.z;f.h=G.me.yaw;f.ducking=false
    rule.pace=gun===1?1.68:Math.max(.73,2.54+x.h.mine()[1]*.147)
  })
  const carry=on=>{
    f.warm=false;rule.carrying=on;x.move.carry(on,'')
    if(on){
      mount(f,G.T)
      f.floor=()=>G.me.y+1.39
    }else{
      f.floor=floor;f.placement=null
    }
    f.play(on?'idle':'cower')
    if(!on){rule.pace=0;f.ducking=false}
    G.host.guns.hud()
  }
  const done=()=>{stop();delete s.pinRescue}
  m.own({free:done})
  return {carry,rule,done}
}
async function escape(x){
  const a=await beef(x,true),{m,G}=x
  weather(m)
  await getRide(m,a)
  const f=x.person('fitzy',-1.18,-6.48,PI,{solid:false,play:'cower'})
  const help=support(x,f,1)
  m.goal('Get Fitzy to the car')
  await x.use(-1.18,-6.48,'Lift Fitzy')
  help.carry(true);x.chat()
  let rests=0
  const b=m.button('rest',{label:'Put him down',key:'E',cool:.32,when:()=>help.rule.carrying||m.far(f)<1.78,run:()=>{
    const on=!help.rule.carrying
    help.carry(on)
    if(!on){
      G.host.guns.reload()
      m.chat([['fitzy',["I'm fine.","I'm... fine.","...Fine."][Math.min(2,rests++)],{ms:1930+rests*393,silent:true}]],.26)
    }
    b.label(on?'Put him down':'Lift Fitzy')
  }})
  await x.fight([[-.61,-10.68],[2.1,-14.91],[-2.32,-17.186],[.27,-19.64]],1,{solo:true})
  b.off()
  if(!help.rule.carrying){
    await m.use(f.spot,'Lift Fitzy',{r:1.6,route:false})
    help.carry(true)
  }
  await x.go(0,-21.92,1.85)
  await x.use(.07,-22.91,'Get him in',1.8)
  help.carry(false)
}
function storm(m){
  const G=m.game,T=G.T,n=G.mobile?520:1490
  const pos=new Float32Array(n*6),geo=new T.BufferGeometry(),rain=new T.LineBasicMaterial({color:0x9ebee7,opacity:.34,transparent:true,depthWrite:false})
  for(let i=0;i<pos.length;i+=6){
    pos[i]=Math.random()*42-21;pos[i+1]=Math.random()*18;pos[i+2]=Math.random()*42-21
    pos[i+3]=pos[i]+.07;pos[i+4]=pos[i+1]-.357;pos[i+5]=pos[i+2]+.087
  }
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  const drops=new T.LineSegments(geo,rain)
  drops.frustumCulled=false;G.scene.add(drops)
  const clock={value:0}
  const film=new T.ShaderMaterial({uniforms:{clock},transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 coord;uniform float clock;
      void main(){
        vec2 v=coord*vec2(77.,44.);
        vec2 c=floor(v);float n=fract(sin(dot(c,vec2(319.8,58.46)))*32854.);
        vec2 u=fract(v)-vec2(.18+.63*n,.15+.68*fract(n*13.-clock*(.08+n*.21)));
        float r=length(u*vec2(1.,.63));
        float edge=smoothstep(.19,.56,length(coord-.5));
        float rain=(.28+.72*smoothstep(.02,.055,r))*(1.-smoothstep(.048,.087,r))*step(.74,n)*(.34+.66*u.y/.14);
        float arc=atan(coord.y+.12,coord.x-.42);
        float sweep=mix(.29,2.85,.5+.5*cos(clock*4.86));
        float clean=smoothstep(.0,.65,abs(arc-sweep));
        gl_FragColor=vec4(.69,.81,.94,rain*(.068+edge*.39)*clean);
      }`})
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),film)
  screen.frustumCulled=false;screen.renderOrder=260
  G.scene.add(screen)
  const stop=m.each(dt=>{
    clock.value+=dt
    const car=G.session?.car
    if(!car)return
    drops.position.set(car.x,G.session.y-1.6,car.z)
    for(let i=0;i<pos.length;i+=6){
      pos[i+1]=(pos[i+1]+18-dt*15)%18;pos[i+4]=pos[i+1]-.357
    }
    geo.attributes.position.needsUpdate=true
  })
  m.own({free(){stop();screen.removeFromParent();film.dispose();screen.geometry.dispose();drops.removeFromParent();geo.dispose();rain.dispose()}})
}
function steady(m){
  const c=new AbortController(),on=(el,key,fn)=>el?.addEventListener(key,fn,{signal:c.signal,capture:true})
  let key=false,id=null
  m.button('hand',{label:'Hold his hand',key:'Q',also:true,run(){}})
  const b=document.getElementById('g-also')
  on(b,'pointerdown',e=>{id=e.pointerId;b.setPointerCapture(id)})
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])on(b,evt,e=>{if(id===e.pointerId)id=null})
  on(window,'keydown',e=>{if(e.code==='KeyQ')key=true})
  on(window,'keyup',e=>{if(e.code==='KeyQ')key=false})
  on(window,'blur',()=>{id=null;key=false})
  m.own({free(){c.abort();b?.style.removeProperty('filter')}})
  return ()=>{
    const active=id!==null||key
    if(b)b.style.filter=active?'brightness(1.33) saturate(.38)':''
    return active
  }
}
async function ride(x){
  const {m,G,lines}=x,r=m.road(site(m,'muster')),end=m.road(site(m,'hospital')).spot
  weather(m)
  await m.drive(r.spot,r.yaw)
  storm(m)
  const start=m.far(end),cars=[-1,1].map(s=>m.car(['suv','sedan'],m.off(r.spot,s*2,-12,r.yaw),r.yaw,{paint:'#191920'}))
  for(const c of cars)c.chase?.({aggression:.5})
  const holding=steady(m),cfg=G.session?.vehicle.cfg,mu=cfg?.muScale
  G.state.pinRain=true
  let stretch=0,hand=false,shock=0
  const speak=(from,end,beat)=>m.chat(lines.slice(from,end).map(([who,text])=>[who,text,{silent:true,ms:Math.round((1180+text.length*49)*beat)}]),beat*.52)
  const next=()=>{
    if(!stretch)speak(0,3,1)
    if(stretch===1)speak(3,7,1.19)
    if(stretch===2){speak(7,13,1.44);for(const c of cars)c.stop?.()}
    stretch++
  }
  next()
  const stop=m.each(dt=>{
    hand=holding()
    if(cfg)cfg.muScale=mu*(hand?.716:.8)
    const c=G.session?.car
    if(hand&&c)c.vx*=Math.exp(-.109*dt)
    if(stretch===1&&m.far(end)<start*.69)next()
    if(stretch===2&&m.far(end)<start*.33)next()
    shock-=dt
  })
  m.onBump=v=>{
    if(v<(hand?6:2.9)||shock>0)return
    shock=1.32
    m.ui.flash(hand?'#603a34':'#8a121b')
    if(!m.talking&&!hand&&stretch<3)m.chat([['fitzy','Ow.',{silent:true,ms:720}]],0,true)
  }
  m.own({free(){stop();m.onBump=null;if(cfg)cfg.muScale=mu;delete G.state.pinRain}})
  await m.go(end,{text:'Mass General',r:19,car:true,leash:0})
  while(stretch<3)next()
  const parked=m.each(()=>{
    const car=G.session?.car
    if(car)car.vx=car.vy=car.yawRate=0
  })
  await m.heard(95)
  await m.wait(3.45);await x.say(13)
  parked();await m.walk(end)
}

function mount(a,T){
  const axis=new T.Vector3(),q=new T.Quaternion(),rot=new T.Quaternion(),offset=new T.Vector3()
  a.placement=(buffer,start)=>{
    q.setFromAxisAngle(axis.set(Math.cos(a.h),0,Math.sin(a.h)),-PI/2)
    for(let i=start;i<start+19*8;i+=8){
      rot.fromArray(buffer,i).premultiply(q).toArray(buffer,i)
      offset.fromArray(buffer,i+4).applyQuaternion(q).toArray(buffer,i+4)
    }
  }
}

const scrubs={fig:'f2',wear:'plain',top:0x307875,low:0x346767,hair:0x533632}
async function doors(x){
  const a=await er(x),{m,G}=x
  outside(m);weather(m);G.host.guns.pick(-1)
  if(a.arrive){
    let time=0
    const stop=m.each(dt=>a.arrive(Math.min(1.96,time+=dt)))
    await m.scene(x.h.at(0,0),[shot([2.599,1.291,-9.206],[-.68,1.149,-4.864],1.94,undefined,[1.943,.972,-8.799],54)],{face:x.h.turn})
    stop();a.arrive(2)
  }
  const f=x.person('fitzy',-.44,-2,0,{solid:false,play:'lean'}),help=support(x,f,-1)
  help.carry(true)
  const doc=x.person('doctor',.673,-17.45,PI,{look:scrubs,solid:false}),n=x.person('orderly',-.678,-18.39,PI,{look:{...scrubs,fig:'m2',top:0x4c7492},solid:false})
  await m.until(()=>x.h.mine()[1]<-5.12,{kind:'go',spot:x.h.at(0,-6),foot:true})
  doc.to(x.h.at(.908,-11.98),{speed:3.6});n.to(x.h.at(-.91,-12.31),{speed:3.8})
  await m.until(()=>m.far(x.h.at(0,-10.74))<1.3,{kind:'go',spot:x.h.at(0,-10.74),foot:true})
  help.carry(false);help.done()
  place(x,f,0,-10.36,0);f.play('idle')
  mount(f,G.T)
  f.floor=()=>a.place.y+1.073
  a.stretcher.position.z=-11.25
  const k=x.person('mack',.34,-9.631,0,{solid:false})
  doc.watch(k);k.watch(f);n.watch(f)
  await x.cut({},{before:{0:shot([-2.238,1.79,9.456],[.148,1.24,11.56],1.86,()=>{k.play('push');n.play('fetch')})},
    shots:{0:x.close(doc),1:x.close(k,{angle:-.84}),2:shot([-1.2,1.58,11.069],[.71,1.42,11.9],2)},
    actions:{1:()=>k.watch(doc),2:()=>doc.play('fetch')},
    tail:[shot([2.81,1.512,11.96],[0,1.091,11.263],2.38,()=>{k.play('idle');doc.watch(f);n.play('push');f.play('idle')}),
      shot([.27,1.68,10.965],[0,1.184,14.455],4.25,()=>{
        const end=x.h.at(0,-17.75)
        n.watch(null);doc.watch(null)
        for(const [p,u] of [[doc,.875],[n,-.875]])p.to(x.h.at(u,-17.75),{speed:1.95})
        run(m,3.65,r=>{
          const z=-11.25-6.78*r*r*(3-2*r)
          a.stretcher.position.z=z
          place(x,f,0,z+.89,0)
        })
        k.face(end)
      }),
      shot([0,1.412,11.62],[0,1.46,14],2.72,()=>{m.sfx('door');run(m,1.04,r=>a.slide(1-r))}),
      shot([.465,1.609,13.48],[.34,1.45,9.631],4.95,()=>k.watch(null),[.41,1.618,12.69])]
  })
}
async function waitRoom(x){
  const a=await er(x,true),{m}=x
  outside(m);weather(m)
  const k=x.person('mack',-1.28,-7,0,{play:'sit',solid:false}),d=x.person('dot',-1.097,-2.44,0,{solid:false}),cop=x.person('duggan',3.37,-4.43,0,{solid:false}),l=x.person('lenny',2,-4,0,{solid:false})
  const doc=x.person('doctor',0,-16.72,PI,{look:scrubs,solid:false})
  d.hidden=cop.hidden=l.hidden=doc.hidden=true
  const clock=i=>shot([.112,3.13,11.54],[0,3.826,13.736],2.6,()=>a.time(i),undefined,23)
  const pair=(t,act)=>shot([-.27,1.321,9.107],[-.85,1.096,7.016],t,act,[-.45,1.337,8.804],41)
  const wide=(t,act)=>shot([-3.517,1.774,11.28],[.371,1.115,7.22],t,act,undefined,54)
  const aisle=(t,act)=>shot([.078,1.565,7.661],[.216,1.53,12.638],t,act,[.208,1.56,8.487],49)
  const door=()=>{doc.hidden=false;doc.hold('clipboard');m.sfx('door');run(m,.92,a.slide);doc.to(x.h.at(.194,-10.637),{speed:1.956})}
  const rise=()=>{
    for(const p of [k,d,l]){p.play('idle');p.watch(doc)}
    a.bag.position.y=.487;a.bag.position.z=-6.89
    cop.watch(doc)
  }
  const wait=[clock(0),shot([-1.146,1.131,8.046],[-1.28,.771,7.298],3.2),
    pair(3.36),clock(1),shot([2.1,1.579,6.234],[-.99,1.199,4.071],3.78,()=>{d.hidden=false;d.to(x.h.at(-.47,-6.449),{speed:1.21})}),
    pair(4.67,()=>{place(x,d,-.46,-7,0);d.play('sit');d.watch(k);k.watch(d)}),
    shot([.16,1.534,7.561],[3.49,1.387,8.85],3.23,()=>{cop.hidden=false;cop.to(x.h.at(3.49,-10.768),{speed:2.14})}),
    clock(2),wide(3.04,()=>{l.hidden=false;l.to(x.h.at(2,-6.46),{speed:1.46});d.watch(null);k.watch(null)}),
    shot([.664,1.206,8.821],[1.65,.847,6.914],2.88,()=>{place(x,l,2,-7,0);l.play('sit');cop.face(x.h.at(0,-8.1))})]
  await x.cut({},{slow:true,before:{
    0:wait,3:[pair(4.91,()=>{d.watch(null);k.watch(d)}),aisle(3.71)],
    4:[aisle(3.92,door),x.close(doc,{t:2.39,act:()=>doc.watch(k)})],
    5:wide(2.78,rise),
    7:[x.close(doc,{t:3.54,act:()=>doc.play('idle')}),shot([2.96,1.491,8.287],[.551,1.256,9.231],3.55,()=>{place(x,doc,.722,-8.906,2.58);doc.play('sit')})],
    8:wide(4.18),
    11:shot([-.393,1.662,8.03],[.73,1.094,8.94],3.294,()=>{doc.watch(null);doc.play('talk')}),
    12:pair(5.13,()=>{k.watch(d);d.watch(k)}),
    15:[x.close(d,{t:2.71,act:()=>d.play('laugh')}),pair(2.68,()=>k.play('laugh')),
      shot([1.03,1.57,9.534],[3.84,1.463,11.025],3.03,()=>{cop.watch(null);cop.face(x.h.at(4.227,-12.013));cop.play('laugh')})]
  },shots:{0:pair(),1:x.close(k),2:x.close(d),3:x.close(d,{range:1.31,rise:.09}),4:x.close(doc),5:x.close(d),6:aisle(),7:x.close(doc),8:x.close(k),9:shot([-.829,1.254,7.65],[.714,1.192,8.89]),10:x.close(d),11:x.close(doc),12:pair(),13:x.close(k),14:x.close(d),15:x.close(doc)},
  actions:{0:()=>{d.play('sit');d.watch(k)},1:()=>{k.play('sit');k.watch(d)},2:()=>d.play('sit'),3:()=>d.play('sit'),6:()=>doc.watch(d),7:()=>doc.play('sit'),9:()=>doc.play('sit'),11:()=>{doc.play('sit');doc.watch(d)},13:()=>k.play('argue'),14:()=>d.play('hot'),15:()=>doc.play('sit')},
  tail:wide(3.72)})
}
async function thirteen(x){
  const {m}=x
  m.dark('day');m.music(null)
  const a=await x.set('hospital','ROOM 13',8,8,{height:3.6,noDoor:true,shell:(m,a)=>bedroom(m,a,dawn)})
  outside(m)
  const f=x.person('fitzy',0,-3.21,0,{floor:()=>a.place.y+.952,solid:false}),k=x.person('mack',1.348,-4.121,-PI/2,{play:'sit'}),d=x.person('dot',-2.953,-4.061,-PI/2)
  mount(f,x.G.T)
  const pillow=(t,act)=>shot([.642,1.26,5.48],[0,1.029,4.88],t,act)
  const window=(t,act)=>shot([-1.566,1.505,3.44],[-3.75,1.61,4.378],t,act,[-1.864,1.558,3.53],51)
  const rest=()=>f.play('idle'),sit=()=>{k.play('sit');k.watch(f)}
  const two=(t,act)=>shot([-.75,1.654,5.869],[.76,1.173,4.38],t,act,undefined,53)
  const profile=()=>shot([-3.578,1.434,5.257],[-2.945,1.175,4.056])
  k.sit=1
  await x.cut({},{slow:true,before:{0:two(3.61,sit),5:pillow(4.37,rest),7:[two(4.13,rest),window(4.4,()=>k.watch(d))],10:[two(3.17),window(3.31)]},
    shots:{0:pillow(),1:x.close(k),2:shot([-.51,1.292,5.61],[0,1.031,4.94]),3:two(),4:pillow(),5:shot([-.618,1.178,5.477],[0,1.016,4.936]),6:x.close(k),7:window(),8:x.close(k),9:profile(),10:profile()},
    actions:{0:rest,1:sit,2:rest,3:sit,4:rest,5:rest,6:sit,7:()=>d.play('idle'),8:()=>k.play('sit'),9:()=>d.play('idle'),10:()=>d.play('idle')},
    tail:shot([-1.42,1.334,3.34],[-3.783,1.868,4.521],5.35,undefined,[-2.255,1.621,3.511],50)})
}
export default mission(script,'muster','night',[supper,escape,ride,doors,waitRoom,thirteen])
