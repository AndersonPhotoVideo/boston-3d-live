import { cast, plain } from './ui-faces.js';

const K = 'stroke="#17120f" stroke-width="5" stroke-linejoin="round"', pick = l => l[Math.floor(Math.random() * l.length)], zzz = ms => new Promise(r => setTimeout(r, ms));
const long = c => `<path d="M46 74C30 110 34 150 48 160c10-10 8-50 8-82ZM136 74c16 36 12 76-2 86-10-10-8-50-8-82Z" fill="${c}" ${K}/>`, cap = c => `<path d="M44 64C42 32 62 16 91 16s52 18 49 48c-28-10-70-10-96 0Z" fill="${c}" ${K}/><path d="M34 68q56-22 114 0l-4 9q-52-16-106 0Z" fill="${c}" ${K}/>`;
const glasses = '<g fill="none" stroke="#17120f" stroke-width="5"><circle cx="72" cy="95" r="16"/><circle cx="110" cy="95" r="16"/><path d="M88 95h6"/></g>';
cast('prudence', 'Prudence', '#7a4a1f', () => plain('#e3ab88', '#6b3a1c', '#ece2cc', `<path d="M40 74C34 30 60 8 91 8s57 22 51 66c-14-20-30-26-51-26s-37 6-51 26Z" fill="#f6f0e0" ${K}/><path d="M66 146l25 34 25-34" fill="#7a4a1f" ${K}/>`));
cast('goody', 'Goody Brick', '#8a2f24', () => plain('#6b4430', '#17120f', '#8a4a24', `<path d="M42 66q48-26 98 0l-2 14q-47-22-94 0Z" fill="#b3261c" ${K}/><path d="M14 176h36M132 176h36" stroke="#17120f" stroke-width="6"/>`));
cast('silas', 'Silas', '#4a5a3a', () => plain('#e9b49c', '#dcdad2', '#4a5a3a', `<path d="M50 104c-2 44 18 62 41 62s43-18 41-62c-10 14-26 14-41 14s-31 0-41-14Z" fill="#dcdad2" ${K}/><path d="M78 128q13 8 26 0" fill="none" stroke="#17120f" stroke-width="5"/>`));
cast('winthrop', 'Winthrop', '#1f3a2e', () => plain('#efb9a0', '#dcdad2', '#f4f1ea', `<path d="M91 152l-24-12v24ZM91 152l24-12v24Z" fill="#1f3a2e" ${K}/>${glasses}`));
cast('gerard', 'Gerald the Quizmaster', '#6a3a7a', () => plain('#c98d62', '#4a2d1c', '#6a3a4a', `${glasses}<path d="M136 200l-14-56 16-6 16 60" fill="#26262b" ${K}/><circle cx="128" cy="134" r="13" fill="#8a8f96" ${K}/>`));
cast('donna', 'Donna', '#1f7a5a', () => plain('#eab798', '#17120f', '#2f7a5e', `${long('#17120f')}<path d="M70 150h42" stroke="#fff" stroke-width="7"/><path d="M116 60l34-16" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/>`));
cast('murph', 'Murph', '#23395f', () => plain('#e9a48c', '#8a8478', '#b8b2a0', `${cap('#23395f')}<circle cx="58" cy="176" r="9" fill="#c98a2a" opacity=".8"/><circle cx="116" cy="184" r="13" fill="#b3261c" opacity=".55"/><path d="M60 114q31 12 62 0" stroke="#8a8478" stroke-width="5" stroke-dasharray="2 6" fill="none"/>`));

