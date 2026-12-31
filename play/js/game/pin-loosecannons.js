import {mission,site} from './act-story.js'
import {money} from './act-props.js'
function cannon(a,r,z){
  const gun=a.cluster(r,0,z)
  a.shape(0,.56,0,.96,.73,2.12,0x60462e,'box',gun)
  a.shape(0,1.2,-.42,.7,3.33,.7,0x273132,'round',gun).rotation.x=1.67
  for(const s of [-1,1]){
    a.shape(s*.73,.7,0,1.43,.19,1.43,0x26251f,'round',gun).rotation.z=1.57
    a.shape(s*.85,.7,0,1.24,.1,1.24,0x895e39,'round',gun).rotation.z=1.57
    a.shape(s*.96,.7,0,.3,.2,.3,0x39352c,'round',gun).rotation.z=1.57
  }
  return gun
}
const script={"id":"loosecannons","title":"Loose Cannons","by":"dot","pay":120000,"after":["hoof"],"pitch":"the concert has cannons. If one of them is yours, nobody hears you coming.","dialogue":[[["dot","That one.","pointing at a cannon on the lawn"],
["fitzy","It's a national park.","whispering"],
["dot","It's a park. I'm the nation. Grab an end.","pulling on gloves"]],
[["sully","Who's on the brake?","straining"],
["prof","There is no brake.","interested"],
["ranger","HEY! That's a national treasure!","waking up"],
["dot","So was my husband. Grab the wheel end.","not stopping"]],
[["fitzy","THIS IS YOUR CAPTAIN. I DON'T KNOW HOW IT WORKS.","into the ship's speaker"],
["prof","Somebody has kept the forward gun in beautiful condition. How wonderful. How illegal.","looking down a hatch"]],
[["fitzy","It's eighty years old, how loud could it—","hands over his ears"],
["fitzy","WHAT?","mouthing, then very loud"],
["mack","I SAID NICE SHOT!","very loud"],
["fitzy","I LOVE YOU TOO!","very loud"]],
[["fitzy","NANA! WE SANK A BOAT!","still too loud"],
["fitzy","She never leaves the sauce.","normal voice, very young"],
["brock","You sank my father's boat.","no accent at all, pleasant"],
["brock","Eight o'clock. Come and hear the music.","after a moment"]]],"goals":[null,["Roll it to the truck","Quietly. It weighs two tons."],
["Take the destroyer","She's older than Nana and in better shape"],
["Aim the gun","Left a bit"],null]}

