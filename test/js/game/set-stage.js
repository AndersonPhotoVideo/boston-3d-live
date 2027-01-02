const {sin,cos,PI,abs,max,random}=Math
const NOISE=`
  float rockHash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float rockNoise(vec3 x){
    vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(rockHash(i),rockHash(i+vec3(1,0,0)),f.x),mix(rockHash(i+vec3(0,1,0)),rockHash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(rockHash(i+vec3(0,0,1)),rockHash(i+vec3(1,0,1)),f.x),mix(rockHash(i+vec3(0,1,1)),rockHash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }`

export function fossil(T,{color=0xffffff,rough=.84,bump=.011,grain=1,cracks=.42,key='bone',scales=0}={}){
  const mat=new T.MeshStandardMaterial({vertexColors:true,color,roughness:rough})
  mat.customProgramCacheKey=()=>'fossil-'+key
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 rockP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrockP=position;')
    s.fragmentShader='varying vec3 rockP;\n'+s.fragmentShader.replace('#include <common>','#include <common>'+NOISE)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        {
          float near=1.-smoothstep(4.,13.,length(vViewPosition));
          float coarse=rockNoise(rockP*${(7*grain).toFixed(1)}),fine=rockNoise(rockP*${(34*grain).toFixed(1)});
          float line=1.-smoothstep(.0,.045,abs(rockNoise(rockP*vec3(4.1,11.,6.3)+coarse)-.5));
          ${scales?`vec3 cell=fract(rockP*${scales.toFixed(1)})-.5;line=smoothstep(.08,.26,dot(cell,cell))*.8;`:''}
          float h=coarse*.35+fine*.5*near-line*${cracks.toFixed(2)}*near;
          diffuseColor.rgb*=(.78+.3*coarse+.16*(fine-.5)*near)*(1.-line*${cracks.toFixed(2)}*near);
          vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);
          float det=dot(dx,r1);
          normal=normalize(abs(det)*normal-${bump.toFixed(4)}*near*sign(det)*(dFdx(h)*r1+dFdy(h)*r2)+1e-9);
        }`)
  }
  return mat
}

export function gel(w,lamps,{ambient=[.2,.2,.25],night=[.05,.07,.15],base=.3,dark=false}={}){
  const {T,a}=w,N=lamps.length,mats=new Set()
  a.group.updateMatrixWorld(true)
  const own={
    mains:{value:dark?0:1},flash:{value:0},
    gelAt:{value:lamps.map(([x,y,z,r])=>new T.Vector4(...a.group.localToWorld(new T.Vector3(x,y,z)).toArray(),1/(r*r)))},
    gelInk:{value:lamps.map(l=>new T.Vector4(...l[4],l[5]??.06))},
    gelAmb:{value:new T.Vector3(...ambient)},gelDim:{value:new T.Vector3(...night)}
  }
  a.group.traverse(o=>{
    const mat=o.material
    if(!mat||mats.has(mat))return
    mats.add(mat)
    if(mat.isShaderMaterial){
      if(mat.fragmentShader.includes('vec4(tint,v*v)')){
        mat.uniforms.mains=own.mains
        mat.fragmentShader='uniform float mains;\n'+mat.fragmentShader.replace('vec4(tint,v*v)','vec4(tint,v*v*mix(.1,1.,mains))')
      }
      return
    }
    if(!mat.isMeshStandardMaterial||mat.userData.plain)return
    const old=mat.onBeforeCompile,key=mat.customProgramCacheKey(),[sharp,gloss]=mat.userData.shine||[]
    mat.customProgramCacheKey=()=>key+'-gel'+N+base+(gloss?'s'+sharp+gloss:'')
    mat.onBeforeCompile=s=>{
      old.call(mat,s);Object.assign(s.uniforms,own)
      s.vertexShader='varying vec3 gelP;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        vec4 gelW=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          gelW=instanceMatrix*gelW;
        #endif
        gelP=(modelMatrix*gelW).xyz;`)
      s.fragmentShader=`varying vec3 gelP; uniform float mains,flash; uniform vec4 gelAt[${N}],gelInk[${N}]; uniform vec3 gelAmb,gelDim;\n`+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 gelN=inverseTransformDirection(normal,viewMatrix),pool=mix(gelDim,gelAmb,mains)*(.72+.28*gelN.y),glint=vec3(0.);
        ${gloss?'vec3 gelR=reflect(normalize(gelP-cameraPosition),gelN);':''}
        for(int i=0;i<${N};i++){
          vec3 l=gelAt[i].xyz-gelP;float d=dot(l,l),f=max(0.,1.-d*gelAt[i].w);
          pool+=gelInk[i].rgb*mix(gelInk[i].w,1.,mains)*f*f*(.24+.76*max(0.,dot(gelN,l)*inversesqrt(d+1e-4)));
          ${gloss?`glint+=gelInk[i].rgb*mix(gelInk[i].w,1.,mains)*f*pow(max(.0001,dot(gelR,l)*inversesqrt(d+1e-4)),${sharp.toFixed(1)})*${gloss.toFixed(2)};`:''}
        }
        pool+=vec3(1.9,2.1,2.7)*flash;
        outgoingLight=outgoingLight*${base.toFixed(2)}*mix(.16,1.,mains)+diffuseColor.rgb*pool+glint+totalEmissiveRadiance;
        #include <opaque_fragment>`)
    }
  })
  a.power=v=>{own.mains.value=v}
  a.flash=v=>{own.flash.value=v}
  a.gel=own
  return own
}

