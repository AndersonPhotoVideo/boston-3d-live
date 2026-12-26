import { clamp } from './story-kit.js';
import { createHouse } from './story-house.js';
import { NANA } from './story-one.js';
import { cast as face, face as art } from './ui-faces.js';

const { PI, abs, sin, cos, max, min, random } = Math;
const at = k => (x, z) => ({ k, x, z }), kd = at('kendall'), ct = at('chinatown'), se = at('seaport'), cm = at('common'), bb = at('backbay');

face('camper', 'Guy In Line', '#3f7fbf', 'jogger'); face('camper2', 'Girl In Line', '#a04f9f', () => LONG()); face('shop', 'Micro Centah', '#c0392b', 'clerk'); face('frames', 'xX_Tanner_Xx', '#5a3fbf', () => art('someone').replace(/^<svg[^>]*>|<\/svg>$/g, '').replaceAll('#4a2d1c', '#17120f').replaceAll('#c98d62', '#f1c9ab')); face('fedguard', 'Fed Security', '#33465f', 'guard'); face('aide', 'State House Aide', '#7a5a2f', 'banker'); face('guide', 'Tour Guide', '#a0522d', 'clerk'); face('chair', 'The Speaker', '#5b2f1b', 'banker'); face('gerald', 'Gerald', '#2f9ea8', () => GERALD); face('kenny', 'Kenny Lau', '#2f7a5a', () => LAU); face('dustin', 'Officer Dustin', '#1d2a44', () => DUSTIN); face('nerd', 'MIT Student', '#8a3b32', () => LONG());

const INK = '#17120f', line = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const GERALD = `<path d="M20 200v-34h142v34Z" fill="#b9c2c6" ${line}/><path d="M91 40V16" fill="none" ${line}/><circle cx="91" cy="14" r="9" fill="#ff3b6b" ${line}/><rect x="30" y="40" width="122" height="104" rx="18" fill="#e9eef0" ${line}/><rect x="42" y="54" width="98" height="46" rx="12" fill="#17313a" ${line}/><g class="blink"><path d="M58 84c-14-12-2-24 6-14 8-10 20 2 6 14l-6 6Z" fill="#ff5f8a"/><path d="M106 84c-14-12-2-24 6-14 8-10 20 2 6 14l-6 6Z" fill="#ff5f8a"/></g><g class="m0"><path d="M66 122h50" fill="none" ${line}/></g><g class="m1"><rect x="64" y="112" width="54" height="20" rx="6" fill="#5d1518" ${line}/></g>`;
const DUSTIN = `<path d="M91 62V30" fill="none" ${line}/><circle cx="91" cy="26" r="12" fill="#ff3b30" ${line}/><path d="M12 132c0-46 34-72 79-72s79 26 79 72v26H12Z" fill="#e9eef0" ${line}/><path d="M8 150h166v40H8Z" fill="#1d2a44" ${line}/><path d="M20 170h142" stroke="#ffd23c" stroke-width="9"/><g class="blink"><path d="M46 96l30 12v14H46ZM136 96l-30 12v14h30Z" fill="#17191d"/></g><g class="m0"><path d="M74 138h34" fill="none" ${line}/></g><g class="m1"><rect x="70" y="130" width="42" height="16" rx="6" fill="#5d1518" ${line}/></g>`;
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
  make.gerald = () => [box(.7, .22, .8, 0, .24, 0, '#33393f'), ...[-.36, .36].flatMap(x => [-.27, .27].map(z => tint(new T.CylinderGeometry(.16, .16, .1, 14).rotateZ(PI / 2).translate(x, .16, z), '#17191d'))), box(.52, .62, .44, 0, .66, 0, '#e9eef0'), box(.3, .2, .02, 0, .7, -.23, '#ff5f8a'), tube(.07, .07, .14, 0, 1.03, 0, '#8f979c'), box(.56, .36, .4, 0, 1.27, 0, '#e9eef0'), box(.48, .24, .02, 0, 1.28, -.205, '#17313a'), ...[-.12, .12].flatMap(x => [tint(new T.BoxGeometry(.075, .075, .02).rotateZ(PI / 4).translate(x, 1.282, -.216), '#ff5f8a'), ...[-.027, .027].map(q => tint(new T.CylinderGeometry(.0375, .0375, .02, 14).rotateX(PI / 2).translate(x + q, 1.309, -.216), '#ff5f8a'))]), tube(.012, .012, .22, 0, 1.55, 0, '#8f979c', 6), tint(new T.SphereGeometry(.05, 10, 8).translate(0, 1.68, 0), '#ff3b6b'), ...[-.33, .33].flatMap(x => [box(.1, .1, .46, x, .78, -.16, '#8f979c'), box(.14, .14, .1, x, .78, -.42, '#ff5f8a')])];
  make.pie = () => [box(.46, .035, .46, 0, .02, 0, '#e9dcc0'), box(.46, .46, .03, 0, .24, .24, '#e9dcc0', 0), box(.3, .2, .034, 0, .27, .235, '#c8322b'), tube(.2, .2, .025, 0, .05, 0, '#d79a45', 18), tube(.17, .17, .012, 0, .068, 0, '#f3c85a', 18), ...[[.07, .05], [-.08, .06], [.02, -.09], [-.06, -.05], [.1, -.05]].map(([x, z]) => tube(.032, .032, .012, x, .078, z, '#b8321f', 8))];
  make.slice = () => [box(.13, .016, .17, 0, 0, 0, '#f3c85a'), box(.14, .03, .035, 0, .004, .09, '#d79a45'), tube(.026, .026, .012, .02, .012, 0, '#b8321f', 7)];
  make.dustin = () => [tube(.3, .33, .15, 0, .11, 0, '#1d2a44', 22), tube(.24, .3, .05, 0, .21, 0, '#e9eef0', 22), box(.36, .05, .02, 0, .13, -.32, '#ffd23c'), tube(.05, .07, .09, 0, .28, .04, '#ff3b30', 10), box(.05, .05, .24, .19, .27, -.16, '#ffd23c'), ...[.165, .215].map(x => box(.012, .012, .07, x, .27, -.31, '#8f979c')), ...[-.09, .06].map(x => box(.07, .05, .02, x, .235, -.24, '#17191d')), box(.02, .3, .02, -.17, .36, .1, '#8f979c'), box(.16, .1, .012, -.09, .46, .1, '#3f7fbf')];
  make.shutter = () => Array.from({ length: 9 }, (_, i) => box(i % 2 ? .07 : .06, .33, 3.7, 0, .16 + i * .31, 0, i % 2 ? '#8d959b' : '#7a8288'));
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

function slide(m, spill, how) {
  const grip = Object.assign(how, { limit: 5.4, rest: 1.5, blow: 4, ...how });
  let strain = 0, wait = 2; const drop = why => { if (wait > 0 || m.bot) return; wait = grip.rest; strain = .15; spill(why); };
  m.each(dt => { const c = m.game.session?.car; if (!c || !m.me.car || m.cut.on) return; wait -= dt; const pull = abs(c.vx * c.yawRate), limit = grip.chased?.() ? grip.fast : grip.limit; strain = clamp(strain + (pull > limit ? (pull - limit) * .55 * m.ease : -.9) * dt, 0, 1); grip.near?.(strain, dt); if (strain >= 1) drop('turn'); });
  m.onBump = v => { if (v > (grip.chased?.() ? grip.crash : grip.blow)) drop('bump'); };
}

async function flee(m, { text, level, sub = 'Break their line of sight', hid = 'They lost you. Stay out of the circle.', until }) {
  const law = m.law; let was = ''; m.goal(text, sub); law?.hold?.(false); law?.crime?.('story', m.mine(), { level });
  const off = m.each(() => { const p = law?.phase; if (p === was || !law?.level) return; was = p; m.music(p === 'search' ? 'tension' : 'chase'); if (!until) m.goal(text, p === 'search' ? hid : sub); });
  if (until) await until(); else { let t = 0; await m.until(dt => (t += dt) > 3 && !law?.level, { kind: 'lose', done: () => law?.clear?.() }); law?.hold?.(true); m.motors?.repair?.(); }
  off();
}

const tail = (m, name, n, v = 4) => { const y = m.me.yaw, G = m.game; m.props.toss(name, n, { x: G.me.x - sin(y) * 3, y: G.ground(G.me.x, G.me.z) + 1.7, z: G.me.z + cos(y) * 3 }, { v, up: 4, life: 6, dir: [-sin(y) * .5, cos(y) * .5] }); };

const TRUCK = ['glazed', 'southie-smidge'], STORE = { spot: at('cambridgeport')(-658.4, 108.3), yaw: 1.093 }, LOT = [[-648, 101.6, 1.94], [-613.4, 116.4, 2.76], [-591.6, 162.6, 2.66]], DORM = kd(-359, 144), GPU = [[-.62, .95, -2.75], [0, .95, -2.75], [.62, .95, -2.75], [-.62, 1.32, -2.75], [0, 1.32, -2.75], [.62, 1.32, -2.75], [-.62, 1.69, -2.75], [0, 1.69, -2.75], [.62, 1.69, -2.75], [0, 2.06, -2.75]];

const boxes = (m, rest = 4) => {
  const full = m.v.boxes, grip = { limit: 7.5, rest, blow: 6 };
  const pile = carry(m, 'gpubox', GPU), show = () => { pile.show(m.v.boxes); m.meter('boxes', { label: `Boxes ${m.v.boxes} of 10`, value: m.v.boxes / 10, tone: m.v.boxes > 5 ? 'good' : 'bad' }); }; show();
  slide(m, () => {
    m.v.boxes--; grip.limit = 7.5 + (full - m.v.boxes) * .6; tail(m, 'gpubox', 1); m.sfx('crash', { vol: .4 }); show();
    if (m.v.boxes < 4) { m.fail('You lost the load. Eleven guys in a line just got free graphics cards.', 'fitzy'); return; }
    m.bark('fitzy', ['That was eleven hundred bucks! Steer like you\'ve touched a woman!', 'Somebody\'s nana just got six hundred frames a second!', 'Slower in the corners! That\'s what SHE said! I MEAN it!', 'There goes my half! That one was definitely YOUR half!'], 2.5);
  }, grip);
};

