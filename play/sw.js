const HERE = new URL('./', self.location).href;
const STORE = 'boston-city:' + new URL(HERE).pathname;
const at = name => HERE + '__saved__/' + name;
let current = null;

const read = async (store, name) => (await store.match(at(name)))?.json();

async function promote(store) {
  const next = await read(store, 'next');
  if (!next) return;
  await store.put(at('now'), Response.json(next));
  await store.delete(at('next'));
  current = null;
}

async function saved(path) {
  const store = await caches.open(STORE);
  current ??= await read(store, 'now');
  const file = current?.files[path] || current?.later?.[path];
  return file && store.match(at(file.hash));
}

async function answer(event, path) {
  const { request, clientId } = event;
  if (request.mode === 'navigate') {
    if (new URL(request.url).searchParams.has('app')) {
      await promote(await caches.open(STORE));
      return await saved(path) || fetch(request);
    }
    return fetch(request).catch(async e => await saved(path) || Promise.reject(e));
  }
  const page = clientId && await self.clients.get(clientId);
  if (page && !new URL(page.url).searchParams.has('app')) return fetch(request);
  return await saved(path) || fetch(request);
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const { request } = event, url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(HERE) || url.searchParams.has('save')) return;
  const path = decodeURIComponent(url.pathname.slice(new URL(HERE).pathname.length)) || 'index.html';
  event.respondWith(answer(event, path));
});
