import {mission,site} from './act-story.js'
import {charge} from './act-props.js'
function shed(x,boat=false){return x.set('pier',boat?'ENGINE ROOM':'BOSTON FISH PIER   /   AUCTION',boat?10:18,25,{wall:0x789297,trim:0x263b47,floor:0x535f5c,glow:'+#c2efef',build(a){
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const b=s*(boat?3.68:5.6),z=-4-4*i
    a.solid(b,z,2,2.3,1,0x775436)
    for(let j=0;j<4;j++)a.shape(b,1.1,z-.72+j*.43,1.65,.18,.34,j%2?0xa63a21:0xdce5e6,'ball')
    x.fx.breakable(a.shape(b,1.5,z,2,.44,2.3,0x7a6148),'crate')
  }
}})}
const script={"id":"claworder","title":"Claw and Order","by":"fitzy","pay":60000,"after":["merge"],"pitch":"blow up the guns before they reach the street.","dialogue":[[["mack","Why am I the lobster?","muffled"],
["fitzy","'Cause I'm claustrophobic.","first grin in days"],
["mack","Since when?","muffled"],
["fitzy","Since I saw the suit.","zipping"],
["gus","Fish Pier mascot. Every Sunday. Nobody looks at him. It's embarrassin' for everybody.","lighting a cigarette"]],
[["guard2","Why's the lobster wearin' work boots?","squinting"],
["mack","Union.","muffled"],
["guard2","Good for him.","nods slowly"],
["guard3","Can I get a picture? It's for my kid.","posing"],
["guard2","You don't have a kid.","whispering"],
["guard3","Take the picture, Dennis.","whispering back"]],
[["fitzy","You done? I'm in a barrel. There's another guy in here.","on the radio"]],
[["pin1","THE LOBSTER'S GOT A GUN!","screaming"]],
[["fitzy","It's rainin' lobster.","looking up, holy wonder"],
["fitzy","That's thirty-eight bucks a pound! GET THE FUCKIN' BUCKET!","screaming with joy"],
["fitzy","Mike would've loved this.","out of breath, looking at the sky"],
["mack","He'd have held the bucket.","sitting down beside him"],
["gus","Oh, kids. That wasn't New York's boat.","from behind a door, barely a breath"]]],"goals":[null,["Get to the boat","You're the mascot. Act like it."],
["Put this on the fuel tank","Claws off for this bit"],null,null]}

export default mission(script,"pier","night",[
async x=>{
    const a=await x.set('pier')
    x.person('mack',0,-3,Math.PI,{look:x.m.cast.looks.mascot})
    await x.cut({fitzy:[.43,-3.8,2.76],gus:[1.46,-2,-1.41]},{actions:{3:a=>a.play('push'),4:a=>a.play('puff')}})
  },
  async x=>{
    const a=await shed(x)
    x.m.costume(x.m.cast.looks.mascot,{show:0})
    x.objective();x.chat()
    x.friend(-1,-2,{gun:false})
    const guards=[x.person('guard2',2,-8),x.person('guard3',-2,-16)]
    let wave=0,watched=0,seen=false
    const b=x.m.button('wave',{label:'Wave',also:true,key:'Q',cool:1,run(){wave+=.56;x.m.cast.player.hold='hands';x.m.sfx('tick')}})
    const off=x.m.each(dt=>{
      wave=Math.max(0,wave-dt*.2)
      const g=guards.find(g=>x.m.far(g)<4)
      if(g){g.face('you');watched+=dt*(wave<.1?1:-1);if(watched>3||wave>1)seen=true}
      if(wave<.28)x.m.cast.player.hold=null
      x.m.meter('wave',{label:'Wave',value:Math.min(1,wave),tone:g?'warn':'good'})
    })
    for(const s of [-1,1]){
      const z=s<0?-9:-19
      await x.work(s*3,z,'Plant charge',2.4);charge(x,s*3,'charge',z)
    }
    off();b.off();x.m.v.quiet=!seen
  },
  async x=>{
    const a=await shed(x,true)
    x.objective();x.chat()
    x.person('sleeper',-1,-11,1.3,{play:'sit'})
    a.sign('13',-.75,1.24,-10.81,.24,.18,'#c59f82','#36271e')
    a.shape(0,.95,-19,2.72,1.9,2.72,0x822b20,'round')
    await x.go(-1,-9)
    await x.m.scene(x.h.at(0,0),[x.m.S.move([.4,1.5,9],[-.14,1.24,10],[-.75,1.24,10.8],{t:2.5})],{face:x.h.turn})
    await x.work(0,-17,'Rig fuel tank',3)
    charge(x,0,'charge',-17.6)
    if(x.m.v.quiet)x.bonus('Nobody noticed',12000)
  },
  async x=>{
    await shed(x)
    x.friend()
    if(x.m.v.quiet){x.m.goal('Walk off the pier');x.m.cast.player.hold='hands';await x.go(0,-22)}
    else{x.m.costume(null);x.chat();x.m.goal('Clear the auction');await x.fight([[2,-6],[-3,-10],[1,-15],[4,-18],[-2,-20]])}
    x.m.costume(null)
  },
  async x=>{
    const a=await x.set('pier'),{m}=x
    const f=x.person('fitzy',0,-3,Math.PI),k=x.person('mack',1,-2,-.7)
    const boat=a.cluster(0,0,-14)
    a.shape(0,1,0,5,2,9,0x273e52,'box',boat);a.shape(0,2.8,1,3,2,3,0xe8e4dc,'box',boat)
    const catchOfDay=Array.from({length:24},(_,i)=>{
      const p=a.cluster(Math.sin(i*3.6)*4,16+i%8,Math.cos(i*3.6)*3-3)
      a.shape(0,0,0,.24,.18,.57,0xc82f19,'ball',p)
      for(const s of [-1,1])a.shape(s*.19,0,-.23,.17,.13,.27,0xe14722,'ball',p)
      return p
    })
    const lights=Array.from({length:26},(_,i)=>{const p=a.shape((i>>1)*2.5+(i%2)*1.5-15,.84,-10,.44,.32,.21,'+#fff5bf');p.visible=false;return p})
    await x.cut({gus:[-1.7,-4,2.28]},{before:{
      0:m.S.move([0,1.4,4],[0,2,6],[0,3,14],{t:3.3,act:()=>{
        m.sfx('boom');let t=0
        const off=m.each(dt=>{t+=dt;boat.position.y=10*t;boat.rotation.z=t;for(const [i,p] of catchOfDay.entries()){p.position.y=Math.max(.13,16+i%8-2*t*t);if(p.position.y>.2)p.rotation.x=t*5}if(t>4)off()})
      }}),
      2:m.S.two(f,k,{t:3,act:()=>{f.play('sit');k.play('sit')}}),
      4:m.S.still([1,1.2,0],[0,1,8],{t:5.7,act:()=>{let i=0;const off=m.each(()=>{if(i===26)off();else lights[i++].visible=true})}})
    },actions:{1:a=>a.play('cheer'),2:a=>a.play('sit'),3:a=>a.play('sit')}})
  }
])
