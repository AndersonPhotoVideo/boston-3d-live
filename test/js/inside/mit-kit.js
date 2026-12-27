import { rng, words, lines, paper } from './shop-kit.js';
import { sign, label } from './statehouse-parts.js';

const { PI, sin, cos, max, min, floor } = Math;
export const N = 0, S = PI, EAST = PI / 2, WEST = -PI / 2;
export const LIME = '#cfc6b2', PALE = '#e4dccb', CREAMY = '#ece2cc', BLACK = '#17191c', PATINA = '#3d6a5c', STEEL = '#8d959b', TAN = '#a3967f', BLUE = '#1e3550', FROST = '#cfe0e6', CORK = '#a57b4a', CRIMSON = '#8c1f2d';
export const metal = { kind: 'metal', gloss: .6 }, matte = { gloss: .15 }, wood = { kind: 'wood', gloss: .4 };

const NOTES = [
  ['FREE PIZZA', '(it is a lecture)'], ['ROOMMATE', 'NEEDED', 'must be real'], ['LOST:', 'my twenties', 'last seen: here'], ['PLEASE', 'SHOWER', '- Building 4'], ['PAID STUDY', '$15 an hour', 'most fingers returned'], ['A CAPPELLA', 'please stop us'], ['TUTORING', 'math, physics,', 'eye contact'],
  ['SEX ED', 'theory only'], ['CHESS BOXING', 'we just do', 'the chess'], ['FOUND:', 'one shoe', 'on fire'], ['FOR SALE', 'homemade girlfriend', 'left me. parts only'], ['NAP CLUB', 'all day', 'do not come'], ['BLOOD DRIVE', 'we don\'t ask', 'whose'], ['DATE NIGHT', 'bring', 'a calculator'],
  ['MY THESIS', 'is due. HELP.', 'HELP.'], ['ROBOT', 'WRESTLING', 'robots only, Greg'], ['FREE COUCH', 'don\'t ask', 'what happened'], ['SPEED DATING', '2.9 x 10^8', 'metres a second'], ['MISSING', 'one goose', 'he knows why'], ['STOP', 'MICROWAVING', 'THE FISH'],
];
const INKS = ['#f2efe6', '#ffe14d', '#ff8fb4', '#8fe0a0', '#7fc9f0', '#ff9d4a', '#d8f06a', '#e9e4d6', '#1b1d22', '#c3272f'];

export const notices = (seed, o = {}) => (g, w, h) => {
  const r = rng(seed); if (o.back !== null) { g.fillStyle = o.back || CORK; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = r() > .5 ? 'rgba(60,30,8,.16)' : 'rgba(255,225,170,.14)'; g.fillRect(r() * w, r() * h, 2, 2); } }
  const cw = h * .46, cols = max(2, Math.round(w / cw)), rows = 2, bag = NOTES.map((n, i) => [r(), n]).sort((a, b) => a[0] - b[0]).map(q => q[1]); let q = 0;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const big = r() < .3, W = w / cols * (big ? 1.06 : .84 + r() * .12), H = h / rows * (big ? 1.02 : .8 + r() * .14), x = (i + .5) / cols * w + (r() - .5) * w / cols * .16, y = (j + .5) / rows * h + (r() - .5) * h * .05, c = INKS[floor(r() * INKS.length)], dark = c === '#1b1d22' || c === '#c3272f', t = bag[q++ % bag.length];
    g.save(); g.translate(x, y); g.rotate((r() - .5) * .16); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = c; g.fillRect(-W / 2, -H / 2, W, H); g.shadowColor = 'transparent';
    const ink = dark ? '#fff6dc' : '#1b1d22'; words(g, t[0], 0, -H * .27, H * .19, ink, { font: 'fat', max: W * .9 }); t.slice(1).forEach((s, a) => words(g, s, 0, H * (.02 + a * .17), H * .115, ink, { font: r() < .5 ? 'hand' : 'plain', max: W * .88 }));
    if (r() < .5) { g.fillStyle = ink; g.globalAlpha = .35; for (let a = 0; a < 3; a++) g.fillRect(-W * .36, H * (.33 + a * .045), W * (.4 + r() * .3), H * .015); g.globalAlpha = 1; }
    g.fillStyle = '#c3272f'; g.beginPath(); g.arc(0, -H * .43, h * .012, 0, 7); g.fill(); g.restore();
  }
};

