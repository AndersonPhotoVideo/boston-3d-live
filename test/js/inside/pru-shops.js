import { rng } from './kit.js';

const { cos, sin, PI, max, min, round, floor, abs, atan2, hypot } = Math;
const S = { seg: 9 }, SKIN = '#e7ddd0', STEEL = '#b9bcbe', OAK = '#b48a5a', DARK = '#1b1c1e', LAMP = '#fff0d8';

export const between = (k, p, q, y, fn) => k.at(p[0], y, p[1], atan2(q[1] - p[1], q[0] - p[0]), () => fn(hypot(q[0] - p[0], q[1] - p[1])));

export function letters(k, x, y, z, h, text, col, o = {}) {
  const w = min(o.max || 99, text.length * h * (o.wide || .7) + h * .4), H = 128, W = max(64, round(H * w / h));
  k.sign([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], [min(W, 1400), H], (g, cw, ch) => {
    g.clearRect(0, 0, cw, ch); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
    let f = ch * .78; const font = () => { g.font = `${o.weight || 600} ${f}px ${o.font || 'Helvetica, Arial, sans-serif'}`; }; if ('letterSpacing' in g) g.letterSpacing = `${round(ch * (o.space ?? .05))}px`;
    font(); const m = g.measureText(text).width; if (m > cw * .97) { f *= cw * .97 / m; if ('letterSpacing' in g) g.letterSpacing = `${round(f * (o.space ?? .05))}px`; font(); } g.fillText(text, cw / 2, ch * .54);
  }, { clear: true, glow: o.glow ?? .95 });
  return w;
}
export function board(k, x, y, z, w, h, px, draw, o = {}) { k.sign([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], [px, round(px * h / w)], draw, o); }

const pick = (r, p) => p[floor(r() * p.length)];
const shirt = (k, x, y, z, r, p, e) => { const c = pick(r, p); k.box(x, y, z, .27, .075, .32, c, { kind: 'fabric', ...S, ...e }); k.box(x + (r() - .5) * .02, y + .075, z, .265, .08, .315, pick(r, p), { kind: 'fabric', ...S, ...e }); };
const bottle = (k, x, y, z, r, p, e) => { const c = pick(r, p), h = .13 + r() * .1, w = .06 + r() * .025; k.box(x, y, z, w, h, w, c, { gloss: .4, ...S, ...e }); if (e?.skip !== 'newt') k.box(x, y + h, z, .035, .04, .035, '#22201f', { ...S, skip: 'newt' }); };
const carton = (k, x, y, z, r, p, e) => k.box(x, y, z, .16 + r() * .08, .1 + r() * .16, .16, pick(r, p), { ...S, ...e });
const bag = (k, x, y, z, r, p, e) => { const c = pick(r, p), w = .24 + r() * .1; k.box(x, y, z, w, .2, .13, c, { gloss: .3, ...S, ...e }); for (const s of [-1, 1]) k.box(x + s * w * .2, y + .2, z, .015, .12, .015, c, { ...S, skip: 'nt' }); k.box(x, y + .31, z, w * .4, .015, .015, c, { ...S, skip: 'new' }); };
const shoe = (k, x, y, z, r, p, e) => { const c = pick(r, p); for (const s of [-.055, .055]) { k.box(x + s, y, z, .085, .06, .27, c, { gloss: .3, ...S, ...e }); k.box(x + s, y + .06, z - .07, .08, .075, .12, c, { gloss: .3, ...S, ...e }); } };
const specs = (k, x, y, z, r, p) => { const c = pick(r, p); for (const s of [-.036, .036]) k.box(x + s, y + .02, z, .056, .044, .012, c, { gloss: .7, ...S, skip: 'newt' }); k.box(x, y + .06, z, .13, .012, .014, c, { ...S, skip: 'newt' }); };
const card = (k, x, y, z, r, p) => k.box(x, y, z, .13, .18, .02, pick(r, p), { ...S, skip: 'new' });
const candle = (k, x, y, z, r, p, e) => { k.box(x, y, z, .08, .1, .08, pick(r, p), { gloss: .4, ...S, ...e }); k.box(x, y + .1, z, .084, .014, .084, '#c9a35a', { ...S, skip: 'new' }); };
const loaf = (k, x, y, z, r, p) => k.sphere(x, y + .05, z, .075, pick(r, p), { rings: 3, n: 6, squash: .65, ...S });
const jewel = (k, x, y, z, r) => { k.box(x, y, z, .08, .13, .06, '#f4f0ea', { ...S, skip: 'n' }); k.box(x, y + .07, z + .036, .03, .03, .012, r() > .5 ? '#e6eef5' : '#d9b45c', { gloss: 1, glow: .25, ...S, skip: 'new' }); };
const watch = (k, x, y, z, r, p) => { k.box(x, y, z, .06, .08, .06, pick(r, p), { ...S, skip: 'n' }); k.box(x, y + .02, z + .036, .045, .045, .014, '#e8e4da', { gloss: .8, ...S, skip: 'newt' }); };
const ITEM = { shirt: [shirt, .33], bottle: [bottle, .19], carton: [carton, .27], bag: [bag, .44], shoe: [shoe, .3], specs: [specs, .3], card: [card, .16], candle: [candle, .14], loaf: [loaf, .18], jewel: [jewel, .24], watch: [watch, .19] };

