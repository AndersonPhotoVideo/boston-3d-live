import { clamp } from './story-kit.js';
import { createHouse } from './story-house.js';
import { NANA } from './story-one.js';
import { cast as face, face as art } from './ui-faces.js';

const { PI, abs, sin, cos, max, min, random } = Math;
const at = k => (x, z) => ({ k, x, z }), kd = at('kendall'), ct = at('chinatown'), se = at('seaport'), cm = at('common'), bb = at('backbay');

face('camper', 'Guy In Line', '#3f7fbf', 'jogger'); face('camper2', 'Girl In Line', '#a04f9f', () => LONG()); face('shop', 'Micro Centah', '#c0392b', 'clerk'); face('frames', 'xX_Tanner_Xx', '#5a3fbf', () => art('someone').replace(/^<svg[^>]*>|<\/svg>$/g, '').replaceAll('#4a2d1c', '#17120f').replaceAll('#c98d62', '#f1c9ab')); face('fedguard', 'Fed Security', '#33465f', 'guard'); face('aide', 'State House Aide', '#7a5a2f', 'banker'); face('guide', 'Tour Guide', '#a0522d', 'clerk'); face('chair', 'The Speaker', '#5b2f1b', 'banker'); face('gerald', 'Gerald', '#2f9ea8', () => GERALD); face('kenny', 'Kenny Lau', '#2f7a5a', () => LAU);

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
  make.mobile = () => [box(.17, .022, .34, 0, .011, 0, '#17191d'), box(.15, .004, .3, 0, .024, 0, '#7fe0ff'), box(.09, .005, .05, 0, .026, -.06, '#ff3b30'), box(.09, .005, .05, 0, .026, .07, '#58d06a')];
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

const SPOTS = [[19.6, 11.8], [19.6, 8.6], [18.3, 9.2], [14.9, 9.2], [12.8, 8], [10.2, 8], [8.6, 3], [8.6, -3], [0, 8], [0, 3], [0, -2.4], [-8.6, 8], [-8.6, 3], [-8.6, -3], [6.4, -4.6], [-6.4, -4.6], [0, 10.8], [4.2, 8], [-4.2, 8], [3.6, -3.4], [-3.6, -3.4],
  [6.4, -8.6], [-6.4, -8.6], [8.4, -10.3], [12.2, -10.3], [-8.4, -10.3], [-12.2, -10.3], [6.4, -14], [6.4, -20], [6.4, -26], [-6.4, -14], [-6.4, -20], [-6.4, -26], [11.9, -14], [11.9, -19], [11.9, -24], [12, -28.4], [-11.9, -14], [-11.9, -19], [-11.9, -24], [-12, -28.4], [8.8, -24.1], [8.8, -16.1], [-8.8, -24.1], [-8.8, -16.1], [8.8, -28.1], [-8.8, -28.1], [2.6, -27.6], [-2.6, -27.6], [0, -28.6], [0, -31],
  [0, -33.4], [4.4, -36], [6.6, -40.5], [4.4, -45], [0, -47], [-4.4, -45], [-6.6, -40.5], [-4.4, -36], [8.8, -40.5], [-8.8, -40.5],
  [-11.4, -40.5], [-13.6, -40.5], [-16, -40.5], [-19, -40.5], [-22, -40.5], [-24.2, -40.5], [-13, -41.6], [-13, -43.3], [-15.8, -43.3], [-18.6, -43.3], [-18.6, -41.6], [-13.8, -39.2], [-13.7, -37.2], [-19.4, -39.2], [-19.4, -37.2], [-18, -36.5], [-26.2, -40.5], [-28, -39.2], [-28.4, -41.8],
  [9.9, -40.5], [11.8, -40.5], [11.8, -35.4], [12.1, -32.2], [12.1, -30.4], [11.8, -46], [16, -32.4], [20.3, -32.7], [20.3, -37]];
const EAST = PI / 2, WEST = -PI / 2, ROUND = [[0, -34.2], [-4.4, -36.1], [-6.3, -40.5], [-4.4, -44.9], [0, -46.8], [4.4, -44.9], [6.3, -40.5], [4.4, -36.1]].map(p => [...p, undefined, 0]);