export const maths = (seed, o = {}) => (g, w, h) => {
  const r = rng(seed), back = o.white ? '#eef1ef' : '#22382f', pen = o.white ? ['#1c3f8f', '#b3261c', '#1f7a3f', '#17191c'] : ['#eef2ea', '#f3e9a8', '#cfe6f2']; g.fillStyle = back; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = o.white ? 'rgba(60,80,120,.03)' : 'rgba(255,255,255,.028)'; g.beginPath(); g.ellipse(r() * w, r() * h, w * .12, h * .08, r() * 3, 0, 7); g.fill(); }
  const F = ['∂ψ/∂t = -iHψ', '∑ 1/n² = π²/6', '∇ × B = μ₀J', 'e^{iπ} + 1 = 0', 'det(A - λI) = 0', '∫ₐᵇ f(x) dx = ???', 'lim x→0 (pizza)', 'P ≠ NP (vibes)', 'x = 7 (don\'t tell Greg)', 'a² + b² = tired', 'F = ma + coffee', '∴ I am hungry'];
  const n = o.n || 9; for (let i = 0; i < n; i++) { const c = i % 2; if (i > 7 || c && i > 5 && !o.big) continue; const y = h * (.12 + floor(i / 2) * .19 + r() * .03); words(g, F[floor(r() * F.length)], w * (.06 + c * .5), y, h * .085, pen[floor(r() * pen.length)], { font: 'hand', align: 'left', max: w * .4 }); }
  if (o.big) { words(g, o.big, w * .5, h * .89, h * .11, pen[0], { font: 'hand', max: w * .92 }); return; }
  g.strokeStyle = pen[1]; g.lineWidth = h * .009; g.beginPath(); g.moveTo(w * .56, h * .92); g.lineTo(w * .56, h * .66); g.moveTo(w * .56, h * .92); g.lineTo(w * .84, h * .92); g.stroke(); g.strokeStyle = pen[2 % pen.length]; g.beginPath(); for (let i = 0; i <= 30; i++) { const x = w * (.57 + i / 30 * .25), y = h * (.79 - sin(i * .5) * .09); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
};

export function board(k, x, y, z, rot, w, h, draw, o = {}) {
  k.at(x, y, z, rot, () => {
    const m = { seg: 2, gloss: .3 }, c = o.col || BLACK, t = .07; k.box(0, -t, .03, w + t * 2, t, .06, c, { ...m, bottom: true, skip: 'n' }); k.box(0, h, .03, w + t * 2, t, .06, c, { ...m, bottom: true, skip: 'n' }); for (const s of [-1, 1]) k.box(s * (w + t) / 2, 0, .03, t, h, .06, c, { ...m, skip: 'ntb' });
    k.sign([-w / 2, 0, .02], [w / 2, 0, .02], [w / 2, h, .02], [-w / 2, h, .02], [o.px || 512, Math.round((o.px || 512) * h / w)], draw); if (o.tray) k.box(0, -.1, .09, w * .9, .03, .1, STEEL, { ...metal, seg: 2, bottom: true });
  });
}
export function easel(k, x, y, z, rot, draw, w = 1.9, h = 1.15) {
  board(k, x, y + .85, z, rot, w, h, draw, { col: '#7a5a38', tray: true }); k.at(x, y, z, rot, () => { k.quad([w / 2, .85, -.01], [-w / 2, .85, -.01], [-w / 2, .85 + h, -.01], [w / 2, .85 + h, -.01], '#5c4328', { n: [0, 0, -1], seg: 2 }); for (const s of [-1, 1]) { k.tube([s * w * .46, .07, 0], [s * w * .46, 2.05, 0], .025, '#5c4328', { n: 5 }); k.tube([s * w * .46, .07, .34], [s * w * .46, .07, -.34], .025, '#5c4328', { n: 5 }); for (const d of [-.3, .3]) k.sphere(s * w * .46, .035, d, .035, BLACK, { rings: 4, n: 6 }); } k.block(-w / 2, -.12, w / 2, .12, 0, 2); });
}

