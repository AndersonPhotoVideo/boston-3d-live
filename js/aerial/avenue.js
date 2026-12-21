import { SURF, PROFILE, tidy } from './kit.js';
import { front, slab, pane, face, sideFace, archBand } from './theatres-parts.js';
import { Shop, CAFE, CASES, facing, along } from './northend-parts.js';

const cream='#dfd2b9', bronze='#363331', brick='#904734', slate='#55545a';
export const masonry=(wall=brick,bay=3,floor=3.6)=>({wall,finish:wall===brick?SURF.BRICK:SURF.ASHLAR,
  bay,floor,glass:'#25303a',win:[.49,.66],bars:[2,2],recess:.48,refl:.25});
export const place=(name,ring,height,build,home='backbay')=>({
  name,home,outline:[ring],height,build,wide:true,clear:true,ghost:true,error:[.17,.85,3.5]
});
export const label=(name,bg,ink,font='fira')=>(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  // The North End outline fonts only contain letters used on Hanover.
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  const family=font==='baskerville'?'Georgia':font==='norican'?'Georgia':'Arial';
  c.font=(font==='norican'?'italic ':'')+'bold '+h*.68+'px '+family;
  c.fillText(name,w/2,h*.52,w*.92);
};

// Wall coordinates run left to right as seen from the pavement. On the
// outer blocks the map has only a distant box, so supply its host as well.
export function shop(name,a,b,col,ink,{host,height=15,home='backbay',stripe,blade,door,frame=bronze,font,theme=CAFE[2],offset=.12}={}){
  const f=front(a,b), ring=host||[a,b,f.at(f.L,1),f.at(0,1)];
  return {...place(name,ring,host?height+1:4.4,k=>{
    if(host){
      k.prism(host,0,4,{wall:frame,blank:true},false);
      k.prism(host,4,height,masonry(),slate);
      k.sweep(tidy(host),height,PROFILE.cornice,cream);
    }
    if(k.lod===2)return;
    const S=new Shop(k,[a,b],.32,offset), L=S.L;
    const opening=[.23,1.52,0,2.95], display=[1.68,L-.22,.46,2.95];
    S.skin(0,0,3.94,[opening,display],frame,{finish:SURF.PAINT});
    S.door(0,opening,{frame,solid:door,theme:CAFE[0]});
    S.window(0,display,{frame,cols:Math.ceil((L-2)/2.2),theme,bar:2.38});
    S.box(.04,L-.04,0,.16,3.04,3.89,col);
    S.signs.board(facing(S.f,L/2,3.47,.18),L-.25,.78,label(name,col,ink,font),{lit:.75});
    if(!door)S.awning(0,0,2.44,3.03,.98,{col,stripe,s0:.09,s1:L-.09,v:.18});
    if(blade){
      S.box(L-.38,L-.3,-.1,1.46,3.94,4.04,frame);
      for(const dir of [-1,1])S.signs.board(along(S.f,L-.34+dir*.045,3.52,.91,dir),1.06,.79,label(blade,col,ink,font),{lit:.85});
    }
    if(S.near)for(const s of [.25,L-.25])S.globe(S.f,s,2.85,.11);
    S.done();
  },home),shopLine:host?null:[a,b],bare:!host,open:!host,wide:!!host,clear:!!host};
}

// Mass Ave and Huntington. OSM ways 29741813, 29715441 (west wing
// only), 181035324 and 244558109. The colonnade owns the east wing.
const hort=[[-780.3,606.2],[-813.8,552],[-789.1,536.3],[-757.6,590.5]];
const press=[[-826.8,356.8],[-812.9,330.1],[-666.9,405.7],[-679,429.5],[-726.6,399.7],[-728.3,402.9],[-759.4,386.8],[-761.4,390.7],[-781.9,384.7],[-812.2,369.1],[-810.7,366.3]];
const hunt=[[-877.3,714.2],[-859.3,742.1],[-837.9,728.2],[-854.9,700.2]];
const berk=[[-783.8,131.7],[-849.9,137.7],[-851.3,122.5],[-785.2,116.7]];

