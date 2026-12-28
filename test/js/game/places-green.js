import { cast, plain } from './ui-faces.js';

const K = 'stroke="#17120f" stroke-width="5" stroke-linejoin="round"', pick = l => l[Math.floor(Math.random() * l.length)], zzz = ms => new Promise(r => setTimeout(r, ms));
cast('sage', 'Sage', '#3f8f6c', () => plain('#c08a68', '#17120f', '#8fd6b4', `<path d="M40 128C30 40 58 14 91 14s61 26 51 114l-14 2c6-50-2-72-37-72s-43 22-37 72Z" fill="#17120f" ${K}/><circle cx="91" cy="172" r="8" fill="#fff" ${K}/>`));
cast('bram', 'Bram', '#26262b', () => plain('#8a5a3c', '#17120f', '#17171a', `<path d="M134 88q10 0 10 12t-10 10" fill="none" stroke="#17120f" stroke-width="6"/><path d="M136 108q-6 16-30 18" fill="none" stroke="#17120f" stroke-width="4"/><path d="M62 118q29 14 58 0v14q-29 26-58 0Z" fill="#17120f" opacity=".85"/>`));
cast('barb', 'Barb', '#b0605a', () => plain('#dba27f', '#6f6861', '#b56a62', `${[[48, 58], [60, 36], [82, 24], [104, 24], [124, 36], [135, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#6f6861" ${K}/>`).join('')}<g fill="none" stroke="#7a9ac0" stroke-width="5"><path d="M54 90h34c-2 22-32 22-34 0ZM95 90h34c-2 22-32 22-34 0Z"/></g><path d="M66 146q25 24 50 0" fill="none" stroke="#f0c46a" stroke-width="6"/>`));
cast('earl', 'Earl', '#6a7a5a', () => plain('#efb9a0', '#e4e2de', '#6a7a5a', `<path d="M50 58q41-34 82 0-41-14-82 0Z" fill="#efb9a0"/><path d="M58 112q33-14 66 0-33 16-66 0Z" fill="#e4e2de" ${K}/><circle cx="116" cy="92" r="24" fill="#cfeaf2" fill-opacity=".55" stroke="#8a5a34" stroke-width="7"/><path d="M130 112l26 44" stroke="#8a5a34" stroke-width="10" stroke-linecap="round"/>`));

export const GREEN_LOOK = { hi: ['drone', '#3f8f6c'], barbs: ['heart', '#b0605a'] };
export const GREEN_TUNE = { hi: 'airy', barbs: 'kitchen' };
const HI = ['Welcome in. Take a breath. Not that kind yet.', 'Hey. No pressure. We don\'t say "buy" here, we say "leave with".', 'I sensed you before the door did.'];
const DEAR = ['There you are! You\'re thin. Sit.', 'Watch the cat. He runs the floor.', 'Tell Dot she still owes me for bingo.', 'Kettle\'s on. So is Earl, a little.'];
const SMELL = ['Pine. Citrus. A hint of rent.', 'It smells like a skunk that went to a good college.', 'You smelled the display one. It\'s a painted walnut.', 'Notes of leather, lemon, and the back seat of your cousin\'s Corolla.'];
const BRAM = ['I used to do the door at a club. Now people thank me. I don\'t like it.', 'Somebody asked if the plant is real. It\'s our regional manager.', 'My tablet says you\'re "curious but cautious". Mine says "divorced".', 'You\'re good. I remember faces. It\'s a curse.'];
const EARL = ['Forty-one years married. The secret is I agreed to that number.', 'I was a mailman. Dogs, snow, the Kennedys. Nothing scares me now but stairs.', 'She used to grow tomatoes. Then the tomatoes started paying the mortgage.', 'I don\'t partake. I just stand near it and enjoy the news.', 'That young fella from the glass place on Newbury came in with a tape measure. I measured him back.'];
const BADGE = ['The door asks for your badge. Then it asks how you\'re feeling.', 'A small red light. A small voice: "We\'re not there yet as a relationship."'];
const LIGHT = ['Oh. Oh, that\'s nice. Hello, everything.', 'Okay. That\'s the good kind. I can hear my shoes.', 'I am going to be so normal about this.', 'Slow down, city. Nobody\'s chasing you. ...Me. Nobody\'s chasing me.'];

export const STASH = [
  { id: 'focus', name: 'Focus.', sub: 'One joint, four boxes', secs: 75 }, { id: 'pro', name: 'Pro.', sub: 'The same joint, darker jar', secs: 80 }, { id: 'knuckle', name: "Barb's Knuckle", sub: 'Hand rolled. Looks like a knuckle', secs: 95 },
];

export function createGreen(G, P, T) {
  const { ask, say, toast, sound, night, food, heal, bought, mem } = T, ui = () => G.mods.ui, inside = P.inside; mem.stash ||= {}; mem.carded ||= {}; const slow = []; let puffing = false, offer = 0, out = null, asking = false;
  const own = () => STASH.filter(s => mem.stash[s.id] > 0), add = (id, n = 1) => { mem.stash[id] = (mem.stash[id] || 0) + n; G.dirty(); }, later = (wait, secs, line) => slow.push({ wait, secs, line });

  async function smoke(id) {
    const s = STASH.find(q => q.id === id) || own()[0]; if (!s || !(mem.stash[s.id] > 0) || puffing) return false;
    if (G.me.inside) { toast('Not in here. Even they have rules. Step outside.', 'question'); return false; } if (G.me.car) { toast('Not behind the wheel. Park it, get out, then get up.', 'car', 'bad'); return false; } if (G.busy === 'cut' || G.busy === 'race' || G.paused) return false;
    puffing = true; offer = 0; ui()?.prompt?.('smoke', null); mem.stash[s.id]--; mem.smoked = (mem.smoked || 0) + 1; G.dirty(); const pl = G.mods.cast?.player; pl?.smoke?.(); sound('tick', { rate: .6, vol: .5 }); await zzz(1000); if (G.me.inside || G.me.car) { puffing = false; return true; } night.smoke(s.secs); await zzz(1500); pl?.smoke?.();
    if (mem.smoked === 1) toast('High. Slow, easy, starving. Food heals more for a while.', 'heart', 'good'); else if (!ui()?.talking && !G.busy) say('mack', pick(LIGHT), { ms: 2600 }); await zzz(2200); puffing = false; G.emit('smoke', { id: s.id }); return true;
  }

  const CARD = {
    hi: { who: 'bram', title: 'ID, please', sub: 'I check the face, then the card, then I ask how you\'re doing.', list: [['Hand over the license', 'The photo is from a hard Tuesday', 'It says organ donor. Good for you. Which ones? Don\'t tell me. Go ahead in.', 1], ['Hand over a library card', 'It does have a barcode', 'This is nine years overdue. I can\'t let you in and I can\'t let you keep it.', -1], ['"Do I look twenty?"', 'You feel great about this one', 'You look like you\'ve been twenty twice. Card.', 0]] },
    barbs: { who: 'earl', title: 'Hold it right there', sub: 'Card. Slowly. I\'ve got the glass out and it takes me a minute.', list: [['Hand over the license', 'He is already squinting', 'Nineteen... ninety... hang on, it\'s upside down. You\'re fine. Wipe your feet.', 1], ['"Barb knows me"', 'Worth a shot', 'Barb knows everybody. Barb knew Nixon. Card.', 0], ['Show him your knees', 'They crack on command', 'Well, that\'s not a child\'s knee. Go on, sit down before it gets worse.', 1]] },
  };
  async function carded(p) {
    const c = CARD[p.id]; if (!c || mem.carded[p.id] || asking || P.busy || !G.claim('places')) return; asking = P.busy = true; let r = 0, shut = false;
    try {
      while (!r) { const i = await ask(c.title, c.list.map(([label, sub]) => ({ label, sub, icon: 'person' })), { who: c.who, sub: c.sub, close: 'I left it in the car' }); if (i < 0) { shut = true; break; } r = c.list[i][3]; await say(c.who, c.list[i][2], { ms: 3000 }); }
      if (r > 0) { mem.carded[p.id] = 1; G.dirty(); sound('pass', { vol: .4 }); }
    } finally { asking = P.busy = false; G.release('places'); }
    if (r < 0 || shut) { if (inside.on?.place.id === p.id) await inside.leave(Object.keys(p.doors)[0]); if (r < 0) toast('Bram kept the library card. There will be a fine.', 'person', 'bad'); }
  }

  async function shop(title, who, sub, close, list) { const i = await ask(title, list.map(([label, s, price, , icon]) => ({ label, sub: s, price, icon: icon || 'fire' })), { who, sub, close }); if (i < 0 || list[i][2] && !G.spend(list[i][2], list[i][0])) return; bought(list[i][0], 'weed'); await list[i][3](); }
  const roll = (id, line) => () => { add(id); offer = 1; toast(line, 'fire', 'good'); };
  const sage = () => shop('hi.', 'sage', 'Before I show you anything: where are you, emotionally, on a scale of one to Tuesday?', 'I need to sit with this', [
    ['Focus.', 'A joint. There is a setup process', 38, roll('focus', 'Focus. is in your pocket. The box it came in is in your other pocket.')],
    ['Pro.', 'For professionals. Of what, we don\'t ask', 99, roll('pro', 'Pro. It weighs exactly the same. You weigh sixty dollars less.')],
    ['The Mint', 'Eat it and wait. People never wait', 18, () => { later(35, 110, 'Nothing\'s happening. Nothing\'s... oh, the mint. Hi, mint.'); toast('A very small mint. You feel nothing. You say so out loud.', 'star'); }, 'star'],
    ['hi. Care+', 'If you drop it, we feel bad with you', 20, async () => { await say('sage', 'You\'re covered for two years of drops, spills and second thoughts.', { ms: 3000 }); }, 'heart'],
  ]);
  const barb = () => shop("Aunt Barb's Garden Club", 'barb', 'What hurts, sweetheart? And don\'t say nothing, I saw you walk in.', 'Just visiting, Barb', [
    ["Barb's Knuckle", 'Rolled this morning during her shows', 12, roll('knuckle', 'It looks like a knuckle. It hits like one too.')],
    ['Three for the ride', 'She worries', 30, () => { add('knuckle', 3); offer = 1; toast('Three Knuckles, wrapped in a napkin with a turkey on it.', 'fire', 'good'); }],
    ['Settling tea', 'Clears a drunk head. Grows hair', 5, () => { night.water(); heal(20); toast('Peppermint and authority. You are completely sober.', 'heart', 'good'); }, 'heart'],
    ['A doily', 'It\'s a doily', 2, () => { mem.doily = (mem.doily || 0) + 1; toast(mem.doily > 1 ? `You own ${mem.doily} doilies. People are starting to talk.` : 'You own a doily. Something in you settles.', 'star'); }, 'star'],
  ]);
  async function brownie() {
    const day = Math.floor(Date.now() / 864e5); if (mem.brownie === day) { await say('barb', 'That\'s two, I counted. Two is how my cousin Ray ended up in New Hampshire.', { ms: 3400 }); return; }
    mem.brownie = day; food(25); later(40, 120, 'That brownie had no... wait. Wait. There it is.'); G.dirty(); sound('burp', { vol: .3 }); toast('Free, warm, and heavier than it looks. Give it a minute.', 'heart', 'good');
  }
  async function cat() { mem.cat = (mem.cat || 0) + 1; G.dirty(); if (mem.cat % 5 === 0) { G.emit('hurt', { by: 'cat', amount: 2 }); toast('He decided that was enough. You have been notified.', 'question', 'bad'); return; } heal(6); toast(pick(['His name is Senator. He has done nothing for years and everybody loves him.', 'He purrs like a boat.', 'He lets you. It feels like winning something.']), 'heart', 'good'); }
  async function clock() { sound('tick'); await zzz(260); sound('quack', { rate: 1.7, vol: .4 }); toast('It says 4:20. It has said 4:20 since they plugged it in.', 'star'); }

  function rows(b, ph) { for (const s of own()) ph.row(b, { title: `${s.name} x${mem.stash[s.id]}`, sub: s.sub, word: 'Smoke', act: () => { ph.close(); smoke(s.id); } }); }
  function hint() { if (offer <= 0 || !own().length || G.me.inside) return; offer = 0; ui()?.prompt?.('smoke', { label: 'Light up', near: 5, icon: 'fire', run: () => smoke() }); setTimeout(() => ui()?.prompt?.('smoke', null), 9000); }
  G.on('leave', ({ id }) => { out = CARD[id] && offer > 0 ? P.at(id) : null; });

  return {
    acts: {
      hi: { sage, table: async () => { toast(pick(SMELL), 'star'); }, pro: async () => { toast('Same plant. Same jar. The label says "for those who know". You do not know.', 'star'); }, bram: async () => { await say('bram', pick(BRAM), { ms: 3400 }); }, team: async () => { sound('deny'); toast(pick(BADGE), 'lock'); } },
      barbs: { barb, earl: async () => { await say('earl', pick(EARL), { ms: 3600 }); }, cat, brownie, clock },
    },
    rows, smoke, own, add,
    welcome(p) {
      if (!CARD[p.id]) return; if (mem.carded[p.id]) { if (G.busy || G.params.has('hush')) return; setTimeout(() => { if (P.now?.id !== p.id || P.busy || G.busy) return; if (p.id === 'hi') say('sage', pick(HI), { ms: 2800, soft: true }); else say('barb', pick(DEAR), { ms: 2800, soft: true }); }, 900); return; }
      setTimeout(() => { if (P.now?.id === p.id && !G.busy) carded(p); }, 1100);
    },
    tick(dt) { if (out && !G.me.inside && !G.me.car && !G.busy && G.dist(out) > 3.6) { out = null; hint(); } for (let i = slow.length; i--;) { const s = slow[i]; if (G.busy === 'cut' || (s.wait -= dt) > 0) continue; slow.splice(i, 1); night.smoke(s.secs); if (!ui()?.talking && G.busy !== 'places') say('mack', s.line, { ms: 3000, soft: true }); } },
  };
}
