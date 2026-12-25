import { pick, clamp, smooth, near } from './chaos-kit.js';

const { sin, cos, abs, min, max, hypot, random, PI, sign } = Math;

const storrow = {
  id: 'storrow', title: 'Storrowed', icon: 'truck', weight: 3, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 80, fore: 190 }), car = G.me.car; if (!L) return null; e.L = L;
    const gs = L.see(car ? 62 : 15, { r: 0, lo: car ? 36 : 11 }); if (gs == null) return null; const dir = car ? -1 : 1, lane_ = dir * clamp(L.w / 4, 1.7, 3.2), side = abs(L.mine - lane_) < 2.4 ? -lane_ : lane_, from = car ? gs + 62 : L.me - 34; if (from < 4 || from > L.len - 4) return null;
    const wide = L.w + 1.6, p = L.at(gs), posts = [-1, 1].map(q => { const a = L.at(gs, q * wide / 2); return K.thing('post', a.x, a.z, { h: a.h, mid: 0, up: -4.3, solid: true, hl: .3, hw: .3, last: 5 }); });
    const beam = K.thing('beam', p.x, p.z, { h: p.h, mid: 0, up: -4, stretch: true, r: 0, dead: true, last: 5 }); beam.mesh.scale.set(wide, 1, 1);
    const signs = [0, PI].map(a => { const g = K.thing(K.props.sign(['LOW CLEARANCE', '9 FT 6 IN'], 3.2, .95), p.x, p.z, { h: p.h + a, mid: 0, dead: true, last: 5 }); return g; });
    const truck = L.set(K.thing('mover', p.x, p.z, { solid: true, hl: 3.8, hw: 1.2, mid: 0, r: 1.3, last: 14, dir, side }), from, side, dir); truck.v = car ? 12 : 13;
    const slats = []; let up = truck.mesh; for (let i = 0; i < 6; i++) { const s = K.props.mesh('slat'); up.add(s); s.position.set(0, i ? 0 : 2.92, i ? -.9 : 3.55); s.rotation.set(0, 0, 0); slats.push(s); up = s; } truck.with = [...slats].reverse();
    const name = [PI / 2, -PI / 2].map(a => { const s = K.props.sign(['TWO GUYS', 'AND A HERNIA'], 3.6, 1.1, { bg: '#f3efe2', ink: '#c4481c', edge: '' }); s.position.set(sin(a) * 1.215, 1.95, .85); s.rotation.set(0, a, 0); truck.mesh.add(s); return s; }); truck.with.push(...name);
    const load = ['couch', 'carton', 'tv', 'mattress', 'toilet', 'carton', 'lamp', 'carton'], worth = { couch: 35, tv: 60, mattress: 10, toilet: 25, lamp: 20, carton: 15 }, items = []; let hit = false, k = 0, out = 0, got = 0, said = 0;
    const take = (how, v, t) => { if (t.got) return; if (how === 'car' && v < 3) return; t.got = true; got++; if (how === 'foot') { K.win(worth[t.name], 'Fell off a truck'); K.sound('coin', t); K.confetti(t.x, t.y + .5, t.z, 8, [0xffd23c, 0xffffff]); t.free(); } else { K.win(worth[t.name] * .4, 'Drive-thru furniture', 60); K.confetti(t.x, t.y + .6, t.z, 14, [0xc79358, 0xffffff, 0x8d3f5d]); } };
    K.toast('Storrow Drive has come to you.', 'truck'); K.sound('door', p, { rate: .5, vol: .9 });
    return dt => {
      const rise = smooth(e.t / .9); for (const q of posts) q.up = -4.3 * (1 - rise); beam.up = -1.2 + 4.32 * rise; signs.forEach((g, i) => { g.up = beam.up + .55; g.x = p.x + sin(g.h) * -.19; g.z = p.z + cos(g.h) * .19; }); if (e.t < .9 && random() < .5) for (const q of posts) K.fx()?.dust(q.x, q.y, q.z, 1);
      if (e.t > .7 && !said) { said = 1; K.sound('horn', truck, { vol: 1, rate: .7 }); }
      if (truck.v > 0) L.roll(truck, dt); if (truck.s > L.len - 5 || truck.s < 5) truck.v = 0;
      const ahead = truck.dir * (truck.s - gs) + 1.85;
      if (ahead > 0 && !hit) { hit = true; K.sound('crash', p, { vol: 1 }); K.shake(.6); truck.v = 9; }
      if (hit && k < 1) { k = clamp(ahead / 5.4, 0, 1); slats.forEach((s, i) => { s.rotation.x = smooth(k * 7 - (5 - i)) * (.62 + i * .06); }); K.fx()?.sparks(truck.x + (random() - .5) * 2, truck.y + 2.95, truck.z + (random() - .5) * .4, 2); if (random() < .1) K.sound('crash', p, { vol: .4, rate: 1.4 }); }
      while (hit && out < load.length && k > .12 + out * .11) { const n = load[out++], b = .4 + random() * 2.4, q = L.at(truck.s - truck.dir * b, truck.side + (random() - .5) * 1.2), t = K.thing(n, q.x, q.z, { h: random() * 6, r: n === 'couch' || n === 'mattress' ? 1 : .5, mid: .4, drag: 1.7, clang: n === 'tv' ? 'glass' : 'punch', last: 9 }); t.y = truck.y + 2.4; const s = (random() - .5) * 5; const w = random() * 4 - 3.2; t.toss(sin(truck.h) * w + cos(truck.h) * s, 4.5 + random() * 3, -cos(truck.h) * w + sin(truck.h) * s, 11); t.onTouch = (a, v) => { if (t.age > .8) take(a, v, t); }; items.push(t); }
      if (k >= 1 && truck.v > 0) { truck.v = max(0, truck.v - 9 * dt); if (truck.v < 5 && said < 2) { said = 2; K.say(truck, pick(['I rented it for ONE DAY!', 'The app said I was a CAR!', 'Is that bad? That sounded bad.']), { who: 'renter', up: 3 }); K.toast(G.me.car ? 'Free furniture. Ram it.' : 'Free furniture. Grab it.', 'cash', 'good'); } if (truck.v === 0) truck.vx = truck.vz = 0; }
      if (truck.v === 0 && said < 3 && e.t > 11) { said = 3; K.say(truck, 'Every September. EVERY September.', { who: 'renter', up: 3 }); }
      if (said >= 2 && e.t > 9) for (const q of [...posts, beam]) q.last = 6;
      return e.t > 26 || out === load.length && got === out && e.t > 8;
    };
  },
};

