import { Texture, Source, RGBAFormat, UnsignedByteType, NearestFilter, LinearFilter, RGBA_ASTC_4x4_Format, RGBA_ASTC_5x5_Format, RGBA_BPTC_Format, SRGBColorSpace } from '../vendor/three.module.min.js';

const FORMAT = { a4: RGBA_ASTC_4x4_Format, a5: RGBA_ASTC_5x5_Format, b7: RGBA_BPTC_Format }, LEAST = 128 * 128, REST = 1500, OFTEN = 4, PATIENCE = 400;
const hooks = new WeakMap(), thrift = new WeakSet(), single = new WeakSet(), tokens = new WeakMap(), times = new WeakMap(), jobs = new Map(), waiting = new Map(), known = new WeakMap(), made = new Map(), packs = new WeakMap(), again = new WeakSet();
const left = new FinalizationRegistry(stands => { for (const t of stands.values()) t.dispose(); });
const tally = { on: '', pressed: 0, shared: 0, refused: 0, back: 0, from: 0, to: 0, freed: 0, longest: 0, sent: 0, lost: 0 };
let worker = null, card = null, kinds = null, busy = null, serial = 0, timer = 0;

const still = p => p instanceof HTMLCanvasElement || p instanceof ImageBitmap || p instanceof HTMLImageElement;
const mapped = t => t.generateMipmaps && t.minFilter !== NearestFilter && t.minFilter !== LinearFilter;
function fits(t) {
  const p = t.image;
  return !!kinds && !!t.isTexture && !t.isCompressedTexture && !t.isRenderTargetTexture && !t.isVideoTexture && !t.isDepthTexture && !t.internalFormat && t.format === RGBAFormat && t.type === UnsignedByteType && t.magFilter !== NearestFilter
    && still(p) && p.width * p.height >= LEAST && Math.max(p.width, p.height) <= card.capabilities.maxTextureSize && (kinds[0] !== 'b7' || p.width % 4 === 0 && p.height % 4 === 0) && (times.get(t) || 0) < OFTEN;
}
const setting = t => [t.flipY, t.colorSpace, mapped(t), t.premultiplyAlpha].join();
const EDGES = ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'unpackAlignment', 'colorSpace', 'format'];
const stamp = (t, got) => [got.hash, got.w, got.h, ...EDGES.map(k => k === 'format' ? FORMAT[got.kind] : t[k])].join('|');
const onCard = t => t && card.properties.get(t).__webglTexture ? t : null;
const ready = (t, got) => !!got.levels[0].data || !!onCard(made.get(stamp(t, got))?.deref());

function empty(p) {
  if (!p) return;
  if (p instanceof ImageBitmap) { tally.freed += p.width * p.height * 4; p.close(); } else if (p instanceof HTMLCanvasElement) { tally.freed += p.width * p.height * 4; p.width = p.height = 0; }
}
export function spare(t, mobile = true) {
  single.add(t);
  if (!mobile) return t;
  thrift.add(t);
  if (!card) t.onUpdate = () => { t.onUpdate = null; finished(t); };
  return t;
}
export function discard(o) {
  for (const m of [o.material].flat()) {
    const own = m ? Object.values(m).filter(v => v?.isTexture && single.has(v)) : [];
    for (const t of own) { t.dispose(); if (t.image instanceof HTMLCanvasElement) empty(t.image); }
    if (own.length) m.dispose();
  }
}
export function share(t, more = false) {
  if (!card) return t;
  const p = t.image, had = known.get(p);
  if (more) again.add(p);
  if (had && (!p.width || ready(t, had))) adopt(t, had); else if (had !== false && kinds) tokens.set(p, [...tokens.get(p) || [], new WeakRef(t)]);
  return t;
}
function finished(t) {
  if (t.isCompressedTexture) { for (const l of t.mipmaps) l.data = null; return; }
  if (t.isDataTexture || t.isData3DTexture || t.isDataArrayTexture) { tally.freed += t.image.data?.byteLength || 0; t.image.data = null; } else empty(t.image);
}

function stand(t, pack, key) {
  if (packs.get(t) !== pack) return;
  if (!pack.stands.has(key)) {
    const s = new Texture();
    for (const k of [...EDGES, 'type', 'flipY', 'generateMipmaps', 'premultiplyAlpha']) s[k] = t[k];
    Object.assign(s, { source: t.source, mipmaps: pack.levels, isCompressedTexture: true, version: 1 });
    card.initTexture(s); pack.stands.set(key, s); made.set(key, new WeakRef(s));
  }
  pack.due.delete(key);
  for (const [k, ref] of pack.due) if (!ref.deref()) pack.due.delete(k);
  if (!pack.due.size && !pack.levels.keep) for (const l of pack.levels) { tally.sent += l.data?.byteLength || 0; l.data = null; }
}

