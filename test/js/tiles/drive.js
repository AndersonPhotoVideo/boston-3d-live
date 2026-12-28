import { MAPS, convert } from '../aerial/maps.js';

export const cruise=45*.44704;

export function pose(at) {
  const [key,x,z,h]=at.split(',');
  if (!MAPS[key]||![x,z,h].every(n=>Number.isFinite(+n))) throw Error('Expected at=district,x,z,heading');
  const [e,s]=convert(key,'common',+x,+z);
  return {x:e,z:s,yaw:+h*Math.PI/180-MAPS[key].angle,speed:0};
}

export function course(points) {
  let length=0;
  const segments=[];
  for(let i=1;i<points.length;i++) {
    const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z,d=Math.hypot(dx,dz);
    if(d>0) segments.push({x,z,dx:dx/d,dz:dz/d,at:length});
    length+=d;
  }
  function sample(s) {
    const p=segments.findLast(p=>s>=p.at)||segments[0];
    const d=Math.min(s,length)-p.at;
    return {x:p.x+p.dx*d,z:p.z+p.dz*d};
  }
  function position(s) {
    const a=sample(Math.max(0,s-3)),b=sample(s+4);
    return {...sample(s),yaw:Math.atan2(b.x-a.x,a.z-b.z),speed:s>=length?0:cruise};
  }
  return {length,position};
}

export function controls(canvas,take) {
  const keys=new Set(), pointers=new Map();
  let look=0,pitch=0,drag;
  addEventListener('keydown',e=>{
    if(!/^(Arrow(Up|Down|Left|Right)|Key[WASD]|Space)$/.test(e.code)) return;
    e.preventDefault();take();keys.add(e.code);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>{keys.clear();pointers.clear();drag=null;});
  for(const el of document.querySelectorAll('[data-key]')) {
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);take();pointers.set(e.pointerId,el.dataset.key);el.classList.add('down');};
    el.onlostpointercapture=e=>{pointers.delete(e.pointerId);el.classList.remove('down');};
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e;};
  canvas.onpointermove=e=>{
    if(e.pointerId!==drag?.pointerId) return;
    look-=(e.clientX-drag.clientX)*.005;
    pitch=Math.max(-.12,Math.min(.9,pitch+(e.clientY-drag.clientY)*.004));
    drag=e;
  };
  canvas.onlostpointercapture=()=>drag=null;
  function step(p,dt) {
    const down=(a,b)=>keys.has(a)||keys.has(b)||[...pointers.values()].includes(a);
    const gas=+down('ArrowUp','KeyW')-down('ArrowDown','KeyS');
    const turn=+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
    if(keys.has('Space')||!gas) p.speed=Math.sign(p.speed)*Math.max(0,Math.abs(p.speed)-(keys.has('Space')?16:2)*dt);
    else p.speed=Math.max(-8,Math.min(cruise,p.speed+dt*gas*(p.speed*gas<0?13:6)));
    p.yaw+=turn*p.speed*dt/(4+.54*Math.abs(p.speed));
    p.x+=Math.sin(p.yaw)*p.speed*dt;
    p.z-=Math.cos(p.yaw)*p.speed*dt;
    return turn;
  }
  return {step,get look(){return look;},get pitch(){return pitch;}};
}
