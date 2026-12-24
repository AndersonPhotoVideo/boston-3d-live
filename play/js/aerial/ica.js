import { SURF, tidy, beam } from './kit.js';
import { glowMat, panel } from './seaport-glow.js';

// The Institute of Contemporary Art, Fan Pier (Diller Scofidio + Renfro, 2006). A 53 x 42 m glass-and-translucent box, four storeys of
// galleries, whose northern 21 m cantilevers out over the Harborwalk. Beneath it stand the grandstand of wooden steps, the wood-clad
// theatre and the glass lobby; the glass "mediatheque" wedge hangs from the soffit above the steps and looks at the harbour.
// Plan: the box corners are the roof of the City of Boston 3D model (BOS-69K2W-XW6WZ-JJGRN) and the MassGIS 2025 aerial
// (_tools/topdown.py seaport 205 -318 150): 53 m along bearing 30 degrees (NNE), 42 m across, centre (208, -320). The map's own footprint
// (OpenStreetMap way 117888922, 44 x 40 m) is only the roof of the enclosed part and was 6 m short on the water side.
// Heights above the Harborwalk deck, measured on the straight-on photographs (_review/seaport/refs/ica) and checked against the city model's
// 21 m roof: soffit 12.0, grey slab edge to 13.4, frosted box to 21.5, saw-tooth roof lights to 22.6, glazed plant screen to 24.2 (photo ICA_36339_, 21 px a metre).
const C = [208, -320], A = [.5, -.866], B = [.866, .5];            // s runs north-north-east, t runs east-south-east
const at = (s, t) => [C[0] + A[0] * s + B[0] * t, C[1] + A[1] * s + B[1] * t];
const P = (s, t, y) => { const [x, z] = at(s, t); return [x, y, z]; };
const G = .15;                                                         // pavement level in world.js
const S0 = 26.5, T0 = 21;                                              // half length and half width of the box
const SOFFIT = 12, FASCIA = 13.4, TOP = 21.5, TEETH = 22.6, PLANT = 24.2;
const BLOCK = [at(-24.5, -19), at(-24.5, 19), at(5.5, 19), at(5.5, -19)];              // the enclosed ground floors
const STEPS = [at(5.5, -17), at(21.5, -17), at(21.5, 8), at(5.5, 8)];                   // the grandstand
const WOOD = [at(5.5, 8), at(11.5, 8), at(11.5, 19), at(5.5, 19)];                      // the wood-clad theatre volume
const OUT = [BLOCK, STEPS, WOOD];

const colour = { frost: '#9bbaa7', fascia: '#767b7d', soffit: '#6c5036', wood: '#8d6a47', steel: '#6b7072', roof: '#8a8c8a', deck: '#8e8070', screen: '#85796a' };
const curtain = { wall: '#43514f', glass: '#1b3a3b', refl: .42, bay: 2.4, floor: 3.75, win: [.93, .92], recess: .16, bars: [1, 1] };

// A wall between two points of the plan whose outward normal is given: the kit wants a to b running left to right seen from outside.
function wallOut(k, nrm, p, q, y0, y1, spec) {
  const d = [nrm[1], -nrm[0]], sign = (q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1];
  sign < 0 ? k.wall(q, p, y0, y1, spec) : k.wall(p, q, y0, y1, spec);
}
const NORTH = A, SOUTH = [-A[0], -A[1]], EAST = B, WEST = [-B[0], -B[1]];