export function bolts(w){
  const {T,a,m,own,mobile}=w,N=mobile?84:168
  const mesh=own(new T.InstancedMesh(own(new T.CylinderGeometry(.5,.5,1,mobile?4:6,1,true)),own(new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),N))
  const o=new T.Object3D(),up=new T.Vector3(0,1,0),p=new T.Vector3(),q=new T.Vector3(),d=new T.Vector3(),s=new T.Vector3(),hot=new T.Color(5,5.6,7.2),haze=new T.Color(.2,.3,1)
  mesh.frustumCulled=false;mesh.renderOrder=7;mesh.name='Lightning';a.group.add(mesh)
  const hide=from=>{o.scale.setScalar(0);o.updateMatrix();for(let i=from;i<N;i++){mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,hot)}mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
  let n=0,stop=null
  const link=(A,B,r)=>{
    d.subVectors(B,A);const l=d.length()
    o.position.addVectors(A,B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(up,d.normalize())
    for(const [k,c] of [[r,hot],[r*6,haze]]){if(n>=N)return;o.scale.set(k,l*1.03,k);o.updateMatrix();mesh.setMatrixAt(n,o.matrix);mesh.setColorAt(n++,c)}
  }
  function arc(from,to,r,segs,fork=0){
    const A=new T.Vector3(...from),B=new T.Vector3(...to),l=A.distanceTo(B);p.copy(A)
    for(let i=1;i<=segs;i++){
      const k=i/segs,j=l*.085*sin(k*PI)+.05;q.lerpVectors(A,B,k);if(i<segs)q.add(s.set(random()-.5,random()-.5,random()-.5).multiplyScalar(j*2))
      link(p,q,r*(1-.35*k));if(fork&&i%3===1&&i<segs-1)arc(q.toArray(),[q.x+(random()-.5)*l*.35,q.y-random()*l*.3,q.z+(random()-.5)*l*.35],r*.5,3);p.copy(q)
    }
  }
  hide(0)
  return (list,t=.7)=>{
    stop?.();let left=t,tick=0,level=1
    const draw=()=>{n=0;for(const [from,to,r=.05,segs=12] of list)arc(from,to,r,mobile?Math.ceil(segs*.6):segs,1);hide(n)}
    draw();a.flash(1)
    const end=m.each(dt=>{
      left-=dt;tick-=dt
      if(tick<=0){tick=.055;level=.45+.55*random();draw()}
      a.flash(max(0,left/t)**.6*level)
      if(left<=0){a.flash(0);hide(0);stop?.()}
    })
    stop=()=>{end();stop=null;a.flash(0);hide(0)};m.own({free:()=>stop?.()})
  }
}

export function crowd(w,beast,spots,colors){
  const {T,a,m,own,mobile}=w,mat=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.86})),o=new T.Object3D()
  mat.customProgramCacheKey=()=>'kid-crowd'
  mat.onBeforeCompile=s=>{s.vertexShader='attribute float mask;\n'+s.vertexShader.replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nvColor*=mix(vec3(1.),instanceColor,mask);\n#endif')}
  const mesh=own(new T.InstancedMesh(own(beast(T,'kida',mobile)),mat,spots.length));mesh.frustumCulled=false;a.group.add(mesh)
  const set=(t,k)=>{mesh.position.y=k<0?-60:0;k=max(0,k);spots.forEach(([x,y,z,q=0],i)=>{
    o.position.set(x,y+k*.16*abs(sin(t*5.2+i*1.9)),z);o.rotation.set(0,q-PI/2+k*.16*sin(t*3+i),PI/2);o.scale.setScalar(.9+.13*((i*7)%5)/5);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  });mesh.instanceMatrix.needsUpdate=true}
  spots.forEach((_,i)=>mesh.setColorAt(i,new T.Color(colors[(i*5)%colors.length])));set(0,-1)
  let t=0,on=0;const off=m.each(dt=>{if(on>0)set(t+=dt,on)});m.own({free:off})
  return v=>{on=v;if(v<=0)set(t,v)}
}

