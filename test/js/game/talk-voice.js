import { PACKS } from './talk-lines.js';
import { NAMES } from './talk-cast.js';

const FOLDER = new URL('../../assets/game/talk/', import.meta.url), KEEP = 10, LONG = 4500;

export function createVoice(G, cfg) {
  const names = NAMES, packs = names.map(() => null), coming = new Set(), ready = new Map(), size = new Map(), live = new Set();
  let own = null, room = null, asked = false;

  function wake() {
    if (G.mods.sound?.bus) return;
    if (own) { if (own.state === 'suspended' && !document.hidden) own.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A || navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    own = new A(); room = own.createGain(); room.connect(own.destination);
  }
  for (const n of ['pointerup', 'touchend', 'keydown']) addEventListener(n, wake, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!own) return; if (document.hidden) own.suspend(); else own.resume().catch(() => {}); });
  G.on('pause', on => { if (own) { if (on) own.suspend(); else own.resume().catch(() => {}); } else if (on) hush(.05); });

  function desk() { const bus = G.mods.sound?.bus; if (bus) return { ctx: bus.ctx, out: bus.fx, vol: 1 }; const s = G.store.sound; return own && { ctx: own, out: room, vol: s ? s.vol ?? .8 : .8 }; }
  function allowed() { const s = G.store.sound; return cfg.voices && !(s && (!s.on || s.speech === false)); }

  function load() {
    if (asked || !allowed()) return; asked = true;
    PACKS.reduce((before, name, i) => before.then(() => fetchPack(i)), Promise.resolve());
  }
  async function fetchPack(i) { if (packs[i] || coming.has(i) || !names[i]) return; coming.add(i); try { const r = await fetch(new URL(names[i], FOLDER)); if (!r.ok) throw Error(names[i] + ' ' + r.status); packs[i] = await r.arrayBuffer(); } catch {} coming.delete(i); }
  function need(clip) { return clip && allowed() ? fetchPack(clip[0]) : null; }

  function cut(clip) {
    const key = clip[0] + ':' + clip[1]; let b = ready.get(key);
    if (b) { ready.delete(key); ready.set(key, b); return b; }
    const d = desk(), raw = packs[clip[0]]; if (!raw) need(clip); if (!d || !raw) return null;
    b = d.ctx.decodeAudioData(raw.slice(clip[1], clip[1] + clip[2])).catch(() => null);
    ready.set(key, b); size.set(key, clip[3]);
    for (let held = [...size.values()].reduce((s, v) => s + v, 0); ready.size > KEEP || ready.size > 2 && held > LONG;) { const old = ready.keys().next().value; held -= size.get(old); ready.delete(old); size.delete(old); }
    return b;
  }

  function play(clip, { rate = 1, behind = false, loud = 1 } = {}) {
    const d = clip && allowed() && desk(), sound = d && d.ctx.state === 'running' && cut(clip); if (!sound) return null;
    const h = { on: true, gain: 0, pan: 0, began: 0, place(gain, pan) { h.gain = gain; h.pan = pan; if (!vol) return; const t = d.ctx.currentTime; vol.gain.setTargetAtTime(gain * loud * d.vol, t, .06); side?.pan.setTargetAtTime(pan, t, .06); }, stop(fade = .08) { if (!h.on) return; h.on = false; live.delete(h); if (!vol) return; const t = d.ctx.currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setTargetAtTime(0, t, fade / 3); try { src.stop(t + fade * 1.5); } catch {} } };
    let src, vol = null, side = null; live.add(h);
    sound.then(buffer => {
      if (!h.on) return; if (!buffer) { h.on = false; live.delete(h); return; }
      src = d.ctx.createBufferSource(); src.buffer = buffer; src.playbackRate.value = rate; vol = d.ctx.createGain(); vol.gain.value = h.gain * loud * d.vol; side = d.ctx.createStereoPanner?.() || null;
      let last = src; if (behind) { const f = d.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 950; f.Q.value = .4; last = last.connect(f); }
      last = last.connect(vol); if (side) { side.pan.value = h.pan; last = last.connect(side); } last.connect(d.out);
      src.onended = () => { h.on = false; live.delete(h); src.disconnect(); vol.disconnect(); side?.disconnect(); }; h.began = d.ctx.currentTime; src.start();
    });
    return h;
  }
  function hush(fade = .15) { for (const h of [...live]) h.stop(fade); }

  return { load, need, here: clip => !clip || !allowed() || !!packs[clip[0]], play, hush, allowed, warm: clip => { if (clip && allowed()) cut(clip); }, get loaded() { return packs.filter(Boolean).length; }, get awake() { return desk()?.ctx.state === 'running'; }, get desk() { return desk(); } };
}
