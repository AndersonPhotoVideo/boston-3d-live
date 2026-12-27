import { inset, rng, SURF } from './kit.js';
import { front, pane, slab, face } from './theatres-parts.js';
import { walls, belt } from './south-parts.js';

const white = '#dedfdb', grey = '#8b9194', dark = '#33383b', lime = '#cbbfa9', red = '#8a4334';
const roofs = '#b8b8b2';
const unit = (k, f, s0, s1, y0, y1, d, spec) => k.wall(f.at(s0, d), f.at(s1, d), y0, y1, { wall: '#4b5254', glass: '#4d676f', refl: .5, bay: s1 - s0, floor: y1 - y0, win: [.93, .95], recess: .03, bars: [1, 1], ...spec });

const slim = [[-369.7, 23.8], [-337.5, -3.2], [-336, -4.9], [-329.9, 3.5], [-329.3, 3.2], [-320.5, 13.3], [-322.3, 15.1], [-362.8, 44.1], [-365.6, 45.1], [-368.5, 42.5], [-337.5, 19.2], [-340.2, 6.9], [-377.1, 35.9], [-377.9, 33.9]];
const fin = [[-340.2, 6.9], [-379.9, 38], [-386.3, 43.8], [-375.7, 48], [-337.5, 19.2]];
const plinth = [[-375.7, 48], [-386.3, 43.8], [-379.9, 38], [-380.7, 37.4], [-343.6, -8.5], [-337.5, -3.2], [-336, -4.9], [-329.9, 3.5], [-329.3, 3.2], [-320.5, 13.3], [-322.3, 15.1], [-318.9, 24.9], [-325.9, 27.1], [-325.4, 29], [-343, 35], [-342.6, 36.7], [-373.4, 48], [-374.2, 46.7]];
function pierce(k) {
  const shop = { wall: '#a8b2b4', glass: '#3f6675', refl: .6, bay: 1.9, floor: 6.4, win: [.95, .93], recess: .06, bars: [0, 1] }, band = '#69717a';
  k.prism(plinth, 0, 6.6, shop, roofs);
  k.prism(plinth, 6.6, 7.9, { wall: '#dfe2e1', blank: true, metal: .3 }, roofs);
  const glass = { wall: '#6f9cae', glass: '#5b9bc6', refl: .82, bay: 1.55, floor: 1.675, win: [.95, .94], recess: .03, bars: [0, 0], metal: .6 }, sea = { ...glass, wall: '#7ba3aa', glass: '#77aeb9' };
  const fold = 43, a1 = inset(slim, .55), b1 = inset(fin, .55);
  k.prism(a1, 7.9, fold, sea, false); k.prism(slim, fold, 101.7, glass, roofs);
  k.prism(b1, 7.9, fold - 3.35, glass, false); k.prism(fin, fold - 3.35, 112, sea, roofs);
  k.cap(slim, fold, '#8d969c', 0, true); k.cap(fin, fold - 3.35, '#dfe3e2', 0, true);
  if (k.lod === 2) return;
  for (const f of walls(slim, 6)) {
    slab(k, f, .02, f.L - .02, -.3, .1, 101.7, 102.8, band); slab(k, f, .02, f.L - .02, -.3, .08, fold, fold + .55, band);
    const n = Math.max(1, Math.round(f.L / 10.5));
    for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .42, Math.max(.42, i * f.L / n)); slab(k, f, s - .4, s + .4, -.6, .12, 7.9, 101.7, band); }
  }
  for (const f of walls(fin, 6)) {
    slab(k, f, .02, f.L - .02, -.3, .1, 112, 113, '#e6e9e8'); slab(k, f, .02, f.L - .02, -.3, .12, fold - 3.35, fold - 2.6, '#e6e9e8');
    if (f.L > 20) slab(k, f, f.L - .5, f.L - .02, -.4, .14, 7.9, 112, '#e6e9e8');
  }
  for (const f of walls(plinth, 5)) slab(k, f, .02, f.L - .02, -.05, .9, 5.2, 5.4, grey, { bottom: true });
  k.prism(inset(slim, 2), 101.7, 104.6, { wall: '#7f898c', blank: true, metal: .5 }, roofs);
}

