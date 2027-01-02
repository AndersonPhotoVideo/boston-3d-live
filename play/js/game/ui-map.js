import { out } from '../aerial/maps.js';
import { icon, known, paths } from './ui-icons.js';

const { sin, cos, min, max, hypot, abs, floor, ceil, PI, atan2 } = Math;
const INK = '#17120f', LAND = '#dfdccf', WATER = '#5fb0dc', PARK = '#a8cf84', KERB = '#aaa594', STREET = '#ffffff', MAIN = '#ffcd45', ALLEY = '#f0ede3', LINE = '#e8391d';
const CELL = 200, TILE = 768, TPM = 1.2;
const KINDS = { museum: ['museum', '#74489c', 'Museums and libraries'], sport: ['sport', '#b3261c', 'Sports'], school: ['school', '#8a5520', 'Schools'], history: ['bell', '#7b3f2a', 'History'], civic: ['civic', '#3c5878', 'City and courts'], tower: ['tower', '#2b6c8c', 'Towers'], park: ['tree', '#2f7536', 'Parks'], church: ['church', '#56606e', 'Churches'], stage: ['stage', '#9c2f6c', 'Theaters and music'], sight: ['camera', '#b9500f', 'Sights'], bridge: ['bridge', '#3d6674', 'Bridges'], boat: ['boat', '#14667a', 'Ships and piers'], train: ['train', '#1f4f9a', 'Trains and buses'], shop: ['bag', '#a8600c', 'Shopping'], hospital: ['hospital', '#c0304f', 'Hospitals'] };
const AREAS = { backbay: 'Back Bay', civic: 'Downtown', zakim: 'West End', beacon: 'Beacon Hill', common: 'The Common', southend: 'South End', dorchester: 'Dorchester', seaport: 'Seaport', chinatown: 'Chinatown', kendall: 'Kendall', fenway: 'Fenway', eastcambridge: 'East Cambridge', charlestown: 'Charlestown', northend: 'North End', northeastern: 'Northeastern', cambridgeport: 'Cambridgeport' };

