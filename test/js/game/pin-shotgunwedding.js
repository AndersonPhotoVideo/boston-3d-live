import {mission} from './act-story.js'
import {saddle} from './act-horse.js'
import {workshop} from './set-workshop.js'
import {chapel,reception} from './set-wedding.js'

function church(x,ruined=false,start){
  return x.set('union','UNION CHURCH',18,30,{height:10.6,noDoor:true,shell:(m,a)=>chapel(m,a,ruined)},start)
}

const script={"id":"shotgunwedding","title":"Shotgun Wedding","by":"tina","pay":45000,"after":["paintjob"],"pitch":"Tina marries Kevin today. Mack knows something and hasn't said it.","dialogue":[[["dot","Stand still."],
["fitzy","I am standin' still. It's all I can do."],
["dot","There's a breeze back here, Fitzy."],
["fitzy","I'm aware of it."],
["mack","Can you actually do this? Legally?"],
["fitzy","I got ordained. It was on my phone, it took like four minutes."],
["dot","Where were you?"],
["fitzy","...I was sittin' down."],
["tina","Is it too much? Be honest."],
["fitzy","Oh, Teen."],
["tina","Don't. You'll start me off."],
["tina","Mack? You don't like it?"],
["mack","No. No, you look beautiful."],
["tina","You're lookin' at me funny."],
["mack","It's a nice dress."]],[],[["fitzy","Okay. Hi. Sit down, if you can."],
["fitzy","Dearly beloved. We're here 'cause Tina's pregnant, or 'cause she's in love. I asked her, and she says love."],
["tina","Fitzy."],
["fitzy","I'm gettin' there."],
["fitzy","I had a thing here about marriage, but there's sauce on it. So."],
["fitzy","There's supposed to be a guy here today. He'd have been at the door. He'd have done the coats."],
["fitzy","So I guess just hold your own. And, you know. Think about him."],
["fitzy","He told me this thing, actually. You'll like this, Kev. We're down there, and there's this rat, and he puts the light on it, and he goes, \"That's Kevin.\""],
["fitzy","And I go, why, what'd he do? And he goes, \"Nothin' yet. He's just always around when somethin'...\""],
["fitzy","\"...when somethin' goes missin'.\""],
["fitzy","Mack?"],
["mack","He told us. He was lookin' right at it."],
["fitzy","No. No, that was a rat."],
["dot","What time did they tell you, sweetheart?"],
["kevin","They said nobody'd get hurt."],
["tina","Kev?"],
["kevin","I owed eleven grand. It was just gonna be the safe. And then he said just the bank, just this once. And then he calls me up and he goes, what day are they goin' in, and I..."],
["tina","You knew Mike was goin' in?"],
["tina","Kevin. Did you know Mike was goin' in?"],
["kevin","He always saved me a coffee."]],[["tina","I paid nine grand for that tent. Somebody hand me a gun.","tearing the dress off at the knee"],
["sully","Mazel tov.","handing her one"],
["fitzy","You may now kiss my ASS! Ow! Not there!","firing from the pulpit"],
["dolores","I've been to worse weddin's.","reloading"],
["rita","You HAD worse weddin's.","reloading"],
["duggan","Biscuit, LEAVE the cake!","from the saddle, in the aisle"]],[],[["tina","He was practisin' in the car this mornin'. His vows. He didn't know I could hear him."],
["tina","He kept havin' to start over. I thought he was nervous."],
["dot","Come on. It's cold."],
["tina","It's June."],
["dot","I know what month it is."],
["dot","Go get him. Alive, Mack."],
["mack","What are you gonna do with him?"],
["dot","I got a job that needs doin'."]]],"goals":[null,["Find Kevin","Before the music starts"],null,["Hold the church","Everybody gets out"],
["Stop Kevin"],null]}


const {PI,sin,cos}=Math
const groom={fig:'m3',top:0x253244,low:0x192433,wear:'plain',hair:0xb6763d}
const bride={fig:'f2',top:0xfff5e1,low:0xf2e9db,hair:0x49261e,wear:'tornBride'}
const gown={...bride,wear:'wedding'}
function dressed(x){
  const w=x.m.cast.people.W
  if(!w)return
  for(const a of Object.values(x.actors))w.want(a.def,a.prop)
  w.finish()
}
const officiant=(x,u,v,q)=>x.person('fitzy',u,v,q,{look:{wear:'officiant',top:0x20232a,low:0xaec8da,stance:'notes'}})
const shot=(from,look,t,act,to,fov=42)=>({free:true,from,to,look,t,act,fov})
const pause=(x,a,t,act,angle=.33)=>x.close(a,{t,act,angle,range:1.45})
const watch=(a,b)=>a.face(b.spot).watch(b)
const down=a=>a.watch({x:a.x+sin(a.yaw)*.5,z:a.z-cos(a.yaw)*.5,y:a.y-1.48})
const origin=x=>({spot:x.h.at(0,0),yaw:x.h.turn})
const tent=(x,after=false)=>x.set('union','TINA   &   KEVIN',14,46,{height:9,noDoor:true,shell:(m,a)=>reception(m,a,after)},after?[0,-35]:[0,-1.58])

