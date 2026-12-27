// The Citgo sign over Kenmore Square (660 Beacon St). References: Wikimedia Commons, see _review/fenway/SOURCES.txt.
// A 60 ft (18.3 m) rounded-square double-sided box: white face with fine horizontal ribs, a red triangle drawn as a
// three-sided pyramid, blue CITGO letters, everything outlined in LED tube. It stands on a black steel lattice tower
// on the roof, with a catwalk under the face and a service column up its side.
// citgoSign(THREE, feature, kit) draws the lattice into kit.g (a GB for metal) and returns the face meshes;
// setCitgoGlow(0..1) lights the faces (0 by day, 1 at night).
import { onTod } from './night.js';
import { share } from './squeeze.js';
let faceMat = null, texture = null;
export const setCitgoGlow = night => { if (faceMat) faceMat.emissiveIntensity = .35 + 1.6 * night; };

function paint(THREE) {
  const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d');
  g.fillStyle = '#f7f7f3'; g.fillRect(0, 0, S, S);
  g.fillStyle = '#d9d9d2'; for (let y = 6; y < S; y += 14) g.fillRect(0, y, S, 2);               // the ribbed white panels
  const apex = [512, 112], bl = [182, 684], br = [842, 684], mid = [512, 536];
  const tri = (a, b, c, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.closePath(); g.fill(); };
  tri(apex, bl, mid, '#f0482d'); tri(apex, br, mid, '#bb1d15'); tri(bl, br, mid, '#d92b1c');   // lit left face, shaded right face, base
  g.strokeStyle = '#ff8d73'; g.lineWidth = 7; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...apex); g.lineTo(...bl); g.lineTo(...br); g.closePath(); g.stroke();                // LED outline of the triangle
  g.beginPath(); g.moveTo(...apex); g.lineTo(...mid); g.moveTo(...bl); g.lineTo(...mid); g.moveTo(...br); g.lineTo(...mid); g.lineWidth = 4; g.stroke();
  g.font = 'bold 250px "Arial Black", Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = '#0e3170'; g.strokeText('CITGO', 512, 828, 900);
  g.fillStyle = '#1f5db4'; g.fillText('CITGO', 512, 828, 900);
  g.lineWidth = 4; g.strokeStyle = '#8fb8ff'; g.strokeText('CITGO', 512, 828, 880);                              // LED tube on the letters
  g.strokeStyle = '#8fb8ff'; g.lineWidth = 8; const r = 130, m = 22;                                            // and round the border
  g.beginPath(); g.moveTo(m + r, m); g.arcTo(S - m, m, S - m, S - m, r); g.arcTo(S - m, S - m, m, S - m, r); g.arcTo(m, S - m, m, m, r); g.arcTo(m, m, S - m, m, r); g.closePath(); g.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return share(t);
}

function roundRect(THREE, hw, hh, r) {
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0); s.lineTo(hw, hh - r); s.absarc(hw - r, hh - r, r, 0, Math.PI / 2);
  s.lineTo(-hw + r, hh); s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI); s.lineTo(-hw, -hh + r); s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

