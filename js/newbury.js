// Newbury Street at walking height: paved forecourts, shopfronts with signs, awnings and lit interiors,
// raised stoops, planters and cafe patios. Called from buildings.js for facades whose road is 'Newbury Street' only.
//   createNewbury(THREE, helpers) -> { materials, newBuffers(), planModule, shopOps, storefront, flat, fasciaAndAwnings,
//                                      forecourt, burn, dispose }
// The geometry helpers (poly, box, W ...) are closures of createBuildings, so they come in as `h`.
import { SURF, SURF_U } from './surfaces.js';

const SIGN_NAMES = ['MAISON LAURENT', 'Newbury Books', 'THE GALLERY', 'Cafe Berkeley', 'ATELIER NOIR', 'Fine Jewelers', 'Back Bay Optical',
  'SOLEIL', 'Boutique Sofia', 'Antiques & Estates', 'THE TEA ROOM', 'Garden Flowers', 'HERITAGE', 'Salon & Spa', 'Chocolatier',
  'Copley Home', 'LUMIERE', 'Bistro 1884', 'Cashmere & Co.', 'THE SHOE STUDIO', 'Art & Frame', 'PATISSERIE', 'Vintage Eyewear',
  'Le Petit Bakery', 'FASHION HOUSE', 'Perfumery', 'MODERN LIVING', 'The Wine Shop'];
const BLADE_NAMES = ['BOOKS', 'CAFE', 'TEA', 'SALON', 'GALLERY', 'WINE', 'FLOWERS', 'OPTICAL'];
// sign style: board colour, lettering, shopfront frame colour (linear 0..1 for geometry)
const STYLES = [
  { bg: '#101112', fg: '#d9b45c', frame: [.035, .037, .04] },        // black and gold
  { bg: '#14301f', fg: '#e8d28a', frame: [.05, .11, .07] },          // racing green
  { bg: '#4a1414', fg: '#f0e2c4', frame: [.16, .055, .045] },        // oxblood
  { bg: '#3a2a1a', fg: '#e6c57a', frame: [.2, .17, .12] },           // bronze
  { bg: '#e6e0d0', fg: '#1c1c1c', frame: [.5, .48, .42] },           // cream
  { bg: '#142039', fg: '#f4f0e6', frame: [.06, .09, .17] },          // navy
  { bg: '#26282b', fg: '#ececec', frame: [.09, .09, .1] },           // charcoal
];
const FABRICS = [['#16223f'], ['#16382a'], ['#5a1a1f'], ['#121212'], ['#d8cfb8'],
  ['#16223f', '#e9e6dc'], ['#16382a', '#e9e6dc'], ['#5a1a1f', '#e6dcc4']];
const NSIGN = SIGN_NAMES.length;

