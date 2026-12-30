import {studio} from './set-surface.js'

export function workshop(m,a,{daylight=true}={}){
  const {T,mobile}=m.game,art=studio(m,a),{own,rand}=art
  const shapes=new Map(),batches=new Map(),paints=new Map(),fixed=a.cluster(0,0,0)
  const tau=Math.PI*2,V=(...v)=>new T.Vector3(...v)
  function shape(id,make){
    if(!shapes.has(id))shapes.set(id,own(make()))
    return shapes.get(id)
  }
  function paint(kind){
    if(typeof kind==='object')return kind
    if(!paints.has(kind)){
      const metal=kind==='gold'
      const mat=kind==='glow'?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial({roughness:metal?.26:kind==='wood'?.39:.68,metalness:metal?.45:0,side:kind==='cloth'?T.DoubleSide:T.FrontSide})
      if(metal){
        mat.onBeforeCompile=s=>{
          s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 R=reflect(-normalize(vViewPosition),normal);
            float shine=pow(abs(sin(atan(R.x,R.z)*3.+R.y)),18.);
            outgoingLight+=vec3(1.,.58,.17)*(.17+shine*.91+.44*pow(abs(R.y),12.));
            #include <opaque_fragment>`)
        }
      }
      if(kind==='wood'||kind==='stone'){
        mat.customProgramCacheKey=()=>'carved-'+kind+daylight
        mat.onBeforeCompile=s=>{
          s.vertexShader='varying vec3 roomPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroomPoint=(instanceMatrix*vec4(position,1.)).xyz;')
          s.fragmentShader='varying vec3 roomPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 p=roomPoint;
            float phase=p.z-.46*p.x+p.y*.86;
            float window=1.-smoothstep(.62,1.08,abs(mod(phase+.5,3.)-1.5));
            float light=window*smoothstep(-4.,7.,p.x)*smoothstep(.04,.12,fract(phase*1.62))*(1.-smoothstep(3.7,6.6,p.y));
            float rough=fract(sin(dot(floor(p*138.),vec3(.62,7.24,1.76)))*482.27);
            float grain=sin(p.y*177.+sin(p.x*6.+p.z*4.)*3.+sin(p.y*34.)*2.);
            float ao=.48+.41*smoothstep(0.,1.,p.y)+.08*cos(p.z*2.094);
            outgoingLight*=ao*(.89+.18*rough${kind==='wood'?'+.094*grain':''})*vec3(1.,.91,.87);
            outgoingLight+=diffuseColor.rgb*light*vec3(${daylight?'1.62,.97,.42':'0.,0.,0.'});
            vec3 R=reflect(-normalize(vViewPosition),normal);
            outgoingLight+=vec3(.38,.19,.069)*pow(abs(sin(3.*atan(R.z,R.x)+R.y)),28.)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
            #include <opaque_fragment>`)
        }
      }
      paints.set(kind,own(mat))
    }
    return paints.get(kind)
  }
  function put(g,x,y,z,w,h,d,c,kind='stone',parent=a.group){
    const mat=paint(kind)
    const key=g.id+':'+mat.id+':'+parent.id
    if(!batches.has(key))batches.set(key,{g,mat,parent,items:[]})
    const o=new T.Object3D()
    o.position.set(x,y,z);o.scale.set(w,h,d)
    batches.get(key).items.push([o,new T.Color(c)])
    return o
  }
  function profile(id,points,depth=1,bevel=.014){
    return shape(id,()=>{
      const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
      return new T.ExtrudeGeometry(path,{depth,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:mobile?1:2,curveSegments:mobile?6:12}).translate(0,0,-depth/2)
    })
  }
  const board=profile('board',[[-.48,-.48],[.48,-.48],[.48,.48],[-.48,.48]],.96,.02)
  const rail=(...p)=>put(board,...p)
  function turned(id,points,n=16){
    return shape(id,()=>new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),mobile?Math.max(6,Math.ceil(n*.6)):n))
  }
  const rod=turned('shaft',[[0,-.5],[.44,-.5],[.5,-.47],[.5,.47],[.44,.5],[0,.5]],10)
  const shaft=(...p)=>put(rod,...p)
  const oval=shape('oval',()=>new T.IcosahedronGeometry(.5,mobile?0:1))
  const bud=(...p)=>put(oval,...p)
  function tube(id,points,r,n=20){
    return shape(id,()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),mobile?Math.ceil(n*.65):n,r,mobile?4:7,false))
  }
  function grid(id,n,k,fn){
    return shape(id,()=>{
      const geo=new T.PlaneGeometry(1,1,n,k),{position:p,uv}=geo.attributes,colors=[]
      for(let i=0;i<p.count;i++){
        const [x,y,z,b=1]=fn(uv.getX(i),uv.getY(i))
        p.setXYZ(i,x,y,z);colors.push(b,b,b)
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      geo.computeVertexNormals()
      return geo
    })
  }
  function custom(g,mat,x=0,y=0,z=0,parent=a.group){
    const mesh=new T.Mesh(g,mat)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  function obstacle(x,z,w,d,h){
    const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+w*.5*u,z+d*.5*v])
    pts.forEach((p,i)=>a.wall(p,pts[(i+1)%4],h))
    art.shadows.push([x,z,w*.45,d*.45])
  }
  function finish(){
    for(const {g,mat,items,parent} of batches.values()){
      const mesh=own(new T.InstancedMesh(g,mat,items.length))
      items.forEach(([o,c],i)=>{
        o.updateMatrix()
        mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,c)
        o.removeInstance=()=>{mesh.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));mesh.instanceMatrix.needsUpdate=true}
      })
      parent.add(mesh)
    }
    batches.clear()
    if(fixed.children.length)a.pack(fixed)
    art.finish()
  }
  function spill(x,y,z,color,w=1){
    art.part(x,y,z,w,w,1,color,'halo')
  }
  function scatter(n,colors,size,init,sharp=false){
    const fragment=sharp?profile('shard',[[-.52,-.31],[.5,.12],[-.29,.41]],.043,0):oval
    const mesh=own(new T.InstancedMesh(fragment,paint(sharp?'gold':'stone'),n)),o=new T.Object3D()
    mesh.frustumCulled=false
    a.group.add(mesh)
    const shards=Array.from({length:n},(_,i)=>{
      mesh.setColorAt(i,new T.Color(colors[i%colors.length]))
      return [...init(i),size*(.36+rand()),rand()*tau]
    })
    function step(t){
      shards.forEach(([x,y,z,u,v,w,r,q],i)=>{
        const k=Math.min(t,(v+Math.sqrt(v*v+19.6*y))/9.8)
        o.position.set(x+u*k,Math.max(.026,y+v*k-4.9*k*k),z+w*k)
        o.rotation.set(k===t?q+t*5:sharp?Math.PI/2:0,k===t?q-t*.2:sharp?0:q,k===t?q-t*7:sharp?q:0)
        o.scale.set(r,sharp?r*.59:.015,r*.47);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
      })
      mesh.instanceMatrix.needsUpdate=true
    }
    mesh.visible=false
    return (settled=false)=>{
      mesh.visible=true
      if(settled)return step(3)
      let t=0
      step(0)
      const stop=m.each(dt=>{step(t+=dt);if(t>2.5)stop()})
      m.own({free:stop})
    }
  }
  return {...art,T,mobile,a,put,shape,paint,profile,turned,tube,grid,rail,shaft,bud,custom,obstacle,finish,spill,scatter,fixed}
}
