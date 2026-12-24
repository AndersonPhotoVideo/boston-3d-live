import { clamp } from './story-kit.js';
import { NANA } from './story-one.js';
import { cast as face, face as art } from './ui-faces.js';

const { PI, abs, sin, cos, max, min, random } = Math;
const at = k => (x, z) => ({ k, x, z }), kd = at('kendall'), ct = at('chinatown'), se = at('seaport'), cm = at('common'), bb = at('backbay');

face('camper', 'Guy In Line', '#3f7fbf', 'jogger'); face('camper2', 'Girl In Line', '#a04f9f', () => LONG()); face('shop', 'Micro Centah', '#c0392b', 'clerk'); face('frames', 'xX_Tanner_Xx', '#5a3fbf', () => art('someone').replace(/^<svg[^>]*>|<\/svg>$/g, '').replaceAll('#4a2d1c', '#17120f').replaceAll('#c98d62', '#f1c9ab')); face('fedguard', 'Fed Security', '#33465f', 'guard'); face('aide', 'State House Aide', '#7a5a2f', 'banker'); face('gerald', 'Gerald', '#2f9ea8', () => GERALD); face('kenny', 'Kenny Lau', '#2f7a5a', () => LAU);

const INK = '#17120f', line = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const GERALD = `<path d="M20 200v-34h142v34Z" fill="#b9c2c6" ${line}/><path d="M91 40V16" fill="none" ${line}/><circle cx="91" cy="14" r="9" fill="#ff3b6b" ${line}/><rect x="30" y="40" width="122" height="104" rx="18" fill="#e9eef0" ${line}/><rect x="42" y="54" width="98" height="46" rx="12" fill="#17313a" ${line}/><g class="blink"><path d="M58 84c-14-12-2-24 6-14 8-10 20 2 6 14l-6 6Z" fill="#ff5f8a"/><path d="M106 84c-14-12-2-24 6-14 8-10 20 2 6 14l-6 6Z" fill="#ff5f8a"/></g><g class="m0"><path d="M66 122h50" fill="none" ${line}/></g><g class="m1"><rect x="64" y="112" width="54" height="20" rx="6" fill="#5d1518" ${line}/></g>`;
const LONG = () => `<path d="M46 60c-14 50-16 90-10 116h110c6-26 4-66-10-116Z" fill="#17120f" ${line}/>` + art('someone').replace(/^<svg[^>]*>|<\/svg>$/g, '').replaceAll('#4a2d1c', '#17120f').replaceAll('#c98d62', '#f1c9ab');
const LAU = `<path d="M12 200c2-38 24-54 50-58h58c28 4 48 20 50 58Z" fill="#e9dcc0" ${line}/><path d="M70 144l21 40 21-40-6-6H76Z" fill="#fbf8ef" ${line}/><path d="M74 124h34v24c-6 9-28 9-34 0Z" fill="#dcae84" ${line}/><ellipse cx="48" cy="94" rx="9" ry="13" fill="#dcae84" ${line}/><ellipse cx="134" cy="94" rx="9" ry="13" fill="#dcae84" ${line}/><path d="M52 70c-2 52 14 74 39 74s41-22 39-74c-10-16-68-16-78 0Z" fill="#e6bb92" ${line}/><path d="M48 84c-6-44 22-58 48-56 30 0 44 22 38 56-4-14-8-22-14-26-20 6-44 4-58-2-6 6-10 14-14 28Z" fill="#17120f" ${line}/><g class="blink"><circle cx="74" cy="92" r="4.5" fill="${INK}"/><circle cx="108" cy="92" r="4.5" fill="${INK}"/></g><path d="M62 78h22M98 78h22" fill="none" ${line}/><g fill="none" stroke="${INK}" stroke-width="4"><rect x="59" y="82" width="28" height="21" rx="7"/><rect x="95" y="82" width="28" height="21" rx="7"/><path d="M87 90h8"/></g><path d="M91 98l-4 14h8" fill="none" ${line}/><g class="m0"><path d="M78 125c8 4 20 4 28-2" fill="none" ${line}/></g><g class="m1"><path d="M78 122q13-4 26 0-3 14-13 14t-13-14Z" fill="#5d1518" ${line}/></g><rect x="14" y="150" width="19" height="34" rx="4" fill="#22262c" ${line}/><rect x="36" y="160" width="17" height="30" rx="4" fill="#c21f55" ${line}/>`;
const KENNY = { name: 'Kenny Lau', fig: 'm6', top: 0xe9dcc0, low: 0xe9dcc0, wear: 'plain', hold: 'phone', stance: 'notes', gait: { stride: .9, swing: .5, foot: .8 } };

function stock(m) {
  const T = m.game.T, make = m.props.make; if (!make || make.gpubox) return;
  const tint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
  const box = (w, h, d, x, y, z, c, ry = 0) => tint(new T.BoxGeometry(w, h, d).rotateY(ry).translate(x, y, z), c), tube = (a, b, h, x, y, z, c, s = 10) => tint(new T.CylinderGeometry(a, b, h, s).translate(x, y, z), c);
  const gpu = (x, y, z, c, r = 0) => [box(.62, .36, .3, x, y + .18, z, '#17191d', r), box(.63, .08, .31, x, y + .26, z, c, r), box(.3, .12, .312, x, y + .12, z, '#e9edf2', r)];
  make.gpubox = () => gpu(0, 0, 0, '#76d219');
  make.pallet = () => [box(1.5, .14, 1.2, 0, .07, 0, '#a87b48'), ...[[-.36, .14, -.2, '#76d219'], [.36, .14, -.2, '#ff3b30'], [-.36, .14, .2, '#ff3b30'], [.36, .14, .2, '#76d219'], [-.3, .5, 0, '#36a3ff'], [.34, .5, .05, '#76d219'], [0, .86, 0, '#ff3b30']].flatMap(([x, y, z, c], i) => gpu(x, y, z, c, (i % 3 - 1) * .12))];
  make.folder = () => [box(.36, .03, .48, 0, 0, 0, '#d9b45c'), box(.33, .034, .44, .012, 0, 0, '#fbf8ef'), box(.36, .02, .48, 0, .024, 0, '#e3c06a'), box(.26, .024, .07, 0, .026, -.04, '#c21f1f')];
  make.gerald = () => [box(.7, .22, .8, 0, .24, 0, '#33393f'), ...[-.36, .36].flatMap(x => [-.27, .27].map(z => tint(new T.CylinderGeometry(.16, .16, .1, 14).rotateZ(PI / 2).translate(x, .16, z), '#17191d'))), box(.52, .62, .44, 0, .66, 0, '#e9eef0'), box(.3, .2, .02, 0, .7, -.23, '#ff5f8a'), tube(.07, .07, .14, 0, 1.03, 0, '#8f979c'), box(.56, .36, .4, 0, 1.27, 0, '#e9eef0'), box(.48, .24, .02, 0, 1.28, -.205, '#17313a'), ...[-.12, .12].flatMap(x => [box(.09, .09, .02, x, 1.29, -.216, '#ff5f8a'), box(.05, .04, .02, x - .03, 1.345, -.216, '#ff5f8a'), box(.05, .04, .02, x + .03, 1.345, -.216, '#ff5f8a')]), tube(.012, .012, .22, 0, 1.55, 0, '#8f979c', 6), tint(new T.SphereGeometry(.05, 10, 8).translate(0, 1.68, 0), '#ff3b6b'), ...[-.33, .33].flatMap(x => [box(.1, .1, .46, x, .78, -.16, '#8f979c'), box(.14, .14, .1, x, .78, -.42, '#ff5f8a')])];
  make.bill = () => [box(.34, .012, .15, 0, 0, 0, '#7fb069'), box(.1, .014, .1, 0, 0, 0, '#dfe8cf')];
  make.laundry = () => [box(1.1, .62, .74, 0, .62, 0, '#efe9da'), box(1.18, .06, .82, 0, .93, 0, '#2f6fb5'), ...[-.45, .45].flatMap(x => [-.3, .3].map(z => tube(.07, .07, .06, x, .1, z, '#22252a'))), ...[-.45, .45].flatMap(x => [-.3, .3].map(z => tube(.02, .02, .3, x, .22, z, '#8f979c'))), ...Array.from({ length: 16 }, (_, i) => box(.34, .09, .15, ((i * 7) % 9 - 4) * .1, .98 + (i % 4) * .07, ((i * 5) % 7 - 3) * .08, i % 3 ? '#7fb069' : '#5f9150', i * .7))];
  make.clothesline = () => [...[-2.6, 2.6].map(x => tube(.04, .05, 2.3, x, 1.15, 0, '#8d8478')), box(5.2, .015, .015, 0, 2.18, 0, '#f4efe2'), ...Array.from({ length: 11 }, (_, i) => box(.36, .2 + (i % 3) * .03, .012, -2.2 + i * .44, 2.05, 0, i === 6 ? '#f2f2ec' : i % 2 ? '#7fb069' : '#8fbf78')), ...Array.from({ length: 11 }, (_, i) => box(.03, .08, .03, -2.2 + i * .44, 2.18, 0, '#e2632a'))];
}

