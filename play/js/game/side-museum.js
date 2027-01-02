import {mission} from './act-story.js'
import {cast as portrait,plain} from './ui-faces.js'
import {ready as bones,museumNight} from './set-dinos.js'
import {lightningTheater,HUB,CAGE,FOOT,GATE} from './set-electric.js'
import {ready as cars,museumGarage,DROP} from './set-garage.js'
import {haul,roofHead,gauntlet,props} from './side-head.js'
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math
const K='eastcambridge',ec=(x,z,yaw=0)=>({k:K,x,z,yaw}),INSIDE=ec(452,150),RING=ec(499,126),EXIT=[467,103,-.97],LOT=ec(162,85,.61),CURB=ec(171,90.5),DOOR=ec(452,70)
const clamp=(v,a,b)=>v<a?a:v>b?b:v,HOOD=1.02

const line='stroke="#17120f" stroke-width="5"',specs=`<g fill="none" ${line}><circle cx="72" cy="95" r="17"/><circle cx="110" cy="95" r="17"/><path d="M89 93h4"/></g>`
const hood=c=>`<path d="M40 92C30 34 56 10 91 10s62 24 52 82c-8-30-22-40-52-40s-44 10-51 40Z" fill="${c}" ${line}/><path d="M52 26l8-16 10 12 9-16 11 14 10-14 9 16 11-12 8 16" fill="#f2c14e" ${line}/>`
const fleece=`<path d="M60 150q31 26 62 0l8 14q-39 30-78 0Z" fill="#23408c" ${line}/><path d="M91 172v28" stroke="#17120f" stroke-width="4"/><rect x="112" y="174" width="22" height="14" fill="#e6c34a" stroke="#17120f" stroke-width="4"/>`
const bob=`<path d="M46 128C30 40 56 16 91 16s61 24 45 112c-10 0-16-6-16-16 4-26-2-44-14-52-14 10-36 12-44 4-8 12-10 28-4 48-2 10-6 16-12 16Z" fill="#b9b3ae" ${line}/><path d="M66 150l25 34 25-34" fill="none" stroke="#d8453a" stroke-width="6"/>`
const faces=[
  ['owen','Owen','#2f6f9f',()=>plain('#f3d2be','#17120f','#2f7f9f',specs)],
  ['kid1','Kid','#3f8a3c',()=>plain('#f0c8b0','#17120f','#4f9a4a',hood('#5aa653'))],['kid2','Kid','#2d7f8f',()=>plain('#9a6443','#17120f','#2f8d98','<g fill="#17120f"><circle cx="44" cy="92" r="15"/><circle cx="138" cy="92" r="15"/><circle cx="46" cy="114" r="13"/><circle cx="136" cy="114" r="13"/></g>'+hood('#45a3b5'))],
  ['kid3','Kid','#b8642a',()=>plain('#f3cbb0','#a35a2a','#c9762f',hood('#d9843a'))],['kid4','Kid','#7a55b0',()=>plain('#8a5a3c','#17120f','#8a66c4',hood('#9a78d2'))],
  ['kids','Two hundred kids','#3f8a3c',()=>plain('#e9b48f','#3a2418','#4f9a4a',hood('#5aa653'))],
  ['denise','Denise','#6c6390',()=>plain('#efc6ab','#b9b3ae','#d5cbe4',bob)],
  ['dale','Dale','#2a4a9a',()=>plain('#8a5a3f','#17120f','#2f55b0',fleece)],
  ['dale2','Dale\'s brother','#2a4a9a',()=>plain('#e6b394','#4a3222','#2f55b0',fleece)],['dale3','Dale\'s other brother','#2a4a9a',()=>plain('#7a4a34','#17120f','#2f55b0',fleece)]
]
faces.forEach(f=>portrait(...f))

const SCRIPT=[
  [
    ['mack','What\'s the button say?','looking over'],['fitzy','Don\'t worry about the button.','covering it'],
    ['mack','How come there\'s a movin\' blanket in the back?','plain'],['fitzy','You know how I been sellin\' stuff online?','easing in'],
    ['mack','The couch.','flat'],['fitzy','The couch went great. Guy gave me four stars. So I\'m sittin\' there on the floor, and I\'m thinkin\', what else is there. And I put a few things up. Just to see what people want.','telling it'],
    ['mack','What\'d you put up?','plain'],['fitzy','A canoe.','plain'],['mack','You don\'t have a canoe.','plain'],['fitzy','No, and nobody wanted it.','plain'],
    ['mack','Fitz.','slow'],['fitzy','I had a nice picture of me with it, from when we took Nana. I put twelve grand on it. That\'s a joke price. That\'s me bein\' funny.','fast'],
    ['mack','And somebody laughed?','hoping'],['fitzy','Somebody sent a deposit.','quiet'],['mack','So send it back.','plain'],['fitzy','I can\'t send it back.','plain'],
    ['mack','Why the fuck not?','tired'],['fitzy','I bought a canoe.','small'],
    ['fitzy','He\'s a nice guy. Dale. He\'s drivin\' down from New Hampshire with his brothers. He asked how tall I was.','helping'],['mack','What\'s he want to know that for?','into the wheel'],
    ['fitzy','I figured for the truck.','plain'],['mack','The whole thing?','giving in'],['fitzy','Just the head. What are we, animals?','hurt']
  ],
  [['fitzy','Chowder.','sure of it'],['owen','That\'s not right.','plain'],['fitzy','It\'s regional.','sure of it']],
  [
    ['fitzy','It\'s bigger than the picture.','looking up'],['mack','How\'s the head come off?','looking up'],['fitzy','I figured it just lifts.','looking up'],['owen','It doesn\'t.','from the floor'],
    ['owen','You\'re the one who said chowder.','plain'],['fitzy','I\'m a volunteer. I got the vest.','stiff'],['owen','The real ones know what a frill is.','plain'],['mack','What\'s a frill?','plain'],
    ['owen','The big part. Behind the horns.','plain'],['mack','Okay. So now we know.','plain'],['owen','Are you stealing it?','plain'],['fitzy','We\'re borrowin\' it.','plain'],['owen','For how long?','plain'],
    ['owen','You\'d wreck it. It\'s sixty-five million years old. It\'s only still here \'cause nobody dropped it.','serious'],['mack','...Yeah. Alright. Come on, Fitz.','soft'],
    ['fitzy','Mack, this guy asked me how fuckin\' TALL I was.','whisper yell'],['owen','There\'s another one downstairs.','plain'],['mack','Another what?','stopping'],
    ['owen','Head. They made a copy, so kids can touch it. It\'s the same size and everything. It\'s got gum in it.','plain'],['fitzy','How much gum?','thinking']
  ],
  [
    ['fitzy','You\'re on his hair.','whispering'],['mack','I\'m not on his hair. You\'re on his hair.','whispering'],['kid2','Mom?','asleep'],['fitzy','Go back to sleep, sweetie.','softly'],
    ['mack','Jesus Christ, Fitz.','whispering'],['fitzy','It worked.','whispering']
  ],
  [],
  [
    ['dale','You\'re Fitzy? You told me six-two.','plain'],['fitzy','I rounded up.','plain'],['dale','I was goin\' by you for the size of the head.','plain'],
    ['dale','I been wantin\' one of these since I was eight years old.','soft'],['mack','Well. There you go.','plain'],['dale','You mind?','polite'],['mack','Mind what?','plain'],
    ['fitzy','...You want us to wait in the truck?','careful'],['dale','Real bone sticks to your tongue. It\'s the little holes in it.','explaining'],['dale','This isn\'t stickin\'.','slow'],
    ['mack','Maybe it\'s dry out.','fast'],['dale','It\'s grape.','flat'],['fitzy','They ate a lotta fruit.','trying'],['dale','So the real one\'s still over there.','turning'],
    ['mack','Dale. It\'s full of kids tonight.','careful'],['dale','I know it is, we drove past it. That\'s why the guns are stayin\' in the truck. I\'m not a fuckin\' animal.','offended'],
    ['mack','Fitz. Who\'s sleepin\' right under that thing?','slow'],['fitzy','...Aw, fuck.','small']
  ],
  [],
  [
    ['owen','This is a Van de Graaff generator. It was built in 1933.','over the speakers'],['mack','Push the button!','in a headlock'],['owen','I have to do the safety part.','over the speakers'],
    ['fitzy','THEN DO THE FUCKIN\' SAFETY PART!','in a headlock, yell'],['owen','Please stay behind the railing.','over the speakers'],['dale2','Dale? I can taste my teeth.','smoking a little'],['kids','AGAIN!','thrilled']
  ],
  [
    ['denise','Who\'s runnin\' a show at two in the mornin\'?','not loud'],['denise','Owen.','flat'],['owen','They had vests.','plain'],['dale','Ma\'am, is the real one upstairs?','from the floor'],
    ['denise','...It is.','plain'],['dale','Could I just see it?','small'],['owen','That part\'s the frill.','looking up'],['dale','I know it, bud. Look at the size of it.','looking up'],
    ['fitzy','So, the deposit. I don\'t exactly have it. I got a canoe.','careful'],['dale','I\'ll take the canoe.','not looking away']
  ]
]
const GOALS=[null,['Get to the dinosaur hall','Kids will ask you things. Say something.'],null,['Get the head to the truck','Two hundred kids. Don\'t wake one.'],['Deliver the head','It\'s on the roof. It\'s got horns.'],null,['Ram Dale\'s pickup with the horns','He\'s got a head start. You\'ve got a head.'],['Keep them off the stairs','Owen knows which button.'],null]

