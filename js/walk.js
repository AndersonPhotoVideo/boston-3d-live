import {parkland,preparePark,prepareRamp,zakim} from './river-parks.js';
import {waterfront, reflection} from './waterfront.js';
import {buildOverpasses} from './overpasses.js';
import * as T from 'three';
import * as BGU from '../vendor/BufferGeometryUtils.js';
import {createWorld} from './world.js';
import {createBuildings} from './buildings.js';
import {createStreetscape} from './streetscape.js';
import {createProps} from './props.js';
import {stripLandmarks,createLandmarks} from './landmarks.js';
import {createGroundAO,disposeSurfaces,SURF_U} from './surfaces.js';
import {lightCity,composite} from './light.js';
import {createTimeOfDay} from './tod.js';
import {clearFloods,addFlood} from './night.js';
import {prepareCivic} from './civic.js';
import {installControls} from './navigation.js';
import {claim,replaced,createHeroes,createMaterials,horizonCleared} from './aerial/index.js';
import {createStitch,crossing,mapData} from './aerial/stitch.js';
import {createSmall} from './aerial/small.js';
import {statueObstacles} from './aerial/statues-west.js';
import {MAPS,within,margin} from './aerial/maps.js';
import {createChinatown} from './chinatown.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
// A touchscreen on a desktop need not put it in the phone preset.
const quality=params.get('q');
const mobile=quality==='low'||(quality!=='high'&&
  (matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&innerWidth<1024));
