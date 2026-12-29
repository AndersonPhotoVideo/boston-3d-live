const { abs } = Math;

export function createCoach(m) {
  const G = m.game, ui = m.ui, touch = !!ui?.touch, say = (t, k) => touch ? t : k, find = s => [].concat(s || []).map(q => document.querySelector(q)).filter(Boolean);
  let open = null;

  function card(s, i, n) {
    open?.shut(); const rings = find(touch ? s.at : s.keyAt).map(() => ui.make('i', 'coach-ring')), box = ui.make('div', 'coach' + (s.under ? ' under' : ''), `<div><b></b><span></span></div>${n > 1 ? `<u>${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'did' : k === i ? 'now' : ''}"></i>`).join('')}</u>` : ''}<p>${s.must ? '' : '<button type="button" class="on"></button>'}${n > 1 ? '<button type="button" class="off">Skip lesson</button>' : ''}</p>`);
    box.setAttribute('role', 'status'); const [title, sub] = box.firstChild.children, [next, skip] = [box.querySelector('.on'), box.querySelector('.off')], me = { box, next: false, skip: false };
    ui.write(title, s.text); ui.write(sub, s.sub || ''); if (next) { ui.write(next, s.next || 'Next'); next.onclick = () => { ui.tick(); me.next = true; }; } if (skip) skip.onclick = () => { ui.tick(); me.skip = true; };
    const key = e => { if (e.code === 'Enter' && next) me.next = true; }; box.addEventListener('pointerdown', e => e.stopPropagation()); addEventListener('keydown', key);
    me.place = () => { const list = find(touch ? s.at : s.keyAt); rings.forEach((r, k) => { const q = list[k]?.getBoundingClientRect(), on = q && q.width > 2 && !m.cut.on; r.hidden = !on; if (on) r.style.cssText = `left:${q.left - 7}px;top:${q.top - 7}px;width:${q.width + 14}px;height:${q.height + 14}px;border-radius:${Math.min(q.width, q.height) > 90 && !list[k].matches('.round,canvas,#g-mini') ? 24 : 60}px`; }); box.hidden = m.cut.on; };
    me.shut = (won = false) => { if (open !== me) return; open = null; removeEventListener('keydown', key); rings.forEach(r => r.remove()); if (won) { box.classList.add('won'); m.sfx('coin', { vol: .4 }); ui.buzz(14); } setTimeout(() => { box.classList.add('gone'); setTimeout(() => box.remove(), 220); }, won ? 420 : 0); };
    me.place(); return open = me;
  }
  async function step(s, i = 0, n = 1) {
    s.begin?.(); const c = card(s, i, n); let won = false;
    try { await m.until(dt => { c.place(); return open !== c || c.next || c.skip || !m.cut.on && (won = !!s.done?.(dt)); }); } finally { c.shut(won); s.end?.(); }
    return c.skip;
  }
  async function lesson(list) {
    if (m.bot || !ui) return;
    for (let i = 0; i < list.length; i++) { if (await step(list[i], i, list.length)) return; await m.wait(.55); }
  }
  const tip = s => m.bot || !ui ? null : step(s).catch(() => {});

  const car = () => G.session?.car || {}, input = () => G.session?.input || {}, held = (test, need) => { let t = 0; return dt => (t = test() ? t + dt : t) > need; };
  let back = false; const road = document.getElementById('roadBtn'), reset = () => { back = true; }, key = e => { if (e.code === 'KeyR') back = true; };
  const wheel = () => [
    { text: say('Hold the green pedal', 'Hold W'), sub: 'That\'s the gas. Give it a second.', at: '#pedalGas', done: held(() => (car().vx || 0) > 3.5, .7) },
    { text: say('Slide the left stick', 'Press A and D'), sub: 'Left and right to steer. Keep the gas on.', at: '#steerPad', done: held(() => abs(input().steerCmd || 0) > .25 && abs(car().vx || 0) > 1, .8) },
    { text: say('Hold the red pedal', 'Hold S'), sub: 'That\'s the brake. Come to a full stop.', at: '#pedalBrake', done: held(() => (input().brake || 0) > .15 && (car().vx || 0) < 1 || (car().vx || 0) < -.3, .05) },
    { text: say('Keep holding the red pedal', 'Keep holding S'), sub: 'Once you\'re stopped, it backs you up.', at: '#pedalBrake', done: held(() => (car().vx || 0) < -1, .7) },
    { text: say('Stuck? Tap this button', 'Stuck? Press R'), sub: 'It puts you back on the road. Try it now.', at: '#g-road', begin() { back = false; road?.addEventListener('click', reset); addEventListener('keydown', key); }, done: () => back, end() { road?.removeEventListener('click', reset); removeEventListener('keydown', key); } },
    { text: 'Follow the yellow line', sub: say('It leads to your next stop. Tap the map to make it bigger.', 'It leads to your next stop. Press M to make the map bigger.'), at: '#g-mini', keyAt: '#g-mini', next: 'Let\'s go', done: held(() => (car().vx || 0) > 6, 3) },
  ];
  const foot = door => [
    { text: say('Tap Get out', 'Press G to get out'), sub: 'Stop the truck first.', at: '#g-out', must: true, done: () => !G.me.car },
    { text: say('Left thumb walks, right thumb looks', 'W A S D walks, the mouse looks'), sub: 'Walk to Nana at the yellow ring.', at: ['#stick', '#look'], must: true, done: () => G.me.car || m.far(door) < 4.2 },
  ];
  return { lesson, tip, wheel, foot, say, shut: () => open?.shut(), get on() { return !!open; } };
}