function seen(t) {
  const own = hooks.get(t);
  own?.(t);
  if (t.isCompressedTexture) { const pack = packs.get(t); if (pack) queueMicrotask(() => stand(t, pack, stamp(t, pack))); else if (thrift.has(t)) finished(t); return; }
  times.set(t, (times.get(t) || 0) + 1);
  const job = waiting.get(t);
  if (job) { job.sent = true; job.at = performance.now(); return; }
  if (!fits(t) || known.get(t.image) === false) { if (thrift.has(t)) finished(t); return; }
  line(t, true);
}

function line(t, sent) {
  const job = { t, sent, at: performance.now(), size: t.image.width * t.image.height, after: [], gone: null };
  job.gone = () => { t.removeEventListener('dispose', job.gone); job.lost = true; waiting.delete(t); for (const f of job.after.splice(0)) f(); };
  t.addEventListener('dispose', job.gone);
  waiting.set(t, job);
  pump();
  return job;
}
export function press(t) {
  if (!kinds || times.get(t)) return null;
  let job = waiting.get(t);
  if (!job) { if (!fits(t) || known.get(t.image) === false) return null; job = line(t, false); }
  return new Promise(ok => { job.after.push(ok); setTimeout(ok, PATIENCE); });
}

export function early(group) {
  if (kinds) group.traverse(o => { for (const m of [o.material].flat()) if (m) for (const v of Object.values(m)) if (v?.isTexture && v.version > 0 && !times.get(v) && !waiting.has(v) && fits(v) && known.get(v.image) !== false) line(v, false); });
}

function pump() {
  if (busy || !kinds || !waiting.size) return;
  const now = performance.now();
  let next = null, soon = Infinity;
  for (const job of waiting.values()) {
    const left = job.sent && !thrift.has(job.t) ? job.at + REST - now : 0;
    if (left > 0) { soon = Math.min(soon, left); continue; }
    if (!next || !job.sent && next.sent || job.sent === next.sent && job.size > next.size) next = job;
  }
  if (!next) { clearTimeout(timer); timer = setTimeout(pump, soon + 20); return; }
  send(next);
}

async function send(job) {
  const { t } = job, p = t.image, had = known.get(p);
  busy = job; job.id = ++serial; job.version = t.version; job.w = p.width; job.h = p.height; job.setting = setting(t);
  if (had && had.setting === job.setting && (!p.width || ready(t, had))) { finish(job, had); return; }
  try {
    const began = performance.now(), whole = job.sent && thrift.has(t) && !tokens.has(p);
    const picture = whole && p instanceof ImageBitmap ? p : createImageBitmap(p);
    tally.longest = Math.max(tally.longest, performance.now() - began);
    const ready = await picture;
    if (whole && p instanceof HTMLCanvasElement) empty(p);
    if (whole) job.let = true;
    jobs.set(job.id, job);
    worker.postMessage({ id: job.id, picture: ready, w: job.w, h: job.h, flip: t.flipY, srgb: t.colorSpace === SRGBColorSpace, mips: mapped(t), premultiply: t.premultiplyAlpha, kinds }, [ready]);
  } catch { finish(job, {}); }
}

function finish(job, got) {
  const { t } = job, began = performance.now(), p = t.image;
  busy = null;
  if (!job.lost) {
    t.removeEventListener('dispose', job.gone); waiting.delete(t);
    if (t.version !== job.version && !job.let) line(t, job.sent);
    else {
      const last = { ...got, setting: job.setting, w: job.w, h: job.h };
      if (got.levels) { if (again.has(p)) got.levels.keep = true; if (!job.let && (!thrift.has(t) || tokens.has(p))) known.set(p, last); adopt(t, last); if (job.sent) card.initTexture(t); alike(p, last); if (tokens.has(p) || thrift.has(t) && !job.let) empty(p); }
      else { tally.refused++; if (!job.let) known.set(p, false); tokens.delete(p); if (thrift.has(t) && job.sent && !job.let) finished(t); }
    }
    for (const f of job.after.splice(0)) f();
  }
  tally.longest = Math.max(tally.longest, performance.now() - began);
  setTimeout(pump, 0);
}

