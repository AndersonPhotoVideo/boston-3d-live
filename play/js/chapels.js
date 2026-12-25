import { LANDMARKS } from './landmarks-data.js';

const FAIRMONT=LANDMARKS.find(l=>l.slug==='fairmont-copley-plaza').outline[0];

// Fine Old South masonry is a separate proximity mesh. The original porch,
// windows and tower remain in the permanent skyline batch.
export function southTrim({facade,red,pale},lin){
  const porch=facade(-8.4,8.61,.07,1), granite=lin('#958d86'), wall=lin('#876a54'), trim=lin('#a68663');
  for(let i=0;i<4;i++)porch.block(0,7.2+i*.31,0,.56-i*.14,1.2+i*.34,granite,1.45);
  porch.block(0,4.84,5.14,.33,1.02,pale,.66);
  for(const u of [-2.31,0,2.31])porch.block(u,.12,.55,4.59,.62,red,.24);
  for(const u of [-1.16,1.16])for(const y of [1,2.94])porch.block(u,1.88,y,1.58,.57,lin('#41291e'),.07);
  porch.ring(0,7.11,1.29,.24,1.33,wall,true,pale);
  porch.ring(0,7.11,1.53,.15,1.37,trim,true,pale);
  for(const [x,z,n] of [[-27.15,9.12,3]]){
    const aisle=facade(x,z,.07,1);
    for(const y of [1.66,6.27,9.66,11.57]){
      aisle.block(0,n*3.46,y,.18,.51,red,.61);
      aisle.block(0,n*3.46,y+.18,.12,.56,pale,.66);
    }
    for(let j=0;j<n;j++){
      const u=(j-(n-1)*.5)*3.46;
      aisle.block(u,.13,2,7.98,.57,trim,.24);
      aisle.ring(u,9.96,1.39,.12,.79,red,false,pale);
    }
  }
  // Twin recessed doorways, carved capitals and radial lights.
  for(const s of [-1,1]){
    const u=s*1.16;
    porch.portal(u,.56,4.48,1.86,.68,red,trim,.19,true);
    porch.ring(u,3.55,1.12,.12,.96,wall,false,pale);
    porch.column(s*2.36,.57,3.04,.18,.93,wall,pale);
    for(let j=0;j<6;j++)porch.block(s*(4.68-j*.62),.18,10.49+j*.59,.41,.78,pale,.39);
  }
  porch.column(0,.56,3.04,.16,.95,red,pale);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    porch.ring(.76*Math.cos(a),7.11+.76*Math.sin(a),.135,.053,1.07,trim,true);
  }
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2+.07, nx=Math.sin(a),nz=Math.cos(a);
    const f=facade(-17.92+nx*3.96,4.93+nz*3.96,nx,nz);
    for(const y of [4,8.8,12,19,22.8,30,34.8,42,45.8,52,61]){
      f.block(0,8.28,y,.32,.34,red,.58);
      f.block(0,8.34,y+.32,.14,.39,pale,.64);
    }
    for(const side of [-1,1])for(let j=0;j<12;j++)
      f.block(side*3.66,j%2?.64:.9,1+j*4.24,.48,.41,pale,.67);
  }
}