const ramraid = {
  id: 'ramraid', title: 'Ram Raid', by: 'fitzy', icon: 'target', after: ['dunked'], at: m => m.off(STORE, 1, -13), pitch: 'Computer memory costs more than cocaine now. We own a donut truck.', par: [230, 360], clean: [8, 18], pay: 9000, tod: 'golden',
  moral: 'The line is still there. They think you were the pre-sale.', unlock: { id: 'ram', text: 'Nine grand. Fitzy says there are bigger jobs. Fitzy says a lot.' },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, G = m.game, r = STORE, out = r.yaw - PI / 2, wall = d => m.off(r, 8.6, d); if (G.host.tod.mode === 'night') m.dark('golden');
      m.get('sale', () => sign(m, m.off(r, 11.4, -5), out, 'NEW GRAPHICS CARDS TOMORROW. ONE PER VIRGIN.', { w: 7, h: .7, y: 1.55, back: '#f4c20d', ink: '#17120f' }));
      const line = ['student', 'jogger', 'tourist', 'local', 'student', 'banker'].map((who, i) => m.get('line' + i, () => m.actor(who, wall(-9 + i * 1.5), out, { exact: true, hold: i % 2 ? 'phone' : '' })));
      const clerk = m.get('clerk', () => m.actor('clerk', wall(2.4), out, { exact: true, hold: 'clipboard' })), f = m.get('f', () => m.actor('fitzy', m.off(r, 5.4, -3.4), out + PI, { exact: true })), k = m.get('k', () => m.actor('mack', m.off(r, 5.2, -5), out + PI, { exact: true }));
      ['chair', 'chair', 'recliner'].forEach((n, i) => m.get('seat' + i, () => m.prop(n, m.off(r, 7.5, -9.6 + i * 3), { yaw: out + PI })));
      const piles = LOT.map(([x, z, yaw], i) => { const s = { spot: at('cambridgeport')(x, z), yaw }; return { s: s.spot, p: m.get('pile' + i, () => m.prop('pallet', s.spot, { yaw: s.yaw, scale: 1.25 })), n: [3, 3, 4][i] }; });
      f.face(line[2].spot); k.face(line[2].spot);
      await m.scene({ at: m.off(r, 8, -4), yaw: out }, [
        { from: [6, 2.2, 13], to: [2.5, 2, 10], look: [0, 2.2, 0], fov: 46, wide: true, t: 3, music: 'heist', say: ['fitzy', 'Micro Centah. New graphics cards tomorrow. Those guys been here four days.'] },
        S.close(line[0], { d: 1.5, t: 2.6, act: () => m.act(line[0], 'talk'), say: ['camper2', 'We\'ve all been pissing in the same helmet. It\'s a really good helmet.'] }),
        S.close(line[1], { t: 2.6, act: () => m.act(line[1], 'talk'), say: ['camper', 'My wife had the baby Tuesday. I kept my place in line.'] }),
        S.two(f, k, { side: -1, t: 2.6, act: () => { f.face(k.spot); k.face(f.spot); m.act(f, 'talk'); }, say: ['fitzy', 'Look at \'em. Four days, eleven guys, and one tit between them. His.'] }),
        S.close(f, { t: 2.6, act: () => m.act(f, 'point'), say: ['fitzy', 'Three pallets on the street. One truck. It\'s called a RAM raid, Mack.'] }),
        S.close(f, { side: -1, d: 1.4, t: 2, say: ['fitzy', 'I\'ve been hard since four a.m. waiting to say that.'] }),
        S.two(k, f, { t: 1.8, say: ['mack', 'Who pays for a truck full of computer parts?'] }), S.close(f, { side: 1, t: 3.4, act: () => m.act(f, 'talk'), say: ['fitzy', 'Kid on Vassar Street. Nine grand, cash, today. That\'s nine off what I owe, and nobody gets hurt but an insurance company.'] }),
      ], { face: r.yaw });
      m.free(f, k); m.drop('f'); m.drop('k'); const start = { spot: at('cambridgeport')(-692, 117.8), yaw: 1.176 }; await m.hold(m.mount(TRUCK)); await m.hold(m.drive(start.spot, start.yaw)); m.music('heist'); m.v.boxes = 0;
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
      await flee(m, { text: 'Lose the cops', level: 2, sub: 'Hard turns dump boxes. Arrive with four of ten.' }); m.onBump = null; m.v.kept = m.v.boxes; m.sfx('cheer', { vol: .5 });
    },
    async m => {
      stock(m); m.v.boxes = max(7, m.v.kept || 10); boxes(m, 6); m.music('heist'); const d = m.road(DORM);
      m.chat([['fitzy', 'Okay, the buyer. College kid. Dad\'s credit card, no natural predators.'], ['fitzy', 'He\'s twenty-six. It\'s his fourth major. The dad thinks it\'s medicine.'], ['fitzy', 'He pays by the frame rate. I asked what that is. He got a little wet.'], ['fitzy', 'I think he meant his eyes. I didn\'t check.']], .8);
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
        S.close(k, { side: 1, t: 1.4, say: ['mack', 'Nine down.'] }), S.close(f, { side: -1, t: 2.4, say: ['fitzy', 'Forty-one to go. Who else do we know that hates their dad?'] }),
        { from: [7, 3, 9], to: [9, 5, 13], look: [0, 1.5, 0], fov: 46, wide: true, t: 2.4, act: () => m.sfx('boom'), say: ['camper', 'WHO KILLED THE WIFI?! I was THIS close to a girl!'] },
      ], { face: y });
    },
  ],
};

const FED = m => { const r = m.road(ct(345, -453)), s = 1; return { r, s, yaw: r.yaw }; };
const SWAP = m => m.road(se(-225, -24)), WASH = Array.from({ length: 12 }, (_, i) => [(i % 4 - 1.5) * .38, 1.15 + Math.floor(i / 4) * .12, -2.45 - (i % 2) * .14, i]);

const cash = (m, seats) => {
  const heap = carry(m, 'bill', seats, 1.7), show = () => { heap.show(Math.ceil(m.v.cash * seats.length)); m.meter('cash', { label: 'Cash in the back', value: m.v.cash, tone: m.v.cash > .6 ? 'good' : 'bad' }); }; let drip = 0; const chased = () => m.law?.level > 0 && m.law.phase === 'chase'; show();
  slide(m, why => {
    m.v.cash = max(0, m.v.cash - (m.law?.level > 0 ? .03 : why === 'bump' ? .07 : .05)); tail(m, 'bill', 16, 6); m.sfx('whoosh', { vol: .6 }); if (m.tries || m.law?.level > 0) m.v.cash = max(.35, m.v.cash); show();
    if (m.v.cash < .3) { m.fail('You threw eighty grand at Atlantic Avenue. A pigeon just bought a boat.', 'dot'); return; }
    m.bark('fitzy', ['EASY! People are catching twenties in their MOUTHS!', 'That\'s my retirement! That\'s my retirement in that guy\'s PANTS!', 'Smooth! SMOOTH! Drive like there\'s a baby in the back! A rich baby!', 'That was the four grand! That was EXACTLY the four grand!'], 3);
  }, { limit: 6, rest: 1.3, blow: 4, chased, fast: 9.5, crash: 9, near: (strain, dt) => { if ((drip -= dt) < 0 && strain > .3) { drip = .35; tail(m, 'bill', 1, 3); } } });
};

