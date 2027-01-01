const { sin, cos, min, max, abs, PI } = Math;
const TORSO = [0, 1, 2], UP = [5, 8], FORE = [6, 9], HAND = [7, 10], THIGH = [11, 15], SHIN = [12, 16], HEAD = 4, NECK = 3, CARD = 0xb98d5b;

export const LOOKS = {
  'folk-ray': { name: 'Ray', fig: 'm3', size: 1.01, top: 0x6a5a38, low: 0x40443a, wear: 'folkRay', hp: 60 },
  'folk-gloria': { name: 'Gloria', fig: 'f3', size: .98, top: 0xb06a94, low: 0x4c4a57, wear: 'folkGloria', hp: 45 },
  'folk-sal': { name: 'Sal', fig: 'm5', size: .99, top: 0x2d6a4b, low: 0x33363f, wear: 'folkSal', gait: { sway: 1.1 }, hp: 70 },
  'folk-margie': { name: 'Margie', fig: 'f1', size: 1.01, top: 0x8fa9b8, low: 0x3c4a63, wear: 'folkMargie', hp: 55 },
  'folk-vinnie': { name: 'Vinnie Tuesdays', fig: 'm1', size: .97, top: 0xe8dfc8, low: 0x4b3a35, hair: 0x1c1512, wear: 'folkVinnie', hp: 60 },
  'folk-coach': { name: 'Coach', fig: 'm4', size: 1.0, top: 0x33353b, low: 0x2b2d33, wear: 'folkCoach', hp: 80 },
  'folk-bev': { name: 'Bev', fig: 'f4', size: 1.0, top: 0x4f3553, low: 0x3d4a52, wear: 'folkBev', hp: 55 },
  'folk-teddy': { name: 'Teddy', fig: 'm6', size: 1.03, top: 0xc9b48a, low: 0x5d5240, wear: 'folkTeddy', hp: 60 },
  'folk-lorraine': { name: 'Lorraine', fig: 'f2', size: 1.03, top: 0xf0ebe0, low: 0x3a2f4c, wear: 'folkLorraine', hp: 50 },
  'folk-walt': { name: 'Walt', fig: 'm2', size: 1.0, top: 0x6c7d86, low: 0x36465b, wear: 'folkWalt', hp: 60 },
};
for (const k in LOOKS) LOOKS[k].key = k;

