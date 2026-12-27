// Chinatown street identity: Beach Street, Tyler Street, Harrison Avenue and Knapp Street (the stretch inside the district) only.
//   frontage(district, road, p0, p1)  buildings.js asks this per facade; true means a shopfront row (no stoop, lawn or fence).
//   createChinatown(T, world, {streets, mobile}) -> { group }  bilingual shop signs (fascia and blade), awnings, red lanterns strung across
//     Beach Street, pagoda street lamps (they replace the plain lamps in the area) and pagoda phone booths. Lit at night through js/night.js.
// Shop names are generic (no real trademarks). Photos: _refs/photos/chinatown (SOURCES.txt).
import { onTod } from './night.js';
import { chinatown as gate } from './aerial/chinatown.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';

const STREETS = new Set(['Beach Street', 'Tyler Street', 'Harrison Avenue', 'Knapp Street']);
// The part of the Chinatown map that is the neighbourhood: west of the Surface Road and the gate, north of the Kneeland Street block.
const BOX = [-300, -20, -310, -125];   // x0, x1, z0, z1 in the Chinatown frame
const inBox = (x, z) => x > BOX[0] && x < BOX[1] && z > BOX[2] && z < BOX[3];
export const frontage = (district, road, p0, p1) => district === 'chinatown' && STREETS.has(road) && inBox((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2);

const SY = .15;
const FONT = '"Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Noto Sans SC","SimHei","Heiti SC",sans-serif';
// generic names: [Chinese, English, background, text, accent]
const NAMES = [
  ['幸運園', 'LUCKY GARDEN', '#a3141b', '#ffd96a', '#ffffff'], ['翡翠宮', 'JADE PALACE RESTAURANT', '#10573a', '#ffe28a', '#ffffff'],
  ['金龍酒樓', 'GOLDEN DRAGON', '#1b1b1d', '#f2c14e', '#ffffff'], ['福運麵家', 'FORTUNE NOODLE HOUSE', '#c4281c', '#fff2c4', '#ffd96a'],
  ['龍記餅店', 'DRAGON BAKERY', '#f1e3b8', '#a3141b', '#1b1b1d'], ['茶樓', 'TEA HOUSE', '#2b4a36', '#f5deb3', '#ffffff'],
  ['參茸藥行', 'HERBS AND GINSENG', '#7b1d1d', '#f4d27a', '#ffffff'], ['越南粉', 'PHO GARDEN', '#d9a32a', '#7b1111', '#1b1b1d'],
  ['海鮮', 'SEAFOOD MARKET', '#0f4a6b', '#ffffff', '#ffd96a'], ['點心', 'DIM SUM HOUSE', '#b5211e', '#ffe9a6', '#ffffff'],
  ['燒味', 'ROAST DUCK AND PORK', '#8a1414', '#ffd96a', '#ffffff'], ['珍珠奶茶', 'BUBBLE TEA', '#f4efe2', '#c4281c', '#2b4a36'],
  ['新鮮蔬果', 'FRESH PRODUCE', '#2e7d32', '#fff8d6', '#ffffff'], ['旅行社', 'TRAVEL AGENCY', '#1d3b6e', '#fff3c0', '#ffffff'],
  ['銀行', 'COMMUNITY BANK', '#14532d', '#f3e3a0', '#ffffff'], ['雜貨', 'ASIAN GROCERY', '#c63d1f', '#fff2c4', '#ffffff'],
];
const VERT = [['龍鳳', 'DRAGON'], ['福祿壽', 'FORTUNE'], ['茶餐廳', 'CAFE'], ['海鮮酒家', 'SEAFOOD'], ['藥材', 'HERBS'], ['金記', 'GOLD'], ['粥麵', 'NOODLES'], ['點心', 'DIM SUM']];
const AWN = [['#b3201f', '#f4ecd8'], ['#1f6b3f', '#f4ecd8'], ['#d9a32a', '#a3141b'], ['#1d3b6e', '#f4ecd8']];

const rnd = seed => { let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0) / 4294967296); };