function sign(m, spot, yaw, text, { w = 9, h = 1.5, y = 4, back = '#b8121f', ink = '#fff' } = {}) {
  const T = m.game.T, c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d'); g.fillStyle = back; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = ink; g.lineWidth = 10; g.strokeRect(12, 12, c.width - 24, c.height - 24);
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; let size = c.height * .72; g.font = `900 ${size}px Arial, sans-serif`; size *= min(1, c.width * .9 / g.measureText(text).width); g.font = `900 ${size}px Arial, sans-serif`; g.fillText(text, c.width / 2, c.height * .53);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; const mat = new T.MeshBasicMaterial({ map }), mesh = new T.Mesh(new T.PlaneGeometry(w, h).rotateY(PI), mat); mesh.name = 'Story sign'; const p = m.game.pin(mesh, spot, { yaw, y });
  return m.own({ mesh, free() { p.free(); mesh.geometry.dispose(); map.dispose(); mat.dispose(); } });
}

function jot(m, who, rows) {
  const T = m.game.T, c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#ffe566'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#e8c93e'; g.fillRect(0, 0, 512, 56); g.fillStyle = '#1b2d6b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px "Comic Sans MS", "Marker Felt", cursive'; rows.forEach((t, i) => g.fillText(t, 256, 150 + i * 92, 470));
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; const mat = new T.MeshBasicMaterial({ map }), mesh = new T.Mesh(new T.PlaneGeometry(.3, .3).rotateY(PI), mat), p = m.game.pin(mesh, m.off(who.spot, 0, 1.5, who.yaw || 0), { yaw: (who.yaw || 0) + PI, y: 1.32 }); mesh.name = 'Story note'; mesh.visible = false; const spot = p.spot, facing = (who.yaw || 0) + PI, on = { spot, yaw: facing };
  return m.own({ shot: { from: { on, r: .05, u: 1.29, f: 1.05 }, to: { on, r: 0, u: 1.27, f: .98 }, look: { on, u: 1.25 }, fov: 34, free: true, act: () => { mesh.visible = true; } }, hide() { mesh.visible = false; }, free() { p.free(); mesh.geometry.dispose(); map.dispose(); mat.dispose(); } });
}

function carry(m, name, seats, scale = 1) {
  const G = m.game, all = seats.map(() => { const o = m.props.mesh(name, { scale }); G.scene.add(o); G.light?.wire?.(o); return o; }); let n = seats.length;
  const off = m.each(() => { const y = G.me.yaw, g = G.ground(G.me.x, G.me.z); all.forEach((o, i) => { const [r, u, f, turn = 0] = seats[i]; o.visible = i < n && G.me.car; o.position.set(G.me.x + cos(y) * r + sin(y) * f, g + u, G.me.z + sin(y) * r - cos(y) * f); o.rotation.y = -y + turn; }); });
  return m.own({ show(k) { n = k; }, free() { off(); all.forEach(o => o.removeFromParent()); } });
}

function slide(m, spill, { limit = 5.4, rest = 1.5, blow = 4 } = {}) {
  let strain = 0, wait = 2; const drop = why => { if (wait > 0 || m.bot) return; wait = rest; strain = .15; spill(why); };
  m.each(dt => { const c = m.game.session?.car; if (!c || !m.me.car || m.cut.on) return; wait -= dt; const pull = abs(c.vx * c.yawRate); strain = clamp(strain + (pull > limit ? (pull - limit) * .55 * m.ease : -.9) * dt, 0, 1); if (strain >= 1) drop('turn'); });
  m.onBump = v => { if (v > blow) drop('bump'); };
}

async function flee(m, { text, level, sub = 'Break their line of sight', hid = 'They lost you. Stay out of the circle.', until }) {
  const law = m.law; let was = ''; m.goal(text, sub); law?.hold?.(false); law?.crime?.('story', m.mine(), { level });
  const off = m.each(() => { const p = law?.phase; if (p === was || !law?.level) return; was = p; m.music(p === 'search' ? 'tension' : 'chase'); if (!until) m.goal(text, p === 'search' ? hid : sub); });
  if (until) await until(); else { let t = 0; await m.until(dt => (t += dt) > 3 && !law?.level, { kind: 'lose', done: () => law?.clear?.() }); law?.hold?.(true); m.motors?.repair?.(); }
  off();
}

const tail = (m, name, n, v = 4) => { const y = m.me.yaw, G = m.game; m.props.toss(name, n, { x: G.me.x - sin(y) * 3, y: G.ground(G.me.x, G.me.z) + 1.7, z: G.me.z + cos(y) * 3 }, { v, up: 4, life: 6, dir: [-sin(y) * .5, cos(y) * .5] }); };

const TRUCK = ['glazed', 'southie-smidge'], STORE = kd(376, -4), DORM = kd(-359, 144), GPU = [[-.62, .95, -2.75], [0, .95, -2.75], [.62, .95, -2.75], [-.62, 1.32, -2.75], [0, 1.32, -2.75], [.62, 1.32, -2.75], [-.62, 1.69, -2.75], [0, 1.69, -2.75], [.62, 1.69, -2.75], [0, 2.06, -2.75]];

