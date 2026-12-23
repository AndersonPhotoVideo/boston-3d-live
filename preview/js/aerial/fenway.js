import { circle, rect, SURF } from './kit.js';
import { skins, lightTower, monster, signFrame, fieldGlow } from './fenway-faces.js';
import { citgoSign } from '../citgo.js';

// Fenway district metres. Home, the foul lines and the notch at the Triangle
// come from the pitch ring. The grandstand follows the streets, not a circle.
const outer=[[-106,-311],[-83,-342],[-25,-345],[94,-342],[119,-328],[134,-287],[122,-239],[52,-206],[-59,-191]];
const front=[[-38,-318],[-36,-290],[-38,-251],[-34,-239],[-24,-232],[-11,-231],[16,-235],[47,-246],[81,-254],[96,-267],[78,-313],[45,-333]];
const back=[[-77,-316],[-82,-294],[-71,-244],[-64,-226],[-55,-210],[-28,-203],[24,-211],[52,-219],[109,-238],[123,-270],[104,-327],[50,-342]];
const shell=[[-95,-321],[-99,-292],[-80,-242],[-73,-223],[-59,-191],[-26,-195],[26,-201],[55,-209],[118,-232],[133,-282],[117,-328],[90,-342]];
const green='#286558', rim='#4a8574', red='#974646', cream='#ddd9c5';
const mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
const point=([x,z],y)=>[x,y,z];
export const fenway=[{
  name:'Fenway Park',home:'fenway',height:43,outline:[outer],
  build(k){
    const line=(a,b,w,y,h,c)=>k.box(...mix(a,b,.5),Math.hypot(a[0]-b[0],a[1]-b[1]),w,y,y+h,c,{rot:Math.atan2(b[1]-a[1],b[0]-a[0])});
    k.cap(outer,.07,'#906049');
    k.cap([[-32,-248],[-29,-287],[-18,-301],[-19,-335],[39,-335],[66,-319],[86,-267],[82,-261],[45,-253],[12,-241],[-22,-237],[-29,-241]],.105,'#679349',SURF.GRASS);
    // Clip alternating mowing passes to the straight central strip.
    for(let i=0;i<6;i++)k.cap(rect(-12+i*9,-309,4.5,49),.126,'#739e50',SURF.GRASS);
    const clay='#c4845e';
    k.cap([[-26,-246],[-26,-280],[-21,-286],[-9,-289],[4,-286],[13,-279],[15,-271],[10,-246]],.155,clay);
    k.cap(rect(-8,-263,22,22),.18,'#65934a',SURF.GRASS);
    k.cap(circle(-8,-263,3.1,16),.205,clay);
    const home=[-21.7,-249];
    for(const p of [[-22,-341],[84,-250]])line(home,p,.25,.23,.04,cream);
    for(const p of [home,[5.7,-249.3],[5.4,-276.7],[-22,-276.4]])k.box(...p,.55,.55,.23,.32,cream);
    const sk=skins(k,shell), back2=sk.jersey;
    for(let i=0;i<front.length-1;i++){
      const j=i+1, h=i>=9?11:16;
      const strip=(a,b,y,Y,c)=>k.poly([point(mix(front[i],back[i],a),y),point(mix(front[j],back[j],a),y),
        point(mix(front[j],back[j],b),Y),point(mix(front[i],back[i],b),Y)],c,0,[0,1,0]);
      const r=[back[i],back[j],back2[j],back2[i]];
      k.prism(r,0,h,{wall:'#945440',finish:SURF.BRICK,glass:'#243636',bay:3,floor:4,win:[.55,.6]},green);
      line(front[i],front[j],.55,0,2.1,green);
      strip(0,.42,2,2+h*.35,red);
      strip(.42,.47,2+h*.35,2.2+h*.35,'#a69e86');
      strip(.47,1,2.2+h*.35,h,i>=9?green:'#344550');
      if(k.lod<2){
        const height=t=>t<.42 ? 2+h*.35*t/.42 : 2.2+h*.35+(t-.47)*(h*.65-2.2)/.53;
        for(let t=.04;t<.99;t+=.05)if(t<.41||t>.47)
          strip(t,t+.012,height(t)+.06,height(t+.012)+.06,t<.41?'#713639':'#283744');
        for(const t of [.02,.52]){
          const a=mix(front[i],front[j],t),b=mix(back[i],back[j],t);
          const c=mix(front[i],front[j],t+.035),d=mix(back[i],back[j],t+.035);
          k.poly([point(a,2.12),point(b,h+.12),point(d,h+.12),point(c,2.12)],'#a39682',0,[0,1,0]);
        }
      }
      if(i<9){
        strip(.61,1,h+3,h+4,green);
        line(mix(front[i],back[i],.61),mix(front[j],back[j],.61),.55,h+2.3,1,rim);
        k.cyl(...mix(front[i],back[i],.7),.26,.26,h*.65,h+3.25,green,{seg:6});
      }
    }
    k.prism([sk.nw[2],sk.nw[1],sk.nw[0],[-38,-318]],0,10,
      {wall:'#994f3e',finish:SURF.BRICK,bay:3.5,floor:3.5},green);
    line([-38,-318],[-24,-342],1,0,11,green);
    line([45,-333],[49,-342],1,0,11,green);
    // Green Monster, hand-operated scoreboard and the centre-field video board.
    monster(k);
    signFrame(k,-66,-322);
    fieldGlow(k);
    for(const u of [59,80])k.box(u,-328,1,1,0,27,green);
    k.box(69.5,-328,28,1.9,16,29,green,{rot:.45});
    k.box(69.5,-328,26,2,17,28,'#25343a',{rot:.45});
    for(const p of [[-22,-340],[106,-250]])k.cyl(...p,.23,.18,0,24,'#f8c948');
    for(const [x,z] of [[-74,-305],[-65,-244],[-38,-207],[33,-212],[105,-239],[101,-322],[-4,-343]])
      lightTower(k,x,z,Math.atan2(-x,z+276));
  }
},{
  // The Citgo sign over Kenmore Square, on the roof of 660 Beacon St (21.3 m). It lives here, not in landmarks.js, so it is
  // drawn whenever this district is, including at street level. The outline is a 1 m stub: the building under it stays as mapped.
  name:'Citgo sign',home:'fenway',height:54,outline:[rect(138.4,-583.8,1,1)],error:[.1,.5,2],
  build(k){
    const lattice={poly:(P,c,_s,n)=>k.poly(P.map(p=>[p[0],p[1]-.15,p[2]]),c,0,n,true)};
    for(const m of citgoSign(k.T,{x:138.4,z:-583.8,size:18.3,y1:52.1,bearing:65},{SY:.15,g:lattice,mobile:k.lod>0}))k.extras.push(m);
  }
}];