// Translucent ribbed glass of the box: a strip of vertical ribs and one horizontal joint, lit from inside at night.
let ribs = null;
function frostTexture(T) {
  if (ribs) return ribs;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
  const g = cv.getContext('2d');
  g.fillStyle = '#93bba3'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#86b098' : '#a3c9b0'; g.fillRect(i * 16, 0, 9, 256); g.fillStyle = '#7d9c8b'; g.fillRect(i * 16 + 9, 0, 1.5, 256); }
  g.fillStyle = '#5f7d6e'; g.fillRect(0, 126, 256, 5);
  ribs = new T.CanvasTexture(cv);
  ribs.colorSpace = T.SRGBColorSpace; ribs.wrapS = ribs.wrapT = T.RepeatWrapping; ribs.anisotropy = 8;
  return ribs;
}
// One face of ribbed glass from p to q (plan points), y0 to y1, with the texture running one rib per 0.375 m.
function frostFace(k, nrm, p, q, y0, y1) {
  if (k.lod > 1) return k.wall(...(((q[0] - p[0]) * nrm[1] - (q[1] - p[1]) * nrm[0]) < 0 ? [q, p] : [p, q]), y0, y1, colour.frost);
  const T = k.T, w = Math.hypot(q[0] - p[0], q[1] - p[1]), h = y1 - y0, cx = (p[0] + q[0]) / 2, cz = (p[1] + q[1]) / 2;
  const t = frostTexture(T).clone(); t.needsUpdate = true; t.repeat.set(w / 6, h / 8); t.offset.set(0, 0);
  const m = new T.Mesh(new T.PlaneGeometry(w, h), glowMat(T, 'ica-frost-' + Math.round(w) + 'x' + Math.round(h), { color: '#ffffff', map: t, emissive: '#fff1d2', day: 0, night: 1.15, roughness: .55 }));
  m.position.set(cx + nrm[0] * .06, (y0 + y1) / 2 + G, cz + nrm[1] * .06); m.rotation.y = Math.atan2(nrm[0], nrm[1]);
  k.extras.push(m);
}

// clear glass over the galleries: dark teal panes in aluminium mullions by day, warm lit panes at night
let galleryTex = null, galleryLit = null;
function galleryMat(T) {
  if (!galleryTex) {
    const mk = (pane, frame) => {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
      const g = cv.getContext('2d'); g.fillStyle = frame; g.fillRect(0, 0, 512, 128);
      for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { g.fillStyle = pane; g.fillRect(i * 42.67 + 2, j * 64 + 2, 38.7, 60); }
      const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    };
    galleryTex = mk('#243f45', '#7c8588'); galleryLit = mk('#fff0d2', '#000000');
  }
  return glowMat(T, 'ica-gallery', { color: '#ffffff', map: galleryTex, emissiveMap: galleryLit, emissive: '#ffffff', day: 0, night: .9, roughness: .15, metalness: .4 });
}