async function hall(m, x, z, yaw, force) {
  stock(m); m.free(m.v.crew || []); m.v.crew = []; const h = createHouse(m, 'statehouse', { nodes: SPOTS, level: .6 }), log = o => { m.v.crew.push(o); return o; }, { actor, prop } = h;
  h.actor = (...a) => log(actor(...a)); h.prop = (...a) => log(prop(...a)); if (force || m.again || !h.on) await h.stand(x, z, yaw, 'hooker'); h.lock('You left. Without the file. Most of them do that at two o\'clock.'); return h;
}
function creep(m, h, guards, { tour, safe, range = 8.5, rate = .62 } = {}) {
  const inside = () => safe && h.mine()[0] > safe[0] && h.mine()[0] < safe[2] && h.mine()[1] > safe[1] && h.mine()[1] < safe[3];
  const eyes = m.sneak(guards, { range, half: .56, rate, label: 'Suspicion', excuse: () => inside() || h.hides(tour) ? 1 : abs(m.me.speed) < .3 ? .85 : 0, why: 'Caught. You looked like you were getting something done.' });
  m.each(() => { if (eyes.value > .3) m.bark('kenny', ['Stop. Slouch. Perfect. You could run for governor.', 'Freeze. Look at your phone. Now sigh. You\'re a senator.'], 8); for (const g of guards) if (g.a.hp < g.a.most) m.fail('You hit a cop in the State House. It\'s a bill now. It passed.', 'cop'); });
  let left = 0, at = null, ring = 0, brick = null;
  m.button('buzz', { label: 'Throw the phone', near: .9, cool: 13, icon: 'phone', run: () => {
    at = h.ahead(9); left = 7.5; ring = 0; m.sfx('whoosh', { vol: .4 }); m.free(brick); brick = h.prop('mobile', at[0], at[1], { y: .02 }); const n = h.lure(guards, at, { reach: 13, time: 6, look: a => a.play(random() < .5 ? 'shrug' : 'laugh') });
    if (n) m.bark('cop', ['Hello? Is somebody\'s pants ringing?', 'It\'s warm. Why is it WARM?', 'It says "Mommy, 40 missed calls". I\'m not touching that.'], 3); else m.bark('kenny', ['Nobody\'s close enough. You just threw my phone at a building.'], 3);
  } });
  m.each(dt => { if (left <= 0) return; left -= dt; if ((ring -= dt) <= 0) { ring = 1.5; m.sfx('phone', { at: h.at(...at), vol: .8 }); } if (left <= 0) { m.free(brick); brick = null; } });
  return eyes;
}