const south2 = [[-290.7, -9.4], [-303.3, 7.6], [-305, 20.1], [-243.3, -3], [-250.3, -21.9], [-288.9, -7.8]];
const west = [[-294.8, -68.1], [-321.2, -34.7], [-305.2, -22.2], [-278.8, -55.6]];
const towerW = [[-305.2, -22.2], [-321.2, -34.7], [-336.1, -16.2], [-303.3, 7.6], [-290.7, -9.4]];
const towerN = [[-294.8, -68.1], [-264.4, -44], [-247.6, -64.6], [-260.2, -75.3], [-263.1, -71.6], [-276.6, -82.9], [-280.2, -85.3]];
const towerE = [[-233.2, -41.6], [-254.5, -34.4], [-250.3, -21.9], [-242.6, -1.3], [-221.3, -9.9]];
const gap = [[-248.8, -63.1], [-239.9, -39.3], [-247.5, -36.7], [-255.2, -55.2]];
const plot = [[-336.1, -16.2], [-312, 1.1], [-305, 20.1], [-243.3, -3], [-242.6, -1.3], [-221.3, -9.9], [-233.2, -41.6], [-254.5, -34.4], [-250.3, -21.9], [-288.9, -7.8], [-305.2, -22.2], [-278.8, -55.6], [-264.4, -44], [-247.6, -64.6], [-260.2, -75.3], [-263.1, -71.6], [-276.6, -82.9], [-280.2, -85.3], [-294.8, -68.1]];
function trilogy(k) {
  const home = { glass: '#3c5254', refl: .4, bay: 4.4, floor: 3.3, win: [.5, .6], recess: .18, bars: [1, 0] };
  const mass = (ring, brickTop, top, green) => {
    k.prism(ring, 0, 5.2, { wall: lime, finish: SURF.LIMESTONE, glass: '#33454a', refl: .4, bay: 5.4, floor: 5.2, win: [.76, .74], recess: .3, bars: [2, 1] }, false);
    k.prism(ring, 5.2, 8.5, { ...home, wall: lime, finish: SURF.LIMESTONE }, false);
    k.prism(ring, 8.5, brickTop, { ...home, wall: red, finish: SURF.BRICK }, false);
    k.prism(ring, brickTop, top, { ...home, wall: lime, finish: SURF.LIMESTONE }, roofs);
    k.prism(inset(ring, 4.2), top, top + 2.6, { wall: grey, blank: true, metal: .4 }, roofs);
    if (k.lod === 2) return;
    for (const f of walls(ring, 7)) {
      belt(k, f, 8.3, 8.7, .22, '#d9cfbb'); belt(k, f, brickTop - .2, brickTop + .2, .22, '#d9cfbb'); belt(k, f, top - .35, top + .3, .3, '#d6ccb8');
      slab(k, f, .3, f.L - .3, .05, 1.1, 4.3, 4.45, dark, { bottom: true });
      const n = Math.max(1, Math.round(f.L / 8.8)), w = f.L / n;
      for (let i = 0; i < n; i++) {
        const s = (i + .5) * w, tall = i % 2 ? top - 2.2 : brickTop + 3.1, c = green ? '#66705c' : '#6f7672';
        const a = f.at(s - 1.45, -.05), b = f.at(s + 1.45, -.05), c0 = f.at(s - 1.45, .95), d0 = f.at(s + 1.45, .95), g = { wall: c, glass: '#4d6a69', refl: .5, bay: 2.9, floor: 3.3, win: [.84, .74], recess: .06, bars: [1, 0], metal: .4 };
        k.wall(c0, d0, 8.8, tall, g); k.wall(a, c0, 8.8, tall, { ...g, bay: 1, win: [.6, .74], bars: [0, 0] }); k.wall(d0, b, 8.8, tall, { ...g, bay: 1, win: [.6, .74], bars: [0, 0] });
        if (k.lod) { k.poly([a, c0, d0, b].map(p => [p[0], tall, p[1]]), c, 0, [0, 1, 0]); continue; }
        slab(k, f, s - 1.55, s + 1.55, -.05, 1.05, tall, tall + .2, c); slab(k, f, s - 1.5, s + 1.5, -.05, 1, 8.6, 8.8, c, { bottom: true });
        for (let y = 11.8; y < brickTop - 1; y += 3.3) for (const e of [-1, 1]) if (w > 6.5 && f.L > 24) {
          const q = s + e * w * .33;
          slab(k, f, q - 1.05, q + 1.05, -.05, .16, y - .12, y + .1, '#d3c8b3', { bottom: true });
        }
      }
    }
  };
  mass(south2, 25, 34.7, true); mass(west, 25, 34.7, false); mass(towerW, 38.2, 54.8, false); mass(towerN, 38.2, 58.2, true); mass(towerE, 28.3, 41.4, false);
  k.prism(gap, 4.4, 4.9, { wall: '#6b7375', blank: true, metal: .4 }, '#8c9496'); k.cap(gap, 4.39, '#7c8385', 0, true);
  if (k.lod < 2) for (const p of inset(gap, 1)) k.cyl(...p, .16, .16, 0, 4.4, grey, { seg: 7, cap: false });
}

