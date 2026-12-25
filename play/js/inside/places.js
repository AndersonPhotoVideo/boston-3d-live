const spin = 180 / Math.PI;
const shop = (id, label, street, home, x, z, yaw, front, load, o = {}) => {
  const turn = (yaw + 180) / spin, s = o.door || 0;
  return { id, label, street, home, shop: true, x: x - Math.cos(turn) * s, y: .15, z: z - Math.sin(turn) * s, turn, load, from: o.from, doors: { street: { x, z, yaw, to: street, front, sign: o.sign || label, push: o.push || 0, back: o.back || 0, game: o.game } } };
};
export const PLACES = [
  { id: 'faneuil', label: 'Faneuil Hall', street: 'Great Hall', home: 'civic', x: 50.65, z: -23.6, y: .15, turn: -.1396, load: () => import('./faneuil.js'),
    doors: { east: { x: 68.2, z: -26.06, yaw: 90 - .1396 * spin, to: 'Quincy Market', peek: { w: 1.6, h: 2.6, back: 1.2 } } } },
  { id: 'statehouse', label: 'State House', street: 'Doric Hall', home: 'common', twin: 'beacon', x: 141.05, z: -306.21, y: 12.2, turn: -.193, load: () => import('./statehouse.js'), doors: { front: { x: 147.1, z: -275.5, yaw: 180 - .193 * spin, to: 'Beacon Street' }, hooker: { x: 177.2, z: -318, yaw: 180 - .193 * spin, to: 'Beacon Street' } } },
  { id: 'mit', label: 'MIT', street: 'The Infinite Corridor', home: 'kendall', x: -353.56, z: 338.1, y: 2.2, turn: 1.153, load: () => import('./mit.js'), doors: { front: { x: -355.9, z: 338.95, yaw: 246.1, to: 'Massachusetts Avenue' }, dome: { x: -239.3, z: 297.3, yaw: 156.1, to: 'Killian Court' } } },
  { id: 'library', label: 'Boston Public Library', street: 'McKim Building', home: 'backbay', x: 15.785, z: 78.975, y: 1.2, turn: -0.0672, load: () => import('./library.js'), doors: { dartmouth: { x: 20.37, z: 78.67, yaw: 90 - .0672 * spin, to: 'Copley Square', peek: { w: 2.1, h: 3, back: 1.6 } }, boylston: { x: -98.21, z: 49.36, yaw: -.0672 * spin, to: 'Boylston Street', peek: { w: 2, h: 2.2, back: 1.3 } } } },
  { id: 'mall', label: 'Prudential Center', street: 'Boylston Arcade', home: 'backbay', x: 0, z: 0, y: 0, turn: 0, load: () => import('./mall.js'), doors: { boylston: { x: -422.3, z: 71.6, yaw: 0, to: 'Boylston Street', built: true }, newbury: { x: -267.4, z: 88.2, yaw: 90, to: 'Ring Road', peek: { w: 2.2, h: 2.5, back: 2.2 } }, huntington: { x: -444.6, z: 393.6, yaw: 180, to: 'Huntington Avenue', built: true }, copley: { x: -173.8, z: 283.1, yaw: -32.3, to: 'Huntington Avenue', built: true, sign: 'Copley Place' } } },
  { id: 'viewboston', label: 'View Boston', street: 'Prudential Tower, floor 52', home: 'backbay', x: -456.3, z: 217.8, y: 0, turn: -.07, open: true, load: () => import('./viewboston.js'), doors: { street: { x: -458.36, z: 188.4, yaw: -.07 * spin, to: 'The plaza', built: true } } },
  shop('sullys', "Sully's", 'Congress Street', 'seaport', -275.33, -52.63, 41.11, 'sullys', () => import('./sullys.js'), { door: 1.4, push: .4 }),
  shop('joes', "Mug o' Joe's", 'State Street', 'civic', 32.67, 111.2, -14.3, 'joes', () => import('./joes.js'), { push: .4 }),
  shop('joes2', "Mug o' Joe's Too", 'Chauncy Street', 'common', 397.65, 216.77, 124.09, 'joes', () => import('./joes.js'), { from: 'joes' }),
  shop('nana', "Nana Dot's Kitchen", 'Hull Street', 'northend', -35.14, 139.23, 26.57, 'nana', () => import('./nana.js')),
  shop('lou', "Lucky Lou's Pawn", 'Washington Street', 'chinatown', -331.45, -166.4, -77.58, 'lou', () => import('./lou.js'), { push: .4 }),
  shop('club', 'The Sticky Floor', 'Lansdowne Street', 'fenway', 53.45, -360.73, -179.68, 'club', () => import('./club.js')),
  shop('prof', "Prof's Basement", 'Vassar Street', 'kendall', -340.2, 149.88, -23.37, 'prof', () => import('./prof.js'), { push: .4 }),
  shop('barber', 'A Little Off the Top', 'Blackstone Street', 'civic', 78.33, -176.13, -143.49, 'barber', () => import('./barber.js')),
  shop('threads', 'Threads', 'Newbury Street', 'backbay', -400.52, -54.6, 176.68, 'threads', () => import('./threads.js'), { push: .35, back: .3, game: true }),
];
