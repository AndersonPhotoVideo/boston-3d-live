import './northend-cast.js';
import { play } from './northend-play.js';
import { GIACOMOS, SIGARI } from '../inside/northend-spots.js';
import { tod } from '../night.js';

const { sin, cos, hypot, abs, atan2, floor, random, PI, min } = Math, near = a => atan2(sin(a), cos(a));

const HELLO = {
  mikes: ['rosalba', ['Know what you want before you get to me. I say it with love.', 'Cash or card, box or bag. Move up, hon, move up.', 'If you\'re here to ask where the other place is, the door\'s behind you.']],
  modern: ['silvio', ['Hi. We fill it when you order it, so it takes a minute. It\'s supposed to.', 'Take a number. Or don\'t. It\'s mostly for the feeling.', 'You look like a ricotta person. Am I wrong? I\'m not wrong.']],
  sigari: ['alba', ['Watch the last step. Everybody finds it once.', 'Sit wherever. Not there. That\'s Rocco\'s. You\'ll know him, he\'s in it.', 'Humidor\'s on your left. Close the door behind you, it\'s seventy percent in there.']],
  giacomos: ['nunzia', ['Behind you! Behind you! Hi. Behind you!', 'There\'s a line for this place that starts in the spring. Sit, quick, before they see.', 'Cash only, and I don\'t do substitutions. I had a bad one once.']],
};
const HOLY = {
  mikes: ['rosalba', ['Mack doesn\'t wait. You brought Carla in here. Carla! Nineteen eighty-eight, she stopped coming.', 'Look who it is. One free, on the house, and don\'t tell the line why.']],
  modern: ['silvio', ['Gus is at the back table again. Says he came in for napkins. He\'s had four napkins.', 'You, no number. You get one free every day until I die, or you do. I didn\'t read it closely.']],
};
const SAY = {
  line: [[['inline', 'I flew in from Denver for this. My hotel\'s in the airport. I haven\'t seen anything else.'], ['mack', 'What are you getting?'], ['inline', 'I haven\'t decided. I\'ve only been here fifty minutes.']],
    [['inline2', 'My sister\'s in the line across the street. First one out picks where we have Christmas.'], ['mack', 'Who\'s winning?'], ['inline2', 'She\'s behind a school group. God forgive me, I\'m so happy.']],
    [['inline', 'You\'re not cutting, are you? You have a cutting kind of walk.'], ['mack', 'I\'m just looking.'], ['inline', 'That\'s what the last guy said. He\'s home now. He\'s eating.']]],
  gus: [[['gus', 'Every day since I retired, this chair. I can see the whole street, and she can\'t see me.'], ['mack', 'Who can\'t?'], ['gus', 'Nobody. The street.']],
    [['gus', 'Forty years I drove an oil truck. You know what I learned? Everybody\'s nice in October.'], ['mack', 'And in February?'], ['gus', 'In February I had a dog with me.']],
    [['gus', 'You ever want something and it\'s a hundred yards away, and you\'d have to say sorry to get it?'], ['mack', 'Are we talking about pastry?'], ['gus', 'Sure. Let\'s say it\'s pastry.']]],
  gusHoly: [[['carla', 'I\'m only here for the napkins.'], ['mack', 'You have a cannoli.'], ['carla', 'It came with the napkins.']], [['carla', 'Gus says this chair has the best view on the street. He\'s right. It\'s pointed straight at my shop.'], ['mack', 'How long did he sit here?'], ['carla', 'Since 1988. He could have waved.']]],
  pair: [[['carla', 'I taught third grade for thirty-one years. I can tell you who\'s going to drop one before they pay for it.'], ['mack', 'Am I going to drop one?'], ['carla', 'Hold it over the plate, sweetheart.']],
    [['carla', 'I was engaged once. He brought the wrong box to my mother\'s house.'], ['mack', 'That\'s why it ended? A box?'], ['carla', 'It was Easter. She cried into the lamb.']]],
  pairHoly: [[['gus', 'I\'m not a customer. I came for the napkins.'], ['mack', 'You\'ve got cream on your chin.'], ['gus', 'That\'s what the napkins are for.']], [['gus', 'Thirty-some years I told people this place was no good. I\'d never been in it.'], ['mack', 'And?'], ['gus', 'I\'d like you to forget I said anything.']]],
  club: [[['rocco', 'Two hundred and twelve folding chairs. Since 1961 we never lost one. We lost Eddie, but we never lost a chair.'], ['mack', 'What happened to Eddie?'], ['rocco', 'Florida.']],
    [['richie', 'People see us down here with the lights low, they think we\'re discussing something.'], ['mack', 'What are you discussing?'], ['richie', 'Rubber feet. For the legs. Gene wants the gray.']],
    [['gene', 'I had a man stop me on Hanover Street and ask if I could make a problem go away.'], ['mack', 'What\'d you do?'], ['gene', 'I told him try the city. There\'s a number. It\'s three-one-one.']]],
  clubAfter: [[['rocco', 'There\'s your chair. Nobody\'s sat in it. Richie put his coat on it once and we had a meeting.'], ['mack', 'You had a meeting about a coat?'], ['rocco', 'It ran long. There was a second coat.']], [['richie', 'Your friend with the vest sent another fruit basket.'], ['mack', 'Does he still think you\'re the mob?'], ['gene', 'We don\'t know. We keep writing him thank-you notes, and they keep getting bigger.']]],
  puff: [['rocco', 'Slow. You\'re not putting out a fire.'], ['rocco', 'Let the ash grow. It\'s the only thing in this neighborhood that\'s allowed to.'], ['gene', 'My wife thinks I\'m at the dentist. She thinks I have terrible teeth.'], ['richie', 'You hear that? That\'s nobody asking us for anything.'], ['rocco', 'I met my wife in this room. She was the plumber.']],
  cough: [['rocco', 'It\'s a cigar. You kiss it. You don\'t vacuum it.'], ['gene', 'Water\'s on the bar. Everybody does it. I did it at my own wedding.']],
  window: [[['window', 'We waited two hours and ten minutes for this table. We used to be a couple. Now we\'re more of a team.'], ['mack', 'Is the food good?'], ['window', 'We don\'t know. We\'re just sitting. Give us a minute.']],
    [['window', 'Do you see the people outside looking in? An hour ago that was me. I hated me.'], ['mack', 'You could eat faster.'], ['window', 'I could.']]],
  street: ['Nobody has gotten out of that crosswalk in six minutes. There is a man in it with a stroller. He lives there now.', 'Three people carrying the same box walked into each other and apologized in three directions.', 'A guy parked a boat trailer out there. Everybody is acting like that is normal.'],
  give: ['For me? Nobody gives you anything on this street. What did you do?', 'I was on my way to stand in line for one of these. You just gave me back my afternoon.', 'I\'m on a diet. Hold on, I\'m calling my wife. Diet\'s over.', 'Is this a bit? Am I on something? ...Oh my God, it\'s real ricotta.', 'My mother said never take food from strangers. My mother never had one of these.'],
};
const CIGARS = [['The Aunt Connie', 'Mild. Talks the whole time', 9, 14], ['The Double-Parked', 'Medium. Leaves when it wants to', 16, 19], ['The Big Dig', 'Fifteen years late and it goes on forever', 28, 30]];
const PLATES = [['Linguine with clams', 'The clams had plans', 24, 0], ['Frutti di mare', 'Everything that was slow today', 34, 1], ['Fettuccine, shrimp and leeks', 'Ask for no leeks and see what happens', 25, 2], ['Butternut anything', 'It is on the pasta, it is in the pasta', 22, 3]];