// Secondary Back Bay landmarks. Details share the same vertex-colour batch
// as the primary stonework and use the original OSM axes.
export function* chapels({facade,walls,limestone,glass,red,pale,copper}, {lin,cyl,g,dome,arlington=true}){
  const trim=lin('#a68663'), wall=lin('#876a54'),slate=lin('#444747'),cream=lin('#dcd8cc'),granite=lin('#958d86');
  const pi=Math.PI;
  // Old South. Nested pointed orders over the south entrance.
  const porch=facade(-8.4,8.61,.07,1);
  porch.block(0,10.4,0,10.41,.28,trim,1.02,15);
  porch.gable(0,10.65,10.36,5.1,.49,wall,red);
  porch.block(0,4.7,.3,5.27,.52,lin('#291e19'),.3);
  yield;
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const radius=2.56+j*.54,d=.7+j*.29;
      porch.column(side*radius,.12,5.52,.21,d,wall,pale);
      const pt=(k,r)=>[side*r*(2*Math.cos(k*pi/42)-1),5.56+2*r*Math.sin(k*pi/42),d];
      for(let k=0;k<14;k++){
        porch.poly([pt(k,radius),pt(k+1,radius),pt(k+1,radius+.28),pt(k,radius+.28)],k%2?trim:wall);
      }
    }
  }
  porch.roseWindow(0,7.11,1.06,.88);
  porch.roseWindow(0,12.86,.72,.81);
  yield;
  for(let j=0;j<4;j++){
    const a=j*pi/2+.07, nx=Math.sin(a),nz=Math.cos(a);
    const f=facade(-17.92+nx*3.96,4.93+nz*3.96,nx,nz);
    for(const y of [13,24,36,47]){
      for(const side of [-1,1])f.portal(side*1.1,y,y+4.7,1.03,.17,red,trim,.2);
      f.block(0,8.8,y+5.14,.42,.62,trim,1.04);
    }
    for(const side of [-1,1]){
      f.portal(1.66*side,53,61.36,2.2,.19,trim,red,.38);
      f.column(3.66*side,50,12,.42,.49,red,pale);
    }
    f.block(0,8.72,61.92,.62,.69,trim,1.5);
    const p=f.P(3.75,0,.1);
    cyl(g,p[0],p[2],.71,.68,61.8,65.1,wall,8);
    cyl(g,p[0],p[2],.81,.06,65.1,69,slate,8);
  }
  yield;
  for(const [x,z,n] of [[-27.15,9.12,3]]){
    const front=facade(x,z,.07,1);
    for(let j=0;j<n;j++)front.portal((j-(n-1)*.5)*3.46,2,11,2.08,.36,red,trim,.36);
  }
  if(arlington)arlingtonStreet({facade,red,pale},{lin});
  // Fairmont entrance canopy beneath the central bay, and dormered mansard.
  const hotel=facade(97.84,124.31,-.071,-1);
  const front=walls(FAIRMONT,-.071,-1), eaves=facade(99.26,125.565,-.0692,-1);
  eaves.block(0,74.2,24.61,.78,.81,limestone,1.12);
  eaves.poly([[-36.6,25.32,.38],[36.6,25.32,.38],[34.6,29.2,-1.56],[-34.6,29.2,-1.56]],slate,4);
  eaves.block(0,69.2,25.33,3.89,-1.54,slate,14,4);
  yield;
  for(let i=-9;i<=9;i++){
    const u=i*3.5;
    eaves.block(u,1.69,25.38,2.06,.28,limestone,1.5);
    eaves.block(u,1.28,25.43,1.89,.34,glass,.2);
    eaves.gable(u,2,27.4,.84,.47,trim,limestone);
  }
  yield;
  for(let i=-5;i<=5;i++){
    const a=i*.159;
    const nx=Math.sin(a),nz=-Math.cos(a);
    const bay=facade(101.04+nx*18.6,140.14+nz*18.6,nx,nz);
    for(let k=0;k<=6;k++){
      const y=4.6+3*k;
      bay.block(0,1.42,y,1.86,.22,glass,.34);
      bay.block(0,.074,y,1.86,.28,trim,.14);
      bay.block(0,1.8,y-.16,.19,.4,limestone,.46);
    }
    bay.block(0,3.06,24.35,.64,.56,limestone,.96);
  }
  yield;
  for(const i of [-1,0,1]){
    hotel.block(i*2.8,2.36,.05,3.54,3.04,glass,.73);
    hotel.block(i*2.8,.09,.05,3.54,3.13,trim,.16);
    hotel.block(i*2.8,2.46,2.72,.14,3.13,trim,.16);
  }
  yield;
  for(const {f,w} of front)for(let i=0,n=Math.max(1,Math.round(w/4.5));i<n;i++){
    const u=((i+.5)/n-.5)*w;
    f.portal(u,.31,3.99,2.61,.1,trim,limestone,.24);
    if(n>1)f.block((i/n-.5)*w+(i?0:.24),.43,4.31,20.3,.58,limestone,.85);
    if(n>1&&i===n-1)f.block(w/2-.24,.43,4.31,20.3,.58,limestone,.85);
    for(let j=0;j<6;j++){
      const y=4.8+j*3.21;
      f.block(u,1.53,y,2.07,.1,glass,.16);
      f.block(u,.087,y,2.07,.15,cream,.11);
      f.block(u,1.58,y+1.22,.09,.17,cream,.13);
      f.block(u,1.95,y-.18,.2,.42,limestone,.48);
    }
  }
  yield;
  for(const u of [-4.4,4.4])hotel.column(u,.03,3.54,.28,3.38,limestone,pale);
  yield;
  for(const y of [3.48,4.27])hotel.block(0,13.46,y,.09,6.34,pale,7.2);
  yield;
  for(let j=-12;j<=12;j++){
    hotel.block(j*.51,.14,3.39,.13,6.32,cream,.18);
    hotel.block(j*.51,.1,4.35,j%3?.16:.32,6.26,trim,.15);
  }
  hotel.block(0,13.2,3.56,.71,6.21,lin('#8a1b25'),7.1);
  hotel.sign('F A I R M O N T',0,3.91,6,.66,6.24,'#7e1322','#fff3ce');
  yield;
  for(const i of [-1,1])hotel.column(i*5.86,0,3.58,.15,5.82,copper,trim);
}

