const spin = 180 / Math.PI;
export const PLACES = [
  { id: 'faneuil', label: 'Faneuil Hall', street: 'Great Hall', home: 'civic', x: 50.65, z: -23.6, y: .15, turn: -.1396, load: () => import('./faneuil.js'),
    doors: { east: { x: 68.2, z: -26.06, yaw: 90 - .1396 * spin, to: 'Quincy Market', peek: { w: 1.6, h: 2.6, back: 1.2 } } } },
  { id: 'library', label: 'Boston Public Library', street: 'McKim Building', home: 'backbay', x: 15.785, z: 78.975, y: 1.2, turn: -0.0672, load: () => import('./library.js'), doors: { dartmouth: { x: 20.37, z: 78.67, yaw: 90 - .0672 * spin, to: 'Copley Square', peek: { w: 2.1, h: 3, back: 1.6 } }, boylston: { x: -98.21, z: 49.36, yaw: -.0672 * spin, to: 'Boylston Street', peek: { w: 2, h: 2.2, back: 1.3 } } } },
  { id: 'mall', label: 'Prudential Center', street: 'Boylston Arcade', home: 'backbay', x: 0, z: 0, y: 0, turn: 0, load: () => import('./mall.js'), doors: { boylston: { x: -422.3, z: 71.6, yaw: 0, to: 'Boylston Street', built: true }, newbury: { x: -267.4, z: 88.2, yaw: 90, to: 'Ring Road', peek: { w: 2.2, h: 2.5, back: 2.2 } }, huntington: { x: -444.6, z: 393.6, yaw: 180, to: 'Huntington Avenue', built: true }, copley: { x: -173.8, z: 283.1, yaw: -32.3, to: 'Huntington Avenue', built: true, sign: 'Copley Place' } } },
  { id: 'viewboston', label: 'View Boston', street: 'Prudential Tower, floor 52', home: 'backbay', x: -456.3, z: 217.8, y: 0, turn: -.07, open: true, load: () => import('./viewboston.js'), doors: { street: { x: -458.36, z: 188.4, yaw: -.07 * spin, to: 'The plaza', built: true } } },
];
