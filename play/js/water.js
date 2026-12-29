import * as T from 'three';

// Distance bands around actual contact lines, not the edges of the map crop.
export function contactMap(lines) {
  if (!lines.length) return null;
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for (const [x,z,u,v,w] of lines) {
    x0=Math.min(x0,x-w-4,u-w-4); z0=Math.min(z0,z-w-4,v-w-4);
    x1=Math.max(x1,x+w+4,u+w+4); z1=Math.max(z1,z+w+4,v+w+4);
  }
  const canvas=document.createElement('canvas');
  const pixels=d=>Math.min(2048,T.MathUtils.ceilPowerOfTwo(d*1.8));
  canvas.width=pixels(x1-x0); canvas.height=pixels(z1-z0);
  const g=canvas.getContext('2d');
  g.scale(canvas.width/(x1-x0),canvas.height/(z1-z0));
  g.translate(-x0,-z0);
  g.lineCap='round';
  for (const [margin,shade] of [[3,'#333'],[1.55,'#888'],[.75,'#fff']]) {
    g.strokeStyle=shade;
    for (const [x,z,u,v,w] of lines) {
      g.lineWidth=w+margin;
      g.beginPath(); g.moveTo(x,z); g.lineTo(u,v); g.stroke();
    }
  }
  const {width,height}=canvas, mask=new Uint8Array(width*height);
  for (let y=0;y<height;y+=128) {
    const {data}=g.getImageData(0,y,width,Math.min(128,height-y));
    for (let i=0,j=y*width;i<data.length;i+=4) mask[j++]=data[i];
  }
  canvas.width=canvas.height=0;
  const texture=new T.DataTexture(mask,width,height,T.RedFormat);
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return {texture,box:new T.Vector4(x0,z0,1/(x1-x0),1/(z1-z0))};
}

// Refine only within reach of the eye. Both neighbours make the same split
// decision on a shared edge, so the varying wave heights cannot open cracks.
export function refine(base,x,z,mobile) {
  const src=base.attributes.position.array, index=base.index.array;
  const vertices=[], limit=mobile ? .76 : .54;
  const radius=16;
  function score(a,b) {
    const dx=a[0]-b[0],dz=a[2]-b[2],d=dx*dx+dz*dz;
    if (d<=limit*limit) return 0;
    const u=a[0]+b[0]-2*x,v=a[2]+b[2]-2*z;
    return u*u+v*v<(2*radius+Math.sqrt(d))**2?d:0;
  }
  function split(a,b,c) {
    // Far triangles can keep a T junction outside the displacement envelope.
    // Rejecting them here avoids refining kilometres of narrow river triangles.
    if (Math.max(a[0],b[0],c[0])<x-radius || Math.min(a[0],b[0],c[0])>x+radius ||
        Math.max(a[2],b[2],c[2])<z-radius || Math.min(a[2],b[2],c[2])>z+radius) {
      vertices.push(...a,...b,...c);
      return;
    }
    const ab=score(a,b),bc=score(b,c),ca=score(c,a);
    if (!ab&&!bc&&!ca) {
      vertices.push(...a,...b,...c);
      return;
    }
    if (bc>ab&&bc>=ca) [a,b,c]=[b,c,a];
    else if (ca>ab&&ca>bc) [a,b,c]=[c,a,b];
    const m=[(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5];
    split(a,m,c); split(m,b,c);
  }
  const points=Array.from({length:src.length/3},(_,i)=>src.subarray(i*3,i*3+3));
  for (let i=0;i<index.length;i+=3) split(points[index[i]],points[index[i+1]],points[index[i+2]]);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.boundingSphere=base.boundingSphere;
  return geometry;
}

export function connectWater(world,lines) {
  const contact=contactMap(lines), surfaces=[];
  for (const [name,key] of [['river','river'],['ponds','water']]) {
    const mesh=world.group.getObjectByName(name);
    if (!mesh) continue;
    // layerMat clones the material for depth ordering. Keep the live clock,
    // light and mirror references on that clone instead of frozen snapshots.
    const u=mesh.material.uniforms=world.materials[key].uniforms;
    u.strength.value=name==='river' ? 1 : .48;
    if (contact) {
      mesh.material.contactMap=u.contact.value=contact.texture;
      u.contactBox.value=contact.box;
    }
    const base=mesh.geometry;
    base.computeBoundingBox();
    surfaces.push({mesh,base});
  }
  let lastX,lastZ;
  return (eye,mobile) => {
    const high=eye.y>32;
    const x=high?Infinity:Math.round(eye.x/8)*8,z=high?Infinity:Math.round(eye.z/8)*8;
    if (lastX===x&&lastZ===z) return;
    lastX=x;lastZ=z;
    for (const {mesh,base} of surfaces) {
      const {min,max}=base.boundingBox;
      const near=x>min.x-16&&x<max.x+16&&z>min.z-16&&z<max.z+16;
      // The CPU arrays of the coarse mesh remain available for the next pass.
      if (mesh.geometry!==base || near) mesh.geometry.dispose();
      mesh.geometry=near?refine(base,x,z,mobile):base;
    }
  };
}
