import { pick, clamp, smooth, near } from './chaos-kit.js';

const { sin, cos, abs, min, max, hypot, random, PI, atan2, sign, exp } = Math;

const geese = {
  id: 'geese', title: 'Goose checkpoint', icon: 'goose', weight: 3, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 10, fore: 120 }), car = G.me.car; let mid, h, wide = 5; if (L) { const s = L.see(car ? 46 : 12, { r: 0, lo: car ? 26 : 8 }); if (s == null) return null; mid = L.at(s); h = mid.h; wide = L.w; e.L = L; } else if (car) return null; else { mid = K.spotAhead(11, 2.5); if (!mid) return null; h = mid.h; }
    const N = G.mobile ? 5 : 7, flock = []; for (let i = 0; i < N; i++) { const a = (i / (N - 1) - .5) * min(9, wide * .8), b = (i % 2 ? 1.1 : -1.1) + random() * .6, x = mid.x + cos(h) * a + sin(h) * b, z = mid.z + sin(h) * a - cos(h) * b; if (G.city.world.buildingAt(x, z)) continue; const g = K.beast('goose', x, z, h + PI + (random() - .5) * 1.6, { size: i === 0 ? 1.3 : .95 + random() * .15 }); if (g) { g.land = 5 + i * .8; g.lift = 9; g.i = i; flock.push(g); } } if (flock.length < 3) { flock.forEach(g => g.free()); return null; }
    const wall = K.guest({ x: mid.x, z: mid.z, y: G.ground(mid.x, mid.z), h, hl: 1.8, hw: min(5, wide * .45) }), boss = flock[0]; let gone = 0, mad = false, horn = 0, next = 1.5;
    const shoo = (g, dx, dz) => { if (g.shooed) return; g.shooed = true; gone++; const d = hypot(dx, dz) || 1; g.scare(dx / d, dz / d); g.play('flap'); K.sound('honk', g, { vol: .8, rate: 1 + random() * .3 }); K.confetti(g.x, g.y + .6, g.z, 7, [0xffffff, 0x8a7a63], { speed: 2 }); K.win(8, 'Goose removed', 30); };
    K.listen('horn', o => { if (!o || o.on === false) return; horn++; for (const g of flock) if (!g.shooed && !g.down && hypot(g.x - G.me.x, g.z - G.me.z) < 24 && random() < .55) shoo(g, g.x - G.me.x, g.z - G.me.z); }); K.listen('struck', o => { if (o?.beast && flock.includes(o.beast)) shoo(o.beast, o.beast.x - G.me.x, o.beast.z - G.me.z); });
    K.sound('honk', mid, { vol: 1 });
    return dt => {
      let left = 0; const t = e.t; for (const g of flock) { if (g.freed) continue; const down = max(0, 1 - (t - g.i * .13) / 1.5); if (down > 0) { g.lift = down * down * 9; if (!g.act) g.play('flap'); } else if (!g.set_) { g.set_ = true; g.base = g.i % 3 ? 'graze' : 'display'; K.fx()?.dust(g.x, g.y, g.z, .6); }
        if (g.shooed || g.down) { continue; } left++; const dx = g.x - G.me.x, dz = g.z - G.me.z, d = hypot(dx, dz); if (t > 2 && d < (G.me.car ? 3.4 : 1.5) && (g !== boss || G.me.car)) shoo(g, dx, dz); }
      if ((next -= dt) < 0) { next = 1.2 + random() * 1.6; const g = pick(flock); if (!g.freed && !g.shooed) { g.play(pick(['honk', 'hiss', 'flap'])); K.sound('honk', g, { vol: .55, rate: .85 + random() * .35 }); } }
      if (t > 2 && !e.told) { e.told = true; K.toast(car ? 'Goose checkpoint. Lean on the horn.' : 'Goose checkpoint. Shoo them. Not the big one.', 'goose', 'bad'); }
      if (t > 3.4 && !mad && !G.me.car && !boss.shooed && !boss.freed) { mad = true; boss.fight({ power: 5, leash: 34 }); K.sound('honk', boss, { vol: 1, rate: .7 }); }
      wall.hw = left > 1 ? wall.hw : .01; if (gone >= flock.length - 1 && !e.paid) { e.paid = true; K.win(45, 'Road reopened', 150); K.toast('Traffic salutes you. With one finger.', 'cash', 'good'); }
      if (e.paid) e.out = (e.out || 0) + dt; if (t > 27 || e.out > 3) { for (const g of flock) if (!g.freed && !g.down) { g.shooed = true; g.scare(g.x - G.me.x, g.z - G.me.z); } return true; } return false;
    };
  },
};