const CLEAR=[[4.1,-36.1,1.15],[5.7,-34.8,1.1],[7.3,-34.2,.9]]
const VEST={fig:'m1',wear:'volunteer'}
const looks=m=>({fitzy:{...m.cast.looks.fitzy,key:'fitzy',wear:'fitzyVolunteer'},mack:{...m.cast.looks.mack,like:'mack',fig:'m1',wear:'volunteer'}})
const mack=(x,a,b,yaw,o={})=>x.person('mack',a,b,yaw,{look:looks(x.m).mack,solid:false,...o}),fitzy=(x,a,b,yaw,o={})=>x.person('fitzy',a,b,yaw,{look:looks(x.m).fitzy,solid:false,...o})
const dress=m=>m.costume(VEST,{show:0})
const drop=(x,...ids)=>{for(const id of ids)if(x.actors[id]){x.m.free(x.actors[id]);delete x.actors[id]}}
const still=(from,look,o={})=>({from,look,free:true,...o})
const hush=(who,text,o={})=>[who,text,{silent:true,...o}]
const hall=(x,dark,start)=>x.set(INSIDE,'MUSEUM OF SCIENCE',26,78,{height:7.5,noDoor:true,shell:(m,a)=>museumNight(m,a,{dark,clear:CLEAR})},start)
const sets=m=>m.hold(Promise.all([bones(m),cars(m)]))

function seat(a,rim,base='steer'){a.rim=rim;a.play(base);return settle(a)}
function onFloor(a,yaw){a.rim=-1;a.seat=.05;if(yaw!==undefined)a.face(yaw);a.play('sit');return settle(a)}
function settle(a){
  const play=a.play.bind(a),swap={talk:'gab',argue:'holler',shrug:'lost',cheer:'holler',point:'gab'}
  a.play=(n,o)=>play(swap[n]||n,o)
  return a
}
function torch(m,a){
  const {T,scene}=m.game,g=new T.Group(),geo=new T.ConeGeometry(1.5,6.4,28,1,true).translate(0,-3.2,0).rotateX(PI/2),mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying vec3 p;varying vec3 n;varying vec3 e;varying vec3 x;void main(){p=position;vec4 v=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;x=normalMatrix*vec3(0.,0.,1.);e=-v.xyz;gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec3 p;varying vec3 n;varying vec3 e;varying vec3 x;uniform float k;void main(){float down=1.-smoothstep(.45,.9,abs(dot(normalize(e),normalize(x))));float far=clamp(-p.z/6.4,0.,1.),rim=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.95,.78)*pow(max(1.-far,.0001),1.6)*max(rim,.0001)*down*.34*k,1.);}'}),cone=new T.Mesh(geo,mat)
  cone.rotation.y=PI;g.add(cone);g.userData.indoors=true;scene.add(g);a.hold('flashlight')
  const off=m.each(()=>{const y=a.h,s=a.size||1;g.position.set(a.x+cos(y)*.2*s+sin(y)*.42,a.y+1.02*s,a.z+sin(y)*.2*s-cos(y)*.42);g.rotation.set(0,-y,0);g.visible=!a.hidden&&!a.freed})
  return m.own({g,free(){off();g.removeFromParent();geo.dispose();mat.dispose()}})
}
function smoke(m,a,secs=6){
  const {T,scene}=m.game,c=document.createElement('canvas'),list=[];c.width=c.height=64;const pen=c.getContext('2d'),soft=pen.createRadialGradient(32,32,2,32,32,31);soft.addColorStop(0,'rgba(214,217,222,.75)');soft.addColorStop(.45,'rgba(200,204,210,.34)');soft.addColorStop(1,'rgba(200,204,210,0)');pen.fillStyle=soft;pen.fillRect(0,0,64,64);const puff=new T.CanvasTexture(c);let t=0,next=0
  const off=m.each(dt=>{
    t+=dt
    if(t<secs&&(next-=dt)<0&&!a.freed){next=.17;const mat=new T.SpriteMaterial({map:puff,transparent:true,opacity:.5,depthWrite:false,rotation:random()*6}),p=new T.Sprite(mat),b=a.body?.p;p.userData.indoors=true;p.position.set((b?b[0]:a.x)+(random()-.5)*.24,(b?b[1]:a.y+a.height*(a.sit>.4?.62:.96))+.05,(b?b[2]:a.z)+(random()-.5)*.24);scene.add(p);list.push({p,mat,t:0})}
    for(const o of [...list]){o.t+=dt;o.p.position.y+=dt*.42;o.p.position.x+=sin(o.t*3+o.p.id)*dt*.08;o.p.scale.setScalar(.2+o.t*.36);o.mat.rotation+=dt*.4;o.mat.opacity=.5*max(0,1-o.t/1.7);if(o.t>1.7){o.p.removeFromParent();o.mat.dispose();list.splice(list.indexOf(o),1)}}
  })
  return m.own({free(){off();list.forEach(o=>{o.p.removeFromParent();o.mat.dispose()});puff.dispose()}})
}

