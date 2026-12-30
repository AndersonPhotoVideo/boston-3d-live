import {jail} from './set-jail.js'
import {mission,site} from './act-story.js'
import {vehicle,charge} from './act-props.js'
import {stealth} from './act-stealth.js'
const oranges={fig:'m4',wear:'plain',top:0xce6431,low:0xb8502a}
function supper(a,b,z,y){
  const tray=a.cluster(b,y,z)
  a.shape(0,0,0,.58,.04,.4,0xadb0a9,'box',tray)
  for(let i=0;i<2;i++){
    a.shape(-.086,.052,i*.135-.072,.31,.06,.134,0xa92913,'ball',tray)
    a.shape(-.086,.085,i*.135-.072,.266,.027,.109,0xf1c771,'ball',tray)
  }
  a.shape(.18,.073,0,.111,.086,.29,0xe9b253,'ball',tray)
  return tray
}
function block(x,label){return x.set('jail','NASHUA STREET   /   '+label,16,26,{wall:0xbcb8a2,height:label==='BLOCK C'?7:4.1,floor:0x51585e,trim:0x394f54,glow:'+#dae8ed',noDoor:true,shell:(m,a)=>jail(m,a,label),build(a){
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const z=-4-i*4.5
    if(label==='BLOCK C'){
      if(x.G.city.one)continue
      for(const y of [.41,3.53]){
        a.shape(7.3*s,y,z-.98,1.09,.21,2.32,0x58645c)
        a.shape(7.3*s,y+.2,z-1.72,.73,.19,.42,0xded9c6)
        a.shape(7.82*s,y+1.2,z-1,.09,.75,1.32,'+#acbccb')
      }
      a.shape(6.4*s,3.07,z-1,3.06,.2,4.5,0x8f958c)
      a.shape(5*s,4.01,z-1,.082,.09,4.5,0xaaa99d)
      for(let j=0;j<14;j++){
        a.shape(5*s,3.53,z+.98-j*.32,.046,.96,.047,0x87867f)
        a.shape(6*s,4.92,z+.98-j*.32,.062,3.51,.06,0x9e9f9b)
      }
      a.sign('C '+(s===1?10+i:20+i),5.89*s,2.81,z-1,.71,.24,'#1c434d','#ffffff',-s*1.57)
      for(let j=0;j<10;j++)a.shape(6*s,1.7,z-j*.32,.07,3.4,.07,0x1d2f31)
      a.shape(6*s,3.4,z-1.5,.2,.32,3.6,0x222729)
    }else if(label!=='IDENTIFICATION'){
      a.solid(5.5*s,z,2.5,2,1.24,0x949b9e)
      for(let j=0;j<3;j++){
        a.shape(s*(5.63+j*.19),2.77,z,.092,3.15,.09,j===1?0x873c28:0x838687)
        a.shape(s*(5.63+j*.19),3.63,z,.093,.093,4.55,0x68716d)
      }
      if(label==='KITCHEN')supper(a,s*4.77,z,1.27)
      if(label==='LAUNDRY'&&!x.G.city.one)a.shape(4.17*s,.65,z,.92,.24,.92,0x223242,'round').rotation.z=1.57
    }
  }
  if(label==='IDENTIFICATION'){
    a.shape(0,1.77,-8.67,11,3.56,.18,0xcfc9ad)
    for(let i=0;i<15;i++)a.shape(0,.24+i*.18,-8.55,10.78,.016,.01,0x4b574f)
    for(const s of [-1,1])a.shape(5*s,1.64,-6,.18,3.32,.17,0x161618)
    a.shape(0,.43,-6,10,.86,.24,0x242526)
  }
  a.batch()
}})}
const script={"id":"bail","title":"Bail Is for Quitters","by":"dot","pay":40000,"after":["savings"],"pitch":"Fitzy got arrested because he liked being treated like an old lady. Brock has a man inside who's going to kill him after supper.","dialogue":[[["cop","Take your time. We got all six here till you pick one.","weary"],
["teller2","It was four old ladies, officer. Three of 'em had beards.","long look"],
["dot","Put me down for it. I got a sauce on.","in the lineup, through the glass"],
["cop","Mrs. D. We talked about this. Number four can go.","reading"],
["dot","He wouldn't take my face off. They kept givin' him a seat.","buttoning her coat"],
["mack","When's his hearing?","rubbing eyes"],
["dot","Rita's boy works the kitchen. They told him don't make Fitzy a breakfast.","stops walking"]],
[["guard2","You the new guy?","blocking the hall"],
["mack","I'm the old guy.","mop"],
["guard2","Right. Right! How's your knee?","thinks"],
["guard3","I'm tellin' you, a boat is just a hole you put your marriage in.","to nobody"]],
[["fitzy","See, this one, I'd go back to the wake and ask who made it.","magnanimous"],
["mack","Fitzy.","at the bars"],
["fitzy","MACK! Everybody, this is Mack! This is who I was tellin' you about!","overjoyed"],
["inmate1","With the ZAMBONI?","star-struck"],
["mack","They're gonna kill you tonight. We gotta go.","low"],
["fitzy","Can we do this Thursday? Tonight's chicken parm.","torn"],
["spoon","Brock said make sure you ate first.","soft"]],
[["inmate1","NOBODY touches the KING!","swinging a pie"],
["fitzy","Left! His other left! Watch the pie!","on the throne, directing"],
["inmate2","He does our TAXES!","holding the spoon guy down"]],
[["prof","I calculated for one wall. I have sent enough for one wall and a feeling.","in the earpiece"],
["fitzy","Wait. WAIT. The parm!","grabbing a tray"],
["inmate1","It's chicken parm.","content"]],
[],[["fitzy","I was scared, Mack. Ran outta jokes about an hour ago. Started tellin' yours.","quiet, to the tray"],
["mack","I know. I could hear 'em not laughin' from the parking lot.","after a second"],
["fitzy","You want the corner piece?","small"],
["fitzy","Guy in my cell, his mother won six hundred at St. Mary's. Pinstripes took it right outta her hand.","mouth full"],
["dot","They go in my BINGO?","turning round slowly in the front seat"],
["mike","Oh, they shouldn't have done that.","quiet"]]],"goals":[null,["Get into the jail","You're a hamper"],null,["Keep Fitzy breathing","The spoon's got friends"],
["Put this on the wall","Prof said one wall"],
["Get to the van","Kevin's here this time"],null]}

