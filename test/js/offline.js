const HERE = new URL('../', import.meta.url).href;
const STORE = 'boston-city:' + new URL(HERE).pathname;
const at = name => HERE + '__saved__/' + name;
const app = new URLSearchParams(location.search).has('app');
const wait = ms => new Promise(r => setTimeout(r, ms));

function note(text, action) {
  let el = document.getElementById('saved');
  if (!el) {
    el = document.createElement('div');
    el.id = 'saved'; el.className = 'glass'; el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.replaceChildren(text);
  if (action) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = action[0]; b.onclick = action[1];
    el.append(b);
  }
  el.hidden = false;
  return el;
}

async function hashOf(buffer) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
  return [...d].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
}

async function fetchFile(path, file) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(`${HERE}${path}?save=${file.hash}${i ? '-' + i : ''}`, { cache: 'no-store' });
      const body = await r.arrayBuffer();
      if (r.ok && await hashOf(body) === file.hash) return new Response(body, { headers: { 'content-type': file.type } });
    } catch {}
    await wait(1500 * (i + 1));
  }
  throw Error(path);
}

async function save() {
  const r = await fetch(HERE + 'offline.json?save=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) return;
  const list = await r.json(), store = await caches.open(STORE);
  const now = await (await store.match(at('now')))?.json(), next = await (await store.match(at('next')))?.json();
  const held = new Set((await store.keys()).map(k => k.url));
  const need = Object.entries(list.files).filter(([, f]) => !held.has(at(f.hash)));
  if (now?.version === list.version && !need.length) { await tidy(store, held, [now]); await voices(store, list); return; }
  if (next?.version !== list.version || need.length) {
    const total = need.reduce((s, [, f]) => s + f.size, 0), queue = need.slice();
    let done = 0;
    const show = () => note(now ? `Getting the new version ${Math.floor(done / total * 100)}%` : `Saving the city ${Math.floor(done / total * 100)}%`);
    if (total) show();
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let q; (q = queue.shift());) {
        await store.put(at(q[1].hash), await fetchFile(...q));
        done += q[1].size;
        show();
      }
    }));
    await store.put(at('next'), Response.json(list));
  }
  await tidy(store, new Set((await store.keys()).map(k => k.url)), [now, list]);
  if (now) note('New version ready', ['Restart', () => location.reload()]);
  voices(store, list).catch(() => {});
  if (!now) { const el = note('Saved. The city now works offline'); await wait(6000); el.hidden = true; }
}

async function voices(store, list) {
  const queue = Object.entries(list.later || {}), held = new Set((await store.keys()).map(k => k.url));
  await Promise.all([0, 1].map(async () => {
    for (let q; (q = queue.shift());) if (!held.has(at(q[1].hash))) await store.put(at(q[1].hash), await fetchFile(...q));
  }));
}

async function tidy(store, held, lists) {
  const keep = new Set([at('now'), at('next'), ...lists.filter(Boolean).flatMap(l => Object.values({ ...l.files, ...l.later }).map(f => at(f.hash)))]);
  await Promise.all([...held].filter(u => !keep.has(u)).map(u => store.delete(u)));
}

if (app && 'serviceWorker' in navigator && 'caches' in window) {
  (async () => {
    await navigator.serviceWorker.register(HERE + 'sw.js', { updateViaCache: 'none' });
    navigator.storage?.persist?.();
    while (!window.boston?.ready) await wait(500);
    await wait(1500);
    if (navigator.onLine) await save();
    else addEventListener('online', () => save().catch(() => {}), { once: true });
  })().catch(e => {
    console.warn('offline save', e);
    if (document.getElementById('saved')) {
      const el = note('The city is only partly saved. It carries on next time');
      setTimeout(() => { el.hidden = true; }, 8000);
    }
  });
}
