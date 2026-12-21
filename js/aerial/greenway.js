import { SURF, rect, circle, beam } from './kit.js';
import { front, slab, xyz } from './theatres-parts.js';

// Civic metres. Cross Street is the long back edge of each porch. The paths and
// lawn corners follow the city map and the 2023 MassGIS view across Hanover.
const steel = '#60696b', stone = '#aaa598', paving = '#beb8ab', wood = '#995d35';
const tau = 2 * Math.PI;
const park = (name, outline, trees, build, walls = []) => ({
  name, home: 'civic', bare: true, open: true, ghost: true, height: 8,
  outline: [outline], trees, walls, build, error: [.08, .26, .85],
});

function seat(k, f, s, d) {
  const board = (a, b, lo, hi) => slab(k, f, s - 1, s + 1, d + a, d + b, lo, hi, wood);
  board(-.27, .27, .4, .48);
  for (const i of [-.78, .78]) {
    slab(k, f, s + i - .045, s + i + .045, d - .22, d + .22, 0, .4, steel);
    if (!k.lod) beam(k, xyz(f, s + i, d - .2, .38), xyz(f, s + i, d - .34, .92), .055, steel);
  }
  if (k.lod) board(-.3, -.22, .48, .87);
  else for (const y of [.56, .7, .84]) board(-.21 - y * .14, -.16 - y * .14, y, y + .11);
}

function porch(name, a, b, lawn, trees) {
  const f = front(a, b), { L, at } = f, bays = Math.round(L / 6);
  const strip = (d, w) => rect(...at(L / 2, d), L + 2, w, f.rot);
  return park(name, [...strip(0, 7), ...lawn], trees, k => {
    const bar = (s, d, w, depth, y, h, c) => slab(k, f, s - w/2, s + w/2, d - depth/2, d + depth/2, y, y + h, c);
    k.cap(strip(2, 10), .039, paving, SURF.PAVING);
    k.cap(lawn, .025, '#71904a', SURF.GRASS);
    for (let j = 0; j < lawn.length; j++) {
      const edge = front(lawn[j], lawn[(j + 1) % lawn.length]);
      k.cap(rect(...edge.at(edge.L / 2), edge.L + 1, 2.1, edge.rot), .032, stone, SURF.PAVING);
    }
    // Flush runnel, raised granite seat wall and jets on the lawn side.
    bar(L/2, 4.55, L, 3.9, .04, .088, '#548991');
    bar(L/2, 2.48, L, .48, .04, .44, stone);
    bar(L/2, 6.55, L, .28, .04, .12, stone);
    for (const d of [-1.55, 1.55]) bar(L/2, d, L + 1, .18, 4.05, .24, steel);
    const lights = [];
    for (let i = 0; i <= bays; i++) {
      const s = i * L / bays;
      bar(s, 0, .23, .26, 0, 4.6, steel);
      bar(s, 0, .18, 5.5, 4.31, .17, steel);
      if (k.lod === 2) continue;
      for (const side of [-1, 1]) beam(k, xyz(f, s, 0, 3.12), xyz(f, s, side * 1.7, 4.18), .095, steel);
      if (i % 3 === 0) {
        bar(s, -2.45, .12, .12, 0, 4.9, steel);
        bar(s, -2.16, .31, .8, 4.9, .1, steel);
        lights.push(xyz(f, s, -2, 4.81).concat('#ffdb9b'));
      }
      if (i === bays) break;
      const mid = s + L / bays / 2;
      seat(k, f, mid, .65);
      for (let j = 0; j < 3; j++) {
        const p = at(mid + (j - 1) * 1.45, 5.7), h = .75 + 1.35 * Math.sin(i * .64 + j * .23) ** 2;
        k.cyl(...p, .055, .022, .13, h, '#d1f4ff', { seg: 5 });
        k.cyl(...p, .28, .04, .13, .23, '#bedada', { seg: 6 });
        if (!k.lod) for (const t of [-1, 1]) beam(k, [p[0], h, p[1]], [p[0]+t*.1,h-.23,p[1]+.04], .025, '#c7e5ec');
      }
    }
    if (!k.lod) for (let i = -5; i <= 5; i++) bar(L/2, i * .49, L + .7, .068, 4.5, .105, steel);
    if (!k.mobile || !k.lod) k.bulbs(lights, .14);
  }, [strip(2.48, .45)]);
}

