// The two drawn sheets of the Boston Public Library (js/library.js): carved lettering, and glass with its bars and the rooms behind.
const pi = Math.PI;
const FRONT_TEXT = 'THE PUBLIC LIBRARY OF THE CITY OF BOSTON BUILT BY THE PEOPLE AND DEDICATED TO THE ADVANCEMENT OF LEARNING A·D·MDCCCLXXXVIII';
const BOYLSTON_TEXT = 'THE COMMONWEALTH REQUIRES THE EDUCATION OF THE PEOPLE AS THE SAFEGUARD OF ORDER AND LIBERTY';
const BLAGDEN_TEXT = 'FOUNDED THROUGH THE MUNIFICENCE AND PUBLIC SPIRIT OF CITIZENS';
// Names for the tablets under the windows. The panels are too small to read in full on the photographs, so the grouping is ours.
const NAMES = `GALILEO KEPLER LALANDE LAPLACE|COPERNICUS NEWTON HERSCHEL HALLEY|GALEN DIOSCORIDES ERATOSTHENES HIPPARCHUS|FULTON MORSE WHITNEY MAURY
HORACE OVID MARTIAL JUVENAL|DANTE TASSO BOCCACCIO PETRARCH|CAMOENS MANZONI SPINOZA CERVANTES|RABELAIS RACINE MONTAIGNE MOLIERE
TITIAN GIORGIONE VERONESE CORREGGIO|RAPHAEL LEONARDO BOTTICELLI GIOTTO|BEETHOVEN MOZART HANDEL HAYDN|BRAMANTE PALLADIO VIGNOLA WREN
HOMER PINDAR SOPHOCLES EURIPIDES|PLATO ARISTOTLE SOCRATES ZENO|CICERO CAESAR LIVY TACITUS|LOCKE HUME BACON HOBBES`.split(/[|\n]/).map(s => s.split(' '));

