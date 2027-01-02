const LOOK = `
#g-talk{position:fixed;inset:0;z-index:2;pointer-events:none;overflow:hidden;contain:strict}
#g-talk div{position:absolute;left:0;top:0;will-change:transform;opacity:0;transition:opacity .1s}
#g-talk div.on{opacity:1}
#g-talk p{position:absolute;left:0;bottom:0;translate:-50% 0;margin:0;width:max-content;max-width:180px;box-sizing:border-box;padding:3px 8px 4px;border-radius:4px;background:#00000099;color:#fff;font:600 13px/1.25 "G Text","Atkinson Hyperlegible",system-ui,sans-serif;text-align:center;text-wrap:balance;text-shadow:0 0 2px #000}
html:is(.talking,.bars,.choosing,.menu,.peek) #g-talk{display:none}
`;

export function createBubbles(G, cfg) {
  const { T, camera } = G, style = document.createElement('style'), root = document.createElement('div'), at = new T.Vector3();
  style.textContent = LOOK; root.id = 'g-talk'; root.setAttribute('aria-hidden', 'true'); document.head.append(style); document.body.append(root);
  let W = innerWidth, H = innerHeight; addEventListener('resize', () => { W = innerWidth; H = innerHeight; });
  const pool = Array.from({ length: 2 }, () => { const el = document.createElement('div'), p = document.createElement('p'); el.append(p); root.append(el); return { el, p, on: false, w: 0, h: 0, bye: 0, parts: [], at: [], born: 0, secs: 0 }; });
  const lines = (b, text) => { b.p.textContent = text; return Math.round((b.p.offsetHeight - 7) / 16.25); }, size = b => { b.w = b.p.offsetWidth; b.h = b.p.offsetHeight; };
  function halves(text) { let best = 0, cost = 1e9; for (let i = 1; i < text.length; i++) if (text[i] === ' ') { const c = Math.abs(i - text.length / 2) - (/[.!?,]/.test(text[i - 1]) ? 12 : 0); if (c < cost) { cost = c; best = i; } } return best ? [text.slice(0, best), text.slice(best + 1)] : [text]; }

  function show(text, cues) {
    if (!cfg.bubbles) return null;
    for (const o of pool) hide(o); const b = pool.find(o => !o.bye) || pool[0]; clearTimeout(b.bye); b.bye = 0; let n = lines(b, cues ? cues[0][1] : text); b.parts = cues ? cues.map(c => c[1]) : [text];
    if (!cues && n > 2) { b.parts = halves(text); n = lines(b, b.parts[0]); } b.secs = cues ? cues.at(-1)[0] / 100 + 1.8 : b.parts.length > 1 ? 4.6 : n > 1 ? 3.5 : 2.5; b.at = cues ? cues.map(c => c[0] / 100) : [0, b.secs / 2]; size(b); b.on = true; b.born = G.time; b.el.style.transform = 'translate3d(-900px,-900px,0)'; return b;
  }
  function move(b, x, y, z, pin = false) {
    if (!b?.on) return;
    if (b.parts.length > 1 && G.time - b.born >= b.at[1]) { b.parts.shift(); b.at.shift(); lines(b, b.parts[0]); size(b); }
    at.set(x, y, z).applyMatrix4(camera.matrixWorldInverse); const back = at.z > -.3; at.applyMatrix4(camera.projectionMatrix);
    const px = back && pin ? W / 2 : (at.x * .5 + .5) * W, py = back && pin ? 0 : (.5 - at.y * .5) * H, s = G.mods.ui?.safe, free = s?.on, L = free ? s.l : 0, R = free ? s.r : W, top = free ? s.t : 50, foot = Math.min(free ? s.b : H * .84, G.mods.ui?.replyTop || H), half = b.w / 2 + 6, seen = (pin || !back && px > 4 && px < W - 4 && py > 0 && py < H * .84) && !(free && (R - L < b.w + 12 || foot - top < b.h + 10));
    b.el.classList.toggle('on', seen); if (!seen) return;
    const mid = Math.max(L + half, Math.min(R - half, px)), low = Math.max(top + b.h + 6, Math.min(free ? foot - 6 : Math.min(H * .8, foot - 6), py - 5)); b.el.style.transform = `translate3d(${mid.toFixed(1)}px,${low.toFixed(1)}px,0)`;
  }
  function hide(b) { if (!b?.on) return; b.on = false; b.el.classList.remove('on'); b.bye = setTimeout(() => { b.bye = 0; }, 180); }
  return { show, move, hide, get count() { return pool.filter(b => b.on).length; } };
}