async function button(x){
  const {m,G}=x
  await sets(m)
  const a=await x.set(INSIDE,'MUSEUM GARAGE',30,36,{height:3.25,noDoor:true,shell:museumGarage},[0,-2,0])
  a.inside(true);a.van.position.z=-2
  const low=()=>a.place.y+.18,L=looks(m),man=seat(x.person('mack',-3.01,-11.15,0,{solid:false,floor:low}),.35),fitz=seat(fitzy(x,-2.19,-10.95,0),-1)
  const vested=seat(a.h.actor(L.mack,-3.01,-11.15,0,{solid:false,floor:low}),.35);vested.hidden=true
  man.watch(fitz);fitz.watch({...a.h.at(-2.3,-22)})
  const kids=[0,1,2,3,4].map(i=>{const k=a.h.actor('kid'+(i%4+1),1.55-.2*(i%2),-18.9-i*.72,-PI/2,{solid:false});k.hidden=true;return k})
  const roll=()=>{let t=0;m.sfx('whoosh',{vol:.25,rate:.6});const off=m.each(dt=>{t+=dt;const k=clamp(t/3.1,0,1);a.van.position.z=-3+(DROP.z+3)*(1-(1-k)**2.2);if(k===1){off();pour()}})}
  const pour=()=>{m.sfx('door',{vol:.4});kids.forEach((k,i)=>G.after(.25+i*.42,()=>{if(k.freed)return;k.hidden=false;k.to(a.h.at(.4-i*.45,-23.6-i*.9),{speed:2.3}).then(()=>{k.play(i%2?'cheer':'wave');G.after(1.3,()=>!k.freed&&k.to(a.h.at(-.9+i*.5,-32.4),{speed:2}))})}))}
  const hung=new G.T.Vector3();m.each(()=>{a.pine.getWorldPosition(hung);a.pine.visible=hung.distanceTo(G.camera.position)>.95})
  const roar=a.h.actor('kid2',-1.2,-14,PI,{solid:false});roar.hidden=true
  const both=still([-2.6,1.5,13.5],[-2.6,1.2,10.9],{to:[-2.6,1.46,13.15],fov:48}),onFitz=(o={})=>still([-2.98,1.43,12.05],[-2.18,1.29,10.85],{to:[-2.93,1.42,11.9],fov:42,...o}),onMack=(o={})=>still([-2.22,1.43,12.05],[-3.02,1.29,10.85],{to:[-2.27,1.42,11.9],fov:42,...o}),road=(o={})=>still([-2.6,1.4,10.05],[.7,.95,24],{to:[-2.55,1.4,10.3],fov:60,...o})
  m.music('heist')
  await x.cut({},{
    shots:{0:both,1:onFitz(),2:onMack(),3:onFitz(),4:onMack(),5:both,6:onMack(),7:onFitz(),8:onMack(),9:onFitz(),10:onMack({fov:36}),11:onFitz(),12:onMack(),13:onFitz({fov:34}),14:onMack(),15:onFitz(),16:both,17:onFitz({fov:32}),18:both,19:still([-2.1,1.3,12.25],[-3.05,1.08,11.1],{fov:40}),20:onFitz(),21:onMack({fov:36}),22:onFitz({fov:36})},
    before:{
      0:still([6.2,1.5,5.5],[-1.6,.9,13],{to:[5,1.5,7],fov:54,t:3.4,act:()=>a.inside(false)}),
      2:road({t:5.6,act:roll}),
      10:[road({t:3.1,fov:30,look:[-.1,.9,26]}),onMack({t:1.4,act:()=>man.watch(fitz)})],
      14:still([-2.95,1.42,12.3],[-1.5,1.0,10.6],{fov:56,t:2.9,act:()=>{roar.hidden=false;roar.play('cheer');roar.to(a.h.at(-1.2,-5),{speed:2.6});m.bark('kid2',['RAAAAAAR!'],1)}}),
      18:still([-2.2,1.46,12.6],[-3.03,1.14,11.0],{fov:44,t:2.2,act:()=>{man.play('despair');G.after(.55,()=>m.sfx('honk',{vol:.35,rate:.9}))}}),
      21:[still([-2.5,1.62,11.2],[-2.96,1.17,11.9],{fov:46,t:2.1,act:()=>man.play('steer')}),still([-2.2,1.48,12.35],[-3.0,1.2,10.95],{fov:44,t:1.5,act:()=>{a.vest.visible=false;man.hidden=true;vested.hidden=false;x.actors.mack=vested;vested.watch(fitz);m.sfx('whoosh',{vol:.3})}})]
    },
    actions:{0:()=>a.inside(true),18:()=>man.play('despair'),19:()=>man.play('despair')},
    tail:still([6.2,1.6,8],[-1.4,1,20],{to:[4.6,1.6,10],fov:56,t:2.6,act:()=>a.inside(false)})
  })
}

const ASK=[
  {kid:'kid1',at:[.4,-9.6],go:-5.2,q:'Did a guy really go to space in that?',a:['Yeah. And he had to hold it the whole way.','That\'s a hot dog stand.','Ask your mother.'],
    yes:[['kid1','...The WHOLE way?'],['fitzy','Eight days, bud. So go before bed.']],no:[['kid1','I want a hot dog!'],['kid3','It\'s NOT a hot dog stand! Tell him it\'s not a hot dog stand!']]},
  {kid:'kid3',at:[1.9,-18.4],go:-14.2,q:'How do dinosaurs poop?',a:['They didn\'t. That\'s what killed \'em.','Standin\' up. Same as your uncle.','They held it in. It\'s called manners.'],good:1,
    yes:[['kid3','My uncle DOES do that.'],['fitzy','I know. I seen him at the Garden.']],no:[['kid3','That\'s not what killed them! It was a METEOR!'],['kid1','It was a VOLCANO!']]},
  {kid:'kid2',at:[4.5,-27],go:-22.6,q:'Who would win, the T. rex or that guy?',a:['That guy. He\'s got knives on his face.','Whoever you\'re NOT rootin\' for.','It\'s rigged. It\'s always been rigged.'],
    yes:[['kid2','That\'s what I SAID.'],['mack','Smart kid. Go to bed.']],no:[['kid2','The T. rex would KILL him!'],['kid4','He would NOT! Say it to his FACE!']]},
  {kid:'kid4',at:[6.3,-33.4],go:-29.2,q:'I can\'t sleep.',a:['You want to hear about the guy with the hook?','I got half an energy drink in the truck.','Nobody can, pal. You lie there and you get old.'],good:2,
    yes:[['kid4','...Okay.'],['fitzy','That was beautiful, Mack.']],no:[['kid4','Is the hook guy HERE?'],['kid2','WHAT hook guy?']]}
]
const DENISE=[[['denise','Which one of you is the volunteer?'],['fitzy','Both.'],['denise','God help us. Bed, boys.']],[['denise','That\'s two. I work with Cub Scouts, gentlemen. I can count to three.']]]

