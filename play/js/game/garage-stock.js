export const STOCK = [
  { id: 'hub-cycle', price: 150, line: 'Rental bike. Nobody has reported it. Nobody will.', bars: [1, 1, 3, 1], plain: true },
  { id: 'fenway-putt', price: 350, line: 'Top speed: apology. Smells like fryer oil and regret.', bars: [2, 2, 3, 1], paints: [0x8fd0c4, 0xd9483b, 0x24497f, 0xf0a7b8] },
  { id: 'southie-smidge', price: 500, line: 'Runs. Do not ask it to also stop.', bars: [3, 2, 3, 1], paints: [0x2f7d4f, 0x9a2b22, 0x3a5f8f, 0xd8d2c0] },
  { id: 'brattle-minnow', price: 4500, line: 'One careful owner, then three teenagers.', bars: [5, 4, 6, 2], paints: [0x0f5a35, 0xe0b02a, 0x1d4f8f, 0x17191c] },
  { id: 'slippery', price: 7777, line: 'Nought to nine in a week. Then somebody taped rockets to it.', bars: [1, 1, 5, 7], paints: [0xf5b21b, 0x2f9e5a, 0xd95b9a, 0x15181c] },
  { id: 'glazed', price: 18000, line: 'The donut is structural. Please stop licking it.', bars: [4, 3, 4, 6], paints: [0x7fd0c0, 0xf3c65a, 0x8a5a36, 0x8f7fd8] },
  { id: 'wickedfast', price: 26000, line: 'Your mother already knows. She felt it.', bars: [9, 10, 6, 1], paints: [0xd3121b, 0xf4c20d, 0x1656d8, 0xe9ecef, 0x14161a] },
  { id: 'pike-rally', price: 32000, line: 'Built for gravel. The Pike counts.', bars: [7, 7, 8, 3], paints: [0xd3121b, 0xeceae2, 0x15181c, 0x2f9e5a] },
  { id: 'brawler', price: 45000, line: 'Goes straight. Turning costs extra.', bars: [8, 8, 4, 5], paints: [0xb3121d, 0x12284f, 0x0f5a35, 0xe5701a, 0xe8e4d8, 0x111214, 0x6a2c91] },
  { id: 'interceptor', price: 60000, line: 'From an auction. The auction was a parking lot. At night.', bars: [8, 7, 7, 7], paints: [0x1d3f7d, 0x101216, 0xe9ecef, 0x7a1420, 0x2d5b3c] },
  { id: 'comm-coupe', price: 78000, line: 'For people who say Comm Ave like it is a personality.', bars: [8, 7, 8, 3], paints: [0x7a0f18, 0x101a33, 0xb9bdc2, 0x131416, 0xe3d9c2] },
  { id: 'compensator', price: 95000, line: 'Drives over traffic. You are fine. Everything is fine at home.', bars: [6, 7, 4, 10], paints: [0xe2470f, 0x5bbf21, 0x7a1fd0, 0xf2c012, 0x0e63c9, 0x15171a] },
  { id: 'quack', price: 120000, line: 'Road. River. Lawsuit. It does all three.', bars: [3, 4, 3, 9], paints: [0x1fa3a3, 0xe04f5f, 0xf4f1e6, 0x3a6b35] },
  { id: 'storrow-gt', price: 180000, line: 'Nine feet of clearance needed. Storrow has ten. Enjoy.', bars: [9, 9, 9, 3], plain: true },
  { id: 'trustfund', price: 250000, line: 'Dad said no. Dad was outvoted by the trust.', bars: [10, 10, 10, 4], paints: [0xd7dadd, 0x0d8f7a, 0xb0101c, 0xf3d21b, 0x15171b, 0x2f4fd0] },
  { id: 'masstronaut', price: 500000, line: 'Zero to Uranus in two seconds. Bring a towel.', bars: [10, 10, 10, 10], paints: [0x15171b, 0x5b2fd0, 0xff5a14, 0x0fa3a8, 0xc9a24a] },
  { id: 'banana-split', price: 750000, line: 'Ripe for eleven minutes. Then it is just a very fast bruise.', bars: [10, 10, 10, 4], paints: [0x15171b, 0xe9ecef, 0xb0101c, 0x1656d8, 0x2f9e5a] },
  { id: 'swandive', price: 0, line: 'It chose you. It hisses at everybody else.', bars: [5, 7, 8, 8], paints: [0x16181b, 0xf3a6c4, 0xe0b23c], secret: 'Something in the Public Garden lagoon likes a good honk. Or fill the lot with six cars and wait.' },
];

export const DREAM = 'storrow-gt';
export const NUDGES = [
  [0.1, 'The blue one looked at you. Ten percent there.'],
  [0.25, 'A quarter of the way to the Storrow GT. That is one door.'],
  [0.5, 'Halfway to the Storrow GT. Stop buying iced coffee.'],
  [0.75, 'Three quarters there. The salesman learned your name.'],
  [1, 'You can afford the Storrow GT. Go get your goddamn car.'],
];

export const PARTS = {
  engine: { name: 'Engine', icon: 'gear', steps: ['Stock', 'Louder', 'Illegal in Maine', 'NASA called'], cost: [0.12, 0.2, 0.32] },
  tyres: { name: 'Tires', icon: 'wrench', steps: ['Bald', 'Less bald', 'Actual rubber', 'Chewing gum'], cost: [0.08, 0.13, 0.2] },
  nitro: { name: 'Nitro', icon: 'nitro', steps: ['Whatever was in it', 'Cold brew', 'Extra large, extra extra', 'Do not smoke'], cost: [0.1, 0.17, 0.27] },
};

export const HORNS = [
  { id: 'horn', name: 'Normal horn', sub: 'Like a coward', price: 0 },
  { id: 'goose', name: 'Angry goose', sub: 'Pedestrians will move. So will geese.', price: 250 },
  { id: 'horse', name: 'Police horse', sub: 'Confusing in a tunnel', price: 400 },
  { id: 'ferry', name: 'Harbor ferry', sub: 'Heard in Rhode Island', price: 900 },
  { id: 'organ', name: 'Ballpark organ', sub: 'Six notes. Everyone finishes the tune.', price: 1500 },
];

export const partPrice = (car, part, level) => Math.max(60, Math.round(Math.max(car.price, 2500) * PARTS[part].cost[level] / 10) * 10);
export const paintPrice = car => Math.max(40, Math.min(1500, Math.round(car.price * 0.02 / 10) * 10));