const geyser = {
  id: 'geyser', title: 'Old Faithful, new manholes', icon: 'ice', weight: 3, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 20, fore: 130 }), car = G.me.car; if (!L) return null; e.L = L; const first = L.see(car ? 44 : 9, { r: 0, lo: car ? 26 : 7 }); if (first == null) return null;
    const lane_ = clamp(L.w / 4, 1.4, 3), holes = [0, 1, 2].map(i => { const s = min(L.len - 4, first + i * (car ? 13 : 8)), p = L.at(s, (i % 2 ? -1 : 1) * lane_ * (car ? .55 : 1)), lid = K.thing('lid', p.x, p.z, { r: .45, mid: .03, h: random() * 6, clang: 'crash', drag: 1.4, last: 12 }); return { i, s, x: p.x, z: p.z, y: lid.y, lid, at: 1.5 + (car ? i : 2 - i) * .95, k: 0, spout: null, on: 0 }; });
    let cab = null, got = 0, wet = false, flown = false; if (!car) { const h = holes[1], p = L.at(h.s); cab = K.car(pick(['taxi', 'hatch', 'sedan']), h.x, h.z, p.h + (h.i % 2 ? PI : 0)); if (cab) { cab.park?.(); cab.hazard = true; } }
    const hiss = K.loop('fire', holes[1], .5);
    K.toast('The manholes are rattling.', 'question', 'bad', 2200);
    const blow = h => {
      h.on = 5.5; K.sound('boom', h, { vol: .8, rate: 1.3 }); K.sound('splash', h, { vol: 1 }); K.shake(.4); h.spout = K.thing('spout', h.x, h.z, { mid: 0, stretch: true, dead: true, last: .1 }); h.spout.mesh.scale.setScalar(.01);
      h.lid.toss((random() - .5) * 3, 13 + random() * 3, (random() - .5) * 3, 16); h.lid.onTouch = (how, v, t) => { if (t.age < 1 || t.up_ || t.vy > 1 || t.y > G.me.y + 1.4) return; t.up_ = true; got++; K.win(35, 'Scrap manhole cover', 60); K.sound('coin', t); if (how === 'foot') t.free(); };
      K.traffic(c => { const dx = c.x - h.x, dz = c.z - h.z, d = hypot(dx, dz); if (d < 5) c.knock(dx / (d || 1) * 7, dz / (d || 1) * 7, h.x, h.z); }); K.folk(h.x, h.z, 5, (a, p) => p.bang?.(h.x, h.z));
      if (cab && !cab.gone && hypot(cab.x - h.x, cab.z - h.z) < 3) { const l = cab.lift; l.air = true; l.hop = false; l.vy = 11.5; l.t = l.top = 0; cab.w = 2.6; cab.vx = (random() - .5) * 2; }
    };
    return dt => {
      for (const h of holes) {
        if (e.t < h.at) { const n = clamp((e.t - h.at + 1.5) / 1.5, 0, 1); h.lid.up = abs(sin(e.t * 34 + h.i)) * .09 * n; h.lid.rz = sin(e.t * 41) * .12 * n; if (random() < n * .3) K.fx()?.smoke(h.x, h.y + .1, h.z, .1, .7, 0, 0); if (n > .2 && random() < dt * 9 * n) K.sound('tick', h, { rate: .5 + random() * .2, vol: .6 }); continue; }
        if (!h.spout && h.on === 0) { h.lid.up = 0; blow(h); }
        if (h.on > 0) {
          h.on -= dt; h.k += ((h.on > .5 ? 1 : 0) - h.k) * (1 - Math.exp(-dt * (h.on > .5 ? 7 : 5))); const w = 1 + .08 * sin(e.t * 31 + h.i); h.spout.mesh.scale.set(w, max(.01, h.k * (6.4 + .5 * sin(e.t * 17 + h.i * 2))), 2 - w); h.spout.h += dt * 3;
          if (random() < dt * (G.mobile ? 16 : 30)) { const a = random() * 6.28, f = K.fx(); f?.emit(0, h.x, h.y + 5.6 * h.k, h.z, cos(a) * 2.6, .5, sin(a) * 2.6, 1.3, .4, 1.5, .62, .7, .76, .34, { fall: 7, drag: .4 }); }
          const m = K.inMe(), d = hypot(m.x - h.x, m.z - h.z);
          if (G.me.car && d < 2.6 && !flown && h.k > .3) { flown = true; const l = K.G.mods.motors?.debug?.ride?.lift, c = G.session?.car; if (l && c && !l.air) { l.air = true; l.hop = true; l.vy = 7.4; l.t = l.top = 0; l.x0 = c.x; l.z0 = c.z; K.shake(.8); } K.win(50, 'Rode the sewer express', 250); K.toast('Boston Water and Launch.', 'car', 'good'); }
          else if (!G.me.car && d < 1.7 && !wet && h.k > .3) { wet = true; K.sound('splash', null, { vol: 1 }); K.G.mods.cast?.fight?.hurt?.('geyser', 6, (m.x - h.x) / (d || 1), (m.z - h.z) / (d || 1)); K.toast('Bidet, courtesy of the city.', 'ice', 'bad'); }
          if (h.on <= 0) { h.spout.free(); hiss.vol(.2); }
        }
      }
      if (e.t > 5 && !e.told && !got) { e.told = true; K.toast('Those lids are $35 of scrap each.', 'cash'); } if (e.t > 8) hiss.vol(0);
      return e.t > 17 || got === 3;
    };
  },
};

