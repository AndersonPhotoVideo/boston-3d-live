const FILE=new URL('../../assets/game/dinos.bin.gz',import.meta.url)
let asked=null,meta=null,raw=null

export function dinosaurs(){
  return asked||=fetch(FILE).then(async r=>{
    if(!r.ok)throw Error('dinosaurs '+r.status)
    let data=await r.arrayBuffer()
    if(new Uint8Array(data,0,1)[0]===31)data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    const n=new DataView(data).getUint32(0,true)
    meta=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n)));raw=[data,4+n]
  }).catch(e=>{asked=null;throw e})
}
export function beast(T,name,mobile){
  const {lo,hi,n,t,at}=meta[name+(mobile?1:0)],[data,base]=raw,from=base+at
  const p=new Uint16Array(data,from,n*3),o=new Int8Array(data,from+n*6,n*2),c=new Uint8Array(data,from+n*8,n*3)
  const position=new Float32Array(n*3),normal=new Float32Array(n*3),color=new Float32Array(n*3),ink=new T.Color()
  for(let i=0;i<n;i++){
    for(let k=0;k<3;k++)position[i*3+k]=lo[k]+p[i*3+k]/65535*(hi[k]-lo[k])
    let x=o[i*2]/127,y=o[i*2+1]/127
    const z=1-Math.abs(x)-Math.abs(y)
    if(z<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)]
    const l=Math.hypot(x,y,z)
    normal.set([x/l,y/l,z/l],i*3)
    ink.setRGB(c[i*3]/255,c[i*3+1]/255,c[i*3+2]/255,T.SRGBColorSpace);ink.toArray(color,i*3)
  }
  const g=new T.BufferGeometry()
  if(/^(kid|bag)/.test(name)){
    const mask=new Float32Array(n)
    for(let i=0;i<n;i++)mask[i]=c[i*3]===c[i*3+1]&&c[i*3]===c[i*3+2]?1:0
    g.setAttribute('mask',new T.BufferAttribute(mask,1))
  }
  g.setAttribute('position',new T.BufferAttribute(position,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,3))
  g.setAttribute('color',new T.BufferAttribute(color,3))
  g.setIndex(new T.BufferAttribute(new Uint16Array(data.slice(from+n*11+n*11%2,from+n*11+n*11%2+t*6)),1))
  return g
}
