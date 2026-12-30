export function effects(m, targets) {
  const G=m.game,T=G.T, group=new T.Group(), boxes=[], queue=[], pool=[]
  const atHeat=new T.Color(0x941d09)
  const cube=new T.BoxGeometry(), ball=new T.IcosahedronGeometry(1,1), ray=new T.Ray(), at=new T.Vector3()
  group.userData.indoors=true
  G.scene.add(group)
  let next=0
  function spawn(p,c,r,life,vx,vy,vz,kind) {
    const i=next++%80
    let a=pool[i]
    if(!a) {
      a=pool[i]=new T.Mesh(ball,new T.MeshBasicMaterial({transparent:true,depthWrite:false}))
      group.add(a)
    }
    a.geometry=kind==='bit'?cube:ball
    a.visible=true
    a.material.color.set(c)
    a.material.opacity=1
    a.rotation.set(0,0,0)
    a.position.copy(p)
    a.scale.setScalar(r)
    a.userData={life,r,vx,vy,vz,kind,t:0}
  }
  function blast(p,r=6) {
    m.sfx('boom',{at:G.there(p.x,p.z)})
    m.ui?.flash?.('#ffcd75')
    const shock=Math.max(0,1-Math.hypot(p.x-G.me.x,p.z-G.me.z)/(4*r))
    if(!G.reduced&&shock){
      if(m.cut.on)m.cut.shake(.6*shock)
      else if(m.cast?.fight)m.cast.fight.shake=Math.max(m.cast.fight.shake||0,shock)
    }
    for(const a of [...targets,G.me]) {
      const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz)||.01,k=1-d/r
      if(k<=0 || a.down) continue
      if(a===G.me){
        if(!m.cut.on)m.cast.fight.hurt('blast',k*40,dx/d,dz/d)
      }
      else a.hurtBy?.(180*k,dx/d,dz/d,{by:'blast',push:10*k,floor:true})
    }
    if(api.ignite)api.ignite(p,r)
    else spawn(p,0xffedb2,2,.24,0,1,0,'fire')
    for(let i=api.ignite?14:0;i<24;i++){
      const u=Math.sin(i*2.4),v=Math.cos(i*2.4)
      spawn(p,i<7?0xff6111:i<14?0x29252a:0x684435,i<14?.65:.13,i<7?.52:i<14?3:1.1,u*(i<14?2:6),2+Math.random()*5,v*(i<14?2:6),i<7?'fire':i<14?'smoke':'bit')
    }
    const q=p.clone()
    q.y=m.floor(p.x,p.z)+.023
    if(!api.ignite)spawn(q,0x18151a,2,24,0,0,0,'char')
    for(const b of boxes) if(!b.gone && !b.queued && b.center.distanceTo(p)<r*.7 && (b.queued=true)) queue.push([b,.16+Math.random()*.28])
  }
  function breakable(mesh,kind='glass',after) {
    mesh.updateWorldMatrix(true,true)
    const bounds=new T.Box3().setFromObject(mesh),center=bounds.getCenter(new T.Vector3())
    const b={center,mesh,kind,gone:false,ray(o,d){if(kind==="car"){bounds.setFromObject(mesh);bounds.getCenter(center)}return ray.set(o,d).intersectBox(bounds,at)?at.distanceTo(o):-1},hit(){
      if(b.gone)return
      b.gone=true
      mesh.visible=false
      if(['tank','car','drum','charge'].includes(kind)) blast(center)
      else {
        m.sfx(kind==='crate'?'crash':'glass')
        for(let i=0;i<12;i++)spawn(center,kind==='crate'?0x997041:0xc0eef5,.04+Math.random()*.07,.64,Math.sin(i)*2,1+Math.random()*3,Math.cos(i)*2,'bit')
      }
      after?.(b)
    }}
    boxes.push(b)
    return b
  }
  const off=m.each(dt=>{
    for(let i=queue.length-1;i>=0;i--) if((queue[i][1]-=dt)<=0)queue.splice(i,1)[0][0].hit()
    for(const a of pool) if(a.visible) {
      const s=a.userData,k=(s.t+=dt)/s.life
      if(k>=1){a.visible=false;continue}
      a.material.opacity=(1-k)*(s.kind==='smoke'?.52:1)
      if(s.kind==='char'){a.scale.set(s.r,.015,s.r);continue}
      if(s.kind==='fire')a.material.color.lerp(atHeat,1-Math.exp(-dt*5))
      if(s.kind==='bit'){s.vy-=13*dt;a.rotation.x+=8*dt;a.rotation.z+=4*dt}
      else a.scale.setScalar(s.r*(.4+Math.sqrt(k)*2))
      a.position.x+=s.vx*dt;a.position.y+=s.vy*dt;a.position.z+=s.vz*dt
    }
  })
  const api=m.own({boxes,blast,breakable,free(){off();group.removeFromParent();cube.dispose();ball.dispose();for(const a of pool)a.material.dispose()}})
  return api
}