const cashtruck = {
  id: 'cashtruck', title: 'Unsecured', icon: 'cash', weight: 2.5, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 90, fore: 200 }), car = G.me.car; if (!L) return null; e.L = L; const s = L.hide(-1, car ? 18 : 16, 60); if (s == null) return null;
    const side = clamp(L.w / 4, 1.5, 3.2) * (car && L.w > 8 ? -1 : 1), p = L.at(s, side), v = K.car('van', p.x, p.z, p.h, { paint: '#46584b', speed: 13 }); if (!v) return null;
    const goal = [40, 90, 150, 188].map(d => { const q = L.at(min(L.len - 3, L.me + d), side); return G.there(q.x, q.z); }); v.follow(goal, { speed: car ? 20 : 12, legal: false }); const hl = v.hl || 2.6, hw = v.hw || 1, H = v.H || 2.2;
    const doors = [-1, 1].map(q => K.thing('door', v.x, v.z, { q, mid: 0, dead: true, last: .1 })), signs = [-1, 1].map(q => K.thing(K.props.sign(['WICKED SECURE', 'CASH TRANSPORT'], 2.2, .62, { bg: '#ffffff', ink: '#1d4d2c' }), v.x, v.z, { q, mid: 0, dead: true, last: .1 }));
    const crowd = [], bits = [0x3f8f4f, 0x7fc38a, 0xd9f0d2]; if (!car) for (let i = 0; i < (G.mobile ? 2 : 3); i++) { const q = L.at(max(3, s - 5 - i * 2), side + (i - 1) * 1.4), a = K.person(['local', 'banker', 'student'][i], q.x, q.z, q.h, { solid: false }); if (a) crowd.push(a); }
    let next = .6, left = 13, had = 0, slow = false; K.listen('picked', o => { had += o?.amount || o?.n || 1; });
    K.sound('horn', v, { vol: .6 });
    return dt => {
      const f = sin(v.h), g = -cos(v.h), y = v.lift?.y ?? G.ground(v.x, v.z), sp = abs(v.vf || 0);
      doors.forEach(d => { d.x = v.x - f * (hl + .02) - g * d.q * (hw - .05); d.z = v.z - g * (hl + .02) + f * d.q * (hw - .05); d.y = y + .55; d.h = v.h + PI / 2 + (d.q > 0 ? 1.1 : 2.04) + d.q * .5 * sin(e.t * 7 + d.q) * min(1, sp / 6); d.up = 0; });
      signs.forEach(d => { d.x = v.x - g * d.q * (hw + .04) - f * .5; d.z = v.z + f * d.q * (hw + .04) - g * .5; d.y = y + H * .58; d.h = v.h - d.q * PI / 2 + PI; d.up = 0; });
      const d = hypot(v.x - G.me.x, v.z - G.me.z), ahead = (v.x - G.me.x) * sin(K.inMe().h) - (v.z - G.me.z) * cos(K.inMe().h); if (v.opts) v.opts.speed = ahead > 6 && d < 40 ? car ? clamp(abs(G.me.speed) * .92, 8, 16) : 5.5 : d > 70 ? 9 : car ? 22 : 12;
      if ((next -= dt) < 0 && left > 0 && d < 60) { next = .85; left--; const x = v.x - f * (hl + .7), z = v.z - g * (hl + .7); K.cash(x, z, 10 + (random() * 16 | 0)); K.confetti(x, y + 1.3, z, 10, bits, { size: .09, life: 1.8 }); K.sound('tick', v, { rate: 1.7, vol: .3 }); }
      crowd.forEach((a, i) => { if (a.body || a.freed) return; const t = L.at(max(3, L.near(v.x, v.z) - hl - 2.4 - i * 1.7), side + (i - 1) * 1.3); K.steer(a, t.x, t.z, null, 0, 0, 1.5, 5.4); if (!a.act && random() < dt * .4) a.play('cheer'); });
      if (e.t > 1.6 && !e.told) { e.told = true; K.toast(car ? 'That cash truck is leaking. Follow it.' : 'That cash truck is leaking.', 'cash', 'good'); if (crowd[0]) K.say(crowd[0], 'FINDERS KEEPERS!', { who: 'passerby' }); }
      if (e.t > 9 && !slow) { slow = true; K.say(v, 'Is it drafty in here, Gary?', { who: 'cashguard' }); }
      if (v.wrecked && left > 0) { left = 0; K.cash(v.x, v.z, 120); K.toast('The truck is fine. The money is yours.', 'cash', 'good'); }
      return v.gone || e.t > 24 || left <= 0 && e.t > 8 && next < -5;
    };
  },
};