export default mission(script,"muster","night",[
async x=>{
    const a=await x.set('muster')
    cannon(a,-1,-6)
    for(const [id,r,z,q] of [['dot',0,-4,2.6],['fitzy',1,-2,-.45],['mack',-.86,-2,.23],['prof',1.6,-3,-1],['sully',-2,-2,1],['lenny',-2.4,-3.73,1.68]]){
      const p=x.person(id,r,z,q)
      const hat=a.cluster(r,1.76,z)
      a.shape(0,0,0,.55,.07,.48,0x1c2432,'round',hat)
      a.shape(0,.09,0,.36,.18,.32,0x202235,'round',hat)
      a.shape(0,.04,0,.38,.03,.35,0xb89251,'round',hat)
      x.m.each(()=>{hat.position.y=p.y-a.group.position.y+1.73*p.size})
    }
    await x.cut({},{before:{0:x.m.S.move([-3,1,7],[-1.5,1.1,6],[0,1.4,3],{t:3.5})},actions:{2:a=>a.play('point')}})
  },
  async x=>{
    const a=await x.set('muster'),gun=cannon(a,0,-3),{m}=x
    const gang=['sully','prof','dot','fitzy'].map((id,i)=>x.person(id,i%2?-1:1,-2-Math.floor(i/2)*2,0,{play:'push',solid:false}))
    const cloth=a.shape(0,1,-3,2.1,1.54,3.1,0xe3ded0)
    cloth.visible=false
    const beam=a.shape(0,.026,-11,4.5,.025,3,'+#d0bd8a','round')
    const ranger=x.person('ranger',5,-15,-1.2)
    x.objective();x.chat(0,2)
    let t=0,lost=false,hold=false,z=-3
    const button=m.button('hide',{label:'Chock & cover',key:'Q',run(){hold=!hold;cloth.visible=hold;button.label(hold?'Uncover':'Chock & cover')}})
    m.each(dt=>{
      t+=dt;beam.position.x=Math.sin(t*1.5)*8
      if(!hold&&Math.abs(beam.position.x)<2&&Math.abs(z+11)<2)lost=true
      const p=a.group.worldToLocal(new x.G.T.Vector3(x.G.me.x,x.G.me.y,x.G.me.z))
      if(!hold&&Math.abs(p.x)<3)z=Math.max(-24,Math.min(z,p.z-1.8))
      gun.position.z=cloth.position.z=z
      gang.forEach((g,i)=>{const h=x.G.here(x.h.at(i%2?-.97:.97,z+(i<2?1:-1)));g.x=h.x;g.z=h.z})
    })
    await x.go(0,-10,2);x.chat(2);ranger.to(x.h.at(1,-15))
    await x.go(0,-23,1.4)
    if(!lost){await x.use(0,-23,'Return hats');x.bonus('Hats returned')}
  },
  async x=>{
    const a=await x.set('ship','USS CASSIN YOUNG   •   DD 793',14,42,{height:4.5,floor:0x434f59,wall:0x89949a,trim:0x535f69,build(a){
      for(const s of [-1,1])for(let z=5;z<41;z+=6){
        a.shape(s*6.75,2,-z,1.4,.24,1.4,0xb8c6c7,'round').rotation.z=1.57
        a.shape(s*6.56,2,-z,1.12,.26,1.12,0x16273a,'round').rotation.z=1.57
        a.solid(s*4.7,-z,2.1,2,1.18,0x48586a)
        a.shape(s*4.7,1.23,-z,1.3,.17,1.3,0x9c4839,'round')
      }
      for(const z of [-11,-23,-34])a.solid(z===-23?1:-1,z,3,1,1.1,0x333f48)
    }})
    for(const [i,z] of [-8,-20,-32].entries()){
      x.targets.length=0
      await x.fight([[-2,z],[2,z-2],[3,z-5]],i===1?2:0)
      if(i<2){await x.use(2,z-4,'Up the hatch');await x.move.climb(x.h.at(2,z-7));x.m.sfx('tick')}
    }
    a.shape(0,.49,-38,.94,.96,.82,0x392b25)
    x.actors.fitzy.place(x.h.at(0,-38),Math.PI);x.actors.fitzy.play('sit')
    await x.say()
  },
  async x=>{
    const a=await x.set('ship'),{m,G}=x,gun=cannon(a,0,-3)
    const yacht=[-1,1].map(s=>{
      const h=a.cluster(0,0,-29)
      a.shape(s*3,1,0,6.04,2,4,0xe5e1d6,'box',h)
      a.shape(s*2,2.62,0,4,1.4,3,0xffffff,'box',h)
      a.shape(s*2,2.9,0,4.04,.54,3.05,0x2d465d,'box',h)
      a.shape(s*1.27,3.9,0,2.63,1.18,2.13,0xece8dd,'box',h)
      return h
    })
    x.person('fitzy',1,-3,0,{play:'push'})
    x.objective()
    let t=0,angle=.44,height=.12,fire=false
    const off=m.each(dt=>{
      t+=dt
      yacht.forEach(h=>h.position.x=6*Math.sin(.4*t))
      gun.rotation.y=angle;gun.children[1].rotation.x=1.57+height
      m.meter('sight',{label:'Traverse',value:Math.max(0,1-Math.abs(Math.tan(angle)*26+yacht[0].position.x)/12)})
    })
    await x.work(-1,-3,'Crank left',2.6)
    angle=0
    await x.work(.86,-3,'Raise barrel',1.6)
    height=.047
    x.chat(0,1)
    const shoot=()=>{if(Math.abs(yacht[0].position.x)<3.8)fire=true;else m.toast('Wait for the broadside')}
    m.button('shoot',{label:'Fire',key:'E',run:shoot})
    await m.until(()=>fire,{kind:'press',press:shoot});off();m.meter('sight',null)
    const hit=(z,y)=>x.fx.blast(a.group.localToWorld(new G.T.Vector3(0,y,z)),2)
    hit(-5,1.8);m.cut.shake();m.music(null)
    const bus=m.snd?.bus
    if(bus){bus.out.gain.setTargetAtTime(0,bus.ctx.currentTime+.27,.045);m.own({free(){bus.out.gain.cancelScheduledValues(bus.ctx.currentTime);m.snd.apply()}})}
    await x.animate(.46,k=>gun.position.z=-3+.44*Math.sin(k*3.14))
    hit(-29,2);hit(-28,3)
    await x.animate(4,k=>yacht.forEach((h,i)=>{h.rotation.z=(i?-1:1)*k*1.13;h.position.y=-k*k*4;h.position.x+=(i?1:-1)*.002}))
    m.snd?.apply();await x.say(1)
  },
  async x=>{
    const a=await x.set('nana',null,null,null,null,[0,-1,0]),{m}=x
    m.music(null)
    const f=x.person('fitzy',-.76,-3,Math.PI,{hold:'bag'}),p=x.person('mack',1.58,-2,-.88)
    a.shape(.42,.94,-3.37,.36,.24,.36,0x122140,'ball')
    a.shape(.42,.85,-3.2,.33,.03,.31,0x101e38,'round')
    for(const s of [-1,1])a.shape(.42+s*.07,1.055,-3.31,.13,.026,.12,0x93734d,'round')
    const flame=a.shape(-1.84,.92,-4.65,.41,.12,.41,'+#6dbded','round')
    a.shape(-1.84,1.09,-4.65,.51,.33,.51,0x919090,'round')
    a.shape(-1.84,1.26,-4.65,.47,.022,.47,0x992f19,'round')
    const chair=a.cluster(.59,.35,-2.05)
    a.shape(0,0,0,.58,.1,.56,0x734023,'box',chair);a.shape(0,.2,-.28,.56,1,.06,0x734023,'box',chair);chair.rotation.z=1.57
    await x.cut({},{
      slow:true,before:{1:m.S.still([-1,1.54,3.52],[-1.84,1.13,4.65],{t:4.4,act:()=>{f.hold('');f.play('idle');f.face(x.h.at(-1.84,-4.65))}}),2:m.S.move([.3,.6,1.4],[.47,1.24,2.5],[.42,.94,3.37],{t:4.8,act:()=>{m.sfx('phone');p.play('phone')}})},
      actions:{0:()=>f.play('cheer'),1:()=>{flame.visible=false;f.play('idle')},2:()=>p.play('phone'),3:()=>p.play('phone')},
      shots:{2:m.S.close(p,{d:2}),3:m.S.close(p,{d:1.28,side:-1})},tail:m.S.close(f,{t:5,d:1.5,act:()=>f.play('idle')})})
  }
])
