import { tidy, inset } from './kit.js';

const RING = [[324.5, -312.1], [318.2, -309.1], [313.3, -305.3], [307.3, -288.7], [315.2, -263.6], [335.4, -249.4], [341.5, -246.6], [343.5, -246.4], [345.5, -247.2], [347.4, -248.4], [348.7, -249.7], [359.9, -276.2], [352.7, -299.4], [351.6, -300.9], [337.3, -311.4], [331.3, -312.6]];
const O = [335.2, -279.6], U = [.2135, .977], V = [.977, -.2135], at = (a, b) => [O[0] + U[0] * a + V[0] * b, O[1] + U[1] * a + V[1] * b];
const TOP = 206.4, SHOULDER = 194, WING = 156;
const skin = { wall: '#a7b0b8', glass: '#76868f', refl: .92, bay: 1.62, floor: 3.95, win: [.95, .93], recess: .04, bars: [0, 0], metal: .9 };
const shaft = (n, half, front, back, mid = -2) => tidy([...Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return at(front - 4.6 * (1 - t * t), mid + half * t); }), ...Array.from({ length: n + 1 }, (_, i) => { const t = 1 - i / n * 2; return at(back + 4 * (1 - t * t), mid + half * t); })]);
const west = tidy([at(-14.8, -25.3), at(-17.6, -14.4), at(17, -14.4), at(11.4, -23)]), east = tidy([at(-17.3, 20.6), at(-20.4, 10.4), at(20, 10.4), at(8.6, 23.4)]);
function build(k) {
  const n = k.lod === 2 ? 3 : k.lod ? 6 : 12, core = shaft(n, 10.7, -28.6, 28.6), wide = tidy([at(-24.6, -13.2), at(-24.6, 9.2), at(25, 9.2), at(25, -13.2)]);
  k.prism(core, 0, TOP, { ...skin, fit: false }, { floor: '#8d959c', wall: '#8ea0b2', height: 1.2 });
  k.prism(wide, 0, SHOULDER, skin, '#8d959c');
  for (const r of [west, east]) {
    k.prism(r, 0, WING, skin, '#8d959c');
    if (k.lod < 2) k.prism(inset(r, 2.6), WING, WING + 2.2, '#7d868e', '#8b9298');
  }
  if (k.lod === 2) return;
  k.prism(tidy([at(-19, -14.6), at(-24, -12.6), at(-24, 8.8), at(-19, 10.6)]), 0, WING - .4, '#1f2a35', false);
  k.prism(inset(core, 3.2), TOP, TOP + 2.6, '#7d868e', '#8b9298');
}
export const tower = { name: 'South Station Tower', home: 'chinatown', wide: true, outline: [RING], height: 209, error: [.2, 1.2, 4], build };