const donut = {
  id: 'donut', title: 'The rolling donut', icon: 'donut', weight: 2.6, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 90, fore: 170 }), car = G.me.car; if (!L) return null; e.L = L; const s = L.see(car ? 105 : 48, { r: 0, lo: car ? 60 : 28, hi: 150 }); if (s == null) return null; const R = 2.05, side0 = (random() - .5) * L.w * .3;
    const d = L.set(K.thing('donut', 0, 0, { mid: 0, up: R, r: 1.5, hl: 2, hw: .9, last: 5 }), s, side0, -1), holes = Array.from({ length: 5 }, (_, i) => { const t = L.set(K.thing('hole', 0, 0, { mid: .26, r: .5, last: 8 }), s + 5 + i * 1.8, (i % 3 - 1) * 1.6, -1); t.v = 0; return t; }), chef = K.person('clerk', d.x, d.z, d.h, { solid: false });
    d.v = 0; let hop = 0, vy = 0, hit = false, got = 0, dodged = false, hum = K.loop('crowd', d, .01), chop = 0, tease = 0;
    const bang = (x, z, dx, dz) => { K.sound('punch', d, { rate: .5, vol: 1 }); K.confetti(x, d.y + 1.5, z, 14, [0xff6fae, 0xffd83d, 0xffffff, 0x4bb7f0]); vy = 4; };
    d.onTouch = (how, v) => { if (hit || G.time - d.hitAt < 1) return; if (how === 'car') { hit = true; d.hitAt = G.time; const m = K.inMe(); bang(d.x, d.z); K.shake(.5); d.dir *= -1; d.v = max(14, abs(m.v) * 1.3); vy = 9; K.win(60, 'Slam dunk', 200); K.toast('Glaze on the windshield. Worth it.', 'donut', 'good'); const c = G.session?.car; if (c) c.vx *= .45; } else if (d.v > 3) { hit = true; d.hitAt = G.time; const dx = -sin(d.h), dz = cos(d.h); bang(G.me.x, G.me.z); G.mods.cast?.fight?.hurt?.('donut', 12, dx, dz); K.shake(.8); K.toast('Flattened by a donut. A local death.', 'donut', 'bad'); } };
    for (const h of holes) h.onTouch = how => { if (h.got) return; h.got = true; got++; K.win(8, 'Donut hole', 25); K.sound(how === 'foot' ? 'burp' : 'coin', h, { vol: .6 }); K.confetti(h.x, h.y + .4, h.z, 8, [0xc98945, 0xffffff, 0xff6fae]); h.free(); if (got === 5) { K.win(30, 'A half dozen, minus one', 60); K.toast('All five holes. Breakfast is served.', 'donut', 'good'); } };
    K.toast('WATCH OUT! DONUT!', 'donut', 'bad', 2200); K.sound('crash', d, { vol: .7, rate: .6 });
    return dt => {
      if (e.t < .9) { d.rx = sin(e.t * 9) * .12; } else d.v += ((hit ? 6 : car ? 13 : 9.5) - d.v) * min(1, dt * .8);
      if (d.s > 4 && d.s < L.len - 3) L.roll(d, dt); else d.v = 0; d.side = side0 + sin(e.t * .9) * min(1.6, L.w * .16); d.h += .6 * sin(e.t * 1.9 + .8); d.rx -= d.v / R * dt; hop += vy * dt; vy -= 13 * dt; if (hop < 0) { hop = 0; if (vy < -2.2) { vy *= -.42; K.sound('punch', d, { rate: .55, vol: .5 }); K.fx()?.dust(d.x, d.y, d.z, 1.6); } else vy = d.v > 5 && random() < dt * 1.2 ? 3.4 : 0; } d.up = R + hop; const sq = 1 - max(0, .16 - hop) * .5; d.stretch = true; d.mesh.scale.set(1 + (1 - sq), 1, 1);
      hum.move(d.x, d.z); holes.forEach((h, i) => { if (h.gone) return; h.v = max(0, (e.t > 1.1 + i * .16 ? 7.5 : 0) - max(0, e.t - 6 - i * .5) * 3.2); if (h.v > 0) L.roll(h, dt); h.up = abs(sin(e.t * 5 + i)) * .5 * min(1, h.v / 5); h.rx -= h.v / .26 * dt; });
      if (chef && !chef.freed && !chef.body) { const p = L.at(clamp(d.s - d.dir * 7, 3, L.len - 3), d.side); K.steer(chef, p.x, p.z, null, 0, 0, 1.4, 5.6); if (e.t > 1.6 && !tease) { tease = 1; K.say(chef, 'THAT\'S THE DEPOSIT!', { who: 'baker' }); } }
      if ((chop -= dt) < 0 && d.v > 3) { chop = .12; K.traffic(c => { const dx = c.x - d.x, dz = c.z - d.z; if (abs(dx) + abs(dz) < 6 && hypot(dx, dz) < 3.2 && c !== e.last) { e.last = c; c.knock(sin(d.h) * 5, -cos(d.h) * 5, d.x, d.z); bang(c.x, c.z); vy = 6.5; } }); K.folk(d.x, d.z, 2, a => K.topple(a, sin(d.h) + (random() - .5), -cos(d.h) + (random() - .5), 5)); K.folk(d.x, d.z, 13, (a, p) => { if (random() < .1) p.bang?.(d.x, d.z); }); }
      if (!hit && !dodged && d.s < L.near(G.me.x, G.me.z) - 2) { dodged = true; if (hypot(d.x - G.me.x, d.z - G.me.z) < 9) { K.win(25, 'Dodged a donut', 80); K.toast(holes.some(h => !h.gone) ? 'Dodged it. Grab the holes!' : 'Dodged it.', 'donut', 'good'); } }
      const far = hypot(d.x - G.me.x, d.z - G.me.z); if (!e.pop && (e.t > 15 || far > 70 && e.t > 6 || d.v === 0 && e.t > 4)) { e.pop = true; K.sound('boom', d, { rate: 1.8, vol: .7 }); K.confetti(d.x, d.y + 2, d.z, 44, [0xff6fae, 0xffd83d, 0xffffff, 0xc98945], { speed: 7, size: .12 }); d.free(); if (chef && !chef.body) { chef.steer_ = null; chef.play('shrug'); } hum.vol(0); }
      return e.pop && (e.t > 20 || holes.every(h => h.gone));
    };
  },
};

