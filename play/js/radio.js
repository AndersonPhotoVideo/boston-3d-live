// Car radio. Live internet stations are resolved at run time from radio-browser.info (public directory, CORS-enabled,
// https streams only so it works on an https deployment). BACK BAY LO-FI is generated in WebAudio and works offline.
// MY MUSIC plays audio files the player drops on the window (or picks with the U key); nothing is uploaded anywhere.
// createRadio({ getCtx, toast }) -> { step(dir), volume(delta), setMuted(m), station(), el }
let shared = null, source = null;
export function carRadio(opts) { source = opts; return shared ||= createRadio({ getCtx: () => source.getCtx(), toast: opts.toast }); }
export function createRadio({ getCtx, toast }) {
  const API = ['https://de1.api.radio-browser.info', 'https://nl1.api.radio-browser.info', 'https://at1.api.radio-browser.info', 'https://fi1.api.radio-browser.info'];
  const STATIONS = [
    { name: 'RADIO OFF', kind: 'off' },
    { name: 'KISS 108 · BOSTON HITS', kind: 'live', queries: ['name=Kiss%20108&countrycode=US', 'tag=top%2040&countrycode=US'] },
    { name: 'TOP 40 HITS', kind: 'live', queries: ['tag=top%2040&countrycode=US', 'tag=hits&countrycode=US'] },
    { name: 'HIP-HOP & R&B', kind: 'live', queries: ['tag=rap&countrycode=US', 'tag=hip%20hop&countrycode=US', 'tag=rnb'] },
    { name: 'CLASSIC ROCK', kind: 'live', queries: ['tag=classic%20rock&countrycode=US', 'tag=classic%20rock'] },
    { name: 'LO-FI BEATS', kind: 'live', queries: ['tag=lofi%20hip%20hop', 'tag=lo-fi', 'tag=lofi'] },
    { name: 'CHILLHOP', kind: 'live', queries: ['tag=chillhop', 'tag=chill%20hop', 'tag=chill'] },
    { name: 'JAZZ', kind: 'live', queries: ['tag=smooth%20jazz', 'tag=jazz'] },
    { name: 'BACK BAY LO-FI', kind: 'gen' },
    { name: 'MY MUSIC', kind: 'files' },
  ];
  const el = new Audio(); el.preload = 'none'; el.crossOrigin = null;
  let idx = 0, vol = Number(localStorage.getItem('gt3radioVol') ?? 0.6), muted = false, token = 0, auto = false, hand = false, live = false, asleep = false, nap = 0;
  const NAP = 180000, PATIENCE = 16000, good = new Map();
  const files = [];
  let fileIdx = 0;

  // ---------- HUD ----------
  const hud = document.createElement('div');
  hud.className = 'radioHud';
  hud.style.cssText = 'position:fixed;left:50%;bottom:64px;transform:translateX(-50%);padding:8px 16px;border-radius:10px;' +
    'background:rgba(8,14,22,0.62);border:1px solid rgba(255,255,255,0.14);color:#e8f6ff;font:600 12px/1.35 system-ui,sans-serif;' +
    'letter-spacing:0.12em;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s;z-index:30;min-width:240px';
  document.body.appendChild(hud);
  let hudT = 0;
  const show = (line2) => {
    const s = STATIONS[idx]; dispatchEvent(new CustomEvent('radio', { detail: { name: s.name, on: !muted && s.kind !== 'off', hand } }));
    const bar = '▮'.repeat(Math.round(vol * 10)) + '▯'.repeat(10 - Math.round(vol * 10));
    hud.innerHTML = `<div style="color:#6fd8ff;font-size:10px">📻 FM · ${idx}/${STATIONS.length - 1}</div><div style="font-size:14px">${s.name}</div>` +
      `<div style="opacity:.75;font-size:10px">${line2 || ''}</div><div style="opacity:.6;font-size:10px;letter-spacing:0">${muted ? 'MUTED' : bar}</div>`;
    hud.style.opacity = 1; clearTimeout(hudT); hudT = setTimeout(() => { hud.style.opacity = 0; }, 4500);
  };

  // ---------- live stations ----------
  const cache = new Map();
  async function resolve(st) {
    if (cache.has(st)) return cache.get(st);
    const seen = new Set(), out = [];
    for (const q of st.queries) {
      for (const host of API) {
        try {
          const r = await fetch(`${host}/json/stations/search?${q}&hidebroken=true&order=clickcount&reverse=true&limit=15`, { signal: AbortSignal.timeout(6000) });
          if (!r.ok) continue;
          for (const s of await r.json()) {
            const u = s.url_resolved || s.url;
            if (!u || !u.startsWith('https://') || seen.has(u) || /m3u8|\.pls|\.m3u$/i.test(u)) continue;
            seen.add(u); out.push({ url: u, label: (s.name || '').trim().slice(0, 40) });
          }
          break;
        } catch (e) { /* next mirror */ }
      }
      if (out.length >= 6) break;
    }
    if (out.length) cache.set(st, out);
    return out;
  }
  let lost = null;
  function noSignal() {
    const was = idx;
    idx = STATIONS.findIndex(s => s.kind === 'gen'); tune();
    lost = was; localStorage.setItem('gt3radio', was);
    show('NO INTERNET · YOUR STATION RETURNS WITH THE SIGNAL');
  }
  addEventListener('offline', () => { if (STATIONS[idx].kind === 'live' && el.getAttribute('src')) noSignal(); });
  addEventListener('online', () => { if (lost !== null) { idx = lost; tune(); } });
  async function playLive(st, my) {
    if (!navigator.onLine) { noSignal(); return; }
    show('TUNING…');
    const kept = good.get(st), list = kept ? [kept, ...(cache.get(st) || []).filter(c => c.url !== kept.url)] : await resolve(st);
    for (const cand of list) {
      if (my !== token) return;
      el.src = cand.url; el.volume = muted ? 0 : vol;
      const ok = await new Promise(res => {
        const done = v => { el.removeEventListener('playing', y); el.removeEventListener('error', n); clearTimeout(t); res(v); };
        const y = () => done(true), n = () => done(false), t = setTimeout(n, PATIENCE);
        el.addEventListener('playing', y); el.addEventListener('error', n);
        el.play().catch(e => { if (e.name !== 'AbortError') n(); });
      });
      if (my !== token) return;
      if (ok) { live = true; good.set(st, cand); show('LIVE · ' + cand.label); return; }
    }
    if (my !== token) return;
    if (!navigator.onLine) { noSignal(); return; }
    if (auto) { auto = false; idx = STATIONS.findIndex(s => s.kind === 'gen'); tune(); }   // switched on by itself with no station to be had: the built-in music
    else show('NO SIGNAL — TRY ANOTHER STATION');
  }

  function dropped() {
    if (!live) return;
    live = false; const my = token;
    setTimeout(() => { if (my === token) playLive(STATIONS[idx], my); }, 2000);
  }
  el.addEventListener('error', dropped); el.addEventListener('ended', dropped);

  // ---------- BACK BAY LO-FI : generative Rhodes chords, swung boom-bap, bass, vinyl ----------
  let gen = null;
  function startGen() {
    const ctx = getCtx(); if (!ctx) { show('CLICK OR PRESS A KEY TO ENABLE AUDIO'); return; }
    const out = ctx.createGain(); out.gain.value = muted ? 0 : vol * 0.9;
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 2600; tone.Q.value = 0.4;
    tone.connect(out); out.connect(ctx.destination);
    const bus = ctx.createGain(); bus.connect(tone);
    const chordBus = ctx.createGain(); chordBus.gain.value = 0.55; chordBus.connect(bus);
    const delay = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
    delay.delayTime.value = 60 / 76 * 0.75; fb.gain.value = 0.32; wet.gain.value = 0.25;
    delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(bus);
    const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // vinyl: hiss bed + sparse crackle
    const vin = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), vd = vin.getChannelData(0);
    for (let i = 0; i < vd.length; i++) vd[i] = (Math.random() * 2 - 1) * 0.012 + (Math.random() < 0.0006 ? (Math.random() * 2 - 1) * 0.5 : 0);
    const vsrc = ctx.createBufferSource(); vsrc.buffer = vin; vsrc.loop = true;
    const vlp = ctx.createBiquadFilter(); vlp.type = 'bandpass'; vlp.frequency.value = 3000; vlp.Q.value = 0.5;
    const vg = ctx.createGain(); vg.gain.value = 0.5; vsrc.connect(vlp); vlp.connect(vg); vg.connect(out); vsrc.start();

    const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    const PROGS = [
      [[50, 53, 57, 60, 64], [43, 53, 55, 59, 64], [48, 52, 55, 59, 62], [45, 55, 58, 61, 64]],   // Dm9 G13 Cmaj9 A7(b9)
      [[41, 52, 55, 57, 60], [40, 50, 55, 59, 62], [38, 48, 53, 57, 60], [43, 50, 53, 57, 59]],   // Fmaj7 Em7 Dm7 G7
      [[45, 55, 60, 64, 67], [50, 53, 57, 60, 64], [43, 53, 59, 62, 64], [48, 52, 55, 59, 62]],   // Am9 Dm9 G13 Cmaj9
    ];
    let prog = PROGS[Math.floor(Math.random() * PROGS.length)], bar = 0, step = 0;
    const BPM = 76, spb = 60 / BPM, s16 = spb / 4;
    let next = ctx.currentTime + 0.15;
    const rhodes = (m, t, dur, vel) => {
      for (const [mult, type, g] of [[1, 'sine', 1], [2, 'triangle', 0.18], [4, 'sine', 0.05]]) {
        const o = ctx.createOscillator(), a = ctx.createGain();
        o.type = type; o.frequency.value = mtof(m) * mult; o.detune.value = Math.sin(t * 2.07) * 6 + (Math.random() - 0.5) * 3;   // tape wow
        a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(0.09 * vel * g, t + 0.012);
        a.gain.exponentialRampToValueAtTime(0.0008, t + dur);
        o.connect(a); a.connect(chordBus); if (mult === 1 && vel > 0.8) a.connect(delay);
        o.start(t); o.stop(t + dur + 0.05);
      }
    };
    const bass = (m, t, dur) => {
      const o = ctx.createOscillator(), a = ctx.createGain(), f = ctx.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = mtof(m - 12); f.type = 'lowpass'; f.frequency.value = 320;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(0.32, t + 0.02); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(f); f.connect(a); a.connect(bus); o.start(t); o.stop(t + dur + 0.05);
    };
    const kick = t => {
      const o = ctx.createOscillator(), a = ctx.createGain();
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      a.gain.setValueAtTime(0.9, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      o.connect(a); a.connect(bus); o.start(t); o.stop(t + 0.35);
      chordBus.gain.setValueAtTime(0.3, t); chordBus.gain.linearRampToValueAtTime(0.55, t + 0.25);   // gentle pump
    };
    const hitNoise = (t, f, q, g, dur, type = 'bandpass') => {
      const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), a = ctx.createGain();
      s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q;
      a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
      s.connect(b); b.connect(a); a.connect(bus); s.start(t, Math.random()); s.stop(t + dur + 0.02);
    };
    const snare = t => { hitNoise(t, 1800, 0.8, 0.35, 0.18); const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = 185; a.gain.setValueAtTime(0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(a); a.connect(bus); o.start(t); o.stop(t + 0.12); };
    const hat = (t, g) => hitNoise(t, 8000, 1.2, g, 0.045, 'highpass');
    const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
    function schedule() {
      while (next < ctx.currentTime) { next += s16; step = (step + 1) % 16; if (step === 0) bar++; }
      while (next < ctx.currentTime + 1.2) {
        const swing = step % 2 === 1 ? s16 * 0.22 : 0, t = next + swing + (Math.random() - 0.5) * 0.008;
        const chord = prog[bar % 4];
        if (step === 0) { chord.slice(1).forEach((m, i) => rhodes(m, t + i * 0.012, spb * 3.6, 0.75 + Math.random() * 0.2)); bass(chord[0], t, spb * 1.7); }
        if (step === 10 && Math.random() < 0.6) chord.slice(2).forEach((m, i) => rhodes(m, t + i * 0.01, spb * 1.4, 0.55));
        if (step === 8) bass(chord[0] + (Math.random() < 0.5 ? 7 : 0), t, spb * 1.5);
        if (step === 0 || step === 7 || (step === 10 && Math.random() < 0.5)) kick(t);
        if (step === 4 || step === 12) snare(t);
        if (step % 2 === 0) hat(t, step % 4 === 0 ? 0.12 : 0.07); else if (Math.random() < 0.25) hat(t, 0.04);
        if (step % 4 === 2 && Math.random() < 0.28) rhodes(chord[0] + 24 + PENTA[Math.floor(Math.random() * PENTA.length)], t, spb * 1.2, 0.9);
        next += s16; step = (step + 1) % 16;
        if (step === 0) { bar++; if (bar % 16 === 0) prog = PROGS[Math.floor(Math.random() * PROGS.length)]; }
      }
    }
    const timer = setInterval(schedule, 90); schedule();
    gen = { out, stop() { clearInterval(timer); out.gain.setTargetAtTime(0, ctx.currentTime, 0.2); setTimeout(() => { try { vsrc.stop(); out.disconnect(); } catch (e) {} }, 800); } };
    show('GENERATED LIVE · WORKS OFFLINE');
  }

  // ---------- MY MUSIC : dropped / picked files ----------
  const picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'audio/*'; picker.multiple = true; picker.style.display = 'none';
  document.body.appendChild(picker);
  const addFiles = list => {
    const add = [...list].filter(f => f.type.startsWith('audio/') || /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name));
    if (!add.length) return;
    for (const f of add) files.push({ name: f.name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(f) });
    toast(`${add.length} TRACK${add.length > 1 ? 'S' : ''} ADDED TO MY MUSIC`);
    idx = STATIONS.findIndex(s => s.kind === 'files'); fileIdx = files.length - add.length; tune();
  };
  picker.addEventListener('change', () => addFiles(picker.files));
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer) addFiles(e.dataTransfer.files); });
  el.addEventListener('ended', () => { if (STATIONS[idx].kind === 'files' && files.length) { fileIdx = (fileIdx + 1) % files.length; tune(); } });
  function playFile() {
    if (!files.length) { show('DROP AUDIO FILES ON THE GAME · OR PRESS U'); return; }
    const f = files[fileIdx % files.length];
    el.src = f.url; el.volume = muted ? 0 : vol; el.play().catch(() => {});
    show(`TRACK ${fileIdx % files.length + 1}/${files.length} · ${f.name}`);
  }

  function stopAll() {
    token++; live = asleep = false; clearTimeout(nap);
    el.pause(); el.removeAttribute('src'); el.load();
    if (gen) { gen.stop(); gen = null; }
  }
  function tune() {
    stopAll(); lost = null;
    const st = STATIONS[idx], my = token;
    localStorage.setItem('gt3radio', idx);
    if (st.kind === 'off') show('');
    else if (st.kind === 'live') playLive(st, my);
    else if (st.kind === 'gen') startGen();
    else playFile();
  }
  function sleep() {
    if (!muted || STATIONS[idx].kind !== 'live') return;
    stopAll(); asleep = true;
  }
  function voice(m) {
    muted = m; if (m) hand = false;
    el.muted = m; el.volume = m ? 0 : vol; if (gen) gen.out.gain.value = m ? 0 : vol * 0.9;
  }
  function follow() {
    const { kind } = STATIONS[idx], loaded = el.getAttribute('src');
    clearTimeout(nap);
    if (muted) { if (kind === 'live') nap = setTimeout(sleep, NAP); else if (loaded) el.pause(); }
    else if (asleep) tune();
    else if (loaded && el.paused) el.play().catch(() => {});
  }
  const loaded = () => !!(gen || asleep || el.getAttribute('src'));
  return {
    el,
    // On with the last live or built-in station, else Kiss 108. Call it inside a tap or key press: browsers keep sound off until then.
    start(byHand = false) {
      if (loaded()) { if (byHand) this.resume(true); return; }
      if (byHand) voice(false); hand = byHand;
      const last = Number(localStorage.getItem('gt3radio')), kind = STATIONS[last]?.kind;
      idx = kind === 'live' || kind === 'gen' ? last : 1; auto = true; tune();
    },
    step(dir) {
      hand = true;
      if (muted && STATIONS[idx].kind !== 'off' && loaded()) { this.resume(true); return; }
      voice(false); auto = false;
      if (STATIONS[idx].kind === 'files' && files.length > 1 && Math.abs(dir) === 2) { fileIdx = (fileIdx + Math.sign(dir) + files.length) % files.length; tune(); return; }
      idx = (idx + dir + STATIONS.length) % STATIONS.length; tune();
    },
    volume(d) {
      vol = Math.min(1, Math.max(0, Math.round((vol + d) * 10) / 10)); localStorage.setItem('gt3radioVol', vol);
      el.volume = muted ? 0 : vol; if (gen) gen.out.gain.value = muted ? 0 : vol * 0.9; show();
    },
    setMuted(m) { voice(m); follow(); },
    pick() { picker.click(); },
    hold() { this.setMuted(true); },
    resume(byHand = false) { voice(false); if (byHand) hand = true; follow(); show(''); },
    station: () => STATIONS[idx].name,
  };
}
