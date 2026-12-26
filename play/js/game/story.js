import { createKit, Fail, Quit, pick, clamp } from './story-kit.js';
import { ONE } from './story-one.js';
import { TWO } from './story-two.js';
import { THREE } from './story-three.js';
import { FOUR } from './story-four.js';
import { HEISTS } from './story-heists.js';
import { NAGS, FAILS, FINDS, credits, hook } from './story-words.js';

const MEDAL = ['', 'bronze', 'silver', 'gold'], hue = { fitzy: '#53c178', dot: '#c792ff', prof: '#ffd23c', duggan: '#6aa8ff', chip: '#ff9fb8' };
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function create(G) {
  const kit = createKit(G), list = [...ONE, ...TWO, ...THREE, ...FOUR, ...HEISTS], book = new Map(list.map(m => [m.id, m]));
  const save = G.keep('story', { done: {}, best: {}, flags: {}, last: '', over: false, calls: {} });
  let current = null, marks = new Map(), stale = true, idle = 0, nag = 90, calling = false, started = false, freeAt = 0;

  const open = m => !save.done[m.id] && (m.after || []).every(id => save.done[id]);
  const next = () => list.filter(open);
  const spotOf = m => { const p = m.at; return typeof p === 'function' ? p(kit) : p; };

  function board() {
    for (const [id, r] of marks) { r.free(); marks.delete(id); G.mods.ui?.map?.mark?.('job:' + id, null); }
    stale = false; if (current || !started) return;
    for (const m of next()) { const spot = spotOf(m); marks.set(m.id, kit.props.ring(spot, { r: 2.6, tall: 4, colour: hue[m.by] || '#ffd23c' })); G.mods.ui?.map?.mark?.('job:' + m.id, { spot, icon: m.icon || 'star', colour: hue[m.by] || '#ffd23c', label: m.title, big: true }); }
  }

  let offered = null, onRing = false;
  function offer() {
    let best = null, d = 9; if (!current && !G.busy && started && !calling) for (const m of next()) { const f = G.dist(spotOf(m)); if (f < d) { d = f; best = m; } }
    const ring = !!best && d < 3.5; if (best?.id === offered && ring === onRing) return;
    if (best?.id !== offered) G.mods.ui?.prompt?.('story', null); onRing = ring; offered = best?.id || null;
    if (best) { const m = best; if (G.mods.ui?.prompt) G.mods.ui.prompt('story', { label: 'Start: ' + m.title, key: 'E', icon: 'star', near: ring ? .1 : 1, run: () => ask(m) }); }
  }
  async function ask(m) {
    const best = save.best[m.id], ui = G.mods.ui; if (current || G.busy) return;
    if (ui?.ask) { const i = await ui.ask(m.title, [{ label: 'Let\'s go', sub: m.pitch, icon: m.icon || 'star' }, { label: 'Not right now', sub: best ? `Best: ${MEDAL[best.medal]}, ${clock(best.time)}` : 'It will still be here. So will the traffic.', icon: 'close' }], { close: true, story: m }); if (i !== 0) return; }
    return start(m.id);
  }

  async function start(id, from = 0) {
    const M = book.get(id); if (!M || current || !G.claim('story')) return false;
    offered = null; G.mods.ui?.prompt?.('story', null); G.emit('story', { id, state: 'start' });
    const m = Object.create(kit); Object.assign(m, { M, id, stage: from, tries: 0, time: 0, hits: 0, style: null, v: {}, flags: save.flags, again: false, mount: async ids => { const r = await kit.ride(ids); if (r) m.rode ||= r; return r; }, was: kit.rideNow(), first: !save.done[id] });
    current = m; board(); kit.law?.hold?.(true); let passed = false;
    try {
      while (m.stage < M.stages.length) {
        kit.begin(); await new Promise(ok => G.after(.05, ok)); const mark = { spot: kit.mine(), yaw: G.me.yaw - G.here(kit.mine()).turn, car: !!G.state.drive, time: m.time }; m.markAt = mark;
        kit.onHit(v => { if (!kit.cut.on) { m.hits++; m.onBump?.(v); } });
        kit.skipCuts = m.again; kit.ease = 1 / (1 + m.tries * .5); try { await M.stages[m.stage](m); kit.clearHits(); kit.stop(new Quit('next')); m.stage++; m.again = false; }
        catch (e) {
          kit.clearHits(); kit.cut.stop(); m.onBump = null;
          if (e?.quit) break;
          if (!e?.fail) { console.error('story ' + id, e); if (++m.tries > 3) break; }
          kit.scrub(); kit.music(null); kit.sfx('fail'); G.emit('story', { id, state: 'fail' }); m.tries++;
          const i = await failed(M, e?.fail ? e.message : 'The city had a small stroke. Try that again.', e?.who);
          if (i !== 0) break;
          m.again = true; m.time = mark.time; await back(M, m, mark);
        }
      }
      passed = m.stage >= M.stages.length;
    } finally {
      kit.stop(new Quit()); kit.scrub(); kit.music(null); G.held = false; m.onBump = null; kit.costume(null); if (M.end) try { M.end(m); } catch (e) { console.warn(e); }
      kit.skipCuts = false; if (m.rode && kit.motors?.swap) try { const back = m.was ?? m.rode.was; if (back) await kit.motors.swap(back); else { await kit.walk(null); await kit.motors.none(); } } catch (e) { console.warn(e); }
      kit.law?.hold?.(false); kit.law?.clear?.(); if (G.host.tod.mode === 'night' && !M.stayDark) G.host.tod.set('golden', false, false);
      current = null; stale = true; freeAt = G.time;
    }
    if (passed && !M.stays) kit.lookOut();
    if (passed) await won(M, m);
    G.release('story'); G.emit('story', { id, state: passed ? 'pass' : 'quit' }); idle = 0;
    if (passed && M.id === 'eviction') await theEnd();
    else if (passed) { ring(M.then || null, 9); G.after(5, point); }
    return passed;
  }
  function point() {
    if (current || G.busy) return; const near = next().sort((a, b) => G.dist(spotOf(a)) - G.dist(spotOf(b)))[0]; if (!near || G.dist(spotOf(near)) < 25) return;
    G.mods.ui?.map?.route?.(spotOf(near)); kit.toast('Next job: ' + near.title + '. Follow the line.', { icon: 'flag', ms: 4200 });
  }

  async function back(M, m, mark) {
    const ui = G.mods.ui; await ui?.fade?.(true, .25);
    kit.motors?.repair?.(); if (mark.car) await kit.drive(mark.spot, mark.yaw); else await kit.walk(mark.spot, mark.yaw);
    kit.law?.clear?.(); kit.law?.hold?.(true); G.mods.law?.heal?.(1); ui?.fade?.(false, .4);
  }
  async function failed(M, why, who) {
    if (kit.bot) return 0; const ui = G.mods.ui;
    if (!ui?.ask) return 0;
    return ui.ask(why, [{ label: 'Try again', sub: 'From the last checkpoint', icon: 'reload' }, { label: 'Give up', sub: pick(FAILS), icon: 'close' }], { tone: 'fail', who });
  }

  async function won(M, m) {
    const p = M.par || [240, 420], c = M.clean || [6, 16], st = m.style ? clamp(m.style.score, 0, 1) : 1;
    const medal = m.time <= p[0] && m.hits <= c[0] && st >= .66 && !m.tries ? 3 : m.time <= p[1] && m.hits <= c[1] && st >= .33 ? 2 : 1, old = save.best[M.id], first = !save.done[M.id];
    const pay = Math.min(M.cap ?? Infinity, Math.round((M.pay || 200) * [0, 1, 1.4, 2][medal] * (first ? 1 : .4) / 10) * 10);
    save.done[M.id] = (save.done[M.id] || 0) + 1; if (!old || medal > old.medal || medal === old.medal && m.time < old.time) save.best[M.id] = { medal, time: Math.round(m.time) }; save.last = M.id; G.dirty(); board();
    kit.sfx('pass'); kit.music('victory'); G.pay(pay, M.title); G.emit('medal', { id: M.id, medal, first });
    const stats = [['Time', clock(m.time)], ['Things hit', String(m.hits)]]; if (m.style) stats.push([m.style.label, m.style.text]); stats.push(['Paid', '$' + pay]);
    if (!kit.bot || kit.slow) await Promise.race([Promise.resolve(G.mods.ui?.banner?.(M.won || M.title, M.moral || '', { tone: 'pass', stats, medal: MEDAL[medal] })), new Promise(r => setTimeout(r, 16000))]);
    kit.music(null); if (first && M.unlock) { G.emit('unlock', { id: M.unlock.id, by: M.id }); kit.toast(M.unlock.text, { icon: 'star', tone: 'pass', ms: 5000 }); }
  }

  function ring(call, delay = 8) {
    if (!call || save.calls[call.id]) return; let tries = 0;
    const go = async () => {
      if (G.busy || current || calling || G.me.inside) { if (++tries < 40) G.after(6, go); return; }
      calling = true; save.calls[call.id] = 1; G.dirty(); kit.sfx('phone');
      try {
        if (!kit.bot) { G.mods.ui?.toast?.(call.name + ' is calling', { icon: 'phone', ms: 2200 }); await G.wait(1.6); }
        for (const l of call.lines) { if (current || G.busy) break; await kit.line(...l); }
      } finally { calling = false; }
    };
    G.after(delay, go);
  }

  async function theEnd() {
    save.over = true; G.dirty(); if (kit.bot && !kit.slow) return;
    if (!G.claim('cut')) return;
    try { await credits(G, kit); } catch (e) { console.warn(e); } finally { G.release('cut'); }
    G.after(3, () => hook(G, kit).catch(e => console.warn(e)));
  }

  function wonder(dt) {
    if (current || G.busy || !started || calling) { idle = 0; return; }
    idle += dt; if (idle < nag) return; idle = 0; nag = 150 + Math.random() * 90; const m = next()[0];
    const l = m ? pick(NAGS[m.by] || NAGS.fitzy) : pick(FINDS); kit.line(l[0], l[1].replace('%', m?.title || 'nothing'), {});
  }

  function app(root) {
    root.innerHTML = ''; const rows = document.createElement('div'); rows.className = 'story-jobs'; rows.style.cssText = 'display:grid;gap:8px;padding:4px 0';
    for (const m of list) {
      const done = save.done[m.id], best = save.best[m.id], can = done || open(m), b = document.createElement('button'); b.type = 'button'; b.disabled = !can; b.dataset.job = m.id;
      b.style.cssText = `display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center;min-height:56px;padding:8px 12px;border:0;border-radius:12px;text-align:left;font:inherit;color:inherit;background:${can ? 'rgba(127,127,127,.16)' : 'rgba(127,127,127,.06)'};opacity:${can ? 1 : .5}`;
      const dot = document.createElement('i'), text = document.createElement('span'), side = document.createElement('small'); dot.style.cssText = `width:26px;height:26px;border-radius:50%;background:${best ? { gold: '#ffc93c', silver: '#cdd5da', bronze: '#c98045' }[MEDAL[best.medal]] : can ? hue[m.by] : '#8888'}`;
      const t = document.createElement('b'), s = document.createElement('small'); t.textContent = can ? m.title : 'Locked'; s.textContent = can ? m.pitch : 'Keep annoying Chip to unlock this.'; s.style.cssText = 'display:block;opacity:.75'; text.append(t, s); side.textContent = done ? clock(best.time) : can ? 'New' : '';
      b.append(dot, text, side); b.onclick = async () => { G.mods.ui?.phone?.close?.(); const spot = spotOf(m); if (done) { const i = await G.mods.ui?.ask?.('Play "' + m.title + '" again?', [{ label: 'Play it now', sub: 'Takes you to the start' }, { label: 'Leave it' }], { close: true }); if (i === 0 && !G.busy) { await G.mods.ui?.fade?.(true, .3); await kit.seat(spot, 0); G.mods.ui?.fade?.(false, .4); start(m.id); } } else { G.mods.ui?.map?.route?.(spot); G.mods.ui?.toast?.('Marked on your map: ' + m.title, { icon: 'flag' }); } };
      rows.append(b);
    }
    root.append(rows);
  }

  const news = () => { G.mods.ui?.app?.('story', { name: 'Missions', icon: 'star', order: 0, badge: () => next().length, open: app }) ?? G.mods.ui?.phone?.app?.('story', { name: 'Missions', icon: 'star', order: 0, badge: () => next().length, open: app }); };
  G.on('ready', news);
  G.on('play', () => { if (started) return; started = true; stale = true; if (!save.done.prologue && !G.params.has('nostory')) G.after(.05, () => start('prologue')); else { nag = 45; board(); } });
  const lost = why => () => { if (current && !kit.cut.on) kit.fail(why); };
  G.on('busted', lost('Busted. Sergeant Duggan says hi. And that you smell like crullers.')); G.on('wasted', lost('Wicked hurt. The ambulance ride cost more than the car.'));
  G.on('wreck', e => { if (current && !kit.cut.on && (!e || e.mine !== false && !e.car)) kit.fail(pick(['You broke it. The car, and also the plan.', 'That car is now modern art.'])); });

  return {
    start, ask, book, list, save, kit, next, get current() { return current && { id: current.id, stage: current.stage, title: current.M.title, hint: kit.hint, time: current.time, hits: current.hits }; },
    get medals() { return Object.values(save.best).reduce((n, b) => n + (b.medal === 3), 0); }, retry() { if (current) kit.fail('Take two.'); }, abort() { if (current) kit.quit(); }, call: ring, app, refresh() { stale = true; },
    begin() { started = true; stale = true; },
    update(dt) {
      kit.update(dt); if (stale) board(); offer(); wonder(dt);
      if (current && !kit.cut.on) current.time += dt;
      if (offered && !G.mods.ui?.prompt && freeAt < G.time - 2 && G.dist(spotOf(book.get(offered))) < 3) start(offered);
    },
  };
}
