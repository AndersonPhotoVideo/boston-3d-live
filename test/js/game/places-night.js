import { board, sheet, loop, zzz } from './places-games.js';

const { sin, cos, min, max, abs, floor, random } = Math;
const pick = l => l[floor(random() * l.length)], touchy = () => matchMedia('(pointer:coarse)').matches, HUB = '"G Hub",Impact,sans-serif';

export async function sobriety(G, { drunk = 40, sound = () => {}, test = null } = {}) {
  const B = board(G, 'Sobriety test'), S = sheet(B), g = S.g, wild = .5 + min(1, drunk / 90) * .8, push = new Set(); let done = null, part = 1, lean = 0, v = 0, step = 0, stride = 0, strikes = 0, t = 0, gust = 0, fall = 0, nose = 0, wait = 0; const end = new Promise(r => { done = r; });
  B.quit = () => done({ pass: false, quit: true, strikes });
  const side = x => x < S.w / 2 ? -1 : 1, tap = () => { if (part !== 2 || wait > 0) return; const off = abs(finger()); wait = 1.1; if (off < .13) { sound('coin'); B.yell('BOOP', 800, '#5cff8c'); } else { strikes++; sound('deny'); B.yell(off > .55 ? "THAT'S A TREE" : off > .3 ? "THAT'S YOUR EAR" : "THAT'S YOUR EYE", 900, '#ff7a5a'); } nose++; };
  S.c.onpointerdown = e => { if (part === 2) tap(); else push.add(e.pointerId + ':' + side(e.clientX)); }; S.c.onpointerup = S.c.onpointercancel = e => { for (const p of [...push]) if (p.startsWith(e.pointerId + ':')) push.delete(p); };
  B.keys = e => { if (/^(ArrowLeft|KeyA)$/.test(e.code)) push.add('k:-1'); else if (/^(ArrowRight|KeyD)$/.test(e.code)) push.add('k:1'); else if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat) tap(); } else return false; return true; };
  const up = e => { if (/^(ArrowLeft|KeyA)$/.test(e.code)) push.delete('k:-1'); if (/^(ArrowRight|KeyD)$/.test(e.code)) push.delete('k:1'); }; addEventListener('keyup', up, true);
  const finger = () => sin(t * (1.9 + wild * .9)) * .82 + sin(t * 4.3) * .12 * wild;
  const COP = ['Heel to toe. Nine steps. Take your time. I get overtime.', "That's not a step, that's a decision.", 'My nephew does this better and he\'s two.', "Don't look at me. Look at the line. The OTHER line.", 'You\'re doing great. For evidence.'];
  const face = document.createElement('div'); face.style.cssText = 'position:absolute;left:50%;top:52%;width:min(62vmin,300px);aspect-ratio:180/200;transform:translate(-50%,-50%);pointer-events:none;display:none'; face.innerHTML = G.mods.ui?.face?.('mack') || ''; face.firstElementChild?.setAttribute('style', 'width:100%;height:100%;display:block'); B.el.insertBefore(face, S.c); Object.assign(S.c.style, { position: 'absolute', inset: 0 });
  B.tip(touchy() ? 'Hold left or right to stay on the line' : 'Left and right arrows keep you on the line');
  async function next() { part = 0; push.clear(); await B.yell('NOW YOUR NOSE', 1000); if (B.over) return; part = 2; t = random() * 3; B.tip(touchy() ? 'Tap when the finger is on your nose' : 'Space when the finger is on your nose'); face.style.display = 'block'; B.el.style.background = '#26313b'; }
  async function finish(pass) { part = 0; sound(pass ? 'pass' : 'fail'); await B.yell(pass ? 'HUH. OKAY.' : 'YEAH, NO', 1500, pass ? '#5cff8c' : '#ff7a5a'); done({ pass, strikes }); }
  loop(B, dt => {
    S.fit(); t += dt; const w = S.w, h = S.h; g.clearRect(0, 0, w, h); if (test) test({ part, lean, finger: finger(), push, tap, strikes, step });
    if (part === 1) {
      if (fall > 0) { fall -= dt; if (fall <= 0) { lean = v = 0; } } else {
        gust -= dt; if (gust < 0) { gust = .5 + random() * .7; v += (random() - .5) * 1.5 * wild; } let p = 0; for (const k of push) p += +k.split(':')[1]; v += (lean * 2.3 * wild + sin(t * 1.4) * .5 * wild + max(-1, min(1, p)) * 3.4) * dt; v *= Math.exp(-dt * .9); lean += v * dt; stride += dt / 1.05; if (stride >= 1) { stride = 0; step++; sound('tick', { vol: .5 }); if (step % 3 === 0 && step < 9) B.tip(COP[1 + floor(random() * 4)]); if (step >= 9) next(); }
        if (abs(lean) > 1) { strikes++; fall = .9; v = 0; sound('punch', { vol: .5 }); B.yell(strikes > 2 ? 'DOWN' : 'WHOOPS', 700, '#ff7a5a'); if (strikes > 2) finish(false); }
      }
    } else if (part === 2) { if (wait > 0) { wait -= dt; if (wait <= 0 && part === 2) { if (strikes > 2) finish(false); else if (nose >= 3) finish(true); } } }
    if (part !== 2 && face.style.display === 'none') road(w, h); else hand();
    B.top(part === 2 || nose ? `Nose ${min(3, nose)}/3` : `Step ${min(9, step)}/9`, [`Oops ${strikes}/3`, strikes > 1]);
  });
  function road(w, h) {
    g.fillStyle = '#2b2d31'; g.fillRect(0, 0, w, h); const unit = min(h * .3, 150), roll = (step + stride) * unit * .62, mid = w / 2; g.fillStyle = '#3b3e44'; for (let i = 0; i < 90; i++) { const x = i * 137.5 % w, y = (i * 71.3 + roll) % h; g.fillRect(x, y, 3, 3); }
    const beat = floor(t * 3) % 2; g.globalAlpha = .16; g.fillStyle = beat ? '#2f6dff' : '#e8391d'; g.fillRect(beat ? 0 : w / 2, 0, w / 2, h); g.globalAlpha = 1;
    g.strokeStyle = '#f4efe0'; g.lineWidth = 12; g.setLineDash([unit * .9, 7]); g.lineDashOffset = -roll; g.beginPath(); g.moveTo(mid, 0); g.lineTo(mid, h); g.stroke(); g.setLineDash([]);
    g.save(); g.translate(mid + lean * unit * .9, h * .56); g.rotate(lean * .5 + (fall > 0 ? sin(fall * 9) * .5 : 0));
    const shoe = (y, s) => { g.save(); g.translate(s * unit * .05, y); g.scale(unit / 150, unit / 150); g.fillStyle = '#0008'; g.beginPath(); g.ellipse(5, 7, 27, 58, 0, 0, 7); g.fill(); g.fillStyle = '#f6f3ea'; g.beginPath(); g.ellipse(0, 0, 26, 57, 0, 0, 7); g.fill(); g.fillStyle = '#b3261c'; g.beginPath(); g.ellipse(0, 3, 21, 50, 0, 0, 7); g.fill(); g.fillStyle = '#23242a'; g.beginPath(); g.ellipse(0, 20, 15, 24, 0, 0, 7); g.fill(); g.strokeStyle = '#f6f3ea'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-11, -28 + i * 11); g.lineTo(11, -24 + i * 11); g.stroke(); } g.restore(); };
    const f = step % 2 ? 1 : -1, slide = stride * stride * (3 - 2 * stride); shoe(unit * .34 - slide * unit * 1.02 + unit * .1, f); shoe(-unit * .28 + slide * unit * .4, -f); g.restore();
    const bw = min(300, w * .42), y = h - (h > w ? 120 : 34); g.fillStyle = '#17171ad9'; g.fillRect(mid - bw / 2, y, bw, 14); g.fillStyle = abs(lean) > .66 ? '#ff5a3a' : '#5cff8c'; g.beginPath(); g.arc(mid + lean * bw / 2, y + 7, 11, 0, 7); g.fill(); g.fillStyle = '#fff6e0'; g.fillRect(mid - 1.5, y - 3, 3, 20);
    g.font = `700 ${min(74, w * .1)}px ${HUB}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const s of [-1, 1]) { let on = false; for (const k of push) if (+k.split(':')[1] === s) on = true; g.fillStyle = on ? '#ffd23f' : '#ffffff40'; g.fillText(s < 0 ? '\u25C0' : '\u25B6', mid + s * w * .36, h * .55); }
  }
  function hand() {
    const box = face.getBoundingClientRect(), x = box.left + box.width * .5 + finger() * box.width * .62, y = box.top + box.height * .535, s = box.width / 200, near = wait > 0 ? 0 : 1; g.save(); g.translate(x, y + near * 36 * s + sin(t * 7) * 3 * near); g.scale(s, s); g.fillStyle = '#e6b089'; g.strokeStyle = '#17120f'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-11, 8); g.quadraticCurveTo(0, -12, 11, 8); g.lineTo(12, 66); g.quadraticCurveTo(44, 62, 46, 92); g.lineTo(44, 230); g.lineTo(-34, 230); g.lineTo(-38, 100); g.quadraticCurveTo(-36, 74, -12, 74); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#23242a'; g.fillRect(-42, 150, 92, 120); g.strokeRect(-42, 150, 92, 120); g.restore();
  }
  const out = await end; removeEventListener('keyup', up, true); await zzz(10); B.close(); return out;
}

export async function wrestle(G, { name = 'Goody Brick', who = 'goody', hard = .5, drunk = 0, sound = () => {}, test = null } = {}) {
  const B = board(G, 'Arm wrestle'), S = sheet(B), g = S.g; let done = null, at = 0, grip = 1, surge = 0, next = 1.6, warn = 0, t = 0, over = false, shake = 0, wins = 0, losses = 0, rest = 1.1; const hold = new Set(), end = new Promise(r => { done = r; }); B.quit = () => done({ quit: true, win: false });
  S.c.onpointerdown = e => hold.add(e.pointerId); S.c.onpointerup = S.c.onpointercancel = e => hold.delete(e.pointerId); B.keys = e => { if (e.code === 'Space' || e.code === 'Enter') { hold.add('k'); return true; } return false; }; const up = e => { if (e.code === 'Space' || e.code === 'Enter') hold.delete('k'); }; addEventListener('keyup', up, true);
  B.tip(touchy() ? 'Hold to push. Let go when the red arm surges' : 'Hold Space to push. Let go when the red arm surges'); B.yell('READY...', 900);
  const TAUNT = ['My grandmother pushed harder. Out a window.', 'Is that you or the draft?', 'Hold on, I want to finish my beer.', 'You moisturize. I can tell.'];
  async function pin(won) { over = true; hold.clear(); if (won) wins++; else losses++; sound(won ? 'pass' : 'punch'); G.mods.places && G.emit('shake', { size: .3 }); await B.yell(won ? 'PINNED' : 'SLAMMED', 1200, won ? '#5cff8c' : '#ff7a5a'); if (wins > 1 || losses > 1) { done({ win: wins > 1, wins, losses }); return; } at = 0; grip = 1; surge = warn = 0; next = 1.4; rest = .9; over = false; B.yell(`ROUND ${wins + losses + 1}`, 800); }
  loop(B, dt => {
    S.fit(); t += dt; const w = S.w, h = S.h, push = hold.size > 0; if (test) test({ warn, surge, grip, hold, at, over, rest });
    if (!over && (rest -= dt) <= 0) {
      if (warn > 0) { if ((warn -= dt) <= 0) { surge = .75 + random() * .5; sound('whoosh', { vol: .4 }); } } else if (surge > 0) surge -= dt; else if ((next -= dt) <= 0) { warn = .52 - hard * .2; next = 1.3 + random() * 1.7; if (random() < .35) B.tip(pick(TAUNT)); }
      grip = max(0, min(1, grip + (push ? -(surge > 0 ? 1.15 : .21) : .5) * dt)); const mine = push ? (.2 + .8 * grip) * (1 - drunk * .15) : .12, hers = surge > 0 ? (push ? 1.5 : .22) : .34 + hard * .24; at += (mine - hers) * dt * .62; shake = push ? .5 + (surge > 0 ? 1 : 0) : .1;
      if (at >= 1) pin(true); else if (at <= -1) pin(false);
    }
    B.top(`You ${wins}`, [`${name.split(' ')[0]} ${losses}`, surge > 0 || warn > 0]); paint(w, h, push);
  });
  const rival = who === 'goody' ? [[122, 78, 52], '#8a4a24'] : [[233, 180, 156], '#4a5a3a'], tint = k => `rgb(${rival[0].map((c, i) => c + ([255, 70, 40][i] - c) * k * .85 | 0)})`;
  function arm(x, y, bx, by, col, sleeve, s, red) {
    const dx = x - bx, dy = y - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; g.lineJoin = 'round'; g.strokeStyle = '#17120f'; g.lineWidth = 6 * s; g.fillStyle = col;
    g.beginPath(); g.moveTo(bx + nx * 40 * s, by + ny * 40 * s); g.quadraticCurveTo(bx + dx * .45 + nx * (54 + red * 12) * s, by + dy * .45 + ny * (54 + red * 12) * s, x + nx * 24 * s, y + ny * 24 * s); g.lineTo(x - nx * 24 * s, y - ny * 24 * s); g.quadraticCurveTo(bx + dx * .4 - nx * 50 * s, by + dy * .4 - ny * 50 * s, bx - nx * 40 * s, by - ny * 40 * s); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = sleeve; g.beginPath(); g.moveTo(bx + nx * 48 * s, by + ny * 48 * s); g.lineTo(bx + dx * .34 + nx * 55 * s, by + dy * .34 + ny * 55 * s); g.lineTo(bx + dx * .34 - nx * 52 * s, by + dy * .34 - ny * 52 * s); g.lineTo(bx - nx * 48 * s, by - ny * 48 * s); g.closePath(); g.fill(); g.stroke();
  }
  function paint(w, h, push) {
    const s = min(w / 900, h / 460) * (h > w ? 1.6 : 1.15), cx = w / 2, base = h * (h > w ? .74 : .86), hot = surge > 0 ? 1 : warn > 0 ? .55 : 0, j = G.reduced ? 0 : shake * 2.2 * s; g.fillStyle = '#2a180e'; g.fillRect(0, 0, w, h); const glow = g.createRadialGradient(cx, base, 20, cx, base, max(w, h) * .7); glow.addColorStop(0, '#8a4a1c'); glow.addColorStop(1, '#1c0f08'); g.fillStyle = glow; g.fillRect(0, 0, w, h);
    for (const [k, d] of [['mack', -1], [who, 1]]) { const f = portrait[k] ||= picture(G, k); if (f.complete && f.naturalWidth) { const q = 230 * s; g.save(); g.translate(cx + d * 250 * s + at * 24 * s, base - 235 * s + sin(t * 31 + d) * j); if (d < 0) g.scale(-1, 1); g.drawImage(f, -q / 2, -q / 2, q, q * 200 / 180); g.restore(); } }
    g.fillStyle = '#6b4022'; g.strokeStyle = '#17120f'; g.lineWidth = 6 * s; g.beginPath(); g.ellipse(cx, base + 26 * s, 300 * s, 52 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#5a341a'; g.fillRect(cx - 297 * s, base + 30 * s, 594 * s, h); g.strokeStyle = '#4a2a14'; g.lineWidth = 3 * s; for (let i = -4; i < 5; i++) { g.beginPath(); g.ellipse(cx, base + 26 * s, Math.abs(i) * 64 * s, 45 * s, 0, 0, 7); g.stroke(); }
    const a = at * 1.18, R = 200 * s, X = cx + sin(a) * R + sin(t * 43) * j, Y = base - cos(a) * R + 10 * s + sin(t * 37) * j; arm(X, Y, cx + 130 * s, base + 12 * s, tint(hot), rival[1], s, hot); arm(X, Y, cx - 130 * s, base + 12 * s, '#e6b089', '#23242a', s, 0);
    g.fillStyle = '#e6b089'; g.strokeStyle = '#17120f'; g.lineWidth = 6 * s; g.save(); g.translate(X, Y); g.rotate(a); g.beginPath(); g.roundRect(-44 * s, -46 * s, 88 * s, 76 * s, 28 * s); g.fill(); g.stroke(); g.fillStyle = tint(hot); for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect((-46 + i * 1.5) * s, (-40 + i * 17) * s, 50 * s, 17 * s, 8 * s); g.fill(); g.lineWidth = 4 * s; g.stroke(); } g.restore();
    const bw = min(260, w * .3), by = h > w ? h - 130 : 64; g.fillStyle = '#17171a'; g.fillRect(cx - bw / 2 - 4, by - 4, bw + 8, 20); g.fillStyle = grip < .25 ? '#ff5a3a' : '#5cff8c'; g.fillRect(cx - bw / 2, by, bw * grip, 12); g.font = `700 16px ${HUB}`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#fff6e0'; g.fillText('YOUR GRIP', cx, by + 20);
    if (warn > 0 || surge > 0) { g.font = `700 ${46 * s}px ${HUB}`; g.lineWidth = 8 * s; g.strokeStyle = '#17120f'; g.fillStyle = '#ff5a3a'; g.strokeText('LET GO', cx, base - 60 * s); g.fillText('LET GO', cx, base - 60 * s); } void push;
  }
  const out = await end; removeEventListener('keyup', up, true); await zzz(20); B.close(); return out;
}
const portrait = {};
function picture(G, who) {
  const i = new Image(), box = document.createElement('div'); box.innerHTML = G.mods.ui?.face?.(who) || ''; const svg = box.firstElementChild; if (!svg) return i;
  svg.setAttribute('width', 364); svg.setAttribute('height', 400); for (const o of svg.querySelectorAll('.m1')) o.setAttribute('display', 'none'); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)); return i;
}

const TRIVIA = [
  ['In 1919 the North End got hit by a giant wave. Of what?', ['Molasses', 'Beer', 'Tourists', 'Chowder'], 'Molasses. Two million gallons. On a warm January day my uncle still won\'t eat gingerbread.'],
  ['The Harvard Bridge is 364.4 smoots long, plus or minus what?', ['One ear', 'One elbow', 'A sandwich', 'Oliver'], 'One ear is correct. Oliver was the smoot.'],
  ['What sits on top of Faneuil Hall?', ['A grasshopper', 'A cod', 'A pilgrim', 'Kevin'], 'The grasshopper. Kevin was up there for one weekend.'],
  ['Who first put copper on the State House dome?', ['Paul Revere', 'Sam Adams', 'Bulfinch\'s nephew', 'The lowest bidder'], 'Paul Revere. He rode, he roofed.'],
  ['In "Make Way for Ducklings", how many ducklings?', ['Eight', 'Six', 'Twelve', 'It depends on traffic'], 'Eight. Jack to Quack. I will not be taking questions.'],
  ['What hangs in the State House and must never be moved?', ['A wooden cod', 'A gold lobster', 'The first parking ticket', 'A senator'], 'The Sacred Cod. It got stolen in 1933 and they stopped making laws until it came back.'],
  ['What is the official dessert of Massachusetts?', ['Boston cream pie', 'Apple pie', 'A regular coffee', 'Guilt'], 'Boston cream pie. Which is a cake. I have written letters.'],
  ['The red seat at Fenway marks what?', ['A 502-foot home run', 'A proposal', 'A lost bet', 'Where the beer is nine dollars'], 'Ted Williams, 1946. It landed on a man\'s hat. He was asleep.'],
  ['America\'s first subway opened here in what year?', ['1897', '1776', '1925', 'Still waiting on it'], '1897. Several of those trains are still in service.'],
  ['What did cows do on Boston Common until 1830?', ['Graze', 'Vote', 'Pay rent', 'Hold office'], 'They grazed. The voting was a rumor.'],
  ['Before it said Citgo, the Kenmore sign said what?', ['Cities Service', 'Sullivan\'s Gas', 'Eat Here', 'Citgone'], 'Cities Service. A dull name for a triangle people cry at.'],
  ['Why is it called the Back Bay?', ['It was a bay', 'A Mr. Back', 'It faces back', 'Sailors were lost'], 'It was water. They filled it with gravel from Needham. That was Needham\'s best work.'],
];
export async function trivia(G, { count = 5, need = 4, drunk = 0, sound = () => {}, test = null } = {}) {
  const B = board(G, 'Trivia night', { cls: 'felt' }), mk = (t, c) => { const e = document.createElement(t); e.className = c; B.el.append(e); return e; }; B.el.style.background = 'radial-gradient(circle at 50% 30%,#3a2a4a,#1a1226 75%)'; const ask = mk('div', 'line'), bar = mk('div', 'clock'), keys = mk('div', 'keys'), ref = mk('div', 'line'); bar.style.cssText = 'width:min(520px,80vw);height:10px;background:#0006;position:relative'; const fill = document.createElement('i'); fill.style.cssText = 'display:block;height:100%;background:#ffd23f;transform-origin:left'; bar.append(fill); ask.style.cssText = 'font-size:clamp(20px,5.4vmin,30px);min-height:2.6em;display:grid;place-items:center'; keys.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;width:min(620px,88vw)'; ref.style.minHeight = '3em';
  let stop = null, right = 0, quit = false, left = 0, limit = 12, live = false; B.quit = () => { quit = true; stop?.(-1); }; loop(B, dt => { if (live) { left -= dt; fill.style.transform = `scaleX(${max(0, left / limit)})`; if (left <= 0) stop?.(-2); } }); const mix = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = floor(random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  B.keys = e => { const n = /^(Digit|Numpad)([1-4])$/.exec(e.code); if (n) { keys.children[n[2] - 1]?.click(); return true; } return false; }; const set = mix(G.mods.story?.save.done.doorsclosing?TRIVIA.filter(q=>!q[1].includes("Kevin")):TRIVIA).slice(0, count); ref.textContent = 'Gerald: "Phones away. Dignity optional. Question one."';
  for (let i = 0; i < count && !quit; i++) {
    const [q, a, note] = set[i], order = mix(a); B.top(`${i + 1} of ${count}`, [`Right ${right}`, right >= need]); ask.textContent = q; limit = left = max(7, 13 - drunk * 4); if (i) ref.textContent = ''; live = true;
    const got = await new Promise(r => { stop = r; keys.replaceChildren(...order.map((t, n) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = 'plain'; b.style.fontSize = '20px'; b.onclick = () => r(n); return b; })); if (test) test({ pick: r, good: order.indexOf(a[0]), q }); }); live = false; stop = null; if (quit) break;
    const ok = order[got] === a[0]; if (ok) right++; sound(ok ? 'coin' : 'deny'); [...keys.children].forEach((b, n) => { b.disabled = true; if (order[n] === a[0]) { b.style.background = '#5cff8c'; b.style.opacity = 1; } else if (n === got) { b.style.background = '#ff7a5a'; b.style.opacity = 1; } }); ref.textContent = `Gerald: "${got === -2 ? 'Time. ' : ''}${note}"`; await zzz(test ? 900 : 3300);
  }
  const win = !quit && right >= need; if (!quit) { keys.replaceChildren(); ask.textContent = ''; sound(win ? 'pass' : 'fail'); await B.yell(`${right} OF ${count}`, 1500, win ? '#5cff8c' : '#ff7a5a'); } B.close(); return { win, right, quit };
}

export async function yard(G, { record = 11.4, sound = () => {}, test = null } = {}) {
  const B = board(G, 'The yard of ale'), S = sheet(B), g = S.g, hold = new Set(); let done = null, tip = 0, ale = 1, wet = 0, clock = 0, over = false, t = 0, wait = 1, glug = 0, flow = 0; const end = new Promise(r => { done = r; }), drops = []; B.quit = () => done({ quit: true, win: false });
  S.c.onpointerdown = e => hold.add(e.pointerId); S.c.onpointerup = S.c.onpointercancel = e => hold.delete(e.pointerId); B.keys = e => { if (e.code === 'Space' || e.code === 'Enter') { hold.add('k'); return true; } return false; }; const up = e => { if (e.code === 'Space' || e.code === 'Enter') hold.delete('k'); }; addEventListener('keyup', up, true);
  B.tip(touchy() ? 'Hold to tip it. Ease off before it goes red' : 'Hold Space to tip it. Ease off before it goes red'); B.yell('BOTTOMS UP', 900);
  async function finish(win, word) { if (over) return; over = true; sound(win ? 'pass' : 'splash'); if (win) sound('burp'); await B.yell(word, 1500, win ? '#5cff8c' : '#ff7a5a'); done({ win, time: clock, wet, record: win && clock < record }); }
  loop(B, dt => {
    S.fit(); t += dt; const w = S.w, h = S.h; if (test) test({ flow, hold, ale, tip, over });
    if (!over && (wait -= dt) <= 0) {
      clock += dt; tip = max(0, min(1, tip + (hold.size ? .52 : -.8) * dt)); const need = .2 + (1 - ale) * .52, open = max(0, tip - need); flow = open * 3.4 * (ale < .36 && ale > .05 ? 1.9 : 1); const gulp = min(flow, 1); ale = max(0, ale - (gulp * .135 + max(0, flow - 1) * .1) * dt); if (flow > 1) { wet += (flow - 1) * dt * .75; if (random() < .7) drops.push([random() - .5, 0, random()]); } if (flow > .2 && (glug -= dt) < 0) { glug = .34; sound('tick', { vol: .5, rate: .5 }); }
      if (ale <= .015) finish(true, clock < record ? 'NEW RECORD' : 'DOWN IT WENT'); else if (wet >= 1) finish(false, 'YOU ARE WEARING IT');
    }
    B.top(clock.toFixed(1) + ' s', [`Shirt ${min(100, wet * 100) | 0}%`, wet > .6]); paint(w, h);
  });
  function paint(w, h) {
    const s = min(w / 800, h / 420) * (h > w ? 1.55 : 1), cx = w * (h > w ? .42 : .44), my = h * .6; g.fillStyle = '#143528'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#173c2e' : '#1a4434'; g.fillRect(i * w / 9, 0, w / 9 + 1, h); }
    const f = portrait.mack ||= picture(G, 'mack'), q = 290 * s; if (f.complete && f.naturalWidth) { g.save(); g.translate(cx - 60 * s, my + 32 * s); g.rotate(-.12 - tip * .3); g.drawImage(f, -q / 2, -q / 2, q, q * 200 / 180); g.restore(); } if (wet > 0) { g.fillStyle = `rgba(214,150,50,${min(.75, wet)})`; g.beginPath(); g.ellipse(cx - 60 * s, my + 175 * s, 105 * s * min(1, .4 + wet), 46 * s, 0, 0, 7); g.fill(); }
    g.save(); g.translate(cx - 42 * s, my + 64 * s); g.rotate(-.18 - tip * .95); const len = 430 * s, edge = x => x > len * .86 ? 46 * s * Math.sqrt(max(0, 1 - ((x - len * .93) / (len * .075)) ** 2)) : x < len * .2 ? (34 - x / (len * .2) * 18) * s : (16 + (x - len * .2) / (len * .66) * 3) * s, tube = (a, b) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const x = a + (b - a) * i / 40; g[i ? 'lineTo' : 'moveTo'](x, -edge(x)); } for (let i = 40; i >= 0; i--) { const x = a + (b - a) * i / 40; g.lineTo(x, edge(x)); } g.closePath(); };
    tube(0, len); g.fillStyle = '#dff2f230'; g.fill(); if (ale > .01) { tube(len * (1 - ale) * .96 + 2, len); g.fillStyle = '#d18a2a'; g.fill(); if (flow > .05) { g.fillStyle = '#e8a53a'; g.fillRect(0, 4 * s, len * (1 - ale) * .97, min(18, 5 + flow * 9) * s); } } tube(0, len); g.strokeStyle = '#f4fbfb'; g.lineWidth = 5 * s; g.stroke(); g.restore();
    for (let i = drops.length; i--;) { const d = drops[i]; d[1] += .035; if (d[1] > 1) drops.splice(i, 1); else { g.fillStyle = '#e8a53a'; g.beginPath(); g.arc(cx + d[0] * 150 * s, my + 40 * s + d[1] * d[1] * 210 * s, (3 + d[2] * 5) * s, 0, 7); g.fill(); } }
    const bx = w - (h > w ? 54 : 150), bh = h * .52, by = h * .24; g.fillStyle = '#17171a'; g.fillRect(bx - 4, by - 4, 36, bh + 8); g.fillStyle = '#b3261c'; g.fillRect(bx, by, 28, bh * .42); g.fillStyle = '#5cff8c'; g.fillRect(bx, by + bh * .42, 28, bh * .4); g.fillStyle = '#55606a'; g.fillRect(bx, by + bh * .82, 28, bh * .18); const y = by + bh * (1 - min(1, flow / 1.72)); g.fillStyle = '#fff6e0'; g.fillRect(bx - 12, y - 4, 52, 8); g.font = `700 16px ${HUB}`; g.textAlign = 'center'; g.fillText('GULP', bx + 14, by + bh + 26); if (ale < .42 && ale > .2 && !over) { g.font = `700 ${30 * s}px ${HUB}`; g.fillStyle = '#ffd23f'; g.fillText('HERE COMES THE BULB', w / 2, h * .22); }
  }
  const out = await end; removeEventListener('keyup', up, true); await zzz(20); B.close(); return out;
}