async function officiate(x){
  const a=await church(x),{m}=x
  const f=officiant(x,-6.13,-26.63,-1.37),n=x.person('dot',-6.9,-26.85,1.83,{hold:''}),b=x.person('mack',-5.59,-24.45,-.63),t=x.person('tina',-6.77,-21.2,.13,{look:gown})
  n.hold('')
  t.hidden=true;a.hinge.rotation.y=0
  dressed(x)
  await x.cut({},{
    before:{
      0:shot([-7.85,1.53,23.63],[-6.46,1.33,26.64],2.7,()=>{watch(n,f);watch(f,n);watch(b,f);n.play('guard')},[-7.38,1.51,24.17]),
      8:shot([-6.32,1.52,25.49],[-6.77,1.31,22.15],3.8,()=>{
        t.hidden=false;t.place(x.h.at(-6.77,-21.47),x.h.turn);m.sfx('door')
        let age=0
        const stop=m.each(dt=>{age+=dt;a.hinge.rotation.y=-1.53*Math.min(1,age/.54);if(age>.54){stop();t.to(x.h.at(-6.83,-23.54),{speed:1.64,through:true,stop:.05})}})
        for(const actor of [f,n,b]){actor.play('idle');watch(actor,t)}
      },[-6.5,1.39,25.1],54),
      11:[pause(x,t,1.8,()=>watch(t,b)),pause(x,b,2.35,()=>down(b),-.58)],
      14:[shot([-7.24,1.52,27.51],[-6.1,1.44,23.31],3.5,()=>{b.play('idle');watch(b,t)},[-7,1.55,27.13]),pause(x,b,2.3,()=>down(b))]
    },
    shots:{1:shot([-7.41,1.53,24.93],[-6.45,1.55,26.71]),4:m.S.over(f,b),6:m.S.two(f,n,{d:2.3}),10:m.S.over(b,t),13:m.S.over(b,t)},
    actions:{0:()=>n.play('guard'),2:()=>n.play('point'),4:()=>watch(f,b),6:()=>watch(f,n),7:()=>down(f),8:()=>{t.place(x.h.at(-6.83,-23.54),x.h.turn+.17);watch(t,f)},12:()=>watch(b,t),14:()=>watch(b,t)},
    tail:pause(x,t,2.75,()=>t.play('idle'))
  })
}
async function findGroom(x){
  const a=await church(x),w=workshop(x.m,a),{rail,shaft,turned,put,tube}=w
  x.objective();x.friend(-1,-3)
  x.person('sully',-1.05,-6.1,1.5)
  put(turned('keg',[[0,0],[.26,0],[.26,.06],[.235,.07],[.254,.26],[.27,.28],[.27,.32],[.25,.34],[.23,.58],[.265,.6],[.265,.66],[.2,.66],[.2,.62],[0,.62]],24),-1.19,0,-5.38,1,1,1,0xbbb3a6,'gold')
  shaft(-1.19,.7,-5.38,.074,.2,.074,0x625653)
  x.person('barb',1.13,-9.51,-1.55,{play:'push'})
  rail(.74,1.09,-9.52,.34,.043,.55,0xd2ab86)
  for(let j=0;j<8;j++)rail(.675+j%2*.13,1.147,-9.7+Math.floor(j/2)*.12,.115,.072,.115,j%3?0x502819:0x683325)
  x.person('lenny',-1.11,-15.4,1.53)
  put(turned('umbrella',[[0,0],[.015,0],[.086,.71],[.044,.75],[.014,.76],[.014,.9]],10),-.85,0,-15.15,1,1,1,0x293047)
  put(tube('hook',[[0,.89,0],[0,.99,0],[.11,1.02,0],[.117,.94,0]],.019),-.85,0,-15.15,1,1,1,0x914523)
  saddle(x,'duggan',3.45,-20.03,-1.51)
  const phone=a.cluster(-6.67,1.094,-28.83)
  rail(0,0,0,.19,.044,.332,0x1c2227,'stone',phone)
  rail(0,.024,0,.166,.009,.289,0x8ad9ed,'glow',phone)
  w.finish()
  const buzz=x.m.each(()=>{phone.rotation.y=.16+.04*sin(x.G.time*56)})
  await x.go(-6.68,-27.68);x.m.sfx('phone')
  await x.use(-6.68,-28.39,'Read phone')
  buzz()
  await x.m.scene(origin(x),[shot([-6.97,1.86,28.35],[-6.67,1.1,28.83],1.5),{...shot([-6.83,1.65,28.44],[-6.67,1.1,28.83],5.6),say:['kevin','Quarter to three. All of them in one room. Good boy.',{silent:true,ms:5500}]}])
}
async function vows(x){
  const a=await church(x),{m}=x,w=workshop(m,a)
  const guests=Array.from({length:40},(_,i)=>{
    const u=(i%8<4?-1:1)*(2.29+i%4*1.018),v=-8.12-Math.floor(i/8)*3
    return x.person('guest'+i,u,v,0,{solid:false,look:{fig:['m2','f4','m4','f2','m1','f3','m5','f1'][(i+Math.floor(i/8)*3)%8],wear:'plain',top:[0x222033,0x744461,0x355454,0xae7346,0x27374d,0x8e3343,0x322a2c,0x646e56][i%8],low:0x302630,hair:[0x412211,0x926045,0x291c16,0xbb9970,0x272322][i%5]}})
  })
  const k=x.person('kevin',1.19,-22.79,-1.1,{look:groom}),f=officiant(x,0,-23.78,PI),t=x.person('tina',-1.19,-22.79,1.14,{look:gown}),b=x.person('mack',.99,-14,0,{play:'sit'}),n=x.person('dot',-1.13,-20.1,.57,{play:'sit'})
  const box=a.cluster(0,1.27,-23.37)
  w.rail(0,0,0,.57,.061,.46,0xc9965d,'stone',box)
  w.rail(0,.033,0,.52,.009,.43,0xffefc2,'stone',box)
  for(let j=0;j<7;j++)w.rail(0,.041,j*.042-.15,j===6?.16:.38,.003,.006,0x393338,'stone',box)
  for(let i=0;i<11;i++)w.bud(.082+.071*cos(i),.046,-.036+.047*sin(i),.098,.006,.095,0x993827,'stone',box)
  w.finish()
  const glance=()=>{for(const g of guests){g.play('idle');watch(g,k)}watch(n,k);watch(b,k);watch(t,k)}
  dressed(x)
  await x.cut({},{
    slow:true,
    before:{
      0:shot([0,2.22,4.3],[0,1.68,23],4,()=>{watch(k,t);watch(t,k)},[0,1.94,8.1],58),
      1:shot([0,2.32,21.82],[0,1,13],2.6,()=>guests.forEach(g=>g.play('sit')),[.4,1.93,22.6],63),
      4:[shot([.23,2.02,23.79],[0,1.29,23.37],1.6,()=>{f.play('idle');down(f);box.rotation.y=PI}),shot([-.38,1.89,23.66],[0,1.28,23.37],1.5,()=>box.rotation.y=0)],
      5:pause(x,f,2.51,()=>{f.watch(b);f.play('idle')}),
      6:shot([.25,1.84,16.15],[3.13,.87,14.18],3.71,()=>guests.forEach(down),[.71,1.63,16.44]),
      7:[shot([0,1.19,11],[0,1.47,23],4,()=>f.play('idle')),pause(x,f,1.63,()=>{watch(f,k);f.play('laugh')})],
      8:[shot([.34,2.1,21.66],[-2.9,1.32,16],2.3,()=>guests.forEach(g=>{g.watch(f);g.play('laugh')})),pause(x,k,1.92,()=>k.play('laugh'))],
      9:[pause(x,f,3.9,()=>{f.play('idle');watch(f,k)}),pause(x,guests[6],2.94,()=>guests[6].play('laugh')),pause(x,f,2.4,()=>guests[6].play('idle'),-.24)],
      10:shot([-.63,1.21,16.71],[1,1.49,14],3,()=>{b.play('idle');watch(b,f);watch(f,b)},[-.31,1.54,15.83]),
      13:[shot([0,3.64,5],[1,1.25,17],5.4,glance,[.4,2.63,10.4],62),pause(x,n,3,()=>{n.play('idle');watch(n,k)})],
      14:[pause(x,k,2.37,()=>{k.face(x.h.at(3,-29));k.watch(null)}),shot([2.55,2.39,26.12],[3,3.12,29],2.77,()=>m.sfx('tick'),[2.83,3,26.83],32)],
      18:pause(x,k,4.28,()=>{k.play('idle');down(k)},-.37)
    },
    shots:{0:shot([.32,1.49,19.05],[0,1.48,23.37]),2:m.S.over(f,t),5:shot([.21,1.53,19.91],[0,1.52,23.76]),7:m.S.two(f,k,{d:2.36}),10:m.S.over(b,f),12:m.S.over(k,f),14:m.S.two(k,t,{d:2.6}),15:m.S.over(k,t),17:m.S.over(k,t),19:x.close(k,{angle:-.21,range:1.22,push:.17})},
    actions:{2:()=>watch(t,f),3:()=>watch(f,t),5:()=>f.face(b.spot),9:()=>watch(f,k),11:()=>watch(b,k),13:()=>watch(n,k),14:()=>watch(k,n),15:()=>watch(t,k),16:()=>watch(k,n),19:()=>down(k)},
    tail:[pause(x,t,3.5,()=>t.play('idle')),shot([2.7,3.19,26.96],[3,3.12,29],2.15,()=>m.sfx('tick')),shot([-.74,1.78,7.32],[6.21,2.36,14.92],3.38,()=>{a.shatter();box.visible=false;for(const g of [...guests,f,k,t,n,b])g.play('cower')},[.41,1.37,8.9],62)]
  })
}