// Local metres, yaw clockwise from -Z, positive pitch looks up.
const places={
  trinity:['Copley Square','Trinity Church','backbay',112,88.1,84.7,.36],
  library:['Public Library','Dartmouth Street','backbay',73,93,-78,.19],
  backbay:['Back Bay','Commonwealth Avenue','backbay',75,-201,58,.15],
  brownstone:['Brownstone','Commonwealth Avenue','backbay',80,-219,-4,.27],
  prudential:['Prudential Center','Prudential Tower','backbay',-485,134,162,.91],
  oldsouth:['Old South Church','Boylston Street','backbay',-10,41,-3,.49],
  arlington:['Arlington Street','Arlington Street','backbay',649,-18,-62,.4],
  plaza:['Christian Science','The Mother Church','backbay',-687,515,-43,.28],
  fairmont:['Fairmont Copley','St. James Avenue','backbay',87,99,156,.32],
  beacon:['Beacon Hill','Louisburg Square','beacon',-44,-3,12,.12],
  common:['Boston Common','Parkman Bandstand','common',-35,136,55,.098],
  house:['State House','Beacon Street','common',133,-225,6,.225],
  garden:['Public Garden','Lagoon Footbridge','backbay',765,-252,222,.05],
  zakim:['Zakim Bridge','Paul Revere Park','zakim',109,-150,-141,.25],
  southend:['South End','Union Park','southend',16,18,116,.13],
  entry:['Garden Steps','Union Park','southend',3,29,-131,.21],
  street:['Union Park','South End','southend',29,15,121,.173],
  market:['Quincy Market','Faneuil Hall Square','civic',69,-26,69,.26],
  cityhall:['Government Center','Boston City Hall','civic',-32,21,-44,.25],
  harbor:['Waterfront','Long Wharf','civic',602,-9,215,.11],
  charles:['Charles River','Esplanade','backbay',-302,-558,-68,.01],
  dorchester:['Dorchester','Sawyer Avenue','dorchester',-203,-216,270,.1],
  seaport:['Seaport','Northern Avenue','seaport',203,-262,20,.12],
  southstation:['South Station','Atlantic Avenue','chinatown',290,-402,155,.12],
  mit:['MIT','Killian Court','kendall',-196,384,-27,.12],
  fenway:['Fenway Park','Jersey Street','fenway',60,-260,320,.12],
  science:['East Cambridge','Museum of Science','eastcambridge',625,290,312,.1],
  navyyard:['Charlestown','USS Constitution','charlestown',158,318,235,.08],
  northend:['North End','Salem Street','northend',60,330,0,.12],
};
const state={x:0,z:0,yaw:0,pitch:0,overview:false,orbit:0,tilt:.8,zoom:285,fly:false,drive:false,alt:0,takeoff:null};
// Deep links from the Copley comparison. Reset and the regular destination
// menu still return to the original 22 starting positions.
const copleyViews={
  corner:[140,113,54,.39],south:[181,120,10,.51],north:[165,45,150,.42],
  entry:[145,90,60,.24],lawn:[128,73,105,-.34],grove:[110,55,60,.08],apse:[223,95,-62,.4]
};
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.11,2250);
const renderer=new T.WebGLRenderer({powerPreference:mobile?'low-power':'high-performance'});
renderer.info.autoReset=false;
$('viewport').append(renderer.domElement);
const light=lightCity(scene,renderer,mobile), post=composite(renderer,scene,camera,mobile);
const tod=createTimeOfDay({light,post,renderer,mobile});   // Day / Sunset / Night (?tod=), golden hour by default
const stitch=createStitch(T,scene,{mobile,wire:g=>light.wire(g)});
let small;   // docks, boats and canopies for the whole city
post.resize();
addEventListener('resize',post.resize);
let city,active,ready=false,clock=0,last=0,travel=0,blend=0,eye=0,session=null,driveBusy=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tick=()=>new Promise(requestAnimationFrame);
function reset(){
  if(state.drive)exitDrive();
  state.fly=false;
  const [,,,x,z,heading,pitch]=places[active];
  Object.assign(state,{x,z,yaw:heading*Math.PI/180,pitch,orbit:heading*Math.PI/180,tilt:.82,zoom:285});
  eye=city.height(x,z)+city.world.pavementY(x,z);
  travel=0;
  modes();
}
function view(on){
  if(on&&state.drive)exitDrive();
  fly(false);
  if(on&&!state.overview) state.orbit=state.yaw;
  state.overview=on;
  modes();
}
function modes(){
  const {overview,fly,drive}=state;
  $('aerial').setAttribute('aria-pressed',overview);
  $('flying').setAttribute('aria-pressed',fly);
  $('driving').setAttribute('aria-pressed',drive);
  $('walking').setAttribute('aria-pressed',!overview&&!fly&&!drive);
  document.body.classList.toggle('orbit',overview);
  document.body.classList.toggle('drive',!!drive);
  document.body.classList.toggle('fly',!!fly);
  control.hint(drive?'drive':overview?'orbit':fly?'fly':'walk');
  $('hint').hidden=overview;
  $('lift').hidden=!fly;
  $('walkKeys').hidden=!!drive;
  $('driveKeys').hidden=!drive;
  $('driveHud').hidden=!drive;
  $('raceHud').hidden=!drive;
}
// Fly mode (CLAUDE 2026-12-16): a free camera that starts at eye level. Landing returns to the take-off spot.
function fly(on){
  if(on===state.fly||(on&&!ready))return;
  if(on){
    if(state.drive)exitDrive();
    view(false);
    const {x,z,yaw,pitch}=state;
    state.takeoff={x,z,yaw,pitch};
    state.alt=eye+1.68;
  }else{
    Object.assign(state,state.takeoff);
    eye=city.height(state.x,state.z)+city.world.pavementY(state.x,state.z);
  }
  state.fly=on;
  modes();
}
// Street cars on / off (CLAUDE 2026-12-16). Same saved setting as the CARS button in drive.html.
// Every visit starts with the street cars off (Tyler 2026-12-17); V or the light panel button brings them back.
let cars=false;
function showCars(on,save=true){
  cars=on;
  if(save)localStorage.setItem('gt3cars',on?'on':'off');
  $('cars').textContent='Street cars: '+(on?'on':'off');
  city?.streets.setCarsVisible(on);
}
showCars(false,false);
const control=installControls(state,renderer.domElement,reset,view,{fly,cars:()=>showCars(!cars),drive:on=>setDrive(on)});
async function enterDrive(){
  if(!ready||state.drive||driveBusy)return;
  driveBusy=true;
  state.overview=false;
  state.fly=false;
  // Only the first time, while the car loads. After that you get straight in (the camera glides into the car).
  if(!session){$('load').classList.remove('done');$('progress').textContent='Preparing the car';}
  await new Promise(r=>requestAnimationFrame(r));
  try{
    if(!session){
      const mod=await import('./drive/session.js');
      session=await mod.attach({scene,camera,renderer,getCity:()=>city,getState:()=>state});
    }
    session.enter();
    state.drive=true;
    blend=0;
    state.x=session.car.x;
    state.z=session.car.z;
    state.yaw=session.car.heading;
    modes();
    $('load').classList.add('done');
  }catch(e){fail(e);}
  finally{driveBusy=false;}
}
function exitDrive(){
  if(!state.drive||!session)return;
  const p=session.exit();
  state.drive=false;
  // On foot beside the driver's door; the car stays parked there (G within about 25 m gets back in).
  state.x=p.x;state.z=p.z;state.yaw=p.heading;state.pitch=0;
  eye=city.height(p.x,p.z)+city.world.pavementY(p.x,p.z);
}
function setDrive(on){
  if(on===undefined)on=!state.drive;
  if(on)enterDrive();
  else if(state.drive){exitDrive();modes();}
}
SURF_U.uWetness.value=+$('wet').value/100;   // the sliders and the Day / Sunset / Night buttons are wired in js/tod.js

