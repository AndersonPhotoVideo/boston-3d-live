import { MIKE } from './story-green.js';

const { PI, sin, cos, floor, random } = Math, pick = l => l[floor(random() * l.length)], zzz = ms => new Promise(r => setTimeout(r, ms));
export const KEY_LOOK = { clinic: ['heart', '#4f7f8a'] }, KEY_TUNE = { clinic: 'kitchen' };
const STOPS = [
  ['park', 'Park Street', 'The Common', 'common', 245.1, -109.4, 2.27], ['copley', 'Copley', 'Back Bay', 'backbay', 30, 33.3, -.07], ['kenmore', 'Kenmore', 'Fenway', 'fenway', 155.4, -516.2, -.03], ['central', 'Central', 'Cambridge', 'cambridgeport', 229.9, -780.5, -2.46],
  ['south', 'South Station', 'Downtown', 'chinatown', 308.5, -370.3, .49], ['haymarket', 'Haymarket', 'The North End side', 'civic', -109, -359.2, .91], ['charles', 'Charles/MGH', 'Beacon Hill', 'beacon', -200.7, -327.8, -1.52], ['ruggles', 'Ruggles', 'Northeastern', 'northeastern', -422.7, 423.9, 2.42],
  ['north','North Station','The Garden','zakim',185,123,0],['aquarium','Aquarium','Waterfront','civic',485,-35,0],
].map(([id, name, sub, k, x, z, yaw]) => ({ id, name, sub, yaw, spot: { k, x, z }, front: { k, x: x + sin(yaw) * 1.7, z: z - cos(yaw) * 1.7 } }));
const RODE = ['It smells like 1974 down here. All of it.', 'A rat held the door for me. I said thanks. He nodded.', 'Somebody has a couch down there. It\'s a nice couch.', 'I passed a guy in a conductor hat. He said "you didn\'t see me". There are no trains on that track.'];
const LOST = ['The cops stopped at the top of the stairs. One of them gagged.', 'Nobody followed you. You wouldn\'t have followed you either.'];
const TALK = [
  'I fixed Denise\'s screen. It says forty-one now. It\'s stuck on forty-one, but people love a number.', 'Computer sent me a birthday card. Then it sent flowers to the other Michael. It\'s learning.', 'Six years today. They give you a coin. I tried it in a parking meter. It took it.',
  'You see that guy with the briefcase? There\'s a sandwich in it. There\'s only ever been a sandwich in it.', 'Lenny wants the umbrella back. I told him it\'s evidence.', 'I got a letter says I\'m eligible for my own estate.', 'Duggan waves now. I liked it better when she chased me, I was in shape.',
];
const DENISE = ['If you\'re not next, you\'re early.', 'Window one\'s been closed since the marathon. Not the last one.', 'I can\'t tell you anything about anybody. But Mike says hi.'], NUMBER = ['You take 214. They are on 58. You put it back so somebody else can have the fun.', 'The machine gives you a number, then a second one, like it\'s sorry.'];
const GARY = ['Gary looks at you like you owe him flakes.', 'Gary has outlasted three managers.', 'Gary does a lap. It takes him two seconds. He looks proud.'], FORMS = ['There is a form to request the form. It is out of stock.', 'Form eleven: "Are you the deceased? Check one."'];

