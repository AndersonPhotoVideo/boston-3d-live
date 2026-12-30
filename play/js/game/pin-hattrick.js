import {yard,yardCast} from './set-yard.js'
import {mission} from './act-story.js'

function regulars(x,fight=false){
  const a=x.art,cast=[],tops=[0xa62420,0x205045,0xe8d5b9,0x363a54,0x9f5131,0x22689b]
  const places=[[2.66,-2.63,0],[3.43,-2.63,0],[2.73,-4.17,3.14],[3.48,-4.17,3.14],[3.52,-5.15,0],[3.56,-6.72,3.14]]
  for(const z of [-2.8,-3.65,-5.35,-6.2,-7.05,-7.9])places.push([-1.55,z,-1.57])
  for(const [i,[u,v,yaw]] of places.entries()){
    const look={fig:['m3','f2','m4','m2','f4','m1'][i%6],wear:'plain',top:tops[(i*5)%6],low:0x2b3042,hair:[0xb78343,0x3c2423,0x978879][i%3]}
    const fan=x.person('local'+i,u,v,yaw,{look,solid:false,play:'sit',hold:i%3?'beer':''})
    fan.seat=i>=6?.76:.46
    cast.push(fan)
  }
  const pairs=[[-.98,-1.34,-.18,-1.56],[2.1,-8.78,2.76,-9.34],[-2.68,-9.38,-1.87,-9.86]]
  for(const [i,[u,v,r,s]] of pairs.entries()){
    const pair=[x.person('row'+i,u,v,1,{solid:false,look:{fig:'m4',top:tops[i],wear:'plain'}}),x.person('pal'+i,r,s,-2,{solid:false,look:{fig:'m2',top:tops[i+3],wear:'plain'}})]
    for(const [j,f] of pair.entries())f.face(pair[1-j].spot)
    if(!fight)continue
    let wait=.3+i*.4,turn=i%2
    const off=x.m.each(dt=>{
      if((wait-=dt)>0)return
      const arm=pair[turn],victim=pair[1-turn]
      arm.play('punch');victim.play(turn?'hurt':'cower')
      cast[(turn*5+i*3)%cast.length].play('cheer')
      wait=.88+Math.random()*.76
      turn=1-turn
    })
    x.m.own({free:off})
  }
  a.sign('BOS  1      NY  9     ▼ 5',-1.2,2.417,-11.46,.86,.088,'#142547','#ffeab3')
  a.shape(3.05,.789,-6.02,.43,.045,.29,0x701e19)
  for(const i of [0,1])a.shape(2.59,.772+i*.004,-5.97+i*.065,.17,.004,.073,0x83a277).rotation.y=i*.45
}

