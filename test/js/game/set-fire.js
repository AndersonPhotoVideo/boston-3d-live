export function ignition(m,group,own,rand){
  const {T,mobile}=m.game
  const n=mobile?128:256,data=new Uint8Array(n*n*4)
  for(let k=4;k<=n;k*=2){
    const grid=Float32Array.from({length:k*k},rand)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const a=x*k/n,b=y*k/n,u=a|0,v=b|0,i=(u+1)%k,j=(v+1)%k
      const s=(a-u)**2*(3-2*(a-u)),t=(b-v)**2*(3-2*(b-v))
      const f=(grid[u+v*k]*(1-s)+grid[i+v*k]*s)*(1-t)+(grid[u+j*k]*(1-s)+grid[i+j*k]*s)*t
      data[(x+y*n)*4]+=Math.round(106*f*(4/k)**.71)
    }
  }
  const noise=own(new T.DataTexture(data,n,n))
  noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true
  const light=new T.PointLight(0xff8937,0,19,1.6)
  group.add(light)
  const systems=[]
  for(let j=0;j<2;j++){
    const size=j?1:1.65,root=new T.Group(),time={value:0},loop={value:0}
    const geo=own(new T.InstancedBufferGeometry()),plane=own(new T.PlaneGeometry(1,1))
    geo.index=plane.index;geo.attributes=plane.attributes
    const count=mobile?23:42,seeds=[]
    for(let i=0;i<count;i++)seeds.push(rand(),rand(),rand(),i/count)
    geo.instanceCount=count;geo.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seeds),4))
    const mat=own(new T.ShaderMaterial({
      uniforms:{noiseMap:{value:noise},time,loop},transparent:true,depthWrite:false,
      vertexShader:`attribute vec4 seed;
        uniform float time,loop;
        varying vec2 q;
        varying vec4 state;
        void main(){
          float smoke=step(.42,seed.w),theta=seed.x*6.283;
          float age=loop>.5?fract(time/(.7+smoke*2.6)+seed.z):max(0.,time-.18*seed.z)/(.68+smoke*2.9+.32*seed.y);
          float a=min(1.,age),rise=smoke*4.+1.6;
          vec3 dir=vec3(sin(theta),0.,cos(theta));
          vec3 p=dir*(.17+seed.y)*sqrt(a)*mix(1.78,.65,loop);
          p.y=a*(rise+seed.z*1.9)+smoke*.36;
          p.x+=sin(a*5.+seed.x)*.47*a;
          float d=(.36+sqrt(a)*(1.6+seed.y*1.9))*(1.+smoke*.42)*mix(1.,.65,loop);
          vec4 view=modelViewMatrix*vec4(p,1.);
          view.xy+=position.xy*d;
          q=uv-.5;state=vec4(age,smoke,seed.x,seed.y);
          gl_Position=projectionMatrix*view;
        }`,
      fragmentShader:`uniform sampler2D noiseMap;
        uniform float time;
        varying vec2 q;
        varying vec4 state;
        void main(){
          float t=state.x;
          if(t>=1.)discard;
          vec2 uv=q*.53+state.zw-vec2(.07,.21)*time;
          float f=texture2D(noiseMap,uv).r+.36*texture2D(noiseMap,uv*2.7).r;
          float edge=1.-length(q)*2.5+(f-.63)*1.28;
          float opacity=smoothstep(0.,.38,edge)*(1.-smoothstep(.49,1.,t))*smoothstep(0.,.09,t);
          float heat=clamp(edge*.78+.58-t*1.23,0.,1.);
          vec3 flame=mix(vec3(.25,.013,.001),vec3(1.6,.18,.009),smoothstep(.04,.47,heat));
          flame=mix(flame,vec3(3.,1.94,.57),smoothstep(.49,.91,heat));
          vec3 soot=vec3(.012,.01,.014)*(.36+f*f*1.8)+vec3(.5,.071,.003)*max(0.,.4-t)*edge;
          gl_FragColor=vec4(mix(flame,soot,state.y),opacity*(1.-state.y*.26));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }))
    const cloud=new T.Mesh(geo,mat)
    cloud.frustumCulled=false;cloud.renderOrder=4;root.add(cloud)
    const sparks=mobile?46:97,lines=own(new T.BufferGeometry()),coords=new T.BufferAttribute(new Float32Array(sparks*6),3)
    const scatter=Array.from({length:sparks},()=>[rand()*6.28,rand()*8+2,rand()*9+2,rand()])
    lines.setAttribute('position',coords)
    const embers=new T.LineSegments(lines,own(new T.LineBasicMaterial({color:0xffad39,transparent:true,blending:T.AdditiveBlending,depthWrite:false})))
    embers.frustumCulled=false;embers.renderOrder=5;root.add(embers)
    root.visible=false;root.scale.setScalar(size);group.add(root)
    systems.push({time,root,loop,scatter,coords,embers})
  }
  const off=m.each(dt=>{
    light.intensity=0
    for(const {time,root,loop,scatter,coords,embers} of systems){
      if(!root.visible)continue
      const t=time.value+=dt
      if(!loop.value&&t>4){root.visible=false;continue}
      const power=loop.value?11+Math.sin(t*12)*3:580*Math.exp(-3.3*t)
      if(power>light.intensity){light.position.copy(root.position);light.position.y+=1.2;light.intensity=power}
      embers.visible=t<1.5||!!loop.value
      if(embers.visible)for(let i=0;i<scatter.length;i++){
        const [angle,r,v,k]=scatter[i]
        for(let j=0;j<2;j++){
          const age=loop.value?(t+k)%1.25:t
          const f=Math.max(0,age-.024*j),d=r*f*(loop.value?.17:1)
          coords.setXYZ(2*i+j,Math.cos(angle)*d,Math.max(-.85,f*(v-f*7.5)),Math.sin(angle)*d)
        }
      }
      coords.needsUpdate=true
    }
  })
  m.own({free:off})
  return (i,x,y,z,burn=false)=>{
    const s=systems[i]
    s.root.position.set(x,y,z);s.root.visible=true;s.time.value=0;s.loop.value=+burn
  }
}