const round = [[-206.5, -28.3], [-207.7, -34.4], [-212.7, -51.8], [-219.4, -69.7], [-222.8, -77.7], [-222.3, -80.3], [-221.1, -81.5], [-206.5, -86.1], [-203.5, -86.5], [-201.3, -85], [-200.5, -82.3], [-200.7, -78.8], [-194.9, -57.9], [-185.2, -34.1], [-183.8, -31.8], [-183.1, -29], [-184.3, -26.5], [-196.8, -21.6], [-200.4, -21.1], [-203.5, -22.6], [-205.1, -24.6]];
const under = [[-182.7, -90.4], [-178.6, -93], [-180.2, -97.8], [-166.9, -102.7], [-168.8, -106.5], [-203.4, -93.6], [-202.8, -91.7], [-221.8, -84.9], [-224, -83.3], [-225.3, -81.3], [-225.7, -78.7], [-225.3, -75.9], [-213.9, -52.1], [-207, -24.4], [-205.2, -21.5], [-203.2, -20], [-199.7, -20], [-196, -20.9], [-180.6, -27.1], [-179.9, -25.3], [-144.1, -38.6], [-145.4, -41.2], [-158.1, -36.4], [-159.7, -42.7], [-164.9, -41.6], [-165, -54.9], [-168.8, -65.4]];
const office = [[-180.2, -97.8], [-166.9, -102.7], [-168.8, -106.5], [-146.5, -114.7], [-120.9, -47.2], [-144.1, -38.6], [-145.4, -41.2], [-158.1, -36.4], [-159.7, -42.7], [-164.9, -41.6], [-165, -54.9], [-168.8, -65.4], [-182.7, -90.4], [-178.6, -93]];
const lot = [[-225.3, -75.9], [-213.9, -52.1], [-207, -24.4], [-205.2, -21.5], [-203.2, -20], [-199.7, -20], [-196, -20.9], [-180.6, -27.1], [-179.9, -25.3], [-120.9, -47.2], [-146.5, -114.7], [-203.4, -93.6], [-202.8, -91.7], [-221.8, -84.9], [-224, -83.3], [-225.3, -81.3], [-225.7, -78.7]];
function vanNess(k) {
  k.prism(under, 0, 11.2, { wall: '#4a4f52', glass: '#33464d', refl: .5, bay: 4.2, floor: 5.6, win: [.88, .84], recess: .12, bars: [1, 1], metal: .4 }, '#7d8b6a');
  const glassy = { wall: '#b9c1c4', glass: '#46616f', refl: .62, bay: 1.7, floor: 3.35, win: [.92, .8], recess: .05, bars: [0, 0], metal: .5 };
  k.prism(round, 11.2, 41.3, glassy, false);
  k.prism(round, 41.3, 44.8, { ...glassy, glass: '#5f7a83', floor: 3.5, win: [.94, .92] }, roofs);
  k.prism(inset(round, 3.4), 44.8, 48.6, { wall: '#8d9696', blank: true, metal: .4 }, roofs);
  if (k.lod < 2) {
    k.prism(inset(round, -.7), 41.05, 41.45, { wall: '#c9cecd', blank: true }, '#c9cecd'); k.cap(inset(round, -.7), 41.04, '#9aa1a1', 0, true);
    if (!k.lod) for (let y = 14.55; y < 41; y += 3.35) { const r = inset(round, -.24); k.prism(r, y - .14, y + .14, { wall: '#ccd2d2', blank: true }, false); }
  }
  k.prism(office, 0, 8, { wall: '#53585a', glass: '#34474e', refl: .5, bay: 4.4, floor: 8, win: [.9, .8], recess: .15, bars: [1, 1], metal: .4 }, false);
  k.prism(office, 8, 38.1, { wall: '#bfc3c2', glass: '#3e535c', refl: .5, bay: 3.2, floor: 3.76, win: [.7, .72], recess: .2, bars: [1, 0], metal: .3 }, roofs);
  k.prism(inset(office, 7), 38.1, 41.6, { wall: '#8d9696', blank: true, metal: .4 }, roofs);
  if (k.lod === 2) return;
  for (const f of walls(office, 14)) {
    const n = Math.round(f.L / 6.4), w = f.L / n;
    for (let i = 0; i <= n; i++) slab(k, f, Math.max(.02, i * w - .32), Math.min(f.L - .02, i * w + .32), -.05, .5, 8, 38.6, '#b04a35');
    for (let y = 8; y < 39; y += k.lod ? 15.04 : 7.52) slab(k, f, .02, f.L - .02, -.05, .44, y - .24, y + .3, '#b04a35', { bottom: true });
  }
  const b = walls(under, 14).filter(f => f.n[1] > .5).sort((p, q) => q.a[1] - p.a[1])[0];
  if (!b) return;
  slab(k, b, 4, 8.6, .1, .5, 3, 11.8, '#b3222b');
  const [x, z] = b.at(6.3, .55), ring = (r, d, c) => k.poly(Array.from({ length: 18 }, (_, i) => { const a = i / 9 * Math.PI, p = b.at(6.3 + Math.cos(a) * r, d); return [p[0], 9.2 + Math.sin(a) * r, p[1]]; }), c, 0, [b.n[0], 0, b.n[1]]);
  if (Number.isFinite(x + z)) { ring(1.6, .53, '#f2f0ec'); ring(1.15, .56, '#b3222b'); ring(.6, .59, '#f2f0ec'); }
}