export const ica = [{
  name: 'Institute of Contemporary Art', home: 'seaport', wide: true, anchor: C, height: 25.5, outline: OUT, error: [.2, 1, 3.5],
  build(k) {
    const lod = k.lod, T = k.T, box = [at(-S0, -T0), at(-S0, T0), at(S0, T0), at(S0, -T0)];
    // ---- the Harborwalk deck under and around the building ----
    k.poly([P(-28, -23, .03), P(-28, 23, .03), P(27, 23, .03), P(27, -23, .03)], colour.deck, 0, [0, 1, 0]);

    // ---- ground floors: glass walls from the deck to the soffit ----
    wallOut(k, WEST, at(-24.5, -19), at(5.5, -19), 0, SOFFIT, lod > 1 ? '#3b4a49' : curtain);
    wallOut(k, SOUTH, at(-24.5, -19), at(-24.5, 19), 0, SOFFIT, lod > 1 ? '#3b4a49' : curtain);
    wallOut(k, EAST, at(-24.5, 19), at(5.5, 19), 0, SOFFIT, lod > 1 ? '#3b4a49' : curtain);
    wallOut(k, NORTH, at(5.5, -19), at(5.5, 8), 0, SOFFIT, lod > 1 ? '#3b4a49' : curtain);
    // wood-clad theatre: glazed lobby below, a slatted wood drum above, its roof flush with the soffit gap
    wallOut(k, NORTH, at(11.5, 8), at(11.5, 19), 0, 4.5, lod > 1 ? '#3b4a49' : curtain);
    wallOut(k, WEST, at(5.5, 8), at(11.5, 8), 0, 4.5, lod > 1 ? '#3b4a49' : curtain);
    k.prism([at(5.5, 8), at(5.5, 19), at(11.5, 19), at(11.5, 8)], 4.5, 8.4, colour.wood, false);
    k.cap([at(5.5, 8), at(5.5, 19), at(11.5, 19), at(11.5, 8)], 8.4, '#6e5a44');
    if (lod < 2) for (let y = 4.9; y < 8.3; y += .55) k.sweep([at(11.55, 19), at(11.55, 8)], y, [[0, -.05], [.06, 0], [0, .05]], '#7c5c3e', { closed: false });

    // ---- the box ----
    // slab edge all round (steel and zinc), the box of ribbed glass above it, a clear glass gallery on the harbour end
    k.prism(box, SOFFIT, FASCIA, colour.fascia, false);
    // the wood soffit glows at night (shared material, js/night.js)
    k.extras.push(panel(T, box.map(p => [p[0], SOFFIT + G - .02, p[1]]), glowMat(T, 'ica-soffit', { color: colour.soffit, emissive: '#ffb468', day: 0, night: 1.5, roughness: .8 })));
    frostFace(k, WEST, at(-S0 + .15, -T0 + .15), at(S0 - .15, -T0 + .15), FASCIA, TOP);
    frostFace(k, EAST, at(-S0 + .15, T0 - .15), at(S0 - .15, T0 - .15), FASCIA, TOP);
    frostFace(k, SOUTH, at(-S0 + .15, -T0 + .15), at(-S0 + .15, T0 - .15), FASCIA, TOP);
    // the harbour end is clear glass over lit galleries: one panel whose panes glow warm at night
    {
      const q = [P(S0 - .15, -T0 + .15, FASCIA), P(S0 - .15, T0 - .15, FASCIA), P(S0 - .15, T0 - .15, TOP), P(S0 - .15, -T0 + .15, TOP)].map(p => [p[0], p[1] + G, p[2]]);
      k.extras.push(panel(T, q, galleryMat(T), { uv: [0, 0, 1, 0, 1, 1, 0, 1] }));
    }
    if (lod < 2) {
      const sp = at(-21.3, -T0 - .15);
      k.sign(sp[0], 16.1, sp[1], 7.4, 3.6, WEST, (c, w, h) => {
        c.fillStyle = '#16181a';
        c.font = `900 ${Math.round(h * .98)}px Arial Black, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('ICA', w / 2, h * .54);
        c.globalCompositeOperation = 'destination-out';
        for (let x = 0; x < w; x += 9) c.fillRect(x, 0, 2.2, h);
      }, { glow: .1, px: 1024 });
    }
    // solid core so no light leaks through the panels
    k.box(...at(0, 0), 2 * S0 - .8, 2 * T0 - .8, FASCIA, TOP - .05, colour.frost, { rot: Math.atan2(A[1], A[0]) });
    k.roof(box.map((_, i, a) => a[i]), TOP, { floor: colour.roof, wall: colour.fascia, height: .3, thick: .2 });

    // ---- roof: saw-tooth lights in two arrays either side of the plant screen ----
    const rot = Math.atan2(A[1], A[0]);
    if (lod < 2) {
      for (const sd of [-1, 1]) for (let i = 0; i < 13; i++) {
        const s0 = -25 + i * 3.85, s1 = s0 + 3.4, t0 = sd * 4.5, t1 = sd * 19.8;
        k.poly([P(s0, t0, TOP), P(s0, t1, TOP), P(s0, t1, TEETH), P(s0, t0, TEETH)], '#b9bdb8', 0, [-A[0], 0, -A[1]]);
        k.poly([P(s0, t0, TEETH), P(s0, t1, TEETH), P(s1, t1, TOP), P(s1, t0, TOP)], '#c9ccc7', 0, [A[0] * .6, 1, A[1] * .6]);
        if (lod < 1) for (const t of [t0, t1]) k.poly([P(s0, t, TOP), P(s1, t, TOP), P(s0, t, TEETH)], '#aeb2ad', 0, [B[0] * Math.sign(t), 0, B[1] * Math.sign(t)]);
      }
    } else k.box(...at(0, 0), 49, 36, TOP, TOP + .7, '#bfc2bd', { rot });
    // plant screen down the middle of the roof
    k.box(...at(.35, 0), 42, 8, TOP, PLANT, '#5f686c', { rot });

    // ---- the mediatheque wedge hanging from the soffit above the steps, glass on the harbour face ----
    const wq = [P(16.5, -1, SOFFIT), P(16.5, 11, SOFFIT), P(15.3, 11, SOFFIT - 3), P(15.3, -1, SOFFIT - 3)];       // window face, leaning in at the foot
    const back = [P(7.5, -1, SOFFIT), P(7.5, 11, SOFFIT), P(15.3, 11, SOFFIT - 3), P(15.3, -1, SOFFIT - 3)];       // the raked underside
    k.poly(back, '#6f7679', 0, [-A[0] * .4, -1, -A[1] * .4], true);
    for (const t of [-1, 11]) k.poly([P(7.5, t, SOFFIT), P(16.5, t, SOFFIT), P(15.3, t, SOFFIT - 3)], '#80878a', 0, [B[0] * Math.sign(t - 5), 0, B[1] * Math.sign(t - 5)], true);
    k.extras.push(panel(T, wq.map(p => [p[0], p[1] + G, p[2]]), glowMat(T, 'ica-wedge', { color: '#243845', emissive: '#ffe2b0', day: 0, night: 1.1, roughness: .12, metalness: .5 })));

    // ---- grandstand: fourteen wooden steps from the deck up to the second-level terrace, between two steel stairs ----
    const n = 14, rise = 4.5 / n, run = 16 / n;
    if (lod < 1) for (let i = 0; i < n; i++) {
      const sa = 21.5 - (i + 1) * run, sb = 21.5 - i * run;
      k.box(...at((sa + sb) / 2, -4.5), run, 25, 0, (i + 1) * rise, i % 2 ? '#8a6847' : '#96724f', { rot });
    } else {
      const top = [P(5.5, -17, 4.5), P(5.5, 8, 4.5), P(21.5, 8, 0), P(21.5, -17, 0)];
      k.poly(top, '#8d6a47', 0, [A[0] * .3, 1, A[1] * .3]);
      for (const t of [-17, 8]) k.poly([P(5.5, t, 0), P(21.5, t, 0), P(5.5, t, 4.5)], '#76593d', 0, [B[0] * Math.sign(t + 4.5), 0, B[1] * Math.sign(t + 4.5)]);
    }
    // ---- outside steel stairs up the west face to the terrace and on to the upper entrance ----
    const stair = (s0, y0, s1, y1, t, wd) => {
      const a = [P(s0, t - wd / 2, y0), P(s0, t + wd / 2, y0), P(s1, t + wd / 2, y1), P(s1, t - wd / 2, y1)];
      k.poly(a.map(p => [p[0], p[1] + .12, p[2]]), '#5f6466', 0, [0, 1, 0], true);
      for (const sd of [-1, 1]) {
        const e = [P(s0, t + sd * wd / 2, y0 - .35), P(s1, t + sd * wd / 2, y1 - .35), P(s1, t + sd * wd / 2, y1 + .12), P(s0, t + sd * wd / 2, y0 + .12)];
        k.poly(e, colour.steel, 0, [B[0] * sd, 0, B[1] * sd], true);
        if (lod < 1) {
          beam(k, P(s0, t + sd * wd / 2, y0 + 1.05), P(s1, t + sd * wd / 2, y1 + 1.05), .06, '#c5cacb', { metal: true });
          const cnt = Math.round(Math.hypot(s1 - s0, y1 - y0) / 1.6);
          for (let j = 0; j <= cnt; j++) { const f = j / cnt; beam(k, P(s0 + (s1 - s0) * f, t + sd * wd / 2, y0 + (y1 - y0) * f), P(s0 + (s1 - s0) * f, t + sd * wd / 2, y0 + (y1 - y0) * f + 1.05), .05, '#c5cacb', { metal: true }); }
        }
      }
    };
    const tw = -22.2;
    stair(18, 0, 7, 4.5, tw, 1.8);
    k.poly([P(7, tw - 1.2, 4.5), P(7, -19, 4.5), P(-11, -19, 4.5), P(-11, tw - 1.2, 4.5)].map(p => [p[0], p[1] + .12, p[2]]), '#686d6f', 0, [0, 1, 0], true);
    k.poly([P(7, tw - 1.2, 4.2), P(-11, tw - 1.2, 4.2), P(-11, tw - 1.2, 4.62), P(7, tw - 1.2, 4.62)], colour.steel, 0, [-B[0], 0, -B[1]], true);
    if (lod < 1) beam(k, P(7, tw - 1.2, 5.6), P(-11, tw - 1.2, 5.6), .06, '#c5cacb', { metal: true });
    stair(-11, 4.5, -25.5, 9.2, tw, 1.8);
    // round columns holding the terrace
    if (lod < 2) for (const s of [4, -8]) k.cyl(...at(s, tw), .3, .3, 0, 4.4, '#dfe0de', { seg: 12 });
  },
}];