function facing(m,x,a){
  const G=m.game,was=G.lens,aim=new G.T.Vector3(),me=G.scene.getObjectByName('Walker'),old=G.camera.fov,page=document.documentElement.classList;let shot=null,dip=.24
  const api={on(b,o){shot=x.close(b,{push:0,...o})},both(b,c){
    const u=(b.x+c.x)/2,v=(b.z+c.z)/2,d=hypot(c.x-b.x,c.z-b.z)||1,y=b.y+.95;let nx=-(c.z-b.z)/d,nz=(c.x-b.x)/d;if((G.me.x-u)*nx+(G.me.z-v)*nz<0){nx=-nx;nz=-nz}
    shot={fov:46,pos(k,o){o.set(u+nx*2.1,y+.35,v+nz*2.1)},aim(o){o.set(u,y+.02,v)}}},free(){if(G.lens===lens)G.lens=was;G.camera.fov=old;G.camera.updateProjectionMatrix()}}
  function lens(cam,dt){
    if(m.cut.on){was?.(cam,dt);return}
    if(me)me.visible=false
    shot.pos(0,cam.position);shot.aim(aim);dip+=((cam.aspect<1?.1:page.contains('choosing')?.24:-.1)-dip)*(1-exp(-(dt||.016)*7));aim.y-=dip;cam.up.set(0,1,0);cam.lookAt(aim)
    if(cam.fov!==shot.fov){cam.fov=shot.fov;cam.updateProjectionMatrix()}
  }
  api.on(a,{range:1.55,angle:.42});G.lens=lens
  return m.own(api)
}
async function fossils(x){
  const {m,G}=x
  await sets(m)
  const a=await hall(x,false,[0,-2.4,0]),h=a.h,player=m.cast.player
  dress(m);fitzy(x,-1.3,-2,0);x.friend(-1.3,-2,{gun:false})
  const denise=h.guard('denise',[[4.9,-6.2,PI/2,6],[3.2,-20,PI,3]],{speed:1.25}),beds=a.sleepers.filter(s=>s.empty),crew={};let strikes=0
  ASK.forEach((q,i)=>{crew[q.kid]=h.actor(q.kid,q.at[0]+(i%2?-2.4:2.2),q.at[1]-.6,PI,{solid:false})})
  const owen=x.person('owen',5.1,-37.2,-PI/2,{solid:false});owen.watch({...h.at(-.4,-38.9)})
  const mark=()=>m.meter('denise',strikes?{label:'Denise is counting',value:strikes/3,tone:'bad'}:null)
  x.objective()
  for(const q of ASK){
    const k=crew[q.kid]
    await h.walk([q.at[0],q.at[1]],{r:1.2,ring:.9,done:()=>h.mine()[1]<q.go+1.4})
    k.play('talk');k.to(h.at(...(()=>{const [u,v]=h.mine(),[p,w]=h.ahead(1.55);return [u+(p-u),v+(w-v)]})()),{speed:2.6,stop:.25})
    let t=0;await m.until(dt=>(t+=dt)>1.5||m.far(k)<1.9)
    player.locked=true;const freeze=G.state.push;G.state.push=()=>[0,0];G.state.aimed=m.yawTo(m.mine(),k.spot)+G.here(m.mine()).turn
    k.face('you');k.h=atan2(G.me.x-k.x,k.z-G.me.z);await m.wait(.16);const view=facing(m,x,k),pal=x.actors.fitzy;pal.away=true
    try{
      const good=q.good||0,order=[0,1,2].sort(()=>random()-.5),pick=order[await m.choose(q.kid,q.q,order.map(i=>q.a[i]))],right=m.bot||pick===good
      if(right){
        k.play('laugh');m.sfx('coin',{vol:.4});await m.talk(q.yes.map(l=>hush(...l)))
        const bed=beds.sort((p,r)=>hypot(p.x-h.room(k)[0],p.z-h.room(k)[1])-hypot(r.x-h.room(k)[0],r.z-h.room(k)[1])).shift()
        if(bed)k.to(h.at(bed.cx,bed.cz),{speed:1.8}).then(()=>{if(!k.freed){k.seat=.06;k.play('sit')}})
      }else{
        strikes++;mark();view.on(k,{range:2.2,angle:.5});const foe=crew[q.no[1][0]];k.play('argue');if(foe&&foe!==k){const [u,v]=h.room(k);foe.to(h.at(u+.95,v+.1),{speed:3.4}).then(()=>{foe.face(k.spot);k.face(foe.spot);foe.play('argue');G.after(.3,()=>{if(player.locked)view.both(k,foe)})})}
        await m.talk(q.no.map(l=>hush(...l)))
        const [u,v]=h.room(k);h.lure([denise],[u,v],{reach:60,time:4,look:d=>d.play('point')})
        if(strikes>=3){await m.talk([hush('denise','That\'s three.')]);m.fail('Denise walked you back to the garage. She let you keep the button.','denise');await m.until(()=>false)}
        await m.talk(DENISE[strikes-1].map(l=>hush(...l)))
        k.play('idle');foe?.play('idle')
      }
    }finally{view.free();pal.away=false;player.locked=false;G.state.push=freeze||null}
  }
  m.v.manners=strikes?0:1
  await h.walk([5.9,-35.6],{r:1.9})
  m.meter('denise',null);owen.face('you')
  {const f=x.actors.fitzy;player.locked=true;G.state.push=()=>[0,0];owen.face('you');f.face(owen.spot);await m.wait(.3);const view=facing(m,x,owen)
    try{await m.talk([hush('owen','What did it eat?')]);view.on(f,{range:1.5,angle:.3});await x.say(0,1);view.on(owen,{range:1.4,angle:.3});await x.say(1,2);view.on(f,{range:1.4,angle:.2});await x.say(2,3)}finally{view.free();player.locked=false;G.state.push=null}}
  if(!strikes)x.bonus('Good with kids',400)
}
const near=a=>atan2(sin(a),cos(a))

async function floor(x){
  const {m,G}=x
  await sets(m)
  const a=await hall(x,true,[6.4,-34.6,-1]),h=a.h,bag=a.sleepers.filter(s=>!s.empty).sort((p,q)=>hypot(p.x-4.4,p.z+35)-hypot(q.x-4.4,q.z+35))[0]
  const man=mack(x,6.1,-35.3,-1.15),fitz=fitzy(x,5.2,-34.1,-.95),spot=h.at(-.2,-38.7),owen=x.person('owen',4.1,-36.1,2.1,{solid:false});void bag
  onFloor(owen);owen.hidden=true;[man,fitz].forEach(k=>{k.watch({...spot,y:0});k.face(spot)})
  const up=(a_,o={})=>x.close(a_,{range:1.5,angle:.3,...o}),two=still([2.6,1.5,37.9],[5.7,1.45,34.5],{to:[2.9,1.5,37.6],fov:46}),low=still([5.75,1.3,34.5],[4.15,.62,36.05],{to:[5.65,1.25,34.6],fov:44}),boy=(o={})=>still([5.35,.9,35.35],[4.1,.56,36.1],{to:[5.2,.88,35.45],fov:44,...o})
  m.music('tension')
  await x.cut({},{
    shots:{0:two,1:up(man),2:two,3:low,4:boy(),5:up(fitz),6:boy(),7:up(man),8:boy(),9:up(man),10:boy({fov:36}),11:up(fitz),12:boy(),13:boy({fov:34}),14:up(man,{range:1.25}),15:up(fitz,{range:1.75,angle:-.35}),16:boy(),17:up(man),18:boy(),19:up(fitz)},
    before:{
      0:[still([9.4,1.35,33.9],[1.2,1.95,38.2],{to:[9,1.4,33.7],fov:60,t:4.2}),still([2.7,1.95,35.3],[-.5,1.75,38.9],{to:[2.3,1.95,35.7],fov:46,t:2.6})],
      3:still([8.0,1.7,33.2],[4.4,.75,36],{fov:48,t:1.9,act:()=>{owen.hidden=false;torch(m,owen);owen.face('you');m.sfx('tick',{vol:.7});man.play('hands');fitz.play('hands')}}),
      7:still([2.9,1.5,37.4],[5.8,1.5,34.6],{fov:40,t:1.7,act:()=>{fitz.play('idle');fitz.watch(man);man.play('idle');man.watch({...spot})}}),
      13:up(fitz,{t:2,range:1.3,act:()=>{fitz.play('idle');fitz.watch({...spot})}}),
      14:still([2.3,1.95,37.0],[-.5,1.8,39.1],{to:[2.0,1.95,37.2],fov:44,t:3})
    },
    actions:{4:()=>{man.play('idle');fitz.play('idle');fitz.face(owen.spot);man.face(owen.spot)},16:()=>{man.face(owen.spot)}},
    tail:still([2.6,-.35,69.3],[-.35,-.35,71.6],{to:[1.5,-.45,70.3],fov:46,t:3.4,act:()=>m.sfx('squeak',{vol:.25,rate:.7})})
  })
}

