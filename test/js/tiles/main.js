import * as T from 'three';
import * as BGU from '../../vendor/BufferGeometryUtils.js';
import { lightCity, composite, surface } from '../light.js';
import { createTimeOfDay } from '../tod.js';
import { SURF_U } from '../surfaces.js';
import { reserve } from '../aerial/far.js';
import { terrain } from '../terrain.js';
import { createCar } from '../car.js';
import { streets } from './street.js';
import { houses } from './houses.js';
import { horizon } from './horizon.js';
import { landmarks } from './landmarks.js';
import { prepare, warming, warmUp } from '../dissolve.js';
import { pose, course, controls, cruise } from './drive.js';

const params=new URLSearchParams(location.search);
const mobile=params.get('q')==='low'||matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('phone',mobile);
const status=document.getElementById('status'),speed=document.getElementById('speed');
const json=async url=>{const r=await fetch(url);if(!r.ok) throw Error(url+' '+r.status);return r.json();};
async function start() {
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.11,2250);
  const renderer=new T.WebGLRenderer({canvas:surface(mobile),powerPreference:mobile?'low-power':'high-performance'});
  document.body.append(renderer.domElement);
  reserve(camera);
  const light=lightCity(scene,renderer,mobile),post=composite(renderer,scene,camera,mobile);
  const tod=createTimeOfDay({light,post,renderer,mobile});
  tod.set('golden',true,false);
  SURF_U.uWetness.value=tod.cur.wet/100;
  post.resize();
  addEventListener('resize',post.resize);
  const [manifest,routes,car]=await Promise.all([json('data/tiles/index.json'),json('data/tiles/routes.json'),createCar(T,BGU,{aCG:.61*2.453,bCG:.39*2.453,trackF:1.588,trackR:1.505,Rf:.3468,Rr:.3642,lite:mobile})]);
  const road=await streets(scene,light,mobile,manifest,renderer),height=terrain('common');
  light.wire(car.group);
  scene.add(car.group);
  const name=params.get('route');
  if(name&&!routes[name]) throw Error('Unknown route '+name);
  let route=name?course(routes[name]):null, distance=0;
  const state=route?route.position(0):pose(params.get('at')||'common,-1050.5,365.5,70');
  const input=controls(renderer.domElement,()=>route=null);
  const plan=()=>[state.x,state.z,state.yaw,state.speed];
  const city=await houses(scene,light,mobile,post,renderer);
  const sights=await landmarks(city,light,mobile,post,renderer);
  const skyline=await horizon(scene,city,light,mobile,post,renderer);
  let level=0;
  async function fill(all=false) {
    level=height(state.x,state.z);
    camera.position.set(state.x,height(state.x,state.z)+3,state.z);
    camera.rotation.set(0,-state.yaw,0,'YXZ');
    camera.updateMatrixWorld();
    await Promise.all([road.fill(...plan()),city.fill(state,all),sights.fill(camera)]);
  }
  await fill();
  status.textContent='Loading shaders';
  post.compile(scene);
  for(const {B,world} of city.districts) prepare(B.group,world.buildingGroup);
  for(const {heroes} of sights.sets) prepare(heroes.group);
  const frameReady=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  while(warming()) {
    for(let i=0;i<6&&warming();i++) warmUp(post.compile,renderer.info.programs);
    await frameReady();
  }
  for(const p of [...renderer.info.programs]) {
    while(p.isReady()===false) await frameReady();
    p.getUniforms();
  }
  let last=0,paused=false,turn=0;
  function draw(dt) {
    const {x,z,yaw}=state,dx=Math.sin(yaw),dz=-Math.cos(yaw);
    const floor=(a,b)=>skyline.level(a,b,road.level(a,b),level,yaw);
    const y=level=floor(x,z);
    const axle=(along,side)=>floor(x+along*dx+side*dz,z+along*dz-side*dx);
    const fl=axle(1.496,.794),fr=axle(1.496,-.794),rl=axle(-.957,.753),rr=axle(-.957,-.753);
    const grade=Math.atan((fl+fr-rl-rr)/4.906),tilt=Math.atan((fl+rl-fr-rr)/3.094);
    car.group.position.set(x,(fl+fr)*.195+(rl+rr)*.305+.01,z);
    car.group.rotation.set(-grade,Math.PI-yaw,tilt,'YXZ');
    for(const [i,w] of car.wheels.entries()) {
      w.spin.rotation.x+=state.speed*dt/w.r;
      if(i<2) w.steer.rotation.y=-turn*.32;
    }
    const a=yaw+input.look, arm=7*Math.cos(input.pitch),cx=x-arm*Math.sin(a),cz=z+arm*Math.cos(a);
    camera.position.set(cx,y-grade*arm+3.1+7*Math.sin(input.pitch),cz);
    camera.lookAt(x+Math.sin(a)*6,y+1.05+grade*6,z-Math.cos(a)*6);
    render(dt);
    speed.textContent=Math.round(Math.abs(state.speed)/.44704);
    status.textContent=(route?name+' · ':'')+road.active.size+' tiles';
  }
  function render(dt) {
    camera.updateMatrixWorld();
    const changed=road.update(camera,dt);
    const landmark=sights.update(camera);
    const building=city.update(state,dt);
    const {x,y,z}=camera.position;
    light.position(x,y,z,false,changed||!!building||landmark,state.yaw,!paused);
    light.time.value+=dt;
    skyline.update(camera);
    post.render();
  }
  function frame(now) {
    if(!paused) {
      const dt=last?Math.min(.1,(now-last)/1000):0;
      if(route) {
        distance=Math.min(route.length,distance+dt*cruise);
        Object.assign(state,route.position(distance));
      } else turn=input.step(state,dt);
      road.plan(...plan());
      draw(dt);
    }
    last=now;
    requestAnimationFrame(frame);
  }
  draw(1);
  window.tiles={state,road,city,sights,skyline,renderer,camera,scene,car,light,mobile,render,draw,height,routes,
    pause(v=true){paused=v;},
    get distance(){return distance;},
    async move(p){paused=true;Object.assign(state,p);await fill(true);draw(1);}
  };
  requestAnimationFrame(frame);
}
start().catch(e=>{status.textContent=e.message;console.error(e);});
