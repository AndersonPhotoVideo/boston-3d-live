import { findVehicle } from '../vehicles/index.js';

const { sin, cos, max, min, abs, PI, exp, tan, hypot } = Math;
const BARS = ['Speed', 'Shove', 'Grip', 'Menace'];
const hex = n => '#' + n.toString(16).padStart(6, '0');

export function createShop(G, garage) {
  const { T, camera } = G, ui = () => G.mods.ui, shop = { on: false, open, close, update() {} };
  const eye = new T.Vector3(), aim = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3(), box = new T.Box3(), size = new T.Vector3();
  const dollars = n => ui()?.dollars?.(n) ?? '$' + Math.round(n).toLocaleString('en-US'), touch = matchMedia('(pointer:coarse)').matches;
  let el = null, spot = null, yaw = 0, at = '', want = '', shown = null, pinned = null, kept = new Map(), loop = 0, last = 0, turn = 0, spin = 0.25, tilt = 0.17, reach = 7, tall = 1.3, drag = null, pop = 1, lens = 40, saved = null, tint = undefined, tab = 'paint', busy = false, look = 0, hidden = [], ownPause = false, face = 0;
  const make = (tag, cls = '', inner = '', into = null) => { const e = document.createElement(tag); if (cls) e.className = cls; if (inner) e.innerHTML = inner; if (tag === 'button') e.type = 'button'; into?.append(e); return e; };
  const icon = n => ui()?.icon?.(n) || '', noise = (n, o) => G.mods.sound?.play?.(n, o), $ = q => el.querySelector(q);

  async function css() { if (document.getElementById('garage-css')) return; const l = make('link'); l.id = 'garage-css'; l.rel = 'stylesheet'; l.href = new URL('./garage.css', import.meta.url).href; const done = new Promise(r => { l.onload = l.onerror = r; setTimeout(r, 1500); }); document.head.append(l); await done; }

  async function open(id) {
    if (shop.on || busy) return false; busy = true; await css(); busy = false;
    if (G.busy && G.busy !== 'garage') { ui()?.toast?.('Not now. Finish what you started.', { icon: 'car', tone: 'bad' }); return false; }
    if (G.me.inside) { ui()?.toast?.('The car lot does not fit indoors.', { icon: 'car', tone: 'bad' }); return false; }
    ui()?.phone?.close?.(); shop.on = true; saved = { p: camera.position.clone(), q: camera.quaternion.clone(), fov: camera.fov, near: camera.near };
    const k = garage.kerb(G.me.car ? 15 : 10); spot = G.there(k.x, k.z); yaw = k.yaw; aside(); face = clearest(k); turn = -0.62; spin = 0.25; tilt = 0.17; tab = 'paint';
    el = make('div', 'sheet lot', `<header><h2>Fully Legal Motors</h2><b class="purse"></b><button type="button" class="shut" aria-label="Leave">${icon('close') || 'x'}</button></header><div class="stage"></div><section class="offer"><h3></h3><p class="line"></p><div class="bars"></div><div class="tabs"></div><div class="tab"></div><div class="deal"></div></section><div class="row" role="group" aria-label="Cars"></div>`);
    $('.shut').onclick = () => { noise('tick'); close(); }; const stage = $('.stage');
    stage.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); }; stage.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag.x; turn -= dx * 0.008; spin = -dx * 0.25; tilt = max(0.04, min(0.75, tilt + (e.clientY - drag.y) * 0.004)); drag = { x: e.clientX, y: e.clientY }; }; stage.onpointerup = stage.onpointercancel = () => { drag = null; };
    if (ui()?.layer) ui().layer(el, { name: 'garage', close: () => close() }); else { document.body.append(el); if (!G.paused) { ownPause = true; G.pause(true); } }
    document.documentElement.classList.add('atlot'); for (const o of G.host.walker?.body ? [G.host.walker.body] : []) if (o.visible) { o.visible = false; hidden.push(o); }
    row(); pick(garage.lot().some(c => c.id === id && !c.hidden) ? id : 'southie-smidge', true); last = performance.now(); loop = requestAnimationFrame(frame); G.emit('garage', { open: true }); return true;
  }

  function aside() { const own = G.session?.rig?.carGroup; if (own?.visible) { own.visible = false; hidden.push(own); } }
  function clearest(k) {
    const w = G.city.world, long = innerHeight > innerWidth ? 17 : 12, bulk = [...(G.life?.traffic?.list || []), ...(G.mods.motors?.cars || []).filter(o => !o.driven), ...(G.city.streets?.parked || []).filter(o => o.solid && !o.gone && o.solid.minH < 2)].filter(o => hypot(o.x - k.x, o.z - k.z) < long + 4); let best = 0, most = -1;
    for (let i = 0; i < 24; i++) {
      const a = PI - k.yaw + i * PI / 12, s = sin(a), c = cos(a); let d = 2;
      for (; d < long; d += 0.8) { const x = k.x + s * d, z = k.z + c * d; if (w.buildingAt?.(x, z) || w.collide(x, z, 0.6).hit || bulk.some(o => hypot(o.x - x, o.z - z) < 2.4)) break; }
      const score = d - abs(sin(i * PI / 24)) * 0.4; if (score > most) { most = score; best = a; }
    }
    return best;
  }

  function close() {
    if (!shop.on) return; shop.on = false; cancelAnimationFrame(loop); hide(); want = at = ''; for (const o of hidden) o.visible = true; hidden = [];
    for (const [id, g] of kept) scrap(id, g); kept.clear(); garage.wear(garage.current);
    if (saved) { camera.position.copy(saved.p); camera.quaternion.copy(saved.q); camera.fov = saved.fov; camera.near = saved.near; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); saved = null; }
    document.documentElement.classList.remove('atlot'); if (ui()?.unlayer) ui().unlayer(el); else { el.remove(); if (ownPause) { ownPause = false; G.pause(false); } } G.emit('garage', { open: false });
  }

  function scrap(id, g) { g.userData.release?.(); const forged = !!g.userData.coat; g.traverse(o => { if (!o.isMesh) return; if (!forged) o.geometry.dispose(); for (const m of [].concat(o.material)) m.dispose(); }); }
  function hide() { pinned?.free(); pinned = null; shown = null; }

  async function build(id) {
    if (kept.has(id)) { const g = kept.get(id); kept.delete(id); kept.set(id, g); return g; }
    let g; if (id === 'storrow-gt') { const [{ createCar }, BGU] = await Promise.all([import('../car.js'), import('../../vendor/BufferGeometryUtils.js')]); const c = await createCar(T, BGU, { aCG: 1.4, bCG: 1.05, trackF: 1.58, trackR: 1.56, Rf: 0.34, Rr: 0.355, lite: G.mobile }); g = c.group; g.userData.materials ||= c.materials; }
    else g = await findVehicle(id).build(T);
    kept.set(id, g); while (kept.size > (G.mobile ? 2 : 4)) { const [k, old] = kept.entries().next().value; if (old === shown) break; kept.delete(k); scrap(k, old); } return g;
  }
  async function stand(id) {
    want = id; look = 1; const g = await build(id).catch(e => { console.error('garage preview ' + id, e); return null; }); if (!shop.on || want !== id || !g) return;
    hide(); g.visible = true; g.traverse(o => { if (o.isLight) o.visible = false; }); pinned = G.pin(g, spot, { yaw }); shown = g; at = id; const m = g.userData.materials || {}; if (m.head) m.head.emissiveIntensity = max(m.head.emissiveIntensity, 2); if (m.tail) m.tail.emissiveIntensity = max(1.4, m.tail.emissiveIntensity); g.updateMatrixWorld(true);
    box.makeEmpty(); g.traverse(o => { if (o.isMesh && o.visible && o !== g.userData.shadow) box.expandByObject(o); }); box.getSize(size); const v = findVehicle(id)?.tuning; reach = max(v?.length || 0, hypot(size.x, size.z) * 0.9, 2.2); tall = size.y; pop = 0; look = 0; noise('whoosh', { vol: 0.35 });
  }

  function frame(now) {
    if (!shop.on) return; loop = requestAnimationFrame(frame); const dt = min(0.05, (now - last) / 1000); last = now;
    if (!drag) { spin += ((G.reduced ? 0 : 0.22) - spin) * (1 - exp(-dt * 1.6)); turn += spin * dt; }
    pop = min(1, pop + dt * 3.2); const g = shown, p = G.here(spot), base = G.ground(p.x, p.z);
    if (g) { const e = 1 - (1 - pop) ** 3; g.position.y = base + (1 - e) * 0.35; g.rotation.y = face - p.turn - turn; g.userData.tick?.(dt, { steer: sin(now / 1400) * 0.18, rpm: 900, speedMs: 0, gear: 0, vx: 0, vy: 0, gLong: 0, gLat: 0, heading: yaw + p.turn, x: p.x, z: p.z, yawRate: 0 }); }
    const W = innerWidth, H = innerHeight, wide = W > H, stage = $('.stage').getBoundingClientRect(), aspect = W / H, fov = wide ? 34 : 40, h = tan(fov * PI / 360);
    const freeW = stage.width / W, freeH = stage.height / H, need = max(reach * 1.04 / (2 * h * aspect * freeW), (tall * 1.25 + reach * 0.18) / (2 * h * freeH)) + reach * 0.32, a = face - p.turn, top = base + tall * 0.47;
    aim.set(p.x, top, p.z); eye.set(p.x + sin(a) * need * cos(tilt), max(base + 0.35, top + sin(tilt) * need), p.z + cos(a) * need * cos(tilt));
    camera.position.copy(eye); camera.fov = fov; camera.near = 0.1; camera.lookAt(aim); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    side.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1); const k = 2 * h * need, ox = (stage.left + stage.width / 2) / W - 0.5, oy = (stage.top + stage.height / 2) / H - 0.5;
    camera.position.addScaledVector(side, -ox * k * aspect).addScaledVector(up, oy * k); camera.updateMatrixWorld();
  }

  function row() {
    const nav = $('.row'); nav.replaceChildren(); $('.purse').textContent = dollars(G.cash);
    for (const c of garage.lot()) {
      const b = make('button', 'ride' + (c.owned ? ' mine' : '') + (c.hidden ? ' hush' : ''), '<b></b><small></small>', nav); b.dataset.id = c.id;
      b.firstChild.textContent = c.hidden ? '???' : c.name; b.lastChild.textContent = c.hidden ? 'It is watching' : c.owned ? (c.current ? 'Your ride' : 'Yours') : c.price ? dollars(c.price) : 'Free, somehow';
      b.onclick = () => { noise('tick'); if (c.hidden) { ui()?.toast?.(c.secret, { icon: 'question', ms: 5200 }); return; } pick(c.id); };
    }
  }
  function pick(id, first = false) {
    const c = garage.lot().find(x => x.id === id); if (!c) return; tint = c.kit ? c.kit.paint ?? undefined : undefined; if (!c.owned) garage.wear(id); if (tab === 'parts' && !c.owned) tab = 'paint'; stand(id); offer(id);
    for (const b of $('.row').children) { const on = b.dataset.id === id; b.setAttribute('aria-pressed', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: first || G.reduced ? 'auto' : 'smooth' }); }
  }
  const swatches = c => { const f = findVehicle(c.id)?.paint?.color; return c.plain || f == null ? [] : [[undefined, f], ...(c.paints || []).map(p => [p, p])]; };

  function offer(id) {
    const c = garage.lot().find(x => x.id === id), k = c.kit; $('.purse').textContent = dollars(G.cash); $('.offer h3').textContent = c.name; $('.line').textContent = c.line;
    $('.bars').innerHTML = BARS.map((b, i) => `<div><span>${b}</span><i style="--n:${min(10, c.bars[i] + (k ? (i === 0 ? (k.engine || 0) * 0.3 : i === 1 ? (k.engine || 0) * 0.6 : i === 2 ? (k.tyres || 0) * 0.6 : 0) : 0)) / 10}"></i></div>`).join('');
    const tabs = $('.tabs'), body = $('.tab'), deal = $('.deal'); tabs.replaceChildren(); body.replaceChildren(); deal.replaceChildren();
    if (c.owned) for (const [t, n] of [['paint', 'Paint'], ['parts', 'Parts'], ['horn', 'Horn']]) { const b = make('button', '', n, tabs); b.setAttribute('aria-pressed', tab === t); b.onclick = () => { noise('tick'); tab = t; offer(id); }; }
    tabs.hidden = !c.owned; body.className = 'tab ' + (c.owned ? tab : 'paint');
    if (!c.owned || tab === 'paint') {
      const list = swatches(c); if (!list.length) make('p', 'none', c.owned ? 'Comes in one color. That one.' : '', body);
      for (const [p, col] of list) { const b = make('button', 'dab', '', body); b.style.setProperty('--c', hex(col)); b.setAttribute('aria-label', p === undefined ? 'Factory paint' : 'Paint ' + hex(col)); b.setAttribute('aria-pressed', tint === p); b.onclick = () => { noise('tick'); tint = p; shown?.userData.coat?.(p === undefined ? null : { color: p, flop: undefined }); offer(id); }; }
    } else if (tab === 'parts') for (const [part, d] of Object.entries(garage.parts)) {
      const n = k[part] || 0, full = n >= 3, cost = full ? 0 : garage.partPrice(c, part, n), b = make('button', 'part', `${icon(d.icon)}<span><b></b><small></small></span><u>${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</u><em></em>`, body);
      b.querySelector('b').textContent = d.name; b.querySelector('small').textContent = d.steps[full ? 3 : n + 1]; b.querySelector('em').textContent = full ? 'Maxed' : dollars(cost); b.disabled = full; b.classList.toggle('dear', !full && cost > G.cash); b.onclick = () => { if (garage.upgrade(id, part)) offer(id); };
    } else for (const h of garage.horns) {
      const got = (k.horns || ['horn']).includes(h.id), b = make('button', 'part horn', `${icon('horn')}<span><b></b><small></small></span><em></em>`, body); b.querySelector('b').textContent = h.name; b.querySelector('small').textContent = h.sub; b.querySelector('em').textContent = k.horn === h.id ? 'Fitted' : got ? 'Yours' : dollars(h.price); b.setAttribute('aria-pressed', k.horn === h.id); b.classList.toggle('dear', !got && h.price > G.cash); b.onclick = () => { if (garage.horn(id, h.id)) offer(id); };
    }
    const main = make('button', 'btn go', '', deal);
    if (!c.owned) { const short = c.price - G.cash; main.textContent = c.price ? `Buy it, ${dollars(c.price)}` : 'Take it home'; if (short > 0) { main.disabled = true; main.classList.add('short'); main.textContent = `${dollars(short)} short`; } main.onclick = () => { if (garage.buy(id, { paint: tint ?? null })) { row(); offer(id); mark(id); } }; }
    else if (!c.plain && tab === 'paint' && (tint ?? null) !== (k.paint ?? null)) { const cost = garage.paintPrice(c); main.textContent = `Spray it, ${dollars(cost)}`; main.disabled = cost > G.cash; main.onclick = () => { if (garage.paint(id, tint ?? null)) offer(id); }; }
    else { main.textContent = garage.driving === id && G.me.car ? 'Keep driving' : G.me.car ? 'Swap to this' : 'Call the valet'; main.onclick = () => { noise('tick'); const same = garage.driving === id && G.me.car; close(); if (!same) garage.call(id); }; }
  }
  function mark(id) { for (const b of $('.row').children) b.setAttribute('aria-pressed', b.dataset.id === id); }
  Object.defineProperties(shop, { at: { get: () => at }, pick: { value: id => pick(id) }, tab: { value: t => { tab = t; offer(want); } }, turn: { value: a => { turn = a; spin = 0; } } });
  return shop;
}
