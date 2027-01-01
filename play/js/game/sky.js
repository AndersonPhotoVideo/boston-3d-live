export function create(G) {
  const tod = G.host.tod, save = G.keep('sky', { at: 0, mode: 'auto' });
  const choose = mode => {
    save.mode = mode; G.dirty();
    if (mode !== 'auto') { tod.run(false); tod.rest(mode); return; }
    const from = tod.mode; tod.run(true); tod.set(from, false, false);
  };
  if (G.params.get('clock') !== 'off') {
    if (G.params.get('tod') === 'low') tod.rest('low', true);
    else if (save.mode === 'auto') { tod.run(true, G.params.has('tod') ? undefined : save.at); if (G.params.has('tod')) tod.set(G.params.get('tod'), true, false); }
    else tod.rest(save.mode, true);
  }
  return {
    choose, get mode() { return !tod.running && tod.mode === 'low' ? 'low' : save.mode; },
    get time() { const h = tod.hour, m = Math.floor(h * 60) % 60; return `${Math.floor(h + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; },
    update() { tod.hold(G.busy === 'story' || G.busy === 'cut'); if (tod.running) save.at = +tod.at.toFixed(2); },
  };
}
