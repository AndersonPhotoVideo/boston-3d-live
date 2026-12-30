import {mergeStatic} from '../vehicles/parts.js'
import {createHouse} from './story-house.js'

export function scenery(m,origin) {
  const {T,scene}=m.game, group=new T.Group(), paints=new Map(), geo=new Map(), maps=[]
  group.position.set(origin.x,origin.y,origin.z)
  group.rotation.y=-origin.turn
  group.userData.indoors=true
  scene.add(group)
  function shape(x,y,z,w,h,d,c,kind='box',parent=group) {
    if(!geo.has(kind))geo.set(kind,kind==='round'?new T.CylinderGeometry(.5,.5,1,16):kind==='ball'?new T.SphereGeometry(.5,12,8):new T.BoxGeometry())
    if(!paints.has(c))paints.set(c,typeof c==='string'&&c.startsWith('+')?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,roughness:.7}))
    const mesh=new T.Mesh(geo.get(kind),paints.get(c))
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh)
    return mesh
  }
  function sign(text,x,y,z,w,h,bg='#12263b',ink='#fff1c8',turn=0) {
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
    const pixels=m.game.city.one?Math.min(m.game.mobile?384:768,Math.max(96,Math.ceil(w*180))):768
    canvas.width=pixels;canvas.height=Math.max(pixels*3/32,Math.round(pixels*h/w))
    ctx.fillStyle=bg;ctx.fillRect(0,0,pixels,canvas.height)
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='900 '+Math.round(canvas.height*.62)+'px Arial'
    ctx.fillText(text,pixels/2,canvas.height*.52,pixels*.943)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide}),g=new T.PlaneGeometry(w,h)
    const p=new T.Mesh(g,mat);p.position.set(x,y,z);p.rotation.y=turn;group.add(p)
    maps.push(map,mat,g)
    return p
  }
  function cluster(x,y,z){const p=new T.Group();p.position.set(x,y,z);group.add(p);return p}
  function batch(first=0){
    const fixed=cluster(0,0,0)
    for(const mesh of group.children.slice(first)){
      if(mesh.isMesh&&!mesh.isInstancedMesh&&mesh.visible&&!mesh.material.map)fixed.add(mesh)
    }
    pack(fixed)
  }
  function pack(fixed){
    mergeStatic(T,fixed)
    const source=new Set(geo.values())
    for(const mesh of fixed.children){
      mesh.castShadow=mesh.receiveShadow=false
      if(!source.has(mesh.geometry))maps.push(mesh.geometry)
    }
  }
  return m.own({shape,sign,group,cluster,batch,pack,free(){group.removeFromParent();for(const o of [...geo.values(),...paints.values(),...maps])o.dispose()}})
}

export function room(m,spot,label,w=18,d=26,style={},start=[0,-2]) {
  const G=m.game,I=G.host.inside,p=G.here(spot),id='pin-'+m.id
  const place={home:G.key,id,label,x:p.x,z:p.z,y:G.ground(p.x,p.z),turn:p.turn+(spot.yaw||0),doors:{out:{x:p.x,z:p.z,yaw:180}}}
  const art=scenery(m,place),{shape,sign}=art, walls=[],floors=[], kit={walls,floors,paths:[],acts:[]}
  const W=w/2,H=style.height||4.5
  const wall=(a,b,y1=H)=>walls.push({a,b,y0:0,y1})
  function solid(x,z,b,l,h=1,c=0x634b38) {
    const X=b/2,Z=l/2,corners=[[x-X,z-Z],[x+X,z-Z],[x+X,z+Z],[x-X,z+Z]]
    corners.forEach((a,i)=>wall(a,corners[(i+1)%4],h))
    return shape(x,h/2,z,b,h,l,c)
  }
  const ring=[[-W,0],[-W,-d],[W,-d],[W,0]]
  floors.push({ring,y:0})
  ring.forEach((a,i)=>wall(a,ring[(i+1)%4]))
  const trim=style.trim||0x45372f, plaster=style.wall||0xd2c5ac
  const custom=G.city.one&&style.shell
  if(!custom){
  shape(0,-.11,-d/2,w,.22,d,style.floor||0x716960)
  for(const side of [-1,1]){
    const x=side*(W+.1), z=side===1?.1:-d-.1
    shape(x,H/2,-d/2,.2,H,d,plaster)
    shape(0,H/2,z,w,H,.2,plaster)
    shape(x-side*.12,.48,-d/2,.08,.96,d,trim)
    shape(0,.48,z-side*.12,w,.96,.08,trim)
    for(let i=2;i<d;i+=4){
      shape(x-side*.16,H/2,-i,.23,H,.32,trim)
      shape(x-side*.12,1.08,-i,.12,.08,4,style.rail||0xb89b6f)
    }
  }
  if(style.open){
    shape(0,H+9,-d/2,w*3,.1,d*3,'+#101829')
    for(const s of [-1,1])for(let z=1;z<d;z+=4){
      shape(s*(W+.8),H+2,-z,1.6,5,4,0x242331)
      for(const y of [H+1,H+3])shape(s*(W-.01),y,-z,.1,1.15,1.45,Math.cos(z*y)>.2?'+#cca870':0x161c22)
      shape(s*(W-.18),H-.3,-z,.39,.32,.42,0x1c2228)
      shape(s*(W-.28),H-.5,-z,.28,.12,.35,'+#fff5cd')
    }
    for(let i=0;i<55;i++)shape((i*3.26)%w-W,.008,-(i*7.43)%d,.7+i%5,.009,.028,0x52494b)
  }
  if(!style.open)shape(0,H+.1,-d/2,w,.2,d,style.ceiling||0x514b45)
  for(let i=2;i<d;i+=4){
    if(!style.open)shape(0,H-.14,-i,w,.27,.21,trim)
    if(!style.open)for(const k of [-1,1])shape(k*w*.25,H-.32,-i,1.8,.09,.29,style.glow||'+#ffedc1')
    shape(0,.004,-i,w,.008,.023,trim)
  }
  }
  if(!custom||!style.noDoor){
  shape(0,1.32,-d+.08,3.3,2.64,.16,trim)
  for(const x of [-.76,.76]){shape(x,1.23,-d+.19,1.44,2.42,.07,style.door||0x42494a);shape(x,1.66,-d+.24,.94,.67,.03,0x779096);shape(x,1,-d+.28,1.18,.07,.08,0xd9b776)}
  sign(label,0,3.05,-d+.26,Math.min(w*.68,6),.62,style.bg)
  }
  const nodes=[]
  for(let x=-W+1;x<W;x+=2)for(let z=-1;z>-d;z-=2)nodes.push([x,z])
  const h=createHouse(m,place,{nodes})
  const space={...art,solid,wall,kit,h,place,W,d,H}
  if(custom)custom(m,space)
  style.build?.(space)
  I.mission(place,art.group,kit,start)
  G.state.pinRoom=h
  m.own({free(){if(I.on?.place===place)I.leave();if(G.state.pinRoom===h)delete G.state.pinRoom}})
  return space
}