export function shelf(k, x, z, rot, w, h, n, kind, pal, r, o = {}) {
  const c = o.col || OAK, d = o.d || .36, [put, gap] = ITEM[kind], m = max(1, floor((w - .1) / gap));
  k.at(x, 0, z, rot, () => {
    k.quad([-w / 2, 0, -d / 2 + .02], [w / 2, 0, -d / 2 + .02], [w / 2, h, -d / 2 + .02], [-w / 2, h, -d / 2 + .02], o.back || c, { glow: o.glow || 0, seg: 1.1 });
    for (const s of [-1, 1]) k.box(s * (w / 2 - .02), 0, 0, .04, h, d, c, { seg: 2.4, skip: 'n', kind: o.kind || 'wood' });
    const y0 = .12, step = (h - y0 - .1) / n;
    for (let i = 0; i <= n; i++) { k.box(0, y0 + i * step - .03, 0, w - .08, .03, d, c, { seg: 2.4, bottom: i > n / 2, skip: 'ewn', kind: o.kind || 'wood' }); if (i < n && (i || o.low)) for (let j = 0; j < m; j++) if (r() > (o.gaps ?? .1)) put(k, -w / 2 + .05 + (w - .1) * (j + .5) / m, y0 + i * step, .02, r, pal, { skip: i > n - 3 ? 'newt' : 'new' }); }
    k.block(-w / 2, -d / 2, w / 2, d / 2, 0, h);
  });
}
export function rail(k, x, z, rot, w, pal, r, y = 1.62) {
  k.at(x, 0, z, rot, () => {
    k.tube([-w / 2, y, 0], [w / 2, y, 0], .016, STEEL, { n: 5, kind: 'metal', gloss: .6, ...S }); for (const s of [-1, 1]) k.tube([s * w / 2, 0, 0], [s * w / 2, y, 0], .016, STEEL, { n: 5, kind: 'metal', gloss: .6, ...S });
    let c = pal[0]; for (let a = -w / 2 + .1; a < w / 2 - .05; a += .145) { if (r() > .72) c = pal[floor(r() * pal.length)]; const h = .72 + (r() - .5) * .12; k.box(a, y - .06 - h, 0, .08, h, .44 + r() * .06, c, { kind: 'fabric', skip: 'n', rot: (r() - .5) * .12, ...S }); }
    k.block(-w / 2, -.25, w / 2, .25, 0, y);
  });
}
export function mannequin(k, x, y, z, rot, pal, r, o = {}) {
  const top = pal[floor(r() * pal.length)], low = pal[floor(r() * pal.length)], sk = o.skin || SKIN, f = { kind: 'fabric', n: 8, smooth: true, ...S }, dress = r() > .62;
  k.at(x, y, z, rot, () => {
    k.cyl(0, 0, 0, .2, .2, .015, STEEL, { n: 8, kind: 'metal', gloss: .6, ...S });
    for (const s of [-1, 1]) { k.lathe(s * .085, .03, s * .03, [[.045, 0], [.06, .36], [.085, .8]], dress ? sk : low, { ...f, n: 6 }); k.box(s * .085, .015, s * .03 + .05, .075, .06, .22, DARK, S); k.tube([s * .2, 1.36, 0], [s * .27, 1.08, .02 + s * .02], .04, top, { n: 4, kind: 'fabric', ...S }); k.tube([s * .27, 1.08, .02 + s * .02], [s * .25, .84, .1], .03, r() > .5 ? top : sk, { n: 4, ...S }); }
    if (dress) k.lathe(0, .5, 0, [[.27, 0], [.2, .3], [.135, .52]], top, f);
    k.lathe(0, .78, 0, [[.16, 0], [.13, .28], [.18, .54], [.13, .63], [.05, .67]], top, f); k.lathe(0, 1.44, 0, [[.05, 0], [.045, .09]], sk, { n: 5, ...S }); k.sphere(0, 1.62, .01, .095, sk, { squash: 1.25, rings: 5, n: 8, ...S });
  });
}
function table(k, x, z, w, d, kind, pal, r, o = {}) {
  const h = o.h || .78, c = o.col || OAK, [put, gap] = ITEM[kind], nx = max(1, floor((w - .1) / (gap * 1.15))), nz = max(1, floor((d - .1) / .42));
  k.box(x, h - .05, z, w, .05, d, c, { kind: 'wood', gloss: .3, bottom: true, seg: 1 }); if (o.block) k.box(x, 0, z, w - .1, h - .05, d - .1, c, { seg: 1, skip: 't' }); else for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(x + a * (w / 2 - .06), 0, z + b * (d / 2 - .06), .05, h - .05, .05, c, S);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (r() > .12) put(k, x - w / 2 + .05 + (w - .1) * (i + .5) / nx, h, z - d / 2 + .05 + (d - .1) * (j + .5) / nz, r, pal);
  k.block(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0, h);
}
function counter(k, x, z, w, col, o = {}) {
  k.box(x, 0, z, w, .98, .6, col, { kind: o.kind || 'wood', gloss: .3, seg: .8, solid: true }); k.box(x, .98, z, w + .08, .05, .7, o.top || '#e6e0d6', { gloss: .6, bottom: true, seg: 1 });
  k.box(x + w * .28, 1.03, z, .3, .24, .04, DARK, { gloss: .6, ...S }); k.box(x + w * .28, 1.03, z, .1, .03, .16, DARK, S);
}
function vitrine(k, x, z, w, kind, pal, r, col, d = .6) {
  k.box(x, 0, z, w, .85, d, col, { kind: 'wood', gloss: .4, seg: .8, solid: true }); k.box(x, .85, z, w - .06, .015, d - .06, '#f3eee6', { glow: .25, seg: 1 });
  const [put, gap] = ITEM[kind], n = max(1, floor(w / gap)); for (let i = 0; i < n; i++) put(k, x - w / 2 + w * (i + .5) / n, .865, z, r, pal);
  const a = w / 2, b = d / 2, y0 = .86, y1 = 1.2, o = { op: .1 };
  k.pane([x - a, y0, z + b], [x + a, y0, z + b], [x + a, y1, z + b], [x - a, y1, z + b], o); k.pane([x - a, y1, z + b], [x + a, y1, z + b], [x + a, y1, z - b], [x - a, y1, z - b], o); for (const s of [-1, 1]) k.pane([x + s * a, y0, z + b], [x + s * a, y0, z - b], [x + s * a, y1, z - b], [x + s * a, y1, z + b], o);
  for (const s of [-1, 1]) k.tube([x - a, y1, z + s * b], [x + a, y1, z + s * b], .01, STEEL, { n: 4, kind: 'metal', gloss: .7, ...S });
}
export function pendant(k, x, y, z, drop, col = '#2a2a2c') { k.tube([x, y, z], [x, y - drop, z], .008, DARK, { n: 3, ...S }); k.lathe(x, y - drop - .16, z, [[.15, 0], [.05, .16], [.02, .18]], col, { n: 10, ...S }); k.sphere(x, y - drop - .13, z, .055, LAMP, { glow: 8, rings: 4, n: 8, ...S }); }
export function cafe(k, x, z, r = () => .5, col = '#a9793f') {
  k.cyl(x, 0, z, .22, .22, .03, DARK, { n: 10, ...S }); k.tube([x, 0, z], [x, .72, z], .03, DARK, { n: 5, ...S }); k.cyl(x, .72, z, .36, .36, .035, col, { n: 14, gloss: .4, ...S }); k.post(x, z, .36, 0, .76);
  const a = r() * 3; for (let i = 0; i < 2; i++) seat(k, x + cos(a + i * PI) * .62, z + sin(a + i * PI) * .62, a + i * PI + PI / 2, col);
}
function seat(k, x, z, rot, col) { k.at(x, 0, z, rot, () => { for (const a of [-.17, .17]) for (const b of [-.17, .17]) k.tube([a * 1.1, 0, b * 1.1], [a, .44, b], .011, '#8d8f90', { n: 4, kind: 'metal', gloss: .5, ...S }); k.box(0, .44, 0, .4, .03, .38, col, { bottom: true, kind: 'wood', gloss: .3, ...S }); for (const a of [-.17, .17]) k.tube([a, .46, -.17], [a, .84, -.23], .011, '#8d8f90', { n: 4, ...S }); k.box(0, .64, -.215, .4, .2, .025, col, { kind: 'wood', gloss: .3, ...S }); k.block(-.2, -.22, .2, .18, 0, .8); }); }
function menu(list, bg = '#191a1b', fg = '#f4efe4') { return (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; const n = list.length, c = w / n; list.forEach((t, i) => { g.font = `700 ${h * .15}px Arial`; g.textAlign = 'left'; g.fillText(t, c * i + c * .08, h * .23, c * .84); g.globalAlpha = .75; for (let j = 0; j < 5; j++) { g.fillRect(c * i + c * .08, h * (.36 + j * .115), c * (.35 + ((i * 7 + j * 5) % 4) * .07), h * .035); g.fillRect(c * i + c * .78, h * (.36 + j * .115), c * .1, h * .035); } g.globalAlpha = 1; }); }; }
export function poster(seed, pal, text) {
  return (g, w, h) => {
    const r = rng(seed + 1), [a, b, c = '#26282c'] = pal, v = g.createLinearGradient(0, 0, 0, h), circle = (x, y, q, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }; v.addColorStop(0, a); v.addColorStop(1, b); g.fillStyle = v; g.fillRect(0, 0, w, h);
    if (text) {
      const sky = seed % 3; circle(w * (.3 + r() * .4), h * .3, w * .13, 'rgba(255,240,205,.85)');
      if (sky === 0) { for (let l = 0; l < 3; l++) for (let x = 0; x < w;) { const q = w * (.05 + r() * .07), t = h * (.1 + r() * .16 + (l === 1 && x > w * .4 && x < w * .6 ? .16 : 0)); g.fillStyle = ['rgba(20,38,58,.35)', 'rgba(20,38,58,.6)', '#16283a'][l]; g.fillRect(x, h * (.6 + l * .05) - t, q, t + h * .2); x += q * 1.04; } g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, h * .74, w, h * .26); for (let i = 0; i < 3; i++) { const x = w * (.2 + i * .28), y = h * (.8 + i * .03); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h * .11); g.lineTo(x + w * .09, y); g.fill(); } }
      else if (sky === 1) { for (let i = 0; i < 7; i++) { const x = w * (i + .5) / 7, y = h * .55; g.fillStyle = ['#7a3226', '#8f4532', '#6a2b22'][i % 3]; g.fillRect(x - w * .07, y - h * (.12 + (i % 2) * .03), w * .138, h * .4); g.fillStyle = 'rgba(255,226,160,.9)'; for (let j = 0; j < 6; j++) g.fillRect(x - w * .045 + (j % 2) * w * .055, y - h * .07 + floor(j / 2) * h * .07, w * .03, h * .038); } for (let i = 0; i < 26; i++) circle(r() * w, h * (.7 + r() * .1), w * (.04 + r() * .05), ['#c9702f', '#e0a03a', '#a8482a'][i % 3]); g.fillStyle = '#40342e'; g.fillRect(0, h * .8, w, h * .2); }
      else { g.fillStyle = c; g.beginPath(); g.moveTo(0, h * .6); g.quadraticCurveTo(w * .5, h * .42, w, h * .6); g.lineTo(w, h * .64); g.quadraticCurveTo(w * .5, h * .48, 0, h * .64); g.fill(); for (let i = 0; i < 5; i++) g.fillRect(w * (.1 + i * .2), h * .52, w * .018, h * .2); g.fillStyle = 'rgba(30,60,70,.45)'; g.fillRect(0, h * .7, w, h * .3); g.strokeStyle = 'rgba(60,90,40,.8)'; g.lineWidth = w * .008; for (let i = 0; i < 40; i++) { const x = r() * w * .5; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + w * .05, h * .2, x + w * .02, h * (.2 + r() * .3)); g.stroke(); } }
      g.fillStyle = 'rgba(15,22,30,.78)'; g.fillRect(0, h * .87, w, h * .13); g.fillStyle = '#fff'; g.font = `600 ${h * .045}px Arial`; g.textAlign = 'center'; g.fillText(text, w / 2, h * .95, w * .9); return;
    }
    g.globalAlpha = .35; circle(w * (.3 + r() * .4), h * .4, w * .36, '#fff'); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, h * .78, w, h * .22);
    const m = seed % 3; g.fillStyle = c;
    if (m === 0) { g.strokeStyle = c; g.lineWidth = w * .035; g.beginPath(); g.arc(w * .5, h * .5, w * .17, PI, 0); g.stroke(); g.beginPath(); g.moveTo(w * .24, h * .5); g.lineTo(w * .76, h * .5); g.lineTo(w * .82, h * .8); g.lineTo(w * .18, h * .8); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(w * .24, h * .5, w * .07, h * .3); circle(w * .5, h * .58, w * .03, '#d9b45c'); }
    else if (m === 1) for (let i = 0; i < 4; i++) { const x = w * (.14 + i * .19), t = h * (.24 + r() * .22); g.fillStyle = [c, '#efe9df', b, c][i]; g.fillRect(x, h * .8 - t, w * .15, t); g.fillStyle = '#1d1d1f'; g.fillRect(x + w * .045, h * .8 - t - h * .05, w * .06, h * .05); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + w * .02, h * .8 - t * .6, w * .11, h * .06); }
    else for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? c : 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(w * i / 7, h * .12); g.bezierCurveTo(w * (i / 7 + .16), h * .35, w * (i / 7 - .08), h * .6, w * (i / 7 + .05), h * .92); g.lineTo(w * (i / 7 + .12), h * .92); g.bezierCurveTo(w * (i / 7 + .02), h * .6, w * (i / 7 + .24), h * .35, w * (i / 7 + .1), h * .12); g.fill(); }
  };
}

