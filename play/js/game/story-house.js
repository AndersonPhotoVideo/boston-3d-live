const { hypot, min, max, abs, sin, cos, atan2, PI } = Math;

export function createHouse(m, id, { nodes, level = 0, girth = .27 }) {
  const G = m.game, I = G.host.inside, place = typeof id === "object" ? id : I.PLACES.find(p => p.id === id), C = cos(place.turn), S = sin(place.turn), links = [];
  const at = (x, z) => ({ k: place.home, x: place.x + x * C - z * S, z: place.z + x * S + z * C });
  const room = p => { const h = G.here(p.spot || p), x = h.x - place.x, z = h.z - place.z; return [x * C + z * S, z * C - x * S]; };
  const stage = () => I.on?.place === place ? I.on.stage : null, low = (x, z) => stage()?.height(x, z, level) ?? level;
  const floor = (x, z) => { const [a, b] = room({ k: place.home, x, z }); return place.y + low(a, b); };
  const gap = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);

  function free(a, b, r = .3) {
    const s = stage(), n = Math.ceil(gap(a, b) / .25) || 1; if (!s) return false;
    for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, y = s.height(x, z, level); if (y === null) return false; const c = s.clear(x, z, y, r); if (!c || hypot(c[0] - x, c[1] - z) > .03) return false; }
    return true;
  }
  function looks(a, b, high = 1.45) {
    const s = stage(), d = gap(a, b); if (!s || d < .2) return !!s; const y0 = low(...a) + high, y1 = low(...b) + high;
    return s.sight(a[0], y0, a[1], (b[0] - a[0]) / d, (y1 - y0) / d, (b[1] - a[1]) / d, d) > d - .3;
  }
  const near = p => { let list = nodes.map((n, i) => [gap(n, p), i]).filter(([d, i]) => d < 13 && free(p, nodes[i], .24)); if (!list.length) list = nodes.map((n, i) => [gap(n, p) * 3, i]).sort((a, b) => a[0] - b[0]).slice(0, 2); return list; };
  function wire() { if (links.length || !stage()) return; nodes.forEach((a, i) => links[i] = nodes.map((b, j) => [gap(a, b), j]).filter(([d, j]) => j !== i && d < 13 && free(a, nodes[j], .32))); }
  function path(a, b) {
    if (free(a, b)) return [b]; wire(); const cost = nodes.map(() => 1e9), from = [], end = new Map(near(b).map(([d, i]) => [i, d])), open = new Set(); for (const [d, i] of near(a)) { cost[i] = d; open.add(i); }
    let best = 1e9, last = -1;
    while (open.size) { let i = -1; for (const j of open) if (i < 0 || cost[j] < cost[i]) i = j; open.delete(i); if (cost[i] >= best) break; if (end.has(i) && cost[i] + end.get(i) < best) { best = cost[i] + end.get(i); last = i; } for (const [d, j] of links[i] || []) if (cost[i] + d < cost[j]) { cost[j] = cost[i] + d; from[j] = i; open.add(j); } }
    const out = [b]; for (let i = last; i >= 0 && i !== undefined; i = from[i]) out.unshift(nodes[i]); return out;
  }
  function lead(a, b) { const p = path(a, b); let i = min(p.length - 1, 5); while (i > 0 && !free(a, p[i], girth)) i--; return p[i]; }

  const mine = () => room({ k: G.key, x: G.state.x, z: G.state.z }), up = () => I.feet.y > level + 1.9;
  const doors = () => { const s = stage(); return s ? s.named ||= {} : {}; };
  const house = {
    gate(name, a, b, y0 = 0, y1 = 3) { return doors()[name] ||= stage().gate(a, b, y0, y1); }, open() { for (const g of Object.values(doors())) g.shut = false; },
    place, at, room, floor, free, looks, path, lead, mine, nodes, get on() { return !!stage(); }, turn: place.turn, leaving: false,
    ray(a, b) { const s = stage(), p = room({ k: place.home, x: a.x, z: a.z }), q = room({ k: place.home, x: b.x, z: b.z }), dx = q[0] - p[0], dy = b.y - a.y, dz = q[1] - p[1], d = hypot(dx, dy, dz) || 1; return s ? s.sight(p[0], a.y - place.y, p[1], dx / d, dy / d, dz / d, d) / d : 1; },
    seen(a) { return !up() && looks(room(a), mine()); },
    async stand(x, z, yaw = 0, door) {
      if (G.me.car || G.state.drive) await m.walk(null); if (G.key !== place.home && G.key !== place.twin) await m.hold(G.teleport(at(x, z), 0));
      for (let i = 0; i < 40 && !stage(); i++) { if (I.on) I.leave(); if (!I.busy) await m.hold(I.enter(id, door)); if (!stage()) await m.wait(.25); }
      const p = at(x, z); Object.assign(I.feet, { x, z, y: low(x, z) }); Object.assign(G.state, { x: p.x, z: p.z, yaw: yaw + place.turn, pitch: 0 }); await m.wait(.1); wire(); house.leaving = false;
    },
    lock(why) { const off = m.each(() => { if (!stage() && !house.leaving && !I.busy) { off(); m.fail(why, 'fitzy'); } }); return off; },
    actor(who, x, z, yaw = 0, o = {}) { return m.actor(who, at(x, z), yaw + place.turn, { exact: true, indoors: true, floor, ...o }); },
    prop(name, x, z, { yaw = 0, ...o } = {}) { return m.prop(name, at(x, z), { yaw: yaw + place.turn, ...o }); },

    guard(who, points, { speed = 1.15, rest = 1.6, shift = 0, ...o } = {}) {
      const [p, q] = [points[shift % points.length], points[(shift + 1) % points.length]], a = house.actor(who, p[0], p[1], p[2] ?? atan2(q[0] - p[0], p[1] - q[1]), o);
      const g = { a, points, speed, rest, i: shift % points.length, mode: 'beat', wait: rest, trail: [], step: 0, mad: 0, get spot() { return a.spot; }, get yaw() { return a.yaw; }, get down() { return a.down || !!a.body || g.mode === 'lure' && g.there && !a.way; } };
      g.go = (to, pace) => { g.trail = path(room(a), to); g.pace = pace; g.next(); };
      g.next = () => { const p = g.trail.shift(); if (!p) { g.there = true; return; } g.there = false; a.face(undefined); a.to(at(...p), { speed: g.pace, stop: .25, through: true }).then(ok => { if (ok && g.mode !== 'hunt') g.next(); }); };
      g.off = m.each(dt => {
        if (a.body || a.freed) { g.lost = true; return; } if (g.lost) { g.lost = false; g.mode === 'beat' ? g.go(points[g.i], g.speed) : g.go(g.to || points[g.i], g.pace); }
        if (g.mode === 'beat') { if (!a.way && (g.there || points.length < 2)) { const p = points[g.i]; if (p[2] !== undefined && !g.set) { g.set = true; a.face(p[2] + place.turn); } if (points.length > 1 && (g.wait -= dt) <= 0) { g.i = (g.i + 1) % points.length; g.wait = points[g.i][3] ?? g.rest; g.set = false; g.go(points[g.i], g.speed); } } }
        else if (g.mode === 'lure' && g.there && !a.way) { if (g.look) { g.look(a); g.look = null; } if ((g.wait -= dt) <= 0) { g.mode = 'beat'; g.wait = 1; g.set = false; a.play('idle'); g.go(points[g.i], g.speed); } }
        else if (g.mode === 'hunt') hunt(g, dt);
      });
      g.there = true; return g;
    },
    lure(guards, to, { reach = 15, time = 6, look } = {}) {
      let n = 0; for (const g of guards) { if (g.down || g.mode === 'hunt' || gap(room(g.a), to) > reach) continue; const q = n++ * 2.2, p = [to[0] + sin(q) * .8, to[1] + cos(q) * .8]; g.mode = 'lure'; g.wait = time; g.look = look || (a => a.play('shrug')); g.to = free(to, p) ? p : to; g.go(g.to, 1.9); }
      return n;
    },
    ring(route, count, { speed = 1.05, who, rest = 3 } = {}) {
      const list = who.slice(0, count).map((w, i) => { const [ox, oz] = [[0, -1.1], [-.62, 0], [.62, .15], [-.3, 1], [.75, 1.15]][i]; return { ox, oz, a: house.actor(w, route[0][0] + ox, route[0][1] + oz, 0, { solid: false }) }; }); let i = 0, wait = rest;
      const tour = { list, get mid() { const p = list.map(o => room(o.a)); return [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]; }, at: 0, onStop: null };
      m.each(dt => {
        if (list.some(o => o.a.way)) return; if ((wait -= dt) > 0) return; if (i >= route.length - 1) { if (!tour.over) { tour.over = true; tour.onStop?.(i); } wait = 5; if (tour.loop) { route = route.slice().reverse(); i = 0; tour.over = false; } else return; }
        const p = route[++i]; tour.at = i; wait = p[2] ?? .1; for (const o of list) { const q = [p[0] + o.ox * (p[3] ?? 1), p[1] + o.oz * (p[3] ?? 1)]; o.a.to(at(...q), { speed, stop: .3 }); } if (p[2]) tour.onStop?.(i);
      });
      return tour;
    },
    ahead(far = 9) { const [x, z] = mine(), q = G.state.yaw - place.turn, s = stage(), d = s ? max(.6, min(far, s.sight(x, low(x, z) + 1, z, sin(q), 0, -cos(q), far) - .5)) : 1; return [x + sin(q) * d, z - cos(q) * d]; },
    hides(tour) { return tour && gap(tour.mid, mine()) < 2 ? 1 : 0; },

    trail(to) { const goal = typeof to === 'function' ? to : () => to; let spot = lead(mine(), goal()), next = G.time + .3; return { goal, yaw: 0, get spot() { if (G.time > next) { next = G.time + .3; if (!up()) spot = lead(mine(), goal()); } return at(...spot); } }; },
    async walk(to, { r = 1.3, text, sub, icon, ring = 1.1, done } = {}) {
      if (text) m.goal(text, sub); const thing = house.trail(to), { goal } = thing; m.mark(thing, { r: ring, icon, route: false });
      await m.until(() => { if (done ? done() : gap(mine(), goal()) < r) { m.unmark(); m.sfx('coin', { vol: .4 }); return true; } }, { kind: 'go', inside: true, get spot() { return at(...goal()); }, thing, r, foot: true });
    },
    async use(to, label, { r = 1.6, text, sub, icon, when } = {}) {
      if (text) m.goal(text, sub); let did = false; const thing = house.trail(to), close = () => gap(mine(), to) < r && !up() && (!when || when());
      m.mark(thing, { r: 1.1, icon, route: false }); const b = m.button('use', { label, run: () => { did = true; }, when: close });
      await m.until(() => did, { kind: 'use', inside: true, spot: at(...to), thing, r, press: () => { if (close()) b.press(); } }); b.off(); m.unmark();
    },
    spill(x, z, r = 1.1) {
      const pool = m.pool(at(x, z), { colour: '#cfe6ee', r, opacity: .55, y: .012 }), sign = house.prop('sign', x + r + .2, z, { scale: .34, yaw: .6 }); void pool; void sign;
      return { x, z, r, hit: g => gap(room(g.a), [x, z]) < r };
    },
    chase(guards, { speed = 3.05, reach = .95, slick = [], why = 'Tackled.', who = 'cop' } = {}) {
      let grab = 0, shown = false; const limit = .8 / m.ease; house.pace = speed; house.slick = slick; for (const g of guards) { g.a.halt(); g.mode = 'hunt'; g.step = 0; g.pace = speed; }
      return m.each(dt => { let close = false; for (const g of guards) if (g.mode === 'hunt' && !g.down && !up() && gap(room(g.a), mine()) < reach) close = true; grab = close ? grab + dt : max(0, grab - dt * 1.4); if (grab > 0 || shown) { shown = grab > 0; m.meter('grab', shown ? { label: 'Break free!', value: min(1, grab / limit), tone: 'bad' } : null); } if (grab > limit && !m.bot && !m.cut.on) { m.meter('grab', null); m.fail(why, who); } });
    },
  };
  function hunt(g, dt) {
    for (const s of house.slick || []) if (!g.a.body && (g.wet || 0) < G.time && s.hit(g) && g.a.v > 1.4) { g.wet = G.time + 9; const y = g.a.yaw; g.a.knock(sin(y), -cos(y), 3.4); m.sfx('whoosh', { vol: .6 }); m.sfx('punch', { vol: .5 }); house.onSlip?.(g); return; }
    if ((g.step -= dt) > 0 || m.cut.on) return; g.step = .22; const p = room(g.a), to = mine(), d = gap(p, to); if (up()) return;
    const q = lead(p, to), l = hypot(q[0] - p[0], q[1] - p[1]) || 1; g.a.to(at(q[0] + (q[0] - p[0]) / l * .1, q[1] + (q[1] - p[1]) / l * .1), { speed: (g.quick || 1) * house.pace * (d > 14 ? 1.15 : 1) * (.76 + .24 * m.ease), stop: .3, through: true });
  }
  m.indoors(house); return house;
}