export function labDoor(k, x, y, z, rot, text, o = {}) {
  const w = o.w || .98, h = 2.2, top = o.top || 3.25, col = o.col || BLACK, m = { gloss: .4, seg: 1.4 };
  k.at(x, y, z, rot, () => {
    for (const s of [-1, 1]) k.box(s * (w / 2 + .06), 0, .035, .12, top, .07, col, { ...m, skip: 'nb' }); for (const [a, b] of [[h, .1], [top - .1, .1]]) k.box(0, a, .035, w, b, .07, col, { ...m, bottom: true, skip: 'new' });
    k.quad([-w / 2, 0, .012], [w / 2, 0, .012], [w / 2, h, .012], [-w / 2, h, .012], o.leaf || '#20262b', { ...m, seg: 1 });
    k.quad([-w / 2, h + .1, .015], [w / 2, h + .1, .015], [w / 2, top - .1, .015], [-w / 2, top - .1, .015], o.dark ? '#1c2428' : FROST, { glow: o.dark ? 0 : .5, gloss: .5, seg: 1 });
    k.quad([-w * .36, 1.02, .018], [w * .36, 1.02, .018], [w * .36, 2.02, .018], [-w * .36, 2.02, .018], o.dark ? '#273238' : FROST, { glow: o.dark ? .02 : .55, gloss: .5, seg: 1 });
    k.box(w * .38, .96, .04, .05, .2, .05, '#b7a16a', { ...metal, seg: 1 }); k.box(0, .02, .02, w * .9, .22, .012, STEEL, { ...metal, seg: 2 });
    if (text) k.sign([-w * .33, 1.3, .022], [w * .33, 1.3, .022], [w * .33, 1.72, .022], [-w * .33, 1.72, .022], [160, 104], (g, W, H) => { [].concat(text).forEach((t, i, a) => words(g, t, W / 2, H * (i + .5) / a.length, H / a.length * .74, '#1b1d22', { font: 'plain', weight: 700, max: W * .94 })); }, { clear: true });
  });
}
export function lamp(k, x, y, z, len, power = 34, o = {}) { k.box(x, y, z, o.x ? len : .1, .05, o.x ? .1 : len, '#fff4e0', { glow: 5.5, bottom: true, seg: 1.5 }); k.box(x, y + .05, z, o.x ? len : .13, .04, o.x ? .13 : len, '#d9dcda', { seg: 2, bottom: true }); if (o.drop) for (const s of [-1, 1]) k.tube([x + (o.x ? s * len * .4 : 0), y + .09, z + (o.x ? 0 : s * len * .4)], [x + (o.x ? s * len * .4 : 0), y + o.drop, z + (o.x ? 0 : s * len * .4)], .008, '#8d959b', { n: 3 }); if (power) k.light(x, y - .12, z, { power, col: o.col || '#ffe9c8', r: .3 }); }

