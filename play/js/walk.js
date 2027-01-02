import { NEW_CITY } from './which-city.js';
import {parkland,preparePark,prepareRamp,stateFront,zakim} from './river-parks.js';
import {waterfront, reflection} from './waterfront.js';
import {buildOverpasses} from './overpasses.js';
import * as T from 'three';
import * as BGU from '../vendor/BufferGeometryUtils.js';
import {worldSteps} from './world.js';
import {buildingSteps} from './buildings.js';
import {streetscapeSteps,treesTo} from './streetscape.js';
import {roadSideSteps} from './road-side.js';
import * as dissolve from './dissolve.js';
import {propsSteps} from './props.js';
import {oursIn,unpack} from './street-share.js';
import {crest,HILLSIDE} from './crest.js';
import {stripLandmarks,landmarkSteps} from './landmarks.js';
import {clearLent,lentSteps} from './lent.js';
import {condenseSteps} from './pack.js';
import {groundSteps,useGround,disposeSurfaces,SURF_U} from './surfaces.js';
import {lightCity,composite,surface} from './light.js';
import {createGovernor} from './governor.js';
import {createTimeOfDay} from './tod.js';
import {createSkylight} from './skylight.js';
import {createGuns} from './guns.js';
import {BLANK,openTour} from './tour.js';
import {createWalker} from './walker.js';
import {createHero} from './hero.js';
import {createNear} from './near.js';
import {sunTurn} from './sun-turn.js';
import {createInside} from './inside/index.js';
import {addFlood,collectFloods,setFloods,scoped,letGo} from './night.js';
import {pace,finish} from './steps.js';
import {flat,terrain,drapeSteps,settleOn} from './terrain.js';
import {createHelper} from './tiles/helper.js';
import {relay,relayed} from './life/relay.js';
import {lifeSteps} from './life/index.js';
import {spotName} from './place-names.js';
import {prepareCivic} from './civic.js';
import {installControls} from './navigation.js';
import {claim,replaced,createHeroes,createMaterials,horizonCleared,town,leaveTown} from './aerial/index.js';
import {createStitch,crossing,mapData} from './aerial/stitch.js';
import {createFar,reserve} from './aerial/far.js';
import {createBridges} from './aerial/bridges.js';
import {createBoats} from './aerial/boats.js';
import {stand,clearDecks} from './aerial/decks.js';
import {levels,clearUnder} from './aerial/flyovers.js';
import {createFlyovers} from './aerial/flyover-mesh.js';
import {createSmall} from './aerial/small.js';
import {still} from './still.js';
import {ground,hook} from './sight.js';
import {look,veil} from './horizon.js';
import {statueObstacles} from './aerial/statues-west.js';
import {MAPS,within,margin,convert,corners} from './aerial/maps.js';
import {lawnCuts} from './lawns.js';
import {loadSeams,matesOf,seamOf,seamGap,ownerAt,hostOf,createSide,arrange,mixOf,setMix,trim} from './seam.js';
import {shared} from './looks.js';
import {createChinatown} from './chinatown.js';
import {squeeze,press,early} from './squeeze.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
// A touchscreen on a desktop need not put it in the phone preset.
const one=NEW_CITY;
const quality=params.get('q');
const mobile=quality==='low'||(quality!=='high'&&
  (matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&(innerWidth<1024||/Mac/.test(navigator.platform))));
