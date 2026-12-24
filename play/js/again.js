(() => {
  const ask = window.fetch.bind(window), wait = ms => new Promise(ok => setTimeout(ok, ms)), here = location.origin;
  window.fetch = async (what, how) => {
    const req = what instanceof Request ? what : null, url = new URL(req ? req.url : what, document.baseURI);
    if (url.origin !== here || (how?.method || req?.method || 'GET') !== 'GET') return ask(what, how);
    for (let i = 0; ; i++) {
      try { const r = await ask(req ? req.clone() : what, how); if (i > 3 || r.status < 429 || (r.status > 429 && r.status < 500)) return r; }
      catch (e) { if (i > 3 || e?.name === 'AbortError' || navigator.onLine === false) throw e; }
      await wait(300 * 2 ** i + Math.random() * 200);
    }
  };
  const KEY = 'boston-again', read = () => { try { return +sessionStorage.getItem(KEY) || 0; } catch { return 9; } }, keep = n => { try { sessionStorage.setItem(KEY, n); } catch { } };
  window.startAgain = () => { const n = read(); if (n > 1 || navigator.onLine === false) return false; keep(n + 1); setTimeout(() => location.reload(), 700 * (n + 1)); return true; };
  window.startedWell = () => keep(0);
  addEventListener('error', e => { if (e.target?.tagName === 'SCRIPT' && e.target.type === 'module') window.startAgain(); }, true);
})();