export const BAR_LOOK = { musket: ['beer', '#7a4a1f'], lowbridge: ['beer', '#1f3a2e'], raindelay: ['beer', '#b3261c'] };
export const BAR_TUNE = { musket: 'reel', lowbridge: 'lounge', raindelay: 'bar2' };
export const BAR_BUZZ = { musket: .5, lowbridge: .25, raindelay: .8 };
export const BAR_HELLO = {
  musket: ['prudence', ['Shut the door, you\'re letting the century in.', 'Bench is free. The man on it isn\'t, he runs a tab.', 'If you\'re here for the tour, it left in 1822.', 'Wipe your feet. That floor signed something.']],
  lowbridge: ['winthrop', ['Good evening. There\'s a beam. You\'ve met it.', 'Sit anywhere that isn\'t endowed.', 'Gerald starts in a moment. I can\'t stop him, I\'ve tried.', 'We don\'t have a dress code. We have a look.']],
  raindelay: ['donna', ['Eighth inning, down eleven. Grab a stool, we got \'em right where we want \'em.', 'You can sit there. Murph\'ll tell you about the shirt. I\'m sorry in advance.', 'It\'s only a rain delay. It\'s been a rain delay since Tuesday.', 'If you\'re rooting for New York, the bathroom\'s outside. In New York.']],
};
const SILAS = ['My family\'s been on this stool nine generations. Not me personally. I get up.', 'You know they planned the whole Revolution in here? They also planned a softball team. One of those worked out.', 'I had a beer with Paul Revere\'s great-great-grandson. Wouldn\'t shut up. Had to tell everybody everything, house to house.', 'Goody\'s never lost on a Wednesday. She\'s lost on other days. Go look at a calendar.', 'That musket\'s been loaded since Bunker Hill. Everybody\'s afraid to be the guy who checks.', 'They keep offering to put up a plaque about me. I said wait till I\'m done.'];
const DRIP = ['It drips on your sleeve. Rum. Two hundred years of it.', 'You looked down the barrel. It looked back, then dribbled.', 'It\'s warm. Nobody has ever explained why it\'s warm.'];
const MURPH = ['October 2004, I\'m wearing this shirt. We win. So I ask you, as a scientist, what am I supposed to do?', 'My wife said it\'s me or the shirt. She comes by Thursdays. She\'s very happy. Nice guy, dentist.', 'I washed one sleeve in 2011. Remember September 2011? You\'re welcome.', 'The Smithsonian called. Then they smelled it over the phone.', 'I don\'t even like baseball anymore. I\'m just scared.'];
const HECKLE = ['You yell at the pitcher. He can\'t hear you. He\'s in Cleveland.', 'You tell the ump to get glasses. The bar applauds. It was a commercial.', 'You call for a bunt. An old man nods at you and wipes his eye.', 'You yell so loud the picture improves.'];
const BUST = ['You rub his nose. It\'s the only part of him that\'s still shiny.', 'You make a wish. Somewhere, a trust matures.', 'He was a great man. Nobody here can say at what.'];
const CHESS = [['You move a pawn. Across the room a man writes something down.', 'info'], ['You take his bishop. A phone rings in Nantucket.', 'info'], ['You castle. It feels like buying a house, but possible.', 'info'], ['You lose your queen to a note that says "knight to f6. Regards."', 'bad'], ['You move the salt shaker. It\'s been a rook since 1998.', 'info']];