const pub = {
  id: 'pub', title: 'Low-speed chase', icon: 'beer', weight: 3, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 60, fore: 170 }), car = G.me.car; if (!L) return null; e.L = L; const side = -clamp(L.w / 4, 1.6, 3), s = L.hide(1, car ? 60 : 30, car ? 110 : 54, side); if (s == null) return null;
    const bar = L.set(K.thing('pub', 0, 0, { solid: true, hl: 2.7, hw: 1.2, mid: 0, r: 1.5, last: 10 }), s, side, -1); bar.v = 11;
    const seats = (G.mobile ? [[-1, -1.5], [1, -.4], [-1, .7], [1, 1.8]] : [[-1, -1.5], [1, -1.5], [-1, -.4], [1, .7], [-1, 1.8], [1, 1.8]]), girls = seats.map(([q, z], i) => { const a = K.person(i ? pick(['student', 'tourist', 'jogger2', 'clerk', 'stylist']) : 'stylist', bar.x, bar.z, 0, { solid: false, floor: () => bar.y + .7 }); if (a) { a.seat = [q, z]; a.play('ride'); } return a; }).filter(Boolean);
    const cp = L.at(min(L.len - 3, s + 11), side), cop = K.car('police', cp.x, cp.z, cp.h + PI, { speed: 9 }); if (cop) { const end = L.at(4, side); cop.follow(G.there(end.x, end.z), { speed: 9, legal: false }); cop.siren?.(true); }
    const banner = [-PI / 2, PI / 2].map(a => { const b = K.props.sign(['SAME BRIDE,', 'THIRD TRY'], 2.2, .62, { bg: '#ff5fa2', ink: '#ffffff' }); b.position.set(sin(a) * 1.23, 2.42, 0); b.rotation.y = a; bar.mesh.add(b); return b; }); bar.with = banner;
    let boost = 0, done = false, said = 0, next = 2; const yell = ['PEDAL, KAREN!', 'WOOOOO!', 'He is GAINING on us!', 'I can\'t feel my legs OR my vows!', 'Is he single?'];
    const shove = () => { if (done) return; done = true; boost = 5; K.win(70, 'Getaway driver tip', 220); K.toast('You are now an accessory. Nice.', 'beer', 'good'); K.sound('cheer', bar, { vol: 1 }); K.sound('boost', bar, { vol: .8 }); K.confetti(bar.x, bar.y + 2.4, bar.z, 40); girls.forEach(a => { if (!a.body) a.play('cheer'); }); bar.side *= .4; };
    bar.onTouch = (how, v) => { if (how === 'car' && v > 2.5) shove(); };
    return dt => {
      const d = hypot(bar.x - G.me.x, bar.z - G.me.z); boost -= dt; const want = boost > 0 ? 17 : done ? 11 : d > 26 ? 9 : 2.1; bar.v += (want - bar.v) * min(1, dt * 1.6); if (bar.s < 6) bar.v = 0; L.roll(bar, dt); bar.rz = .03 * sin(e.t * 5) * (boost > 0 ? 2.4 : 1);
      for (const a of girls) { if (a.body || a.freed) continue; const [q, z] = a.seat, c = cos(bar.h), n = sin(bar.h); a.x = bar.x + q * .82 * c - z * n + bar.vx * dt; a.z = bar.z + q * .82 * n + z * c + bar.vz * dt; a.vx = a.vz = 0; a.h = bar.h - q * PI / 2; if (!a.act && random() < dt * .35) a.play(pick(['cheer', 'drink', 'wave'])); }
      if (cop && !cop.gone && cop.opts) { const gap = hypot(cop.x - bar.x, cop.z - bar.z); cop.opts.speed = done ? max(0, 3 - (e.d_ = (e.d_ || 0) + dt)) : clamp(bar.v + (gap - 9) * .8, 0, 13); }
      if ((next -= dt) < 0 && d < 40) { next = 3.4; if (done && !e.quit && cop) { e.quit = true; K.say(cop, 'Dispatch, they\'re... still pedaling.', { who: 'cop' }); } else if (said === 1 && cop && !done) { said++; K.say(cop, 'PULL THE BAR OVER.', { who: 'cop' }); } else { said++; K.say(girls[said % girls.length], yell[said % yell.length], { who: 'bride' }); } }
      if (d < 30 && !e.told) { e.told = true; K.toast(G.me.car ? 'Pedal pub vs. police. Nudge the pub.' : 'Pedal pub vs. police. Give it a push.', 'beer'); }
      if (!done) K.offer(bar, 4, 'Push the pub', 'beer', shove); else K.prompt(null);
      return done && boost < -3 || bar.s < 6 || e.t > 42 || bar.s < L.me - 45;
    };
  },
};

