const { random } = Math;

export const LINES = {
  one: ['Got a report of % on @. I will walk over. Slowly.', 'Parking Enforcement, I got a live one on @. Bringing the good pen.', 'Caller on @ says "some jerk". That narrows it to everybody.'],
  two: ['Any car near @? We got %.', 'Car Nine, take @. Yes, now. No, finish chewing first.', 'Need a unit on @. Suspect has a smile on. It is suspicious.'],
  three: ['Suspect will not stop. I repeat, will not stop. In fairness, there is nowhere to park.', 'All cars, @. Bring lights. Bring coffee.', 'We are in pursuit! Murph, put the sandwich DOWN.'],
  four: ['Put the bird up! And tell him no sightseeing this time.', 'We need everybody on @. No, EVERYBODY. Wake Kevin.', 'State boys are coming. Act like we had it handled.'],
  five: ['This is now personal. They made me miss the third period.', 'Every car. Every horse. Somebody check if the duck boat has gas.', 'Get me the mayor. No, get me a DIFFERENT mayor.'],
  seen: ['Eyes on! @! Going like they stole it! Did they steal it?', 'There! By the thing! The brick thing!', 'I see them! Left on @! My left! ...Your left!', 'Visual on @. Wow. Terrible driving. I am almost proud.'],
  lost: ['Lost them near @. In my defense, every street here is a cow path.', 'Suspect gone. I blinked. It was one blink.', 'No visual. Checking @. Then checking the donuts near @.', 'They vanished. Like my pension.'],
  search: ['Check the alleys. Check the dumpsters. Murph, get OUT of the dumpster.', 'Anybody seen a suspicious person? ...Okay, anybody seen ONE suspicious person?', 'I got a guy matching the description. Never mind, that is a mailbox.', 'Looking on @. Found forty bucks. Never mind, found twenty bucks.', 'If I was a criminal, where would I hide? ...Not saying I have a list.'],
  escaped: ['Suspect got away. Write down "jurisdiction" and go home.', 'Call it off. My shift ended eleven minutes ago.', 'We lost them, but we found my keys. Good night, everybody.', 'Close the case. Put "wind".'],
  slide: ['Wet leaves! There were WET LEAVES!', 'I meant to do that!', 'Who designed this corner?! A goat?!', 'Car Fourteen, I am facing the other way now.'],
  wrong: ['I went left. It was not a left.', 'GPS says go through the pond. Stand by.', 'I am in a parking garage. I do not know how. It is $44.', 'This is a one-way. I am learning that now.'],
  donut: ['Hold on. The drive-through light is green. Car Nine, out for six minutes.', 'Quick stop! They do the maple ones on Thursdays!'],
  wreck: ['Car Nine is... shorter now.', 'That was a brand-new cruiser! It still had the smell!', 'I am fine! The car is not! The car is two cars!', 'Tell the union I was wearing the belt.', 'Okay who is explaining THAT to the insurance.'],
  wall: ['Car Fourteen has located a building.', 'I found a wall. It is a very good wall.'],
  block: ['Roadblock on @! Ha! We borrowed sawhorses from the marathon!', 'We closed @. Like the city needs another reason.', '@ is blocked. Commuters did not notice any difference.'],
  through: ['They went THROUGH it. I painted those sawhorses.', 'Roadblock is now more of a road suggestion.'],
  chopper: ['Air One is up. I can see my house. My wife is HOME?', 'This is Air One. Big light is on. Everybody wave.'],
  fuel: ['Air One is out of gas. Also this is my break.', 'Air One heading back. There is a goose up here and it is winning.'],
  chopseen: ['Air One has them! I got them in the light like a school play!', 'There you are, sweetheart! Air One has visual!'],
  indoors: ['They went inside. Do we need shoes off? Somebody ask.', 'Suspect entered a business. Is it a good one? Do they validate?'],
  swap: ['What are they driving now? ...A WHAT?', 'Different car! That is cheating! Is that cheating?'],
  gun: ['Shots fired on @! Heads down! Murph, that IS your head!'],
  duggan: ['This is Duggan. I am on the horse. Everybody else try to keep up.', 'Duggan here. I know that walk. Clear @, this one is mine.'],
  patrol: ['Quiet night on @. Too quiet. Never mind, somebody is yelling.', 'Car Nine, just cruising. Windows down. Living.'],
  horn: ['Did you just honk at a COP?'],
};
export const FOOT = {
  run: ['Stop! Police! Please!', 'Hey! HEY! I have a bad knee!', 'Freeze! Or slow down! Either!', 'Do NOT make me run on cobblestones!', 'I just had a sub! Come ON!'],
  puff: ['Hold on. Hold on. Time out.', 'My watch says... I am dying.', 'Go on without me... oh, you are.'],
  miss: ['Ow. The street.', 'I had you! I had you and then I had asphalt!'],
  parking: ['Excuse me! You cannot BE there!', 'I am writing you up! For standing!', 'That sidewalk is residents only!'],
  duggan: ['You run like you owe somebody money!', 'Biscuit is faster than you, honey!', 'I will find you! I always find you! It is a little bit romantic!', 'Nice jacket! Shame about the felony!', 'Whoa, Biscuit. No, bite THAT one.'],
  door: ['Open up! ...Pull? Is it a pull?', 'We know you are in there! We think!'],
};
export const CHARGES = { ram: 'Bumper cars (unlicensed)',
  steal: 'Creative borrowing', stealcop: 'Stealing OUR car', assault: 'Hands, thrown', brawl: 'Public dancing (violent)', coffee: 'Assault with a hot regular', hitrun: 'Pedestrian relocation', gun: 'Loud', shot: 'Very loud', cop: 'Being mean to an officer', copdown: 'Officer nap, involuntary', boom: 'Unlicensed fireworks', wreck: 'Cruiser murder', crash: 'Bad driving (local standard)', smash: 'Mailbox harassment', speeding: 'Going 60 in Boston. How?', horn: 'Honking at a cop', run: 'Failure to pull over', bribe: 'Insulting bribe', story: 'You know what you did', drift: 'Being cool near a school',
};
export const WHAT = { ram: 'somebody hitting a cruiser. Mine.', steal: 'a stolen car', stealcop: 'a stolen CRUISER', assault: 'a fistfight', brawl: 'a fistfight', coffee: 'a thrown coffee', hitrun: 'a flying pedestrian', gun: 'gunshots', shot: 'a shooting', cop: 'an officer with hurt feelings', copdown: 'an officer down for a nap', boom: 'a very large bang', wreck: 'a dead cruiser', crash: 'the usual driving', smash: 'a murdered mailbox', speeding: 'somebody moving in traffic', run: 'a runner', story: 'a situation' };
export const CALLS = ['Hello, police? I am seeing a CRIME.', 'Yeah hi, I got a crime here, it is a good one.', 'Yes I will hold.', 'Officer? Some maniac on the street. No, a different one.', 'I am calling the cops! After this text!'];
export const HUSHED = ['I saw nothing. I was never here. I love it here.', 'For that much I will say YOU were the victim.', 'Pleasure doing business. Go nuts.'];
export const TICKETS = ['You know why I stopped you? Because I would love a hint.', 'License, registration, and whatever that smell is.', 'You were doing all of it. All the violations. It is a bingo card.', 'I got a quota and you got a face. Let us help each other.'];
export const PAID = ['Thank you. Drive like that somewhere else. Like Medford.', 'Have a nice day. That is not an order. I do not care.', 'Pleasure. Your copy is the pink one.'];
export const DONUTS = ['Is that maple? ...I saw nothing.', 'You are under a-- is that glazed?', 'This is bribery. This is DELICIOUS bribery.'];
export const REFUSED = ['Stale. You tried to bribe me with STALE.', 'Is that a bribe? In THIS economy? That is not even gas money.'];
export const BUSTED = [
  ['duggan', 'Down on the ground. No, not there, a dog was just there. Okay, there.'], ['duggan', 'You have the right to remain silent. I would love it if you tried.'], ['duggan', 'We have got to stop meeting like this. Buy me dinner next time.'],
  ['cop', 'Got you! Nobody tell them I tripped.'], ['cop', 'Watch your head. Watch your-- okay, that one was on me.'], ['cop', 'Hands where I can see them. Ew. Pockets. Hands in pockets.'],
];
export const BOOKED = ['Sentenced to one night of listening to Officer Murph.', 'They let you go. You were eating all the crackers.', 'Released early for bad behavior. The cell needed a break.', 'The judge laughed. That helped, weirdly.', 'Your mugshot is better than your license photo.'];
export const HURT = ['The ambulance took Storrow. It no longer has a roof.', 'The doctor said "wicked concussion". That is a medical term here.', 'They gave you a pamphlet and a bill. The bill is thicker.', 'You were out for an hour. You missed nothing. It is still under construction.', 'Diagnosis: Boston.'];

const bags = new Map();
export function pick(list) {
  let b = bags.get(list); if (!b?.length) { b = list.map((_, i) => i).sort(() => random() - .5); bags.set(list, b); }
  return list[b.pop()];
}
