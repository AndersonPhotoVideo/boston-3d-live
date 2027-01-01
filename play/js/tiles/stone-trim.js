import { microFinish } from '../surfaces.js';
export function stoneTrim(T,mobile,light) {
  const material=microFinish(T,new T.MeshStandardMaterial({roughness:.84}),{scale:1.5,slope:.28,tone:.09,rough:.1,pits:.12,wave:.03});
  const matrix=new T.Matrix4(),color=new T.Color();
  return group=>{
    const walls=[];
    let count=0;
    for(const m of group.children) if(m.userData.sills) {
      for(const wall of m.userData.sills) {
        const [x,,z,u,,v,H,bay,floor,,,,first]=wall;
        const length=Math.hypot(u-x,v-z);
        const cols=Math.round(length/bay),end=Math.min(Math.round(H/floor),mobile?first+3:8);
        if(!cols||end<=first) continue;
        walls.push({wall,length,cols,end});
        count+=2*cols*(end-first);
      }
      delete m.userData.sills;
    }
    if(!count) return 0;
    const geometry=new T.BoxGeometry().translate(0,.5,.5);
    geometry.setIndex(Array.from(geometry.index.array.subarray(0,30)));
    geometry.clearGroups();
    const mesh=new T.InstancedMesh(geometry,material,count);
    mesh.name='Stone sills and lintels';
    mesh.castShadow=!mobile;
    mesh.receiveShadow=true;
    let n=0;
    for(const {wall,length,cols,end} of walls) {
      const [x,y,z,u,h,v,,bay,floor,w,height,trim,first]=wall;
      const dx=(u-x)/length,dz=(v-z)/length,grade=(h-y)/length;
      const width=bay*w+.26,off=floor*(1-height)*.5;
      color.set(trim);
      for(let i=0;i<cols;i++) {
        const along=(i+.5)*bay;
        const px=x+dx*along,py=y+grade*along,pz=z+dz*along;
        for(let j=first;j<end;j++) for(let top=0;top<2;top++) {
          const bottom=py+j*floor+(top?floor-off:off-.17);
          matrix.set(dx*width,0,-dz*.13,px,grade*width,.18,0,bottom,dz*width,0,dx*.13,pz,0,0,0,1);
          mesh.setMatrixAt(n,matrix);
          mesh.setColorAt(n++,color);
        }
      }
    }
    mesh.computeBoundingSphere();
    geometry.addEventListener('dispose',()=>mesh.dispose());
    light.wire(mesh);
    group.add(mesh);
    return count*geometry.index.count/3;
  };
}
