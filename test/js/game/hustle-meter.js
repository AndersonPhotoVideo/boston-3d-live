const { min, max, hypot, abs, round, floor } = Math;
const RANKS = ['Polite', 'Local', 'Impatient', 'Townie', 'Menace', 'Masshole', 'Wicked Masshole'];
const LOST = ['Your insurance just moved to Maine.', 'Somebody\'s bumper is in your lap.', 'And the crowd goes "ooh".', 'That is coming out of the tip jar.', 'Nana felt that one.'];
const WORDS = { nearmiss: g => g < .35 ? 'Paint swap' : g < .8 ? 'Near miss' : 'Close one', drift: 'Drift', jump: 'Air', smash: 'Smashed it', red: 'Ran the red', wrongway: 'Wrong way', honk: 'Rude honk' };
const HOLD = 5.5, foot = m => round(m * 3.281) + ' ft';

export function createMeter(G, { count, record }) {
  const lane = () => document.getElementById('g-lane'), m = { total: 0, mult: 1, left: 0, chain: 0, kinds: new Set(), last: '' };
  let box = null, big, sum, word, bar, clock = null, lights = null, close = [], look = 0, honked = 0, wrapped = null, shown = '', wrongAt = 0, tapes = [];
  const ui = () => G.mods.ui, sound = (n, o) => G.mods.sound?.play?.(n, o);
  function build() {
    if (box || !lane()) return; box = document.createElement('div'); box.className = 'hs-combo'; box.hidden = true;
    box.innerHTML = '<b></b><p><strong></strong><small></small></p><i><u></u></i>'; [big, sum, word, bar] = [box.querySelector('b'), box.querySelector('strong'), box.querySelector('small'), box.querySelector('u')];
    seat();
  }
  function seat() { document.getElementById('g-combo').append(box); }
  const worth = () => round(m.total * m.mult / 22);
  function paint(kick) {
    build(); if (!box) return; box.hidden = !m.chain; if (!m.chain) return;
    const t = 'x' + (m.mult % 1 ? m.mult.toFixed(1) : m.mult); if (big.textContent !== t) big.textContent = t; const s = '$' + worth().toLocaleString('en-US'); if (sum.textContent !== s) sum.textContent = s; if (word.textContent !== m.last) word.textContent = m.last;
    if (kick && !G.reduced) { box.classList.remove('kick'); void box.offsetWidth; box.classList.add('kick'); }
  }
  function add(kind, points, text) {
    if (!G.me.car || points <= 0 || G.busy === 'story-cut') return; const fresh = !m.kinds.has(kind);
    if (!m.chain) { m.total = 0; m.mult = 1; m.kinds.clear(); }
    m.kinds.add(kind); m.chain++; m.total += round(points); m.mult = min(10, m.mult + (fresh ? .5 : .2)); m.mult = round(m.mult * 10) / 10; m.left = HOLD; m.last = `${text} +${round(points)}`;
    sound('tick', { rate: min(2, .9 + m.chain * .07), vol: .5 }); count(kind, 1); paint(true); G.emit('trick', { kind, points: round(points), chain: m.chain, mult: m.mult, worth: worth() });
    const r = rank(); if (r !== shown && m.chain > 2) { shown = r; ui()?.toast?.(r + '!', { icon: 'horn', tone: 'good', ms: 1400, soft: true }); sound('cheer', { vol: .25 }); }
  }
  const rank = () => RANKS[min(RANKS.length - 1, floor(max(0, worth()) ** .5 / 4.2))];
  function bank() {
    if (!m.chain) return 0; const n = worth(), pts = round(m.total * m.mult); m.chain = 0; shown = ''; if (box) { box.classList.add('paid'); sum.textContent = '+$' + n; word.textContent = 'Banked'; const e = box; setTimeout(() => { e.classList.remove('paid'); if (!m.chain) e.hidden = true; }, 1500); }
    if (n > 0) { G.pay(n, 'Driving like that'); sound('coin', { vol: .7 }); } record('combo', pts); count('banked', n); G.emit('banked', { cash: n, points: pts }); return n;
  }
  function lose(why) {
    if (!m.chain) return; const n = worth(); m.chain = 0; shown = ''; if (box) { box.classList.add('lost'); word.textContent = 'Gone'; const e = box; setTimeout(() => { e.classList.remove('lost'); if (!m.chain) e.hidden = true; }, 900); }
    if (n >= 5) { ui()?.toast?.(`Lost $${n}. ${LOST[floor(Math.random() * LOST.length)]}`, { tone: 'bad', icon: 'car', soft: true }); sound('fail', { vol: .45 }); } G.emit('combolost', { cash: n, why });
  }
  G.on('nearmiss', e => add('nearmiss', max(12, e.points), WORDS.nearmiss(e.gap)));
  G.on('drift', e => { add('drift', min(420, e.points), `${WORDS.drift} ${foot(e.metres)}`); count('driftm', e.metres); record('drift', e.metres); });
  G.on('jump', e => { add('jump', min(600, e.points), `${WORDS.jump} ${foot(e.metres)}`); record('jump', round(e.metres)); });
  G.on('smash', e => add('smash', e.points, WORDS.smash));
  G.on('wrongway', e => { if (e.on) wrongAt = G.time; else { if (e.points) add('wrongway', min(500, e.points), `${WORDS.wrongway} ${foot(e.metres)}`); count('wrongm', e.metres); } });
  G.on('crash', e => { if (e.force > 7.5) lose('crash'); else if (e.force > 3.5 && m.chain) { m.left = min(m.left, 2); m.mult = max(1, m.mult - 1); paint(true); } });
  G.on('wreck', () => lose('wreck'));
  G.on('horn', e => { if (!e?.on || !G.me.car || G.time - honked < 5) return; const o = victim(); if (o) { honked = G.time; add('honk', 18, WORDS.honk); } });
  G.on('home', () => { lights = null; close = []; look = 0; });
  G.on('play', build);
  function victim() { const { x, z } = G.me, near = l => { if (l) for (const o of l) if (hypot((o.x ?? 1e9) - x, (o.z ?? 1e9) - z) < 16) return o; return null; }; return near(G.life?.people?.list) || near(G.life?.traffic?.sim?.list); }
  function watch() {
    const p = G.city.props; if (!p?.update || p === wrapped) return; wrapped = p; if (p.update.hustle) return;
    const was = p.update, next = function (t, ...r) { clock = t; return was.call(p, t, ...r); }; next.hustle = true; p.update = next;
  }
  function reds() {
    const s = G.session?.car, { x, z } = G.me; if (!s) return;
    if (G.time > look) { look = G.time + .8; lights = G.city.props?.signals || []; close = lights.filter(l => hypot(l.J[0] - x, l.J[1] - z) < 70); tapes = close.map(() => null); }
    const f = Math.sin(s.heading), k = -Math.cos(s.heading);
    for (let i = 0; i < close.length; i++) {
      const l = close[i], dx = x - l.J[0], dz = z - l.J[1], a = dx * l.d[0] + dz * l.d[1], q = abs(-dx * l.d[1] + dz * l.d[0]), was = tapes[i]; tapes[i] = a; const line = max(3, l.t || 6);
      if (was == null || was <= line || a > line || q > 11 || abs(s.vx) < 6 || f * l.d[0] + k * l.d[1] > -.75) continue;
      if (clock != null && l.lamp(clock) === 0) { add('red', 60 + abs(s.vx) * 3, WORDS.red); if (G.time - wrongAt < 3) count('redwrong', 1); }
    }
  }
  return {
    add, bank, lose, state: m, get worth() { return m.chain ? worth() : 0; }, get clock() { return clock; }, rank,
    update(dt) {
      watch(); if (G.me.car) reds();
      if (!m.chain) return; const M = G.mods.motors, live = M?.drifting?.seconds > .5 || M?.air || M?.wrongway; if (!live) m.left -= dt * (G.me.car ? 1 : 3); else m.left = min(HOLD, max(m.left, 1.5));
      if (bar) bar.style.transform = `scaleX(${max(0, m.left / HOLD).toFixed(3)})`; if (m.left <= 0) bank();
    },
  };
}