const laundry = {
  id: 'laundry', title: 'Money Laundering', by: 'dot', icon: 'cash', after: ['shill', 'mass'], at: m => { const { r } = FED(m); return m.off(r, 6.4, -9); }, pitch: 'Fitzy is four grand short. Nana has been watching a bank for forty years.', par: [420, 620], clean: [12, 26], pay: 80000, cap: 80000, tod: 'golden',
  moral: 'Cold water next time. Ben Franklin shrank.', unlock: { id: 'laundered', text: 'Eighty grand, still damp. There is a blue car with your name on it.' },
  then: { id: 'after-laundry', name: 'Nana Dot', lines: [['dot', 'Mack. You bought the car yet? Buy the car.'], ['dot', 'I\'m eighty-one. I want to feel something. Give me a ride.']] },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, G = m.game, { r } = FED(m), in_ = r.yaw + PI / 2, P = m.off(r, 15, 0), base = { spot: P, yaw: in_ }; if (G.host.tod.mode === 'night') m.dark('golden');
      const dot = m.get('dot', () => m.actor('dot', m.off(r, 12, -7), in_)), f = m.get('f', () => m.actor('fitzy', m.off(r, 12, -5.4), in_)), k = m.get('k', () => m.actor('mack', m.off(r, 10.8, -6.2), in_)); dot.face(P); f.face(dot.spot); k.face(dot.spot);
      const van = m.get('van', () => m.car(['van', 'truck'], m.off(r, 4.6, 5), r.yaw, { paint: '#f4f1e8' })), guard = m.get('guard', () => m.actor('bouncer', m.off(base, 0, 6.4), in_ + PI)), cart = m.get('cart', () => m.prop('laundry', m.off(base, 2.2, 6.8), { yaw: r.yaw }));
      const boat = m.flags.ending === undefined; await m.scene({ at: m.off(r, 11.6, -6), yaw: in_ }, [
        ...(boat ? [S.two(f, dot, { t: 2.4, music: 'heist', act: () => m.act(f, 'talk'), say: ['fitzy', 'Nana, I said I was four grand short. I didn\'t say on what.'] }), S.close(dot, { side: -1, t: 1.8, say: ['dot', 'A boat. You said a boat.'] }), S.close(f, { d: 1.35, t: 1.4, say: ['fitzy', '...Right. The boat.'] }), S.close(dot, { t: 1.8, say: ['dot', 'So let\'s go get you your boat.'] })]
          : [S.two(f, dot, { t: 2.4, music: 'heist', act: () => m.act(f, 'talk'), say: ['fitzy', 'It\'s only four grand, Nana. The bank said I could do it monthly.'] }), S.close(dot, { side: -1, t: 2.8, say: ['dot', 'I\'m eighty-one, Fitzy. I don\'t do monthly.'] })]),
        { from: [-2, 1.4, -5], to: [-1, 1.7, -3.4], look: [2, 6, 30], lookTo: [4, 58, 60], fov: 58, free: true, wide: true, t: 3.6, music: 'heist', say: ['dot', 'Forty years I look at that building. It\'s a washboard.'] },
        S.close(dot, { t: 2.4, act: () => m.act(dot, 'point'), say: ['dot', 'That\'s not a bank. That\'s a building BEGGING for it.'] }),
        S.close(k, { t: 1.4, say: ['mack', 'We\'re robbing the Fed for four grand?'] }), S.close(dot, { side: -1, t: 1.6, say: ['dot', 'We\'re not going in there for FOUR.'] }),
        S.close(f, { side: -1, t: 2.4, act: () => m.act(f, 'talk'), say: ['fitzy', 'Okay. I made a plan. Step one. Take the money.'] }),
        S.two(dot, f, { t: 1.8, act: () => m.act(dot, 'shrug'), say: ['dot', 'What\'s step two?'] }),
        S.close(f, { d: 1.35, t: 1.8, say: ['fitzy', 'I ran out of napkin.'] }),
        S.close(dot, { t: 3.6, act: () => m.act(dot, 'talk'), say: ['dot', 'The old bills go out the back in a laundry cart. Thursdays at six, one guard. Forty years I\'ve watched them do it.'] }),
        S.close(f, { side: -1, t: 1.4, say: ['fitzy', 'Nana, it\'s Wednesday.'] }), S.close(dot, { side: -1, d: 1.35, t: 1.6, say: ['dot', 'So we\'re early.'] }),
        S.two(dot, k, { side: -1, t: 2.8, act: () => { dot.face(k.spot); m.act(dot, 'talk'); }, say: ['dot', 'Mack, say you\'re the laundry. You already smell like somebody\'s sheets.'] }),
      ], { face: in_ });
      if (m.me.car) await m.hold(m.walk(m.off(r, 11.5, -2), in_)); m.free(k); m.drop('k'); dot.to?.(m.off(r, 8.6, 1.5)); m.music('tension');
      await m.use(guard, 'I\'m the laundry', { text: 'Talk to the guard', sub: 'On foot. Look like a man who folds.', r: 3.4, icon: 'person' }); guard.face(m.mine()); m.act(guard, 'talk');
      const i = await m.choose('fedguard', 'Laundry? Nobody told me about any laundry.', ['Look at the building.', 'It\'s the old bills. They smell.', 'Your fly is down.']);
      m.v.heat = [5, 5, 4][i]; m.act(guard, 'cheer'); m.chat([['fedguard', ['Eleven years. It\'s a WASHBOARD. I\'ve been guarding a WASHBOARD.', 'I KNEW it was the bills. I thought it was me. I changed soaps.', 'It\'s been down since March. You\'re the first one who said anything.'][i]]]);
      await m.use(cart, 'Take the cart', { text: 'Take the laundry cart', sub: 'It is full of money. Act surprised by that.', r: 3, icon: 'cash' }); m.sfx('coin');
      m.each(() => { const a = m.me.yaw - m.here(P).turn; if (!m.me.car) cart.move(m.off(m.mine(), 0, 1.15, a), a + PI / 2); }); m.chat([['fitzy', 'Walk like you work here. No. Slower. Like you\'ve worked here a WHILE.'], ['dot', 'Push with your hips, Mack! Jesus. No wonder you\'re single.']], .6);
      await m.go(m.off(van, 0, -3.9), { text: 'Roll it to the van', sub: 'Slowly. You are paid by the hour.', r: 3.6, foot: true, icon: 'cash' }); cart.hide(true);
      guard.face(van.spot); dot.face(guard.spot); f.to?.(m.off(van, 2, 0));
      await m.scene({ at: guard.spot, yaw: in_ + PI }, [
        S.close(guard, { t: 2.2, act: () => m.act(guard, 'phone'), say: ['fedguard', 'Hey, boss. Laundry was just here. Lovely people. ...What do you mean, Thursdays?'] }),
        S.close(guard, { d: 1.25, side: -1, t: 1.6, music: 'chase', act: () => { m.act(guard, 'hands'); m.sfx('siren'); }, say: ['fedguard', 'Oh, I\'m so fucking fired.'] }),
      ], { face: r.yaw });
    },
    async m => {
      stock(m); const { r } = FED(m), s = SWAP(m); m.free(m.has('van'), m.has('cart'), m.has('guard'), m.has('dot'), m.has('f')); ['van', 'cart', 'guard', 'dot', 'f'].forEach(m.drop);
      m.v.cash = 1; await m.hold(m.mount(['van', 'truck'])); if (!m.again || !m.me.car) await m.hold(m.drive(m.off(r, 4.4, 6), r.yaw)); cash(m, WASH);
      m.chat([['fitzy', 'That\'s EVERY cop in Boston! Even the one on the boat! He can\'t get here!'], ['fitzy', 'The back door\'s a shower curtain, so drive NICE! And FAST! Nice and fast!'], ['dot', 'Don\'t lose the ones! I need the ones for the dryer!']], .4);
      await flee(m, { text: 'Get to the swap car', level: m.v.heat || 5, until: () => m.go(s.spot, { text: 'Get to the swap car', sub: 'Congress Street. Floor it. Hard turns lose cash.', r: 13, slow: 9, car: true, keep: m.markAt, icon: 'car' }) }); m.onBump = null; m.v.half = m.v.cash;
    },
    async m => {
      stock(m); const { S } = m.cut, s = SWAP(m), law = m.law, y = s.yaw; law?.freeze?.(true); law?.hold?.(true); m.v.cash = max(.5, m.v.half || 1);
      const gt = m.get('gt', () => m.car(['storrow-gt'], m.off(s, 3, 9), y)), f = m.get('f3', () => m.actor('fitzy', m.off(s, 5.2, 7.4), y - PI / 2)), k = m.get('k3', () => m.actor('mack', m.off(s, 5, 5.6), y));
      await m.scene({ at: gt.spot, yaw: y }, [
        S.orbit({ on: gt, u: .7 }, { r: 5.6, h: 1.1, a: 40, b: -30, fov: 40, t: 3, wide: true, music: 'heist', say: ['fitzy', 'There she is. The Storrow GT. I need a minute alone with it.'] }),
        S.two(f, k, { side: -1, t: 2.6, act: () => { f.face(k.spot); k.face(f.spot); m.act(f, 'talk'); }, say: ['fitzy', 'Don\'t get attached. I borrowed it off a dentist. It goes back tonight.'] }),
        S.close(f, { t: 2, act: () => m.act(f, 'point'), say: ['fitzy', 'Every cop in Boston wants a white van. So the cash goes in the trunk, and we\'re just two people in a blue car.'] }),
      ], { face: y });
      m.free(gt, f, k); ['gt', 'f3', 'k3'].forEach(m.drop); await m.hold(m.mount(['storrow-gt', 'interceptor'])); await m.hold(m.drive(m.off(s, 3, 9), y)); law?.freeze?.(false); law?.disguise?.('swap'); m.sfx('engine-start');
      cash(m, WASH.map(([x, u, , t]) => [x, u - .25, -2.05, t])); m.chat([['fitzy', 'Okay. Nice and slow. They\'re looking for a van. They\'re... why is he looking at us?'], ['fitzy', 'He SAW the money, Mack! It\'s sticking out of the trunk! GO!'], ['fitzy', 'Helicopter! Get under something! A bridge! A priest! Anything!']], 1.2);
      await flee(m, { text: 'Lose every cop in Boston', level: max(3, 5 - (m.tries || 0)), sub: 'Speed is safe. Hard turns and big crashes lose cash.', hid: 'They lost you. Leave the circle, then ease off.' }); m.onBump = null; m.v.home = m.v.cash; m.sfx('cheer');
    },
    async m => {
      stock(m); m.v.cash = max(.4, m.v.home || 1); cash(m, WASH.map(([x, u, , t]) => [x, u - .25, -2.05, t])); m.music('heist'); const n = m.road(NANA(m));
      m.chat([['fitzy', 'We robbed the FED. I\'m gonna throw up. I\'m gonna throw up in a HAT.'], ['fitzy', 'I just looked. Step two was on the back of the napkin.'], ['fitzy', 'It says "don\'t".']], 1);
      await m.go(n.spot, { text: 'Take the cash to Nana\'s', sub: 'North End. Still smooth.', r: 12, slow: 5, car: true, leash: 3, keep: m.markAt }); m.onBump = null; m.meter('cash', null); m.v.end = m.v.cash;
    },
    async m => {
      stock(m); const { S } = m.cut, n = NANA(m), side = m.yawTo(n, m.road(n).spot), base = { spot: n, yaw: side }, q = m.v.end || 1; m.style = { score: clamp((q - .25) / .6, 0, 1), label: 'Cash that made it', text: `${Math.round(q * 100)}%` };
      const rope = m.get('rope', () => m.prop('clothesline', m.off(base, 0, 1.1), { yaw: side })), dot = m.get('dot2', () => m.actor('dot', m.off(base, .7, 2), side)), f = m.get('f4', () => m.actor('fitzy', m.off(base, -.7, 3.3), side + PI)), k = m.get('k4', () => m.actor('mack', m.off(base, 1, 3.6), side + PI)); void rope; f.face(dot.spot); k.face(dot.spot); dot.face(f.spot);
      m.flags.paid = true; await m.scene(base, [
        { from: [-1.6, 1.9, 4.4], to: [1.2, 1.9, 3.8], look: [0, 1.8, 0], fov: 46, wide: true, t: 3, music: 'comedy', say: ['fitzy', 'Nana. Where\'s the money. Why is there a clothesline.'] },
        S.close(dot, { t: 2.2, act: () => m.act(dot, 'shrug'), say: ['dot', 'I washed it. It was filthy. You know where that\'s BEEN?'] }),
        S.close(f, { side: -1, t: 2, act: () => m.act(f, 'hands'), say: ['fitzy', 'You LAUNDERED it?!'] }),
        S.close(dot, { side: -1, t: 2.4, act: () => m.act(dot, 'talk'), say: ['dot', 'Warm. With bleach. What am I, an animal?'] }),
        S.close(f, { d: 1.4, t: 2.4, say: ['fitzy', 'Ben Franklin\'s GONE, Nana. It\'s just a wig and an opinion.'] }),
        S.close(dot, { t: 3, act: () => m.act(dot, 'point'), say: ['dot', 'That pile didn\'t make it. This pile did. That\'s fifty. That\'s yours.'] }),
        ...(m.flags.ending === undefined ? [S.close(f, { side: -1, d: 1.35, t: 1.8, say: ['fitzy', '...It\'s not a boat, Nana.'] }), S.close(dot, { side: -1, d: 1.35, t: 2.4, say: ['dot', 'I know it\'s not a boat, sweetheart. Go pay it.'] })]
          : [S.close(f, { side: -1, d: 1.35, t: 1.8, say: ['fitzy', 'Nana, you didn\'t have to do that.'] }), S.close(dot, { side: -1, d: 1.35, t: 2.4, say: ['dot', 'I wanted to. Go pay the bank. Then come back and peel.'] })]),
        S.two(dot, k, { t: 2.8, act: () => { dot.face(k.spot); m.act(dot, 'point'); }, say: ['dot', 'Eighty grand came out clean, Mack. Go buy that stupid blue car.'] }),
        S.close(dot, { d: 1.3, t: 2, say: ['dot', 'I\'m keeping the quarters. I earned the quarters.'] }),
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
function creep(m, h, guards, { tour, safe, range = 7.2, rate = .5 } = {}) {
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
        S.close(k, { t: 1.4, say: ['mack', 'What do we get?'] }), S.close(ken, { side: -1, t: 3, say: ['kenny', 'A third. The buyer is a nervous man. Nervous men round up.'] }),
        S.close(f, { side: -1, t: 2, say: ['fitzy', 'A third could be like half of what I owe!'] }), S.close(ken, { d: 1.4, t: 2, say: ['kenny', 'Then get arrested afterwards.'] }),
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
      const h = await hall(m, 0, -31.6, 0); m.music('tension'); const guards = [h.guard('cop', ROUND, { speed: 1.3, rest: 0, shift: 1 }), h.guard('cop2', ROUND, { speed: 1.3, rest: 0, shift: 5 })], eyes = creep(m, h, guards, { range: 6.6 });
      m.chat([['kenny', 'They walk in circles all day. It\'s the most honest thing in the building.']], .4);
      await h.walk([-11, -40.5], { text: 'Cross the Hall of Flags', sub: 'Stay behind a guard. Go left.', r: 1.4 }); eyes.off();
    },
    async m => {
      const h = await hall(m, -10.6, -40.5, WEST); m.music('tension'); const post = h.guard('cop3', [[-24, -40.5, EAST, 3.2], [-24.1, -40.5, WEST, 4.2]]), beat = h.guard('cop', [[-20.6, -40.5, 0, 2.4], [-15.4, -40.5, PI, 2.6]], { speed: 1.1, rest: .6, shift: 1 }), guards = [beat, post];
      const eyes = creep(m, h, guards, { safe: [-15.2, -38.5, -12.4, -35.5], range: 7.8 }), copy = [-17.7, -36.5]; let fuse = 0, jam = false, beep = 0;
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
      const h = await hall(m, -27.6, -40.5, EAST, true); m.music('chase'); const bell = m.snd?.loop?.('yelp', { vol: .22 }); m.own({ free: () => bell?.stop() }); m.v.crew.push({ free: () => bell?.stop() });
      const wet = [h.spill(-14.6, -40.5, 1.25), h.spill(11.9, -21.6, 1.15)], first = [h.guard('cop', [[-8.6, -40.1]]), h.guard('cop3', [[-7, -41]])], block = [h.guard('cop2', [[-.9, -31.4, 0]]), h.guard('cop', [[.9, -31.4, 0]])], last = [h.guard('cop3', [[-9.8, 1.2, EAST]]), h.guard('cop2', [[-9.6, 5.6, EAST]])];
      const nap = [[-.62, 6.7], [.38, 6.7], [.74, 8.5], [-.18, 8.5]].map(([q, d], i) => { const x = 20.3 + sin(q) * (d + .68), z = -48.3 + cos(q) * (d + .68); return h.actor(['banker', 'local', 'student', 'banker'][i], x, z, -q, { play: 'sit', solid: false }); });
      h.chase(first, { slick: wet, speed: 3, why: 'Tackled by the state. It took four of them and a form.' }); const also = [];
      m.each(() => {
        const [x, z] = h.mine(), wake = (g, quick) => { if (g.mode === 'beat') { g.a.halt(); g.mode = 'hunt'; g.step = 0; g.quick = quick; first.push(g); also.push(g); m.bark('cop', ['STOP! In the name of the subcommittee!', 'You can\'t run in here! You need a PERMIT!', 'I haven\'t moved this fast since the buffet!'], 5); } };
        if (z > -47 && z < -32 && x > -8.4 && x < 9) block.forEach((g, i) => wake(g, .72 - i * .06)); if (z > -4.5 && z < 14 && x < 11) last.forEach((g, i) => wake(g, .84 - i * .1));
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
        S.close(f, { side: 1, t: 2.4, say: ['fitzy', 'Twenty-two. Mack. I can almost see the bottom of this thing.'] }),
        S.close(f, { t: 1.8, act: () => f.face(ken.spot), say: ['fitzy', 'I thought you were a fucking idiot.'] }),
        S.close(ken, { d: 1.35, t: 2.2, act: () => ken.face(f.spot), say: ['kenny', 'Everybody does. That\'s nineteen hundred an hour.'] }),
      ], { face: y });
    },
  ],
};

const MEMORIAL = m => m.road(kd(-160, 466)), LAB = m => m.road(kd(65, 141));
const LOVE = ['SIR. YOUR MUFFLER IS ONLY STAYING FOR THE CHILDREN.', 'HELLO, BEAUTIFUL. THAT RATTLE IS NOT NOTHING.', 'I NEED TO SEE YOUR UNDERCARRIAGE. I AM A DOCTOR.', 'WHO DID THESE BRAKES. WAS IT YOU, KEITH.', 'I LOVE YOU. CHECK YOUR OIL.'];

function lust(m) {
  let next = 7, near = 0, i = 0; const show = () => m.meter('honks', { label: 'Drivers warned', value: m.v.honks / 6, text: String(m.v.honks), tone: m.v.honks > 2 ? 'bad' : 'good' }); show();
  m.button('eyes', { label: 'Cover his eyes', when: () => near > 0, run: () => { near = 0; next = 9 + random() * 5; m.sfx('door', { vol: .5 }); m.bark('gerald', ['WHO TURNED OFF THE LIGHTS. SHE IS LOSING FLUID.', 'I CAN STILL SMELL HER. SHE IS BURNING OIL.', 'UNHAND ME. SHE HAS FOUR DOORS AND ONE BRAKE.'], 1); } });
  m.each(dt => {
    if (m.cut.on || !m.me.car || m.bot) return;
    if (near > 0) { if ((near -= dt) <= 0) { next = 8 + random() * 5; m.v.honks++; show(); m.sfx('horn'); m.sfx('honk', { vol: .8 }); m.chat([['gerald', LOVE[i++ % LOVE.length]]], 0); if (m.law?.level) m.law.crime?.('story', m.mine(), { level: .35 }); } return; }
    if ((next -= dt) < 0 && abs(m.me.speed) > 4) { near = 3.4; m.sfx('phone', { vol: .5 }); m.toast('Gerald sees a sick one!', { tone: 'bad', ms: 1600 }); }
  });
}
const RIDE = [[0, 1.5, -.7, 0]];

const AVE = m => m.road(kd(-374, 346)), LAWN = kd(-219.3, 342.4), DOME = kd(-239.3, 297.3);
const INFINITE = [[6.4, -100], [3, -100], [0, -100], [-5.6, -100], [4.9, -96.7], [2.2, -96], [0, -95], ...[-91.5, -86.5, -82, -78.6, -75, -71.4, -66, -61, -56, -52, -48.6, -44, -39.4, -35, -30.5, -26, -21.5, -17, -13].map(z => [0, z]), [1, -78.6], [2.6, -78.6], [2.8, -75], [2.6, -71.4], [1, -71.4], [2.8, -80], [5.4, -79.9], [1, -48.6], [3, -48.6], [3.2, -44], [3, -39.4], [1, -39.4], [6.4, -48.6], [7.7, -47.4], [7.6, -43.5], [7.6, -39.6], [-3.8, -86.5], [-1.4, -86.5], [-2.7, -30.5], [-1.2, -30.5], [0, -9.5], [-5, -9.5], [-8.7, -9.5], [5, -9.5], [0, -5.6], [0, -3], [0, -1.6]];
const UNDER = [[-17.2, -9.5], [-19.2, -9.6], [-19.1, -13.4], [-19.4, -17], [-19.6, -20.6], [-19.6, -24], [-19.6, -27.5], [-19.6, -31], [-19.6, -35.4], [-19.6, -39.6], [-20.1, -43.4], [-19.6, -46], [-19.6, -49], [-19.6, -53], [-19.6, -57], [-19.5, -60], [-17, -60], [-15.9, -60], [-22.5, -20.6], [-22.5, -28], [-22.5, -35.4], [-24.9, -20.4], [-24.9, -28], [-24.9, -35.4], [-23.8, -36.6], [-17.2, -27.5], [-15.5, -27.5], [-22.4, -57.4], [-26, -57.4], [-29.9, -57.4], [-26, -52.2], [-22.6, -63], [-30, -63], [-30, -52.2]];
const BOARDS = [[4.9, -96.1], [6.4, -79.7], [1.2, -63], [6.4, -49.5], [-2.8, -30.5]], CHALK = [[-23.8, -37.1], [-15, -27.5]];

async function campus(m, x, z, yaw, { low = false, door = 'dome', force = false } = {}) {
  stock(m); m.free(m.v.crew || []); m.v.crew = []; const h = createHouse(m, 'mit', { nodes: low ? UNDER : INFINITE, level: low ? -4.2 : 0 }), log = o => { m.v.crew.push(o); return o; }, { actor, prop } = h;
  h.actor = (...a) => log(actor(...a)); h.prop = (...a) => log(prop(...a)); if (force || m.again || !h.on) await h.stand(x, z, yaw, door); h.lock('You left. Without the robot. He watched you go. He had a sign.'); return h;
}
function smarts(m, h, guards, { kids = [], bots = [], boards = BOARDS, range = 8.5, rate = .5, zap } = {}) {
  const near = () => boards.some(([x, z]) => Math.hypot(h.mine()[0] - x, h.mine()[1] - z) < 1.5), still = () => abs(m.me.speed) < .3; let calm = 0;
  const eyes = m.sneak([...guards, ...bots], { range, half: .56, rate, label: 'Campus police', excuse: () => still() ? near() ? 1 : .8 : 0, why: 'Campus police got you. They have a STUN gun and a master\'s degree.' });
  m.each(dt => {
    calm = near() && still() ? calm + dt : 0; if (calm > .4 && !m.v.wise) { m.v.wise = true; m.toast('Looking smart. Nobody can see you.', { icon: 'star', ms: 2600 }); } if (calm > 1.5) m.bark('fitzy', ['Nod at it. Now say "trivial". Perfect.', 'Carry the two! I don\'t know what it means either!', 'You look like you owe two hundred grand. It\'s working!'], 14);
    if (eyes.value > .3 && !near()) m.bark('fitzy', ['Find a chalkboard! Stand there and look disappointed!', 'Freeze! Look at your shoes! Everybody in there looks at their shoes!'], 9); for (const g of guards) if (g.a.hp < g.a.most) m.fail('You punched a cop with a doctorate. He wrote a paper about it.', 'cop');
  });
  let box = null, left = 0; m.each(dt => { if (left > 0 && (left -= dt) <= 0) { m.free(box); box = null; } });
  m.button('buzz', { label: 'Throw free pizza', near: .9, cool: 13, icon: 'food', run: () => {
    const at = h.ahead(9), p = m.game.here(h.at(...at)); m.free(box); box = h.prop('pie', at[0], at[1], { y: .01, yaw: random() * 6 }); left = 9; m.sfx('whoosh', { vol: .4 }); m.props.toss('slice', 5, { x: p.x, y: h.floor(p.x, p.z) + .4, z: p.z }, { v: 1.6, up: 2.2, life: 9 });
    const n = h.lure([...guards, ...kids], at, { reach: 15, time: 7, look: a => a.play(random() < .5 ? 'cheer' : 'argue') }) + bots.reduce((q, b) => q + b.call(at), 0);
    if (!n) m.bark('fitzy', ['Nobody\'s close enough! That\'s eighteen bucks on the FLOOR!'], 3); else if (kids.length && random() < .6) m.bark('nerd', ['Free pizza? FREE PIZZA! Cancel my THESIS!', 'I haven\'t eaten since the midterm! In MARCH!', 'Is there a talk with it? I don\'t care. I\'ll sit through a talk.'], 3); else m.bark('cop', ['Is that pepperoni? Somebody should stay with it. In case they come back.', 'It\'s from the good place. I\'m on break.'], 3);
  } });
  return eyes;
}
function rover(m, h, points, { speed = 1 } = {}) {
  const o = h.prop('dustin', ...points[0]); let i = 1, yaw = Math.atan2(points[1][0] - points[0][0], points[0][1] - points[1][1]), pos = points[0].slice(), rest = 0, trail = null, fed = 0;
  const bot = { o, get spot() { return h.at(...pos); }, get yaw() { return yaw + h.turn; }, get down() { return fed > 0 && !trail; }, call(at) { if (Math.hypot(pos[0] - at[0], pos[1] - at[1]) > 15) return 0; trail = h.path(pos, at); fed = 8; rest = 0; return 1; } };
  m.each(dt => {
    if (m.cut.on) return; const [x, z] = h.mine(), d = Math.hypot(x - pos[0], z - pos[1]);
    if (d < .62 && !fed && !m.bot) m.fail('Arrested by a vacuum cleaner. It read you your rights and then your warranty.', 'dustin'); if (d < 6.5 && !fed && h.seen(bot)) m.bark('dustin', ['HALT. YOU ARE A MESS.', 'PLEASE DO NOT RESIST CLEANING.', 'I HAVE A TASER AND NO TRAINING.'], 9);
    if (fed > 0 && !trail) { fed -= dt; yaw += dt * 3; o.move(bot.spot, bot.yaw); m.bark('dustin', ['CRUMBS DETECTED. JUSTICE IS DELICIOUS.', 'I AM EATING THE EVIDENCE. AGAIN.'], 8); return; } if ((rest -= dt) > 0) return;
    const to = trail ? trail[0] : points[i], dx = to[0] - pos[0], dz = to[1] - pos[1], l = Math.hypot(dx, dz); if (l < (trail?.length === 1 ? .55 : .12)) { if (trail) { trail.shift(); if (!trail.length) trail = null; } else { i = (i + 1) % points.length; rest = .7; } return; }
    const turn = Math.atan2(sin(Math.atan2(dx, -dz) - yaw), cos(Math.atan2(dx, -dz) - yaw)); yaw += clamp(turn, -2.6 * dt, 2.6 * dt); if (abs(turn) < .3) { const v = min(l, (trail ? 2 : speed) * dt); pos = [pos[0] + dx / l * v, pos[1] + dz / l * v]; } o.move(bot.spot, bot.yaw);
  });
  return bot;
}
function heel(m, h, bot) {
  const at = h.room(bot), it = { pos: [at[0], at[1]] };
  m.each(dt => { if (m.cut.on || !h.on) return; const to = h.mine(), d = Math.hypot(to[0] - it.pos[0], to[1] - it.pos[1]); if (d < 1.5) return; const q = h.lead(it.pos, to), dx = q[0] - it.pos[0], dz = q[1] - it.pos[1], l = Math.hypot(dx, dz) || 1, v = min(l, d - 1.3, (d > 6 ? 8 : 5) * dt); it.pos = [it.pos[0] + dx / l * v, it.pos[1] + dz / l * v]; bot.move(h.at(...it.pos), Math.atan2(dx, -dz) + h.turn); });
  return it;
}
function doodle(m, h) {
  const T = m.game.T, c = document.createElement('canvas'); c.width = 1024; c.height = 620; const g = c.getContext('2d'); g.fillStyle = '#1b3329'; g.fillRect(0, 0, 1024, 620); g.lineCap = 'round'; g.lineWidth = 70; for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(225,235,225,${i % 2 ? .035 : .05})`; g.beginPath(); g.moveTo(90 + i * 95, 60 + i % 3 * 40); g.quadraticCurveTo(200 + i * 60, 320, 40 + i * 118, 560 - i % 4 * 45); g.stroke(); } g.translate(90, 60); g.scale(1.55, 1.55); g.strokeStyle = g.fillStyle = '#f4f1e4'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(150, 268, 46, .5, 5.4); g.moveTo(276, 238); g.arc(238, 268, 46, -2.2, 2.6); g.moveTo(160, 226); g.lineTo(158, 118); g.quadraticCurveTo(194, 44, 230, 118); g.lineTo(228, 226); g.moveTo(160, 122); g.lineTo(228, 122); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(268, 92); g.lineTo(330, 92); g.moveTo(268, 250); g.lineTo(330, 250); g.moveTo(299, 98); g.lineTo(299, 244); g.stroke(); g.font = '700 42px "Comic Sans MS", "Marker Felt", cursive'; g.fillText('L = big', 340, 182); g.fillText('Fig. 1', 32, 60); g.fillText('Q.E.D.', 352, 322);
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; const mat = new T.MeshBasicMaterial({ map }), mesh = new T.Mesh(new T.PlaneGeometry(1.9, 1.15).rotateY(PI), mat), p = m.game.pin(mesh, h.at(4.91, -94.927), { yaw: h.turn + .35, y: 1 }); mesh.name = 'Story doodle'; mesh.userData.indoors = true; mesh.visible = false; mesh.position.y = h.place.y + 1.425; mesh.rotation.x = 0;
  return m.own({ mesh, show() { mesh.visible = true; }, free() { p.free(); mesh.geometry.dispose(); map.dispose(); mat.dispose(); } });
}
function dusk(m, h) {
  const T = m.game.T, all = new T.Group(), junk = [], y = h.place.y; all.userData.indoors = true; all.name = 'Story dusk'; const set = (paint, w, d) => { const c = document.createElement('canvas'); c.width = w; c.height = d; paint(c.getContext('2d'), w, d); const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; junk.push(map); return map; };
  const add = (geo, map, colour, opacity, x, up, z, solid) => { const mat = new T.MeshBasicMaterial({ map, color: colour, transparent: solid !== true, opacity, blending: solid === 2 ? T.MultiplyBlending : solid ? T.NormalBlending : T.AdditiveBlending, depthWrite: solid === true, fog: false, side: T.DoubleSide }), o = new T.Mesh(geo, mat), p = m.game.here(h.at(x, z)); o.position.set(p.x, y + up, p.z); o.rotation.y = -h.turn; o.renderOrder = 3; o.userData.indoors = true; o.name = 'Story dusk'; junk.push(mat, geo); all.add(o); return o; };
  const sun = set((g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [a, c] of [[0, 'rgba(255,250,225,1)'], [.13, 'rgba(255,236,170,1)'], [.17, 'rgba(255,170,70,.75)'], [.45, 'rgba(255,110,40,.28)'], [1, 'rgba(255,80,30,0)']]) r.addColorStop(a, c); g.fillStyle = r; g.fillRect(0, 0, w, w); }, 256, 256);
  const ray = set((g, w, d) => { const a = g.createLinearGradient(0, 0, w, 0); for (const [q, o] of [[0, 0], [.3, .25], [.5, 1], [.7, .25], [1, 0]]) a.addColorStop(q, `rgba(255,170,80,${o})`); g.fillStyle = a; g.fillRect(0, 0, w, d); g.globalCompositeOperation = 'destination-in'; const b = g.createLinearGradient(0, 0, 0, d); b.addColorStop(0, 'rgba(0,0,0,.25)'); b.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = b; g.fillRect(0, 0, w, d); }, 64, 256);
  const sky = set((g, w, d) => { const a = g.createLinearGradient(0, 0, 0, d); for (const [q, c] of [[0, '#6f7fae'], [.35, '#e79a6a'], [.62, '#ff9a3c'], [.8, '#ffb347'], [1, '#c4532a']]) a.addColorStop(q, c); g.fillStyle = a; g.fillRect(0, 0, w, d); const b = g.createRadialGradient(w / 2, d * .74, 0, w / 2, d * .74, w * .5); for (const [q, c] of [[0, '#fffbe6'], [.19, '#fff3bf'], [.23, 'rgba(255,205,110,.85)'], [1, 'rgba(255,150,60,0)']]) b.addColorStop(q, c); g.fillStyle = b; g.fillRect(0, 0, w, d); }, 256, 288);
  add(new T.PlaneGeometry(9.4, 10.6), sky, '#ffffff', 1, 0, 5.3, .43, true); add(new T.PlaneGeometry(8.9, 2.62), null, '#ffb862', 1, 0, 1.31, -.3, 2); add(new T.PlaneGeometry(9, 9), sun, '#ffffff', .6, 0, 2.75, -.4); add(new T.PlaneGeometry(3.6, 92).rotateX(-PI / 2), ray, '#ffffff', .8, 0, .03, -46.5); for (const s of [-1, 1]) add(new T.PlaneGeometry(74, 3.8).rotateY(PI / 2), null, '#ff7a28', .1, s * 1.8, 1.95, -56); add(new T.PlaneGeometry(3.7, 74).rotateX(PI / 2), null, '#ff7a28', .07, 0, 3.25, -56);
  m.game.scene.add(all); const o = m.own({ free() { all.removeFromParent(); junk.forEach(j => j.dispose()); } }); m.v.crew.push(o); return o;
}

const mass = {
  id: 'mass', title: 'Mass Destruction', by: 'prof', icon: 'heart', after: ['ramraid'], at: m => m.off(MEMORIAL(m), 8, 0), pitch: 'Break the professor\'s robot out of MIT before they erase him at six.', par: [420, 600], clean: [8, 18], pay: 15000, tod: 'golden',
  moral: 'Brenda the forklift has asked for his number.', unlock: { id: 'gerald', text: 'Gerald says hi. Your brakes are fine. He checked.' },
  end(m) { m.indoors(null); const I = m.game.host.inside; if (I.place?.id === 'mit') I.leave('front'); },
  stages: [
    async m => {
      stock(m); const { S } = m.cut, r = MEMORIAL(m), y = r.yaw, in_ = y + PI / 2, base = { spot: m.off(r, 15, 0), yaw: in_ }, inside = m.game.host.inside; if (m.game.host.tod.mode === 'night') m.dark('golden');
      const prof = m.get('prof', () => m.actor('prof', m.off(base, 1.1, 0), in_)), f = m.get('f', () => m.actor('fitzy', m.off(base, -1, .3), in_)), k = m.get('k', () => m.actor('mack', m.off(base, -.1, -1.4), in_)); prof.face(f.spot); f.face(prof.spot);
      await m.scene(base, [
        { from: [-3, 1.5, -6], to: [-2, 1.8, -4.6], look: [2, 5, 30], lookTo: [2, 12, 60], fov: 52, free: true, wide: true, t: 3, music: 'heist', say: ['prof', 'MIT. The greatest minds on Earth, and they have arrested Gerald.'] },
        S.close(f, { t: 1.4, act: () => m.act(f, 'shrug'), say: ['fitzy', 'Who\'s Gerald?'] }),
        S.two(prof, f, { t: 3.4, act: () => m.act(prof, 'talk'), say: ['prof', 'My robot. I name everything Gerald, it saves time. He finds tumors. He is never wrong, and he has no manners at all.'] }),
        S.close(f, { side: -1, t: 1.6, say: ['fitzy', 'So what\'s he in for?'] }),
        S.close(prof, { side: -1, t: 3, act: () => m.act(prof, 'hands'), say: ['prof', 'He told the dean her car was dying. Then he got underneath it and held on.'] }),
        S.close(prof, { t: 3.6, say: ['prof', 'At six o\'clock they erase him. My grant pays fifteen thousand for one working robot. It is yours if he is still in there.'] }),
        S.two(prof, k, { t: 2.8, act: () => { prof.face(k.spot); m.act(prof, 'point'); }, say: ['prof', 'He is in the basement. Go in under the big dome, and try to look like you have loans.'] }),
      ], { face: in_ });
      await m.hold(m.walk(LAWN, -.418)); ['prof', 'f', 'k'].forEach(m.drop); m.music('tension'); m.chat([['fitzy', 'If anybody asks, you\'re pre-med!'], ['prof', 'Nobody here is pre-med, Fitzy. They are pre-breakdown.']], .8);
      m.goal('Go in under the big dome', 'Up the steps, middle door'); m.mark(DOME, { r: 1.6, icon: 'lock' }); await m.until(() => inside.on || m.far(DOME) < 2.4, { kind: 'go', spot: DOME, thing: DOME, r: 2.4, foot: true }); m.unmark();
    },
    async m => {
      const { S } = m.cut, h = await campus(m, 6.3, -100, WEST, { force: true }), cop = h.guard('cop3', [[-5.4, -100, EAST]]), kid = h.actor('student', 2.6, -97.3, 0, { play: 'text' }), art = doodle(m, h); m.v.crew.push(art); m.music('tension');
      m.chat([['fitzy', 'Look at all these geniuses. Not one of them\'s been outside since Tuesday.']], .3);
      await h.walk([4.9, -96.2], { text: 'Get to that chalkboard', sub: 'A cop is looking right at you', r: .95 }); cop.a.to(h.at(3.1, -97.9), { speed: 1.5 });
      m.goal('Stand still and look smart', 'Do not touch anything. Do not think.'); m.chat([['prof', 'Face the board and do not move. Nobody at MIT interrupts a person at a board.']], 0); let t = 0;
      await m.until(dt => { t = clamp(t + (abs(m.me.speed) < .3 && Math.hypot(h.mine()[0] - 4.9, h.mine()[1] + 96.2) < 2 ? dt : -dt * 2), 0, 3); m.meter('idle', { label: 'Looking smart', value: t / 3, tone: 'good' }); return t >= 3; }, { kind: 'still' }); m.meter('idle', null); m.sfx('coin');
      const k = h.actor('mack', 4.9, -96.1, PI); cop.off(); cop.a.halt(); cop.a.place(h.at(5.3, -98.5), h.turn - 3); kid.place(h.at(6.3, -96.9), h.turn + PI * .8); kid.play('idle');
      await m.scene({ at: h.at(4.9, -96.1), yaw: PI + h.turn }, [
        S.close(cop.a, { t: 2.2, act: () => m.act(cop.a, 'point'), say: ['cop', 'Hey. You go here? That one\'s been stuck since September. Go on, then. Unstick it.'] }),
        { from: [-.55, 1.75, -1.5], to: [-.4, 1.7, -1.05], look: [0, 1.34, 1.2], fov: 44, free: true, t: 3, act: () => { art.show(); m.sfx('tick'); m.act(k, 'point'); }, say: ['fitzy', 'Draw what you know, Mack! Draw what you KNOW!'] },
        { from: [-.05, 1.55, -.75], to: [.05, 1.5, -.4], look: [.05, 1.24, 1.2], fov: 50, free: true, t: 2.2, act: () => k.place(h.at(6, -95.7), h.turn + PI), say: ['cop', 'That\'s a dick.'] },
        S.close(kid, { t: 2.6, act: () => m.act(kid, 'cheer'), say: ['nerd', 'No, wait. Flip the sign on the left one. ...Oh my God. It balances.'] }),
        S.close(cop.a, { side: -1, t: 2.6, act: () => m.act(cop.a, 'shrug'), say: ['cop', 'I got a master\'s degree and they gave me a flashlight. Carry on, Professor.'] }),
      ], { face: PI + h.turn, fresh: m.v });
      m.free(k); m.goal('Take the hallway', 'All the way to the other end'); m.chat([['prof', 'Any board. Any time. Stand still and they cannot see you. I have not been seen since 2009.']], .2); await h.walk([0, -91.6], { text: 'Take the Infinite Corridor', sub: 'Boards make you invisible', r: 1.3 });
    },
    async m => {
      const h = await campus(m, ...(m.v.leg ? [2.9, [0, -71.7, -39.6][m.v.leg], WEST] : [0, -92.4, PI])); m.music('tension');
      const guards = [h.guard('cop', [[.3, -66.5, undefined, 2.4], [.3, -81.5, PI, 2.6]], { speed: 1.15, shift: 1 }), h.guard('cop3', [[-.3, -36.5, undefined, 2], [-.3, -60, undefined, 2.4]], { speed: 1.15, shift: 0 }), h.guard('cop2', [[0, -21.4, 0, 2.6], [0, -34.2, undefined, 1.6]], { speed: 1.05 })];
      const kids = [h.guard('student', [[-1.2, -80, 0, 4], [-1.2, -70, PI, 5]], { speed: .9, solid: false }), h.guard('jogger2', [[1.2, -54, PI, 5], [1.2, -42, EAST, 6]], { speed: .9, solid: false }), h.guard('local', [[6.2, -41.8, 0, 9], [6.9, -48.2, 0, 7]], { speed: .8, solid: false }), h.guard('tourist', [[-1.2, -36, WEST, 6], [-1.2, -25, WEST, 6]], { speed: .9, solid: false })];
      const eyes = smarts(m, h, guards, { kids }); m.chat([['fitzy', 'How long IS this hallway?!'], ['prof', 'It is called the Infinite Corridor. We are scientists, not poets.'], ['prof', 'You also have pizza. Throw it and stand back. They have not eaten since the grant ran out.']], .6);
      m.each(() => { for (const g of kids) if (m.far(g.a) < 3 && g.mode === 'beat') m.bark('nerd', ['Are you the new TA? Blink if you\'ve slept.', 'Don\'t go in there. Greg\'s in there.', 'I\'ve been walking this hallway since sophomore year.', 'Is this the exam? Is this ALL the exam?'], 11); });
      await h.walk([0, -71.4], { text: 'Sneak down the Infinite Corridor', sub: 'Cut through the classroom, or hide at a board', done: () => h.mine()[1] > -72, r: 1.4 }); m.v.leg ||= 1;
      await h.walk([0, -39.4], { text: 'Sneak down the Infinite Corridor', sub: 'Next one. The lounge has two doors.', done: () => h.mine()[1] > -40, r: 1.4 }); m.v.leg = 2;
      await h.walk([-8.3, -9.5], { text: 'Find the basement stairs', sub: 'Big lobby at the end. Door on the right.', r: 1.3 }); eyes.off();
    },
    async m => {
      const h = await campus(m, ...(m.again ? [-19.5, -10.4, 0] : [-17.3, -9.5, WEST]), { low: true, door: 'front' }), foot = h.at(-17.2, -9.5); m.music('tension');
      const post = h.guard('cop2', [[-19.5, -44, 0, 2.4], [-19.5, -33, undefined, 2.2]], { speed: 1.05 }), desk = h.guard('cop', [[-22.5, -34.6, undefined, 2.2], [-22.5, -21.4, undefined, 2.6]], { speed: 1, shift: 1 }), bot = rover(m, h, [[-19.5, -18], [-19.5, -31]], { speed: .85 }), eyes = smarts(m, h, [post, desk], { bots: [bot], boards: CHALK, range: 8 });
      m.chat([['prof', 'Careful. They gave the vacuum cleaner a stun gun. It was a student project. It got a B.']], .4);
      if (Math.hypot(h.mine()[0] + 17.2, h.mine()[1] + 9.5) > 1.6) { m.goal('Down to the basement', 'Quietly'); m.mark(foot, { r: 1.2, icon: 'flag', route: false }); await m.until(() => h.mine()[0] < -16.4, { kind: 'go', inside: true, spot: foot, thing: foot, r: 1.2, foot: true }); m.unmark(); }
      const by = z => () => h.mine()[1] < z; await h.walk([-22.6, -20.6], { text: 'Dodge Officer Dustin', sub: 'Duck into the server room. Or throw pizza at him.', r: 1.1, done: () => h.mine()[0] < -21.9 || h.mine()[1] < -31 });
      await h.walk([-22.5, -35.4], { text: 'Cut through the servers', sub: 'There is a cop in here too', r: 1.4, done: by(-34.4) });
      await h.walk([-19.6, -45.8], { text: 'Get to the robot lab', sub: 'End of the tunnel', r: 1.4, done: by(-45) }); eyes.off(); m.sfx('door');
    },
    async m => {
      const { S } = m.cut, h = await campus(m, -19.6, -48.4, 0, { low: true, door: 'front' }), bot = h.prop('gerald', -32, -57.4, { yaw: EAST, y: .13 }); m.music('comedy'); m.sfx('honk', { vol: .4 });
      await h.walk([-28.2, -57.4], { text: 'Find Gerald', sub: 'Follow the honking', r: 1.5 }); const k = h.actor('mack', -28.4, -57.1, WEST);
      await m.scene({ at: h.at(-32, -57.4), yaw: EAST + h.turn }, [
        { from: { on: bot, r: 1.6, u: 1.3, f: 3 }, to: { on: bot, r: .8, u: 1.4, f: 2.2 }, look: { on: bot, u: 1.1 }, fov: 38, t: 3, music: 'comedy', act: () => m.sfx('honk', { vol: .5 }), say: ['gerald', 'HELLO. YOUR LEFT KNEE IS FINE. YOUR RIGHT KNEE IS LYING TO YOU.'] },
        S.close(k, { d: 1.6, t: 2.4, act: () => m.act(k, 'shrug'), say: ['fitzy', 'He does that. He told me I can\'t have dairy. I cried at an ice cream truck, Mack.'] }),
        { from: [4.2, 1.7, 4.6], to: [4.7, 1.55, 5.1], look: [7.2, 1, 8.8], fov: 44, free: true, t: 2.8, say: ['gerald', 'THAT IS BRENDA. SHE IS A FORKLIFT. I FOUND A CRACK IN HER MAST. WE HAVE BEEN CLOSE EVER SINCE.'] },
        { from: { on: bot, r: -1, u: 1.3, f: 2.6 }, to: { on: bot, r: -.7, u: 1.35, f: 1.9 }, look: { on: bot, u: 1.15 }, fov: 38, t: 2.6, say: ['gerald', 'AT SIX THEY ERASE ME. I WOULD LIKE TO KEEP BRENDA. THE PLUG IS IN THE BACK. PLEASE BE GENTLE.'] },
      ], { face: WEST + h.turn, fresh: m.v }); m.free(k);
      await h.use([-32, -57.4], 'Unplug Gerald', { text: 'Break Gerald out', sub: 'Pull the plug. Do not make it weird.', r: 2.6, icon: 'heart' }); m.sfx('boost', { vol: .4 }); m.sfx('deny'); m.ui?.flash?.('#ff2a1a'); m.music('chase');
      const bell = m.snd?.loop?.('yelp', { vol: .2 }), stop = { free: () => bell?.stop() }; m.own(stop); m.v.crew.push(stop); heel(m, h, bot);
      const run = [h.guard('cop', [[-19.6, -21, PI]]), h.guard('cop3', [[-19.3, -18.6, PI]])], cab = h.at(-15.9, -60); h.chase(run, { speed: 3, why: 'Tackled in a robot lab. Gerald says you broke a rib. The small one.' });
      m.chat([['cop', 'All units, the robot is out. If he says something about your back, do NOT stop to listen.'], ['gerald', 'I AM BEING STEALTHY. MY FAN IS LOUD BECAUSE I AM NERVOUS.']], 0);
      await h.walk([-15.8, -60], { text: 'Get in the freight lift', sub: 'It has been broken since 1974. Gerald has a plan.', r: 1.2, icon: 'lock' }); m.mute(); for (const g of run) { g.off(); g.a.halt(); } void cab;
      const mk = h.actor('mack', -15, -60.7, WEST), gate = h.prop('shutter', -17.55, -60); bot.move(h.at(-15.3, -59.1), WEST + h.turn); gate.hide(true); run.forEach((g, i) => { g.a.place(h.at(-22 - i * 1.4, -59.6 - i * .9), EAST + h.turn); });
      await m.scene({ at: h.at(-15.9, -60), yaw: WEST + h.turn }, [
        { from: [.5, 1.7, -1.35], to: [.4, 1.65, -1.15], look: [0, 1.35, 6], fov: 52, wide: true, free: true, t: 2.6, act: () => run.forEach((g, i) => { g.a.to(h.at(-19 - i * .5, -59.6 - i * .9), { speed: 2.6 }); }), say: ['cop', 'Got you! That lift\'s been dead since 1974!'] },
        { from: { on: bot, r: 1, u: 1.4, f: 1.5 }, to: { on: bot, r: .7, u: 1.4, f: 1.25 }, look: { on: bot, u: 1.2 }, fov: 48, free: true, t: 2.8, act: () => { bell?.stop(); m.music('comedy'); }, say: ['gerald', 'HELLO, LIFT. EVERYBODY SAYS YOU ARE BROKEN. DID ANYBODY ASK WHERE IT HURTS.'] },
        { from: [.5, 1.7, -1.35], to: [.4, 1.65, -1.2], look: [0, 1.35, 6], fov: 52, wide: true, free: true, t: 2.4, act: () => { gate.hide(false); m.sfx('crash', { vol: .5 }); m.sfx('boom', { vol: .4 }); m.cut.shake(.6); }, say: ['cop', 'Is he... is he being NICE to it?'] },
        { from: [-.9, 1.6, 1.3], to: [-.7, 1.6, 1.25], look: [.3, 1.25, -.7], fov: 54, wide: true, free: true, roll: .16, t: 3, act: () => { m.cut.shake(.5); m.sfx('whoosh', { vol: .5 }); m.act(mk, 'cower'); }, say: ['gerald', 'SHE IS GOING UP. NOW SHE IS GOING SIDEWAYS. SHE HAS BEEN HOLDING A LOT IN.'] },
        { from: { on: bot, r: -.8, u: 1.4, f: 1.4 }, to: { on: bot, r: -.6, u: 1.4, f: 1.2 }, look: { on: bot, u: 1.2 }, fov: 48, free: true, roll: -.1, t: 2.4, say: ['gerald', 'IT WAS ONE FUSE. FIFTY YEARS. NOBODY LOOKED.'] },
      ], { face: WEST + h.turn, fresh: m.v }); bell?.stop(); await m.ui?.fade?.(true, .15);
    },
    async m => {
      const h = await campus(m, -3.7, -86.5, EAST, { force: true }), sun = dusk(m, h), bot = h.prop('gerald', -4.6, -87.3, { yaw: EAST }), pet = heel(m, h, bot), pool = []; void sun; m.music('chase'); m.ui?.fade?.(false, .35); m.sfx('coin');
      const bell = m.snd?.loop?.('yelp', { vol: .18 }), stop = { free: () => bell?.stop() }; m.own(stop); m.v.crew.push(stop);
      const first = [h.guard('cop', [[-.5, -96, PI]]), h.guard('cop3', [[.6, -97.6, PI]])], side = [h.guard('cop2', [[-2.8, -29, EAST]])], last = [h.guard('cop3', [[-6, -8, EAST]]), h.guard('cop2', [[6, -11, WEST]])];
      [[-1.15, -46.6], [-.4, -45.9], [.4, -46.4], [1.15, -45.8], [-.8, -45.1], [.05, -44.9], [.85, -44.8]].slice(0, m.game.mobile ? 6 : 7).forEach(([x, z], i) => h.actor(['student', 'tourist', 'jogger2', 'local', 'stylist', 'banker', 'student'][i], x, z, PI, { play: i % 3 === 1 ? 'cheer' : 'phone' }));
      [[1.45, -70], [-1.45, -65.5], [1.45, -58]].forEach(([x, z], i) => h.actor(['local', 'student', 'tourist'][i], x, z, PI + (i % 2 ? -.2 : .2), { play: 'phone', solid: false }));
      h.chase(first, { slick: pool, speed: 3.4, why: 'Tackled in the Infinite Corridor. It really did feel infinite.' }); let leaks = 0, sunny = false;
      m.button('leak', { label: 'Make him leak', near: .9, cool: 5, icon: 'heart', when: () => leaks < 4 && h.on, run: () => { leaks++; pool.push(h.spill(pet.pos[0], pet.pos[1], 1.05)); m.sfx('splash', { vol: .5 }); if (leaks === 1) m.chat([['gerald', 'I AM LEAKING ON PURPOSE. IT IS ONLY COOLANT. TELL THEM I AM SORRY ABOUT THEIR HIPS.']], 0); else m.bark('fitzy', ['He\'s PISSING on them! Good boy! GOOD BOY!', 'How much does he HOLD?!'], 5); } });
      h.onSlip = () => { m.v.slips = (m.v.slips || 0) + 1; m.bark('fitzy', ['HA! Look at him go! That\'s PHYSICS!', 'Down goes the master\'s degree!'], 6); };
      m.each(() => {
        const [x, z] = h.mine(), wake = (g, quick) => { if (g.mode === 'beat') { g.a.halt(); g.mode = 'hunt'; g.step = 0; g.quick = quick; first.push(g); m.bark('cop', ['Stop! That robot is GRANT FUNDED!', 'Freeze! I will taze you AND grade you!'], 5); } };
        if (z > -34 && z < -21) wake(side[0], .8); if (z > -16.5) last.forEach((g, i) => wake(g, .82 - i * .1)); if (z > -58 && z < -47 && !sunny) { sunny = true; m.chat([['nerd', 'DOWN IN FRONT! The sun only lines up with the hallway TWICE A YEAR!']], 0); }
        if (z > -50 && z < -38 && x > 2.2) m.bark('nerd', ['Greg! Wake up! There\'s a robot, and he says the fridge has been leaking since May!', 'Is this about the pizza?'], 9); if (z > -17) m.bark('gerald', ['THAT GOLF CART NEEDS A BATTERY AND A FRIEND.'], 60); if (h.on && z > -4) h.leaving = true;
      });
      m.chat([['fitzy', 'Mack? Why are you UPSTAIRS?'], ['prof', 'The sunset! Everyone will be blocking the hallway! Go through the lounge!']], .2);
      await h.walk([0, -51], { text: 'Run for the sunset!', sub: 'Make Gerald leak on them', done: () => h.mine()[1] > -52, r: 1.6 });
      await h.walk([3.8, -48.4], { text: 'Cut through the lounge', sub: 'The hallway is full of nerds', r: .9, done: () => h.mine()[0] > 3 || h.mine()[1] > -41 }); await h.walk([0, -38.4], { text: 'Out the other door', sub: 'Do not wake Greg', r: 1.6, done: () => h.mine()[1] > -39.8 && h.mine()[0] < 1.6 });
      await h.walk([0, -1.4], { text: 'Get Gerald to the street', sub: 'Out the front. Into the sun.', done: () => !h.on || h.mine()[1] > -2.4 && abs(h.mine()[0]) < 4.4 }); h.leaving = true; m.sfx('door'); bell?.stop(); if (h.on) { await m.ui?.fade?.(true, .12); m.game.host.inside.leave('front'); m.ui?.fade?.(false, .35); } m.sfx('cheer', { vol: .5 }); m.free(m.v.crew); m.v.crew = [];
      m.indoors(null); await m.wait(.3); const r = AVE(m), out = m.off(r, 7.2, 0), g2 = m.prop('gerald', m.behind(1.6, .6), { yaw: m.me.yaw }); m.car(['southie-smidge', 'brattle-minnow'], m.off(r, 5.4, 1), r.yaw); m.chat([['fitzy', 'Over here! I parked legal! I feel SICK about it!']], 0);
      m.each(dt => { const d = m.gap(g2, m.mine()), a = m.yawTo(g2, m.mine()); if (d > 1.7) g2.move(m.off({ spot: g2.spot, yaw: a }, 0, min(d - 1.6, (d > 7 ? 9 : 5.5) * dt)), a); });
      m.goal('Get to the car', 'He rolls behind you. He is not subtle.'); m.mark(out, { r: 2.6, icon: 'car' }); await m.until(() => m.far(out) < 3.4, { kind: 'go', spot: out, thing: out, r: 3.4, foot: true }); m.unmark(); m.sfx('star');
    },
    async m => {
      stock(m); const r = AVE(m); m.free(m.v.crew || []); m.indoors(null); if (!m.again || !m.me.car) { await m.hold(m.mount(['southie-smidge', 'brattle-minnow'])); const l = m.lane(r.spot, r.yaw); await m.hold(m.drive(l.spot, l.yaw)); }
      m.v.honks = 0; carry(m, 'gerald', RIDE, .8); lust(m); m.chat([['fitzy', 'He\'s on the ROOF! Why is he on the ROOF?!'], ['gerald', 'I CAN SEE ALL OF THE CARS FROM HERE. THEY ARE NOT WELL.'], ['fitzy', 'When he spots a sick one he honks to TELL them! Cover his eyes!']], .4);
      await flee(m, { text: 'Lose campus police', level: 2, sub: 'Cover his eyes, or he honks and they hear it.' }); m.v.had = m.v.honks;
    },
    async m => {
      stock(m); m.v.honks = m.v.had || 0; m.music('heist'); carry(m, 'gerald', RIDE, .8); lust(m); const l = LAB(m); m.chat([['fitzy', 'We lost them. He\'s looking at me, Mack. Why is he looking at me? What did he find?'], ['gerald', 'YOU ARE HEALTHY. YOU ARE ONLY WORRIED. IT IS ABOUT FIFTY THOUSAND.'], ['fitzy', '...Cover his eyes again.']], 1);
      await m.go(l.spot, { text: 'Take Gerald to the lab', sub: 'Ames Street. Keep covering his eyes.', r: 10, slow: 5, car: true, keep: m.markAt }); m.v.sum = m.v.honks; m.meter('honks', null);
    },
    async m => {
      stock(m); const { S } = m.cut, l = LAB(m), y = l.yaw, bot = m.get('bot2', () => m.prop('gerald', m.off(l, 4.4, 6), { yaw: y + PI })), prof = m.get('prof2', () => m.actor('prof', m.off(l, 5.6, 7.6), y + PI)), f = m.get('f2', () => m.actor('fitzy', m.off(l, 3.2, 8), y + PI)), k = m.get('k2', () => m.actor('mack', m.off(l, 4.4, 8.8), y + PI)), n = m.v.sum || 0; m.style = { score: clamp(1 - n / 6, 0, 1), label: 'Drivers warned', text: String(n) };
      const shot = (o, d = 2.4) => ({ from: { on: bot, r: -1.1, u: 1.3, f: d + .6 }, to: { on: bot, r: -.7, u: 1.35, f: d }, look: { on: bot, u: 1.15 }, fov: 38, ...o });
      await m.scene({ at: bot.spot, yaw: y + PI }, [
        shot({ t: 3, music: 'comedy', act: () => m.sfx('honk', { vol: .4 }), say: ['gerald', 'PROFESSOR. I MET A LIFT. I HAD A VERY GOOD DAY.'] }),
        S.close(prof, { t: 2.2, act: () => { prof.face(bot.spot); m.act(prof, 'point'); }, say: ['prof', 'They were going to erase you, you ridiculous machine. I had to telephone FITZY.'] }),
        shot({ t: 3, say: ['gerald', 'THE DEAN\'S BRAKES ARE STILL BAD. SOMEBODY SHOULD TELL HER.'] }, 2),
        S.close(prof, { t: 3, say: ['prof', 'She knows. She is in the reflecting pool. She would like to apologise to you.'] }),
        S.close(prof, { side: -1, t: 2.6, act: () => { prof.face(k.spot); m.act(prof, 'talk'); }, say: ['prof', 'Fifteen thousand, for one working robot. I would have paid it for a broken one. Do not tell him that.'] }),
        S.close(f, { t: 2.4, act: () => m.act(f, 'shrug'), say: ['fitzy', 'That\'s fifteen off what I owe. Gerald, buddy, any time you want to get stolen, you call me.'] }),
      ], { face: y });
    },
  ],
};

export const HEISTS = [ramraid, shill, mass, laundry];
