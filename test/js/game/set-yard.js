import {studio} from './set-surface.js'
import {ignition} from './set-fire.js'
import {stuntSUV} from '../life/traffic-cars.js'

export async function yardCast(x){
  if(!x.G.city.one)return
  const model=await stuntSUV(x.G.T,x.G.mobile)
  x.m.own({free(){model.material.dispose();model.geometry.dispose()}})
  return (a,u,z)=>{
    const car=a.cluster(u,0,z),body=model.clone()
    body.scale.set(1.18,1.19,1.13);car.add(body)
    return car
  }
}

export function yard(m,a){
  const {T,mobile}=m.game,{part:p,surface,lights,shadows,rand,own,finish}=studio(m,a)
  const iron=0x222634,edge=0x565866,gold=0xffb53a
  const shades=[0x1d2d46,0x202734,0x293348,0x151925]
  const keg=[[-2,-5],[3,-8],[-6,-13],[5,-17],[-3,-21]]
  const bins=[[8.6,-6],[-8.9,-11],[8.6,-22],[-8.9,-26]]
  const wallLamp=(x,y,z)=>{
    p(x,y+.11,z,.34,.19,.34,iron,'pipe')
    p(x,y,z,.49,.06,.49,edge,'pipe')
    p(x,y-.063,z,.31,.084,.31,0xffdf90,'lit')
    lights.push([x,y-.42,z,1.43,[8,7.1,2.31]],[x,y-1.64,z,2.65,[1.9,1.43,.46]])
  }
  for(const s of [-1,1]){
    for(const z of [-3.1,-10.1,-17.1,-24.1,-30]){
      wallLamp(s*10.48,3.11,z)
      p(s*10.74,3.29,z,.55,.07,.083,iron)
      p(s*10.95,2.49,z-.42,.065,4.98,.069,edge)
      p(s*10.86,1.6,z-.42,.23,.58,.46,0x514d47)
      p(s*10.71,1.67,z-.42,.09,.048,.18,iron)
      if(z<-25)continue
      const u=s*10.45
      p(u,4.17,z+1.06,.96,.83,1.2,0x777373)
      for(let i=0;i<11;i++)p(u-s*.49,3.84+i*.065,z+1.08,.031,.035,1,iron)
      for(const k of [-1,1])p(u,3.43,z+1.06+k*.45,.059,1.2,.077,iron).rotation.z=-s*.88
    }
    for(const z of [-6.4,-19.2,-28.7]){
      p(10.73*s,5.5,z,.17,11,.17,iron,'pipe')
      for(let j=0;j<8;j++)p(10.73*s,.36+j*1.43,z,.207,.063,.207,edge,'pipe')
    }
    p(s*10.58,.068,-16,.8,.136,32,0x64606a)
    for(let j=0;j<22;j++)p(s*10.14,.105,-.75-j*1.46,.22,.21,1.43,0x8a8582)
    for(const z of [-7.7,-23.3]){
      for(let j=0;j<3;j++){
        const y=3.81+3.25*j
        p(s*9.92,y,z,1.98,.13,5.5,iron)
        for(const h of [.19,1.09])p(s*8.96,y+h,z,.066,.061,5.53,edge)
        for(let i=0;i<17;i++)p(s*8.96,y+.56,z-2.71+i*.34,.036,1.12,.042,iron)
        for(const k of [-1,1]){
          p(10*s,y-.53,z+2.26*k,.069,2.08,.094,iron).rotation.z=-s*1.04
          p(9.97*s,y+1.08,z+2.71*k,2,.061,.061,iron)
        }
        if(j===2)continue
        const dir=j?1:-1
        for(let i=0;i<14;i++)p(s*9.51,y+.23*i,z+dir*(i*.29-1.9),.97,.063,.315,edge)
        for(const h of [.03,1.02])p(s*9.04,y+1.6+h,z,.084,.09,5.26,iron).rotation.x=-dir*.676
      }
    }
  }
  for(const z of [-31.48,-.52]){
    const front=z>-1,sign=front?-1:1,u=front?0:5
    wallLamp(u,4.17,z)
    for(const k of [-1,1]){
      wallLamp(u+3.22*k,3.18,z)
      p(u+k*2.56,.59,z+sign*.4,.19,1.18,.19,gold,'pipe')
      for(const y of [.15,.95])p(u+k*2.56,y,z+sign*.4,.2,.085,.2,iron,'pipe')
    }
    p(u,1.63,z,4.92,3.26,.16,iron)
    for(let j=0;j<24;j++)p(u,.09+j*.132,z+sign*.1,4.63,.125,.081,j%3?0x6d747e:0x595d64)
    a.sign(front?'SULLY’S    •    NO RE-ENTRY':'CONGRESS ST     →',u,3.53,z+sign*.12,4.74,.5,'#224536','#fff5ce',front?Math.PI:0)
  }
  function window(x,y,z,side){
    const face=(u,v,w,h,d,c,kind)=>side?p(x-side*d,y+v,z+u,.065,h,w,c,kind):p(x+u,y+v,z+d,.065+w,h,.067,c,kind)
    const lit=rand()<(y>6?.37:.18),c=lit?(rand()>.5?0xeb984b:0xf3bd7a):shades[Math.floor(rand()*4)]
    face(0,0,1.63,2.12,.042,iron)
    face(0,0,1.43,1.87,.091,c,lit?'lit':'box')
    for(const u of [-.36,0,.36])face(u,0,.042,1.89,.14,iron)
    for(const v of [-.46,0,.46])face(0,v,1.48,.042,.14,iron)
    if(lit)face(0,.73,1.47,.43,.126,0xb18d67)
    face(0,-1.08,1.92,.159,.16,0x77675d)
    face(0,1.09,1.8,.17,.105,0x624b43)
  }
  for(const s of [-1,1]){
    for(let i=0;i<10;i++)for(let j=0;j<3;j++)window(s*10.99,4.94+3.25*j,-1.63-3.19*i,s)
    for(let i=0;i<7;i++)for(let j=0;j<2;j++)window(i*3.1-9.3,5.46+j*3.21,-31.98,0)
    for(let i=0;i<4;i++){
      const z=-5.3-i*7
      p(s*10.91,1.37,z,.16,2.74,1.66,iron)
      p(s*10.78,1.34,z,.12,2.6,1.47,0x414649)
      p(s*10.69,1.93,z,.085,.51,.94,0x152030)
      p(s*10.64,1.07,z+.43,.14,.064,.31,0xb5a995)
    }
    for(let j=0;j<19;j++)for(let i=0;i<3;i++)p(s*(3.94+rand()*.14),.016,-1.1-j*1.65+i*.24,.115,.014,.21,0xcd923d)
  }
  for(const [u,z] of bins){
    shadows.push([u,z,1.43,.89])
    p(u,.76,z,2.63,1.29,1.55,0x28554c)
    p(u,1.44,z,2.81,.15,1.72,iron)
    a.sign('BOSTON   CARTING',u,.89,z+.798,1.46,.34,'#dbd9c9','#224031')
    for(const k of [-1,1]){
      p(u+1.19*k,.73,z+.8,.09,1.43,.08,0x303c39)
      for(const j of [-1,1])p(u+k*1.04,.13,z+j*.62,.27,.16,.27,iron,'pipe').rotation.z=1.57
    }
    for(let i=0;i<10;i++)p(u-1.28+i*.28,1.54,z,.092,.076,1.6,0x353840)
    for(let i=0;i<8;i++)p(u+Math.sign(u)*.16,.68,z+1+i*.138,.1,1.3,.124,i%2?0x996a42:0x805735).rotation.z=.33
    for(const y of [.21,1.07])p(u+Math.sign(u)*.16-(y-.68)*.34,y,z+1.5,.23,.095,1.11,0x583e29)
    for(let j=0;j<35;j++)p(u-1.2+rand()*2.4,.26+rand()*1.1,z+.781,.018+rand()*.075,.028+rand()*.06,.01,0x926647)
  }
  for(let j=0;j<(mobile?110:250);j++)p((rand()>.5?1:-1)*(6+rand()*4),.014,-rand()*32,.057+rand()*.094,.009,.046,rand()>.5?0xa17643:0x6d4b34).rotation.y=rand()*6
  for(const z of [-8,-20]){
    for(let i=-9;i<=9;i++){
      const x=i*1.15,y=4.84+.014*x*x
      p(x,y,z,1.21,.038,.044,iron).rotation.z=.028*x
      p(x,y-.105,z,.091,.18,.09,iron)
      p(x,y-.237,z,.135,.162,.135,0xffbf6b,'bulb')
    }
  }
  if(m.game.mods.story.current?.stage===3){
    for(const [x,z] of keg){
      shadows.push([x,z,1.45,.52])
      for(let j=-1;j<=1;j++){
        const u=x+j
        p(u,.57,z,.89,1.14,.89,0xa59a8f,'steel')
        for(const y of [.06,.34,.8,1.09]){
          p(u,y,z,.94,.088,.94,0x444653,'steel')
          p(u,y+.032,z,.952,.028,.952,0xc2bfb8,'steel')
        }
        p(u,1.145,z,.79,.02,.79,0x464653,'steel')
        p(u,1.164,z,.24,.05,.24,0xb5bbc2,'steel')
        for(const s of [-1,1])p(u,.977,z+s*.44,.27,.085,.036,0x252326)
      }
    }
    shadows.push([-2,-14,.77,.77],[5,-24,1.25,2.55],[-3.8,-16,1.25,2.55])
  }
  for(const s of [-1,1])surface('brick',0x755046,11*s,7,-16,32,14,-s*Math.PI/2,3.24,[.32,.49,.78])
  surface('brick',0x755046,0,5.4,-32,22,10.8,0,3.24,[.36,.52,.81])
  surface('brick',0x755046,0,7,0,22,14,Math.PI,3.24,[.32,.49,.78])
  surface('road',0x44444c,0,0,-16,22,32,'floor',7.73,[.51,.62,.79])
  const sky=own(new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 ray;void main(){vec3 d=normalize(ray);float clouds=sin(d.x*24.+sin(d.y*62.))*sin(d.z*41.+d.y*30.);gl_FragColor=vec4(mix(vec3(.019,.06,.16),vec3(.001,.004,.021),smoothstep(.08,.93,d.y+clouds*.061)),1.);
    #include <colorspace_fragment>
    }`}))
  const dome=new T.Mesh(own(new T.SphereGeometry(47,24,12)),sky)
  dome.position.set(0,0,-16);a.group.add(dome)
  for(let j=0;j<4;j++){
    const u=j*6-9,y=11+rand()*4
    p(u,(y+9)/2,-33,6,y-9,1.56,0x152236,'lit')
    p(u,y,-33,6.1,.23,1.82,0x0b1424,'lit')
    for(let i=0;i<3;i++)for(let k=0;k<2;k++){
      const x=u+i*1.81-1.82,v=y-.94-k*1.89
      p(x,v,-32.09,.064,1.3,.06,iron)
      p(x,v,-32.09,1,.064,.06,iron)
      p(x,v-.64,-32.07,1.19,.087,.1,edge)
    }
    for(let i=0;i<3;i++)for(let k=0;k<2;k++)p(u+i*1.81-1.82,y-.94-k*1.89,-32.18,.91,1.23,.09,rand()>.68?0x94683a:0x0f1a2b,'lit')
  }
  finish()
  a.fire=ignition(m,a.group,own,rand)
  if(!mobile){
    for(const s of [-1,1]){
      const lamp=new T.PointLight(0xffae64,31,11,2)
      lamp.position.set(6*s,3.42,s<0?-5:-12);a.group.add(lamp)
    }
  }
}