export function createNewbury(THREE, h) {
  const { poly, rect, box, ironPoly, turned, W, vN, vU, neg, UP, K, mobile, rng, SY, GB } = h;
  const S = mobile ? .5 : 1;
  const AW = 2048 * S, AH = 2048 * S, CW = 1024 * S, CH = 120 * S;
  const NATURAL = CW / CH * .56;            // board width at natural scale for a 0.56 m tall board

  // ---------- sign atlas: boards, awning fabrics, blade signs ----------
  const canvas = document.createElement('canvas'); canvas.width = AW; canvas.height = AH;
  const g = canvas.getContext('2d');
  g.fillStyle = '#222'; g.fillRect(0, 0, AW, AH);
  const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Segoe UI", Arial, sans-serif';
  const fit = (txt, font, maxW, size) => { for (; size > 8; size -= 2) { g.font = font.replace('#', size); if (g.measureText(txt).width <= maxW) break; } return size; };
  for (let i = 0; i < NSIGN; i++) {
    const st = STYLES[i % STYLES.length], x0 = (i % 2) * CW, y0 = Math.floor(i / 2) * CH;
    g.fillStyle = st.bg; g.fillRect(x0, y0, CW, CH);
    g.strokeStyle = st.fg; g.globalAlpha = .55; g.lineWidth = 3 * S;
    g.strokeRect(x0 + CW * .22, y0 + CH * .1, CW * .56, CH * .8); g.globalAlpha = 1;
    const txt = SIGN_NAMES[i], serif = i % 3 !== 1, font = (serif ? 'bold # ' : '600 # ') + (serif ? SERIF : SANS);
    const px = fit(txt, font, CW * .5, 74 * S);
    g.font = font.replace('#', px + 'px'); g.fillStyle = st.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = (i % 3 === 0 ? 4 : 1) * S + 'px';
    g.fillText(txt, x0 + CW / 2, y0 + CH / 2 + 3 * S);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  }
  const FY = Math.ceil(NSIGN / 2) * CH, FWd = 256 * S, FHt = 128 * S;
  FABRICS.forEach(([a, b], i) => {
    const x0 = i * FWd, y0 = FY;
    g.fillStyle = a; g.fillRect(x0, y0, FWd, FHt);
    if (b) { g.fillStyle = b; for (let x = 0; x < FWd; x += 32 * S) g.fillRect(x0 + x, y0, 16 * S, FHt); }
  });
  const BY = FY + FHt, BWd = 256 * S, BHt = 192 * S;
  BLADE_NAMES.forEach((txt, i) => {
    const st = STYLES[(i * 3 + 1) % STYLES.length], x0 = i * BWd, y0 = BY;
    g.fillStyle = st.bg; g.fillRect(x0, y0, BWd, BHt);
    g.strokeStyle = st.fg; g.lineWidth = 6 * S; g.strokeRect(x0 + 8 * S, y0 + 8 * S, BWd - 16 * S, BHt - 16 * S);
    g.fillStyle = st.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold ' + fit(txt, 'bold #px ' + SERIF, BWd - 40 * S, 52 * S) + 'px ' + SERIF;
    g.fillText(txt, x0 + BWd / 2, y0 + BHt * .56);
    g.beginPath(); g.arc(x0 + BWd / 2, y0 + BHt * .24, 13 * S, 0, 7); g.fill();
  });
  const atlas = new THREE.CanvasTexture(canvas);
  atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 8; atlas.wrapS = atlas.wrapT = THREE.ClampToEdgeWrapping;
  const uvAt = (x, y) => [x / AW, 1 - y / AH];
  const night = SURF_U.uNight;
  const signMat = new THREE.MeshStandardMaterial({ map: atlas, roughness: .55, metalness: .05, side: THREE.DoubleSide });
  signMat.onBeforeCompile = sh => {
    sh.uniforms.uNightSign = night;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNightSign;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * uNightSign * .9;');
  };
  signMat.customProgramCacheKey = () => 'newbury-sign';
  // shop glass: the interior-mapped k == 25 branch of the glass shader; weakly metallic so the room behind shows
  const shopMat = h.applySurface(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .02, envMapIntensity: 1 }), 'glass');
  const materials = { shop: shopMat, sign: signMat };

  // ---------- small geometry ----------
  const nrm = (a, b, c) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  };
  // textured quad (bl, br, tr, tl), uv rectangle in atlas pixels; n is the outward normal
  const quad = (gb, p, n, ux0, uy0, ux1, uy1) => {
    const a = uvAt(ux0, uy1), b = uvAt(ux1, uy1), c = uvAt(ux1, uy0), d = uvAt(ux0, uy0), col = [1, 1, 1];
    const i = [gb.v(...p[0], ...n, ...a, col), gb.v(...p[1], ...n, ...b, col), gb.v(...p[2], ...n, ...c, col), gb.v(...p[3], ...n, ...d, col)];
    gb.tri(i[0], i[1], i[2], ...n); gb.tri(i[0], i[2], i[3], ...n);
  };
  // interior-mapped pane: local uv in metres from the run's lower-left, colour = [theme, width/16, height/8]
  const pane = (gb, f, ua, ub, ya, yb, d, runU0, runY0, runW, runH, theme, sgn, room) => {
    const col = [theme, runW / 16, runH / 8]; col.k = room === undefined ? 25 : 27 + room;
    const lx = u => sgn > 0 ? u - runU0 : runU0 - u;           // runU0 is the u edge where local x == 0
    const pts = [[ua, ya], [ub, ya], [ub, yb], [ua, yb]];
    const n = vN(f), idx = pts.map(([u, y]) => { const p = W(f, u, d, y); return gb.v(p[0], p[1], p[2], n[0], n[1], n[2], lx(u), y - runY0, col); });
    gb.tri(idx[0], idx[1], idx[2], ...n); gb.tri(idx[0], idx[2], idx[3], ...n);
  };
  const GRANITE = K([.36, .35, .33], SURF.GRANITE), DARK_GRANITE = K([.17, .17, .18], SURF.GRANITE);
  const BRASS = K([.75, .43, .135], SURF.BRASS), IRON = K([.017, .019, .021], SURF.IRON);
  const PAVER = K([.34, .24, .19], SURF.PAVING), EDGE = K([.36, .35, .33], SURF.GRANITE);
  const SOIL = [.08, .06, .045], PLANTER = K([.07, .075, .08], SURF.PAINT);
  const frameOf = i => { const c = STYLES[i].frame.slice(); return K(c, SURF.PAINT); };
  const frames = STYLES.map((_, i) => frameOf(i));

  // ---------- planning (deterministic per building and module; never draws from the building's own stream) ----------
  // Chooses what each module of a Newbury Street frontage is. Sets M.nb, and M.door for raised shops (their stoop).
  function planModule(P, e, F, M, mi) {
    const mw = M.m1 - M.m0, rr = rng(P.seed * 7919 + mi * 104729 + 11), t = rr();
    const nb = { kind: 'grade', parts: [], style: Math.floor(rr() * STYLES.length), sign: Math.floor(rr() * NSIGN), awning: -1, blade: -1,
      theme: rr(), side: rr() < .5 ? -1 : 1, planter: rr() < .3, y0: P.y0, rise: 0 };
    if (mw >= 5.4 && t < .38) nb.kind = 'stoop';
    else if (mw >= 5 && t >= .38 && t < .46) nb.kind = 'cafe';
    nb.awning = rr() < (nb.kind === 'cafe' ? .95 : .38) ? Math.floor(rr() * FABRICS.length) : -1;
    nb.blade = rr() < .34 ? Math.floor(rr() * BLADE_NAMES.length) : -1;
    const m0 = M.m0 + .35, m1 = M.m1 - .35;
    if (nb.kind === 'stoop') {
      const rise = 5 + (rr() < .4 ? 1 : 0), landing = .92, end = landing + (rise - 1) * .28;
      const u = nb.side < 0 ? m0 + 1.05 : m1 - 1.05;
      M.door = { u, rise, porch: false, landing, end, floor: P.y0 + rise * .17, nb: true };
      nb.rise = rise; nb.floor = P.y0 + rise * .17;
      const a = nb.side < 0 ? u + .95 + .12 : m0, b = nb.side < 0 ? m1 : u - .95 - .12;
      if (b - a >= 2) nb.parts.push({ u0: a, u1: b, v0: nb.floor, v1: P.y0 + 3.05 });
      nb.doorU = u;
      // garden-level shop: an areaway under the window side, with steps down to a door
      if (nb.parts.length && b - a >= 3.3 && rr() < .78) nb.pit = { u0: a, u1: b, D: 1.5 };
    } else {
      const n = mw > 9.5 ? 2 : 1, wid = (m1 - m0 - (n - 1) * .5) / n;
      for (let k = 0; k < n; k++) {
        const a = m0 + k * (wid + .5), p = { u0: a, u1: a + wid, v0: P.y0 + .02, v1: P.y0 + 3.1 };
        if (nb.kind === 'grade') { p.doorU = rr() < .5 ? a + 1.0 + rr() * (wid * .25) : a + wid - 1.0 - rr() * (wid * .25); p.doorW = 1.2; }
        nb.parts.push(p);
      }
    }
    M.nb = nb;
  }

  // openings handed to wall(): shop windows ('sf'), the stoop entrance and the basement lights under a raised shop
  function shopOps(P, M, ops, winCol, r) {
    const nb = M.nb, y0 = P.y0;
    for (const p of nb.parts) ops.push({ u0: p.u0, u1: p.u1, v0: p.v0, v1: p.v1, depth: .3, kind: 'sf', nb, part: p });
    if (nb.kind === 'stoop') {
      const u = M.door.u, bottom = M.door.floor;
      ops.push({ u0: u - .64, u1: u + .64, v0: bottom, v1: Math.min(bottom + 2.88, P.fl1 - .12), depth: .41, kind: 'door', arch: false, col: P.door });
      const wp = nb.parts[0];
      if (wp) {
        const n = Math.max(1, Math.round((wp.u1 - wp.u0) / 2.2)), w = (wp.u1 - wp.u0) / n, v0 = nb.pit ? y0 + .02 : y0 + .3;
        for (let k = 0; k < n; k++) {
          const c = wp.u0 + w * (k + .5), v1 = nb.floor - .2;
          if (v1 - v0 > .35) ops.push({ u0: c - .42, u1: c + .42, v0, v1, depth: .18, kind: 'base', col: winCol(r) });
        }
      }
    }
  }

  // ---------- the shopfront inside its opening ----------
  function storefront(T, f, o, wallCol) {
    const nb = o.nb, p = o.part, st = nb.style, fr = frames[st], dg = -.26, trim = T.trim;
    const { u0, u1, v0, v1 } = o, sgn = (vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0]) > 0 ? 1 : -1;
    // reveal
    poly(T.body, [W(f, u0, 0, v0), W(f, u0, dg, v0), W(f, u0, dg, v1), W(f, u0, 0, v1)], vU(f), trim);
    poly(T.body, [W(f, u1, 0, v0), W(f, u1, dg, v0), W(f, u1, dg, v1), W(f, u1, 0, v1)], neg(vU(f)), trim);
    poly(T.body, [W(f, u0, 0, v1), W(f, u1, 0, v1), W(f, u1, dg, v1), W(f, u0, dg, v1)], [0, -1, 0], trim);
    poly(T.body, [W(f, u0, 0, v0), W(f, u1, 0, v0), W(f, u1, dg, v0), W(f, u0, dg, v0)], UP, GRANITE);
    const riser = nb.kind === 'cafe' ? .38 : .62, vg = v0 + riser, vt = Math.min(v1 - .42, v0 + 2.5), theme = nb.theme;
    const runs = p.doorU === undefined ? [[u0, u1]] : [[u0, p.doorU - p.doorW / 2], [p.doorU + p.doorW / 2, u1]];
    const ref = sgn > 0 ? 0 : 1;
    for (const [a, b] of runs) {
      if (b - a < .25) continue;
      // stall riser and its cap
      rect(T.body, f, a, b, v0, vg, dg + .02, nb.kind === 'cafe' ? fr : DARK_GRANITE);
      box(T.body, f, a, b, vg - .05, vg, dg - .02, dg + .1, fr, true);
      // glass: one room behind the whole run
      const rw = b - a, left = sgn > 0 ? a : b;
      pane(T.shop, f, a, b, vg, vt, dg, left, vg, rw, vt - vg, theme + (a === u0 ? 0 : .31), sgn, nb.room);
      pane(T.shop, f, a, b, vt + .08, v1 - .06, dg, left, vt + .08, rw, v1 - .06 - vt - .08, theme + .15, sgn, nb.room);
      // mullions
      const n = Math.max(1, Math.round(rw / 1.65));
      for (let k = 0; k <= n; k++) {
        if ((k === 0 && a === u0) || (k === n && b === u1)) continue;     // the opening's own jambs are drawn below
        const um = a + rw * k / n;
        box(T.body, f, um - .04, um + .04, vg, v1 - .06, dg, dg + .07, fr);
      }
      if (!mobile) for (let k = 1; k < n * 2; k++) { const um = a + rw * k / (n * 2); if (k % 2) box(T.body, f, um - .02, um + .02, vt + .08, v1 - .06, dg, dg + .05, fr); }
    }
    // rails across the top of the glass, and the head frame
    box(T.body, f, u0, u1, vt, vt + .08, dg - .02, dg + .09, fr, true);
    box(T.body, f, u0, u1, v1 - .08, v1, dg - .02, dg + .09, fr, true);
    for (const x of [u0, u1]) box(T.body, f, x - (x === u0 ? 0 : .07), x + (x === u0 ? .07 : 0), v0, v1, dg - .02, dg + .09, fr);
    if (p.doorU !== undefined) {
      const dc = p.doorU, hw = p.doorW / 2, dd = dg - .72, top = vt;
      // recessed entry: side returns, threshold, glazed door, transom above
      for (const s of [-1, 1]) {
        const x = dc + s * hw;
        poly(T.body, [W(f, x, dg, v0), W(f, x, dd, v0), W(f, x, dd, top), W(f, x, dg, top)], s < 0 ? vU(f) : neg(vU(f)), fr);
      }
      poly(T.body, [W(f, dc - hw, dg, v0), W(f, dc + hw, dg, v0), W(f, dc + hw, dd, v0), W(f, dc - hw, dd, v0)], UP, GRANITE);
      poly(T.body, [W(f, dc - hw, dg, top), W(f, dc + hw, dg, top), W(f, dc + hw, dd, top), W(f, dc - hw, dd, top)], [0, -1, 0], fr);
      const dw = hw - .02;
      pane(T.shop, f, dc - dw, dc + dw, v0 + .3, top - .14, dd, sgn > 0 ? dc - dw : dc + dw, v0 + .3, dw * 2, top - .14 - v0 - .3, theme + .6, sgn, nb.room);
      for (const s of [-1, 1]) box(T.body, f, dc + s * dw - (s > 0 ? .05 : 0), dc + s * dw + (s < 0 ? .05 : 0), v0, top, dd, dd + .06, fr);
      box(T.body, f, dc - dw, dc + dw, v0, v0 + .3, dd, dd + .05, fr, true);
      box(T.body, f, dc - dw, dc + dw, top - .14, top, dd, dd + .06, fr, true);
      pane(T.shop, f, dc - hw, dc + hw, top + .08, v1 - .06, dg, sgn > 0 ? dc - hw : dc + hw, top + .08, hw * 2, v1 - .06 - top - .08, theme + .2, sgn, nb.room);
      const hx = dc + (nb.side < 0 ? -1 : 1) * (dw - .12);
      box(T.body, f, hx - .015, hx + .015, v0 + .85, v0 + 1.3, dd + .06, dd + .1, BRASS, true);
    }
  }

  // distant version: one pane and a frame colour
  function flat(T, f, o) {
    const nb = o.nb, sgn = (vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0]) > 0 ? 1 : -1, fr = frames[nb.style];
    const vg = o.v0 + .55, left = sgn > 0 ? o.u0 : o.u1;
    if (nb.room !== undefined) {
      // Single quad in the existing glass batch, just in front of the uncut middle-distance wall.
      pane(T.glass, f, o.u0, o.u1, o.v0, o.v1, .03, left, o.v0, o.u1 - o.u0, o.v1 - o.v0, nb.theme, sgn, nb.room);
      return;
    }
    rect(T.body, f, o.u0, o.u1, o.v0, vg, .02, DARK_GRANITE);
    pane(T.shop, f, o.u0, o.u1, vg, o.v1, -.1, left, vg, o.u1 - o.u0, o.v1 - vg, nb.theme, sgn, nb.room);
    box(T.body, f, o.u0, o.u1, o.v1 - .08, o.v1, -.1, .02, fr);
  }

  // ---------- fascia boards with lettering, awnings, blade signs ----------
  // true when u grows to the right as seen from the street (atlas x then grows with u)
  const rightIsU = f => (vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0]) < 0;
  function sign(T, f, u0, u1, yb, yt, d, idx) {
    const st = STYLES[idx % STYLES.length], hb = yt - yb, wn = NATURAL * hb / .56, w = u1 - u0, cx = (idx % 2) * CW, cy = Math.floor(idx / 2) * CH;
    box(T.body, f, u0, u1, yb, yt, 0, d, K(st.frame.map(c => c * .9), SURF.PAINT), true);
    const front = d + .004, n = vN(f), r = rightIsU(f);
    const face = (a, b, ua, ub) => {
      const p = [W(f, a, front, yb), W(f, b, front, yb), W(f, b, front, yt), W(f, a, front, yt)];
      quad(T.sign, r ? p : [p[1], p[0], p[3], p[2]], n, cx + ua * CW, cy, cx + ub * CW, cy + CH);
    };
    if (w <= wn) { const k = w / wn / 2; face(u0, u1, .5 - k, .5 + k); }
    else {
      const m = (u0 + u1) / 2, a = m - wn / 2, b = m + wn / 2;
      face(a, b, 0, 1);
      const edge = (x0, x1, px) => { const p = [W(f, x0, front, yb), W(f, x1, front, yb), W(f, x1, front, yt), W(f, x0, front, yt)];
        quad(T.sign, r ? p : [p[1], p[0], p[3], p[2]], n, cx + px, cy, cx + px + 1, cy + CH); };
      edge(u0, a, r ? 1 : CW - 3); edge(b, u1, r ? CW - 3 : 1);
    }
    // cap moulding
    box(T.body, f, u0 - .05, u1 + .05, yt, yt + .09, 0, d + .07, K(st.frame.map(c => c * .9 + .02), SURF.PAINT), true);
  }

  function awning(T, f, u0, u1, y, fab, lod) {
    const w = u1 - u0, drop = .62, out = 1.3, n = vN(f), fx = FWd * (fab % FABRICS.length), fy = FY;
    const top = [W(f, u0, 0, y), W(f, u1, 0, y)], front = [W(f, u0, out, y - drop), W(f, u1, out, y - drop)];
    const slope = nrm(top[0], front[0], top[1]);
    const nn = [n[0] * drop, out, n[2] * drop], l = Math.hypot(...nn), nrmU = nn.map(x => x / l);
    quad(T.sign, [front[0], front[1], top[1], top[0]], nrmU, fx, fy, fx + FWd, fy + FHt);
    // valance
    const vy = y - drop - .22;
    quad(T.sign, [W(f, u0, out, vy), W(f, u1, out, vy), W(f, u1, out, y - drop), W(f, u0, out, y - drop)], n, fx, fy, fx + FWd, fy + FHt * .5);
    for (const [uu, s] of [[u0, -1], [u1, 1]]) {
      const sn = [vU(f)[0] * s, 0, vU(f)[2] * s];
      quad(T.sign, [W(f, uu, 0, y), W(f, uu, out, y - drop), W(f, uu, out, vy), W(f, uu, 0, y - .22 - 0)], sn, fx, fy, fx + 8, fy + 8);
    }
    // underside
    quad(T.sign, [W(f, u0, 0, y), W(f, u1, 0, y), W(f, u1, out, y - drop), W(f, u0, out, y - drop)], [0, -1, 0], fx, fy, fx + 8, fy + 8);
    void slope; void w; void lod;
  }

  function blade(T, f, u, y, idx) {
    const n = vN(f), bx = BWd * (idx % BLADE_NAMES.length), by = BY;
    box(T.iron === undefined ? T.body : T.body, f, u - .02, u + .02, y + .6, y + .65, 0, .85, IRON, true);
    for (const s of [-1, 1]) {
      const d = .55, p = [W(f, u + s * .02, d, y), W(f, u + s * .02, d + .65, y), W(f, u + s * .02, d + .65, y + .5), W(f, u + s * .02, d, y + .5)];
      const nn = [vU(f)[0] * s, 0, vU(f)[2] * s];
      const D = [p[1][0] - p[0][0], p[1][2] - p[0][2]], right = [nn[2], -nn[0]];      // Y x nn
      quad(T.sign, D[0] * right[0] + D[1] * right[1] > 0 ? p : [p[1], p[0], p[3], p[2]], nn, bx, by, bx + BWd, by + BHt);
    }
    void n;
  }

  function fasciaAndAwnings(P, e, T, lod) {
    const f = e.f, y0 = P.y0;
    for (const M of e.fac.mods) {
      const nb = M.nb; if (!nb) continue;
      nb.parts.forEach((p, k) => {
        sign(T, f, p.u0 - .1, p.u1 + .1, y0 + 3.18, y0 + 3.74, .13, (nb.sign + k * 5) % NSIGN);
        if (lod === 0 && nb.awning >= 0 && (nb.kind === 'cafe' || k === 0)) awning(T, f, p.u0 + .1, p.u1 - .1, y0 + 3.05, nb.awning, lod);
      });
      if (lod === 0 && !mobile && nb.blade >= 0 && nb.parts.length) {
        const p = nb.parts[0], u = nb.kind === 'stoop' ? (nb.side < 0 ? p.u1 + .02 : p.u0 - .02) : (nb.side < 0 ? p.u0 - .17 : p.u1 + .17);
        blade(T, f, u, y0 + 2.5, nb.blade);
      }
    }
  }

  // ---------- the strip between wall and kerb: pavement, granite edging, planters, patios ----------
  function planter(T, f, u, d, len, seed) {
    const hgt = .55, wd = .5;
    box(T.body, f, u - len / 2, u + len / 2, SY + .03, SY + .03 + hgt, d - wd / 2, d + wd / 2, PLANTER, true);
    box(T.body, f, u - len / 2 - .03, u + len / 2 + .03, SY + .03 + hgt - .05, SY + .03 + hgt + .02, d - wd / 2 - .03, d + wd / 2 + .03, DARK_GRANITE, true);
    rect(T.body, f, u - len / 2 + .02, u + len / 2 - .02, SY + .03 + hgt + .015, SY + .03 + hgt + .016, d, SOIL);
    const rr = rng(seed), n = Math.max(2, Math.round(len / .55));
    for (let i = 0; i < n; i++) {
      const uu = u - len / 2 + len * (i + .5) / n, r = .2 + rr() * .1, y = SY + .03 + hgt;
      if (rr() < .3) cone(T.body, f, uu, d, y, r * .8, 1.2 + rr() * .5, rr);
      else ball(T.body, f, uu, d, y, r, rr);
    }
  }
  function ball(gb, f, u, d, y, r, rr, tint) {
    const nr = mobile ? 6 : 9, nl = mobile ? 3 : 5, col = tint || K([.07 + rr() * .03, .2 + rr() * .06, .07], SURF.SHRUB);
    const ring = k => { const a = Math.PI * (k / nl) * .5, rad = r * Math.cos(a), yy = y + r * .75 + r * Math.sin(a) * .95 - (k === 0 ? r * .3 : 0);
      return Array.from({ length: nr }, (_, i) => { const t = i * 2 * Math.PI / nr, nx = Math.cos(t) * Math.cos(a), nz = Math.sin(t) * Math.cos(a), p = W(f, u + rad * Math.cos(t), d + rad * Math.sin(t), yy);
        const nv = [f.U[0] * nx + f.N[0] * nz, Math.sin(a), f.U[1] * nx + f.N[1] * nz];
        return gb.v(p[0], p[1], p[2], ...nv, p[0], p[1], col); }); };
    let prev = ring(0);
    for (let k = 1; k <= nl; k++) {
      const cur = ring(k);
      for (let i = 0; i < nr; i++) { const j = (i + 1) % nr, nn = [gb.n[cur[i] * 3] , gb.n[cur[i] * 3 + 1], gb.n[cur[i] * 3 + 2]];
        gb.tri(prev[i], prev[j], cur[j], ...nn); gb.tri(prev[i], cur[j], cur[i], ...nn); }
      prev = cur;
    }
  }
  function cone(gb, f, u, d, y, r, hgt, rr) {
    const n = mobile ? 6 : 8, col = K([.05, .15 + rr() * .05, .06], SURF.SHRUB), base = [], tip = W(f, u, d, y + hgt);
    for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n, p = W(f, u + r * Math.cos(t), d + r * Math.sin(t), y + .1); base.push(gb.v(p[0], p[1], p[2], f.U[0] * Math.cos(t) + f.N[0] * Math.sin(t), .5, f.U[1] * Math.cos(t) + f.N[1] * Math.sin(t), p[0], p[1], col)); }
    const tp = gb.v(tip[0], tip[1], tip[2], 0, 1, 0, tip[0], tip[1], col);
    for (let i = 0; i < n; i++) { const nn = [gb.n[base[i] * 3], gb.n[base[i] * 3 + 1], gb.n[base[i] * 3 + 2]]; gb.tri(base[i], base[(i + 1) % n], tp, ...nn); }
  }

  function forecourt(P, e, T, gdepth) {
    const F = e.fac, f = e.f, y = SY + .03, g = gdepth;
    if (g < .5) return;
    poly(T.body, [W(f, 0, 0, y), W(f, e.l, 0, y), W(f, e.l, g, y), W(f, 0, g, y)], UP, PAVER);
    // granite apron along the wall and a granite band where the forecourt meets the kerbside brick
    poly(T.body, [W(f, 0, 0, y + .004), W(f, e.l, 0, y + .004), W(f, e.l, .42, y + .004), W(f, 0, .42, y + .004)], UP, EDGE);
    if (g > 1.4) poly(T.body, [W(f, 0, g - .38, y + .004), W(f, e.l, g - .38, y + .004), W(f, e.l, g, y + .004), W(f, 0, g, y + .004)], UP, EDGE);
    for (const M of F.mods) {
      const nb = M.nb; if (!nb) continue;
      const m0 = M.m0, m1 = M.m1;
      const beds = g >= 2.6 && nb.kind !== 'cafe' ? bedSpans(M, nb) : [];
      if (beds.length && !nb.pit) for (const [ua, ub] of beds) bed(T, f, ua, ub, g, P.seed * 31 + (m0 * 10 | 0) + (ua * 7 | 0));
      else if (nb.planter && nb.kind !== 'cafe' && g > 1.5) {
        const u = nb.kind === 'stoop' ? (nb.side < 0 ? m1 - .8 : m0 + .8) : (nb.side < 0 ? m1 - .9 : m0 + .9);
        if (nb.kind === 'stoop') { /* the window side of a raised shop only */ }
        planter(T, f, u, .62, 1.1 + (nb.theme * 4 | 0) * .1, P.seed * 13 + (m0 | 0));
      }
      if (nb.kind === 'cafe' && g > 3.2 && !mobile) patio(T, f, M, nb, P);
      if (nb.pit) areaway(T, f, nb.pit, nb.theme);
    }
  }

  // About a third of the shop modules get a planted bed behind a low iron fence instead of plain paving. A bed never
  // covers the stretch in front of an entrance door (or the stoop), so every door keeps a paved way to the kerb.
  function bedSpans(M, nb) {
    if (rng(Math.floor(nb.theme * 1e6) + 7)() > .36) return [];
    const out = [], add = (a, b) => { a += .2; b -= .2; if (b - a >= 1.3) out.push([a, b]); };
    for (const p of nb.parts) {
      if (p.doorU === undefined) add(p.u0, p.u1);
      else { add(p.u0, p.doorU - 1.15); add(p.doorU + 1.15, p.u1); }
    }
    return out;
  }
  const IVY = K([.05, .17, .05], SURF.SHRUB), BOX = K([.05, .16, .07], SURF.SHRUB);
  const BLOOM = [[.82, .35, .5], [.9, .88, .85], [.55, .3, .7], [.85, .18, .2], [.92, .75, .2], [.95, .55, .6]];
  function bed(T, f, ua, ub, g, seed) {
    const rr = rng(seed), d1 = Math.min(g - .9, 1.5 + rr() * .6), y = SY + .03, v = Math.floor(rr() * 3), len = ub - ua;
    const fh = .7, curb = .12;
    // soil, a low granite kerb and the iron fence on the street side and at both ends
    poly(T.body, [W(f, ua, .42, y + .05), W(f, ub, .42, y + .05), W(f, ub, d1, y + .05), W(f, ua, d1, y + .05)], UP, K(SOIL.slice(), SURF.PAINT));
    box(T.body, f, ua - .06, ub + .06, y, y + curb, d1 - .06, d1 + .06, GRANITE, true);
    for (const [a, b] of [[ua - .06, ua + .06], [ub - .06, ub + .06]]) box(T.body, f, a, b, y, y + curb, .42, d1 + .06, GRANITE, true);
    ironPoly(T.iron, [W(f, ua, d1, y + curb), W(f, ub, d1, y + curb), W(f, ub, d1, y + curb + fh), W(f, ua, d1, y + curb + fh)], vN(f), [0, 0, 1, 1]);
    for (const x of [ua, ub]) ironPoly(T.iron, [W(f, x, .42, y + curb), W(f, x, d1, y + curb), W(f, x, d1, y + curb + fh), W(f, x, .42, y + curb + fh)], vU(f), [0, 0, 1, 1]);
    const top = y + .05;
    if (v === 0) {            // clipped hedge along the back, ivy carpet in front
      box(T.body, f, ua + .1, ub - .1, top, top + .62, .55, 1.05, BOX, true);
      poly(T.body, [W(f, ua + .05, 1.05, top + .03), W(f, ub - .05, 1.05, top + .03), W(f, ub - .05, d1 - .05, top + .03), W(f, ua + .05, d1 - .05, top + .03)], UP, IVY);
    } else if (v === 1) {     // flowering bed: green carpet and clusters of blooms
      poly(T.body, [W(f, ua + .05, .5, top + .04), W(f, ub - .05, .5, top + .04), W(f, ub - .05, d1 - .05, top + .04), W(f, ua + .05, d1 - .05, top + .04)], UP, IVY);
      const n = Math.max(3, Math.round(len / (mobile ? .8 : .5)));
      for (let i = 0; i < n; i++) {
        const u = ua + .2 + (len - .4) * (i + (i & 1 ? .6 : .3)) / n, d = (i & 1 ? .6 : .6 + (d1 - .6) * .55) + rr() * .15;
        ball(T.body, f, u, Math.min(d, d1 - .2), top, .13 + rr() * .08, rr, K(BLOOM[Math.floor(rr() * BLOOM.length)].slice(), SURF.SHRUB));
      }
    } else {                  // low hedge on the fence line, shrubs and an arborvitae at each end
      box(T.body, f, ua + .1, ub - .1, top, top + .42, d1 - .5, d1 - .2, BOX, true);
      poly(T.body, [W(f, ua + .05, .5, top + .03), W(f, ub - .05, .5, top + .03), W(f, ub - .05, d1 - .5, top + .03), W(f, ua + .05, d1 - .5, top + .03)], UP, IVY);
      cone(T.body, f, ua + .35, .85, top, .22, 1.3 + rr() * .4, rr); cone(T.body, f, ub - .35, .85, top, .22, 1.3 + rr() * .4, rr);
      const n = Math.max(1, Math.floor((len - 1.2) / .8));
      for (let i = 0; i < n; i++) ball(T.body, f, ua + .6 + (len - 1.2) * (i + .5) / n, .9 + rr() * .2, top, .22 + rr() * .1, rr);
    }
  }

  // Tall and stone-block buildings are drawn by js/aerial/fabric.js with a generic glass ground floor. On Newbury Street a
  // proud granite surround is laid over it: piers, plinths and lintels around large display windows, an entrance bay with
  // a canopy and a fascia sign, and a cornice. The ground floor is only covered; nothing above it changes.
  function blockBase(P, e, T, lod) { slabShops(P, e, T, lod, 0, e.l, { D: .45, top: P.y0 + 4.3, v1: P.y0 + 3.6, v0: P.y0 + .35, canopy: true, door: 'random', signAll: false, sy: [P.y0 + 3.7, P.y0 + 4.26] }); }
  // a side wall at a Newbury corner: the shopfronts wrap round for the part of it clear of doors and bays
  function cornerWrap(P, e, T, lod, w) {
    slabShops(P, e, T, lod, w.u0, w.u1, { D: .32, top: P.y0 + 3.6, v1: P.y0 + 2.95, v0: P.y0 + .1, canopy: false, door: w.atStart ? 'low' : 'high', signAll: true, sy: [P.y0 + 3.05, P.y0 + 3.52] });
  }
  // the free stretch of a cross-street wall next to a Newbury corner, or null when a door or bay is in the way
  function wrapSpan(F, L, atStart) {
    let lim = Math.min(L * .75, 14);
    const hits = []; for (const M of F.mods) { if (M.door) hits.push([M.door.u - 1.3, M.door.u + 1.3]); if (M.bay) hits.push([M.bay.u0 - .3, M.bay.u1 + .3]); }
    for (const [a, b] of hits) {
      if (atStart) { if (a < lim && b > 0) lim = Math.min(lim, Math.max(0, a)); }
      else if (b > L - lim && a < L) lim = Math.min(lim, Math.max(0, L - b));
    }
    if (lim < 4.6) return null;
    return atStart ? { u0: 0, u1: lim, atStart } : { u0: L - lim, u1: L, atStart };
  }
  function wrapGround(P, e, T, g, w) {
    if (g < .5) return; const f = e.f, y = SY + .037;
    poly(T.body, [W(f, w.u0, 0, y), W(f, w.u1, 0, y), W(f, w.u1, g, y), W(f, w.u0, g, y)], UP, PAVER);
    poly(T.body, [W(f, w.u0, 0, y + .004), W(f, w.u1, 0, y + .004), W(f, w.u1, .42, y + .004), W(f, w.u0, .42, y + .004)], UP, EDGE);
  }
  function slabShops(P, e, T, lod, a, b, o) {
    const f0 = e.f, L = b - a, y0 = P.y0, D = o.D, top = o.top, r = rng(P.seed * 977 + Math.round(e.l * 10) + Math.round(a * 7));
    if (L < 4.6) return;
    const f = { ...f0, P0: [f0.P0[0] + f0.N[0] * D, f0.P0[1] + f0.N[1] * D] };
    const style = Math.floor(r() * STYLES.length), signIdx = Math.floor(r() * NSIGN), side = r() < .5 ? -1 : 1;
    const end = 1.0, gap = .8;
    let n = Math.max(1, Math.floor((L - 2 * end + gap) / (4.6 + gap)));
    let bw = (L - 2 * end - (n - 1) * gap) / n;
    while (bw < 2.4 && n > 1) { n--; bw = (L - 2 * end - (n - 1) * gap) / n; }
    if (bw < 2.4) return;
    const door = o.door === 'low' ? 0 : o.door === 'high' ? n - 1 : Math.floor(r() * n), v0 = o.v0, v1 = o.v1;
    box(T.body, f0, a, a + end, y0, top, 0, D, GRANITE, true);
    box(T.body, f0, b - end, b, y0, top, 0, D, GRANITE, true);
    box(T.body, f0, a - .05, b + .05, top, top + .2, 0, D + .15, GRANITE, true);
    for (let i = 0; i < n; i++) {
      const u0 = a + end + i * (bw + gap), u1 = u0 + bw;
      if (i < n - 1) box(T.body, f0, u1, u1 + gap, y0, top, 0, D, GRANITE, true);
      box(T.body, f0, u0, u1, y0, v0, 0, D, DARK_GRANITE, true);
      box(T.body, f0, u0, u1, v1, top, 0, D, GRANITE, true);
      const part = { u0, u1, v0, v1 }, nb = { kind: 'grade', style: Math.floor(r() * STYLES.length), theme: r(), side, parts: [part] };
      nb.style = i === 0 ? style : nb.style;
      const o2 = { u0, u1, v0, v1, nb, part };
      if (i === door) { part.doorU = (u0 + u1) / 2 + side * Math.min(.5, bw * .12); part.doorW = 1.9; }
      if (lod === 0) storefront(T, f, o2, P.wallCol); else flat(T, f, o2);
      if (o.canopy && i === door && lod === 0) {
        const cu0 = Math.max(u0, part.doorU - 1.5), cu1 = Math.min(u1, part.doorU + 1.5), out = 1.6;
        box(T.body, f0, cu0, cu1, v1 + .05, v1 + .17, D, D + out, DARK_GRANITE, true);
        box(T.body, f0, cu0, cu1, v1 - .08, v1 + .3, D + out - .1, D + out, DARK_GRANITE, true);
        if (!mobile) for (const x of [cu0 + .08, cu1 - .08]) box(T.body, f0, x - .03, x + .03, y0 + .1, v1 + .05, D + out - .1, D + out - .04, DARK_GRANITE, true);
      }
      if (o.signAll || i === door) sign(T, f0, u0, u1, o.sy[0], o.sy[1], D + .1, (signIdx + i * 5) % NSIGN);
    }
  }

  // the well, its coping and railings
  function areaway(T, f, pit, theme) {
    const { u0, u1, D } = pit, y = SY + .042, sgn = vU(f)[0] * -vN(f)[2] + vU(f)[2] * vN(f)[0] > 0 ? 1 : -1, n = vN(f);
    const ang = (Math.atan2(n[2], n[0]) + Math.PI) / (2 * Math.PI), col = [ang, (u1 - u0) / 8, theme % 1]; col.k = 26;
    const lx = u => sgn > 0 ? u - u0 : u1 - u;
    const idx = [[u0, 0], [u1, 0], [u1, D], [u0, D]].map(([u, d]) => { const p = W(f, u, d, y); return T.shop.v(p[0], p[1], p[2], 0, 1, 0, lx(u), d, col); });
    T.shop.tri(idx[0], idx[1], idx[2], 0, 1, 0); T.shop.tri(idx[0], idx[2], idx[3], 0, 1, 0);
    // granite coping on three sides and an iron railing on top of it
    const cw = .2, ch = .16, h = .92, top = SY + .03 + ch;
    box(T.body, f, u0 - cw, u1 + cw, SY + .03, top, D, D + cw, GRANITE, true);
    for (const [a, b] of [[u0 - cw, u0], [u1, u1 + cw]]) box(T.body, f, a, b, SY + .03, top, 0, D + cw, GRANITE, true);
    ironPoly(T.iron, [W(f, u0 - cw / 2, D + cw / 2, top), W(f, u1 + cw / 2, D + cw / 2, top), W(f, u1 + cw / 2, D + cw / 2, top + h), W(f, u0 - cw / 2, D + cw / 2, top + h)], vN(f), [0, 0, 1, 1]);
    for (const x of [u0 - cw / 2, u1 + cw / 2]) ironPoly(T.iron, [W(f, x, 0, top), W(f, x, D + cw / 2, top), W(f, x, D + cw / 2, top + h), W(f, x, 0, top + h)], vU(f), [0, 0, 1, 1]);
  }

  function patio(T, f, M, nb, P) {
    const u0 = M.m0 + .5, u1 = M.m1 - .5, y = SY + .03;
    const d = 2.15, h = .95, gate = nb.side < 0 ? [u0 + .2, u0 + 1.5] : [u1 - 1.5, u1 - .2];
    const rail = (ua, ub, dd, n) => { if (ub - ua < .1) return; ironPoly(T.iron, [W(f, ua, dd, y), W(f, ub, dd, y), W(f, ub, dd, y + h), W(f, ua, dd, y + h)], n, [0, 0, 1, 1]); };
    if (gate[0] - u0 > .1) rail(u0, gate[0], d, vN(f));
    if (u1 - gate[1] > .1) rail(gate[1], u1, d, vN(f));
    for (const x of [u0, u1]) ironPoly(T.iron, [W(f, x, .05, y), W(f, x, d, y), W(f, x, d, y + h), W(f, x, .05, y + h)], vU(f), [0, 0, 1, 1]);
    const rr = rng(P.seed * 31 + (M.m0 | 0)), nt = Math.max(2, Math.floor((u1 - u0 - 1.2) / 1.6));
    for (let i = 0; i < nt; i++) {
      const u = u0 + .9 + i * (u1 - u0 - 1.8) / Math.max(1, nt - 1) , dd = 1.1 + rr() * .3;
      table(T, f, u, dd, y);
      if (i % 2 === 0) umbrella(T, f, u, dd, y, nb.awning >= 0 ? nb.awning : 0);
    }
  }
  function table(T, f, u, d, y) {
    const wood = K([.12, .08, .05], SURF.PAINT);
    box(T.body, f, u - .3, u + .3, y + .72, y + .76, d - .3, d + .3, DARK_GRANITE, true);
    box(T.body, f, u - .03, u + .03, y, y + .72, d - .03, d + .03, IRON);
    for (const [du, dd] of [[-.55, 0], [.55, 0]]) {
      box(T.body, f, u + du - .2, u + du + .2, y + .44, y + .48, d + dd - .2, d + dd + .2, wood, true);
      box(T.body, f, u + du - .2, u + du + .2, y + .48, y + .92, d + dd + (du < 0 ? -.2 : .2) - .02, d + dd + (du < 0 ? -.2 : .2) + .02, wood);
      for (const [a, b] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) box(T.body, f, u + du + a - .015, u + du + a + .015, y, y + .44, d + dd + b - .015, d + dd + b + .015, IRON);
    }
  }
  function umbrella(T, f, u, d, y, fab) {
    box(T.body, f, u - .02, u + .02, y, y + 2.3, d - .02, d + .02, IRON);
    const R = 1.25, a = fab % FABRICS.length, fx = FWd * a, n = 8;
    const apex = W(f, u, d, y + 2.65);
    const rimPt = i => { const t = i * 2 * Math.PI / n; return W(f, u + R * Math.cos(t), d + R * Math.sin(t), y + 2.28); };
    for (let i = 0; i < n; i++) {
      const p0 = rimPt(i), p1 = rimPt(i + 1), nn = nrm(apex, p0, p1);
      const flipn = nn[1] < 0 ? nn.map(x => -x) : nn;
      const A = [fx + (i % 2) * 16 * S, FY];
      const ia = T.sign.v(apex[0], apex[1], apex[2], ...flipn, ...uvAt(A[0] + 8, A[1] + 8), [1, 1, 1]);
      const ib = T.sign.v(p0[0], p0[1], p0[2], ...flipn, ...uvAt(A[0] + 2, A[1] + 8), [1, 1, 1]);
      const ic = T.sign.v(p1[0], p1[1], p1[2], ...flipn, ...uvAt(A[0] + 14, A[1] + 8), [1, 1, 1]);
      T.sign.tri(ia, ib, ic, ...flipn);
    }
  }

  // The original shop path draws from the building's random stream (shop glass colours, sign band, garden, shrubs).
  // Later parts of the building (dormers, chimneys) read the same stream, so Newbury takes the same number of draws.
  // Newbury shopfronts are drawn from their own seeded streams, but the shared per-building stream `r` must be used up
  // exactly as the generic shop path and garden used it, or the dormers and chimneys drawn after it would change.
  function burnShop(r, parts) { for (let i = 0; i < parts; i++) { r(); r(); r(); } }
  function burnGarden(r, F, e, g) {
    if (g < 1.2) return;
    r();
    // shop streets have no doors or bays in the generic path, so no shrub is ever skipped
    for (let k = 0; k < Math.floor(e.l / 3.5); k++) { r(); r(); r(); r(); r(); }
  }
  function dispose() { atlas.dispose(); signMat.dispose(); shopMat.dispose(); }
  void GB; void turned; void P_UNUSED;
  return { materials, planModule, shopOps, storefront, flat, fasciaAndAwnings, forecourt, blockBase, cornerWrap, wrapSpan, wrapGround, burnShop, burnGarden, dispose };
}
const P_UNUSED = 0;
