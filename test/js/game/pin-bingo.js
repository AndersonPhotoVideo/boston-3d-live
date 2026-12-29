import {mission,site} from './act-story.js'
import {vehicle} from './act-props.js'
function players(x,n){
  return Array.from({length:n},(_,i)=>x.person('lady'+i,(i%2?1:-1)*(2.7+i%3*1.32),-4.75-4*Math.floor(i/6),0,{play:'sit',solid:false,look:{fig:['f2','f3','f4'][i%3],wear:'plain',top:[0x488b72,0x905666,0x383759,0xab7552][i%4]}}))
}
function hall(x){return x.set('mary','ST. MARY’S    •    WEDNESDAY BINGO',19,26,{height:5.4,wall:0xcac09e,floor:0x79684c,build(a){
  a.tables=[]
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const z=-6-4*i
    const top=a.solid(4*s,z,4.9,1.43,.86,0x927246)
    a.tables.push(top)
    for(let j=-1;j<=1;j++)a.shape(4*s+j*1.32,.87,z,.31,.02,.42,0xf3e7d2)
  }
  a.sign('B   I   N   G   O',0,3.92,-25.6,7,1.2,'#733835')
}})}
const script={"id":"bingo","title":"Bingo, Bitch","by":"dot","pay":30000,"after":["bail"],"pitch":"nobody robs bingo.","dialogue":[[["caller","O-sixty-nine.","gentle, into the mike"],
["fitzy","Nice.","snorting"],
["dolores","Grow up.","not looking up"],
["dot","Play your cards and keep your mouth shut. This is serious.","sliding cards over"],
["mike","I got a feelin' about this one.","enjoying himself"],
["dolores","You always got a feelin', Michael. You had a feelin' about the Bruins.","to Mike"],
["pin1","Evenin', ladies! Nobody get up. I don't wanna be here all night.","loud"],
["caller","B-nine.","small"],
["pin1","Benign! That's good news, right, girls?","taking the pot"],
["dolores","I got two husbands in the ground and eleven rounds. Sit down.","puts down her dauber"]],
[["caller","G-fifty-one! And careful, Dolores, he's reloadin'!","ducking, still calling"],
["dolores","I SEE him, Eddie!","firing"],
["rita","My wrist's not what it was.","reloading"],
["dolores","It was never what it was, Rita.","glancing over"],
["fitzy","I feel very safe here!","behind a table with six women"],
["pin2","They're OLD! They're all OLD and they're all ARMED!","panicking on the phone"],
["mike","Milk?","pouring coffee under fire"],
["dot","Two sugars.","from her chair, one shot, one hit"]],
[],
[["dolores","Bingo, bitch.","standing slowly, holding up a card with a bullet hole through it"],
["caller","That's... that's a good card, Dolores.","checking it, voice shaking"],
["mike","Drink that. You're shakin'. Where do they have you sleepin', ked?","gently"],
["pin3","Under the park. There's a tunnel. It's so cold.","crying a bit"],
["mike","I know that tunnel.","to Mack, soft"],
["mack","You just gave a guy who shot at you a coffee.","watching him"],
["mike","Somebody gave me one once.","shrugs into his coat"],
["fitzy","DO WE GET TO KEEP THE POT?","from upstairs, on the organ, badly"]]],"goals":[null,["Protect the ladies","And the pot"],
["Take out the truck","The organ's upstairs"],null]}

export default mission(script,"mary","night",[
async x=>{
    const a=await hall(x)
    const ladies=players(x,27)
    const thugs=x.wave(Array.from({length:10},(_,i)=>[i-4.5,-2]))
    for(const b of thugs)b.hidden=true
    await x.cut({caller:[0,-19,Math.PI],fitzy:[1,-10,-1.8],dot:[-1,-11,2.39],mack:[.6,-11,-1.88],dolores:[-1.4,-9,.85],mike:[0,-9,-.5]},{
      actions:{6:()=>{for(const b of thugs){b.hidden=false;b.face(x.h.at(0,-10))}x.m.sfx('door')},9:a=>a.play('point')},
      tail:x.m.S.move([0,2.3,18],[0,1.3,13],[0,1,4],{t:3,act:()=>{for(const a of ladies){a.hold('gun');a.play('aim')}x.m.sfx('tick')}})
    })
  },
  async x=>{
    const a=await hall(x),ladies=players(x,14)
    x.chat();x.friend()
    const urn=a.shape(-3.5,1.48,-6,.69,.91,.69,0xc5bba4,'round')
    x.fx.breakable(urn,'drum')
    for(const p of a.tables)x.m.button('flip'+p.id,{label:'Flip table',when:()=>p.rotation.x===0&&x.m.far(x.h.at(p.position.x,p.position.z))<2.1,run(){p.rotation.x=1.57;p.position.y=.8;x.m.sfx('crash')}})
    let t=0
    for(const [i,[r,z]] of [[6,-15],[-8,-7],[0,-21],[-5,-16],[7,-10]].entries()){
      x.targets.length=0
      x.m.toast(['G 51','B 9','O 69','I 18','N 41'][i])
      await x.fight([[r,z],[r+.54,z+1]],1,{after:(l,age)=>{
        if(age>t&&l.length){const g=ladies[i];g.face(l[0].spot);g.hold('gun');g.play('shoot');x.m.strike(l[0],14);t=age+2}
      }})
      t=0
    }
    if(ladies.every(a=>!a.down))x.bonus('Full house')
  },
  async x=>{
    const a=await hall(x)
    x.objective();x.friend();x.m.sfx('crash')
    const truck=vehicle(a,0,-17),lamp=a.cluster(0,4.84,-17)
    for(let i=0;i<12;i++)a.shape(Math.sin(i*.524)*1.3,0,Math.cos(i*.524)*1.3,.21,.72,.21,'+#ffde88','round',lamp)
    await x.go(-1,-10)
    await x.work(-1,-14,'Cut chandelier loose',1.5)
    await x.animate(.85,k=>lamp.position.y=4.84-3*k*k)
    x.fx.breakable(truck,'car').hit()
  },
  async x=>{
    const a=await hall(x)
    const mike=x.person('mike',-.58,-9,1.6,{hold:'cup'})
    x.person('pin3',.8,-9,-1.55,{play:'sit'})
    a.shape(-1,1.26,-10,.18,.21,.014,0xffefce)
    await x.cut({dolores:[-1,-10,2.9],caller:[-2,-11,2.4],mack:[0,-7.8,-.65],fitzy:[1.2,-7,-.75]},{
      actions:{0:a=>a.play('wave'),3:a=>a.play('cower')},tail:x.m.S.close(mike,{t:4.4,d:1.4,act:()=>mike.play('cheer')})})
  }
])
