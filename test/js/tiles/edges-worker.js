import { createBuilder } from './edges-build.js';
import { paint } from './road-wear.js';

let builder=null;
addEventListener('message',({data})=>{
  if(data.init) {
    builder=createBuilder(data.init);
    const atlas=paint(data.init.texels);
    postMessage({atlas},[atlas.buffer]);
  } else if(data.add) builder.add(data.add,data.turf,data.trees);
  else if(data.drop) builder.drop(data.drop);
  else if(data.chunk) {
    const made=builder.chunk(...data.chunk),move=[];
    for(const part of [made.ribbon,made.wear]) {move.push(part.index.buffer);for(const a of part.attributes) move.push(a.buffer);}
    for(const part of [made.solids,made.leaves,made.near]) for(const a of Object.values(part)) move.push(a.buffer);
    postMessage(made,move);
  }
});