const redcoats = {
  id: 'redcoats', title: 'The British are lost', icon: 'flag', weight: 2.6, foot: true, car: false,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 60, fore: 130 }); if (!L) return null; e.L = L; const s = L.see(30, { r: 0, lo: 17, hi: 48 }); if (s == null) return null; const n = G.mobile ? 6 : 9, side = clamp(L.w * .1, 0, 1.5);
    const squad = { s, dir: -1, v: 1.9 }, men = Array.from({ length: n }, (_, i) => { const r = i ? 1 + ((i - 1) / 2 | 0) : 0, q = i ? ((i - 1) % 2 ? .62 : -.62) : 0, p = L.at(s + r * 1.35, side + q), a = K.person(i ? 'redcoat' : { like: 'redcoat', fig: 'm3', name: 'Captain' }, p.x, p.z, p.h + PI, { solid: false }); if (!a) return null; a.rank = r; a.wing = q; a.gun_ = i ? K.thing('musket', p.x, p.z, { mid: 0, dead: true, last: .1 }) : null; return a; }).filter(Boolean); if (men.length < 3) return null;
    const cap = men[0]; let state = 'march', t0 = 0, beat = 0, fired = 0, turned = 0; const block = K.guest({ x: 0, z: 0, y: 0, h: 0, hl: 3.6, hw: 1.2 });
    const about = text => { state = 'about'; t0 = e.t; K.say(cap, text, { who: 'redcoat' }); cap.play('point'); };
    const send = () => { if (state !== 'ask') return; K.win(40, 'Tour guide fee', 0); K.toast('Quincy will never see it coming.', 'flag', 'good'); about('To QUINCY! About... FACE!'); };
    K.listen('struck', o => { if (state !== 'flee' && o?.actor && men.includes(o.actor)) { state = 'flee'; t0 = e.t; K.say(cap === o.actor ? men[1] : cap, 'FIRE AT WILL! ...Which one\'s Will?', { who: 'redcoat' }); } });
    K.sound('horn', cap, { vol: .3, rate: 1.5 });
    return dt => {
      const near_ = L.near(G.me.x, G.me.z), d = hypot(cap.x - G.me.x, cap.z - G.me.z), moving = state === 'march' || state === 'away';
      if (state === 'march' && d < 5.5) { state = 'ask'; t0 = e.t; K.say(cap, 'You there! Which way to Lexington?', { who: 'redcoat', s: 4 }); cap.play('talk'); K.toast('They are 250 years late. Help. Or "help".', 'flag'); }
      if (state === 'ask' && e.t - t0 > 10) about('No help at all. We march for BRUNCH!');
      if (state === 'about' && e.t - t0 > 1.6) { state = 'away'; squad.dir *= -1; }
      squad.v = state === 'march' && d > 12 ? 2.8 : 1.9; if (moving) squad.s = clamp(squad.s + squad.dir * squad.v * dt, 4, L.len - 4);
      if (moving && (beat -= dt) < 0) { beat = .52; K.sound('punch', cap, { rate: .55, vol: .14 }); K.sound('tick', cap, { rate: .7, vol: .3 }); }
      const face = squad.dir > 0 ? 0 : PI; men.forEach((a, i) => { if (a.freed) return; if (!a.body && state !== 'flee') { const lead = state === 'away' && turned ? -1 : 1, p = L.at(clamp(squad.s + a.rank * 1.35, 2, L.len - 2), side + a.wing), h = p.h + face, v = moving ? squad.v : 0, to = state === 'ask' ? atan2(G.me.x - a.x, a.z - G.me.z) : state !== 'about' ? h : e.t - t0 < .25 + i * .09 ? h : h + PI; K.steer(a, p.x, p.z, to, sin(h) * v, -cos(h) * v, 1.8, 3.2); if (!moving && hypot(p.x - a.x, p.z - a.z) < 1.6) { a.steer_[0] = a.steer_[1] = 0; a.steer_[2] = to; } } else if (state === 'flee' && !a.body && !a.ran) { a.ran = true; a.steer_ = null; const g = a.gun_; if (g && !G.reduced) { K.fx()?.smoke(g.x + sin(a.h) * .6, g.y + 1.9, g.z - cos(a.h) * .6, .1, 1.6); } G.after(.7 + random() * .8, () => { if (!a.freed && !a.body) { const p = L.at(clamp(squad.s + 60, 3, L.len - 3), (random() - .5) * L.w); a.to(G.there(p.x, p.z), { speed: 5 }); a.play('hot'); } }); }
        const g = a.gun_; if (g && !g.gone) { if (a.body && !g.loose) { g.dead = true; g.toss((random() - .5) * 3, 3, (random() - .5) * 3, 8); g.lay = PI / 2; } else if (!g.loose) { const c = cos(a.h), n = sin(a.h); g.x = a.x + c * .2 + n * .05; g.z = a.z + n * .2 - c * .05; g.y = a.y + 1.42 + abs(sin(e.t * 6 + i)) * (moving ? .025 : 0); g.up = 0; g.h = a.h; g.rx = -.22; g.rz = .04; } } });
      const p = L.at(clamp(squad.s + 2.6, 2, L.len - 2), side); block.x = p.x; block.z = p.z; block.h = p.h; block.y = G.ground(p.x, p.z);
      if (state === 'flee' && !fired) { fired = 1; K.sound('shot', cap, { vol: .5 }); K.sound('fart', cap, { vol: .8 }); K.toast('Every musket missed. Classic.', 'gun', 'good'); K.win(30, 'Repelled the British'); }
      if (state === 'ask') K.offer(cap, 6.5, 'Send them to Quincy', 'flag', send); else K.prompt(null);
      return (state === 'away' || state === 'flee') && e.t - t0 > 12 || e.t > 48;
    };
  },
};

