import {studio} from './set-surface.js'

const black=0x202125,cream=0xe7dfcf,glow=0xffc474,pair=[-1,1]
export function showroom(x,a,level){
  const {part:p,finish,surface,lights,shadows,rand}=studio(x.m,a)
  const accent=[0xcb4619,0x1b6787,0x80452e][level-1],wall=[0xd5c9b6,0xa5bac1,0x9b7158][level-1]
  const colors=[cream,black,accent,0x998374,0x463932]
  function runner(u,y,z,c){
    p(u,y,z,.24,.069,.46,cream,'globe')
    p(u,y+.061,z,.22,.134,.429,c,'globe')
    p(u,y+.106,z-.12,.21,.204,.19,c,'globe')
    p(u,y+.183,z-.13,.152,.052,.115,black,'globe')
    for(let k=0;k<4;k++)p(u,y+.139-.008*k,z-.045+k*.035,.143,.014,.014,cream)
    for(const s of pair)p(u+s*.102,y+.075,z,.018,.034,.163,accent).rotation.x=.36
  }
  function plinth(u,z,w,d,y){
    a.solid(u,z,w,d,y,black).visible=false
    shadows.push([u,z,w*.51,d*.51])
    p(u,y/2,z,w,y,d,level===2?0x334047:0x373337)
    p(u,.059,z,w+.012,.024,d+.012,glow,'lit')
    p(u,y+.038,z,w+.013,.078,d+.012,0x605751)
    p(u,y+.083,z,w+.021,.013,d+.021,glow,'lit')
    p(u,y+.096,z,w,.017,d,0x393634)
    for(const k of pair)p(u+k*(w*.5-.017),y*.51,z+d*.5,.017,y,.016,glow,'lit')
  }
  function model(u,z,index){
    const c=[black,cream,accent,black][index],y=.935
    p(u,y+1.59,z,.31,.392,.324,cream,'globe')
    p(u,y+1.38,z,.17,.23,.18,cream,'pipe')
    p(u,y+1.06,z,.55,.836,.367,c,'globe')
    p(u,y+1.39,z-.071,.52,.221,.331,colors[(index+1)%3],'globe')
    p(u,y+.77,z,.469,.21,.301,c)
    p(u,y+1.06,z+.183,.014,.636,.014,0xdcb79a)
    for(const k of pair){
      p(u+.31*k,y+1.09,z,.18,.649,.229,c,'globe').rotation.z=k*.18
      p(u+k*.362,y+.76,z,.111,.19,.118,cream,'globe')
      p(u+k*.138,y+.447,z,.179,.753,.211,index%2?0x393b46:0x716e68,'pipe')
      p(u+k*.138,y+.069,z+.04,.209,.144,.328,index%2?cream:accent,'globe')
      p(u+.06*k,y+1.28,z+.177,.012,.244,.015,cream)
    }
  }
  for(const s of pair){
    p(1.1*s,.009,-13,.057,.012,25,accent,'lit')
    p(1.31*s,4.166,-13.5,.074,.048,27,glow,'lit')
    for(const u of [3.51,6.31]){
      p(u*s,4.182,-13.5,.08,.14,26.4,black)
      for(let i=0;i<13;i++){
        const z=-1.14-2.04*i
        p(s*u,4.033,z,.172,.28,.172,black,'pipe').rotation.z=s*.44
        p(s*(u+.067),3.893,z,.144,.068,.144,0xffe1b2,'bulb')
        lights.push([u*s,.14,z,2.24,[.57,.36,.21]])
      }
    }
    for(const z of [-9,-19]){
      const u=s*2.4
      plinth(u,z,1.35,1.9,.78)
      p(u,.904,z+.48,1.43,.105,.93,accent)
      for(const k of pair)runner(u+k*.194,.994,z+.46,k===1?cream:black)
      for(const k of pair)for(let i=0;i<4;i++){
        const c=colors[(i+(k<0?2:0)+level)%5]
        p(u+k*.31,.912+i*.095,z-.42,.53,.121,.51,c,'globe')
        p(u+k*.31,.912+i*.095,z-.42,.435,.084,.44,c)
      }
    }
    for(let i=0;i<4;i++){
      const z=-5-i*5,u=s*5.7
      plinth(u,z,1.62,2.96,.84)
      model(u,z,i)
      for(const k of pair){
        p(s*5.23,1.005,z+k*.98,.61,.147,.58,colors[i])
        runner(s*5.23,1.11,z+k*.98,k>0?cream:accent)
      }
      p(s*7.82,1.92,z,.379,2.96,4.13,black)
      if(i===0||i===2){
        p(s*7.11,1.02,z,.056,.056,3.82,0xb19868,'steel').rotation.x=Math.PI/2
        for(let q=-7;q<=7;q++){
          const v=z+q*.238,c=colors[(q+8+level)%5],b=s*7.105
          p(b,.89,v,.035,.22,.033,0xd3ac71)
          p(b,.613,v,.439,.629,.171,c)
          for(const k of pair)p(b+k*.26,.697,v,.163,.394,.168,c).rotation.z=k*.42
          p(b,.36,v,.457,.058,.178,0x392c28)
        }
      }
      for(const k of pair)p(s*7.45,1.92,z+k*2.06,.84,3.04,.081,black)
      for(let j=0;j<4;j++){
        const y=1+j*.47
        p(s*7.53,y,z,.81,.061,4.1,black)
        p(s*7.115,y,z,.038,.026,4.11,glow,'lit')
        for(let k=-1;k<=1;k++){
          const v=z+k,items=[],c=colors[(i+j+level)%3]
          const proxy=a.shape(s*7.58,y+.15,v,.5,.26,.72,c)
          proxy.visible=false
          items.push(p(s*7.49,y+.15,v,.51,.23,.719,c),p(s*7.49,y+.27,v,.537,.053,.738,colors[(i+j+level+1)%3]),p(s*7.223,y+.154,v+.16,.016,.097,.219,0xe6d6b9))
          for(const item of items)item.userData.breakable=true
          x.fx.breakable(proxy,'crate',()=>items.forEach(o=>o.userData.remove()))
        }
      }
      for(let k=-2;k<=2;k++)runner(s*7.32,2.91,z+k*.72,colors[(k+i+3)%4])
      p(s*7.5,2.84,z,.84,.059,4.12,black)
      p(s*7.071,2.84,z,.037,.031,4,glow,'lit')
      p(s*7.48,3.37,z,.89,.089,4.16,black)
      a.sign(['RUN   01','AIR   02','COURT   03','ARCHIVE   04'][i],s*7.02,3.291,z,2.15,.213,'#161619','#f5ecdd',-s*Math.PI/2)
      lights.push([7.76*s,3.48,z,2.71,[1.5,1.04,.67]])
    }
    p(1.87*s,2.21,-26.84,.054,4.46,.064,glow,'lit')
    p(.72*s,1.4,-26.81,1.414,2.8,.161,0x726659)
    p(.72*s,2.84,-26.64,1.44,.061,.11,glow,'lit')
    for(let i=0;i<3;i++)p((3.1+i*1.83)*s,2.23,-26.91,.048,4.46,.084,0x896744)
    p(3.51*s,.49,-26.11,.73,.99,.73,black,'pipe')
    for(let j=0;j<22;j++){
      const b=rand()-.5,h=.67+rand()*.83
      p(s*3.51+b*.43,.89+h*.5,-26.11,.022,h,.023,0x71553e).rotation.z=-b
      p(s*3.51+b*(.43+h),.89+h,-26.11+rand()*.31,.18,.38,.136,j%2?accent:0xad7331,'globe').rotation.z=-b
    }
    if(level===2){
      for(let j=0;j<24;j++){
        const q=j*Math.PI/12
        p(2.66*Math.sin(q),.009,-13.5+2.66*Math.cos(q),.711,.014,.067,cream).rotation.y=q
      }
      p(0,.009,-13.5,15.8,.014,.071,cream)
    }
    surface('brick',wall,s*8,2.25,-13.5,27,4.5,-s*Math.PI/2,2.83,[.82,.83,.85])
  }
  p(0,4.23,-13.5,2.53,.131,27,accent)
  for(let j=0;j<9;j++){
    p(0,4.35,-1.5-j*3,16,.22,.23,cream)
    p(0,4.135,-1.5-j*3,.16,.059,.16,0xffe1a5,'bulb')
  }
  lights.push([0,2,-26,4,[2,1.52,1.06]])
  surface(level===2?'wood':'shop',level===2?0xb48756:0x534d4c,0,0,-13.5,16,27,'floor',4.51)
  surface('eggshell',0xdbd1c0,0,4.5,-13.5,16,27,'ceiling')
  for(const s of pair)surface('plaster',black,0,2.25,s<0?-27:0,16,4.5,s<0?0:Math.PI)
  a.sign('LIFT    ↑    01  /  02  /  03',0,2.41,-26.61,3.44,.34,'#141316')
  a.sign(['01    R U N','02    C O U R T','03    A R C H I V E'][level-1],0,3.61,-26.83,4.6,.67,'#141316','#fff1d0')
  finish()
  if(!x.G.mobile)for(const z of [-6,-17]){
    const light=new x.G.T.PointLight(0xffd8ae,31,9,2)
    light.position.set(z===-6?3.9:-3.9,3.17,z);a.group.add(light)
  }
}