export function cart(k, x, y, z, rot, o = {}) {
  k.at(x, y, z, rot, () => {
    const m = { gloss: .5, seg: 1.2 }, W = '#eef0ee'; for (const [a, b] of [[-.52, -.85], [.52, -.85], [-.52, .8], [.52, .8]]) { k.at(a, .23, b, 0, () => { for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const p = i / 10 * PI * 2, q = (i + 1) / 10 * PI * 2; k.quad([s * .07, 0, 0], [s * .07, 0, 0], [s * .07, sin(q) * .23, cos(q) * .23], [s * .07, sin(p) * .23, cos(p) * .23], '#1b1d20', { n: [s, 0, 0], seg: 1 }); if (s > 0) k.quad([-.07, sin(p) * .23, cos(p) * .23], [.07, sin(p) * .23, cos(p) * .23], [.07, sin(q) * .23, cos(q) * .23], [-.07, sin(q) * .23, cos(q) * .23], '#1b1d20', { toward: [0, 9 * sin(p), 9 * cos(p)], seg: 1 }); } }); }
    k.box(0, .26, 0, 1.12, .14, 2.3, '#33393f', { ...m, bottom: true }); k.box(0, .4, -.92, 1.12, .42, .5, W, m); k.box(0, .4, .62, 1.12, .32, 1, W, m); k.box(0, .72, .32, 1.04, .1, .5, '#2b2422', m); k.box(0, .8, .62, 1.04, .42, .1, '#2b2422', m);
    k.quad([-.57, .46, 1.0], [-.57, .46, .2], [-.57, .66, .2], [-.57, .66, 1.0], BLUE, { n: [-1, 0, 0] }); k.quad([.57, .46, .2], [.57, .46, 1.0], [.57, .66, 1.0], [.57, .66, .2], BLUE, { n: [1, 0, 0] }); for (const s of [-1, 1]) for (const d of [-.78, .95]) k.tube([s * .5, .6, d], [s * .46, 1.75, d * .8], .02, STEEL, { n: 5, ...metal });
    k.box(0, 1.75, .04, 1.16, .06, 1.75, W, { ...m, bottom: true }); k.box(-.18, 1.81, 0, .3, .1, .18, '#ff3b30', { glow: 1.4 }); k.box(.18, 1.81, 0, .3, .1, .18, '#3a78ff', { glow: 1.4 }); k.tube([.22, .82, -.62], [.22, 1.06, -.42], .018, BLACK, { n: 5 }); k.lathe(.22, 1.05, -.42, [[.16, 0], [.18, .015], [.16, .03]], BLACK, { n: 12 });
    for (const s of [-1, 1]) k.box(s * .4, .6, -1.175, .16, .1, .02, '#fff3c8', { glow: 1 }); sign(k, 0, .47, -1.176, PI, .5, .1, label('CAMPUS POLICE', { back: '#eef0ee', ink: BLUE, face: 'Arial' }), 192); for (const s of [-1, 1]) sign(k, s * .575, .47, .6, s > 0 ? -PI / 2 : PI / 2, .76, .18, label('POLICE-ISH', { back: BLUE, ink: '#fff', face: 'Arial' }), 192);
    if (o.solid !== false) k.block(-.6, -1.2, .6, 1.15, 0, 1.8);
  });
}