const chairs = {
  id: 'chairs', title: 'Space saver war', icon: 'cone', weight: 2.6, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 20, fore: 110, wide: 7 }), car = G.me.car; if (!L) return null; e.L = L; const side = max(1.6, L.w / 2 - 1.5), s = L.see(car ? 42 : 11, { side, r: 1.2, lo: car ? 24 : 7 }); if (s == null) return null;
    const put = (n, ds, q, o) => { const p = L.at(s + ds, side + q); return K.thing(n, p.x, p.z, { h: p.h + (random() - .5) * .8, r: .45, mid: .4, size: .02, grow: 3, last: 8, clang: 'punch', ...o }); }, kit = [put('chair', 0, 0), put('cone', -1.9, .3), put('ironing', 1.9, 0, { h: L.at(s).h + PI / 2 }), put('chair', 2.9, -.5)], chair = kit[0];
    const A = L.at(s - .7, side - 1.4), B = L.at(s + .5, side - 2.8), a = K.person('sully', A.x, A.z, A.h, { hp: 60 }), b = K.person('lou', B.x, B.z, B.h + PI, { hp: 60 }); if (!a || !b) return null; a.face(b); b.face(a); const lines = ['That\'s MY spot! I shoveled it!', 'It\'s DRY, Kevin! It\'s DRY out!', 'I shoveled it in FEBRUARY!', 'My CHAIR was here first!', 'My chair is OLDER than your chair!', 'My father DIED in that chair!', 'He\'s in FLORIDA, Kevin!'];
    let n = 0, next = .8, war = false, mine = false; const out = [];
    const rage = car_ => { if (war) return; war = true; a.play('cheer'); b.play('cheer'); K.say(a, car_ ? 'MY CHAIR! GET THAT CAR!' : 'HE\'S GOT THE CHAIR!', { who: 'richie' }); K.toast(car_ ? 'You ended a nine-year feud.' : 'Two idiots, one cause: you.', 'fist', car_ ? 'good' : 'bad'); if (!car_) G.after(.6, () => { for (const p of [a, b]) if (!p.freed && !p.down) K.G.mods.cast?.brawl?.(p, { fists: true, cash: 30, power: 5, leash: 28 }); }); };
    const grab = () => { if (mine || war) return; mine = true; chair.free(); K.win(20, 'Vintage lawn chair'); K.sound('coin'); rage(false); };
    for (const t of kit) t.onTouch = (how, v) => { if (how === 'foot') { if (!t.loose && G.me.speed > 3.2) { t.toss(sin(G.me.yaw) * 4, 3, -cos(G.me.yaw) * 4, 8); rage(false); } return; } if (t.hitBy || v < 2) return; t.hitBy = true; const m = K.inMe(); if (!t.loose) { t.toss(sin(m.h) * m.v * 1.1, 4 + abs(m.v) * .2, -cos(m.h) * m.v * 1.1, 12); K.sound('punch', t); } K.win(12, 'Freed the space', 90); K.confetti(t.x, t.y + .5, t.z, 10, [0x2f9e6e, 0xff5a17, 0xffffff]); rage(true); };
    K.sound('door', chair, { vol: .5 });
    return dt => {
      if (!war) { if ((next -= dt) < 0 && hypot(a.x - G.me.x, a.z - G.me.z) < 50) { const p = n % 2 ? b : a; next = 2.5; if (n < 14) K.say(p, lines[n % lines.length], { who: n % 2 ? 'sal' : 'richie', s: 2.3 }); p.play(n % 3 === 2 ? 'point' : 'talk'); n++; if (n > 4 && n % 2) { const o = p === a ? b : a; p.play('shove'); G.after(.3, () => { if (!o.freed && !o.body && !war) { o.hurtBy(4, o.x - p.x, o.z - p.z, { push: 2.4, by: 'them' }); K.sound('punch', o, { vol: .4 }); } }); } } if (e.t > 1.4 && !e.told) { e.told = true; K.toast(car ? 'Space saver war. The lane is right there.' : 'Space saver war. That chair looks valuable.', 'cone'); } }
      if (!mine && !war) K.offer(chair, 3.2, 'Steal the chair', 'fist', grab); else { K.prompt(null); e.w = (e.w || 0) + dt; }
      return e.w > (mine ? 18 : 7) || e.t > 32 || war && a.down && b.down && e.w > 2;
    };
  },
};

