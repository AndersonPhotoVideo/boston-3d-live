import { createKit, Fail, Quit, pick, clamp } from './story-kit.js';
import pin1 from './pin-hattrick.js';
import pin5 from './pin-savings.js';
import pin2 from './pin-tparty.js';
import pin3 from './pin-justdocrime.js';
import pin4 from './pin-smokeshow.js';
import pin6 from './pin-bail.js';
import pin7 from './pin-bingo.js';
import pin8 from './pin-ratrace.js';
import pin9 from './pin-merge.js';
import classicPier from './claworder-classic.js';
import pin10 from './pin-claworder.js';
import classic11 from './staywithme-classic.js';
import pin11 from './pin-staywithme.js';
import pin12 from './pin-paintjob.js';
import classicPaint from './paint-classic.js';
import classicWedding from './wedding-classic.js';
import pin13 from './pin-shotgunwedding.js';
import pin14 from './pin-doorsclosing.js';
import classicManor from './blacktie-classic.js';
import pin15 from './pin-blacktie.js';
import pin16 from './pin-hoof.js';
import pin17 from './pin-loosecannons.js';
import classicShell from './overkill-classic.js';
import pin18 from './pin-overkill.js';
import { ONE } from './story-one.js';
import { TWO } from './story-two.js';
import { THREE } from './story-three.js';
import { FOUR } from './story-four.js';
import { jurassic } from './side-museum.js';
import { HEISTS } from './story-heists.js';
import { JOB, STAGE, RIDE } from '../tour.js';
import { GREEN } from './story-green.js';
import { NORTHEND } from './story-northend.js';
import { NAGS, FAILS, FINDS, credits, hook } from './story-words.js';

