import { rect, SURF, PROFILE } from './kit.js';

// Local axes follow Beacon Street. The Bulfinch front and the two projecting
// white wings have different setbacks. Keep the two open forecourts walkable.
const rot = -.193, x = 141.05, z = -306.21;
const at = (u,v) => [x+u*Math.cos(rot)-v*Math.sin(rot),z+u*Math.sin(rot)+v*Math.cos(rot)];
const block = (u,v,w,d) => rect(...at(u,v),w,d,rot);
const wings = [-61,61].map(u=>block(u,-4,18,52));
const links = [-39,39].map(u=>block(u,-14.5,26,17));
const hall = block(0,0,52.5,20), rear = block(0,-74,51,104);
const marble = '#deded9', trim = '#f2ede1', lead = '#85868a';
const white = {wall:marble,finish:SURF.ASHLAR,glass:'#334151',bay:3.4,floor:4.8,win:[.48,.6],bars:[1,2]};
export const statehouse = [{
  name:'Massachusetts State House', home:'common', anchor:[x,z], height:41.4,
  outline:[hall,block(0,12,31,6),block(0,-16,52,13),rear,...links,...wings],
  build(k,active) {
    for(const r of [...wings,...links,block(0,-16,52,13),rear]){
      const h = r===rear?19:15;
      k.prism(r,active==='beacon'?-6:0,h,white,{floor:'#aba9a2',wall:marble,height:.76});
      if(k.lod<2){
        k.sweep(r,h,PROFILE.cornice,trim);
        k.sweep(r,5,PROFILE.band,trim);
        k.sweep(r,10,PROFILE.band,trim);
      }
    }
    for(const u of [-61,61]){
      k.pitched(block(u,-4,12,46),15.6,18.3,lead,{hip:1});
      if(k.lod<2)for(const v of [-23,14])k.box(...at(u,v),12,1,15.5,16.4,marble,{rot});
    }
    k.pitched(block(0,-16,113,12),15.45,18.4,lead,{hip:1});
    for(const v of [-109,-70,-40])k.pitched(block(0,v,27,18),19.4,22,lead,{hip:1});
    k.prism(hall,0,19.2,{...white,wall:'#a05a49',finish:SURF.BRICK,bay:3.45},false);
    k.pitched(hall,19.2,23,lead,{hip:1});
    k.sweep(hall,19.2,PROFILE.cornice,trim);
    k.box(x,z,18,18,19,22.5,marble,{rot});
    // The close entrance, steps, windows and gilded rotunda live in parkland.
    if(active==='common'||active==='beacon')return;
    k.cyl(x,z,8.4,8.4,22,28,marble);
    k.cyl(x,z,8.9,8.9,27.5,28.2,trim);
    k.dome(x,z,8.5,28.2,7.6,'#ffbf42',{metal:true});
    k.cyl(x,z,1.5,1.4,35,38.7,trim);
    k.dome(x,z,1.8,38.7,2,'#efb245',{metal:true});
    k.box(...at(0,14),52,8,0,4.6,marble,{rot});
    // The grand stair down from the terrace, as js/river-parks.js draws it on Beacon Hill: a landing, then 25 steps.
    k.box(...at(0,19),21,5.4,0,4.47,marble,{rot});
    if(k.lod<2)for(let j=0;j<25;j++)k.box(...at(0,22+j*.34),17,.5,0,4.735-j*.18,j%2?marble:'#d7c6aa',{rot});
    k.prism(block(0,12,31,6),4.6,19,{...white,wall:'#9b5041'});
    for(let i=-2.5;i<=2.5;i++)k.cyl(...at(i*3.39,19.8),.65,.56,4.5,19,trim,{seg:8});
    k.box(...at(0,15),21,12,18.6,19.8,trim,{rot});
    k.pitched(block(0,10,20,22),19.8,24.8,lead,{gable:trim,gableFinish:SURF.ASHLAR});
  }
}];
