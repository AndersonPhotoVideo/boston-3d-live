import { SURF, spare, disc } from './kit.js';
import { front, xyz, slab } from './shop-parts.js';

const EAST = [-170.1, -40.4], WEST = [-204.4, -37.8], SOUTH = [-160.1, -13.9], TURN = [-162.2, -32.5], BACK = [-202.1, -11];
const C = [-165.6, -37], R = 4.85, NE = -Math.PI / 4;
const OUTLINE = [[-202.1, -11], [-160.1, -13.9], [-161.4, -32.6], [-162.3, -33.3], [-161.3, -34.2], [-160.9, -38.1], [-162.8, -40.9], [-165.5, -41.8], [-168.3, -41], [-170, -39], [-170.1, -40.4], [-204.4, -37.8]];
const BODY = [WEST, EAST, C, TURN, SOUTH, BACK];
const RED = '#a9694f', DEEP = '#965a43', BASE = '#6f4c3e', LEAD = '#69717a', DARK = '#3d454c', STEEL = '#8b9196';
const stone = { finish: SURF.ASHLAR }, clad = { finish: SURF.CLAPBOARD };
const PLACE = { shop: [0, 0, 1024, 256], word: [0, 256, 512, 384], swoosh: [512, 256, 1024, 512], lamp: [8, 392, 248, 504], door: [264, 392, 504, 504] };