async function whisper(x,rig,art){
  const {m}=x,h=x.h,[px,pz]=h.mine(),q=rig.yaw,f=x.actors.fitzy,P=(u,v,y)=>[px+sin(q)*u+cos(q)*v,y,-(pz-cos(q)*u+sin(q)*v)],man=mack(x,px,pz,q)
  man.play('tote')
  for(const k of [man,f]){const play=k.play.bind(k);k.play=(n,o)=>play(n==='idle'||n==='tote'?n:'tote',o)}
  const kid=art.sleepers.filter(s=>!s.empty&&s.kind!=='flat').sort((b,c)=>hypot(b.x-px,b.z-pz)-hypot(c.x-px,c.z-pz))[0],over=(o={})=>still([kid.x+.35,1.15,-kid.z+.75],[kid.x,.16,-kid.z],{to:[kid.x+.3,1.05,-kid.z+.65],fov:38,...o})
  const side=(o={})=>still(P(.9,3.7,1.15),P(1.1,0,1.2),{to:P(1,3.4,1.15),fov:48,...o}),onFitz=(o={})=>still(P(.35,.05,2.12),P(2.2,0,1.56),{to:P(.45,.05,2.1),fov:42,...o}),onMack=(o={})=>still(P(1.85,.05,2.14),P(0,0,1.66),{to:P(1.75,.05,2.12),fov:42,...o})
  m.sfx('squeak',{vol:.2,rate:.6})
  await x.cut({},{end:6,shots:{0:onFitz(),1:onMack(),2:over({t:2.6}),3:onFitz({fov:36}),4:onMack({fov:38}),5:side()},before:{0:side({t:1.9}),3:over({t:1.1,fov:32})}})
  drop(x,'mack')
}
const STOP=[[0,-67.4,PI],[.2,-54.6,PI],[5.6,-30.6,-3]]
async function lightsOut(x){
  const {m,G}=x
  await sets(m)
  const at=STOP[m.v.leg||0],a=await hall(x,true,[at[0],at[1]+(m.v.leg?0:1.6),m.v.leg?at[2]:0]),h=a.h,fitz=fitzy(x,1.3,at[1]+1,0)
  dress(m);m.music('heist');m.v.loud??=0
  const round=[[4.9,-5.6,PI/2,8],[1.9,-17.4],[.2,-23.2,-.25,3.4],[.5,-22.4,.3,2.6],[1.9,-17.4]],denise=h.guard('denise',round,{speed:1.2,shift:2})
  torch(m,denise.a)
  x.objective()
  if(!m.v.leg){
    fitz.place(h.at(-1.5,-69.4),.4);m.chat([hush('fitzy','Okay. I got the back.')])
    await h.use([.5,-69.3],'Lift the head',{r:1.7})
  }
  const rig=haul(m,x,{at:[at[0],at[1]],yaw:at[2]})
  m.toast('Tiptoe over loose boards. Keep the horns off everything.',{ms:3600,soft:true})
  const sly=m.sneak([denise],{range:8.4,half:.46,rate:1.15,calm:.3,label:'Denise',know:g=>g.mode==='lure'?1.1:.9,why:'Denise shined a light on two men and a dinosaur. Nobody had a good answer.'})
  rig.onCatch=(what,spot)=>{
    m.bark('fitzy',what==='horn'?['Horns. HORNS.','You\'re caught. Back up. Back UP.','That\'s the nose. Mind the nose.']:what==='fitzy'?['That\'s my ass. That\'s my ass.','There\'s a wall. I found it.']:['Easy. Easy. Frill.','You\'re on the frill.'],3.2)
    if(spot&&rig.noise>.3)h.lure([denise],[clamp(spot[0],-6,6),max(spot[1],-27)],{reach:22,time:3.5})
  }
  rig.onCreak=()=>m.bark('fitzy',['Shh. SHH.','It\'s the floor. It\'s not me.','Tiptoe, you animal.'],5)
  rig.onStep=who=>m.bark(who==='fitzy'?'mack':'fitzy',['You\'re on a kid.','Foot. That\'s a foot.','Get off the kid.'],4)
  let stirred=false
  m.each(()=>{
    if(m.cut.on)return
    m.v.loud=max(m.v.loud,rig.noise)
    if(rig.noise>.72&&!stirred){stirred=true;m.v.woke=1;m.chat([hush('kid4','Is it mornin\'?'),hush('mack','No. Shut your eyes.')],0,true)}
    if(rig.worst>=1&&!m.bot)m.v.woke=1,m.fail('One kid sat up and said "Mom?" Then two hundred kids said it.','kid4')
  })
  const reach=(z,hint)=>m.until(()=>rig.far[1]>z,{kind:'go',inside:true,spot:h.at(...hint),thing:{spot:h.at(...hint)},r:2.2,foot:true})
  if(!m.v.leg){
    m.mark(h.at(0,-56.5),{r:1.1,route:false})
    await reach(-52.2,[0,-54.4]);m.unmark()
    rig.glued=true;const keep=rig.noise;const hold=m.each(()=>{rig.noise=min(rig.noise,keep)})
    await whisper(x,rig,a)
    hold();rig.noise=min(rig.noise,.3);rig.glued=false;m.v.leg=1;note(m)
  }
  if(m.v.leg<2){
    m.mark(h.at(5.9,-33.5),{r:1.1,route:false})
    await reach(-29.4,[5.5,-31.4]);m.unmark();m.v.leg=2;note(m)
    m.chat([hush('fitzy','There\'s the night lady. Wait till she\'s lookin\' at the desk.')],0,true)
  }
  m.mark(h.at(0,-2.4),{r:1.2,route:false})
  await reach(-1.9,[0,-3.9]);m.unmark();sly.off()
  m.sfx('door',{vol:.5});m.meter('wake',null);rig.glued=true
  if(!m.v.woke&&!m.tries)m.v.quiet=1
  if(m.ui?.fade)await m.hold(m.ui.fade(true,.3))
}
const note=m=>m.game.emit('story',{id:m.id,state:'leg'})

const WIDE=[
  {kind:'bar',spot:ec(447.3,89.4),yaw:-.97,w:6.8,text:'CLEARANCE 8 FT 2 IN'},
  {kind:'post',spot:ec(424,47.5),yaw:-.98,text:'ROAD|WORK'},{kind:'post',spot:ec(395.8,28.1),yaw:-.97,text:'ROAD|WORK|AGAIN'},
  {kind:'post',spot:ec(366.2,7.7),yaw:-.98,text:'STILL|ROAD|WORK'},{kind:'post',spot:ec(284.3,6.2),yaw:-2.49,text:'NO|TURNS',bg:'#f4f4ee',ink:'#c3201c',edge:'#c3201c'},
  {kind:'signal',spot:ec(229,78),yaw:-2.47,w:11.4},{kind:'post',spot:ec(190.6,105.4),yaw:-1.02,text:'DEAD|END',bg:'#f4c21f'}
]
const CLIP={bar:['That was a sign about us!','Eight foot two. Okay. So now we know.'],post:['Sign.','That one\'s on the sign.','He\'s just head-buttin\' things.','It\'s what he would\'ve wanted.'],mirror:['Sorry! Dinosaur!','That guy\'s gonna tell his insurance a dinosaur did it.','He gave me the finger. I gave him the horns.'],signal:['Is it red?','It\'s on the horn, Mack. It\'s whatever we want.']}

async function wideLoad(x){
  const {m,G}=x
  await m.hold(bones(m));props(m);await m.ride(['suv']);m.motors.paint?.('#1d4a34');dress(m)
  await m.hold(m.drive(ec(EXIT[0],EXIT[1]),EXIT[2]))
  const rig=roofHead(m),run=gauntlet(m,rig,WIDE,{onHit(kind){const l=CLIP[kind];if(kind==='signal')m.chat([hush('mack','Was that the light?'),hush('fitzy','Is it green?'),hush('mack','It\'s on the HORN, Fitz.')],0,true);else m.bark('fitzy',l,2.5)}})
  if(m.ui?.fade)m.ui.fade(false,.3)
  m.music('chase');m.chat([hush('fitzy','Go easy. It\'s strapped on with the stuff from the mattress.')],.4,true)
  await m.go(CURB,{text:GOALS[4][0],sub:GOALS[4][1],r:10,car:true,slow:5})
  m.v.signs=run.hits;m.v.light=rig.light?1:0
}