function alley(x,a){
  const {shape,sign}=a
  const mural=(u,v,z,w,h,rot,paint)=>{
    const card=sign('',u,v,z,w,h,'#382a2a','#fff',rot)
    const map=card.material.map,c=map.image,g=c.getContext('2d')
    c.width=1536;c.height=Math.round(c.width*h/w)
    g.scale(c.width/w,c.height/h)
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    paint(g,rect)
    map.needsUpdate=true
    return card
  }
  const facade=(w,back=false)=>(g,r)=>{
    r(0,0,w,8,'#554344')
    for(let i=0;i<52;i++)for(let j=-1;j<w/.38;j++){
      const k=Math.sin(i*4.25+j*14)*5
      r(j*.38+i%2*.19,i*.157,.367,.144,'rgb('+(99+k)+','+(51+k)+','+(44+k)+')')
    }
    const shade=g.createLinearGradient(0,0,0,8)
    shade.addColorStop(0,'#09132199');shade.addColorStop(.72,'#260f0d22');shade.addColorStop(1,'#0c1016cb');r(0,0,w,8,shade)
    for(let i=.52;i<w;i+=3.1){
      const gold=Math.cos(i*9)>0
      for(const y of [1.03,3.59]){
        r(i-.1,y-.12,1.64,2,'#261e21');r(i-.14,y-.14,1.74,.13,'#867266')
        for(let k=0;k<3;k++)for(let l=0;l<4;l++)r(i+k*.49,y+l*.43,.445,.39,gold&&y<2?'#d49458':l===0?'#424552':'#232b36')
        r(i-.21,y+1.75,1.86,.136,'#786859')
      }
      if(!back&&i%7<3){
        r(i,5.74,1.38,2.26,'#12131b');r(i+.09,5.84,1.19,2.16,'#303b3d')
        r(i+.18,6.04,1,.54,'#101821');r(i+.23,6.11,.91,.4,'#ba874b');r(i+.14,7.02,.28,.043,'#aba493')
      }
      const halo=g.createRadialGradient(i+.72,5.64,0,i+.72,5.64,2.6)
      halo.addColorStop(0,'#ffddaacf');halo.addColorStop(.27,'#ff9a3a44');halo.addColorStop(1,'#ff872200')
      r(i-1.88,3.04,5.2,5.2,halo)
      r(i+.4,5.56,.68,.12,'#251d23');r(i+.45,5.68,.58,.06,'#ffe5a1')
    }
    r(0,7.83,w,.17,'#272730')
  }
  for(const side of [-1,1]){
    mural(side*10.69,4,-16,32,8,-side*Math.PI/2,facade(32))
    for(const z of [-3,-13,-23]){
      shape(side*10.52,3.87,z,.15,7.74,.15,0x212026,'round')
      shape(side*9.94,4.73,z-2,1.56,.15,4.3,0x201e22)
      for(const y of [4.89,5.71])shape(side*9.23,y,z-2,.068,.066,4.2,0x252124)
      for(let i=0;i<10;i++)shape(side*9.23,5.26,z-i*.46,.04,.92,.04,0x22232a)
      for(const k of [-1,1])shape(side*9.91,4.16,z-2+k*1.75,.075,1.87,.1,0x232027).rotation.z=side*.87
    }
  }
  mural(0,4,-31.85,22,8,0,facade(22,true))
  mural(0,4,-.18,22,8,Math.PI,facade(22,true))
  for(const z of [-31.57,-.4]){
    const front=z>-1,side=front?-1:1
    const u=front?0:5
    shape(u,1.63,z,4.92,3.26,.16,0x191a21)
    for(let i=0;i<17;i++)shape(u,.1+i*.18,z+side*.1,4.7,.168,.09,i%4?0x505861:0x484e55)
    sign(front?'SULLY’S    •    NO RE-ENTRY':'CONGRESS ST     →',u,3.55,z+side*.12,4.74,.55,front?'#224536':'#166149','#fff5ce',front?Math.PI:0)
    for(const k of [-1,1])shape(u+2.57*k,.51,z+side*.34,.19,1.02,.19,0xf1aa29,'round')
  }
  for(const [u,z] of [[8.6,-6],[-8.9,-11],[8.6,-22],[-8.9,-26]]){
    shape(u,.72,z,2.63,1.44,1.55,0x235345)
    shape(u,1.49,z,2.77,.15,1.68,0x181d22)
    sign('BOSTON   CARTING',u,.89,z+.781,1.46,.34,'#dbd9c9','#224031')
    for(const i of [-1,0,1])shape(u+i*.79,.72,z+.795,.05,1.42,.06,0x293634)
    for(let i=0;i<4;i++)shape(u-1.35+i*.42,.28,z+1.36,.65,.67,.61,0x17171f,'ball')
  }
  for(let j=0;j<6;j++){
    const u=j%2?7.7:-7.4,z=-3-j*5
    shape(u,.018,z,3.5,.014,1.3,'+#41414a','ball')
    for(let i=0;i<8;i++)shape(u+Math.sin(i)*.2,.027,z+i*.111-.4,.28+Math.abs(Math.cos(i)),.004,.028,'+#907856')
  }
  for(const s of [-1,1])for(let i=0;i<9;i++)shape(4*s,.015,-2-3.3*i,.095,.012,1.76,'+#a58e5c')
  for(const z of [-8,-20]){
    for(const s of [-1,1])shape(s*5.34,6,z,10.87,.039,.04,0x15161e).rotation.z=s*.16
    for(let i=-7;i<8;i++)shape(i*1.28,5.04+Math.abs(i)*.205,z,.127,.18,.127,'+#ffce77','ball')
  }
}