export function createChinatown(T, world, { streets, mobile = false } = {}) {
  const group = new T.Group(); group.name = 'Chinatown';
  for (const ring of gate[0].outline) world.addObstacle?.(ring);   // the gate's columns and lions
  for (const o of world.ghostObstacles || []) o.minH = 99;        // stoops and fences the shopfronts dropped: buildings.js kept them for the tree/lamp layout only
  const lit = [];                         // materials that glow at night: [material, base, night]
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = mobile ? 2 : 8; return t; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const mat = (map, night = .5, extra = {}) => {
    const m = new T.MeshStandardMaterial({ map, roughness: .6, metalness: 0, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .0, ...extra });
    lit.push([m, 0, night, .8 + lit.length * .137 % .5]); return m;
  };

  // ---- sign textures ----
  const fascia = NAMES.map(([zh, en, bg, fg, ac]) => {
    const [c, g] = canvas(1024, 128);
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 128);
    g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(7, 7, 1010, 114);
    g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillStyle = fg; g.font = `bold 92px ${FONT}`; g.fillText(zh, 270, 68, 480);
    g.fillStyle = ac; g.font = `bold ${en.length > 16 ? 40 : 52}px Arial,sans-serif`; g.fillText(en, 720, 66, 520);
    return mat(tex(c), .55);
  });
  const blade = VERT.map(([zh, en], i) => {
    const [c, g] = canvas(128, 384);
    g.fillStyle = i % 3 === 1 ? '#1b1b1d' : '#a3141b'; g.fillRect(0, 0, 128, 384);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 5; g.strokeRect(6, 6, 116, 372);
    g.fillStyle = '#ffd96a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = [...zh].length, step = Math.min(78, 290 / n);
    g.font = `bold ${step * .85}px ${FONT}`;
    [...zh].forEach((ch, k) => g.fillText(ch, 64, 16 + step * (k + .5)));
    g.font = 'bold 20px Arial,sans-serif'; g.fillStyle = '#ffffff'; g.fillText(en, 64, 362, 110);
    return mat(tex(c), .5);
  });
  const awnings = AWN.map(([a, b]) => {
    const [c, g] = canvas(128, 64);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 16, 0, 16, 64); }
    return new T.MeshStandardMaterial({ map: tex(c), roughness: .85, side: T.DoubleSide });
  });

  // ---- geometry builders (one merged mesh per material) ----
  const buckets = new Map();
  const bucket = m => buckets.get(m) || buckets.set(m, { p: [], n: [], uv: [], i: [] }).get(m);
  // A quad whose front faces `n`: centre (x,y,z), width w along the viewer's right, height h, optional uv rect.
  function quad(m, x, y, z, n, w, h, uv = [0, 0, 1, 1]) {
    const b = bucket(m), r = [n[1], -n[0]], k = b.p.length / 3;
    for (const [s, t, u, v] of [[-1, -1, uv[0], uv[1]], [1, -1, uv[2], uv[1]], [1, 1, uv[2], uv[3]], [-1, 1, uv[0], uv[3]]]) {
      b.p.push(x + r[0] * s * w / 2, y + t * h / 2, z + r[1] * s * w / 2); b.n.push(n[0], 0, n[1]); b.uv.push(u, v);
    }
    b.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  // an arbitrary quad of four points with normal nn
  function poly4(m, pts, nn, uvs) {
    const b = bucket(m), k = b.p.length / 3;
    pts.forEach((p, j) => { b.p.push(...p); b.n.push(...nn); b.uv.push(...uvs[j]); });
    b.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const flat = (color, rough = .7) => new T.MeshStandardMaterial({ color, roughness: rough, side: T.DoubleSide });
  const woodM = flat('#3a2418'), goldM = flat('#c9a24a', .4);

  // ---- the shopfronts ----
  const facades = (world.facades || []).filter(f => STREETS.has(f.road) && inBox((f.p0[0] + f.p1[0]) / 2, (f.p0[1] + f.p1[1]) / 2));
  const shops = [];
  for (const f of facades) {
    if (f.sealed) continue;
    const L = f.length ?? Math.hypot(f.p1[0] - f.p0[0], f.p1[1] - f.p0[1]);
    if (L < 4.6) continue;
    const n = f.out, R = [n[1], -n[0]], mid = [(f.p0[0] + f.p1[0]) / 2, (f.p0[1] + f.p1[1]) / 2];
    const rd = rnd(Math.round(f.p0[0] * 10) * 7919 + Math.round(f.p0[1] * 10));
    const nShop = Math.max(1, Math.round(L / 7.5)), w = L / nShop;
    for (let s = 0; s < nShop; s++) {
      const t = -L / 2 + w * (s + .5), cx = mid[0] + R[0] * t, cz = mid[1] + R[1] * t;
      const shop = { cx, cz, n, R, w, tall: (f.height || 12) > 7, rd: rd(), v: Math.floor(rd() * NAMES.length), road: f.road };
      shops.push(shop);
      // fascia sign on the board over the shop window (the board is at 3.3 to 3.9 m)
      quad(fascia[shop.v], cx + n[0] * .17, SY + 3.45, cz + n[1] * .17, n, Math.min(w - .6, 5.4), .56, [0, 0, 1, 1]);
      // awning over the window on about half of the shops
      if (rd() < .55) {
        const a = awnings[Math.floor(rd() * AWN.length)], aw = w - .9, reach = 1.15, y0 = SY + 3.08, y1 = SY + 2.62;
        const o0 = .1, o1 = o0 + reach, hx = R[0] * aw / 2, hz = R[1] * aw / 2;
        const A = [cx - hx + n[0] * o0, y0, cz - hz + n[1] * o0], B = [cx + hx + n[0] * o0, y0, cz + hz + n[1] * o0];
        const C = [cx + hx + n[0] * o1, y1, cz + hz + n[1] * o1], D = [cx - hx + n[0] * o1, y1, cz - hz + n[1] * o1];
        const up = [n[0] * (y0 - y1), reach, n[1] * (y0 - y1)], l = Math.hypot(...up);
        poly4(a, [A, B, C, D], up.map(x => x / l), [[0, 1], [1, 1], [1, 0], [0, 0]]);
        const D2 = [D[0], y1 - .22, D[2]], C2 = [C[0], y1 - .22, C[2]];     // front valance
        poly4(a, [D, C, C2, D2], [n[0], 0, n[1]], [[0, .2], [1, .2], [1, 0], [0, 0]]);
        shop.awning = true;
      }
      // vertical blade sign hanging from the second floor at one end of the shop
      if (shop.tall && rd() < .75) {
        const side = rd() < .5 ? -1 : 1, bt = t + side * (w / 2 - .5), bx = mid[0] + R[0] * bt, bz = mid[1] + R[1] * bt, d = .7 + rd() * .15;
        const m = blade[Math.floor(rd() * VERT.length)], by = SY + 5.2 + rd() * .5;
        for (const sd of [-1, 1]) quad(m, bx + n[0] * d + R[0] * sd * .03, by, bz + n[1] * d + R[1] * sd * .03, [R[0] * sd, R[1] * sd], .72, 2.3);
        // the bracket back to the wall
        quad(woodM, bx + n[0] * d / 2, by + 1.1, bz + n[1] * d / 2, R, d, .06);
      }
    }
  }
  for (const [m, b] of buckets) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2));
    g.setIndex(b.i);
    const mesh = new T.Mesh(g, m); mesh.name = 'Chinatown shop signs'; mesh.castShadow = false; mesh.receiveShadow = false; group.add(mesh);
  }

  // ---- red lanterns strung across Beach Street ----
  const lanternGeo = (() => {
    const body = new T.SphereGeometry(.2, 10, 8); body.scale(1, 1.25, 1); body.translate(0, -.28, 0);
    const colour = (g, r, gr, b) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([r, gr, b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
    const capA = new T.CylinderGeometry(.07, .07, .05, 8); capA.translate(0, -.03, 0);
    const capB = new T.CylinderGeometry(.06, .06, .05, 8); capB.translate(0, -.62, 0);
    const tassel = new T.CylinderGeometry(.01, .02, .22, 5); tassel.translate(0, -.75, 0);
    return mergeGeometries([colour(body.toNonIndexed(), .85, .08, .06), colour(capA.toNonIndexed(), .8, .65, .2), colour(capB.toNonIndexed(), .8, .65, .2), colour(tassel.toNonIndexed(), .85, .65, .2)]);
  })();
  const lanternMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0xff2a10, emissiveIntensity: .05 });
  lit.push([lanternMat, .05, 1.1]);
  const strings = [], lanterns = [], wire = [];
  {
    const lineHits = (x, z, d, side) => { for (let s = 1.5; s < 16; s += .5) { const px = x + d[0] * s * side, pz = z + d[1] * s * side; if (world.buildingAt?.(px, pz)) return s - .15; } return null; };
    // walk along Beach Street west of the gate, one string about every 24 m, between the walls of the buildings on both sides
    let last = null;
    const along = facades.filter(f => f.road === 'Beach Street' && (f.p0[0] + f.p1[0]) / 2 < -76).map(f => [(f.p0[0] + f.p1[0]) / 2, (f.p0[1] + f.p1[1]) / 2]).sort((p, q) => p[0] - q[0]);
    for (const [fx, fz] of along) {
      const rp = world.nearestRoadPoint?.(fx, fz, 'Beach Street');
      if (!rp || rp.dist > 14 || !inBox(rp.x, rp.z)) continue;
      if (last && last.some(q => Math.hypot(rp.x - q[0], rp.z - q[1]) < 22)) continue;
      const d = [-rp.dir[1], rp.dir[0]], a = lineHits(rp.x, rp.z, d, 1), b = lineHits(rp.x, rp.z, d, -1);
      if (a == null || b == null || a + b > 26 || a + b < 6) continue;
      (last ||= []).push([rp.x, rp.z]);
      strings.push({ x: rp.x, z: rp.z, d, a, b });
    }
    for (const s of strings) {
      const A = [s.x + s.d[0] * s.a, s.z + s.d[1] * s.a], B = [s.x - s.d[0] * s.b, s.z - s.d[1] * s.b], len = Math.hypot(A[0] - B[0], A[1] - B[1]);
      const hy = SY + 6.4, sag = .8 + len * .03, N = Math.max(8, Math.round(len / .6));
      const at = t => [A[0] + (B[0] - A[0]) * t, hy - sag * 4 * t * (1 - t), A[1] + (B[1] - A[1]) * t];
      for (let i = 0; i < N; i++) { const p = at(i / N), q = at((i + 1) / N); wire.push(...p, ...q); }
      const nL = Math.max(3, Math.round(len / 1.7));
      for (let i = 0; i < nL; i++) { const t = (i + .5) / nL, p = at(t); lanterns.push([p[0], p[1] - .02, p[2]]); }
    }
    if (wire.length) {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(wire, 3));
      const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x1a1a1a })); l.name = 'Lantern strings'; group.add(l);
    }
    if (lanterns.length) {
      const im = new T.InstancedMesh(lanternGeo, lanternMat, lanterns.length), m4 = new T.Matrix4();
      lanterns.forEach((p, i) => im.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2])));
      im.name = 'Red lanterns'; im.frustumCulled = false; group.add(im);
    }
  }

  // ---- pagoda street lamps: they take the place of the plain lamps on these streets ----
  const pagoda = (() => {
    const col = (g, c) => { g = g.toNonIndexed(); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
    const part = (geo, y, c, ry = 0) => { geo.rotateY(ry); geo.translate(0, y, 0); return col(geo, c); };
    const dkgreen = [.07, .2, .12], green = [.1, .45, .27], red = [.62, .09, .07], gold = [.8, .62, .2];
    const iron = mergeGeometries([
      part(new T.CylinderGeometry(.075, .1, 3.0, 10), 1.5, dkgreen), part(new T.CylinderGeometry(.14, .17, .35, 10), .18, dkgreen),
      part(new T.BoxGeometry(.5, .05, .5), 3.02, red, Math.PI / 4), part(new T.BoxGeometry(.04, .9, .04), 3.4, red),
      part(new T.CylinderGeometry(.18, .66, .2, 4, 1), 3.86, green, Math.PI / 4), part(new T.CylinderGeometry(.1, .42, .18, 4, 1), 4.08, green, Math.PI / 4),
      part(new T.CylinderGeometry(.02, .22, .16, 4, 1), 4.24, green, Math.PI / 4), part(new T.SphereGeometry(.07, 8, 6), 4.38, gold),
      ...[[.18, .18], [-.18, .18], [.18, -.18], [-.18, -.18]].map(([x, z]) => { const g = new T.BoxGeometry(.04, .62, .04); g.translate(x, 3.36, z); return col(g, red); }),
    ]);
    const glass = new T.BoxGeometry(.34, .6, .34); glass.translate(0, 3.36, 0);
    return { iron, glass: glass.toNonIndexed() };
  })();
  const pagodaIron = new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .25 });
  const pagodaGlass = new T.MeshStandardMaterial({ color: 0xffd7a0, roughness: .4, emissive: 0xffb050, emissiveIntensity: .5 });
  lit.push([pagodaGlass, .5, 6]);
  const lampSpots = [];
  if (streets?.lamps) {
    const keep = [];
    for (const l of streets.lamps) {
      const rp = inBox(l.x, l.z) && world.nearestRoadPoint?.(l.x, l.z);
      if (rp && STREETS.has(rp.name) && rp.dist < 16) lampSpots.push(l); else keep.push(l);
    }
    streets.lamps.length = 0; streets.lamps.push(...keep);
  }
  if (lampSpots.length) {
    const a = new T.InstancedMesh(pagoda.iron, pagodaIron, lampSpots.length), b = new T.InstancedMesh(pagoda.glass, pagodaGlass, lampSpots.length), m4 = new T.Matrix4();
    lampSpots.forEach((l, i) => { m4.makeTranslation(l.x, l.y, l.z); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); });
    a.name = b.name = 'Pagoda lamps'; a.frustumCulled = b.frustumCulled = false; a.castShadow = !mobile; group.add(a, b);
  }

  // ---- pagoda phone booths near the junctions ----
  const booths = [];
  for (const [A, B] of [['Beach Street', 'Tyler Street'], ['Beach Street', 'Harrison Avenue'], ['Tyler Street', 'Kneeland Street'], ['Harrison Avenue', 'Knapp Street']]) {
    const j = world.junctionOf?.(A, B);
    if (!j) continue;
    let best = null;
    for (const s of shops) { const d = Math.hypot(s.cx - j.x, s.cz - j.z); if (d > 6 && d < 45 && s.w > 5.5 && (!best || d < best.d)) best = { s, d }; }
    if (best) booths.push({ x: best.s.cx + best.s.n[0] * 1.6, z: best.s.cz + best.s.n[1] * 1.6, n: best.s.n });
  }
  if (booths.length) {
    const box = (w, h, d, y, c) => { let g = new T.BoxGeometry(w, h, d); g.translate(0, y, 0); g.deleteAttribute('uv'); g = g.toNonIndexed(); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
    const cone = (r0, r1, h, y, c) => { let g = new T.CylinderGeometry(r1, r0, h, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, y, 0); g.deleteAttribute('uv'); g = g.toNonIndexed(); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
    const red = [.62, .09, .07], green = [.1, .45, .27], gold = [.8, .62, .2], dark = [.1, .1, .11];
    const parts = [box(.95, .15, .95, .075, dark), box(.1, 2.2, .1, 1.1, red), ...[[-.42, -.42], [.42, -.42], [-.42, .42], [.42, .42]].map(([x, z]) => { const g = box(.08, 2.1, .08, 1.1, red); g.translate(x, 0, z); return g; }),
      box(1.0, .12, 1.0, 2.2, red), cone(.85, .6, .16, 2.35, green), cone(.62, .36, .16, 2.55, green), cone(.34, .04, .16, 2.72, green), box(.06, .06, .06, 2.85, gold),
      box(.86, .18, .02, 2.05, gold)];
    const shell = mergeGeometries(parts);
    const glassG = new T.BoxGeometry(.8, 1.6, .8); glassG.translate(0, 1.1, 0);
    const glassM = new T.MeshStandardMaterial({ color: 0xa8c8c0, transparent: true, opacity: .28, roughness: .1, side: T.DoubleSide });
    const sMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .55 });
    booths.forEach(b => {
      const h = new T.Group(); h.position.set(b.x, SY, b.z); h.rotation.y = Math.atan2(b.n[0], b.n[1]);
      h.add(new T.Mesh(shell, sMat), new T.Mesh(glassG, glassM));
      const [c, g] = canvas(256, 64); g.fillStyle = '#a3141b'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ffd96a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 40px ${FONT}`; g.fillText('電話', 70, 34); g.font = 'bold 26px Arial,sans-serif'; g.fillText('PHONE', 182, 34);
      const sm = mat(tex(c), .6), sg = new T.PlaneGeometry(.8, .2); const s1 = new T.Mesh(sg, sm); s1.position.set(0, 2.05, .51); const s2 = s1.clone(); s2.position.z = -.51; s2.rotation.y = Math.PI; h.add(s1, s2);
      group.add(h);
      world.addObstacle?.([[b.x - .5, b.z - .5], [b.x + .5, b.z - .5], [b.x + .5, b.z + .5], [b.x - .5, b.z + .5]]);
    });
  }

  onTod('chinatown-street', cur => {
    for (const [m, base, nightVal, shut = 2] of lit) m.emissiveIntensity = (base + (nightVal - base) * cur.night) * (1 - .8 * Math.min(1, Math.max(0, (cur.late - shut) / .04)));
  });
  group.userData.stats = { shops: shops.length, strings: strings.length, lanterns: lanterns.length, lamps: lampSpots.length, booths: booths.length };
  return { group, stats: group.userData.stats };
}
