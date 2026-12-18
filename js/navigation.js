export function installControls(s,canvas,reset,view,{fly,cars,drive}){
  const $=id=>document.getElementById(id), stick=$('stick'), held=new Set(), pointers=new Map();
  let joy=null,jx=0,jy=0,vx=0,vy=0,vz=0,panel=null,boost=0,up=0,down=0,tap=null,hinted=null,hintT=0;
  function close(){
    if(panel){$(panel.getAttribute('aria-controls')).hidden=true;panel.setAttribute('aria-expanded',false);panel=null;}
  }
  for(const b of document.querySelectorAll('[aria-controls]')) b.onclick=()=>{
    const open=b!==panel;close();
    if(open){panel=b;$(b.getAttribute('aria-controls')).hidden=false;b.setAttribute('aria-expanded',true);}
  };
  $('compass').onclick=()=>{view(false);reset();};
  $('aerial').onclick=()=>{view(true);close();};
  $('walking').onclick=()=>{if(s.drive){drive(false);close();return}view(false);close();};
  $('flying').onclick=()=>{fly(!s.fly);close();};
  $('driving').onclick=e=>{e.currentTarget.blur();drive();close();};
  $('cars').onclick=cars;
  // Touch buttons (2026-12-17). Drive ones press the same keys the keyboard does, so js/drive reads them as usual.
  const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
  function hold(id,set){
    const el=$(id);
    el.onpointerdown=e=>{e.preventDefault();e.stopPropagation();close();el.setPointerCapture(e.pointerId);el.classList.add('on');set(1);};
    el.onlostpointercapture=()=>{el.classList.remove('on');set(0);};
    el.oncontextmenu=e=>e.preventDefault();
  }
  hold('flyUp',v=>up=v);hold('flyDown',v=>down=v);
  hold('pedalHand',v=>key('Space',v));
  $('camBtn').onclick=e=>{e.currentTarget.blur();key('KeyC',1);key('KeyC',0);};
  $('roadBtn').onclick=e=>{e.currentTarget.blur();key('KeyR',1);key('KeyR',0);};
  $('exitBtn').onclick=()=>{drive(false);close();};
  $('clean').onclick=()=>{close();document.body.classList.add('clean');};
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const zoom=scale=>{s.zoom=clamp(s.zoom*scale,92,520);};
  canvas.onwheel=e=>{if(s.overview){e.preventDefault();zoom(Math.exp(e.deltaY*.001));}};
  canvas.onpointerdown=e=>{
    close();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);
    tap=e.pointerType!=='mouse'&&document.body.classList.contains('clean')?{id:e.pointerId,x:e.x,y:e.y,t:e.timeStamp}:null;
  };
  // Controls hidden on a touchscreen: a quick tap brings them back (H does it on a keyboard).
  canvas.onpointerup=e=>{
    if(tap?.id===e.pointerId&&e.timeStamp-tap.t<350&&Math.hypot(e.x-tap.x,e.y-tap.y)<12)document.body.classList.remove('clean');
    tap=null;
  };
  canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  canvas.onpointermove=e=>{
    const p=pointers.get(e.pointerId);if(!p)return;
    pointers.set(e.pointerId,e);
    if(s.overview&&pointers.size===2){
      for(const o of pointers.values())if(o!==e)zoom(Math.hypot(o.x-p.x,o.y-p.y)/Math.max(1,Math.hypot(o.x-e.x,o.y-e.y)));
      return;
    }
    const dx=(e.x-p.x)*.004,dy=(e.y-p.y)*.004;
    if(s.overview){s.orbit-=dx;s.tilt=clamp(s.tilt+dy,.34,1.48);}
    else{s.yaw-=dx;s.pitch=clamp(s.pitch+dy,-1.27,1.51);}
  };
  function joystick(e){
    if(joy!==e.pointerId)return;
    const b=stick.getBoundingClientRect();
    const x=e.clientX-b.left-b.width*.5,y=e.clientY-b.top-b.height*.5;
    const h=Math.hypot(x,y),d=Math.max(32,h);jx=x/d;jy=-y/d;
    boost=clamp((h/(b.width*.5)-.78)/.22,0,1);stick.classList.toggle('run',boost>.5);   // pushed to the rim: hurry
    stick.firstElementChild.style.transform='translate('+jx*30+'px,'+(-jy*30)+'px)';
  }
  stick.onpointerdown=e=>{close();joy=e.pointerId;stick.setPointerCapture(joy);joystick(e);};
  stick.onpointermove=joystick;
  function stop(){joy=null;jx=jy=vx=vy=vz=boost=0;stick.firstElementChild.style.transform='';stick.classList.remove('run');}
  stick.onlostpointercapture=e=>{if(joy===e.pointerId)stop();};
  addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.target.tagName==='INPUT')return;
    if(e.code==='Escape')close();
    if(s.drive&&(e.code==='Space'||e.code==='ArrowUp'||e.code==='ArrowDown'||e.code==='ArrowLeft'||e.code==='ArrowRight'))e.preventDefault();
    if(e.repeat)return;
    held.add(e.code);
    if(e.code==='KeyR'&&!s.drive)$('compass').click();
    if(e.code==='KeyO')view(!s.overview);
    if(e.code==='KeyF')fly(!s.fly);
    if(e.code==='KeyG')drive();
    if(e.code==='KeyV')cars();
    if(e.code==='KeyH'){close();document.body.classList.toggle('clean');}
  });
  addEventListener('keyup',e=>held.delete(e.code));
  addEventListener('blur',()=>{held.clear();pointers.clear();stop();up=down=0;});
  const pressed=(a,b)=>Number(held.has(a)||held.has(b));
  // Fly mode (CLAUDE 2026-12-16): move along the view direction, E / Q for straight up and down, no
  // collision. Slow near the street for close looks, faster with height. walk.js keeps it above ground.
  function soar(dt,world){
    const f=jy+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
    const r=jx+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
    const u=pressed('KeyE','PageUp')-pressed('KeyQ','PageDown')+up-down;
    const speed=clamp(6+s.alt*.4,7,45)*(pressed('ShiftLeft','ShiftRight')?2.6:1+1.6*boost)/Math.max(1,Math.hypot(f,r,u));
    const a=Math.sin(s.yaw),b=Math.cos(s.yaw),c=Math.cos(s.pitch),k=1-Math.exp(-dt*6);
    vx+=((a*c*f+b*r)*speed-vx)*k; vz+=((a*r-b*c*f)*speed-vz)*k; vy+=((Math.sin(s.pitch)*f+u)*speed-vy)*k;
    const B=world.bounds;
    const x=s.x+vx*dt,z=s.z+vz*dt,on=world.beyond?.(x,z);   // another district past the edge: walk.js changes over
    s.x=on?x:clamp(x,B.x0+40,B.x1-40);s.z=on?z:clamp(z,B.z0+40,B.z1-40);s.alt+=vy*dt;
    return 0;
  }
  function step(dt,world){
    if(!dt||s.overview||s.drive){vx=vy=vz=0;return 0;}
    if(s.fly)return soar(dt,world);
    up=down=0;
    const f=jy+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
    const r=jx+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
    const speed=(pressed('ShiftLeft','ShiftRight')?3.85:1.82+2.03*boost)/Math.max(1,Math.hypot(f,r));
    const a=Math.sin(s.yaw),b=Math.cos(s.yaw),k=1-Math.exp(-dt*13);
    vx+=((a*f+b*r)*speed-vx)*k; vz+=((a*r-b*f)*speed-vz)*k;
    if(Math.abs(vx)+Math.abs(vz)<.001)return 0;
    const x=s.x,z=s.z;
    world.moveWalker(s,vx*dt,vz*dt);
    const B=world.bounds;
    if(!world.beyond?.(s.x,s.z)){s.x=clamp(s.x,B.x0+40,B.x1-40);s.z=clamp(s.z,B.z0+40,B.z1-40);}   // past the edge: walk.js changes over
    if(world.submerged(s.x,s.z)&&!world.submerged(x,z)){s.x=x;s.z=z;}
    return Math.hypot(s.x-x,s.z-z);
  }
  // A one-line tip the first time each mode is used on a touchscreen, remembered in localStorage.
  const tips={walk:'Left thumb: move. Push to the rim to hurry. Drag anywhere else to look.',
    fly:'Left thumb: fly where you look. Hold Up or Down on the right to climb or sink.',
    drive:'Left circle: steer. Right: gas, brake and hand brake. Camera, Road and Walk sit above them.',
    orbit:'Drag to turn the city. Pinch to zoom. Tap Walk to go back down.'};
  const card=$('touchHint'),coarse=matchMedia('(pointer:coarse)').matches;
  card.onclick=()=>{clearTimeout(hintT);card.hidden=true;};
  function hint(mode){
    if(mode===hinted)return;
    hinted=mode;clearTimeout(hintT);card.hidden=true;
    if(!coarse||localStorage.getItem('bostonTip.'+mode))return;
    (function show(){
      if(!$('load').classList.contains('done')){hintT=setTimeout(show,400);return;}
      card.firstElementChild.textContent=tips[mode];card.hidden=false;
      localStorage.setItem('bostonTip.'+mode,'seen');
      hintT=setTimeout(()=>card.hidden=true,8000);
    })();
  }
  return {close,step,hint};
}