const boxes = m => {
  const pile = carry(m, 'gpubox', GPU), show = () => { pile.show(m.v.boxes); m.meter('boxes', { label: `Boxes ${m.v.boxes} of 10`, value: m.v.boxes / 10, tone: m.v.boxes > 5 ? 'good' : 'bad' }); }; show();
  slide(m, () => {
    m.v.boxes--; tail(m, 'gpubox', 1); m.sfx('crash', { vol: .4 }); show();
    if (m.v.boxes < 4) { m.fail('You lost the whole load. Some pigeon is running games at four K.', 'fitzy'); return; }
    m.bark('fitzy', ['That was eleven hundred bucks! Steer like you\'ve touched a woman!', 'Somebody\'s nana just got six hundred frames a second!', 'Slower in the corners! That\'s what SHE said! I MEAN it!', 'There goes my half! That one was definitely YOUR half!'], 2.5);
  }, { limit: 6, rest: 3 });
};

const ramraid = {
  id: 'ramraid', title: 'Ram Raid', by: 'fitzy', icon: 'target', after: ['dunked'], at: m => m.along(STORE, -26, 7).spot, pitch: 'Computer memory costs more than cocaine now. We own a donut truck.', par: [230, 360], clean: [8, 18], pay: 9000, tod: 'golden',
  moral: 'The line is still there. They think you were the pre-sale.', unlock: { id: 'ram', text: 'Nine grand. Fitzy says there are bigger jobs. Fitzy says a lot.' },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, G = m.game, r = m.along(STORE, 0), out = r.yaw - PI / 2, wall = d => m.off(r, 8.6, d); if (G.host.tod.mode === 'night') m.dark('golden');
      m.get('sign', () => sign(m, m.off(r, 9.35, -5), out, 'MICRO CENTAH')); m.get('sale', () => sign(m, m.off(r, 9.35, -5), out, 'NEW GRAPHICS CARDS TOMORROW. ONE PER VIRGIN.', { w: 7, h: .7, y: 2.75, back: '#f4c20d', ink: '#17120f' }));
      const line = ['student', 'jogger', 'tourist', 'local', 'student', 'banker'].map((who, i) => m.get('line' + i, () => m.actor(who, wall(-9 + i * 1.5), out, { exact: true, hold: i % 2 ? 'phone' : '' })));
      const clerk = m.get('clerk', () => m.actor('clerk', wall(2.4), out, { exact: true, hold: 'clipboard' })), f = m.get('f', () => m.actor('fitzy', m.off(r, 5.4, -3.4), out + PI, { exact: true })), k = m.get('k', () => m.actor('mack', m.off(r, 5.2, -5), out + PI, { exact: true }));
      ['chair', 'chair', 'recliner'].forEach((n, i) => m.get('seat' + i, () => m.prop(n, m.off(r, 7.5, -9.6 + i * 3), { yaw: out + PI })));
      const PILE = [[7, 14], [-5.5, 38], [6.6, 62]], piles = PILE.map(([side, d], i) => { const s = m.along(STORE, d, side); return { s: s.spot, p: m.get('pile' + i, () => m.prop('pallet', s.spot, { yaw: s.yaw, scale: 1.25 })), n: [3, 3, 4][i] }; });
      f.face(line[2].spot); k.face(line[2].spot);
      await m.scene({ at: m.off(r, 8, -4), yaw: out }, [
        { from: [6, 2.2, 13], to: [2.5, 2, 10], look: [0, 2.2, 0], fov: 46, wide: true, t: 3, music: 'heist', say: ['fitzy', 'Micro Centah. New graphics cards tomorrow. Those guys been here four days.'] },
        S.close(line[0], { d: 1.5, t: 2.6, act: () => m.act(line[0], 'talk'), say: ['camper2', 'We\'ve all been pissing in the same helmet. It\'s a really good helmet.'] }),
        S.close(line[1], { t: 2.6, act: () => m.act(line[1], 'talk'), say: ['camper', 'My wife had the baby Tuesday. I kept my place in line.'] }),
        S.two(f, k, { side: -1, t: 2.6, act: () => { f.face(k.spot); k.face(f.spot); m.act(f, 'talk'); }, say: ['fitzy', 'Look at \'em. Four days, eleven guys, and one tit between them. His.'] }),
        S.close(f, { t: 2.6, act: () => m.act(f, 'point'), say: ['fitzy', 'Three pallets on the street. One truck. It\'s called a RAM raid, Mack.'] }),
        S.close(f, { side: -1, d: 1.4, t: 2, say: ['fitzy', 'I\'ve been hard since four a.m. waiting to say that.'] }),
      ], { face: r.yaw });
      m.free(f, k); m.drop('f'); m.drop('k'); const start = m.along(STORE, -16, 3.2); await m.hold(m.mount(TRUCK)); await m.hold(m.drive(start.spot, start.yaw)); m.music('heist'); m.v.boxes = 0;
      const pile = carry(m, 'gpubox', GPU); pile.show(0); let film = false; const c = m.clock(75, 'Security is awake in', 'The line called the cops, a lawyer, and all of their moms.', 'fitzy'), next = () => piles.reduce((a, b) => !a || m.far(b.s) < m.far(a.s) ? b : a, null); let now = null;
      const SAY = [[['camper', 'Are they ROBBING it? Film it! SIDEWAYS, you animal!'], ['camper2', 'I don\'t mind the robbery. I mind the CUTTING.']], [['shop', 'Sir! SIR! Do you want the two-year protection plan?!'], ['fitzy', 'I never use protection! Ask my kids!']], [['shop', 'Best sales day we ever had! Come again!'], ['fitzy', 'She said come again, Mack. That\'s never happened to me.']]]; let n = 0;
      await m.until(() => {
        const o = next(); if (o !== now) { now = o; m.goal('Drive through the pallets', `${n} of 3. They hop in the back. Shut up, they do.`); m.mark(o.s, { r: 4, icon: 'target' }); }
        if (!film && abs(m.me.speed) > 3) { film = true; line.forEach((a, i) => { a.hold?.('phone'); m.act(a, i % 2 ? 'phone' : 'point'); }); }
        if (m.me.car && m.far(o.s) < 5) { const p = m.here(o.s); piles.splice(piles.indexOf(o), 1); o.p.free(); m.props.toss('gpubox', o.n, { x: p.x, y: G.ground(p.x, p.z) + 1, z: p.z }, { v: 4, up: 7, life: 1.4 }); m.sfx('crash', { vol: .5 }); m.sfx('coin'); m.v.boxes += o.n; pile.show(m.v.boxes); m.chat(SAY[n++]); now = null; line.forEach(a => m.act(a, 'cheer')); }
        return !piles.length;
      }, { kind: 'pick', next: () => next()?.s }); c.off(); m.unmark(); m.sfx('star'); await m.wait(1.2);
    },
    async m => {
      stock(m); m.v.boxes = 10; boxes(m); m.chat([['fitzy', 'COPS! Easy on the turns, the back door doesn\'t shut!'], ['fitzy', 'It\'s a donut truck, Mack! Nothing on it shuts! Me included!']]);
      await flee(m, { text: 'Lose the cops', level: 2, sub: 'Hard turns dump boxes. Keep four of ten.' }); m.onBump = null; m.v.kept = m.v.boxes; m.sfx('cheer', { vol: .5 });
    },
    async m => {
      stock(m); m.v.boxes = max(7, m.v.kept || 10); boxes(m); m.music('heist'); const d = m.road(DORM);
      m.chat([['fitzy', 'Okay, the buyer. College kid. Dad\'s credit card, no natural predators.'], ['fitzy', 'He pays by the frame rate. I asked what that is. He got a little wet.'], ['fitzy', 'I think he meant his eyes. I didn\'t check.']], .8);
      await m.go(d.spot, { text: 'Take it to the buyer', sub: 'Vassar Street. Still easy on the turns.', r: 10, slow: 5, car: true, keep: m.markAt }); m.onBump = null; m.v.kept = m.v.boxes; m.meter('boxes', null);
    },
    async m => {
      stock(m); const { S } = m.cut, d = m.road(DORM), y = d.yaw; if (m.me.car) await m.hold(m.drive(m.off(d, 3, -5), y)); const kid = m.get('kid', () => m.actor('local', m.off(d, -6.2, 5.6), y + PI / 2)), f = m.get('f2', () => m.actor('fitzy', m.off(d, -4.4, 6.3), y - PI / 2)), k = m.get('k2', () => m.actor('mack', m.off(d, -4.4, 4.9), y - PI / 2));
      [0, 1, 2].forEach(i => m.get('stack' + i, () => m.prop('gpubox', m.off(d, -6.7, 6.3 + i * .05), { yaw: y, y: i * .36 }))); kid.face(f.spot); f.face(kid.spot); k.face(kid.spot); const n = m.v.kept || 10; m.style = { score: clamp((n - 4) / 5, 0, 1), label: 'Boxes', text: `${n} of 10` };
      await m.scene({ at: m.off(d, -5.6, 5.6), yaw: y + PI / 2 }, [
        S.two(kid, f, { t: 2.8, music: 'comedy', act: () => m.act(kid, 'cheer'), say: ['frames', 'Six hundred frames a second! The human eye sees sixty. I see GOD.'] }),
        S.close(f, { t: 2, act: () => m.act(f, 'shrug'), say: ['fitzy', 'What do you play on it, kid?'] }),
        S.close(kid, { side: -1, d: 1.4, t: 1.8, say: ['frames', 'Solitaire.'] }),
        S.close(f, { side: -1, t: 2.6, act: () => m.act(f, 'talk'), say: ['fitzy', 'Sixty-four gigs. My rent has less memory of me.'] }),
        S.close(kid, { t: 2.6, act: () => m.act(kid, 'talk'), say: ['frames', 'Fifteen bucks a frame. Nine grand. Do NOT tell my dad I have a friend.'] }),
        S.two(f, k, { side: -1, t: 2.4, act: () => { f.face(k.spot); k.face(f.spot); }, say: ['fitzy', 'Nine grand and he didn\'t even get laid. Worst whorehouse in Cambridge.'] }),
        { from: [7, 3, 9], to: [9, 5, 13], look: [0, 1.5, 0], fov: 46, wide: true, t: 2.4, act: () => m.sfx('boom'), say: ['camper', 'WHO KILLED THE WIFI?! I was THIS close to a girl!'] },
      ], { face: y });
    },
  ],
};

