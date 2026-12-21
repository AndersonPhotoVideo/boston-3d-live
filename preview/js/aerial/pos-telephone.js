import { SURF, PROFILE, tidy } from './kit.js';
import { onTod } from '../night.js';

// 185 Franklin Street / 50 Post Office Square, the New England Telephone and Telegraph Building (Cram & Ferguson, 1947), south of
// Post Office Square across Franklin Street. Art Deco, buff limestone over a pink-brown granite entrance, deep vertical piers with dark
// window strips between them, and a tower that steps back four times to a lantern and a roof sign.
// Sources: Commons photographs tel1..tel7 (_review/post-office-square/SOURCES-185franklin.txt), OpenStreetMap footprint (civic 111, 8 points),
// and the City of Boston 3D Smart Model (BPDA, tile BOS_I_4, "185 FRANKLIN ST"): its roof levels read off with _tools/pos_c_uv.py in the
// frame below. BPDA roofs: 23.5 front podium, 62.5 main mass, 71, 75.5, 84, 101.5 crown, 110 and 114.5 lantern and sign.
const RING = [[172, 541.3], [116.3, 469.2], [160.9, 434.8], [216.9, 506.8], [208.3, 514.1], [211.5, 518.8], [186.3, 539.6], [182.2, 534.3]];
// Frame: u runs along the Franklin Street front (west corner to north corner), v goes back into the block.
const A = [116.3, 469.2], U = [.792, -.611], V = [.614, .789];
const P = (u, v) => [A[0] + U[0] * u + V[0] * v, A[1] + U[1] * u + V[1] * v];
const R = (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
const FRONT = [-V[0], -V[1]];                                  // outward from the front wall

const lime = '#b4a78a', limeLit = '#c0b497', granite = '#8c7c70', graniteDark = '#76695f', roofing = '#7d7a73', bronze = '#8a7448';
// The window strips: dark spandrels with light panes, set between the piers.
const strips = (floor = 4.2) => ({ wall: lime, finish: SURF.NONE, glass: '#3a3835', refl: .2, bay: 4.2, floor, win: [.66, .93], recess: .45, bars: [2, 0] });
const wing = { wall: limeLit, finish: SURF.NONE, glass: '#59646c', refl: .3, bay: 3.2, floor: 3.9, win: [.5, .62], recess: .35, bars: [1, 0] };
const flat = { floor: roofing, wall: lime, height: 1, finish: SURF.CONCRETE, coping: limeLit };

// Night: the lit entrance glass follows the time of day (js/night.js).
const glows = new Map();
onTod('pos-telephone-glow', cur => { for (const [m, [base, gain]] of glows) m.emissiveIntensity = base + gain * cur.night; });
function lit(k, base, gain) {
  const m = k.extras[k.extras.length - 1]?.material;
  if (!m) return;
  m.emissiveIntensity = base; glows.set(m, [base, gain]);
}
// The entrance bay: a tall panel of pale green glass in gold mullions, lit warm from inside.
const bay = (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#b5b58b'); g.addColorStop(1, '#8c9a76');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#b79a4c'; c.lineWidth = W * .018;
  for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(W * i / 6, 0); c.lineTo(W * i / 6, H); c.stroke(); }
  for (let j = 0; j <= 7; j++) { c.beginPath(); c.moveTo(0, H * j / 7); c.lineTo(W, H * j / 7); c.stroke(); }
};

// Piers on every long wall: wide limestone fins stand .4 m proud, so the dark strips between read as deep slots.
function piers(k, ring, y0, y1, minLen = 9, every = 4.2) {
  const r = tidy(ring);
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length];
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) > minLen) k.fins(p, q, y0, y1, { every, w: 1.2, out: .4, colour: lime, finish: SURF.CONCRETE, ends: true });
  }
}