export function createMap(G, ui) {
  const { T, MAPS } = G, marks = new Map(), canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
  const box = document.createElement('div'), street = document.createElement('span');
  const more = document.createElement('i'), tools = document.createElement('div');
  tools.className = 'tools'; tools.innerHTML = '<button type="button" data-p="out" aria-label="Zoom out">&minus;</button><button type="button" data-p="in" aria-label="Zoom in">+</button><button type="button" data-p="full">Full</button>';
  box.id = 'g-mini'; box.append(canvas, more, tools, street); more.textContent = '+'; street.className = 'street soft out';
  canvas.setAttribute('role', 'button'); canvas.setAttribute('aria-label', 'Bigger map');
  let data = null, view = null, tick = 0, slow = 0, reach = 95;
  const places = [], spots = new Map();

  const into = (e, s, k = G.key) => { const m = MAPS[k], c = cos(m.angle), n = sin(m.angle); e = (e - m.e) / m.k; s -= m.s; return [c * e - n * s, n * e + c * s]; };
  const flat = spot => out(MAPS[spot.k], spot.x, spot.z);
  const spotAt = (e, s) => {
    for (const k of [G.city.world.district?.(e, s) || G.key, ...G.KEYS]) { const [x, z] = into(e, s, k); if (G.within(MAPS[k], x, z, 5)) return { k, x, z }; }
    return null;
  };
  const me = { e: 0, s: 0, h: 0 };
  function locate() { const p = out(MAPS[G.key], G.me.x, G.me.z); me.e = p[0]; me.s = p[1]; me.h = G.me.yaw - MAPS[G.key].angle; }

  async function load() {
    const r = await fetch(new URL('../../data/game-map.gz', import.meta.url));
    if (!r.ok) throw Error('map ' + r.status);
    const raw = JSON.parse(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).text());
    const n = raw.at.length / 2, E = new Float32Array(n), S = new Float32Array(n), m = raw.edges.length / 6;
    for (let i = 0, a = 0, b = 0; i < n; i++) { a += raw.at[i * 2]; b += raw.at[i * 2 + 1]; E[i] = a / 2; S[i] = b / 2; }
    const A = new Uint16Array(m), B = new Uint16Array(m), W = new Uint8Array(m), kind = new Uint8Array(m), flags = new Uint8Array(m), name = new Uint16Array(m), L = new Float32Array(m), deg = new Uint32Array(n + 1);
    for (let i = 0, a = 0; i < m; i++) {
      const q = i * 6; a += raw.edges[q]; A[i] = a; B[i] = a + raw.edges[q + 1]; W[i] = raw.edges[q + 2]; kind[i] = raw.edges[q + 3]; flags[i] = raw.edges[q + 4]; name[i] = raw.edges[q + 5];
      L[i] = hypot(E[A[i]] - E[B[i]], S[A[i]] - S[B[i]]); deg[A[i] + 1]++; deg[B[i] + 1]++;
    }
    for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
    const arms = new Uint32Array(m * 2), fill = deg.slice();
    for (let i = 0; i < m; i++) { arms[fill[A[i]]++] = i; arms[fill[B[i]]++] = i; }
    const cells = new Map(), cellOf = (x, y) => { const k = x * 4096 + y; let c = cells.get(k); if (!c) cells.set(k, c = { edges: [] }); return c; };
    for (let i = 0; i < m; i++) {
      const a = A[i], b = B[i];
      for (let x = floor(min(E[a], E[b]) / CELL); x <= floor(max(E[a], E[b]) / CELL); x++) for (let y = floor(min(S[a], S[b]) / CELL); y <= floor(max(S[a], S[b]) / CELL); y++) cellOf(x, y).edges.push(i);
    }
    const shape = line => { const p = new Path2D(), b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < line.length; i += 2) { p[i ? 'lineTo' : 'moveTo'](line[i], line[i + 1]); b[0] = min(b[0], line[i]); b[1] = min(b[1], line[i + 1]); b[2] = max(b[2], line[i]); b[3] = max(b[3], line[i + 1]); } p.closePath(); return { p, b }; };
    const far = [new Path2D(), new Path2D()];
    for (const [w, ...line] of raw.outside) { const p = far[w >= 12 ? 1 : 0]; for (let i = 0; i < line.length; i += 2) p[i ? 'lineTo' : 'moveTo'](line[i], line[i + 1]); }
    data = { n, m, E, S, A, B, W, kind, flags, name, L, deg, arms, cells, names: raw.names, water: raw.water.map(shape), isles: raw.isles.map(shape), parks: raw.parks.map(shape), far };
    tile.e = 1e9; stale = true; if (target) plan();
  }
  async function name() {
    const r = await fetch(new URL('../../data/map-places.json', import.meta.url)); if (!r.ok) throw Error('places ' + r.status);
    for (const [id, label, kind, tier, e, s, x, z, sub, ...rings] of await r.json()) {
      const [sign, colour] = KINDS[kind], p = { id: 'lm:' + id, label, kind, tier, e, s, sub, icon: sign, colour, spot: { k: 'common', x, z }, shape: null, b: null };
      if (rings.length) { p.shape = new Path2D(); p.b = [1e9, 1e9, -1e9, -1e9]; for (const r of rings) { for (let i = 0; i < r.length; i += 2) { p.shape[i ? 'lineTo' : 'moveTo'](r[i], r[i + 1]); p.b[0] = min(p.b[0], r[i]); p.b[1] = min(p.b[1], r[i + 1]); p.b[2] = max(p.b[2], r[i]); p.b[3] = max(p.b[3], r[i + 1]); } p.shape.closePath(); } }
      const w = label.split(' '); p.rows = [label]; if (label.length > 13 && w.length > 1) { let cut = 1, gap = 99; for (let i = 1; i < w.length; i++) { const d = abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < gap) { gap = d; cut = i; } } p.rows = [w.slice(0, cut).join(' '), w.slice(cut).join(' ')]; }
      places.push(p); spots.set(p.id, p);
    }
    places.sort((a, b) => a.tier - b.tier); stale = true;
  }
  let drawn = { key: '', p: null };
  function trails(x0, y0, x1, y1) {
    const X0 = floor(x0 / CELL), X1 = floor(x1 / CELL), Y0 = floor(y0 / CELL), Y1 = floor(y1 / CELL), key = [X0, X1, Y0, Y1].join();
    if (drawn.key === key) return drawn.p;
    const { A, B, E, S, kind, deg, arms, m } = data, todo = new Uint8Array(m), times = new Uint8Array(m), list = [], p = [[], [], []];
    for (let x = X0; x <= X1; x++) for (let y = Y0; y <= Y1; y++) for (const i of data.cells.get(x * 4096 + y)?.edges || []) if (!times[i]++) list.push(i);
    const along = (n, k, line) => { for (let j = deg[n]; j < deg[n + 1]; j++) { const i = arms[j]; if (!todo[i] || kind[i] !== k) continue; todo[i] = 0; n = A[i] === n ? B[i] : A[i]; line.push(n); j = deg[n] - 1; } return line; };
    for (let layer = 1, left = list; left.length; left = left.filter(i => times[i] > layer), layer++) {
      const now = [null, null, null];
      for (const i of left) todo[i] = 1;
      for (const i of left) if (todo[i]) {
        todo[i] = 0; const k = kind[i], line = [...along(A[i], k, [A[i]]).reverse(), ...along(B[i], k, [B[i]])];
        now[k] ||= new Path2D(); line.forEach((n, q) => now[k][q ? 'lineTo' : 'moveTo'](E[n], S[n]));
      }
      now.forEach((path, k) => path && p[k].push(path));
    }
    drawn = { key, p };
    return p;
  }
  function paper(g, x0, y0, x1, y1, z, fine) {
    const seen = ({ b }) => b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0;
    g.fillStyle = LAND; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.lineCap = g.lineJoin = 'round';
    g.fillStyle = PARK; for (const s of data.parks) if (seen(s)) g.fill(s.p);
    g.fillStyle = WATER; for (const s of data.water) if (seen(s)) g.fill(s.p);
    g.fillStyle = LAND; for (const s of data.isles) if (seen(s)) g.fill(s.p);
    g.strokeStyle = '#c9c5b6'; g.lineWidth = max(7, 1 / z); if (fine > 1 || z < .2) { g.stroke(data.far[0]); g.lineWidth = max(14, 1.6 / z); g.stroke(data.far[1]); }
    const p = trails(x0, y0, x1, y1);
    const widths = [max(3.2, .8 / z), max(9, 1.2 / z), max(15, 2.4 / z)], rim = max(3, 1.4 / z);
    if (z > .22) { g.strokeStyle = KERB; for (const k of [1, 2]) { g.lineWidth = widths[k] + rim; for (const path of p[k]) g.stroke(path); } }
    if (z > .3) { g.strokeStyle = ALLEY; g.lineWidth = widths[0]; for (const path of p[0]) g.stroke(path); }
    g.strokeStyle = STREET; g.lineWidth = widths[1]; for (const path of p[1]) g.stroke(path);
    g.strokeStyle = MAIN; g.lineWidth = widths[2]; for (const path of p[2]) g.stroke(path);
  }
  const tile = { canvas: document.createElement('canvas'), e: 1e9, s: 1e9 };
  tile.canvas.width = tile.canvas.height = TILE;
  const tpmFor = r => min(TPM, TILE / (3.1 * r + 90));
  function retile(t) {
    const g = tile.canvas.getContext('2d'), half = TILE / t / 2;
    tile.e = me.e; tile.s = me.s; tile.tpm = t;
    g.setTransform(t, 0, 0, t, TILE / 2 - me.e * t, TILE / 2 - me.s * t);
    paper(g, me.e - half, me.s - half, me.e + half, me.s + half, t, 1);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  const stamps = new Map();
  function badge(p) {
    let c = stamps.get(p.kind); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 72; stamps.set(p.kind, c);
    const g = c.getContext('2d'); g.beginPath(); g.roundRect(5, 5, 62, 62, 17); g.fillStyle = p.colour; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
    const img = new Image(); img.onload = () => { g.drawImage(img, 14, 14, 44, 44); stale = true; };
    img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" color="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${paths[p.icon]}</svg>`);
    return c;
  }
  const NUDGE = [[0, 0], [0, -14], [0, 14], [-14, 0], [14, 0], [0, -26], [0, 26], [-26, 0], [26, 0], [-20, -20], [20, -20], [-20, 20], [20, 20], [0, -38], [0, 38], [-38, 0], [38, 0]];
  function layout(g, pos, w, h, rank, blocked, f = 1) {
    const box = blocked, signs = [], clash = r => box.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]), chosen = spots.get(picked), q0 = 12;
    for (const p of chosen ? [chosen, ...places] : places) {
      if (p.tier > rank && p !== chosen || p === chosen && signs.length) continue;
      const [ox, oy] = pos(p); if (ox < -q0 || oy < -q0 || ox > w + q0 || oy > h + q0) continue;
      const s = (p === chosen ? 38 : p.tier === 1 ? 27 : 22) * f, size = (p === chosen ? 18 : p.tier === 1 ? 16 : 14) * f, q = s / 2, room = p === chosen ? [[0, 0]] : p.tier < 3 ? NUDGE : NUDGE.slice(0, 5);
      const way = room.find(([a, b]) => !clash([ox + a * f - q, oy + b * f - q, ox + a * f + q, oy + b * f + q])) || (p === chosen ? [0, 0] : null); if (!way) continue;
      const x = ox + way[0] * f, y = oy + way[1] * f, mid = [x - q, y - q, x + q, y + q];
      g.font = size + 'px "G Hub", sans-serif'; const wide = p['w' + size] ||= max(...p.rows.map(t => g.measureText(t).width)), high = p.rows.length * size * .95;
      const at = [[x - wide / 2, y + q + 1, 0], [x + q + 3, y - high / 2, -1], [x - q - 3 - wide, y - high / 2, 1], [x - wide / 2, y - q - 1 - high, 0]].map(([a, b, side]) => [a - 2, b, a + wide + 2, b + high + 1, side]).find(r => r[0] > 0 && r[2] < w && !clash(r));
      box.push(mid); if (at) box.push(at); signs.push({ p, x, y, s, size, at });
    }
    return signs;
  }
  function post(g, signs) {
    g.lineJoin = 'round'; g.textBaseline = 'middle';
    for (const { p, x, y, s } of signs) g.drawImage(badge(p), x - s / 2, y - s / 2, s, s);
    for (const { p, size, at } of signs) if (at) {
      g.font = size + 'px "G Hub", sans-serif'; g.textAlign = at[4] ? at[4] < 0 ? 'left' : 'right' : 'center'; const x = at[4] ? at[4] < 0 ? at[0] + 2 : at[2] - 2 : (at[0] + at[2]) / 2;
      g.lineWidth = size * .32; g.strokeStyle = '#fff'; p.rows.forEach((t, i) => g.strokeText(t, x, at[1] + size * (.5 + i * .95))); g.fillStyle = p.colour; p.rows.forEach((t, i) => g.fillText(t, x, at[1] + size * (.5 + i * .95)));
    }
    g.textAlign = 'center';
  }
  function blocks(g, x0, y0, x1, y1, z) {
    g.lineWidth = 1.6 / z; for (const p of places) if (p.shape && p.b[0] < x1 && p.b[2] > x0 && p.b[1] < y1 && p.b[3] > y0) { g.fillStyle = p.colour + (p.id === picked ? '99' : '4d'); g.fill(p.shape); g.strokeStyle = p.colour; g.stroke(p.shape); }
  }
  function stamp(name, colour = '#e8391d') {
    const id = name + colour; let c = stamps.get(id); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 72; stamps.set(id, c);
    const g = c.getContext('2d'); g.beginPath(); g.arc(36, 36, 31, 0, 7); g.fillStyle = colour; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(36, 36, 27, 0, 7); g.stroke();
    if (known(name)) {
      const img = new Image(); img.onload = () => { g.drawImage(img, 15, 15, 42, 42); c.dataset.ready = '1'; stale = true; for (const f of c.wait || []) f(); };
      img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#fff" color="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`);
    } else if (name) { g.fillStyle = '#fff'; g.font = '34px "G Hub", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(name).startsWith('<') ? '!' : name, 36, 38); }
    return c;
  }

  const hoop = new T.RingGeometry(.86, 1, 40).rotateX(-PI / 2), wall = new T.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0), looks = new Map();
  let haze = null;
  function dress(m) {
    if (!haze) { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 64); f.addColorStop(0, '#000'); f.addColorStop(.5, '#1a1a1a'); f.addColorStop(1, '#888'); g.fillStyle = f; g.fillRect(0, 0, 4, 64); haze = new T.CanvasTexture(c); }
    const id = m.icon + m.colour; let l = looks.get(id);
    if (!l) {
      const c = stamp(m.icon, m.colour), map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; (c.wait ||= []).push(() => { map.needsUpdate = true; });
      looks.set(id, l = { hoop: new T.MeshBasicMaterial({ color: m.colour, transparent: true, opacity: .95, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), wall: new T.MeshBasicMaterial({ color: m.colour, transparent: true, alphaMap: haze, depthWrite: false, side: T.DoubleSide }), sign: new T.SpriteMaterial({ map, transparent: true, depthWrite: false }) });
    }
    const g = new T.Group(), a = new T.Mesh(hoop, l.hoop), b = new T.Mesh(wall, l.wall), s = new T.Sprite(l.sign), r = m.big ? 3.4 : 1.5;
    a.scale.setScalar(r); b.scale.set(r * .94, m.big ? 2.4 : 1.5, r * .94); s.position.y = m.big ? 4.2 : 3; s.scale.setScalar(m.big ? 1.7 : 1.1); g.add(a, b, s); g.name = 'Marker'; g.userData = { a, b, s, r, y: s.position.y };
    return g;
  }
  function mark(id, opts) {
    const old = marks.get(id);
    if (!opts) { if (old) { old.pin?.free(); marks.delete(id); if (picked === id) { picked = null; } stale = true; } return; }
    const m = old || { id }, wasIcon = m.icon + m.colour + !!m.big + !!m.ring;
    m.spot = opts.spot; m.icon = opts.icon || 'pin'; m.colour = opts.colour || opts.color || '#e8391d'; m.label = opts.label || ''; m.sub = opts.sub || ''; m.big = !!opts.big; m.ring = !!opts.ring;
    const p = flat(m.spot); m.e = p[0]; m.s = p[1]; marks.set(id, m); stale = true;
    if (m.pin && (!m.ring || wasIcon !== m.icon + m.colour + m.big + m.ring)) { m.pin.free(); m.pin = null; }
    if (m.ring && !m.pin) { m.body = dress(m); m.pin = G.pin(m.body, m.spot, { y: .06 }); m.body.visible = ui.screen === 'play'; m.pe = m.e; m.ps = m.s; }
    else if (m.pin && hypot(m.e - m.pe, m.s - m.ps) > .1) { m.pin.move(m.spot); m.pe = m.e; m.ps = m.s; }
  }

  let target = null, road = null, goal = null, mine = false, asked = 0;
  function nearest(e, s, h = null, far = 400) {
    const { A, B, E, S, flags, kind } = data; let best = null, bd = far;
    for (let r = 0; r <= 2 && !(best && r > 1); r++) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) {
      if (max(abs(x), abs(y)) !== r) continue;
      const c = data.cells.get((floor(e / CELL) + x) * 4096 + floor(s / CELL) + y); if (!c) continue;
      for (const i of c.edges) {
        const a = A[i], b = B[i], ux = E[b] - E[a], uy = S[b] - S[a], t = max(0, min(1, ((e - E[a]) * ux + (s - S[a]) * uy) / (ux * ux + uy * uy || 1))), px = E[a] + ux * t, py = S[a] + uy * t;
        let d = hypot(e - px, s - py) + (flags[i] & 4 ? 40 : 0) + (kind[i] ? 0 : 6);
        if (h !== null) d += 6 * (1 - abs(sin(h) * ux - cos(h) * uy) / (hypot(ux, uy) || 1));
        if (d < bd) { bd = d; best = { i, t, e: px, s: py }; }
      }
    }
    return best;
  }
  function find(from, to, car) {
    const { n, A, B, E, S, L, kind, flags, deg, arms } = data, cost = new Float32Array(n).fill(1e9), back = new Int32Array(n).fill(-1), done = new Uint8Array(n);
    const heap = [], push = (v, f) => { let i = heap.length; heap.push([v, f]); while (i) { const p = i - 1 >> 1; if (heap[p][1] <= f) break; heap[i] = heap[p]; i = p; } heap[i] = [v, f]; };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][1] < heap[c][1]) c++; if (heap[c][1] >= last[1]) break; heap[i] = heap[c]; i = c; } heap[i] = last; } return top[0]; };
    const rate = (i, ahead) => (kind[i] === 2 ? .85 : kind[i] ? 1 : car ? 2 : 1.1) * (car && !ahead && flags[i] & 1 ? 5 : 1), guess = v => hypot(E[v] - to.e, S[v] - to.s) * .85;
    const [a, b] = [A[from.i], B[from.i]];
    cost[a] = L[from.i] * from.t * rate(from.i, false); cost[b] = L[from.i] * (1 - from.t) * rate(from.i, true); push(a, cost[a] + guess(a)); push(b, cost[b] + guess(b));
    if (from.i === to.i) return [[from.e, from.s], [to.e, to.s]];
    const ga = A[to.i], gb = B[to.i]; let end = -1;
    while (heap.length) {
      const v = pop(); if (done[v]) continue; done[v] = 1;
      if (v === ga || v === gb) { end = v; break; }
      for (let q = deg[v]; q < deg[v + 1]; q++) { const i = arms[q], o = A[i] === v ? B[i] : A[i]; if (done[o]) continue; const c = cost[v] + L[i] * rate(i, A[i] === v) * (flags[i] & 8 ? 4 : 1) + (flags[i] & 8 ? 150 : 0); if (c < cost[o]) { cost[o] = c; back[o] = v; push(o, c + guess(o)); } }
    }
    if (end < 0) return null;
    const path = [[to.e, to.s]]; for (let v = end; v >= 0; v = back[v]) path.push([E[v], S[v]]); path.push([from.e, from.s]);
    return path.reverse();
  }
  function plan() {
    asked = G.time; stale = true;
    if (!target) { road = null; return; }
    locate(); goal = flat(target);
    let path = null;
    if (data) { const from = nearest(me.e, me.s, G.me.car ? me.h : null), to = nearest(...goal); if (from && to) path = find(from, to, G.me.car); }
    const direct = !path; path ||= [[me.e, me.s], goal];
    if (hypot(path.at(-1)[0] - goal[0], path.at(-1)[1] - goal[1]) > 4) path.push(goal);
    path = path.filter((p, i) => !i || hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) > .4); if (path.length < 2) path = [path[0], goal];
    const run = [0]; for (let i = 1; i < path.length; i++) run.push(run[i - 1] + hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    road = { path, run, i: 0, at: 0, direct, off: 0 }; arrows.clear();
  }
  function route(spot, own = false) {
    target = spot && isFinite(spot.x) && isFinite(spot.z) ? { k: spot.k, x: spot.x, z: spot.z } : null; mine = own; stale = true;
    if (!target) { road = null; arrows.clear(); }
    else plan();
    G.emit('route', { spot: target });
  }
  function follow() {
    if (!road) return;
    const { path, run } = road; let best = 1e9, bi = road.i, bt = 0;
    for (let i = max(0, road.i - 1); i < path.length - 1 && (i < road.i + 14 || run[i] < road.at + 90); i++) {
      const [ax, ay] = path[i], ux = path[i + 1][0] - ax, uy = path[i + 1][1] - ay, t = max(0, min(1, ((me.e - ax) * ux + (me.s - ay) * uy) / (ux * ux + uy * uy || 1))), d = hypot(me.e - ax - ux * t, me.s - ay - uy * t);
      if (d < best - .01) { best = d; bi = i; bt = t; }
    }
    road.i = bi; road.at = run[bi] + bt * ((run[bi + 1] ?? run[bi]) - run[bi]); road.off = best;
    const rest = hypot(goal[0] - me.e, goal[1] - me.s);
    if (rest < 14 && mine) { route(null); ui.toast('You made it. Double-park anywhere.', { icon: 'flag', tone: 'good', soft: true }); return; }
    if (G.time - asked > (road.direct ? 6 : 1.5) && (best > 32 || road.direct && data)) plan();
  }
  const pointAt = d => { const { path, run } = road; let i = road.i; while (i < path.length - 2 && run[i + 1] < d) i++; const t = (d - run[i]) / (run[i + 1] - run[i] || 1), a = path[i], b = path[i + 1]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, atan2(b[0] - a[0], a[1] - b[1])]; };

  const arrows = (() => {
    const N = 18, GAP = 10, s = new T.Shape(); s.moveTo(0, 2.3); s.lineTo(1.25, -.5); s.lineTo(1.25, -2.1); s.lineTo(0, .7); s.lineTo(-1.25, -2.1); s.lineTo(-1.25, -.5);
    const mesh = new T.InstancedMesh(new T.ShapeGeometry(s).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#ff5a1f', transparent: true, opacity: .92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), N);
    mesh.name = 'Way there'; mesh.frustumCulled = false; mesh.visible = false; mesh.count = 0; G.scene.add(mesh);
    const m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), p = new T.Vector3(), k = new T.Vector3(); let first = -1, size = 0;
    return {
      clear() { first = -1; mesh.visible = false; },
      update() {
        const on = road && !road.direct && G.me.free && !G.me.inside && !ui.quiet && road.off < 30; if (!on) { mesh.visible = false; first = -1; return; }
        const f = ceil((road.at + 7) / GAP), z = G.me.car ? 1 : .55; mesh.visible = true;
        if (f === first && z === size) return; first = f; size = z;
        let n = 0; const end = road.run.at(-1) - 5, a = MAPS[G.key].angle;
        for (let i = 0; i < N; i++) { const d = (f + i) * GAP; if (d > end) break; const [e, s, h] = pointAt(d), [x, z0] = into(e, s); p.set(x, G.ground(x, z0) + .07, z0); q.setFromAxisAngle(up, -(h + a)); k.setScalar(z * (i > N - 5 ? (N - i) / 5 : 1)); mesh.setMatrixAt(n++, m.compose(p, q, k)); }
        mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
      },
    };
  })();
  G.on('home', () => arrows.clear());

  function dash(g, z) {
    if (!road) return; const { path } = road; g.lineJoin = g.lineCap = 'round'; g.beginPath(); const p = pointAt(road.at); g.moveTo(road.direct ? me.e : p[0], road.direct ? me.s : p[1]); for (let i = road.i + 1; i < path.length; i++) g.lineTo(path[i][0], path[i][1]);
    g.setLineDash(road.direct ? [8 / z, 8 / z] : []); g.strokeStyle = '#fff'; g.lineWidth = 8.5 / z; g.stroke(); g.strokeStyle = LINE; g.lineWidth = 5.5 / z; g.stroke(); g.setLineDash([]);
  }
  let size = 0, dpr = 1, peek = null, own = 1;
  function fit() { const w = canvas.clientWidth || 84; dpr = min(2, devicePixelRatio || 1); if (size !== w) { size = w; canvas.width = canvas.height = w * dpr; } }
  function mini(dt) {
    if (++tick % (G.mobile ? 2 : 1)) return;
    if (!size || tick % 40 < 2) fit();
    if (peek && (peek.left -= dt * (G.mobile ? 2 : 1)) <= 0) unpeek();
    const auto = G.me.car ? min(250, 130 + abs(G.me.speed) * 4.2) : 85, want = peek ? peek.reach : max(45, min(900, auto * own)); reach += (want - reach) * (1 - Math.exp(-dt * (peek ? 14 : 2.4)));
    const big = !!peek, R = size / 2 - 3, z = R / reach, g = pen, dx = size / 2;
    const t = tpmFor(max(want, reach)); if (data && (!tile.tpm || t < tile.tpm * .8 || t > tile.tpm * 1.35 || hypot(me.e - tile.e, me.s - tile.s) > TILE / tile.tpm / 2 - reach * 1.45 - 6)) retile(t);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, size, size); g.save(); const edge = () => { g.beginPath(); if (big) g.roundRect(3, 3, size - 6, size - 6, 9); else g.arc(dx, dx, R, 0, 7); }; edge(); g.fillStyle = LAND; g.fill(); g.clip();
    g.translate(dx, dx); g.rotate(-me.h); g.scale(z, z); g.translate(-me.e, -me.s);
    if (data) { g.imageSmoothingEnabled = true; const w = TILE / tile.tpm; g.drawImage(tile.canvas, tile.e - w / 2, tile.s - w / 2, w, w); }
    dash(g, z); g.restore();
    g.lineWidth = big ? 5 : 3.5; g.strokeStyle = INK; edge(); g.stroke();
    const c = cos(-me.h), n = sin(-me.h), put = (e, s) => { const x = (e - me.e) * z, y = (s - me.s) * z; return [x * c - y * n, x * n + y * c]; };
    const tiny = big && reach > 700 ? 10 : 16;
    if (big && places.length) { const signs = layout(g, p => { const [x, y] = put(p.e, p.s); return [dx + x, dx + y]; }, size, size, reach < 260 ? 3 : reach < 800 ? 2 : 1, [...marks.values()].map(m => { const [x, y] = put(m.e, m.s); const q = m.big ? 11 : tiny / 2; return [dx + x - q, dx + y - q, dx + x + q, dx + y + q]; }).concat([[dx - 12, dx - 12, dx + 12, dx + 12], [-99, -99, 5, size + 99], [size - 5, -99, size + 99, size + 99], [-99, -99, size + 99, 5], [-99, size - 5, size + 99, size + 99]]), .86); post(g, signs); }
    G.mods.law?.draw?.(g, spot => { const [x, y] = put(...flat(spot)); return [dx + x, dx + y]; }, dx, R, z);
    const [nx, ny] = [n, -c]; g.font = '13px "G Hub", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const m of [...marks.values()].sort((a, b) => a.big - b.big)) {
      let [x, y] = put(m.e, m.s); const d = hypot(x, y), rim = R - 10, big = m.big ? 21 : tiny;
      if (d > rim) { if (!m.big && !(goal && road && hypot(m.e - goal[0], m.s - goal[1]) < 5)) continue; const a = atan2(y, x); x = cos(a) * (R - 11); y = sin(a) * (R - 11); g.save(); g.translate(dx + cos(a) * (R + 1), dx + sin(a) * (R + 1)); g.rotate(a); g.beginPath(); g.moveTo(3, 0); g.lineTo(-6, -7); g.lineTo(-6, 7); g.closePath(); g.fillStyle = m.colour; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); g.restore(); }
      g.drawImage(stamp(m.icon, m.colour), dx + x - big / 2, dx + y - big / 2, big, big);
    }
    if (goal && road && ![...marks.values()].some(m => hypot(m.e - goal[0], m.s - goal[1]) < 8)) { let [x, y] = put(...goal); const d = hypot(x, y), k = d > R - 9 ? (R - 9) / d : 1; g.drawImage(stamp('flag', LINE), dx + x * k - 10, dx + y * k - 10, 20, 20); }
    g.fillStyle = INK; g.beginPath(); g.arc(dx + nx * (R - 5), dx + ny * (R - 5), 7.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText('N', dx + nx * (R - 5), dx + ny * (R - 5) + 1);
    hero(g, dx, dx, 0, 1);
  }
  function hero(g, x, y, h, k) { g.save(); g.translate(x, y); g.rotate(h); g.scale(k, k); g.beginPath(); g.moveTo(0, -10); g.lineTo(7.5, 8); g.lineTo(0, 4); g.lineTo(-7.5, 8); g.closePath(); g.fillStyle = '#1d62c4'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
  const miles = m => m < 160 ? round10(m * 3.281) + ' ft' : (m / 1609).toFixed(1) + ' mi', round10 = v => Math.round(v / 10) * 10;
  let shownStreet = '';
  function words(dt) {
    slow -= dt; if (slow > 0) return; slow = .4;
    const r = G.me.inside ? null : G.city.world.nearestRoadPoint(G.me.x, G.me.z), s = r && r.dist < 26 && r.name || ''; if (s && s !== shownStreet) { street.textContent = shownStreet = s; ui.stay?.(street, 2.5); }
  }

  let sheet = null, stale = true, picked = null; const cam = { e: 0, s: 0, z: .5 };
  function open(opts = {}) {
    if (sheet) return; unpeek(); locate();
    const el = document.createElement('div'); el.id = 'g-map'; el.className = 'sheet';
    el.innerHTML = `<canvas></canvas><div class="maptop"><div><h2>Boston, more or less</h2><button type="button" class="mapfind" data-a="find">${icon('find')}Find a place</button></div><button type="button" class="round" data-a="close" aria-label="Close the map">${icon('close')}</button></div><div class="mapside"><button type="button" class="round" data-a="in" aria-label="Zoom in"><b>+</b></button><button type="button" class="round" data-a="out" aria-label="Zoom out"><b>&minus;</b></button><button type="button" class="round" data-a="me" aria-label="Find me">${icon('target')}</button></div><div class="mapcard"></div><div class="finder" hidden><form><input type="search" placeholder="Fenway, MIT, pastry..." aria-label="Find a place" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><button type="button" class="round" data-a="shut" aria-label="Back to the map">${icon('close')}</button></form><div class="finds"></div></div>`;
    const finder = el.querySelector('.finder'), ask = finder.querySelector('input'), finds = finder.querySelector('.finds'), plain = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '');
    const show = p => { ask.blur(); finder.hidden = true; picked = p.id; const z = max(.5, min(1.1, cam.z)); cam.e = p.e; cam.s = p.s; cam.z = z; route(p.spot, !p.big); tell(); };
    function search() {
      const q = plain(ask.value).trim(), all = [...places, ...[...marks.values()].filter(m => m.label)], row = p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'find'; b.innerHTML = `<i style="background:${p.colour}">${icon(p.icon)}</i><span><b></b><small></small></span><em>${miles(hypot(p.e - me.e, p.s - me.s))}</em>`; b.querySelector('b').textContent = p.label; b.querySelector('small').textContent = p.sub || ''; b.onclick = () => { ui.tick(); show(p); }; return b; };
      finds.textContent = ''; finds.scrollTop = 0;
      if (q) { const words = q.split(/\s+/), hits = all.map(p => { const n = plain(p.label), t = n + ' ' + plain(p.sub || '') + ' ' + (KINDS[p.kind]?.[2] || '').toLowerCase(); return words.every(w => t.includes(w)) ? [p, n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1] || (a[0].tier || 4) - (b[0].tier || 4)); if (hits.length) finds.append(...hits.map(h => row(h[0]))); else finds.innerHTML = '<p>Nothing by that name. Try a shorter word.</p>'; return; }
      const head = t => { const h = document.createElement('h3'); h.textContent = t; return h; }, by = (a, b) => a.label.localeCompare(b.label);
      finds.append(head('The big ones'), ...places.filter(p => p.tier === 1).sort(by).map(row));
      for (const [k, [, , title]] of Object.entries(KINDS)) { const l = places.filter(p => p.tier > 1 && p.kind === k).sort(by); if (l.length) finds.append(head(title), ...l.map(row)); }
      const rest = all.filter(p => !p.kind); if (rest.length) finds.append(head('Jobs and local spots'), ...rest.sort(by).map(row));
    }
    const c = el.querySelector('canvas'), card = el.querySelector('.mapcard'), fingers = new Map(); let down = null, spread = 0;
    sheet = { el, c, card, signs: [] }; cam.e = opts.spot ? flat(opts.spot)[0] : me.e; cam.s = opts.spot ? flat(opts.spot)[1] : me.s; cam.z = opts.zoom || .42; picked = null; stale = true;
    const zoom = (k, x = innerWidth / 2, y = innerHeight / 2) => { const z = max(min(innerWidth, innerHeight) / 8200, min(3, cam.z * k)), dx = (x - innerWidth / 2), dy = (y - innerHeight / 2); cam.e += dx / cam.z - dx / z; cam.s += dy / cam.z - dy / z; cam.z = z; bound(); };
    const bound = () => { cam.e = max(-3700, min(3400, cam.e)); cam.s = max(-3300, min(5600, cam.s)); stale = true; };
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { ui.tick(); const a = b.dataset.a; if (a === 'close') close(); else if (a === 'find') { finder.hidden = false; ask.value = ''; locate(); search(); if (!ui.touch) ask.focus(); } else if (a === 'shut') finder.hidden = true; else if (a === 'me') { cam.e = me.e; cam.s = me.s; cam.z = max(cam.z, .8); stale = true; } else zoom(a === 'in' ? 1.6 : 1 / 1.6); });
    ask.oninput = search; finder.querySelector('form').onsubmit = e => { e.preventDefault(); if (ask.value.trim()) finds.querySelector('button')?.click(); };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) down = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }; else down = null; spread = 0; };
    c.onpointermove = e => {
      const p = fingers.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; fingers.set(e.pointerId, [e.clientX, e.clientY]);
      cam.e -= dx / cam.z / fingers.size; cam.s -= dy / cam.z / fingers.size; if (down) down.far += abs(dx) + abs(dy);
      if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = hypot(a[0] - b[0], a[1] - b[1]); if (spread) zoom(d / spread, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); spread = d; }
      bound();
    };
    c.onpointerup = c.onpointercancel = e => { fingers.delete(e.pointerId); spread = 0; if (e.type === 'pointerup' && down && down.far < 12 && performance.now() - down.t < 500) tapped(e.clientX, e.clientY); down = null; };
    c.onwheel = e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0014), e.clientX, e.clientY); };
    ui.layer(el, { name: 'map', close: () => { if (finder.hidden) close(); else finder.hidden = true; }, back: true }); tell();
  }
  function tapped(x, y) {
    const e = cam.e + (x - innerWidth / 2) / cam.z, s = cam.s + (y - innerHeight / 2) / cam.z; let hit = null, bd = 26;
    for (const m of marks.values()) { const d = hypot(m.e - e, m.s - s) * cam.z; if (d < bd) { bd = d; hit = m; } }
    if (!hit) for (const { p, x: px, y: py, s: q, at } of sheet.signs) { const d = hypot(px - x, py - y); if (d < bd && d < q / 2 + 8 || at && x > at[0] && x < at[2] && y > at[1] && y < at[3]) { hit = p; bd = d; } }
    ui.tick();
    if (hit) { picked = hit.id; route(hit.spot, !hit.big); tell(); return; }
    const at = data && nearest(e, s, null, 120 / Math.min(1, cam.z)), spot = at && spotAt(at.e, at.s);
    if (!spot) { ui.toast('No road there, kid.', { icon: 'question', tone: 'bad' }); return; }
    picked = null; route(spot, true); tell();
  }
  function tell() {
    if (!sheet) return; const m = picked && (marks.get(picked) || spots.get(picked)) || goal && target && [...marks.values()].find(o => hypot(o.e - goal[0], o.s - goal[1]) < 6), { card } = sheet;
    if (!target) { card.innerHTML = '<p>Tap a place or a street and we\'ll find you a way there.</p>'; return; }
    const at = data && nearest(...flat(target)), name = m?.label || at && data.names[data.name[at.i]] || 'That spot right there', far = road ? miles(road.run.at(-1) - road.at) : '';
    card.innerHTML = `<div><strong></strong><span>${far}${m?.sub ? ' · ' : ''}</span></div><button type="button" class="btn small" data-c>Clear</button><button type="button" class="btn small go" data-g>Go</button>`;
    card.querySelector('strong').textContent = name; if (m?.sub) card.querySelector('span').append(m.sub);
    card.querySelector('[data-c]').onclick = () => { ui.tick(); route(null); picked = null; tell(); }; card.querySelector('[data-g]').onclick = () => { ui.tick(); close(); };
  }
  function close() { if (!sheet) return; const { el } = sheet; sheet = null; ui.unlayer(el); }
  function big() {
    if (!sheet || !stale) return; stale = false;
    const { c } = sheet, w = innerWidth, h = innerHeight, d = min(2, devicePixelRatio || 1), g = c.getContext('2d'); if (c.width !== round(w * d) || c.height !== round(h * d)) { c.width = round(w * d); c.height = round(h * d); }
    const z = cam.z, x0 = cam.e - w / 2 / z, y0 = cam.s - h / 2 / z, x1 = x0 + w / z, y1 = y0 + h / z, X = e => (e - x0) * z, Y = s => (s - y0) * z;
    g.setTransform(d * z, 0, 0, d * z, -x0 * z * d, -y0 * z * d);
    if (!data) { g.fillStyle = LAND; g.fillRect(x0, y0, x1 - x0, y1 - y0); } else { paper(g, x0, y0, x1, y1, z, 2); if (z > .15) blocks(g, x0, y0, x1, y1, z); }
    dash(g, z * 1.0); g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const areas = [], named = (r, k) => { for (const [id, n] of Object.entries(AREAS)) { const m = MAPS[id], x = X(m.e), y = Y(m.s), f = max(15, min(26, z * 46)); g.font = f + 'px "G Sign", serif'; const q = g.measureText(n).width / 2 + 3, b = [x - q, y - f * .6, x + q, y + f * .6]; if (r.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue; areas.push([n, x, y, f]); k.push(b); } };
    const solid = [[X(me.e) - 15, Y(me.s) - 15, X(me.e) + 15, Y(me.s) + 15]];
    const far = z < .2 ? 17 : 28, pins = [...marks.values()].sort((a, b) => (b.id === picked) - (a.id === picked) || b.big - a.big), tags = new Map(), wide = m => m.id === picked ? 22 : m.big ? 18 : far / 2;
    for (const m of pins) { const s = wide(m), x = X(m.e), y = Y(m.s); solid.push([x - s, y - s, x + s, y + s, m.id]); }
    g.font = '16px "G Hub", sans-serif';
    for (const m of pins) if (m.label && (z > .3 || m.big || m.id === picked)) {
      const s = wide(m), x = X(m.e), y = Y(m.s), q = g.measureText(m.label).width / 2, spots = [[x, y + s + 9], [x + s + q + 4, y], [x - s - q - 4, y], [x, y - s - 9]].map(([a, b]) => [a - q, b - 8, a + q, b + 9]);
      const at = spots.find(r => !solid.some(b => b[4] !== m.id && r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1])) || (m.big || m.id === picked ? spots[0] : null);
      if (at) { solid.push(at); tags.set(m, [(at[0] + at[2]) / 2, at[1] + 8]); }
    }
    for (const o of sheet.el.querySelectorAll('.maptop h2,.maptop button,.mapside,.mapcard')) { const r = o.getBoundingClientRect(); solid.push([r.left - 4, r.top - 4, r.right + 4, r.bottom + 4]); }
    if (z < .13) named(solid, solid);
    const signs = sheet.signs = layout(g, p => [X(p.e), Y(p.s)], w, h, z < .2 ? 1 : z < .6 ? 2 : 3, solid, z < .2 ? .88 : 1);
    if (z >= .13 && z <= .55) named(solid, solid);
    if (data && z > .55) {
      const taken = [], best = new Map(), { A, B, E, S, L, name } = data;
      for (let x = floor(x0 / CELL); x <= floor(x1 / CELL); x++) for (let y = floor(y0 / CELL); y <= floor(y1 / CELL); y++) for (const i of data.cells.get(x * 4096 + y)?.edges || []) { const n = name[i], b = best.get(n); if (data.names[n] && (!b || L[i] > L[b])) { const ex = (E[A[i]] + E[B[i]]) / 2, sy = (S[A[i]] + S[B[i]]) / 2; if (ex > x0 && ex < x1 && sy > y0 && sy < y1) best.set(n, i); } }
      g.font = '14px "G Hub", sans-serif'; g.lineWidth = 4;
      for (const [n, i] of [...best].sort((a, b) => data.kind[b[1]] - data.kind[a[1]] || L[b[1]] - L[a[1]])) {
        const text = data.names[n], px = X((E[A[i]] + E[B[i]]) / 2), py = Y((S[A[i]] + S[B[i]]) / 2), r = g.measureText(text).width / 2 + 8;
        let a = atan2(S[B[i]] - S[A[i]], E[B[i]] - E[A[i]]); const rx = abs(cos(a)) * r + 6, ry = abs(sin(a)) * r + 6;
        if (taken.some(t => hypot(t[0] - px, t[1] - py) < (t[2] + r) * .8) || solid.some(o => px - rx < o[2] && px + rx > o[0] && py - ry < o[3] && py + ry > o[1])) continue; taken.push([px, py, r]); if (taken.length > 42) break;
        if (a > PI / 2) a -= PI; if (a < -PI / 2) a += PI;
        g.save(); g.translate(px, py); g.rotate(a); g.strokeStyle = '#fff'; g.strokeText(text, 0, 1); g.fillStyle = INK; g.fillText(text, 0, 1); g.restore();
      }
    }
    for (const [n, x, y, f] of areas) { g.font = f + 'px "G Sign", serif'; g.lineWidth = 5; g.strokeStyle = '#fff'; g.strokeText(n, x, y); g.fillStyle = '#0d3b2c'; g.fillText(n, x, y); }
    post(g, signs);
    for (const m of [...marks.values()].sort((a, b) => a.big - b.big)) { const s = wide(m) * 2; g.drawImage(stamp(m.icon, m.colour), X(m.e) - s / 2, Y(m.s) - s / 2, s, s); }
    g.font = '16px "G Hub", sans-serif'; g.lineWidth = 5; g.strokeStyle = '#fff'; g.fillStyle = INK; for (const [m, [x, y]] of tags) { g.strokeText(m.label, x, y); g.fillText(m.label, x, y); }
    if (goal && target && !picked) g.drawImage(stamp('flag', LINE), X(goal[0]) - 17, Y(goal[1]) - 17, 34, 34);
    hero(g, X(me.e), Y(me.s), me.h, 1.7);
  }
  const { round } = Math;
  addEventListener('resize', () => { stale = true; size = 0; fit(); });
  const hold = () => { if (peek) peek.left = 6; };
  function openPeek() {
    if (peek || sheet) return; const far = goal ? hypot(goal[0] - me.e, goal[1] - me.s) : 0; peek = { left: 6, reach: far ? max(70, min(3000, far * 1.2)) : max(180, reach * 2) }; document.documentElement.classList.add('peek'); size = 0; fit(); tick = -1; ui.wake?.();
  }
  function unpeek() { if (!peek) return; peek = null; fingers.clear(); document.documentElement.classList.remove('peek'); size = 0; fit(); }
  function zoomBy(k) { if (!peek) return; hold(); peek.reach = max(45, min(4000, peek.reach * k)); const auto = G.me.car ? min(250, 130 + abs(G.me.speed) * 4.2) : 85; own = max(.5, min(3.6, peek.reach / auto)); }
  const fingers = new Map(); let spread = 0, moved = false;
  canvas.addEventListener('pointerdown', e => { if (fingers.size === 0) moved = false; fingers.set(e.pointerId, [e.clientX, e.clientY]); spread = 0; hold(); });
  canvas.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size !== 2 || !peek) return; const [a, b] = [...fingers.values()], d = hypot(a[0] - b[0], a[1] - b[1]); if (spread) { moved = true; zoomBy(spread / d); } spread = d; });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(t, e => { fingers.delete(e.pointerId); spread = 0; });
  canvas.addEventListener('click', () => { if (moved) { moved = false; return; } ui.tick(); if (peek) unpeek(); else openPeek(); });
  addEventListener('wheel', e => { if (peek) zoomBy(Math.exp(e.deltaY * .0016)); }, { passive: true });
  tools.addEventListener('click', e => { const p = e.target.closest('button')?.dataset.p; if (!p) return; ui.tick(); if (p === 'full') { unpeek(); open(); } else zoomBy(p === 'in' ? 1 / 1.6 : 1.6); });
  let beat = 0, shownPins = true;
  return {
    miles, el: box, mark, route: spot => route(spot), open, close, unpeek, step() { if (peek) { unpeek(); open(); } else openPeek(); }, ahead: d => road && !road.direct && road.off < 30 && G.me.car ? pointAt(min(road.at + d, road.run.at(-1) - .1)).slice(0, 2) : null, get rest() { return road ? max(0, road.run.at(-1) - road.at - .1) : 0; }, get peeking() { return !!peek; }, get bearing() { return goal ? atan2(goal[0] - me.e, me.s - goal[1]) - me.h : null; }, get target() { return target; }, get left() { return road ? max(0, road.run.at(-1) - road.at) : null; }, marks, spotAt, stamp, get ready() { return !!data; }, get road() { return road; }, places, load: async () => { name().catch(e => console.warn('map places', e)); await load(); }, cam, redraw() { stale = true; },
    update(dt, paused) {
      if (sheet) { big(); return; }
      if ((ui.screen === 'play') !== shownPins) { shownPins = !shownPins; for (const m of marks.values()) if (m.body) m.body.visible = shownPins; if (!shownPins) arrows.clear(); }
      if (paused || ui.screen !== 'play') return;
      locate(); follow(); arrows.update(); mini(dt); words(dt); beat += dt;
      for (const m of marks.values()) if (m.pin) { const { a, b, s, r, y } = m.body.userData, k = 1 + (G.reduced ? 0 : sin(beat * 3.4) * .06); a.scale.setScalar(r * k); s.position.y = y + (G.reduced ? 0 : sin(beat * 2.2) * .16); }
    },
  };
}
