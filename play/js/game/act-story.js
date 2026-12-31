import {createHouse} from './story-house.js'
import {MIKE} from './story-green.js'
import {room,scenery} from './act-room.js'
import {effects} from './act-blast.js'
import {movement} from './act-mack.js'
import {buddy} from './act-buddy.js'
import {firefight} from './act-enemies.js'

const cast={
  tina:{fig:'f2',top:0xfff5e1,low:0xf2e9db,hair:0x49261e,wear:'bride'},sal:{fig:'m5',wear:'plain',hair:0x989185,top:0x42433d},lenny:{fig:'m2',wear:'plain',top:0x353f52,hair:0x967c5c},
  mike:MIKE,kevin:{fig:'m3',top:0xd89a2a,low:0x524537,wear:'plain',hair:0xb6763d},
  maureen:{fig:'f4',top:0x904451,wear:'plain'},brock:{fig:'m4',size:1.1,top:0x282f41,low:0x212638,wear:'stripes'},
  hatguy:{fig:'m1',top:0x18223e,low:0x15192b,wear:'stripes'}
}
export const sites={
  fenway:['fenway',60,-260,320],south:['chinatown',286,-411,156],nike:['backbay',-160.5,-42.1,-135],stores:['charlestown',-6.25,321.6,149],bank:['charlestown',-479.26,25.24,42.1],jail:['zakim',-322,128,110],mary:['charlestown',-307.7,188.8,42.1],park:['common',245,-109,0],bridge:['zakim',109,-150,-141],pier:['seaport',512,62,33],hospital:['beacon',-50,-478,0],museum:['fenway',298,594,-20],union:['northeastern',323.5,-346.4,42],copley:['backbay',30,33,0],mansion:['backbay',75,-201,58],garden:['backbay',765,-252,222],muster:['charlestown',220,66,-41],ship:['charlestown',212,352,83],shell:['beacon',-472,133,14]
}
export function site(m,id) {
  if(typeof id==='object')return id
  if(!sites[id])return m.place(id,'seaport',-275,-53)
  const [k,x,z,y]=sites[id]
  return {k,x,z,yaw:y*Math.PI/180}
}
const line=([id,text])=>[id,text,{silent:true,ms:Math.min(9000,1100+text.length*49)}]
function portrait(m,a,actors,{angle=.32,range=1.38,rise=.04,push=.12,t,act}={}){
  const G=m.game,T=G.T,focus=new T.Vector3(),eye=new T.Vector3()
  let heading,distance
  const head=()=>focus.set(a.x,a.y+a.height*.88-(a.sit||0)*.38-(a.crouch||0)*.29,a.z)
  function place(){
    head()
    let best=-Infinity
    for(const offset of [angle,-angle,0,.68,-.68,.97,-.97,1.22,-1.22]){
      const q=a.yaw+offset,u=Math.sin(q),v=-Math.cos(q)
      eye.set(a.x+u*(range+.2),focus.y+rise,a.z+v*(range+.2))
      let d=range
      if(m.room())d=Math.min(d,m.room().ray(focus,eye)*(range+.2)-.16)
      else for(let r=.25;r<=range+.2;r+=.15){
        const x=a.x+u*r,z=a.z+v*r
        if(G.city.world.buildingAt(x,z)&&!G.city.world.buildingAt(a.x,a.z)){d=r-.19;break}
      }
      for(const other of Object.values(actors)){
        if(other===a||other.freed||other.hidden||other.down)continue
        const x=other.x-a.x,z=other.z-a.z,k=x*u+z*v
        if(k<=0||k>d+.56||other.y+other.height+.1<focus.y)continue
        const side=Math.abs(x*v-z*u)
        if(side<.49)d=Math.min(d,k-Math.sqrt(.49*.49-side*side))
      }
      const score=Math.min(d,range)-Math.abs(offset-angle)*.17
      if(score>best){best=score;heading=q;distance=Math.max(.72,d)}
      if(d>=range)break
    }
  }
  return {free:true,act,t,fov:Math.max(31,Math.min(58,43/range)),
    pos(k,out){
      if(heading===undefined)place()
      const d=distance*(1-k*push),q=heading+.045*k
      out.copy(head());out.x+=Math.sin(q)*d;out.z-=Math.cos(q)*d;out.y+=rise+.03*k
    },
    aim(out){out.copy(head())}
  }
}

