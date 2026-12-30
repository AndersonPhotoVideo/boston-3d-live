import {mission,site} from './act-story.js'
import {vehicle} from './act-props.js'
import {cover} from './act-cover.js'
async function bed(x,tunnel=false){
  const a=await x.set('bridge',tunnel?'I-93   /   TUNNEL':'I-93   NORTH',17,35,{open:!tunnel,wall:0x55585c,trim:0x33383a,floor:0x303234})
  for(const s of [-1,1])a.solid(1.59*s,-4,.21,8,1,0x953f2e)
  const lanes=Array.from({length:14},(_,i)=>a.shape(i%2?-2:2,.014,-i*2,.14,.016,2,0xd3cda1))
  x.m.each(()=>lanes.forEach((o,i)=>o.position.z=-34+(x.G.time*19+i*2.5)%34))
  return a
}
const script={"id":"merge","title":"Merge, Asshole","by":"dot","pay":35000,"after":["ratrace"],"pitch":"the men from the tunnel are leaving town with the guns. Nana takes the keys.","dialogue":[[["tina","I made too much.","softly"],
["dot","He'd have asked for a container.","clearing the plate, careful"],
["fitzy","They're goin' up ninety-three. Tonight. Four trucks.","staring at the table"],
["kevin","Maybe we let the cops do it? I just think... maybe we let it go.","very pale"],
["fitzy","Say that again, Kev.","doesn't raise his voice"],
["dot","I'm drivin'.","picks up the keys"],
["mack","You haven't had a license since '91.","careful"],
["dot","I haven't had a reason since '91.","putting on her good gloves"]],
[["dot","Everybody hold on. I'm gonna use a blinker.","over the engine"],
["fitzy","Nana, don't! They'll know we're not from here!","reflex"],
["driver1","PICK A FUCKIN' LANE!","window down, bullets flying"],
["driver2","I got a KID in here! And he's a PRICK, but still!","to the SUV shooting at him"],
["dot","Merge! MERGE, you asshole! It's a ZIPPER!","leaning on the horn"],
["traffic","On ninety-three north, we've got what looks like a small war in the left lane. Expect ten minutes.","radio, calm"]],
[["fitzy","That's for the coffee guy.","flat, firing"],
["mack","Fitz.","looking at him"],
["fitzy","I'm fine.","not looking back"]],
[["dot","Now, or now?","perfectly calm, blinker ticking"],
["mack","NOW!","button"],
["dot","I had room.","checking the mirror"]],
[["fitzy","Where's the rest? WHERE'S THE REST?","to the driver on the ground, shaking"],
["pin2","The Fish Pier! Sunday! They come in with the lobsters! I just drive!","terrified"],
["mack","He'd have got this guy a coffee.","low"],
["driver1","...You all right, buddy?","slowing, window down, gently"],
["fitzy","No!","sobbing"],
["driver1","Okay. Move the truck though.","nods"]]],"goals":[null,["Stop the trucks","Nana's driving. Hold on."],null,["Get under it","Tell Nana when"],null]}

export default mission(script,"nana","sunset",[
async x=>{
    const a=await x.set('nana',null,null,null,null,[0,-1,0])
    for(let i=0;i<7;i++)a.shape(.35+.51*Math.cos(i*.898),.816,-3.3+.51*Math.sin(i*.898),.28,.023,.28,0xe9ece5,'round')
    a.shape(-1.85,1.26,-4.8,.1,1.09,.11,0x20282e)
    await x.cut({tina:[.47,-4.5,Math.PI],dot:[1.56,-4.2,-2.15],mack:[-1,-2,1],fitzy:[-.83,-4.31,2],kevin:[1.6,-2,-1.1]},{slow:true,before:{0:x.m.S.still([.1,1.1,5],[.35,.84,2.48],{t:3.5})}})
  },
  async x=>{
    const a=await bed(x)
    x.objective();x.chat()
    x.person('fitzy',-1,-3,0)
    const field=cover(x.m,[],x.fx.boxes)
    x.m.places.arm(0,192);x.G.host.guns.pick(0)
    let wheels=4
    for(let i=0;i<4;i++){
      const truck=vehicle(a,i%2?3:-3,-24)
      const target=x.fx.breakable(truck,'car')
      let age=0
      const off=x.m.each(dt=>{
        truck.position.z=-24+Math.min(16,(age+=dt)*2)
        target.center.setFromMatrixPosition(truck.matrixWorld)
        if(age>9){age=0;wheels--;x.m.sfx('crash');x.m.ui.flash('#a12716')}
      })
      await x.m.until(()=>target.gone,{kind:'press',press:()=>target.hit()});off()
    }
    x.m.free(field)
    if(wheels===4)x.bonus('All four wheels')
  },
  async x=>{
    const a=await bed(x,true)
    const f=x.person('fitzy',-.83,-4,0,{hold:'gun'})
    x.m.each(()=>{if(!f.act)f.play('shoot')})
    for(const s of [-1,1])vehicle(a,3.8*s,-8)
    a.shape(0,.6,-6,.06,.06,6,0xaaa795)
    x.chat();x.m.goal('Cut the cable')
    await x.move.climb(x.h.at(0,-5));await x.work(0,-7,'Cut cable')
  },
  async x=>{
    const a=await x.set('bridge')
    const tanker=a.cluster(0,0,-29)
    a.shape(0,1.48,0,3,13,3,0xbfbeb9,'round',tanker).rotation.z=1.57
    for(const s of [-1,1])a.shape(4*s,1.49,0,3.1,.36,3.1,0xbb3327,'round',tanker).rotation.z=1.57
    x.objective();x.chat(0,1)
    await x.animate(3,k=>{tanker.rotation.y=1.57*(1-k);tanker.position.z=-29+k*21})
    let now=false
    x.m.button('now',{label:'NOW!',run:()=>now=true})
    const timer=x.m.clock(3,'Clearance','Too late.')
    await x.m.until(()=>now,{kind:'press',press:()=>now=true})
    timer.off();x.chat(1,2)
    await x.animate(1.6,k=>{tanker.position.z=-8+16*k;tanker.position.y=3.3*Math.sin(k*Math.PI)})
    x.fx.breakable(tanker,'drum').hit();await x.say(2)
  },
  async x=>{
    const a=await x.set('bridge')
    vehicle(a,-3,-6)
    const f=x.person('fitzy',0,-3,0,{hold:'gun'})
    await x.cut({pin2:[0,-5,Math.PI],mack:[1,-3,-1.57],driver1:[-1.7,-1,1.2]},{
      slow:true,actions:{0:()=>f.play('aim'),1:a=>a.play('hands'),2:a=>{a.play('point');f.hold('');f.play('cower')},4:()=>f.play('sit')},before:{3:x.m.S.close(f,{d:1.25,t:3.5})}})
  }
])