export function createNorthend(G, P, S) {
  const { ask, toast, say, sound, heal, crowd, bought, tipsy, mem, zzz, pick, today, calm } = S, inside = P.inside, H = play(G), flags = () => G.mods.story?.save?.flags || {}, turn = {};
  let seat = null, run = null, offered = null, wait = 0, extra = null, busy = false, shift = null;
  const chat = async key => { const l = SAY[key], i = turn[key] = ((turn[key] ?? floor(random() * l.length) - 1) + 1) % l.length; for (const [who, t] of l[i]) await say(who, t); };
  const take = (n, why) => { mem.cannoli = min(6, (mem.cannoli || 0) + n); G.dirty(); if (why) toast(why, 'food', 'good'); };
  const free = () => { const id = P.now.id; mem.treat ||= {}; if (!flags().holy || mem.treat[id] === today()) return false; mem.treat[id] = today(); take(1, 'One free, to go. Give it to somebody.'); return true; };

  async function counter(title, who, sub, list, close) {
    const i = await ask(title, list.map(([label, s, price]) => ({ label, sub: s, price, icon: 'food' })), { who, sub, close }); if (i < 0) return -1;
    if (list[i][2] && !G.spend(list[i][2], list[i][0])) return -1; bought(list[i][0], 'food'); await list[i][3](); return i;
  }
  const now = async (name, n, t) => { await H.eat(name, 3); heal(n); toast(t, 'heart', 'good'); };
  async function mikes() {
    if (free()) await say('rosalba', 'That one\'s yours. Go ahead, they can look at me all they want.');
    await counter('Mike\'s Pastry', 'rosalba', flags().holy ? 'You don\'t wait. They know you don\'t wait. That\'s the best part.' : 'There are nine people behind you and one of them is sighing.', [
      ['Cannoli, eat it here', 'Ricotta. Over the sink like an adult', 5, () => now('cannoli', 35, pick(['There is powder on you now. It is not coming off.', 'Quiet, for the first time today.']))],
      ['Cannoli to go', `Tied up with string. You have ${mem.cannoli || 0}`, 5, async () => { sound('tick', { rate: 1.4 }); take(1, 'One to go. Hand it to somebody.'); }],
      ['Lobster tail', 'No lobster was involved', 8, () => now('cannoli', 60, 'Bigger than your head. You still finished it.')],
      ['Box of six', 'Five to give away, one for the walk', 27, async () => { take(5); await now('cannoli', 30, 'One gone. Five to go.'); }]], 'Just smelling it');
  }
  async function modern() {
    if (free()) await say('silvio', 'I filled it when I saw you cross the street. Don\'t get used to it. All right, get used to it.');
    await counter('Modern Pastry', 'silvio', 'Everything gets filled while you stand there. That\'s the show. There\'s no other show.', [
      ['Cannoli, filled right now', 'Loud shell. Eat it before it goes quiet', 5, async () => { sound('splash', { vol: .25, rate: 1.7 }); await zzz(500); await now('cannoli', 35, pick(['It cracked so loud somebody turned around.', 'Four seconds. That is how long it lasted.'])); }],
      ['Cannoli to go', `He looks sad about the shell. You have ${mem.cannoli || 0}`, 5, async () => take(1, 'One to go. Hand it to somebody, fast.')],
      ['Torrone', 'Nougat. Sold by the pound, eaten by the hour', 9, () => now('cannoli', 25, 'Your teeth are one tooth now.')],
      ['Espresso', 'Standing up, like you are late', 3, async () => { heal(12); sound('glass', { vol: .3 }); toast('You can feel your hair.', 'heart', 'good'); }]], 'Next time');
  }
  async function ticket() {
    if (!mem.number) { mem.number = 88; mem.serving = 41 + floor(random() * 4); G.dirty(); sound('tick'); await say('mack', 'Eighty-eight.'); await say('silvio', `Now serving ${mem.serving}. Hang on to it. It carries over.`); return; }
    if (mem.serving >= mem.number) { mem.number = 0; G.dirty(); sound('cheer'); take(2); await say('silvio', 'EIGHTY-EIGHT! Is there an eighty-eight? Oh my God, it\'s you. That one\'s been a joke in here for a week.'); toast('Two on the house, to go.', 'food', 'good'); return; }
    await say('silvio', pick([`We're on ${mem.serving}. You're ${mem.number}. Don't sit down.`, `${mem.serving}. It was ${mem.serving - 2} this morning. We're flying.`]));
  }

  function up() { seat?.up(); }
  function settle(at, yaw, { onUp, tip = true } = {}) { run?.stop(); run = H.solo(); seat = H.sit(at, yaw, { onUp: () => { seat = null; onUp?.(); run?.stop(); run = null; } }); if (tip && !mem.sat) { mem.sat = 1; toast('Walk to stand up.', 'person'); } return seat; }
  async function bench(at, yaw, lines, who) {
    if (seat) return up(); const i = await ask('Sit a minute', [{ label: 'Espresso', sub: 'So it looks like you have a reason', price: 4, icon: 'heart' }, { label: 'Just sit', sub: 'Nobody can prove anything', icon: 'person' }], { who, close: 'Keep standing' }); if (i < 0 || i === 0 && !G.spend(4, 'Espresso')) return;
    if (i === 0) { bought('Espresso', 'drink'); sound('glass', { vol: .3 }); heal(15); } settle(at, yaw); G.after(2.4, () => { if (seat && !G.busy) say('mack', pick(lines)); });
  }

  async function bar() {
    const c = mem.cigar; await counter('The bar', 'alba', c ? `You have ${CIGARS[c - 1][0]} in your pocket. The chair is right there.` : 'Cigars are in the glass room. Opinions are at the big table.', [
      ['Espresso', 'It arrives with a look', 4, async () => { heal(15); sound('glass', { vol: .3 }); toast('Everything has edges now.', 'heart', 'good'); }],
      ['Grappa', 'Made from what the grapes left behind', 11, async () => { sound('burp', { vol: .5 }); heal(8); tipsy(26); toast('That was a floor polish with a family.', 'star'); }],
      ['A round for the committee', 'They will be weird about it', 40, async () => { sound('glass', { vol: .5 }); crowd()?.cheer(2.4); await say('gene', 'Who sent this? ...Nobody sends us things. Write it down, Richie.'); }]], 'I\'m only down here for the air');
  }
  async function humidor() {
    if (mem.cigar) { await say('alba', 'You have one already. One at a time, or they get jealous.'); return; }
    const i = await ask('The humidor', CIGARS.map(([label, sub, price]) => ({ label, sub, price: flags().chairs && mem.smoke !== today() ? 0 : price, icon: 'star' })), { who: 'alba', sub: flags().chairs && mem.smoke !== today() ? 'Rocco says today\'s is on the committee. He says it every day.' : 'Don\'t squeeze them. You wouldn\'t like it.', close: 'I quit' });
    if (i < 0) return; if (flags().chairs && mem.smoke !== today()) mem.smoke = today(); else if (!G.spend(CIGARS[i][2], CIGARS[i][0])) return; mem.cigar = i + 1; G.dirty(); sound('tick', { rate: .7 }); bought(CIGARS[i][0], 'cigar'); toast('Sit in the leather chair and light it.', 'star', 'good');
  }
  async function leather() {
    if (seat) return up(); if (!mem.cigar) { mem.cigar = 1; await say('rocco', 'You can\'t sit there with nothing, you look like you\'re waiting for a bus. Here. Have one of mine.'); }
    const c = CIGARS[mem.cigar - 1], g = { said: 0 }; settle([SIGARI.chair[0] - .05, 1.12 - SIGARI.drop, SIGARI.chair[1] - .1], PI * .42); const mine = run, smoke = mine.own(H.smoker(mine, { onPuff: n => { if (n < .7) return; heal(4); g.puffs = (g.puffs || 0) + 1; if (g.puffs % 2 === 0 && !G.busy) { const l = SAY.puff[g.said++ % SAY.puff.length]; say(...l); } }, onCough: () => { G.emit('hurt', { by: 'cigar', amount: 2 }); if (!G.busy) say(...pick(SAY.cough)); } }));
    sound('tick', { rate: 1.8 }); mine.until(() => smoke.total > c[3]).then(ok => { if (!ok) return; smoke.free(); mem.cigar = 0; mem.smoked = (mem.smoked || 0) + 1; G.dirty(); heal(30); if (calm(1)) toast('Whoever was looking for you got bored.', 'star', 'good'); else toast(`${c[0]}: finished. You smell like an uncle.`, 'heart', 'good'); });
  }

  async function pass() {
    const list = [['Get me a plate', 'Sit at the empty one. Quick', '', 'food']]; if (flags().eighty) list.push(['Work a shift', mem.shift ? `Twelve plates. Your best night: $${mem.shift}` : 'Twelve plates, tips are yours', '', 'cash']); list.push(['Tell her it smells amazing', 'She knows', '', 'heart']);
    const i = await ask('The pass', list.map(([label, sub, price, icon]) => ({ label, sub, price, icon })), { who: 'nunzia', sub: 'I have eight tables, two hands and a fire. Go.', close: 'Behind you!' }); if (i < 0) return; const w = list[i][0];
    if (w === 'Get me a plate') return dinner(); if (w === 'Work a shift') { G.after(.1, work); return; } heal(5); await say('nunzia', pick(['Smelling is free. Move, that\'s hot.', 'It\'s garlic. It\'s always garlic. People act like I invented something.']));
  }
  async function dinner() {
    if (seat) return up(); const i = await ask('Giacomo\'s', PLATES.map(([label, sub, price]) => ({ label, sub, price, icon: 'food' })), { who: 'nunzia', sub: 'No reservations, no dessert, no lingering. Mangia, and I mean soon.', close: 'I ate' }); if (i < 0 || !G.spend(PLATES[i][2], PLATES[i][0])) return; bought(PLATES[i][0], 'food');
    const [tx, tz] = GIACOMOS.tables[3]; settle([tx, 1.16, tz + .5], 0); const mine = run, dish = H.model('plate' + PLATES[i][3]); dish.position.copy(H.world(tx, .745, tz + .12)); G.scene.add(dish); mine.own({ free() { G.scene.remove(dish); } }); G.state.pitch = -.42; sound('glass', { vol: .4 });
    const p = mine.own(H.pad('Eat')), n = 6; let had = 0, seen = 0; mine.each(() => { if (p.taps === seen) return; seen = p.taps; had++; sound('tick', { rate: .5 + random() * .25, vol: .7 }); dish.scale.set(1 - had * .02, 1 - had * .1, 1 - had * .02); heal(12); }); if (await mine.until(() => had >= n)) { p.free(); heal(100); sound('burp', { vol: .5 }); G.scene.remove(dish); say('nunzia', pick(['You\'re done? Good. Bye. I love you. Bye.', 'Clean plate. That\'s a good person. Somebody\'s waiting on that chair.'])); }
  }
  async function work() {
    if (P.busy || shift) return; up(); run?.stop(); P.busy = true; run = H.solo(); const mine = run; let won = false; toast('Load up at the pass. Match the plate to the bubble.', 'food');
    shift = mine.own(H.service(mine, { total: 12, pace: 1.15, skip: [3], onServe: n => { if (n % 4 === 0) mine.bark('nunzia', ['Good. Again.', 'You\'re not terrible! Table!', 'Who taught you? Forget them. Faster.']); }, onWalk: n => mine.bark('nunzia', n > 1 ? ['That\'s two gone! Two! I have a mother to feed!'] : ['They LEFT? Nobody leaves! It took them two hours to get in!'], 1) }));
    won = await mine.until(() => shift.done); if (!won) { P.busy = false; return; } const got = shift.tips + (shift.lost < 3 ? 40 : 0), lost = shift.lost; mine.stop(); if (run === mine) run = null; shift = null; if (got) G.pay(got, 'A shift at Giacomo\'s'); sound('coin'); if (got > (mem.shift || 0)) mem.shift = got; G.dirty(); G.emit('game', { id: 'shift', win: lost < 3, score: got }); if (lost < 3) crowd()?.cheer(2.5); await say('nunzia', lost >= 3 ? 'Three tables walked. Go home. Come back tomorrow, I\'ll have forgotten.' : lost ? 'Decent. My nephew\'s worse, and he\'s a manager.' : 'Not one walkout. I\'m telling my nephew he\'s adopted.'); toast(`+$${got} in tips`, 'cash', 'good'); P.busy = false;
  }

  const MIKES_SEAT = [2.85, 1.24, -1.95], MODERN_SEAT = [2.95, 1.2, -4.2];
  const ACT = {
    mikes: { mikes, mikesline: () => chat('line'), mikessit: () => bench(MIKES_SEAT, PI, SAY.street, 'rosalba'), mikesold: () => chat(flags().holy ? 'gusHoly' : 'gus') },
    modern: { modern, modernsit: () => bench(MODERN_SEAT, -1.15, ['That old man just told the case it was beautiful. The case, not the pastry.', 'I have been in here nine minutes, and nobody has asked me for anything.', 'He fills them one at a time. Like he is putting them to bed.'], 'silvio'), modernold: () => chat(flags().holy ? 'pairHoly' : 'pair'), moderntkt: ticket },
    sigari: { sigari: bar, sigarihum: humidor, sigarisit: leather, sigariclub: () => chat(flags().chairs ? 'clubAfter' : 'club') },
    giacomos: { giacomos: pass, giacomossit: dinner, giacomostalk: () => chat('window') },
  };

  function picture(w, h, x, y, z, turn, px, py, paint) {
    const { T } = G, c = document.createElement('canvas'); c.width = px; c.height = py; paint(c.getContext('2d'), px, py); const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, color: 0xb8b0a4 })); m.position.set(x, y, z); m.rotation.y = turn; return m;
  }
  const FRONTS = {
    mikes: { at: [[-2.55, 2.7, .74, 2.58], [2.7, 2.6, .74, 2.58]], shops: [['SOL OPTICS', '#e9e4d8', '#22262b'], ['SMOKE SHOP', '#6d1f22', '#f3dfb4'], ['CATCH', '#1d5a3c', '#f4efe0'], ['CAFFE', '#c79a2a', '#2a1a12'], ['BANK', '#2f7d58', '#ffffff']] },
    modern: { at: [[-2.1, 2.1, .82, 2.48]], shops: [['RISTORANTE', '#7a2a22', '#f6e6c4'], ['GIFTS', '#25466e', '#ffffff'], ['ESPRESSO', '#2a2622', '#e8c66a']] },
    giacomos: { at: [[-1.35, 2.3, .87, 2.33]], shops: [['SALUMERIA', '#1d5a3c', '#fff4dc'], ['BARBER', '#e9e4d8', '#a5241e'], ['VINO', '#5a1f33', '#f3dfb4']] },
  };
  function outlook(id) {
    const F = FRONTS[id]; if (!F) return []; const { T } = G, c = document.createElement('canvas'), W = c.width = 512, H = c.height = 192, x = c.getContext('2d'), n = F.shops.length, w = W / n, road = 150;
    F.shops.forEach(([name, col, ink], i) => {
      const l = i * w; x.fillStyle = ['#8f4a3a', '#7d4236', '#9c5a44'][i % 3]; x.fillRect(l, 0, w, H); x.fillStyle = '#c9b79c'; x.fillRect(l, 74, w, 5);
      for (let q = 0; q < 3; q++) { const a = l + w * (.2 + q * .3) - 9; x.fillStyle = '#d8cbb4'; x.fillRect(a - 2, 14, 22, 50); x.fillStyle = '#2c3640'; x.fillRect(a, 17, 18, 44); x.fillStyle = '#9fb2bf'; x.fillRect(a, 17, 18, 15); }
      x.fillStyle = '#2b2522'; x.fillRect(l + 4, 100, w - 8, 44); x.fillStyle = '#ffdf9a'; x.fillRect(l + 8, 104, w * .55, 34); x.fillStyle = '#f7c877'; x.fillRect(l + w * .72, 104, w * .2, 40); x.fillStyle = col; x.beginPath(); x.moveTo(l + 3, 82); x.lineTo(l + w - 3, 82); x.lineTo(l + w, 104); x.lineTo(l, 104); x.fill(); x.fillStyle = ink; x.font = '700 14px Georgia,serif'; x.textAlign = 'center'; x.fillText(name, l + w / 2, 98, w - 12);
    });
    x.fillStyle = '#b9b2a6'; x.fillRect(0, 143, W, 9); x.fillStyle = '#4c4e52'; x.fillRect(0, road, W, H - road); x.fillStyle = '#d9b43a'; x.fillRect(0, 172, W, 2); x.fillRect(0, 176, W, 2);
    for (let i = 0; i < n * 3; i++) { const a = (i * 47 + 21) % W, k = 1 + (i % 3) * .06; x.fillStyle = ['#2a3a55', '#a5342a', '#d8d2c4', '#2f5a48', '#5a4a6a'][i % 5]; x.fillRect(a, 122, 9 * k, 17); x.fillStyle = '#23262c'; x.fillRect(a + 1, 138, 7, 13); x.fillStyle = ['#e0a88c', '#8a5f4a', '#c98d62'][i % 3]; x.beginPath(); x.arc(a + 4.5, 117, 4, 0, 7); x.fill(); if (i % 3 === 0) { x.fillStyle = '#ffffff'; x.fillRect(a + 9, 132, 9, 7); } }
    for (const [a, col] of [[W * .16, '#6f7c88'], [W * .62, '#8c2a24']]) { x.fillStyle = col; x.beginPath(); x.roundRect(a, 152, 92, 17, 6); x.fill(); x.beginPath(); x.roundRect(a + 18, 141, 52, 14, 6); x.fill(); x.fillStyle = '#26303a'; x.fillRect(a + 24, 144, 19, 9); x.fillRect(a + 46, 144, 18, 9); x.fillStyle = '#17181a'; for (const q of [18, 74]) { x.beginPath(); x.arc(a + q, 169, 7, 0, 7); x.fill(); } }
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; const night = tod.cur?.night || 0, mat = new T.MeshBasicMaterial({ map, color: new T.Color().setScalar(1.15 - .95 * night) }), wide = F.at.reduce((a, q) => a + q[1], 0); let u = 0;
    return F.at.map(([px, w, y0, y1]) => { const g = new T.PlaneGeometry(w, y1 - y0), uv = g.attributes.uv, k = w / wide; for (let i = 0; i < uv.count; i++) uv.setX(i, u + uv.getX(i) * k); u += k; const m = new T.Mesh(g, mat); m.position.set(px, (y0 + y1) / 2, .2); m.rotation.y = PI; return m; });
  }
  function stays(id) {
    const f = flags(), kit = inside.on?.kit, g = new G.T.Group(); g.userData.indoors = true; for (const m of outlook(id)) g.add(m);
    if (f.holy && (id === 'mikes' || id === 'modern') && kit?.folk) { const p = id === 'mikes' ? kit.folk.find(q => q.id === 'window') : kit.folk.filter(q => q.id === 'sitting')[1]; if (p && !p.swapped) { p.swapped = true; Object.assign(p, id === 'mikes' ? { fig: 'f3', top: 0x8a2741, hat: 0 } : { fig: 'm3', top: 0x6a5a4a, low: 0x26303f, hat: 'cap:#5a5a50' }); crowd()?.show(inside.on); } }
    if (f.chairs && id === 'sigari') g.add(picture(.3, .1, SIGARI.chair[0], -SIGARI.drop + .86, SIGARI.chair[1] - .42, PI, 384, 128, (c, w, h) => { const l = c.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#8a6a2a'); l.addColorStop(.5, '#f0d68a'); l.addColorStop(1, '#9a7a34'); c.fillStyle = l; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a3410'; c.lineWidth = 5; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#2a1c08'; c.textAlign = 'center'; c.font = '700 50px Georgia,serif'; c.fillText('MACK', w / 2, 60); c.font = '26px Georgia,serif'; c.fillText('Chair no. 213. Does not fold.', w / 2, 102); }));
    if (f.eighty && id === 'giacomos') { const m = picture(.62, .5, 3.17, 1.5, -6.55, -PI / 2, 384, 310, (c, w, h) => { c.fillStyle = '#1d1a18'; c.fillRect(0, 0, w, h); c.fillStyle = '#8f4a34'; c.fillRect(16, 16, w - 32, h - 78); for (const [x, skin, hair, top, y] of [[w * .36, '#f1c3a6', '#8a6a3c', '#23305a', 0], [w * .62, '#d9a07c', '#4a2d1c', '#a33a4a', 8]]) { c.fillStyle = top; c.beginPath(); c.ellipse(x, h * .76, 62, 74, 0, PI, 0); c.fill(); c.fillStyle = hair; c.beginPath(); c.arc(x, h * .37 + y, 42, 0, 7); c.fill(); c.fillStyle = skin; c.beginPath(); c.ellipse(x, h * .41 + y, 32, 38, 0, 0, 7); c.fill(); c.fillStyle = '#17120f'; c.fillRect(x - 15, h * .39 + y, 6, 7); c.fillRect(x + 9, h * .39 + y, 6, 7); c.strokeStyle = '#7a2018'; c.lineWidth = 5; c.beginPath(); c.arc(x, h * .43 + y, 14, .3, PI - .3); c.stroke(); } c.fillStyle = '#f2c84a'; c.beginPath(); c.arc(w * .5, h * .66, 9, 0, 7); c.fill(); c.fillStyle = '#fff8e8'; c.fillRect(16, h - 58, w - 32, 42); c.fillStyle = '#23305a'; c.textAlign = 'center'; c.font = '26px Georgia,serif'; c.fillText('She said yes. He left a nice tip.', w / 2, h - 29); }); g.add(m); }
    if (!g.children.length) return null; g.position.copy(inside.on.group.position); g.rotation.copy(inside.on.group.rotation); G.scene.add(g); return { free() { G.scene.remove(g); g.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); } };
  }

  const staff = /^(rosalba|boxer|case|silvio|filler|alba|nunzia|cook)$/;
  function target() {
    if (G.me.car || G.busy || P.busy || seat || shift || busy || G.paused || H.holding) return null; const { x, z, yaw } = G.me; let best = null, d = 1.75; const see = (px, pz, o) => { const dx = px - x, dz = pz - z, r = hypot(dx, dz); if (r < d && r > .3 && abs(near(atan2(dx, -dz) - yaw)) < .5) { d = r; best = o; } };
    if (G.me.inside) { if (HELLO[P.now?.id]) return null; const q = inside.on?.place; if (!q) return null; for (const a of crowd()?.folk || []) if (a.pin && a.pin.act !== 'serve' && !staff.test(a.pin.id)) see(a.x, a.z, { folk: a, id: a.pin.id }); } else for (const a of G.life?.people?.all || []) if (!a.body && !a.fear) see(a.x, a.z, { ped: a });
    for (const a of G.mods.cast?.actors || []) if (!a.freed && !a.down && !a.hostile && !a.hidden && a.kind === 'person') see(a.x, a.z, { actor: a, id: a.who });
    return best;
  }
  async function hand(t) {
    if (busy || !(mem.cannoli > 0)) return; busy = true; G.mods.ui?.prompt?.('cannoli', null); offered = null; mem.cannoli--; mem.given = (mem.given || 0) + 1; G.dirty(); const o = H.hold('cannoli'); await G.wait(.7); o.free(); sound('coin', { vol: .4, rate: 1.4 }); t.actor?.play?.('cheer');
    if (t.id === 'dot') { await say('dot', 'Is this from his or from hers? Don\'t tell me. ...Now I have to lie to one of them. Thank you, sweetheart.'); heal(100); } else if (t.id === 'cop' || t.actor?.def?.wear === 'cop') { await say('cop', 'I can\'t accept that. Put it down right there, and look over at that building.'); calm(2); } else if (t.id === 'kevin') await say('kevin', 'Is this what it\'s like in there? I always wondered what it\'s like in there.');
    else await say('passer', SAY.give[(mem.given - 1) % SAY.give.length]); const tip = [0, 5, 10, 20][floor(random() * 4)]; if (tip) { G.pay(tip, 'Thanks for the cannoli'); toast(`They gave you $${tip}. ${mem.cannoli ? mem.cannoli + ' left.' : ''}`.trim(), 'cash', 'good'); } else toast(mem.cannoli ? `One happy person. ${mem.cannoli} left.` : 'One happy person.', 'heart', 'good'); G.emit('gift', { id: 'cannoli', to: t.id || 'ped' }); busy = false;
  }

  return {
    act: (id, a) => ACT[id]?.[a], label: a => seat && /sit$/.test(a.id) ? 'Stand up' : a.label, get seated() { return !!seat; }, get shift() { return shift; }, play: H,
    async snack() { if (!(mem.cannoli > 0) || busy) return; busy = true; mem.cannoli--; G.dirty(); await H.eat('cannoli', 3); heal(35); toast(mem.cannoli ? `${mem.cannoli} left.` : 'That was the last one.', 'heart', 'good'); busy = false; },
    greet(p, n) { extra?.free(); extra = stays(p.id); if (p.id === 'modern' && mem.number) { mem.serving += 3 + floor(random() * 6); G.dirty(); } const h = flags().holy && HOLY[p.id] || HELLO[p.id]; if (G.busy || G.params.has('hush')) return; setTimeout(() => { if (P.now?.id === p.id && !P.busy && !G.busy) say(h[0], h[1][(n - 1) % h[1].length], { ms: 3000, soft: true }); }, 900); },
    bye() { up(); if (shift) P.busy = false; run?.stop(); run = null; shift = null; extra?.free(); extra = null; },
    tick(dt) { if ((wait -= dt) > 0) return; wait = .2; const t = mem.cannoli > 0 ? target() : null, k = t ? t.ped || t.folk || t.actor : null; if (k === offered) return; offered = k; G.mods.ui?.prompt?.('cannoli', t ? { label: 'Give a cannoli', icon: 'food', near: 1.1, run: () => hand(t) } : null); },
  };
}
