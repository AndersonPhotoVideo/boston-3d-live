import {parish,bingoTable} from './set-bingo.js'
import {mission,site} from './act-story.js'
import {vehicle} from './act-props.js'
const old={fig:'f4',wear:'plain',top:0x74334a,hair:0xb2a8a1}
function players(x,n){
  return Array.from({length:n},(_,i)=>x.person('lady'+i,(i%2?1:-1)*(2.44+Math.floor(i%8/2)*1.08),-4.75-4*Math.floor(i/8),0,{play:'sit',solid:false,look:{hair:[0xcdc5bb,0xb3ac99,0x775849,0xe4dcd3][i%4],fig:['f2','f3','f4'][i%3],wear:'plain',top:[0x488b72,0x905666,0x383759,0xab7552][i%4]}}))
}
function hall(x){return x.set('mary','ST. MARY’S    •    WEDNESDAY BINGO',19,26,{height:5.4,wall:0xcac09e,floor:0x79684c,noDoor:true,shell:parish,build(a){
  a.tables=[]
  if(!x.G.city.one){
  for(let j=0;j<36;j++)a.shape(j*.52-9.17,.014,-13,.021,.012,26,0x604e39)
  for(let k=0;k<5;k++)for(let j=0;j<6;j++){
    a.shape(3.68*k-7.36,5.24,-2.6-j*4.2,3.65,.23,4.14,0xb2aa98)
    a.shape(3.68*k-7.36,5.1,-2.6-j*4.2,1.12,.08,1.64,'+#fff5db')
  }
  }
  for(const [letter,u,v,angle] of [['B',-9.29,-7,1.57],['I',-9.29,-16,1.57],['N',9.29,-10,-1.57],['G',9.29,-15,-1.57],['O',0,-25.65,0]]){
    a.shape(u,1.41,v,2.55,2.82,.11,0x403328).rotation.y=angle
    a.sign(letter,u-Math.sign(u)*(x.G.city.one?.33:.14),x.G.city.one?3.08:2.81,v+.1,1.22,.84,'#803d3b','#ffffff',angle)
  }
  a.batch()
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const z=-6-4*i
    const top=a.cluster(4*s,.8,z)
    const panel=a.solid(4*s,z,4.78,.38,.75,0x41362d)
    if(x.G.city.one){
      panel.visible=false
      a.tables.push(top)
      bingoTable(x.m,a,top,i,s)
      continue
    }
    a.shape(0,0,0,4.9,.093,1.43,0xb99765,'box',top)
    for(const u of [-1.96,1.96])for(const v of [-.47,.47])a.shape(u,-.42,v,.065,.82,.065,0x453d38,'box',top)
    a.tables.push(top)
    for(let j=-1;j<=1;j++){
      const u=j*1.32
      a.shape(u,.06,.28,.28,.02,.396,0xffeddb,'box',top)
      a.shape(u,.08,.42,.26,.01,.066,0x952625,'box',top)
      a.shape(u+.27,.17,.29,.081,.23,.081,0xcc2338,'round',top)
      a.shape(u-.38,.23,.16,.41,.36,.27,0x47322a,'box',top)
    }
  }
  a.sign('B   I   N   G   O',0,3.92,x.G.city.one?-25.27:-25.6,7,1.2,x.G.city.one?'#691f1c':'#733835')
}})}
const script={"id":"bingo","title":"Bingo, Bitch","by":"dot","pay":35000,"after":["bail","eviction"],"pitch":"nobody robs bingo.","dialogue":[[["chip","Brock bought this whole block and I'm standing here doing his dishes.","scrubbing"],
["fitzy","Brock who?","a fork halfway to his mouth"],
["chip","My investor. He said he was in waste management. I'm on the recycling committee. We hit it off.","cheerful"],
["dot","He stole my book. He bought my street with my own fuckin' money.","putting down her cards"],
["chip","Is this one supposed to be black?","holding up a pan"],
["mack","Chip. That's a glass pan. Get your coats.","standing up"]],
[["caller","O-sixty-nine.","gentle, into the mike"],
["fitzy","Nice.","snorting"],
["dolores","Grow up.","not looking up"],
["dot","Play your cards and keep your mouth shut. This is serious.","sliding cards over"],
["mike","I got a feelin' about this one.","enjoying himself"],
["dolores","Last time you had a feelin', Michael, I had to sell my good earrings.","to Mike"],
["pin1","Evenin', ladies. Same as last week. Pass it down.","loud"],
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
[],[["dolores","Bingo, bitch.","standing slowly, holding up a card with a bullet hole through it"],
["caller","That's... that's a good card, Dolores.","checking it, voice shaking"],
["mike","Both hands, ked. There. Where they got you sleepin'?","gently"],
["pin3","Tunnel under the Common. Can I just sit here till they open the T?","crying a bit"],
["mike","I know that tunnel.","to Mack, soft"],
["mack","You just gave a guy who shot at you a coffee.","watching him"],
["mike","Yeah. Some asshole gave me one once.","shrugs into his coat"],
["fitzy","DO WE GET TO KEEP THE POT?","from upstairs, on the organ, badly"]]],"goals":[null,null,["Protect the ladies","And the pot"],
["Take out the truck","The organ's upstairs"],null]}

export default mission(script,"mary","night",[
async x=>{
    const a=await x.set('nana',null,null,null,null,[0,-1,0])
    const chip=x.person('chip',1.58,-4.74,-1.74),nana=x.person('dot',-.71,-4.38,2.11)
    chip.hold('')
    const pan=a.cluster(1.17,1,-4.92)
    a.shape(0,0,0,.46,.093,.36,0x2d2522,'box',pan)
    for(const s of [-1,1])a.shape(.24*s,0,0,.13,.063,.083,0x778689,'box',pan)
    x.m.each(()=>{pan.rotation.z=.14*Math.sin(6*x.G.time)})
    await x.cut({fitzy:[-.81,-2.91,1.37],mack:[1.37,-2.23,-.52]},{
      before:{0:x.m.S.still([.64,1.47,4.26],[1.17,1,4.92],{t:1.46,free:true}),3:x.close(nana,{t:1.53,range:1.14})},
      actions:{0:()=>chip.play('push'),4:()=>pan.position.y=1.22,5:m=>m.play('point')},
      tail:x.close(chip,{t:1.45,range:1.28,act:()=>chip.play('shrug')})})
  },
  async x=>{
    const a=await hall(x)
    const ladies=players(x,40)
    const dolores=x.person('dolores',-1.44,-9,.85,{look:old})
    const thugs=x.wave(Array.from({length:10},(_,i)=>[i-4.5,-2]))
    for(const b of thugs)b.hidden=true
    await x.cut({caller:[0,-19,Math.PI],fitzy:[1,-10,-1.8],dot:[-1,-11,2.39],mack:[.6,-11,-1.88],dolores:[-1.4,-9,.85],mike:[0,-9,-.5]},{
      before:{0:x.m.S.move([.12,3.44,1],[.16,2.28,6],[0,1,15],{t:2.53,free:true}),9:x.close(dolores,{range:1.03,t:1.93})},
      shots:{9:x.close(dolores,{angle:-.26,range:1.12,push:.18})},
      actions:{6:()=>{for(const b of thugs){b.hidden=false;b.face(x.h.at(0,-10))}x.m.sfx('door')},9:a=>a.play('point')},
      tail:x.m.S.move([0,2.3,18],[0,1.3,13],[0,1,4],{t:3,act:()=>{for(const a of ladies){a.hold('gun');a.play('aim')}x.m.sfx('tick')}})
    })
  },
  async x=>{
    const a=await hall(x),ladies=players(x,40)
    x.chat();x.friend()
    const urn=a.shape(-3.5,1.48,-6,.69,.91,.69,0xc5bba4,'round')
    x.fx.breakable(urn,'drum')
    for(const p of a.tables)x.m.button('flip'+p.id,{label:'Flip table',when:()=>p.rotation.x===0&&x.m.far(x.h.at(p.position.x,p.position.z))<2.1,run(){p.rotation.x=1.57;p.position.y=.8;x.m.sfx('crash')}})
    let t=0
    for(const [i,[r,z]] of [[7.9,-15],[-8,-7],[0,-22],[-8,-16],[7.5,-10]].entries()){
      x.targets.length=0
      x.m.toast(['G 51','B 9','O 69','I 18','N 41'][i])
      await x.fight([[r,z],[r+.54,z+1]],1,{after:(l,age)=>{
        if(age>t&&l.length){const g=ladies[i*8+Math.floor(age)%6];g.face(l[0].spot);g.hold('gun');g.play('shoot');x.m.strike(l[0],14);t=age+2}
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
    const turret=a.cluster(0,2.49,-16.48)
    a.shape(0,0,0,.52,.54,.84,0x2a2927,'box',turret)
    a.shape(0,0,.97,.128,.134,1.26,0x171614,'box',turret)
    for(let i=0;i<12;i++)a.shape(Math.sin(i*.524)*.66,.05,Math.cos(i*.524)*.66,.14,.14,1.46,0xb48a38,'box',lamp).rotation.y=i*.524
    const gunner=x.enemy(.77,-14.21)
    let burst=0
    const stop=x.m.each(dt=>{
      turret.rotation.y=Math.sin(x.G.time)*.47
      if((burst-=dt)>0||gunner.down)return
      burst=1.21
      x.m.sfx('shot')
      if(Math.abs(x.h.mine()[0])<1.41&&!x.m.bot)x.m.cast.fight.hurt('truck',4,0,1)
    })
    await x.go(-1,-10)
    await x.work(-1,-14,'Cut chandelier loose',1.5)
    await x.animate(.85,k=>lamp.position.y=4.84-3*k*k)
    stop()
    x.fx.breakable(truck,'car').hit()
    turret.visible=false
    x.m.strike(gunner,999)
  },
  async x=>{
    const a=await hall(x)
    const mike=x.person('mike',-.58,-9,1.6,{hold:'cup'})
    x.person('pin3',.8,-9,-1.55,{play:'sit'})
    const dolores=x.person('dolores',-1,-10,2.9,{look:old})
    a.sign('B  I  N  G  O',-.64,1.31,-9.82,.29,.32,'#fff0c4','#872728')
    a.shape(-.62,1.31,-9.794,.061,.064,.018,0x211816,'ball')
    a.shape(.52,1,-9,.113,.144,.113,0xece1c2,'round')
    await x.cut({dolores:[-1,-10,2.9],caller:[-2,-11,2.4],mack:[0,-7.8,-.65],fitzy:[1.2,-7,-.75]},{
      before:{0:x.m.S.still([-.51,1.44,9.19],[-.64,1.31,9.82],{t:4.08,free:true,act:()=>x.m.sfx('tick')}),2:x.close(mike,{range:1.35,t:2.4}),6:x.close(mike,{t:1.71,range:1.24})},
      actions:{0:a=>a.play('wave'),3:a=>a.play('cower')},tail:x.close(mike,{t:4.4,range:1.4,act:()=>mike.play('cheer')})})
  }
])