const marathon = {
  id: 'marathon', title: 'Eight months late', icon: 'trophy', weight: 2.4, foot: true, car: true,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 30, fore: 130 }), car = G.me.car; if (!L) return null; e.L = L; const s = L.see(car ? 58 : 13, { r: 0, lo: car ? 34 : 9 }); if (s == null) return null; const p = L.at(s), run = L.see(car ? 88 : 27, { r: 0, lo: car ? 60 : 19, hi: 130 }) ?? min(L.len - 4, s + 14); if (run - s < 6) return null;
    const arch = K.thing('arch', p.x, p.z, { h: p.h, mid: 0, size: .04, dead: true, last: 6 }), front = K.thing(K.props.sign(['FINISH'], 3.6, .95, { bg: '#1f58c4', ink: '#ffd21f', edge: '#ffd21f' }), p.x, p.z, { h: p.h, mid: 0, dead: true, last: .1 }), back = K.thing(K.props.sign(['FINISH'], 3.6, .95, { bg: '#1f58c4', ink: '#ffd21f', edge: '#ffd21f' }), p.x, p.z, { h: p.h + PI, mid: 0, dead: true, last: .1 }), tape = K.thing('ribbon', p.x, p.z, { h: p.h, mid: 0, stretch: true, dead: true, last: .1 }); tape.mesh.scale.set(5.4, 1, 1); tape.mesh.visible = false;
    const q = L.at(run, 0), r = K.person('jogger', q.x, q.z, q.h + PI, { hp: 40 }); if (!r) return null; const fans = [-1, 1].map(k => { const f = L.at(s - 1.2, k * 4.4); if (!K.free(f.x, f.z, .4)) return null; const a = K.person(k < 0 ? 'student' : 'dot', f.x, f.z, f.h - k * PI / 2, {}); a?.watch?.(); return a; }).filter(Boolean);
    let was = null, over = '', pace = 0, moan = 0; const me = () => { const m = K.inMe(); return { f: (m.x - p.x) * sin(p.h) - (m.z - p.z) * cos(p.h), l: (m.x - p.x) * cos(p.h) + (m.z - p.z) * sin(p.h) }; };
    K.toast('A finish line? In December?', 'trophy'); K.sound('boost', p, { vol: .4, rate: .6 });
    const cheer = () => { K.confetti(p.x, p.y ?? arch.y + 3, p.z, 46, undefined, { speed: 6, size: .09 }); K.sound('cheer', arch, { vol: 1 }); fans.forEach(f => f.play('cheer')); };
    return dt => {
      arch.size = min(1, .04 + smooth(e.t / 1.5) * .96 * (1 + .05 * sin(e.t * 9) * max(0, 1 - e.t / 3))); arch.mesh.scale.setScalar(arch.size); const top = arch.y + 3.72 * arch.size; [front, back].forEach(g => { g.y = top; g.up = 0; g.size = arch.size; g.x = p.x - sin(g.h) * .62; g.z = p.z + cos(g.h) * .62; }); tape.mesh.visible = !over && e.t > 1.4;
      const m = me(); if (was !== null && !over && e.t > 1.5 && sign(m.f) !== sign(was) && abs(m.l) < 3.2 && abs(was) < 6) { over = 'you'; e.end = e.t; cheer(); K.win(100, 'Won the marathon', 300); G.mods.ui?.toast?.('YOU WON THE BOSTON MARATHON*', { icon: 'trophy', tone: 'good', ms: 3600 }); K.say(r, 'EIGHT... MONTHS...', { who: 'runner', s: 3.5 }); r.steer_ = null; G.after(.5, () => { if (!r.freed && !r.body) r.knock(-sin(r.h) * .3, cos(r.h) * .3, 2.4); }); G.after(3.8, () => K.toast('*In December. On the last eleven feet.', 'trophy')); }
      was = m.f; if (!over && !r.body && !r.freed) { const g = (r.x - p.x) * sin(p.h) - (r.z - p.z) * cos(p.h); pace = car ? 2.4 : 1.35; const w = sin(e.t * 1.7) * .8, t = L.at(max(3, L.near(r.x, r.z) - 2), w); K.steer(r, t.x, t.z, null, 0, 0, 1, e.t < 1.2 ? .2 : pace); if ((moan -= dt) < 0 && e.t > 1.8) { moan = 4.6; K.say(r, pick(['Is it... still... April?', 'Don\'t... look at my... knees.', 'I stopped... for a coffee.', 'Is there... still... a banana?']), { who: 'runner' }); if (random() < .5) r.play('dizzy'); } if (e.t > 2.2 && !e.told) { e.told = true; K.toast('He started in April. Beat him to it?', 'trophy'); }
        if (g < .2) { over = 'him'; e.end = e.t; cheer(); r.steer_ = null; r.play('cheer'); K.win(25, 'Moral support', 40); K.say(r, 'WHERE\'S MY BANANA?!', { who: 'runner' }); G.after(2.4, () => { if (!r.freed && !r.body) r.knock(sin(p.h) * -.5, cos(p.h) * .5, 2); }); } }
      if (r.down && !over) { over = 'none'; e.end = e.t; K.say(fans[0], 'He was SO close!', { who: 'fan' }); K.toast('Four hundred feet of heart. And you.', 'trophy', 'bad'); }
      if (over && e.t - e.end > 6.5) { arch.size = 1; return true; } return e.t > 40;
    };
  },
};