const copper = '#b48260', tower = [[-154.1, 23.2], [-151.2, 31.7], [-182.4, 43.2], [-194.2, 15.1], [-161.6, 4]], low = [[-154.1, 23.2], [-161.6, 4], [-132.8, -5.9], [-126.2, 12.9]];
const market = [[-276.1, 80.5], [-284.2, 57.9], [-286.3, 58.7], [-290.1, 48.2], [-280.5, 44.9], [-280, 46.3], [-215.7, 23.6], [-211, 36.8], [-204.4, 34.4], [-197.8, 52.8]];
function harlo(k) {
  const base = { wall: '#4d2f2c', glass: '#33454b', refl: .45, bay: 4.4, floor: 3.9, win: [.84, .74], recess: .16, bars: [1, 1] };
  k.prism(tower, 0, 7.8, base, false); k.prism(low, 0, 7.8, base, false);
  k.prism(low, 7.8, 17.9, { wall: '#4d5254', glass: '#46606a', refl: .45, bay: 3, floor: 3.35, win: [.6, .7], recess: .1, bars: [0, 0], metal: .4 }, roofs);
  const plain = k.lod > 0;
  k.prism(tower, 7.8, 56.6, plain ? { wall: copper, glass: '#46585c', refl: .4, bay: 2.8, floor: 3.05, win: [.48, .68], recess: .06, bars: [0, 0], metal: .3 } : { wall: copper, blank: true, metal: .3 }, '#8f8a82');
  const r = rng(41);
  for (const f of walls(tower)) {
    const hi = [61.4, 59.4, 61], P = (s, y, d) => { const [x, z] = f.at(s, d); return [x, y, z]; };
    for (const [d, m, c] of [[0, 1, copper], [-.35, -1, '#8d6a53']]) k.poly([P(0, 56.6, d), P(f.L, 56.6, d), P(f.L, hi[0], d), P(f.L * .55, hi[1], d), P(0, hi[2], d)], c, 0, [f.n[0] * m, 0, f.n[1] * m]);
    for (const [s0, y0, s1, y1] of [[0, hi[2], f.L * .55, hi[1]], [f.L * .55, hi[1], f.L, hi[0]]]) k.poly([P(s0, y0, 0), P(s1, y1, 0), P(s1, y1, -.35), P(s0, y0, -.35)], '#7a5b47', 0, [0, 1, 0]);
    if (k.lod) continue;
    const n = Math.max(2, Math.round(f.L / 3.3)), w = f.L / n;
    for (let i = 0; i < n; i++) {
      const wide = r() < .28 ? 1.15 : .72;
      for (let j = 0; j < 16;) {
        const y = 8.3 + j * 3.03, join = r() < .3 && j < 15 ? 2 : 1, s = (i + .5) * w + ((j + i) % 3 - 1) * .24;
        if (join > 1) pane(k, f, s - wide - .1, s + wide + .1, y - .1, y + 5.4, '#3a3d3e', { d: .04 });
        for (let q = 0; q < join; q++) unit(k, f, s - wide, s + wide, y + q * 3.03, y + q * 3.03 + 2.15, .07, { wall: '#34383a', bars: [wide > 1 ? 1 : 0, 0] });
        j += join;
      }
      slab(k, f, i * w - .05 + .06, i * w + .1, -.04, .12, 7.8, 56.6, '#8f6549');
    }
    belt(k, f, 7.6, 7.95, .3, '#38302e', 0);
  }
  k.prism(market, 0, 4.4, { wall: '#8f8172', finish: SURF.BRICK, glass: '#34454a', refl: .4, bay: 6.5, floor: 4.4, win: [.62, .62], recess: .2, bars: [2, 1] }, false);
  k.prism(market, 4.4, 8.3, { wall: '#9c8d7c', blank: true }, '#7f7d78');
  if (k.lod === 2) return;
  for (const f of walls(market, 9)) { belt(k, f, 4.2, 4.6, .3, '#6f665b', 0); belt(k, f, 7.95, 8.5, .18, '#b7aa98', 0); }
  const m = front([-280, 46.3], [-215.7, 23.6]), f = m.n[1] < 0 ? m : front([-215.7, 23.6], [-280, 46.3]), s = f === m ? 12 : f.L - 12;
  face(k, f, s, 6.3, .12, 8.6, 2.1, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#1f64ad'; g.font = `italic bold ${Math.round(H * .78)}px Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('star', W * .36, H * .5); g.fillStyle = '#3f9a4a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = (i % 2 ? .17 : .42) * H; g.lineTo(W * .74 + Math.cos(a) * q, H * .5 + Math.sin(a) * q); } g.fill(); }, { px: 512, glow: .15 });
  for (let i = 0; i < 6; i++) { const c = [[-262, 58], [-250, 52], [-236, 50], [-224, 42], [-240, 60], [-216, 50]][i]; k.box(...c, 3, 2.2, 8.3, 9.9, '#a9aca9', { rot: -.34 }); }
}

const place = (name, height, outline, build, footing) => ({ ...(footing && { footing }), name, home: 'fenway', height, wide: true, error: [.15, .8, 3.5], outline, build });
export const boylstonFenway = [
  place('Pierce Boston', 113, [plinth], pierce),
  place('Trilogy', 61, [[...plot.slice(0, 6), plot[6], gap[0], plot[13], plot[14], plot[17], plot[18]], gap], trilogy, [plot]),
  place('Van Ness', 48.6, [lot], vanNess),
  place('Harlo and Star Market', 61.5, [tower, low, market], harlo)
];