const MAIN = tidy([P(0, 6), P(56.5, 6), P(56.5, 91.5), P(45.4, 91.5), P(45.4, 98.4), P(12.4, 98.4), P(12.4, 91.5), P(0, 91.5)]);
const T1 = tidy(R(9.3, 47.2, 6, 50)), T2 = tidy(R(11.9, 44.6, 5, 56)), T3 = tidy(R(14.9, 41.2, 8.8, 52.1)), T4 = tidy(R(18, 38.5, 17.9, 43)), LANT = tidy(R(24.3, 32.3, 23.5, 31.3));
const FRONT_UV = tidy(R(0, 56.5, 0, 6));

export const pos_telephone = [{
  name: '185 Franklin Street (50 Post Office Square)', home: 'civic', wide: true, ghost: true, height: 114.5, outline: [RING], error: [.2, 1, 3.5],
  build(k) {
    const mid = k.lod < 2, near = k.lod === 0;
    // The main mass, 62.5 m, with a granite base along the street.
    k.prism(MAIN, 0, 9, { ...wing, wall: '#8f8272', finish: SURF.GRANITE, bay: 4.2, floor: 4.5, win: [.45, .6] }, false);
    k.prism(MAIN, 9, 62.5, (i, p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 9 ? strips(4.2) : wing, flat);
    // The front podium, 23.5 m, in front of the main wall, and the entrance block of granite.
    k.prism(FRONT_UV, 0, 23.5, { ...wing, floor: 4.3 }, flat);
    k.prism(tidy(R(20.5, 35.5, -1.1, 6)), 0, 25.5, { wall: granite, finish: SURF.GRANITE, blank: true }, { floor: roofing, wall: graniteDark, height: .6, finish: SURF.GRANITE });
    k.prism(tidy(R(22.5, 33.5, -1.1, 5)), 25.5, 30, { wall: graniteDark, finish: SURF.GRANITE, blank: true }, { floor: roofing, wall: graniteDark, height: .5 });
    // Franklin Street's low wings read straight across the park. Carry
    // the granite down to the sidewalk with recessed bronze entrance bays.
    const rot=Math.atan2(U[1],U[0]);
    for(const [a,b] of [[0,20.5],[35.5,56.5]]){
      const step=(b-a)/6;
      k.box(...P((a+b)/2,-.14),b-a,.32,0,5.35,granite,{rot,finish:SURF.GRANITE});
      for(let j=0;j<6;j++){
        const u=a+(j+.5)*step;
        k.box(...P(u,-.34),step-.83,.14,.36,4.5,'#26353a',{rot});
        if(mid){
          for(const d of [-.74,0,.74]) k.box(...P(u+d,-.46),.075,.16,.36,4.52,bronze,{rot,metal:true});
          k.box(...P(u,-.48),step-.78,.17,3.32,3.46,bronze,{rot,metal:true});
          k.box(...P(u,-.35),step-.57,.54,4.51,4.82,limeLit,{rot});
        }
      }
      k.fins(P(b,0),P(a,0),5.35,23.5,{every:step,w:.56,out:.52,colour:limeLit,finish:SURF.CONCRETE});
    }
    for(const y of [5.35,18.9,23.3]) k.sweep(FRONT_UV,y,PROFILE.band,limeLit);
    // The setbacks.
    k.prism(T1, 62.5, 71, strips(4.2), false);
    k.prism(T2, 71, 75.5, strips(4.5), flat);
    k.prism(T3, 75.5, 84, strips(4.2), flat);
    k.prism(T4, 84, 101.5, strips(4.4), flat);
    k.prism(LANT, 101.5, 110, { wall: limeLit, finish: SURF.CONCRETE, glass: '#59646c', refl: .3, bay: 2.1, floor: 4.2, win: [.5, .7], recess: .3, bars: [1, 0] }, flat);
    // Rear: the high penthouse over the back of the roof.
    k.prism(tidy(R(6.3, 50.6, 66.5, 92)), 62.5, 66.5, { wall: lime, finish: SURF.CONCRETE, blank: true }, flat);
    if (!mid) return;
    k.sweep(FRONT_UV, 23.5, PROFILE.cornice, limeLit, { finish: SURF.CONCRETE });
    for (const [r, y] of [[MAIN, 62.5], [T2, 75.5], [T3, 84], [T4, 101.5]]) k.sweep(r, y, PROFILE.cornice, limeLit, { finish: SURF.CONCRETE });
    k.sweep(MAIN, 9, PROFILE.band, limeLit, { finish: SURF.CONCRETE });
    piers(k, MAIN, 9, 62.5);
    piers(k, T1, 62.5, 71, 9); piers(k, T2, 71, 75.5, 9); piers(k, T3, 75.5, 84, 9); piers(k, T4, 84, 101.5, 9);
    // The roof sign and its frame on the lantern.
    k.box(...P(28.3, 27.4), 8.4, 7.8, 110, 111, '#6c6e70', { rot: Math.atan2(U[1], U[0]), metal: true });
    k.box(...P(28.3, 27.4), 7.4, .3, 111, 114.5, '#8a8c8e', { rot: Math.atan2(U[1], U[0]), metal: true });
    k.box(...P(28.3, 27.4), .3, 6.8, 111, 114.5, '#8a8c8e', { rot: Math.atan2(U[1], U[0]), metal: true });
    // Front: the medallion over the entrance, the entrance bay and the bronze canopy.
    const front = [FRONT[0], FRONT[1]];
    const [mx, mz] = P(28, -1.77);
    k.sign(mx,26.9,mz,3,3,front,(c,w,h)=>{
      c.translate(w/2,h/2);
      for(const [r,col] of [[.49,'#ba9e60'],[.42,'#57483a'],[.33,'#b79955']]){
        c.fillStyle=col;c.beginPath();c.arc(0,0,w*r,0,Math.PI*2);c.fill();
      }
      c.fillStyle='#54412d';c.beginPath();c.moveTo(-.2*w,.13*h);
      c.quadraticCurveTo(0,-.55*h,.2*w,.13*h);c.fill();
      c.fillRect(-.22*w,.12*h,.44*w,.045*h);
    },{px:128,glow:.1});
    k.fins(P(20.5, -1.1), P(35.5, -1.1), 0, 25.5, { every: 1.9, w: 1, out: .6, colour: graniteDark, finish: SURF.GRANITE, ends: true });
    // Over the bronze canopy the entrance grille narrows in three steps.
    // The front of each pier is nearer the park than the glazing.
    for (let i=0;i<3;i++) {
      const w=11.2-i*1.5, y=21.7+i*1.28;
      k.box(...P(28,-1.84),w,.45,y,y+1.25,graniteDark,{rot});
      for(let j=-3;j<=3;j++) k.box(...P(28+j*w/8,-2.1),.24,.27,y,y+1.25,bronze,{rot,metal:true});
    }
    for (const u of [25,28,31]){
      k.box(...P(u,-1.82),2.65,.28,0,6.8,'#202c31',{rot});
      for(const d of [-1.21,0,1.21]) k.box(...P(u+d,-2.03),.12,.21,0,6.8,bronze,{rot,metal:true});
      for(const y of [3.1,4.3,5.5]) k.box(...P(u,-2.04),2.62,.19,y,y+.11,bronze,{rot,metal:true});
    }
    const [bx, bz] = P(28, -1.5);
    k.sign(bx, 14.6, bz, 7.2, 14, front, bay, { glow: .3, px: 256 }); lit(k, .3, 3.4);
    k.box(...P(28, -2.4), 8.4, 2.4, 7.2, 7.7, bronze, { rot: Math.atan2(U[1], U[0]), metal: true });
    if (!near) return;
    // Rooftop plant on the rear roof.
    for (let i = 0; i < 5; i++) { const [x, z] = P(31.5 + i * 3.6, 60 + (i % 2) * 6); k.box(x, z, 3, 2.4, 66.5, 69.2 + (i % 3) * .4, '#9a9d9f', { rot: Math.atan2(U[1], U[0]), metal: true }); }
  },
}];