const GREY = ['#2b2d31', '#d8d3ca', '#6a7078', '#efece6', '#8a7a66'], NAVY = ['#22304c', '#e9e2d3', '#8d2f33', '#5c7ba1', '#d9c7a0'], WARM = ['#b9966c', '#e8dcc6', '#6d4c33', '#94a08b', '#3b3631'], CANDY = ['#e2707c', '#f2c14e', '#5fa8a0', '#f4ead9', '#7d5ba6'], BLACK = ['#1a1a1c', '#2f3033', '#4b4c50', '#c9c6c0'];
export const LOOK = {
  'lululemon': { kind: 'wear', c: '#efece7', t: '#c8202f', pal: ['#1d1d22', '#7d8a96', '#b04a5a', '#d9d4cc', '#3f5a57'] }, 'Bonobos': { kind: 'wear', c: '#2c3a4c', pal: NAVY }, 'Ray-Ban': { kind: 'eye', c: '#a5161f', pal: ['#17171a', '#5a3a22', '#7a1d22'] },
  'Canada Goose': { kind: 'wear', c: '#1d1f22', pal: ['#20242c', '#a3202b', '#3c4238', '#cfc9bd'] }, 'EATALY': { kind: 'food', c: '#f3efe7', t: '#1b1b1b', pal: ['#c08a4a', '#e3b46c', '#8a5a2c'], menu: ['PANE', 'CAFFE', 'GELATO', 'VINO'] }, 'WARBY PARKER': { kind: 'eye', c: '#e9e6df', t: '#1b5f93', pal: ['#2b2320', '#7a5230', '#2f4a63'] }, 'Madewell': { kind: 'wear', c: '#e8e1d3', t: '#2a2a2a', pal: ['#36506f', '#6d89a8', '#e9e0cf', '#a7683f', '#26303e'] },
  'FALCONERI': { kind: 'wear', c: '#d9cfc0', t: '#3a2f27', pal: WARM }, 'KENDRA SCOTT': { kind: 'shut', c: '#f1d9c9', t: '#7a4a3a' }, 'SKIMS': { kind: 'wear', c: '#cdbba7', t: '#5a4636', pal: ['#c9a98b', '#8d6a50', '#4a362b', '#e6d8c8'] }, 'ARITZIA': { kind: 'wear', c: '#e9e4da', t: '#222', pal: ['#cbb79a', '#efe9dd', '#2a2a2c', '#7a6b58', '#8c9385'], big: true }, 'EARLS KITCHEN + BAR': { kind: 'dine', c: '#241d19', t: '#f0d9ae' },
  'SEPHORA': { kind: 'beauty', c: '#111112', pal: ['#e84a6a', '#f6e6df', '#1d1d1f', '#d6a77a', '#8fc5cf', '#c9284a'], stripes: true }, 'BUCK MASON': { kind: 'wear', c: '#efeae0', t: '#1f1f1f', pal: GREY }, 'MACKAGE': { kind: 'wear', c: '#19191a', pal: BLACK }, 'vineyard vines': { kind: 'wear', c: '#f4f1ea', t: '#1f3f77', pal: ['#f08aa0', '#5d8fc9', '#f6f1e6', '#1f3f77', '#8cc6a0'] }, 'POLO RALPH LAUREN': { kind: 'wear', c: '#13233f', t: '#e9dcb8', pal: NAVY, font: 'Georgia, serif', big: true },
  'MiniLuxe': { kind: 'beauty', c: '#f2efe9', t: '#46505a', pal: ['#d9657a', '#e9a5a5', '#8c2740', '#f2d9cf'] }, 'CITIZENS PRIVATE BANK': { kind: 'bank', c: '#1f4a38' }, 'CHASE': { kind: 'bank', c: '#12518f' }, 'wagamama': { kind: 'dine', c: '#1b1b1b', t: '#f3efe6' }, "ANNA'S TAQUERIA": { kind: 'food', c: '#b7342a', pal: ['#d9a24c', '#7a9a3f', '#b3402c'], menu: ['BURRITOS', 'TACOS', 'PLATES'] }, 'CAVA': { kind: 'food', c: '#e9e2d2', t: '#b5452c', pal: ['#d98b3f', '#7c8f45', '#e8d9b8'], menu: ['BOWLS', 'PITAS', 'SIDES'] }, 'CECARRE PIZZA': { kind: 'food', c: '#2e4a3a', pal: ['#d99a4a', '#b7462f', '#ead7a8'], menu: ['SLICES', 'PIES', 'PROVISIONS'] },
  'SHINOLA': { kind: 'goods', item: 'watch', c: '#23211f', pal: ['#3a2a1e', '#a85a2a', '#22304c'] }, 'COLE HAAN': { kind: 'goods', item: 'shoe', c: '#ece6da', t: '#222', pal: ['#6b3f22', '#1f1f21', '#a06a3a', '#d8cdbb'] }, 'LADERACH': { kind: 'food', c: '#3a2016', t: '#f0dfc0', pal: ['#3b2014', '#7a4a28', '#ecd9b6', '#a8382e'], item: 'carton', menu: ['FRISCHSCHOGGI', 'PRALINES'] }, 'MARINE LAYER': { kind: 'wear', c: '#dfe6e6', t: '#2c4a57', pal: ['#7fa3ad', '#e9c98a', '#c96f4a', '#efe9dc', '#3f5663'] }, 'Sunglass Hut': { kind: 'eye', c: '#16171a', pal: ['#1a1a1c', '#6a4a2a', '#30506a'] }, 'JOHNNY WAS': { kind: 'wear', c: '#4b3a55', t: '#f1e4cf', pal: ['#b0457a', '#2f6f86', '#e0a63f', '#f0e4d2', '#4b3a7a'] },
  'PAPER SOURCE': { kind: 'goods', item: 'card', c: '#f4f1ea', t: '#d2532d', pal: CANDY }, 'Aesop': { kind: 'beauty', c: '#5b5a45', t: '#f3ead8', pal: ['#5a3216', '#6d4120', '#efe6d2'] }, 'PANDORA': { kind: 'jewel', c: '#f3e7e4', t: '#2a2a2a' }, 'NESPRESSO': { kind: 'goods', item: 'carton', c: '#2b1d15', t: '#e9d6b4', pal: ['#7a2f22', '#c79a3c', '#2f4a63', '#4f6b3f', '#1d1d1f', '#7a5a8a'] }, 'alo': { kind: 'wear', c: '#efebe4', t: '#1b1b1b', pal: ['#1d1d1f', '#e7dfd2', '#6d5a4a', '#8fa08c'] }, 'OAK + FORT': { kind: 'wear', c: '#f0eee9', t: '#1b1b1b', pal: BLACK },
  'MAC': { kind: 'beauty', c: '#0f0f10', pal: ['#1b1b1d', '#c02a4a', '#e59aa0', '#7a2048'] }, 'OLIVER PEOPLES': { kind: 'eye', c: '#e6ddca', t: '#3a3025', pal: ['#7a5230', '#2a2320', '#a88a5a'] }, 'SWAROVSKI': { kind: 'jewel', c: '#dfe7ea', t: '#2a3a44' }, 'JANIE AND JACK': { kind: 'wear', c: '#e9eef1', t: '#38506a', pal: ['#a9c3d8', '#f3d3cf', '#f6efe0', '#38506a'], small: true }, 'LUCA FALONI': { kind: 'shut', c: '#e9e2d6', t: '#3a2f27' },
  "L'OCCITANE": { kind: 'beauty', c: '#f0b932', t: '#3a2a14', pal: ['#f2c74a', '#f4ead2', '#8a6a9a', '#7a9a5a'] }, 'CALIFORNIA PIZZA KITCHEN': { kind: 'dine', c: '#1c1a18', t: '#f2c230' }, 'CVS pharmacy': { kind: 'goods', item: 'carton', c: '#f4f2ee', t: '#c41f2b', pal: ['#c41f2b', '#f4f2ee', '#3f7ab0', '#f0c74a', '#5a9a6a'] }, 'BLUE BOTTLE COFFEE': { kind: 'food', c: '#f3f1ec', t: '#1f7fb0', pal: ['#c99a5c', '#e6c99a', '#7a4a28'], menu: ['ESPRESSO', 'DRIP', 'PASTRY'] }, 'BLANK STREET': { kind: 'food', c: '#c9d8c4', t: '#2b3d2e', pal: ['#c99a5c', '#e6c99a', '#7a4a28'], menu: ['MATCHA', 'COFFEE'] },
  'SANTANDER': { kind: 'bank', c: '#c8161d' }, 'LIFE TIME': { kind: 'sport', c: '#1c1d1f', pal: ['#25272b', '#8a8d92', '#c9302c'] }, "DICK'S HOUSE OF SPORT": { kind: 'sport', c: '#0f5a3f', pal: ['#0f5a3f', '#d8d5ce', '#26282c', '#c96a2a'] }, 'SAKS FIFTH AVENUE': { kind: 'beauty', c: '#121213', pal: ['#c9a35a', '#f3e9dc', '#1d1d1f', '#b0496a'], big: true }, 'MADEWELL': { kind: 'shut', c: '#e8e1d3', t: '#2a2a2a' },
};