export function beams(w,list){
  const {T,a,own,mobile}=w
  const g=own(new T.CylinderGeometry(.09,1,1,mobile?14:26,1,true).translate(0,-.5,0))
  const mat=own(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{level:{value:1}},
    vertexShader:`varying float down; varying vec3 ink,eyeN,eyeP;
      void main(){down=-position.y;ink=instanceColor;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);eyeP=p.xyz;
        eyeN=normalize((modelViewMatrix*instanceMatrix*vec4(normalize(vec3(position.x,0.,position.z)),0.)).xyz);gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying float down; varying vec3 ink,eyeN,eyeP; uniform float level;
      void main(){float side=abs(dot(normalize(eyeN),normalize(eyeP)));
        gl_FragColor=vec4(ink,level*.34*pow(max(side,.0001),2.2)*pow(max(1.-down,.0001),1.35)*smoothstep(.2,1.6,-eyeP.z));}`}))
  const mesh=own(new T.InstancedMesh(g,mat,list.length)),o=new T.Object3D(),up=new T.Vector3(0,-1,0)
  list.forEach(([from,to,r,c],i)=>{
    const p=new T.Vector3(...from),q=new T.Vector3(...to).sub(p),l=q.length()
    o.position.copy(p);o.quaternion.setFromUnitVectors(up,q.normalize());o.scale.set(r,l,r);o.updateMatrix()
    mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,new T.Color(c))
  })
  mesh.renderOrder=6;mesh.frustumCulled=false;a.group.add(mesh)
  return v=>{mat.uniforms.level.value=v}
}

export function canvas(w,cw,ch,draw,{lit=false,alpha=false}={}){
  const {T,own,mobile}=w,cv=document.createElement('canvas'),k=mobile?.5:1
  cv.width=Math.round(cw*k);cv.height=Math.round(ch*k)
  const p=cv.getContext('2d');p.scale(k,k);draw(p,cw,ch)
  const map=own(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=mobile?2:4
  return own(lit?new T.MeshBasicMaterial({map,transparent:alpha,toneMapped:false}):new T.MeshStandardMaterial({map,transparent:alpha,roughness:.7}))
}

export function sleepers(w,beast,list,colors){
  const {T,a,m,own,mobile}=w,time={value:0}
  const cloth=key=>{
    const mat=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.86}))
    mat.customProgramCacheKey=()=>'sleeper'+key
    mat.onBeforeCompile=s=>{
      s.uniforms.breath=time
      s.vertexShader='attribute float mask; uniform float breath; varying vec3 weave;\n'+s.vertexShader
        .replace('#include <color_vertex>','vColor=color;\n#ifdef USE_INSTANCING_COLOR\nvColor*=mix(vec3(1.),instanceColor,mask);\n#endif')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nweave=position;transformed.y*=1.+.035*sin(breath*1.7+instanceMatrix[3].x*3.1+instanceMatrix[3].z)*smoothstep(.0,-.5,position.x);')
      s.fragmentShader='varying vec3 weave;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.rgb*=.9+.1*sin(weave.x*310.)*sin(weave.z*290.)*(1.-smoothstep(1.5,5.,length(vViewPosition)));`)
    }
    return mat
  }
  const skin=cloth('kid'),bagged=cloth('bag'),made=[],o=new T.Object3D(),pick=(set,i)=>new T.Color(set[i%set.length])
  for(const kind of ['a','b','c']){
    const mine=list.filter(s=>s.kind===kind)
    if(!mine.length)continue
    for(const [name,mat,set,only] of [['kid',skin,colors.kid,mine.filter(s=>!s.empty)],['bag',bagged,colors.bag,mine]]){
      if(!only.length)continue
      const mesh=own(new T.InstancedMesh(own(beast(T,name+kind,mobile)),mat,only.length))
      only.forEach((s,i)=>{
        o.position.set(s.x,(s.y||0)+.006,s.z);o.rotation.set(0,s.yaw,0);o.scale.setScalar(s.size||1);o.updateMatrix()
        mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,pick(set,s.id*5+(name==='kid'?3:0)))
      })
      mesh.frustumCulled=false;mesh.name=name+kind;a.group.add(mesh);made.push(mesh)
    }
  }
  const stop=m.each(dt=>{time.value+=dt});m.own({free:stop})
  return made
}
