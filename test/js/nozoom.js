(() => {
  const css = document.createElement('style'), meta = document.querySelector('meta[name=viewport]'), base = meta.content, view = window.visualViewport;
  css.textContent = ':where(html,body,body *){touch-action:pan-x pan-y}html{-webkit-text-size-adjust:100%}:is(input:not([type=range]),select,textarea){font-size:max(16px,1em)}';
  document.head.append(css);
  const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false, capture: true };
  for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(type, stop, hard);
  document.addEventListener('touchmove', e => { if (e.scale && Math.abs(e.scale - 1) > .001) stop(e); }, hard);
  const down = new Map(); let last = { t: -1e9, x: 0, y: 0 };
  document.addEventListener('touchstart', e => { for (const p of e.changedTouches) down.set(p.identifier, [p.clientX, p.clientY]); }, { passive: true, capture: true });
  document.addEventListener('touchcancel', e => { for (const p of e.changedTouches) down.delete(p.identifier); }, { passive: true, capture: true });
  document.addEventListener('touchend', e => {
    const p = e.changedTouches[0], from = down.get(p.identifier), quick = e.timeStamp - last.t < 360 && Math.hypot(p.clientX - last.x, p.clientY - last.y) < 70; for (const o of e.changedTouches) down.delete(o.identifier);
    last = { t: e.timeStamp, x: p.clientX, y: p.clientY };
    if (!quick || e.defaultPrevented || !e.cancelable || e.target.closest?.('input,select,textarea,label,summary')) return;
    e.preventDefault(); if (from && Math.hypot(p.clientX - from[0], p.clientY - from[1]) < 14) (e.target.closest?.('button,a,[role=button]') || e.target).click?.();
  }, { passive: false });
  let busy = 0, tries = 0;
  function mend() {
    if (!view || busy) return; if (view.scale < 1.01) { tries = 0; return; } if (tries++ > 5) return;
    busy = setTimeout(() => { meta.content = 'width=device-width,initial-scale=1.001,minimum-scale=1.001,maximum-scale=1.001,viewport-fit=cover'; busy = setTimeout(() => { meta.content = base; scrollTo(0, 0); busy = 0; mend(); }, 350); }, 200);
  }
  view?.addEventListener('resize', mend); view?.addEventListener('scroll', mend); addEventListener('pageshow', mend); document.addEventListener('touchstart', () => { tries = 0; mend(); }, { passive: true });
})();