export function arm(k, x, y, z, rot, a, b, c, col = '#e8832a', o = {}) {
  k.at(x, y, z, rot, () => {
    const s = o.s || 1, m = { ...matte, gloss: .45, seg: 1 }, p1 = [0, .34 * s, 0], p2 = [0, p1[1] + cos(a) * .7 * s, -sin(a) * .7 * s], p3 = [0, p2[1] + cos(b) * .62 * s, p2[2] - sin(b) * .62 * s], p4 = [0, p3[1] + cos(c) * .22 * s, p3[2] - sin(c) * .22 * s];
    k.cyl(0, 0, 0, .2 * s, .17 * s, .22 * s, '#33393f', { n: 14, ...metal }); k.cyl(0, .2 * s, 0, .13 * s, .11 * s, .12 * s, col, { n: 12, ...m });
    for (const [p, r] of [[p1, .125], [p2, .1], [p3, .075]]) { k.tube([-r * 1.25 * s, p[1], p[2]], [r * 1.25 * s, p[1], p[2]], r * s, '#2a2f34', { n: 12, ...metal }); for (const q of [-1, 1]) k.sphere(q * r * 1.2 * s, p[1], p[2], r * .8 * s, col, { rings: 5, n: 8, ...m }); }
    k.tube(p1, p2, .085 * s, col, { n: 8, ...m }); k.tube(p2, p3, .062 * s, col, { n: 8, ...m }); k.tube(p3, p4, .035 * s, STEEL, { n: 8, ...metal }); for (const q of [-1, 1]) { k.tube(p4, [q * .07 * s, p4[1] + cos(c) * .08 * s, p4[2] - sin(c) * .08 * s], .014 * s, STEEL, { n: 5 }); k.tube([q * .07 * s, p4[1] + cos(c) * .08 * s, p4[2] - sin(c) * .08 * s], [q * .03 * s, p4[1] + cos(c) * .19 * s, p4[2] - sin(c) * .19 * s], .012 * s, STEEL, { n: 5 }); }
  });
}
export function workbench(k, x, y, z, rot, w = 2.2, d = .8, o = {}) { k.at(x, y, z, rot, () => { k.box(0, .84, 0, w, .05, d, o.top || '#33393f', { gloss: .4, bottom: true, seg: .8 }); for (const s of [-1, 1]) for (const q of [-1, 1]) k.box(s * (w / 2 - .05), 0, q * (d / 2 - .05), .05, .84, .05, STEEL, { ...metal, seg: 2 }); k.box(0, .2, 0, w - .1, .03, d - .1, STEEL, { ...metal, seg: 1.4 }); k.box(-w * .28, 0, 0, w * .32, .8, d * .84, '#c9cdca', { gloss: .3, seg: 1 }); k.block(-w / 2, -d / 2, w / 2, d / 2, 0, 1); }); }
export function monitor(k, x, y, z, rot, draw, w = .56) { k.at(x, y, z, rot, () => { k.box(0, 0, 0, .22, .02, .16, BLACK, { seg: 2 }); k.box(0, .02, -.02, .05, .14, .03, BLACK, { seg: 2 }); k.box(0, .14, 0, w, w * .6, .04, BLACK, { seg: 1, bottom: true }); k.sign([-w * .47, .15, .023], [w * .47, .15, .023], [w * .47, .12 + w * .58, .023], [-w * .47, .12 + w * .58, .023], [160, 96], draw, { glow: 1.1 }); }); }
export function rack(k, x, y, z, rot, seed) { k.at(x, y, z, rot, () => { const r = rng(seed), m = { gloss: .35, seg: 1 }; k.box(0, 0, 0, .62, 2.05, .8, '#1d2125', m); for (let i = 0; i < 11; i++) { k.box(0, .12 + i * .17, .405, .54, .14, .012, i % 3 ? '#2d3338' : '#3a4147', { ...m, seg: 2 }); for (let j = 0; j < 4; j++) if (r() > .35) k.quad([-.2 + j * .06, .17 + i * .17, .413], [-.17 + j * .06, .17 + i * .17, .413], [-.17 + j * .06, .2 + i * .17, .413], [-.2 + j * .06, .2 + i * .17, .413], r() > .25 ? '#4dff8a' : r() > .5 ? '#ffb52e' : '#3aa7ff', { glow: 3, seg: 2 }); } k.block(-.31, -.4, .31, .4, 0, 2.05); }); }
export function sofa(k, x, y, z, rot, w = 1.9, col = '#5a3b6b') { k.at(x, y, z, rot, () => { const m = { kind: 'fabric', seg: .7 }; k.box(0, .06, 0, w, .34, .82, col, m); k.box(0, .4, -.03, w - .34, .1, .7, col, m); k.box(0, .38, .34, w, .5, .2, col, m); for (const s of [-1, 1]) k.box(s * (w / 2 - .09), .38, -.02, .18, .24, .8, col, m); k.block(-w / 2, -.42, w / 2, .45, 0, .9); }); }
export function pizza(k, x, y, z, rot, open) { k.at(x, y, z, rot, () => { k.box(0, 0, 0, .42, .045, .42, '#d9b98a', { seg: 1 }); if (open) { k.quad([-.21, .045, .21], [.21, .045, .21], [.21, .42, .33], [-.21, .42, .33], '#cfae7c', { toward: [0, .3, -3], seg: 1 }); k.quad([.21, .045, .212], [-.21, .045, .212], [-.21, .42, .332], [.21, .42, .332], '#d9b98a', { toward: [0, .3, 3], seg: 1 }); k.lathe(0, .047, 0, [[.19, 0], [.185, .02], [.16, .012], [0, .012]], '#e0a03c', { n: 16, from: 0, to: PI * 1.5 }); for (let i = 0; i < 7; i++) k.lathe(cos(i * .68) * .1, .06, sin(i * .68) * .1, [[.025, 0], [0, .004]], '#b3261c', { n: 8 }); } }); }
export function tablet(k, x, z, rot, col = '#2c4f7a') { k.at(x, 0, z, rot, () => { const m = { gloss: .4, seg: 1.2 }; for (const s of [-1, 1]) for (const d of [-.17, .19]) k.tube([s * .19, 0, d * 1.2], [s * .17, .44, d], .013, STEEL, { n: 4, seg: 9 }); k.box(0, .43, .02, .42, .03, .42, col, { ...m, bottom: true }); k.box(0, .6, .23, .42, .3, .03, col, m); k.box(.12, .68, -.16, .5, .02, .3, '#c9a873', { ...m, bottom: true }); k.block(-.22, -.3, .3, .26, 0, .85); }); }
export function forklift(k, x, y, z, rot, text) {
  k.at(x, y, z, rot, () => {
    const m = { gloss: .5, seg: .8 }, c = '#e0a21c', d = '#23272b'; for (const [X, Z] of [[-.5, -.6], [.5, -.6], [-.46, .75], [.46, .75]]) k.at(X, .26, Z, 0, () => { for (let i = 0; i < 12; i++) { const p = i / 12 * PI * 2, q = (i + 1) / 12 * PI * 2; k.quad([-.1, sin(p) * .26, cos(p) * .26], [.1, sin(p) * .26, cos(p) * .26], [.1, sin(q) * .26, cos(q) * .26], [-.1, sin(q) * .26, cos(q) * .26], '#17191c', { toward: [0, 9 * sin(p), 9 * cos(p)], seg: 1 }); for (const s of [-1, 1]) k.quad([s * .1, 0, 0], [s * .1, 0, 0], [s * .1, sin(q) * .26, cos(q) * .26], [s * .1, sin(p) * .26, cos(p) * .26], i % 3 ? '#1f2225' : c, { n: [s, 0, 0], seg: 1 }); } });
    k.box(0, .22, .1, .84, .34, 1.8, c, { ...m, bottom: true }); k.box(0, .56, .72, .96, .56, .62, c, m); k.box(0, .56, .2, .6, .16, .5, d, m); k.box(0, .72, .42, .56, .46, .1, d, m); k.box(0, .56, -.55, .8, .34, .16, c, m); k.tube([0, .88, -.5], [0, 1.02, -.3], .02, d, { n: 5 }); k.lathe(0, 1.02, -.28, [[.15, 0], [.17, .015], [.15, .03]], d, { n: 12 });
    for (const s of [-1, 1]) { k.tube([s * .42, .8, -.52], [s * .42, 2.05, -.3], .03, d, { n: 5 }); k.tube([s * .42, 1.1, .9], [s * .42, 2.05, .6], .03, d, { n: 5 }); k.box(s * .3, .1, -.9, .1, 2.2, .1, '#33393f', { ...metal, seg: 1.2 }); k.box(s * .24, .1, -1.5, .12, .05, 1.1, STEEL, { ...metal, seg: 1, bottom: true }); k.box(s * .3, .62, -.64, .12, .1, .04, '#fff3c8', { glow: 1.2 }); } for (let i = 0; i < 6; i++) k.box(0, 2.05, -.28 + i * .18, .88, .03, .04, d, { seg: 2, bottom: true }); for (const Y of [.4, 1.2, 2.1]) k.box(0, Y, -.95, .7, .1, .05, '#33393f', { ...metal, seg: 2 });
    for (const s of [-1, 1]) sign(k, s * .485, .68, .72, s > 0 ? -PI / 2 : PI / 2, .54, .3, label(text, { back: c, ink: BLACK, face: 'Arial', size: .74 }), 192); k.block(-.55, -2.05, .55, 1.1, 0, 2);
  });
}
export function oldbot(k, x, y, z, rot, col, name, why) {
  k.at(x, y, z, rot, () => {
    const m = { gloss: .4, seg: .8 }; k.box(0, 0, 0, 1.05, .3, .85, '#33393f', { ...m, solid: true }); k.box(0, .42, 0, .6, .2, .66, '#23272b', m); for (const s of [-1, 1]) k.box(s * .32, .3, 0, .09, .26, .5, '#17191c', m); k.box(0, .62, 0, .46, .56, .38, col, m); k.box(0, .74, .195, .26, .2, .01, '#17313a', m); k.cyl(0, 1.18, 0, .06, .06, .1, STEEL, { n: 8, ...metal }); k.at(0, 1.28, 0, .3, () => { k.box(0, 0, 0, .5, .32, .36, col, m); k.box(0, .05, .185, .42, .2, .01, '#17313a', m); for (const s of [-.11, .11]) k.box(s, .13, .195, .1, .025, .01, '#ff5f8a', { glow: 1.5 }); k.tube([0, .32, 0], [0, .5, 0], .01, STEEL, { n: 4 }); k.sphere(0, .53, 0, .04, '#ff3b6b', { rings: 5 }); });
    for (const s of [-1, 1]) { k.tube([s * .27, 1.08, 0], [s * .36, .78, .08], .035, STEEL, { n: 6, ...metal }); k.tube([s * .36, .78, .08], [s * .34, .56, .16], .03, STEEL, { n: 6, ...metal }); } sign(k, 0, .05, .43, 0, .92, .2, label([name, why], { back: '#f2efe6', ink: BLACK, face: 'Arial', size: .84 }), 256); k.block(-.55, -.45, .55, .45, 0, 1.8);
  });
}
export function shelf(k, x, y, z, rot, w, seed) { k.at(x, y, z, rot, () => { const r = rng(seed), C = ['#a87b48', '#8d959b', '#2c4f7a', '#8a3b32', '#d9dcda', '#3d6a5c', '#e0a21c']; for (const s of [-1, 1]) for (const d of [-.2, .2]) k.box(s * (w / 2 - .03), 0, d, .05, 2.1, .05, '#4a5a78', { ...metal, seg: 2 }); for (let j = 0; j < 4; j++) { const Y = .12 + j * .6; k.box(0, Y, 0, w, .035, .46, '#4a5a78', { ...metal, seg: 1, bottom: true }); if (j < 3 || r() > .3) for (let a = -w / 2 + .12; a < w / 2 - .3;) { const q = .16 + r() * .34, h = .12 + r() * .34, c = C[floor(r() * 7)]; if (r() > .2) r() > .75 ? k.sphere(a + q / 2, Y + .035 + q * .4, 0, q * .4, c, { rings: 5, n: 8, gloss: .4 }) : k.box(a + q / 2, Y + .035, (r() - .5) * .08, q, h, .3, c, { gloss: .25, seg: 1 }); a += q + .05; } } k.block(-w / 2, -.24, w / 2, .24, 0, 2.1); }); }
export { words, lines, paper, rng, sign, label };