const TOUR = ['On your left: a building. On your right: ALSO a building.', 'That\'s where Paul Revere got his first parking ticket.', 'Everybody say QUACK! Not you, Dennis.', 'I\'m not s\'posed to drive. I\'m the ACCORDION guy.', 'This is the river. No wait. Street. STREET!', 'Fun fact! I have no license.'];
const duck = {
  id: 'duck', title: 'Off-script duck tour', icon: 'duck', weight: 2.2, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 90, fore: 200, wide: 7 }), car = G.me.car; const rig = K.fetch('quack'); if (!L || !rig) return null; e.L = L; const lane = clamp(L.w / 4, 1.6, 3.2), side = car ? lane : [-lane, lane, -L.w / 2 + 1.5, L.w / 2 - 1.5].sort((p, q) => abs(abs(p - L.mine) - 3.8) - abs(abs(q - L.mine) - 3.8))[0], s = car ? L.hide(-1, 22, 66) : L.hide(1, 36, 70, side); if (s == null) return null; const p = L.at(s, side), b = K.car('quack', p.x, p.z, p.h + (car ? 0 : PI), { paint: '#f2c531', speed: 11, spec: rig.spec, locked: true }); if (!b) return null;
    const way = (car ? [30, 80, 140, 190] : [18, -8, -45, -85]).map((d, i) => { const q = L.at(clamp(L.me + d, 3, L.len - 3), side * (car && i % 2 ? .2 : 1)); return G.there(q.x, q.z); }); b.follow(way, { speed: 12, legal: false });
    const top = () => (b.lift?.y ?? G.ground(b.x, b.z)) + 1.95, crew = ['tourist', 'student', 'lou'].slice(0, G.mobile ? 2 : 3).map((w, i) => { const a = K.person(w, b.x, b.z, 0, { solid: false, floor: top }); if (a) { a.seat = [[0, -2.6], [-.6, .6], [.6, 1.7]][i]; a.play(i ? 'ride' : 'idle'); } return a; }).filter(Boolean);
    let n = random() * 6 | 0, next = 1, near_ = 0, paid = false, quacks = 0; K.sound('quack', b, { vol: 1 });
    const blocked = () => { const x = G.me.x - b.x, z = G.me.z - b.z, on = x * sin(b.h) - z * cos(b.h), off = x * cos(b.h) + z * sin(b.h); return on > 0 && on < 11 && abs(off) < 2.4; };
    const heckle = () => { if (paid) return; paid = true; K.win(40, 'Heckled a duck tour', 150); K.say(crew[0] || b, pick(['Finally! A LOCAL! Tip that jerk!', 'Folks, a REAL townie! Don\'t feed it!']), { who: 'tourguide' }); K.sound('cheer', b, { vol: .8 }); crew.forEach(a => !a.body && a.play('cheer')); K.confetti(b.x, top() + 1.5, b.z, 22); K.toast('The tourists throw money at you.', 'cash', 'good'); };
    return dt => {
      const c = cos(b.h), f = sin(b.h), sw = .05 * sin(e.t * 2.3); for (const a of crew) { if (a.body || a.freed) continue; const [q, z] = a.seat; a.x = b.x + q * c - z * f + (b.vx || 0) * dt; a.z = b.z + q * f + z * c + (b.vz || 0) * dt; a.vx = a.vz = 0; a.h = b.h + (a === crew[0] ? PI + sw * 6 : 0); if (!a.act && random() < dt * .5) a.play(a === crew[0] ? pick(['point', 'drink', 'wave']) : pick(['wave', 'cheer'])); }
      const d = hypot(b.x - G.me.x, b.z - G.me.z), m = K.inMe(), ahead = (b.x - m.x) * sin(m.h) - (b.z - m.z) * cos(m.h); if (b.opts) b.opts.speed = paid ? 14 : car && G.me.car ? clamp(abs(G.me.speed) + (ahead > 9 ? -3 : ahead < 2 ? 6 : 0), 5, 24) : blocked() ? 0 : ahead < -3 ? 7 : d < 16 ? 2.2 : 11;
      if ((next -= dt) < 0 && d < 45 && !(paid && next > -2)) { next = 4.6; if (!paid) K.say(crew[0] || b, TOUR[n++ % TOUR.length], { who: 'tourguide' }); if (quacks++ % 2) K.sound('quack', b, { vol: .9, rate: .8 + random() * .4 }); }
      if (d < 26 && !e.told) { e.told = true; K.toast(G.me.car ? 'Drunk duck tour. Stay beside it.' : 'Drunk duck tour. Heckle it.', 'duck'); }
      if (!paid) { K.offer(b, 11.5, 'Heckle the guide', 'speech', heckle); if (G.me.car && d < 13) { near_ += dt; if (near_ > 6) heckle(); } } else K.prompt(null);
      return b.gone || e.t > 34 || paid && (d > 60 || (e.p_ = (e.p_ || 0) + dt) > 8);
    };
  },
};

export const ROAD = [storrow, geyser, cashtruck, pub, duck];
