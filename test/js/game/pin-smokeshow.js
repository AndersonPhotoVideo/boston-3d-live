import {warehouse,rooftop} from './set-stores.js'
import {mission,site} from './act-story.js'
import {money} from './act-props.js'
import {stealth} from './act-stealth.js'
function grow(x,n){return x.set('stores','HOOSAC    /    LEVEL '+n,17,25,{wall:0x72382d,floor:0x4a4642,glow:'+#e777ff',noDoor:true,shell:(m,a)=>warehouse(m,a,n),build(a){
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const z=-4.4-j*5.6
      if(!x.G.city.one)a.shape(8.37*side,2.61,z,.14,2.87,3.61,'+#977b94')
      for(let p=-2;p<=2;p++)a.shape(8.21*side,2.61,z+p*.79,.17,3,.065,0x271c29)
      for(const y of [1.28,2.23,3.14,4])a.shape(8.17*side,y,z,.19,.072,3.56,0x271c29)
      if(!x.G.city.one)a.shape(7.97*side,2.51,z,.24,1.49,1.49,0x26272b)
      const rotor=a.cluster(7.79*side,2.5,z)
      for(let k=0;k<3;k++)a.shape(0,0,0,.09,.174,1.38,0x978e8e,'box',rotor).rotation.x=k*1.047
      x.m.own({free:x.m.each(dt=>rotor.rotation.x+=dt*4)})
    }
    for(const u of [2.71,5.24]){
      a.shape(side*u,3.72,-13,.084,.093,24,0xa5998c)
      for(const z of [-8,-14,-20])a.shape(side*u,3.13,z,.035,1.21,.042,0x2c232e)
    }
    a.sign('WATER    /    PULL',side*7.5,1.74,-12,2.7,.51,'#ba341f','#ffffff',-side*Math.PI/2)
    for(let j=0;j<10;j++)a.shape(side*7.43,.79+Math.cos(j*.63)*.57,-12+Math.sin(j*.63)*.57,.12,.21,.42,0xca7122).rotation.x=-j*.63
  }
  for(const s of [-1,1])for(const z of [-8,-14,-20]){
    const bed=a.solid(s*4,z,2.35,3.6,.75,0x293c31)
    if(x.G.city.one)bed.visible=false
    if(!x.G.city.one)for(let i=0;i<8;i++){
      const u=s*4+(i%2-.5),v=z+Math.floor(i/2)*.85-1.2
      a.shape(u,1.27,v,.055,1.1,.055,0x688639)
      for(let j=0;j<7;j++){
        const t=j*2.4,r=.35-.026*j
        const leaf=a.shape(u+r*.59*Math.cos(t),1.21+.109*j,v+r*.59*Math.sin(t),r*2,.104,r*.61,j%2?0x759545:0x416133,'ball')
        leaf.rotation.order='YXZ';leaf.rotation.y=-t;leaf.rotation.z=.51
      }
    }
    if(!x.G.city.one)a.shape(s*4,2.56,z,2,.13,3.3,'+#bc68ef')
  }
  a.batch()
  for(const s of [-1,1])for(const z of [-8,-14,-20]){
    x.fx.breakable(a.shape(s*6.4,.64,z,.88,1.28,.88,0x9a2924,'round'),'drum')
  }
}})}
const script={"id":"smokeshow","title":"Smoke Show","by":"barb","pay":25000,"after":["justdocrime","gardener"],"pitch":"the boxes went into a warehouse full of the worst weed in New England, and Barb takes that personally.","dialogue":[[["barb","Honey, I paid sixty dollars for this. My landscaper takes it away for forty.","offended"],
["fitzy","You got a landscaper?","sniffing"],
["barb","You're lookin' at her. Get Dot's money. If that shit catches, don't breathe.","firm"],
["mack","For how long?","reasonable"],
["barb","Do your best.","pats cheek"]],
[["pin1","I still owe thirty grand for business school.","watering, bored"],
["pin2","Hey. You're in charge of water.","sympathetic"]],
[["fitzy","I'm not high.","suspicious"],
["fitzy","I'm just really proud of my hands. Hey, buddy, look at these.","a beat later"],
["pin3","Time out. Did you just call me buddy?","from cover"],
["fitzy","Yeah. Why?","lowering the gun"],
["pin3","That's my dog's name. Jesus Christ, I was doin' good till you said that.","weeping"],
["fitzy","Who's shootin' at us?","shouting over the fire"],
["pin2","I think it's me! I'm so sorry!","shouting back"]],
[["fitzy","Salt. And. Vinegar.","slowly, holding up the bag"],
["pin1","My brother's downstairs. Can we save him a few?","voice breaking"]],
[],[["neighbour1","Is it snowin' up?","dreamy"],
["cop","You know what? I see you here every day. I don't even know your name.","to the meter"],
["dot","Did you get my book?","on the phone"],
["mack","We got a page. It's a deposit slip. Charlestown Savings.","carefully"],
["dot","They put MY money in a BANK?","silence, then"],
["fitzy","She's so loud. She's so loud and I love her.","staring at his own hand"]]],"goals":[null,["Get inside","Four floors. Money's at the top."],
["Fight your way up","Hold your breath"],
["Talk or shoot","Everybody's starving"],
["Get out with the ledger pages","The floor's goin'"],null]}