export default mission(script,"jail","sunset",[
async x=>{
    const a=await block(x,'IDENTIFICATION')
    for(let i=0;i<6;i++){
      const b=i*1.5-3.75
      a.sign(String(i+1),b,2.3,-8.3,.6,.55)
      x.person(i===3?'dot':'suspect'+i,b,-8,Math.PI,i===3?{}:{look:{fig:i%2?'m4':'m5',wear:'nanamask',top:0x353d46}})
    }
    const dot=x.actors.dot
    await x.cut({cop:[-1,-4,0],teller2:[1,-4,0]},{
      end:4,before:{1:x.m.S.move([-1.14,1.53,.42],[.97,1.54,.46],[0,1.56,8],{free:true,t:2.7,fov:54})},
      shots:{2:x.close(dot,{range:1.19})},actions:{2:()=>dot.play('argue')}})
    x.reset()
    const r=x.m.road(site(x.m,'jail'))
    await x.set({...r.spot,yaw:r.yaw})
    const nana=x.person('dot',-.71,-2.1,1.45),mack=x.person('mack',.71,-2,-1.55)
    await x.cut({},{from:4,before:{6:x.close(mack,{t:1.36,range:1.18})},shots:{6:x.close(nana,{range:1.07,push:.19})},tail:x.close(mack,{t:2.25,act:()=>mack.play('idle')})})
  },
  async x=>{
    const a=await block(x,'LAUNDRY')
    x.objective();x.chat()
    const cart=a.cluster(0,0,-2)
    for(const s of [-1,1])a.shape(s*.58,.58,0,.1,1.12,1.5,0xddd7c4,'box',cart)
    for(const s of [-1,1])a.shape(0,.57,s*.71,1.08,1.1,.1,0xcabfa7,'box',cart)
    for(let i=0;i<6;i++)a.shape(i%2-.5,1.08,-.42+Math.floor(i/2)*.41,.44,.22,.38,0xebe8df,'ball',cart)
    await x.use(0,-2,'Hide in the wash')
    x.m.cast.player.hold='cower'
    await x.animate(3,k=>{cart.position.z=-2-k*5;const p=x.G.here(x.h.at(0,cart.position.z));Object.assign(x.G.state,{x:p.x,z:p.z})})
    await x.use(0,-7,'Pop up')
    x.m.cast.player.hold=null
    const guards=stealth(x,[[[-1,-11],[1,-20]],[[3,-18],[-3,-15]]],{bonus:8000})
    await x.use(-4,-9,'Take uniform');x.m.costume({fig:'m1',top:0x566875,low:0x151925})
    await x.go(1,-22);await guards.finish();x.m.costume(null)
  },
  async x=>{
    const a=await block(x,'BLOCK C')
    for(let i=0;i<6;i++)a.shape(i%3-1,.25+Math.floor(i/3)*.49,-10,.94,.47,.72,0x99764b)
    const fit=x.person('fitzy',0,-9,3.14,{play:'sit',look:{...x.m.cast.looks.fitzy,like:'fitzy',top:0xc9b88c}})
    for(let i=0;i<9;i++)x.person('jury'+i,i%2?3.81:-3.84,-5-i*1.7,i%2?-1.5:1.5,{play:i%3?'cheer':'sit',look:{...oranges,fig:i%2?'m3':'m1'}})
    for(const b of [-1,0,1]){
      a.shape(b,.52,-8,.87,1.04,.62,0x684735)
      a.shape(b,1.09,-8,.42,.104,.42,0xc38138,'round')
    }
    const spoon=x.person('spoon',2,-12,3.1,{look:{...oranges,fig:'m5',size:1.12}})
    a.shape(2.38,1,-11.83,.045,.43,.044,0xc3c9c9)
    a.shape(2.38,1.24,-11.83,.093,.139,.065,0xdbdfe1,'ball')
    x.person('inmate1',-1.63,-7,.54,{look:{...oranges,fig:'m3'}})
    await x.cut({mack:[1,-7,-.4],inmate1:[-1,-7,.45],spoon:[2,-12,3.1]},{before:{0:x.m.S.move([-1.46,1.71,5.2],[.05,1.57,6.58],[0,1.15,8.6],{t:2,free:true}),6:x.m.S.still([2.71,1,11.19],[2.38,1.14,11.83],{t:1.56,free:true,act:()=>x.m.sfx('crash')})},shots:{6:x.close(spoon,{range:1.08})},tail:x.close(fit,{range:1.1,t:1.47,act:()=>fit.play('idle')}),actions:{2:a=>a.play('cheer'),6:a=>{x.m.sfx('crash');a.play('windup')}}})
  },
  async x=>{
    await block(x,'BLOCK C');x.chat();x.friend(-1,-4,{gun:false})
    const allies=[-1,1,-2,2].map((s,i)=>x.person('inmate'+i,Math.sign(s)*3,-5-Math.abs(s)*2,-1.57*Math.sign(s),{look:oranges,play:x.m.v.quiet?'guard':'sit'}))
    let next=x.m.v.quiet?0:4
    x.m.each(dt=>{
      if((next-=dt)>0)return
      next=1.14
      for(const p of allies){
        const target=x.targets.filter(a=>!a.down).sort((a,b)=>x.m.gap(a,p)-x.m.gap(b,p))[0]
        if(!target)break
        if(x.m.gap(p,target)>1.6)p.to(target.spot,{speed:2.26,stop:1})
        else{p.face(target.spot);p.play('punch');target.hurtBy(8,Math.sin(p.yaw),-Math.cos(p.yaw),{push:.4})}
      }
    })
    x.m.button('tray',{label:'Swing tray',when:()=>x.targets.some(a=>!a.down&&x.m.far(a)<2.5),run:()=>x.move.swing(x.targets.find(a=>!a.down&&x.m.far(a)<2.5))})
    await x.fight([[0,-6,'spoon'],[-2,-9],[3,-11],[2,-8],[-1,-13]],-1)
  },
  async x=>{
    const a=await block(x,'KITCHEN')
    x.objective();x.friend();x.chat(0,2)
    const crowd=Array.from({length:10},(_,i)=>x.person('inmate'+i,i%2?3:-3,-6-2*Math.floor(i/2),0,{solid:false}))
    const wall=a.shape(0,1.9,-21,6,3.8,.41,0xa3a39c)
    a.sign('SERVICE    /    KEEP CLEAR',0,1.7,-20.77,2.23,.44,'#983228').name='service'
    for(let i=0;i<5;i++)a.shape(0,.51+i*.72,-20.78,5.97,.034,.019,0x726e65).name='service'
    await x.work(0,-20,'Set charge')
    const bomb=charge(x,0,'charge',-20.6)
    const timer=x.m.clock(10,'Stand back','Prof said one wall.')
    for(const g of crowd)g.to(x.h.at(g.x%3,-4),{speed:2.5})
    await x.go(0,-10,3)
    timer.off();bomb.hit();wall.visible=false
    for(const part of a.group.children)if(part.name==='service')part.visible=false
    a.shape(0,1.96,-25.54,9,4,.1,'+#8a7985')
    a.shape(0,.83,-25.41,9,1.7,.103,'+#436375')
    for(let i=0;i<14;i++){
      a.shape(i*.7-4.2,1.83,-25.21,.64,.27+(i*1.37)%1.41,.24,0x303443)
      a.shape(i*.62-4,1.69,-24.93,.28,.047,.05,'+#ffda92')
    }
    await x.m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[x.m.S.move([1.6,1.48,16],[0,1.61,19.3],[0,1.7,25],{free:true,t:2.36})])
    for(const g of crowd)g.play('sit')
    await x.say(2)
  },
  async x=>{
    const road=x.m.road(site(x.m,'jail'))
    const a=await x.set({...road.spot,yaw:road.yaw})
    const f=x.friend(-1,-2,{gun:false}),tray=supper(a,0,0,0)
    x.m.each(()=>{
      const p=a.group.worldToLocal(new x.G.T.Vector3(f.x,f.y+1.04,f.z))
      tray.position.copy(p);tray.rotation.y=x.h.turn-f.yaw;tray.translateZ(-.45);tray.visible=!f.down
    })
    vehicle(a,3,-19)
    await x.fight([[-3,-6],[1,-11],[4,-15],[-4,-18]])
    await x.use(3,-16,'Get in',5);if(!f.down)x.bonus('Parm intact')
  },
  async x=>{
    const a=await x.set('jail','RIVER ROAD',5,10,{wall:0x373b42,trim:0x10141f,floor:0x222226,height:2.56})
    for(const s of [-1,1]){
      a.shape(1.38*s,.32,-5,.8,.64,4.26,0x292938)
      a.shape(1.94*s,1.41,-5,.052,.87,4.62,'+#454258')
      for(let i=0;i<4;i++)a.shape(1.89*s,1.41,-3.45-i,.064,1,.082,0x161823)
    }
    const fit=x.person('fitzy',-1,-4.6,1.58,{play:'sit'}),mack=x.person('mack',1,-4.64,-1.57,{play:'sit'})
    supper(a,-.51,-4.63,.86)
    const dot=x.person('dot',-.8,-7,2.77,{play:'sit'})
    x.person('mike',.81,-7,-2.79,{play:'sit'})
    await x.cut({},{before:{
      0:x.m.S.still([.14,1.41,4.09],[-.5,.91,4.63],{free:true,t:2.8,act:()=>fit.play('drink')}),
      1:x.close(mack,{range:1.05,t:2.14,act:()=>mack.play('idle')}),
      2:x.close(fit,{range:1.16,t:2.54,act:()=>fit.play('idle')}),
      4:x.close(dot,{t:1.42})
    },actions:{0:()=>fit.play('idle'),1:()=>mack.play('idle'),2:()=>fit.play('push')},shots:{0:x.close(fit,{range:1.14,push:.17}),1:x.close(mack,{range:1.13})}})
  }
])
