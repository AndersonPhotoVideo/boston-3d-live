import { cast, face } from './ui-faces.js';

const INK = 'stroke="#17120f" stroke-width="5" stroke-linejoin="round"', bare = who => face(who).replace(/^<svg[^>]*>|<\/svg>$/g, '');
const like = (who, swap = [], extra = '') => () => swap.reduce((s, [a, b]) => s.replaceAll(a, b), bare(who)) + extra;
const TOQUE = `<path d="M54 62c-22-6-22-38 4-38 6-20 60-20 66 0 26 0 26 32 4 38v10H54Z" fill="#fbf8f0" ${INK}/>`, specs = `<g fill="none" stroke="#17120f" stroke-width="5"><circle cx="72" cy="95" r="16"/><circle cx="110" cy="95" r="16"/><path d="M88 95h6"/></g>`;
const flat = c => `<path d="M40 66c4-30 98-34 104 0l14 6q-10 8-34 4-44-8-84 0-8-2 0-10Z" fill="${c}" ${INK}/>`;

const CAP = c => `<path d="M46 66q45-26 90 0l-2-14q-6-34-43-34t-43 34Z" fill="${c}" ${INK}/>`;
cast('rosalba', 'Rosalba', '#1e3f9a', like('nonna', [['#5a7d4a', '#1e3f9a'], ['#e4e2de', '#b9b4ac']], CAP('#1e3f9a')));
cast('silvio', 'Silvio', '#b3261c', like('someone', [['#4a2d1c', '#b9b4aa'], ['#7a7f86', '#f4f1ea'], ['#c98d62', '#e0a880']], TOQUE));
cast('gus', 'Gus', '#6a5a4a', like('someone', [['#4a2d1c', '#5f5a53'], ['#7a7f86', '#6a5a4a'], ['#c98d62', '#8a5f4a']], flat('#5a5a50') + specs));
cast('carla', 'Carla', '#8a2741', like('nonna', [['#5a7d4a', '#8a2741'], ['#e4e2de', '#c9c5bf']]));
cast('alba', 'Alba', '#5a2f24', like('nonna', [['#5a7d4a', '#2a1a14'], ['#e4e2de', '#1d1a1c']]));
cast('nunzia', 'Nunzia', '#8a4a22', like('nonna', [['#5a7d4a', '#f4f1ea'], ['#e4e2de', '#c9c5bf']], TOQUE));
cast('rocco', 'Rocco', '#4a4038', like('someone', [['#4a2d1c', '#5f5a53'], ['#7a7f86', '#4a4038'], ['#c98d62', '#8a5f4a']], flat('#4a4a42')));
cast('richie', 'Richie', '#7a2a22', like('someone', [['#4a2d1c', '#2a2320'], ['#7a7f86', '#7a2a22'], ['#c98d62', '#c98a64']]));
cast('gene', 'Gene', '#35543f', like('someone', [['#4a2d1c', '#8a8078'], ['#7a7f86', '#35543f'], ['#c98d62', '#ecbfa2']], specs));
cast('dennis', 'Dennis', '#2c5a8a', like('trader', [['#2b6d9c', '#23305a']]));
cast('theresa', 'Theresa', '#a33a4a', like('clerk', [['#e8622a', '#c9486a'], ['#b97a4f', '#8a5636']]));
cast('lorraine', 'Lorraine', '#5a4a8a', like('neighbour', [['#c77fa6', '#5a4a8a']]));
cast('inline', 'Guy in line', '#5a4a8a', 'jogger');
cast('inline2', 'Woman in line', '#3b6ea0', like('maureen', [['#ee7fae', '#3b6ea0']]));
cast('window', 'Window table', '#4a5a6a', 'trader');
cast('passer', 'Somebody', '#4a5a6a', 'someone');
