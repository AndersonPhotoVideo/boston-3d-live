import {haste} from './life/people-motion.js';
export function installControls(s,canvas,reset,view,{fly,drive}){
  const $=id=>document.getElementById(id), held=new Set(), pointers=new Map();
  const pace={vx:0,vz:0};
  let vx=0,vy=0,vz=0,turn=0,nod=0,panel=null,up=0,down=0,tap=null,hinted=null,hintT=0;
  function close(){
    if(panel){$(panel.getAttribute('aria-controls')).hidden=true;panel.setAttribute('aria-expanded',false);panel=null;}
  }
  for(const b of document.querySelectorAll('[aria-controls]')) b.onclick=()=>{
    const open=b!==panel;close();
    if(open){panel=b;$(b.getAttribute('aria-controls')).hidden=false;b.setAttribute('aria-expanded',true);}
  };
  $('compass').onclick=()=>{view(false);reset();};
  $('aerial').onclick=()=>{view(true);close();};
  $('walking').onclick=e=>{if(s.drive)drive(false);else view(false);close();grab(e);};
  $('flying').onclick=e=>{fly(!s.fly);close();grab(e);};
  $('driving').onclick=e=>{e.currentTarget.blur();drive();close();};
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
  // Mouse look, on foot and flying: a click on the city (or Walk, Fly, F, G) takes the mouse and moving it turns the view.
  // Esc is the browser's own key for giving it back; after that the buttons and menus can be clicked.
  const fine=matchMedia('(any-pointer:fine)').matches, locked=()=>document.pointerLockElement===canvas;
  function grab(e){
    if(!fine||e?.pointerType==='touch'||s.drive||s.overview||locked())return;
    const plain=()=>{try{canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}};
    try{const p=canvas.requestPointerLock?.({unadjustedMovement:true});p?.catch?.(er=>{if(er?.name==='NotSupportedError')plain();});}catch{plain();}
  }
  document.addEventListener?.('pointerlockchange',()=>{document.body.classList.toggle('looking',locked());pointers.clear();});
  const root=document.documentElement,playing=()=>fine&&!s.drive&&!s.overview&&!s.fly&&root.classList.contains('game')&&!/\b(titled|menu|choosing|bars|touch)\b/.test(root.className);
  let want=0,tried=0;const ask=e=>{if(e.code!=='Escape'&&e.pointerType!=='touch')want=performance.now()+4000;};
  addEventListener('keydown',ask,true);addEventListener('pointerdown',ask,true);
  function mouse(){if(!want)return;if(locked()||performance.now()>want){want=0;return;}if(playing()&&performance.now()-tried>250){tried=performance.now();grab();}}
  addEventListener('mousemove',e=>{
    if(!locked()&&(!playing()||e.target!==canvas))return;
    const k=.0022*(s.lookGain||1)*(s.fine||1);s.yaw+=clamp(e.movementX,-400,400)*k;s.pitch=clamp(s.pitch-clamp(e.movementY,-400,400)*k,-1.27,1.51);
  });
  const zoom=scale=>{s.zoom=clamp(s.zoom*scale,92,520);};
  let rolled=0;canvas.onwheel=e=>{if(s.overview){e.preventDefault();zoom(Math.exp(e.deltaY*.001));}else if(playing()&&e.timeStamp-rolled>220){rolled=e.timeStamp;key('KeyT',1);key('KeyT',0);}};
  canvas.onpointerdown=e=>{
    close();if(locked())return;
    canvas.setPointerCapture(e.pointerId);
    const side=nearest(e);if(side)side.grip(e);else pointers.set(e.pointerId,e);
    if(e.pointerType==='mouse'&&e.button===0)grab(e);
    tap=e.pointerType!=='mouse'&&document.body.classList.contains('clean')?{id:e.pointerId,x:e.x,y:e.y,t:e.timeStamp}:null;
  };
  // Controls hidden on a touchscreen: a quick tap brings them back (H does it on a keyboard).
  canvas.onpointerup=e=>{
    if(tap?.id===e.pointerId&&e.timeStamp-tap.t<350&&Math.hypot(e.x-tap.x,e.y-tap.y)<12)document.body.classList.remove('clean');
    tap=null;
  };
  canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId);move.free(e);look.free(e);};
  canvas.onpointermove=e=>{
    if(move.pull(e)||look.pull(e))return;
    const p=pointers.get(e.pointerId);if(!p||e.pointerType==='mouse'&&playing()||nearest(e))return;
    pointers.set(e.pointerId,e);
    if(s.overview&&pointers.size===2){
      for(const o of pointers.values())if(o!==e)zoom(Math.hypot(o.x-p.x,o.y-p.y)/Math.max(1,Math.hypot(o.x-e.x,o.y-e.y)));
      return;
    }
    const dx=(e.x-p.x)*.004,dy=(e.y-p.y)*.004;
    if(s.overview){s.orbit-=dx;s.tilt=clamp(s.tilt+dy,.34,1.48);}
    else{s.yaw-=dx;s.pitch=clamp(s.pitch+dy,-1.27,1.51);}
  };
  // A thumbstick: x right and y up from -1 to 1, rim from 0 to 1 when pushed to the edge (hurry).
  function thumb(id){
    const el=$(id), t={x:0,y:0,rim:0,stop,grip,pull,free,box:()=>el.getBoundingClientRect()}; let finger=null,ox=0,oy=0,half=53;
    function stop(){finger=null;t.x=t.y=t.rim=0;el.firstElementChild.style.transform='';el.classList.remove('run','held');}
    function pull(e){
      if(finger!==e.pointerId)return false;
      const x=e.clientX-ox,y=e.clientY-oy,h=Math.hypot(x,y),d=Math.max(32,h);t.x=x/d;t.y=-y/d;
      t.rim=clamp((h/half-.78)/.22,0,1);el.classList.toggle('run',t.rim>.5);
      el.firstElementChild.style.transform='translate('+t.x*30+'px,'+(-t.y*30)+'px)';
      return true;
    }
    function grip(e){
      const b=t.box(),x=b.left+b.width*.5,y=b.top+b.height*.5,far=Math.hypot(e.clientX-x,e.clientY-y)>b.width*.5;
      finger=e.pointerId;half=b.width*.5;ox=far?e.clientX:x;oy=far?e.clientY:y;el.classList.add('held');pull(e);
    }
    function free(e){if(finger===e.pointerId)stop();}
    el.onpointermove=pull;
    el.onpointerdown=e=>{close();el.setPointerCapture(e.pointerId);grip(e);};
    el.onlostpointercapture=free;
    return t;
  }
  const move=thumb('stick'), look=thumb('look');   // left thumb, right thumb
  function nearest(e){
    if(e.pointerType==='mouse'||s.overview||s.drive)return null;
    const a=move.box(),b=look.box(),off=r=>r.width?Math.abs(e.clientX-r.left-r.width*.5):Infinity;
    return a.width||b.width?off(a)<off(b)?move:look:null;
  }
  // The right stick turns for as long as it is held: gentle near the middle for aiming, quick at the rim.
  function turnView(dt){
    const h=Math.hypot(look.x,look.y),r=h<.1?0:((h-.1)/.9)**1.5/h*(1+.8*look.rim),k=1-Math.exp(-dt*16);
    const calm=(s.steady||1)*(s.lookGain||1),lean=clamp((Math.abs(look.y)/Math.max(h,.001)-.25)/.45,0,1),rise=s.fly?1.2:.62*lean;
    turn+=(look.x*r*(s.fly?1.9:1.4)*calm-turn)*k;nod+=(look.y*r*rise*calm-nod)*k;
    if(Math.abs(turn)+Math.abs(nod)<.001)return;
    s.yaw+=turn*dt;s.pitch=clamp(s.pitch+nod*dt,-1.27,1.51);
  }
  addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.target.tagName==='INPUT')return;
    if(e.code==='Escape')close();
    if(s.drive&&(e.code==='Space'||e.code==='ArrowUp'||e.code==='ArrowDown'||e.code==='ArrowLeft'||e.code==='ArrowRight'))e.preventDefault();
    if(e.repeat)return;
    held.add(e.code);
    if(s.gunner)return;
    if(e.code==='KeyR'&&!s.drive)$('compass').click();
    if(e.code==='KeyO')view(!s.overview);
    if(e.code==='KeyF'){fly(!s.fly);grab();}
    if(e.code==='KeyG'){const out=s.drive;drive();if(out)grab();}
    if(e.code==='KeyH'){close();document.body.classList.toggle('clean');}
  });
  addEventListener('keyup',e=>held.delete(e.code));
  addEventListener('blur',()=>{held.clear();pointers.clear();move.stop();look.stop();vx=vy=vz=up=down=0;});
  const pressed=(a,b)=>Number(held.has(a)||held.has(b));
  // Fly mode (CLAUDE 2026-12-16): move along the view direction, E / Q for straight up and down, no
  // collision. Slow near the street for close looks, faster with height. walk.js keeps it above ground.
  function soar(dt,world){
    const f=move.y+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
    const r=move.x+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
    const u=pressed('KeyE','PageUp')-pressed('KeyQ','PageDown')+up-down;
    const speed=clamp(6+s.alt*.4,7,45)*(pressed('ShiftLeft','ShiftRight')?2.6:1+1.6*move.rim)/Math.max(1,Math.hypot(f,r,u));
    const a=Math.sin(s.yaw),b=Math.cos(s.yaw),c=Math.cos(s.pitch),k=1-Math.exp(-dt*6);
    vx+=((a*c*f+b*r)*speed-vx)*k; vz+=((a*r-b*c*f)*speed-vz)*k; vy+=((Math.sin(s.pitch)*f+u)*speed-vy)*k;
    const B=world.bounds;
    const x=s.x+vx*dt,z=s.z+vz*dt,on=world.beyond?.(x,z);   // another district past the edge: walk.js changes over
    s.x=on?x:clamp(x,B.x0+40,B.x1-40);s.z=on?z:clamp(z,B.z0+40,B.z1-40);s.alt+=vy*dt;
    return 0;
  }
  function step(dt,world){
    if(!dt||s.overview||s.drive){vx=vy=vz=turn=nod=0;return 0;}
    mouse();turnView(dt);
    if(s.gunner){vx=vz=0;return 0;}
    if(s.fly)return soar(dt,world);
    up=down=0;
    const f=move.y+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
    const r=move.x+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
    const run=s.pinLoot?2.13:s.heft?4.7:3.85,speed=(s.pinRescue?.pace||s.slow||(pressed('ShiftLeft','ShiftRight')?run:1.82+(run-1.82)*move.rim))/Math.max(1,Math.hypot(f,r));
    const a=Math.sin(s.yaw),b=Math.cos(s.yaw),k=1-Math.exp(-dt*13);
    const wx=(a*f+b*r)*speed,wz=(a*r-b*f)*speed,go=Math.hypot(wx,wz)>.1;
    s.wish={x:wx,z:wz};
    if(s.push)[vx,vz]=s.push(wx,wz,dt);
    else if(s.burst)[vx,vz]=s.burst(dt);
    else if(s.heft){pace.vx=vx;pace.vz=vz;haste(pace,wx,wz,dt,s.face,s.haul);if(s.haul)s.aim=go?speed*Math.hypot(f,r):0;vx=pace.vx;vz=pace.vz;}
    else{vx+=(wx-vx)*k;vz+=(wz-vz)*k;}
    s.going=s.push?s.aimed:s.burst?s.burst.face??Math.atan2(vx,-vz):s.square?s.yaw:go?Math.atan2(wx,-wz):null;
    if(Math.abs(vx)+Math.abs(vz)<.001)return 0;
    const x=s.x,z=s.z;
    world.moveWalker(s,vx*dt,vz*dt);
    const B=world.bounds;
    if(!world.beyond?.(s.x,s.z)){s.x=clamp(s.x,B.x0+40,B.x1-40);s.z=clamp(s.z,B.z0+40,B.z1-40);}   // past the edge: walk.js changes over
    if(world.submerged(s.x,s.z)&&!world.submerged(x,z)){s.x=x;s.z=z;}
    const mx=s.x-x,mz=s.z-z,far=Math.hypot(mx,mz),due=Math.hypot(vx,vz)*dt;
    if(go&&!s.push&&far<due*.8&&far>due*.25)s.going=Math.atan2(mx,-mz);
    if(s.heft&&far<due*.8){vx=mx/dt;vz=mz/dt;}
    return far;
  }
  // A one-line tip the first time each mode is used on a touchscreen, remembered in localStorage.
  const tips={walk:'Left thumb: move. Right thumb: look, for as long as you hold it. Push to the rim to go faster.',
    fly:'Left thumb: fly where you look. Right thumb: turn. Hold Up or Down to climb or sink.',
    drive:'Left circle: steer. Right: gas, brake and hand brake. Camera, Road and Walk sit above them.',
    orbit:'Drag to turn the city. Pinch to zoom. Tap Walk to go back down.'};
  const card=$('touchHint'),coarse=matchMedia('(pointer:coarse)').matches;
  card.onclick=()=>{clearTimeout(hintT);card.hidden=true;};
  function hint(mode){
    if((mode==='drive'||mode==='orbit')&&locked())document.exitPointerLock();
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
