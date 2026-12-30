import {studio} from './set-surface.js'

export function jail(m,a,label){
  const {part:p,lights,surface,shadows,rand,finish}=studio(m,a),{H}=a
  const cell=label==='BLOCK C',wash=label==='LAUNDRY',kitchen=label==='KITCHEN',pi=Math.PI
  const blue=0x32515c,cream=0xc6b69b,grey=0x393e41,black=0x191f22
  const disk=(x,y,z,d,h,c,kind='pipe')=>p(x,y,z,d,h,d,c,kind)
  function cage(x,y,z){
    p(x,y,z,.19,.31,.19,0xffdd92,'lit')
    for(const dy of [-.18,0,.18])disk(x,y+dy,z,.26,dy===0?.017:.052,grey)
    for(let i=0;i<4;i++)p(x+.117*Math.sin(i*pi/2),y,z+.117*Math.cos(i*pi/2),.018,.38,.018,grey)
    p(x,y,z,1.34,1.48,1,0xdc9143,'halo')
    lights.push([x,y,z,2.19,[2,1,.21]])
  }
  p(0,2.71,-25.86,2.92,.14,.26,grey)
  for(const s of [-1,1]){
    for(const x of [1.36,.04])p(s*x,1.36,-25.83,.094,2.72,.16,grey)
    p(s*.7,1.31,-25.88,1.3,2.62,.16,0x42494c)
    p(s*.7,1.85,-25.786,.83,.93,.05,black)
    p(s*.7,1.85,-25.753,.72,.82,.016,0xffbc65,'lit')
    for(let i=-3;i<=3;i++){
      p(s*.7+i*.084,1.85,-25.735,.011,.81,.012,0x916740)
      p(s*.7,1.85+i*.101,-25.735,.72,.01,.012,0x916740)
    }
    p(s*.7,.19,-25.77,1.14,.31,.055,0x827259)
    disk(s*.159,1.15,-25.68,.057,.38,0xbdb3a2,'steel')
    cage(s*2.15,2.33,-25.7)
    for(const t of [-1,1]){
      const z=t===1?-25.92:-.08
      p(s*4.74,.56,z,6.51,1.12,.11,blue)
      p(s*4.74,.08,z,6.51,.16,.15,grey)
      p(s*3.22,1.54,z+t*.12,.49,.77,.21,0x666862)
      disk(s*3.21,H/2,z+t*.09,.047,H,grey)
    }
    if(cell)for(let j=0;j<2;j++)p(s*(4.13+.21*j),.003,-13,.098,.006,26,0xd19c3b)
    for(let i=0;i<5;i++){
      const z=-4-i*4.5,x=s*6
      if(cell){
        shadows.push([s*7,z-1,1.07,2.12])
        p(s*6.48,3.06,z-1,3.1,.19,4.5,grey)
        for(let k=0;k<9;k++)p(s*5.55,2.946,z+.94-k*.51,1.34,.079,.087,0x756858)
        p(s*4.9,3.06,z-1,.1,.27,4.5,cream)
        for(const y of [3.31,3.63,4.03])disk(s*4.88,y,z-1,.073,4.51,cream).rotation.x=pi/2
        for(let k=0;k<4;k++)p(s*4.88,3.51,z+1.21-k*1.125,.066,1.12,.066,cream)
        p(s*5.43,2.72,z+1.04,.089,1.2,.095,0xa99779).rotation.z=s*.99
        for(const y of [0,3.15]){
          p(s*7,y+1.48,z+1.18,2.02,2.97,.18,0x6b6558)
          p(s*7,y+.55,z+1.08,2,1.1,.04,0x30474e)
          for(let k=0;k<18;k++)p(s*5.815,y+rand()*2.87,z+.73+rand()*.43,.023,.026+rand()*.043,.014+rand()*.038,rand()>.38?0x94836d:0x524f49)
          for(let k=0;k<5;k++)p(s*5.85,y+.6+k*.46,z+1.18,.02,.036,.036,0x614a3d)
          p(s*5.85,y+2.48,z-1,.058,.082,4.4,0x8b7f6b)
          p(x,y+1.45,z+.96,.33,2.9,.52,cream)
          p(x,y+.55,z+.96,.35,1.1,.52,blue)
          p(x,y+2.67,z-1,.33,.64,4.52,cream)
          cage(s*5.76,y+2.18,z+.98)
          for(let k=0;k<19;k++){
            if(k>11&&k<16)continue
            disk(x,y+1.21,z+.61-k*.198,.055,2.42,blue)
          }
          for(const h of [.09,.8,1.75,2.32])p(x,y+h,z-1.17,.092,.055,3.84,blue)
          p(x,y+1.14,z-.88,.112,.23,1.37,blue)
          p(s*5.928,y+1.11,z-1.32,.047,.115,.071,0xc7ac79)
          for(const h of [.48,1.47]){
            p(s*7.37,y+h,z-1.67,1.04,.1,2.19,grey)
            p(s*7.37,y+h+.11,z-1.67,1,.145,2.17,0x8d978f)
            p(s*7.37,y+h+.21,z-2.42,.79,.14,.42,0xede0c9,'globe')
            disk(s*7.37,y+h+.27,z-1.05,.28,.86,rand()>.53?0x847566:0xc1ad8f).rotation.z=pi/2
          }
          p(s*7.26,y+.99,z-2.73,.054,1.98,.055,grey)
          if(rand()>.4){
            p(s*5.91,y+1.46,z-.03,.084,.69,.44,0xd8c9ad)
            p(s*5.91,y+1.67,z-.03,.09,.2,.78,0xd8c9ad)
          }
        }
        a.sign('C - '+(10+i+(s===1?10:0)),s*5.817,2.63,z-1,1.18,.3,'#b9aa8c','#172631',-s*pi/2)
        if(i%2===0){
          p(5.85*s,6.16,z+.94,.68,.087,.11,black)
          disk(s*5.53,6.08,z+.94,.41,.21,cream)
          p(s*5.53,5.99,z+.94,.36,.34,.36,black,'globe')
        }
      }else if(wash||kitchen){
        shadows.push([s*5.5,z,1.27,1.01])
        p(s*5.5,1.222,z,2.56,.06,2.074,0xbcc3ba)
        p(s*5.5,.083,z,2.537,.166,2.024,grey)
        for(const t of [-1,1]){
          for(let k=0;k<7;k++)p(s*5.22,.34+.062*k,z+t*1.011,.93,.03,.023,0x424743)
          p(s*5.5,1.14,z+t*1.01,2.48,.054,.025,grey)
        }
        if(wash){
          p(s*4.24,1.431,z-.67,.034,.16,.36,0x212f38)
          p(s*4.22,1.43,z-.67,.028,.062,.19,0x6ef1b4,'lit')
          p(s*4.091,.694,z+.05,.021,.16,.32,0x616e77).rotation.x=-.46
          for(const [r,c,t] of [[1.05,grey,4.22],[.94,0xb6c3c6,4.17],[.74,black,4.13],[.59,0x32434f,4.105]]){
            disk(s*t,.603,z,r,.066,c,t===4.17?'steel':'pipe').rotation.z=pi/2
          }
          p(s*4.05,.65,z+.41,.1,.32,.083,0xc5c0b3)
          p(s*4.6,1.41,z,.69,.38,1.96,0x566165)
          for(let t=-3;t<=3;t++)disk(s*4.222,1.42,z+t*.212,.091,.085,t===3?0xfa4332:0xa1aaaa).rotation.z=pi/2
          for(let t=0;t<=i%3+1;t++)p(s*5.14,1.3+t*.105,z+.12,.46,.105,.82,t%2?cream:0xe7e1d3)
        }else{
          for(let k=0;k<13;k++)p(s*4.066,2.833,z+.98-k*.16,.03,.32,.066,0x373e40)
          p(s*5.5,2.83,z,2.83,.43,2.36,0x768586)
          p(s*5.5,3.47,z,1.17,1.06,1.34,grey)
          p(s*4.16,2.61,z,.1,.046,1.94,0xffe3ab,'lit')
          for(let t=-3;t<=3;t++)disk(s*4.2,1.01,z+t*.23,.094,.103,black).rotation.z=pi/2
          p(s*4.23,.51,z,.076,.64,1.65,0x253036)
          p(s*4.13,.81,z,.086,.081,1.54,0xd7dccb)
          disk(s*5.14,1.52,z-.56,.62,.54,0xb6b8ad,'steel')
          disk(s*5.14,1.798,z-.56,.68,.048,grey)
          for(let t=0;t<6;t++)disk(s*5.1,1.26+t*.042,z+.48,.45,.038,cream)
        }
      }
    }
    p(s*7.95,.61,-13,.12,1.22,26,blue)
    p(s*7.92,.08,-13,.16,.16,26,grey)
    for(let k=0;k<5;k++)disk(s*(1.86+k*.174),H-.47,-13,.092,26,k===0?0x683a28:0x79746a).rotation.x=pi/2
  }
  for(let z=-1;z>-26;z-=4.5){
    p(0,H-.17,z,16,.34,.27,0x9a907c)
    if(cell){
      disk(0,H-.78,z,.047,1.23,grey)
      disk(0,H-1.35,z,.6,.22,grey)
      disk(0,H-1.48,z,.78,.07,black)
      p(0,H-1.51,z,.64,.28,.64,0xffdb93,'bulb')
      p(0,H-1.56,z,2.92,2.92,1,0xc3824e,'halo')
    }else for(const s of [-1,1]){
      p(s*3,H-.38,z,.55,.14,2.36,grey)
      for(const t of [-1,1])p(s*3+t*.14,H-.463,z,.12,.056,2.24,0xf7f9ec,'lit')
      lights.push([s*3,2,z,5.2,wash?[.72,1.14,1.45]:[1.34,1.21,.81]])
    }
  }
  if(cell){
    for(const x of [-2,0,2]){
      p(x,5.63,-25.91,1.64,2.21,.14,grey)
      p(x,5.63,-25.81,1.48,2.06,.07,0xfff7e9,'lit')
      for(let j=-2;j<=2;j++){
        p(x+j*.28,5.63,-25.747,.038,2.11,.05,grey)
        p(x,5.63+j*.39,-25.746,1.56,.039,.05,grey)
      }
      p(x,5.63,-25.65,4.2,4.2,1,0x9398a8,'halo')
    }
    a.sign('C',0,3.29,-25.74,1.27,1.02,'#aa9b80','#23282a')
    disk(0,4.14,-25.81,.68,.16,grey).rotation.x=pi/2
    disk(0,4.14,-25.697,.576,.082,cream).rotation.x=pi/2
    for(const t of [-.88,.72])p(.091*Math.sin(t),4.14+.091*Math.cos(t),-25.64,.031,.24,.02,black).rotation.z=-t
    lights.push([0,4,-24,8,[1.48,1.25,.97]])
  }else a.sign(label,0,3.17,-25.77,3.4,.47,'#213537','#fff6de')
  for(const s of [-1,1]){
    surface(kitchen?'tile':'eggshell',0xb9ad95,s*8,H/2,-13,26,H,-s*pi/2,3.1,[.65,.62,.61])
    surface(kitchen?'tile':'eggshell',0xb9ad95,0,H/2,s===1?-26:0,16,H,s===1?0:pi,3.1,[.71,.68,.65])
  }
  surface('eggshell',0xb9ad95,0,H,-13,16,26,'ceiling',4,[.56,.52,.45])
  surface(cell?'block':kitchen?'tile':'shop',cell?0x857f77:wash?0x455a65:0x716c61,0,0,-13,16,26,'floor',6,[.69,.72,.73])
  finish()
}