function plasterer(m,rig,n,spot){
  const p=m.here(spot),y=m.game.ground(p.x,p.z)+2.3,f=[sin(m.game.me.yaw)*.6,-cos(m.game.me.yaw)*.6]
  rig.break(n);m.props.toss('plaster',m.game.mobile?8:16,{x:p.x,y,z:p.z},{v:5,up:5,life:5,dir:f,away:.8});if(n<3)m.props.toss('horn',1,{x:p.x,y:y+.3,z:p.z},{v:5,up:6,life:7,dir:f})
}

async function customer(x){
  const {m,G}=x
  await m.hold(bones(m));props(m);await m.walk(ec(166,88));await m.motors.none?.()
  await x.set(LOT,null,0,0,{},null)
  const h=x.h,truck=m.car(['suv'],h.at(2.9,-.6),h.turn-G.here(LOT).turn-PI/2,{paint:'#1d4a34'}),pick=m.car(['pickup'],h.at(-5.4,.5),h.turn-G.here(LOT).turn+PI/2,{paint:'#8a2f20'})
  ;[truck,pick].forEach(c=>c.stop?.())
  const rig=roofHead(m,{stand:{spot:truck.spot,yaw:h.turn-G.here(LOT).turn-PI/2},light:!!m.v.light})
  const man=mack(x,1.5,-2.5,-1.3),fitz=fitzy(x,.5,-2.75,-1.15),dale=x.person('dale',-1.6,-1.9,1.5,{solid:false}),two=x.person('dale2',-3.1,-.8,1.35,{solid:false}),three=x.person('dale3',-2.7,-4.1,1.75,{solid:false})
  const base=G.ground(G.here(h.at(1,-.6)).x,G.here(h.at(1,-.6)).z),lick=()=>{dale.stopWay?.(false);dale.floor=()=>base+HOOD;dale.place(h.at(1.06,-.6),PI/2+h.turn);dale.hold('tongue');dale.play('lick');m.sfx('squeak',{vol:.35,rate:.55})},down=(u,v,yaw)=>{dale.floor=null;dale.hold('');dale.place(h.at(u,v),yaw+h.turn);dale.play('idle')}
  const hero=still([-.9,1.75,2.2],[1.6,2.3,.6],{to:[-.6,1.8,1.9],fov:44}),walkRound=()=>{dale.to(h.at(.2,.9),{speed:1.3}).then(()=>dale.to(h.at(2.6,1.5),{speed:1.3})).then(()=>dale.face(truck.spot))}
  const tongue=still([1.2,2.12,-1.75],[1.32,1.95,.6],{to:[1.25,2.1,-1.5],fov:46}),men=still([-.15,1.55,.55],[1.05,1.48,2.65],{to:[-.05,1.55,.7],fov:50})
  m.music(null);rig.hide(false)
  await x.cut({},{
    shots:{3:hero,7:men},
    before:{
      0:still([-7.2,3.1,7.2],[-.4,1.1,1.1],{to:[-5.8,2.5,6],fov:52,t:3.8}),
      3:[still([-.2,1.6,3.6],[2.7,2.5,.6],{to:[1.4,1.7,4.1],fov:54,t:3.4,act:()=>{dale.watch(truck);walkRound()}})],
      5:x.close(dale,{t:1.3,act:()=>dale.face(h.turn+PI/2)}),
      7:[{...tongue,t:3.3,act:lick},{...men,t:1.9,act:()=>{down(-.9,-1.9,PI/2);man.play('idle');fitz.watch(man)}}],
      9:[{...tongue,t:3.2,act:lick},x.close(dale,{t:.9,act:()=>down(-.9,-1.9,PI/2)})],
      12:still([-5.2,1.6,9],[5,1.4,-2],{to:[-5.2,1.6,8.7],fov:50,t:2.2}),
      16:[still([-2.7,1.55,5.6],[-3.6,1.15,2.5],{to:[-2.9,1.55,5.3],fov:46,t:2.6,act:()=>{[[dale,-3.5,-2.5],[two,-4.4,-2.6],[three,-2.6,-2.7]].forEach(([d,u,v],i)=>{d.stopWay?.(false);d.place(h.at(u,v),2.6-i*.25+h.turn);d.hold('hacksaw');d.play(i?'idle':'wave')})}}),
        still([-1.2,1.6,4.6],[-6,1.0,.4],{fov:50,t:2.8,act:()=>{[dale,two,three].forEach((d,i)=>d.to(h.at(-4.4-i*1.1,i===1?1.9:-.9),{speed:2.6}).then(()=>{d.hidden=true}));G.after(1.7,()=>{m.sfx('door',{vol:.6});m.sfx('horn',{vol:.25,rate:.7})})}})]
    },
    actions:{3:()=>dale.watch(truck),8:()=>{},11:()=>down(-.9,-1.9,PI/2),15:()=>dale.play('point'),17:()=>fitz.play('lost')}
  })
}

const HOME=[[166,89],[129,216],[140,224],[300,6],[345,0],[452,70.5]]
async function horns(x){
  const {m,G}=x
  await m.hold(bones(m));props(m);await m.ride(['suv']);m.motors.paint?.('#1d4a34');dress(m)
  const s=m.lane(ec(172,93),2.18);await m.hold(m.drive(s.spot,s.yaw))
  const rig=roofHead(m,{light:!!m.v.light}),start=m.lane(ec(192,128),-2.52),truck=m.car(['pickup'],start.spot,start.yaw,{paint:'#8a2f20'});let broke=false,gone=0,there=false
  truck.follow(HOME.slice(1).map(p=>ec(...p)),{speed:()=>{const d=m.far(truck);return broke?8:d>95?5:d>45?8.5:d>24?11:14},lat:7,legal:false}).then(ok=>{if(ok)there=true})
  if(m.ui?.fade)m.ui.fade(false,.3)
  m.music('chase');m.chat([hush('fitzy','Where\'s he goin\'? It\'s right THERE.'),hush('mack','He\'s from New Hampshire.')],.5,true)
  m.each(dt=>{
    if(m.cut.on||broke)return
    const d=m.far(truck);gone=clamp(gone+(d>170?dt/9:-dt/4),0,1);m.meter('gap',gone>.03?{label:'Dale\'s gettin\' away',value:gone,tone:'bad'}:null)
    if(gone>=1)m.fail('Dale got there first. He brought the good saw.','dale')
    if(there&&!m.bot)m.fail('Dale beat you to the museum. By a head.','dale')
  })
  const SAY=[[['fitzy','That\'s one horn!']],[['dale','That\'s a HISTORICAL OBJECT!'],['fitzy','It\'s GRAPE, Dale!']],[['mack','There goes the nose.']],[['fitzy','That\'s it! That\'s all the head we got!']]]
  await m.ram(truck,{hits:4,reach:6.4,speed:2.6,text:GOALS[6][0],sub:GOALS[6][1],onHit(n,c){rig.kick(1);m.cut.shake(.6);plasterer(m,rig,min(4,n),c);m.chat(SAY[(n-1)%4].map(l=>hush(...l)),0,true)}})
  broke=true;m.meter('gap',null);m.sfx('boom',{vol:.4,rate:1.4});m.props.toss('plaster',G.mobile?12:30,{x:G.me.x,y:G.ground(G.me.x,G.me.z)+2.3,z:G.me.z},{v:7,up:6,life:6,away:1});rig.hide(true);rig.g.visible=false
  await m.go(DOOR,{text:'Beat Dale back to the museum',sub:'His truck\'s on fire. He\'s still comin\'.',r:12,car:true})
  m.meter('gap',null)
}

