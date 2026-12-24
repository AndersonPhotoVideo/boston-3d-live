const { sin, cos, atan2, hypot, min, max, random, PI } = Math;
const near = a => atan2(sin(a), cos(a));
const TINT = { fitzy: '#2e7d4f', dot: '#8b5fbf', prof: '#c9a227', duggan: '#1f3d7a', chip: '#f3b6c6', goon: '#33363b', cop: '#1f3d7a', redcoat: '#c22b2b', mascot: '#2f9e44', bouncer: '#222222', clerk: '#e06a3b', jogger: '#35b5c9', mack: '#555b66', goose: '#f4f4ee', horse: '#6b4226' };

export function createStandins(G) {
  const { T } = G, all = new Set(), cap = new T.CapsuleGeometry(.26, .95, 4, 10).translate(0, .8, 0), head = new T.SphereGeometry(.17, 12, 10).translate(0, 1.58, 0), shell = new T.BoxGeometry(1.9, .8, 4.5).translate(0, .75, 0), cab = new T.BoxGeometry(1.6, .6, 2.2).translate(0, 1.4, .2);
  const paint = c => new T.MeshStandardMaterial({ color: c, roughness: .6 });
  function base(object, spot, yaw) {
    const pin = G.pin(object, spot, { yaw }), o = { spot: { ...spot }, yaw, hp: 1, down: false, speed: 0, pin, free() { all.delete(o); pin.free(); } };
    o.seat = () => pin.move(o.spot, o.yaw); all.add(o); return o;
  }
  function person(who, { spot, yaw = 0 } = {}) {
    const g = new T.Group(), beast = who === 'goose' || who === 'horse'; g.add(new T.Mesh(cap, paint(TINT[who] || '#777777')), new T.Mesh(head, paint(beast ? TINT[who] : '#c98f6a')));
    if (who === 'goose') g.scale.setScalar(.55); if (who === 'horse') g.scale.set(1.2, 1.3, 2.4);
    const o = base(g, spot, yaw); let walk = null;
    return Object.assign(o, {
      who, to(s, { speed = 1.5 } = {}) { walk?.done(false); return new Promise(done => { walk = { s, speed, done }; }); },
      face(s) { const a = G.here(o.spot), b = G.here(s.spot || s); o.yaw = atan2(b.x - a.x, a.z - b.z) - a.turn; o.seat(); }, play() {}, hold() {}, mount() {}, onDown: null,
      hit(n = .34) { o.hp -= n; if (o.hp <= 0 && !o.down) { o.down = true; g.rotation.x = -PI / 2; o.onDown?.(); } },
      step(dt) { if (!walk || o.down) return; const s = walk.s.spot || walk.s, p = s.k === o.spot.k ? s : G.there(G.here(s).x, G.here(s).z, o.spot.k), dx = p.x - o.spot.x, dz = p.z - o.spot.z, d = hypot(dx, dz), v = min(d, walk.speed * dt); if (d < .25) { const w = walk; walk = null; w.done(true); return; } o.yaw = atan2(dx, -dz); o.spot.x += dx / d * v; o.spot.z += dz / d * v; o.seat(); },
    });
  }
  function push(o) { if (!G.me.car) return; const h = G.here(o.spot), dx = h.x - G.me.x, dz = h.z - G.me.z, d = hypot(dx, dz); if (d > 4.3 || d < .01) return; const m = 4.4 - d; o.spot.x += dx / d * m; o.spot.z += dz / d * m; o.seat(); if (G.session?.car) { G.session.car.vx *= .97; } }
  function car(kind, { spot, yaw = 0, paint: c } = {}) {
    const g = new T.Group(), m = paint(c || ({ cruiser: '#20324f', cop: '#20324f' })[kind] || '#b9bcc0'); g.add(new T.Mesh(shell, m), new T.Mesh(cab, paint('#22282e')));
    if (/truck|van|duck|bus/.test(kind)) g.scale.set(1.25, 1.9, 1.7);
    const o = base(g, spot, yaw); let plan = null;
    return Object.assign(o, {
      kind, follow(route, { speed = 10 } = {}) { const list = Array.isArray(route) ? route.slice() : [route]; return new Promise(done => { plan = { list, speed, done }; }); },
      chase({ aggression = .5 } = {}) { plan = { hunt: true, speed: 9 + 9 * aggression, gap: 9 - 6 * aggression }; }, flee() { plan = { away: true, speed: 13 }; }, park() { plan = null; o.speed = 0; }, stop() { plan = null; }, honk() {}, siren() {}, onWreck: null,
      step(dt) {
        let to = null; if (plan?.list) { while (plan.list.length) { const h = G.here(o.spot), p = G.here(plan.list[0].spot || plan.list[0]); if (hypot(p.x - h.x, p.z - h.z) > 5) { to = p; break; } plan.list.shift(); } if (!to) { const d = plan.done; plan = null; d?.(true); } }
        else if (plan?.hunt) { const h = G.here(o.spot); to = hypot(G.me.x - h.x, G.me.z - h.z) > plan.gap ? { x: G.me.x, z: G.me.z } : null; }
        push(o); const want = to ? plan.speed : 0; o.speed += max(-14 * dt, min(7 * dt, want - o.speed)); if (o.speed < .05) return;
        const h = G.here(o.spot); if (to) { const w = atan2(to.x - h.x, h.z - to.z) - h.turn; o.yaw += max(-2.4 * dt, min(2.4 * dt, near(w - o.yaw))); }
        o.spot.x += sin(o.yaw) * o.speed * dt; o.spot.z -= cos(o.yaw) * o.speed * dt; o.seat();
      },
    });
  }
  return { person, car, update(dt) { for (const o of [...all]) o.step?.(dt); }, random };
}