const shill = {
  id: 'shill', title: 'Beacon Shill', by: 'fitzy', icon: 'lock', after: ['ramraid'], at: m => m.off(BEACON(m), -8.4, -4), pitch: 'A man from Quincy wants a secret file. He is smarter than you. Low bar.', par: [300, 450], clean: [9, 20], pay: 22000, tod: 'golden',
  moral: 'Steve is expected back from lunch any minute.', unlock: { id: 'kenny', text: 'Kenny Lau has your number now. You did not give it to him.' },
  end(m) { m.indoors(null); const I = m.game.host.inside; if (I.place?.id === 'statehouse') I.leave('front'); },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, r = BEACON(m), y = r.yaw, north = y - PI / 2, base = { spot: m.off(r, -9, 0), yaw: north }, ken = m.get('ken', () => m.actor(KENNY, m.off(r, -9.6, 1.4), north, { hold: 'phone' })), f = m.get('f', () => m.actor('fitzy', m.off(r, -9.6, -1.2), y)), k = m.get('k', () => m.actor('mack', m.off(r, -8.2, -1.2), y));
      if (m.game.host.tod.mode === 'night') m.dark('golden'); ken.face(f.spot); f.face(ken.spot); k.face(ken.spot);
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
      if (m.me.car) await m.hold(m.walk(m.off(r, -7.4, -2.6), north)); m.drop('k'); m.music('tension'); const door = cm(177.2, -318), inside = m.game.host.inside;
      m.chat([['kenny', 'Use the side door. It\'s called the General Hooker Entrance. That is the real name.'], ['fitzy', 'HA! So you go in the front, or...'], ['kenny', 'They\'ve heard it. All of them. Since 1903.']], .8);
      m.goal('Go in the side door', 'Behind the horse. Look official.'); m.mark(door, { r: 1.6, icon: 'lock' }); await m.until(() => inside.on || m.far(door) < 2.4, { kind: 'go', spot: door, thing: door, r: 2.4, foot: true }); m.unmark();
    },
    async m => {
      const { S } = m.cut, h = await hall(m, 19.6, 10.9, 0, true), cop = h.actor('cop2', 14.3, 10.5, EAST); m.music('tension');
      m.chat([['kenny', 'Smile like you\'ve never read a bill.']], .5);
      await h.walk([18, 9.2], { text: 'Go through security', sub: 'Act like you have a meeting', r: 1.1 }); m.sfx('deny');
      const k = h.actor('mack', 18.1, 9.2, WEST), stuff = [['duck', 15.3, 6.86, .5], ['vape', 15.62, 6.98, 1.4], ['gnome', 15.5, 6.74, .42], ['gnome', 15.36, 7.06, .36], ['mobile', 15.68, 6.8, .62]].map(([n, x, z, scale], i) => h.prop(n, x, z, { y: .87, scale, yaw: i }));
      cop.face(k.spot);
      await m.scene({ at: h.at(16.6, 9.2), yaw: h.turn }, [
        S.close(cop, { t: 2.2, act: () => m.act(cop, 'talk'), say: ['cop', 'Pockets. Everything out. EVERYTHING.'] }),
        { from: [-2.2, 1.75, .9], to: [-1.7, 1.55, 1.15], look: [-1.15, .92, 2.3], fov: 40, free: true, t: 2.8, say: ['cop', 'One vape. One duck. A gnome. A smaller gnome. And whose phone is this?'] },
        S.close(cop, { side: -1, t: 2.4, act: () => m.act(cop, 'shrug'), say: ['cop', 'Why won\'t it stop vibrating? Where has this BEEN?'] }),
        { from: [-.9, 1.7, -3.5], to: [-.6, 1.65, -3.3], look: [-.45, 1.35, -.4], fov: 50, wide: true, free: true, t: 2, act: () => m.act(k, 'shrug'), say: ['fitzy', 'Say it\'s medical! Mack, say it\'s MEDICAL!'] },
        S.close(cop, { d: 1.4, t: 2.4, act: () => m.act(cop, 'idle'), say: ['cop', 'Nope. Not on my pay. Go on through. Enjoy democracy.'] }),
      ], { face: WEST + h.turn });
      m.free(k, stuff); cop.face(m.me); m.chat([['kenny', 'That\'s my third phone. Throw it and I\'ll call it. They can\'t help themselves.']], .2);
      await h.walk([13.6, 8.6], { text: 'Walk on through', sub: 'Slowly. You have a meeting.', r: 1.3 });
      m.goal('Stand still', 'Like a senator. Do nothing.'); m.chat([['kenny', 'If they look, stand still. Standing still is most of the job in there.']], .1); let t = 0;
      await m.until(dt => { t = clamp(t + (abs(m.me.speed) < .3 ? dt : -dt * 2), 0, 2.6); m.meter('idle', { label: 'Looking useless', value: t / 2.6, tone: 'good' }); return t >= 2.6; }, { kind: 'still' }); m.meter('idle', null); m.sfx('coin');
      await m.talk([['cop', 'Oh, shit. Sorry, Senator. Didn\'t recognize you awake.']]); await h.walk([10.4, 8], { text: 'Go into Doric Hall', sub: 'Columns block their view', r: 1.2 });
    },
    async m => {
      const h = await hall(m, 10.6, 8, WEST); m.music('tension');
      const guards = [h.guard('cop', [[0, 9.4], [0, -2.6]], { speed: 1.2 }), h.guard('cop3', [[7.4, -26.4], [7.4, -12]], { speed: 1.1, rest: 2.2 }), h.guard('cop2', [[2.8, -27.8], [-2.8, -27.8]], { speed: .9, rest: 2.4 })];
      const tour = h.ring([[-3, 4], [-3.4, -3.6, 0, .7], [-6.4, -4.8, 0, .6], [-6.4, -9.6, 0, .7], [-6.4, -19, 5], [-5.2, -26.2, .1], [0, -29, 0, .7], [0, -33.6, 6]], 5, { who: ['stylist', 'tourist', 'student', 'jogger2', 'local'], rest: m.again ? 9 : 14 }); tour.loop = true;
      const eyes = creep(m, h, guards, { tour }), talk = ['The stairs cost more than the schools. They\'re very good stairs.', 'Do not touch the flags. Or each other. KEVIN.'];
      tour.onStop = i => { if (m.gap(tour.list[0].a, m.mine()) < 16) m.bark('guide', [talk[i > 5 ? 1 : 0]], 6); };
      m.chat([['guide', 'This is Doric Hall. Ten columns. None of them has ever done a thing. They have tenure.'], ['kenny', 'A tour group. Get in the middle. Nobody has ever looked at a tourist on purpose.']], .8); let hid = false;
      m.each(() => { if (h.hides(tour) && !hid) { hid = true; m.toast('Blending in. Stay with them.', { icon: 'star', ms: 2600 }); } if (h.hides(tour) && eyes.value < .1) m.bark('fitzy', ['Ask where the bathroom is! Tourists always gotta piss!', 'You blend right in. You look lost and overcharged.'], 16); });
      const goal = [0, -31.8]; let past = false; await h.walk(() => { past ||= tour.at > 5 || h.mine()[1] < -26; return past ? goal : tour.mid; }, { done: () => Math.hypot(h.mine()[0], h.mine()[1] + 31.8) < 1.7 || h.mine()[1] < -31 && abs(h.mine()[0]) < 2, text: 'Sneak to the Hall of Flags', sub: 'Hide in the tour group', r: 1.7 }); eyes.off();
    },
    async m => {
      const h = await hall(m, 0, -31.6, 0); m.music('tension'); const guards = [h.guard('cop', ROUND, { speed: 1.3, rest: 0, shift: 1 }), h.guard('cop2', ROUND, { speed: 1.3, rest: 0, shift: 5 })], eyes = creep(m, h, guards, { range: 7.5 });
      m.chat([['kenny', 'They walk in circles all day. It\'s the most honest thing in the building.']], .4);
      await h.walk([-11, -40.5], { text: 'Cross the Hall of Flags', sub: 'Stay behind a guard. Go left.', r: 1.4 }); eyes.off();
    },
    async m => {
      const h = await hall(m, -10.6, -40.5, WEST); m.music('tension'); const post = h.guard('cop3', [[-24, -40.5, EAST, 3.2], [-24.1, -40.5, WEST, 4.2]]), beat = h.guard('cop', [[-20.6, -40.5, 0, 2.4], [-15.4, -40.5, PI, 2.6]], { speed: 1.1, rest: .6, shift: 1 }), guards = [beat, post];
      const eyes = creep(m, h, guards, { safe: [-15.2, -38.5, -12.4, -35.5], range: 9 }), copy = [-17.7, -36.5]; let fuse = 0, jam = false, beep = 0;
      m.chat([['kenny', 'Steve\'s office is at the end. So is a cop. The copier is on the right. It has never once worked.']], .4);
      m.each(dt => {
        const [x, z] = h.mine(); if (z > -38.3 && x > -15.2 && x < -12.4) m.bark('kenny', ['A closet full of cleaning supplies. Nobody has ever opened it. You\'re the first.'], 60); if (z < -42.6) m.bark('kenny', ['Walk right past the clerks. They won\'t look up. It\'s after two.'], 60);
        if (fuse > 0) { fuse -= dt; if ((beep -= dt) <= 0) { beep = fuse > 2 ? .7 : .3; m.sfx('tick', { at: h.at(...copy), vol: 1 }); } if (fuse <= 0) { const p = m.game.here(h.at(-16.6, -36.5)), y = h.floor(p.x, p.z) + 1.2; m.props.toss('paper', 34, { x: p.x, y, z: p.z }, { v: 3.4, up: 3.4, life: 11 }); m.sfx('crash', { at: h.at(...copy), vol: .5 }); m.sfx('fart', { at: h.at(...copy) }); h.lure(guards, [-18.6, -37], { reach: 16, time: 15, look: a => a.play('argue') }); m.bark('cop', ['It\'s jammed again. Everybody stand around it and sigh.'], 1); } }
      });
      m.goal('Get the cop off Steve\'s door', 'Jam the copier, or throw the phone'); const way = h.trail(copy); m.mark(way, { r: 1.1, icon: 'lock', route: false });
      const near = () => Math.hypot(h.mine()[0] - copy[0], h.mine()[1] - copy[1]) < 1.7 && !jam, b = m.button('use', { label: 'Jam the copier', when: near, run: () => { if (jam) return; jam = true; fuse = 5; m.unmark(); m.goal('Get out of the copy room', 'It blows in five seconds'); m.chat([['kenny', 'You have five seconds. Hide with the mops.']], 0); } });
      await m.until(() => post.mode === 'lure', { kind: 'use', inside: true, spot: h.at(...copy), thing: way, r: 1.7, press: () => near() && b.press(), then: h.at(-13.7, -37) }); b.off();
      await h.walk([-26.8, -40.4], { text: 'Get into Steve\'s office', sub: 'The door is clear. Move your ass.', r: 1.3 }); eyes.off();
    },
    async m => {
      const { S } = m.cut, h = await hall(m, -26.6, -40.3, WEST), file = h.prop('folder', -30.15, -40.75, { y: .8, yaw: .3, bob: .03, spin: .5, scale: 1.15 }); m.music('tension');
      m.chat([['fitzy', 'Don\'t touch anything! Last guy who touched something got indicted!'], ['kenny', 'Forty years of dust. Still the best attendance in the building.']], .3);
      await h.use([-29, -40.85], 'Steal the file', { text: 'Steal the secret file', sub: 'It\'s on Steve\'s desk', icon: 'lock', r: 1.5 }); file.hide(true); m.sfx('coin'); m.music('chase');
      const k = h.actor('mack', -28.9, -40.9, WEST), run = [[-10.4, -40.1], [-9.2, -41], [-7.8, -40.3]].map(([x, z], i) => h.actor(['cop', 'cop3', 'cop2'][i], x, z, WEST)), yell = m.snd?.loop?.('yelp', { vol: .3 }); m.own({ free: () => yell?.stop() }); m.v.crew.push({ free: () => yell?.stop() });
      await m.scene({ at: h.at(-28.9, -40.9), yaw: WEST + h.turn }, [
        S.close(k, { t: 2, act: () => m.sfx('deny'), say: ['fitzy', 'Mack? Why is his coffee still WARM?'] }),
        { from: [-.8, 1.9, 1.7], to: [-.4, 1.75, 2.1], look: [0, 1.4, 0], fov: 46, free: true, t: 2.4, act: () => { m.ui?.flash?.('#ff2a1a'); k.face(h.at(-24, -40.5)); m.act(k, 'hands'); }, say: ['cop', 'ALL UNITS! Somebody in this building is GETTING SOMETHING DONE!'] },
        { from: [.4, 1.2, -8.5], to: [.4, 1.3, -7.8], look: [.4, 1.3, -20], fov: 44, free: true, t: 2.4, act: () => run.forEach((a, i) => a.to(h.at(-20 + i * 1.3, -40.5 + (i - 1) * .7), { speed: 3.4 })), say: ['kenny', 'Now walk. Don\'t run. Nobody runs in there. That\'s the whole problem.'] },
        S.close(k, { side: -1, d: 1.5, t: 1.6, act: () => m.act(k, 'idle'), say: ['fitzy', 'RUN! RUN LIKE IT\'S A PENSION!'] }),
      ], { face: EAST + h.turn }); m.v.alarm = yell;
    },
    async m => {
      const h = await hall(m, -27.6, -40.5, EAST); m.music('chase'); const bell = m.snd?.loop?.('yelp', { vol: .22 }); m.own({ free: () => bell?.stop() }); m.v.crew.push({ free: () => bell?.stop() });
      const wet = [h.spill(-14.6, -40.5, 1.25), h.spill(11.9, -21.6, 1.15)], first = [h.guard('cop', [[-8.6, -40.1]]), h.guard('cop3', [[-7, -41]])], block = [h.guard('cop2', [[-.9, -31.4, 0]]), h.guard('cop', [[.9, -31.4, 0]])], last = [h.guard('cop3', [[-9.8, 1.2, EAST]]), h.guard('cop2', [[-9.6, 5.6, EAST]])];
      const nap = [[-.62, 6.7], [.38, 6.7], [.74, 8.5], [-.18, 8.5]].map(([q, d], i) => { const x = 20.3 + sin(q) * (d + .68), z = -48.3 + cos(q) * (d + .68); return h.actor(['banker', 'local', 'student', 'banker'][i], x, z, -q, { play: 'sit', solid: false }); });
      h.chase(first, { slick: wet, speed: 3, why: 'Tackled by the state. It took four of them and a form.' }); const also = [];
      m.each(() => {
        const [x, z] = h.mine(), wake = (g, quick) => { if (g.mode === 'beat') { g.a.halt(); g.mode = 'hunt'; g.step = 0; g.quick = quick; first.push(g); also.push(g); m.bark('cop', ['STOP! In the name of the subcommittee!', 'You can\'t run in here! You need a PERMIT!', 'I haven\'t moved this fast since the buffet!'], 5); } };
        if (z > -47 && z < -32 && x > -8.4 && x < 9) block.forEach((g, i) => wake(g, .86 - i * .06)); if (z > -4.5 && z < 14 && x < 11) last.forEach((g, i) => wake(g, .84 - i * .1));
        if (x > 10.8 && z < -31) { m.bark('chair', ['The chair recognizes... whoever the hell that is.', 'All in favor of sitting back down? The ayes have it. Nobody moved.'], 7); if (!m.v.woke) { m.v.woke = true; nap[1].play('cheer'); m.bark('aide', ['Is it lunch? Did we do a law?'], 5); } }
      });
      h.onSlip = () => { m.v.slips = (m.v.slips || 0) + 1; m.bark('fitzy', ['HA! Wet floor, bitches! There was a SIGN!', 'Down like a tax plan!'], 6); };
      m.chat([['kenny', 'The arch behind you is full of cops. Cut through the House. Nobody\'s awake in there.']], .2);
      await h.walk([9.6, -40.5], { text: 'Run!', sub: 'Mind the wet floor. Head for the House.', r: 1.6 });
      await h.walk([12.1, -30.6], { text: 'Cut through the House', sub: 'Do not wake the members', r: 1.5 });
      await h.walk([6.4, -8.4], { text: 'Get back to Doric Hall', sub: 'Down the side aisle', r: 1.7 });
      m.chat([['kenny', 'Take the front doors. They only open for governors. Walk out like you quit.']], 0); m.each(() => { if (h.on && h.mine()[1] > 9) h.leaving = true; });
      await h.walk([0, 10.8], { text: 'Burst out the front doors', sub: 'Only governors use these', done: () => !h.on || h.mine()[1] > 9.9 && abs(h.mine()[0]) < 2.4 }); h.leaving = true; m.sfx('door'); bell?.stop(); if (h.on) { await m.ui?.fade?.(true, .12); m.game.host.inside.leave('front'); m.ui?.fade?.(false, .35); } m.sfx('cheer', { vol: .5 }); m.free(m.v.crew); m.v.crew = [];
      m.chat([['fitzy', 'The FRONT doors?! Mack, that\'s like peeing on a flag!']], 0); await m.wait(.4); const r = BEACON(m);
      m.goal('Get to the car', 'Down the steps'); m.mark(m.off(r, -6.4, 4), { r: 3, icon: 'car' }); await m.until(() => m.far(m.off(r, -6.4, 4)) < 5, { kind: 'go', spot: m.off(r, -6.4, 4), thing: m.off(r, -6.4, 4), r: 5, foot: true }); m.unmark();
    },
    async m => {
      const r = BEACON(m), y = r.yaw; ['ken', 'f', 'k'].forEach(m.drop); m.free(m.v.crew || []); m.indoors(null); await m.hold(m.mount(['interceptor', 'police'])); if (!m.again || !m.me.car) { const l = m.lane(r.spot, y + PI); await m.hold(m.drive(l.spot, l.yaw)); }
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
