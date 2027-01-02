const CSS = `
.pg{position:fixed;inset:0;z-index:80;color:#fff6e0;font-family:"G Text","Atkinson Hyperlegible",system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
.pg canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.pg .pg-top{position:absolute;left:0;right:0;top:max(10px,env(safe-area-inset-top));display:flex;justify-content:center;gap:10px;pointer-events:none}
.pg .pg-top b{background:#17171a;border:3px solid #fff6e0;padding:6px 14px;font:700 20px/1 "G Hub",Impact,"Arial Narrow",sans-serif;letter-spacing:.03em;border-radius:4px}
.pg .pg-top b.on{background:#ffd23f;color:#17171a}
.pg .pg-quit{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));min-width:48px;height:44px;border:3px solid #fff6e0;border-radius:4px;background:#b3261c;color:#fff;font:700 18px/1 "G Hub",Impact,sans-serif;z-index:3}
.pg .pg-tip{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);background:#17171ad9;padding:8px 16px;border-radius:4px;font-size:16px;text-align:center;max-width:86vw;pointer-events:none}
@media (max-height:500px) and (orientation:landscape){.pg .pg-tip{left:max(14px,env(safe-area-inset-left));transform:none;max-width:24vw;text-align:left}}
@media (orientation:portrait){.pg .pg-top{justify-content:flex-start;left:12px;right:72px;gap:6px}.pg .pg-top b{font-size:17px;padding:6px 9px;white-space:nowrap}}
.pg .pg-yell{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-4deg);font:700 clamp(44px,11vmin,96px)/1 "G Hub",Impact,sans-serif;color:#ffd23f;-webkit-text-stroke:3px #17171a;paint-order:stroke fill;text-align:center;pointer-events:none;animation:pgpop .28s cubic-bezier(.2,1.6,.4,1)}
@keyframes pgpop{from{transform:translate(-50%,-50%) rotate(9deg) scale(.2)}}
.pg.felt{background:radial-gradient(circle at 50% 36%,#2c6b43,#123b24 72%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,2vmin,18px);padding:56px 12px 14px;touch-action:pan-x pan-y}
.pg.felt::before{content:"";position:absolute;inset:0;background:repeating-conic-gradient(#fff1 0 25%,#0001 0 50%) 0 0/72px 72px;pointer-events:none}
.pg .hand{display:flex;align-items:center;justify-content:center;gap:8px;min-height:clamp(78px,24vmin,168px);position:relative}
.pg .hand em{font:700 26px/1 "G Hub",Impact,sans-serif;font-style:normal;min-width:64px;text-align:right;color:#ffd23f}
.pg .hand small{position:absolute;left:0;right:0;bottom:-2px;text-align:center}
.pg .card{width:clamp(54px,16.5vmin,116px);aspect-ratio:5/7;background:#fffaf0;border:2px solid #17171a;border-radius:8px;color:#17171a;display:grid;place-items:center;font:700 clamp(26px,8.4vmin,58px)/.9 "G Hub",Impact,serif;box-shadow:0 5px 0 #0005;animation:pgdeal .22s ease-out;position:relative}
.pg .card.red{color:#b3261c}.pg .card i{font-style:normal;font-size:.62em;display:block}
.pg .card.back{background:repeating-linear-gradient(45deg,#8a2f24 0 8px,#b3463a 8px 16px)}
@keyframes pgdeal{from{transform:translate(40vw,-30vh) rotate(50deg)}}
.pg .line{font-size:clamp(17px,4.4vmin,24px);text-align:center;min-height:1.4em;max-width:640px;position:relative}
.pg .keys{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;position:relative}
.pg .keys button{min-width:104px;min-height:54px;padding:8px 16px;border:3px solid #17171a;border-radius:6px;background:#ffd23f;color:#17171a;font:700 23px/1 "G Hub",Impact,sans-serif;box-shadow:0 5px 0 #17171a}
.pg .keys button:active{transform:translateY(4px);box-shadow:0 1px 0 #17171a}.pg .keys button:disabled{opacity:.45}.pg .keys button.plain{background:#fff6e0}
.pg button:focus-visible{outline:4px solid #43c6db;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.pg *{animation:none!important}}`;
const { PI, sin, cos, min, max, hypot, floor, random, atan2 } = Math;
const pick = l => l[floor(random() * l.length)];
let style = null;