const MEDAL = ['', 'bronze', 'silver', 'gold'], hue = { fitzy: '#53c178', dot: '#c792ff', prof: '#ffd23c', duggan: '#6aa8ff', chip: '#ff9fb8' };
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function create(G) {
  const kit = createKit(G), list = [...ONE, ...TWO, ...THREE, ...FOUR, ...HEISTS, ...GREEN, ...NORTHEND,pin1,pin2,pin3,pin4,pin5,pin6,pin7,pin8,pin9,G.city.one?pin10:classicPier,G.city.one?pin11:classic11,G.city.one?pin12:classicPaint,G.city.one?pin13:classicWedding,pin14,G.city.one?pin15:classicManor,pin16,pin17,G.city.one?pin18:classicShell,...(G.city.one?[jurassic]:[])], book = new Map(list.map(m => [m.id, m]));
  const save = G.keep('story', { done: {}, best: {}, flags: {}, last: '', over: false, calls: {} });
  const plain = (o, deep = 0) => {
    if (o === null || typeof o === 'string' || typeof o === 'boolean' || Number.isFinite(o)) return o;
    if (typeof o !== 'object' || deep > 5) return undefined;
    if (Array.isArray(o)) { const l = o.map(x => plain(x, deep + 1)); return l.includes(undefined) ? undefined : l; }
    if (Object.getPrototypeOf(o) !== Object.prototype) return undefined;
    const c = {}; for (const [k, v] of Object.entries(o)) { const q = plain(v, deep + 1); if (q === undefined) { if (deep) return undefined; continue; } c[k] = q; } return c;
  };
  let noted = 0;
  function note(m) {
    if (!m.markAt || m.closed) return; noted = G.time; const h = kit.hint, at = m.markAt, rolling = G.me.car && h?.kind === 'go' && !h.foot && (h.keep || h.first) && !G.me.inside, p = rolling ? G.here(kit.mine()) : null;
    const spot = p ? kit.mine() : at.spot, yaw = p ? G.me.yaw - p.turn : at.yaw;
    save.live = { id: m.id, stage: m.stage, time: m.time, hits: m.hits, tries: m.tries, style: plain(m.style) || null, v: plain(m.v) || {}, spot: { ...spot }, yaw, car: rolling || at.car, ride: rolling ? kit.rideNow() || m.rode?.id || null : m.rode?.id || null, was: m.was || null, tod: G.host.tod.mode, coat: kit.coat || null, falls: m.falls || 0 }; G.dirty();
  }
  let current = null, marks = new Map(), stale = true, idle = 0, nag = 90, calling = false, started = false, freeAt = 0;

  const open = m => !save.done[m.id] && (m.after || []).every(id => save.done[id]);
  const next = () => list.filter(open), main = () => next().filter(m => !m.side);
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

  async function resume() {
    const l = save.live; if (!l || current || !book.has(l.id) || l.stage >= book.get(l.id).stages.length) { save.live = null; return false; }
    kit.toast('Right where you left off', { icon: 'reload', ms: 2600, soft: true }); return start(l.id, l.stage, l);
  }
  async function start(id, from = 0, kept = null) {
    const M = book.get(id); if (!M || current || !G.claim('story')) return false;
    offered = null; G.mods.ui?.prompt?.('story', null); G.emit('story', { id, state: 'start' });
    const m = Object.create(kit); Object.assign(m, { M, id, stage: from, tries: 0, time: 0, hits: 0, style: null, v: {}, flags: save.flags, again: false, mount: async ids => { const r = await kit.ride(ids); if (r) m.rode ||= r; return r; }, was: kit.rideNow(), first: !save.done[id] });
    if (kept) { const { v, style, time, hits, tries, was } = kept; Object.assign(m, { v: v || {}, style, time, hits, tries, was: was || m.was, again: true, falls: (kept.falls || 0) + 1 }); }
    current = m; board(); kit.law?.hold?.(true); let passed = false;
    try {
      if (kept) {
        kit.begin(); if (kept.tod && kept.tod !== G.host.tod.mode) G.host.tod.set(kept.tod, true, false); if (kept.coat) kit.costume(...kept.coat);
        if (kept.ride) m.rode = await kit.ride([kept.ride]); await back(M, m, kept);
      }
      while (m.stage < M.stages.length) {
        kit.begin(); await new Promise(ok => G.after(.05, ok)); const mark = { spot: kit.mine(), yaw: G.me.yaw - G.here(kit.mine()).turn, car: !!G.state.drive, time: m.time }; m.markAt = mark; note(m);
        kit.onHit(v => { if (!kit.cut.on) { m.hits++; m.onBump?.(v); } });
        kit.skipCuts = m.again; kit.firm = m.first; kit.ease = (M.hard || 1) / (1 + m.tries * .5); try { await M.stages[m.stage](m); kit.clearHits(); kit.stop(new Quit('next')); m.stage++; m.again = false; m.falls = 0; kept = null; }
        catch (e) {
          kit.clearHits(); kit.cut.stop(); m.onBump = null;
          if (e?.quit) break;
          if (kept && !e?.fail && m.stage > 0) { console.warn('story ' + id + ' could not pick up at stage ' + m.stage, e); m.stage--; kit.scrub(); continue; }
          if (!e?.fail) { console.error('story ' + id, e); if (++m.tries > 3) break; }
          kit.scrub(); kit.music(null); kit.sfx('fail'); G.emit('story', { id, state: 'fail' }); m.tries++;
          const i = await failed(M, e?.fail ? e.message : 'The city had a small stroke. Try that again.', e?.who);
          if (i !== 0) break;
          m.again = true; m.time = mark.time; await back(M, m, mark);
        }
      }
      passed = m.stage >= M.stages.length;
    } finally {
      m.closed = true; save.live = null; G.dirty();
      kit.stop(new Quit()); kit.scrub(); kit.music(null); G.held = false; m.onBump = null; kit.costume(null); if (M.end) try { M.end(m); } catch (e) { console.warn(e); }
      kit.skipCuts = false; if (m.rode && kit.motors?.swap) try { const back = m.was ?? m.rode.was; if (back) await kit.motors.swap(back); else { await kit.walk(null); await kit.motors.none(); } } catch (e) { console.warn(e); }
      kit.law?.hold?.(false); kit.law?.clear?.(); if (!M.stayDark) G.host.tod.rest();
      current = null; stale = true; freeAt = G.time;
    }
    if (passed && !M.stays) kit.lookOut();
    if (passed) await won(M, m);
    G.release('story'); G.emit('story', { id, state: passed ? 'pass' : 'quit' }); idle = 0;
    if(passed && M.id==='shotgunwedding' && !kit.bot && !save.done.doorsclosing)G.after(.6,()=>start('doorsclosing'))
    if (passed && M.id === 'eviction') await theEnd();
    else if (passed) { ring(M.then || null, 9); G.after(5, point); }
    return passed;
  }
  function point() {
    if (current || G.busy) return; const near = main().sort((a, b) => G.dist(spotOf(a)) - G.dist(spotOf(b)))[0]; if (!near || G.dist(spotOf(near)) < 25) return;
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

  const floorPay = () => Math.round((500 + 120 * Object.keys(save.done).filter(id => !book.get(id)?.side).length ** 1.6) / 100) * 100;
  async function won(M, m) {
    const p = M.par || [240, 420], c = M.clean || [6, 16], st = m.style ? clamp(m.style.score, 0, 1) : 1;
    const medal = m.time <= p[0] && m.hits <= c[0] && st >= .66 && !m.tries ? 3 : m.time <= p[1] && m.hits <= c[1] && st >= .33 ? 2 : 1, old = save.best[M.id], first = !save.done[M.id];
    const pay = Math.min(M.cap ?? Infinity, Math.round(Math.max(M.pay || 200, floorPay()) * [0, 1, 1.4, 2][medal] * (first ? 1 : .25) / 10) * 10), got = M.take ? Math.min(M.cap ?? Infinity, Math.round(M.take(m, first, pay) / 10) * 10) : pay;
    save.done[M.id] = (save.done[M.id] || 0) + 1; if (!old || medal > old.medal || medal === old.medal && m.time < old.time) save.best[M.id] = { medal, time: Math.round(m.time) }; save.last = M.id; G.dirty(); board();
    if(M.memorial){G.pay(got,M.title,true);G.emit('medal',{id:M.id,medal,first});return}
    kit.sfx('pass'); kit.music('victory'); G.pay(got, M.title); G.emit('medal', { id: M.id, medal, first });
    const stats = [['Time', clock(m.time)], ['Things hit', String(m.hits)]]; if (m.style) stats.push([m.style.label, m.style.text]); stats.push(['Paid', '$' + got]);
    if (!kit.bot || kit.slow) await Promise.race([Promise.resolve(G.mods.ui?.banner?.(M.won || M.title, M.moral || '', { tone: 'pass', stats, medal: MEDAL[medal] })), new Promise(r => setTimeout(r, 16000))]);
    kit.music(null); if (first && M.unlock) { G.emit('unlock', { id: M.unlock.id, by: M.id }); kit.toast(M.unlock.text, { icon: 'star', tone: 'pass', ms: 5000 }); }
  }

  function ring(call, delay = 8) {
    if (!call || save.calls[call.id]) return; let tries = 0;
    const go = async () => {
      if(call.id==='aftermike' && save.done.ratrace)return;
      if (G.busy || current || calling || G.me.inside) { if (++tries < 40) G.after(6, go); return; }
      calling = true; save.calls[call.id] = 1; G.dirty(); kit.sfx('phone');
      try {
        if (!kit.bot) { G.mods.ui?.toast?.(call.name + ' is calling', { icon: 'phone', ms: 2200, soft: true }); await G.wait(1.6); }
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
    idle += dt; if (idle < nag) return; idle = 0; nag = 150 + Math.random() * 90; const m = main()[0];
    const l = m ? pick(NAGS[m.by] || NAGS.fitzy) : pick(FINDS); kit.line(l[0], l[1].replace('%', m?.title || 'nothing'), { soft: true });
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

  async function straight() { await G.mods.ui?.fade?.(true, .3); await kit.seat(spotOf(book.get(JOB)), 0); G.mods.ui?.fade?.(false, .4); start(JOB, Math.min(STAGE, book.get(JOB).stages.length - 1)); }

  const news = () => { G.mods.ui?.app?.('story', { name: 'Missions', icon: 'star', order: 0, badge: () => next().length, open: app }) ?? G.mods.ui?.phone?.app?.('story', { name: 'Missions', icon: 'star', order: 0, badge: () => next().length, open: app }); };
  G.on('ready', news);
  function nextMorning(){
    if(G.params.has('only')||kit.bot||save.live||!save.done.claworder||save.done.staywithme)return
    const wake=()=>{if(current||save.done.staywithme)return;if(G.busy||G.paused){G.after(.6,wake);return}start('staywithme')}
    G.after(1.7,wake)
  }
  G.on('save',nextMorning)
  G.on('play',nextMorning)
  G.on('play', e => { if (started) return; started = true; stale = true; if (JOB && book.has(JOB) && save.live?.id !== JOB) G.after(.05, straight); else if (e?.again && save.live && !G.params.has('only')) G.after(.05, resume); else if (RIDE) { nag = 45; board(); G.mods.garage?.whip?.(RIDE); } else if (!save.done.prologue && !G.params.has('nostory') && !G.host.tour?.at) G.after(.05, () => start('prologue')); else { nag = 45; board(); } });
  const lost = why => () => { if (current && !kit.cut.on) kit.fail(why); };
  G.on('busted', lost('Busted. Sergeant Duggan says hi. And that you smell like crullers.')); G.on('wasted', lost('Wicked hurt. The ambulance ride cost more than the car.'));
  G.on('wreck', e => { if (current && !kit.cut.on && (!e || e.mine !== false && !e.car)) kit.fail(pick(['You broke it. The car, and also the plan.', 'That car is now modern art.'])); });

  return { floorPay,
    start, resume, get live() { return save.live && book.has(save.live.id) ? { ...save.live, title: book.get(save.live.id).title } : null; }, ask, book, list, save, kit, next, main, get current() { return current && { id: current.id, stage: current.stage, title: current.M.title, hint: kit.hint, time: current.time, hits: current.hits }; },
    get medals() { return Object.values(save.best).reduce((n, b) => n + (b.medal === 3), 0); }, retry() { if (current) kit.fail('Take two.'); }, abort() { if (current) kit.quit(); }, call: ring, app, refresh() { stale = true; },
    begin() { started = true; stale = true; },
    update(dt) {
      kit.update(dt); if (stale) board(); offer(); wonder(dt);
      if (current && !kit.cut.on) { current.time += dt; if (G.time - noted > 2) note(current); }
      if (offered && !G.mods.ui?.prompt && freeAt < G.time - 2 && G.dist(spotOf(book.get(offered))) < 3) start(offered);
    },
  };
}
