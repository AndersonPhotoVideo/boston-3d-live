import { prepare, buffers } from './prepare.js';

addEventListener('message', async e => {
  try { const k = await prepare(e.data.id, e.data.mobile); postMessage({ kit: k }, buffers(k)); }
  catch (error) { postMessage({ error: String(error) }); }
});