async function hold(x){
  const a=await church(x,true,[0,-13.38]),{m}=x
  officiant(x,-2.84,-23.1,PI)
  const t=x.person('tina',1.15,-19.35,PI,{look:bride}),s=x.person('sully',.12,-19.35,1.55,{hold:'gun'})
  const allies=[t,s,x.person('dolores',-4.37,-12.12,PI),x.person('rita',-3.21,-12.16,PI)]
  saddle(x,'duggan',-.42,-6.1,0)
  x.friend()
  for(const pew of a.pews){
    const proxy=a.shape(pew.x,.886,pew.z,4.58,.52,.79,0x70422a)
    proxy.visible=false
    x.fx.breakable(proxy,'crate',()=>pew.break())
  }
  dressed(x)
  x.chat()
  t.play('fetch');s.play('push')
  let next=0
  function answer(live,age){
    if(age<next||!live.length)return
    next=age+1.68
    const g=allies[Math.floor(age/1.68)%4]
    if(g.down)return
    g.hold('gun');watch(g,live[0]);g.play('shoot')
    if(x.h.looks(x.h.room(g),x.h.room(live[0])))m.strike(live[0],11)
  }
  await x.fight([[.11,-2.21],[-7.53,-6.5],[7.51,-10.1],[7.7,-15.3]],1,{after:answer})
  x.targets.length=0;next=0
  for(const g of allies){g.hold('gun');g.play('aim')}
  await x.fight([[-6.53,-23.81],[-2.47,-21.45],[7.43,-19.24]],1,{after:answer})
  x.targets.length=0
  const rifle=x.enemy(6.71,-28.31,'sniper',{hold:'gun',play:'aim',floor:x.h.floor})
  rifle.face('you')
  m.goal('Take the bell tower','Up the right aisle')
  await x.go(6.69,-21.67,1.2)
  await x.h.walk([6.68,-27.23],{r:.66})
  await x.fight([],0,{goal:['Take the rifle','Clear the landing']})
  await x.use(6.72,-27.66,'Take rifle')
  x.targets.length=0
  await x.fight([[6.71,-18.74],[7.82,-13.75],[5.5,-15.5]],2,{goal:['Cover the aisle','Everybody gets out']})
  const kevin=x.person('kevin',.58,-24,PI,{look:groom,play:'push'})
  const cup=a.prize
  const track=m.each(()=>{const [u,v]=x.h.room(kevin);cup.position.set(u,.89,v+.31)})
  await m.scene(origin(x),[shot([2.27,1.53,21.96],[.47,1.39,23.93],1.34,()=>{kevin.face(x.h.at(0,-5))}),shot([-1.63,1.19,18.2],[.37,1.21,22.16],2.16,()=>kevin.to(x.h.at(.21,-4.3),{speed:4.8}),[-1.33,1.39,16.2])])
  track()
  if(allies.every(g=>!g.down))x.bonus('Everybody made it')
}
async function chase(x){
  const a=await tent(x),{m}=x,k=x.person('kevin',-.74,-4.34,0,{look:groom,play:'push',solid:false})
  x.objective();x.friend(1.31,-2)
  dressed(x)
  const follow=m.each(()=>{
    const [u,v]=x.h.room(k),q=k.yaw-x.h.turn
    a.trophy.position.set(u+.32*cos(q)+sin(q)*.19,.76,v+.32*sin(q)-cos(q)*.19)
  })
  for(let i=0;i<3;i++){
    const v=-8-i*10,s=i===1?-1:1
    k.to(x.h.at(s*2.61,v+1.58),{speed:4.6,stop:.12,through:true}).then(ok=>{if(ok)k.to(x.h.at(s*2.63,v-3.28),{speed:4.6,through:true})})
    const approach=x.h.at(0,v+1.63)
    m.mark(approach,{r:1.16,route:false})
    await m.until(()=>m.far(approach)<1.19||x.h.mine()[1]<v-.64,{kind:'go',spot:approach,foot:true})
    m.unmark()
    if(i===0){
      await m.scene(origin(x),[shot([-.4,1.63,3.97],[-2.4,1.32,5.68],1.43,()=>{a.smash(false);m.sfx('crash');m.cut.shake(.28)},[-.73,1.22,4.1],54)])
    }

    m.sfx('crash')
    let t=0
    const stop=m.each(dt=>{t=Math.min(1,t+dt*.79);a.collapse(i,t*t);if(t===1)stop()})
    if(x.h.mine()[1]>v)await x.move.climb(x.h.at(0,v-1.45))
  }
  k.to(x.h.at(0,-38.25),{speed:4.24,through:true})
  await x.go(0,-36.42,.87)
  k.place(x.h.at(0,-38.24),x.h.turn+PI)
  await x.animate(.4,u=>a.closeDoors(u))
  follow();a.trophy.visible=false;k.hidden=true;m.sfx('door');m.cut.shake(.51)
  await m.scene(origin(x),[shot([2.8,1.42,35.11],[0,1.46,37.52],2.65,()=>{
    let t=0
    const stop=m.each(dt=>{t+=dt;a.tram.position.x=-3.1*t*t;if(t>3)stop()})
  },[.96,1.52,34.66])])
}
async function june(x){
  const a=await tent(x,true),{m}=x,w=workshop(m,a)
  const t=x.person('tina',.09,-34.36,PI,{hold:'weddingGun',look:bride}),n=x.person('dot',-2.13,-34.21,1.53),b=x.person('mack',1.95,-35.01,-1.12)
  n.hold('');watch(n,t);watch(b,t);t.face(x.h.at(-4.55,-33.12))
  const coat={...t.def,wear:'borrowedCoat'}
  m.cast.people.W?.want(coat)
  const haze=w.own(new w.T.MeshBasicMaterial({color:0x756763,depthWrite:false,transparent:true,opacity:.104}))
  const smoke=Array.from({length:15},(_,i)=>w.custom(w.shape('smoke',()=>new w.T.IcosahedronGeometry(1,1)),haze,-5+i*.74,.4+i%4,-28+i%3))
  const fade=m.each(dt=>{for(const p of smoke){p.position.x+=dt*.18;p.position.y+=dt*.23;if(p.position.y>6)p.position.y=.2;p.scale.setScalar(1.05+p.position.y*.33)}})
  w.finish()
  m.own({free:fade})
  dressed(x)
  await x.cut({},{
    slow:true,
    before:{
      0:shot([.15,1.64,39.45],[0,1.41,33.06],5.4,()=>t.play('idle'),[.33,1.53,37.49],53),
      1:shot([-1.57,1.41,31.81],[.27,1.4,34.57],4.65,()=>t.play('idle'),[-1.34,1.45,32.16]),
      2:[shot([-.41,1.43,31.42],[-.71,1.22,34.37],3.1,()=>{n.to(x.h.at(-.79,-34.19),{stop:.04});n.play('push')}),
        shot([.72,1.64,35.98],[-.06,1.24,34.29],2.4,()=>{t.def=coat;t.hold('');n.play('push');watch(t,n)})],
      5:[shot([-.21,1.31,33.01],[-.19,1.29,34.36],2.52,()=>n.play('push')),pause(x,n,2.85,()=>{n.play('idle');watch(n,b)},-.55)]
    },
    shots:{1:pause(x,t,4,undefined,-.62),3:m.S.two(n,t,{d:2.1}),5:m.S.over(b,n),6:m.S.over(n,b)},
    tail:x.close(n,{t:4.32,angle:-.73,range:1.33,push:.18,act:()=>{n.play('idle');watch(n,b)}})
  })
}
export default mission(script,'union','day',[officiate,findGroom,vows,hold,chase,june])