async function electricity(x){
  const {m,G}=x
  await sets(m)
  const a=await x.set(INSIDE,'THEATER OF ELECTRICITY',34,44,{height:18,noDoor:true,shell:lightningTheater},[-1.6,-14.4,.9]),h=a.h
  dress(m);a.kids(-1);m.music('tension')
  const owen=x.person('owen',CAGE.x,CAGE.z,PI,{solid:false,floor:()=>a.place.y+CAGE.y}),fitz=fitzy(x,-3.1,-13.6,PI/2)
  const foes=['dale','dale2','dale3'].map((id,i)=>x.enemy(GATE.x-1.5-i*.35,GATE.z+(i-1)*1.25,id,{solid:true}))
  foes.forEach(e=>{e.permanent=true;e.tough=true;e.face(-PI/2+h.turn)});foes[2].hold('mop')
  const rile=e=>{if(!e.freed&&!e.zapped&&!e.bound){m.cast.brawl(e,{gun:false,power:4.6*m.ease,brave:.8,drop:false});e.tough=true}}
  m.chat([hush('dale','We just want the head, fellas. Show us the stairs.')],.2);foes.forEach((e,i)=>G.after(.9+i*.5,()=>rile(e)))
  G.host.guns.pick(-1);m.goal(...GOALS[7])
  let phase=0,clock=0,charge=0,run=null,wait=7,hits=0,swing=0
  const off=G.on('struck',({actor,by})=>{if(foes.includes(actor)&&by==='you'){hits++;if(run===actor)turn(actor)}});m.own({free:off})
  const turn=e=>{if(run===e){run=null;wait=6+random()*3;m.unmark();m.meter('stairs',null)}e.stopWay?.(false);e.climb=0;rile(e)}
  const up=e=>{run=e;e.climb=0;e.mind?.end?.();e.face(undefined);e.to(h.at(FOOT.x,FOOT.z),{speed:2.2,stop:.5});m.mark(e,{ring:false,route:false,icon:'target',colour:'#ff4a3d'});m.bark('fitzy',['Stairs! He\'s goin\' for the stairs!','Mack! Stairs!'],3)}
  const live=()=>foes.filter(e=>!e.zapped&&!e.bound)
  m.each(dt=>{
    if(m.cut.on||phase===9)return
    clock+=dt
    const L=live()
    if(run){
      if(run.zapped||run.bound)run=null
      else{
        const d=m.gap(run,h.at(FOOT.x,FOOT.z));if(run.body){turn(run)}
        else if(d<1.1){run.climb+=dt;m.meter('stairs',{label:'He\'s on the stairs',value:run.climb/5,tone:'bad'});if(run.climb>5&&!m.bot)m.fail('He got up the stairs. Two hundred kids met a man with a saw.','dale')}
        else if(!run.way&&d>1.6)run.to(h.at(FOOT.x,FOOT.z),{speed:2.2,stop:.5})
      }
    }else if(L.length&&(wait-=dt)<0){const far=L.filter(e=>!e.body&&e.mind).sort((p,q)=>m.far(q)-m.far(p))[0];if(far)up(far);else wait=1}
    if(!fitz.bound&&!fitz.body){
      swing-=dt;const foe=L.filter(e=>!e.body).sort((p,q)=>m.gap(p,fitz)-m.gap(q,fitz))[0]
      if(foe){const d=m.gap(foe,fitz);if(d>1.35){if(!fitz.way||swing<-1.5){swing=0;fitz.to(foe.spot,{speed:2.6,stop:1.15})}}else if(swing<=0){swing=1.15;fitz.stopWay(false);fitz.face(foe.spot);fitz.play(random()<.5?'punch':'shove');G.after(.25,()=>{if(!foe.freed&&!foe.zapped&&!foe.body){foe.hurtBy(0,(foe.x-fitz.x)*.6,(foe.z-fitz.z)*.6,{push:2,by:'fitzy'});m.sfx('punch',{vol:.4});if(run===foe&&random()<.5)turn(foe)}})}}
    }
    if(phase===0)m.meter('safety',{label:'Owen\'s safety speech',value:min(1,clock/23),tone:'gold'})
    if(phase===1){charge=min(1,charge+dt/5.2);m.meter('safety',{label:charge>=1?'Charged. Get one near the rail':'Charging',value:charge,tone:charge>=1?'good':'gold'});if(charge>=1){const e=L.find(e=>edge(e)<2.7);if(e)zap(e)}}
  })
  const edge=e=>{const [u,v]=h.room(e.body?{spot:G.there(e.body.p[0],e.body.p[2])}:e);return hypot(u-HUB.x,v-HUB.z)-HUB.r}
  function bolt(u,v){a.strike([u,1.2,v],.85);G.mods.ui?.flash?.('#fff');m.sfx('boom',{vol:.9,rate:1.5});m.sfx('glass',{vol:.3,rate:.6});m.cut.shake(.8);navigator.vibrate?.(80)}
  function zap(e){
    const [u,v]=h.room(e);charge=0;e.zapped=true;if(run===e){run=null;m.unmark();m.meter('stairs',null)}
    bolt(u,v);e.mind?.end?.();e.tough=false;const k=hypot(u-HUB.x,v-HUB.z)||1,dx=(u-HUB.x)/k,dz=(v-HUB.z)/k,c=cos(h.turn),s=sin(h.turn);e.hurtBy(9999,dx*c-dz*s,dx*s+dz*c,{push:5});smoke(m,e,7)
    a.kids(1);G.after(2.6,()=>a.kids(0));m.sfx('cheer',{vol:.7});m.chat([hush('kids','AGAIN!')],.5,true)
  }
  const shove=m.button('shove',{label:'Shove',cool:2.2,when:()=>phase<9&&live().some(e=>!e.body&&m.far(e)<1.95),run(){
    const e=live().filter(e=>!e.body).sort((p,q)=>m.far(p)-m.far(q))[0];if(!e||m.far(e)>2.2)return
    m.cast.player.punch();const dx=e.x-G.me.x,dz=e.z-G.me.z,l=hypot(dx,dz)||1;if(run===e)turn(e);e.knock(dx/l,dz/l,5.6);hits++;m.sfx('punchbig',{vol:.7})
  }})
  const speech=[hush('owen',SCRIPT[7][0][1]),hush('owen','It makes two million volts. That\'s a lot of volts.'),hush('owen','It used to split atoms. Now it does birthdays.')]
  m.chat(speech,3.2,true)
  await m.until(()=>clock>23||m.bot&&clock>2)
  phase=9;m.meter('safety',null);m.meter('stairs',null);m.unmark();run=null
  foes.forEach(e=>{e.bound=true;e.mind?.end?.();e.stopWay?.(false)});fitz.bound=true;fitz.stopWay?.(false)
  const [dale,two,three]=foes,man=mack(x,-2.5,-15.2,PI-.12),put=(e,u,v,y,act)=>{if(e.body)e.revive?.();e.place(h.at(u,v),y+h.turn);e.face(y+h.turn);e.play(act)}
  three.hold('');put(two,-2.47,-15.62,PI-.12,'headlock');man.play('choked');put(fitz,1.15,-15.4,PI+.15,'choked');put(three,1.19,-15.84,PI+.15,'headlock');put(dale,2.9,-17.3,PI+.5,'guard')
  const cage=still([6.32,2.5,22.72],[CAGE.x,2.3,23.9],{to:[6.36,2.48,22.8],fov:48}),neck=(e,o={})=>x.close(e,{range:1.35,angle:.34,...o})
  await x.cut({},{from:1,
    shots:{1:neck(man),2:cage,3:neck(fitz,{angle:-.3,range:1.25}),4:{...cage,fov:42},5:still([-.3,1.55,15.1],[-1.15,1.5,18.3],{to:[-.45,1.55,15.5],fov:38}),6:still([0,2.4,20],[0,6.7,2.6],{to:[0,2.6,19],fov:46})},
    before:{1:still([-.5,2.5,10.6],[-.3,1.3,17.5],{to:[-.5,2.3,11.3],fov:56,t:2.2}),
      5:[still([-.8,2.9,9.4],[0,3.4,24],{fov:62,t:1.7,act:()=>{bolt(-1.1,-18.6);a.kids(0);man.play('cower');fitz.play('cower');two.hidden=true;three.play('cower');dale.play('cower')}}),
        still([-.2,1.7,14.6],[-1.15,1.3,18.3],{fov:44,t:1.6,act:()=>{drop(x,'dale2');const z=x.person('dale2',-1.15,-18.35,PI,{look:{...m.cast.looks.dale2,wear:'fleeceZapped'},solid:false});z.play('drunk');smoke(m,z,11);foes[1]=z;z.zapped=z.bound=true}})]},
    actions:{1:()=>man.play('choked'),3:()=>fitz.play('choked'),5:e=>e.play('drunk'),6:()=>{a.kids(1);m.sfx('cheer',{vol:.8})}},
    tail:still([-3.4,2.2,10.8],[.2,1.2,17],{fov:54,t:1.6,act:()=>{a.kids(0);man.play('guard');fitz.play('guard')}})
  })
  if(!foes[1].zapped){drop(x,'dale2');const z=x.person('dale2',-1.15,-18.35,PI,{look:{...m.cast.looks.dale2,wear:'fleeceZapped'},solid:false});smoke(m,z,8);foes[1]=z;z.zapped=z.bound=true}
  if(!m.v.bonused&&m.v.quiet){m.v.bonused=1;x.bonus('Nobody woke up',1500)}
  drop(x,'mack');const dazed=foes[1];G.after(1,()=>{if(!dazed.freed){dazed.seat=.06;dazed.play('sit')}})
  fitz.bound=false;[dale,three].forEach((e,i)=>{e.bound=false;e.play('idle');G.after(.4+i*.4,()=>rile(e))});three.hold('mop')
  phase=1;charge=.45;wait=5;m.goal('Shove them at the machine','When it\'s charged, Owen does the rest.')
  await m.until(()=>[dale,three].every(e=>e.zapped),{kind:'brawl',list:[dale,three],hit:zap})
  phase=9;shove.off();m.meter('safety',null);m.meter('stairs',null);m.unmark();await m.wait(2.4)
}