export function createBars(G, P, T) {
  const { ask, say, toast, sound, night, food, heal, bought, crowd, games, mem } = T, ui = () => G.mods.ui, fun = () => Math.min(1, night.drunk / 60), nights = () => import('./places-night.js');
  async function menu(title, who, sub, close, list) {
    const i = await ask(title, list.map(([label, s, price, , icon]) => ({ label, sub: s, price, icon: icon || 'beer' })), { who, sub, close }); if (i < 0 || list[i][2] && !G.spend(list[i][2], list[i][0])) return; bought(list[i][0], 'drink'); await list[i][3]();
  }
  async function bet(title, who, sub, close, list) { const i = await ask(title, list.map(([label, s, price]) => ({ label, sub: s, price, icon: 'cash' })), { who, sub, close }); return i < 0 || !G.spend(list[i][2], title) ? null : list[i]; }
  const water = line => () => { night.water(); toast(line, 'heart'); };

  const prudence = () => menu('The Leaky Musket', 'prudence', 'Everything here is an old family recipe. The family sued.', 'Just warming up', [
    ['Founders\' Ale', 'Same barrel. Topped up since', 7, () => { heal(8); night.sip(17); }],
    ['A proper Flip', 'Ale, rum, egg, and a red-hot poker', 15, async () => { sound('whoosh'); ui()?.flash?.('#ff8a2a'); await zzz(420); heal(16); night.sip(36); toast('She put a fire poker in it. Your eyebrows are a memory.', 'beer'); }],
    ['Hasty pudding', 'It has been cooking since Tuesday', 9, () => { food(38); toast('It took four days. It\'s still called that.', 'heart', 'good'); }, 'heart'],
    ['Water from the pump', 'Clears your head. Has a head', 0, water('Cold enough to hear. You are completely sober.'), 'heart'],
  ]);
  async function wrestle() {
    const w = await bet('Arm wrestle', 'goody', 'Best of three. Elbow stays on the barrel. Crying is allowed.', 'I need this arm', [['Silas', 'Eighty-one. Fights dirty', 30, 'silas', .12], ['Goody Brick', 'Moves pianos. By herself. For fun', 150, 'goody', .5], ['Goody, but angry', 'Somebody said the word "cute"', 500, 'goody', .85]]); if (!w) return;
    const r = await (await nights()).wrestle(G, { name: w[0].replace(', but angry', ''), who: w[3], hard: w[4], drunk: fun(), sound, test: window.arm || null });
    if (r.win) { G.pay(w[2] * 2, 'Won at arm wrestling'); crowd()?.cheer(4); if (w[3] === 'silas') say('silas', 'I let go to wave at someone.'); else say('goody', pick(['Huh. You got a little motor in there.', 'Okay. Okay! Somebody buy this one a pudding.'])); } else if (!r.quit) { G.emit('hurt', { by: 'wrestle', amount: 5 }); if (w[3] === 'silas') say('silas', 'That arm\'s older than your building.'); else say('goody', pick(['You held on longer than the last guy. He was a door.', 'Put some ice on it. Then put some ice on your opinion of yourself.'])); }
    G.emit('game', { id: 'wrestle', win: !!r.win, score: r.wins || 0, rival: w[3] });
  }
  async function musket() {
    mem.musket = (mem.musket || 0) + 1; G.dirty(); if (mem.musket % 7 === 0) { sound('boom'); G.emit('shake', { size: .7 }); ui()?.flash?.('#fff2c8'); crowd()?.cheer(2); await zzz(500); say('prudence', 'Well. Now we know.'); return; }
    sound('splash', { vol: .3 }); await zzz(300); night.sip(5); toast(pick(DRIP), 'beer');
  }

  const winthrop = () => menu('The Low Bridge', 'winthrop', 'We have a list. We also have a list of people who asked for the list.', 'I\'ll simply lean', [
    ['Old Fashioned', 'Older than the fashion', 18, () => { heal(12); night.sip(24); }],
    ['The Trust Fund', 'You do nothing and it keeps coming', 60, async () => { for (let i = 0; i < 3; i++) { sound('glass', { vol: .25, rate: 1.4 }); await zzz(260); } heal(24); night.sip(46); toast('Three glasses arrived. You were not consulted.', 'beer'); }],
    ['Club sandwich', 'You have to be nominated', 22, () => { food(55); toast('You were nominated. Two abstained.', 'heart', 'good'); }, 'heart'],
    ['Still water', 'Sobers you up. Comes with a look', 0, water('He poured it from a great height. You are sober and corrected.'), 'heart'],
  ]);
  async function trivia() {
    const w = await bet('Trivia night', 'gerard', 'Five questions. Four right wins. The Cabot Lodgers have not lost since the Dukakis years.', 'I peaked in high school', [['Against Two Dentists', 'They only know teeth', 20, 'dentists', 3], ['Against the Cabot Lodgers', 'Their team has a boat', 120, 'lodgers', 4], ['Perfect round', 'Five for five, or go home', 400, 'gerald', 5]]); if (!w) return;
    const r = await (await nights()).trivia(G, { need: w[4], drunk: fun(), sound, test: window.quiz || null });
    if (r.win) { G.pay(w[2] * 2, 'Won trivia night'); crowd()?.cheer(4); say('gerard', pick(['Correct, correct, correct, and correct. I\'ll need to see your phone.', 'The winners have won. The Cabot Lodgers have asked for the minutes.'])); } else if (!r.quit) say('gerard', pick(['Participation is its own reward. That\'s good, because there isn\'t another one.', 'The dentists are being very gracious about it. Look at them. Look at all those teeth.']));
    G.emit('game', { id: 'trivia', win: !!r.win, score: r.right || 0, rival: w[3] });
  }
  async function chess() { mem.chess = (mem.chess || 0) + 1; G.dirty(); sound('tick', { rate: .7 }); await zzz(300); if (mem.chess === 9) { G.pay(310, 'Won a chess game by mail'); sound('pass'); toast('Checkmate. An envelope is already waiting for you behind the bar.', 'trophy', 'good'); return; } const [t, tone] = CHESS[(mem.chess - 1) % CHESS.length]; toast(t, 'star', tone); }
  async function bust() { sound('squeal', { vol: .2, rate: 1.5 }); await zzz(280); if (Math.random() < .14) { G.pay(25, 'Fell out of a statue'); toast('A twenty and a five fell out of his ear. Old money.', 'cash', 'good'); } else toast(pick(BUST), 'star'); }

  const donna = () => menu('The Rain Delay', 'donna', 'What do you need? If it\'s hope, we\'re out.', 'Just the score', [
    ['Light beer', 'Beer adjacent', 8, () => { heal(5); night.sip(11); }],
    ['The Tall Boy', 'You can hang a coat on it', 14, () => { heal(12); night.sip(27); sound('burp'); }],
    ['One nacho', 'It\'s a big nacho', 6, () => { food(26); toast('It had an upstairs.', 'heart', 'good'); }, 'heart'],
    ['Water in a batting helmet', 'Sobers you up. Somebody wore it', 0, water('Tastes like a slump. You are sober.'), 'heart'],
  ]);
  async function dog() { if (!G.spend(7, 'Hot dog')) return; bought('Hot dog', 'food'); food(32); if (Math.random() < .3) sound('burp'); toast(pick(['It has been rolling since the anthem. Perfect.', 'Mustard on it, mustard on you. That\'s the rule.', 'You asked what\'s in it. Donna turned up the TV.']), 'heart', 'good'); }
  async function yard() {
    const best = mem.yard || 11.4, i = await ask('The yard of ale', [{ label: 'Drink the yard', sub: `Finish dry-ish: $60. Beat ${best.toFixed(1)} s: $200`, price: 25, icon: 'beer' }], { who: 'donna', sub: 'It\'s last call. It\'s always last call. You doing this or not?', close: 'I have a mortgage' }); if (i < 0 || !G.spend(25, 'Yard of ale')) return;
    const r = await (await nights()).yard(G, { record: best, sound, test: window.ale || null }); if (r.quit) return;
    if (r.win) { const pay = r.record ? 200 : 60; if (r.record) { mem.yard = Math.round(r.time * 10) / 10; G.dirty(); } G.pay(pay, r.record ? 'Yard of ale record' : 'Finished the yard'); crowd()?.cheer(5); say('donna', r.record ? 'I held that record nineteen years. I was happy. I had a baby in me and a record.' : 'Clean glass. Go sit down before your legs hear about it.'); } else say('donna', pick(['Most of that\'s on Murph. He says thank you.', 'Mop\'s where it always is.']));
    night.sip(r.win ? 38 : 20); G.emit('game', { id: 'yard', win: !!r.win, score: Math.round(r.time * 10) / 10, rival: 'donna' });
  }
  async function tv() { sound('boo', { vol: .5 }); await zzz(350); if (Math.random() < .25) { crowd()?.cheer(4); sound('cheer'); toast('They scored! It\'s a replay from 2013. Nobody cares.', 'star', 'good'); heal(10); } else toast(pick(HECKLE), 'star'); }

  return {
    musket: { prudence, wrestle, musket, silas: async () => { await say('silas', pick(SILAS), { ms: 4200 }); } },
    lowbridge: { winthrop, trivia, chess, bust },
    raindelay: { donna, yard, dog, tv, murph: async () => { await say('murph', pick(MURPH), { ms: 4200 }); } },
    welcome(p, n) { if (p.id === 'lowbridge' && n === 1) setTimeout(() => { if (P.now?.id !== 'lowbridge') return; sound('punch', { vol: .6 }); G.emit('shake', { size: .5 }); ui()?.flash?.('#ffffff'); toast('You found the low bridge. With your forehead.', 'star'); }, 350); },
  };
}