// ---------- carved lettering ----------
export const LW = 2048, LH = 1536;
const SERIF = 'Georgia, "Times New Roman", serif', INK = '#3a3129';
export function lettering(g) {
  g.fillStyle = g.strokeStyle = INK; g.textBaseline = 'middle';
  // one long line cut over several rows of the sheet
  const long = (text, rows, y) => {
    g.font = `84px ${SERIF}`; g.textAlign = 'left'; g.letterSpacing = '0px';
    const total = rows * LW - 70, space = (total - g.measureText(text).width) / text.length;
    for (let r = 0; r < rows; r++) {
      g.save(); g.beginPath(); g.rect(0, y + r * 96, LW, 96); g.clip(); g.translate(-r * LW, y + r * 96); g.letterSpacing = space + 'px'; g.lineWidth = 3;
      g.fillText(text, 40, 51); g.strokeRect(4, 4, rows * LW - 8, 88); g.restore();
    }
    g.letterSpacing = '0px';
  };
  long(FRONT_TEXT, 3, 0); long(BOYLSTON_TEXT, 3, 288); long(BLAGDEN_TEXT, 2, 576);
  // Greek key
  g.lineWidth = 5; g.beginPath();
  for (let x = 0; x < LW; x += 64) { g.moveTo(x, 824); g.lineTo(x + 52, 824); g.lineTo(x + 52, 782); g.lineTo(x + 18, 782); g.lineTo(x + 18, 808); g.lineTo(x + 34, 808); g.moveTo(x + 52, 824); g.lineTo(x + 64, 824); }
  g.stroke(); g.lineWidth = 3; g.beginPath(); for (const y of [771, 830]) { g.moveTo(0, y); g.lineTo(LW, y); } g.stroke();
  g.textAlign = 'center'; g.font = `italic 74px ${SERIF}`; g.letterSpacing = '9px'; g.fillText('THE BOSTON PUBLIC LIBRARY', 620, 874, 1230);
  g.font = `46px ${SERIF}`; g.letterSpacing = '4px'; g.fillText('FREE·TO·ALL', 1440, 874);
  g.letterSpacing = '0px'; g.font = '66px Arial'; g.fillText('700', 1680, 874);
  // names of the great, two columns to a tablet
  NAMES.forEach((list, i) => {
    const x = i % 8 * 256, y = 920 + (i >> 3) * 160, two = NAMES[(i + 5) % 16];
    g.lineWidth = 3; g.strokeRect(x + 8, y + 8, 240, 144); g.font = `25px ${SERIF}`;
    list.forEach((s, j) => { g.fillText(s, x + 70, y + 31 + j * 33, 108); g.fillText(two[j], x + 186, y + 31 + j * 33, 108); });
  });
  // printers' marks for the roundels (0-3), the three seals (4-6), a wreath (7)
  for (let i = 0; i < 8; i++) {
    g.save(); g.translate(i * 256 + 128, 1378); g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (...p) => { g.beginPath(); p.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }, ring = (x, y, r, a = 0, b = 2 * pi) => { g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
    if (i === 0) { line([0, -84], [0, 70]); ring(0, -66, 16); ring(0, 10, 58, .3, pi - .3); line([-34, -34], [34, -34]); g.lineWidth = 12; ring(0, -10, 50, 3.6, 5.9); }             // anchor and dolphin
    if (i === 1) for (let k = 0; k < 10; k++) { const a = k * pi / 5; line([0, 60], [Math.cos(a) * 74, -20 + Math.sin(a) * 52]); ring(Math.cos(a) * 60, -22 + Math.sin(a) * 48, 10); }   // tree
    if (i === 2) { line([-60, -30], [0, 84], [60, -30], [60, -74], [-60, -74], [-60, -30]); line([0, -74], [0, 60]); line([-58, -24], [58, -24]); }                                             // shield
    if (i === 3) { ring(0, 0, 60); ring(0, 0, 26); for (let k = 0; k < 8; k++) { const a = k * pi / 4; line([Math.cos(a) * 26, Math.sin(a) * 26], [Math.cos(a) * 82, Math.sin(a) * 82]); } }
    if (i > 3 && i < 7) {                                                                       // shield on a wreath, a figure either side
      g.lineWidth = 5; ring(0, 6, 60); line([-34, -46], [-34, 18], [0, 56], [34, 18], [34, -46], [-34, -46]); line([-70, -92], [0, -72], [70, -92]);
      for (const s of [-1, 1]) { ring(s * 90, -60, 13); g.lineWidth = 15; line([s * 88, -40], [s * 92, 14], [s * 80, 92]); line([s * 92, 14], [s * 106, 92]); line([s * 86, -32], [s * 58, -50]); g.lineWidth = 5; for (let k = 0; k < 5; k++) ring(s * (40 + k * 6), 84 - k * 22, 7); }
      if (i === 5) for (const y of [-20, 2]) line([-22, y], [22, y]); else line([0, -34], [0, 40]);
    }
    if (i === 7) for (let k = 0; k < 22; k++) { const a = k * pi / 11; line([Math.cos(a) * 62, Math.sin(a) * 62], [Math.cos(a + .25) * 84, Math.sin(a + .25) * 84]); line([Math.cos(a) * 62, Math.sin(a) * 62], [Math.cos(a + .25) * 46, Math.sin(a + .25) * 46]); }
    g.restore();
  }
}

// ---------- glass ----------
export const GW = 1024, GH = 1024;
export const PANE = { hall: [2, 2, 380, 636], small: [388, 2, 120, 252], court: [516, 2, 184, 380], gate: [708, 2, 156, 380], lamp: [890, 10, 40, 40], sky: [876, 80, 140, 140], strip: [516, 392, 500, 110], lunette: [516, 510, 500, 126], street: [2, 644, 1020, 376] };
export function panes(g) {
  const bar = '#0d0e0f';
  g.fillStyle = bar; g.fillRect(0, 0, GW, GH);
  const at = (k, fn) => { const [x, y, w, h] = PANE[k]; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); fn(w, h); g.restore(); };
  const tone = (a, b) => { const v = .5 + .5 * Math.sin(a * 12.9 + b * 78.2); return `rgb(${62 + v * 34 | 0},${70 + v * 36 | 0},${76 + v * 36 | 0})`; };
  at('hall', (w, h) => {            // bronze grille: five lights across, a saltire and boss in every pane
    const n = 5, m = 9, a = w / n, b = h / m;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      g.fillStyle = tone(i, j); g.fillRect(i * a + 4, j * b + 4, a - 8, b - 8);
      g.strokeStyle = bar; g.lineWidth = 4; g.beginPath(); g.moveTo(i * a, j * b); g.lineTo(i * a + a, j * b + b); g.moveTo(i * a + a, j * b); g.lineTo(i * a, j * b + b);
      if ((i + j) % 2) { g.moveTo(i * a + a / 2, j * b); g.lineTo(i * a + a / 2, j * b + b); g.moveTo(i * a, j * b + b / 2); g.lineTo(i * a + a, j * b + b / 2); }
      g.stroke(); g.fillStyle = bar; g.beginPath(); g.arc(i * a + a / 2, j * b + b / 2, 7, 0, 7); g.fill();
    }
  });
  at('small', (w, h) => { g.fillStyle = '#3d4144'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#565a5b'; g.fillRect(8, 8, w - 16, h * .36); g.fillStyle = bar; g.fillRect(0, h * .5 - 3, w, 6); });
  at('court', (w, h) => { g.fillStyle = '#b5ab9c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { g.fillStyle = tone(i, j + 3); g.fillRect(i * w / 4 + 5, j * h / 7 + 5, w / 4 - 10, h / 7 - 10); } });
  at('gate', (w, h) => {            // the iron gates of the entrance, the lit vestibule behind
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#6d5638'); l.addColorStop(.4, '#4a3a27'); l.addColorStop(1, '#2d241a'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.strokeStyle = g.fillStyle = '#0a0a0b'; g.lineWidth = 4;
    for (let i = 1; i < 14; i++) { g.beginPath(); g.moveTo(i * w / 14, h * .36); g.lineTo(i * w / 14, h); g.stroke(); }
    g.fillRect(0, h * .3, w, h * .07); g.fillRect(0, h * .66, w, 8); g.fillRect(w / 2 - 4, h * .3, 8, h); g.fillRect(0, h * .3, 13, h); g.fillRect(w - 13, h * .3, 13, h);
    g.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = i * pi / 8; g.beginPath(); g.moveTo(w / 2, h * .3); g.lineTo(w / 2 - Math.cos(a) * w * .7, h * .3 - Math.sin(a) * w * .8); g.stroke(); }
    for (const r of [.2, .34]) { g.beginPath(); g.arc(w / 2, h * .3, w * r, pi, 2 * pi); g.stroke(); }
    g.lineWidth = 2; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc((i + .5) * w / 7, h * .265, 9, 0, 7); g.stroke(); }
  });
  at('lamp', () => { g.fillStyle = '#e8dfc8'; g.fillRect(-9, -9, 99, 99); });
  at('sky', (w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#5d6c72' : '#66757b'; g.fillRect(i * w / 6 + 1.5, 0, w / 6 - 3, h); } });
  at('strip', (w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = '#4a4436'; g.fillRect(i * w / 12 + 2, 4, w / 12 - 4, h - 8); g.fillStyle = '#cdbf97'; g.fillRect(i * w / 12 + 8, 24 + i % 3 * 7, w / 12 - 16, 5); } });
  at('lunette', (w, h) => { g.fillStyle = '#51452f'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8c48e'; for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) g.fillRect(i * 58 + j * 17, 30 + j * 22, 38, 4); g.fillStyle = '#100f0e'; for (let i = 0; i < 34; i++) g.fillRect(i * w / 33 - 2, 0, 4, h); g.fillRect(0, h - 7, w, 7); });
  at('street', (w, h) => {          // the new street floor: timber ceiling waves, round columns, shelves, tall clear panes
    g.fillStyle = '#6b5138'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { const l = g.createLinearGradient(i * w / 6, 0, (i + 1) * w / 6, 0); l.addColorStop(0, '#54391f'); l.addColorStop(.5, '#b98a52'); l.addColorStop(1, '#54391f'); g.fillStyle = l; g.beginPath(); g.ellipse((i + .5) * w / 6, 40, w / 11, 78, 0, 0, pi); g.fill(); }
    g.fillStyle = '#3f3a36'; g.fillRect(0, h * .42, w, h * .4); g.fillStyle = '#8c2f22'; g.fillRect(0, h * .5, w, 14);
    for (let i = 0; i < 46; i++) { const v = Math.abs(Math.sin(i * 37.7)); g.fillStyle = ['#8a7a5d', '#54605f', '#77503a', '#a49a86', '#2e3438'][i % 5]; g.fillRect(i * 22.4, h * .56 + v * 22, 18, h * .25 - v * 22); }
    g.fillStyle = '#a07a4c'; for (const x of [.14, .39, .62, .87]) g.fillRect(w * x, 46, 34, h * .8);
    g.fillStyle = '#5d5650'; g.fillRect(0, h * .83, w, h * .17); g.fillStyle = '#fff0c8'; for (let i = 0; i < 40; i++) g.fillRect((i * 83) % w, 22 + i * 37 % 60, 6, 4);
    for (let i = 0; i < 14; i++) { g.fillStyle = '#1b1c20'; const x = (i * 211 + 40) % w; g.fillRect(x, h * .66, 11, h * .2); g.beginPath(); g.arc(x + 5, h * .64, 6, 0, 7); g.fill(); }
    g.fillStyle = '#15171a'; for (let i = 0; i <= 11; i++) g.fillRect(i * w / 11 - 2.5, 0, 5, h); g.fillRect(0, 0, w, 7); g.fillRect(0, h * .985, w, 9);
  });
}
