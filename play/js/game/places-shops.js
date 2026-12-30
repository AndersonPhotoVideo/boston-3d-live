
import { createFx } from './places-fx.js';
import { createBuzz } from './places-buzz.js';
import { createBars, BAR_TUNE, BAR_BUZZ, BAR_HELLO } from './places-bars.js';
import { createGreen, GREEN_TUNE } from './places-green.js';
import { createKey, KEY_TUNE } from './places-key.js';
import { drawl } from './places-tunes.js';
import { createNanaHome } from './nana-home.js';

const TUNE = { joes: 'shop', joes2: 'shop', sullys: 'bar', lou: 'heist', threads: 'shop', nana: 'kitchen', prof: 'lab', club: 'club', barber: 'bar2', mikes: 'shop', modern: 'shop', sigari: 'bar', giacomos: 'kitchen', ...BAR_TUNE, ...GREEN_TUNE, ...KEY_TUNE }, BUZZ = { sullys: .45, club: .8, mikes: .4, giacomos: .5, ...BAR_BUZZ }, NORTH = new Set(['mikes', 'modern', 'sigari', 'giacomos']);
const pick = l => l[Math.floor(Math.random() * l.length)], zzz = ms => new Promise(r => setTimeout(r, ms));

const HELLO = {
  ...BAR_HELLO,
  joes: ['joe', ["Mug o' Joe's. What do you want and why is it a Boston cream?", 'We got hot, we got iced, we got attitude.', 'Next! No, you. The one who looks like that.']],
  joes2: ['joe', ["Same menu as the other one. Don't ask me why it's better.", 'You want fresh? Come back in 1998.']],
  sullys: ['sully', ['Sit down. Not there. Fine, there.', 'Beer\'s cold. I\'m not.', 'If Kevin asks, we\'re closed.']],
  lou: ['lou', ['Everything in here\'s got a story. Don\'t ask me for the story.', 'Buying, selling, or hiding?', 'No receipts, no refunds, no eye contact.']],
  threads: ['margaux', ['Welcome to Threads. Oh. Oh no. We can help you.', 'Is the flannel a joke? Please say it\'s a joke. I\'ll laugh.']],
  nana: ['dot', ['There you are! You look terrible. Sit. Eat.', 'Wipe your feet, I just did the floor in 1974.', 'Sauce is on. So is the horse racing.']],
  prof: ['prof', ['Do not touch the coil. Do not look at the coil. Hello, Mack!', 'Perfect timing. I need someone with two arms.']],
  club: ['tiffany', ['Welcome to the Sticky Floor! That\'s not a brand, that\'s a warning!', 'Drinks left, dignity right!']],
  barber: ['vinny', ['Sit down. Who did this to you? ...YOU did this to you?', 'Haircut\'s twelve bucks. The advice, you can\'t stop me.']],
};
const KEVIN = ['They said I can\'t come in without a hat. So.', 'They banned me from the bar. I\'m not IN the bar. I\'m beside the bar.', 'I won a dart here once. Not a game. A dart.', 'You ever go around a rotary, like, nine times? And think, yeah. That\'s me.', 'I could\'ve gone pro. I just never found out in what.', 'My lawyer\'s banned too. That\'s where I met him.'];
const SONGS = ['Wicked Lonely', 'Pahk My Heart', 'Dumpster Rain', 'Bridge Toll Blues', 'My Ex Drives a Zamboni', 'Storrowed'];
const GOSSIP = ['Duggan\'s saving up for a second horse. She thinks the first one\'s lonely.', 'Chip pays a guy to laugh at his jokes. I do that guy\'s hair. He\'s miserable.', 'Lou sold the same guitar eleven times. To the same guy.', 'There\'s sixty flamingos out there. Guy sat right there and told me he counted. Nice guy. No family.', 'You see a truck go down Storrow, stay behind it. Good furniture, some of it.', 'A loan shark went to see Nana Dot once. Came out with leftovers. Changed careers.'];
export const GADGETS = [
  { id: 'shush', name: 'The Shusher', sub: 'Fries every police radio. All stars gone', price: 900, say: 'Radios: toast. Cops: confused.' },
  { id: 'shrink', name: 'Shrink Ray', sub: 'Tiny pedestrians for a minute', price: 350, say: 'Everybody nearby is now pocket size.' },
  { id: 'grow', name: 'Unshrink Ray', sub: 'Same ray, wired backwards', price: 350, say: 'Oh no. They are all huge.' },
  { id: 'pill', name: 'Meatball Pill', sub: 'A full dinner in one pill. Full health', price: 220, say: 'Tastes like Sunday.' },
];