const statue = {
  id: 'statue', title: 'General Whatshisname', icon: 'art', weight: 2.2, foot: true, car: false,
  start(K, e) {
    const G = K.G, p = K.spotAhead(10, 1.2, .6); if (!p) return null; const base = K.thing('plinth', p.x, p.z, { h: p.h + PI, mid: 0, up: -1.5, solid: true, hl: .75, hw: .75, last: 12 }); let man = null, pose = -1, step = 0, away = 0, seen = 0, last = 0, done = false, paid = false;
    const put = (i, x, z, up = 0, h) => { man?.free(); pose = i; man = K.thing('general' + i, x, z, { h: h ?? atan2(G.me.x - x, -(G.me.z - z)), mid: 0, up, r: .4, dead: true, last: 8, size: 1.12 }); };
    put(0, p.x, p.z, -.15, p.h + PI); const label = K.props.sign(['GEN. WHATSHISNAME', 'NEVER MOVED A MUSCLE'], .78, .38, { bg: '#7a6a36', ink: '#f7efcf', edge: '' }); label.position.set(0, .8, -.61); label.rotation.y = PI; base.mesh.add(label); base.with = [label];
    const hop = () => { step++; const m = K.inMe(); if (step === 1) put(1, p.x, p.z, 1.36); else { const d = hypot(man.x - m.x, man.z - m.z), want = step === 2 ? max(5, d * .62) : step === 3 ? 3.6 : 2.15, a = atan2(man.x - m.x, -(man.z - m.z)), b = step === 4 ? m.h + PI : a; let x = m.x + sin(b) * want, z = m.z - cos(b) * want; if (!K.free(x, z, .4)) { x = m.x + sin(a) * want; z = m.z - cos(a) * want; } if (!K.free(x, z, .3)) { x = man.x; z = man.z; } put([1, 2, 3, 3][step - 1], x, z); } K.sound('door', man, { rate: .45, vol: .35 }); };
    K.sound('door', p, { rate: .4, vol: .8 });
    return dt => {
      base.up = -1.5 + 1.5 * smooth(e.t / 1.3); if (!step) man.up = base.up + 1.36; if (e.t < 1.2 && random() < .4) K.fx()?.dust(p.x + (random() - .5), base.y, p.z + (random() - .5), .9); const vis = K.inView(man.x, man.z, 1) && hypot(man.x - G.me.x, man.z - G.me.z) < 60;
      if (e.t > 1.5 && !e.told) { e.told = true; K.toast('New statue. Do not look away.', 'art'); }
      if (vis) { seen += dt; if (away > .35 && step && e.shown !== step) { e.shown = step; if (step === 2) K.toast('He was over there a second ago.', 'question'); if (step === 3) { K.say(man, 'Got a light?', { who: 'statue', up: 2.4 }); } if (step === 4) { K.sound('honk', man, { vol: .5, rate: .5 }); K.flash?.(); K.toast('HE JUST WANTS A HANDSHAKE.', 'art', 'bad'); } } away = 0; last += dt; } else { away += dt; if (away > .3 && away - dt <= .3 && seen > .8 && step < 4 && !done) { seen = 0; last = 0; hop(); } }
      if (last > 7 && step < 4 && !e.nudge) { e.nudge = true; last = 0; K.sound('horn', { x: G.me.x - sin(G.me.yaw) * 6, z: G.me.z + cos(G.me.yaw) * 6 }, { vol: .8 }); K.toast('What was that behind you?', 'question'); G.after(8, () => { e.nudge = false; }); }
      if (step >= 2 && !paid) K.offer(man, 3, 'Shake his hand', 'person', () => { if (paid) return; paid = done = true; e.end = e.t; K.win(55, 'Back pay from 1775'); K.say(man, 'Tell no one. The pigeons already know.', { who: 'statue', up: 2.4, s: 3.4 }); K.confetti(man.x, man.y + 1.6, man.z, 16, [0x7f9478, 0xffd23c]); }); else K.prompt(null);
      return paid && e.t - e.end > 4.5 && !vis || paid && e.t - e.end > 12 || e.t > 55;
    };
  },
};

