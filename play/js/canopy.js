// Three species share one generated cutout atlas. Each spray starts at the
// twig attachment, so its stem follows the bent mesh all the way to the tip.
import { share } from './squeeze.js';
let atlas;
function sequence(seed) {
  return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
}
export function foliageAtlas(T) {
  if (!atlas) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const g=canvas.getContext('2d'),rand=sequence(798);
    function branch(x,y,angle,size,species) {
      g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
      const maple=species===1,locust=species===2;
      const count=locust?19:14;
      const drift=rand()-.5;
      g.lineWidth=3;g.strokeStyle='#55442a';
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(100*drift,-146,0,-300);g.stroke();
      for(let j=0;j<count;j++) {
        const t=.14+.86*j/(count-1);
        const a=(j%2?1:-1)*(.7+rand()*.85)*(1-.42*t);
        const h=(.73+rand()*.49)*(locust?55:maple?75:68)*(1.06-.29*t);
        const w=locust ? .25 : maple ? .47 : .31;
        const k=.32+.58*rand()+.19*t;
        const col=[39+48*k,68+59*k,27+16*k];
        const shade=s=>'rgb('+col.map(v=>Math.round(v*s)).join(',')+')';
        g.save();g.translate(200*drift*t*(1-t),-300*t);g.rotate(a);
        g.scale(h*w,h);
        g.beginPath();g.moveTo(0,0);
        for(const side of [1,-1]){
          if(maple){
            const outline=[[.63,-.06],[.56,-.22],[1,-.34],[.79,-.39],[.96,-.63],[.35,-.51],[.44,-.78],[.22,-.72],[0,-1]];
            for(const [u,v] of side===1?outline:outline.reverse()) g.lineTo(u*side,v);
            g.lineTo(0,0);
          }else if(side===1)g.bezierCurveTo(1.1,-.1,1.18,-.62,0,-1);
          else g.bezierCurveTo(-1.17,-.64,-1.03,-.18,0,0);
        }
        g.closePath(); g.fillStyle=shade(.83);g.fill();
        g.clip();g.fillStyle=shade(1.17);g.fillRect(0,-1,1,1);
        g.strokeStyle='rgba(227,222,136,.55)';g.lineWidth=.055;
        g.beginPath();g.moveTo(0,0);g.lineTo(0,-.95);g.stroke();
        g.restore();
      }
      g.restore();
    }
    for(let i=0;i<4;i++){
      g.save();
      g.translate((i%2)*512,Math.floor(i/2)*512);
      g.beginPath();g.rect(4,4,504,504);g.clip();
      if(i===3) {
        // More overlap preserves the crown silhouette at smaller mip levels.
        for(let k=0;k<42;k++)branch(256,256,k*2.4,.42+rand()*.29,k%3);
      } else {
        for(let k=0;k<10;k++) {
          const dir=k%2?1:-1,t=k/10;
          branch(256,506-268*t,dir*(.89-.53*t+rand()*.21),.76-.22*t,i);
        }
        branch(256,506,.02,1.31,i);
      }
      g.restore();
    }
    atlas=canvas;
  }
  const tex=new T.CanvasTexture(atlas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return share(tex, true);
}

