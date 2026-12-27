import { SURF, PROFILE, tidy, inset, beam, inside } from './kit.js';
import { front, pane, face, xyz, archBand, archWindow } from './theatres-parts.js';
import { place, shop, label } from './avenue.js';
import { RINGS } from './symphony-quarter-data.js';
import { OBSTACLES } from './symphony-obstacles.js';

const lime = '#d3c9b4', dark = '#2c2b2a', iron = '#26282a', white = '#dcdad2', slate = '#4b4c51', roofing = '#a9aaa6';
const tone = (wall, finish, bay, floor, win, extra = {}) => ({ wall, finish, bay, floor, win, glass: '#2b3840', recess: .3, bars: [1, 1], refl: .28, ...extra });
function slab(k, f, s0, s1, d0, d1, y0, y1, colour, { finish = 0, metal = false, bottom = false } = {}) {
  const P = (s, d, y) => xyz(f, s, d, y), n = [f.n[0], 0, f.n[1]], u = [f.u[0], 0, f.u[1]], put = (q, m) => k.poly(q, colour, finish, m, metal);
  put([P(s0, d1, y0), P(s1, d1, y0), P(s1, d1, y1), P(s0, d1, y1)], n);
  put([P(s0, d0, y0), P(s0, d1, y0), P(s0, d1, y1), P(s0, d0, y1)], u.map(v => -v));
  put([P(s1, d1, y0), P(s1, d0, y0), P(s1, d0, y1), P(s1, d1, y1)], u);
  put([P(s0, d1, y1), P(s1, d1, y1), P(s1, d0, y1), P(s0, d0, y1)], [0, 1, 0]);
  if (bottom) put([P(s0, d0, y0), P(s1, d0, y0), P(s1, d1, y0), P(s0, d1, y0)], [0, -1, 0]);
  if (d0 > .05 || d0 < -.5) put([P(s1, d0, y0), P(s0, d0, y0), P(s0, d0, y1), P(s1, d0, y1)], n.map(v => -v));
}
const fronts = r => r.map((a, i) => front(a, r[(i + 1) % r.length]));
const toward = (f, deg, wide = 26) => f.n[0] * Math.sin(deg * Math.PI / 180) - f.n[1] * Math.cos(deg * Math.PI / 180) > Math.cos(wide * Math.PI / 180);
const words = (text, ink, font = 'Georgia', weight = 'bold') => (c, w, h) => {
  c.clearRect(0, 0, w, h);
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${weight} ${h * .8}px ${font}, serif`;
  c.fillText(text, w / 2, h * .54, w * .98);
};
const ringOf = name => { const { ring, mark } = RINGS[name], s = .8; return mark ? [ring, [[mark[0] - s, mark[1] - s], [mark[0] + s, mark[1] - s], [mark[0] + s, mark[1] + s], [mark[0] - s, mark[1] + s]]] : [ring]; };
const hero = (title, name, height, build, extra = {}) => ({ ...place(title, RINGS[name].ring, height, k => build(k, tidy(RINGS[name].ring), height), RINGS[name].home), outline: ringOf(name), ...extra });

function sills(k, f, [y0, y1, spec], trim, { hood = .16, out = .13, every = 1 } = {}) {
  if (k.lod || spec.blank) return;
  const n = Math.max(1, Math.round(f.L / spec.bay)), bay = f.L / n, m = Math.max(1, Math.round((y1 - y0) / spec.floor)), rise = (y1 - y0) / m;
  if (f.L < spec.bay * .45) return;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i += every) {
    const s = (i + .5) * bay, w = bay * spec.win[0] / 2 + .12, y = y0 + (j + .5) * rise, h = rise * spec.win[1] / 2;
    pane(k, f, s - w, s + w, y - h - .16, y - h, trim, { d: out });
    k.poly([xyz(f, s - w, 0, y - h), xyz(f, s + w, 0, y - h), xyz(f, s + w, out, y - h), xyz(f, s - w, out, y - h)], trim, 0, [0, 1, 0]);
    if (hood) { pane(k, f, s - w, s + w, y + h, y + h + hood, trim, { d: out }); k.poly([xyz(f, s - w, 0, y + h), xyz(f, s + w, 0, y + h), xyz(f, s + w, out, y + h), xyz(f, s - w, out, y + h)], trim, 0, [0, -1, 0]); }
  }
}
function dressed(k, r, tiers, h, { trim = lime, cornice = PROFILE.cornice, hood, roof = roofing, street = () => true, skip = () => false } = {}) {
  const F = fronts(r);
  for (const [y0, y1, spec] of tiers) k.prism(r, y0, y1, i => skip(F[i]) ? { ...spec, blank: true } : spec, false);
  if (roof) k.roof(r, h, { floor: roof, wall: tiers.at(-1)[2].wall, finish: tiers.at(-1)[2].finish, height: .9, coping: trim });
  tiers.slice(1).forEach(([y]) => k.sweep(r, y, PROFILE.band, trim));
  if (cornice) k.sweep(r, h, cornice, trim);
  for (const f of F) if (f.L > 3 && street(f) && !skip(f)) for (const t of tiers) sills(k, f, t, trim, { hood });
  return F;
}
function steps(k, f, s, w, rise, deep = .36, colour = '#bdb8ac') {
  const n = Math.max(2, Math.round(rise / .17));
  for (let i = 0; i < n; i++) slab(k, f, s - w / 2, s + w / 2, 0, 1.3 + (n - i) * deep, rise * i / n, rise * (i + 1) / n, colour, { finish: SURF.GRANITE });
  if (!k.lod) for (const u of [-w / 2 + .3, w / 2 - .3]) {
    const a = xyz(f, s + u, 1.2, rise + .95), b = xyz(f, s + u, 1.2 + n * deep, 1);
    beam(k, a, b, .05, iron); beam(k, xyz(f, s + u, 1.2, rise), a, .05, iron); beam(k, xyz(f, s + u, 1.2 + n * deep, 0), b, .05, iron);
  }
}
function portal(k, f, s, name, { rise = 1.1, w = 7.6, h = 4.5, d = .36, doors = 3, stone = '#c9b893' } = {}) {
  steps(k, f, s, w + 2.4, rise);
  slab(k, f, s - w / 2, s + w / 2, d - .1, d + .26, rise, rise + h, stone, { finish: SURF.ASHLAR });
  slab(k, f, s - w / 2 - .22, s + w / 2 + .22, d, d + .48, rise + h, rise + h + .3, stone, { bottom: true });
  const gap = w / doors;
  for (let i = 0; i < doors; i++) {
    const u = s + (i - (doors - 1) / 2) * gap;
    pane(k, f, u - .96, u + .96, rise, rise + 3.1, '#4b3520', { d: d + .29 });
    for (const e of [-.46, .46]) {
      pane(k, f, u + e - .36, u + e + .36, rise + .34, rise + 2.12, '#4e6468', { d: d + .31, finish: SURF.WINDOW });
      if (!k.lod) slab(k, f, u + e * .24 - .02, u + e * .24 + .02, d + .3, d + .42, rise + .9, rise + 1.4, '#c39d55', { metal: true });
    }
    pane(k, f, u - .8, u + .8, rise + 2.3, rise + 2.95, '#64757a', { d: d + .31, finish: SURF.WINDOW });
    if (!k.lod && i < doors - 1) {
      const c = f.at(u + gap / 2, d + .5);
      k.cyl(...c, .09, .2, rise + 2.2, rise + 2.75, iron, { seg: 6 }); k.cyl(...c, .2, .05, rise + 2.75, rise + 2.95, iron, { seg: 6 });
    }
  }
  if (name && k.lod < 2) face(k, f, s, rise + h - .72, d + .275, Math.min(w - .8, name.length * .36), .44, words(name, '#5a4a30'));
}
function glazed(k, f, s, w, y0, y1, d, glass) {
  const n = Math.max(1, Math.round(w / 1.35)), p = f.at(s, d), q = f.at(s + w, d);
  k.wall(p, q, y0, y1, { wall: '#8d9694', glass, bay: w / n, floor: (y1 - y0) / Math.max(1, Math.round((y1 - y0) / 1.85)), win: [.92, .92], recess: .05, bars: [0, 0], refl: .36, fit: true });
}
function hall(k, r, h, { base = 1.3, fascia = 1.5, bay = 4.1, pier = 1.45, wall = white, glass = '#2e3f49', blank = () => false, entry = null, title = null, cap = '#494d4e', count = 99, prism = 0 } = {}) {
  const D = .36, brick = { wall, finish: SURF.BRICK, blank: true }, solid = { finish: SURF.BRICK };
  k.prism(r, prism, h, brick, false);
  k.roof(r, h, { floor: roofing, wall, finish: SURF.BRICK, height: .75, coping: cap });
  k.sweep(r, h + .6, [[0, -.12], [.72, -.12], [.72, .16], [0, .16]], cap);
  for (const f of fronts(r)) {
    if (f.L < .8) continue;
    const plain = f.L < 6.4 || blank(f), n = plain ? 0 : Math.min(count, Math.max(1, Math.floor((f.L - 2) / bay))), w = bay - pier, m = (f.L - n * bay + pier) / 2;
    const proud = (a, b, y0, y1) => k.lod < 2 && slab(k, f, a, b, 0, D, y0, y1, wall, solid);
    if (!n) { proud(-D, f.L + D, prism, h); continue; }
    let from = -D;
    for (let i = 0; i < n; i++) {
      const s = m + i * bay;
      proud(from, s, prism, h); proud(s, s + w, prism, base); proud(s, s + w, h - fascia, h);
      glazed(k, f, s, w, base, h - fascia, .05, glass);
      from = s + w;
    }
    proud(from, f.L + D, prism, h);
    if (entry?.at(f)) portal(k, f, f.L / 2 + (entry.shift || 0), entry.name, { ...entry, d: D });
    if (title?.at(f) && k.lod < 2) face(k, f, f.L / 2, h - fascia / 2 + .05, D + .03, title.w, title.h, words(title.text, '#5c564b'));
  }
}
function plant(k, r, y, list) {
  if (k.lod > 1) return;
  const f = front(r[0], r[1]);
  for (const [s, d, w, l, h] of list) { const c = f.at(s, -d); if (inside(c, r)) k.box(...c, w, l, y, y + h, '#9a9fa0', { rot: f.rot }); }
}
function rooftop(k, f, y, list) {
  for (const [s, d, w, l, h] of list) { k.box(...f.at(s, -d), w, l, y, y + h, '#8f9290', { rot: f.rot }); if (!k.lod) for (let i = 0; i < 3; i++) k.box(...f.at(s - w / 3 + i * w / 3, -d), w / 5, l * .6, y + h, y + h + .35, '#6d7170', { rot: f.rot }); }
}
function fireEscape(k, f, s, levels, w = 3.1) {
  if (k.lod) return;
  const a = s - w / 2, b = s + w / 2;
  levels.forEach((y, j) => {
    slab(k, f, a, b, .02, 1.02, y - .08, y, iron, { bottom: true });
    for (const h of [.5, .98]) { beam(k, xyz(f, a, 1.01, y + h), xyz(f, b, 1.01, y + h), .035, iron); for (const u of [a, b]) beam(k, xyz(f, u, .02, y + h), xyz(f, u, 1.01, y + h), .035, iron); }
    const n = k.mobile ? 4 : 11;
    for (let i = 0; i <= n; i++) pane(k, f, a + w * i / n - .012, a + w * i / n + .012, y, y + .98, iron, { d: 1.01 });
    if (!j) return;
    const lo = levels[j - 1], p = j % 2 ? a + .35 : b - .35, q = a + b - p;
    for (const d of [.3, .85]) beam(k, xyz(f, p, d, lo), xyz(f, q, d, y), .06, iron);
    if (!k.mobile) for (let i = 1; i < 10; i++) { const u = p + (q - p) * i / 10, v = lo + (y - lo) * i / 10; slab(k, f, u - .11, u + .11, .3, .85, v - .02, v + .02, iron); }
  });
}
function bays(k, f, list, y0, y1, spec, trim, { w = 3.6, p = 1.05 } = {}) {
  for (const s of list) {
    const r = tidy([f.at(s - w / 2, -.1), f.at(s - w / 2, .02), f.at(s - w / 2 + .85, p), f.at(s + w / 2 - .85, p), f.at(s + w / 2, .02), f.at(s + w / 2, -.1)]);
    k.prism(r, y0, y1, (i, a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .4 ? { ...spec, blank: true } : { ...spec, bay: Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.6 ? 1 : 1.3, win: [.62, .58] }, trim);
    k.cap(r, y0, trim, 0, true);
    k.sweep(r, y1, [[0, -.4], [.12, -.4], [.3, -.06], [.3, .1], [0, .1]], trim);
    if (!k.lod) for (let y = y0 + spec.floor; y < y1 - 1; y += spec.floor) k.sweep(r, y, [[0, -.12], [.08, -.12], [.08, .06], [0, .08]], trim);
  }
}

function apartments(wall, trim, { finish = SURF.BRICK, escape = true, out = 152, floors = 6, cornice = PROFILE.grand } = {}) {
  return (k, r, h) => {
    const base = 4.1, spec = tone(wall, finish, 2.7, (h - base) / (floors - 1), [.44, .58]);
    const F = dressed(k, r, [[0, base, tone('#8f8371', SURF.ASHLAR, 3.4, base, [.62, .62])], [base, h, spec]], h, { trim, cornice, street: f => toward(f, out, 40) });
    const wide = F.find(f => toward(f, out) && f.L > 5);
    if (wide && k.lod < 2) rooftop(k, wide, h, [[wide.L * .4, 9, 3, 3, 2.6], [wide.L * .6, 17, 2.4, 2, 1.4]]);
    const levels = Array.from({ length: floors - 1 }, (_, i) => base + i * (h - base) / (floors - 1) + .45);
    for (const f of F) if (toward(f, out)) {
      if (f.L > 12) {
        bays(k, f, f.L > 19 ? [f.L * .16, f.L * .5, f.L * .84] : [f.L * .22, f.L * .78], base + .15, h - 1.5, spec, trim);
        if (escape) fireEscape(k, f, f.L > 19 ? f.L * .33 : f.L * .5, levels, 2.5);
      } else if (f.L > 5 && escape) fireEscape(k, f, f.L / 2, levels, 2.6);
      if (k.lod < 2) for (let s = .3; s < f.L - .2; s += .8) slab(k, f, s, s + .22, .18, .62, h - 1.15, h - .72, trim);
    }
  };
}

function ell(k, r, h) {
  hall(k, r, h, { bay: 4.05, fascia: 2.6, title: { at: f => toward(f, 332), text: 'NORTHEASTERN  UNIVERSITY', w: 21, h: .95 }, entry: { at: f => toward(f, 332), name: 'ELL HALL', w: 9.2 } });
  plant(k, r, h, [[14, 9, 18, 6, 2.4], [32, 8, 7, 5, 3], [23, 12, 5, 4, 1.6]]);
  if (k.lod === 2) return;
  const f = fronts(r).find(f => toward(f, 332)), c = f.at(f.L / 2, -3);
  k.cyl(...c, .09, .05, h, h + 11, '#d8d8d4', { seg: 6 });
  const flag = (c, w, y) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f2efe8' : '#a8323a'; c.fillRect(0, y * i / 13, w, y / 13 + 1); } c.fillStyle = '#2b3560'; c.fillRect(0, 0, w * .4, y * .54); };
  const p = f.at(f.L / 2 + 1.35, -3);
  for (const s of [1, -1]) k.sign(p[0], h + 9.9, p[1], 2.6, 1.5, f.n.map(v => v * s), flag, { glow: .02, px: 128 });
}
const quadHall = (side, name) => (k, r, h) => {
  hall(k, r, h, { entry: { at: f => toward(f, side) && f.L > 40, name }, blank: f => f.L < 10 });
  plant(k, r, h, [[8, 8, 6, 4, 2], [18, 9, 9, 5, 2.6], [34, 7, 5, 5, 2.2]]);
};
const block = o => (k, r, h) => { hall(k, r, h, o); plant(k, r, h, [[9, 9, 7, 5, 2.4], [20, 8, 5, 4, 1.8]]); };

function gym(k, r, h) {
  hall(k, r, h, { base: 3.6, bay: 5.2, pier: 2.4, fascia: 2.6, count: 9, blank: f => f.L < 15 });
  for (const f of fronts(r)) if (toward(f, 330) && f.L > 40) {
    portal(k, f, f.L * .5, 'CABOT CENTER', { rise: .5, w: 7.2, h: 4 });
    if (k.lod < 2) slab(k, f, f.L * .5 - 4.6, f.L * .5 + 4.6, .3, 3, 5.1, 5.45, '#a83238', { bottom: true });
  }
}

function marino(k, r, h) {
  const teal = { wall: '#dfe5e4', glass: '#3f7f92', bay: 1.7, floor: 3.4, win: [.95, .94], recess: .05, bars: [0, 0], refl: .42, metal: .5 };
  k.prism(r, 0, 4.4, tone('#b5785e', SURF.BRICK, 4.2, 4.4, [.84, .72], { bars: [2, 0], recess: .5 }), false);
  k.prism(r, 4.4, h, teal, false);
  k.roof(r, h, { floor: roofing, wall: '#9aa4a4', height: .8, coping: '#cfd6d5' });
  k.sweep(r, h, [[0, -.5], [1.1, -.2], [1.1, .3], [0, .3]], '#c5cdcc', { metal: true });
  k.sweep(r, 4.4, [[0, -.25], [.3, -.25], [.3, .2], [0, .2]], '#d9dcd8');
  if (k.lod === 2) return;
  let run = 0;
  for (const f of fronts(r)) {
    if (!(toward(f, 152, 40) || toward(f, 241, 32))) continue;
    for (let s = (7 - run % 7) % 7; s < f.L; s += 7) k.cyl(...f.at(s, .55), .34, .34, 0, h - .6, '#e6e6e0', { seg: 10 });
    run += f.L;
    if (f.L > 15) {
      const a = 1.2, b = f.L - 1.2;
      k.poly([xyz(f, a, .1, 4.1), xyz(f, b, .1, 4.1), xyz(f, b, 2.1, 3.2), xyz(f, a, 2.1, 3.2)], '#a62a3d', 0, [f.n[0], 1.5, f.n[1]]);
      k.poly([xyz(f, a, .1, 4.1), xyz(f, b, .1, 4.1), xyz(f, b, 2.1, 3.2), xyz(f, a, 2.1, 3.2)], '#6d1b28', 0, [0, -1, 0]);
      pane(k, f, a, b, 2.86, 3.2, '#a62a3d', { d: 2.1 });
    }
    if (f.L > 40) { face(k, f, f.L * .5, h - 1.75, .92, 24, 1.15, words('NORTHEASTERN  UNIVERSITY', '#f4f6f4'), { px: 1024 }); face(k, f, f.L * .5, h - 3.1, .92, 11, .8, words('MARINO CENTER', '#e4eae8')); }
  }
}

function ymca(k, r, h) {
  const tan = '#a5795a', stone = '#d6c8ae';
  const F = dressed(k, r, [[0, 4.6, tone(tan, SURF.BRICK, 3.15, 4.6, [.5, .68], { bars: [1, 2] })], [4.6, h, tone(tan, SURF.BRICK, 3.15, 3.33, [.4, .56])]], h,
    { trim: stone, cornice: PROFILE.grand, street: f => toward(f, 332, 40) || toward(f, 240, 20) });
  k.sweep(r, h - 3.4, PROFILE.band, stone);
  if (k.lod === 2) return;
  const f = F.find(f => toward(f, 333) && f.L > 60), m = f.L * .48;
  rooftop(k, f, h, [[12, 9, 9, 5, 2.6], [27, 7, 4, 4, 1.8], [40, 10, 7, 6, 3.4], [58, 8, 10, 4, 2.2], [70, 9, 4, 5, 1.7]]);
  slab(k, f, m - 4, m + 4, 0, .55, 0, 9.2, stone, { finish: SURF.ASHLAR });
  slab(k, f, m - 4.5, m + 4.5, 0, 1, 9.2, 9.75, stone, { bottom: true });
  archWindow(k, front(f.at(m - 4, .56), f.at(m + 4, .56)), 4, .1, 4.4, 7.5, { ring: .62, depth: .34, sill: false, stone: '#e2d5bd' });
  const g = front(f.at(m - 4, .7), f.at(m + 4, .7));
  for (const u of [-.98, .98]) { pane(k, g, 4 + u - .82, 4 + u + .82, .1, 2.6, dark, { d: .03 }); pane(k, g, 4 + u - .62, 4 + u + .62, .45, 2.4, '#4e6468', { d: .05, finish: SURF.WINDOW }); }
  face(k, f, m, 8.75, .6, 6.2, .6, words('YOUNG MENS CHRISTIAN ASSOCIATION', '#6b5b42'), { px: 1024 });
  [...'YMCA'].forEach((ch, i) => face(k, f, f.L - 4.2, h - 4.6 - i * 2.35, .22, 1.9, 2.1, words(ch, '#f3efe4', 'Arial'), { px: 128, glow: .3 }));
  if (k.lod) return;
  const bay = f.L / Math.round(f.L / 3.15);
  for (let i = 0; i < f.L / bay; i++) {
    const s = (i + .5) * bay;
    if (Math.abs(s - m) < 5.4) continue;
    for (const y of i % 2 ? [5.2] : [5.2, 18.6]) {
      slab(k, f, s - .95, s + .95, 0, .62, y, y + .1, iron, { bottom: true });
      beam(k, xyz(f, s - .95, .6, y + .85), xyz(f, s + .95, .6, y + .85), .05, iron);
      for (let u = -.9; u <= .91; u += .3) pane(k, f, s + u - .014, s + u + .014, y, y + .85, iron, { d: .6 });
    }
  }
}

function jordan(k, r, h) {
  const buff = '#cdb98f', stone = '#d9cdb2', bay = 4.35;
  const tiers = [[0, 6, tone('#cfc3a8', SURF.ASHLAR, bay, 6, [.34, .5], { bars: [1, 2], recess: .5 })], [6, 14.2, tone(buff, SURF.BRICK, bay, 8.2, [.34, .5], { bars: [1, 2], recess: .4 })], [14.2, h, tone(buff, SURF.BRICK, bay, h - 14.2, [.34, .4], { recess: .4 })]];
  const F = dressed(k, r, tiers, h, { trim: stone, cornice: PROFILE.grand, street: f => f.L > 20, hood: .26 });
  k.sweep(r, 5.6, PROFILE.band, stone);
  if (k.lod === 2) return;
  for (const f of F) {
    if (f.L < 20) continue;
    for (const s of [.7, f.L - .7]) for (let y = 6.2; y < h - 1.8; y += .95) slab(k, f, s - .7, s + .7, 0, .13, y, y + .82, stone, { finish: SURF.ASHLAR });
    if (k.lod) continue;
    const n = Math.round(f.L / bay), b = f.L / n;
    for (let i = 0; i < n; i++) {
      const s = (i + .5) * b, y = 12.55;
      k.poly([xyz(f, s - 1.15, .3, y), xyz(f, s + 1.15, .3, y), xyz(f, s, .3, y + .62)], stone, 0, [f.n[0], 0, f.n[1]]);
      slab(k, f, s - 1.2, s + 1.2, 0, .34, y - .16, y, stone, { bottom: true });
      for (const u of [-.98, .98]) slab(k, f, s + u - .12, s + u + .12, 0, .18, 8.05, y - .16, stone);
    }
  }
  const f = F.find(f => toward(f, 41)), m = f.L / 2;
  rooftop(k, f, h, [[10, 14, 12, 6, 2.8], [30, 25, 16, 10, 2], [46, 12, 6, 5, 2.4], [22, 38, 6, 8, 3]]);
  face(k, f, m, 6.6, .17, 26, .62, words('NEW  ENGLAND  CONSERVATORY  OF  MUSIC', '#5f5138'), { px: 1024 });
  slab(k, f, m - 7.4, m + 7.4, 0, .5, .3, 6, stone, { finish: SURF.RUSTIC });
  steps(k, f, m, 13, .8);
  for (const u of [-4.4, 0, 4.4]) {
    pane(k, f, m + u - 1.05, m + u + 1.05, .8, 3.9, '#49331f', { d: .53 });
    for (const e of [-.5, .5]) pane(k, f, m + u + e - .38, m + u + e + .38, 1.2, 3, '#4e6468', { d: .55, finish: SURF.WINDOW });
    slab(k, f, m + u - 1.5, m + u + 1.5, .5, .95, 4.1, 4.4, stone, { bottom: true });
    archWindow(k, f, m + u, 7.6, 2.3, 5.2, { stone, ring: .3, depth: .3, finish: 0 });
  }
  for (const u of [-6.7, -2.2, 2.2, 6.7]) { k.cyl(...f.at(m + u, .75), .3, .26, .8, 5.7, stone, { seg: 12 }); k.cyl(...f.at(m + u, .42), .3, .26, 7.4, 13.6, stone, { seg: 12 }); }
}

function studentLife(k, r) {
  const f = front(r[0], r[1]), orange = '#b2653f', part = (a, b, d = 15.6) => tidy([f.at(a), f.at(b), f.at(b, -d), f.at(a, -d)]);
  k.prism(r, 0, 5.4, tone('#5a5955', SURF.CONCRETE, 3.2, 5.4, [.88, .78], { bars: [1, 0] }), '#8f918d');
  const tower = part(.4, 37);
  k.prism(tower, 5.4, 32, tone(orange, SURF.BRICK, 3.3, 3.32, [.5, .72], { bars: [1, 0], recess: .18 }), false);
  k.roof(tower, 32, { floor: roofing, wall: orange, finish: SURF.BRICK, height: 1 });
  sills(k, front(f.at(.4), f.at(37)), [5.4, 32, tone(orange, SURF.BRICK, 3.3, 3.32, [.5, .72])], '#d8d2c4', { hood: 0 });
  const glass = part(37, 42.5);
  k.prism(glass, 5.4, 32.8, { wall: '#aeb8b8', glass: '#5d7f8c', bay: 1.4, floor: 3.4, win: [.93, .9], recess: .05, bars: [0, 0], refl: .4 }, false);
  k.prism(part(36.2, 43.6, 16), 32.8, 33.3, { wall: '#c8cbc7', blank: true }, '#c8cbc7');
  const P = [], n = 14;
  for (let i = 0; i <= n; i++) { const t = i / n; P.push(f.at(42.5 + t * 19, .2 + 2.3 * Math.sin(t * Math.PI))); }
  const drum = tidy([...P, f.at(61.5, -15.4), f.at(42.5, -15.4)]);
  k.prism(drum, 5.4, 19.5, { wall: '#b9bdbc', blank: true }, '#a3a7a6');
  k.cap(drum, 5.4, '#8d908e', 0, true);
  if (k.lod < 2) {
    for (const g of fronts(drum)) { for (let s = 0; s < g.L; s += k.lod ? .75 : .34) pane(k, g, s, s + .13, 5.5, 19.5, '#dfe1de', { d: .1 }); }
    for (let y = 7.8; y < 19; y += 2.3) k.sweep(drum, y, [[0, 0], [.13, 0], [.13, .07], [0, .07]], '#8f9593');
  }
}

function plaza(k, r, h) {
  const brown = '#674534', floor = 2.86;
  k.prism(r, 0, 4.6, tone('#403630', SURF.CONCRETE, 4, 4.6, [.88, .76], { bars: [1, 0], recess: .5, glass: '#46565c' }), false);
  const F = dressed(k, r, [[4.6, h, tone(brown, SURF.BRICK, 3.1, floor, [.62, .52], { bars: [1, 0], recess: .16 })]], h, { trim: '#806150', cornice: null, hood: 0 });
  k.sweep(r, 4.6, [[0, -.7], [1.15, -.7], [1.15, -.1], [0, 0]], '#5b4438');
  if (k.lod < 2) for (const f of F) if (f.L > 20) for (const t of [.25, .75]) for (let y = 4.9; y < h - 3; y += floor) {
    const s = f.L * t; slab(k, f, s - 1.7, s + 1.7, 0, 1.25, y, y + .16, '#a79684', { bottom: true });
    pane(k, f, s - 1.7, s + 1.7, y + .16, y + 1.1, '#7b5e4d', { d: 1.24 });
    if (!k.lod) for (const e of [-1, 1]) slab(k, f, s + e * 1.66 - .04, s + e * 1.66 + .04, 0, 1.24, y + .16, y + 1.1, '#7b5e4d');
  }
  k.box(...[r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length], 11, 8, h, h + 4.2, brown, { rot: F[0].rot, finish: SURF.BRICK });
}

function lyra(k, r, h) {
  const skin = tone('#a3b0b4', 0, 1.55, 3.28, [.86, .88], { glass: '#5f7c89', bars: [0, 0], recess: .06, refl: .46, metal: .6 });
  k.prism(r, 0, 9.4, tone('#cfc8b8', SURF.ASHLAR, 3.7, 4.7, [.86, .84], { glass: '#53707c', bars: [1, 0], recess: .4 }), false);
  k.prism(r, 9.4, h, skin, false);
  k.roof(r, h, { floor: roofing, wall: '#b9c1c2', height: 1.6 });
  k.sweep(r, 9.4, PROFILE.cornice, '#cfc8b8');
  for (const f of fronts(r)) {
    k.fins(f.a, f.b, 9.4, h, { every: 6.4, w: .4, out: .3, colour: '#b4bfc2' });
    if (k.lod < 2) for (let y = 9.4 + 3.28 * 4; y < h; y += 3.28 * 4) slab(k, f, 0, f.L, 0, .22, y - .16, y + .16, '#b4bfc2');
  }
  k.prism(inset(r, 6), h, h + 6.5, { wall: '#aab4b6', glass: '#6f8892', bay: 1.6, floor: 6.5, win: [.5, .9], bars: [0, 0], recess: .1 }, '#8f9593');
}

function strip(k, r, h) {
  k.prism(r, 0, 4.5, tone(lime, SURF.ASHLAR, 5.25, 4.5, [.8, .72], { bars: [2, 0], recess: .4 }), false);
  k.prism(r, 4.5, h, tone(lime, SURF.ASHLAR, 5.25, h - 4.5, [.78, .7], { bars: [4, 2], recess: .35, glass: '#3a4a50' }), false);
  k.roof(r, h, { floor: '#b6b7b2', wall: lime, finish: SURF.ASHLAR, height: .9, coping: '#e1d9c6' });
  k.sweep(r, h, PROFILE.cornice, '#ded5c1'); k.sweep(r, 4.5, PROFILE.band, '#ded5c1');
  if (k.lod === 2) return;
  for (const f of fronts(r)) {
    const n = Math.round(f.L / 5.25), b = f.L / n;
    for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .35, Math.max(.35, i * b)); slab(k, f, s - .35, s + .35, 0, .24, 0, h - .7, '#d9d0bb', { finish: SURF.ASHLAR }); slab(k, f, s - .46, s + .46, 0, .34, h - 1.35, h - .72, '#e1d9c6'); }
  }
  plant(k, r, h, [[14, 9, 5, 3, 1.8], [33, 15, 6, 4, 2], [52, 10, 4, 3, 1.5], [70, 16, 6, 4, 2]]);
}

function corner(k, r) {
  const red = '#8f4430', eave = 12.6, top = 17.8, F = fronts(r);
  dressed(k, r, [[0, 4.3, tone('#6f3a2c', SURF.BRICK, 4.2, 4.3, [.72, .66])], [4.3, eave, tone(red, SURF.BRICK, 4.2, 4.15, [.66, .6], { bars: [2, 1] })]], eave, { trim: '#a2604a', roof: null, street: f => toward(f, 138, 60) || toward(f, 42, 30) });
  const up = inset(r, 4.4);
  k.loft(r, eave, up, top, slate, SURF.SLATE); k.cap(up, top, '#77787a');
  for (const f of F) if (f.L > 12 && !toward(f, 315, 30)) {
    const n = Math.round(f.L / 7.5);
    for (let i = 0; i < n; i++) {
      const s = (i + .5) * f.L / n, big = i % 2 === 0, w = big ? 3.6 : 1.9, y = big ? eave + 2.5 : eave + 2.1;
      slab(k, f, s - w / 2, s + w / 2, -2.6, .12, eave - .4, y, red, { finish: SURF.BRICK });
      pane(k, f, s - w * .3, s + w * .3, eave + .35, y - .3, '#3a4a50', { d: .15, finish: SURF.WINDOW });
      const a = xyz(f, s - w / 2 - .2, .2, y), b = xyz(f, s + w / 2 + .2, .2, y), c = xyz(f, s, .2, y + w * .62), d = xyz(f, s, -4, y + w * .62), e = xyz(f, s - w / 2 - .2, -4, y), g = xyz(f, s + w / 2 + .2, -4, y);
      k.poly([a, b, c], red, SURF.BRICK, [f.n[0], 0, f.n[1]]);
      k.poly([a, c, d, e], slate, SURF.SLATE, [-f.u[0], .8, -f.u[1]]); k.poly([b, c, d, g], slate, SURF.SLATE, [f.u[0], .8, f.u[1]]);
    }
  }
  const t = F.find(f => toward(f, 90, 24)), c = t.at(t.L / 2, -1.3);
  k.cyl(...c, 2.7, 2.7, 4.4, 15.4, red, { seg: 12, finish: SURF.BRICK, cap: false });
  k.cyl(...c, 3, 3, 15.4, 15.8, '#a2604a', { seg: 12 }); k.cyl(...c, 2.95, .03, 15.8, 22.4, slate, { seg: 12, finish: SURF.SLATE });
  k.cyl(...c, .05, .03, 22.3, 24, iron, { seg: 5 });
  if (k.lod < 2) for (const y of [5.6, 9.7, 13.1]) for (let i = -2; i <= 2; i++) {
    const a = Math.atan2(t.n[1], t.n[0]) + i * .55, n = [Math.cos(a), Math.sin(a)], p = [c[0] + n[0] * 2.74, c[1] + n[1] * 2.74], g = front([p[0] - n[1] * .5, p[1] + n[0] * .5], [p[0] + n[1] * .5, p[1] - n[0] * .5]);
    pane(k, g, 0, 1, y, y + 1.9, '#3a4a50', { d: .04, finish: SURF.WINDOW }); pane(k, g, -.1, 1.1, y - .16, y, '#a2604a', { d: .06 }); pane(k, g, 0, 1, y + .95, y + 1, '#d8d0c0', { d: .06 });
  }
}

function hemenway(k, r) {
  const brown = '#7d4c3b', stone = '#c3ad90', eave = 20.4, F = fronts(r);
  dressed(k, r, [[0, 4.4, tone('#3a3a37', SURF.PAINT, 3.6, 4.4, [.8, .7], { bars: [1, 0] })], [4.4, 7.8, tone(stone, SURF.ASHLAR, 3, 3.4, [.4, .56])], [7.8, eave, tone(brown, SURF.BRICK, 3, 3.15, [.42, .56])]], eave, { trim: stone, roof: null, cornice: PROFILE.cornice, street: f => f.L > 25 });
  const up = inset(r, 1.5);
  k.loft(r, eave, up, 24.6, '#5a5450', SURF.SLATE); k.cap(up, 24.6, roofing);
  k.sweep(r, 13.9, PROFILE.band, stone);
  if (k.lod < 2) for (const f of F) if (f.L > 25) {
    const n = Math.round(f.L / 6);
    bays(k, f, Array.from({ length: n }, (_, i) => (i + .5) * f.L / n).filter((s, i) => i % 2 === 0), 4.6, eave - .6, tone(brown, SURF.BRICK, 2, 3.15, [.5, .56]), stone, { w: 3.8, p: .9 });
    for (let i = 0; i < n; i++) {
      const s = (i + .5) * f.L / n, copper = '#7fa08d';
      slab(k, f, s - 1, s + 1, -1.7, .05, eave + .3, eave + 2.8, copper);
      pane(k, f, s - .62, s + .62, eave + .75, eave + 2.45, '#3a4a50', { d: .08, finish: SURF.WINDOW });
      archBand(k, f, s, eave + 2.8, 0, 1.08, -1.6, .12, copper, { seg: 8 });
    }
  }
  const a = F.find(f => toward(f, 282) && f.L > 40), b = F.find(f => toward(f, 191) && f.L > 20), c = a.at(a.L - 1.3, -1.3);
  k.cyl(...c, 3, 3, 4.4, eave + 2.8, brown, { seg: 14, finish: SURF.BRICK, cap: false });
  for (const y of [7.8, 13.9, eave]) k.cyl(...c, 3.2, 3.2, y - .2, y + .2, stone, { seg: 14 });
  k.dome(...c, 3.1, eave + 2.8, 2.6, '#7fa08d', { seg: 14 });
  if (!k.lod) for (let y = 5; y < eave; y += 3.15) for (let i = -2; i <= 2; i++) {
    const t = Math.atan2(a.n[1] + b.n[1], a.n[0] + b.n[0]) + i * .5, n = [Math.cos(t), Math.sin(t)], p = [c[0] + n[0] * 3.03, c[1] + n[1] * 3.03], g = front([p[0] - n[1] * .5, p[1] + n[0] * .5], [p[0] + n[1] * .5, p[1] - n[0] * .5]);
    slab(k, g, -.12, 1.12, -.2, .02, y - .12, y + 1.92, stone); pane(k, g, 0, 1, y, y + 1.8, '#3a4a50', { d: .03, finish: SURF.WINDOW }); slab(k, g, -.18, 1.18, -.2, .1, y - .15, y, stone, { bottom: true }); pane(k, g, 0, 1, y + .9, y + .95, '#cfc8ba', { d: .05 });
  }
}

function boylston(k, r, h) {
  const buff = '#b08e66', stone = '#cdb893', F = fronts(r), street = f => f.L > 3 && !toward(f, 150 + 15.945, 62);
  dressed(k, r, [[0, 4.4, tone(stone, SURF.RUSTIC, 2.9, 4.4, [.44, .54])], [4.4, h, tone(buff, SURF.BRICK, 2.9, (h - 4.4) / 5, [.44, .6])]], h, { trim: stone, cornice: PROFILE.grand, street });
  k.sweep(r, h - 3.3, PROFILE.band, stone);
  if (k.lod === 2) return;
  for (const f of F) if (f.L > 14 && street(f)) {
    const n = Math.max(1, Math.round(f.L / 13)), at = Array.from({ length: n }, (_, i) => (i + .5) * f.L / n);
    bays(k, f, at, 4.5, h - .6, tone(buff, SURF.BRICK, 2, (h - 4.4) / 5, [.5, .6]), stone, { w: 5, p: 1.2 });
    slab(k, f, at[0] - 1.6, at[0] + 1.6, 0, 1.5, 0, 3.7, stone, { finish: SURF.ASHLAR }); pane(k, f, at[0] - .8, at[0] + .8, .1, 2.7, '#3a2f26', { d: 1.52 }); pane(k, f, at[0] - .55, at[0] + .55, .6, 2.4, '#4e6468', { d: 1.54, finish: SURF.WINDOW });
  }
}
function fensHall(k, r, h) {
  const grey = '#b3a793';
  k.prism(r, 0, h, tone(grey, SURF.CONCRETE, 4.6, h / 4, [.84, .5], { bars: [2, 0], recess: .75, glass: '#2c363a' }), '#a8a79f');
  if (k.lod === 2) return;
  for (const f of fronts(r)) if (f.L > 20) {
    k.fins(f.a, f.b, 0, h + 1.1, { every: 4.6, w: .42, out: .8, colour: grey, finish: SURF.CONCRETE });
    for (let j = 1; j <= 4; j++) { const y = j * h / 4; k.poly([xyz(f, 0, .02, y + .1), xyz(f, f.L, .02, y + .1), xyz(f, f.L, .72, y - .62), xyz(f, 0, .72, y - .62)], grey, SURF.CONCRETE, [f.n[0], 1, f.n[1]]); k.poly([xyz(f, 0, .02, y - .62), xyz(f, f.L, .02, y - .62), xyz(f, f.L, .72, y - .62), xyz(f, 0, .72, y - .62)], '#8f8575', 0, [0, -1, 0]); }
  }
}

const southPark = [[-859.4, 474.4], [-858.3, 490.3], [-855.6, 490.1], [-854.6, 523.5], [-877.3, 521.3], [-894.8, 512.5], [-897.1, 482.1], [-880.1, 481], [-880.3, 472.7]];
const DEEP = 2.3;
function churchPark(k) {
  const grey = '#aba596', edge = '#bdb7a8', h = 38.9, base = 4.5, floor = (h - 7.4 - 1.2) / 10;
  const glassy = tone(edge, SURF.CONCRETE, 3.9, floor, [.86, .56], { bars: [2, 0], recess: .5, glass: '#33434a' });
  for (const raw of [RINGS.park.ring, southPark]) {
    const r = tidy(raw), F = fronts(r), low = inset(r, DEEP);
    k.prism(low, 0, base, tone('#4a4844', SURF.CONCRETE, 4, base, [.9, .78], { bars: [1, 0], glass: '#46565c' }), false);
    k.cap(r, base, '#8b867a', 0, true);
    k.prism(r, base, 7.4, tone(grey, SURF.CONCRETE, 7.8, 2.9, [.74, .4], { bars: [3, 0], recess: .4 }), false);
    k.prism(r, 7.4, h - 1.2, i => F[i].L > 9 && !toward(F[i], 340, 20) && !toward(F[i], 165, 20) ? glassy : { wall: grey, finish: SURF.CONCRETE, blank: true }, false);
    k.prism(r, h - 1.2, h, { wall: grey, finish: SURF.CONCRETE, blank: true }, false);
    k.roof(r, h, { floor: '#a5a59f', wall: grey, finish: SURF.CONCRETE, height: 1.1, coping: edge });
    if (k.lod === 2) continue;
    const top = F.reduce((a, b) => a.L > b.L ? a : b);
    rooftop(k, top, h, [[top.L * .2, 9, 11, 7, 4.6], [top.L * .5, 8, 7, 5, 3], [top.L * .8, 9, 12, 7, 4.6]]);
    for (const f of F) {
      if (f.L < 9) continue;
      const n = Math.max(1, Math.round(f.L / 7.8)), b = f.L / n;
      for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .45, Math.max(.45, i * b)); slab(k, f, s - .42, s + .42, -.9, .02, 0, base, grey, { finish: SURF.CONCRETE }); }
      if (toward(f, 340, 20) || toward(f, 165, 20)) continue;
      for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .3, Math.max(.3, i * b)); slab(k, f, s - .2, s + .2, 0, .62, 7.4, h, edge, { finish: SURF.CONCRETE }); }
      for (let j = 0; j <= 10; j++) slab(k, f, 0, f.L, 0, .5, 7.4 + j * floor - .16, 7.4 + j * floor + .16, edge, { finish: SURF.CONCRETE, bottom: true });
      if (!k.lod && !k.mobile) for (let i = 0; i < n; i += 2) for (let j = 0; j < 10; j++) {
        const y = 7.56 + j * floor; for (const u of [.45, .95]) beam(k, xyz(f, i * b + .25, .47, y + u), xyz(f, i * b + b / 2, .47, y + u), .045, '#4d4d49');
      }
    }
  }
}

function dining(k, r, h) {
  k.prism(r, 0, h, { wall: '#c3c9c8', glass: '#587480', bay: 1.7, floor: h / 3, win: [.94, .93], bars: [0, 1], recess: .06, refl: .4 }, false);
  k.roof(r, h, { floor: roofing, wall: '#c3c9c8', height: .9 });
  for (const y of [.5, h / 3, h * 2 / 3, h]) k.sweep(r, y, [[0, -.25], [.22, -.25], [.22, .2], [0, .2]], '#e0e3e0');
}
const garage = (wall, levels, ground = 0) => (k, r, h) => {
  const y = ground ? 4.4 : 0, rise = (h - 1.1 - y) / levels, solid = { finish: SURF.CONCRETE, bottom: true }, F = fronts(r), long = F.reduce((a, b) => a.L > b.L ? a : b);
  if (ground) k.prism(r, 0, y, tone('#3b3d3a', SURF.PAINT, 4.4, y, [.88, .78], { bars: [2, 0], glass: '#46565c' }), false);
  k.prism(inset(r, k.lod > 1 ? .3 : 3.2), y, h - 1.1, '#17191b', false);
  k.cap(r, h - 1.1, '#7f7f7c');
  for (let j = 0; j <= levels; j++) {
    const v = y + j * rise;
    if (j && k.lod < 2) k.cap(r, v - .3, '#6d6b66', 0, true);
    if (j < levels && k.lod < 2) k.cap(r, v + .04, '#5b5a57');
    for (const f of F) slab(k, f, 0, f.L, -.3, .12, Math.max(0, v - .4), v + (j < levels ? .75 : 1.1), wall, solid);
  }
  if (k.lod < 2) for (const f of F) { const n = Math.max(1, Math.round(f.L / 5.6)); for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .3, Math.max(.3, i * f.L / n)); slab(k, f, s - .3, s + .3, -.35, .16, y, h, wall, { finish: SURF.CONCRETE }); } }
  if (k.lod) return;
  const car = (c, v, i) => { if (!inside(c, r)) return; k.box(...c, 1.85, 4.3, v, v + .9, ['#d8d8d4', '#5a6470', '#8d3b35', '#2c3034'][i % 4], { rot: long.rot }); k.box(...c, 1.6, 2.2, v + .9, v + 1.45, '#20262a', { rot: long.rot }); };
  for (let i = 0; i < Math.floor(long.L / 4); i++) { if (i * 7 % 5) car(long.at(3 + i * 4, -13), h - 1.1, i); if (i * 3 % 4) car(long.at(3 + i * 4, -3), h - 1.1, i + 1); }
};
const cut = (f, s0, s1, d = 0) => [f.at(s0, d), f.at(s1, d)];
const edgeOf = (name, deg, least = 5, wide = 14) => fronts(tidy(RINGS[name].ring)).filter(f => toward(f, deg, wide) && f.L >= least).sort((a, b) => b.L - a.L);
const row = (home, f, list, { from = .3, to = f.L - .3, d = 0, ...o } = {}) => list.map(([name, col, ink, extra], i) => {
  const w = (to - from) / list.length; return shop(name, ...cut(f, from + i * w + .12, from + (i + 1) * w - .12, d), col, ink, { home, offset: .3, ...o, ...extra });
});
const N = 'northeastern', B = 'backbay', turn = 15.945;
const mass = fronts(tidy(RINGS.park.ring)).filter(f => toward(f, 70 + turn, 14) && f.L > 20);
const south = fronts(tidy(southPark)).filter(f => toward(f, 70 + turn, 20) && f.L > 14);
const shops = [
  ...row(N, edgeOf('strip', 132, 60)[0], [['Panera Bread', '#5c7038', '#f7f0d8'], ['Bank of America', '#f4f3ef', '#b3202f'], ["DUNKIN'", '#f6f1ea', '#d2562a'], ['Gong Cha', '#9b2334', '#fff6ea'], ['CONVENIENCE', '#22433a', '#f5edcf'], ['Playa Bowls', '#2f8f9b', '#ffffff'], ['FIVE GUYS', '#c02530', '#ffffff', { stripe: '#f6f3ec' }], ['The UPS Store', '#4c3322', '#f1b93d']], { from: .5, frame: '#343532' }),
  ...row(N, edgeOf('strip', 222, 20)[0], [['CAFE', '#2a3b46', '#f1e6cc'], ['BARBER', '#28292b', '#f4f0e6'], ['PHOTO', '#4a2f3b', '#f1e6cc'], ['TAILOR', '#2f4437', '#f1e6cc']], { from: .6, frame: '#343532' }),
  ...row(N, edgeOf('corner', 141, 20, 5)[0], [['CAFE', '#26479b', '#fff7e2'], ['MARKET', '#26479b', '#fff7e2'], ['WINES', '#5b2033', '#f3e5c2']], { frame: '#2e2a28' }),
  ...row(N, edgeOf('corner', 135, 12, 5)[0], [['MARKET', '#26479b', '#fff7e2'], ['MARKET', '#26479b', '#fff7e2']], { frame: '#2e2a28' }),
  ...row(N, edgeOf('corner', 42, 20)[0], [['BAKERY', '#7a3b28', '#fbeecb'], ['BOOKS', '#2f4437', '#f1e6cc'], ['CLEANERS', '#e8e4d8', '#2d4a78']], { frame: '#2e2a28', from: 1 }),
  ...edgeOf('h303', 151).slice(0, 2).flatMap((f, i) => row(N, f, [[['TAQUERIA', 'PIZZA'][i], ['#b8482a', '#22433a'][i], '#fff4d9']])),
  ...edgeOf('h311', 151).slice(0, 2).flatMap((f, i) => row(N, f, [[['Poke Station', 'BARBER'][i], ['#2d6f86', '#2b2b2d'][i], '#fff4d9']])),
  ...edgeOf('h315', 152).slice(0, 2).flatMap((f, i) => row(N, f, [[['GRILL', 'LAUNDRY'][i], ['#7a2c22', '#e6e2d6'][i], ['#fff4d9', '#2d4a78'][i]]])),
  ...row(N, edgeOf('h319', 152, 12)[0], [['DELI', '#2c5140', '#fff4d9'], ['NOODLES', '#8f2a26', '#fce3a4'], ['COPY CENTER', '#e9e5da', '#343c55']]),
  ...row(N, edgeOf('h327', 154, 12)[0], [['WINGS', '#c4581f', '#fff4d9'], ['MARGARITAS', '#3f7a52', '#fff2c4'], ['CAFE', '#4b3426', '#f3e2bd']]),
  ...row(B, mass[2] || mass[0], [['Saigon Fusion', '#7c2430', '#f6dfa6'], ['CLEANERS', '#e8e4d8', '#2d4a78'], ['United States Post Office', '#253e6d', '#ffffff']], { d: -DEEP, from: .8, awning: false }),
  ...row(B, mass[0], [['TRUE VALUE HARDWARE', '#a9252d', '#ffffff'], ['EYE CARE', '#ece8dd', '#275a6a'], ['Fern Florist', '#31573f', '#f3f0dc'], ['CVS pharmacy', '#b92129', '#fffaf5'], ['SALON', '#33333a', '#eadfc8'], ['TRAVEL', '#e8e4d8', '#7b3a26'], ['BAGELS', '#5e3c22', '#f7e2b0'], ['NAILS', '#7d3d58', '#fbeee4']], { d: -DEEP, from: .8 }),
  ...row(B, mass[1], [['Bank of America', '#f4f3ef', '#b3202f'], ['OPTICIAN', '#ece8dd', '#275a6a'], ['PRINT SHOP', '#29405a', '#f3eddc'], ['TEA HOUSE', '#4a5a38', '#f5eccf'], ['GIFTS', '#6a2f45', '#fbeee4'], ['SHOES', '#2e2c2b', '#eadfc8'], ['CAFE', '#4b3426', '#f3e2bd']], { d: -DEEP, from: .8 }),
  ...row(B, south[0], [['Santander', '#c8202c', '#ffffff'], ['Energize', '#3b7d4e', '#fdf6dc'], ['PHARMACY', '#e8e4d8', '#2a6a4c']], { d: -DEEP, from: .8 }),
  ...row(N, edgeOf('westGarage', 159, 40)[0], [['WHOLE FOODS MARKET', '#27563a', '#f3efdc']], { from: 14, to: 36, frame: '#27332c' }),
  ...row(N, edgeOf('westGarage', 159, 40)[0], [['PARKING', '#22508c', '#ffffff', { awning: false }]], { from: 38, to: 46, frame: '#333' }),
  ...row('fenway', edgeOf('hemenway', 191, 25)[0], [['MARKET', '#1e3a30', '#f1e3b8'], ['CAFE', '#4b3426', '#f3e2bd'], ['CLEANERS', '#e8e4d8', '#2d4a78']], { from: 4.6, frame: '#2b2b29' }),
  ...row(N, edgeOf('westPlaza', 43, 20)[0], [['Caffe Bene', '#4b2f22', '#f2dcae'], ['Ruby Nails', '#8c2743', '#fbeee4'], ['CLEANERS', '#e8e4d8', '#2d4a78'], ['MARKET', '#2c5140', '#fff4d9']], { from: .5 }),
  ...row(N, edgeOf('eastPlaza', 223, 20)[0], [['CLEANERS', '#e8e4d8', '#2d4a78'], ['FROZEN YOGURT', '#b32a45', '#fff4ef'], ['TANNING', '#c98a2c', '#2b2420'], ['MUSIC', '#26303f', '#efe3c4']], { from: .5 })
].map(h => ({ ...h, ghost: true }));

const gateAt = (x, z, rot) => k => {
  const stone = '#d5ccb8', b = (w, d, y0, y1, c = stone, o = {}) => k.box(x, z, w, d, y0, y1, c, { rot, finish: SURF.ASHLAR, ...o });
  b(4.4, 3.9, 0, .5); b(3.9, 3.4, .5, 2.2); b(4.1, 3.6, 2.2, 2.5); b(2.7, 2.3, 2.5, 7.3); b(3.3, 2.9, 7.3, 7.6); b(3.1, 2.7, 7.6, 8.15, '#7d9b89', { finish: SURF.COPPER }); b(3.9, 3.5, 8.15, 8.55);
  k.pyramid([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + Math.cos(rot) * i * 1.8 - Math.sin(rot) * j * 1.6, z + Math.sin(rot) * i * 1.8 + Math.cos(rot) * j * 1.6]), 8.55, 9.7, stone);
  if (k.lod === 2) return;
  for (const i of [-1, 1]) for (const j of [-1, 1]) k.cyl(x + Math.cos(rot) * i * 1.45 - Math.sin(rot) * j * 1.25, z + Math.sin(rot) * i * 1.45 + Math.cos(rot) * j * 1.25, .27, .23, 2.5, 7.3, stone, { seg: 12 });
  for (const j of [-1, 1]) {
    const c = [x - Math.sin(rot) * j * 2.1, z + Math.cos(rot) * j * 2.1];
    k.cyl(...c, .95, 1.05, .25, .95, stone, { seg: 14, cap: false }); k.cyl(...c, .92, .92, .74, .78, '#4f6e70', { seg: 14 });
    k.box(x - Math.sin(rot) * j * 1.76, z + Math.cos(rot) * j * 1.76, .5, .25, 1.35, 1.85, '#7d9b89', { rot, finish: SURF.COPPER });
  }
};

export const symphonyQuarter = [
  hero('Ell Hall', 'ell', 17.9, ell, { ghostObstacles: OBSTACLES.northeastern }),
  hero('Richards Hall', 'richards', 17.9, quadHall(60, 'RICHARDS HALL')),
  hero('Dodge Hall', 'dodge', 17.9, quadHall(240, 'DODGE HALL')),
  hero('Hayden Hall', 'hayden', 17.9, block({})),
  hero('Mugar Life Sciences Building', 'mugar', 17.9, block({})),
  hero('Hurtig Hall', 'hurtig', 21.7, block({ bay: 3.6, pier: 1.2 })),
  hero('Robinson Hall', 'robinson', 21.4, block({ bay: 3.6, pier: 1.2 })),
  hero('Cullinane Hall', 'cullinane', 12.2, block({})),
  hero('Blackman Auditorium', 'blackman', 9, block({ bay: 6, pier: 4, fascia: 2 })),
  hero('Curry Student Center', 'curry', 18.9, block({ base: 4.2, bay: 4.4, pier: 1.2 })),
  hero('Speare Hall', 'speare', 14.6, block({ blank: f => f.L < 16 }), { ghostObstacles: OBSTACLES.fenway }),
  hero('Stetson East', 'stetsonEast', 14.6, block({})),
  hero('Stetson West', 'stetsonWest', 14.6, block({})),
  hero('Cabot Center', 'cabot', 15.5, gym),
  hero('Barletta Natatorium', 'pool', 13, block({ base: 5.5, bay: 6, pier: 3.4, fascia: 2.4 })),
  hero('Marino Center', 'marino', 17.4, marino),
  hero('140 The Fenway', 'fenway140', 14.6, fensHall),
  hero('Huntington Avenue YMCA', 'ymca', 24.6, ymca),
  hero('Jordan Hall Building', 'jordan', 21.5, jordan),
  hero('Conservatory student residence', 'slpc', 33.3, studentLife),
  hero('Symphony Plaza East', 'eastPlaza', 44, plaza),
  hero('Symphony Plaza West', 'westPlaza', 50, plaza),
  hero('The Lyra', 'lyra', 115.1, lyra),
  hero('271 Huntington Avenue', 'strip', 9.6, strip),
  hero('Cohen Wing', 'cohen', 10.4, strip),
  hero('295 Huntington Avenue', 'corner', 24, corner),
  hero('303 Huntington Avenue', 'h303', 21.2, apartments('#8a4a38', '#cbb999')),
  hero('311 Huntington Avenue', 'h311', 21.1, apartments('#d3ccba', '#e6e0d0', { finish: SURF.ASHLAR })),
  hero('315 Huntington Avenue', 'h315', 21.2, apartments('#8f5a42', '#d2c6ae')),
  hero('319 Huntington Avenue', 'h319', 20.5, apartments('#d8d2c2', '#e9e4d6', { finish: SURF.ASHLAR })),
  hero('327 Huntington Avenue', 'h327', 20.5, apartments('#cfc6b2', '#e5ddca', { finish: SURF.ASHLAR })),
  hero('331 Huntington Avenue', 'h331', 20.5, apartments('#d5cebd', '#e9e4d6', { finish: SURF.ASHLAR })),
  hero('335 Huntington Avenue', 'h335', 20.5, apartments('#d0c8b6', '#e6dfcf', { finish: SURF.ASHLAR })),
  hero('337 Huntington Avenue', 'h337', 21, apartments('#946049', '#ddd0b6', { escape: false })),
  hero('Hotel Hemenway', 'hemenway', 27, hemenway),
  hero('Gainsborough Garage', 'gainsGarage', 12.2, garage('#b4ada0', 4)),
  hero('Westland Avenue Garage', 'westGarage', 15.1, garage('#a9856c', 3, 1)),
  hero('Haviland Street Garage', 'haviland', 13, garage('#b9b2a4', 4)),
  hero('Berklee dining wing', 'dining', 13, dining),
  hero('1140 Boylston Street', 'boylston1140', 21.5, boylston),
  { ...place('Church Park', RINGS.park.ring, 40, churchPark, 'backbay'), outline: [RINGS.park.ring, southPark], ghostObstacles: OBSTACLES.backbay },
  ...shops
];