export function shop(k, L, name, o = {}) {
  const q = LOOK[name] || { kind: 'shut', c: '#d5cbbb', t: '#6a5f50' }, seed = [...(name || 'x')].reduce((s, c) => s * 31 + c.charCodeAt(0) >>> 0, 7) % 9973 + round(L * 10), r = rng(seed), D = o.depth || 4.8, H = 3.12, T = 3.92, fr = { gloss: .35, seg: 2.2 }, col = q.c, edge = o.frame || (['#f', '#e', '#d'].some(p => col.startsWith(p)) ? '#3a3835' : col);
  const fascia = () => {
    k.box(L / 2, H, -.06, L, T - H, .5, col, { ...fr, bottom: true }); k.box(L / 2, H - .05, .2, L, .05, .06, edge, { ...fr, bottom: true }); k.box(L / 2, T - .05, .02, L + .02, .06, .42, edge, fr);
    if (q.stripes) for (let x = .3; x < L - .2; x += .5) k.box(x, 0, .205, .25, H - .05, .02, x % 1 < .5 ? '#f1efe9' : '#111112', { seg: 3, skip: 'n' });
  };
  if (q.kind === 'shut') {
    k.wall([0, 0], [L, 0], 0, T, col, { seg: .8 }); k.box(L / 2, 0, .02, L, .14, .05, edge, fr);
    if (name && LOOK[name]) { letters(k, L / 2, 1.95, .02, min(.62, L * .085), name, q.t, { max: L - 1, glow: 0, font: 'Georgia, serif' }); letters(k, L / 2, 1.42, .02, .24, 'COMING SOON', q.t, { max: L - 1, glow: 0 }); }
    else { const n = max(1, floor(L / 2.6)); for (let i = 0; i < n; i++) { const x = L * (i + .5) / n; k.box(x, .7, .02, 1.7, 2.3, .05, '#4a4540', fr); board(k, x, .78, .052, 1.56, 2.14, 220, poster(seed + i, [['#c8b8a0', '#8f7f6c', '#3c4450'], ['#a9bcc4', '#5f7784', '#7a3a34'], ['#d3a58c', '#a06a58', '#26282c']][(i + seed) % 3], i % 2 ? '' : 'PRUDENTIAL CENTER')); } }
    return;
  }
  const pier = .28, dw = min(L > 9 ? 2.6 : 2.1, L * .34), clash = x => min(9, ...(o.posts || []).map(p => abs(p - x))), spots = [.5, .3, .7, .4, .6, .22, .78].map(f => pier + dw / 2 + .3 + f * (L - 2 * pier - dw - .6)), dx = spots.find(x => clash(x) > dw / 2 + .5) ?? spots.sort((a, b) => clash(b) - clash(a))[0], d0 = dx - dw / 2, d1 = dx + dw / 2;
  fascia(); const gaps = [.25, ...(o.posts || []).filter(p => p > .2 && p < L - .2).flatMap(p => [p - .5, p + .5]), L - .25], room = []; for (let i = 0; i < gaps.length; i += 2) room.push([gaps[i], gaps[i + 1]]); const [g0, g1] = room.sort((a, b) => b[1] - b[0] - a[1] + a[0])[0], size = min(.5, (g1 - g0) / (name.length * .72)); letters(k, (g0 + g1) / 2, H + (T - H - size) / 2, .2, size, name, q.t || '#f7f3ea', { font: q.font, max: g1 - g0 });
  for (const x of [pier / 2, L - pier / 2]) k.box(x, 0, 0, pier, H, .36, edge, { ...fr, solid: true });
  for (const [a, b] of [[pier, d0], [d1, L - pier]]) {
    if (b - a < .15) continue;
    k.box((a + b) / 2, 0, .06, b - a, .2, .16, edge, fr); k.pane([a, .2, .06], [b, .2, .06], [b, H - .05, .06], [a, H - .05, .06], { op: .07 }); k.solid([a, .06], [b, .06], 0, T);
    const n = max(1, round((b - a) / 1.9)); for (let i = 0; i <= n; i++) k.box(a + (b - a) * i / n, .2, .06, .055, H - .25, .09, edge, { ...S, gloss: .4, skip: 't' });
  }
  for (const s of [d0, d1]) k.at(s, 0, .04, s === d0 ? -1.35 : 1.35 + PI, () => { k.pane([0, .06, 0], [dw * .46, .06, 0], [dw * .46, 2.5, 0], [0, 2.5, 0], { op: .06 }); k.box(dw * .23, .02, 0, dw * .46, .08, .04, edge, S); k.box(dw * .23, 2.48, 0, dw * .46, .06, .04, edge, S); for (const x of [.02, dw * .46 - .02]) k.box(x, .02, 0, .045, 2.5, .04, edge, S); k.tube([dw * .4, .9, .05], [dw * .4, 1.5, .05], .014, STEEL, { n: 5, kind: 'metal', gloss: .7, ...S }); });
  k.box(dx, .001, -.75, dw - .3, .012, 1.1, '#4a4b4d', { kind: 'carpet', skip: 'nsew', seg: 1.2 }); k.quad([d0, 2.56, .02], [d1, 2.56, .02], [d1, H, .02], [d0, H, .02], edge, fr);
  const wood = ['dine', 'food', 'wear'].includes(q.kind), wall = o.wall || ({ dine: '#6e4a35', food: '#ece4d6', eye: '#f2f0eb', beauty: '#f1ece8', jewel: '#e9e1dc', sport: '#c9c7c2', bank: '#e5e3de' }[q.kind] || '#ebe5da'), W = { seg: 1.15, kind: 'plaster' };
  k.ground([[0, 0], [L, 0], [L, -D], [0, -D]], 0, wood ? (seed % 2 ? '#a57b4e' : '#8a6a4a') : '#d9d5cd', { kind: wood ? 'planks' : 'tiles', scale: wood ? .16 : .8, gloss: .35, seg: 1.1 });
  k.ceiling([[0, -.3], [L, -.3], [L, -D], [0, -D]], H + .28, q.kind === 'dine' ? '#3a332d' : '#f2efe9', { seg: 1.2 });
  const cased = ['eye', 'beauty', 'goods'].includes(q.kind); k.wall([0, -D], [L, -D], 0, H + .28, wall, W); k.wall([0, 0], [0, -D], 0, H + .28, wall, W); k.wall([L, -D], [L, 0], 0, H + .28, wall, W);
  const nl = max(1, round(L / 4.2)); for (let i = 0; i < nl; i++) { const x = L * (i + .5) / nl; k.light(x, H - .1, -D * .5, { power: q.kind === 'dine' ? 40 : 44, col: q.kind === 'dine' ? '#ffcf96' : '#ffeccf', r: .15 }); for (const z of [-.75, -2.2, -3.7]) for (const e of [-1, 1]) k.box(x + e * L / nl * .25, H + .25, z, .14, .025, .14, LAMP, { glow: 9, bottom: true, skip: 'nsewt', ...S }); }
  const p = q.pal || GREY, left = d0 - pier, right = L - pier - d1, back = -D + .24, wins = [[pier, d0], [d1, L - pier]].filter(([a, b]) => b - a > .7);
  const plinth = (a, b, h, c) => k.box((a + b) / 2, 0, -.62, b - a - .16, h, .8, c, { seg: .8, solid: true, gloss: .2 });
  if (q.kind === 'wear') {
    for (const [a, b] of wins) { plinth(a, b, .16, '#e6dfd2'); const n = max(1, floor((b - a) / 1.05)); for (let i = 0; i < n; i++) if (!(n > 3 && i === 2)) mannequin(k, a + (b - a) * (i + .5) / n, .16, -.6 - (i % 2) * .14, (r() - .5) * .7, p, r, { skin: seed % 3 ? SKIN : '#3a3936' }); }
    const m = max(1, floor((L - .6) / 2.9)); for (let i = 0; i < m; i++) { const x = .3 + (L - .6) * (i + .5) / m, w = (L - .6) / m - .3; if (i === floor(m / 2) && L > 6) { k.box(x, 1.05, -D + .03, w * .8, 1.7, .05, edge, fr); board(k, x, 1.1, -D + .065, w * .8 - .1, 1.6, 260, poster(seed + 5, [p[1], p[0], p[2] || '#333'])); counter(k, x, -D + 1, min(w, 2), OAK); } else if (i % 2) shelf(k, x, back, 0, w, 2.3, 5, 'shirt', p, r, { col: '#cdb491' }); else rail(k, x, back + .1, 0, w, p, r); }
    for (const [x, t] of [[.42, PI / 2], [L - .42, -PI / 2]]) rail(k, x, -D * .55, t, 1.7, p, r);
    if (L > 5) for (const x of L > 9 ? [L * .3, L * .7] : [L * .5]) if (abs(x - dx) > 1.6 || D > 4.5) table(k, x, -2.35, 1.35, .75, 'shirt', p, r, { h: q.small ? .6 : .78 });
  } else if (cased || q.kind === 'jewel') {
    const item = q.item || { eye: 'specs', beauty: 'bottle', jewel: 'jewel' }[q.kind], white = q.kind === 'eye' || q.kind === 'beauty' && !q.stripes, so = { col: q.stripes || name === 'MAC' ? '#1a1a1c' : white ? '#f3f0ea' : OAK, back: white || q.stripes ? '#fff6e6' : '#d8c6a8', glow: .35, kind: 0 }, n = { specs: 6, card: 6, shoe: 5, watch: 6, carton: 5, jewel: 4 }[item] || 5;
    const m = max(1, round((L - .4) / 2.1)); for (let i = 0; i < m; i++) shelf(k, .2 + (L - .4) * (i + .5) / m, back, 0, (L - .4) / m - .08, 2.35, n, item, p, r, so);
    for (const [x, t] of [[.24, PI / 2], [L - .24, -PI / 2]]) shelf(k, x, -D * .55, t, 1.9, 2.35, n, item, p, r, so);
    for (const [a, b] of wins) { if (q.kind === 'jewel' || item === 'watch') vitrine(k, (a + b) / 2, -.62, b - a - .3, item, p, r, '#e8ddd3'); else { table(k, (a + b) / 2, -.62, b - a - .3, .55, item, p, r, { block: true, h: .6, col: '#efe9de' }); if (b - a > 1.6) { k.box((a + b) / 2, 1.0, -1.05, 1.1, 1.75, .05, edge, fr); board(k, (a + b) / 2, 1.05, -1.02, 1, 1.65, 220, poster(seed + 3, [p[0], p[1], p[2] || '#222']), { glow: .25 }); } } }
    for (const x of L > 9 ? [L * .28, L * .72] : [L * .5]) q.kind === 'jewel' ? vitrine(k, x, -2.6, min(2.4, L * .4), item, p, r, '#efe6df') : table(k, x, -2.55, min(1.9, L * .3), .8, item, p, r, { block: true, h: .85, col: '#ece6da' });
  } else if (q.kind === 'food') {
    const w = L - 1.1, item = q.item || 'loaf'; vitrine(k, L * .5 - w * .16, -2.55, w * .62, item, p, r, q.t && col.startsWith('#f') ? '#c9b593' : col, .75); counter(k, L * .5 + w * .34, -2.55, w * .3, '#8a6a4a', { top: '#dcd6cc' });
    k.box(L / 2, 2.05, -D + .06, w * .9, .85, .06, DARK, fr); board(k, L / 2, 2.09, -D + .095, w * .88, .77, 640, menu(q.menu || ['MENU']), { glow: .5 }); for (let i = 0; i < 3; i++) { const x = L * (.25 + i * .25); k.box(x, 0, -D + .4, w * .28, .95, .6, '#c9cbcc', { kind: 'metal', gloss: .4, seg: 1, solid: true }); } k.box(L * .3, .95, -D + .4, .75, .5, .45, '#c5c8ca', { kind: 'metal', gloss: .6, ...S }); k.box(L * .55, .95, -D + .4, .5, .4, .4, DARK, { gloss: .4, ...S });
    for (let i = 0, n = max(2, floor(L / 1.7)); i < n; i++) pendant(k, L * (i + .5) / n, H + .28, -2.5, .95, col.startsWith('#f') || col.startsWith('#e') ? '#b08a4a' : col);
    for (const [a, b] of wins) if (b - a > 1.3) { k.box((a + b) / 2, .95, -.3, b - a - .2, .045, .36, OAK, { kind: 'wood', gloss: .4, bottom: true, ...S }); k.block(a, -.5, b, -.1, 0, 1); for (let x = a + .4; x < b - .2; x += .65) { k.cyl(x, .66, -.75, .16, .16, .04, OAK, { n: 10, ...S }); k.tube([x, 0, -.75], [x, .66, -.75], .02, DARK, { n: 4, ...S }); k.cyl(x, 0, -.75, .17, .17, .02, DARK, { n: 10, ...S }); k.post(x, -.75, .16, 0, .7); } }
  } else if (q.kind === 'dine') {
    k.box(L / 2, 0, -D + 1.05, L * .7, 1.08, .5, '#4a2f20', { kind: 'wood', gloss: .4, solid: true, seg: .8 }); k.box(L / 2, 1.08, -D + 1.08, L * .72, .05, .66, '#d6cbb9', { gloss: .7, bottom: true, seg: 1 }); for (let i = 0; i < 2; i++) shelf(k, L * (.32 + i * .36), -D + .22, 0, L * .33, 2.4, 4, 'bottle', ['#5a3216', '#2f5a3f', '#c98a2a', '#e6ded0', '#7a1f22'], r, { col: '#2a1c14', back: '#ffcf8a', glow: .4 });
    for (let x = L * .19; x < L * .82; x += .7) { k.cyl(x, .72, -D + 1.7, .17, .17, .05, '#8a3a2a', { n: 10, ...S }); k.tube([x, 0, -D + 1.7], [x, .72, -D + 1.7], .022, DARK, { n: 4, ...S }); k.cyl(x, 0, -D + 1.7, .18, .18, .02, DARK, { n: 10, ...S }); }
    for (const [a, b] of wins) for (let x = a + .75; x < b - .5; x += 1.75) { cafe(k, x, -1.15, r, '#7a4a2c'); pendant(k, x, H + .28, -1.15, 1.05, '#a8742f'); }
  } else if (q.kind === 'bank') {
    const n = max(1, floor((L - 1) / 1.5)); for (let i = 0; i < n; i++) { const x = .5 + (L - 1) * (i + .5) / n; k.box(x, 0, -D + .4, .9, 1.9, .7, col, { gloss: .3, seg: 1, solid: true }); k.box(x, 1.1, -D + .76, .5, .36, .03, '#9fd0e8', { glow: .8, ...S }); k.box(x, .92, -D + .82, .6, .05, .18, STEEL, { kind: 'metal', gloss: .5, ...S }); } k.box(L / 2, 2.2, -D + .06, L * .8, .55, .05, col, fr); letters(k, L / 2, 2.3, -D + .1, .34, 'ATM', '#fff');
  } else if (q.kind === 'sport') {
    for (const [a, b] of wins) { plinth(a, b, .16, '#cfcac2'); const n = max(1, floor((b - a) / 1.15)); for (let i = 0; i < n; i++) mannequin(k, a + (b - a) * (i + .5) / n, .16, -.62, (r() - .5) * .8, p, r, { skin: '#55575a' }); }
    const m = max(2, round((L - .4) / 2.2)); for (let i = 0; i < m; i++) shelf(k, .2 + (L - .4) * (i + .5) / m, back, 0, (L - .4) / m - .08, 2.4, 5, i % 2 ? 'shoe' : 'shirt', p, r, { col: '#6a6c6f', back: '#dcdad5', glow: .2, kind: 0 });
    for (const x of [L * .3, L * .7]) { k.box(x, 0, -2.6, 1.2, .5, .8, '#77797c', { solid: true, seg: 1 }); for (let i = 0; i < 8; i++) k.sphere(x - .42 + (i % 4) * .28, .6, -2.8 + floor(i / 4) * .35, .12, ['#c96a2a', '#efece4', '#2f5a8a'][i % 3], { rings: 5, n: 8, ...S }); }
  }
}