export default mission(script,"stores","sunset",[
async x=>{
    const road=x.m.road(site(x.m,'stores'))
    const a=await x.set({...road.spot,yaw:road.yaw})
    const barb=x.person('barb',0,-2,Math.PI,{look:{fig:'f4',wear:'plain',hair:0x98907c,top:0x713d53}})
    a.shape(0,.985,-1.2,.48,.013,.42,0xefe4d4,'round')
    a.shape(0,1.04,-1.2,.154,.095,.12,0x777936,'ball')
    for(let j=0;j<15;j++)a.shape(Math.cos(j*.419)*.115,1.16,-1.2+Math.sin(j*.419)*.115,.058,.023,.058,0xb69852,'round')
    await x.cut({barb:[0,-2,Math.PI],fitzy:[1,-1,-1.2],mack:[-.9,-1,1]},{
      before:{0:x.m.S.still([.08,1.7,1.15],[0,1.04,1.2],{free:true,t:1.35}),4:x.close(barb,{range:1.05,t:1.3})},
      actions:{2:a=>a.play('point')},tail:x.m.S.move([-2.23,1.38,.31],[-2.61,1.82,1.54],[-.15,1.39,1.72],{t:1.52,free:true})})
  },
  async x=>{
    const a=await grow(x,1);x.objective();x.friend();x.chat()
    const lamp=x.fx.breakable(a.shape(0,3,-17,2,.23,1,'+#da4cff'),'lamp')
    const quiet=await x.choice('Loading dock',['Climb quietly','Take the lift'])
    if(!quiet){
      const guards=stealth(x,[[[-3,-10],[1,-19]],[[2,-18],[3,-6]]])
      await x.work(-1,-21,'Climb ladder');await guards.finish()
    }else{await x.use(3,-5,'Freight lift');await x.fight([[1,-10],[4,-14]])}
    lamp.hit();x.m.sfx('boom')
  },
  async x=>{
    await grow(x,2);x.chat(0,2);x.friend()
    let smoke=0,wet=0
    const fog=x.G.scene.fog
    for(const level of [2,3]){
    if(level===3){
      x.reset()
      await grow(x,3)
      x.friend();x.chat(2)
    }
    x.G.scene.fog=new x.G.T.FogExp2(0xa869ac,.024)
    x.m.own({free(){x.G.scene.fog=fog}})
    const mist=x.art.shape(0,.045,-13,16,.026,24,0x615777)
    mist.visible=false
    x.m.button('hose',{label:'Open hose',when:()=>Math.abs(x.h.mine()[0])>5,run:()=>{wet=6;x.m.sfx('splash')}})
    const off=x.m.each(dt=>{
      mist.visible=wet>0
      wet-=dt;smoke=Math.max(0,Math.min(1,smoke+dt*(wet>0||Math.abs(x.h.mine()[0])>5?-.29:.049)))
      x.G.state.yaw+=Math.sin(x.G.time*3)*smoke*dt*.1
      x.G.scene.fog.density=.014+.071*smoke
      x.m.meter('smoke',{label:'Smoke',value:smoke})
    })
    x.m.own({free:off})
    await x.fight(level===2?[[-2,-7],[1,-12],[6,-16]]:[[2,-8],[-6,-11],[1,-15],[6,-22]],1,{after(live,t){
      if(smoke<.37)return
      for(const a of live)if(!a.dazed&&t>3){
        a.dazed=true;a.play('shrug');a.to(x.h.at(0,-14),{speed:.8})
      }
    }})
    await x.use(0,-22,'Up to '+(level+1))
    }
    x.m.v.clear=smoke<1
  },
  async x=>{
    const a=await grow(x,4);x.objective()
    const f=x.person('fitzy',-.9,-7,.17)
    a.solid(0,-10,5.8,1.25,.84,0x453326)
    for(let i=0;i<8;i++)money(a,-2.3+i*.64,-10).position.y+=.86
    const bag=a.sign('SALT  &  VINEGAR',-.89,1.27,-7.37,.52,.41,'#3688b7','#fff',Math.PI);bag.visible=false
    const foil=a.shape(-.89,1.28,-7.31,.55,.72,.104,0x247a9e)
    foil.visible=false
    const foes=x.wave([[-3,-12],[-2,-13],[-1,-12],[1,-12],[2,-13],[3,-12]])
    for(const p of foes)p.play('aim')
    await x.go(0,-7)
    if(await x.choice('Everybody’s starving',['Offer them the chips','Open fire']))await x.fight()
    else{
      await x.cut({},{before:{0:x.m.S.move([-.86,1.24,8.22],[-.85,1.38,8.01],[-.89,1.27,7.37],{free:true,t:1.38,act:()=>{foil.visible=bag.visible=true;f.play('push')}}),1:x.close(foes[0],{range:1,t:1.25})},actions:{1:()=>foes.forEach(p=>p.hold(''))}})
      for(const p of foes){p.play('sit');p.face(f.spot)}x.bonus('Salt and vinegar',5000);await x.m.wait(2)}
  },
  async x=>{
    const a=await x.set('stores','HOOSAC STORES',14,26,{open:true,noDoor:true,shell:rooftop,wall:0x48312d,height:2})
    x.objective();x.friend()
    const bag=money(a,1,-6),sign=a.sign('PINSTRIPES',0,1.65,-22,8,3,'#223354')
    await x.use(1,-6,'Take the case');bag.visible=false;x.move.carry()
    x.m.clock(18,'Roof collapse','Too much smoke.')
    for(const z of [-10,-14,-19]){
      await x.go(0,z);x.fx.blast(new x.G.T.Vector3(...a.group.localToWorld(new x.G.T.Vector3(2,.5,z+4)).toArray()),3)
    }
    await x.animate(1,k=>{sign.rotation.x=-k*1.57;sign.position.y=1.65-1.6*k})
    await x.go(0,-23)
    const runner=x.person('mack',0,-23,0,{hold:'bag'})
    await x.m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[
      x.m.S.move([1.76,1.6,25.67],[1.26,.64,25.81],[0,1,22],{free:true,t:2,act:()=>{
        runner.to(x.h.at(.44,-25),{speed:3.6})
        for(const s of [-3,0,3])x.fx.blast(a.group.localToWorld(new x.G.T.Vector3(s,1,-16)),5)
      }})
    ])
    if(x.m.v.clear)x.bonus('Fresh air')
  },
  async x=>{
    const road=x.m.road(site(x.m,'stores'))
    const a=await x.set({...road.spot,yaw:road.yaw})
    a.shape(0,.63,-2,.105,1.26,.105,0x434848,'round')
    a.shape(0,1.38,-2,.34,.45,.23,0x627378,'ball')
    a.shape(0,1.44,-1.897,.217,.112,.04,'+#5fdea8')
    for(let j=0;j<7;j++)x.person('porch'+j,j-3,-5.4-.21*(j%2),3.06,{play:j%2?'cheer':'sit',solid:false})
    const cop=x.person('cop',.42,-2,-1.6)
    const mack=x.person('mack',-.83,-.83,1.18)
    await x.cut({neighbour1:[-2,-2,2.4],cop:[.43,-2,-1.6],mack:[-.6,-1,1.2],fitzy:[1.8,-.6,-1.1]},{before:{1:x.m.S.still([1.06,1.47,.82],[.2,1.37,2],{t:1.6,free:true,act:()=>cop.play('push')}),4:x.close(mack,{t:2,range:1})},shots:{1:x.close(cop,{angle:1.05,range:1.25}),2:x.close(mack,{angle:-.22,range:1.36}),4:x.close(mack,{range:1.12})},actions:{1:a=>a.play('hamper'),2:()=>mack.play('phone'),4:()=>mack.play('idle')}})
  }
])