const FED = m => { const r = m.road(ct(345, -453)), s = 1; return { r, s, yaw: r.yaw }; };
const SWAP = m => m.road(se(-225, -24)), WASH = Array.from({ length: 12 }, (_, i) => [(i % 4 - 1.5) * .38, 1.15 + Math.floor(i / 4) * .12, -2.45 - (i % 2) * .14, i]);

const cash = (m, seats) => {
  const heap = carry(m, 'bill', seats, 1.7), show = () => { heap.show(Math.ceil(m.v.cash * seats.length)); m.meter('cash', { label: 'Cash in the back', value: m.v.cash, tone: m.v.cash > .6 ? 'good' : 'bad' }); }; let drip = 0; show();
  slide(m, why => {
    m.v.cash = max(0, m.v.cash - (why === 'bump' ? .07 : .05)); tail(m, 'bill', 16, 6); m.sfx('whoosh', { vol: .6 }); show();
    if (m.v.cash < .3) { m.fail('You threw eighty grand at Atlantic Avenue. A pigeon just bought a boat.', 'dot'); return; }
    m.bark('fitzy', ['EASY! People are catching twenties in their MOUTHS!', 'That\'s my retirement! That\'s my retirement in that guy\'s PANTS!', 'Smooth! SMOOTH! Drive like your mother\'s asleep and I\'m sneaking out!', 'There goes the boat! There goes the hair plugs!'], 3);
  }, { limit: 6, rest: 1.3, blow: 4 });
  m.each(dt => { if ((drip -= dt) < 0 && abs(m.me.speed) > 12 && !m.cut.on) { drip = .8; tail(m, 'bill', 1, 3); } });
};