const calendar={
  hattrick:['LATE SEPTEMBER',1],tparty:['OCTOBER',.75],justdocrime:['NOVEMBER',.44],smokeshow:['NOVEMBER',.2],
  savings:['DECEMBER',-.25],bail:['DECEMBER',-.45],bingo:['JANUARY',-.8],ratrace:['JANUARY',-1],
  merge:['FEBRUARY',-.93],claworder:['MARCH',-.86],staywithme:['MARCH',-.89],paintjob:['APRIL',-.36],
  shotgunwedding:['MAY',-.05],doorsclosing:['MAY',-.21],blacktie:['JUNE',.13],hoof:['JUNE',.4],
  loosecannons:['JULY',.6],overkill:['JULY 4',.92]
}
function season(m,index){
  const entry=calendar[m.id],canvas=m.game.renderer.domElement
  if(!entry||!canvas)return
  const [month,warm]=m.game.city.one&&m.id==='shotgunwedding'?['JUNE',.13]:entry,prior=canvas.style.filter
  canvas.style.filter=warm>0?'sepia('+warm*.115+') saturate('+(1+warm*.076)+')':'saturate('+(1+warm*.24)+')'
  m.own({free(){canvas.style.filter=prior}})
  if(!index&&!m.again)m.toast('BOSTON   /   '+month,{ms:2450,soft:true})
}

