import { icon } from './ui-icons.js';

const JOKES = {
  fitzy: ["You've reached Fitzy. If it's about the money, this is not Fitzy.", "Can't talk, I'm in a thing. The thing is a sandwich.", "Kid! I was just telling people you're in charge of the money now."],
  dot: ["Who is this? I'm not buying. Unless it's good.", "Call me back, the numbers are on. And eat something, you look like a coat hanger.", "You calling to chat or you calling to bet? Then hang the hell up."],
  prof: ["Quick question. How attached are you to your eyebrows?", "I'm not technically allowed near a phone. Speak fast.", "It works! Do not come here. It works too much."],
  duggan: ["Sergeant Duggan. This had better be a confession.", "I'm on a horse, on Storrow, in traffic. Make it quick.", "You calling to turn yourself in, or just to hear me breathe?"],
  chip: ["Chip here. If you're poor, press one and then lie down.", "Is this about the micro-loft? It comes with a window-shaped poster.", "My lawyer says I can't laugh at you. So he's laughing for me."],
};

export function createPhone(G, ui) {
  const { make, face, nameOf, colourOf, dollars } = ui, apps = new Map(), texts = []; let sheet = null, unread = 0;
  const el = make('div', 'sheet phone', `<div class="shell"><div class="glassy"><div class="bar"><span>Wicked Mobile</span><b></b><span class="juice">9%</span></div><div class="screen"></div><button type="button" class="homebtn" aria-label="Home"></button><svg class="crack" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M100 0 78 22l9 7-16 6 5 14M78 22 60 18 52 27M71 35 58 42M87 29l13 6"/></svg></div></div>`, null);
  const screen = el.querySelector('.screen'), clock = el.querySelector('.bar b'), home = el.querySelector('.homebtn');
  const count = a => { try { return +(typeof a.badge === 'function' ? a.badge() : a.badge) || 0; } catch { return 0; } };
  const note = () => { const n = unread + [...apps.values()].reduce((s, a) => s + count(a), 0), i = document.querySelector('#g-phone i'); i.hidden = !n; i.setAttribute('aria-label', n + ' new'); };
  function app(id, o) { if (!o) apps.delete(id); else apps.set(id, { ...apps.get(id), ...o, id }); note(); if (sheet === 'home') front(); }
  function front() {
    sheet = 'home'; el.dataset.app = ''; screen.className = 'screen front'; screen.replaceChildren(); clock.textContent = G.mods.sky?.time || new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const grid = make('div', 'apps', '', screen);
    for (const a of [...apps.values()].sort((p, q) => (p.order ?? 50) - (q.order ?? 50))) { const b = make('button', 'app', `<span style="--c:${a.colour || '#0b6b3a'}">${icon(a.icon || 'star')}${count(a) ? `<i>${count(a)}</i>` : ''}</span><b></b>`, grid); b.lastChild.textContent = a.name; b.onclick = () => { ui.tick(); launch(a.id); }; }
    if (!ui.touch) grid.firstChild?.focus({ preventScroll: true });
  }
  function launch(id) {
    const a = apps.get(id); if (!a) return front(); if (a.instead) { close(); a.instead(); return; } sheet = id; el.dataset.app = id; screen.className = 'screen in'; screen.replaceChildren(); const h = make('header', '', `<button type="button" class="backbtn" aria-label="Back">${icon('back')}</button><h2></h2>`, screen); h.lastChild.textContent = a.name; h.firstChild.onclick = () => { ui.tick(); front(); };
    const body = make('div', 'body', '', screen); try { a.open(body); } catch (e) { console.error('phone ' + id, e); body.textContent = 'This app has crashed. Relatable.'; }
  }
  function open(id) { if (ui.top?.name === 'phone') { if (id) launch(id); return; } el.classList.remove('gone'); el.inert = false; const l = ui.layer(el, { name: 'phone', close }); l.back1 = () => sheet === 'home' ? close() : front(); G.emit('phone', { open: true }); ui.sound('whoosh', { vol: .3 }); if (id) launch(id); else front(); }
  function close() { if (!sheet) return; sheet = null; ui.unlayer(el); G.emit('phone', { open: false }); }
  home.onclick = () => { ui.tick(); if (sheet === 'home') close(); else front(); };
  el.addEventListener('click', e => { if (e.target === el) close(); });
  const row = (into, { title, sub = '', side = '', pic = '', act = null, word = '' }) => { const r = make(act && !word ? 'button' : 'div', 'line', `${pic ? `<span class="pic">${pic}</span>` : ''}<span class="what"><b></b><small></small></span><em></em>`, into); r.querySelector('b').textContent = title; const s = r.querySelector('small'); s.textContent = sub; s.hidden = !sub; r.querySelector('em').textContent = side; if (act) { if (word) { const b = make('button', 'btn small', '', r); b.textContent = word; b.onclick = act; } else r.onclick = act; } return r; };
  function ping(who, text, { ms = 5200, open: go = null } = {}) {
    texts.unshift({ who, text, new: true }); if (texts.length > 30) texts.pop(); unread++; note(); app('texts', { badge: 0 }); ui.sound('phone'); ui.buzz([15, 60, 15]); if (ui.screen !== 'play') return;
    const n = make('button', 'ping', `<span class="pic">${face(who)}</span><span class="what"><b></b><small></small></span>`, document.getElementById('g-lane')); n.querySelector('b').textContent = nameOf(who); n.querySelector('small').textContent = text; const out = () => { n.classList.add('gone'); setTimeout(() => n.remove(), 220); }; n.onclick = () => { out(); go ? go() : open('texts'); }; setTimeout(out, ms);
  }
  app('texts', { name: 'Texts', icon: 'speech', colour: '#1f9a55', order: 1, open(b) { unread = 0; note(); if (!texts.length) { b.innerHTML = '<p class="empty">No texts. Give it a minute, Fitzy just woke up.</p>'; return; } for (const t of texts) { const m = make('div', 'text' + (t.new ? ' new' : ''), `<span class="pic">${face(t.who)}</span><p><b></b><span></span></p>`, b); m.querySelector('b').textContent = nameOf(t.who); m.querySelector('p span').textContent = t.text; t.new = false; } } });
  app('jobs', { name: 'Jobs', icon: 'jobs', colour: '#e3541b', order: 2, open(b) { const list = [...ui.map.marks.values()].filter(m => m.label).sort((p, q) => G.dist(p.spot) - G.dist(q.spot)); if (!list.length) { b.innerHTML = '<p class="empty">Nobody will hire you right now. Drive around and look employable.</p>'; return; } let shops = false; for (const m of list.sort((p, q) => q.big - p.big)) { if (!m.big && !shops) { shops = true; make('h3', '', 'Also around', b); } row(b, { title: m.label, sub: m.sub || '', side: ui.map.miles(G.dist(m.spot)), pic: `<span class="chip" style="--c:${m.colour}">${icon(m.icon)}</span>`, word: 'Go', act: () => { ui.tick(); ui.map.route(m.spot); close(); } }); } } });
  app('map', { name: 'Map', icon: 'map', colour: '#2c79c9', order: 3, instead: () => ui.map.open() });
  app('contacts', { name: 'Contacts', icon: 'contacts', colour: '#8b4fa3', order: 5, open(b) { for (const w of ['fitzy', 'dot', 'prof', 'duggan', 'chip']) row(b, { title: nameOf(w), pic: face(w), sub: { fitzy: 'Owes you money', dot: 'Owes nobody anything', prof: 'Do not store near heat', duggan: 'Answer politely', chip: 'Blocked, twice' }[w], word: 'Call', act: () => { close(); ui.sound('phone'); const j = JOKES[w]; ui.say(w, j[Math.floor(Math.random() * j.length)]); G.emit('call', { who: w }); } }); } });
  app('cash', { name: 'Cash', icon: 'cash', colour: '#0f7a43', order: 6, open(b) { make('div', 'big', '<small>In your pocket</small><strong></strong>', b).lastChild.textContent = dollars(G.cash); row(b, { title: 'Made so far', side: dollars(G.wallet.earned) }); row(b, { title: 'Blown so far', side: dollars(G.wallet.spent) }); if (ledger.length) { make('h3', '', 'Lately', b); for (const l of ledger) row(b, { title: l.why || (l.n > 0 ? 'Found money' : 'Gone'), side: (l.n > 0 ? '+' : '') + dollars(l.n) }); } } });
  app('stats', { name: 'Stats', icon: 'stats', colour: '#b3262b', order: 7, open(b) { const s = G.stats, h = Math.floor(s.played / 3600), m = Math.floor(s.played / 60) % 60; row(b, { title: 'Time wasted', side: (h ? h + ' h ' : '') + m + ' min' }); row(b, { title: 'Distance covered', side: (s.metres / 1609).toFixed(1) + ' mi' }); for (const f of extra) try { for (const [t, v] of f() || []) row(b, { title: t, side: String(v) }); } catch (e) { console.error(e); } } });
  app('settings', { name: 'Settings', icon: 'settings', colour: '#4b555b', order: 9, open(b) { ui.menus.settings(b); } });
  const ledger = [], extra = new Set();
  G.on('cash', ({ n, why }) => { ledger.unshift({ n, why }); if (ledger.length > 12) ledger.pop(); });
  return { app, open, close, ping, row, badge(id, n) { app(id, { badge: n || 0 }); }, stat(fn) { extra.add(fn); return () => extra.delete(fn); }, el: make, get on() { return !!sheet; } };
}