export function folkWear({ T, K, shell, look, skirt, hat, dome, brim, front, strip, collar, boots, belt, veil, beard, tash, tintOf, aimed, cells, above, below }) {
  const { ball, box, tube, ring, cord, card, fit, put } = K;
  const sleeves = (M, end) => p => p[1] > M.sho || abs(p[0]) < .2 ? 1 : p[1] - end, neck = M => p => M.at(NECK)[1] + .006 - p[1];
  const open = (M, w0, w1, low = M.waist) => p => p[2] > .015 || p[1] > M.sho + .06 ? 1 : abs(p[0]) - (p[1] < low ? w0 : w0 + (w1 - w0) * (p[1] - low) / (M.sho + .03 - low));
  const jacket = (M, ink, { out = .020, hem = M.hip - .06, gap = [.014, .07], cuff = M.wri } = {}) => shell(M.fig, 0, { bones: [...TORSO, NECK, ...UP, ...FORE, ...(hem < M.hip ? [11, 15] : [])], clip: [...(gap ? [open(M, ...gap)] : []), (p, b) => b < 3 || b === 11 || b === 15 ? p[1] - hem : 1, neck(M), sleeves(M, cuff)], out, ink });
  const coat = (M, ink, { gap, tail, flare, side, out = .024, over = .046, fold = .010 }) => [jacket(M, ink, { out, hem: M.waist + .025, gap }), skirt(M, ink, M.waist + .075, tail, flare, { from: side, to: PI * 2 - side, fold, out: over })];
  const gloves = (M, ink, tips = false, up = .03) => shell(M.fig, 0, { bones: [...FORE, ...HAND], clip: [below(M.wri + up), (p, b) => tips || FORE.includes(b) ? 1 : p[1] - min(M.grip[0][1], M.grip[1][1]) + .006], out: p => p[1] > M.wri ? .010 : .0055, ink });
  const cuffs = (M, ink, e = .026) => shell(M.fig, 0, { bones: FORE, clip: [below(M.wri + .045), p => p[1] - M.wri + .006], out: e, ink });
  const beanie = (M, ink, fold, { pom, y = .034, tall = .030 } = {}) => { const b = M.eye + y, t = max(M.crown + tall - b, .12), R = { out: .012, lo: b - .01, hi: b + .05 }; return [hat(M, [[1, .004], [1.02, .30], [.99, .52], [.90, .70], [.74, .85], [.50, .95], [.24, .99], [0, 1]].map(([r, v]) => [r, v * t]), ink, b, R), hat(M, [[1.0, -.006], [1.05, -.004], [1.07, .016], [1.05, .040], [1.0, .044]], fold, b, R), pom && ball(.030, pom, HEAD, { at: [M.head.x, b + t + .018, M.head.z] }, 12)]; };
  const scarf = (M, ink, dark, tails = .20) => {
    const y = M.at(NECK)[1], n = M.cut(y + .02, [2, NECK, HEAD], .025, .1), N = 26, turn = (u, e, back) => { const rise = a => -cos(a) * back, R = M.round(a => M.hit([n.x, y + u + rise(a), n.z], [sin(a), 0, -cos(a)], [1, 2, NECK], .125) || n.w, 32); return cord([...Array(N + 1)].map((_, i) => { const a = i / N * PI * 2, w = R(a) + e; return [n.x + sin(a) * w, y + u + rise(a), n.z - cos(a) * w]; }), .030, ink, 2, {}, 44); };
    const k = y - .055, z = (x, h) => front(M, x, h) - .052, tail = (s, l) => cord([[s * .010, k, z(0, k) - .004], [s * .032, k - .05, z(s * .03, k - .05)], [s * .040, k - l, z(s * .04, k - l)]], .024, ink, 2, {}, 14), end = (s, l) => tube(.0265, .0265, .035, dark, 2, { at: [s * .040, k - l, z(s * .04, k - l)] }, 12);
    return [turn(-.022, .016, .022), turn(.018, .014, .030), ball(.030, ink, 2, { at: [0, y - .012, front(M, 0, y - .012) - .050], size: [.62, 1.35, .62] }), ...(tails ? [ball(.034, ink, 2, { at: [0, k, z(0, k) - .006], size: [1.1, .9, .75] }), tail(1, tails), tail(-1, tails * .78), end(1, tails), end(-1, tails * .78)] : [])];
  };
  const shod = (M, ink, y, trim = ink) => [...boots(M, ink, y), ...[0, 1].map(s => { const b = s ? 16 : 12, c = M.cut(y - .008, [b], .03); return fit(put(new T.TorusGeometry(1, .16, 7, 18).rotateX(PI / 2), { at: [c.x, y - .008, c.z], size: [c.w + .012, .075, c.d + .012] }), trim, b); })];

  return {
    folkRay(M) {
      return [look(M, { eyes: { iris: 0x2a1a10, up: .20 }, brows: 0xa9a59c, brow: { r: .0052, y: .031 } }), ...beard(M, 0xb4b0a6), ...beanie(M, 0xd25f1c, 0xb64c12),
        jacket(M, 0x565a3c, { out: .021, gap: [.022, .078] }), ...scarf(M, 0xc79a2f, 0x8f6b1c), gloves(M, 0x3a3b3e), ...shod(M, 0x7b5a35, M.ank + .12, 0x5d4427)];
    },
    folkGloria(M) {
      const buttons = [0, 1, 2, 3].map(i => M.sho - .07 - i * .085);
      return [look(M, { eyes: { iris: 0x4c6f8a, up: .36 }, brows: 0x9d9893, brow: { y: .033, r: .0036 } }), ...veil(M, 0xcf9a31),
        jacket(M, 0x5f3d73, { out: .024, gap: null }), strip(M, [[0, M.sho - .02, .012], [0, M.waist - .02, .014]], 0x472e58, .037), ...buttons.map((y, i) => ball(.0095, 0xe6d7b0, i > 1 ? 1 : 2, { at: [0, y, front(M, 0, y) - .041] }, 8)), ...scarf(M, 0xb06a94, 0x8c4d73, 0),
        cuffs(M, 0xb06a94, .027), gloves(M, 0x8c8f93), ...shod(M, 0x2f6a4c, M.knee - .09, 0x24543b)];
    },
    folkSal(M) {
      const y = M.at(2)[1] - .135, z = -.325, w = .46, h = .31, t = .10;
      return [look(M, { eyes: { iris: 0x3d5a34, up: .14 }, brows: 0x2b1d15, brow: { r: .0062, y: .030, tilt: -.06 } }), tash(M, 0x35261c, 1.05), dome(M, 0x1f6b45, { out: .012 }), brim(M, 0x185637, { reach: .062, y: .040, out: .006 }),
        jacket(M, 0x77714f, { out: .020, gap: [.030, .085] }), ...scarf(M, 0x9b3a2f, 0x6f261e, 0), gloves(M, 0x2c2e31), ...shod(M, 0x2a2420, M.ank + .1, 0x46403a),
        box(w, h, .010, CARD, 2, { at: [0, y, z], turn: [t, 0, 0] }), ...[[cells.train1, .062], [cells.train2, -.062]].map(([c, u]) => tintOf(card(w * .9, h * .40, c, 2, { at: [0, y + u, z - .0078 + u * t], turn: [-t, PI, 0] }), 0x15131a)),
        cord([[-.17, y + h / 2 - .01, z + .01], [-.13, M.sho - .01, front(M, -.10, M.sho - .05) - .036], [-.085, M.at(3)[1] + .012, -.01], [0, M.at(3)[1] + .035, .095], [.085, M.at(3)[1] + .012, -.01], [.13, M.sho - .01, front(M, .10, M.sho - .05) - .036], [.17, y + h / 2 - .01, z + .01]], .0032, 0xd9cfae, 2, {}, 40)];
    },
    folkMargie(M) {
      const ink = 0xe3b128, broom = aimed(M, [tube(.0125, .0125, 1.29, 0xa67c4b, 10, { at: [0, -.435, 0] }, 10), tube(.018, .026, .07, 0xb8392f, 10, { at: [0, -1.10, 0] }, 12), box(.045, .09, .22, 0xcaa24f, 10, { at: [0, -1.165, 0] }), box(.055, .15, .30, 0xd8b463, 10, { at: [0, -1.275, 0] }), box(.058, .010, .27, 0xb8392f, 10, { at: [0, -1.215, 0] })]), buttons = [0, 1, 2, 3].map(i => M.sho - .09 - i * .085);
      return [look(M, { eyes: { iris: 0x55402a, up: .24 }, brows: 0x3a2418, brow: { tilt: .12 } }), ...beanie(M, 0xb5342f, 0x8f2822, { tall: .018 }),
        ...coat(M, ink, { gap: null, tail: M.hip - .19, flare: .035, side: 0, over: .040 }), belt(M, M.waist + .05, 0xb8901a, .034, .050), strip(M, [[0, M.sho - .02, .014], [0, M.waist + .05, .014]], 0xc4951c, .036), ...buttons.map((y, i) => ball(.011, 0xf4ecd2, i > 2 ? 1 : 2, { at: [0, y, front(M, 0, y) - .040], size: [1, 1, .6] }, 8)), ...scarf(M, 0x2f6f86, 0x225365, 0),
        gloves(M, 0xe3839f, true, .07), ...shod(M, 0x3b7a57, M.knee - .06, 0x2c5f43), ...broom];
    },
    folkVinnie(M) {
      const ink = 0xb48d57;
      return [look(M, { eyes: { iris: 0x4a3420 }, brows: 0x1b1310, brow: { r: .0060, tilt: -.08 } }), tash(M, 0x1f1713, .9), hat(M, [[1, 0], [1.02, .03], [1.0, .075], [.90, .108], [.62, .112], [.30, .098], [0, .096]], 0x5d4833, M.eye + .040, { out: .010 }), hat(M, [[1.01, .002], [1.04, .005], [1.03, .030], [1.0, .031]], 0x8f2f2b, M.eye + .040, { out: .012 }), hat(M, [[1, .004], [1.30, .004], [1.56, .016], [1.56, .022], [1.30, .012], [1, .013]], 0x5d4833, M.eye + .036, { out: .008 }),
        jacket(M, ink, { out: .026, hem: M.hip - .11, gap: [.066, .092] }), ...scarf(M, 0x274f8d, 0xb0302c, 0), gloves(M, 0x6b4a2c, false, .09),
        ...[0, 1, 2].map(i => ball(.010, 0x6b4f2b, i ? 2 : 1, { at: [.098, M.waist + i * .075, front(M, .10, M.waist + i * .075) - .030], size: [1, 1, .5] }, 8)), box(.050, .034, .012, 0xd23b62, 2, { at: [-.110, M.sho - .11, front(M, -.110, M.sho - .11) - .030], turn: [0, .35, .2] }), ...boots(M, 0x3a2418, M.ank + .05)];
    },
    folkCoach(M) {
      const black = 0x22242a, gold = 0xe3ab22;
      return [look(M, { eyes: { iris: 0x2b1c12, up: .22 }, brows: 0x8c8880, brow: { r: .0058 } }), ...beard(M, 0x8f8b84), ...beanie(M, black, gold, { pom: gold }),
        jacket(M, black, { out: .025, gap: [.006, .06] }), belt(M, M.waist + .075, gold, .026, .037), ...scarf(M, gold, black, 0), cuffs(M, gold, .029), gloves(M, 0x3b3d42), shell(M.fig, 0, { bones: [...THIGH, ...SHIN], clip: [below(M.hip - .05), above(M.ank + .06)], out: .012, ink: 0x3d4354 }), ...shod(M, 0x6a5136, M.ank + .13, 0xa8a294)];
    },
    folkBev(M) {
      const ink = 0x8d3f4e, y = M.at(2)[1] - .060, z = -.350, board = { at: [.0, y, z], turn: [-.93, 0, 0] }, lift = (d, u = 0) => ({ at: [0, y + .8 * d + .6 * u, z + .6 * d - .8 * u], turn: [-.93, 0, 0] });
      return [look(M, { eyes: { iris: 0x3a2a1c, up: .20 }, brows: 0x1e1512, brow: { tilt: .06 } }), dome(M, 0x49688a, { y: .046, out: .012 }), hat(M, [[1, .014], [1.16, -.006], [1.36, -.034], [1.37, -.029], [1.17, .003], [1, .024]], 0x49688a, M.eye + .050, { out: .010 }),
        ...coat(M, ink, { gap: [.040, .072], tail: M.hip - .22, flare: .030, side: .34, out: .031, over: .052 }),
        gloves(M, 0x454038), ...shod(M, 0x59402a, M.ank + .14, 0x9aa77a), shell(M.fig, 0, { bones: [...THIGH, ...SHIN], clip: [below(M.hip - .12), above(M.ank + .06)], out: .005, ink: 0x3d4a52 }),
        box(.225, .31, .008, 0x7a5230, 2, board), box(.205, .27, .004, 0xf4f0e2, 2, lift(.007, -.008)), box(.075, .022, .014, 0x9aa0a6, 2, lift(.010, .140)), ...[...Array(8)].map((_, i) => box(.15 - (i * 37 % 5) * .014, .005, .002, i % 3 ? 0x3b4560 : 0xb03030, 2, lift(.0105, .095 - i * .028))),
        ...aimed(M, [tube(.0042, .0042, .13, 0xe0b02a, 10, { at: [0, .012, -.01] }, 6), tube(.0042, .0006, .016, 0x2a2320, 10, { at: [0, -.061, -.01] }, 6)])];
    },
    folkTeddy(M) {
      const ink = 0x2f4562, n = 22, rod = aimed(M, [...Array(n)].map((_, i) => box(.030, .10, .014, i % 2 ? 0xf3efe4 : 0xc8352c, 10, { at: [0, .90 - i * .10, 0] }))), y = M.sho - .12, back = M.cut(y, [1, 2], .03, .12).z1 + .104;
      return [look(M, { eyes: null, brows: 0x2a1c14 }), ...beanie(M, 0xa83a2e, 0x86291f),
        ...coat(M, ink, { gap: [.034, .070], tail: M.hip - .20, flare: .025, side: .32, out: .026, over: .066, fold: .008 }), ...scarf(M, 0x7d8a92, 0x59656d), cuffs(M, 0xc9b48a, .029), gloves(M, 0x51483c), ...shod(M, 0x4b3a2a, M.ank + .12, 0x8d8064),
        tube(.085, .085, .46, 0x6d7d4e, 2, { at: [0, y, back], turn: [0, 0, PI / 2] }, 16), ...[-1, 1].flatMap(s => [tube(.088, .088, .03, 0x3a3228, 2, { at: [s * .13, y, back], turn: [0, 0, PI / 2] }, 16), tube(.045, .045, .004, 0x98a877, 2, { at: [s * .231, y, back], turn: [0, 0, PI / 2] }, 12), cord([[s * .13, y + .06, back - .075], [s * .125, M.sho + .035, .02], [s * .120, M.sho - .02, front(M, s * .12, M.sho - .02) - .032], [s * .125, M.sho - .12, front(M, s * .12, M.sho - .12) - .034], [s * .16, M.sho - .20, front(M, s * .15, M.sho - .20) - .020]], .010, 0x3a3228, 2, {}, 24)]), ...rod];
    },
    folkLorraine(M) {
      const wine = 0x74263a, h = M.head, x = h.w + .020, red = 0xc43140;
      return [look(M, { eyes: { iris: 0x3f6d58, up: .40 }, brows: 0x3a2417, brow: { y: .036 } }), cord([...Array(13)].map((_, i) => { const a = (i / 12 - .5) * PI; return [h.x + sin(a) * x, M.eye - .012 + cos(a) * (M.crown - M.eye + .026), h.z + .012]; }), .0085, 0x2a2733, HEAD, {}, 26), ...[-1, 1].flatMap(s => [ball(.040, red, HEAD, { at: [h.x + s * (x + .002), M.eye - .018, h.z + .012], size: [.55, 1.05, 1] }, 14), ball(.026, 0xf2d6a0, HEAD, { at: [h.x + s * (x + .016), M.eye - .018, h.z + .012], size: [.5, 1, 1] }, 12)]),
        ...coat(M, wine, { gap: [.050, .088], tail: M.knee + .02, flare: .050, side: 1.35, out: .020, over: .046, fold: .012 }), ...[0, 1, 2].flatMap(i => [-1, 1].map(s => ball(.011, 0xe2b944, i ? 2 : 1, { at: [s * .100, M.waist + .05 + i * .07, front(M, s * .10, M.waist + .05 + i * .07) - .028], size: [1, 1, .5] }, 8))), collar(M, 0xf0ebe0, .004), ...[-1, 1].map(s => ball(.028, 0xf0671d, 2, { at: [s * .030, M.sho - .010, front(M, 0, M.sho - .010) - .030], size: [1.2, .75, .5] }, 12)), ball(.012, 0xf0671d, 2, { at: [0, M.sho - .010, front(M, 0, M.sho - .010) - .034] }, 8),
        cuffs(M, 0xf0671d, .028), gloves(M, 0xe9e4d8, true), ...shod(M, 0x2a2733, M.ank + .15, 0xf0671d), ...aimed(M, [tube(.0030, .0052, .34, 0xf4efe2, 10, { at: [0, .15, 0] }, 8), ball(.013, 0x8a5a33, 10, { at: [0, -.022, 0], size: [1, 1.4, 1] }, 10)])];
    },
    folkWalt(M) {
      const hard = 0xf2bd1c, vest = 0xee6318, tape = 0xe6ead6, lid = M.eye + .046;
      return [look(M, { eyes: null, brows: 0xd6d2ca, brow: { r: .0060, y: .034 } }), tash(M, 0xcfcbc2, 1.15), dome(M, hard, { out: .024, y: .046 }), hat(M, [[1, -.004], [1.13, -.006], [1.14, .002], [1, .012]], hard, lid, { out: .022 }), brim(M, hard, { reach: .050, y: .046, out: .030, curve: .004 }), cord([[M.head.x, lid + .05, M.head.z0 - .020], [M.head.x, M.crown + .012, M.head.z - .05], [M.head.x, M.crown + .026, M.head.z], [M.head.x, M.crown + .012, M.head.z + .05], [M.head.x, lid + .05, M.head.z1 + .020]], .011, hard, HEAD, {}, 20), box(.052, .030, .006, 0x2d5fa8, HEAD, { at: [M.head.x, lid + .034, M.head.z0 - .034], turn: [.25, 0, 0] }),
        jacket(M, vest, { out: .025, gap: null }), belt(M, M.waist + .12, tape, .034, .039), ...[-1, 1].map(s => strip(M, [[s * .095, M.sho - .03, .016], [s * .095, M.waist + .13, .016]], tape, .034)), strip(M, [[0, M.sho - .02, .007], [0, M.waist - .04, .007]], 0x3a3a3e, .040), ...scarf(M, 0x54687c, 0x3c4d5e, 0),
        cuffs(M, tape, .029), gloves(M, 0xb9a07a, true), ...shod(M, 0x8a6a3c, M.ank + .13, 0x5f482a)];
    },
  };
}
