import { TRIM, rng } from './kit.js';

export { TRIM, rng };
export const PI = Math.PI, FONT = { fat: 'Impact, "Arial Narrow", "Avenir Next Condensed", "Arial Black", sans-serif', serif: 'Georgia, "Times New Roman", serif', hand: '"Marker Felt", "Segoe Print", "Comic Sans MS", "Bradley Hand", cursive', script: '"Snell Roundhand", "Brush Script MT", "Segoe Script", cursive', plain: '"Helvetica Neue", Arial, sans-serif', type: '"American Typewriter", "Courier New", monospace' };
const wood = { kind: 'wood', gloss: .35 }, metal = { kind: 'metal', gloss: .6 };

export function words(g, text, x, y, size, col, o = {}) {
  g.save(); g.translate(x, y); if (o.tilt) g.rotate(o.tilt);
  g.font = `${o.weight || ''} ${size}px ${FONT[o.font || 'fat']}`; g.textAlign = o.align || 'center'; g.textBaseline = o.base || 'middle';
  if (o.edge) { g.lineWidth = size * (o.wide || .16); g.lineJoin = 'round'; g.strokeStyle = o.edge; g.strokeText(text, 0, 0, o.max); }
  if (o.shadow) { g.shadowColor = o.shadow; g.shadowBlur = size * .5; }
  g.fillStyle = col; g.fillText(text, 0, 0, o.max); g.restore();
}
export function lines(g, list, x, y, step, size, col, o = {}) { list.forEach((t, i) => words(g, t, x, y + i * step, size, col, o)); }
export function paper(g, w, h, base, seed = 3) {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,250,235' : '60,40,20'},.035)`; g.beginPath(); g.ellipse(r() * w, r() * h, r() * w * .2, r() * h * .12, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(40,25,10,.16)'; g.lineWidth = 2; for (const f of [.33, .66]) { g.beginPath(); g.moveTo(0, h * f); g.lineTo(w, h * f + (r() - .5) * 5); g.stroke(); }
}