export function createShops(G, P) {
  const { sound, inside } = P, ui = () => G.mods.ui, ask = async (t, l, o) => (await ui()?.ask?.(t, l, o)) ?? -1, toast = (t, icon = 'star', tone = 'info', soft = false) => ui()?.toast?.(t, { icon, tone, soft }), say = (who, t, o) => ui()?.say?.(who, t, o);
  const mem = G.keep('shops', { safe: 0, day: 0, junk: 0, gear: {}, jukes: 0, round: 0 }), heal = amount => G.emit('heal', { amount }), crowd = () => inside.crowd;
  const fx = createFx(G), night = createBuzz(G, { toast, sound, say });
  let ray = 0, hush = null, mine = null, buzz = null, party = 0;
  const bought = (id, kind) => { sound('buy'); G.emit('bought', { id, kind, place: P.now?.id }); };
  const games = () => import('./places-games.js');
  let want = null, lull = 0, slowed = false;
  function tune(name) { const s = G.mods.sound; if (!s?.music || !name && !mine || s.now && s.now !== mine) return; want = name; mine = name && night.high > 0 ? drawl(name) : name; s.music(mine); }
  function mellow(dt) { if ((lull -= dt) > 0) return; lull = .5; const on = night.high > 0, s = G.mods.sound; if (on !== slowed) { slowed = on; if (want && want !== 'haze') tune(want); } if (on && !want && !G.me.car && !G.me.inside && !s?.now && !G.busy) tune('haze'); else if (want === 'haze' && (!on || G.me.car || G.busy === 'cut')) tune(null); }
  const calm = n => { const l = G.mods.law; if (!l?.level) return false; if (l.level > n) return false; l.clear?.(); return true; };
  const jab = s => { ui()?.flash?.(s); G.emit('shake', { size: .5 }); };
  const today = () => Math.floor(Date.now() / 864e5);

  async function wager(title, who, list, sub) { if(G.mods.story?.save.done.doorsclosing) list=list.filter(row=>!/kevin/i.test(row[0])); const i = await ask(title, list.map(([label, s, bet]) => ({ label, sub: s, price: bet })), { who, sub, close: 'Not today' }); return i < 0 ? null : list[i]; }

  async function donuts() {
    const list = [
      ['Regular coffee', 'Four sugars. That is regular', 3, () => { food(12, 10); say('mack', 'Hot. Bad. Perfect.'); }],
      ['Boston cream', 'Feels like a hug from a bank teller', 5, () => { food(30); toast('Health up', 'heart', 'good'); }],
      ['The Trash Cruller', 'Every donut, once more, with feeling', 12, () => { food(100, 40); sound('burp'); toast('Fully healed. Slightly haunted.', 'heart', 'good'); }],
      ['A dozen for the cops', 'Lose up to 2 stars', 60, () => { if (calm(2)) { sound('cheer'); toast('Two dozen officers have lost interest in you.', 'star', 'good'); } else toast(G.mods.law?.level > 2 ? 'They took the donuts and kept the grudge.' : 'No cops around. You ate the dozen.', 'star'); food(20, 25); }],
    ];
    const i = await ask("Mug o' Joe's", list.map(([label, sub, price]) => ({ label, sub, price, icon: 'heart' })), { who: 'joe', sub: 'Order fast. There is a guy behind you. There is always a guy.', close: 'Just the smell' });
    if (i < 0) return; if (!G.spend(list[i][2], list[i][0])) return; bought(list[i][0], 'food'); list[i][3]();
  }
  async function mystery() {
    if (!G.spend(2, 'Mystery donut')) return; sound('splash', { vol: .4 }); await zzz(350); const n = G.keep('visits').mystery = (G.keep('visits').mystery || 0) + 1, r = Math.random();
    if (n === 3 || r < .1) { P.closet.win('donut'); return; }
    if (r < .34) { sound('burp'); heal(15); toast('Clam jelly. You kind of like it.', 'heart', 'good'); } else if (r < .52) { const c = 5 + Math.floor(Math.random() * 40); G.pay(c, 'Money in a donut'); toast(`There was $${c} in it. Do not ask.`, 'cash', 'good'); } else if (r < .72) { sound('fart'); jab('#c8ff5a'); toast('Expired. So is your dignity.', 'question', 'bad'); G.emit('hurt', { by: 'donut', amount: 4 }); } else if (r < .88) { night.sip(14); toast('Rum filling. It is nine in the morning somewhere.', 'star'); } else { sound('quack'); toast('It quacked. You both walk away.', 'question'); }
  }
  async function photo() { if (!G.spend(5, 'Souvenir photo')) return; sound('camera'); ui()?.flash?.('#ffffff'); crowd()?.cheer(1.2); await zzz(300); toast(pick(['You are now legally a cruller.', 'Eyes closed. Again.', 'That one is going on the wall of shame.']), 'camera', 'good'); }

  async function bar() {
    const list = [
      ['Sully Lager', 'It is beer', 6, () => { heal(8); tipsy(16); }], ['Dumpster Water', 'House cocktail. Glows', 14, () => { heal(18); tipsy(34); sound('burp'); }], ['Pickled egg', 'From the jar. THE jar', 1, () => { Math.random() < .5 ? (food(25), toast('Delicious. This scares you.', 'heart', 'good')) : (sound('fart'), G.emit('hurt', { by: 'egg', amount: 6 }), toast('That egg could vote.', 'question', 'bad')); }], ['Buy the regulars dinner', 'They will talk about it for years', 120, () => { crowd()?.cheer(4); sound('cheer'); mem.round++; toast(`Loved at Sully's: ${mem.round} time${mem.round > 1 ? 's' : ''}`, 'heart', 'good'); }], ['Glass of water', 'Sobers you up. Shame included', 0, () => { night.water(); toast('Everyone saw you order that.', 'heart'); }]];
    const i = await ask("Sully's", list.map(([label, sub, price]) => ({ label, sub, price, icon: 'heart' })), { who: 'sully', sub: 'Cash only. No tabs. Especially not you.', close: 'Just sitting' });
    if (i < 0) return; if (list[i][2] && !G.spend(list[i][2], list[i][0])) return; bought(list[i][0], 'drink'); list[i][3]();
  }
  const tipsy = s => night.sip(s), food = (n, k = 14) => { heal(night.food(n)); night.eat(k); };
  async function darts() {
    const w = await wager('Darts for money', 'sully', [['Kevin', 'Cannot find the board', 20, 'kevin'], ['Fitzy', 'Cheats, badly', 100, 'fitzy'], ['Sully himself', 'He owns the board', 500, 'sully']], 'Two rounds, three darts each. High score takes it all.');
    if (!w || !G.spend(w[2], 'Darts bet')) return; const r = await (await games()).darts(G, { rival: w[3], drunk: Math.min(1, night.drunk / 60), sound });
    if (r.win) { G.pay(w[2] * 2, `Beat ${w[0]} at darts`); sound('coin'); crowd()?.cheer(3); toast(`+$${w[2]} from ${w[0]}`, 'cash', 'good'); } else if (r.tie) { G.pay(w[2], 'Darts tie'); toast('Tie. Bets back.', 'cash'); } else if (!r.quit) say('sully', 'The wall\'s undefeated.');
    G.emit('game', { id: 'darts', win: !!r.win, score: r.you, rival: w[3] });
  }
  async function bell() { if (!G.spend(40, 'Rang the bell')) return; sound('star', { rate: 1.6 }); await zzz(160); sound('star', { rate: 1.6 }); crowd()?.cheer(5); sound('cheer'); toast("Ring the bell, buy the bar. That's the law.", 'heart', 'good'); mem.round++; }
  async function jukebox() { if (!G.spend(1, 'Jukebox')) return; mem.jukes++; const s = SONGS[mem.jukes % SONGS.length]; sound('coin'); toast(`Now playing: ${s}`, 'star'); tune(mem.jukes % 2 ? 'bar2' : 'bar'); if (mem.jukes % 5 === 0) { crowd()?.cheer(2); sound('boo'); } }
  async function scratch() {
    if (!G.spend(5, 'Scratch ticket')) return; for (let i = 0; i < 3; i++) { sound('dice', { vol: .4 }); await zzz(240); } const r = Math.random(), win = r < .004 ? 2000 : r < .03 ? 100 : r < .12 ? 20 : r < .34 ? 5 : 0;
    if (win) { G.pay(win, 'Scratch ticket'); sound(win > 50 ? 'cheer' : 'coin'); if (win > 50) crowd()?.cheer(4); toast(win === 5 ? 'You won five dollars back. A living.' : `WINNER: $${win}!`, 'cash', 'good'); } else toast(pick(['Two lobsters and a clam. Nothing.', 'So close. It is always so close.', 'You have won: a small rectangle.']), 'cash', 'bad');
  }

  const GUNS = [['The Little Guy', 'Pistol. Fits in a chowder bowl', 450, 1, 45, 'Pistol rounds', 40, 30], ['Uncle Pump', 'Shotgun. Loud at weddings', 1200, 2, 18, 'Shotgun shells', 60, 12], ['The Stapler', 'MAC-10. Staples everything', 2400, 0, 96, 'MAC-10 rounds', 90, 64]];
  async function guns() {
    for (;;) {
      const list = GUNS.map(([n, s, price, i, rounds, an, ap, ar]) => P.arms.own[i] ? { label: an, sub: `${ar} more. You have ${P.arms.spare[i]} spare`, price: ap, icon: 'gun', go: () => { P.arm(i, ar); bought('ammo' + i, 'ammo'); } } : { label: n, sub: s, price, icon: 'gun', go: () => { P.arm(i, rounds); bought('gun' + i, 'gun'); say('lou', pick(['You didn\'t get this from me. You got it from Kevin.', 'The safety\'s that thing. Or that thing. One of them.', 'Nice choice. My mother keeps one by the bed.'])); } });
      const i = await ask('Under the counter', list, { who: 'lou', sub: 'You are not a cop. You would have to tell me.', close: 'I saw nothing' }); if (i < 0) return; if (!G.spend(list[i].price, list[i].label)) continue; list[i].go();
    }
  }
  async function junk() {
    const day = today(), left = mem.day === day ? 3 - mem.junk : 3; if (left <= 0) { say('lou', 'I bought enough of your garbage today. Tomorrow, more garbage.'); return; }
    const things = [['A watch. Still ticking', 80], ['Half a trombone', 45], ["Somebody's left ski", 30], ['A signed baseball (you signed it)', 25], ['A haunted toaster', 60], ['Your good name', 5], ['A box of VHS weddings', 35], ['One roller skate', 28]], t = things[(day * 3 + mem.junk + left) % things.length], fair = t[1];
    const i = await ask(`You find in your coat: ${t[0].toLowerCase()}`, [{ label: `Ask for $${fair}`, sub: 'He will grumble', icon: 'cash' }, { label: `Ask for $${fair * 2}`, sub: 'He might laugh', icon: 'cash' }, { label: `Ask for $${fair * 5}`, sub: 'He might throw the shark at you', icon: 'cash' }], { who: 'lou', sub: `Lou squints. ${left} deal${left > 1 ? 's' : ''} left today.`, close: 'Keep it' });
    if (i < 0) return; if (mem.day !== day) { mem.day = day; mem.junk = 0; } mem.junk++; G.dirty(); const odds = [1, .5, .16][i], got = fair * [1, 2, 5][i];
    if (Math.random() < odds) { G.pay(got, 'Sold junk to Lou'); sound('coin'); say('lou', i === 2 ? 'I hate you. Take it. Get out. See you tomorrow.' : 'Fine. You\'re robbing me. Usually it\'s the other way around.'); } else { sound('boo', { vol: .4 }); G.pay(2, 'Pity from Lou'); say('lou', 'Ha! No. Here\'s two bucks for making me laugh.'); }
  }
  async function shark() { sound('whoosh', { vol: .7 }); jab('#ff3b2f'); sound('punch'); await zzz(420); G.emit('hurt', { by: 'shark', amount: 3 }); if (!P.closet.win('shark')) toast(pick(['Still got it. The shark, I mean.', 'He remembers you.', 'You lost an eyebrow. The left one.']), 'question'); say('lou', "That's Duane. He's been dead since '86 and he's still the best salesman here."); }

  async function threads() { const o = await P.closet.shop('margaux'); if (o) { crowd()?.cheer(1.5); if (calm(3)) toast('New look. The cops have no idea.', 'star', 'good'); } }
  async function hats() { await P.closet.hats('margaux'); }
  async function mirror() { P.closet.admire(9); sound('camera', { vol: .5 }); say('mack', pick(['Damn. No, wait. Damn.', 'The mirror flinched first.', 'Sleeves: two. Off to a good start.'])); }

  async function nana() {
    const i = await ask("Nana Dot's kitchen", [{ label: 'Eat something', sub: 'Not a question. Full health', price: 0, icon: 'heart' }, { label: 'Save and take a nap', sub: 'Everything kept. Plastic on the couch', price: 0, icon: 'flag' }, { label: 'Ask Nana for advice', sub: 'You will regret the volume', price: 0, icon: 'speech' }, { label: "Slip a twenty in Nana's purse", sub: 'She will know', price: 20, icon: 'cash' }], { who: 'dot', close: 'Love you, bye' });
    if (i === 0) await sauce(); else if (i === 1) { await ui()?.fade?.(true, .5); heal(100); night.nap(); G.dirty(); G.emit('save', {}); await zzz(700); await ui()?.fade?.(false, .5); toast('Saved. You smell like garlic.', 'flag', 'good'); }
    else if (i === 2) await say('dot', pick(['Never trust a man in a clean truck.', 'If a cop asks, you were here. Eating. You had seconds.', 'Loan sharks are like pasta. Hot water, ten minutes, they go soft.', 'Buy low, sell high, and hide it in the freezer behind the peas.', 'That Chip? I changed his father. Ugly then too.', 'You want respect in this town? Double-park with confidence.']));
    else if (i === 3 && G.spend(20, "Nana's purse")) { sound('coin'); mem.gift = (mem.gift || 0) + 1; say('dot', mem.gift % 3 ? 'I saw that. You\'re my favorite. Don\'t tell Fitzy.' : 'Again with the twenties? Fine. When I go, you get the good lamp.'); }
  }
  async function sauce() { sound('splash', { vol: .4 }); await zzz(300); food(100, 110); toast('Full health. Full everything.', 'heart', 'good'); say('dot', pick(['Too much? What\'s too much? Hold the plate up.', 'You\'re skin and bones and bad decisions.', 'You want the secret? I was angry at your grandfather when I made it.'])); }
  const stash = () => { const d = today(); mem.last ||= d; const n = Math.min(14, d - mem.last); if (n > 0 && mem.safe) { const got = Math.round(mem.safe * (1.02 ** n - 1)); mem.safe += got; mem.last = d; G.dirty(); return got; } mem.last = d; return 0; };
  async function safe() {
    const grew = stash();
    for (;;) {
      const has = `$${mem.safe.toLocaleString('en-US')}`, i = await ask(`The safe: ${has}`, [{ label: 'Stash half', sub: 'Cops and hospitals cannot touch it', price: G.cash > 1 ? '$' + Math.floor(G.cash / 2).toLocaleString('en-US') : '', disabled: G.cash < 2, icon: 'cash' }, { label: 'Stash it all', sub: 'Walk out light', price: G.cash ? '$' + G.cash.toLocaleString('en-US') : '', disabled: G.cash < 1, icon: 'cash' }, { label: 'Take $500', sub: 'Walking around money', disabled: mem.safe < 1, icon: 'cash' }, { label: 'Take everything', sub: 'What did you do', disabled: mem.safe < 1, icon: 'cash' }], { who: 'dot', sub: grew ? `Nana's interest: $${grew}. She will not explain it.` : 'Nana pays 2 percent a day. Do not ask how.', close: 'Shut the safe' });
      if (i < 0) return; if (i < 2) { const n = i ? G.cash : Math.floor(G.cash / 2); if (G.spend(n, 'Into the safe')) mem.safe += n; } else { const n = i === 2 ? Math.min(500, mem.safe) : mem.safe; mem.safe -= n; G.pay(n, 'Out of the safe'); } sound('coin'); G.dirty();
    }
  }
  async function cards() { const w = await wager('Blackjack with Nana', 'dot', [['Friendly', 'Nana is never friendly', 25], ['Serious', 'She takes her teeth out', 100], ['Mortgage', 'She puts them back in', 500]], 'Beat her to 21. Dealer stands on 17. Dealer also cheats.'); if (!w) return; const r = await (await games()).blackjack(G, { bet: w[2], sound }); G.emit('game', { id: 'blackjack', win: r.net > 0, score: r.net }); say('dot', r.net > 0 ? 'Go on. Take it. Buy a vegetable.' : r.net < 0 ? 'Thank you for the donation, sweetheart.' : 'Nobody won. Nobody ate either. Sit.'); }
  async function candle() { if (!G.spend(1, 'Candle')) return; sound('tick'); mem.candles = (mem.candles || 0) + 1; toast(pick(['One for a parking space.', "One for Nana's knees.", 'One for the bullpen. It will need more.']), 'heart', 'good'); }

  async function lab() {
    for (;;) {
      const i = await ask("Prof's gadgets", GADGETS.map(g => ({ label: g.name, sub: `${g.sub}. You have ${mem.gear[g.id] || 0}`, price: g.price, icon: 'nitro' })), { who: 'prof', sub: 'Use them from the Gadgets app on your phone. No refunds, some fires.', close: 'Back away slowly' });
      if (i < 0) return; const g = GADGETS[i]; if (!G.spend(g.price, g.name)) continue; mem.gear[g.id] = (mem.gear[g.id] || 0) + 1; bought(g.id, 'gadget'); badge();
    }
  }
  function gadget(id) {
    const g = GADGETS.find(q => q.id === id); if (!g || !(mem.gear[id] > 0)) return false; mem.gear[id]--; G.dirty(); badge(); sound('boost', { vol: .6 }); jab('#55e0c8');
    if (id === 'shush') G.mods.law?.clear?.(); else if (id === 'pill') heal(100); else { ray = 60; hush = id === 'shrink' ? .42 : 1.75; }
    G.emit('gadget', { id }); toast(g.say, 'nitro', 'good'); return true;
  }
  async function coil() { sound('glass', { vol: .5 }); for (let i = 0; i < 4; i++) { jab(i % 2 ? '#b8f4ff' : '#ffffff'); sound('shot', { rate: 1.8, vol: .4 }); await zzz(110); } G.emit('hurt', { by: 'coil', amount: 8 }); P.closet.win('goggles'); say('prof', pick(['Fascinating. You can taste purple now, yes?', 'I said do not touch it. I even said it out loud this time.', 'Good news! You are a conductor.'])); }
  async function robot() { sound('whoosh'); await zzz(330); sound('punch'); jab('#ffffff'); const r = Math.random(); if (r < .45) { toast('High five. Real one. You feel seen.', 'heart', 'good'); sound('cheer', { vol: .4 }); } else if (r < .8) { G.emit('hurt', { by: 'robot', amount: 5 }); toast('It slapped you. It is learning.', 'question', 'bad'); } else { const n = Math.min(10, G.cash); if (n) G.spend(n, 'Robot pickpocket'); toast('It took ten bucks. It has rent.', 'cash', 'bad'); } }

  async function clubbar() {
    const list = [['Vodka Cranberry Bog', 'With a real leaf', 16, () => { heal(10); tipsy(26); }], ['Bottle service', 'It is a bottle. There is service', 400, () => { crowd()?.cheer(6); sound('cheer'); tipsy(20); party = 20; toast('Sparklers! You are a big deal until Monday.', 'star', 'good'); }], ['Coat check', 'Cops forget your coat. Lose up to 2 stars', 80, () => { calm(2) ? toast('Different coat, different criminal.', 'star', 'good') : toast('Nice coat. Not yours. Yours now.', 'star'); }]];
    const i = await ask('The Sticky Floor', list.map(([label, sub, price]) => ({ label, sub, price, icon: 'heart' })), { who: 'tiffany', sub: 'WHAT? I SAID WHAT DO YOU WANT?', close: 'WHAT?' }); if (i < 0 || !G.spend(list[i][2], list[i][0])) return; bought(list[i][0], 'drink'); list[i][3]();
  }
  async function floor() {
    const w = await wager('Dance-off', 'tiffany', [['Warm-up: Kevin', 'He is doing the lawnmower', 25, 'Kevin', .06, 55], ['Main event: Tiffany', 'Three-time Revere champion', 150, 'Tiffany', .24, 68], ['Final boss: The Fog Guy', 'Nobody has seen his feet', 600, 'The Fog Guy', .42, 78]], 'Hit the arrows on the beat. Loser mops.');
    if (!w || !G.spend(w[2], 'Dance-off bet')) return; tune(null); const r = await (await games()).dance(G, { rival: w[3], hard: w[4], goal: w[5], sound, onBeat: b => { crowd()?.beat(b); fx.beat(b); } });
    if (r.win) { G.pay(w[2] * 2 + 20, `Out-danced ${w[3]}`); crowd()?.cheer(5); toast(`${r.score}%. The floor is yours. It is very sticky.`, 'star', 'good'); if (w[2] >= 150) P.closet.win('crown'); } else if (!r.quit) toast(`${r.score}%. Somebody hand them a mop.`, 'star', 'bad');
    tune(TUNE[P.now?.id] || null); G.emit('game', { id: 'dance', win: !!r.win, score: r.score, rival: w[3] });
  }
  async function dj() { if (!G.spend(20, 'Bribed the DJ')) return; sound('punchline'); crowd()?.cheer(3); party = 25; toast(pick(['He played it. It was "Dumpster Rain" again.', 'DJ Chowdah nods. He was going to play it anyway.', 'The drop is coming. The drop is always coming.']), 'star', 'good'); }
  async function sticky() { sound('fart', { rate: 1.7, vol: .35 }); await zzz(400); if (Math.random() < .2) { G.pay(20, 'Stuck to the floor'); toast('A twenty was stuck down there. Now it is stuck to you.', 'cash', 'good'); } else toast(pick(['Your shoe stays. You go on.', 'It pulled back.', 'You are now part of the floor.']), 'question'); }

  async function cut() {
    const list = [['A trim', 'Lose up to 3 stars. Nobody knows this neck', 12, () => { calm(3) ? toast('New neck. The cops drive right past.', 'star', 'good') : toast('Clean. Suspiciously clean.', 'star', 'good'); }], ['Platinum blonde', 'It is a cry for help', 40, () => P.closet.dye(0xf2e2a8)], ['Fire engine red', 'Loud, like you', 40, () => P.closet.dye(0xd0301c)], ['Harbor blue', 'Do not swim in it', 40, () => P.closet.dye(0x2f6fd0)], ['Back to natural', 'What Medford gave you', 15, () => P.closet.dye(0)], ['Take the hat off', 'He insists', 0, () => { P.closet.cap({ id: '' }); }]];

    const i = await ask('A Little Off the Top', list.map(([label, sub, price]) => ({ label, sub, price, icon: 'star' })), { who: 'vinny', sub: 'Tell Vinny what you want. Vinny will do what Vinny wants.', close: 'I like my hair' }); if (i < 0 || list[i][2] && !G.spend(list[i][2], list[i][0])) return; for (let j = 0; j < 4; j++) { sound('tick', { rate: 1.5 }); await zzz(110); } bought(list[i][0], 'hair'); list[i][3]();
  }
  async function tonic() { if (!G.spend(3, 'Mystery tonic')) return; sound('splash', { vol: .4 }); await zzz(250); sound('burp'); heal(10); tipsy(8); toast(pick(['It is for hair. You drank it.', 'Your tongue is now bald.', 'Minty. Flammable.']), 'question'); }

  const ACT = {
    joes: { joe: donuts, mystery, photo }, sullys: { sully: bar, darts, bell, juke: jukebox, scratch, kevin: async () => { await say('kevin', pick(KEVIN)); } }, lou: { lou: guns, junk, shark }, threads: { till: threads, hats, mirror },
    nana: { dot: nana, sauce, closet: () => P.closet.wardrobe(), safe, cards, candle }, prof: { prof: lab, coil, robot }, club: { bar: clubbar, dance: floor, dj, sticky }, barber: { chair: cut, vinny: async () => { await say('vinny', pick(GOSSIP)); }, tonic },
  };
  ACT.joes2 = ACT.joes; const bars = createBars(G, P, { ask, say, toast, sound, night, food, heal, bought, crowd, games, mem }); for (const id of ['musket', 'lowbridge', 'raindelay']) ACT[id] = bars[id]; const green = createGreen(G, P, { ask, say, toast, sound, night, food, heal, bought, mem }); const tkey = createKey(G, P, { ask, say, toast, sound, mem }); Object.assign(ACT, green.acts, tkey.acts);
  let north = null, asked = null;
  const home = createNanaHome(G, P);
  const northend = () => asked ||= import('./places-northend.js').then(m => north = m.createNorthend(G, P, { ask, toast, say, sound, heal, crowd, bought, tipsy, mem, zzz, pick, today, calm }), e => { asked = null; throw e; });

  function badge() { const n = Object.values(mem.gear).reduce((a, b) => a + b, 0); phone(); ui()?.phone?.badge?.('gadgets', 0); return n; }
  function phone() {
    const ph = ui()?.phone; if (!ph?.app) return;
    ph.app('gadgets', { name: 'Gadgets', icon: 'nitro', colour: '#2aa7b8', order: 4, open(b) { const have = GADGETS.filter(g => mem.gear[g.id] > 0); if (mem.cannoli > 0) ph.row(b, { title: `Cannoli x${mem.cannoli}`, sub: 'Eat one, or walk up to somebody and give it away', word: 'Eat', act: () => { ph.close(); northend().then(n => n.snack()); } }); green.rows(b, ph); tkey.rows(b, ph); if (!have.length && !green.own().length && !mem.gear.tkey && !(mem.cannoli > 0)) { b.innerHTML = '<p class="empty">No gadgets. Prof sells them out of a basement by MIT. Bring cash and eyebrows.</p>'; return; } for (const g of have) ph.row(b, { title: `${g.name} x${mem.gear[g.id]}`, sub: g.sub, word: 'Use', act: () => { ph.close(); gadget(g.id); } }); } });
  }
  G.on('ready', phone); G.on('home', () => { if (ray > 0) sizes(hush); });
  function sizes(k) { for (const a of G.life?.people?.all || []) { a.full ??= a.size; a.size = k ? a.full * k : a.full; } }

  return {
    act: (id, a) => NORTH.has(id) ? async () => (await northend()).act(id, a)?.() : ACT[id]?.[a], label: (id, a) => north?.label(a) ?? a.label, northend, gadget, gear: mem.gear, mem, green, tkey, get drunk() { return night.drunk; }, night, tipsy,
    greet(p, n) { if (NORTH.has(p.id)) northend().then(o => { if (P.now?.id === p.id) o.greet(p, n); }, e => console.error('north end', e)); const h = HELLO[p.id]; bars.welcome(p, n); green.welcome(p); fx.on(p.id, inside.on?.group); tune(TUNE[p.id] || null); if (BUZZ[p.id]) buzz = G.mods.sound?.loop?.('crowd', { vol: BUZZ[p.id] }); if (!h || G.busy || G.params.has('hush')) return; const id = p.id, t = h[1][(n - 1) % h[1].length]; setTimeout(() => { if (P.now?.id === id && !P.busy && !G.busy) say(h[0], t, { ms: 2600, soft: true }); }, 900); },
    bye(p) { north?.bye(); home.leave(); fx.off(); tune(null); mine = null; buzz?.stop(); buzz = null; party = 0; },
    tick(dt) {
      fx.tick(dt); home.tick(); if (north) north.tick(dt); else if (mem.cannoli > 0) northend().catch(() => {});
      night.tick(dt); green.tick(dt); tkey.tick(dt); mellow(dt);
      if (ray > 0 && (ray -= dt) <= 0) { sizes(0); toast('Everyone is normal size. More or less.', 'nitro'); } else if (ray > 0 && Math.floor(ray) !== Math.floor(ray + dt)) sizes(hush);
      if (party > 0) { party -= dt; if (Math.floor(party / 6) !== Math.floor((party + dt) / 6)) crowd()?.cheer(1.6); }
    },
  };
}
