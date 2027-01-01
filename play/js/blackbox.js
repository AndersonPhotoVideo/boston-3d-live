(() => {
  const NOW = 'masshole.box', OLD = 'masshole.box.crashes', SHOW = 'masshole.box.show', BEAT = 'masshole.box.beat', born = Date.now(), clock = () => +((Date.now() - born) / 1000).toFixed(1), mb = n => Math.round(n / 1048576);
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const mem = { buf: 0, tex: 0, rb: 0, top: 0, topAt: '' }, box = { at: new Date().toISOString().slice(0, 19), closed: false, hidden: false, rows: [], notes: [], errors: [] };
  const before = read(NOW, null), crashes = read(OLD, []), fell = !!before && !before.closed && !before.hidden && before.rows?.length > 2;
  if (fell) { before.beat = read(BEAT, null); crashes.unshift(before); crashes.length = Math.min(crashes.length, 3); keep(OLD, crashes); }

  const P = window.WebGL2RenderingContext?.prototype, size = new WeakMap(), bound = new WeakMap(), small = new WeakSet(), did = { link: 0, tex: 0, buf: 0, script: 0, mb: 0 };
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
    wrap('linkProgram', () => { did.link++; }); for (const n of ['texImage2D', 'texSubImage2D', 'compressedTexImage2D', 'compressedTexSubImage2D']) wrap(n, () => { did.tex++; }); wrap('bufferData', () => { did.buf++; });
    wrap('bindRenderbuffer', (m, [, r]) => { m.rb = r; });
    wrap('renderbufferStorage', (m, [, f, w, h]) => set(m.rb, w * h * wide(f), 'rb'));
    wrap('renderbufferStorageMultisample', (m, [, s, f, w, h]) => set(m.rb, w * h * wide(f) * Math.max(1, s), 'rb'));
    wrap('deleteRenderbuffer', (m, [r]) => set(r, 0, 'rb'));
  }

  let frames = 0, worst = 0, last = 0, wrote = 0, soon = 0, line = null, sweeps = 0, hot = 0, step = '';
  const kept = []; let watch = null, serial = 0;
  try { watch = new FinalizationRegistry(id => { const i = kept.findIndex(k => k[1] === id); if (i >= 0) mark('swept ' + kept.splice(i, 1)[0][0]); }); } catch {}
  const hold = (name, o) => { if (!watch) return; kept.push([name, ++serial]); watch.register(o, serial); };
  const stay = () => kept.map(k => k[0].slice(0, 4)).join('+');
  try { const dust = new FinalizationRegistry(() => { sweeps++; dust.register({ dust: 1 }, 0); }); dust.register({ dust: 1 }, 0); } catch {}
  const beat = () => { if (performance.now() < hot) keep(BEAT, [clock(), step, mb(mem.buf + mem.tex + mem.rb), sweeps, stay()]); };
  setInterval(beat, 100);
  const save = () => { wrote = performance.now(); soon = 0; keep(NOW, box); };
  const mark = text => { if (/^(getting|letting)/.test(text)) hot = performance.now() + 9000; step = text; box.notes.push([clock(), String(text).slice(0, 150), mb(mem.buf + mem.tex + mem.rb)]); if (box.notes.length > 60) box.notes.shift(); if (performance.now() - wrote > 250) save(); else soon ||= setTimeout(save, 260); };
  const wrong = text => { text = String(text).slice(0, 240); const l = box.errors.at(-1); if (l?.[1] === text) l[2]++; else box.errors.push([clock(), text, 1]); if (box.errors.length > 14) box.errors.shift(); mark('error'); };
  addEventListener('error', e => wrong(e.message ? `${e.message} ${(e.filename || '').split('/').pop()}:${e.lineno}` : `could not load ${(e.target?.src || e.target?.href || '').split('/').pop()}`), true);
  addEventListener('unhandledrejection', e => wrong('promise ' + (e.reason?.message || e.reason)));
  const loud = console.error; console.error = (...a) => { wrong(a.map(x => x?.message || String(x)).join(' ')); loud.apply(console, a); };
  addEventListener('webglcontextlost', () => mark('GRAPHICS LOST'), true);
  addEventListener('pagehide', () => { box.closed = true; save(); });
  addEventListener('pageshow', e => { if (e.persisted) { box.closed = false; mark('came back'); } });
  document.addEventListener('visibilitychange', () => { box.hidden = document.hidden; mark(document.hidden ? 'hidden' : 'on screen'); save(); });
  const tick = t => { requestAnimationFrame(tick); if (last) worst = Math.max(worst, t - last); last = t; if (!drawn) frames++; };
  let drawn = 0; let stuck = '', stuckAt = -1e9; const drew = t => {
    const gap = drawn ? t - drawn : 0, all = mem.buf + mem.tex + mem.rb; if (gap && !document.hidden) worst = Math.max(worst, gap);
    if (gap > 300 && !document.hidden) { stuck = `froze ${Math.round(gap)} ms  game ${Math.round(did.script)} ms  new shaders ${did.link}  pictures ${did.tex}  meshes ${did.buf}  ${mb(all - did.mb) >= 0 ? '+' : ''}${mb(all - did.mb)} MB  ${step}`; stuckAt = t; const was = step; mark(stuck); step = was; }
    drawn = t; frames++; did.link = did.tex = did.buf = did.script = 0; did.mb = all;
  }, spent = ms => { did.script = ms; };
  requestAnimationFrame(tick);

  const look = () => {
    const b = window.boston, G = b?.game, st = G?.mods?.story?.current, r = (G?.renderer || b?.renderer)?.info, me = G?.me;
    return [clock(), frames, Math.round(worst), mb(mem.buf), mb(mem.tex), mb(mem.rb), r?.memory.geometries ?? 0, r?.memory.textures ?? 0, r?.programs?.length ?? 0, me ? `${me.k} ${Math.round(me.x)},${Math.round(me.z)}` : 'starting', me?.car ? Math.round(Math.abs(me.speed) * 2.237) + 'mph' : me?.inside ? 'inside' : 'foot', st ? st.id + ':' + st.stage : '', sweeps, stay(), performance.memory ? mb(performance.memory.usedJSHeapSize) : '', ...(b?.gov?.brief || [])];
  };
  setInterval(() => {
    if (document.hidden) return; const row = look(); frames = 0; worst = 0; sweeps = 0; box.rows.push(row); if (box.rows.length > 150) box.rows.shift(); if (box.rows.length % 2 === 0) save();
    if (line) line.textContent = `${row[1]} fps  worst ${row[2]} ms  size ${row[15] ?? '?'}  ${row[16] ?? ''}  eased ${row[17] ?? 0}  work ${row[18] ?? '?'}/${row[19] ?? '?'} ms  ${row[20] ?? '?'} draws ${row[21] ?? '?'}k  graphics ${row[3] + row[4] + row[5]} MB  top ${mb(mem.top)}  ${row[9]}  errors ${box.errors.reduce((n, e) => n + e[2], 0)}  crashes ${crashes.length}${performance.now() - stuckAt < 20000 ? '\n' + stuck : ''}`;
  }, 1000);

  const page = (b, title) => {
    const n = b.rows.length, rows = b.rows.filter((_, i) => i >= n - 40 || (n - i) % 5 === 0);
    return [title, ...(b.beat ? [`LAST BEAT ${b.beat[0]} s | ${b.beat[1]} | graphics ${b.beat[2]} | clean-ups ${b.beat[3]} | in memory ${b.beat[4]}`] : []), `started ${b.at}  ran ${b.rows.at(-1)?.[0] ?? 0} s  build ${b.build || '?'}  most graphics ${b.top || '?'}`, 'LAST THINGS (s, what, graphics MB)', ...b.notes.slice(-34).map(x => x.join(' | ')), 'ERRORS', ...(b.errors.length ? b.errors.map(e => `${e[0]} | ${e[1]}${e[2] > 1 ? ' x' + e[2] : ''}`) : ['none']), 's|fps|worst ms|mesh MB|texture MB|screen MB|meshes|textures|shaders|where|how|mission|clean-ups|districts in memory|heap MB|picture size|pace|easing 0-5', ...rows.map(r => r.join('|'))].join('\n');
  };
  const report = () => [`MASSHOLE PHONE REPORT  ${new Date().toISOString().slice(0, 19)}`, navigator.userAgent, `screen ${screen.width}x${screen.height} @${devicePixelRatio}  window ${innerWidth}x${innerHeight}  home screen ${!!navigator.standalone}  cores ${navigator.hardwareConcurrency || '?'}  crashes kept ${crashes.length}`, ...crashes.slice(0, 2).map((c, i) => page(c, i ? '=== CRASH BEFORE THAT' : '=== LAST CRASH')), ...(crashes.length ? [] : [page(box, '=== RIGHT NOW')])].join('\n');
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
  window.blackbox = { mark, hold, drew, spent, set step(v) { step = v; }, copy, report, show, offer, fell, get shown() { return !!line; }, get crashes() { return crashes.length; }, forget() { crashes.length = 0; keep(OLD, crashes); }, mem };
  const ready = () => { if (new URLSearchParams(location.search).get('log') === '1' || localStorage.getItem(SHOW)) show(true); }; document.body ? ready() : addEventListener('DOMContentLoaded', ready);
})();
