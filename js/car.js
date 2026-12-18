// Procedural Porsche 911 GT3 RS (991.2). Paste into index.html as-is (drop the `export`).
// Frame: +Z forward, +X left, +Y up, origin = CG on the ground.
// o = { aCG, bCG, trackF, trackR, Rf, Rr, lite }  ->  { group, body, wheels:[{steer, spin, r}], tailMat, materials }
// lite: coarser body for phones. Parts that share a material are merged at the end (about 30 draw calls, not 140).
export function createCar(THREE, BGU, o) {
  const sToZ = s => o.aCG + 1.0 - s;              // s = metres from the front bumper
  const zToS = z => o.aCG + 1.0 - z;

  // s, halfWidth, yBottom, yTopCentre, yTopEdge
  const BODY = [
    [0.000,0.62,0.24,0.44,0.42],[0.100,0.80,0.17,0.56,0.57],[0.350,0.88,0.15,0.64,0.73],
    [0.700,0.91,0.15,0.68,0.84],[1.000,0.92,0.15,0.72,0.88],[1.300,0.92,0.16,0.77,0.87],
    [1.620,0.91,0.17,0.86,0.88],[2.000,0.90,0.17,0.90,0.91],[2.600,0.91,0.17,0.92,0.93],
    [3.000,0.93,0.18,0.94,0.97],[3.453,0.95,0.18,0.96,1.00],[3.900,0.93,0.22,0.96,0.97],
    [4.250,0.92,0.28,0.94,0.92],[4.450,0.9,0.3,0.9,0.88],[4.557,0.86,0.32,0.86,0.84],
  ];
  // s, halfWidth, yBase, yRoof  (measured against the side photo: sill 0.90-0.96 m, roof 1.297 m)
  const CABIN = [
    [1.55,0.76,0.86,0.88],[1.85,0.74,0.88,1.12],[2.10,0.72,0.90,1.27],[2.45,0.72,0.91,1.297],
    [2.90,0.73,0.93,1.26],[3.40,0.74,0.95,1.13],[3.85,0.72,0.95,0.99],[4.20,0.70,0.92,0.95],
  ];

  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function resample(table, count) {
    const out = [], S0 = table[0][0], S1 = table[table.length - 1][0];
    for (let k = 0; k < count; k++) {
      const s = S0 + (S1 - S0) * k / (count - 1);
      let i = 0; while (i < table.length - 2 && table[i + 1][0] < s) i++;
      const p0 = table[Math.max(i - 1, 0)], p1 = table[i], p2 = table[i + 1], p3 = table[Math.min(i + 2, table.length - 1)];
      const t = (s - p1[0]) / (p2[0] - p1[0]), row = [s];
      for (let c = 1; c < p1.length; c++) { const a = p0[c], b = p1[c], q = p2[c], d = p3[c];
        row.push(0.5 * (2 * b + (-a + q) * t + (2 * a - 5 * b + 4 * q - d) * t * t + (-a + 3 * b - 3 * q + d) * t * t * t)); }
      out.push(row);
    }
    return out;
  }
  function rowAt(table, s) {                         // linear lookup, clamped
    if (s <= table[0][0]) return table[0];
    for (let i = 0; i < table.length - 1; i++) if (s <= table[i + 1][0]) {
      const a = table[i], b = table[i + 1], t = (s - a[0]) / (b[0] - a[0]);
      return a.map((v, c) => v + (b[c] - v) * t);
    }
    return table[table.length - 1];
  }
  function bodySection([, hw, yb, yc, ye], N) {
    const pts = [], n = 4, nb = 4, ymid = yb + 0.45 * (Math.min(yc, ye) - yb);
    for (let j = 0; j < N; j++) {
      const u = j / N * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u);
      const tuck = su < 0 ? 1 - 0.07 * Math.pow(-su, 0.7) : 1;
      const x = tuck * hw * Math.sign(cu) * Math.pow(Math.abs(cu), 2 / n);
      const y = su >= 0
        ? ymid + (yc + (ye - yc) * smooth(0.45, 0.88, Math.abs(x) / hw) - ymid) * Math.pow(su, 2 / n)
        : ymid - (ymid - yb) * Math.pow(-su, 2 / nb);
      pts.push([x, y]);
    }
    return pts;
  }
  function cabinSection([, hw, yb, yr], N) {
    const pts = [];
    for (let j = 0; j < N; j++) {
      const u = j / N * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u);
      const sx = Math.sign(cu) * Math.pow(Math.abs(cu), 0.5);
      if (su >= 0) { const k = Math.pow(su, 0.5); pts.push([hw * (1 - 0.2 * k) * sx, yb + (yr - yb) * k]); }
      else pts.push([hw * sx, yb - 0.02 * Math.pow(-su, 0.5)]);
    }
    return pts;
  }
  function loft(rows, sectionFn, N, keep) {
    const pos = [], rings = rows.map(r => sectionFn(r, N).map(([x, y]) => [x, y, sToZ(r[0])]));
    const push = (...ps) => { for (const p of ps) pos.push(p[0], p[1], p[2]); };
    // keep(tri, i, j): i = row index (-1 for end caps), j = segment index around the section
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < N; j++) {
      const a = rings[i][j], b = rings[i][(j + 1) % N], c = rings[i + 1][(j + 1) % N], d = rings[i + 1][j];
      for (const t of [[a, c, b], [a, d, c]]) if (!keep || keep(t, i, j)) push(...t);
    }
    for (const [r, front] of [[rings[0], true], [rings[rings.length - 1], false]]) {
      const cy = r.reduce((s, p) => s + p[1], 0) / N, ctr = [0, cy, r[0][2]];
      for (let j = 0; j < N; j++) { const a = r[j], b = r[(j + 1) % N]; const t = front ? [ctr, a, b] : [ctr, b, a];
        if (!keep || keep(t, -1, j)) push(...t); }
    }
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g = BGU.mergeVertices(g, 1e-4); g.computeVertexNormals(); return g;
  }
  const centroid = t => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, (t[0][2] + t[1][2] + t[2][2]) / 3];

  // ---------------- materials ----------------
  const M = {
    paint: new THREE.MeshPhysicalMaterial({ color: 0x7cc2e8, metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1118, metalness: 0, roughness: 0.04, envMapIntensity: 1.4 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: 0.55, metalness: 0.2 }),
    carbon: new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.35, metalness: 0.4 }),
    intake: new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.7, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.15, metalness: 1 }),
    tyre: new THREE.MeshStandardMaterial({ color: 0x1c1c1d, roughness: 0.86, side: THREE.DoubleSide }),
    rim: new THREE.MeshStandardMaterial({ color: 0xa4a7ab, roughness: 0.3, metalness: 0.85 }),
    nut: new THREE.MeshStandardMaterial({ color: 0xa01010, roughness: 0.35, metalness: 0.6 }),
    disc: new THREE.MeshStandardMaterial({ color: 0x5a5b5f, roughness: 0.42, metalness: 0.6 }),
    caliper: new THREE.MeshStandardMaterial({ color: 0xb01818, roughness: 0.4, metalness: 0.3 }),
    liner: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.95, side: THREE.DoubleSide }),
    tail: new THREE.MeshStandardMaterial({ color: 0x2a0404, emissive: 0x9a0808, emissiveIntensity: 1.2, roughness: 0.15 }),
    head: new THREE.MeshPhysicalMaterial({ color: 0xdfe8f0, emissive: 0xffffff, emissiveIntensity: 0.15, roughness: 0.05 }),
  };
  // shut lines drawn in the paint shader in body space (s from the front bumper, x across, y up): crisp at any distance
  M.paint.onBeforeCompile = sh => {
    sh.uniforms.uS0 = { value: o.aCG + 1.0 };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vObj;
uniform float uS0;
float gapLine(float d, float w) { float fw = max(fwidth(d), 1e-5); return 1.0 - smoothstep(w, w + fw, abs(d)); }
float inside(float v, float a, float b) { return step(a, v) * step(v, b); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float sGap = 0.0;
  {
    float s = uS0 - vObj.z, y = vObj.y, ax = abs(vObj.x), w = 0.0022;
    float side = step(0.6, ax), top = step(0.5, y);
    sGap = max(sGap, side * inside(y, 0.28, 0.93) * gapLine(s - (1.66 + 0.06 * (y - 0.3)), w));          // door front
    sGap = max(sGap, side * inside(y, 0.3, 0.92) * gapLine(s - (2.98 - 0.12 * (y - 0.3)), w));           // door rear
    sGap = max(sGap, side * inside(s, 1.66, 2.96) * gapLine(y - 0.29, w));                               // door bottom
    sGap = max(sGap, side * inside(s, 2.62, 2.78) * inside(y, 0.852, 0.884));                            // door handle recess
    sGap = max(sGap, top * inside(s, 0.3, 1.56) * gapLine(ax - 0.56, w));                                // front lid sides
    sGap = max(sGap, top * step(ax, 0.56) * gapLine(s - 0.3, w));                                        // front lid nose
    sGap = max(sGap, step(0.75, y) * inside(s, 3.95, 4.42) * gapLine(ax - 0.5, w));                      // engine lid sides
    sGap = max(sGap, step(0.75, y) * step(ax, 0.5) * gapLine(s - 4.42, w));                              // engine lid tail
    sGap = max(sGap, step(4.3, s) * step(ax, 0.9) * gapLine(y - 0.6, w));                                // rear bumper seam
    diffuseColor.rgb *= 1.0 - 0.94 * sGap;
  }`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.clearcoat *= 1.0 - sGap;\n  material.roughness = mix(material.roughness, 1.0, sGap);');
  };
  M.paint.customProgramCacheKey = () => 'gt3-paint-gaps';

  const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
  const add = (geo, mat, parent = body) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; parent.add(m); return m; };

  // ---------------- body shell with wheel arches ----------------
  const axles = [{ s: 1.0, R: o.Rf, half: o.trackF / 2 }, { s: 3.453, R: o.Rr, half: o.trackR / 2 }];
  const archGap = 0.035;
  const keepBody = t => { const [x, y, z] = centroid(t), s = zToS(z);
    return !(Math.abs(x) > 0.56 && axles.some(a => Math.hypot(s - a.s, y - a.R) < a.R + archGap)); };   // 0.56: clear of the 325 rear tyre's inner wall
  add(loft(resample(BODY, o.lite ? 170 : 320), bodySection, o.lite ? 96 : 160, keepBody), M.paint);
  for (const a of axles) for (const side of [1, -1]) {
    const hw = rowAt(BODY, a.s)[1];
    // upper half (it was the front half: a black wall down into the road, the arch open behind the tyre)
    const liner = add(new THREE.CylinderGeometry(a.R + 0.045, a.R + 0.045, 0.34, 40, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), M.liner);
    liner.position.set(side * (hw - 0.17), a.R, sToZ(a.s));
    const lip = add(new THREE.TorusGeometry(a.R + archGap + 0.008, 0.018, 8, 40, Math.PI).rotateY(Math.PI / 2), M.paint);
    lip.position.set(side * (hw - 0.03), a.R, sToZ(a.s));
  }

  // ---------------- greenhouse: painted roof/pillars + glass ----------------
  // Glass is chosen per mesh quad (row i, segment j), so every glass edge follows mesh lines exactly.
  // k = height fraction in the section (0 at the sill, 1 on the roof centre); xr = |x| / halfWidth.
  const cab = resample(CABIN, o.lite ? 80 : 150), CN = o.lite ? 96 : 160;
  const isGlass = (t, i, j) => {
    if (i < 0) return false;
    const s = (cab[i][0] + cab[i + 1][0]) / 2, u = (j + 0.5) / CN * Math.PI * 2, su = Math.sin(u);
    if (su <= 0) return false;
    const k = Math.sqrt(su), xr = Math.sqrt(Math.abs(Math.cos(u)));
    if (s < 2.06) return k > 0.1 && xr < 0.86;                                   // windscreen
    if (s > 3.45) return s < 4.08 && k > 0.2 && xr < 0.55;                       // rear screen
    const kTop = s < 2.9 ? 0.8 : 0.8 - 0.65 * smooth(2.9, 3.45, s);               // side window tapers into the C-pillar
    return k > 0.15 && k < kTop;                                                  // side windows
  };
  add(loft(cab, cabinSection, CN, (t, i, j) => !isGlass(t, i, j)), M.paint);
  add(loft(cab, cabinSection, CN, isGlass), M.glass);

  // ---------------- rear: wing, lights, valance, exhausts ----------------
  const tailZ = sToZ(4.557);
  const foil = new THREE.Shape();
  // cambered blade, 0.37 m chord, ~45 mm thick, with a Gurney lip on the trailing edge
  foil.moveTo(0, 0.004); foil.quadraticCurveTo(0.1, -0.032, 0.36, -0.014); foil.lineTo(0.368, 0.028); foil.lineTo(0.356, 0.03);
  foil.bezierCurveTo(0.24, 0.026, 0.07, 0.04, 0.004, 0.022); foil.quadraticCurveTo(-0.006, 0.012, 0, 0.004);
  const wingGeo = new THREE.ExtrudeGeometry(foil, { depth: 1.76, bevelEnabled: false, curveSegments: 12 })
    .translate(0, 0, -0.88).rotateY(Math.PI / 2).rotateX(7 * Math.PI / 180);
  const wing = add(wingGeo, M.carbon); wing.position.set(0, 1.3, sToZ(4.16));
  const plateShape = new THREE.Shape();             // endplate in (rearward, up)
  plateShape.moveTo(-0.02, -0.07); plateShape.lineTo(0.44, -0.13); plateShape.lineTo(0.46, 0.1); plateShape.lineTo(0.2, 0.12); plateShape.quadraticCurveTo(0.0, 0.11, -0.02, -0.07);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, { depth: 0.012, bevelEnabled: false }).rotateY(Math.PI / 2);
  for (const sx of [1, -1]) {
    add(plateGeo, M.carbon).position.set(sx * 0.88 + (sx > 0 ? 0 : -0.012), 1.3, sToZ(4.14));
    const deckY = rowAt(BODY, 4.2)[3];
    const neck = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.4, deckY - 0.01, sToZ(4.32)), new THREE.Vector3(sx * 0.4, 1.12, sToZ(4.27)),
      new THREE.Vector3(sx * 0.4, 1.37, sToZ(4.22)), new THREE.Vector3(sx * 0.4, 1.34, sToZ(4.30))]);
    add(new THREE.TubeGeometry(neck, 24, 0.021, 8), M.carbon);
  }
  for (const sx of [1, -1]) {                       // smoked corner lights wrapping onto the haunch
    add(new THREE.BoxGeometry(0.34, 0.085, 0.03), M.tail).position.set(sx * 0.6, 0.79, tailZ - 0.012);
    const wrap = add(new THREE.BoxGeometry(0.03, 0.08, 0.16), M.tail); wrap.position.set(sx * 0.8, 0.79, tailZ + 0.06);
  }
  add(new THREE.BoxGeometry(0.86, 0.04, 0.025), M.carbon).position.set(0, 0.8, tailZ - 0.012);   // grille strip between the lights
  add(new THREE.BoxGeometry(0.008, 0.008, 0.01), M.tail).position.set(0, 0.8, tailZ - 0.03);
  // Massachusetts plate (US 12 x 6 in): white, red state name and characters, "The Spirit of America"
  const plCv = document.createElement('canvas'); plCv.width = 512; plCv.height = 256;
  { const g = plCv.getContext('2d');
    g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = '#9a1b22'; g.lineWidth = 6; g.strokeRect(8, 8, 496, 240);
    g.fillStyle = '#9a1b22'; g.textAlign = 'center';
    g.font = 'italic bold 42px Georgia, serif'; g.fillText('Massachusetts', 256, 58);
    g.font = 'bold 128px Arial Narrow, Arial, sans-serif'; g.fillText('9GT 3RS', 256, 192);
    g.font = 'italic 26px Georgia, serif'; g.fillText('The Spirit of America', 256, 236); }
  const plTex = new THREE.CanvasTexture(plCv); plTex.colorSpace = THREE.SRGBColorSpace; plTex.anisotropy = 8;
  const plMat = new THREE.MeshStandardMaterial({ map: plTex, roughness: 0.45, metalness: 0.1 });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.305, 0.152).rotateY(Math.PI), plMat);
  plate.position.set(0, 0.47, tailZ - 0.006); body.add(plate);
  const fplate = new THREE.Mesh(new THREE.PlaneGeometry(0.305, 0.152), plMat);
  fplate.position.set(0, 0.3, sToZ(0.0) + 0.012); body.add(fplate);
  add(new THREE.BoxGeometry(1.5, 0.12, 0.08), M.black).position.set(0, 0.27, tailZ - 0.0);         // diffuser
  for (let i = -2; i <= 2; i++) add(new THREE.BoxGeometry(0.012, 0.12, 0.4), M.black).position.set(i * 0.2, 0.22, tailZ + 0.15);
  for (const sx of [0.08, -0.08]) {
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 24).rotateX(Math.PI / 2), M.chrome).position.set(sx, 0.29, tailZ - 0.05);
    add(new THREE.CircleGeometry(0.04, 24).rotateY(Math.PI), M.black).position.set(sx, 0.29, tailZ - 0.121);
  }
  const deckS = [3.96, 4.0, 4.04, 4.08, 4.12, 4.16];
  add(new THREE.BoxGeometry(0.66, 0.008, 0.26), M.black).position.set(0, rowAt(BODY, 4.06)[3] + 0.001, sToZ(4.06));
  for (const s of deckS) add(new THREE.BoxGeometry(0.62, 0.014, 0.018), M.carbon).position.set(0, rowAt(BODY, s)[3] + 0.006, sToZ(s));
  const badgeCv = document.createElement('canvas'); badgeCv.width = 256; badgeCv.height = 64;
  const bg = badgeCv.getContext('2d'); bg.fillStyle = '#1a1a1a'; bg.font = 'italic bold 40px Arial'; bg.textAlign = 'center'; bg.fillText('GT3 RS', 128, 46);
  const badgeTex = new THREE.CanvasTexture(badgeCv); badgeTex.colorSpace = THREE.SRGBColorSpace;
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.05).rotateY(Math.PI), new THREE.MeshStandardMaterial({ map: badgeTex, transparent: true, roughness: 0.4 }));
  badge.position.set(0, 0.63, tailZ - 0.004); body.add(badge);

  // ---------------- front, mirrors ----------------
  add(new THREE.BoxGeometry(1.6, 0.03, 0.28), M.carbon).position.set(0, 0.14, sToZ(0.18));
  for (const sx of [1, -1]) {
    const hl = add(new THREE.SphereGeometry(1, 24, 12).scale(0.14, 0.05, 0.2), M.head);
    hl.position.set(sx * 0.62, 0.665, sToZ(0.4)); hl.rotation.x = -0.5;
    const hw = rowAt(BODY, 1.9)[1];
    add(new THREE.SphereGeometry(1, 16, 10).scale(0.13, 0.065, 0.09), M.paint).position.set(sx * (hw - 0.02), 1.0, sToZ(1.95));
    const stalk = add(new THREE.BoxGeometry(0.11, 0.02, 0.035), M.black);
    stalk.position.set(sx * (hw - 0.1), 0.95, sToZ(1.93)); stalk.rotation.z = sx * 0.5;
  }

  // ---------------- GT3 RS details: side intakes, fender louvres, front intakes, skirts ----------------
  for (const sx of [1, -1]) {
    const sh = new THREE.Shape();                     // intake ahead of the rear wheel, in (s, y)
    sh.moveTo(2.92, 0.56); sh.lineTo(3.12, 0.6); sh.quadraticCurveTo(3.2, 0.7, 3.14, 0.83); sh.lineTo(2.98, 0.8); sh.quadraticCurveTo(2.9, 0.68, 2.92, 0.56);
    const ig = new THREE.ShapeGeometry(sh, 6), p = ig.attributes.position;
    for (let i = 0; i < p.count; i++) { const s = p.getX(i), y = p.getY(i); p.setXYZ(i, sx * (rowAt(BODY, s)[1] + 0.003), y, sToZ(s)); }
    ig.computeVertexNormals(); add(ig, M.intake);
    for (let k = 0; k < 7; k++) {                      // louvres on the front fender crown
      const s = 0.78 + k * 0.045, row = rowAt(BODY, s), x = sx * row[1] * 0.68;
      const l = add(new THREE.BoxGeometry(0.22, 0.012, 0.018), M.black);
      l.position.set(x, row[4] + 0.002, sToZ(s)); l.rotation.y = sx * 0.35;
    }
    add(new THREE.BoxGeometry(0.03, 0.09, 1.7), M.black).position.set(sx * (rowAt(BODY, 2.3)[1] - 0.01), 0.205, sToZ(2.24));   // skirt ends clear of both tyres
    add(new THREE.BoxGeometry(0.3, 0.13, 0.03), M.black).position.set(sx * 0.55, 0.35, sToZ(0.06));
  }
  add(new THREE.BoxGeometry(0.62, 0.14, 0.03), M.black).position.set(0, 0.33, sToZ(0.02));

  // ---------------- wheels (steer group -> spin group) ----------------
  function wheel(R, w, side) {
    const steer = new THREE.Group(), spin = new THREE.Group(); steer.add(spin);
    const Rrim = 0.74 * R;
    const prof = [[Rrim, -w / 2], [R - 0.03, -w / 2 - 0.005], [R, -w / 2 + 0.035], [R, w / 2 - 0.035], [R - 0.03, w / 2 + 0.005], [Rrim, w / 2]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    spin.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 56).rotateZ(Math.PI / 2), M.tyre));
    spin.add(new THREE.Mesh(new THREE.CylinderGeometry(Rrim, Rrim, w * 0.92, 40, 1, true).rotateZ(Math.PI / 2), M.rim));
    const face = side * w * 0.38;
    // forged twin five-spoke: each spoke tapers from the hub and is dished back toward the barrel
    const spokeGeo = new THREE.BoxGeometry(0.034, Rrim * 0.82, 0.026);
    { const p = spokeGeo.attributes.position;
      for (let i = 0; i < p.count; i++) { const t = (p.getY(i) / (Rrim * 0.82)) + 0.5; p.setZ(i, p.getZ(i) * (1.35 - 0.6 * t)); p.setX(i, p.getX(i) - side * 0.015 * t * t); }
      spokeGeo.computeVertexNormals(); }
    for (let k = 0; k < 5; k++) for (const d of [-0.12, 0.12]) {
      const a = k / 5 * Math.PI * 2 + d, sp = new THREE.Mesh(spokeGeo, M.rim);
      sp.position.set(face, Math.cos(a) * Rrim * 0.45, Math.sin(a) * Rrim * 0.45); sp.rotation.x = a; spin.add(sp);
    }
    const lip = new THREE.Mesh(new THREE.TorusGeometry(Rrim * 0.99, 0.012, 6, 48).rotateY(Math.PI / 2), M.rim); lip.position.x = face + side * 0.01; spin.add(lip);
    const part = (geo, mat, x) => { const m = new THREE.Mesh(geo, mat); m.position.x = x; spin.add(m); };
    part(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 24).rotateZ(Math.PI / 2), M.rim, face);
    part(new THREE.CylinderGeometry(0.042, 0.042, 0.06, 6).rotateZ(Math.PI / 2), M.nut, face + side * 0.025);    // centre-lock nut
    part(new THREE.CylinderGeometry(Rrim * 0.86, Rrim * 0.86, 0.032, 40).rotateZ(Math.PI / 2), M.disc, face - side * 0.12);
    const arc = new THREE.Shape(), r0 = Rrim * 0.62, r1 = Rrim * 0.88, a0 = Math.PI / 2 - 0.55, a1 = Math.PI / 2 + 0.55;
    arc.absarc(0, 0, r1, a0, a1, false); arc.absarc(0, 0, r0, a1, a0, true);
    const calGeo = new THREE.ExtrudeGeometry(arc, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 10 })
      .translate(0, 0, -0.03).rotateY(Math.PI / 2);
    const cal = new THREE.Mesh(calGeo, M.caliper);
    cal.position.set(face - side * 0.085, 0, 0); steer.add(cal);
    steer.traverse(m => { if (m.isMesh) m.castShadow = true; });
    return { steer, spin };
  }
  const defs = [
    { x: o.trackF / 2, z: o.aCG, r: o.Rf, w: 0.27, side: 1 }, { x: -o.trackF / 2, z: o.aCG, r: o.Rf, w: 0.27, side: -1 },
    { x: o.trackR / 2, z: -o.bCG, r: o.Rr, w: 0.33, side: 1 }, { x: -o.trackR / 2, z: -o.bCG, r: o.Rr, w: 0.33, side: -1 },
  ];
  const wheels = defs.map(d => { const wh = wheel(d.r, d.w, d.side); wh.steer.position.set(d.x, d.r, d.z); group.add(wh.steer); return { ...wh, r: d.r }; });

  // ---------------- contact shadow ----------------
  const shCv = document.createElement('canvas'); shCv.width = shCv.height = 128;
  const sg = shCv.getContext('2d'), grd = sg.createRadialGradient(64, 64, 10, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,1)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = grd; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.9).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shCv), transparent: true, opacity: 0.6, depthWrite: false, color: 0x000000 }));
  shadow.position.set(0, 0.01, (sToZ(0) + tailZ) / 2); group.add(shadow);

  // One draw call per material in each group (the body had ~100 small parts). Positions keep each group's frame,
  // so the paint shader's shut lines and the wheel spin are unchanged.
  function mergeSame(parent) {
    const by = new Map();
    for (const m of [...parent.children]) if (m.isMesh && !m.children.length) (by.get(m.material) || by.set(m.material, []).get(m.material)).push(m);
    for (const [mat, list] of by) {
      if (list.length < 2) continue;
      const uv = list.every(m => m.geometry.attributes.uv);
      const geos = list.map(m => {
        m.updateMatrix();
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(uv && k === 'uv')) g.deleteAttribute(k);
        return g.applyMatrix4(m.matrix);
      });
      const merged = new THREE.Mesh(BGU.mergeGeometries(geos), mat);
      merged.castShadow = list.some(m => m.castShadow);
      for (const m of list) parent.remove(m);
      parent.add(merged);
    }
  }
  mergeSame(body);
  for (const w of wheels) mergeSame(w.spin);
  return { group, body, wheels, tailMat: M.tail, materials: M };
}
