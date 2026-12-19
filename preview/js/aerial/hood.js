import { circle } from './kit.js';
import { glowMat } from './seaport-glow.js';

// The Hood Milk Bottle, Hood Milk Bottle Plaza on Fort Point Channel (Arthur Gagner, 1933; moved here in 1977): a 12.2 m (40 ft) tall
// white wooden bottle, 5.5 m (18 ft) across, that is a take-away shop. A red dished cap, the red oval "Hood" label, a ring of red
// awnings and small white sash windows round the foot. Height and footprint: OpenStreetMap way 244444290 (12.2 m, 5.8 m ring);
// outline of the body read off the straight-on photograph (_review/seaport/refs/hood/Hood_Milk_Bottle_54960892944_.jpg, 137 px a metre).
const BX = -385.6, BZ = -183.7;
const FACE = [-.6, .8];                                         // the label faces south-south-west (azimuth 217 degrees): it sits centred toward the camera of Boston_Hood_Milk_Bottle_June_2026.jpg
// radius against height of the body (m) and of the red cap
const BODY = [[0, 2.75], [.12, 2.8], [.3, 2.75], [4.1, 2.75], [5, 2.72], [5.8, 2.66], [6.7, 2.5], [7.6, 2.25], [8.2, 1.95], [8.7, 1.72], [9.3, 1.58], [9.9, 1.53]];
const CAP = [[9.8, 1.58], [10.2, 1.7], [10.8, 1.86], [11.4, 1.97], [11.95, 2], [12.2, 1.9], [12.2, 1.55], [11.9, 1.4], [11.8, 0]];
const RED = '#c92128', AWN = '#b81f27', WHITE = '#f1efe9';

let label = null;
function labelTexture(T) {
  if (label) return label;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 284;
  const g = cv.getContext('2d');
  g.fillStyle = RED; g.beginPath(); g.ellipse(256, 142, 252, 138, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.font = 'bold 150px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('Hood', 262, 150);
  label = new T.CanvasTexture(cv);
  label.colorSpace = T.SRGBColorSpace; label.anisotropy = 8;
  return label;
}

export const hood = [{
  name: 'Hood Milk Bottle', home: 'seaport', wide: true, anchor: [BX, BZ], height: 12.2, outline: [circle(BX, BZ, 2.9, 16)], error: [.12, .6, 2.2],
  build(k) {
    const T = k.T, lod = k.lod, seg = [40, 20, 10][lod], G = .15;
    const lathe = (pts, mat) => {
      const m = new T.Mesh(new T.LatheGeometry(pts.map(([y, r]) => new T.Vector2(r, y + G)), seg), mat);
      m.position.set(BX, 0, BZ); m.castShadow = m.receiveShadow = true; k.extras.push(m);
    };
    // lit from below by floodlights at night: a little warm emission on the white and the red
    lathe(BODY.map(([y, r]) => [y, r]), glowMat(T, 'hood-white', { color: WHITE, emissive: '#fff0d6', day: 0, night: .42, roughness: .5 }));
    lathe(CAP, glowMat(T, 'hood-red', { color: RED, emissive: '#c01810', day: 0, night: .3, roughness: .42 }));
    // the label: a curved decal wrapped on the body, 3.6 m across and 2 m tall, over the seam
    if (lod < 2) {
      const span = 3.6 / 2.75, face = Math.atan2(FACE[0], FACE[1]);
      const geo = new T.CylinderGeometry(2.7, 2.78, 2.0, 24, 1, true, face - span / 2, span);
      const m = new T.Mesh(geo, glowMat(T, 'hood-label', { color: '#ffffff', map: labelTexture(T), emissive: '#ffffff', day: 0, night: .5, roughness: .45 }));
      m.material.transparent = true; m.material.alphaTest = .4;
      m.position.set(BX, 4.8 + G, BZ); m.scale.set(1.012, 1, 1.012); m.castShadow = false; m.receiveShadow = true; k.extras.push(m);
    }
    if (lod > 1) return;
    // ---- awnings and windows round the foot ----
    const n = 9, step = Math.PI * 2 / n, base = Math.atan2(FACE[0], FACE[1]);
    for (let i = 0; i < n; i++) {
      const a = base + (i - 4 + .5) * step, half = step * .38, R0 = 2.77, R1 = 3.7;
      const dir = ang => [Math.sin(ang), Math.cos(ang)];
      const pt = (ang, r, y) => [BX + dir(ang)[0] * r, y, BZ + dir(ang)[1] * r];
      const mid = dir(a);
      // red awning: sloped top, scalloped front is left out at this size
      k.poly([pt(a - half, R0, 2.55), pt(a + half, R0, 2.55), pt(a + half * 1.12, R1, 1.88), pt(a - half * 1.12, R1, 1.88)], AWN, 0, [mid[0] * .55, 1, mid[1] * .55]);
      k.poly([pt(a - half * 1.12, R1, 1.88), pt(a + half * 1.12, R1, 1.88), pt(a + half * 1.12, R1 - .05, 1.55), pt(a - half * 1.12, R1 - .05, 1.55)], AWN, 0, [mid[0], 0, mid[1]]);
      for (const s of [-1, 1]) k.poly([pt(a + s * half, R0, 2.55), pt(a + s * half * 1.12, R1, 1.88), pt(a + s * half * 1.12, R1 - .05, 1.55)], '#9d1a22', 0, [s * Math.cos(a), 0, -s * Math.sin(a)]);
      // sash window: white frame, dark glass, a sill
      const w2 = .42, ang = w2 / 2.75;
      k.poly([pt(a - ang, 2.8, .82), pt(a + ang, 2.8, .82), pt(a + ang, 2.8, 1.78), pt(a - ang, 2.8, 1.78)], '#f3f1ec', 0, [mid[0], 0, mid[1]]);
      const g2 = ang * .76;
      k.poly([pt(a - g2, 2.82, .95), pt(a + g2, 2.82, .95), pt(a + g2, 2.82, 1.68), pt(a - g2, 2.82, 1.68)], '#2b3640', 0, [mid[0], 0, mid[1]]);
      k.poly([pt(a - g2, 2.82, 1.31), pt(a + g2, 2.82, 1.31), pt(a + g2, 2.825, 1.35), pt(a - g2, 2.825, 1.35)], '#f3f1ec', 0, [mid[0], 0, mid[1]]);
      k.poly([pt(a - ang * 1.15, 2.95, .8), pt(a + ang * 1.15, 2.95, .8), pt(a + ang * 1.15, 2.8, .86), pt(a - ang * 1.15, 2.8, .86)], '#e8e5de', 0, [mid[0], .4, mid[1]]);
    }
  },
}];
