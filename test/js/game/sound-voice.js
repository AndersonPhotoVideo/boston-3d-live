import { NEXT } from './story-next.js';

const FOLDER = new URL('../../assets/game/voice/', import.meta.url), LANES = 4, KEEP = 6, SPARE = 24;

export function lineId(who, text) {
  let a = 0xdeadbeef, b = 0x41c6ce57; const s = who + '|' + String(text).trim();
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
  return (who || 'nobody') + '-' + (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
}

export function createShelf(G, context) {
  const raw = new Map(), ready = new Map(); let index = null, like = [], set = [], turn = 0;

  let opened; const known = new Promise(ok => { opened = ok; });
  async function open() { try { const r = await fetch(new URL('index.json', FOLDER)); if (r.ok) { const d = await r.json(); if (d.secs) { index = d; like = (d.like || []).map(([who, words, id]) => ({ who, id, test: new RegExp('^' + words.split('*').map(w => w.replace(/[.?+^$(){}|[\]\\]/g, '\\$&')).join('.+') + '$', 'i') })); } } } catch {} opened(); if (want.id) want(want.id); }
  function bytes(id, soon) {
    let p = raw.get(id); if (p) return p;
    p = fetch(new URL(id + '.' + index.type, FOLDER), { priority: soon ? 'high' : 'low' }).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null).then(b => { if (!b) raw.delete(id); return b; });
    raw.set(id, p); if (raw.size > set.length + SPARE) for (const k of raw.keys()) if (k !== id && !set.includes(k)) { raw.delete(k); break; } return p;
  }
  function want(id) {
    want.id = id; if (!index) return; const mine = ++turn, queue = (set = index.sets[id] || []).slice(), stay = new Set(set);
    for (const k of [...raw.keys()]) if (!stay.has(k)) { raw.delete(k); ready.delete(k); }
    for (let i = 0; i < LANES; i++) (async () => { while (mine === turn && queue.length) await bytes(queue.shift()); })();
  }
  function get(id) {
    let p = ready.get(id); if (p) { ready.delete(id); ready.set(id, p); return p; }
    p = bytes(id, true).then(b => b && context()?.decodeAudioData(b.slice(0))).then(b => b || null).catch(() => null).then(b => { if (!b) ready.delete(id); return b; });
    ready.set(id, p); while (ready.size > KEEP) ready.delete(ready.keys().next().value);
    return p;
  }
  function find(who, text) { if (!index) return null; let id = lineId(who, text), secs = index.secs[id]; if (!secs) { id = like.find(l => l.who === who && l.test.test(text))?.id; secs = index.secs[id]; } return secs ? { id, secs } : null; }
  function wording(who, text) { const t = NEXT[who]?.[text]; return t && index?.secs[lineId(who, t)] ? t : text; }
  async function prime(lines) { await known; await Promise.all(lines.map(([who, text]) => { const t = find(who, wording(who, String(text))); return t && get(t.id); })); }
  function next(id) { const n = set[set.indexOf(id) + 1]; if (n && set.includes(id)) get(n); }

  G.on('ready', open); G.on('story', e => { if (e.state === 'start') want(e.id); });
  return { find, wording, get, prime, next, want, get loaded() { return raw.size; }, get known() { return index ? Object.keys(index.secs).length : 0; } };
}
