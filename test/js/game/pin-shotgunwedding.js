import {mission,site} from './act-story.js'
function church(x){return x.set('union','UNION CHURCH',18,30,{height:8,trim:0x5e3a2a,floor:0x835842,wall:0xd4bda0,build(a){
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const z=-6-i*3
    a.solid(s*4,z,4.64,.46,.94,0x4e3024)
    a.shape(s*4,.46,z+.31,4.64,.12,.63,0x784637)
    a.shape(s*6.61,4,z,.67,8,.67,0xd2b587,'round')
    a.shape(s*8.92,3,z,.07,3.42,1.98,i%2?0x826389:0x41647f)
  }
  a.solid(0,-25,5.66,1.22,1,0xe3d6bd)
  a.shape(0,1.3,-25,.64,.56,.64,0xc79541,'round')
  for(let i=-2;i<=2;i++)a.shape(i*.16,1.71,-25,.24,.29,.3,i%2?0xa4494b:0xefe0cf,'ball')
}})}
const script={"id":"shotgunwedding","title":"Shotgun Wedding","by":"tina","pay":45000,"after":["paintjob"],"pitch":"Tina marries Kevin today. Mack knows something and hasn't said it.","dialogue":[[["fitzy","I got ordained on the toilet. It still counts.","proud"],
["dot","There's a breeze, Fitzy.","straightening his collar"],
["fitzy","I'm aware of the breeze.","dignified"],
["tina","Do I look okay? You're lookin' at me funny.","in her dress, glowing, to Mack"],
["mack","You look beautiful.","can't do it"]],
[],
[["fitzy","Dearly beloved. We are gathered here 'cause Tina's pregnant or 'cause she's in love. She says love.","reading from a pizza box"],
["tina","Fitzy.","whispering"],
["fitzy","There's supposed to be another guy here today. He'd have done the coats. So everybody's gotta hold their own coat, and I want you to think about that.","moving on"],
["fitzy","He had a rat named after you, Kev. Down there. He goes, \"See that rat? That's Kevin. I don't...\"","thinking out loud, smiling"],
["fitzy","\"...trust him.\"","very slowly"],
["mack","He told us. He said it right to our face.","standing up in the third row"],
["dot","What time did they tell you, sweetheart?","to Kevin, without heat"],
["kevin","They said nobody'd get hurt. I owed eleven grand. They said it was just the SAFE. And then it was just the BANK. And then he said what time are they goin' in, and I...","crying"],
["tina","You knew he was with them?","tiny"],
["kevin","He always saved me a coffee.","falling apart"]],
[["tina","I paid nine grand for that tent. Somebody hand me a gun.","tearing the dress off at the knee"],
["sully","Mazel tov.","handing her one"],
["fitzy","You may now kiss my ASS! Ow! Not there!","firing from the pulpit"],
["dolores","I've been to worse weddin's.","reloading"],
["rita","You HAD worse weddin's.","reloading"],
["duggan","Biscuit, LEAVE the cake!","from the saddle, in the aisle"]],
[],
[["tina","He practised his vows in the car. I heard him. I thought he was so nervous.","after a long while"],
["dot","Go and get him, Mack. Alive.","putting her coat round her"],
["dot","I've got somethin' for him to do.","looking at the stairs"]]],"goals":[null,["Find Kevin","Before the music starts"],null,["Hold the church","Everybody gets out"],null,null]}

export default mission(script,"union","day",[
async x=>{
    await church(x)
    await x.cut({fitzy:[1,-6,-1.24],dot:[0,-6,1.6],mack:[-.5,-4,-.5],tina:[-1.4,-5,2.2]},{actions:{1:d=>d.play('point'),3:a=>a.face(x.actors.mack.spot)}})
  },
  async x=>{
    const a=await church(x)
    x.objective();x.friend()
    for(const [i,id] of ['sully','barb','duggan','lenny'].entries())x.person(id,i%2?-1.4:1.4,-6-i*4,Math.PI,{hold:id==='lenny'?'bag':'cup'})
    x.h.actor('horse',6,-5)
    const phone=a.shape(4,.99,-24,.16,.02,.3,'+#8ad9ed')
    await x.go(4,-22);x.m.sfx('phone')
    await x.use(4,-23,'Read phone')
    await x.m.line('kevin','Quarter to three. All of them in one room. Good boy.',{silent:true,ms:5500})
  },
  async x=>{
    const a=await church(x),{m}=x
    const guests=Array.from({length:40},(_,i)=>{
      const b=2.4+i%4*1.05,z=-5-Math.floor(i/8)*3
      const g=x.person('guest'+i,(i%8<4?-1:1)*b,z,0,{play:'sit',solid:false,hold:'bag'})
      return g
    })
    const k=x.person('kevin',1,-22,-1.13),f=x.person('fitzy',0,-23,Math.PI)
    const panes=[]
    for(let i=0;i<6;i++)panes.push(x.fx.breakable(a.shape(8.82,3,-4-i*3,.06,3.2,1.88,0x7f98a7)))
    await x.cut({tina:[-1,-22,1.16],mack:[.75,-13,0],dot:[-1.35,-17,.4]},{
      slow:true,before:{
        3:m.S.move([-1,1.23,17],[1,1.34,14],[3,.82,11],{t:4.3}),
        4:m.S.close(f,{d:1.28,t:6.2,act:()=>f.play('idle')}),
        7:m.S.move([0,2.85,3],[0,1.8,10],[1,1.56,22],{t:4.8,act:()=>guests.forEach(g=>{g.play('idle');g.face(k.spot)})})},
      actions:{4:a=>a.face(k.spot),7:a=>a.play('cower'),9:a=>a.play('cower')},
      tail:m.S.two(k,x.actors.tina,{t:2.2,act:()=>{m.sfx('tick');for(const p of panes)p.hit();m.cut.shake()}})})
  },
  async x=>{
    const a=await church(x)
    x.friend();x.chat()
    const guests=['tina','sully','dolores','rita'].map((id,i)=>x.person(id,i%2?-5:5,-4-3*i,.4,{hold:'gun',play:'aim'}))
    await x.fight([[1,-7],[-1,-14],[7,-15],[-7,-18],[0,-22]])
    await x.use(1,-19,'Climb bell tower');await x.move.climb(x.h.at(1,-21))
    x.targets.length=0
    await x.fight([[0,-25,'sniper'],[4,-24],[-3,-26]],0)
    if(guests.every(g=>!g.down))x.bonus('Everybody made it')
  },
  async x=>{
    const a=await x.set('union','TINA   &   KEVIN',14,33,{wall:0xe6d8bf,trim:0xf1eada,ceiling:0xe7d9b7})
    x.m.goal('Stop Kevin');x.friend()
    const k=x.person('kevin',0,-6,0,{hold:'bag'})
    k.to(x.h.at(0,-31),{speed:3.6})
    for(const z of [-10,-18,-25]){
      const pole=a.shape(-3,2,z,.14,4,.14,0xa9acaa)
      a.shape(0,.7,z,5,.2,1.13,0xf4e9cc)
      await x.go(0,z+1.35);pole.rotation.z=1.22;x.m.sfx('crash')
      await x.move.climb(x.h.at(0,z-1.6))
    }
    await x.go(0,-30);k.hidden=true;x.m.sfx('door');x.m.cut.shake()
  },
  async x=>{
    await x.set('copley')
    x.person('tina',0,-2,Math.PI,{hold:'gun'})
    await x.cut({dot:[1,-1.5,-1.43],mack:[-1,-1,1.1]},{slow:true,before:{0:x.m.S.close(x.actors.tina,{t:5})}})
  }
])
