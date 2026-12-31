export const layers = ['ground','river','parks','ponds','paths','street opening','roads','gutters','kerbs','markings-white','markings-yellow'];
const shellLayer=layers.length;
export const width = layer => layer===shellLayer ? 9 : layer===8 ? 11 : layer===7 ? 6 : layer===5 ? 3 : 5;

export function encode({groups,items},district) {
  const data=[];
  function write(v) {
    if (!Number.isInteger(v)) throw Error('Invalid tile value '+v);
    let n=(v<<1)^(v>>31);
    while (n>>>7) { data.push((n&127)|128); n>>>=7; }
    data.push(n);
  }
  write(district);write(groups.size);
  for(const [layer,{a,I}] of groups) {
    const w=width(layer);
    write(layer);write(a.length/w);write(I.length);
    for(let k=0;k<w;k++) {
      let v=0;
      for(let i=k;i<a.length;i+=w) { write(a[i]-v);v=a[i]; }
    }
    let last=0;
    for(const i of I) { write(i-last);last=i; }
  }
  write(items.length);
  for(const p of items) for (const v of p) write(v);
  return Uint8Array.from(data);
}
export function packShell(a,I) {
  return encode({groups:new Map([[shellLayer,{a,I}]]),items:[]},0);
}

export function decode(buffer, add, place) {
  const bytes=new Uint8Array(buffer);
  let at=0;
  function read() {
    let n=0, b=0, shift=0;
    do {
      if (at>=bytes.length||shift>28) throw Error('Invalid street tile');
      b=bytes[at++]; n|=(b&127)<<shift; shift+=7;
    } while (b&128);
    return (n>>>1)^-(n&1);
  }
  while (at<bytes.length) {
    const district=read(), count=read();
    for (let g=0;g<count;g++) {
      const layer=read(), n=read(), m=read(), w=width(layer);
      const a=new Int32Array(n*w), I=n>65535?new Uint32Array(m):new Uint16Array(m);
      for (let k=0;k<w;k++) {
        let v=0;
        for (let i=k;i<a.length;i+=w) a[i]=v+=read();
      }
      let last=0;
      for (let i=0;i<m;i++) I[i]=last+=read();
      add(district,layer,a,I);
    }
    for (let i=read();i>0;i--) {
      const v=read(), x=read()/1000, z=read()/1000, y=read()/10000, rot=read()/100000;
      const p={x,z,y,rot};
      if (v>=0) Object.assign(p,{v,s:read()/10000,tint:[read()/10000,read()/10000,read()/10000]});
      else p.tall=v===-2;
      place(district,p);
    }
  }
}

export function geometry(T,layer,a,I) {
  const w=width(layer), n=a.length/w;
  const g=new T.BufferGeometry();
  function attribute(name,size,fill,Type=Float32Array) {
    const data=new Type(n*size);
    for (let i=0;i<n;i++) fill(data,i*size,i*w);
    g.setAttribute(name,new T.BufferAttribute(data,size,Type!==Float32Array));
  }
  attribute('position',3,(b,j,i)=>{b[j]=a[i]/1000;b[j+1]=a[i+2]/10000;b[j+2]=a[i+1]/1000;});
  if (layer!==5&&layer!==7) {
    attribute('uv',2,(b,j,i)=>{b[j]=a[i+3]/1000;b[j+1]=a[i+4]/1000;});
    attribute('normal',3,(b,j,i)=>{
      if(layer===8) {b[j]=a[i+5];b[j+1]=a[i+6];b[j+2]=a[i+7];}
      else b[j+1]=127;
    },Int8Array);
  }
  if (layer===7||layer===8) attribute('color',3,(b,j,i)=>{for(let k=0;k<3;k++) b[j+k]=a[i+w-3+k];},Uint8Array);
  g.setIndex(new T.BufferAttribute(I,1));
  g.computeBoundingSphere();
  return g;
}