const double = {
  id: 'double', title: 'The other you', icon: 'person', weight: 2, foot: true, car: false,
  start(K, e) {
    const G = K.G, L = K.lane({ back: 40, fore: 160 }); if (!L) return null; e.L = L; const s = L.see(17, { r: .6, lo: 11, hi: 30 }); if (s == null) return null; const q = L.at(s), side = max(1.6, L.w / 2 - 1.5), cs = clamp(s + 13, 5, L.len - 5), cp = L.at(cs, side), look = G.host.walker?.look || {}, two = K.person({ ...look, like: 'mack', fig: look.fig || 'm1', name: 'You' }, q.x, q.z, q.h + PI, { hp: 70, solid: false }); if (!two) return null;
    const ride = K.car(G.mods.motors?.me?.kind && G.mods.motors.me.kind !== 'quack' ? pick(['hatch', 'sedan', 'suv']) : 'hatch', cp.x, cp.z, cp.h); ride?.park?.(); let state = 'come', t0 = 0, took = 0;
    const back = why => { if (state === 'done') return; state = 'done'; t0 = e.t; K.win(took * 2 + 60, why, 200); K.toast('You beat you. You also lost to you.', 'person', 'good'); K.confetti(G.me.x, G.me.y + 1.6, G.me.z, 18, [0x3f8f4f, 0xffd23c]); };
    K.listen('struck', o => { if (o?.actor === two && state !== 'done') { if (two.down || state === 'run' || o.down) back('Mugged yourself'); } });
    K.sound('whoosh', q, { vol: .7, rate: .6 });
    return dt => {
      if (two.freed && state !== 'drive' && state !== 'done') return true; const d = hypot(two.x - G.me.x, two.z - G.me.z);
      if (state === 'come') { const a = atan2(two.x - G.me.x, -(two.z - G.me.z)); K.steer(two, G.me.x + sin(a) * 1.7, G.me.z - cos(a) * 1.7, a + PI, 0, 0, 1.6, 2.6); if (d < 2.3 || e.t > 9) { state = 'stare'; t0 = e.t; two.steer_ = null; two.face('you'); K.say(two, 'Oh no. Is THAT what we look like?', { who: 'mack', s: 2.6 }); K.toast('That is you. You are over there.', 'question'); } }
      else if (state === 'stare') { if (e.t - t0 > 1.3 && !e.sh) { e.sh = true; two.play('shrug'); } if (e.t - t0 > 2.7 && !e.jab) { e.jab = true; two.play('shove'); } if (e.t - t0 > 3) { took = min(40, G.cash); if (took) G.spend(took, 'Robbed by yourself'); K.sound('punch', two); K.shake(.4); state = 'run'; t0 = e.t; K.say(two, 'I\'m the GOOD one now!', { who: 'mack' }); K.toast('You just mugged you! Get you!', 'fist', 'bad'); } }
      else if (state === 'run') { if (!two.body && ride && !ride.gone) { const x = ride.x - cos(ride.h) * 1.5, z = ride.z - sin(ride.h) * 1.5, far = hypot(two.x - x, two.z - z); K.steer(two, x, z, null, 0, 0, 2, e.t - t0 < 1 ? 3 : 4.7); if (far < .9) { state = 'drive'; t0 = e.t; two.free(); K.sound('engine-start', ride); ride.flee({ speed: 17 }); G.after(.7, () => { if (!ride.gone) { ride.honk?.(); K.say(ride, 'BE BETTER!', { who: 'mack' }); K.toast('You got away. From you. Ram that car!', 'car', 'bad'); } }); } } else if (!ride || ride.gone) return true; if (e.t - t0 > 16) return true; if (two.down) back('Mugged yourself'); }
      else if (state === 'drive') { if (ride.gone || ride.wrecked || ride.hp < 60) { if (!ride.gone) { K.cash(ride.x, ride.z, 40); back('Totaled yourself'); } else return true; } if (e.t - t0 > 30 || hypot(ride.x - G.me.x, ride.z - G.me.z) > 170) return true; }
      return state === 'done' && e.t - t0 > 4;
    };
  },
};

export const STREET = [geese, donut, redcoats, chairs, marathon, statue, double];