export function board(G, name, { pause = true, cls = '' } = {}) {
  if (!style) { style = document.createElement('style'); style.textContent = CSS; document.head.append(style); }
  const el = document.createElement('div'), ui = G.mods.ui; ui?.hush?.(); el.className = 'pg ' + cls; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', name);
  const quit = document.createElement('button'); quit.className = 'pg-quit'; quit.type = 'button'; quit.textContent = 'Quit'; el.append(quit);
  const B = { el, quit: () => {}, over: false, close() { if (B.over) return; B.over = true; removeEventListener('keydown', key, true); ui?.unlayer ? ui.unlayer(el) : el.remove(); setTimeout(() => el.remove(), 400); }, keys: null,
    top(...t) { let d = el.querySelector('.pg-top'); if (!d) { d = document.createElement('div'); d.className = 'pg-top'; el.append(d); } while (d.children.length < t.length) d.append(document.createElement('b')); t.forEach((v, i) => { const s = Array.isArray(v) ? v[0] : v; if (d.children[i].textContent !== s) d.children[i].textContent = s; d.children[i].className = Array.isArray(v) && v[1] ? 'on' : ''; }); },
    tip(t) { let d = el.querySelector('.pg-tip'); if (!d) { d = document.createElement('div'); d.className = 'pg-tip'; el.append(d); } d.textContent = t; d.hidden = !t; },
    yell(t, ms = 900, c = '') { el.querySelector('.pg-yell')?.remove(); const d = document.createElement('div'); d.className = 'pg-yell'; d.textContent = t; if (c) d.style.color = c; el.append(d); setTimeout(() => d.remove(), ms); return new Promise(r => setTimeout(r, ms)); } };
  const key = e => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); B.quit(); return; } if (B.keys?.(e)) { e.preventDefault(); e.stopPropagation(); } };
  addEventListener('keydown', key, true); quit.onclick = () => B.quit();
  if (ui?.layer) ui.layer(el, { name: 'game-' + name, close: () => B.quit(), pause }); else document.body.append(el);
  return B;
}
export function sheet(B) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); B.el.prepend(c);
  const S = { c, g, w: 0, h: 0, fit() { const r = min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (S.w !== w || S.h !== h || S.r !== r) { S.w = w; S.h = h; S.r = r; c.width = w * r; c.height = h * r; } g.setTransform(r, 0, 0, r, 0, 0); } };
  return S;
}
export const loop = (B, fn) => { let was = performance.now(); const step = now => { if (B.over) return; const dt = min(.05, (now - was) / 1000); was = now; fn(dt, now / 1000); requestAnimationFrame(step); }; requestAnimationFrame(step); };
export const zzz = ms => new Promise(r => setTimeout(r, ms));

const N = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
export function score(x, y) {
  const r = hypot(x, y); if (r > 1) return [0, 'Off the board']; if (r < .038) return [50, 'BULLSEYE']; if (r < .094) return [25, 'Outer bull'];
  const n = N[((floor(atan2(x, y) / (PI / 10) + .5) % 20) + 20) % 20];
  if (r > .953) return [n * 2, 'Double ' + n]; if (r > .582 && r < .63) return [n * 3, 'TRIPLE ' + n]; return [n, String(n)];
}
export const RIVALS = {
  kevin: { name: 'Kevin', wild: .62, lines: ['Is it my turn? Where is the board?', 'I meant to hit the wall.', 'Wind.'] },
  fitzy: { name: 'Fitzy', wild: .3, lines: ['That is called finesse, kid.', 'I taught the board that.', 'Watch the wrist. Watch it.'] },
  sully: { name: 'Sully', wild: .13, lines: ['I own the board.', 'Been throwing since the blizzard.', 'You want a stool for that aim?'] },
};


