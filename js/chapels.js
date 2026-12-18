// Secondary Back Bay landmarks. Details share the same vertex-colour batch
// as the primary stonework and use the original OSM axes.
export function chapels({facade,limestone,glass,red,pale,copper}, {lin,cyl,g,dome}){
  const trim=lin('#a68663'), wall=lin('#876a54'),slate=lin('#444747'),cream=lin('#dcd8cc'),granite=lin('#958d86');
  const pi=Math.PI;
  // Old South. Nested pointed orders over the south entrance.
  const porch=facade(-8.4,8.61,.07,1);
  porch.block(0,10.4,0,10.41,.28,trim,1.02,15);
  porch.gable(0,10.65,10.36,5.1,.49,wall,red);
  porch.block(0,4.7,.3,5.27,.52,lin('#291e19'),.3);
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
  for(const [x,z,n] of [[-27.15,9.12,3],[6.04,7.82,5]]){
    const front=facade(x,z,.07,1);
    for(let j=0;j<n;j++)front.portal((j-(n-1)*.5)*3.46,2,11,2.08,.36,red,trim,.36);
  }
  // Arlington's columned entry and long side aisles.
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
    upper.block(0,6.14,43.9,.57,-.28,trim,1.3);
    const clock=facade(600.3+Math.sin(a)*4.11,-43.5+Math.cos(a)*4.11,Math.sin(a),Math.cos(a));
    clock.roseWindow(0,17.39,1.22,.18);
    const south=facade(5.53+Math.sin(a)*3.26,-6.65+Math.cos(a)*3.26,Math.sin(a),Math.cos(a));
    for(const u of [-1.3,1.3])south.portal(u,26.1,35.52,1.54,.21,trim,copper,.24);
    south.block(0,6.97,37.45,.74,.44,copper,.97);
  }
  // Rectangular and arched openings on the extension's lower stages.
  const sideWall=facade(-747.2,490.2,.035,1);
  sideWall.block(0,7.18,4.47,.57,.42,cream,.62);
  for(const i of [-1,1])sideWall.portal(i*1.63,5.48,10.22,1.75,.19,trim,cream,.17);
  const aisle=facade(-714,452.9,1,0);
  for(let i=-3;i<=3;i++)aisle.portal(i*3.76,15,20,1.98,.44,trim,cream,.19);
  const wing=facade(-704,465.52,0,1);
  for(let i=-2;i<=2;i++)wing.portal(i*2.92,1,8.82,1.66,.31,trim,cream,.31);
  for(let j=0;j<4;j++){
    const a=j*pi/2,nx=Math.sin(a),nz=Math.cos(a);
    const steeple=facade(-693.12+nx*3.71,453.05+nz*3.71,nx,nz);
    steeple.block(0,7.4,14.5,10.22,0,granite,1,3);
    for(let i=-1;i<=1;i++)steeple.portal(i*1.94,17.1,22.8,1.25,.08,trim,granite,.21);
    steeple.block(0,7.84,23.55,.63,.43,trim,.83);
  }
  // Christian Science Plaza, pierced drum and lantern.
  const x=-733.73,z=453.83;
  for(const [y,r] of [[22,13.22],[23,13.03],[29.3,13.2],[30,13.45]])cyl(g,x,z,r,r,y,y+.48,cream,32);
  for(let j=0;j<24;j++){
    const a=j*pi/12,nx=Math.sin(a),nz=Math.cos(a);
    const f=facade(x+nx*12.91,z+nz*12.91,nx,nz);
    f.portal(0,23.74,28.86,1.54,.32,trim,cream,.21);
    f.column(1.67,23.5,5.69,.24,.49,cream,pale);
  }
  cyl(g,x,z,1.98,1.98,39.65,40.18,cream,16);
  cyl(g,x,z,1.51,1.51,40.18,43.47,glass,16);
  for(let j=0;j<10;j++)cyl(g,x+Math.sin(j*pi/5)*1.65,z+Math.cos(j*pi/5)*1.65,.19,.15,40.15,43.5,cream,7);
  dome(g,x,z,1.94,1.94,[1,0],43.44,1.9,trim,0,16);
  cyl(g,x,z,.34,.08,45.2,46.93,copper,8);
  cyl(g,x,470,12.32,12.32,4.98,18.5,cream,28,3);
  cyl(g,x,470,14.28,14.28,18.5,20.54,cream,32,3);
  for(let i=-4;i<=4;i++){
    const a=i*pi/10;
    const f=facade(x+Math.sin(a)*12.18,470+Math.cos(a)*12.18,Math.sin(a),Math.cos(a));
    f.column(0,5,13.54,.72,1.02,cream,pale);
    f.block(0,4.26,18.54,1.75,1.94,cream,3.3,3);
    f.block(0,4.5,20.2,.52,2.24,trim,3.43);
    f.block(0,3.64,5,13.52,.18,glass,.56);
  }
  // Fairmont entrance canopy beneath the central bay, and dormered mansard.
  const hotel=facade(97.84,124.31,-.071,-1);
  hotel.block(0,69.42,24.61,.78,.81,limestone,1.12);
  hotel.poly([[-34,25.32,.38],[34,25.32,.38],[32,29.2,-1.56],[-32,29.2,-1.56]],slate,4);
  hotel.block(0,64.2,25.33,3.89,-1.54,slate,14,4);
  for(let i=-9;i<=9;i++){
    const u=i*3.27;
    hotel.block(u,1.69,25.38,2.06,.28,limestone,1.5);
    hotel.block(u,1.28,25.43,1.89,.34,glass,.2);
    hotel.gable(u,2,27.4,.84,.47,trim,limestone);
  }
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
  for(const i of [-1,0,1]){
    hotel.block(i*2.8,2.36,.05,3.54,3.04,glass,.73);
    hotel.block(i*2.8,.09,.05,3.54,3.13,trim,.16);
    hotel.block(i*2.8,2.46,2.72,.14,3.13,trim,.16);
  }
  for(const i of [-1,1])for(let j=0;j<5;j++)hotel.portal(i*(13.47+j*4.23),.31,3.99,2.61,1.11,trim,limestone,.24);
  hotel.block(0,13.2,3.56,.71,6.21,lin('#8a1b25'),7.1);
  hotel.sign('F A I R M O N T',0,3.91,6,.66,6.24,'#7e1322','#fff3ce');
  for(const i of [-1,1])hotel.column(i*5.86,0,3.58,.15,5.82,copper,trim);
}