function alike(p, got) {
  for (const ref of tokens.get(p) || []) {
    const t = ref.deref();
    if (!t || t.isCompressedTexture) continue;
    const had = card.properties.get(t).__webglTexture;
    waiting.get(t)?.gone();
    adopt(t, got);
    if (had) card.initTexture(t);
  }
}

function adopt(t, got) {
  const picture = t.image, first = { flipY: t.flipY, generateMipmaps: t.generateMipmaps, premultiplyAlpha: t.premultiplyAlpha }, size = got.levels.reduce((n, l) => n + l.width * l.height * 4, 0);
  t.dispose();
  Object.assign(t, { isCompressedTexture: true, format: FORMAT[got.kind], flipY: false, generateMipmaps: false, premultiplyAlpha: false });
  let key = stamp(t, got), twin = onCard(made.get(key)?.deref());
  if (!twin && !got.levels[0].data) { twin = [...got.stands.values()].find(onCard) || null; if (twin) for (const k of EDGES) t[k] = twin[k]; key = stamp(t, got); tally.lost++; }
  const alone = thrift.has(t) && !tokens.has(picture);
  t.mipmaps = alone ? got.levels.map(l => ({ ...l })) : got.levels;
  if (!alone) {
    if (!got.stands) { got.stands = new Map(); got.due = new Map(); left.register(got, got.stands); }
    packs.set(t, got);
  }
  if (twin) { t.source = twin.source; t.version++; tally.shared++; card.initTexture(t); if (alone) finished(t); else stand(t, got, key); }
  else {
    t.source = new Source({ width: got.w, height: got.h }); t.needsUpdate = true; got.due?.set(key, new WeakRef(t));
    made.set(key, new WeakRef(t)); tally.to += got.levels.reduce((n, l) => n + Math.ceil(l.width / (got.kind === 'a5' ? 5 : 4)) * Math.ceil(l.height / (got.kind === 'a5' ? 5 : 4)) * 16, 0);
  }
  tally.pressed++; tally.from += size;
  t.clone = () => {
    const at = t.source.version, c = Texture.prototype.clone.call(t), pack = packs.get(t); c.isCompressedTexture = true;
    if (!pack) return c;
    packs.set(c, pack);
    if (!pack.levels[0].data) { t.source.version = at; Object.defineProperty(c, 'needsUpdate', { configurable: true, set(v) { if (v === true) c.version++; } }); }
    return c;
  };
  if (thrift.has(t) || tokens.has(picture)) return;
  const old = new WeakRef(picture);
  Object.defineProperty(t, 'needsUpdate', { configurable: true, set(v) {
    const canvas = old.deref();
    if (v !== true || !canvas?.width) return;
    delete t.needsUpdate; delete t.clone; packs.delete(t);
    t.dispose(); known.delete(canvas);
    Object.assign(t, first, { isCompressedTexture: false, format: RGBAFormat, mipmaps: [], source: new Source(canvas) });
    times.set(t, OFTEN); tally.back++; t.needsUpdate = true;
  } });
}

export function squeeze(renderer, mobile) {
  if (!mobile || new URLSearchParams(location.search).get('tex') === 'plain') return tally;
  const gl = renderer.getContext(), found = gl.getExtension('WEBGL_compressed_texture_astc') ? ['a5', 'a4'] : gl.getExtension('EXT_texture_compression_bptc') ? ['b7'] : null;
  if (!found || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return tally;
  const stop = () => { kinds = null; worker?.terminate(); worker = null; busy = null; tally.on = 'stopped'; for (const [t, job] of waiting) { t.removeEventListener('dispose', job.gone); if (thrift.has(t) && job.sent && !job.let) finished(t); for (const f of job.after) f(); } waiting.clear(); };
  try {
    worker = new Worker(new URL('./squeeze-worker.js', import.meta.url), { type: 'module' });
    worker.onerror = e => { e.preventDefault(); stop(); };
    worker.onmessage = ({ data }) => { const job = jobs.get(data.id); jobs.delete(data.id); if (job) finish(job, data); };
  } catch { return tally; }
  card = renderer; kinds = found; tally.on = found.join('+');
  Object.defineProperty(Texture.prototype, 'onUpdate', { configurable: true, get() { return seen; }, set(f) { if (f) hooks.set(this, f); else hooks.delete(this); } });
  globalThis.squeezed = tally;
  return tally;
}
