import { mergeGeometries } from '../../vendor/BufferGeometryUtils.js';

const { sin, cos, PI, random, max, min, hypot } = Math, TAU = PI * 2;

export function createProps(G) {
  const { T, scene } = G, mats = new Map(), geos = new Map(), live = new Set(), bits = [];
  const mat = (glow = 0, hue = '#ffffff') => { const k = glow + hue; let m = mats.get(k); if (!m) mats.set(k, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .04, emissive: glow ? hue : '#000000', emissiveIntensity: glow })); return m; };
  const tint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  const box = (w, h, d, x, y, z, c, ry = 0, rx = 0, rz = 0) => tint(new T.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z), c);
  const tube = (r0, r1, h, x, y, z, c, s = 14, rx = 0, rz = 0) => tint(new T.CylinderGeometry(r0, r1, h, s).rotateX(rx).rotateZ(rz).translate(x, y, z), c);
  const ball = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => tint(new T.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z), c);
  const hoop = (r, t, x, y, z, c, rx = 0) => tint(new T.TorusGeometry(r, t, 8, 18).rotateX(rx).translate(x, y, z), c);

  const make = {
    cone: () => [box(.42, .04, .42, 0, .02, 0, '#23211f'), tube(.035, .16, .66, 0, .36, 0, '#ff5a17'), tube(.082, .108, .12, 0, .38, 0, '#f6f2e8'), tube(.055, .072, .08, 0, .54, 0, '#f6f2e8')],
    chair: () => [box(.52, .03, .5, 0, .42, 0, '#2f9e6e'), box(.52, .55, .03, 0, .72, .24, '#2f9e6e', 0, .18), ...[-.12, .0, .12].map(x => box(.05, .56, .035, x, .72, .235, '#f4efe0', 0, .18)), ...[[-.27, -.22], [.27, -.22], [-.27, .24], [.27, .24]].map(([x, z]) => tube(.014, .014, .62, x, .31, z, '#d8dde0', 8)), box(.05, .03, .5, -.29, .62, 0, '#d8dde0'), box(.05, .03, .5, .29, .62, 0, '#d8dde0')],
    ironing: () => [box(1.25, .05, .36, 0, .86, 0, '#7fb4e8'), tube(.18, .18, .05, .62, .86, 0, '#7fb4e8'), box(.03, 1.08, .03, -.1, .43, 0, '#c9ced1', 0, 0, .75), box(.03, 1.08, .03, .1, .43, 0, '#c9ced1', 0, 0, -.75)],
    toilet: () => [tube(.17, .13, .36, 0, .2, .04, '#f7f7f2', 18), ball(.24, 0, .4, -.04, '#f7f7f2', 1, .42, 1.25), hoop(.19, .035, 0, .47, -.06, '#ece9df', PI / 2), box(.44, .42, .2, 0, .66, .32, '#f7f7f2'), box(.47, .05, .23, 0, .88, .32, '#ece9df'), ...[0, 1, 2, 3, 4].map(i => ball(.07, (i - 2) * .07, .52 + (i % 2) * .05, -.05, ['#e5408f', '#ffd23c', '#f4f4f4', '#9b4fe0', '#ff7a2e'][i]))],
    santa: () => [ball(.42, 0, .5, 0, '#d8232a', 1, 1.1, .9), ball(.24, 0, 1.12, 0, '#f0c6a2'), ball(.24, 0, 1.0, -.06, '#fbfaf5', 1, .8, .9), tube(.02, .23, .34, 0, 1.42, 0, '#d8232a'), hoop(.22, .05, 0, 1.27, 0, '#fbfaf5', PI / 2), ball(.06, 0, 1.6, 0, '#fbfaf5'), box(.5, .1, .8, 0, .5, 0, '#1c1a19'), box(.14, .12, .04, 0, .5, -.4, '#e6b93c'), ball(.03, -.08, 1.17, -.21, '#111111'), ball(.03, .08, 1.17, -.21, '#111111')],
    weatherman: () => [box(.62, 1.7, .03, 0, .9, 0, '#f2ede2'), box(.42, .66, .035, 0, .86, 0, '#254a8f'), box(.09, .5, .04, 0, .92, 0, '#d43a2f'), ball(.17, 0, 1.44, 0, '#e2b18d', 1, 1.15, .14), box(.32, .1, .045, 0, 1.63, 0, '#3a2616'), box(.18, .045, .045, 0, 1.36, 0, '#ffffff'), box(.42, .5, .035, 0, .3, 0, '#2c2c30')],
    crate: () => [box(.62, .5, .62, 0, .25, 0, '#a8743a'), ...[.06, .44].flatMap(y => [box(.66, .07, .66, 0, y, 0, '#8a5a28')]), box(.4, .16, .64, 0, .25, 0, '#f3ead2')],
    couch: () => [box(2, .34, .85, 0, .3, 0, '#d9cbb0'), box(2, .55, .24, 0, .64, .34, '#d0c1a4'), box(.24, .5, .85, -.98, .42, 0, '#cbbb9d'), box(.24, .5, .85, .98, .42, 0, '#cbbb9d'), box(.84, .14, .6, -.44, .52, -.06, '#e4d8c0'), box(.84, .14, .6, .44, .52, -.06, '#e4d8c0')],
    recliner: () => [box(.8, .3, .8, 0, .32, 0, '#7a3f22'), box(.8, .85, .22, 0, .8, .4, '#8b4a29', 0, .28), box(.2, .5, .85, -.45, .44, 0, '#6b361c'), box(.2, .5, .85, .45, .44, 0, '#6b361c'), box(.7, .12, .42, 0, .4, -.62, '#8b4a29', 0, -.2), tube(.05, .05, .06, .45, .71, -.2, '#111111')],
    donut: () => [hoop(.16, .085, 0, .085, 0, '#c98945', PI / 2), tint(new T.TorusGeometry(.16, .072, 8, 18).rotateX(PI / 2).scale(1, .7, 1).translate(0, .125, 0), '#f07bb0'), ...Array.from({ length: 9 }, (_, i) => box(.035, .016, .014, cos(i * .7) * .16, .18, sin(i * .7) * .16, ['#ffffff', '#ffd83d', '#4bb7f0'][i % 3], i))],
    donutbox: () => [box(.6, .14, .42, 0, .07, 0, '#ff7fb2'), box(.58, .02, .4, 0, .15, 0, '#fff4e3'), box(.3, .012, .12, 0, .165, 0, '#7a3b1e')],
    urn: () => [box(.42, .5, .42, 0, .25, 0, '#f28c28'), box(.44, .12, .44, 0, .3, 0, '#e4398a'), box(.1, .08, .08, 0, .54, 0, '#ffffff')],
    duck: () => [ball(.17, 0, .15, .02, '#ffd21f', 1, .8, 1.25), ball(.11, 0, .32, -.12, '#ffd21f'), box(.09, .035, .1, 0, .3, -.25, '#ff7a1a'), ball(.02, -.06, .35, -.2, '#111111'), ball(.02, .06, .35, -.2, '#111111')],
    painting: () => [box(1.3, 1, .06, 0, .9, 0, '#b98a2f'), box(1.12, .82, .07, 0, .9, 0, '#dfe9ee'), box(1.12, .3, .075, 0, .64, 0, '#2f6d8f'), box(.42, .1, .08, .1, .76, 0, '#6b3a1d'), box(.26, .32, .08, .12, .98, 0, '#f6f0dc'), box(.03, .5, .082, -.02, 1, 0, '#6b3a1d'), ...[[-.4, 1.12, 7], [.4, 1.15, 3], [-.35, .62, 2]].map(([x, y]) => box(.09, .12, .083, x, y, 0, '#30302e'))],
    tub: () => [tube(1.15, 1.05, .85, 0, .45, 0, '#6e4527', 20), tube(1.02, 1.02, .04, 0, .84, 0, '#8fe0f5', 20), hoop(1.12, .07, 0, .87, 0, '#8a5a35', PI / 2), hoop(1.12, .03, 0, .3, 0, '#c9ced1', PI / 2), ...Array.from({ length: 12 }, (_, i) => ball(.1 + (i % 3) * .03, cos(i * 2.4) * .7 * ((i % 5) / 5 + .3), .88, sin(i * 2.4) * .7 * ((i % 5) / 5 + .3), '#f7fbfc'))],
    mop: () => [tube(.028, .028, 1.1, 0, .5, 0, '#b98450', 6, -.45), box(.3, .1, .12, 0, 1.02, -.27, '#c8483c'), ...Array.from({ length: 13 }, (_, i) => tube(.02, .034, .4 + (i % 3) * .06, (i - 6) * .034, .86 - (i % 2) * .04, -.36 - (i % 3) * .035, i % 2 ? '#f4eee0' : '#ddd4c0', 5, .5 + (i % 3) * .12, (i - 6) * .045)), ...[-1, 1].flatMap(s => [ball(.075, s * .1, 1.13, -.3, '#ffffff'), ball(.036, s * .1 + .02, 1.14, -.365, '#111111')])],
    lantern: () => [box(.24, .34, .24, 0, .2, 0, '#ffcf5c'), box(.28, .04, .28, 0, .02, 0, '#33271b'), tube(.02, .2, .16, 0, .45, 0, '#33271b', 4), ...[[-.12, -.12], [.12, -.12], [-.12, .12], [.12, .12]].map(([x, z]) => box(.03, .36, .03, x, .2, z, '#33271b'))],
    boot: () => [box(.5, .5, .1, 0, .34, 0, '#ffb400'), box(.62, .12, .5, 0, .1, .12, '#ffb400'), tube(.17, .17, .14, 0, .36, -.05, '#d18f00', 16, PI / 2), box(.1, .5, .12, .24, .4, .14, '#e09a00')],
    feather: () => [box(.05, .012, .2, 0, 0, 0, '#ffffff')],
    paper: () => [box(.22, .006, .3, 0, 0, 0, '#fffdf4'), box(.15, .007, .02, 0, 0, -.07, '#444444'), box(.15, .007, .02, 0, 0, 0, '#444444')],
    vape: () => [tube(.012, .012, .12, 0, 0, 0, '#e4d9ff', 8)],
    usb: () => [box(.1, .05, .26, 0, .1, 0, '#ff3b8d'), box(.07, .035, .1, 0, .1, -.17, '#d7dde0')],
    gnome: () => [tube(.12, .2, .36, 0, .18, 0, '#2f68c9'), ball(.13, 0, .45, 0, '#efc09b'), ball(.12, 0, .36, -.07, '#fafafa', 1, 1.1, .8), tube(.01, .15, .34, 0, .68, 0, '#d93030')],
    sign: () => [tube(.03, .03, 2, 0, 1, 0, '#8d9498', 8), box(1.5, .7, .05, 0, 1.9, 0, '#ffcf1f'), box(1.38, .58, .055, 0, 1.9, 0, '#1b1b1b'), box(1.32, .52, .06, 0, 1.9, 0, '#ffcf1f'), ...[-.42, -.2, .02, .24, .44].map(x => box(.11, .24, .065, x, 1.95, 0, '#1b1b1b')), box(1, .05, .065, 0, 1.73, 0, '#1b1b1b')],
    micro: () => [box(2.5, 2.7, 6.4, 0, 2.15, 0, '#f2f3ee'), box(2.56, .16, 6.5, 0, 3.55, 0, '#25282a'), box(2.54, 1.2, 1.7, 0, 2.3, -1.6, '#6fb0c8'), box(2.54, .9, 1.2, 0, 2.4, .9, '#6fb0c8'), box(.9, 1.9, .06, .5, 1.75, 3.22, '#c98d4a'), box(1.7, .5, .08, -.2, 3.05, 3.24, '#13b58a'), box(2.2, .3, 6.2, 0, .68, 0, '#3a3d3f'), ...[-1.4, 1.4].flatMap(z => [-1.1, 1.1].map(x => tube(.42, .42, .3, x, .42, z, '#17181a', 16, 0, PI / 2))), ...[[-.8, 3.8, -2.2], [.7, 3.8, 1.8]].map(([x, y, z]) => ball(.38, x, y, z, '#4f9a4a')), box(.7, .5, .7, -.6, 3.85, .4, '#d9cbb0')],
  };
  function geo(name) { let g = geos.get(name); if (!g) { const parts = make[name]().map(p => { for (const k of Object.keys(p.attributes)) if (!['position', 'normal', 'color'].includes(k)) p.deleteAttribute(k); return p; }); g = mergeGeometries(parts, false); parts.forEach(p => p.dispose()); geos.set(name, g); } return g; }
  function mesh(name, { glow = 0, hue, scale = 1 } = {}) { const m = new T.Mesh(geo(name), mat(glow, hue)); m.name = 'Story ' + name; m.castShadow = !G.mobile; m.receiveShadow = false; m.scale.setScalar(scale); return m; }

  const api = { house: null }, home = () => api.house?.(), floor = (x, z) => home() ? home().floor(x, z) : G.ground(x, z);
  const lift = (o, spot) => { if (!home()) return; const h = G.here(spot); o.position.y += home().floor(h.x, h.z) - G.ground(h.x, h.z); o.userData.indoors = true; };
  function put(name, spot, { yaw = 0, y = 0, glow, hue, scale, bob = 0, spin = 0 } = {}) {
    const m = mesh(name, { glow, hue, scale }), p = G.pin(m, spot, { yaw, y }); let gone = false; lift(m, spot);
    const o = { mesh: m, get spot() { return p.spot; }, yaw, y, bob, spin, t: random() * 9, move(s, w = o.yaw) { o.yaw = w; p.move(s, w); lift(m, s); }, hide(v) { m.visible = !v; }, free() { if (gone) return; gone = true; live.delete(o); p.free(); } };
    if (bob || spin) live.add(o);
    return o;
  }

  const shade = new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = l; g.fillRect(0, 0, 4, 64); return c; })());
  const wall = new T.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0), disc = new T.RingGeometry(.84, 1, 44).rotateX(-PI / 2).translate(0, .06, 0);
  function ring(spot, { r = 4, tall = 3.2, colour = '#ffd23c' } = {}) {
    const g = new T.Group(), a = new T.MeshBasicMaterial({ map: shade, color: colour, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false }), b = new T.MeshBasicMaterial({ color: colour, transparent: true, opacity: .8, depthWrite: false });
    const w = new T.Mesh(wall, a), d = new T.Mesh(disc, b); w.scale.set(r, tall, r); d.scale.set(r, 1, r); g.add(w, d); g.name = 'Story ring'; g.renderOrder = 4;
    const p = G.pin(g, spot, {}), o = { group: g, spot, t: 0, ring: true, w, d, r, tall, move(s) { o.spot = s; p.move(s); lift(g, s); }, hide(v) { g.visible = !v; }, free() { live.delete(o); p.free(); a.dispose(); b.dispose(); } };
    lift(g, spot); live.add(o); return o;
  }
  function sector(range, angle, colour = '#ff4a3d') {
    const m = new T.Mesh(new T.CircleGeometry(range, 24, PI / 2 - angle, angle * 2).rotateX(-PI / 2).translate(0, .09, 0), new T.MeshBasicMaterial({ color: colour, transparent: true, opacity: .26, depthWrite: false, side: T.DoubleSide }));
    m.name = 'Story sight'; m.renderOrder = 3; m.userData.indoors = !!home(); scene.add(m);
    return { mesh: m, set(x, y, z, yaw, k) { m.position.set(x, y, z); m.rotation.y = -yaw; m.material.opacity = .2 + .4 * k; }, free() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
  }

  const pool = new Map();
  function toss(name, n, from, { v = 5, up = 4, dir = null, spread = 1, life = 5, scale = 1, stay = false, spin = 6, away = 0 } = {}) {
    const out = [], list = pool.get(name) || pool.set(name, []).get(name);
    for (let i = 0; i < n; i++) {
      let o = list.find(q => !q.on); if (!o) { if (list.length >= 60) o = list.reduce((a, b) => a.t < b.t ? a : b); else { o = { m: mesh(name), p: new T.Vector3(), v: new T.Vector3(), w: new T.Vector3() }; scene.add(o.m); G.light?.wire?.(o.m); list.push(o); bits.push(o); } }
      const q = random() * TAU, s = v * (.4 + random() * .8) * spread;
      o.on = true; o.m.userData.indoors = !!home(); o.look = 0; o.t = life * (.7 + random() * .5); o.rest = false; o.stay = stay; o.m.visible = true; o.m.scale.setScalar(scale); o.size = scale;
      o.p.set(from.x + (random() - .5) * away, from.y, from.z + (random() - .5) * away); o.v.set(sin(q) * s * .5, up * (.6 + random() * .7), cos(q) * s * .5); if (dir) { o.v.x += dir[0] * v; o.v.z += dir[1] * v; }
      o.w.set(random() - .5, random() - .5, random() - .5).multiplyScalar(spin * 2); o.m.position.copy(o.p); o.m.rotation.set(random() * 6, random() * 6, random() * 6); out.push(o);
    }
    return out;
  }
  G.on('home', ({ move, turn }) => { const c = cos(turn), s = sin(turn); for (const o of bits) if (o.on) { [o.p.x, o.p.z] = move(o.p.x, o.p.z); const { x, z } = o.v; o.v.x = x * c - z * s; o.v.z = x * s + z * c; o.m.position.copy(o.p); } });

  const stainGeo = new T.CircleGeometry(1, 26).rotateX(-PI / 2);
  function pool2(spot, { colour = '#ffffff', r = 1, opacity = .8, y = .05 } = {}) {
    const m = new T.Mesh(stainGeo, new T.MeshStandardMaterial({ color: colour, transparent: opacity < 1, opacity, roughness: .28, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    m.renderOrder = 2; m.scale.setScalar(r); m.name = 'Story pool'; const p = G.pin(m, spot, { y }); lift(m, spot);
    return { mesh: m, move: p.move, size(v) { m.scale.setScalar(v); }, free() { p.free(); m.material.dispose(); } };
  }

  return Object.assign(api, {
    make, mesh, put, ring, sector, toss, stain: pool2, geo, mat,
    update(dt) {
      for (const o of live) {
        o.t += dt;
        if (o.ring) { const k = .5 + .5 * sin(o.t * 3.2), near = G.dist(o.spot), far = min(1, max(0, (near - 14) / 60)); o.w.scale.y = o.tall * (.85 + .15 * k + far * 5); o.w.material.opacity = (.28 + .2 * k) * min(1, max(.18, (near - o.r) / 9)); o.d.material.opacity = .5 + .4 * k; o.d.rotation.y += dt * .5; }
        else { if (o.bob) o.mesh.position.y += (sin(o.t * 2.6) - sin((o.t - dt) * 2.6)) * o.bob; if (o.spin) o.mesh.rotation.y += o.spin * dt; }
      }
      for (const o of bits) if (o.on) {
        o.t -= dt; if (o.t <= 0 && !o.stay || o.t < -30) { o.on = false; o.m.visible = false; continue; }
        if (o.t < .5 && !o.stay) o.m.scale.setScalar(o.size * max(.01, o.t * 2));
        o.m.visible = !G.state.drive || o.p.distanceToSquared(G.camera.position) > 14;
        if (o.rest) continue;
        o.v.y -= 11 * dt; o.p.addScaledVector(o.v, dt); if ((o.look = (o.look ?? 0) - dt) <= 0 || o.gy === undefined) { o.look = .12; o.gy = floor(o.p.x, o.p.z) + .02; } const y = o.gy;
        if (o.p.y < y) { o.p.y = y; if (Math.abs(o.v.y) < 1.4) { o.rest = true; o.m.rotation.x = o.m.rotation.z = 0; } else { o.v.y *= -.42; o.v.x *= .6; o.v.z *= .6; o.w.multiplyScalar(.5); } }
        o.m.position.copy(o.p); o.m.rotation.x += o.w.x * dt; o.m.rotation.y += o.w.y * dt; o.m.rotation.z += o.w.z * dt;
      }
    },
    veil(on) { for (const o of live) if (o.ring) o.w.visible = o.d.visible = !on; },
    sweep() { for (const o of bits) { o.on = false; o.m.visible = false; } },
    hypot,
  });
}
