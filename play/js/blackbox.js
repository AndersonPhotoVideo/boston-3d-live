(() => {
  const NOW = 'masshole.box', OLD = 'masshole.box.crashes', SHOW = 'masshole.box.show', BEAT = 'masshole.box.beat', born = Date.now(), clock = () => +((Date.now() - born) / 1000).toFixed(1), mb = n => Math.round(n / 1048576);
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const mem = { buf: 0, tex: 0, rb: 0, top: 0, topAt: '' }, box = { at: new Date().toISOString().slice(0, 19), closed: false, hidden: false, rows: [], far: [], notes: [], errors: [] };
  const before = read(NOW, null), crashes = read(OLD, []), fell = !!before && !before.closed && !before.hidden && before.rows?.length > 2;
  if (fell) { before.beat = read(BEAT, null); crashes.unshift(before); crashes.length = Math.min(crashes.length, 3); keep(OLD, crashes); }

  const P = window.WebGL2RenderingContext?.prototype, size = new WeakMap(), bound = new WeakMap(), small = new WeakSet(), did = { link: 0, tex: 0, buf: 0, script: 0, mb: 0, build: 0, read: 0, send: 0, draws: 0, hole: 0, task: 0, sound: 0 };
  const names = new WeakMap(), shown = new WeakSet(), firsts = [], ACTS = ['jump', 'street tiles', 'buildings', 'landmarks', 'outlines', 'helpers', 'downloads', 'sound'], SLOT = Object.fromEntries(ACTS.map((k, i) => [k, i])), actAt = new Float64Array(ACTS.length).fill(-1e9), at = { brush: 0, task: 0 }, freezes = new Map();
  let sent = 0, program = null, fresh = false, prior = null, novel = false, turn = 0, holeAt = '', asked = '', task = '', taskName = '';
  const doing = (name, on) => { const i = SLOT[name]; if (i === undefined) return; actAt[i] = on ? Infinity : performance.now(); if (on) start('a ' + name); };
  const shut = t => { if (task && t - at.task > did.task) { did.task = t - at.task; taskName = task; } task = ''; };
  const start = name => { const t = performance.now(); shut(t); at.task = t; task = name; };
  const gapTo = t => { if (did.draws && t - at.brush > did.hole) { did.hole = t - at.brush; holeAt = (novel ? 'right after ' : 'near ') + (names.get(prior) || 'an unnamed shader') + (novel ? ', drawn for the first time' : ''); } };
  if (P) {
    const cur = g => { let m = bound.get(g); if (!m) bound.set(g, m = { el: new Map() }); return m; };
    const set = (o, n, k) => { if (!o) return; mem[k] += n - (size.get(o) || 0); size.set(o, n); const t = mem.buf + mem.tex + mem.rb; if (t > mem.top) { mem.top = t; mem.topAt = clock(); } };
    const wide = f => ({ 6407: 3, 34842: 8, 34836: 16, 33321: 1, 33323: 2, 33325: 2, 33189: 2, 36013: 8, 6403: 1, 33328: 8 })[f] || 4;
    const ASTC = [16, 20, 25, 30, 36, 40, 48, 64, 50, 60, 80, 100, 120, 144], packed = f => f >= 37808 && f <= 37853 ? 16 / ASTC[(f - 37808) % 32] : [33776, 33777, 35916, 35917, 36492, 36493, 37492, 37493, 37494, 37495, 37496, 37497, 33778, 33779, 35918, 35919].includes(f) ? [33776, 33777, 35916, 35917, 37492, 37493, 37494, 37495].includes(f) ? .5 : 1 : 0;
    const wrap = (n, f) => { const o = P[n]; if (o) P[n] = function (...a) { const r = o.apply(this, a); try { f(cur(this), a); } catch {} return r; }; };
    const tex = (m, t) => m['t' + (m.u || 33984) + (t >= 34069 && t <= 34074 ? 34067 : t)];
    const vao = P.bindVertexArray, active = P.activeTexture, bind = P.bindTexture;
    let context, state;
    function current(gl) {
      if (context !== gl) { context = gl; state = cur(gl); }
      return state;
    }
    P.bindVertexArray = function (v) { vao.call(this, v); current(this).vao = v; };
    P.activeTexture = function (u) { active.call(this, u); current(this).u = u; };
    P.bindTexture = function (t, x) { bind.call(this, t, x); const m = current(this); m['t' + (m.u || 33984) + t] = x; };
    wrap('bindBuffer', (m, [t, b]) => { if (t === 34963) m.el.set(m.vao || null, b); else m['b' + t] = b; });
    wrap('bufferData', (m, [t, d]) => set(t === 34963 ? m.el.get(m.vao || null) : m['b' + t], typeof d === 'number' ? d : d?.byteLength || 0, 'buf'));
    wrap('deleteBuffer', (m, [b]) => set(b, 0, 'buf'));
    wrap('deleteVertexArray', (m, [v]) => { m.el.delete(v); });
    wrap('texStorage2D', (m, [t, l, f, w, h]) => set(tex(m, t), w * h * (packed(f) || wide(f)) * (l > 1 ? 1.333 : 1) * (t === 34067 ? 6 : 1), 'tex'));
    wrap('texStorage3D', (m, [t, l, f, w, h, d]) => set(tex(m, t), w * h * d * wide(f) * (l > 1 ? 1.333 : 1), 'tex'));
    wrap('texImage2D', (m, a) => { if (a[1]) return; const [w, h] = a.length > 6 ? [a[3], a[4]] : [a[5].width, a[5].height]; small.add(tex(m, a[0])); set(tex(m, a[0]), w * h * wide(a[2]) * (a[0] >= 34069 && a[0] <= 34074 ? 6 : 1), 'tex'); });
    wrap('compressedTexImage2D', (m, [t, l, f, w, h]) => { const x = tex(m, t), n = w * h * packed(f); set(x, l || t > 34069 ? (size.get(x) || 0) + n : n, 'tex'); });
    wrap('generateMipmap', (m, [t]) => { const x = tex(m, t); if (small.delete(x)) set(x, (size.get(x) || 0) * 1.333, 'tex'); });
    wrap('deleteTexture', (m, [x]) => set(x, 0, 'tex'));
    const timed = (k, calls) => { for (const n of calls) { const o = P[n]; if (o) P[n] = function (...a) { const t = performance.now(); try { return o.apply(this, a); } finally { const ms = performance.now() - t; did[k] += ms; if (ms > 100 && k === 'build') asked = names.get(a[0]) || 'no name'; } }; } };
    timed('build', ['compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getAttribLocation']);
    timed('read', ['readPixels', 'getBufferSubData', 'clientWaitSync', 'getSyncParameter', 'getError', 'finish', 'flush', 'getParameter', 'checkFramebufferStatus']);
    timed('send', ['bufferData', 'texStorage2D', 'texImage2D', 'texSubImage2D', 'compressedTexImage2D', 'compressedTexSubImage2D', 'generateMipmap']);
    wrap('linkProgram', () => { did.link++; }); for (const n of ['texImage2D', 'texSubImage2D', 'compressedTexImage2D', 'compressedTexSubImage2D']) wrap(n, (m, a) => { const p = a.at(-1); did.tex++; sent += p?.byteLength ?? (p?.width * p?.height * 4 || 0); }); wrap('bufferData', (m, [, d]) => { did.buf++; sent += d?.byteLength || 0; });
    const source = P.shaderSource, attach = P.attachShader, use = P.useProgram;
    P.shaderSource = function (s, text) { const top = text.slice(0, 3000), m = /#define SHADER_NAME (\S+)/.exec(top) || /#define SHADER_TYPE (\S+)/.exec(top); if (m) names.set(s, m[1].split('').join('')); source.call(this, s, text); };
    P.attachShader = function (p, s) { if (names.has(s)) names.set(p, names.get(s)); attach.call(this, p, s); };
    P.useProgram = function (p) { use.call(this, p); program = p; fresh = !!p && !shown.has(p); };
    const stroke = () => { if (turn++ & 7 && !fresh && !novel) return; const t = performance.now(); gapTo(t); did.draws++; at.brush = t; prior = program; novel = fresh; if (fresh) { fresh = false; shown.add(program); firsts.push([t, names.get(program) || 'an unnamed shader']); if (firsts.length > 40) firsts.shift(); } };
    const one = P.drawArrays, few = P.drawElements, many = P.drawArraysInstanced, lots = P.drawElementsInstanced;
    P.drawArrays = function (a, b, c) { stroke(); one.call(this, a, b, c); };
    P.drawElements = function (a, b, c, d) { stroke(); few.call(this, a, b, c, d); };
    P.drawArraysInstanced = function (a, b, c, d) { stroke(); many.call(this, a, b, c, d); };
    P.drawElementsInstanced = function (a, b, c, d, e) { stroke(); lots.call(this, a, b, c, d, e); };
    wrap('bindRenderbuffer', (m, [, r]) => { m.rb = r; });
    wrap('renderbufferStorage', (m, [, f, w, h]) => set(m.rb, w * h * wide(f), 'rb'));
    wrap('renderbufferStorageMultisample', (m, [, s, f, w, h]) => set(m.rb, w * h * wide(f) * Math.max(1, s), 'rb'));
    wrap('deleteRenderbuffer', (m, [r]) => set(r, 0, 'rb'));
  }

  let frames = 0, worst = 0, last = 0, wrote = 0, soon = 0, line = null, sweeps = 0, cleaned = 0, cleanedAt = -1e9, step = '', pulse = performance.now(), stall = 0, beaten = 0, frozen = null;
  const kept = []; let watch = null, serial = 0;
  try { watch = new FinalizationRegistry(id => { const i = kept.findIndex(k => k[1] === id); if (i >= 0) mark('swept ' + kept.splice(i, 1)[0][0]); }); } catch {}
  const hold = (name, o) => { if (!watch) return; kept.push([name, ++serial]); watch.register(o, serial); };
  const aged = [], dust = window.FinalizationRegistry && new FinalizationRegistry(() => { const t = performance.now(); if (t - cleanedAt < 400) return; cleanedAt = t; sweeps++; cleaned++; if (frozen && t - stuckAt < 1500) frozen[1] = swept(frozen[1]); });
  const swept = text => { if (!text.includes(LOST)) return text + '  full clean-up'; const ms = +text.match(/\d+/)[0]; add(LOST, -1, -ms); add(SWEPT, 1, ms); return text.replace(LOST, SWEPT); };
  const age = () => { if (!dust) return; const o = { at: 0 }; dust.register(o, 0); aged.push(o); if (aged.length > 12) aged.shift(); };
  const sheets = [], create = document.createElement;
  document.createElement = function (name, o) { const e = create.call(this, name, o); if (e instanceof HTMLCanvasElement) sheets.push(new WeakRef(e)); return e; };
  const canvases = () => { let n = 0, k = 0; for (const r of sheets) { const c = r.deref(); if (c) { sheets[k++] = r; n += c.width * c.height * 4; } } sheets.length = k; return mb(n); };
  const later = window.setTimeout, Crew = window.Worker, load = window.fetch;
  window.setTimeout = function (f, ms, ...a) { return later.call(window, typeof f === 'function' ? function (...b) { start('a timer'); return f.apply(this, b); } : f, ms, ...a); };
  if (Crew) window.Worker = class Worker extends Crew { constructor(u, o) { super(u, o); const name = 'a message from ' + String(u).split('?')[0].split('/').slice(-2).join('/'); this.addEventListener('message', () => { start(name); doing('helpers'); }); } };
  for (const n of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(n, () => start('a tap or key'), { capture: true, passive: true });
  const landed = () => { start('a download'); doing('downloads'); }, follow = r => { r?.then?.(landed, landed); return r; };
  if (load) window.fetch = function (...a) { return follow(load.apply(window, a)); };
  for (const n of ['arrayBuffer', 'json', 'text', 'blob']) { const o = window.Response?.prototype[n]; if (o) Response.prototype[n] = function () { doing('downloads'); return follow(o.call(this)); }; }
  const noises = new Map(); let noise = '';
  const noisy = (name, was, t) => { const ms = performance.now() - t, sum = noises.get(name) || [0, 0, 0]; doing('sound'); if (ms > did.sound) noise = was ? name + ', it was ' + was : name; did.sound += ms; sum[0]++; sum[1] += ms; sum[2] = Math.max(sum[2], ms); noises.set(name, sum); box.noise = [...noises].map(([k, v]) => `${k} ${v[0]} (${Math.round(v[1])} ms, longest ${Math.round(v[2])})`).join(' | '); };
  const listen = (o, calls, was = () => '') => { for (const [n, name] of calls) { const f = o?.[n]; if (f) o[n] = function (...a) { const t = performance.now(), before = was(this); try { return f.apply(this, a); } finally { noisy(name, before, t); } }; } };
  listen(window.BaseAudioContext?.prototype, [['decodeAudioData', 'unpack a sound']]);
  listen(window.AudioContext?.prototype, [['resume', 'sound on'], ['suspend', 'sound off'], ['close', 'close the sound']], c => c.state);
  listen(window.HTMLMediaElement?.prototype, [['play', 'radio play'], ['pause', 'radio pause'], ['load', 'radio load']]);
  for (const [k, name] of [['muted', 'radio mute'], ['src', 'radio station']]) { const P = window.HTMLMediaElement?.prototype, d = P && Object.getOwnPropertyDescriptor(P, k); if (d?.set) Object.defineProperty(P, k, { ...d, set(v) { const t = performance.now(); d.set.call(this, v); noisy(name, '', t); } }); }
  listen(window.SpeechSynthesis?.prototype, [['speak', 'robot voice'], ['cancel', 'robot voice stop']]);
  const Ear = window.AudioContext; if (Ear) window.AudioContext = class AudioContext extends Ear { constructor(...a) { const t = performance.now(); super(...a); noisy('new sound', '', t); } };
  const beat = () => { const t = performance.now(); shut(t); stall = Math.max(stall, t - pulse); pulse = t; if (t - beaten > 450 && !document.hidden) { beaten = t; keep(BEAT, [clock(), step, mb(mem.buf + mem.tex + mem.rb), cleaned, mb(sent)]); } };
  setInterval(beat, 100);
  const save = () => { wrote = performance.now(); soon = 0; keep(NOW, box); };
  const mark = text => { if (!/^(holding|letting frames|easing|froze)/.test(text)) step = text; box.notes.push([clock(), String(text).slice(0, 240), mb(mem.buf + mem.tex + mem.rb)]); if (box.notes.length > 60) box.notes.shift(); if (performance.now() - wrote > 250) save(); else soon ||= setTimeout(save, 260); };
  const wrong = text => { text = String(text).slice(0, 240); const l = box.errors.at(-1); if (l?.[1] === text) l[2]++; else box.errors.push([clock(), text, 1]); if (box.errors.length > 14) box.errors.shift(); mark('error'); };
  addEventListener('error', e => wrong(e.message ? `${e.message} ${(e.filename || '').split('/').pop()}:${e.lineno}` : `could not load ${(e.target?.src || e.target?.href || '').split('/').pop()}`), true);
  addEventListener('unhandledrejection', e => wrong('promise ' + (e.reason?.message || e.reason)));
  const loud = console.error; console.error = (...a) => { wrong(a.map(x => x?.message || String(x)).join(' ')); loud.apply(console, a); };
  addEventListener('webglcontextlost', () => mark('GRAPHICS LOST'), true);
  addEventListener('pagehide', () => { box.closed = true; save(); });
  addEventListener('pageshow', e => { if (e.persisted) { box.closed = false; mark('came back'); } });
  document.addEventListener('visibilitychange', () => { box.hidden = document.hidden; mark(document.hidden ? 'hidden' : 'on screen'); save(); });
  const tick = t => { requestAnimationFrame(tick); if (last) worst = Math.max(worst, t - last); last = t; if (!drawn) frames++; };
  const LOST = 'NOT EXPLAINED, the page was stuck and no code of ours was seen', SWEPT = 'a full memory clean-up by the browser', HELD = 'the phone, not the game, held the picture back';
  const why = (gap, page) => {
    const half = gap / 2;
    if (did.build > half) return did.link ? 'a new shader' : `waiting for a shader asked for earlier (${asked})`;
    if (did.read > half) return 'waiting to read back from the graphics chip';
    if (did.send > half) return 'sending pictures or shapes to the graphics chip';
    if (did.sound > half) return `waiting for the phone's sound (${noise})`;
    if (did.hole > half) return 'stopped while drawing, ' + holeAt;
    if (did.script > half) return "the game's own work";
    if (did.task > half) return 'work between frames that began with ' + taskName;
    if (page > half) return LOST;
    const near = firsts.filter(f => f[0] > drawn - 1000).map(f => f[1]);
    return near.length ? `the phone held the picture back, right after the first drawing of ${near.slice(-2).join(' and ')}${near.length > 2 ? ` and ${near.length - 2} more` : ''}` : HELD;
  };
  const add = (reason, n, ms) => {
    const kind = reason.split(/ \(|, (?:right|near|the page|held)| that began/)[0], sum = freezes.get(kind) || [0, 0];
    sum[0] += n; sum[1] += ms; freezes.set(kind, sum);
    box.froze = [...freezes].filter(f => f[1][0]).sort((a, b) => b[1][1] - a[1][1]).map(f => `${f[0]} ${f[1][0]} (${(f[1][1] / 1000).toFixed(1)} s)`).join(' | ');
  };
  const froze = (gap, all) => {
    const t = performance.now(), r = Math.round; shut(t);
    const page = Math.max(stall, t - pulse), grew = mb(all - did.mb), reason = why(gap, page), total = Math.min(gap, did.script + (did.task > 120 ? Math.min(did.task, page) : 0)), chip = Math.min(total, Math.max(did.build + did.read + did.send, did.hole > 100 && did.sound < did.hole / 2 ? did.hole : 0));
    add(reason, 1, gap);
    const now = ACTS.filter((_, i) => actAt[i] > drawn - 60), old = ACTS.filter((_, i) => actAt[i] <= drawn - 60 && actAt[i] > drawn - 1500);
    return [`froze ${r(gap)} ms`, `page stuck ${r(page)}`, `game ${r(did.script)}`, '= ' + reason, `ours ${r(total - chip)} graphics ${r(chip)} ${page > gap / 2 && reason === LOST ? 'unseen' : 'phone'} ${r(gap - total)}`, now.length && 'during ' + now.join(', '), old.length && 'just after ' + old.join(', '), did.link && `shaders ${did.link}`, did.tex && `pictures ${did.tex}`, did.buf && `meshes ${did.buf}`, grew && `${grew > 0 ? '+' : ''}${grew} MB`, step].filter(Boolean).join('  ');
  };
  let drawn = 0; let stuck = '', stuckAt = -1e9; const drew = t => {
    const gap = drawn ? t - drawn : 0, all = mem.buf + mem.tex + mem.rb; if (gap && !document.hidden) worst = Math.max(worst, gap);
    if (gap > 300 && !document.hidden) { stuck = froze(gap, all); stuckAt = t; mark(stuck); frozen = box.notes.at(-1); if (t - cleanedAt < gap + 200) frozen[1] = swept(frozen[1]); }
    drawn = t; frames++; did.link = did.tex = did.buf = did.script = did.build = did.read = did.send = did.draws = did.hole = did.task = did.sound = stall = turn = 0; did.mb = all;
  }, spent = ms => { did.script = ms; gapTo(performance.now()); };
  requestAnimationFrame(tick);

  const look = () => {
    const b = window.boston, G = b?.game, st = G?.mods?.story?.current, r = (G?.renderer || b?.renderer)?.info, me = G?.me;
    return [clock(), frames, Math.round(worst), mb(mem.buf), mb(mem.tex), mb(mem.rb), r?.memory.geometries ?? 0, r?.memory.textures ?? 0, r?.programs?.length ?? 0, me ? `${me.k} ${Math.round(me.x)},${Math.round(me.z)}` : 'starting', me?.car ? Math.round(Math.abs(me.speed) * 2.237) + 'mph' : me?.inside ? 'inside' : 'foot', st ? st.id + ':' + st.stage : '', sweeps, b?.tod ? b.tod.hour.toFixed(1) + (b.tod.night > .04 ? ' dark' : '') : '', canvases(), ...(b?.gov?.brief || Array(7).fill('')), mb(sent)];
  };
  setInterval(() => {
    if (document.hidden) return; age(); const row = look(); frames = 0; worst = 0; sweeps = 0; sent = 0; box.rows.push(row); if (box.rows.length > 150) { const old = box.rows.shift(); if (old[0] - (box.far.at(-1)?.[0] ?? -30) >= 30) box.far.push(old); if (box.far.length > 60) box.far.shift(); } if (box.rows.length % 2 === 0) save();
    if (line) line.textContent = `${row[1]} fps  worst ${row[2]} ms  size ${row[15] ?? '?'}  ${row[16] ?? ''}  eased ${row[17] ?? 0}  work ${row[18] ?? '?'}/${row[19] ?? '?'} ms  ${row[20] ?? '?'} draws ${row[21] ?? '?'}k  graphics ${row[3] + row[4] + row[5]} MB  top ${mb(mem.top)}  ${row[9]}  errors ${box.errors.reduce((n, e) => n + e[2], 0)}  crashes ${crashes.length}${performance.now() - stuckAt < 20000 ? '\n' + stuck : ''}`;
  }, 1000);

  const page = (b, title) => {
    const n = b.rows.length, rows = [...b.far || [], ...b.rows.filter((_, i) => i >= n - 40 || (n - i) % 10 === 0)];
    return [title, ...(b.beat ? [`LAST BEAT ${b.beat[0]} s | graphics ${b.beat[2]} | full clean-ups ${b.beat[3]} | sent ${b.beat[4]} MB since the last row | ${b.beat[1]}`] : []), `started ${b.at}  ran ${b.rows.at(-1)?.[0] ?? 0} s  build ${b.build || '?'}  most graphics ${b.top || '?'}`, `FREEZES over 0.3 s  ${b.froze || 'none'}`, `SOUND CALLS  ${b.noise || 'none'}`, 'LAST THINGS (s, what, graphics MB)', ...b.notes.slice(-34).map(x => x.join(' | ')), 'ERRORS', ...(b.errors.length ? b.errors.map(e => `${e[0]} | ${e[1]}${e[2] > 1 ? ' x' + e[2] : ''}`) : ['none']), 's|fps|worst ms|mesh MB|texture MB|screen MB|meshes|textures|shaders|where|how|mission|full clean-ups|game clock|canvas MB|picture size|pace|easing 0-5|script ms|frame ms|draws|k triangles|sent MB', ...rows.map(r => r.join('|'))].join('\n');
  };
  const report = () => [`MASSHOLE PHONE REPORT  ${new Date().toISOString().slice(0, 19)}`, navigator.userAgent, `screen ${screen.width}x${screen.height} @${devicePixelRatio}  window ${innerWidth}x${innerHeight}  home screen ${!!navigator.standalone}  cores ${navigator.hardwareConcurrency || '?'}  crashes kept ${crashes.length}`, ...crashes.slice(0, 2).map((c, i) => page(c, i ? '=== CRASH BEFORE THAT' : '=== LAST CRASH')), ...(crashes.length ? ['=== RIGHT NOW', `FREEZES over 0.3 s  ${box.froze || 'none'}`, ...box.notes.filter(n => n[1].startsWith('froze')).slice(-10).map(n => n.join(' | '))] : [page(box, '=== RIGHT NOW')])].join('\n');
  const copy = async () => {
    const text = report(); try { await navigator.clipboard.writeText(text); return true; } catch {}
    const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.append(t); t.select(); t.setSelectionRange(0, text.length); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
  };
  const show = on => {
    try { on ? localStorage.setItem(SHOW, '1') : localStorage.removeItem(SHOW); } catch {}
    if (!on) { line?.remove(); line = null; return; } if (line) return;
    line = document.createElement('div'); line.id = 'blackbox'; line.style.cssText = 'position:fixed;z-index:70;left:50%;bottom:calc(2px + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:96vw;padding:2px 8px;border-radius:7px;background:#000a;color:#d8ffd8;font:600 10px/1.4 ui-monospace,Menlo,monospace;white-space:pre;overflow:hidden;pointer-events:none'; line.textContent = 'recording'; document.body.append(line);
  };
  const offer = () => { if (document.getElementById('blackbox-offer')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'blackbox-offer'; b.textContent = 'It crashed. Copy the report';
    b.style.cssText = 'position:fixed;z-index:71;left:50%;top:max(30%,116px);transform:translateX(-50%);min-height:44px;padding:8px 18px;border:2px solid #17120f;border-radius:12px;background:#ffd23c;color:#17120f;font:700 15px/1.2 system-ui,sans-serif;touch-action:manipulation';
    const go = setTimeout(() => b.remove(), 20000); b.onclick = async () => { clearTimeout(go); b.textContent = await copy() ? 'Copied. Paste it to Claude' : 'Could not copy. Try Settings'; setTimeout(() => b.remove(), 2600); }; document.body.append(b);
  };
  const home = new URL('./', location.href);
  window.caches?.open('boston-city:' + home.pathname).then(c => c.match(home.href + '__saved__/now')).then(r => r?.json()).then(j => { box.build = j?.version || 'not saved on this phone yet'; }).catch(() => {});
  setInterval(() => { box.top = `${mb(mem.top)} MB at ${mem.topAt} s`; }, 1000);
  window.blackbox = { mark, hold, drew, spent, doing, set step(v) { step = v; }, copy, report, show, offer, fell, get shown() { return !!line; }, get crashes() { return crashes.length; }, forget() { crashes.length = 0; keep(OLD, crashes); }, mem };
  const ready = () => { if (new URLSearchParams(location.search).get('log') === '1' || localStorage.getItem(SHOW)) show(true); }; document.body ? ready() : addEventListener('DOMContentLoaded', ready);
})();
