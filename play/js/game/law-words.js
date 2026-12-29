const { random } = Math;

export const LINES = {
  one: ['Got a report of % on @. I\'ll walk over. Slowly.', 'Parking Enforcement, I got a live one on @. Bringing the good pen.', 'Caller on @ says "some jerk". That narrows it to everybody.'],
  two: ['Anybody near @? We got %. No? Anybody awake?', 'Car Nine, take @. Yes, now. No, finish chewing first.', 'Need a unit on @. Suspect\'s smiling. In December. Something\'s wrong.'],
  three: ['Suspect won\'t stop. Repeat, won\'t stop. In fairness, there\'s nowhere to park.', 'All cars, @. Bring lights. Bring coffee.', 'We are in pursuit! Murph, put the sandwich DOWN.'],
  four: ['Put the bird up! And tell him he can\'t go look at his house again.', 'We need everybody on @. No, EVERYBODY. Wake Kevin.', 'State boys are coming. Everybody act like we had this.'],
  five: ['Okay, now it\'s personal. That was the third period.', 'Every car. Every horse. Somebody check if the duck boat has gas.', 'Get me the mayor. No, get me a DIFFERENT mayor.'],
  seen: ['Eyes on! @! Going like they stole it! Did they steal it?', 'There! By the thing! The brick thing!', 'I see them! Left on @! My left! ...Your left!', 'I got a visual on @. Wow. That\'s terrible driving. I\'m almost proud.'],
  lost: ['Lost them near @. In my defense, every street here is a cow path.', 'They\'re gone. I blinked. It was one blink.', 'No visual. Checking @. Then checking the donuts near @.', 'They vanished. Like my pension.'],
  search: ['Check the alleys. Check the dumpsters. Murph, get OUT of the dumpster.', 'Anybody seen a suspicious person? ...Okay, anybody seen ONE suspicious person?', 'I got a guy matching the description. Never mind. It\'s a mailbox.', 'Looking on @. Found forty bucks. Never mind, found twenty bucks.', 'If I was a criminal, where would I hide? ...I\'m not saying I have a list.'],
  escaped: ['They got away. Write down "jurisdiction" and go home.', 'Call it off. My shift ended eleven minutes ago.', 'We lost them, but we found my keys. Good night, everybody.', 'Close the case. Put "wind".'],
  slide: ['Wet leaves! There were WET LEAVES!', 'I meant to do that!', 'Who designed this corner?! A goat?!', 'Car Fourteen, I\'m, uh. I\'m facing the other way now.'],
  wrong: ['I went left. It was not a left.', 'GPS wants me to go through the pond. Stand by.', 'I\'m in a parking garage. I don\'t know how. It\'s forty-four dollars.', 'This is a one-way. I\'m learning that now.'],
  donut: ['Hold on. They just put the fresh ones out. Car Nine, out for six minutes.', 'Quick stop! They do the maple ones on Thursdays!'],
  wreck: ['Car Nine is... shorter now.', 'That was a brand-new cruiser! It still had the SMELL!', 'I\'m fine! The car\'s not fine! The car is two cars!', 'Tell the union I was wearing the belt.', 'Okay, who\'s telling the captain? Not me. I told him last time.'],
  wall: ['Car Fourteen has located a building.', 'I found a wall. It\'s a very good wall.'],
  block: ['Roadblock on @! Ha! We borrowed sawhorses from the marathon!', 'We closed @. Like the city needs another reason.', '@ is blocked. Nobody driving on it noticed any difference.'],
  through: ['They went THROUGH it. I painted those sawhorses.', 'Roadblock\'s more of a suggestion now.'],
  chopper: ['Air One is up. I can see my house. My wife is HOME?', 'This is Air One. Big light is on. Everybody wave.'],
  fuel: ['Air One\'s out of gas. Also, this is my break.', 'Air One heading back. There\'s a goose up here, and he\'s winning.'],
  chopseen: ['Air One has them! I got them in the light like a school play!', 'There you are, sweetheart! Air One has visual!'],
  indoors: ['They went inside. Can we just go in? It says "please ring bell".', 'Suspect went in a shop. Is it the good one? Anybody want anything?'],
  swap: ['What are they driving now? ...A WHAT?', 'They switched cars! That\'s cheating! Is that cheating?'],
  gun: ['Shots fired on @! Heads down! Murph, that\'s not down, that\'s just your hat!'],
  duggan: ['This is Duggan. I\'m on the horse. Everybody else, try and keep up.', 'Duggan here. I know that walk. Clear @, this one is mine.'],
  patrol: ['Quiet night on @. Too quiet. Never mind, somebody\'s yelling.', 'Car Nine, just cruising. Windows down. Living.'],
  horn: ['Did you just honk at a COP?'],
};
export const FOOT = {
  run: ['Stop! Police! Please!', 'Hey! HEY! I got a bad knee!', 'Freeze! Or slow down! Either!', 'Do NOT make me run on cobblestones!', 'I just had a sub! Come ON!'],
  puff: ['Hold on. Hold on. Time out.', 'My watch says... I\'m dying.', 'Go on without me... oh, you are.'],
  miss: ['Ow. The street.', 'I had you! I HAD you! ...Is this my tooth?'],
  parking: ['Hey! You can\'t BE there!', 'I\'m writing you up! For standing!', 'That sidewalk\'s residents only!'],
  duggan: ['You run like you owe somebody money!', 'Biscuit\'s faster than you, honey, and he had a big lunch!', 'I\'ll find you! I always find you! It\'s the only thing I\'m good at!', 'Nice jacket! Shame about the felony!', 'Whoa, Biscuit. No, bite THAT one.'],
  door: ['Open up! ...Pull? Is it a pull?', 'We know you\'re in there! We think!'],
};
export const CHARGES = { ram: 'Bumper cars (unlicensed)', dui: 'Operating a car as if it were a boat',
  steal: 'Creative borrowing', stealcop: 'Stealing OUR car', assault: 'Hands, thrown', brawl: 'Public dancing (violent)', coffee: 'Assault with a hot regular', hitrun: 'Pedestrian relocation', gun: 'Loud', shot: 'Very loud', cop: 'Being mean to an officer', copdown: 'Officer nap, involuntary', boom: 'Unlicensed fireworks', wreck: 'Cruiser murder', crash: 'Bad driving (local standard)', smash: 'Mailbox harassment', speeding: 'Going 60 in Boston. How?', horn: 'Honking at a cop', run: 'Failure to pull over', bribe: 'Insulting bribe', story: 'You know what you did', drift: 'Being cool near a school',
};
export const WHAT = { ram: 'somebody hitting a cruiser. Mine.', steal: 'a stolen car', stealcop: 'a stolen CRUISER', assault: 'a fistfight', brawl: 'a fistfight', coffee: 'a thrown coffee', hitrun: 'a flying pedestrian', gun: 'gunshots', shot: 'a shooting', cop: 'an officer with hurt feelings', copdown: 'an officer down for a nap', boom: 'a very large bang', wreck: 'a dead cruiser', crash: 'the usual driving', smash: 'a murdered mailbox', speeding: 'somebody moving in traffic', dui: 'a car doing cursive', run: 'a runner', story: 'a situation' };
export const CALLS = ['Hello, police? I\'m looking at a CRIME.', 'Yeah, hi, I got a crime here. No, a good one.', 'Yes, I\'ll hold.', 'Hi, there\'s a maniac on my street. No. No, a different one.', 'I\'m calling the cops! Soon as I finish this text!'];
export const HUSHED = ['I saw nothing. I was never here. I love it here.', 'For that much, I\'ll say YOU were the victim.', 'Pleasure doing business. Go nuts.'];
export const TICKETS = ['You know why I stopped you? Because I\'d love a hint. I wrote down "everything".', 'License, registration, and what is that smell? Is that soup?', 'You did all of them. I\'ve been a cop nineteen years. I never saw somebody do all of them.', 'I need one more ticket and I can go home. So let\'s help each other.'];
export const SMELL = ["You were doing eleven. In a straight line I'd have let it go.", "I followed you six blocks. You signalled for every one of them. We only turned once.", "Evening. Is that you, or did somebody spill a bar?"];
export const STEADY = ["I hate this. You're worse sober than most people are drunk. Go home. Walk.", "Nine for nine. My own brother-in-law can't do that at Mass. Leave the car, will you? For me."];
export const WOBBLY = ["Okay, sit on the bumper. Drink this. It's cruiser coffee, it'll sober up a statue. That's one-twenty and the keys stay in your pocket till you've finished it.", "I've seen baby deer do that better, and I ticketed the deer. One-twenty. Here's a coffee. Don't ask how old."];
export const PAID = ['Thank you. Drive like that somewhere else. Like Medford.', 'Have a nice day. That\'s not an order. I don\'t care.', 'Pleasure. Your copy is the pink one.'];
export const DONUTS = ['Is that maple? ...I saw nothing.', 'You\'re under a... is that glazed?', 'This is bribery. This is... oh, that\'s still warm.'];
export const REFUSED = ['Stale. You tried to bribe me with STALE.', 'Is that a bribe? I got a kid at BC. That\'s not even a book.'];
export const BUSTED = [
  ['duggan', 'On the ground. No, not there, a dog was just there. Okay. There.'], ['duggan', 'You have the right to remain silent. I\'d love it if you tried.'], ['duggan', 'We gotta stop meeting like this. My sister thinks I made you up.'],
  ['cop', 'Got you! Nobody tell them I tripped.'], ['cop', 'Watch your head. Watch your... okay, that one was on me.'], ['cop', 'Hands where I can see them. Ew. Pockets. Hands in pockets.'],
];
export const BOOKED = ['Sentenced to one night of listening to Officer Murph.', 'They let you go. You were eating all the crackers.', 'Released early for bad behavior. The cell needed a break.', 'The judge laughed. That helped, weirdly.', 'Your mugshot is better than your license photo.'];
export const HURT = ['The ambulance took Storrow. It no longer has a roof.', 'The doctor said "wicked concussion". That is a medical term here.', 'They gave you a pamphlet and a bill. The bill is thicker.', 'You were out for an hour. You missed nothing. It is still under construction.', 'Diagnosis: Boston.'];

const bags = new Map();
export function pick(list) {
  let b = bags.get(list); if (!b?.length) { b = list.map((_, i) => i).sort(() => random() - .5); bags.set(list, b); }
  return list[b.pop()];
}