export function shell(k, o) {
  const { w, d, h, wall, floor, ceil = '#e9e3d6', door = 0, windows = [], back = [], left = [], right = [], style = { kind: 'plaster' }, floorStyle = { kind: 'planks', scale: .11, gloss: .35 }, base = '#3b2a1e', crown } = o, x = w / 2;
  const front = [{ s: x - door, w: 1.15, y0: 0, y1: 2.35, deep: .22, trim: { w: .11, col: o.trim || '#e8e0d0' } }, ...windows.map(q => ({ s: x - q.x, w: q.w, y0: q.y0 ?? .8, y1: q.y1 ?? 2.5, deep: .22, trim: { w: .09, col: o.trim || '#e8e0d0' }, window: { bars: q.bars || [2, 1], col: o.trim || '#e8e0d0' } }))];
  k.wall([x, 0], [-x, 0], 0, h, wall, { ...style, holes: front });
  k.wall([-x, -d], [x, -d], 0, h, o.backWall || wall, { ...style, ...o.backStyle, holes: back });
  k.wall([-x, 0], [-x, -d], 0, h, o.leftWall || wall, { ...style, ...o.leftStyle, holes: left });
  k.wall([x, -d], [x, 0], 0, h, o.rightWall || wall, { ...style, ...o.rightStyle, holes: right });
  k.ground(k.rect(-x, -d, x, 0), 0, floor, floorStyle); k.floor(k.rect(door - .57, -.02, door + .57, .3), 0); k.poly(k.rect(door - .57, 0, door + .57, .24), .001, true, '#5a5148', { kind: 'terrazzo' });
  k.ceiling(k.rect(-x, -d, x, 0), h, ceil, o.ceilStyle || { kind: 'plaster' });
  const ring = [[-x, -d], [x, -d], [x, 0], [-x, 0]];
  if (crown) k.sweep(ring, h, TRIM.crown, crown, { closed: true });
  const rest = [[door - .7, 0], [-x, 0], [-x, -d], [x, -d], [x, 0], [door + .7, 0]]; k.sweep(rest, 0, TRIM.base, base, wood);
  if (o.wainscot) { const y = o.wainscot.h || 1.05, inner = [[x - .001, 0], [x, -d], [-x, -d], [-x, 0]]; k.sweep([[-x, 0], [-x, -d], [x, -d], [x, 0]], y, TRIM.chair, o.wainscot.col, wood); for (const [a, b] of [[[-x + .015, 0], [-x + .015, -d]], [[-x, -d + .015], [x, -d + .015]], [[x - .015, -d], [x - .015, 0]]]) k.wall(a, b, .2, y - .04, o.wainscot.col, { ...wood, solid: false, turn: true, ...(o.wainscot.style || {}) }); }
  glassDoor(k, door, .16, o.leaf || '#2a2622');
  k.door('street', door, 0, -.12, 0);
}
export function glassDoor(k, x, z, col) {
  for (const s of [-1, 1]) k.box(x + s * .5, 0, z, .12, 2.33, .05, col, { ...metal, gloss: .3 });
  for (const [y, h] of [[0, .26], [1.0, .08], [2.2, .13]]) k.box(x, y, z, .92, h, .05, col, { ...metal, gloss: .3, bottom: true });
  k.quad([x + .46, .2, z + .02], [x - .46, .2, z + .02], [x - .46, 2.25, z + .02], [x + .46, 2.25, z + .02], '#dfe9f2', { kind: 'sky', glow: .9, n: [0, 0, -1] });
  k.box(x, 1.02, z - .06, .7, .035, .035, '#c9a24c', metal);
}
export function plate(k, x, y, z, rot, w, h, px, draw, o = {}) { k.at(x, y, z, rot, () => k.sign([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], [px, Math.round(px * h / w)], draw, o)); }
export function framed(k, x, y, z, rot, w, h, px, draw, col = '#3a2416', t = .045) {
  k.at(x, y, z, rot, () => {
    const o = { ...wood, seg: 2 }; k.box(0, -t, .02, w + t * 2, t, .04, col, { ...o, bottom: true }); k.box(0, h, .02, w + t * 2, t, .04, col, { ...o, bottom: true }); for (const s of [-1, 1]) k.box(s * (w + t) / 2, 0, .02, t, h, .04, col, o);
    k.quad([-w / 2, 0, .008], [w / 2, 0, .008], [w / 2, h, .008], [-w / 2, h, .008], '#e8e2d4', { seg: 2 }); k.sign([-w / 2, 0, .01], [w / 2, 0, .01], [w / 2, h, .01], [-w / 2, h, .01], [px, Math.round(px * h / w)], draw);
  });
}
export function neon(k, x, y, z, rot, w, h, px, draw, col, o = {}) {
  k.at(x, y, z, rot, () => { k.sign([-w / 2, 0, .05], [w / 2, 0, .05], [w / 2, h, .05], [-w / 2, h, .05], [px, Math.round(px * h / w)], (g, W, H) => { g.lineCap = g.lineJoin = 'round'; draw(g, W, H); }, { glow: o.glow || 2.6, clear: true }); k.light(0, h / 2, .35, { power: o.power ?? 18, col, r: .15 }); });
}
export function tubeText(g, text, x, y, size, col, o = {}) {
  g.save(); g.translate(x, y); if (o.tilt) g.rotate(o.tilt); g.font = `${o.weight || ''} ${size}px ${FONT[o.font || 'script']}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = col; g.shadowBlur = size * .35; g.strokeStyle = col; g.lineWidth = size * .09; g.strokeText(text, 0, 0, o.max); g.shadowBlur = size * .12; g.strokeStyle = '#fff'; g.lineWidth = size * .032; g.strokeText(text, 0, 0, o.max); g.restore();
}
export function tubePath(g, col, size, path) { for (const [c, w, b] of [[col, size, size * 4], ['#ffffff', size * .36, size]]) { g.shadowColor = col; g.shadowBlur = b; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); path(g); g.stroke(); } g.shadowBlur = 0; }

export function pendant(k, x, y, z, top, col, o = {}) {
  k.tube([x, y + .2, z], [x, top, z], .007, '#1b1816', { n: 4, seg: 9 });
  const r = o.r || .19; k.lathe(x, y, z, [[r, 0], [r * .82, .1], [r * .3, .2], [.03, .24]], col, { n: 18, gloss: .5, ...(o.style || {}) }); k.lathe(x, y + .002, z, [[.02, .235], [r * .28, .195], [r * .8, .098], [r * .98, .001]], '#f3e2b8', { n: 18, glow: .5 });
  k.sphere(x, y + .045, z, .05, o.bulb || '#ffdfa8', { glow: 7, rings: 6, n: 10 }); k.light(x, y - .1, z, { power: o.power ?? 26, col: o.light || '#ffcf94', r: .06 });
}
export function stool(k, x, z, h = .74, seat = '#8a2020', leg = '#b9b6b0') {
  k.lathe(x, h - .07, z, [[.165, 0], [.19, .03], [.185, .07], [.15, .095], [0, .1]], seat, { n: 16, gloss: .45, smooth: true }); k.cyl(x, .02, z, .026, .026, h - .08, leg, { n: 8, ...metal, cap: false }); k.lathe(x, 0, z, [[.2, 0], [.19, .02], [.03, .05]], leg, { n: 16, ...metal }); k.lathe(x, .26, z, [[.15, 0], [.165, .012], [.15, .024]], leg, { n: 16, ...metal }); k.post(x, z, .19, 0, h);
}
export function chair(k, x, z, rot, col = '#6d4425', seat = col) {
  k.at(x, 0, z, rot, () => { for (const s of [-1, 1]) { k.tube([s * .19, 0, .19], [s * .17, .45, .16], .016, col, { n: 5, seg: 9, ...wood }); k.tube([s * .19, 0, -.19], [s * .17, .45, -.16], .016, col, { n: 5, seg: 9, ...wood }); k.tube([s * .17, .44, .17], [s * .19, .9, .23], .016, col, { n: 5, seg: 9, ...wood }); } k.box(0, .43, 0, .42, .035, .4, seat, { ...wood, bottom: true, seg: 1 }); for (const y of [.58, .7, .82]) k.box(0, y, .185 + (y - .45) * .13, .36, .06, .016, col, { ...wood, seg: 1 }); k.block(-.2, -.2, .2, .22, 0, .8); });
}
export function round(k, x, z, r = .36, h = .74, top = '#7a4a28', leg = '#1f1c1a', o = {}) { k.lathe(x, h - .04, z, [[r - .01, 0], [r, .012], [r, .034], [r - .01, .04], [0, .04]], top, { n: 26, ...wood, ...o }); k.lathe(x, h - .041, z, [[0, 0], [r, .001]], top, { n: 20 }); k.cyl(x, .04, z, .035, .035, h - .08, leg, { n: 8, ...metal, cap: false }); k.lathe(x, 0, z, [[.24, 0], [.23, .02], [.05, .06]], leg, { n: 18, ...metal }); k.post(x, z, r * .9, 0, h); }
export function booth(k, x, z, rot, w = 1.2, col = '#7b1f24', body = '#3a2416') {
  k.at(x, 0, z, rot, () => { k.box(0, 0, 0, w, .3, .55, body, wood); k.box(0, .3, -.02, w - .04, .14, .54, col, { gloss: .4, seg: .3 }); k.box(0, .44, .24, w - .04, .72, .12, col, { gloss: .4, seg: .3 }); k.box(0, 0, .32, w, 1.2, .05, body, wood); k.box(0, 1.2, .29, w + .04, .035, .16, body, wood); k.block(-w / 2, -.28, w / 2, .35, 0, 1.2); for (let i = 1; i < 5; i++) k.sphere(-w / 2 + i * w / 5, .86, .178, .014, '#3a0f12', { rings: 4, n: 6 }); });
}
export function bottle(k, x, y, z, col, o = {}) { const s = o.s || 1, r = .036 * s; k.lathe(x, y, z, [[r, 0], [r, .15 * s], [r * .8, .19 * s], [r * .34, .225 * s], [r * .34, .29 * s], [0, .29 * s]], col, { n: 8, gloss: .9, seg: 9, glow: o.glow || .05 }); if (o.label !== false) k.lathe(x, y + .045 * s, z, [[r * 1.02, 0], [r * 1.02, .075 * s]], o.label || '#e9dcb8', { n: 8, seg: 9 }); }
export function mug(k, x, y, z, col = '#f2ede2', drink = '#3a1d0c') { k.lathe(x, y, z, [[.032, 0], [.038, .012], [.04, .09], [.034, .09], [.032, .078]], col, { n: 12, gloss: .5, seg: 9 }); k.lathe(x, y + .078, z, [[.033, 0], [0, .001]], drink, { n: 12, gloss: .6 }); k.tube([x + .04, y + .07, z], [x + .066, y + .055, z], .006, col, { n: 5 }); k.tube([x + .066, y + .055, z], [x + .04, y + .024, z], .006, col, { n: 5 }); }
export function pint(k, x, y, z, beer = '#b8701a', full = .11) { k.lathe(x, y, z, [[.029, 0], [.029, .008], [.036, full]], beer, { n: 12, gloss: .7, seg: 9, glow: .12 }); k.lathe(x, y + full, z, [[.036, 0], [.0375, .022], [.03, .028], [0, .028]], '#f7eed8', { n: 12, seg: 9 }); }
export function goods(k, x0, x1, y, z, r, o = {}) {
  const inks = o.inks || ['#c4483a', '#e2b04a', '#4c7fa3', '#5c8d5a', '#e9dfca', '#8d4f7c', '#d98a4b']; let x = x0 + .05;
  while (x < x1 - .05) { const c = inks[Math.floor(r() * inks.length)], a = .07 + r() * .09, h = (o.h || .16) * (.6 + r() * .5); if (r() > .4) k.box(x + a / 2, y, z + (r() - .5) * .05, a, h, .08 + r() * .1, c, { seg: 2, gloss: .3, rot: (r() - .5) * .3 }); else k.cyl(x + a / 2, y, z + (r() - .5) * .05, a * .45, a * .45, h, c, { n: 9, gloss: .5, seg: 9 }); x += a + .03 + r() * .05; }
}
export function register(k, x, y, z, rot, col = '#c7bda6') {
  k.at(x, y, z, rot, () => { k.box(0, 0, 0, .36, .1, .34, '#3b3732', { gloss: .3 }); k.box(0, .1, .02, .34, .12, .26, col, { gloss: .3 }); k.box(0, .2, .1, .3, .2, .07, col, { gloss: .3, rot: 0 }); k.quad([-.12, .24, .064], [.12, .24, .064], [.12, .36, .064], [-.12, .36, .064], '#0a2013', { n: [0, 0, -1], glow: .1 }); for (let i = 0; i < 12; i++) k.box(-.1 + i % 4 * .065, .22, -.08 + Math.floor(i / 4) * .06, .045, .018, .04, i === 11 ? '#2f9a52' : '#f2eee4', { seg: 1 }); });
}
export function tiles(k, ring, y, a, b, s) { const X = ring.map(p => p[0]), Z = ring.map(p => p[1]); for (let x = Math.min(...X), i = 0; x < Math.max(...X) - .01; x += s, i++) for (let z = Math.min(...Z), j = 0; z < Math.max(...Z) - .01; z += s, j++) k.poly(k.rect(x, z, Math.min(x + s, Math.max(...X)), Math.min(z + s, Math.max(...Z))), y, true, (i + j) % 2 ? a : b, { gloss: .5, kind: 'plain', seg: 1 }); }
export function backwards(k, x, y, w, h, px, draw) { k.sign([x + w / 2, y, -.0], [x - w / 2, y, -.0], [x - w / 2, y + h, -.0], [x + w / 2, y + h, -.0], [px, Math.round(px * h / w)], (g, W, H) => { g.translate(W, 0); g.scale(-1, 1); draw(g, W, H); }, { clear: true }); }
export function plant(k, x, y, z, s = 1, pot = '#a4552f', leaf = '#3f6b34') { k.lathe(x, y, z, [[.1 * s, 0], [.14 * s, .2 * s], [.15 * s, .22 * s], [.12 * s, .22 * s], [0, .19 * s]], pot, { n: 12 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = (.12 + i % 3 * .07) * s, t = (.42 + i % 4 * .11) * s, c = Math.cos(a), n = Math.sin(a), q = .035 * s; k.quad([x + c * .02, y + .18 * s, z + n * .02], [x + c * r * .6 - n * q, y + t * .7, z + n * r * .6 + c * q], [x + c * r * 1.3, y + t, z + n * r * 1.3], [x + c * r * .6 + n * q, y + t * .7, z + n * r * .6 - c * q], leaf, { seg: 9 }); k.quad([x + c * r * .6 + n * q, y + t * .7, z + n * r * .6 - c * q], [x + c * r * 1.3, y + t, z + n * r * 1.3], [x + c * r * .6 - n * q, y + t * .7, z + n * r * .6 + c * q], [x + c * .02, y + .18 * s, z + n * .02], leaf, { seg: 9 }); } }
export function donut(k, x, y, z, ice, r = .05, seed = 1, tilt = 0) {
  k.lathe(x, y, z, [[r * .32, r * .34], [r * .42, r * .08], [r * .72, 0], [r, r * .2], [r * 1.02, r * .42], [r * .9, r * .56]], '#c78a45', { n: 14, smooth: true, seg: 9 });
  if (ice) { k.lathe(x, y, z, [[r * 1.0, r * .46], [r * .92, r * .66], [r * .68, r * .76], [r * .44, r * .64], [r * .3, r * .36]], ice, { n: 14, smooth: true, seg: 9, gloss: .6 }); if (seed % 3 !== 1) for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, q = r * (.5 + i % 3 * .17); k.box(x + Math.cos(a) * q, y + r * .72, z + Math.sin(a) * q, r * .05, r * .06, r * .22, ['#ffffff', '#ffd23f', '#43c6db', '#ff5a5a'][i % 4], { rot: i, seg: 9, skip: 'b' }); } }
}