const laundry = {
  id: 'laundry', title: 'Money Laundering', by: 'dot', icon: 'cash', after: ['shill'], at: m => { const { r } = FED(m); return m.off(r, 6.4, -9); }, pitch: 'The bank looks like a giant washboard. Nana says that\'s a sign from God.', par: [420, 620], clean: [12, 26], pay: 80000, tod: 'golden',
  moral: 'Cold water next time. Ben Franklin shrank.', unlock: { id: 'laundered', text: 'Eighty grand, still damp. There is a blue car with your name on it.' },
  then: { id: 'after-laundry', name: 'Nana Dot', lines: [['dot', 'Mack. You bought the car yet? Buy the car.'], ['dot', 'I\'m eighty-one. I want to feel something. Give me a ride.']] },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, G = m.game, { r } = FED(m), in_ = r.yaw + PI / 2, P = m.off(r, 15, 0), base = { spot: P, yaw: in_ }; if (G.host.tod.mode === 'night') m.dark('golden');
      const dot = m.get('dot', () => m.actor('dot', m.off(r, 12, -7), in_)), f = m.get('f', () => m.actor('fitzy', m.off(r, 12, -5.4), in_)), k = m.get('k', () => m.actor('mack', m.off(r, 10.8, -6.2), in_)); dot.face(P); f.face(dot.spot); k.face(dot.spot);
      const van = m.get('van', () => m.car(['van', 'truck'], m.off(r, 4.6, 5), r.yaw, { paint: '#f4f1e8' })), guard = m.get('guard', () => m.actor('bouncer', m.off(base, 0, 6.4), in_ + PI)), cart = m.get('cart', () => m.prop('laundry', m.off(base, 2.2, 6.8), { yaw: r.yaw }));
      await m.scene({ at: m.off(r, 11.6, -6), yaw: in_ }, [
        { from: [-2, 1.4, -5], to: [-1, 1.7, -3.4], look: [2, 6, 30], lookTo: [4, 58, 60], fov: 58, free: true, wide: true, t: 3.6, music: 'heist', say: ['dot', 'Forty years I look at that building. It\'s a washboard.'] },
        S.close(dot, { t: 2.4, act: () => m.act(dot, 'point'), say: ['dot', 'That\'s not a bank. That\'s a building BEGGING for it.'] }),
        S.close(f, { side: -1, t: 2.4, act: () => m.act(f, 'talk'), say: ['fitzy', 'Okay. I made a plan. Step one. Take the money.'] }),
        S.two(dot, f, { t: 1.8, act: () => m.act(dot, 'shrug'), say: ['dot', 'What\'s step two?'] }),
        S.close(f, { d: 1.35, t: 1.8, say: ['fitzy', 'I ran out of napkin.'] }),
        S.two(dot, k, { side: -1, t: 2.8, act: () => { dot.face(k.spot); m.act(dot, 'talk'); }, say: ['dot', 'Mack, say you\'re the laundry. You already smell like somebody\'s sheets.'] }),
      ], { face: in_ });
      if (m.me.car) await m.hold(m.walk(m.off(r, 11.5, -2), in_)); m.free(k); m.drop('k'); dot.to?.(m.off(r, 8.6, 1.5)); m.music('tension');
      await m.use(guard, 'I\'m the laundry', { text: 'Talk to the guard', sub: 'On foot. Look like a man who folds.', r: 3.4, icon: 'person' }); guard.face(m.mine()); m.act(guard, 'talk');
      const i = await m.choose('fedguard', 'Laundry? Nobody told me about any laundry.', ['Look at the building.', 'The twenties have been up a stripper.', 'Your fly is down.']);
      m.act(guard, 'cheer'); m.chat([['fedguard', ['Eleven years. It\'s a WASHBOARD. I\'ve been guarding a WASHBOARD.', 'I KNEW they smelled like a Tuesday at the airport. Take \'em.', 'It\'s been down since March. You\'re the first one who cared.'][i]]]);
      await m.use(cart, 'Take the cart', { text: 'Take the laundry cart', sub: 'It is full of money. Act surprised by that.', r: 3, icon: 'cash' }); m.sfx('coin');
      m.each(() => { const a = m.me.yaw - m.here(P).turn; if (!m.me.car) cart.move(m.off(m.mine(), 0, 1.15, a), a + PI / 2); }); m.chat([['fitzy', 'Act natural. No. Not YOUR natural. Somebody else\'s.'], ['dot', 'Push with your hips, Mack! Jesus. No wonder you\'re single.']], .6);
      await m.go(m.off(van, 0, -3.9), { text: 'Roll it to the van', sub: 'Slowly. You are paid by the hour.', r: 3.6, foot: true, icon: 'cash' }); cart.hide(true);
      guard.face(van.spot); dot.face(guard.spot); f.to?.(m.off(van, 2, 0));
      await m.scene({ at: guard.spot, yaw: in_ + PI }, [
        S.close(guard, { t: 2.2, act: () => m.act(guard, 'phone'), say: ['fedguard', 'Hey, boss. Laundry was just here. Lovely ass. ...What do you mean, Thursdays?'] }),
        S.close(guard, { d: 1.25, side: -1, t: 1.6, music: 'chase', act: () => { m.act(guard, 'hands'); m.sfx('siren'); }, say: ['fedguard', 'Oh, I\'m so fucking fired.'] }),
      ], { face: r.yaw });
    },
    async m => {
      stock(m); const { r } = FED(m), s = SWAP(m); m.free(m.has('van'), m.has('cart'), m.has('guard'), m.has('dot'), m.has('f')); ['van', 'cart', 'guard', 'dot', 'f'].forEach(m.drop);
      m.v.cash = 1; await m.hold(m.mount(['van', 'truck'])); if (!m.again || !m.me.car) await m.hold(m.drive(m.off(r, 4.4, 6), r.yaw)); cash(m, WASH);
      m.chat([['fitzy', 'That\'s EVERY cop in Boston! Even the one on the boat! He can\'t get here!'], ['fitzy', 'The back door\'s a shower curtain, so drive NICE! And FAST! Nice and fast!'], ['dot', 'Don\'t lose the ones! I need the ones for the dryer!']], .4);
      await flee(m, { text: 'Get to the swap car', level: 5, until: () => m.go(s.spot, { text: 'Get to the swap car', sub: 'Congress Street. Smooth, or the cash flies out.', r: 13, slow: 9, car: true, keep: m.markAt, icon: 'car' }) }); m.onBump = null; m.v.half = m.v.cash;
    },
    async m => {
      stock(m); const { S } = m.cut, s = SWAP(m), law = m.law, y = s.yaw; law?.freeze?.(true); law?.hold?.(true); m.v.cash = max(.5, m.v.half || 1);
      const gt = m.get('gt', () => m.car(['storrow-gt'], m.off(s, 3, 9), y)), f = m.get('f3', () => m.actor('fitzy', m.off(s, 5.2, 7.4), y - PI / 2)), k = m.get('k3', () => m.actor('mack', m.off(s, 5, 5.6), y));
      await m.scene({ at: gt.spot, yaw: y }, [
        S.orbit({ on: gt, u: .7 }, { r: 5.6, h: 1.1, a: 40, b: -30, fov: 40, t: 3, wide: true, music: 'heist', say: ['fitzy', 'There she is. The Storrow GT. I need a minute alone with it.'] }),
        S.two(f, k, { side: -1, t: 2.6, act: () => { f.face(k.spot); k.face(f.spot); m.act(f, 'talk'); }, say: ['fitzy', 'Don\'t fall in love. It\'s a one-night thing. You can\'t afford her till tomorrow.'] }),
        S.close(f, { t: 2, act: () => m.act(f, 'point'), say: ['fitzy', 'Ass in the seat, cash in the trunk. Not the other way, that was ONE time.'] }),
      ], { face: y });
      m.free(gt, f, k); ['gt', 'f3', 'k3'].forEach(m.drop); await m.hold(m.mount(['storrow-gt', 'interceptor'])); await m.hold(m.drive(m.off(s, 3, 9), y)); law?.freeze?.(false); law?.disguise?.('swap'); m.sfx('engine-start');
      cash(m, WASH.map(([x, u, , t]) => [x, u - .25, -2.05, t])); m.chat([['fitzy', 'Five stars, Mack! That\'s the best review we ever got!'], ['fitzy', 'You feel that? That\'s nine hundred horses and my balls leaving my body!'], ['fitzy', 'Helicopter! Get under something! A bridge! A priest! Anything!']], 1.2);
      await flee(m, { text: 'Lose every cop in Boston', level: 5, sub: 'Outrun them, then get out of sight.', hid: 'They lost you. Stay out of the circle.' }); m.onBump = null; m.v.home = m.v.cash; m.sfx('cheer');
    },
    async m => {
      stock(m); m.v.cash = max(.4, m.v.home || 1); cash(m, WASH.map(([x, u, , t]) => [x, u - .25, -2.05, t])); m.music('heist'); const n = m.road(NANA(m));
      m.chat([['fitzy', 'We robbed the FED. I\'m gonna throw up. I\'m gonna throw up in a HAT.'], ['fitzy', 'I just looked. Step two was on the back of the napkin.'], ['fitzy', 'It says "don\'t".']], 1);
      await m.go(n.spot, { text: 'Take the cash to Nana\'s', sub: 'North End. Still smooth.', r: 12, slow: 5, car: true, leash: 3, keep: m.markAt }); m.onBump = null; m.meter('cash', null); m.v.end = m.v.cash;
    },
    async m => {
      stock(m); const { S } = m.cut, n = NANA(m), side = m.yawTo(n, m.road(n).spot), base = { spot: n, yaw: side }, q = m.v.end || 1; m.style = { score: clamp((q - .25) / .6, 0, 1), label: 'Cash that made it', text: `${Math.round(q * 100)}%` };
      const rope = m.get('rope', () => m.prop('clothesline', m.off(base, 0, 1.1), { yaw: side })), dot = m.get('dot2', () => m.actor('dot', m.off(base, .7, 2), side)), f = m.get('f4', () => m.actor('fitzy', m.off(base, -.7, 3.3), side + PI)), k = m.get('k4', () => m.actor('mack', m.off(base, 1, 3.6), side + PI)); void rope; f.face(dot.spot); k.face(dot.spot); dot.face(f.spot);
      await m.scene(base, [
        { from: [-1.6, 1.9, 4.4], to: [1.2, 1.9, 3.8], look: [0, 1.8, 0], fov: 46, wide: true, t: 3, music: 'comedy', say: ['fitzy', 'Nana. Where\'s the money. Why is there a clothesline.'] },
        S.close(dot, { t: 2.2, act: () => m.act(dot, 'shrug'), say: ['dot', 'I washed it. It was filthy. You know where that\'s BEEN?'] }),
        S.close(f, { side: -1, t: 2, act: () => m.act(f, 'hands'), say: ['fitzy', 'You LAUNDERED it?!'] }),
        S.close(dot, { side: -1, t: 2.4, act: () => m.act(dot, 'talk'), say: ['dot', 'Warm. With bleach. What am I, an animal?'] }),
        S.close(f, { d: 1.4, t: 2.4, say: ['fitzy', 'Ben Franklin\'s GONE, Nana. It\'s just a wig and a boner for France.'] }),
        S.two(dot, k, { t: 2.8, act: () => { dot.face(k.spot); m.act(dot, 'point'); }, say: ['dot', 'Eighty grand came out clean, Mack. Go buy that stupid blue car.'] }),
        S.close(dot, { d: 1.3, t: 2, say: ['dot', 'I\'m keeping the quarters. And the vibrating dryer.'] }),
      ], { face: side + PI });
    },
  ],
};