// The labyrinth centre and the offset fountain are defined by the two arcs
// in the park path. Leave the southeast entrance and northwest path open.
function armenian(k) {
  const x = 299.5, z = -121.7, fx = 286.3, fz = -113;
  k.cap(circle(x, z, 14.4, 56), .05, '#c5ad97', SURF.PAVING);
  k.cap(circle(x, z, 11.7, 64), .065, '#486b36', SURF.GRASS);
  k.cap(circle(x, z, 1.68), .08, stone, SURF.GRANITE);
  const point = (r, a) => [x + r * Math.cos(a), .083, z + r * Math.sin(a)];
  // Seven circuits in four quarters, linked by alternating hairpins.
  for (let q = 0; q < 4; q++) {
    const start = q * tau / 4 - .61, end = start + tau / 4;
    for (let j = 0; j < 7; j++) {
      const r = 2.45 + j * 1.38, n = k.lod === 2 ? 5 : 16;
      const a = start + .64/r, b = end - .64/r;
      for (let i = 0; i < n; i++) {
        const t = a + (b-a)*i/n, u = t + (b-a)/n;
        k.poly([point(r-.37,t), point(r+.37,t), point(r+.37,u), point(r-.37,u)], '#ddd6c4', SURF.GRANITE, [0,1,0]);
      }
      if (j < 6) {
        const t = j % 2 ? b : a;
        const [u,,v] = point(r+.69,t);
        k.cap(rect(u,v,1.48,.74,t), .085, '#ddd6c4');
      } else {
        const [u,,v] = point(r,end);
        k.cap(rect(u,v,.74,1.45,end), .086, '#ddd6c4');
      }
    }
  }
  for (const [r,a] of [[1.73,-.61],[11.18,.96]]) {
    const [u,,v] = point(r,a);
    k.cap(rect(u,v,1.65,.8,a), .087, '#ddd6c4');
  }
  k.cyl(fx, fz, 4.5, 4.5, .04, .22, stone, {seg: 40});
  k.cyl(fx, fz, 4, 4, .22, .25, '#42636a', {seg: 40});
  // Two separated bronze polyhedra with triangular, differently patinated facets.
  for (const s of [-1, 1]) {
    const A = [fx + s*.15, .26, fz-1.2], B = [fx+s*2, .26, fz+.3], C = [fx+s*.18,.26,fz+1.5];
    const D = [fx+s*.24, s > 0 ? 3.6 : 2.9, fz+s*.6], E = [fx+s*1.83,2.05,fz-.85];
    for (const [p, c] of [[[A,B,E],'#36403e'], [[B,C,D],'#252e30'], [[A,E,D],'#65716b'], [[B,D,E],'#485354'], [[A,D,C],'#272c2c']]) {
      k.poly(p,c); k.poly(p.reverse(),c);
    }
  }
  if (k.lod < 2) for (const a of [.25,1.9,3.9,5.45]) {
    const [u,,v] = point(15,a);
    seat(k,front([u+Math.sin(a),v-Math.cos(a)],[u-Math.sin(a),v+Math.cos(a)]),1,0);
  }
}

// Replace only the circular map shed. Keep it as a ghost for street planning.
function carousel(k) {
  const x = 336.35, z = -80.45, gold = '#d79f42', red = '#9b3026';
  const drum = (r, a, b, c) => k.cyl(x,z,r,r,a,b,c,{seg:40});
  drum(9,0,.07,paving);
  drum(6.55,.07,.36,red);
  drum(6.45,.36,.44,wood);
  drum(1.85,.44,4.15,red);
  drum(6.9,3.85,4.67,'#376384');
  for (const y of [3.8,4.65]) drum(6.99,y,y+.1,gold);
  k.cyl(x,z,7,.32,4.75,7.05,'#e3d9be',{seg:32});
  k.cyl(x,z,.28,.02,7,7.85,gold);
  const bulbs = [];
  for (let i=0;i<16;i++) {
    const a = i*tau/16, at = r => [x+r*Math.cos(a),z+r*Math.sin(a)];
    const [u,v] = at(5);
    k.cyl(u,v,.052,.052,.44,3.9,gold,{seg:6});
    if (k.lod === 2) continue;
    const [p,q] = at(6.96);
    k.box(p,q,.15,.42,3.7,4.87,red,{rot:a});
    for (let j=0;j<6;j++) {
      const t = a+j*tau/96;
      for (const h of [3.86,4.72,4.28+.27*Math.cos(t*16)])
        bulbs.push([x+7.06*Math.cos(t),h,z+7.06*Math.sin(t),h===3.86?'#39ffbb':h===4.72?'#83cfff':'#ffcf63']);
    }
    // Sea creatures on brass poles, with swept fins and forked tails.
    const c = ['#4587a4','#bb6a43','#317c81','#645785'][i%4], y = 1.14+i%3*.2;
    const f = front([u+Math.sin(a),v-Math.cos(a)],[u-Math.sin(a),v+Math.cos(a)]);
    k.dome(u,v,.39,y,.46,c,{rz:.87,rot:a,seg:9,rings:3});
    k.dome(u,v,.39,y,-.32,c,{rz:.87,rot:a,seg:9,rings:3});
    for (const s of [-1,1]) {
      beam(k,xyz(f,.36,0,y),xyz(f,0,s*.38,y+.22),.13,c);
      beam(k,xyz(f,1,s*.25,y),xyz(f,.76,s*.63,y-.2),.12,c);
      k.box(...f.at(1.52,s*.29),.08,.08,y+.11,y+.19,'#171819');
    }
    const [m,n] = at(7.9);
    k.cyl(m,n,.042,.042,.07,1.03,steel,{seg:5});
    if (i!==6 && i!==14) beam(k,[m,1,n],[x+7.9*Math.cos(a+tau/16),1,z+7.9*Math.sin(a+tau/16)],.08,steel);
  }
  if (!k.mobile || !k.lod) k.bulbs(bulbs,.069,4);
}

export const greenway = [
  { name:'Greenway Carousel', home:'civic', wide:true, ghost:true, height:8, outline:[circle(336.35,-80.45,6.6,20)],
    trees:[[323,-78],[329,-68],[345,-92],[350,-79],[345,-66]], error:[.1,.35,1], build:carousel },
  porch('North End Parks · north', [-2,-350], [51,-307], [[-22,-327],[-7,-344],[42,-304],[27,-286],[0,-307]], [[-26,-326],[-17,-313],[-6,-304],[6,-294],[16,-287],[34,-293]]),
  porch('North End Parks · south', [84,-281], [138,-245], [[56,-255],[79,-275],[134,-238],[127,-208],[96,-226]], [[55,-249],[68,-244],[80,-237],[93,-229],[105,-221],[118,-214],[127,-219],[131,-231]]),
  park('Armenian Heritage Park', rect(297,-122,46,49), [[278,-128],[285,-139],[296,-140],[307,-135],[316,-128],[314,-116],[305,-105],[295,-103],[282,-107]],
    armenian, [circle(286.3,-113,3.8,16)]),
];