function release(c){
  if(!c)return;
  c.mirror?.dispose();
  c.buildings.dispose();
  const assets=new Set();
  c.group.traverse(o=>{
    if(o.isInstancedMesh)assets.add(o);
    if(o.geometry)assets.add(o.geometry);
    if(o.material){
      assets.add(o.material);
      for(const v of Object.values(o.material)) if(v?.isTexture)assets.add(v);
    }
  });
  for(const a of assets)a.dispose();
  scene.remove(c.group);
  renderer.renderLists.dispose();
}
const flat=()=>0;
// Smooth local relief around the crown of Beacon Hill, relative to the flats. It eases to nothing
// before the edge of the map (40-340 m in), so the flat neighbours meet it without a step.
const hill=(x,z)=>{
  const t=Math.min(1,Math.max(0,(MAPS.beacon.box[2]-Math.max(Math.abs(x),Math.abs(z))-40)/300));
  return t&&21*t*t*(3-2*t)*Math.exp(-(((x-164)/283)**2+((z-18)/238)**2));
};
function drape(obj,height){
  obj.traverse(o=>{
    if(!o.geometry)return;
    const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+height(p.getX(i),p.getZ(i)));
    o.geometry.computeBoundingSphere();
  });
}
// Real floodlit landmarks, as cheap radial lights (js/light.js floodLight). Positions are the district's local metres.
function floodlit(key,data){
  const lights={
    backbay:[{x:184,y:20,z:76,r:62,rgb:[1,.8,.5],i:20},      // Trinity Church
      {x:183,y:205,z:171,r:105,rgb:[.5,.68,1],i:10},          // John Hancock Tower crown
      {x:-462,y:196,z:213,r:105,rgb:[1,.84,.58],i:10},        // Prudential Tower crown
      {x:331,y:130,z:156,r:80,rgb:[.5,.65,1],i:7}],          // Berkeley Building
    zakim:[{x:-73,y:70,z:-86,r:130,rgb:[.12,.4,1],i:16},{x:73,y:64,z:86,r:130,rgb:[.12,.4,1],i:16}],   // blue cable lighting on both pylons
  }[key]||[];
  const dome=data.stateDome;
  if(dome&&(key==='common'||key==='beacon'))lights.push({x:dome[8][0],y:26,z:dome[8][1],r:95,rgb:[1,.78,.42],i:24});   // State House and its gilded dome
  for(const f of lights)addFlood(f);
}
async function district(key){
  const data=await mapData(key);
  release(city); city=null;
  clearFloods();
  const group=new T.Group();
  const height=key==='beacon'?hill:flat;
  const opts={mobile,district:key,elevation:height===hill?hill:null,sunDir:light.dir,
    keepClear:Object.values(places).filter(p=>p[2]===key).map(p=>({x:p[3],z:p[4],r:6})),
    onTile(g){if(height===hill)drape(g,height); light.wire(g);}};
  if(key==='backbay')stripLandmarks(data);
  if(key==='backbay'){
    const i=data.roads.findIndex(r=>data.names[r[2]]==='Public Garden Foot Bridge'&&(r[3]&2));
    if(i>=0)data.gardenBridge=data.roads.splice(i,1)[0][4];
  }
  if(key==='civic')prepareCivic(data);
  if(key==='common'||key==='beacon')preparePark(data);
  if(key==='zakim')prepareRamp(data);
  claim(data,key);
  const world=createWorld(T,BGU,data,{...opts,cleared:(x,z)=>horizonCleared(key,x,z),materials:{river:light.water(),water:light.water()}});
  if(height===hill)drape(world.group,height);
  group.add(world.group);
  world.submerged=waterfront(world,data,group);
  const over=buildOverpasses(T,world,group,{mobile});
  if(over&&height===hill)drape(over.group,height);
  const mirror=data.river.length?reflection(renderer,world,camera,light,mobile):null;
  if(key==='zakim')zakim(group,world);
  floodlit(key,data);
  if(key==='common'||key==='beacon')parkland(group,world,data,height);
  const walls=[...world.buildings];
  if(key==='backbay'||key==='civic'){
    const lm=createLandmarks(T,world,{monuments:data.monuments,mobile,replaced});
    group.add(lm.group);
    for(const l of lm.landmarks)for(const ring of l.outline)walls.push({ring,h:20,style:'stone'});
  }
  opts.aerial=createMaterials(T,mobile);
  const heroes=createHeroes(T,world,key,{mobile,wire:opts.onTile,materials:opts.aerial});
  group.add(heroes.group);
  world.heroes=heroes;
  { const e=heroes.list.find(e=>e.h.name==='Christian Science Reflecting Pool'); if(e)world.poolCentre={x:e.x,z:e.z}; }
  for(const {h,rings} of heroes.list)for(const ring of rings)walls.push({ring,h:h.height,style:'stone'});
  await tick();
  const buildings=createBuildings(T,world,opts);
  const streets=createStreetscape(T,BGU,world,data,opts);
  streets.setCarsVisible(cars);
  const props=createProps(T,BGU,world,{...opts,parked:streets.parked});
  heroes.settle(streets);   // the walls of ghost heroes (aerial/index.js) only stand once the street furniture is placed; hero after() hooks run here too
  statueObstacles(world,key);   // statues become solid and the big ones get a night uplight, after the trees, lamps and benches are placed (js/aerial/statues-west.js)
  group.add(buildings.group,streets.group,props.group);
  if(key==='chinatown')group.add(createChinatown(T,world,{streets,mobile}).group);   // shop signs, lanterns, pagoda lamps (js/chinatown.js)
  await tick();
  createGroundAO(T,{bounds:world.bounds,buildings:walls,trees:streets.trees,parked:streets.parked,lamps:streets.lamps,
    size:mobile?1024:2048,sun:light.dir,anisotropy:renderer.capabilities.getMaxAnisotropy()});
  light.wire(group);
  scene.add(group);
  world.beyond=(x,z)=>!!crossing(key,x,z);
  return {key,world,height,buildings,heroes,streets,props,group,mirror,rotation:data.meta.rotationDeg};
}
// Walking, driving or flying past the edge of a district carries on in the next one: same spot, same heading.
// On the ground a short loading screen covers the change; in the air the view just holds for a moment.
async function cross(to){
  ready=false;
  const {alt,yaw,pitch}=state, ground=!state.fly;
  const near=Object.entries(places).filter(([,p])=>p[2]===to.key)
    .sort(([,a],[,b])=>Math.hypot(a[3]-to.x,a[4]-to.z)-Math.hypot(b[3]-to.x,b[4]-to.z))[0];
  const [id,[label,street,,x,z,heading,tilt]]=near;
  if(ground){$('load').classList.remove('done');$('progress').textContent=label;await tick();}
  city=await district(to.key);
  active=id;
  stitch.enter(to.key);
  small.enter(to.key);
  Object.assign(state,{x:to.x,z:to.z,yaw:yaw+to.turn,pitch,alt,takeoff:{x,z,yaw:heading*Math.PI/180,pitch:tilt}});
  if(state.drive&&session)session.adopt(state.x,state.z,state.yaw);
  $('district').textContent=label;
  $('street').textContent=street;
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-current',b.dataset.id===id);
  history.replaceState(null,'','#'+id);
  update(0,true);
  await renderer.compileAsync(scene,camera);
  if(ground){draw();await tick();$('load').classList.add('done');}
  last=performance.now();
  ready=true;
}
async function go(id){
  if(active&&!ready)return;
  ready=false;
  const [label,street,key]=places[id];
  $('load').classList.remove('done');
  $('progress').textContent=label;
  control.close();
  await tick();
  if(city?.key!==key)city=await district(key);
  stitch.enter(key);
  small??=await createSmall(T,scene,{mobile,wire:g=>light.wire(g)});
  small.enter(key);
  const detail=!active&&id==='trinity'&&params.get('detail');
  active=id;
  reset();
  if(detail&&Object.hasOwn(copleyViews,detail)){
    const [x,z,heading,pitch]=copleyViews[detail];
    if(!city.world.collide(x,z,.31).hit&&!city.world.submerged(x,z)){
      const yaw=heading*Math.PI/180;
      Object.assign(state,{x,z,yaw,pitch,orbit:yaw});
      eye=city.height(x,z)+city.world.pavementY(x,z);
    }
  }
  view(false);blend=0;
  $('district').textContent=label;
  $('street').textContent=street;
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-current',b.dataset.id===id);
  history.replaceState(null,'','#'+id);
  update(0,true);
  await renderer.compileAsync(scene,camera);
  draw();
  await tick();
  ready=true;
  $('load').classList.add('done');
}
function fail(e){
  console.error(e);
  $('load').classList.remove('done');
  $('progress').textContent='Unable to load this view';
  $('load').querySelector('button').hidden=false;
}
for(const [id,[label,street]] of Object.entries(places)){
  const b=document.createElement('button');
  b.dataset.id=id;
  b.innerHTML='<svg><use href="#pin"/></svg><span>'+label+'<em>'+street+'</em></span>';
  b.onclick=()=>go(id).catch(fail);
  document.querySelector('nav').append(b);
}
let lastHeading, lastLOD=Infinity, lastZ=Infinity, pending=true, overhead=false;
function update(dt,force=false){
  const {world,buildings,streets,props,height}=city;
  let moved=0;
  if(state.drive&&session){
    session.step(dt);
    state.x=session.car.x;state.z=session.car.z;state.yaw=session.car.heading;
  }else moved=control.step(dt,world);
  // Wall faces point outward and are culled from inside, so a camera inside a building sees windows, lintels
  // and jambs hanging in the air with no wall behind them. On foot, keep the camera out of every footprint.
  // (Flight is a free camera by design and stays unchecked.)
  if(!state.drive&&!state.fly&&!state.overview)world.ejectWalker(state);
  const {x,z,yaw,pitch,overview,orbit,tilt,zoom}=state;
  travel+=moved;
  const y=height(x,z)+world.pavementY(x,z,eye-height(x,z));   // the height you stand at lets you tell a deck from the road under it
  if(state.fly)state.alt=T.MathUtils.clamp(state.alt,y+1.2,300);
  eye+=(y-eye)*(1-Math.exp(-dt*16));
  blend=T.MathUtils.clamp(blend+(overview?1:-1)*(reduced?1:dt*1.12),0,1);
  const f=blend*blend*(3-2*blend), h=yaw+(orbit-yaw)*f;
  const bob=reduced?0:Math.sin(travel*7.5)*.022*Math.min(1,moved/(dt||1));
  const radius=zoom*Math.cos(tilt)*f*f;
  const base=state.fly?state.alt:eye+1.68+bob;
  if(!(state.drive&&session)){
    camera.position.set(x-Math.sin(h)*radius,base+zoom*Math.sin(tilt)*f,z+Math.cos(h)*radius);
    camera.rotation.set(pitch*(1-f)-tilt*f,-h,0,'YXZ');
    session?.idle(dt);   // parked car: hidden in other districts; eases the camera out of the car
  }
  camera.updateMatrixWorld();
  const heading=Math.round(h*180/Math.PI-city.rotation);
  if(lastHeading!==heading){$('dial').style.transform='rotate('+(-heading)+'deg)';lastHeading=heading;}
  // Driving: load farther out, and centre the loading ahead of the car instead of around it.
  const driving=state.drive&&session, ahead=driving?Math.min(mobile?30:60,session.car.vx*1.6):0;
  buildings.setReach(driving?(mobile?1.9:1.6):1);streets.setReach(driving?1.7:1);
  const lx=x+Math.sin(yaw)*Math.max(0,ahead), lz=z-Math.cos(yaw)*Math.max(0,ahead);
  const high=f>.6||state.fly&&(state.alt-y>(overhead?40:50)||margin(MAPS[city.key],x,z)<0);   // above the rooftops or out on the water, draw the whole district
  const refresh=force||high!==overhead;
  // See to the horizon from the air. The nearer plane moves out with it, which keeps depth precise.
  if(refresh&&!mobile&&!state.drive){camera.near=high?.6:.11;camera.far=high?4600:2250;camera.updateProjectionMatrix();}
  // Puddles belong to the street. From above they would glitter across the whole district.
  SURF_U.uWetness.value=$('wet').value/100*(state.fly||f>.01?1-.85*T.MathUtils.smoothstep(camera.position.y-y,8,45):1);
  stitch.update(camera,renderer.domElement.height,camera.position.y-y,state.fly||f>.01,world.group.getObjectByName('Distant Boston')?.userData.outer);
  small?.update(camera,state.fly||f>.01);
  let changed=false;
  if(refresh||pending||(x-lastLOD)**2+(z-lastZ)**2>9){
    const n=buildings.update(lx,lz,force,high,high?camera.position.y-y:0);
    pending=!force&&n>0;
    changed=!pending&&n===0;
    lastLOD=x;lastZ=z;
    for(const m of world.buildingGroup.children){
      const s=m.geometry.boundingSphere;
      if(!m.userData.detailed){
        const hide=!high&&s.center.y<40&&(s.center.x-x)**2+(s.center.z-z)**2>(driving?900:mobile?365:550)**2;
        m.visible=!hide;
      }
    }
  } else if(high)buildings.settle();
  if(city.heroes.update(camera,renderer.domElement.height,force))changed=true;
  streets.update(x,z,refresh,high,camera);
  props.update(clock,x,z,refresh,high,camera);
  light.position(x,y,z,high,refresh||changed);
  light.time.value=clock;
  overhead=high;
}
function draw(){
  renderer.info.reset();
  city.mirror?.refresh(!state.overview && !overhead && (city.key==='backbay'?state.z< -425:city.key==='zakim'||state.x>365));
  post.render();
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.055,(now-last)/1000);
  last=now;
  if(!ready||document.hidden)return;
  clock+=dt;
  tod.update(dt);
  update(dt);
  if(state.fly||!state.drive&&!state.overview){
    const to=!within(MAPS[city.key],state.x,state.z,40)?crossing(city.key,state.x,state.z):null;
    if(to)cross(to).catch(fail);
  }else if(state.drive&&session){
    const c=session.car;
    const to=!within(MAPS[city.key],c.x,c.z,40)?crossing(city.key,c.x,c.z):null;
    if(to){state.yaw=c.heading;cross(to).catch(fail);}
  }
  draw();
}
window.boston={state,camera,renderer,scene,places,mobile,hdr:post.hdr,go,view,fly,reset,tod,light,
  stitch,get ready(){return ready;},get city(){return city;},get active(){return active;},
  get drive(){return state.drive?session:null;},
  neighbor:(x,z)=>city?crossing(city.key,x,z):null,
  crossAt:(x,z)=>city&&!within(MAPS[city.key],x,z,40)?crossing(city.key,x,z):null};
addEventListener('pagehide',e=>{
  if(e.persisted)return;
  ready=false;release(city);disposeSurfaces();post.dispose();
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.shadow?.dispose();});
  renderer.dispose();
});
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;$('load').classList.remove('done');$('progress').textContent='Restoring the view';});
renderer.domElement.addEventListener('webglcontextrestored',()=>location.reload());
go(Object.hasOwn(places,location.hash.slice(1))?location.hash.slice(1):'trinity').then(()=>requestAnimationFrame(frame)).catch(fail);