const BEACON = m => m.road(cm(159, -247)), CHARLES = m => m.road(bb(861, -376));

const shill = {
  id: 'shill', title: 'Beacon Shill', by: 'fitzy', icon: 'lock', after: ['ramraid'], at: m => m.off(BEACON(m), -8.4, -4), pitch: 'A man from Quincy wants a secret file. He is smarter than you. Low bar.', par: [270, 420], clean: [9, 20], pay: 22000, tod: 'golden',
  moral: 'Steve is expected back from lunch any minute.', unlock: { id: 'kenny', text: 'Kenny Lau has your number now. You did not give it to him.' },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, r = BEACON(m), y = r.yaw, north = y - PI / 2, base = { spot: m.off(r, -9, 0), yaw: north }, ken = m.get('ken', () => m.actor(KENNY, m.off(r, -9.6, 1.4), north, { hold: 'phone' })), f = m.get('f', () => m.actor('fitzy', m.off(r, -9.6, -1.2), y)), k = m.get('k', () => m.actor('mack', m.off(r, -8.2, -1.2), y));
      if (m.game.host.tod.mode === 'night') m.dark('golden'); ken.face(f.spot); f.face(ken.spot); k.face(ken.spot);
      const door = m.off(r, -26, 0), desk = m.get('desk', () => m.prop('crate', door, { yaw: y })), file = m.get('file', () => m.prop('folder', door, { yaw: y, y: .82, bob: .05, spin: .6, scale: 1.3 })); void desk;
      const g1 = m.get('g1', () => m.actor('cop', m.off(r, -16, -9), y)), g2 = m.get('g2', () => m.actor('cop2', m.off(r, -20, 8), y + PI)), g3 = m.get('g3', () => m.actor('cop3', m.off(r, -28, 6), y + PI / 2));
      await m.scene(base, [
        { from: [5, 1.6, -4], to: [3, 1.7, -3], look: [0, 6, 30], lookTo: [0, 9, 30], fov: 52, free: true, wide: true, t: 2.8, music: 'heist', say: ['fitzy', 'That\'s the spy? He looks like a divorced sailboat.'] },
        S.close(ken, { t: 2.6, say: ['kenny', 'I\'m not a spy. I\'m from Quincy. That\'s worse.'] }),
        S.two(f, ken, { t: 1.8, act: () => m.act(f, 'talk'), say: ['fitzy', 'What\'s with the three phones?'] }),
        S.close(ken, { side: -1, t: 2.6, act: () => m.act(ken, 'phone'), say: ['kenny', 'Clients. Cops. Your mother. The third one never stops vibrating.'] }),
        S.two(ken, k, { side: -1, t: 2.6, act: () => { ken.face(k.spot); m.act(ken, 'talk'); }, say: ['kenny', 'In there is the file on why nothing in this state ever gets fixed.'] }),
        S.close(f, { t: 1.8, act: () => m.act(f, 'shrug'), say: ['fitzy', 'I could\'ve told you that for free.'] }),
        S.close(ken, { d: 1.4, t: 1.6, act: () => ken.face(f.spot), say: ['kenny', 'You did. I billed you.'] }),
        S.close(ken, { t: 2.8, act: () => ken.face(k.spot), say: ['kenny', 'Go in slowly. If you look useless, they\'ll assume you were elected.'] }),
      ], { face: north });
      if (m.me.car) await m.hold(m.walk(m.off(r, -7.4, -2.6), north)); m.music('tension');
      m.patrol(g1, [m.off(r, -16, 9), m.off(r, -16, -9)], { speed: 1.2 }); m.patrol(g2, [m.off(r, -20, -8), m.off(r, -20, 8)], { speed: 1 }); m.patrol(g3, [m.off(r, -28, -5), m.off(r, -28, 6)], { speed: .8, rest: 3 });
      const eyes = m.sneak([g1, g2, g3], { range: 8, half: .58, rate: .6, label: 'Suspicion', excuse: () => abs(m.me.speed) < .3 ? .85 : 0, why: 'Caught. You looked like you were getting something done.' });
      m.each(() => { if (eyes.value > .3) m.bark('kenny', ['Stop. Slouch. Perfect. You could run for governor.', 'Freeze. Look at your phone. Now sigh. You\'re a senator.'], 8); });
      m.chat([['kenny', 'If they look, stand still. Standing still is most of the job in there.'], ['fitzy', 'Don\'t touch anything! Last guy who touched something got indicted!']], 1);
      await m.use(file, 'Steal the file', { text: 'Steal the secret file', sub: 'Being looked at? Stand still.', r: 2.8, icon: 'lock' }); file.hide(true); m.sfx('coin');
      m.chat([['kenny', 'Now walk. Don\'t run. Nobody runs in there. That\'s the whole problem.']]);
      await m.go(m.off(r, -6.4, 4), { text: 'Walk out to Kenny', sub: 'Being looked at? Stand still.', r: 4, foot: true }); eyes.off();
    },
    async m => {
      const r = BEACON(m), y = r.yaw; ['ken', 'f', 'k', 'g1', 'g2', 'g3', 'file', 'desk'].forEach(m.drop); await m.hold(m.mount(['interceptor', 'police'])); if (!m.again || !m.me.car) { const l = m.lane(r.spot, y + PI); await m.hold(m.drive(l.spot, l.yaw)); }
      m.chat([['fitzy', 'GO GO GO! Whose car IS this?!'], ['kenny', 'Police auction. Tonight they get to chase their own receipt.'], ['fitzy', 'How are you so CALM?!'], ['kenny', 'I already know how this ends. You owe me money.']], .4);
      m.each(() => { if (m.law?.level) m.bark('kenny', ['I\'m on a call. Crash quietly.', 'You drive like you finish. Early, and into a wall.', 'I\'ve added a line to your invoice. It just says "why".', 'Fitzy, breathe. Through the nose. You sound like my third phone.'], 11); });
      await flee(m, { text: 'Lose the cops', level: 3, sub: 'Kenny is on a call. Break their line of sight.' }); m.sfx('cheer', { vol: .5 });
    },
    async m => {
      const c = CHARLES(m); m.music('heist'); m.chat([['kenny', 'Charles Street. A man is meeting us with a bag. He thinks it was his idea.'], ['fitzy', 'He\'s freaking me out, Mack. He hasn\'t sweat ONCE. In LINEN.'], ['kenny', 'I sweat on Thursdays. It\'s in the spreadsheet.']], 1);
      await m.go(c.spot, { text: 'Drive Kenny to Charles Street', sub: 'He has a meeting. Of course he does.', r: 11, slow: 5, car: true, keep: m.markAt });
    },
    async m => {
      stock(m); const { S } = m.cut, c = CHARLES(m), y = c.yaw; if (m.me.car) await m.hold(m.drive(m.off(c, 2, -5), y)); const ken = m.get('ken2', () => m.actor(KENNY, m.off(c, 8.4, 8), y - PI / 2, { hold: 'phone' })), f = m.get('f2', () => m.actor('fitzy', m.off(c, 8.2, 6), y)), k = m.get('k2', () => m.actor('mack', m.off(c, 6.8, 6.6), y)), aide = m.get('aide', () => m.actor('banker', m.off(c, 7, 9.8), y + PI, { hold: 'bag' }));
      ken.face(f.spot); f.face(ken.spot); k.face(ken.spot); aide.face(ken.spot);
      const paper = m.get('paper', () => jot(m, ken, ['TOUCH NOTHING.', 'BACK FROM LUNCH', 'IN 10 MIN.', 'STEVE, 1986']));
      await m.scene({ at: m.off(c, 7.6, 7.6), yaw: y }, [
        S.close(f, { t: 2.2, music: 'comedy', act: () => m.act(f, 'hands'), say: ['fitzy', 'Open it! It\'s aliens. It\'s gotta be aliens. Or tits.'] }),
        S.close(ken, { t: 2, act: () => m.act(ken, 'idle'), say: ['kenny', 'It\'s one sticky note.'] }),
        { ...paper.shot, t: 3.4, say: ['kenny', '"Touch nothing. Back from lunch in ten minutes. Steve. 1986."'] },
        S.close(f, { side: -1, d: 1.4, t: 2, act: () => paper.hide(), say: ['fitzy', 'FORTY YEARS?! What did he ORDER?!'] }),
        S.two(ken, aide, { t: 2.4, act: () => { ken.face(aide.spot); m.act(ken, 'talk'); }, say: ['kenny', 'Good evening. I found your file. Sixty-six thousand.'] }),
        S.close(aide, { t: 2.4, act: () => m.act(aide, 'cheer'), say: ['aide', 'Oh, thank God. Sixty-six? I brought seventy. I panicked.'] }),
        S.two(f, k, { side: -1, t: 2.6, act: () => { f.face(aide.spot); m.act(f, 'point'); }, say: ['fitzy', 'We STOLE that from you! Ten minutes ago! Mack is STANDING here!'] }),
        S.close(aide, { side: -1, t: 2.2, act: () => m.act(aide, 'wave'), say: ['aide', 'Steve\'ll be so relieved. He\'s due back any minute.'] }),
        S.two(ken, k, { t: 2.4, act: () => { ken.face(k.spot); m.act(ken, 'talk'); }, say: ['kenny', 'Twenty-two for you. Don\'t thank me. It\'s on the invoice.'] }),
        S.close(f, { t: 1.8, act: () => f.face(ken.spot), say: ['fitzy', 'I thought you were a fucking idiot.'] }),
        S.close(ken, { d: 1.35, t: 2.2, act: () => ken.face(f.spot), say: ['kenny', 'Everybody does. That\'s nineteen hundred an hour.'] }),
      ], { face: y });
    },
  ],
};