export function citgoSign(THREE, f, { SY = 0, g, lin = h => h, mobile = false, rot = 0 }) {
  const s = f.size, T = 1.5, border = .45, vc = f.y1 - s / 2, foot = 21, deck = f.y1 - s - .35;
  const a = (90 - f.bearing - rot) * Math.PI / 180, nx = Math.cos(a), nz = -Math.sin(a), rx = nz, rz = -nx;   // face normal and its right-hand side
  const P = (u, v, w) => [f.x + rx * u + nx * w, SY + v, f.z + rz * u + nz * w];
  const out = [];
  if (!texture) texture = paint(THREE);
  const inner = s - border * 2;
  texture.repeat.set(1 / inner, 1 / inner); texture.offset.set(.5, .5);
  faceMat ??= new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: 0xffffff, emissiveIntensity: .3, roughness: .55, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  onTod('citgo-sign', cur => setCitgoGlow(cur.night));   // the real sign burns all night
  const frame = new THREE.Group(); frame.name = 'lm-citgo-sign';
  frame.position.set(f.x, SY + vc, f.z); frame.rotation.y = Math.atan2(nx, nz);
  const slab = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(THREE, s / 2, s / 2, 2.8), { depth: T, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, bevelSegments: 1, curveSegments: mobile ? 6 : 12 }), new THREE.MeshStandardMaterial({ color: 0x2a2d32, roughness: .6, metalness: .3 }));
  slab.geometry.translate(0, 0, -T / 2);
  frame.add(slab);
  const faceGeo = new THREE.ShapeGeometry(roundRect(THREE, inner / 2, inner / 2, 2.3), mobile ? 6 : 12);
  const front = new THREE.Mesh(faceGeo, faceMat); front.position.z = T / 2 + .14;
  const back = new THREE.Mesh(faceGeo, faceMat); back.position.z = -T / 2 - .14; back.rotation.y = Math.PI;
  frame.add(front, back);
  out.push(frame);

  // ---- steel: black lattice tower, catwalk, side column ----
  const col = lin('#212327');
  const beam = (A, B, w) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d); if (L < .02) return;
    const fw = d.map(v => v / L), up = Math.abs(fw[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    let sd = cr(fw, up); const l = Math.hypot(...sd); sd = sd.map(v => v / l); const td = cr(sd, fw), h = w / 2;
    const at = (p, i, j) => [p[0] + (sd[0] * i + td[0] * j) * h, p[1] + (sd[1] * i + td[1] * j) * h, p[2] + (sd[2] * i + td[2] * j) * h];
    const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [p, q] = [C[i], C[(i + 1) % 4]], n = [0, 1, 2].map(k => sd[k] * (p[0] + q[0]) + td[k] * (p[1] + q[1])); g.poly([at(A, ...p), at(B, ...p), at(B, ...q), at(A, ...q)], col, 0, n); }
  };
  const bx = 4.9, bz = 1.35, step = 3.1;
  const legs = [[-bx, -bz], [bx, -bz], [bx, bz], [-bx, bz]];
  for (const [u, w] of legs) beam(P(u, foot, w), P(u, deck, w), .4);
  let v = foot;
  for (let n = 0; v < deck - .1; n++) {
    const v2 = Math.min(deck, v + step);
    for (let c = 0; c < 4; c++) {
      const [u0, w0] = legs[c], [u1, w1] = legs[(c + 1) % 4];
      beam(P(u0, v2, w0), P(u1, v2, w1), .16);
      beam(P(u0, n % 2 ? v : v2, w0), P(u1, n % 2 ? v2 : v, w1), .13);
    }
    v = v2;
  }
  // catwalk under the face, with a double rail
  const cw = s * .5 + 1.2, cd = 2.3;
  g.poly([P(-cw, deck, -cd), P(cw, deck, -cd), P(cw, deck, cd), P(-cw, deck, cd)], col, 0, [0, 1, 0]);
  g.poly([P(-cw, deck - .3, -cd), P(cw, deck - .3, -cd), P(cw, deck - .3, cd), P(-cw, deck - .3, cd)], col, 0, [0, -1, 0]);
  if (!mobile) {
    const ring = [[-cw, -cd], [cw, -cd], [cw, cd], [-cw, cd]];
    for (let i = 0; i < 4; i++) {
      const [u0, w0] = ring[i], [u1, w1] = ring[(i + 1) % 4], L = Math.hypot(u1 - u0, w1 - w0), n = Math.max(1, Math.round(L / 2.4));
      for (const hgt of [.55, 1.1]) beam(P(u0, deck + hgt, w0), P(u1, deck + hgt, w1), .08);
      for (let j = 0; j <= n; j++) { const t = j / n, u = u0 + (u1 - u0) * t, w = w0 + (w1 - w0) * t; beam(P(u, deck, w), P(u, deck + 1.1, w), .09); }
    }
  }
  // the service column on the left edge of the face, and guy wires to the roof
  const sx = -(s / 2 + .3), top = f.y1 + .2;
  for (const [du, dw] of [[-.7, -.7], [.7, -.7], [.7, .7], [-.7, .7]]) beam(P(sx + du, deck, dw), P(sx + du, top, dw), .2);
  for (let y = deck; y < top - 1; y += 2.6) { const y2 = Math.min(top, y + 2.6); beam(P(sx - .7, y, -.7), P(sx + .7, y2, -.7), .1); beam(P(sx + .7, y, .7), P(sx - .7, y2, .7), .1); beam(P(sx - .7, y2, -.7), P(sx - .7, y2, .7), .1); }
  if (!mobile) {
    for (const [u, w, ru, rw] of [[-bx, -bz, -bx - 4, -6], [bx, -bz, bx + 4, -6], [bx, bz, bx + 4, 6], [-bx, bz, -bx - 4, 6]]) beam(P(u, deck, w), P(ru, foot, rw), .05);
    for (const u of [-5.8, 0, 5.8]) beam(P(u, f.y1 - .4, -.2), P(u + (u < 0 ? -.8 : u > 0 ? .8 : 0), f.y1 + 1.8, -.2), .1);      // lightning rods along the top edge
  }
  return out;
}
