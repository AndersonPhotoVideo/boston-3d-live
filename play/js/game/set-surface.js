export function studio(m,a){
  const {T,mobile}=m.game,owned=new Set(),materials=new Map(),batches=new Map(),lights=[],shadows=[]
  const own=o=>{owned.add(o);return o}
  m.own({free(){for(const o of owned)o.dispose()}})
  let seed=7325
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function finish(){
    for(const [kind,items] of batches){
      const shape=kind==='flag'?new T.ConeGeometry(.5,1,3):kind==='halo'?new T.PlaneGeometry():kind==='leaf'?new T.OctahedronGeometry(.5):kind==='pipe'||kind==='steel'||kind==='brass'?new T.CylinderGeometry(.5,.5,1,kind==='steel'?24:12):kind==='globe'||kind==='bulb'?new T.SphereGeometry(.5,10,7):new T.BoxGeometry()
      const mat=kind==='halo'?new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`varying vec2 disk; varying vec3 tint;
          void main(){
            disk=uv*2.-1.;
            tint=instanceColor;
            vec4 eye=modelViewMatrix*instanceMatrix[3];
            eye.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
            gl_Position=projectionMatrix*eye;
          }`,
        fragmentShader:`varying vec2 disk; varying vec3 tint;
          void main(){
            float v=max(0.,1.-length(disk));
            gl_FragColor=vec4(tint,v*v);
          }`
      }):kind==='lit'||kind==='bulb'?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial({roughness:.59})
      if(kind==='steel'||kind==='brass'){
        mat.roughness=.32
        mat.metalness=.61
        mat.customProgramCacheKey=()=>'cellar-'+kind
        mat.onBeforeCompile=s=>{
          s.vertexShader='varying vec3 metalPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmetalPos=position;')
          s.fragmentShader='varying vec3 metalPos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 ref=reflect(-normalize(vViewPosition),normal);
            float az=atan(ref.x,ref.z);
            float grain=fract(sin(dot(floor(metalPos*195.),vec3(9.44,5.47,36.48)))*4319.4);
            float glints=pow(abs(sin(az*3.1+.87)),24.)+.38*pow(abs(sin(az*7.)),46.);
            vec3 sky=mix(vec3(.019,.017,.02),vec3(.16,.21,.32),smoothstep(-.1,.75,ref.y));
            vec3 strip=mix(vec3(.39,.48,.7),vec3(1.5,.77,.28),.5+.5*sin(az*2.));
            outgoingLight+=(sky+strip*glints*(.62+.48*grain))*diffuseColor.rgb;
            outgoingLight*=.61+.36*grain;
            ${kind==='brass'?'outgoingLight+=vec3(.33,.16,.033)*(.25+glints);':''}
            #include <opaque_fragment>`)
        }
      }
      const mesh=own(new T.InstancedMesh(own(shape),own(mat),items.length))
      for(let i=0;i<items.length;i++){
        const [o,c]=items[i]
        o.updateMatrix()
        mesh.setMatrixAt(i,o.matrix)
        mesh.setColorAt(i,new T.Color(c))
        if(o.userData.breakable)o.userData.remove=()=>{
          mesh.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0))
          mesh.instanceMatrix.needsUpdate=true
        }
      }
      a.group.add(mesh)
    }
    batches.clear()
  }
  function part(x,y,z,w,h,d,c,kind='box'){
    if(!batches.has(kind))batches.set(kind,[])
    const o=new T.Object3D()
    o.position.set(x,y,z);o.scale.set(w,h,d)
    batches.get(kind).push([o,c])
    return o
  }
  function texture(data,n,color=false){
    const t=own(new T.DataTexture(data,n,n))
    if(color)t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
    t.anisotropy=mobile?2:4;t.needsUpdate=true
    return t
  }
  function material(type,hex){
    const key=type+hex
    if(materials.has(key))return materials.get(key)
    const n=mobile?256:512,count=n*n,albedo=new Uint8ClampedArray(count*4),normal=new Uint8ClampedArray(count*4),height=new Float32Array(count)
    const table=Float32Array.from({length:65536},rand)
    function noise(x,y,k){
      const u=x*k,v=y*k,i=u|0,j=v|0,s=u-i,t=v-j,b=(i+1)%k,d=(j+1)%k
      return (table[i+256*j]*(1-s)+table[b+256*j]*s)*(1-t)+(table[i+256*d]*(1-s)+table[b+256*d]*s)*t
    }
    const diner=type==='diner',ward=type==='ward',glaze=type==='glaze',ballast=type==='ballast',brick=type==='brick'||glaze,grow=type==='grow',road=type==='road'||grow||ballast,inlay=type==='inlay',parquet=type==='parquet'||inlay,wood=type==='wood'||parquet,block=type==='block',onyx=type==='onyx'||ward,stone=type==='marble'||block||onyx,shop=type==='shop',subway=type==='transit'||diner,tile=type==='tile'||stone||subway
    const red=hex>>16,green=hex>>8&255,blue=hex&255
    for(let i=0;i<count;i++){
      const u=i%n/n,v=(i/n|0)/n,p=i*4,f=rand()-.5
      const mottling=noise(u,v,8)*.48+noise(u,v,32)*.32+noise(u,v,128)*.2
      let h=mottling*.29+f*.055,tone=.65+mottling*.7+f*.12,grey=0,rough=.81
      if(brick||tile||wood){
        const rows=brick?24:wood?16:6,cols=brick?8:wood?2:6
        const y=v*rows,x=u*cols+(brick?(y|0)%2*.5:wood?table[y|0]:0)
        const dx=Math.abs(x-Math.round(x)),dy=Math.abs(y-Math.round(y))
        const edge=Math.min(dx*rows/cols,dy)+(mottling-.5)*(brick?.08:.008)
        const bevel=Math.max(0,Math.min(1,(edge-(brick?.026:.002))*(brick?22:90)))
        const variation=table[(x|0)%cols+32*(y|0)]-.5
        h=h*(brick?.9:.21)+bevel*(brick?.54:.13)
        tone=(tone+variation*(brick?.51:.16))*(.42+.58*bevel)
        if(brick)grey=(1-bevel)*(47+36*mottling)
        if(glaze){
          const streak=noise(u,(v*.09+.49),64)*.55+noise(u,v,8)*.45
          const grime=Math.min(1,Math.max(0,(streak-.5)*4.8))
          tone*=1-.67*grime
          grey*=-.21
          rough=.23+.28*grime+.25*mottling
          h*=.4
        }
        if(subway){
          const band=(y|0)===0||(x|0)===0
          if(band)grey=24*bevel
          else tone*=.84
          rough=.36+.32*mottling
        }
        if(stone){
          const vein=Math.abs(Math.sin(19*u+31*v+noise(u,v,4)*7+mottling*2))
          tone=(.93+variation*.12+.12*mottling-.24*Math.exp(-vein*13))*(.57+.43*bevel)
          rough=.22+.22*mottling
        }
        if(diner){rough=.18+.24*mottling;tone*=.72+.43*variation;grey*=.14}
        if(ward){rough=.19+.16*mottling;tone=.71+.37*mottling+f*.08+.11*bevel;h*=.31}
        if(block){tone=.79+.31*mottling+variation*.053+f*.16;rough=.42+.15*mottling}
        if(wood){tone+=.074*Math.sin(520*v+noise(u,v,8)*14)+.05*f;rough=.4}
      }
      if(inlay){
        const X=(u+v)*16,Y=(u-v+2)*16,i=Math.floor(X),j=Math.floor(Y),across=(i-j+64)%8<4
        const x=across?X:Y,y=across?Y:X,course=Math.floor(y)
        const row=across?course:course+1,k=Math.floor((x-row)/8)
        const edge=Math.min(y-course,1-y+course,x-row-8*k,row+8*k+4-x)
        const bevel=Math.min(1,Math.max(0,edge*19)),board=table[(row&7)*16+(k&7)+(across?0:128)]
        tone=(.72+.47*board+.12*mottling+.065*Math.sin(46*y+4*noise(u,v,16)))*(.48+.52*bevel)
        rough=.29+.14*board
        h=.071*bevel+.021*mottling+.004*f
      }
      if(type==='carpet'){
        const X=u*16,Y=v*32,a=table[(X|0)+40*(Y|0)],b=table[((u*64)|0)+70*((v*64)|0)]
        tone=.62+.30*mottling+f*.42+(a>.66?.24:a<.2?-.2:0)*(b>.3?1:.25)
        grey=a<.2?9:0;rough=.97;h=f*.5+mottling*.2
      }
      if(type==='eggshell'){tone=.945+.072*mottling+f*.015;h*=.13}
      if(shop){
        rough=.28+.28*mottling
        tone=.65+.52*mottling+.15*f
        h*=.14
      }
      if(road){
        const wet=Math.min(1,Math.max(0,(noise(u,v,4)*.47+mottling*.53-.56)*13))
        rough=.79-.63*wet
        h=(mottling*.45+f*.19)*(1-.85*wet)
        tone=(.49+.96*mottling+f*.63)*(1-.41*wet)
      }
      height[i]=h
      albedo[p]=red*tone+grey;albedo[p+1]=green*tone+grey;albedo[p+2]=blue*tone+grey;albedo[p+3]=255
      normal[p+3]=rough*255
    }
    for(let i=0;i<count;i++){
      const j=i*4,x=i%n,k=n/224
      const dx=(height[x?i-1:i+n-1]-height[x<n-1?i+1:i-n+1])*k,dy=(height[(i+count-n)%count]-height[(i+n)%count])*k
      const l=127/Math.hypot(dx,dy,1)
      normal[j]=128+dx*l;normal[j+1]=128+dy*l;normal[j+2]=128+l
    }
    const map=texture(new Uint8Array(albedo.buffer),n,true),relief=texture(new Uint8Array(normal.buffer),n)
    const mat=own(new T.MeshStandardMaterial({map,normalMap:relief,roughness:1,vertexColors:true}))
    mat.customProgramCacheKey=()=>type
    mat.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor = texture2D(normalMap,vNormalMapUv).a;')
      if(road||stone||subway||shop||parquet){
        s.vertexShader='varying vec3 floorPos; varying vec3 eyeLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorPos=position;eyeLocal=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;')
        s.fragmentShader='varying vec3 floorPos; varying vec3 eyeLocal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 ray=normalize(floorPos-eyeLocal);
          vec2 grain=texture2D(normalMap,vNormalMapUv).xy-.5;
          vec2 refl=floorPos.xy+(ray.xy+grain*.55)*3.1/max(.13,-ray.z);
          float slick=1.-roughnessFactor;
          vec2 off=vec2(abs(refl.x)-${road?'10.1':'9.6'},mod(refl.y+3.5,7.)-3.5);
          float streak=exp(-dot(off*vec2(.65,1.4),off*vec2(.65,1.4)));
          ${road&&!grow&&!ballast?`float across=mod(refl.x+.575,1.15)-.575;
          float depth=abs(mod(refl.y+10.,12.)-6.);
          streak+=.52*exp(-across*across*68.-depth*depth*.63);
          vec2 rear=vec2(mod(refl.x+1.55,3.1)-1.55,refl.y+15.5);
          streak+=.73*exp(-dot(rear*vec2(1.9,.49),rear*vec2(1.9,.49)));`:''}
          ${stone?`vec2 lightDir=vec2(abs(refl.x)-4.,mod(refl.y+3.1,6.4)-3.2);
          streak+=1.46*exp(-dot(lightDir*vec2(2.5,.65),lightDir*vec2(2.5,.65)));`:''}
          ${subway?`streak=exp(-pow(abs(refl.x-2.26)*1.42,2.))*.95+exp(-pow(abs(refl.x+3.6)*1.73,2.))*.55;`:''}
          ${subway?`streak*=.58;`:''}
          ${parquet?`vec2 panel=vec2(abs(refl.x)-3.45,mod(refl.y+2.1,4.2)-2.1);
          streak=.86*exp(-dot(panel*vec2(1.82,.95),panel*vec2(1.82,.95)))+.29*exp(-pow(2.5*abs(abs(refl.x)-1.63),2.));`:''}
          ${shop?`vec2 track=vec2(abs(refl.x)-4.33,mod(refl.y+1.44,2.87)-1.435);
          streak=.53*exp(-dot(track*vec2(3.,1.32),track*vec2(3.,1.32)))+.42*exp(-abs(abs(refl.x)-1.3)*8.);`:''}
          ${diner||ward?`vec2 strip=vec2(abs(refl.x)-2.04,mod(refl.y+1.5,3.15)-1.575);
          streak=1.54*exp(-dot(strip*vec2(4.9,1.02),strip*vec2(4.9,1.02)));
          outgoingLight+=slick*slick*vec3(.76,.164,.058)*exp(-abs(refl.x+3.7)*3.5);
          outgoingLight+=slick*vec3(.174,.295,.421)*exp(-abs(refl.x+2.88)*1.62);`:''}
          float rim=pow(1.-abs(ray.z),3.);
          outgoingLight+=slick*slick*(.37+rim)*(${grow?'vec3(.05,.014,.058)':road?'vec3(.017,.041,.084)+vec3(2.7,1.21,.31)*streak':'vec3(.06,.05,.041)+vec3(1.1,.95,.65)*streak'});
          ${ballast?`vec2 lamp=vec2(refl.x-3.21,mod(refl.y-.5,4.)-2.);
          outgoingLight+=slick*(.32+rim)*vec3(1.52,.65,.19)*exp(-dot(lamp*vec2(1.92,.81),lamp*vec2(1.92,.81)));
          outgoingLight+=slick*vec3(.014,.049,.063)*(.72+rim);`:''}
          ${grow?`vec2 bay=vec2(abs(refl.x)-4.,mod(refl.y+1.5,6.)-3.);
          float violet=exp(-dot(bay*vec2(1.,.61),bay*vec2(1.,.61)));
          outgoingLight+=slick*(.46+rim)*(vec3(.92,.068,1.46)*violet+vec3(1.,.4,.11)*exp(-abs(refl.x)*3.));`:''}
          ${block?`vec2 projected=vec2(floorPos.x-.42*floorPos.y+1.8,floorPos.y+.21*floorPos.x);
          float window=1.-smoothstep(.71,.83,abs(mod(projected.x+1.1,2.2)-1.1));
          float bars=smoothstep(.02,.12,fract(projected.x*3.6))*smoothstep(.04,.12,fract(projected.y*.71));
          float falloff=(1.-smoothstep(2.6,3.1,abs(projected.x)))*(1.-smoothstep(3.8,4.4,abs(projected.y-3.)));
          outgoingLight+=diffuseColor.rgb*vec3(4.5,3.46,2.56)*window*bars*falloff;`:stone&&!onyx?`vec2 sun=floorPos.xy+vec2(0.,floorPos.x*.34);
          float span=mod(sun.y+2.7,7.)-3.5;
          float bars=step(.088,fract((span+.34)*1.18))*step(.067,fract(floorPos.x*.56));
          outgoingLight+=diffuseColor.rgb*vec3(3.3,2.6,1.7)*bars*(1.-smoothstep(1.3,1.83,abs(span)))*(1.-smoothstep(-7.,7.,floorPos.x));`:''}
          #include <opaque_fragment>`)
      }
    }
    materials.set(key,mat)
    return mat
  }
  function surface(type,hex,x,y,z,w,h,turn=0,scale=3.6,base=[1,1,1]){
    const spacing=mobile?.48:.3,geo=own(new T.PlaneGeometry(w,h,Math.ceil(w/spacing),Math.ceil(h/spacing)))
    const mesh=new T.Mesh(geo,material(type,hex))
    mesh.position.set(x,y,z)
    if(turn==='floor')mesh.rotation.x=-Math.PI/2
    else if(turn==='ceiling')mesh.rotation.x=Math.PI/2
    else if(turn==='vault'){
      const pos=geo.attributes.position
      for(let i=0;i<pos.count;i++){
        const t=pos.getX(i)*Math.PI/w
        pos.setXYZ(i,a.W*Math.sin(t),(a.H-y)*Math.cos(t),pos.getY(i))
      }
      geo.computeVertexNormals()
    }else mesh.rotation.y=turn
    mesh.updateMatrix()
    const {position,uv}=geo.attributes,p=new T.Vector3(),rgb=[]
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrix)
      if(type==='parquet')uv.setXY(i,uv.getY(i)*h/scale,uv.getX(i)*w/scale)
      else uv.setXY(i,uv.getX(i)*w/scale,uv.getY(i)*h/scale)
      const edge=turn==='vault'?Math.min(p.y-y,-p.z,a.d+p.z):Math.min(w/2-Math.abs(position.getX(i)),h/2-Math.abs(position.getY(i)))
      let ao=(.55+.45*Math.min(1,edge*1.7))*(.9+.1*Math.sin(p.x*2+p.z*.8+p.y*.31)+.12*rand())
      if(turn==='floor')for(const [u,v,b,d] of shadows){
        const t=Math.max(0,Math.abs(p.x-u)-b),l=Math.max(0,Math.abs(p.z-v)-d)
        ao*=1-.86*Math.exp(-6*(t*t+l*l))
      }
      let [r,g,b]=base
      for(const [u,v,l,radius,c] of lights){
        const dx=p.x-u,dy=p.y-v,dz=p.z-l
        const f=Math.max(0,1-(dx*dx+dy*dy+dz*dz)/(radius*radius))**3
        r+=c[0]*f;g+=c[1]*f;b+=c[2]*f
      }
      rgb.push(r*ao,g*ao,b*ao)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    a.group.add(mesh)
    return mesh
  }
  return {part,surface,finish,own,rand,lights,shadows}
}