const MEMORIAL = m => m.road(kd(-160, 466)), LAB = m => m.road(kd(65, 141));
const LOVE = ['HONK. THAT MEANS I LOVE YOU IN TRUCK.', 'HEY BABY. WHAT IS YOUR TORQUE.', 'I WOULD LIKE TO SEE YOUR UNDERCARRIAGE. MEDICALLY.', 'NICE EXHAUST. WHO DOES YOUR PIPES.', 'SHE BLINKED. BOTH SIDES. SHE WANTS ME.'];

function lust(m) {
  let next = 7, near = 0, i = 0; const show = () => m.meter('honks', { label: 'Cars hit on', value: m.v.honks / 6, text: String(m.v.honks), tone: m.v.honks > 2 ? 'bad' : 'good' }); show();
  m.button('eyes', { label: 'Cover his eyes', when: () => near > 0, run: () => { near = 0; next = 9 + random() * 5; m.sfx('door', { vol: .5 }); m.bark('gerald', ['WHO TURNED OFF THE LIGHTS. IS THIS A CLUB.', 'I CAN STILL SMELL HER. SHE IS A DIESEL.', 'UNHAND ME. SHE HAD FOUR DOORS.'], 1); } });
  m.each(dt => {
    if (m.cut.on || !m.me.car || m.bot) return;
    if (near > 0) { if ((near -= dt) <= 0) { next = 8 + random() * 5; m.v.honks++; show(); m.sfx('horn'); m.sfx('honk', { vol: .8 }); m.chat([['gerald', LOVE[i++ % LOVE.length]]], 0); if (m.law?.level) m.law.crime?.('story', m.mine(), { level: 3 }); } return; }
    if ((next -= dt) < 0 && abs(m.me.speed) > 4) { near = 3.4; m.sfx('phone', { vol: .5 }); m.toast('Gerald likes that car!', { tone: 'bad', ms: 1600 }); }
  });
}
const RIDE = [[0, 1.5, -.7, 0]];