let sheet = null;
function shoe(c, x, y, s, main, trim) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-24, 1, 50, 3);
  c.fillStyle = '#f6f5f1'; c.beginPath(); c.moveTo(-24, -5); c.lineTo(26, -5); c.quadraticCurveTo(27, 1, 20, 1); c.lineTo(-22, 1); c.fill();
  c.fillStyle = main; c.beginPath(); c.moveTo(-23, -5); c.lineTo(-24, -20); c.quadraticCurveTo(-18, -17, -11, -21); c.lineTo(3, -13); c.quadraticCurveTo(24, -12, 26, -5); c.fill();
  c.strokeStyle = trim; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-14, -9); c.quadraticCurveTo(-8, -3, 8, -12); c.stroke();
  c.restore();
}
function figure(c, x, y, s, top, legs) {
  const lit = (a, b, col, dark) => { const g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, dark); g.addColorStop(.3, col); g.addColorStop(.66, col); g.addColorStop(1, dark); return g; };
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 2, 24, 5, 0, 0, 7); c.fill();
  c.fillStyle = lit(-14, 14, '#3a3c40', '#17181a'); c.beginPath(); c.moveTo(-13, -44); c.bezierCurveTo(-15, -26, -12, -14, -12, -3); c.lineTo(-5, -3); c.bezierCurveTo(-4, -16, -2, -30, -1, -46); c.lineTo(3, -46); c.bezierCurveTo(4, -30, 7, -16, 8, -3); c.lineTo(15, -3); c.bezierCurveTo(14, -16, 17, -28, 14, -46); c.fill();
  c.beginPath(); c.moveTo(-4, -118); c.lineTo(4, -118); c.lineTo(5, -108); c.lineTo(-5, -108); c.fill(); c.beginPath(); c.ellipse(0, -126, 7, 10, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-20, -92); c.bezierCurveTo(-28, -78, -27, -66, -23, -54); c.lineTo(-18, -55); c.bezierCurveTo(-20, -68, -18, -78, -14, -88); c.fill(); c.beginPath(); c.moveTo(20, -92); c.bezierCurveTo(29, -80, 24, -70, 14, -62); c.lineTo(11, -67); c.bezierCurveTo(17, -72, 18, -80, 14, -88); c.fill();
  c.fillStyle = lit(-17, 17, legs[0], legs[1]); c.beginPath(); c.moveTo(-14, -70); c.lineTo(14, -70); c.bezierCurveTo(17, -58, 18, -50, 18, -38); c.lineTo(3, -37); c.lineTo(0, -54); c.lineTo(-3, -37); c.lineTo(-17, -38); c.bezierCurveTo(-18, -50, -17, -60, -14, -70); c.fill();
  c.fillStyle = lit(-22, 22, top[0], top[1]); c.beginPath(); c.moveTo(-6, -110); c.bezierCurveTo(-14, -109, -21, -106, -24, -88); c.lineTo(-15, -85); c.bezierCurveTo(-14, -78, -15, -72, -15, -64); c.lineTo(15, -64); c.bezierCurveTo(15, -72, 14, -78, 15, -85); c.lineTo(24, -88); c.bezierCurveTo(21, -106, 14, -109, 6, -110); c.quadraticCurveTo(0, -104, -6, -110); c.fill();
  c.restore(); shoe(c, x - 9 * s, y, .34 * s, '#e8562a', '#fff'); shoe(c, x + 12 * s, y, .34 * s, '#e8562a', '#fff');
}
function tick(c, x, y, w, ink) {
  const s = w / 100; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = ink; c.beginPath();
  c.moveTo(100, 2); c.lineTo(27, 33); c.bezierCurveTo(12, 39, 1, 34, 6, 20); c.bezierCurveTo(7.5, 16, 10, 12, 13, 8); c.bezierCurveTo(-3, 26, -4, 47, 12, 48); c.bezierCurveTo(17, 48.5, 24, 46.5, 31, 43.5); c.closePath(); c.fill(); c.restore();
}
function paint(c) {
  c.clearRect(0, 0, 1024, 512);
  const hue = ['#26292e', '#d9512b', '#d8d5cc', '#2456a8', '#b7c23a', '#a3202c', '#3f8f7c', '#7d8186'], cloth = [['#d9512b', '#6e210c'], ['#d8d5cc', '#77736a'], ['#2456a8', '#0e2450'], ['#33363b', '#101114']];
  for (let q = 0; q < 4; q++) {
    const x = q * 256; c.save(); c.beginPath(); c.rect(x, 0, 256, 256); c.clip();
    const wall = c.createRadialGradient(x + 128, 70, 10, x + 128, 100, 190); wall.addColorStop(0, '#b9ae9c'); wall.addColorStop(.55, '#7f776b'); wall.addColorStop(1, '#433f3a'); c.fillStyle = wall; c.fillRect(x, 0, 256, 256);
    c.fillStyle = '#34322f'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 256, 0); c.lineTo(x + 222, 30); c.lineTo(x + 34, 30); c.fill();
    const floor = c.createLinearGradient(0, 192, 0, 256); floor.addColorStop(0, '#6d5a45'); floor.addColorStop(1, '#a88d6b'); c.fillStyle = floor; c.beginPath(); c.moveTo(x + 34, 192); c.lineTo(x + 222, 192); c.lineTo(x + 256, 232); c.lineTo(x + 256, 256); c.lineTo(x, 256); c.lineTo(x, 232); c.fill();
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 34, 30); c.lineTo(x + 34, 192); c.lineTo(x, 232); c.fill(); c.beginPath(); c.moveTo(x + 256, 0); c.lineTo(x + 222, 30); c.lineTo(x + 222, 192); c.lineTo(x + 256, 232); c.fill();
    c.fillStyle = '#fff6dc'; for (const [a, b] of [[60, 14], [128, 14], [196, 14], [88, 24], [168, 24]]) { c.beginPath(); c.ellipse(x + a, b, 8, 2.6, 0, 0, 7); c.fill(); }
    if (q % 2 === 0) {
      c.fillStyle = '#26221e'; c.fillRect(x + 40, 44, 176, 132);
      for (let r = 0; r < 4; r++) { const y = 74 + r * 33, glow = c.createLinearGradient(0, y - 27, 0, y); glow.addColorStop(0, '#8d7a5e'); glow.addColorStop(1, '#4b4032'); c.fillStyle = glow; c.fillRect(x + 44, y - 27, 168, 27); c.fillStyle = '#1c1916'; c.fillRect(x + 40, y, 176, 4); for (let k = 0; k < 5; k++) shoe(c, x + 62 + k * 33, y - 1, .52, hue[(q * 3 + r * 5 + k * 3) % 8], hue[(r + k * 2 + 2) % 8]); }
      const t = q >> 1; figure(c, x + 52, 246, 1.42, cloth[t], cloth[3]); figure(c, x + 128, 250, 1.42, cloth[t + 1], cloth[t ? 0 : 2]); figure(c, x + 206, 246, 1.42, cloth[t ? 3 : 2], cloth[1]);
    } else {
      const p = c.createLinearGradient(x + 40, 40, x + 216, 140); p.addColorStop(0, q === 1 ? '#e0623a' : '#33363b'); p.addColorStop(1, q === 1 ? '#a8371a' : '#141518'); c.fillStyle = p; c.fillRect(x + 40, 40, 176, 98); tick(c, x + 66, 60, 122, '#f4f0e8');
      for (const [a, h, z] of [[20, 52, 246], [94, 74, 250], [172, 52, 246]]) { const b = c.createLinearGradient(x + a, 0, x + a + 66, 0); b.addColorStop(0, '#8f887c'); b.addColorStop(.4, '#e9e2d4'); b.addColorStop(1, '#7b7469'); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + a + 33, z, 42, 6, 0, 0, 7); c.fill(); c.fillStyle = b; c.fillRect(x + a, z - h, 66, h); shoe(c, x + a + 33, z - h - 1, 1.12, hue[(a + q) % 8], hue[(a + q + 3) % 8]); }
    }
    c.restore();
  }
  c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 900 112px "Arial Black", Impact, Arial, sans-serif'; c.fillText('NIKE', 256, 326);
  tick(c, 522, 262, 480, '#ffffff');
  const l = c.createLinearGradient(0, 384, 0, 512); l.addColorStop(0, '#ffdf9e'); l.addColorStop(.5, '#fff3cf'); l.addColorStop(1, '#ffc877'); c.fillStyle = l; c.fillRect(0, 384, 256, 128);
  c.fillStyle = '#4a4238'; for (const x of [84, 168]) c.fillRect(x, 384, 5, 128); c.fillRect(0, 445, 256, 4);
  c.drawImage(c.canvas, 0, 0, 256, 256, 256, 384, 256, 128); c.fillStyle = 'rgba(30,28,26,.35)'; c.fillRect(256, 384, 256, 128); c.fillStyle = '#2d3136'; for (const x of [256, 378, 384, 506]) c.fillRect(x, 384, 6, 128); c.fillRect(256, 384, 256, 6); c.fillStyle = '#c9ced1'; c.fillRect(368, 440, 5, 26); c.fillRect(395, 440, 5, 26); tick(c, 292, 414, 60, '#f4f0e8'); tick(c, 416, 414, 60, '#f4f0e8');
}
class Decals {
  constructor(k) { this.k = k; this.p = []; this.n = []; this.t = []; this.i = []; }
  add(f, s0, s1, y0, y1, d, place, a = 0, b = 1) {
    const [x0, v0, x1, v1] = PLACE[place], o = this.p.length / 3, u = [x0 + (x1 - x0) * a, x0 + (x1 - x0) * b];
    for (const [s, y, x, v] of [[s0, y0, u[0], v1], [s1, y0, u[1], v1], [s1, y1, u[1], v0], [s0, y1, u[0], v0]]) { this.p.push(...xyz(f, s, d, y)); this.n.push(f.n[0], 0, f.n[1]); this.t.push(x / 1024, 1 - v / 512); }
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  done() {
    const { k } = this, T = k.T;
    if (!sheet) {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; paint(cv.getContext('2d'));
      sheet = new T.CanvasTexture(cv); sheet.colorSpace = T.SRGBColorSpace; sheet.anisotropy = 8;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.t, 2)); g.setIndex(this.i);
    k.extras.push(new T.Mesh(g, new T.MeshStandardMaterial({ map: sheet, emissiveMap: sheet, emissive: 0xffffff, emissiveIntensity: .3, roughness: .3, alphaTest: .4, side: T.DoubleSide })));
  }
}
const chord = (a, r, w) => { const n = [Math.cos(a), Math.sin(a)], u = [n[1], -n[0]], p = [C[0] + n[0] * r, C[1] + n[1] * r]; return front([p[0] - u[0] * w / 2, p[1] - u[1] * w / 2], [p[0] + u[0] * w / 2, p[1] + u[1] * w / 2]); };
function glazing(k, f, s0, s1, y0, y1, d, cols, rows) {
  k.wall(f.at(s0, d), f.at(s1, d), y0, y1, { wall: DARK, glass: '#3a4a55', refl: .3, bay: s1 - s0, floor: y1 - y0, win: [.95, .97], recess: .05, bars: [cols - 1, rows - 1], seed: -1 - (Math.round(y0 * 3 + f.a[0] + s0 * 2) & 15) });
}
function pier(k, f, s, D) {
  slab(k, f, s - .72, s + .72, 0, .36, 0, 3.5, BASE, stone);
  slab(k, f, s - .62, s + .62, 0, .3, 3.5, 13.4, DEEP, stone);
  if (k.lod) return;
  slab(k, f, s - .1, s + .1, .3, .42, 3.5, 11.5, BASE);
  slab(k, f, s - .5, s + .5, .3, 1, 11.62, 11.76, DARK); slab(k, f, s - .5, s + .5, .3, 1, 12.95, 13.09, DARK);
  slab(k, f, s - .4, s + .4, .3, .88, 11.76, 12.95, '#d9b377');
  D.add(f, s - .4, s + .4, 11.76, 12.95, .9, 'lamp');
}
function shops(k, f, s0, s1, D, at) {
  slab(k, f, s0, s1, 0, .16, 0, .42, BASE, stone); slab(k, f, s0, s1, 0, .3, 3.08, 3.62, DARK);
  if (k.lod < 2) D.add(f, s0, s1, .42, 3.08, .08, 'shop', at, Math.min(1, at + .5));
  if (k.lod) return;
  const n = Math.round((s1 - s0) / 1.7), w = (s1 - s0) / n;
  for (let i = 0; i <= n; i++) slab(k, f, Math.max(s0, s0 + w * i - .05), Math.min(s1, s0 + w * i + .05), 0, .2, .42, 3.08, DARK);
  slab(k, f, s0, s1, 0, .17, 2.4, 2.47, DARK);
}
function bay(k, f, c) {
  slab(k, f, c - 2.2, c + 2.2, 0, .55, 3.62, 14, LEAD, clad);
  glazing(k, f, c - 1.95, c + 1.95, 4.45, 8.15, .57, 4, 4); glazing(k, f, c - 1.95, c + 1.95, 9.2, 11.95, .57, 4, 3);
  slab(k, f, c - 1.6, c + 1.6, 0, .8, 14.1, 16.8, DARK); glazing(k, f, c - 1.5, c + 1.5, 14.45, 16.45, .82, 3, 2);
  slab(k, f, c - 2.5, c + 2.5, 0, 1.45, 16.86, 17.06, DARK, { bottom: true });
  if (k.lod) return;
  for (const y of [8.2, 9.02, 12]) slab(k, f, c - 2.25, c + 2.25, 0, .64, y, y + .12, DARK);
  for (const s of [-3, 3]) glazing(k, f, c + s - .48, c + s + .48, 14.6, 16.3, .04, 2, 2);
  for (const s of [-2.2, 2.2]) slab(k, f, c + s - .06, c + s + .06, 0, 1.2, 16.66, 16.86, DARK);
}
function tower(k, D) {
  const seg = 40;
  k.cyl(...C, R, R, 0, 3.6, BASE, { seg, ...stone }); k.cyl(...C, R, R, 3.6, 13.5, RED, { seg, ...stone });
  k.cyl(...C, R + .35, R + .35, 13.5, 13.85, DARK, { seg }); k.cyl(...C, R - .45, R - .45, 13.85, 18, DARK, { seg });
  k.cyl(...C, R + .5, R + .5, 17.15, 17.45, LEAD, { seg }); k.cyl(...C, R + .2, R + .7, 18.3, 18.62, LEAD, { seg }); k.cyl(...C, R - .3, R - .3, 17.9, 18.3, DARK, { seg });
  const step = 34 * Math.PI / 180;
  for (let i = -2; i <= 2; i++) {
    const a = NE + i * step, f = chord(a, R + .06, 2.1);
    if (k.lod < 2) { slab(k, f, -.1, 2.2, -.35, 0, 4.4, 8.3, DARK); slab(k, f, -.1, 2.2, -.35, 0, 9.15, 12.05, DARK); }
    glazing(k, f, 0, 2.1, 4.5, 8.2, .02, 3, 4); glazing(k, f, 0, 2.1, 9.25, 11.95, .02, 3, 3);
    glazing(k, chord(a, R - .32, 2.15), 0, 2.15, 14.2, 16.9, .02, 3, 2);
    if (k.lod === 2) continue;
    const g = chord(a, R + .1, 2.35); slab(k, g, 0, 2.35, -.4, -.02, .12, 3.2, DARK);
    if (i) D.add(g, .1, 2.25, .3, 3.05, 0, 'shop', i < 0 ? (i + 2) * .25 : (i - 1) * .25 + .5, (i < 0 ? (i + 2) * .25 : (i - 1) * .25 + .5) + .25); else D.add(g, .06, 2.29, .1, 3.05, 0, 'door');
  }
  if (k.lod === 2) return;
  for (let i = -3; i <= 3; i++) { const a = NE + (i - .5) * step + step * .5 + step / 2; if (i === 3) continue; k.cyl(C[0] + Math.cos(a) * (R + .15), C[1] + Math.sin(a) * (R + .15), .13, .13, 13.85, 18.3, STEEL, { seg: 8 }); }
  const n = k.lod ? 8 : 16, a0 = NE - 1.42, a1 = NE + 1.42, P = (a, r, y) => [C[0] + Math.cos(a) * r, y, C[1] + Math.sin(a) * r];
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n, m = (a + b) / 2;
    k.poly([P(a, R, 3.62), P(b, R, 3.62), P(b, R + 1.5, 3.62), P(a, R + 1.5, 3.62)], '#93a5aa', 0, [0, 1, 0]); k.poly([P(a, R, 3.42), P(b, R, 3.42), P(b, R + 1.5, 3.42), P(a, R + 1.5, 3.42)], '#6d7a7e', 0, [0, -1, 0]);
    k.poly([P(a, R + 1.5, 3.36), P(b, R + 1.5, 3.36), P(b, R + 1.5, 3.7), P(a, R + 1.5, 3.7)], DARK, 0, [Math.cos(m), 0, Math.sin(m)]);
  }
  for (const a of [a0, a1]) k.poly([P(a, R, 3.42), P(a, R + 1.5, 3.36), P(a, R + 1.5, 3.7), P(a, R, 3.62)], DARK);
  D.add(chord(NE, R + 1.36, 3.6), 0, 3.6, 3.74, 4.58, 0, 'word');
  const f = chord(NE, R + .42, 3.5); D.add(f, 0, 3.5, 7.85, 9.5, 0, 'swoosh');
  if (k.lod) return;
  for (const s of [.9, 2.3]) slab(k, f, s - .03, s + .03, -.5, -.02, 8.58, 8.66, STEEL);
}
function build(k) {
  const D = new Decals(k), N = front(EAST, WEST), E = front(SOUTH, TURN);
  k.prism(BODY, 0, 14, { wall: RED, blank: true, finish: SURF.ASHLAR }, false);
  k.prism(BODY, 14, 17.3, { wall: LEAD, blank: true, finish: SURF.CLAPBOARD }, { floor: '#73757a', wall: LEAD, height: .45 });
  for (const f of [N, E]) { slab(k, f, 0, f.L, 0, .42, 13.82, 14.1, DARK, { bottom: true }); slab(k, f, 0, f.L, 0, .5, 17.2, 17.46, DARK, { bottom: true }); }
  const north = [.9, 9.1, 17.3, 25.5], east = [f => f.L - .9, f => f.L - 9.1, f => f.L - 17.6].map(q => q(E)).reverse();
  for (const [f, S] of [[N, north], [E, east]]) {
    S.forEach(s => pier(k, f, s, D));
    for (let i = 0; i + 1 < S.length; i++) { bay(k, f, (S[i] + S[i + 1]) / 2); shops(k, f, S[i] + .72, S[i + 1] - .72, D, i % 2 ? .5 : 0); }
  }
  const s0 = 26.7, s1 = N.L - .05, c = (s0 + s1) / 2;
  slab(k, N, s0, s1, -.3, .3, 0, 18.4, RED, stone);
  glazing(k, N, c - 1.4, c + 1.4, 4.5, 8.1, .32, 3, 4); glazing(k, N, c - 1.4, c + 1.4, 9.2, 11.9, .32, 3, 3);
  const [x, , z] = xyz(N, c, .33, 0); disc(k, x, 15.35, z, 1.85, N.n, DEEP, { seg: 32 }); const [x2, , z2] = xyz(N, c, .36, 0); disc(k, x2, 15.35, z2, 1.62, N.n, '#23282d', { seg: 32 });
  if (k.lod < 2) { slab(k, N, c - 2, c + 2, .3, .38, .1, 3.1, DARK); D.add(N, c - 1.9, c + 1.9, .2, 3, .4, 'shop', .5, .75); slab(k, N, c - 2.4, c + 2.4, .3, 1.5, 3.3, 3.5, DARK, { bottom: true }); }
  if (!k.lod) { slab(k, N, c - 1.7, c + 1.7, .3, .9, 13.72, 13.86, DARK); for (const y of [14.1, 14.4, 14.7]) slab(k, N, c - 1.4, c + 1.4, .78, .82, y, y + .05, STEEL); }
  tower(k, D);
  if (D.i.length) D.done();
}
export const niketown = { name: '200 Newbury Street', home: 'backbay', wide: true, anchor: C, height: 18.8, outline: [OUTLINE], error: [.2, 1, 3], build };
