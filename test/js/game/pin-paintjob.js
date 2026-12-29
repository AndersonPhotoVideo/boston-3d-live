import {mission,site} from './act-story.js'
import {stealth} from './act-stealth.js'
function gallery(x,dark=false){return x.set('museum','MUSEUM OF FINE ARTS    /    BOSTON',15,28,{height:6.35,wall:dark?0x321c26:0xc6bca6,trim:0x544438,floor:dark?0x27262c:0xa08662,glow:dark?'+#b71c13':'+#ffebd5',build(a){
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const z=-5-i*4.5
    a.solid(4*s,z,1.68,1.54,1.05,0xb5ae99)
    x.fx.breakable(a.shape(s*4,1.8,z,.94,1.49,.67,0xe5e0ce,'ball'),'statue')
    a.shape(s*4,2.64,z,.49,.6,.53,0xd8d6c6,'ball')
    a.shape(7.2*s,2.44,z,.31,2.6,3,0xb69a5b)
    a.shape(7*s,2.44,z,.16,2.3,2.7,[0x693528,0x315568,0x344231][i%3])
  }
  a.solid(0,-24,1.3,1.3,1.14,0xe0ded6)
  for(let i=0;i<18;i++)a.shape(.31*Math.sin(i*.349),1.49,-24+.31*Math.cos(i*.349),.034,.64,.034,0xd9b266,'round')
  a.sign('ON LOAN',0,.83,-23.31,.81,.29)
}})}
const script={"id":"paintjob","title":"Paint Job","by":"prof","pay":50000,"after":["staywithme"],"pitch":"Brock is showing off Nana's trophy at a museum party. The Sox trophy, on a plinth, with a card that says \"On loan\".","dialogue":[[["prof","I have calculated everything.","with a floor plan"],
["fitzy","I love your calculations. I love your little tie.","face down, dreamy"],
["prof","Thank you, Fitzy.","touched"],
["mack","How do the lasers go off?","to Prof"],
["prof","I shall turn off the museum's power.","serene"],
["fitzy","I'm gonna be so helpful.","whispering to the pillow"]],
[["guest1","It's so brave.","to a radiator"],
["guest2","That's the radiator, Margaret.","correcting her"],
["pin1","I look like a fuckin' penguin's lawyer.","tugging his collar"],
["fitzy","Get me a shrimp.","in your ear"],
["mack","I can't bring you a shrimp.","whispering"],
["fitzy","You could describe one.","in your ear, sad"]],
[["fitzy","Which one's the trophy?","in your ear"],
["mack","The one without a dick.","whispering among the statues"],
["fitzy","That doesn't narrow it down. They broke a lot of 'em off.","long pause"],
["guard2","Fourteen years I've guarded a bowl of fruit. Shoot me or buy me a beer.","alone on a stool"]],
[["prof","I have turned off the museum's power.","in the earpiece, content"],
["mack","The whole city's dark.","slowly"],
["prof","I am very thorough.","after consideration"],
["fitzy","Mack? Everything's beepin'. Why's everything beepin'?","in your ear, frightened"],
["prof","The hospital has a generator. I checked. I checked twice.","quickly"]],
[["pin1","I GOT him! I got... that's marble. That's marble.","shooting a statue"],
["guard2","Not the pears!","ducking, to his fruit"]],
[["mack","Brock Vanderbronx, plus one.","reading"],
["dot","Who's the plus one?","on the phone"],
["mack","It just says \"K.\"","turning the page"],
["fitzy","Kevin came to see me today. He brought me grapes. He kept sayin' sorry. I said for what?","in your ear, happy, half asleep"]]],"goals":[null,["Find the trophy","Blend in. Hold a glass."],
["Cross the gallery","Don't touch anything old"],null,["Take the trophy and get out","They can't see either"],null]}

export default mission(script,"museum","night",[
async x=>{
    const a=await x.set('hospital','ROOM 13',8,9,{wall:0xd5dfde,trim:0x4c8589})
    a.shape(0,.39,-4,1.44,.78,2.3,0xe3ecf2)
    await x.cut({fitzy:[0,-4,Math.PI],mack:[1,-3,-1],prof:[-1,-3,1]},{actions:{1:f=>f.play('lean'),5:f=>f.play('lean')}})
  },
  async x=>{
    await gallery(x)
    x.objective()
    const sky=await x.choice('After hours',['Through the kitchen','Down from the skylight'])
    if(sky)await x.move.climb(x.h.at(1,-5))
    for(let i=0;i<10;i++)x.person('guest'+i,(i%2?1:-1)*2.24,-4-4*Math.floor(i/2),i%2?-1.5:1.5,{play:'talk',solid:false})
    x.m.cast.player.hold='drink'
    for(let i=0;i<3;i++){await x.use(1,-5-i*7,'Listen');await x.say(i*2,i*2+2)}
  },
  async x=>{
    const a=await gallery(x)
    x.objective();x.chat()
    const guards=stealth(x,[[[-2,-12],[1,-19]],[[2,-20],[-1,-23]]],{bonus:0})
    const beams=Array.from({length:4},(_,i)=>a.shape(0,.8,-7-4*i,13,.027,.027,'+#ff1712'))
    let hit=false
    x.m.each(()=>{
      beams.forEach((p,i)=>{
        p.position.y=1.46+Math.sin(x.G.time*1.8+i*2)*1.18
        if(p.position.y<1.68&&Math.abs(x.h.mine()[1]-p.position.z)<.22){hit=true;x.m.ui.flash('#a92521')}
      })
    })
    const g=x.person('cop',2,-5,Math.PI,{play:'sit'})
    const beer=x.m.button('beer',{label:'Buy him a beer',when:()=>x.m.far(g)<2,run:()=>{if(x.G.spend(20,'Beer')){beer.off();g.play('drink');g.watch(null)}}})
    await x.go(0,-24);await guards.finish()
    if(hit)x.m.v.quiet=false
  },
  async x=>{
    const a=await gallery(x)
    const skyline=Array.from({length:17},(_,i)=>a.shape(i*.6-4.8,1.56,-18,.55,1.26+(i*3%7)*.34,.45,'+#d0b276'))
    const k=x.person('mack',0,-14,0)
    await x.cut({},{shots:{1:x.m.S.still([1,1.75,12],[0,1.6,18])},before:{1:x.m.S.move([-1,1.75,13],[1,1.82,13],[0,1.9,18],{t:4,act:()=>{
      let t=0;const off=x.m.each(dt=>{t+=dt;skyline.forEach((p,i)=>p.visible=t<i*.21);if(t>3.6)off()})
    }})},actions:{0:()=>k.play('phone')}})
  },
  async x=>{
    const a=await gallery(x,true)
    x.objective()
    const guards=stealth(x,[[[-1,-12],[1,-6]],[[2,-18],[-3,-23]]],{range:4,bonus:0})
    await x.use(0,-23,'Take trophy')
    const clean=x.m.v.quiet
    await x.go(0,-3)
    if(guards.loud||!clean)x.chat()
    await guards.finish()
    if(clean&&x.m.v.quiet)x.bonus('On loan',10000)
  },
  async x=>{
    const a=await x.set('museum')
    const k=x.person('mack',0,-3,Math.PI)
    a.sign('VANDERBRONX   +   K.',0,1.24,-2.55,.48,.24,'#ecdcb6','#201719')
    await x.cut({},{slow:true,before:{3:x.m.S.still([0,1.27,1.92],[0,1.24,2.55],{t:4.8})},tail:x.m.S.close(k,{t:5,d:1.28,act:()=>k.play('idle')})})
  }
])