const mass = {
  id: 'mass', title: 'Mass Destruction', by: 'prof', icon: 'heart', after: ['ramraid'], at: m => m.off(MEMORIAL(m), 8, 0), pitch: 'Break the professor\'s robot out of MIT. It keeps trying to fuck the cars.', par: [250, 390], clean: [8, 18], pay: 15000, tod: 'golden',
  moral: 'Gerald and the parking meter are taking it one hour at a time.', unlock: { id: 'gerald', text: 'Gerald says hi. Not to you. To your car.' },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, r = MEMORIAL(m), y = r.yaw, in_ = y + PI / 2, base = { spot: m.off(r, 15, 0), yaw: in_ }; if (m.game.host.tod.mode === 'night') m.dark('golden');
      const prof = m.get('prof', () => m.actor('prof', m.off(base, 1.1, 0), in_)), f = m.get('f', () => m.actor('fitzy', m.off(base, -1, .3), in_)), k = m.get('k', () => m.actor('mack', m.off(base, -.1, -1.4), in_)), spot = m.off(base, 2, 34), bot = m.get('bot', () => m.prop('gerald', spot, { yaw: in_ + PI }));
      const g1 = m.get('g1', () => m.actor('cop', m.off(base, -6, 24), y)), g2 = m.get('g2', () => m.actor('cop2', m.off(base, 8, 31), y + PI)), g3 = m.get('g3', () => m.actor('cop3', m.off(base, -7, 13), y)); prof.face(f.spot); f.face(prof.spot);
      await m.scene(base, [
        { from: [-3, 1.5, -6], to: [-2, 1.8, -4.6], look: [2, 5, 30], lookTo: [2, 12, 60], fov: 52, free: true, wide: true, t: 3, music: 'heist', say: ['prof', 'MIT. The greatest minds on Earth. And they arrested my robot.'] },
        S.two(prof, f, { t: 2.4, act: () => m.act(prof, 'talk'), say: ['prof', 'Gerald was built to find tumors. He found a hatchback.'] }),
        S.close(f, { t: 1.8, act: () => m.act(f, 'shrug'), say: ['fitzy', 'What\'s he in for?'] }),
        S.close(prof, { side: -1, t: 2.4, act: () => m.act(prof, 'hands'), say: ['prof', 'The dean\'s car. They had to use a hose.'] }),
        { from: { on: bot, r: 1.6, u: 1.3, f: 3 }, to: { on: bot, r: .8, u: 1.4, f: 2.2 }, look: { on: bot, u: 1.1 }, fov: 38, t: 3, music: 'comedy', act: () => m.sfx('honk', { vol: .5 }), say: ['gerald', 'HELLO. IS THAT A TRAILER HITCH OR ARE YOU HAPPY TO SEE ME.'] },
        S.close(f, { d: 1.4, t: 2.4, say: ['fitzy', 'Smartest college in the world. They built a horny toaster.'] }),
      ], { face: in_ });
      if (m.me.car) await m.hold(m.walk(m.off(base, 0, 1), in_)); m.music('tension');
      m.patrol(g1, [m.off(base, 7, 24), m.off(base, -6, 24)], { speed: 1.2 }); m.patrol(g2, [m.off(base, -6, 31), m.off(base, 8, 31)], { speed: 1 }); m.patrol(g3, [m.off(base, 8, 13), m.off(base, -7, 13)], { speed: 1.1 });
      const eyes = m.sneak([g1, g2, g3], { range: 9, half: .6, rate: .8, label: 'Campus police', why: 'Campus police got you. They have a STUN gun and a master\'s degree.' });
      await m.use(bot, 'Unplug Gerald', { text: 'Break Gerald out', sub: 'On foot. Stay out of the red.', r: 2.8, icon: 'heart' }); m.sfx('boost', { vol: .4 }); m.chat([['gerald', 'I AM BEING STEALTHY. MY FAN IS LOUD BECAUSE I AM NERVOUS.'], ['gerald', 'THAT GOLF CART HAS BEEN AROUND.']], 1);
      m.each(dt => { const d = m.gap(bot, m.mine()), a = m.yawTo(bot, m.mine()); if (d > 1.7) bot.move(m.off({ spot: bot.spot, yaw: a }, 0, min(d - 1.6, (d > 7 ? 9 : 5.5) * dt)), a); });
      await m.go(m.off(r, 7.5, 0), { text: 'Sneak Gerald to the street', sub: 'He rolls behind you. He is not subtle.', r: 4.5, foot: true, icon: 'car' }); eyes.off(); m.sfx('star');
    },
    async m => {
      stock(m); const r = MEMORIAL(m); ['prof', 'f', 'k', 'bot', 'g1', 'g2', 'g3'].forEach(m.drop); if (!m.again || !m.me.car) { await m.hold(m.mount(['southie-smidge', 'brattle-minnow'])); const l = m.lane(r.spot, r.yaw + PI); await m.hold(m.drive(l.spot, l.yaw)); }
      m.v.honks = 0; carry(m, 'gerald', RIDE, .8); lust(m); m.chat([['fitzy', 'He\'s on the ROOF! Why is he on the ROOF?!'], ['gerald', 'I LIKE TO BE ON TOP.'], ['fitzy', 'When he sees a car he likes, cover his eyes or he HONKS!']], .4);
      await flee(m, { text: 'Lose campus police', level: 3, sub: 'Cover his eyes, or he honks and they hear it.' }); m.v.had = m.v.honks;
    },
    async m => {
      stock(m); m.v.honks = m.v.had || 0; m.music('heist'); carry(m, 'gerald', RIDE, .8); lust(m); const l = LAB(m); m.chat([['fitzy', 'We did it. We freed the horniest thing at MIT. And that\'s a LIST.'], ['gerald', 'I HAVE NEVER BEEN THIS FAR FROM THE DEAN\'S CAR.']], 1);
      await m.go(l.spot, { text: 'Take Gerald to the lab', sub: 'Ames Street. Keep covering his eyes.', r: 10, slow: 5, car: true, keep: m.markAt }); m.v.sum = m.v.honks; m.meter('honks', null);
    },
    async m => {
      stock(m); const { S } = m.cut, l = LAB(m), y = l.yaw, bot = m.get('bot2', () => m.prop('gerald', m.off(l, 4.4, 6), { yaw: y + PI })), prof = m.get('prof2', () => m.actor('prof', m.off(l, 5.6, 7.6), y + PI)), f = m.get('f2', () => m.actor('fitzy', m.off(l, 3.2, 8), y + PI)), k = m.get('k2', () => m.actor('mack', m.off(l, 4.4, 8.8), y + PI)), n = m.v.sum || 0; m.style = { score: clamp(1 - n / 6, 0, 1), label: 'Cars hit on', text: String(n) };
      const shot = (o, d = 2.4) => ({ from: { on: bot, r: -1.1, u: 1.3, f: d + .6 }, to: { on: bot, r: -.7, u: 1.35, f: d }, look: { on: bot, u: 1.15 }, fov: 38, ...o });
      await m.scene({ at: bot.spot, yaw: y + PI }, [
        shot({ t: 3, music: 'comedy', act: () => m.sfx('honk', { vol: .4 }), say: ['gerald', 'CAR. I HAVE BEEN ON TOP OF YOU FOR ELEVEN MINUTES. WE SHOULD TALK.'] }),
        S.close(prof, { t: 2.2, act: () => { prof.face(bot.spot); m.act(prof, 'point'); }, say: ['prof', 'Gerald! You are ENGAGED!'] }),
        shot({ t: 3, say: ['gerald', 'SHE IS A PARKING METER, PROFESSOR. SHE TAKES EVERYTHING I HAVE.'] }, 2),
        S.close(prof, { side: -1, t: 2.6, act: () => { prof.face(k.spot); m.act(prof, 'talk'); }, say: ['prof', 'Fifteen thousand. It\'s grant money. It was for curing something. I forget.'] }),
        S.close(f, { t: 2.4, act: () => m.act(f, 'shrug'), say: ['fitzy', 'You built a thing that\'s broke, horny and yells at cars. That\'s just my dad.'] }),
      ], { face: y });
    },
  ],
};

export const HEISTS = [ramraid, shill], LATER = [mass, laundry];