async function realOne(x){
  const {m,G}=x
  await sets(m)
  let a=await x.set(INSIDE,'THEATER OF ELECTRICITY',34,44,{height:18,noDoor:true,shell:lightningTheater},[-1.6,-12.4,0])
  a.house(1);a.kids(0);m.music(null)
  const zapped=id=>({look:{...m.cast.looks[id],wear:'fleeceZapped'},solid:false}),owen=x.person('owen',CAGE.x,CAGE.z,PI/2+.5,{solid:false,floor:()=>a.place.y+CAGE.y})
  let denise=x.person('denise',13.6,-15.5,-PI/2,{solid:false}),man=mack(x,3.1,-15.2,PI/2),fitz=fitzy(x,2.1,-16.3,PI/2),dale=x.person('dale',-.7,-17.9,PI/2+.35,zapped('dale')),two=x.person('dale2',-2.6,-17.6,2,zapped('dale2')),three=x.person('dale3',-3.9,-16.4,1.7,zapped('dale3'))
  for(const d of [dale,two,three]){onFloor(d);smoke(m,d,9)}
  const cage=(o={})=>still([8.4,2.5,21.5],[CAGE.x,2.38,23.9],{to:[8.3,2.5,21.7],fov:36,...o})
  await x.cut({},{end:6,
    shots:{0:x.close(denise,{range:1.7,angle:.3}),2:cage(),3:still([1.5,1.0,16.6],[-.7,.82,17.9],{to:[1.3,1.0,16.7],fov:42}),5:still([1.2,.95,16.8],[-.7,.84,17.9],{to:[1.0,.95,16.9],fov:36})},
    before:{0:still([-3.5,2.3,11.2],[9,1.3,16.5],{to:[-2.6,2.2,11.6],fov:56,t:3,act:()=>{m.sfx('door',{vol:.6});[man,fitz].forEach(k=>k.play('hands'))}}),
      1:[x.close(man,{t:1.1}),cage({t:2.1,act:()=>owen.play('wave')})],
      3:[still([11.2,1.5,15.2],[3.1,1.4,15.2],{fov:34,t:1.6,act:()=>{man.play('idle');fitz.play('idle')}}),x.close(fitz,{t:1.3,range:1.2}),still([2.0,1.3,15.9],[-.7,.95,17.9],{fov:40,t:1.9})]},
    tail:x.close(denise,{t:2.1,range:1.5,angle:-.25,act:()=>denise.play('shrug')})
  })
  if(m.ui?.fade)await m.hold(m.ui.fade(true,.35))
  x.reset();m.v.woke=m.v.woke||0
  a=await hall(x,false,[6.4,-34.6,-1]);const h=a.h,spot=h.at(-.3,-38.8)
  dale=x.person('dale',4.5,-35.4,-.95,zapped('dale'));owen.freed||m.free(owen);const boy=x.person('owen',3.6,-36.2,-.75,{solid:false});fitz=fitzy(x,7.1,-33.9,-.9);man=mack(x,7.9,-34.9,-.9)
  ;[dale,boy].forEach(k=>{k.face(spot);k.watch({...spot,y:0})});dale.play('idle');const behind=still([7.3,1.5,33],[.9,1.9,37.8],{to:[6.7,1.5,33.5],fov:52}),pair=(o={})=>still([2.3,1.6,37.6],[4.1,1.18,35.7],{to:[2.4,1.58,37.5],fov:54,...o})
  await m.scene({spot:h.at(0,0),yaw:h.turn},[still([6.1,1.3,32.4],[.2,1.9,38.4],{to:[5.5,1.3,33.1],fov:54,t:3.6,act:()=>m.ui?.fade?.(false,.5)})],{face:h.turn})
  await x.cut({},{from:6,
    shots:{6:pair(),7:pair({fov:48}),8:still([5.4,1.5,35.6],[7.4,1.5,34.2],{fov:42}),9:pair({fov:42,look:[4.3,1.42,35.6]})},
    before:{8:[behind,still([5.3,1.5,35.7],[7.5,1.5,34.3],{fov:42,t:1.9,act:()=>{fitz.face(dale.spot);fitz.watch(man)}})]},
    actions:{6:()=>boy.play('point'),7:()=>dale.play('idle'),8:()=>fitz.play('talk'),9:()=>dale.play('idle')},
    tail:still([6.9,1.4,32.8],[.4,2.1,38.6],{to:[8.2,1.7,31.4],fov:52,t:4.6})
  })
}

export const jurassic={...mission({
  id:'jurassic',title:'Jurassic Parked',by:'fitzy',pitch:'Fitzy sold a dinosaur online. It\'s not his dinosaur.',pay:2000,hard:1,clean:[14,30],moral:'He took the canoe.',dialogue:SCRIPT,goals:GOALS
},RING,'night',[button,fossils,floor,lightsOut,wideLoad,customer,horns,electricity,realOne]),side:true,par:[660,960],take:(m,first,pay)=>max(first?2500:0,pay*1.25)+(first?1:.25)*(m.v.bonus||0)}