// Same scaffold and crown in both LODs. Random draws for bark and leaves
// cannot change the tree's structure, or the placement seed of the street.
const species=[
  {trunk:3.2,r:.36,span:5.45,reach:8.75,spread:.39,spray:2.04},
  {trunk:2.55,r:.27,span:3.78,reach:5.4,spread:.45,spray:1.67},
  {trunk:2.32,r:.20,span:3.12,reach:4.92,spread:.49,spray:1.36},
];
export function growTree(T,index,far,mobile) {
  const {trunk,r,span,reach,spread,spray}=species[index];
  const rand=sequence(713+index*873),detail=sequence(15+index*131);
  const V=T.Vector3,up=new V(0,1,0),tau=2*Math.PI;
  const radial=(angle,radius,y)=>new V(Math.cos(angle)*radius,y,Math.sin(angle)*radius);
  function batch(){
    const positions=[],normals=[],uv=[],colors=[],indices=[];
    function add(p,n,u,v,color) {
      positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);uv.push(u,v);
      for(const c of color)colors.push(Math.round(Math.min(1,c)*255));
      return positions.length/3-1;
    }
    function finish(){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geometry.setIndex(indices);geometry.computeBoundingSphere();
      return geometry;
    }
    return {add,indices,finish};
  }
  const wood=batch(),leaves=batch();
  // Sweep a continuous, fluted ring along the centre line. Bark coordinates
  // are metres of circumference and length, including the expanding roots.
  function limb(path,radii,sides) {
    let length=0,u;
    const phase=detail()*tau;
    for(let i=0;i<path.length;i++){
      const p=path[i],axis=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      if(i)length+=p.distanceTo(path[i-1]);
      if(!u)u=Math.abs(axis.x)<.84?new V(1,0,0):new V(0,0,1);
      u.addScaledVector(axis,-u.dot(axis)).normalize();
      const w=new V().crossVectors(axis,u);
      for(let j=0;j<=sides;j++){
        const angle=tau*j/sides;
        const n=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(w,Math.sin(angle));
        const ridge=Math.sin(angle*5+phase+i*.21)*.64+Math.sin(angle*9-phase)*.36;
        const k=(.96+.22*ridge)*(.58+.42*Math.min(1,Math.max(0,p.y)));
        const v=wood.add(p.clone().addScaledVector(n,radii[i]*(1+ridge*.084)),n,j/sides*tau*radii[0],length,[.113*k,.082*k,.058*k]);
        if(i&&j)wood.indices.push(v-sides-2,v-sides-1,v-1,v-1,v-sides-1,v);
      }
    }
  }
  const core=[new V(0,-.07,0),new V(.015,.33,.02),new V(-.03,trunk*.57,.048)];
  for(let j=0;j<5;j++)core.push(new V(.2*Math.sin(.38*j+.21),trunk*(.94+j*.166),-.07+.045*j));
  if(far)limb([core[0],core[7]],[r,.45*r],4);
  else {
    limb(core,[r*1.62,r*1.11,r,r*.91,r*.77,r*.61,r*.46,r*.29],mobile?10:28);
    for(let k=0;k<6;k++){
      const a=k*tau/6+detail()*.35;
      limb([radial(a,r*.44,.54),radial(a+.12,r*1.23,.105),radial(a,r*(1.9+detail()*.5),-.075)],[r*.48,r*.47,.032],mobile?4:6);
    }
  }

  const centre=new V(0,trunk+.71*reach,0);
  function fan(origin,axis,width,height,slot) {
    const right=new V().crossVectors(axis,Math.abs(axis.y)<.98?up:new V(0,0,1)).normalize();
    right.applyAxisAngle(axis,detail()*Math.PI);
    const back=new V().crossVectors(right,axis);
    const tint=.83+detail()*.24;
    const rows=far||mobile?1:3;
    for(let i=0;i<=rows;i++)for(let j=0;j<2;j++){
      const t=i/rows;
      const p=origin.clone().addScaledVector(axis,(far?t-.5:t)*height)
        .addScaledVector(right,(j-.5)*width)
        .addScaledVector(back,t*(1-t)*height*.52);
      const n=p.clone().sub(centre).normalize().addScaledVector(up,.68).addScaledVector(back,.12).normalize();
      const light=Math.max(.36,Math.min(.94,.58+.28*(p.y-centre.y)/span+.14*t+.16*Math.hypot(p.x,p.z)/span));
      const idx=leaves.add(p,n,(slot%2+.01+.98*j)*.5,(1-Math.floor(slot/2)+.01+.98*t)*.5,
        [light*tint,light,light*(2-tint)]);
      if(i&&j)leaves.indices.push(idx-3,idx-2,idx,idx-3,idx,idx-1);
    }
  }
  const start=rand()*tau;
  for(let i=0;i<5;i++){
    const a=start+i*2.399+rand()*.22,t=i/4;
    const top=trunk+reach*(.41+.66*t);
    const spreadR=span*(.91-.53*t*t);
    const elbow=radial(a-.16,spreadR*.41,core[i+3].y*.48+top*.52);
    const fork=radial(a,spreadR*.69,top-.13*reach);
    const base=r*(.58-.26*t);
    if(far)limb([core[i+3],fork],[base,.054],3);
    else limb([core[i+3],elbow,fork],[base,base*.75,base*.53],mobile?5:7);
    for(const side of [-1,1]){
      const az=a+side*spread*(.58+rand()*.58);
      const tip=radial(az,spreadR*(.88+rand()*.21),top+reach*(rand()-.5)*.19);
      const bend=fork.clone().lerp(tip,.56);bend.y+=.31;
      if(!far)limb([fork,bend,tip],[base*.61,base*.39,.038],mobile?3:4);
      for(const sign of [-1,1]){
        const end=tip.clone().add(radial(az+sign*1.18,spray*.45,spray*(rand()-.36)));
        end.y=Math.max(3.18,end.y);
        if(far){
          for(let k=0;k<2;k++)fan(end.clone().addScaledVector(radial(az+k*Math.PI+sign*.7,.45,.1),spray),radial(az+sign*1.45+k*1.6,1,k?-.7:.8).normalize(),1.8*spray,1.8*spray,3);
          continue;
        }
        limb([tip,end],[.039,.014],3);
        const fans=mobile?5:12;
        for(let k=0;k<fans;k++){
          const a2=az+2.4*k+detail()*.47;
          const dir=radial(a2,.64,k/fans*1.7-.58).normalize();
          if(end.y<4.1)dir.y=Math.max(-.16,dir.y);
          const size=spray*(.73+detail()*.42)*(mobile?1.19:.94);
          fan(end,dir,size*1.07,size,index);
        }
      }
    }
  }
  return {wood:wood.finish(),leaves:leaves.finish()};
}
