const { sin, cos, atan2, hypot, min, max, PI } = Math;

function road(m, back, ahead) {
  const G = m.game, w = G.city.world, me = G.me, first = w.nearestRoadPoint(me.x, me.z), width = first?.width || 9;
  let yaw = first?.heading ?? me.yaw; if (cos(yaw - me.yaw) < 0) yaw += PI;
  const start = first && first.dist < 25 ? first : me, run = (far, flip) => {
    const out = []; let x = start.x, z = start.z, y = yaw + (flip ? PI : 0), blind = 0;
    for (let d = 0; d < far && blind < 12; d += 4) {
      const ax = x + sin(y) * 4, az = z - cos(y) * 4, q = w.nearestRoadPoint(ax, az); let t = q?.heading ?? y; if (cos(t - y) < 0) t += PI;
      if (q && q.dist < 5 && cos(t - y) > .9 && hypot(q.x - x, q.z - z) > 1) { x = q.x; z = q.z; y = t; blind = 0; } else { if (w.buildingAt(ax, az)) break; x = ax; z = az; blind++; }
      out.push([x, z]);
    }
    return blind ? out.slice(0, out.length - blind) : out;
  };
  const behind = run(back, true).reverse(), pts = [...behind, [start.x, start.z], ...run(ahead, false)], L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const spot = s => { const n = pts.length - 1; if (n < 1) return [start.x + sin(yaw) * s, start.z - cos(yaw) * s]; let i = 1; while (i < n && L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
  const at = (s, side = 0) => { const a = spot(s - 3), b = spot(s + 3), p = spot(s), h = atan2(b[0] - a[0], a[1] - b[1]); return { x: p[0] + cos(h) * side, z: p[1] + sin(h) * side, h }; };
  return { at, width, from: L[behind.length], length: L.at(-1), pts };
}

export function horse(m) {
  const G = m.game, spot = m.behind(24), h = m.get('biscuit', () => m.actor('horse', spot, G.me.yaw, { exact: true })), d = m.get('duggan', () => m.actor('duggan', spot, G.me.yaw, { exact: true }));
  if (h.mount) h.mount(d); return h;
}

export async function gallop(m, truckKinds, cops) {
  const G = m.game, line = road(m, 190, 190), sim = G.life?.traffic?.sim, mine = G.session?.rig?.carGroup, b = horse(m), duggan = m.has('duggan');
  if (sim?.list) for (let i = sim.list.length - 1; i >= 0; i--) { const c = sim.list[i]; if (line.pts.some(p => hypot(p[0] - c.x, p[1] - c.z) < 16)) sim.take?.(c); }
  const lane = max(2.7, min(4, line.width * .25)), s0 = max(60, min(line.from, line.length - 172)), p0 = line.at(s0, lane), truck = m.car(truckKinds, G.there(p0.x, p0.z), 0), two = cops.map(o => o.c).slice(0, 2);
  let s = s0, gap = 46, goal = 30, pace = 5; const cruise = 12;
  const put = (c, d, side, v) => { const p = line.at(d, side); c.x = p.x; c.z = p.z; c.h = p.h; c.v = c.vf = v; c.vx = sin(p.h) * v; c.vz = -cos(p.h) * v; c.w = 0; c.job = ''; c.path = null; };
  const ride = (d, side, v) => { const p = line.at(d, side); b.x = p.x; b.z = p.z; b.h = p.h; b.v = v; b.vx = b.mx = sin(p.h) * v; b.vz = b.mz = -cos(p.h) * v; b.wh = 0; }; b.stopWay?.(false); b.steered = () => {}; b.safe = true;
  const off = m.each(dt => {
    if (sim?.list) { const p = line.at(s - 12); for (const c of sim.list) if (hypot(p.x - c.x, p.z - c.z) < 75) c.v = c.a = 0; for (let d = 14; d < 90; d += 12) { const q = line.at(s + d); for (let i = sim.list.length - 1; i >= 0; i--) if (hypot(q.x - sim.list[i].x, q.z - sim.list[i].z) < 13) sim.take?.(sim.list[i]); } }
    const v = min(cruise, max(.5, (line.length - s - 8) * .8)); s += v * dt; gap += max(-pace * dt, min(pace * dt, goal - gap));
    put(truck, s, lane, v); two.forEach((c, i) => put(c, s - 17 - i * 7, i ? -lane : lane, v)); ride(s - gap, 0, v + (gap > goal + .3 ? pace : 0));
  });
  for (const c of [truck, ...two]) c.soft = true; for (const c of two) c.siren?.(true); if (mine) mine.visible = false;
  const beat = (g, to, p) => () => { gap = g; goal = to; pace = p; };
  try {
    await m.scene({ at: m.mine(), yaw: G.me.yaw }, [
      { from: { on: b, r: 3.4, u: .9, f: 7 }, to: { on: b, r: 2.5, u: 1.35, f: 4.9 }, look: { on: b, u: .95, f: .3 }, lookTo: { on: b, u: 1.35, f: .2 }, fov: 42, t: 3.4, swing: 0, music: 'chase', act: () => { beat(58, 38, 4)(); m.sfx('neigh', { at: b.spot }); }, say: ['duggan', 'This is Sergeant Duggan! I\'m gluten free! And I have a HORSE!'] },
      { from: { on: truck, r: -lane + 1.7, u: 1.5, f: -7.5 }, to: { on: truck, r: -lane + 1.5, u: 1.25, f: -7 }, look: { on: b, u: 1.35 }, fov: 40, wide: true, t: 2.7, swing: 0, act: () => { beat(33, 13, 7.5)(); m.sfx('siren', { at: two[0]?.spot || b.spot, vol: .6 }); } },
      { from: { on: truck, r: -5.2, u: 2.4, f: 7.5 }, to: { on: truck, r: -4.4, u: 2, f: 6.2 }, look: { on: truck, r: -1.2, u: 1.7, f: -3.5 }, fov: 48, wide: true, t: 2.7, swing: 0, act: beat(17, 5, 6), say: ['fitzy', 'Gluten free? Who the fuck\'s gluten free? We got NOTHING!'] },
      { from: { on: b, r: -2.1, u: 2.2, f: 3.1 }, to: { on: b, r: -1.6, u: 2.35, f: 2.4 }, look: { on: b, u: 2.2, f: -.1 }, fov: 38, t: 2.2, swing: 0, act: beat(5, 4, 2), say: ['fitzy', 'Hang on. A horse\'ll eat any old shit.'] },
    ]);
  } finally {
    off(); b.steered = null; b.mx = b.mz = b.vx = b.vz = 0; if (mine) mine.visible = true; m.free(truck);
    if (!m.ended) { two.forEach((c, i) => { c.soft = false; const q = G.here(m.behind(26 + i * 9, i ? 1.8 : -1.8)); Object.assign(c, { x: q.x, z: q.z, h: G.me.yaw, v: 0, vf: 0, vx: 0, vz: 0, path: null }); }); b.place(m.behind(12), G.me.yaw - G.here(m.mine()).turn); b.v = 0; if (duggan && !b.rider) b.mount?.(duggan); }
  }
}

export async function feast(m, cops = []) {
  const G = m.game, b = m.has('biscuit'), at = m.behind(24), yaw = G.me.yaw - G.here(m.mine()).turn, crumbs = []; b.safe = true; b.deep = 1.35;
  b.stopWay?.(false); b.place(at, yaw); b.v = 0;
  const bend = c => { b.play('graze'); b.t = c / .22 - (b.seed || 0) + 100 / .22; };
  const floor = (r, f) => m.off(at, r, f, yaw);
  const still = m.each(() => cops.slice(0, 2).forEach((o, i) => { const c = o.c, p = G.here(floor(i ? 3.4 : -3.6, -9 - i * 3)); Object.assign(c, { x: p.x, z: p.z, h: yaw + p.turn, v: 0, vf: 0, vx: 0, vz: 0, w: 0, path: null }); }));
  try {
    await m.scene({ at, yaw }, [
      { from: { on: b, r: 2.4, u: .7, f: 5.4 }, to: { on: b, r: 2, u: .75, f: 4.7 }, look: { on: b, u: .85, f: .9 }, fov: 42, t: 1.9, swing: 0, music: 'comedy', act: () => {
        bend(.04); const p = G.here(floor(0, 4)); m.props.toss('donut', 10, { x: p.x, y: G.ground(p.x, p.z) + 1.5, z: p.z }, { v: 1.6, up: 2, scale: .95, life: 2.4 });
        [[-.3, 1.25, 0], [.05, 1.2, 0], [.38, 1.3, 0], [-.12, 1.55, 0], [.24, 1.6, 0], [.05, 1.92, 0], [-.1, 1.32, .17], [.2, 1.4, .17], [.03, 1.66, .17], [.05, 1.45, .34]].forEach(([r, f, y], i) => crumbs.push(m.prop('donut', floor(r, f), { scale: .85, yaw: i, y }))); crumbs.push(m.prop('donutbox', floor(-.75, 1.9), { scale: .95, yaw: .5 })); m.sfx('neigh', { at });
      } },
      { from: { on: b, r: 2.9, u: 1, f: 3.6 }, to: { on: b, r: 2.5, u: .9, f: 3.2 }, look: { on: b, u: .42, f: 1.2 }, fov: 42, t: 2.8, swing: 0, act: () => bend(.15), say: ['duggan', 'Biscuit, no. Biscuit. BISCUIT, NO!'] },
      { from: { on: b, r: -1.7, u: 2.5, f: 2.9 }, to: { on: b, r: -1.4, u: 2.45, f: 2.5 }, look: { on: b, u: 2.15, f: -.1 }, fov: 36, t: 1.5, swing: 0, act: () => { bend(.15); if (crumbs.length) m.free(crumbs.splice(6, 4)); } },
      { from: { on: b, r: 4.4, u: 1.9, f: 5.2 }, to: { on: b, r: 4.9, u: 2.1, f: 6 }, look: { on: b, u: 1.1, f: .6 }, fov: 42, wide: true, t: 2, swing: 0, act: () => bend(.15), say: ['fitzy', 'HA! Suck on that, Sarge! Good horse!'] },
    ]);
  } finally { still(); b.safe = false; if (!m.ended) b.play('graze'); }
}