function suv(a,x,z){
  const car=a.cluster(x,0,z)
  const box=(x,y,z,w,h,d,c)=>a.shape(x,y,z,w,h,d,c,'box',car)
  box(0,.77,0,2.34,.77,5.2,0x101116)
  box(0,1.47,.57,2.18,.82,3.8,0x293948)
  box(0,1.94,.57,2.28,.13,3.96,0x111217)
  box(0,1.48,2.48,2.13,.72,.09,0x111924)
  box(0,1.1,2.6,2.27,.063,.09,0xcdcac0)
  box(0,.78,2.65,.57,.26,.04,'+#e8e5d3')
  for(const k of [-1,1]){
    box(k*1.08,1.21,.41,.05,.09,3.87,0x9a9eaa)
    box(k*1.06,1.87,.4,.09,.11,3.88,0x171722)
    box(k*1.14,.82,0,.13,.45,4.75,0x15171c)
    box(k*1.21,1.32,-1.03,.24,.15,.26,0x272832)
    for(const j of [-1,1])a.shape(k*1.29,.43,j*1.68,.53,.07,.53,0xa9a8ae,'round',car).rotation.z=1.57
  }
  box(0,.49,2.66,2.2,.16,.18,0x85888a)
  for(const s of [-1,1]){
    box(.93*s,.93,2.62,.38,.24,.08,'+#ff210d')
    for(const q of [-1,1]){
      a.shape(1.1*s,.43,1.68*q,.86,.33,.86,0x101010,'round',car).rotation.z=1.57
      box(1.07*s,1.45,q*1.22+.4,.12,.95,.17,0x111115)
    }
  }
  return car
}

const script={"id":"hattrick","title":"Hat Trick","by":"fitzy","pay":8000,"after":["teaparty","inspection","proofoflife"],"pitch":"Last week of September. Nana's whole betting book is in Sully's back room, and everyone is looking at a hat.","dialogue":[[["tv","Ground ball to short, and he's thrown it into the fifth row. Again.","flat, defeated"],
["sully","Anybody catches one, bring it in. I'll take it off your tab.","tired"],
["fitzy","Down eight in the fifth. That's not losin'. That's foreplay.","total confidence"],
["dot","One more error, I can afford gutters.","dry"],
["kevin","Mrs. Dot? I wiggled the safe. We're good.","eager"],
["dot","Kevin, sweetheart. The fuck did I tell you about tellin' a bar I got a safe?","sweet"],
["mack","Is that the kid that put a dart in his own hand?","low"],
["fitzy","Tina pulled it out with her teeth. He proposed right there.","proud"],
["hatguy","Hey, chief. Can we get the Yankees feed on?","cheerful"],
["mack","You promised me one night. I got my good shirt on.","warning"],
["fitzy","I'm sittin' here, admirin' your shirt.","calm, vibrating"],
["hatguy","Do you have a pinot grigio?","looking at the bottles"],
["sully","We got Bud, we got Bud Light, and we got a sink.","dead level"],
["fitzy","Take that fuckin' Yankees hat off before I yank it off, you pillow-faced fuck.","roaring"],
["hatguy","It's a free country.","smiling"],
["sully","It's a cash bar. Mack, take your shirt off.","taking off his glasses"]],
[["fitzy","I'm softenin' him up for you!","swinging and missing"],
["sully","Not the TV. Anything but the TV.","bored"],
["maureen","WHO ARE WE HITTIN'?","delighted"],
["kevin","I'm gonna go check on the safe!","backing out the rear door"],
["tv","Hang on, folks. That one's got some legs.","hopeful"],
["fitzy","I'm fine! I'm coachin'!","from under a table"]],
[["dot","Where's my safe?","very quiet"],
["kevin","They hit me with the door. I was guardin' it with my whole face.","bloody nose"],
["mack","Six guys come in. How many hats?","getting it"],
["fitzy","One. ... Oh, you sneaky fuckin' hat.","devastated"],
["sully","It's loaded. So's Murph. Keep 'em apart.","handing over the shotgun"]],
[["fitzy","I got one! No. That was a mailbox.","thrilled"],
["pin1","Get the box in the truck! Forget the hat!","shouting"],
["pin2","It's my brother's hat!","offended"],
["fitzy","Mack. That white tank says do not shoot. What do you think?","whispering loudly"],
["fitzy","That's a brand-new Escalade.","admiring"],
["fitzy","That WAS a brand-new Escalade.","after it lands and burns"]],
[["brock","Who's this?","loud, enjoying it"],
["mack","Who's THIS?","flat"],
["brock","New York. Tell Dot I got the cash, the book... Hey, ask her. What's this little bowling trophy worth?","big smile"],
["dot","That's on the shelf in my kitchen.","barely a voice"],
["fitzy","What's in the book, Nana?","scared to ask"],
["dot","Everybody. Fourth of July they come to my door. And I pay 'em.","level"],
["mack","How much?","careful"],
["dot","One point one.","level"],
["fitzy","Hundred?","relieved"],
["dot","Million, Fitzy.","looks at him"],
["sully","Sox just tied it.","wonder"]]],"goals":[null,["Win the argument","Somebody ordered wine"],null,["Stop them leaving with the safe","Get behind something"],null]}

