import { SURF, rect } from './kit.js';
import { archWindow } from './theatres-parts.js';
import { front, xyz, pane, face, sideFace, slab, letters, stack, glass, awning, along, bollard } from './shop-parts.js';

const HOME = 'fenway', black = '#26262a', iron = '#1d1e20', brick = '#a05a45', band = '#8c2f2d', metal = '#a3a8aa', rib = '#868b8e', yellow = '#d8a71f', red = '#b8332c', blue = '#2166ad';
const CLUB = [[102.5, -389.1], [119.1, -389], [119, -360.7], [102.4, -360.8]];
const HALL = [[119.1, -390.5], [156.8, -390.4], [156.8, -360.8], [119, -360.7]], WING = [[156.8, -389.6], [166.7, -389.6], [166.7, -385], [173.3, -385], [173.2, -360.8], [156.8, -360.8]];
const B = front([102.4, -360.8], [119, -360.7]), H = front([119, -360.7], [156.8, -360.8]), W = front([156.8, -360.8], [173.2, -360.8]);

function club(k) {
  k.prism(CLUB, 0, 7.7, { wall: black, finish: SURF.BRICK, blank: true }, '#4b4c4e');
  slab(k, B, 0, B.L, -.45, .22, 7.3, 9, '#9d9484', { finish: SURF.ASHLAR }); slab(k, B, -.1, B.L + .1, -.55, .5, 9, 9.3, '#77806d', { bottom: true });
  k.poly([xyz(B, -.15, 1.95, 6.95), xyz(B, B.L + .15, 1.95, 6.95), xyz(B, B.L + .15, 0, 7.5), xyz(B, -.15, 0, 7.5)], '#8f9395', 0, [B.n[0] * .3, 1, B.n[1] * .3]);
  slab(k, B, -.1, B.L + .1, 0, 1.85, 3.85, 4.25, iron, { bottom: true });
  if (k.lod === 2) return;
  k.poly([xyz(B, -.15, 0, 7.4), xyz(B, B.L + .15, 0, 7.4), xyz(B, B.L + .15, 1.95, 6.88), xyz(B, -.15, 1.95, 6.88)], '#2b2a29', 0, [0, -1, 0]);
  slab(k, B, -.15, B.L + .15, 1.9, 1.98, 6.8, 6.98, '#a9adae');
  for (const s of [2.1, 5, 8, 11.2, 14.2]) archWindow(k, B, s, 4.3, 1.8, 2.35, { glass: '#312f2d', stone: '#8c734a', ring: .22, depth: .1, sill: false, bars: false, finish: 0 });
  for (const s of [.3, 3.6, 6.4, 9.7, 12.4, B.L - .3]) slab(k, B, s - .08, s + .08, 1.68, 1.84, [3.6, 9.7].includes(s) ? 4.2 : 0, 6.9, iron);
  for (const y of [4.45, 5.2]) slab(k, B, 0, B.L, 1.74, 1.79, y, y + .06, iron);
  if (!k.lod) for (let s = .15; s < B.L; s += .28) slab(k, B, s - .015, s + .015, 1.75, 1.78, 4.25, 5.2, iron);
  face(k, B, 3.3, 4.95, 1.98, 5, 1.75, (c, w, h) => {
    c.fillStyle = '#f3f1ee'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9a37e'; c.fillRect(w * .78, 0, w * .22, h);
    c.fillStyle = '#26262a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * .34}px "Arial Black", Arial, sans-serif`; c.fillText('LIVE MUSIC', w * .39, h * .5, w * .7); c.font = `900 ${h * .2}px Arial, sans-serif`; c.fillText('TONIGHT', w * .89, h * .5, w * .19);
  }, { glow: .75 });
  slab(k, B, .75, 5.85, 1.86, 1.96, 4.02, 5.88, iron);
  const word = 'HOUSE OF BLUES', w = .41;
  let s = 6.75;
  for (const q of word) {
    if (q === ' ') { s += .16; continue; }
    slab(k, B, s, s + w * .92, 1.86, 1.95, 4.15, 5.1, '#1a1a1b'); if (!k.lod) face(k, B, s + w * .46, 4.63, 1.97, w * .86, .8, letters(q, '#efece4', { font: '700 # Georgia, serif', stretch: 1 }), { px: 64, glow: .45 });
    s += w;
  }
  if (k.lod) face(k, B, 9.6, 4.63, 1.97, 5.6, .8, letters(word, '#efece4', { font: '700 # Georgia, serif' }), { px: 256, glow: .45 });
  slab(k, B, 13.2, B.L - .4, 1.86, 1.95, 4.05, 5.1, '#3a221a'); face(k, B, (12.8 + B.L) / 2, 4.58, 1.97, B.L - 13.8, .5, letters('FOUNDATION ROOM', '#e3b45c', { font: '700 # Georgia, serif' }), { px: 256, glow: .4 });
  glass(k, B, 1.7, 4.8, 1.05, 2.55, 4, 1, { frame: '#101112', pane: '#4b5a55' });
  face(k, B, 3.25, 2.8, .08, 3.1, .42, letters('THE NOOK', '#e9e7df', { back: '#22302b', size: .7, font: '700 # Arial, sans-serif' }), { px: 256, glow: .2 });
  pane(k, B, 6.7, 10.7, 0, 2.5, '#1f7fc4', { d: .05 });
  for (const q of [6.7, 7.68, 8.66, 8.76, 9.72, 10.7]) slab(k, B, q - .04, q + .04, 0, .1, 0, 2.5, '#c4ccd0');
  if (!k.lod) for (const q of [7.45, 7.95, 9.5, 10]) slab(k, B, q - .03, q + .03, .1, .17, .7, 1.9, '#d6dadc', { metal: true });
  slab(k, B, 6.6, 10.8, 0, .16, 2.5, 3.3, '#1b5f97'); face(k, B, 8.7, 2.9, .18, 3.9, .62, letters('MUSIC HALL', '#5b7dff', { edge: '#16245c', font: '700 # Georgia, serif' }), { px: 512, glow: .9 });
  pane(k, B, 12.9, 14.9, 0, 2.5, '#2d2733', { d: .05 }); slab(k, B, 13.88, 13.92, 0, .09, 0, 2.5, '#9b7a3e'); face(k, B, 13.9, 2.95, .08, 2.2, .5, letters('FOUNDATION ROOM', '#d9b066', { back: '#141315', font: '400 # Georgia, serif', size: .5 }), { px: 256, glow: .25 });
  if (k.lod) return;
  slab(k, B, 12.6, 15.4, 0, 1.6, 0, .06, '#8c3b34');
  for (const q of [6.2, 11.3]) { slab(k, B, q - .03, q + .03, .2, 1.4, .85, .91, iron); for (const d of [.25, 1.35]) slab(k, B, q - .03, q + .03, d - .03, d + .03, 0, .9, iron); }
  const lamps = [];
  for (let i = 0; i <= 28; i++) lamps.push([...xyz(B, .4 + i * (B.L - .8) / 28, 1.3, 6.55 - .22 * Math.abs(Math.sin(i * .78))), '#ffc266']);
  k.bulbs(lamps, .05, 2.2);
}
function hall(k) {
  k.prism(HALL, 0, 5, { wall: brick, finish: SURF.BRICK, blank: true }, false);
  const up = HALL.map(([x, z]) => [Math.min(156.4, Math.max(119.3, x)), Math.min(-361.1, Math.max(-390, z))]);
  k.prism(up, 5, 12.9, metal, { floor: '#46484a', wall: metal, height: .4, coping: '#c9cccd' });
  k.prism([[122, -386], [133, -386], [133, -369], [122, -369]], 12.9, 15.4, metal, '#4b4d4f');
  k.prism(WING, 0, 4.3, { wall: brick, finish: SURF.BRICK, blank: true }, false); k.prism(WING.map(([x, z]) => [x, Math.min(-363.6, z)]), 4.3, 8.6, metal, '#4b4d4f'); k.cap(WING, 4.31, '#77787a');
  slab(k, W, .2, W.L, 0, 1.7, 4.1, 4.5, '#8e9092', { bottom: true });
  const F = { ...H, at: (s, d = 0) => H.at(s, d - .4) };
  for (const [s, w, y0, y1, c] of [[.4, .7, 5, 12.9, yellow], [1.2, .35, 5, 12.9, red], [4.6, .55, 5, 12.9, yellow], [5.4, .7, 5, 8.6, red], [9.3, .8, 8.6, 12.9, yellow], [10.2, .4, 5, 10.6, red], [20.2, .5, 5, 12.9, yellow], [20.9, .6, 5, 7.4, red], [25.2, 4.2, 5, 11.6, blue], [33.6, .55, 5, 12.9, yellow], [37, .5, 5, 9.8, red]]) pane(k, F, s, s + w, y0, y1, c, { d: .06 });
  slab(k, H, 0, H.L, 0, .12, 4.9, 5.12, '#c4c7c6');
  for (const [a, y0, y1] of [[.35, 4, 14.2]]) {
    const s = 12.4; slab(k, H, s - .2, s + .2, a + .75, a + 2.25, y0, y1, '#1c3c80', { bottom: true });
    for (const y of [5.9, 10.4]) slab(k, H, s - .12, s + .12, 0, a + .75, y, y + .32, '#a7abad', { bottom: true });
    if (k.lod < 2) for (const g of [-1, 1]) sideFace(k, H, s + g * .215, (y0 + y1) / 2, a + 1.5, 1.44, y1 - y0 - .1, g, stack('HOUSE of BLUES', '#e8ebef', '#1f438c', { edge: '#122a5c' }), { px: 128, glow: .5 });
  }
  if (k.lod === 2) return;
  if (!k.lod) for (let y = 5.35; y < 12.8; y += .42) pane(k, F, 0, H.L - .6, y, y + .14, rib, { d: .03 });
  for (const y of [.9, 3.7]) slab(k, H, 0, H.L, 0, .04, y, y + .22, band);
  for (const [s, w] of [[16, 6.2], [28.4, 6.2]]) { k.poly([xyz(H, s, .1, 4.9), xyz(H, s + w, .1, 4.9), xyz(H, s + w, .1, 5.3), xyz(H, s + w / 2, .1, 6.4), xyz(H, s, .1, 5.3)], brick, SURF.BRICK, [H.n[0], 0, H.n[1]]); }
  pane(k, H, 6, 7.2, 0, 2.4, '#1f9a4f', { d: .06 }); slab(k, H, 5.9, 7.3, 0, .1, 2.4, 2.75, band);
  for (const [s, c] of [[1.6, '#5a2a63'], [3.6, '#2b2c30'], [8.6, '#2c6ea6'], [10.6, '#5e4327'], [17.4, '#33211d'], [20.4, '#23262c'], [30, '#1c3157']]) { pane(k, H, s, s + 1.2, 1.1, 3, c, { d: .07 }); if (!k.lod) { pane(k, H, s + .15, s + 1.05, 2.2, 2.75, '#d9cfa9', { d: .08 }); pane(k, H, s + .15, s + .8, 1.4, 1.55, '#d9cfa9', { d: .08 }); } }
  glass(k, W, .5, W.L - .3, 4.55, 5.5, 8, 1, { frame: '#b9bdbf', pane: '#7f949c', out: .05 });
  for (const [s, c] of [[1.2, '#1f6fae'], [5.4, '#1f6fae'], [9.8, '#26292d']]) pane(k, W, s, s + 2.2, 0, 2.6, c, { d: .06 });
  if (k.lod) return;
  for (let s = 2.2; s < H.L; s += 4.4) { slab(k, H, s - .02, s + .02, 0, .7, 4.35, 4.4, '#d5d6d3'); k.cyl(...H.at(s, .8), .3, .06, 3.95, 4.3, '#dfe0dc', { seg: 9 }); }
}