export async function darts(G, { rival = 'kevin', drunk = 0, sound = () => {}, test = null } = {}) {
  const foe = RIVALS[rival] || RIVALS.kevin, B = board(G, 'Darts'), S = sheet(B), g = S.g, stuck = [], sum = [0, 0];
  let aim = [0, 0], press = false, hold = 0, last = null, thrown = null, mine = true, left = 3, round = 1, live = true, done = null;
  const end = new Promise(r => { done = r; }), face = document.createElement('canvas'); face.width = face.height = 900; paint(face.getContext('2d'), 900);
  B.quit = () => { live = false; done({ win: false, quit: true, you: sum[0], them: sum[1] }); };
  const R = () => S.h > S.w ? min(S.w * .41, S.h * .3) : (S.h - 96) * .385, mid = () => [S.w / 2, S.h * (S.h > S.w ? .44 : .505)];
  const steady = () => { const t = min(1, hold / .85), tired = max(0, hold - 1.5) * .28; return max(.035, .24 * (1 - t) + .035) + tired + drunk * .05; };
  const sway = t => [sin(t * 1.7) * .16 + sin(t * 2.9 + 1) * .07 + drunk * .12 * sin(t * .9), cos(t * 1.3) * .14 + sin(t * 3.7) * .05 + drunk * .1 * cos(t * 1.1)];
  let at = [0, 0];
  const start = (x, y) => { if (!mine || thrown || !live) return; press = true; hold = 0; last = [x, y]; };
  const release = () => { if (!press) return; press = false; if (hold < .12) { hold = 0; return; } const r = steady() * Math.sqrt(random()), a = random() * 7; throwAt(at[0] + cos(a) * r, at[1] + sin(a) * r, 0); };
  S.c.onpointerdown = e => { try { S.c.setPointerCapture(e.pointerId); } catch {} start(e.clientX, e.clientY); };
  S.c.onpointermove = e => { if (!press || !last) return; const k = 1.25 / R(); aim[0] = max(-1.1, min(1.1, aim[0] + (e.clientX - last[0]) * k)); aim[1] = max(-1.1, min(1.1, aim[1] - (e.clientY - last[1]) * k)); last = [e.clientX, e.clientY]; };
  S.c.onpointerup = S.c.onpointercancel = release;
  const down = new Set(); B.keys = e => { if (/^(Arrow|Key[WASD]|Space)/.test(e.code)) { if (e.code === 'Space') { if (!e.repeat) start(0, 0); } else down.add(e.code); return true; } };
  const up = e => { down.delete(e.code); if (e.code === 'Space') release(); }; addEventListener('keyup', up, true);
  function throwAt(x, y, who) { thrown = { x, y, who, t: 0 }; sound('whoosh', { vol: .5, rate: 1.4 }); }
  async function landed() {
    const { x, y, who } = thrown, [n, word] = score(x, y); stuck.push({ x, y, who }); thrown = null; sum[who] += n; left--; sound(n >= 40 ? 'cheer' : n ? 'punch' : 'boo', { vol: n ? .6 : .4, rate: 1.3 }); hold = 0;
    B.yell(n ? `${word}${n !== +word ? '  +' + n : ''}` : 'WALL', 720, n >= 40 ? '#ffd23f' : n ? '#fff6e0' : '#ff7a5a');
    if (left) { if (who) theirs(); return; }
    await zzz(850); if (!live) return; stuck.length = 0; left = 3;
    if (who === 0) { mine = false; B.tip(`${foe.name} is up. ${pick(foe.lines)}`); theirs(); }
    else if (round < 2) { round++; mine = true; help(); }
    else { live = false; const win = sum[0] > sum[1]; sound(win ? 'pass' : 'fail'); await B.yell(win ? 'YOU WIN' : sum[0] === sum[1] ? 'A TIE. BOO.' : foe.name.toUpperCase() + ' WINS', 1700, win ? '#5cff8c' : '#ff7a5a'); done({ win, tie: sum[0] === sum[1], you: sum[0], them: sum[1] }); }
  }
  async function theirs() { await zzz(520); if (!live) return; const a = random() * 7, r = foe.wild * Math.sqrt(random()) * 1.25; const goal = rival === 'sully' && random() < .5 ? [0, .605] : [0, 0]; throwAt(goal[0] + cos(a) * r, goal[1] + sin(a) * r, 1); }
  const help = () => B.tip(matchMedia('(pointer:coarse)').matches ? 'Hold and drag to aim. The ring shrinks. Let go to throw.' : 'Hold the mouse and drag to aim. Let go when the ring is small.');
  help();
  loop(B, (dt, t) => {
    S.fit(); const [cx, cy] = mid(), r = R();
    g.fillStyle = '#1d110b'; g.fillRect(0, 0, S.w, S.h); const v = g.createRadialGradient(cx, cy - r * .4, r * .2, cx, cy, r * 2.4); v.addColorStop(0, '#7a4a26'); v.addColorStop(1, '#1d110b'); g.fillStyle = v; g.fillRect(0, 0, S.w, S.h);
    g.strokeStyle = '#0003'; g.lineWidth = 3; for (let x = cx % 74; x < S.w; x += 74) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S.h); g.stroke(); }
    g.fillStyle = '#0006'; g.beginPath(); g.arc(cx + r * .05, cy + r * .08, r * 1.3, 0, 7); g.fill(); g.drawImage(face, cx - r * 1.28, cy - r * 1.28, r * 2.56, r * 2.56);
    if (press) { hold += dt; const s = dt * 1.3; aim[0] += (down.has('ArrowRight') || down.has('KeyD') ? s : 0) - (down.has('ArrowLeft') || down.has('KeyA') ? s : 0); aim[1] += (down.has('ArrowUp') || down.has('KeyW') ? s : 0) - (down.has('ArrowDown') || down.has('KeyS') ? s : 0); }
    const w = sway(t), ease = press ? max(.35, 1 - hold * .7) : 1; at = [aim[0] + w[0] * ease, aim[1] + w[1] * ease];
    for (const d of stuck) dart(g, cx + d.x * r, cy - d.y * r, r * .2, d.who);
    if (thrown) { thrown.t += dt * 4.6; const k = min(1, thrown.t), x = cx + thrown.x * r * k + (1 - k) * r * .7, y = cy - thrown.y * r * k + (1 - k) * r * 1.5; dart(g, x, y, r * (.2 + (1 - k) * .7), thrown.who); if (k >= 1) landed(); }
    else if (mine && live) { const x = cx + at[0] * r, y = cy - at[1] * r, q = steady() * r; g.lineWidth = 8; g.strokeStyle = '#17171acc'; g.beginPath(); g.arc(x, y, q, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = hold > .75 && hold < 1.6 ? '#5cff8c' : '#ffd23f'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    B.top([`You ${sum[0]}`, mine], `Round ${round}/2`, [`${foe.name} ${sum[1]}`, !mine]);
    if (test && mine && !thrown && live) test({ start, release, set: (x, y) => { aim = [x, y]; }, sway: w, hold, press });
  });
  const out = await end; removeEventListener('keyup', up, true); B.close(); return out;
}
function dart(g, x, y, s, who) { g.save(); g.translate(x, y); g.rotate(.5); g.fillStyle = '#0005'; g.beginPath(); g.ellipse(s * .1, s * .12, s * .5, s * .07, .5, 0, 7); g.fill(); g.strokeStyle = '#d9d2c0'; g.lineWidth = max(2, s * .05); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s * .4); g.stroke(); g.strokeStyle = '#c9a24c'; g.lineWidth = max(4, s * .12); g.beginPath(); g.moveTo(0, s * .2); g.lineTo(0, s * .58); g.stroke(); g.fillStyle = who ? '#43c6db' : '#ff4a3a'; g.beginPath(); g.moveTo(0, s * .56); g.lineTo(s * .2, s * .82); g.lineTo(s * .2, s * 1.05); g.lineTo(0, s * .92); g.lineTo(-s * .2, s * 1.05); g.lineTo(-s * .2, s * .82); g.fill(); g.restore(); }
function paint(g, w) {
  const c = w / 2, u = c / 1.28; g.fillStyle = '#0d0c0b'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
  for (let i = 0; i < 20; i++) { const a = i * PI / 10 - PI / 2 - PI / 20, b = a + PI / 10; for (const [r0, r1, p] of [[1, .953, 1], [.953, .63, 0], [.63, .582, 1], [.582, .094, 0]]) { g.fillStyle = p ? (i % 2 ? '#1d7a3f' : '#b3261c') : i % 2 ? '#ecdcb6' : '#191511'; g.beginPath(); g.arc(c, c, r0 * u, a, b); g.arc(c, c, r1 * u, b, a, true); g.fill(); } g.strokeStyle = '#a9a294'; g.lineWidth = 2; g.beginPath(); g.moveTo(c + cos(a) * u * .094, c + sin(a) * u * .094); g.lineTo(c + cos(a) * u, c + sin(a) * u); g.stroke(); g.fillStyle = '#f3ecd9'; g.font = '700 58px "G Hub",Impact,"Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(N[i], c + cos((a + b) / 2) * u * 1.135, c + sin((a + b) / 2) * u * 1.135); }
  for (const r of [1, .953, .63, .582]) { g.strokeStyle = '#a9a294'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, r * u, 0, 7); g.stroke(); } g.fillStyle = '#1d7a3f'; g.beginPath(); g.arc(c, c, .094 * u, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#b3261c'; g.beginPath(); g.arc(c, c, .038 * u, 0, 7); g.fill(); g.stroke();
}

const SUITS = ['♠', '♥', '♣', '♦'], FACES = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
export const total = h => { let s = 0, a = 0; for (const c of h) { s += min(10, c.n); if (c.n === 1) a++; } while (a && s + 10 <= 21) { s += 10; a = 0; } return s; };
const SAY = { deal: ['Cards. Hands where I can see them.', 'Your grandfather lost a boat at this table.', 'Eat something first. You bet hungry.'], hit: ['Another? You got a death wish, sweetheart.', 'Bold. Stupid, but bold.', 'You want a card, I got a card.'], stand: ['Look who learned something.', 'Sitting on that? With that face?'], win: ['Beginner. Take it before I change my mind.', 'You little crook. I am so proud.'], lose: ['House wins. The house is me.', 'That is going in the sauce fund.', 'Cry in the sink, not on the felt.'], push: ['A tie. Like kissing your cousin at a wake.'], bust: ['Busted. Like your grandfather.', 'Too many. Same as your ex.'] };
export async function blackjack(G, { bet = 25, sound = () => {}, rand = random } = {}) {
  const B = board(G, "Blackjack at Nana's", { cls: 'felt' }), mk = (t, c) => { const e = document.createElement(t); e.className = c; B.el.append(e); return e; };
  const them = mk('div', 'hand'), line = mk('div', 'line'), you = mk('div', 'hand'), keys = mk('div', 'keys'); let net = 0, gone = null; const stop = new Promise(r => { gone = r; });
  let turn = null; B.quit = () => { if (turn) { const t = turn; turn = null; t('quit'); } else gone(); };
  const say = k => { line.textContent = 'Nana Dot: “' + pick(SAY[k] || [k]) + '”'; };
  const card = (c, hide) => { const e = document.createElement('div'); e.className = 'card' + (hide ? ' back' : c.s % 2 ? ' red' : ''); if (!hide) e.innerHTML = `<span>${FACES[c.n] || c.n}<i>${SUITS[c.s]}</i></span>`; return e; };
  const show = (el, h, hide) => { const have = el.querySelectorAll('.card'); h.forEach((c, i) => { const mine = have[i], hid = hide && i === 1; if (!mine) el.append(card(c, hid)); else if (mine.classList.contains('back') && !hid) mine.replaceWith(card(c, false)); }); let e = el.querySelector('em'); if (!e) { e = document.createElement('em'); } el.append(e); e.textContent = hide ? '?' : total(h); };
  const choose = list => new Promise(r => { turn = r; keys.replaceChildren(...list.map(([id, label, off, cls]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.disabled = !!off; if (cls) b.className = cls; b.dataset.do = id; b.onclick = () => { turn = null; r(id); }; return b; })); if (!matchMedia('(pointer:coarse)').matches) keys.querySelector('button:not(:disabled)')?.focus(); });
  B.keys = e => { const k = { KeyH: 'hit', KeyS: 'stand', KeyD: 'double' }[e.code], b = k && keys.querySelector(`[data-do=${k}]:not(:disabled)`); if (b) { b.click(); return true; } };
  let shoe = []; const draw = () => { if (shoe.length < 16) { shoe = Array.from({ length: 104 }, (_, i) => ({ n: i % 13 + 1, s: floor(i / 13) % 4 })); for (let i = shoe.length - 1; i > 0; i--) { const j = floor(rand() * (i + 1));[shoe[i], shoe[j]] = [shoe[j], shoe[i]]; } } sound('dice', { vol: .35, rate: 1.6 }); return shoe.pop(); };
  while (!B.over) {
    if (G.cash < bet) { line.textContent = 'Nana Dot: “You are broke, sweetheart. Go rob somebody.”'; keys.replaceChildren(); await zzz(1500); break; }
    if (!G.spend(bet, 'Cards with Nana')) break; let stake = bet; const a = [], d = []; them.replaceChildren(); you.replaceChildren(); say('deal'); B.top(`Bet $${stake}`, `Tonight ${net < 0 ? '-' : '+'}$${Math.abs(net)}`); keys.replaceChildren();
    for (const [h, el, hide] of [[a, you], [d, them, true], [a, you], [d, them, true]]) { h.push(draw()); show(el, h, hide); await zzz(210); }
    let quit = false;
    while (total(a) < 21) {
      const m = await choose([['hit', 'Hit me'], ['stand', 'Stand', false, 'plain'], ['double', 'Double', a.length > 2 || G.cash < bet]]); if (m === 'quit') { quit = true; break; } if (m === 'stand') { say('stand'); break; }
      if (m === 'double') { if (!G.spend(bet, 'Doubling with Nana')) continue; stake += bet; B.top(`Bet $${stake}`, `Tonight ${net < 0 ? '-' : '+'}$${Math.abs(net)}`); }
      say('hit'); a.push(draw()); show(you, a); await zzz(260); if (m === 'double') break;
    }
    keys.replaceChildren(); if (quit) { net -= stake; break; }
    const mine = total(a), natural = mine === 21 && a.length === 2; show(them, d); await zzz(420);
    if (mine <= 21 && !natural) while (total(d) < 17) { d.push(draw()); show(them, d); await zzz(440); }
    const hers = total(d), res = mine > 21 ? 'bust' : natural && !(hers === 21 && d.length === 2) ? 'win' : hers > 21 || mine > hers ? 'win' : mine === hers ? 'push' : 'lose';
    const back = res === 'win' ? natural ? Math.round(stake * 2.5) : stake * 2 : res === 'push' ? stake : 0; net += back - stake; if (back) G.pay(back, res === 'push' ? 'Bet back from Nana' : 'Took Nana at cards'); say(res); sound(res === 'win' ? 'cheer' : res === 'push' ? 'tick' : 'boo', { vol: .5 });
    B.yell(natural && res === 'win' ? 'BLACKJACK' : { win: 'WINNER', lose: 'NANA WINS', bust: 'BUST', push: 'PUSH' }[res], 1100, res === 'win' ? '#5cff8c' : res === 'push' ? '#fff6e0' : '#ff7a5a'); B.top(`Bet $${stake}`, `Tonight ${net < 0 ? '-' : '+'}$${Math.abs(net)}`);
    const next = await choose([['again', 'Deal again', G.cash < bet], ['quit', 'Cash out', false, 'plain']]); if (next !== 'again') break;
  }
  B.close(); return { net };
}

const BPM = 123, LANES = [['ArrowLeft', 'KeyA', '#ff3dbb', '◀'], ['ArrowUp', 'KeyW', '#ffd23f', '▲'], ['ArrowRight', 'KeyD', '#2fe6ff', '▶']];
export function chart(beats, hard, r) { const out = []; let lane = 1; for (let b = 8; b < beats - 4; b++) { if (b % 16 === 15) continue; const q = floor(r() * 3); lane = r() < .3 ? lane : q; out.push({ b, lane }); if (r() < hard) out.push({ b: b + .5, lane: (lane + 1 + floor(r() * 2)) % 3 }); if (b % 16 === 12 && hard > .2) out.push({ b, lane: (lane + 1) % 3 }); } return out; }
export async function dance(G, { rival = 'Tiffany', hard = .2, goal = 60, sound = () => {}, onBeat = () => {}, beats = 64, test = null } = {}) {
  const B = board(G, 'Dance-off', { pause: false }), S = sheet(B), g = S.g; let seed = 77; const notes = chart(beats, hard, () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });
  const bus = G.mods.sound?.bus, ctx = bus?.ctx || new (window.AudioContext || window.webkitAudioContext)(), out = ctx.createGain(); out.gain.value = .5; out.connect(bus?.fx || ctx.destination); if (ctx.state !== 'running') ctx.resume?.();
  const hiss = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate), hd = hiss.getChannelData(0); for (let i = 0; i < hd.length; i++) hd[i] = random() * 2 - 1;
  const spb = 60 / BPM, wall = performance.now() / 1000 + .5, cz = ctx.currentTime + .5, now = () => performance.now() / 1000 - wall; let next = 0, score = 0, streak = 0, best = 0, done = null, over = false, flash = [0, 0, 0], word = ['', 0, '#fff']; const end = new Promise(r => { done = r; });
  const tone = (t, type, f0, f1, len, vol) => { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(max(20, f1), t + len); e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(e).connect(out); o.start(t); o.stop(t + len + .02); };
  const hat = (t, vol, len) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = hiss; f.type = 'highpass'; f.frequency.value = 7000; e.gain.setValueAtTime(vol, t); e.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(e).connect(out); s.start(t); s.stop(t + len); };
  const ROOT = [55, 55, 65.4, 49], RIFF = [0, 7, 12, 7, 10, 12, 3, 7];
  const play = b => { const t = cz + b * spb, bar = ROOT[floor(b / 8) % 4], h = (b * 2) % 8; if (b % 1 === 0) { tone(t, 'sine', 160, 42, .22, .95); if (b % 2 === 1) hat(t, .5, .14); } else hat(t, .22, .06); tone(t, 'sawtooth', bar * (b % 1 ? 2 : 1), bar * (b % 1 ? 2 : 1), .16, .2); if (b >= 8) tone(t, 'square', bar * 4 * 2 ** (RIFF[h] / 12), bar * 4 * 2 ** (RIFF[h] / 12), .11, .075); };
  B.quit = () => { over = true; done({ win: false, quit: true, score: 0 }); };
  const most = notes.length * 100;
  function hit(l) {
    if (over) return; flash[l] = 1; const t = now() / spb; let n = null, d = .5; for (const q of notes) if (!q.done && q.lane === l && Math.abs(q.b - t) < d) { d = Math.abs(q.b - t); n = q; }
    if (!n) { streak = 0; return; } n.done = true; const s = d * spb, good = s < .06 ? 2 : s < .125 ? 1 : 0; score += [40, 75, 100][good]; streak++; best = max(best, streak); word = [['EH', 'WICKED', 'FILTHY'][good], 1, ['#fff6e0', '#2fe6ff', '#ffd23f'][good]]; G.mods.ui?.buzz?.(12);
  }
  B.keys = e => { const l = LANES.findIndex(q => q[0] === e.code || q[1] === e.code); if (l >= 0) { if (!e.repeat) hit(l); return true; } return e.code === 'Space'; };
  S.c.onpointerdown = e => { const f = field(); hit(max(0, min(2, floor((e.clientX - f.x) / (f.w / 3))))); };
  const field = () => { const w = min(S.w * (S.h > S.w ? .96 : .52), 560); return { w, x: S.h > S.w ? (S.w - w) / 2 : (S.w - w) / 2, y: S.h * .8 }; };
  B.tip('');
  loop(B, dt => {
    S.fit(); const t = now(), b = t / spb; while (next < beats && next * spb < t + .25) { if (next * spb > t - .1) play(next); next += .5; } onBeat(b);
    g.clearRect(0, 0, S.w, S.h); const f = field(), L = f.w / 3, top = S.h * .1; const v = g.createLinearGradient(0, 0, 0, S.h); v.addColorStop(0, '#0d061800'); v.addColorStop(.25, '#0d0618b0'); v.addColorStop(1, '#0d0618ee'); g.fillStyle = v; g.fillRect(f.x, 0, f.w, S.h);
    const beat = 1 - (((b % 1) + 1) % 1);
    for (let i = 0; i < 3; i++) { const c = LANES[i][2], x = f.x + L * i; flash[i] = max(0, flash[i] - dt * 5); g.fillStyle = c + '18'; if (flash[i]) { g.fillStyle = c + '66'; } g.fillRect(x + 3, 0, L - 6, S.h); g.strokeStyle = c; g.lineWidth = 4 + beat * 3; g.beginPath(); g.roundRect(x + 10, f.y - 34, L - 20, 68, 14); g.stroke(); g.fillStyle = c + (flash[i] ? 'ff' : '40'); g.fill(); g.fillStyle = '#fff'; g.font = '700 32px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(LANES[i][3], x + L / 2, f.y + 1); }
    for (const n of notes) { if (n.done) continue; const k = (n.b - b) / 4; if (k > 1.05) break; if (n.b - b < -.32) { n.done = true; streak = 0; word = [pick(['OOF', 'NOPE', 'MY EYES']), 1, '#ff7a5a']; continue; } const x = f.x + L * n.lane, y = f.y - k * (f.y - top); g.fillStyle = LANES[n.lane][2]; g.beginPath(); g.roundRect(x + 14, y - 20, L - 28, 40, 12); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#17171a'; g.font = '700 24px system-ui'; g.fillText(LANES[n.lane][3], x + L / 2, y + 1); }
    if (word[1] > 0) { word[1] -= dt * 1.8; g.globalAlpha = min(1, word[1] * 2); g.font = `700 ${34 + word[1] * 16}px "G Hub",Impact,sans-serif`; g.lineWidth = 8; g.strokeStyle = '#17171a'; g.strokeText(word[0], f.x + f.w / 2, S.h * .56); g.fillStyle = word[2]; g.fillText(word[0], f.x + f.w / 2, S.h * .56); g.globalAlpha = 1; }
    const pct = Math.round(score / most * 100); if (!over) B.top(`You ${pct}%`, streak > 4 ? [`${streak} in a row`, true] : `Beat ${goal}%`); test?.({ b, notes, hit });
    if (b > beats && !over) { over = true; const win = pct >= goal; sound(win ? 'cheer' : 'boo'); B.yell(win ? 'YOU OWN THIS FLOOR' : rival.toUpperCase() + ' WINS', 1900, win ? '#5cff8c' : '#ff7a5a').then(() => done({ win, score: pct, streak: best })); }
  });
  const r = await end; out.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => { out.disconnect(); if (!bus) ctx.close?.(); }, 400); B.close(); return r;
}