export default mission(script,"sullys","night",[
async x=>{
    const a=await x.set('sullys'),{m,h}=x
    regulars(x)
    const mike=x.person('mike',1.98,-5.88,1.57),kev=x.person('kevin',.48,-7.87,2.56),hat=x.person('hatguy',1.22,-.85,-.68)
    const fit=x.person('fitzy',-.54,-4.43,1.29),mack=x.person('mack',.96,-4.76,-1.81)
    const nana=x.person('dot',2.05,-6.82,-2.87),sully=x.person('sully',-3.13,-4.8,1.57)
    hat.hidden=true
    const tv=m.S.move([-.88,2.36,9.32],[-1,2.5,10.02],[-1.2,2.59,11.45],{free:true,fov:30})
    const bar=m.S.move([.56,2.22,8.93],[.22,1.91,7.68],[1.87,1.35,5.86],{free:true,t:2.5,act:()=>mike.play('point')})
    await x.cut({},{
      before:{1:bar,8:m.S.still([.44,1.44,3.08],[1.2,1.58,.94],{free:true,t:1.34,act:()=>{
        hat.hidden=false;hat.to(h.at(1.22,-2.29),{face:fit.spot});m.music(null);m.sfx('door')
      }}),13:x.close(mack,{angle:-.31,t:1.35,act:()=>mack.play('idle')})},
      shots:{0:tv,1:x.close(sully,{range:1.72}),2:x.close(fit,{range:2.22,push:.31}),3:x.close(nana,{range:1.37}),4:x.close(kev,{angle:-.4}),5:x.close(nana,{angle:.41,range:1.05}),7:x.close(fit,{angle:-.52,range:1.7}),8:x.close(hat,{range:1.48}),10:x.close(fit,{angle:-.31}),11:x.close(hat,{angle:.15,range:1.21}),13:x.close(fit,{angle:.16,range:1.27,push:.22}),14:x.close(hat,{angle:.09,range:1.03})},
      actions:{7:()=>fit.play('talk'),1:()=>{mike.to(h.at(.42,-.69),{speed:1.46});nana.face(kev.spot)},3:()=>kev.to(h.at(.48,-6.34),{face:nana.spot}),8:()=>{fit.face(hat.spot);mack.face(fit.spot)},11:()=>hat.face(fit.spot),13:()=>fit.play('argue'),15:()=>mack.play('shrug')},
      tail:m.S.still([.02,1.41,2.4],[-.54,1.55,4.43],{free:true,t:.94,act:()=>fit.play('windup')})
    })
  },
  async x=>{
    const art=await x.set('sullys'),{m}=x
    regulars(x,true)
    x.person('sully',-3.13,-4.8,1.57,{play:'argue',solid:false})
    x.person('dot',2.1,-6.94,-2.35,{play:'shrug',solid:false})
    x.person('kevin',.86,-8.28,0,{solid:false}).to(x.h.at(1.34,-10.95))
    x.friend(-.7,-3.4,{gun:false})
    x.wave([[1.45,-2,'hatguy'],[1.7,-4],[.1,-6],[1.65,-6.8],[.6,-8.75],[-.72,-7.7]])
    const fan=x.person('maureen',1.74,-5,0,{solid:false})
    const props=[['Stool',-.86,-5.7],['Pool cue',.9,-8.9],['Pitcher',-1,-3],['Dartboard',1.35,-10.9]]
    const {G}=x
    let held=null
    for(const [name,u,v] of props){
      const item=art.cluster(u,.41,v)
      const part=(x,y,z,w,h,d,c,kind='round')=>art.shape(x,y,z,w,h,d,c,kind,item)
      if(name==='Stool'){
        part(0,.315,0,.43,.12,.43,0x881d23)
        part(0,-.064,0,.07,.65,.07,0xb2aaa1)
        part(0,-.363,0,.42,.085,.42,0x26252a)
      }else if(name==='Pool cue'){
        item.position.y=.785
        part(0,0,0,.032,1.57,.032,0xc39155)
        part(0,-.53,0,.044,.48,.044,0x402318)
        part(0,.777,0,.036,.04,.036,0x4baab8)
      }else if(name==='Pitcher'){
        item.position.y=.177
        part(0,0,0,.24,.35,.24,0xc78222)
        part(0,.146,0,.247,.06,.247,0xffebb6)
        part(.14,0,0,.13,.19,.036,0xc9d6da,'box')
      }else{
        for(const [i,c] of [0x111111,0x963323,0xdbc5a2,0x265b43,0xa62428].entries())part(0,0,.013*i,.52-i*.114,.046,.52-i*.114,c).rotation.x=1.571
      }
      m.button(name,{label:'Grab '+name,when:()=>!held&&item.visible&&m.far(x.h.at(u,v))<1.55,run:()=>{
        held=item;G.scene.attach(item);item.userData.indoors=true;x.move.carry()
      }})
    }
    const flying=new Set()
    const release=m.each(dt=>{
      if(held){
        held.position.set(G.me.x+Math.sin(G.me.yaw)*.51,G.me.y+1.12,G.me.z-Math.cos(G.me.yaw)*.51)
        held.rotation.set(.14,-G.me.yaw,0)
      }
      for(const shot of flying){
        const {item,start,end,target}=shot
        const t=Math.min(1,shot.k+=dt/shot.duration)
        item.position.lerpVectors(start,end,t);item.position.y+=2.6*t*(1-t)
        item.rotation.x+=dt*11
        if(t<1)continue
        if(target&&!target.down&&Math.hypot(target.x-end.x,target.z-end.z)<.92)m.strike(target,90,7)
        m.sfx('crash');m.cast.fight.pow(end.x,end.y,end.z,1.7)
        item.removeFromParent();flying.delete(shot)
      }
    })
    m.own({free(){release();held?.removeFromParent();for(const s of flying)s.item.removeFromParent()}})
    m.button('throw',{label:'Throw',when:()=>!!held,run:()=>{
      const target=m.cast.player.aimed(8,.81),start=held.position.clone()
      const end=target?new G.T.Vector3(target.x,target.y+1.22,target.z):start.clone().add(new G.T.Vector3(Math.sin(G.me.yaw)*4,-.95,-Math.cos(G.me.yaw)*4))
      flying.add({item:held,target,start,end,duration:.18+.043*start.distanceTo(end),k:0})
      held=null;x.move.carry(false);m.cast.player.punch();m.sfx('whoosh')
    }})
    m.toast('Punch • Roll to dodge • Grab and throw')
    x.chat()
    let beat=0,min=1
    await x.fight([],-1,{after:(l,t)=>{min=Math.min(min,m.law.health);if(t>beat){beat=t+2.3;fan.play('punch');if(l[0]&&m.gap(fan,l[0])<1.8)m.strike(l[0],20)}}})
    if(min>.5)x.bonus('Won the argument')
  },
  async x=>{
    const a=await x.set('sullys'),{m}=x
    regulars(x)
    for(const name of ['row1','pal1'])x.actors[name].hidden=true
    a.shape(1.2,1,-11.46,1.9,2,.14,'+#242732')
    for(let i=0;i<10;i++)for(const side of [-1,1]){
      a.shape(1.2+side*(.87+.11*Math.sin(i*5)),.11+i*.21,-11.29,.36,.19,.29,i%2?0x995846:0xbaa89a).rotation.z=.23*Math.sin(i)
      if(i<6)a.shape(.38+i*.3,2.04+side*.09,-11.32,.29,.19,.29,0x93523b).rotation.z=.18*i
    }
    for(const s of [-1,1]){
      a.shape(1.2+s*.42,1.13,-11.375,.075,1.76,.046,0x737885)
      a.shape(1.2+s*.58,.66,-11.35,.19,.093,.04,'+#ff4422')
      a.shape(1.2+s*.49,.012,-10,.09,.01,2.7,0x211912)
    }
    for(let i=0;i<14;i++)a.shape(i*.15+.2,.09,-11+Math.random(),.24,.18,.3,0x8d7960).rotation.y=i
    await x.cut({dot:[1.74,-8.08,-.57],kevin:[.34,-10.52,2.74],fitzy:[-.65,-8.19,1.22],mack:[.54,-7.43,-.92],sully:[-1.26,-9.16,2.3]},{
      before:{0:m.S.still([1.14,1.84,8.5],[1.2,1.05,11.4],{free:true,t:2,fov:47,act:()=>{m.sfx('boom');m.cut.shake()}})},actions:{1:()=>x.actors.fitzy.face(x.actors.mack.spot),4:a=>a.hold('gun')}
    })
  },
  async x=>{
    const {m,G,fx}=x,body=await yardCast(x)||suv
    const a=await x.set('sullys','SULLY’S   •   RECEIVING',22,32,{shell:yard,open:true,wall:0x743d32,floor:0x35373e,height:5,build:({solid})=>{
      for(const [x,z] of [[8.6,-6],[-8.9,-11],[8.6,-22],[-8.9,-26],[-2,-5],[3,-8],[-6,-13],[5,-17],[-3,-21]])solid(x,z,3,1,1.08,0x54585d).visible=false
    }})
    if(!a.fire)for(const [b,z] of [[-2,-5],[3,-8],[-6,-13],[5,-17],[-3,-21]])for(let i=-1;i<2;i++){
      a.shape(b+i,.57,z,.9,1.14,.9,0x979799,'round')
      for(const y of [.2,.93])a.shape(b+i,y,z,.94,.09,.94,0x373737,'round')
    }
    if(!a.fire)alley(x,a)
    a.batch()
    const truck=body(a,-3.8,-16),away=body(a,5,-24)
    if(a.fire)fx.ignite=(p,r)=>{
      const v=a.group.worldToLocal(p.clone())
      a.fire(r===3?1:0,v.x,v.y,v.z)
    }
    for(const car of [truck,away]){
      const hull=fx.breakable(car,'car')
      hull.hit=()=>m.sfx('tick',{vol:.2})
    }
    a.shape(0,1.29,2.12,1.36,1.45,1.15,0x434345,'box',away)
    const tank=a.shape(-2,1,-14,1.3,2,1.3,0xf7f0db,'round')
    if(a.fire){
      a.shape(-2,1.98,-14,1.3,.54,1.3,0xdedbd2,'ball')
      a.shape(-2,2.25,-14,.16,.29,.16,0x835e40,'round')
      a.shape(-2,2.39,-14,.32,.058,.32,0xab3225,'round')
    }
    a.sign('DO NOT SHOOT',-2,1.16,-13.32,1.5,.3,'#ab2113')
    for(let j=0;j<3;j++)a.shape(-2,.21+j*.78,-14,1.38,.08,1.38,0xb6babf,'round')
    const fence=a.group.children.length
    for(let i=0;i<14;i++)a.shape(-6.1,1.25,-14-i*.32, .075,2.5,.075,0x292929)
    for(let i=0;i<8;i++)a.shape(-6.1,.25+i*.3,-16.08,.045,.035,4.16,0x848586)
    if(a.fire)a.batch(fence)
    let launched=false
    const rails=a.group.children.length
    for(const i of [-1,1]){
      a.shape(-2+i*.92,1.14,-14,.064,2.28,.064,0xe3ad32)
      for(let j=0;j<4;j++)a.shape(-2+i*.92,.25+j*.57,-14,.05,.05,1.74,0xe3ad32)
    }
    if(a.fire){
      for(const y of [.24,1.02])a.shape(-2,y,-13.12,1.89,.09,.09,0xffb42a)
      a.batch(rails)
    }
    for(let j=0;j<3;j++){
      const lid=a.shape(0,1.29,2.72,1.41-j*.17,1.38-j*.17,.06,j%2?0x93999d:0x383a3e,'box',away)
      lid.position.z+=j*.039
    }
    a.shape(0,1.29,2.87,.32,.055,.32,0xbebeb8,'round',away).rotation.x=1.57
    const roll=()=>{if(launched)return;launched=true;for(const child of a.group.children)if(child.position.x===-2&&child.position.z<-13&&child.position.z>-15)child.visible=false;x.chat(4,5)}
    const b=fx.breakable(tank,'tank',roll)
    x.chat(0,4)
    x.friend(1.45,-3)
    m.toast('Cover • Aim to peek • Reload between bursts')
    let t=0
    const off=m.each(dt=>{if(!launched||t>=2.5)return;t+=dt;const k=Math.min(1,t/2.5);truck.position.x=-3.8-4.1*k;truck.position.y=23*k*(1-k)+2.14*k;truck.rotation.z=k*9.11;if(k===1){m.sfx('crash');fx.blast(a.group.localToWorld(new G.T.Vector3(-7.9,.7,-16)),3);x.chat(5)}})
    await x.fight([[-6,-9],[5,-11],[1,-16],[-8,-18],[7,-21],[-1,-24],[3,-26],[-6,-27]],2)
    if(!launched){
      await m.scene({spot:x.h.at(0,0),yaw:x.h.turn},[
        m.S.move([2,1.48,10],[.3,1.22,10.9],[-2,1.16,14],{free:true,t:.76,act:()=>m.sfx('shot')}),
        m.S.move([-.5,1.27,6],[-3.9,2.28,5],[-3.6,2,15],{free:true,t:2.65,fov:56,aim:out=>{truck.getWorldPosition(out);out.y+=.9},act:()=>b.hit(),must:true})
      ],{face:x.h.turn})
    }
    await m.until(()=>t>=2.5)
    off()
    await m.scene({spot:x.h.at(0,-17),yaw:x.h.turn},[m.S.move([1,1.2,0],[4,2.6,1],[5,1,9],{free:true,t:2.5,act:()=>m.sfx('engine-start'),pos:(k,out)=>{away.position.z=-24-4.8*k;const q=G.here(x.h.at(2+k, -18-4*k));out.set(q.x,x.h.place.y+1.6,q.z)}})],{face:x.h.turn})
  },
  async x=>{
    const body=await yardCast(x)||suv
    const a=await x.set('sullys','SULLY’S   •   RECEIVING',22,32,{shell:yard,open:true,wall:0x743d32,floor:0x35373e,height:5}),{m}=x
    if(!a.fire)alley(x,a)
    a.batch()
    const wreck=body(a,-7.65,-16)
    wreck.rotation.z=2.83;wreck.position.y=2.14
    if(a.fire)a.fire(1,-7.5,.42,-15,true)
    else for(let j=0;j<10;j++)a.shape(-7.5+Math.sin(j),.64+j*.38,-15+.4*Math.cos(j),1+j*.14,1.4,1.2,j<3?'+#e96821':0x343039,'ball')
    const coat=a.cluster(.14,.035,-6)
    a.shape(0,0,0,.53,.07,.72,0x192539,'ball',coat)
    for(const s of [-1,1]){
      a.shape(.245*s,0,.08,.15,.068,.55,0x18223b,'ball',coat).rotation.y=-s*.49
      a.shape(.245*s,.031,.08,.014,.009,.49,0xf1ede3,'box',coat).rotation.y=-s*.49
    }
    const cell=a.cluster(.14,.079,-6)
    a.shape(0,0,0,.105,.015,.204,0x101322,'box',cell)
    a.shape(0,.008,0,.098,.002,.193,'+#142338','box',cell)
    const call=a.sign('NEW YORK',.14,.0895,-6.031,.093,.018,'#142338','#ffffff')
    call.rotation.x=-Math.PI/2
    for(const s of [-1,1])a.shape(s*.025,.01,.057,.028,.002,.028,s<0?'+#f14543':'+#4eda72','round',cell)
    const k=x.person('mack',0,-5.03,0)
    x.person('fitzy',-1.23,-6.34,2.3)
    x.person('dot',1.1,-6.6,-2.3)
    await x.cut({sully:[-2,-1.18,.39]},{
      before:{0:m.S.still([.17,.405,5.88],[.14,.09,6],{free:true,fov:36,t:1.7,act:()=>m.sfx('phone')}),10:x.close(x.actors.fitzy,{range:1.42,t:4.1,act:()=>x.actors.fitzy.play('idle')})},
      shots:{1:x.close(k,{range:1.65,angle:-.54}),2:x.close(k,{range:1.09,angle:.45}),3:x.close(x.actors.dot,{range:1.14,angle:-.24}),9:x.close(x.actors.dot,{range:1.12})},
      actions:{1:()=>k.play('phone'),2:()=>k.play('phone'),3:()=>{k.hold('');k.face(x.actors.dot.spot)},0:()=>{cell.visible=call.visible=false;k.hold('phone');k.play('phone')},9:a=>a.face(x.actors.fitzy.spot),10:()=>{for(const a of [k,x.actors.fitzy,x.actors.dot])a.face(x.actors.sully.spot)}},
      tail:m.S.still([3,1.7,8],[0,1,3],{free:true,t:2,act:()=>[k,x.actors.fitzy,x.actors.dot].forEach((a,i)=>a.to(x.h.at(i-1,-1),{speed:2.3}))})
    })
  }
])
