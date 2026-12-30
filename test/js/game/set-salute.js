import {ignition} from './set-fire.js'

export function salute(w,m){
  const {a,T,own,mobile,rand}=w
  const time=a.clock={value:0},fade={value:1},glare=a.glare={value:0},impact=a.impact={value:0}
  const river=m.stage===5
  a.fade=fade
  if(m.stage===6){fade.value=0;return}
  const geom=own(new T.InstancedBufferGeometry()),plane=own(new T.PlaneGeometry(1,1))
  geom.index=plane.index
  geom.attributes={...plane.attributes}
  const sparks=[],tints=[],color=new T.Color()
  const n=mobile?74:142,tail=mobile?4:7
  for(let j=0;j<7;j++){
    color.setHex([0xff4335,0xffc166,0x59baff,0xffea8d,0xff6896,0x72e4ed,0xff8d34][j])
    for(let i=0;i<n;i++){
      const q=2.4*i+rand()*.09,r=.7+.33*rand(),k=rand()
      for(let l=0;l<tail;l++){
        sparks.push(j,q,r,l/tail)
        tints.push(color.r,color.g,color.b,k)
      }
    }
  }
  geom.instanceCount=sparks.length/4
  geom.setAttribute('burst',new T.InstancedBufferAttribute(new Float32Array(sparks),4))
  geom.setAttribute('pigment',new T.InstancedBufferAttribute(new Float32Array(tints),4))
  const mat=own(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time,fade,nearBank:{value:river?1:0}},
    vertexShader:`attribute vec4 burst,pigment;
      uniform float time,fade,nearBank;
      varying vec2 disc;
      varying vec4 tint;
      void main(){
        float j=burst.x,l=burst.w,k=pigment.w;
        float f=time*.275+j*.143;
        float age=fract(f)*3.636;
        float t=max(0.,age-l*.33);
        float q=burst.y;
        float r=burst.z*(8.+mod(j*3.,7.))*(1.-exp(-t*1.5));
        float d=k*2.-1.;
        vec3 dir=vec3(cos(q)*sqrt(1.-d*d),sin(q)*sqrt(1.-d*d),d);
        vec3 p=vec3((j-3.)*11.3+sin(floor(f)*4.7+j)*5.,10.+mod(5.*j,12.)+nearBank*9.,-55.-mod(j*7.,13.)+nearBank*16.);
        p+=dir*r+vec3(t*1.52,-1.36*t*t,0.);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        float flare=exp(-age*9.);
        float light=(1.-smoothstep(1.18+k,3.6,age))*(.84+.16*sin(time*31.+q))*fade;
        float radius=(.47+.43*k+flare*1.4)*(1.-.62*l)*(.64+.36*light);
        vec2 tangent=normalize(dir.xy+vec2(.076,-.19*t)+vec2(.0001));
        eye.xy+=mat2(tangent,vec2(-tangent.y,tangent.x))*position.xy*radius*vec2(1.+3.4*exp(-1.6*t),1.);
        disc=uv*2.-1.;
        tint=vec4(mix(pigment.rgb,vec3(1.,.95,.74),flare+.19*(1.-l)),light*(1.-l)*step(.02,t));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying vec2 disc;
      varying vec4 tint;
      void main(){
        float r=dot(disc,disc);
        float halo=exp(-4.9*r)*.29;
        float core=exp(-48.*r);
        gl_FragColor=vec4(tint.rgb*(1.16+core)+core*.24,tint.a*(core+halo));
      }`}))
  const flowers=new T.Mesh(geom,mat)
  flowers.frustumCulled=false
  a.group.add(flowers)
  const light=own(new T.PointLight(0xffb16a,0,36,1.55))
  if(!mobile)a.group.add(light)
  m.own({free:m.each(dt=>{
    time.value+=dt
    flowers.visible=fade.value>.002
    let peak=0
    for(let j=0;j<7;j++){
      const b=Math.exp(-((time.value*.275+j*.143)%1)*19)*fade.value
      if(b>peak){
        peak=b
        light.position.set((j-3)*4,10,river?-18:-40)
        light.color.setHex([0xff9051,0xffbd55,0x75caff,0xffcc84,0xff84a1,0x72ddee,0xff8d34][j])
      }
    }
    glare.value=peak
    light.intensity=peak*118
  })})
  a.ignite=ignition(m,a.group,own,rand)
}

export function riverMist(w){
  const {a,T,own,mobile,rand}=w
  const density={value:0},time={value:0}
  const g=own(new T.PlaneGeometry(1,1))
  const mat=own(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{density,time},
    vertexShader:`varying vec2 st;
      varying float phase;
      uniform float time;
      void main(){
        st=uv*2.-1.;
        phase=instanceMatrix[3].x;
        vec4 eye=modelViewMatrix*instanceMatrix[3];
        eye.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        eye.x+=time*(.27+.11*sin(phase));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`varying vec2 st;
      varying float phase;
      uniform float time,density;
      float hash(vec2 p){return fract(sin(dot(p,vec2(53.33,71.81)))*7834.46);}
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=st*vec2(4.,2.5)+phase+vec2(-time*.21,time*.11);
        float f=noise(p)+.5*noise(2.7*p)+.25*noise(5.3*p);
        float alpha=smoothstep(.0,.82,1.-dot(st,st)+.49*(f-.97));
        gl_FragColor=vec4(mix(vec3(.09,.12,.19),vec3(.58,.64,.71),f*.51),alpha*density*.56);
      }`}))
  const mist=own(new T.InstancedMesh(g,mat,mobile?12:22)),o=new T.Object3D()
  for(let i=0;i<mist.count;i++){
    o.position.set(rand()*26-15,.34+rand()*1.46,-11.4-rand()*8)
    o.scale.set(6+rand()*5,2.3+rand()*2.69,1);o.updateMatrix();mist.setMatrixAt(i,o.matrix)
  }
  mist.visible=false;mist.frustumCulled=false;mist.renderOrder=3;a.group.add(mist)
  a.mist=(t,v)=>{time.value=t;density.value=v;mist.visible=v>.001}
}