function horticulture(k){
  const r=tidy(hort);
  k.prism(r,0,3.2,masonry(cream,4.5,3.2),false);
  k.prism(r,3.2,18.7,masonry(brick,4.5,7.75),slate);
  for(const y of [3.2,10.9,16.8])k.sweep(r,y,PROFILE.band,cream);
  k.sweep(r,18.7,PROFILE.grand,cream);
  k.prism([[-788,580],[-804,554],[-790,545],[-774,571]],18.7,20.5,masonry('#ac9987',2,2),slate);
  r.forEach((a,i)=>{
    const f=front(a,r[(i+1)%4]), n=Math.round(f.L/4.5), step=f.L/n;
    for(let j=0;j<n;j++){
      const s=(j+.5)*step;
      slab(k,f,s-1.38,s+1.38,0,.28,15.97,16.4,cream);
      if(k.lod===2)continue;
      for(const side of [-1,1]){
        const u=s+1.22*side;
        slab(k,f,u-.12,u+.12,0,.22,4.35,9.54,cream);
      }
      slab(k,f,s-1.45,s+1.45,0,.41,9.48,9.8,cream);
      archBand(k,f,s,9.65,.95,1.17,0,.32,cream,{a0:.34,a1:2.8});
    }
    for(const s of [.65,f.L-.65])for(let y=3.2;y<16.6;y+=.84)
      slab(k,f,s-.6,s+.6,0,.18,y,y+.77,'#b46248');
    if(f.n[0]<-.7){
      const m=f.L/2;
      slab(k,f,m-2.5,m+2.5,0,.55,0,6.9,cream);
      pane(k,f,m-1.65,m+1.65,.03,5.55,bronze,{d:.58});
      face(k,f,m,6.2,.6,4.8,.62,label('HORTICULTURAL HALL',cream,bronze,'baskerville'));
    }
  });
}
function publishing(k){
  const r=tidy(press),f=front(press[1],press[0]);
  k.prism(r,0,5,masonry('#ab9c87',3,5),false);
  k.prism(r,5,23,masonry('#d1c6ae',3.6,6),slate);
  for(const y of [5,19,23])k.sweep(r,y,y===23?PROFILE.grand:PROFILE.cornice,cream);
  for(let i=0;i<6;i++){
    const s=3+i*(f.L-6)/5;
    k.cyl(...f.at(s,1.5),.72,.58,4.4,18.1,cream,{seg:12});
    for(const y of [4,17.9])slab(k,f,s-.87,s+.87,.65,2.35,y,y+.62,cream);
  }
  slab(k,f,1,f.L-1,0,2.6,18.5,20.4,cream,{bottom:true});
  slab(k,f,1,f.L-1,0,2.6,0,4,'#b4a691');
  const m=f.L/2;
  slab(k,f,m-4,m+4,0,3,0,6.5,bronze);
  face(k,f,m,5.7,3.03,7.9,1,label('THE MARY BAKER EDDY LIBRARY',bronze,cream,'baskerville'));
}
function stage(k,r,f,berklee){
  const h=berklee?18.5:17,m=f.L/2,col=berklee?'#dfd6c6':brick;
  k.prism(r,0,h,masonry(col,4.4,5.7),slate);
  k.sweep(tidy(r),h,PROFILE.cornice,cream);
  slab(k,f,0,f.L,0,.15,0,h-.65,col,{finish:berklee?SURF.ASHLAR:SURF.BRICK});
  for(const i of [-1,0,1]){
    const s=m+i*f.L*.27;
    slab(k,f,s-1.72,s+1.72,.15,.3,0,4,bronze);
    for(const u of [-.73,.73])pane(k,f,s+u-.6,s+u+.6,.28,3.6,'#456074',{d:.33,finish:SURF.WINDOW});
    if(berklee){
      pane(k,f,s-1.45,s+1.45,6,13,'#27252a',{d:.2});
      archBand(k,f,s,13,0,1.46,.2,.22,bronze);
      archBand(k,f,s,13,1.46,1.8,.16,.46,cream);
    }
  }
  for(const s of [1,f.L-1,m-f.L*.32,m+f.L*.32])slab(k,f,s-.4,s+.4,.12,.64,0,h-.45,cream);
  slab(k,f,.55,f.L-.55,0,3.15,4,5.3,berklee?cream:bronze,{bottom:true});
  face(k,f,m,4.65,3.18,f.L-1.2,1.2,label(berklee?'BERKLEE PERFORMANCE CENTER':'THE HUNTINGTON',berklee?cream:bronze,berklee?bronze:cream));
  if(berklee){
    slab(k,f,m-.38,m+.38,.2,2.5,5.3,16.5,'#241f20');
    for(const dir of [-1,1])sideFace(k,f,m+dir*.4,10.9,1.35,2.28,11.2,dir,(c,w,h)=>{
      c.fillStyle='#231f20';c.fillRect(0,0,w,h);
      [...'BERKLEE'].forEach(ch=>{label(ch,'#231f20','#fff4df')(c,w,h/7);c.translate(0,h/7)});
    });
  }else{
    slab(k,f,m-8,m+8,.15,.48,6,15.4,cream);
    face(k,f,m,10.7,.5,15.2,8.4,label('HUNTINGTON','#a82725','#fce39d','baskerville'));
    slab(k,f,2,f.L-2,-30,-19,h,24,brick);
  }
  if(!k.lod)k.bulbs(Array.from({length:36},(_,i)=>{const [x,z]=f.at(1+i*(f.L-2)/35,3.06);return [x,3.94,z]}));
}
export const avenue=[
  place('Horticultural Hall',hort,21,horticulture),
  place('Christian Science Publishing House',press,24,publishing),
  place('Huntington Theatre',hunt,24,k=>stage(k,hunt,front(hunt[3],hunt[0]),false)),
  place('Berklee Performance Center',berk,19,k=>stage(k,berk,front(berk[2],berk[1]),true)),
  shop('Pho Basil',[-867.9,259.3],[-868.76,253.4],'#55362c','#e7dc91',{stripe:'#bba575',font:'norican',offset:.38}),
  shop('MUMBAI SPICE',[-858.3,490.3],[-859.14,479],'#d1ad49','#342321',{frame:'#231f26',offset:.35,height:38.9,host:[[-859.4,474.4],[-858.3,490.3],[-855.6,490.1],[-854.6,523.5],[-877.3,521.3],[-894.8,512.5],[-897.1,482.1],[-880.1,481],[-880.3,472.7]]}),
  shop('LUCY ETHIOPIAN CAFE',[-744.9,646.4],[-733.7,664.8],'#42362e','#efcc64',{theme:CASES[2],offset:.24,height:44,host:[[-744.9,646.4],[-732.1,637.8],[-714.4,660.5],[-720.9,664.4],[-708.1,685.4],[-725.9,692.3],[-740.2,668.7],[-733.7,664.8]]}),
  shop('CVS pharmacy',[-470.8,461.5],[-481.1,468],'#b92129','#fffaf5',{frame:'#e1d7cc',blade:'CVS',offset:.34})
];
