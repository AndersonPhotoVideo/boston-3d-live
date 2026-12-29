import { icon } from './ui-icons.js';

const LOOK = `
#g-reply{position:fixed;z-index:6;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;pointer-events:none;translate:-50% -100%}
#g-reply[hidden]{display:none}
#g-reply button{pointer-events:auto;min-height:44px;max-width:220px;margin:0;padding:6px 14px;border:1.5px solid #ffffffb0;border-radius:22px;background:#101418d9;color:#fff;font:700 14px/1.15 "G Text","Atkinson Hyperlegible",system-ui,sans-serif;text-align:center;touch-action:manipulation;cursor:pointer;transition:background .1s,opacity .15s}
#g-reply button:active,#g-reply button.on{background:#f4c430;color:#14171a;border-color:#f4c430}
#g-reply.done button:not(.on){opacity:0}
#g-reply kbd{font:inherit;opacity:.6;margin-right:7px}
html.touch #g-reply kbd,html.coarse #g-reply kbd{display:none}
html:is(.talking,.bars,.menu,.peek) #g-reply{visibility:hidden}
html.answering:not(.talking,.bars,.menu,.peek) :is(#g-act,#g-also){visibility:hidden}
`;

export function createTalk(G, ui) {
  const { root, make, write, pop, face, nameOf, colourOf, dollars } = ui, html = document.documentElement;
  const box = make('div', '', '<div class="bust"></div><div class="speech"><b></b><p></p><div class="picks"></div></div>' + ui.SHUT); box.id = 'g-say'; box.hidden = true; box.setAttribute('role', 'status');
  const [bust, speech] = box.children, [name, line, picks] = speech.children;
  let queue = [], now = null, film = false; G.on('cut', e => { film = !!(e.on && e.firm); });
  function say(who, text, { silent = false, ms, choices = null, mood = '', soft = false } = {}) { if (soft && !ui.chatty) { const t = String(text), V = G.mods.sound, heard = V?.tapes?.wording?.(who, t) ?? t; if (!now && V?.tapes?.find?.(who, heard)) V.speak(heard, { who }); return Promise.resolve(0); } return new Promise(done => { queue.push({ who, silent, text: silent ? String(text) : G.mods.sound?.tapes?.wording?.(who, String(text)) ?? String(text), ms, choices, mood, done }); if (!now) next(); }); }
  function next() {
    if (queue.length && held()) { if (now || !box.hidden) { now = null; box.hidden = true; html.classList.remove('talking', 'choosing'); } return; }
    const c = now = queue.shift() || null; if (!c) { box.classList.add('gone'); setTimeout(() => { if (!now) { box.hidden = true; box.classList.remove('gone'); html.classList.remove('talking', 'choosing'); } }, 160); return; }
    const same = !box.hidden && box.dataset.who === c.who && !box.classList.contains('gone'); box.classList.remove('gone'); box.hidden = false; box.dataset.who = c.who; html.classList.add('talking'); html.classList.toggle('choosing', !!c.choices);
    if (!same) { bust.innerHTML = face(c.who); pop(box, 'enter'); } write(name, nameOf(c.who)); name.style.background = colourOf(c.who); write(line, c.text); if (same) pop(line, 'turn');
    picks.replaceChildren(); c.age = 0; c.born = performance.now(); c.life = c.choices ? Infinity : (c.ms ?? Math.max(1900, 1100 + c.text.length * 52)) / 1000; bust.classList.add('talk'); c.mouth = Math.min(c.life - .3, .4 + c.text.length * .045);
    c.choices?.forEach((t, i) => { const b = make('button', 'pick', '<kbd></kbd><span></span>', picks); b.firstChild.textContent = i + 1; b.lastChild.textContent = t; b.dataset.pick = i; b.onclick = e => { e.stopPropagation(); ui.tick(); end(i); }; });
    if (c.choices) { ui.letGo(); if (!ui.touch) picks.firstChild?.focus({ preventScroll: true }); }
    c.secs = c.silent ? 0 : G.mods.sound?.speak?.(c.text, { who: c.who }) || 0; if (c.secs && !c.choices) c.life = Math.max(1.2, c.secs + .3);
  }
  function end(i = 0) { const c = now; if (!c) return; now = null; G.mods.sound?.hush?.(); if (c.choices) document.activeElement?.blur?.(); c.done(i); if (!queue.length) html.classList.remove('choosing'); queueMicrotask(() => { if (!now) next(); }); }
  box.addEventListener('click', () => { if (now && !film && !now.choices && performance.now() - now.born > 250) { ui.buzz(6); end(); } });
  document.addEventListener('pointerdown', e => { if (ui.quiet && now && !film && !now.choices && now.age > .35 && !e.target.closest?.('#g-say,.layer,#g-skip')) end(); }, true);
  const tap = new Set(['Enter', 'NumpadEnter']);
  function talkKey(e) {
    if (slam) { if (tap.has(e.code) || e.code === 'KeyE' || e.code === 'Escape') { if (!e.repeat) slam.shut(); return true; } }
    if (!now && wait) { const d = /^Digit([1-9])$/.exec(e.code); if (d && d[1] <= wait.n) { if (!e.repeat) chips.children[d[1] - 1].click(); return true; } return false; }
    if (!now) return false;
    if (now.choices) { const list = [...picks.children], at = list.indexOf(document.activeElement), d = /^Digit([1-9])$/.exec(e.code); if (d && list[d[1] - 1]) { list[d[1] - 1].click(); return true; } if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) { list[(at + 1) % list.length].focus(); return true; } if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) { list[(at - 1 + list.length) % list.length].focus(); return true; } if (tap.has(e.code) || e.code === 'KeyE' || e.code === 'Space') { if (!e.repeat) list[Math.max(0, at)].click(); return true; } return !['Escape', 'KeyP'].includes(e.code); }
    if (tap.has(e.code) || ui.quiet && (e.code === 'Space' || e.code === 'KeyE')) { if (!e.repeat && !film && now.age > .15) end(); return true; }
    return false;
  }
  function talkTick(dt, paused) { if (!paused) { replyTick(dt); if (!now && queue.length && !held()) next(); } if (!now || paused) return; now.age += dt; if (now.secs) { const heard = G.mods.sound.aloud(now.text); bust.classList.toggle('talk', heard); if (heard) now.heard = true; else if (now.heard && !G.mods.sound.speaking(now.text)) { now.heard = false; now.life = Math.min(now.life, Math.max(1.2, now.age + .3)); } } else if (now.age > now.mouth) bust.classList.remove('talk'); if (now.age > now.life && !G.mods.sound?.speaking?.(now.text)) end(); else if (now.age > now.life + 4) end(); }

  const chips = document.createElement('div'), style = document.createElement('style'); let wait = null, seat = 0;
  style.textContent = LOOK; document.head.append(style); chips.id = 'g-reply'; chips.hidden = true; document.body.append(chips);
  const PADS = ['stick', 'look', 'punchBtn', 'tossBtn', 'gunBtn', 'fireBtn', 'g-run', 'g-reload', 'gunHud'];
  function place() {
    const s = ui.safe, W = innerWidth, H = innerHeight, l = s?.on ? s.l + 6 : 12, r = s?.on ? s.r - 6 : W - 12, wide = r - l > 190; let left = 12, right = W - 12;
    for (const id of PADS) { const b = document.getElementById(id)?.getBoundingClientRect(); if (!b?.width || b.bottom < H - 66) continue; if (b.left + b.right < W) left = Math.max(left, b.right + 8); else right = Math.min(right, b.left - 8); }
    chips.style.width = 'max-content'; chips.style.maxWidth = 'none'; const low = right - left >= chips.offsetWidth && W > H, x = low ? (left + right) / 2 : wide ? (l + r) / 2 : W / 2, foot = low ? H - 14 : Math.min(s?.on ? s.b : H * .8, H - 20) - 8;
    if (!low) chips.style.maxWidth = (wide ? r - l : W - 24) + 'px'; chips.style.left = x + 'px'; chips.style.top = foot + 'px';
  }
  const held = () => !G.busy && !!G.mods.chaos?.current && !queue[0]?.choices;
  function reply(options, { secs = 9 } = {}) {
    if (wait) shut(-1); if (!options?.length) return Promise.resolve(-1);
    return new Promise(done => {
      chips.replaceChildren(); chips.className = ''; options.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.pick = i; if (!ui.touch) { const k = document.createElement('kbd'); k.textContent = i + 1; b.append(k); } b.append(t); b.addEventListener('pointerdown', e => e.stopPropagation()); b.onclick = e => { e.stopPropagation(); if (!wait) return; b.classList.add('on'); ui.tick(); ui.buzz(8); shut(i); }; chips.append(b); });
      chips.hidden = false; place(); wait = { done, t: secs, n: options.length }; html.classList.add('answering'); seat = .25;
    });
  }
  function shut(i) { const w = wait; if (!w) return; wait = null; html.classList.remove('answering'); if (i < 0) chips.hidden = true; else { chips.classList.add('done'); setTimeout(() => { if (!wait) chips.hidden = true; }, 170); } w.done(i); }
  function replyTick(dt) { if (!wait) return; if ((seat -= dt) < 0) { seat = .25; place(); } if ((wait.t -= dt) <= 0) shut(-1); }

  let slam = null;
  const RANK = { gold: 'WICKED GOOD', silver: 'NOT BAD', bronze: 'MEH' };
  const seal = m => `<svg class="seal ${m}" viewBox="0 0 100 100" role="img" aria-label="${m} medal"><path d="${Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2, r = i % 2 ? 41 : 48; return (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1); }).join('')}Z"/><circle cx="50" cy="50" r="34"/><text x="50" y="${m === 'gold' ? 47 : 50}" text-anchor="middle">${RANK[m].split(' ')[0]}</text><text x="50" y="${m === 'gold' ? 64 : 67}" text-anchor="middle">${RANK[m].split(' ').slice(1).join(' ') || ''}</text></svg>`;
  function banner(title, sub = '', { tone = 'pass', stats = [], medal = '', stamp = '', ms = 7000 } = {}) {
    slam?.shut(); const el = make('div', 'banner ' + tone), no = String(1000 + Math.floor(Math.random() * 8999)), rows = stats.map(([a, b]) => `<div><dt></dt><dd></dd></div>`).join('');
    if (tone === 'info') el.innerHTML = `<article class="paper"><header><b>The Boston Gloat</b><span>Late city edition</span></header><h2></h2><p class="sub"></p>${rows ? `<dl>${rows}</dl>` : ''}</article>`;
    else el.innerHTML = `<article class="ticket"><header><b>${tone === 'pass' ? 'City of Boston' : 'Notice of screw-up'}</b><span>No. ${no}</span></header><h2></h2><p class="sub"></p>${rows ? `<dl>${rows}</dl>` : ''}<footer><i class="bars1"></i><span>${tone === 'pass' ? 'Keep this for your records, champ' : 'You may contest this. You will lose'}</span></footer>${medal && RANK[medal] ? seal(medal) : ''}<div class="stamp"><span></span></div></article>`;
    el.querySelector('h2').textContent = title; const s = el.querySelector('.sub'); s.textContent = sub; s.hidden = !sub; el.querySelectorAll('dl div').forEach((d, i) => { d.children[0].textContent = stats[i][0]; d.children[1].textContent = stats[i][1]; });
    const mark = el.querySelector('.stamp span'); if (mark) mark.textContent = stamp || (tone === 'pass' ? 'Paid' : 'Towed'); el.style.setProperty('--tilt', (Math.random() * 3 - 3.5).toFixed(1) + 'deg'); html.classList.add('slammed');
    ui.sound(tone === 'fail' ? 'fail' : 'whoosh'); setTimeout(() => { if (tone !== 'info') { ui.sound('punch'); ui.buzz([30, 30, 60]); } }, 230); setTimeout(() => { if (slam?.el === el && tone !== 'info') { ui.sound('punch', { rate: .7 }); ui.buzz(40); } if (tone === 'pass') ui.sound('pass'); }, 820);
    return new Promise(done => { let t; const shut = () => { if (!slam || slam.el !== el) return; slam = null; clearTimeout(t); el.classList.add('gone'); html.classList.remove('slammed'); setTimeout(() => el.remove(), 260); done(); }; slam = { el, shut }; t = setTimeout(shut, ms); setTimeout(() => el.addEventListener('click', shut), 500); });
  }

  function ask(title, options, { close = 'Never mind', sub = '', who = '', tone = '', first = 0 } = {}) {
    return new Promise(done => {
      const el = make('div', 'sheet ask ' + tone, `<div class="board">${who ? `<div class="bust">${face(who)}</div>` : ''}<header><h2></h2><b class="purse">${dollars(G.cash)}</b></header><p class="sub"></p><div class="list"></div>${close === false ? '' : `<button type="button" class="btn leave">${icon('back')}<span></span></button>`}</div>`, null);
      el.querySelector('h2').textContent = title; const s = el.querySelector('.sub'); s.textContent = sub; s.hidden = !sub; const list = el.querySelector('.list'); let over = false;
      const finish = i => { if (over) return; over = true; ui.unlayer(el); done(i); };
      options.forEach((o, i) => {
        if (typeof o === 'string') o = { label: o }; const dear = typeof o.price === 'number' && o.price > G.cash, b = make('button', 'item' + (dear ? ' dear' : ''), `${o.icon ? icon(o.icon) : ''}<span class="what"><b></b><small></small></span><i class="dots"></i><em></em>`, list);
        b.dataset.pick = i; b.disabled = !!o.disabled; b.querySelector('b').textContent = o.label; const m = b.querySelector('small'); m.textContent = o.sub || ''; m.hidden = !o.sub; const p = b.querySelector('em'); p.textContent = o.price == null || o.price === '' ? '' : typeof o.price === 'number' ? o.price ? dollars(o.price) : 'Free' : o.price; if (!p.textContent) b.querySelector('.dots').hidden = p.hidden = true; if (i === first) b.dataset.first = '1';
        b.onclick = () => { ui.tick(); finish(i); };
      });
      const leave = el.querySelector('.leave'); if (leave) { leave.lastChild.textContent = close === true ? 'Never mind' : close; leave.onclick = () => { ui.tick(); finish(-1); }; }
      ui.layer(el, { name: 'ask' + Math.random(), close: close === false ? null : () => finish(-1) });
    });
  }
  return { say, banner, ask, reply, talkKey, talkTick, get replying() { return !!wait; }, get replyTop() { return wait ? chips.offsetTop - chips.offsetHeight : 0; }, hush() { queue.forEach(q => q.done(0)); queue = []; end(); }, get talking() { return !!now; } };
}