const cream = '#dcc5a1', slate = '#475250', green = '#2c4a3b', gold = '#d8b36b', CASK = [[-59, -359.9], [-19.2, -360.6], [-19.5, -394.7], [-43.2, -394.4], [-63.8, -368.8], [-64.2, -365], [-64, -363.1], [-62.9, -361.5], [-60.9, -360.1]];
const line = along([[-43.2, -394.4], [-63.8, -368.8], [-64.2, -365], [-64, -363.1], [-62.9, -361.5], [-60.9, -360.1], [-59, -359.9], [-19.2, -360.6]]);
const turn = 32.9, end = turn + 12;
function cask(k) {
  k.prism(CASK, 0, 5.2, { wall: cream, finish: 0, blank: true }, '#5d5d5b');
  const cuts = [];
  for (let i = 0; i < 9; i++) cuts.push(i * turn / 9);
  for (let i = 0; i < 5; i++) cuts.push(turn + i * 12 / 5);
  for (let i = 0; i <= 10; i++) cuts.push(end + i * (line.L - end) / 10);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const f = line.chord(cuts[i], cuts[i + 1]), corner = cuts[i] >= turn - .1 && cuts[i] < end - .1, L = f.L;
    slab(k, f, -.02, L + .02, -.3, .22, 5, 5.85, cream); slab(k, f, -.06, L + .06, -.3, .5, 4.72, 5.05, slate, { bottom: true }); slab(k, f, -.04, L + .04, -.35, .3, 5.85, 6, slate);
    if (k.lod === 2) continue;
    slab(k, f, -.24, .24, 0, .34, 0, 4.72, slate);
    slab(k, f, -.2, .2, .34, .36, .9, 4, cream);
    if (!corner || i % 2) slab(k, f, -.3, .3, -.4, .38, 5.05, 6.45, slate);
    if (corner) { glass(k, f, .45, L - .45, .5, 3.4, 3, 2, { frame: '#1f2324', pane: '#33393a' }); if (i !== 11) for (const y of [.95, 1.2, 1.45]) slab(k, f, .24, L - .24, .3, .33, y, y + .04, '#1f2324'); }
    else { slab(k, f, .24, L - .24, 0, .1, 0, 1, '#8c5846', { finish: SURF.BRICK }); glass(k, f, .4, L - .4, 1, 3.5, 4, 2, { frame: '#1f2324', pane: '#39403f' }); }
    awning(k, f, .3, L - .3, 3.1, 4.2, 1.05, green, { stripe: gold, valance: .2 });
    if (!k.lod) { slab(k, f, -.12, .12, .36, .55, 2.75, 3.4, '#e5b549'); slab(k, f, -.15, .15, .34, .58, 3.4, 3.47, slate); }
  }
  const door = line.chord(cuts[11], cuts[12]);
  for (let i = 0; i < 3; i++) slab(k, door, -.6 + i * .15, door.L + .6 - i * .15, 0, 1.5 - i * .38, i * .16, .16 + i * .16, '#8b6a58', { finish: SURF.BRICK });
  const lens = front(line.at(cuts[10] + .4, .25), line.at(cuts[13] - .4, .25)), up = (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#e2b021'; c.fillRect(w * .03, h * .3, w * .94, h * .44);
    c.save(); c.translate(w / 2, h * .53); c.rotate(-.03); c.font = `italic 700 ${h * .62}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = Math.min(1, w * .95 / c.measureText("Cask 'n Flagon").width); c.scale(m, 1);
    c.lineJoin = 'round'; c.lineWidth = h * .1; c.strokeStyle = '#efe6da'; c.strokeText("Cask 'n Flagon", 0, 0); c.fillStyle = '#b3322c'; c.fillText("Cask 'n Flagon", 0, 0); c.restore();
    c.fillStyle = '#b3322c'; c.beginPath(); c.moveTo(w * .1, h * .9); c.quadraticCurveTo(w * .5, h * .74, w * .92, h * .8); c.quadraticCurveTo(w * .5, h * .82, w * .16, h * .97); c.fill();
  };
  if (k.lod < 2) { face(k, lens, lens.L / 2, 6.05, 1, 7.4, 2, up, { px: 1024, glow: .45 }); for (const s of [1.6, lens.L - 1.6]) slab(k, lens, s - .05, s + .05, -.6, .95, 5.6, 5.7, iron); }
  const P = front([-48.4, -388], [-58.6, -375.4]);
  k.poly([xyz(P, 1, -1.2, 7.6), xyz(P, 14.6, -1.2, 7.6), xyz(P, 14.6, -1.2, 12), xyz(P, 1, -1.2, 12)], '#c9cbc9', 0, [P.n[0], 0, P.n[1]]);
  k.poly([xyz(P, 1, -1.4, 7.6), xyz(P, 14.6, -1.4, 7.6), xyz(P, 14.6, -1.4, 12), xyz(P, 1, -1.4, 12)], '#55534f', 0, [-P.n[0], 0, -P.n[1]]);
  for (const s of [2, 5.8, 9.8, 13.6]) for (const d of [-1.5, -3.4]) slab(k, P, s - .08, s + .08, d - .08, d + .08, 5.2, d < -2 ? 9 : 12, '#5b4a3f');
  if (k.lod === 2) return;
  face(k, P, 7.8, 9.8, -1.15, 13.4, 4.2, letters('THIS SPACE FOR RENT', '#26334d', { back: '#e9e6dd', size: .34, font: '700 # Arial, sans-serif' }), { px: 512, glow: .3 });
  slab(k, P, .8, 14.8, -1.9, -.4, 7.3, 7.4, '#6b5a4c', { bottom: true });
  if (k.lod) return;
  for (let s = turn - 5; s < end + 3; s += 2.3) bollard(k, ...line.at(s, 3.1));
}
const box = (name, outline, height, build, extra = {}) => ({ name, home: HOME, outline, height, wide: true, ghost: true, error: [.12, .7, 3], build, ...extra });
export const lansdowne = [
  box('House of Blues', [CLUB, HALL, WING], 15.5, k => { club(k); hall(k); }),
  box("Cask 'n Flagon", [CASK], 12, cask)
];