const helper=new URLSearchParams(location.search).get('helper')==='off'?null:createHelper(mobile);
const closeUp=racing=>mobile&&helper?.ready()?racing?2.9:1.6:racing?mobile?1.9:1.6:1;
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
  northeastern:['Northeastern','Huntington Avenue','northeastern',-382,-84.6,61,.1],
  cambridgeport:['Cambridgeport','Micro Center','cambridgeport',-655,68,170,.05],
  science:['East Cambridge','Museum of Science','eastcambridge',625,290,312,.1],
  navyyard:['Charlestown','USS Constitution','charlestown',158,318,235,.08],
  northend:['North End','Salem Street','northend',60,330,0,.12],
};
// A link with no place in it starts at the wheel: Boylston Street beside the library, one way past Trinity toward the Common.
const memo=(()=>{try{return sessionStorage;}catch{return null;}})();
const back=(()=>{
  if(BLANK)return null;
  try{
    const lost=memo?.getItem('open'), spot=JSON.parse(memo?.getItem('spot')||'null');
    memo?.setItem('open','1');
    return lost&&spot&&spot.page===location.pathname+location.search&&MAPS[spot.key]&&Date.now()-spot.at<900000&&Object.hasOwn(places,spot.id)&&(places[spot.id][2]===spot.key||one&&spot.key==='common')?spot:null;
  }catch{return null;}
})();
const lean=(()=>{
  if(!mobile)return null;
  try{if(back&&!memo.getItem('lean'))memo.setItem('lean','page closed');return memo.getItem('lean');}catch{return null;}
})();
const forget=()=>{try{memo?.removeItem('open');}catch{}};
addEventListener('pagehide',forget);
addEventListener('pageshow',e=>{if(e.persisted)try{memo?.setItem('open','1');}catch{}});
let savedAt=0;
function remember(now){
  if(now-savedAt<1000||!city||!active||inside.on)return;
  savedAt=now;
  const car=state.drive&&session?.car,p=car||state;
  try{memo?.setItem('spot',JSON.stringify({key:city.key,id:active,x:+p.x.toFixed(2),z:+p.z.toFixed(2),yaw:+(car?car.heading:state.yaw).toFixed(3),drive:!!car,fly:!!state.fly,alt:state.alt,at:Date.now(),page:location.pathname+location.search}));}catch{}
}
const start=!location.hash&&!params.get('detail')?{x:-10,z:30.5,heading:86}:null;
const state={x:0,z:0,yaw:0,pitch:0,overview:false,orbit:0,tilt:.8,zoom:285,fly:false,drive:false,alt:0,takeoff:null};
// Deep links from the Copley comparison. Reset and the regular destination
// menu still return to the original 22 starting positions.
const copleyViews={
  corner:[140,113,54,.39],south:[181,120,10,.51],north:[165,45,150,.42],
  entry:[145,90,60,.24],lawn:[128,73,105,-.34],grove:[110,55,60,.08],apse:[223,95,-62,.4]
};
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.11,2250);
const renderer=new T.WebGLRenderer({canvas:surface(mobile),powerPreference:mobile?'low-power':'high-performance'});
renderer.info.autoReset=false;
squeeze(renderer,mobile);
$('viewport').append(renderer.domElement);
reserve(camera);   // keeps room in the depth buffer for the far city
const light=lightCity(scene,renderer,mobile), post=composite(renderer,scene,camera,mobile,params.get('sharp'));
const tod=createTimeOfDay({light,post,renderer,mobile});   // Day / Sunset / Night (?tod=), golden hour by default
const stitch=createStitch(T,scene,{mobile,wire:g=>light.wire(g),linked:compiled});
const far=createFar(T,scene,{mobile,light,post,renderer});   // the rest of the city, to the horizon
far.load();
const flyovers=createFlyovers(T,{mobile,light});scene.add(flyovers.root);
const bridges=createBridges(T,{mobile,light}),fleet=createBoats(T,{mobile,light});   // over and on the Charles
scene.add(bridges.root,fleet.root);far.mirror.add(bridges.mirror,fleet.mirror);far.afloat={bridges:bridges.root,fleet:fleet.root};
for(const o of [flyovers.root,bridges.root,fleet.root,far.root])still(o);
let small;   // docks, boats and canopies for the whole city
post.resize();hook(renderer,camera);
addEventListener('resize',post.resize);
let city,active,ready=false,clock=0,last=0,travel=0,blend=0,eye=0,session=null,driveBusy=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tick=()=>new Promise(requestAnimationFrame);
// Waiting for the graphics card only spares the view a hitch, so it may take `ms` in all and no longer: a card that never
// answers costs a pause, not the page (_tools/seam_stuck.py).
const patience=(ms=6000)=>async done=>{
  for(let t=performance.now();ms>0&&!done();){
    await new Promise(r=>setTimeout(r,4));
    const now=performance.now();ms-=now-t;t=now;
  }
};
function localPose(k,x,z,heading){
  if(city?.one){[x,z]=convert(k,'common',x,z);heading-=MAPS[k].turn||0;}
  return {x,z,heading};
}
function reset(){
  inside.leave();
  if(state.drive)exitDrive();
  state.fly=false;
  const [,,k,a,b,h,pitch]=places[active];
  const {x,z,heading}=localPose(k,a,b,h);
  Object.assign(state,{x,z,yaw:heading*Math.PI/180,pitch,orbit:heading*Math.PI/180,tilt:.82,zoom:285});
  eye=city.height(x,z)+city.world.pavementY(x,z);
  travel=0;
  modes();
}
function view(on){
  if(on)inside.leave();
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
}
// Fly mode (CLAUDE 2026-12-16): a free camera that starts at eye level. Landing returns to the take-off spot.
function fly(on){
  if(on===state.fly||(on&&!ready))return;
  if(on)inside.leave();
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
const control=installControls(state,renderer.domElement,reset,view,{fly,drive:on=>setDrive(on)});
async function enterDrive(){
  if(!ready||state.drive||driveBusy)return;
  driveBusy=true;
  state.overview=false;
  state.fly=false;
  // Only the first time, while the car loads. After that you get straight in (the camera glides into the car).
  if(!session){if($('load').classList.contains('done')){progress(0);progress(.4);}$('load').classList.remove('done');progress(.98,'Preparing the car');}
  await new Promise(r=>requestAnimationFrame(r));
  try{
    await game?.mods?.motors?.lend?.();
    if(!session){
      const mod=await import('./drive/session.js'), had=new Set(scene.children);
      const fresh=await mod.attach({scene,camera,renderer,getCity:()=>city,getState:()=>state,getMates:()=>mates});
      for(const o of scene.children.filter(o=>!had.has(o)))await compiled(o);
      session=fresh;
    }
    session.enter();
    state.drive=true;
    hero.step(1);walker.update(1,camera,eye);
    blend=0;
    state.x=session.car.x;
    state.z=session.car.z;
    state.yaw=session.car.heading;
    modes();
    progress(1);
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
  if(on)inside.leave();
  if(on)enterDrive();
  else if(state.drive){exitDrive();modes();}
}
SURF_U.uWetness.value=+$('wet').value/100;   // the sliders and the Day / Sunset / Night buttons are wired in js/tod.js

// The geometries, materials and textures under `root` (and instanced meshes, which hold buffers of their own).
function* assetsOf(root,into=new Set()){
  const stack=[root];
  for(let n=0;stack.length;n++){
    const o=stack.pop();
    if(o.isInstancedMesh)into.add(o);
    if(o.geometry)into.add(o.geometry);
    if(o.material) for(const m of [].concat(o.material)){
      into.add(m);
      for(const v of Object.values(m)) if(v?.isTexture)into.add(v);
    }
    stack.push(...o.children);
    if(n%400===399)yield;
  }
  return into;
}
// Let a district go. Anything the scene still draws (a texture or material a module shares between districts) is kept.
function* releaseSteps(c){
  if(!c)return;
  window.blackbox?.mark('letting go of '+c.key);
  if(c.group.parent)scene.remove(c.group);
  c.mirror?.dispose();
  if(c.one){
    for(const {B} of c.blocks.districts)B.dispose();
    c.life?.dispose();
    return;
  }
  c.buildings.dispose();
  c.life?.dispose();
  c.seam?.dispose();
  letGo(c.job);leaveTown(c.key,c.world.buildings);if(c.seam)for(const [k,list] of c.seam.towns)leaveTown(k,list);
  for(const [k,v] of lawnCuts)if(v.world===c.world)lawnCuts.delete(k);
  yield;
  const live=yield* assetsOf(scene);
  if(next?.city&&next.city!==c)yield* assetsOf(next.city.group,live);
  const mine=yield* assetsOf(c.group);
  let n=0;
  for(const a of mine) if(!live.has(a)){a.dispose();if(++n%200===0)yield;}
  for(const t of [c.ao.contact,c.ao.bounce,c.ao.probes]) if(SURF_U.uAO.value!==t&&SURF_U.uIrradiance.value!==t&&SURF_U.uProbes.value!==t)t.dispose();
  renderer.renderLists.dispose();
  window.blackbox?.mark('gone '+c.key);
}
const release=c=>finish(releaseSteps(c));
const CHARLES=new Set(['backbay','beacon','kendall','eastcambridge','zakim','fenway','cambridgeport']);   // districts on the river basin
// Real floodlit landmarks, as cheap radial lights (js/light.js floodLight). Positions are the district's local metres.
function floodlit(key,data){
  const lights={
    backbay:[{x:184,y:20,z:76,r:62,rgb:[1,.8,.5],i:20},      // Trinity Church
      {x:183,y:205,z:171,r:105,rgb:[.5,.68,1],i:10},          // John Hancock Tower crown
      {x:-462,y:224,z:213,r:62,rgb:[1,.84,.58],i:4.5},       // Prudential Tower: the set-back crown, not the shaft
      {x:331,y:130,z:156,r:80,rgb:[.5,.65,1],i:7},           // Berkeley Building
      {x:401,y:9,z:-62,r:44,rgb:[1,.72,.42],i:7},            // RH in the old Museum of Natural History, from its Berkeley and Newbury corner
      {x:-146,y:40,z:42,r:40,rgb:[1,.88,.66],i:5}],          // the Lenox Hotel's cornice (phones take the first three only)
    civic:[{x:-453,y:21,z:671,r:27,rgb:[1,.2,.06],i:9}],
    common:[{x:250.3,y:21,z:182.4,r:27,rgb:[1,.2,.06],i:9}],
    zakim:[{x:-73,y:70,z:-86,r:130,rgb:[.12,.4,1],i:16},{x:73,y:64,z:86,r:130,rgb:[.12,.4,1],i:16}],   // blue cable lighting on both pylons
  }[key]||[];
  if(key==='kendall')lights.push({x:-251.9,y:34,z:270,r:70,rgb:[1,.86,.62],i:4.5},{x:-342.4,y:22,z:332.2,r:44,rgb:[1,.84,.6],i:3.5});
  const dome=data.stateDome;
  if(dome&&(key==='common'||key==='beacon'))lights.push({x:dome[8][0],y:26,z:dome[8][1],r:95,rgb:[1,.78,.42],i:5});   // State House and its gilded dome
  for(const f of lights)addFlood(f);
}
// A district, built a piece at a time (js/steps.js) and kept off screen: the one on screen keeps drawing meanwhile.
// The order of the steps (and so every random draw and obstacle) is the same as when the district loaded in one go.
function* districtSteps(key,data,seam=null){
  const group=new T.Group();
  const height=terrain(key), settle=settleOn(key);
  const mine=oursIn(key);
  const opts={mobile,district:key,edgeRoad:seam?.road||null,looks:seam?.looks,street:seam?.street?unpack(seam.street):null,far:()=>!far.failed,elevation:height===flat?null:height,sunDir:light.dir,
    keepClear:Object.values(places).filter(p=>p[2]===key).map(p=>({x:p[3],z:p[4],r:6})),
    helper,wire(g){light.wire(g);seam?.wire(g);},veil(b,P){b.veil=veil(P,height);},
    onTile(g){settle(g);opts.wire(g);}};
  if(key==='backbay')stripLandmarks(data);
  if(key==='backbay'){
    const i=data.roads.findIndex(r=>data.names[r[2]]==='Public Garden Foot Bridge'&&(r[3]&2));
    if(i>=0)data.gardenBridge=data.roads.splice(i,1)[0][4];
  }
  if(key==='civic')prepareCivic(data);
  if(key==='common'||key==='beacon')preparePark(data);
  if(key==='zakim')prepareRamp(data);
  clearLent(data,key);
  claim(data,key);
  const world=yield* worldSteps(T,BGU,data,{...opts,cleared:(x,z)=>horizonCleared(key,x,z),materials:{river:light.water(key==='zakim'?[-.01497,.00733,4.36]:[0,0,CHARLES.has(key)?1:0]),water:light.water(key==='backbay'?[0,-1,-400]:undefined)}});
  if(height!==flat)yield* drapeSteps(world.group,height);
  if(HILLSIDE.has(key))crest(T,world.group);
  group.add(world.group);
  yield;
  world.submerged=yield* waterfront(world,data,group);
  yield;
  const over=buildOverpasses(T,world,group,{mobile});
  if(over&&height!==flat)yield* drapeSteps(over.group,height);
  yield;
  const mirror=data.river.length?reflection(renderer,world,camera,light,mobile,key,CHARLES.has(key)?far.mirror:null):null;
  if(!mirror)for(const n of ['river','ponds']){const m=world.group.getObjectByName(n)?.material;if(m)m.uniforms={...m.uniforms,hasMirror:{value:false}};}
  if(key==='zakim')zakim(group,world);
  const floods=collectFloods(()=>floodlit(key,data));   // put up when the district comes on screen
  if(key==='common'||key==='beacon')parkland(group,world,data,height);
  yield;
  const walls=[...world.footprints];
  if(key==='backbay'||key==='civic'){
    const lm=yield* landmarkSteps(T,world,{monuments:data.monuments,mobile,replaced});
    if(height!==flat)yield* drapeSteps(lm.group,height);
    yield* condenseSteps(lm.group,m=>m.material.unpacks);
    group.add(lm.group);
    for(const l of lm.landmarks)for(const ring of l.outline)walls.push({ring,h:20,style:'stone'});
  }
  const lent=yield* lentSteps(T,key,world,{mobile});
  if(lent){group.add(lent.group);for(const ring of lent.rings)walls.push({ring,h:20,style:'stone'});}
  opts.aerial=createMaterials(T,mobile);
  const heroes=createHeroes(T,world,key,{mobile,wire:opts.onTile,materials:opts.aerial});
  group.add(heroes.group);
  world.heroes=heroes;
  if(key!=='common'&&key!=='beacon'){
    const e=heroes.list.find(e=>e.h.name==='Massachusetts State House');
    if(e)stateFront(e.holder,e.h.anchor[0],0,e.h.anchor[1],ring=>world.addObstacle(ring.map(q=>convert(e.h.home,key,...q))));
  }
  { const e=heroes.list.find(e=>e.h.name==='Christian Science Reflecting Pool'); if(e)world.poolCentre={x:e.x,z:e.z}; }
  for(const {h,rings} of heroes.list)for(const ring of h.footing?h.footing.map(r=>h.home===key?r:r.map(p=>convert(h.home,key,...p))):rings)walls.push({ring,h:h.height,style:'stone'});
  yield;
  const buildings=yield* buildingSteps(T,world,opts);
  yield;
  const streets=yield* streetscapeSteps(T,BGU,world,data,opts);
  yield;
  if(streets.narrow)yield* streets.narrow(streets);
  yield* roadSideSteps(T,world,streets.group);
  yield;
  const props=yield* propsSteps(T,BGU,world,{...opts,meters:data.meters,moreSigns:key==='northend'||key==='civic',bridge:key==='backbay'&&[[-267,277],[-185,294]]});
  yield;
  heroes.settle(streets);   // the walls of ghost heroes (aerial/index.js) only stand once the street furniture is placed; hero after() hooks run here too
  floods.push(...collectFloods(()=>statueObstacles(world,key)));   // statues become solid and the big ones get a night uplight, after the trees, lamps and benches are placed (js/aerial/statues-west.js)
  yield;
  clearDecks(streets,key);stand(world,key,player);bridges.solid(world,key,streets);yield* clearUnder(streets,key);levels(world,key,player,lawnCuts);
  group.add(buildings.group,streets.group,props.group);
  streets.settle?.(props);streets.prune();
  yield* props.pits(streets.trees,streets.grass,heroes.list.filter(e=>e.h.open).flatMap(e=>e.rings),mine);
  props.adopt(mine);streets.adopt(mine);
  const life=yield* lifeSteps(T,{key,world,height,props,streets,mobile});
  if(life){life.group.userData.moves=true;group.add(life.group);life.traffic?.setDrawn((x,z)=>{
    if(!mates.length)return true;
    const own=ownerAt(key,x,z);
    return own===key||mixOf(own)<.5||own!==city.key&&!mates.some(m=>m.city.key===own);
  });}
  for(const o of world.ghostObstacles||[])o.minH=99;
  if(key==='chinatown')group.add(createChinatown(T,world,{streets,mobile}).group);   // shop signs, lanterns, pagoda lamps (js/chinatown.js)
  yield;
  const ao=yield* groundSteps(T,{bounds:world.bounds,buildings:walls,trees:streets.trees,lamps:streets.lamps,
    size:mobile?1024:2048,sun:light.still,anisotropy:renderer.capabilities.getMaxAnisotropy()});
  ao.shared=shared(T,key);
  light.wire(group);
  if(seam){
    seam.light(ao);
    for(const o of world.group.children)if(o!==world.buildingGroup)seam.wire(o,true);
    seam.wire(streets.group,true);seam.wire(props.group,true);if(life)seam.wire(life.group,true);seam.wire(group);
  }
  yield* ground(world.group);
  world.beyond=(x,z)=>!!crossing(key,x,z);
  town(key,world.buildings);if(seam)for(const [k,list] of seam.towns)town(k,list);
  group.userData.district=true;
  for(const o of group.children)if(!o.userData.moves)still(o);
  return {key,seam,world,height,buildings,heroes,streets,props,life,group,mirror,floods,ao,rotation:data.meta.rotationDeg};
}
// Everything the first frames in a built district would otherwise do at once, done beforehand: the detailed buildings,
// heroes, trees and props around the spot you will arrive at, the shader programs, and the buffers on the graphics card.
// The detail is centred where you will be in about three seconds, as long as it still covers where you are.
const lookAhead=v=>T.MathUtils.clamp(v*4,0,mobile?95:140);
function* readySteps(c,x,z,yaw,budget){
  const eye=camera.clone();
  eye.position.set(x,c.height(x,z)+c.world.pavementY(x,z)+1.68,z);
  eye.rotation.set(0,-yaw,0,'YXZ');
  eye.updateMatrixWorld();
  // Detail as the first frames there will ask for it: driving loads farther out, centred ahead of the car (update() below).
  const driving=state.drive&&session, ahead=driving?lookAhead(session.car.vx):0;
  c.buildings.setReach(driving?(mobile?1.9:1.6):1);c.streets.setReach(driving?1.7:1,true);c.props.setReach(driving?(mobile?1.2:1.5):1,true);
  const lx=x+Math.sin(yaw)*ahead, lz=z-Math.cos(yaw)*ahead;
  while(c.buildings.update(lx,lz,false,false,0,false,0,x,z)>0)yield;   // each call stops after its own few milliseconds
  while(c.heroes.update(eye,post.lines))yield;   // one hero a call
  c.streets.update(x,z,true,false,eye);
  yield;
  c.props.update(clock,x,z,true,false,eye);
  if(ready)early(c.group);
  yield;
  // The roads, coast and far blocks seen from the edge of the map (world.js), drawn now if you arrive within sight of them.
  if(margin(MAPS[c.key],x,z)<(mobile?420:700)){
    if(ready)c.world.horizon?.(()=>Math.min(5,spare()))?.then(()=>{
      if(city!==c&&!mates.some(m=>m.city===c)&&next?.city!==c)return;
      c.world.group.getObjectByName('Distant Boston')?.traverse(o=>{for(const m of [o.material].flat())for(const v of [...Object.values(m||{}),...Object.values(m?.uniforms||{}).map(u=>u?.value)])if(v?.isTexture&&!v.isRenderTargetTexture&&v.version>0)renderer.initTexture(v);});
    });
    else yield c.world.horizon?.(budget,()=>ready);
  }
  // Shader programs: compile, then link one at a time (the first draw with an unlinked program waits for it).
  const parallel=renderer.extensions.has('KHR_parallel_shader_compile'), linked=new Set(), settled=patience();
  // What is drawn besides the district (boats, race markers) may show there for the first time, and the river has its own scene.
  // Not the car: compile() would count its headlights twice. It is on screen already.
  const lit=o=>o.isLight||o.children.some(lit), others=scene.children.filter(o=>o!==city?.group&&o!==c.group&&!lit(o));
  for(const o of [...pieces(c.group,mobile?300000:700000),...others,c.mirror]){
    if(!o)continue;
    if(o===c.mirror)o.compile();else post.compile(o);
    yield;
    // Every new program, not one a material: a material drawn several ways (instanced, with shadows) has several.
    for(const program of [...renderer.info.programs]){
      if(linked.has(program))continue;
      linked.add(program);
      if(parallel&&program.isReady()===false)yield settled(()=>program.isReady()!==false);   // null: let go meanwhile
      if(!renderer.info.programs.includes(program))continue;
      program.getUniforms();
      if(!program.kept){program.kept=true;program.usedTimes++;}
      yield;
    }
  }
  // Buffers and textures: draw the district a piece at a time, from straight above, into a tiny target.
  const {x0,x1,z0,z1}=c.world.bounds, w=x1-x0+600, d=z1-z0+600;
  // Kept at street height in the middle, so the far horizon (world.js) is not asked for by this view.
  const above=new T.OrthographicCamera(-w/2,w/2,d/2,-d/2,-5000,5000);
  above.position.set((x0+x1)/2,c.height((x0+x1)/2,(z0+z1)/2)+1,(z0+z1)/2);
  above.rotation.set(-Math.PI/2,0,0);
  above.updateMatrixWorld();
  // Only the piece being sent is on the probe view's layer; every light the real view sees is too, so the programs match.
  const lights=[];
  scene.traverseVisible(o=>{if(o.isLight&&o.layers.test(camera.layers)&&!o.layers.isEnabled(PROBE))lights.push(o);});
  above.layers.set(PROBE);
  let sent=0;
  const paper=new Set();
  c.group.traverse(o=>{for(const m of [o.material].flat())if(m)for(const v of [...Object.values(m),...Object.values(renderer.properties.get(m).uniforms||{}).map(u=>u?.value)])if(v?.isTexture&&!v.isRenderTargetTexture&&!v.isDepthTexture&&v.version>0)paper.add(v);});
  if(ready)yield drained(settled);
  const fresh=[...paper].filter(t=>renderer.properties.get(t).__version!==t.version), texels=t=>(t.image?.width||1)*(t.image?.height||1)*(t.image?.depth||1);
  for(let i=0;i<fresh.length;){
    const batch=[];
    for(let n=0;i<fresh.length&&(!batch.length||batch.length<16&&n+texels(fresh[i])<=LOAD);i++){batch.push(fresh[i]);n+=texels(fresh[i]);}
    const pressed=ready?batch.map(press).filter(Boolean):[];
    if(pressed.length)yield Promise.all(pressed);
    for(const t of batch){renderer.initTexture(t);yield;}
    if(ready)yield drained(settled);
  }
  const bulk=o=>{let n=0;o.traverse(q=>{n+=q.geometry?.attributes.position?.count||0;});return n;}, list=pieces(c.group);
  for(let i=0;i<list.length;){
    // The ground hides the far horizon for a view from inside the district (world.js): show it for its own upload.
    const hidden=[], batch=[];
    for(let heap=0;i<list.length&&batch.length<12&&(!batch.length||heap<(mobile?30000:70000));i++){
      const o=list[i], far=o.name==='Distant Boston';
      if(!o.visible&&!far)continue;
      for(let p=far?o:o.parent;p&&p!==c.group;p=p.parent)if(!p.visible){p.visible=true;hidden.push(p);}
      o.traverse(x=>x.layers.enable(PROBE));
      batch.push(o);heap+=bulk(o);
    }
    if(!batch.length)break;
    for(const l of lights)l.layers.enable(PROBE);
    scene.add(c.group);
    const done=post.upload(above);
    scene.remove(c.group);
    for(const p of hidden)p.visible=false;
    for(const l of lights)l.layers.disable(PROBE);
    for(const o of batch)o.traverse(x=>x.layers.disable(PROBE));
    if(!done)break;
    if(ready&&(!next?.rush||++sent%3===0))yield drained(settled);   // or the pieces queue up on the card, and the view waits for all of them at once
    else yield;
  }
}
// Resolves once the graphics card has done everything sent to it so far.
async function drained(settled){
  const gl=renderer.getContext(), sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  gl.flush();
  if(sync)await settled(()=>gl.getSyncParameter(sync,gl.SYNC_STATUS)!==gl.UNSIGNALED);
  gl.deleteSync(sync);
}
const LOAD=mobile?1048576:2097152;
const PROBE=31;   // the camera layer readySteps draws on
// A district cut into parts small enough to compile or upload in one step: whole subtrees of up to `most` vertices.
function pieces(root,most=mobile?40000:90000){
  const size=new Map(), count=o=>{let n=o.geometry?.attributes.position?.count||0;for(const k of o.children)n+=count(k);size.set(o,n);return n;};
  count(root);
  const out=[], split=o=>{if(size.get(o)<=most||!o.children.length||o.geometry)out.push(o);else for(const k of o.children)split(k);};
  split(root);
  return out.filter(o=>size.get(o)>0||o.material);
}

// One district is on screen (city). One more may be held aside (next): the neighbour you are heading for, built ahead of
// time, or on a computer the district you just left. Either is let go once you are well clear of that edge and not
// heading for it, and a phone lets the one it left go at once. Nothing new is built while a district is being let go,
// so a phone never holds more than the district on screen and one other.
// next: {key, city (when built), rush (the player is at the edge and waiting), failed, done (promise of the city),
//        byCar (made ready for arriving by car: its headlights change every shader program; undefined: not made ready)}
let next=null, releasing=0, jobs=0;
function drop(c){
  releasing++;
  pace(releaseSteps(c),spare).catch(fail).finally(()=>releasing--);
}
const SLICE=mobile?14:7, HURRY=mobile?22:12, RUSH=mobile?45:28, LOADING=70;   // milliseconds of building a frame: walking along, waiting at the edge, behind the loading screen
let busy=0;
const spare=()=>mobile?SLICE:Math.min(SLICE,Math.max(2.5,13-busy));
const byCar=()=>!!(state.drive&&session);
// The bar on the loading screen. Each part of a load owns a stretch of it and fills it by the steps it has done, out of the
// number it took last time (counts are kept per district; the first visit uses a typical one). It never runs backwards.
let shown=0;
function progress(share,label){
  shown=share?Math.max(shown,share):0;
  $('bar').firstChild.style.transform=`scaleX(${shown})`;
  $('bar').setAttribute('aria-valuenow',Math.round(shown*100));
  if(label)$('progress').textContent=label;
}
function* heed(steps,stop){
  let r=steps.next();
  while(!r.done){
    if(stop()){steps.return();return true;}
    r=steps.next(yield r.value);
  }
  return false;
}
function* counted(steps,name,typical,from,to,label,ease=1){   // ease < 1: the first steps are the slow ones
  const id='steps:'+name+(mobile?':phone':'');
  let usual=typical,n=0,r=steps.next();
  try{usual=+localStorage[id]||typical;}catch{}
  if(!ready)progress(from,label);
  window.blackbox?.mark('start '+name);
  while(!r.done){
    if(!ready)progress(from+(to-from)*Math.min(1,++n/usual)**ease);else n++;
    if(n%50===0&&window.blackbox)window.blackbox.step=name+' '+n;
    r=steps.next(yield r.value);
  }
  try{localStorage[id]=n;}catch{}
  window.blackbox?.mark('done '+name+' in '+n);
  return r.value;
}
// Start building `key` to arrive at (x, z) facing yaw, letting go of whatever was held aside first. One build at a time.
// If `key` is the one held aside, it is only made ready again.
function prepare(key,x,z,yaw){
  if(next&&!next.city&&!next.failed||releasing&&ready)return;
  window.blackbox?.mark('getting '+key+' ready');
  const old=next, job={id:++jobs,key,city:null,rush:false,failed:null,stale:false,byCar:byCar()};
  next=job;
  const budget=()=>!ready?LOADING:job.rush?state.drive&&session&&Math.abs(session.car.vx)<1?LOADING:RUSH:job.hurry?HURRY:spare();
  job.done=(async()=>{
    let c=old?.city;
    if(c&&old.key!==key){await pace(releaseSteps(c),budget);c=old.city=null;}
    c??=await pace(counted(scoped(districtSteps(key,await mapData(key),await createSide(key,mobile)),job),key,key==='backbay'?62000:30000,.06,.35,'Building the streets'),budget);
    const fresh=c!==old?.city;
    if(fresh)window.blackbox?.hold(key,c);
    c.job??=job;
    const dropped=await pace(heed(counted(readySteps(c,x,z,yaw,budget),key+':ready',key==='backbay'?640:400,.35,.92,'Adding the details',.4),()=>fresh&&job.stale),budget);
    if(dropped){
      window.blackbox?.mark('gave up on '+key);
      await pace(releaseSteps(c),budget);
      if(next===job)next=null;
      return null;
    }
    return job.city=c;
  })();
  job.done.catch(e=>{job.failed=e;job.failedAt=performance.now();console.error(e);});
}
// Wait until the shader programs for `object` are linked (they link in the background where the browser can).
async function compiled(object){
  const materials=post.compile(object);
  if(renderer.extensions.has('KHR_parallel_shader_compile'))
    await patience()(()=>![...materials].some(m=>renderer.properties.get(m).currentProgram?.isReady()===false));
}
// Put district c on screen in place of the current one, all in this frame. The one it replaces is kept aside on a computer
// and let go, a little at a time, on a phone.
function show(c){
  const old=city, seat=mates.findIndex(m=>m.city===c), joined=seat>=0;
  if(joined)mates.splice(seat,1);
  const rest=mates.splice(0);
  for(const m of [...rest,{city:c}])settle(m.city);
  if(old?.one)old.leave();
  if(old&&!joined)scene.remove(old.group);
  scene.add(c.group);
  useGround(c.ao);
  city=c;
  if(next?.city===c)next=null;
  for(const m of rest){
    if(joined&&mates.length<room-1){if(!seamOf(c.key,m.city.key))leave(m);mates.push(m);}
    else{scene.remove(m.city.group);drop(m.city);}
  }
  if(joined)mates.unshift({city:old,x:Infinity,z:Infinity,pending:true});
  reseat();
  if(!old||joined||old.one)return;
  if(mobile)drop(old);
  else{
    const spare=next;
    next={key:old.key,city:old,rush:false,failed:null,done:Promise.resolve(old)};
    spare?.done.then(c=>c&&drop(c),()=>{});
  }
}
let trimmed=0;
const mates=[];
const room=mobile?lean?0:1:2;
function shut(c,on){const o=c.world.group.getObjectByName('Distant Boston');if(o){o.userData.shut=on;if(on)o.visible=false;}}
function settle(c){
  shut(c,false);
  if(c.seam)trim(c,[]);
  c.group.matrixWorldAutoUpdate=true;c.group.matrixAutoUpdate=true;c.group.position.set(0,0,0);c.group.quaternion.identity();c.group.scale.set(1,1,1);
  c.group.updateMatrixWorld(true);
}
const mateEye=camera.clone(), mateWho={}, mateSight={player:mateWho}, mateTurn=new T.Quaternion(), UP=new T.Vector3(0,1,0);
function reseat(){
  for(const {city:c} of mates){
    const o=convert(c.key,city.key,0,0), i=convert(c.key,city.key,1,0), k=convert(c.key,city.key,0,1);
    shut(c,true);
    c.group.matrixAutoUpdate=false;
    c.group.matrix.set(i[0]-o[0],0,k[0]-o[0],o[0],0,1,0,0,i[1]-o[1],0,k[1]-o[1],o[1],0,0,0,1);
    scene.add(c.group);
    c.group.updateMatrixWorld(true);
    c.group.matrixWorldAutoUpdate=false;
  }
  arrange(city,mates.map(m=>m.city));
  stitch.join(mates.map(m=>m.city.key));
  setFloods([...city.floods,...mates.flatMap(({city:c})=>c.floods.map(f=>{const [x,z]=convert(c.key,city.key,f.x,f.z);return {...f,x,z};}))].filter((f,i,all)=>all.findIndex(g=>Math.hypot(g.x-f.x,g.z-f.z)<12)===i));
}
function join(c){
  mates.push({city:c,x:Infinity,z:Infinity,pending:true});
  setMix(c.key,0);
  reseat();
  dissolve.prepare(c.buildings.group,c.world.buildingGroup,c.heroes.group);
}
function leave(m){
  if(m.leaving)return;
  m.leaving=true;m.entering=false;trimmed=0;
  setMix(m.city.key,Math.min(mixOf(m.city.key),.999));
}
function part(m){
  trimmed=0;if(mates.length===1&&city.seam)trim(city,[]);
  mates.splice(mates.indexOf(m),1);
  scene.remove(m.city.group);
  settle(m.city);
  reseat();
  drop(m.city);
}
function beside(m,dt,v){
  const c=m.city, turn=MAPS[c.key].angle-MAPS[city.key].angle, [x,z]=convert(city.key,c.key,v.x,v.z), [lx,lz]=convert(city.key,c.key,v.lx,v.lz);
  setMix(c.key,T.MathUtils.clamp(mixOf(c.key)+(m.leaving?-dt:dt)/.8,0,1));
  mateEye.copy(camera,false);
  [mateEye.position.x,mateEye.position.z]=convert(city.key,c.key,camera.position.x,camera.position.z);
  mateEye.quaternion.premultiply(mateTurn.setFromAxisAngle(UP,-turn));
  mateEye.updateMatrixWorld();
  c.buildings.setReach(closeUp(v.racing));c.streets.setReach(v.driving?1.7:1);c.props.setReach(v.driving?(mobile?1.2:1.5):1);
  let changed=false;
  if(v.refresh||m.pending||(x-m.x)**2+(z-m.z)**2>9){
    const n=c.buildings.update(lx,lz,false,v.high,v.high?camera.position.y-v.y:0,true,v.fast,x,z);
    m.pending=n>0;changed=n===0;
    m.x=x;m.z=z;
    for(const b of c.world.buildingGroup.children){
      const s=b.geometry.boundingSphere;
      if(!b.userData.detailed)b.visible=v.high||far.ready?v.high||(s.center.x-x)**2+(s.center.z-z)**2<=(far.uniforms.ownFrom.value+95)**2:s.center.y>=40||(s.center.x-x)**2+(s.center.z-z)**2<=(v.driving||!mobile?900:700)**2;
    }
  }else c.buildings.settle();
  if(c.heroes.update(camera,post.lines,false,true))changed=true;
  c.streets.update(x,z,v.refresh,v.high,mateEye,v.above);
  c.props.update(clock,x,z,v.refresh,v.high,mateEye,v.above);
  if(changed||m.pending||clock-(m.at||0)>.5){m.at=clock;c.group.updateMatrixWorld(true);}
  if(c.life){
    Object.assign(mateWho,who,{x,z,yaw:who.yaw+turn});
    Object.assign(mateSight,{clock,x,z,camera:mateEye,high:v.high});
    if(c.life.traffic)c.life.traffic.sim.calm=true;
    c.life.update(dt,mateSight);
  }
  return changed;
}
const joinAt=()=>mobile?Math.min(520,240+speed*8):640;
const NEARBY=430, partAt=()=>mobile?620:820;
// The neighbour you are heading into, if you will reach the edge soon: where you would come out in it, or null.
let speed=0, facing=0, lastX=0, lastZ=0, goX=0, goZ=0, softFor=null;
function beyond(x,z,gap=60,early=false){
  const into=key=>{const p=convert(city.key,key,x,z);return within(MAPS[key],...p,gap)?{key,x:p[0],z:p[1],turn:MAPS[key].angle-MAPS[city.key].angle}:null;};
  const own=ownerAt(city.key,x,z), held=next&&next.key!==city.key&&next.key!==own&&into(next.key);
  if(held&&(!early||own===city.key||seamOf(next.key,own)&&seamGap(next.key,own,held.x,held.z)<80))return held;
  return own!==city.key&&into(own)||crossing(city.key,x,z,gap,early);
}
const onward=d=>{
  const map=state.drive&&session?game?.mods?.ui?.map:null, near=map?.ahead?.(35);
  if(!near)return null;
  const {x,z,heading}=session.car, [a,b]=convert('common',city.key,...near), l=Math.hypot(a-x,b-z)||1;
  if(((a-x)*Math.sin(heading)-(b-z)*Math.cos(heading))/l<-.35)return null;
  return convert('common',city.key,...map.ahead(d));
};
let bent={key:'',far:0},bentAt=0,bentFor='';
function bending(now){
  if(bentFor===city.key&&now-bentAt<400)return bent;
  bentAt=now;bentFor=city.key;bent={key:'',far:0};
  if(!onward(0))return bent;
  const rest=game.mods.ui.map.rest, end=ownerAt(city.key,...onward(rest)), seen=new Map();
  for(let d=0;d<=Math.min(rest,1600);d+=25){
    const [a,b]=onward(d), own=ownerAt(city.key,a,b);
    if(own===city.key)continue;
    const s=seen.get(own)||seen.set(own,{far:d,long:0,off:false}).get(own);
    s.long+=25;s.off||=!within(MAPS[city.key],a,b,40)&&!(end!==city.key&&within(MAPS[end],...convert(city.key,end,a,b),-25));
  }
  for(const [own,s] of seen)if(!bent.key&&s.far<=1000&&(own===end||s.long>=350||s.off))bent={key:own,far:s.far};
  return bent;
}
function covered(key,p){
  if(!mates.some(m=>m.city.key===key&&mixOf(key)>=1))return null;
  const [x,z]=convert(city.key,key,p.x,p.z);
  return within(MAPS[key],x,z,-10)?{key,x,z,turn:MAPS[key].angle-MAPS[city.key].angle}:null;
}
function stride(dt){
  const {x,z}=player(), step=Math.hypot(x-lastX,z-lastZ), moved=city.one&&step>40?0:step;
  if(dt>0)speed+=(Math.min(moved/dt,200)-speed)*Math.min(1,dt*3);
  facing=moved>.02&&!state.drive?Math.atan2(x-lastX,lastZ-z):state.drive&&session?session.car.heading:state.yaw;
  lastX=x;lastZ=z;
}
let path=new Map(), pathAt=0, pathFor='';
function foresee(now){
  if(pathFor===city.key&&now-pathAt<250)return path;
  const {x,z}=player(), map=MAPS[city.key], seen=new Map();
  const route=!!onward(0), rest=route?game.mods.ui.map.rest:0, end=route&&ownerAt(city.key,...onward(rest));
  const reach=route?Math.min(1600,rest):Math.min(1600,Math.max(mobile?70:110,speed*(state.drive?mobile?28:24:14)));
  let ax=x,az=z,way=facing;
  const along=()=>{
    const at=[ax,az], road=state.drive&&within(map,ax,az)&&city.world.nearestRoadPoint(ax,az);
    if(road&&road.dist<14){
      const turn=[0,Math.PI].map(h=>{const t=road.heading+h-way;return Math.atan2(Math.sin(t),Math.cos(t));}).sort((p,q)=>Math.abs(p)-Math.abs(q))[0];
      if(Math.abs(turn)<.7){way+=turn;ax+=(road.x-ax)*.5;az+=(road.z-az)*.5;}
    }
    ax+=Math.sin(way)*20;az-=Math.cos(way)*20;
    return at;
  };
  for(let d=0;d<=reach;d+=20){
    const [a,b]=route?onward(d):along(), inside=within(map,a,b,40), to=inside?null:beyond(a,b,60,true), key=inside?ownerAt(city.key,a,b):to?.key;
    if(!key){if(!inside&&!route)break;continue;}
    if(key===city.key)continue;
    const q=seen.get(key)||seen.set(key,{far:d,out:Infinity,long:0,deep:0,to:null}).get(key);
    q.long+=20;
    if(inside)q.deep=Math.max(q.deep,seamGap(city.key,key,a,b));
    if(!inside&&q.out===Infinity){q.out=d;q.to=to;}
    if(!inside&&!route)break;
  }
  for(const [key,q] of seen){
    if(route&&key!==end&&q.long<350&&q.out===Infinity)seen.delete(key);
    else q.since=path.get(key)?.since??now;
  }
  pathFor=city.key;pathAt=now;
  return path=seen;
}
const PREP=16;
let plan=[], doors=[], doorsFor='', rival='', rivalAt=0, led='', ledAt=0;
function door(key,p){
  if(doorsFor!==city.key){
    doorsFor=city.key;doors=[];
    const c=corners(city.key,40), o=corners(city.key,-20);
    c.forEach((a,i)=>{
      const b=c[(i+1)%4], u=o[i], v=o[(i+1)%4], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/25);
      for(let j=0;j<=n;j++){
        const t=j/n, x=u[0]+(v[0]-u[0])*t, z=u[1]+(v[1]-u[1])*t, own=ownerAt(city.key,x,z), k=own!==city.key?own:crossing(city.key,x,z)?.key;
        if(k)doors.push([k,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
      }
    });
  }
  let best=Infinity;
  for(const [k,x,z] of doors)if(k===key)best=Math.min(best,Math.hypot(x-p.x,z-p.z));
  return best;
}
function ranked(now,p,into){
  const list=matesOf(city.key).map(key=>({key,gap:seamGap(city.key,key,p.x,p.z),cost:0,on:null})), ahead=foresee(now);
  for(const n of list){n.door=door(n.key,p);n.cost=Math.min(250+n.gap*.5,120+n.door)-Math.max(0,120-n.gap);}
  for(const [key,q] of ahead){
    if(now-q.since<1000)continue;
    let n=list.find(n=>n.key===key);
    if(!n)list.push(n={key,gap:Infinity,door:door(key,p),cost:Infinity,on:null});
    n.on=q;n.cost=Math.min(n.cost,q.out<Infinity?Math.max(-150,q.out*1.3-speed*PREP):Infinity,250+q.far*.3-Math.min(150,q.deep));
  }
  const soon=mobile&&list.some(n=>n.on?.out<speed*6);
  return plan=list.filter(n=>{
    const held=mates.find(m=>!m.leaving&&m.city.key===n.key);
    n.cost-=(held?(mobile||speed<8?150:60)+(soon&&!n.on?0:Math.max(0,200-n.door)*2):next?.key===n.key?next.city?120:60:0)+(n.key===into.key?2000:0);
    return n.on||n.key===into.key||n.gap<joinAt()||held;
  }).sort((a,b)=>a.cost-b.cost);
}
const grounds={}, rise=(k,x,z)=>(grounds[k]??=terrain(k))(...convert(city.key,k,x,z));
const player=()=>state.drive&&session?session.car:state;
let named=null,namedAt=0,signed=null;
function relabel(x,z){
  const away=p=>{const [a,b]=p[2]===city.key?[x,z]:convert(city.key,p[2],x,z);return Math.hypot(p[3]-a,p[4]-b);};
  const all=Object.values(places),best=all.reduce((a,b)=>away(b)<away(a)?b:a);
  if(!signed||away(signed)>away(best)+40)signed=best;
  const key=city.one?city.world.district(x,z)||city.key:city.key;
  const [label,street]=(city.one?spotName(key,...convert(city.key,key,x,z)):spotName(key,x,z))||signed;
  if($('district').textContent!==label)$('district').textContent=label;
  if($('street').textContent!==street)$('street').textContent=street;
}
function name(id){
  active=id;named=null;
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-current',b.dataset.id===id);
}
function rename(now){
  if(inside.on||now-namedAt<700||!ready||!active||state.overview)return;
  namedAt=now;
  const {x,z}=player();
  named??={x,z};
  if(Math.hypot(x-named.x,z-named.z)>15)relabel(x,z);
  if(places[active][2]!==city.key||Math.hypot(x-named.x,z-named.z)<80)return;
  const far=p=>Math.hypot(p[3]-x,p[4]-z),mine=far(places[active]);
  const [id,p]=Object.entries(places).filter(([,p])=>p[2]===city.key).sort(([,a],[,b])=>far(a)-far(b))[0];
  if(id===active||far(p)>mine-40)return;
  name(id);
  if(location.hash)history.replaceState(null,'','#'+id);
}
// Walking, driving or flying past the edge of a district carries on in the next one: same spot, same heading, no
// loading screen. The district was built ahead; if it is not quite done, you carry on past the edge until it is.
function cross(to){
  const beside=mates.find(m=>m.city.key===to.key);
  if(beside?.leaving){beside.leaving=false;beside.entering=true;}
  if(!beside&&mates.some(m=>m.leaving))return;
  if(!beside&&mates.length>=room&&mates.length&&(mobile||next?.key===to.key&&next.city&&matesOf(city.key).includes(to.key))){leave(mates.map(m=>[m,seamGap(city.key,m.city.key,player().x,player().z)]).sort((a,b)=>b[1]-a[1])[0][0]);return;}
  if(!beside&&(next?.key!==to.key||!next.city||next.byCar!==byCar())){
    if(next?.key!==to.key||next.city)prepare(to.key,to.x,to.z,state.yaw+to.turn);
    if(next?.key===to.key){next.rush=true;next.stale=false;}
    else if(next&&!next.city)next.stale=true;
    return;
  }
  if(!beside&&mates.length<room&&matesOf(city.key).includes(to.key)){const c=next.city;next=null;join(c);mates.at(-1).entering=true;return;}
  if(beside&&beside.entering&&mixOf(to.key)<1)return;
  const {alt,yaw,pitch}=state;
  const near=Object.entries(places).filter(([,p])=>p[2]===to.key)
    .sort(([,a],[,b])=>Math.hypot(a[3]-to.x,a[4]-to.z)-Math.hypot(b[3]-to.x,b[4]-to.z))[0];
  const [id,[,,,x,z,heading,tilt]]=near;
  const from=city.key;
  show(beside?beside.city:next.city);
  light.carry((px,pz)=>convert(from,to.key,px,pz));light.turn(sunTurn(to.key,to.x,to.z));
  active=id;named=null;
  stitch.enter(to.key);
  far.enter(to.key);bridges.enter(to.key);flyovers.enter(to.key);fleet.enter(to.key);
  small.enter(to.key);
  Object.assign(state,{x:to.x,z:to.z,yaw:yaw+to.turn,pitch,alt,takeoff:{x,z,yaw:heading*Math.PI/180,pitch:tilt}});
  if(state.drive&&session)session.adopt(state.x,state.z,state.yaw);
  lastX=state.x;lastZ=state.z;
  relabel(to.x,to.z);
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-current',b.dataset.id===id);
  history.replaceState(null,'','#'+id);
  update(0,true,true);
}
async function companion(id,wheel){
  const [,,key,px,pz,ph]=places[id],{x,z,heading}=wheel||{x:px,z:pz,heading:ph};
  const near=matesOf(key).map(k=>({key:k,gap:seamGap(key,k,x,z)})).filter(n=>n.gap<520&&seamOf(key,n.key).phone!=='fade').sort((a,b)=>a.gap-b.gap)[0];
  if(!near||mates.length>=room)return;
  progress(.9,'Loading the next neighborhood');
  const [mx,mz]=convert(key,near.key,x,z);
  if(next?.key!==near.key)prepare(near.key,mx,mz,heading*Math.PI/180+MAPS[near.key].angle-MAPS[key].angle);
  if(next?.key!==near.key)return;
  await Promise.race([next.done.catch(()=>{}),new Promise(r=>setTimeout(r,20000))]);
  if(next?.city){const c=next.city;next=null;join(c);setMix(c.key,1);}
}
let continuous;
async function go(id,wheel){
  if(active&&!ready||inside.busy)return;
  inside.leave();
  ready=false;
  const [label,street,home]=places[id],single=one&&home!=='dorchester',key=single?'common':home;
  if(wheel)import('./drive/session.js').catch(()=>{});   // fetched while the streets are built; enterDrive() reports a failure
  $('load').classList.remove('done');
  progress(0);
  progress(.03,label);
  control.close();
  await tick();
  if(single&&!city?.one){
    if(city)release(city);
    const {createCity}=await import('./tiles/city.js');
    progress(.2,'Building Boston');
    continuous??=await createCity({light,mobile,post,renderer,far,bridges,player,floodlit,camera});
    city=continuous;
    useGround(city.ao);
    stitch.root.visible=false;
    scene.add(city.group);
    arrange(city,[]);
    setFloods(city.floods);
  }else if(city?.key!==key){
    const [,,,px,pz,ph]=places[id],{x,z,heading}=wheel||{x:px,z:pz,heading:ph};
    if(next&&!next.city&&!next.failed)await next.done.catch(()=>{});   // a district being built ahead finishes first
    if(next?.key!==key||next.failed)prepare(key,x,z,heading*Math.PI/180);
    const c=await next.done;
    if(!c)throw next.failed||new Error('Could not build '+key);
    show(c);
  }
  if(!single)stitch.enter(key);
  far.enter(key);bridges.enter(key);flyovers.enter(key);fleet.enter(key);
  if(mobile&&!single)await companion(id,wheel);
  progress(.93,'Raising the skyline');
  await far.load();
  if(single)city.enter();
  small??=await createSmall(T,scene,{mobile,wire:g=>light.wire(g)});still(small.root);far.afloat.docks=small.root;
  small.enter(key);
  const detail=!active&&id==='trinity'&&params.get('detail');
  active=id;named=null;
  reset();
  if(detail&&Object.hasOwn(copleyViews,detail)){
    const [a,b,h,pitch]=copleyViews[detail],{x,z,heading}=localPose(home,a,b,h);
    if(!city.world.collide(x,z,.31).hit&&!city.world.submerged(x,z)){
      const yaw=heading*Math.PI/180;
      Object.assign(state,{x,z,yaw,pitch,orbit:yaw});
      eye=city.height(x,z)+city.world.pavementY(x,z);
    }
  }
  if(wheel){
    if(single&&!wheel.common)wheel={...wheel,...localPose(home,wheel.x,wheel.z,wheel.heading)};
    const yaw=wheel.heading*Math.PI/180;
    Object.assign(state,{x:wheel.x,z:wheel.z,yaw,pitch:0,orbit:yaw});
    eye=city.height(state.x,state.z)+city.world.pavementY(state.x,state.z);
  }
  view(false);blend=0;
  $('district').textContent=label;
  $('street').textContent=wheel?wheel.street||'Boylston Street':street;signed=places[id];
  for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-current',b.dataset.id===id);
  if(!wheel)history.replaceState(null,'','#'+id);   // the plain link stays plain, so a reload starts at the wheel again
  if(single)await city.fill(state);
  update(0,true);
  progress(.97,'Almost there');
  await compiled(scene);
  draw();
  await tick();
  lastX=player().x;lastZ=player().z;
  ready=true;
  if(wheel)await enterDrive();
  else{progress(1);$('load').classList.add('done');}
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
const who={x:0,z:0,yaw:0,speed:0,car:false,hl:2.3,hw:1}, sight={player:who};   // what js/life sees of you, reused every frame
let lastHeading, lastLOD=Infinity, lastLZ=Infinity, pending=true, overhead=false;
// force: everything as on a fresh start. soft (with force, on a district change): the detail loads in its usual few
// milliseconds a frame, since it was made ready around this spot beforehand.
function update(dt,force=false,soft=false){
  const {world,buildings,streets,props,height}=city;
  let moved=0;
  if(state.drive&&session){
    if(!game?.held)session.step(dt);
    state.x=session.car.x;state.z=session.car.z;state.yaw=session.car.heading;
  }else moved=game?.held?0:control.step(dt,inside.on?inside.world:world);
  // Wall faces point outward and are culled from inside, so a camera inside a building sees windows, lintels
  // and jambs hanging in the air with no wall behind them. On foot, keep the camera out of every footprint.
  // (Flight is a free camera by design and stays unchecked.)
  if(!state.drive&&!state.gunner&&!state.fly&&!state.overview&&!inside.on)world.ejectWalker(state);
  inside.update(dt,moved);
  const {x,z,yaw,pitch,overview,orbit,tilt,zoom}=state;
  travel+=moved;
  if(state.level!==undefined){eye=height(x,z)+state.level;delete state.level;}
  const y=inside.on?inside.y:height(x,z)+world.pavementY(x,z,eye-height(x,z));   // the height you stand at lets you tell a deck from the road under it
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
    hero.step(dt);walker.update(dt,camera,eye);
    session?.idle(dt);   // parked car: hidden in other districts; eases the camera out of the car
  }
  game?.lens?.(camera,dt);
  camera.updateMatrixWorld();
  const heading=Math.round(h*180/Math.PI-city.rotation);
  if(lastHeading!==heading){$('dial').style.transform='rotate('+(-heading)+'deg)';lastHeading=heading;}
  // Driving: load farther out, and centre the loading ahead of the car instead of around it.
  const driving=state.drive&&session, fast=state.gunner?state.gunner.v:driving?Math.abs(session.car.vx):speed;
  const racing=driving||state.fly&&speed>14;   // flying fast loads ahead like driving does
  if(!city.one){buildings.setReach(closeUp(racing));streets.setReach(driving?1.7:1);props.setReach(driving?(mobile?1.2:1.5):1);}
  // On foot or flying you may move sideways: look along the way you are really going.
  const way=Math.hypot(x-goX,z-goZ)||1, ux=driving?Math.sin(yaw):(x-goX)/way, uz=driving?-Math.cos(yaw):(z-goZ)/way;
  const ahead=lookAhead(driving?session.car.vx:state.fly?speed:0), curve=!city.one&&ahead>8?onward(ahead):null, [lx,lz]=curve||[x+ux*ahead,z+uz*ahead];
  goX=x;goZ=z;
  const above=Math.max(0,(inside.aloft?camera.position.y-height(x,z):camera.position.y-y)-1.7);
  const aloft=inside.aloft, lift=aloft?camera.position.y-height(x,z):camera.position.y-y;
  const high=f>.6||aloft&&lift>50||state.fly&&(state.alt-y>(overhead?40:50)||(city.one?!world.district(x,z):margin(MAPS[city.key],x,z)<0));   // above the rooftops or out on the water, draw the whole district
  const refresh=force||high!==overhead;
  // See to the horizon from the air. The nearer plane moves out with it, which keeps depth precise.
  if(!state.drive)nearer.update({city,mates,game,inside:!!inside.on,high,eye});
  // Puddles belong to the street. From above they would glitter across the whole district.
  SURF_U.uWetness.value=$('wet').value/100*(state.fly||aloft||f>.01?1-.85*T.MathUtils.smoothstep(lift,8,45):1);
  if(!city.one)stitch.update(camera,post.lines,lift,state.fly||aloft||f>.01,world.group.getObjectByName('Distant Boston')?.userData.outer);
  small?.update(camera,city.one||state.fly||aloft||f>.01);
  let changed=city.one&&city.update(camera,dt,x,z,state.gunner?state.gunner.heading:yaw,fast);
  if(city.one)pending=changed||city.road.pending;
  else far.update(camera,lift,high,driving,treesTo(mobile,streets.reach,above,high)*.8);
  const toRiver=far.toRiver(x,z);
  bridges.update(camera,clock,toRiver,far.uniforms.pixels.value);flyovers.update(camera,far.uniforms.pixels.value);
  fleet.ready(far.open);fleet.update(clock,toRiver,far.uniforms.pixels.value);
  if(!city.one){
  if(refresh||pending||(x-lastLOD)**2+(z-lastLZ)**2>9){
    if(soft)pending=true;   // the arrival frame has enough to do: the detail streams in from the next one
    else{
      const n=buildings.update(lx,lz,force,high,high?lift:0,!force,fast,x,z);
      pending=!force&&n>0;
      changed=!pending&&n===0;
    }
    lastLOD=x;lastLZ=z;
    for(const m of world.buildingGroup.children){
      const s=m.geometry.boundingSphere;
      if(!m.userData.detailed){
        const away=(s.center.x-x)**2+(s.center.z-z)**2, hide=!high&&(far.ready?away>(far.uniforms.ownFrom.value+95)**2:s.center.y<40&&away>(driving||!mobile?900:700)**2);
        m.visible=!hide;
      }
    }
  } else buildings.settle();
  if(city.heroes.update(camera,post.lines,force&&!soft,!force))changed=true;
  if(mates.length&&clock-trimmed>.7){trimmed=clock;const all=[city,...mates.map(m=>m.city)];for(const c of all)trim(c,all.filter(o=>o!==c&&mixOf(o.key)>=1).map(o=>o.key));}
  for(const m of mates)if(beside(m,dt,{x,z,y,lx,lz,fast,racing,driving,refresh,high,above}))changed=true;
  for(const m of [...mates])if(m.leaving&&mixOf(m.city.key)<=0)part(m);
  streets.update(x,z,refresh,high,camera,above);
  props.update(clock,x,z,refresh,high,camera,above);
  dissolve.tick(dt);
  if(softFor!==city){softFor=city;dissolve.prepare(city.buildings.group,city.world.buildingGroup,city.heroes.group);}
  dissolve.warmUp(post.compile,renderer.info.programs);
  }
  if(city.one){
    const shot=camera.position,apart=Math.hypot(shot.x-x,shot.z-z)>14;
    city.grass(apart?shot.x:x,apart?shot.z:z,high,apart?null:driving);
    props.setReach(driving?(mobile?1.2:1.5):1);
    props.update(clock,x,z,refresh,high,camera,above);
  }
  if(city.life){
    const car=driving?session.car:null;
    Object.assign(who,{x,y,z,yaw,speed:car?car.vx:moved/(dt||1),car:!!car});
    Object.assign(sight,{clock,x,z,camera,high});
    if(city.life.traffic)city.life.traffic.sim.calm=false;
    city.life.update(dt,sight);
  }
  if(!city.one)relay(clock,[city,...mates.map(m=>m.city)]);
  if(!light.hold)light.lean(sunTurn(city.key,x,z));
  light.position(x,y,z,high,refresh||changed,h,driving);
  light.time.value=clock;
  city.seam?.look();for(const m of mates)m.city.seam.look();
  overhead=high;
}
const lent=new T.Matrix4(), lentEye=camera.clone(); let lender=null;
function reflect(banks){
  const c=city.mirror?city:mates.find(m=>m.city.mirror)?.city, vp=light.reflection.mirrorVP.value;
  if(!c){light.reflection.hasMirror.value=false;lender=null;return;}
  if(lender)vp.copy(lent);
  const see=(x,z)=>!state.overview && !overhead && (banks||(c.one?c.road.nearWater(x,z):c.key==='backbay'?z< -425:c.key==='zakim'||x>365));
  if(c===city){lender=null;c.mirror.refresh(see(state.x,state.z),banks);return;}
  const [x,z]=convert(city.key,c.key,state.x,state.z), shore=far.mirror, back=c.group.matrix.clone().invert();
  lentEye.copy(camera,false);
  const turn=MAPS[c.key].angle-MAPS[city.key].angle, was=shore.matrixWorld.clone();
  [camera.position.x,camera.position.z]=convert(city.key,c.key,camera.position.x,camera.position.z);
  camera.quaternion.premultiply(mateTurn.setFromAxisAngle(UP,-turn));
  camera.updateMatrixWorld();
  shore.matrixAutoUpdate=false;shore.matrix.premultiply(back);
  c.mirror.refresh(see(x,z),banks);
  shore.updateMatrix();shore.matrixAutoUpdate=true;shore.matrixWorld.copy(was);
  camera.position.copy(lentEye.position);camera.quaternion.copy(lentEye.quaternion);camera.updateMatrixWorld();
  lent.copy(vp);vp.multiply(back);lender=c;
}
function draw(){
  renderer.info.reset();
  const banks=far.toRiver(camera.position.x,camera.position.z)<140;   // beside or over the Charles: the boats and the far shore move in it
  if(!inside.on)reflect(banks);
  look(camera,city,mates.map(m=>m.city),city.one?()=>1:mixOf,!inside.on&&camera.position.y>city.height(camera.position.x,camera.position.z)+.4);
  post.rays?.aim(light,inside.on||state.overview||game?.store?.ui?.rays===false||camera.position.y<city.height(camera.position.x,camera.position.z)+.4?0:1);
  post.wet?.aim(inside.on?0:T.MathUtils.smoothstep(tod.night,.35,.95));
  if(post.rush){post.rush.on=!reduced&&game?.store?.ui?.blur!==false;post.rush.aim(camera,state.drive&&!inside.on&&!game?.held&&session?.active?session:null,city.life?.traffic?.sim?.list);}
  post.render();
}
const gov=createGovernor({post,light,renderer,camera,params,mobile,saved:()=>game?.store?.ui,busy:()=>!!(next&&!next.city&&!next.failed||releasing||game?.paused||game?.busy==='cut'||game?.mods?.story?.kit?.cut?.on),loading:()=>!!pending});
function frame(now){
  requestAnimationFrame(frame);
  const began=performance.now();
  if(ready&&gov.wait(now))return;
  window.blackbox?.drew(now);
  const real=(now-last)/1000, stop=game?.hitstop, dt=Math.min(.055,stop?stop.pass(real):real);
  last=now;
  if(!ready||document.hidden)return;
  gov.open(now);
  if(stop?.still){draw();gov.close();busy=performance.now()-began;window.blackbox?.spent(busy);return;}
  clock+=dt;
  skylight.choose(tod.imaged);skylight.within(!!inside.on);skylight.update(tod.easing);if(skylight.settle(dt))tod.apply();
  if(!game?.paused){tod.update(dt,!!inside.on);update(dt);}else tod.adjust(dt,!!inside.on);
  if(!game?.paused)guns.update(dt);
  game?.update(dt);
  if(city.one)stride(dt);
  else if(!inside.on&&(state.fly||!state.drive&&!state.overview||state.drive&&session)){
    const p=player();
    if(next?.failed&&now-next.failedAt>3000)next=null;   // a phone that lost its connection: try again
    stride(dt);
    const into=bending(now), list=ranked(now,p,into), seats=list.filter(n=>n.gap<Infinity).slice(0,room), sat=key=>mates.some(m=>m.city.key===key);
    const want=mobile?(room?!sat(list[0]?.key)&&list[0]:list.find(n=>n.on?.out<Infinity)):seats.find(n=>!sat(n.key))||list.find(n=>!sat(n.key)&&(n.on||n.gap<250));
    const apart=m=>seamGap(city.key,m.city.key,p.x,p.z), away=mates.some(m=>m.leaving), stay=m=>m.leaving||m.entering||mixOf(m.city.key)<1;
    for(const m of mates)if(!stay(m)&&!list.some(n=>n.key===m.city.key&&(n.on||n.key===into.key))&&apart(m)>partAt())leave(m);
    if(city.key!==led){led=city.key;ledAt=now;}
    const calm=want&&(want.key===into.key||now-ledAt>1500&&!mates.some(m=>!m.leaving&&mixOf(m.city.key)<1)||want.on?.out<speed*8);
    if((want?.key||'')!==rival){rival=want?.key||'';rivalAt=now;}
    const firm=m=>rival===into.key||now-rivalAt>(door(m.city.key,p)<300&&!(mobile&&want.on?.out<speed*6)?3000:1000);
    if(want&&!away&&mates.length>=room&&(mobile||next?.key===want.key&&next.city&&seats.includes(want))){
      const m=mates.filter(m=>!stay(m)&&!seats.some(n=>n.key===m.city.key)).sort((a,b)=>apart(b)-apart(a))[0];
      if(m&&firm(m))leave(m);
    }
    if(next?.city&&mates.length<room&&seats.some(n=>n.key===next.key&&(mobile||state.fly||n.gap<NEARBY||n.on?.out<speed*10))){const c=next.city;next=null;join(c);}
    const own=mates.length?hostOf(city.key,p.x,p.z,mates.map(m=>m.city.key).filter(k=>mixOf(k)>=1),rise):null, [mx,mz]=own?convert(city.key,own,p.x,p.z):[0,0];
    const to=own&&within(MAPS[own],mx,mz,45)?{key:own,x:mx,z:mz,turn:MAPS[own].angle-MAPS[city.key].angle}:!within(MAPS[city.key],p.x,p.z,40)?covered(into.key,p)||beyond(p.x,p.z):null;
    if(to){if(state.drive)state.yaw=p.heading;cross(to);}
    else{
      for(const m of mates)m.entering=false;
      const gate=want?.on?.to;
      if(next&&!next.city){next.hurry=want?.key===next.key&&!!want.on&&Math.min(want.on.out,want.on.deep>60?want.on.far:Infinity)<speed*(state.drive?mobile?20:8:14);if(want&&want.key!==next.key&&!(list.find(n=>n.key===next.key)?.cost<want.cost+150))next.stale=true;}
      if(calm&&!sat(want.key)&&!(mobile&&mates.length)&&!(next&&!next.city&&!next.failed||releasing)&&(next?.key!==want.key||next.city&&next.byCar!==byCar())){
        const [x,z]=gate?[gate.x,gate.z]:convert(city.key,want.key,p.x,p.z);
        prepare(want.key,x,z,(state.drive?p.heading:state.yaw)+MAPS[want.key].angle-MAPS[city.key].angle);
      }
      if(next?.city&&!list.some(n=>n.key===next.key)&&!(matesOf(city.key).includes(next.key)&&seamGap(city.key,next.key,p.x,p.z)<partAt())&&margin(MAPS[city.key],p.x,p.z)>(mobile?260:500)){const c=next.city;next=null;drop(c);}
    }
  }
  showCoords(now);rename(now);remember(now);
  draw();
  gov.close();busy=performance.now()-began;window.blackbox?.spent(busy);
}
// Where you are, always on screen (Tyler's bug screenshots): district, x and z in that district's metres, height, facing.
// The same numbers reproduce the view: open #<place>, then boston.state = {x, z, alt, yaw}. A click hides it for this visit.
const coordsEl=$('coords');let coordsOn=true,coordsAt=0;
function showCoords(now){
  if(now-coordsAt<200||!city)return;coordsAt=now;
  if(!coordsOn){coordsEl.textContent='';coordsEl.className='off';return;}
  const car=state.drive&&session?.car,p=car||state,yaw=car?car.heading:state.yaw;
  const deg=Math.round(((yaw*180/Math.PI)%360+360)%360),alt=state.fly&&!car?Math.round(state.alt):0;
  coordsEl.className='';coordsEl.textContent=`${city.key}  x ${p.x.toFixed(0)}  z ${p.z.toFixed(0)}${alt?`  alt ${alt}`:''}  ${deg}°${state.overview?'  overview':''}${lean?`  light mode (${lean})`:''}`;
}
function toggleCoords(){coordsOn=!coordsOn;coordsAt=0;}
coordsEl.addEventListener('click',toggleCoords);
const insideView=new T.OrthographicCamera(-1,1,1,-1,-1,1);
insideView.layers.set(PROBE);
function sendInside(o,group){
  const lights=[],culled=o.frustumCulled;
  scene.traverseVisible(l=>{if(l.isLight&&l.layers.test(camera.layers)&&!l.layers.isEnabled(PROBE))lights.push(l);});
  for(const l of lights)l.layers.enable(PROBE);
  o.traverse(x=>x.layers.enable(PROBE));o.frustumCulled=false;
  if(group)scene.add(group);
  skylight.bare(()=>post.upload(insideView));
  if(group)scene.remove(group);
  o.traverse(x=>x.layers.disable(PROBE));o.frustumCulled=culled;
  for(const l of lights)l.layers.disable(PROBE);
}
const inside=createInside(T,{scene,state,camera,renderer,mobile,getCity:()=>city,setEye:y=>{eye=y;},send:sendInside,compile:o=>{const list=[...skylight.bare(()=>post.compile(o))];return()=>list.every(m=>{const p=renderer.properties.get(m).currentProgram;return !p||p.isReady();});},
  light:{sun:scene.children.find(o=>o.isDirectionalLight&&o.name!=='Distant shadows'),fill:scene.children.find(o=>o.isHemisphereLight)},
  onEnter:p=>{$('district').textContent=p.label;$('street').textContent=p.street;},
  onLeave:()=>{tod.apply();light.position(state.x,0,state.z,false,true);eye=city.height(state.x,state.z)+city.world.pavementY(state.x,state.z);$('district').textContent=places[active][0];$('street').textContent=places[active][1];if(location.hash.startsWith('#inside-'))history.replaceState(null,'','#'+active);}});
const walker=createWalker(T,{scene,state,mobile,getCity:()=>inside.on?inside.stage:city,reduced,wire:o=>light.wire(o),link:compiled});
const guns=createGuns(T,{scene,camera,state,wire:g=>light.wire(g),getCity:()=>city,reduced});
const hero=createHero({state,walker,guns});walker.hero=hero;guns.hero(hero,walker);const nearer=createNear({scene,camera,state,walker});
const doorstep=place=>{const d=place.origin||Object.values(place.doors)[0],away=([,p])=>Math.hypot(p[3]-d.x,p[4]-d.z);return Object.entries(places).filter(([,p])=>p[2]===(place.origin?.home||place.home)).sort((a,b)=>away(a)-away(b))[0][0];};
async function visit(id){
  const place=inside.PLACES.find(p=>p.id===id);
  if(!ready||inside.busy)return;
  control.close();
  if(city.key!==place.home)await go(doorstep(place));
  else if(city.one){
    const d=Object.values(place.doors)[0];
    await carry({k:place.home,x:d.x,z:d.z},d.yaw*Math.PI/180+Math.PI);
  }
  else if(state.drive||state.fly||state.overview)reset();
  if(await inside.enter(id))history.replaceState(null,'','#inside-'+id);
}
for(const p of inside.PLACES.filter(p=>!p.dev&&!p.shop)){
  const b=document.createElement('button');
  b.innerHTML='<svg><use href="#pin"/></svg><span>'+p.label+'<em>Go inside</em></span>';
  b.onclick=()=>visit(p.id).catch(fail);
  document.querySelector('nav').append(b);
}
const skylight=createSkylight({scene,renderer,light,mobile,compile:o=>post.compile(o),built:()=>post.built,
  spot:v=>state.fly||state.overview?v.copy(camera.position):v.set(state.x,city.height(state.x,state.z)+3.2,state.z)});
if(params.get('hdr'))skylight.load(params.get('hdr')).catch(e=>console.warn(e));
window.boston={skylight,gov,post,guns,hero,walker,inside,visit,relayed,state,camera,renderer,scene,places,mobile,hdr:post.hdr,go,view,fly,reset,tod,light,
  stitch,far,bridges,flyovers,fleet,get ready(){return ready;},get city(){return city;},get active(){return active;},get mate(){return mates[0]?.city||null;},get mates(){return mates.map(m=>m.city);},get settling(){return pending||mates.some(m=>m.pending||mixOf(m.city.key)<1)||dissolve.dissolving()>0;},get owner(){return city?.one?city.world.district(state.x,state.z):city&&ownerAt(city.key,state.x,state.z);},
  get plan(){return plan.map(n=>[n.key,Math.round(n.cost),Math.round(n.gap),Math.round(n.door),n.on&&n.on.far,n.on&&n.on.out]);},
  get next(){return next&&{key:next.key,ready:!!next.city,rush:!!next.rush,failed:!!next.failed};},
  get drive(){return state.drive?session:null;},
  neighbor:(x,z)=>city&&!city.one?crossing(city.key,x,z):null,
  crossAt:(x,z)=>city&&!city.one&&!within(MAPS[city.key],x,z,40)?crossing(city.key,x,z):null};
let game=null;
const play=params.get('game'),wanted=play?play!=='off':!navigator.webdriver;
async function fillDestination(pose){
  ready=false;
  const {meadow,near}=city.grass;
  try{
    await city.fill(pose);
    if(state.drive&&session){const c=session.car;c.vx=c.vy=c.yawRate=0;session.adopt(pose.x,pose.z,pose.yaw);}
    Object.assign(state,{x:pose.x,z:pose.z,yaw:pose.yaw});
    eye=city.height(pose.x,pose.z)+city.world.pavementY(pose.x,pose.z);
    meadow.hurry(true);near.hurry(true);
    update(0,true);
    await skylight.land();
  }finally{meadow.hurry(false);near.hurry(false);ready=true;}
}
async function carry(spot,yaw){
  inside.leave();
  const by=state.drive;
  if(by)exitDrive();
  if(state.fly)fly(false);
  if(state.overview)view(false);
  if(city.key!==spot.k&&!(city.one&&spot.k!=='dorchester')){
    const near=Object.entries(places).filter(([,p])=>p[2]===spot.k).sort((a,b)=>Math.hypot(a[1][3]-spot.x,a[1][4]-spot.z)-Math.hypot(b[1][3]-spot.x,b[1][4]-spot.z))[0][0];
    await go(near);
  }
  if(city.one){
    const [x,z]=convert(spot.k,'common',spot.x,spot.z);
    yaw-=MAPS[spot.k].angle;
    spot={x,z};
  }
  const jump=city.one&&Math.hypot(spot.x-state.x,spot.z-state.z)>90;
  Object.assign(state,{x:spot.x,z:spot.z,yaw,pitch:0});
  if(jump)await fillDestination(state);
  eye=city.height(spot.x,spot.z)+city.world.pavementY(spot.x,spot.z);
  modes();update(0,true);
}
async function warmUp(){
  while(!ready)await tick();
  const settled=patience(20000), shines=o=>{let n=false;o.traverseVisible(q=>{n||=!!q.isLight;});return n;};
  const link=async(o,compile=post.compile)=>{
    compile(o);await tick();
    for(const p of [...renderer.info.programs]){
      if(p.kept)continue;
      if(p.isReady()===false)await settled(()=>p.isReady()!==false);
      if(!renderer.info.programs.includes(p))continue;
      p.getUniforms();p.kept=true;p.usedTimes++;
      await tick();
    }
  };
  await game.mods.cast?.warm?.();
  const towns=new Set([city,next?.city,...mates.map(m=>m.city)].map(c=>c?.group));
  for(const o of [...scene.children])if(!towns.has(o)&&!o.userData.district&&!shines(o))await link(o);
  for(const o of [city.spares?.(),game.mods['corner-folk']?.spares?.()])if(o){light.wire(o);await link(o);}
  if(city.one)await link(null,city.mirror.compile);
  const {sample}=await import('./drive/session.js');
  for(const id of [null,'interceptor','hub-cycle']){
    if(state.drive)return;
    const car=await sample({scene,renderer,light},id);
    await tick();await link(car);
    car.traverse(q=>{q.geometry?.dispose();for(const m of [q.material].flat())m?.dispose();});
  }
}
async function startGame(){
  if(!wanted||game)return;
  const {createGame}=await import('./game/index.js').catch(e=>{if(!window.startAgain?.())throw e;return new Promise(()=>{});});
  game=await createGame({T,scene,camera,renderer,state,mobile,light,guns,walker,inside,tod,places,params,visit,go,fly,travel:carry,fillDestination,setDrive,enterDrive,exitDrive,modes,post,city:()=>city,session:()=>session,mates:()=>mates.map(m=>m.city),ready:()=>ready,crashed:!!back,tour});
  window.boston.game=game;
  warmUp().catch(e=>console.warn(e));
  if(!game.mods.ui)document.documentElement.classList.remove('game');
}
addEventListener('pagehide',e=>{
  if(e.persisted)return;
  ready=false;release(city);for(const m of mates)release(m.city);if(next?.city)release(next.city);disposeSurfaces();post.dispose();
  scene.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())m?.dispose?.();o.shadow?.dispose();});
  renderer.dispose();
});
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;$('load').classList.remove('done');$('progress').textContent='Restoring the view';});
renderer.domElement.addEventListener('webglcontextrestored',()=>{try{memo?.setItem('open','1');memo?.setItem('lean','graphics lost');removeEventListener('pagehide',forget);}catch{}location.reload();});
const indoors=inside.PLACES.find(p=>'#inside-'+p.id===location.hash);
let tour=null;
const near=s=>Object.entries(places).filter(([,p])=>p[2]===s.k).sort(([,a],[,b])=>Math.hypot(a[3]-s.x,a[4]-s.z)-Math.hypot(b[3]-s.x,b[4]-s.z))[0][0];
const openAt=s=>s.inside?go(doorstep(inside.PLACES.find(p=>p.id===s.inside))):go(near(s),{x:s.x,z:s.z,heading:s.yaw*180/Math.PI,street:s.title});
const first=()=>tour?.at?openAt(tour.at):indoors?go(doorstep(indoors)).then(()=>visit(indoors.id)):go(Object.hasOwn(places,location.hash.slice(1))?location.hash.slice(1):'trinity',start);
openTour().then(t=>{tour=t;return back?go(back.id,back.drive?{common:one&&back.key==='common',x:back.x,z:back.z,heading:back.yaw*180/Math.PI,street:places[back.id][1]}:null).then(()=>{if(!back.drive)Object.assign(state,{x:back.x,z:back.z,yaw:back.yaw,fly:back.fly,alt:back.alt});}).catch(e=>{console.error(e);return first();}):first();}).then(()=>{requestAnimationFrame(frame);return startGame().catch(e=>{console.error(e);document.documentElement.classList.remove('game');});}).catch(fail);