export function mission(info,where,tod,steps) {
  const {dialogue,goals,...meta}=info
  if(steps.length!==dialogue.length)throw Error(meta.id+' checkpoint count')
  return {...meta,pitch:meta.pitch?.length>90?meta.pitch.slice(0,86).replace(/ [^ ]*$/, "")+"...":meta.pitch||meta.title,tod,at:m=>site(m,where),icon:'star',par:[480,720],take:(m,first,pay)=>pay+(first?1:.25)*(m.v.bonus||0),
    stages:steps.map((step,i)=>async m=>{
      const G=m.game,I=G.host.inside
      const transition=i>0&&!m.again&&m.ui?.fade
      if(transition)await m.hold(m.ui.fade(true,.095))
      m.scrub()
      season(m,i)
      let masked=!!transition
      function reveal(){
        if(!masked)return
        masked=false
        m.ui.fade(false,.14)
      }
      if(masked)m.own({free:reveal})
      if(I.on)I.leave()
      if(tod)m.dark(tod)
      const targets=[],actors={},lines=dialogue[i],goal=goals[i]
      let move=movement(m),fx=effects(m,targets)
      let h,art,origin,fit
      const x={m,G,move,fx,targets,actors,lines,goal,get h(){return h},get art(){return art},
        reset(){
          m.scrub()
          season(m,i)
          targets.length=0
          for(const id in actors)delete actors[id]
          fit=undefined
          x.move=move=movement(m)
          x.fx=fx=effects(m,targets)
        },
        async set(id,label,w,d,style,start){
          const s=site(m,id)
          await m.walk(s,s.yaw||0)
          await m.wait(.08)
          if(label){
            art=room(m,s,label,w,d,style,start);h=art.h
          }else if(id==='sullys'||id==='clinic'||id==='prof'||id==='nana'){
            h=createHouse(m,id,{nodes:[]})
            await h.stand(...(start||[.3,-4,0]),Object.keys(h.place.doors)[0])
            I.crowd.show(null)
            G.state.pinRoom=h
            m.own({free(){if(I.on?.place===h.place)I.leave();delete G.state.pinRoom}})
            art=scenery(m,h.place)
          }else{
            const p=G.here(s),place={x:p.x,z:p.z,y:G.ground(p.x,p.z),turn:p.turn+(s.yaw||0)}
            art=scenery(m,place)
            h={turn:place.turn,at:(a,b)=>m.off(s,a,-b,s.yaw||0)}
          }
          origin={spot:h.at(0,0),yaw:h.turn}
          await m.wait(.12)
          if(masked)G.after(.06,reveal)
          return art
        },
        person(id,a,b,yaw=Math.PI,o={}){
          const name=id.replace(/\d+$/,'')
          const look=o.look|| (m.cast.looks[id]?id:cast[id]||(/^pin/.test(id)?{...cast.hatguy,fig:['m1','m4','m5','m2'][targets.length%4],hp:65}:m.cast.looks[name]?name:{fig:['m3','f2','m4','m2'][id.length%4],wear:'plain',top:0x435361+(id.charCodeAt(0)%6)*0x140602,low:0x302d35}))
          const identity=typeof look==='string'?look:{like:id,...look}
          const actor=h.actor?h.actor(identity,a,b,yaw,o):m.actor(identity,h.at(a,b),yaw+h.turn,o)
          actors[id]=actor
          return actor
        },
        friend(a=-1.3,b=-2,o={}){
          const f=actors.fitzy||x.person('fitzy',a,b,0)
          fit=buddy(m,f,o)
          return f
        },
        enemy(a,b,id='pin'+(targets.length+1),opts={}){
          const foe=x.person(id,a,b,Math.PI,opts)
          targets.push(foe)
          return foe
        },
        wave(points){return points.map(p=>x.enemy(...p))},
        chat(from=0,end=lines.length){return m.chat(lines.slice(from,end).map(line),.25)},
        async say(from=0,end=lines.length){await m.talk(lines.slice(from,end).map(line))},
        objective(){if(goal)m.goal(...goal)},
        bonus(label,amount=1000){m.v.bonus=(m.v.bonus||0)+amount;m.toast(label+' +$'+amount,{tone:'good'})},
        async fight(points=[],gun=1,o={}){
          x.wave(points)
          if(!fit&&!o.solo)x.friend(-1.2,-2,{gun:gun>=0})
          await firefight(m,targets,fx,{gun,goal,...o})
        },
        async use(a,b,label,r=1.65){await m.use(h.at(a,b),label,{r,route:false})},
        async choice(title,options){
          if(m.bot)return 0
          return m.hold(m.ui.ask(title,options.map(label=>({label})),{close:false}))
        },
        async work(a,b,label,seconds=2,r=1.7){
          await x.use(a,b,label,r)
          let progress=0
          m.cast.player.hold='push'
          await m.until(dt=>{
            progress=Math.min(1,Math.max(0,progress+dt*(m.far(h.at(a,b))<r?1:-1)/seconds))
            m.meter('work',{label,value:progress})
            return progress>=1
          },{kind:'use',spot:h.at(a,b),press:()=>{}})
          m.cast.player.hold=null;m.meter('work',null);m.sfx('tick')
        },
        async go(a,b,r=1.5){await m.go(h.at(a,b),{r,foot:true,route:false})},
        async animate(t,fn){let time=0;await m.until(dt=>{time+=dt;fn(Math.min(1,time/t),dt);return time>=t})},
        close(a,o){return portrait(m,a,actors,o)},
        async cut(block={},o={}){
          for(const [id,pt] of Object.entries(block))if(!actors[id])x.person(id,...pt)
          const shots=[],serious=o.slow,from=o.from||0,end=o.end??lines.length
          const lead=actors.mack||Object.values(actors)[0]
          let last=lead
          for(let j=from;j<end;j++){
            const [who,text,direction]=lines[j],a=actors[who]||lead,side=(a.x>lead.x?1:-1),hgt=1.57+(j%3-1)*.055
            const act=()=>{if(!a.down&&!a.body)a.play(/roar|yell|shout|furious/.test(direction)?'argue':/proud|delighted|thrill/.test(direction)?'cheer':/point|warn/.test(direction)?'point':/confus|wonder|offended/.test(direction)?'shrug':'talk');o.actions?.[j]?.(a)}
            const talk={act,hold:!!serious,t:Math.min(9,1.25+text.length*.05)+(serious?1.45:0),say:line(lines[j])}
            if(o.before?.[j])shots.push(...[o.before[j]].flat())
            const shot=o.shots?.[j]||x.close(a,{angle:side*(last===a?.16:.38),range:serious?1.13:1.38+(j%3)*.19,rise:hgt-1.5})
            shots.push({...shot,...talk})
            last=a
          }
          if(o.tail)shots.push(...[o.tail].flat())
          if(serious&&!o.tail)shots.push(x.close(last,{range:1.45,t:3.2,act:()=>last.play('idle')}))
          await m.scene(origin,shots,{face:h.turn,skip:o.skip})
        }
      }
      try{if(masked)G.after(2.25,reveal);await step(x);await m.heard(35)}
      finally{if(!m.ended)m.unmark()}
    })
  }
}
