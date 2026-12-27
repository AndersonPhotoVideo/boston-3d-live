const { sin, cos, max, min, abs, hypot, atan2, atan, exp } = Math;

export function createFloor(G) {
  const { T } = G, ramps = [];
  let paint = null;
  function skin() {
    if (paint) return paint;
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#b98a54'; g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${i % 2 ? '70,42,18' : '240,205,150'},${.05 + i % 5 * .02})`; g.fillRect(i * 37 % 128, 0, 1 + i % 3, 256); }
    g.fillStyle = 'rgba(40,24,10,.5)'; for (const y of [64, 128, 192]) g.fillRect(0, y, 128, 2);
    g.strokeStyle = '#f4efe2'; g.lineWidth = 15; g.lineJoin = 'miter';
    for (const y of [70, 128, 186]) { g.beginPath(); g.moveTo(24, y + 26); g.lineTo(64, y - 10); g.lineTo(104, y + 26); g.stroke(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = i & 1 ? '#181818' : '#ffb400'; g.fillRect(i * 16 - 8, 0, 16, 16); }
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
    return paint = [new T.MeshStandardMaterial({ map, roughness: .85, side: T.DoubleSide }), new T.MeshStandardMaterial({ color: 0x6d4a28, roughness: .95, side: T.DoubleSide })];
  }
  function wedge(w, l, h) {
    const x = w / 2, z = l / 2, g = new T.BufferGeometry(), low = .04;
    const A = [-x, low, z], B = [x, low, z], C = [x, h, -z], D = [-x, h, -z], a = [-x, -.4, z], b = [x, -.4, z], c = [x, -.4, -z], d = [-x, -.4, -z];
    const p = [A, B, C, A, C, D, a, A, D, a, D, d, B, b, c, B, c, C, D, C, c, D, c, d].flat(), uv = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, ...new Array(36).fill(0)];
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    g.addGroup(0, 6, 0); g.addGroup(6, 18, 1);
    return g;
  }
  function ramp(spot, yaw = 0, size = 1) {
    const s = typeof size === 'number' ? { w: 3.6 * size, l: 6.5 * size, h: 1.45 * size } : { w: 3.6, l: 6.5, h: 1.45, ...size };
    const mesh = new T.Mesh(wedge(s.w, s.l, s.h), skin()); mesh.name = 'Ramp'; mesh.castShadow = mesh.receiveShadow = true;
    const r = { ...s, spot, turn: yaw, mesh, x: 0, z: 0, y: 0, h0: 0, id: -1, v: 0, vx: 0, vz: 0, mode: 2, passTill: -1, still: 99, front: null, hl: s.l / 2, hw: s.w / 2, rise: s.h };
    r.pin = G.pin(mesh, spot, { yaw }); place(r); ramps.push(r);
    r.free = () => { const i = ramps.indexOf(r); if (i >= 0) ramps.splice(i, 1); r.pin.free(); mesh.geometry.dispose(); };
    r.move = (next, turn = r.turn) => { r.spot = next; r.turn = turn; r.pin.move(next, turn); place(r); };
    return r;
  }
  function place(r) {
    const p = G.here(r.spot); r.x = p.x; r.z = p.z; r.h = r.turn + p.turn; r.sx = sin(r.h); r.cz = -cos(r.h); r.y = G.ground(p.x, p.z);
    r.mesh.position.y = r.y;
  }
  const under = { ramp: null, f: 0, y: 0 };
  function rampAt(x, z) {
    under.ramp = null;
    for (let i = 0; i < ramps.length; i++) {
      const r = ramps[i], dx = x - r.x, dz = z - r.z; if (abs(dx) + abs(dz) > r.l + r.w) continue;
      const f = dx * r.sx + dz * r.cz, q = -dx * r.cz + dz * r.sx;
      if (abs(f) > r.l / 2 || abs(q) > r.w / 2) continue;
      under.ramp = r; under.f = f; under.q = q; under.y = r.y + r.rise * (f / r.l + .5); return under;
    }
    return null;
  }
  function plain(x, z, ref) { const c = G.city, h = c.height(x, z); return h + c.world.pavementY(x, z, ref == null ? undefined : ref - h); }
  function at(x, z, ref) {
    const g = plain(x, z, ref), r = ramps.length ? rampAt(x, z) : null;
    return r && r.y > g && (ref == null || r.y < ref + .6) ? r.y : g;
  }

  const make = () => ({ y: 0, vy: 0, air: false, t: 0, top: 0, from: 0, x0: 0, z0: 0, pitch: 0, roll: 0, last: 0, on: null, live: false, squash: 0, sv: 0, bump: 0, landed: null, hop: false });
  const land = { t: 0, height: 0, metres: 0, speed: 0, hop: false };
  function ride(L, dt, x, z, h, v, wide = 1.3) {
    L.landed = null; L.bump = 0;
    const sx = sin(h), cz = -cos(h), g = at(x, z, L.live ? L.y + .3 : undefined);
    if (!L.live || abs(g - L.y) > 7 && !L.air) { L.live = true; L.y = L.last = g; L.vy = 0; L.air = false; L.pitch = L.roll = 0; }
    const on = ramps.length ? rampAt(x, z) : null, was = L.on, r = on && abs(on.y - g) < .02 ? on.ramp : null;
    if (L.air) {
      L.t += dt; L.vy -= 10.8 * dt; L.y += L.vy * dt; L.top = max(L.top, L.y - g);
      const aim = L.hop ? L.pitch : atan2(L.vy, max(8, abs(v))) * .75; L.pitch += (aim - L.pitch) * min(1, dt * 2.6); L.roll *= exp(-dt * 1.5);
      if (L.y <= g) {
        land.t = L.t; land.height = L.top; land.metres = hypot(x - L.x0, z - L.z0); land.speed = max(0, -L.vy); land.hop = L.hop;
        L.landed = land; L.air = false; L.y = g; L.vy = 0; L.sv -= min(2.4, land.speed * .34); L.last = g; L.on = r;
      }
    } else {
      const yf = at(x + sx * wide, z + cz * wide, L.y + .5), yb = at(x - sx * wide, z - cz * wide, L.y + .5), yl = at(x + cz * .75, z - sx * .75, L.y + .5), yr = at(x - cz * .75, z + sx * .75, L.y + .5);
      let slope = abs(yf - yb) < .55 * wide ? (yf - yb) / 2 / wide : null;
      if (r) { const along = sx * r.sx + cz * r.cz; slope = r.rise / r.l * along; }
      const climb = slope == null ? L.vy : slope * v, step = g - L.last;
      const launch = was && !r && g < L.y - .22 && L.vy > .8 || !r && !was && L.vy > 1.1 && abs(v) > 13 && L.vy - 10.8 * dt > climb + 1.1;
      const kerb = !r && !was && step > .07 && step < .35 && abs(v) > 6;
      if (launch) { L.air = true; L.hop = false; L.vy = min(11, L.vy * (was ? 1.12 : 1)); }
      else if (kerb && abs(v) > 15) { L.air = true; L.hop = true; L.vy = min(1.7, .5 + abs(v) * .032); L.bump = 1; }
      if (L.air) { L.t = L.top = 0; L.x0 = x; L.z0 = z; L.from = L.y; L.y += L.vy * dt; }
      else {
        if (kerb) L.bump = min(1, abs(v) / 18);
        L.y += (g - L.y) * (r || was ? 1 : 1 - exp(-22 * dt)); L.vy += (climb - L.vy) * min(1, dt * (r ? 40 : 12));
        const p = slope == null ? L.pitch : atan(slope), q = abs(yl - yr) < .4 ? atan2(yl - yr, 1.5) : L.roll, k = min(1, dt * (r ? 16 : 12));
        L.pitch += (p - L.pitch) * k; L.roll += (q - L.roll) * k;
      }
      L.last = g; L.on = r;
    }
    L.sv += (-150 * L.squash - 13 * L.sv) * dt; L.squash = max(-.16, min(.1, L.squash + L.sv * dt));
    return L;
  }
  const hit = { x: 0, z: 0, nx: 0, nz: 0, depth: 0 };
  function blocks(x, z, h, hl, y) {
    for (let k = -1; k < 2; k++) {
      const px = x + sin(h) * hl * k, pz = z - cos(h) * hl * k, u = ramps.length ? rampAt(px, pz) : null;
      if (!u || u.y < y + .42) continue;
      const r = u.ramp, ox = x - r.x, oz = z - r.z; if (ox * r.sx + oz * r.cz < r.l / 2 && abs(-ox * r.cz + oz * r.sx) < r.w / 2 - .1) continue;
      const side = r.w / 2 - abs(u.q), lip = r.l / 2 - u.f;
      if (side < lip) { const s = u.q < 0 ? -1 : 1; hit.nx = -r.cz * s; hit.nz = r.sx * s; hit.depth = side; } else { hit.nx = r.sx; hit.nz = r.cz; hit.depth = lip; }
      return hit;
    }
    return null;
  }
  return { ramp, ramps, at, ride, make, blocks, home() { for (const r of ramps) place(r); }, clear() { for (const r of [...ramps]) r.free(); } };
}