export function arlingtonStreet({facade,red,pale},{lin}){
  const trim=lin('#a68663'),wall=lin('#876a54'),slate=lin('#444747'),pi=Math.PI;
  const church=facade(604.21,-43.56,1,-.07);
  for(let j=0;j<6;j++)church.block(0,14.6-j*.32,j*.176,.18,4.18-j*.32,trim,5.1,3);
  for(let i=-2;i<=2;i++)church.column(i*2.81,1,10.08,.51,2.28,wall,trim);
  for(let i=-1;i<=1;i++)church.portal(i*3.58,1,7.8,2.2,.45,trim,wall,.3,true);
  church.block(0,13.88,11,1.06,3.06,trim,4.1,3);
  church.gable(0,14.31,12.04,3.33,3.14,wall,trim);
  for(const s of [-1,1]){
    const f=facade(580,-43.82+11.29*s,.07*s,s);
    for(let j=-3;j<=3;j++)f.portal(j*4.6,3.71,13.58,2.65,.6,wall,trim,.26);
    f.block(0,34.38,15.03,.61,.94,trim,1.13);
  }
  for(let j=0;j<4;j++){
    const a=j*pi/2;
    const f=facade(600.3+Math.sin(a)*4.06,-43.5+Math.cos(a)*4.06,Math.sin(a),Math.cos(a));
    f.portal(0,23,28.1,2.45,.12,trim,pale,.28);
    for(const y of [19.86,29.86,37.7])f.block(0,y>30?7.1:8.8,y,.48,y>30?-.38:.44,trim,1.63);
    for(const i of [-1,1])f.column(2.89*i,20.3,9.5,.28,.16,trim,pale);
    const upper=facade(600.3+Math.sin(a)*3.24,-43.5+Math.cos(a)*3.24,Math.sin(a),Math.cos(a));
    upper.portal(0,31,36.95,2.12,.09,trim,wall,.32);
    for(let k=0;k<8;k++)upper.block(0,2.1,31.4+k*.52,.18,.27,wall,.23);
    for(const s of [-1,1]){
      upper.column(s*1.31,30.67,6.37,.17,.34,wall,pale);
      f.column(s*1.58,22.8,5.34,.19,.3,wall,pale);
    }
    for(let i=0;i<9;i++)f.block(0,2.23,23.25+i*.39,.18,.31,slate,.23);
    for(const y of [20.34,30.34,38.18])f.block(0,y>35?7.49:9.14,y,.21,y>35?-.21:.62,pale,1.55);
    upper.block(0,6.14,43.9,.57,-.28,trim,1.3);
    const clock=facade(600.3+Math.sin(a)*4.11,-43.5+Math.cos(a)*4.11,Math.sin(a),Math.cos(a));
    clock.roseWindow(0,17.39,1.22,.18);
  }
}
