import { SURF, inset } from './kit.js';
import { front, xyz, slab, pane, beam, glazed } from './wall-parts.js';

const RING = [[-819.6, 43.2], [-856.6, 31.2], [-858.5, 1.6], [-823.9, -.9], [-823.5, 3.9]];
const SOUTH = front(RING[1], RING[0]), EAST = front(RING[0], RING[4]), WEST = front(RING[2], RING[1]), NORTH = front(RING[3], RING[2]);
const TOP = 32.1, LEAD = '#8d9395', LEAD2 = '#7b8081', SEAM = '#747a7c', TAN = '#b9a883', TRIM = '#cbbd9c', BLUE = '#3f6c96', FRAME = '#5f676b', STEEL = '#50565a';
const A = SURF.ASHLAR;

function lead(k, f, bays, { base = 8.6 } = {}) {
  k.wall(f.a, f.b, 0, TOP, { wall: LEAD, blank: true });
  for (const [c, w, n] of bays) {
    for (let i = 0; i < 5; i++) {
      const y = base + i * 3.45, step = w / n;
      for (let j = 0; j < n; j++) glazed(k, f, c - w / 2 + step * (j + .5), y, step - .26, 2.15, { frame: FRAME, glass: BLUE, refl: .5, bars: [1, 0], d: .05, share: .92 });
      if (k.lod < 2) slab(k, f, c - w / 2 - .1, c + w / 2 + .1, 0, .16, y - .12, y, SEAM, { metal: true, bottom: true });
    }
    if (w < 2) continue;
    for (const e of [-1, 1]) glazed(k, f, c + e * w * .26, 26.1, w * .4, 4.3, { frame: FRAME, glass: BLUE, refl: .5, bars: [1, 2], d: .05, share: .94 });
  }
  if (k.lod) return;
  for (let y = 1.2; y < TOP - .3; y += 1.15) slab(k, f, .02, f.L - .02, 0, .03, y, y + .035, SEAM);
}
function stone(k, f, n, inside, doorAt) {
  const step = (f.L - 1.6) / n;
  k.wall(f.a, f.b, 0, 28.4, { wall: TAN, finish: A, blank: true });
  k.wall(f.at(0, -.5), f.at(f.L, -.5), 28.4, TOP, { wall: LEAD, blank: true });
  for (let i = 0; i < n; i++) {
    const c = .8 + step * (i + .5);
    if (k.lod > 1) glazed(k, f, c, .3, step - .8, 4.4, { frame: '#2f3335', glass: '#6d6450', refl: .1, bars: [2, 1], d: .06, share: .96 });
    else {
      for (const y of [.02, 3.2, 4.72]) slab(k, f, c - step / 2 + .4, c + step / 2 - .4, .08, .2, y, y + (y < 1 ? .4 : .1), '#2f3335', { bottom: true });
      for (const e of [-.25, 0, .25]) slab(k, f, c + e * (step - .8) - .04, c + e * (step - .8) + .04, .08, .2, .02, 4.8, '#2f3335');
      if (i === doorAt) for (const e of [-.1, .1]) slab(k, f, c + e - .02, c + e + .02, .2, .27, .95, 1.65, '#c7a664');
    }
    for (let r = 0; r < 6; r++) { const y = 7.2 + r * 3.45; for (const e of [-1, 1]) glazed(k, f, c + e * (step - .9) * .25, y, (step - .9) * .46, 2.35, { frame: '#3c4448', glass: '#39556b', refl: .3, bars: [0, 1], d: .06 }); if (k.lod < 2) slab(k, f, c - step / 2 + .4, c + step / 2 - .4, 0, .1, y - .85, y - .05, '#a4946f', { finish: A, bottom: true }); }
  }
  if (k.lod > 1) return;
  k.sign(...xyz(f, f.L / 2, .1, 2.45), f.L - 1, 4.7, f.n, inside(n), { px: 2048, glow: .85 });
  for (let i = 0; i <= n; i++) { const s = Math.min(f.L - .45, Math.max(.45, .8 + step * i)); slab(k, f, s - .42, s + .42, 0, .34, 0, 28.2, TAN, { finish: A }); slab(k, f, s - .5, s + .5, 0, .42, 27.2, 28.2, TRIM, { finish: A, bottom: true }); }
  slab(k, f, 0, f.L, 0, .5, 5.3, 5.9, TRIM, { finish: A, bottom: true }); slab(k, f, -.1, f.L + .1, 0, .7, 28.2, 28.7, TRIM, { finish: A, bottom: true });
}
function brow(k, f, s0, s1) {
  const y0 = 28.9, out = 3.9, up = 2.3, N = [f.n[0] * -up, out, f.n[1] * -up];
  for (const [d, c, s] of [[.24, LEAD2, 1], [0, '#5d6366', -1]]) k.poly([xyz(f, s0, .2, y0 + d), xyz(f, s1, .2, y0 + d), xyz(f, s1, out, y0 + up + d), xyz(f, s0, out, y0 + up + d)], c, 0, N.map(v => v * s), true);
  slab(k, f, s0, s1, out - .06, out + .1, y0 + up - .16, y0 + up + .3, LEAD, { metal: true, bottom: true });
  const n = Math.round((s1 - s0) / 4.2);
  if (k.lod > 1) return;
  for (let i = 0; i <= n; i++) {
    const s = s0 + .15 + (s1 - s0 - .3) * i / n;
    beam(k, xyz(f, s, .2, y0 - .08), xyz(f, s, out, y0 + up - .08), .2, STEEL, { metal: true });
    beam(k, xyz(f, s, .3, 26.2), xyz(f, s, 2.9, y0 + up * .7 - .1), .15, STEEL, { metal: true });
    beam(k, xyz(f, s, .3, 26.2), xyz(f, s, 1.3, y0 + up * .28 - .1), .13, STEEL, { metal: true });
  }
}
const room = (ctx, w, h, ceiling, back, floor) => {
  const g = ctx.createLinearGradient(0, h * .16, 0, h * .78); g.addColorStop(0, back[0]); g.addColorStop(1, back[1]);
  ctx.fillStyle = ceiling; ctx.fillRect(0, 0, w, h * .17); ctx.fillStyle = g; ctx.fillRect(0, h * .16, w, h * .62); ctx.fillStyle = floor; ctx.fillRect(0, h * .77, w, h * .23);
  for (let i = 0; i < 28; i++) { const x = w * (i + .5) / 28; ctx.fillStyle = '#fff3d4'; ctx.fillRect(x - w / 130, h * .1, w / 65, h * .018); const l = ctx.createRadialGradient(x, h * .24, 0, x, h * .24, h * .2); l.addColorStop(0, 'rgba(255,226,170,.28)'); l.addColorStop(1, 'rgba(255,226,170,0)'); ctx.fillStyle = l; ctx.fillRect(x - h * .2, h * .16, h * .4, h * .3); }
};
const shop = n => (ctx, w, h) => {
  room(ctx, w, h, '#3d3833', ['#6b5d4b', '#4c4236'], '#372f27');
  const cols = ['#4f6485', '#8d4340', '#a98d45', '#46614a', '#23272f', '#94707c', '#a39c8e', '#63452f', '#2f5560'];
  ctx.fillStyle = '#2e2822'; for (const y of [.34, .5]) ctx.fillRect(0, h * y, w, h * .012);
  for (let i = 0; i < 190; i++) { ctx.fillStyle = cols[(i * 7 + (i >> 3)) % 9]; ctx.fillRect(w * i / 190, h * .355, w / 230, h * (.09 + .03 * (i * 5 % 4))); }
  for (let i = 0; i < 22; i++) {
    const x = w * (i + .12) / 22, r = w / 29, y = h * (.56 + .04 * (i % 2));
    ctx.fillStyle = '#1c1a18'; ctx.fillRect(x, y, r, h * .012); ctx.fillRect(x, y, w / 900, h * .34); ctx.fillRect(x + r, y, w / 900, h * .34);
    for (let j = 0; j < 14; j++) { ctx.fillStyle = cols[(i * 4 + (j >> 1) * 5 + j) % 9]; ctx.fillRect(x + r * (j + .1) / 14, y + h * .014, r / 17, h * (.18 + .035 * ((i + j) % 3))); }
  }
};
const station = n => (ctx, w, h) => {
  room(ctx, w, h, '#40413f', ['#7b7c72', '#595a52'], '#3b3a37');
  ctx.strokeStyle = 'rgba(40,42,38,.45)'; ctx.lineWidth = 1;
  for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.moveTo(w * i / 90, h * .17); ctx.lineTo(w * i / 90, h * .77); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(0, h * (.2 + i * .065)); ctx.lineTo(w, h * (.2 + i * .065)); ctx.stroke(); }
  ctx.fillStyle = '#1f5f3a'; ctx.fillRect(0, h * .3, w, h * .055);
  for (const c of [.07, .22, .68, .9]) { ctx.fillStyle = '#23282a'; ctx.fillRect(w * c - w * .028, h * .42, w * .056, h * .26); ctx.fillStyle = '#8fa6a0'; ctx.fillRect(w * c - w * .025, h * .435, w * .05, h * .23); }
  for (let i = 0; i < 9; i++) { const x = w * (.34 + i * .032); ctx.fillStyle = '#2b2e30'; ctx.fillRect(x, h * .62, w * .012, h * .26); ctx.fillStyle = '#b08d2f'; ctx.fillRect(x, h * .62, w * .012, h * .03); ctx.fillStyle = 'rgba(160,190,190,.45)'; ctx.fillRect(x + w * .012, h * .65, w * .02, h * .17); }
};
const label = (t, fg, bg) => (ctx, w, h) => { ctx.clearRect(0, 0, w, h); if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); } ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 ${h * .62}px Arial, sans-serif`; ctx.fillText(t, w / 2, h * .53, w * .92); };
const tee = (ctx, w, h) => { ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w / 2, h / 2, w * .49, 0, 7); ctx.fill(); ctx.strokeStyle = '#111'; ctx.lineWidth = w * .05; ctx.stroke(); ctx.fillStyle = '#111'; ctx.fillRect(w * .2, h * .25, w * .6, h * .16); ctx.fillRect(w * .42, h * .25, w * .16, h * .56); };

export const transitBuilding = [{
  name: '360 Newbury Street', home: 'backbay', outline: [RING], height: 34, wide: true, error: [.2, 1, 3.5],
  build(k) {
    const w = SOUTH.L, e = EAST.L;
    lead(k, SOUTH, [[3.4, 3.4, 2], [10.6, 6.4, 4], [18.8, 6.8, 4], [27, 6.6, 4], [34.6, 1.3, 1]]);
    lead(k, EAST, [[8.2, 6, 4], [15.8, 5.6, 4], [22.9, 5.2, 4], [29.6, 5, 4], [36, 3.6, 3]], { base: 11.2 - 2.6 });
    stone(k, WEST, 6, station, 2); stone(k, NORTH, 7, shop, 3);
    k.wall(RING[4], RING[3], 0, TOP, { wall: LEAD, blank: true });
    k.roof(RING, TOP, { floor: '#6c6f70', wall: LEAD, height: 1.1, thick: .35 });
    k.prism(inset(RING, 7), TOP, TOP + 3.4, { wall: '#8d8674', blank: true }, '#6a6b69');
    for (const [f, s] of [[SOUTH, w - 4.2], [EAST, 0]]) { const a = Math.max(.1, s), b = Math.min(f.L - .1, a + 4.1); k.wall(f.at(a, .06), f.at(b, .06), TOP - .2, TOP + 2.6, { wall: LEAD, blank: true }); k.wall(f.at(b, -.4), f.at(a, -.4), TOP - .2, TOP + 2.6, { wall: LEAD, blank: true }); slab(k, f, a, b, -.42, .1, TOP + 2.5, TOP + 2.66, SEAM, { metal: true }); }
    brow(k, WEST, -.2, WEST.L + .3); brow(k, NORTH, -.3, NORTH.L + .2);
    if (k.lod > 1) return;
    slab(k, WEST, 8.7, 22.3, .5, 3.4, 4.75, 5.05, STEEL, { metal: true, bottom: true });
    for (const s of [9.2, 15.5, 21.8]) beam(k, xyz(WEST, s, 3.2, 5.05), xyz(WEST, s, .4, 7), .07, STEEL, { metal: true });
    k.sign(...xyz(WEST, 16.6, 3.48, 4.9), 8.6, .52, WEST.n, label('HYNES CONVENTION CENTER', '#fff', '#2a7a4b'), { px: 1024, glow: .5 });
    k.sign(...xyz(WEST, 10.9, 3.5, 5.75), 1.25, 1.25, WEST.n, tee, { px: 256, glow: .6 });
    k.sign(...xyz(NORTH, 17.3, .62, 5.6), 7.4, 1.05, NORTH.n, label('T.J. MAXX', '#ffffff', '#b3202a'), { px: 512, glow: .6 });
    pane(k, SOUTH, 1, 30, .2, 3.4, '#6d7274', { d: .08, metal: true });
    if (!k.lod) for (let i = 0; i < 8; i++) slab(k, SOUTH, 1, 30, .08, .14, .4 + i * .38, .46 + i * .38, SEAM);
  },
}];