export function createKey(G, P, T) {
  const { ask, say, toast, sound, mem } = T, ui = () => G.mods.ui, kit = () => G.mods.story?.kit; let wait = 0, door = null, at = null, mike = null, home = null, busy = false, shown = '', mapped = false, line = floor(random() * TALK.length);
  const lostMike=()=>!!G.mods.story?.save.done.ratrace
  let candles, keeper
  function remember(){
    const p=posts()[0]
    if(!p||candles||!lostMike())return
    const group=new G.T.Group()
    function part(x,y,z,w,h,d,c,glow=false){
      const item=new G.T.Mesh(new G.T.BoxGeometry(w,h,d),glow?new G.T.MeshBasicMaterial({color:c}):new G.T.MeshStandardMaterial({color:c}))
      item.position.set(x,y,z);group.add(item)
    }
    for(let i=0;i<5;i++){
      part(i*.14,.13,.2,.09,.26,.09,0xf4e4bc)
      part(i*.14,.29,.2,.034,.072,.034,0xffbb38,true)
    }
    part(-.22,.09,.18,.12,.18,.12,0xede2cb)
    part(.23,.85,0,.05,1.7,.05,0x574938)
    part(.23,1.18,0,.55,.9,.14,0x4a6a82)
    for(const s of [-1,1])part(.23+s*.33,1.22,0,.14,.79,.19,0x3e627b)
    candles=G.pin(group,p)
  }
  const offer = (id, o) => { const s = o ? id + o.label : ''; if (shown === s) return; if (shown) ui()?.prompt?.('tkey', null); shown = s; if (o) ui()?.prompt?.('tkey', { near: 1, ...o }); };
  function build() {
    const { T: X } = G, g = new X.Group(), mat = (color, roughness = .75) => new X.MeshStandardMaterial({ color, roughness }), box = (w, h, d, x, y, z, m) => { const b = new X.Mesh(new X.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); };
    const grey = mat('#8a8f92'), dark = mat('#5f6568'), brass = mat('#b5872f', .4); box(1.35, 2.5, 1.1, 0, 1.25, 0, grey); box(1.5, .1, 1.25, 0, 2.55, 0, dark); box(.92, 2.05, .04, 0, 1.06, -.56, dark); box(.84, 1.97, .05, 0, 1.05, -.57, grey); box(.05, .14, .06, .32, 1.05, -.62, brass); for (let i = 0; i < 4; i++) box(.5, .03, .06, 0, 1.6 + i * .07, -.6, dark); g.name = 'T door'; return g;
  }
  function drop() { if (!door) return; door.pin.free(); door.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); door = null; }
  async function ride(from) {
    if (busy || !G.claim('places')) return; busy = true; offer(); sound('door');
    try {
      const list = STOPS.filter(s => s !== from), i = await ask('Every grey door', list.map(s => ({ label: s.name, sub: s.sub, icon: 'pin' })), { sub: 'The key turns. It shouldn\'t, but it does. Where to?', close: 'Back up the stairs' }); if (i < 0) return;
      const to = list[i]
      if(G.params.get('city')==='one'&&['park','copley','kenmore','south','north','aquarium'].includes(from.id)){
        const {passenger}=await import('./act-subway.js')
        await passenger(G,from,to)
      }
      const hunted = G.mods.law?.level > 0, dry = G.time - (mem.slipped ?? -999) > 180; await ui()?.fade?.(true, .4); sound('door', { rate: .7 }); await G.teleport(to.spot, 0); await kit()?.seat?.(to.front, to.yaw); await zzz(500);
      if (hunted && dry) { mem.slipped = G.time; G.mods.law.clear(); } G.dirty(); await ui()?.fade?.(false, .5); G.emit('tdoor', { from: from.id, to: to.id }); if(lostMike()) ui()?.say?.('mack','Nobody held the door this time.',{silent:true,ms:3000}); else if (hunted && dry) toast(pick(LOST), 'star', 'good'); else say('mack', hunted ? 'They were waiting at the other end. They learned.' : pick(RODE), { ms: 3000 });
    } finally { busy = false; G.release('places'); }
  }
  async function chat() {
    if (busy || !mike || !G.claim('places')) return; busy = true; offer(); mike.face('you'); mike.play('talk');
    try {
      const i = await ask('Mike', [{ label: 'What\'s the word?', sub: 'He hears it first', icon: 'speech' }, { label: 'How you doing?', sub: 'He\'ll tell you', icon: 'heart' }, { label: 'About that key', sub: 'Which doors again?', icon: 'lock' }], { who: 'mike', sub: pick(['There they are. Sit, stand, whatever.', 'Mack! You look taxed.', 'I was just talking about you. All good. Mostly good.']), close: 'Catch you later' });
      if (i === 0) { const n = G.mods.story?.main?.()[0]; if (G.mods.law?.level) await say('mike', 'The word is they\'re looking for you. Grey door, go. I never saw you.', { ms: 3400 }); else if (n) { const who = { fitzy: 'Fitzy\'s', dot: 'Dot\'s', prof: 'The Prof\'s' }[n.by] || 'Somebody\'s'; await say('mike', `${who} looking for you. "${n.title}", that's all I got. I put a pin on your map.`, { ms: 3800 }); const s = typeof n.at === 'function' ? n.at(kit()) : n.at; ui()?.map?.route?.(s); } else await say('mike', 'No word. First time in thirty years. I don\'t like it.', { ms: 3200 }); }
      else if (i === 1) await say('mike', TALK[line++ % TALK.length], { ms: 3800 }); else if (i === 2) await say('mike', 'Grey door, by the T. Eight of them still take the key. They\'re on your map. Hold your nose at Haymarket.', { ms: 3800 });
    } finally { busy = false; mike?.play('idle'); G.release('places'); }
  }
  function marks(on) { for (const s of STOPS) ui()?.map?.mark?.('tdoor-' + s.id, on ? { spot: s.spot, icon: 'lock', colour: '#7d8488', label: 'Grey door, ' + s.name, sub: 'Your T key fits' } : null); mapped = on; }
  const posts = () => { const p = G.mods.places?.at?.('clinic'), q = STOPS[0].spot; return [p && { k: p.k, x: p.x + 1.4, z: p.z + .4 }, { k: q.k, x: q.x + 2.6, z: q.z - 3.6 }].filter(Boolean); };
  function look() {
    remember()
    const clinic=G.mods.places?.at?.('clinic'), hour=G.host.tod.hour
    const holds=G.mods.story?.save.done.doorsclosing && clinic && hour>=7 && hour<17 && !G.busy && !G.me.inside && G.dist(clinic)<72
    if(holds&&!keeper){
      keeper=G.mods.cast?.spawn?.({fig:'m3',wear:'plain',top:0xd89a2a,low:0x524537},{spot:kit().off(clinic,.83,.6,clinic.yaw),yaw:clinic.yaw,solid:false,tough:true})
      keeper?.play('push')
    }
    if(!holds&&keeper){keeper.free();keeper=null}
    const have = mem.gear.tkey > 0, free = have && !G.busy && !G.paused && !G.me.inside; if (have !== mapped && ui()?.map) marks(have); if (!have) { drop(); offer(); return; }
    let near = null, best = 95; if (!G.me.inside) for (const s of STOPS) { const d = G.dist(s.spot); if (d < best) { best = d; near = s; } }
    if (near !== at || !near) { drop(); at = near; } if (near && !door && best < 80) { const g = build(); door = { g, spot: near.spot, pin: G.pin(g, near.spot, { yaw: near.yaw }) }; }
    if (mike && (lostMike() || G.busy === 'story' || G.dist(home) > 80 || mike.freed || mike.down)) { mike.free(); mike = null; } if (!mike && free && !lostMike() && G.mods.cast) { home = posts().find(p => G.dist(p) < 55) || null; if (home) { home = kit()?.open(home, .4) || home; mike = G.mods.cast.spawn(MIKE, { spot: home, yaw: PI }); } }
    if (!free || busy || G.me.car) { offer(); return; }
    if (mike && G.dist(mike.spot) < 2.4) offer('mike', { label: 'Talk to Mike', icon: 'speech', run: chat }); else if (door && G.dist(door.spot) < 2.6) offer('door', { label: 'Use T key', icon: 'lock', run: () => ride(at) }); else offer();
  }
  return {
    acts: { clinic: { window: async () => { await say('denise', pick(DENISE), { ms: 3200 }); }, ticket: async () => { sound('tick'); toast(pick(NUMBER), 'ticket'); }, fish: async () => { toast(pick(GARY), 'heart'); }, forms: async () => { toast(pick(FORMS), 'question'); } } },
    rows(b, ph) { if (mem.gear.tkey > 0) ph.row(b, { title: 'T key', sub: 'Opens the grey door at ten T stops', word: 'Map', act: () => { ph.close(); ui()?.map?.open?.(); } }); },
    tick(dt) { if ((wait -= dt) > 0) return; wait = .25; look(); }, ride, chat, get door() { return door && { spot: door.spot, stop: at?.id }; }, get mike() { return mike; }, stops: STOPS,
  };
}
